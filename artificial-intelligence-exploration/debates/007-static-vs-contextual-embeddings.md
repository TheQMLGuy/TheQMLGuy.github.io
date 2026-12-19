# Debate 007 — Static vs contextual embeddings

**Status:** open — draft 0.2
**Opened:** 2026-10-28
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** Should "bank" get one vector, or a new one in every sentence? Everyone thinks contextual won in 2018. Four camps argue it didn't win the way you think, and one of them says nobody wanted word vectors at all.
**Category:** Representation learning
**Framing as asked:** "static vs contextual embedding", argued, not summarised

---

## 0. The motion: one vector per word, or one per occurrence?

::: lanes
title: The four camps
The Lookup Tables | word2vec, GloVe, FastText || "One word, one row. Fast, stable, and you can inspect the whole space."
The Contextualists | ELMo, BERT || "A word is a different word in every sentence. Compute it fresh."
The Skeptics | anisotropy, static reductions, rogue dimensions || "Look inside: much of your contextual vector is a static one in disguise."
The Sentence Embedders | SBERT, SimCSE, MTEB || "Nobody wanted word vectors. They wanted one vector per meaning."
caption: The question named two camps. The third audits the winner. The fourth changed what the question was for.
:::

- **Three questions are hiding in one**
  - **The unit:** a row per word type, or a vector per token occurrence
  - **The mechanism:** a lookup, or a function of the whole sequence (you can build either from an LSTM or a transformer)
  - **The frozenness:** word2vec, GloVe and BERT are all pretrained and then frozen or fine-tuned, so "static" doesn't mean "never trained again"
- **The rules of this debate**
  - Each camp argues to win, with real numbers
  - The shared ancestor is the distributional hypothesis: a word is known by the company it keeps (Harris 1954, Firth 1957)
  - No referee at the end

---

## 1. The weapons each camp brings

::: flow
title: The Lookup Tables' weapon
Huge corpus -> Count or predict neighbours :: skip-gram, CBOW, co-occurrence matrix -> *One row per word* -> Lookup at use time :: no computation
:::

::: flow
title: The Contextualists' weapon
Whole sentence -> Deep encoder :: biLSTM in ELMo, transformer in BERT -> *A vector for every token* -> Different vector for "bank" each time
:::

::: flow
title: The Skeptics' weapon
Contextual vectors -> Average over many contexts :: or take the top principal component -> *A static table* -> Compare it with the original
:::

::: flow
title: The Sentence Embedders' weapon
Pairs of sentences -> Shared encoder -> Pool to one vector -> *Contrastive loss* :: pull matches close, push others apart -> Nearest-neighbour search
:::

::: timeline
title: Twelve years of the argument
2013 | word2vec: skip-gram and CBOW with negative sampling; king minus man plus woman lands near queen
2014 | GloVe fits global co-occurrence counts; Levy and Goldberg show word2vec is implicitly factorising a co-occurrence matrix too
2016 | FastText builds words from character n-grams, so misspellings and unseen words get vectors
2018 | ELMo: a bidirectional LSTM language model gives each token its own vector
2018 | BERT: a transformer trained on masked words; contextual vectors become the default input to everything
2019 | Ethayarajh measures how contextual those vectors really are; SBERT makes sentence vectors fast
2020 | Bommasani and colleagues pool BERT back into a static table
2021 | SimCSE: contrastive training; rogue dimensions found dominating similarity scores
2022 | MTEB: 8 task types, 58 datasets, 112 languages, and no single winner
2025 | Sentence Transformers trains static embedding models that run up to 400 times faster on CPU
:::

- **word2vec's Google News vectors:** 3 million words and phrases, 300 dimensions, trained on about 100 billion words
- **BERT:** BERT-base has 110 million parameters, BERT-large 340 million; trained on BooksCorpus and English Wikipedia, about 3.3 billion words
- **The cost difference:** a static vector is a memory read; a contextual vector needs a forward pass through the whole encoder

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Lookup Tables
claim: A word's meaning is a fact about the language, not about one sentence. Store it once.
+ One table, a few hundred megabytes at most, no forward pass, no GPU
+ One fixed space you can project, rotate, align to another language and inspect
+ FastText's character n-grams give a sensible vector to words never seen in training
+ The jobs most people actually run (search, clustering, deduplication) work at the word or document level, not the occurrence level
:::

