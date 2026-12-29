/**
 * CT Language — ✍️ LUYỆN VIẾT CHỮ HÁN TIẾNG TRUNG THEO NÉT (29/11/2026). Mounted at /api/v1/ctlanguage/zh-net
 * (index.ts gắn TRƯỚC `/api/v1/ctlanguage` — router kia `router.use(authenticate)` + `/:nn` sẽ nuốt đường này).
 *
 * Dữ liệu tĩnh trong repo, MỌI tuyến công khai (khách luyện được), không ghi gì, có cache:
 *   GET /              — các cấp HSK 1–6 và bốn phần của nhóm 7–9 (`7-9-1` … `7-9-4`) + số chữ + hệ toạ độ + ghi công (smoke-test deploy gọi)
 *   GET /cap/:cap      — danh sách chữ của cấp: { c, soNet, py[], hv[], nghia, en }
 *   GET /cap/:cap/net  — nguyên gói nét của cấp (0,6–0,9 MB, nén gzip 260–370 KB) cho app tải một lần, luyện ngoại tuyến
 *   GET /chu/:chu      — nét MỘT chữ, đúng `CharacterJson` của hanzi-writer (+ `cap`) — trả THẲNG, không bọc success/data
 * Hợp đồng iOS: docs/ctl-parity.md › "Luyện viết chữ Hán tiếng Trung". Dịch vụ: `services/ctlanguage/zhNet.ts`.
 */
import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import type { ApiResponse } from '../types/index.js';
import { danhSachCapZh, goiNetCapZh, netChuZh, tongQuanZhNet } from '../services/ctlanguage/zhNet.js';

const router = Router();

// Luyện viết lật chữ nhanh (mỗi chữ một lần gọi /chu) ⇒ trần rộng hơn Cầu Hán Việt.
router.use(rateLimit({ windowMs: 60_000, max: 300, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Bạn chuyển chữ hơi nhanh, chờ một chút nhé.', code: 'RATE_LIMIT_EXCEEDED' } }));

const CACHE_DS = 'public, max-age=3600';
// Nét chỉ đổi khi deploy dữ liệu mới; tên tệp không băm ⇒ một ngày, không `immutable`.
const CACHE_NET = 'public, max-age=86400';

router.get('/', (_req: Request, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', CACHE_DS).json({ success: true, data: tongQuanZhNet() }); } catch (e) { next(e); }
});

router.get('/cap/:cap', (req: Request, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', CACHE_DS).json({ success: true, data: danhSachCapZh(req.params.cap) }); } catch (e) { next(e); }
});

router.get('/cap/:cap/net', (req: Request, res: Response, next) => {
  try {
    const tho = goiNetCapZh(req.params.cap);
    res.set('Cache-Control', CACHE_NET).type('application/json; charset=utf-8').send(tho);
  } catch (e) { next(e); }
});

router.get('/chu/:chu', (req: Request, res: Response, next) => {
  try { res.set('Cache-Control', CACHE_NET).json(netChuZh(req.params.chu)); } catch (e) { next(e); }
});

export default router;
