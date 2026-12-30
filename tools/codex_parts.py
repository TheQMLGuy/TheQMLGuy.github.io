"""Design-system pieces the debate pages share with the rest of theqmlguy.github.io (see /codex/).
NAV and FOOT print the same markup as src/components/SiteNav.astro and SiteFoot.astro; the verbs
mirror src/components/actions.ts. Change both together."""
from ds_icons import GLYPHS, STATE_ICONS, ARROW, CHEVRON
MARK = '<svg viewBox="-42.4 -172.8 299.7 209.5" aria-hidden="true" focusable="false"><rect x="-35.6" y="-166.0" width="27.0" height="196.0" rx="13.5" fill="currentColor"/><path d="M73.2 -142.0Q89.60000000000001 -142.0 103.05000000000001 -136.85000000000002Q116.5 -131.70000000000002 126.2 -122.30000000000001Q135.9 -112.9 141.15 -99.80000000000001Q146.4 -86.7 146.4 -70.9Q146.4 -54.6 141.4 -41.150000000000006Q136.4 -27.700000000000003 127.15 -18.1Q117.9 -8.5 105.10000000000001 -3.25Q92.30000000000001 2.0 76.60000000000001 2.0Q59.5 2.0 45.95 -3.0Q32.4 -8.0 22.85 -17.450000000000003Q13.3 -26.900000000000002 8.350000000000001 -40.35Q3.4000000000000004 -53.800000000000004 3.4000000000000004 -70.8Q3.4000000000000004 -86.4 8.55 -99.45Q13.700000000000001 -112.5 23.000000000000004 -122.0Q32.300000000000004 -131.5 45.10000000000001 -136.75Q57.900000000000006 -142.0 73.2 -142.0ZM105.4 -39.900000000000006Q105.4 -54.800000000000004 103.15 -69.30000000000001Q100.9 -83.80000000000001 96.9 -96.55000000000001Q92.9 -109.30000000000001 87.75 -119.10000000000001Q82.60000000000001 -128.9 76.65 -134.45Q70.7 -140.0 64.60000000000001 -140.0Q58.2 -140.0 53.650000000000006 -135.65Q49.1 -131.3 46.75 -122.80000000000001Q44.400000000000006 -114.30000000000001 44.400000000000006 -101.9Q44.400000000000006 -86.7 46.650000000000006 -71.85Q48.900000000000006 -57.0 52.85000000000001 -44.05Q56.800000000000004 -31.1 62.0 -21.200000000000003Q67.2 -11.3 73.1 -5.65Q79.0 0.0 85.2 0.0Q92.0 0.0 96.5 -4.2Q101.0 -8.4 103.2 -17.25Q105.4 -26.1 105.4 -39.900000000000006ZM80.2 -38.7Q80.10000000000001 -39.300000000000004 80.30000000000001 -39.75Q80.5 -40.2 80.80000000000001 -40.300000000000004Q81.2 -40.400000000000006 81.5 -39.95Q81.80000000000001 -39.5 81.9 -38.800000000000004Q85.5 -22.6 89.80000000000001 -12.600000000000001Q94.10000000000001 -2.6 99.70000000000002 2.6500000000000004Q105.30000000000001 7.9 112.55000000000001 9.8Q119.80000000000001 11.700000000000001 129.3 11.700000000000001Q135.3 11.700000000000001 138.75 11.100000000000001Q142.20000000000002 10.5 144.15 9.350000000000001Q146.1 8.200000000000001 147.0 6.9Q147.5 6.1000000000000005 148.10000000000002 5.9Q148.70000000000002 5.7 149.1 6.0Q149.6 6.300000000000001 149.6 6.950000000000001Q149.6 7.6000000000000005 148.9 8.700000000000001L137.70000000000002 27.8Q136.4 30.0 133.8 31.2Q131.20000000000002 32.4 127.30000000000001 32.4Q118.9 32.4 112.0 28.75Q105.10000000000001 25.1 99.4 16.8Q93.7 8.5 89.0 -5.15Q84.30000000000001 -18.8 80.2 -38.7Z" fill="currentColor"/><path d="M175.1 -152.5 L237.1 -68.0 L175.1 16.5" fill="none" stroke="currentColor" stroke-width="27.0" stroke-linecap="round" stroke-linejoin="round"/></svg>'
SWITCH = '<label class="q-qubit" title="Codex (dark) or Vellum (light)"><button type="button" role="switch" aria-checked="false" class="q-qubit-track" data-codex-toggle aria-label="Vellum theme"><span class="q-qubit-zero" aria-hidden="true">0</span><span class="q-qubit-one" aria-hidden="true">1</span><span class="q-qubit-knob" aria-hidden="true"></span></button><span class="q-qubit-label ui-s">vellum</span></label>'
LAYER = '\n<link rel="stylesheet" href="/codex/debates.css">'
# The playable layer: weigh every point, the scale, the bet and the verdict (debate pages and the index).
PLAY_LAYER = '\n<link rel="stylesheet" href="/codex/debates-play.css">\n<script src="/codex/debates-play.js" defer></script>'