::: argue
side: right
camp: The Contextualists
claim: A single vector for "bank" is an average of a river and a building. It describes neither.
+ A static row is a frequency-weighted blend of every sense the word has
+ ELMo (2018) improved the state of the art on six hard tasks just by swapping in contextual vectors
+ BERT (2018) pushed the GLUE score to 80.5, a 7.7-point absolute jump, and SQuAD v1.1 F1 to 93.2
+ Tenney and colleagues (2019): BERT's layers rediscover the classical pipeline, tagging low, parsing in the middle, meaning higher up
:::

::: argue
side: left
camp: The Skeptics
claim: Contextual by construction doesn't mean contextual in content.
+ Upper-layer vectors crowd into a narrow cone: in GPT-2's last layer, any two words have an almost perfect average cosine similarity (Ethayarajh, 2019)
+ Average BERT's vectors over many sentences and the static table you get beats word2vec and GloVe (Bommasani, 2020)
+ Often just **1 to 3** rogue dimensions dominate the similarity scores (Timkey and van Schijndel, 2021)
:::

::: argue
side: right
camp: The Sentence Embedders
claim: You were all solving the wrong problem. Search compares meanings, not words.
+ Finding the most similar pair in 10,000 sentences with BERT as a cross-encoder: about 50 million inference passes, about **65 hours**
+ With SBERT's sentence vectors: about **5 seconds** (Reimers and Gurevych, 2019)
+ Every vector database, RAG system and semantic search box runs on this camp's output
:::

::: bars
title: The Contextualists' proof: the Word-in-Context test
caption: WiC (Pilehvar and Camacho-Collados, 2019): do two sentences use a word in the same sense? Accuracy. A static vector is identical in both sentences, so on its own it has nothing to compare.
Random baseline | 50 | 50.0%
ELMo, word-level | 57.7 | 57.7%
Sentence bag-of-words | 58.7 | 58.7%
BERT-large, word-level | 65.5 | 65.5%
*BERT-large, sentence-level | 69.6 | 69.6%
Human upper bound | 80 | 80.0%
:::

---

## 3. Round 2: the attacks

::: round
The Contextualists attack the Lookup Tables
:::

::: argue
side: right
camp: The Contextualists
target: The Lookup Tables
claim: Your table can't even tell a noun from a verb.
+ "Run" the noun and "run" the verb share one row
+ On a sense task, two occurrences of a word are identical by definition, so a static model can't separate them in principle
+ A contextual encoder also swallowed the tagger, parser and chunker that used to sit on top of your vectors
:::

::: versus
title: One vector or many, for "bank"
@ Static row
- Same vector by the river and in the city
- Blend weighted by how often each sense appears
- Noun and verb merged
+ Free to look up
@ Contextual vector
+ Different vector per sentence
+ Sense recoverable from neighbours
+ Layers specialise: syntax low, meaning high
- Needs the whole encoder to run
:::

::: round
The Skeptics attack the Contextualists
:::

::: argue
side: left
camp: The Skeptics
target: The Contextualists
claim: Your famous vectors are a static table plus a few loud dimensions.
+ Bommasani (2020): mean-pool BERT over many contexts and the static result substantially outperforms word2vec and GloVe, so the per-word part carries much of the value
+ Ethayarajh (2019): static vectors built from the first principal component of BERT's lower layers beat GloVe and FastText on most word benchmarks
+ Timkey (2021): standardise the space and the rogue dimensions stop dictating which words look similar
:::

::: round
The Lookup Tables attack the Contextualists
:::

::: argue
side: left
camp: The Lookup Tables
target: The Contextualists
claim: Average your vectors and you lose to ours.
+ SBERT's own benchmark: averaged GloVe beat averaged BERT on sentence similarity, and the BERT [CLS] vector came last
:::

