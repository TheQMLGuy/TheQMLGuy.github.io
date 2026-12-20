// Codex (dark, default) or Vellum (light), stored as localStorage "theme" = dark | light, the same
// setting every page on theqmlguy.github.io reads. Applied before paint by the inline script in
// Base.astro, and again after every client-side navigation.
export type Mode = 'dark' | 'light';

export function stored(): Mode {
  try { return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
}

export function apply(mode: Mode = stored()) {
  document.documentElement.setAttribute('data-theme', mode);
  document.querySelectorAll<HTMLElement>('[data-codex-toggle]').forEach((b) => {
    b.setAttribute('aria-checked', String(mode === 'light'));
    b.closest('.q-qubit')?.classList.toggle('is-on', mode === 'light');
  });
}

export function wireTheme() {
  apply();
  document.querySelectorAll<HTMLElement>('[data-codex-toggle]').forEach((b) => {
    b.addEventListener('click', () => {
      const next: Mode = stored() === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('theme', next); } catch { /* private mode: the switch still works for this page */ }
      apply(next);
    });
  });
}
