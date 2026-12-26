// chay/2-cham-diem-uu-tien-vi.mjs — Tổng hợp điểm mức độ 0 tới 4 của 3 người đánh giá (tiếng Việt)
const findings = [
  { id: 'F1', h: 'H1', item: 'Nút Gửi đứng im 1,4 giây', scores: [3, 4, 3] },
  { id: 'F2', h: 'H3', item: 'Xoá ghi chú đã lưu không có Hoàn tác', scores: [4, 3, 4] },
  { id: 'F3', h: 'H5', item: 'Đặt lại bộ lọc xoá sạch chữ đang tìm', scores: [2, 2, 3] },
  { id: 'F4', h: 'H4', item: 'Nút chính lúc ghi "Bắt đầu", lúc ghi "Mở"', scores: [2, 1, 2] },
  { id: 'F5', h: 'H8', item: 'Nhãn lệch 2 px', scores: [1, 1, 0] },
];

const priority = (m) => (m >= 3 ? 'Sửa ngay' : m >= 2 ? 'Sprint sau' : 'Backlog');
const soVi = (n) => n.toFixed(2).replace('.', ',');

const ranked = findings
  .map((f) => {
    const found = f.scores.filter((s) => s > 0).length;
    const mean = f.scores.reduce((a, b) => a + b, 0) / f.scores.length;
    return { ...f, found, mean, max: Math.max(...f.scores), action: priority(mean) };
  })
  .sort((a, b) => b.mean - a.mean || b.max - a.max);

console.log('Mã  Luật  Thấy  TB    Cao  Ưu tiên     Lỗi phát hiện');
console.log('--  ----  ----  ----  ---  ----------  ------------------------------------------');
for (const r of ranked) {
  console.log(`${r.id}  ${r.h}    ${r.found}/3   ${soVi(r.mean)}  ${r.max}    ${r.action.padEnd(10)}  ${r.item}`);
}
