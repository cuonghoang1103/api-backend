// Compute eye geometry, gaze lag, blink schedule, and contrast for Lesson 6.5 (EN).
const EYE_R = 12;
const PUPIL_R = 5;
const RIM_MARGIN = 2;
const MAX_OFFSET = EYE_R - PUPIL_R - RIM_MARGIN;
const EYES = [
  { name: 'Left eye', x: 136, y: 110 },
  { name: 'Right eye', x: 184, y: 110 },
];
const TARGET = { x: 264, y: 72 };
const FOLLOW_SPEED = 8;
const BLINK_CLOSE = 70;
const BLINK_OPEN = 110;
const MIN_OPEN = 0.08;
const MIN_GAP = 2200;
const MAX_GAP = 5400;
const DOUBLE_CHANCE = 0.22;
const DOUBLE_GAP = 260;

const fmt = (n, d = 2) => n.toFixed(d);

function clampOffset(dx, dy, maxDist) {
  const dist = Math.hypot(dx, dy);
  if (dist <= maxDist || dist === 0) return { x: dx, y: dy, dist };
  const ratio = maxDist / dist;
  return { x: dx * ratio, y: dy * ratio, dist };
}

function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function relLum(hex) {
  const v = hex.replace('#', '').match(/../g).map((h) => {
    const c = parseInt(h, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}

function contrast(a, b) {
  const l1 = relLum(a), l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const lines = [];
lines.push(
  `Maximum pupil offset: socket radius ${EYE_R} minus pupil radius ${PUPIL_R} minus ${RIM_MARGIN} rim margin equals ${MAX_OFFSET} SVG units.`
);

for (const eye of EYES) {
  const res = clampOffset(TARGET.x - eye.x, TARGET.y - eye.y, MAX_OFFSET);
  const len = Math.hypot(res.x, res.y);
  const sx = (res.x >= 0 ? '+' : '') + fmt(res.x);
  const sy = (res.y >= 0 ? '+' : '') + fmt(res.y);
  lines.push(
    `${eye.name} aiming at (264, 72): raw distance ${fmt(res.dist)}, clamped to (${sx}, ${sy}), vector length ${fmt(len)}.`
  );
}

const dt = 1 / 60;
const factor = Math.min(1, FOLLOW_SPEED * dt);
let cur = 0;
let f50 = 0, f90 = 0, f95 = 0;
for (let f = 1; f <= 120; f++) {
  cur += (1 - cur) * factor;
  if (!f50 && cur >= 0.5) f50 = f;
  if (!f90 && cur >= 0.9) f90 = f;
  if (!f95 && cur >= 0.95) f95 = f;
}
lines.push(
  `Gaze lag at 60 frames per second: each frame closes ${fmt(factor * 100, 1)}% of the remaining gap, hitting 50% in ${f50} frames (${Math.round(f50 * dt * 1000)} ms) and 95% in ${f95} frames (${Math.round(f95 * dt * 1000)} ms).`
);

const rand = makeRandom(6501);
const gaps = [];
let doubleArmed = false;
for (let i = 0; i < 6; i++) {
  if (doubleArmed) {
    gaps.push(DOUBLE_GAP);
    doubleArmed = false;
  } else {
    const gap = Math.round(MIN_GAP + rand() * (MAX_GAP - MIN_GAP));
    gaps.push(gap);
    doubleArmed = rand() < DOUBLE_CHANCE;
  }
}
lines.push(
  `First six blink intervals from seed 6501: ${gaps.map((g) => `${fmt(g / 1000, 2)} s`).join(', ')}.`
);
lines.push(
  `One blink lasts ${BLINK_CLOSE + BLINK_OPEN} ms: ${BLINK_CLOSE} ms closing, ${BLINK_OPEN} ms opening, leaving a ${fmt(EYE_R * 2 * MIN_OPEN)}-unit glowing slit.`
);
lines.push(
  `Pupil-to-socket contrast: ${fmt(contrast('#10241f', '#7ef2cb'))}:1 in light mode and ${fmt(contrast('#0b1815', '#86f7d1'))}:1 in dark mode.`
);

console.log(lines.join('\n'));
