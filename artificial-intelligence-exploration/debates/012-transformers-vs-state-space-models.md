# Debate 012 — Transformers vs state-space models

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** One side keeps every word it has ever read and looks back at all of them. The other carries a small notebook and rewrites it as it goes. The notebook is far cheaper. The question is what it forgets.
**Category:** Architecture
**Framing as asked:** "add as many ai debates that you deem worthy", simple yet definitive, argued, not summarised

---

## 0. The motion: should a model remember everything, or remember a summary?

::: lanes
title: The three camps
The Attenders | transformers, attention, KV cache || "Keep every token. Look back at any of them, exactly."
The Compressors | S4, Mamba, RWKV, DeltaNet || "Carry a fixed-size state. A million tokens cost the same per step as ten."
The Hybridists | Jamba, Qwen3-Next, Kimi Linear, Nemotron || "Mostly recurrent, a little attention, placed where it counts."
caption: Attention's memory grows with every token read. A state-space model's memory stays the same size forever.
:::

- **What is at stake**
  - Attention compares each new token with every earlier one, so the work grows with the square of the length in training
  - At generation time, attention keeps a cache of every earlier token (the KV cache from Debate 004), which grows without limit
  - A state-space model (SSM) folds the past into a fixed-size state, so each new token costs the same
- **The rules of this debate**
  - Each camp argues to win, with real results and named sources
  - Nothing below is invented to make a side look good
  - There is no referee at the end

---

## 1. The weapons each camp brings

::: flow
title: The Attenders' weapon
New token -> Query -> *Compare with every earlier key* :: the KV cache grows with the context -> Weighted mix of earlier values -> Next layer
:::

::: flow
title: The Compressors' weapon
New token -> *Update a fixed-size state* :: selective: the input decides what to keep and what to forget -> Read the output from the state -> Next layer
:::

::: flow
title: The Hybridists' weapon
Tokens -> 3 linear-recurrent layers -> *1 full attention layer* -> Repeat 12 times :: Qwen3-Next's 48 layers -> Output
:::

- **Attention**
  - Vaswani and colleagues (Google, June 2017): "Attention is all you need"
  - GPT, BERT and nearly every large language model since have been built on it
- **State-space models and linear recurrence**
  - S4 (Gu, Goel and Ré, 2021): the first model to solve Path-X, a 16,000-step task where all earlier models failed
  - RWKV (2023): a recurrent network scaled to 14B parameters, "by far the largest dense RNN ever trained"
  - Mamba (Gu and Dao, December 2023): made the state update depend on the input, so it can choose what to remember
  - Mamba-2 (Dao and Gu, May 2024): "state space duality"; its core layer is 2 to 8x faster than Mamba's
  - Gated DeltaNet (2024): a linear-attention layer that overwrites old memories instead of piling new ones on top
- **Hybrids**
  - Jamba (AI21, March 2024): one attention layer for every seven Mamba layers
  - By 2026, open hybrids with roughly 3 recurrent layers per attention layer were in wide release

::: timeline
title: The challenger's road
Jun 2017 | Transformer: attention is all you need
Oct 2021 | S4: state-space models solve Path-X
May 2023 | RWKV scales a recurrent network to 14B
Dec 2023 | Mamba: the input chooses what the state keeps
Feb 2024 | "Repeat after me": transformers win at copying
Mar 2024 | Jamba: 1 attention layer per 7 Mamba layers
May 2024 | Mamba-2 and state space duality
Jun 2024 | NVIDIA: an 8B hybrid beats an 8B transformer on all 12 tasks
2025 to 2026 | Qwen3-Next, Kimi Linear, Nemotron 3 Nano ship as roughly 3:1 hybrids
:::

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Attenders
claim: Memory you compress is memory you lose. Attention never has to guess what to keep.
+ Jelassi and colleagues (2024): a two-layer transformer can copy strings of exponential length; a fixed-state model is bounded by its state
+ Arora and colleagues ("Zoology", 2023): 82% of the quality gap between attention and gated-convolution models came from recall of earlier context
+ In that study, a 70M attention model beat a 1.4B gated-convolution model at recall
+ The 2026 hybrids keep full attention layers for one stated reason: to retrieve individual earlier tokens directly
:::

::: argue
side: right
camp: The Compressors
claim: Attention re-reads the whole book to write each new word. We read it once.
+ Mamba: about 5x the inference throughput of a transformer, cost growing linearly with length, gains continuing on sequences up to a million tokens
+ Mamba-3B beat transformers of its size and matched transformers twice its size
+ S4 generated about 60x faster than a transformer and solved the 16,000-step Path-X task
+ RWKV at 14B performed comparably to transformers of similar size
:::

