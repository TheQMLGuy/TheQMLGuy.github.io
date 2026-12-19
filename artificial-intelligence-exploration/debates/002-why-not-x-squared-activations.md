# Debate 002 — Why not x², eˣ or log x as activations?

**Status:** open — draft 0.6
**Opened:** 2026-10-22
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Five camps, one motion: which bend should a neuron use? Every candidate is nonlinear, and three of them break in three different ways. Then the "banned" one turns out to be hiding inside today's best large language models.
**Category:** Neural network basics
**Framing as asked:** "Why don't we use y = x² as an activation function? Is nonlinearity everything we need? And why only tanh, why not other trigonometric ones?" Follow-ups: "why not eˣ?" and "what about log x?", argued, not summarised

---

## 0. The motion: is nonlinearity all an activation needs?

::: lanes
title: The five camps
The Polynomialists | x², squared ReLU, bilinear layers || "Why not? Multiplication is all you need."
The Exponentialists | eˣ, sigmoid, tanh, softmax, ELU || "Every activation that works is eˣ in a wrapper."
The Logarithmists | log(1+x), softplus, symlog || "Don't explode. Compress."
The Rectifiers | ReLU, leaky ReLU || "max(0, x). The cheapest bend that works."
The Smoothers | GELU, SiLU (Swish), tanh, Mish || "Kinks were a 2012 shortcut. Curves train better."
caption: All five are nonlinear. That is the entry ticket, not the qualification.
:::

- **What the question assumed**
  - That being nonlinear is enough: it is necessary, nowhere near sufficient
  - That tanh is the only sensible curve: there is a zoo of hundreds, and a 2024 survey counted 400
  - That trigonometric activations are unexplored: sine is a published, working tool, with a narrow home
- **The rules of this debate**
  - Each camp argues to win; every claim is sourced
  - The judge is a property, not a vote: can a network built from this bend learn anything, and can it be trained?

---

## 1. The weapons each camp brings

::: flow
title: Why every network needs a bend at all
Linear layer -> Linear layer -> Linear layer -> *Collapses into one linear layer* :: stacking does nothing without a bend
:::

::: flow
title: The Polynomialists' weapon
Input -> Linear map -> *Square it* :: x² or max(0, x)² -> Next layer :: one layer now holds every pairwise product
:::

::: flow
title: The Exponentialists' weapon
Input -> Linear map -> *eˣ* -> Wrapper :: divide, subtract, normalise -> Sigmoid, tanh, softmax, ELU
:::

::: flow
title: The Logarithmists' weapon
Input -> Linear map -> *Patch the domain* :: log(1 + x), log(1 + |x|) -> Huge values squeezed into small ones
:::

::: flow
title: The Rectifiers' weapon
Input -> Linear map -> *max(0, x)* :: slope 1 or 0, nothing to compute -> Sparse output :: about half the units are off
:::

::: flow
title: The Smoothers' weapon
Input -> Linear map -> *x × a soft gate* :: GELU uses the normal curve, SiLU uses the sigmoid -> Smooth curve with a small dip below zero
:::

- **The theorem everyone cites:** Leshno, Lin, Pinkus and Schocken (1993): a one-hidden-layer network can approximate any continuous function if and only if its activation is not a polynomial
- **The dates:** sigmoid and tanh through the 1990s; ReLU made famous by Nair and Hinton (2010) and AlexNet (2012); ELU (2015); GELU (2016); Swish (2017); squared ReLU in Primer (2021)

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Polynomialists
claim: The simplest nonlinearity is a product. Everything else is a costume.
+ x² is cheap, smooth everywhere, and its derivative 2x is trivial
+ Under homomorphic encryption, a square is one multiply; ReLU is not computable directly. CryptoNets (2016) ran on x².
+ Primer (So and colleagues, 2021) found that squaring ReLU, plus one convolution change, cut training cost about 4 times at 500M parameters
+ NVIDIA's Nemotron-4 15B uses squared ReLU in its feed-forward layers
:::

