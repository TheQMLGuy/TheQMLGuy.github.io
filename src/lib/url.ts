// The site lives under a base path on GitHub Pages (/knowledge-base/),
// so every internal link goes through here instead of starting with "/".
export const url = (path = '') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
