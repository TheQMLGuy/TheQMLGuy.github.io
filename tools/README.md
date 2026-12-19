# Debate page tools

The debates are written in Markdown under `artificial-intelligence-exploration/debates/`.
Debates from 009 on are built into pages with these scripts:

```bash
python3 tools/publish_debates.py .            # builds every debate 009+, updates the index, the Knowledge Base list and the README table
python3 tools/patch_pages.py public/knowledge-base/debates/*.html   # site navigation and the shared theme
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

Every block takes optional `title:` and `caption:` lines. Text under a visual is nested `- ` points, two spaces per level.
