'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useKhongGian } from './kho';

/** Nạp kho theo người đang đăng nhập (đổi tài khoản thì nạp lại). */
export function useNapKhongGian(): boolean {
  const uid = useAuthStore((s) => (s.isAuthenticated ? s.user?.id ?? null : null)), san = useAuthStore((s) => s.isHydrated);
  useEffect(() => { if (san) void useKhongGian.getState().nap(uid ? Number(uid) : null); }, [san, uid]);
  return useKhongGian((s) => s.napXong);
}
