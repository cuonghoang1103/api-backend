// Ước tính lý thuyết số thẻ nằm dưới khung nhìn ở đầu danh sách dọc
// (trình duyệt vẫn dựng thêm thẻ trong vùng đệm gần khung nhìn).
const viewportHeight = 900;
const cardHeight = 260;
const gap = 16;
const pitch = cardHeight + gap;

for (const total of [20, 100, 200, 500]) {
  const totalHeight = total * cardHeight + (total - 1) * gap;
  const visible = Math.min(total, Math.ceil((viewportHeight + gap) / pitch));
  const offscreen = total - visible;
  const skippedPct = ((offscreen / total) * 100).toFixed(1).replace('.', ',');
  console.log(
    `${String(total).padStart(3)} thẻ | tổng cao ${String(totalHeight).padStart(7)} px | ` +
    `trong khung nhìn: ${String(visible).padStart(2)} | dưới khung nhìn (ước tính): ${String(offscreen).padStart(3)} (${skippedPct}%)`
  );
}
