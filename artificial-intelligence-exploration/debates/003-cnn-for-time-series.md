# Debate 003 — Can a CNN do time series?

**Status:** open — draft 0.3
**Opened:** 2026-10-22
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Four camps argue over how a model should look back in time: through a window you design, a memory that never ends, a gaze that sees everything, or ten thousand filters nobody trained. The untrained filters win a lot more than they should.
**Category:** Sequence models
**Framing as asked:** "Can CNN be used for time series problems? Why, and how does it perform?", argued, not summarised

---

## 0. The motion: how far back should a model look, and who decides?

::: lanes
title: The four camps
The Dilators | TCN, WaveNet, TimesNet, ModernTCN || "Design the memory. Don't hope for it."
The Recurrents | LSTM, GRU || "Memory should be unbounded, not a hyperparameter."
The Transformers | PatchTST, attention models || "Why fix a window when you can look everywhere?"
The Randomisers | ROCKET, MiniRocket, Hydra || "Don't even learn the filters."
caption: The question asked whether a CNN can do time series. Two of these four camps are convolutional, and they disagree about almost everything.
:::

- **What the question assumed**
  - That "CNN" means the image network, used as a compromise
  - The convolution that works on sequences is one-dimensional, causal and dilated: a different animal
- **The rules of this debate**
  - Each camp argues to win, with real results
  - Two battlegrounds: forecasting, where the fight is close, and classification, where it isn't

---

## 1. The weapons each camp brings

::: flow
title: The Dilators' weapon
Series -> *Causal convolution* :: output at t sees only t and earlier -> Dilated layers :: gaps of 1, 2, 4, 8 -> Residual blocks -> Forecast
:::

::: flow
title: The Recurrents' weapon
Value at step t -> Gated memory cell -> *Hidden state carried forward* :: in principle, forever -> Forecast
:::

::: flow
title: The Transformers' weapon
Series -> Patches -> *Self-attention* :: every patch can look at every other -> Forecast
:::

::: flow
title: The Randomisers' weapon
Series -> *10,000 random kernels* :: random length, weights, dilation -> Two numbers per kernel :: maximum, share of positive values -> Linear classifier -> Class
:::

- **The Dilators:** the time delay neural network slid filters along time in 1989; WaveNet (2016) made dilated causal convolution famous; Bai, Kolter and Koltun named the temporal convolutional network (TCN) in 2018
- **The Recurrents:** LSTM (1997), GRU (2014); see Debate 001 for their full case
- **The Transformers:** PatchTST (2023) treats patches of a series like words
- **The Randomisers:** ROCKET (Dempster, Petitjean and Webb, 2020); MiniRocket (2021); Hydra (2023)

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Dilators
claim: Ten layers. Two thousand steps of memory. No loop.
+ Dilation doubles the reach of every layer: with kernel size 3 and 10 layers, a TCN sees 2,047 steps back
+ Without dilation, the same 10 layers see only 21 steps
+ No step waits for the previous one, so the whole series trains in parallel
+ Gradients travel through depth, not through time, so they don't vanish across thousands of steps
:::

::: flow
title: How dilation grows the window (kernel size 3)
Layer 1 :: gap 1, sees 3 steps -> Layer 2 :: gap 2, sees 7 -> Layer 3 :: gap 4, sees 15 -> Layer 4 :: gap 8, sees 31 -> *Layer 10* :: gap 512, sees 2,047
:::

::: bars
title: Steps of history visible, kernel size 3
caption: Plain stacking adds 2 steps per layer: 1 + 2 × layers. Dilation doubles it: 1 + 2 × (2^layers − 1).
Plain, 4 layers | 9 | 9
Plain, 10 layers | 21 | 21
*Dilated, 4 layers | 31 | 31
*Dilated, 6 layers | 127 | 127
*Dilated, 8 layers | 511 | 511
*Dilated, 10 layers | 2047 | 2,047
:::

