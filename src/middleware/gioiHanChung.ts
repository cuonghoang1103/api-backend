/**
 * Giới hạn lượt gọi chung cho /api/* (WEB-41, 22/12/2026).
 *
 * Trước: 2.000 lượt / 15 phút tính theo IP ⇒ cả lớp học chung một Wi-Fi dùng chung một thùng, 50–80 lần mở trang là
 * hết. Nay hai lớp:
 *   1. Trần theo IP, cao (20.000) — chặn một máy dội hàng loạt, kể cả khi có nhiều tài khoản.
 *   2. Thùng riêng: người đăng nhập theo TÀI KHOẢN, khách theo IP (2.000 mỗi thùng).
 * Chỉ token ĐÃ XÁC MINH chữ ký + còn hạn mới được thùng tài khoản. Token giả/hết hạn rơi về thùng IP ⇒ đổi token
 * liên tục không tạo thêm thùng. Link phát nhạc không gửi được cookie lẫn Bearer, chỉ có vé `?ve=` đã ký: tính theo người của
 * vé (24/12/2026), không thì một máy khác trong nhà gọi nhiều là nhạc tắt theo. Đăng nhập / đăng ký / OTP / AI giữ giới hạn riêng của chúng.
 */
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import rateLimit, { type Store } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { nguoiCuaVe } from '../services/nhac/veNghe.js';
import { extractToken } from './auth.js';

/**
 * IP thật của khách. Dùng `req.ip` (trust proxy chỉ tin mạng nội bộ): đi từ phải sang trong X-Forwarded-For, dừng ở
 * chặng đầu tiên không nội bộ = IP nginx ghi. Không tự lấy mục cuối của header: gọi thẳng vào backend (không qua nginx)
 * thì mục cuối đó do người gọi tự viết.
 */
export const ipKhach = (req: Request): string => (req.ip || 'unknown').replace(/^::ffff:/, '');

const laNoiBo = (ip: string) =>
  ip === '::1' || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) || /^f[cd][0-9a-f]{2}:/i.test(ip);

const NHO = Symbol('gioiHanChung.taiKhoan');

/** id tài khoản nếu token hợp lệ (chữ ký + hạn); null nếu khách / token rác. Nhớ theo request. */
export function taiKhoanTuToken(req: Request): number | null {
  const r = req as Request & { [NHO]?: number | null };
  if (r[NHO] !== undefined) return r[NHO]!;
  let id: number | null = null;
  try {
    const token = extractToken(req);
    if (token) {
      const d = jwt.verify(token, config.jwtSecret) as { userId?: unknown };
      if (Number.isSafeInteger(d.userId) && (d.userId as number) > 0) id = d.userId as number;
    }
  } catch { /* token giả / hết hạn ⇒ tính như khách */ }
  id ??= nguoiCuaVe(req.query?.ve);
  r[NHO] = id;
  return id;
}

export const khoaThung = (req: Request): string => {
  const id = taiKhoanTuToken(req);
  return id ? `u:${id}` : `ip:${ipKhach(req)}`;
};

function traLoi429(req: Request, res: Response, _next: NextFunction): void {
  const het = (req as Request & { rateLimit?: { resetTime?: Date } }).rateLimit?.resetTime?.getTime();
  const giay = Math.max(1, Math.ceil(((het ?? Date.now() + 60_000) - Date.now()) / 1000));
  res.setHeader('Retry-After', String(giay));
  res.status(429).json({
    success: false,
    message: `Bạn thao tác hơi nhanh, thử lại sau ${giay} giây. / You're going a little fast — try again in ${giay} seconds.`,
    code: 'RATE_LIMIT_EXCEEDED',
    retryAfter: giay,
  });
}

export interface TuyChonGioiHan {
  windowMs: number;
  /** Mỗi tài khoản, và mỗi IP khách. */
  max: number;
  /** Trần gộp của một IP (mạng dùng chung). */
  maxIp: number;
  taoKho?: (tienTo: string) => Store;
  skip?: (req: Request) => boolean;
}

/** [trần IP, thùng tài khoản/khách] — gắn theo đúng thứ tự. */
export function taoGioiHanChung(o: TuyChonGioiHan): RequestHandler[] {
  const chung = { windowMs: o.windowMs, legacyHeaders: false, skip: o.skip, handler: traLoi429 } as const;
  return [
    rateLimit({
      ...chung,
      max: o.maxIp,
      standardHeaders: false,
      store: o.taoKho?.('rl:ip:'),
      keyGenerator: ipKhach,
    }),
    rateLimit({
      ...chung,
      // Máy chủ Next gọi thẳng backend trong mạng Docker (dựng trang cho MỌI khách) ⇒ một IP nội bộ, không phải một người.
      max: (req: Request) => (!taiKhoanTuToken(req) && laNoiBo(ipKhach(req)) ? o.maxIp : o.max),
      standardHeaders: true,
      store: o.taoKho?.('rl:general:'),
      keyGenerator: khoaThung,
    }),
  ];
}
