# TheQMLGuy: a world, not a portfolio

My personal website, live at https://theqmlguy.github.io/. Home is an avatar you can interact with. Its actions open portals into the rest of the site. The first one leads to the **Knowledge Base**: everything I write, by hand. The Knowledge Base also holds the **AI debates** (artificial intelligence exploration), a living archive of written debates on AI.

## Run it

```bash
npm install
npm run dev
```

## Write in the Knowledge Base

Add a Markdown file to `src/content/kb/`. See `src/content/kb/_HOW-TO-WRITE.md` for the frontmatter.

## The AI debates

The debates live in `artificial-intelligence-exploration/` (sources, protocol and `STEERING.md`). Their published pages are in `public/knowledge-base/debates/`, served as-is at `/knowledge-base/debates/`, and listed on the Knowledge Base page from `src/data/debates.json`. The old `/artificial-intelligence-exploration/` addresses redirect there.

This repo merges three earlier repos, `knowledge-base`, `artificial-intelligence-exploration` and this one, with all their commit history.

## Design

The whole site uses the **TheQMLGuy design system**, a "royal codex".
- **Three inks only**:
  - Tyrian-black ground #19050F
  - nacre pearl for everything you read #FCE4CF
  - electrum gold for everything you can press #D8C546
- **Fonts**: Fraunces Codex for display and reading, Recursive for interface, numbers and code, Recursive Casual for margin notes.
- **Depth**: blocks are 3-D, with gilded extrusions you can press.
- **Doors**: the doors between worlds are arch portals.
- **Two themes**: Codex (dark, the default) and Vellum (light), switched with the |0⟩/|1⟩ switch.
  - One setting covers the whole domain: `localStorage.theme` is `dark` or `light`.
  - The Astro pages, the debates and the project sites (Logic Lab, Notebook, Tools, CodeForces IDE) all read the same key.
- **Layout**: the editorial layout of the debates is kept. That means the masthead, hero, entry lists and the debate generator.
- **Where things live**:
  - The design system's files: `public/codex/` (`codex.css`, `codex.js`, fonts, favicon).
  - The site's bindings: `src/styles/tokens.css`.
  - The debate pages' layer: `public/codex/debates.css`.
  - The debate generator's shared pieces: `tools/codex_parts.py`.

The design-system source (tokens, components, logos, usage rules) lives in the TheQMLGuy design system artifact on claude.ai.

## Map

| Piece | File |
|---|---|
| Avatar's actions | `src/components/actions.ts` |
| Avatar | `src/components/Avatar.astro` |
| Portal effect | `src/scripts/portal.ts` + `.portal` in `src/styles/global.css` |
| Design tokens | `public/codex/codex.css` (system), `src/styles/tokens.css` (site bindings) |
| Knowledge Base entries | `src/content/kb/*.md` |
| AI debates (sources) | `artificial-intelligence-exploration/debates/*.md` |
| AI debates (pages) | `public/knowledge-base/debates/*.html` |
| AI debates (list on the Knowledge Base page) | `src/data/debates.json` |
