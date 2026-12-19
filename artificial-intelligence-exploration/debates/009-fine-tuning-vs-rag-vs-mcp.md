# Debate 009 — Fine-tuning vs RAG vs MCP

**Status:** open — draft 0.3
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Four camps, one motion: where should a model's knowledge live? Each side argues to win. Every argument holds up. They can't all be right.
**Category:** AI engineering
**Framing as asked:** "fine tuning vs rag vs mcp (include everything that is relevant to this debate)", argued, not summarised

---

## 0. The motion: where should a model's knowledge live?

::: lanes
title: The four camps
The Trainers | fine-tuning, LoRA, distillation || "Put it in the weights. Learn it once, use it free forever."
The Retrievers | RAG, vector search, rerankers || "Put it in an index. Fetch it fresh, cite it, delete it."
The Toolsmiths | MCP servers, APIs, agents || "Store nothing. Ask the live system at the moment you need it."
The Long-Context camp | huge windows, prompt caching || "Skip the machinery. Paste it all in and let the model read."
caption: The question named three. The fourth camp is the one most teams forget, and it attacks all three.
:::

- **The rules of this debate**
  - Each camp argues to win, with real evidence
  - Every claim below is sourced; none is invented to make a side look good
  - There is no referee at the end. You'll have to decide.

---

## 1. The weapons each camp brings

::: flow
title: The Trainers' weapon
Pretrained model -> Your examples -> *Training* :: full, or a small LoRA adapter -> New weights
:::

::: flow
title: The Retrievers' weapon
Question -> Embed -> Search the index -> Rerank -> *Paste top chunks into the prompt* -> Answer + citation
:::

::: flow
title: The Toolsmiths' weapon
Host app :: Claude, ChatGPT, an IDE -> MCP client -> *MCP server* :: tools, resources, prompts -> Live system
:::

::: flow
title: The Long-Context camp's weapon
Whole knowledge base -> *One long prompt* :: cached after the first call -> Answer
:::

- **Fine-tuning:** more training on your examples; LoRA (2021) trains under 1% of the weights, QLoRA (2023) fits a 65B model on one 48 GB GPU
- **RAG:** named by Lewis and colleagues in 2020; today a pipeline of chunking, embedding, search and reranking
- **MCP:** an open protocol from Anthropic (November 2024), now under the Linux Foundation's Agentic AI Foundation (December 2025); version 2026-07-28 made it stateless
- **Long context:** windows of hundreds of thousands of tokens, with prompt caching to reuse the work across calls

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Trainers
claim: Knowledge you have to send on every call isn't knowledge. It's a reminder.
+ A behaviour trained in costs **zero** prompt tokens on every future call
+ Instruction tuning made chat models possible. That was fine-tuning.
+ A small fine-tuned model can match a giant on one narrow job, at a fraction of the cost
+ It runs on your own hardware, with no index and no outside calls
:::

::: argue
side: right
camp: The Retrievers
claim: Weights can't cite, can't forget, and can't keep up. An index can do all three.
+ Head-to-head on teaching new facts, RAG beat fine-tuning consistently (Ovadia, 2023)
+ Fix a fact by editing a document tonight; it's right tomorrow
+ Delete one record for a legal request without retraining anything
+ Filter results by who is asking, so permissions hold per user
:::

::: argue
side: left
camp: The Toolsmiths
claim: Every stored fact starts going stale the moment you store it. Store nothing.
+ Today's calendar, a stock level, a repo's state: only the live copy is correct
+ Tools act: send, file, run, book. Weights and prompts only talk.
+ 10 apps and 20 data sources need 200 custom connectors, or 30 MCP implementations
+ More than 10,000 MCP servers were in production by mid-2026
:::

::: argue
side: right
camp: The Long-Context camp
claim: Your pipelines are lossy copies of documents the model could simply read.
+ Under about 200,000 tokens (about 500 pages), Anthropic's own advice is to skip RAG and paste it all in
+ Prompt caching cuts the cost of the repeated part by up to 90% and latency by over half
+ No chunking means no chunk that lost its context, and no missed retrieval
:::

::: spectrum
title: How long a fact stays true, the Toolsmiths' favourite chart
ends: Never changes | True only right now
Grammar, coding style | 5
Company handbook | 38
Product docs | 60
Today's calendar | 82
Stock level, test result | 96
caption: The Trainers own the left end. The Toolsmiths own the right. The fight is over the middle.
:::

---

## 3. Round 2: the attacks

::: round
The Retrievers attack the Trainers
:::

