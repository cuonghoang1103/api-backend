/**
 * Đọc luồng SSE của gia sư (bài học, luyện chương, Phòng thi). Ba nơi trước đây giữ ba bản chép giống nhau.
 *
 * Khung máy chủ gửi: `{type:'cho',dang}` khi câu này phải xếp hàng sau các câu khác của cùng người (và `dang:false` khi tới lượt),
 * `{type:'delta',text}`…, rồi `{type:'done',answer,cached?,english?}` hoặc `{type:'error',error,code?}`.
 */
import { docLoiModel, type LoiModel } from './cuongmini/loiModel';

export interface LuotSauCau { model: string; con: number | null; gioiHan: number | null }
export interface KetQuaSse { answer: string; cached: boolean; english: boolean; /** Lượt còn lại của model vừa dùng (cuongmini/luotModel.ts). */ luot?: LuotSauCau; /** Model đã chọn hỏng, 3.11 trả lời thay và không trừ lượt. */ lui?: boolean }
/** Không chạy được model đã chọn: hết lượt, cần đăng nhập, cần xác thực email. Màn hình hỏi người dùng rồi mới gửi lại. */
export class LoiChonModel extends Error { constructor(readonly loi: LoiModel) { super(loi.message || loi.code); } }

/** Lỗi máy chủ CÓ CHỦ Ý gửi về (chưa Pro, hết hạn mức, quá nhiều câu cùng lúc) — khác với luồng đứt. */
export class LoiGiaSu extends Error {
  readonly tuMayChu = true;
  constructor(message: string, readonly code?: string) { super(message); }
}
/** Đang có quá nhiều câu chạy: gửi lại bằng đường khác chỉ xếp thêm một lượt vào đúng hàng đó. */
export const laQuaNhieuCau = (e: unknown): e is LoiGiaSu => e instanceof LoiGiaSu && e.code === 'AI_QUA_NHIEU_LUOT';
/** Câu báo cho lỗi trên; máy chủ chỉ gửi tiếng Việt. */
export const cauQuaNhieu = (e: LoiGiaSu, ngon: 'vi' | 'en') => (ngon === 'en' ? 'You have several AI questions running. Wait for one to finish, then ask again.' : e.message);

export async function docSseGiaSu(
  res: { ok: boolean; status: number; body: ReadableStream<Uint8Array> | null; json?: () => Promise<unknown> },
  o: { onChu: (tatCa: string) => void; onCho?: (dangCho: boolean) => void },
): Promise<KetQuaSse> {
  if (!res.ok && res.json) { const l = docLoiModel(await res.json().catch(() => null)); if (l) throw new LoiChonModel(l); }
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const doc = res.body.getReader(); const giaiMa = new TextDecoder(); let dem = ''; let acc = '';
  for (;;) {
    const { done, value } = await doc.read();
    if (done) break;
    dem += giaiMa.decode(value, { stream: true });
    const khung = dem.split('\n\n'); dem = khung.pop() || '';
    for (const k of khung) for (const dong of k.split('\n')) {
      if (!dong.startsWith('data:')) continue;
      let e: { type?: string; text?: string; answer?: string; error?: string; code?: string; cached?: boolean; english?: boolean; dang?: boolean; luot?: LuotSauCau; fellBack?: boolean };
      try { e = JSON.parse(dong.slice(5).trim()); } catch { continue; }
      if (e.type === 'cho') o.onCho?.(e.dang !== false);
      else if (e.type === 'delta' && e.text) { acc += e.text; o.onChu(acc); }
      // Bản chuẩn cuối thay hẳn phần đã gõ: luồng có thử lại thì phần đã gõ có thể bị lặp.
      else if (e.type === 'done') return { answer: e.answer ?? acc, cached: !!e.cached, english: !!e.english, ...(e.luot ? { luot: e.luot } : {}), ...(e.fellBack ? { lui: true } : {}) };
      else if (e.type === 'error') throw new LoiGiaSu(e.error || 'AI lỗi', e.code);
    }
  }
  if (!acc.trim()) throw new Error('empty stream');
  return { answer: acc, cached: false, english: false };
}
