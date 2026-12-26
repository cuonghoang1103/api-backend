// Computes exact cubic-bezier progress and velocity for common UI easing curves.
// Uses Newton-Raphson to invert x(t) = timeFraction, then evaluates y(t).

function cubicCoord(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function cubicDeriv(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * p1 + 6 * u * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

function solveBezierY(x, x1, y1, x2, y2) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 12; i++) {
    const err = cubicCoord(t, x1, x2) - x;
    if (Math.abs(err) < 1e-7) break;
    const d = cubicDeriv(t, x1, x2);
    if (Math.abs(d) < 1e-7) break;
    t -= err / d;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }
  return cubicCoord(t, y1, y2);
}

const curves = [
  { name: 'linear',        pts: [0.0, 0.0, 1.0, 1.0],  role: 'constant speed' },
  { name: 'css ease-out',  pts: [0.0, 0.0, 0.58, 1.0], role: 'CSS keyword (0,0,0.58,1)' },
  { name: '--ease-out',    pts: [0.0, 0.0, 0.2, 1.0],  role: 'Material enter (0,0,0.2,1)' },
  { name: '--ease-in',     pts: [0.4, 0.0, 1.0, 1.0],  role: 'Material exit (0.4,0,1,1)' },
  { name: '--ease-in-out', pts: [0.4, 0.0, 0.2, 1.0],  role: 'Material move (0.4,0,0.2,1)' },
];

const durMs = 240;
const marks = [0.25, 0.5, 0.75];

console.log(`Distance covered during a ${durMs} ms transition (cubic-bezier):`);
console.log('curve          at 60ms(25%)  at 120ms(50%)  at 180ms(75%)  role');
for (const c of curves) {
  const [x1, y1, x2, y2] = c.pts;
  const vals = marks.map((m) => (solveBezierY(m, x1, y1, x2, y2) * 100).toFixed(1).padStart(5) + '%');
  console.log(
    c.name.padEnd(14) +
    vals[0].padStart(12) +
    vals[1].padStart(15) +
    vals[2].padStart(15) +
    '  ' + c.role
  );
}
