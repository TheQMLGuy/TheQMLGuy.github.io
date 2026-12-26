import '../styles/warp.css';

/**
 * Going through a gate, and coming back out of it.
 *
 * Each gate has its own journey, drawn from what lies behind it:
 *   trace   (the Model of Reality)       a web of parts and links rushing past
 *   stretch (the Possibility Space)      the edge of a map rippling outward, again and again
 *   project (the Projection Hypothesis)  a lamp's beams through arches: copies of copies
 *   read    (Thoughts)                   letters flying past like pages turning
 *   argue   (AI Debates)                 two streams meeting head on, throwing sparks
 *   ask     (Catalogue)                  a spiral of points, the way seeds pack a sunflower
 *   tinker  (Tools)                      rings of hexagons turning like gears
 * Going in is one continuous move, in four beats:
 *   1. The doors open. The arch you pressed splits down the middle and its two leaves swing inward
 *      on their hinges, and the journey is already running in the doorway behind them.
 *   2. You go through. The whole page is carried toward you, like a camera moving on rails, until
 *      the doorway is the screen. Nothing is laid over the page: the page itself moves.
 *   3. The journey gathers pace, each frame dragging the last one outward into streaks of light.
 *   4. You come out. On the far side the journey draws back into the small door in that page's
 *      title (the door you came in through) and shuts behind you, while the page rises into place
 *      around it. Where a page has no such door (or on a phone, where it is hidden) the page
 *      burns open through the scene instead, with a glowing, scorched edge.
 * Where the browser can, the journey is real 3D (see warp3d.ts).
 *
 * Coming back: when you return to the page with the gate (Back, or the site's own links),
 * the same journey runs backwards, the page settles back from close up, the screen shrinks into
 * the gate you used, and its two leaves swing shut.
 *
 * Kept light: the doors swing and the page is carried by the browser's compositor, so they stay smooth while
 * the scene is being built; the scene is built only after the doors have started to open; one 3D renderer is
 * shared by every journey; and the device is measured, not guessed at (see "How much this device can carry").
 *
 * Under two seconds in, about a second back. Any click or key skips the way in; the way back
 * never blocks a click. Reduced motion skips all of it. Each trip plays once.
 */

const ARRIVE = 'warp-arrive';
const RETURN = 'warp-return';
const TOTAL = 1750;   // ms from click until the far side starts to show
const OPEN = 420;     // the scene's far point drifting to the middle of the screen
const DOORS = 560;    // the two leaves swinging open
const DOLLY_FROM = 260, DOLLY_TO = 1180;   // the page carried toward you until the doorway is the screen
const BANG = 1500;    // the journey reaches its heart
const SETTLE = 820;   // the journey drawing back into the door on the far side
const BACK = 1000;    // the way back

type Colors = { gilt: string; ink: string; ground: string };
type Frame = { ctx: CanvasRenderingContext2D; t: number; dt: number; v: number; k: number; ox: number; oy: number; W: number; vw: number; vh: number; c: Colors };
type Scene = (vw: number, vh: number) => (f: Frame) => void;

const css = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const wrap = (z: number, lo: number, hi: number) => (z < lo ? z + (hi - lo) : z > hi ? z - (hi - lo) : z);
const fade = (z: number, far: number) => Math.min(1, (far - z) / 3) * Math.min(1, z * 2.5);

// ---------- The journeys ----------

/** trace: parts of a model, and the links between them, rushing past. */
const web: Scene = () => {
  const pts = Array.from({ length: 110 }, () => ({ x: rnd(-1.4, 1.4), y: rnd(-1, 1), z: rnd(0.2, 10), big: Math.random() < 0.18 }));
  return ({ ctx, dt, v, ox, oy, W, c }) => {
    const P = pts.map((p) => {
      p.z = wrap(p.z - v * dt, 0.2, 10);
      const s = 1 / p.z;
      return { x: ox + p.x * W * 1.4 * s, y: oy + p.y * W * 1.4 * s, s, a: fade(p.z, 10), big: p.big, z: p.z };
    });
    ctx.lineWidth = 1;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < Math.min(P.length, i + 6); j++) {
      const a = P[i], b = P[j];
      if (Math.abs(pts[i].z - pts[j].z) > 1.6) continue;
      ctx.strokeStyle = c.ink; ctx.globalAlpha = Math.min(a.a, b.a) * 0.35;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const p of P) {
      ctx.globalAlpha = p.a;
      if (p.big) {   // a part: a small box, like the boxes in the model's drawing
        const w = Math.min(10 + p.s * 26, 90), h = w * 0.55;
        ctx.strokeStyle = c.gilt; ctx.lineWidth = Math.min(1 + p.s, 4);
        ctx.strokeRect(p.x - w / 2, p.y - h / 2, w, h);
      } else {
        ctx.fillStyle = c.gilt; ctx.beginPath(); ctx.arc(p.x, p.y, Math.min(1 + p.s * 2.2, 9), 0, Math.PI * 2); ctx.fill();
      }
    }
  };
};

