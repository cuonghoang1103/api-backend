/**
 * Bộ vẽ hạt rơi của giao diện mới (23/12/2026): canvas TRƯỚC nội dung, sau thanh trên. Vì đứng trước chữ nên độ đậm theo
 * vị trí ngang: hai lề đậm, cột chữ ở giữa rất nhạt (`doMo`). Hạt không có trạng thái: vị trí = hàm của (chỉ số, thời gian).
 * Sprite vẽ sẵn một lần ra canvas nhỏ rồi chỉ drawImage ⇒ 60 khung/giây.
 */
import type { Mua } from '@/lib/chuDeMua/logic';

export interface The { x: number; y: number; w: number; bo: number; hien: number }
export interface Khung { w: number; h: number; dpr: number; t: number; mua: Mua; toi: boolean; rong: number; mat: number; the: The[]; phaoHoa: boolean }

/** Số hạt mỗi lớp [xa, vừa, gần]. `giam` = hệ điều hành bật giảm chuyển động. */
export function soHat(w: number, giam: boolean): [number, number, number] {
  const g = w < 700 ? [32, 13, 4] : w < 1200 ? [84, 38, 12] : [150, 66, 22];
  return (giam ? g.map((x) => Math.ceil(x / 3)) : g) as [number, number, number];
}
/** Độ đậm theo vị trí ngang: 1 ở lề, `day` ở cột nội dung rộng `rong` giữa màn, chuyển mềm 90 px. */
export function doMo(x: number, w: number, rong: number, day: number): number {
  const lech = Math.abs(x - w / 2) - rong / 2;
  const k = Math.min(1, Math.max(0, (lech + 45) / 90));
  return day + (1 - day) * k * k * (3 - 2 * k);
}

const ngau = (i: number, s: number): number => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const TAU = Math.PI * 2;
type Anh = HTMLCanvasElement;
const kho = new Map<string, Anh>();
function anh(khoa: string, co: number, ve: (c: CanvasRenderingContext2D, r: number) => void): Anh {
  const cu = kho.get(khoa); if (cu) return cu;
  const cv = document.createElement('canvas'); cv.width = cv.height = co;
  const c = cv.getContext('2d')!; c.translate(co / 2, co / 2); ve(c, co / 2); kho.set(khoa, cv); return cv;
}

