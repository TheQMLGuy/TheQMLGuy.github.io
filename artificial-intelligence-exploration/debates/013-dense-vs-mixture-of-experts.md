# Debate 013 — Does every token need every parameter? Dense vs mixture of experts

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** DeepSeek-V3 owns 671 billion parameters and uses 37 billion of them on each word. Llama 3 405B uses all 405 billion, every time. One of these designs is wasting something. Each camp is sure it's the other.
**Category:** Architecture
**Framing as asked:** "add as many ai debates that you deem worthy", simple yet definitive, argued, not summarised

---

## 0. The motion: should every token wake the whole network?

::: lanes
title: The three camps
The Monoliths | dense transformers, Llama 3 405B || "Every parameter works on every token. Simple, stable, nothing idle."
The Routers | Switch, Mixtral, a few big experts || "Why wake the whole brain to read one word? Pick two experts and let the rest sleep."
The Swarm | DeepSeekMoE, DeepSeek-V3, Qwen3-Next || "A few big experts can't specialise. Use hundreds of small ones, plus one that everyone shares."
caption: In a mixture of experts (MoE), a small router sends each token to a few feed-forward blocks out of many. A dense model has one block, and every token goes through it.
:::

- **What is at stake**
  - Compute per token follows the active parameters
  - Memory to hold the model follows the total parameters
  - A dense model has one number for both. An MoE pulls them apart.
- **The rules of this debate**
  - Each camp argues to win, with real results and named sources
  - Nothing below is invented to make a side look good
  - There is no referee at the end

---

## 1. The weapons each camp brings

::: flow
title: The Monoliths' weapon
Token -> Attention -> *One big feed-forward block* :: every weight used, every time -> Next layer
:::

::: flow
title: The Routers' weapon
Token -> Attention -> *Router scores 8 experts* -> Top 2 experts run :: Mixtral: about 13B of 47B active -> Weighted sum -> Next layer
:::

::: flow
title: The Swarm's weapon
Token -> Attention -> *Router picks 8 of 256 small experts* -> Plus 1 shared expert :: DeepSeek-V3: 37B of 671B active -> Next layer
:::

- **The idea is old**
  - Jacobs, Jordan, Nowlan and Hinton (1991): "adaptive mixtures of local experts"
  - Shazeer and colleagues (Google, January 2017): the sparsely gated MoE layer, up to thousands of experts and 137B parameters
- **The Routers' line**
  - GShard (Google, 2020): a 600B-parameter MoE for translation, two experts per token
  - Switch Transformer (Fedus, Zoph and Shazeer, 2021): one expert per token, around a trillion parameters
  - Mixtral 8x7B (Mistral AI, paper January 2024): 8 experts per layer, 2 chosen per token
- **The Swarm's line**
  - DeepSeekMoE (January 2024): cut experts into finer pieces and keep a few "shared experts" that every token uses
  - DeepSeek-V3 (December 2024): 256 routed experts and 1 shared expert per MoE layer, 8 routed experts per token
  - Qwen3-Next 80B-A3B (2025): 512 experts, 10 routed plus 1 shared per token
- **The Monoliths' line**
  - Meta's Llama 3 405B (July 2024): dense, chosen "to maximize training stability"
  - Meta's Llama 4 (April 2025) then switched to MoE

::: timeline
title: How sparse the field became
1991 | Jacobs, Jordan, Nowlan, Hinton: mixtures of local experts
Jan 2017 | Shazeer: sparsely gated MoE, 137B parameters
Jun 2020 | GShard: 600B parameters, two experts per token
Jan 2021 | Switch Transformer: one expert per token, a trillion parameters
Jan 2024 | Mixtral 8x7B paper; DeepSeekMoE paper
Jul 2024 | Llama 3 405B: Meta stays dense, for stability
Dec 2024 | DeepSeek-V3: 671B total, 37B active
Apr 2025 | Llama 4: Meta goes MoE
Jul 2025 | Kimi K2: a trillion parameters, 32B active
Sep 2025 | Qwen3-Next: 512 experts, about 3B of 80B active
:::

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Monoliths
claim: A model that uses all of itself on every word wastes nothing it paid to store.
+ Meta built its 405B flagship dense, in its own words, "to maximize training stability"
+ DeepSeek-V3 must hold 671B parameters in memory to use 37B of them: about 5.5% at work on any token
+ No router, no load-balancing loss, no tokens dropped because an expert was full
+ Mixtral's own authors found no obvious pattern in which expert handles which topic
:::

::: argue
side: right
camp: The Routers
claim: Why wake the whole brain to read one word?
+ Shazeer (2017): over 1,000x more model capacity "with only minor losses in computational efficiency"
+ Switch Transformer: up to 7x faster pretraining at the same compute, and a 4x speedup over T5-XXL
+ Mixtral 8x7B, with about 13B parameters active per token, matched or beat Llama 2 70B and GPT-3.5 on every benchmark its paper evaluated
:::

