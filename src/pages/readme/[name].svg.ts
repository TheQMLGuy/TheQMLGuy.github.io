// Live pictures for the repo's README. They are built with the site on every deploy, so the README on GitHub always
// shows the newest model of reality and the current counts without anyone editing it.
import type { APIRoute } from 'astro';
import { latest, versions, fmtDate } from '../../lib/model';
import { glyph, layout, lines } from '../../lib/model-layout';
import { thoughts } from '../../lib/thoughts';
import debates from '../../data/debates.json';

type Theme = 'dark' | 'light';
const INK = {
  dark: { ground: '#19050f', raised: '#270f1b', ink: '#fce4cf', muted: '#caa7aa', edge: '#c7b43f', gilt: '#d8c546', giltInk: '#e2d160', wash: '#372b0c' },
  light: { ground: '#fce5cd', raised: '#ffeeda', ink: '#25141c', muted: '#6d535c', edge: '#25141c', gilt: '#d8c546', giltInk: '#796110', wash: '#fcf2b2' },
};
const DISPLAY = "'Fraunces', Georgia, 'Times New Roman', serif";
const SANS = "'Recursive', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const longThoughts = Object.keys(import.meta.glob('../thoughts/*/index.astro')).length;

// The banner: the arch with its three rings breathing, the title, and the question the whole site asks.
function banner(t: Theme) {
  const c = INK[t];
  const qs = ['Is it reality, or a model of reality?', 'Reality is the territory. Every model is a map.', 'For a rule, the intention is the reality.', 'Novelty stretches the map. Bad evidence shrinks it.', 'To think outside the box, I first build the box.'];
  const n = qs.length, per = 4;
  const lines = qs.map((q, i) => `<text class="q q${i}" x="300" y="256">${esc(q)}</text>`).join('');
  const kf = qs.map((_, i) => {
    const a = (i / n) * 100, b = a + 100 / n;
    return `.q${i}{animation:q${i} ${n * per}s infinite}@keyframes q${i}{0%,${a.toFixed(2)}%{opacity:0}${(a + 3).toFixed(2)}%,${(b - 3).toFixed(2)}%{opacity:1}${b.toFixed(2)}%,100%{opacity:0}}`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300" width="900" height="300" role="img" aria-label="What is real, what is possible, and what is being projected? Divyansh Tripathi.">
<style>
.ring{fill:none;stroke:${c.gilt};stroke-width:3;transform-origin:150px 250px;animation:breathe 6s ease-in-out infinite}
.r2{animation-delay:-2s}.r3{animation-delay:-4s}
@keyframes breathe{0%,100%{opacity:.35;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}
.title{font:780 38px ${DISPLAY};fill:${c.ink};letter-spacing:-.5px}
.by{font:600 18px ${SANS};fill:${c.giltInk};letter-spacing:2px}
.q{font:italic 400 22px ${DISPLAY};fill:${c.muted};opacity:0}
${kf}
@media (prefers-reduced-motion:reduce){.ring{animation:none;opacity:.7}.q{animation:none}.q0{opacity:1}}
</style>
<rect width="900" height="300" rx="18" fill="${c.ground}"/>
<path d="M40 250 V130 A110 110 0 0 1 260 130 V250 Z" fill="${c.raised}" stroke="${c.edge}" stroke-width="3"/>
<path class="ring r1" d="M70 250 V140 A80 80 0 0 1 230 140 V250"/>
<path class="ring r2" d="M100 250 V150 A50 50 0 0 1 200 150 V250"/>
<path class="ring r3" d="M128 250 V160 A22 22 0 0 1 172 160 V250"/>
<line x1="40" y1="250" x2="260" y2="250" stroke="${c.edge}" stroke-width="3"/>
<text class="by" x="300" y="100">DIVYANSH TRIPATHI · THEQMLGUY</text>
<text class="title" x="296" y="160">What is real, what is possible,</text><text class="title" x="296" y="204">and what is being projected?</text>
${lines}
</svg>`;
}

// The newest model of reality, drawn piece by piece: the boxes rise one after another, then the arrows draw in.
function model(t: Theme) {
  const c = INK[t], m = latest;
  const { box, edges, VW, VH } = layout(m);
  const top = 56, H = VH + top;
  const nodes = m.nodes.map((n, i) => {
    const b = box(n), wash = n.kind === 'attention' || n.kind === 'query';
    const ex = lines(n.example).map((l, j) => `<text class="ex" x="${b.x + 12}" y="${b.y + 56 + j * 17}">${esc(l)}</text>`).join('');
    return `<g class="node" style="animation-delay:${(i * 0.18).toFixed(2)}s"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${wash ? c.wash : c.raised}" stroke="${c.edge}" stroke-width="2"${n.faint ? ' stroke-dasharray="5 4"' : ''}/><svg x="${b.x + 12}" y="${b.y + 12}" width="22" height="22" viewBox="0 0 256 256" color="${c.giltInk}" style="color:${c.giltInk}">${glyph(n.kind)}</svg><text class="lb" x="${b.x + 42}" y="${b.y + 29}">${esc(n.label)}</text>${ex}</g>`;
  }).join('');
  const t0 = m.nodes.length * 0.18 + 0.3;
  const es = edges.map((e, i) => {
    const len = Math.hypot(e.x2 - e.x1, e.y2 - e.y1).toFixed(0);
    const col = e.kind === 'relationship' ? c.giltInk : c.ink;
    const lab = e.label ? `<text class="el" style="animation-delay:${(t0 + 0.6).toFixed(2)}s" x="${e.vertical ? e.mx + 8 : e.mx}" y="${e.vertical ? e.my + 4 : e.my - 10}" text-anchor="${e.vertical ? 'start' : 'middle'}">${esc(e.label)}</text>` : '';
    return `<line class="edge" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${col}" stroke-width="1.6" marker-end="url(#a)"${e.kind === 'relationship' ? ' marker-start="url(#a)"' : ''} style="stroke-dasharray:${len};stroke-dashoffset:${len};animation-delay:${(t0 + i * 0.08).toFixed(2)}s"${e.faint ? ' opacity=".55"' : ''}/>${lab}`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-top} ${VW} ${H}" width="${VW}" height="${H}" role="img" aria-label="My model of reality, version ${m.version}: ${esc(m.title)}">
<style>
.node{opacity:0;animation:rise .5s ease-out forwards}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.edge{animation:draw .7s ease-in-out forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.el{opacity:0;animation:fade .6s forwards}
@keyframes fade{to{opacity:1}}
.lb{font:720 17px ${DISPLAY};fill:${c.ink}}
.ex{font:13px ${SANS};fill:${c.muted}}
.el{font:12px ${SANS};fill:${c.muted};paint-order:stroke;stroke:${c.ground};stroke-width:4px;stroke-linejoin:round}
.hd{font:760 20px ${DISPLAY};fill:${c.ink}}.sub{font:600 13px ${SANS};fill:${c.giltInk};letter-spacing:1px}
@media (prefers-reduced-motion:reduce){.node,.el{animation:none;opacity:1}.edge{animation:none;stroke-dashoffset:0}}
</style>
<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${c.ink}"/></marker></defs>
<rect x="0" y="${-top}" width="${VW}" height="${H}" rx="18" fill="${c.ground}"/>
<text class="sub" x="24" y="${-top + 24}">MY MODEL OF REALITY · VERSION ${esc(m.version)} · ${esc(fmtDate(m.date).toUpperCase())}</text>
<text class="hd" x="24" y="${-top + 48}">${esc(m.title)}</text>
${es}${nodes}
</svg>`;
}

// What the site holds right now, counted at build time.
function stats(t: Theme) {
  const c = INK[t];
  const cells: [string, string][] = [
    [String(versions.length), 'versions of my model'],
    [latest.version, 'newest version'],
    [String(thoughts.length), 'short thoughts'],
    [String(longThoughts), 'long thoughts'],
    [String((debates as unknown[]).length), 'AI debates'],
  ];
  const w = 172;
  const g = cells.map(([v, l], i) => `<g class="cell" style="animation-delay:${(i * 0.15).toFixed(2)}s" transform="translate(${16 + i * w} 16)"><rect width="${w - 12}" height="96" rx="12" fill="${c.raised}" stroke="${c.edge}" stroke-width="2"/><text class="v" x="16" y="52">${esc(v)}</text><text class="l" x="16" y="78">${esc(l)}</text></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${16 + cells.length * w + 4} 128" width="${16 + cells.length * w + 4}" height="128" role="img" aria-label="${cells.map(([v, l]) => `${v} ${l}`).join(', ')}">
<style>
.cell{opacity:0;animation:rise .5s ease-out forwards}
@keyframes rise{from{opacity:0;transform:translate(var(--x,0),8px)}to{opacity:1}}
.v{font:780 34px ${DISPLAY};fill:${c.giltInk}}.l{font:600 13px ${SANS};fill:${c.muted}}
@media (prefers-reduced-motion:reduce){.cell{animation:none;opacity:1}}
</style>
<rect width="100%" height="128" rx="18" fill="${c.ground}"/>
${g}
</svg>`;
}

const MAKERS = { banner, model, stats } as const;
export function getStaticPaths() {
  return (Object.keys(MAKERS) as (keyof typeof MAKERS)[]).flatMap((k) => (['dark', 'light'] as Theme[]).map((t) => ({ params: { name: `${k}-${t}` } })));
}
export const GET: APIRoute = ({ params }) => {
  const [k, t] = String(params.name).split('-') as [keyof typeof MAKERS, Theme];
  return new Response(MAKERS[k](t), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
