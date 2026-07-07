# scripts/

Build-time-only tooling. None of these run during `npm run build`; they
regenerate committed assets and are invoked by hand when inputs change.

## build-fonts.sh — font subsetting pipeline (T0.3)

Regenerates the self-hosted `public/fonts/*.woff2` from upstream Google Fonts
variable TTFs (all OFL-1.1). Downloads, clamps variable axis ranges, subsets to
Latin-1 + Cyrillic + typographic punctuation, and re-encodes to woff2.

### Requirements (dev-only, OFL/open tooling)

```sh
pip install "fonttools[woff]" brotli
```

`fonttools` provides `pyftsubset` (subsetting → woff2) and
`fontTools.varLib.instancer` (axis clamping); `brotli` is the woff2 encoder.

### Run

```sh
bash scripts/build-fonts.sh
```

### What it produces (and why)

| Output | Family | Role | Axes | Notes |
|---|---|---|---|---|
| `cormorant.woff2` / `cormorant-italic.woff2` | Cormorant | Display | `wght 300:600` | drop Bold; Light→SemiBold cover display range |
| `literata.woff2` / `literata-italic.woff2` | Literata | Body | `wght 400:700`, `opsz=18` (pinned) | pin opsz to halve size so a 4-file essay page ≤ 220 KB |
| `golos-text.woff2` | Golos Text | Sans | `wght 400:700` | UI / labels / meta |
| `jetbrains-mono.woff2` | JetBrains Mono | Mono | `wght 400:700` | Regular + Bold for code |
| `marck-script.woff2` | Marck Script | Script | static | single weight, used sparingly |

Coverage per file: full EN + RU (Latin-1 + Cyrillic) plus dashes, curly quotes,
ellipsis, №, €, combining stress accents. Exact unicode ranges and the retained
OpenType feature list are in the script header.

### Budget check (see docs/03 §6: ≤ 4 files/page, ≤ 220 KB woff2/page)

- Trio typically loaded together (body roman + display + sans): **~141 KB**.
- Full essay page (body roman + body italic + sans + display, 4 files): **~193 KB**.

The script prints the trio total on completion.

### Metric-compatible fallbacks

`src/styles/fonts.css` pairs each family with a `<Family> Fallback` @font-face
(a local system font + `size-adjust` / `ascent-override` / `descent-override` /
`line-gap-override`) so CLS stays < 0.05 during `font-display: swap`. The
override percentages were computed with the capsize/fontaine algorithm from
`@capsizecss/metrics@4.1.0` data — the formula and inputs are documented in the
header of `src/styles/fonts.css`. Pairings: Cormorant→Times New Roman,
Literata→Georgia, Golos Text→Arial.

### Licenses

Every family is OFL-1.1 with full Cyrillic. Provenance URLs, per-font copyright
notices, and the full license text are in `public/fonts/LICENSES.md`.
