// Hero backdrop: three very dim, label-free LLM charts (convergence, eval, fine-tuning) that draw themselves in a slow loop.
export {};
const cv = document.getElementById('hero-charts') as HTMLCanvasElement | null;
const ctx = cv?.getContext('2d');

if (cv && ctx) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = cv.parentElement!;
  const N = 90, DIM = 0.2, LOOP = 12;
  const AMBER = '205,165,105', TEAL = '120,160,150';
  let w = 0, h = 0, raf = 0, last = 0, acc = 0, t = 0, seen = true;

  type Box = { x: number; y: number; w: number; h: number };
  type Fn = (x: number, i: number) => number;
  const rgba = (c: string, a: number) => `rgba(${c},${a})`;
  const rnd = (i: number, s: number) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };

  // Draws f (0..1, up) up to progress p: filled area, line and a dot on the head.
  const line = (b: Box, f: Fn, p: number, c: string, dash = false, da = 0.6) => {
    const n = Math.max(1, Math.floor(N * p));
    const px = (i: number) => b.x + (i / N) * b.w, py = (i: number) => b.y + (1 - f(i / N, i)) * b.h;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) (i ? ctx.lineTo(px(i), py(i)) : ctx.moveTo(px(i), py(i)));
    ctx.setLineDash(dash ? [4, 4] : []);
    ctx.strokeStyle = rgba(c, dash ? da : 1);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    if (dash) return;
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, rgba(c, 0.3)); g.addColorStop(1, rgba(c, 0));
    ctx.lineTo(px(n), b.y + b.h); ctx.lineTo(b.x, b.y + b.h);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.fillStyle = rgba(c, 1);
    ctx.beginPath(); ctx.arc(px(n), py(n), 2.5, 0, 7); ctx.fill();
  };

  const noise = (s: number, k: number): Fn => (_, i) => rnd(i, s) * k;
  const panels: { k?: number; draw: (b: Box, p: number) => void }[] = [
    { draw: (b, p) => {
      const base = (x: number) => 0.06 + 0.8 * Math.exp(-5 * x);
      line(b, base, p, TEAL, true, 1);
      line(b, (x, i) => base(x) + ((noise(3, 0.17)(x, i) + noise(3, 0.17)(x, i - 1)) / 2 + 0.025 * Math.sin(x * 28)) * (Math.exp(-2 * x) + 0.4), p, AMBER);
    } },
    { draw: (b, p) => {
      line(b, (x) => 0.3 + 0.18 * (1 - Math.exp(-4 * x)), p, AMBER, true);
      line(b, (x, i) => 0.32 + 0.52 * (1 - Math.exp(-4 * x)) + noise(2, 0.03)(x, i), p, TEAL);
    } },
    { k: 0.7, draw: (b, p) => {
      line(b, (x) => (x < 0.08 ? 0.04 + (x / 0.08) * 0.9 : 0.04 + 0.45 * (1 + Math.cos((Math.PI * (x - 0.08)) / 0.92))), p, TEAL);
    } },
  ];

  // Canvas covers the hero down to just above the stats.
  const layout = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const stats = hero.querySelector('dl'), box = hero.getBoundingClientRect();
    h = Math.max(0, (stats ? stats.getBoundingClientRect().top - box.top : box.height) - 12);
    w = cv.clientWidth;
    cv.style.height = `${h}px`;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // Charts stack in the middle column on desktop; two fill the width on small screens.
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const wide = w >= 1024, list = wide ? panels : panels.slice(0, 2), top = wide ? 88 : 24, gap = 22;
    const pw = wide ? Math.min(w * 0.3, 440) : w - 48, x0 = wide ? w * 0.42 : 24;
    const ph = Math.min(pw * 0.5, (h - top - 16 - gap * (list.length - 1)) / list.length);
    list.forEach((pn, i) => {
      const u = reduced ? 0.8 : ((t / LOOP + i * 0.2) % 1);
      const p = Math.min(1, u / 0.7), fade = Math.max(0, Math.min(1, u / 0.06, (1 - u) / 0.14));
      const x = x0, y = top + i * (ph + gap);
      ctx.globalAlpha = fade * DIM * (pn.k ?? 1);
      const b = { x, y, w: pw, h: ph };
      ctx.strokeStyle = rgba(TEAL, 0.3);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x, b.y + b.h); ctx.lineTo(b.x + b.w, b.y + b.h); ctx.stroke();
      pn.draw(b, reduced ? 1 : p);
    });
    ctx.globalAlpha = 1;
  };

  const tick = (now: number) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (acc >= 0.05) { t += acc; acc = 0; draw(); }
    raf = requestAnimationFrame(tick);
  };

  const run = () => {
    const on = seen && !document.hidden && !reduced;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  const redo = () => { layout(); draw(); };
  new ResizeObserver(redo).observe(hero);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  redo();
  run();
}
