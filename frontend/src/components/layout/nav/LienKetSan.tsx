/**
 * Liên kết của menu chính, nằm sẵn trong HTML máy chủ (24/12/2026).
 *
 * `SiteNav` chỉ dựng ở trình duyệt (bọc trong ClientOnly) và mỗi nhóm menu chỉ tải khi rê chuột ⇒ HTML gốc của mọi trang
 * không có lấy một `<a href="/courses">`; Search Console báo /courses "không phát hiện trang nào liên kết tới". Khối này đứng
 * vào chỗ SiteNav cho tới khi trang chạy rồi bị thay, và luôn ẩn ⇒ người dùng không thấy gì khác.
 * Chỉ để trang công khai có mặt trong menu thật (`navTree.ts`, có test so); tên viết tiếng Anh như HTML mặc định của web.
 */
export const LIEN_KET_SAN: ReadonlyArray<readonly [string, string]> = [
  ['/about', 'About'], ['/courses', 'Courses'], ['/academy', 'Academy'], ['/roadmap', 'Roadmaps'], ['/exam', 'Exam room'],
  ['/code-lab', 'Code Lab'], ['/tu-dien-lenh', 'Command dictionary'], ['/algorithms', 'Algorithms'], ['/language', 'Languages'],
  ['/tech-trends', 'Tech Trends'], ['/projects', 'Projects'], ['/ai-templates', 'AI templates'], ['/download', 'Download'],
  ['/ct-work', 'CT Work'], ['/ct-courses', 'CT Courses'],
];

export default function LienKetSan() {
  return (
    <nav hidden aria-label="Main menu">
      {LIEN_KET_SAN.map(([href, ten]) => <a key={href} href={href}>{ten}</a>)}
    </nav>
  );
}
