# Debate page tools

The debates are written in Markdown under `artificial-intelligence-exploration/debates/`.
Every debate is built into a page with these scripts:

```bash
python3 tools/publish_debates.py .            # builds every debate, rebuilds the debates index, updates the Knowledge Base list and the README table
```

## Visual blocks

Each section leads with a visual. Write a block between `::: name` and `:::`:

| Block | What it draws | Line format |
|---|---|---|
| `flow` | boxes joined by arrows | `A -> B :: note -> *highlighted* -> D` |
| `lanes` | labelled bands | `Name | chip, chip || note` |
| `matrix` | fit table with dots | header row, then `Need | 3! | 2 ~ note | 0` (3 = best fit, ! = winner, 0 = no) |
| `bars` | horizontal bar chart | `Label | value | shown text | sub-label` (`*` before the label for the second colour) |
| `stats` | big numbers | `98.7% | what it means` |
| `versus` | two columns of pros and cons | `@ Side name`, then `+ point` or `- point` |
| `timeline` | dated events | `Nov 2024 | event` |
| `decide` | a decision tree | first line the question, then indented `- answer -> result` |
| `spectrum` | items placed on an axis | `ends: left | right`, then `Item | 0-100` |
| `argue` | one camp's speech card | `side: left/right/mid`, `camp:`, `claim:`, optional `target:`, then `+ point` lines |
| `round` | a round divider | one line of text |

Every block takes optional `title:` and `caption:` lines. Text under a visual is nested `- ` points, two spaces per level.

The pages use the TheQMLGuy design system's own layout, the same as the rest of the site:
- `page-head.html` loads `/codex/codex.css` (tokens, fonts, components), `/codex/site.css` (VerbNav, hero, Tiles grid, footer) and `/codex/codex.js` (theme).
- `build_debate.py` adds the visual blocks' styles from `visuals.py`, then `/codex/debates.css` (the reading column, tables, forks).
- `codex_parts.py` prints the VerbNav, the footer, glyphs, StateBadges and kets; `ds_icons.py` holds the design system's icon paths.
- Parts map to components: tangents and cross-debate notes are Callouts, open forks and the rabbit hole are Tiles, the index is a grid of Tiles, evidence tables use the WorkedTable frame.
