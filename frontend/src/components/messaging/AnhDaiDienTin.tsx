'use client';

/**
 * Ảnh đại diện tròn dùng chung cho Tin nhắn: ảnh thật, hỏng ảnh ⇒ chữ cái đầu
 * trên nền màu ổn định theo tên; chấm xanh "đang hoạt động" nằm NGOÀI vùng cắt
 * tròn, viền theo màu nền chỗ đặt (`vien`). Ngoại tuyến KHÔNG vẽ gì (luật
 * riêng tư: chỉ chấm online, người dùng tắt được qua `show_active_status`).
 */
import { useState } from 'react';
import { mauChuCai } from '@/lib/tinNhan/chuDe';
import { cn } from '@/lib/utils';

export default function AnhDaiDienTin({
  src,
  ten,
  size = 40,
  online = false,
  vien = 'var(--ms-bg)',
  className,
}: {
  src?: string | null;
  ten: string;
  size?: number;
  online?: boolean;
  /** Màu vòng quanh chấm online — trùng nền chỗ đặt ảnh. */
  vien?: string;
  className?: string;
}) {
  const [loi, setLoi] = useState(false);
  const cham = Math.max(8, Math.round(size * 0.26));
  return (
    <span className={cn('relative inline-block shrink-0', className)} style={{ width: size, height: size }}>
      <span className="block h-full w-full overflow-hidden rounded-full">
        {src && !loi ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={ten} className="h-full w-full object-cover" onError={() => setLoi(true)} loading="lazy" />
        ) : (
          <span
            className="flex h-full w-full select-none items-center justify-center font-semibold text-white"
            style={{ background: mauChuCai(ten || '?'), fontSize: Math.round(size * 0.4) }}
            aria-label={ten}
          >
            {(ten || '?').trim().charAt(0).toUpperCase()}
          </span>
        )}
      </span>
      {online && (
        <span
          title="Đang hoạt động"
          data-testid="presence-online"
          className="absolute rounded-full"
          style={{
            width: cham,
            height: cham,
            right: Math.round(size * 0.01),
            bottom: Math.round(size * 0.01),
            background: 'var(--ms-online, #31a24c)',
            boxShadow: `0 0 0 ${size >= 48 ? 3 : 2}px ${vien}`,
          }}
        />
      )}
    </span>
  );
}