::: argue
side: right
camp: The Exponentialists
claim: eˣ passes the test x² fails, and it is already inside every model you use.
+ eˣ is not a polynomial, so Leshno's theorem says it is universal
+ It is smooth, monotonic, one-to-one and convex: everything x² isn't
+ Sigmoid, tanh, softplus, softmax and ELU are all eˣ, rearranged
+ Attention weights every token with a normalised eˣ
:::

::: argue
side: left
camp: The Logarithmists
claim: Real data spans orders of magnitude. Only a log can tame that.
+ Rewards, prices and counts can run from 0.01 to 10,000 in one stream
+ DreamerV3 (Hafner and colleagues, 2023) squashes predictions with symlog so one agent works across very different games
+ Softplus, log(1 + eˣ), is the most famous smooth activation of the log family
+ NLReLU (2019) puts a log on ReLU's positive side to slow its growth
:::

::: argue
side: right
camp: The Rectifiers
claim: Deep learning took off the year it stopped using curves.
+ AlexNet (2012): ReLU reached 25% training error on CIFAR-10 six times faster than tanh
+ Slope is exactly 1 for active units, so gradients don't shrink layer by layer
+ Nothing to compute but a comparison with zero
+ At the start of training about half the units output zero, so representations are sparse
:::

::: argue
side: left
camp: The Smoothers
claim: A kink at zero is a shortcut, and the best models dropped it.
+ GELU became the default in BERT and the GPT series
+ Swish (Ramachandran and colleagues, 2017) improved ImageNet top-1 by 0.9% on Mobile NASNet-A and 0.6% on Inception-ResNet-v2, swapping nothing but the activation
+ Smooth curves give smooth gradients: no unit ever gets stuck at exactly zero
+ tanh, the old Smoother, is zero-centred with a slope of 1 at the origin
:::

::: spectrum
title: How fast each bend grows, the conditioning axis
ends: Bounded | Explodes
tanh, sigmoid | 4
log(1 + |x|) | 24
ReLU, GELU, SiLU | 46
x² | 72
eˣ | 96
caption: Left of ReLU, gradients risk fading. Right of it, values risk blowing up as layers stack. The fight is over who survives depth.
:::

---

## 3. Round 2: the attacks

::: round
The Rectifiers attack the Polynomialists
:::

::: argue
side: right
camp: The Rectifiers
target: The Polynomialists
claim: A layer of x² neurons, however wide, is one quadratic. It can't even draw a cubic.
+ Expand the sum of squared linear terms and it collapses into a single quadratic form plus a linear part
+ Leshno's theorem: polynomials are exactly the activations that are not universal
+ Stack L layers and the degree becomes 2 to the power L; values and gradients blow up with it
+ x and −x give the same output, so the sign of the input is gone
:::

::: flow
title: Why x² collapses
Σ v × (w·x + b)² -> Expand each square -> *xᵀAx + cᵀx + d* :: one quadratic, any width -> Can't represent x³
:::

::: bars
title: What depth does to an x² network: degree of the polynomial
caption: Each squared layer doubles the degree. Universal in principle, unusable in practice: the Sisyphus paper (2021) documents polynomial networks failing to train after a few layers.
1 layer | 2 | degree 2
2 layers | 4 | degree 4
3 layers | 8 | degree 8
5 layers | 32 | degree 32
*8 layers | 256 | degree 256
:::

::: round
Everyone attacks the Exponentialists
:::

::: argue
side: mid
camp: The other four camps
target: The Exponentialists
claim: eˣ is universal on paper and explosive in practice. Its gradient is itself.
+ Stack it and you get e to the e to the x: values overflow within a few layers
+ The derivative of eˣ is eˣ, so wherever the output is large, the gradient is just as large
+ For negative inputs both output and gradient fade to zero: vanishing on one side, exploding on the other
+ Its bias does nothing: e^(wx + b) is just e^b times e^(wx), a scale the next layer can absorb
:::

