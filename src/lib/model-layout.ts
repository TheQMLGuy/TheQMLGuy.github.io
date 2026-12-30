// Geometry for drawing one version of the model of reality. ModelDiagram.astro draws it on the site, and the
// README's live pictures (src/pages/readme/) draw it again, so both always show the same model.
import { GLYPHS } from '../components/ds-icons';
import type { ModelVersion, ModelNode } from './model';

// Glyphs for pieces the design system's set doesn't have yet, drawn in the same single-ink style.
export const EXTRA: Record<string, string> = {
  tick: '<path d="M56 48 V208 M104 48 V208 M152 48 V208 M200 48 V208 M36 168 L220 88" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round"/>',
  space: '<path d="M48 32 V208 H224" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 208 L176 80 M136 80 H176 V120" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>',
  dof: '<path d="M40 64 H216 M40 128 H216 M40 192 H216" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round"/><circle cx="88" cy="64" r="22" fill="currentColor"/><circle cx="168" cy="128" r="22" fill="currentColor"/><circle cx="120" cy="192" r="22" fill="currentColor"/>',
  kind: '<path d="M128 40 V108 M128 108 L64 160 M128 108 L192 160 M64 160 V216 M192 160 L156 216 M192 160 L228 216" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><circle cx="128" cy="40" r="16" fill="currentColor"/>',
  query: '<circle cx="110" cy="110" r="66" fill="none" stroke="currentColor" stroke-width="22"/><path d="M158 158 L224 224" fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="round"/>',
  attention: '<path d="M24 128 C64 60 192 60 232 128 C192 196 64 196 24 128 Z" fill="none" stroke="currentColor" stroke-width="22" stroke-linejoin="round"/><circle cx="128" cy="128" r="30" fill="none" stroke="currentColor" stroke-width="22"/>',
  event: '<path d="M150 24 L66 146 H124 L106 232 L192 108 H134 Z" fill="none" stroke="currentColor" stroke-width="22" stroke-linejoin="round"/>',
  structure: '<path d="M64 64 H192 M64 64 V192 M192 64 V192 M64 192 H192 M64 128 H192" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"/><circle cx="64" cy="64" r="22" fill="currentColor"/><circle cx="192" cy="64" r="22" fill="currentColor"/><circle cx="64" cy="192" r="22" fill="currentColor"/><circle cx="192" cy="192" r="22" fill="currentColor"/><circle cx="128" cy="128" r="22" fill="currentColor"/>',
  drive: '<path d="M40 128 H176" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round"/><path d="M136 72 L200 128 L136 184" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 72 V184" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/>',
  environment: '<circle cx="128" cy="128" r="92" fill="none" stroke="currentColor" stroke-width="14" stroke-dasharray="20 18"/><rect x="92" y="92" width="72" height="72" rx="12" fill="none" stroke="currentColor" stroke-width="22"/>',
  field: '<ellipse cx="128" cy="128" rx="104" ry="72" fill="none" stroke="currentColor" stroke-width="14"/><ellipse cx="128" cy="128" rx="64" ry="42" fill="none" stroke="currentColor" stroke-width="14"/><circle cx="128" cy="128" r="16" fill="currentColor"/>',
  loop: '<circle cx="92" cy="128" r="58" fill="none" stroke="currentColor" stroke-width="20"/><circle cx="164" cy="128" r="58" fill="none" stroke="currentColor" stroke-width="20"/><path d="M92 70 l18 -10 M164 186 l-18 10" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round"/>',
  policy: '<path d="M40 64 H216 M40 128 H160 M40 192 H112" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round"/><path d="M176 104 L208 128 L176 152" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>',
  operation: '<circle cx="52" cy="128" r="26" fill="none" stroke="currentColor" stroke-width="16"/><circle cx="204" cy="128" r="26" fill="none" stroke="currentColor" stroke-width="16"/><path d="M84 104 V152 M84 128 H164 M144 108 L168 128 L144 148" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
  effect: '<path d="M28 128 H168 M136 92 L172 128 L136 164" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M212 48 V208" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round"/>',
  sensation: '<path d="M24 128 C56 72 88 72 104 128 S152 184 168 128 S216 72 232 128" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round"/>',
  perception: '<path d="M24 128 C64 64 192 64 232 128 C192 192 64 192 24 128 Z" fill="none" stroke="currentColor" stroke-width="18" stroke-linejoin="round"/><circle cx="128" cy="128" r="28" fill="currentColor"/><path d="M128 20 V44 M128 212 V236" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>',
  relationship: '<circle cx="52" cy="128" r="30" fill="none" stroke="currentColor" stroke-width="16"/><circle cx="204" cy="128" r="30" fill="none" stroke="currentColor" stroke-width="16"/><path d="M82 128 H174" stroke="currentColor" stroke-width="16" stroke-dasharray="20 14"/>',
  guard: '<path d="M32 128 L96 64 L160 128 L96 192 Z" fill="none" stroke="currentColor" stroke-width="18" stroke-linejoin="round"/><path d="M160 128 H224 M196 100 L224 128 L196 156" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>',
  procedure: '<path d="M48 64 H208 M48 128 H208 M48 192 H208" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round"/><circle cx="32" cy="64" r="10" fill="currentColor"/><circle cx="32" cy="128" r="10" fill="currentColor"/><circle cx="32" cy="192" r="10" fill="currentColor"/>',
  context: '<path d="M40 72 H100 C100 40 156 40 156 72 H216 V128 C184 128 184 184 216 184 V216 H156 C156 184 100 184 100 216 H40 V156 C72 156 72 100 40 100 Z" fill="none" stroke="currentColor" stroke-width="16" stroke-dasharray="22 14" stroke-linejoin="round"/>',
  boundary: '<rect x="56" y="56" width="144" height="144" rx="16" fill="none" stroke="currentColor" stroke-width="16" stroke-dasharray="22 16"/><path d="M8 128 H84 M64 108 L84 128 L64 148" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M172 128 H248 M228 108 L248 128 L228 148" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
  memory: '<rect x="44" y="40" width="168" height="48" rx="10" fill="none" stroke="currentColor" stroke-width="16"/><rect x="44" y="104" width="168" height="48" rx="10" fill="none" stroke="currentColor" stroke-width="16"/><rect x="44" y="168" width="168" height="48" rx="10" fill="none" stroke="currentColor" stroke-width="16"/>',
  system: '<rect x="36" y="36" width="72" height="72" rx="12" fill="none" stroke="currentColor" stroke-width="22"/><rect x="148" y="36" width="72" height="72" rx="12" fill="none" stroke="currentColor" stroke-width="22"/><rect x="92" y="148" width="72" height="72" rx="12" fill="none" stroke="currentColor" stroke-width="22"/>',
};
export const glyph = (k: string) => EXTRA[k] ?? GLYPHS[k] ?? GLYPHS.entity;

