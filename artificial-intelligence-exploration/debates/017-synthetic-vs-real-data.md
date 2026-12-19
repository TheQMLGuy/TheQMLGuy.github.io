# Debate 017 — Can a model learn from its own outputs? Synthetic vs real data

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** The internet's human text is running out, and the machines have started writing their own textbooks. One camp says that road ends in collapse. Another says it already produced the best small models we have.
**Category:** Data
**Framing as asked:** "add as many ai debates that you deem worthy", simple yet definitive, argued to confuse

---

## 0. The motion: can a model learn from what models wrote?

::: lanes
title: The three camps
The Purists | human text, curated corpora, licensing deals || "A copy of a copy loses detail. Only real data carries the tails."
The Synthesizers | textbook generation, self-instruct, distillation, verifiers || "Real data is noisy and finite. Write better data than the web ever had."
The Accumulators | keep every real token, add synthetic on top || "Collapse comes from throwing the real data away. So don't."
caption: The first two camps argue about whether synthetic data poisons a model. The third says both are arguing about the wrong experiment.
:::

- **What is at stake**
  - The stock of public human text is finite, and frontier training runs are approaching it
  - Every chat model today is partly trained on text another model wrote
  - If synthetic data degrades models, the next generation of AI has a ceiling built in
- **The rules of this debate**
  - Every camp argues to win, with real papers
  - "Synthetic" here means text or examples produced by a model, then used to train a model

---

## 1. The weapons each camp brings

::: flow
title: The Purists' weapon
Human writing :: books, code, forums, papers -> Filter and deduplicate -> *Train* -> Model that saw the real distribution
:::

::: flow
title: The Synthesizers' weapon
Strong model :: the teacher -> Generate textbooks, exercises, answers -> *Filter* :: verifier, tests, judge -> Train the student
:::

::: flow
title: The Accumulators' weapon
Real data -> Model 1 writes data -> *Add it to the pile* :: keep all real data -> Model 2 trains on everything -> Repeat
:::

- **Model collapse:** named by Shumailov and colleagues; published in *Nature* in July 2024
  - Train a model on its own outputs, then the next model on that model's outputs, and so on
  - Rare events vanish first, then the outputs shrink toward a bland average
- **Synthetic data:** Self-Instruct (Wang and colleagues, December 2022) and Phi-1 (Gunasekar and colleagues, June 2023) made it mainstream
- **Accumulation:** Gerstgrasser and colleagues (April 2024) asked what happens if you keep the old data instead of replacing it

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Purists
claim: Feed a model its own words and it forgets the world exists past the average.
+ Shumailov and colleagues (*Nature*, 2024) fine-tuned OPT-125m on its own outputs, generation after generation, and quality fell each time
+ The tails go first: rare words, rare facts, minority styles. Then the outputs converge to something with almost no variance.
+ A prompt about medieval church towers drifted, by generation nine, into a list of jackrabbits
+ Real human data, they warn, will become more valuable as the web fills with model text
:::

::: argue
side: right
camp: The Synthesizers
claim: The web was never good training data. We can write better.
+ Phi-1 (2023): 1.3B parameters, 6B tokens of filtered web plus 1B tokens of textbooks written by GPT-3.5, trained in 4 days on 8 GPUs
+ It scored 50.6% on HumanEval and 55.5% on MBPP, beating models many times its size
+ Self-Instruct (2022): GPT-3 taught itself to follow instructions from 175 hand-written seed tasks, a 33% absolute gain on Super-NaturalInstructions
+ NVIDIA's Nemotron-4 340B (June 2024): over 98% of its alignment data was synthetic
:::

::: argue
side: left
camp: The Accumulators
claim: Model collapse is real. It is also the result of an experiment nobody runs.
+ The collapse studies replace each generation's data with the newest synthetic batch
+ Gerstgrasser and colleagues (2024): keep the real data and add synthetic on top, and collapse doesn't happen
+ They showed it for language models, diffusion models for molecules, and image autoencoders
+ In a linear model they proved the error stays under a fixed ceiling, however many generations you run
:::

