# Debate 009 — Fine-tuning vs RAG vs MCP

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** One changes the weights, one changes the prompt, and one is a protocol. The real question is where the knowledge should live.
**Category:** AI engineering
**Framing as asked:** "fine tuning vs rag vs mcp (include everything that is relevant to this debate)"

---

## 0. Framing: three answers to the question of where the knowledge lives

The question is usually asked as a menu, as if a team building on a language model picks one of three techniques. Two of the three are techniques and the third is a protocol, and the comparison only becomes useful once that is fixed.

Fine-tuning changes the **weights**. Whatever it teaches is stored in the parameters, it is available on every call without being sent, and it can only be changed by training again.

Retrieval-augmented generation changes the **prompt**. The model is untouched; at query time a search system finds passages and they are placed in the context window, so the knowledge lives in an index outside the model and arrives per request.

The Model Context Protocol changes the **plumbing**. It is a standard for how a model's host application discovers and calls outside tools and reads outside data, so it decides how capability outside the model is reached. It does not decide what is retrieved or how it is ranked. A RAG pipeline can be exposed through MCP as a search tool, and so can a database, a calendar or a code interpreter.

So the real axis is where a piece of knowledge or capability lives: in the weights, in the context, or behind a tool the model calls. There is also a fourth contender the menu leaves out. Context windows of hundreds of thousands to millions of tokens, together with prompt caching, mean a modest knowledge base can simply be pasted into every request, and any honest version of this debate has to say when that beats all three.

---

## 1. What each one is, precisely

**Fine-tuning** continues training a pretrained model on new examples. Supervised fine-tuning shows it input and output pairs; preference methods such as RLHF and DPO show it which of two outputs is better. Full fine-tuning updates every weight. Parameter-efficient methods update a small number: LoRA, from Hu and colleagues in 2021, freezes the model and learns a low-rank correction to selected weight matrices, often well under one percent of the parameter count, and QLoRA, from Dettmers and colleagues in 2023, does the same on a model quantised to four bits, which put fine-tuning of a 65-billion-parameter model on a single 48 GB GPU. The output is a new set of weights, or a small adapter that sits beside the old ones.

**RAG** was named by Lewis and colleagues in 2020, who joined a dense retriever to a sequence-to-sequence generator and trained them together. The version almost everyone runs now drops the joint training and keeps the pipeline: split documents into chunks, embed each chunk, store the vectors in an index, and at query time embed the question, fetch the nearest chunks, often rerank them with a stronger model, and place the survivors in the prompt with an instruction to answer from them. Each stage is a design decision. Chunk size, the embedding model, whether keyword search such as BM25 runs beside the vector search, how many chunks are kept and in what order are each worth measurable accuracy.

**MCP** was announced by Anthropic on 25 November 2024 as an open standard. A host application, such as a chat app or a coding agent, runs one client per server; each server exposes **tools** the model can call, **resources** the application can read, and **prompts** a user can pick, all over JSON-RPC 2.0. OpenAI adopted it in March 2025 and Google DeepMind soon after. In December 2025 Anthropic donated it to the Agentic AI Foundation, a fund under the Linux Foundation co-founded with Block and OpenAI. The specification has been revised in dated versions: OAuth-based authorisation and the Streamable HTTP transport in March 2025, structured tool output and elicitation in June 2025, and, in the version dated 28 July 2026, a stateless core with no session handshake, a formal extensions framework for Tasks and MCP Apps, and Sampling, Roots and Logging deprecated with a twelve-month window.

The economic argument for MCP is the integration count. Without a standard, every model application needs its own connector to every data source, so m applications and n sources cost m times n integrations. With one protocol the cost becomes m plus n, which is the same argument that made the Language Server Protocol win in code editors, and MCP borrowed much of that design.

---

## 2. The case for fine-tuning

The strongest case for fine-tuning is about behaviour, and on behaviour nothing else competes. A model that must always answer in a house format, use a domain's register, follow a long rubric, refuse a particular class of request or call tools in a particular way can be told so in every prompt, but the instruction costs tokens on every call and is followed imperfectly. Trained in, it costs nothing at inference and is followed far more reliably. Instruction tuning, the step that turned base language models into assistants, is itself fine-tuning, and so is everything that makes a model good at calling tools, which is why the MCP side of this debate quietly depends on it.