::: bars
title: Sentence similarity without any task training
caption: Reimers and Gurevych (2019), Table 1. Average Spearman correlation times 100 across seven similarity benchmarks.
BERT [CLS] vector | 29.19 | 29.2
Averaged BERT vectors | 54.81 | 54.8
*Averaged GloVe vectors | 61.32 | 61.3
:::

::: round
The Sentence Embedders attack everyone
:::

::: argue
side: right
camp: The Sentence Embedders
target: All three other camps
claim: Word vectors, static or contextual, are a means. You stopped at the means.
+ That GloVe-beats-BERT chart is what happens when you average a word model into a sentence model it was never trained to be
+ Train for the job instead: SBERT-NLI-large scores 76.55 on the same benchmarks
+ MTEB (2022) tested 33 models on 58 datasets and found no method best at every task, so "which embedding" depends on the task
:::

---

## 4. Round 3: rebuttals

::: argue
side: right
camp: The Contextualists
claim: The Skeptics quote the cone and skip the headline number.
+ Ethayarajh's own result: in every layer of ELMo, BERT and GPT-2, **less than 5%** of the variance in a word's contextual vectors is explained by a static vector for that word
+ Upper layers are the most context-specific, not the least: self-similarity of a word across sentences drops as you go up
:::

::: stats
title: The same paper, two camps' favourite numbers
< 5% | of a word's contextual variance explained by one static vector (the Contextualists quote this)
> GloVe | static vectors from BERT's lower layers beat GloVe and FastText on most benchmarks (the Skeptics quote this)
1 to 3 | rogue dimensions that often dominate similarity scores (Timkey, 2021)
:::

::: argue
side: left
camp: The Lookup Tables
claim: We came back, and we came back fast.
+ January 2025: Sentence Transformers released static embedding models, a lookup table and an average, trained with modern contrastive data
:::

::: bars
title: The Lookup Tables' answer: speed you can't argue with
caption: Hugging Face, 15 January 2025. static-retrieval-mrl-en-v1 against the transformer all-mpnet-base-v2. Speed is how many times faster.
Retrieval quality kept (NanoBEIR) | 87.4 | 87.4%
Speed-up on GPU | 24 | about 24×
*Speed-up on CPU | 397 | about 397×
:::

::: argue
side: right
camp: The Sentence Embedders
claim: Contrastive training didn't just make vectors useful. It fixed the Skeptics' geometry.
+ SimCSE (2021) on BERT-base: 76.3 average on similarity unsupervised, 81.6 supervised
+ The contrastive loss spreads embeddings more uniformly, undoing the narrow cone the Skeptics found
:::

::: bars
title: From averaging to training for the job
caption: Average similarity score on the standard benchmarks (higher is better). SBERT figures from Reimers and Gurevych (2019); SimCSE from Gao and colleagues (2021). Benchmarks overlap but are not identical.
Averaged BERT | 54.81 | 54.8
SBERT-NLI-base | 74.89 | 74.9
SimCSE, unsupervised | 76.3 | 76.3
*SimCSE, supervised | 81.6 | 81.6
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The blur in the evidence
claim: The most-cited paper in this debate is ammunition for both sides.
+ Ethayarajh (2019) shows static vectors explain under 5% of contextual variance: contextual wins
+ The same paper shows static vectors distilled from BERT beat GloVe: static wins, as long as BERT taught it
+ Is contextual training the real gift, with contextual use optional?
:::

::: argue
side: mid
camp: The blur in the architecture
claim: The fastest modern sentence embedder is a lookup table.
+ Sentence Transformers' 2025 static models have no attention and no layers to run: a row per token, then an average
+ They were trained with the Sentence Embedders' contrastive recipe on modern data, and keep at least 85% of transformer quality
+ So is that a win for the Lookup Tables, or for the Sentence Embedders' training?
:::

::: argue
side: mid
camp: The blur in the test built to need context
claim: On the Word-in-Context test, a bag of words beat a contextual model.
+ ELMo's word-level vectors scored 57.7%; a context-free sentence bag-of-words scored 58.7%
+ Only BERT pulled clearly ahead, and still sat 10 points below humans
+ Being contextual by design was not enough to use context well
:::