::: bars
title: The Purists' clock: how much human text is left
caption: Villalobos and colleagues (Epoch AI, 2024). Effective stock of quality public human text, against one recent training run. Trillions of tokens.
Llama 3 training set | 15 | about 15T | Meta, April 2024
*Whole public human stock | 300 | about 300T | 90% range: 100T to 1,000T
:::

- **Fully used between 2026 and 2032** (80% range), says the same paper
  - Earlier if models are overtrained: at 5 times overtraining, by 2027
  - Llama 3 70B was overtrained by about 10 times, they note

---

## 3. Round 2: the attacks

::: round
The Purists attack the Synthesizers
:::

::: argue
side: left
camp: The Purists
target: The Synthesizers
claim: A student can't learn what the teacher never knew. You are photocopying a ceiling.
+ Every synthetic token is drawn from a model's distribution, which already underweights the rare
+ Alemohammad and colleagues (2023) named it model autophagy disorder (MAD): without enough fresh real data each generation, quality or diversity decays
+ Dohmatob and colleagues (2024): in their setting, as little as **1%** synthetic data in the mix still caused collapse, and more data didn't fix it
:::

::: versus
title: What gets lost in the copy
@ Real data
+ Contains rare facts and odd styles
+ Reflects how people actually write
+ Errors are human and varied
- Noisy, repetitive, finite
@ Synthetic data
+ Clean, on-topic, unlimited
+ Can target any skill on demand
- Inherits the teacher's blind spots
- Errors are systematic and repeat
:::

::: round
The Synthesizers hit back at the Purists
:::

::: argue
side: right
camp: The Synthesizers
target: The Purists
claim: The student already beat the teacher. Your ceiling has a hole in it.
+ Phi-4 (Microsoft, December 2024): 14B parameters, synthetic data at every stage, and it "substantially surpasses its teacher model" GPT-4o on STEM questions
+ DeepSeek-R1 (January 2025) distilled its reasoning into small models using about 800,000 generated samples
+ The 7B student scored 55.5% on AIME 2024; GPT-4o scored 9.3%
:::

::: bars
title: Distillation beats the giant it never trained on
caption: AIME 2024 maths, first-try accuracy. DeepSeek-R1 report, January 2025. Students trained only on R1's generated reasoning.
GPT-4o | 9.3 | 9.3%
*R1 student, 1.5B | 28.9 | 28.9%
*R1 student, 7B | 55.5 | 55.5%
*R1 student, 14B | 69.7 | 69.7%
*R1 student, 32B | 72.6 | 72.6%
:::

::: round
The Accumulators attack both
:::

::: argue
side: mid
camp: The Accumulators
target: The Purists and the Synthesizers
claim: You are both arguing about the replace experiment. The world runs the accumulate experiment.
+ Nobody deletes Wikipedia when they train the next model. Real data stays in the pile.
+ Under replacement, error grows with every generation. Under accumulation, it levels off.
+ So the Purists' collapse is avoidable and the Synthesizers' gains are safe, as long as the original data survives
:::

::: spectrum
title: Where each experiment sits
ends: All real data | All synthetic, real thrown away
Classic web pretraining | 2
Phi-1 pretraining mix | 14
Accumulate after a few rounds | 50
Nemotron alignment set | 98
Shumailov replace loop | 100
caption: Share of synthetic data. Phi-1 (1B of 7B tokens) and Nemotron (98%) are from their papers; the others are illustrative. The collapse results live at the far right.
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Purists
claim: Accumulation only works while there is real data to accumulate. That is the thing running out.
+ Gerstgrasser's fix assumes the original data is kept and keeps its weight in the mix
+ As synthetic text floods the public web, the next crawl is no longer "real data"
+ And the strong collapse result says even a small synthetic share can bend the scaling curve
:::

::: argue
side: right
camp: The Synthesizers
claim: Collapse happens when nobody checks the outputs. Add a checker and the loop stops eating itself.
+ Feng and colleagues (2024): verifiers, even imperfect ones, can pick out good synthetic samples and prevent collapse
+ In maths and code, a checker is free: run the tests, check the answer
+ AlphaGeometry (*Nature*, January 2024) trained on 100 million synthetic geometry proofs and solved 25 of 30 olympiad problems; the previous best system solved 10
:::

