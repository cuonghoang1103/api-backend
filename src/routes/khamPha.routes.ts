/**
 * KHÁM PHÁ CÙNG CUONGMINI — video khám phá 10–15 phút (30/11/2026). Mounted at /api/v1/kham-pha.
 *
 * Dữ liệu tĩnh trong repo (`content/kham-pha/`), MỌI tuyến công khai (khách xem được), không ghi gì, có cache:
 *   GET /        — danh mục + tóm tắt mọi video (lưới, tìm kiếm, chip lọc làm ở client — vài chục mục). Smoke-test gọi.
 *   GET /:slug   — một video đầy đủ (chương, khoá liên quan, câu hỏi gợi ý) + danh sách đề xuất. Không có ⇒ 404.
 * Lịch sử xem / đã thích / xem sau nằm ở localStorage của người xem — máy chủ không lưu gì.
 */
import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import type { ApiResponse } from '../types/index.js';
import { chiTietKhamPha, danhSachKhamPha } from '../services/khamPha/khamPha.js';

const router = Router();

router.use(rateLimit({ windowMs: 60_000, max: 240, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Bạn tải hơi nhanh, chờ một chút nhé.', code: 'RATE_LIMIT_EXCEEDED' } }));

const CACHE = 'public, max-age=300';

router.get('/', async (_req: Request, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', CACHE).json({ success: true, data: await danhSachKhamPha() }); } catch (e) { next(e); }
});

router.get('/:slug', async (req: Request, res: Response<ApiResponse>, next) => {
  try {
    const slug = String(req.params.slug ?? '').toLowerCase();
    const ct = /^[a-z0-9-]{1,120}$/.test(slug) ? await chiTietKhamPha(slug) : null;
    if (!ct) {
      res.status(404).json({ success: false, message: 'Không tìm thấy video khám phá này.', code: 'KHAM_PHA_NOT_FOUND' });
      return;
    }
    res.set('Cache-Control', CACHE).json({ success: true, data: ct });
  } catch (e) { next(e); }
});

export default router;
