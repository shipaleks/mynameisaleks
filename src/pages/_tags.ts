/**
 * Tag URL helpers shared by the tag pages and every tag link (owner 13.07:
 * tags are clickable). Lives beside the pages (the `_` prefix keeps it out
 * of the router); src/lib is out of bounds for the redesign branch.
 */
import type { Locale } from '../i18n/config';

/** Tag → URL segment. Tags are single lowercase words so far; spaces fold to hyphens. */
export function tagSlug(tag: string): string {
  return encodeURIComponent(tag.toLowerCase().replace(/\s+/g, '-'));
}

/** Absolute path of a tag page within the locale. */
export function tagUrl(lang: Locale, tag: string): string {
  return `/${lang}/tags/${tagSlug(tag)}/`;
}
