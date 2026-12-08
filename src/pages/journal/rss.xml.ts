import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getJournal } from '../../lib/content';
import { SITE } from '../../site';

export async function GET(context: APIContext) {
  const entries = (await getJournal()).filter((e) => !e.data.draft);
  return rss({
    title: `${SITE.name} — journal`,
    description: 'Training, music, books, milestones and the occasional random thought.',
    site: context.site!,
    items: entries.map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: (e.body ?? '').slice(0, 280),
      link: `/journal/${e.id}/`,
      categories: [e.data.type],
    })),
  });
}
