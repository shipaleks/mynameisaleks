// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
// i18n routing (/en, /ru) is configured in a later task (T1.1); nothing here
// should block adding an `i18n` block to this config.
export default defineConfig({
  site: 'https://shipulin.md',
  integrations: [mdx(), sitemap()],
});