::: argue
side: right
camp: The Recurrents
claim: A window is a wall. Our memory has no wall.
+ A TCN is blind to anything older than its receptive field, by construction
+ An LSTM's state can, in principle, carry a fact for any number of steps
+ Lara-Benítez and colleagues (2021), over 38,000 models: LSTM gave the most accurate forecasts
+ Order is read one step at a time, the way the data arrived
:::

::: argue
side: left
camp: The Transformers
claim: You both guess how far back matters. We let the data say.
+ Attention fetches one specific distant point directly, in one hop
+ Its reach is the whole input, whatever the length, with no dilation schedule to tune
+ PatchTST cut long-horizon error by 21.0% against earlier Transformer forecasters
:::

::: argue
side: right
camp: The Randomisers
claim: We don't train a single filter, and we match the best classifiers ever built.
+ ROCKET: 10,000 random convolution kernels and a linear classifier
+ 1 hour 50 minutes for all 85 UCR "bake off" datasets, on one CPU core
+ It learned from 1 million series in 1 hour 15 minutes
+ MiniRocket is up to 75 times faster again, with essentially the same accuracy
:::

---

## 3. Round 2: the attacks

::: round
The Dilators attack the Recurrents
:::

::: argue
side: left
camp: The Dilators
target: The Recurrents
claim: Unbounded memory on paper. Short memory in practice.
+ Bai, Kolter and Koltun (2018) ran one generic TCN against LSTMs and GRUs on tasks built to test recurrent networks
+ The TCN won, and its effective memory was substantially longer than the recurrent models'
+ On the copy-memory task the TCN's loss was about 600 times lower than the LSTM's
:::

::: bars
title: The Dilators' evidence: sequential MNIST accuracy (higher is better)
caption: Bai, Kolter, Koltun 2018. Classify a digit fed one pixel at a time, 784 steps long.
LSTM | 87.2 | 87.2%
GRU | 96.2 | 96.2%
*TCN | 99.0 | 99.0%
:::

::: versus
title: On the recurrent networks' home turf
@ LSTM and GRU
- Permuted MNIST: 85.7% (LSTM), 87.3% (GRU)
- Copy memory loss: 0.0204 (LSTM), 0.0197 (GRU)
- Steps run one after another
@ TCN
+ Permuted MNIST: 97.2%
+ Copy memory loss: 0.000035
+ Every step computed at once
:::

::: round
The Recurrents attack the Dilators
:::

::: argue
side: right
camp: The Recurrents
target: The Dilators
claim: Your filter assumes a pattern means the same thing everywhere. Real series change their minds.
+ Weight sharing assumes the same shape means the same thing at every point in time
+ Trends, regime shifts and drifting relationships break that assumption
+ That is why convolutional forecasters bolt on instance normalisation (RevIN) to re-centre each window
+ If the dependency is older than R steps, the TCN cannot find it, however much data you give it
:::

::: round
The Transformers attack the Dilators
:::

::: argue
side: left
camp: The Transformers
target: The Dilators
claim: Attention can do anything a convolution does. The reverse isn't true.
+ Cordonnier, Loukas and Jaggi (ICLR 2020): a self-attention layer with enough heads is at least as expressive as any convolutional layer
+ A convolution passes a distant value through many dilated layers, mixing it at each one; attention reads it directly
+ Cross-channel structure needs extra design in a convolution; attention mixes channels if you let it
:::

::: round
The Randomisers attack everyone who trains filters
:::

::: argue
side: right
camp: The Randomisers
target: The Dilators, the Recurrents and the Transformers
claim: If random filters match learned ones, your training isn't what's doing the work.
+ ROCKET reached state-of-the-art accuracy on the UCR archive without learning a single kernel
+ The learned deep ensemble it was compared with, InceptionTime, needed more than 6 days on GPUs
+ The two strongest classifiers in the 2024 bake-off redux include Hydra+MultiROCKET, a random-kernel method
:::

