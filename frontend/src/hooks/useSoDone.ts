'use client';

import { useEffect, useState } from 'react';
import { khoaDu100, type KhoaDu100 } from '@/lib/khoaDu100';
import { useAuthStore } from '@/store/authStore';

const KHONG_CO = (): null => null;

/**
 * Sổ DONE (xanh/đỏ, "giọng mới", ngày kiểm) là trạng thái LÀM khoá — CHỈ admin thấy (WEB-27: người học đọc "Done" ở
 * khoá chưa mở thành "mình đã học xong"). Trả hàm tra sổ: người học luôn nhận null.
 * Quyền đọc sau khi gắn vào trang để HTML máy chủ và lần vẽ đầu khớp nhau.
 */
export function useSoDone(): (slug: string | null | undefined) => KhoaDu100 | null {
  const roles = useAuthStore((s) => s.user?.roles);
  const [gan, setGan] = useState(false);
  useEffect(() => setGan(true), []);
  const laAdmin = gan && (roles ?? []).some((r) => (r || '').replace('ROLE_', '').toUpperCase() === 'ADMIN');
  return laAdmin ? khoaDu100 : KHONG_CO;
}
