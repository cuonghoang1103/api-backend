/**
 * LUẬT LẬP CHỈ MỤC trang giáo trình `/courses/<khoá>/giao-trinh/<bài>` — MỘT chỗ duy nhất (24/12/2026). Thẻ robots của trang,
 * sitemap-giao-trinh.xml và mục "Đọc từng bài" ở trang khoá đều hỏi `duocLapChiMuc` ⇒ không bao giờ nộp một trang noindex.
 *
 * Chỉ quyết Google có được lập chỉ mục phần KHÁCH vốn đã đọc được hay không; KHÔNG mở thêm quyền xem. Khách ở trang này thấy
 * phần đọc của bài; mô phỏng và lệnh cần đăng nhập (trừ bài học thử), và Google thấy y hệt khách.
 * Mỗi ngôn ngữ một địa chỉ (lib/diaChiNgonNgu.ts) và được xét RIÊNG: bản Anh đủ chữ không kéo bản Việt lên cùng, và ngược lại.
 * THUẦN, có test. Muốn nới/siết thì sửa ở đây.
 */
import { khoaDu100 } from '@/lib/khoaDu100';
import { duongGiaoTrinh, type NgonDiaChi } from '@/lib/diaChiNgonNgu';

export const SO_CHU_TOI_THIEU = 1500;

export interface BaiXetChiMuc {
  khoa: string; slug: string | null;
  /** Nguyên "EN|||VI" như trong kho: soát cả hai thứ tiếng. */
  ten: string; chuong: string;
  /** `lessons.lesson_type`. */
  loai: string;
  /** Khoá đang miễn phí (chế độ hiệu lực, không phải cột CSDL). API chỉ trả khoá/bài công khai nên không xét lại ở đây. */
  mienPhi: boolean;
  /** Từng bản ngôn ngữ CÓ THẬT của bài: số chữ khách đọc được (backend đo, `soChuKhach`). Thiếu khoá = bài chưa có bản đó. */
  ban?: Partial<Record<NgonDiaChi, { soChu: number; dangSoan: boolean }>>;
}

const LOAI_BO = new Set(['QUIZ', 'EXAM', 'TEST', 'SOLUTION', 'TOOLKIT']);
/** Đề thi, chữa đề, trang danh mục tài liệu. Slug tiếng Việt không dấu: `chua` một mình là "chưa" nên phải đi kèm đề/bài. */
const SLUG_DE = /(?:^|-)(?:quiz|exam|[fp]e\d*|pt\d*|de-thi|thi-(?:cuoi|thu)|chua-(?:de|tron|bai)|on-thi|luyen-(?:de|thi)|dap-an|tai-lieu-tham-khao)(?:-|$)/;
// Không dùng \b cạnh chữ có dấu: với JavaScript "đ", "ề" không phải ký tự từ. `[^\p{L}]*` ở đầu bỏ qua số bài và biểu tượng.
const TEN_DE = /^[^\p{L}]*(?:FE|PE|PT)\d*(?!\p{L})|(?<!\p{L})(?:(?:FE|PE|PT)\d*\s+(?:drill|paper|exam|review|practice|test)|(?:final|practical|mock|progress|past)\s+(?:exam|test|paper)s?|quiz|exam (?:drills?|prep)|thi (?:cuối|thử|thực hành)|đề thi|chữa (?:trọn )?đề|đáp án)(?!\p{L})/iu;
const CHUONG_DE = /^[^\p{L}]*(?:FE|PE|PT\d*|exams?|final exam|practical exam|exam prep\p{L}*|assessments?|đề thi|ôn thi|luyện thi|thi cuối|chữa trọn đề)(?!\p{L})/iu;

/** Bài đề thi / chữa đề / kiểm tra / tài liệu — không phải bài giảng để tìm trên Google. */
export const laBaiDe = (b: Pick<BaiXetChiMuc, 'loai' | 'slug' | 'ten' | 'chuong'>): boolean =>
  LOAI_BO.has(b.loai.toUpperCase()) || SLUG_DE.test(b.slug ?? '') || b.ten.split('|||').some((x) => TEN_DE.test(x)) || b.chuong.split('|||').some((x) => CHUONG_DE.test(x));

export type LyDoKhong = 'khoa-chua-xong' | 'khong-mien-phi' | 'chua-co-ban' | 'dang-soan' | 'bai-de' | 'it-chu';
/** null = được lập chỉ mục. */
export function lyDoKhongLapChiMuc(b: BaiXetChiMuc, ngon: NgonDiaChi): LyDoKhong | null {
  if (!khoaDu100(b.khoa)) return 'khoa-chua-xong';
  if (!b.mienPhi) return 'khong-mien-phi';
  const ban = b.ban?.[ngon];
  if (!b.slug || !ban) return 'chua-co-ban';
  if (ban.dangSoan) return 'dang-soan';
  if (laBaiDe(b)) return 'bai-de';
  return ban.soChu >= SO_CHU_TOI_THIEU ? null : 'it-chu';
}
export const duocLapChiMuc = (b: BaiXetChiMuc, ngon: NgonDiaChi): boolean => lyDoKhongLapChiMuc(b, ngon) === null;

const SITE = 'https://cuongthai.com';
export const urlGiaoTrinh = (khoa: string, bai: string, ngon: NgonDiaChi) => `${SITE}${duongGiaoTrinh(khoa, bai, ngon)}`;

/**
 * hreflang của một bài: chỉ kê bản ĐƯỢC lập chỉ mục (trỏ tới trang noindex là cặp hỏng), và chỉ khi có đủ hai bản. Hai trang gọi
 * cùng hàm này với cùng dữ liệu ⇒ luôn trỏ qua lại đúng. `x-default` = địa chỉ chính (Anh).
 */
export function hreflangCua(b: BaiXetChiMuc): Record<'en' | 'vi' | 'x-default', string> | undefined {
  if (!duocLapChiMuc(b, 'en') || !duocLapChiMuc(b, 'vi')) return undefined;
  const en = urlGiaoTrinh(b.khoa, b.slug!, 'en');
  return { vi: urlGiaoTrinh(b.khoa, b.slug!, 'vi'), en, 'x-default': en };
}

/** HTML/markdown nhẹ ⇒ một câu mô tả, cắt ở ranh giới từ. */
export function catCau(h: string | null | undefined, max = 160): string {
  const t = (h ?? '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const c = t.slice(0, max - 1); const i = c.lastIndexOf(' ');
  return `${(i > 60 ? c.slice(0, i) : c).replace(/[\s,;:.–—-]+$/, '')}…`;
}
