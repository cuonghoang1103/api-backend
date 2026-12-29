/**
 * GIỮ CHỖ HẠN MỨC và GIỚI HẠN LƯỢT ĐANG CHẠY cho mỗi người (HANMUCSONGSONG2312).
 *
 * Trần token/ngày so với sổ đã ghi, mà sổ chỉ ghi khi AI trả lời XONG ⇒ gửi 40 lượt cùng lúc thì cả 40 cùng thấy "còn hạn mức".
 *  - `checkTokenQuota` đặt một chỗ TẠM trước khi đọc sổ và cộng các chỗ người khác (cùng tài khoản) đang giữ;
 *  - `llmComplete` nhận chỗ đó khi bắt đầu gọi, trả khi xong hoặc lỗi. Chỗ đặt mà không gọi AI (trúng cache, câu hỏi sai) tự nhả sau 15 giây.
 *
 * Sổ nằm trong bộ nhớ tiến trình: backend chạy đúng một container. Chạy nhiều bản thì mỗi bản đếm riêng, tệ nhất là nới trần theo số bản.
 * AI Code có vòng gọi cổng và hạn mức riêng, không đi qua đây.
 */
export interface Cho { token: number; hetHan: number; dangChay: boolean }

/** Ước lượng cho một lượt chưa biết prompt dài bao nhiêu. */
export const TOKEN_TAM = 4_000;
const NHA_TAM_MS = 15_000;
/** Lưới cuối: lượt dài nhất (chấm bài, thử lại nhiều lần) vẫn ngắn hơn. Lượt treo quá mức này thì mất cả chỗ hạn mức lẫn làn. */
const NHA_CHAY_MS = 20 * 60_000;
/** Số lượt AI một người được chạy cùng lúc; thêm nữa thì xếp hàng, đầy hàng thì từ chối. Env `LLM_CHAY_CUNG_LUC` đổi số này, 0 = tắt. */
export const CHAY_CUNG_LUC = 3;
export const HANG_DOI = 20;
const CHO_TOI_DA_MS = 90_000;
const tranLan = (): number => { const n = Number(process.env.LLM_CHAY_CUNG_LUC || CHAY_CUNG_LUC); return Number.isFinite(n) ? n : CHAY_CUNG_LUC; };

/** `kho` tách sổ của CV (trần riêng, bảng ghi riêng) khỏi sổ chung. */
type Kho = '' | 'cv';
const so = new Map<string, Set<Cho>>();
/** `chay` là tập chỗ chứ không phải con số: lượt treo quá hạn tự rơi khỏi tập, không giữ làn tới khi khởi động lại máy chủ. */
const dong = new Map<string, { chay: Set<Cho>; hang: ((ok: boolean) => void)[] }>();

function choCua(k: string, luc: number): Set<Cho> {
  const ds = so.get(k) ?? new Set<Cho>();
  for (const c of ds) if (c.hetHan <= luc) ds.delete(c);
  if (!so.has(k)) so.set(k, ds);
  return ds;
}
const bo = (k: string, c: Cho) => { const ds = so.get(k); ds?.delete(c); if (ds && !ds.size) so.delete(k); };

/** Đặt chỗ tạm. `truoc` = token các lượt đang giữ TRƯỚC lượt này. Đồng bộ, nên hai lượt đến cùng lúc không bao giờ thấy như nhau. */
export function datCho(userId: number, luc = Date.now(), kho: Kho = ''): { truoc: number; huy: () => void } {
  const k = `${kho}:${userId}`; const ds = choCua(k, luc);
  let truoc = 0; for (const c of ds) truoc += c.token;
  const c: Cho = { token: TOKEN_TAM, hetHan: luc + NHA_TAM_MS, dangChay: false };
  ds.add(c);
  // Một lượt khác có thể đã nhận chỗ này để chạy; khi đó chỗ là của nó.
  return { truoc, huy: () => { if (!c.dangChay) bo(k, c); } };
}

export const dangGiu = (userId: number, luc = Date.now(), kho: Kho = ''): number => [...choCua(`${kho}:${userId}`, luc)].reduce((t, c) => t + c.token, 0);

export class QuaNhieuLuot extends Error {}
/** Người hỏi đã đóng trang trong lúc xếp hàng. */
export class DaHuyLuot extends Error {}

/**
 * Bắt đầu một lượt gọi AI: nhận chỗ tạm (nếu có), rồi chờ tới lượt. Trả về hàm trả chỗ — BẮT BUỘC gọi trong `finally`.
 * `nhom`: chat đi nhóm riêng, vì trong lúc trả lời nó gọi thêm lượt AI phụ; chung nhóm là tự chờ chính mình.
 * `mien`: hỏi "người này có được miễn xếp hàng không" (admin). Chỉ hỏi khi hết làn, nên lượt thường không tốn thêm truy vấn.
 * `khiCho`: gọi với `true` lúc bắt đầu xếp hàng và `false` lúc được chạy, để giao diện nói cho người hỏi biết. Không phải chờ thì không gọi.
 */
