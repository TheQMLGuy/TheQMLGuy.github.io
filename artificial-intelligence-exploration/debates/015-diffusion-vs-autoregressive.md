# Debate 015 — Diffusion vs autoregressive

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Images were made by diffusion and text was written one token at a time. Then a 2024 best-paper image model was autoregressive and the fastest new text models were diffusion. Three camps argue over which way generation should go.
**Category:** Generative models
**Framing as asked:** "simple yet definitive in the field of AI", argued, not summarised

---

## 0. The motion: should a model generate step by step, or all at once and then refine?

::: lanes
title: The three camps
The Sculptors | DDPM, Stable Diffusion, DiT || "Start from noise. Carve the whole thing at once, a little cleaner each pass."
The Typists | GPT, VAR, LlamaGen || "One piece at a time, each one conditioned on all before. It's how language models won."
The Parallel Writers | LLaDA, Mercury, Gemini Diffusion || "Bring the Sculptors' method to text. Write the whole answer at once, then fix it."
caption: The Sculptors owned images. The Typists owned text. In 2024 and 2025 each camp invaded the other's territory.
:::

- **What is at stake**
  - Quality: which method makes better images and better text
  - Speed: a token at a time versus many tokens per step
  - The future of one model that does both text and images
- **The rules**
  - Every number below comes from a named paper or an official page
  - Speed claims are the makers' own unless an independent measurer is named

---

## 1. The weapons each camp brings

::: flow
title: The Sculptors' weapon: diffusion
Pure noise -> *Denoise a little* :: same network, many passes -> Denoise again -> Clean image
:::

::: flow
title: The Typists' weapon: autoregression
Start token -> *Predict the next piece* :: a word, an image patch or a whole scale -> Append it -> Repeat until done
:::

::: flow
title: The Parallel Writers' weapon: masked diffusion for text
Every position masked -> *Predict all positions at once* -> Keep the confident tokens, re-mask the rest -> Repeat for a few steps -> Finished text
:::

::: timeline
title: The pendulum on images
Jun 2020 | DDPM: diffusion matches the best image models on CIFAR-10
Jan 2021 | DALL·E: a 12B autoregressive transformer draws images token by token
Dec 2021 | Latent diffusion: denoise in a small compressed space; becomes Stable Diffusion
Jun 2022 | Parti: a 20B autoregressive text-to-image model
Dec 2022 | DiT: diffusion with a Transformer backbone, FID 2.27 on ImageNet 256
Apr 2024 | VAR: autoregressive next-scale prediction beats DiT; later NeurIPS 2024 best paper
Jun 2024 | LlamaGen: plain next-token prediction reaches FID 2.18
caption: Images swung from autoregressive to diffusion and back within four years.
:::

- **Diffusion (DDPM, 2020):** learn to undo a fixed noising process; 1,000 noising steps in the original
- **Autoregression:** factor the output into pieces and predict each one from all the earlier ones
- **Masked diffusion for text:** noise means "masked"; the model unmasks many tokens per step

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Sculptors
claim: You can't paint a picture left to right. Every pixel depends on every other pixel.
+ DDPM (Ho, 2020): FID 3.17 on CIFAR-10, state of the art at the time
+ Latent diffusion (Rombach, 2021) moved the work into a compressed space and became Stable Diffusion
+ DiT (Peebles and Xie, 2022): FID **2.27** on ImageNet 256, beating every diffusion model before it
+ Each pass sees the whole canvas, so early mistakes can be fixed later
:::

::: argue
side: right
camp: The Typists
claim: Next-token prediction conquered language. Give it the right "token" and it conquers pictures too.
+ VAR (Tian, 2024) predicts the next scale, coarse to fine; ImageNet 256 FID fell from 18.65 to **1.73**
+ It beat diffusion transformers on quality, speed, data efficiency and scaling, and ran about **20×** faster than the autoregressive baseline
+ VAR won a NeurIPS 2024 best paper award
+ LlamaGen (2024) used a plain Llama-style model and reached FID **2.18**, beating LDM and DiT
:::

