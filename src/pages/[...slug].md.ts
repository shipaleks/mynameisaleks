/**
 * `.md` twin endpoint (docs/03 §5.1).
 *
 * For every published content entry across every collection, emit a `.md` file
 * at the page URL with the trailing slash swapped for `.md`, e.g.
 * `/ru/blog/iat-rlhf/` → `/ru/blog/iat-rlhf.md`. The body is the entry's raw
 * markdown (MDX degraded to plain markdown) prefixed with clean frontmatter.
 *
 * Drafts follow the site: `getPublishedEntries` hides them in production, so the
 * facade only ever exposes what the HTML site exposes.
 */

import type { APIRoute, GetStaticPaths } from 'astro';
import {
  contentCollections,
  getEntryMarkdownSlug,
  getPublishedEntries,
  type AnyEntry,
} from '../lib/content';
import { entryToMarkdownDocument } from '../lib/md-export';

export const getStaticPaths: GetStaticPaths = async () => {
  const paths: { params: { slug: string }; props: { entry: AnyEntry } }[] = [];
  for (const collection of contentCollections) {
    const entries = await getPublishedEntries(collection);
    for (const entry of entries) {
      paths.push({ params: { slug: getEntryMarkdownSlug(entry) }, props: { entry } });
    }
  }
  return paths;
};

export const GET: APIRoute = async ({ props, site }) => {
  const { entry } = props as { entry: AnyEntry };
  const body = await entryToMarkdownDocument(entry, site);
  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
