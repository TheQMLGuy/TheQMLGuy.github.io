"""Visual blocks for debate pages. Each takes the lines inside a ::: block and returns HTML."""
import html, re
from ds_icons import GLYPHS

CSS = r"""
  /* ---- visual blocks, in the TheQMLGuy design system: three inks, gilded extrusions ----
     Line art in pearl, connections as gold hairlines, the one important node as a pearl block,
     numbers in Recursive Mono. No fourth colour, no gradients, no coloured left borders. */
  .vis{margin:var(--space-7) 0 var(--space-6); border:var(--stroke-edge) solid var(--edge); border-radius:var(--radius-2); box-shadow:var(--extrude-2); background:var(--ground-raised); padding:var(--space-6) var(--space-5) var(--space-5); position:relative;}
  .vis__label{position:absolute; top:-14px; left:var(--space-4); display:inline-flex; align-items:center; gap:6px; padding:4px 10px 4px 8px; background:var(--ground-raised); color:var(--ink); border:var(--stroke-edge) solid var(--edge); border-radius:var(--radius-1); box-shadow:var(--extrude-1); font:720 11px/14px var(--font-sans); letter-spacing:.09em; text-transform:uppercase;}
  .vis__label .q-glyph{color:var(--gilt-ink);}
  .vis__cap{font:500 13px/18px var(--font-sans); color:var(--ink-muted); margin:var(--space-4) 0 0;}
  .pts{list-style:none; margin:var(--space-2) 0 var(--space-6); padding:0;}
  .pts li{position:relative; padding:5px 0 5px 22px; line-height:1.55;}
  .pts > li::before{content:""; position:absolute; left:3px; top:16px; width:7px; height:7px; border:var(--stroke-edge) solid var(--edge); border-radius:1px; transform:rotate(45deg);}
  .pts > li > b:first-child{color:var(--ink); font-weight:640;}
  .pts ul{list-style:none; margin:4px 0 2px; padding:0 0 0 2px; border-left:var(--stroke-hair) solid var(--edge);}
  .pts ul li{padding:3px 0 3px 18px; font-size:.93em; color:var(--ink);}
  .pts ul li::before{content:""; position:absolute; left:0; top:15px; width:10px; height:1px; background:var(--edge);}
  .pts ul ul li{font-size:.95em; color:var(--ink-muted);}
  /* flow: pearl boxes joined by gold hairline arrows; the highlighted step is the pearl block */
  .flow{display:flex; flex-wrap:wrap; align-items:stretch; gap:var(--space-2) 0;}
  .flow + .flow{margin-top:var(--space-3);}
  .flow__step{display:flex; align-items:center;}
  .flow__box{border:var(--stroke-edge) solid var(--ink); border-radius:var(--radius-1); background:var(--ground); padding:8px 12px; font:600 13px/18px var(--font-sans); color:var(--ink); max-width:180px; text-align:center;}
  .flow__box small{display:block; font:400 12px/16px var(--font-sans); color:var(--ink-muted); margin-top:3px;}
  .flow__box.hi{background:var(--ink); color:var(--on-ink); border-color:var(--ink); box-shadow:var(--extrude-1);}
  .flow__box.hi small{color:var(--on-ink); opacity:.8;}
  .flow__arrow{font-family:var(--font-mono); color:var(--gilt-ink); padding:0 8px; font-size:18px;}
  /* lanes: each band is a raised row; its name sits in a sunk well */
  .lanes{display:grid; gap:var(--space-2);}
  .lane{display:grid; grid-template-columns:160px 1fr; border:var(--stroke-hair) solid var(--line); border-radius:var(--radius-1); background:var(--ground); overflow:hidden;}
  .lane__name{font-family:var(--font-display); font-weight:700; font-variation-settings:'opsz' 24; font-size:17px; line-height:1.2; color:var(--ink); background:var(--ground-sunk); padding:12px 14px; display:flex; align-items:center; border-right:var(--stroke-hair) solid var(--line);}
  .lane:first-child .lane__name{background:var(--ink); color:var(--on-ink);}
  .lane__body{padding:10px 12px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;}
  .chip{font:600 12px/16px var(--font-sans); border:var(--stroke-hair) solid var(--edge); border-radius:var(--radius-1); padding:3px 8px; color:var(--ink); background:var(--ground-raised);}
  .lane__note{width:100%; font-size:14px; line-height:1.4; color:var(--ink-muted); margin-top:2px;}
  /* matrix: fit dots; the best fit in the row is gilded */
  .matrix{width:100%; border-collapse:collapse; font:440 14.5px/1.4 var(--font-sans); min-width:0;}
  .matrix th{font:720 12px/16px var(--font-sans); color:var(--ink); text-align:center; padding:8px 6px; background:var(--ground-sunk); border-bottom:var(--stroke-edge) solid var(--edge); vertical-align:bottom; text-transform:none; letter-spacing:0;}
  .matrix th:first-child{text-align:left;}
  .matrix td{padding:9px 6px; border-bottom:var(--stroke-hair) solid var(--line); text-align:center;}
  .matrix td:first-child{text-align:left; color:var(--ink); font-weight:600;}
  .matrix tbody tr:hover{background:var(--gilt-wash);}
  .dots{display:inline-flex; gap:3px;} .dots i{width:10px; height:10px; border-radius:50%; border:var(--stroke-edge) solid var(--ink-muted); display:inline-block;} .dots i.on{background:var(--ink); border-color:var(--ink);}
  .dots.best i{border-color:var(--gilt-ink);} .dots.best i.on{background:var(--gilt); border-color:var(--edge);}
  .na{color:var(--ink-faint); font-family:var(--font-mono);}
  .matrix .note{display:block; font-size:11.5px; color:var(--ink-muted); line-height:1.3; margin-top:3px;}
  /* bars: a sunk track holding a pearl bar; the second series is the pearl wash */
  .bars{display:grid; gap:var(--space-3);}
  .bar{display:grid; grid-template-columns:minmax(120px,34%) 1fr; gap:var(--space-3); align-items:center;}
  .bar__label{font:600 14px/1.3 var(--font-sans); color:var(--ink);}
  .bar__label small{display:block; color:var(--ink-muted); font-weight:440; font-size:12.5px;}
  .bar__track{background:var(--ground-sunk); box-shadow:var(--well); border-radius:var(--radius-1); height:26px; position:relative; overflow:hidden;}
  .bar__fill{background:var(--ink); height:100%; display:flex; align-items:center; justify-content:flex-end; padding-right:6px; min-width:fit-content; border-radius:var(--radius-1);}
  .bar__fill.alt{background:var(--ink-wash);}
  .bar__fill span{font:700 12px/1 var(--font-mono); color:var(--on-ink); padding-left:6px; white-space:nowrap;}
  .bar__fill.alt span{color:var(--ink);}
  /* stats: each number is a small Tile; the number is the point, so it is gold */
  .stats{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:var(--space-4);}
  .stat{border:var(--stroke-edge) solid var(--edge); border-radius:var(--radius-2); background:var(--ground); box-shadow:var(--extrude-1); padding:var(--space-4);}
  .stat b{display:block; font-family:var(--font-mono); font-weight:700; font-size:clamp(28px,3.6vw,38px); line-height:1; color:var(--gilt-ink); letter-spacing:-.02em;}
  .stat span{display:block; font-size:14px; line-height:1.35; color:var(--ink-muted); margin-top:var(--space-2);}
  /* versus: two blocks; + and - are told apart by glyph, not colour */
  .versus{display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:var(--space-4);}
  .side{border:var(--stroke-edge) solid var(--edge); border-radius:var(--radius-2); background:var(--ground); padding:var(--space-4);}
  .side:first-child{background:var(--ink); color:var(--on-ink); border-color:var(--ink); box-shadow:var(--extrude-1);}
  .side h4{margin:0 0 var(--space-2); font-family:var(--font-display); font-weight:700; font-variation-settings:'opsz' 24; font-size:19px; color:inherit;}
  .side ul{margin:0; padding:0; list-style:none;} .side li{position:relative; padding:4px 0 4px 18px; font-size:15px; line-height:1.45;}
  .side li::before{content:"+"; position:absolute; left:0; top:4px; font-family:var(--font-mono); font-weight:700;}
  .side li.con::before{content:"\2212";}
  /* timeline: a gold hairline with dated stops */
  .tl{position:relative; padding-left:22px; border-left:var(--stroke-edge) solid var(--edge);}
  .tl__item{position:relative; padding:0 0 var(--space-4);}
  .tl__item::before{content:""; position:absolute; left:-30px; top:6px; width:12px; height:12px; border-radius:50%; background:var(--ground-raised); border:var(--stroke-edge) solid var(--edge);}
  .tl__date{font:700 12px/16px var(--font-mono); color:var(--gilt-ink);}
  .tl__text{font-size:15.5px; line-height:1.45;}
  /* decision tree: the question is the pearl block; the answers end in raised results */
  .decide{font-size:15px;}
  .decide .q{display:inline-block; border:var(--stroke-edge) solid var(--ink); border-radius:var(--radius-1); background:var(--ground); padding:7px 12px; font-family:var(--font-display); font-weight:700; font-variation-settings:'opsz' 20; color:var(--ink); line-height:1.3;}
  .decide > .q{background:var(--ink); color:var(--on-ink); box-shadow:var(--extrude-1);}
  .decide ul{list-style:none; margin:0; padding:0 0 0 26px; position:relative;}
  .decide li{position:relative; padding:10px 0 0 20px;}
  .decide li::before{content:""; position:absolute; left:0; top:0; bottom:0; border-left:var(--stroke-hair) solid var(--edge);}
  .decide li:last-child::before{bottom:auto; height:24px;}
  .decide li::after{content:""; position:absolute; left:0; top:24px; width:16px; border-top:var(--stroke-hair) solid var(--edge);}
  .decide .a{font:720 11px/14px var(--font-sans); text-transform:uppercase; letter-spacing:.09em; color:var(--ink-muted); margin-right:8px;}
  .decide .r{display:inline-block; background:var(--ground-raised); color:var(--ink); border:var(--stroke-edge) solid var(--edge); border-radius:var(--radius-1); box-shadow:var(--extrude-1); padding:4px 10px; font:700 13px/18px var(--font-sans);}
  /* spectrum: a gold hairline axis, items placed on it */
  .spec{position:relative; padding:44px 0 10px;}
  .spec__axis{height:var(--stroke-edge); background:var(--edge); position:relative;}
  .spec__ends{display:flex; justify-content:space-between; font:720 11px/14px var(--font-sans); letter-spacing:.09em; text-transform:uppercase; color:var(--ink-muted); margin-top:var(--space-3);}
  .spec__pt{position:absolute; bottom:-7px; transform:translateX(-50%); text-align:center; font:600 12.5px/1.2 var(--font-sans); color:var(--ink); width:110px;}
  .spec.has-lift{padding-top:84px;} .spec__pt.lift::after{margin-top:34px;} .spec__pt.lift::before{content:""; position:absolute; left:50%; bottom:12px; height:28px; border-left:var(--stroke-hair) solid var(--edge);}
  .spec__pt::after{content:""; display:block; width:12px; height:12px; border-radius:50%; background:var(--ground); border:var(--stroke-edge) solid var(--ink); margin:5px auto 0;}
  /* argue: one camp's speech card, a raised block with a gilded edge.
     Left camp: raised. Right camp: the pearl block. Middle (the blur): a dashed edge. */
  .argue{margin:var(--space-6) 0; max-width:88%; border:var(--stroke-edge) solid var(--edge); border-radius:var(--radius-2); box-shadow:var(--extrude-2); background:var(--ground-raised); position:relative; padding:var(--space-4) var(--space-5);}
  .argue.right{margin-left:auto; background:var(--ink); color:var(--on-ink); border-color:var(--ink);}
  .argue.mid{margin-left:auto; margin-right:auto; border-style:dashed; box-shadow:none; background:var(--ground);}
  .argue__who{display:flex; justify-content:space-between; gap:10px; font:720 11px/14px var(--font-sans); letter-spacing:.09em; text-transform:uppercase; margin-bottom:var(--space-2); color:var(--gilt-ink);}
  .argue.right .argue__who{color:var(--on-ink);}
  .argue.mid .argue__who{color:var(--ink-muted);}
  .argue__who em{font-style:normal; opacity:.75; letter-spacing:.06em;}
  .argue__claim{font-family:var(--font-display); font-weight:720; font-variation-settings:'opsz' 30; font-size:clamp(20px,2.4vw,24px); line-height:1.2; color:inherit; margin:0 0 var(--space-2);}
  .argue ul{list-style:none; margin:0; padding:0;}
  .argue li{position:relative; padding:4px 0 4px 20px; font-size:15.5px; line-height:1.5;}
  .argue li::before{content:"\203A"; position:absolute; left:2px; top:2px; font-family:var(--font-display); font-weight:900; color:var(--gilt-ink);}
  .argue.right li::before{color:inherit;}
  .argue__tail{position:absolute; bottom:-10px; left:28px; width:16px; height:16px; background:inherit; border-right:var(--stroke-edge) solid var(--edge); border-bottom:var(--stroke-edge) solid var(--edge); transform:rotate(45deg);}
  .argue.right .argue__tail{left:auto; right:28px; border-color:var(--ink);}
  .argue.mid .argue__tail{display:none;}
  .round{display:flex; align-items:center; gap:var(--space-3); margin:var(--space-8) 0 var(--space-2); font:720 11px/14px var(--font-sans); letter-spacing:.09em; text-transform:uppercase; color:var(--ink-muted);}
  .round::before,.round::after{content:""; flex:1; height:var(--stroke-hair); background:var(--edge);}
  @media (max-width:640px){ .lane{grid-template-columns:1fr;} .lane__name{border-right:0;} .bar{grid-template-columns:1fr; gap:4px;} .spec__pt{width:80px; font-size:11px;} .argue{max-width:100%;} }
"""

