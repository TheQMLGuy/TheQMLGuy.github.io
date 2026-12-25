# Debate 021 — Can everyday language be a programming language?

**Status:** open — draft 0.1
**Opened:** 2026-12-25
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Language models now turn plain English into working code. One side says this is where programming was always heading. The other says the strictness of a formal notation is the whole point, and everyday language gives it away.
**Category:** Programming and language
**Framing as asked:** Can natural language be turned into code, and does everyday language belong at the top of a programming stack? Raised while telling the origin story of the Model of Reality.

---

## 0. The motion: can everyday language take the place of a formal programming notation?

::: lanes
title: The three camps
The Formalists | Dijkstra, Iverson, Backus || A strict notation filters out nonsense. Everyday language makes nonsense easy to say.
The Natural-Language Programmers | FLOW-MATIC, COBOL, code-writing language models || Let people say what they want in words they already have, and let the machine do the translating.
The Theory Builders | Naur, Knuth || Code was never the real product. The understanding behind it is, and words and code must carry it together.
caption: The first two camps argue about the surface people type. The third says both miss where the meaning lives.
:::

- **What is being asked**
  - Not whether a machine can follow simple English commands; it has done that since the 1950s
  - Whether everyday language can be the main notation people program in, the way Python or C is today
- **Why now**
  - Language models trained on code solve many programming tasks from a plain-English description

## 1. The weapons each camp brings

::: flow
title: The Formalists' chain
Everyday words -> many readings :: ambiguity -> the machine must guess -> *errors no one can see*
:::

::: flow
title: The Natural-Language Programmers' chain
What I want, in my words -> the model writes code -> run it and check -> *fix by saying more*
:::

::: flow
title: The Theory Builders' chain
The world -> the programmer's theory of it -> code as one trace of that theory -> *lose the theory, lose the program*
:::

## 2. Round 1: opening statements

::: argue
side: left
camp: The Formalists
claim: Everyday language is the wrong tool. Its looseness is exactly what programming has to remove.
+ Edsger Dijkstra, in EWD 667, argues that programming in natural language would make the machine far more complex and the human's work no easier
+ He holds that a formal notation's strict rules are its value: they stop us from writing things that make no sense
+ Kenneth Iverson (1980) argues that a good notation is a tool of thought: it lets you see and say what would be clumsy in words
+ John Backus (1978) argues for building programs by combining functions with an algebra you can reason about, the opposite of loose description
:::

::: argue
side: right
camp: The Natural-Language Programmers
claim: Programming has been moving toward everyday words for seventy years, and the machines have finally caught up.
+ Grace Hopper's FLOW-MATIC brought English command words into programming in the 1950s
+ COBOL, specified in 1960 by a CODASYL committee including Jean Sammet, was designed to be English-like, so that non-specialists could read it
+ Mark Chen and colleagues (2021) report that Codex, a language model trained on code, solved 28.8 percent of their HumanEval problems from a description, and 70.2 percent when allowed 100 tries per problem
+ A description in words, checked by running the result, gives a way to program for people who never learned a formal notation
:::

::: argue
side: mid
camp: The Theory Builders
claim: Both of you are arguing about the surface. The program lives in the head.
+ Peter Naur (1985) argues that programming is theory building: the real product is the programmers' understanding of how the code maps onto the world
+ When that understanding is lost, Naur argues, the code becomes hard to change, however well it is written
+ Donald Knuth (1984) proposed literate programming: write programs as explanations for people, with the code woven into the prose
+ So the question is not words or symbols, but whether the theory survives the translation
:::

## 3. Round 2: the attacks

::: round
The Formalists attack the Natural-Language Programmers
:::

::: argue
side: left
camp: The Formalists
target: The Natural-Language Programmers
claim: A model that writes code from your words has only moved the formal notation out of sight.
+ The code the model writes is still formal; someone still has to read it when it is wrong
+ A description that fits many programs leaves the model to choose, and the choice is invisible
+ COBOL's English-like style did not remove the need for trained programmers, and critics called it verbose
:::

::: round
The Natural-Language Programmers answer
:::

::: argue
side: right
camp: The Natural-Language Programmers
target: The Formalists
claim: Ambiguity is not fatal if you can run the result and say more.
+ People already program by conversation: describe, run, look, correct
+ The 70.2 percent with 100 tries shows that many tries plus a check can stand in for a perfect first description
+ Formal notations were a workaround for machines that could not understand people
:::

::: round
The Theory Builders speak to both
:::

::: argue
side: mid
camp: The Theory Builders
target: Both camps
claim: The real risk is a program nobody holds a theory of.
+ If the model writes code and the person never builds Naur's theory of it, nobody can change it safely
+ If the formal notation is so strict that only its authors can read it, the theory dies with them
+ Knuth's answer was to write for people first, which is closer to everyday language than either camp admits
:::

## 4. The scoreboard: every camp wins somewhere

::: versus
@ The Formalists
+ Strictness catches errors before they run
+ A good notation helps thinking, not only recording
- Shuts out people who never learned the notation
@ The Natural-Language Programmers
+ Lets anyone describe what they want
+ Code models now solve many real tasks from words
- Hides the choices the model makes
:::

- **The Theory Builders** win on one point that the others share: whatever the surface, someone has to understand the program

## 5. Open forks — your call

**F1. Where does everyday language sit in a programming stack?** The origin story of the Model of Reality puts object-oriented programming at the top, with functional programming beside it. Does natural language sit above both, or does it only translate into them?

**F2. Answer Dijkstra.** His case is that strictness is the value. Is there a way to keep his strictness while letting people speak in their own words, for example a vocabulary built on earlier philosophical and linguistic work?

**F3. Run a small test.** Give a code model ten short descriptions with one ambiguous word each, and count how often it picks the reading that was meant.

**F4. Does Naur's theory survive generated code?** A follow-up debate could ask whether people who generate code ever build the theory of it.

---

## Cross-debate notes

Debate 019 asks whether agents or fixed workflows should run AI systems. Its question of who holds the plan is Naur's question in another form.

---

## Sources (plain text)

Dijkstra. *On the foolishness of "natural language programming".* EWD 667. https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD667.html

Iverson. *Notation as a tool of thought.* Communications of the ACM 23(8), 1980. https://doi.org/10.1145/358896.358899

Backus. *Can programming be liberated from the von Neumann style? A functional style and its algebra of programs.* Communications of the ACM 21(8), 1978. https://doi.org/10.1145/359576.359579

Naur. *Programming as theory building.* Microprocessing and Microprogramming, 1985. https://doi.org/10.1016/0165-6074(85)90032-8

Knuth. *Literate programming.* The Computer Journal, 1984. https://en.wikipedia.org/wiki/Literate_programming

COBOL and FLOW-MATIC, history of the language. https://en.wikipedia.org/wiki/COBOL

Chen and others. *Evaluating large language models trained on code.* 2021. arXiv:2107.03374. https://arxiv.org/abs/2107.03374