The second argument is cost and speed per call. A small model fine-tuned on a narrow task can match a large general model on that task, at a fraction of the price and latency, because the knowledge of what the task looks like no longer has to be carried in a long prompt. Distilling a large model's outputs into a small one is fine-tuning, and it is how many production systems get their margins.

The third argument is privacy of deployment. A fine-tuned open model can run entirely on a team's own hardware with no retrieval index and no outside calls, which matters where data cannot leave a building.

> Tangent: QLoRA's headline was fitting the fine-tuning of a 65-billion-parameter model on one 48 GB GPU, by training a small adapter on top of weights stored in four bits.

---

## 3. The case for RAG

The case for RAG starts where fine-tuning is weakest, which is facts.

The best direct test is Ovadia and colleagues, in 2023, who compared unsupervised fine-tuning against RAG for injecting knowledge into a model, on both facts the model had seen in pretraining and facts it had not. RAG won consistently in both cases, and fine-tuning struggled to teach genuinely new facts at all. Their one partial remedy was exposing the model to many paraphrases of each fact, which matches Allen-Zhu and Li's finding, in their 2023 study of knowledge storage, that a fact is only extractable later if it appeared in varied forms during training. A single document read once teaches a model very little.

Gekhman and colleagues, at EMNLP 2024, found something worse. Fine-tuning examples that introduce facts the model did not already know are learned much more slowly than examples consistent with what it knows, and once they are learned, the model's tendency to hallucinate rises roughly linearly with them. Their reading is that fine-tuning mostly teaches a model to use knowledge it already has, so feeding it new facts that way teaches it to answer confidently beyond what it knows.

The structural arguments are just as strong. Retrieved knowledge can be updated by changing a document, and deleted by removing one, which matters for legal deletion requests and for anything that changes weekly. Retrieval can respect permissions per user, because the index can filter by who is asking, whereas weights cannot forget for one user and remember for another. And a retrieved answer can cite its passage, which is the only cheap way to let a person check the model.

---

## 4. The case for MCP and tools

The case for tools is that some knowledge should never be stored at all, in weights or in an index. Today's calendar, a stock level, the current state of a repository or the result of running a query are only correct at the moment they are read, so the right design is for the model to ask for them when it needs them. Tools also do what neither of the other two can do at all, which is act: send the message, file the ticket, run the test.

This is an old idea with a new standard. Toolformer, in 2023, taught a model to decide when to call an API; ReAct, in 2022, interleaved reasoning with actions; Gorilla, in 2023, fine-tuned a model specifically to write correct API calls. MCP's contribution is to make the connection portable, so that a server written once works in every host that speaks the protocol, and adoption followed: by mid-2026 more than ten thousand servers were reported in production use.

There is also a sense in which tools subsume RAG. Classical RAG retrieves once, before the model starts, using the user's words as the query. An agent with a search tool can decide what to search for, read the results, notice what is missing and search again, which is retrieval with the model in the loop. Many coding agents rely on this kind of search over files, and it is a real challenge to the fixed pipeline.

---

## 5. The fourth contender: long context and prompt caching

If the knowledge base is small enough, the cheapest system has no retriever and no training at all. Anthropic's own retrieval guidance, from September 2024, says that a knowledge base under about 200,000 tokens, roughly 500 pages, can be placed whole in the prompt, and that prompt caching makes this practical, with latency cut by more than half and cost by up to 90% on the cached part. Caching works because the model's attention state for an unchanged prefix, the KV cache from Debate 004, can be stored and reused across requests instead of being recomputed.

The limits are real. Liu and colleagues, in *Lost in the middle* (2023), found that models use information at the start and end of a long context much better than information in the middle. RULER, from Hsieh and colleagues in 2024, found that the effective context of many models, the length at which they still pass harder tasks than needle retrieval, is far shorter than the advertised window. And cost still scales with every token sent, cached or not.

