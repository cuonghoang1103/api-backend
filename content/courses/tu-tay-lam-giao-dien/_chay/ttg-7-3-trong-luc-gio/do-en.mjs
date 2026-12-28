import { performance } from 'node:perf_hooks';

const GRAVITY = 240;
const WIND_EASE = 2.4;
const DRAG = 1.5;
const FORCE_SCALE = 0.42;
const DT = 1 / 60;
const HERO_FRAMES = 96;

const fmt = (n, d = 2) => n.toFixed(d);

function runMode(withWind, withDrag, frames) {
  let t = 0;
  let wind = 0;
  const p = { x: 300, y: 72, vx: 60, vy: 0 };
  const first3 = [];
  for (let f = 1; f <= frames; f++) {
    t += DT;
    const windTarget = Math.floor(t / 1.0) % 2 === 0 ? 180 : -150;
    if (withWind) wind += (windTarget - wind) * WIND_EASE * DT;
    p.vy += GRAVITY * DT;
    if (withWind) p.vx += wind * DT;
    if (withDrag) {
      p.vx -= p.vx * DRAG * DT;
      p.vy -= p.vy * DRAG * DT;
    }
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    if (f <= 3) first3.push({ f, wind, vx: p.vx, vy: p.vy, x: p.x, y: p.y });
  }
  return { p, wind, first3 };
}

const gOnly = runMode(false, false, HERO_FRAMES);
const gWind = runMode(true, false, HERO_FRAMES);
const full = runMode(true, true, HERO_FRAMES);
const vTermDiscrete = (GRAVITY / DRAG) * (1 - DRAG * DT);
const vTermContinuous = GRAVITY / DRAG;

// Measure real CPU cost of stepping 24 particles over 96 frames on this machine
const t0 = performance.now();
for (let k = 0; k < 24; k++) runMode(true, true, HERO_FRAMES);
const elapsedMs = performance.now() - t0;
const speedNote = elapsedMs < 5
  ? 'under 5 ms for 24 particles across 96 frames (measured with performance.now(); exact time depends on your machine)'
  : `about ${Math.ceil(elapsedMs)} ms for 24 particles across 96 frames (measured with performance.now(); depends on your machine)`;

const lines = [
  `Probe particle on frame 1 (gravity only): vy reaches ${fmt(gOnly.first3[0].vy, 1)} px/s, y reaches ${fmt(gOnly.first3[0].y, 2)} px.`,
  `Probe particle on frame 2 (gravity only): vy reaches ${fmt(gOnly.first3[1].vy, 1)} px/s, y reaches ${fmt(gOnly.first3[1].y, 2)} px.`,
  `Probe particle on frame 3 (gravity only): vy reaches ${fmt(gOnly.first3[2].vy, 1)} px/s, y reaches ${fmt(gOnly.first3[2].y, 2)} px.`,
  `Smooth wind over the first 3 frames (target 180): ${fmt(full.first3[0].wind, 2)}, then ${fmt(full.first3[1].wind, 2)}, then ${fmt(full.first3[2].wind, 2)} px/s^2.`,
  `Probe particle at frame 96 without drag: y drops to ${fmt(gWind.p.y, 1)} px and downward speed vy reaches ${fmt(gWind.p.vy, 1)} px/s.`,
  `Probe particle at frame 96 with drag 1.5: y stays at ${fmt(full.p.y, 1)} px (${fmt(gWind.p.y - full.p.y, 1)} px higher), and vy settles to ${fmt(full.p.vy, 1)} px/s toward the 60 Hz cap of ${fmt(vTermDiscrete, 0)} px/s (${fmt(vTermContinuous, 0)} px/s continuous).`,
  `Force arrow lengths at frame 96 (scale 0.42): gravity ${fmt(GRAVITY * FORCE_SCALE, 1)} px, wind ${fmt(Math.abs(full.wind) * FORCE_SCALE, 1)} px, drag ${fmt(Math.hypot(-full.p.vx * DRAG, -full.p.vy * DRAG) * FORCE_SCALE, 1)} px.`,
  `Physics step cost: ${speedNote}.`
];

console.log(lines.join('\n'));
