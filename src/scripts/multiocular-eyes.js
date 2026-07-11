/**
 * multiocular-eyes.js — the eye engine of the ꙮ mark (docs/08 §1.2), ported
 * 1:1 from the owner's asset. One pointermove listener and one rAF loop serve
 * every `svg[data-mo-follow]` instance on the page; the loop parks itself
 * when all pupils settle, so an idle page costs zero frames. Blinks fire on a
 * random timer — one eye, or a whole sign in an 18 ms cascade.
 *
 * v3 additions (3D mode): `svg[data-mo-blink]` marks blink-only signs — their
 * eyes join the blink scheduler but never the pointer tracking (getScreenCTM
 * is flattened under 3D transforms; a wheel's eye following the cursor would
 * be a lie). `rescanMultiocularEyes()` re-collects the eye list after the
 * spatial engine mounts its runtime-built decor.
 *
 * Reduced motion → the engine never starts: every sign stays fully static.
 */

let eyes = [];
let signs = [];
let started = false;

function collect() {
  eyes = [
    ...document.querySelectorAll('svg[data-mo-follow] .mo-eye, svg[data-mo-blink] .mo-eye'),
  ].flatMap((g) => {
    const svg = g.closest('svg');
    const pupil = g.querySelector('.mo-pupil');
    const lid = g.querySelector('.mo-lid');
    if (!(g instanceof SVGGElement) || !svg || !pupil || !lid) return [];
    return [
      {
        svg,
        pupil,
        lid,
        cx: Number(g.dataset.cx),
        cy: Number(g.dataset.cy),
        max: Number(g.dataset.max),
        follow: svg.hasAttribute('data-mo-follow'),
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
        blinking: false,
      },
    ];
  });
  signs = [...new Set(eyes.map((eye) => eye.svg))];
}

/** Re-collect after runtime-built signs appear (the spatial engraving). */
export function rescanMultiocularEyes() {
  if (started) collect();
}

export function initMultiocularEyes() {
  if (started || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  started = true;
  collect();

  let raf = 0;

  function tick() {
    let moving = false;
    for (const eye of eyes) {
      if (!eye.follow) continue;
      eye.x += (eye.tx - eye.x) * 0.18;
      eye.y += (eye.ty - eye.y) * 0.18;
      if (Math.abs(eye.tx - eye.x) > 0.04 || Math.abs(eye.ty - eye.y) > 0.04) moving = true;
      eye.pupil.setAttribute('transform', `translate(${eye.x.toFixed(2)} ${eye.y.toFixed(2)})`);
    }
    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  const wake = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      for (const svg of signs) {
        if (!svg.hasAttribute('data-mo-follow')) continue;
        const ctm = svg.getScreenCTM();
        if (!ctm) continue; // hidden instance (e.g. inside a closed overlay)
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
        for (const eye of eyes) {
          if (eye.svg !== svg) continue;
          const dx = point.x - eye.cx;
          const dy = point.y - eye.cy;
          const distance = Math.hypot(dx, dy) || 1;
          const pull = Math.min(eye.max, distance * 0.18);
          eye.tx = (dx / distance) * pull;
          eye.ty = (dy / distance) * pull;
        }
      }
      wake();
    },
    { passive: true },
  );

  const rest = () => {
    for (const eye of eyes) {
      eye.tx = 0;
      eye.ty = 0;
    }
    wake();
  };
  document.addEventListener('mouseleave', rest);
  window.addEventListener('blur', rest);

  function blink(eye) {
    if (eye.blinking) return;
    eye.blinking = true;
    const duration = 190;
    const start = performance.now();
    eye.lid.style.opacity = '1';

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const scaleY = Math.sin(Math.PI * t);
      eye.lid.setAttribute(
        'transform',
        `translate(${eye.cx} ${eye.cy}) scale(1 ${scaleY.toFixed(4)}) translate(${-eye.cx} ${-eye.cy})`,
      );
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        eye.lid.style.opacity = '0';
        eye.lid.removeAttribute('transform');
        eye.blinking = false;
      }
    }
    requestAnimationFrame(frame);
  }

  (function scheduleBlink() {
    const delay = 900 + Math.random() * 3600;
    window.setTimeout(() => {
      if (eyes.length > 0) {
        if (Math.random() < 0.18) {
          // The whole sign blinks — one random instance, eyes in a cascade.
          const svg = signs[Math.floor(Math.random() * signs.length)];
          eyes
            .filter((eye) => eye.svg === svg)
            .forEach((eye, index) => window.setTimeout(() => blink(eye), index * 18));
        } else {
          blink(eyes[Math.floor(Math.random() * eyes.length)]);
        }
      }
      scheduleBlink();
    }, delay);
  })();
}
