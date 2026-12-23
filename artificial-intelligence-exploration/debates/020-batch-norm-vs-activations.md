# Debate 020 — Doesn't tanh already do batch norm's job?

**Status:** open — draft 0.1
**Opened:** 2026-12-22
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Sigmoid and tanh squash every layer's output into a fixed range, so why normalise as well? One side says the two are fighting over the same numbers. The other says a squashed output tells you nothing about the input that was squashed, and three inputs of 8, 10 and 12 all come out as 1.
**Category:** Neural network basics
**Framing as asked:** "Aren't activation functions doing the work of batch normalization? In ReLU it's understandable that we need batch normalization because it can shoot. But in sigmoid and tanh, it's already normalized in every layer. So aren't they pushing against each other?" Asked on a voice call, argued to confuse

---

## 0. The motion: if the activation already squashes, is batch norm redundant or even harmful?

::: lanes
title: The three camps
The Batch Normalizers | batch norm, layer norm, group norm, RMSNorm || "Bounding the output is not normalising the input. Measure the numbers and fix them every step."
The Self-Normalizers | SELU, LeCun's scaled tanh, zero-centred activations || "Pick the right activation and the numbers stay in line by themselves. No extra layer needed."
The Initializers | Xavier and He initialisation, Fixup, SkipInit, NFNets || "Get the scale right once, at the start, and keep it right by design. Normalisation was a crutch."
caption: The first camp says the activation and the normaliser do different jobs. The other two say one of them can do both.
:::

- **What batch norm does** (Ioffe and Szegedy, February 2015)
  - Takes the numbers going into a layer's activation, across one batch of examples
  - Subtracts their average, divides by their spread, so they centre on 0 with a spread of 1
  - Then multiplies by a learned scale (gamma) and adds a learned shift (beta), one pair per channel
- **What sigmoid and tanh do**
  - Sigmoid squeezes any number into the range 0 to 1, tanh into −1 to 1
  - The output is bounded; the input can be anything at all
- **What is at stake**
  - If the editor's intuition is right, every classic sigmoid network with batch norm was paying for two layers that cancel out
  - If it is wrong, the reason it is wrong is the reason deep networks became trainable

---

## 1. The weapons each camp brings

::: flow
title: The Batch Normalizers' weapon: measure, then correct, before the bend
Weighted sum :: any size -> *Batch norm* :: centre 0, spread 1 -> Learned scale and shift -> Sigmoid or tanh :: now in its sensitive middle
:::

::: flow
title: The Self-Normalizers' weapon: an activation that pulls the numbers home
Weighted sum -> *SELU* :: shrinks big values, lifts negative ones -> Next layer's inputs drift toward centre 0, spread 1 -> Repeat for every layer
:::

::: flow
title: The Initializers' weapon: start in the right place and stay there
Choose starting weights by the layer's width -> *Each layer keeps the spread it received* -> Residual branches start near zero -> No normalising layer at all
:::

- **The arithmetic every camp starts from:** a sigmoid's slope is its output times (1 − output)
  - At an input of 0: output 0.5, slope 0.5 × 0.5 = 0.25, the steepest it ever gets
  - At an input of 10: output 0.99995, slope about 0.00005, five thousand times flatter
- **The dates:** LeCun's input normalisation advice (1998); Glorot and Bengio's initialisation (2010); He initialisation and batch norm (both February 2015); layer norm (2016); SELU (2017); group norm (2018); Fixup (2019); NFNets (2021)

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Batch Normalizers
claim: The activation bounds what comes out. Nothing bounds what goes in, and a sigmoid fed big numbers is a flat line.
+ Ioffe and Szegedy put batch norm "immediately before the nonlinearity", on the weighted sum, exactly where a sigmoid is vulnerable
+ They tried to train the original Inception network with sigmoid: it "remained at the accuracy equivalent to chance"
+ The same network with sigmoid and batch norm reached 69.8% accuracy on ImageNet
+ Their own words: batch norm "makes it possible to use saturating nonlinearities by preventing the network from getting stuck in the saturated modes"
:::

