## What the previous work says

**Ole-Johan Dahl and Kristen Nygaard, Simula 67 (1967).** Working at the Norwegian Computing Center in Oslo to simulate things like queues and ships, they built the language now counted as the first object-oriented one. Their internal thoughts read like code: *class Ship; attributes: speed, cargo; procedures: load, sail. Tanker is a subclass of Ship: it inherits all of that and adds tanks.* In plain words, they say: describe each kind of thing once, as a class, with what it has and what it can do, then make as many objects of it as you need, and make a more particular kind inherit everything from a more general one. It is like a cookie cutter: the cutter is the class, every cookie is an object, and a star cutter with sprinkles is a star cutter plus one thing more. [Simula](https://en.wikipedia.org/wiki/Simula), [Inheritance](https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)).

**Tony Hoare, record classes (1966).** A year before Simula 67, Hoare proposed record subclasses, the seed of that inheritance. His internal thoughts: *record Vehicle(wheels); subclass Car of Vehicle(seats).* In plain words: a more particular record keeps the fields of the general one and adds its own. It is like a school form with a general section every student fills in and an extra page only for the hostel students.

**Alan Kay and the Smalltalk group at Xerox PARC (from 1969).** Kay's internal thoughts are about messages: *object = private state + the messages it answers; nobody reaches inside; ask, and it replies.* In plain words, he says: the big idea is not the classes but the messaging; each object keeps its own state and the objects work by sending each other messages. It is like people in an office who never open each other's drawers, only send each other notes. [Smalltalk](https://en.wikipedia.org/wiki/Smalltalk).

**Porphyry, the Isagoge (3rd century).** Long before any computer, Porphyry wrote an introduction to Aristotle's *Categories* whose tree of kinds runs from substance down: substance, body, animate body, animal, rational animal, human, and then individuals like Plato beneath. His internal thoughts: *genus + differentia → species; repeat until the individual.* In plain words: every kind is a more general kind plus what sets it apart. It is like a family tree read the other way, from the oldest ancestor down to one child. [Porphyrian tree](https://en.wikipedia.org/wiki/Porphyrian_tree).

**Alonzo Church, the lambda calculus (1930s).** Beside the objects runs another line. Church's internal thoughts: *λx. x + 1 is a function; apply it to 2 and get 3; everything is built by making and applying functions.* In plain words, he says: you can describe any computation using nothing but functions that take inputs and give outputs, with no hidden changes on the side. Functional programming languages put his calculus to work. It is like a recipe card that always gives the same dish from the same ingredients, and never quietly changes the kitchen. [Lambda calculus](https://en.wikipedia.org/wiki/Lambda_calculus).

**John Backus, Can Programming Be Liberated from the von Neumann Style? (1978).** Backus, who had led the team behind Fortran, used his Turing Award lecture to argue against the style his own language followed. His internal thoughts: *programs = word-at-a-time changes to memory → hard to reason about; build programs instead by combining functions, with an algebra to prove things about them.* In plain words: stop telling the machine to change one box at a time, and build programs out of functions you can combine and reason about. It is like moving from giving step-by-step directions at every turn to handing over a map with routes that can be joined. [Paper](https://doi.org/10.1145/359576.359579).

**Kenneth Iverson, Notation as a Tool of Thought (1980).** His internal thoughts are in his own notation, APL: *+/⍳10 → 55: one line says sum the numbers 1 to 10.* In plain words, he says: a good notation does not only record thought, it helps you think, because it lets you see and say things that would be clumsy otherwise. It is like moving from Roman numerals to place-value digits: multiplication becomes something a child can do. [Paper](https://doi.org/10.1145/358896.358899).

**Peter Naur, Programming as Theory Building (1985).** His internal thoughts: *program text ≠ program; program = the theory in the programmers' heads of how the text maps onto the world.* In plain words: the real product of programming is the programmers' understanding of how the code answers the world, and when that understanding is lost, the code becomes hard to change, however well it is written. It is like a family recipe book that only the grandmother can really cook from, because the why is in her head. [Paper](https://doi.org/10.1016/0165-6074(85)90032-8).

**Edsger Dijkstra, On the foolishness of natural language programming (EWD 667).** Dijkstra speaks against where this is heading. His internal thoughts: *formal notation: strict rules filter out nonsense; natural language: makes nonsense easy to say → more burden on the machine, no less on the person.* In plain words, he says: programming in everyday language would not make our work easier. The strictness of a formal notation is its value, because it stops us from saying things that do not make sense. It is like a legal contract: written in loose everyday speech it is easier to write and far harder to rely on. [EWD 667](https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD667.html).

**They look at each other.** Dahl and Nygaard see their subclasses in Porphyry's tree: a tanker is a ship plus tanks, as a human is an animal plus reason. Kay reminds them that a thing is also what it does when asked, not only what it has. Church and Backus answer that a thing can also be described by what goes in and what comes out. Iverson and Naur agree that the words and notation we choose shape what we can think and keep in our heads. Dijkstra warns all of them that everyday language is the wrong place to look for that strictness. Then they turn to me.

## Ideas from the previous work

- My entity is an object, my property is an attribute, my state is the value an attribute holds now, and my action is a method. The rock is one object of the class Rock.
- A system of entities with relationships is what a running program is: many objects, holding references to each other, sending messages.
- Classes and inheritance are Porphyry's tree of kinds written as code, which is why a tree of kinds keeps coming up as a later version of my model.
- Kay's point fits my later versions: an entity is known by what it does when something acts on it, the rock falling when let go, and not only by its list of properties.
- Objects and functions are two ways of cutting the same world: by things that hold state and answer messages, or by transformations from inputs to outputs.
- Iverson and Naur say that a vocabulary is not neutral: the words we build with decide what we can think and keep. Dijkstra is the voice to answer: turning everyday language into code has to face the strictness he defends. Both sides are argued in the debate [Can everyday language be a programming language?](/debates/debate-021-natural-language-programming.html).

## My thoughts

My model of reality started from programming, particularly object-oriented programming. Why there? I see object-oriented programming as the top layer above which everything is built, with functional programming beside it, a little below. Libraries, to me, are a mess: each has its own mental model, its own vocabulary and its own syntax.

So I started building something, still in development, that converts natural language into code, and I asked what everything it would need is. Object-oriented programming was at the top. I want my own programming language, or at least my own library for AI engineering, where every word is built on earlier philosophical and linguistic work, so that learning it teaches something worth knowing and leads further down the rabbit hole. That is where it all started.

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
