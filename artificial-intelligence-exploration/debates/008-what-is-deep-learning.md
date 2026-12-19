# Debate 008 — What is deep learning?

**Status:** open — draft 0.2
**Opened:** 2026-10-28
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** The definition fits in one line. The fight is over what makes it work: the depth in the name, the sheer scale behind it, or how long you let it train. Three camps, three sets of proofs, and none of them explains everything.
**Category:** Foundations of AI
**Framing as asked:** "what is deep learning?", argued, not summarised

---

## 0. The motion: what actually does the work in deep learning?

::: lanes
title: The three camps
The Stackers | separation theorems, linear regions, ResNets || "Composition is the trick. Depth buys what width never can."
The Scalers | scaling laws, Chinchilla, the bitter lesson || "Depth is a hyperparameter. Budget is the law."
The Clockwatchers | grokking, double descent, training dynamics || "It's not what the model is. It's where it is on its training run."
caption: Everyone agrees on the definition. The camps disagree about the cause.
:::

- **The definition nobody disputes**
  - A model built as a stack of learned transformations, each a linear map followed by a simple nonlinearity
  - Every weight fitted by gradient descent, with gradients from backpropagation
  - Features are learned, not designed by hand
- **The fact every camp must beat**
  - Universal approximation (Leshno and colleagues, 1993): one wide enough hidden layer can approximate any continuous function
  - So depth can't be about what is possible in principle, only about cost, findability or generalisation
- **The rules:** each camp argues to win with real results; no referee at the end

---

## 1. The weapons each camp brings

::: flow
title: The Stackers' weapon
Pixels -> Layer 1 :: edges -> Layer 2 :: textures, parts -> Layer 3 :: objects -> *Each feature reused by every layer above*
:::

::: flow
title: The Scalers' weapon
More parameters + more data + more compute -> *Loss falls as a power law* -> Fit the curve on small runs -> Predict the big model before training it
:::

::: flow
title: The Clockwatchers' weapon
Start training -> Training accuracy hits 100% :: memorised -> Keep going, nothing changes -> *Test accuracy jumps* :: same model, same data
:::

::: timeline
title: Forty years of the argument
1986 | Rumelhart, Hinton and Williams popularise backpropagation
1993 | Leshno and colleagues: one hidden layer is enough in principle
2012 | AlexNet, 8 layers, wins ImageNet with 15.3% top-5 error against 26.2% for second place
2014 | Montufar and colleagues: linear regions grow exponentially with depth
2015 | ResNet, 152 layers, wins ImageNet at 3.57%
2016 | Telgarsky and Eldan and Shamir prove depth separations; a 16-layer wide ResNet beats thousand-layer ones
2017 | Zhang and colleagues: networks perfectly fit random labels
2019 | Sutton's bitter lesson; double descent described
2020 | Kaplan and colleagues: loss follows power laws over more than seven orders of magnitude
2022 | Chinchilla rewrites the budget rule; grokking; "emergent abilities"
2023 | Schaeffer and colleagues: emergence may be a mirage of the metric
2024 | Gromov and colleagues remove up to half of a large model's layers with little loss
:::

- **Backpropagation:** the gradient for every weight costs about one extra pass through the network, which is what makes training stacks practical
- **The bitter lesson (Sutton, March 2019):** general methods that scale with compute have beaten built-in human knowledge, again and again
- **Grokking (Power and colleagues, 2022):** on small algorithmic tasks, test accuracy can sit near chance long after training accuracy is perfect, then rise

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Stackers
claim: Depth isn't more parameters. It's a different kind of function per parameter.
+ Telgarsky (2016): a network about k³ layers deep with a constant number of units per layer can't be approximated by one about k layers deep unless it has around 2ᵏ units
+ Eldan and Shamir (2016): a function a small 3-layer network computes needs a 2-layer network exponentially wide in the input dimension
+ Montufar (2014): the number of linear pieces grows exponentially in depth but only polynomially in width
+ ImageNet winners went from 8 layers in 2012 to 152 layers in 2015
:::

