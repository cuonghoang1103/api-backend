import type { Metadata } from 'next';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { pickLang } from '@/lib/utils';

/**
 * Tên tab lúc vừa mở trang học = tên khoá; `LearnPageClient` đổi thành tên BÀI khi biết bài nào đang mở (bài chọn ở phía
 * trình duyệt). Trước 22/12/2026 trang này mang tên của trang danh sách: "Courses — Curriculum".
 */
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1/courses/${encodeURIComponent(params.slug)}?gon=1`, {
      headers: { accept: 'application/json' }, next: { revalidate: 300 }, signal: AbortSignal.timeout(2500),
    });
    const ten = res.ok ? pickLang((await res.json())?.data?.title, 'en') : '';
    if (ten) return { title: `${ten} | CuongThai` };
  } catch { /* máy chủ chậm ⇒ tên chung, client vẫn đặt tên bài sau */ }
  return { title: 'Lesson | CuongThai' };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
