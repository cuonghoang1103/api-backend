// Tính ngân sách khung hình, độ lệch setInterval(16) và minh hoạ cách tính trên bốn dãy ví dụ tự đặt (tiếng Việt).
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
    status: pct < 1 ? 'đạt máy thường (dưới 1%)' : pct < 5 ? 'đạt máy yếu (dưới 5%)' : 'vượt ngưỡng (từ 5% trở lên)',
  };
}

const vn = (n) => String(n).replace('.', ',');

for (const hz of [30, 60, 90, 120]) {
  console.log(`Màn ${hz} Hz: ngân sách ${vn((1000 / hz).toFixed(2))} ms cho mỗi khung hình`);
}

const frameMs = 1000 / 60;
const hits = new Array(60).fill(0);
for (let t = 16; t <= 1000; t += 16) hits[Math.min(59, Math.floor(t / frameMs))]++;
const doubleFrames = hits.filter((n) => n >= 2).length;
const totalTicks = hits.reduce((a, b) => a + b, 0);
console.log(`Một giây chạy setInterval(16) trên màn 60 Hz: ${totalTicks} lượt trong 60 khung (${doubleFrames} khung chạy hai lần)`);
console.log(`Mười giây ẩn tab không dừng: khoảng 10 lượt gọi (so với 0 lượt khi tự dừng)`);
console.log(`Bốn dãy 20 khung dưới đây là ví dụ tự đặt để minh hoạ cách tính ngưỡng và p95:`);

const samples = [
  ['Ví dụ nhiều khung giật (màn 60 Hz)', [17, 42, 18, 61, 17, 154, 19, 38, 17, 45, 16, 88, 18, 34, 17, 52, 17, 29, 18, 41], 16.7],
  ['Ví dụ khung mượt đều (màn 60 Hz)', [16.6, 16.7, 16.8, 16.5, 16.7, 16.9, 16.6, 16.7, 17.1, 16.6, 16.7, 16.8, 16.5, 16.7, 16.6, 16.8, 16.7, 16.6, 16.9, 16.7], 16.7],
  ['Ví dụ giật đều 33 ms trên màn 60 Hz', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 16.7],
  ['Ví dụ tiết kiệm pin (nhịp đứng yên 33,4 ms)', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 33.4],
];

for (const [label, deltas, idleMs] of samples) {
  const r = analyzeFrames(deltas, idleMs);
  console.log(`${label}: ngưỡng ${vn(r.threshold)} ms, chậm ${vn(r.pct)}% (${r.slow}/${r.count}), p95 ${vn(r.p95)} ms, dài nhất ${vn(r.max)} ms, ${r.status}`);
}
