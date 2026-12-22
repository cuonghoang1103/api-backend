/**
 * /api/v1/khong-gian (22/12/2026) — Không gian học và thư giãn.
 *   - Cài đặt + phiên tập trung: MỌI tài khoản (tiếng nền và đồng hồ có ở mục học bài, không theo quyền trang nhạc).
 *   - /podcast: người vào được trang nhạc.
 */
import { Router, type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { quyenNhac } from '../services/musicAccess.service.js';
import * as kg from '../services/khongGian/khongGian.service.js';
import { taoNhanTieng } from '../services/khongGian/nhanTieng.js';

const router = Router();
const chay = (f: (req: Request, uid: number) => Promise<unknown>) => async (req: Request, res: Response, next: NextFunction) => {
  try { res.set('Cache-Control', 'private, no-store').json({ success: true, data: (await f(req, req.userId as number)) ?? null }); } catch (e) { next(e); }
};
const theoNguoi = (max: number, phut: number) => rateLimit({ windowMs: phut * 60_000, max, standardHeaders: true, legacyHeaders: false, keyGenerator: (req) => `kg:${(req as Request).userId}`, message: { success: false, code: 'KG_NHANH_QUA', message: 'Bạn thao tác hơi nhanh, đợi một phút rồi thử lại nhé.' } });

router.use(authenticate);

router.get('/', chay((req, uid) => {
  // Đầu ngày theo giờ của người dùng; không gửi hoặc gửi lạ ⇒ 24 giờ qua.
  const tu = new Date(String(req.query.tu ?? '')), qua = Date.now() - tu.getTime();
  return kg.layKhongGian(uid, qua >= 0 && qua < 36 * 3_600_000 ? tu : new Date(Date.now() - 86_400_000));
}));
router.put('/', chay((req, uid) => kg.luuKhongGian(uid, req.body?.duLieu)));
router.post('/phien', chay((req, uid) => kg.ghiPhien(uid, req.body)));

/** Cùng hàm quyền với trang nhạc: mọi người / Pro / chỉ chủ trang. */
router.use('/podcast', async (req, _res, next) => {
  try {
    if (!(await quyenNhac(req.userId, req.user?.roleVersion ?? 0)).duoc) throw new AppError('Mục này nằm trong trang nhạc, tài khoản của bạn chưa vào được', 403, 'KHONG_QUYEN_NHAC');
    next();
  } catch (e) { next(e); }
});
const nhanTieng = taoNhanTieng({ tranByte: kg.HAN.tiengMotTap, kiemTruoc: async (req, byte) => { await kg.conChoTieng(req.userId as number, Number(req.params.id), byte); } });

router.get('/podcast', chay((_req, uid) => kg.lietKePodcast(uid)));
router.post('/podcast/tap', chay((req, uid) => kg.taoTap(uid, req.body)));
router.get('/podcast/tap/:id', chay((req, uid) => kg.docTapDu(uid, Number(req.params.id))));
router.put('/podcast/tap/:id', chay((req, uid) => kg.suaTap(uid, Number(req.params.id), req.body)));
router.delete('/podcast/tap/:id', chay((req, uid) => kg.xoaTap(uid, Number(req.params.id))));
router.post('/podcast/tap/:id/tieng', theoNguoi(30, 10), nhanTieng((req, tep) => {
  if (!tep) throw new AppError('Chưa có tệp tiếng', 400, 'KG_TIENG_THIEU');
  return kg.ganTieng(req.userId as number, Number(req.params.id), tep, req.body ?? {});
}));
router.post('/podcast/kenh', theoNguoi(20, 1), chay((req, uid) => kg.themKenh(uid, req.body?.url)));
router.get('/podcast/kenh/:id', theoNguoi(60, 1), chay((req, uid) => kg.tapCuaKenh(uid, Number(req.params.id))));
router.delete('/podcast/kenh/:id', chay((req, uid) => kg.xoaKenh(uid, Number(req.params.id))));

export default router;