::: bars
title: Total compute to train and test on all 85 UCR "bake off" datasets
caption: Dempster, Petitjean, Webb, ROCKET, 2020. Bars in hours; the three rivals are drawn at their stated minimum. ROCKET on one CPU core; InceptionTime on GPUs.
*ROCKET | 1.83 | 1 h 50 min
InceptionTime | 144 | more than 6 days
Proximity Forest | 264 | more than 11 days
TS-CHIEF | 264 | more than 11 days
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Dilators
claim: Fixed window? Make the kernel huge, or fold the series into an image.
+ ModernTCN (Luo and Wang, ICLR 2024) uses kernels of size 51, and argues the effective receptive field grows linearly with kernel size but only sub-linearly with depth
+ TimesNet (Wu and colleagues, ICLR 2023) finds the main periods with a Fourier transform, folds the series into a 2D grid of period × position, and applies 2D convolutions
+ Both report state-of-the-art results across five tasks: long and short forecasting, imputation, classification and anomaly detection
+ InceptionTime, five learned CNNs, matched HIVE-COTE, an ensemble of 37 classifiers, at a fraction of the compute
:::

::: flow
title: TimesNet's trick: turn a 1D series into a 2D picture
1D series -> Fourier transform :: find the main periods -> *Fold by period* :: rows are cycles, columns are position within a cycle -> 2D convolution :: sees within-cycle and across-cycle patterns -> Back to 1D
:::

::: argue
side: right
camp: The Recurrents
claim: The biggest forecasting bake-off still put us first.
+ Lara-Benítez and colleagues (2021): LSTM and CNN were the two best families, with LSTM the most accurate
+ They found CNNs gave comparable accuracy with less variability and more efficiency, which is a concession the Dilators can have
+ Being slightly better on average across 50,000 series is still being better
:::

::: argue
side: left
camp: The Transformers
claim: Random features are a classification trick. Forecasting is where the real fight is, and convolution's lead shrinks under audit.
+ ROCKET and its family were built for classification, not forecasting
+ In forecasting, convolutional and attention models trade wins, and the margins depend on the protocol (see Round 4)
:::

::: stats
title: The Randomisers' reply in three numbers
75× | MiniRocket's speed-up over ROCKET on larger datasets
about 10 min | for MiniRocket to train and test on all 109 UCR datasets
112 | datasets in the 2024 bake-off redux, where Hydra+MultiROCKET ranked among the top two
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between convolution and recurrence
claim: A state-space model is a convolution and an RNN at the same time.
+ S4 (Gu, Goel and Ré, ICLR 2022) can be run step by step like an RNN, or unrolled into one very long convolution for training
+ Hyena (Poli and colleagues, 2023) replaces attention with long convolutions: Transformer quality with 20% less training compute at length 2K
+ Hyena runs twice as fast as optimised attention at length 8K, and 100 times faster at 64K
+ So the Dilators and the Recurrents may be arguing about two views of one machine
:::

::: argue
side: mid
camp: The blur between learned and unlearned
claim: If untrained filters win, the convolution's power was never in its training.
+ ROCKET's random kernels plus a linear head reach the accuracy of deep learned ensembles
+ What carries the signal is the shape of the operation: local, shared, multi-scale. The prior, not the learning.
+ That supports the Dilators' structure and undercuts the Dilators' training, at once
:::

::: argue
side: mid
camp: The blur between models and benchmarks
claim: The convolutional forecasting win might be partly an artefact of the setup.
+ Akacik and Hoogendoorn (TMLR 2025) re-ran ModernTCN after fixing data loading, validation and evaluation, and found its claims sensitive to those details
+ They found its effective receptive field fell short of global convolutional models it had overlooked
+ TFB (VLDB 2024) showed that dropping the last incomplete test batch, a common default, shifts results with batch size
:::

::: lanes
title: Where the lines blurred
Convolution ↔ recurrence | S4, state-space models || One model, computed either way.
Convolution ↔ attention | Hyena, Cordonnier et al. || Attention can imitate a convolution; long convolutions can replace attention.
Learned ↔ random | ROCKET, MiniRocket, Hydra || The structure won, with or without training.
:::

