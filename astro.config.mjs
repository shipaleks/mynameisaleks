// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import { defaultLocale, locales } from './src/i18n/config.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://shipulin.md',
  // Home × about merge (11.07.2026): the résumé lives on the locale home.
  // Static build emits meta-refresh stubs (dev/preview parity); the real
  // 301s for production live in public/_redirects (Cloudflare Pages).
  redirects: {
    '/en/about': '/en/',
    '/ru/about': '/ru/',
  },
  // i18n routing (docs/03 §4): /en and /ru subpaths, both locales explicit
  // (prefixDefaultLocale). redirectToDefaultLocale is off so the root `/` is
  // served by our language picker (src/pages/index.astro) instead of an
  // automatic `/` → `/en/` redirect.
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      // Emit hreflang alternates for the en/ru pair in the sitemap (docs/03 §4).
      i18n: {
        defaultLocale,
        locales: { en: 'en', ru: 'ru' },
      },
      // Exclude the temporary sample pages (T0.3/T0.4; noindex, deleted before
      // launch) and the agent-facade artefacts (.md twins, llms.txt/llms-full):
      // the sitemap is for canonical HTML pages, not their machine mirrors.
      // The root `/` picker is excluded too: the sitemap i18n grouping would
      // classify it as `en` and emit two hreflang="en" alternates per cluster
      // (review finding, 07.07.2026); the picker declares its own x-default.
      filter: (page) =>
        page !== 'https://shipulin.md/' &&
        !page.includes('/font-sample') &&
        !page.includes('/tokens-sample') &&
        !page.endsWith('.md') &&
        !page.includes('/llms') &&
        !page.endsWith('/404/'),
    }),
  ],
});
