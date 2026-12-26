const issues = [
  { id: 'F1', sev: 4, freq: 4, eff: 1, src: 'B2+PV(4/5)+H9', title: 'Nút Tiếp tục bị khoá không nêu lý do' },
  { id: 'F2', sev: 4, freq: 3, eff: 1, src: 'B3+PV(3/5)+H1', title: 'Phí VAT và xử lý chỉ hiện ở Bước 3' },
  { id: 'F3', sev: 2, freq: 4, eff: 1, src: 'B2+PV(4/5)+H8', title: 'Ô mã giảm giá trông như bắt buộc ở Bước 2' },
  { id: 'F4', sev: 2, freq: 3, eff: 1, src: 'Heuristic+1.4.3', title: 'Chữ gợi ý mờ và ô nhập cao 30px' },
  { id: 'F5', sev: 3, freq: 3, eff: 2, src: 'PV(3/5)+H3', title: 'Bấm Quay lại làm mất dữ liệu Bước 2' },
  { id: 'F6', sev: 1, freq: 1, eff: 2, src: 'Chỉ cảm tính', title: 'Đổi font tiêu đề sang kiểu bo tròn' },
];
const vn = (x) => x.toFixed(1).replace('.', ',');
const tier = (s) => (s >= 10 ? 'P0  ' : s >= 6 ? 'P1  ' : s >= 3 ? 'P2  ' : 'Hoãn');
const ranked = issues
  .map((x) => ({ ...x, score: (x.sev * x.freq) / x.eff }))
  .sort((a, b) => b.score - a.score || b.sev - a.sev);
console.log('Hạng Nhóm  Điểm Mã Công  Nguồn           Vấn đề');
ranked.forEach((x, i) => {
  const f = `${x.sev}*${x.freq}/${x.eff}`;
  console.log(`${String(i + 1).padStart(4)} ${tier(x.score)} ${vn(x.score).padStart(5)} ${x.id} ${f} ${x.src.padEnd(15)} ${x.title}`);
});
