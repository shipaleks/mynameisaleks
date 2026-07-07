import js from '@eslint/js';
import globals from 'globals';
import astro from 'eslint-plugin-astro';

/**
 * Flat config (ESLint 9). Content-schema and .md-pair checks are added by
 * later tasks (see docs/03 §5, §8); keep this array easy to extend.
 */
export default [
  {
    ignores: ['dist/**', '.astro/**', 'node_modules/**', 'public/**'],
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
