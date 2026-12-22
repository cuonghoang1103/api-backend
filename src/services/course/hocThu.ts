/**
 * LUẬT HỌC THỬ (22/12/2026, chủ web chốt) — MỘT chỗ duy nhất quyết bài nào mở cho người CHƯA có quyền học khoá
 * (khách; đã đăng nhập nhưng khoá trả phí / cần mã): `SO_BAI_HOC_THU` bài ĐẦU có nội dung thật, theo thứ tự chương → bài.
 *
 * Cờ `lessons.is_free_preview` trong CSDL KHÔNG còn tự mở bài: seed từng bật nó cho cả khoá (75 khoá mở 100 % bài). API vẫn
 * trả trường `isFreePreview` cho web + app iOS/Android/desktop, nhưng giá trị tính theo luật này (riêng màn soạn của admin
 * nhận cờ gốc để lưu lại không làm hỏng dữ liệu).
 *
 * Số bài: admin đặt ở /admin/quyen-khoa-hoc (0–5, chung hoặc từng khoá). Muốn chỉ định ĐÍCH DANH bài nào ⇒ `NGOAI_LE`.
 */
import { prisma } from '../../config/database.js';
import { NGUONG_BYTE } from '../khoaDaSoan.js';
import { laBaiKhongTinh, LOAI_BAI_KHONG_TINH } from './baiKhongTinh.js';
import { COT_QUYEN, hieuLucKhoa } from './cheDoQuyen.js';
import { SO_BAI_HOC_THU } from './hangSoHocThu.js';

export { SO_BAI_HOC_THU };

/** slug khoá ⇒ số bài thử (0 = không cho thử), hoặc danh sách slug bài cụ thể (theo đúng danh sách, bỏ bài nháp). */
export const NGOAI_LE: Readonly<Record<string, number | readonly string[]>> = {
  // 'ten-khoa': 1,
  // 'ten-khoa-khac': ['slug-bai-a', 'slug-bai-b'],
};

export interface BaiXetHocThu {
  id: number;
  slug: string | null;
  lessonType: string;
  isPublished: boolean;
  /** Chương đang khoá. */
  chuongKhoa?: boolean;
  /** Đủ dài hoặc có video — bài mới có khung ("sắp có") là false. */
  coNoiDung: boolean;
}

/** Quiz, đáp án: không phải bài để học thử. */
const LOAI_BO = new Set(['QUIZ', 'SOLUTION', 'EXAM', 'TEST', LOAI_BAI_KHONG_TINH]);
/** Trang danh mục tài liệu tham khảo đứng đầu nhiều môn Academy — không phải bài giảng. */
const BAI_PHU = /(^|-)tai-lieu-tham-khao(-|$)/;

/** THUẦN. `bai` phải theo đúng thứ tự hiển thị (chương → bài). */
export function chonBaiHocThu(slugKhoa: string, bai: readonly BaiXetHocThu[], ngoaiLe = NGOAI_LE, soAdmin: number | null = null): number[] {
  const rieng = ngoaiLe[slugKhoa];
  const xuatBan = bai.filter((b) => b.isPublished);
  if (Array.isArray(rieng) && soAdmin !== 0) return xuatBan.filter((b) => b.slug && rieng.includes(b.slug)).map((b) => b.id);
  const so = soAdmin ?? (typeof rieng === 'number' ? rieng : SO_BAI_HOC_THU);
  return xuatBan
    .filter((b) => !b.chuongKhoa && b.coNoiDung && !LOAI_BO.has(b.lessonType.toUpperCase()) && !BAI_PHU.test(b.slug ?? ''))
    .slice(0, Math.max(0, so))
    .map((b) => b.id);
}

/** Id các bài học thử của một khoá. `octet_length` đọc cỡ sẵn có, không giải nén nội dung bài. */
export async function baiHocThuCuaKhoa(courseId: number): Promise<Set<number>> {
  const rows = await prisma.$queryRaw<Array<BaiXetHocThu & { khoa: string }>>`
    SELECT c.slug AS "khoa", l.id, l.slug, l.lesson_type AS "lessonType", l.is_published AS "isPublished",
           cs.is_locked AS "chuongKhoa",
           (COALESCE(octet_length(l.content), 0) >= ${NGUONG_BYTE} OR l.video_duration_seconds > 0
             OR COALESCE(l.video_url, d.video_url, d.video_url_vi, d.video_url_en, d.video_url_yt, '') <> '') AS "coNoiDung"
    FROM lessons l
    JOIN course_sections cs ON cs.id = l.section_id
    JOIN courses c ON c.id = cs.course_id
    LEFT JOIN lesson_details d ON d.lesson_id = l.id
    WHERE cs.course_id = ${courseId} AND l.is_published = true
    ORDER BY cs.sort_order, cs.id, l.sort_order, l.id`;
  if (!rows.length) return new Set();
  const c = await prisma.course.findUniqueOrThrow({ where: { id: courseId }, select: COT_QUYEN });
  const mo = new Set(chonBaiHocThu(rows[0]!.khoa, rows, NGOAI_LE, (await hieuLucKhoa(c)).soBaiThu));
  // Bài Bộ công cụ không chiếm suất học thử nhưng luôn mở theo: xem trước cần cài gì thì mới quyết học hay không.
  if (mo.size) for (const b of rows) if (laBaiKhongTinh(b.lessonType)) mo.add(b.id);
  return mo;
}
