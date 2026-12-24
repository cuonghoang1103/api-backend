/**
 * TỰ HẠ NHỊP KHI MÁY CHẬM. Cả trang dùng chung một mức. Mỗi khung robot vẽ thì báo hai con số: tới trễ bao nhiêu so với giờ hẹn (luồng chính đang nghẽn vì trang hay vì máy),
 * và vẽ mất bao lâu. Trễ vài lần liền là thưa bớt ngay; êm một lúc lâu mới dày lại từng nấc. Hình thưa đi chứ động tác không chậm lại, vì tư thế tính theo giờ thật.
 */
import { docMuc } from '../mucMay';

export interface Nhip { /** 0 đủ hình … 3 thưa nhất */ muc: number; xau: number; tot: number }
export const HE_SO: readonly number[] = [1, 1.6, 2.4, 4];
/** Luật thuần. Trễ quá 28 ms hoặc vẽ quá 6 ms là xấu; trễ quá 90 ms tính gấp ba. */
export function hapNhip(n: Nhip, tre: number, ve: number): Nhip {
  const nang = tre > 90 || ve > 14 ? 3 : tre > 28 || ve > 6 ? 1 : 0; if (nang) { const xau = n.xau + nang; return xau >= 5 ? { muc: Math.min(3, n.muc + 1), xau: 0, tot: 0 } : { muc: n.muc, xau, tot: 0 }; }
  const tot = n.tot + 1; /* êm chừng bốn chục khung mới thử dày lại một nấc */ return tot >= 40 ? { muc: Math.max(0, n.muc - 1), xau: 0, tot: 0 } : { muc: n.muc, xau: tot % 8 ? n.xau : Math.max(0, n.xau - 1), tot };
}
let nay: Nhip = { muc: 0, xau: 0, tot: 0 };
export const ghiNhip = (tre: number, ve: number): void => { nay = hapNhip(nay, tre, ve); };
/** Nhân vào khoảng cách giữa hai khung. Mức hiệu ứng "nhẹ" thì bắt đầu từ nấc một. */
export const heSoNhip = (): number => HE_SO[Math.max(nay.muc, docMuc() === 'nhe' ? 1 : 0)];
export const mucNhip = (): number => nay.muc;
