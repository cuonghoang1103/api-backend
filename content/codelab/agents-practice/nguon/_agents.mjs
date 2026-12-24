/**
 * agents-practice — bộ dựng gọn (24/12/2026). Tệp "_" ⇒ bộ xuất bỏ qua. Mọi đề là Python thuần (loại `py`), dùng lại bộ dựng của
 * python-practice; chỉ thư viện chuẩn, mô hình trong đề là mô hình giả, không gọi mạng.
 * Mỗi đề BẮT BUỘC có ≥ 2 bài sai mẫu (phải trượt) và ≥ 1 bài đúng viết kiểu khác (phải đạt): bài học RAGLAB2412.
 */
import { ham as hamPy } from '../../python-practice/nguon/_py.mjs';

export function ham(s) {
  if (!(s.sai?.length >= 2) || !s.dung?.length) throw new Error(`${s.ten[0]}: cần ≥ 2 bài sai mẫu và ≥ 1 bài đúng viết kiểu khác`);
  if (!s.ca.some(([, , t]) => t?.mong !== undefined || t?.nem)) throw new Error(`${s.ten[0]}: chưa ca nào ghi kết quả mong đợi độc lập với lời giải`);
  const d = hamPy(s);
  d.the = ['agents', 'python'];
  // trang hiện gợi ý dưới dạng CHỮ THƯỜNG (ProblemCard: <p>{h}</p>) ⇒ không được có thẻ HTML
  const thuong = (t) => t.split(/(`[^`]*`)/).map((x) => (x.startsWith('`') ? x.slice(1, -1) : x.replace(/\*\*/g, ''))).join('');
  d.goiY = s.goiY.map(([en, vi]) => ({ en: thuong(en), vi: thuong(vi) }));
  return d;
}
/** Module = một bài học của khoá (slug = slug bài). */
export const modun = (slug, ten, de) => ({ slug, ten, khoa: 'ai-agents', baiHoc: slug, de });
