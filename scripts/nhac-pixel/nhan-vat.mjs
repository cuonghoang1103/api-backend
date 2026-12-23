/** Các con pixel của trang nhạc. Mỗi hàm nhận số khung (0..7), trả Tranh. Nhịp: đầu gật ở khung 2–4, chân gõ ở khung 3. */
import { Cat, DaGiac, E, Gop, Hop, Tranh, V, Vong } from './may-ve.mjs';
const TRANG = ['#b3abc9', '#d3cde0', '#ebe7f0', '#faf8f6', '#ffffff'], DEN = ['#14151e', '#242734', '#383d4e', '#5a6178'], DO = ['#7c1c33', '#b52f42', '#e2515a', '#ff8f86'], VANG = ['#a2530e', '#d57e17', '#f6a933', '#ffd675'];
const TUYET = ['#93a9d2', '#bccdea', '#dde8f8', '#f5f9ff', '#ffffff'], XANH = ['#1c5a56', '#2b8276', '#45ab94', '#7dd3b6'], CAM = ['#a94a1d', '#d97030', '#f49a4c', '#ffc67d'], GO = ['#4a2c23', '#6e4331', '#936044', '#b98259'];
const SANG_TR = [0.06, 0.26, 0.52, 0.86];
const V_TR = '#4b4468', V_DEN = '#0b0c12', V_DO = '#4d1023', V_TU = '#3d4f7d', V_XA = '#123c3c', V_CAM = '#6b2a14', V_GO = '#2b1813';
const GAT = [0, 0, 1, 2, 2, 1, 0, 0], NGHIENG = [0, 0, 0, 1, 1, 0, 0, 0];
const matCuoi = (t, x, y, c, n = 7) => { const g = n === 7 ? ['..###..', '.#####.', '##...##', '#.....#'] : ['.###.', '##.##', '#...#']; t.luoi(g, { '#': c }, x - (n - 1) / 2 - 0.5, y - 2); };
const matMo = (t, x, y, c) => t.luoi(['.###.', '#####', '#####', '#####', '#####', '.###.'], { '#': c }, x - 2.5, y - 3).dat(x - 1.5, y - 2, '#ffffff', 2, 2).dat(x + 0.5, y + 1, '#8c86b0', 1, 1);

