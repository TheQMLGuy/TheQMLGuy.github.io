// Analogy first. Each .seg holds an analogy (.s-short), its formal treatment (.s-long) and, optionally, a projection
// (.s-proj): the same idea applied to a field that seems unrelated. Click or tap the analogy for the formal text;
// right-click or long-press for the projection; click what is open to fold back to the analogy.
// Keyboard: Enter or Space for formal, E for the projection, Escape to fold back.
type View = 'short' | 'long' | 'proj';
const VIEWS: View[] = ['short', 'long', 'proj'];
const part = (seg: Element, v: View) => seg.querySelector<HTMLElement>(':scope > .s-' + v);
const finish = (seg: Element, v: View) => {
  const target = part(seg, v);
  if (!target) return;
  for (const k of VIEWS) {
    const el = part(seg, k);
    if (el) el.hidden = k !== v;
  }
  part(seg, 'short')?.setAttribute('aria-expanded', String(v !== 'short'));
  target.setAttribute('tabindex', '0');
  target.focus({ preventScroll: true });
};

// The transition: the shown text is edited into the target text, one edit at a time, along the shortest path of
// insertions, deletions and substitutions (Levenshtein's edit distance). Long texts are edited in batches so every
// change takes about the same time; readers who ask for reduced motion get the change at once.
type Op = 0 | 1 | 2 | 3; // 0 keep, 1 substitute, 2 delete (from the source), 3 insert (from the target)
const editOps = (a: string, b: string): Op[] => {
  const n = a.length, m = b.length, w = m + 1;
  const d = new Uint32Array((n + 1) * w);
  for (let i = 0; i <= n; i++) d[i * w] = i;
  for (let j = 0; j <= m; j++) d[j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sub = d[(i - 1) * w + j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      const del = d[(i - 1) * w + j] + 1, ins = d[i * w + j - 1] + 1;
      d[i * w + j] = Math.min(sub, del, ins);
    }
  }
  const ops: Op[] = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i * w + j] === d[(i - 1) * w + j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.push(a[i - 1] === b[j - 1] ? 0 : 1); i--; j--; }
    else if (i > 0 && d[i * w + j] === d[(i - 1) * w + j] + 1) { ops.push(2); i--; }
    else { ops.push(3); j--; }
  }
  return ops.reverse();
};
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const busy = new WeakSet<Element>();
const show = (seg: Element, v: View) => {
  const target = part(seg, v);
  const from = VIEWS.map((k) => part(seg, k)).find((el) => el && !el.hidden) ?? null;
  if (!target || !from || from === target || busy.has(seg)) { finish(seg, v); return; }
  const a = (from.textContent ?? '').replace(/\s+/g, ' ').trim();
  const b = (target.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (still() || !a || !b || a.length * b.length > 4e6) { finish(seg, v); return; }
  const ops = editOps(a, b);
  const edits = ops.filter((o) => o !== 0).length;
  const FRAMES = Math.min(48, Math.max(12, edits)); // about 0.8 s at 60 frames a second, whatever the length
  const per = Math.max(1, Math.ceil(edits / FRAMES));
  // Hold the surrounding block at the taller of its two heights while the letters change, so nothing below it moves
  // on every frame. Moving the rest of the page each frame made the browser redraw the whole page sixty times a second.
  const box = (seg.closest('.passage') as HTMLElement | null) ?? (seg as HTMLElement);
  const hFrom = box.offsetHeight;
  from.hidden = true; target.hidden = false;
  const hTo = box.offsetHeight;
  target.hidden = true;
  box.style.minHeight = `${Math.max(hFrom, hTo)}px`;
  const anim = document.createElement(from.tagName === 'DIV' ? 'div' : 'span');
  anim.className = 's-anim';
  anim.setAttribute('aria-hidden', 'true');
  from.after(anim);
  busy.add(seg);
  let k = 0, done = 0;
  const out: string[] = [];
  let ia = 0;
  const step = () => {
    let budget = per;
    while (k < ops.length && budget > 0) {
      const o = ops[k++];
      if (o === 0) { out.push(a[ia++]); continue; }
      if (o === 1) { out.push(b[out.length]); ia++; }
      else if (o === 2) ia++;
      else { out.push(b[out.length]); }
      budget--; done++;
    }
    while (k < ops.length && ops[k] === 0) { out.push(a[ia++]); k++; }
    const head = out.join('');
    const tail = a.slice(ia);
    anim.textContent = head + tail;
    if (k < ops.length) requestAnimationFrame(step);
    else { anim.remove(); busy.delete(seg); finish(seg, v); box.style.minHeight = ''; }
  };
  requestAnimationFrame(step);
};
const segOf = (t: EventTarget | null) => {
  const el = (t as HTMLElement | null)?.closest?.('.s-short, .s-long, .s-proj') as HTMLElement | null;
  return el ? { el, seg: el.parentElement as HTMLElement } : null;
};
type Hit = { el: HTMLElement; seg: HTMLElement };
const flipProj = (hit: Hit) => show(hit.seg, hit.el.classList.contains('s-proj') ? 'short' : 'proj');
const flipLong = (hit: Hit) => show(hit.seg, hit.el.classList.contains('s-short') ? 'long' : 'short');

let pressedLong = false;
document.addEventListener('click', (e) => {
  if (pressedLong) { pressedLong = false; e.preventDefault(); return; }
  if ((e.target as HTMLElement).closest('a, button, input, summary')) return;
  const hit = segOf(e.target);
  if (hit) flipLong(hit);
});
document.addEventListener('contextmenu', (e) => {
  if ((e.target as HTMLElement).closest('a')) return;
  const hit = segOf(e.target);
  if (!hit || !part(hit.seg, 'proj')) return;
  e.preventDefault();
  flipProj(hit);
});
// Long press on touch screens, for browsers that do not fire contextmenu on a long press.
let timer = 0;
document.addEventListener('touchstart', (e) => {
  const hit = segOf(e.target);
  if (!hit || !part(hit.seg, 'proj') || (e.target as HTMLElement).closest('a')) return;
  timer = window.setTimeout(() => { pressedLong = true; flipProj(hit); }, 550);
}, { passive: true });
const cancel = () => window.clearTimeout(timer);
document.addEventListener('touchend', cancel, { passive: true });
document.addEventListener('touchmove', cancel, { passive: true });
document.addEventListener('touchcancel', cancel, { passive: true });
document.addEventListener('keydown', (e) => {
  const hit = segOf(e.target);
  if (!hit || hit.el !== e.target) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipLong(hit); }
  else if ((e.key === 'e' || e.key === 'E') && part(hit.seg, 'proj')) { e.preventDefault(); flipProj(hit); }
  else if (e.key === 'Escape') show(hit.seg, 'short');
});
