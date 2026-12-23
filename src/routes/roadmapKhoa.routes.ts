/**
 * GET /api/v1/courses/:slug/roadmap — mô tả mỗi bài cho sơ đồ lộ trình đầu khoá (công khai, không cần đăng nhập).
 * GET /api/v1/courses/:slug/bai/:bai/giao-trinh — trang giáo trình / xem trước của một bài (`bai` = slug hoặc id).
 * GET /api/v1/courses/roadmap/danh-sach — slug các khoá đã có mô tả biên soạn.
 * Gắn TRƯỚC courseRoutes trong src/index.ts. Dữ liệu: bảng `lesson_previews` (services/course/xemTruoc); CSDL chưa nạp
 * bảng đó thì lùi về tệp content/roadmap-khoa/<slug>.json như trước.
 */
import { Router, type Response } from 'express';
import type { ApiResponse } from '../types/index.js';
import { optionalAuthConHan } from '../middleware/auth.js';
import { keBaiChiMuc } from '../services/course/xemTruoc/chiMuc.js';
import { docGiaoTrinh, docRoadmapTuBang } from '../services/course/xemTruoc/index.js';
import { docRoadmapKhoa, dsKhoaCoRoadmap } from '../services/roadmapKhoa.js';

const router = Router();
const MAX_KHOA = 200;
const ngonNgu = (v: unknown) => (v === 'en' ? 'en' as const : 'vi' as const);

router.get('/roadmap/danh-sach', (_req, res: Response<ApiResponse>) => {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ success: true, data: dsKhoaCoRoadmap() });
});

// GET /api/v1/courses/giao-trinh/chi-muc?khoa=a,b&lang=en — số chữ khách đọc được ở từng bài, cho sitemap và mục "đọc từng bài".
router.get('/giao-trinh/chi-muc', async (req, res: Response<ApiResponse>, next) => {
  try {
    const khoa = [...new Set(String(req.query.khoa ?? '').split(',').map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,120}$/.test(s)))].slice(0, MAX_KHOA);
    const data = await keBaiChiMuc(khoa, ngonNgu(req.query.lang));
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.get('/:slug/roadmap', async (req, res: Response<ApiResponse>, next) => {
  try {
    const slug = String(req.params.slug || '');
    const data = (await docRoadmapTuBang(slug, ngonNgu(req.query.lang))) ?? docRoadmapKhoa(slug);
    res.set('Cache-Control', 'public, max-age=300');
    // Khoá chưa có gì ⇒ 200 + null (không phải lỗi: giao diện vẫn vẽ sơ đồ từ chương/bài).
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.get('/:slug/bai/:bai/giao-trinh', optionalAuthConHan, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await docGiaoTrinh(String(req.params.slug), String(req.params.bai), req.userId, ngonNgu(req.query.lang));
    res.set('Cache-Control', 'private, no-store'); // phần trả về tuỳ người gọi có quyền xem bài hay không
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

export default router;
