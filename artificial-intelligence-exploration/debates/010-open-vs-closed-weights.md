# Debate 010 — Open vs closed weights

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Should the numbers that make a frontier model be handed to everyone, or kept behind an API? Three camps argue it as a question of safety, power and the meaning of "open". Each one has evidence the others can't wave away.
**Category:** AI ecosystem
**Framing as asked:** one of the AI debates worth adding, argued hard on every side, with no editorial verdict

---

## 0. The motion: should a frontier model's weights be published?

::: lanes
title: The three camps
The Publishers | Llama, DeepSeek, Qwen, Mistral, gpt-oss || "Once it's out, everyone can study it, fix it, run it and own it."
The Gatekeepers | GPT, Claude, Gemini behind an API || "A release you can't recall is a decision you can't undo."
The Purists | OSI, OLMo, Pythia, open data || "Weights without the data and the freedom to use them are a free sample, not open source."
caption: The Publishers and the Gatekeepers fight over whether to release. The Purists say both have mislabelled what a release even is.
:::

- **What "weights" means here**
  - The trained numbers of the network: download them and you can run, fine-tune or dissect the model on your own machine
  - Closed means you only get answers through someone else's server, on their terms
- **The rules of this debate**
  - This is a values question as much as a technical one, so every camp gets its strongest real case
  - Every number below is sourced; nothing is invented to tilt the scoreboard
  - No referee at the end

---

## 1. The weapons each camp brings

::: flow
title: The Publishers' weapon
Train the model -> *Publish the weights* :: plus a licence -> Anyone downloads -> Fine-tune, quantise, inspect -> Thousands of variants
:::

::: flow
title: The Gatekeepers' weapon
Train the model -> Keep weights on their servers -> *API with usage policy* :: monitored, revocable -> Users get answers, not the model
:::

::: flow
title: The Purists' weapon
Data :: or detailed data information -> Code -> Weights -> *Licence with no use restrictions* -> Use, study, modify, share
:::

::: timeline
title: How the line moved
Feb 2019 | OpenAI withholds full GPT-2 over misuse fears; releases it in stages, the full 1.5B model in November
Feb 2023 | Meta's first LLaMA goes out under a research licence; the weights leak publicly within about a week
Jul 2023 | Llama 2 ships with a commercial licence; companies above 700 million monthly users must ask Meta for a separate one
Jul 2024 | Llama 3.1 405B, pitched by Meta as the first frontier-level open model; NTIA advises against restricting open weights for now
Oct 2024 | The Open Source Initiative publishes the Open Source AI Definition 1.0; Llama 2 fails it
Jan 2025 | DeepSeek-R1 released under the MIT licence; Nvidia loses about $589 billion in market value in one day
Jul 2025 | Zuckerberg says Meta must be "careful about what we choose to open source"
Aug 2025 | OpenAI releases gpt-oss-120b and gpt-oss-20b under Apache 2.0, its first open-weight language models since GPT-2
May 2026 | Epoch AI: open-weight models trail the closed frontier by about four months
:::

