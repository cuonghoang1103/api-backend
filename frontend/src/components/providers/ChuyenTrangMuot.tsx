'use client';

/**
 * Chuyển trang mượt (21/12/2026): mỗi lần đổi đường dẫn, vùng nội dung `main.app-main` hiện dần 180 ms (opacity
 * 0,35 → 1) thay vì thay phắt. Dùng Web Animations API trên chính `<main>` — KHÔNG bọc thêm thẻ quanh trang (một thẻ
 * bọc sẽ phá các trang dùng flex/h-full con trực tiếp của main) và KHÔNG dùng transform (transform tạo khối chứa mới
 * cho phần tử `position: fixed` bên trong trang ⇒ hộp thoại sẽ nhảy). Chỉ dưới ui-v2; tắt khi prefers-reduced-motion.
 * Lần tải đầu không chạy (trang vừa vẽ xong, không có gì để "chuyển").
 */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function ChuyenTrangMuot() {
  const pathname = usePathname();
  const lanDau = useRef(true);
  useEffect(() => {
    if (lanDau.current) { lanDau.current = false; return; }
    if (!document.documentElement.classList.contains('ui-v2')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = document.querySelector<HTMLElement>('main.app-main');
    main?.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
  }, [pathname]);
  return null;
}
