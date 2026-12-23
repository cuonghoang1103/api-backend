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
/** Một lượt pháo hoa trong khung 300×150: chỗ nổ, cỡ, màu, lúc bắn. Hết lượt là hết hẳn. */
export const LUOT_PHAO: readonly { x: number; y: number; r: number; mau: string; luc: number; ong: 0 | 1 }[] = [
  { x: 48, y: 40, r: 30, mau: '#e8487f', luc: 0, ong: 0 }, { x: 250, y: 34, r: 32, mau: '#e59a14', luc: 0.55, ong: 1 }, { x: 104, y: 26, r: 22, mau: '#2f9fdc', luc: 1.2, ong: 0 },
  { x: 198, y: 24, r: 22, mau: '#7a5cf0', luc: 1.7, ong: 1 }, { x: 40, y: 34, r: 26, mau: '#e59a14', luc: 2.5, ong: 0 }, { x: 258, y: 36, r: 28, mau: '#e8487f', luc: 2.7, ong: 1 },
];
export const DAI_LUOT = 4600;
export const ONG_X = [62, 238] as const;
