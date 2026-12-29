/**
 * CHỖ HỌC BÁO CHUYỆN cho CuongMini: `baoHoc('dung', { cau: id })`, `baoHoc('sai')`, `baoHoc('xong', { diem: 0.8 })`. Tự đếm chuỗi, chọn chuyện, chọn con lớn hay con nhỏ, tự kêu hay im.
 * Nhẹ, gọi ở đâu cũng được: không có robot nào trên trang thì không làm gì. Đang thi hoặc trả tiền thì im (tinhHuong.ts › imLang); xem kết quả sau khi đã nộp thì truyền `sauNop`.
 */
import type { ViecRobot } from '../dang';
import { dien } from '../giacQuan';
import type { TenTieng } from '../tieng/boTieng';
import { keuTieng } from '../tieng/cauTieng';
import { ghiKetQua, SO_DAU, type SoHoc } from './chuoiHoc';
import { baoTinhHuong, coTheDien, type MaTinhHuong, type ThemChuyen } from './tinhHuong';

export type ViecHoc = 'dung' | 'sai' | 'xong' | 'xongChuong' | 'xongThe' | 'mo' | 'videoHet' | 'nghi';
const MA: Record<Exclude<ViecHoc, 'dung' | 'sai'>, MaTinhHuong> = { xong: 'bai.xong', xongChuong: 'bai.xongChuong', xongThe: 'the.xong', mo: 'bai.mo', videoHet: 'video.het', nghi: 'hoc.nghi' };
/** Không có con lớn, máy diễn mới cũng chưa có: con nhỏ bản cũ diễn việc này, kêu tiếng này. */
const CU: Partial<Record<MaTinhHuong, [ViecRobot, TenTieng | null]>> = {
  'bai.dung': ['coVu', 'dung'], 'bai.dung3': ['coVu', 'phanKhich'], 'bai.dung5': ['nhay', 'phanKhich'], 'bai.dung10': ['coVu', 'xongBai'], 'bai.saiDung': ['nhay', 'nghiRa'], 'bai.sai': ['ngai', 'tiec'], 'bai.sai3': ['ruHoc', 'hoi'],
  'bai.xong': ['coVu', 'xongBai'], 'bai.xongChuong': ['coVu', 'xongBai'], 'the.xong': ['coVu', 'xongBai'], 'bai.mo': ['vay', null], 'video.het': ['coVu', 'coVu'], 'hoc.nghi': ['cacao', 'ngap'],
};
let so: SoHoc = SO_DAU;
export function baoHoc(viec: ViecHoc, o: ThemChuyen & { /** tên câu, để biết "sai rồi làm đúng" */ cau?: string | number; /** chỗ này đã có nhân vật riêng khen từng câu: chỉ báo mốc (chuỗi, sửa được, sai mãi) */ chiMoc?: boolean } = {}): void {
  if (typeof window === 'undefined') return; let ma: MaTinhHuong;
  if (viec === 'dung' || viec === 'sai') { const r = ghiKetQua(so, viec, Date.now(), o.cau === undefined ? undefined : `${window.location.pathname}#${o.cau}`); so = r.so; ma = r.ma; if (o.chiMoc && (ma === 'bai.dung' || ma === 'bai.sai')) return; } else ma = MA[viec];
  if (!coTheDien(ma, o.sauNop)) return; if (baoTinhHuong(ma, o)) return; const c = CU[ma]; if (!c) return; dien(c[0]); if (c[1] && !o.im) keuTieng(c[1]);
}
/** Vừa rủ nghỉ xong thì chưa rủ nữa: nơi gọi dùng để chọn lời khen thường thay vào. */
export const nghiDuoc = (): boolean => coTheDien('hoc.nghi');
/** Chấm cả cụm một lần (điền chỗ trống, chép chính tả, chấm phát âm): một câu thì là đúng hay chưa; nhiều câu thì là xong một phần, kèm điểm để chọn lời vừa sức. */
export function baoDiem(phanTram: number, soCau = 1, o: ThemChuyen & { cau?: string | number } = {}): void { if (soCau >= 4 && phanTram >= 50) baoHoc('xong', { ...o, diem: phanTram / 100 }); else baoHoc(phanTram >= (soCau > 1 ? 50 : 70) ? 'dung' : 'sai', o); }