export const W = 180, H = 88;           // default node box: wide enough for the longest example line at 14px
export function layout(model: ModelVersion) {
  const box = (n: ModelNode) => ({ x: n.x, y: n.y, w: n.w ?? W, h: n.h ?? H });
  const nodes = new Map(model.nodes.map((n) => [n.id, n]));
  const maxX = Math.max(...model.nodes.map((n) => n.x + (n.w ?? W)));
  const maxY = Math.max(...model.nodes.map((n) => n.y + (n.h ?? H)));
  const VW = maxX + 28, VH = maxY + 28;
  const GAP = 6;

  // Boxes that overlap side to side get a straight vertical arrow; boxes that overlap top to bottom get a straight
  // horizontal one; anything else runs centre to centre, clipped at both box edges.
  const route = (A: ModelNode, B: ModelNode) => {
    const a = box(A), b = box(B);
    const ox = [Math.max(a.x, b.x), Math.min(a.x + a.w, b.x + b.w)];
    const oy = [Math.max(a.y, b.y), Math.min(a.y + a.h, b.y + b.h)];
    if (ox[1] - ox[0] > 24) {
      const x = (ox[0] + ox[1]) / 2, down = b.y > a.y;
      return { x1: x, y1: down ? a.y + a.h + GAP : a.y - GAP, x2: x, y2: down ? b.y - GAP : b.y + b.h + GAP };
    }
    if (oy[1] - oy[0] > 24) {
      const y = (oy[0] + oy[1]) / 2, right = b.x > a.x;
      return { x1: right ? a.x + a.w + GAP : a.x - GAP, y1: y, x2: right ? b.x - GAP : b.x + b.w + GAP, y2: y };
    }
    const clip = (p: typeof a, tx: number, ty: number) => {
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2, dx = tx - cx, dy = ty - cy;
      const s = Math.min(Math.abs((p.w / 2 + GAP) / (dx || 1e-9)), Math.abs((p.h / 2 + GAP) / (dy || 1e-9)));
      return [cx + dx * s, cy + dy * s];
    };
    const [x1, y1] = clip(a, b.x + b.w / 2, b.y + b.h / 2);
    const [x2, y2] = clip(b, a.x + a.w / 2, a.y + a.h / 2);
    return { x1, y1, x2, y2 };
  };
  const edges = model.edges.flatMap((e) => {
    const a = nodes.get(e.from), b = nodes.get(e.to);
    if (!a || !b) return [];
    const r = route(a, b);
    return [{ ...e, ...r, mx: r.x1 + (r.x2 - r.x1) * (e.labelAt ?? 0.5), my: r.y1 + (r.y2 - r.y1) * (e.labelAt ?? 0.5), vertical: Math.abs(r.x2 - r.x1) < Math.abs(r.y2 - r.y1) }];
  });
  return { box, edges, VW, VH };
}

export const lines = (ex?: string | string[]) => (ex == null ? [] : Array.isArray(ex) ? ex : [ex]);
