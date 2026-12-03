/**
 * /api/v1/bang-hoc — Bảng học (03/12/2026): lộ trình theo nhánh + tiến độ + hôm nay học gì,
 * sổ tay 3 dòng + 3 câu tự kiểm của từng bài.
 * Khung: src/config/bangHoc.ts · tính toán: src/services/bangHoc/{bangHoc,soTay}.service.ts
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { BadRequestError } from '../middleware/errorHandler.js';
import { tongQuan } from '../services/bangHoc/bangHoc.service.js';
import * as soTay from '../services/bangHoc/soTay.service.js';

const router = Router();
// Trang học riêng của chủ web (user dặn 03/12): chỉ ADMIN.
router.use(authenticate, requireAdmin('ROLE_ADMIN'));

type H = (req: Request) => Promise<unknown>;
const h = (fn: H) => (req: Request, res: Response, next: NextFunction) => {
  fn(req).then((data) => res.json({ success: true, data })).catch(next);
};
const idBai = (req: Request) => {
  const n = Number(req.params.lessonId);
  if (!Number.isInteger(n) || n <= 0) throw new BadRequestError('"lessonId" không hợp lệ');
  return n;
};
function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const r = schema.safeParse(body ?? {});
  if (!r.success) throw new BadRequestError(r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
  return r.data;
}

router.get('/', h((req) => tongQuan(req.userId!)));

router.get('/so-tay', h((req) => soTay.soTayCuaToi(req.userId!, Math.max(1, Math.min(500, Number(req.query.trang) || 1)))));

router.get('/bai/:lessonId', h((req) => soTay.layBai(req.userId!, idBai(req))));

const soTaySchema = z.object({
  hieuGi: z.string().max(4000).optional(),
  maChot: z.string().max(4000).optional(),
  loiGap: z.string().max(4000).optional(),
});
router.put('/bai/:lessonId/so-tay', h((req) => soTay.luuSoTay(req.userId!, idBai(req), parse(soTaySchema, req.body))));

router.post('/bai/:lessonId/tu-kiem/tao', h((req) => soTay.taoCauHoi(req.userId!, idBai(req))));

const chamSchema = z.object({ traLoi: z.array(z.string().max(3000)).length(3) });
router.post('/bai/:lessonId/tu-kiem/cham', h((req) => soTay.cham(req.userId!, idBai(req), parse(chamSchema, req.body).traLoi)));

export default router;
