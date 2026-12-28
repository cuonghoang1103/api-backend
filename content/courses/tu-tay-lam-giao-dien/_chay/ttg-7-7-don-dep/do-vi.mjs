// Deterministic measurements for lesson ttg-7-7-don-dep (VI)
const rong = 920;
const cao = 340;
const rongDiDong = 336;
const caoDiDong = 250;
const soHat = 48;

function dinhDangSoVi(n, le = 2) {
  return n.toFixed(le).replace('.', ',');
}

function dinhDangNguyenVi(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function boNhoMB(w, h, dpr) {
  return (w * dpr * h * dpr * 4) / (1024 * 1024);
}

function doSang(hex) {
  const k = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(k.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function tuongPhan(a, b) {
  const l1 = doSang(a);
  const l2 = doSang(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const dt = 0.016;
const x0 = 120;
const y0 = 200;
let x = x0;
let y = y0;
const vx = 18;
const vy = -12;
const cacKhung = [];
for (let i = 1; i <= 3; i++) {
  x += vx * dt;
  y += vy * dt;
  cacKhung.push(`Khung ${i}: x bằng ${dinhDangSoVi(x, 2)} px, y bằng ${dinhDangSoVi(y, 2)} px`);
}

const mb1 = boNhoMB(rong, cao, 1);
const mb2 = boNhoMB(rong, cao, 2);
const mb3 = boNhoMB(rong, cao, 3);
const mbDiDong2 = boNhoMB(rongDiDong, caoDiDong, 2);
const mbDiDong3 = boNhoMB(rongDiDong, caoDiDong, 3);
const khung5Phut = 60 * 300;
const luot1Vong = khung5Phut * soHat;
const luot3Vong = luot1Vong * 3;

console.log([
  `Hạt mẫu bắt đầu ở (${x0}, ${y0}) với vận tốc ngang 18 px mỗi giây và lên trên 12 px mỗi giây:`,
  ...cacKhung,
  `Bộ đệm ảnh của sân khấu 920 nhân 340 ở mật độ 1 lần: ${dinhDangSoVi(mb1)} MB`,
  `Bộ đệm ảnh 920 nhân 340 ở mật độ 2 lần (màn hình nét): ${dinhDangSoVi(mb2)} MB`,
  `Bộ đệm ảnh 920 nhân 340 nếu không chặn ở mật độ 3 lần: ${dinhDangSoVi(mb3)} MB`,
  `Bộ đệm ảnh trên màn 390 px (khung 336 nhân 250) ở mật độ 2 lần và 3 lần: ${dinhDangSoVi(mbDiDong2)} MB và ${dinhDangSoVi(mbDiDong3)} MB`,
  `Bộ đệm ảnh sau khi đặt chiều rộng và chiều cao về 0: 0 KB`,
  `Quên dừng một vòng lặp sau 5 phút cuộn khuất (thẻ vẫn mở, 60 khung mỗi giây): ${dinhDangNguyenVi(khung5Phut)} khung thừa và ${dinhDangNguyenVi(luot1Vong)} lượt tính hạt`,
  `Chồng ba vòng lặp khi cuộn khuất suốt 5 phút do quên huỷ lúc quay lại: ${dinhDangNguyenVi(khung5Phut * 3)} khung thừa và ${dinhDangNguyenVi(luot3Vong)} lượt tính hạt`,
  `Tương phản chữ chính nền sáng: ${dinhDangSoVi(tuongPhan('#1a211e', '#ffffff'))} lần, đạt chuẩn AAA`,
  `Tương phản chữ phụ nền sáng: ${dinhDangSoVi(tuongPhan('#525c57', '#ffffff'))} lần, đạt chuẩn AA`,
  `Tương phản chữ nút chính nền sáng: ${dinhDangSoVi(tuongPhan('#ffffff', '#0f6e56'))} lần, đạt chuẩn AA`,
  `Tương phản chữ chính nền tối: ${dinhDangSoVi(tuongPhan('#ebeae4', '#1a2023'))} lần, đạt chuẩn AAA`,
  `Tương phản chữ trạng thái của bản xấu: ${dinhDangSoVi(tuongPhan('#9ba4b0', '#e9edf2'))} lần, trượt chuẩn AA`
].join('\n'));
