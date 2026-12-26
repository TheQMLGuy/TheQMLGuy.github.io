<p align="center">
<a href="https://theqmlguy.github.io/">
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://theqmlguy.github.io/readme/banner-light.svg">
  <img src="https://theqmlguy.github.io/readme/banner-dark.svg" alt="What is real, what is possible, and what is being projected? Divyansh Tripathi." width="100%">
</picture>
</a>
</p>

My personal website, live at **https://theqmlguy.github.io/**, and the only repo behind it. It is meant to show how I think. Three lenses run through it: reality, possibility and projection. Every page asks what is real, what is possible, and what is being projected.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://theqmlguy.github.io/readme/stats-light.svg">
  <img src="https://theqmlguy.github.io/readme/stats-dark.svg" alt="What the site holds today" width="100%">
</picture>
</p>

> The pictures in this README are drawn by the site's own build ([`src/pages/readme/`](src/pages/readme/%5Bname%5D.svg.ts)) and served from the live site, so they change on every deploy: the counts, and the newest version of my model below. Nobody edits this file to keep them current. They follow your GitHub light or dark theme.

## The site at a glance

```mermaid
flowchart TD
  H["Home: one short passage<br/>tap a sentence, it opens into the essay"]
  H --> R["trace: The Model of Reality<br/>one version at a time"]
  H --> P["stretch: The Possibility Space<br/>novelty stretches, bad evidence shrinks"]
  H --> J["project: The Projection Hypothesis<br/>for a rule, the intention is the reality"]
  H --> T["read: Thoughts<br/>previous work, then my view"]
  H --> D["argue: AI Debates"]
  H --> C["ask: Catalogue"]
  H --> X["tinker: Tools and the Logic Lab"]
  R -. each version has .-> E["an essay of 900+ words"]
  T -. shape .-> F["what the previous work says,<br/>ideas from it, my thoughts"]
  classDef gate fill:#d8c546,stroke:#19050f,color:#19050f
  classDef dark fill:#270f1b,stroke:#c7b43f,color:#fce4cf
  classDef pearl fill:#fce4cf,stroke:#19050f,color:#19050f
  class R,P,J gate
  class T,X dark
  class D,C pearl
```

## My model of reality, as it stands today

<p align="center">
<a href="https://theqmlguy.github.io/model/">
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://theqmlguy.github.io/readme/model-light.svg">
  <img src="https://theqmlguy.github.io/readme/model-dark.svg" alt="My newest model of reality" width="100%">
</picture>
</a>
</p>

