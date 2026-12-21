// Actual sessions, test forecast and next week as an ApexCharts brush chart; loaded only when the Visitors section draws.
import ApexCharts from 'apexcharts';

export type Row = { d: string; actual?: number; forecast?: number; lo?: number; hi?: number };
const BLUE = '#008FFB', GREEN = '#00E396', INK = '#475569', GRID = '#e1e4ea', AXIS = '#97a2b5';
const made = new WeakMap<HTMLElement, ApexCharts[]>();

// Main chart with a small brush chart below it; the brush picks the days shown.
export function draw(el: HTMLElement, rows: Row[], brush = true) {
  made.get(el)?.forEach((c) => c.destroy());
  el.innerHTML = `<div></div>${brush ? '<div></div>' : ''}`;
  const [top, low] = Array.from(el.children) as HTMLElement[];
  const x = (r: Row) => Date.parse(r.d);
  // ApexCharts leaves the last tick unlabelled, so the axis runs one empty day past the final date.
  const pad = { x: x(rows.at(-1)!) + 864e5, y: null };
  // Steps of 5 from 0 to at least 50, growing in steps of 5 when the data is higher.
  const max = Math.max(50, Math.ceil(Math.max(...rows.map((r) => r.hi ?? r.actual ?? 0)) / 5) * 5);
  const font = getComputedStyle(el).fontFamily, label = { colors: INK, fontSize: '11px' };
  // Full dates on whole days only, spaced so they fit the days shown (3 apart at full range, closer when the slider zooms in).
  const from = x(rows[0]), fit = el.clientWidth > 560 ? 17 : 9, ticks = Math.round((pad.x - from) / 864e5);
  let n = ticks; // one tick per day shown, updated when the slider changes the range
  const every = (v: string, t?: number, opts?: { w: { globals: { minX: number; maxX: number } } }) => {
    const at = t ?? Number(v), lo = opts?.w.globals.minX ?? from, hi = opts?.w.globals.maxX ?? pad.x;
    const gap = Math.max(1, Math.ceil((hi - lo) / 864e5 / fit)), day = Math.round((at - from) / 864e5);
    // The padding day after the last date stays unlabelled.
    if (day % gap || at > pad.x - 864e5 + 36e5) return '';
    return new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  };
  // Apex clips the lines and band 2.5px outside the plot; cut them exactly at the axes.
  const trim = (ctx: ApexCharts) =>
    (ctx as unknown as { el: HTMLElement }).el.querySelectorAll<SVGRectElement>('clipPath[id^="gridRectMask"] rect, clipPath[id^="gridRectBarMask"] rect').forEach((r) => {
      if (r.dataset.cut) return;
      r.dataset.cut = '1';
      r.setAttribute('x', '0');
      r.setAttribute('y', '0');
      r.setAttribute('width', String(Math.max(0, +r.getAttribute('width')! - 5)));
      r.setAttribute('height', String(Math.max(0, +r.getAttribute('height')! - 5)));
    });
  const dates = { datetimeUTC: true, format: 'd MMM', formatter: every, rotate: 0, rotateAlways: false, trim: false, hideOverlappingLabels: false, style: { ...label, fontSize: '10px' } };
  const base = { fontFamily: font, background: 'transparent', animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false } };
  const main = new ApexCharts(top, {
    chart: { ...base, id: 'main', type: 'line', height: el.clientHeight - (brush ? 138 : 0),
      events: {
        mounted: (ctx: ApexCharts) => trim(ctx),
        updated: (ctx: ApexCharts, cfg?: unknown) => {
          trim(ctx);
          const { minX, maxX } = (cfg as { globals: { minX: number; maxX: number } }).globals;
          const days = Math.max(2, Math.round((maxX - minX) / 864e5));
          if (days === n) return;
          n = days;
          ctx.updateOptions({ xaxis: { tickAmount: n } }, false, false);
        },
      } },
    series: [
      { name: 'Prediction interval', type: 'rangeArea', data: [...rows.map((r) => ({ x: x(r), y: r.lo === undefined ? null : [r.lo, r.hi] })), pad] },
      { name: 'Actual', type: 'line', data: [...rows.map((r) => ({ x: x(r), y: r.actual ?? null })), pad] },
      { name: 'Forecast', type: 'line', data: [...rows.map((r) => ({ x: x(r), y: r.forecast ?? null })), pad] },
    ],
    colors: [GREEN, BLUE, GREEN],
    stroke: { width: [0, 1, 1], dashArray: [0, 0, 4], curve: 'straight' },
    fill: { type: 'solid', opacity: [0.14, 1, 1] },
    // Round dots with a white ring, as in the reference.
    markers: { size: [0, 3, 3], shape: 'circle', strokeWidth: 1.5, strokeColors: '#fff', hover: { sizeOffset: 0 } },
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: { borderColor: GRID, strokeDashArray: 0, xaxis: { lines: { show: false } }, yaxis: { lines: { show: true } } },
    xaxis: { type: 'datetime', labels: dates, axisBorder: { show: true, color: AXIS }, tickAmount: ticks, axisTicks: { show: false }, tooltip: { enabled: false } },
    // Zero is left off the axis labels.
    yaxis: { min: 0, max, tickAmount: max / 5, axisBorder: { show: true, color: AXIS }, labels: { formatter: (v: number) => (v ? String(Math.round(v)) : ''), style: label } },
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
  const charts = [main];
  main.render();
  if (brush) {
    const small = new ApexCharts(low, {
      chart: { ...base, id: 'brush', type: 'area', height: 114, brush: { target: 'main', enabled: true },
        // Opens on the last 30 days and the next 7.
        selection: { enabled: true, fill: { color: '#24292e', opacity: 0.03 }, stroke: { width: 1, dashArray: 3, color: '#24292e', opacity: 0.25 }, xaxis: { min: x(rows[Math.max(0, rows.length - 38)]), max: pad.x } } },
      series: [
        { name: 'Actual', data: [...rows.map((r) => ({ x: x(r), y: r.actual ?? null })), pad] },
        { name: 'Forecast', data: [...rows.map((r) => ({ x: x(r), y: r.forecast ?? null })), pad] },
      ],
      colors: [BLUE, GREEN],
      stroke: { width: 1, curve: 'straight' },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.91, opacityTo: 0.1 } },
      dataLabels: { enabled: false },
      legend: { show: false },
      grid: { borderColor: GRID, xaxis: { lines: { show: false } }, yaxis: { lines: { show: true } } },
      xaxis: { type: 'datetime', labels: dates, tickAmount: ticks, axisTicks: { show: false }, tooltip: { enabled: false } },
      yaxis: { min: 0, max, tickAmount: 2, labels: { show: false } },
      tooltip: { enabled: false },
    });
    small.render();
    charts.push(small);
  }
  // Apex joins the two bounds with " - ", so an empty range would read "– - –".
  new MutationObserver(() =>
    el.querySelectorAll('.apexcharts-tooltip-text-y-value').forEach((n) => {
      if (/^–\s*-\s*–$/.test(n.textContent ?? '')) n.textContent = '–';
    }),
  ).observe(el, { childList: true, characterData: true, subtree: true });
  made.set(el, charts);
}
