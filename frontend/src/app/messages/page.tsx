'use client';

/**
 * /messages — bố cục kiểu Messenger trên máy tính (21/12/2026):
 *
 *   ┌ Đoạn chat ──────┬ ◯ Tên · Đang hoạt động   📞 🎥 ⓘ ┬ Thông tin ──────┐
 *   │ tìm · tab · hàng │ khung tin nhắn                    │ ảnh lớn, tên    │
 *   │                  │ ô soạn                             │ tuỳ chỉnh, file │
 *   └──────────────────┴───────────────────────────────────┴─────────────────┘
 *
 * Theo theme sáng/tối của web (lớp `.ms-root` + biến `--ms-*` trong
 * styles/tin-nhan.css) — trước đây trang ÉP nền tối (`MAU_TOI`) kể cả khi người
 * dùng chọn theme sáng. Màu bong bóng/màu nhấn theo "chủ đề" từng đoạn chat.
 *
 * Điện thoại (<md): danh sách ⇄ hội thoại toàn màn hình (lớp phủ fixed).
 *
 * Quyền riêng tư: tiêu đề CHỈ nói "Đang hoạt động" khi người kia đang online
 * (và họ bật hiện trạng thái). Không "Ngoại tuyến", không "Hoạt động N phút trước".
 */
import '@/styles/tin-nhan.css';
import { useCallback, useEffect, useMemo, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useMessagingStore } from '@/store/messagingStore';
import { motion, AnimatePresence } from 'framer-motion';
import ThreadList from '@/components/messaging/ThreadList';
import MessageList from '@/components/messaging/MessageList';
import MessageInput from '@/components/messaging/MessageInput';
import ThreadHeaderMenu from '@/components/messaging/ThreadHeaderMenu';
import CuocGoiOverlay from '@/components/messaging/CuocGoiOverlay';
import BlockedUsersModal from '@/components/messaging/BlockedUsersModal';
import ChatInfoPanel from '@/components/messaging/ChatInfoPanel';
import AnhDaiDienTin from '@/components/messaging/AnhDaiDienTin';
import {
  ArrowClockwise, CaretDown, CaretLeft, ChatCircleDots, Headset, Info, MagnifyingGlass, Phone, VideoCamera, WifiSlash, X,
} from '@/components/messaging/bieuTuong';
import { cn } from '@/lib/utils';
import { bienChuDe, useTuyChinhHoiThoai } from '@/lib/tinNhan/chuDe';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';
import type { MessagingThread } from '@/lib/api';

// iOS-like curve. ⚠️ framer-motion CHỈ nhận mảng 4 số — chuỗi CSS `cubic-bezier(...)`
// làm nó NÉM "Invalid easing type" ở bản dev (vỡ cả khung chat bên phải: AnimatePresence
// mode="wait" kẹt, không bao giờ dựng hội thoại mới) và lặng lẽ ra easing `undefined`
// ở bản production. Đo thật 14/10/2026 bằng scripts/messenger-realtime-e2e.mjs.
const IOS_SPRING: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Nhớ cột "Thông tin" đang mở hay đóng (Messenger mở sẵn trên màn rộng). */
const KHOA_INFO = 'ct-tin-nhan-info';

