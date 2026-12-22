'use client';
import { useTieng } from './chung';
import { CO_DAU } from './so';

/** Dòng nhỏ cho người dùng giao diện EN: lời giảng `chu` ngay bên dưới mới chỉ có tiếng Việt. Giao diện VI, hay lời giảng không phải tiếng Việt ⇒ không hiện gì. */
export function GhiChuTiengViet({ chu, className = 'mb-2 text-xs text-text-muted' }: { chu?: string | null; className?: string }) {
  return useTieng() === 'vi' || !chu || !CO_DAU.test(chu) ? null : <p className={className}>This explanation is in Vietnamese for now.</p>;
}
