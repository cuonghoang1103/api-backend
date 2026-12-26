// Simulates clicking "Place order" across four server latencies,
// comparing a silent button against a guarded button with instant feedback.

const cases = [
  { label: 'Local toggle', latencyMs: 40, clicksMs: [0] },
  { label: 'Fast API save', latencyMs: 320, clicksMs: [0] },
  { label: 'Slow checkout', latencyMs: 1800, clicksMs: [0, 650, 1250] },
  { label: 'Report export', latencyMs: 12000, clicksMs: [0, 900, 2100, 3400] },
];

function fmtMs(ms) {
  return ms.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function tier(ms) {
  if (ms <= 100) return 'up to 100 ms';
  if (ms <= 1000) return 'up to 1 s';
  if (ms <= 10000) return '1 to 10 s';
  return 'over 10 s';
}

function run(c, guarded) {
  let busyUntil = -1;
  let sent = 0;
  let blocked = 0;
  for (const t of c.clicksMs) {
    if (guarded && t < busyUntil) {
      blocked++;
      continue;
    }
    sent++;
    busyUntil = t + c.latencyMs;
  }
  return { visMs: guarded ? 16 : c.latencyMs, sent, dup: sent - 1, blocked };
}

for (const c of cases) {
  const s = run(c, false);
  const g = run(c, true);
  console.log(
    `${c.label.padEnd(13)} ${fmtMs(c.latencyMs).padStart(6)} ms (${tier(c.latencyMs)}) | silent: ${fmtMs(s.visMs)} ms, ${s.sent} req (${s.dup} dup) | guarded: ${fmtMs(g.visMs)} ms, ${g.sent} req (${g.blocked} blocked)`
  );
}
