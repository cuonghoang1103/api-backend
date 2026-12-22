/**
 * Xếp chữ trên tờ (đơn vị của khung 1485 × 1050), đo bằng đúng phông sẽ in ⇒ tên dài tự thu cỡ rồi xuống dòng, không bao
 * giờ tràn viền hay đè lên con dấu. Dùng chung cho ảnh và PDF.
 */
import { H, W, type Muc } from './hoaVan.js';
import { chanChu, chuVeDuoc, rong, type TenPhong } from './phong.js';
import { CHU, NGUOI_SOAN, lyDo, mienTru, ngay, phan, tenLoai, type NN, type ToGiay } from './chu.js';

const C = W / 100; // 1cqw
export interface DongChu { s: string; phong: TenPhong; co: number; x: number; y: number; mau: string; neo: 'trai' | 'giua' | 'phai'; dan?: number }
export interface Dau { ten: string; x: number; y: number; w: number; h: number; giay: boolean }
export interface BoTri { chu: DongChu[]; dau: Dau; muc: Muc; kieu: 'dam' | 'nhat' }

/** Bề rộng từng từ (tính bằng em, đã cộng 1% cho phần co kéo giữa hai từ), đo một lần cho mọi cỡ chữ. */
function doTu(s: string, p: TenPhong) { return { tu: s.split(' ').filter(Boolean).map((t) => ({ t, r: rong(t, p, 1) * 1.01 })), cach: rong(' ', p, 1) }; }
type Tu = ReturnType<typeof doTu>;
function xep({ tu, cach }: Tu, max: number): { s: string; r: number }[] {
  const D: { s: string; r: number }[] = [];
  for (const { t, r } of tu) { const c = D[D.length - 1]; if (c && c.r + cach + r <= max) { c.s += ` ${t}`; c.r += cach + r; } else D.push({ s: t, r }); }
  return D;
}
/** Ngắt dòng cân nhau (như text-wrap: balance). `max` tính bằng em. */
function canDong(t: Tu, max: number) {
  const goc = xep(t, max); if (goc.length < 2) return goc;
  let lo = max / goc.length; let hi = max;
  for (let i = 0; i < 12; i++) { const g = (lo + hi) / 2; const thu = xep(t, g); if (thu.length <= goc.length && thu.every((d) => d.r <= g)) hi = g; else lo = g; }
  return xep(t, hi);
}
export const ngat = (s: string, p: TenPhong, co: number, max: number): string[] => canDong(doTu(s, p), max / co).map((d) => d.s);
/** Cỡ lớn nhất trong [min, max] để chữ vừa `dong` dòng. */
function vua(s: string, p: TenPhong, max: number, min: number, r: number, dong: number): { co: number; d: string[] } {
  const t = doTu(s, p);
  for (let co = max; co > min; co *= 0.965) { const d = xep(t, r / co); if (d.length <= dong && d.every((x) => x.r <= r / co)) return { co, d: canDong(t, r / co).map((x) => x.s) }; }
  // Quá dài: giữ cỡ nhỏ nhất, cắt bớt và thêm dấu ba chấm.
  const d = canDong(t, r / min); const dau = d.slice(0, dong).map((x) => x.s);
  if (d.length > dong) dau[dong - 1] += '…';
  return { co: min, d: dau.map((x) => { let y = x; while (y.length > 2 && rong(y, p, min) > r) y = `${y.slice(0, -2).trimEnd()}…`; return y; }) };
}

export function mucCua(t: Pick<ToGiay, 'loai' | 'ma'>): { muc: Muc; kieu: 'dam' | 'nhat' } {
  if (t.loai === 'DAT') return { muc: 'xanh', kieu: 'dam' };
  if (t.loai === 'LO_TRINH') return { muc: 'lam', kieu: 'dam' };
  if (t.loai === 'GIAI') return { muc: 'nau', kieu: 'dam' };
  const M: Muc[] = ['xanh', 'lam', 'tim', 'nau', 'den']; let h = 0; for (const c of t.ma) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { muc: M[h % M.length]!, kieu: 'nhat' };
}