/** CuongMini: đầu và tai nghe, tâm đầu ở (cx, cy); k = cỡ so với bản lớn. */
function dauMini(t, cx, cy, mat, k = 1) {
  const e = (x, y, rx, ry, n) => E(cx + x * k, cy + y * k, rx * k, ry * k, n), nho = k < 1;
  for (const s of [-1, 1]) t.khoi(e(s * 16.5, -13.5, 7.2, 7), DEN, { vien: V_DEN }).khoi(e(s * 16.2, -12.6, 3.6, 3.4), ['#3b3448', '#574b62'], { vien: V_DEN });
  t.khoi(e(0, 0, 22, 17, 2.35), TRANG, { vien: V_TR, tach: '#1d1c2a', nguong: SANG_TR });
  t.khoi(Vong(cx, cy + k, 22.6 * k, 20.5 * k, Math.max(2.1, 2.5 * k), (x, y) => y < cy - k), DO, { vien: V_DO, tach: '#8f87a8' });
  for (const s of [-1, 1]) t.khoi(e(s * 19.6, 2, 3.6, 7.4, 2.4), ['#2a1a28', '#40283a', '#5b3b4f'], { vien: V_DO, tach: '#b1a9c4' }).khoi(e(s * 23.2, 2, 4.6, 8.6, 2.5), DO, { vien: V_DO, tach: V_DO }).khoi(e(s * 24, 1.4, 1.9, 4, 2.4), ['#ffb7a8', '#ffe0d2'], { vien: V_DO });
  const mx = Math.round(8 * k); for (const s of [-1, 1]) mat === 'mo' ? matMo(t, cx + s * mx, cy + 1.5, '#1b1a28') : matCuoi(t, cx + s * mx, cy + 1.5, '#1b1a28', nho ? 5 : 7);
  for (const s of [-1, 1]) t.khoi(e(s * 13, 6.8, 3.1, 1.9), ['#ffb3c1', '#ffc9d2'], { vien: null });
  t.khoi(E(cx, cy + 4.6 * k, 2.6 * Math.max(k, 0.85), 1.7), ['#1d1822', '#3a2f3d', '#7c6f86'], { vien: null }).luoi(nho ? ['#.#.#', '.#.#.'] : ['#..#..#', '.##.##.'], { '#': '#6b6283' }, cx - (nho ? 2.5 : 3.5), cy + (nho ? 6 : 7));
}
/** Đầu nhỏ cho ô cạnh tên trang (48×44). */
export function miniDau(f = 0) { const t = new Tranh(48, 44); t.khoi(E(24, 37.5, 11.5, 4.4, 2.6), VANG, { vien: '#6d350a' }); dauMini(t, 24, 21 + [0, 0, 1, 1, 1, 1, 0, 0][f], 'cuoi', 0.79); return t.vien(); }
export function mini(f = 0) {
  const t = new Tranh(64, 72), g = GAT[f], ng = NGHIENG[f], go = f === 3 || f === 4 ? -1.6 : 0;
  t.khoi(E(32, 55, 15.5, 13.5, 2.2), TRANG, { vien: V_TR, nguong: SANG_TR });
  for (const s of [-1, 1]) t.khoi(V(32 + s * 13, 48, 32 + s * 17.5, 57 - (s > 0 ? go : 0), 4.4, 4.8), DEN, { vien: V_DEN, tach: '#8f87a8' });
  t.khoi(E(20.5, 65.5, 7.6, 4.9), DEN, { vien: V_DEN, tach: '#8f87a8' }).khoi(E(43.5, 65.5 + go * 0.7, 7.6, 4.9), DEN, { vien: V_DEN, tach: '#8f87a8' });
  for (const [x, y] of [[19.5, 66], [44.5, 66 + go * 0.7]]) t.khoi(E(x, y, 2.6, 2), ['#e58ba0', '#ffb3c1'], { vien: null });
  t.khoi(V(39, 48, 42.5, 57, 3.4, 3), VANG, { vien: '#6d350a', tach: '#8a5a55' }).dat(41, 58, VANG[0], 1, 2).dat(43, 58, VANG[0], 1, 2);
  t.khoi(E(32, 46.6, 15.4, 4.2, 2.5), VANG, { vien: '#6d350a', tach: '#8a5a55' });
  dauMini(t, 32 + ng * 0.6, 25 + g, f === 6 ? 'mo' : 'cuoi');
  return t.vien().bong(32, 69.4, 22, 2.4);
}
/** Gấu tuyết đội mũ len, đung đưa và vẫy hai tay. */
export function gau(f = 0) {
  const t = new Tranh(64, 72), d = [0, 1, 1, 0, 0, -1, -1, 0][f], n = [0, 0, 1, 1, 0, 0, 1, 1][f];
  t.khoi(E(32, 55, 17, 14, 2.2), TUYET, { vien: V_TU }).khoi(E(32, 57.5, 10.5, 9), ['#dbe7f8', '#f1f6ff', '#ffffff'], { vien: V_TU });
  t.khoi(V(18.5, 49, 11, 49 + d * 5, 4.8, 4.6), TUYET, { vien: V_TU, tach: '#8297c4' }).khoi(V(45.5, 49, 53, 49 - d * 5, 4.8, 4.6), TUYET, { vien: V_TU, tach: '#8297c4' });
  for (const s of [-1, 1]) t.khoi(E(32 + s * 10.5, 66, 7.4, 4.6), TUYET, { vien: V_TU, tach: '#8297c4' }).khoi(E(32 + s * 10.5, 66.6, 3, 2.2), ['#9fb0d6', '#b7c6e6'], { vien: null });
  const x = 32 + d, y = 27 + n;
  for (const s of [-1, 1]) t.khoi(E(x + s * 16, y - 8, 5.6, 5.4), TUYET, { vien: V_TU }).khoi(E(x + s * 16, y - 7.6, 2.8, 2.6), ['#f0a3b4', '#ffc0cb'], { vien: null });
  t.khoi(E(x, y, 20.5, 16.5, 2.25), TUYET, { vien: V_TU, tach: '#8297c4' });
  t.khoi(V(38, 47, 43, 57, 3.6, 3), DO, { vien: V_DO, tach: '#8297c4' }).khoi(E(32, 45.6, 15.5, 4.1, 2.5), DO, { vien: V_DO, tach: '#8297c4' });
  for (let i = 0; i < 5; i++) t.dat(21 + i * 5, 44, DO[0], 1, 3);
  t.khoi(Cat(E(x, y - 8, 17.5, 14.5, 2.2), (a, b) => b < y - 8.5), XANH, { vien: V_XA, tach: '#8297c4' });
  t.moi((a, b, q) => { if (t.id[q] === t.bo.length - 1 && Math.floor((a - x + 40) % 5) === 0) t.p[q] = XANH[0]; });
  t.khoi(E(x, y - 8.6, 19, 3.8, 2.8), ['#c2cce0', '#e4eaf5', '#ffffff'], { vien: V_XA, tach: V_XA });
  t.khoi(E(x, y - 23, 4.4, 4.2), ['#c2cce0', '#e4eaf5', '#ffffff'], { vien: V_XA, tach: V_XA });
  t.khoi(E(x, y + 6, 8, 5.8), ['#e3ecfa', '#ffffff'], { vien: null }).khoi(E(x, y + 3.4, 3.2, 2.2), ['#141a35', '#2c3560', '#7f8cc0'], { vien: null }).luoi(['#...#...#', '.###.###.'], { '#': '#55648f' }, x - 4.5, y + 7);
  if (f === 5) { t.dat(x - 11, y + 1, '#1b2242', 5, 1).dat(x + 6, y + 1, '#1b2242', 5, 1); } else { matMo(t, x - 8.5, y + 1, '#1b2242'); matMo(t, x + 8.5, y + 1, '#1b2242'); }
  for (const s of [-1, 1]) t.khoi(E(x + s * 13.6, y + 6, 2.8, 1.7), ['#ffb9c6', '#ffd0d8'], { vien: null });
  return t.vien().bong(32, 69.6, 22, 2.3);
}
/** Mèo ngủ cuộn cạnh loa: loa đập theo nhịp, mèo thở, đuôi khẽ động. */
export function meo(f = 0) {
  const t = new Tranh(96, 60), th = [0, 0.4, 0.9, 1.2, 1.2, 0.9, 0.4, 0][f], loa = [0, 0, 1, 2, 1, 0, 0, 0][f];
  t.khoi(E(18, 32, 16, 25, 7), GO, { vien: V_GO, nguong: [0.2, 0.62, 0.86] }).khoi(E(18, 32, 13, 22, 8), ['#1b1b28', '#28293a', '#35374b'], { vien: V_GO });
  for (const [cy, r] of [[19, 5.5], [40, 9.5]]) { const q = r + (r > 6 ? loa * 0.35 : 0); t.khoi(E(18, cy, q, q), ['#4b4f66', '#7a8099', '#b9bfd4'], { vien: null }).khoi(E(18, cy, q - 1.8, q - 1.8), ['#12131c', '#1f2130', '#33374b'], { vien: null }).khoi(E(18, cy, r * 0.36 + loa * 0.25, r * 0.36 + loa * 0.25), DO, { vien: null }); }
  t.dat(26, 11, '#7dd3b6', 2, 2);
  const by = 42 - th * 0.5;
  t.khoi(E(66, by, 22, 13.5 + th * 0.5, 2.1), CAM, { vien: V_CAM });
  t.moi((x, y, q) => { if (t.id[q] !== t.bo.length - 1) return; const u = (x - 66) / 22, v = (y - by) / 13.5; for (const s of [-0.25, 0.12, 0.48]) if (Math.abs(u - s - v * v * 0.16) < 0.055 && v < -0.18 && v > -0.94) t.p[q] = CAM[0]; });
  t.khoi(V(84, 49, 72 - (f > 4 ? 1 : 0), 54.4, 4.4, 4), CAM, { vien: V_CAM, tach: V_CAM }).khoi(V(72 - (f > 4 ? 1 : 0), 54.4, 62 - (f > 4 ? 1.5 : 0), 54 - (f > 4 ? 1 : 0), 4, 3.4), ['#c9b8a8', '#efe2d2', '#fff6e9'], { vien: V_CAM, tach: V_CAM });
  const hx = 48, hy = 42.5;
  for (const s of [-1, 1]) t.khoi(DaGiac([[hx + s * 12.5, hy - 5], [hx + s * 11.5, hy - 16], [hx + s * 2.5, hy - 9]], s < 0 ? 0.9 : 0.6), CAM, { vien: V_CAM, tach: V_CAM }).khoi(DaGiac([[hx + s * 10.6, hy - 7], [hx + s * 10, hy - 12.6], [hx + s * 5.4, hy - 9]], 0.8), ['#d9788a', '#ffb0bd'], { vien: null });
  t.khoi(E(hx, hy, 14, 11, 2.2), CAM, { vien: V_CAM, tach: V_CAM });
  for (const [x, w] of [[hx - 4, 1.6], [hx, 1.8], [hx + 4, 1.6]]) t.khoi(V(x, hy - 10, x, hy - 6, w * 0.7, 0.8), [CAM[0], CAM[0]], { vien: null });
  t.khoi(Gop(E(hx - 3, hy + 5, 4.6, 3.9), E(hx + 3, hy + 5, 4.6, 3.9)), ['#efe2d2', '#fff6e9', '#ffffff'], { vien: null });
  for (const s of [-1, 1]) t.luoi(['#....#', '.####.'], { '#': '#4a1d12' }, hx + s * 7 - 3, hy);
  t.luoi(['###', '.#.'], { '#': '#c2566b' }, hx - 1.5, hy + 2.5).luoi(['#.#.#', '.#.#.'], { '#': '#8a4a34' }, hx - 2.5, hy + 5);
  for (const s of [-1, 1]) t.dat(s < 0 ? hx - 13 : hx + 9, hy + 4, '#fff1dc', 4, 1).dat(s < 0 ? hx - 12 : hx + 9, hy + 6, '#fff1dc', 3, 1);
  t.khoi(E(hx - 7, 54.6, 5.4, 3.2), CAM, { vien: V_CAM, tach: V_CAM }).khoi(E(hx + 5, 55, 5.4, 3), CAM, { vien: V_CAM, tach: V_CAM });
  t.vien().bong(56, 57.8, 36, 2.1);
  const z = (x, y, c) => t.luoi(['####', '..#.', '.#..', '####'], { '#': c }, x, y); if (f > 1) z(34, 20 - f, f > 5 ? '#c9b6ff80' : '#c9b6ff'); if (f > 3) z(41, 14 - f * 0.8, '#c9b6ffaa');
  return t;
}
/** Chim nhỏ đứng trên thanh, gõ mỏ theo nhịp. */
export function chim(f = 0) {
  const t = new Tranh(48, 48), g = [0, 0, 1.5, 3, 3, 1.5, 0, 0][f], X = ['#1f3f78', '#2f62ab', '#4b8ad4', '#86bdf1'], VX = '#132a55';
  t.khoi(V(12, 25, 3.5, 33 - g * 0.6, 3.2, 1.8), X, { vien: VX }).khoi(E(20, 27, 12.5, 11, 2.1, 0.25), X, { vien: VX, tach: VX });
  t.khoi(E(26, 30, 8.6, 7.8), ['#c0552a', '#e9803f', '#ffad63', '#ffd09a'], { vien: '#6b2a14' });
  t.khoi(E(29.5, 17 + g, 9.8, 9.2), X, { vien: VX, tach: VX }).khoi(E(33, 20.5 + g, 5.6, 4.8), ['#e9803f', '#ffad63', '#ffd09a'], { vien: '#6b2a14' });
  t.khoi(DaGiac([[37.5, 15.5 + g], [45.5, 19 + g * 1.5], [37.5, 21 + g]], (x, y) => (y < 18.6 + g ? 0.9 : 0.3)), ['#c47d12', '#f0b02f', '#ffd768'], { vien: '#6b4208', tach: '#6b4208' });
  t.khoi(E(33, 15.6 + g, 2.7, 2.8), ['#12131c', '#12131c'], { vien: null }).dat(32, 14 + g, '#ffffff', 1.4, 1.4);
  t.khoi(E(15.5, 27.5 + (f === 3 ? -1 : 0), 8.6, 5.8, 2, 0.5), ['#1a3568', '#274f91', '#3a72bd'], { vien: VX, tach: VX }).dat(10, 30, '#86bdf1', 5, 1).dat(12, 27, '#86bdf1', 5, 1);
  for (const x of [20, 25]) t.dat(x, 37, '#d98a2b', 2, 5).dat(x - 1.6, 41, '#d98a2b', 5, 1.6);
  return t.vien();
}
/** Bìa đĩa hé đĩa than: núi tuyết trên bìa, vệt sáng quay trên mặt đĩa. */
export function dia(f = 0) {
  const t = new Tranh(56, 56), cx = 36, cy = 28, r = 18.6, a0 = (f / 8) * Math.PI;
  t.khoi(E(cx, cy, r, r), ['#15161f', '#1c1e2a'], { vien: '#08080d', nguong: [0.6] });
  t.moi((x, y, q) => { const d = Math.hypot(x - cx, y - cy); if (d >= r - 0.6) return; const a = Math.atan2(y - cy, x - cx), s = Math.abs(Math.cos(a - a0 + 0.9)); if (Math.abs((d % 3.1) - 1.5) < 0.52 && d > 8) t.p[q] = '#30334a'; if (d > 7.6 && s > 0.955) t.p[q] = Math.abs((d % 3.1) - 1.5) < 0.52 ? '#8f97bd' : '#4b5070'; });
  t.khoi(E(cx, cy, 6.6, 6.6), VANG, { vien: null, nguong: [0.1, 0.45, 0.85] }).dat(cx - 4.5 * Math.cos(a0) - 0.5, cy - 4.5 * Math.sin(a0) - 0.5, '#8a4508', 1.6, 1.6).khoi(E(cx, cy, 1.5, 1.5), ['#15161f', '#15161f'], { vien: null });
  const bx = 4, by = 10, w = 30, h = 36;
  t.khoi(E(bx + w / 2, by + h / 2, w / 2, h / 2, 12), ['#22335f', '#22335f'], { vien: '#101a36', tach: '#07080f' });
  const trong = (x, y) => x > bx + 1 && x < bx + w - 1 && y > by + 1 && y < by + h - 1;
  t.khoi(Cat(Hop(bx, by, w, h, (x, y) => (y - by) / h), trong), ['#24376b', '#3a5596', '#6680bd', '#e8a07c'], { vien: null, nguong: [0.2, 0.4, 0.58], muot: 0.16 });
  t.khoi(E(bx + 20, by + 9, 5, 5), ['#ffdf9a', '#fff3cf', '#ffffff'], { vien: null });
  const nui = (px, py, ro, m, tu) => { t.khoi(Cat(DaGiac([[px - ro, by + h], [px, py], [px + ro, by + h]], (x) => (x < px ? 0.9 : 0.2)), trong), m, { vien: null }); t.khoi(Cat(DaGiac([[px - tu * 0.62, py + tu], [px, py], [px + tu * 0.62, py + tu], [px + tu * 0.2, py + tu * 0.72], [px - tu * 0.12, py + tu * 1.12]], (x) => (x < px ? 0.9 : 0.2)), trong), ['#b9c9ea', '#ffffff'], { vien: null }); };
  nui(bx + 9, by + 14, 15, ['#334a80', '#4c69a6'], 7); nui(bx + 21, by + 18, 14, ['#23345f', '#38528a'], 6.5);
  t.khoi(Cat(Gop(E(bx + 6, by + h + 1, 14, 6), E(bx + 24, by + h + 2, 15, 6.5)), trong), ['#cfdcf5', '#ffffff'], { vien: null });
  t.dat(bx + 1, by + 1, '#7f97cf', 1, h - 2).dat(bx + w - 2, by + 1, '#141f40', 1, h - 2);
  return t.vien('#0c0f1e').bong(28, 48.4, 23, 1.8);
}
/** Nốt nhạc bay lên khi đang phát. */
export function not() { const t = new Tranh(16, 18); t.khoi(E(5, 13, 3.4, 2.6, 2, -0.35), VANG, { vien: '#6d350a' }).khoi(Hop(7, 3, 1.6, 10), [VANG[2]], { vien: '#6d350a', nguong: [] }).khoi(DaGiac([[7, 2.5], [13.6, 5], [13.6, 9.2], [7, 6.2]], 0.7), [VANG[1], VANG[2], VANG[3]], { vien: '#6d350a' }); return t.vien(); }
