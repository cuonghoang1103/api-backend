'use client';

import { SessionProvider } from 'next-auth/react';
import { boTinTuMinh } from '@/lib/nhipMoTrang';

// Trước khi SessionProvider mở kênh: tab này không tự nghe tin của chính nó (WEB-41).
if (typeof window !== 'undefined') boTinTuMinh(window);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  // Không hỏi lại /api/auth/session mỗi lần quay về tab (WEB-41): đăng xuất ở tab khác đã báo qua BroadcastChannel,
  // còn phiên hết hạn do interceptor 401 (lib/hetPhien.ts) lo.
  return <SessionProvider refetchOnWindowFocus={false}>{children}</SessionProvider>;
}
