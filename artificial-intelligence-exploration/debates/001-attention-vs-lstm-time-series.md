# Debate 001 — Attention-augmented RNNs vs LSTMs for time series

**Status:** open — draft 0.4
**Opened:** 2026-10-22
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Four camps fight over how a model should read a time series: in order, in order with a spotlight, all at once, or in order with a rebuilt memory. Then a one-layer linear model walks in and beats most of them.
**Category:** Sequence models
**Framing as asked:** "RNN with attention vs LSTM for time series data", argued, not summarised

---

## 0. The motion: how should a model read a time series?

::: lanes
title: The four camps
The Loyalists | LSTM, GRU, DeepAR || "Order is the signal. Read it in order."
The Hybrids | LSTM + attention, Temporal Fusion Transformer || "Keep the memory. Add a spotlight."
The Transformers | PatchTST, iTransformer, TimesFM, Chronos || "Drop the loop. Look at every step at once."
The New Recurrents | xLSTM, Mamba, minLSTM, TiRex || "Recurrence was never wrong. It was badly built."
caption: The question named two. An LSTM is already an RNN, so the real fight has four sides.
:::

- **What the question got wrong, and why it matters**
  - "RNN with attention vs LSTM" compares a recurrent model with a recurrent model plus something
  - The fight people actually have is recurrence vs attention, and whether a third road exists
- **The rules of this debate**
  - Each camp argues to win, with real results
  - Forecasting is the main ground; classification and anomaly detection come up where they change the story
  - No referee at the end. A heckler from the floor, a linear model, gets a turn in Round 4.

---

## 1. The weapons each camp brings

::: flow
title: The Loyalists' weapon
Value at step t -> *Gated memory cell* :: forget, input, output gates -> Hidden state -> Next step -> Forecast
:::

::: flow
title: The Hybrids' weapon
Series -> LSTM encoder :: one state per step -> *Attention over the states* :: which past steps matter now -> Decoder -> Forecast
:::

::: flow
title: The Transformers' weapon
Series -> Cut into patches :: 16 steps each in PatchTST -> *Self-attention* :: every patch sees every patch -> Forecast head
:::

::: flow
title: The New Recurrents' weapon
Value at step t -> *Matrix memory* :: a key-value store, updated in place -> Exponential gates :: can overwrite old entries -> Constant-size state -> Forecast
:::

- **The Loyalists:** long short-term memory (LSTM), Hochreiter and Schmidhuber, 1997; the gated recurrent unit (GRU), 2014; Amazon's DeepAR (2017) is an LSTM forecaster
- **The Hybrids:** attention was invented on top of an RNN (Bahdanau and colleagues, 2014); Google's Temporal Fusion Transformer (Lim and colleagues, 2019) pairs recurrent layers with self-attention
- **The Transformers:** Vaswani and colleagues, 2017; Informer won an AAAI 2021 outstanding paper award; PatchTST (ICLR 2023) reads a 512-step window as 64 patches of 16 steps
- **The New Recurrents:** xLSTM (NeurIPS 2024) from Hochreiter's group; Mamba (2023), a selective state-space model; minLSTM (2024) from Bengio's group

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Loyalists
claim: The biggest bake-offs keep crowning the oldest model in the room.
+ Lara-Benítez and colleagues (2021): more than 38,000 models, 12 forecasting problems, over 50,000 series. LSTM gave the most accurate forecasts.
+ Schlieper and colleagues (2024) varied noise, frequency and length on purpose: LSTM led on all three, by a significant amount
+ Order comes free. Attention is blind to order and has to be told where each step sits.
+ Constant memory per step, no matter how long the series runs
:::

::: argue
side: right
camp: The Hybrids
claim: You don't have to choose. Bolt a spotlight onto the memory and you get both.
+ Attention was born as an add-on to an RNN, in translation, in 2014
+ On five financial series, an LSTM with attention beat a plain LSTM on four (2018 study, arXiv:1812.07699)
+ The Temporal Fusion Transformer, despite its name, uses recurrent layers for local patterns and attention for long ones
+ The attention weights show which past days drove the forecast, which a plain LSTM never tells you
:::

::: argue
side: left
camp: The Transformers
claim: A recurrent state is a game of telephone. Attention just picks up the phone.
+ A value from 500 steps ago reaches the forecast in one hop, not 500
+ PatchTST cut error by 21.0% (MSE) and 16.7% (MAE) against the best earlier Transformer forecasters
+ Schlieper and colleagues (2024): Transformers were best when the delay between cause and effect changed
+ Pretrained forecasters (TimesFM, Chronos) forecast series they have never seen, with no training at all
:::

