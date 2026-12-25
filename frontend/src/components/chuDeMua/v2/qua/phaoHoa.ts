/**
 * Pháo hoa toàn trang: MỘT canvas, tạo lúc mở quà và gỡ khi xong. Giới hạn số hạt và độ nét theo cỡ màn; khung hình chậm thì tự bớt hạt, chậm nữa thì hạ độ nét.
 * Mỗi hạt là một vệt ngắn ngược hướng bay, gom theo màu và độ đậm nên mỗi khung chỉ vài chục lần tô dù có mấy trăm hạt. Xong là không còn gì chạy.
 */
import { docNac } from '../../../cuongmini/mucMay';
import { TUYET_NAC } from '../../../cuongmini/luatMuot';

export interface TuyChon { /** điểm hộp quà, toạ độ màn */ x: number; y: number; toi: boolean; xong: () => void }
const BANG = [['#ffcf5c', '#fff3cf'], ['#ff5f7a', '#ffd3da'], ['#5fe3b0', '#dcfff1'], ['#8ea2ff', '#e4e9ff'], ['#ff9a4d', '#ffe6cd'], ['#c98bff', '#f2e2ff']] as const;
type Kieu = 'doi' | 'sao' | 'tim' | 'lieu' | 'vong';
/** Hết giờ thì gỡ canvas dù còn hạt. */
export const DAI = 4300;
export const tranHat = (w: number): number => (w < 700 ? 230 : 620);
const soHat = (w: number): number => (w < 700 ? 46 : 84);
interface Phat { t: number; x: number; y: number; k: number; mau: number; kieu: Kieu }
/** Lịch bắn: ms, chỗ nổ (phần của màn), cỡ. Điện thoại bớt vài quả và nhỏ lại. */
export const lichBan = (w: number): Phat[] => {
  const ds: Phat[] = [{ t: 40, x: 0.5, y: 0.27, k: 1.15, mau: 0, kieu: 'doi' }, { t: 380, x: 0.19, y: 0.25, k: 1, mau: 1, kieu: 'sao' }, { t: 560, x: 0.81, y: 0.24, k: 1, mau: 3, kieu: 'doi' }, { t: 960, x: 0.35, y: 0.46, k: 0.8, mau: 2, kieu: 'vong' }, { t: 1140, x: 0.67, y: 0.17, k: 1.05, mau: 5, kieu: 'doi' }, { t: 1460, x: 0.12, y: 0.5, k: 0.85, mau: 4, kieu: 'doi' }, { t: 1600, x: 0.89, y: 0.52, k: 0.85, mau: 2, kieu: 'sao' }, { t: 1900, x: 0.5, y: 0.25, k: 1.3, mau: 1, kieu: 'tim' }, { t: 2060, x: 0.24, y: 0.2, k: 1.05, mau: 0, kieu: 'lieu' }, { t: 2200, x: 0.77, y: 0.22, k: 1.05, mau: 0, kieu: 'lieu' }];
  return w < 700 ? ds.filter((_, i) => ![3, 5, 6].includes(i)).map((p) => ({ ...p, k: p.k * 0.62 })) : ds;
};
interface Hat { x: number; y: number; vx: number; vy: number; song: number; doi: number; mau: number; can: number; nang: number; nhay: boolean }
/** Vận tốc theo hướng của từng kiểu, 1 = mép ngoài. */
function hinh(kieu: Kieu, a: number): [number, number] {
  if (kieu === 'tim') { const s = Math.sin(a); return [s ** 3 * 0.98, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16.5]; }
  const r = kieu === 'sao' ? 0.52 + 0.48 * Math.abs(((a / (Math.PI * 2)) * 5 % 1) * 2 - 1) ** 1.3 : 1; return [Math.sin(a) * r, -Math.cos(a) * r];
}
export function banPhaoHoa({ x: qx, y: qy, toi, xong }: TuyChon): () => void {
  const cv = document.createElement('canvas'); let W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 1.25);
  cv.setAttribute('aria-hidden', 'true'); cv.dataset.phaoHoa = ''; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:104;pointer-events:none;contain:strict'; const c = cv.getContext('2d'); if (!c) { xong(); return () => undefined; }
  const co = () => { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round'; c.globalCompositeOperation = toi ? 'lighter' : 'source-over'; }; co(); document.body.appendChild(cv);
  const lich = lichBan(W).map((l) => ({ ...l, x: l.x * W, y: l.y * H, no: 0 })), hat: Hat[] = [], tran = tranHat(W); let ti: number = TUYET_NAC[docNac()], raf = 0, truoc = 0, dau = 0, cham = 0, het = false;
  const them = (h: Hat) => { if (hat.length < tran * ti) hat.push(h); };
  const no = (l: Phat) => {
    const n = Math.round(soHat(W) * ti), V = 500 * l.k, can = l.kieu === 'lieu' ? 1.7 : 2.3;
    for (let i = 0; i < n; i += 1) { const trong = l.kieu === 'doi' && i % 3 === 0, a = (i / n) * Math.PI * 2 + (l.kieu === 'doi' || l.kieu === 'lieu' ? Math.random() * 0.2 : 0), [hx, hy] = hinh(l.kieu, a), v = V * (trong ? 0.5 : l.kieu === 'lieu' ? 0.45 + Math.random() * 0.5 : l.kieu === 'doi' ? 0.84 + Math.random() * 0.2 : 1); them({ x: l.x, y: l.y, vx: hx * v, vy: hy * v, song: 0, doi: (l.kieu === 'lieu' ? 1.5 : 1.05) + Math.random() * 0.45, mau: l.mau * 2 + (trong ? 1 : 0), can, nang: l.kieu === 'lieu' ? 190 : 95, nhay: i % 3 === 0 }); }
  };
  /* Tia vọt ra từ hộp quà ngay lúc nắp bật. */
  for (let i = 0; i < (W < 700 ? 26 : 46); i += 1) { const a = (Math.random() - 0.5) * 1.35, v = 300 + Math.random() * 420; them({ x: qx, y: qy, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, song: 0, doi: 0.7 + Math.random() * 0.7, mau: Math.floor(Math.random() * BANG.length) * 2, can: 1.9, nang: 420, nhay: true }); }
  const doiCo = () => { W = window.innerWidth; H = window.innerHeight; co(); }; window.addEventListener('resize', doiCo);
  const dung = () => { if (het) return; het = true; cancelAnimationFrame(raf); window.removeEventListener('resize', doiCo); cv.remove(); xong(); };
  const ve = (nay: number) => {
    if (!dau) { dau = nay; truoc = nay; } const ms = nay - truoc, dt = Math.min(0.05, ms / 1000), T = nay - dau; truoc = nay;
    /* Khung chậm: bớt hạt còn sáu phần, rồi hạ độ nét về 1, rồi bớt hạt lần nữa. */
    if (ms > 26 && T > 120) { cham += 1; if (cham === 5) { ti = 0.6; hat.length = Math.min(hat.length, Math.round(tran * ti)); } else if (cham === 14 && dpr > 1) { dpr = 1; co(); } else if (cham === 28) ti = 0.35; }
    c.clearRect(0, 0, W, H);
    for (const l of lich) {
      const u = (T - l.t) / 420; if (u < 0) continue; const tim = l.x - qx, doc = l.y - qy, cho = (v: number): [number, number] => { const e = 1 - (1 - Math.max(0, Math.min(1, v))) ** 2; return [qx + tim * e, qy + doc * e]; };
      if (u >= 1) { if (!l.no) { l.no = T; no(l); } /* chớp sáng ngắn ở chỗ nổ */ const f = (T - l.no) / 170; if (f < 1) { c.globalAlpha = 0.42 * (1 - f); c.fillStyle = BANG[l.mau][1]; c.beginPath(); c.arc(l.x, l.y, (14 + 34 * f) * l.k, 0, 6.2832); c.fill(); } continue; }
      const [a, b] = cho(u - 0.13), [x, y] = cho(u); c.globalAlpha = 0.85; c.strokeStyle = BANG[l.mau][0]; c.lineWidth = 2.4; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke();
    }
    for (let i = hat.length - 1; i >= 0; i -= 1) { const h = hat[i]; h.song += dt; if (h.song >= h.doi) { hat[i] = hat[hat.length - 1]; hat.pop(); continue; } const g = Math.exp(-h.can * dt); h.vx *= g; h.vy = h.vy * g + h.nang * dt; h.x += h.vx * dt; h.y += h.vy * dt; }
    /* Ba mức đậm nhân mười hai màu; mỗi nhóm một lần tô. */
    for (let m = 0; m < BANG.length * 2; m += 1) for (let muc = 0; muc < 3; muc += 1) {
      let co2 = false; const keo = [0.085, 0.07, 0.04][muc];
      for (const h of hat) { if (h.mau !== m) continue; const con = 1 - h.song / h.doi; if ((con > 0.55 ? 0 : con > 0.25 ? 1 : 2) !== muc || (h.nhay && con < 0.45 && Math.floor(h.song * 20) % 2)) continue; if (!co2) { co2 = true; c.beginPath(); c.strokeStyle = BANG[m >> 1][m & 1]; c.globalAlpha = [1, 0.75, 0.38][muc]; c.lineWidth = [2.6, 2.1, 1.6][muc]; } c.moveTo(h.x - h.vx * keo, h.y - h.vy * keo); c.lineTo(h.x, h.y + 0.01); }
      if (co2) c.stroke();
    }
    /* Đầu vệt sáng trắng lúc mới nổ. */
    c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); for (const h of hat) if (h.song < h.doi * 0.4) { c.moveTo(h.x, h.y); c.lineTo(h.x, h.y + 0.01); } c.stroke();
    if (T > DAI || (T > 2700 && !hat.length)) { dung(); return; } raf = requestAnimationFrame(ve);
  };
  raf = requestAnimationFrame(ve); return dung;
}