::: argue
side: right
camp: The Scalers
claim: Plot loss against budget and the architecture disappears into a constant.
+ Kaplan (2020): loss falls as a power law in model size, data and compute, over more than seven orders of magnitude
+ The same paper: width or depth have "minimal effects within a wide range"
+ Chinchilla (2022): a 70B model on 1.4 trillion tokens beat the 280B Gopher on the same compute
+ Sutton (2019): every clever built-in idea lost to scale in the end
:::

::: argue
side: left
camp: The Clockwatchers
claim: Neither the shape nor the size tells you whether the model will generalise. The run does.
+ Zhang (2017): the same networks that generalise on real images can perfectly memorise random labels, so capacity alone explains nothing
+ Power (2022): training accuracy near perfect within about 10³ steps; test accuracy barely moved until about 10⁵
+ He and colleagues (2015): a plain 56-layer network had **higher training error** than a 20-layer one; depth hurt until the optimisation was fixed
+ Nakkiran (2019): test error can fall, rise and fall again as training goes on
:::

::: bars
title: The Stackers' favourite chart: deeper won ImageNet
caption: Top-5 error on ImageNet (ILSVRC) for the winning or headline entry each year, with network depth in layers.
AlexNet, 2012 | 15.3 | 15.3% | 8 layers
VGG, 2014 | 7.3 | 7.3% | 16 to 19 layers
GoogLeNet, 2014 | 6.67 | 6.67% | 22 layers
*ResNet, 2015 | 3.57 | 3.57% | 152 layers
:::

---

## 3. Round 2: the attacks

::: round
The Scalers attack the Stackers
:::

::: argue
side: right
camp: The Scalers
target: The Stackers
claim: Your theorems are about functions nobody trains on. In practice, wide and shallow-ish wins.
+ Zagoruyko and Komodakis (2016): a 16-layer wide residual network beat every earlier ResNet, thousand-layer ones included, in accuracy and efficiency
+ Veit (2016): in a 110-layer ResNet, most of the gradient flows through paths only **10 to 34** layers deep
+ Kaplan (2020): the depth-to-width ratio can vary by a factor of 40 with only a slight effect; loss moves a few percent over a wide range of shapes
:::

::: versus
title: What the depth theorems promise, and what training uses
@ The theorems
+ Exponential savings from depth
+ Exact constructions
- Hand-built functions
- Say nothing about finding the weights
@ Trained networks
+ Work at huge scale
- Use short effective paths
- Wide and shallower often as good
- Shape matters little within a range
:::

::: round
The Stackers attack the Scalers
:::

::: argue
side: left
camp: The Stackers
target: The Scalers
claim: A power law is a fact about one architecture family. Change the family and the curve changes.
+ Kaplan's own comparison: LSTMs kept pace with transformers on early tokens of the context but fell behind on later ones
+ Feng and colleagues (NeurIPS 2023): transformers of bounded depth can't directly solve basic arithmetic tasks unless their size grows super-polynomially with the input
+ So scale can't buy what the circuit's depth forbids
:::

::: round
The Clockwatchers attack both
:::

::: argue
side: mid
camp: The Clockwatchers
target: The Stackers and the Scalers
claim: Same model, same data, same size. Only the clock moved, and generalisation arrived.
+ Grokking changes nothing about depth or scale; only the number of steps
+ Zhang's random labels: your architecture and your parameter count fit noise just as easily as truth
:::

::: bars
title: Grokking on a log scale
caption: Power and colleagues (2022), modular division. Bar length is the power of ten of the step count. Validation gains begin about 1,000 times later than training reaches near-perfect accuracy.
Training accuracy near perfect | 3 | about 10³ steps
Validation starts rising | 5 | about 10⁵ steps
*Validation near perfect | 6 | close to 10⁶ steps
:::