# The playable layer (public/codex/debates-play.js) reads data-* attributes these blocks print.
# build_debate.py fills PLAY before rendering a debate: its camps (from the scoreboard) and a card counter.
PLAY = dict(camps={}, card=0)

def camp_key(name):
    """'The Long-Context camp' and 'Long context' are the same camp."""
    k = re.sub(r'[^a-z0-9]+', ' ', name.lower()).strip()
    k = re.sub(r'^the ', '', k)
    return re.sub(r' camp$', '', k)

def camp_id(name):
    return PLAY['camps'].get(camp_key(name), '')

def esc(t, inline):
    return inline(t)

def parse_kv(lines):
    meta, body = {}, []
    for l in lines:
        m = re.match(r'(title|caption|ends|unit|max):\s*(.*)', l)
        if m: meta[m.group(1)] = m.group(2)
        else: body.append(l)
    return meta, [b for b in body if b.strip()]

# Each visual's tab carries the ontology glyph for what it shows.
KIND_GLYPH = dict(flow='relationship', lanes='entity', matrix='property', bars='state', stats='state', versus='relationship', timeline='state', decide='action', spectrum='property')

def glyph(name, size=14):
    return f'<svg class="q-glyph" viewBox="0 0 256 256" width="{size}" height="{size}" aria-hidden="true" focusable="false">{GLYPHS[name]}</svg>'

