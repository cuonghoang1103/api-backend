/**
 * TỪ TRẠNG THÁI CŨ SANG ĐỘNG TÁC MỚI. Chỉ có luật, không có React, để thử được. Nguồn là bảng đối chiếu dien/doiChieu.ts: dáng cũ nào chưa có bản mới, hoặc nơi gọi tự
 * giữ nhịp bằng `dang` + `khung`, tự nhép miệng bằng `net`, thì trả 'cu' và lớp vẽ cũ lo đúng việc đó. Nhờ vậy bật cờ lúc nào cũng không mất gì.
 */
import type { ViecRobot } from '../dang';
import type { TenDongTac, TenNet } from '../dien/kho';
import { TRANG_THAI_CU, VIEC_CU, type Dong } from '../dien/doiChieu';

export type Mood = 'thuong' | 'nghi' | 'noi' | 'vui' | 'vay' | 'mung' | 'nghe' | 'ngu' | 'boiRoi' | 'lo' | 'matMang' | 'buon';
/** `dongTac: null` = đứng nghỉ. */
export interface Dien { dongTac: TenDongTac | null; net?: TenNet }
/* tên lạ (việc mới thêm mà chưa ghi bảng) thì ở lại bản cũ */ const doi = (d: Dong | undefined): Dien | 'cu' => (d && 'moi' in d ? { dongTac: d.moi, ...(d.net && { net: d.net }) } : 'cu');
export function anhXa({ mood, viec, tuGiuNhip }: { mood: Mood; viec: ViecRobot | null; /** có `dang` hoặc `net`: nơi gọi tự điều khiển từng khung */ tuGiuNhip: boolean }): Dien | 'cu' {
  if (tuGiuNhip) return 'cu'; if (viec) return doi(VIEC_CU[viec]); if (mood === 'thuong') return { dongTac: null }; if (mood === 'vay' || mood === 'ngu') return doi(VIEC_CU[mood]); return doi(TRANG_THAI_CU[mood]);
}
/** Động tác tự hết (không lặp) và dài bao nhiêu ms. dien.test.ts đối chiếu với JSON. */
export const TU_HET: Partial<Record<TenDongTac, number>> = { chao: 3000, phanKhich: 3400, dung: 1900, nghiRa: 2100, xongBai: 3800, chupAnh: 5400, ngap: 4000, testXanh: 4000, loiDo: 6600, saoChayDuoc: 5400, batBo: 5800, deploy: 5400, gitCommit: 4800, saiXemLai: 5000, nhayMat: 2600, tuyet: 6000, nhot: 2600, giat: 2800, dui: 2800, toMo: 4200, bitMat: 4600, doi: 5400, chong: 4400, ngai: 5200, coVu: 3800, ngacNhien: 2800, ruHoc: 4600, thaTim: 3000, voTay: 2800, nhayXoay: 3000, anUi: 3400, gaiDau: 3000, muaMung: 3800, vuonVai: 4200, vayHaiTay: 3000 };
/** Việc lúc rảnh diễn bao lâu (ms): động tác tự hết thì trọn vẹn; động tác lặp thì trọn một vòng rồi nghỉ. */
export const DAI_MOI: Partial<Record<ViecRobot, number>> = { vay: 3000, cacao: 6300, sach: 6700, viet: 7000, taiNghe: 6500, nhay: 3400, chupAnh: 5400, bongBong: 6500, ngap: 4000, khuya: 7400, nhunNhay: 3360, nhayMat: 2600, tuyet: 6000, nhot: 2600, giat: 2800, dui: 2800, toMo: 4200, bitMat: 4600, doi: 5400, chong: 4400, ngai: 5200, coVu: 3800, ngacNhien: 2800, ruHoc: 4600 };
/** Trò lúc rảnh chỉ máy mới có (ranh.ts › `m:…`) dài bao lâu (ms): tự hết thì trọn vẹn, lặp thì trọn một vòng. phanUng.test.ts đối chiếu với JSON. */
export const DAI_TRO: Partial<Record<TenDongTac, number>> = { ngoi: 6000, ngoiCaCao: 6300, donDo: 5400, omDo: 5800, camDen: 4600, vitCaoSu: 7400, goCode: 8800, goNhanh: 3300, batBo: 5800, deploy: 5400, gitCommit: 4800, saoChayDuoc: 5400, testXanh: 4000, nghiRa: 2100, goNguc: 5000, langNghe: 5000, toMo: 4200, dapTuyet: 9000, truot: 8600, hungTuyet: 7200, nem: 4400, thaTim: 3000, nhayXoay: 3000, muaMung: 3800, vuonVai: 4200, vayHaiTay: 3000, gaiDau: 3000 };

// ── Nối tiếp: không cắt ngang chỗ đang hay ──
export interface TrangDien { dang: Dien | 'cu'; /** bắt đầu lúc nào (ms) */ tu: number; /** diễn xong `dang` thì sang đây */ cho: Dien | 'cu' | null }
export const DAU: TrangDien = { dang: { dongTac: null }, tu: 0, cho: null };
const giong = (a: Dien | 'cu', b: Dien | 'cu') => a === b || (a !== 'cu' && b !== 'cu' && a.dongTac === b.dongTac && a.net === b.net);
/** Nghĩ chưa tới một giây thì khỏi "nghĩ ra": câu trả lời về ngay, thêm bóng đèn chỉ làm chậm. */
export const NGHI_DU = 1000;
/**
 * Đích vừa đổi. Hai luật: (1) đang nghĩ đủ lâu mà có câu trả lời thì "nghĩ ra rồi" (bóng đèn) trước, xong mới nói; hỏi hỏng thì không có bóng đèn;
 * (2) động tác tự hết đang diễn dở mà đích là đứng nghỉ thì cho diễn nốt. Còn lại đổi ngay, máy diễn tự nối cho mềm.
 */
export function doiDich(t: TrangDien, dich: Dien | 'cu', mood: Mood, nay: number): TrangDien {
  if (t.cho ? giong(t.cho, dich) : giong(t.dang, dich)) return t; const d = t.dang; const ten = d === 'cu' ? null : d.dongTac;
  if (ten === 'goNguc' && nay - t.tu >= NGHI_DU && (mood === 'noi' || mood === 'vui' || mood === 'thuong') && dich !== 'cu') return { dang: { dongTac: 'nghiRa' }, tu: nay, cho: dich };
  if (ten === 'nghiRa' && t.cho && dich !== 'cu' && (mood === 'noi' || mood === 'vui' || mood === 'thuong')) return { ...t, cho: dich };
  const dai = ten ? TU_HET[ten] : undefined; if (dai && nay - t.tu < dai && dich !== 'cu' && dich.dongTac === null) return { ...t, cho: dich };
  return { dang: dich, tu: nay, cho: null };
}
/** `dang` vừa diễn xong. */
export const xongDien = (t: TrangDien, nay: number): TrangDien => (t.cho ? { dang: t.cho, tu: nay, cho: null } : t);
