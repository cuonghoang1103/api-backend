'use client';

import { useSyncExternalStore, type ReactNode } from 'react';

const khongDoi = () => () => {};

/**
 * Khung cho khu RIÊNG TƯ dùng `dn` (lib/dichKhu): chờ gắn xong mới vẽ, để khỏi nháy tiếng Anh và để editor mở một lần với đúng
 * ngôn ngữ. HTML máy chủ KHÔNG có nội dung ⇒ đừng dùng cho trang cho máy tìm kiếm đọc (/cv).
 */
export default function KhuDaNgu({ children }: { children: ReactNode }) {
  const daGan = useSyncExternalStore(khongDoi, () => true, () => false);
  if (!daGan) return <div className="min-h-[60vh]" aria-busy="true" />;
  return <>{children}</>;
}
