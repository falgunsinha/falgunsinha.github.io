// Hero attention map: a black causal-attention heatmap on the right, above the stats.
// Heads take turns shaping it while a query row sweeps down like tokens being generated.
const cv = document.getElementById('hero-attn') as HTMLCanvasElement | null;
const ctx = cv?.getContext('2d');

if (cv && ctx) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = cv.parentElement!;
  const stats = hero.querySelector('dl');
  const texts = [...hero.querySelectorAll<HTMLElement>('.eyebrow, h1, .btn-group')];
  const LV = 10; // shade levels
  let w = 0, h = 0, cell = 22, cols = 0, rows = 0, raf = 0, last = 0, acc = 0, t = 0, seen = true;

  // Sizes the canvas to the hero down to just above the stats.
  const layout = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const box = hero.getBoundingClientRect();
    h = Math.max(0, (stats ? stats.getBoundingClientRect().top - box.top : box.height) - 12);
    w = cv.clientWidth;
    cv.style.height = `${h}px`;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = w < 640 ? 16 : 22;
    cols = Math.floor(w / cell); rows = Math.floor(h / cell);
  };

  // Local, sink and strided heads for query i and key j (both 0..1).
  const heads = (i: number, j: number) => [
    Math.exp(-(((i - j) * 9) ** 2)),
    Math.exp(-j * 14) + 0.5 * Math.exp(-(((i - j) * 6) ** 2)),
    0.5 + 0.5 * Math.cos((i - j) * 40) * Math.exp(-(i - j) * 2),
  ];

  // Cell weight: blends heads in turn, masks the future and lifts the current query row.
  const weight = (r: number, c: number) => {
    const i = r / rows, j = c / cols;
    if (j > i + 0.02) return 0;
    const hs = heads(i, j), turn = (t / 5) % 3, a = Math.floor(turn), mix = turn - a;
    let v = hs[a] * (1 - mix) + hs[(a + 1) % 3] * mix;
    const d = Math.abs(i - ((t * 0.12) % 1));
    if (d < 0.06) v = Math.min(1, v * 1.6 + 0.25 * (1 - d / 0.06));
    return 0.08 + v * 0.62;
  };

  // Paints the mirrored grid, then clears it behind text and fades it above the stats.
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const paths = Array.from({ length: LV }, () => new Path2D());
    const ox = (w - cols * cell) / 2, gap = Math.max(2, cell * 0.12);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const lv = Math.min(LV - 1, Math.floor(weight(r, c) * LV));
        if (lv > 0) paths[lv].rect(ox + (cols - 1 - c) * cell, r * cell, cell - gap, cell - gap);
      }
    paths.forEach((p, i) => { ctx.fillStyle = `rgba(0,0,0,${((i + 0.5) / LV) * 0.75})`; ctx.fill(p); });

    const box = cv.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    for (const el of texts) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      for (const [pad, al] of [[20, 0.25], [8, 0.35]]) {
        ctx.globalAlpha = al;
        ctx.fillRect(r.left - box.left - pad, r.top - box.top - pad, r.width + pad * 2, r.height + pad * 2);
      }
    }
    ctx.globalAlpha = 1;
    const fade = ctx.createLinearGradient(0, h * 0.8, 0, h);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = fade; ctx.fillRect(0, h * 0.8, w, h * 0.2);
    ctx.globalCompositeOperation = 'source-over';
  };

  // Redraws about 20 times a second; plenty for a slow heatmap.
  const tick = (now: number) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (acc >= 0.05) { t += acc; acc = 0; draw(); }
    raf = requestAnimationFrame(tick);
  };

  // Runs only while the hero is visible, the tab is shown and motion is allowed.
  const run = () => {
    const on = seen && !document.hidden && !reduced;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  const redo = () => { layout(); draw(); };
  new ResizeObserver(redo).observe(hero);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  document.fonts?.ready.then(redo);
  redo();
}