::: argue
side: left
camp: The Hybridists
claim: The fight is over. The answer is a ratio.
+ Waleffe and colleagues (NVIDIA, 2024): an 8B hybrid of 43% Mamba-2, 7% attention and 50% MLP layers beat the 8B transformer on all 12 standard tasks, by 2.65 points on average
+ The same hybrid was predicted to generate tokens up to 8x faster
+ Qwen3-Next 80B-A3B: 3 Gated DeltaNet layers per attention layer, and about 10x the throughput of Qwen3-32B beyond 32,000 tokens
+ Kimi Linear 48B-A3B: up to 75% less KV cache and up to 6x faster decoding at a million tokens
:::

::: bars
title: The Compressors' favourite chart: memory to hold a 256K-token context
caption: KV cache at 256,000 tokens, 16-bit. Jamba paper, AI21, March 2024.
Llama-2 7B (pure attention) | 128 | 128 GB
Mixtral 8x7B (attention, fewer KV heads) | 32 | 32 GB
*Jamba (1 attention : 7 Mamba) | 4 | 4 GB
:::

---

## 3. Round 2: the attacks

::: round
The Attenders attack the Compressors
:::

::: argue
side: left
camp: The Attenders
target: The Compressors
claim: Ask your model to look up a phone number from page one. Watch it guess.
+ Jelassi (2024): pretrained transformers were far ahead of pretrained state-space models at copying and retrieving from context
+ Waleffe (2024): pure Mamba and Mamba-2 at 8B matched transformers on many tasks but fell behind on 5-shot MMLU, Phonebook lookup and long-context reasoning
+ A fixed-size state holds a fixed amount. Past that, something has to be thrown away.
:::

::: versus
title: What each memory can do
@ Attention (every token kept)
+ Exact lookup of any earlier token
+ Strong copying and few-shot learning
- Memory grows with every token
- Training cost grows with the square of length
@ Fixed-size state
+ Same cost per token at any length
+ Small memory, fast generation
- Must decide what to forget, in advance
- Weak at exact copying and phonebook lookup
:::

::: round
The Compressors attack the Attenders
:::

::: argue
side: right
camp: The Compressors
target: The Attenders
claim: Your memory bill grows with every token, for every user, until the GPU runs out.
+ At 256,000 tokens, a pure-attention Llama-2 7B needs 128 GB just for its KV cache, more than the model's own weights
+ The longer the agent runs or the document gets, the worse it becomes
+ Our cost per new token is flat. Yours climbs forever.
:::

::: round
The Compressors attack the Hybridists
:::

::: argue
side: right
camp: The Compressors
target: The Hybridists
claim: A hybrid still carries a KV cache. You've cut the bill by a constant, not changed its shape.
+ A 3:1 hybrid keeps a cache in a quarter of its layers, and that cache still grows with every token
+ At a million tokens, a quarter of an unbounded bill is still unbounded
+ Kimi Linear's "up to 75% less KV cache" is exactly that constant: three layers in four stopped caching
:::

::: round
The Hybridists attack both purists
:::

::: argue
side: mid
camp: The Hybridists
target: The Attenders and the Compressors
claim: Each of you is paying for something most layers don't use.
+ Pure attention puts an unbounded cache in every layer, though most layers don't need exact lookback
+ Pure recurrence has no layer that can look back exactly, though some tasks need it
+ Arora's own hybrids, with a little input-dependent attention, closed 97.4% of the recall gap while staying sub-quadratic
:::

::: bars
title: How much attention the hybrids kept
caption: Share of sequence-mixing layers that are full attention. Jamba paper; Waleffe et al. 2024; Qwen3-Next model card; Sebastian Raschka's LLM architecture gallery (2026).
Jamba | 12.5 | 1 in 8
NVIDIA 8B Mamba-2-Hybrid | 14.3 | 4 of 28
Nemotron 3 Nano 30B-A3B | 20.7 | 6 of 29
Kimi Linear 48B-A3B | 25 | about 1 in 4
*Qwen3-Next 80B-A3B | 25 | 12 of 48
:::

> Tangent: in Qwen3-Next, only 12 of its 48 layers can look directly at an earlier token. The other 36 see the past only through a fixed-size memory.

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Compressors
claim: The recall gap is a state-size problem, and state size is a dial.
+ Arora and colleagues ("Based", 2024) showed a direct trade-off between a model's state size and its recall, which you can tune
+ Gated DeltaNet overwrites old associations instead of blurring them together, which is why Qwen3-Next and Kimi Linear chose it
+ The attention layers that survive in hybrids are a quarter or fewer. Three quarters of the network voted for us.
:::

::: argue
side: left
camp: The Attenders
claim: Attention's cache can be shrunk too, without giving up exact lookup.
+ Grouped-query attention (Ainslie, 2023) shares keys and values across heads; it is why Mixtral's cache is a quarter of Llama-2's in the chart above
+ DeepSeek-V2's multi-head latent attention cut the KV cache by 93.3% and raised peak generation throughput 5.76x
+ Kimi Linear's own attention layers use that latent attention. The "hybrid" relies on an attention trick.
:::

