# Debate 005 — Deep belief networks: breakthrough or scaffolding?

**Status:** open — draft 0.2
**Opened:** 2026-10-28
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** In 2006 a stack of Boltzmann machines made deep networks trainable, and by 2013 almost nobody used one. Four camps fight over who really ended the shallow era, and the one that lost the argument keeps coming back.
**Category:** Deep learning history
**Framing as asked:** "what are deep belief networks?", argued as the fight over what actually made deep learning work

---

## 0. The motion: what actually broke the depth barrier?

::: lanes
title: The four camps
The Pretrainers | DBNs, RBMs, layer-wise training || "Hinton 2006 unlocked depth. Everything after runs our recipe."
The Plumbers | ReLU, initialisation, dropout, better optimisers || "It was never the pretraining. It was the plumbing."
The Scalers | GPUs, ImageNet, big labelled data || "Give plain backprop enough compute and data and the tricks vanish."
The Energy Revivalists | Boltzmann machines, score models, Hopfield || "The model wasn't wrong. It was early."
caption: Everyone agrees deep networks did not train well in 2005 and trained very well by 2012. They disagree about what happened in between.
:::

- **The name covers three different things**
  - A **model**: stacked restricted Boltzmann machines, undirected at the top, directed below, a generative model of the data
  - An **algorithm**: greedy layer-wise unsupervised pretraining, then a supervised fine-tune
  - A **moment**: roughly 2006 to 2012, when that algorithm was the best known way to train more than two hidden layers
- **Why it matters which one you mean**
  - The model is a museum piece; the algorithm is gone as a method but alive as an idea; the moment is over
  - Each camp below attacks a different one of the three

---

## 1. The weapons each camp brings

::: flow
title: What a deep belief network is
Visible layer :: pixels -> Directed layers :: each generates the one below -> *Top two layers* :: an undirected RBM -> Sample: Gibbs in the top RBM, then one pass down
:::

::: flow
title: The Pretrainers' weapon: greedy layer-wise training
Train RBM 1 on the data :: contrastive divergence -> Its hidden units become data -> Train RBM 2 on them -> Repeat upward -> *Unroll and fine-tune with backprop*
:::

::: flow
title: The Plumbers' weapon: fix the parts, skip the pretraining
Sigmoid units saturate -> *ReLU* :: 2010 -> Scaled initialisation :: Glorot 2010, He 2015 -> *Dropout* :: 2012 -> Momentum, Hessian-free -> Train from random weights
:::

::: flow
title: The Scalers' weapon: more of everything
CPU, hours per layer -> *GPU* :: up to 70× faster -> Small labelled sets -> *ImageNet* :: 1.2 million images -> Plain supervised backprop
:::

::: flow
title: The Energy Revivalists' weapon: an energy over configurations
Energy E(v, h) -> Probability ∝ exp(−E) / Z :: Z is intractable -> Dodge Z :: contrastive divergence, then score matching -> *Modern descendants* :: score-based diffusion, Hopfield attention
:::

- **The restricted Boltzmann machine:** Smolensky, 1986; no links within a layer, so each layer's units are independent given the other layer
- **Contrastive divergence:** Hinton, 2002; replaces the intractable gradient with a short Gibbs chain started at the data, often one step
- **The DBN paper:** Hinton, Osindero and Teh, *Neural Computation*, 2006; the same year, Hinton and Salakhutdinov's *Science* paper on deep autoencoders

> Tangent: the restricted Boltzmann machine was born under another name. Paul Smolensky called it a "harmonium" in 1986, two decades before it powered the first deep belief network.

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Pretrainers
claim: Before 2006, depth didn't train. After 2006, it did. The difference has a name.
+ A 784-500-500-2000-10 DBN reached **1.25%** error on permutation-invariant MNIST, beating the best SVM (1.4%) and backprop nets (1.51%) (Hinton, 2006)
+ The same layer-wise idea compressed images into codes far better than principal components (Science, 2006)
+ Microsoft's pretrained deep nets cut conversational speech error from **27.4% to 18.5%**, a 33% relative drop (Seide, 2011)
+ Erhan and colleagues (2010): the pretraining advantage **did not vanish** as training data grew
:::

