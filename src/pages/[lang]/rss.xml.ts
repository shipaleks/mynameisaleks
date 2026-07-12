/**
 * `/{lang}/rss.xml` — per-locale feed (docs/03 §1, docs/06 §5): the merged
 * blog + essays stream of one locale, non-draft entries only (the PROD guard
 * lives in getPublishedEntries). Advertised via <link rel="alternate"
 * type="application/rss+xml"> in BaseLayout.
 */

import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { authorName, isLocale, locales, type Locale } from '../../i18n/config';
import { t } from '../../i18n/ui';
import { getEntryUrl, getPublishedEntries } from '../../lib/content';

export function getStaticPaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

const FEED_DESCRIPTION: Record<Locale, string> = {
  en: 'Essays and notes on HCI, AI and research craft — Aleksei Shipulin.',
  ru: 'Эссе и заметки об HCI, AI и исследовательском ремесле — Алексей Шипулин.',
};

export async function GET(context: APIContext) {
  const lang = context.params.lang;
  if (!isLocale(lang)) throw new Error(`rss.xml: unknown locale "${lang}"`);

  const [posts, essays] = await Promise.all([
    getPublishedEntries('blog', lang),
    getPublishedEntries('essays', lang),
  ]);
  const entries = [...posts, ...essays].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  return rss({
    title: `${t(lang, 'site.name')} — ${authorName[lang]}`,
    description: FEED_DESCRIPTION[lang],
    site: context.site ?? 'https://shipulin.md',
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.date,
      link: getEntryUrl(entry),
    })),
    customData: `<language>${lang}</language>`,
  });
}
