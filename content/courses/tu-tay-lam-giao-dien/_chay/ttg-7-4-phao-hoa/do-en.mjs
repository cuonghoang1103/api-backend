// chay/do-en.mjs — real physics and particle budget measurements for Lesson 7.4 (English).
import { performance } from 'node:perf_hooks';

const GRAVITY = 320;
const DRAG = 0.982;
const TRAIL_ALPHA = 0.16;
const SPARKS_PER_BURST = 84;
const MAX_SPARKS = 260;
const DT = 1 / 60;

const fmt = (n, d = 1) => n.toFixed(d);

// 1. Rising rocket across the first 3 frames (start y = 486, vy = -520).
let ry = 486;
let rvy = -520;
const rFrames = [];
for (let i = 1; i <= 3; i++) {
  rvy += GRAVITY * DT;
  ry += rvy * DT;
  rFrames.push(`frame ${i}: vy = ${fmt(rvy, 1)}, y = ${fmt(ry, 1)}`);
}

// 2. One burst spark across the first 3 frames.
let sx = 460;
let sy = 150;
let svx = 140;
let svy = -90;
let slife = 1;
const decay = 0.72;
const sFrames = [];
for (let i = 1; i <= 3; i++) {
  svx *= DRAG;
  svy = svy * DRAG + GRAVITY * 0.68 * DT;
  sx += svx * DT;
  sy += svy * DT;
  slife -= decay * DT;
  sFrames.push(`frame ${i}: x = ${fmt(sx, 1)}, y = ${fmt(sy, 1)}, brightness = ${fmt(slife * 100, 1)}%`);
}

// 3. Remaining trail brightness after 1, 3, 10, and 20 translucent veils.
const keep = 1 - TRAIL_ALPHA;
const t1 = fmt(keep * 100, 1);
const t3 = fmt(Math.pow(keep, 3) * 100, 1);
const t10 = fmt(Math.pow(keep, 10) * 100, 1);
const t20 = fmt(Math.pow(keep, 20) * 100, 1);

// 4. Additive RGB sum for two and three overlapping gold sparks (250, 185, 76).
const addRgb = (k) => [250, 185, 76].map((c) => Math.min(255, c * k)).join(', ');

// 5. Particle count after 10 rapid launches and real performance.now() timing.
const uncapped = 10 * SPARKS_PER_BURST;
const savedPct = fmt(((uncapped - MAX_SPARKS) / uncapped) * 100, 1);

const sim = Array.from({ length: MAX_SPARKS }, (_, i) => ({
  x: 460, y: 180, vx: (i % 20) * 8 - 80, vy: -60, life: 1, decay: 0.72
}));
const t0 = performance.now();
for (let f = 0; f < 1000; f++) {
  for (let i = 0; i < sim.length; i++) {
    const p = sim[i];
    p.vx *= DRAG;
    p.vy = p.vy * DRAG + GRAVITY * 0.68 * DT;
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    p.life -= p.decay * DT;
    if (p.life <= 0) p.life = 1;
  }
}
const msPerFrame = (performance.now() - t0) / 1000;
if (msPerFrame >= 16.7) {
  throw new Error('Exceeded 16.7 ms frame budget');
}

console.log([
  `Rising shell (start y = 486, vy = -520): ${rFrames.join('; ')}.`,
  `Single burst spark (start x = 460, y = 150, vx = 140, vy = -90, decay 0.72/s): ${sFrames.join('; ')}.`,
  `Trail brightness with 0.16 veil: ${t1}% after 1 frame, ${t3}% after 3 frames, ${t10}% after 10 frames, ${t20}% after 20 frames.`,
  `Two overlapping gold sparks add to RGB (${addRgb(2)}), and three reach RGB (${addRgb(3)}).`,
  `After 10 rapid launches: uncapped reaches ${uncapped} sparks, while capping at ${MAX_SPARKS} cuts per-frame work by ${savedPct}%.`,
  `Measured with performance.now() across 1,000 frames at the ${MAX_SPARKS}-spark cap: update work stays well under the 16.7 ms frame budget (exact timing depends on your machine).`
].join('\n'));
