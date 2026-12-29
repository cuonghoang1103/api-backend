/** Khuôn dữ liệu của phòng thi, đúng thứ máy chủ trả ở `/ctlanguage/thi/*` (gốc: src/services/ctlanguage/thiThuan.ts, thiNoiThuan.ts). */
import type { Voice } from '@/components/sach-hoc/types';

export type NnThi = 'en' | 'ja' | 'zh';
export type KyNang = 'nghe' | 'doc' | 'viet' | 'noi' | 'tu-vung' | 'ngu-phap';
export type CauNghe = { g: Voice; t: string };
export type CauThi = {
  id: string; kieu: 'chon' | 'sapXep' | 'dien' | 'noi' | 'viet';
  nghe?: CauNghe[]; de?: string; luaChon?: string[]; anh?: string; anhLuaChon?: (string | null)[];
  /** chon: chỉ số · sapXep, dien: các đáp án chấp nhận. */
  dapAn?: number | string[];
  manh?: string[]; mau?: string; noiKieu?: 'nhacLai' | 'traLoi';
  /** Rỗng = phần giải thích dành cho Pro. */
  giaiThich: string;
  tu?: string[]; diem?: number;
};
export type NhomCau = { huongDan: string; doan?: string; nghe?: CauNghe[]; ngheLan?: number; cau: CauThi[] };
export type PhanThi = { id: string; ten: string; kyNang: KyNang; phut: number; diemToiDa: number; nhom: NhomCau[] };
export type MucXepLop = { cap: string; nhan: string; loTrinh: string };
export type DeThi = {
  id: string; nn: NnThi; kyThi: string; cap: string; ten: string; moTa: string; diemDat: number; xepHang: boolean;
  phan: PhanThi[]; xepLop?: { nguong: number; muc: MucXepLop[]; vuot: MucXepLop };
  laPro?: boolean; coGiaiThich?: boolean;
};
/** Câu trả lời: chon là chỉ số, sapXep và dien là chữ. */
export type TraLoi = Record<string, number | string>;

export type TomTatDe = {
  id: string; kyThi: string; cap: string; ten: string; moTa: string; diemDat: number; diemToiDa: number; phut: number; soCau: number;
  phan: { id: string; ten: string; kyNang: KyNang; phut: number; soCau: number; diemToiDa: number }[];
  diemCaoNhat?: number | null; soLanThi?: number; duocThi?: boolean;
};
export type DanhMuc = {
  nn: NnThi; laPro: boolean; hetTuanLuc: string; xepLop: TomTatDe | null;
  cap: { kyThi: string; cap: string; ten: string; de: TomTatDe[] }[];
};

export type DiemPhan = { id: string; ten: string; kyNang: KyNang; dung: number; tong: number; diem: number; diemToiDa: number };
export type KetQuaCham = {
  diem: number; diemToiDa: number; dung: number; tong: number; dat: boolean; phan: DiemPhan[]; sai: string[]; tuCanOn: string[];
  xepLop?: (MucXepLop & { vuot: boolean }) | null;
};
export type PhieuMayChu = KetQuaCham & { luotId: number; xepHang: boolean; hangTuan: number | null };
export type LuotCu = { luotId: number; deId: string; tenDe: string; kyThi: string; cap: string; diem: number; diemToiDa: number; dat: boolean; nopLuc: string; xepLop?: { nhan: string; cap: string } | null };

/* ── thi nói HSKK ── */
export type BuocNoi = {
  phan: string; kieu: 'hoi' | 'nhacLai' | 'the' | 'noiDai' | 'ket'; loi: string; hoi?: string; hien?: string;
  the?: { de: string; goiY: string[] }; giayChuanBi?: number; giayNoi: number; khongCham?: boolean;
};
export type DeNoi = { id: string; nn: NnThi; kyThi: string; cap: string; ten: string; phut: number; diemDat: number; diemToiDa: number; nguon?: string; phan: { id: string; ten: string; moTa: string }[]; buoc: BuocNoi[] };
export type TomTatNoi = { id: string; duocThi: boolean; diemCaoNhat: number | null; soLanThi: number };
export type KetQuaNoi = {
  tong: number; dat: boolean; nhanXet: string; goiY: string[];
  tieuChi: { ma: string; ten: string; diem: number; nhanXet: string }[];
  loi: { goc: string; sua: string; vi: string }[];
};
export type ChamCau = { diem: number; toiDa: number; nhanXet: string; mau?: string; loi: { goc: string; sua: string; giaiThich: string }[] };
