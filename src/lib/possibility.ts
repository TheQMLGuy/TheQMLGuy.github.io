// The map of possibility, version by version: data in src/data/possibility/versions.json, one essay per version in
// src/data/possibility/essays/. Like the model of reality, a version without a full essay stops the build.
import data from '../data/possibility/versions.json';
import { ESSAY_MIN_WORDS } from './model';

export type Part = 'map' | 'rings' | 'directive' | 'shrink' | 'reality' | 'curiosity' | 'bump';
export interface PVersion { version: string; analogy?: string; date: string; title: string; parts: Part[]; summary: string }
export const about: string = data.about;
export const pversions: PVersion[] = [...(data.versions as PVersion[])].sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
export const platest = pversions[0];
export const pslug = (v: PVersion) => 'p' + v.version.replace(/\./g, '-');

const essays = import.meta.glob('../data/possibility/essays/*.md', { eager: true }) as Record<string, any>;
export const pessayFor = (v: PVersion) => essays[`../data/possibility/essays/${v.version}.md`];
for (const v of pversions) {
  const e = pessayFor(v);
  if (!e) throw new Error(`Map of possibility ${v.version} needs an essay at src/data/possibility/essays/${v.version}.md`);
  const words = e.rawContent().replace(/^---[\s\S]*?---/, '').split(/\s+/).filter(Boolean).length;
  if (words < ESSAY_MIN_WORDS) throw new Error(`Map of possibility ${v.version}: essay has ${words} words, needs ${ESSAY_MIN_WORDS}`);
}
