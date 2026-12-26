// chay/1-vi.mjs — Đo vùng an toàn, cỡ vùng bấm và đụng mép vuốt (tiếng Việt)
const devices = [
  { name: 'iPhone (393x852)', w: 393, h: 852, safeTop: 59, safeBottom: 34, minTarget: 44, barH: 56, edgePx: 20 },
  { name: 'Android (412x915)', w: 412, h: 915, safeTop: 36, safeBottom: 20, minTarget: 48, barH: 56, edgePx: 24 },
];

const pad = (s, n) => String(s).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);

console.log('Kiểm tra vùng an toàn (màn hình dọc, thanh nút đáy cố định cao 56 px)');
console.log(
  pad('Trường hợp', 32) +
  rpad('Lề trên', 8) +
  rpad('Lề đáy', 8) +
  rpad('Bị đè', 7) +
  rpad('Còn trống', 11) +
  '  Kết quả'
);

for (const d of devices) {
  const noEnvFree = d.h - d.safeTop - Math.max(d.barH, d.safeBottom);
  console.log(
    pad(`${d.name}, thiếu env()`, 32) +
    rpad(`${d.safeTop} px`, 8) +
    rpad(`${d.safeBottom} px`, 8) +
    rpad(`${d.safeBottom} px`, 7) +
    rpad(`${noEnvFree} px`, 11) +
    '  Bị thanh hệ máy đè'
  );
  const withEnvFree = d.h - d.safeTop - (d.barH + d.safeBottom);
  console.log(
    pad(`${d.name}, có env()`, 32) +
    rpad(`${d.safeTop} px`, 8) +
    rpad(`${d.safeBottom} px`, 8) +
    rpad('0 px', 7) +
    rpad(`${withEnvFree} px`, 11) +
    '  Thoát phần khuyết và thanh cử chỉ'
  );
}

console.log('');
console.log('Kiểm tra cỡ nút và vuốt mép (nút web 36 px, dải ảnh cách mép 8 px)');
const targets = [
  { name: 'iOS (HIG)', minReq: 44, edgePx: 20, edgeLabel: 'vuốt quay lại cạnh trái' },
  { name: 'Android (Material 3)', minReq: 48, edgePx: 24, edgeLabel: 'vuốt quay lại hai cạnh' },
  { name: 'Web (WCAG 2.2 AA)', minReq: 24, edgePx: null, edgeLabel: 'trình duyệt di động cũng vuốt mép' },
];
const btnSize = 36;
const carouselInset = 8;

console.log(
  pad('Nền tảng', 21) +
  rpad('Nút', 6) +
  rpad('Tối thiểu', 10) +
  rpad('Chênh', 7) +
  rpad('Cách mép', 9) +
  rpad('Vùng vuốt', 10) +
  '  Nhận xét mép'
);

for (const t of targets) {
  const diff = btnSize - t.minReq;
  const diffStr = (diff >= 0 ? '+' : '') + diff + ' px';
  const edgeCol = t.edgePx === null ? 'không' : `${t.edgePx} px`;
  const edgeRisk = t.edgePx === null
    ? `Lưu ý (${t.edgeLabel})`
    : (carouselInset < t.edgePx ? `Đụng mép (${t.edgeLabel})` : `An toàn (${t.edgeLabel})`);
  console.log(
    pad(t.name, 21) +
    rpad(`${btnSize} px`, 6) +
    rpad(`${t.minReq} px`, 10) +
    rpad(diffStr, 7) +
    rpad(`${carouselInset} px`, 9) +
    rpad(edgeCol, 10) +
    '  ' + edgeRisk
  );
}
