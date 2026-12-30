/**
 * MỖI CHUYỆN MỘT KHO ĐỘNG TÁC, con lớn và con ở góc cùng dùng. Chuyện nào cũng có từ ba động tác trở lên, xoay vòng, không bao giờ diễn một động tác hai lần liền
 * (kể cả khi chuyện này vừa hết thì chuyện khác tới). Nhẹ: chỉ có tên và số, hình nằm trong máy diễn nạp muộn. Có test.
 */
import type { TenDongTac } from '../dien/kho';
import type { Chuyen } from '../phanUng/bang';

export const KHO_DIEN: Record<Exclude<Chuyen, 'ranh' | 'choc'>, readonly TenDongTac[]> = {
  dung: ['dung', 'voTay', 'nhayMat', 'phanKhich', 'thaTim'],
  dung3: ['coVu', 'nhayXoay', 'thaTim'],
  dung5: ['phanKhich', 'muaMung', 'nhayXoay', 'coVu'],
  dung10: ['xongBai', 'muaMung', 'nhayXoay'],
  sai: ['ngai', 'anUi', 'gaiDau', 'toMo'],
  saiDung: ['nghiRa', 'nhayXoay', 'thaTim', 'phanKhich'],
  sai3: ['hoi', 'anUi', 'ruHoc'],
  moBai: ['chao', 'vayHaiTay', 'ruHoc'],
  xongBai: ['xongBai', 'muaMung', 'voTay', 'phanKhich'],
  xongChuong: ['xongBai', 'nhayXoay', 'muaMung'],
  xongThe: ['coVu', 'xongBai', 'thaTim'],
  quayLai: ['vayHaiTay', 'phanKhich', 'thaTim', 'chao'],
  nghi: ['vuonVai', 'caCao', 'ngap'],
  videoHet: ['voTay', 'nghiRa', 'coVu'],
};
/** Chưa đúng ở chỗ đã có lời nhận xét ngay cạnh: nghĩ cùng, soi cùng. Không cười tít mắt, không tim. */
export const SUY_NGHI: readonly TenDongTac[] = ['saiXemLai', 'toMo', 'hoi'];
/** Đưa chuột lên nó. */
export const KHI_TRO: readonly TenDongTac[] = ['chao', 'vayHaiTay', 'nhayMat', 'thaTim'];
/** Dài bao lâu (ms); động tác lặp thì trọn một vòng. gan.test.ts đối chiếu với JSON. */
export const DAI_DONG: Partial<Record<TenDongTac, number>> = { dung: 1900, voTay: 2800, nhayMat: 2600, phanKhich: 3400, thaTim: 3000, coVu: 3800, nhayXoay: 3000, muaMung: 3800, xongBai: 3800, ngai: 5200, anUi: 3400, gaiDau: 3000, toMo: 4200, nghiRa: 2100, hoi: 5200, ruHoc: 4600, chao: 3000, vayHaiTay: 3000, vuonVai: 4200, caCao: 6300, ngap: 4000, saiXemLai: 5000 };

const vong = new Map<string, number>(); let vua: TenDongTac | null = null;
/** Động tác kế tiếp của chuyện `khoa`. Lần đầu bắt đầu ở chỗ ngẫu nhiên để mỗi lần mở trang mỗi khác. */
export function chonDong(khoa: string, ds: readonly TenDongTac[], ngau = Math.random()): TenDongTac {
  let i = vong.has(khoa) ? (vong.get(khoa)! + 1) % ds.length : Math.min(ds.length - 1, Math.floor(ngau * ds.length)); if (ds[i] === vua && ds.length > 1) i = (i + 1) % ds.length; vong.set(khoa, i); vua = ds[i]; return ds[i];
}
