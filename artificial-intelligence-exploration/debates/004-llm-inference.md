# Debate 004 — Where does LLM inference speed come from?

**Status:** open — draft 0.3
**Opened:** 2026-10-23
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** vLLM, the KV cache and attention are one story, and four camps fight over its ending. One says the GPU is full, one says it moves too many bytes, one says the model is the wrong shape, one says the GPU is idle. All four have the receipts.
**Category:** AI systems
**Framing as asked:** "What is vLLM?" and "What is KV cache and attention?", recast as the fight over where serving speed actually comes from

---

## 0. The motion: what makes a language model answer fast?

::: lanes
title: The four camps
The Memory Managers | vLLM, PagedAttention, prefix sharing || "The GPU isn't slow. It's full. Stop wasting the memory."
The Kernel Writers | FlashAttention, IO-aware kernels || "FLOPs are not time. Bytes moved are."
The Architects | MQA, GQA, MLA || "Don't manage the cache. Shrink it before it exists."
The Schedulers | continuous batching, Orca, disaggregation || "An idle GPU is the real waste. Keep it fed every step."
caption: All four agree on one fact: a model generating text spends most of its time waiting on memory. They disagree on which wait to kill.
:::

- **The shared ground, before the fighting starts**
  - Attention: every token makes a query, compares it to the keys of earlier tokens, and takes a weighted blend of their values
  - The KV cache: during generation, the keys and values of past tokens are stored so they are never recomputed
    - It is exact memoisation; output tokens are identical with or without it
    - It turns a compute problem into a memory problem: the cache grows with every token and is read in full at every step
  - Two phases with opposite bottlenecks
    - Prefill (reading the prompt) is matrix times matrix: compute-bound
    - Decode (writing the answer) is one token at a time, matrix times vector: memory-bound
- **The rules of this debate**
  - Every number is from a named paper or is arithmetic you can redo below
  - No camp is allowed to claim another camp's speedup

---

## 1. The weapons each camp brings

::: flow
title: The Memory Managers' weapon: PagedAttention
Request's KV cache -> Cut into fixed-size *blocks* -> Block table :: logical to physical, like OS paging -> Blocks anywhere in GPU memory -> Shared blocks for shared prefixes
:::

::: flow
title: The Kernel Writers' weapon: FlashAttention
Q, K, V in slow HBM -> Load a *tile* into fast on-chip SRAM -> Compute scores + online softmax :: never write the N×N matrix -> Write only the output -> Recompute in backward pass
:::

::: flow
title: The Architects' weapon: fewer key/value heads
Multi-head (MHA) :: one K/V head per query head -> Grouped-query (GQA) :: a group shares one -> Multi-query (MQA) :: all share one -> *Latent (MLA)* :: cache one compressed vector
:::

::: flow
title: The Schedulers' weapon: continuous batching
Requests arrive -> Batch formed per *decoding step*, not per request -> Finished request leaves at once -> New request joins next step -> Prefill and decode on separate GPUs :: disaggregation
:::

- **PagedAttention / vLLM:** Kwon and colleagues, SOSP 2023 (an operating-systems venue, not an ML one)
- **FlashAttention:** Dao and colleagues, NeurIPS 2022; version 2 in 2023, version 3 for H100 in 2024
- **MQA:** Shazeer, 2019. **GQA:** Ainslie and colleagues, 2023. **MLA:** DeepSeek-V2, 2024
- **Iteration-level scheduling:** Orca, Yu and colleagues, OSDI 2022; disaggregation: DistServe and Splitwise, 2024

> Tangent: PagedAttention is roughly sixty years old. Virtual memory paging came from the Atlas computer in the early 1960s; the vLLM paper's move was mapping pages to blocks, bytes to tokens and processes to requests.

---

## 2. Round 1: opening statements

The arithmetic everyone argues over. KV cache bytes = 2 (keys and values) × 2 bytes (16-bit) × layers × key/value heads × head size × tokens.

