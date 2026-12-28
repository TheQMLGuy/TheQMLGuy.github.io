# artificial intelligence exploration

A living archive of written debates on artificial intelligence. An AI assistant does the writing. I pick the questions, set the scope and decide what stands.

## How a debate works

Each debate is one Markdown file in `debates/`. It opens by stating the question exactly, and fixes the question first when the way it was asked hides a category error. The camps then argue over four rounds: opening statements, attacks, rebuttals, and the arguments that blur the camps together. Each camp makes its strongest case in its own terms, and every claim is tied to a named source.

A scoreboard shows where each camp's argument holds. The debate ends with the questions that are still open and a set of open forks: decisions with real trade-offs that have not been made yet. Sources and a reading list grouped by camp close every file.

Every debate carries a status line and a draft number, and stays a draft until I mark it settled. Decisions about the project as a whole are logged in `STEERING.md`.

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

## Files

`debates/` holds the source text of every debate. `tools/publish_debates.py` at the site root builds them into `public/debates/`, an index page plus one page per debate, served at theqmlguy.github.io/debates/. `STEERING.md` is the decision log: what has been decided and what is still open.
