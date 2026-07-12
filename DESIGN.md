---
name: seraphimodality
description: Personal research site of Aleksei Shipulin — a many-eyed folio where Byzantine engraving meets an agent-readable web
colors:
  paper: "#f2efe6"
  paper-raised: "#faf8f1"
  paper-deep: "#e7e3d6"
  ink: "#1d1a2e"
  ink-soft: "#55516a"
  ink-faint: "#1d1a2e29"
  accent: "#5f2ee5"
  accent-hover: "#7126ff"
  leaf: "#2e7d5b"
  gild: "#8a6d1f"
  dark-paper: "#16131f"
  dark-paper-raised: "#262138"
  dark-paper-deep: "#100e17"
  dark-ink: "#e9e5d9"
  dark-ink-soft: "#a29dae"
  dark-accent: "#9d7bff"
  dark-gild: "#d4b06a"
typography:
  display:
    fontFamily: "Cormorant, 'Cormorant Fallback', Georgia, serif"
    fontSize: "clamp(3rem, 2.2rem + 3.6vw, 5.75rem)"
    fontWeight: 500
    lineHeight: 1.1
  headline:
    fontFamily: "Cormorant, 'Cormorant Fallback', Georgia, serif"
    fontSize: "clamp(2.07rem, 1.8rem + 1.4vw, 3.05rem)"
    fontWeight: 500
    lineHeight: 1.2
  title:
    fontFamily: "Cormorant, 'Cormorant Fallback', Georgia, serif"
    fontSize: "clamp(1.33rem, 1.24rem + 0.45vw, 1.56rem)"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Literata, 'Literata Fallback', Georgia, serif"
    fontSize: "clamp(1.06rem, 1rem + 0.3vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Cormorant SC', Georgia, serif"
    fontSize: "clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem)"
    fontWeight: 600
    letterSpacing: "0.09em"
  ui:
    fontFamily: "'Golos Text', 'Golos Text Fallback', Arial, sans-serif"
    fontSize: "clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem)"
    fontWeight: 400
  mono:
    fontFamily: "'JetBrains Mono', 'JetBrains Mono Fallback', monospace"
    fontSize: "clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem)"
    fontWeight: 400
  script:
    fontFamily: "'Marck Script', cursive"
    fontSize: "clamp(1.06rem, 1rem + 0.3vw, 1.25rem)"
    fontWeight: 400
rounded:
  inner: "4px"
  card: "10px"
  pill: "999px"
spacing:
  hairline-seam: "0.5rem"
  inside: "1rem"
  block: "2rem"
  group: "3rem"
  section: "clamp(5rem, 10vh, 8rem)"
components:
  entry-card:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "1.5rem"
  door-card:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "2rem"
  meta-label:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
  link:
    textColor: "{colors.accent}"
  status-live:
    textColor: "{colors.leaf}"
    typography: "{typography.label}"
  status-archived:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
---

## Overview

**Creative North Star: The Many-Eyed Folio.** A hand-set book from an impossible
scriptorium: warm paper, violet-black ink, one electric accent, gold reserved
for ornament. The site watches its reader back (the ꙮ glyph blinks and follows),
and a 3D celestial portal hides behind the sign. Expressiveness lives on covers;
reading pages are entirely calm (the "intensity gradient"). Every dimension
comes from tokens; components never hardcode values. The site is equally
readable by humans and LLM agents (every page has an .md twin) — both audiences
are first-class.

Anti-feel: SaaS landing templates, glassmorphism, purple gradients and glow,
stat-hero rows, numbered-section eyebrows, an eyebrow above every heading,
door-card navigation on the home page, dark ink panels on light covers,
floating headpiece banners above titles, an empty rail beside a section.

## Colors

Light theme is "paper", dark theme is "ink" — bound to `prefers-color-scheme`
only, no toggle. Formula: **paper + ink + one electric violet + ornamental
gold**. Raised planes are tinted paper (`paper-raised` #faf8f1, never pure
white) defined by a hairline edge (`ink` at 10% alpha), not by glare.
`accent` is strictly interactive (links, focus, active nav) — never status,
never decoration. Status colors: `leaf` for live, `ink-soft` for archived.
`gild` is ornament only (halos, dingbats, year markers) and never clickable.
Body text is always full `ink` (AAA ≥7:1 target); `ink-soft` only for meta and
short secondary lines. Local dark panes on light covers reuse dark tokens via
`data-theme="dark"` scoping; in dark theme those panes go deeper than the page
(`dark-paper-deep`), never lighter.

## Typography

