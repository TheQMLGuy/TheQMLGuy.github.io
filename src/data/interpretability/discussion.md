## The question

A model is trained on a dataset, and then the dataset is put away. Afterwards people open the model up and ask what a part of it means. This gate asks whether that order is backwards. It is a running discussion for now, not a model with versions.

## The rock, as a model

Take the smallest model I can think of: a learner that has to say whether something is a rock. It is born on five things.

| Thing | Hard? | Dry? | Made of a mineral? | Told |
|---|---|---|---|---|
| Granite | yes | yes | yes | rock |
| Sandstone | yes | yes | yes | rock |
| Basalt | yes | yes | yes | rock |
| Puddle | no | no | no | not a rock |
| Leaf | no | yes | no | not a rock |

Two learners fit these five perfectly. The first learns a rule from geology: a rock is a natural solid made of one or more minerals. The second learns from looks: a rock is hard and dry. On all five things they give the same answer, so no test drawn from the same five can tell them apart.

Now show both a glacier. Glacier ice is hard, its surface is wet, and ice is a mineral: the [United States Geological Survey](https://www.usgs.gov/faqs/glacier-ice-a-type-rock) calls glacier ice "a mono-mineralic rock", made of one mineral the way limestone is made of calcite. The rule learner says rock. The look learner says not a rock. The disagreement was there from the start, hidden by the five things they were born on.

Then ask which of the five made the look learner say no. Remove the puddle and train again: "hard" alone now separates rock from not rock, "dry" is no longer needed, and the glacier becomes a rock. So the puddle is the training example most responsible for that one answer. Nothing inside the learner told us this. The birth did.

## What the previous work says

**Andre Esteva and colleagues, on skin cancer.** In my own notation: *f(photo) → {malignant, benign}, trained on 129,450 photos, judged against 21 dermatologists*. In plain words, their network, published in [Nature in 2017](https://pubmed.ncbi.nlm.nih.gov/28117445/), learned from 129,450 clinical photos covering 2,032 diseases and matched the 21 board-certified dermatologists it was tested against on two tasks. First without an analogy: a classifier trained on photos, performing at expert level. Then with one: a new apprentice who, after studying a huge album of cases, calls them as well as the senior doctors do.

**Roxana Narla and the same group, a year later.** In my own notation: *P(ruler | malignant) > P(ruler | benign), so the network can score the ruler*. In plain words, writing in the [Journal of Investigative Dermatology in 2018](https://www.jidonline.org/article/S0022-202X(18)32293-0/fulltext), they reported that "the algorithm appeared more likely to interpret images with rulers as malignant", and that in their dataset "images with rulers were more likely to be malignant". Doctors put a ruler next to a lesion they are worried about. Analogy: the apprentice has noticed that the worrying cases always arrive with a tape measure, and has started fearing the tape measure.

**Julia Winkler and colleagues, on ink.** In my own notation: *specificity: 84.1% unmarked, 45.8% marked, 97.2% cropped*. In plain words, in [JAMA Dermatology in 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6694463) they showed a commercial network 130 lesions three times: as they were, with purple surgical-pen marks drawn beside them, and cropped. The marks raised its mean melanoma score for harmless moles from 0.16 to 0.54. Analogy: circle a word in red on an exam paper and the marker assumes it is wrong.

**Pang Wei Koh and Percy Liang, on influence.** In my own notation: *influence(z, x) ≈ how much the loss on x would change if training point z were up-weighted*. In plain words, their [2017 paper](https://proceedings.mlr.press/v70/koh17a.html) brought back influence functions from robust statistics to "trace a model's prediction through the learning algorithm and back to its training data". It does what I did with the puddle, without retraining once per example. Analogy: instead of rebuilding a bridge without each beam to see which one carries the load, you calculate it from the drawings.

**Roger Grosse and colleagues at Anthropic, on scale.** In my own notation: *EK-FAC approximates the inverse curvature, so influence can be estimated for a model of about 52 billion parameters*. In plain words, their [2023 study](https://arxiv.org/abs/2308.03296) ran influence functions on language models up to about 52 billion parameters. One finding is a warning: influence "decay[s] to near-zero when the order of key phrases is flipped". A model that learned "A is B" from its training text did not draw on that text when asked "B is A".

**Alexander D'Amour and colleagues, on the many models.** In my own notation: *many predictors, equally good on held-out data from the training domain*. In plain words, their [2020 paper](https://arxiv.org/abs/2011.03395) names this underspecification: "An ML pipeline is underspecified when it can return many predictors" that do equally well on test data from the same place, and they found it in medical imaging, clinical risk prediction and medical genomics. My rule learner and look learner are two such predictors.

**Yixuan Li, Jason Yosinski and colleagues, on different seeds.** In my own notation: *same data, different random start; shared subspace, different basis*. In plain words, in [Convergent Learning (2015)](https://arxiv.org/abs/1511.07543) they trained several networks and found that "some features are learned reliably in multiple networks, yet other features are not consistently learned". Analogy: two students from the same class both learn the syllabus, but each files it in their own notebook in their own order.

**Nelson Elhage, Chris Olah and colleagues, on superposition.** In my own notation: *more features than dimensions*. In plain words, [Toy Models of Superposition (2022)](https://transformer-circuits.pub/2022/toy_model/) says that "superposition simply means that there are more features than dimensions": a network packs many ideas into fewer neurons, so one neuron rarely means one thing. Analogy: a small flat where the sofa is also the guest bed and the dining chair.

**Trenton Bricken and colleagues, on unpacking.** In my own notation: *512 neurons → 4,096 sparse features*. In plain words, [Towards Monosemanticity (2023)](https://transformer-circuits.pub/2023/monosemantic-features/) took a one-layer transformer with a 512-neuron layer and used a sparse autoencoder to split its activity into thousands of features, one of which fires on text in Arabic script. They read the body, not the birth.

## They look at each other

Narla and Winkler found their shortcuts by looking at the photos, not at the neurons: the ruler and the ink were in the training data before they were in the model. Koh and Liang answer them: that kind of search can be done by calculation, one prediction at a time. Grosse shows the calculation still works at 52 billion parameters, and also where it goes blind. D'Amour turns to all of them and says the same data allows many models, so the data alone does not settle which one you got. Li and Yosinski agree: even with the same data, the notebooks differ. Elhage and Bricken add that the notebook is crowded, several ideas to a neuron, and has to be unpacked before it can be read. Then they turn to me.

## Ideas from the previous work

These are ideas to think with, not my view. The birth tells you what the model could become. The body tells you which of those it became. In the rock, the five things allowed both the rule learner and the look learner; only looking inside, or showing a glacier, says which one is sitting there. So interpretability may need two eyes: one on the dataset that made the model, one on the model itself.

## My thoughts

We took a training dataset, we trained the model on it, and then we forgot about the training dataset, and now we are trying to interpret what the model means by rock. Why are we forgetting the origin it came from? If you see the origin, you understand the model. Without the origin, the empirical distribution that it was trained on, trying to understand the model is a kind of stupidity. Or maybe frontier models have been trained on so much that looking at the empirical distribution is not practical anymore. I care about this most for medical cases.

We can use the rock as the example: there is a set of initial things, and then there is the glacier, which is also a rock.

## Application

**A skin cancer model.** Born on photos where rulers sat beside the worrying lesions. Two models fit that album equally well: one reads the lesion, one reads the ruler. They agree on every training photo and part ways on a new photo of a harmless mole with a ruler next to it. Looking at the album finds the ruler in a minute; looking at the neurons might never name it.

**A model that learned a fact one way round.** Trained on "A is B", asked "B is A". Influence tracing finds no training text pushing the answer, which tells you the gap is in the birth, not in a broken neuron.

## Open threads

Is the birth enough when the birth is most of the written internet? Influence works at 52 billion parameters, but frontier models are larger and their training sets are not public. Another thread: if two models born on the same data can differ inside, as Li and Yosinski found, what exactly does the origin explain, and what is left for the body to explain? And the glacier: a definition counts it as a rock, the eye does not. Which of the two is the reality a model should learn?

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
