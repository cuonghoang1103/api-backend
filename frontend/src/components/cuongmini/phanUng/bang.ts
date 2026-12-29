/** Chuyện lớn diễn thế nào: động tác (máy mới, bản cũ), dài bao lâu, rắc gì, kêu gì, nói thường xuyên tới đâu. Nạp cùng PhanUngLon.tsx. Câu nói ở loi.json, đánh số trùng tên tệp tiếng. */
import type { ViecRobot } from '../dang';
import { KHO_DIEN } from '../gan/khoDien';
import { TIENG_CAU, type GiongRobot, type TenTieng } from '../tieng/boTieng';

export type Chuyen = 'dung' | 'dung3' | 'dung5' | 'dung10' | 'sai' | 'saiDung' | 'sai3' | 'moBai' | 'xongBai' | 'xongChuong' | 'xongThe' | 'quayLai' | 'nghi' | 'videoHet' | 'ranh' | 'choc';
export type KieuHat = 'sao' | 'tim' | 'not' | 'phao' | 'phaoLon' | 'timNhe' | 'khoi' | null;
export interface PhanUng { /** việc của bản cũ khi máy diễn mới chưa có; máy mới xoay vòng trong gan/khoDien.ts */ cu: ViecRobot; /** ms đứng trên sân nhiều nhất, không kể nhảy ra, thu về và lúc nói nốt câu */ dai: number; hat: KieuHat; tieng: TenTieng; /** 0..1: bao nhiêu lần thì nói cả câu */ noi: number; /** số bật ra cạnh đầu */ huy?: string }
export const BANG: Record<Chuyen, PhanUng> = {
  dung: { cu: 'coVu', dai: 2500, hat: 'sao', tieng: 'dung', noi: 0.4 },
  dung3: { cu: 'coVu', dai: 3100, hat: 'not', tieng: 'phanKhich', noi: 1, huy: '3' },
  dung5: { cu: 'nhay', dai: 3500, hat: 'phao', tieng: 'tuHao', noi: 1, huy: '5' },
  dung10: { cu: 'coVu', dai: 3700, hat: 'phaoLon', tieng: 'xongBai', noi: 1, huy: '10' },
  sai: { cu: 'ngai', dai: 2900, hat: 'timNhe', tieng: 'tiec', noi: 0.6 },
  saiDung: { cu: 'nhay', dai: 3100, hat: 'tim', tieng: 'nghiRa', noi: 1 },
  sai3: { cu: 'ruHoc', dai: 3500, hat: 'timNhe', tieng: 'hoi', noi: 1 },
  moBai: { cu: 'vay', dai: 3000, hat: null, tieng: 'chao', noi: 1 },
  xongBai: { cu: 'coVu', dai: 3700, hat: 'phao', tieng: 'xongBai', noi: 1 },
  xongChuong: { cu: 'coVu', dai: 3700, hat: 'phaoLon', tieng: 'xongBai', noi: 1 },
  xongThe: { cu: 'coVu', dai: 3600, hat: 'sao', tieng: 'tuHao', noi: 1 },
  quayLai: { cu: 'nhay', dai: 3200, hat: 'tim', tieng: 'chao', noi: 1 },
  nghi: { cu: 'cacao', dai: 4000, hat: 'khoi', tieng: 'ngap', noi: 1 },
  videoHet: { cu: 'coVu', dai: 3300, hat: 'not', tieng: 'coVu', noi: 1 },
  /* hai mục cuối chỉ có lời: lúc rảnh thỉnh thoảng cất tiếng, và khi bị bấm */
  ranh: { cu: 'vay', dai: 2400, hat: null, tieng: 'cuoiTit', noi: 0.5 }, choc: { cu: 'nhot', dai: 1800, hat: null, tieng: 'cuoiTit', noi: 0.5 },
};
/** Xong bài mà điểm chưa cao: chỉ dùng mấy câu nhẹ nhàng (thứ tự trong loi.json), không tung hô quá lời. */
export const XONG_NHE: readonly number[] = [1, 2, 5]; export const DIEM_CAO = 0.6;
/** Hai chuyện con nhỏ tự nói: bị bấm, và lúc rảnh. Chữ hiện ở PhuDeNho.tsx. Số câu phải khớp loi.json (có test). */
export const SO_CAU = { choc: 8, ranh: 6 } as const;
/** Bị bấm thì câu nói hợp với đúng động tác đang diễn (thứ tự trong loi.json); động tác không nhắc tới thì câu nào cũng được. */
export const CHOC_HOP: Partial<Record<ViecRobot, readonly number[]>> = { nhot: [0, 3], doi: [3], chong: [7], ngacNhien: [5], vay: [1, 2], coVu: [4, 6], nhay: [2, 4, 6], ngai: [6], nhayMat: [1, 6], chupAnh: [2] };
export type CauNoi = readonly [chuyen: Chuyen, thu: number];
/** Tệp câu nói của giọng này, null nếu giọng này chưa thu câu. */
export const duongCau = (g: GiongRobot, [c, i]: CauNoi): string | null => { const nn = TIENG_CAU[g]; return nn && `/sounds/cuongmini/song/${nn}/${c}-${i + 1}.mp3?v=1`; };
/** Động tác có thể diễn cho chuyện này. */
export const dongCua = (c: Chuyen) => (c === 'ranh' || c === 'choc' ? KHO_DIEN.moBai : KHO_DIEN[c]);
