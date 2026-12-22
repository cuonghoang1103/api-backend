import { Router, type Request, type Response } from 'express';
import { prisma } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { ipKhach } from '../middleware/gioiHanChung.js';
import { taoChongDo } from '../services/chungNhan/chongDo.js';
import { cuaNguoi, docTo } from '../services/chungNhan/dichVu.js';
import { laNN, type NN, type ToGiay } from '../services/chungNhan/chu.js';
import { DongQua, veChiaSe, veHoaVan, veTo } from '../services/chungNhan/anh.js';
import { vePdf } from '../services/chungNhan/pdf.js';
import { saveUserCode } from './savedCodes.routes.js';
import type { ApiResponse } from '../types/index.js';

const router = Router();

/** Trường công khai của một tờ. `certificateNumber/issuedAt/courseTitle/userName` là tên cũ mà app đang đọc. */
const raNgoai = (t: ToGiay) => ({
  certificateNumber: t.ma, issuedAt: t.ngayCap, courseTitle: t.khoa, userName: t.ten,
  loai: t.loai, soBai: t.soBai, diem: t.diem, hang: t.hang, theoMonFptu: t.theoMonFptu,
});

// ─── GET /api/v1/certificates/my ──────────────────────
router.get('/my', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const ds = await cuaNguoi(req.userId);
    // `course` giữ cho app và trang cũ.
    res.json({ success: true, data: ds.map((c) => ({ id: c.id, ...raNgoai(c.to), course: c.course })) });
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
// Công khai: chỉ tên người học, tên khoá, ngày cấp, loại.
router.get('/verify/:number', async (req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: raNgoai((await traTo(req, res)).to) });
  } catch (error) { next(error); }
});

// ─── Ảnh và PDF dựng ở máy chủ ────────────────────────
// Kết quả chỉ phụ thuộc nội dung tờ ⇒ cho trình duyệt nhớ; services/chungNhan/anh.ts nhớ lại ở máy chủ và xếp hàng khi đông.
const TEP = {
  'hoa-van.webp': ['image/webp', veHoaVan], 'chia-se.png': ['image/png', veChiaSe], 'to.png': ['image/png', veTo], 'to.pdf': ['application/pdf', vePdf],
} as const;
router.get('/tep/:number/:tep', async (req: Request, res: Response, next) => {
  try {
    const muc = Object.hasOwn(TEP, req.params.tep!) ? TEP[req.params.tep as keyof typeof TEP] : null; if (!muc) throw KHONG_CO();
    const c = await traTo(req, res);
    const nn: NN = laNN(req.query.nn) ? req.query.nn : 'vi';
    const b = await muc[1](c.to, nn);
    res.setHeader('Content-Type', muc[0]);
    res.setHeader('Cache-Control', 'public, max-age=600');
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

// ─── GET /api/v1/certificates/course/:courseId ─────────
// The signed-in user's certificate for a specific course (or 404).
// Used by the learn page to show the completion banner + redeem CTA.
router.get('/course/:courseId', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const courseId = idDuong(req.params.courseId);
    const cert = await prisma.certificate.findUnique({
      where: { userId_courseId: { userId: req.userId, courseId } },
      include: { course: { select: { id: true, title: true, thumbnailUrl: true } } },
    });
    if (!cert) throw new AppError('Certificate not found for this course', 404);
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
