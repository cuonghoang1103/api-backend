/** Đếm ngược tới 1/1 theo giờ máy. Thuần, có test. */
import type { HaiThu } from '@/lib/chuDeMua/leHoi';

export interface Dem { /** đã sang năm mới */ toi: boolean; nam: number; /** dòng to trên bảng */ so: string; /** đọc cho trình đọc màn hình */ doc: HaiThu; /** bao lâu nữa thì tính lại, ms */ sau: number }
const hai = (n: number) => String(n).padStart(2, '0');
/** 1/1 và 2/1: hiện số năm. Còn trên một ngày: số ngày. Ngày cuối: giờ phút giây. */
export function demNguoc(luc: Date): Dem {
  const nam = luc.getFullYear();
  if (luc.getMonth() === 0) return { toi: true, nam, so: String(nam), doc: { vi: `Chúc mừng năm mới ${nam}`, en: `Happy New Year ${nam}` }, sau: 3_600_000 };
  const con = new Date(nam + 1, 0, 1).getTime() - luc.getTime(), g = Math.ceil(con / 1000), ngay = Math.ceil(con / 86_400_000);
  if (con > 86_400_000) return { toi: false, nam: nam + 1, so: String(ngay), doc: { vi: `Còn ${ngay} ngày tới năm ${nam + 1}`, en: `${ngay} days to ${nam + 1}` }, sau: Math.min(3_600_000, con - (ngay - 1) * 86_400_000 + 50) };
  return { toi: false, nam: nam + 1, so: `${hai(Math.floor(g / 3600))}:${hai(Math.floor(g / 60) % 60)}:${hai(g % 60)}`, doc: { vi: `Chưa đầy một ngày nữa là tới năm ${nam + 1}`, en: `Less than a day to ${nam + 1}` }, sau: (con % 1000) + 20 };
}
/** Một lượt pháo hoa nhỏ, nổ hai bên và trên bảng, trong khung 300×150: chỗ nổ, cỡ, màu, lúc bắn. Hết lượt là hết hẳn. */
export const LUOT_PHAO: readonly { x: number; y: number; r: number; mau: string; luc: number; ong: 0 | 1 }[] = [
  { x: 48, y: 40, r: 30, mau: '#e8487f', luc: 0, ong: 0 }, { x: 250, y: 34, r: 32, mau: '#e59a14', luc: 0.55, ong: 1 }, { x: 104, y: 26, r: 22, mau: '#2f9fdc', luc: 1.2, ong: 0 },
  { x: 198, y: 24, r: 22, mau: '#7a5cf0', luc: 1.7, ong: 1 }, { x: 40, y: 34, r: 26, mau: '#e59a14', luc: 2.5, ong: 0 }, { x: 258, y: 36, r: 28, mau: '#e8487f', luc: 2.7, ong: 1 },
];
export const DAI_LUOT = 4600;
export const ONG_X = [62, 238] as const;

// ── Nửa đêm: một lượt pháo hoa lớn ──
export interface Hop { x: number; y: number; w: number; h: number }
export interface ChoPhao { x: number; y: number; r: number; /** giây */ luc: number }
/** Chọn tối đa sáu chỗ nổ, chỗ rộng trước: vòng tròn bán kính r không chạm hộp nào, không ra khỏi màn, hai bông không chồng nhau quá nửa. */
export function chonChoPhao(hop: readonly Hop[], w: number, h: number, mat: number, nhieuNhat = 6): ChoPhao[] {
  const ung: { x: number; y: number; r: number }[] = [], tran = h * 0.86, B = 22;
  for (let x = B; x < w - 8; x += B) for (let y = mat + B; y < tran; y += B) {
    let r = Math.min(150, x - 4, w - 14 - x, y - mat - 6, h - y);
    for (const b of hop) { if (r < 30) break; const dx = Math.max(b.x - x, 0, x - b.x - b.w), dy = Math.max(b.y - y, 0, y - b.y - b.h); r = Math.min(r, Math.hypot(dx, dy) - 8); }
    if (r >= 30) ung.push({ x, y, r: Math.round(r) });
  }
  ung.sort((a, b) => b.r * (1 - (b.y / h) * 0.25) - a.r * (1 - (a.y / h) * 0.25)); const ra: ChoPhao[] = [];
  for (const u of ung) { if (ra.length >= nhieuNhat) break; if (ra.every((c) => Math.hypot(c.x - u.x, c.y - u.y) > (c.r + u.r) * 0.75)) ra.push({ ...u, luc: 0 }); }
  return ra.sort((a, b) => a.x - b.x).map((c, i, d) => ({ ...c, luc: +(((i * 2) % Math.max(1, d.length | 1)) * 0.42).toFixed(2) }));
}
/** Đêm giao thừa và sáng mùng một dương: điện thoại cũng có bản nhỏ. */
export const laDemGiaoThua = (d: Date) => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1);
