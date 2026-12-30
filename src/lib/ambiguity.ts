// The ambiguity gate, version by version: data in src/data/ambiguity/versions.json, one essay per version in
// src/data/ambiguity/essays/. Like the other lenses, a version without a full essay stops the build.
import data from '../data/ambiguity/versions.json';
import { ESSAY_MIN_WORDS } from './model';

export type APart = 'split' | 'machine' | 'dictionary' | 'swap' | 'case' | 'entropy';
export interface AVersion { version: string; analogy?: string; date: string; title: string; parts: APart[]; summary: string }
export const aversions: AVersion[] = [...(data.versions as AVersion[])].sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
export const alatest = aversions[0];
export const aslug = (v: AVersion) => 'a' + v.version.replace(/\./g, '-');
const essays = import.meta.glob('../data/ambiguity/essays/*.md', { eager: true }) as Record<string, any>;
export const aessayFor = (v: AVersion) => essays[`../data/ambiguity/essays/${v.version}.md`];
for (const v of aversions) {
  const e = aessayFor(v);
  if (!e) throw new Error(`Ambiguity gate ${v.version} needs an essay at src/data/ambiguity/essays/${v.version}.md`);
  const words = e.rawContent().replace(/^---[\s\S]*?---/, '').split(/\s+/).filter(Boolean).length;
  if (words < ESSAY_MIN_WORDS) throw new Error(`Ambiguity gate ${v.version}: essay has ${words} words, needs ${ESSAY_MIN_WORDS}`);
}