def frame(label, inner, cap, inline, kind='flow'):
    c = f'<p class="vis__cap">{inline(cap)}</p>' if cap else ''
    return f'  <figure class="vis"><span class="vis__label">{glyph(KIND_GLYPH.get(kind, "entity"))}<span>{inline(label)}</span></span>\n{inner}\n  {c}</figure>'

def flow(lines, inline):
    meta, body = parse_kv(lines)
    rows = []
    for line in body:
        steps = [s.strip() for s in line.split('->')]
        parts = []
        for i, s in enumerate(steps):
            hi = s.startswith('*') and s.endswith('*') and len(s) > 2
            s = s.strip('*') if hi else s
            name, _, sub = s.partition('::')
            sm = f'<small>{inline(sub.strip())}</small>' if sub else ''
            arrow = '<span class="flow__arrow">&rarr;</span>' if i < len(steps) - 1 else ''
            parts.append(f'<div class="flow__step"><div class="flow__box{" hi" if hi else ""}">{inline(name.strip())}{sm}</div>{arrow}</div>')
        rows.append('<div class="flow">' + ''.join(parts) + '</div>')
    return frame(meta.get('title', 'Diagram'), '\n'.join(rows), meta.get('caption'), inline, 'flow')

def lanes(lines, inline):
    meta, body = parse_kv(lines)
    out = []
    for l in body:
        name, _, rest = l.partition('|')
        chips, _, note = rest.partition('||')
        cs = ''.join(f'<span class="chip">{inline(c.strip())}</span>' for c in chips.split(',') if c.strip())
        nt = f'<span class="lane__note">{inline(note.strip())}</span>' if note.strip() else ''
        out.append(f'<div class="lane"><div class="lane__name">{inline(name.strip())}</div><div class="lane__body">{cs}{nt}</div></div>')
    return frame(meta.get('title', 'Map'), '<div class="lanes">' + ''.join(out) + '</div>', meta.get('caption'), inline, 'lanes')

