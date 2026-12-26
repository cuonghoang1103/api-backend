// Mô phỏng setInterval(16 ms), setInterval(17 ms) và requestAnimationFrame so với nhịp VSync 60 Hz (16,67 ms).
// Bỏ qua giây đầu để tránh sai lệch pha lúc khởi động.
const REFRESH_HZ = 60;
const VSYNC_MS = 1000 / REFRESH_HZ;
const WARMUP_MS = 1000;
const MEASURE_SEC = 600;
const TOTAL_SLOTS = REFRESH_HZ * MEASURE_SEC;

const vn = (x, d = 2) => x.toFixed(d).replace('.', ',');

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

console.log(`Màn hình: 60 Hz (${vn(VSYNC_MS)} ms/khung), trạng thái ổn định (trung bình ${MEASURE_SEC} giây, bỏ giây đầu)`);
console.log(`setInterval(16 ms):    ${vn(r16.total)} lần/s | khớp 1 nhịp: ${vn(r16.one)} | trùng 2 nhịp (thừa): ${vn(r16.two)} | hụt 0 nhịp (khựng): ${vn(r16.zero)}`);
console.log(`setInterval(17 ms):    ${vn(r17.total)} lần/s | khớp 1 nhịp: ${vn(r17.one)} | trùng 2 nhịp (thừa): ${vn(r17.two)} | hụt 0 nhịp (khựng): ${vn(r17.zero)}`);
console.log(`requestAnimationFrame: 60,00 lần/s | khớp 1 nhịp: 60,00 | trùng 2 nhịp (thừa): 0,00 | hụt 0 nhịp (khựng): 0,00`);