::: bars
title: The 2006 scoreboard on MNIST (no image-specific tricks)
caption: Test error %, permutation-invariant task. Hinton, Osindero and Teh 2006, Table 1. Lower is better.
*Deep belief net, 784-500-500-2000-10 | 1.25 | 1.25%
SVM, degree-9 polynomial kernel | 1.4 | 1.4%
Backprop, 784-500-300-10 | 1.51 | 1.51%
Backprop, 784-800-10 | 1.53 | 1.53%
Nearest neighbour, L2 | 3.1 | 3.1%
:::

::: argue
side: right
camp: The Plumbers
claim: Pretraining was a crutch for broken parts. Fix the parts and the crutch goes.
+ Glorot, Bordes and Bengio (2011): deep rectifier networks reach their best performance **without any unsupervised pretraining** on large labelled tasks
+ Martens (2010): Hessian-free optimisation trained deep autoencoders from random weights, no pretraining, and beat the pretrained results
+ Sutskever and colleagues (2013): plain momentum with careful initialisation did it too
+ Erhan (2010) found pretraining's effect fits a **regulariser** and a better starting point, which any good regulariser and initialisation can replace
:::

::: argue
side: left
camp: The Scalers
claim: You're both arguing about tricks. Compute and data made the tricks unnecessary.
+ Raina, Madhavan and Ng (2009): GPUs trained DBNs up to **70×** faster, a 100-million-parameter DBN in about a day instead of weeks
+ Cireşan and colleagues (2010): "good old on-line back-propagation" on plain deep nets, on GPUs, got **0.35%** on MNIST, no pretraining
+ AlexNet (2012): 60 million parameters, 1.2 million labelled images, two GPUs, **15.3%** top-5 error vs 26.2% for the runner-up
+ The 2006 DBN took about a week on a CPU in MATLAB
:::

::: argue
side: right
camp: The Energy Revivalists
claim: The field didn't refute the Boltzmann machine. It gave its inventor a Nobel Prize.
+ The 2024 Nobel Prize in Physics went to Hopfield and Hinton; Hinton's citation names the Boltzmann machine
+ Score-based models (Song and Ermon, 2019) model the gradient of the log density, which is minus the gradient of an energy, and never need the normaliser Z
+ Attention's update rule is the update of a modern Hopfield network, an energy-based memory (Ramsauer, 2020)
:::

::: timeline
title: Eight years, four explanations
2006 | DBN paper and the Science autoencoder paper
2009 | DBNs on GPUs, up to 70× faster
2010 | ReLU for RBMs, Glorot initialisation, Hessian-free, plain GPU backprop at 0.35%
2011 | Rectifier nets need no pretraining; DBN-pretrained speech recognition at Microsoft
2012 | Dropout; AlexNet wins ImageNet with no pretraining
2013 | Momentum and initialisation alone train deep nets
:::

---

## 3. Round 2: the attacks

::: round
The Plumbers attack the Pretrainers
:::

::: argue
side: right
camp: The Plumbers
target: The Pretrainers
claim: You had the right result and the wrong explanation.
+ The story was "unsupervised pretraining learns better features"
+ The ablations pointed at optimisation and regularisation instead: a better starting basin, a constraint on where weights go (Erhan, 2010)
+ Rectified units, made popular for RBMs by Nair and Hinton themselves (2010), removed the saturation that made deep sigmoid stacks hard to train
+ Speech itself moved on within two years, to rectifier networks with dropout for large-vocabulary recognition (Dahl, Sainath, Hinton, 2013)
:::

::: versus
title: Two readings of the same 2006 result
@ It learned better features
+ Each layer models the one below
+ Uses unlabelled data
- Supervised-only nets with ReLU later matched it
- No one could show the features themselves were the cause
@ It gave a better start
+ Fits Erhan's regulariser evidence
+ Explains why initialisation and optimisers could replace it
- Doesn't explain why the advantage grew with data in Erhan's study
- Doesn't explain the speech results at the time
:::

::: round
The Scalers attack the Plumbers
:::

