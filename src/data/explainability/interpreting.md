You meet a friend's family for the first time. Within an hour, habits that had puzzled you for years make sense: the way your friend laughs, the dish they always order, the word they always say a little wrong. Nothing about your friend changed in that hour. You saw where they came from.

A machine learning model has a family too: the dataset it was trained on. Yet the usual order runs like this. A model is trained on a dataset, the dataset is put away, and afterwards people open the model up and ask what a part of it means. In the language of this gate, that is one case of explaining: the query is "why did the model give this answer?", and the [case study above](#case-study) has already shown that every such query needs its own kind of answer. This section asks whether the order is backwards, and what the training data can explain about a model that the model's insides cannot.

## The rock, as a model

Picture the smallest model possible: a learner that has to say whether something is a rock. It is born on five things.

| Thing | Hard? | Dry? | Made of a mineral? | Told |
|---|---|---|---|---|
| Granite | yes | yes | yes | rock |
| Sandstone | yes | yes | yes | rock |
| Basalt | yes | yes | yes | rock |
| Puddle | no | no | no | not a rock |
| Leaf | no | yes | no | not a rock |

Two learners fit these five perfectly. The first learns a rule from geology: a rock is a natural solid made of one or more minerals. The second learns from looks: a rock is hard and dry. On all five things they give the same answer, so no test drawn from the same five can tell them apart.

Now show both a glacier. Glacier ice is hard, its surface is wet, and ice is a mineral: the [United States Geological Survey](https://www.usgs.gov/faqs/glacier-ice-a-type-rock) calls glacier ice "a mono-mineralic rock", made of one mineral the way limestone is made of calcite. The rule learner says rock. The look learner says not a rock. The disagreement was there from the start, hidden by the five things they were born on.

Then ask why the look learner said not a rock, rather than rock. Remove the puddle and train again: "hard" alone now separates rock from not rock, "dry" is no longer needed, and the glacier becomes a rock. So the puddle is the training example most responsible for that one answer. This is Woodward's what-would-change test from the case study, run on the data instead of on the world: change one example, and see whether the answer changes. Nothing inside the learner showed this. The birth did.

The cost of forgetting the birth is highest where a wrong answer costs most, in medicine, and that is where the clearest previous work comes from.

## What the previous work says

**Andre Esteva and colleagues, on skin cancer.** Their internal thoughts: *f(photo) → {malignant, benign}, trained on 129,450 photos, judged against 21 dermatologists*. In plain words, their network, published in [Nature in 2017](https://pubmed.ncbi.nlm.nih.gov/28117445/), learned from 129,450 clinical photos covering 2,032 diseases and matched the 21 board-certified dermatologists it was tested against on two tasks. First without an analogy: a classifier trained on photos, performing at expert level. Then with one: a new apprentice who, after studying a huge album of cases, calls them as well as the senior doctors do.

**Roxana Narla and the same group, a year later.** Their internal thoughts: *P(ruler | malignant) > P(ruler | benign), so the network can score the ruler*. In plain words, writing in the [Journal of Investigative Dermatology in 2018](https://www.jidonline.org/article/S0022-202X(18)32293-0/fulltext), they reported that "the algorithm appeared more likely to interpret images with rulers as malignant", and that in their dataset "images with rulers were more likely to be malignant". Doctors put a ruler next to a lesion they are worried about. It is like an apprentice who notices that the worrying cases always arrive with a tape measure, and starts fearing the tape measure.

**Julia Winkler and colleagues, on ink.** Their internal thoughts: *specificity: 84.1% unmarked, 45.8% marked, 97.2% cropped*. In plain words, in [JAMA Dermatology in 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6694463) they showed a commercial network 130 lesions three times: as they were, with purple surgical-pen marks drawn beside them, and cropped. The marks raised its mean melanoma score for harmless moles from 0.16 to 0.54. It is like circling a word in red on an exam paper, so that the marker assumes it is wrong.

**Pang Wei Koh and Percy Liang, on influence.** Their internal thoughts: *influence(z, x) ≈ how much the loss on x would change if training point z were up-weighted*. In plain words, their [2017 paper](https://proceedings.mlr.press/v70/koh17a.html) brought back influence functions from robust statistics to "trace a model's prediction through the learning algorithm and back to its training data". It does what the puddle experiment above did, without retraining once per example. It is like finding which beam of a bridge carries the load by calculating it from the drawings, instead of rebuilding the bridge without each beam in turn.

**Roger Grosse and colleagues at Anthropic, on scale.** Their internal thoughts: *EK-FAC approximates the inverse curvature, so influence can be estimated for a model of about 52 billion parameters*. In plain words, their [2023 study](https://arxiv.org/abs/2308.03296) ran influence functions on language models up to about 52 billion parameters. One finding is a warning: influence "decay[s] to near-zero when the order of key phrases is flipped". A model that learned "A is B" from its training text did not draw on that text when asked "B is A". It is like knowing that a friend's phone number ends in 42, and yet, shown a number ending in 42, having no idea whose it is.

**Alexander D'Amour and colleagues, on the many models.** Their internal thoughts: *many predictors, equally good on held-out data from the training domain*. In plain words, their [2020 paper](https://arxiv.org/abs/2011.03395) names this underspecification: "An ML pipeline is underspecified when it can return many predictors" that do equally well on test data from the same place, and they found it in medical imaging, clinical risk prediction and medical genomics. The rule learner and the look learner are two such predictors. It is like several students who all score 90 on the practice paper by different shortcuts, and only part ways on the real exam.

**Yixuan Li, Jason Yosinski and colleagues, on different seeds.** Their internal thoughts: *same data, different random start; shared subspace, different basis*. In plain words, in [Convergent Learning (2015)](https://arxiv.org/abs/1511.07543) they trained several networks and found that "some features are learned reliably in multiple networks, yet other features are not consistently learned". It is like two students from the same class who both learn the syllabus, but each files it in their own notebook in their own order.

**Nelson Elhage, Chris Olah and colleagues, on superposition.** Their internal thoughts: *more features than dimensions*. In plain words, [Toy Models of Superposition (2022)](https://transformer-circuits.pub/2022/toy_model/) says that "superposition simply means that there are more features than dimensions": a network packs many ideas into fewer neurons, so one neuron rarely means one thing. It is like a small flat where the sofa is also the guest bed and the dining chair.

**Trenton Bricken and colleagues, on unpacking.** Their internal thoughts: *512 neurons → 4,096 sparse features*. In plain words, [Towards Monosemanticity (2023)](https://transformer-circuits.pub/2023/monosemantic-features/) took a one-layer transformer with a 512-neuron layer and used a sparse autoencoder to split its activity into thousands of features, one of which fires on text in Arabic script. They read the body, not the birth. It is like tipping out a drawer of tangled cables and laying each one flat, until you can see that one of them is a charger.

## They look at each other

Narla and Winkler found their shortcuts by looking at the photos, not at the neurons: the ruler and the ink were in the training data before they were in the model. Koh and Liang answer them: that kind of search can be done by calculation, one prediction at a time. Grosse shows the calculation still works at 52 billion parameters, and also where it goes blind. D'Amour turns to all of them and says the same data allows many models, so the data alone does not settle which one you got. Li and Yosinski agree: even with the same data, the notebooks differ. Elhage and Bricken add that the notebook is crowded, several ideas to a neuron, and has to be unpacked before it can be read. Then they turn back to the rock.

## Ideas from the previous work

- **The birth tells you what the model could become; the body tells you which of those it became.** In the rock, the five things allowed both the rule learner and the look learner. Only looking inside, or showing a glacier, says which one is sitting there. So explaining a model may need two eyes: one on the dataset that made it, one on the model itself.
- **Reading a model without its birth is working from half the evidence.** It is like judging a friend without ever meeting the family: some habits will never make sense.
- **The real objection is size.** A frontier model is trained on so much text that reading its birth directly may no longer be practical. Influence functions are the attempt to keep the birth in view anyway, by calculation instead of by reading.

## Application

**A skin cancer model.** Born on photos where rulers sat beside the worrying lesions. Two models fit that album equally well: one reads the lesion, one reads the ruler. They agree on every training photo and part ways on a new photo of a harmless mole with a ruler next to it. Looking at the album finds the ruler in a minute; looking at the neurons might never name it.

**A model that learned a fact one way round.** Trained on "A is B", asked "B is A". Influence tracing finds no training text pushing the answer, which tells you the gap is in the birth, not in a broken neuron.

## How this connects to the other gates

The [Model of Reality](/model/) separates everything that could happen from the part that has actually been lived, the sample that statistics calls an empirical distribution. A training set is exactly that sample. Say a child learns what a dog is from the three dogs on their street, all of them small. The first great dane they meet is still a dog, but nothing in their sample says so. Is the child's mistake in the child, or in the street?

The [Possibility Space](/possibility/) says that only what has been attended to counts as possible for someone. The five things are the whole of what the rock learner has attended to, so the glacier lies outside its map, and whatever it says there is a guess its birth never tested. Picture a cook who has only ever cooked on gas, handed an induction hob: the recipes still apply, but which habits survive the change? The glacier is where the edge of the map becomes visible.

The [Projection Hypothesis](/projection/) says that from a behaviour you can list the rules that produce it but cannot pick the one that did. Underspecification is that claim, measured: the five answers are the behaviour, and the rule learner and the look learner are two rules behind it. Imagine two vending machines that accept exactly the same coins you have tried so far; one weighs each coin, the other measures its size. Which coin would you need to tell them apart? A model trained on another model's answers adds a layer: a copy of a copy, no closer to the five rocks.

The [Ambiguity Gate](/ambiguity/) asks what a request leaves unspecified, and a training set is a request: "learn what a rock is". The five things leave open whether "dry" matters: one bit of openness, two equally good learners. Point at a red apple and ask a friend to buy "something like this", and they may come back with a red ball or a green apple. The glacier is the question that closes that bit, and Grosse's reversal finding opens a new one, the way a good explanation does.

## What is open

Is the birth enough when the birth is most of the written internet? Influence works at 52 billion parameters, but frontier models are larger and their training sets are not public. If two models born on the same data can differ inside, as Li and Yosinski found, what exactly does the origin explain, and what is left for the body to explain? And the glacier: a definition counts it as a rock, the eye does not. Which of the two is the reality a model should learn?

Meeting a friend's family does not tell you everything about them; two children of the same parents can grow up very differently, as Li and Yosinski's networks did. But it tells you what your friend could have become, and that is where any explanation of who they did become has to start.

## Sources

- Esteva et al., "Dermatologist-level classification of skin cancer with deep neural networks", *Nature* 542 (2017): [PubMed](https://pubmed.ncbi.nlm.nih.gov/28117445/).
- Narla et al., "Automated Classification of Skin Lesions: From Pixels to Practice", *Journal of Investigative Dermatology* (2018): [article](https://www.jidonline.org/article/S0022-202X(18)32293-0/fulltext).
- Winkler et al., "Association Between Surgical Skin Markings in Dermoscopic Images and Diagnostic Performance of a Deep Learning Convolutional Neural Network for Melanoma Recognition", *JAMA Dermatology* 155 (2019): [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6694463).
- Koh and Liang, "Understanding Black-box Predictions via Influence Functions", ICML 2017: [PMLR](https://proceedings.mlr.press/v70/koh17a.html).
- Grosse et al., "Studying Large Language Model Generalization with Influence Functions" (2023): [arXiv:2308.03296](https://arxiv.org/abs/2308.03296).
- D'Amour et al., "Underspecification Presents Challenges for Credibility in Modern Machine Learning" (2020): [arXiv:2011.03395](https://arxiv.org/abs/2011.03395).
- Li, Yosinski, Clune, Lipson and Hopcroft, "Convergent Learning: Do different neural networks learn the same representations?" (2015): [arXiv:1511.07543](https://arxiv.org/abs/1511.07543).
- Elhage et al., "Toy Models of Superposition" (2022): [Transformer Circuits](https://transformer-circuits.pub/2022/toy_model/).
- Bricken et al., "Towards Monosemanticity: Decomposing Language Models With Dictionary Learning" (2023): [Transformer Circuits](https://transformer-circuits.pub/2023/monosemantic-features/).
- United States Geological Survey, "Is glacier ice a type of rock?": [USGS](https://www.usgs.gov/faqs/glacier-ice-a-type-rock).
