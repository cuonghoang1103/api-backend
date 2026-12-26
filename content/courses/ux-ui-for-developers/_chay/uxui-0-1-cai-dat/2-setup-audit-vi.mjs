// Chấm thông số dựng giao diện cơ bản: thang 4px của Tailwind, độ đồng bộ icon và chiều cao nút.

function soViet(n) {
  return String(n).replace('.', ',');
}

function chamThongSo(ten, thongSo) {
  const lechThang = thongSo.khoangCachPx.filter((n) => n % 4 !== 0);
  const coNhoNhat = Math.min(...thongSo.coIconPx);
  const coLonNhat = Math.max(...thongSo.coIconPx);
  const doLechCo = coLonNhat - coNhoNhat;
  const soNetVe = new Set(thongSo.netIcon).size;
  const nutDat = thongSo.chieuCaoNutPx >= 44;

  const cacLoi = [];
  if (lechThang.length) cacLoi.push(`lệch thang 4px (${lechThang.map((n) => n + 'px').join(', ')})`);
  if (doLechCo > 0) cacLoi.push(`lệch cỡ icon (${coNhoNhat}px đến ${coLonNhat}px)`);
  if (soNetVe > 1) cacLoi.push(`trộn ${soNetVe} độ dày nét`);
  if (!nutDat) cacLoi.push(`nút cao ${thongSo.chieuCaoNutPx}px, thấp hơn 44px`);

  console.log(ten);
  console.log(
    `  khoảng cách  : ${thongSo.khoangCachPx.map((n) => n + 'px').join(', ')} (${
      lechThang.length === 0 ? 'đúng thang 4px' : lechThang.length + ' giá trị lệch thang 4px'
    })`
  );
  console.log(
    `  icon         : cỡ ${thongSo.coIconPx.map((n) => n + 'px').join(', ')} và nét ${thongSo.netIcon.map((n) => soViet(n) + 'px').join(', ')}`
  );
  console.log(`  chiều cao nút: ${thongSo.chieuCaoNutPx}px (${nutDat ? 'đạt mức 44px' : 'thấp hơn 44px'})`);
  console.log(
    `  kết quả      : ${
      cacLoi.length === 0 ? 'đạt, 0 lỗi' : `chưa đạt, ${cacLoi.length} lỗi: ${cacLoi.join(', ')}`
    }`
  );
}

chamThongSo('Thẻ nháp (chưa dùng bộ công cụ)', {
  khoangCachPx: [13, 19, 7, 22],
  coIconPx: [15, 22, 19],
  netIcon: [1.2, 2.0, 2.5],
  chieuCaoNutPx: 30,
});

chamThongSo('Thẻ sân chơi (sau khi dùng bộ công cụ)', {
  khoangCachPx: [16, 12, 8, 24],
  coIconPx: [20, 20, 20],
  netIcon: [1.75, 1.75, 1.75],
  chieuCaoNutPx: 44,
});
