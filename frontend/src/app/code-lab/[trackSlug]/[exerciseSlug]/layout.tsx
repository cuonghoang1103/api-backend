import type { Metadata } from 'next';
import { pickLang } from '@/lib/utils';
import { layDe } from '../../_mayChu';

/**
 * Thẻ SEO cho MỘT bài tập Code Lab.
 *
 * ─── VÌ SAO FILE NÀY TỒN TẠI (23/08/2026) ────────────────────────────────────
 * Trước file này, cả ~12.500 trang bài tập cùng thừa metadata
 * của layout gốc — nghĩa là mọi bài đều mang đúng một tiêu đề:
 *
 *     "CuongThai — Portfolio, Academy & E-commerce with AI"
 *
 * Đó là lý do đưa chúng vào sitemap trước đây sẽ phản tác dụng: Google nhận
 * 12.500 URL trùng tiêu đề, trùng mô tả, không có canonical riêng — dấu hiệu
 * kinh điển của trang rác, và nó sẽ gộp hoặc bỏ qua gần hết. Có tiêu đề riêng
 * TRƯỚC, rồi mới nộp sitemap; ngược lại là tự làm hỏng.
 *
 * Cùng khuôn với `../layout.tsx` (metadata cho track), kể cả phần og:url —
 * thiếu nó thì mọi link chia sẻ qua Messenger đều mở về trang chủ.
 *
 * Từ 24/12/2026 `page.tsx` là server component; thẻ meta và trang dùng CHUNG một lời gọi (`layDe`, `?dem=0` ⇒ không
 * tính lượt xem). Chờ đủ cả đề ở đây còn có tác dụng: Next chỉ gửi byte đầu sau khi metadata xong ⇒ lúc đó đề đã có sẵn
 * và nằm thẳng trong HTML, không phải khối ẩn chờ JavaScript ghép vào.
 */
const SITE_URL = 'https://cuongthai.com';

/** HTML → một câu mô tả phẳng. Cắt ở ranh giới TỪ để không đứt giữa chữ. */
function toDescription(html: string | null | undefined, max = 155): string {
  const text = (html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export async function generateMetadata(
  { params }: { params: Promise<{ trackSlug: string; exerciseSlug: string }> },
): Promise<Metadata> {
  const { trackSlug, exerciseSlug } = await params;
  let url = `${SITE_URL}/code-lab/${trackSlug}/${exerciseSlug}`;

  // Bản lùi: tra cứu hỏng thì tiêu đề vẫn phải KHÁC NHAU giữa các bài, nên lấy
  // slug ra dùng. Một tiêu đề chung cho cả 12.500 trang chính là thứ file này
  // sinh ra để chấm dứt.
  let title = `${exerciseSlug} — Code Lab`;
  let description =
    'A coding problem with a clear brief, input/output examples, step-by-step hints and a solution on CuongThai Code Lab.';

  const { de, trangThai } = await layDe(exerciseSlug);
  // Xem ../layout.tsx: chỉ noindex khi backend nói ĐÚNG "không có"; lỗi tạm thì giữ bản lùi.
  if (trangThai === 'khong-co') return { title: 'Exercise not found — Code Lab', robots: { index: false, follow: false } };
  if (de) {
    // Bài mở dưới slug môn khác vẫn chỉ có MỘT địa chỉ chính.
    if (de.track?.slug) url = `${SITE_URL}/code-lab/${de.track.slug}/${de.slug}`;
    const trackName = de.track?.name;
    const ten = pickLang(de.title, 'en');
    title = trackName ? `${ten} — ${trackName}` : `${ten} — Code Lab`;
    description =
      toDescription(pickLang(de.problemHtml, 'en')) ||
      // Không có đề bài dạng HTML thì dựng một câu từ metadata — vẫn riêng
      // cho từng bài, vẫn hơn câu chung ở trên.
      [de.module?.name, trackName, de.language, de.difficulty]
        .filter(Boolean)
        .join(' · ') ||
      description;
  }

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { url, title, description, type: 'article' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default function ExerciseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
