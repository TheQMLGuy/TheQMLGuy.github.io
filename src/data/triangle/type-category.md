In plain words: type theory is a language for building things step by step, by rules. Category theory is a way of looking at any world of things through the connections between them. The surprise is that they turn out to describe the same structures, seen from two sides.

### Two meanings of "category"

Category theory sounds like it should be the mathematics of categories in Aristotle's sense, the kinds of thing. It is not, and the shared word is a historical accident. Samuel Eilenberg and Saunders Mac Lane introduced the theory in 1945, borrowing the word from Aristotle and Kant for something different. A category, in their sense, is a collection of objects together with arrows between them. Every object has an arrow to itself, the identity, and arrows join end to end: an arrow from A to B and an arrow from B to C give an arrow from A to C. That is all. Category theory never looks inside an object. It knows a thing only by its arrows.

So a category is not a kind of thing. It is a whole world of things and the ways they relate.

### The tree of kinds, both ways

My model's version 0.5 has a tree of kinds: a granite is a rock, a rock is a non-living thing. Each theory reads that tree differently.

Type theory does not assume that if the granite is a rock, it is automatically also a non-living thing. There is no built-in "is a" between types. You build the tree with sum types: `Thing = Living + NonLiving`, `NonLiving = Rock + Water + ...`. The granite climbs into Thing by a written path, `inr(rock(granite)) : Thing`: put into NonLiving as a rock, then into Thing through the non-living branch. Every step up the tree is a construction you can point to.

Category theory sees the same tree as a small category. Make each kind an object, and draw an arrow from one kind to another when the first is a sub-kind of the second: Granite → Rock, Rock → NonLiving. Joining the arrows gives Granite → NonLiving, which is exactly the rule that the granite inherits whatever is true of the non-living. A category with at most one arrow between any two objects like this is called a preorder.

So in type theory, "the granite is non-living" is something you build. In category theory, it is something already there, given by joining arrows.

### What type theory says about category theory

In the early 1970s Joachim Lambek showed that the plainest type theory, the simply typed lambda calculus, matches a particular sort of category, called cartesian closed. Types become objects. A term of type B built from a variable of type A becomes an arrow from A to B. Pairs become products, and functions become what category theory calls exponentials. Together with the Curry–Howard correspondence between proofs and programs, this is often called the Curry–Howard–Lambek correspondence: logic, computation and category theory saying the same thing three ways.

For the dependent type theory my model uses, the matching structure is a locally cartesian closed category, set out by Robert Seely in 1984. Seely's version had a technical gap in how substitution lines up, which Martin Hofmann and Pierre-Louis Curien later repaired. Homotopy type theory, built around Vladimir Voevodsky's univalence axiom and written up in the 2013 book *Homotopy Type Theory*, goes further and reads types as spaces and equalities as paths between points, with higher category theory as its natural home.

### What category theory says about type theory

From the other side, category theory gives type theory its meanings. A type theory is a language: rules for writing terms. A category with the right structure is a place where those terms stand for something. Every elementary topos, for example, has an internal language that is a type theory, so you can reason inside it as if writing ordinary proofs. Category theory also shows which features of type theory are forced: sums, products and functions appear because they are the universal ways of combining things.

### Where they match, and where they part

| | Type theory | Category theory |
|---|---|---|
| A thing | a term of a type, `rock : Entity` | an object, known only by its arrows |
| Combining | pair types, sum types, function types | products, coproducts, exponentials |
| Correctness | a term you can check by rules | two arrows being equal |
| Running | terms compute: taking apart a pair gives back what went in | nothing runs; arrows are only equal or not |
| Sameness | built carefully, by an equality type | things that are isomorphic count as the same |
| A tree of kinds | built by injections, step by step | given by joining arrows |

They match on structure: products, sums, functions, the empty type and the unit type all have exact counterparts. They part on three things. Type theory computes and category theory does not. Type theory talks about single elements and category theory refuses to. And type theory builds what category theory simply reads off.
