/**
 * Kho đề IELTS Nói + Viết (29/11/2026) — gọi API tĩnh `/ctlanguage/thi/kho-ielts/*` (máy chủ: `src/services/ctlanguage/khoIelts.ts`,
 * dữ liệu `content/ctlanguage/kho-ielts/`). Khách xem được. Khuôn khớp `khoIeltsThuan.ts` của máy chủ.
 */
import api from '@/lib/api';
import type { Figure } from '@/app/tech-trends/ielts/data/types';

export type MauNoiKho = { part: 1 | 2 | 3; cau: string; band: string; s: string; phanTich: string[] };
export type SoSanh78 = { tieuChi: string; band7: string; band8: string };
export type LoiNguoiViet = { sai: string; dung: string; viSao: string };

export type TheNoiKho = {
  id: string; nhom: string; ten: string; tenVi: string; moTa: string; deNoiId: string;
  part1: { chuDe: string; cau: string[] }[];
  part2: { cueCard: string; goiY: string[]; cauChot: string[] };
  part3: { chuDe: string; cau: string[] }[];
  mau: MauNoiKho[];
  soSanh78: SoSanh78[];
  tuNangBand: { en: string; vi: string; viDu: string }[];
  loiNguoiViet: LoiNguoiViet[];
};
export type TomTatThe = { id: string; nhom: string; ten: string; tenVi: string; moTa: string; cueCard: string; deNoiId: string };
export type DanhMucNoi = { tong: number; nhom: { id: string; ten: string; items: TomTatThe[] }[] };

export type DeVietKho = {
  id: string; task: 1 | 2; dang: string; chuDe: string; ten: string; de: string; deVi: string;
  figure?: Figure; figure2?: Figure; moTaSo?: string;
  danY: { phan: string; y: string }[];
  tuVung: { en: string; vi: string }[];
  mau: { band: string; s: string; nhanXet: string[] }[];
  soSanh78: SoSanh78[];
  loiNguoiViet: LoiNguoiViet[];
};
export type TomTatViet = { id: string; task: 1 | 2; dang: string; tenDang: string; chuDe: string; ten: string; cauHoi: string };
type NhomViet = { id: string; ten: string; items: TomTatViet[] };
export type DanhMucViet = { tong: number; task1: NhomViet[]; task2: NhomViet[] };

const d = <T,>(p: Promise<{ data: { data?: unknown } }>) => p.then((r) => r.data?.data as T);
export const layDanhMucNoi = () => d<DanhMucNoi>(api.get('/ctlanguage/thi/kho-ielts/noi'));
export const layDanhMucViet = () => d<DanhMucViet>(api.get('/ctlanguage/thi/kho-ielts/viet'));
export const layThe = (id: string) => d<TheNoiKho>(api.get(`/ctlanguage/thi/kho-ielts/noi/${encodeURIComponent(id)}`));
export const layDeViet = (id: string) => d<DeVietKho>(api.get(`/ctlanguage/thi/kho-ielts/viet/${encodeURIComponent(id)}`));