function Quay() {
  return (
    <div className="ms-root flex min-h-dvh items-center justify-center bg-[var(--ms-canvas)]">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--ms-accent)] border-t-transparent" />
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<Quay />}>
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
  const startAdminThread = useMessagingStore((s) => s.startAdminThread);
  const openThread = useMessagingStore((s) => s.openThread);
  const [mounted, setMounted] = useState(false);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  // Cột "Thông tin" (lg+): mở sẵn như facebook.com/messages, nhớ lựa chọn.
  const [infoOpen, setInfoOpen] = useState(true);
  useEffect(() => {
    try { if (localStorage.getItem(KHOA_INFO) === '0') setInfoOpen(false); } catch { /* chế độ riêng tư */ }
  }, []);
  const doiInfo = (mo: boolean) => {
    setInfoOpen(mo);
    try { localStorage.setItem(KHOA_INFO, mo ? '1' : '0'); } catch { /* bỏ qua */ }
  };
  const [dangTim, setDangTim] = useState(false);
  useEffect(() => { setDangTim(false); }, [currentThreadId]);
  const { chuDe } = useTuyChinhHoiThoai(currentThreadId);
  /** Bộ đếm số lần bấm nút gọi — xem ghi chú ở chỗ truyền `onGoi`. */
  const [lanBamGoi, setLanBamGoi] = useState(0);
  /** Bộ đếm RIÊNG cho nút gọi video — hai nút khác nhau, hai bộ đếm. */
  const [lanBamVideo, setLanBamVideo] = useState(0);
  // iOS on-screen keyboard: shrink the fixed-height shell so the composer
  // rides above the keyboard (the keyboard also covers the bottom nav, so
  // the shell reclaims that band while typing).
  const keyboardInset = useKeyboardInset();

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

  if (!mounted || !auth.isAuthenticated) return <Quay />;

  return (
    <div
      className="ms-root ms-trang relative min-h-dvh pt-16"
      // Thanh điều hướng dưới của mobile bị ẩn ở /messages (xem Navbar) ⇒ chỉ
      // chừa vùng an toàn của iPhone, không chừa 58px của thanh dưới.
      style={{ ['--app-chrome-bottom' as string]: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* z-0 (không phải -z-10): chủ đề mùa vẽ canvas fixed z -1 trên <body>;
          nền này phải PHỦ nó (03/11/2026), nhưng vẫn dưới thanh nav (z-40). */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[var(--ms-canvas)]" aria-hidden />

      <div
        className="ms-khung relative flex h-[calc(100dvh-4rem-var(--app-chrome-bottom))] flex-col"
        style={keyboardInset > 0 ? { height: `calc(100dvh - 4rem - ${keyboardInset}px)` } : undefined}
      >
        {!isConnected && (
          <BangKetNoi isConnecting={isConnecting} initError={initError} onRetry={retry} />
        )}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Cột đoạn chat. Mobile: toàn bề ngang khi chưa mở hội thoại. */}
          <aside
            className={cn(
              'shrink-0 flex-col border-r border-[var(--ms-line)] bg-[var(--ms-side)] md:flex md:min-h-0 md:w-[340px] lg:w-[360px]',
              currentThreadId ? 'hidden md:flex' : 'flex w-full',
            )}
          >
            <ThreadList onOpenBlocked={() => setBlockedModalOpen(true)} />
          </aside>

          {/* Khung hội thoại.
              MOBILE (<md): lớp phủ FIXED toàn màn hình như app Messenger — cố ý:
              chuỗi chiều cao `100dvh - navbar - …` trong luồng từng cộng sai trên
              iOS và đẩy ô soạn xuống dưới mép (hai lần). Bàn phím mở ⇒ nâng mép
              dưới theo `keyboardInset`. DESKTOP (md+): cột flex bình thường. */}
          <section
            className={cn(
              'min-w-0 flex-col bg-[var(--ms-bg)]',
              currentThreadId
                ? 'ms-root fixed inset-0 z-[80] flex md:static md:z-auto md:min-h-0 md:flex-1'
                : 'hidden min-h-0 flex-1 md:flex',
            )}
            style={{
              ...(currentThreadId ? bienChuDe(chuDe) : null),
              ...(currentThreadId && keyboardInset > 0 ? { bottom: keyboardInset } : null),
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {currentThreadId && currentThread ? (
                <motion.div
                  key={`thread-${currentThreadId}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: IOS_SPRING }}
                  // min-h-0 là chịu lực: thiếu nó, hội thoại dài làm khung phình
                  // quá vùng chứa thay vì để MessageList cuộn ⇒ ô soạn bị đẩy mất.
                  className="flex min-h-0 min-w-0 flex-1 flex-col"
                >
                  <ThreadHeader
                    thread={currentThread}
                    onBack={closeThread}
                    infoOpen={infoOpen}
                    onToggleInfo={() => doiInfo(!infoOpen)}
                    // Bộ ĐẾM TĂNG DẦN, không phải cờ: gọi lần hai sau khi cúp máy
                    // vẫn phải kích hoạt lại (cờ `true` lần hai không đổi giá trị).
                    onGoi={() => setLanBamGoi((n) => n + 1)}
                    onGoiVideo={() => setLanBamVideo((n) => n + 1)}
                  />
                  {dangTim && (
                    <ThanhTimTrongHoiThoai threadId={currentThreadId} onDong={() => setDangTim(false)} />
                  )}
                  <div className="min-h-0 flex-1">
                    <MessageList />
                  </div>
                  <MessageInput disabled={!isConnected} />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: IOS_SPRING }}
                  className="flex h-full min-h-0 min-w-0 flex-1 flex-col"
                >
                  <EmptyChatState isAdmin={!!isAdmin} onStartAdmin={handleStartAdmin} />
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Cột "Thông tin" (lg+), bật/tắt bằng nút ⓘ — nhớ lựa chọn. */}
          {currentThreadId && currentThread && infoOpen && (
            <aside
              className="hidden w-[340px] shrink-0 border-l border-[var(--ms-line)] bg-[var(--ms-side)] lg:flex"
              style={bienChuDe(chuDe)}
            >
              <ChatInfoPanel
                thread={currentThread}
                onClose={() => doiInfo(false)}
                onTimKiem={() => setDangTim(true)}
              />
            </aside>
          )}
        </div>
      </div>

      <BlockedUsersModal open={blockedModalOpen} onClose={() => setBlockedModalOpen(false)} />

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

// ── Băng trạng thái kết nối — CHỈ hiện khi mất kết nối ─────────
// (Trước đây góc trên luôn có viên "Đang hoạt động" xanh — thừa, và dễ hiểu
// nhầm là trạng thái của người kia.)
function BangKetNoi({
  isConnecting,
  initError,
  onRetry,
}: {
  isConnecting: boolean;
  initError: string | null;
  onRetry: () => void;
}) {
  const canDangNhapLai = !!initError && /hết hạn|invalid|unauthor/i.test(initError);
  return (
    <div
      role="status"
      className="relative z-[1] flex shrink-0 items-center justify-center gap-2 border-b border-[var(--ms-line)] bg-[var(--ms-side)] px-4 py-1.5 text-[13px] text-text-secondary"
    >
      {isConnecting ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--ms-accent)] border-t-transparent" />
          Đang kết nối…
        </>
      ) : (
        <>
          <WifiSlash size={16} className="text-[var(--ms-danger)]" />
          <span className="truncate" title={initError ?? ''}>{initError || 'Mất kết nối tới máy chủ tin nhắn'}</span>
          {canDangNhapLai ? (
            <button
              onClick={() => useAuthStore.getState().logout()}
              className="ml-1 rounded-md px-2 py-0.5 font-semibold text-[var(--ms-accent)] hover:bg-[var(--ms-fill-2)]"
            >
              Đăng nhập lại
            </button>
          ) : (
            <button
              onClick={onRetry}
              className="ml-1 flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-[var(--ms-accent)] hover:bg-[var(--ms-fill-2)]"
            >
              <ArrowClockwise size={14} weight="bold" /> Thử lại
            </button>
          )}
        </>
      )}
    </div>
  );
}

// ── Tiêu đề hội thoại ───────────────────────────────────────
function ThreadHeader({
  thread,
  onBack,
  infoOpen,
  onToggleInfo,
  onGoi,
  onGoiVideo,
}: {
  thread: MessagingThread;
  onBack?: () => void;
  infoOpen?: boolean;
  onToggleInfo?: () => void;
  onGoi?: () => void;
  onGoiVideo?: () => void;
}) {
  const peer = thread.peer;
  const online = useMessagingStore((s) => (peer ? !!s.presence.byUserId[peer.id]?.online : false));
  const ten = peer?.alias || peer?.displayName || peer?.username || (thread.type === 'ADMIN' ? 'Hỗ trợ CuongThai' : 'Cuộc trò chuyện');
  const nutIcon = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ms-accent)] transition-colors hover:bg-[var(--ms-fill-2)] disabled:cursor-default disabled:opacity-40';

  return (
    <div
      // pt-[max(...)] giữ tiêu đề khỏi tai thỏ iPhone khi khung chat mobile phủ
      // toàn màn hình; md+ thì env() = 0.
      className="flex shrink-0 items-center gap-2 border-b border-[var(--ms-line)] bg-[var(--ms-bg)] px-2 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] shadow-[0_1px_2px_rgba(0,0,0,0.04)] md:px-3 md:pt-2"
    >
      {onBack && (
        <button onClick={onBack} aria-label="Quay lại danh sách" className={cn(nutIcon, 'md:hidden')}>
          <CaretLeft size={24} weight="bold" />
        </button>
      )}
      <button
        type="button"
        onClick={onToggleInfo}
        className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 text-left transition-colors hover:bg-[var(--ms-fill-1)]"
        title="Thông tin đoạn chat"
      >
        <AnhDaiDienTin src={peer?.avatarUrl} ten={ten} size={40} online={online} />
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[16px] font-semibold leading-tight text-text-primary">
            <span className="truncate">{ten}</span>
            {thread.type === 'ADMIN' && <Headset size={15} className="shrink-0 text-text-muted" aria-label="Hội thoại hỗ trợ" />}
            <CaretDown size={13} weight="bold" className="shrink-0 text-text-muted lg:hidden" />
          </span>
          {online && <span className="block truncate text-[12.5px] text-text-muted">Đang hoạt động</span>}
        </span>
      </button>

      {/*
        ⚠️ Nút gọi TỪNG BỊ KHOÁ CỨNG với nhãn "sắp có" trong khi cả đường dây
        phía sau đã chạy được (CuocGoiOverlay, lib/webrtc/cuocGoi.ts,
        /messages/ice-servers). Đo 16/09/2026: NHẬN được cuộc gọi nhưng không
        GỌI ĐI được. Nút phải gọi `onGoi`.
      */}
      <div className="ml-auto flex shrink-0 items-center gap-0.5">
        <button type="button" onClick={onGoi} disabled={!onGoi || !peer} title="Gọi thoại" aria-label="Gọi thoại" className={nutIcon}>
          <Phone size={22} weight="fill" />
        </button>
        <button type="button" onClick={onGoiVideo} disabled={!onGoiVideo || !peer} title="Gọi video" aria-label="Gọi video" className={nutIcon}>
          <VideoCamera size={23} weight="fill" />
        </button>
        {onToggleInfo && (
          <button
            type="button"
            onClick={onToggleInfo}
            title="Thông tin đoạn chat"
            aria-label="Thông tin đoạn chat"
            aria-pressed={infoOpen}
            className={cn(nutIcon, 'hidden lg:flex', infoOpen && 'bg-[var(--ms-accent-soft)]')}
          >
            <Info size={23} weight="fill" />
          </button>
        )}
        {/* Màn hẹp không có cột Thông tin ⇒ menu ⋯ giữ đủ thao tác. */}
        {peer && (
          <div className="lg:hidden">
            <ThreadHeaderMenu threadId={thread.id} peerId={peer.id} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tìm trong cuộc trò chuyện (trong các tin đã tải) ──────────
function ThanhTimTrongHoiThoai({ threadId, onDong }: { threadId: number; onDong: () => void }) {
  const messages = useMessagingStore((s) => s.messagesByThread[threadId]);
  const [q, setQ] = useState('');
  const [viTri, setViTri] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const khop = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [] as number[];
    return (messages ?? [])
      .filter((m) => !m.deleted && !m.recalled && m.content?.toLowerCase().includes(t))
      .map((m) => m.id)
      .reverse(); // mới nhất trước, như Messenger
  }, [messages, q]);

  const nhay = useCallback((i: number) => {
    const id = khop[i];
    if (id === undefined) return;
    const el = document.querySelector<HTMLElement>(`[data-testid="message-scroll"] [data-message-id="${id}"]`);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const b = el.querySelector<HTMLElement>('[data-testid="bubble"]') ?? el;
    b.classList.remove('ms-loe');
    void b.offsetWidth;
    b.classList.add('ms-loe');
  }, [khop]);

  useEffect(() => { setViTri(0); if (khop.length) nhay(0); }, [khop, nhay]);

  const di = (buoc: number) => {
    if (!khop.length) return;
    const n = (viTri + buoc + khop.length) % khop.length;
    setViTri(n);
    nhay(n);
  };

  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-[var(--ms-line)] bg-[var(--ms-bg)] px-3 py-2">
      <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-[var(--ms-field)] px-3">
        <MagnifyingGlass size={16} className="shrink-0 text-text-muted" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); di(e.shiftKey ? -1 : 1); }
            if (e.key === 'Escape') onDong();
          }}
          placeholder="Tìm trong cuộc trò chuyện"
          aria-label="Tìm trong cuộc trò chuyện"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none"
        />
      </label>
      <span className="w-14 shrink-0 text-center text-[12.5px] tabular-nums text-text-muted">
        {q.trim() ? (khop.length ? `${viTri + 1}/${khop.length}` : '0 kết quả') : ''}
      </span>
      <button
        onClick={() => di(1)}
        disabled={!khop.length}
        className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary hover:bg-[var(--ms-fill-2)] disabled:opacity-40"
        aria-label="Kết quả cũ hơn"
      >
        <CaretDown size={16} weight="bold" className="rotate-180" />
      </button>
      <button
        onClick={() => di(-1)}
        disabled={!khop.length}
        className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary hover:bg-[var(--ms-fill-2)] disabled:opacity-40"
        aria-label="Kết quả mới hơn"
      >
        <CaretDown size={16} weight="bold" />
      </button>
      <button
        onClick={onDong}
        className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary hover:bg-[var(--ms-fill-2)]"
        aria-label="Đóng tìm kiếm"
      >
        <X size={16} weight="bold" />
      </button>
    </div>
  );
}

// ── Chưa chọn hội thoại ─────────────────────────────────────
function EmptyChatState({ isAdmin, onStartAdmin }: { isAdmin: boolean; onStartAdmin: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
      <ChatCircleDots size={72} weight="duotone" className="mb-4 text-[var(--ms-accent)] opacity-80" aria-hidden />
      <h3 className="mb-1 text-[20px] font-bold text-text-primary">Chưa chọn đoạn chat nào</h3>
      <p className="mb-6 max-w-[320px] text-[14px] leading-relaxed text-text-muted">
        Chọn một đoạn chat ở bên trái hoặc bắt đầu cuộc trò chuyện mới.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          onClick={onStartAdmin}
          className="flex items-center gap-2 rounded-lg bg-[var(--ms-fill-2)] px-4 py-2 text-[14px] font-semibold text-text-primary transition-colors hover:bg-[var(--ms-fill-3)]"
        >
          <Headset size={18} weight="fill" className="text-[var(--ms-accent)]" />
          {isAdmin ? 'Mở đoạn chat hỗ trợ của bạn' : 'Chat với Admin'}
        </button>
        <Link
          href="/friends"
          className="flex items-center gap-2 rounded-lg bg-[var(--ms-accent)] px-4 py-2 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          Tìm bạn bè
        </Link>
      </div>
    </div>
  );
}
