// Actual sessions, test forecast and next week as an ApexCharts line chart; loaded only when the Visitors section draws.
import ApexCharts from 'apexcharts';

export type Row = { d: string; actual?: number; forecast?: number; lo?: number; hi?: number };
const BLUE = '#3746f5', ORANGE = '#d94701', INK = '#475569', GRID = '#d3d6dc', MINOR = '#eceef2', FRAME = '#2b2f36';
const made = new WeakMap<HTMLElement, ApexCharts[]>();

// Line chart in the paper's style: boxed plot, labelled grid every 10, lighter lines between.
export function draw(el: HTMLElement, rows: Row[]) {
  made.get(el)?.forEach((c) => c.destroy());
  el.innerHTML = '<div></div>';
  const top = el.firstElementChild as HTMLElement;
  const x = (r: Row) => Date.parse(r.d);
  // ApexCharts leaves the last tick unlabelled, so the axis runs one empty day past the final date.
  const pad = { x: x(rows.at(-1)!) + 864e5, y: null };
  // Tens from 0 to at least 50, growing when the data is higher.
  const max = Math.max(50, Math.ceil(Math.max(...rows.map((r) => r.hi ?? r.actual ?? 0)) / 10) * 10);
  const font = getComputedStyle(el).fontFamily, label = { colors: INK, fontSize: '11px' };
  // Full dates every 4 days, widening when the days shown no longer fit the width.
  const from = x(rows[0]), fit = Math.max(2, Math.floor(el.clientWidth / 48)), ticks = Math.round((pad.x - from) / 864e5);
  const every = (v: string, t?: number, opts?: { w: { globals: { minX: number; maxX: number } } }) => {
    const at = t ?? Number(v), lo = opts?.w.globals.minX ?? from, hi = opts?.w.globals.maxX ?? pad.x;
    const gap = Math.max(4, Math.ceil((hi - lo) / 864e5 / fit)), day = Math.round((at - from) / 864e5);
    // The padding day after the last date stays unlabelled.
    if (day % gap || at > pad.x - 864e5 + 36e5) return '';
    return new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  };
  // Apex clips lines 2.5px outside the plot: cut them at the axes, then box the plot.
  const trim = (ctx: ApexCharts) => {
    const root = (ctx as unknown as { el: HTMLElement }).el;
    root.querySelectorAll<SVGRectElement>('clipPath[id^="gridRectMask"] rect, clipPath[id^="gridRectBarMask"] rect').forEach((r) => {
      if (r.dataset.cut) return;
      r.dataset.cut = '1';
      r.setAttribute('x', '0');
      r.setAttribute('y', '0');
      r.setAttribute('width', String(Math.max(0, +r.getAttribute('width')! - 5)));
      r.setAttribute('height', String(Math.max(0, +r.getAttribute('height')! - 5)));
    });
    const { gridWidth: w, gridHeight: h } = (ctx as unknown as { w: { globals: { gridWidth: number; gridHeight: number } } }).w.globals;
    // A line is major when it sits on a multiple of 10.
    root.querySelectorAll<SVGLineElement>('.apexcharts-gridlines-horizontal line').forEach((l) => {
      const v = (max * (h - +l.getAttribute('y1')!)) / h, major = Math.abs(v / 10 - Math.round(v / 10)) < 0.02;
      l.setAttribute('stroke', major ? GRID : MINOR);
      l.style.strokeWidth = major ? '0.7px' : '0.4px';
    });
    const grid = root.querySelector('.apexcharts-grid');
    if (!grid || grid.querySelector('[data-frame]')) return;
    const add = (tag: string, at: Record<string, string>) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(at)) e.setAttribute(k, v);
      grid.append(e);
    };
    add('path', { 'data-frame': '1', d: `M0 0V${h}H${w}`, fill: 'none', stroke: FRAME, 'stroke-width': '1' });
    // Short inward ticks on the left side at every grid division.
    const steps = max * 0.3;
    for (let k = 0; k <= steps; k++) {
      const y = String(h - (h * k) / steps), len = k % 3 ? 5 : 7;
      add('path', { d: `M0 ${y}h${len}`, stroke: FRAME, 'stroke-width': '0.3', fill: 'none' });
    }
  };
  const dates = { datetimeUTC: true, format: 'd MMM', formatter: every, rotate: 0, rotateAlways: false, trim: false, hideOverlappingLabels: false, style: { ...label, fontSize: '10px' } };
  const base = { fontFamily: font, background: '#fff', animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false } };
  const main = new ApexCharts(top, {
    chart: { ...base, id: 'main', type: 'line', height: el.clientHeight,
      events: { mounted: (ctx: ApexCharts) => trim(ctx), updated: (ctx: ApexCharts) => trim(ctx) } },
    series: [
      { name: 'Prediction interval', type: 'rangeArea', data: [...rows.map((r) => ({ x: x(r), y: r.lo === undefined ? null : [r.lo, r.hi] })), pad] },
      { name: 'Actual', type: 'line', data: [...rows.map((r) => ({ x: x(r), y: r.actual ?? null })), pad] },
      { name: 'Forecast', type: 'line', data: [...rows.map((r) => ({ x: x(r), y: r.forecast ?? null })), pad] },
    ],
    colors: [ORANGE, BLUE, ORANGE],
    stroke: { width: [0, 1, 1], dashArray: [0, 0, 4], curve: 'smooth' },
    fill: { type: 'solid', opacity: [0.18, 1, 1] },
    markers: { size: 0, hover: { size: 4, sizeOffset: 0 } },
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: { borderColor: GRID, strokeDashArray: 0, xaxis: { lines: { show: false } }, yaxis: { lines: { show: true } } },
    xaxis: { type: 'datetime', labels: dates, axisBorder: { show: false }, tickAmount: ticks, axisTicks: { show: false }, tooltip: { enabled: false } },
    // Labels on multiples of 10; the gridlines halfway between are unlabelled.
    yaxis: { min: 0, max, tickAmount: max * 0.3, axisBorder: { show: false }, labels: { formatter: (v: number) => (Math.abs(v % 10) < 0.01 || Math.abs(v % 10 - 10) < 0.01 ? String(Math.round(v)) : ''), style: label } },
    tooltip: {
      shared: true,
      intersect: false,
      x: { formatter: (v: number) => new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) },
      y: {
        formatter: (v: number | null) => {
          // Zero is a real bound, so only a missing value shows a dash.
          return v === null || v === undefined ? '–' : String(v);
        },
      },
    },
  });
  main.render();
  // Apex joins the two bounds with " - ", so an empty range would read "– - –".
  new MutationObserver(() =>
    el.querySelectorAll('.apexcharts-tooltip-text-y-value').forEach((n) => {
      if (/^–\s*-\s*–$/.test(n.textContent ?? '')) n.textContent = '–';
    }),
  ).observe(el, { childList: true, characterData: true, subtree: true });
  made.set(el, [main]);
}
