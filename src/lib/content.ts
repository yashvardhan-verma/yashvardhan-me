import { getCollection, type CollectionEntry } from 'astro:content';
import { tagSlug } from './format';

const showDrafts = import.meta.env.DEV;
const visible = (e: { data: { draft?: boolean } }) => showDrafts || !e.data.draft;
const byDateDesc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.valueOf() - a.data.date.valueOf();

export type Work = CollectionEntry<'work'>;
export type Post = CollectionEntry<'writing'>;
export type JournalEntry = CollectionEntry<'journal'>;

/** Case studies, newest first. */
export async function getWork(): Promise<Work[]> {
  return (await getCollection('work', visible)).sort(byDateDesc);
}

/** Featured case studies in Home order. */
export async function getFeaturedWork(): Promise<Work[]> {
  return (await getWork())
    .filter((w) => w.data.featured !== undefined)
    .sort((a, b) => a.data.featured! - b.data.featured!);
}

export async function getPosts(): Promise<Post[]> {
  return (await getCollection('writing', visible)).sort(byDateDesc);
}

export async function getJournal(): Promise<JournalEntry[]> {
  return (await getCollection('journal', visible)).sort(byDateDesc);
}

export async function getAllTags(): Promise<{ tag: string; slug: string; count: number }[]> {
  const counts = new Map<string, number>();
  for (const p of await getPosts()) for (const t of p.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, slug: tagSlug(tag), count })).sort((a, b) => b.count - a.count);
}

export function categorySlug(c: string): string {
  return c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Parse "42.2 km" / "1500 m" into km. Placeholders like "[— km]" give null. */
function toKm(v: string): number | null {
  const m = v.match(/^\s*([\d.]+)\s*(km|m)?\s*$/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2]?.toLowerCase() === 'm' ? n / 1000 : n;
}

/** Journal side-panel totals for one year, summed from `type` and `stats` at build time. */
export function journalTotals(entries: JournalEntry[], year: number) {
  const inYear = entries.filter((e) => e.data.date.getUTCFullYear() === year && !e.data.draft);
  let km = 0;
  let kmKnown = false;
  for (const e of inYear) {
    if (e.data.type !== 'running') continue;
    const d = e.data.stats.find((s) => s.k === 'distance');
    const v = d ? toKm(d.v) : null;
    if (v !== null) {
      km += v;
      kmKnown = true;
    }
  }
  return {
    km: kmKnown ? (Math.round(km * 10) / 10).toString() : '—',
    swims: inYear.filter((e) => e.data.type === 'swimming').length,
    books: inYear.filter((e) => e.data.type === 'books').length,
    entries: inYear.length,
  };
}