::: argue
side: left
camp: The Parallel Writers
claim: Typing one token at a time is the bottleneck of every chatbot. We remove it.
+ Mercury Coder Mini: about **1,109** tokens per second, Mercury Coder Small about **737**, on H100s, measured by Artificial Analysis
+ Its makers report quality comparable to speed-optimised frontier models (Inception Labs, 2025)
+ LLaDA 8B (Nie, 2025), trained from scratch, was competitive with LLaMA3 8B at in-context learning
+ Google's Gemini Diffusion page claims about **1,479** tokens per second
:::

::: bars
title: ImageNet 256 quality, lower is better
caption: Fréchet inception distance (FID), class-conditional ImageNet 256×256, from each paper's abstract.
Autoregressive baseline (before VAR) | 18.65 | 18.65
Diffusion transformer, DiT-XL/2 | 2.27 | 2.27
*LlamaGen, plain next-token | 2.18 | 2.18
*VAR, next-scale | 1.73 | 1.73
:::

---

## 3. Round 2: the attacks

::: round
The Typists attack the Sculptors
:::

::: argue
side: right
camp: The Typists
target: The Sculptors
claim: Diffusion is a separate world. Autoregression plugs into everything the language model industry has already built.
+ LlamaGen got a **326% to 414%** speed-up just by running on existing LLM serving frameworks
+ VAR showed power-law scaling with correlation near **−0.998**, the same kind of law that drove language models
+ The original DDPM needed 1,000 denoising passes for one image
:::

::: versus
title: What each camp inherits
@ Diffusion
- Its own samplers and schedules
- Many passes per output
+ Whole canvas visible every pass
+ Errors can be fixed later
@ Autoregression
+ Same code as a language model
+ KV cache and serving stacks
+ Known scaling laws
- An early mistake is permanent
:::

::: round
The Sculptors attack the Typists
:::

::: argue
side: left
camp: The Sculptors
target: The Typists
claim: Your best image model only works because you stole our idea.
+ VAR generates coarse to fine. That is exactly what diffusion does.
+ Dieleman (2024) showed that diffusion on images is approximately autoregression over frequencies: noise hides fine detail first, so denoising rebuilds coarse structure before detail
+ The step count fell long ago: DDIM (2020) sampled 10 to 50 times faster than DDPM
:::

::: round
The Parallel Writers attack the Typists
:::

::: argue
side: left
camp: The Parallel Writers
target: The Typists
claim: Left-to-right is a habit, not a law, and it has a known failure.
+ The reversal curse: train on "A is B" and a left-to-right model often can't answer "B is who?"
+ LLaDA beat GPT-4o on a reversal poem completion task
+ Prabhudesai and colleagues (2025): with limited data and plenty of compute, masked diffusion beats autoregression, because random masking trains on many orderings of the same text
:::

::: bars
title: The Parallel Writers' headline: decoding speed
caption: Tokens per second. Mercury figures measured by Artificial Analysis on H100s; Gemini Diffusion figure is Google's own claim, excluding overhead.
Mercury Coder Small | 737 | about 737
Mercury Coder Mini | 1109 | about 1,109
*Gemini Diffusion | 1479 | about 1,479
:::

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Typists
target: The Parallel Writers
claim: Speed bought with quality is a discount, not a breakthrough.
+ Fast-dLLM (2025) traced the quality loss in parallel decoding to broken dependencies: tokens decoded together are assumed independent
+ Diffusion language models lacked a KV cache, which is one reason open ones ran slower than autoregressive models
+ Google's own table shows Gemini Diffusion behind Gemini 2.0 Flash-Lite on GPQA Diamond, 40.4% against 56.5%
:::

::: argue
side: left
camp: The Parallel Writers
claim: Every one of those problems is already being engineered away.
+ Fast-dLLM added a block-wise approximate KV cache and confidence-aware parallel decoding: up to **27.6×** throughput with little accuracy loss
+ Gemini Diffusion beat Flash-Lite on LiveCodeBench, MBPP and AIME 2025 in the same table
+ In June 2026 Google released DiffusionGemma, an open 26B mixture-of-experts diffusion model that writes 256-token blocks in parallel
:::

::: stats
title: DiffusionGemma, as Google described it (June 2026)
26B | total parameters, mixture of experts
3.8B | parameters active per step
256 | tokens produced in parallel per block
1,000+ | tokens per second on one H100
:::