::: argue
side: right
camp: The Self-Normalizers
claim: The editor is half right. The activation can do the normalising, if you build the right activation.
+ Klambauer and colleagues (2017) designed SELU so that layer after layer, activations converge toward a mean of 0 and a spread of 1, with no normalising layer
+ They proved it with the Banach fixed-point theorem, and proved bounds on the variance that rule out vanishing and exploding gradients
+ Self-normalising networks beat every competing fully connected method across 121 UCI datasets and on the Tox21 drug benchmark
+ LeCun and colleagues (1998) already scaled tanh to 1.7159 × tanh(2x/3) so that a normalised input gives outputs with a spread near 1
:::

::: argue
side: left
camp: The Initializers
claim: Saturation is a starting-point problem. Start the weights at the right scale and the inputs never get big.
+ Glorot and Bengio (2010) watched sigmoid networks push their top hidden layer into saturation early in training, and fixed it with a starting-weight rule tied to each layer's width
+ He and colleagues (2015) did the same for ReLU and trained a 30-layer plain network from scratch where the older rule stalled
+ Zhang and colleagues (2019, Fixup) trained residual networks of 10,000 layers with no normalisation, "as stable as training with normalization"
:::

::: bars
title: The saturation cliff: the sigmoid's slope as the input grows
caption: Slope = output × (1 − output). The gradient that flows back through a neuron is multiplied by this number.
Input 0 | 0.25 | 0.25 | output 0.5
Input 1 | 0.197 | 0.20 | output 0.73
Input 2 | 0.105 | 0.10 | output 0.88
Input 3 | 0.045 | 0.045 | output 0.95
*Input 5 | 0.0066 | 0.0066 | output 0.993
*Input 10 | 0.00005 | 0.00005 | output 0.99995
:::

- **Why the cliff matters across layers**
  - Even at the best case, slope 0.25, ten sigmoid layers multiply a gradient by 0.25 ten times, about 0.000001
  - Saturated neurons make it far worse, which is the vanishing gradient

---

## 3. Round 2: the attacks

::: round
The Batch Normalizers attack the Self-Normalizers
:::

::: argue
side: left
camp: The Batch Normalizers
target: The Self-Normalizers
claim: "Already normalised" confuses a bounded output with a well-placed input. Here are three numbers that prove it.
+ Feed a sigmoid the weighted sums 8, 10 and 12 and it answers 0.9997, 0.99995 and 0.999994: three different inputs, one answer
+ Normalise the same three first and they become about −1.22, 0 and 1.22; the sigmoid now answers 0.23, 0.5 and 0.77
+ The network can only learn from differences it can see, and the raw sigmoid erased them
+ SELU's headline wins were on fully connected networks; the convolutional networks that won ImageNet kept a normalising layer
:::

::: lanes
title: The worked example in one picture
Without batch norm | 8 → 0.9997, 10 → 0.99995, 12 → 0.999994 || All three outputs round to 1. Slopes 0.0003, 0.00005 and 0.000006: almost nothing flows back.
With batch norm | 8 → −1.22 → 0.23, 10 → 0 → 0.5, 12 → 1.22 → 0.77 || Three clearly different outputs. Slopes 0.18, 0.25 and 0.18: the gradient survives.
caption: The same three examples in one batch. Batch norm moved them into the stretch where the sigmoid still bends.
:::

The smallest batch that shows the whole calculation has two examples, with weighted sums 8 and 12. Every column below is built from the columns to its left.

| Example | Weighted sum | Batch average = (8 + 12) ÷ 2 | Gap = weighted sum − batch average | Spread = square root of the average of gap × gap | Normalised = gap ÷ spread | Sigmoid of the weighted sum | Sigmoid of the normalised value | Slope after batch norm = output × (1 − output) |
|---|---|---|---|---|---|---|---|---|
| A | 8 | 10 | −2 | 2 | −1 | 0.9997 | 0.27 | 0.20 |
| B | 12 | 10 | +2 | 2 | +1 | 0.999994 | 0.73 | 0.20 |