/** stretch: the edge of the map ripples outward; each ring is the map grown a little. */
const ripples: Scene = () => {
  const rings = Array.from({ length: 14 }, (_, i) => ({ z: 0.3 + i * 0.7, wob: rnd(0, 6) }));
  const motes = Array.from({ length: 80 }, () => ({ a: rnd(0, Math.PI * 2), z: rnd(0.2, 10) }));
  return ({ ctx, t, dt, v, ox, oy, W, c }) => {
    for (const m of motes) {
      m.z = wrap(m.z - v * dt * 0.8, 0.2, 10);
      const r = (W * 1.5) / m.z;
      ctx.globalAlpha = fade(m.z, 10) * 0.7; ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(ox + Math.cos(m.a) * r, oy + Math.sin(m.a) * r, Math.min(1 + 2 / m.z, 5), 0, Math.PI * 2); ctx.fill();
    }
    for (const g of rings) {
      g.z = wrap(g.z - v * dt * 0.7, 0.3, 10.1);
      const r = (W * 0.9) / g.z;
      ctx.globalAlpha = fade(g.z, 10) * 0.85; ctx.strokeStyle = c.gilt; ctx.lineWidth = Math.min(1 + 3 / g.z, 8);
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {   // a slightly uneven edge, like a coastline
        const a = (i / 64) * Math.PI * 2;
        const rr = r * (1 + 0.04 * Math.sin(a * 5 + g.wob + t * 0.003));
        const x = ox + Math.cos(a) * rr, y = oy + Math.sin(a) * rr;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  };
};

/** project: a lamp at the far end, its beams passing through arch after arch. */
const beams: Scene = () => {
  const N = 22;
  const rings = Array.from({ length: N }, (_, i) => ({ z: 1 + (i / N) * 11, hue: i % 3 }));
  const rays = Array.from({ length: 28 }, (_, i) => ({ a: (i / 28) * Math.PI * 2 + rnd(-0.05, 0.05), w: rnd(0.01, 0.035) }));
  const arch = (ctx: CanvasRenderingContext2D, s: number, x: number, y: number, W: number) => {
    const w = W * s, h = W * s * 1.15;
    ctx.beginPath(); ctx.moveTo(x - w, y + h); ctx.lineTo(x - w, y); ctx.arc(x, y, w, Math.PI, 0); ctx.lineTo(x + w, y + h);
  };
  return ({ ctx, t, dt, v, ox, oy, W, vw, vh, c }) => {
    const far = Math.hypot(vw, vh);
    for (const r of rays) {   // the lamp's beams, slowly turning
      const a = r.a + t * 0.0002;
      ctx.globalAlpha = 0.08; ctx.fillStyle = c.gilt;
      ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a - r.w) * far, oy + Math.sin(a - r.w) * far);
      ctx.lineTo(ox + Math.cos(a + r.w) * far, oy + Math.sin(a + r.w) * far);
      ctx.closePath(); ctx.fill();
    }
    rings.sort((a, b) => b.z - a.z);
    for (const g of rings) {
      g.z = wrap(g.z - v * dt, 0.12, 12.12);
      const s = 1 / g.z;
      ctx.strokeStyle = g.hue === 1 ? c.ink : c.gilt;
      ctx.globalAlpha = fade(g.z, 12) * (g.hue === 2 ? 0.45 : 0.85);
      ctx.lineWidth = Math.min(1 + s * 2.2, 9);
      arch(ctx, s, ox, oy - W * s * 0.35, W); ctx.stroke();
    }
  };
};

/** read: letters flying past, like the pages of a notebook riffled. */
const letters: Scene = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz?!;:अआइकखगθλπ∑∫';
  const ls = Array.from({ length: 120 }, () => ({ x: rnd(-1.3, 1.3), y: rnd(-1, 1), z: rnd(0.25, 10), ch: chars[Math.floor(Math.random() * chars.length)], gold: Math.random() < 0.3, rot: rnd(-0.6, 0.6) }));
  return ({ ctx, dt, v, ox, oy, W, c }) => {
    ls.sort((a, b) => b.z - a.z);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const l of ls) {
      l.z = wrap(l.z - v * dt, 0.25, 10);
      const s = 1 / l.z, size = Math.min(8 + s * 26, 140);
      ctx.globalAlpha = fade(l.z, 10) * 0.9; ctx.fillStyle = l.gold ? c.gilt : c.ink;
      ctx.font = `${Math.round(size)}px Georgia, serif`;
      ctx.save(); ctx.translate(ox + l.x * W * 1.4 * s, oy + l.y * W * 1.4 * s); ctx.rotate(l.rot); ctx.fillText(l.ch, 0, 0); ctx.restore();
    }
  };
};

/** argue: two streams, one from each side, meeting in the middle and throwing sparks. */
const collide: Scene = () => {
  const ps = Array.from({ length: 140 }, (_, i) => ({ side: i % 2 ? 1 : -1, u: rnd(0, 1), y: rnd(-1, 1), sp: rnd(0.6, 1.4) }));
  const sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  return ({ ctx, dt, v, ox, oy, W, vw, c }) => {
    const reach = Math.max(ox, vw - ox) + 40;
    for (const p of ps) {
      p.u += (v * dt * p.sp) / 3;
      if (p.u > 1) { p.u -= 1; if (v > 0 && sparks.length < 160) sparks.push({ x: ox, y: oy + p.y * W * 0.12, vx: rnd(-0.4, 0.4), vy: rnd(-0.5, 0.5), life: 1 }); }
      if (p.u < 0) p.u += 1;
      const x = ox - p.side * reach * (1 - p.u), y = oy + p.y * W * 0.9 * (1 - p.u) ** 1.5;
      ctx.globalAlpha = 0.3 + 0.6 * p.u; ctx.strokeStyle = p.side > 0 ? c.gilt : c.ink; ctx.lineWidth = 1 + 2 * p.u;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.side * (12 + 40 * p.u), y); ctx.stroke();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt / 600;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life; ctx.fillStyle = c.gilt; ctx.beginPath(); ctx.arc(s.x, s.y, 1.5 + 2 * s.life, 0, Math.PI * 2); ctx.fill();
    }
  };
};

/** ask: points packed in a spiral, the way seeds sit in a sunflower, turning and drawing near. */
const spiral: Scene = () => {
  const N = 420, GA = Math.PI * (3 - Math.sqrt(5));
  let zoom = 0;
  return ({ ctx, t, dt, v, ox, oy, W, c }) => {
    zoom += v * dt * 0.25;
    const scale = (W / 22) * Math.exp(((zoom % 3) + 3) % 3 * 0.6);
    for (let i = 1; i < N; i++) {
      const r = Math.sqrt(i) * scale, a = i * GA + t * 0.0006;
      const x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r;
      ctx.globalAlpha = Math.max(0, 0.9 - i / N); ctx.fillStyle = i % 8 === 0 ? c.ink : c.gilt;
      ctx.beginPath(); ctx.arc(x, y, Math.min(1 + r / 80, 7), 0, Math.PI * 2); ctx.fill();
    }
  };
};

