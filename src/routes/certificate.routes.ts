import { Router, type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { prisma } from '../config/database.js';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { ipKhach } from '../middleware/gioiHanChung.js';
import { taoChongDo } from '../services/chungNhan/chongDo.js';
import { banCongKhai, banCuaChu, boThuHoi, capNeuDu, cuaNguoi, datCv, docCuaToi, docTo, raNgoai, suaTo, thuHoi, xinCap } from '../services/chungNhan/dichVu.js';
import * as ngoai from '../services/chungNhan/ngoai.js';
import { tongQuan } from '../services/chungNhan/tongQuan.js';
import { laNN, type NN } from '../services/chungNhan/chu.js';
import { DongQua, veChiaSe, veHoaVan, veTo } from '../services/chungNhan/anh.js';
import { vePdf } from '../services/chungNhan/pdf.js';
import { saveUserCode } from './savedCodes.routes.js';
import type { ApiResponse } from '../types/index.js';

const router = Router();

// ─── GET /api/v1/certificates/my ──────────────────────
router.get('/my', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const ds = await cuaNguoi(req.userId);
    // `course` giữ cho app và trang cũ.
    res.json({ success: true, data: ds.map((c) => ({ id: c.id, trangThai: c.tt, ...raNgoai(c.to), course: c.hang.course && { id: c.hang.course.id, title: c.hang.course.title, thumbnailUrl: c.hang.course.thumbnailUrl } })) });
  } catch (error) { next(error); }
});

// Chống dò mã: chỉ đếm lượt tra KHÔNG ra tờ nào. Người tra đúng mã, hay cả lớp cùng mở một tờ, không bị chặn.
const doMa = taoChongDo();
const KHONG_CO = () => new AppError('Không có chứng nhận nào mang mã này. / No certificate has this number.', 404, 'CERT_NOT_FOUND');
function chanNeuDo(req: Request, res: Response): void {
  const giay = doMa.conChan(ipKhach(req)); if (!giay) return;
  res.setHeader('Retry-After', String(giay));
  throw new AppError('Bạn tra sai mã quá nhiều lần, thử lại sau ít phút. / Too many wrong numbers. Try again in a few minutes.', 429, 'CERT_LOOKUP_LIMITED');
}
async function traTo(req: Request, res: Response) {
  chanNeuDo(req, res);
  const c = await docTo(req.params.number);
  // Hỏi lại sau khi tra: dội hàng loạt cùng lúc thì các lượt tra đã qua cửa đầu vẫn bị chặn ở đây.
  chanNeuDo(req, res);
  if (!c) { doMa.ghiSai(ipKhach(req)); throw KHONG_CO(); }
  return c;
}
/** id trong đường dẫn: số nguyên dương vừa cột INT, không thì 400 (NaN đưa vào Prisma là 500). */
function idDuong(s: string | undefined): number {
  const n = /^\d{1,10}$/.test(s ?? '') ? Number(s) : 0;
  if (n < 1 || n > 2_147_483_647) throw new AppError('Mã số không hợp lệ. / Invalid id.', 400, 'INVALID_ID');
  return n;
}

// ─── GET /api/v1/certificates/verify/:number ──────────
// Công khai: tờ còn hiệu lực thì có tên, khoá, ngày, điểm từng phần; tờ thu hồi có lý do; tờ riêng tư chỉ nói là riêng tư.
router.get('/verify/:number', async (req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: banCongKhai(await traTo(req, res)) });
  } catch (error) { next(error); }
});

// ─── Ảnh và PDF dựng ở máy chủ ────────────────────────
// Kết quả chỉ phụ thuộc nội dung tờ ⇒ cho trình duyệt nhớ; services/chungNhan/anh.ts nhớ lại ở máy chủ và xếp hàng khi đông.
const TEP = {
  'hoa-van.webp': ['image/webp', veHoaVan], 'chia-se.png': ['image/png', veChiaSe], 'to.png': ['image/png', veTo], 'to.pdf': ['application/pdf', vePdf],
} as const;
router.get('/tep/:number/:tep', optionalAuth, async (req: Request, res: Response, next) => {
  try {
    const muc = Object.hasOwn(TEP, req.params.tep!) ? TEP[req.params.tep as keyof typeof TEP] : null; if (!muc) throw KHONG_CO();
    const c = await traTo(req, res);
    // Tờ đã thu hồi hoặc riêng tư: người lạ không tải được gì, trả y như mã không có. Chủ tờ riêng tư vẫn tải được của mình.
    const chu = req.userId === c.userId;
    if (c.tt === 'THU_HOI' || (c.tt === 'RIENG_TU' && !chu)) throw KHONG_CO();
    const nn: NN = laNN(req.query.nn) ? req.query.nn : 'vi';
    const b = await muc[1](c.to, nn);
    res.setHeader('Content-Type', muc[0]);
    res.setHeader('Cache-Control', c.tt === 'HIEU_LUC' ? 'public, max-age=600' : 'private, no-store');
    if (req.query.tai === '1') res.setHeader('Content-Disposition', `attachment; filename="CuongThai-${c.to.ma}.${req.params.tep!.split('.')[1]}"`);
    res.send(b);
  } catch (error) {
    // Trả thẳng, không qua errorHandler: đông người là chuyện thường, không phải lỗi 500 để báo Sentry, và khách cần đọc được lời nhắn.
    if (error instanceof DongQua) {
      res.setHeader('Retry-After', '10'); res.setHeader('Cache-Control', 'no-store');
      res.status(503).json({ success: false, code: 'CERT_RENDER_BUSY', message: 'Máy chủ đang dựng nhiều tờ cùng lúc, thử lại sau 10 giây. / Many certificates are being prepared. Try again in 10 seconds.' });
      return;
    }
    next(error);
  }
});

