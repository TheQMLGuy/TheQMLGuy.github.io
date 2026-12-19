// The site may live under a base path (BASE_URL), so every internal link
// goes through here instead of starting with "/".
export const url = (path = '') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
