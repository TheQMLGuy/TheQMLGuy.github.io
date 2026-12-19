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

The whole site uses the editorial look of the AI debates: paper and ink colours, Fraunces, Newsreader and IBM Plex Mono, with a light and dark theme. The tokens are in `src/styles/tokens.css`.

Earlier note: the look was a deliberate placeholder. `DESIGN_PROMPT.md` is the brief for an evolutionary design exploration (5 rounds, 20 finalists). The chosen option's tokens replace `src/styles/tokens.css`, its avatar replaces `src/components/Avatar.astro`, and its portal replaces `src/scripts/portal.ts`.

## Map

| Piece | File |
|---|---|
| Avatar's actions | `src/components/actions.ts` |
| Avatar | `src/components/Avatar.astro` |
| Portal effect | `src/scripts/portal.ts` + `.portal` in `src/styles/global.css` |
| Design tokens | `src/styles/tokens.css` |
| Knowledge Base entries | `src/content/kb/*.md` |
| AI debates (sources) | `artificial-intelligence-exploration/debates/*.md` |
| AI debates (pages) | `public/knowledge-base/debates/*.html` |
| AI debates (list on the Knowledge Base page) | `src/data/debates.json` |
