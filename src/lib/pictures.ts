// The old pictures come in three widths (see tools/shrink-images.mjs): name-480.jpg, name-960.jpg and name.jpg at 1600.
// Give an <img> all three and the browser takes the smallest that is sharp on that screen.
export const srcsetFor = (src: string) =>
  /\.jpg$/.test(src) ? `${src.replace(/\.jpg$/, '-480.jpg')} 480w, ${src.replace(/\.jpg$/, '-960.jpg')} 960w, ${src} 1600w` : undefined;
