// Compares per-frame stepping (+4 px/frame) vs elapsed-time stepping (240 px/s * clamped dt) across refresh rates and a 500 ms stall.
const TARGET_SPEED = 240; // px/s
const STEP_PER_FRAME = 4; // px/frame (chosen on a 60 Hz laptop: 4 * 60 = 240 px/s)
const MAX_DT = 0.05; // 50 ms clamp

const rates = [30, 60, 120, 144];
console.log('Refresh | Frame-based (+4 px) | Time-based (240*dt) | Speed ratio (frame-based)');
console.log('--------+---------------------+---------------------+--------------------------');
for (const hz of rates) {
  let xFrame = 0;
  let xTime = 0;
  const dt = 1 / hz;
  for (let f = 0; f < hz; f += 1) {
    xFrame += STEP_PER_FRAME;
    xTime += TARGET_SPEED * Math.min(dt, MAX_DT);
  }
  const ratio = (xFrame / TARGET_SPEED).toFixed(2) + 'x';
  console.log(
    `${String(hz + ' Hz').padEnd(7)} | ${String(xFrame.toFixed(1) + ' px/s').padEnd(19)} | ${String(xTime.toFixed(1) + ' px/s').padEnd(19)} | ${ratio}`
  );
}

const stallSec = 0.5; // 500 ms pause (e.g. tab switch or heavy GC)
const unclampedJump = TARGET_SPEED * stallSec;
const clampedJump = TARGET_SPEED * Math.min(stallSec, MAX_DT);
console.log(`After 500 ms stall: unclamped dt jumps +${unclampedJump.toFixed(1)} px | clamped (50 ms) caps at +${clampedJump.toFixed(1)} px`);
