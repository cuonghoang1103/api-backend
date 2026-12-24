'use client';
/**
 * Link cho thẻ trong danh sách dài (24/12/2026). `<Link>` của Next tải trước trang đích ngay khi thẻ HIỆN RA: cuộn một lượt /courses là 60 yêu cầu về
 * máy chủ và 216 lần React chạy (570 ms ở máy chậm). `prefetch={false}` thì tắt cả lúc rê chuột (Next 14, App Router) nên bấm chậm hẳn.
 * Ở đây: thẻ hiện ra thì không làm gì; con trỏ dừng ở thẻ 70 ms, ngón tay chạm vào, hoặc tiêu điểm bàn phím tới thì mới tải trước.
 */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { forwardRef, useEffect, useRef, type ComponentProps } from 'react';

type P = Omit<ComponentProps<typeof Link>, 'prefetch'>;
export const LinkThe = forwardRef<HTMLAnchorElement, P>(function LinkThe({ href, onPointerEnter, onPointerLeave, onTouchStart, onFocus, ...con }, ref) {
  const router = useRouter(); const hen = useRef(0); const da = useRef(''); const dich = typeof href === 'string' ? href : href.pathname ?? '';
  const tai = () => { if (!dich.startsWith('/') || da.current === dich) return; da.current = dich; try { router.prefetch(dich); } catch { /* tải trước hỏng thì bấm vẫn chạy */ } };
  useEffect(() => () => window.clearTimeout(hen.current), []);
  return <Link ref={ref} href={href} prefetch={false} {...con}
    onPointerEnter={(e) => { onPointerEnter?.(e); if (e.pointerType === 'mouse') { window.clearTimeout(hen.current); hen.current = window.setTimeout(tai, 70); } }}
    onPointerLeave={(e) => { onPointerLeave?.(e); window.clearTimeout(hen.current); }}
    onTouchStart={(e) => { onTouchStart?.(e); tai(); }} onFocus={(e) => { onFocus?.(e); if (e.currentTarget.matches(':focus-visible')) tai(); }} />;
});
