// Tính số khung hình và tổng thời gian dàn nhịp cho danh sách thẻ.

const durations = [
  { label: 'phản hồi nhỏ (bấm nút)',     ms: 100 },
  { label: 'lớp phủ vừa (modal, menu)',  ms: 200 },
  { label: 'bảng lớn (ngăn kéo, sheet)', ms: 280 },
];

console.log('Số khung hình tương ứng với thời lượng (60 Hz là 16,67 ms, 120 Hz là 8,33 ms):');
for (const d of durations) {
  const f60 = Math.round(d.ms / (1000 / 60));
  const f120 = Math.round(d.ms / (1000 / 120));
  console.log(
    `${d.label.padEnd(26)} ${String(d.ms).padStart(3)} ms: ${String(f60).padStart(2)} khung ở 60 Hz, ${String(f120).padStart(2)} khung ở 120 Hz`
  );
}

console.log('');
console.log('Tổng thời gian tới khi thẻ cuối đứng yên (mỗi thẻ chạy 220 ms):');
const itemDur = 220;
const counts = [6, 12, 24];
const strategies = [
  { name: 'bước 60 ms không trần',    delay: (i) => i * 60 },
  { name: 'bước 30 ms không trần',    delay: (i) => i * 30 },
  { name: 'bước 30 ms, trần 150 ms',  delay: (i) => Math.min(i * 30, 150) },
];

console.log('cách dàn nhịp                6 thẻ     12 thẻ     24 thẻ');
for (const s of strategies) {
  const cols = counts.map((n) => `${s.delay(n - 1) + itemDur} ms`.padStart(10));
  console.log(s.name.padEnd(24) + cols.join(' '));
}
