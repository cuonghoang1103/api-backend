import type { Metadata } from 'next';
import LearnPageClient from './LearnPageClient';
import ExamReturnBanner from './ExamReturnBanner';

export const dynamic = 'force-dynamic';
// Khách mở được trang này từ 22/12/2026, nhưng HTML máy chủ chỉ là khung ⇒ trang để tìm kiếm là /courses/<slug>.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function LearnPageWrapper({ params }: { params: { slug: string } }) {
  // The /learn route was hanging in a permanent spinner because
  // the client component gated on a multi-source auth signal
  // (Zustand rehydrate + useSession + mounted flag) and one of
  // those signals could stay 'false' indefinitely — typically
  // when the httpOnly backend_token cookie is present but the
  // localStorage copy of the Zustand user object is missing
  // (e.g. user opened a new tab in incognito, or the store
  // was wiped). In that case isAuthReady never flipped true
  // and the effect never called loadCourse.
  //
  // Fix: do the auth check on the server. We read the
  // backend_token httpOnly cookie directly — that's the same
  // cookie the API client already sends, so its presence
  // is the source of truth. If the cookie is missing we
  // redirect to /login with a callback. If it is present we
  // hand off to the client component, which can rely on the
  // API client to surface 401s itself without needing the
  // dual auth signal.
  //
  // 22/12/2026: khách KHÔNG còn bị đẩy sang /login ở đây — bài "Học thử" mở được không cần tài khoản. Máy chủ API quyết
  // khách thấy gì; LearnPageClient hiện ổ khoá + mời đăng nhập cho bài khác, và tự chuyển sang /login khi khoá không có
  // bài học thử nào.
  return (
    <>
      <ExamReturnBanner />
      <LearnPageClient slug={params.slug} />
    </>
  );
}