def dot_value(v):
    v = v.split('~', 1)[0].strip().rstrip('!')
    return 0 if v in ('0', '-', '') else int(v)

def dots(v):
    v = v.strip()
    note = ''
    if '~' in v: v, note = [x.strip() for x in v.split('~', 1)]
    best = v.endswith('!')
    v = v.rstrip('!')
    if v in ('0', '-', ''): d = '<span class="na">&mdash;</span>'
    else:
        n = int(v); d = f'<span class="dots{" best" if best else ""}" title="{n} of 3">' + ''.join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(3)) + '</span>'
    return d + (f'<span class="note">{html.escape(note)}</span>' if note else '')

def matrix(lines, inline):
    meta, body = parse_kv(lines)
    head = [c.strip() for c in body[0].split('|')]
    th = f'<th>{inline(head[0])}</th>' + ''.join(f'<th data-camp="{camp_id(c)}">{inline(c)}</th>' for c in head[1:])
    trs = []
    for l in body[1:]:
        cells = [c.strip() for c in l.split('|')]
        trs.append('<tr><td>' + inline(cells[0]) + '</td>' + ''.join(f'<td data-v="{dot_value(c)}">{dots(c)}</td>' for c in cells[1:]) + '</tr>')
    cap = meta.get('caption', '') or 'Filled dots: how well it fits. Gold marks the best fit in the row.'
    return frame(meta.get('title', 'Compared'), f'<div style="overflow-x:auto"><table class="matrix" data-play="matrix"><thead><tr>{th}</tr></thead><tbody>{"".join(trs)}</tbody></table></div>', cap, inline, 'matrix')

