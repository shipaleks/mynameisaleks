/**
 * check-css-discipline.mjs — ratcheted design-token discipline gate.
 *
 * Scans Astro style blocks and shared component CSS for hard-coded dimensions,
 * colours, and ad-hoc media-query breakpoints. Existing debt is recorded in a
 * per-file baseline; new debt fails the check.
 */

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const STYLES = join(SRC, 'styles');
const BASELINE_PATH = join(ROOT, 'scripts', 'css-discipline-baseline.json');

// trimmed in M2 blueprint
const ALLOWED_BREAKPOINTS = new Set([639, 640, 720, 899, 900, 1079, 1080, 1280]);
const EXCLUDED_STYLESHEETS = new Set(['tokens.css', 'themes.css', 'fonts.css']);

const DIMENSIONAL_PROPERTIES = new Set([
  'font-size',
  'letter-spacing',
  'line-height',
  'gap',
  'row-gap',
  'column-gap',
  'top',
  'right',
  'bottom',
  'left',
  'border-radius',
  'transition',
  'transition-duration',
  'transition-delay',
  'animation',
  'animation-duration',
  'animation-delay',
]);
const DIMENSION_LITERAL = /(^|[^\w.#-])(-?(?:\d+\.?\d*|\.\d+))([a-z%]+)(?![\w-])/gi;
const ALLOWED_LITERAL_UNITS = new Set(['%', 'vh', 'vw', 'dvh', 'svh', 'lvh', 'vmin', 'vmax', 'fr']);
const UNITLESS_NUMBER = /^-?(?:\d+\.?\d*|\.\d+)$/;
const COMMON_NAMED_COLOURS = new Set([
  'aliceblue',
  'aqua',
  'beige',
  'black',
  'blue',
  'brown',
  'coral',
  'cyan',
  'fuchsia',
  'gold',
  'gray',
  'green',
  'grey',
  'lime',
  'magenta',
  'maroon',
  'navy',
  'olive',
  'orange',
  'pink',
  'purple',
  'red',
  'silver',
  'teal',
  'violet',
  'white',
  'yellow',
]);

const args = new Set(process.argv.slice(2));
const updateBaseline = args.has('--update-baseline');
const report = args.has('--report');
const unknownArgs = [...args].filter((arg) => !['--update-baseline', '--report'].includes(arg));

if (unknownArgs.length > 0) {
  console.error(`[check-css-discipline] Unknown argument(s): ${unknownArgs.join(', ')}`);
  process.exit(2);
}

/** Recursively list files under `dir` matching `test`, as absolute paths. */
function walk(dir, test) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files.push(...walk(full, test));
    else if (test(name, full)) files.push(full);
  }
  return files;
}

/** Convert an absolute path to a stable repository-relative POSIX path. */
function relativePath(file) {
  return relative(ROOT, file).split(sep).join('/');
}

