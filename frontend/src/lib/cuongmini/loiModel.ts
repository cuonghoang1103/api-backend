/** Lỗi "không chạy được model đã chọn" của máy chủ. Tách riêng, không phụ thuộc gì, vì bộ đọc SSE cũng dùng. Hợp đồng: docs/cuongmini-luot-model.md mục 3. */
export type MaLoiModel = 'HET_LUOT_MODEL' | 'HET_NGAN_DUNG_THU' | 'MODEL_CAN_DANG_NHAP' | 'MODEL_CAN_XAC_THUC_EMAIL';
export interface LoiModel { code: MaLoiModel; model: string; gioiHan: number | null; tinhLaiLuc: string | null; conDung: string[]; message: string }

const MA: readonly string[] = ['HET_LUOT_MODEL', 'HET_NGAN_DUNG_THU', 'MODEL_CAN_DANG_NHAP', 'MODEL_CAN_XAC_THUC_EMAIL'];
/** Thân lỗi JSON của máy chủ ⇒ lỗi về model, hoặc null khi là lỗi khác. */
export function docLoiModel(j: unknown): LoiModel | null {
  const o = j as { code?: string; message?: string; error?: { code?: string; message?: string }; data?: Record<string, unknown> } | null; const code = o?.code ?? o?.error?.code; if (!code || !MA.includes(code)) return null;
  const d = o?.data ?? {}; const conDung = Array.isArray(d.conDung) ? d.conDung.filter((x): x is string => typeof x === 'string') : [];
  return { code: code as MaLoiModel, model: typeof d.model === 'string' ? d.model : 'cuongmini-3.11', gioiHan: typeof d.gioiHan === 'number' ? d.gioiHan : null, tinhLaiLuc: typeof d.tinhLaiLuc === 'string' ? d.tinhLaiLuc : null, conDung, message: o?.message ?? o?.error?.message ?? '' };
}
