/**
 * Bài phụ trợ KHÔNG tính vào tiến độ (23/12/2026): bài "🧰 Bộ công cụ" (`lesson_type = 'TOOLKIT'`, bộ seed chèn từ
 * content/bo-cong-cu/, xem scripts/lib/bo-cong-cu.mjs). Nó được thêm vào khoá người học đang học dở hoặc đã xong, nên phải
 * đứng ngoài CẢ mẫu số (tổng bài) lẫn tử số (bài đã xong) — không thì ai đã 100% sẽ tụt và mất điều kiện chứng nhận.
 * `lesson_type` là cột chữ tự do ⇒ không cần migration.
 */
export const LOAI_BAI_KHONG_TINH = 'TOOLKIT';
/** Dùng trong `where` của prisma.lesson. */
export const BAI_TINH_TIEN_DO = { lessonType: { not: LOAI_BAI_KHONG_TINH } } as const;
/** Bài TÍNH vào tiến độ của một khoá: thuộc khoá, đã xuất bản, không phải bài phụ trợ. Phần trăm, "xong khoá" và điều kiện chứng nhận dùng CHUNG. */
export const baiTinhCuaKhoa = (courseId: number) => ({ section: { courseId }, isPublished: true, ...BAI_TINH_TIEN_DO });
export const laBaiKhongTinh = (loai: string | null | undefined): boolean => loai === LOAI_BAI_KHONG_TINH;
