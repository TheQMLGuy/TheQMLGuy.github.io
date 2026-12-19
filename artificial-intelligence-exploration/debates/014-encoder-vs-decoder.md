# Debate 014 — Why did decoder-only beat BERT?

**Status:** open — draft 0.1
**Opened:** 2026-12-19
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** In 2018 BERT read in both directions and crushed the one-directional GPT. Six years later almost every famous model reads in one direction only. Three camps argue over what actually happened, and the loser refuses to stay dead.
**Category:** Architecture
**Framing as asked:** "simple yet makes us go, hmm, that's an interesting comparison", argued, not summarised

---

## 0. The motion: which way should a model read?

::: lanes
title: The three camps
The Readers | encoder-only, BERT, ModernBERT || "See the whole sentence at once. Understanding needs both sides."
The Writers | decoder-only, GPT, Llama || "Predict the next word. Every task is just writing."
The Translators | encoder-decoder, T5, UL2 || "Read with both eyes, then write with one. Why choose?"
caption: The Writers won the headlines. The Readers still run most of the world's search and classification. The Translators won the 2019 comparison and then lost the war.
:::

- **What is at stake**
  - Which architecture to pretrain when you have one budget
  - Whether "bidirectional" was ever the advantage BERT's paper said it was
  - Whether embeddings and search should still use a different model from chat
- **The rules**
  - Each camp argues to win, with real evidence
  - No camp gets to claim results it did not produce

---

## 1. The weapons each camp brings

::: flow
title: The Readers' weapon: masked language modelling
Sentence -> *Hide about 15% of the words* -> Read everything else, left and right -> Guess the hidden words
:::

::: flow
title: The Writers' weapon: next-token prediction
Text so far -> *Look only to the left* -> Predict the next token :: a loss at every position -> Append it and repeat
:::

::: flow
title: The Translators' weapon: span corruption
Input text -> Encoder :: reads both ways -> *Cross-attention* -> Decoder :: writes left to right -> Output text
:::

::: timeline
title: The race, year by year
Jun 2017 | The Transformer is published as an encoder-decoder for translation
Jun 2018 | GPT-1: decoder-only, then fine-tuned per task
Oct 2018 | BERT: encoder-only, GLUE score 80.5, 7.7 points above the best before it
Oct 2019 | T5: encoder-decoder, every task cast as text in and text out
May 2020 | GPT-3: 175B decoder-only, learns tasks from examples in the prompt
Dec 2024 | ModernBERT: an encoder retrained on 2 trillion tokens
Jul 2025 | Ettin: matched encoders and decoders trained the same way
caption: The lead changed hands three times in three years, then stopped changing.
:::

- **Encoder-only (BERT)**
  - 110M (base) and 340M (large) parameters
  - Every token sees every other token; the output is a vector per token, not text
- **Decoder-only (GPT)**
  - A causal mask: each token sees only what came before
  - The same model trains, generates and answers
- **Encoder-decoder (T5)**
  - Up to 11B parameters; masks spans of text and asks the decoder to write them back

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Readers
claim: You can't understand a word until you've seen what comes after it.
+ "The bank of the river": the word that settles "bank" comes after it. A left-to-right model has to guess first.
+ BERT pushed GLUE to **80.5**, a 7.7-point jump over the one-directional GPT (Devlin, 2018)
+ SQuAD v1.1 test F1 of **93.2**, beating the previous best by 1.5 points
+ Encoders still lead classification and retrieval in 2025 (Weller and colleagues, Ettin)
:::

::: argue
side: right
camp: The Writers
claim: Every token is a lesson. BERT throws away 85% of its homework.
+ A decoder gets a training signal at **every** position; masked language modelling scores only the hidden 15%
+ One objective, one model, every task: translation, summarising, coding and chat are all "continue this text"
+ GPT-3 (175B) learned new tasks from a few examples in the prompt, with no fine-tuning at all
+ Generation reuses past work through the KV cache; a bidirectional model must re-read everything when one word is added
:::