::: round
Everyone attacks the Logarithmists
:::

::: argue
side: mid
camp: The other four camps
target: The Logarithmists
claim: log x isn't defined on half the number line. Every negative input is a NaN.
+ An activation must accept any real number; log x fails for x ≤ 0
+ Patch it to log(1 + x) and the slope 1/(1 + x) fades as x grows
+ Patch it to log(1 + |x|) and it is even, so it loses the sign, like x²
+ Near zero the bare slope 1/x explodes
:::

::: lanes
title: Three ways to fail, and none of them is "not nonlinear"
x² | the Polynomialists || Fails on expressivity: a polynomial, so not universal.
eˣ | the Exponentialists || Fails on conditioning: universal, but explodes when stacked.
log x | the Logarithmists || Fails on domain: undefined for x ≤ 0.
:::

::: round
The Rectifiers attack the Smoothers
:::

::: argue
side: right
camp: The Rectifiers
target: The Smoothers
claim: Your oldest member, the sigmoid, is why deep nets didn't train for twenty years.
+ The sigmoid's slope is at most 0.25, so ten layers can shrink a gradient by about a million
+ tanh saturates at both ends: large inputs give near-zero gradients
+ GELU and SiLU need an exponential or error function per unit; ReLU needs a comparison
:::

::: bars
title: The steepest slope each bend ever offers
caption: Maximum derivative. Multiply it across 10 layers to see the best case for the gradient.
Sigmoid | 0.25 | 0.25 → 0.25¹⁰ ≈ 0.000001
tanh | 1 | 1, only at zero
*ReLU | 1 | 1 for every active unit
:::

::: round
The Smoothers attack the Rectifiers
:::

::: argue
side: left
camp: The Smoothers
target: The Rectifiers
claim: A ReLU that goes negative for every input is dead, and it never comes back.
+ Its gradient is exactly zero for all negative inputs, so a unit pushed there stops learning
+ The kink at zero means the gradient jumps from 0 to 1 with nothing in between
+ GELU and SiLU dip slightly below zero, and most large language models now use one of them or a gated form of one
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Polynomialists
claim: Banned by a theorem, and still winning the benchmarks.
+ Shazeer (2020) tested feed-forward layers in a Transformer: a pure product of two linear maps, no activation at all, beat ReLU, GELU and Swish
+ That "bilinear" layer is a degree-2 polynomial in its input
+ Primer's search over architectures picked squared ReLU on its own
:::

::: bars
title: The Polynomialists' answer: Transformer feed-forward variants (log-perplexity, lower is better)
caption: Shazeer, "GLU variants improve Transformer", 2020. Held-out log-perplexity on C4 after 65,536 steps.
ReLU | 1.997 | 1.997
Swish | 1.994 | 1.994
GELU | 1.983 | 1.983
*Bilinear (pure product) | 1.960 | 1.960
SwiGLU | 1.944 | 1.944
GEGLU | 1.942 | 1.942
:::

::: argue
side: right
camp: The Exponentialists
claim: We didn't lose. We were tamed, and then we took over.
+ ELU (Clevert, Unterthiner, Hochreiter, 2015) keeps eˣ only on the negative side, where it saturates gently
+ xLSTM (2024) replaced the LSTM's sigmoid gates with exponential gates, stabilised, to let memory revise itself
+ Softmax is eˣ divided by its sum: the single most-used nonlinearity in modern AI
:::

::: stats
title: The Exponentialists' family tree
1 / (1 + e⁻ˣ) | the sigmoid
(eˣ − e⁻ˣ) / (eˣ + e⁻ˣ) | tanh
log(1 + eˣ) | softplus, half log, half exponential
eˣ / Σ eˣ | softmax, inside every attention layer
:::

::: argue
side: left
camp: The Logarithmists
claim: Nobody uses bare log. Everybody uses wrapped log.
+ symlog: sign(x) × log(1 + |x|), defined everywhere, keeps the sign
+ log and eˣ are mirror images; they fail the same way and are fixed the same way, by bounding the domain and range
+ Cross-entropy loss is a log. Every classifier trains through one.
:::

