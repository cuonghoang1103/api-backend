/** Kiểu cho daNgon.mjs (lõi đề đa ngôn ngữ). Sửa API ở daNgon.mjs thì sửa cả đây. */
export interface ThamSo { kieu: string; ten: string }
export interface SpecDaNgon { ham: string; vao: ThamSo[]; ra: string; chuoi: string }
export interface KetQuaTho { ok?: boolean; ra?: unknown[]; ms?: number; out?: string; loi?: string; dong?: number | null; tle?: boolean }
export interface KiemDaNgon {
  an?: boolean;
  goi?: string;
  mongDoi?: unknown;
  saiSo?: number;
  du?: { args?: unknown[]; mong?: unknown; sinh?: number | boolean };
  [k: string]: unknown;
}
export interface DanhGia { dat: boolean; thay?: string; mong?: string; tle?: boolean; loi?: boolean }

export const TU_VUNG_KIEU: string[];
export function tachKieu(k: string): { goc: string; nul: boolean };
export function tenThamSoJs(maJs: string, ham: string): string[] | null;
export function docKieu(kieu: string, ham: string, tenMacDinh?: string[]): SpecDaNgon;
export function ctJs2Dl(k: string, v: unknown): unknown;
export function ctDl2Js(k: string, v: unknown): unknown;
export const MA_CHUYEN_JS: string;
export function maBatThamSo(goi: string, spec: SpecDaNgon): string;
export function maTomTat(goi: string, spec: SpecDaNgon, ketQuaJson: string): string;
export function bangSau(a: unknown, b: unknown, saiSo?: number): boolean;
export const SAI_SO_DOUBLE: number;
export function soKetQua(kieuRa: string, nhan: unknown, mong: unknown, saiSo?: number): boolean;
export function ngan(v: unknown, toiDa?: number): string;
export function kieuJava(k: string): string;
export function chuKyJava(spec: SpecDaNgon): string;
export function khoiDauJava(spec: SpecDaNgon, ghiChu?: string): string;
export function harnessJava(spec: SpecDaNgon): string;
export function kieuPython(k: string): string;
export function chuKyPython(spec: SpecDaNgon): string;
export function khoiDauPython(spec: SpecDaNgon, ghiChu?: string): string;
export function harnessPython(spec: SpecDaNgon): string;
export function thamSoKiem(spec: SpecDaNgon, kiem: KiemDaNgon, chayMa: (ma: string) => unknown): string;
export function danhGia(spec: SpecDaNgon, kiem: KiemDaNgon, kq: KetQuaTho | null | undefined, chayMa: (ma: string) => unknown): DanhGia;
export function macDinhDuLieu(k: string): unknown;
export const TRAN_THAM_SO_KY_TU: number;
export function chayMaJs(ma: string): unknown;
export function coDaNgon(tj: unknown, ngon: string): boolean;
export function specCuaDe(tj: { daNgon: { kieu: string; ham: string } }): SpecDaNgon;