::: argue
side: left
camp: The Swarm
claim: Eight big experts are too few to become experts. Make them small and many.
+ DeepSeekMoE 2B matched GShard 2.9B, which had 1.5x the expert parameters and compute
+ DeepSeekMoE 16B matched LLaMA2 7B using about 40% of the computation
+ Krajewski and colleagues (2024): setting each expert to the usual feed-forward size was not optimal at nearly any compute budget; smaller, more numerous experts won
+ DeepSeek-V3 trained in about 2.788M H800 GPU hours, with 671B parameters
:::

::: bars
title: Share of the model each token actually uses
caption: Active parameters divided by total parameters. Model papers and cards, 2024 to 2025.
Llama 3 405B (dense) | 100 | 100%
Mixtral 8x7B | 27.7 | 13B of 47B
DeepSeek-V3 | 5.5 | 37B of 671B
Llama 4 Maverick | 4.25 | 17B of 400B
*Qwen3-Next 80B-A3B | 3.75 | 3B of 80B
*Kimi K2 | 3.2 | 32B of 1T
:::

---

## 3. Round 2: the attacks

::: round
The Monoliths attack the Routers
:::

::: argue
side: left
camp: The Monoliths
target: The Routers
claim: You saved compute and paid for it in memory, in instability, and in a router that wants to cheat.
+ At 2 bytes per parameter, Mixtral's 47B weights need about 94 GB to load, though each token computes with about 26 GB of them
+ Shazeer (2017): the gate tends to keep picking the same few experts, an imbalance that is "self-reinforcing"; an extra loss had to be added to stop it
+ Switch Transformer: an expert has a fixed capacity, and tokens beyond it skip the expert entirely
+ Switch and ST-MoE needed special fixes for training instability: selective higher precision and a "router z-loss"
:::

::: versus
title: What you buy and what you pay
@ Dense
+ Memory equals what you use
+ One simple, stable training recipe
- Compute per token grows with every parameter
- Capacity is capped by what you can afford to run
@ Mixture of experts
+ Capacity grows without compute per token growing
+ Much cheaper training for the same quality
- Must hold every expert in memory
- Routing collapse, load balancing, dropped tokens
:::

::: round
The Routers attack the Monoliths
:::

::: argue
side: right
camp: The Routers
target: The Monoliths
claim: You run all 405 billion parameters on every token, including "the" and the comma.
+ Llama 3.1 405B took 30.84M GPU hours to train; DeepSeek-V3 took about 2.79M, with a larger total model
+ Per token, Llama 3 405B computes with roughly 11x more parameters than DeepSeek-V3
+ "Stability" was a 2024 excuse. DeepSeek-V3 reported no irrecoverable loss spikes and no rollbacks in its entire run.
:::

::: bars
title: Training bill, dense vs MoE
caption: Reported GPU hours for the final model. Llama 3.1 405B on H100s, 15.6T tokens; DeepSeek-V3 on H800s, 14.8T tokens. Different chips, so a rough comparison.
Llama 3.1 405B (dense) | 30.84 | 30.84M GPU hours
*DeepSeek-V3 (MoE, 671B total) | 2.788 | 2.79M GPU hours
:::

::: round
The Swarm attacks the Routers
:::

::: argue
side: left
camp: The Swarm
target: The Routers
claim: Your experts aren't experts. With eight of them, each has to know a bit of everything.
+ Mixtral's routing analysis: expert use on ArXiv papers, biology abstracts and philosophy papers looked very similar at every layer
+ What the router did track was syntax: Python's "self", indentation, and runs of consecutive tokens
+ DeepSeekMoE's diagnosis: few large experts mix unrelated knowledge and duplicate common knowledge; fine pieces plus a shared expert fix both
:::

::: round
The Monoliths attack the Swarm
:::

::: argue
side: left
camp: The Monoliths
target: The Swarm
claim: Hundreds of experts across hundreds of GPUs is a networking project wearing a model's clothes.
+ DeepSeek-V3 had to build its own pipeline schedule (DualPipe) and its own cross-node all-to-all communication kernels to make the experts talk fast enough
+ It also had to invent a new load-balancing scheme, because the usual extra loss hurt quality
+ Memory still follows the total: 671B parameters is about 1.3 TB at 2 bytes each, or about 671 GB at 1 byte
:::

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Swarm
claim: Load balancing is solved without a penalty, and stability is solved by evidence.
+ DeepSeek-V3 gives each expert a bias that only affects which experts are picked; overloaded experts get their bias lowered after each step, underloaded ones raised
+ No auxiliary loss pulling against quality, and no irrecoverable loss spikes in the whole run
+ Kimi K2, a trillion parameters with 32B active, reported zero loss spikes across 15.5T tokens
:::

