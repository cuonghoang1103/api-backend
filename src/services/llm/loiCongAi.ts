/**
 * CỔNG AI HỎNG THÌ NÓI LÀ ĐANG BẬN (24/12/2026). errorHandler thay mọi thông báo 5xx bằng "Internal Server Error" để không lộ nội bộ, nên cổng AI hỏng trông như web sập.
 * Lỗi nào CHẮC là do cổng AI thì được đánh dấu ở nơi gọi cổng (`danhDauLoiCongAi`), hoặc là `AppError` 5xx mang một mã trong `MA`; hai loại đó ra 503 kèm câu cố định dưới đây.
 * Câu gốc không bao giờ đi ra ngoài. Lỗi 5xx khác (CSDL, kho tệp, thanh toán…) KHÔNG đi qua đây và vẫn bị che như cũ.
 */
export const MA_AI_BAN = 'AI_DANG_BAN';
export const CAU_AI_BAN = { vi: 'CuongMini đang bận, bạn thử lại sau ít phút nhé.', en: 'CuongMini is busy right now. Please try again in a few minutes.' };
/** Mã `AppError` mà nơi ném dùng khi cổng AI không trả lời. Model trả lời sai khuôn (`…BAD_OUTPUT`, `…_RONG`) không thuộc loại này. */
const MA = /^(?:AI_ALL_PROVIDERS_FAILED|AI_UNAVAILABLE|AI_NOT_CONFIGURED|AI_LOI|EXAM_AI_UNAVAILABLE|WORK_AI_UNAVAILABLE|WORK_HELP_UNAVAILABLE|LT_DICH_KHONG_CONG|VIDEO_DICH_LOI|VIDEO_TRICH_LOI|\w{1,24}_AI_(?:NGHI|LOI))$/;
const NHAN = Symbol.for('cuongthai.loiCongAi');

/** Đánh dấu lỗi vừa nhận từ cổng AI. Lỗi đã có mã cho người dùng (hết hạn mức, đã huỷ, bảo trì) thì giữ nguyên. Trả lại chính lỗi đó để viết `throw danhDauLoiCongAi(e)`. */
export function danhDauLoiCongAi<T>(e: T): T {
  if (e && typeof e === 'object' && (e as { statusCode?: unknown }).statusCode === undefined && Object.isExtensible(e)) Object.defineProperty(e, NHAN, { value: true, configurable: true });
  return e;
}
export function laLoiCongAi(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false; if ((e as Record<symbol, unknown>)[NHAN] === true) return true;
  const x = e as { statusCode?: number; code?: unknown }; return (x.statusCode ?? 0) >= 500 && typeof x.code === 'string' && MA.test(x.code);
}
/** Thứ tiếng của người gọi: thân yêu cầu, rồi cookie `locale` của web, rồi `Accept-Language` (app). */
export function caiTiengAnh(req: { body?: unknown; cookies?: unknown; headers?: Record<string, unknown> }): boolean {
  const b = (req.body && typeof req.body === 'object' ? req.body : {}) as { ngonNgu?: unknown; lang?: unknown }; const c = (req.cookies as { locale?: unknown } | undefined)?.locale;
  const n = [b.ngonNgu, b.lang, c].find((v) => v === 'vi' || v === 'en'); return n ? n === 'en' : /^en\b/i.test(String(req.headers?.['accept-language'] ?? ''));
}
/** Cho khung lỗi của luồng SSE: lỗi cổng AI ⇒ câu cố định và mã của nó; lỗi khác ⇒ `null`, nơi gọi làm như cũ. */
export const khungAiBan = (e: unknown, req: Parameters<typeof caiTiengAnh>[0]): { cau: string; ma: string; status: 503 } | null => (laLoiCongAi(e) ? { cau: CAU_AI_BAN[caiTiengAnh(req) ? 'en' : 'vi'], ma: maAiBan(e), status: 503 } : null);
/** Giữ mã cũ của nơi ném để app đang rẽ nhánh theo mã không đổi hành vi. */
export const maAiBan = (e: unknown): string => { const c = (e as { code?: unknown }).code; return typeof c === 'string' && MA.test(c) ? c : MA_AI_BAN; };
