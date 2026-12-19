# Debate 009 — Fine-tuning vs RAG vs MCP

**Status:** open — draft 0.2
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** One changes the weights, one changes the prompt, and one is a protocol. The real question is where the knowledge should live.
**Category:** AI engineering
**Framing as asked:** "fine tuning vs rag vs mcp (include everything that is relevant to this debate)"

---

## 0. Framing: where does the knowledge live?

::: lanes
title: Three places a model can get what it needs
In the weights | fine-tuning, LoRA, instruction tuning, distillation || Learned once, free on every call, changed only by training again.
In the context | RAG, long context, prompt caching || Sent with each request, changed by editing a document.
Behind a tool | MCP servers, APIs, search, code execution || Fetched or done at the moment it is needed.
caption: The question as asked compares two techniques and a protocol. The useful comparison is between these three places.
:::

- **Fine-tuning changes the weights**
  - Whatever it teaches is stored in the parameters
  - To change it, you train again
- **RAG changes the prompt**
  - The model is untouched; a search finds passages and pastes them in
  - The knowledge lives in an index outside the model
- **MCP changes the plumbing**
  - A standard for how an app connects a model to tools and data
  - It can carry RAG: a search index can be one MCP tool among many
- **A fourth contender the question leaves out**
  - Long context plus prompt caching: paste the whole knowledge base into every request

---

## 1. What each one is

::: flow
title: Fine-tuning
Pretrained model -> Your examples :: input and output pairs -> *Training* :: full, or LoRA on a small adapter -> New weights
:::

::: flow
title: RAG at query time
Question -> Embed -> Search the index :: vectors, often plus keywords -> Rerank -> *Paste top chunks into the prompt* -> Answer with citations
:::

::: flow
title: MCP
Host app :: Claude, ChatGPT, an IDE -> One client per server -> *MCP server* :: tools, resources, prompts -> Your data or service
:::

- **Fine-tuning**
  - Supervised: shows input and output pairs; preference methods (RLHF, DPO) show which of two answers is better
  - LoRA (2021) trains a small low-rank add-on, often under 1% of the weights
  - QLoRA (2023) does it on a 4-bit model: a 65B model fine-tuned on one 48 GB GPU
- **RAG**
  - Named by Lewis and colleagues in 2020
  - Every stage is a design choice: chunk size, embedding model, keyword search beside vectors, how many chunks, in what order
- **MCP**
  - Announced by Anthropic, 25 November 2024; JSON-RPC 2.0 underneath
  - Servers expose **tools** (the model calls them), **resources** (the app reads them) and **prompts** (the user picks them)

::: timeline
title: MCP so far
Nov 2024 | Anthropic announces MCP as an open standard
Mar 2025 | OpenAI adopts it; spec adds OAuth sign-in and the Streamable HTTP transport
Jun 2025 | Structured tool output and elicitation (the server can ask the user a question)
Dec 2025 | Donated to the Agentic AI Foundation under the Linux Foundation, co-founded with Block and OpenAI
Jan 2026 | MCP Apps, the first official extension: tools that return interactive UI
Jul 2026 | Spec 2026-07-28: stateless core, no session handshake, extensions framework; Sampling, Roots and Logging deprecated
:::

::: bars
title: Why a shared protocol matters
caption: 10 apps and 20 data sources. Without a standard each pair needs its own connector; with one, each side implements the protocol once.
Without a standard | 200 | 10 × 20 = 200 connectors
*With MCP | 30 | 10 + 20 = 30 implementations
:::

---

## 2. The case for fine-tuning

::: stats
title: What fine-tuning buys
0 tokens | of instructions sent per call once a behaviour is trained in
1 GPU | QLoRA fine-tuned a 65B model on a single 48 GB card
Small model | can match a big general one on one narrow task, at a fraction of the cost
:::

- **Behaviour, which nothing else matches**
  - House format, tone, a long rubric, what to refuse, how to call tools
  - In a prompt it costs tokens every call and is followed imperfectly; trained in, it is free and reliable
  - Instruction tuning, the step that made chat models, is fine-tuning
- **Cost and speed per call**
  - Shorter prompts; a small distilled model can replace a large one on a narrow task
- **Runs anywhere**
  - A fine-tuned open model can run on your own hardware with no index and no outside calls

> Tangent: the models that call MCP tools well are good at it because they were fine-tuned to call tools. The protocol side of this debate quietly depends on the fine-tuning side.

---

## 3. The case for RAG

