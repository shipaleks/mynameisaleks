#!/usr/bin/env node
/**
 * i18n-report — the translation backlog (docs/06 §5).
 *
 * Walks `src/content/<collection>/{en,ru}/**` and reports every entry whose
 * `translationKey` has no counterpart in the other locale. It is a report, not
 * a gate: it always exits 0 (an untranslated page is expected, not an error).
 *
 * Standalone Node — it cannot use the `astro:content` virtual module, so it
 * reads the markdown directly and pulls the few frontmatter fields it needs
 * with small regexes (no YAML dependency, per the fixed stack in docs/03).
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CONTENT_DIR = fileURLToPath(new URL('../src/content/', import.meta.url));
const COLLECTIONS = ['blog', 'essays', 'experiments', 'pages'];
const LOCALES = ['en', 'ru'];

/** Recursively collect `.md`/`.mdx` files under a directory (empty if absent). */
async function walk(dir) {
  let dirents;
  try {
    dirents = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const dirent of dirents) {
    const full = join(dir, dirent.name);
    if (dirent.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (/\.mdx?$/.test(dirent.name)) {
      files.push(full);
    }
  }
  return files;
}

/** Extract a single scalar frontmatter field from the leading `---` block. */
function frontmatterField(raw, field) {
  const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!block) return undefined;
  const match = block[1].match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
  if (!match) return undefined;
  return match[1].trim().replace(/^["']|["']$/g, '');
}

async function collect() {
  // key = `${collection}::${translationKey}` → { locales: Set, title, draft, mismatches }
  const entries = new Map();
  const warnings = [];

  for (const collection of COLLECTIONS) {
    for (const locale of LOCALES) {
      const dir = join(CONTENT_DIR, collection, locale);
      for (const file of await walk(dir)) {
        const raw = await readFile(file, 'utf8');
        const translationKey = frontmatterField(raw, 'translationKey');
        const declaredLang = frontmatterField(raw, 'lang');
        const title = frontmatterField(raw, 'title') ?? '(untitled)';
        const draft = frontmatterField(raw, 'draft') === 'true';

        if (!translationKey) {
          warnings.push(`missing translationKey: ${collection}/${locale} — ${title}`);
          continue;
        }
        if (declaredLang && declaredLang !== locale) {
          warnings.push(
            `lang mismatch: ${collection}/${locale} declares lang: ${declaredLang} — ${title}`,
          );
        }

        const key = `${collection}::${translationKey}`;
        const record = entries.get(key) ?? { collection, translationKey, byLocale: {} };
        record.byLocale[locale] = { title, draft };
        entries.set(key, record);
      }
    }
  }

  return { entries, warnings };
}

async function main() {
  const { entries, warnings } = await collect();

  const untranslated = [];
  for (const record of entries.values()) {
    const present = LOCALES.filter((l) => record.byLocale[l]);
    const missing = LOCALES.filter((l) => !record.byLocale[l]);
    if (missing.length > 0) {
      untranslated.push({ ...record, present, missing });
    }
  }

  console.log('i18n translation report');
  console.log('=======================');
  console.log(`collections: ${COLLECTIONS.join(', ')}`);
  console.log(`total translation keys: ${entries.size}`);
  console.log(`untranslated (missing a locale): ${untranslated.length}`);
  console.log('');

  if (untranslated.length === 0) {
    console.log('All translation keys have both locales. ✓');
  } else {
    const byCollection = new Map();
    for (const item of untranslated) {
      const list = byCollection.get(item.collection) ?? [];
      list.push(item);
      byCollection.set(item.collection, list);
    }
    for (const [collection, items] of byCollection) {
      console.log(`## ${collection}`);
      for (const item of items) {
        const has = item.present[0];
        const draft = item.byLocale[has]?.draft ? ' [draft]' : '';
        const title = item.byLocale[has]?.title ?? '';
        console.log(
          `  - ${item.translationKey}: has ${item.present.join('+')}, ` +
            `missing ${item.missing.join('+')}${draft} — "${title}"`,
        );
      }
      console.log('');
    }
  }

  if (warnings.length > 0) {
    console.log('warnings');
    console.log('--------');
    for (const warning of warnings) console.log(`  ! ${warning}`);
    console.log('');
  }
}

// Report only — never fail the build.
main();
