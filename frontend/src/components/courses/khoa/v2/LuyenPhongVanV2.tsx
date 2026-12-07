import Link from 'next/link';
import { ArrowRight, Swords } from 'lucide-react';

/**
 * Lối vào khu "Luyện phỏng vấn" (/code-lab/phong-van, 07/12/2026) từ trang khoá thuật toán.
 * Cùng khuôn thẻ với PhongLabV2. Khoá không có trong bảng ⇒ không vẽ gì.
 */
const KHOA_PHONG_VAN: Record<string, string> = {
  'dsa-interview': '',
  // CSD201 — bộ đề Java tự chấm cũng nằm trong khu phỏng vấn (tab CSD201)
  'data-structures-and-algorithms': '?bo=csd201-practice',
};

export function LuyenPhongVanV2({ slug, locale }: { slug: string; locale: 'vi' | 'en' }) {
  if (!(slug in KHOA_PHONG_VAN)) return null;
  const en = locale === 'en';
  return (
    <Link
      href={`/code-lab/phong-van${KHOA_PHONG_VAN[slug]}`}
      className="group ct-anim flex items-start gap-4 rounded-ct-lg border border-ct-border bg-ct-surface p-4 transition-colors duration-[120ms] ease-ct hover:border-ct-border-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
    >
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-ct-md bg-ct-accent-soft text-ct-accent-text">
        <Swords size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-ct-caption uppercase tracking-[0.04em] text-ct-text-3">
          {en ? 'Interview practice' : 'Luyện phỏng vấn'}
        </span>
        <span className="mt-0.5 block text-ct-h4 font-semibold text-ct-text">
          {en ? 'LeetCode-style problem list, daily problem & streak' : 'Danh sách đề kiểu LeetCode, bài mỗi ngày & chuỗi ngày'}
        </span>
        <span className="mt-1 block text-ct-sm text-ct-text-2">
          {en
            ? 'Practise by pattern — hash map, two pointers, trees, graphs, DP — with an in-browser grader and your own progress.'
            : 'Luyện theo dạng — hash map, hai con trỏ, cây, đồ thị, quy hoạch động — máy chấm chạy trong trình duyệt, lưu tiến độ của bạn.'}
        </span>
      </span>
      <ArrowRight
        size={16}
        aria-hidden="true"
        className="mt-1 shrink-0 text-ct-text-3 transition-[color,transform] duration-[120ms] ease-ct group-hover:translate-x-0.5 group-hover:text-ct-accent-text motion-reduce:transition-none motion-reduce:transform-none"
      />
    </Link>
  );
}
