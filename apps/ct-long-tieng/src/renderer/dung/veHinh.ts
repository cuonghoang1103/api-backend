/**
 * Vẽ LỚP HÌNH kiểu mới (J4: đa giác, sao, đường, mũi tên nét, tự do) và hình cũ khi có vẽ dần / nét đứt — gọi từ
 * `ve.ts › veMotLop`, nên khung xem và bản xuất (PNG từng khung) vẽ cùng một hàm, cùng chuỗi điểm (`shared/hinh.ts`).
 */
import type { LopHinh } from '../../shared/duAn';
import { botDau, catDuong, duongHinh, huongMut, laKieuDuong, type Diem } from '../../shared/hinh';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Hình kiểu cũ không vẽ dần, không nét đứt ⇒ để `ve.ts` vẽ đường cũ (giữ y nguyên điểm ảnh của dự án cũ). */
export const veBangDuongMoi = (l: LopHinh) =>
  l.kieu === 'da-giac' || l.kieu === 'sao' || laKieuDuong(l.kieu) || !!l.netDut || (!!l.veDan && (l.veDan.tu > 0 || l.veDan.den < 1));

function noi(c: Ctx, ds: Diem[], kin: boolean): void {
  c.beginPath();
  ds.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  if (kin) c.closePath();
}

/** Mũi tên tam giác ở mút `p`, hướng `a` (radian), dài `dai`. */
function veMui(c: Ctx, p: Diem, a: number, dai: number, mau: string): void {
  const rong = dai * 0.62;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  c.lineTo(p[0] - dai * Math.cos(a) + rong * Math.sin(a), p[1] - dai * Math.sin(a) - rong * Math.cos(a));
  c.lineTo(p[0] - dai * Math.cos(a) - rong * Math.sin(a), p[1] - dai * Math.sin(a) + rong * Math.cos(a));
  c.closePath();
  c.fillStyle = mau;
  c.fill();
}

/**
 * Vẽ lớp hình quanh gốc (0, 0) trong hộp w×h px; `s` = px / px ở khung 1080. Lớp đã mang giá trị ĐANG HIỆN (khung
 * hoá + biểu thức đã áp cho rong/cao/day/doMoNen/veDan ở `ve.ts`).
 */
export function veHinhMoi(c: Ctx, l: LopHinh, w: number, h: number, s: number): void {
  const day = l.kieu === 'gach' ? h : l.day * s;
  const goc = duongHinh(l, w, h, s);
  const vd = l.veDan ?? { tu: 0, den: 1 };
  const phan = catDuong(goc, vd.tu, vd.den);
  if (!phan || phan.diem.length < 2) return;
  const laDuong = laKieuDuong(l.kieu);
  // Tô: hình kín (trừ khung chỉ-viền và gạch); đang vẽ dở thì tô phần đã vẽ khép lại (như After Effects).
  const coTo = l.kieu !== 'khung' && l.kieu !== 'gach' && (!laDuong || (l.kieu === 'tu-do' && !!l.kin)) && l.doMoNen > 0;
  if (coTo) {
    noi(c, phan.diem, true);
    c.fillStyle = rgba(l.mau, l.doMoNen);
    c.fill();
  }
  // Nét: gạch + mũi tên khối vẽ bằng màu tô (như cũ), còn lại màu viền.
  const mauNet = l.kieu === 'gach' || l.kieu === 'mui-ten' ? l.mau : l.mauVien;
  if (l.kieu === 'mui-ten' && !l.veDan && !l.netDut) return;
  if (day <= 0 && !(l.kieu === 'mui-ten')) return;
  const nhoNet = Math.max(1, l.kieu === 'mui-ten' ? Math.max(2, day * 0.5) : day);
  const muiDai = Math.max(nhoNet * 3.2, 10 * s);
  const coMuiDau = laDuong && !!l.muiDau && vd.den > 0;
  const coMuiDuoi = laDuong && !!l.muiDuoi;
  let ds = phan.diem;
  const aDau = coMuiDau ? huongMut(ds, true) : null;
  const aDuoi = coMuiDuoi ? huongMut(ds, false) : null;
  const pDau = ds[ds.length - 1];
  const pDuoi = ds[0];
  if (aDau !== null) ds = botDau(ds, muiDai * 0.7, true);
  if (aDuoi !== null) ds = botDau(ds, muiDai * 0.7, false);
  c.save();
  c.lineWidth = nhoNet;
  c.lineJoin = 'round';
  c.lineCap = l.netDut ? 'butt' : 'round';
  c.strokeStyle = mauNet;
  if (l.netDut) c.setLineDash([l.netDut * s, l.netDut * s * 0.75]);
  if (ds.length >= 2) {
    noi(c, ds, phan.kin);
    c.stroke();
  }
  c.restore();
  if (aDau !== null) veMui(c, pDau, aDau, muiDai, mauNet);
  if (aDuoi !== null) veMui(c, pDuoi, aDuoi, muiDai, mauNet);
}
