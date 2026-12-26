// Kiểm tra chuẩn WCAG 2.2 mục 2.5.8 (AA) và 2.5.5 (AAA) cho hàng nút icon xếp ngang.
function auditRow(label, size, gap) {
  const centerDist = size + gap;
  const meets24Box = size >= 24;
  // Hai nút nhỏ bằng nhau xếp cạnh nhau đạt chuẩn khi hai vòng tròn đường kính 24 px không cắt nhau (cách tâm từ 24 px).
  const meets24Spacing = !meets24Box && centerDist >= 24;
  const passAAA = size >= 44;

  const aaText = meets24Box
    ? 'đạt (hộp từ 24 px)'
    : meets24Spacing
      ? 'đạt (cách tâm từ 24 px)'
      : 'trượt (vòng 24 px cắt nhau)';
  const aaaText = passAAA ? 'đạt' : 'trượt';

  console.log(
    `${label.padEnd(20)} ${String(size).padStart(2)}x${String(size).padEnd(2)} px, hở ${String(gap).padStart(2)} px, cách tâm ${String(centerDist).padStart(2)} px | 2.5.8 AA: ${aaText.padEnd(27)} | 2.5.5 AAA: ${aaaText}`
  );
}

auditRow('Hàng icon chật', 16, 4);
auditRow('Icon nhỏ đặt thưa', 16, 10);
auditRow('Nút sàn chuẩn AA', 24, 4);
auditRow('Nút màn hình dày', 32, 8);
auditRow('Nút chạm thoải mái', 44, 8);