::: argue
side: left
camp: The Sculptors
claim: Discrete diffusion for text is not a stunt. It won a best paper too.
+ SEDD (Lou, Meng and Ermon) won an ICML 2024 best paper award for discrete diffusion on text
+ So both top conferences of 2024 crowned a paper from the other camp's territory
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The swap
claim: Images are going autoregressive while text is going diffusion. Both can't be the right direction.
+ The NeurIPS 2024 best paper was an autoregressive image model (VAR)
+ The ICML 2024 best paper was a diffusion text model (SEDD)
+ Each camp's strongest new result is in the other camp's home field
:::

::: argue
side: mid
camp: The hybrids
claim: The best models are both at once, so the motion may have no answer.
+ MAR (Li, 2024) is autoregressive over tokens but models each token with a small diffusion process, so it needs no discrete tokenizer
+ Transfusion (Meta, 2024): one 7B transformer trained on 2T tokens, next-token loss for text and diffusion loss for images, on par with similar-size specialists
+ DiffusionGemma writes blocks one after another, and each block by diffusion: autoregressive across blocks, diffusion within them
:::

::: argue
side: mid
camp: The coarse-to-fine theory
claim: Diffusion and VAR may be the same algorithm in two disguises.
+ Dieleman (2024): image diffusion rebuilds low frequencies first, then high ones
+ VAR predicts low resolution first, then higher ones
+ If both are coarse-to-fine autoregression, the debate is about the ordering, not the method. Dieleman also notes the frequency view does not fit language.
:::

::: lanes
title: Where the lines blurred
Autoregressive ↔ diffusion | MAR, diffusion loss per token || An autoregressive model whose every step is a tiny diffusion.
Text ↔ images | Transfusion || One network, two losses, both modalities.
Blocks ↔ steps | DiffusionGemma || Typed block by block, sculpted inside each block.
Frequency ↔ scale | Dieleman, VAR || Both build the picture from coarse to fine.
:::

> Tangent: the first DALL·E (January 2021) was autoregressive. DALL·E 2 (2022) switched to diffusion. The pendulum this debate describes already swung once inside a single product line.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Sculptors | The Typists | The Parallel Writers
Image quality today | 2 | 3! ~ VAR | 1
Text quality today | 0 | 3! | 2 ~ close at 8B
Raw decoding speed for text | 0 | 1 | 3! ~ 1,000+ tokens/s
Reuse of LLM serving stacks | 1 | 3! | 1 ~ approximate KV cache
Editing and in-filling | 3! | 1 | 3 ~ any position
Reversal and any-order tasks | 2 | 0 | 3!
Learning from scarce data | 2 | 1 | 3! ~ Prabhudesai 2025
Known scaling laws | 2 | 3! | 2
caption: Filled dots: how well the camp's method fits the need. Green: the camp that wins that row.
:::

::: decide
title: What a builder picks in late 2026
What are you generating?
- Images, and you want the simplest stack -> Autoregressive, reusing LLM serving
- Images, and you need editing and in-filling -> Diffusion
- Text, quality first -> Autoregressive
- Text, latency first -> A diffusion language model, and check its quality on your task
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If VAR and diffusion both go coarse to fine, what exactly did VAR beat?**
  - Maybe only the old pixel-by-pixel ordering, not diffusion itself
- **If text diffusion is faster but a little worse, will speed or quality decide?**
  - Coding assistants and chat may answer differently
- **If masked diffusion beats autoregression when data runs out, does it win once the internet is used up?**
  - Debate 017 asks whether synthetic data makes that question moot
- **If the best systems are hybrids, should "diffusion vs autoregressive" be retired as a question?**
  - Or is "which part of the output gets which method" the real debate
- **Is a diffusion language model with a KV cache and block-wise decoding still diffusion?**
  - Every fix borrows something from the Typists

---

## 8. Open forks — your call

**F1. Which camp do you want to build on?** A small masked diffusion model for text is trainable on one GPU.

**F2. Do we run the experiment?** Train a tiny autoregressive and a tiny masked diffusion model on the same small text and compare loss after many epochs.

**F3. Should the coarse-to-fine theory get its own debate?** It is the most surprising claim here.

**F4. How deep on samplers?** DDIM, consistency models and flow matching all cut the number of diffusion steps.

**F5. Should video and audio join?** Dieleman notes the frequency argument changes for raw audio.