::: argue
side: left
camp: The Scalers
target: The Plumbers
claim: Your tricks matter at the margin. AlexNet would have been AlexNet with a few of them missing.
+ Cireşan's 0.35% used no ReLU, no dropout and no pretraining: plain multilayer perceptrons, big, deep and run on GPUs, with deformed training images
+ The 2006 DBN's MNIST gain was a quarter of a percentage point; AlexNet's ImageNet gain was nearly 11 points, from data and GPUs
:::

::: bars
title: The Scalers' chart: ImageNet 2012, top-5 test error
caption: ILSVRC-2012 results reported by Krizhevsky, Sutskever and Hinton. Lower is better.
*AlexNet, deep CNN on two GPUs | 15.3 | 15.3%
Runner-up, hand-built features | 26.2 | 26.2%
:::

::: round
Everyone attacks the Energy Revivalists
:::

::: argue
side: mid
camp: The other three camps
target: The Energy Revivalists
claim: A prize for history is not a benchmark. Nobody deploys a Boltzmann machine.
+ The likelihood can't be computed exactly; it took annealed importance sampling just to measure it (Salakhutdinov and Murray, 2008)
+ Contrastive divergence is biased, and is not the gradient of any objective anyone has written down
+ Diffusion models are trained as denoisers with a plain regression loss, with no Gibbs chain and no RBM anywhere
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Pretrainers
claim: Look at how every frontier model is trained in 2026. Unsupervised pretraining, then fine-tuning. That's our recipe.
+ GPT (Radford and colleagues, 2018) is "generative pre-training" followed by discriminative fine-tuning, the 2006 order of operations
+ BERT, every large language model and most vision foundation models follow the same two stages
+ The layer-wise part came back too: progressively stacking layers speeds up training BERT (Gong, 2019) and larger language models (Du, 2024)
:::

::: argue
side: right
camp: The Plumbers
claim: Your 2026 recipe has none of your 2006 parts.
+ No RBMs, no contrastive divergence, no layer-at-a-time training in standard practice
+ Pretraining today is the same supervised-style backprop on a self-made label (the next token)
+ It works because of residual connections, normalisation and good initialisation, all Plumbers' tools
:::

::: argue
side: left
camp: The Energy Revivalists
claim: Modern diffusion is our problem, solved our way.
+ Vincent (2011) proved that training a denoising autoencoder is score matching, which is the training objective behind score-based diffusion
+ Denoising autoencoders were built in Bengio's lab as an alternative to the RBM inside deep belief networks
+ So the line from the 2006 stack to 2020s image generators runs through one equivalence proof
:::

::: stats
title: The Scalers' strongest numbers, side by side
70× | GPU speedup for DBN training over a dual-core CPU (Raina, 2009)
0.35% | MNIST error from plain GPU backprop, no pretraining (Cireşan, 2010)
1.2M | labelled ImageNet training images behind AlexNet (2012)
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The data paradox
claim: The study the Plumbers quote also found something the Scalers can't explain.
+ Erhan and colleagues (2010) call pretraining a regulariser, which should matter less as data grows
+ In the same paper, with millions of examples, "the pre-training advantage does not vanish as the number of training examples increases, on the contrary"
+ A regulariser that helps more with more data is a strange regulariser, unless it was really an optimisation aid
:::

::: argue
side: mid
camp: The GPUs were for DBNs
claim: The Scalers' weapon was first aimed at the Pretrainers' model.
+ Raina's 2009 GPU paper was about training deep belief networks and sparse coding faster
+ Hinton's own lab co-wrote AlexNet, the paper that made DBNs obsolete
+ The camps were the same people, a few years apart
:::

::: argue
side: mid
camp: Who won "pretraining"?
claim: The word survived and the method didn't, so both sides claim it.
+ The Pretrainers say the idea won: learn from unlabelled data first, then specialise
+ The Plumbers say the method lost: none of the 2006 machinery is in a 2026 model
+ Both are true, and the word "pretraining" hides the difference
:::