> Tangent: with a batch of exactly two examples, batch norm always outputs −1 and +1, whatever the two inputs were, because the spread is always half the gap between them. It is the extreme case of a real weakness: Wu and He (2018) measured batch norm's error on ResNet-50 at a batch of 2 and found group norm 10.6% lower.

::: round
The Self-Normalizers hit back at the Batch Normalizers
:::

::: argue
side: right
camp: The Self-Normalizers
target: The Batch Normalizers
claim: You admitted the fight yourselves. Batch norm drags a sigmoid's inputs into its straight part, then needs extra parameters to drag them back out.
+ Ioffe and Szegedy wrote it: "normalizing the inputs of a sigmoid would constrain them to the linear regime of the nonlinearity"
+ Between about −2 and 2 the sigmoid is close to a straight line, and a stack of straight lines is one straight line
+ That is why they added the learned scale and shift, which can turn the normalisation back into the identity
+ If the network learns to undo batch norm, the editor's "pushing against each other" is literally what happens
:::

::: versus
title: What each side of the activation gets, and gives up
@ Bounded activation alone (sigmoid, tanh)
+ Output can never explode
+ Nothing extra to compute
+ Behaves the same in training and testing
- Input can drift into the flat tails
- Sigmoid's outputs are all positive, never centred on 0
@ Batch norm before the activation
+ Inputs land in the activation's sensitive middle
+ Trains in far fewer steps
+ Rescues sigmoid networks that would not train at all
- Depends on the other examples in the batch
- Uses batch statistics in training and stored averages at test time
:::

::: round
The Initializers attack both
:::

::: argue
side: mid
camp: The Initializers
target: The Batch Normalizers and the Self-Normalizers
claim: You are both treating a symptom every step that could have been prevented once.
+ Brock and colleagues (2021): normaliser-free ResNets (NFNets) matched the batch-normed EfficientNet-B7 on ImageNet while training up to 8.7 times faster
+ Their largest model reached 86.5% top-1 on ImageNet with no batch norm anywhere
+ They list batch norm's costs: it depends on the batch size and creates interactions between examples
+ SELU needs its own special starting weights and its own version of dropout to work, so it is an initialisation scheme in disguise
:::

::: argue
side: left
camp: The Batch Normalizers
target: The Initializers
claim: Look inside your normaliser-free networks and you find normalisation.
+ NFNets standardise every weight matrix (scaled weight standardisation), which is normalising the weights instead of the activations
+ They also needed adaptive gradient clipping, because without it they were unstable at large learning rates and strong augmentation
+ Fixup needs a scalar multiplier and bias added around every residual branch to match normalised accuracy
+ Each "normalisation-free" recipe rebuilt a piece of what batch norm gives for free
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Batch Normalizers
claim: The scale and shift do not undo batch norm. They let each channel choose where on the curve to sit, while the statistics stay steady.
+ The normalised values are always centred and spread the same way; only the final scale and shift are learned
+ So a channel can choose the linear middle, the bend, or a deliberate push toward saturation, and the next batch cannot knock it off
+ In Ioffe and Szegedy's runs, batch-normed Inception reached the old accuracy of 72.2% in 14 times fewer steps
:::

The same two normalised values, −1 and +1, under three choices of learned scale and shift:

| Learned scale | Learned shift | Value going into the sigmoid = scale × normalised + shift | Sigmoid output for A | Sigmoid output for B | What the channel chose |
|---|---|---|---|---|---|
| 1 | 0 | −1 and +1 | 0.27 | 0.73 | stay in the sensitive middle |
| 2 | 1 | −1 and +3 | 0.27 | 0.95 | lean toward the upper bend |
| 2 | 10 | 8 and 12 | 0.9997 | 0.999994 | rebuild the original, saturation and all |

> Tangent: the third row is the Self-Normalizers' whole attack in one line. With a scale of 2 and a shift of 10, batch norm hands back the original 8 and 12 exactly. Batch norm can always choose to undo itself; the question is whether trained networks ever choose to.

