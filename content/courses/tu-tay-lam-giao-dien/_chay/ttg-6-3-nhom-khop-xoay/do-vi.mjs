import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(dir, '..', 'tep', 'loi-giai.html'), 'utf8');

const layLuat = (id) => {
  const m = html.match(new RegExp(`#${id}\\s*\\{([\\s\\S]*?)\\}`));
  if (!m) throw new Error(`Không thấy #${id}`);
  const o = m[1].match(/transform-origin:\s*([-\d.]+)px\s+([-\d.]+)px/);
  const r = m[1].match(/transform:\s*rotate\(([-\d.]+)deg\)/);
  return {
    tam: [Number(o[1]), Number(o[2])],
    goc: Number(r[1]),
  };
};

const xoay = ([x, y], [px, py], deg) => {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const dx = x - px;
  const dy = y - py;
  return [px + dx * c - dy * s, py + dx * s + dy * c];
};

const apChuoi = (diem, chuoi) => chuoi.reduce((p, [tam, goc]) => xoay(p, tam, goc), diem);
const kc = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

const torso = layLuat('torso');
const shoulder = layLuat('shoulder');
const elbow = layLuat('elbow');
const hand = layLuat('hand');

const pVaiTrongThan = apChuoi(shoulder.tam, [[torso.tam, torso.goc]]);
const pVaiTrongVai = apChuoi(shoulder.tam, [[shoulder.tam, shoulder.goc], [torso.tam, torso.goc]]);
const pKhuyuTrongVai = apChuoi(elbow.tam, [[shoulder.tam, shoulder.goc], [torso.tam, torso.goc]]);
const pKhuyuTrongKhuyu = apChuoi(elbow.tam, [[elbow.tam, elbow.goc], [shoulder.tam, shoulder.goc], [torso.tam, torso.goc]]);
const pCoTay = apChuoi(hand.tam, [[hand.tam, hand.goc], [elbow.tam, elbow.goc], [shoulder.tam, shoulder.goc], [torso.tam, torso.goc]]);
const pDauTay = apChuoi([186, 286], [[hand.tam, hand.goc], [elbow.tam, elbow.goc], [shoulder.tam, shoulder.goc], [torso.tam, torso.goc]]);

const tongGoc = torso.goc + shoulder.goc + elbow.goc + hand.goc;
const lechGoc0 = kc(xoay(shoulder.tam, [0, 0], shoulder.goc), shoulder.tam);
const lechGiuaCanhTay = kc(xoay(shoulder.tam, [186, 200], shoulder.goc), shoulder.tam);
const pKhuyuBuoc3 = xoay(elbow.tam, shoulder.tam, shoulder.goc);
const tamManHinhBuoc3 = [Math.round(pKhuyuBuoc3[0]), Math.round(pKhuyuBuoc3[1])];
const lechKhuyu = kc(xoay(elbow.tam, tamManHinhBuoc3, elbow.goc), elbow.tam);

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tuongPhan = (a, b) => {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const mau = (ten, khoi) => khoi.match(new RegExp(`--${ten}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
const sang = html.split('@media (prefers-color-scheme: dark)')[0];
const toi = html.split('@media (prefers-color-scheme: dark)')[1];

console.log(`Độ hở ở chốt vai sau khi xoay: ${vn(kc(pVaiTrongThan, pVaiTrongVai))} đơn vị, chốt nằm tại (${vn(pVaiTrongVai[0])}; ${vn(pVaiTrongVai[1])}).`);
console.log(`Độ hở ở chốt khuỷu sau khi xoay: ${vn(kc(pKhuyuTrongVai, pKhuyuTrongKhuyu))} đơn vị, chốt nằm tại (${vn(pKhuyuTrongKhuyu[0])}; ${vn(pKhuyuTrongKhuyu[1])}).`);
console.log(`Chốt cổ tay nằm tại (${vn(pCoTay[0])}; ${vn(pCoTay[1])}), đầu bàn tay lên tới (${vn(pDauTay[0])}; ${vn(pDauTay[1])}).`);
console.log(`Tổng góc tích luỹ ở bàn tay: ${tongGoc} độ (chỉ nghiêng ${180 + tongGoc} độ so với phương thẳng đứng).`);
console.log(`Nếu quên đặt tâm xoay vai (mặc định góc trên trái): chốt vai bật xa ${vn(lechGoc0)} đơn vị.`);
console.log(`Nếu đặt tâm xoay vai ở giữa cánh tay trên (186; 200): chốt vai trượt khỏi hốc ${vn(lechGiuaCanhTay)} đơn vị.`);
console.log(`Nếu đặt tâm xoay khuỷu theo toạ độ màn hình ở Bước 3 (${tamManHinhBuoc3[0]}; ${tamManHinhBuoc3[1]}): cẳng tay bật khỏi khuỷu ${vn(lechKhuyu)} đơn vị.`);
console.log(`Tương phản chữ tiêu đề nền sáng: ${vn(tuongPhan(mau('ink', sang), mau('surface', sang)))} lần; chữ phụ nền sáng: ${vn(tuongPhan(mau('muted', sang), mau('surface', sang)))} lần.`);
console.log(`Tương phản chữ tiêu đề nền tối: ${vn(tuongPhan(mau('ink', toi), mau('surface', toi)))} lần; chữ phụ nền tối: ${vn(tuongPhan(mau('muted', toi), mau('surface', toi)))} lần.`);
