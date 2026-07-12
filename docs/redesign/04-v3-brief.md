# V3 BRIEF — prompt for the next session (write round three)

> Копия промпта, переданного в новый чат 2026-07-12. Источник правды для v3.

---

You are working on the personal site of Aleksei Shipulin — repo
`/Users/shipaleks/Documents/Projects/mynameisaleks`, Astro 6, bilingual EN/RU,
project name **seraphimodality**, glyph **ꙮ** (live eyes: pupils track the
pointer, eyes blink). This is the THIRD design round. You must work fully
autonomously: the owner is away. You have explicit permission to use the
chrome-devtools MCP for testing, to spawn any agents, and to call the terminal
agent `codex` with model `gpt-5.6-sol` for mechanical implementation passes.
Do not push and do not open PRs; commit locally with conventional commits.

## 1. History — why round three exists

- **Round 1** (`feat/phase-0-1-mvp`): right ideas, bad craft. Measured:
  24 distinct text left-edges on home, 7 font sizes per page, reveal-gated
  content that produced giant voids, three AI-tell patterns on the first
  screen. Owner: «кривые отступы, несочетающиеся кегли, аляповатость».
- **Round 2** (`redesign/editorial-v2`, 10 commits, complete): built by the
  previous session with taste-skill v2 + impeccable. It fixed discipline
  (tokens-only lint at 0 for all production files, real heading ladder, one
  axis per page, Lighthouse A11y/BP/SEO/Agentic = 100) but the owner rejected
  the RESULT as **less attractive than desired**: «в целом аляповатость
  осталась… весь блог стал менее симпатичным и аккуратным, чем хотелось бы.
  Это не Gwern по типографике и совсем не Shopify Editions W26 /
  FlowTwin по анимациям и стилю — те гораздо изящнее и симпатичнее».
- **Round 3 (your job)**: the synthesis. Keep v2's precision infrastructure
  and discipline; raise the visual ambition to Editions/FlowTwin-grade
  elegance and choreography. v1 was gaudy, v2 was sterile; v3 must be
  REFINED AND ALIVE. Start from branch `redesign/editorial-v2`, create
  `redesign/v3` from it.

## 2. Owner's verbatim verdict on v2 (translate into requirements)

From the post page screenshot (dark theme) and a walk through the site:

1. **Floating headpiece**: «странная висящая в воздухе обложка» — the
   engraving band above the post title floats disconnected. Kill the floating
   band. Engravings must be ANCHORED or live at the page margins (see #4).
2. **Baseline bug**: «View as Markdown и /en/blog/hello-world.md на разных
   уровнях» — the eye+label and the mono path sit on different baselines.
   This class of misalignment is exactly what «аккуратность» means: fix it
   and add a numeric alignment audit to the verification loop.
3. **Italic hero name**: «Курсивное "Aleksei Shipulin" не выглядит очень
   красиво» — the home hero must not be italic. Find a display treatment
   that feels engraved/set, not swash.
4. **Engravings belong to the margins**: «гравюра на главной не нужна, либо
   должна быть не сверху, а тоже проступать в свободных местах на полях» —
   remove the halo-behind-masthead as implemented; build a system where
   engravings SURFACE in free margin space across pages (marginal
   illuminations of a manuscript), not as top banners.
5. **Etching system must generalize**: «Система вытравливания картинок
   хорошая, нужно научиться применять её к любым картинкам на странице.
   Примеров с графиками не увидел» — build one Etched/Engraved image
   component (mask/duotone painted with --ink, theme-aware) applied to ANY
   content image, AND design the etched dataviz style (charts as engravings;
   docs/03 allows Vega-Lite → Observable Plot → D3). Ship at least one demo
   chart in this style on a real page (experiments entry or dev bench).
6. **Kill the doors**: «Зачем нужны кнопки Lab и Blog на главной не понял,
   надо быстрее вести человека в контент» — remove the Blog/Lab door cards
   from home; lead straight into content (latest writing first); the rail
   already navigates sections.
7. **Rail becomes contents**: «должны быть подстраницы содержания, когда мы
   в разделе, особенно важно для блога, но и для остальных разделов контент
   можно сразу показывать» — inside a section the left rail shows that
   section's contents (blog: post list; experiments: entries; home/about:
   anchors). Design the states, keep it quiet.
8. **«По-русски» misaligned**: its left edge does not match the other rail
   items — align.
