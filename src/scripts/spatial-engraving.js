/**
 * spatial-engraving.js — the engraved seraph and the ophan wheel (docs/08
 * §4-bis, 3D mode v3 «Серафим над фирмаментом»).
 *
 * Loaded lazily from spatial-nav.js on the first portal open (a second level
 * of laziness: pages pay 0 KB until the eye is clicked, and the burst is not
 * delayed by this chunk). Everything is built from the declarative master
 * splines in src/data/seraph-spec.json — the engraving rule is generated, not
 * drawn: ribs follow the form (spine→edge arcs with a phase shift, a feather's
 * vane), stroke thins and fades with stack depth, and a deterministic integer-
 * hash jitter plays the engraver's hand. No Math.random in geometry — the
 * composition is a composition (v2 law).
 *
 * Techniques and bans (docs/04 + v2 lessons): flat SVG layers inside the ONE
 * existing CSS-3D scene; only transform/opacity animate in the steady state;
 * stroke-dashoffset draw-in is a one-shot entrance; no filters on hatch
 * layers (Safari flattens preserve-3d); pointer-events: none everywhere.
 *
 * Degradation: ≤640px viewports get a single flat vignette behind the shelf
 * eye; weak devices get 2 hatch layers per wing, no draw-in, no breathing and
 * no inner wheel; a 40-frame guard drops the deepest layers and stops the
 * breathing if the real device still janks.
 */

import spec from '../data/seraph-spec.json';
import { rescanMultiocularEyes } from './multiocular-eyes.js';

const NS = 'http://www.w3.org/2000/svg';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let mounted = false;

/* ------------------------------------------------------------------ *
 * Geometry helpers
 * ------------------------------------------------------------------ */

const bez = ([p0, p1, p2, p3], t) => {
  const u = 1 - t;
  return {
    x: u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    y: u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  };
};

// The engraver's hand: deterministic integer-hash jitter in [-0.5, 0.5].
const jitter = (i, salt) => (((i * 2654435761 + salt * 40503) >>> 16) % 1000) / 1000 - 0.5;

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

/* ------------------------------------------------------------------ *
 * Wing hatching — layer k draws ribs k, k+K, k+2K…
 * ------------------------------------------------------------------ */

function buildWingLayer(wing, k, K) {
  const svg = svgEl('svg', { viewBox: wing.viewBox });
  svg.style.setProperty('--l', String(k));
  svg.dataset.l = String(k);
  for (let i = k; i < wing.ribs; i += K) {
    const t = i / (wing.ribs - 1);
    const a = bez(wing.spine, t);
    const b = bez(wing.edge, Math.min(1, t + 0.07)); // phase shift = feather vane
    const sag = wing.sag * Math.sin(Math.PI * t) * (1 + 0.35 * jitter(i, k));
    const nx = -(b.y - a.y);
    const ny = b.x - a.x;
    const nl = Math.hypot(nx, ny) || 1;
    const mx = (a.x + b.x) / 2 + (nx / nl) * sag;
    const my = (a.y + b.y) / 2 + (ny / nl) * sag;
    const path = svgEl('path', {
      d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      pathLength: '1',
    });
    path.style.setProperty('--d', String(i));
    if (i % 7 === 3) path.classList.add('sp-gild'); // gilded assist strokes
    svg.appendChild(path);
  }
  return svg;
}

// A simplified single eyelet (the ꙮ inventory, docs/08 §1.3): blink-only via
// the shared engine (data-mo-blink on the host svg; no pointer tracking —
// getScreenCTM is flattened under 3D transforms and would lie).
function buildEyelet(cx, cy, r) {
  const g = svgEl('g', { class: 'mo-eye', 'data-cx': cx, 'data-cy': cy, 'data-max': r * 0.3 });
  const lens = `M ${cx - r} ${cy} Q ${cx} ${cy - r * 0.72} ${cx + r} ${cy} Q ${cx} ${cy + r * 0.72} ${cx - r} ${cy} Z`;
  g.appendChild(svgEl('path', { class: 'mo-white', d: lens }));
  g.appendChild(svgEl('circle', { class: 'mo-pupil', cx, cy, r: (r * 0.34).toFixed(1) }));
  g.appendChild(svgEl('path', { class: 'mo-lid', d: lens }));
  return g;
}

