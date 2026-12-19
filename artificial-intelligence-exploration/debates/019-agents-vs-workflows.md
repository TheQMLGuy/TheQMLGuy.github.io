# Debate 019 — Agents vs fixed workflows

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Let the model decide its own next step, or write the steps in code and let the model fill in the blanks? One side says autonomy is the whole point of AI. The other says a 95% reliable step, twenty times in a row, works about a third of the time.
**Category:** AI engineering
**Framing as asked:** "add as many ai debates that you deem worthy", simple yet definitive, argued to confuse

---

## 0. The motion: who should decide the next step, the model or the code?

::: lanes
title: The three camps
The Autonomists | ReAct loops, coding agents, computer use || "Give the model tools and a goal. Hard-coded steps cap it at your imagination."
The Pipeline Builders | prompt chains, routers, Agentless || "Write the path in code. The model fills in each step, and every step is testable."
The Minimalists | one call first, add only what earns its place || "Start with the simplest thing that works. Most problems never need an agent."
caption: Anthropic's December 2024 definitions set the terms of the fight. All three camps quote the same post.
:::

- **The two definitions everyone uses** (Anthropic, *Building effective agents*, 19 December 2024)
  - **Workflows:** "systems where LLMs and tools are orchestrated through predefined code paths"
  - **Agents:** "systems where LLMs dynamically direct their own processes and tool usage"
- **What is at stake**
  - Every AI product team picks one, often without knowing they picked
  - The answer decides cost, reliability and how far AI can work unsupervised

---

## 1. The weapons each camp brings

::: flow
title: The Autonomists' weapon: the agent loop
Goal -> *Think* :: what to do next -> Act :: call a tool -> Observe the result -> Back to Think, until done
:::

::: flow
title: The Pipeline Builders' weapon: a fixed path
Input -> Step 1 :: model call -> Check in code -> Step 2 :: model call -> Check in code -> Output
:::

::: flow
title: The Minimalists' weapon: a ladder you climb only when forced
One model call -> + retrieval and examples -> + a workflow -> *An agent* :: only if the others failed
:::

- **ReAct** (Yao and colleagues, October 2022): interleave reasoning and tool actions in one loop; the template for most agents since
- **The five workflow patterns** Anthropic named: prompt chaining, routing, parallelisation, orchestrator-workers, evaluator-optimiser
- **SWE-bench** (Jimenez and colleagues, ICLR 2024): 2,294 real GitHub issues from 12 Python repositories, the arena where this fight is scored

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Autonomists
claim: Every step you hard-code is a ceiling. The model is already better at choosing steps than your flowchart.
+ ReAct, with one or two examples, beat imitation and reinforcement learning methods by 34 points on ALFWorld and 10 on WebShop
+ Claude 3.5 Sonnet scored 49% on SWE-bench Verified (January 2025) with a prompt, a bash tool and an edit tool, beating the 45% state of the art
+ Anthropic's stated aim there: "give as much control as possible to the language model itself, and keep the scaffolding minimal"
+ METR (2025): the length of task agents can finish keeps doubling about every seven months
:::

::: argue
side: right
camp: The Pipeline Builders
claim: Autonomy multiplies errors. A fixed path you can test beats a clever path you can't.
+ Agentless (Xia and colleagues, 2024): three fixed phases, localise, repair, validate, with no agent loop
+ It solved 32% of SWE-bench Lite (96 of 300 issues) at about $0.70 an issue, the best of the open-source entries it was compared with
+ τ-bench (Yao and colleagues, 2024): even GPT-4o as a tool-using agent succeeded on under 50% of tasks
+ Run the same retail task eight times, and it succeeded all eight times on under 25% of tasks
:::

::: argue
side: left
camp: The Minimalists
claim: The question is wrong. Most problems need neither.
+ Anthropic's advice: find "the simplest solution possible, and only increase complexity when needed"
+ For many applications, they say, one well-built model call with retrieval and examples is enough
+ Kapoor and colleagues (2024, *AI Agents That Matter*): chasing accuracy alone made leading agents "needlessly complex and costly"
:::