Every version stays on the site, each with its own essay. [Trace them all](https://theqmlguy.github.io/model/).

<details>
<summary><b>The seven ways in</b></summary>

- **trace**: **The Model of Reality**, my model of what lies under every subject, one dated version at a time, each with its own essay. The versions turn like pages, and every older version stays.
- **stretch**: **The Possibility Space**, the space of what I think is possible, drawn as a map: what stretches it (novelty), what shrinks it (bad evidence), and curiosity, the next step.
- **project**: **The Projection Hypothesis**, everything is a projection of reality. For a rule, the intention is the reality, so I ask whether the intention is right and whether the rule projects it.
- **read**: **Thoughts**, short notes from my phone, each branched out by Claude into Wikipedia, papers and my other notes, plus long thoughts where the earlier work speaks as characters before I give my view.
- **argue**: the **AI debates**, written debates on simple questions in AI.
- **ask**: the **Catalogue**, lists of what I know, each item in my own words.
- **tinker**: **Tools**, interactive machine learning, and the **Logic Lab**: Boolean to fuzzy to modal to quantum logic.

</details>

## How it is built

<details>
<summary><b>Run it</b></summary>

```bash
npm install
npm run dev
```

</details>

<details>
<summary><b>Model of Reality</b></summary>

- **Data:** `src/data/model.json`, one entry per version, newest first: title, date, summary, the diagram's nodes, edges and notes, and the evidence judgments.
- **Evidence rule:** every part needs a concrete example (the rock runs through all of them), and the build fails without one.
- **Essays:** each version has its own essay in `src/data/essays/<version>.md`, at least 900 words, or the build fails. The origin story is `src/data/origin.md`.
- **Pages:** `src/pages/model/index.astro` turns the versions like pages. `src/components/ModelDiagram.astro` draws a version as SVG, and `src/lib/model.ts` loads and checks them.
- **Home page:** shows the newest version's summary and diagram, so it updates by itself whenever a version is added.

</details>

<details>
<summary><b>The Possibility Space</b></summary>

`src/pages/possibility/index.astro`: the short version of the map, then curiosity, the next step, from `src/data/possibility/curiosity.md`. The full story of the map is the long thought `/thoughts/map-of-possibility/`.

</details>

<details>
<summary><b>Thoughts</b></summary>

Every short note is one JSON file in `src/data/thoughts/<slug>.json`: `id`, `slug`, `title`, `section`, `date`, `svg` (a summary picture, shown as an `<img>` data URI so nothing in it runs) and `blocks` (`role` `user` or `ai`, `text`, `sources`). The pages are `src/pages/thoughts/` and the loader is `src/lib/thoughts.ts`. My notes app, Think Notes, writes these files itself through the GitHub API when I press "Update to GitHub" on a note.

Every thought follows one shape: what the previous work says, told by its authors as characters, each first in their own notation and then in plain words; then the ideas from that work; then my thoughts. The earlier work for the short notes is in `src/data/thought-context/`. Long thoughts are `src/data/long/<slug>.json` with a page in `src/pages/thoughts/<slug>/`.

This repo merges earlier repos, `knowledge-base`, `artificial-intelligence-exploration`, `My-Experiments-with-Logic-gates` and this one, with all their commit history.

</details>

<details>
<summary><b>The AI debates</b></summary>

The debates live in `artificial-intelligence-exploration/` (sources, protocol and `STEERING.md`). Their published pages are in `public/debates/`, served as-is at `/debates/`, built by `tools/publish_debates.py` (see `tools/README.md`). The old `/knowledge-base/debates/` and `/artificial-intelligence-exploration/` addresses redirect there.

</details>

<details>
<summary><b>Catalogue</b></summary>

Every catalogue is one JSON file in `src/data/catalogues/<slug>.json` (`name`, `desc`, `items`: `text`, `note`, `links`), published from Think Notes with its Publish button. The app only publishes items I have explained in my own words. Pages: `src/pages/catalogue/`, loader: `src/lib/catalogues.ts`.

</details>

<details>
<summary><b>Ask the site (on-device GPT-2)</b></summary>

`/assistant/` answers questions about this site with GPT-2 running in the visitor's own browser (Transformers.js, WebGPU or WebAssembly), after checking the device can take it. It retrieves passages from the site (BM25), refuses when the site doesn't cover the question, fits the passages into GPT-2's 1,024 tokens, quotes the answering sentence with its source, and marks how much of GPT-2's own answer the passages support. `/assistant/how-it-works/` has the design notes and runs the eval on the visitor's device.

- Source: `public/assistant/` (`rag.js` retrieval and budgeting, `device.js`, `worker.js` the model, `evals.json` the eval set) and `tools/assistant/` (page templates).
- Build: `python3 tools/build_assistant.py .` writes the index (`site-index.json`) and the two pages; the deploy action runs it.
- Eval: `node tools/assistant_eval.mjs` (add `--sweep` for the refusal thresholds).

</details>

<details>
<summary><b>The Logic Lab (inside Tools)</b></summary>

Served as-is from `public/logic-lab/`: `logic-lab.html` (the ten experiments) and `studio.html` (every Boolean function, in every form). Its front door, `/logic-lab/`, is an Astro page, `src/pages/logic-lab/index.astro`. The old `/My-Experiments-with-Logic-gates/` addresses redirect there.

</details>

<details>
<summary><b>Design</b></summary>

The whole site uses the **TheQMLGuy design system**, a "royal codex".
- **Three inks only**:
  - Tyrian-black ground #19050F
  - nacre pearl for everything you read #FCE4CF
  - electrum gold for everything you can press #D8C546
- **Fonts**: Fraunces Codex for display and reading, Recursive for interface, numbers and code, Recursive Casual for margin notes.
- **Depth**: blocks are 3-D, with gilded extrusions you can press.
- **Doors**: the doors between worlds are arch portals. The three main gates (the Model of Reality, the Possibility Space, the Projection Hypothesis) are gilt. The four below pair up: Thoughts and Tools in the dark tone, AI Debates and Catalogue in pearl.
- **Two themes**: Codex (dark, the default) and Vellum (light), switched with the |0⟩/|1⟩ switch.
  - One setting covers the whole domain: `localStorage.theme` is `dark` or `light`.
  - The Astro pages, the Logic Lab and Tools all read the same key.
- **Layout**: the design system's own "Website" recipe, on every page.
  - A VerbNav on top: the |Q⟩ brand, one lowercase verb per world (trace, stretch, project, read, argue, ask, tinker), then the QubitSwitch.
  - One display line per page with a label above and a lede under it ("What is real, what is possible, and what is being projected?" on the home page).
  - Everything has the home page's shape: every Tile is a door, with the portal's arch, three rings in its crown and the gilded extrusion; the one in gilt is what is in progress now.
  - Every page's hero carries the door you came in through (`src/components/HeroDoor.astro`) with a handwritten note under it.
  - The long read sits on a solid sheet with the dot grid only at the page edge; asides are Callouts, tables use the WorkedTable frame.
  - The footer: the night seal, the signature, the verbs.
- **The plate layer** (the last part of `public/codex/site.css`, still three inks):
  - The home page opens on a stage: the Flammarion engraving edge to edge, with the question standing on it. The three words *real*, *possible* and *projected* are the three gates, so each one is a door.
  - The three main gates are a triptych: each has its old picture printed inside the arch, and the two outer ones are hinged toward the middle like the wings of an altarpiece.
  - Paper grain over the ground, a lamp-lift under the top of the page, the nav's lower edge filling in gold as the page is read, picture bands that slide as the page scrolls, and things rising into place as they scroll into view (only where the browser can tie motion to scroll; elsewhere they simply stand there).
- **Illusions** (`src/components/Illusion.astro`): four visual illusions are set into the pages as ornaments, each a small case of the site's question, what is on the page against what the eye reports. Press one and the trick is taken away, with a note on what is really drawn and a link to the earlier work.
  - Over "Three lenses": a Kanizsa triangle, three discs and a triangle that is not drawn.
  - Beside the home passage: a Necker cube, the box of "to think outside the box, I first build the box".
  - Over "The other doors": a scintillating grid.
  - At the foot of every page: a café wall.
- **Going through a gate** (`src/scripts/warp.ts`, `src/scripts/warp3d.ts`, `src/styles/warp.css`): the arch splits into two leaves that swing inward, the page itself is carried toward you until the doorway is the screen, the gate's own journey runs, and on the far side it draws back into the small door beside that page's title and shuts behind you. Coming back, it runs the other way and the leaves swing shut. Any other link turns the page through a rising arch (`src/styles/global.css`). Reduced motion skips all of it.
  - Kept light on phones: the doors and the camera's move are run by the browser's compositor, the scene is built only after the doors have started to open, one 3D renderer is shared by every journey, and the device is measured (`warp-tier`: 2 everything, 1 the 3D journeys at fewer pixels with no bloom, 0 the flat journeys). A phone or tablet starts at 1; a journey that runs slowly steps the device down for the rest of the visit. The timings are left as User Timing marks (`journey-prime`, `journey-build`, `journey-pace`) for the browser's Performance panel.
  - Motion that never stops or is tied to the scroll (the stage breathing, bands sliding, things rising into view, the arch page-turn) is for computers only (`hover: hover` and `pointer: fine`); phones and tablets get the still version.
- **Where things live**:
  - The design system's files: `public/codex/` (`codex.css`, `codex.js`, fonts, favicon).
  - The site layer shared by every page (VerbNav, hero, Tiles grid, footer): `public/codex/site.css`.
  - The site's bindings: `src/styles/tokens.css`.

The design-system source (tokens, components, logos, usage rules) lives in the TheQMLGuy design system artifact on claude.ai.

</details>

<details>
<summary><b>Map</b></summary>

| Piece | File |
|---|---|
| Home page | `src/pages/index.astro` |
| Gates and doors | `src/components/actions.ts` (the list), `src/components/Avatar.astro` (the two rows) |
| Model of Reality | `src/data/model.json`, `src/data/essays/`, `src/pages/model/`, `src/components/ModelDiagram.astro` |
| The Possibility Space | `src/pages/possibility/`, `src/data/possibility/` |
| Long thoughts | `src/data/long/*.json`, `src/pages/thoughts/<slug>/` |
| README's live pictures | `src/pages/readme/[name].svg.ts`, drawn with `src/lib/model-layout.ts` |
| VerbNav and footer | `src/components/SiteNav.astro`, `src/components/SiteFoot.astro` |
| Going through a gate | `src/scripts/portal.ts` (which doors), `src/scripts/warp.ts` + `src/styles/warp.css` (the doors, the journey, the way back), `src/scripts/warp3d.ts` (the journeys in real 3D) |
| Illusions | `src/components/Illusion.astro` |
| Design tokens | `public/codex/codex.css` (system), `src/styles/tokens.css` (site bindings) |
| AI debates (sources) | `artificial-intelligence-exploration/debates/*.md` |
| AI debates (pages) | `public/debates/*.html` (built by `tools/publish_debates.py`) |
| Thoughts | `src/data/thoughts/*.json`, `src/pages/thoughts/`, `src/lib/thoughts.ts` |

</details>