::: argue
side: right
camp: The Self-Normalizers
claim: Zero-centring was the real fix, and an activation can provide it.
+ LeCun and colleagues (1998) recommended inputs centred on 0 and preferred tanh to sigmoid for this reason: sigmoid's all-positive outputs bias every layer after it
+ Glorot and Bengio (2010) blamed sigmoid's non-zero mean for the early saturation they saw, and found the zero-centred tanh and softsign less prone to it
+ SELU's two constants, a scale of about 1.0507 and a negative-side factor of about 1.6733, were chosen to make 0 and 1 the stable fixed point
:::

::: argue
side: mid
camp: The Initializers
claim: Batch norm's benefit in residual networks is something simpler, and one scalar reproduces it.
+ De and Smith (2020) argued batch norm helps deep residual networks by shrinking each residual branch relative to the skip path, biasing every block toward the identity at the start
+ Their SkipInit puts one learnable scalar, starting at zero, on each branch and trains deep residual networks without normalisation
+ If the gain is an identity bias at the start, it has nothing to do with the activation function at all
:::

::: stats
title: The numbers each side quotes
69.8% | Inception with sigmoid and batch norm; without batch norm it stayed at chance
14× | fewer training steps for batch-normed Inception to reach the original accuracy
121 | UCI datasets where SELU networks beat every competing fully connected method
10,000 | layers in a residual network trained with Fixup and no normalisation
8.7× | faster training for NFNets to match the batch-normed EfficientNet-B7
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The mechanism blur
claim: The whole fight assumes batch norm works by fixing the input distribution. That may not be why it works.
+ Ioffe and Szegedy's title says batch norm works by reducing "internal covariate shift", layers chasing moving input distributions
+ Santurkar and colleagues (2018) injected noise after every batch norm layer, with a non-zero mean, non-unit variance, changing every step
+ The noisy network nearly matched standard batch norm, even though its distributions were less stable than a network with no batch norm at all
+ They argue batch norm's real effect is a smoother loss landscape, so gradients are more predictable; if so, "pushing against each other" over distributions is the wrong frame
:::

::: argue
side: mid
camp: The placement blur
claim: Nobody agrees whether batch norm belongs before the activation or after it.
+ The original paper puts it before the nonlinearity
+ Mishkin and colleagues (2016) tested both on ImageNet at 128 pixels: CaffeNet scored 0.478 with batch norm before ReLU and 0.499 after
+ GoogLeNet went the other way, 0.603 before and 0.596 after, and both were below its 0.619 without batch norm
+ The same paper found sigmoid with batch norm (47.5%) beat tanh with batch norm (44.8%), which its authors called surprising, since tanh is the zero-centred one
:::

::: bars
title: Mishkin and colleagues: activation plus batch norm, ImageNet top-1 accuracy
caption: CaffeNet variant at 128 pixels (Mishkin, Sergievskiy and Matas, 2016). Batch norm narrowed the gap between activations; the bounded ones still trailed.
Linear | 38.4 | 38.4%
*tanh | 44.8 | 44.8%
*sigmoid | 47.5 | 47.5%
ELU | 49.8 | 49.8%
ReLU | 49.9 | 49.9%
PReLU | 50.3 | 50.3%
:::

::: argue
side: mid
camp: The gate blur
claim: Sometimes saturation is the point, and batch norm helped anyway.
+ An LSTM's gates use sigmoid because a gate stuck near 0 or 1 is a clean "closed" or "open"
+ Normalising a gate's input should fight that, by the editor's logic
+ Yet Cooijmans and colleagues (2016) added batch norm inside the LSTM's recurrent transitions and reported faster convergence and better generalisation
+ So batch norm and a deliberately saturating sigmoid can share a neuron and still help
:::

::: argue
side: mid
camp: The axis blur
claim: The field moved the normalising from across the batch to across each example, and changed the activation too.
+ Layer norm (Ba, Kiros and Hinton, 2016) normalises over one example's features, so it works with a batch of one
+ RMSNorm (Zhang and Sennrich, 2019) drops the mean-subtraction and keeps only the rescaling; Llama uses it before every attention and feed-forward block
+ Those same models use smooth ReLU-like activations (GELU, SwiGLU), not sigmoid or tanh, so the editor's exact pairing barely exists in modern large language models
:::

