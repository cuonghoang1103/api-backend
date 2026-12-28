/**
 * ⌨️ TỪ ĐIỂN LỆNH (30/11/2026). Mounted at /api/v1/tu-dien-lenh (index.ts). Dữ liệu tĩnh trong repo
 * (`content/tu-dien-lenh/`), MỌI tuyến công khai, chỉ đọc, có cache:
 *   GET /               — tổng quan: số lệnh, nhóm, lệnh của ngày (smoke-test deploy gọi)
 *   GET /chi-muc        — chỉ mục gọn mọi lệnh (trang /tu-dien-lenh tìm ngay ở trình duyệt)
 *   GET /tim?q=&nhom=&hdh=&muc=  — tìm có xếp hạng (cho app/desktop), tối đa 60 kết quả
 *   GET /nhom/:id       — lệnh của một nhóm
 *   GET /lenh/:slug     — chi tiết một lệnh + lệnh liên quan + bài học trên web nhắc tới nó
 *   GET /bai/:khoa/:bai — các lệnh một bài học gõ tới (ô "Lệnh trong bài này" của trang học)
 *   GET /slugs          — mọi slug (sitemap)
 * Dịch vụ: `services/tuDienLenh/tuDienLenh.ts`.
 */
import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import type { ApiResponse } from '../types/index.js';
import {
  chiMucTuDien, chiTietLenh, dsSlugTuDien, lenhCuaBai, nhomTuDien, timTuDien, tongQuanTuDien,
} from '../services/tuDienLenh/tuDienLenh.js';

const router = Router();

router.use(rateLimit({ windowMs: 60_000, max: 240, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Bạn tra hơi nhanh, chờ một chút nhé.', code: 'RATE_LIMIT_EXCEEDED' } }));

const CACHE = 'public, max-age=900';
const tra = (f: (req: Request) => unknown) => (req: Request, res: Response<ApiResponse>, next: (e?: unknown) => void) => {
  try { res.set('Cache-Control', CACHE).json({ success: true, data: f(req) }); } catch (e) { next(e); }
};

router.get('/', tra(() => tongQuanTuDien()));
router.get('/chi-muc', tra(() => chiMucTuDien()));
router.get('/tim', tra((req) => timTuDien(req.query.q, req.query)));
router.get('/slugs', tra(() => dsSlugTuDien()));
router.get('/nhom/:id', tra((req) => nhomTuDien(req.params.id)));
router.get('/lenh/:slug', tra((req) => chiTietLenh(req.params.slug)));
router.get('/bai/:khoa/:bai', tra((req) => lenhCuaBai(req.params.khoa, req.params.bai)));

export default router;
