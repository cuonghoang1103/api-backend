'use client';

import { SessionProvider } from 'next-auth/react';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  // Không hỏi lại /api/auth/session mỗi lần quay về tab (WEB-41): đăng xuất ở tab khác đã báo qua BroadcastChannel,
  // còn phiên hết hạn do interceptor 401 (lib/hetPhien.ts) lo.
  return <SessionProvider refetchOnWindowFocus={false}>{children}</SessionProvider>;
}
