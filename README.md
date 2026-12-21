# TheQMLGuy: a world, not a portfolio

My personal website, live at https://theqmlguy.github.io/, and the only repo behind it. Everything here is about AI. Home is an avatar you can interact with. Its actions open portals into four worlds:

- **read**: the **Knowledge Base**, how I think about AI: mental models, My Learnings, Interview Prep.
- **argue**: the **AI debates**, a living archive of written debates on simple questions in AI.
- **play**: the **Logic Lab**, where reasoning starts: Boolean to fuzzy to modal to quantum logic.
- **tinker**: **Tools**, interactive machine learning.

## Run it

```bash
npm install
npm run dev
```

## Write in the Knowledge Base

Add a Markdown file to `src/content/kb/`. See `src/content/kb/_HOW-TO-WRITE.md` for the frontmatter.

## The AI debates

The debates live in `artificial-intelligence-exploration/` (sources, protocol and `STEERING.md`). Their published pages are in `public/knowledge-base/debates/`, served as-is at `/knowledge-base/debates/`, and listed on the Knowledge Base page from `src/data/debates.json`. The old `/artificial-intelligence-exploration/` addresses redirect there.

This repo merges four earlier repos, `knowledge-base`, `artificial-intelligence-exploration`, `My-Experiments-with-Logic-gates` and this one, with all their commit history.

## The Logic Lab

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
  - The Astro pages, the debates, the Logic Lab and Tools all read the same key.
- **Layout**: the design system's own "Website" recipe, on every page.
  - A VerbNav on top: the |Q⟩ brand, one lowercase verb per world (read, argue, play, tinker), then the QubitSwitch.
  - One display line per page with a label above and a lede under it ("Think in worlds." on the home page).
  - Everything has the home page's shape: every Tile is a door, with the portal's arch, three rings in its crown and the gilded extrusion; the one in gilt is what is in progress now.
  - Every page's hero carries the door you came in through (`src/components/HeroDoor.astro`, `hero_door` in `tools/codex_parts.py`) with a handwritten note under it.
  - The long read sits on a solid sheet with the dot grid only at the page edge; asides are Callouts, tables use the WorkedTable frame.
  - Debates: speech cards and visuals as raised blocks, tangents and cross-debate notes as Callouts, open forks and the rabbit hole as Tiles, states as StateBadges, tags as kets.
  - The footer: the night seal, the signature, the verbs.
- **Where things live**:
  - The design system's files: `public/codex/` (`codex.css`, `codex.js`, fonts, favicon).
  - The site layer shared by every page (VerbNav, hero, Tiles grid, footer): `public/codex/site.css`.
  - The site's bindings: `src/styles/tokens.css`.
  - The debate pages' layer: `public/codex/debates.css`.
  - The debate generator's shared pieces: `tools/codex_parts.py`.

The design-system source (tokens, components, logos, usage rules) lives in the TheQMLGuy design system artifact on claude.ai.

## Map

| Piece | File |
|---|---|
| Avatar's actions | `src/components/actions.ts` |
| Avatar | `src/components/Avatar.astro` |
| VerbNav and footer | `src/components/SiteNav.astro`, `src/components/SiteFoot.astro` (debates: `tools/codex_parts.py`) |
| Portal effect | `src/scripts/portal.ts` + `.portal` in `src/styles/global.css` |
| Design tokens | `public/codex/codex.css` (system), `src/styles/tokens.css` (site bindings) |
| Knowledge Base entries | `src/content/kb/*.md` |
| AI debates (sources) | `artificial-intelligence-exploration/debates/*.md` |
| AI debates (pages) | `public/knowledge-base/debates/*.html` |
| AI debates (list on the Knowledge Base page) | `src/data/debates.json` |

## My Learnings

What I learn, ask and notice, day by day, at `/knowledge-base/my-learnings/`. Every entry is one object in `src/data/learnings.json`: `date`, `type` (`learning`, `question` or `observation`), `title`, and any of `points`, `math` (KaTeX), `code` (Python) or `answer`. Append a new object and it shows up.
