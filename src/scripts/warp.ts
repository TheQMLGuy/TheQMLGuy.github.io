import '../styles/warp.css';

/**
 * Going through a gate: the gate opens and grows until the screen is inside it, the camera
 * falls down a tunnel of arches (the gate's own shape, repeating), and the far end opens in
 * one soft flash. The page you land on comes out of that flash with a ring rolling outward.
 *
 * About 1.5 seconds. Any click or key skips straight to the page. Reduced motion skips all of it.
 * The landing plays only after a gate was used, so Back and Forward never replay it.
 */

const KEY = 'warp-arrive';
const TOTAL = 1500;   // ms from click to the page
const OPEN = 420;     // the arch growing to fill the screen
const BANG = 1180;    // the flash starts

const css = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

let active: (() => void) | null = null;

export function warp(el: HTMLElement, go: () => void) {
  if (active) return;
  const vw = window.innerWidth, vh = window.innerHeight;
  const arch = el.querySelector<HTMLElement>('.q-portal-arch');
  const r = (arch ?? el).getBoundingClientRect();
  const tone = el.dataset.tone ?? 'gilt';

  const gilt = css('--gilt', '#d8c546');
  const ink = css('--ink', '#fce4cf');
  const ground = css('--ground', '#19050f');

  const root = document.createElement('div');
  root.className = 'warp';
  root.dataset.tone = tone;
  root.setAttribute('aria-hidden', 'true');
  const set = (k: string, v: number) => root.style.setProperty(k, `${v}px`);
  set('--t', r.top); set('--r', vw - r.right); set('--b', vh - r.bottom); set('--l', r.left); set('--rad', r.width / 2);
  root.style.setProperty('--open', `${OPEN}ms`);
  root.style.background = ground;
  const canvas = document.createElement('canvas');
  const flash = document.createElement('div');
  flash.className = 'warp-flash';
  flash.style.setProperty('--bang', `${TOTAL - BANG}ms`);
  root.append(canvas, flash);
  document.body.append(root);
  el.classList.add('warp-from');

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);

  // The tunnel: arches at depths 1..N, each moving toward the camera; a few streaks of light.
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;   // the gate's heart, where the far end sits
  const N = 26;
  const rings = Array.from({ length: N }, (_, i) => ({ z: 1 + (i / N) * 11, hue: i % 3 }));
  const streaks = Array.from({ length: 90 }, () => ({ a: Math.random() * Math.PI * 2, z: 1 + Math.random() * 12, len: 0.4 + Math.random() * 0.8 }));
  const W = Math.max(vw, vh) * 0.5;   // an arch's half-width at depth 1

  const archPath = (s: number, x: number, y: number) => {
    const w = W * s, h = W * s * 1.15;
    ctx.beginPath();
    ctx.moveTo(x - w, y + h);
    ctx.lineTo(x - w, y);
    ctx.arc(x, y, w, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
  };

  const start = performance.now();
  let last = start, raf = 0, done = false;

  const frame = (now: number) => {
    const t = now - start, dt = Math.min(now - last, 50); last = now;
    const k = Math.min(t / BANG, 1);
    const speed = 0.004 + 0.03 * k * k;                       // the fall gathers pace
    // the far end drifts from the gate's heart to the centre of the screen
    const ox = cx + (vw / 2 - cx) * Math.min(t / OPEN, 1), oy = cy + (vh / 2 - cy) * Math.min(t / OPEN, 1);
    const spin = t * 0.00018;

    ctx.fillStyle = ground; ctx.globalAlpha = 0.5; ctx.fillRect(0, 0, vw, vh);   // leave short trails
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(ox, oy); ctx.rotate(spin); ctx.translate(-ox, -oy);
    for (const s of streaks) {
      s.z -= speed * dt * 1.4;
      if (s.z < 0.15) s.z += 12;
      const p1 = 1 / s.z, p2 = 1 / (s.z + s.len);
      const dx = Math.cos(s.a) * W * 1.6, dy = Math.sin(s.a) * W * 1.6;
      ctx.strokeStyle = ink; ctx.globalAlpha = Math.min(0.15 + p1 * 0.25, 0.7);
      ctx.lineWidth = Math.min(0.6 + p1 * 0.9, 3);
      ctx.beginPath(); ctx.moveTo(ox + dx * p2, oy + dy * p2); ctx.lineTo(ox + dx * p1, oy + dy * p1); ctx.stroke();
    }
    rings.sort((a, b) => b.z - a.z);
    for (const g of rings) {
      g.z -= speed * dt;
      if (g.z < 0.12) g.z += 12;
      const s = 1 / g.z;
      ctx.strokeStyle = g.hue === 1 ? ink : gilt;
      ctx.globalAlpha = Math.min(1, (12 - g.z) / 4) * Math.min(1, g.z * 2) * (g.hue === 2 ? 0.45 : 0.85);
      ctx.lineWidth = Math.min(1 + s * 2.2, 9);
      archPath(s, ox, oy - W * s * 0.35);
      ctx.stroke();
    }
    ctx.restore();
    // the far end: a small light that swells before the flash
    const glow = 6 + 60 * k * k;
    const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, glow * 3);
    grad.addColorStop(0, ink); grad.addColorStop(0.35, gilt); grad.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.25 + 0.6 * k; ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(ox, oy, glow * 3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    if (t >= BANG && !flash.classList.contains('on')) {
      flash.style.setProperty('--x', `${ox}px`); flash.style.setProperty('--y', `${oy}px`);
      flash.classList.add('on');
    }
    if (t >= TOTAL) { finish(); return; }
    raf = requestAnimationFrame(frame);
  };

  const skip = (e: Event) => { e.preventDefault(); e.stopPropagation(); finish(); };
  const finish = () => {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
    try { sessionStorage.setItem(KEY, tone); } catch {}
    flash.classList.add('on', 'full');
    go();
  };
  active = finish;

  ctx.fillStyle = ground; ctx.fillRect(0, 0, vw, vh);
  requestAnimationFrame(() => {
    root.classList.add('opening');
    raf = requestAnimationFrame(frame);
    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);
  });
}

/** Clear whatever a gate left on screen: a new page, or this one shown again from the browser's back cache. */
export function clearWarp() {
  active = null;
  document.querySelectorAll('.warp').forEach((n) => n.remove());
  document.querySelectorAll('.warp-from').forEach((n) => n.classList.remove('warp-from'));
}

/** On the page a gate led to: come out of the flash, with one ring rolling outward. */
export function arrive() {
  let tone: string | null = null;
  try { tone = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch {}
  if (!tone || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const land = document.createElement('div');
  land.className = 'warp-land';
  land.dataset.tone = tone;
  land.setAttribute('aria-hidden', 'true');
  land.innerHTML = '<span class="warp-land-flash"></span><span class="warp-land-ring"></span><span class="warp-land-ring warp-land-ring-2"></span>';
  document.body.append(land);
  setTimeout(() => land.remove(), 1300);
}

window.addEventListener('pageshow', (e) => { if (e.persisted) clearWarp(); });