::: round
The Scalers attack the Clockwatchers
:::

::: argue
side: right
camp: The Scalers
target: The Clockwatchers
claim: Grokking is a toy. At scale, loss curves are smooth and predictable.
+ Grokking was found on small algorithmic datasets, not on the web-scale data that runs modern models
+ Nanda and colleagues (2023) opened a grokking model and found steady, measurable progress: the circuit built up gradually, then the memorised part was cleaned away
+ The "sudden" jump was in the accuracy metric, not in the network
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Stackers
claim: ResNets didn't prove depth useless. They made depth usable.
+ Residual connections took ImageNet winners from 22 layers to 152
+ Feng (2023) shows the escape route for shallow transformers is chain of thought: serial steps that add depth in time
+ The Scalers' own frontier models are dozens of layers deep, not one wide layer
:::

::: argue
side: right
camp: The Scalers
claim: The rule that made models smaller is the strongest proof that budget, not shape, decides.
:::

::: bars
title: The Scalers' answer: Chinchilla vs Gopher, same compute
caption: Hoffmann and colleagues (2022). Chinchilla, 4 times smaller and trained on more than 4 times the data, outperformed Gopher across a large range of tasks.
Gopher parameters | 280 | 280B
*Chinchilla parameters | 70 | 70B
Gopher training tokens | 300 | 300B
*Chinchilla training tokens | 1400 | 1.4T
:::

::: stats
title: The Kaplan exponents
0.076 | how fast loss falls with model size (power-law exponent)
0.095 | how fast loss falls with data
0.050 | how fast loss falls with compute
7+ | orders of magnitude the trends held over
:::

::: argue
side: left
camp: The Clockwatchers
claim: Calling it gradual helps us. It means generalisation is a process along the run, which is our whole claim.
+ Nanda's progress measures track a quantity that changes long before test accuracy does
+ Epoch-wise double descent: the same model at different training lengths can be worse or better
+ The 56-layer plain network failed through optimisation, not through lack of depth or size
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur in emergence
claim: The Scalers' most dramatic evidence may be an artefact of how they marked the test.
+ Wei and colleagues (2022) catalogued abilities that appear suddenly past a certain scale
+ Schaeffer, Miranda and Koyejo (NeurIPS 2023): two metrics, multiple-choice grade and exact string match, account for more than 92% of the claimed emergent abilities on BIG-Bench
+ Switch to a continuous metric and the jumps become smooth curves
+ That kills the magic and saves the power law at the same time
:::

::: argue
side: mid
camp: The blur in depth itself
claim: Big models may be deeper than they need to be.
+ Gromov and colleagues (2024): remove up to about half the layers of common open-weight models, heal with a little QLoRA fine-tuning, and question-answering scores barely drop
+ Is that evidence against the Stackers, or proof that the Scalers overbuilt?
:::

::: argue
side: mid
camp: The blur in the budget rule
claim: "Compute-optimal" stopped being the target the moment someone had to pay for inference.
+ Chinchilla's rule is about 20 training tokens per parameter
+ Meta trained Llama 3 8B on more than 15 trillion tokens, nearly 100 times that ratio
+ So the law describes training cost, and economics decides where on it you sit
:::

::: lanes
title: Where the lines blurred
Depth ↔ time | chain of thought || Serial thinking steps act as extra depth, spent at inference.
Scale ↔ metric | emergence as mirage || Smooth underneath, sudden on the scoreboard.
Depth ↔ scale | layer pruning || Half the layers can go, so neither depth nor size is used fully.
:::