::: stats
title: The Swarm's evidence that sparse can be stable
0 | irrecoverable loss spikes or rollbacks reported for DeepSeek-V3's pretraining
0 | loss spikes reported for Kimi K2 across 15.5T tokens
~40% | of LLaMA2 7B's compute, for DeepSeekMoE 16B to match it
:::

::: argue
side: left
camp: The Monoliths
claim: Below a certain size, dense still wins, and most people run models below that size.
+ Qwen3 (April 2025) shipped dense models from 0.6B to 32B beside its MoE models
+ On a laptop or phone, memory is the scarce thing, and a dense model uses every byte it loads
+ Clark and colleagues (DeepMind, 2022) concluded routed models are more efficient only up to a certain model size
:::

::: argue
side: right
camp: The Routers
claim: Memory is the cheap resource at scale. Compute is the expensive one.
+ A serving cluster can spread experts across GPUs (expert parallelism); each GPU holds a few experts and computes only for tokens sent to it
+ Mixtral's authors noted consecutive tokens often reuse the same experts, which helps caching
+ When Meta's next generation arrived, Llama 4, it was MoE
:::

> Tangent: the mixture-of-experts idea is older than most of the people who build with it. Jacobs, Jordan, Nowlan and Hinton described "adaptive mixtures of local experts" in 1991.

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between dense and sparse
claim: A dense model is already sparse inside. It just pays for the zeros.
+ Li and colleagues (Google, 2022, "The lazy neuron phenomenon"): in trained T5-Base, about 3.0% of feed-forward activations were nonzero per input; in ViT-B16, about 6.3%
+ Larger models were sparser
+ So the Monoliths' "every parameter works on every token" is false in practice, and MoE is dense training's own habit made explicit
:::

::: argue
side: mid
camp: The blur in the scaling laws
claim: Two serious studies, opposite conclusions about the future.
+ Clark and colleagues (2022): dense models may catch up with MoE as size grows
+ Krajewski and colleagues (2024): with the right expert size and training length, MoE "can always outperform" dense at any compute budget, and the gap widens with scale
+ The difference came down to assumptions about expert size and training duration
:::

::: argue
side: mid
camp: The blur in the word "expert"
claim: The experts aren't experts in anything a human would name.
+ Mixtral's router followed syntax and position, not subject
+ DeepSeekMoE added shared experts precisely because some knowledge belongs to every token
+ If the specialisation is invisible, is an MoE a team of experts, or one dense model cut into pieces and scheduled?
:::

::: lanes
title: Where the lines blurred
Dense ↔ sparse | lazy neurons || Dense models switch off most of their feed-forward units anyway.
MoE wins ↔ dense catches up | conflicting scaling laws || The answer depends on assumptions both sides can defend.
Expert ↔ shard | routing by syntax || "Expert" may be a scheduling word, not a knowledge word.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Monoliths | The Routers | The Swarm
Quality per unit of training compute | 1 | 2 | 3! ~ DeepSeekMoE, Krajewski
Memory to load the model | 3! | 1 ~ 47B to use 13B | 0 ~ 671B to use 37B
Running on a laptop or phone | 3! | 1 | 0
Simple, predictable training | 3! | 1 ~ router fixes | 2 ~ bias balancing
Knowledge capacity for the compute | 1 | 2 | 3! ~ a trillion parameters
Few experts, little cross-GPU traffic | 2 | 3! ~ 8 experts | 1 ~ all-to-all
Cheap per token at large scale | 0 | 2 | 3!
Experts you can interpret | 0 | 1 ~ syntax, not topic | 2 ~ shared plus routed
caption: Filled dots: how well the camp's approach fits the need. Green: the camp that wins that row. No camp wins every row.
:::

::: decide
title: Dense or mixture of experts?
Is memory your tightest limit?
- Yes -> Dense. Every byte you load does work.
- No -> Are you training or serving at large scale?
  - Yes -> Fine-grained MoE with shared experts
  - No -> Do you want few experts and simple sharding?
    - Yes -> A small MoE, Mixtral-style
    - No -> Dense, and spend the effort on data instead
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands. These are the knots the debate leaves tied.

- **If dense models already switch off about 97% of their feed-forward units, what exactly does MoE add?**
  - The saving, or just the permission to skip computing the zeros?
- **If the experts don't specialise by topic, what is the router learning?**
  - Syntax, position, load? Is that a team, or a schedule?
- **If Meta chose dense for stability in 2024 and MoE in 2025, what changed?**
  - The recipes, the hardware, or the competition?
- **If MoE wins on compute and loses on memory, which resource is really scarce?**
  - The answer is different for a lab, a startup and a laptop
