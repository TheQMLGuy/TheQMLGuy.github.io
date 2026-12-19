# Debate 018 — A big model at 4 bits or a small model at full size?

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** You have 16 GB of memory. You can fit an 8-billion-parameter model at full precision, or a 32-billion-parameter model squeezed to 4 bits. Same memory, very different brains. Pick one.
**Category:** Efficiency
**Framing as asked:** "add as many ai debates that you deem worthy", simple yet definitive, argued to confuse

---

## 0. The motion: spend your memory on more parameters or more precision?

::: lanes
title: The three camps
The Squeezers | GPTQ, AWQ, 4-bit, llama.cpp || "More parameters at fewer bits beats fewer parameters at more bits. Every time."
The Purists | 16-bit small models, Phi, Gemma, Llama 8B || "A model you trained is the model you test. Compression is damage you can't see."
The Natives | BitNet b1.58, quantisation-aware training || "Stop compressing after the fact. Train the model low-bit from day one."
caption: Same memory budget, three answers. The first two fight over a bargain. The third says the bargain was badly made.
:::

- **The rule of the fight:** memory for weights = parameters × bits ÷ 8
  - 8 billion parameters × 16 bits ÷ 8 = 16 GB
  - 32 billion parameters × 4 bits ÷ 8 = 16 GB
- **What is at stake**
  - Every laptop, phone and single-GPU deployment makes this choice
  - The answer decides whether "bigger is better" survives contact with real hardware

---

## 1. The weapons each camp brings

::: flow
title: The Squeezers' weapon
Big trained model :: 16-bit weights -> Small calibration set -> *Quantise* :: GPTQ or AWQ, 4 bits per weight -> Big model, quarter the memory
:::

::: flow
title: The Purists' weapon
Small model -> Train it on far more data than "optimal" -> *Ship at 16 bits* -> No compression, no surprises
:::

::: flow
title: The Natives' weapon
Random init -> *Train with ternary weights* :: every weight is -1, 0 or 1 -> 1.58 bits per weight, no compression step
:::

- **Bits per weight:** a 16-bit weight can take 65,536 values; a 4-bit weight can take 16
  - Quantising maps each weight to the nearest of those 16 levels, in small blocks that each get their own scale
- **GPTQ** (Frantar and colleagues, October 2022) and **AWQ** (Lin and colleagues, June 2023) are the two methods most local models use
- **BitNet b1.58** (Ma and colleagues, Microsoft, February 2024): log₂ of 3 is about 1.58, hence the name

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Squeezers
claim: For any fixed memory budget, the bigger model at 4 bits wins. That was measured, not guessed.
+ Dettmers and Zettlemoyer (2022) ran more than 35,000 experiments on models from 19 million to 176 billion parameters
+ Across BLOOM, OPT, Pythia and GPT-2, 4-bit precision was almost universally optimal for accuracy per bit
+ GPTQ quantised a 175B model to 3 or 4 bits in about four GPU hours, with negligible accuracy loss
+ It ran 3.25 times faster than 16-bit on an A100, and 4.5 times faster on an A6000
:::

::: argue
side: right
camp: The Purists
claim: Small models stopped being small. A well-trained 8B model is a different animal from 2022's 8B.
+ Chinchilla (2022) said train with about 20 tokens per parameter
+ Llama 3 8B was trained on over 15 trillion tokens: roughly 1,900 per parameter
+ Phi-3-mini (2024): 3.8B parameters, 3.3 trillion tokens, 69% on MMLU, small enough for a phone
+ A full-precision model behaves exactly as it did in testing. Nothing was rounded away.
:::

::: argue
side: left
camp: The Natives
claim: Rounding a trained model is like shrinking a photo. Train at low resolution and nothing is lost.
+ BitNet b1.58 matched a full-precision LLaMA-style model in perplexity from 3B parameters up
+ At 3B: 2.71 times faster and 3.55 times less GPU memory than the 16-bit LLaMA baseline
+ At 70B: 4.1 times faster
+ Multiplying by -1, 0 or 1 is just adding, subtracting or skipping
:::

::: bars
title: The rule of the fight, drawn out
caption: Weight memory in GB = parameters (billions) × bits ÷ 8. Weights only; the KV cache from Debate 004 comes on top.
8B at 16 bits | 16 | 16 GB | 8 × 16 ÷ 8
*32B at 4 bits | 16 | 16 GB | 32 × 4 ÷ 8
8B at 4 bits | 4 | 4 GB | 8 × 4 ÷ 8
70B at 16 bits | 140 | 140 GB | 70 × 16 ÷ 8
*70B at 4 bits | 35 | 35 GB | 70 × 4 ÷ 8
*70B at 1.58 bits | 13.8 | about 14 GB | 70 × 1.58 ÷ 8
:::

