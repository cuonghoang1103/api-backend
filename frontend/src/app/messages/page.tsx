'use client';
import { laUiV2 } from '@/lib/uiV2';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SafeImage } from '@/components/ui/SafeImage';
import {
  Loader2,
  RefreshCcw,
  Wifi,
  WifiOff,
  AlertCircle,
  Check,
  CheckCheck,
  LogIn,
  MessageCircle,
  Headphones,
  ShieldOff,
  MoreHorizontal,
  ChevronLeft,
  Phone,
  Video,
  Info,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useMessagingStore } from '@/store/messagingStore';
import { motion, AnimatePresence } from 'framer-motion';
import ThreadList from '@/components/messaging/ThreadList';
import MessageList from '@/components/messaging/MessageList';
import MessageInput from '@/components/messaging/MessageInput';
import NicknamePopover from '@/components/messaging/NicknamePopover';
import ThreadHeaderMenu from '@/components/messaging/ThreadHeaderMenu';
import CuocGoiOverlay from '@/components/messaging/CuocGoiOverlay';
import BlockedUsersModal from '@/components/messaging/BlockedUsersModal';
import ChatInfoPanel from '@/components/messaging/ChatInfoPanel';
// (GalaxyBackground removed — messages now uses a soft, eye-friendly dark
//  backdrop instead of the busy dotted starfield.)
import { cn } from '@/lib/utils';
import { MAU_TOI } from '@/lib/tinNhan/mauToi';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import toast from 'react-hot-toast';

// iOS-like curve. ⚠️ framer-motion CHỈ nhận mảng 4 số — chuỗi CSS `cubic-bezier(...)`
// làm nó NÉM "Invalid easing type" ở bản dev (vỡ cả khung chat bên phải: AnimatePresence
// mode="wait" kẹt, không bao giờ dựng hội thoại mới) và lặng lẽ ra easing `undefined`
// ở bản production. Đo thật 14/10/2026 bằng scripts/messenger-realtime-e2e.mjs.
const IOS_SPRING: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function MessagesPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
      </div>
    }>
      <MessagesPageInner />
    </Suspense>
  );
}

function MessagesPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuthStore();
  const isConnected = useMessagingStore((s) => s.isConnected);
  const isConnecting = useMessagingStore((s) => s.isConnecting);
  const initError = useMessagingStore((s) => s.initError);
  const init = useMessagingStore((s) => s.init);
  const retry = useMessagingStore((s) => s.retryConnection);
  const currentThreadId = useMessagingStore((s) => s.currentThreadId);
  const currentThread = useMessagingStore((s) => s.currentThread);
  const closeThread = useMessagingStore((s) => s.closeThread);
  const getPresence = useMessagingStore((s) => s.getPresence);
  const startAdminThread = useMessagingStore((s) => s.startAdminThread);
  const openThread = useMessagingStore((s) => s.openThread);
  const [mounted, setMounted] = useState(false);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  // Desktop (xl+) Messenger-style details column; toggled by the ⓘ button
  // in the thread header. Open by default like facebook.com/messages.
  const [infoOpen, setInfoOpen] = useState(false);
  /** Bộ đếm số lần bấm nút gọi — xem ghi chú ở chỗ truyền `onGoi`. */
  const [lanBamGoi, setLanBamGoi] = useState(0);
  /** Bộ đếm RIÊNG cho nút gọi video — hai nút khác nhau, hai bộ đếm. */
  const [lanBamVideo, setLanBamVideo] = useState(0);
  // iOS on-screen keyboard: shrink the fixed-height shell so the composer
  // rides above the keyboard (the keyboard also covers the bottom nav, so
  // the shell reclaims that band while typing).
  const keyboardInset = useKeyboardInset();
  const blockedCount = useMessagingStore((s) => s.blockedUsers.length);

  const isAdmin = (auth.user?.roles ?? []).some(
    (r) => r.replace('ROLE_', '').toUpperCase() === 'ADMIN',
  );

  const handleStartAdmin = async () => {
    try {
      const id = await startAdminThread();
      await openThread(id);
    } catch {
      // The user is on an empty screen with no toast surface; the
      // ThreadList already shows this same banner with toasts wired
      // up. We swallow here so clicking from the empty state still
      // does the right thing (open the admin thread) without
      // duplicating the toast path.
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth gate
  useEffect(() => {
    if (!mounted) return;
    if (!auth.isAuthenticated) {
      // Preserve ?peer=... when bouncing to login so the user lands
      // back on the same conversation after authenticating.
      const peer = searchParams.get('peer');
      const next = peer ? `/messages?peer=${peer}` : '/messages';
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [mounted, auth.isAuthenticated, router, searchParams]);

  // Boot the socket + load threads.
  // Runs once on first authenticated mount. The socket itself
  // reconnects on transport failures; manual retry uses the
  // dedicated retry button.
  useEffect(() => {
    if (!mounted || !auth.isAuthenticated) return;
    let cancelled = false;
    (async () => {
      await init();
      if (cancelled) return;

      // CRITICAL: if the auth cookie is stale (e.g. the JWT was
      // invalidated by a password change or `roleVersion` bump),
      // `init()` will succeed in opening the socket — the socket
      // doesn't know about roleVersion — but the very first REST
      // call (loadThreads) will return 401. The store's loader
      // silently swallows that error, leaving the user staring
      // at an empty inbox with a green "Đang hoạt động" pill.
      // We need to actively probe /profile (which goes through
      // the same auth middleware) and, if it 401s, force a
      // logout so the user can re-authenticate.
      try {
        const probe = await fetch('/api/v1/profile', { credentials: 'include' });
        if (probe.status === 401 || probe.status === 403) {
          // Cookie is bad — log out and bounce to /login.
          await useAuthStore.getState().logout();
          return;
        }
      } catch {
        // Network error — let the socket reconnect logic handle it.
      }

      // Mirror any per-thread nicknames the user has set so the
      // sidebar shows the alias instead of the real username.
      try {
        await useMessagingStore.getState().loadNicknames();
      } catch {
        // ignore
      }
      // If still not connected after the first attempt, start a
      // single gentle background retry so the "Đang kết nối" state
      // does not sit there forever (e.g. cookie race after login).
      if (!useMessagingStore.getState().isConnected && !useMessagingStore.getState().isConnecting) {
        setTimeout(() => { if (!cancelled) retry(); }, 2500);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, auth.isAuthenticated]);

  // Optional: auto-open a thread if ?peer=<id> is set.
  // Wait until the socket has finished connecting — startUserThread
  // does a REST round-trip that's safer to issue once the store has
  // been initialised (avoids a race where the auto-open runs before
  // the auth probe above has had a chance to log us out).
  useEffect(() => {
    const peerId = searchParams.get('peer');
    if (!peerId || !auth.isAuthenticated) return;
    const pid = parseInt(peerId, 10);
    if (isNaN(pid)) return;
    let cancelled = false;
    const tryOpen = async () => {
      if (cancelled) return;
      try {
        const store = useMessagingStore.getState();
        const id = await store.startUserThread(pid);
        if (cancelled) return;
        await store.openThread(id);
      } catch (e) {
        console.warn('[messages] auto-open thread failed', e);
      }
    };
    // Run immediately; startUserThread is idempotent. If the socket
    // is still booting, the request will queue normally.
    tryOpen();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, auth.isAuthenticated, isConnected]);

  // Auto-open a specific thread when the page is loaded with
  // ?thread=N in the URL. The notification bell uses this for
  // deep-links from NEW_MESSAGE rows (and any future caller that
  // has the threadId but not the peerId). Unlike ?peer=, this
  // path is idempotent and uses loadThreadMessages (no current
  // state mutation beyond what openThread already does), so
  // each rerun reuses the shared messagesByThread cache and
  // is safe even when the user is already viewing the same
  // thread.
  useEffect(() => {
    const threadId = searchParams.get('thread');
    if (!threadId || !auth.isAuthenticated) return;
    const tid = parseInt(threadId, 10);
    if (isNaN(tid)) return;
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      try {
        const store = useMessagingStore.getState();
        await store.openThread(tid);
      } catch (e) {
        console.warn('[messages] auto-open thread (by id) failed', e);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, auth.isAuthenticated, isConnected]);

  if (!mounted || !auth.isAuthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    // The messenger uses its own dark backdrop (below) instead of the global
    // page background. The three panels each carry a solid gradient.
    <div
      className="relative min-h-dvh pt-16"
      // The global mobile bottom-nav is hidden on /messages (see Navbar), so
      // here the only bottom chrome to reserve is the iPhone home-indicator
      // safe area — NOT the 58px nav. Overriding the var locally keeps the
      // existing `100dvh - 4rem - var(--app-chrome-bottom)` math correct and
      // makes the composer always sit flush above the safe area.
      style={{ ...MAU_TOI, ['--app-chrome-bottom' as string]: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Soft, eye-friendly dark backdrop (replaces the busy starfield).
          z-0, NOT -z-10: a seasonal theme (chủ đề mùa) paints a fixed canvas
          at z-index -1 on <body>, so a -z-10 backdrop sat BEHIND it and the
          summer/beach scene bled through the messenger (reported 03/11/2026).
          At z-0 this covers the seasonal bg while still sitting below the top
          nav (z-40), the panels (later in DOM) and every overlay. */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden
        style={{
          background:
            'radial-gradient(1200px 700px at 50% -8%, #191b24 0%, #14151d 42%, #0f1015 100%)',
        }}
      />
      <div
        className="relative mx-auto flex h-[calc(100dvh-4rem-var(--app-chrome-bottom))] max-w-6xl flex-col px-4 py-6"
        style={keyboardInset > 0 ? { height: `calc(100dvh - 4rem - ${keyboardInset}px)` } : undefined}
      >
        <header className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1
              className="text-2xl font-bold tracking-tight text-text-primary"
              // iOS uses tighter letter-spacing on display text. -0.022em
              // matches Apple's San Francisco tracking on a 24px headline.
              style={{ letterSpacing: '-0.022em' }}
            >
              Tin nhắn
            </h1>
            <InboxTopMenu onOpenBlocked={() => setBlockedModalOpen(true)} />
          </div>
          <ConnectionPill
            isConnected={isConnected}
            isConnecting={isConnecting}
            initError={initError}
            onRetry={retry}
          />
        </header>

        <div
          // Outer panel: solid dark surface that holds the
          // whole messenger UI. The galaxy background sits
          // BEHIND it (rendered at the page level, see top of
          // this component) — it shows through the rounded
          // page padding around the panel but never bleeds
          // into the messenger surface itself.
          className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-black/40 bg-[#1a1b26] shadow-[0_8px_40px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          {/* Sidebar: layer 2 — slightly different shade from
              the panel so the two columns read as distinct
              surfaces. Fully opaque so the galaxy (now just
              a thin page-edge decoration) is not visible
              through it. min-h-0 enables proper flex scrolling. */}
          <div
            className={cn(
              // Mobile master/detail: the thread list is full-width when no
              // conversation is open, and hidden once one is (the chat pane
              // takes over). On md+ it's the fixed 320px sidebar as before.
              'shrink-0 flex-col border-r border-black/40 md:flex md:w-80 md:min-h-0',
              currentThreadId ? 'hidden md:flex' : 'flex w-full',
            )}
            style={{
              background: 'linear-gradient(180deg, #20212e 0%, #161724 100%)',
            }}
          >
            <div className="border-b border-white/[0.04] px-4 py-3">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted">
                  Hộp thư
                </h2>
                <button
                  onClick={() => setBlockedModalOpen(true)}
                  className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
                  title="Xem người dùng đã chặn"
                >
                  <ShieldOff className="h-3 w-3" />
                  {blockedCount > 0 ? (
                    <span className="tabular-nums">{blockedCount} đã chặn</span>
                  ) : (
                    <span>Đã chặn</span>
                  )}
                </button>
              </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <ThreadList />
            </div>
          </div>

          {/* Main chat area: layer 3 (the brightest of the three). The
              extra +0.05 brightness on a deep navy tint makes the
              message list visually pop, mimicking the way iMessage
              lifts the active conversation off the sidebar. */}
          {/* Chat pane.
              MOBILE (<md): a FIXED full-screen overlay, like the Facebook
              Messenger app. This is deliberate and load-bearing: the page's
              previous in-flow `100dvh - navbar - var(--app-chrome-bottom)`
              height chain (plus DockLayout's .app-main bottom padding) kept
              mis-summing on iOS and pushed the composer below the fold /
              under the bottom nav — twice. A fixed inset-0 overlay escapes
              every ancestor height calculation, so header/list/composer are
              guaranteed on-screen. When the keyboard opens we lift the
              overlay's bottom edge by the measured keyboard inset.
              DESKTOP (md+): back to a normal in-flow flex column. */}
          <div
            className={cn(
              'min-w-0 flex-col',
              currentThreadId
                ? 'fixed inset-0 z-[80] flex bg-[#0f1019] md:static md:z-auto md:min-h-0 md:flex-1 md:bg-transparent'
                : 'hidden min-h-0 flex-1 md:flex',
            )}
            style={
              currentThreadId && keyboardInset > 0
                ? { bottom: keyboardInset }
                : undefined
            }
          >
          <AnimatePresence mode="wait">
            {currentThreadId && currentThread ? (
              <motion.div
                key={`thread-${currentThreadId}`}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.22, ease: IOS_SPRING }}
                // min-h-0 is load-bearing: without it a long thread (or one
                // with tall image/file attachments) makes this flex child grow
                // past the container instead of letting MessageList scroll, so
                // the composer gets pushed below the viewport. THAT was the
                // "composer disappears on my active chats" bug.
                className="flex min-h-0 min-w-0 flex-1 flex-col"
                style={{
                  // Fully opaque dark gray. The slight tonal
                  // shift from the sidebar makes the active
                  // thread read as the "primary" surface.
                  background: 'linear-gradient(180deg, #15161f 0%, #0f1019 100%)',
                }}
              >
                <ThreadHeader
                  thread={currentThread}
                  getPresence={getPresence}
                  onBack={closeThread}
                  onToggleInfo={() => setInfoOpen((v) => !v)}
                  // Bộ ĐẾM TĂNG DẦN, không phải cờ bật/tắt: bấm gọi lần thứ
                  // hai sau khi cúp máy vẫn phải kích hoạt lại, mà cờ `true`
                  // thì lần hai không đổi giá trị nên `useEffect` không chạy.
                  onGoi={() => setLanBamGoi((n) => n + 1)}
                  onGoiVideo={() => setLanBamVideo((n) => n + 1)}
                />
                <div className="min-h-0 flex-1">
                  <MessageList />
                </div>
                <MessageInput disabled={!isConnected} />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: IOS_SPRING }}
                className="flex h-full min-h-0 min-w-0 flex-1 flex-col"
                style={{
                  background: 'linear-gradient(180deg, #15161f 0%, #0f1019 100%)',
                }}
              >
                <EmptyChatState isAdmin={!!isAdmin} onStartAdmin={handleStartAdmin} />
              </motion.div>
            )}
          </AnimatePresence>
          </div>

          {/* Desktop details column (facebook.com/messages right pane) —
              xl+ only, toggled by the ⓘ button in the thread header. */}
          {currentThreadId && currentThread && infoOpen && (
            <div className="hidden shrink-0 border-l border-black/40 xl:flex">
              <ChatInfoPanel
                thread={currentThread}
                onClose={() => setInfoOpen(false)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Blocklist modal — opens via the shield icon next to the
          "Hộp thư" header. Lists every user the viewer has blocked
          and lets them unblock from one place. */}
      <BlockedUsersModal
        open={blockedModalOpen}
        onClose={() => setBlockedModalOpen(false)}
      />

      {/* Màn hình gọi. Gắn Ở ĐÂY, ngoài khung chat: nó phải sống kể cả khi
          người dùng chuyển sang hội thoại khác giữa cuộc gọi, và phải nghe
          `call:incoming` ngay cả khi chưa mở hội thoại nào. */}
      <CuocGoiOverlay
        threadId={currentThread?.id}
        peerId={currentThread?.peer?.id}
        peerName={currentThread?.peer?.displayName ?? currentThread?.peer?.username}
        peerAvatar={currentThread?.peer?.avatarUrl ?? null}
        goiDi={lanBamGoi}
        goiVideo={lanBamVideo}
      />
    </div>
  );
}

// ── Connection status pill (header right) ───────────────────
function ConnectionPill({
  isConnected,
  isConnecting,
  initError,
  onRetry,
}: {
  isConnected: boolean;
  isConnecting: boolean;
  initError: string | null;
  onRetry: () => void;
}) {
  if (isConnected) {
    return (
      <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.1)]">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        <span>Đang hoạt động</span>
      </div>
    );
  }
  if (isConnecting) {
    return (
      <div className="flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-400">
        <Loader2 className="h-3 w-3 animate-spin" />
        <span>Đang kết nối...</span>
      </div>
    );
  }
  // 401-style errors get a "log in again" button so the user can
  // recover without having to clear cookies manually.
  const needsRelogin = initError && /hết hạn|invalid|unauthor/i.test(initError);
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex max-w-[260px] items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] text-red-400"
        title={initError ?? ''}
      >
        <WifiOff className="h-3 w-3 shrink-0" />
        <span className="truncate">{initError || 'Ngoại tuyến'}</span>
      </div>
      {needsRelogin ? (
        <button
          onClick={() => useAuthStore.getState().logout()}
          className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300 transition-colors hover:bg-amber-500/20"
          title="Đăng nhập lại"
        >
          <LogIn className="h-3 w-3" />
          <span>Đăng nhập lại</span>
        </button>
      ) : (
        <button
          onClick={onRetry}
          className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] text-text-secondary transition-colors hover:bg-white/[0.08] hover:text-text-primary"
          title="Thử kết nối lại"
        >
          <RefreshCcw className="h-3 w-3" />
          <span>Thử lại</span>
        </button>
      )}
    </div>
  );
}

// ── Thread header (chat top) ───────────────────────────────
function ThreadHeader({
  thread,
  getPresence,
  onBack,
  onToggleInfo,
  onGoi,
  onGoiVideo,
}: {
  thread: ReturnType<typeof useMessagingStore.getState>['currentThread'];
  getPresence: (uid: number) => { online: boolean; lastSeen: number };
  onBack?: () => void;
  onToggleInfo?: () => void;
  onGoi?: () => void;
  onGoiVideo?: () => void;
}) {
  const peer = thread?.peer;
  const presence = peer ? getPresence(peer.id) : null;

  const statusText = presence?.online
    ? 'Đang hoạt động'
    : presence && presence.lastSeen > 0 && !laUiV2()
      ? `Hoạt động ${formatDistanceToNow(new Date(presence.lastSeen), { addSuffix: false, locale: vi })} trước`
      : 'Ngoại tuyến';

  return (
    <div
      // pt-[max(...)] keeps the header clear of the iPhone notch/status bar
      // when the mobile chat renders as a full-screen fixed overlay; on md+
      // the safe-area env() is 0 so it falls back to the normal padding.
      className="flex shrink-0 items-center gap-3 border-b border-white/[0.04] px-4 py-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] md:pt-3.5"
      style={{
        background:
          'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.1) 100%)',
      }}
    >
      {onBack && (
        <button
          onClick={onBack}
          aria-label="Quay lại danh sách"
          className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary md:hidden"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      <div className="relative shrink-0">
        {peer?.avatarUrl ? (
          <SafeImage
            src={peer.avatarUrl}
            alt={peer.displayName}
            label={peer.displayName || peer.username || 'User'}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #06B6D4, #6366F1)' }}
          >
            {(peer?.displayName ?? peer?.username ?? '?').charAt(0).toUpperCase()}
          </div>
        )}
        {/* CHỈ chấm xanh khi đang hoạt động — ngoại tuyến thì không vẽ gì
            (Messenger). Trạng thái chữ bên cạnh đã nói "Hoạt động N phút trước". */}
        {presence?.online && (
          <span
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#15161f]"
            title={statusText}
            data-testid="presence-online"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className="truncate text-[15px] font-semibold text-text-primary"
            style={{ letterSpacing: '-0.011em' }}
          >
            {peer?.displayName ?? peer?.username ?? 'Cuộc trò chuyện'}
            {thread?.type === 'ADMIN' && (
              <span className="ml-2 inline-flex items-center rounded-full bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">HỖ TRỢ</span>
            )}
          </p>
          <NicknamePopover thread={thread!} />
        </div>
        <p
          className={cn(
            'truncate text-[11.5px]',
            presence?.online ? 'text-emerald-400' : 'text-text-muted',
          )}
          style={{ letterSpacing: '-0.003em' }}
        >
          {statusText}
        </p>
      </div>
      {/*
        ⚠️ Nút gọi TỪNG BỊ KHOÁ CỨNG với nhãn "sắp có" trong khi cả đường dây
        phía sau đã chạy được: `CuocGoiOverlay` gắn sẵn ở cuối trang, WebRTC ở
        `lib/webrtc/cuocGoi.ts`, máy chủ có `/messages/ice-servers`, và chính
        trang này đã truyền `onGoi` xuống đây từ dòng 389. Thiếu đúng một chỗ:
        cái nút không gọi `onGoi`. Hệ quả đo được 16/09/2026 — người dùng NHẬN
        được cuộc gọi nhưng không GỌI ĐI được, ở cả web lẫn app desktop.
      */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onGoi}
          disabled={!onGoi || !peer}
          title="Gọi thoại"
          aria-label="Gọi thoại"
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full transition-colors',
            onGoi && peer
              ? 'cursor-pointer text-cyan-400 hover:bg-cyan-400/10'
              : 'cursor-default text-cyan-400/40',
          )}
        >
          <Phone className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          onClick={onGoiVideo}
          disabled={!onGoiVideo || !peer}
          title="Gọi video"
          aria-label="Gọi video"
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full transition-colors',
            onGoiVideo && peer
              ? 'cursor-pointer text-cyan-400 hover:bg-cyan-400/10'
              : 'cursor-default text-cyan-400/40',
          )}
        >
          <Video className="h-[18px] w-[18px]" />
        </button>
        {onToggleInfo && (
          <button
            type="button"
            onClick={onToggleInfo}
            title="Thông tin đoạn chat"
            aria-label="Thông tin đoạn chat"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-cyan-400 transition-colors hover:bg-white/[0.06] xl:flex"
          >
            <Info className="h-[18px] w-[18px]" />
          </button>
        )}
        {peer && <ThreadHeaderMenu threadId={thread!.id} peerId={peer.id} />}
      </div>
    </div>
  );
}

// ── Empty chat state (no thread selected) ───────────────────
// Shown on the right panel when the user hasn't picked a thread yet.
// The previous version was just two lines of muted text. The new
// version adds a soft outline icon as a visual anchor and a
// friendlier "Hỗ trợ từ Admin" call-to-action that doubles as a
// shortcut (the same button is in the sidebar, but here it's
// in-context).
function EmptyChatState({
  isAdmin,
  onStartAdmin,
}: {
  isAdmin: boolean;
  onStartAdmin: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
      <motion.div
        // Subtle float animation on the icon to draw the eye without
        // being distracting. iOS uses a similar effect on its empty
        // mailbox screen.
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: IOS_SPRING }}
        className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/[0.06] bg-gradient-to-br from-white/[0.04] to-white/[0.01] shadow-inner"
      >
        <MessageCircle
          className="h-10 w-10 text-cyan-400/80"
          strokeWidth={1.5}
          aria-hidden
        />
      </motion.div>
      <h3
        className="mb-1.5 text-base font-semibold text-text-primary"
        style={{ letterSpacing: '-0.011em' }}
      >
        Chọn một cuộc trò chuyện
      </h3>
      <p
        className="mb-8 max-w-[280px] text-[13px] leading-relaxed text-text-muted"
        style={{ letterSpacing: '-0.003em' }}
      >
        Chọn một cuộc trò chuyện ở bên trái, hoặc bắt đầu thread mới
        với admin bằng nút bên dưới.
      </p>
      <button
        onClick={onStartAdmin}
        className="group flex items-center gap-2.5 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.08] px-5 py-3 text-sm font-medium text-cyan-200 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] hover:border-cyan-500/30 hover:bg-cyan-500/[0.12] hover:shadow-[0_8px_24px_rgba(6,182,212,0.2)] active:scale-[0.98]"
      >
        <Headphones className="h-4 w-4" strokeWidth={2} />
        <span>{isAdmin ? 'Mở thread hỗ trợ của bạn' : 'Chat với Admin'}</span>
      </button>
    </div>
  );
}

