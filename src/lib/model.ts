// The model of reality: one data file, drawn on the home page (newest version) and traced on /model/ (every version).
import data from '../data/model.json';

export interface ModelNode { id: string; kind: string; label: string; example?: string; x: number; y: number; faint?: boolean }
export interface ModelEdge { from: string; to: string; label?: string; kind?: string; faint?: boolean }
export interface ModelNote { x: number; y: number; lines: string[] }
export interface ModelVersion {
  version: string; date: string; title: string; summary: string;
  frame?: { label: string; note?: string };
  nodes: ModelNode[]; edges: ModelEdge[]; notes?: ModelNote[];
}

export const about: string = data.about;
export const versions: ModelVersion[] = [...(data.versions as ModelVersion[])].sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, undefined, { numeric: true }));
export const latest: ModelVersion = versions[0];
export const fmtDate = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
