"""Visual blocks for debate pages. Each takes the lines inside a ::: block and returns HTML."""
import html, re

CSS = r"""
  /* ---- visual blocks ---- */
  .vis{margin:30px 0 30px; border:1px solid var(--rule-strong); background:var(--paper-2); padding:20px 20px 16px; position:relative;}
  .vis__label{position:absolute; top:-11px; left:18px; background:var(--paper); padding:0 10px; font-family:var(--mono); font-size:10.5px; font-weight:600; letter-spacing:.2em; text-transform:uppercase; color:var(--accent);}
  .vis__cap{font-family:var(--mono); font-size:11px; color:var(--dim); letter-spacing:.03em; line-height:1.5; margin:12px 0 0;}
  .pts{list-style:none; margin:6px 0 26px; padding:0;}
  .pts li{position:relative; padding:5px 0 5px 22px; line-height:1.55;}
  .pts > li::before{content:""; position:absolute; left:2px; top:15px; width:8px; height:8px; background:var(--accent); border-radius:1px; transform:rotate(45deg);}
  .pts > li > b:first-child{color:var(--ink);}
  .pts ul{list-style:none; margin:4px 0 2px; padding:0 0 0 2px; border-left:1px solid var(--rule-strong);}
  .pts ul li{padding:3px 0 3px 18px; font-size:.93em; color:var(--text);}
  .pts ul li::before{content:""; position:absolute; left:0; top:15px; width:10px; height:1px; background:var(--rule-strong);}
  .pts ul ul li{font-size:.95em; color:var(--dim);}
  /* flow */
  .flow{display:flex; flex-wrap:wrap; align-items:stretch; gap:8px 0;}
  .flow__step{display:flex; align-items:center;}
  .flow__box{border:1.5px solid var(--ink); background:var(--paper); padding:8px 12px; font-family:var(--mono); font-size:12.5px; line-height:1.35; color:var(--ink); max-width:170px; text-align:center;}
  .flow__box small{display:block; font-family:var(--serif); font-size:12.5px; color:var(--dim); font-style:italic; margin-top:3px;}
  .flow__box.hi{border-color:var(--accent); color:var(--accent); background:var(--accent-soft);}
  .flow__arrow{font-family:var(--mono); color:var(--accent); padding:0 8px; font-size:18px;}
  /* lanes */
  .lanes{display:grid; gap:8px;}
  .lane{display:grid; grid-template-columns:150px 1fr; border:1px solid var(--rule); background:var(--paper);}
  .lane__name{font-family:var(--display); font-weight:600; font-size:17px; color:var(--paper); background:var(--ink); padding:12px 14px; display:flex; align-items:center;}
  .lane:nth-child(2) .lane__name{background:var(--accent);} .lane:nth-child(3) .lane__name{background:var(--accent-2);} .lane:nth-child(4) .lane__name{background:var(--dim);}
  .lane__body{padding:10px 12px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;}
  .chip{font-family:var(--mono); font-size:12px; border:1px solid var(--rule-strong); border-radius:2px; padding:3px 8px; color:var(--text); background:var(--paper-2);}
  .lane__note{width:100%; font-size:14.5px; color:var(--dim); font-style:italic; margin-top:2px;}
  /* matrix */
  .matrix{width:100%; border-collapse:collapse; font-size:14.5px;}
  .matrix th{font-family:var(--mono); font-size:10.5px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); text-align:center; padding:8px 6px; border-bottom:1.5px solid var(--rule-strong); vertical-align:bottom;}
  .matrix th:first-child{text-align:left;}
  .matrix td{padding:9px 6px; border-bottom:1px solid var(--rule); text-align:center;}
  .matrix td:first-child{text-align:left; color:var(--ink); font-weight:500;}
  .dots{display:inline-flex; gap:3px;} .dots i{width:10px; height:10px; border-radius:50%; border:1.5px solid var(--accent); display:inline-block;} .dots i.on{background:var(--accent);}
  .dots.best i.on{background:var(--accent-2); border-color:var(--accent-2);} .dots.best i{border-color:var(--accent-2);}
  .na{color:var(--dim); font-family:var(--mono);}
  .matrix .note{display:block; font-size:11.5px; color:var(--dim); font-style:italic; line-height:1.3; margin-top:3px;}
  /* bars */
  .bars{display:grid; gap:10px;}
  .bar{display:grid; grid-template-columns:minmax(120px,34%) 1fr; gap:12px; align-items:center;}
  .bar__label{font-size:14.5px; color:var(--ink); line-height:1.3;}
  .bar__label small{display:block; color:var(--dim); font-style:italic; font-size:12.5px;}
  .bar__track{background:var(--accent-soft); height:24px; position:relative;}
  .bar__fill{background:var(--accent); height:100%; display:flex; align-items:center; justify-content:flex-end; padding-right:6px; min-width:fit-content;}
  .bar__fill.alt{background:var(--accent-2);}
  .bar__fill span{font-family:var(--mono); font-size:11.5px; color:var(--paper); font-weight:600; padding-left:6px; white-space:nowrap;}
  /* stats */
  .stats{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:14px;}
  .stat{border-top:3px solid var(--accent); padding-top:8px;}
  .stat b{display:block; font-family:var(--display); font-weight:900; font-size:clamp(30px,4vw,42px); line-height:1; color:var(--accent); letter-spacing:-.02em;}
  .stat span{display:block; font-size:14px; line-height:1.35; color:var(--text); margin-top:6px;}
  /* versus */
  .versus{display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px;}
  .side{border:1px solid var(--rule-strong); background:var(--paper); padding:14px 16px;}
  .side h4{margin:0 0 8px; font-family:var(--display); font-weight:600; font-size:19px; color:var(--ink);}
  .side:nth-child(1) h4{color:var(--accent);} .side:nth-child(2) h4{color:var(--accent-2);}
  .side ul{margin:0; padding:0; list-style:none;} .side li{position:relative; padding:4px 0 4px 18px; font-size:15px; line-height:1.45;}
  .side li::before{content:"+"; position:absolute; left:0; top:4px; font-family:var(--mono); color:var(--accent-2); font-weight:600;}
  .side li.con::before{content:"\2212"; color:var(--accent);}
  /* timeline */
  .tl{position:relative; padding-left:22px; border-left:2px solid var(--accent);}
  .tl__item{position:relative; padding:0 0 14px;}
  .tl__item::before{content:""; position:absolute; left:-29px; top:7px; width:12px; height:12px; border-radius:50%; background:var(--paper); border:2px solid var(--accent);}
  .tl__date{font-family:var(--mono); font-size:11.5px; font-weight:600; letter-spacing:.08em; color:var(--accent); text-transform:uppercase;}
  .tl__text{font-size:15.5px; line-height:1.45;}
  /* decision tree */
  .decide{font-size:15px;}
  .decide .q{display:inline-block; border:1.5px solid var(--ink); background:var(--paper); padding:7px 12px; font-family:var(--display); font-weight:600; color:var(--ink); line-height:1.3;}
  .decide ul{list-style:none; margin:0; padding:0 0 0 26px; position:relative;}
  .decide li{position:relative; padding:10px 0 0 20px;}
  .decide li::before{content:""; position:absolute; left:0; top:0; bottom:0; border-left:1.5px solid var(--rule-strong);}
  .decide li:last-child::before{bottom:auto; height:24px;}
  .decide li::after{content:""; position:absolute; left:0; top:24px; width:16px; border-top:1.5px solid var(--rule-strong);}
  .decide .a{font-family:var(--mono); font-size:11.5px; text-transform:uppercase; letter-spacing:.08em; color:var(--dim); margin-right:8px;}
  .decide .r{display:inline-block; background:var(--accent); color:var(--paper); padding:5px 10px; font-family:var(--mono); font-size:12.5px; font-weight:600;}
  /* spectrum */
  .spec{position:relative; padding:34px 0 10px;}
  .spec__axis{height:4px; background:linear-gradient(90deg,var(--accent-2),var(--accent)); position:relative;}
  .spec__ends{display:flex; justify-content:space-between; font-family:var(--mono); font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); margin-top:10px;}
  .spec__pt{position:absolute; top:0; transform:translateX(-50%); text-align:center; font-size:12.5px; line-height:1.2; color:var(--ink); width:110px;}
  .spec__pt::after{content:""; display:block; width:12px; height:12px; border-radius:50%; background:var(--paper); border:2.5px solid var(--ink); margin:5px auto 0;}
  /* argue: one camp's speech */
  .argue{margin:26px 0; max-width:92%; border:1.5px solid var(--ink); background:var(--paper); position:relative; padding:16px 18px 14px;}
  .argue.right{margin-left:auto; border-color:var(--accent-2);}
  .argue.left{border-color:var(--accent);}
  .argue.mid{margin-left:auto; margin-right:auto; border-style:dashed; border-color:var(--dim);}
  .argue__who{display:flex; justify-content:space-between; gap:10px; font-family:var(--mono); font-size:10.5px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; margin-bottom:6px;}
  .argue.left .argue__who{color:var(--accent);} .argue.right .argue__who{color:var(--accent-2);} .argue.mid .argue__who{color:var(--dim);}
  .argue__who em{font-style:normal; color:var(--dim); letter-spacing:.08em;}
  .argue__claim{font-family:var(--display); font-weight:600; font-size:clamp(21px,2.6vw,27px); line-height:1.18; letter-spacing:-.01em; color:var(--ink); margin:0 0 10px;}
  .argue ul{list-style:none; margin:0; padding:0;}
  .argue li{position:relative; padding:4px 0 4px 20px; font-size:15.5px; line-height:1.5;}
  .argue li::before{content:"\203A"; position:absolute; left:2px; top:2px; font-family:var(--display); font-weight:900; color:var(--accent);}
  .argue.right li::before{color:var(--accent-2);}
  .argue__tail{position:absolute; bottom:-11px; left:28px; width:18px; height:18px; background:var(--paper); border-right:1.5px solid var(--accent); border-bottom:1.5px solid var(--accent); transform:rotate(45deg);}
  .argue.right .argue__tail{left:auto; right:28px; border-color:var(--accent-2);}
  .argue.mid .argue__tail{display:none;}
  .round{display:flex; align-items:center; gap:14px; margin:46px 0 6px; font-family:var(--mono); font-size:11px; font-weight:600; letter-spacing:.22em; text-transform:uppercase; color:var(--dim);}
  .round::before,.round::after{content:""; flex:1; height:1px; background:var(--rule-strong);}
  @media (max-width:640px){ .lane{grid-template-columns:1fr;} .bar{grid-template-columns:1fr; gap:4px;} .flow__arrow{transform:none;} .spec__pt{width:80px; font-size:11px;} }
"""