::: argue
side: right
camp: The Rectifiers
claim: The fix for dying units is a slope, not a curve.
+ Leaky ReLU gives negatives a small slope, so no unit is ever fully dead
+ He initialisation (2015) was derived for rectifiers and keeps signals steady through deep stacks
+ Squared ReLU and ReGLU, two of the strongest variants above, are still built on max(0, x)
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between products and activations
claim: The activation in today's large language models is half a polynomial.
+ SwiGLU computes SiLU(xW) times xV: a smooth gate multiplied by a plain linear map
+ It is used in LLaMA and PaLM. Drop the SiLU and you get the bilinear layer, which still beat ReLU.
+ So the Smoothers won the benchmark with a Polynomialist trick inside
:::

::: argue
side: mid
camp: The blur between "polynomial" and "not polynomial"
claim: ReLU is a polynomial. Twice.
+ On x < 0 it is 0; on x > 0 it is x. Each piece is a polynomial of degree 0 or 1.
+ Leshno's ban is only on one polynomial over the whole line. Glue two together at a kink and the ban lifts.
+ Kolmogorov-Arnold networks (Liu and colleagues, 2024) put learnable splines on every edge: piecewise polynomials, by design
:::

::: argue
side: mid
camp: The outsider: sine
claim: Fourier series can build any function from sines. So sine should be the universal activation.
+ Sine is bounded, smooth, defined everywhere, with a bounded slope: it passes every structural test above
+ SIREN (Sitzmann and colleagues, 2020) uses sine activations, with a first-layer frequency of 30, and fits images, audio and 3D shapes far better than ReLU
+ Networks learn low frequencies first (spectral bias, Rahaman and colleagues, 2019). Sine features (Tancik and colleagues, 2020) are the cure.
+ The catch: periodic means far-apart inputs collide, and the loss surface fills with local minima
:::

::: versus
title: The Fourier argument, read carefully
@ Taylor route (polynomials)
- Local: matches derivatives at one point
- Basis 1, x, x², ...: exactly the x² activation, truncated
- Converges only inside a radius; blind at a jump
- So the Taylor analogy explains why x² fails
@ Fourier route (sines)
+ Global: built from integrals over the whole period
+ Basis of sines and cosines: not polynomial, so it passes Leshno
+ Converges for any square-integrable function, jumps included
- Still overshoots about 9% at every jump, forever (the Gibbs phenomenon)
:::

::: flow
title: Two kinds of "universal" that the sine argument blends
Fixed Fourier basis :: infinitely many set frequencies -> Complete, but needs many terms -> *A network with sine units* :: learns which few frequencies matter -> Adaptive, sparse Fourier model
:::

::: lanes
title: Where the lines blurred
Polynomial ↔ smooth | SwiGLU, bilinear layers || The winning activation multiplies, like x².
Polynomial ↔ rectifier | ReLU, splines, squared ReLU || Piecewise polynomials pass the theorem that bans polynomials.
Activation ↔ encoding | SIREN, Fourier features || Sine works best as a choice of prior, not a default.
:::

> Tangent: the Leshno theorem needs a bias term for sine to work. Without one, every sin(wx) is an odd function, so a sum of them can never produce cos x.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | Polynomialists | Exponentialists | Logarithmists | Rectifiers | Smoothers
Universal with one hidden layer | 0 | 3 | 2 ~ once patched | 3 | 3!
Defined for every input | 3 | 3 | 0 ~ bare log | 3 | 3!
Cheap to compute | 2 | 1 | 1 | 3! | 2
Runs under encryption | 3! | 0 | 0 | 0 | 0
Turns scores into probabilities | 0 | 3! ~ softmax | 0 | 0 | 1
Squeezes huge value ranges | 0 | 0 | 3! ~ symlog | 1 | 1
Survives many layers | 0 | 0 | 1 | 2 ~ dying units | 3!
Keeps the sign of the input | 0 ~ x² | 3 | 1 | 2 | 3!
Sparse outputs | 1 | 0 | 0 | 3! | 1
Best Transformer feed-forward | 3 ~ bilinear core | 1 | 0 | 2 ~ ReGLU | 3! ~ SwiGLU
caption: Filled dots: how well the camp's bend fits the need. Green: the row winner. No camp wins every row.
:::

