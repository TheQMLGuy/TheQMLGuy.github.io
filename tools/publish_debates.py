"""Build every debate markdown numbered 009 and up into the site, and wire it into every index."""
import glob, json, os, re, subprocess, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_debate import build

SITE = sys.argv[1]
SRC = f'{SITE}/artificial-intelligence-exploration/debates'
OUT = f'{SITE}/public/knowledge-base/debates'
TPL = f'{OUT}/debate-008-what-is-deep-learning.html'
data = json.load(open(f'{SITE}/src/data/debates.json'))
data = [d for d in data if int(d['num']) <= 8]
mds = sorted(p for p in glob.glob(f'{SRC}/*.md') if int(os.path.basename(p)[:3]) >= 9)
files = [f'debate-{os.path.basename(p)[:-3]}.html' for p in mds]
allfiles = [d['file'] for d in data] + files
for i, (md, f) in enumerate(zip(mds, files)):
    k = len(data)
    prev = (allfiles[k - 1], data[-1]['num']) if True else None
    nxt = (files[i + 1], os.path.basename(mds[i + 1])[:3]) if i + 1 < len(files) else None
    num, title, deck, cat, draft = build(md, TPL, prev, nxt, f'{OUT}/{f}')
    data.append(dict(num=num, file=f, title=title, deck=deck, draft=draft, category=cat))
# previous last page (008) gets a Next link
p8 = f'{OUT}/debate-008-what-is-deep-learning.html'
s = open(p8).read()
if files and 'Next: Debate 009' not in s:
    s = s.replace('<span><a href="debate-007-static-vs-contextual-embeddings.html">&larr; Debate 007</a></span>',
                  f'<span><a href="debate-007-static-vs-contextual-embeddings.html">&larr; Debate 007</a> &middot; <a href="{files[0]}">Next: Debate 009 &rarr;</a></span>')
    open(p8, 'w').write(s)
json.dump(data, open(f'{SITE}/src/data/debates.json', 'w'), indent=2, ensure_ascii=False)
# debates index: rebuild entries after 008
idx = open(f'{OUT}/index.html').read()
idx = re.sub(r'\n    <a class="entry" href="debate-0(09|[1-9]\d)-[^"]+">.*?</a>\n', '\n', idx, flags=re.S)
entries = ''
for d in data[8:]:
    entries += f'''
    <a class="entry" href="{d['file']}">
      <div class="entry__num">{d['num']}</div>
      <div class="entry__title">{html.escape(d['title'])}</div>
      <p class="entry__deck">{html.escape(d['deck'])}</p>
      <div class="entry__meta">
        <span class="st">Open</span>
        <span>Draft {d['draft']}</span>
        <span>{html.escape(d['category'])}</span>
        <span class="go">Read &rarr;</span>
      </div>
    </a>
'''
idx = idx.replace('\n  </section>\n\n  <footer>', entries + '  </section>\n\n  <footer>', 1)
open(f'{OUT}/index.html', 'w').write(idx)
# README index table
rp = f'{SITE}/artificial-intelligence-exploration/README.md'
r = open(rp).read()
r = re.sub(r'\n\| 0(09|[1-9]\d) \|[^\n]*', '', r)
rows = ''.join(f"\n| {d['num']} | {d['title']} | open — draft {d['draft']} |" for d in data[8:])
r = r.replace('| 008 | What is deep learning? | open — draft 0.1 |', '| 008 | What is deep learning? | open — draft 0.1 |' + rows, 1)
open(rp, 'w').write(r)
print([d['num'] + ' ' + d['title'] for d in data[8:]])
