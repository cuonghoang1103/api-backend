/** Kịch bản và số liệu của cảnh Tết. Thuần, có test. Toạ độ tính trong sân rộng 440, x = mép trái của nhân vật. */
import type { BuocKich } from './kich';
import type { HaiThu } from '@/lib/chuDeMua/leHoi';
import { TAY } from '../../cuongmini/dang';
import { CO_MINI, TI } from './tayMini';

export type DangOng = 'viet' | 'cham' | 'nhat' | 'dua' | 'nhin' | 'gat' | 'trao';
export type DangMini = 'xem' | 'di' | 'nhan' | 'om' | 'vay' | 'khen';
/** Phong bao đang ở đâu: chồng trên bàn · tay ông đồ · hai tay CuongMini · đã mở. */
export type ChoBao = 'ban' | 'ong' | 'mini';
export interface BuocTet extends BuocKich { ong: DangOng; /** khung bàn tay, hoặc số chữ đã viết */ k: number; mini: DangMini; mk: number; /** mép trái CuongMini */ x: number; /** quay mặt về phía ông đồ (bên trái) */ trai?: boolean; bao: ChoBao }
/** Bàn tay ông đồ lúc đưa phong bao, trong khung 150×140 của ông (doTet.tsx). */
export const TAY_DUA = [144, 111] as const;
/** Chỗ CuongMini đứng nhận tính từ bàn tay hai bên, để hai tay nó nắm đúng mép kia của phong bao. */
const nhanTay = (TAY.nhan[0].trai[0] + TAY.nhan[0].phai[0]) / 2;
export const X = { xem: 172, nhan: Math.round(TAY_DUA[0] + 13 - (CO_MINI - nhanTay * TI)), om: 226 } as const;

const viet = (n: number, tu = 0): BuocTet[] => Array.from({ length: n }, (_, i) => ({ ms: i % 4 === 3 ? 900 : 620, ong: i % 6 === 5 ? 'cham' : 'viet', k: tu + i, mini: 'xem', mk: 0, x: X.xem, trai: true, bao: 'ban' }) as BuocTet);
/** Mỗi ngày một lần: viết, nhấc phong bao, đưa, CuongMini bước tới nhận bằng hai tay, lùi ra ôm và chờ người xem bấm. */
export const DUA_BAO: readonly BuocTet[] = [
  ...viet(6), { ms: 700, ong: 'nhin', k: 5, mini: 'xem', mk: 0, x: X.xem, trai: true, bao: 'ban' }, { ms: 650, ong: 'nhat', k: 5, mini: 'xem', mk: 0, x: X.xem, trai: true, bao: 'ong' },
  { ms: 280, ong: 'dua', k: 5, mini: 'di', mk: 0, x: Math.round(X.xem - (X.xem - X.nhan) / 3), trai: true, bao: 'ong' }, { ms: 280, ong: 'dua', k: 5, mini: 'di', mk: 1, x: Math.round(X.nhan + (X.xem - X.nhan) / 3), trai: true, bao: 'ong' }, { ms: 280, ong: 'dua', k: 5, mini: 'di', mk: 2, x: X.nhan, trai: true, bao: 'ong' },
  { ms: 620, ong: 'dua', k: 5, mini: 'nhan', mk: 0, x: X.nhan, trai: true, bao: 'ong' }, { ms: 1100, ong: 'trao', k: 5, mini: 'nhan', mk: 1, x: X.nhan, trai: true, bao: 'mini' },
  ...[0, 1, 2, 3, 0, 1].map((mk, i) => ({ ms: 260, ong: 'nhin', k: 5, mini: 'di', mk, x: X.nhan + Math.round(((X.om - X.nhan) * (i + 1)) / 6), bao: 'mini' }) as BuocTet),
  { ms: 24_000, ong: 'nhin', k: 5, mini: 'om', mk: 0, x: X.om, bao: 'mini' },
];
/** Chưa mở: CuongMini cứ ôm phong bao đứng chờ, ông đồ viết tiếp. Bước cuối là khung hình đứng yên. */
export const CHO_MO: readonly BuocTet[] = [...viet(8).map((b) => ({ ...b, mini: 'om' as const, x: X.om, trai: false, bao: 'mini' as const })), { ms: 14_000, ong: 'nhin', k: 8, mini: 'om', mk: 0, x: X.om, bao: 'mini' }];
/** Các lượt còn lại trong ngày: viết nốt chữ, CuongMini xem rồi khen; nghỉ dài, đứng yên hẳn. */
export const VIET_CHU: readonly BuocTet[] = [
  ...viet(11), { ms: 1300, ong: 'nhin', k: 11, mini: 'khen', mk: 0, x: X.xem, trai: true, bao: 'ban' }, { ms: 1100, ong: 'gat', k: 11, mini: 'khen', mk: 1, x: X.xem, trai: true, bao: 'ban' },
  { ms: 1500, ong: 'nhin', k: 11, mini: 'vay', mk: 0, x: X.xem, bao: 'ban' }, { ms: 15_000, ong: 'nhin', k: 11, mini: 'xem', mk: 0, x: X.xem, trai: true, bao: 'ban' },
];
/** Số bông mai đã nở (tối đa 10): bảy ngày trước Tết nở ba bông, thêm mỗi ngày một bông, mùng một nở hết. Xem ngoài mùa Tết ⇒ 7. */
export const soMaiNo = (conNgay: number): number => (conNgay > 7 || conNgay < -30 ? 7 : conNgay <= 0 ? 10 : 10 - conNgay);
export const LOI_CHUC: readonly HaiThu[] = [
  { vi: 'Học đâu nhớ đó, làm đâu được đó.', en: 'May every lesson stick and every build pass.' }, { vi: 'Mỗi ngày một chút, cuối năm nhìn lại thấy xa.', en: 'A little each day, and a long way by year end.' }, { vi: 'Bớt lỗi, thêm bạn, ngủ đủ giấc.', en: 'Fewer bugs, more friends, enough sleep.' },
  { vi: 'Gặp bài khó thì thở một nhịp rồi làm tiếp.', en: 'When it gets hard, breathe once and carry on.' }, { vi: 'Nhà bình yên, người khoẻ mạnh.', en: 'A peaceful home and good health.' }, { vi: 'Dám hỏi, dám sai, dám làm lại.', en: 'Dare to ask, to be wrong, and to try again.' },
  { vi: 'Năm nay nói tiếng Anh không còn run.', en: 'May speaking up feel easy this year.' }, { vi: 'Xin việc thì trúng, làm việc thì vui.', en: 'Land the job, and enjoy the work.' }, { vi: 'Có người đồng hành trên mỗi chặng đường.', en: 'Good company on every stretch of road.' },
  { vi: 'Tiền đủ tiêu, việc đủ vui, giờ đủ nghỉ.', en: 'Enough money, enough joy, enough rest.' }, { vi: 'Việc nhỏ làm kỹ, việc lớn tự tới.', en: 'Do small things well and big ones follow.' }, { vi: 'Vạn sự khởi đầu, bắt đầu là được một nửa.', en: 'Well begun is half done.' },
];
const ngaySo = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
export const loiHomNay = (d: Date): HaiThu => LOI_CHUC[ngaySo(d) % LOI_CHUC.length];
/** Nhãn ngày để nhớ hôm nay đã mở phong bao chưa. */
export const nhanNgay = (d: Date): string => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