/** tinker: rings of hexagons, each turning the other way, like gears meshing. */
const gears: Scene = () => {
  const rings = Array.from({ length: 16 }, (_, i) => ({ z: 0.3 + i * 0.62, dir: i % 2 ? 1 : -1, teeth: 6 + (i % 3) * 2 }));
  return ({ ctx, t, dt, v, ox, oy, W, c }) => {
    rings.sort((a, b) => b.z - a.z);
    for (const g of rings) {
      g.z = wrap(g.z - v * dt * 0.8, 0.3, 10.22);
      const r = (W * 0.8) / g.z, rot = g.dir * t * 0.0012;
      ctx.globalAlpha = fade(g.z, 10) * 0.85; ctx.strokeStyle = g.dir > 0 ? c.gilt : c.ink; ctx.lineWidth = Math.min(1 + 2.5 / g.z, 7);
      ctx.beginPath();
      const n = g.teeth * 2;
      for (let i = 0; i <= n; i++) {   // a gear's outline: teeth in and out
        const a = rot + (i / n) * Math.PI * 2, rr = r * (i % 2 ? 0.9 : 1);
        const x = ox + Math.cos(a) * rr, y = oy + Math.sin(a) * rr;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  };
};


/** TheQMLGuy (home): a qubit on its sphere. The state arrow spins and wobbles, then it is
 *  measured: the sphere collapses to one point of light. */
const qubit: Scene = () => {
  return ({ ctx, t, k, ox, oy, W, c }) => {
    const shrink = k < 0.75 ? 1 : Math.max(0.02, 1 - (k - 0.75) / 0.25);
    const R = W * 0.42 * shrink * (0.8 + 0.2 * Math.min(t / 400, 1));
    // the glass sphere: lit from the upper left, darker at the rim
    const body = ctx.createRadialGradient(ox - R * 0.35, oy - R * 0.4, R * 0.05, ox, oy, R);
    body.addColorStop(0, 'rgba(255,250,230,0.55)'); body.addColorStop(0.25, c.gilt); body.addColorStop(0.75, 'rgba(60,20,30,0.35)'); body.addColorStop(1, 'rgba(255,240,200,0.25)');
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.55; ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(ox, oy, R, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    // equator and two meridians, turning
    const turn = t * 0.004 * (1 + 3 * k);
    ctx.lineWidth = Math.max(1, R / 90); ctx.strokeStyle = c.ink;
    ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(ox, oy, R, R * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    for (const m of [0, Math.PI / 2]) {
      ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(ox, oy, Math.abs(Math.cos(turn + m)) * R, R, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // the state arrow: precessing around the vertical axis, tipping as it speeds up
    const tilt = 0.5 + 0.9 * k, az = turn * 1.7;
    const x = Math.sin(tilt) * Math.cos(az), y = Math.cos(tilt), z = Math.sin(tilt) * Math.sin(az);
    const ex = ox + x * R * 0.92, ey = oy - y * R * 0.92 + z * R * 0.25;
    ctx.globalAlpha = 0.95; ctx.strokeStyle = c.gilt; ctx.lineWidth = Math.max(2, R / 40);
    ctx.shadowColor = c.gilt; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(ex, ey, Math.max(3, R / 22), 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    // a glint on the glass
    ctx.globalAlpha = 0.6; ctx.fillStyle = '#fffbe8';
    ctx.beginPath(); ctx.ellipse(ox - R * 0.42, oy - R * 0.5, R * 0.14, R * 0.07, -0.6, 0, Math.PI * 2); ctx.fill();
  };
};

const SCENES: Record<string, Scene> = { home: qubit,  trace: web, stretch: ripples, project: beams, read: letters, argue: collide, ask: spiral, tinker: gears };
const sceneFor = (verb?: string) => SCENES[verb ?? ''] ?? beams;

// ---------- Real 3D, when the browser can ----------

type Three = typeof import('./warp3d');
let three: Three | null = null;
let loading = false;

// ---------- How much this device can carry ----------
// 2: everything. 1: the 3D journeys drawn at fewer pixels, with no bloom. 0: the flat journeys, one pixel per point.
// A phone or tablet starts at 1 and a computer at 2. A journey that runs slowly steps the device down for the rest
// of the visit, so the next one is lighter. Nothing here reads the device's name; it is all measured.

const TIER = 'warp-tier';
/** Leave a timing where the browser's own tools show it (Performance panel, User Timing), so a slow device can be read, not guessed. */
function note(name: string, start: number, duration: number, detail: unknown) {
  try { performance.measure(name, { start, duration, detail }); } catch {}
}
const touchy = () => matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
function tier(): number {
  try { const v = sessionStorage.getItem(TIER); if (v !== null) return +v; } catch {}
  return touchy() ? 1 : 2;
}
function setTier(n: number) { try { sessionStorage.setItem(TIER, String(Math.max(0, Math.min(2, n)))); } catch {} }

/** Fetch the 3D journeys in the background once the page is idle, and make their shared renderer then too,
 *  so that pressing a gate only has to build that gate's scene. Skipped for reduced motion, for devices with
 *  little memory, and for a device already found too slow; if it never arrives, the flat journeys play instead. */
export function preload3d() {
  if (three || loading || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mem = (navigator as any).deviceMemory;
  if ((mem && mem < 2) || (navigator as any).connection?.saveData || tier() < 1) return;
  loading = true;
  const idle = (f: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1200));
  const go = () => import('./warp3d').then((m) => {
    if (!m.webglOK()) return;
    m.warm();
    idle(() => {
      const t0 = performance.now(), ms = m.prime();
      note('journey-prime', t0, ms, { tier: tier() });
      if (ms > 450) { setTier(0); return; }   // the renderer alone took this long: the flat journeys will serve this device better
      three = m;
    });
  }).catch(() => {}).finally(() => (loading = false));
  idle(go);
}

/** A drawing surface for one trip: the 3D stage if it is ready and the device can carry it, else the flat canvas. */
function surface(parent: HTMLElement, verb: string | undefined, vw: number, vh: number, c: Colors, q = tier()) {
  if (three && q >= 1 && three.has3d(verb)) {
    try {
      const st = three.stage(verb, vw, vh, c, q);
      parent.append(st.canvas);
      return { three: st, ctx: null as CanvasRenderingContext2D | null, draw: null as ((f: Frame) => void) | null };
    } catch { /* fall through to the flat journey */ }
  }
  return { three: null, ctx: canvasFor(parent, vw, vh, q), draw: sceneFor(verb)(vw, vh) };
}

// ---------- The way in ----------

let active: (() => void) | null = null;

function colors(): Colors {
  return { gilt: css('--gilt', '#d8c546'), ink: css('--ink', '#fce4cf'), ground: css('--ground', '#19050f') };
}

function canvasFor(root: HTMLElement, vw: number, vh: number, q = 2) {
  const canvas = document.createElement('canvas');
  // The flat journeys are soft light in motion, so they are drawn at one pixel per point unless the device has room to spare.
  const dpr = Math.min(window.devicePixelRatio || 1, q >= 2 ? 1.5 : 1);
  canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
  root.append(canvas);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  return ctx;
}

function clip(root: HTMLElement, r: DOMRect, vw: number, vh: number) {
  const set = (k: string, v: number) => root.style.setProperty(k, `${v}px`);
  set('--t', r.top); set('--r', vw - r.right); set('--b', vh - r.bottom); set('--l', r.left); set('--rad', r.width / 2);
}

/** Set the doorway: the part of the scene that shows, as an arch with a square foot. */
function clipTo(root: HTMLElement, l: number, t: number, r: number, b: number, rad: number, vw: number, vh: number) {
  root.style.clipPath = `inset(${t.toFixed(1)}px ${(vw - r).toFixed(1)}px ${(vh - b).toFixed(1)}px ${l.toFixed(1)}px round ${rad.toFixed(1)}px ${rad.toFixed(1)}px 0 0)`;
}

/**
 * The two leaves of a door. The arch is copied twice, each copy shown through one half and hung on its
 * outer edge, so the door's own picture, rings and name swing with it. The copies sit inside
 * shallow copies of the gate and of its row, so every style that reaches the real arch reaches
 * them too, whichever row or page the gate is on.
 */
function leaves(el: HTMLElement, r: DOMRect, open: boolean) {
  const arch = el.querySelector<HTMLElement>('.q-portal-arch');
  if (!arch || !el.parentElement) return null;
  const host = el.parentElement.cloneNode(false) as HTMLElement;
  const shell = el.cloneNode(false) as HTMLElement;
  for (const n of [host, shell]) { n.removeAttribute('id'); n.removeAttribute('aria-label'); n.setAttribute('aria-hidden', 'true'); }
  for (const k of ['href', 'data-portal', 'data-astro-prefetch']) shell.removeAttribute(k);   // a picture of a door, not a second door
  shell.setAttribute('tabindex', '-1');
  shell.className = shell.className.replace(/\bwarp-\S+/g, '');
  host.classList.add('warp-doors'); shell.classList.add('warp-doors-shell');
  host.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`;
  // How far each leaf stands open: 0 is shut, 1 is swung right back (87 degrees, just short of edge-on).
  const pose = (leaf: HTMLElement, side: 'l' | 'r', a: number) => { leaf.style.transform = a <= 0 ? 'none' : `rotateY(${((side === 'l' ? 87 : -87) * a).toFixed(2)}deg)`; };
  const pair = (['l', 'r'] as const).map((side) => {
    // Each leaf is a window half the door wide, with a whole copy of the arch behind it, so the two never overlap.
    const leaf = document.createElement('span');
    leaf.className = `warp-leaf warp-leaf-${side}`;
    leaf.append(arch.cloneNode(true));
    pose(leaf, side, open ? 1 : 0);
    shell.append(leaf);
    return { leaf, side };
  });
  host.append(shell);
  document.body.append(host);
  return {
    host,
    /** Swing open or shut over `ms`; the right leaf starts a moment after the left. The browser's compositor runs
     *  the swing, so it stays smooth while the scene behind the doors is still being built. */
    swing(on: boolean, ms: number) {
      for (const { leaf, side } of pair) {
        const wide = `rotateY(${side === 'l' ? 87 : -87}deg)`, shut = 'rotateY(0deg)';
        leaf.style.transform = on ? wide : 'none';
        leaf.animate([{ transform: on ? shut : wide }, { transform: on ? wide : shut }], { duration: ms, delay: side === 'r' ? 45 : 0, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'backwards' });
      }
    },
    remove() { host.remove(); },
  };
}

/** The parts of the page that are carried toward you: everything but the bar on top. */
const carried = () => [...document.querySelectorAll<HTMLElement>('.sheet, .site-foot')];

/** The camera's move, kept so it can be undone if the page is shown again. */
let moves: Animation[] = [];

export function warp(el: HTMLElement, go: () => void) {
  if (active) return;
  const vw = window.innerWidth, vh = window.innerHeight;
  el.classList.add('warp-flat');   // a wing of the triptych stands square before its doors open
  let r = (el.querySelector<HTMLElement>('.q-portal-arch') ?? el).getBoundingClientRect();
  if (!el.querySelector('.q-portal-arch')) {
    // A door with no arch of its own (the TheQMLGuy button, a gate's word in the home page's question):
    // the doorway is an arch drawn about it, a little taller than wide.
    const w = Math.max(r.width, 96), h = w * 1.3;
    r = new DOMRect(r.left + r.width / 2 - w / 2, r.top + r.height / 2 - h * 0.55, w, h);
  }
  const tone = el.dataset.tone ?? 'gilt';
  const verb = el.dataset.verb;
  const c = colors();
  let q = tier();

  // The point you travel toward: a little below the middle of the arch, where its rings meet the floor.
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;
  const W = Math.max(vw, vh) * 0.5;
  // How far the page must come before the doorway is wider and taller than the screen.
  const S = 2.6 * Math.max(vw / r.width, vh / r.height);

  // The doorway: a box the shape of the arch, standing exactly on it. Inside, a full-screen holder for the journey.
  // When the camera moves, the doorway grows with the page and the holder shrinks by the same share, so the journey
  // stays where it is and only more of it comes into view.
  const doors = leaves(el, r, false);
  const root = document.createElement('div');
  root.className = 'warp warp-in';
  root.dataset.tone = tone;
  root.setAttribute('aria-hidden', 'true');
  const doorway = document.createElement('div');
  doorway.className = 'warp-doorway';
  doorway.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${r.width / 2}px ${r.width / 2}px 0 0;transform-origin:${cx - r.left}px ${cy - r.top}px;`;
  const hold = document.createElement('div');
  hold.className = 'warp-hold';
  // Until the journey is ready there is light in the doorway, so the doors never open onto nothing.
  hold.style.cssText = `left:${-r.left}px;top:${-r.top}px;width:${vw}px;height:${vh}px;transform-origin:${cx}px ${cy}px;background:radial-gradient(${Math.round(r.height * 0.9)}px circle at ${cx}px ${cy}px, color-mix(in srgb, ${c.gilt} 55%, ${c.ground}), ${c.ground} 72%);`;
  doorway.append(hold); root.append(doorway);
  document.body.append(root);
  el.classList.add('warp-from', `warp-from-${verb ?? 'door'}`);
  document.documentElement.dataset.warpIn = '';   // the bar on top lifts out of the way
  if (doors) doors.host.style.transformOrigin = `${cx - r.left}px ${cy - r.top}px`;

  type Surface = ReturnType<typeof surface>;
  let srf: Surface | null = null;
  let start = 0, last = 0, raf = 0, done = false, ox = cx, oy = cy, through = false, brake = 1, frames = 0, slow = 0, judged = false;

  /** The doorway is the screen now: drop the moving parts and let the journey fill it. */
  const fill = () => {
    if (through) return; through = true;
    doors?.remove();
    for (const n of [doorway, hold]) { n.getAnimations().forEach((a) => a.cancel()); n.style.cssText = 'left:0;top:0;width:100%;height:100%;'; }
    root.style.background = c.ground;
  };

  /** The camera's move, as one list of poses the browser's compositor plays by itself: the page and the doorway come
   *  toward you, and the journey inside the doorway is held still by the opposite move. */
  const dolly = () => {
    const N = 48, along: Keyframe[] = [], against: Keyframe[] = [], leavesAlong: Keyframe[] = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * DOLLY_TO;
      const u = Math.min(Math.max((t - DOLLY_FROM) / (DOLLY_TO - DOLLY_FROM), 0), 1);
      const e = u * u * (3 - 2 * u) * u;                 // slow to start, then it takes you
      const sc = Math.exp(Math.log(S) * e);              // each moment brings it closer by the same share
      const o = i / N, oe = o * o * (3 - 2 * o);
      const tx = (vw / 2 - cx) * oe, ty = (vh / 2 - cy) * oe;   // the doorway drifts to the middle as it comes
      const move = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sc.toFixed(5)})`;
      along.push({ transform: move, offset: o });
      against.push({ transform: `scale(${(1 / sc).toFixed(7)}) translate(${(-tx).toFixed(2)}px, ${(-ty).toFixed(2)}px)`, offset: o });
      leavesAlong.push({ transform: move, opacity: 1 - Math.max(0, (u - 0.55) / 0.3), offset: o });
    }
    const opts: KeyframeAnimationOptions = { duration: DOLLY_TO, easing: 'linear', fill: 'forwards' };
    for (const n of carried()) {
      const b = n.getBoundingClientRect();
      n.style.transformOrigin = `${cx - b.left}px ${cy - b.top}px`; n.style.willChange = 'transform';
      moves.push(n.animate(along, opts));
    }
    doorway.animate(along, opts);
    hold.animate(against, opts);
    doors?.host.animate(leavesAlong, opts);
  };

  // The scene keeps moving until the far side has fully taken its place.
  const frame = (now: number) => {
    const t = now - start, dt = Math.min(now - last, 50), gap = now - last; last = now;
    const k = Math.min(t / BANG, 1);
    const v = (0.004 + 0.03 * k * k) * brake;   // the journey gathers pace
    if (!through) {
      const o = Math.min(t / DOLLY_TO, 1), oe = o * o * (3 - 2 * o);
      ox = cx + (vw / 2 - cx) * oe; oy = cy + (vh / 2 - cy) * oe;
      if (o >= 1) fill();
    }
    if (srf?.three) srf.three.render(t, dt, v, k, ox, oy);
    else if (srf?.ctx) { const ctx = srf.ctx; paint(ctx, () => srf!.draw!({ ctx, t, dt, v, k, ox, oy, W, vw, vh, c }), ox, oy, vw, vh, k, c); }
    // Is the device keeping up? Judge once, over a dozen frames after the first few, and if it is not,
    // draw fewer pixels for the rest of this journey and start the next one lighter.
    if (!judged && ++frames > 3) {
      slow += gap;
      if (frames === 15) {
        judged = true;
        note('journey-pace', now - slow, slow, { msPerFrame: Math.round(slow / 12), tier: q });
        if (slow / 12 > 24 && q > 0) { q -= 1; setTier(q); srf?.three?.setQuality(q - 0.5); }
      }
    }
    if (t >= TOTAL) finish();
    raf = requestAnimationFrame(frame);
  };

  const skip = (e: Event) => { e.preventDefault(); e.stopPropagation(); finish(); };
  const finish = () => {
    if (done) return; done = true;
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
    fill();   // skipped early: the doorway is the screen at once
    try {
      if (verb !== 'home') sessionStorage.setItem(RETURN, JSON.stringify({ from: location.pathname, href: el.dataset.portal, verb, tone }));
    } catch {}
    const external = el.hasAttribute('data-external');
    if (external) { go(); return; }   // a plain page loads fresh: the scene simply holds until it does
    // Keep the scene over the page while the router swaps it in, then let the far side take its place.
    root.classList.add('warp-exit');
    document.documentElement.dataset.warping = '';   // no cross-fade: the scene itself reveals the page
    let opened = false;
    const end = () => { cancelAnimationFrame(raf); root.remove(); srf?.three?.dispose(); active = null; delete document.documentElement.dataset.warping; };
    const open = () => {
      if (opened) return; opened = true;
      document.removeEventListener('astro:after-swap', keep);
      delete document.documentElement.dataset.warpIn;
      // The door you came in through, beside the new page's title: the journey draws back into it.
      const door = document.querySelector<HTMLElement>('.hero-door');
      const arch = door?.querySelector<HTMLElement>('.q-portal-arch');
      const d = arch?.getBoundingClientRect();
      if (door && d && d.width > 8 && d.top >= 0 && d.bottom <= vh) {
        door.closest('.hero-side')?.classList.add('warp-arrived');
        settle(root, d, vw, vh, (e) => { brake = 1 - 0.85 * e; }, () => {
          end();
          door.classList.add('warp-home');
          setTimeout(() => door.classList.remove('warp-home'), 1000);
        });
        return;
      }
      const f = srf?.three ? srf.three.focus() : { x: ox, y: oy } as { x: number; y: number; w?: number; h?: number; shape?: 'arch' | 'rect' };
      // no door beside the title (a phone, or a page without one): the page opens out of the scene itself
      if (f.w) reflect(root, f.x, f.y, f.w, f.h, f.shape ?? 'arch', vw, vh, c, end); else burn(root, f.x, f.y, vw, vh, c, false, end);
    };
    // The router swaps the page's attributes too, so the mark that says "a journey is showing this page" is set again.
    const keep = () => { document.documentElement.dataset.warping = ''; document.body.append(root); requestAnimationFrame(open); };
    document.addEventListener('astro:after-swap', keep);
    setTimeout(open, 4000);   // if the page is slow to arrive, open anyway
    go();
  };
  active = finish;

  // First the doors: they start to swing at once, on the compositor. Only then is the journey built behind them,
  // so however long that takes on this device, it is spent watching doors open, not a frozen screen.
  requestAnimationFrame(() => {
    doors?.swing(true, DOORS);
    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);
    setTimeout(() => {
      if (done) return;
      const t0 = performance.now();
      srf = surface(hold, verb, vw, vh, c, q);
      const canvas = hold.querySelector<HTMLElement>('canvas');
      if (srf.ctx) { srf.ctx.fillStyle = c.ground; srf.ctx.fillRect(0, 0, vw, vh); }
      // One frame is drawn before anything moves: the first is always the dearest.
      if (srf.three) srf.three.render(0, 16, 0.004, 0, cx, cy);
      const took = performance.now() - t0;
      note('journey-build', t0, took, { tier: q, three: !!srf.three, verb });
      if (took > 500 && q > 0) setTier(q - 1);   // the next journey starts lighter
      canvas?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      start = last = performance.now();
      dolly();
      raf = requestAnimationFrame(frame);
      setTimeout(finish, TOTAL + 500);
    }, 0);
  });
}

/**
 * Coming out: the journey, which fills the screen, draws back into the small door beside the new
 * page's title and is gone, with a gold rim on its edge all the way. The page was there all along;
 * it only comes into view as the doorway shrinks.
 */
function settle(root: HTMLElement, d: DOMRect, vw: number, vh: number, onStep: (e: number) => void, done: () => void) {
  const rim = document.createElement('div');
  rim.className = 'warp-rim'; rim.setAttribute('aria-hidden', 'true');
  document.body.append(rim);
  // From an arch far bigger than the screen (so its curve is off the top) to the door's own arch.
  const from = { l: -vw * 0.35, t: -vh * 0.6, r: vw * 1.35, b: vh + 4, rad: vw * 0.85 };
  const to = { l: d.left, t: d.top, r: d.right, b: d.bottom, rad: d.width / 2 };
  // The journey goes with its doorway: its bright middle is carried to the door, and it draws away as it goes.
  const scene = root.querySelector<HTMLElement>('canvas');
  const dx = (d.left + d.right) / 2 - vw / 2, dy = d.top + d.height * 0.55 - vh / 2;
  const start = performance.now();
  const step = (now: number) => {
    const u = Math.min((now - start) / SETTLE, 1);
    const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const mix = (a: number, b: number) => a + (b - a) * e;
    const l = mix(from.l, to.l), t = mix(from.t, to.t), r = mix(from.r, to.r), b = mix(from.b, to.b), rad = mix(from.rad, to.rad);
    clipTo(root, l, t, r, b, rad, vw, vh);
    rim.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${b - t}px;border-radius:${rad}px ${rad}px 0 0;opacity:${Math.min(1, u * 4)};`;
    root.style.opacity = String(1 - Math.max(0, (u - 0.82) / 0.18));
    if (scene) scene.style.transform = `translate(${(dx * e).toFixed(1)}px, ${(dy * e).toFixed(1)}px) scale(${(1 - 0.62 * Math.max(0, (e - 0.4) / 0.6)).toFixed(4)})`;
    onStep(e);
    if (u < 1) requestAnimationFrame(step);
    else { rim.remove(); done(); }
  };
  requestAnimationFrame(step);
}

/** A torn, uneven circle: a coastline more than a circle, slowly shifting like a flame's edge. */
function ragged(x: number, y: number, r: number, t: number, seed: number) {
  const n = 96; let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 7 + seed * 2.3 + t * 0.004) + 0.05 * Math.sin(a * 17 + seed * 4.1 - t * 0.007);
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * r * w).toFixed(1) + ' ' + (y + Math.sin(a) * r * w).toFixed(1);
  }
  return d + 'Z';
}

/**
 * The page opens through the scene: a hole burns outward from (x, y), its edge glowing gold with
 * a scorched rim, until the scene is gone. With closing true it runs the other way: the scene
 * burns in from the edges of the screen until it covers the page.
 */
function burn(root: HTMLElement, x: number, y: number, vw: number, vh: number, c: Colors, closing: boolean, done: () => void) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'warp-edge'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  // The glow is drawn as strokes laid one over another, widest and faintest first, not as a blur filter: a filter on a
  // path that changes every frame has to be worked out again on every frame, and that is what made the reveal stutter.
  svg.innerHTML = `<g fill="none" stroke-linejoin="round"><path stroke="#2a1006" stroke-width="30" stroke-opacity="0.35"/><path stroke="#2a1006" stroke-width="16" stroke-opacity="0.6"/><path stroke="${c.gilt}" stroke-width="16" stroke-opacity="0.12"/><path stroke="${c.gilt}" stroke-width="8" stroke-opacity="0.28"/><path stroke="${c.gilt}" stroke-width="3.2"/></g>`;
  const edges = Array.from(svg.querySelectorAll('path'));
  document.body.append(svg);
  const far = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.35;
  const seed = Math.random() * 10, start = performance.now(), D = closing ? 420 : 820;
  const step = (now: number) => {
    const t = now - start, u = Math.min(t / D, 1);
    const e = closing ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
    const r = Math.max(0.5, (closing ? 1 - e : e) * far);
    const d = ragged(x, y, r, t, seed);
    root.style.clipPath = `path(evenodd, 'M0 0H${vw}V${vh}H0Z${d}')`;
    for (const e of edges) e.setAttribute('d', d);
    svg.style.opacity = String(closing ? Math.min(1, (1 - u) * 3) : Math.min(1, (1 - u) * 2.5));
    if (u < 1) requestAnimationFrame(step);
    else { svg.remove(); if (closing) root.style.clipPath = ''; done(); }
  };
  requestAnimationFrame(step);
}

/** An arch: straight legs below a round top whose circle is centred on (x, y). */
function archD(x: number, y: number, w: number) {
  const legs = w * 1.46;
  return `M${(x - w).toFixed(1)} ${(y + legs).toFixed(1)}L${(x - w).toFixed(1)} ${y.toFixed(1)}A${w.toFixed(1)} ${w.toFixed(1)} 0 0 1 ${(x + w).toFixed(1)} ${y.toFixed(1)}L${(x + w).toFixed(1)} ${(y + legs).toFixed(1)}Z`;
}

/** A card or a screen: a rectangle centred on (x, y), w and h being half its width and height. */
function rectD(x: number, y: number, w: number, h: number) {
  return `M${(x - w).toFixed(1)} ${(y - h).toFixed(1)}H${(x + w).toFixed(1)}V${(y + h).toFixed(1)}H${(x - w).toFixed(1)}Z`;
}

/**
 * For the mirrors, cards and screens: one surface in the scene becomes the page. The arch of the reflection you are falling
 * into grows, with its gilt rim catching the light, until the page inside it fills the screen.
 */
function reflect(root: HTMLElement, x: number, y: number, w0: number, h0: number | undefined, shape: 'arch' | 'rect', vw: number, vh: number, c: Colors, done: () => void) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'warp-edge'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  svg.innerHTML = `<g fill="none" stroke-linejoin="round" stroke="${c.gilt}"><path stroke-opacity="0.14"/><path stroke-opacity="0.3"/><path/></g>`;
  const [glowWide, glow, rim] = Array.from(svg.querySelectorAll('path'));
  document.body.append(svg);
  const far = Math.max(vw, vh) * 2.2, start = performance.now(), D = 760;
  const step = (now: number) => {
    const u = Math.min((now - start) / D, 1), e = u * u * u;   // slow at first, then all at once, like a fall
    const w = Math.max(2, w0 + (far - w0) * e), cy = y + (vh * 0.4) * e;
    const px = x + (vw / 2 - x) * e;
    const d = shape === 'rect' ? rectD(px, y + (vh / 2 - y) * e, w, (h0 ?? w * 0.62) * (w / Math.max(w0, 1))) : archD(px, cy, w);
    root.style.clipPath = `path(evenodd, 'M0 0H${vw}V${vh}H0Z${d}')`;
    const sw = 5 + 18 * e;
    rim.setAttribute('d', d); rim.setAttribute('stroke-width', String(sw));
    glow.setAttribute('d', d); glow.setAttribute('stroke-width', String(sw * 2.4));
    glowWide.setAttribute('d', d); glowWide.setAttribute('stroke-width', String(sw * 4.5));
    svg.style.opacity = String(Math.min(1, (1 - u) * 2));
    if (u < 1) requestAnimationFrame(step); else { svg.remove(); done(); }
  };
  requestAnimationFrame(step);
}

