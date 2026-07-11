/**
 * `/llms.txt` — the machine-readable site map (docs/03 §5.3, format: llmstxt.org).
 *
 * An H1 with the site name, a blockquote summary, then one H2 section per
 * content collection listing each published page as `[Title (LOCALE)](…md):
 * description`. Every link points at the page's `.md` twin, so an agent can walk
 * from this file straight into clean markdown. Empty sections are omitted.
 */

import type { APIRoute } from 'astro';
import type { CollectionKey } from 'astro:content';
import { locales, type Locale } from '../i18n/config';
import {
  contentCollections,
  getEntryMarkdownPath,
  getLocaleFromId,
  getPublishedEntries,
  type AnyEntry,
} from '../lib/content';

const SECTION_HEADING: Record<CollectionKey, string> = {
  pages: 'Pages',
  blog: 'Blog',
  essays: 'Essays',
  experiments: 'Experiments',
};

const LOCALE_LABEL: Record<Locale, string> = { en: 'EN', ru: 'RU' };

/** One list item per entry, linking to its `.md` twin with a one-line note. */
function listItem(entry: AnyEntry, site: URL | undefined): string {
  const href = site ? new URL(getEntryMarkdownPath(entry), site).href : getEntryMarkdownPath(entry);
  const label = LOCALE_LABEL[getLocaleFromId(entry.id)];
  return `- [${entry.data.title} (${label})](${href}): ${entry.data.description}`;
}

export const GET: APIRoute = async ({ site }) => {
  const fullDumpUrls = locales
    .map((l) => (site ? new URL(`/llms-full.${l}.txt`, site).href : `/llms-full.${l}.txt`))
    .join(', ');

  const parts: string[] = [
    '# seraphimodality',
    '',
    '> Personal site of Aleksei Shipulin — research in human–computer interaction ' +
      'and AI, based in Paris. Essays, blog posts, and experiments in English and ' +
      'Russian. Every page is available as clean Markdown at the same URL with a ' +
      '`.md` extension.',
    '',
    `Full-text dumps by locale: ${fullDumpUrls}. Links below point to the Markdown twin of each page.`,
  ];

  for (const collection of contentCollections) {
    const entries = await getPublishedEntries(collection);
    if (entries.length === 0) continue;
    entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
    parts.push('', `## ${SECTION_HEADING[collection]}`, '');
    for (const entry of entries) parts.push(listItem(entry, site));
  }

  const body = parts.join('\n') + '\n';
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