::: flow
title: What an activation actually has to pass
Nonlinear :: entry ticket -> Not a polynomial :: or piecewise -> Defined everywhere -> *Well-conditioned under depth* -> Right prior for the data
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands. These are the knots the debate leaves tied.

- **If a pure product beat ReLU inside a Transformer, did the theorem against polynomials matter?**
  - The theorem is about one hidden layer; Transformers stack dozens with normalisation between them
- **If ReLU is a polynomial on each side, what exactly does "not a polynomial" rule out?**
  - Only one smooth polynomial over the whole line, which nobody would choose anyway
- **If every bounded activation is eˣ in a wrapper, is eˣ the winner or the loser?**
  - Both, depending on whether you count the wrapper
- **If sine passes every structural test, why isn't it the default?**
  - Periodicity is a prior; it helps only when the data repeats
- **If monotonicity was the old rule, why are GELU, SiLU and Mish all non-monotonic?**
  - The rule turned out to be a habit, not a requirement

---

## 8. Open forks — your call

**F1. Do we run the experiment?** A tiny network fitting x³ and sin x with x², tanh, ReLU and sine units: x² should fail the cubic and sine should nail the sine.

**F2. Should gated activations (GLU, SwiGLU) get their own camp?** They won the Transformer benchmark and blur the Polynomialists into the Smoothers.

**F3. How deep on the mathematics?** Keep the one-line quadratic collapse, or prove Leshno's theorem properly?

**F4. Learned activations as a sixth camp?** PReLU, Padé units and Kolmogorov-Arnold networks ask why pick a fixed bend at all.

**F5. Is sine a camp or a footnote?** Section 5 treats it as an outsider; Debate 006 might argue it deserves more.

**F6. Should the property checklist become a printable one-pager?** It is the most reusable part of this debate.

**F7. Deliverable shape.** Keep this argued format for the foundations debates too, or give them a calmer textbook layout?

---

## Cross-debate notes

Debate 006 is where the sine outsider wins outright. Neural radiance fields made Fourier-feature positional encoding famous, the same cure for spectral bias that Round 4 describes.

Debate 001 is where the Exponentialists' gating argument lives. The LSTM pairs sigmoid gates with tanh, and xLSTM rebuilt it around exponential gates.

Debate 008 asks what deep learning is. This debate supplies the smallest answer: stacked linear maps collapse into one, and the bend between them is what makes depth mean anything.

---

## Sources (plain text)

Cybenko. *Approximation by superpositions of a sigmoidal function.* 1989.

Hornik. *Approximation capabilities of multilayer feedforward networks.* 1991.

Leshno, Lin, Pinkus, Schocken. *Multilayer feedforward networks with a nonpolynomial activation function can approximate any function.* Neural Networks 6(6), 1993.

Garimella, Jha, Reagen. *Sisyphus: a cautionary tale of using low-degree polynomial activations in privacy-preserving deep learning.* 2021. arXiv:2107.12342.

Gilad-Bachrach et al. *CryptoNets: applying neural networks to encrypted data with high throughput and accuracy.* ICML 2016.

So et al. *Primer: searching for efficient Transformers for language modeling.* NeurIPS 2021. arXiv:2109.08668.

NVIDIA. *Nemotron-4 15B technical report.* 2024. arXiv:2402.16819.

Shazeer. *GLU variants improve Transformer.* 2020. arXiv:2002.05202.

Krizhevsky, Sutskever, Hinton. *ImageNet classification with deep convolutional neural networks.* NeurIPS 2012.