Six OFL families by role, self-hosted, Latin+Cyrillic: Cormorant (display),
Cormorant SC (small-caps labels), Literata (body), Golos Text (UI sans),
Marck Script (rare handwritten accents), JetBrains Mono (code, agent URLs).
Fluid clamp() ladder `--step--2 … --step-5` with fixed roles: step-5 hero
display only (the home hero is set in REAL Cormorant SC small caps, upright,
`--tracking-display` — an engraved title page, never italic); step-4 page h1;
step-3 cover section h2 and listing year marks; step-2 prose h2 / cover h3;
step-1 leads, card and list titles, prose h3; step-0 body; step--1 captions,
sidenotes, contents lines; step--2 the FINE technical micro-label (Golos 500,
`--tracking-micro`, uppercase) for rail nav, kickers, tags, proof rows and
chart lettering — the contrast device against the large quiet serif. Budget:
at most 4 distinct steps per viewport (page hero may add a 5th on the first
screen). Small caps are for one-line labels and the hero name, never for
paragraphs.

## Elevation

Flat, print-like. Planes are separated by tinted background steps
(paper → paper-raised → paper-deep) and 1px hairline edges; the only shadow is
the sanctioned hover shadow on interactive cards (ink-tinted, two-layer), paired
with a ≤2px transform lift. No ambient shadows, no glass, no glow. Engravings
are applied as CSS masks filled with `ink` mixes, so art re-inks itself per
theme (chalk on the dark board).

## Components

- **entry-card** — listing/door plane: `paper-raised` + hairline `card-edge`,
  radius `card` (10px); adjoining edges inside a group tighten to `inner` (4px)
  by the corner law; whole card is the link target with visible focus ring;
  title `title` role, description body-size in `ink-soft` (max 2 lines by
  content, no mid-word clamping), status as small-caps label.
- **meta-label** — the museum label: small caps step--1, tracking 0.09em; used
  for meta rows (dates, roles, tags, provenance like "Utriusque Cosmi · 1617");
  NEVER a section heading; at most one label-eyebrow per 3 sections.
- **link** — accent color, 1px underline offset 0.15em; hover shifts to
  accent-hover; focus-visible ring uses accent.
- **year-ordinal** — listing chapter numeral: Cormorant step-3 in `gild`, no
  zero-padding.
- **marginalia** — italic Literata step--1 in `ink-soft` with a redrawn
  manicule ☞; sits in the right margin ≥1080px, below the lead otherwise.
  In-margin slips may carry the scanned-page curl (owner reversal, v3):
  a static ≤5° rotateY toward the spine with a `paper-deep` gutter shade;
  the curl flattens whenever the note leaves the margin.
- **margin-etching** — the marginal illumination: an alpha-masked engraving
  fragment painted with a quiet ink mix that surfaces in the free margin of
  a cover tier; ≤2 per page, anchored to its section, never absolute over
  text, hidden below 1080px; ambient drift only via the cover script behind
  the reduced-motion gate.
- **etched / etched-chart** — the etching treatment for ANY content image
  (duotone re-inks tonal material through `--etch-hi`/`--etch-lo`; mask
  paints line art with ink) and the engraved dataviz (static build-time SVG
  from declarative JSON: hairline grid, ink strokes, open-ring points,
  diagonal-hatch bars; palette ink + leaf + gild, never accent).
- **rail contents** — inside a section the left rail lists that section's
  own stream under the active nav item: sentence case at caption size on
  the same left edge, the ◉ eyelet on the open page; omitted only where it
  would duplicate the nav labels one-to-one (home).
- **llms-plaque** — agent affordance: full URL `shipulin.md/llms.txt` in mono
  step--1 inside a hairline box (radius `inner`), with copy action.
- **multiocular sign ꙮ** — the living mark: pupils track the pointer, eyes
  blink; the sign itself is never decorated or animated otherwise; click opens
  the 3D portal. Static under reduced motion.

## Do's and Don'ts

**Do:** derive every size, gap, radius, duration from tokens; give sections
real serif h2s; keep one vertical rhythm owner (margin-block-start of the next
section); keep ≤3 text left-edges per viewport; keep ≤2 decorative devices per
viewport ("would the page be worse without it?" — if not, drop it); honor
`prefers-reduced-motion` via the central token neutralizer; keep the .md facade
intact with any visual change; verify both themes and both locales at 375 and
1440 before calling a surface done.

**Don't:** gate content visibility behind reveal classes (entrance animations
enhance a visible default, `animation … both` triggered by `.is-in`); use
accent for non-interactive elements; set paragraphs in small caps or ink-soft;
use pure white or pure black anywhere; add numbered-section eyebrows ("01 ·
ABOUT"); build stat-hero rows (proof lives in prose or a single quiet label
line); use em-dashes in new English UI strings (Russian typography keeps its
grammatical тире); bend or mask live text in 3D; introduce radii outside the
4/10/999 law; animate layout properties (transform/opacity/clip-path/filter
only); exceed one middle-dot per line; let any breakpoint stray from
640/900/1080/1440.
