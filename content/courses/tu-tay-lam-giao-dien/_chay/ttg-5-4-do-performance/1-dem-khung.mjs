// Runs the 20-line slow-frame counter on five synthetic 50-frame traces
// (hand-crafted numbers to illustrate the algorithm, not live browser measurements).

function summarizeFrames(deltas, idleDeltas) {
  if (deltas.length < 12 || idleDeltas.length < 12) return null;
  const at = (s, q) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  const si = [...idleDeltas].sort((a, b) => a - b);
  const idleP50 = at(si, 0.5);
  const is30 = at(si, 0.9) / Math.max(1, at(si, 0.1)) < 1.3 && idleP50 > 25 && idleP50 < 36;
  const threshold = is30 ? idleP50 * 1.5 : 25;

  const sorted = [...deltas].sort((a, b) => a - b);
  const p50 = at(sorted, 0.5);
  const slow = deltas.filter((ms) => ms > threshold).length;
  const avg = deltas.reduce((sum, ms) => sum + ms, 0) / deltas.length;
  return {
    count: deltas.length,
    idleP50,
    p50,
    threshold,
    slowPct: (slow / deltas.length) * 100,
    max: sorted[sorted.length - 1],
    fps: 1000 / avg,
  };
}

const idle60 = Array.from({ length: 24 }, (_, i) => Number((16.5 + (i % 3) * 0.2).toFixed(1)));
const idle30 = Array.from({ length: 24 }, (_, i) => Number((33.2 + (i % 3) * 0.2).toFixed(1)));

// Synthetic 50-frame sample traces (not measured from a real device)
const traces = [
  {
    name: 'smooth-60hz   (sample: clean 60 Hz)',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => Number((16.4 + (i % 4) * 0.4).toFixed(1))),
  },
  {
    name: 'sticky-blur   (sample: blur spikes)',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => {
      if (i % 7 === 0) return 38.4;
      if (i % 7 === 3) return 29.2;
      return Number((17.0 + (i % 3) * 1.1).toFixed(1));
    }),
  },
  {
    name: 'layout-thrash (sample: 1 long task)',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => {
      if (i === 18) return 94.0;
      if (i % 8 === 2) return 31.5;
      return Number((16.8 + (i % 3) * 0.8).toFixed(1));
    }),
  },
  {
    name: 'stuck-30fps   (sample: 60 Hz stuck 33 ms)',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => Number((33.1 + (i % 3) * 0.3).toFixed(1))),
  },
  {
    name: 'battery-30hz  (sample: true 30 Hz screen)',
    idle: idle30,
    deltas: Array.from({ length: 50 }, (_, i) => Number((33.1 + (i % 3) * 0.3).toFixed(1))),
  },
];

for (const t of traces) {
  const r = summarizeFrames(t.deltas, t.idle);
  const verdict = r.slowPct >= 10 ? 'JANKY' : r.slowPct >= 3 ? 'BORDERLINE' : 'SMOOTH';
  console.log(
    `${t.name.padEnd(42)} | idle ${r.idleP50.toFixed(1).padStart(4)} ms | p50 ${r.p50.toFixed(1).padStart(4)} ms | limit ${r.threshold.toFixed(1).padStart(4)} ms | slow ${r.slowPct.toFixed(1).padStart(5)}% | max ${r.max.toFixed(1).padStart(4)} ms | ${Math.round(r.fps).toString().padStart(2)} fps | ${verdict}`
  );
}
