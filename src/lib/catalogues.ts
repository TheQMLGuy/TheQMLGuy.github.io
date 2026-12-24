// Catalogues: lists of what I know, kept in the Think Notes app and published from it, one JSON file
// per catalogue in src/data/catalogues/. An item only goes in once I can explain it in my own words.
import { thoughts } from './thoughts';
export interface Item { text: string; note: string; links?: { id: string; title: string; why?: string }[] }
export interface Catalogue { id: string; slug: string; name: string; desc?: string; hue?: string; updated: string; items: Item[] }

const files = import.meta.glob<Catalogue>('../data/catalogues/*.json', { eager: true, import: 'default' });
export const catalogues: Catalogue[] = Object.values(files)
  .filter((c) => c && c.slug && c.items?.length)
  .sort((a, b) => b.items.length - a.items.length);
const thoughtById = new Map(thoughts.map((t) => [t.id, t.slug]));
/** A linked note becomes a link when that note is published under Thoughts. */
export const thoughtSlug = (id: string) => thoughtById.get(id) ?? null;
export const itemId = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