- **If the scaling laws disagree, which assumptions do you trust?**
  - Fixed expert size and training length, or tuned ones?

---

## 8. Open forks — your call

**F1. Which camp would you build in for your own projects?** On one consumer GPU, the Monoliths' memory argument decides most cases.

**F2. Should we build a toy MoE?** A two-layer model with 8 tiny experts, to watch routing collapse happen and then fix it with a balancing loss.

**F3. How deep on load balancing?** Auxiliary losses, capacity factors, expert choice routing and bias-based balancing could fill a debate of their own.

**F4. Should the "lazy neuron" result get its own section?** It is the most confusing argument here and links straight to pruning.

**F5. Do we add serving numbers?** Throughput of a dense and an MoE model on the same GPU at batch sizes 1 and 64.

**F6. Does Debate 018 change the memory argument?** A 671B MoE at 4 bits is about 335 GB, which shifts the whole scoreboard.

**F7. Deliverable shape.** Keep this argued format, or add a worked parameter count for one MoE layer?

---

## Cross-debate notes

Debate 012 is the other half of the 2026 recipe: Qwen3-Next, Kimi Linear and Nemotron 3 Nano are mixtures of experts and attention hybrids at once, each with about 3B parameters active per token.

Debate 011 is the same trade seen from another angle: MoE lowers the cost per token, which is exactly what makes long thinking affordable.

Debate 018 is the Monoliths' best hope against the Swarm's memory bill. Quantising every expert to 4 bits cuts the memory to a quarter of 16-bit.

---

## Sources (plain text)

Jacobs, Jordan, Nowlan, Hinton. *Adaptive mixtures of local experts.* Neural Computation, 1991.

Shazeer et al. *Outrageously large neural networks: the sparsely-gated mixture-of-experts layer.* ICLR 2017. arXiv:1701.06538.

Lepikhin et al. *GShard: scaling giant models with conditional computation and automatic sharding.* 2020. arXiv:2006.16668.

Fedus, Zoph, Shazeer. *Switch Transformers: scaling to trillion parameter models with simple and efficient sparsity.* JMLR 2022. arXiv:2101.03961.

Zoph et al. *ST-MoE: designing stable and transferable sparse expert models.* 2022. arXiv:2202.08906.

Clark et al. *Unified scaling laws for routed language models.* ICML 2022. arXiv:2202.01169.

Li et al. *The lazy neuron phenomenon: on emergence of activation sparsity in transformers.* ICLR 2023. arXiv:2210.06313.

Jiang et al. *Mixtral of experts.* 2024. arXiv:2401.04088.

Dai et al. *DeepSeekMoE: towards ultimate expert specialization in mixture-of-experts language models.* 2024. arXiv:2401.06066.

Krajewski et al. *Scaling laws for fine-grained mixture of experts.* ICML 2024. arXiv:2402.07871.

DeepSeek-AI. *DeepSeek-V3 technical report.* 2024. arXiv:2412.19437.

Llama Team, Meta. *The Llama 3 herd of models.* 2024. arXiv:2407.21783.

Hugging Face. *Llama 3.1: 405B, 70B and 8B with multilinguality and long context* (training GPU hours). July 2024.

Meta. *The Llama 4 herd: the beginning of a new era of natively multimodal AI innovation.* 5 April 2025.

Kimi Team. *Kimi K2: open agentic intelligence.* 2025. arXiv:2507.20534.

Qwen Team. *Qwen3-Next-80B-A3B model card.* Hugging Face, 2025.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Monoliths' reading list**
- Llama Team. *The Llama 3 herd of models.* arXiv:2407.21783.
- Clark et al. *Unified scaling laws for routed language models.* arXiv:2202.01169.
- Zoph et al. *ST-MoE (the instability fixes MoE needed).* arXiv:2202.08906.

**The Routers' reading list**
- Shazeer et al. *Outrageously large neural networks.* arXiv:1701.06538.
- Lepikhin et al. *GShard.* arXiv:2006.16668.
- Fedus, Zoph, Shazeer. *Switch Transformers.* arXiv:2101.03961.
- Jiang et al. *Mixtral of experts.* arXiv:2401.04088.

**The Swarm's reading list**
- Dai et al. *DeepSeekMoE.* arXiv:2401.06066.
- DeepSeek-AI. *DeepSeek-V3 technical report.* arXiv:2412.19437.
- Krajewski et al. *Scaling laws for fine-grained MoE.* arXiv:2402.07871.
- Kimi Team. *Kimi K2.* arXiv:2507.20534.

**The arguments that confuse everyone**
- Li et al. *The lazy neuron phenomenon.* arXiv:2210.06313.
- Jiang et al. *Mixtral of experts,* section on routing analysis. arXiv:2401.04088.
- Clark et al. vs Krajewski et al., read side by side.