function buildWing(pair, side, K, skipDraw) {
  const wing = document.createElement('div');
  wing.className = 'sp-wing';
  wing.style.setProperty('--wx', `${pair.dx}px`);
  wing.style.setProperty('--wy', `${pair.dy}px`);
  wing.style.setProperty('--wz', `${pair.z}px`);
  wing.style.setProperty('--wrot', `${pair.rot}deg`);
  wing.style.setProperty('--wscale', String(pair.scale));
  wing.style.setProperty('--breathe', `${pair.breathe}s`);
  // Desynchronised breathing: sides half a period apart, never a metronome.
  wing.style.setProperty('--breathe-delay', side === 'l' ? '0s' : `${-pair.breathe / 2}s`);

  for (let k = 0; k < K; k += 1) wing.appendChild(buildWingLayer(spec.wing, k, K));

  // Eyelets live on the front layer, on the spine, blinking with the engine.
  const front = wing.firstElementChild;
  front.setAttribute('data-mo-blink', '');
  for (const t of spec.wing.eyes) {
    const s = bez(spec.wing.spine, t);
    const e = bez(spec.wing.edge, Math.min(1, t + 0.07));
    const cx = s.x + (e.x - s.x) * 0.24;
    const cy = s.y + (e.y - s.y) * 0.24;
    front.appendChild(buildEyelet(+cx.toFixed(1), +cy.toFixed(1), 14));
  }

  if (skipDraw) wing.classList.add('is-drawn');
  return wing;
}

/* ------------------------------------------------------------------ *
 * The glory — hatch rays IN FRONT of the eye (z +40): the Montfort trick
 * that sells the depth of everything behind it.
 * ------------------------------------------------------------------ */

function buildRays() {
  const { count, r1, r2 } = spec.rays;
  const size = r2 + 12;
  const svg = svgEl('svg', { viewBox: `${-size} ${-size} ${size * 2} ${size * 2}` });
  svg.classList.add('sp-rays-svg');
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + 0.13;
    const inner = r1 * (1 + 0.12 * jitter(i, 5));
    const outer = r2 * (1 + 0.18 * jitter(i, 9)) * (i % 2 ? 0.82 : 1);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const path = svgEl('path', {
      d: `M ${(cos * inner).toFixed(1)} ${(sin * inner).toFixed(1)} L ${(cos * outer).toFixed(1)} ${(sin * outer).toFixed(1)}`,
      pathLength: '1',
    });
    path.style.setProperty('--d', String(i));
    svg.appendChild(path);
  }
  return svg;
}

/* ------------------------------------------------------------------ *
 * The ophan — a wheel within a wheel, its rims full of eyes (Ez 1:18).
 * Two flat engraved rings in perpendicular planes; honest 3D, the same
 * geometry the v2 orbits already proved.
 * ------------------------------------------------------------------ */

function buildRingSvg(ring, salt) {
  const size = ring.r + 20;
  const svg = svgEl('svg', { viewBox: `${-size} ${-size} ${size * 2} ${size * 2}` });
  svg.setAttribute('data-mo-blink', '');
  svg.classList.add('sp-ring-svg');
  svg.appendChild(svgEl('circle', { class: 'sp-rim', cx: 0, cy: 0, r: ring.r, pathLength: '1' }));
  svg.appendChild(
    svgEl('circle', { class: 'sp-rim', cx: 0, cy: 0, r: ring.rInner, pathLength: '1' }),
  );
  // The tread: radial ticks with a jittered reach.
  for (let i = 0; i < ring.ticks; i += 1) {
    const angle = (i / ring.ticks) * Math.PI * 2;
    const reach = ring.rInner + (ring.r - ring.rInner) * (0.55 + 0.45 * Math.abs(jitter(i, salt)));
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tick = svgEl('path', {
      d: `M ${(cos * ring.rInner).toFixed(1)} ${(sin * ring.rInner).toFixed(1)} L ${(cos * reach).toFixed(1)} ${(sin * reach).toFixed(1)}`,
      pathLength: '1',
    });
    tick.style.setProperty('--d', String(i % 8));
    if (i % 7 === 3) tick.classList.add('sp-gild');
    svg.appendChild(tick);
  }
  // Eyes on the rim.
  const rEye = (ring.r + ring.rInner) / 2;
  for (let i = 0; i < ring.eyes; i += 1) {
    const angle = (i / ring.eyes) * Math.PI * 2 + 0.31;
    svg.appendChild(
      buildEyelet(
        +(Math.cos(angle) * rEye).toFixed(1),
        +(Math.sin(angle) * rEye).toFixed(1),
        (ring.r - ring.rInner) * 0.42,
      ),
    );
  }
  return svg;
}