::: argue
side: right
camp: The New Recurrents
claim: Attention's memory grows with every step. Ours doesn't. And we kept the order.
+ xLSTM fixes the three faults that sank the LSTM: it can revise a stored value, stores a matrix instead of a number, and trains in parallel
+ No growing key-value cache: memory stays flat however long the series
+ xLSTM-Mixer (NeurIPS 2025) reports better long-term forecasts than recent state-of-the-art methods, with very little memory
+ Swapping its xLSTM cell for a plain LSTM or GRU makes it worse, so the cell is doing work
:::

::: timeline
title: Thirty years of the same argument
1997 | LSTM: gated memory makes long sequences trainable
2014 | Attention appears, on top of an RNN, for translation
2017 | Transformer: attention with no recurrence at all
2019 | Temporal Fusion Transformer: recurrence + attention, for forecasting
2021 | Informer and Autoformer: Transformers built for long horizons
2022 | DLinear: one linear layer beats them (published AAAI 2023)
2023 | PatchTST answers with patches; Mamba revives recurrence
2024 | xLSTM; TimesFM and Chronos bring pretrained forecasters
2025 | TiRex: a 35M-parameter xLSTM forecaster tops zero-shot leaderboards
:::

::: spectrum
title: Where each camp thinks its home ground is
ends: Short, noisy, little data | Long range, many covariates, lots of data
Sensor noise, short windows | 10
Daily sales, one store | 30
Electricity load, many meters | 58
Traffic with calendar effects | 75
Thousands of series, zero-shot | 92
caption: The Loyalists own the left end, the Transformers the right. The Hybrids and New Recurrents both claim the middle.
:::

---

## 3. Round 2: the attacks

::: round
The Loyalists attack the Transformers
:::

::: argue
side: left
camp: The Loyalists
target: The Transformers
claim: Give a Transformer more history and it often gets worse. That isn't long-range memory.
+ Zeng and colleagues (AAAI 2023): Transformer forecasting error is "not reduced (sometimes even increased)" as the look-back window grows
+ Their reading: the models "overfit temporal noises" instead of extracting temporal information
+ On noisy, short, low-data series, the Loyalists keep winning the controlled benchmarks
:::

::: versus
title: What each side brings to a real forecasting job
@ Recurrent state
+ Order built in
+ Flat memory per step
+ Strong on short, noisy, small data
- Steps run one after another in training
- Long-range facts fade along the chain
@ Self-attention
+ Any past step in one hop
+ Trains every step in parallel
+ Scales to pretraining on billions of points
- Cost grows with the square of the window
- Needs position encodings to know the order
:::

::: round
The Transformers attack the Loyalists
:::

::: argue
side: right
camp: The Transformers
target: The Loyalists
claim: You can't scale what you can't parallelise.
+ A classic LSTM must finish step 9 before step 10. Attention computes all steps at once on a GPU.
+ That is why the pretrained forecasters of 2024 (TimesFM, Chronos, Moirai) are attention-based
+ TimesFM, about 200 million parameters, was pretrained on about 100 billion time points
:::

::: round
The New Recurrents attack the Transformers
:::

::: argue
side: left
camp: The New Recurrents
target: The Transformers
claim: Match the parameters and the tokens, and recurrence wins on your home turf.
+ 15 billion tokens of SlimPajama, about 400 million parameters each, same setup for all
+ On the PALOMA suite, xLSTM beat Mamba in 568 of 571 text domains and Llama in 486
:::

::: bars
title: Language-modelling perplexity, same data and size (lower is better)
caption: Beck and colleagues, xLSTM, NeurIPS 2024. Validation perplexity after 15B tokens of SlimPajama.
Llama (Transformer) | 14.25 | 14.25
Mamba (state space) | 13.70 | 13.70
*xLSTM [7:1] | 13.48 | 13.48
*xLSTM [1:0] | 13.43 | 13.43
:::

::: round
The Transformers attack the New Recurrents
:::

::: argue
side: right
camp: The Transformers
target: The New Recurrents
claim: Your wins come from small, controlled fights. At scale you're mid-table.
+ By its own authors' report, xLSTM 7B lands mid-range on the Open LLM Leaderboard v2, behind Llama 3.1 8B and Qwen 2.5 7B
+ Its edge is speed and memory, not accuracy
+ The 7B run was unstable and needed fixes: RMSNorm, soft-capped gates, a negative start for the input gate
+ The time-series gains are often small and depend on the dataset; part comes from the mixer scaffolding around the cell
:::

::: round
The Hybrids attack both pure camps
:::