The comparison has been run directly. Li and colleagues, in 2024, found that long-context models given the whole document beat RAG on average when resources allow, while RAG is far cheaper, and proposed Self-Route, which lets the model decide per question whether retrieved chunks are enough or the full context is needed. That cut cost substantially while keeping most of the long-context accuracy, and it is a good template for the whole debate: the answer is a routing decision, made per query.

> Tangent: prompt caching is the KV cache from Debate 004 kept between requests. A cached prefix costs a tenth of the normal input price on some APIs, because the expensive part, the attention state, was already computed.

---

## 6. Where each one fails

Each approach has a characteristic failure, and choosing well is mostly a matter of knowing which failure a system can tolerate.

Fine-tuning forgets and overreaches. Training on a narrow task degrades unrelated abilities, a pattern called catastrophic forgetting; Biderman and colleagues, in 2024, found that LoRA learns less than full fine-tuning and also forgets less, which is a trade-off rather than a fix. Facts learned by fine-tuning also generalise poorly: the reversal curse, from Berglund and colleagues in 2023, showed that a model trained on "A is B" often cannot answer "who is B". And on top of the hallucination effect above, every update means retraining and re-evaluating.

RAG fails at retrieval more often than at generation. If the right chunk is not fetched, the model either answers from memory or says nothing useful, and chunking routinely strips the context that made a passage findable. Anthropic's contextual retrieval work measured this: prepending a short, model-written description of where each chunk sits in its document, and running BM25 beside the embeddings, cut the top-20 retrieval failure rate by 49%, and adding a reranker took the cut to 67%. Questions that need the whole corpus, such as what the main themes across all documents are, defeat nearest-neighbour retrieval entirely, which is the problem GraphRAG, from Edge and colleagues in 2024, was built for.

MCP fails at scale and at trust. Every connected tool's definition traditionally sits in the context window, so a host with many servers can spend tens of thousands of tokens before reading the request. Anthropic measured a set of servers costing about 77,000 tokens of definitions, cut to about 8,700 by letting the model search for tools on demand, which also raised accuracy on MCP evaluations for its models; separately, letting the model write code that calls tools, instead of calling them one at a time, cut one workflow from 150,000 tokens to 2,000. The trust problem is harder. A tool's output is text the model reads, so a web page, an email or a malicious tool description can carry instructions, which is indirect prompt injection, described by Greshake and colleagues in 2023. Researchers showed tool poisoning against MCP specifically in April 2025. Simon Willison's lethal trifecta, from June 2025, names the dangerous combination: private data, untrusted content and a way to send data out, all in one agent. MCP standardises the connection and leaves this problem with whoever composes the tools.

---

## 7. How they combine, and how to choose

In practice the three are layers rather than rivals, and the strongest systems use all of them.

RAFT, from Zhang and colleagues in 2024, fine-tunes a model specifically to answer from retrieved documents that include distractors, so the training teaches the reading skill while retrieval supplies the facts. That division of labour, behaviour in the weights and facts in the context, is the most defensible general rule the literature supports. A model fine-tuned for reliable tool calling makes MCP work better. A RAG index served through an MCP search tool lets an agent retrieve iteratively. And prompt caching makes a large fixed instruction block, or a small knowledge base, cheap enough to send every time.

| Need | Fine-tuning | RAG | Tools via MCP | Long context + cache |
|---|---|---|---|---|
| Teach a format, style or policy | best | weak | no | fair, costs tokens |
| Add facts the model has never seen | poor, can raise hallucination | best | good | good if small |
| Facts that change daily | poor | good | best | good if small |
| Cite the source | no | best | good | good |
| Per-user permissions | no | good | best | per request |
| Take actions | no | no | best | no |
| Cost per call | lowest | low to medium | depends on tool use | high, cut by caching |
| Effort to update | retrain | re-index | change the server | edit the prompt |
| Whole-corpus questions | no | weak | depends | best if it fits |