def bars(lines, inline):
    meta, body = parse_kv(lines)
    rows = []
    for l in body:
        p = [x.strip() for x in l.split('|')]
        label, val = p[0], p[1]
        shown = p[2] if len(p) > 2 and p[2] else val
        sub = p[3] if len(p) > 3 else ''
        alt = label.startswith('*'); label = label.lstrip('*')
        rows.append((label, float(val), shown, sub, alt))
    mx = float(meta.get('max', max(r[1] for r in rows)))
    out = []
    for label, v, shown, sub, alt in rows:
        w = max(2.0, 100 * v / mx)
        s = f'<small>{inline(sub)}</small>' if sub else ''
        out.append(f'<div class="bar"><div class="bar__label">{inline(label)}{s}</div><div class="bar__track"><div class="bar__fill{" alt" if alt else ""}" style="width:{w:.1f}%"><span>{html.escape(shown)}</span></div></div></div>')
    return frame(meta.get('title', 'Numbers'), '<div class="bars">' + ''.join(out) + '</div>', meta.get('caption'), inline, 'bars')

def stats(lines, inline):
    meta, body = parse_kv(lines)
    out = ''.join(f'<div class="stat"><b>{html.escape(a.strip())}</b><span>{inline(b.strip())}</span></div>' for a, _, b in (l.partition('|') for l in body))
    return frame(meta.get('title', 'In numbers'), f'<div class="stats">{out}</div>', meta.get('caption'), inline, 'stats')

def versus(lines, inline):
    meta, body = parse_kv(lines)
    sides, cur = [], None
    for l in body:
        if l.startswith('@ '):
            cur = [l[2:], []]; sides.append(cur)
        elif l.startswith('+ ') or l.startswith('- '):
            cur[1].append(('con' if l.startswith('- ') else '', l[2:]))
    out = ''.join(f'<div class="side"><h4>{inline(n)}</h4><ul>' + ''.join(f'<li class="{c}">{inline(t)}</li>' for c, t in items) + '</ul></div>' for n, items in sides)
    return frame(meta.get('title', 'The two cases'), f'<div class="versus" data-play="versus">{out}</div>', meta.get('caption'), inline, 'versus')

def timeline(lines, inline):
    meta, body = parse_kv(lines)
    out = ''.join(f'<div class="tl__item"><div class="tl__date">{html.escape(d.strip())}</div><div class="tl__text">{inline(t.strip())}</div></div>' for d, _, t in (l.partition('|') for l in body))
    return frame(meta.get('title', 'Timeline'), f'<div class="tl">{out}</div>', meta.get('caption'), inline, 'timeline')

