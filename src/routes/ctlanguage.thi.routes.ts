/**
 * CT Language — THI THỬ CHUẨN (Đợt B, 14/11/2026). Mounted at /api/v1/ctlanguage/thi (index.ts gắn TRƯỚC
 * `/api/v1/ctlanguage` — router kia có `router.use(authenticate)` + `/:nn` sẽ nuốt đường này).
 *
 * Khách xem + làm được (chấm trên máy); đăng nhập mới lưu lượt, lên bảng Vinh danh tuần.
 *   GET  /danh-muc?nn=zh          — kỳ thi → cấp → đề (+ điểm cao nhất, lượt free) · khách được
 *   GET  /de/:id                  — đề đầy đủ (free: không có giải thích chi tiết) · khách được
 *   GET  /vinh-danh?nn=zh&cap=HSK1 — bảng 7 ngày · khách được
 *   POST /de/:id/bat-dau          — mở một lượt (free: 1 đề/cấp/tuần ⇒ 403 CTL_THI_HET_LUOT)
 *   POST /luot/:id/nop            — {traLoi} ⇒ máy chủ chấm lại ⇒ phiếu điểm + hạng tuần
 *   GET  /lich-su?nn=zh           — các lượt đã nộp (biểu đồ tiến bộ)
 * THI NÓI với giám khảo AI (15/11/2026 — `services/ctlanguage/thiNoi.ts`; lượt lời đi qua /ctlanguage/ai/goi/luong):
 *   GET  /noi/danh-muc?nn=en      — đề nói (IELTS Speaking Part 1–2–3 · HSKK) · khách được
 *                                  (nn=ja: JPD113-NOI / JPD123-NOI — đề nói có tranh, bước có `anh` = slug ảnh R2 hoc/hinh/<slug>.webp)
 *   GET  /noi/de/:id              — kịch bản giám khảo (các bước, thẻ đề, thời gian) · khách được
 *   POST /noi/de/:id/bat-dau      — mở lượt (free: 1 đề nói/cấp/tuần ⇒ 403 CTL_THI_HET_LUOT)
 *   POST /noi/luot/:id/cham       — {banGhi:[{buoc,text,giay}]} ⇒ {ketQua} (HSKK · JPD) hoặc {viecId} (IELTS, chấm nền)
 *   GET  /noi/cau?cap=JPD113-NOI&loai=khongTranh|tranh|docTo — câu được chấm của mọi đề JPD trong cấp (gộp trùng) — 02/12/2026
 *   POST /noi/cau/cham            — {deId, buoc, traLoi, giay} ⇒ {diem, toiDa, nhanXet, mau, dapAn, loi[]} (luyện TỪNG câu, không lưu lượt)
 *   GET  /noi/cham/:viecId        — hỏi lại việc chấm IELTS ⇒ {xong, ketQua}
 * KHO ĐỀ IELTS NÓI + VIẾT (29/11/2026 — `services/ctlanguage/khoIelts.ts`, nội dung tĩnh, khách được):
 *   GET  /kho-ielts/noi?nhom=nguoi  — thẻ Part 2 gom theo nhóm (+ `deNoiId` để thi với giám khảo AI qua /noi/de/:id)
 *   GET  /kho-ielts/noi/:id         — thẻ đầy đủ: Part 1–2–3, bài mẫu band 7 & 8, so sánh 7↔8, từ nâng band, lỗi người Việt
 *   GET  /kho-ielts/viet?task=1     — đề Task 1 / Task 2 gom theo dạng
 *   GET  /kho-ielts/viet/:id        — đề đầy đủ: hình (số liệu để vẽ SVG), dàn ý, từ vựng, bài mẫu band 7 & 8 + nhận xét 4 tiêu chí
 * Dịch vụ: `src/services/ctlanguage/thi.ts` · luật thuần + khuôn đề: `thiThuan.ts` · đề: `content/ctlanguage/de-thi/`.
 */
import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import type { ApiResponse } from '../types/index.js';
import { batDau, danhMuc, deCho, lichSu, nop, vinhDanh } from '../services/ctlanguage/thi.js';
import { batDauNoi, chamCauNoi, chamThiNoi, danhMucNoi, danhSachCauNoi, deNoiCho, ketQuaChamThiNoi } from '../services/ctlanguage/thiNoi.js';
import { danhMucKhoNoi, danhMucKhoViet, deVietCho, theNoiCho } from '../services/ctlanguage/khoIelts.js';

