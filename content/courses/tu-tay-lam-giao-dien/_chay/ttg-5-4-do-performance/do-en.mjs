// Runs the compact slow-frame counter on five synthetic 50-frame traces
// (hand-crafted sample numbers to illustrate the algorithm, not live measurements on your machine).

function summarizeFrames(deltas, idleDeltas) {
  const at = (s, q) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  const si = [...idleDeltas].sort((a, b) => a - b);
  const ip50 = at(si, 0.5);
  const is30 = at(si, 0.9) / Math.max(1, at(si, 0.1)) < 1.3 && ip50 > 25 && ip50 < 36;
  const limit = is30 ? ip50 * 1.5 : 25;
  const s = [...deltas].sort((a, b) => a - b);
  const p50 = at(s, 0.5);
  const slowPct = (deltas.filter((x) => x > limit).length / deltas.length) * 100;
  const fps = 1000 / (deltas.reduce((a, b) => a + b, 0) / deltas.length);
  return { idleP50: ip50, p50, limit, slowPct, maxMs: s[s.length - 1], fps: Math.round(fps) };
}

const idle60 = Array.from({ length: 24 }, (_, i) => Number((16.5 + (i % 3) * 0.2).toFixed(1)));
const idle30 = Array.from({ length: 24 }, (_, i) => Number((33.2 + (i % 3) * 0.2).toFixed(1)));

const traces = [
  {
    name: 'Clean 60 Hz trace',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => Number((16.4 + (i % 4) * 0.4).toFixed(1))),
  },
  {
    name: 'Sticky blurred bar (blur spikes)',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => {
      if (i % 7 === 0) return 38.4;
      if (i % 7 === 3) return 29.2;
      return Number((17.0 + (i % 3) * 1.1).toFixed(1));
    }),
  },
  {
    name: 'Layout thrashing (one long task)',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => {
      if (i === 18) return 94.0;
      if (i % 8 === 2) return 31.5;
      return Number((16.8 + (i % 3) * 0.8).toFixed(1));
    }),
  },
  {
    name: 'Stuck at 30 fps on a 60 Hz display',
    idle: idle60,
    deltas: Array.from({ length: 50 }, (_, i) => Number((33.1 + (i % 3) * 0.3).toFixed(1))),
  },
  {
    name: 'True 30 Hz battery-saver display',
    idle: idle30,
    deltas: Array.from({ length: 50 }, (_, i) => Number((33.1 + (i % 3) * 0.3).toFixed(1))),
  },
];

for (const t of traces) {
  const r = summarizeFrames(t.deltas, t.idle);
  const verdict = r.slowPct >= 10 ? 'Janky' : r.slowPct >= 3 ? 'Borderline' : 'Smooth';
  console.log(
    `${t.name}: idle ${r.idleP50.toFixed(1)} ms, median ${r.p50.toFixed(1)} ms, limit ${r.limit.toFixed(1)} ms, slow ${r.slowPct.toFixed(1)}%, max ${r.maxMs.toFixed(1)} ms, ${r.fps} fps (${verdict})`
  );
}