::: argue
side: left
camp: The Translators
claim: We ran the controlled experiment. We won it.
+ T5 (Raffel, 2019) compared architectures and objectives head to head; encoder-decoder with a denoising objective came out on top
+ The encoder reads the input with full context, which the Readers want; the decoder writes, which the Writers want
+ Flan-T5 and UL2 showed the design scales to instruction following
:::

::: bars
title: Model size at each landmark
caption: Parameters, in billions. The scale jump is the Writers' strongest exhibit and the Readers' strongest complaint.
BERT-large (2018) | 0.34 | 0.34B
T5-11B (2019) | 11 | 11B
*GPT-3 (2020) | 175 | 175B
:::

::: bars
title: Share of positions in a sentence that give a training signal
caption: BERT scores only the masked 15%. Two very different camps sit at 100%. Hold that thought for Round 4.
BERT masked language modelling | 15 | 15%
*ELECTRA replaced-token detection | 100 | 100% (an encoder)
GPT next-token prediction | 100 | 100%
:::

---

## 3. Round 2: the attacks

::: round
The Writers attack the Readers
:::

::: argue
side: right
camp: The Writers
target: The Readers
claim: An encoder can't talk. A model that can't talk can't be a product.
+ BERT outputs vectors; to answer a question in words you bolt on another model
+ Each new task needs its own fine-tuned head and labelled data
+ In-context learning, the ability that made GPT-3 famous, came from decoder-only training at scale
:::

::: versus
title: What you get from one pretraining run
@ Encoder-only
- No text generation
- A fine-tune per task
- No prompting from examples
+ Small and cheap to serve
@ Decoder-only
+ Generates any text
+ One model, all tasks
+ Learns tasks from the prompt
- Expensive to serve at scale
:::

::: round
The Readers attack the Writers
:::

::: argue
side: left
camp: The Readers
target: The Writers
claim: You need 500 times the parameters to do what we do on a laptop.
+ Ettin (Weller, 2025): with the same data and recipe, a **400M** encoder beat a **1B** decoder on MNLI
+ The GPT-3 paper itself listed the lack of bidirectional context as a limitation, with weak results on tasks that compare two passages
+ ModernBERT: state of the art on classification and on single- and multi-vector retrieval, built to run on common GPUs
:::

::: bars
title: The Readers' exhibit: same recipe, different reader
caption: Ettin suite (Weller and colleagues, 2025). Parameters needed on natural language inference (MNLI) when the encoder already wins.
*Encoder that wins | 0.4 | 400M
Decoder it beats | 1.0 | 1B
:::

::: round
The Translators attack both
:::

::: argue
side: mid
camp: The Translators
target: The Readers and the Writers
claim: Each of you threw away half a Transformer.
+ The original 2017 Transformer had both halves, for a reason: input and output are different jobs
+ Readers can't write; Writers read the prompt with a causal mask they never needed
+ Wang and colleagues (2022): the best overall zero-shot results came from a non-causal model trained with masked modelling and then multitask fine-tuned
:::

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Writers
claim: Your best result needs fine-tuning. Ours works out of the box.
+ The same Wang and colleagues (2022) study: after pretraining alone, the **causal decoder** generalised best to unseen tasks
+ They trained models over 5B parameters on more than 170B tokens to test it
+ And they found a causal decoder can be adapted into a non-causal one cheaply afterwards. So start as a Writer.
:::

::: stats
title: The study both camps quote (Wang and colleagues, 2022)
5B+ | parameters per model in the comparison
170B+ | training tokens per model
1st | causal decoder, zero-shot right after pretraining
1st | non-causal model after multitask fine-tuning
:::

