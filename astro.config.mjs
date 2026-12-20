import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Wrap every Markdown table so it can scroll sideways on a phone and carry the worked-table frame.
function rehypeWrapTables() {
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      walk(child);
      if (child.type === 'element' && child.tagName === 'table') {
        return { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [child] };
      }
      return child;
    });
  };
  return (tree) => walk(tree);
}

// Served by GitHub Pages at https://theqmlguy.github.io/ (the user site, so no base path)
export default defineConfig({
  site: 'https://theqmlguy.github.io',
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, rehypeWrapTables],
    // Code is coloured by the codex tokens (--astro-code-* in src/styles/global.css), so it follows the theme.
    shikiConfig: { theme: 'css-variables' },
  },
});
