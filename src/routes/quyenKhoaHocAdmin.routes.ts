/**
 * /api/v1/admin/quyen-khoa-hoc — admin đặt khoá nào miễn phí / chỉ Pro / trả phí riêng, số bài học thử (22/12/2026).
 *   GET  /            cấu hình + mọi khoá kèm chế độ đang hiệu lực + nhật ký
 *   POST /xem-truoc   { doi }            ⇒ số khoá/người bị ảnh hưởng, KHÔNG ghi
 *   PUT  /            { doi, phienBan }  ⇒ lưu + ghi nhật ký; 409 nếu có người vừa đổi
 * Luật: services/course/cheDoQuyen.ts. Bản công khai cho /pro và app: GET /api/v1/courses/quyen-hoc.
 */
import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { COT_QUYEN, TRAN_BAI_THU, cauHinhQuyen, hieuLuc, luuCauHinh, nhatKyQuyen, phamViCua, xemTruocDoi, xoaDemQuyen, type YeuCauDoi } from '../services/course/cheDoQuyen.js';
import { SO_BAI_HOC_THU } from '../services/course/hangSoHocThu.js';

const router = Router();
router.use(authenticate, requireAdmin('ROLE_ADMIN'));

const h = (fn: (req: Request) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'private, no-store');
  fn(req).then((data) => res.json({ success: true, data })).catch(next);
};

const chungTruong = { mienPhiToi: z.string().max(40).nullish(), soBaiThu: z.number().int().min(0).max(TRAN_BAI_THU).nullish() };
const mucChung = z.object({ cheDo: z.enum(['FREE', 'PRO']), ...chungTruong }).strict();
const mucRieng = z.object({ cheDo: z.enum(['CHUNG', 'FREE', 'PRO', 'PAID']), ...chungTruong }).strict();
const doiSchema = z.object({
  giuNguoiCu: z.boolean().optional(),
  chung: z.object({ courses: mucChung.optional(), academy: mucChung.optional() }).strict().optional(),
  khoa: z.record(z.string().regex(/^\d+$/), mucRieng.nullable()).optional(),
  gia: z.record(z.string().regex(/^\d+$/), z.number()).optional(),
}).strict();

function docDoi(body: unknown): YeuCauDoi {
  const r = doiSchema.safeParse((body as { doi?: unknown } | null)?.doi);
  if (!r.success) throw new AppError(`Dữ liệu không hợp lệ: ${r.error.issues[0]?.path.join('.')} ${r.error.issues[0]?.message}`, 400, 'VALIDATION');
  return r.data;
}

router.get('/', h(async () => {
  xoaDemQuyen(); // admin luôn thấy bản mới nhất
  const [cauHinh, ds, nhatKy] = await Promise.all([
    cauHinhQuyen(),
    prisma.course.findMany({
      where: { isPublished: true, status: { not: 'COMING_SOON' } },
      orderBy: [{ semesterId: 'asc' }, { title: 'asc' }],
      select: { ...COT_QUYEN, title: true, slug: true, courseCode: true, _count: { select: { enrollments: true } } },
    }),
    nhatKyQuyen(),
  ]);
  return {
    cauHinh, nhatKy, soBaiThuMacDinh: SO_BAI_HOC_THU, tranBaiThu: TRAN_BAI_THU,
    khoa: ds.map((c) => {
      const x = hieuLuc(c, cauHinh);
      return {
        id: c.id, ten: c.title, slug: c.slug, ma: c.courseCode, phamVi: phamViCua(c), gia: Number(c.price), soGhiDanh: c._count.enrollments,
        kieu: x.kieu, goc: x.goc, nguon: x.nguon, mienPhiToi: x.mienPhiToi, soBaiThu: x.soBaiThu, rieng: cauHinh.khoa[String(c.id)] ?? null,
      };
    }),
  };
}));

router.post('/xem-truoc', h((req) => xemTruocDoi(docDoi(req.body))));

router.put('/', h(async (req) => {
  const phienBan = Number(req.body?.phienBan);
  if (!Number.isInteger(phienBan)) throw new AppError('Thiếu phienBan', 400, 'VALIDATION');
  return luuCauHinh(docDoi(req.body), phienBan, { id: req.userId!, ten: req.user?.username ?? `#${req.userId}` });
}));

export default router;