# The worlds, as lowercase verbs (same order and targets as src/components/actions.ts).
VERBS = [
    ('trace', 'The Model of Reality', '/model/'),
    ('stretch', 'The Possibility Space', '/possibility/'),
    ('project', 'The Projection Hypothesis', '/projection/'),
    ('resolve', 'The Ambiguity Gate', '/ambiguity/'),
    ('read', 'Thoughts', '/thoughts/'),
    ('argue', 'AI Debates', '/debates/'),
    ('tinker', 'Tools', '/Tools/'),
]

def nav(active='argue'):
    items = ''.join(
        f'<li><a class="q-nav-verb{" is-current" if v == active else ""}" href="{h}" title="{w}"{" aria-current=\"page\"" if v == active else ""}>{v}</a></li>'
        for v, w, h in VERBS)
    return ('<header class="site-nav"><nav class="q-nav" aria-label="Primary">'
            f'<a class="q-nav-brand" href="/" aria-label="TheQMLGuy, home"><span class="q-mark">{MARK.replace("<svg ", "<svg class=\"q-mark-svg\" ", 1)}<span class="q-mark-name">TheQMLGuy</span></span></a>'
            f'<ul class="q-nav-list">{items}</ul>{SWITCH}</nav></header>')

FOOT = ('<footer class="site-foot"><div class="page">'
        '<img class="seal" src="/codex/favicon.svg" alt="TheQMLGuy seal" width="64" height="64">'
        '<div><span class="sig">Divyansh Tripathi</span><p class="ui-s">The debates are written by AI and directed by me. <a href="https://www.linkedin.com/in/divyansh-tripathi-a86375274">LinkedIn</a> · <a href="https://github.com/TheQMLGuy">GitHub</a> · '
        '<a href="https://github.com/TheQMLGuy/theqmlguy.github.io/tree/main/artificial-intelligence-exploration">Source on GitHub</a>.</p></div>'
        '<div class="verbs">' + ''.join(f'<a class="q-btn q-btn-ghost q-btn-s" href="{h}">{v}</a>' for v, w, h in VERBS) + '</div>'
        '</div></footer>')

NOTE_ARROW = ('<svg class="q-note-arrow" viewBox="0 0 50 20" aria-hidden="true"><path d="M46 7 C33 1, 16 3, 6 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
              '<path d="M5.5 14.5 L8.5 4.5 M5.5 14.5 L15.5 15.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>')

def hero_door(verb, tone='night', note=None):
    """The door you came in through: the same markup as src/components/HeroDoor.astro."""
    rings = ''.join(f'<span class="q-portal-ring q-portal-ring-{i}"></span>' for i in (1, 2, 3))
    door = (f'<div class="q-portal q-portal-s q-portal-{tone} hero-door" aria-hidden="true"><span class="q-portal-arch">{rings}'
            f'<span class="q-portal-world">{verb}</span></span></div>')
    side = f'<aside class="q-note q-note-gilt q-note-up hero-note">{NOTE_ARROW}<span>{note}</span></aside>' if note else ''
    return f'<div class="hero-side">{door}{side}</div>'

def glyph(name, size=16):
    return f'<svg class="q-glyph" viewBox="0 0 256 256" width="{size}" height="{size}" aria-hidden="true" focusable="false">{GLYPHS[name]}</svg>'

STATE_WORDS = dict(ok='holds', warn='drifting', fault='broken', open='superposed')

def state(st='open', word=None, title=None):
    t = f' title="{title}"' if title else ''
    return f'<span class="q-state q-state-{st}"{t}><svg class="q-state-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{STATE_ICONS[st]}</svg><span>{word or STATE_WORDS[st]}</span></span>'

def ket(label, tone='muted'):
    return f'<span class="q-ket q-tone-{tone}"><span class="q-ket-bar" aria-hidden="true"></span><span class="q-ket-label">{label}</span><svg class="q-ket-angle" viewBox="0 0 11 24" aria-hidden="true" focusable="false">{CHEVRON}</svg></span>'

def arrow():
    return f'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ARROW}</svg>'
