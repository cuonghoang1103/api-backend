/**
 * LUẬT XEM NỘI DUNG KHOÁ HỌC (paywall) — tách nguyên văn từ routes/course.routes.ts ngày 24/11/2026 để công cụ đọc học liệu
 * `hoc_lieu` (CuongMini) dùng ĐÚNG luật của web: một chỗ duy nhất, sửa một lần là cả web lẫn AI cùng đổi.
 * Thứ tự: khoá "Sắp ra mắt" ⇒ chưa xuất bản ⇒ admin/giảng viên ⇒ Pro ⇒ FREE ⇒ khách (preview) ⇒ ghi danh ACTIVE (+ CODE).
 * Quyết định "xem trọn một bài" (cần thêm đơn đã trả tiền) nằm ở `quyenXemBai` bên dưới; bài nào học thử: hocThu.ts.
 */
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { chanSapRaMat, laSapRaMat } from '../khoaSapRaMat.js';
import { baiHocThuCuaKhoa } from './hocThu.js';
import { hieuLucKhoa } from './cheDoQuyen.js';

export type AccessMode = 'enrolled' | 'preview' | 'admin-or-enrolled';

/**
 * Khoá RIÊNG ADMIN (06/12/2026): `status = 'ADMIN_ONLY'` (seeder đặt isPublished=false ⇒ không lên danh sách nào).
 * Chỉ admin / giảng viên của khoá mở được — người khác, kể cả có link, nhận 404 như khoá không tồn tại.
 * Dùng cho khoá học cá nhân của chủ web (vd. nang-cap-ban-than).
 */
export const RIENG_ADMIN = 'ADMIN_ONLY';
/** Trạng thái ghi danh còn quyền học. Học xong vẫn được mở lại bài; EXPIRED, REFUNDED… thì không. */
export const GHI_DANH_CON_HIEU_LUC: string[] = ['ACTIVE', 'COMPLETED'];
/** Ghi danh còn dùng được: trạng thái còn quyền VÀ chưa quá ngày hết hạn. */
export const ghiDanhConHieuLuc = (g: { status: string; expiresAt: Date | null }): boolean =>
  GHI_DANH_CON_HIEU_LUC.includes(g.status) && !(g.expiresAt && g.expiresAt.getTime() < Date.now());
export const laRiengAdmin = (c: { status?: string | null }) => c.status === RIENG_ADMIN;

export async function laAdminNguoiDung(userId: number): Promise<boolean> {
  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: { roles: { select: { role: { select: { name: true } } } } },
  });
  return (u?.roles ?? []).some((ur) => /^(role_)?(admin|superadmin)$/i.test(ur.role.name));
}

/** Khoá chưa xuất bản (nháp, riêng admin): chỉ admin / giảng viên của khoá thấy. Người khác nhận 404 như khoá không tồn tại. */
export async function chanKhoaNhap(userId: number | null | undefined, c: { isPublished: boolean; status?: string | null; instructorId?: number | null }): Promise<void> {
  if (c.isPublished && !laRiengAdmin(c)) return;
  if (userId && (c.instructorId === userId || await laAdminNguoiDung(userId))) return;
  throw new AppError('Course not found', 404);
}

/** Dòng ghi danh bị ngưng / hết hạn: câu báo dùng chung cho mã kích hoạt và chứng nhận. */
export const loiGhiDanhNgung = (them = ''): AppError =>
  new AppError(`Quyền học khoá này của bạn đang bị tạm ngưng hoặc đã hết hạn.${them} Nhắn cho CuongThai để được mở lại. / Your access to this course is suspended or has expired. Contact support.`, 403, 'ENROLLMENT_INACTIVE');

