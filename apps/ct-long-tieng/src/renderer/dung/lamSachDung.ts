/**
 * I3 — "Làm sạch tiếng thu", phần renderer dùng chung cho bảng (BangLamSach.tsx) và công cụ Trợ lý (congCu/lamSach.ts):
 * chọn đoạn nguồn để đo / nghe thử theo đầu phát, gọi máy qua cầu `cau()`, giữ KẾT QUẢ GẦN NHẤT (đo + nghe thử) để bảng và
 * Claude cùng thấy một trạng thái.
 */
import type { DuAn } from '../../shared/duAn';
import type { DoTieng, LamSachThu } from '../../shared/lamSachThu';
import { viTriTrongChuoi } from '../../shared/chuoi';
import { cau } from '../cauNoi';

export interface DoanNguon { nguon: string; ban: 'vi' | 'viGoc'; a: number; b: number; amLuong: number }
export interface KetQuaNghe { goc: string; sach: string; doGoc: DoTieng; doSach: DoTieng; a: number; b: number; nguon: string; chuoi?: string; luc: number }

/** Kết quả gần nhất (mỗi mục một bản). */
export const trangThaiLamSach: { mucId: string | null; nguon: string; do: DoTieng | null; nghe: KetQuaNghe | null } = { mucId: null, nguon: '', do: null, nghe: null };
export const SU_KIEN_LAM_SACH = 'ctlt-lam-sach-doi';
const baoDoi = () => window.dispatchEvent(new CustomEvent(SU_KIEN_LAM_SACH));

const banCua = (d: DuAn, nguon: string): 'vi' | 'viGoc' => (nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi');

/** Đoạn nguồn dài `dai` giây quanh đầu phát (clip đang chứa đầu phát; ngắn quá thì lùi về trước trong clip). */
export function doanTaiDauPhat(d: DuAn, t: number, dai = 15, nguonEp?: string): DoanNguon | null {
  if (!d.chuoi.length) return null;
  let c = d.chuoi[0];
  let tn = c.a;
  const v = viTriTrongChuoi(d.chuoi, t);
  if (v) { c = d.chuoi[v.i]; tn = v.tn; }
  if (nguonEp !== undefined && c.nguon !== nguonEp) {
    const k = d.chuoi.find((x) => x.nguon === nguonEp);
    if (!k) return null;
    c = k; tn = k.a;
  }
  const dd = Math.max(4, Math.min(30, dai));
  let a = tn;
  if (c.b - a < dd) a = Math.max(c.a, c.b - dd);
  const b = Math.min(c.b, a + dd);
  return { nguon: c.nguon, ban: banCua(d, c.nguon), a: Math.round(a * 1000) / 1000, b: Math.round(b * 1000) / 1000, amLuong: c.tat ? 0 : c.amLuong * d.amThanh.amLuong };
}

/** Đo tiếng + học hồ sơ ồn cho nguồn `nguon` ('' = video chính). */
export async function doTieng(mucId: string, d: DuAn, nguon: string, doanIm?: { a: number; b: number } | null): Promise<{ do?: DoTieng; loi?: string }> {
  const r = await cau().lamSachDo(mucId, banCua(d, nguon), nguon, doanIm ?? null);
  if (!r.ok || !r.do) return { loi: r.loi ?? 'Không đo được tiếng.' };
  Object.assign(trangThaiLamSach, { mucId, nguon, do: r.do });
  baoDoi();
  return { do: r.do };
}

/** Gắn số đo (hồ sơ ồn, sàn ồn, mức lời) vào cấu hình — ngưỡng tương đối của chuỗi lọc tính từ đây. */
export function ganDo(c: LamSachThu, x: DoTieng | null): LamSachThu {
  if (!x) return c;
  return { ...c, ...(x.hoSo ? { hoSo: x.hoSo } : {}), ...(x.nenDb !== null ? { nenDb: x.nenDb } : {}), ...(x.lufs !== null ? { mucLoi: x.lufs } : {}) };
}

/** Nghe thử A/B đoạn `doan` với cấu hình `c`. */
export async function ngheThu(mucId: string, doan: DoanNguon, c: LamSachThu): Promise<{ nghe?: KetQuaNghe; loi?: string }> {
  // Đo nền A/B trong đoạn im của bước Dò (cùng mục + cùng nguồn) — không có thì máy tự chọn trên bản gốc.
  const doDo = trangThaiLamSach.mucId === mucId && trangThaiLamSach.nguon === doan.nguon ? trangThaiLamSach.do?.doanIm ?? null : null;
  const r = await cau().lamSachNghe(mucId, doan.ban, doan.nguon, doan.a, doan.b, c, doan.amLuong, doDo);
  if (!r.ok || !r.goc || !r.sach || !r.doGoc || !r.doSach) return { loi: r.loi ?? 'Không nghe thử được.' };
  const nghe: KetQuaNghe = { goc: r.goc, sach: r.sach, doGoc: r.doGoc, doSach: r.doSach, a: r.a ?? doan.a, b: r.b ?? doan.b, nguon: doan.nguon, chuoi: r.chuoi, luc: Date.now() };
  Object.assign(trangThaiLamSach, { mucId, nghe });
  baoDoi();
  return { nghe };
}

const tron1 = (x: number | null | undefined) => (x === null || x === undefined ? null : Math.round(x * 10) / 10);
/** Chênh lệch sau − trước (dB / giây) để báo gọn. */
export function chenhLech(n: KetQuaNghe): { nenDb: number | null; lufs: number | null; dinhDb: number | null; rt60: number | null } {
  const tr = (a: number | null, b: number | null) => (a === null || b === null ? null : tron1(b - a));
  return { nenDb: tr(n.doGoc.nenDb, n.doSach.nenDb), lufs: tr(n.doGoc.lufs, n.doSach.lufs), dinhDb: tr(n.doGoc.dinhDb, n.doSach.dinhDb), rt60: n.doGoc.rt60 !== null && n.doSach.rt60 !== null ? Math.round((n.doSach.rt60 - n.doGoc.rt60) * 100) / 100 : null };
}
