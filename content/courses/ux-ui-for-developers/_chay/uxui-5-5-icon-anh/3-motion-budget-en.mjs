// chay/3-motion-budget-en.mjs — Frame counts and cubic-bezier progress for UI transitions

function cubicAt(p1, p2, u) {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
}

function solveBezierY(x1, y1, x2, y2, targetX) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (cubicAt(x1, x2, mid) < targetX) lo = mid;
    else hi = mid;
  }
  return cubicAt(y1, y2, (lo + hi) / 2);
}

console.log('Duration  60 Hz frames  120 Hz frames  Role');
const durations = [
  { ms: 100, role: 'instant feedback (hover, focus)' },
  { ms: 180, role: 'small UI (dropdown, tooltip, tab)' },
  { ms: 250, role: 'panel, modal, drawer entering' },
  { ms: 600, role: 'sluggish for routine UI' },
];
for (const d of durations) {
  const f60 = Math.round(d.ms / (1000 / 60));
  const f120 = Math.round(d.ms / (1000 / 120));
  console.log(
    `${String(d.ms).padStart(4)} ms   ${String(f60).padStart(4)} frames   ${String(f120).padStart(4)} frames    ${d.role}`,
  );
}

console.log('');
console.log('Easing progress at 25%, 50%, 75% of elapsed time');
const curves = [
  { name: 'decelerate   (0, 0, 0.2, 1) ', p: [0, 0, 0.2, 1] },
  { name: 'CSS ease-out (0, 0, 0.58, 1)', p: [0, 0, 0.58, 1] },
  { name: 'linear       (0, 0, 1, 1)   ', p: [0, 0, 1, 1] },
  { name: 'accelerate   (0.4, 0, 1, 1) ', p: [0.4, 0, 1, 1] },
];
for (const c of curves) {
  const p25 = Math.round(solveBezierY(...c.p, 0.25) * 100);
  const p50 = Math.round(solveBezierY(...c.p, 0.5) * 100);
  const p75 = Math.round(solveBezierY(...c.p, 0.75) * 100);
  console.log(`${c.name}  25%: ${String(p25).padStart(2)}%  50%: ${String(p50).padStart(2)}%  75%: ${String(p75).padStart(2)}%`);
}
