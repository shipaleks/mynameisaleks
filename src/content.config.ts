/**
 * Content Collections + zod schema (docs/03 §3, docs/06 §2).
 *
 * Directory layout is `src/content/<collection>/{en,ru}/…`; the glob loader
 * derives each entry id from the path relative to the collection base, so the
 * id begins with the locale segment (e.g. `en/2026-iat-rlhf`). Locale and slug
 * are read from that id by `src/lib/content.ts`, keeping the frontmatter free
 * of routing concerns.
 *
 * The zod schema is the validation gate: a missing/mistyped field fails the
 * build (proven in T1.3). Drafts are filtered at query time, not here — see
 * `getPublishedEntries` in `src/lib/content.ts`.
 */

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

/**
 * Fields shared by every content kind. `lang` mirrors the folder the file
 * lives in; keeping it in frontmatter too makes each entry self-describing for
 * agents reading the raw markdown. The literals match `locales` in
 * `src/i18n/config.ts`.
 */
const baseSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  lang: z.enum(['en', 'ru']),
  // Stable latin key shared by a translation pair (docs/06 §2).
  translationKey: z.string(),
  translationStatus: z.enum(['original', 'human', 'machine', 'none']),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  cover: z
    .object({
      art: z.string().optional(), // id from art-registry.json
      alt: z.string(),
    })
    .optional(),
  // Tufte sidenote rendering switch (docs/06 §2); wired up in Phase 2.
  sidenotes: z.boolean().default(true),
});

/** Experiments carry a lifecycle status and outbound links (docs/06 §2). */
const experimentSchema = baseSchema.extend({
  status: z.enum(['idea', 'in-progress', 'live', 'archived']),
  links: z
    .object({
      demo: z.string().optional(),
      code: z.string().optional(),
      writeup: z.string().optional(),
    })
    .optional(),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: baseSchema,
});

const essays = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/essays' }),
  schema: baseSchema,
});

const experiments = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/experiments' }),
  schema: experimentSchema,
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: baseSchema,
});

export const collections = { blog, essays, experiments, pages };
