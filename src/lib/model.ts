// The model of reality: one data file, drawn on the home page (newest version) and traced on /model/ (every version).
import data from '../data/model.json';

export interface ModelNode { id: string; kind: string; label: string; example: string | string[]; x: number; y: number; w?: number; h?: number; faint?: boolean; group?: boolean; tone?: string; lineTones?: string[]; art?: { h: number; svg: string } }
export interface ModelEdge { from: string; to: string; label?: string; kind?: string; faint?: boolean; group?: boolean }
export interface ModelNote { x: number; y: number; lines: string[] }
export interface ModelVersion {
  legend?: { x: number; y: number; w: number; cols?: number; items: { tone: string; label: string }[] };
  /** The everyday analogy readers see first; the summary is its formal version. */
  analogy?: string;
  version: string; date: string; title: string; summary: string;
  frame?: { label: string; note?: string };
  nodes: ModelNode[]; edges: ModelEdge[]; notes?: ModelNote[];
  evidence?: { rule: string; intro?: string; judgments: { part: string; judgment: string; reading: string }[] };
}

export const about: string = data.about;
export const versions: ModelVersion[] = [...(data.versions as ModelVersion[])].sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, undefined, { numeric: true }));
export const latest: ModelVersion = versions[0];

// Evidence first: the build fails if any part of any version has no concrete example.
for (const v of versions) for (const n of v.nodes) {
  const ex = Array.isArray(n.example) ? n.example.join(' ') : n.example;
  if (!ex || !ex.trim()) throw new Error(`model.json: version ${v.version}, part "${n.label}" (${n.id}) needs an example`);
}
export const fmtDate = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// Every version has its own long essay explaining it, in src/data/essays/<version>.md.
// The build fails if a version has no essay, or only a short one.
export const ESSAY_MIN_WORDS = 900;
const essayFiles = import.meta.glob('../data/essays/*.md', { eager: true }) as Record<string, any>;
export const versionSlug = (v: ModelVersion) => 'v' + v.version.replace(/\./g, '-');
export const essayFor = (v: ModelVersion) => essayFiles[`../data/essays/${v.version}.md`];
for (const v of versions) {
  const e = essayFor(v);
  if (!e) throw new Error(`model.json: version ${v.version} needs an essay at src/data/essays/${v.version}.md`);
  const words = e.rawContent().replace(/^---[\s\S]*?---/, '').split(/\s+/).filter(Boolean).length;
  if (words < ESSAY_MIN_WORDS) throw new Error(`essay for version ${v.version} has ${words} words; each version needs a full essay of at least ${ESSAY_MIN_WORDS}`);
}

/** Summary text with [words](https://...) links turned into anchors; everything else escaped. */
export const summaryHtml = (v: ModelVersion) => {
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc(v.summary).replace(/\[([^\]]+)\]\((https:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g, (_m, t, u) => `<a href="${u}">${t}</a>`);
};
