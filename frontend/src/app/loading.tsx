// Khung chờ chung khi chuyển trang (route chưa có loading.tsx riêng) — 21/12/2026.
// Trước: vòng quay tím giữa màn hình trống ⇒ mỗi lần bấm menu là cả trang "chớp" sang màn chờ. Nay: thanh tiến trình
// mảnh dưới thanh trên + khung xương nhạt đúng nhịp một trang nội dung (tiêu đề, đoạn, lưới thẻ) ⇒ chuyển trang êm,
// không nhảy bố cục. Kiểu `.ct-skel` / `.ct-thanh-tai` ở styles/ui-v3.css (tự tắt chuyển động khi reduced-motion).
export default function RootLoading() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }} aria-busy="true" aria-label="Đang tải">
      <div className="ct-thanh-tai" aria-hidden />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 lg:px-8" aria-hidden>
        <span className="ct-skel h-4 w-28 rounded-full" />
        <span className="ct-skel mt-4 h-9 w-[26rem] max-w-full rounded-lg" />
        <span className="ct-skel mt-3 h-4 w-[34rem] max-w-full" />
        <span className="ct-skel mt-2 h-4 w-[22rem] max-w-full" />
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-card)' }}>
              <span className="ct-skel aspect-video w-full rounded-none" />
              <div className="space-y-2 p-4">
                <span className="ct-skel h-4 w-2/3" />
                <span className="ct-skel h-3 w-full" />
                <span className="ct-skel h-3 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