::: argue
side: left
camp: The Readers
claim: The 15% complaint was fixed in 2020, and it was fixed by an encoder.
+ ELECTRA (Clark, 2020) swaps some tokens for plausible fakes and asks which ones were swapped: a loss at every position
+ It beat BERT at the same size, data and compute, and its small model beat GPT with far less compute
+ So "every token is a lesson" is not a decoder property. It's a choice of objective.
:::

::: argue
side: right
camp: The Writers
claim: Fine. Then explain the leaderboard.
+ NV-Embed, a decoder-only LLM turned into an embedding model, ranked first on the MTEB leaderboard across 56 tasks in May 2024 and again in August 2024
+ LLM2Vec (2024) turns any decoder into a text encoder by switching on bidirectional attention and briefly training it
+ The Readers' last stronghold is being taken by Writers wearing a Reader's mask
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur between camps
claim: The best encoders are now built by decoders, and the best decoders are fixed by turning on bidirectional attention.
+ NV-Embed and LLM2Vec start as decoders and end as encoders
+ Wang and colleagues showed the conversion also works the other way
+ If the mask can be flipped after training, was the architecture ever the thing that mattered?
:::

::: argue
side: mid
camp: The blur between objective and architecture
claim: Maybe decoder-only didn't win. Next-token prediction did, plus money.
+ ELECTRA proved an encoder can learn from every token
+ Ettin proved that with the same data, each design still wins its own tasks
+ No encoder-only model was ever trained anywhere near GPT-3's 175B, so nobody knows what one would have done
:::

::: argue
side: mid
camp: The blur between "won" and "used"
claim: By count of daily queries served, BERT-style models may still be winning.
+ Search, ranking, spam and moderation pipelines run small encoders because they are cheap per query
+ ModernBERT (December 2024) was released with an 8,192-token context and a focus on retrieval
+ The headlines measure what people chat with. The bills measure what runs.
:::

::: lanes
title: Where the lines blurred
Decoder to encoder | NV-Embed, LLM2Vec || Decoders top the embedding leaderboard after flipping their mask.
Encoder to every token | ELECTRA || The training-signal argument stopped being a decoder advantage in 2020.
Same recipe | Ettin || Hold everything fixed and the old split returns: encoders read, decoders write.
:::

> Tangent: the very first Transformer, in "Attention is all you need" (2017), was an encoder-decoder built for machine translation. Both of today's dominant designs are halves of it.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Readers | The Writers | The Translators
Classification on a small budget | 3! | 1 | 2
Embeddings and search | 3! ~ cheap | 3 ~ NV-Embed | 1
Open-ended generation and chat | 0 | 3! | 2
Zero-shot right after pretraining | 0 | 3! | 2
Best after multitask fine-tuning | 1 | 2 | 3! ~ Wang 2022
Input and output of different kinds | 1 | 2 | 3! ~ translation
Learns from every token | 2 ~ with ELECTRA | 3! | 2
Cost per query | 3! | 1 | 2
caption: Filled dots: how well the camp's design fits the need. Green: the camp that wins that row.
:::

::: decide
title: What a practitioner actually picks
Does the system need to write text?
- No, it labels or ranks -> An encoder like ModernBERT
- No, it needs embeddings for search -> A small encoder, or a decoder-based embedder if quality beats cost
- Yes, from a fixed input to an output -> Encoder-decoder still makes sense
- Yes, open-ended -> Decoder-only
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If ELECTRA learns from every token, what was left of the Writers' efficiency argument?**
  - Only generation itself, which may have been the whole point
- **If decoders win the embedding leaderboard by becoming bidirectional, did the Readers lose or win?**
  - The weights came from a Writer; the attention pattern came from a Reader
- **If Ettin shows each design wins its own tasks at equal scale, why did the field stop training big encoders?**
  - Because nobody sells a classifier as a chatbot, or because encoders truly stop improving?
- **Did decoder-only beat BERT, or did in-context learning beat fine-tuning?**
  - Those are two different debates wearing one costume
