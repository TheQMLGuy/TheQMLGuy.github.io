# TheQMLGuy: a world, not a portfolio

My personal website, live at https://theqmlguy.github.io/, and the only repo behind it. Everything here is about AI. Home is an avatar you can interact with. Its actions open portals into four worlds:

- **read**: **Thoughts**, raw ideas about AI from my notes app, each branched out by Claude into Wikipedia, papers and my other notes.
- **argue**: the **AI debates**, a living archive of written debates on simple questions in AI.
- **ask**: the **Catalogue**, lists of what I know, each item in my own words: what an interviewer can ask me, and a reference for anyone.
- **tinker**: **Tools**, interactive machine learning, and the **Logic Lab**: Boolean to fuzzy to modal to quantum logic.

## Run it

```bash
npm install
npm run dev
```

## Thoughts

Every note is one JSON file in `src/data/thoughts/<slug>.json`: `id`, `slug`, `title`, `section`, `date`, `svg` (a summary picture, shown as an `<img>` data URI so nothing in it runs) and `blocks` (`role` `user` or `ai`, `text`, `sources`). The pages are `src/pages/thoughts/` and the loader is `src/lib/thoughts.ts`. My notes app, Think Notes, writes these files itself through the GitHub API when I press "Update to GitHub" on a note.

This repo merges earlier repos, `knowledge-base`, `artificial-intelligence-exploration`, `My-Experiments-with-Logic-gates` and this one, with all their commit history.

## The AI debates

The debates live in `artificial-intelligence-exploration/` (sources, protocol and `STEERING.md`). Their published pages are in `public/debates/`, served as-is at `/debates/`, built by `tools/publish_debates.py` (see `tools/README.md`). The old `/knowledge-base/debates/` and `/artificial-intelligence-exploration/` addresses redirect there.

## Catalogue

Every catalogue is one JSON file in `src/data/catalogues/<slug>.json` (`name`, `desc`, `items`: `text`, `note`, `links`), published from Think Notes with its Publish button. The app only publishes items I have explained in my own words. Pages: `src/pages/catalogue/`, loader: `src/lib/catalogues.ts`.

## Ask the site (on-device GPT-2)

`/assistant/` answers questions about this site with GPT-2 running in the visitor's own browser (Transformers.js, WebGPU or WebAssembly), after checking the device can take it. It retrieves passages from the site (BM25), refuses when the site doesn't cover the question, fits the passages into GPT-2's 1,024 tokens, quotes the answering sentence with its source, and marks how much of GPT-2's own answer the passages support. `/assistant/how-it-works/` has the design notes and runs the eval on the visitor's device.

- Source: `public/assistant/` (`rag.js` retrieval and budgeting, `device.js`, `worker.js` the model, `evals.json` the eval set) and `tools/assistant/` (page templates).
- Build: `python3 tools/build_assistant.py .` writes the index (`site-index.json`) and the two pages; the deploy action runs it.
- Eval: `node tools/assistant_eval.mjs` (add `--sweep` for the refusal thresholds).

## The Logic Lab (inside Tools)

Served as-is from `public/logic-lab/`: `logic-lab.html` (the ten experiments) and `studio.html` (every Boolean function, in every form). Its front door, `/logic-lab/`, is an Astro page, `src/pages/logic-lab/index.astro`. The old `/My-Experiments-with-Logic-gates/` addresses redirect there.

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
  - The Astro pages, the Logic Lab and Tools all read the same key.
- **Layout**: the design system's own "Website" recipe, on every page.
  - A VerbNav on top: the |Q⟩ brand, one lowercase verb per world (read, argue, ask, tinker), then the QubitSwitch.
  - One display line per page with a label above and a lede under it ("Think in worlds." on the home page).
  - Everything has the home page's shape: every Tile is a door, with the portal's arch, three rings in its crown and the gilded extrusion; the one in gilt is what is in progress now.
  - Every page's hero carries the door you came in through (`src/components/HeroDoor.astro`) with a handwritten note under it.
  - The long read sits on a solid sheet with the dot grid only at the page edge; asides are Callouts, tables use the WorkedTable frame.
  - The footer: the night seal, the signature, the verbs.
- **Where things live**:
  - The design system's files: `public/codex/` (`codex.css`, `codex.js`, fonts, favicon).
  - The site layer shared by every page (VerbNav, hero, Tiles grid, footer): `public/codex/site.css`.
  - The site's bindings: `src/styles/tokens.css`.

The design-system source (tokens, components, logos, usage rules) lives in the TheQMLGuy design system artifact on claude.ai.

## Map

| Piece | File |
|---|---|
| Avatar's actions | `src/components/actions.ts` |
| Avatar | `src/components/Avatar.astro` |
| VerbNav and footer | `src/components/SiteNav.astro`, `src/components/SiteFoot.astro` |
| Portal effect | `src/scripts/portal.ts` + `.portal` in `src/styles/global.css` |
| Design tokens | `public/codex/codex.css` (system), `src/styles/tokens.css` (site bindings) |
| AI debates (sources) | `artificial-intelligence-exploration/debates/*.md` |
| AI debates (pages) | `public/debates/*.html` (built by `tools/publish_debates.py`) |
| Thoughts | `src/data/thoughts/*.json`, `src/pages/thoughts/`, `src/lib/thoughts.ts` |