/** Bông tuyết sáu nhánh, sắc nét. Ba mẫu nhánh khác nhau. */
function bong(mau: number, toi: boolean): Anh {
  return anh(`bong${mau}${toi}`, 128, (c, r) => {
    const R = r * 0.78;
    if (!toi) { c.shadowColor = 'rgba(52,86,150,0.35)'; c.shadowBlur = 7; c.shadowOffsetY = 3; }
    c.strokeStyle = toi ? '#ffffff' : '#6f9be6'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 0; k < 6; k++) {
      c.save(); c.rotate((k * TAU) / 6); c.lineWidth = r * 0.085; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R);
      const nhanh = mau === 0 ? [[0.42, 0.24], [0.66, 0.2], [0.86, 0.11]] : mau === 1 ? [[0.55, 0.3], [0.82, 0.16]] : [[0.36, 0.16], [0.56, 0.28], [0.76, 0.2]];
      for (const [d, l] of nhanh) { c.moveTo(-l * R, -(d + l * 0.62) * R); c.lineTo(0, -d * R); c.lineTo(l * R, -(d + l * 0.62) * R); }
      c.stroke(); c.restore();
    }
    c.shadowColor = 'transparent'; c.fillStyle = toi ? '#dcebff' : '#a9c6f7'; c.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6 + TAU / 12; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2); }
    c.closePath(); c.fill();
  });
}
const cham = (toi: boolean, mem: boolean): Anh => anh(`cham${toi}${mem}`, 48, (c, r) => {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  const m = toi ? '235,244,255' : '112,150,216';
  g.addColorStop(0, `rgba(${m},1)`); g.addColorStop(mem ? 0.25 : 0.55, `rgba(${m},${mem ? 0.55 : 0.95})`); g.addColorStop(1, `rgba(${m},0)`);
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
});
const canh = (i: number): Anh => anh(`canh${i}`, 64, (c, r) => { // cánh đào, cánh mai
  c.fillStyle = ['#f58fb0', '#ffc2d4', '#f7c948'][i]; c.shadowColor = 'rgba(120,30,50,0.25)'; c.shadowBlur = 4; c.beginPath(); c.moveTo(0, r * 0.75); c.bezierCurveTo(r * 0.75, r * 0.3, r * 0.65, -r * 0.6, r * 0.16, -r * 0.75); c.lineTo(0, -r * 0.5); c.lineTo(-r * 0.16, -r * 0.75); c.bezierCurveTo(-r * 0.65, -r * 0.6, -r * 0.75, r * 0.3, 0, r * 0.75); c.fill();
});
const la = (i: number): Anh => anh(`la${i}`, 64, (c, r) => { // lá thu
  c.fillStyle = ['#d9622b', '#e8a317', '#b23a2e'][i]; c.shadowColor = 'rgba(90,40,10,0.28)'; c.shadowBlur = 4; c.beginPath(); c.moveTo(0, -r * 0.8); c.quadraticCurveTo(r * 0.7, -r * 0.1, 0, r * 0.6); c.quadraticCurveTo(-r * 0.7, -r * 0.1, 0, -r * 0.8); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(80,30,10,0.45)'; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(0, -r * 0.55); c.lineTo(0, r * 0.85); c.stroke();
});
const bui = (toi: boolean): Anh => anh(`bui${toi}`, 48, (c, r) => { // đốm nắng
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r); const m = toi ? '255,220,130' : '226,160,30';
  g.addColorStop(0, `rgba(${m},0.95)`); g.addColorStop(0.3, `rgba(${m},0.45)`); g.addColorStop(1, `rgba(${m},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
});

function hat(c: CanvasRenderingContext2D, im: Anh, x: number, y: number, co: number, goc: number, mo: number, lat = 1) {
  if (mo < 0.02) return;
  c.globalAlpha = mo;
  const k = c.getTransform(); c.translate(x, y); if (goc) c.rotate(goc); if (lat !== 1) c.scale(lat, 1);
  c.drawImage(im, -co / 2, -co / 2, co, co); c.setTransform(k);
}

export function veKhung(c: CanvasRenderingContext2D, k: Khung, so: [number, number, number]) {
  const { w, h, t, toi, mua, rong } = k;
  c.setTransform(k.dpr, 0, 0, k.dpr, 0, 0); c.clearRect(0, 0, w, h);
  const gio = Math.sin(t * 0.11) * 0.6 + Math.sin(t * 0.037 + 2) * 0.4; // gió đổi chậm
  const len = mua === 'ha' ? -1 : 1; // đốm nắng bay lên
  let i = 0;
  so.forEach((n, lop) => {
    const toc = [22, 40, 68][lop] * (mua === 'ha' ? 0.35 : mua === 'dong' ? 1 : 0.8), day = [0.5, 0.26, 0.14][lop];
    for (let j = 0; j < n; j++, i++) {
      const a = ngau(i, 1), b = ngau(i, 2), d = ngau(i, 3), e = ngau(i, 4);
      const v = toc * (0.75 + d * 0.5), cao = h + 80;
      const y0 = ((b * cao + t * v) % cao) - 40, y = len > 0 ? y0 : h - y0;
      let x = a * (w + 120) + Math.sin(t * (0.35 + d * 0.5) + e * TAU) * (10 + lop * 14) + gio * (20 + lop * 26);
      x = ((x % (w + 120)) + w + 120) % (w + 120) - 60;
      // tan dần khi gần mép dưới, và nhường chỗ trống ngay dưới thanh trên
      const bien = Math.min(1, Math.max(0, (y - k.mat + 6) / 40)) * Math.min(1, Math.max(0, (h - y) / 90));
      const mo = doMo(x, w, rong, day) * bien;
      if (mua === 'dong') {
        if (lop === 0) hat(c, cham(toi, true), x, y, 4 + d * 4, 0, mo * (toi ? 0.8 : 0.95));
        else if (lop === 1) { if (e > 0.45) hat(c, cham(toi, false), x, y, 5 + d * 4, 0, mo * 0.9); else hat(c, bong(i % 3, toi), x, y, 11 + d * 6, t * (d - 0.5) * 0.9, mo * 0.95); }
        else hat(c, bong(i % 3, toi), x, y, 22 + d * 16, t * (d - 0.5) * 0.7 + e * 3, mo * (toi ? 0.88 : 0.95));
      } else if (mua === 'xuan') hat(c, canh(i % 3), x, y, 8 + lop * 5 + d * 5, t * (0.4 + d) + e * TAU, mo * 0.92, 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + d) + e * 9)));
      else if (mua === 'thu') hat(c, la(i % 3), x, y, 10 + lop * 7 + d * 6, Math.sin(t * (0.7 + d) + e * TAU) * 1.3, mo * 0.92, 0.4 + 0.6 * Math.abs(Math.cos(t * (0.5 + d) + e * 7)));
      else hat(c, bui(toi), x, y, 6 + lop * 5 + d * 6, 0, mo * (0.45 + 0.4 * Math.sin(t * (0.8 + d) + e * TAU)));
    }
  });
  if (mua === 'dong') for (const o of k.the) dong(c, o, toi);
  if (k.phaoHoa) phao(c, k);
  c.globalAlpha = 1;
}

/** Tuyết đọng trên mép một thẻ: gò mềm, dày dần theo `hien` 0→1. */
function dong(c: CanvasRenderingContext2D, o: The, toi: boolean) {
  if (o.hien < 0.02) return;
  const cao = 7 * o.hien, x0 = o.x + o.bo * 0.55, x1 = o.x + o.w - o.bo * 0.55, n = Math.max(6, Math.round((x1 - x0) / 26));
  c.globalAlpha = Math.min(1, o.hien * 1.6) * (toi ? 0.92 : 1); c.beginPath(); c.moveTo(x0, o.y + 1.5);
  let xt = x0, yt = o.y + 0.5;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, mep = Math.min(i, n - i) / 2.2, y = o.y + 0.5 - cao * Math.min(1, mep) * (0.35 + 0.65 * ngau(Math.round(o.x) + i, 7));
    c.quadraticCurveTo(xt, yt, (xt + x) / 2, (yt + y) / 2); xt = x; yt = y;
  }
  c.quadraticCurveTo(xt, yt, x1, o.y + 1.5); c.closePath();
  const g = c.createLinearGradient(0, o.y - cao, 0, o.y + 2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, toi ? '#bcd3f5' : '#cfe0fb'); c.fillStyle = g;
  if (!toi) { c.shadowColor = 'rgba(70,105,170,0.45)'; c.shadowBlur = 3; c.shadowOffsetY = 1; }
  c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
}

/** Pháo hoa nhỏ ở hai góc trên, mỗi bông 2 giây, cách nhau. */
function phao(c: CanvasRenderingContext2D, k: Khung) {
  const MAU = k.toi ? ['#ffd166', '#ff7aa8', '#7ee0ff', '#b79bff'] : ['#d98200', '#d6336c', '#0b7fb8', '#6a45e0'];
  for (let b = 0; b < 4; b++) {
    const chu = 4.4 + b * 1.1, tt = k.t + b * 1.9, n = Math.floor(tt / chu), p = (tt % chu) / 2.1;
    if (p >= 1) continue;
    const trai = ngau(n, b + 20) > 0.5, le = Math.min(k.w * 0.42, Math.max(190, (k.w - k.rong) / 2));
    const x = (trai ? 0 : k.w - le) + le * (0.2 + 0.6 * ngau(n, b + 21)), y = k.mat + 50 + ngau(n, b + 22) * k.h * 0.26;
    if (p < 0.24) { const q = p / 0.24; c.globalAlpha = 0.8; c.fillStyle = MAU[n % 4]; c.beginPath(); c.arc(x, y + (1 - q) * 110, 1.8, 0, TAU); c.fill(); continue; }
    const q = (p - 0.24) / 0.76, R = (46 + ngau(n, 23) * 34) * (1 - Math.pow(1 - q, 3)); c.fillStyle = MAU[(n + b) % 4];
    for (let i = 0; i < 26; i++) { const a = (i * TAU) / 26, r = R * (i % 2 ? 1 : 0.62); c.globalAlpha = (1 - q) * (0.65 + 0.35 * Math.sin(k.t * 22 + i)); c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * 16, 2.1 * (1 - q * 0.6), 0, TAU); c.fill(); }
  }
}
