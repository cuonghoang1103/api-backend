import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, AuthResponse } from '@/types';
import { ssrSafeStorage } from './ssrSafeStorage';
import { quenHetLuotGoi } from '@/lib/gopLuotGoi';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrated: boolean;
  setAuth: (auth: AuthResponse) => void;
  updateUser: (user: User) => void;
  updateProfile: (data: {
    username?: string;
    email?: string;
    avatarUrl?: string;
    bio?: string;
    fullName?: string;
    displayName?: string;
    gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
    birthYear?: number | null;
    phone?: string | null;
    socialLinks?: Record<string, string> | null;
  }) => void;
  /** `veTrang`: trang chuyển tới sau khi xoá phiên (mặc định `/login`) — `hetPhien.ts` dùng để kèm `?error=session_expired&redirect=…`. */
  logout: (veTrang?: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      isHydrated: false,

      setAuth: (auth) => {
        const userObj: User = {
          id: auth.userId,
          username: auth.username,
          email: auth.email,
          displayName: auth.username,
          avatarUrl: auth.avatarUrl,
          roles: auth.roles || [auth.role],
          enabled: true,
          accountNonLocked: true,
          createdAt: new Date().toISOString(),
        };

        if (typeof window !== 'undefined') {
          // Store user in localStorage for client-side auth checks
          localStorage.setItem('user', JSON.stringify(userObj));
          window.dispatchEvent(new CustomEvent('auth-changed', { detail: { action: 'login', user: userObj } }));
          // Play the "login" sound. Lazy-imported so users who have
          // never logged in don't pay the Web Audio + IndexedDB
          // module-load cost. The sound service itself checks the
          // user's master/sound-kind toggles before actually playing.
          import('@/lib/sound').then(({ playSound }) => {
            playSound('login');
          }).catch(() => { /* ignore */ });
        }

        quenHetLuotGoi();
        set({ user: userObj, token: null, isAuthenticated: true, isLoading: false });
      },

      updateUser: (user) => set({ user }),

      updateProfile: (data) =>
        set((state) => {
          const nextUser = state.user ? { ...state.user, ...data } : null;

          if (typeof window !== 'undefined' && nextUser) {
            localStorage.setItem('user', JSON.stringify(nextUser));
            window.dispatchEvent(new CustomEvent('auth-changed', {
              detail: {
                action: 'profile-refreshed',
                user: nextUser,
                roles: nextUser.roles ?? [],
              },
            }));
          }

          return { user: nextUser };
        }),

      /**
       * Logout — full security wipe per spec.
       * 1. Call backend to destroy server session cookie
       * 2. Clear ALL auth cookies
       * 3. Wipe Zustand store state
       * 4. Clear React Query / TanStack Query cache
       * 5. Clear localStorage / sessionStorage
       * 6. Hard redirect to /login
       */
      logout: async (veTrang?: string) => {
        if (typeof window === 'undefined') {
          set({ user: null, token: null, isAuthenticated: false, isLoading: false, isHydrated: true });
          return;
        }

        // Capture the active user BEFORE we wipe state so we can
        // scope the IndexedDB cache clear to just their records.
        const prevUserId = get().user?.id;

        // 1. Hit backend logout endpoint to clear server-side session
        try {
          await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
        } catch {
          // ignore
        }

        // 2. Clear all auth cookies
        const cookies = ['token', 'auth_token', 'userId', '__auth__', 'backend_token', 'admin_role'];
        cookies.forEach((name) => {
          document.cookie = `${name}=; path=/; max-age=0; SameSite=Strict`;
        });

        // 3. Dispatch auth-changed event
        window.dispatchEvent(new CustomEvent('auth-changed', { detail: { action: 'logout' } }));

        // 4. Tear down the messaging store BEFORE clearing local
        //    state. This closes the socket, drops all cached
        //    threads/messages/typing/presence, and resets the
        //    flags that gate the boot effect on /messages.
        //    Without this, after a hard-nav re-login the next
        //    user could inherit a stale `threadsLoaded: true`
        //    flag pointing at the previous user's now-empty
        //    inbox, and the /messages boot effect would skip
        //    loadThreads() — leaving them with no thread list.
        try {
          const { useMessagingStore } = await import('./messagingStore');
          await useMessagingStore.getState().shutdown();
        } catch {
          // ignore — best effort; the hard nav below will reset
          // the JS context anyway, but a clean shutdown here keeps
          // state coherent for any code path that observes the
          // store between now and the navigation.
        }

        // 5. Clear Zustand state
        quenHetLuotGoi();
        set({ user: null, token: null, isAuthenticated: false, isLoading: false, isHydrated: true });

        // 6. Clear localStorage / sessionStorage
        localStorage.clear();
        sessionStorage.clear();

        // 6b. Wipe the per-user message cache so the next user
        // on a shared device doesn't see the previous user's
        // chat history appear from IndexedDB on next login.
        try {
          if (prevUserId != null) {
            const { clearForUser } = await import('@/lib/messageCache');
            await clearForUser(prevUserId);
          }
        } catch {
          // ignore — best effort
        }

        // 7. Hard redirect — purges all client-side state buffers
        window.location.href = veTrang || '/login';
      },

      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => ssrSafeStorage),
      partialize: (state) => ({
        user: state.user,
        // NOTE: token is NOT persisted to localStorage.
        // The JWT lives only in the httpOnly backend_token cookie.
        // API calls are authenticated via the cookie through the /api/v1 proxy route.
        // Persisting the token in localStorage is an XSS attack vector.
        isAuthenticated: state.isAuthenticated,
      }),
      // 14/11/2026: KHÔNG lật cờ trong `onRehydrateStorage` nữa. Với
      // localStorage (đồng bộ), persist nạp xong NGAY TRONG `create()` —
      // lúc đó `useAuthStore` chưa được gán ⇒ `useAuthStore.setState` ném
      // ReferenceError, nhánh catch ném lần nữa, lỗi bị nuốt trong promise
      // của persist ⇒ `isHydrated` kẹt false, `isLoading` kẹt true (trang
      // "Đang tải…" mãi; nhiều trang phải tự chế đồng hồ an toàn để né).
      // Lật cờ ở `markHydrated()` bên dưới, sau khi `create()` đã trả về.
    }
  )
);

/** Lật cờ sau khi persist nạp xong `user` / `isAuthenticated` từ localStorage. */
function markHydrated() {
  const hasUser = useAuthStore.getState().user != null;
  useAuthStore.setState({
    isHydrated: true,
    isLoading: false,
    // Lấy `isAuthenticated` theo user đã nạp để hook dashboard thấy đúng
    // userId ngay sau khi nạp (không rơi vào nhánh 'guest').
    isAuthenticated: hasUser,
  });
}

if (typeof window !== 'undefined') {
  if (useAuthStore.persist.hasHydrated()) markHydrated();
  else useAuthStore.persist.onFinishHydration(markHydrated);
}
