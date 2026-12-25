// Analogy first. Each .seg holds an analogy (.s-short), its formal treatment (.s-long) and, optionally, a projection
// (.s-proj): the same idea applied to a field that seems unrelated. Click or tap the analogy for the formal text;
// right-click or long-press for the projection; click what is open to fold back to the analogy.
// Keyboard: Enter or Space for formal, E for the projection, Escape to fold back.
type View = 'short' | 'long' | 'proj';
const VIEWS: View[] = ['short', 'long', 'proj'];
const part = (seg: Element, v: View) => seg.querySelector<HTMLElement>(':scope > .s-' + v);
const show = (seg: Element, v: View) => {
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
