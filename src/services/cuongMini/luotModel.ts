/**
 * AI ĐƯỢC DÙNG MODEL CUONGMINI NÀO, MẤY CÂU MỘT NGÀY (chủ web chốt 23/12/2026) — hợp đồng API: `docs/cuongmini-luot-model.md`.
 *
 *   | Người dùng                          | 3.11 | Pro | Pro 2 | Max |
 *   | Khách                               | có   | —   | —     | —   |
 *   | Tài khoản thường, email đã xác thực | có   | 20  | 20    | 10  |   câu/ngày, giờ Việt Nam
 *   | Pro, admin                          | có   | không giới hạn    |
 *
 * Khung chat và gia sư bài học chung một sổ. Đếm theo tài khoản, ở máy chủ, bằng Redis (`INCR` là nguyên tử nên hai yêu cầu cùng lúc không
 * vượt được); Redis hỏng thì đếm trong RAM, backend chạy đúng một container.
 *
 * ĐẶT CHỖ trước khi gọi AI, rồi `chot()` khi đúng model đó đã trả lời, hoặc `tra()` khi lỗi, bị huỷ trước chữ đầu, hay phải lùi về 3.11.
 *
 * Tài khoản thường có thêm một NGĂN TIỀN chung (`WEB_CHAT_THUONG_USD_NGAY`, mặc định 3 $/ngày cả web, tính theo giá thật của cổng đã trả lời)
 * để họ không ăn hết phần của người Pro. Chạm ngăn là lý do khác với hết câu, và phải nói đúng như vậy.
 */
