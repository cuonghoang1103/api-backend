'use client';

/**
 * CuongMini trong trang /chat và vài nơi cũ. Từ 24/12/2026 cả web dùng MỘT CuongMini (components/cuongmini/CuongMiniRobot.tsx);
 * tệp này chỉ giữ tên và tham số cũ để các nơi đang gọi không phải đổi.
 */
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

export function CuongMiniPanda({ size = 32, state = 'idle', className = '', title }: {
  size?: number;
  state?: 'idle' | 'thinking' | 'writing' | 'still';
  className?: string;
  /** Có tiêu đề ⇒ là ảnh có nghĩa (role=img); không ⇒ trang trí (aria-hidden). */
  title?: string;
}) {
  return <CuongMiniRobot size={size} mood={state === 'thinking' ? 'nghi' : state === 'writing' ? 'noi' : 'thuong'} tinh={state === 'still' || (state === 'idle' && size < 40)} className={className} title={title} />;
}

/** Chữ "CuongMini": "Cuong" màu chữ, "Mini" màu thương hiệu, kèm nhãn nhỏ tuỳ chọn. */
export function CuongMiniWordmark({ size = 19, badge }: { size?: number; badge?: string }) {
  return (
    <span className="cmw" style={{ fontSize: size }}>
      <span className="cmw-a">Cuong</span><span className="cmw-b">Mini</span>
      {badge && <span className="cmw-badge">{badge}</span>}
    </span>
  );
}