::: argue
side: right
camp: The Retrievers
target: The Trainers
claim: Teach a model facts by fine-tuning and you teach it to lie.
+ Gekhman and colleagues (EMNLP 2024): facts the model didn't already know are learned slowly, and once learned, hallucination rises roughly linearly with them
+ Train on "A is B" and it often can't answer "who is B" (the reversal curse, 2023)
+ A fact seen once, in one wording, is barely recallable later (Allen-Zhu and Li, 2023)
:::

::: versus
title: What the evidence says about teaching facts
@ Fine-tuned in
- Learned slowly
- Raises hallucination
- One-directional recall
- To remove a fact, retrain
@ Retrieved
+ Won head-to-head on new and old facts
+ Correct the moment the document is
+ Can cite the passage
+ Delete one document, done
:::

::: round
The Trainers hit back at the Retrievers
:::

::: argue
side: left
camp: The Trainers
target: The Retrievers
claim: Your retriever is the weakest link, and you put it first.
+ Even a good setup misses the right chunk in the top 20 about 1 time in 18 (5.7% failure in Anthropic's own baseline)
+ When it misses, the model answers from memory anyway: from the weights you said not to trust
+ Retrieved text is untrusted text in the prompt. Any document can carry instructions (indirect prompt injection, 2023)
+ Nobody retrieves the ability to reason. Every capability you rely on was trained in.
:::

::: round
The Long-Context camp attacks the Retrievers
:::

::: argue
side: right
camp: The Long-Context camp
target: The Retrievers
claim: Chunking is damage you do to yourself.
+ A chunk that says "revenue grew 3%" no longer says whose revenue
+ Li and colleagues (2024): given the budget, long context beat RAG on average
+ Questions about the whole corpus ("what are the themes?") defeat nearest-neighbour search entirely
:::

::: round
The Retrievers attack the Long-Context camp
:::

::: argue
side: left
camp: The Retrievers
target: The Long-Context camp
claim: An advertised window is a marketing number.
+ Lost in the middle (Liu, 2023): models use the start and end of a long prompt far better than the middle
+ RULER (Hsieh, 2024): the length a model handles on harder tasks is often far shorter than its window
+ Cached or not, you pay for every token on every call. Your knowledge base grows; your bill grows with it.
:::

::: round
Everyone attacks the Toolsmiths
:::

::: argue
side: mid
camp: All three other camps
target: The Toolsmiths
claim: MCP isn't a way of knowing anything. It's a cable, and it's a security hole.
+ It doesn't decide what's retrieved or how it's ranked. A RAG index can sit behind it. So can a fine-tuned model.
+ Tool definitions fill the window before the model reads the question: about 77,000 tokens in one Anthropic test
+ The **lethal trifecta** (Willison, June 2025): private data + untrusted content + a way to send data out, all in one agent. MCP makes that easy to assemble.
+ Tool poisoning against MCP servers was shown in April 2025
:::

::: bars
title: The context cost the others point at
caption: Anthropic, November 2025. Tokens spent on tool definitions before any work starts.
All tool definitions loaded up front | 77 | about 77K tokens
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Trainers
claim: The hallucination result is about teaching facts badly. It's an argument for training on how to read, which is still training.
+ RAFT (2024) fine-tunes a model to answer from retrieved documents with distractors, and beats plain RAG
+ Every model that calls MCP tools well was fine-tuned to call tools
+ So the Retrievers and the Toolsmiths both run on the Trainers' work
:::

::: argue
side: right
camp: The Retrievers
claim: Retrieval misses are an engineering problem, and engineering is fixing them.
:::

::: bars
title: The Retrievers' answer: failures cut by two thirds
caption: Top-20 retrieval failure rate, Anthropic contextual retrieval, September 2024.
Plain embeddings | 5.7 | 5.7%
Contextual embeddings | 3.7 | 3.7% (−35%)
+ contextual keyword search | 2.9 | 2.9% (−49%)
*+ a reranker | 1.9 | 1.9% (−67%)
:::

::: argue
side: left
camp: The Toolsmiths
claim: The context cost was a first version. It's already mostly gone.
:::

::: bars
title: The Toolsmiths' answer
caption: Anthropic engineering posts, November 2025. Search for tools when needed; or let the model write code that calls them.
Definitions loaded up front | 77 | 77K tokens
*Tools searched on demand | 8.7 | 8.7K tokens (−85%)
:::

::: stats
title: And accuracy went up, not down
49% → 74% | Claude Opus 4 on MCP evaluations, once tools were searched instead of preloaded
150K → 2K | tokens for one workflow, when the model wrote code that called the tools (−98.7%)
:::

::: argue
side: right
camp: The Long-Context camp
claim: You pay for every token? You pay a tenth for the ones you've sent before.
+ Caching reuses the attention state, the KV cache from Debate 004, instead of recomputing it
+ Self-Route (2024) even gives the Retrievers a job: answer from chunks when they suffice, read everything when they don't
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between weights and context
claim: Putting text in the prompt might itself be a kind of training.
+ von Oswald and colleagues (ICML 2023) and Dai and colleagues (2023) argue that in-context learning behaves like gradient descent happening inside the forward pass
+ If so, RAG is fine-tuning that lasts one request, and the Trainers and Retrievers are the same camp
+ The catch: Shen and colleagues (2024) found the equivalence breaks down in real pretrained models. Nobody has settled it.
:::

::: argue
side: mid
camp: The blur between weights and permissions
claim: "Weights can't be per-user" stopped being true.
+ S-LoRA (2023) serves thousands of LoRA adapters on one GPU, swapping them per request
+ So each user, team or customer can have their own fine-tune
+ The Retrievers' permission argument now has a Trainer-shaped answer
:::

::: argue
side: mid
camp: The blur between retrieval and tools
claim: An agent with a search tool is doing RAG. Or MCP. Pick one.
+ Classic RAG retrieves once, with the user's words as the query
+ An agent with a search tool decides what to search, reads, notices the gap and searches again
+ Is that a better RAG, or proof that RAG was always just one tool?
:::

::: lanes
title: Where the lines blurred
Weights ↔ context | in-context learning as hidden gradient descent || Contested: holds in simple settings, unclear in real models.
Weights ↔ users | thousands of LoRA adapters per GPU || Per-user fine-tunes are now practical.
Context ↔ tools | agentic search || Retrieval became something the model does, not something done for it.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Trainers | The Retrievers | The Toolsmiths | Long context
Teach a format, style or policy | 3! | 1 | 0 | 2 ~ costs tokens each call
Add facts the model has never seen | 1 ~ can raise hallucination | 3! | 2 | 2 ~ if small
Facts that change daily | 0 | 2 | 3! | 2 ~ if small
Cite the source | 0 | 3! | 2 | 2
Per-user permissions | 2 ~ with per-user adapters | 2 | 3! | 2
Take actions | 0 | 0 | 3! | 0
Cheap per call | 3! | 2 | 2 | 1 ~ less with caching
Easy to update | 1 ~ retrain | 2 ~ re-index | 3! ~ change the server | 3! ~ edit the prompt
Questions about the whole corpus | 0 | 1 | 1 | 3! ~ if it fits
Safe with untrusted input | 3! | 1 ~ injection | 1 ~ trifecta | 1 ~ injection
caption: Filled dots: how well the camp's approach fits the need. Green: the camp that wins that row. No camp wins every row.
:::

::: flow
title: What most real systems quietly do: all four at once
*Weights* :: fine-tuned for format and tool use -> *Context* :: cached instructions + retrieved passages -> *Tools* :: MCP for live data and actions -> Answer
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands. These are the knots the debate leaves tied.

- **If in-context learning is a kind of training, is RAG fine-tuning?**
  - Then "weights vs context" is a false choice, and only "how long should it last" remains
- **If every tool-calling model was fine-tuned to call tools, did the Trainers already win?**
  - Or did they just build the Toolsmiths' hands?
- **If windows keep growing and caching keeps getting cheaper, when does RAG stop being worth building?**
  - Or does the knowledge base always grow faster than the window?
- **If per-user LoRA adapters are cheap, what is left of the Retrievers' permission argument?**
  - Citations and deletion, still. Are those enough to win?
- **If MCP is only a cable, why does it decide what's safe?**
  - The lethal trifecta is about which tools sit together, which is exactly what the protocol connects

---

## 8. Open forks — your call

**F1. Which camp would you join today, for your own projects?** Contexta's context-reasoning layer is arguably a fifth camp: work out the context in code before the model runs.

**F2. Should the in-context-learning-as-training argument get its own debate?** It is the most confusing claim here and it is still open.

**F3. Do we run an experiment?** A few hundred new facts: LoRA vs plain RAG vs contextual RAG vs the whole set in a cached prompt, scoring accuracy and hallucination.

**F4. How deep on MCP's specification?** It changed a lot in July 2026 and keeps changing.

**F5. How much of the security material?** Prompt injection might be the biggest unsolved problem in this whole debate.

**F6. Does agentic search count as RAG or as tools?** Round 4 left it hanging on purpose.

**F7. Deliverable shape.** Is this argued format the one to use for every debate?

---

## Cross-debate notes

Debate 004 is the cost side of the Long-Context camp. Prompt caching is the KV cache kept across requests.

Debate 007 supplies the Retrievers' engine: nearest-neighbour search over contextual embeddings, and the geometry problems that chapter describes are part of why keyword search beside vectors helps.

Debate 008 ended on capability moving outside the weights through retrieval and tools. This debate is that claim, argued by the people who build it.

---

## Sources (plain text)

Lewis et al. *Retrieval-augmented generation for knowledge-intensive NLP tasks.* NeurIPS 2020. arXiv:2005.11401.

Hu et al. *LoRA.* ICLR 2022. arXiv:2106.09685.

Dettmers et al. *QLoRA.* NeurIPS 2023. arXiv:2305.14314.

Ovadia et al. *Fine-tuning or retrieval? Comparing knowledge injection in LLMs.* 2023. arXiv:2312.05934.

Gekhman et al. *Does fine-tuning LLMs on new knowledge encourage hallucinations?* EMNLP 2024. arXiv:2405.05904.

Allen-Zhu, Li. *Physics of language models, part 3.1.* 2023. arXiv:2309.14316.

Berglund et al. *The reversal curse.* 2023. arXiv:2309.12288.

Zhang et al. *RAFT.* 2024. arXiv:2403.10131.

Liu et al. *Lost in the middle.* TACL 2024. arXiv:2307.03172.

Hsieh et al. *RULER.* 2024. arXiv:2404.06654.

Li et al. *Retrieval augmented generation or long-context LLMs? (Self-Route).* 2024. arXiv:2407.16833.

von Oswald et al. *Transformers learn in-context by gradient descent.* ICML 2023. arXiv:2212.07677.

Dai et al. *Why can GPT learn in-context? Language models secretly perform gradient descent as meta-optimizers.* Findings of ACL 2023. arXiv:2212.10559.

Shen et al. *Do pretrained transformers learn in-context by gradient descent?* ICML 2024. arXiv:2310.08540.

Sheng et al. *S-LoRA: serving thousands of concurrent LoRA adapters.* MLSys 2024. arXiv:2311.03285.

Greshake et al. *Indirect prompt injection.* 2023. arXiv:2302.12173.

Anthropic. *Introducing the Model Context Protocol* (Nov 2024); *Introducing contextual retrieval* (Sep 2024); *Code execution with MCP* (Nov 2025); *Introducing advanced tool use* (Nov 2025).

Model Context Protocol. *Specification 2026-07-28* and release post, 28 July 2026.

Willison. *The lethal trifecta for AI agents.* June 2025.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Trainers' reading list**
- Hu et al. *LoRA.* arXiv:2106.09685.
- Dettmers et al. *QLoRA.* arXiv:2305.14314.
- Zhang et al. *RAFT.* arXiv:2403.10131.
- Sheng et al. *S-LoRA.* arXiv:2311.03285.

**The Retrievers' reading list**
- Lewis et al. *RAG.* arXiv:2005.11401.
- Ovadia et al. *Fine-tuning or retrieval?* arXiv:2312.05934.
- Gekhman et al. *Fine-tuning on new knowledge and hallucination.* arXiv:2405.05904.
- Anthropic. *Introducing contextual retrieval.* 2024.

**The Toolsmiths' reading list**
- Schick et al. *Toolformer.* arXiv:2302.04761.
- Yao et al. *ReAct.* arXiv:2210.03629.
- The MCP specification and changelog, modelcontextprotocol.io.
- Anthropic. *Code execution with MCP* and *Introducing advanced tool use.* 2025.

**The Long-Context camp's reading list**
- Liu et al. *Lost in the middle.* arXiv:2307.03172.
- Hsieh et al. *RULER.* arXiv:2404.06654.
- Li et al. *Self-Route.* arXiv:2407.16833.

**The arguments that confuse everyone**
- von Oswald et al. *Transformers learn in-context by gradient descent.* arXiv:2212.07677.
- Shen et al. *Do pretrained transformers learn in-context by gradient descent?* arXiv:2310.08540.
- Greshake et al. *Indirect prompt injection.* arXiv:2302.12173.
- Willison. *The lethal trifecta for AI agents.* 2025.
