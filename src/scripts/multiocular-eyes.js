/**
 * multiocular-eyes.js — the eye engine of the ꙮ mark (docs/08 §1.2), ported
 * 1:1 from the owner's asset. One pointermove listener and one rAF loop serve
 * every `svg[data-mo-follow]` instance on the page; the loop parks itself
 * when all pupils settle, so an idle page costs zero frames. Blinks fire on a
 * random timer — one eye, or a whole sign in an 18 ms cascade.
 *
 * Reduced motion → the engine never starts: the sign stays fully static.
 */
export function initMultiocularEyes() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const eyes = [...document.querySelectorAll('svg[data-mo-follow] .mo-eye')].flatMap((g) => {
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
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
        blinking: false,
      },
    ];
  });
  if (eyes.length === 0) return;

  const signs = [...new Set(eyes.map((eye) => eye.svg))];

  let raf = 0;

  function tick() {
    let moving = false;
    for (const eye of eyes) {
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
      if (Math.random() < 0.18) {
        // The whole sign blinks — one random instance, eyes in a cascade.
        const svg = signs[Math.floor(Math.random() * signs.length)];
        eyes
          .filter((eye) => eye.svg === svg)
          .forEach((eye, index) => window.setTimeout(() => blink(eye), index * 18));
      } else {
        blink(eyes[Math.floor(Math.random() * eyes.length)]);
      }
      scheduleBlink();
    }, delay);
  })();
}
