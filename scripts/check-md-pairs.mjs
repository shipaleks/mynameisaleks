/**
 * check-md-pairs.mjs — agent-facade CI gate (docs/03 §5.5).
 *
 * Verifies, against a production build in `dist/`:
 *   1. every published content page has a valid `.md` twin (frontmatter + body);
 *   2. no orphan `.md` twin exists without a matching source entry;
 *   3. `llms.txt` and both `llms-full.<locale>.txt` dumps are present;
 *   4. every same-site link in `llms.txt` points at a file that actually exists.
 *
 * "Content pages" are the entries of the content collections (blog, essays,
 * experiments, pages); root `/`, locale homes, section indexes, feeds and
 * service pages are not content pages and are intentionally out of scope.
 *
 * The published set is derived from `src/content/` (mirroring the build's draft
 * exclusion and slug rules) so the check is independent of the very endpoint it
 * validates. If `dist/` is missing it runs `npm run build` first.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const CONTENT = join(ROOT, 'src', 'content');
const PUBLIC = join(ROOT, 'public');
const SITE_ORIGIN = 'https://shipulin.md';

// Must mirror src/lib/content.ts (SECTION_BY_COLLECTION + getSlugFromId).
const SECTION_BY_COLLECTION = {
  blog: 'blog',
  essays: 'essays',
  experiments: 'experiments',
  pages: '',
};
const COLLECTIONS = Object.keys(SECTION_BY_COLLECTION);
const LOCALES = ['en', 'ru'];
const DATE_PREFIX = /^\d{4}(-\d{2}){0,2}-/;

const errors = [];
const fail = (msg) => errors.push(msg);

/** Recursively list files under `dir` matching `test`, as absolute paths. */
function walk(dir, test) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full, test));
    else if (test(name, full)) out.push(full);
  }
  return out;
}

/** Extract the leading YAML frontmatter block, or '' if none. */
function frontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : '';
}

/** Minimal `draft:` reader — the only field we need to mirror prod filtering. */
function isDraft(source) {
  return /^draft:\s*true\s*$/m.test(frontmatter(source));
}

/**
 * The published content entries the prod build emits, as `{ url, mdPath }`.
 * `url` is the page URL (trailing slash); `mdPath` is its `.md` twin.
 */
function publishedEntries() {
  const entries = [];
  for (const collection of COLLECTIONS) {
    const base = join(CONTENT, collection);
    if (!existsSync(base)) continue;
    const files = walk(base, (name) => name.endsWith('.md') || name.endsWith('.mdx'));
    for (const file of files) {
      const rel = relative(base, file); // e.g. en/2026-iat-rlhf.md
      const lang = rel.split(/[/\\]/)[0];
      if (!LOCALES.includes(lang)) continue;
      if (isDraft(readFileSync(file, 'utf8'))) continue;
      const filename = rel
        .split(/[/\\]/)
        .pop()
        .replace(/\.(md|mdx)$/, '');
      const slug = filename.replace(DATE_PREFIX, '');
      const section = SECTION_BY_COLLECTION[collection];
      const url = section ? `/${lang}/${section}/${slug}/` : `/${lang}/${slug}/`;
      entries.push({ collection, url, mdPath: url.replace(/\/$/, '') + '.md' });
    }
  }
  return entries;
}

/** Map a same-site absolute URL to the dist file it should resolve to. */
function distFileForUrl(url) {
  const path = url.slice(SITE_ORIGIN.length) || '/';
  if (path.endsWith('/')) return join(DIST, path, 'index.html');
  return join(DIST, path);
}

// ── 0. Ensure a build exists ────────────────────────────────────────────────
if (!existsSync(DIST)) {
  console.log('[check-md-pairs] dist/ missing — running `npm run build`…');
  execFileSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
}

// ── 1. Every published content page has a valid `.md` twin ──────────────────
const entries = publishedEntries();
const expectedMd = new Set();
for (const { url, mdPath } of entries) {
  expectedMd.add(join(DIST, mdPath));
  const mdFile = join(DIST, mdPath);
  if (!existsSync(mdFile)) {
    fail(`Missing .md twin for content page ${url} (expected ${mdPath})`);
    continue;
  }
  const md = readFileSync(mdFile, 'utf8');
  if (!/^---\r?\n[\s\S]*?\r?\ncanonical:/m.test(md)) {
    fail(`.md twin ${mdPath} has no frontmatter/canonical block`);
  }
  // If the HTML page was emitted, confirm the pair advertises its twin.
  const htmlFile = join(DIST, url, 'index.html');
  if (existsSync(htmlFile)) {
    const html = readFileSync(htmlFile, 'utf8');
    if (!/rel="alternate"[^>]*type="text\/markdown"/.test(html)) {
      fail(`HTML page ${url} is missing its <link rel="alternate" type="text/markdown">`);
    }
  }
}

// ── 2. No orphan `.md` twin without a source entry ──────────────────────────
// `.md` files copied verbatim from public/ (e.g. font licences) are not twins.
const publicMd = new Set(
  walk(PUBLIC, (name) => name.endsWith('.md')).map((f) => join(DIST, relative(PUBLIC, f))),
);
const emittedMd = walk(DIST, (name) => name.endsWith('.md'));
for (const file of emittedMd) {
  if (publicMd.has(file)) continue;
  if (!expectedMd.has(file)) {
    fail(`Orphan .md file has no source content entry: /${relative(DIST, file)}`);
  }
}

// ── 3. llms.txt + per-locale full dumps exist ───────────────────────────────
const required = ['llms.txt', 'llms-full.en.txt', 'llms-full.ru.txt'];
for (const name of required) {
  if (!existsSync(join(DIST, name))) fail(`Missing agent-facade file: /${name}`);
}

// ── 4. Every same-site link in llms.txt resolves to a real file ─────────────
const llmsPath = join(DIST, 'llms.txt');
if (existsSync(llmsPath)) {
  const llms = readFileSync(llmsPath, 'utf8');
  const urls = new Set();
  // Markdown link targets `](url)` and any bare same-site URL.
  for (const m of llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) urls.add(m[1]);
  for (const m of llms.matchAll(new RegExp(`${SITE_ORIGIN}[^\\s,)]+`, 'g'))) urls.add(m[0]);
  for (const url of urls) {
    if (!url.startsWith(SITE_ORIGIN)) continue;
    const target = distFileForUrl(url.replace(/[.,]$/, ''));
    if (!existsSync(target)) {
      fail(`llms.txt references a missing file: ${url} → ${relative(DIST, target)}`);
    }
  }
}

// ── Report ──────────────────────────────────────────────────────────────────
if (errors.length > 0) {
  console.error(`\n[check-md-pairs] ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(
  `[check-md-pairs] OK — ${entries.length} content page(s) with .md twins; ` +
    `llms.txt + full dumps valid.`,
);
