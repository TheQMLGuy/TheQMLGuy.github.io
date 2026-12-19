"""Render a debate markdown file into a page matching the existing debate template."""
import html, re, sys, datetime
from visuals import BLOCKS, CSS, points

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*([^*]+)\*(?![\w*])', r'<em>\1</em>', t)
    return t

def build(md_path, template_path, prev, nxt, out_path):
    src = open(md_path, encoding='utf-8').read()
    tpl = open(template_path, encoding='utf-8').read()
    head = tpl[:tpl.index('</style>')] + CSS + '</style>'  # tpl is tools/page-head.html
    lines = src.split('\n')
    m = re.match(r'# Debate (\d+) — (.+)', lines[0])
    num, title = m.group(1), m.group(2).strip()
    meta = {}
    for l in lines[1:12]:
        mm = re.match(r'\*\*([A-Za-z ]+):\*\* (.+)', l)
        if mm: meta[mm.group(1)] = mm.group(2).strip()
    status = meta['Status']; draft = re.search(r'draft ([\d.]+)', status).group(1)
    opened = datetime.date.fromisoformat(meta['Opened']).strftime('%-d %b %Y')
    deck = meta['Deck']
    # split into sections by '## '
    body = src.split('\n---\n', 1)[1]
    secs = re.split(r'\n## ', '\n' + body)
    out = []
    forks_html = cross_html = rabbit_html = ''
    first = True
    for sec in secs:
        sec = sec.strip().strip('-').strip()
        if not sec: continue
        heading, _, rest = sec.partition('\n')
        rest = rest.strip().rstrip('-').strip()
        if heading.startswith('Sources'):
            continue
        if heading.startswith('Further down the rabbit hole'):
            groups = re.split(r'\n\*\*([^*]+)\*\*\n', '\n' + rest)
            intro = groups[0].strip()
            parts = ['<section class="rabbit">', '    <h2>Further down the rabbit hole</h2>', f'    <p>{inline(intro)}</p>']
            for i in range(1, len(groups), 2):
                items = [x[2:] for x in groups[i+1].strip().split('\n') if x.startswith('- ')]
                parts.append(f'\n    <div class="rabbit__group">\n      <h3>{inline(groups[i])}</h3>\n      <ul>')
                parts += [f'        <li>{inline(it)}</li>' for it in items]
                parts.append('      </ul>\n    </div>')
            parts.append('  </section>')
            rabbit_html = '\n'.join(parts)
            continue
        if heading.startswith('Cross-debate notes'):
            paras = [p.strip() for p in rest.split('\n\n') if p.strip()]
            lis = []
            for p in paras:
                mm = re.match(r'(Debate \d+)', p)
                lis.append(f'      <li>{inline(p)}</li>' if not mm else f'      <li><strong>{mm.group(1)}</strong>{inline(p[len(mm.group(1)):])}</li>')
            cross_html = '  <div class="cross">\n    <span class="framing__label">Cross-debate notes</span>\n    <ul>\n' + '\n'.join(lis) + '\n    </ul>\n  </div>'
            continue
        hm = re.match(r'(\d+)\. (.+)', heading)
        n, htext = int(hm.group(1)), hm.group(2)
        htext = htext.replace(' — ', ' &mdash; ')
        is_forks = htext.startswith('Open forks')
        block = [f'  <h2><span class="num">{n:02d}</span>{inline(htext).replace("&amp;mdash;", "&mdash;")}</h2>']
        if is_forks:
            block.append('  <p>Nothing below is decided. Each is a fork with a real trade-off, surfaced rather than guessed.</p>')
            block.append('  <ul class="forks">')
            for p in [p.strip() for p in rest.split('\n\n') if p.strip()]:
                fm = re.match(r'\*\*(F\d+)\. ([^*]+)\*\*\s*(.*)', p, re.S)
                if fm:
                    block.append(f'    <li><span class="fid">{fm.group(1)}</span><span class="q">{inline(fm.group(2))}</span> {inline(fm.group(3))}</li>')
            block.append('  </ul>')
            forks_html = '\n'.join(block)
            continue
        blocks = {}
        def stash(m):
            key = f'@@VIS{len(blocks)}@@'
            blocks[key] = BLOCKS[m.group(1)](m.group(2).strip('\n').split('\n'), inline)
            return '\n\n' + key + '\n\n'
        rest = re.sub(r'^::: (\w+)\n(.*?)\n:::$', stash, rest, flags=re.S | re.M)
        paras = [p.strip('\n') for p in rest.split('\n\n') if p.strip()]
        for p in paras:
            if p.strip() in blocks:
                block.append(blocks[p.strip()])
            elif p.startswith('|'):
                rows = [r for r in p.split('\n') if r.startswith('|') and not re.match(r'\|[-| ]+\|$', r)]
                cells = [[c.strip() for c in r.strip('|').split('|')] for r in rows]
                th = ''.join(f'<th>{inline(c)}</th>' for c in cells[0])
                trs = []
                for r in cells[1:]:
                    tds = f'<td class="prop">{inline(r[0])}</td>' + ''.join(f'<td>{inline(c)}</td>' for c in r[1:])
                    trs.append(f'        <tr>{tds}</tr>')
                block.append('  <div class="tablewrap">\n    <table>\n      <thead><tr>' + th + '</tr></thead>\n      <tbody>\n' + '\n'.join(trs) + '\n      </tbody>\n    </table>\n  </div>')
            elif p.startswith('> Tangent:'):
                block.append(f'  <div class="wow"><span class="wow__label">Tangent</span><p>{inline(p[len("> Tangent:"):].strip())}</p></div>')
            elif p.startswith('- '):
                block.append(points(p, inline))
            else:
                text = inline(' '.join(p.split('\n')))
                if first and n == 0:
                    block.append(f'  <p class="lead lead--drop">{text}</p>'); first = False
                else:
                    block.append(f'  <p>{text}</p>')
        out.append('\n'.join(block))
    nav_prev = f'<a href="{prev[0]}">&larr; Debate {prev[1]}</a>'
    nav = nav_prev + (f' &middot; <a href="{nxt[0]}">Next: Debate {nxt[1]} &rarr;</a>' if nxt else '')
    page = head.replace(re.search(r'<title>.*?</title>', head).group(0), f'<title>Debate {num} &mdash; {html.escape(title)} &middot; artificial intelligence exploration</title>')
    page += f'''
</head>
<body>

<button class="toggle" onclick="toggleTheme()" aria-label="Toggle light and dark theme">
  <svg class="toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>
  <svg class="toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
</button>

<header class="masthead">
  <div class="masthead__row">
    <div class="masthead__brand">artificial intelligence exploration<span>.</span></div>
    <div class="masthead__tag">Written by AI<br>Directed by a human</div>
  </div>
  <div class="masthead__sub">
    <span><a href="index.html">All debates</a> &middot; Debate {num}</span>
    <span>{nav}</span>
  </div>
</header>

<div class="lede">
  <div class="lede__inner">
    <div class="kicker">Debate {num}</div>
    <h1 class="title">{inline(title)}</h1>
    <p class="deck">{inline(deck)}</p>
    <div class="metaline">
      <span>Status: <b>Open</b></span>
      <span>Draft <b>{draft}</b></span>
      <span>Opened <b>{opened}</b></span>
      <span>Editor <b>{html.escape(meta["Editor"])}</b></span>
      <span class="stamp">Draft &middot; Not settled</span>
    </div>
  </div>
</div>

<main>
<article>
{chr(10).join(out[:-0] if False else out)}

{cross_html}

{forks_html}

{rabbit_html}
</article>
</main>

<footer>
  <span>artificial intelligence exploration &middot; Issue {num} &middot; Draft {draft}</span>
  <span>Direction set by the editor &middot; <a href="https://github.com/TheQMLGuy/theqmlguy.github.io/tree/main/artificial-intelligence-exploration">source on GitHub</a></span>
</footer>

<script>
  function toggleTheme(){{
    var el=document.documentElement;
    el.setAttribute('data-theme', el.getAttribute('data-theme')==='dark'?'light':'dark');
  }}
</script>
</body>
</html>
'''
    open(out_path, 'w', encoding='utf-8').write(page)
    return num, title, deck, meta.get('Category', ''), draft

if __name__ == '__main__':
    print(build(*sys.argv[1:3], tuple(sys.argv[3].split(',')), tuple(sys.argv[4].split(',')) if sys.argv[4] != '-' else None, sys.argv[5]))
