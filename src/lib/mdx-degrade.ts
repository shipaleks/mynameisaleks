/**
 * MDX → plain-markdown degradation (docs/03 §5.2).
 *
 * The `.md` twin of every page must be clean markdown, so any MDX component in
 * an `.mdx` source has to collapse to a meaningful textual equivalent. This is
 * done at the MDAST level (remark), never by regex: we parse with `remark-mdx`,
 * walk the tree replacing `mdxJsxFlowElement` / `mdxJsxTextElement` nodes via a
 * component → node map, drop MDX esm/expression nodes, then stringify.
 *
 * The map (`COMPONENT_MAP`) is the extension point: today it covers the
 * components that actually ship — Label, Hairline, Dingbat, Ordinal — and the
 * commented entries below show where Figure / Sidenote / VegaChart plug in when
 * they land. Adding a component here is all that a new degradation needs.
 *
 * This module is deliberately pure (string in → string out) and free of
 * `astro:*` imports so it can be unit-exercised in isolation.
 */

import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { toString as mdastToString } from 'mdast-util-to-string';

/* MDAST nodes are treated structurally; `@types/mdast` is not a project dep, so
 * we type them loosely (as `any`) rather than pull an extra dependency in. */
type Node = any;

/** Replaces a JSX component node with the node(s) that take its place. */
type Replacer = (node: Node) => Node | Node[] | null;

/** Phrasing (inline) node types — used to decide how to unwrap a flow element. */
const PHRASING = new Set([
  'text',
  'emphasis',
  'strong',
  'delete',
  'inlineCode',
  'link',
  'linkReference',
  'image',
  'imageReference',
  'break',
  'footnoteReference',
  'html',
]);

/** Engraving-glyph text equivalents for `<Dingbat name="…"/>` (docs/02 §3.4). */
const DINGBAT_GLYPH: Record<string, string> = {
  asterisk: '✳',
  cross: '✠',
  leaf: '❦',
  diamond: '◆',
};

/** Reads a string-valued (or simple expression) JSX attribute off a node. */
function attr(node: Node, name: string): string | undefined {
  const attrs = Array.isArray(node.attributes) ? node.attributes : [];
  const found = attrs.find((a: Node) => a && a.type === 'mdxJsxAttribute' && a.name === name);
  if (!found) return undefined;
  if (typeof found.value === 'string') return found.value;
  // Expression attribute, e.g. `n={3}` → use the raw expression source.
  if (found.value && typeof found.value === 'object' && 'value' in found.value) {
    return String(found.value.value);
  }
  return undefined;
}

/**
 * Wrap a replacement so it is valid where a *block* element stood: runs of
 * phrasing (inline) nodes become paragraphs, block nodes pass through. Bare
 * phrasing nodes at block level would otherwise be concatenated with no
 * separation by the markdown serializer.
 */
function blockify(input: Node | Node[] | null): Node[] {
  const nodes = input == null ? [] : Array.isArray(input) ? input : [input];
  const out: Node[] = [];
  let run: Node[] = [];
  const flush = () => {
    if (run.length > 0) {
      out.push({ type: 'paragraph', children: run });
      run = [];
    }
  };
  for (const node of nodes) {
    if (PHRASING.has(node.type)) run.push(node);
    else {
      flush();
      out.push(node);
    }
  }
  flush();
  return out;
}

/**
 * Component → replacement map. Each entry receives the JSX node (its children
 * already degraded) and returns the MDAST node(s) that replace it, or `null` to
 * drop it — as the *natural* content (phrasing or block); flow-vs-inline framing
 * is handled centrally in `transformNode`. Keep replacements plain markdown.
 */
const COMPONENT_MAP: Record<string, Replacer> = {
  // <Label>Rubric</Label> — a museum label is styled text; keep just the text.
  Label: (node) => node.children ?? [],

  // <Hairline/> (incl. the dingbat variant) — a horizontal rule.
  Hairline: () => ({ type: 'thematicBreak' }),

  // <Dingbat name="diamond"/> — the corresponding engraving glyph, as text.
  Dingbat: (node) => ({
    type: 'text',
    value: DINGBAT_GLYPH[attr(node, 'name') ?? 'diamond'] ?? DINGBAT_GLYPH.diamond,
  }),

  // <Ordinal n={3}/> — the zero-padded section numeral, as text.
  Ordinal: (node) => {
    const raw = attr(node, 'n') ?? '';
    const value = /^\d+$/.test(raw) ? raw.padStart(2, '0') : raw;
    return { type: 'text', value };
  },

  // ── Extension points (wire up when the component ships, docs/03 §5.2) ──
  // Figure:    <Figure src alt caption/> → image node + caption paragraph.
  // Sidenote:  <Sidenote>…</Sidenote>    → footnoteReference + definition.
  // VegaChart: <VegaChart spec="x.json"/> → link to the JSON spec + caption.
};

function isJsxElement(node: Node): boolean {
  return node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';
}

function isMdxNoise(node: Node): boolean {
  return (
    node.type === 'mdxjsEsm' ||
    node.type === 'mdxFlowExpression' ||
    node.type === 'mdxTextExpression'
  );
}

/** Depth-first transform of a child list, flattening array replacements. */
function transformChildren(children: Node[]): Node[] {
  const out: Node[] = [];
  for (const child of children) {
    const replaced = transformNode(child);
    if (replaced == null) continue;
    if (Array.isArray(replaced)) out.push(...replaced);
    else out.push(replaced);
  }
  return out;
}

function transformNode(node: Node): Node | Node[] | null {
  // Process children first so replacers see already-degraded content.
  if (Array.isArray(node.children)) {
    node.children = transformChildren(node.children);
  }

  if (isJsxElement(node)) {
    const name: string | undefined = node.name ?? undefined;
    const isFlow = node.type === 'mdxJsxFlowElement';
    let replacement: Node | Node[] | null;
    if (name && COMPONENT_MAP[name]) {
      replacement = COMPONENT_MAP[name](node);
    } else {
      // Unknown component: never leave raw JSX in `.md`. Unwrap to its children,
      // or fall back to its plain-text content.
      const children: Node[] = node.children ?? [];
      if (children.length > 0) replacement = children;
      else {
        const text = mdastToString(node);
        replacement = text ? { type: 'text', value: text } : null;
      }
    }
    // A flow element occupied block position, so its replacement must be blocks.
    return isFlow ? blockify(replacement) : replacement;
  }

  // Imports/exports and bare `{expressions}` have no plain-markdown meaning.
  if (isMdxNoise(node)) return null;

  return node;
}

/** remark plugin: run the degradation over the whole tree. */
function remarkDegrade() {
  return (tree: Node) => {
    tree.children = transformChildren(tree.children ?? []);
  };
}

/**
 * Degrade an MDX source string to plain markdown. Idempotent on plain markdown
 * input (there are simply no JSX/MDX nodes to replace).
 */
export async function degradeMdx(source: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkGfm)
    .use(remarkDegrade)
    .use(remarkStringify, { bullet: '-', rule: '-', fences: true, resourceLink: true })
    .process(source);
  return String(file).trim();
}
