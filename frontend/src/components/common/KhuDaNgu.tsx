'use client';

import type { ReactNode } from 'react';
import { useTranslation } from '@/context/LocaleContext';

/** Khung của khu dùng `dn` (lib/dichKhu): chờ biết ngôn ngữ rồi mới vẽ, để HTML máy chủ không lệch với trình duyệt. */
export default function KhuDaNgu({ children }: { children: ReactNode }) {
  const { isLoaded } = useTranslation();
  if (!isLoaded) return <div className="min-h-[60vh]" aria-busy="true" />;
  return <>{children}</>;
}