import { AppError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';

export type MaModel = 'cuongmini-3.11' | 'cuongmini-pro' | 'cuongmini-pro-2' | 'cuongmini-max';
export type MaBac = Exclude<MaModel, 'cuongmini-3.11'>;
export const MA_MODEL: readonly MaModel[] = ['cuongmini-3.11', 'cuongmini-pro', 'cuongmini-pro-2', 'cuongmini-max'];
export const laMaModel = (v: unknown): v is MaModel => typeof v === 'string' && (MA_MODEL as readonly string[]).includes(v);

const TEN: Record<MaModel, string> = { 'cuongmini-3.11': 'CuongMini 3.11', 'cuongmini-pro': 'CuongMini Pro', 'cuongmini-pro-2': 'CuongMini Pro 2', 'cuongmini-max': 'CuongMini Max' };
const BANG: Record<MaBac, { env: string; mac: number }> = {
  'cuongmini-pro': { env: 'CUONGMINI_LUOT_PRO', mac: 20 }, 'cuongmini-pro-2': { env: 'CUONGMINI_LUOT_PRO2', mac: 20 }, 'cuongmini-max': { env: 'CUONGMINI_LUOT_MAX', mac: 10 },
};
const BAC = Object.keys(BANG) as MaBac[];
const soEnv = (ten: string, mac: number): number => { const r = process.env[ten]?.trim(); const n = Number(r); return r && Number.isFinite(n) && n >= 0 ? n : mac; };
export const gioiHanCua = (m: MaBac): number => Math.floor(soEnv(BANG[m].env, BANG[m].mac));
/** 0 = tài khoản thường không dùng được bậc trả phí. */
export const nganThuongUsd = (): number => soEnv('WEB_CHAT_THUONG_USD_NGAY', 3);

// ─── Ngày giờ Việt Nam ───
const VN_MS = 7 * 3600_000; const NGAY_MS = 86_400_000;
let dongHo = (): number => Date.now();
/** Chỉ cho test. */
export const datDongHo = (f?: () => number): void => { dongHo = f ?? (() => Date.now()); };
export const ngayVn = (t = dongHo()): string => new Date(t + VN_MS).toISOString().slice(0, 10);
/** 0:00 giờ Việt Nam kế tiếp. */
export const tinhLaiLuc = (t = dongHo()): string => new Date((Math.floor((t + VN_MS) / NGAY_MS) + 1) * NGAY_MS - VN_MS).toISOString();

// ─── Kho đếm ───
export interface KhoDem { cong(k: string, n: number): Promise<number>; doc(ks: string[]): Promise<number[]> }
export function khoRam(): KhoDem {
  const m = new Map<string, number>();
  return {
    cong: async (k, n) => { if (m.size > 20_000) { const nay = ngayVn(); for (const x of m.keys()) if (!x.includes(nay)) m.delete(x); } const v = (m.get(k) ?? 0) + n; m.set(k, v); return v; },
    doc: async (ks) => ks.map((k) => m.get(k) ?? 0),
  };
}
const duPhong = khoRam();
const khoRedis: KhoDem = {
  async cong(k, n) {
    const { layRedis } = await import('../quota.service.js'); const r = await layRedis();
    const v = Number(Number.isInteger(n) ? await r.incrBy(k, n) : await r.incrByFloat(k, n)); await r.expire(k, 2 * 86_400); return v;
  },
  async doc(ks) { const { layRedis } = await import('../quota.service.js'); return (await (await layRedis()).mGet(ks)).map((x) => Number(x ?? 0)); },
};
let kho: KhoDem | null = null;
/** Chỉ cho test. */
export const datKho = (k: KhoDem | null): void => { kho = k; };
const anToan = async <T>(f: (k: KhoDem) => Promise<T>): Promise<T> => {
  if (kho) return f(kho);
  try { return await f(khoRedis); } catch (e) { logger.warn('lượt model: Redis hỏng, đếm trong RAM', { error: e instanceof Error ? e.message : String(e) }); return f(duPhong); }
};
const khoaLuot = (u: number, m: MaBac, ngay = ngayVn()) => `cm:luot:${ngay}:${u}:${m}`;
const khoaNgan = (ngay = ngayVn()) => `cm:thuong-usd:${ngay}`;

// ─── Quyền ───
export interface Nguoi { id?: number; pro: boolean; emailOk: boolean }
export type DocNguoi = (userId: number) => Promise<{ pro: boolean; emailOk: boolean }>;
const docNguoiThat: DocNguoi = async (id) => {
  const { prisma } = await import('../../config/database.js'); const { isProEffective } = await import('../pro.service.js');
  const [pro, u] = await Promise.all([isProEffective(id), prisma.user.findUnique({ where: { id }, select: { emailVerified: true } })]);
  return { pro, emailOk: pro || !!u?.emailVerified };
};
let docNguoi = docNguoiThat;
/** Chỉ cho test. */
export const datDocNguoi = (f?: DocNguoi): void => { docNguoi = f ?? docNguoiThat; };
export const nguoiCua = async (userId?: number | null): Promise<Nguoi> => (userId ? { id: userId, ...(await docNguoi(userId)) } : { pro: false, emailOk: false });

export interface XemLuot {
  khach: boolean; voHan: boolean; canXacThucEmail: boolean; tinhLaiLuc: string;
  model: Array<{ id: MaModel; gioiHan: number | null; con: number | null; canDangNhap: boolean }>;
  /** CuongMini chưa đọc tiến độ học và lịch sử thi. */
  duLieu: { tienDo: boolean; lichSuThi: boolean };
}
async function conLai(id: number): Promise<{ con: Record<MaBac, number>; hetNgan: boolean }> {
  const so = await anToan((k) => k.doc([...BAC.map((m) => khoaLuot(id, m)), khoaNgan()]));
  return { con: Object.fromEntries(BAC.map((m, i) => [m, Math.max(0, gioiHanCua(m) - (so[i] ?? 0))])) as Record<MaBac, number>, hetNgan: (so.at(-1) ?? 0) >= nganThuongUsd() };
}
export async function xemLuot(userId?: number | null): Promise<XemLuot> {
  const n = await nguoiCua(userId); const khach = !n.id; const c = n.id && !n.pro ? await conLai(n.id) : null;
  return {
    khach, voHan: n.pro, canXacThucEmail: !khach && !n.emailOk, tinhLaiLuc: tinhLaiLuc(),
    model: MA_MODEL.map((id) => (id === 'cuongmini-3.11' || n.pro ? { id, gioiHan: null, con: null, canDangNhap: false }
      : { id, gioiHan: gioiHanCua(id), con: n.emailOk ? c!.con[id] : 0, canDangNhap: khach })),
    duLieu: { tienDo: false, lichSuThi: false },
  };
}

export type MaTuChoi = 'MODEL_CAN_DANG_NHAP' | 'MODEL_CAN_XAC_THUC_EMAIL' | 'HET_LUOT_MODEL' | 'HET_NGAN_DUNG_THU';
const HTTP: Record<MaTuChoi, number> = { MODEL_CAN_DANG_NHAP: 401, MODEL_CAN_XAC_THUC_EMAIL: 403, HET_LUOT_MODEL: 429, HET_NGAN_DUNG_THU: 429 };
export interface TuChoi { ma: MaTuChoi; model: MaBac; gioiHan: number | null; con: number; tinhLaiLuc: string; conDung: MaModel[] }

/** Câu hiện cho người dùng. App iOS không được nhắc nâng cấp (App Store 3.1.1). THUẦN. */
export function cauTuChoi(t: TuChoi, o: { en?: boolean; ios?: boolean } = {}): string {
  const ten = TEN[t.model]; const c = o.en;
  switch (t.ma) {
    case 'MODEL_CAN_DANG_NHAP': return c ? `Sign in for free to use ${ten}. CuongMini 3.11 works without an account.` : `Đăng nhập (miễn phí) để dùng ${ten}. CuongMini 3.11 thì hỏi được ngay.`;
    case 'MODEL_CAN_XAC_THUC_EMAIL': return c ? `Verify your email to use ${ten}. CuongMini 3.11 is ready now.` : `Xác thực email để dùng ${ten}. CuongMini 3.11 thì hỏi được ngay.`;
    case 'HET_LUOT_MODEL': return (c ? `You have used all ${t.gioiHan} ${ten} questions for today. They reset at 0:00 Vietnam time.` : `Hôm nay bạn đã dùng hết ${t.gioiHan} câu của ${ten}. Lượt mới có lại lúc 0 giờ.`)
      + (o.ios ? '' : c ? ' You can keep going with CuongMini 3.11 or upgrade to Pro.' : ' Bạn dùng tiếp CuongMini 3.11, hoặc nâng cấp Pro.');
    case 'HET_NGAN_DUNG_THU': return c ? `Today's free trial of ${ten} for the whole site has been used up. It reopens at 0:00 Vietnam time. CuongMini 3.11 still works.`
      : `Lượt dùng thử ${ten} hôm nay của cả web đã hết, mở lại lúc 0 giờ. CuongMini 3.11 vẫn hỏi được bình thường.`;
  }
}
export const loiTuChoi = (t: TuChoi, o: { en?: boolean; ios?: boolean } = {}): AppError & { data: unknown } =>
  Object.assign(new AppError(cauTuChoi(t, o), HTTP[t.ma], t.ma), { data: { model: t.model, gioiHan: t.gioiHan, con: t.con, tinhLaiLuc: t.tinhLaiLuc, conDung: t.conDung } });

/** Chỗ đã đặt cho một câu. Gọi `chot` hoặc `tra` đúng một lần; gọi thêm không làm gì. */
export interface ChoLuot { model: MaBac; gioiHan: number | null; con: number | null; chot(usd?: number): void; tra(): void }

/** Xin một câu ở bậc trả phí. Được ⇒ chỗ đã giữ; không ⇒ lý do. */
export async function xinLuot(userId: number | null | undefined, model: MaBac): Promise<{ cho: ChoLuot; tuChoi?: undefined } | { cho?: undefined; tuChoi: TuChoi }> {
  const n = await nguoiCua(userId); const gioiHan = gioiHanCua(model);
  const khong = (ma: MaTuChoi, con = 0, conDung: MaModel[] = ['cuongmini-3.11']) => ({ tuChoi: { ma, model, gioiHan, con, tinhLaiLuc: tinhLaiLuc(), conDung } });
  if (!n.id) return khong('MODEL_CAN_DANG_NHAP');
  if (n.pro) return { cho: { model, gioiHan: null, con: null, chot() { /* không đếm */ }, tra() { /* không đếm */ } } };
  if (!n.emailOk) return khong('MODEL_CAN_XAC_THUC_EMAIL');
  const c = await conLai(n.id);
  if (c.hetNgan) return khong('HET_NGAN_DUNG_THU', c.con[model]);
  // Khoá tính MỘT lần: câu hỏi vắt qua nửa đêm phải trả chỗ về đúng ngày đã đặt.
  const k = khoaLuot(n.id, model); const kNgan = khoaNgan(); const da = await anToan((x) => x.cong(k, 1));
  if (da > gioiHan) {
    await anToan((x) => x.cong(k, -1));
    return khong('HET_LUOT_MODEL', 0, ['cuongmini-3.11', ...BAC.filter((m) => m !== model && c.con[m] > 0)]);
  }
  let xong = false;
  const cho: ChoLuot = {
    model, gioiHan, con: gioiHan - da,
    chot(usd = 0) { if (xong) return; xong = true; if (usd > 0) void anToan((x) => x.cong(kNgan, usd)).catch(() => { /* chỉ là sổ ngăn */ }); },
    tra() { if (xong) return; xong = true; cho.con = Math.min(gioiHan, (cho.con ?? 0) + 1); void anToan((x) => x.cong(k, -1)).catch(() => { /* mất một lượt của người dùng, không chặn câu trả lời */ }); },
  };
  return { cho };
}
