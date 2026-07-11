/**
 * spatial-nav.js — the engine of the celestial navigation mode (docs/08 §4 v2).
 *
 * Loaded via dynamic import on the FIRST click of the masthead eye, so pages
 * pay ~0 JS until the portal is asked for. The scene itself is pure CSS 3D;
 * this module:
 *   - opens/closes the overlay (burst-in from the eye, page fold behind),
 *   - builds the one-time decor: two star layers and the flock of loose
 *     book leaves (art-directed positions, not random — the composition is
 *     a composition),
 *   - drives the deep parallax: camera tilt + per-layer [data-depth] drift
 *     in one parked rAF loop,
 *   - handles Esc / eye click / empty-space click, inert behind, focus,
 *   - plays the departure flight before navigation.
 *
 * Reduced motion: no tilt, no parallax, no flight — CSS durations collapse
 * via tokens and the component neutralises its keyframe animations.
 */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let overlay = null;
let camera = null;
let toggle = null;
let lastFocus = null;
let built = false;
let engravingRequested = false;
let raf = 0;
let closeTimer = 0;

const TILT = 8; // degrees of camera swing
let tiltX = 0;
let tiltY = 0;
let targetX = 0;
let targetY = 0;
let depthLayers = [];

const behind = () => [...document.body.children].filter((el) => el !== overlay);

/* ------------------------------------------------------------------ *
 * Decor — built once, on first open.
 * ------------------------------------------------------------------ */

// Loose leaves of the exploded book: art-directed slots around the eye.
// nx/ny multiply the scene spreads, nz is px depth, w is the leaf width.
const LEAVES = [
  { nx: -1.55, ny: -0.9, nz: -320, nry: 32, nrz: -7, w: 64 },
  { nx: -0.62, ny: -1.35, nz: -240, nry: -14, nrz: 5, w: 52 },
  { nx: 0.6, ny: -1.5, nz: -360, nry: 18, nrz: -4, w: 72 },
  { nx: 1.55, ny: -1.05, nz: -260, nry: -28, nrz: 8, w: 56 },
  { nx: -1.7, ny: 0.25, nz: -200, nry: 24, nrz: 4, w: 48 },
  { nx: 1.72, ny: 0.35, nz: -300, nry: -20, nrz: -6, w: 66 },
  { nx: -1.15, ny: 1.35, nz: -340, nry: 16, nrz: -3, w: 58 },
  { nx: 0.1, ny: 1.62, nz: -280, nry: -8, nrz: 6, w: 50 },
  { nx: 1.3, ny: 1.3, nz: -220, nry: -26, nrz: -5, w: 62 },
];

function buildStars(container, count, seedShift) {
  for (let i = 0; i < count; i += 1) {
    const star = document.createElement('span');
    star.className = 'sp-star';
    // Deterministic quasi-random scatter (golden-angle hop) — stable and even.
    const a = (i + seedShift) * 137.508;
    star.style.left = `${(a % 100).toFixed(2)}%`;
    star.style.top = `${((a * 0.61803) % 100).toFixed(2)}%`;
    const size = 1 + ((i * 7 + seedShift) % 5) * 0.35;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.setProperty('--tw-dur', `${(1.8 + ((i * 3 + seedShift) % 6) * 0.45).toFixed(2)}s`);
    star.style.setProperty('--tw-delay', `${((i * 0.41 + seedShift) % 4).toFixed(2)}s`);
    container.appendChild(star);
  }
}

function buildDecor() {
  if (built) return;
  built = true;

  const [far, near] = overlay.querySelectorAll('[data-spatial-stars]');
  if (far) buildStars(far, 70, 3);
  if (near) buildStars(near, 36, 11);

  const pages = overlay.querySelector('[data-spatial-pages]');
  if (pages) {
    LEAVES.forEach((leaf, i) => {
      const slot = document.createElement('div');
      slot.className = 'sp-slot sp-slot-leaf';
      slot.style.cssText = `--nx:${leaf.nx}; --ny:${leaf.ny}; --nz:${leaf.nz}; --nry:${leaf.nry}; --d:${i % 5}`;
      const page = document.createElement('div');
      page.className = 'sp-leaf';
      page.style.setProperty('--w', `${leaf.w}px`);
      page.style.setProperty('--nrz', `${leaf.nrz}`);
      page.style.setProperty('--float-dur', `${(7 + ((i * 13) % 60) / 10).toFixed(1)}s`);
      slot.appendChild(page);
      pages.appendChild(slot);
    });
  }

  depthLayers = [...overlay.querySelectorAll('[data-depth]')];
}

