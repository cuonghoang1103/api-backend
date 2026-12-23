/**
 * Tên khoá: "EN" hoặc "EN|||VI" đủ đúng hai vế (trang khoá, SEO, sơ đồ đọc bằng pickLang). Một luật cho cả course-seed.mjs lẫn
 * course-content-check.mjs: hai bản chép tay từng lệch nhau, bộ kiểm báo đỏ thứ mà seed đã nhận.
 * Trả câu báo lỗi, hoặc null khi hợp lệ.
 */
export function loiTenKhoa(title) {
  if (typeof title !== 'string' || !title.includes('|||')) return null;
  const ve = title.split('|||');
  return ve.length === 2 && ve.every((x) => x.trim()) ? null : 'course.title có "|||" thì phải đủ đúng hai vế "EN|||VI".';
}
