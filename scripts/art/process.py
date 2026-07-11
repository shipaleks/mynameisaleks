#!/usr/bin/env python3
"""Engraving pipeline (docs/09 §4), Pillow edition.

Turns raw downloads in art/raw/ into the site's deliverables in public/art/:

  * mask mode  — the engraving baked into a LUMINANCE mask (white = line),
    edge-feathered with a radial fade; CSS paints it with a token
    (background-color: var(--ink) + mask-image), so both themes come free;
  * duotone    — tonal works (watercolours) and always-dark panels baked
    into token colours, optionally with the candlelight vignette.

Raw files are gitignored; this script + art/raw make every deliverable
reproducible. Run from the repo root:  python3 scripts/art/process.py
"""

from pathlib import Path

from PIL import Image, ImageChops, ImageOps

Image.MAX_IMAGE_PIXELS = None

RAW = Path('art/raw')
OUT = Path('public/art')

# Token colours (src/styles/tokens.css) — the only colours allowed here.
INK_DARK_PAPER = (0x16, 0x13, 0x1F)  # dark --paper
CHALK = (0xE9, 0xE5, 0xD9)  # dark --ink («мел»)
LIGHT_PAPER = (0xF2, 0xEF, 0xE6)  # light --paper
LIGHT_INK = (0x1D, 0x1A, 0x2E)  # light --ink


def level(im, lo=0.06, hi=0.94):
    """Linear levels: paper to white, stroke stays dense (docs/09 §4.1)."""
    lut = []
    for v in range(256):
        t = (v / 255 - lo) / (hi - lo)
        lut.append(round(min(1, max(0, t)) * 255))
    return im.point(lut)


def radial_fade(size, hold=0.62):
    """Alpha that holds full strength to `hold`, then falls to 0.

    Elliptical: x/y are normalised by their own half-axes, so non-square
    images (headpiece bands) get an oval vignette instead of a cut circle.
    """
    w, h = size
    fade = Image.new('L', size, 0)
    px = fade.load()
    cx, cy = (w - 1) / 2, (h - 1) / 2
    for y in range(h):
        for x in range(w):
            r = (((x - cx) / cx) ** 2 + ((y - cy) / cy) ** 2) ** 0.5
            if r <= hold:
                px[x, y] = 255
            elif r >= 1:
                px[x, y] = 0
            else:
                t = (r - hold) / (1 - hold)
                px[x, y] = round(255 * (1 - t) ** 2)
    return fade


def gray(name, crop=None, size=1600):
    im = Image.open(RAW / name).convert('L')
    if crop:
        im = im.crop(crop)
    im.thumbnail((size, size), Image.LANCZOS)
    return level(ImageOps.autocontrast(im, cutoff=1))


def save_webp(im, name, quality=80):
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / name, 'WEBP', quality=quality)
    print(f'{name}: {im.size[0]}x{im.size[1]}, {(OUT / name).stat().st_size // 1024} KB')


def mask(gray_im, fade_hold=0.62, gamma=1.6):
    """ALPHA mask (white RGB + line intensity in alpha), radially feathered.

    CSS mask-image defaults to match-source = alpha masking for rasters, so
    the alpha channel carries the engraving; gamma > 1 thins the midtones —
    only committed strokes survive the veil.
    """
    inverted = ImageOps.invert(gray_im)
    inverted = inverted.point([round((v / 255) ** gamma * 255) for v in range(256)])
    fade = radial_fade(inverted.size, hold=fade_hold)
    alpha = ImageChops.multiply(inverted, fade)
    rgba = Image.new('RGBA', inverted.size, (255, 255, 255, 0))
    rgba.putalpha(alpha)
    return rgba


def duotone(gray_im, shadows, highlights):
    return ImageOps.colorize(gray_im, black=shadows, white=highlights)


def vignette(im, strength=0.82):
    """Candlelight: multiply by a centred radial light (docs/09 §4.3)."""
    fade = radial_fade(im.size, hold=0.28)
    light = fade.point(lambda v: round(255 - strength * (255 - v)))
    black = Image.new('RGB', im.size, (0, 0, 0))
    return Image.composite(im, black, light)


# ------------------------------------------------------------------ #
# DORE-01 — Rosa Celeste: the ring of the Empyrean for the home halo.
# Crop squares on the burst of light; the void at the centre is where
# the ꙮ sign sits. Mask mode: both themes paint it with --ink.
d1 = gray('dore-01.jpg', crop=(18, 5, 838, 825), size=1600)
save_webp(mask(d1, fade_hold=0.55), 'dore-01-mask.webp')

# MAP-01 — Cellarius planisphere: the always-dark Lab panel background,
# baked to dark tokens in candlelight (subdued highlights, vignette).
m1 = gray('map-01.jpg', crop=(337, 85, 2597, 2345), size=1920)
save_webp(vignette(duotone(m1, INK_DARK_PAPER, (0xB8, 0xB0, 0x9C))), 'map-01-dark.webp', 70)

# EZEK-03 — Blake's wheels full of eyes for the 404. Tonal watercolour →
# two duotone bakes, one per theme.
e3 = gray('ezek-03.jpg', size=1200)
save_webp(duotone(e3, LIGHT_INK, LIGHT_PAPER), 'ezek-03-light.webp')
save_webp(duotone(e3, INK_DARK_PAPER, CHALK), 'ezek-03-dark.webp')

# HIER-02 — Fludd's mirror of the cosmos: the circular diagram cropped
# into a medallion for the who-I-am tier. Mask mode.
h2 = gray('hier-02.jpg', crop=(63, 1000, 1423, 2360), size=800)
save_webp(mask(h2, fade_hold=0.7), 'hier-02-mask.webp', 72)

# MAP-02 — the starred hemisphere with constellation figures: a headpiece
# band (заставка) over reading-page headers. Oval feather baked in.
m2 = gray('map-02.jpg', crop=(500, 950, 2380, 1480), size=1800)
save_webp(mask(m2, fade_hold=0.5, gamma=1.7), 'map-02-band.webp', 72)

# MAP-01 (detail) — the inner planetary circle as the colophon stamp under
# the closing ◆ of every text.
m1s = gray('map-01.jpg', crop=(847, 595, 2087, 1835), size=700)
save_webp(mask(m1s, fade_hold=0.62, gamma=1.5), 'map-01-stamp.webp', 72)