def esc(t, inline):
    return inline(t)

def parse_kv(lines):
    meta, body = {}, []
    for l in lines:
        m = re.match(r'(title|caption|ends|unit|max):\s*(.*)', l)
        if m: meta[m.group(1)] = m.group(2)
        else: body.append(l)
    return meta, [b for b in body if b.strip()]

def frame(label, inner, cap, inline):
    c = f'<p class="vis__cap">{inline(cap)}</p>' if cap else ''
    return f'  <figure class="vis"><span class="vis__label">{inline(label)}</span>\n{inner}\n  {c}</figure>'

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
    return frame(meta.get('title', 'Diagram'), '\n'.join(rows), meta.get('caption'), inline)

def lanes(lines, inline):
    meta, body = parse_kv(lines)
    out = []
    for l in body:
        name, _, rest = l.partition('|')
        chips, _, note = rest.partition('||')
        cs = ''.join(f'<span class="chip">{inline(c.strip())}</span>' for c in chips.split(',') if c.strip())
        nt = f'<span class="lane__note">{inline(note.strip())}</span>' if note.strip() else ''
        out.append(f'<div class="lane"><div class="lane__name">{inline(name.strip())}</div><div class="lane__body">{cs}{nt}</div></div>')
    return frame(meta.get('title', 'Map'), '<div class="lanes">' + ''.join(out) + '</div>', meta.get('caption'), inline)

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
    th = ''.join(f'<th>{inline(c)}</th>' for c in head)
    trs = []
    for l in body[1:]:
        cells = [c.strip() for c in l.split('|')]
        trs.append('<tr><td>' + inline(cells[0]) + '</td>' + ''.join(f'<td>{dots(c)}</td>' for c in cells[1:]) + '</tr>')
    cap = meta.get('caption', '') or 'Filled dots: how well it fits. Green marks the best fit in the row.'
    return frame(meta.get('title', 'Compared'), f'<div style="overflow-x:auto"><table class="matrix"><thead><tr>{th}</tr></thead><tbody>{"".join(trs)}</tbody></table></div>', cap, inline)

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
    return frame(meta.get('title', 'Numbers'), '<div class="bars">' + ''.join(out) + '</div>', meta.get('caption'), inline)

