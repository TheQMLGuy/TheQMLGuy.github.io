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

// The avatar's actions, in the order it offers them. Every world here is about AI.
// tools/codex_parts.py prints the same verbs on the debate pages: change both together.
export const actions: AvatarAction[] = [
  { verb: 'read', world: 'Knowledge Base', href: '/knowledge-base/', line: 'How I think about AI: mental models, daily learnings, mock interviews.', tone: 'gilt' },
  { verb: 'argue', world: 'AI Debates', href: '/knowledge-base/debates/', reload: true, line: 'Simple questions in AI, argued from every side.', tone: 'pearl' },
  { verb: 'play', world: 'Logic Lab', href: '/logic-lab/', line: 'Where reasoning starts: Boolean to fuzzy to modal to quantum logic.', tone: 'night' },
  { verb: 'tinker', world: 'Tools', href: '/Tools/', reload: true, line: 'Machine learning you can poke: every algorithm, step by step.', tone: 'pearl' },
];
