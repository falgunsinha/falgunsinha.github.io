// Negative binomial GLM for daily sessions. Only the calendar is fixed here; every effect is learned from the data.
const DAY = 864e5;
const RIDGE = 2; // holds effects with little evidence near zero

// Easter Sunday as UTC time (anonymous Gregorian algorithm).
function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// Nationwide German public holidays.
function holiday(t: number) {
  const d = new Date(t), md = `${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
  return ['1-1', '5-1', '10-3', '12-25', '12-26'].includes(md)
    || [-2, 1, 39, 50].some((k) => easter(d.getUTCFullYear()) + k * DAY === t);
}

// Intercept, Friday, weekend, holiday, peak hiring, 1–14 Dec, 15 Dec–5 Jan. May and November are the baseline.
function features(t: number) {
  const d = new Date(t), w = d.getUTCDay(), m = d.getUTCMonth() + 1, n = d.getUTCDate();
  const rest = (m === 12 && n >= 15) || (m === 1 && n <= 5);
  const peak = !rest && ((m <= 4) || (m >= 6 && m <= 10));
  return [1, +(w === 5), +(w === 0 || w === 6), +holiday(t), +peak, +(m === 12 && n < 15), +rest];
}

// Solves A·x = b by Gaussian elimination.
function solve(A: number[][], b: number[]) {
  const M = A.map((r, i) => [...r, b[i]]), n = b.length;
  for (let i = 0; i < n; i++)
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = M[r][i] / M[i][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  return M.map((r, i) => r[n] / r[i]);
}

const sum = (a: number[]) => a.reduce((t, v) => t + v, 0);
const median = (a: number[]) => {
  const s = [...a].sort((p, q) => p - q), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Smallest count whose negative binomial cumulative probability reaches p.
function quantile(mu: number, alpha: number, p: number) {
  const r = 1 / alpha;
  let k = 0, pk = (r / (r + mu)) ** r, total = pk;
  while (total < p && k < 1000) {
    pk *= ((k + r) / (k + 1)) * (mu / (r + mu));
    total += pk;
    k++;
  }
  return k;
}

// Fits log(mean) = features · beta. Spikes are capped so one busy day does not set the forecast.
function fit(t: number[], v: number[]) {
  const mid = median(v), cap = mid + 3 * Math.max(1, median(v.map((x) => Math.abs(x - mid))));
  const y = v.map((x) => Math.min(x, cap)), X = t.map(features), p = X[0].length;
  const beta = Array(p).fill(0);
  beta[0] = Math.log(sum(y) / y.length + 0.1);
  const mean = (x: number[]) => Math.exp(Math.max(-10, Math.min(10, sum(x.map((f, j) => f * beta[j])))));
  let alpha = 1; // extra spread beyond Poisson
  for (let round = 0; round < 5; round++) {
    // Newton steps on the penalised likelihood.
    for (let it = 0; it < 25; it++) {
      const mu = X.map(mean);
      const g = beta.map((b, j) => sum(X.map((x, i) => (x[j] * (y[i] - mu[i])) / (1 + alpha * mu[i]))) - (j ? RIDGE * b : 0));
      const H = beta.map((_, j) => beta.map((_, k) =>
        sum(X.map((x, i) => (x[j] * x[k] * mu[i]) / (1 + alpha * mu[i]))) + (j === k ? (j ? RIDGE : 1e-6) : 0)));
      const step = solve(H, g);
      step.forEach((s, j) => (beta[j] += Math.max(-1, Math.min(1, s))));
      if (step.every((s) => Math.abs(s) < 1e-6)) break;
    }
    const mu = X.map(mean);
    alpha = Math.max(0, sum(y.map((x, i) => (x - mu[i]) ** 2 - mu[i])) / sum(mu.map((m) => m * m)));
  }
  // The range uses the spread of the capped counts, so one-off spikes do not widen it.
  const spread = Math.max(1e-6, alpha);
  return (day: number) => {
    const m = mean(features(day));
    return { v: m, lo: quantile(m, spread, 0.1), hi: quantile(m, spread, 0.9) };
  };
}

// days: complete days, oldest first. Returns the forecast and 80% range for any date.
export const model = (days: { d: string; v: number }[]) => fit(days.map((x) => Date.parse(x.d)), days.map((x) => x.v));
