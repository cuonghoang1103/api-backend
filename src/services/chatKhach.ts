/**
 * CHỐNG SPAM CHAT CỦA KHÁCH (23/12/2026). Khách chưa đăng nhập dùng CuongMini 3.11 miễn phí. Chủ web chốt: chặn máy phá, KHÔNG giới hạn người học.
 * Trước đây khách chung bộ đếm theo IP (30 câu/phút, 500 câu/ngày): một lớp học ra mạng bằng một địa chỉ là cả lớp bị chặn.
 *
 *   1. mỗi NGƯỜI (IP + phiên chat): `CHAT_KHACH_PHUT` câu/phút, không ai gõ tay tới mức này;
 *   2. mỗi IP: `CHAT_KHACH_IP_PHUT` câu/phút và `CHAT_KHACH_IP_NGAY` câu/ngày, đặt cao đủ cho cả trường, để đổi mã phiên liên tục không lách được;
 *   3. cùng một người gửi lại đúng câu đang được trả lời ⇒ từ chối lượt trùng;
 *   4. cầu chì tiền ngày CHUNG của web (`llm/budget.ts`): chạm trần cứng thì khách dừng trước, người đăng nhập đi tiếp.
 * Đặt 0 = tắt lớp đó. IPv6 gộp theo /64: một máy đổi địa chỉ thoải mái trong khối đó.
 */
import { createHash } from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { ipKhach } from '../middleware/gioiHanChung.js';
import { checkBudget } from './llm/budget.js';

const so = (ten: string, mac: number): number => { const r = process.env[ten]; const n = Number(r); return r === undefined || r === '' || !Number.isFinite(n) || n < 0 ? mac : n; };
export const tranKhach = () => ({ phut: so('CHAT_KHACH_PHUT', 20), ipPhut: so('CHAT_KHACH_IP_PHUT', 300), ipNgay: so('CHAT_KHACH_IP_NGAY', 10_000) });

/** IPv4 nguyên địa chỉ; IPv6 lấy khối /64. THUẦN. */
export function thungIp(ip: string): string {
  if (!ip.includes(':')) return ip;
  const [dau = '', cuoi] = ip.toLowerCase().split('::');
  const a = dau ? dau.split(':') : []; const b = cuoi ? cuoi.split(':') : [];
  const du = cuoi === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return `${du.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

type YeuCau = Request & { userId?: number };
export const laKhach = (req: Request): boolean => !(req as YeuCau).userId;
const than = (req: Request) => (req.body ?? {}) as { sessionId?: unknown; message?: unknown; ngonNgu?: unknown };
const khoaIp = (req: Request) => `ip:${thungIp(ipKhach(req))}`;
/** Không có mã phiên thì lấy trình duyệt: hai máy khác nhau sau cùng một IP hiếm khi trùng hẳn. */
const khoaNguoi = (req: Request) => {
  const p = than(req).sessionId;
  return `${khoaIp(req)}|${createHash('sha1').update(typeof p === 'string' && p ? p.slice(0, 100) : `ua:${req.headers['user-agent'] ?? ''}`).digest('hex').slice(0, 16)}`;
};

const en = (req: Request): boolean => { const n = than(req).ngonNgu; return n === 'en' || (n !== 'vi' && /^en\b/i.test(String(req.headers['accept-language'] ?? ''))); };
const CAU = {
  MINUTE: ['Bạn hỏi hơi nhanh, đợi khoảng một phút rồi hỏi tiếp nhé.', 'You are asking a bit fast. Please wait about a minute.'],
  NETWORK: ['Mạng này đang gửi quá nhiều câu hỏi cùng lúc. Đợi một phút, hoặc đăng nhập (miễn phí) để hỏi tiếp nhé.', 'This network is sending a lot of questions right now. Wait a minute, or sign in for free to continue.'],
  DUPLICATE: ['CuongMini đang trả lời đúng câu này rồi, đợi một chút nhé.', 'CuongMini is already answering this question. One moment.'],
  BUDGET: ['CuongMini đang tạm nghỉ với khách chưa đăng nhập. Đăng nhập (miễn phí) để hỏi tiếp nhé.', 'CuongMini is taking a break for guests. Sign in for free to continue.'],
} as const;
function tuChoi(ly: keyof typeof CAU) {
  return (req: Request, res: Response): void => { res.status(429).json({ success: false, message: CAU[ly][en(req) ? 1 : 0], code: `GUEST_LIMIT_${ly}` }); };
}

let boLoc: RequestHandler[] | null = null;
/** Gắn SAU `optionalAuth` (cần `req.userId`). Mọi tuyến chat dùng chung một bộ đếm. Người đăng nhập đi thẳng qua. */
export function chongSpamKhach(): RequestHandler[] {
  if (boLoc) return boLoc;
  const lop = (windowMs: number, lay: () => number, khoa: (req: Request) => string, ly: keyof typeof CAU) => rateLimit({
    windowMs, max: () => lay() || Number.MAX_SAFE_INTEGER, standardHeaders: false, legacyHeaders: false, keyGenerator: khoa, skip: (req) => !laKhach(req), handler: tuChoi(ly),
  });
  const dang = new Set<string>();
  const cuoi = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!laKhach(req)) return next();
    if (!(await checkBudget('interactive')).allowed) return tuChoi('BUDGET')(req, res);
    const cau = than(req).message;
    const k = `${khoaNguoi(req)}|${createHash('sha1').update(typeof cau === 'string' ? cau.trim() : '').digest('hex')}`;
    if (dang.has(k)) return tuChoi('DUPLICATE')(req, res);
    dang.add(k); res.once('close', () => dang.delete(k)); // `close` luôn tới: xong bình thường hay khách bỏ ngang
    next();
  };
  boLoc = [
    lop(60_000, () => tranKhach().phut, khoaNguoi, 'MINUTE'), lop(60_000, () => tranKhach().ipPhut, khoaIp, 'NETWORK'), lop(24 * 3600_000, () => tranKhach().ipNgay, khoaIp, 'NETWORK'),
    (req, res, next) => { cuoi(req, res, next).catch(next); },
  ];
  return boLoc;
}
/** Chỉ cho test. */
export const datLaiChongSpam = (): void => { boLoc = null; };
