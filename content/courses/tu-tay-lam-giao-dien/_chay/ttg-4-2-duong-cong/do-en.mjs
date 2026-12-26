import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');

function extractCurve(varName) {
  const re = new RegExp(`${varName}:\\s*cubic-bezier\\(\\s*([-\\d.]+)\\s*,\\s*([-\\d.]+)\\s*,\\s*([-\\d.]+)\\s*,\\s*([-\\d.]+)\\s*\\)`);
  const m = html.match(re);
  if (!m) throw new Error(`Missing ${varName}`);
  return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
}

function extractDuration(selector) {
  const re = new RegExp(`\\.${selector}\\s*\\{[^}]*transition-duration:\\s*(\\d+)ms`);
  const m = html.match(re);
  if (!m) throw new Error(`Missing duration for .${selector}`);
  return Number(m[1]);
}

function sampleCubic(x1, y1, x2, y2, tTime) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u) => ((ax * u + bx) * u + cx) * u;
  const sy = (u) => ((ay * u + by) * u + cy) * u;
  let lo = 0, hi = 1, u = tTime;
  for (let i = 0; i < 32; i++) {
    u = (lo + hi) / 2;
    if (sx(u) < tTime) lo = u; else hi = u;
  }
  return sy(u);
}

function peakInfo(c) {
  let maxY = 0;
  let maxSlope = 0;
  for (let i = 0; i <= 1000; i++) {
    const t = i / 1000;
    const y = sampleCubic(...c, t);
    if (y > maxY) maxY = y;
    if (i > 0) {
      const prev = sampleCubic(...c, (i - 1) / 1000);
      const slope = (y - prev) * 1000;
      if (slope > maxSlope) maxSlope = slope;
    }
  }
  return { maxY, maxSlope };
}

const rows = [
  ['Entering toast', '--ease-enter', 'toast-card'],
  ['Exiting card', '--ease-exit', 'dismiss-card'],
  ['Sliding tab thumb', '--ease-shift', 'tab-thumb'],
  ['Pin badge with bounce', '--ease-bounce', 'pin-badge'],
];

for (const [label, varName, cls] of rows) {
  const c = extractCurve(varName);
  const dur = extractDuration(cls);
  const p20 = sampleCubic(...c, 0.2) * 100;
  const p50 = sampleCubic(...c, 0.5) * 100;
  const p80 = sampleCubic(...c, 0.8) * 100;
  const { maxY, maxSlope } = peakInfo(c);
  const extra = maxY > 1.005 ? `, peaking at ${(maxY * 100).toFixed(1)}% before settling to 100%` : '';
  console.log(
    `${label} (${dur} ms): at 20% of time it covers ${p20.toFixed(1)}%, at halfway ${p50.toFixed(1)}%, at 80% of time ${p80.toFixed(1)}%; peak speed is ${maxSlope.toFixed(1)}x linear${extra}.`
  );
}
