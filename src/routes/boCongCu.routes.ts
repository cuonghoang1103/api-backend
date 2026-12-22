/**
 * 🧰 Bộ công cụ (23/12/2026). Mounted at /api/v1/bo-cong-cu (index.ts). Công khai, chỉ đọc, có cache:
 *   GET /             — mọi công cụ + xếp theo nghề (trang /bo-cong-cu; smoke-test deploy gọi)
 *   GET /khoa/:slug   — công cụ của một khoá; khoá không cần cài gì ⇒ 404
 */
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '../types/index.js';
import { boCongCuCuaKhoa, tongBoCongCu } from '../services/boCongCu/boCongCu.js';

const router = Router();
const tra = (f: (req: Request) => Promise<unknown>) => async (req: Request, res: Response<ApiResponse>, next: (e?: unknown) => void) => {
  try { const data = await f(req); res.set('Cache-Control', 'public, max-age=600').json({ success: true, data }); } catch (e) { next(e); }
};
router.get('/', tra(() => tongBoCongCu()));
router.get('/khoa/:slug', tra((req) => boCongCuCuaKhoa(String(req.params.slug))));

export default router;