::: argue
side: mid
camp: The Hybrids
target: The Loyalists and the Transformers
claim: You're both fighting over a choice the best-known production forecaster refused to make.
+ The Temporal Fusion Transformer uses recurrent layers for local processing and attention for long-term dependencies, by design
+ A 2025 study found attention-augmented LSTMs competitive with or better than Transformers on short windows
+ The choice of attention scoring function changed accuracy materially, so the spotlight matters, not only the memory
:::

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Transformers
claim: The linear-model upset was an unfair comparison. Use the same rules and we win.
+ Hugging Face (2023): DLinear can't use covariates, so it can't tell a weekday from a weekend
+ On Traffic, compared like for like, even a plain univariate Transformer beat DLinear
+ The same models run multivariate did worse, so how you set the problem up mattered more than the model
:::

::: bars
title: The Transformers' answer: Traffic dataset, mean absolute scaled error (lower is better)
caption: Hugging Face blog, "Yes, Transformers are effective for time series forecasting", 2023. 862 hourly road-occupancy series.
*Transformer, univariate | 0.876 | 0.876
Autoformer, univariate | 0.910 | 0.910
Informer, univariate | 0.924 | 0.924
DLinear | 0.965 | 0.965
Transformer, multivariate | 1.046 | 1.046
Informer, multivariate | 1.131 | 1.131
:::

::: argue
side: left
camp: The Loyalists
claim: "Can't parallelise" was a fixable detail. Strip the gates down and the LSTM trains like attention.
+ Feng, Bengio and colleagues (2024): take the hidden state out of the gates and the LSTM becomes a parallel scan
+ minLSTM and minGRU train 175 times faster than their classic versions at sequence length 512
+ minGRU keeps about a third of a GRU's parameters, or less
:::

::: argue
side: left
camp: The New Recurrents
claim: You said pretrained forecasters had to be Transformers. Then a small recurrent model took the crown.
+ TiRex (Auer, Hochreiter and colleagues, 2025) is built on xLSTM, with 35 million parameters
+ Its authors report a new state of the art in zero-shot forecasting on GIFT-Eval and Chronos-ZS
+ It beat larger rivals including TimesFM, Chronos Bolt, Moirai and TabPFN-TS, on short and long horizons
+ Its pitch: it keeps state tracking, which Transformers and parallel RNNs give up
:::

::: stats
title: The recurrent comeback in three numbers
175× | faster training for minLSTM over a classic LSTM, at length 512
35M | parameters in TiRex, against about 200M for TimesFM
568 of 571 | text domains where xLSTM beat Mamba on perplexity
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The heckler from the floor
claim: One linear layer beat every Transformer on the standard long-horizon benchmarks.
+ Zeng and colleagues (AAAI 2023): DLinear won "in all cases, and often by a large margin (20% ∼ 50%)" on nine real datasets
+ Their diagnosis: the Transformers' edge came from forecasting all horizons at once, not from attention
+ PatchTST then beat DLinear back. The Hugging Face rebuttal beat it again. Each side picked the rules.
:::

::: stats
title: The upset that started it
1 | linear layer, after splitting trend from season
9 | real-world benchmark datasets
20–50% | typical margin over Transformer forecasters, per the authors
:::

::: argue
side: mid
camp: The blur between attention and recurrence
claim: Take the softmax out of attention and it becomes an RNN.
+ Katharopoulos and colleagues (ICML 2020), "Transformers are RNNs": linear attention can run step by step with a fixed-size state
+ xLSTM's matrix memory is the same key-value store attention builds, written recurrently
+ So the New Recurrents may be Transformers in disguise, or the Transformers were RNNs all along
:::

::: argue
side: mid
camp: The blur between models and benchmarks
claim: Nobody may have won anything. The scoreboard is noise.
+ Brigato and colleagues (2025) trained more than 3,500 networks on 14 datasets: small changes to the setup or metric changed which model came out on top
+ TFB (VLDB 2024): dropping the last incomplete test batch, a common default, made PatchTST, DLinear and FEDformer results shift with batch size
+ Tan and colleagues (NeurIPS 2024): removing the language model from three LLM-based forecasters, or swapping it for one attention layer, did not hurt and often helped
:::

::: lanes
title: Where the lines blurred
Attention ↔ recurrence | linear attention, matrix memory || The same key-value idea, computed two ways.
Old LSTM ↔ new LSTM | minLSTM, xLSTM || The 1997 cell, stripped down or extended, is back near the top.
Model ↔ protocol | drop-last, covariates, univariate vs multivariate || Evaluation choices moved results more than architecture did.
:::

