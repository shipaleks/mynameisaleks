/**
 * check-theme-sync.mjs — verify that the two dark-theme palettes stay equal.
 */

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS_PATH = join(ROOT, 'src', 'styles', 'tokens.css');
const THEMES_PATH = join(ROOT, 'src', 'styles', 'themes.css');

/** Remove comments before locating blocks or parsing declarations. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, ' ');
}

/** Extract the contents of the block opened by a selector-pattern match. */
function extractBlock(source, pattern, label) {
  const match = pattern.exec(source);
  if (!match) throw new Error(`Could not find ${label}`);
  const open = source.indexOf('{', match.index);
  let depth = 0;
  let quote = null;
  for (let i = open; i < source.length; i += 1) {
    const char = source[i];
    if (quote) {
      if (char === '\\') i += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  throw new Error(`Unclosed ${label}`);
}

/** Parse a flat declaration block into a property/value map. */
function declarationMap(block, label) {
  const declarations = new Map();
  let start = 0;
  let depth = 0;
  let quote = null;
  for (let i = 0; i <= block.length; i += 1) {
    const char = block[i];
    if (quote) {
      if (char === '\\') i += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if ((char === ';' && depth === 0) || i === block.length) {
      const declaration = block.slice(start, i).trim();
      start = i + 1;
      if (!declaration) continue;
      const colon = declaration.indexOf(':');
      if (colon === -1) throw new Error(`Invalid declaration in ${label}: ${declaration}`);
      const property = declaration.slice(0, colon).trim();
      const value = declaration
        .slice(colon + 1)
        .replace(/\s+/g, ' ')
        .trim();
      if (declarations.has(property)) throw new Error(`Duplicate ${property} in ${label}`);
      declarations.set(property, value);
    }
  }
  return declarations;
}

try {
  const tokens = stripComments(readFileSync(TOKENS_PATH, 'utf8'));
  const themes = stripComments(readFileSync(THEMES_PATH, 'utf8'));

  const tokenDarkBlock = extractBlock(
    tokens,
    /\[data-theme\s*=\s*(['"])dark\1\]\s*\{/i,
    "[data-theme='dark'] in tokens.css",
  );
  const tokenLightBlock = extractBlock(
    tokens,
    /:root\s*,\s*\[data-theme\s*=\s*(['"])light\1\]\s*\{/i,
    ":root, [data-theme='light'] in tokens.css",
  );
  const mediaBlock = extractBlock(
    themes,
    /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{/i,
    '@media (prefers-color-scheme: dark) in themes.css',
  );
  const themeDarkBlock = extractBlock(
    mediaBlock,
    /:root:not\(\s*\[data-theme\]\s*\)\s*\{/i,
    ':root:not([data-theme]) in the dark media block',
  );

  const tokenDark = declarationMap(tokenDarkBlock, "tokens.css [data-theme='dark']");
  const tokenLight = declarationMap(tokenLightBlock, "tokens.css :root, [data-theme='light']");
  const themeDark = declarationMap(themeDarkBlock, 'themes.css dark fallback');
  themeDark.delete('color-scheme');

  const differences = [];
  const darkKeys = new Set([...tokenDark.keys(), ...themeDark.keys()]);
  for (const key of [...darkKeys].sort()) {
    if (!tokenDark.has(key)) {
      differences.push(`${key}: extra in themes.css (B = ${JSON.stringify(themeDark.get(key))})`);
    } else if (!themeDark.has(key)) {
      differences.push(
        `${key}: missing from themes.css (A = ${JSON.stringify(tokenDark.get(key))})`,
      );
    } else if (tokenDark.get(key) !== themeDark.get(key)) {
      differences.push(
        `${key}: value mismatch\n` +
          `    A tokens.css: ${JSON.stringify(tokenDark.get(key))}\n` +
          `    B themes.css: ${JSON.stringify(themeDark.get(key))}`,
      );
    }
  }

  for (const key of [...tokenDark.keys()].sort()) {
    if (!tokenLight.has(key))
      differences.push(`${key}: dark token is missing from the light token block`);
  }

  if (differences.length > 0) {
    console.error(`\n[check-theme-sync] ${differences.length} difference(s):`);
    for (const difference of differences) console.error(`  ✗ ${difference}`);
    process.exit(1);
  }

  console.log(`[check-theme-sync] OK — ${tokenDark.size} dark tokens mirrored.`);
} catch (error) {
  console.error(`[check-theme-sync] ${error.message}`);
  process.exit(1);
}
