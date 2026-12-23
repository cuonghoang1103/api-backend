/** Dữ liệu trang "Của tôi": tờ đã nhận, tờ đang in dở, gợi ý khi chưa học gì. Một lời gọi cho cả trang. */
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { LOAI_BAI_KHONG_TINH } from '../course/baiKhongTinh.js';
import { GHI_DANH_CON_HIEU_LUC } from '../course/quyenNoiDung.js';
import { tenHienThi } from './chu.js';
import { cuaNguoi, maTrongCv, raNgoai } from './dichVu.js';
import { danhSach } from './ngoai.js';
import { NGUONG_QUIZ, tinhTinhTrang } from './dieuKien.js';

interface Dong { course_id: number; slug: string; title: string; hoc_ky: boolean; ma_mon: string | null; tong: number; xong: number }
/** Tờ chưa cấp thì không bao giờ ghi đủ 100%, kể cả khi đã học hết bài mà còn thiếu quiz. */
export const phanTramIn = (xong: number, tong: number): number => (tong > 0 ? Math.min(99, Math.floor((xong / tong) * 100)) : 0);

async function khoaTuSlug(slugs: string[]) {
  const ds = await prisma.course.findMany({ where: { slug: { in: slugs }, isPublished: true }, select: { slug: true, title: true, _count: { select: { sections: true } } } });
  const so = await prisma.$queryRaw<{ slug: string; so: number }[]>`SELECT c.slug, COUNT(l.id)::int AS so FROM courses c JOIN course_sections s ON s.course_id = c.id JOIN lessons l ON l.section_id = s.id AND l.is_published AND l.lesson_type <> ${LOAI_BAI_KHONG_TINH} WHERE c.slug IN (${Prisma.join(slugs)}) GROUP BY c.slug`;
  const m = new Map(so.map((x) => [x.slug, x.so])); return ds.map((d) => ({ slug: d.slug, title: d.title, soBai: m.get(d.slug) ?? 0 }));
}

export async function tongQuan(userId: number) {
  const [u, to, dong, cv, ngoai] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { fullName: true, displayName: true } }), cuaNguoi(userId),
    prisma.$queryRaw<Dong[]>`
      SELECT c.id AS course_id, c.slug, c.title, (c.semester_id IS NOT NULL) AS hoc_ky, c.course_code AS ma_mon, COUNT(l.id)::int AS tong, (COUNT(l.id) FILTER (WHERE lp.is_completed))::int AS xong
      FROM enrollments e
      JOIN courses c ON c.id = e.course_id AND c.is_published
      JOIN course_sections s ON s.course_id = c.id
      JOIN lessons l ON l.section_id = s.id AND l.is_published AND l.lesson_type <> ${LOAI_BAI_KHONG_TINH}
      LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.enrollment_id = e.id
      WHERE e.user_id = ${userId} AND e.status IN (${Prisma.join(GHI_DANH_CON_HIEU_LUC)}) AND NOT EXISTS (SELECT 1 FROM certificates t WHERE t.user_id = e.user_id AND t.course_id = e.course_id)
      GROUP BY c.id, e.last_accessed_at ORDER BY (COUNT(l.id) FILTER (WHERE lp.is_completed))::float / COUNT(l.id) DESC, e.last_accessed_at DESC NULLS LAST, c.id`,
    maTrongCv(userId), danhSach(userId),
  ]);
  const dang = dong.filter((d) => d.xong > 0);
  const lay = dang.slice(0, 5); const ids = lay.map((d) => d.course_id);
  // Bài chưa xong đầu tiên theo thứ tự học, để nút "Học tiếp" vào đúng chỗ.
  const ke = ids.length ? await prisma.$queryRaw<{ course_id: number; slug: string | null; id: number }[]>`
    SELECT DISTINCT ON (s.course_id) s.course_id, l.slug, l.id FROM lessons l JOIN course_sections s ON s.id = l.section_id
    JOIN enrollments e ON e.course_id = s.course_id AND e.user_id = ${userId}
    LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.enrollment_id = e.id AND lp.is_completed
    WHERE s.course_id IN (${Prisma.join(ids)}) AND l.is_published AND l.lesson_type <> ${LOAI_BAI_KHONG_TINH} AND lp.id IS NULL ORDER BY s.course_id, s.sort_order, s.id, l.sort_order, l.id` : [];
  const bai = new Map(ke.map((k) => [k.course_id, k.slug ? `lessonSlug=${encodeURIComponent(k.slug)}` : `lessonId=${k.id}`]));
  const dangIn = lay.map((d) => ({ courseId: d.course_id, slug: d.slug, title: d.title, maMon: d.ma_mon, theoMonFptu: d.hoc_ky, tongBai: d.tong, xongBai: d.xong, phanTram: phanTramIn(d.xong, d.tong), hocTiep: `/courses/${d.slug}/learn${bai.has(d.course_id) ? `?${bai.get(d.course_id)}` : ''}` }));
  const dau = dangIn[0] ? await tinhTinhTrang(userId, dangIn[0].courseId) : null;
  // Hết bài mà còn quiz chưa đạt ⇒ nút dẫn thẳng tới quiz yếu nhất của chương thiếu đầu tiên.
  const yeu = dau?.duBai ? dau.chuong.find((c) => !c.dat) : undefined; if (yeu) dangIn[0]!.hocTiep = `/courses/${dangIn[0]!.slug}/learn?lessonId=${yeu.baiYeu}`;
  let batDau: { slug: string; title: string; soBai: number }[] = [];
  if (!to.length && !dangIn.length) {
    const c = await prisma.course.findMany({ where: { isPublished: true, semesterId: null, loTrinhKy: { not: null }, accessType: 'FREE' }, orderBy: [{ loTrinhKy: 'asc' }, { loTrinhThuTu: 'asc' }], take: 4, select: { slug: true } });
    if (c.length) { const x = await khoaTuSlug(c.map((k) => k.slug)); batDau = c.flatMap((k) => x.find((y) => y.slug === k.slug) ?? []); }
  }
  return {
    ten: tenHienThi(u), nguongQuiz: NGUONG_QUIZ, soKhoaDangHoc: dang.length,
    daCo: to.map((c) => ({ id: c.id, trangThai: c.tt, ...raNgoai(c.to), quizTrungBinh: ((c.hang.bangChung ?? {}) as { quizTrungBinh?: number }).quizTrungBinh ?? null, trongCv: cv.has(c.to.ma) })),
    dangIn: dangIn.map((d, i) => ({ ...d, ...(i === 0 && dau ? { quiz: { tong: dau.chuong.length, dat: dau.chuong.filter((c) => c.dat).length, conThieu: dau.chuong.filter((c) => !c.dat).slice(0, 5).map((c) => ({ ten: c.ten, phanTram: c.phanTram })) } } : {}) })),
    batDau, ngoai, onThi: await khoaTuSlug(['aws-devops-pro', 'kubernetes-admin-cka']),
  };
}