function buildOphan(withInner, skipDraw) {
  const ophan = document.createDocumentFragment();
  const outer = document.createElement('div');
  outer.className = 'sp-ring sp-ring-outer';
  outer.style.setProperty('--spin', `${spec.ophan.outer.spin}s`);
  outer.appendChild(buildRingSvg(spec.ophan.outer, 3));
  if (skipDraw) outer.classList.add('is-drawn');
  ophan.appendChild(outer);
  if (withInner) {
    const inner = document.createElement('div');
    inner.className = 'sp-ring sp-ring-inner';
    inner.style.setProperty('--spin', `${spec.ophan.inner.spin}s`);
    inner.appendChild(buildRingSvg(spec.ophan.inner, 7));
    if (skipDraw) inner.classList.add('is-drawn');
    ophan.appendChild(inner);
  }
  return ophan;
}

/* ------------------------------------------------------------------ *
 * Mobile vignette — one flat sheet: the upper pair, simplified, behind
 * the shelf eye. The image without the volume, and without the cost.
 * ------------------------------------------------------------------ */

function mountFlatVignette(overlay) {
  const scene = overlay.querySelector('.sp-scene');
  if (!scene) return;
  const holder = document.createElement('div');
  holder.className = 'sp-vignette';
  holder.setAttribute('aria-hidden', 'true');
  const size = 430;
  const svg = svgEl('svg', { viewBox: `${-size} -640 ${size * 2} 660` });
  for (const flip of [1, -1]) {
    const g = svgEl('g', {
      transform: `scale(${flip} 1) translate(-396 -560) `,
    });
    const layer = buildWingLayer({ ...spec.wing, ribs: spec.vignette.ribs }, 0, 1);
    // buildWingLayer returns an <svg>; adopt its children into the group.
    while (layer.firstChild) g.appendChild(layer.firstChild);
    svg.appendChild(g);
  }
  holder.appendChild(svg);
  scene.prepend(holder);
  requestAnimationFrame(() => requestAnimationFrame(() => holder.classList.add('is-drawn')));
}

/* ------------------------------------------------------------------ *
 * Mount + degradation
 * ------------------------------------------------------------------ */

function degrade(overlay) {
  overlay.querySelectorAll('.sp-wing svg').forEach((layer) => {
    if (Number(layer.dataset.l) >= 2) layer.remove();
  });
  overlay.classList.add('sp-degraded'); // stops the breathing (component CSS)
}

export function mountEngraving(overlay) {
  if (mounted || !overlay) return;
  mounted = true;

  if (window.matchMedia('(max-width: 640px)').matches) {
    mountFlatVignette(overlay);
    rescanMultiocularEyes();
    return;
  }

  const scene = overlay.querySelector('.sp-scene');
  const seraphHost = overlay.querySelector('[data-spatial-seraph]');
  const raysHost = overlay.querySelector('[data-spatial-rays]');
  const ophanHost = overlay.querySelector('[data-spatial-ophan]');
  if (!scene || !seraphHost || !raysHost || !ophanHost) return;

  const weak =
    (navigator.hardwareConcurrency ?? 8) <= 4 || window.matchMedia('(any-pointer: coarse)').matches;
  const K = weak ? 2 : 3;
  const skipDraw = weak || reduced;

  const halves = { l: document.createElement('div'), r: document.createElement('div') };
  halves.l.className = 'sp-half sp-half-l';
  halves.r.className = 'sp-half sp-half-r';
  for (const side of ['l', 'r']) {
    for (const pair of spec.pairs) halves[side].appendChild(buildWing(pair, side, K, skipDraw));
    seraphHost.appendChild(halves[side]);
  }

  raysHost.appendChild(buildRays());
  ophanHost.appendChild(buildOphan(!weak, skipDraw));
  if (weak) overlay.classList.add('sp-degraded');

  // The self-engraving entrance: two frames after insertion so the initial
  // dashoffset state lands first, then the cascade runs root → tip.
  if (!skipDraw) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        seraphHost.classList.add('is-drawn');
        raysHost.classList.add('is-drawn');
        ophanHost.querySelectorAll('.sp-ring').forEach((ring) => ring.classList.add('is-drawn'));
      }),
    );
  } else {
    seraphHost.classList.add('is-drawn');
    raysHost.classList.add('is-drawn');
  }

  // New eyes joined the sign: let the blink scheduler see them.
  rescanMultiocularEyes();

  // Frame guard: 40 frames; a worst delta over two missed vsyncs → shed depth.
  if (!reduced) {
    let frames = 0;
    let prev = performance.now();
    let worst = 0;
    requestAnimationFrame(function probe(now) {
      worst = Math.max(worst, now - prev);
      prev = now;
      if ((frames += 1) < 40) requestAnimationFrame(probe);
      else if (worst > 34 && !weak) degrade(overlay);
    });
  }
}
