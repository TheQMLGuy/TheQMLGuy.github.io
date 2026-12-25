import { navigate } from 'astro:transitions/client';
import { warp } from './warp';

/**
 * Any element with data-portal="/some/path" is a door.
 * The overlay takes the shape of the arch that was clicked (or a small arch at the click
 * point), fills with that portal's colour, then grows until the whole screen is inside the
 * arch. Then we go through: client-side for pages of this site, a normal load for the
 * plain pages (the debates, the other sites on theqmlguy.github.io). The View Transition settles the arrival.
 */
export function wirePortals() {
  const overlay = document.getElementById('portal');
  if (!overlay) return;
  overlay.classList.remove('opening', 'armed');

  document.querySelectorAll<HTMLElement>('[data-portal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let new-tab clicks through
      e.preventDefault();
      const href = el.dataset.portal!;
      const go = () => (el.hasAttribute('data-external') ? (window.location.href = href) : navigate(href));
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return; }
      if (el.classList.contains('q-portal') || el.dataset.verb) { warp(el, go); return; } // the gates, and the words that name them: each its own journey
      if (el.classList.contains('q-nav-brand')) { el.dataset.verb = 'home'; warp(el, go); return; } // TheQMLGuy: a qubit, measured

      const archEl = el.querySelector<HTMLElement>('.q-portal-arch');
      const vw = window.innerWidth, vh = window.innerHeight;
      let r: DOMRect;
      if (archEl) r = archEl.getBoundingClientRect();
      else r = new DOMRect(e.clientX - 18, e.clientY - 26, 36, 48);
      overlay.dataset.tone = el.dataset.tone ?? 'gilt';
      const set = (k: string, v: number) => overlay.style.setProperty(k, `${v}px`);
      set('--t', r.top); set('--r', vw - r.right); set('--b', vh - r.bottom); set('--l', r.left); set('--rad', r.width / 2);
      overlay.classList.add('armed');
      requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('opening')));
      let gone = false;
      const once = () => { if (!gone) { gone = true; go(); } };
      overlay.addEventListener('transitionend', once, { once: true });
      setTimeout(once, 900); // in case transitionend never fires
    });
  });
}