- **Read the top two bars together**
  - Same 16 GB: one buys 8 billion precise weights, the other 32 billion coarse ones
- **Read the bottom three together**
  - A 70B model goes from a server rack to one consumer GPU without changing a parameter count

---

## 3. Round 2: the attacks

::: round
The Purists attack the Squeezers
:::

::: argue
side: right
camp: The Purists
target: The Squeezers
claim: Your accuracy chart is lying to you. The answers changed; the average didn't.
+ Dutta and colleagues (2024): quantised models can keep near-identical accuracy while many individual answers **flip** from right to wrong and wrong to right
+ The same quantised models did significantly worse on MT-Bench, an open-ended generation test
+ Marchisio and colleagues (2024): for Japanese, automatic benchmarks showed a 1.7% drop; human raters on real prompts saw 16.0%
+ Languages with non-Latin scripts and hard tasks like maths were hit hardest
:::

::: bars
title: What the benchmark said versus what people saw
caption: Quantised multilingual models, Japanese. Marchisio and colleagues, 2024.
Automatic benchmarks | 1.7 | 1.7% drop
*Human evaluators | 16 | 16.0% drop
:::

::: round
The Squeezers hit back at the Purists
:::

::: argue
side: left
camp: The Squeezers
target: The Purists
claim: The outliers were the problem, and outliers have been handled.
+ LLM.int8() (Dettmers and colleagues, 2022) found that around 6.7B parameters a few hidden dimensions start carrying huge values in every layer
+ Keep those under 0.1% of values in 16-bit and do the other 99.9% in 8-bit: memory halves, accuracy holds
+ AWQ (MLSys 2024 best paper) protects about 1% of salient weights and ran a 70B Llama 2 on mobile GPUs, over 3 times faster than 16-bit
:::

::: versus
title: The bargain, side by side
@ 32B at 4 bits
+ Four times the parameters
+ More knowledge stored, more depth
+ Faster per token than 32B at 16 bits
- Answers can flip silently
- Some languages and tasks degrade more
@ 8B at 16 bits
+ Exactly the model that was tested
+ No calibration step, no outlier tricks
+ Simple to fine-tune further
- Fewer parameters to hold knowledge
- Same memory, smaller brain
:::

::: round
The Natives attack both
:::

::: argue
side: mid
camp: The Natives
target: The Squeezers and the Purists
claim: You are both paying 16-bit training prices and then arguing about the receipt.
+ Post-training quantisation tries to recover a model that was never trained to survive rounding
+ Training at 1.58 bits makes the rounding part of learning
+ Google's own Gemma 3 quantisation-aware training (April 2025) cut the quality drop of 4-bit quantisation by 54%
:::

::: bars
title: Gemma 3 weight memory, 16-bit versus quantisation-aware 4-bit
caption: Google Developers Blog, 18 April 2025. Weights only. The 27B at 4 bits fits a 24 GB RTX 3090.
27B at 16 bits | 54 | 54 GB
*27B at 4 bits (QAT) | 14.1 | 14.1 GB
12B at 16 bits | 24 | 24 GB
*12B at 4 bits (QAT) | 6.6 | 6.6 GB
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Squeezers
claim: The flips and the Japanese drop are reasons to quantise carefully, not to stay small.
+ The k-bit scaling study varied block size and data type; small blocks and better data types were the levers that moved the curve
+ Across 3 to 8 bits, 4 was the sweet spot for accuracy per bit
+ The fix is to measure the quantised model on your own task, which you'd do for any model
:::

::: argue
side: right
camp: The Purists
claim: A small model was never asked to survive rounding, and it never has to.
+ Every quantisation paper reports its results on the benchmarks it chose
+ A 16-bit model you can fine-tune, merge and debug without a second toolchain
+ And small models can still be quantised later for a phone: Phi-3-mini runs on an iPhone at 4 bits in about 1.8 GB
:::

::: argue
side: left
camp: The Natives
claim: The skeptics say ternary only works at small scale. The scale is growing.
+ BitNet b1.58's gap to 16-bit shrank as models grew: it matched at 3B, and at 3.9B it beat the 3B baseline's perplexity
+ The 70B projection showed the speed advantage widening, to 4.1 times
:::