def stats(lines, inline):
    meta, body = parse_kv(lines)
    out = ''.join(f'<div class="stat"><b>{html.escape(a.strip())}</b><span>{inline(b.strip())}</span></div>' for a, _, b in (l.partition('|') for l in body))
    return frame(meta.get('title', 'In numbers'), f'<div class="stats">{out}</div>', meta.get('caption'), inline)

def versus(lines, inline):
    meta, body = parse_kv(lines)
    sides, cur = [], None
    for l in body:
        if l.startswith('@ '):
            cur = [l[2:], []]; sides.append(cur)
        elif l.startswith('+ ') or l.startswith('- '):
            cur[1].append(('con' if l.startswith('- ') else '', l[2:]))
    out = ''.join(f'<div class="side"><h4>{inline(n)}</h4><ul>' + ''.join(f'<li class="{c}">{inline(t)}</li>' for c, t in items) + '</ul></div>' for n, items in sides)
    return frame(meta.get('title', 'The two cases'), f'<div class="versus">{out}</div>', meta.get('caption'), inline)

def timeline(lines, inline):
    meta, body = parse_kv(lines)
    out = ''.join(f'<div class="tl__item"><div class="tl__date">{html.escape(d.strip())}</div><div class="tl__text">{inline(t.strip())}</div></div>' for d, _, t in (l.partition('|') for l in body))
    return frame(meta.get('title', 'Timeline'), f'<div class="tl">{out}</div>', meta.get('caption'), inline)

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
    return frame(meta.get('title', 'How to choose'), f'<div class="decide"><span class="q">{inline(root)}</span>{tree}</div>', meta.get('caption'), inline)