export function boTri(t: ToGiay, nn: NN, o: { mienTru?: boolean } = {}): BoTri {
  const chu: DongChu[] = []; const giua = W / 2; const R = 74 * C; const g = CHU[nn];
  const nang = o.mienTru ? 4.9 * C : 0; // chừa chỗ cho dòng miễn trừ ở đáy tờ
  const giay = t.loai === 'HOAN_THANH'; const giai = t.loai === 'GIAI';
  const dw = (giai ? 9.5 : giay ? 17 : 16.5) * C * (o.mienTru ? 0.88 : 1); const dh = giai ? dw * 560 / 330 : dw;
  const dy = H - (giai ? 0.085 : 0.076) * H - dh - nang;
  const dau: Dau = { ten: giai ? `huy-${Math.min(3, Math.max(1, t.hang ?? 1))}` : `dau-${giay ? 'giay' : t.loai === 'DAT' ? 'vang' : 'xanh'}${nn === 'en' ? '-en' : ''}`, x: giua - dw / 2, y: dy, w: dw, h: dh, giay };

  const ten = vua(chuVeDuoc(t.ten) || g.an, 'nghieng', 6.3 * C, 3.9 * C, R, 1);
  const ten2 = ten.co <= 3.95 * C ? vua(chuVeDuoc(t.ten) || g.an, 'nghieng', 4.4 * C, 3 * C, R, 2) : ten;
  const kh = vua(chuVeDuoc(phan(t.khoa, nn), 'chan'), 'chan', 3.5 * C, 2.1 * C, R, 2);
  const vi = vua(lyDo(t, nn), 'thuong', 1.72 * C, 1.4 * C, 58 * C, 2);
  const loai = vua(tenLoai(t, nn), 'chan', 5.3 * C, 4 * C, R, 1);
  const D: { d: string[]; p: TenPhong; co: number; cao: number; truoc: number; mau: string; dan?: number }[] = [
    { d: ['CuongThai'], p: 'dam7', co: 2 * C, cao: 1.35, truoc: 0, mau: '#22262c', dan: -0.01 },
    { d: loai.d, p: 'chan', co: loai.co, cao: 1.15, truoc: 1.6 * C, mau: '#22262c', dan: -0.012 },
    { d: [g.trao], p: 'thuong', co: 1.65 * C, cao: 1.35, truoc: 2 * C, mau: '#4d535b' },
    { d: ten2.d, p: 'nghieng', co: ten2.co, cao: 1.2, truoc: 0.2 * C, mau: '#22262c' },
    { d: vi.d, p: 'thuong', co: vi.co, cao: 1.35, truoc: 1 * C, mau: '#4d535b' },
    { d: kh.d, p: 'chan', co: kh.co, cao: 1.2, truoc: 0.9 * C, mau: '#22262c' },
  ];
  const dinh = 0.125 * H; const tong = D.reduce((s, x) => s + x.truoc + x.d.length * x.cao * x.co, 0);
  const k = Math.min(1, (dy - 0.7 * C - dinh) / tong); // chật thì thu đều cả khối
  let y = dinh;
  for (const x of D) { y += x.truoc * k; for (const s of x.d) { chu.push({ s, phong: x.p, co: x.co * k, x: giua, y: y + chanChu(x.p, x.cao) * x.co * k, mau: x.mau, neo: 'giua', dan: x.dan }); y += x.cao * x.co * k; } }

  const co = 1.5 * C; const cao = 1.45 * co; const day = H - 0.108 * H - nang; const cm = (p: TenPhong) => chanChu(p, 1.45) * co;
  const [l, r] = [0.12 * W, 0.88 * W];
  chu.push({ s: ngay(t.ngayCap, nn), phong: 'dam', co, x: l, y: day - 2 * cao + cm('dam'), mau: '#22262c', neo: 'trai' });
  chu.push({ s: t.ma, phong: 'thuong', co, x: l, y: day - cao + cm('thuong'), mau: '#3a4047', neo: 'trai' });
  chu.push({ s: NGUOI_SOAN, phong: 'dam', co, x: r, y: day - 2 * cao + cm('dam'), mau: '#22262c', neo: 'phai' });
  chu.push({ s: g.soan, phong: 'thuong', co, x: r, y: day - cao + cm('thuong'), mau: '#3a4047', neo: 'phai' });
  if (o.mienTru) {
    const cm2 = 1.02 * C; const d = [`${g.kiem} cuongthai.com/certificates/${t.ma}`, ...ngat(mienTru(t.theoMonFptu, nn), 'thuong', cm2, 78 * C)];
    d.forEach((s, i) => chu.push({ s, phong: i ? 'thuong' : 'dam', co: cm2, x: giua, y: H - 7.75 * C - (d.length - 1 - i) * 1.4 * cm2, mau: '#3a4047', neo: 'giua' }));
  }
  return { chu, dau, ...mucCua(t) };
}
