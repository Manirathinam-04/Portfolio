import { useEffect, useRef } from 'react';

const BRUSH = 143, DECAY = 0.016, FADE_FRAMES = 120;

/**
 * Cut-out portrait: black & white by default, painted in colour along the cursor trail.
 * Trail = soft mask; frame = bw·(1−mask) + colour·mask, so hair edges keep their opacity.
 */
export default function LiquidReveal({ src, alt = '' }) {
  const boxRef = useRef(null);
  const cvRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (min-width: 1024px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return undefined;
    const box = boxRef.current, canvas = cvRef.current, ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mk = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
    const [bwC, bwX] = mk(), [colC, colX] = mk(), [mask, mX] = mk(), [tmp, tX] = mk();
    const img = new Image();
    let W = 1, H = 1, radius = BRUSH * dpr, raf = 0, alive = true, last = null, idle = 999, running = false;
    const points = [];

    const fit = (x, grey) => {
      x.clearRect(0, 0, W, H);
      if (!img.naturalWidth) return;
      const s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      x.filter = grey ? 'grayscale(1) contrast(1.08)' : 'none';
      x.drawImage(img, (W - dw) / 2, H - dh, dw, dh);
      x.filter = 'none';
    };
    const clear = () => { ctx.clearRect(0, 0, W, H); mX.clearRect(0, 0, W, H); canvas.classList.remove('on'); };
    const measure = () => {
      const r = box.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
      for (const c of [canvas, bwC, colC, mask, tmp]) { c.width = W; c.height = H; }
      radius = BRUSH * dpr;
      fit(bwX, true); fit(colX, false); clear();
    };
    const stamp = (x, y) => {
      const g = mX.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.82)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      mX.globalCompositeOperation = 'source-over';
      mX.fillStyle = g; mX.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    };
    const render = () => {
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
      ctx.drawImage(bwC, 0, 0);
      ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(mask, 0, 0);
      tX.globalCompositeOperation = 'source-over'; tX.clearRect(0, 0, W, H); tX.drawImage(colC, 0, 0);
      tX.globalCompositeOperation = 'destination-in'; tX.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(tmp, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    };
    const frame = () => {
      if (!alive) return;
      const drawing = points.length > 0;
      idle = drawing ? 0 : idle + 1;
      if (idle >= FADE_FRAMES) { clear(); running = false; return; }
      const fade = drawing ? DECAY : Math.min(DECAY + idle * 0.004, 0.5);
      mX.globalCompositeOperation = 'destination-out'; mX.fillStyle = `rgba(0,0,0,${fade})`; mX.fillRect(0, 0, W, H);
      for (const p of points) stamp(p.x, p.y);
      points.length = 0;
      render(); canvas.classList.add('on');
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e) => {
      if (!img.naturalWidth) return;
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
      if (x < -radius || y < -radius || x > W + radius || y > H + radius) { last = null; return; }
      if (last) {
        const dx = x - last.x, dy = y - last.y, n = Math.min(Math.ceil(Math.hypot(dx, dy) / Math.max(radius * 0.3, 1)), 60);
        for (let i = 1; i <= n; i++) points.push({ x: last.x + (dx * i) / n, y: last.y + (dy * i) / n });
      } else points.push({ x, y });
      last = { x, y };
      if (!running) { running = true; idle = 0; raf = requestAnimationFrame(frame); }
    };
    img.onload = measure; img.src = src;
    const ro = new ResizeObserver(measure); ro.observe(box);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('pointermove', onMove); };
  }, [src]);

  return (
    <div className="fig" ref={boxRef}>
      <img src={src} alt={alt} decoding="async" fetchPriority="high" />
      <canvas ref={cvRef} aria-hidden="true" />
    </div>
  );
}
