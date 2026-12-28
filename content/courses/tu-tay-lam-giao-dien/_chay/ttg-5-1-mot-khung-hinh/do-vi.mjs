// Tính ngân sách khung hình theo tần số quét và bước trượt của con trượt 260 px trong 2 giây.
const so = (n, d = 1) => n.toFixed(d).replace('.', ',');
const overheadMs = 4.0;
const rates = [30, 60, 120, 144];

console.log('Ngân sách mỗi khung hình (trừ 4 ms việc nền của trình duyệt):');
for (const hz of rates) {
  const budget = 1000 / hz;
  const app = budget - overheadMs;
  const drop12 = Math.ceil((12 + overheadMs) / budget) - 1;
  const drop45 = Math.ceil((45 + overheadMs) / budget) - 1;
  console.log(
    `Màn ${hz} Hz có ngân sách ${so(budget, 2)} ms, còn ${so(app, 2)} ms cho mã; ` +
    `tác vụ 12 ms rớt ${drop12} khung, cú chặn 45 ms rớt ${drop45} khung.`
  );
}

console.log('');
console.log('Bốn lượt, mỗi lượt 12 khung, tốc độ 130 px mỗi giây:');
const speed = 260 / 2;

function run(ten, hz, works) {
  const vsync = 1000 / hz;
  let dropped = 0;
  let totalMs = 0;
  const holds = works.map((w) => {
    const slots = Math.max(1, Math.ceil(w / vsync));
    dropped += slots - 1;
    const h = slots * vsync;
    totalMs += h;
    return h;
  });
  const sorted = [...holds].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(0.5 * sorted.length)];
  const max = sorted.at(-1);
  const baseStep = (speed * vsync) / 1000;
  const maxStep = (speed * max) / 1000;
  const avgFps = holds.length / (totalMs / 1000);
  console.log(
    `${ten}: trung vị ${so(p50, 1)} ms, dài nhất ${so(max, 1)} ms, ` +
    `bước trượt ${so(baseStep, 2)} px nhảy tối đa ${so(maxStep, 2)} px, ` +
    `rớt ${dropped} khung (trung bình ${Math.round(avgFps)} khung/giây).`
  );
}

run('60 Hz đều (tải 8 ms)', 60, Array(12).fill(8));
run('30 Hz đều (tải 12 ms)', 30, Array(12).fill(12));
run('60 Hz kèm một cú chặn 45 ms', 60, [8, 8, 8, 49, 8, 8, 8, 8, 8, 8, 8, 8]);
run('60 Hz giật mỗi 3 khung (22 ms)', 60, [8, 8, 22, 8, 8, 22, 8, 8, 22, 8, 8, 22]);