> Tangent: in the original grokking paper, the network kept training for roughly a thousand times longer after it had memorised the data before validation accuracy began to climb.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Stackers | The Scalers | The Clockwatchers
Why depth beats width in principle | 3! | 0 | 0
Why ImageNet error fell 2012 to 2015 | 3! | 2 ~ more data and GPUs too | 2 ~ ResNets fixed optimisation
Predicting the next model's loss | 0 | 3! | 1
Choosing a training budget | 0 | 3! | 1
Why generalisation can arrive late | 0 | 0 | 3!
Why fitting random labels doesn't stop generalising | 0 | 1 | 2!
Why chain of thought helps | 3! ~ depth in time | 1 | 2
Explaining emergence | 1 | 2 ~ if mirage | 2
caption: Filled dots: how well the camp explains the result. Green: the camp that wins the row. No camp wins every row, and some rows nobody wins well.
:::

::: flow
title: The regime most practitioners actually run
*Enough depth* :: composition is cheap -> *Enough scale* :: power laws bite -> *Long enough training* :: and the right optimiser -> Something that works, with a thin theory of why
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If one wide layer can approximate anything, why does every successful model stack dozens?**
  - The Stackers say cost; the Scalers say it's just a convenient way to spend parameters
- **If depth barely moves the loss within a range, why did ResNet's depth win ImageNet?**
  - Or did residual connections win it, and depth only came along?
- **If emergence is a metric artefact, is anything about scale surprising any more?**
  - And if nothing is surprising, why did the field keep being surprised?
- **If half the layers can be removed, what were they doing?**
  - Redundancy for training, or wasted compute at inference?
- **If thinking longer adds depth in time, is "bigger model vs longer thinking" the same fight as this one?**
  - Debate 011 takes it up

---

## 8. Open forks — your call

**F1. Is the chapter a definition, a history, or a causal argument?** This draft makes it a causal argument and keeps the definition to three lines.

**F2. How much mathematics?** Keep the separation results and the linear-region count as statements, or prove one of them on the page?

**F3. Do we run an experiment?** Train a small model to grokking on modular addition, and plot both accuracy and Nanda's progress measure, so the Clockwatchers and the Scalers can argue over the same chart.

**F4. Do the scaling laws get their own debate?** Kaplan against Chinchilla against inference-heavy training is a debate on its own.

**F5. How much of the theory gap?** Generalisation, loss landscapes and double descent could each double the length.

**F6. Should "Why chain of thought helps" sit in this debate or in Debate 011?** It blurs depth and time, and both debates want it.

**F7. Deliverable shape.** Same argued format as Debate 009?

---

## Cross-debate notes

Debate 005 is the prehistory. Deep belief networks existed because deep networks wouldn't train, and they were displaced by rectified units, better initialisation, dropout and data, which is the Clockwatchers' point about optimisation and the Scalers' point about data at once.

Debate 002 keeps the Stackers honest. Universal approximation already gives one wide layer the power in principle, so every argument for depth must be about cost or findability.

Debate 011 is this debate moved to inference. If chain of thought adds depth in time, then "bigger model vs longer thinking" is the Scalers against the Stackers on a new battlefield.

---

## Sources (plain text)

Rumelhart, Hinton, Williams. *Learning representations by back-propagating errors.* Nature, 1986.

LeCun et al. *Backpropagation applied to handwritten zip code recognition.* Neural Computation, 1989.

Leshno, Lin, Pinkus, Schocken. *Multilayer feedforward networks with a nonpolynomial activation function can approximate any function.* Neural Networks, 1993.

Krizhevsky, Sutskever, Hinton. *ImageNet classification with deep convolutional neural networks.* NIPS 2012.

Simonyan, Zisserman. *Very deep convolutional networks for large-scale image recognition.* ICLR 2015. arXiv:1409.1556.

Szegedy et al. *Going deeper with convolutions.* CVPR 2015. arXiv:1409.4842.

He, Zhang, Ren, Sun. *Deep residual learning for image recognition.* CVPR 2016. arXiv:1512.03385.

Montufar, Pascanu, Cho, Bengio. *On the number of linear regions of deep neural networks.* NIPS 2014.

Telgarsky. *Benefits of depth in neural networks.* COLT 2016. arXiv:1602.04485.