let bloomCanvas: HTMLCanvasElement | null = null;

/** One frame with light in it: motion trails, light that adds up where it overlaps, a soft
 *  bloom around bright things (the frame shrunk to a quarter and laid back over itself, which
 *  blurs it cheaply), haze toward the far end and a darker rim, like a lens. */
function paint(ctx: CanvasRenderingContext2D, draw: () => void, ox: number, oy: number, vw: number, vh: number, k: number, c: Colors) {
  ctx.globalCompositeOperation = 'source-over';
  // Streaks: the last frame is drawn again a little larger, about the point you are heading for, so every light
  // leaves a line behind it pointing away from that point. The faster the journey, the longer the lines.
  const z = 1.01 + 0.032 * k * k;
  ctx.globalAlpha = 1; ctx.drawImage(ctx.canvas, ox - ox * z, oy - oy * z, vw * z, vh * z);
  ctx.globalAlpha = 0.38; ctx.fillStyle = c.ground; ctx.fillRect(0, 0, vw, vh);   // and each frame fades a little
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 1;
  draw();
  ctx.globalCompositeOperation = 'source-over';
  // bloom
  const bw = Math.max(1, Math.round(vw / 6)), bh = Math.max(1, Math.round(vh / 6));
  if (!bloomCanvas) bloomCanvas = document.createElement('canvas');
  if (bloomCanvas.width !== bw || bloomCanvas.height !== bh) { bloomCanvas.width = bw; bloomCanvas.height = bh; }
  const b = bloomCanvas.getContext('2d')!;
  b.clearRect(0, 0, bw, bh); b.imageSmoothingEnabled = true;
  b.drawImage(ctx.canvas, 0, 0, bw, bh);
  ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = 0.35; ctx.drawImage(bloomCanvas, 0, 0, vw, vh);
  // haze: the air near the far end catches the light
  const far = Math.hypot(vw, vh);
  const haze = ctx.createRadialGradient(ox, oy, 0, ox, oy, far * 0.4);
  haze.addColorStop(0, c.gilt); haze.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.03 + 0.06 * k; ctx.fillStyle = haze; ctx.fillRect(0, 0, vw, vh);
  glow(ctx, ox, oy, k, c);
  // the rim of the lens
  ctx.globalCompositeOperation = 'source-over';
  const rim = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.35, vw / 2, vh / 2, far * 0.62);
  rim.addColorStop(0, 'transparent'); rim.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.globalAlpha = 1; ctx.fillStyle = rim; ctx.fillRect(0, 0, vw, vh);
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, c: Colors) {
  const g = 6 + 60 * k * k;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, g * 3);
  grad.addColorStop(0, c.ink); grad.addColorStop(0.35, c.gilt); grad.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.25 + 0.6 * k; ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, g * 3, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

