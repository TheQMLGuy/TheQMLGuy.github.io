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
}

// The avatar's actions, in the order it offers them.
export const actions: AvatarAction[] = [
  { verb: 'read', world: 'Knowledge Base', href: '/knowledge-base/', line: 'Everything I think, written down by hand.', tone: 'gilt' },
  { verb: 'argue', world: 'AI Debates', href: '/knowledge-base/debates/', reload: true, line: 'Simple questions in AI, argued from every side.', tone: 'pearl' },
  { verb: 'play', world: 'Logic Lab', href: '/My-Experiments-with-Logic-gates/', reload: true, line: 'Boolean to fuzzy to modal to quantum. Flip the gates yourself.', tone: 'night' },
  { verb: 'browse', world: 'The Notebook', href: '/my-notebook/', reload: true, line: 'My commonplace book: lecture notes, refined, nothing added.', tone: 'pearl' },
  { verb: 'tinker', world: 'Tools', href: '/Tools/', reload: true, line: 'Tools to understand things better.', tone: 'night' },
  { verb: 'code', world: 'CodeForces IDE', href: '/CodeForces-IDE/', reload: true, line: 'An IDE made for Codeforces, because I wanted one.', tone: 'gilt' },
];
