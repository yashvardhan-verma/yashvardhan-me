import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, getWork } from '../lib/content';
import { SITE } from '../site';

// Writing + case studies. Drafts never appear (getPosts/getWork drop them outside dev).
export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter((p) => !p.data.draft);
  const work = (await getWork()).filter((w) => !w.data.draft);
  const items = [
    ...posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.summary ?? p.data.standfirst ?? '',
      link: `/writing/${p.id}/`,
      categories: [p.data.category, ...p.data.tags],
    })),
    ...work.map((w) => ({
      title: `Case study: ${w.data.title}`,
      pubDate: w.data.date,
      description: w.data.summary,
      link: `/work/${w.id}/`,
      categories: [w.data.domain],
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
  return rss({
    title: `${SITE.name} — writing & work`,
    description: SITE.description,
    site: context.site!,
    items,
  });
}
