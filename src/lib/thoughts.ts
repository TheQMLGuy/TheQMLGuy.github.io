// Thoughts: my notes from the Think Notes app, one JSON file per note in src/data/thoughts/.
// The app writes these files itself ("Update to GitHub"); the deploy action rebuilds the site.
export interface Source { kind: 'wiki' | 'paper' | 'note'; title: string; url?: string; year?: number; id?: string; gone?: boolean }
export interface Block { role: 'user' | 'ai'; text: string; sources?: Source[]; model?: string }
export interface Thought { id: string; slug: string; title: string; section: string; date: string; updated?: string; svg?: string; blocks: Block[] }

const files = import.meta.glob<Thought>('../data/thoughts/*.json', { eager: true, import: 'default' });
export const thoughts: Thought[] = Object.values(files)
  .filter((t) => t && t.slug && t.blocks?.length)
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
export const bySlug = new Map(thoughts.map((t) => [t.slug, t]));
const byId = new Map(thoughts.map((t) => [t.id, t]));

export const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
/** The summary picture, as an <img> data URI so nothing in it can run. */
export const svgSrc = (svg?: string) => (svg ? 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64') : '');
export const firstText = (t: Thought) => t.blocks.find((b) => b.role === 'user')?.text.trim() ?? '';
export const aiCount = (t: Thought) => t.blocks.filter((b) => b.role === 'ai' && b.text.trim()).length;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
/** The app's light markdown (bold, italics, bullets, [n] citations) to HTML. */
export function md(text: string, sources: Source[] = [], key = '') {
  const inline = (s: string) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[(\d+(?:\s*,\s*\d+)*)\]/g, (_m, g: string) => g.split(',').map((n) => {
      const i = +n.trim(); const s = sources[i - 1];
      return s && !s.gone ? `<sup><a class="cite" href="#${key}s${i}">${i}</a></sup>` : '';
    }).join(''));
  const out: string[] = []; let list: string[] | null = null;
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    const li = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/);
    if (li) { (list ??= []).push(`<li>${inline(li[1])}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join('')}</ul>`); list = null; }
    if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) continue;
    if (line.trim()) out.push(`<p>${inline(line.replace(/^#+\s*/, ''))}</p>`);
  }
  if (list) out.push(`<ul>${list.join('')}</ul>`);
  return out.join('');
}
/** A note source points at another published thought when there is one. */
export const noteHref = (id?: string) => { const t = id ? byId.get(id) : undefined; return t ? t.slug : null; };

// Every thought reads in three parts: what the previous work says, the ideas drawn from it, then my own thought.
// The previous work and ideas live in src/data/thought-context/<slug>.json, apart from the note file the app writes,
// so an app update never overwrites them.
// Each previous work speaks as a character: its internal thoughts in its own language (notation, logic, code),
// then what it says in plain words, answering the others. At the end they turn to me.
export interface PreviousWork { work: string; by?: string; year?: number | string; inner?: string; says: string; url?: string }
export interface ThoughtContext { previous: PreviousWork[]; ideas: string; turn?: string }
const ctxFiles = import.meta.glob<ThoughtContext>('../data/thought-context/*.json', { eager: true, import: 'default' });
export const contextFor = (slug: string): ThoughtContext | undefined => ctxFiles[`../data/thought-context/${slug}.json`];
const missing = thoughts.filter((t) => !contextFor(t.slug)).length;
if (missing) console.warn(`thoughts: ${missing} of ${thoughts.length} still need "What the previous work says" and "Ideas from the previous work" (src/data/thought-context/<slug>.json)`);