/* ------------------------------------------------------------------ *
 * Parallax — camera tilt + layer drift, one parked loop.
 * ------------------------------------------------------------------ */

function tick() {
  tiltX += (targetX - tiltX) * 0.12;
  tiltY += (targetY - tiltY) * 0.12;
  camera.style.transform = `rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg)`;
  for (const layer of depthLayers) {
    const depth = Number(layer.dataset.depth) || 0;
    layer.style.transform = `translate3d(${(-tiltY * depth).toFixed(2)}px, ${(tiltX * depth).toFixed(2)}px, 0)`;
  }
  const settled = Math.abs(targetX - tiltX) < 0.01 && Math.abs(targetY - tiltY) < 0.01;
  raf = settled ? 0 : requestAnimationFrame(tick);
}

function wake() {
  if (!raf) raf = requestAnimationFrame(tick);
}

function onPointerMove(event) {
  const nx = event.clientX / window.innerWidth - 0.5;
  const ny = event.clientY / window.innerHeight - 0.5;
  targetY = nx * TILT * 2;
  targetX = -ny * TILT * 2;
  wake();
}

/* ------------------------------------------------------------------ *
 * Open / close / departure.
 * ------------------------------------------------------------------ */

function onKeydown(event) {
  if (event.key === 'Escape') closeSpatial();
}

function onOverlayClick(event) {
  // Pages navigate (with the flight below); everything else — the eye,
  // empty space — closes the portal.
  if (!event.target.closest('a[data-spatial-panel]')) closeSpatial();
}

function onPanelClick(event) {
  const panel = event.currentTarget;
  if (reduced) return; // navigate instantly
  event.preventDefault();
  panel.closest('.sp-slot')?.classList.add('is-departing');
  overlay.classList.add('is-leaving');
  window.setTimeout(() => location.assign(panel.href), 500);
}

export function openSpatial(overlayEl, toggleEl) {
  overlay = overlayEl;
  camera = overlay.querySelector('[data-spatial-camera]');
  toggle = toggleEl;
  lastFocus = document.activeElement;

  buildDecor();

  // The iris opens FROM the clicked sign: clip-path circle centred on it.
  const rect = toggleEl?.getBoundingClientRect?.();
  if (rect) {
    overlay.style.setProperty('--iris-x', `${rect.left + rect.width / 2}px`);
    overlay.style.setProperty('--iris-y', `${rect.top + rect.height / 2}px`);
  }

  // Second level of laziness: the engraving chunk arrives while the burst
  // plays, never before it (docs/08 §4-bis v3).
  if (!engravingRequested) {
    engravingRequested = true;
    requestAnimationFrame(() =>
      import('./spatial-engraving.js')
        .then((engraving) => engraving.mountEngraving(overlay))
        .catch(() => {}),
    );
  }

  window.clearTimeout(closeTimer);
  overlay.hidden = false;
  overlay.classList.remove('is-leaving');
  document.body.classList.add('spatial-lock');
  document.body.style.overflow = 'hidden';
  behind().forEach((el) => (el.inert = true));

  // Two frames so the un-hide lands before the burst transition.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      if (!reduced) {
        const flash = overlay.querySelector('[data-spatial-flash]');
        if (flash) {
          flash.classList.remove('is-on');
          void flash.offsetWidth; // restart the one-shot animation
          flash.classList.add('is-on');
        }
      }
    }),
  );

  overlay.querySelector('[data-spatial-close]')?.focus({ preventScroll: true });
  overlay.addEventListener('click', onOverlayClick);
  document.addEventListener('keydown', onKeydown);
  if (!reduced) window.addEventListener('pointermove', onPointerMove, { passive: true });
  overlay.querySelectorAll('a[data-spatial-panel]').forEach((panel) => {
    panel.addEventListener('click', onPanelClick);
  });
}

export function closeSpatial() {
  if (!overlay || overlay.hidden) return;
  overlay.classList.remove('is-open');
  document.removeEventListener('keydown', onKeydown);
  window.removeEventListener('pointermove', onPointerMove);
  overlay.removeEventListener('click', onOverlayClick);
  behind().forEach((el) => (el.inert = false));
  document.body.classList.remove('spatial-lock');
  document.body.style.overflow = '';

  const finish = () => {
    overlay.hidden = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    tiltX = tiltY = targetX = targetY = 0;
    if (camera) camera.style.transform = '';
    (lastFocus ?? toggle)?.focus?.({ preventScroll: true });
  };
  closeTimer = window.setTimeout(finish, reduced ? 0 : 450);
}
