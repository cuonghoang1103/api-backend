/**
 * /api/v1/forum — diễn đàn "Tìm nhóm đồ án" (31/12/2026). Xem: ai cũng được (GET). Viết: phải đăng nhập + email đã xác thực (chốt trong service).
 * Báo xấu và ẩn/hiện của admin nằm ở /admin/* bên dưới.
 */
import { Router, type NextFunction, type Request, type RequestHandler, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { schemaBai, schemaBaoXau, schemaDon, schemaTraLoi, VI_TRI } from '../services/forum/forum.luat.js';
import * as f from '../services/forum/forum.service.js';

const router = Router();
// Lưới thô theo IP; cả lớp có thể chung một mạng nên để rộng, trần chặt theo NGƯỜI nằm trong service.
const luoiViet = rateLimit({ windowMs: 10 * 60_000, limit: 120, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Thao tác hơi nhanh, đợi một chút nhé.', code: 'FORUM_LIMIT' } });
const luoiDoc = rateLimit({ windowMs: 60_000, limit: 240, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Tải hơi nhanh, đợi một chút nhé.', code: 'FORUM_LIMIT' } });

const so = (v: unknown): number => { const n = Number(v); if (!Number.isInteger(n) || n <= 0 || n > 2_147_483_647) throw new AppError('Mã không hợp lệ', 400, 'INVALID_ID'); return n; };
const doc = <T extends z.ZodTypeAny>(k: T, v: unknown): z.output<T> => {
  const r = k.safeParse(v); if (r.success) return r.data as z.output<T>;
  const l = r.error.issues[0]; throw new AppError(`Phần "${l?.path.join('.') || 'nội dung'}" chưa đúng`, 400, 'VALIDATION');
};
const chay = (ham: (req: Request, res: Response) => Promise<unknown>, ma = 200): RequestHandler => (req: Request, res: Response, next: NextFunction) => { ham(req, res).then((data) => res.status(ma).json({ success: true, data })).catch(next); };
const ai = (req: Request): f.NguoiXem => ({ id: req.userId ?? null, admin: (req.user?.roles ?? []).some((r: string) => r.replace('ROLE_', '') === 'ADMIN') });
const viet: RequestHandler[] = [luoiViet, authenticate as RequestHandler];
const baiSua = z.object({ roles: z.array(z.object({ id: z.number().int().positive().nullish() }).passthrough()).max(6) }).passthrough();

router.use('/admin', authenticate, requireAdmin('ROLE_ADMIN'));
router.get('/admin/reports', chay((req) => f.dsBaoXau(req.query.done === '1')));
router.post('/admin/reports/:id/resolve', chay((req) => f.xongBaoXau(so(req.params.id), req.userId!)));
router.post('/admin/:loai(topic|reply)/:id/hide', chay((req) => { const d = doc(z.object({ hide: z.boolean(), reason: z.string().max(200).nullish() }), req.body); return f.anHien(req.params.loai as 'topic' | 'reply', so(req.params.id), d.hide, d.reason?.trim() || null); }));

router.get('/topics', luoiDoc, optionalAuth, chay((req) => f.danhSach(doc(z.object({
  can: z.enum(VI_TRI).optional(), mon: z.string().trim().max(20).optional(), tim: z.string().trim().max(80).optional(), cua: z.enum(['toi', 'luu']).optional(), trang: z.coerce.number().int().min(1).max(500).default(1),
}), req.query), ai(req))));
router.get('/topics/:id', luoiDoc, optionalAuth, chay((req) => f.chiTiet(so(req.params.id), ai(req))));
router.post('/topics', viet, chay((req) => f.taoBai(req.userId!, doc(schemaBai, req.body)), 201));
router.put('/topics/:id', viet, chay((req) => f.suaBai(so(req.params.id), req.userId!, doc(schemaBai, req.body), doc(baiSua, req.body).roles.map((r) => r.id ?? null))));
router.post('/topics/:id/status', viet, chay((req) => f.dongMo(so(req.params.id), ai(req), doc(z.object({ open: z.boolean() }), req.body).open)));
router.delete('/topics/:id', viet, chay((req) => f.xoaBai(so(req.params.id), req.userId!)));
router.post('/topics/:id/replies', viet, chay((req) => f.traLoi(so(req.params.id), req.userId!, doc(schemaTraLoi, req.body).body), 201));
router.delete('/replies/:id', viet, chay((req) => f.xoaTraLoi(so(req.params.id), req.userId!)));
router.post('/topics/:id/thank', viet, chay((req) => f.camOn(so(req.params.id), req.userId!, req.body?.replyId ? so(req.body.replyId) : null)));
router.post('/topics/:id/mark', viet, chay((req) => f.danhDau(so(req.params.id), req.userId!, doc(z.object({ follow: z.boolean().optional(), saved: z.boolean().optional() }), req.body))));
router.post('/topics/:id/apply', viet, chay((req) => f.ungTuyen(so(req.params.id), req.userId!, doc(schemaDon, req.body)), 201));
router.delete('/topics/:id/apply', viet, chay((req) => f.rutDon(so(req.params.id), req.userId!)));
router.post('/applications/:id/decide', viet, chay((req) => f.traLoiDon(so(req.params.id), req.userId!, doc(z.object({ accept: z.boolean() }), req.body).accept)));
router.post('/topics/:id/report', viet, chay((req) => f.baoXau(so(req.params.id), req.userId!, doc(schemaBaoXau, req.body)), 201));

export default router;