const router = Router();

/** Đề nặng (tới ~90 KB) + tuyến công khai ⇒ chặn cào: 120 lượt/phút/IP (bộ nhớ tiến trình là đủ). */
router.use(rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Bạn thao tác hơi nhanh, chờ một chút nhé.', code: 'RATE_LIMIT_EXCEEDED' } }));

router.get('/danh-muc', optionalAuth, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await danhMuc(req.query.nn, req.userId ?? null) }); } catch (e) { next(e); }
});

router.get('/de/:id', optionalAuth, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await deCho(req.params.id, req.userId ?? null) }); } catch (e) { next(e); }
});

router.get('/vinh-danh', optionalAuth, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await vinhDanh(req.query.nn, req.query.cap, req.userId ?? null) }); } catch (e) { next(e); }
});

router.post('/de/:id/bat-dau', authenticate, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await batDau(req.userId!, req.params.id) }); } catch (e) { next(e); }
});

router.post('/luot/:id/nop', authenticate, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await nop(req.userId!, req.params.id, req.body ?? {}) }); } catch (e) { next(e); }
});

router.get('/lich-su', authenticate, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await lichSu(req.userId!, req.query.nn) }); } catch (e) { next(e); }
});

// ─── Kho đề IELTS Nói + Viết (tĩnh, công khai) ───
const tinh = (res: Response, data: unknown) => res.set('Cache-Control', 'public, max-age=300').json({ success: true, data });
router.get('/kho-ielts/noi', (req: Request, res: Response<ApiResponse>, next) => { try { tinh(res, danhMucKhoNoi(req.query.nhom)); } catch (e) { next(e); } });
router.get('/kho-ielts/noi/:id', (req: Request, res: Response<ApiResponse>, next) => { try { tinh(res, theNoiCho(req.params.id)); } catch (e) { next(e); } });
router.get('/kho-ielts/viet', (req: Request, res: Response<ApiResponse>, next) => { try { tinh(res, danhMucKhoViet(req.query.task)); } catch (e) { next(e); } });
router.get('/kho-ielts/viet/:id', (req: Request, res: Response<ApiResponse>, next) => { try { tinh(res, deVietCho(req.params.id)); } catch (e) { next(e); } });

// ─── Thi nói với giám khảo AI ───
router.get('/noi/danh-muc', optionalAuth, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await danhMucNoi(req.query.nn, req.userId ?? null) }); } catch (e) { next(e); }
});

router.get('/noi/de/:id', (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: deNoiCho(req.params.id) }); } catch (e) { next(e); }
});

router.post('/noi/de/:id/bat-dau', authenticate, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await batDauNoi(req.userId!, req.params.id) }); } catch (e) { next(e); }
});

/** Chấm tốn một lời gọi model ⇒ 6 lượt / 10 phút / người. */
const gioiHanCham = rateLimit({ windowMs: 10 * 60_000, max: 6, standardHeaders: true, legacyHeaders: false, keyGenerator: (req: Request) => `u${req.userId ?? req.ip}`,
  message: { success: false, message: 'Bạn chấm hơi dày, chờ vài phút nhé.', code: 'RATE_LIMIT_EXCEEDED' } });

router.post('/noi/luot/:id/cham', authenticate, gioiHanCham, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await chamThiNoi(req.userId!, req.params.id, req.body ?? {}) }); } catch (e) { next(e); }
});

router.get('/noi/cau', (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: danhSachCauNoi(req.query.cap, req.query.loai) }); } catch (e) { next(e); }
});

/** Luyện từng câu: một lời gọi model / câu ⇒ 20 câu / 10 phút / người. */
const gioiHanCau = rateLimit({ windowMs: 10 * 60_000, max: 20, standardHeaders: true, legacyHeaders: false, keyGenerator: (req: Request) => `c${req.userId ?? req.ip}`,
  message: { success: false, message: 'Bạn luyện hơi dày, nghỉ vài phút rồi tiếp nhé.', code: 'RATE_LIMIT_EXCEEDED' } });

router.post('/noi/cau/cham', authenticate, gioiHanCau, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await chamCauNoi(req.userId!, req.body ?? {}) }); } catch (e) { next(e); }
});

router.get('/noi/cham/:viecId', authenticate, async (req: Request, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await ketQuaChamThiNoi(req.userId!, String(req.params.viecId)) }); } catch (e) { next(e); }
});

export default router;