9. **Marginalia**: two things. (a) Bug: «маргиналия въехала в текст» — it
   must sit IN the margin, never colliding with the text column at any
   width. (b) REVERSAL of a v2 decision: the owner LIKED the page-curl
   distortion — «был эффект, когда книгу сканируют, и страница слегка
   изгибается ближе к корешку (правда, искажение было не в ту сторону)» —
   restore the scanned-page curl, but curving TOWARD THE SPINE (inward, to
   the text column), subtle and legible. The v2 law "text is never bent" is
   revoked by the owner for marginalia specifically.
10. **No dark panel on home**: «Не понятно, почему блок эксперименты тёмный —
    это не стильно, и тёмно-синие плашки в светлой теме выглядят некрасиво…
    при переходе внутрь раздела всё равно светлая тема — дисбаланс» — the
    ink-panel device on light covers is dead. Experiments on home render in
    the page theme.
11. **The bar**: Gwern-grade typography; Shopify Editions Winter '26 and
    FlowTwin (https://divine-roch-grounded-bf796e9a.koyeb.app/) grade
    animation and style — «те гораздо изящнее и симпатичнее». Study both
    before designing: the Editions reference lives locally at
    `~/Downloads/Shopify Editions _ Winter '26.html` (+`_files/`), its
    distilled analysis at `docs/01-reference-analysis.md`; FlowTwin is the
    owner's own project — open it in the browser and study its motion.

## 3. What is immutable (unchanged from both rounds)

- Name seraphimodality; glyph ꙮ with live eyes (the sign itself is never
  decorated); 3D portal on glyph click (`SpatialNav` scene + engine) — the
  owner likes its direction; do not redesign it, only don't break it.
- Palette formula: paper + ink + ONE electric violet + ornamental gold;
  theme strictly `prefers-color-scheme`, no toggle.
- Font roles (all OFL, self-hosted, Latin+Cyrillic): Cormorant (display),
  Cormorant SC (labels), Literata (body), Golos Text (UI), Marck Script
  (rare script accents), JetBrains Mono (code/agent strings).
- Tufte reading calm; the intensity gradient (expressive covers, calm
  reading); Byzantine-engraving art layer; agent readability (every page has
  an .md twin, llms.txt; visual work must never break the facade).
- Animation laws (docs/04 §0): transform/opacity/clip-path/filter only;
  entrances once; ambient drift ≤12px, period ≥6s, covers only;
  `prefers-reduced-motion` → fully static (central token neutralizer in
  tokens.css). GSAP is ALLOWED as a lazy island on covers only (docs/03) —
  v2 never used it; v3 may, to reach Editions-grade choreography.
- Never touch: `src/content/**` (all draft:true — prod build is empty, review
  in dev), `src/lib/*`, `src/scripts/*` (glyph + 3D engines),
  `MultiocularLogo.astro`, `public/art/*`, `astro.config.mjs`, dependencies
  outside the docs/03 list. i18n UI strings (`src/i18n/*.json`) are editable.
- Perf budgets: essay ≤100KB HTML w/o fonts, ≤4 font files/page, Lighthouse
  Perf/A11y ≥95, SEO 100 (v2 scored 100/100/100 — don't regress).
- Russian typographic dashes in RU text and ALL owner prose are untouchable.

## 4. What v2 built that you KEEP (infrastructure)

- Quality gates in `npm run check`: `scripts/check-css-discipline.mjs`
  (tokens-only lint, per-file ratchet baseline in
  `scripts/css-discipline-baseline.json`; production files are at 0 — keep
  them at 0; `--report` shows per-file step/space usage; `--update-baseline`
  after honest reductions) and `scripts/check-theme-sync.mjs` (dark block in
  tokens.css must mirror themes.css verbatim).
- Skills installed in `.claude/` (gitignored): `design-taste-frontend`
  (taste-skill v2) and `impeccable` (+ PostToolUse hook that auto-scans your
  edits). Vocabulary-conflict resolutions are documented in
  `docs/redesign/01-dials-and-read.md`: Cormorant and warm paper stay via
  identity-override (both skills reflex-reject them as defaults but both
  defer to committed brand identity); em-dash ban applies only to NEW
  English UI strings; numbered-section eyebrows and Label-as-heading stay
  banned (Label.astro throws on heading tags — keep the guard).
- v2 system laws that SURVIVE: type ladder roles (≤4 steps per viewport),
  semantic spacing aliases (--gap-hairline/inside/block/group), single
  vertical-rhythm owner, ≤3 text left-edges per viewport, accent =
  interactive only, body text = full --ink, radius law (10/4/999 — revisit
  numbers if the new direction needs it, but ONE documented law),
  reveal law: content is visible by default; choreography may hide-then-
  reveal ONLY when the script itself applies the initial state at runtime
  (no-JS/headless ⇒ visible), and reduced-motion ⇒ static.
- Process docs (READ THESE FIRST, in order): `CLAUDE.md`,
  `docs/00-vision.md`, `docs/01-reference-analysis.md`,
  `docs/02-design-system.md`, `docs/03-architecture.md` (allowed deps!),
  `docs/04-animation-spec.md` (the sanctioned motion catalog — v2 ignored
  it, which is part of why it feels plain; v3 should implement it),
  `docs/08-seraphimodality.md`, then the whole `docs/redesign/` folder
  (00-critique defect list D1–D17 with closures, 01-dials, 02-blueprint,
  03-decisions), plus `PRODUCT.md` and `DESIGN.md` at the root (update both
  as v3 decides differently).
- Useful v2 mechanics to reuse: `footerNarrow`/`footerWidth` props on
  BaseLayout (footer follows the page axis), `statusTone` on EntryCard
  (leaf for LIVE), adaptive `data-cols` (a grid never renders an empty
  cell), Russian plural helper for counters, mobile top-right language pill.

## 5. Method (hard-won lessons — follow them)

- Screenshots: chrome-devtools MCP against the user's real Chrome. Set size
  via `emulate` with `viewport: "1440x900x1"` (bare resize_page silently
  fails after mobile emulation). Astro dev toolbar is already disabled for
  the project (it photobombed round-1 baselines). Dev server: `npm run dev`
  → :4321 (check it's not already running). Matrix per surface: light/dark ×
  en/ru × 375/1440. Judge with your OWN eyes at 1440 AND zoomed crops for
  alignment; the owner catches single-pixel baseline drift.
- Numeric audit (do this per milestone, it caught what eyes missed): via
  `evaluate_script` collect distinct font sizes, letter-spacings, radii,
  text left-edges, and inter-section gaps; compare against the laws.
- codex delegation: mechanical rewrites only, from a written spec with an
  explicit file whitelist; `codex exec -m gpt-5.6-sol -s workspace-write
  -o /tmp/result.md "<prompt>"` from the repo root; review its diff
  yourself; it must not run npm install or touch git.
- Milestone rhythm: green `npm run check` + build → screenshot matrix →
  numeric audit → commit with the discipline counters in the message.
- Baseline screenshots of BOTH old rounds exist in `screens/M0-baseline/`
  (round 1, dev+toolbar caveat) and `screens/M4…M7/` (round 2).

## 6. Suggested shape of the work (you own the plan)

1. Read everything in §4-docs order; open Editions (local) and FlowTwin
   (URL) in the browser; extract a concrete motion/composition vocabulary
   from both (what makes them «изящнее»: choreographed staggered entrances,
   scroll-linked reveals, hover physics, generous-but-rhythmic spacing,
   type scale contrast).
2. Write a v3 design brief + updated blueprint (amend
   `docs/redesign/02-blueprint.md` or add 05-blueprint-v3.md): home
   composition without doors and without the dark panel, content-first;
   margin-engravings system; etched-image + etched-chart components;
   contextual rail contents; marginalia with inward page-curl; hero name
   treatment (non-italic); reading-page header without the floating band.
3. Implement in milestones with the gates (tokens → components → home →
   reading → listings → motion pass → polish). The MOTION pass is a
   first-class milestone this time: implement the docs/04 catalog (COV-*,
   CARD-*, READ-1 …) with GSAP island where it earns its place; every
   animation must answer "what does it communicate" and collapse under
   reduced-motion.
4. Verify like v2 did (Lighthouse on prod preview `npx astro preview
   --port 4325`, essay weight via temporarily un-drafting sample content,
   3D smoke: glyph click opens/closes with clean console), close with a
   report and the updated decision log.

## 7. Open questions already answered / still open

- Marginalia curl: RESTORED by owner decision, direction toward the spine.
- Dark panel on home: REMOVED by owner decision.
- Still open (don't decide silently): Latin «Head of Product Research» on
  the RU page — flag it again in your final report.

The goal, in the owner's own framing: a site that makes a visitor ask «how
was this made?» — Gwern's typographic care, Editions' compositional courage,
FlowTwin's motion elegance, on the seraphimodality identity, with round-2's
engineering discipline underneath. Не робей, но и не мельтеши.