Two questions settle most real cases. First, is the gap in behaviour or in knowledge: behaviour points to fine-tuning or to a better prompt, knowledge points away from it. Second, how fast does the knowledge change, and does it fit in a window: small and stable means long context with caching, large or changing means retrieval, and live or actionable means a tool.

None of this can be decided without measurement. Retrieval needs its own evaluation, recall of the right passage, separately from the answer; RAGAS, from Es and colleagues in 2023, proposed reference-free scores for faithfulness to the retrieved context and relevance of the answer, and those are the numbers that show which layer is failing.

---

## 8. What the evidence, read together, suggests

This is a reading, not a verdict. The editor decides what stands.

The comparison as asked is a category error, because MCP is a connection standard and the other two are ways of getting knowledge to a model. Once corrected, the evidence is unusually consistent. Fine-tuning is the right tool for behaviour and the wrong one for facts, and the hallucination result makes the wrong use actively harmful. Retrieval is the right tool for facts that are large, changing, private or need citing, and it fails mostly at the retrieval step, which is where effort pays. Tools are the right answer for anything live or anything that acts, and MCP's open problems are context cost, which is being engineered down quickly, and security, which is not solved and may not be solvable inside the protocol. Long context with caching quietly wins whenever the knowledge is small and stable, and routing between it and retrieval per query beats either alone.

The deeper pattern matches Debate 008's closing point that capability is moving outside the weights. Each year more of what a deployed model knows arrives through its context and its tools, and the weights increasingly hold the skill of using them.

---

## 9. Open forks — your call

**F1. Is the chapter a decision guide or a technical comparison?** The table is the decision guide; the sections are the comparison. They want different lengths and a decision guide would drop most of the history.

**F2. Should long context get its own chapter?** It is the contender the question left out, the effective-context results contradict the marketing, and it ties directly to the KV cache in Debate 004.

**F3. Do we run an experiment?** The cheapest useful one: a few hundred new facts, then compare LoRA fine-tuning, plain RAG, contextual RAG and the whole set in a cached prompt, measuring accuracy and hallucination on held-out questions. It would reproduce Ovadia and Gekhman at small scale.

**F4. How deep on MCP's specification?** The protocol changed substantially in July 2026 and keeps changing. The chapter can treat it as a stable idea or track the versions, which dates quickly.

**F5. How much of the security material?** Prompt injection and tool poisoning are arguably the most important open problem in this whole area, and also a separate field.

**F6. Does agentic search count as RAG?** If a model that searches iteratively through tools is still retrieval-augmented, the RAG section should absorb it; if not, it is a fourth position.

**F7. Deliverable shape.** Same as before?

---

## Cross-debate notes

Debate 004 is the cost side of section 5. Prompt caching is the KV cache kept across requests instead of within one, and the reason long context is expensive is the memory-bandwidth problem that chapter is about.

Debate 007 supplies RAG's engine. Retrieval is nearest-neighbour search over contextual embeddings, and the anisotropy problems that chapter describes are part of why hybrid keyword and vector search beats vectors alone.

Debate 008 ended on capability moving outside the weights through retrieval and tool use. This chapter is that claim in engineering form.

---

## Sources (plain text)

Lewis et al. *Retrieval-augmented generation for knowledge-intensive NLP tasks.* NeurIPS 2020. arXiv:2005.11401.

Hu et al. *LoRA: low-rank adaptation of large language models.* ICLR 2022. arXiv:2106.09685.

Dettmers, Pagnoni, Holtzman, Zettlemoyer. *QLoRA: efficient finetuning of quantized LLMs.* NeurIPS 2023. arXiv:2305.14314.

Ovadia, Brief, Mishaeli, Elisha. *Fine-tuning or retrieval? Comparing knowledge injection in LLMs.* 2023. arXiv:2312.05934.

Gekhman et al. *Does fine-tuning LLMs on new knowledge encourage hallucinations?* EMNLP 2024. arXiv:2405.05904.

Allen-Zhu, Li. *Physics of language models: part 3.1, knowledge storage and extraction.* 2023. arXiv:2309.14316.

Zhang et al. *RAFT: adapting language model to domain specific RAG.* 2024. arXiv:2403.10131.

