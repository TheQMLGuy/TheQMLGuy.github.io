export interface AvatarAction {
  /** The lowercase verb on the portal: what the visitor does there. */
  verb: string;
  /** The world behind the portal. */
  world: string;
  /** Where the portal leads. */
  href: string;
  /** True for plain HTML pages outside the Astro router (the debates, the other sites):
   *  the portal still opens, then the page loads normally. */
  reload?: boolean;
  /** What the avatar says when the visitor hovers or focuses this action. */
  line: string;
  /** Portal ink: gilt = the main world, pearl = reasons and personal worlds, night = maps and catalogues. */
  tone: 'gilt' | 'pearl' | 'night';
  /** One of the three main gates, drawn above the others: the model of reality, the map of possibility, the projection hypothesis, the ambiguity gate and the interpretability gate. */
  main?: boolean;
  /** The old picture printed inside a main gate's arch (the same public-domain pictures as the home page's bands). */
  art?: string;
  /** Where the picture is held inside the arch (CSS object-position). */
  focus?: string;
}

// The avatar's actions, in the order it offers them. Every world here is about AI.
export const actions: AvatarAction[] = [
  { verb: 'trace', world: 'The Model of Reality', href: '/model/', line: 'My model of reality, version by version. Watch it grow as I study more.', tone: 'gilt', main: true, art: 'images/flammarion-engraving.jpg', focus: '22% 62%' },
  { verb: 'stretch', world: 'The Possibility Space', href: '/possibility/', line: 'My map of what is possible, and what stretches it. Always a subset of reality.', tone: 'gilt', main: true, art: 'images/cantino-planisphere.jpg', focus: '58% 45%' },
  { verb: 'project', world: 'The Projection Hypothesis', href: '/projection/', line: 'Everything is a projection of reality. For a rule, the intention is the reality: is the intention right, and does the rule project it?', tone: 'gilt', main: true, art: 'images/durer-draughtsman-lute.jpg', focus: '50% 50%' },
  { verb: 'resolve', world: 'The Ambiguity Gate', href: '/ambiguity/', line: 'Where I model ambiguity: how is it done, and what is meant? Settled by the system, a book, or the person asking.', tone: 'gilt', main: true, art: 'images/holbein-ambassadors.jpg', focus: '50% 125%' },
  { verb: 'interpret', world: 'The Interpretability Gate', href: '/interpretability/', line: 'Where did the model come from? People read a model long after its data is put away; here I ask what that data can explain.', tone: 'gilt', main: true, art: 'images/anatomy-lesson-tulp.jpg', focus: '62% 40%' },
  { verb: 'read', world: 'Thoughts', href: '/thoughts/', line: 'A model at its youngest. My raw ideas, each branched out by Claude into papers and links.', tone: 'night' },
  { verb: 'argue', world: 'AI Debates', href: '/debates/', reload: true, line: 'One question, several answers, each with its evidence. Watch where every one of them breaks.', tone: 'pearl' },
  { verb: 'ask', world: 'Ask this site', href: '/assistant/', reload: true, line: 'Ask this site anything; a small model answers on your device from its own pages.', tone: 'night' },
  { verb: 'tinker', world: 'Tools', href: '/Tools/', reload: true, line: "Don't take anyone's word for how it behaves. Change one thing and watch.", tone: 'night' },
];