::: stats
title: The attention camp's compression results
93.3% | KV cache cut by multi-head latent attention, DeepSeek-V2 (2024)
5.76x | peak generation throughput gain from the same change
4x | smaller cache for Mixtral than Llama-2 at 256K, partly from shared key-value heads
:::

::: argue
side: left
camp: The Hybridists
claim: Constant factors are what engineering is. And the hybrid matched attention at long range.
+ Waleffe: extended to 16K, 32K and 128K, the hybrid closely matched or beat the transformer on average across 23 long-context tasks
+ A 4x smaller cache means 4x more users per GPU, or a 4x longer context, at the same cost
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between the two families
claim: A state-space model is a kind of attention, and attention can be a kind of recurrence.
+ Katharopoulos and colleagues titled their 2020 paper "Transformers are RNNs": remove the softmax and attention becomes a recurrent update
+ Mamba-2's "state space duality" showed that a state-space layer and a masked form of linear attention compute the same thing
+ So the debate may be about the softmax, not about two different species
:::

::: argue
side: mid
camp: The blur between recurrence and state
claim: The camp named for carrying state can't track state any better than attention can.
+ Merrill, Petty and Sabharwal (ICML 2024, "The illusion of state in state-space models"): state-space models sit in the same complexity class as transformers
+ So neither can reliably compose permutations, track chess moves in some notations, or evaluate code step by step
+ Their experiments on Mamba-style models matched the theory
:::

::: argue
side: mid
camp: The blur between full and compressed attention
claim: Every trick that makes attention cheaper moves it toward a fixed-size state.
+ Sliding-window attention, as in Mistral 7B's 4,096-token window, keeps only recent tokens: a bounded memory, like a recurrence
+ Latent attention compresses each token's cache into a small vector: a lossy summary, like a state
+ The more attention is optimised, the more it resembles the camp it was meant to beat
:::

::: lanes
title: Where the lines blurred
Attention ↔ recurrence | linear attention and state space duality || Same computation, written two ways.
Recurrence ↔ state tracking | the illusion of state || Carrying a state is not the same as tracking one.
Full ↔ compressed memory | sliding windows and latent caches || Efficient attention is a step toward a summary.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Attenders | The Compressors | The Hybridists
Copy or look up an exact earlier token | 3! | 1 | 2
Few-shot in-context learning | 3! | 1 ~ lags on 5-shot MMLU | 2
Memory at very long context | 0 | 3! | 2 ~ a quarter of the cache
Generation speed | 1 | 3! | 2 ~ up to 8x in one study
Quality per unit of compute at 8B | 2 | 2 | 3! ~ won all 12 tasks
Long-context quality | 2 | 1 | 3! ~ 23 tasks, matched or beat
Mature kernels and tooling | 3! | 1 | 2
Tracking state step by step | 1 ~ same class | 1 ~ illusion of state | 1
caption: Filled dots: how well the camp's approach fits the need. Green: the camp that wins that row. No camp wins every row; the last row has no winner at all.
:::

::: decide
title: Which memory should your model have?
Does the task need exact lookup of earlier tokens?
- Rarely -> Is the context very long or the output very long?
  - Yes -> A state-space or linear-recurrent model
  - No -> Either works; attention has the better tooling
- Often -> Is memory per user a hard limit?
  - Yes -> A hybrid: mostly recurrent, about one layer in four full attention
  - No -> A transformer
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands. These are the knots the debate leaves tied.

- **If a state-space layer and linear attention are the same computation, what is this debate actually about?**
  - The softmax? The size of the state? Or just which kernels are faster?
- **If the hybrids keep one attention layer in four, which camp won?**
  - Three quarters of the layers say the Compressors; the layers that do exact lookup say the Attenders
- **If both families sit in the same complexity class, is "memory" the right axis at all?**
  - Maybe the real limit is depth, and thinking longer (Debate 011) is how both get around it
- **If attention keeps borrowing compression tricks, when does it stop being attention?**
  - A sliding window of 4,096 tokens is a fixed-size memory by another name
- **If the right ratio is 3:1 today, what decides it tomorrow?**
  - Task mix, context length, or the price of GPU memory?

---

## 8. Open forks — your call

**F1. Which side would you bet on for your own projects?** For long logs and time series, the Compressors' flat cost per step is hard to ignore.

**F2. Should we build a toy?** A tiny transformer and a tiny Mamba on the same phonebook task, to watch the recall gap appear.

**F3. How deep on the math of state space duality?** It is the most confusing claim here and the most rewarding.