::: bars
title: The Pipeline Builders' arithmetic: compounding error
caption: Chance a chain finishes with no mistakes, if each step is 95% reliable and steps fail independently. 0.95 multiplied by itself n times.
1 step | 95 | 95%
5 steps | 77.4 | 77%
10 steps | 59.9 | 60%
*20 steps | 35.8 | 36%
*50 steps | 7.7 | 8%
:::

- **The same arithmetic at 99% per step**
  - 20 steps: 0.99 × itself 20 times ≈ 82%
  - 50 steps: ≈ 61%
- **Why it matters for agents**
  - An agent chooses how many steps it takes, so it can walk itself off this cliff

---

## 3. Round 2: the attacks

::: round
The Pipeline Builders attack the Autonomists
:::

::: argue
side: right
camp: The Pipeline Builders
target: The Autonomists
claim: Your agent is a slot machine. Same input, different outcome, every pull.
+ τ-bench introduced pass^k: succeed on all k tries, not just one
+ Retail tasks: under 50% on one try, under 25% on all of eight
+ A workflow lets you put a check after every step; an agent decides for itself whether to check
+ Agents also cost more: Anthropic measured agents using about 4 times the tokens of a chat, multi-agent systems about 15 times
:::

::: versus
title: What you get, what you give up
@ Fixed workflow
+ Same path every time
+ Each step testable on its own
+ Cost known in advance
- Breaks on cases nobody planned for
- Capped by the designer's imagination
@ Agent
+ Handles the unplanned case
+ Improves as the model improves
+ Fewer lines of glue code
- Path changes run to run
- Cost and length unbounded
:::

::: round
The Autonomists hit back at the Pipeline Builders
:::

::: argue
side: left
camp: The Autonomists
target: The Pipeline Builders
claim: Your compounding arithmetic assumes the model never notices its own mistakes. Agents do.
+ The 0.95 to the 20th calculation treats steps as independent coin flips
+ An agent that runs the tests, sees a failure and retries is not a chain of independent steps
+ METR attributes the growth in task length mainly to better reliability and better adaptation to mistakes
+ A fixed pipeline can't recover from an error its designer didn't anticipate. An agent at least tries.
:::

::: timeline
title: The Autonomists' evidence: SWE-bench over two years
Oct 2023 | SWE-bench released; the best model, Claude 2, resolves 1.96% of issues
May 2024 | SWE-agent reaches 12.5% on the full benchmark with an agent-computer interface
Jul 2024 | Agentless, a fixed three-phase pipeline, competes with agents on SWE-bench Lite
Jan 2025 | Claude 3.5 Sonnet with a minimal agent scaffold: 49% on SWE-bench Verified
Mar 2025 | METR: frontier agents finish, half the time, tasks that take humans about 50 minutes
:::

::: round
The Minimalists attack both
:::

::: argue
side: mid
camp: The Minimalists
target: The Autonomists and the Pipeline Builders
claim: You are both measuring on benchmarks that reward complexity and ignore the bill.
+ Kapoor and colleagues: benchmarks report accuracy without cost, so complex systems look better than they are
+ They list weak holdout sets and inconsistent evaluation as reasons the field drew "mistaken conclusions about the sources of accuracy gains"
+ So when an agent beats a pipeline by a few points at many times the cost, nobody has shown it was worth it
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Autonomists
claim: Pipelines win on today's models. Agents win on next year's. Build for the curve.
+ METR: the 50% time horizon has doubled about every seven months since 2019, possibly faster in 2024
+ If it holds, they say, agents could within five years do many software tasks that now take a person a month
+ A pipeline is frozen at the day it was written; an agent inherits every model upgrade for free
:::

::: bars
title: What "doubling every seven months" means, as plain arithmetic
caption: Illustrative only. Starts from METR's roughly 50-minute horizon (early 2025) and doubles every 7 months. Minutes of human task time.
Early 2025 | 50 | 50 min
+7 months | 100 | 100 min
+14 months | 200 | 200 min
*+21 months | 400 | 400 min, about a working day
:::

