// Tách Interaction to Next Paint (INP) thành ba chặng
// và phân loại từng cú bấm theo ngưỡng Core Web Vitals (200 ms / 500 ms).

function classifyINP(ms) {
  if (ms <= 200) return 'Tốt (<= 200 ms)';
  if (ms <= 500) return 'Cần cải thiện (200-500 ms)';
  return 'Kém (> 500 ms)';
}

const clicks = [
  { name: 'Bấm lọc nhẹ', inputDelay: 12, processing: 24, presentation: 18 },
  { name: 'Xếp hàng sau tác vụ dài', inputDelay: 165, processing: 32, presentation: 21 },
  { name: 'Hàm lọc đồng bộ nặng', inputDelay: 18, processing: 230, presentation: 64 },
  { name: 'Đổi kiểu cả cây DOM lớn', inputDelay: 25, processing: 390, presentation: 125 },
];

for (const c of clicks) {
  const total = c.inputDelay + c.processing + c.presentation;
  console.log(
    `${c.name.padEnd(24)} | chờ ${String(c.inputDelay).padStart(3)} ms + xử lý ${String(c.processing).padStart(3)} ms + vẽ ${String(c.presentation).padStart(3)} ms = ${String(total).padStart(3)} ms | ${classifyINP(total)}`
  );
}
