Picture opening the guide to a new software library. The first page asks you to learn what it calls a pipeline. The next library you open calls almost the same thing a chain, and a third calls it a graph. Each one comes with its own picture of how the work is organised, its own words and its own way of writing them down, and none of what you learned in one carries over to the next. After the third, a fair question comes up: what if the words themselves were worth learning, so that every term taught something true beyond the library it came from?

## Where it started

That question is where the model of reality began, and it began in programming. Among the ways of writing programs, object-oriented programming sits at the top, as the layer most other things are built on: describe each kind of thing once, with what it has and what it can do, and let many particular things be made from that description. Functional programming runs beside it, a little below, describing the world as transformations from inputs to outputs. Libraries are built on these two, and yet each library invents its own mental model, its own vocabulary and its own syntax.

The work that grew into this model started as a system, still in development, that turns natural language into code. Building it forced a plain question: what would such a system need, from the ground up? Object-oriented programming came out on top of that list. The larger aim followed from it: a programming language, or at least a library for AI engineering, in which every word rests on earlier philosophical and linguistic work, so that learning the tool also teaches something worth knowing and leads further into the ideas behind it. The entities, properties, states and actions of the model of reality are that vocabulary, traced back to where it came from.

## What the previous work says

**Ole-Johan Dahl and Kristen Nygaard, Simula 67 (1967).** Working at the Norwegian Computing Center in Oslo to simulate things like queues and ships, they built the language now counted as the first object-oriented one. Their internal thoughts read like code: *class Ship; attributes: speed, cargo; procedures: load, sail. Tanker is a subclass of Ship: it inherits all of that and adds tanks.* In plain words, they say: describe each kind of thing once, as a class, with what it has and what it can do, then make as many objects of it as you need, and make a more particular kind inherit everything from a more general one. It is like a cookie cutter: the cutter is the class, every cookie is an object, and a star cutter with sprinkles is a star cutter plus one thing more. [Simula](https://en.wikipedia.org/wiki/Simula), [Inheritance](https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)).

**Tony Hoare, record classes (1966).** A year before Simula 67, Hoare proposed record subclasses, the seed of that inheritance. His internal thoughts: *record Vehicle(wheels); subclass Car of Vehicle(seats).* In plain words: a more particular record keeps the fields of the general one and adds its own. It is like a school form with a general section every student fills in and an extra page only for the hostel students. [Inheritance](https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)).

