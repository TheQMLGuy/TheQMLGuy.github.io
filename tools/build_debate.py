"""Render a debate markdown file into a page in the TheQMLGuy design system (VerbNav, hero, Tiles, Callouts)."""
import html, json, re, sys, datetime
import visuals
from visuals import BLOCKS, CSS, points, camp_key
from codex_parts import LAYER, PLAY_LAYER, nav, FOOT, glyph, state, ket, arrow, hero_door

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*([^*]+)\*(?![\w*])', r'<em>\1</em>', t)
    return t

def ponder(text):
    """The open questions as cards: the question shows, the thought behind it opens when you ask."""
    qs, cur = [], None
    for l in text.split('\n'):
        if not l.strip(): continue
        if not l.startswith(' '):
            cur = [l.strip()[2:], []]; qs.append(cur)
        elif cur:
            cur[1].append(l[2:])
    out = ['  <div class="ponder">']
    for q, sub in qs:
        m = re.match(r'\*\*(.+?)\*\*(.*)', q)
        qt = inline(m.group(1) + m.group(2)) if m else inline(q)
        ans = points('\n'.join(sub), inline) if sub else ''
        out.append(f'    <details class="ponder__q"><summary><span class="ponder__mark" aria-hidden="true">?</span><span>{qt}</span><span class="ponder__open">think, then open</span></summary>{ans}</details>')
    out.append('  </div>')
    return '\n'.join(out)

def linkify(t):
    """Plain-text references with their identifiers turned into links: arXiv IDs, DOIs and web addresses."""
    t = inline(t)
    t = re.sub(r'(https?://[^\s<]+[^\s<.,;)])', r'<a href="\1">\1</a>', t)
    t = re.sub(r'(?<![/\w])arXiv:(\d{4}\.\d{4,5})(v\d+)?', r'<a href="https://arxiv.org/abs/\1">arXiv:\1\2</a>', t)
    t = re.sub(r'(?<![/\w>])(?:doi:\s*)?(10\.\d{4,9}/[^\s<]+[^\s<.,;)])', r'<a href="https://doi.org/\1">\1</a>', t)
    return t

def sources(text):
    items = [p.strip().replace('\n', ' ') for p in text.split('\n\n') if p.strip()]
    items = [i[2:] if i.startswith('- ') else i for i in items]
    lis = '\n'.join(f'      <li>{linkify(i)}</li>' for i in items)
    return f'  <section class="section sources"><div class="section-head"><h2 class="heading-1">Sources</h2><span class="ui-s">every number above comes from one of these</span></div>\n    <ol class="sources-list">\n{lis}\n    </ol>\n  </section>'