::: lanes
title: Where the lines blurred
Pretraining ↔ plumbing | Erhan's data result || A regulariser that gets stronger with data reads more like an optimiser.
Pretraining ↔ scale | GPT-style pretraining || The idea won only once scale made it next-token prediction.
Energy ↔ diffusion | Vincent's 2011 proof || Denoising, score matching and diffusion are one objective seen three ways.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | Pretrainers | Plumbers | Scalers | Energy Revivalists
Training deep nets in 2006 | 3! | 1 | 0 | 2
Training deep nets with many labels | 1 | 2 | 3! | 0
Little labelled data, lots unlabelled | 3! ~ the idea, not the RBM | 1 | 0 | 2
Explaining why depth started to train | 1 | 3! | 2 | 0
Generative modelling | 2 | 0 | 1 | 3! ~ via score models
Still in use in 2026 | 2 ~ the two-stage order | 3! ~ ReLU, init | 3! | 1
caption: Filled dots: how strong the camp's case is on that need. Green: the winner of the row. Only the RBM model itself wins nothing today.
:::

::: decide
title: Which of the three things do you mean?
Someone asks "what is a deep belief network?"
- The model -> A stacked RBM generative model; historical only
- The algorithm -> Greedy layer-wise pretraining; replaced as a method, alive as an idea
- The moment -> 2006 to 2012; the bridge into deep learning
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If GPT is "pretrain, then fine-tune", did the Pretrainers win?**
  - Or does a recipe with none of the original parts count as a different recipe?
- **If pretraining was a regulariser, why did its advantage grow with more data?**
  - Is "regulariser" the right word at all?
- **If GPUs had arrived in 2003, would DBNs ever have existed?**
  - Cireşan's 0.35% suggests plain backprop only needed the compute
- **If denoising is score matching, is a diffusion model an energy-based model?**
  - Or did it win by throwing away exactly the parts that made energy models hard?
- **Can a method be right while its explanation is wrong, and still deserve the credit?**
  - The DBN may be the cleanest example in the field

---

## 8. Open forks — your call

**F1. Which of the three things is this debate about?** The model, the algorithm or the moment; each wants different evidence.

**F2. How much of the mathematics?** The RBM energy, the partition function and the bias of contrastive divergence could each get a worked page.

**F3. Do we run an experiment?** A small RBM stack on MNIST, pretrained then fine-tuned, against the same net with ReLU and modern initialisation from random weights.

**F4. Do energy-based models get their own debate?** Score models, Hopfield attention and energy-based transformers are a live line.

**F5. Does Erhan's data paradox deserve a deep dive?** It is the one result none of the camps fully owns.

**F6. Deliverable shape.** Keep this argued format, matching Debate 009?

---

## Cross-debate notes

Debate 002 is the Plumbers' home ground. Sigmoid saturation is one reason deep stacks did not train, and the rectified unit that replaced it is why pretraining became unnecessary.

Debate 008 asks what deep learning is. This debate is its origin story told four ways, and the answer to "when did deep learning start" depends on which camp you believe.

Debate 015 is where the Energy Revivalists' descendants fight today: diffusion, which Vincent's proof ties back to denoising autoencoders, against autoregressive models, which are the Pretrainers' recipe at scale.

---

## Sources (plain text)

Hinton, Osindero, Teh. *A fast learning algorithm for deep belief nets.* Neural Computation 18(7), 2006.

Hinton, Salakhutdinov. *Reducing the dimensionality of data with neural networks.* Science 313(5786), 2006.

Smolensky. *Information processing in dynamical systems: foundations of harmony theory.* 1986.

Ackley, Hinton, Sejnowski. *A learning algorithm for Boltzmann machines.* Cognitive Science, 1985.

Hinton. *Training products of experts by minimizing contrastive divergence.* Neural Computation, 2002.

Bengio, Lamblin, Popovici, Larochelle. *Greedy layer-wise training of deep networks.* NIPS 2006.

Erhan, Bengio, Courville, Manzagol, Vincent, Bengio. *Why does unsupervised pre-training help deep learning?* JMLR 11, 2010.

Salakhutdinov, Murray. *On the quantitative analysis of deep belief networks.* ICML 2008.

Raina, Madhavan, Ng. *Large-scale deep unsupervised learning using graphics processors.* ICML 2009.