- **Open weights:** you get the model file; the training data and full recipe usually stay private
- **Closed weights:** access through an API; the provider can watch use, change the model and cut anyone off
- **Open source AI (OSI's 1.0 definition, October 2024):** the freedoms to use, study, modify and share, plus the "preferred form to make modifications", which includes detailed information about the training data

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Publishers
claim: Intelligence that only a few companies can hold is a monopoly with a safety slogan.
+ Hugging Face passed **1 million** hosted models in September 2024: a whole ecosystem built on downloadable weights
+ DeepSeek-R1's API launched at **$2.19** per million output tokens against **$60** for OpenAI's o1
+ Your data never leaves your building: hospitals, governments and firms can run the model locally
+ Interpretability research needs the insides: Google DeepMind's Gemma Scope (2024) was built on open Gemma 2 weights
:::

::: argue
side: right
camp: The Gatekeepers
claim: You can patch an API tomorrow. You can never un-publish a file.
+ Kapoor and colleagues (2024), writing in favour of openness, still list "inability to rescind model access" and "inability to monitor or moderate model usage" as defining properties
+ Fine-tuning stripped the refusals out of Llama 2-Chat 70B for **under $200** on one GPU (Lermen, 2023)
+ Refusal in 13 open chat models up to 72B sits in **one direction** of activation space; delete it and the safety training is gone (Arditi, 2024)
+ An API provider can see abuse: OpenAI reported shutting down accounts of five state-affiliated groups in February 2024
:::

::: argue
side: left
camp: The Purists
claim: Both of you are arguing about a free download and calling it open source.
+ OSI's validation passed OLMo, Pythia, CrystalCoder and T5, and failed Llama 2, Phi-2, Mixtral and Grok
+ Llama's licence bars very large companies and some uses; open source licences can't discriminate by user or purpose
+ Without the data you can't audit what the model learned, reproduce it, or fix it at the source
+ Widder, Whittaker and West (Nature, 2024): "open" AI still leaves compute, data and labour in a few hands
:::

::: bars
title: The price gap the Publishers point at
caption: List prices per million output tokens at launch. DeepSeek-R1 (January 2025, open weights) and OpenAI o1 (December 2024, closed).
OpenAI o1 | 60 | $60.00
*DeepSeek-R1 | 2.19 | $2.19
:::

::: spectrum
title: Openness is a dial, not a switch
ends: Fully closed | Fully open
API only, no weights | 6
Weights, restrictive licence | 40
Weights, MIT or Apache licence | 62
Weights, code, data information | 84
Everything incl. training data | 96
caption: Solaiman (2023) called this the gradient of release. The Publishers live in the middle. The Purists only count the right end.
:::

---

## 3. Round 2: the attacks

::: round
The Gatekeepers attack the Publishers
:::

::: argue
side: right
camp: The Gatekeepers
target: The Publishers
claim: Your safety training is a sticker, and anyone can peel it off.
+ Lermen (2023): LoRA fine-tuning pushed Llama 2-Chat 70B's refusal rate down to about **1%**, with general ability intact
+ Arditi (2024): no training needed at all; subtract one direction and the model complies
+ Reuters (November 2024): researchers linked to China's military built ChatBIT on Llama 2 13B, despite a licence that bans military use
+ Meta said the use was unauthorised, and also that open release limits how far it can enforce its terms
:::

::: versus
title: What happens after release
@ Open weights
- Can't be recalled once copied
- Safeguards removable for under $200
- Licence terms unenforceable in practice
- No view of who uses it for what
@ Closed API
+ Model can be patched or withdrawn
+ Usage can be monitored
+ Accounts can be banned
+ Safeguards stay on the server
:::

::: round
The Publishers attack the Gatekeepers
:::

::: argue
side: left
camp: The Publishers
target: The Gatekeepers
claim: Prove the marginal risk. You keep pointing at harms the internet already offers.
+ Kapoor and colleagues (2024): judge the risk open weights **add** over existing tools; for cyber and bio misuse they found the evidence too thin to show it
+ NTIA (July 2024), after public comment, told the US government to monitor and "refrain from restricting" open weights for current systems
+ A closed model is one point of failure: one lab's policy, one lab's outage, one lab's mistake
+ Your monitoring argument doubles as a surveillance argument: every prompt is visible to the vendor
:::

::: round
The Purists attack the Publishers
:::

::: argue
side: left
camp: The Purists
target: The Publishers
claim: "Open" is your marketing word, and regulators are buying it.
+ Liesenfeld and Dingemanse (FAccT 2024) rated 45 models that call themselves open and found widespread "open-washing", with big firms among the least open
+ The EU AI Act gives lighter duties to free and open-source models, so the label is worth money
+ A licence that can ban a competitor, or a use, is permission that can be withdrawn by the next version
:::

::: round
The Gatekeepers attack the Purists
:::

::: argue
side: right
camp: The Gatekeepers
target: The Purists
claim: Your definition makes the dangerous part more open, not less.
+ Publishing the data and the full recipe hands over everything needed to rebuild the model without any safeguards at all
+ OSI's own list of passing systems is small research models; none is near the frontier
+ A definition no frontier lab meets doesn't change what frontier labs do
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Publishers
claim: Tamper-resistance is a research problem, and research needs the weights.
+ Tamirisa and colleagues (ICLR 2025) built safeguards that held through hundreds of steps of adversarial fine-tuning
+ Most uses of open models are ordinary: coding, translation, private documents, research
+ The gap is closing anyway, so withholding buys months, not safety
:::

::: bars
title: The Publishers' answer: the lead is shrinking
caption: Epoch AI. November 2024 report: open models lagged by about one year on benchmarks (weighted estimate 14 months, range 5 to 22). May 2026: about four months, or 8 points on the Epoch Capabilities Index, since January 2026. Different methods, same direction.
Lag, November 2024 report | 14 | about 14 months
*Lag, May 2026 data insight | 4 | about 4 months
:::

::: argue
side: right
camp: The Gatekeepers
claim: Four months is exactly the window that matters.
+ Four months is enough time for a lab to test a new capability, find what it enables, and fix it before anyone else has it
+ The 8-point gap equals the distance between GPT-5 and GPT-5.5 on Epoch's index: one full generation
+ The marginal-risk test only works while the evidence is thin; release is a bet that it stays thin
:::

::: stats
title: The Gatekeepers' numbers
< $0.20 | to fine-tune away GPT-3.5 Turbo's guardrails with 10 examples (Qi, 2023)
< $200 | to drop Llama 2-Chat 70B's refusals to about 1% (Lermen, 2023)
1 | direction in activation space that carries refusal (Arditi, 2024)
:::

::: argue
side: left
camp: The Purists
claim: Rebuilding without safeguards needs your compute too. Openness lets the rest of us check your claims.
+ A training set you can read is a training set you can audit for copyrighted, private or poisoned material
+ OLMo and Pythia exist so that science about language models can be replicated, which closed models make impossible
+ The safety claims of every camp in this debate are unverifiable without the data
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between open and closed safety
claim: The most famous fine-tuning attack was on a closed model.
+ Qi and colleagues (2023) broke GPT-3.5 Turbo's guardrails through **OpenAI's own fine-tuning API**, for under $0.20
+ They also found that fine-tuning on harmless, ordinary data weakened safety, to a lesser degree
+ So the danger the Gatekeepers name comes from letting people change a model, which closed providers also sell
:::

::: argue
side: mid
camp: The blur between the camps themselves
claim: The two loudest camps keep swapping members.
+ OpenAI, the lab that withheld GPT-2, released gpt-oss under Apache 2.0 in August 2025
+ Meta, the flagship Publisher, wrote in July 2025 that it must be careful about what it open sources
+ DeepSeek shipped the most permissive licence of all (MIT) from a lab working under US chip export controls
:::

::: argue
side: mid
camp: The blur in the evidence
claim: Maybe "open" isn't the variable at all.
+ Epoch's 2024 report found the performance gap was "explained just as well by a later publication date as by open weights"
+ If newer simply beats older, both camps are arguing about timing and calling it principle
:::

::: lanes
title: Where the lines blurred
Open ↔ closed safety | fine-tuning APIs || A closed model you can fine-tune shares the open model's weak spot.
Publishers ↔ Gatekeepers | gpt-oss, Meta's caution || Labs now pick per model, not per philosophy.
Open ↔ open source | OSAID 1.0 || Almost nothing called open meets the definition.
:::

> Tangent: Meta's first LLaMA was released in February 2023 only to approved researchers. Within about a week the full weights were on a public torrent, which made it the first frontier-scale open model by accident.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Publishers | The Gatekeepers | The Purists
Cheap to use and adapt | 3! | 1 | 3
Private, local deployment | 3! | 0 ~ unless on-premises deal | 3
Stop a misuse after release | 0 | 3! | 0
Monitor who uses it | 0 | 3! | 0
Keep a capability lead for testing | 1 | 3! | 0
Independent safety research | 2 ~ weights only | 1 ~ access by invitation | 3!
Reproduce and audit training | 0 | 0 | 3!
Freedom from vendor lock-in | 2 ~ licence can change | 0 | 3!
Competition and many builders | 3! | 1 | 2
caption: Filled dots: how well the camp's position serves the need. Green: the camp that wins the row. No camp wins every row.
:::

::: decide
title: The questions each camp would ask you first
Can the model meaningfully help someone cause mass harm beyond what's already available?
- Yes, with evidence -> The Gatekeepers' case is strongest
- No, or unknown -> Do you need to run, inspect or adapt it yourself?
  - Yes, and audit how it was trained -> The Purists' case
  - Yes, the weights are enough -> The Publishers' case
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If fine-tuning APIs leak safety too, is the real line "can users change it" rather than "can users download it"?**
  - Then the Gatekeepers would also have to stop selling fine-tuning
- **If the lag is four months and shrinking, does closing a model buy anything?**
  - Or is four months the whole point, as the Gatekeepers say?
- **Who carries the burden of proof on marginal risk?**
  - The Publishers say show the added harm; the Gatekeepers say show it's safe before it's irreversible
- **If almost no model meets the open source definition, is the definition wrong or the models?**
  - And does the label matter if the weights are usable either way?
- **Is a licence clause you can't enforce a safeguard or a fig leaf?**
  - ChatBIT broke the Llama licence, and nothing technical stopped it

---

## 8. Open forks — your call

**F1. Which camp would you join for your own work?** Most student and open-source projects can only exist because the Publishers do.

**F2. Should the safety-removal literature get its own debate?** Fine-tuning attacks, refusal directions and tamper-resistance could fill one.

**F3. Do we run an experiment?** Take a small open chat model, measure its refusals, apply a refusal-direction removal, measure again.

**F4. How much policy?** The EU AI Act, US export controls and NTIA's report could each take a section.

**F5. Should China's open models get their own thread?** DeepSeek, Qwen and Kimi changed this debate more than any Western release.

**F6. Track the Epoch gap over time?** A chart that updates with each new Epoch data insight would keep the strongest number live.

**F7. Deliverable shape.** Keep this argued format, or add a short "what each camp would ask a lab" checklist at the end?

---

## Cross-debate notes

Debate 009 is the practical side of this one. The Trainers' camp only exists for most teams because open weights exist: you can't LoRA a model you can't download, and the safety-removal attacks here are fine-tuning, the Trainers' own weapon.

Debate 018 asks whether a big model at 4 bits beats a small one at full precision. That trade only matters to people running open weights on their own hardware, which is the Publishers' main promise.

Debate 013 explains why the open frontier looks the way it does: DeepSeek, Qwen and Kimi's large open models are mixtures of experts, which is part of how they kept training and serving costs low.

---

## Sources (plain text)

Kapoor et al. *On the societal impact of open foundation models.* ICML 2024. arXiv:2403.07918.

Qi et al. *Fine-tuning aligned language models compromises safety, even when users do not intend to!* ICLR 2024. arXiv:2310.03693.

Lermen, Rogers-Smith, Ladish. *LoRA fine-tuning efficiently undoes safety training in Llama 2-Chat 70B.* 2023. arXiv:2310.20624.

Arditi et al. *Refusal in language models is mediated by a single direction.* NeurIPS 2024. arXiv:2406.11717.

Tamirisa et al. *Tamper-resistant safeguards for open-weight LLMs.* ICLR 2025. arXiv:2408.00761.

Solaiman. *The gradient of generative AI release: methods and considerations.* 2023. arXiv:2302.04844.

Liesenfeld, Dingemanse. *Rethinking open source generative AI: open-washing and the EU AI Act.* FAccT 2024.

Widder, Whittaker, West. *Why 'open' AI systems are actually closed, and why this matters.* Nature 635, 2024.

Epoch AI. *How far behind are open models?* 4 November 2024.

Epoch AI (Edwards, Emberson). Data insight on the gap between open and closed models on the Epoch Capabilities Index. 29 May 2026.

NTIA. *Dual-use foundation models with widely available model weights.* Report and fact sheet, 30 July 2024.

Open Source Initiative. *The Open Source AI Definition 1.0.* October 2024; *2024 end-of-year review* (validation results).

DeepSeek. *DeepSeek-R1 release* (MIT licence, API pricing). 20 January 2025. DeepSeek-AI. *DeepSeek-R1.* arXiv:2501.12948.

OpenAI. *Introducing gpt-oss.* 5 August 2025. *Disrupting malicious uses of AI by state-affiliated threat actors.* 14 February 2024.

Meta. *Open source AI is the path forward* (Zuckerberg, 23 July 2024); *Personal superintelligence* (Zuckerberg, 30 July 2025).

Reuters. *Chinese researchers develop AI model for military use on back of Meta's Llama.* 1 November 2024.

Bloomberg. *Nvidia's $589 billion DeepSeek rout is largest in market history.* 27 January 2025.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Publishers' reading list**
- Kapoor et al. *On the societal impact of open foundation models.* arXiv:2403.07918.
- NTIA. *Dual-use foundation models with widely available model weights.* 2024.
- Zuckerberg. *Open source AI is the path forward.* 2024.
- Tamirisa et al. *Tamper-resistant safeguards for open-weight LLMs.* arXiv:2408.00761.
- Lieberum et al. *Gemma Scope.* 2024. arXiv:2408.05147.

**The Gatekeepers' reading list**
- Seger et al. *Open-sourcing highly capable foundation models.* 2023. arXiv:2311.09227.
- Lermen et al. *LoRA fine-tuning efficiently undoes safety training.* arXiv:2310.20624.
- Arditi et al. *Refusal is mediated by a single direction.* arXiv:2406.11717.
- Nevo et al. *Securing AI model weights.* RAND, 2024.

**The Purists' reading list**
- Open Source Initiative. *The Open Source AI Definition 1.0.* 2024.
- Liesenfeld, Dingemanse. *Rethinking open source generative AI.* FAccT 2024.
- Widder, Whittaker, West. *Why 'open' AI systems are actually closed.* Nature, 2024.
- Groeneveld et al. *OLMo: accelerating the science of language models.* 2024. arXiv:2402.00838.
- Biderman et al. *Pythia.* ICML 2023. arXiv:2304.01373.

**The arguments that confuse everyone**
- Qi et al. *Fine-tuning aligned language models compromises safety.* arXiv:2310.03693.
- Solaiman. *The gradient of generative AI release.* arXiv:2302.04844.
- Epoch AI. *How far behind are open models?* 2024, and the 2026 ECI gap data insight.
- OpenAI. *Introducing gpt-oss.* 2025.
