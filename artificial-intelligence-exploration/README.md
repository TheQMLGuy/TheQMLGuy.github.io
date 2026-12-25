# artificial intelligence exploration

A living archive of written debates on artificial intelligence. The writing is done by an
AI assistant; the direction, scope, and verdicts are set by the human editor.

## How this works

This repo is a *written-artifact* project, not a code project. Each debate is a
document that:

1. **Frames the question precisely** — including fixing the question when the way
   it is posed hides a category error.
2. **Gives the strongest case for each side**, in that side's own terms.
3. **Reports what the evidence actually shows**, including the skeptical reading
   that argues the debate is measured on a flawed benchmark.
4. **Ends with Open Forks** — the concrete decisions the editor makes next.

The AI drafts. The editor decides. Nothing in here is treated as *settled* until
the editor says so; every artifact carries a status line and a draft number.

## The protocol

- **One debate per file** under `debates/`, numbered in order.
- **Draft, not decree.** Every artifact is a draft until the editor marks it
  otherwise. Claims are attributed to their sources, not asserted as fact.
- **Forks over guesses.** Where a decision has real trade-offs, the artifact
  surfaces it as an Open Fork rather than silently picking a direction.
- **The editor can overrule anything** — scope, framing, evidence standard,
  whether we run experiments, and the final verdict.
- **Decisions are logged** in `STEERING.md` so the direction of the project is
  auditable.

## Index

| # | Debate | Status |
|---|--------|--------|
| 001 | Attention-augmented RNNs vs LSTMs for time series | open — draft 0.4 |
| 002 | Why not x², eˣ or log x as activations? | open — draft 0.6 |
| 003 | Can a CNN do time series? | open — draft 0.3 |
| 004 | Where does LLM inference speed come from? | open — draft 0.3 |
| 005 | Deep belief networks: breakthrough or scaffolding? | open — draft 0.2 |
| 006 | How should a machine store a 3D scene? | open — draft 0.2 |
| 007 | Static vs contextual embeddings | open — draft 0.2 |
| 008 | What is deep learning? | open — draft 0.2 |
| 009 | Fine-tuning vs RAG vs MCP | open — draft 0.3 |
| 010 | Open vs closed weights | open — draft 0.1 |
| 011 | Bigger model or longer thinking? | open — draft 0.1 |
| 012 | Transformers vs state-space models | open — draft 0.1 |
| 013 | Does every token need every parameter? Dense vs mixture of experts | open — draft 0.1 |
| 014 | Why did decoder-only beat BERT? | open — draft 0.1 |
| 015 | Diffusion vs autoregressive | open — draft 0.1 |
| 016 | Fine-tuning on examples vs reinforcement learning | open — draft 0.1 |
| 017 | Can a model learn from its own outputs? Synthetic vs real data | open — draft 0.1 |
| 018 | A big model at 4 bits or a small model at full size? | open — draft 0.1 |
| 019 | Agents vs fixed workflows | open — draft 0.1 |
| 020 | Doesn't tanh already do batch norm's job? | open — draft 0.1 |
| 021 | Can everyday language be a programming language? | open — draft 0.1 |

## Files

- `debates/` — the artifacts themselves (the source text).
- `public/artificial-intelligence-exploration/` (at the site root) — the published pages: an index page and one page per debate, served at theqmlguy.github.io/artificial-intelligence-exploration/.
- `STEERING.md` — the decision log; what the editor has decided and what is still open.
