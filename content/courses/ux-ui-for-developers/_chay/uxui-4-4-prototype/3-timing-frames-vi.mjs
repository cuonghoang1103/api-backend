// Tính số khung hình ở màn hình 60 Hz và 120 Hz cho các thời lượng chuyển cảnh phổ biến.
const cases = [
  ['Nút gạt trạng thái nhỏ', 150],
  ['Chuyển màn / ngăn kéo', 220],
  ['Hộp thoại / bảng trượt', 280],
  ['Quá chậm (gây ì)', 650],
];

for (const [label, ms] of cases) {
  const f60 = (ms / (1000 / 60)).toFixed(1).replace('.', ',');
  const f120 = (ms / (1000 / 120)).toFixed(1).replace('.', ',');
  console.log(`${label.padEnd(24)} ${String(ms).padStart(3)} ms | 60 Hz: ${f60.padStart(4)} khung | 120 Hz: ${f120.padStart(4)} khung`);
}
