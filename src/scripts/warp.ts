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
 * The gate opens and grows until the screen is inside it, the journey runs, and the far end
 * burns open: the new page shows through a hole with a glowing, scorched edge that grows until
 * the scene is gone. Where the browser can, the journey is real 3D (see warp3d.ts).
 *
 * Coming back: when you return to the page with the gate (Back, or the site's own links),
 * the same journey runs backwards and the screen shrinks back into the gate you used.
 *
 * About 1.5 seconds in, under a second back. Any click or key skips the way in; the way back
 * never blocks a click. Reduced motion skips all of it. Each trip plays once.
 */

const ARRIVE = 'warp-arrive';
const RETURN = 'warp-return';
const TOTAL = 1500;   // ms from click until the page starts to open through the scene
const OPEN = 420;     // the arch growing to fill the screen
const BANG = 1300;    // the journey reaches its heart
const BACK = 900;     // the way back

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

/** Fetch the 3D journeys in the background once the page is idle. Skipped for reduced motion
 *  and for devices with little memory; if it never arrives, the flat journeys play instead. */
export function preload3d() {
  if (three || loading || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mem = (navigator as any).deviceMemory;
  if (mem && mem < 2) return;
  loading = true;
  const go = () => import('./warp3d').then((m) => { if (m.webglOK()) { three = m; m.warm(); } }).catch(() => {}).finally(() => (loading = false));
  ('requestIdleCallback' in window ? (window as any).requestIdleCallback : (f: () => void) => setTimeout(f, 1200))(go);
}

/** A drawing surface for one trip: the 3D stage if it is ready, else the flat canvas. */
function surface(root: HTMLElement, verb: string | undefined, vw: number, vh: number, c: Colors) {
  if (three && three.has3d(verb)) {
    try {
      const st = three.stage(verb, vw, vh, c);
      root.append(st.canvas);
      return { three: st, ctx: null as CanvasRenderingContext2D | null, draw: null as ((f: Frame) => void) | null };
    } catch { /* fall through to the flat journey */ }
  }
  return { three: null, ctx: canvasFor(root, vw, vh), draw: sceneFor(verb)(vw, vh) };
}

// ---------- The way in ----------

let active: (() => void) | null = null;

function colors(): Colors {
  return { gilt: css('--gilt', '#d8c546'), ink: css('--ink', '#fce4cf'), ground: css('--ground', '#19050f') };
}

function canvasFor(root: HTMLElement, vw: number, vh: number) {
  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

export function warp(el: HTMLElement, go: () => void) {
  if (active) return;
  const vw = window.innerWidth, vh = window.innerHeight;
  const r = (el.querySelector<HTMLElement>('.q-portal-arch') ?? el).getBoundingClientRect();
  const tone = el.dataset.tone ?? 'gilt';
  const verb = el.dataset.verb;
  const c = colors();

  const root = document.createElement('div');
  root.className = 'warp';
  root.dataset.tone = tone;
  root.setAttribute('aria-hidden', 'true');
  clip(root, r, vw, vh);
  root.style.setProperty('--open', `${OPEN}ms`);
  root.style.background = c.ground;
  const srf = surface(root, verb, vw, vh, c);
  document.body.append(root);
  el.classList.add('warp-from', `warp-from-${verb ?? 'door'}`);

  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;
  const W = Math.max(vw, vh) * 0.5;
  const start = performance.now();
  let last = start, raf = 0, done = false, ox = cx, oy = cy;

  // The scene keeps moving until the page has fully opened through it.
  const frame = (now: number) => {
    const t = now - start, dt = Math.min(now - last, 50); last = now;
    const k = Math.min(t / BANG, 1);
    const v = 0.004 + 0.03 * k * k;   // the journey gathers pace
    const o = Math.min(t / OPEN, 1);
    ox = cx + (vw / 2 - cx) * o; oy = cy + (vh / 2 - cy) * o;
    if (srf.three) srf.three.render(t, dt, v, k, ox, oy);
    else { const ctx = srf.ctx!; paint(ctx, () => srf.draw!({ ctx, t, dt, v, k, ox, oy, W, vw, vh, c }), ox, oy, vw, vh, k, c); }
    if (t >= TOTAL) finish();
    raf = requestAnimationFrame(frame);
  };

  const skip = (e: Event) => { e.preventDefault(); e.stopPropagation(); finish(); };
  const finish = () => {
    if (done) return; done = true;
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
    try {
      if (verb !== 'home') sessionStorage.setItem(RETURN, JSON.stringify({ from: location.pathname, href: el.dataset.portal, verb, tone }));
    } catch {}
    const external = el.hasAttribute('data-external');
    if (external) { go(); return; }   // a plain page loads fresh: the scene simply holds until it does
    // Keep the scene over the page while the router swaps it in, then open the page through it.
    root.classList.add('warp-exit');
    document.documentElement.dataset.warping = '';   // no cross-fade: the scene itself reveals the page
    let opened = false;
    const open = () => {
      if (opened) return; opened = true;
      document.removeEventListener('astro:after-swap', keep);
      const f = srf.three ? srf.three.focus() : { x: ox, y: oy };
      const end = () => { cancelAnimationFrame(raf); root.remove(); srf.three?.dispose(); active = null; delete document.documentElement.dataset.warping; };
      if (f.w) reflect(root, f.x, f.y, f.w, f.h, f.shape ?? 'arch', vw, vh, c, end); else burn(root, f.x, f.y, vw, vh, c, false, end);
    };
    const keep = () => { document.body.append(root); requestAnimationFrame(open); };
    document.addEventListener('astro:after-swap', keep);
    setTimeout(open, 4000);   // if the page is slow to arrive, open anyway
    go();
  };
  active = finish;
  setTimeout(finish, TOTAL + 500);

  if (srf.ctx) { srf.ctx.fillStyle = c.ground; srf.ctx.fillRect(0, 0, vw, vh); }
  requestAnimationFrame(() => {
    root.classList.add('opening');
    raf = requestAnimationFrame(frame);
    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);
  });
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
  svg.innerHTML = `<path class="warp-edge-scorch" fill="none" stroke="#2a1006" stroke-width="22" stroke-linejoin="round"/><path class="warp-edge-fire" fill="none" stroke="${c.gilt}" stroke-width="3.2" stroke-linejoin="round"/>`;
  const [scorch, fire] = Array.from(svg.querySelectorAll('path'));
  document.body.append(svg);
  const far = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.35;
  const seed = Math.random() * 10, start = performance.now(), D = closing ? 420 : 820;
  const step = (now: number) => {
    const t = now - start, u = Math.min(t / D, 1);
    const e = closing ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
    const r = Math.max(0.5, (closing ? 1 - e : e) * far);
    const d = ragged(x, y, r, t, seed);
    root.style.clipPath = `path(evenodd, 'M0 0H${vw}V${vh}H0Z${d}')`;
    scorch.setAttribute('d', d); fire.setAttribute('d', d);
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
  svg.innerHTML = `<path class="warp-edge-fire" fill="none" stroke="${c.gilt}" stroke-width="5" stroke-linejoin="round"/>`;
  const rim = svg.querySelector('path')!;
  document.body.append(svg);
  const far = Math.max(vw, vh) * 2.2, start = performance.now(), D = 760;
  const step = (now: number) => {
    const u = Math.min((now - start) / D, 1), e = u * u * u;   // slow at first, then all at once, like a fall
    const w = Math.max(2, w0 + (far - w0) * e), cy = y + (vh * 0.4) * e;
    const px = x + (vw / 2 - x) * e;
    const d = shape === 'rect' ? rectD(px, y + (vh / 2 - y) * e, w, (h0 ?? w * 0.62) * (w / Math.max(w0, 1))) : archD(px, cy, w);
    root.style.clipPath = `path(evenodd, 'M0 0H${vw}V${vh}H0Z${d}')`;
    rim.setAttribute('d', d); rim.setAttribute('stroke-width', String(5 + 18 * e));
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
  ctx.globalAlpha = 0.42; ctx.fillStyle = c.ground; ctx.fillRect(0, 0, vw, vh);   // motion trails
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
  document.querySelectorAll('.warp:not(.warp-exit)').forEach((n) => n.remove());
  if (!document.querySelector('.warp-exit')) active = null;
  document.querySelectorAll('.warp-from').forEach((n) => n.className = n.className.replace(/\bwarp-from\S*/g, '').trim());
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
    const r = (gate.querySelector<HTMLElement>('.q-portal-arch') ?? gate).getBoundingClientRect();
    const inView = r.bottom > 0 && r.top < vh;
    const c = colors();
    const root = document.createElement('div');
    root.className = 'warp warp-back';
    root.setAttribute('aria-hidden', 'true');
    root.style.background = c.ground;
    root.style.setProperty('--open', `${Math.round(BACK * 0.45)}ms`);
    const srf = surface(root, trip!.verb, vw, vh, c);
    root.style.clipPath = `path(evenodd, 'M0 0H${vw}V${vh}H0Z')`;
    document.body.append(root);
    gate.classList.add('warp-home');
    burn(root, vw / 2, vh / 2, vw, vh, c, true, () => {});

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
        setTimeout(() => gate.classList.remove('warp-home'), 700);
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }));
}

window.addEventListener('pageshow', (e) => { if (e.persisted) { clearWarp(); comeBack(); } });