// ── Top-right "3-dot" menu for the inbox header ─────────────
// Sits next to the "Tin nhắn" title and exposes the page-level
// actions that don't belong on a single row: open the blocklist,
// refresh the inbox, mark everything as read. Lives in this
// file (instead of its own component) because it's tightly
// coupled to `MessagesPageInner` state — opening the blocklist
// modal, etc.
function InboxTopMenu({ onOpenBlocked }: { onOpenBlocked: () => void }) {
  const [open, setOpen] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleRefresh = async () => {
    setOpen(false);
    try {
      await useMessagingStore.getState().loadThreads();
      toast.success('Đã làm mới hộp thư');
    } catch {
      toast.error('Không thể làm mới');
    }
  };

  const handleMarkAllRead = async () => {
    setOpen(false);
    setMarkingAll(true);
    try {
      const store = useMessagingStore.getState();
      // Mark all threads as read on the server. We hit the
      // per-thread endpoint in parallel for speed. The store
      // already exposes `markRead` (sets unreadCount → 0 on
      // the local state) — we just need to ensure each thread
      // gets hit. We do best-effort: if some fail the rest
      // still go through.
      await Promise.allSettled(
        store.threads
          .filter((t) => (t.unreadCount ?? 0) > 0)
          .map((t) => store.markRead(t.id)),
      );
      // Always re-fetch from server so the badges are 100% in sync
      await store.loadThreads();
      toast.success('Đã đánh dấu tất cả đã đọc');
    } catch {
      toast.error('Không thể đánh dấu tất cả đã đọc');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleOpenBlocked = () => {
    setOpen(false);
    onOpenBlocked();
  };

  return (
    // Menu mở sang PHẢI (left-0): nút nằm sát mép trái cột hộp thư, mở sang trái thì nó
    // tràn ra ngoài cột — app desktop cắt mất nửa chữ sau thanh bên (04/10/2026).
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((s) => !s)}
        className="rounded-lg p-2 text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
        aria-label="Tuỳ chọn hộp thư"
        title="Tuỳ chọn"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-full z-30 mt-1 w-56 origin-top-left overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a] p-1.5 shadow-[0_12px_48px_rgba(0,0,0,0.9),0_0_0_1px_rgba(0,0,0,0.6)] [backdrop-filter:none] [-webkit-backdrop-filter:none]"
          >
            <button
              onClick={handleOpenBlocked}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-white transition-colors hover:bg-white/[0.08]"
            >
              <ShieldOff className="h-4 w-4 shrink-0" />
              <span className="flex-1">Người dùng đã chặn</span>
            </button>
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-white transition-colors hover:bg-white/[0.08] disabled:opacity-50"
            >
              {markingAll ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4 shrink-0" />
              )}
              <span className="flex-1">Đánh dấu tất cả đã đọc</span>
            </button>
            <div className="my-1 border-t border-white/[0.08]" />
            <button
              onClick={handleRefresh}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-white transition-colors hover:bg-white/[0.08]"
            >
              <RefreshCcw className="h-4 w-4 shrink-0" />
              <span className="flex-1">Làm mới hộp thư</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
