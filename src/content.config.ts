// Content collections — docs/HANDOVER.md "Content model".
// A bad entry fails the build. Publishing = adding one file to the right folder.
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { JOURNAL_TYPES, WRITING_CATEGORIES } from './site';

/**
 * A photo with a caption. Give `src` for a real image. Until there is one, leave `src` out and
 * set `todo` to describe the photo you need; the page shows a visible placeholder box.
 */
const figure = (image: () => z.ZodType) =>
  z
    .object({
      src: image().optional(),
      alt: z.string(),
      caption: z.string().optional(),
      todo: z.string().optional(),
    })
    .refine((f) => f.src || f.todo, { message: 'a figure needs `src`, or `todo` while the photo is missing' });

const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Short name used in list rows and prev/next links. */
      shortTitle: z.string().optional(),
      summary: z.string(),
      /** Standfirst under the h1 on the case-study page. Falls back to `summary`. */
      standfirst: z.string().optional(),
      date: z.coerce.date(),
      domain: z.string(),
      /** Kicker on list rows, e.g. "Applied AI · Call centres". Falls back to `domain`. */
      listKicker: z.string().optional(),
      /** "Project information" grid on the case-study page. */
      industry: z.string().optional(),
      users: z.string().optional(),
      role: z.string().optional(),
      timeline: z.string().optional(),
      team: z.string().optional(),
      stack: z.array(z.string()).default([]),
      /** 0–3 real figures only. */
      metrics: z
        .array(z.object({ value: z.string(), label: z.string(), todo: z.boolean().optional() }))
        .max(3)
        .default([]),
      /** Caption under the metric on list rows; defaults to the first metric's label. */
      metricCaption: z.string().optional(),
      cover: figure(image).optional(),
      /** Order on Home; omit to hide from Home. */
      featured: z.number().int().positive().optional(),
      draft: z.boolean().default(false),
    }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One line for list rows. */
      summary: z.string().optional(),
      standfirst: z.string().optional(),
      date: z.coerce.date(),
      category: z.enum(WRITING_CATEGORIES),
      tags: z.array(z.string()).default([]),
      cover: figure(image).optional(),
      /** false = only on /writing, not on Home or in Recent updates (e.g. LeetCode notes). */
      home: z.boolean().default(true),
      draft: z.boolean().default(false),
    }),
});

const journal = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/journal' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      type: z.enum(JOURNAL_TYPES),
      /** Chip text, e.g. "drums" or "guitar" for music. Defaults to `type`. */
      label: z.string().optional(),
      /** One line: shown (clamped to 2 lines) in the list and as the italic standfirst on the entry page. */
      summary: z.string().optional(),
      /** Shown after the date on the entry page, e.g. "Gurugram". */
      place: z.string().optional(),
      /** Shown under the stats row on the entry page as "stats from …", e.g. "Strava". */
      statsSource: z.string().optional(),
      stats: z.array(z.object({ k: z.string(), v: z.string() })).default([]),
      photo: figure(image).optional(),
      milestone: z.boolean().default(false),
      /** Same-day tie-break: higher shows first. Leave out unless two entries share a date. */
      order: z.number().default(0),
      /** Drafts show in `npm run dev` only. */
      draft: z.boolean().default(false),
    }),
});

const now = defineCollection({
  loader: glob({ pattern: 'now.md', base: './src/content' }),
  schema: z.object({
    /** Leave out until you fill the list in; the page shows "[date]". */
    updated: z.coerce.date().optional(),
    items: z.array(
      z.object({
        k: z.string(),
        v: z.string(),
        /** engineering = orange, life = blue */
        side: z.enum(['engineering', 'life']),
      }),
    ),
  }),
});

/** The four "Beyond engineering" cards on Home. */
const interests = defineCollection({
  loader: file('./src/content/interests.yaml'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    icon: z.enum(['run', 'swim', 'guitar', 'drums']),
    blurb: z.string(),
    stats: z.array(z.object({ k: z.string(), v: z.string() })).max(2).default([]),
    /** Take stats from src/data instead (see src/lib/running.ts). */
    live: z.enum(['running', 'swimming']).optional(),
    /** Journal filter this card links to. */
    journalType: z.enum(JOURNAL_TYPES),
  }),
});

export const collections = { work, writing, journal, now, interests };