::: spectrum
title: Where each fix sits
ends: Measured and corrected while training | Kept in line by design, nothing measured
Batch norm | 8
Group norm | 15
Layer norm | 18
RMSNorm | 24
Weight standardisation (NFNets) | 50
SELU | 62
Scaled tanh (LeCun) | 68
Xavier and He initialisation | 85
Fixup and SkipInit | 92
caption: Positions are illustrative. Every recipe on the right still borrows something from the left.
:::

::: lanes
title: Where the lines blurred
Distribution ↔ landscape | Santurkar et al. 2018 || If batch norm smooths the loss rather than fixing distributions, it isn't competing with the activation for the same job.
Before ↔ after the activation | Mishkin et al. 2016 || Two architectures, opposite preferences, same paper.
Saturation bad ↔ saturation wanted | LSTM gates || Batch norm helped a network whose gates are meant to saturate.
Batch ↔ layer | layer norm, RMSNorm || Modern models normalise each example alone, next to activations that don't saturate.
:::

> Tangent: a trained batch norm layer is just a fixed multiply and add at test time, using the averages it stored during training, so it can be folded into the weights of the layer before it. At inference, the "extra layer" the editor worried about often costs nothing.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Batch Normalizers | The Self-Normalizers | The Initializers
Rescue a deep sigmoid or tanh network | 3! | 1 ~ replaces the activation instead | 2
Train with a batch of 1 or 2 | 0 ~ group norm 10.6% better at 2 | 3! | 3
Same behaviour in training and testing | 1 ~ batch versus stored statistics | 3! | 3
A proof of why it works | 1 ~ the reason is still argued | 3! ~ fixed-point theorem | 2
Works on convolutional networks out of the box | 3! | 1 | 2 ~ needs clipping and scaling
Best reported ImageNet accuracy in this debate | 2 | 0 ~ not tested on ImageNet | 3! ~ 86.5% top-1
caption: Filled dots: how well the camp's approach fits the need. Gold: the camp that wins that row. No camp wins every row.
:::

::: decide
title: The default, as the Batch Normalizers would draw it
Do the hidden layers use sigmoid or tanh?
- Yes -> Normalise the weighted sum before the activation, or swap the activation
- No -> Is the batch tiny, or one sequence at a time?
  - Yes -> Layer norm, RMSNorm or group norm
  - No -> Batch norm, or a normaliser-free recipe if batch effects hurt
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If batch norm can learn to undo itself, does a trained network ever choose to?**
  - Checking the learned scale and shift in a real sigmoid network would answer it
- **If a bounded output says nothing about the input, what exactly did "already normalised" mean?**
  - Maybe the intuition was about the next layer's inputs, which a bounded output does keep small
- **If noisy batch norm trains as well as the clean kind, what is it normalising for?**
  - Smoothness, if Santurkar and colleagues are right; then the activation was never its rival
- **If tanh is zero-centred and sigmoid is not, why did sigmoid with batch norm beat tanh with batch norm?**
  - One benchmark, one architecture; nobody has explained it
- **If normaliser-free networks rebuild normalisation on the weights, is "normalisation-free" a real camp?**
  - Or is the debate only about where the normalising happens?

---

## 8. Open forks — your call

**F1. Run the three-number experiment for real?** A 10-layer sigmoid network on a toy task, trained with and without batch norm, with a plot of the slope at every layer. A small version fits in one notebook.

**F2. Inspect the learned scale and shift.** Train a batch-normed sigmoid network and check whether any channel learns to rebuild saturation, as in the third row of the rebuttal table.

**F3. Does layer norm get its own debate?** Batch norm versus layer norm versus RMSNorm in transformers is a fight of its own, and Round 4 only touches it.

**F4. How much on the "why it works" question?** Internal covariate shift, landscape smoothing and the identity bias are three different theories, and this debate gives each one card.

**F5. Should SELU be tested on something beyond fully connected networks?** The Self-Normalizers' best evidence is from 2017 and from one kind of network.

**F6. Merge with Debate 002?** Debate 002 asks which activation to use; this one asks whether the activation needs help. They might be one chapter.