export async function batDauLuot(
  userId: number, token: number,
  o: { nhom?: string; kho?: Kho; gioiHan?: boolean; choMs?: number; signal?: AbortSignal; mien?: () => Promise<boolean>; khiCho?: (dangCho: boolean) => void; luc?: () => number } = {},
): Promise<() => void> {
  const gio = o.luc ?? Date.now; const luc = gio(); const kh = `${o.kho ?? ''}:${userId}`; const ds = choCua(kh, luc);
  const tam = [...ds].find((x) => !x.dangChay);
  if (o.signal?.aborted) {
    // Đóng trang giữa `checkTokenQuota` và đây: trả chỗ tạm lượt này đã đặt, không thì nó ăn hạn mức thêm 15 giây (GIUCHO2912).
    // Nhóm riêng (chat) không đặt chỗ tạm, trả là lấy nhầm của lượt khác.
    if (tam && !o.nhom) bo(kh, tam);
    throw new DaHuyLuot('Đã huỷ');
  }
  const c: Cho = tam ?? { token, hetHan: 0, dangChay: true };
  Object.assign(c, { token, hetHan: luc + NHA_CHAY_MS, dangChay: true }); ds.add(c);
  const thoi = () => bo(kh, c);
  const tran = tranLan();
  if (o.gioiHan === false || tran <= 0) return thoi;

  const k = `${o.nhom ?? ''}:${kh}`;
  const lay = () => { const x = dong.get(k) ?? { chay: new Set<Cho>(), hang: [] }; dong.set(k, x); return x; };
  let d = lay();
  /** Bỏ các lượt treo quá hạn rồi xem còn làn không. */
  const conLan = () => { const n = gio(); for (const x of d.chay) if (x.hetHan <= n) d.chay.delete(x); return d.chay.size < tran; };
  const don = () => { if (!d.chay.size && !d.hang.length && dong.get(k) === d) dong.delete(k); };
  const nha = () => { thoi(); d.chay.delete(c); if (d.hang.length && conLan()) d.hang.shift()!(true); don(); };
  /** Lỗi khi báo (kết nối vừa đứt) không được làm hỏng việc xếp hàng. */
  const bao = (cho: boolean) => { try { o.khiCho?.(cho); } catch { /* người hỏi không còn nghe */ } };
  const vao = () => { c.hetHan = gio() + NHA_CHAY_MS; d.chay.add(c); return nha; };

  if (!d.hang.length && conLan()) return vao();
  if (o.mien) {
    const mien = await o.mien().catch(() => false);
    d = lay(); // trong lúc hỏi, hàng cũ có thể đã tan và người khác mở hàng mới
    if (o.signal?.aborted) { thoi(); don(); throw new DaHuyLuot('Đã huỷ'); } // đóng trang đúng lúc đang hỏi
    if (mien) { don(); return thoi; }
  }
  while (d.hang.length && conLan()) d.hang.shift()!(true); // làn vừa rơi vì quá hạn: người chờ trước vào trước
  if (!d.hang.length && conLan()) return vao();
  if (d.hang.length >= HANG_DOI) { thoi(); throw new QuaNhieuLuot(CAU_QUA_NHIEU); }
  const duoc = await new Promise<boolean>((xong) => {
    const ra = (ok: boolean) => { clearTimeout(t); o.signal?.removeEventListener('abort', huy); if (ok) vao(); xong(ok); };
    const roi = (ok: boolean) => { const i = d.hang.indexOf(ra); if (i >= 0) d.hang.splice(i, 1); ra(ok); };
    const huy = () => roi(false);
    const t = setTimeout(() => roi(conLan()), o.choMs ?? CHO_TOI_DA_MS); // một lượt treo có thể vừa rơi khỏi làn trong lúc chờ
    o.signal?.addEventListener('abort', huy, { once: true });
    d.hang.push(ra); bao(true);
  });
  if (duoc) { bao(false); return nha; }
  thoi(); don();
  if (o.signal?.aborted) throw new DaHuyLuot('Đã huỷ');
  throw new QuaNhieuLuot(CAU_QUA_NHIEU);
}
const CAU_QUA_NHIEU = 'Bạn đang có nhiều câu hỏi AI chạy cùng lúc. Đợi một câu xong rồi hỏi tiếp nhé.';

/** Admin được miễn xếp hàng. */
export const laAdminMien = (userId: number) => async (): Promise<boolean> => (await import('../pro.service.js')).laAdmin(userId);

/** Ước lượng token một lượt: chữ vào chia 4, mỗi ảnh 1.500, cộng phần trả lời (chặn trên, vì đa số câu trả lời ngắn hơn trần nhiều). */
export function uocToken(system: string, messages: { content: unknown }[], maxTokens = 1500): number {
  let n = system.length / 4;
  for (const m of messages) {
    if (typeof m.content === 'string') n += m.content.length / 4;
    else if (Array.isArray(m.content)) for (const k of m.content as { type?: string; text?: string }[]) n += k?.type === 'text' ? (k.text?.length ?? 0) / 4 : 1500;
  }
  return Math.ceil(n + Math.min(maxTokens, 2000));
}
