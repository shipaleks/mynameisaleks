/**
 * Markdown export for the agent facade (docs/03 §5).
 *
 * Turns a content entry into its `.md` twin — a clean YAML frontmatter block
 * (title, description, date, lang, tags, canonical URL) followed by the entry's
 * markdown body. `.mdx` bodies are degraded to plain markdown first (see
 * `mdx-degrade.ts`); `.md` bodies are passed through verbatim.
 *
 * Also assembles the per-locale `llms-full` full-text dump. Only build-time
 * (endpoint) code calls into here, so importing `astro:content` helpers is fine.
 */

import type { Locale } from '../i18n/config';
import {
  contentCollections,
  getEntryUrl,
  getLocaleFromId,
  getPublishedEntries,
  type AnyEntry,
} from './content';
import { degradeMdx } from './mdx-degrade';

/** Quote a value as a safe YAML double-quoted flow scalar. */
function yamlScalar(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** A YAML flow sequence of quoted scalars, e.g. `["a", "b"]`. */
function yamlList(values: string[]): string {
  return `[${values.map(yamlScalar).join(', ')}]`;
}

/** `YYYY-MM-DD` — dates carry no time-of-day in this content model. */
function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Absolute canonical URL for an entry, given the build's configured `site`. */
export function canonicalUrl(entry: AnyEntry, site: URL | undefined): string {
  const path = getEntryUrl(entry);
  return site ? new URL(path, site).href : path;
}

/**
 * Clean YAML frontmatter for the `.md` twin. Deliberately a subset of the
 * source frontmatter: the routing/translation plumbing is dropped, and a
 * resolved `canonical` URL is added so the file is self-locating for an agent.
 */
export function frontmatterBlock(entry: AnyEntry, site: URL | undefined): string {
  const { title, description, date, updated, tags } = entry.data;
  const lines = ['---'];
  lines.push(`title: ${yamlScalar(title)}`);
  lines.push(`description: ${yamlScalar(description)}`);
  lines.push(`date: ${isoDate(date)}`);
  if (updated) lines.push(`updated: ${isoDate(updated)}`);
  lines.push(`lang: ${getLocaleFromId(entry.id)}`);
  lines.push(`tags: ${yamlList(tags ?? [])}`);
  lines.push(`canonical: ${yamlScalar(canonicalUrl(entry, site))}`);
  lines.push('---');
  return lines.join('\n');
}

/** Raw markdown body of an entry, degrading MDX components when the source is `.mdx`. */
export async function entryBodyMarkdown(entry: AnyEntry): Promise<string> {
  const raw = entry.body ?? '';
  const isMdx = (entry.filePath ?? '').endsWith('.mdx');
  const body = isMdx ? await degradeMdx(raw) : raw;
  return body.trim();
}

/** The full `.md` twin document: frontmatter + a blank line + body + trailing newline. */
export async function entryToMarkdownDocument(
  entry: AnyEntry,
  site: URL | undefined,
): Promise<string> {
  const fm = frontmatterBlock(entry, site);
  const body = await entryBodyMarkdown(entry);
  return `${fm}\n\n${body}\n`;
}

/** All published entries of one locale across every collection, newest first. */
async function localeEntries(locale: Locale): Promise<AnyEntry[]> {
  const groups = await Promise.all(
    contentCollections.map((collection) => getPublishedEntries(collection, locale)),
  );
  const entries = groups.flat();
  entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return entries;
}

const LOCALE_LABEL: Record<Locale, string> = { en: 'EN', ru: 'RU' };

/**
 * The `llms-full.<locale>.txt` body (docs/03 §5.3): every published page of the
 * locale as frontmatter + body, newest first. Each block is preceded by an
 * HTML-comment delimiter carrying the canonical URL, so the dump stays cleanly
 * splittable even though bodies contain their own `---` frontmatter fences.
 */
export async function buildLlmsFull(locale: Locale, site: URL | undefined): Promise<string> {
  const entries = await localeEntries(locale);
  const header = [
    `# seraphimodality — full content (${LOCALE_LABEL[locale]})`,
    '',
    '> Every published page of this locale, newest first: YAML frontmatter + ' +
      'markdown body. Blocks are separated by an `<!-- page: URL -->` delimiter. ' +
      'Machine-generated at build; the site map lives in /llms.txt.',
  ].join('\n');

  const blocks: string[] = [];
  for (const entry of entries) {
    const doc = await entryToMarkdownDocument(entry, site);
    blocks.push(`<!-- page: ${canonicalUrl(entry, site)} -->\n\n${doc.trim()}`);
  }

  return `${header}\n\n${blocks.join('\n\n')}\n`;
}