Liu et al. *Lost in the middle: how language models use long contexts.* TACL 2024. arXiv:2307.03172.

Hsieh et al. *RULER: what's the real context size of your long-context language models?* 2024. arXiv:2404.06654.

Li et al. *Retrieval augmented generation or long-context LLMs? A comprehensive study and hybrid approach.* EMNLP 2024 industry track. arXiv:2407.16833.

Berglund et al. *The reversal curse: LLMs trained on "A is B" fail to learn "B is A".* 2023. arXiv:2309.12288.

Biderman et al. *LoRA learns less and forgets less.* TMLR 2024. arXiv:2405.09673.

Edge et al. *From local to global: a graph RAG approach to query-focused summarization.* 2024. arXiv:2404.16130.

Es, James, Espinosa-Anke, Schockaert. *RAGAS: automated evaluation of retrieval augmented generation.* 2023. arXiv:2309.15217.

Schick et al. *Toolformer: language models can teach themselves to use tools.* 2023. arXiv:2302.04761.

Yao et al. *ReAct: synergizing reasoning and acting in language models.* ICLR 2023. arXiv:2210.03629.

Patil et al. *Gorilla: large language model connected with massive APIs.* 2023. arXiv:2305.15334.

Greshake et al. *Not what you've signed up for: compromising real-world LLM-integrated applications with indirect prompt injection.* 2023. arXiv:2302.12173.

Anthropic. *Introducing the Model Context Protocol.* 25 November 2024.

Anthropic. *Introducing contextual retrieval.* 19 September 2024.

Anthropic. *Code execution with MCP.* 4 November 2025.

Anthropic. *Introducing advanced tool use.* 24 November 2025.

Model Context Protocol. *Specification, version 2026-07-28,* and release post, 28 July 2026.

Willison. *The lethal trifecta for AI agents.* June 2025.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**Fine-tuning**
- Hu et al. *LoRA.* arXiv:2106.09685.
- Dettmers et al. *QLoRA.* arXiv:2305.14314.
- Rafailov et al. *Direct preference optimization.* NeurIPS 2023. arXiv:2305.18290.
- Biderman et al. *LoRA learns less and forgets less.* arXiv:2405.09673.
- Gekhman et al. *Fine-tuning on new knowledge and hallucination.* arXiv:2405.05904.

**Retrieval**
- Lewis et al. *RAG.* arXiv:2005.11401.
- Karpukhin et al. *Dense passage retrieval for open-domain question answering.* EMNLP 2020. arXiv:2004.04906.
- Asai et al. *Self-RAG: learning to retrieve, generate, and critique through self-reflection.* ICLR 2024. arXiv:2310.11511.
- Edge et al. *GraphRAG.* arXiv:2404.16130.
- Anthropic. *Introducing contextual retrieval.* 2024.

**Knowledge in the weights**
- Ovadia et al. *Fine-tuning or retrieval?* arXiv:2312.05934.
- Allen-Zhu, Li. *Physics of language models, part 3.1.* arXiv:2309.14316.
- Berglund et al. *The reversal curse.* arXiv:2309.12288.

**Long context**
- Liu et al. *Lost in the middle.* arXiv:2307.03172.
- Hsieh et al. *RULER.* arXiv:2404.06654.
- Li et al. *RAG or long-context LLMs? (Self-Route).* arXiv:2407.16833.

**Tools, agents and MCP**
- Schick et al. *Toolformer.* arXiv:2302.04761.
- Yao et al. *ReAct.* arXiv:2210.03629.
- Patil et al. *Gorilla.* arXiv:2305.15334.
- The MCP specification and its changelog, modelcontextprotocol.io.
- Anthropic. *Code execution with MCP* and *Introducing advanced tool use.* 2025.

**Security**
- Greshake et al. *Indirect prompt injection.* arXiv:2302.12173.
- Willison. *The lethal trifecta for AI agents.* 2025.

**Code**
- Hugging Face `peft` for LoRA and QLoRA; any vector store with BM25 beside it for hybrid retrieval; the official MCP SDKs for Python and TypeScript.