::: versus
title: Teaching a model new facts
@ Fine-tuning on the facts
- New facts are learned slowly and barely stick (Ovadia 2023)
- A fact read once in one wording is hard to recall later (Allen-Zhu and Li 2023)
- Learning unknown facts raises hallucination, roughly linearly (Gekhman, EMNLP 2024)
- To forget one fact, retrain
@ Retrieving the facts
+ Beat fine-tuning for knowledge injection, on old and new facts (Ovadia 2023)
+ Update by editing a document; delete by removing one
+ Filter by who is asking, so permissions hold per user
+ Every answer can cite its passage
:::

- **The strongest evidence**
  - Ovadia and colleagues (2023) compared the two head-on for injecting knowledge: RAG won consistently
  - Gekhman and colleagues (2024): fine-tuning mostly teaches a model to use what it already knows
    - Feeding it new facts that way teaches it to answer confidently beyond what it knows
- **The structural arguments**
  - Freshness: re-index tonight, correct tomorrow
  - Deletion and permissions: weights cannot forget for one user and remember for another
  - Citations: the cheapest way to let a person check the model

---

## 4. The case for MCP and tools

::: spectrum
title: How long a fact stays true
ends: Never changes | True only right now
Grammar, coding style | 5
A company handbook | 40
Product docs | 60
Today's calendar | 82
Stock level, test result | 96
caption: The further right, the worse it is to store the fact anywhere. Read it through a tool when it is needed.
:::

- **Some knowledge should never be stored**
  - Calendars, stock levels, a repo's current state are correct only when read
- **Tools act**
  - Send the message, file the ticket, run the test: neither weights nor context can do that
- **Old idea, new standard**
  - Toolformer (2023) taught a model when to call an API; ReAct (2022) interleaved reasoning with actions
  - MCP's addition is portability: write a server once, use it in every host
  - By mid-2026, more than 10,000 servers were reported in production
- **Tools can absorb RAG**
  - Classic RAG retrieves once, with the user's words as the query
  - An agent with a search tool chooses what to search, reads, notices gaps and searches again

---

## 5. The fourth contender: long context and prompt caching

::: decide
title: Should you build a retriever at all?
Is your knowledge base under about 200,000 tokens (about 500 pages)?
- Yes -> Does it change rarely?
  - Yes -> Put it all in the prompt and cache it
  - No -> Retrieve, or re-cache on each change
- No -> Retrieve (RAG or a search tool)
caption: The 200,000-token rule of thumb is from Anthropic's contextual retrieval guidance, September 2024.
:::

::: stats
title: Why caching changes the maths
up to 90% | lower cost on the cached part of a prompt
over 2x | lower latency for long cached prompts
caption: Anthropic, September 2024. A cached prefix reuses the attention state, the KV cache from Debate 004, instead of recomputing it.
:::

- **The limits**
  - **Lost in the middle** (Liu, 2023): models use the start and end of a long context much better than the middle
  - **RULER** (Hsieh, 2024): the length a model really handles on hard tasks is often far shorter than its advertised window
  - Every token is still paid for on every call, cached or not
- **The direct comparison**
  - Li and colleagues (2024): long context beat RAG on average when budget allows; RAG was far cheaper
  - Their Self-Route lets the model decide per question whether retrieved chunks are enough
    - Most of the long-context accuracy at a fraction of the cost

---

## 6. Where each one fails

::: bars
title: Fixing retrieval, measured
caption: Top-20 retrieval failure rate in Anthropic's contextual retrieval tests (September 2024). Most RAG failures are retrieval failures.
Plain embeddings | 5.7 | 5.7%
Contextual embeddings | 3.7 | 3.7% (−35%)
+ contextual keyword search (BM25) | 2.9 | 2.9% (−49%)
*+ a reranker | 1.9 | 1.9% (−67%)
:::

::: bars
title: Too many tools, measured
caption: Anthropic engineering posts, November 2025. Tool definitions and intermediate results fill the context window before the model reads the request.
Tool definitions loaded up front | 77 | about 77K tokens
*Tools searched on demand | 8.7 | about 8.7K tokens
:::

::: stats
title: And one workflow
150K → 2K | tokens, when the model writes code that calls tools instead of calling them one by one (−98.7%)
:::

- **Fine-tuning**
  - Forgets: training on a narrow task degrades others; LoRA learns less and forgets less (Biderman, 2024)
  - Learns facts one way only: trained on "A is B", it often cannot answer "who is B" (the reversal curse, 2023)
  - Every change means retraining and re-testing