> Tangent: WaveNet, the 2016 speech model that made dilated causal convolution famous, used blocks of dilations 1, 2, 4 up to 512 so that each block saw 1,024 audio samples, and then stacked several blocks.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Dilators | The Recurrents | The Transformers | The Randomisers
Classify thousands of series fast | 2 | 0 | 1 | 3!
Forecast a long horizon | 3 | 2 | 3! ~ narrowly | 0
Memory length you can reason about | 3! | 1 | 2 | 2
Unbounded history in principle | 0 | 3! | 2 | 0
Parallel training | 3! | 1 | 3 | 3
Fetch one exact distant point | 1 | 1 | 3! | 0
Small, noisy series | 2 | 3! | 1 | 2
Cost per series | 2 | 2 | 1 | 3!
Handles regime shifts without help | 1 ~ needs RevIN | 2 | 2 | 1
caption: Filled dots: how well the camp fits the need. Green: the row winner. No camp wins every row.
:::

::: decide
title: Which camp to call first
Is the task classification or forecasting?
- Classification -> Try a random-kernel method first; it sets the bar in minutes
- Forecasting -> How far back does the signal reach?
  - Within a known window -> The Dilators: set the dilation to cover it
  - Unknown or very long -> The Transformers, or the Recurrents if data is small
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands. These are the knots the debate leaves tied.

- **If random kernels match learned ones, what is a CNN actually learning on time series?**
  - Maybe only the classifier at the end, with the convolution supplying a good set of features for free
- **If a state-space model is both a convolution and a recurrence, which camp does it belong to?**
  - Both, which may mean the Dilators vs Recurrents fight was about how to compute, not what to compute
- **If attention can imitate any convolution, why do convolutions still win classification?**
  - Being able to express something is different from learning it from small data
- **If ModernTCN's forecasting lead depends on evaluation details, did convolution win forecasting at all?**
  - Debate 001 found the same problem for every architecture
- **If a TCN's window is designed, is that a strength or a confession?**
  - It is reasoning you can check, and a wall you can't see past

---

## 8. Open forks — your call

**F1. Which battleground matters more to you, classification or forecasting?** The verdict flips between them.

**F2. Should the Randomisers get their own debate?** "Do features need to be learned?" reaches far beyond time series.

**F3. Do we run an experiment?** TCN vs LSTM vs PatchTST vs MiniRocket, one dataset, drop-last off; it could serve Debates 001 and 003 at once.

**F4. Make the receptive-field table a worked example?** Kernel size, dilation and depth, with numbers, is the most clarifying piece here.

**F5. Should state-space models move here or stay in Debate 012?** They are the bridge between convolution and recurrence.

**F6. How much on TimesNet's fold-into-2D idea?** It turns a sequence problem into an image problem, which is the reverse of what the question assumed.

**F7. Deliverable shape.** Keep this argued format with the receptive-field visuals, or add an interactive slider for kernel size and depth?

---

## Cross-debate notes

Debate 001 is the same fight without convolution: recurrence against attention, with the same protocol problems undercutting the same headline wins.

Debate 012 picks up the state-space thread. S4 and Mamba are the models that are convolutions and recurrences at once, argued there against Transformers on language.

Debate 002 makes the same point about a smaller part. There the component is the activation and here it is the convolution, and in both the winner is the one whose built-in assumptions match the data.

---

## Sources (plain text)

Waibel et al. *Phoneme recognition using time-delay neural networks.* IEEE Transactions on Acoustics, Speech, and Signal Processing, 1989.

van den Oord et al. *WaveNet: a generative model for raw audio.* 2016. arXiv:1609.03499.

Yu, Koltun. *Multi-scale context aggregation by dilated convolutions.* ICLR 2016. arXiv:1511.07122.

Bai, Kolter, Koltun. *An empirical evaluation of generic convolutional and recurrent networks for sequence modeling.* 2018. arXiv:1803.01271.

Wu et al. *TimesNet: temporal 2D-variation modeling for general time series analysis.* ICLR 2023. arXiv:2210.02186.

Luo, Wang. *ModernTCN: a modern pure convolution structure for general time series analysis.* ICLR 2024.

