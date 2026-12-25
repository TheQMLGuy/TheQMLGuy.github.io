// Analogy first: each .seg holds an analogy (.s-short) and its formal treatment (.s-long). Tapping the analogy opens
// the formal text in its place; tapping the formal text (anywhere but a link) folds it back. Keyboard: Enter or Space.
const toggle = (seg: Element, open: boolean) => {
  const short = seg.querySelector<HTMLElement>(':scope > .s-short');
  const long = seg.querySelector<HTMLElement>(':scope > .s-long');
  if (!short || !long) return;
  short.hidden = open;
  long.hidden = !open;
  short.setAttribute('aria-expanded', String(open));
  (open ? long : short).setAttribute('tabindex', '0');
  (open ? long : short).focus({ preventScroll: true });
};
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('a, button, input, summary')) return;
  const short = t.closest('.s-short');
  const long = t.closest('.s-long');
  if (short) toggle(short.parentElement!, true);
  else if (long) toggle(long.parentElement!, false);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target as HTMLElement;
  if (t.classList.contains('s-short')) { e.preventDefault(); toggle(t.parentElement!, true); }
  else if (t.classList.contains('s-long')) { e.preventDefault(); toggle(t.parentElement!, false); }
});