- **RAG**
  - The right chunk is not fetched, so the model guesses or gives up
  - Chunking strips the context that made a passage findable
  - Whole-corpus questions ("what are the main themes?") defeat nearest-neighbour search; GraphRAG (2024) targets these
- **MCP and tools**
  - Context cost: tool definitions and results crowd the window (fixes above)
  - Trust: tool output is text the model reads, so a web page or email can carry instructions (indirect prompt injection, 2023)
    - Tool poisoning against MCP specifically was shown in April 2025
    - The **lethal trifecta** (Willison, June 2025): private data + untrusted content + a way to send data out, in one agent
  - The protocol standardises the connection; safety is left to whoever combines the tools

---

## 7. How they combine, and how to choose

::: matrix
title: Which approach fits which need
Need | Fine-tuning | RAG | Tools via MCP | Long context + cache
Teach a format, style or policy | 3! | 1 | 0 | 2 ~ costs tokens each call
Add facts the model has never seen | 1 ~ can raise hallucination | 3! | 2 | 2 ~ if small
Facts that change daily | 0 | 2 | 3! | 2 ~ if small
Cite the source | 0 | 3! | 2 | 2
Per-user permissions | 0 | 2 | 3! | 2
Take actions | 0 | 0 | 3! | 0
Cheap per call | 3! | 2 | 2 | 1 ~ less with caching
Easy to update | 1 ~ retrain | 2 ~ re-index | 3! ~ change the server | 3! ~ edit the prompt
Questions about the whole corpus | 0 | 1 | 1 | 3! ~ if it fits
:::

::: decide
title: The two questions that settle most cases
Is the gap in behaviour or in knowledge?
- Behaviour -> Fine-tune, or first try a better prompt
- Knowledge -> How fast does it change, and how big is it?
  - Small and stable -> Long context + cache
  - Large or changing -> RAG
  - Live, or the model must act -> A tool via MCP
:::

::: flow
title: The layered system most teams end up with
*Weights* :: fine-tuned for format and tool use -> *Context* :: cached instructions + retrieved passages -> *Tools* :: MCP servers for live data and actions -> Answer
:::

- **They are layers, not rivals**
  - RAFT (2024): fine-tune a model to answer from retrieved documents with distractors
    - Behaviour in the weights, facts in the context: the most defensible general rule
  - A model fine-tuned for tool calling makes MCP work better
  - A RAG index served as an MCP search tool lets an agent retrieve again and again
- **Measure each layer separately**
  - Retrieval: was the right passage fetched?
  - Generation: did the answer stay faithful to it? RAGAS (2023) scores both without reference answers

---

## 8. What the evidence, read together, suggests

This is a reading, not a verdict. The editor decides what stands.

- **The question as asked is a category error**
  - MCP connects; fine-tuning and RAG supply knowledge
- **Fine-tuning: right for behaviour, wrong for facts**
  - The hallucination result makes the wrong use actively harmful
- **RAG: right for facts that are large, changing, private or need citing**
  - It fails mostly at the retrieval step, which is where effort pays
- **Tools: right for anything live or anything that acts**
  - MCP's open problems: context cost (falling fast) and security (not solved, maybe not solvable inside the protocol)
- **Long context + caching quietly wins when the knowledge is small and stable**
  - Routing per question between it and retrieval beats either alone
- **The pattern from Debate 008 continues**
  - More of what a deployed model knows arrives through its context and tools; the weights hold the skill of using them

---

## 9. Open forks — your call

**F1. Is the chapter a decision guide or a technical comparison?** The matrix and the decision tree are the guide; the sections are the comparison.

**F2. Should long context get its own chapter?** It is the contender the question left out, and it ties straight to the KV cache in Debate 004.

**F3. Do we run an experiment?** A few hundred new facts: LoRA fine-tuning vs plain RAG vs contextual RAG vs the whole set in a cached prompt, measuring accuracy and hallucination on held-out questions.

**F4. How deep on MCP's specification?** It changed a lot in July 2026 and keeps changing. Treat it as a stable idea, or track versions that date quickly?

**F5. How much of the security material?** Prompt injection and tool poisoning are arguably the biggest open problem here, and a field of their own.

**F6. Does agentic search count as RAG?** If a model that searches again and again through tools is still retrieval-augmented, RAG absorbs it; if not, it is a fifth position.

**F7. Deliverable shape.** Same as before?

---

## Cross-debate notes

