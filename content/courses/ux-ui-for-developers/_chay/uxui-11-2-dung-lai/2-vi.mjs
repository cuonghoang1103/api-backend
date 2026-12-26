// Tổng chiều cao từng phần tử: bản đoán mò so với bản chuẩn 232px (gồm 2px viền trên dưới và 4px lề trên chân thẻ)
const spec = { padding: 24, gap: 12, titleH: 26, bodyH: 48, buttonH: 44, radius: 12 };
const before = { padding: 16, gap: 8, titleH: 28, bodyH: 44, buttonH: 36, radius: 8 };
const after = { padding: 24, gap: 12, titleH: 26, bodyH: 48, buttonH: 44, radius: 12 };
const ten = { padding: 'đệm', gap: 'khoảng cách', titleH: 'tiêu đề', bodyH: 'thân thẻ', buttonH: 'nút', radius: 'bo góc' };

const totalH = (m) => 2 + m.padding * 2 + 24 + m.titleH + m.bodyH + 4 + m.buttonH + m.gap * 3;
function run(label, b) {
  const bugs = Object.keys(spec).filter((k) => Math.abs(b[k] - spec[k]) >= 4);
  const dh = totalH(b) - totalH(spec);
  const sign = dh > 0 ? `+${dh}` : `${dh}`;
  console.log(`${label}: đệm ${b.padding}px, khoảng cách ${b.gap}px, nút ${b.buttonH}px, bo góc ${b.radius}px`);
  console.log(`  Tổng cao ${totalH(b)}px so với chuẩn ${totalH(spec)}px (${sign}px), số lỗi từ 4px trở lên: ${bugs.length} (${bugs.map((k) => ten[k]).join(', ') || 'không có'})`);
}
run('Trước khi soi (đoán bằng mắt)', before);
run('Sau khi soi chồng ảnh', after);
