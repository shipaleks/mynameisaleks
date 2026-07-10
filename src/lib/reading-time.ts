/**
 * Reading time (docs/06 §4.6): word count over a per-locale reading speed —
 * Russian reads slower than English, so the same length yields more minutes.
 */

import type { Locale } from '../i18n/config';

const WORDS_PER_MINUTE: Record<Locale, number> = {
  en: 200,
  ru: 140,
};

/**
 * Estimate reading minutes for a raw markdown body. Markdown syntax, links and
 * code fences are stripped crudely — reading time is an estimate, not a metric.
 */
export function readingMinutes(body: string | undefined, lang: Locale): number {
  if (!body) return 1;
  const text = body
    .replace(/```[\s\S]*?```/g, ' ') // code fences
    .replace(/`[^`]*`/g, ' ') // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links → their text
    .replace(/[#>*_~\-|]+/g, ' '); // markdown punctuation
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE[lang]));
}