::: stats
title: The Natives' numbers, BitNet b1.58 against a 16-bit LLaMA of the same size
1.58 bits | per weight: every weight is -1, 0 or 1
3.55× | less GPU memory at 3B parameters
2.71× | faster at 3B parameters
4.1× | faster at 70B parameters
:::

> Tangent: the outlier features LLM.int8() found are enormous. In Tim Dettmers' example, most values sat between about -0.1 and -2, while one dimension read -67.

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The precision scaling law
claim: The better you train a model, the worse it takes being squeezed. Past a point, more training data makes the quantised model worse.
+ Kumar and colleagues (2024), fitted on more than 465 pretraining runs: damage from quantising after training grows as models see more data
+ So extra pretraining data can become actively harmful if you plan to quantise
+ They also found low-precision training behaves like having fewer effective parameters, and that training larger models at lower precision may be compute-optimal
+ The Purists' heavily trained small models are exactly the ones the Squeezers can't compress cleanly
:::

::: argue
side: mid
camp: The undertrained-model result
claim: Quantisation looks free mostly on models that weren't trained very hard.
+ Ouyang and colleagues (2024) studied more than 1,500 quantised checkpoints
+ Larger models, or models trained on fewer tokens, lost less to low-bit quantisation; small models trained on lots of data lost more
+ They project that for models trained on over 100 trillion tokens, low-bit quantisation "may not be desirable"
+ So the 2022 result that crowned 4 bits was measured on models trained far less than today's
:::

::: bars
title: Why the old verdict may not transfer: tokens seen per parameter
caption: Chinchilla rule of thumb versus two popular small models. Tokens ÷ parameters, rounded.
Chinchilla optimum | 20 | about 20 | Hoffmann et al., 2022
*Llama 2 7B | 286 | about 290 | 2T tokens ÷ 7B
*Llama 3 8B | 1875 | about 1,900 | 15T tokens ÷ 8B
:::

::: argue
side: mid
camp: The bandwidth twist
claim: On your laptop, speed is set by how many bytes you read, not how many sums you do.
+ Generating one token at a time means reading every weight once per token
+ So the 32B model at 4 bits reads the same 16 GB per token as the 8B model at 16 bits, and runs at roughly the same speed
+ The Squeezers get a bigger brain for free on speed, and the Purists lose their "small is fast" argument
+ Unless the chip has fast low-bit maths, in which case the Natives win twice
:::

::: lanes
title: Where the lines blurred
Training ↔ compression | precision scaling laws || More training made models harder to squeeze.
Big ↔ small | undertrained models quantise better || The 4-bit verdict depends on how hard the model was trained.
Speed ↔ size | memory bandwidth || Equal bytes read means equal speed, whatever the parameter count.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Squeezers | The Purists | The Natives
Most knowledge per GB | 3! | 1 | 3 ~ if trained at scale
Behaves exactly as tested | 1 ~ flips | 3! | 2
Use any open model today | 3! | 3 | 0 ~ few models exist
Non-English and hard reasoning | 1 | 3! | 1 ~ less tested
Heavily overtrained model | 1 ~ degrades more | 3! | 2
Lowest energy and simplest maths | 2 | 0 | 3!
Easy to fine-tune afterwards | 1 | 3! | 1
caption: Filled dots: how well the camp's approach fits the need. Green: the camp that wins that row. No camp wins every row.
:::

::: decide
title: A working rule the debate leaves you with
Is your memory budget the hard limit?
- No -> Run the biggest model at 16 bits; this debate doesn't apply
- Yes -> Is your task English and close to standard benchmarks?
  - Yes -> The bigger model at 4 bits, measured on your own task
  - No -> Test both; human-rated drops can be ten times the benchmark drop
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If more training makes quantisation hurt more, will 4 bits stop being the sweet spot?**
  - The 4-bit verdict came from 2022 models trained on far fewer tokens per parameter
- **If accuracy holds but answers flip, what does "no loss" mean?**
  - Is a model with the same score and different answers the same model?
- **If BitNet matches 16-bit at 3B, why are almost no frontier models trained ternary?**
  - Is it a hardware problem, a scale problem, or just habit?
- **If speed is set by bytes read, is "small is fast" dead at batch size one?**
  - And does it come back when serving thousands of users at once?
- **If quantisation-aware training is the fix, is the Natives' camp just the Squeezers done earlier?**
  - Then the real fight is only about when you round

