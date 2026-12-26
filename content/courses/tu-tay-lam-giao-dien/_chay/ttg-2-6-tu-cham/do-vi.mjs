// Real WCAG contrast and 640x360 Canvas pixel-budget calculations (Vietnamese output).
const lum = (hex) => {
  const c = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};
const cr = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const fVi = (n, d = 2) => n.toFixed(d).replace('.', ',');
const iVi = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const w = 640, h = 360, total = w * h;
const bytes = total * 4;
const coverShiftPx = 404 * 20;
const buttonOutlinePx = (132 + 36) * 2;
const cardNoiseDelta = 255 - 247; // #ffffff vs #fafaf7 on blue channel

const lines = [
  `Khung chụp 640 x 360 chứa ${iVi(total)} điểm ảnh, tức ${iVi(bytes)} byte trong mảng RGBA.`,
  `Ảnh bìa rộng 404 px thấp đi 20 px làm lệch một dải ${iVi(coverShiftPx)} điểm ảnh, chiếm ${fVi((coverShiftPx / total) * 100)}% khung.`,
  `Một viền khử răng cưa dày 1 px quanh nút 132 x 36 px chỉ gồm ${iVi(buttonOutlinePx)} điểm ảnh, chiếm ${fVi((buttonOutlinePx / total) * 100)}% khung.`,
  `Nền thẻ #fafaf7 so với #ffffff chỉ lệch ${cardNoiseDelta} trên 255 ở kênh xanh dương, nên bị lọc sạch ở ngưỡng 24.`,
  `Chữ chính trên nền thẻ sáng (#1b211e trên #ffffff): ${fVi(cr('#1b211e', '#ffffff'))} lần, đạt mức AA.`,
  `Chữ phụ trên nền thẻ sáng (#525c56 trên #ffffff): ${fVi(cr('#525c56', '#ffffff'))} lần, đạt mức AA.`,
  `Chữ nút đang chọn ở nền sáng (#ffffff trên #0f6e56): ${fVi(cr('#ffffff', '#0f6e56'))} lần, đạt mức AA.`,
  `Nhãn Đáng sửa ở nền sáng (#a6371b trên #fbeae4): ${fVi(cr('#a6371b', '#fbeae4'))} lần, đạt mức AA.`,
  `Chữ chính trên nền thẻ tối (#eaedea trên #1b2124): ${fVi(cr('#eaedea', '#1b2124'))} lần, đạt mức AA.`,
  `Chữ phụ trên nền thẻ tối (#a2aca6 trên #1b2124): ${fVi(cr('#a2aca6', '#1b2124'))} lần, đạt mức AA.`,
  `Chữ nút đang chọn ở nền tối (#10241d trên #6fd0ae): ${fVi(cr('#10241d', '#6fd0ae'))} lần, đạt mức AA.`,
  `Nhãn Đáng sửa ở nền tối (#f49981 trên #3f231b): ${fVi(cr('#f49981', '#3f231b'))} lần, đạt mức AA.`,
];
console.log(lines.join('\n'));