**F7. Deliverable shape.** Keep the worked tables, or replace them with an interactive slider where the reader moves the weighted sums and watches both sigmoids?

---

## Cross-debate notes

Debate 002 is where the sigmoid's slope of 0.25 first appears, as the Exponentialists' weakness. This debate is the rescue story for that weakness: batch norm is what let the saturating activations survive long enough to be replaced.

Debate 001 holds the LSTM, whose sigmoid gates are the gate blur in Round 4. Recurrent batch norm is an LSTM improvement that, by the editor's logic, should not have worked.

Debate 008 asks what made deep learning work at all. Optimisation is one of its three causes, and batch norm, careful initialisation and residual connections are most of that cause.

---

## Sources (plain text)

Ioffe, Szegedy. *Batch normalization: accelerating deep network training by reducing internal covariate shift.* ICML 2015. arXiv:1502.03167.

Santurkar, Tsipras, Ilyas, Madry. *How does batch normalization help optimization?* NeurIPS 2018. arXiv:1805.11604.

Klambauer, Unterthiner, Mayr, Hochreiter. *Self-normalizing neural networks.* NeurIPS 2017. arXiv:1706.02515.

LeCun, Bottou, Orr, Müller. *Efficient BackProp.* In *Neural Networks: Tricks of the Trade*, 1998.

Glorot, Bengio. *Understanding the difficulty of training deep feedforward neural networks.* AISTATS 2010.

He, Zhang, Ren, Sun. *Delving deep into rectifiers: surpassing human-level performance on ImageNet classification.* ICCV 2015. arXiv:1502.01852.

Zhang, Dauphin, Ma. *Fixup initialization: residual learning without normalization.* ICLR 2019. arXiv:1901.09321.

De, Smith. *Batch normalization biases residual blocks towards the identity function in deep networks.* NeurIPS 2020. arXiv:2002.10444.

Brock, De, Smith, Simonyan. *High-performance large-scale image recognition without normalization.* ICML 2021. arXiv:2102.06171.

Mishkin, Sergievskiy, Matas. *Systematic evaluation of CNN advances on the ImageNet.* 2016. arXiv:1606.02228.

Wu, He. *Group normalization.* ECCV 2018. arXiv:1803.08494.

Cooijmans, Ballas, Laurent, Gülçehre, Courville. *Recurrent batch normalization.* ICLR 2017. arXiv:1603.09025.

Ba, Kiros, Hinton. *Layer normalization.* 2016. arXiv:1607.06450.

Zhang, Sennrich. *Root mean square layer normalization.* NeurIPS 2019. arXiv:1910.07467.

Touvron et al. *LLaMA: open and efficient foundation language models.* 2023. arXiv:2302.13971.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Batch Normalizers' reading list**
- Ioffe, Szegedy. *Batch normalization.* arXiv:1502.03167.
- Wu, He. *Group normalization.* arXiv:1803.08494.
- Ba, Kiros, Hinton. *Layer normalization.* arXiv:1607.06450.
- Zhang, Sennrich. *Root mean square layer normalization.* arXiv:1910.07467.

**The Self-Normalizers' reading list**
- Klambauer et al. *Self-normalizing neural networks.* arXiv:1706.02515.
- LeCun et al. *Efficient BackProp.* 1998.

**The Initializers' reading list**
- Glorot, Bengio. *Understanding the difficulty of training deep feedforward neural networks.* AISTATS 2010.
- He et al. *Delving deep into rectifiers.* arXiv:1502.01852.
- Zhang, Dauphin, Ma. *Fixup initialization.* arXiv:1901.09321.
- De, Smith. *Batch normalization biases residual blocks towards the identity function.* arXiv:2002.10444.
- Brock et al. *High-performance large-scale image recognition without normalization.* arXiv:2102.06171.

**The arguments that confuse everyone**
- Santurkar et al. *How does batch normalization help optimization?* arXiv:1805.11604.
- Mishkin, Sergievskiy, Matas. *Systematic evaluation of CNN advances on the ImageNet.* arXiv:1606.02228.
- Cooijmans et al. *Recurrent batch normalization.* arXiv:1603.09025.