def build(md_path, template_path, prev, nxt, out_path):
    src = open(md_path, encoding='utf-8').read()
    tpl = open(template_path, encoding='utf-8').read()
    head = tpl[:tpl.index('</style>')] + CSS + '.sources-list{margin:0;padding-left:1.4em;display:grid;gap:10px;font-size:15px;line-height:1.55;color:var(--ink-muted)}.sources-list a{overflow-wrap:anywhere}' + '</style>' + LAYER + PLAY_LAYER  # tpl is tools/page-head.html; LAYER = the design-system layer
    lines = src.split('\n')
    m = re.match(r'# Debate (\d+) — (.+)', lines[0])
    num, title = m.group(1), m.group(2).strip()
    meta = {}
    for l in lines[1:12]:
        mm = re.match(r'\*\*([A-Za-z ]+):\*\* (.+)', l)
        if mm: meta[mm.group(1)] = mm.group(2).strip()
    status = meta['Status']; draft = re.search(r'draft ([\d.]+)', status).group(1)
    _o = datetime.date.fromisoformat(meta['Opened']); opened = f"{_o.day} {_o.strftime('%b %Y')}"  # %-d is Linux-only
    deck = meta['Deck']
    # The camps are the scoreboard's columns (every debate has one matrix, and it is the scoreboard).
    # Cards name a camp a little differently ('The Long-Context camp' vs 'Long context'), so match by camp_key.
    sb = re.search(r'^::: matrix\n(.*?)\n:::$', src, re.S | re.M)
    sb_rows = [l for l in sb.group(1).split('\n') if l.strip() and not re.match(r'(title|caption):', l)] if sb else []
    card_names = {}
    for cm in re.finditer(r'^::: argue\n(.*?)\n:::$', src, re.S | re.M):
        side = re.search(r'^side:\s*(\w+)', cm.group(1), re.M); name = re.search(r'^camp:\s*(.+)$', cm.group(1), re.M)
        if name: card_names.setdefault(camp_key(name.group(1)), (name.group(1).strip(), side.group(1) if side else 'left'))
    camps = []
    for col in ([c.strip() for c in sb_rows[0].split('|')][1:] if sb_rows else []):
        k = camp_key(col)
        name, side = card_names.get(k, (col, 'left'))
        camps.append(dict(id=re.sub(r' ', '-', k), key=k, name=name, side=side))
    visuals.PLAY['camps'] = {c['key']: c['id'] for c in camps}
    visuals.PLAY['card'] = 0
    play_data = json.dumps(dict(num=num, title=title, camps=[dict(id=c['id'], name=c['name'], side=c['side']) for c in camps]), ensure_ascii=False).replace('</', '<\\/')
    # split into sections by '## '
    body = src.split('\n---\n', 1)[1]
    secs = re.split(r'\n## ', '\n' + body)
    out = []
    forks_html = cross_html = rabbit_html = sources_html = ''
    first = True
    for sec in secs:
        sec = sec.strip().strip('-').strip()
        if not sec: continue
        heading, _, rest = sec.partition('\n')
        rest = rest.strip().rstrip('-').strip()
        if heading.startswith('Sources'):
            sources_html = sources(rest)
            continue
        if heading.startswith('Further down the rabbit hole'):
            groups = re.split(r'\n\*\*([^*]+)\*\*\n', '\n' + rest)
            intro = groups[0].strip()
            parts = ['<section class="rabbit">', f'    <div class="section-head"><h2 class="heading-1">Further down the rabbit hole</h2><span class="ui-s">{inline(intro)}</span></div>', '    <ul class="tiles">']
            for i in range(1, len(groups), 2):
                items = [x[2:] for x in groups[i+1].strip().split('\n') if x.startswith('- ')]
                parts.append(f'      <li class="q-tile q-tile-raised"><div class="q-tile-kicker">{glyph("relationship")}<span>{inline(groups[i])}</span></div>\n        <ul class="q-tile-body">')
                parts += [f'          <li>{inline(it)}</li>' for it in items]
                parts.append('        </ul></li>')
            parts.append('    </ul>\n  </section>')
            rabbit_html = '\n'.join(parts)
            continue
        if heading.startswith('Cross-debate notes'):
            paras = [p.strip() for p in rest.split('\n\n') if p.strip()]
            lis = []
            for p in paras:
                mm = re.match(r'(Debate \d+)', p)
                lis.append(f'      <li>{inline(p)}</li>' if not mm else f'      <li><strong>{mm.group(1)}</strong>{inline(p[len(mm.group(1)):])}</li>')
            cross_html = f'  <section class="q-callout q-callout-relation cross"><div class="q-callout-tab">{glyph("relationship", 14)}<span>Cross-debate notes</span></div>\n    <div class="q-callout-body"><ul>\n' + '\n'.join(lis) + '\n    </ul></div>\n  </section>'
            continue
        hm = re.match(r'(\d+)\. (.+)', heading)
        n, htext = int(hm.group(1)), hm.group(2)
        htext = htext.replace(' — ', ' &mdash; ')
        is_forks = htext.startswith('Open forks')
        block = [f'  <h2 class="dsec"><span class="num">{n:02d}</span><span>{inline(htext).replace("&amp;mdash;", "&mdash;")}</span></h2>']
        if is_forks:
            block.append(f'  <p class="lead">Nothing below is decided yet.</p>')
            block.append('  <ul class="tiles tiles-2 forks">')
            for p in [p.strip() for p in rest.split('\n\n') if p.strip()]:
                fm = re.match(r'\*\*(F\d+)\. ([^*]+)\*\*\s*(.*)', p, re.S)
                if fm:
                    body = f'<div class="q-tile-body">{inline(fm.group(3))}</div>' if fm.group(3).strip() else ''
                    block.append(f'    <li class="q-tile q-tile-raised"><div class="q-tile-kicker">{ket(fm.group(1), "gilt")}{state("open", "open fork")}</div><h3 class="q-tile-title">{inline(fm.group(2))}</h3>{body}</li>')
            block.append('  </ul>')
            forks_html = '\n'.join(block)
            continue
        if htext.startswith('What is still open'):
            block.insert(0, '  <section class="play-verdict" id="play-verdict" hidden aria-live="polite"></section>')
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
                block.append('  <div class="tablewrap q-wt-scroll">\n    <table>\n      <thead><tr>' + th + '</tr></thead>\n      <tbody>\n' + '\n'.join(trs) + '\n      </tbody>\n    </table>\n  </div>')
            elif p.startswith('> Tangent:'):
                block.append(f'  <section class="q-callout q-callout-intuition"><div class="q-callout-tab">{glyph("motivation", 14)}<span>Tangent</span></div><div class="q-callout-body"><p>{inline(p[len("> Tangent:"):].strip())}</p></div></section>')
            elif p.startswith('- ') and htext.startswith('What is still open'):
                block.append(ponder(p))
            elif p.startswith('- '):
                block.append(points(p, inline))
            else:
                text = inline(' '.join(p.split('\n')))
                if first and n == 0:
                    block.append(f'  <p class="lead">{text}</p>'); first = False
                else:
                    block.append(f'  <p>{text}</p>')
        out.append('\n'.join(block))
    def pager_tile(target, label, verb):
        if not target: return ''
        name = 'All debates' if target[1] == 'index' else f'Debate {target[1]}'
        return f'<a class="q-tile q-tile-raised is-link" href="{target[0]}"><div class="q-tile-kicker">{glyph("action")}<span>{label}</span></div><h3 class="q-tile-title">{name}</h3><div class="q-tile-meta"><span class="go">{verb} {arrow()}</span></div></a>'
    pager = '<nav class="pager tiles tiles-2" aria-label="More debates">' + pager_tile(prev, 'Before this', 'go back') + pager_tile(nxt, 'Next', 'keep arguing') + '</nav>'
    page = head.replace(re.search(r'<title>.*?</title>', head).group(0), f'<title>Debate {num}: {html.escape(title)} &middot; AI debates &middot; TheQMLGuy</title>')
    page += f'''<meta name="description" content="{html.escape(deck)}">
</head>
<body>
<a class="skip" href="#main">skip to the debate</a>
{nav('argue')}

<div class="page" id="main">
  <section class="hero">
    <p class="label">{glyph("relationship")} <a href="index.html">AI debates</a> &middot; Debate {num} &middot; {html.escape(meta.get("Category", ""))}</p>
    <h1 class="display-l">{inline(title)}</h1>
    <p class="lede">{inline(deck)}</p>
    <div class="meta">
      {state("open", "open, not settled")}
      <span class="numeral">draft <b>{draft}</b></span>
      <span class="numeral">opened <b>{opened}</b></span>
      <span class="numeral">editor <b>{html.escape(meta["Editor"])}</b></span>
      <a class="q-btn q-btn-plain q-btn-s" href="index.html">all debates</a>
    </div>
    {hero_door('argue', 'pearl', 'Pick a side.')}
  </section>

  <section class="play-gut" id="play-gut" hidden></section>
  <script type="application/json" id="play-data">{play_data}</script>

  <article class="debate">
{chr(10).join(out)}

{cross_html}

{forks_html}
  </article>

{rabbit_html}

{sources_html}

  {pager}
</div>

{FOOT}
</body>
</html>
'''
    open(out_path, 'w', encoding='utf-8').write(page)
    return num, title, deck, meta.get('Category', ''), draft

if __name__ == '__main__':
    print(build(*sys.argv[1:3], tuple(sys.argv[3].split(',')), tuple(sys.argv[4].split(',')) if sys.argv[4] != '-' else None, sys.argv[5]))
