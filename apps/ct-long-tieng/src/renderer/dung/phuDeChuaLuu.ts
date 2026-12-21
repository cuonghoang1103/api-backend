/**
 * Câu phụ đề đã sửa nhưng CHƯA LƯU (21/12/2026, báo cáo kiểm thử "sửa phụ đề"): bản sửa chỉ nằm trong ô nhập; preview và bản
 * xuất đọc .srt trên đĩa ⇒ xuất lúc còn câu chưa lưu là xuất câu CŨ mà không ai báo. Kho nhỏ này giữ bản nháp theo mục (sống qua
 * lúc đóng/mở danh sách câu) để: (1) danh sách hiện số câu chưa lưu, (2) hộp xuất hỏi "Lưu rồi xuất / Xuất bản đã lưu / Huỷ" —
 * KHÔNG tự lưu ngầm.
 */

export interface CauSua { a: number; b: number; chu: string; moi: string }

/** Câu có chữ mới khác chữ đã lưu (bỏ khoảng trắng hai đầu, như nút Lưu). */
export const cauDoi = (ds: readonly CauSua[] | null | undefined): CauSua[] => (ds ?? []).filter((c) => c.moi.trim() !== c.chu);

/**
 * Ghép bản nháp cũ vào danh sách vừa đọc lại từ đĩa: câu khớp cả mốc bắt đầu (±0,05 s) lẫn chữ đã lưu thì lấy lại chữ đang sửa.
 * Câu đã đổi trên đĩa (vừa lưu / sửa nơi khác) ⇒ không ghép, bản nháp của câu đó bỏ.
 */
export function ghepNhap(moiDoc: readonly CauSua[], nhap: readonly CauSua[] | null | undefined): CauSua[] {
  if (!nhap?.length) return moiDoc.map((c) => ({ ...c }));
  const doi = cauDoi(nhap);
  return moiDoc.map((c) => {
    const n = doi.find((x) => Math.abs(x.a - c.a) < 0.05 && x.chu === c.chu);
    return n ? { ...c, moi: n.moi } : { ...c };
  });
}

const nhapTheoMuc = new Map<string, CauSua[]>();
const nghe = new Set<() => void>();
const bao = () => { for (const f of nghe) { try { f(); } catch { /* bỏ */ } } };

export function datNhap(mucId: string, ds: CauSua[] | null): void {
  if (ds && cauDoi(ds).length) nhapTheoMuc.set(mucId, ds); else nhapTheoMuc.delete(mucId);
  bao();
}
export const layNhap = (mucId: string): CauSua[] | null => nhapTheoMuc.get(mucId) ?? null;
export const soChuaLuu = (mucId: string): number => cauDoi(nhapTheoMuc.get(mucId)).length;
/**
 * Phụ đề trình dựng đã nạp lại ĐÚNG các câu vừa lưu chưa (mỗi câu chờ: có câu cùng mốc bắt đầu ±0,05 s và cùng chữ). Trình dựng
 * xoá sạch phụ đề rồi mới đọc lại (sự kiện `ctlt-phu-de-doi`) ⇒ chỉ thấy "danh sách đổi" là chưa đủ: lần đổi đầu là danh sách RỖNG.
 */
export function daNapCauMoi(cauVi: ReadonlyArray<{ batDau: number; chu: string }>, cho: ReadonlyArray<{ a: number; chu: string }>): boolean {
  return cho.every((x) => cauVi.some((c) => Math.abs(c.batDau - x.a) < 0.05 && c.chu.trim() === x.chu.trim()));
}

export function ngheNhap(f: () => void): () => void { nghe.add(f); return () => { nghe.delete(f); }; }

/** Lưu bản nháp của mục bằng hàm `luu` (công cụ `sua_phu_de`). Lỗi ⇒ giữ nguyên bản nháp. */
export async function luuNhap(mucId: string, luu: (sua: Array<{ t: number; chu: string }>) => Promise<{ loi?: string }>): Promise<{ ok: boolean; loi?: string; so: number }> {
  const doi = cauDoi(nhapTheoMuc.get(mucId));
  if (!doi.length) return { ok: true, so: 0 };
  const r = await luu(doi.map((c) => ({ t: (c.a + c.b) / 2, chu: c.moi })));
  if (r.loi) return { ok: false, loi: r.loi, so: doi.length };
  nhapTheoMuc.delete(mucId);
  bao();
  return { ok: true, so: doi.length };
}