Cireşan, Meier, Gambardella, Schmidhuber. *Deep, big, simple neural nets for handwritten digit recognition.* Neural Computation, 2010. arXiv:1003.0358.

Nair, Hinton. *Rectified linear units improve restricted Boltzmann machines.* ICML 2010.

Glorot, Bengio. *Understanding the difficulty of training deep feedforward neural networks.* AISTATS 2010.

Martens. *Deep learning via Hessian-free optimization.* ICML 2010.

Glorot, Bordes, Bengio. *Deep sparse rectifier neural networks.* AISTATS 2011.

Seide, Li, Yu. *Conversational speech transcription using context-dependent deep neural networks.* Interspeech 2011.

Vincent. *A connection between score matching and denoising autoencoders.* Neural Computation, 2011.

Hinton et al. *Improving neural networks by preventing co-adaptation of feature detectors.* 2012. arXiv:1207.0580.

Krizhevsky, Sutskever, Hinton. *ImageNet classification with deep convolutional neural networks.* NIPS 2012.

Sutskever, Martens, Dahl, Hinton. *On the importance of initialization and momentum in deep learning.* ICML 2013.

Dahl, Sainath, Hinton. *Improving deep neural networks for LVCSR using rectified linear units and dropout.* ICASSP 2013.

Radford, Narasimhan, Salimans, Sutskever. *Improving language understanding by generative pre-training.* OpenAI, 2018.

Song, Ermon. *Generative modeling by estimating gradients of the data distribution.* NeurIPS 2019. arXiv:1907.05600.

Ramsauer et al. *Hopfield networks is all you need.* ICLR 2021. arXiv:2008.02217.

Gong et al. *Efficient training of BERT by progressively stacking.* ICML 2019.

Du et al. *Stacking your transformers: a closer look at model growth for efficient LLM pre-training.* NeurIPS 2024. arXiv:2405.15319.

Nobel Prize in Physics 2024, press release, Royal Swedish Academy of Sciences, 8 October 2024.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Pretrainers' reading list**
- Hinton, Osindero, Teh. *A fast learning algorithm for deep belief nets.* 2006.
- Hinton, Salakhutdinov. *Reducing the dimensionality of data with neural networks.* 2006.
- Bengio et al. *Greedy layer-wise training of deep networks.* 2006.
- Larochelle et al. *Exploring strategies for training deep neural networks.* JMLR 10, 2009.
- Hinton. *A practical guide to training restricted Boltzmann machines.* UTML TR 2010-003, 2010.

**The Plumbers' reading list**
- Glorot, Bengio. *Understanding the difficulty of training deep feedforward neural networks.* 2010.
- Glorot, Bordes, Bengio. *Deep sparse rectifier neural networks.* 2011.
- Martens. *Deep learning via Hessian-free optimization.* 2010.
- Sutskever et al. *On the importance of initialization and momentum in deep learning.* 2013.
- He et al. *Delving deep into rectifiers.* 2015. arXiv:1502.01852.

**The Scalers' reading list**
- Raina, Madhavan, Ng. *Large-scale deep unsupervised learning using graphics processors.* 2009.
- Cireşan et al. *Deep, big, simple neural nets.* arXiv:1003.0358.
- Krizhevsky, Sutskever, Hinton. *AlexNet.* 2012.

**The Energy Revivalists' reading list**
- LeCun et al. *A tutorial on energy-based learning.* 2006.
- Salakhutdinov, Hinton. *Deep Boltzmann machines.* AISTATS 2009.
- Du, Mordatch. *Implicit generation and modeling with energy based models.* NeurIPS 2019. arXiv:1903.08689.
- Song, Ermon. *Score-based generative modeling.* arXiv:1907.05600.
- Ramsauer et al. *Hopfield networks is all you need.* arXiv:2008.02217.

**The arguments that confuse everyone**
- Erhan et al. *Why does unsupervised pre-training help deep learning?* 2010.
- Vincent. *A connection between score matching and denoising autoencoders.* 2011.
- Radford et al. *Generative pre-training (GPT).* 2018.
- Du et al. *Stacking your transformers.* arXiv:2405.15319.