/** Remove block-comment text while retaining newlines and source offsets. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
}

/** Return 1-based line number at `index`. */
function lineAt(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/** Extract CSS chunks and their original line offsets from a source file. */
function cssChunks(file, source) {
  if (file.endsWith('.css')) return [{ css: source, startLine: 1 }];
  const chunks = [];
  const styleBlock = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  for (const match of source.matchAll(styleBlock)) {
    const contentIndex = match.index + match[0].indexOf(match[1]);
    chunks.push({ css: match[1], startLine: lineAt(source, contentIndex) });
  }
  return chunks;
}

/** Parse declaration-shaped `property: value;` entries from a CSS chunk. */
function declarations(css, startLine) {
  const clean = stripComments(css);
  const declaration = /(?:^|(?<=[;{}]))\s*([a-zA-Z-][\w-]*)\s*:\s*([^;{}]*);/gm;
  const parsed = [];
  for (const match of clean.matchAll(declaration)) {
    const propertyOffset = match[0].indexOf(match[1]);
    parsed.push({
      property: match[1].toLowerCase(),
      value: match[2].replace(/\s+/g, ' ').trim(),
      line: startLine + lineAt(clean, match.index + propertyOffset) - 1,
    });
  }
  return parsed;
}

/** Whether a property belongs to one of the dimension-controlled families. */
function isDimensionalProperty(property) {
  return (
    DIMENSIONAL_PROPERTIES.has(property) ||
    property.startsWith('margin') ||
    property.startsWith('padding') ||
    property.startsWith('inset') ||
    /^border(?:-[a-z]+)+-radius$/.test(property)
  );
}

/** Return the first forbidden length or duration literal, if present. */
function forbiddenDimensionalLiteral(property, value) {
  DIMENSION_LITERAL.lastIndex = 0;
  for (const match of value.matchAll(DIMENSION_LITERAL)) {
    const number = Number(match[2]);
    const unit = match[3].toLowerCase();
    if (number === 0 && unit === 'px') continue;
    if (number === 0 && (unit === 's' || unit === 'ms')) continue;
    if (ALLOWED_LITERAL_UNITS.has(unit)) continue;
    return `${match[2]}${match[3]}`;
  }

  if (property === 'line-height' && UNITLESS_NUMBER.test(value) && Number(value) !== 0) {
    return value;
  }
  return null;
}

/** Find balanced function calls by name and return their full text and body. */
function functionCalls(value, functionName) {
  const calls = [];
  const needle = `${functionName.toLowerCase()}(`;
  const lower = value.toLowerCase();
  let cursor = 0;
  while (cursor < value.length) {
    const start = lower.indexOf(needle, cursor);
    if (start === -1) break;
    if (start > 0 && /[\w-]/.test(value[start - 1])) {
      cursor = start + needle.length;
      continue;
    }
    let depth = 0;
    let quote = null;
    let end = -1;
    for (let i = start + functionName.length; i < value.length; i += 1) {
      const char = value[i];
      if (quote) {
        if (char === '\\') i += 1;
        else if (char === quote) quote = null;
        continue;
      }
      if (char === '"' || char === "'") quote = char;
      else if (char === '(') depth += 1;
      else if (char === ')') {
        depth -= 1;
        if (depth === 0) {
          end = i + 1;
          break;
        }
      }
    }
    if (end === -1) break;
    calls.push({
      full: value.slice(start, end),
      body: value.slice(start + needle.length, end - 1),
    });
    cursor = end;
  }
  return calls;
}

/** Split a function argument list on top-level commas. */
function splitArguments(body) {
  const parts = [];
  let start = 0;
  let depth = 0;
  let quote = null;
  for (let i = 0; i < body.length; i += 1) {
    const char = body[i];
    if (quote) {
      if (char === '\\') i += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (char === ',' && depth === 0) {
      parts.push(body.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(body.slice(start).trim());
  return parts;
}

/** Check that color-mix colour operands are tokens or transparent. */
function invalidColourMix(value) {
  for (const call of functionCalls(value, 'color-mix')) {
    const args = splitArguments(call.body);
    if (args.length < 3 || !/^in\s+/i.test(args[0])) return call.full;
    for (const operand of args.slice(1)) {
      // The mix share may be a numeric percentage or a var() (component APIs
      // like Etched expose ink strength as a custom property); the COLOUR
      // operand itself must still be a token or `transparent`.
      const colour = operand
        .replace(/\s+(?:\d+\.?\d*|\.\d+)%\s*$/, '')
        .replace(/\s+var\(\s*--[\w-]+\s*\)\s*$/, '')
        .trim();
      if (!/^(?:var\(\s*--[\w-]+\s*\)|transparent)$/i.test(colour)) return call.full;
    }
  }
  return null;
}

/** Whether named colour words have colour semantics for this property. */
function isColourProperty(property) {
  return (
    property === 'color' ||
    property === 'background' ||
    property === 'background-color' ||
    property === 'fill' ||
    property === 'stroke' ||
    property === 'box-shadow' ||
    property === 'text-shadow' ||
    property === 'outline' ||
    property === 'outline-color' ||
    property === 'caret-color' ||
    property === 'accent-color' ||
    property.startsWith('border') ||
    property.startsWith('text-decoration') ||
    property.startsWith('column-rule')
  );
}

/** Return the first forbidden colour literal, if present. */
function forbiddenColourLiteral(property, value) {
  const hex = value.match(/#[\da-f]{3,8}\b/i);
  if (hex) return hex[0];

  for (const name of ['rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'oklab']) {
    for (const call of functionCalls(value, name)) {
      let argumentsWithoutVars = call.body;
      for (const variable of functionCalls(call.body, 'var')) {
        argumentsWithoutVars = argumentsWithoutVars.replace(variable.full, ' ');
      }
      if (/\d/.test(argumentsWithoutVars)) return call.full;
    }
  }

  const colourMix = invalidColourMix(value);
  if (colourMix) return colourMix;

  if (isColourProperty(property)) {
    let literalText = value.replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, ' ');
    for (const functionName of ['var', 'url']) {
      for (const call of functionCalls(value, functionName)) {
        literalText = literalText.replace(call.full, ' ');
      }
    }
    for (const word of literalText.toLowerCase().matchAll(/[a-z]+/g)) {
      if (COMMON_NAMED_COLOURS.has(word[0])) return word[0];
    }
  }
  return null;
}

/** Find disallowed px values in @media conditions. */
function mediaViolations(css, startLine) {
  const clean = stripComments(css);
  const violations = [];
  const media = /@media\s*([^{}]*)\{/gi;
  for (const match of clean.matchAll(media)) {
    for (const px of match[1].matchAll(/(-?(?:\d+\.?\d*|\.\d+))px\b/gi)) {
      if (ALLOWED_BREAKPOINTS.has(Number(px[1]))) continue;
      violations.push({
        line: startLine + lineAt(clean, match.index + match[0].indexOf(px[0])) - 1,
        property: '@media',
        value: match[1].replace(/\s+/g, ' ').trim(),
        rule: `C — breakpoint ${px[0]} is not in ALLOWED_BREAKPOINTS`,
      });
    }
  }
  return violations;
}

/** Analyse one source file. */
function analyse(file) {
  const source = readFileSync(file, 'utf8');
  const violations = [];
  const scaleTokens = new Set();
  const spacingTokens = new Set();

  for (const chunk of cssChunks(file, source)) {
    const clean = stripComments(chunk.css);
    for (const match of clean.matchAll(/var\(\s*(--(?:step-|space-)[\w-]+)/g)) {
      if (match[1].startsWith('--step-')) scaleTokens.add(match[1]);
      else spacingTokens.add(match[1]);
    }

    for (const declaration of declarations(chunk.css, chunk.startLine)) {
      if (isDimensionalProperty(declaration.property)) {
        const literal = forbiddenDimensionalLiteral(declaration.property, declaration.value);
        if (literal) {
          violations.push({
            ...declaration,
            rule: `A — dimensional literal ${JSON.stringify(literal)}`,
          });
        }
      }

      const colour = forbiddenColourLiteral(declaration.property, declaration.value);
      if (colour) {
        violations.push({ ...declaration, rule: `B — colour literal ${JSON.stringify(colour)}` });
      }
    }
    violations.push(...mediaViolations(chunk.css, chunk.startLine));
  }

  return {
    violations,
    scaleTokens: [...scaleTokens].sort(),
    spacingTokens: [...spacingTokens].sort(),
  };
}

const astroFiles = walk(SRC, (name) => name.endsWith('.astro'));
const cssFiles = walk(
  STYLES,
  (name, full) => full.endsWith('.css') && !EXCLUDED_STYLESHEETS.has(name),
);
const files = [...astroFiles, ...cssFiles].sort((a, b) =>
  relativePath(a).localeCompare(relativePath(b)),
);
const results = new Map(files.map((file) => [relativePath(file), analyse(file)]));
const counts = Object.fromEntries(
  [...results].map(([file, result]) => [file, result.violations.length]),
);
const totalViolations = Object.values(counts).reduce((sum, count) => sum + count, 0);

if (updateBaseline) {
  writeFileSync(BASELINE_PATH, `${JSON.stringify(counts, null, 2)}\n`);
  console.log(
    `[check-css-discipline] OK — baseline updated for ${files.length} file(s), ` +
      `${totalViolations} violation(s).`,
  );
  process.exit(0);
}

let baseline = {};
if (existsSync(BASELINE_PATH)) {
  try {
    baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'));
  } catch (error) {
    console.error(`[check-css-discipline] Invalid baseline: ${error.message}`);
    process.exit(1);
  }
}

if (report) {
  console.log('[check-css-discipline] REPORT — per-file token usage:');
  for (const [file, result] of results) {
    const steps = result.scaleTokens.length > 0 ? result.scaleTokens.join(', ') : '—';
    const spaces = result.spacingTokens.length > 0 ? result.spacingTokens.join(', ') : '—';
    console.log(`  ${file}: ${result.violations.length} violation(s)`);
    console.log(`    step:  ${steps}`);
    console.log(`    space: ${spaces}`);
  }
}

const regressions = [...results].filter(
  ([file, result]) => result.violations.length > (baseline[file] ?? 0),
);
if (regressions.length > 0) {
  const regressionCount = regressions.reduce(
    (sum, [, result]) => sum + result.violations.length,
    0,
  );
  console.error(
    `\n[check-css-discipline] ${regressions.length} file(s) exceed baseline ` +
      `(${regressionCount} current violation(s)):\n`,
  );
  console.error('file:line | property | value | rule');
  console.error('----------|----------|-------|-----');
  for (const [file, result] of regressions) {
    for (const violation of result.violations) {
      console.error(
        `${file}:${violation.line} | ${violation.property} | ${violation.value} | ${violation.rule}`,
      );
    }
  }
  process.exit(1);
}

const reductions = new Map();
for (const [file, count] of Object.entries(baseline)) {
  const current = counts[file] ?? 0;
  if (current < count) reductions.set(file, { baseline: count, current });
}
if (reductions.size > 0) {
  console.log('[check-css-discipline] ratchet can be tightened: run --update-baseline');
  for (const [file, count] of reductions) {
    console.log(`  ${file}: ${count.baseline} → ${count.current}`);
  }
}

console.log(
  `[check-css-discipline] OK — ${files.length} file(s) scanned; ` +
    `${totalViolations} baseline violation(s).`,
);
