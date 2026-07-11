/**
 * Content query utilities (docs/03 §3, docs/06 §5).
 *
 * These wrap `astro:content` so pages never re-implement locale parsing, draft
 * filtering or translation-pair lookup. All routing conventions (locale prefix,
 * section segment, slug from filename) live here.
 */

import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

import { isLocale, locales, type Locale } from '../i18n/config';

/** A content entry from any collection (all share the base frontmatter fields). */
export type AnyEntry = CollectionEntry<CollectionKey>;

/**
 * Every content collection, in the order the agent-facade lists them (about /
 * single pages first, then reading, then experiments). The `.md` endpoint and
 * llms.txt iterate this so a new collection is picked up in one place.
 */
export const contentCollections: CollectionKey[] = ['pages', 'blog', 'essays', 'experiments'];

/**
 * URL section segment per collection. `pages` entries (about, colophon…) sit
 * directly under the locale root, so their segment is empty.
 */
const SECTION_BY_COLLECTION: Record<CollectionKey, string> = {
  blog: 'blog',
  essays: 'essays',
  experiments: 'experiments',
  pages: '',
};

/** Locale is the first id segment (glob base is the collection folder). */
export function getLocaleFromId(id: string): Locale {
  const [first] = id.split('/');
  return isLocale(first) ? first : 'en';
}

/**
 * Slug = filename without an optional leading date prefix (docs/06 §3):
 * `en/2026-iat-rlhf` → `iat-rlhf`, `en/2026-07-20-note` → `note`, `en/about` →
 * `about`.
 */
export function getSlugFromId(id: string): string {
  // The glob loader collapses `index.md` into its parent directory, so the
  // home entry's id is the bare locale ('en' / 'ru') — normalise it back.
  if (isLocale(id)) return 'index';
  const file = id.split('/').pop() ?? id;
  return file.replace(/^\d{4}(-\d{2}){0,2}-/, '');
}

/** Whether an entry is visible in the current environment: prod hides drafts. */
export function isDraftVisible(entry: AnyEntry): boolean {
  return import.meta.env.PROD ? entry.data.draft !== true : true;
}

/**
 * The `pages/index` entry IS the locale home (home × about merge, owner
 * review 11.07.2026): its URL is the locale root, and its `.md` twin keeps
 * the explicit `index` segment (the generic rule would yield `/en.md`).
 */
function isHomeEntry(entry: AnyEntry): boolean {
  return entry.collection === 'pages' && getSlugFromId(entry.id) === 'index';
}

/** Canonical URL for an entry, e.g. `/ru/blog/iat-rlhf/` or `/en/` (home). */
export function getEntryUrl(entry: AnyEntry): string {
  const lang = getLocaleFromId(entry.id);
  if (isHomeEntry(entry)) return `/${lang}/`;
  const slug = getSlugFromId(entry.id);
  const section = SECTION_BY_COLLECTION[entry.collection];
  return section ? `/${lang}/${section}/${slug}/` : `/${lang}/${slug}/`;
}

/**
 * Path of the `.md` twin for an entry (docs/03 §5.1): the page URL with the
 * trailing slash replaced by a `.md` extension, e.g. `/ru/blog/iat-rlhf.md`;
 * the home page gets `/{lang}/index.md`.
 */
export function getEntryMarkdownPath(entry: AnyEntry): string {
  if (isHomeEntry(entry)) return `/${getLocaleFromId(entry.id)}/index.md`;
  return getEntryUrl(entry).replace(/\/$/, '') + '.md';
}

/** Rest-param slug for the `.md` endpoint, e.g. `ru/blog/iat-rlhf` (no slashes at the ends). */
export function getEntryMarkdownSlug(entry: AnyEntry): string {
  if (isHomeEntry(entry)) return `${getLocaleFromId(entry.id)}/index`;
  return getEntryUrl(entry).replace(/^\/+|\/+$/g, '');
}

/**
 * Published entries of a collection, optionally filtered to one locale.
 * Drafts are excluded from production builds (`import.meta.env.PROD` guard) but
 * kept in dev so unreviewed content is previewable.
 */
export async function getPublishedEntries<C extends CollectionKey>(
  collection: C,
  lang?: Locale,
): Promise<CollectionEntry<C>[]> {
  return getCollection(collection, (entry) => {
    const draftOk = import.meta.env.PROD ? entry.data.draft !== true : true;
    const langOk = lang ? getLocaleFromId(entry.id) === lang : true;
    return draftOk && langOk;
  });
}

/**
 * The translation pair for an entry, keyed by locale (docs/06 §5). Only visible
 * (non-draft in prod) counterparts are returned, so callers never link to a
 * page the build didn't emit. A locale key is absent when that version does not
 * exist — that gap is what the language switcher's fallback handles.
 */
export async function getLocalizedPair(
  entry: AnyEntry,
): Promise<Partial<Record<Locale, AnyEntry>>> {
  const siblings = await getCollection(
    entry.collection,
    (candidate: AnyEntry) =>
      candidate.data.translationKey === entry.data.translationKey && isDraftVisible(candidate),
  );
  const pair: Partial<Record<Locale, AnyEntry>> = {};
  for (const sibling of siblings) {
    pair[getLocaleFromId(sibling.id)] = sibling;
  }
  return pair;
}

/** Same as {@link getLocalizedPair} but resolved to URLs for the switcher. */
export async function getLocalizedUrls(entry: AnyEntry): Promise<Partial<Record<Locale, string>>> {
  const pair = await getLocalizedPair(entry);
  const urls: Partial<Record<Locale, string>> = {};
  for (const lang of locales) {
    const sibling = pair[lang];
    if (sibling) urls[lang] = getEntryUrl(sibling);
  }
  return urls;
}