**F6. Do the hybrids deserve a camp of their own?** Round 4 suggests they might already be winning.

**F7. Deliverable shape.** Keep the argued format, or add an animated denoising strip next to a token-by-token strip?

---

## Cross-debate notes

Debate 004 is the Typists' quiet advantage: the KV cache. It is also the reason diffusion language models had to invent an approximate one.

Debate 014 is this debate's twin. Diffusion language models read in both directions like BERT, so the Parallel Writers are the Readers' revenge on decoder-only models.

Debate 006 shares the Sculptors' idea of refining a whole scene at once. Neural radiance fields optimise every point of a 3-D scene together rather than building it piece by piece.

---

## Sources (plain text)

Ho, Jain, Abbeel. *Denoising diffusion probabilistic models.* NeurIPS 2020. arXiv:2006.11239.

Song, Meng, Ermon. *Denoising diffusion implicit models (DDIM).* ICLR 2021. arXiv:2010.02502.

Ramesh et al. *Zero-shot text-to-image generation (DALL·E).* ICML 2021. arXiv:2102.12092.

Rombach et al. *High-resolution image synthesis with latent diffusion models.* CVPR 2022. arXiv:2112.10752.

Yu et al. *Scaling autoregressive models for content-rich text-to-image generation (Parti).* 2022. arXiv:2206.10789.

Peebles, Xie. *Scalable diffusion models with transformers (DiT).* ICCV 2023. arXiv:2212.09748.

Tian et al. *Visual autoregressive modeling: scalable image generation via next-scale prediction (VAR).* NeurIPS 2024, best paper. arXiv:2404.02905.

Sun et al. *Autoregressive model beats diffusion: Llama for scalable image generation (LlamaGen).* 2024. arXiv:2406.06525.

Li et al. *Autoregressive image generation without vector quantization (MAR).* NeurIPS 2024. arXiv:2406.11838.

Zhou et al. *Transfusion: predict the next token and diffuse images with one multi-modal model.* 2024. arXiv:2408.11039.

Lou, Meng, Ermon. *Discrete diffusion modeling by estimating the ratios of the data distribution (SEDD).* ICML 2024, best paper. arXiv:2310.16834.

Nie et al. *Large language diffusion models (LLaDA).* 2025. arXiv:2502.09992.

Inception Labs. *Mercury: ultra-fast language models based on diffusion.* June 2025. arXiv:2506.17298.

Wu et al. *Fast-dLLM: training-free acceleration of diffusion LLM by enabling KV cache and parallel decoding.* 2025. arXiv:2505.22618.

Prabhudesai et al. *Diffusion beats autoregressive in data-constrained settings.* 2025. arXiv:2507.15857.

Berglund et al. *The reversal curse.* 2023. arXiv:2309.12288.

Dieleman. *Diffusion is spectral autoregression.* Blog post, 2 September 2024.

Google DeepMind. *Gemini Diffusion* model page, May 2025.

Google. *DiffusionGemma* announcement, 10 June 2026.

NeurIPS. *Announcing the NeurIPS 2024 best paper awards,* 10 December 2024.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Sculptors' reading list**
- Ho et al. *DDPM.* arXiv:2006.11239.
- Song et al. *DDIM.* arXiv:2010.02502.
- Rombach et al. *Latent diffusion.* arXiv:2112.10752.
- Peebles, Xie. *DiT.* arXiv:2212.09748.

**The Typists' reading list**
- Ramesh et al. *DALL·E.* arXiv:2102.12092.
- Tian et al. *VAR.* arXiv:2404.02905.
- Sun et al. *LlamaGen.* arXiv:2406.06525.

**The Parallel Writers' reading list**
- Lou et al. *SEDD.* arXiv:2310.16834.
- Nie et al. *LLaDA.* arXiv:2502.09992.
- Inception Labs. *Mercury.* arXiv:2506.17298.
- Wu et al. *Fast-dLLM.* arXiv:2505.22618.

**The arguments that confuse everyone**
- Dieleman. *Diffusion is spectral autoregression.* 2024.
- Li et al. *MAR.* arXiv:2406.11838.
- Zhou et al. *Transfusion.* arXiv:2408.11039.
- Prabhudesai et al. *Diffusion beats autoregressive in data-constrained settings.* arXiv:2507.15857.
