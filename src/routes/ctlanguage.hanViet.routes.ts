/**
 * CT Language — ⭐ CẦU HÁN VIỆT "một chữ, ba ngôn ngữ" (29/11/2026). Mounted at /api/v1/ctlanguage/han-viet (index.ts gắn
 * TRƯỚC `/api/v1/ctlanguage` — router kia `router.use(authenticate)` + `/:nn` sẽ nuốt đường này).
 *
 * Dữ liệu tĩnh trong repo, MỌI tuyến công khai (khách xem được), không ghi gì, có cache:
 *   GET /            — không tham số: trang mở đầu (số liệu, bạn giả, từ mẫu) — smoke-test deploy gọi
 *   GET /?tim=…      — tra theo chữ (経/经/經), âm Hán Việt ("kinh tế"/"kinh te"), kana (けいざい), pinyin ("jingji")
 *   GET /:chu        — thẻ một chữ (hoặc một từ ≤ 8 chữ): nhóm chữ JA/ZH/phồn + âm HV + từ ghép chung chứa nó
 * Hợp đồng cho iOS: docs/ctl-parity.md › "Cầu Hán Việt". Dịch vụ: `services/ctlanguage/hanViet.ts` (+ `hanVietThuan.ts`).
 */
import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import type { ApiResponse } from '../types/index.js';
import { theChuHanViet, timHanViet } from '../services/ctlanguage/hanViet.js';

const router = Router();

router.use(rateLimit({ windowMs: 60_000, max: 180, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Bạn tra hơi nhanh, chờ một chút nhé.', code: 'RATE_LIMIT_EXCEEDED' } }));

const CACHE = 'public, max-age=3600';

router.get('/', (req: Request, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', CACHE).json({ success: true, data: timHanViet(req.query.tim) }); } catch (e) { next(e); }
});

router.get('/:chu', (req: Request, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', CACHE).json({ success: true, data: theChuHanViet(req.params.chu) }); } catch (e) { next(e); }
});

export default router;
