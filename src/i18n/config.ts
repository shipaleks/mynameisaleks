/**
 * i18n configuration — the single source of truth for locales.
 *
 * These constants are consumed both at build-config time (astro.config.mjs
 * imports `locales`/`defaultLocale` to wire the native i18n router) and at
 * runtime (schemas, layouts, the language switcher). Keep this file free of
 * `astro:*` imports so it stays importable from astro.config.mjs.
 *
 * Routing convention (docs/03 §4, docs/06 §5): `/en/…` and `/ru/…`,
 * `defaultLocale: 'en'`, `prefixDefaultLocale: true` — both locales are
 * always explicit, for symmetry.
 */

export const locales = ['en', 'ru'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/**
 * Endonyms — a language names itself the same way regardless of the reader's
 * locale, so these live here rather than in the per-locale UI dictionaries.
 * Used by the root language picker and the header language switcher.
 */
export const localeNames: Record<Locale, string> = {
  en: 'English',
  ru: 'По-русски',
};

/**
 * The owner's name per locale. Content, not UI copy, but structural enough to
 * keep in one place (header brand, root picker, future JSON-LD Person).
 */
export const authorName: Record<Locale, string> = {
  en: 'Aleksei Shipulin',
  ru: 'Алексей Шипулин',
};

/** Narrows an unknown route segment to a supported locale. */
export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'ru';
}

/** The other locale in the pair — the switcher's target language. */
export function otherLocale(lang: Locale): Locale {
  return lang === 'en' ? 'ru' : 'en';
}
