"""Build the search index the on-device assistant reads (public/assistant/site-index.json).

The assistant answers only from this site, so its knowledge is this file: every page split into
small passages ("chunks") that fit GPT-2's 1,024-token window several at a time. Run from the
repo root (the deploy action does, before the Astro build):

    python3 tools/build_assistant_index.py .

Standard library only, so the deploy needs nothing new installed.
"""
import glob, json, os, re, sys

SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(SITE, 'public/assistant/site-index.json')

# A chunk is about 110 words: roughly 150 GPT-2 tokens, so four or five fit in the context budget
# with room for the question and the answer. 25 words of overlap keep a sentence that falls on a
# boundary readable from either side.
WORDS, OVERLAP = 110, 25


def clean(md):
    """Markdown and the debates' ::: blocks to plain sentences."""
    out = []
    for line in md.split('\n'):
        s = line.strip()
        if not s or s.startswith(':::') or re.match(r'^(-{3,}|\*{3,}|\|?\s*:?-{3,})', s):
            continue
        if re.match(r'^(title|caption|source|kind|axis|x|y|unit|note):\s', s):
            s = s.split(':', 1)[1].strip()
        s = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', s)          # images
        s = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', s)       # links keep their words
        s = re.sub(r'<[^>]+>', ' ', s)                       # stray html
        s = re.sub(r'^#+\s*', '', s)
        s = re.sub(r'^[-*•]\s+|^\d+\.\s+', '', s)
        s = s.replace('**', '').replace('`', '').replace('||', ' — ').replace(' | ', ', ').replace('|', ' ')
        s = re.sub(r'\s*->\s*', ' → ', s)
        s = re.sub(r'\s*::\s*', ': ', s)
        s = re.sub(r'(^|\s)\*([^*]+)\*', r'\1\2', s)
        s = re.sub(r'\s+', ' ', s).strip(' ,')
        if s:
            out.append(s if re.search(r'[.!?:;"”)]$', s) else s + '.')
    return ' '.join(out)


def chunks(words):
    if len(words) <= WORDS + OVERLAP:
        return [words] if words else []
    out, i = [], 0
    while i < len(words):
        out.append(words[i:i + WORDS])
        if i + WORDS >= len(words):
            break
        i += WORDS - OVERLAP
    return out


docs = []  # each: id, title, url, kind, section, text

# 1. The home page and the four worlds: who this is and what is on the site.
lede = re.search(r'<p class="lede">(.*?)</p>', open(os.path.join(SITE, 'src/pages/index.astro'), encoding='utf-8').read(), re.S)
worlds = re.findall(r"verb: '(\w+)', world: '([^']+)', href: '([^']+)'.*?line: '([^']+)'",
                    open(os.path.join(SITE, 'src/components/actions.ts'), encoding='utf-8').read())
about = (lede.group(1).strip() if lede else '') + ' This is TheQMLGuy\'s World, the personal website of Divyansh Tripathi (TheQMLGuy): a world, not a portfolio. Everything here is about AI. ' + \
    ' '.join(f'To {v}, open {w} ({h}): {line}' for v, w, h, line in worlds)
docs.append(dict(id='home', title="TheQMLGuy's World", url='/', kind='page', section='Home', text=about))

# 2. Thoughts: one JSON file per note. Both my words and Claude's branches are on the page.
for f in sorted(glob.glob(os.path.join(SITE, 'src/data/thoughts/*.json'))):
    t = json.load(open(f, encoding='utf-8'))
    if not t.get('slug') or not t.get('blocks'):
        continue
    parts = []
    for b in t['blocks']:
        txt = re.sub(r'\[\d+(?:\s*,\s*\d+)*\]', '', (b.get('text') or '')).strip()
        if txt:
            parts.append(clean(txt))
    text = ' '.join(parts)
    if len(text.split()) < 4:      # "hello", "hey there": nothing to answer from
        continue
    docs.append(dict(id='t:' + t['slug'], title=t.get('title', t['slug']), url=f"/thoughts/{t['slug']}/",
                     kind='thought', section=t.get('section') or 'Thoughts', text=text))

# 3. Catalogues (src/data/catalogues/<slug>.json), when there are any.
for f in sorted(glob.glob(os.path.join(SITE, 'src/data/catalogues/*.json'))):
    c = json.load(open(f, encoding='utf-8'))
    slug = os.path.basename(f)[:-5]
    items = ' '.join(clean(f"{i.get('text', '')}. {i.get('note', '')}") for i in c.get('items', []))
    docs.append(dict(id='c:' + slug, title=c.get('name', slug), url=f'/catalogue/{slug}/', kind='catalogue',
                     section='Catalogue', text=clean(c.get('desc', '')) + ' ' + items))

# 4. The AI debates: one document per section ("## ..."), so a citation points at the right part.
pages = {d['num']: d for d in json.load(open(os.path.join(SITE, 'src/data/debates.json'), encoding='utf-8'))}
for f in sorted(glob.glob(os.path.join(SITE, 'artificial-intelligence-exploration/debates/*.md'))):
    num = os.path.basename(f)[:3]
    meta = pages.get(num)
    if not meta:
        continue
    md = open(f, encoding='utf-8').read()
    url = '/debates/' + meta['file']
    deck = clean(meta.get('deck', ''))
    sections = re.split(r'\n## ', md)
    head = sections[0]
    docs.append(dict(id=f'd:{num}:0', title=f"Debate {num}: {meta['title']}", url=url, kind='debate',
                     section=meta.get('category', 'AI debates'), text=deck))
    for k, sec in enumerate(sections[1:], 1):
        name, _, body = sec.partition('\n')
        name = re.sub(r'^\d+\.\s*', '', name.strip())
        if re.match(r'(sources|references|changelog|revision)', name, re.I):
            continue
        text = clean(body)
        if len(text.split()) < 12:
            continue
        docs.append(dict(id=f'd:{num}:{k}', title=f"Debate {num}: {meta['title']}", url=url, kind='debate',
                         section=name, text=text))

# 5. The Logic Lab's own description.
ll = os.path.join(SITE, 'public/logic-lab/README.md')
if os.path.exists(ll):
    docs.append(dict(id='logic-lab', title='The Logic Lab', url='/logic-lab/', kind='page', section='Tools',
                     text=clean(open(ll, encoding='utf-8').read())))

out = []
for d in docs:
    for i, w in enumerate(chunks(d['text'].split())):
        out.append(dict(id=f"{d['id']}#{i}", doc=d['id'], title=d['title'], url=d['url'], kind=d['kind'],
                        section=d['section'], text=' '.join(w)))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as fh:
    json.dump(dict(version=1, words_per_chunk=WORDS, overlap=OVERLAP, docs=len(docs), chunks=out),
              fh, ensure_ascii=False, separators=(',', ':'))
print(f'assistant index: {len(docs)} documents, {len(out)} chunks, {os.path.getsize(OUT) // 1024} KB -> {OUT}')