def decide(lines, inline):
    meta, body = parse_kv(lines)
    root = body[0]
    def node(text):
        a, sep, r = text.partition('->')
        if sep:
            return f'<span class="a">{inline(a.strip())}</span><span class="r">{inline(r.strip())}</span>' if not r.strip().endswith('?') else f'<span class="a">{inline(a.strip())}</span><span class="q">{inline(r.strip())}</span>'
        return f'<span class="q">{inline(text)}</span>'
    # build nested list from indentation
    items = []
    for l in body[1:]:
        ind = (len(l) - len(l.lstrip(' '))) // 2
        items.append((ind, l.strip()[2:] if l.strip().startswith('- ') else l.strip()))
    def render(i, level):
        out = ['<ul>']
        while i < len(items) and items[i][0] >= level:
            if items[i][0] == level:
                txt = items[i][1]; i += 1
                child = ''
                if i < len(items) and items[i][0] > level:
                    child, i = render(i, level + 1)
                out.append(f'<li>{node(txt)}{child}</li>')
            else:
                break
        out.append('</ul>')
        return ''.join(out), i
    tree, _ = render(0, 0)
    return frame(meta.get('title', 'How to choose'), f'<div class="decide" data-play="decide"><span class="q">{inline(root)}</span>{tree}</div>', meta.get('caption'), inline, 'decide')

def spectrum(lines, inline):
    meta, body = parse_kv(lines)
    ends = [e.strip() for e in meta.get('ends', ' | ').split('|')]
    items = sorted(((float(p.strip()), n.strip()) for n, _, p in (l.rpartition('|') for l in body)), key=lambda x: x[0])
    # a label too close to the one before it rises onto a second line, on a leader, so no two collide
    out, last, lifted = [], -100.0, False
    for pos, name in items:
        lift = pos - last < 16
        last = pos if not lift else last
        lifted |= lift
        out.append(f'<div class="spec__pt{" lift" if lift else ""}" style="left:{pos}%">{inline(name)}</div>')
    pts = ''.join(out)
    return frame(meta.get('title', 'Spectrum'), f'<div class="spec{" has-lift" if lifted else ""}" data-play="spectrum"><div class="spec__axis">{pts}</div><div class="spec__ends"><span>{inline(ends[0])}</span><span>{inline(ends[-1])}</span></div></div>', meta.get('caption'), inline, 'spectrum')

def argue(lines, inline):
    meta = {}; pts = []
    for l in lines:
        m = re.match(r'(side|camp|claim|target):\s*(.*)', l)
        if m: meta[m.group(1)] = m.group(2).strip()
        elif l.startswith('+ '): pts.append(l[2:])
    side = meta.get('side', 'left')
    tgt = f'<em>{"&rarr; " + inline(meta["target"])}</em>' if meta.get('target') else ''
    ul = '<ul>' + ''.join(f'<li>{inline(p)}</li>' for p in pts) + '</ul>' if pts else ''
    cid = camp_id(meta.get('camp', ''))
    if cid:
        PLAY['card'] += 1
        tkey = camp_key(meta.get('target', ''))
        targets = ' '.join(i for k, i in PLAY['camps'].items() if i != cid and tkey and (k in tkey or any(w in tkey.split() for w in ('all', 'both', 'other'))))
        play = f' data-camp="{cid}" data-card="{PLAY["card"]}"' + (f' data-target="{targets}"' if targets else '')
    else:
        play, side = '', side + ' twist'
    return f'  <div class="argue {side}"{play}><div class="argue__who"><span>{inline(meta.get("camp", ""))}</span>{tgt}</div><p class="argue__claim">{inline(meta.get("claim", ""))}</p>{ul}<span class="argue__tail"></span></div>'

def round_(lines, inline):
    return f'  <div class="round">{inline(" ".join(l.strip() for l in lines if l.strip()))}</div>'

BLOCKS = dict(argue=argue, round=round_, flow=flow, lanes=lanes, matrix=matrix, bars=bars, stats=stats, versus=versus, timeline=timeline, decide=decide, spectrum=spectrum)

def points(text, inline):
    """Nested '- ' lists (2-space indent) into the hierarchical point style."""
    items = []
    for l in text.split('\n'):
        if not l.strip(): continue
        ind = (len(l) - len(l.lstrip(' '))) // 2
        items.append((ind, l.strip()[2:]))
    def render(i, level, cls):
        out = [f'<ul{cls}>']
        while i < len(items) and items[i][0] >= level:
            if items[i][0] == level:
                t = items[i][1]; i += 1
                child = ''
                if i < len(items) and items[i][0] > level:
                    child, i = render(i, level + 1, '')
                m = re.match(r'\*\*(.+?)\*\*(.*)', t)
                body = f'<b>{inline(m.group(1))}</b>{inline(m.group(2))}' if m else inline(t)
                out.append(f'<li>{body}{child}</li>')
            else: break
        out.append('</ul>')
        return ''.join(out), i
    h, _ = render(0, 0, ' class="pts"')
    return '  ' + h
