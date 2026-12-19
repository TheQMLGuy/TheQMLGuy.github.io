---
title: The personal compiler
summary: A language with no syntax, only logic. Tagged lines that compile to working Python.
date: 2026-11-29
tags: [mental-model, compiler, ai]
---

**Version 0.4.** This page is the source of truth. The compiler only does what is written here.
When my thinking changes, I change this page, not the compiler.

In the examples, the boxes on the left are the line's tags. They are **not** something I type
in the line. They are attached to the line, like labels on a jar.

## The idea

I write in the shapes I naturally think in. A compiler, itself built from this page, turns each
line into a Python file that does the work. For example, one line sends a message to ChatGPT
through its API and keeps the reply.

## The rules

### Rule 1: One line is one thought
Each line I write is one complete instruction.

### Rule 2: Every line has at least one tag (the only required piece)
A tag is a property of the line, not part of its words.
It says what world the line belongs to, and decides which vocabulary and
which defaults apply to the words in it.
The words can be left out entirely. The tag can't.

    [ai] │                                   → message chatgpt "hello how are you"

### Rule 3: A line can carry several tags, and a tag can cover several lines
Each tag on a line brings its own vocabulary and its own defaults.
Tagging a stretch of lines at once is the same as tagging each of those lines.

    [ai][table] │                          → message chatgpt "hello how are you",
                                              then keep the reply in a pandas table

### Rule 4: Tags combine. What one tag makes, the next one takes
Some tags **make** something (ai makes a reply).
Some tags **keep** or **shape** something (table keeps what it is given).
On a line with both, the result of the maker flows into the keeper.
The compiler joins them by what they make and take, not by the order I attached them.

### Rule 5: Logic, not syntax
Order does not matter. The compiler finds each piece by **what it is**, not **where it sits**.
These are all the same instruction:

    [ai] │ message chatgpt "how are you"
    [ai] │ chatgpt "how are you" message
    [ai] │ message to chatgpt: "how are you"

### Rule 6: Text lives inside double quotes
Whatever is inside `"..."` is taken exactly as written, never interpreted.
So known words inside quotes are safe:

    [ai] │ message chatgpt "summarize this message"     → text = summarize this message

### Rule 7: Every other word is looked up in the line's tags' vocabularies
A word outside quotes is either:

- something listed in the vocabulary of one of the line's tags
- a filler word I ignore (like `to`, `:`) so I can write naturally

### Rule 8: Missing pieces fall back to the tags' defaults
Defaults exist so I can say more with fewer words.

    [ai] │ "what is a compiler"              → message chatgpt "what is a compiler"

### Rule 9: Two models: the message goes to both
Every model on the line gets the same text.

    [ai] │ chatgpt claude "how are you"      → chatgpt answers, claude answers

### Rule 10: Two quoted texts are answered one by one, in order
The AI answers the first text, then the second, as one conversation
(so the second can build on the first answer).

    [ai] │ "what is a compiler" "now explain it to a 5 year old"

Rules 9 and 10 combine: each model gets every text, in order.

## Tags

### ai: makes a reply
Talking to AI models.

| | |
|---|---|
| **action types** | `message`: send the text to the model and get the reply |
| **models** | `chatgpt`: OpenAI |
| **defaults** | action type `message`, model `chatgpt`, text `"hello how are you"` |
| **makes** | the reply, plus which model said it and to which text |

### table: keeps things
Keeping results in a pandas table.

| | |
|---|---|
| **defaults** | columns `model \| text \| reply`, one row per answer |
| **where** | one shared `table.csv`. Every run adds rows, nothing is overwritten |
| **takes** | whatever the other tags on the line make |

    [ai][table] │ chatgpt claude "what is a compiler"

| model | text | reply |
|---|---|---|
| chatgpt | what is a compiler | … |
| claude | what is a compiler | … |

### Filler words (ignored under every tag)
`to`, `:`

## Where I write
I write in my Margin editor. Each block is one line of thought, and its tags are
properties of the block. Margin hands the compiler (tags, words) pairs.

## Decisions, and how I got to them

| # | Decision | Instead of |
|---|---|---|
| 1 | The language is free of syntax: pieces are found by what they are | fixed patterns like `action_type to model: action` |
| 2 | Free text goes inside double quotes | guessing which words are the text |
| 3 | Missing pieces use defaults | errors for missing pieces |
| 4 | Two models: both answer. Two texts: answered in order | errors |
| 5 | The required piece is a **tag** (context), not the text | requiring text on every line |
| 6 | The tag is a property of the line, not a word in it | typing `ai` or `#ai` inside the line |
| 7 | I write in Margin | a plain text file |
| 8 | Many tags per line, tags span lines, tags combine by make/take | one tag per line |
| 9 | table defaults to `model, text, reply`, saved to one shared file | screen only, or one file per page |

## Not decided yet

- How Margin saves a block's tags inside the `.md` file so they survive reopening
- If two tags on one line both know the same word, which one it belongs to
- Two models: side by side (at the same time), or one after the other?
- Two texts: one conversation (my current reading), or each a fresh question?
