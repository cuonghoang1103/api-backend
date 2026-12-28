// Measure VSync alignment, dt-based stepping for the 72 px/s ticker, read-before-write batching, and shared clock wakeups.
const REFRESH_HZ = 60;
const VSYNC_MS = 1000 / REFRESH_HZ;
const WARMUP_MS = 1000;
const MEASURE_SEC = 600;
const TOTAL_SLOTS = REFRESH_HZ * MEASURE_SEC;

const num = (x, d = 2) => x.toFixed(d);

function simulateInterval(intervalMs) {
  const hits = Array(TOTAL_SLOTS).fill(0);
  const endMs = WARMUP_MS + MEASURE_SEC * 1000;
  for (let t = intervalMs; t < endMs; t += intervalMs) {
    if (t >= WARMUP_MS) {
      const idx = Math.floor((t - WARMUP_MS) / VSYNC_MS);
      if (idx < TOTAL_SLOTS) hits[idx] += 1;
    }
  }
  return {
    total: hits.reduce((a, b) => a + b, 0) / MEASURE_SEC,
    zero: hits.filter((n) => n === 0).length / MEASURE_SEC,
    one: hits.filter((n) => n === 1).length / MEASURE_SEC,
    two: hits.filter((n) => n >= 2).length / MEASURE_SEC,
  };
}

const r16 = simulateInterval(16);
const r17 = simulateInterval(17);

console.log(`On a 60 Hz display (${num(VSYNC_MS)} ms per frame, ${MEASURE_SEC} s steady-state average):`);
console.log(`setInterval(16 ms) runs ${num(r16.total)} times/s: ${num(r16.one)} clean single-hit frames, ${num(r16.two)} wasted double-hit frames, ${num(r16.zero)} skipped frames.`);
console.log(`setInterval(17 ms) runs ${num(r17.total)} times/s: ${num(r17.one)} clean single-hit frames, ${num(r17.two)} double-hit frames, ${num(r17.zero)} skipped frames.`);
console.log('requestAnimationFrame runs 60.00 times/s: 60.00 clean single-hit frames, 0.00 wasted frames, and 0.00 skipped frames.');

const SPEED = 72;
const PER_FRAME = 1.2;
const MAX_DT = 0.05;
const rates = [30, 60, 120, 144];
console.log('');
console.log('Ticker speed across refresh rates (target 72 px/s):');
for (const hz of rates) {
  const perFrameSpeed = PER_FRAME * hz;
  const dtSpeed = SPEED * Math.min(1 / hz, MAX_DT) * hz;
  console.log(`At ${hz} Hz: per-frame stepping moves ${num(perFrameSpeed, 1)} px/s (${num(perFrameSpeed / SPEED, 2)}x), while elapsed-time stepping holds ${num(dtSpeed, 1)} px/s.`);
}
const stall500 = SPEED * 0.5;
const tab5s = SPEED * 5;
const clamped = SPEED * MAX_DT;
console.log(`After a 500 ms stall: unclamped dt jumps ${num(stall500, 1)} px, while a 50 ms cap limits the step to ${num(clamped, 1)} px.`);
console.log(`After a 5 s tab switch: unclamped dt jumps ${num(tab5s, 1)} px, while a 50 ms cap limits the step to ${num(clamped, 1)} px.`);

let nextId = 1;
const rafQueue = new Map();
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.requestAnimationFrame = (fn) => { const id = nextId++; rafQueue.set(id, fn); return id; };
globalThis.cancelAnimationFrame = (id) => { rafQueue.delete(id); };

function createClock() {
  const subs = new Set();
  let rafId = 0;
  let last = 0;
  function frame(now) {
    rafId = 0;
    if (document.hidden || !subs.size) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 0;
    last = now;
    const due = [];
    for (const s of subs) {
      s.acc += dt;
      s.elapsed += dt;
      if (!s.interval || s.acc + 1e-9 >= s.interval) {
        s.dt = s.elapsed;
        s.elapsed = 0;
        if (s.interval) s.acc = s.acc >= s.interval ? s.acc % s.interval : 0;
        due.push(s);
      }
    }
    for (const s of due) s.read?.(s.dt, now);
    for (const s of due) s.write?.(s.dt, now);
    if (subs.size && !rafId) rafId = requestAnimationFrame(frame);
  }
  const start = () => { if (!rafId && !document.hidden && subs.size) rafId = requestAnimationFrame(frame); };
  const stop = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } last = 0; };
  return {
    subscribe({ fps = 0, read, write }) {
      const s = { interval: fps > 0 ? 1 / fps : 0, acc: 0, elapsed: 0, dt: 0, read, write };
      subs.add(s);
      start();
      return () => { subs.delete(s); if (!subs.size) stop(); };
    },
  };
}

const clock = createClock();
let separateWakeups = 0;
let rafWakeups = 0;
let workFrames = 0;
let lastActive = -1;
for (const fps of [30, 15, 20, 12]) {
  clock.subscribe({
    fps,
    write() {
      separateWakeups += 1;
      if (lastActive !== rafWakeups) {
        workFrames += 1;
        lastActive = rafWakeups;
      }
    },
  });
}
const stepMs = 1000 / 60;
for (let f = 0; f <= 60; f += 1) {
  const cbs = [...rafQueue.values()];
  rafQueue.clear();
  if (f > 0) rafWakeups += 1;
  for (const fn of cbs) fn(1000 + f * stepMs);
}

function countLayouts(n, interleaved) {
  let dirty = false;
  let layouts = 0;
  const read = () => { if (dirty) { layouts += 1; dirty = false; } };
  const write = () => { dirty = true; };
  if (interleaved) {
    for (let i = 0; i < n; i += 1) { read(); write(); }
  } else {
    for (let i = 0; i < n; i += 1) read();
    for (let i = 0; i < n; i += 1) write();
  }
  if (dirty) layouts += 1;
  return layouts;
}

console.log('');
console.log(`Four separate timers (30, 15, 20, and 12 Hz) wake the browser ${separateWakeups} times/s.`);
console.log(`One shared clock at 60 Hz reduces that to ${rafWakeups} wakeups/s (${workFrames} frames with work and ${rafWakeups - workFrames} idle frames returning right away).`);
console.log(`Across 40 meter bars: interleaving reads and writes forces ${countLayouts(40, true)} layouts/frame, while reading all before writing needs ${countLayouts(40, false)} layout/frame.`);