::: bars
title: One 32,768-token conversation on a Llama-3-70B-shaped model (80 layers, head size 128, 16-bit)
caption: Arithmetic from the formula above. 70B weights at 16 bits are 140 GB on their own.
If it used full multi-head attention (64 K/V heads) | 85.9 | 85.9 GB
The whole memory of one H100 | 80 | 80 GB
*As shipped, grouped-query (8 K/V heads) | 10.7 | 10.7 GB
*Multi-query (1 K/V head) | 1.34 | 1.34 GB
:::

::: argue
side: left
camp: The Memory Managers
claim: Before vLLM, most of the KV cache memory you paid for held nothing.
+ Existing systems used only **20.4% to 38.2%** of KV cache memory for real token states (Kwon, 2023)
+ The rest was reserved for tokens that might come, or lost to fragmentation; paging cuts waste to under 4%
+ More free memory means a bigger batch, and a bigger batch means **2 to 4×** the throughput of FasterTransformer and Orca at the same latency
+ Beam search shares blocks across beams: up to **66.3%** memory saved on ShareGPT traffic
:::

::: argue
side: right
camp: The Kernel Writers
claim: The fastest attention does more arithmetic than the slow one. That should end the argument.
+ GPT-2 medium on an A100: FlashAttention ran **75.2 GFLOPs** against standard attention's 66.6, and finished in **7.3 ms** instead of 41.7
+ The difference: **4.4 GB** of memory traffic instead of 40.3 GB
+ 3× faster GPT-2 training at 1K tokens, 15% faster BERT-large than the MLPerf 1.1 record (Dao, 2022)
+ FlashAttention-3 hits **740 TFLOPs/s** on an H100, 75% of the chip
:::

::: argue
side: left
camp: The Architects
claim: Every system trick works on the cache the model hands it. We decide how big that cache is.
+ Llama 3 70B with 8 key/value heads carries **8×** less cache than the same model with 64
+ GQA can be retrofitted to an existing multi-head model with about **5%** of the original pretraining compute (Ainslie, 2023)
+ DeepSeek-V2's latent attention cut the KV cache by **93.3%** against DeepSeek 67B and raised maximum generation throughput **5.76×**
:::

::: argue
side: right
camp: The Schedulers
claim: Decoding one request at a time leaves a GPU almost entirely idle. Batching is the only lever that touches that.
+ At batch size 1, each 2-byte weight is used for about 2 FLOPs: roughly **1 FLOP per byte**
+ An H100 needs about **295 FLOPs per byte** (989 TFLOPS ÷ 3.35 TB/s) before compute becomes the limit
+ Orca's iteration-level scheduling: **36.9×** the throughput of FasterTransformer on GPT-3 175B at the same latency
+ DistServe, splitting prefill and decode onto different GPUs: **7.4×** more requests served
:::

::: stats
title: The roofline in three numbers (H100 SXM, 16-bit)
~1 FLOP/byte | decoding one sequence: every weight read is used once
~295 FLOPs/byte | where the H100 stops waiting on memory
42 ms | minimum time to stream 140 GB of 70B weights once at 3.35 TB/s, so about 24 tokens a second
:::

---

## 3. Round 2: the attacks

::: round
The Architects attack the Memory Managers
:::

::: argue
side: left
camp: The Architects
target: The Memory Managers
claim: Paging doesn't shrink a single byte. You're rearranging furniture in a house that's too small.
+ A 32K-token conversation on a full multi-head 70B is 85.9 GB with zero waste. No allocator fixes that.
+ At Llama 3.1's 128K window, even the shipped GQA cache is **42.9 GB** for one sequence
+ Our 8× and 93.3% reductions apply before any allocator runs, and stack with it
:::

::: versus
title: Two ways to free memory
@ Paging (Memory Managers)
+ Recovers the 60 to 80% lost to reservation and fragmentation
+ Works on any model, no retraining
- Cannot go below the true cache size
- Adds a block-table lookup inside attention
@ Fewer K/V heads (Architects)
+ Shrinks the true cache size itself, 8× or more
+ Speeds every system, not one engine
- Needs training or uptraining
- MQA costs quality; GQA was invented to buy it back
:::

::: round
The Memory Managers attack the Kernel Writers
:::

