/** Khoá của tôi (22/12/2026) — phần THUẦN: link "học tiếp" và trạng thái thẻ, chỉ từ dữ liệu `GET /courses/my` có sẵn. */
import type { Enrollment } from '@/types';

type Muc = Pick<Enrollment, 'courseSlug' | 'lastLessonSlug' | 'lastLessonId' | 'lastLessonTitle' | 'progressPercent' | 'status'>;

/** Thẳng vào bài mở gần nhất. Ưu tiên slug (id đổi sau mỗi lần seed lại khoá); chưa mở bài nào ⇒ trang giới thiệu khoá. */
export function duongHocTiep(e: Muc): string {
  const goc = `/courses/${e.courseSlug}`;
  if (e.lastLessonSlug) return `${goc}/learn?lessonSlug=${encodeURIComponent(e.lastLessonSlug)}`;
  if (e.lastLessonId) return `${goc}/learn?lessonId=${e.lastLessonId}`;
  return goc;
}

export type TrangThaiHoc = 'xong' | 'dang' | 'da-mo' | 'chua';

/** `da-mo` = đã mở ít nhất một bài nhưng chưa đánh dấu xong bài nào ⇒ 0% là đúng, "chưa bắt đầu" thì không. */
export function trangThaiHoc(e: Muc): TrangThaiHoc {
  if (e.status === 'COMPLETED' || e.progressPercent === 100) return 'xong';
  if (e.status === 'IN_PROGRESS' || e.progressPercent > 0) return 'dang';
  return e.lastLessonId || e.lastLessonTitle ? 'da-mo' : 'chua';
}