const nnCua = (req: Request): NN => { const c = req.body?.nn ?? req.cookies?.locale; return laNN(c) ? c : 'vi'; };

// ─── Trang Của tôi ────────────────────────────────────
router.get('/tong-quan', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await tongQuan(req.userId!) }); } catch (error) { next(error); }
});
// Xin cấp: máy chủ tự tính, thân request không mang được gì ngoài mã khoá. Chưa đủ ⇒ 409 kèm phần còn thiếu.
router.post('/xin-cap/:courseId(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await xinCap(req.userId!, idDuong(req.params.courseId), nnCua(req)) }); } catch (error) { next(error); }
});
router.get('/cua-toi/:number', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await banCuaChu(await docCuaToi(req.userId!, req.params.number)) }); } catch (error) { next(error); }
});
router.patch('/cua-toi/:number', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await suaTo(req.userId!, req.params.number, req.body ?? {}) }); } catch (error) { next(error); }
});
router.put('/cua-toi/:number/cv', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await datCv(req.userId!, req.params.number, req.body?.co === true, nnCua(req)) }); } catch (error) { next(error); }
});

// ─── Chứng chỉ nơi khác cấp ───────────────────────────
const nhanTep = multer({ storage: multer.memoryStorage(), limits: { fileSize: ngoai.TEP_TOI_DA, files: 1, fields: 12, fieldSize: 4096 } }).single('tep');
const mangTep = (req: Request, res: Response, next: NextFunction) => nhanTep(req, res, (e: unknown) => {
  if (!e) return next();
  const lon = e instanceof multer.MulterError && e.code === 'LIMIT_FILE_SIZE';
  next(new AppError(lon ? 'Tệp lớn hơn 10 MB. / The file is larger than 10 MB.' : 'Không đọc được tệp gửi lên. / Could not read the upload.', lon ? 413 : 400, lon ? 'EXT_CERT_TOO_BIG' : 'EXT_CERT_UPLOAD'));
});
const gioiHanTep = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false, keyGenerator: (req) => `cn-ngoai:${(req as Request).userId}`, message: { success: false, code: 'RATE_LIMIT_EXCEEDED', message: 'Bạn thao tác hơi nhanh, đợi một phút. / Too fast. Wait a minute.' } });
router.get('/ngoai', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await ngoai.danhSach(req.userId!) }); } catch (error) { next(error); }
});
router.post('/ngoai', authenticate, gioiHanTep, mangTep, async (req, res: Response<ApiResponse>, next) => {
  try { res.status(201).json({ success: true, data: await ngoai.them(req.userId!, req.body ?? {}, req.file) }); } catch (error) { next(error); }
});
router.patch('/ngoai/:id(\\d+)', authenticate, gioiHanTep, mangTep, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await ngoai.sua(req.userId!, idDuong(req.params.id), req.body ?? {}, req.file) }); } catch (error) { next(error); }
});
router.delete('/ngoai/:id(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { await ngoai.xoa(req.userId!, idDuong(req.params.id)); res.json({ success: true }); } catch (error) { next(error); }
});
router.put('/ngoai/:id(\\d+)/cv', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await ngoai.datCvNgoai(req.userId!, idDuong(req.params.id), req.body?.co === true) }); } catch (error) { next(error); }
});
router.get('/ngoai/:id(\\d+)/tep', authenticate, async (req, res: Response, next) => {
  try {
    const t = await ngoai.docTep(req.userId!, idDuong(req.params.id));
    res.setHeader('Content-Type', t.loai); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Disposition', `inline; filename="chung-chi"; filename*=UTF-8''${encodeURIComponent(t.ten).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`);
    if (t.co) res.setHeader('Content-Length', String(t.co));
    t.stream.on('error', (e) => { if (res.headersSent) res.destroy(e as Error); else next(e); }); res.on('close', () => t.stream.destroy()); t.stream.pipe(res);
  } catch (error) { next(error); }
});