def spectrum(lines, inline):
    meta, body = parse_kv(lines)
    ends = [e.strip() for e in meta.get('ends', ' | ').split('|')]
    pts = ''.join(f'<div class="spec__pt" style="left:{float(p.strip())}%">{inline(n.strip())}</div>' for n, _, p in (l.rpartition('|') for l in body))
    return frame(meta.get('title', 'Spectrum'), f'<div class="spec"><div class="spec__axis">{pts}</div><div class="spec__ends"><span>{inline(ends[0])}</span><span>{inline(ends[-1])}</span></div></div>', meta.get('caption'), inline)

def argue(lines, inline):
    meta = {}; pts = []
    for l in lines:
        m = re.match(r'(side|camp|claim|target):\s*(.*)', l)
        if m: meta[m.group(1)] = m.group(2).strip()
        elif l.startswith('+ '): pts.append(l[2:])
    side = meta.get('side', 'left')
    tgt = f'<em>{"&rarr; " + inline(meta["target"])}</em>' if meta.get('target') else ''
    ul = '<ul>' + ''.join(f'<li>{inline(p)}</li>' for p in pts) + '</ul>' if pts else ''
    return f'  <div class="argue {side}"><div class="argue__who"><span>{inline(meta.get("camp", ""))}</span>{tgt}</div><p class="argue__claim">{inline(meta.get("claim", ""))}</p>{ul}<span class="argue__tail"></span></div>'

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