**Alan Kay and the Smalltalk group at Xerox PARC (from 1969).** Kay's internal thoughts are about messages: *object = private state + the messages it answers; nobody reaches inside; ask, and it replies.* In plain words, he says: the big idea is not the classes but the messaging; each object keeps its own state and the objects work by sending each other messages. It is like people in an office who never open each other's drawers, only send each other notes. [Smalltalk](https://en.wikipedia.org/wiki/Smalltalk).

**Porphyry, the Isagoge (3rd century).** Long before any computer, Porphyry wrote an introduction to Aristotle's *Categories* whose tree of kinds runs from substance down: substance, body, animate body, animal, rational animal, human, and then individuals like Plato beneath. His internal thoughts: *genus + differentia → species; repeat until the individual.* In plain words: every kind is a more general kind plus what sets it apart. It is like a family tree read the other way, from the oldest ancestor down to one child. [Porphyrian tree](https://en.wikipedia.org/wiki/Porphyrian_tree).

**Alonzo Church, the lambda calculus (1930s).** Beside the objects runs another line. Church's internal thoughts: *λx. x + 1 is a function; apply it to 2 and get 3; everything is built by making and applying functions.* In plain words, he says: you can describe any computation using nothing but functions that take inputs and give outputs, with no hidden changes on the side. Functional programming languages put his calculus to work. It is like a recipe card that always gives the same dish from the same ingredients, and never quietly changes the kitchen. [Lambda calculus](https://en.wikipedia.org/wiki/Lambda_calculus).

**John Backus, Can Programming Be Liberated from the von Neumann Style? (1978).** Backus, who had led the team behind Fortran, used his Turing Award lecture to argue against the style his own language followed. His internal thoughts: *programs = word-at-a-time changes to memory → hard to reason about; build programs instead by combining functions, with an algebra to prove things about them.* In plain words: stop telling the machine to change one box at a time, and build programs out of functions you can combine and reason about. It is like moving from giving step-by-step directions at every turn to handing over a map with routes that can be joined. [Paper](https://doi.org/10.1145/359576.359579).

**Kenneth Iverson, Notation as a Tool of Thought (1980).** His internal thoughts are in his own notation, APL: *+/⍳10 → 55: one line says sum the numbers 1 to 10.* In plain words, he says: a good notation does not only record thought, it helps you think, because it lets you see and say things that would be clumsy otherwise. It is like moving from Roman numerals to place-value digits: multiplication becomes something a child can do. [Paper](https://doi.org/10.1145/358896.358899).

**Peter Naur, Programming as Theory Building (1985).** His internal thoughts: *program text ≠ program; program = the theory in the programmers' heads of how the text maps onto the world.* In plain words: the real product of programming is the programmers' understanding of how the code answers the world, and when that understanding is lost, the code becomes hard to change, however well it is written. It is like a family recipe book that only the grandmother can really cook from, because the why is in her head. [Paper](https://doi.org/10.1016/0165-6074(85)90032-8).

**Edsger Dijkstra, On the foolishness of natural language programming (EWD 667).** Dijkstra speaks against where this is heading. His internal thoughts: *formal notation: strict rules filter out nonsense; natural language: makes nonsense easy to say → more burden on the machine, no less on the person.* In plain words, he says: programming in everyday language would not make our work easier. The strictness of a formal notation is its value, because it stops us from saying things that do not make sense. It is like a legal contract: written in loose everyday speech it is easier to write and far harder to rely on. [EWD 667](https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD667.html).

## They look at each other

Dahl and Nygaard see their subclasses in Porphyry's tree: a tanker is a ship plus tanks, as a human is an animal plus reason. Kay reminds them that a thing is also what it does when asked, not only what it has. Church and Backus answer that a thing can also be described by what goes in and what comes out. Iverson and Naur agree that the words and notation we choose shape what we can think and keep in our heads. Dijkstra warns all of them that everyday language is the wrong place to look for that strictness. Then they turn to me.

## Ideas from the previous work

- In the model, an entity is an object, a property is an attribute, a state is the value an attribute holds now, and an action is a method. The rock is one object of the class Rock.
- A system of entities with relationships is what a running program is: many objects, holding references to each other, sending messages.
- Classes and inheritance are Porphyry's tree of kinds written as code, which is why a tree of kinds keeps returning as a later version of the model.
- Kay's point fits the later versions: an entity is known by what it does when something acts on it, the rock falling when let go, and not only by its list of properties.
- Objects and functions are two ways of cutting the same world: by things that hold state and answer messages, or by transformations from inputs to outputs.
- Iverson and Naur say that a vocabulary is not neutral: the words we build with decide what we can think and keep. Dijkstra is the voice to answer: turning everyday language into code has to face the strictness he defends. Both sides are argued in the debate [Can everyday language be a programming language?](/debates/debate-021-natural-language-programming.html).

## How this connects to the other gates

**The Ambiguity Gate.** Dijkstra's warning is the question [the Ambiguity Gate](/ambiguity/) answers. Say someone asks a natural-language compiler to "sort these files": by name, date or size, and in which direction? A formal notation would refuse to run until each was stated; a system that takes everyday language has to find what the request leaves open and ask who can supply it. Porphyry's genus and differentia, the tree under every class, is the gate's tool for saying which kind of thing a word picks out.

**The Projection Hypothesis.** A class is a rule made by people, so [the Projection Hypothesis](/projection/) applies to it. Picture a game whose class Ship has speed and cargo but no rust, because rust did not matter to the game. The subclass Tanker adds tanks and still has no rust: inheritance stacks one projection on another, and the copy of a copy comes no closer to a real ship.

**The Explainability Gate.** Naur's claim says what it takes to explain a program, the question [the Explainability Gate](/explainability/) asks. Imagine a new teammate handed perfectly written code: they can read every line and still cannot change it safely until someone explains why each part is there. The explanation stops where they can make the next change on their own.

**The Possibility Space.** Iverson's point is about [the Possibility Space](/possibility/). Multiply 23 by 14 in digits, then XXIII by XIV in Roman numerals: the numbers are the same, but only the first notation puts the method in view. A notation decides which operations a person attends to, and so which feel possible.

## Where it leads

Back to the library guides with their pipelines, chains and graphs. The model of reality tries to replace a new vocabulary for every tool with one vocabulary for everything, entity, property, state, action, each word carrying the earlier work it came from, so that what is learned in one place carries over to the next.

## Sources

- Ole-Johan Dahl and Kristen Nygaard, Simula 67 (1967): [en.wikipedia.org/wiki/Simula](https://en.wikipedia.org/wiki/Simula)
- Tony Hoare's record subclasses (1966) and inheritance: [en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)](https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming))
- Alan Kay and the Smalltalk group, Xerox PARC: [en.wikipedia.org/wiki/Smalltalk](https://en.wikipedia.org/wiki/Smalltalk)
- Porphyry, *Isagoge*: [en.wikipedia.org/wiki/Porphyrian_tree](https://en.wikipedia.org/wiki/Porphyrian_tree)
- Alonzo Church, the lambda calculus: [en.wikipedia.org/wiki/Lambda_calculus](https://en.wikipedia.org/wiki/Lambda_calculus)
- John Backus, "Can programming be liberated from the von Neumann style?", *Communications of the ACM* 21 (1978): [doi.org/10.1145/359576.359579](https://doi.org/10.1145/359576.359579)
- Kenneth E. Iverson, "Notation as a tool of thought", *Communications of the ACM* 23 (1980): [doi.org/10.1145/358896.358899](https://doi.org/10.1145/358896.358899)
- Peter Naur, "Programming as theory building", *Microprocessing and Microprogramming* (1985): [doi.org/10.1016/0165-6074(85)90032-8](https://doi.org/10.1016/0165-6074(85)90032-8)
- Edsger W. Dijkstra, "On the foolishness of natural language programming", EWD 667: [cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD667.html](https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD667.html)
