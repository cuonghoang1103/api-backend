const degToRad = (d) => (d * Math.PI) / 180;
const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

const srgb = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * srgb((n >> 16) & 255) + 0.7152 * srgb((n >> 8) & 255) + 0.0722 * srgb(n & 255);
};
const contrast = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const cardW = 280;
const cardH = 360;
const zTilt = (cardW / 2) * Math.sin(degToRad(10));
const diff = (d) => cardH * (d / (d - zTilt) - d / (d + zTilt));

const cubeSide = 160;
const gapBad = Math.SQRT2 * (104 - cubeSide / 2);

const widthAt = (deg) => cardW * Math.cos(degToRad(deg));

console.log(`Thẻ 280 × 360 nghiêng 10 độ với phối cảnh 900 px: cạnh gần cao hơn cạnh xa ${fmt(diff(900))} px.`);
console.log(`Cùng thẻ đó với phối cảnh 220 px: cạnh gần cao hơn cạnh xa ${fmt(diff(220))} px, méo gấp ${fmt(diff(220) / diff(900))} lần.`);
console.log(`Hộp cạnh 160 px đẩy nửa cạnh 80 px: khe hở góc là 0,0 px; đẩy nhầm 104 px sẽ hở ${fmt(gapBad)} px dọc đường nối.`);
console.log(`Bề rộng chiếu ngang khi nghiêng 10 độ còn ${fmt(widthAt(10))} px (${fmt((widthAt(10) / cardW) * 100)} %), còn nghiêng 42 độ tụt xuống ${fmt(widthAt(42))} px (${fmt((widthAt(42) / cardW) * 100)} %).`);
console.log(`Tương phản chữ chính trên nền thẻ sáng: ${fmt(contrast('#1b2420', '#fffdf8'), 2)} lần; chữ phụ trên nền sáng: ${fmt(contrast('#525f58', '#fffdf8'), 2)} lần; chữ chính trên nền tối: ${fmt(contrast('#ecefe9', '#1c2320'), 2)} lần (đều đạt AA).`);
console.log(`Mặt phải màu chói ở bản xấu (#fff6a8 trên #2bd97c): tương phản chỉ ${fmt(contrast('#fff6a8', '#2bd97c'), 2)} lần, không đạt AA.`);
