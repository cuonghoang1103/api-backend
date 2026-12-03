/**
 * /api/v1/bang-hoc — Bảng học (03/12/2026): lộ trình theo nhánh + tiến độ + hôm nay học gì.
 * Khung: src/config/bangHoc.ts · tính toán: src/services/bangHoc/bangHoc.service.ts
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import { tongQuan } from '../services/bangHoc/bangHoc.service.js';

const router = Router();
router.use(authenticate);

router.get('/', (req: Request, res: Response, next: NextFunction) => {
  tongQuan(req.userId!).then((data) => res.json({ success: true, data })).catch(next);
});

export default router;
