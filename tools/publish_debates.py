"""Build every debate markdown into the site, and wire it into every index."""
import glob, json, os, re, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_debate import build

SITE = sys.argv[1]
SRC = f'{SITE}/artificial-intelligence-exploration/debates'
OUT = f'{SITE}/public/knowledge-base/debates'
TPL = f'{SITE}/tools/page-head.html'
old = {d['num']: d for d in json.load(open(f'{SITE}/src/data/debates.json'))}
mds = sorted(glob.glob(f'{SRC}/[0-9][0-9][0-9]-*.md'))
nums = [os.path.basename(p)[:3] for p in mds]
# keep the published file name a debate already has, so links never break
files = [old[n]['file'] if n in old else f'debate-{os.path.basename(p)[:-3]}.html' for n, p in zip(nums, mds)]
data = []
for i, (md, f) in enumerate(zip(mds, files)):
    prev = (files[i - 1], nums[i - 1]) if i > 0 else ('index.html', 'index')
    nxt = (files[i + 1], nums[i + 1]) if i + 1 < len(files) else None
    num, title, deck, cat, draft = build(md, TPL, prev, nxt, f'{OUT}/{f}')
    data.append(dict(num=num, file=f, title=title, deck=deck, draft=draft, category=cat))
json.dump(data, open(f'{SITE}/src/data/debates.json', 'w'), indent=2, ensure_ascii=False)
idx = open(f'{OUT}/index.html').read()
start = idx.index('<a class="entry"')
end = idx.index('</section>', start)
entries = ''
for d in data:
    entries += f'''<a class="entry" href="{d['file']}">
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
idx = idx[:start] + entries.rstrip() + '\n  ' + idx[end:]
open(f'{OUT}/index.html', 'w').write(idx)
rp = f'{SITE}/artificial-intelligence-exploration/README.md'
r = open(rp).read()
r = re.sub(r'(\| # \| Debate \| Status \|\n\|[-| ]+\|)(\n\|[^\n]*)*', lambda m: m.group(1) + ''.join(f"\n| {d['num']} | {d['title']} | open — draft {d['draft']} |" for d in data), r, count=1)
open(rp, 'w').write(r)
print([d['num'] + ' ' + d['title'] for d in data])