---

## 8. Open forks — your call

**F1. Do we run the 16 GB experiment?** One 8B model at 16 bits against one 32B model at 4 bits, on the same tasks, scored by benchmark and by hand.

**F2. Should KV-cache quantisation join this debate?** Long contexts make the cache bigger than the weights, which changes the memory arithmetic.

**F3. How much on hardware?** Low-bit tensor cores and phone chips decide whether the Natives' speed claims show up in practice.

**F4. Should the precision scaling law get a numericals page?** The formula fits a table-first treatment well.

**F5. Do we track BitNet-style models over 2026?** The Natives' case rests on scale, and scale is the thing still unproven.

**F6. Is distillation a fourth camp?** Train a small model on the big one's outputs, as Debate 017 argues, instead of squeezing the big one.

**F7. Deliverable shape.** Keep the memory arithmetic as bars, or turn it into an interactive slider page?

---

## Cross-debate notes

Debate 004 supplies the other half of the memory bill. The KV cache grows with context length and sits on top of every weight figure here, so a 4-bit model can still run out of memory on a long prompt.

Debate 013 is the same bargain in a different coin. A mixture of experts stores many parameters but reads only some per token, while quantisation stores all of them in fewer bits; both are ways to buy more parameters per unit of hardware.

Debate 017 offers the alternative the Purists like best: distil the big model's knowledge into a small one through synthetic data, instead of rounding the big model down.

---

## Sources (plain text)

Dettmers, Zettlemoyer. *The case for 4-bit precision: k-bit inference scaling laws.* ICML 2023. arXiv:2212.09720.

Frantar et al. *GPTQ: accurate post-training quantization for generative pre-trained transformers.* ICLR 2023. arXiv:2210.17323.

Lin et al. *AWQ: activation-aware weight quantization for LLM compression and acceleration.* MLSys 2024, best paper. arXiv:2306.00978.

Dettmers et al. *LLM.int8(): 8-bit matrix multiplication for transformers at scale.* NeurIPS 2022. arXiv:2208.07339.

Dettmers. *LLM.int8() and emergent features.* Blog post, 17 August 2022.

Ma et al. *The era of 1-bit LLMs: all large language models are in 1.58 bits (BitNet b1.58).* 2024. arXiv:2402.17764.

Kumar et al. *Scaling laws for precision.* ICLR 2025. arXiv:2411.04330.

Ouyang et al. *Low-bit quantization favors undertrained LLMs: scaling laws for quantized LLMs with 100T training tokens.* 2024. arXiv:2411.17691.

Dutta et al. *Accuracy is not all you need.* 2024. arXiv:2407.09141.

Marchisio et al. *How does quantization affect multilingual LLMs?* 2024. arXiv:2407.03211.

Hoffmann et al. *Training compute-optimal large language models (Chinchilla).* 2022. arXiv:2203.15556.

Abdin et al. *Phi-3 technical report.* 2024. arXiv:2404.14219.

Google. *Gemma 3 QAT models: bringing state-of-the-art AI to consumer GPUs.* Google Developers Blog, 18 April 2025.

Meta. *Introducing Meta Llama 3.* April 2024. Touvron et al. *Llama 2.* 2023. arXiv:2307.09288.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Squeezers' reading list**
- Dettmers, Zettlemoyer. *The case for 4-bit precision.* arXiv:2212.09720.
- Frantar et al. *GPTQ.* arXiv:2210.17323.
- Lin et al. *AWQ.* arXiv:2306.00978.
- Dettmers et al. *LLM.int8().* arXiv:2208.07339.
- Dettmers et al. *QLoRA.* arXiv:2305.14314.

**The Purists' reading list**
- Hoffmann et al. *Chinchilla.* arXiv:2203.15556.
- Abdin et al. *Phi-3 technical report.* arXiv:2404.14219.
- Dutta et al. *Accuracy is not all you need.* arXiv:2407.09141.
- Marchisio et al. *How does quantization affect multilingual LLMs?* arXiv:2407.03211.

**The Natives' reading list**
- Ma et al. *BitNet b1.58.* arXiv:2402.17764.
- Google. *Gemma 3 QAT models.* April 2025.

**The arguments that confuse everyone**
- Kumar et al. *Scaling laws for precision.* arXiv:2411.04330.
- Ouyang et al. *Low-bit quantization favors undertrained LLMs.* arXiv:2411.17691.
