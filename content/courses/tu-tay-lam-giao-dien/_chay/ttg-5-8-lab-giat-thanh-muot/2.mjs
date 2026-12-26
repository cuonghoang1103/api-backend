// 1) Frame budgets at common refresh rates
for (const hz of [30, 60, 90, 120]) {
  console.log(`${String(hz).padStart(3)} Hz -> ${(1000 / hz).toFixed(2).padStart(5)} ms per frame`);
}

// 2) setInterval(fn, 16) vs 60 Hz display VSync (16.667 ms) over 1 second
const frameMs = 1000 / 60;
const hitsPerFrame = new Array(60).fill(0);
for (let t = 16; t <= 1000; t += 16) {
  const frameIndex = Math.min(59, Math.floor(t / frameMs));
  hitsPerFrame[frameIndex]++;
}
const doubleFrames = hitsPerFrame.filter((n) => n >= 2).length;
const totalTicks1s = hitsPerFrame.reduce((a, b) => a + b, 0);
// Chrome and Firefox throttle background-tab timers to at most ~1 callback/s
const hidden10sThrottled = Math.floor(10_000 / 1000);

console.log(`1 s of setInterval(16) on 60 Hz: ${totalTicks1s} ticks across 60 frames (${doubleFrames} frames run twice)`);
console.log(`10 s hidden tab without pause: ~${hidden10sThrottled} callbacks (throttled to ~1/s, vs 0 with visibility pause)`);