Debate 004 is the cost side of section 5. Prompt caching is the KV cache kept across requests, and long context is expensive for the memory-bandwidth reason that chapter explains.

Debate 007 supplies RAG's engine. Retrieval is nearest-neighbour search over contextual embeddings, and the geometry problems that chapter describes are part of why keyword search beside vectors helps.

Debate 008 ended on capability moving outside the weights through retrieval and tools. This chapter is that claim in engineering form.

---

## Sources (plain text)

Lewis et al. *Retrieval-augmented generation for knowledge-intensive NLP tasks.* NeurIPS 2020. arXiv:2005.11401.

Hu et al. *LoRA: low-rank adaptation of large language models.* ICLR 2022. arXiv:2106.09685.

Dettmers et al. *QLoRA: efficient finetuning of quantized LLMs.* NeurIPS 2023. arXiv:2305.14314.

Ovadia et al. *Fine-tuning or retrieval? Comparing knowledge injection in LLMs.* 2023. arXiv:2312.05934.

Gekhman et al. *Does fine-tuning LLMs on new knowledge encourage hallucinations?* EMNLP 2024. arXiv:2405.05904.

Allen-Zhu, Li. *Physics of language models: part 3.1, knowledge storage and extraction.* 2023. arXiv:2309.14316.

Zhang et al. *RAFT: adapting language model to domain specific RAG.* 2024. arXiv:2403.10131.

Liu et al. *Lost in the middle.* TACL 2024. arXiv:2307.03172.

Hsieh et al. *RULER.* 2024. arXiv:2404.06654.

Li et al. *Retrieval augmented generation or long-context LLMs?* 2024. arXiv:2407.16833.

Berglund et al. *The reversal curse.* 2023. arXiv:2309.12288.

Biderman et al. *LoRA learns less and forgets less.* TMLR 2024. arXiv:2405.09673.

Edge et al. *GraphRAG.* 2024. arXiv:2404.16130.

Es et al. *RAGAS.* 2023. arXiv:2309.15217.

Schick et al. *Toolformer.* 2023. arXiv:2302.04761.

Yao et al. *ReAct.* ICLR 2023. arXiv:2210.03629.

Greshake et al. *Indirect prompt injection.* 2023. arXiv:2302.12173.

Anthropic. *Introducing the Model Context Protocol* (Nov 2024); *Introducing contextual retrieval* (Sep 2024); *Code execution with MCP* (Nov 2025); *Introducing advanced tool use* (Nov 2025).

Model Context Protocol. *Specification 2026-07-28* and release post, 28 July 2026.

Willison. *The lethal trifecta for AI agents.* June 2025.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**Fine-tuning**
- Hu et al. *LoRA.* arXiv:2106.09685.
- Dettmers et al. *QLoRA.* arXiv:2305.14314.
- Rafailov et al. *Direct preference optimization.* NeurIPS 2023. arXiv:2305.18290.
- Biderman et al. *LoRA learns less and forgets less.* arXiv:2405.09673.

**Retrieval**
- Lewis et al. *RAG.* arXiv:2005.11401.
- Karpukhin et al. *Dense passage retrieval.* EMNLP 2020. arXiv:2004.04906.
- Asai et al. *Self-RAG.* ICLR 2024. arXiv:2310.11511.
- Edge et al. *GraphRAG.* arXiv:2404.16130.

**Knowledge in the weights**
- Ovadia et al. *Fine-tuning or retrieval?* arXiv:2312.05934.
- Gekhman et al. *Fine-tuning on new knowledge and hallucination.* arXiv:2405.05904.
- Berglund et al. *The reversal curse.* arXiv:2309.12288.

**Long context**
- Liu et al. *Lost in the middle.* arXiv:2307.03172.
- Hsieh et al. *RULER.* arXiv:2404.06654.
- Li et al. *Self-Route.* arXiv:2407.16833.

**Tools, agents and MCP**
- Schick et al. *Toolformer.* arXiv:2302.04761.
- Yao et al. *ReAct.* arXiv:2210.03629.
- Patil et al. *Gorilla.* arXiv:2305.15334.
- The MCP specification and changelog, modelcontextprotocol.io.

**Security**
- Greshake et al. *Indirect prompt injection.* arXiv:2302.12173.
- Willison. *The lethal trifecta for AI agents.* 2025.

**Code**
- Hugging Face `peft` for LoRA and QLoRA; any vector store with BM25 beside it; the official MCP SDKs for Python and TypeScript.
