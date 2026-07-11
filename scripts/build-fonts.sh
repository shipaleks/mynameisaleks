#!/usr/bin/env bash
#
# build-fonts.sh — self-hosted font subsetting pipeline for shipulin.md (T0.3).
#
# This is a BUILD-TIME-ONLY asset tool. It is NOT wired into `npm run build`;
# it regenerates the committed woff2 subsets in public/fonts/ from the upstream
# Google Fonts variable TTFs. Run it only when a font role changes.
#
# Requirements (all OFL/open-source, install once, dev-only):
#   pip install "fonttools[woff]" brotli
# then:
#   bash scripts/build-fonts.sh
#
# What it does per font:
#   1. downloads the upstream variable TTF from github.com/google/fonts (OFL),
#   2. (variable fonts) clamps axis ranges with fontTools varLib.instancer to
#      drop unused weights / optical sizes and shrink the file,
#   3. subsets glyphs to Latin-1 + Cyrillic + typographic punctuation
#      (full EN + RU coverage) and re-encodes to woff2 with pyftsubset.
#
# Rationale for axis choices (see docs/02-design-system.md §1, docs/03 §6):
#   - Cormorant (display): wght 300:600 — Light/Regular/Medium/SemiBold cover
#     the "engraving" display range; Bold (700) is not used for display.
#   - Cormorant SC (small caps): static Medium (500) + SemiBold (600) — chosen
#     for small caps in lead paragraphs and labels; the two mid weights mirror
#     the display range. Cormorant SC ships only as static weights (no axes).
#   - Literata (body): opsz PINNED to 18, wght 400:700. Body text lives in a
#     narrow 17-25px band where the opsz=18 reading instance is the designed
#     value; pinning (vs keeping the 7-72 axis) roughly halves the file so a
#     realistic 4-file essay page (body roman + body italic + sans + display)
#     stays <= 220 KB. Trade-off: no `font-optical-sizing: auto`. Documented as
#     a deviation.
#   - Golos Text (sans): wght 400:700 — Regular..Bold cover UI/labels/meta.
#   - JetBrains Mono (mono): wght 400:700 — Regular + Bold for code.
#   - Marck Script (script): single static weight (no axes).
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/public/fonts"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

BASE="https://raw.githubusercontent.com/google/fonts/main/ofl"

# Latin-1 + Cyrillic + typographic punctuation. Merges Google Fonts' "latin"
# and "cyrillic" subset ranges (covers EN and RU completely, plus dashes,
# curly quotes, ellipsis, №, €, combining stress accents).
UNI="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+0304,U+0308,U+0329,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2000-206F,U+2074,U+20AC,U+2116,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"

# Keep only the OpenType features the design relies on (kerning, ligatures,
# contextual alternates, localization/marks, old-style + tabular figures).
FEAT='kern,liga,clig,calt,locl,mark,mkmk,ccmp,onum,pnum,tnum'

fetch() { curl -sfL --max-time 180 "$1" -o "$2"; }

# build <src.ttf> <dest.woff2> [instancer axis args...]
build() {
  local src="$1" dest="$2"; shift 2
  local work="$src"
  if [ "$#" -gt 0 ]; then
    work="$TMP/inst-$(basename "$dest").ttf"
    python3 -m fontTools.varLib.instancer "$src" "$@" -o "$work" >/dev/null
  fi
  pyftsubset "$work" \
    --unicodes="$UNI" \
    --flavor=woff2 \
    --layout-features="$FEAT" \
    --no-hinting \
    --output-file="$dest"
  printf '  %-24s %6d bytes\n' "$(basename "$dest")" "$(wc -c < "$dest")"
}

mkdir -p "$DEST"

echo "Downloading upstream variable TTFs..."
fetch "$BASE/cormorant/Cormorant%5Bwght%5D.ttf"             "$TMP/Cormorant.ttf"
fetch "$BASE/cormorant/Cormorant-Italic%5Bwght%5D.ttf"      "$TMP/Cormorant-Italic.ttf"
fetch "$BASE/cormorantsc/CormorantSC-Medium.ttf"           "$TMP/CormorantSC-Medium.ttf"
fetch "$BASE/cormorantsc/CormorantSC-SemiBold.ttf"         "$TMP/CormorantSC-SemiBold.ttf"
fetch "$BASE/literata/Literata%5Bopsz%2Cwght%5D.ttf"         "$TMP/Literata.ttf"
fetch "$BASE/literata/Literata-Italic%5Bopsz%2Cwght%5D.ttf"  "$TMP/Literata-Italic.ttf"
fetch "$BASE/golostext/GolosText%5Bwght%5D.ttf"             "$TMP/GolosText.ttf"
fetch "$BASE/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"      "$TMP/JetBrainsMono.ttf"
fetch "$BASE/marckscript/MarckScript-Regular.ttf"           "$TMP/MarckScript-Regular.ttf"

echo "Subsetting -> $DEST"
build "$TMP/Cormorant.ttf"            "$DEST/cormorant.woff2"        wght=300:600
build "$TMP/Cormorant-Italic.ttf"     "$DEST/cormorant-italic.woff2" wght=300:600
build "$TMP/CormorantSC-Medium.ttf"   "$DEST/cormorant-sc-medium.woff2"
build "$TMP/CormorantSC-SemiBold.ttf" "$DEST/cormorant-sc-semibold.woff2"
build "$TMP/Literata.ttf"            "$DEST/literata.woff2"         wght=400:700 opsz=18
build "$TMP/Literata-Italic.ttf"     "$DEST/literata-italic.woff2"  wght=400:700 opsz=18
build "$TMP/GolosText.ttf"           "$DEST/golos-text.woff2"       wght=400:700
build "$TMP/JetBrainsMono.ttf"       "$DEST/jetbrains-mono.woff2"   wght=400:700
build "$TMP/MarckScript-Regular.ttf" "$DEST/marck-script.woff2"

echo
echo "Trio typically loaded together (body + display + sans):"
TRIO=$(( $(wc -c < "$DEST/literata.woff2") + $(wc -c < "$DEST/cormorant.woff2") + $(wc -c < "$DEST/golos-text.woff2") ))
echo "  literata + cormorant + golos-text = $TRIO bytes ($((TRIO/1024)) KB, budget 220 KB)"
echo "Done."
