/** Tên buổi, ngày tháng và nhãn tập của khu IELTS theo ngôn ngữ giao diện. Bản tiếng Việt giữ nguyên chữ của khoá. */
import type { Course } from '@/components/sach-hoc/course';
import { fmtDate, WEEKDAYS } from '@/components/sach-hoc/lichHoc';

type Lg = 'vi' | 'en';
const THU = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const THANG = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Ngày 3" · "Day 3"; `giua` = đứng giữa câu tiếng Việt nên viết thường. */
export function tenBuoi(lg: Lg, course: Course, n: number, giua = false): string {
  if (lg === 'en') return `Day ${Number(course.dayNum(n))}`;
  return giua ? course.dayName(n).toLowerCase() : course.dayName(n);
}
/** Bảy thứ trong tuần, bắt đầu từ Chủ nhật. */
export const cacThu = (lg: Lg) => (lg === 'en' ? THU : WEEKDAYS);
/** "T4, 23/12" · "Wed 23 Dec". */
export function ngayThang(lg: Lg, iso: string): string {
  if (lg === 'vi') return fmtDate(iso);
  const [y, m, d] = iso.split('-').map(Number);
  return `${THU[new Date(y, m - 1, d).getDay()]} ${d} ${THANG[m - 1]}`;
}
/** Số thập phân: dấu phẩy trong tiếng Việt, dấu chấm trong tiếng Anh. */
export const soLe = (lg: Lg, x: number) => (lg === 'en' ? String(x) : String(x).replace('.', ','));
/** Dòng band của một tập: "Mất gốc → 4.0" · "Beginner → 4.0". */
export const bandTap = (lg: Lg, mota: string) => { const t = mota.split(' · ')[0]; return lg === 'en' ? t.replace('Mất gốc', 'Beginner') : t; };
/** "Tra cứu Tập 2: công thức" → "Book 2 reference: formulas". */
export const tenTraCuu = (ten: string) => ten
  .replace(/^Tra cứu( Tập (\d+))?: /, (_m, _t, n?: string) => (n ? `Book ${n} reference: ` : 'Reference: '))
  .replace('toàn bộ công thức', 'all formulas').replace('toàn bộ từ vựng', 'all vocabulary').replace(/công thức$/, 'formulas').replace(/từ vựng$/, 'vocabulary');