export async function assertCanAccessCourseContent(
  userId: number | null | undefined,
  courseId: number,
  mode: AccessMode = 'enrolled',
): Promise<{ isAdmin: boolean; isEnrolled: boolean; isFree: boolean; hasCodeEnrollment: boolean }> {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, semesterId: true, isFree: true, price: true, isPublished: true, instructorId: true, accessType: true, status: true },
  });
  if (!course) throw new AppError('Course not found', 404);
  // Khoá "Sắp ra mắt": chỉ admin / giảng viên của khoá được vào nội dung (để soạn). Người khác — kể cả Pro, kể cả khoá
  // FREE — nhận 409 COURSE_COMING_SOON. Đặt TRƯỚC nhánh khoá FREE bên dưới, vì nhánh đó trả "được đọc" ngay.
  if (laSapRaMat(course)) {
    const laNguoiSoan = Boolean(userId) && (course.instructorId === userId || await laAdminNguoiDung(userId!));
    if (!laNguoiSoan) chanSapRaMat(course);
  }
  if (laRiengAdmin(course)) {
    const laNguoiSoan = Boolean(userId) && (course.instructorId === userId || await laAdminNguoiDung(userId!));
    if (!laNguoiSoan) throw new AppError('Course not found', 404);
  }
  if (course.isPublished !== true) {
    // Only admins or the instructor can see draft content. Public
    // endpoints should never expose unpublished material.
    if (!userId) throw new AppError('Course not available', 404);
  }

  // Free courses need no enrollment — but a LOGGED-IN user is still
  // required to see full content. Anonymous visitors fall through to the
  // 'preview' path below (isFreePreview lessons only, + a frontend
  // "đăng nhập để xem thêm" notice). `isFree` is the explicit flag;
  // `price <= 0` is a legacy fallback.
  //
  // Note: an inconsistency has happened in the admin UI where
  // admins set `isFree=true` AND `price=300000` on the same
  // course (e.g. toggling "Free" to enable a preview, then
  // setting a real price). We treat `isFree=true && price>0` as
  // a "free preview available" mode — content is still gated
  // because someone clearly intended a paid course. The admin
  // should toggle `isFree=false` once the price is set.
  // `accessType` is the authoritative field. `isFree` is kept for backward
  // compatibility: a course with `accessType='FREE'` OR the legacy
  // `isFree=true && price<=0` bypasses enrollment.
  //
  // 22/12/2026: chế độ ĐANG HIỆU LỰC (admin đặt ở /admin/quyen-khoa-hoc) — cheDoQuyen.ts, không đọc thẳng cột nữa.
  const hq = await hieuLucKhoa(course);
  const isFree = hq.kieu === 'FREE';
  const isCodeCourse = hq.kieu === 'CODE';
  // Admin / instructor bypass — applies to every mode because
  // we never want a course's own instructor or a privileged
  // admin to be locked out of paid content. The /admin/* routes
  // have their own access control, but public endpoints (e.g. the
  // marketing /:slug page rendered for an admin user) should
  // also show full content.
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        isPro: true,
        proExpiresAt: true,
        roles: {
          select: { role: { select: { name: true } } },
        },
      },
    });
    const roleNames = user?.roles?.map((ur) => ur.role.name) || [];
    const isAdmin = roleNames.some((n) => /^(role_)?(admin|superadmin)$/i.test(n));
    if (isAdmin || course.instructorId === userId) {
      return { isAdmin: true, isEnrolled: true, isFree, hasCodeEnrollment: false };
    }
    // Pro members get full Academy access — no code, no enrollment needed.
    if (course.isPublished && user?.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date())) {
      return { isAdmin: false, isEnrolled: true, isFree, hasCodeEnrollment: true };
    }
  }

  // Sau nhánh admin (admin của khoá miễn phí vẫn phải thấy bài nháp). Khoá nháp KHÔNG đi nhánh này: chỉ admin / giảng viên / người đã ghi danh từ trước (xét bên dưới).
  if (isFree && !isCodeCourse && mode !== 'admin-or-enrolled' && userId && course.isPublished) {
    return { isAdmin: false, isEnrolled: true, isFree: true, hasCodeEnrollment: false };
  }

  // 'preview' mode lets guests see trial lessons (hocThu.ts) without
  // an account. We treat the caller as a "non-enrolled preview
  // viewer" so the caller can return only the preview lessons
  // instead of the full curriculum. The actual filtering happens
  // in the route, not here.
  if (mode === 'preview' && !userId) {
    return { isAdmin: false, isEnrolled: false, isFree: false, hasCodeEnrollment: false };
  }

  if (!userId) {
    throw new AppError(
      'Vui long dang nhap va dang ky khoa hoc de xem noi dung',
      401,
    );
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: { status: true, expiresAt: true, source: true, enrolledAt: true },
  });
  if (!enrollment) {
    // Đã đăng nhập nhưng chưa ghi danh vẫn xem được bài "Học thử" như khách (22/12/2026) — trước đó khách mở được mà
    // người có tài khoản lại nhận 402. Người gọi phải tự lọc theo luật học thử (`quyenXemBai`), y như với khách.
    if (!course.isPublished) throw new AppError('Course not available', 404);
    if (mode === 'preview') {
      return { isAdmin: false, isEnrolled: false, isFree: false, hasCodeEnrollment: false };
    }
    throw new AppError(
      'Khoa hoc nay can dang ky. Vui long mua de truy cap noi dung',
      402,
    );
  }
  // Ghi danh hết hạn / bị ngưng: ở mode preview coi như chưa ghi danh (vẫn học thử được như khách), mode khác thì báo lỗi.
  const hetHan = Boolean(enrollment.expiresAt && enrollment.expiresAt.getTime() < Date.now());
  // COMPLETED = đã học xong, không phải hết quyền: POST /:id/progress tự đổi ACTIVE ⇒ COMPLETED khi tích bài cuối.
  const conHieuLuc = GHI_DANH_CON_HIEU_LUC.includes(enrollment.status);
  if (mode === 'preview' && (hetHan || !conHieuLuc)) {
    if (!course.isPublished) throw new AppError('Course not available', 404);
    return { isAdmin: false, isEnrolled: false, isFree: false, hasCodeEnrollment: false };
  }
  if (!conHieuLuc) {
    throw new AppError(
      `Enrollment khong con active (status=${enrollment.status})`,
      403,
    );
  }
  if (hetHan) {
    throw new AppError('Enrollment da het han', 403);
  }

  // CODE enrollment grants access for CODE courses (legacy) and PAID courses
  // (admin "Trả phí or Mã kích hoạt" type accepts both payment and activation codes).
  // Người ghi danh TRƯỚC khi khoá thôi miễn phí giữ quyền như có mã (admin tắt được — `giuNguoiCu`).
  const giuQuyen = Boolean(hq.giuTu && enrollment.enrolledAt < hq.giuTu);
  const hasCodeEnrollment = !isFree && (enrollment.source === 'CODE' || giuQuyen);
  if (hasCodeEnrollment) {
    return { isAdmin: false, isEnrolled: true, isFree: false, hasCodeEnrollment: true };
  }

  // We have an active enrollment. The caller will combine this
  // with a CourseOrder check (in serializeCourse or in the
  // specific route) to decide whether to show paid content. We
  // intentionally don't enforce the paid-order requirement here
  // because some routes (preview lessons, the marketing page)
  // need to know "is this user enrolled at all" without
  // throwing — the per-route code is responsible for the
  // per-content redaction.
  //
  // This is also the reason we treat mode='preview' identically
  // to mode='enrolled' once the user is logged in: a paid
  // course is either free for everyone (isFree) or paid (and
  // gating is per-lesson / per-document, not per-route).
  return { isAdmin: false, isEnrolled: true, isFree: isFree && !isCodeCourse, hasCodeEnrollment: false };
}