::: argue
side: right
camp: The Memory Managers
target: The Kernel Writers
claim: FlashAttention never touched the thing that limits serving. The cache is exactly as big after it as before.
+ It avoids writing the N×N score matrix; the stored keys and values are unchanged
+ Its headline wins (GPT-2, BERT) are training and prefill, where the whole sequence is known
+ In decode there is one query row, so the score matrix it avoids is tiny; what costs is reading the cache
:::

::: round
The Schedulers attack everyone
:::

::: argue
side: mid
camp: The Schedulers
target: All three other camps
claim: Every one of your wins turns into speed only through us.
+ The Memory Managers free memory. That memory is worth nothing until a scheduler fills it with more requests.
+ The Architects shrink the cache. Same: the payoff is a larger batch.
+ vLLM's own 2 to 4× comes from paging **plus** continuous batching; the paper builds on Orca
:::

::: bars
title: FLOPs per byte of weights in one decode step, by batch size
caption: Arithmetic: weights read once per step are shared by the whole batch, so FLOPs per byte of weights grows with batch size. The H100's ridge is about 295.
Batch 1 | 1 | ~1 FLOP/byte
Batch 16 | 16 | ~16
Batch 64 | 64 | ~64
*Batch 256 | 256 | ~256, near the ridge
:::

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Kernel Writers
claim: Decode is a kernel problem too, and kernels solved it.
+ Flash-Decoding (Dao and colleagues, 2023) splits the cache read across the GPU's cores, up to **8×** faster generation on very long sequences
+ PagedAttention itself is a custom attention kernel that reads non-contiguous blocks. The Memory Managers wrote a kernel.
+ FlashAttention-2 roughly doubled version 1, reaching 50 to 73% of an A100's peak
:::

::: argue
side: left
camp: The Memory Managers
claim: Shrinking the cache helps. Sharing it helps in a way shrinking never can.
+ Parallel samples and beam candidates point at the same physical blocks: 44.3% to 66.3% memory saved on beam search over ShareGPT
+ SGLang's RadixAttention keeps shared prefixes in a tree across requests: up to **6.4×** higher throughput
+ LMSYS cut the GPUs serving Vicuna by **50%** after switching to vLLM (2023)
:::

::: argue
side: right
camp: The Architects
claim: The Schedulers' batch hits a wall we're the only ones who move.
+ Weight reads are shared across a batch. Cache reads are not: every sequence reads its own cache.
+ So as batch grows, attention over the cache stays memory-bound while the weight matmuls catch up
+ Only fewer K/V heads or a latent cache cut that per-sequence cost
:::

::: bars
title: The Architects' chart: the cache outgrows the model
caption: Llama 3 8B (32 layers, 8 K/V heads, head size 128) at 8,192 tokens per sequence, 16-bit. Arithmetic.
Weights | 16 | 16 GB
KV cache, batch 8 | 8.6 | 8.6 GB
*KV cache, batch 32 | 34.4 | 34.4 GB, more than twice the model
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The speculative decoders
claim: All four camps assume one token per step. Break that, and the "wasted" compute is the answer.
+ A small draft model guesses several tokens; the big model checks them all in one pass, which costs about the same as one step because decode is memory-bound
+ Outputs follow exactly the same distribution as the big model alone
+ Leviathan and colleagues (2023): **2 to 3×** faster on T5-XXL; Chen and colleagues (2023): 2 to 2.5× on Chinchilla 70B
+ So is the bottleneck memory, or the habit of producing one token at a time?
:::

::: argue
side: mid
camp: The blur between camps
claim: The camps are one stack, and vLLM is all four of them.
+ vLLM ships PagedAttention (memory), FlashAttention kernels (kernels), runs GQA models (architecture) and does continuous batching (scheduling)
+ vAttention (2024) argues you can drop the custom paging and use the GPU's own virtual-memory support instead
+ If paging can be removed and the speed stays, what exactly did the Memory Managers win?
:::

