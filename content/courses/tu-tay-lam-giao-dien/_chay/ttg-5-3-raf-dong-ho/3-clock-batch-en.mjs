// Runs the lesson's exact createClock() over 1 second (60 rAF wakeups at 60 Hz) for 4 subscribers,
// and compares interleaved vs phased read-then-write passes across 40 animated elements.
let nextId = 1;
const rafQueue = new Map();
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.requestAnimationFrame = (fn) => { const id = nextId++; rafQueue.set(id, fn); return id; };
globalThis.cancelAnimationFrame = (id) => { rafQueue.delete(id); };

function createClock() {
  const subs = new Set();
  let rafId = 0, last = 0;
  function frame(now) {
    rafId = 0;
    if (document.hidden || !subs.size) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    const due = [];
    for (const s of subs) {
      s.acc += dt;
      s.elapsed += dt;
      if (!s.interval || s.acc + 1e-9 >= s.interval) {
        s.dt = s.elapsed; s.elapsed = 0;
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
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  return {
    subscribe({ fps = 0, read, write }) {
      const s = { interval: fps > 0 ? 1 / fps : 0, acc: 0, elapsed: 0, dt: 0, read, write };
      subs.add(s); start();
      return () => { subs.delete(s); if (!subs.size) stop(); };
    },
  };
}

const clock = createClock();
const cadences = [30, 15, 20, 12];
let separateWakeups = 0;
let rafWakeups = 0;
let workFrames = 0;
let activeInFrame = -1;

for (const fps of cadences) {
  clock.subscribe({
    fps,
    write() {
      separateWakeups += 1;
      if (activeInFrame !== rafWakeups) {
        workFrames += 1;
        activeInFrame = rafWakeups;
      }
    },
  });
}

// Frame 0 initializes `last` (1000 ms), then 60 display frames advance 1.00 s at 60 Hz
const stepMs = 1000 / 60;
for (let f = 0; f <= 60; f += 1) {
  const callbacks = [...rafQueue.values()];
  rafQueue.clear();
  if (f > 0) rafWakeups += 1;
  for (const fn of callbacks) fn(1000 + f * stepMs);
}

// Simulated DOM layout dirty-flag model for 40 elements updated in one frame
function countLayouts(elements, mode) {
  let dirty = false;
  let layouts = 0;
  const read = () => { if (dirty) { layouts += 1; dirty = false; } };
  const write = () => { dirty = true; };

  if (mode === 'interleaved') {
    for (let i = 0; i < elements; i += 1) { read(); write(); }
  } else {
    for (let i = 0; i < elements; i += 1) read();
    for (let i = 0; i < elements; i += 1) write();
  }
  if (dirty) layouts += 1; // browser's single end-of-frame layout
  return layouts;
}

const interleaved = countLayouts(40, 'interleaved');
const batched = countLayouts(40, 'batched');

console.log(`4 separate timers (30 + 15 + 20 + 12 Hz): ${separateWakeups} timer wakeups/s`);
console.log(`1 shared clock at 60 Hz (same 4 effects): ${rafWakeups} rAF wakeups/s (${workFrames} with work, ${rafWakeups - workFrames} idle)`);
console.log(`40 bars/frame, interleaved read and write: ${interleaved} layouts/frame`);
console.log(`40 bars/frame, read all then write all:    ${batched} layout/frame`);