> Tangent: Sepp Hochreiter co-wrote the 1997 LSTM paper, the 2024 xLSTM paper and the 2025 TiRex paper. The LSTM's strongest modern defender is one of its inventors.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Loyalists | The Hybrids | The Transformers | The New Recurrents
Short, noisy, small data | 3! | 2 | 1 | 2
Long, shifting delays | 1 | 2 | 3! | 2
Uses covariates like calendar days | 2 | 3! ~ TFT | 2 | 2
Shows which past steps mattered | 0 | 3! | 2 | 0
Parallel training | 1 ~ unless minLSTM | 1 | 3! | 3
Flat memory at inference | 3 | 2 | 0 ~ cache grows | 3!
Zero-shot on new series | 0 | 0 | 2 | 3! ~ TiRex
State tracking | 2 | 2 | 1 | 3!
Survives a tuned linear baseline | 2 | 2 | 1 ~ DLinear | 2
caption: Filled dots: how well the camp fits the need. Green: the row winner. No camp wins every row.
:::

::: decide
title: What a practitioner might ask first
Have you beaten a linear model and a naive forecast yet?
- No -> Do that first; much of the field skipped it
- Yes -> How much data, how long a window?
  - Little data, short window -> The Loyalists' home ground
  - Many series, no time to train -> A pretrained forecaster, Transformer or TiRex
  - Long window, tight memory budget -> The New Recurrents
  - Must explain the forecast -> The Hybrids
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands. These are the knots the debate leaves tied.

- **If linear attention is an RNN, is the recurrence vs attention fight even real?**
  - Or is the only real difference whether the memory grows with the sequence?
- **If a one-layer linear model can beat Transformers, what were the benchmarks measuring?**
  - Maybe the data, not the models: many standard sets are dominated by trend and season
- **If the best-known "Transformer" forecaster runs recurrent layers inside, who won?**
  - The Hybrids, quietly, or nobody
- **If an LSTM inventor builds the strongest recurrent models, is the comeback science or loyalty?**
  - TiRex's leaderboard results are public and checkable, which cuts both ways
- **If results flip with a batch-size default, can any single paper settle this?**
  - Brigato and colleagues argue no. That may be the most important finding here.

---

## 8. Open forks — your call

**F1. Which camp would you join for your own forecasting work?** The answer probably depends on the data more than the camp.

**F2. Should the linear-model heckler become a full fifth camp?** It has arguably won more benchmark rounds than any of the four.

**F3. Do we run an experiment?** LSTM, LSTM + attention, PatchTST, minLSTM and DLinear on one dataset, with drop-last off and covariates on.

**F4. Forecasting only, or classification and anomaly detection too?** Attention tends to look better once you leave forecasting.

**F5. How much weight on pretrained forecasters?** TimesFM, Chronos and TiRex might deserve their own debate: train your own vs zero-shot.

**F6. Is xLSTM a fourth camp or a special case?** Its wins are real and narrow, and its strongest promoter co-invented the LSTM.

**F7. Deliverable shape.** Keep this argued format, or add a living evidence table that updates as papers land?

---

## Cross-debate notes

Debate 003 runs the same fight with convolution as the challenger. The temporal convolutional network beat LSTMs on their own benchmarks in 2018, and the same protocol problems show up there.

Debate 012 is this debate scaled up to language. Transformers vs state-space models is the Transformers vs New Recurrents round, argued on text instead of series.

Debate 004 explains the cost the New Recurrents keep pointing at: the key-value cache that grows with every step of attention and that a recurrent state never builds.

---

## Sources (plain text)

Hochreiter, Schmidhuber. *Long short-term memory.* Neural Computation, 1997.

Bahdanau, Cho, Bengio. *Neural machine translation by jointly learning to align and translate.* ICLR 2015. arXiv:1409.0473.

Vaswani et al. *Attention is all you need.* NeurIPS 2017. arXiv:1706.03762.

Lim et al. *Temporal Fusion Transformers for interpretable multi-horizon time series forecasting.* 2019. arXiv:1912.09363.

Salinas et al. *DeepAR: probabilistic forecasting with autoregressive recurrent networks.* 2017. arXiv:1704.04110.

Lara-Benítez, Carranza-García, Riquelme. *An experimental review on deep learning architectures for time series forecasting.* International Journal of Neural Systems 31(3), 2021. arXiv:2103.12057.

Schlieper, Dombrowski, Nguyen, Zanca, Eskofier. *Data-centric benchmarking of neural network architectures for the univariate time series forecasting task.* Forecasting (MDPI), 2024.

*A comparison of LSTMs and attention mechanisms for forecasting financial time series.* 2018. arXiv:1812.07699.