Akacik, Hoogendoorn. *ModernTCN revisited: a critical look at the experimental setup in general time series analysis.* TMLR 2025.

Ismail Fawaz et al. *InceptionTime: finding AlexNet for time series classification.* Data Mining and Knowledge Discovery, 2020. arXiv:1909.04939.

Dempster, Petitjean, Webb. *ROCKET: exceptionally fast and accurate time series classification using random convolutional kernels.* Data Mining and Knowledge Discovery, 2020. arXiv:1910.13051.

Dempster, Schmidt, Webb. *MiniRocket: a very fast (almost) deterministic transform for time series classification.* KDD 2021. arXiv:2012.08791.

Dempster, Schmidt, Webb. *Hydra: competing convolutional kernels for fast and accurate time series classification.* Data Mining and Knowledge Discovery, 2023. arXiv:2203.10807.

Middlehurst, Schäfer, Bagnall. *Bake off redux: a review and experimental evaluation of recent time series classification algorithms.* Data Mining and Knowledge Discovery, 2024. arXiv:2304.13029.

Lara-Benítez, Carranza-García, Riquelme. *An experimental review on deep learning architectures for time series forecasting.* International Journal of Neural Systems, 2021. arXiv:2103.12057.

Nie et al. *A time series is worth 64 words (PatchTST).* ICLR 2023. arXiv:2211.14730.

Cordonnier, Loukas, Jaggi. *On the relationship between self-attention and convolutional layers.* ICLR 2020. arXiv:1911.03584.

Gu, Goel, Ré. *Efficiently modeling long sequences with structured state spaces (S4).* ICLR 2022. arXiv:2111.00396.

Poli et al. *Hyena hierarchy: towards larger convolutional language models.* ICML 2023. arXiv:2302.10866.

Qiu et al. *TFB: towards comprehensive and fair benchmarking of time series forecasting methods.* PVLDB 17(9), 2024. arXiv:2403.20150.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Dilators' reading list**
- van den Oord et al. *WaveNet.* arXiv:1609.03499.
- Bai, Kolter, Koltun. *TCN.* arXiv:1803.01271.
- Lea et al. *Temporal convolutional networks for action segmentation and detection.* 2016.
- Wu et al. *TimesNet.* arXiv:2210.02186.
- Luo, Wang. *ModernTCN.* ICLR 2024.
- Liu et al. *SCINet.* NeurIPS 2022. arXiv:2106.09305.
- Ismail Fawaz et al. *InceptionTime.* arXiv:1909.04939.

**The Recurrents' reading list**
- Hochreiter, Schmidhuber. *Long short-term memory.* 1997.
- Lara-Benítez et al. *An experimental review on deep learning architectures for time series forecasting.* arXiv:2103.12057.
- Hewamalage, Bergmeir, Bandara. *Recurrent neural networks for time series forecasting.* arXiv:1909.00590.

**The Transformers' reading list**
- Nie et al. *PatchTST.* arXiv:2211.14730.
- Cordonnier et al. *Self-attention and convolutional layers.* arXiv:1911.03584.
- Kim et al. *Reversible instance normalization (RevIN).* ICLR 2022.

**The Randomisers' reading list**
- Dempster et al. *ROCKET.* arXiv:1910.13051.
- Dempster et al. *MiniRocket.* arXiv:2012.08791.
- Dempster et al. *Hydra.* arXiv:2203.10807.
- Middlehurst et al. *Bake off redux.* arXiv:2304.13029.
- Rahimi, Recht. *Random features for large-scale kernel machines.* NeurIPS 2007.

**The arguments that confuse everyone**
- Gu, Goel, Ré. *S4.* arXiv:2111.00396.
- Poli et al. *Hyena hierarchy.* arXiv:2302.10866.
- Akacik, Hoogendoorn. *ModernTCN revisited.* TMLR 2025.
- Qiu et al. *TFB.* arXiv:2403.20150.
- Dau et al. *The UCR time series archive.* arXiv:1810.07758.