export interface QuyenBai {
  /** Được xem bài này (có quyền, hoặc bài học thử). */
  xem: boolean;
  /** Có quyền học cả khoá — khác `xem` ở bài học thử. */
  day: boolean;
  laAdmin: boolean;
  laHocThu: boolean;
}

/**
 * MỘT cửa cho câu hỏi "người này xem được bài này không" — route bài học, bài tập, gia sư AI, phụ đề/phòng video, học liệu
 * CuongMini đều hỏi ở đây. Ném 404 (khoá riêng/khoá nháp), 409 (sắp ra mắt) như `assertCanAccessCourseContent`.
 */
export async function quyenXemBai(
  userId: number | null | undefined,
  bai: { id: number; courseId: number; isPublished: boolean },
): Promise<QuyenBai> {
  const a = await assertCanAccessCourseContent(userId, bai.courseId, 'preview');
  let day = a.isAdmin || a.isFree || a.hasCodeEnrollment;
  if (!day && a.isEnrolled && userId) {
    day = Boolean(await prisma.courseOrder.findFirst({
      where: { userId, courseId: bai.courseId, status: { in: ['PAID', 'COMPLETED'] } }, select: { id: true },
    }));
  }
  if (!bai.isPublished && !a.isAdmin) return { xem: false, day: false, laAdmin: false, laHocThu: false };
  const laHocThu = (await baiHocThuCuaKhoa(bai.courseId)).has(bai.id);
  return { xem: day || laHocThu, day, laAdmin: a.isAdmin, laHocThu };
}

/** 401 cho khách, 402 cho người đã đăng nhập — kèm câu đọc được, vì app iOS/Android in thẳng `message`. */
export function loiBaiKhoa(userId: number | null | undefined): AppError {
  return userId
    ? new AppError('Bài này thuộc khoá cần mở khoá. Mở trang khoá học để xem cách mở khoá rồi học tiếp.', 402, 'LESSON_NEEDS_ACCESS')
    : new AppError('Đăng ký hoặc đăng nhập để học tiếp bài này.', 401, 'LESSON_NEEDS_LOGIN');
}

/** Ném lỗi nếu người này không xem được bài. Dùng cho các đường phụ (gia sư, phụ đề, phòng video…). */
export async function chanBaiKhongQuyen(userId: number | null | undefined, lessonId: number): Promise<void> {
  const l = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true, isPublished: true, section: { select: { courseId: true } } } });
  if (!l) throw new AppError('Lesson not found', 404);
  const q = await quyenXemBai(userId, { id: l.id, courseId: l.section.courseId, isPublished: l.isPublished });
  if (!l.isPublished && !q.laAdmin) throw new AppError('Lesson not found', 404);
  if (!q.xem) throw loiBaiKhoa(userId);
}

/** Người này có quyền học TRỌN khoá không (không tính bài học thử). Không ném: trả false khi bị chặn (khoá nháp, chưa ghi danh…). */
export async function coQuyenHocKhoa(userId: number, courseId: number): Promise<boolean> {
  try { return (await quyenXemBai(userId, { id: 0, courseId, isPublished: true })).day; } catch { return false; }
}

/** Tài liệu tải về: phải ghi danh (luật cũ) VÀ có quyền học — dòng ghi danh sót lại từ hồi khoá miễn phí không đủ cho khoá trả phí. */
export async function chanTaiLieu(userId: number, courseId: number): Promise<void> {
  await assertCanAccessCourseContent(userId, courseId, 'admin-or-enrolled');
  if (!(await coQuyenHocKhoa(userId, courseId))) throw loiBaiKhoa(userId);
}