::: argue
side: mid
camp: The road not taken
claim: The camp that cut the most FLOPs lost.
+ Sparse and low-rank attention cut attention compute to near-linear in length
+ Many showed no wall-clock speedup over standard attention, which the FlashAttention paper names as the gap it set out to close
+ The same lesson as the Kernel Writers' 75 vs 66 GFLOPs: arithmetic saved is not time saved
:::

::: lanes
title: Where the lines blurred
Memory ↔ kernels | PagedAttention is a kernel || The Memory Managers' weapon only works because someone wrote attention that reads scattered blocks.
Architecture ↔ scheduling | smaller cache, bigger batch || The Architects' gain is cashed in by the Schedulers.
Memory-bound ↔ compute-bound | speculative decoding || Spare compute during decode is turned into extra tokens per step.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | Memory Managers | Kernel Writers | Architects | Schedulers
Long prompts, fast prefill | 1 | 3! | 1 | 1
Many users at once | 2 | 1 | 2 | 3! ~ batching
Very long contexts per user | 1 | 2 | 3! | 0
Shared prefixes, beams, samples | 3! | 0 | 0 | 1
No retraining allowed | 3! | 3! | 0 | 3!
Training speed | 0 | 3! | 1 | 0
Low latency for one user | 0 | 2 | 1 | 1 ~ disaggregation
caption: Filled dots: how much the camp's weapon helps that need. Green: the winner of the row. Speculative decoding, the fifth voice, would win the last row outright.
:::

::: flow
title: What a modern serving stack actually runs: all four at once
*Architects* :: GQA or MLA model -> *Kernel Writers* :: FlashAttention prefill, Flash-Decoding -> *Memory Managers* :: paged, shared cache -> *Schedulers* :: continuous batching, split prefill and decode -> Tokens
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If vLLM is all four camps at once, what is vLLM?**
  - A memory manager and scheduler around a model it doesn't change. Is that the whole answer to "what is vLLM"?
- **If the fastest attention does more arithmetic, should anyone still count FLOPs?**
  - Every efficiency paper reports them. Should they report bytes moved instead?
- **If speculative decoding makes memory-bound decode useful, did the memory wall stop being a wall?**
  - Or did it just move the problem to how good the draft model is?
- **If the Architects keep shrinking the cache, do the Memory Managers run out of waste to recover?**
  - At 93.3% smaller, is paging still worth its complexity?
- **Is this machine learning at all?**
  - The paper that started vLLM appeared at SOSP, an operating-systems conference

---

## 8. Open forks — your call

**F1. Which camp gets the deep dive?** Memory, kernels, architecture or scheduling; one done properly beats four done thinly.

**F2. Does speculative decoding become a fifth camp?** It argues with all four and could carry its own round.

**F3. Do we run an experiment?** A short script that computes KV cache size and FLOPs per byte across models, batch sizes and context lengths, and plots the roofline.

**F4. How far into cache quantisation?** Storing the cache in 8 or 4 bits is another way to shrink it, with its own fights about accuracy and kernels.

**F5. Do we compare serving engines?** vLLM, SGLang, TensorRT-LLM and TGI trade throughput, latency and hardware support differently.

**F6. How much attention mathematics?** Multiple heads, masking, positional encoding and the reason for the square-root scaling could each get a card.

**F7. Deliverable shape.** Keep this argued format, matching Debate 009?

---

## Cross-debate notes

Debate 009 is where this cache comes back as money. Prompt caching, the Long-Context camp's weapon there, is the KV cache kept across requests, and its discount exists because prefill is the expensive, compute-bound phase this debate describes.

Debate 012 is the Architects' extreme. A state-space model keeps a fixed-size state instead of a growing cache, which is the cache-shrinking argument taken to the end.

Debate 018 is the same memory wall fought with precision: a big model at 4 bits moves a quarter of the bytes, which in a memory-bound decode is close to a quarter of the time.

---

## Sources (plain text)

Vaswani et al. *Attention is all you need.* NeurIPS 2017. arXiv:1706.03762.

Kwon et al. *Efficient memory management for large language model serving with PagedAttention.* SOSP 2023. arXiv:2309.06180.