**F4. Should "the illusion of state" become its own debate?** It undercuts the main selling point of recurrence.

**F5. Do we track the ratio over time?** A small table of each new hybrid's attention share, updated as models ship.

**F6. Where does Debate 001 fit?** That debate was attention against LSTMs for time series; this is the same fight, nine years later.

**F7. Deliverable shape.** Keep the argued format, or add a worked memory calculation for one model at three context lengths?

---

## Cross-debate notes

Debate 001 is this fight's first round: attention-augmented recurrent networks against LSTMs. The Compressors are the LSTM's descendants, armed with a state that the input can steer.

Debate 004 is the Attenders' bill in detail. The KV cache that vLLM pages around is exactly the memory the Compressors refuse to keep.

Debate 013 is the other half of every 2026 hybrid: Qwen3-Next, Kimi Linear and Nemotron 3 Nano are all mixtures of experts as well as hybrids, with about 3B parameters active per token.

---

## Sources (plain text)

Vaswani et al. *Attention is all you need.* NeurIPS 2017. arXiv:1706.03762.

Katharopoulos et al. *Transformers are RNNs: fast autoregressive transformers with linear attention.* ICML 2020. arXiv:2006.16236.

Gu, Goel, Ré. *Efficiently modeling long sequences with structured state spaces (S4).* ICLR 2022. arXiv:2111.00396.

Peng et al. *RWKV: reinventing RNNs for the transformer era.* 2023. arXiv:2305.13048.

Gu, Dao. *Mamba: linear-time sequence modeling with selective state spaces.* 2023. arXiv:2312.00752.

Dao, Gu. *Transformers are SSMs: generalized models and efficient algorithms through structured state space duality (Mamba-2).* ICML 2024. arXiv:2405.21060.

Yang, Kautz, Hatamizadeh. *Gated delta networks: improving Mamba2 with delta rule.* 2024. arXiv:2412.06464.

Arora et al. *Zoology: measuring and improving recall in efficient language models.* 2023. arXiv:2312.04927.

Arora et al. *Simple linear attention language models balance the recall-throughput tradeoff (Based).* 2024. arXiv:2402.18668.

Jelassi et al. *Repeat after me: transformers are better than state space models at copying.* 2024. arXiv:2402.01032.

Merrill, Petty, Sabharwal. *The illusion of state in state-space models.* ICML 2024. arXiv:2404.08819.

Waleffe et al. *An empirical study of Mamba-based language models.* NVIDIA, 2024. arXiv:2406.07887.

Lieber et al. *Jamba: a hybrid transformer-Mamba language model.* AI21, 2024. arXiv:2403.19887.

Ainslie et al. *GQA: training generalized multi-query transformer models from multi-head checkpoints.* 2023. arXiv:2305.13245.

Jiang et al. *Mistral 7B.* 2023. arXiv:2310.06825.

DeepSeek-AI. *DeepSeek-V2: a strong, economical, and efficient mixture-of-experts language model.* 2024. arXiv:2405.04434.

Kimi Team. *Kimi Linear: an expressive, efficient attention architecture.* 2025. arXiv:2510.26692.

Qwen Team. *Qwen3-Next-80B-A3B model card.* Hugging Face, 2025.

Raschka. *LLM architecture gallery,* hybrid attention pages (Qwen3-Next, Kimi Linear, Nemotron 3 Nano). 2026.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Attenders' reading list**
- Vaswani et al. *Attention is all you need.* arXiv:1706.03762.
- Jelassi et al. *Repeat after me.* arXiv:2402.01032.
- Arora et al. *Zoology.* arXiv:2312.04927.
- DeepSeek-AI. *DeepSeek-V2 (multi-head latent attention).* arXiv:2405.04434.

**The Compressors' reading list**
- Gu, Goel, Ré. *S4.* arXiv:2111.00396.
- Gu, Dao. *Mamba.* arXiv:2312.00752.
- Peng et al. *RWKV.* arXiv:2305.13048.
- Yang, Kautz, Hatamizadeh. *Gated delta networks.* arXiv:2412.06464.

**The Hybridists' reading list**
- Waleffe et al. *An empirical study of Mamba-based language models.* arXiv:2406.07887.
- Lieber et al. *Jamba.* arXiv:2403.19887.
- Kimi Team. *Kimi Linear.* arXiv:2510.26692.
- Raschka. *LLM architecture gallery.* 2026.

**The arguments that confuse everyone**
- Katharopoulos et al. *Transformers are RNNs.* arXiv:2006.16236.
- Dao, Gu. *Transformers are SSMs (Mamba-2).* arXiv:2405.21060.
- Merrill, Petty, Sabharwal. *The illusion of state in state-space models.* arXiv:2404.08819.
- Arora et al. *Based: the recall-throughput tradeoff.* arXiv:2402.18668.
