// Tính toàn bộ toạ độ, độ cân đối, phần mở rộng của nét vẽ và độ tương phản của huy hiệu Kibi (bản VI).
const vb = { x: 0, y: 0, w: 240, h: 240 };
const truc = vb.w / 2;

const dau = { x: 56, y: 62, w: 128, h: 96, rx: 28 };
const kinh = { x: 70, y: 76, w: 100, h: 68, rx: 14 };
const taiTrai = { x: 42, y: 96, w: 16, h: 36, rx: 8 };
const taiPhai = { x: 182, y: 96, w: 16, h: 36, rx: 8 };
const co = { x: 104, y: 154, w: 32, h: 18, rx: 4 };
const vai = [[72, 202], [86, 168], [154, 168], [168, 202]];
const bong = { cx: 120, cy: 212, rx: 64, ry: 8 };
const matTrai = { cx: 98, cy: 106, r: 11 };
const matPhai = { cx: 142, cy: 106, r: 11 };
const den = { cx: 120, cy: 28, r: 10 };
const can = { x1: 120, y1: 62, x2: 120, y2: 38 };
const mieng = [[106, 126], [114, 132], [126, 132], [134, 126]];
const song = [[96, 186], [108, 186], [114, 176], [122, 192], [128, 184], [144, 184]];
const net = 4;

// Tính độ tương phản theo công thức WCAG 2.1
const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const tuongPhan = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const so = (v, d = 2) => v.toFixed(d).replace('.', ',');

const lechDau = (dau.x + dau.w / 2) - truc;
const luiKinh = kinh.x - dau.x;
const gocTrong = dau.rx - luiKinh;
const kheMat = (matPhai.cx - matPhai.r) - (matTrai.cx + matTrai.r);
const traiNgoai = taiTrai.x - net / 2;
const phaiNgoai = taiPhai.x + taiPhai.w + net / 2;
const trenNgoai = den.cy - den.r - net / 2;
const duoiNgoai = bong.cy + bong.ry;
const rongHinh = phaiNgoai - traiNgoai;
const caoHinh = duoiNgoai - trenNgoai;
const khoangTrongTai = taiTrai.w - net;
const phanAnVaoKhiNet16 = taiTrai.w - 16;

// Độ dài chuỗi gấp khúc sóng tín hiệu
let daiSong = 0;
for (let i = 1; i < song.length; i++) {
  daiSong += Math.hypot(song[i][0] - song[i - 1][0], song[i][1] - song[i - 1][1]);
}

const sang = {
  surface: '#ffffff', stage: '#efeee7', ink: '#1b2420', muted: '#525d57',
  shell: '#35685b', visor: '#15201d', eye: '#7ef2cb', outline: '#182b26', signal: '#eb9834'
};
const toi = {
  surface: '#192022', stage: '#20292c', ink: '#eaf0ed', muted: '#a1aea8',
  shell: '#3d7868', visor: '#0e1614', eye: '#86f7d1', outline: '#0e1815', signal: '#f4ad52'
};

console.log(`Trục giữa của khung viewBox ${vb.w} × ${vb.h}: x = ${truc}, độ lệch tâm khối đầu: ${lechDau} đơn vị`);
console.log(`Mặt kính lùi đều ${luiKinh} đơn vị quanh vỏ đầu, góc bo trong ${kinh.rx} (đúng bằng ${dau.rx} trừ ${luiKinh}, tức ${gocTrong})`);
console.log(`Hai tai đối xứng trục x = ${truc}: tai trái từ ${taiTrai.x} đến ${taiTrai.x + taiTrai.w}, tai phải từ ${taiPhai.x} đến ${taiPhai.x + taiPhai.w}`);
console.log(`Cổ áo bốn đỉnh đối xứng: đáy rộng ${vai[3][0] - vai[0][0]}, đỉnh rộng ${vai[2][0] - vai[1][0]}, cao ${vai[0][1] - vai[1][1]} đơn vị`);
console.log(`Hai mắt đặt ở x = ${matTrai.cx} và x = ${matPhai.cx}, khe trống giữa hai mép mắt là ${kheMat} đơn vị (đúng bằng đường kính một mắt)`);
console.log(`Cần ăng-ten nối từ y = ${can.y1} lên y = ${can.y2}, chạm đáy bóng đèn (tâm ${den.cy} cộng bán kính ${den.r})`);
console.log(`Đường sóng tín hiệu trên cổ áo gồm ${song.length} điểm, tổng chiều dài ${so(daiSong, 1)} đơn vị`);
console.log(`Nét viền dày ${net} đơn vị chia nửa trong nửa ngoài (${net / 2} đơn vị mỗi bên): lòng tai còn ${khoangTrongTai} đơn vị, tăng nét lên 16 thì lòng tai còn ${phanAnVaoKhiNet16} đơn vị`);
console.log(`Khung bao toàn hình tính cả viền và bóng: rộng ${rongHinh} (từ ${traiNgoai} đến ${phaiNgoai}), cao ${caoHinh} (từ ${trenNgoai} đến ${duoiNgoai})`);
console.log(`Tương phản chữ chính trên nền thẻ: ${so(tuongPhan(sang.ink, sang.surface))} lần ở nền sáng, ${so(tuongPhan(toi.ink, toi.surface))} lần ở nền tối`);
console.log(`Tương phản chữ phụ trên nền thẻ: ${so(tuongPhan(sang.muted, sang.surface))} lần ở nền sáng, ${so(tuongPhan(toi.muted, toi.surface))} lần ở nền tối`);
console.log(`Tương phản mắt sáng trên mặt kính: ${so(tuongPhan(sang.eye, sang.visor))} lần ở nền sáng, ${so(tuongPhan(toi.eye, toi.visor))} lần ở nền tối`);
console.log(`Tương phản sóng tín hiệu trên cổ áo: ${so(tuongPhan(sang.eye, sang.shell))} lần ở nền sáng, ${so(tuongPhan(toi.eye, toi.shell))} lần ở nền tối`);