*A comparative study of LSTM efficiency vs. Transformer power for localized time series forecasting.* 2025.

Zeng, Chen, Zhang, Xu. *Are Transformers effective for time series forecasting?* AAAI 2023. arXiv:2205.13504.

Hugging Face. *Yes, Transformers are effective for time series forecasting (+ Autoformer).* 2023.

Nie et al. *A time series is worth 64 words: long-term forecasting with Transformers (PatchTST).* ICLR 2023. arXiv:2211.14730.

Das, Kong, Sen, Zhou. *A decoder-only foundation model for time-series forecasting (TimesFM).* ICML 2024. arXiv:2310.10688.

Ansari et al. *Chronos: learning the language of time series.* 2024. arXiv:2403.07815.

Beck et al. *xLSTM: extended long short-term memory.* NeurIPS 2024. arXiv:2405.04517.

Beck et al. *xLSTM 7B: a recurrent LLM for fast and efficient inference.* ICML 2025. arXiv:2503.13427.

Kraus, Divo, Dhami, Kersting. *xLSTM-Mixer: multivariate time series forecasting by mixing via scalar memories.* NeurIPS 2025. arXiv:2410.16928.

Auer, Podest, Klotz, Böck, Klambauer, Hochreiter. *TiRex: zero-shot forecasting across long and short horizons with enhanced in-context learning.* 2025. arXiv:2505.23719.

Feng, Tung, Ahmed, Bengio, Hajimirsadeghi. *Were RNNs all we needed?* 2024. arXiv:2410.01201.

Katharopoulos et al. *Transformers are RNNs: fast autoregressive Transformers with linear attention.* ICML 2020. arXiv:2006.16236.

Brigato et al. *Position: there are no champions in long-term time series forecasting.* 2025. arXiv:2502.14045.

Qiu et al. *TFB: towards comprehensive and fair benchmarking of time series forecasting methods.* PVLDB 17(9), 2024. arXiv:2403.20150.

Tan et al. *Are language models actually useful for time series forecasting?* NeurIPS 2024. arXiv:2406.16964.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Loyalists' reading list**
- Hochreiter, Schmidhuber. *Long short-term memory.* 1997.
- Cho et al. *Learning phrase representations using RNN encoder-decoder (GRU).* arXiv:1406.1078.
- Salinas et al. *DeepAR.* arXiv:1704.04110.
- Lara-Benítez et al. *An experimental review on deep learning architectures for time series forecasting.* arXiv:2103.12057.
- Hewamalage, Bergmeir, Bandara. *Recurrent neural networks for time series forecasting: current status and future directions.* International Journal of Forecasting, 2021. arXiv:1909.00590.

**The Hybrids' reading list**
- Bahdanau et al. *Neural machine translation by jointly learning to align and translate.* arXiv:1409.0473.
- Lim et al. *Temporal Fusion Transformers.* arXiv:1912.09363.
- *A comparison of LSTMs and attention mechanisms for forecasting financial time series.* arXiv:1812.07699.

**The Transformers' reading list**
- Zhou et al. *Informer.* arXiv:2012.07436.
- Wu et al. *Autoformer.* arXiv:2106.13008.
- Nie et al. *PatchTST.* arXiv:2211.14730.
- Liu et al. *iTransformer.* ICLR 2024. arXiv:2310.06625.
- Das et al. *TimesFM.* arXiv:2310.10688.
- Ansari et al. *Chronos.* arXiv:2403.07815.
- Hugging Face. *Yes, Transformers are effective for time series forecasting.* 2023.

**The New Recurrents' reading list**
- Beck et al. *xLSTM.* arXiv:2405.04517.
- Beck et al. *xLSTM 7B.* arXiv:2503.13427.
- Kraus et al. *xLSTM-Mixer.* arXiv:2410.16928.
- Auer et al. *TiRex.* arXiv:2505.23719.
- Gu, Dao. *Mamba.* arXiv:2312.00752.
- Feng et al. *Were RNNs all we needed?* arXiv:2410.01201.

**The arguments that confuse everyone**
- Zeng et al. *Are Transformers effective for time series forecasting?* arXiv:2205.13504.
- Katharopoulos et al. *Transformers are RNNs.* arXiv:2006.16236.
- Brigato et al. *There are no champions in long-term time series forecasting.* arXiv:2502.14045.
- Qiu et al. *TFB.* arXiv:2403.20150.
- Tan et al. *Are language models actually useful for time series forecasting?* arXiv:2406.16964.
- *Two steps forward and one behind: rethinking time series forecasting with deep learning.* arXiv:2304.04553.