- **If the Translators won the 2019 controlled comparison, why did they lose the market?**
  - One model that does everything may simply be cheaper to build, ship and scale

---

## 8. Open forks — your call

**F1. Which camp would you train first for your own projects?** A small encoder is the only one you can pretrain on a student budget.

**F2. Do we run the experiment?** Fine-tune a ModernBERT and a similar-size decoder on the same classification set and compare accuracy and cost.

**F3. Should embeddings get their own debate?** Debate 007 started it; decoder-based embedders change the picture.

**F4. How deep on the attention mask?** Causal, bidirectional and prefix masks deserve a picture of their own.

**F5. Is the KV cache argument decisive?** Debate 004 says generation cost is mostly memory, which only decoders can cache this way.

**F6. Does T5's comeback deserve a section?** Encoder-decoders still power many translation and speech systems.

**F7. Deliverable shape.** Keep it argued, or add a hands-on notebook with masks drawn as matrices?

---

## Cross-debate notes

Debate 004 is the Writers' serving argument: the KV cache only works because a causal model never needs to revisit earlier tokens.

Debate 007 is the Readers' home turf. Contextual embeddings came from BERT, and the newest contextual embeddings come from decoders with their mask flipped.

Debate 015 replays this fight one level up. Diffusion language models read the whole sequence bidirectionally, like BERT, and generate in parallel, which is the Readers' revenge on the Writers.

---

## Sources (plain text)

Vaswani et al. *Attention is all you need.* NeurIPS 2017. arXiv:1706.03762.

Radford et al. *Improving language understanding by generative pre-training (GPT-1).* OpenAI, June 2018.

Devlin et al. *BERT: pre-training of deep bidirectional transformers for language understanding.* NAACL 2019. arXiv:1810.04805.

Raffel et al. *Exploring the limits of transfer learning with a unified text-to-text transformer (T5).* JMLR 2020. arXiv:1910.10683.

Brown et al. *Language models are few-shot learners (GPT-3).* NeurIPS 2020. arXiv:2005.14165.

Clark et al. *ELECTRA: pre-training text encoders as discriminators rather than generators.* ICLR 2020. arXiv:2003.10555.

Wang et al. *What language model architecture and pretraining objective work best for zero-shot generalization?* ICML 2022. arXiv:2204.05832.

Tay et al. *UL2: unifying language learning paradigms.* 2022. arXiv:2205.05131.

BehnamGhader et al. *LLM2Vec: large language models are secretly powerful text encoders.* 2024. arXiv:2404.05961.

Lee et al. *NV-Embed: improved techniques for training LLMs as generalist embedding models.* 2024. arXiv:2405.17428.

Warner et al. *Smarter, better, faster, longer: a modern bidirectional encoder (ModernBERT).* 2024. arXiv:2412.13663.

Weller et al. *Seq vs Seq: an open suite of paired encoders and decoders (Ettin).* 2025. arXiv:2507.11412.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Readers' reading list**
- Devlin et al. *BERT.* arXiv:1810.04805.
- Clark et al. *ELECTRA.* arXiv:2003.10555.
- Warner et al. *ModernBERT.* arXiv:2412.13663.

**The Writers' reading list**
- Radford et al. *GPT-1.* OpenAI, 2018.
- Brown et al. *GPT-3.* arXiv:2005.14165.
- Lee et al. *NV-Embed.* arXiv:2405.17428.

**The Translators' reading list**
- Vaswani et al. *Attention is all you need.* arXiv:1706.03762.
- Raffel et al. *T5.* arXiv:1910.10683.
- Tay et al. *UL2.* arXiv:2205.05131.

**The arguments that confuse everyone**
- Wang et al. *What language model architecture and pretraining objective work best?* arXiv:2204.05832.
- BehnamGhader et al. *LLM2Vec.* arXiv:2404.05961.
- Weller et al. *Ettin.* arXiv:2507.11412.
