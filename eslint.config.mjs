import js from '@eslint/js';
import globals from 'globals';
import astro from 'eslint-plugin-astro';

/**
 * Flat config (ESLint 9). Content-schema and .md-pair checks are added by
 * later tasks (see docs/03 §5, §8); keep this array easy to extend.
 */
export default [
  {
    // `.ts` modules (i18n helpers, content schema) are type-checked by
    // `astro check` (tsc). ESLint has no TypeScript parser here — adding one is
    // a new dependency outside docs/03 — so it lints only JS/MJS and the plain
    // JS frontmatter of `.astro` files, and skips `.ts` sources.
    ignores: ['dist/**', '.astro/**', 'node_modules/**', 'public/**', '**/*.ts'],
  },
  js.configs.recommended,
  ...astro.configs['flat/recommended'],
  {
    // Browser-side code (Astro components, client scripts).
    files: ['**/*.{js,mjs,ts,astro}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
  },
  {
    // Build-time / Node config and scripts.
    files: ['*.config.{js,mjs}', 'scripts/**/*.{js,mjs}'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
];
