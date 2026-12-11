/**
 * Webhook Messenger của fanpage "Cuong Hoang Tech" (11/12/2026) — docs/fb-messenger-bot.md.
 *
 *   GET  /api/v1/fb/webhook   — Meta xác minh URL: hub.mode=subscribe + hub.verify_token khớp FB_VERIFY_TOKEN ⇒ trả
 *                               hub.challenge; sai ⇒ 403; chưa cấu hình ⇒ 503. (Không tham số ⇒ 403: smoke-test deploy.)
 *   POST /api/v1/fb/webhook   — kiểm X-Hub-Signature-256 trên THÂN GỐC (index.ts gắn `express.raw` cho đường này TRƯỚC
 *                               express.json), trả 200 NGAY, xử lý bất đồng bộ.
 *
 * `FB_BOT_ENABLED` tắt (mặc định) ⇒ vẫn xác minh + vẫn 200 (Meta không gỡ webhook vì lỗi liên tục), nhưng không trả lời ai.
 */
import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { logger } from '../utils/logger.js';
import { docCauHinh, duDeTraLoi } from '../services/fbBot/cauHinh.js';
import { kiemChuKy } from '../services/fbBot/thuan.js';
import { taoGuiTinGraph } from '../services/fbBot/graph.js';
import { khoPrisma } from '../services/fbBot/kho.js';
import { hoiAiThat } from '../services/fbBot/traLoiAi.js';
import { xuLyWebhook } from '../services/fbBot/xuLy.js';
import { kienThucDayDu } from '../services/kienThucCuongThai/index.js';

export type XuLyThan = (body: unknown) => Promise<void>;

/** Bộ xử lý thật — dựng phụ thuộc theo env của LÚC NÀY. */
const xuLyThat: XuLyThan = (body) => {
  const cauHinh = docCauHinh();
  return xuLyWebhook(body, {
    cauHinh,
    kho: khoPrisma,
    gui: taoGuiTinGraph({ token: cauHinh.pageToken ?? '' }),
    hoiAi: hoiAiThat,
    kienThuc: () => kienThucDayDu(),
    now: Date.now,
  });
};

function bangNhau(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function taoRouterFb(o: { xuLy?: XuLyThan } = {}): Router {
  const xuLy = o.xuLy ?? xuLyThat;
  const router = Router();

  router.get('/webhook', (req: Request, res: Response) => {
    const c = docCauHinh();
    if (!c.verifyToken) return res.status(503).json({ success: false, message: 'FB webhook chưa cấu hình' });
    const mode = String(req.query['hub.mode'] ?? '');
    const token = String(req.query['hub.verify_token'] ?? '');
    const challenge = String(req.query['hub.challenge'] ?? '');
    if (mode === 'subscribe' && token && bangNhau(token, c.verifyToken) && challenge && challenge.length <= 200) {
      return res.status(200).type('text/plain').send(challenge);
    }
    return res.sendStatus(403);
  });

  router.post('/webhook', (req: Request, res: Response): void => {
    const c = docCauHinh();
    if (!c.appSecret) { res.status(503).json({ success: false, message: 'FB webhook chưa cấu hình' }); return; }
    const raw: unknown = req.body;
    if (!Buffer.isBuffer(raw)) { res.sendStatus(400); return; }
    if (!kiemChuKy(raw, req.header('x-hub-signature-256'), c.appSecret)) {
      logger.warn('fb-bot: chữ ký webhook sai — bỏ', { ip: req.ip });
      res.sendStatus(403);
      return;
    }
    res.sendStatus(200);
    if (!duDeTraLoi(c)) return;
    let body: unknown;
    try { body = JSON.parse(raw.toString('utf8')); } catch { return; }
    setImmediate(() => {
      xuLy(body).catch((e) => logger.error('fb-bot: xử lý webhook hỏng', { err: (e as Error)?.message?.slice(0, 200) }));
    });
  });

  return router;
}

export default taoRouterFb();