Eldan, Shamir. *The power of depth for feedforward neural networks.* COLT 2016. arXiv:1512.03965.

Zagoruyko, Komodakis. *Wide residual networks.* BMVC 2016. arXiv:1605.07146.

Veit, Wilber, Belongie. *Residual networks behave like ensembles of relatively shallow networks.* NIPS 2016. arXiv:1605.06431.

Zhang, Bengio, Hardt, Recht, Vinyals. *Understanding deep learning requires rethinking generalization.* ICLR 2017. arXiv:1611.03530.

Sutton. *The bitter lesson.* 2019.

Belkin, Hsu, Ma, Mandal. *Reconciling modern machine learning practice and the classical bias-variance trade-off.* PNAS, 2019.

Nakkiran et al. *Deep double descent.* ICLR 2020. arXiv:1912.02292.

Kaplan et al. *Scaling laws for neural language models.* 2020. arXiv:2001.08361.

Hoffmann et al. *Training compute-optimal large language models.* 2022. arXiv:2203.15556.

Power, Burda, Edwards, Babuschkin, Misra. *Grokking: generalization beyond overfitting on small algorithmic datasets.* 2022. arXiv:2201.02177.

Nanda, Chan, Lieberum, Smith, Steinhardt. *Progress measures for grokking via mechanistic interpretability.* ICLR 2023. arXiv:2301.05217.

Wei et al. *Emergent abilities of large language models.* TMLR 2022. arXiv:2206.07682.

Schaeffer, Miranda, Koyejo. *Are emergent abilities of large language models a mirage?* NeurIPS 2023. arXiv:2304.15004.

Feng et al. *Towards revealing the mystery behind chain of thought: a theoretical perspective.* NeurIPS 2023. arXiv:2305.15408.

Gromov et al. *The unreasonable ineffectiveness of the deeper layers.* 2024. arXiv:2403.17887.

Meta. *Introducing Meta Llama 3.* April 2024.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Stackers' reading list**
- Telgarsky. *Benefits of depth in neural networks.* arXiv:1602.04485.
- Eldan, Shamir. *The power of depth for feedforward neural networks.* arXiv:1512.03965.
- Montufar et al. *On the number of linear regions of deep neural networks.* NIPS 2014.
- Raghu et al. *On the expressive power of deep neural networks.* ICML 2017. arXiv:1606.05336.
- He et al. *Deep residual learning.* arXiv:1512.03385.

**The Scalers' reading list**
- Kaplan et al. *Scaling laws for neural language models.* arXiv:2001.08361.
- Hoffmann et al. *Training compute-optimal large language models.* arXiv:2203.15556.
- Sutton. *The bitter lesson.* 2019.
- Hestness et al. *Deep learning scaling is predictable, empirically.* 2017. arXiv:1712.00409.
- Bahri et al. *Explaining neural scaling laws.* PNAS, 2024. arXiv:2102.06701.

**The Clockwatchers' reading list**
- Power et al. *Grokking.* arXiv:2201.02177.
- Nanda et al. *Progress measures for grokking.* arXiv:2301.05217.
- Nakkiran et al. *Deep double descent.* arXiv:1912.02292.
- Zhang et al. *Understanding deep learning requires rethinking generalization.* arXiv:1611.03530.
- Frankle, Carbin. *The lottery ticket hypothesis.* ICLR 2019. arXiv:1803.03635.

**The arguments that confuse everyone**
- Wei et al. *Emergent abilities of large language models.* arXiv:2206.07682.
- Schaeffer, Miranda, Koyejo. *Are emergent abilities a mirage?* arXiv:2304.15004.
- Gromov et al. *The unreasonable ineffectiveness of the deeper layers.* arXiv:2403.17887.
- Veit et al. *Residual networks behave like ensembles of relatively shallow networks.* arXiv:1605.06431.
- Feng et al. *Towards revealing the mystery behind chain of thought.* arXiv:2305.15408.
