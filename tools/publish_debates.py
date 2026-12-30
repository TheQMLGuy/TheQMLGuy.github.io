"""Build every debate markdown into the site, and wire it into every index."""
import glob, json, os, re, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_debate import build

SITE = sys.argv[1]
SRC = f'{SITE}/artificial-intelligence-exploration/debates'
OUT = f'{SITE}/public/debates'
TPL = f'{SITE}/tools/page-head.html'
old = {d['num']: d for d in json.load(open(f'{SITE}/src/data/debates.json'))}
mds = sorted(glob.glob(f'{SRC}/[0-9][0-9][0-9]-*.md'))
# A debate uploaded from the phone that the builder cannot parse is skipped, so one bad file never breaks the site.
import tempfile
def builds(md):
    try:
        with tempfile.TemporaryDirectory() as t:
            build(md, TPL, ('index.html', 'index'), None, os.path.join(t, 'x.html'))
        return True
    except Exception as e:
        print(f'SKIPPED {os.path.basename(md)}: {type(e).__name__}: {e}', file=sys.stderr)
        return False
mds = [m for m in mds if builds(m)]
# A debate still being written (no scoreboard yet) waits in the repo until it is finished.
def finished(md):
    if '::: matrix' in open(md, encoding='utf-8').read(): return True
    print(f'HELD {os.path.basename(md)}: unfinished, no scoreboard yet', file=sys.stderr); return False
mds = [m for m in mds if finished(m)]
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
# The debates index, rebuilt whole every time in the design system's world-page layout:
# a hero, three Tiles on how a debate works, then one Tile per debate (the newest in gilt).
from codex_parts import LAYER, PLAY_LAYER, nav, FOOT, glyph, state, ket, arrow, hero_door
tpl = open(TPL, encoding='utf-8').read()
head = tpl.replace('<style>\n</style>\n', '') .replace('<title>AI debates &middot; TheQMLGuy</title>', '<title>AI debates &middot; TheQMLGuy</title>')
def tile(d, gilt=False):
    tone = 'gilt' if gilt else 'raised'
    kicker = 'Newest' if gilt else html.escape(d['category'])
    return (f'      <li><a class="q-tile q-tile-{tone} is-link" href="{d["file"]}"><div class="q-tile-kicker">{glyph("relationship")}<span>{kicker}</span></div>'
            f'<div class="q-tile-figure figure is-num">{d["num"]}</div><h3 class="q-tile-title">{html.escape(d["title"])}</h3>'
            f'<div class="q-tile-body">{html.escape(d["deck"])}</div>'
            f'<div class="q-tile-meta">{state("open", title="Open: not settled")}{ket("draft " + d["draft"])}<span class="go">argue {arrow()}</span></div></a></li>')
newest = list(reversed(data))
tiles = '\n'.join([tile(newest[0], True)] + [tile(d) for d in newest[1:]])
idx = head + f'''<meta name="description" content="Simple questions in AI, argued from every side. Written by AI, directed by Divyansh Tripathi.">
{LAYER}{PLAY_LAYER}
</head>
<body>
<a class="skip" href="#main">skip to the debates</a>
{nav('argue')}

<div class="page" id="main">
  <section class="hero">
    <p class="label">{glyph("relationship")} AI debates</p>
    <h1 class="display-l">Simple questions in AI, argued to win.</h1>
    <p class="lede">A living archive. An AI writes every debate; I set the direction, the scope, and when it ends. Nothing here is settled until I say so.</p>
    {hero_door('argue', 'pearl', 'Pick a side.')}
  </section>

  <section class="section how">
    <div class="section-head"><h2 class="heading-1">How a debate works</h2><span class="ui-s">the same shape every time</span></div>
    <ul class="tiles">
      <li class="q-tile q-tile-raised"><div class="q-tile-kicker">{glyph("action")}<span>Every camp argues to win</span></div><div class="q-tile-figure figure">4</div><h3 class="q-tile-title">rounds</h3><div class="q-tile-body">Openings, attacks, rebuttals, then the arguments that blur every camp together.</div></li>
      <li class="q-tile q-tile-raised"><div class="q-tile-kicker">{glyph("state")}<span>You weigh every point</span></div><div class="q-tile-figure figure">3</div><h3 class="q-tile-title">weights on every point</h3><div class="q-tile-body">Bet on a camp, then weigh each point as you read. Your scale tips, attacks land, and the scoreboard bends to what you need.</div></li>
      <li class="q-tile q-tile-raised"><div class="q-tile-kicker">{glyph("motivation")}<span>No verdicts from me</span></div><div class="q-tile-figure figure">0</div><h3 class="q-tile-title">verdicts</h3><div class="q-tile-body">Each debate ends on open forks: the decisions I still have to make. The only verdict is the one your scale writes.</div></li>
    </ul>
  </section>

  <section class="section">
    <div class="section-head"><h2 class="heading-1">The debates</h2><span class="ui-s">{len(data)} open, newest first</span></div>
    <ul class="tiles">
{tiles}
    </ul>
  </section>
</div>

{FOOT}
</body>
</html>
'''
open(f'{OUT}/index.html', 'w', encoding='utf-8').write(idx)
rp = f'{SITE}/artificial-intelligence-exploration/README.md'
r = open(rp).read()
r = re.sub(r'(\| # \| Debate \| Status \|\n\|[-| ]+\|)(\n\|[^\n]*)*', lambda m: m.group(1) + ''.join(f"\n| {d['num']} | {d['title']} | open — draft {d['draft']} |" for d in data), r, count=1)
open(rp, 'w').write(r)
print([d['num'] + ' ' + d['title'] for d in data])