::: stats
title: The Synthesizers' scorecard
1.3B | Phi-1's size when it reached 50.6% on HumanEval
98% | share of Nemotron-4 340B's alignment data that was synthetic
100M | synthetic proofs behind AlphaGeometry
25 of 30 | olympiad geometry problems AlphaGeometry solved
:::

::: argue
side: left
camp: The Accumulators
claim: The Purists' scarcity argument is a reason to hoard real data, not to fear synthetic data.
+ Their own paper's result held across model sizes, architectures and settings
+ The practical rule is simple: never let synthetic data replace the real base; let it grow on top
:::

> Tangent: in the Shumailov experiments, keeping just 10% of the original human data in every generation was enough to make the decline much milder.

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between synthetic data and reinforcement learning
claim: Every reasoning model is already trained on its own outputs. That is what reinforcement learning is.
+ STaR (Zelikman and colleagues, 2022): a model writes its own reasoning, keeps the chains that reach the right answer, and trains on them
+ Reinforcement learning with checkable rewards does the same thing at scale: sample, score, train on the winners
+ So the Synthesizers' verifier and the Purists' collapse loop are the same machine, with and without a filter
:::

::: argue
side: mid
camp: The blur between collapse and safety
claim: The two collapse results disagree on the number that matters.
+ Gerstgrasser and colleagues: accumulating keeps error bounded, so some synthetic data is fine
+ Dohmatob and colleagues: in their regression setting, even 1% synthetic data can stall improvement
+ Both are careful theory plus experiments. Their settings differ, and nobody has mapped which one describes frontier training.
:::

::: argue
side: mid
camp: The blur between teacher and student
claim: If the student beats the teacher, where did the extra knowledge come from?
+ Phi-4 beat GPT-4o on STEM questions while trained on data GPT-4o helped write
+ The answer the Phi-4 team gives is curation, filtering and post-training, which means the human choices around the data did work
+ So is synthetic data a model's knowledge, or a human's judgement passed through a model?
:::

::: lanes
title: Where the lines blurred
Synthetic ↔ reinforcement learning | STaR, verifier rewards || Learning from your own filtered outputs is the core of reasoning models.
Collapse ↔ no collapse | accumulate vs strong collapse || Two careful papers, opposite headlines, different settings.
Teacher ↔ student | Phi-4, R1 students || Students passed teachers. The filter may be the real teacher.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Purists | The Synthesizers | The Accumulators
Keep rare facts and minority styles | 3! | 1 ~ teacher's blind spots | 2
Train a small model to punch above its size | 1 | 3! | 2
Maths and code with a checker | 1 | 3! | 2
Survive many generations of training | 2 | 1 ~ without a verifier | 3!
Scale past the human data supply | 0 | 3! | 2 ~ needs real base
Cheap to produce | 1 ~ licensing, crawling | 3! | 2
Trust the provenance | 3! | 1 | 2
caption: Filled dots: how well the camp's position fits the need. Green: the camp that wins that row. No camp wins every row.
:::

::: decide
title: A working rule the debate leaves you with
Can the output be checked automatically?
- Yes -> Synthetic data with a verifier, the Synthesizers' strongest ground
- No -> Is the real data kept in the training mix?
  - Yes -> Add synthetic on top, as the Accumulators say
  - No -> Expect drift toward the average, as the Purists warn
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If reinforcement learning is training on your own outputs, why doesn't it collapse?**
  - Is the reward signal doing the job that fresh human data does?
- **If Phi-4 beat its teacher, was the teacher's knowledge the ceiling at all?**
  - Or was the ceiling always the quality of the filter?
- **If the web fills with model text, what counts as "real data" in 2030?**
  - Does a human editing a model's draft make it real again?
- **If 1% synthetic data can stall scaling in one setting and accumulation is safe in another, which setting is yours?**
  - Nobody can yet tell you in advance
- **If verifiers make synthetic data safe, what happens in subjects with no verifier, like history or ethics?**
  - Is a model judging another model a verifier, or another copy?

---

## 8. Open forks — your call

**F1. Should we run the replace vs accumulate experiment ourselves?** A tiny language model, five generations, both regimes, measured on rare-word recall.

