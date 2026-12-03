/**
 * Bảng học (03/12/2026) — GET /api/v1/bang-hoc. Khung tĩnh ở `src/config/bangHoc.ts`; ở đây ghép với CSDL:
 *   - trạng thái từng khoá (khung / đang hoàn thiện / đủ) — đếm bài đã xuất bản, bài còn "Đang soạn", bài có video;
 *     dùng chung cho mọi người ⇒ đệm 10 phút trong bộ nhớ;
 *   - tiến độ của người học — bài đã xong, lần học gần nhất, bài kế tiếp, chuỗi ngày, số bài theo ngày.
 */
import { prisma } from '../../config/database.js';
import { ACADEMY_HEP, CACH_HOC, GIAI_DOAN, LO_TRINH_CHINH, NHANH, TIENG_ANH } from '../../config/bangHoc.js';

export type TrangThaiKhoa = 'khung' | 'dang-hoan-thien' | 'du';

interface ThongKeKhoa {
  id: number;
  slug: string;
  title: string;
  courseCode: string | null;
  academyType: string;
  level: string;
  thumbnailUrl: string | null;
  tongBai: number;
  baiDangSoan: number;
  baiCoVideo: number;
}

/** Khung = phần lớn bài chưa soạn; đủ = soạn hết + ≥ 90% bài có video; còn lại đang hoàn thiện. */
export function tinhTrangThai(k: Pick<ThongKeKhoa, 'tongBai' | 'baiDangSoan' | 'baiCoVideo'>): TrangThaiKhoa {
  if (k.tongBai === 0 || k.baiDangSoan / k.tongBai >= 0.5) return 'khung';
  if (k.baiDangSoan > 0 || k.baiCoVideo / k.tongBai < 0.9) return 'dang-hoan-thien';
  return 'du';
}

/** Tiêu đề song ngữ lưu dạng "EN|||VI" ⇒ lấy phần tiếng Việt. */
export const tieuDeVi = (s: string) => (s.includes('|||') ? s.split('|||')[1]!.trim() || s.split('|||')[0]!.trim() : s);

let dem: { luc: number; ds: ThongKeKhoa[] } | null = null;
const DEM_MS = 10 * 60_000;

async function thongKeKhoa(): Promise<ThongKeKhoa[]> {
  if (dem && Date.now() - dem.luc < DEM_MS) return dem.ds;
  const maAcademy = ACADEMY_HEP.flatMap((n) => n.mon.map((m) => m.ma));
  const rows = await prisma.$queryRaw<Array<{
    id: number; slug: string; title: string; course_code: string | null; academy_type: string; level: string;
    thumbnail_url: string | null; tong_bai: bigint; bai_dang_soan: bigint; bai_co_video: bigint;
  }>>`
    SELECT c.id, c.slug, c.title, c.course_code, c.academy_type, c.level, c.thumbnail_url,
           COUNT(l.id) AS tong_bai,
           COUNT(l.id) FILTER (WHERE l.content LIKE '%Đang soạn</span>%') AS bai_dang_soan,
           COUNT(l.id) FILTER (WHERE COALESCE(l.video_url, '') <> '') AS bai_co_video
    FROM courses c
    LEFT JOIN course_sections s ON s.course_id = c.id
    LEFT JOIN lessons l ON l.section_id = s.id AND l.is_published = true
    WHERE c.status = 'PUBLISHED'
      AND (c.academy_type = 'GENERAL' OR c.course_code = ANY(${maAcademy}::text[]))
    GROUP BY c.id`;
  const ds = rows.map((r) => ({
    id: r.id, slug: r.slug, title: tieuDeVi(r.title), courseCode: r.course_code, academyType: r.academy_type, level: r.level,
    thumbnailUrl: r.thumbnail_url, tongBai: Number(r.tong_bai), baiDangSoan: Number(r.bai_dang_soan),
    baiCoVideo: Number(r.bai_co_video),
  }));
  dem = { luc: Date.now(), ds };
  return ds;
}

export interface KhoaBangHoc {
  slug: string;
  title: string;
  courseCode: string | null;
  level: string;
  thumbnailUrl: string | null;
  vaiTro: 'chinh' | 'mo-rong' | 'de-sau';
  ghiChu: string | null;
  trangThai: TrangThaiKhoa;
  tongBai: number;
  baiDangSoan: number;
  baiCoVideo: number;
  /** Tiến độ của người đang xem. */
  baiXong: number;
  hocGanNhat: string | null;
  /** Vị trí trong lộ trình chính (1-based), null nếu không thuộc lộ trình chính. */
  thuTuLoTrinh: number | null;
}