::: argue
side: right
camp: The Pipeline Builders
claim: When the agents got serious, they started looking like pipelines.
+ Agentless's whole point: the agent's freedom to choose tools and plan was not what made it work
+ Anthropic's own "agent" for SWE-bench came with a written prompt that suggests an approach
+ Every production agent ships with guardrails, step limits and checkpoints, which are workflow pieces bolted on
:::

::: argue
side: left
camp: The Minimalists
claim: The two of you just agreed with us.
+ The Autonomists' best SWE-bench result used the smallest possible scaffold
+ The Pipeline Builders' best result used the smallest possible pipeline
+ Both won by removing things
:::

::: stats
title: The numbers each side quotes
49% | SWE-bench Verified with only a prompt, bash and an edit tool (Jan 2025)
32% | SWE-bench Lite with a fixed three-phase pipeline, no agent loop (Agentless)
under 25% | τ-bench retail tasks an agent got right on all of eight tries
7 months | doubling time of the task length agents can finish (METR)
:::

> Tangent: on the original SWE-bench release in October 2023, the best model solved fewer than 2 issues in 100. Fifteen months later a minimal agent solved about half of a human-verified subset.

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The multi-agent split
claim: In the same week of June 2025, two leading agent builders published opposite advice.
+ Anthropic (13 June 2025): a lead agent with parallel subagents beat a single Claude Opus 4 agent by 90.2% on their research evaluation
+ Cognition (12 June 2025, *Don't Build Multi-Agents*): subagents that can't see each other's work make conflicting assumptions; share full context in one thread
+ Anthropic's own post agrees multi-agent is a poor fit for most coding tasks
+ So is more autonomy better, or is it only better for research-shaped problems?
:::

::: argue
side: mid
camp: The cost blur
claim: The agent may win only because it spent more.
+ Anthropic found token usage alone explained 80% of the performance difference on BrowseComp
+ Multi-agent systems used about 15 times the tokens of a chat
+ If spending explains most of the gain, the Autonomists are arguing for a bigger budget, and the Minimalists' cost complaint is the whole story
:::

::: argue
side: mid
camp: The definition blur
claim: Every workflow has a little agent inside it, and every agent has a little workflow around it.
+ A router that lets the model pick a branch is already the model directing the process
+ An agent with a step limit, a fixed tool list and a required test run is already a predefined path
+ Anthropic's own patterns sit on a spectrum, from prompt chaining to orchestrator-workers, with no clean line
:::

::: spectrum
title: Where real systems sit
ends: Code decides every step | Model decides every step
Single model call | 2
Prompt chain | 15
Router | 30
Agentless pipeline | 35
Orchestrator-workers | 60
Coding agent, minimal scaffold | 85
Open-ended research agent | 95
caption: Positions are illustrative. The line between workflow and agent is a region, not a point.
:::

::: lanes
title: Where the lines blurred
Single ↔ multi-agent | Anthropic vs Cognition, June 2025 || Opposite advice, same week, both from production systems.
Accuracy ↔ spend | tokens explain 80% of variance || The agent's edge may be its budget.
Workflow ↔ agent | routers, step limits, guardrails || Real systems mix both; the definitions are ends of a dial.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Autonomists | The Pipeline Builders | The Minimalists
Open-ended task, unknown number of steps | 3! | 1 | 1
Same answer every run | 1 ~ pass^k drops | 3! | 3
Predictable cost | 0 | 2 | 3!
Improves when the model improves | 3! | 1 | 2
Easy to test and debug | 1 | 3! | 3
Recovers from unexpected errors | 3! | 1 | 1
Time to first working version | 2 | 1 | 3!
caption: Filled dots: how well the camp's approach fits the need. Green: the camp that wins that row. No camp wins every row.
:::

::: decide
title: The ladder, as the Minimalists would draw it
Does one model call with good context solve it?
- Yes -> Stop there
- No -> Can you write the steps down in advance?
  - Yes -> A fixed workflow, with a check after each step
  - No -> An agent, with a step limit, logging and a way to stop it
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If agents fix their own mistakes, is the 0.95 to the 20th arithmetic wrong, or just early?**
  - It holds for steps the agent can't check, and those never disappear entirely
- **If the best agent and the best pipeline both won by removing things, what was the debate about?**
  - Maybe the real enemy was scaffolding, not autonomy
- **If token spend explains most of an agent's edge, would a pipeline with the same budget match it?**
  - Nobody publishes that comparison often enough to know
- **If the horizon doubles every seven months, when does writing a pipeline become a waste of time?**
  - Or does reliability, not length, stay the limit?
- **If Anthropic and Cognition disagree on multi-agent systems, whose problem shape matches yours?**
  - Research fans out; code has to agree with itself

---

## 8. Open forks — your call

**F1. Which camp fits Contexta?** A context-reasoning layer that works out context in code before the model runs is a pipeline by definition, and may be the strongest case for one.

**F2. Do we run a cost-matched comparison?** One small task, an agent and a pipeline given the same token budget, scored on pass^k.

**F3. Should multi-agent systems get their own debate?** Round 4 shows two serious builders split on it.

**F4. How much on agent safety?** An agent that chooses its own tools is where Debate 009's lethal trifecta becomes real.

**F5. Do we track METR's horizon as a living chart?** The Autonomists' case depends on the trend continuing.

**F6. Is "start simple" a camp or just advice?** The Minimalists might be the referee dressed as a player.

**F7. Deliverable shape.** Keep the ladder as the closing visual, or replace it with a worked example of one task built all three ways?

---

## Cross-debate notes

Debate 009 is the plumbing under this one. MCP is how an agent gets its tools, and the lethal trifecta there is the safety cost of letting a model pick which tools to combine.

Debate 011 asks whether to spend on a bigger model or longer thinking. An agent loop is longer thinking with tools in it, so the cost blur in Round 4 here is that debate's question in a different form.

Debate 016 explains where agents' skill comes from. Models learn to act in loops through reinforcement learning on tasks with checkable outcomes, which is why coding agents improved faster than most.

---

## Sources (plain text)

Anthropic (Schluntz, Zhang). *Building effective agents.* 19 December 2024.

Jimenez et al. *SWE-bench: can language models resolve real-world GitHub issues?* ICLR 2024. arXiv:2310.06770.

Xia et al. *Agentless: demystifying LLM-based software engineering agents.* 2024. arXiv:2407.01489.

Kwa et al. (METR). *Measuring AI ability to complete long tasks.* March 2025. arXiv:2503.14499.

Yao et al. *ReAct: synergizing reasoning and acting in language models.* ICLR 2023. arXiv:2210.03629.

Yang et al. *SWE-agent: agent-computer interfaces enable automated software engineering.* 2024. arXiv:2405.15793.

Yao et al. *τ-bench: a benchmark for tool-agent-user interaction in real-world domains.* 2024. arXiv:2406.12045.

Kapoor et al. *AI agents that matter.* 2024. arXiv:2407.01502.

Anthropic. *Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet.* 6 January 2025.

Anthropic. *How we built our multi-agent research system.* 13 June 2025.

Yan (Cognition). *Don't build multi-agents.* 12 June 2025.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Autonomists' reading list**
- Yao et al. *ReAct.* arXiv:2210.03629.
- Yang et al. *SWE-agent.* arXiv:2405.15793.
- Anthropic. *Raising the bar on SWE-bench Verified.* January 2025.
- Kwa et al. *Measuring AI ability to complete long tasks.* arXiv:2503.14499.

**The Pipeline Builders' reading list**
- Xia et al. *Agentless.* arXiv:2407.01489.
- Yao et al. *τ-bench.* arXiv:2406.12045.
- Jimenez et al. *SWE-bench.* arXiv:2310.06770.

**The Minimalists' reading list**
- Anthropic. *Building effective agents.* December 2024.
- Kapoor et al. *AI agents that matter.* arXiv:2407.01502.

**The arguments that confuse everyone**
- Anthropic. *How we built our multi-agent research system.* June 2025.
- Yan. *Don't build multi-agents.* Cognition, June 2025.