vLLM team. *vLLM: easy, fast, and cheap LLM serving with PagedAttention.* Blog post, 20 June 2023.

Dao, Fu, Ermon, Rudra, Ré. *FlashAttention: fast and memory-efficient exact attention with IO-awareness.* NeurIPS 2022. arXiv:2205.14135.

Dao. *FlashAttention-2.* 2023. arXiv:2307.08691.

Shah et al. *FlashAttention-3.* 2024. arXiv:2407.08608.

Dao, Haziza, Massa, Sizov. *Flash-Decoding for long-context inference.* Stanford CRFM blog, October 2023.

Shazeer. *Fast transformer decoding: one write-head is all you need.* 2019. arXiv:1911.02150.

Ainslie et al. *GQA: training generalized multi-query transformer models from multi-head checkpoints.* EMNLP 2023. arXiv:2305.13245.

DeepSeek-AI. *DeepSeek-V2.* 2024. arXiv:2405.04434.

Yu et al. *Orca: a distributed serving system for transformer-based generative models.* OSDI 2022.

Zhong et al. *DistServe: disaggregating prefill and decoding.* OSDI 2024. arXiv:2401.09670.

Zheng et al. *SGLang: efficient execution of structured language model programs.* NeurIPS 2024. arXiv:2312.07104.

Prabhu et al. *vAttention: dynamic memory management for serving LLMs without PagedAttention.* 2024. arXiv:2405.04437.

Leviathan, Kalman, Matias. *Fast inference from transformers via speculative decoding.* ICML 2023. arXiv:2211.17192.

Chen et al. *Accelerating large language model decoding with speculative sampling.* 2023. arXiv:2302.01318.

Williams, Waterman, Patterson. *Roofline: an insightful visual performance model.* CACM 2009.

Pope et al. *Efficiently scaling transformer inference.* MLSys 2023. arXiv:2211.05102.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Memory Managers' reading list**
- Kwon et al. *PagedAttention / vLLM.* arXiv:2309.06180.
- Zheng et al. *SGLang (RadixAttention).* arXiv:2312.07104.
- Prabhu et al. *vAttention.* arXiv:2405.04437.
- Sheng et al. *FlexGen: high-throughput generative inference with a single GPU.* ICML 2023. arXiv:2303.06865.

**The Kernel Writers' reading list**
- Dao et al. *FlashAttention.* arXiv:2205.14135.
- Dao. *FlashAttention-2.* arXiv:2307.08691.
- Shah et al. *FlashAttention-3.* arXiv:2407.08608.
- Milakov, Gimelshein. *Online normalizer calculation for softmax.* 2018. arXiv:1805.02867. (The trick that makes tiling exact.)

**The Architects' reading list**
- Shazeer. *MQA.* arXiv:1911.02150.
- Ainslie et al. *GQA.* arXiv:2305.13245.
- DeepSeek-AI. *DeepSeek-V2 (multi-head latent attention).* arXiv:2405.04434.
- Hooper et al. *KVQuant.* NeurIPS 2024. arXiv:2401.18079.
- Liu et al. *KIVI: 2-bit KV cache quantization.* ICML 2024. arXiv:2402.02750.

**The Schedulers' reading list**
- Yu et al. *Orca.* OSDI 2022.
- Agrawal et al. *Sarathi: piggybacking decodes with chunked prefills.* 2023. arXiv:2308.16369.
- Zhong et al. *DistServe.* arXiv:2401.09670.
- Patel et al. *Splitwise: phase splitting for LLM inference.* ISCA 2024. arXiv:2311.18677.

**The arguments that confuse everyone**
- Leviathan et al. *Speculative decoding.* arXiv:2211.17192.
- Chen et al. *Speculative sampling.* arXiv:2302.01318.
- Zhang et al. *H2O: heavy-hitter oracle (evicting KV entries).* NeurIPS 2023. arXiv:2306.14048.
- Xiao et al. *StreamingLLM: attention sinks.* ICLR 2024. arXiv:2309.17453.
- Tay et al. *Efficient transformers: a survey.* ACM Computing Surveys 2022. arXiv:2009.06732.
