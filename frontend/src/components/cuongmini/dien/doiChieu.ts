/**
 * BẢNG ĐỐI CHIẾU: mọi dáng, việc, trạng thái của bản cũ (dang.ts) ứng với động tác nào của bản mới. Chủ web dặn không được mất gì (24/12/2026).
 * `moi` = đã có bản mới, diễn hay hơn, cùng đạo cụ; `net` = ghép thêm biểu cảm; `cho` = chưa làm, thuộc đợt mấy.
 * Còn dòng `cho` thì bản cũ KHÔNG được gỡ khỏi web: dien.test.ts chặn. Khi hết dòng `cho` mới được thay.
 */
import type { DangRobot, ViecRobot } from '../dang';
import type { TenDongTac, TenNet } from './kho';

export type Dong = { moi: TenDongTac; net?: TenNet } | { cho: 2 | 3 };
export const DANG_CU: Record<DangRobot, Dong> = {
  di: { moi: 'di' }, chay: { moi: 'chay' }, ngoi: { moi: 'ngoiCaCao' }, noiChuyen: { moi: 'noi' }, langNghe: { moi: 'langNghe' },
  vao: { cho: 2 }, xem: { cho: 2 }, nhan: { cho: 2 }, omVat: { cho: 2 }, cam: { cho: 2 },
  tuoi: { cho: 3 }, dapTuyet: { cho: 3 }, truot: { cho: 3 }, hungTuyet: { cho: 3 }, nem: { cho: 3 },
};
export const VIEC_CU: Record<ViecRobot, Dong> = {
  vay: { moi: 'chao' }, cacao: { moi: 'caCao' }, sach: { moi: 'docSach' }, viet: { moi: 'vietBai' }, taiNghe: { moi: 'taiNghe' }, nhay: { moi: 'phanKhich' },
  chupAnh: { cho: 2 }, bongBong: { cho: 2 }, ngu: { cho: 2 }, ngap: { cho: 2 }, khuya: { cho: 2 },
  nhunNhay: { cho: 3 }, nhayMat: { cho: 3 }, tuyet: { cho: 3 }, nhot: { cho: 3 }, giat: { cho: 3 }, dui: { cho: 3 }, toMo: { cho: 3 }, bitMat: { cho: 3 }, doi: { cho: 3 }, chong: { cho: 3 }, ngai: { cho: 3 }, coVu: { cho: 3 }, ngacNhien: { cho: 3 }, ruHoc: { cho: 3 },
};
/** Trạng thái của `mood` (LAP, TRANG_THAI, VUI, MUNG). */
export const TRANG_THAI_CU: Record<'nghi' | 'noi' | 'thuong' | 'nghe' | 'buon' | 'matMang' | 'lo' | 'boiRoi' | 'vui' | 'mung', Dong> = {
  nghi: { moi: 'dangNghi' }, noi: { moi: 'noi' }, thuong: { moi: 'tho' }, nghe: { moi: 'langNghe' }, vui: { moi: 'dung' }, mung: { moi: 'phanKhich' }, boiRoi: { moi: 'saiXemLai', net: 'boiRoi' },
  buon: { cho: 2 }, lo: { cho: 2 }, matMang: { cho: 2 },
};
export const conCho = (): string[] => [DANG_CU, VIEC_CU, TRANG_THAI_CU].flatMap((b) => Object.entries(b as Record<string, Dong>).filter(([, d]) => 'cho' in d).map(([k]) => k));