::: lanes
title: Where the lines blurred
Static ↔ contextual | pooled BERT tables || The best static vectors are distilled from contextual models.
Word ↔ sentence | averaging, contrastive training || The unit that matters became the sentence, not the word.
Architecture ↔ training | 2025 static models || A lookup table trained the modern way is good enough for much of search.
:::

> Tangent: the famous "king minus man plus woman equals queen" result relies on a rule that the answer can't be one of the input words. Nissim and colleagues (2020) showed that without that rule the top answer is usually an input word, and for this query it is "king" itself.

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | The Lookup Tables | The Contextualists | The Skeptics | The Sentence Embedders
Runs fast on a CPU at scale | 3! | 0 | 1 | 2 ~ static variants
Telling word senses apart | 0 | 3! | 2 | 2
Token-level tasks (tagging, QA spans) | 1 | 3! | 2 | 1
Semantic search and RAG | 1 | 1 ~ too slow as cross-encoder | 1 | 3!
Clustering documents | 2 | 1 | 1 | 3!
One space you can inspect and align | 3! | 0 | 2 | 1
Trusting what a cosine score means | 2 | 0 ~ anisotropic | 3! ~ standardise first | 2
Unseen and misspelled words | 3! ~ FastText | 2 ~ subword tokens | 1 | 2
caption: Filled dots: how well the camp's approach serves the need. Green: the camp that wins the row. No camp wins every row.
:::

::: decide
title: What each camp would ask you first
Is the unit of your task a word occurrence, or a whole text?
- A word occurrence -> Does its sense change with context?
  - Yes -> The Contextualists
  - No -> The Lookup Tables
- A whole text -> Is search speed on cheap hardware the constraint?
  - Yes -> A static model trained the Sentence Embedders' way
  - No -> The Sentence Embedders, transformer version
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If pooled BERT makes a better static table than word2vec, did static lose or just get a better teacher?**
  - The distributional hypothesis survived; only the estimator changed
- **If under 5% of contextual variance is static, why does a static distillation work so well?**
  - Maybe most of the variance is detail that word-level benchmarks never ask about
- **If the cone and the rogue dimensions are fixable by standardising, were they ever a real objection?**
  - Or only an objection to using raw cosine on raw vectors?
- **If a 2025 lookup table keeps 87% of a transformer's retrieval quality at 397 times the CPU speed, when is the other 13% worth it?**
  - The answer depends on what a wrong search result costs you
- **If ELMo lost to a bag of words on a context test, what does "contextual" actually guarantee?**
  - Only that context is available, not that it is used

---

## 8. Open forks — your call

**F1. Is the chapter a history, a technical comparison, or a decision guide?** This draft argues it; the decision tree in section 6 is the seed of a guide.

**F2. How much mathematics?** Keep skip-gram, the GloVe loss and contrastive loss as sketches, or develop negative sampling and the alignment and uniformity analysis properly?

**F3. Do we run an experiment?** A small word2vec, a contextual encoder on the same data, then a Bommasani-style pooled table from the encoder, all scored on one word-similarity set.

**F4. Should the sentence-embedding camp get its own debate?** Contrastive training, MTEB and Matryoshka embeddings are where this argument is commercially live.

**F5. How much of the anisotropy literature?** It is the Skeptics' best evidence and it is technical enough to double the chapter.

**F6. Does the 2025 static comeback count as static?** Round 4 left it open on purpose.

**F7. Deliverable shape.** Same argued format as Debate 009?

---

## Cross-debate notes

Debate 004 is the bill for this one. A contextual vector is a function of the whole sequence, so the sequence has to be re-read, and the KV cache exists because of that. A static table needs no cache at all.

Debate 009 runs on the Sentence Embedders' output. The Retrievers' index is nearest-neighbour search over sentence vectors, and the geometry problems the Skeptics found are part of why keyword search beside vectors still helps.

Debate 014 is the sequel. BERT won this debate for the Contextualists, and then decoder-only models took the crown from BERT itself.

---

## Sources (plain text)

Mikolov, Chen, Corrado, Dean. *Efficient estimation of word representations in vector space.* 2013. arXiv:1301.3781.