Nair, Hinton. *Rectified linear units improve restricted Boltzmann machines.* ICML 2010.

He et al. *Delving deep into rectifiers.* ICCV 2015. arXiv:1502.01852.

Clevert, Unterthiner, Hochreiter. *Fast and accurate deep network learning by exponential linear units (ELUs).* ICLR 2016. arXiv:1511.07289.

Hendrycks, Gimpel. *Gaussian error linear units (GELUs).* 2016. arXiv:1606.08415.

Ramachandran, Zoph, Le. *Searching for activation functions (Swish).* 2017. arXiv:1710.05941.

Misra. *Mish: a self regularized non-monotonic activation function.* BMVC 2020. arXiv:1908.08681.

Hafner et al. *Mastering diverse domains through world models (DreamerV3).* 2023. arXiv:2301.04104.

Liu et al. *Natural-logarithm-rectified activation function in convolutional neural networks (NLReLU).* 2019. arXiv:1908.03682.

Beck et al. *xLSTM: extended long short-term memory.* NeurIPS 2024. arXiv:2405.04517.

Liu et al. *KAN: Kolmogorov-Arnold networks.* 2024. arXiv:2404.19756.

Sitzmann et al. *Implicit neural representations with periodic activation functions (SIREN).* NeurIPS 2020. arXiv:2006.09661.

Rahaman et al. *On the spectral bias of neural networks.* ICML 2019. arXiv:1806.08734.

Tancik et al. *Fourier features let networks learn high frequency functions in low dimensional domains.* NeurIPS 2020. arXiv:2006.10739.

Kunc, Kléma. *Three decades of activations: a comprehensive survey of 400 activation functions for neural networks.* 2024. arXiv:2402.09092.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Polynomialists' reading list**
- Garimella et al. *Sisyphus.* arXiv:2107.12342.
- So et al. *Primer.* arXiv:2109.08668.
- Shazeer. *GLU variants improve Transformer.* arXiv:2002.05202.
- Chrysos et al. *Deep polynomial neural networks.* IEEE TPAMI, 2022.

**The Exponentialists' reading list**
- LeCun, Bottou, Orr, Müller. *Efficient BackProp.* 1998.
- Clevert et al. *ELUs.* arXiv:1511.07289.
- Klambauer et al. *Self-normalizing neural networks (SELU).* arXiv:1706.02515.
- Beck et al. *xLSTM.* arXiv:2405.04517.

**The Logarithmists' reading list**
- Hafner et al. *DreamerV3.* arXiv:2301.04104.
- Liu et al. *NLReLU.* arXiv:1908.03682.
- Dugas et al. *Incorporating second-order functional knowledge for better option pricing (softplus).* NeurIPS 2000.

**The Rectifiers' reading list**
- Nair, Hinton. *Rectified linear units.* ICML 2010.
- Glorot, Bordes, Bengio. *Deep sparse rectifier neural networks.* AISTATS 2011.
- Maas, Hannun, Ng. *Rectifier nonlinearities improve neural network acoustic models (leaky ReLU).* ICML 2013.
- He et al. *Delving deep into rectifiers.* arXiv:1502.01852.

**The Smoothers' reading list**
- Glorot, Bengio. *Understanding the difficulty of training deep feedforward neural networks.* AISTATS 2010.
- Hendrycks, Gimpel. *GELUs.* arXiv:1606.08415.
- Ramachandran et al. *Swish.* arXiv:1710.05941.
- Misra. *Mish.* arXiv:1908.08681.

**The arguments that confuse everyone**
- Leshno et al. *Nonpolynomial activations are universal.* Neural Networks, 1993.
- Liu et al. *KAN.* arXiv:2404.19756.
- Sitzmann et al. *SIREN.* arXiv:2006.09661.
- Tancik et al. *Fourier features.* arXiv:2006.10739.
- Rahaman et al. *Spectral bias.* arXiv:1806.08734.
- Xu et al. *Frequency principle.* arXiv:1901.06523.