/** Ngày theo giờ Việt Nam, dạng YYYY-MM-DD. */
const ngayVN = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);

export async function tongQuan(userId: number) {
  const ds = await thongKeKhoa();
  const theoSlug = new Map(ds.map((k) => [k.slug, k]));

  const tienDo = await prisma.$queryRaw<Array<{ course_id: number; bai_xong: bigint; hoc_gan_nhat: Date | null }>>`
    SELECT e.course_id,
           COUNT(lp.id) FILTER (WHERE lp.is_completed) AS bai_xong,
           GREATEST(MAX(e.last_accessed_at), MAX(lp.updated_at)) AS hoc_gan_nhat
    FROM enrollments e
    LEFT JOIN lesson_progress lp ON lp.enrollment_id = e.id
    WHERE e.user_id = ${userId}
    GROUP BY e.course_id`;
  const tdTheoId = new Map(tienDo.map((t) => [t.course_id, t]));

  const viTri = new Map(LO_TRINH_CHINH.map((s, i) => [s, i + 1]));
  const dung = (k: ThongKeKhoa, vaiTro: KhoaBangHoc['vaiTro'], ghiChu: string | null): KhoaBangHoc => {
    const t = tdTheoId.get(k.id);
    return {
      slug: k.slug, title: k.title, courseCode: k.courseCode, level: k.level, thumbnailUrl: k.thumbnailUrl,
      vaiTro, ghiChu, trangThai: tinhTrangThai(k), tongBai: k.tongBai, baiDangSoan: k.baiDangSoan, baiCoVideo: k.baiCoVideo,
      baiXong: t ? Number(t.bai_xong) : 0, hocGanNhat: t?.hoc_gan_nhat ? t.hoc_gan_nhat.toISOString() : null,
      thuTuLoTrinh: viTri.get(k.slug) ?? null,
    };
  };

  // Nhánh Courses — khoá có trong cấu hình nhưng chưa có trên CSDL (vd. mới chỉ có kế hoạch) hiện dạng khung rỗng.
  const daXep = new Set<string>();
  const nhanh = NHANH.map((n) => ({
    id: n.id, ten: n.ten, moTa: n.moTa, giaiDoan: n.giaiDoan, icon: n.icon,
    khoa: n.khoa.map((x) => {
      daXep.add(x.slug);
      const k = theoSlug.get(x.slug);
      if (k) return dung(k, x.vaiTro, x.ghiChu ?? null);
      return {
        slug: x.slug, title: x.slug, courseCode: null, level: 'BEGINNER', thumbnailUrl: null, vaiTro: x.vaiTro,
        ghiChu: x.ghiChu ?? 'Mới có kế hoạch, chưa lên web.', trangThai: 'khung' as const, tongBai: 0, baiDangSoan: 0,
        baiCoVideo: 0, baiXong: 0, hocGanNhat: null, thuTuLoTrinh: viTri.get(x.slug) ?? null,
      };
    }),
  }));
  // Khoá Courses mới chưa ai xếp nhánh ⇒ vẫn hiện, không bao giờ giấu.
  const chuaXep = ds.filter((k) => k.academyType === 'GENERAL' && !daXep.has(k.slug));
  if (chuaXep.length) {
    nhanh.push({
      id: 'chua-xep', ten: 'Khoá mới chưa xếp', moTa: 'Khoá vừa lên web, chưa xếp vào nhánh nào.', giaiDoan: 9,
      icon: 'Inbox', khoa: chuaXep.map((k) => dung(k, 'mo-rong', null)),
    });
  }

  // Academy — chọn bản xuất bản có nhiều bài nhất cho mỗi mã môn.
  const theoMa = new Map<string, ThongKeKhoa>();
  for (const k of ds) {
    if (k.academyType === 'GENERAL' || !k.courseCode) continue;
    const cu = theoMa.get(k.courseCode);
    if (!cu || k.tongBai > cu.tongBai) theoMa.set(k.courseCode, k);
  }
  const academy = ACADEMY_HEP.map((n) => ({
    id: n.id, ten: n.ten, moTa: n.moTa, thuTu: n.thuTu,
    khoa: n.mon.flatMap((m) => {
      const k = theoMa.get(m.ma);
      return k ? [dung(k, 'chinh', m.ghiChu ?? null)] : [];
    }),
    thieu: n.mon.filter((m) => !theoMa.has(m.ma)).map((m) => m.ma),
  }));

  // Hôm nay: khoá đang học = khoá trong lộ trình chính học gần nhất mà chưa xong; không có ⇒ khoá đầu tiên học được.
  const tatCa = [...nhanh.flatMap((n) => n.khoa), ...academy.flatMap((n) => n.khoa)];
  const chuaXong = (k: KhoaBangHoc) => k.tongBai > 0 && k.baiXong < k.tongBai;
  const dangHoc = tatCa
    .filter((k) => k.hocGanNhat && chuaXong(k))
    .sort((a, b) => (b.hocGanNhat! > a.hocGanNhat! ? 1 : -1))
    .slice(0, 3);
  const keTiep = LO_TRINH_CHINH.map((s) => tatCa.find((k) => k.slug === s))
    .find((k): k is KhoaBangHoc => !!k && k.trangThai !== 'khung' && chuaXong(k) && !dangHoc.some((d) => d.slug === k.slug)) ?? null;
  const khoaChinh = dangHoc[0] ?? keTiep;
  const baiKeTiep = khoaChinh ? await timBaiKeTiep(userId, khoaChinh.slug) : null;

  // Nhịp học: số bài xong theo ngày (60 ngày), chuỗi ngày liên tục.
  const theoNgay = await prisma.$queryRaw<Array<{ ngay: string; so: bigint }>>`
    SELECT to_char(lp.completed_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD') AS ngay, COUNT(*) AS so
    FROM lesson_progress lp JOIN enrollments e ON e.id = lp.enrollment_id
    WHERE e.user_id = ${userId} AND lp.is_completed AND lp.completed_at > now() - interval '60 days'
    GROUP BY 1 ORDER BY 1`;
  const ngay = theoNgay.map((r) => ({ ngay: r.ngay, so: Number(r.so) }));
  const coHoc = new Set(ngay.map((n) => n.ngay));
  let chuoi = 0;
  const homNay = new Date();
  // Chuỗi tính tới hôm nay; hôm nay chưa học thì vẫn giữ chuỗi tới hôm qua.
  for (let i = coHoc.has(ngayVN(homNay)) ? 0 : 1; i < 60; i++) {
    if (coHoc.has(ngayVN(new Date(homNay.getTime() - i * 86_400_000)))) chuoi++; else break;
  }
  const bayNgay = new Set(Array.from({ length: 7 }, (_, i) => ngayVN(new Date(homNay.getTime() - i * 86_400_000))));
  const baiTuanNay = ngay.filter((n) => bayNgay.has(n.ngay)).reduce((s, n) => s + n.so, 0);
  const [soTay, tuKiemDat] = await Promise.all([
    prisma.lessonSoTay.count({ where: { userId, OR: [{ hieuGi: { not: '' } }, { maChot: { not: '' } }, { loiGap: { not: '' } }] } }),
    prisma.lessonSoTay.count({ where: { userId, tuKiemDatLuc: { not: null } } }),
  ]);

  const demTrangThai = (ks: KhoaBangHoc[]) => ({
    du: ks.filter((k) => k.trangThai === 'du').length,
    dangHoanThien: ks.filter((k) => k.trangThai === 'dang-hoan-thien').length,
    khung: ks.filter((k) => k.trangThai === 'khung').length,
  });

  return {
    homNay: { khoaChinh, baiKeTiep, dangHoc, keTiep },
    nhip: { chuoiNgay: chuoi, baiTuanNay, theoNgay: ngay, soTay, tuKiemDat },
    giaiDoan: GIAI_DOAN,
    nhanh,
    academy,
    tongKet: { courses: demTrangThai(nhanh.flatMap((n) => n.khoa)), academy: demTrangThai(academy.flatMap((n) => n.khoa)) },
    tiengAnh: TIENG_ANH,
    cachHoc: CACH_HOC,
  };
}

/** Bài kế tiếp chưa xong của người học trong khoá (theo thứ tự chương → bài). */
async function timBaiKeTiep(userId: number, slug: string) {
  const rows = await prisma.$queryRaw<Array<{ id: number; title: string; chuong: string }>>`
    SELECT l.id, l.title, s.title AS chuong
    FROM courses c
    JOIN course_sections s ON s.course_id = c.id
    JOIN lessons l ON l.section_id = s.id AND l.is_published = true
    LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = ${userId}
    LEFT JOIN lesson_progress lp ON lp.enrollment_id = e.id AND lp.lesson_id = l.id AND lp.is_completed
    WHERE c.slug = ${slug} AND lp.id IS NULL
    ORDER BY s.sort_order, s.id, l.sort_order, l.id
    LIMIT 1`;
  const r = rows[0];
  return r ? { id: r.id, title: tieuDeVi(r.title), chuong: tieuDeVi(r.chuong) } : null;
}
