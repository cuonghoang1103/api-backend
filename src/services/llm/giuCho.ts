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
/** Lưới cuối: lượt dài nhất (chấm bài, thử lại nhiều lần) vẫn ngắn hơn. Chỉ có ích khi ai đó quên trả chỗ. */
const NHA_CHAY_MS = 20 * 60_000;
/** Số lượt AI một người được chạy cùng lúc; thêm nữa thì xếp hàng, đầy hàng thì từ chối. */
export const CHAY_CUNG_LUC = 3;
export const HANG_DOI = 20;
const CHO_TOI_DA_MS = 90_000;

const so = new Map<number, Set<Cho>>();
const dong = new Map<string, { chay: number; hang: ((ok: boolean) => void)[] }>();

function choCua(userId: number, luc: number): Set<Cho> {
  const ds = so.get(userId) ?? new Set<Cho>();
  for (const c of ds) if (c.hetHan <= luc) ds.delete(c);
  if (!so.has(userId)) so.set(userId, ds);
  return ds;
}
const bo = (userId: number, c: Cho) => { const ds = so.get(userId); ds?.delete(c); if (ds && !ds.size) so.delete(userId); };

/** Đặt chỗ tạm. `truoc` = token các lượt đang giữ TRƯỚC lượt này. Đồng bộ, nên hai lượt đến cùng lúc không bao giờ thấy như nhau. */
export function datCho(userId: number, luc = Date.now()): { truoc: number; huy: () => void } {
  const ds = choCua(userId, luc);
  let truoc = 0; for (const c of ds) truoc += c.token;
  const c: Cho = { token: TOKEN_TAM, hetHan: luc + NHA_TAM_MS, dangChay: false };
  ds.add(c);
  return { truoc, huy: () => bo(userId, c) };
}

export const dangGiu = (userId: number, luc = Date.now()): number => [...choCua(userId, luc)].reduce((t, c) => t + c.token, 0);

export class QuaNhieuLuot extends Error {}

/**
 * Bắt đầu một lượt gọi AI: nhận chỗ tạm (nếu có), rồi chờ tới lượt. Trả về hàm trả chỗ — BẮT BUỘC gọi trong `finally`.
 * `nhom`: chat đi nhóm riêng, vì trong lúc trả lời nó gọi thêm lượt AI phụ; chung nhóm là tự chờ chính mình.
 */
export async function batDauLuot(
  userId: number, token: number, o: { nhom?: string; gioiHan?: boolean; choMs?: number } = {},
): Promise<() => void> {
  const luc = Date.now(); const ds = choCua(userId, luc);
  const c: Cho = [...ds].find((x) => !x.dangChay) ?? { token, hetHan: 0, dangChay: true };
  Object.assign(c, { token, hetHan: luc + NHA_CHAY_MS, dangChay: true }); ds.add(c);
  let daTra = false;
  if (o.gioiHan === false) return () => { if (!daTra) { daTra = true; bo(userId, c); } };

  const k = `${o.nhom ?? ''}:${userId}`; const d = dong.get(k) ?? { chay: 0, hang: [] }; dong.set(k, d);
  const nha = () => {
    if (daTra) return; daTra = true; bo(userId, c);
    const ke = d.hang.shift();
    if (ke) ke(true); // chuyển thẳng chỗ cho người kế, `chay` không đổi
    else if (--d.chay <= 0) dong.delete(k);
  };
  if (d.chay < CHAY_CUNG_LUC) { d.chay++; return nha; }
  const duoc = d.hang.length < HANG_DOI && await new Promise<boolean>((xong) => {
    const ra = (ok: boolean) => { clearTimeout(t); xong(ok); };
    const t = setTimeout(() => { d.hang.splice(d.hang.indexOf(ra), 1); xong(false); }, o.choMs ?? CHO_TOI_DA_MS);
    d.hang.push(ra);
  });
  if (duoc) return nha;
  bo(userId, c);
  throw new QuaNhieuLuot('Bạn đang có nhiều câu hỏi AI chạy cùng lúc. Đợi một câu xong rồi hỏi tiếp nhé.');
}

/** Ước lượng token một lượt: chữ vào chia 4, mỗi ảnh 1.500, cộng phần trả lời (chặn trên, vì đa số câu trả lời ngắn hơn trần nhiều). */
export function uocToken(system: string, messages: { content: unknown }[], maxTokens = 1500): number {
  let n = system.length / 4;
  for (const m of messages) {
    if (typeof m.content === 'string') n += m.content.length / 4;
    else if (Array.isArray(m.content)) for (const k of m.content as { type?: string; text?: string }[]) n += k?.type === 'text' ? (k.text?.length ?? 0) / 4 : 1500;
  }
  return Math.ceil(n + Math.min(maxTokens, 2000));
}