**F2. Does the reinforcement learning angle belong here or in Debate 016?** It is the sharpest blur in this debate.

**F3. How much on data licensing and the legal fight over training text?** It shapes the Purists' supply but is a law debate more than an AI one.

**F4. Should distillation get its own debate?** It is the most successful use of synthetic data and raises its own questions about copying.

**F5. Do we track the data-exhaustion forecast over time?** Epoch has revised it before; a dated chart would show the clock moving.

**F6. Is "a model judging another model" a verifier?** The debate leaves that open on purpose.

**F7. Deliverable shape.** Keep the decision tree at the end, or replace it with a single worked example?

---

## Cross-debate notes

Debate 016 is the training-method side of this fight. Reinforcement learning with verifiable rewards is synthetic data with a checker, so the Synthesizers' best results and that debate's reinforcement learning camp are the same evidence.

Debate 018 meets this one at distillation: a small model trained on a big model's outputs competes with simply compressing the big model, and the precision scaling result there says heavily trained models are harder to compress.

Debate 010 touches the supply side. Open-weight teachers made cheap distillation possible for anyone, which is part of what that debate is fighting about.

---

## Sources (plain text)

Shumailov et al. *AI models collapse when trained on recursively generated data.* Nature 631, 2024. Earlier version arXiv:2305.17493.

Villalobos et al. *Will we run out of data? Limits of LLM scaling based on human-generated data.* 2022, revised June 2024. arXiv:2211.04325.

Gunasekar et al. *Textbooks are all you need (Phi-1).* 2023. arXiv:2306.11644.

Wang et al. *Self-Instruct: aligning language models with self-generated instructions.* ACL 2023. arXiv:2212.10560.

Gerstgrasser et al. *Is model collapse inevitable? Breaking the curse of recursion by accumulating real and synthetic data.* 2024. arXiv:2404.01413.

Alemohammad et al. *Self-consuming generative models go MAD.* ICLR 2024. arXiv:2307.01850.

Dohmatob et al. *Strong model collapse.* 2024. arXiv:2410.04840.

Feng et al. *Beyond model collapse: scaling up with synthesized data requires verification.* 2024. arXiv:2406.07515.

Abdin et al. *Phi-4 technical report.* December 2024. arXiv:2412.08905.

NVIDIA. *Nemotron-4 340B technical report.* June 2024. arXiv:2406.11704.

DeepSeek-AI. *DeepSeek-R1: incentivizing reasoning capability in LLMs via reinforcement learning.* January 2025. arXiv:2501.12948.

Trinh et al. *Solving olympiad geometry without human demonstrations (AlphaGeometry).* Nature, January 2024.

Zelikman et al. *STaR: bootstrapping reasoning with reasoning.* NeurIPS 2022. arXiv:2203.14465.

Hinton, Vinyals, Dean. *Distilling the knowledge in a neural network.* 2015. arXiv:1503.02531.

Meta. *Introducing Meta Llama 3.* April 2024.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Purists' reading list**
- Shumailov et al. *AI models collapse when trained on recursively generated data.* Nature, 2024.
- Villalobos et al. *Will we run out of data?* arXiv:2211.04325.
- Alemohammad et al. *Self-consuming generative models go MAD.* arXiv:2307.01850.

**The Synthesizers' reading list**
- Gunasekar et al. *Textbooks are all you need.* arXiv:2306.11644.
- Wang et al. *Self-Instruct.* arXiv:2212.10560.
- Abdin et al. *Phi-4 technical report.* arXiv:2412.08905.
- Hinton et al. *Distilling the knowledge in a neural network.* arXiv:1503.02531.
- Trinh et al. *AlphaGeometry.* Nature, 2024.

**The Accumulators' reading list**
- Gerstgrasser et al. *Is model collapse inevitable?* arXiv:2404.01413.
- Feng et al. *Beyond model collapse: scaling up with synthesized data requires verification.* arXiv:2406.07515.

**The arguments that confuse everyone**
- Dohmatob et al. *Strong model collapse.* arXiv:2410.04840.
- Zelikman et al. *STaR.* arXiv:2203.14465.
- DeepSeek-AI. *DeepSeek-R1.* arXiv:2501.12948.
