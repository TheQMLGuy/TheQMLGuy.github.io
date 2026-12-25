// The projection hypothesis, version by version: data in src/data/projection/versions.json, one essay per version in
// src/data/projection/essays/. Like the other two lenses, a version without a full essay stops the build.
import data from '../data/projection/versions.json';
import { ESSAY_MIN_WORDS } from './model';

export type JPart = 'shadow' | 'rules' | 'layers';
export interface JVersion { version: string; analogy?: string; date: string; title: string; parts: JPart[]; summary: string }
export const jversions: JVersion[] = [...(data.versions as JVersion[])].sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
export const jlatest = jversions[0];
export const jslug = (v: JVersion) => 'j' + v.version.replace(/\./g, '-');
const essays = import.meta.glob('../data/projection/essays/*.md', { eager: true }) as Record<string, any>;
export const jessayFor = (v: JVersion) => essays[`../data/projection/essays/${v.version}.md`];
for (const v of jversions) {
  const e = jessayFor(v);
  if (!e) throw new Error(`Projection hypothesis ${v.version} needs an essay at src/data/projection/essays/${v.version}.md`);
  const words = e.rawContent().replace(/^---[\s\S]*?---/, '').split(/\s+/).filter(Boolean).length;
  if (words < ESSAY_MIN_WORDS) throw new Error(`Projection hypothesis ${v.version}: essay has ${words} words, needs ${ESSAY_MIN_WORDS}`);
}