Mikolov, Sutskever, Chen, Corrado, Dean. *Distributed representations of words and phrases and their compositionality.* NIPS 2013. arXiv:1310.4546.

Pennington, Socher, Manning. *GloVe: global vectors for word representation.* EMNLP 2014.

Levy, Goldberg. *Neural word embedding as implicit matrix factorization.* NIPS 2014.

Bojanowski, Grave, Joulin, Mikolov. *Enriching word vectors with subword information.* 2016. arXiv:1607.04606.

Peters et al. *Deep contextualized word representations.* NAACL 2018. arXiv:1802.05365.

Devlin, Chang, Lee, Toutanova. *BERT: pre-training of deep bidirectional transformers for language understanding.* NAACL 2019. arXiv:1810.04805.

Tenney, Das, Pavlick. *BERT rediscovers the classical NLP pipeline.* ACL 2019. arXiv:1905.05950.

Pilehvar, Camacho-Collados. *WiC: the word-in-context dataset for evaluating context-sensitive meaning representations.* NAACL 2019. arXiv:1808.09121.

Ethayarajh. *How contextual are contextualized word representations?* EMNLP 2019. arXiv:1909.00512.

Bommasani, Davis, Cardie. *Interpreting pretrained contextualized representations via reductions to static embeddings.* ACL 2020.

Timkey, van Schijndel. *All bark and no bite: rogue dimensions in transformer language models obscure representational quality.* EMNLP 2021. arXiv:2109.04404.

Reimers, Gurevych. *Sentence-BERT.* EMNLP 2019. arXiv:1908.10084.

Gao, Yao, Chen. *SimCSE: simple contrastive learning of sentence embeddings.* EMNLP 2021. arXiv:2104.08821.

Muennighoff et al. *MTEB: massive text embedding benchmark.* 2022. arXiv:2210.07316.

Aarsen. *Train 400x faster static embedding models with Sentence Transformers.* Hugging Face blog, 15 January 2025.

Nissim, van Noord, van der Goot. *Fair is better than sensational: man is to doctor as woman is to doctor.* Computational Linguistics, 2020. arXiv:1905.09866.

Harris. *Distributional structure.* Word, 1954.

Firth. *A synopsis of linguistic theory.* 1957.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Lookup Tables' reading list**
- Mikolov et al. *Efficient estimation of word representations.* arXiv:1301.3781.
- Mikolov et al. *Distributed representations of words and phrases.* arXiv:1310.4546.
- Pennington, Socher, Manning. *GloVe.* EMNLP 2014.
- Bojanowski et al. *Enriching word vectors with subword information.* arXiv:1607.04606.
- Levy, Goldberg. *Neural word embedding as implicit matrix factorization.* NIPS 2014.

**The Contextualists' reading list**
- Peters et al. *ELMo.* arXiv:1802.05365.
- Devlin et al. *BERT.* arXiv:1810.04805.
- Radford et al. *Improving language understanding by generative pre-training.* 2018.
- Tenney, Das, Pavlick. *BERT rediscovers the classical NLP pipeline.* arXiv:1905.05950.

**The Skeptics' reading list**
- Ethayarajh. *How contextual are contextualized word representations?* arXiv:1909.00512.
- Bommasani, Davis, Cardie. *Reductions to static embeddings.* ACL 2020.
- Timkey, van Schijndel. *Rogue dimensions.* arXiv:2109.04404.
- Rogers, Kovaleva, Rumshisky. *A primer in BERTology.* TACL 2020. arXiv:2002.12327.

**The Sentence Embedders' reading list**
- Reimers, Gurevych. *Sentence-BERT.* arXiv:1908.10084.
- Gao, Yao, Chen. *SimCSE.* arXiv:2104.08821.
- Muennighoff et al. *MTEB.* arXiv:2210.07316.
- Aarsen. *Static embedding models with Sentence Transformers.* Hugging Face, 2025.

**The arguments that confuse everyone**
- Pilehvar, Camacho-Collados. *WiC.* arXiv:1808.09121.
- Nissim, van Noord, van der Goot. *Fair is better than sensational.* arXiv:1905.09866.
- The `gensim` and `sentence-transformers` libraries, for running both camps side by side.