/** Clear whatever a gate left on screen: a new page, or this one shown again from the browser's back cache. */
export function clearWarp() {
  document.querySelectorAll('.warp:not(.warp-exit), .warp-doors, .warp-rim').forEach((n) => n.remove());
  if (!document.querySelector('.warp-exit')) { active = null; delete document.documentElement.dataset.warpIn; }
  for (const a of moves) a.cancel();
  moves = [];
  for (const n of carried()) { n.style.transform = ''; n.style.transformOrigin = ''; n.style.willChange = ''; }
  document.querySelectorAll('.warp-from, .warp-flat, .warp-ajar').forEach((n) => n.className = n.className.replace(/\bwarp-(from|flat|ajar)\S*/g, '').trim());
}

/** Older trips left a note for a landing flash; the page now opens through the scene itself. */
export function arrive() {
  try { sessionStorage.removeItem(ARRIVE); } catch {}
}

// ---------- The way back ----------

/**
 * Back on the page with the gate you used: the journey runs backwards, and the screen shrinks
 * back into that gate, which settles closed. It never blocks a click, and it plays once.
 */
export function comeBack() {
  let trip: { from: string; href: string; verb?: string; tone: string } | null = null;
  try { trip = JSON.parse(sessionStorage.getItem(RETURN) || 'null'); } catch {}
  if (!trip || trip.from !== location.pathname) return;
  try { sessionStorage.removeItem(RETURN); } catch {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gate = [...document.querySelectorAll<HTMLElement>('.q-portal[data-portal]')].find((g) => g.dataset.portal === trip!.href);
  if (!gate) return;

  // wait a frame so the browser has put the scroll back where it was
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    gate.classList.add('warp-flat');   // a wing of the triptych stands square while the journey returns to it
    const r = (gate.querySelector<HTMLElement>('.q-portal-arch') ?? gate).getBoundingClientRect();
    const inView = r.bottom > 0 && r.top < vh;
    const c = colors();
    const root = document.createElement('div');
    root.className = 'warp warp-back';
    root.setAttribute('aria-hidden', 'true');
    root.style.background = c.ground;
    root.style.setProperty('--open', `${Math.round(BACK * 0.45)}ms`);
    // On a phone or tablet the way back is always a flat journey: it lasts a second and must start at once,
    // and building a 3D scene first would hold the page still before anything moved.
    const srf = surface(root, trip!.verb, vw, vh, c, touchy() ? 0 : tier());
    root.style.clipPath = `path(evenodd, 'M0 0H${vw}V${vh}H0Z')`;
    document.body.append(root);
    gate.classList.add('warp-home');
    burn(root, vw / 2, vh / 2, vw, vh, c, true, () => {});
    // The page comes back from close up, about the gate, as the journey runs out.
    if (inView) for (const n of carried()) {
      const b = n.getBoundingClientRect();
      n.style.transformOrigin = `${r.left + r.width / 2 - b.left}px ${r.top + r.height * 0.55 - b.top}px`;
      n.animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], { duration: BACK, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }).finished.then(() => { n.style.transformOrigin = ''; }, () => {});
    }

    const W = Math.max(vw, vh) * 0.5;
    const cx = inView ? r.left + r.width / 2 : vw / 2, cy = inView ? r.top + r.height * 0.55 : vh / 2;
    const start = performance.now();
    let last = start, shrinking = false;
    const frame = (now: number) => {
      const t = now - start, dt = Math.min(now - last, 50); last = now;
      const k = 1 - Math.min(t / BACK, 1);
      const v = -(0.004 + 0.026 * k * k);   // backwards: everything falls away into the distance
      const o = Math.min(t / BACK, 1);
      const ox = vw / 2 + (cx - vw / 2) * o, oy = vh / 2 + (cy - vh / 2) * o;
      if (srf.three) srf.three.render(t, dt, v, k * 0.6, ox, oy);
      else { const ctx = srf.ctx!; paint(ctx, () => srf.draw!({ ctx, t, dt, v, k, ox, oy, W, vw, vh, c }), ox, oy, vw, vh, k * 0.6, c); }
      if (!shrinking && t > BACK * 0.5) {
        shrinking = true;
        if (inView) { root.style.clipPath = ''; clip(root, r, vw, vh); root.classList.add('closing'); }
        else root.classList.add('fading');
      }
      if (t >= BACK) {
        root.remove(); srf.three?.dispose();
        // The two leaves swing shut over the gate, and it is a door again.
        const now2 = (gate.querySelector<HTMLElement>('.q-portal-arch') ?? gate).getBoundingClientRect();
        const doors = inView ? leaves(gate, now2, true) : null;
        if (doors) {
          gate.classList.add('warp-ajar');
          doors.swing(false, 520);
          setTimeout(() => { doors.remove(); gate.classList.remove('warp-ajar'); }, 600);
        }
        setTimeout(() => gate.classList.remove('warp-home', 'warp-flat'), 700);
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }));
}

window.addEventListener('pageshow', (e) => { if (e.persisted) { clearWarp(); comeBack(); } });
