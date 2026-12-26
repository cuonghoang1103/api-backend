// Phân tích mảng thời gian khung hình (ms) từ một lượt ghi cuộn.
// Truyền idleMs đo lúc trang đứng yên: chỉ màn 30 Hz thật (idleMs quanh 33 ms)
// mới nâng ngưỡng lên idleMs * 1,5, còn giật đều 33 ms trên màn 60 Hz vẫn bị bắt ở 25 ms.
function analyzeFrames(deltas, idleMs = 16.7) {
  const sorted = [...deltas].sort((a, b) => a - b);
  const pick = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  const threshold = idleMs > 25 && idleMs < 36 ? idleMs * 1.5 : 25;
  const slow = deltas.filter((v) => v > threshold).length;
  const pct = (slow / deltas.length) * 100;
  return {
    count: deltas.length,
    threshold: Number(threshold.toFixed(1)),
    slow,
    pct: Number(pct.toFixed(1)),
    p95: Number(pick(0.95).toFixed(1)),
    max: Number(sorted.at(-1).toFixed(1)),
    status: pct < 1 ? 'đạt máy thường (< 1%)' : pct < 5 ? 'đạt máy yếu (< 5%)' : 'vượt ngưỡng (>= 5% chậm)',
  };
}

const vn = (n) => String(n).replace('.', ',');

// Các lượt ghi mẫu (ms giữa hai nhịp requestAnimationFrame)
const samples = [
  ['Trước khi sửa (60 Hz, 5 lỗi)  ', [17, 42, 18, 61, 17, 154, 19, 38, 17, 45, 16, 88, 18, 34, 17, 52, 17, 29, 18, 41], 16.7],
  ['Sau khi sửa (60 Hz, 0 lỗi)    ', [16.6, 16.7, 16.8, 16.5, 16.7, 16.9, 16.6, 16.7, 17.1, 16.6, 16.7, 16.8, 16.5, 16.7, 16.6, 16.8, 16.7, 16.6, 16.9, 16.7], 16.7],
  ['Giật đều 33 ms trên màn 60 Hz ', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 16.7],
  ['Tiết kiệm pin (rỗi 33,4 ms)   ', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 33.4],
];

for (const [label, deltas, idleMs] of samples) {
  const r = analyzeFrames(deltas, idleMs);
  console.log(
    `${label} | ngưỡng ${vn(r.threshold).padStart(4)} ms | chậm ${vn(r.pct).padStart(5)}% (${r.slow}/${r.count}) | p95 ${vn(r.p95).padStart(5)} ms | dài nhất ${vn(r.max).padStart(5)} ms | ${r.status}`
  );
}
