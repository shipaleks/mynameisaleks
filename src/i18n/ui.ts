/**
 * UI dictionary helper — the only place components read interface strings.
 *
 * Rule (docs/03 §4, docs/06 §5): no UI strings hardcoded in components.
 * Import `t` (or `useTranslations`) and reference a key that exists in
 * BOTH dictionaries. The `Record<Locale, Record<UIKey, string>>` typing below
 * makes the compiler reject `ru.json` if it drifts out of key parity with the
 * canonical `en.json`.
 */

import { defaultLocale, type Locale } from './config';
import en from './en.json';
import ru from './ru.json';

/** Every valid dictionary key, derived from the canonical English dictionary. */
export type UIKey = keyof typeof en;

const dictionaries: Record<Locale, Record<UIKey, string>> = { en, ru };

/** Translate a UI key for a locale; falls back to the default locale, then the key. */
export function t(lang: Locale, key: UIKey): string {
  return dictionaries[lang]?.[key] ?? dictionaries[defaultLocale][key] ?? key;
}

/** Bind a locale once and get a `t`-like function (handy inside a component). */
export function useTranslations(lang: Locale) {
  return (key: UIKey): string => t(lang, key);
}
