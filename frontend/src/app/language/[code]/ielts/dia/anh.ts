/** Ảnh bàn đĩa. Next trả đối tượng { src }, Vite (app desktop) trả chuỗi ⇒ gom về chuỗi. */
import bang from './anh/bang.webp';
import but from './anh/but.webp';
import can from './anh/can.webp';
import lich from './anh/giay_lich.webp';
import mam from './anh/mam.webp';
import num from './anh/num.webp';
import tach from './anh/tach.webp';

const duong = (x: unknown): string => (typeof x === 'string' ? x : (x as { src: string }).src);
export const ANH = { bang: duong(bang), but: duong(but), can: duong(can), lich: duong(lich), mam: duong(mam), num: duong(num), tach: duong(tach) };