// ─── Quản trị: thu hồi, kèm lý do hiện ở trang kiểm tra ──
router.post('/admin/:number/thu-hoi', authenticate, requireAdmin(), async (req, res: Response<ApiResponse>, next) => {
  try { await thuHoi(req.params.number, req.body?.lyDo, req.body?.lyDoEn); res.json({ success: true }); } catch (error) { next(error); }
});
router.delete('/admin/:number/thu-hoi', authenticate, requireAdmin(), async (req, res: Response<ApiResponse>, next) => {
  try { await boThuHoi(req.params.number); res.json({ success: true }); } catch (error) { next(error); }
});

// ─── GET /api/v1/certificates/course/:courseId ─────────
// The signed-in user's certificate for a specific course (or 404).
// Used by the learn page to show the completion banner + redeem CTA.
router.get('/course/:courseId', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const courseId = idDuong(req.params.courseId);
    // Đủ điều kiện từ trước mà chưa có tờ (lần cấp trước hỏng giữa chừng): cấp ở đây, gọi lại vẫn chỉ một tờ.
    await capNeuDu(req.userId, courseId, nnCua(req));
    const cert = await prisma.certificate.findUnique({
      where: { userId_courseId: { userId: req.userId, courseId } },
      include: { course: { select: { id: true, title: true, thumbnailUrl: true } } },
    });
    if (!cert || cert.thuHoiLuc) throw new AppError('Certificate not found for this course', 404);
    res.json({ success: true, data: cert });
  } catch (error) { next(error); }
});

// ─── POST /api/v1/certificates/:id/redeem ──────────────
// Redeem a completion certificate for a one-time 10% discount code the
// student can apply to their NEXT course purchase. Idempotent: the code
// is deterministic per certificate (CERT10-<id>), so calling twice
// returns the same code instead of minting a second one.
router.post('/:id/redeem', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const id = idDuong(req.params.id);
    const cert = await prisma.certificate.findUnique({ where: { id } });
    if (!cert) throw new AppError('Certificate not found', 404);
    if (cert.userId !== req.userId) throw new AppError('Không có quyền với chứng nhận này', 403);
    if (cert.thuHoiLuc) throw new AppError('Tờ này đã bị thu hồi', 409, 'CERT_REVOKED');

    const code = `CERT10-${cert.id}`;

    // Already redeemed? Hand back the existing code (idempotent).
    const existing = await prisma.discountCode.findUnique({ where: { code } });
    if (existing) {
      res.json({
        success: true,
        data: { code: existing.code, discountValue: Number(existing.discountValue), expiresAt: existing.expiresAt, alreadyRedeemed: true },
      });
      return;
    }

    // 90-day validity, single use, scoped to this user only.
    const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    const created = await prisma.discountCode.create({
      data: {
        code,
        userId: req.userId,
        discountType: 'PERCENT',
        discountValue: 10,
        maxUses: 1,
        usedCount: 0,
        active: true,
        expiresAt,
        description: `Ưu đãi hoàn thành khoá học (chứng nhận ${cert.certificateNumber})`,
      },
    });

    // Auto-save into the user's "My Code" wallet so they can find it later.
    await saveUserCode(req.userId, {
      label: 'Ưu đãi hoàn thành khoá học (giảm 10%)',
      code: created.code,
      codeType: 'DISCOUNT',
      note: 'Áp dụng cho khoá học tiếp theo · dùng 1 lần',
      expiresAt: created.expiresAt,
      source: 'AUTO',
    });

    res.status(201).json({
      success: true,
      data: { code: created.code, discountValue: 10, expiresAt: created.expiresAt, alreadyRedeemed: false },
    });
  } catch (error) { next(error); }
});

// ─── GET /api/v1/certificates/enrollment/:id ───────────
// Chỉ chủ ghi danh: trước 22/12/2026 ai cũng đi từng số một mà gom được mã của mọi người.
router.get('/enrollment/:id', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const cert = await prisma.certificate.findUnique({
      where: { enrollmentId: idDuong(req.params.id) },
      include: {
        course: { select: { id: true, title: true, thumbnailUrl: true } },
      },
    });

    if (!cert || cert.userId !== req.userId) {
      throw new AppError('Certificate not found for this enrollment', 404);
    }

    res.json({ success: true, data: cert });
  } catch (error) { next(error); }
});

export default router;
