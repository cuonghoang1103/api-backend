'use client';

import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '@/styles/tin-nhan.css';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import MessageList from '@/components/messaging/MessageList';
import MessageInput from '@/components/messaging/MessageInput';
import AnhDaiDienTin from '@/components/messaging/AnhDaiDienTin';
import {
  ArrowClockwise, ArrowsOutSimple, CaretDown, Minus, Phone, UserCircle, VideoCamera, WifiSlash, X,
} from '@/components/messaging/bieuTuong';
import { CHU_DE, bienChuDe, datTuyChinh, useTuyChinhHoiThoai } from '@/lib/tinNhan/chuDe';
import { connectSocket, emitTyping } from '@/lib/socket';

// Màn hình gọi (WebRTC) — chỉ tải khi đã có kết nối realtime.
const CuocGoiOverlay = dynamic(() => import('@/components/messaging/CuocGoiOverlay'), { ssr: false });
import { useMessagingStore } from '@/store/messagingStore';
import { useAuthStore } from '@/store/authStore';
import type { MessagingMessage } from '@/lib/api';

class MiniChatDockErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/* ────────────────────────────────────────────────────────────────────
 * MiniChatDock — Facebook-style floating chat windows
 * ────────────────────────────────────────────────────────────────────
 * Listens for the `social:open-mini-chat` CustomEvent dispatched by
 * the SocialSidebar friend row. Multiple windows can be open at once.
 *
 * Wiring (all reusing the SAME plumbing the main Messenger page uses):
 *
 *   - Resolve / create the 1-to-1 thread via messagingStore.startUserThread
 *     (no parallel API; this is exactly the same call the /messages page uses)
 *   - Fetch history into the SHARED `messagesByThread[threadId]` cache via
 *     messagingStore.loadThreadMessages — does NOT touch `currentThreadId`
 *     so a popup never clobbers the user's currently-open conversation on
 *     the full Messenger page
 *   - Subscribe to that cache slice per-window for both historical render
 *     and real-time incoming (applyIncomingMessage writes to the same slice)
 *   - Send via messagingStore.sendMessage (same call as /messages page)
 *   - Read typing from the SHARED socket singleton — the dock attaches
 *     ONE `thread:typing` listener (not one per window) and maps by threadId
 *   - Read presence from messagingStore.getPresence(peerId)
 *   - Mark-as-read on open via store.markRead (same as /messages page)
 *   - Unread badge for closed/backgrounded windows reads threads[].unreadCount
 *
 * Single socket: `connectSocket()` returns a singleton. The dock attaches
 * its own typing listener once on mount and never opens a second socket.
 * ──────────────────────────────────────────────────────────────────── */

interface MiniChatPeer {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  /** Có sẵn hội thoại (vd. hội thoại HỖ TRỢ loại ADMIN từ bảng "Đoạn chat") ⇒ mở thẳng nó,
   *  không tạo/tìm hội thoại 1-1 bằng startUserThread. */
  threadId?: number;
}

interface ChatWindowState {
  peer: MiniChatPeer;
  isOpen: boolean;
  isMinimized: boolean;
  /** DM thread id once resolved (null while loading). */
  threadId: number | null;
  /** True while the first loadThreadMessages call is in flight. */
  historyLoading: boolean;
  /** Mở hội thoại thất bại (mất mạng…) ⇒ hiện "Thử lại" thay vì kẹt "Đang kết nối…" mãi. */
  loadError?: boolean;
}

// Cỡ khung theo Messenger trên Facebook (≈ 338 × 455) — người dùng thấy 320×380 quá nhỏ (11/11/2026).
const WINDOW_WIDTH = 338;
const WINDOW_HEIGHT = 455;
/** Cột bong bóng (khung đã thu nhỏ) nằm ngay TRÊN nút robot AI (fixed bottom-6 right-6, ~64px). */
const BUBBLE_RIGHT = 38;
const BUBBLE_BOTTOM = 112;
const BUBBLE_SIZE = 52;
const WINDOW_GAP = 12;
/** Khung mở xếp bên TRÁI cột bong bóng, áp sát mép dưới như Facebook. */
const RIGHT_OFFSET = 116;
const BOTTOM_OFFSET = 0; // áp sát mép dưới như Facebook
const MAX_VISIBLE = 3; // trần cứng; màn hẹp hơn thì tính theo bề ngang (soKhungVua)

function MiniChatDockInner() {
  const [windows, setWindows] = useState<ChatWindowState[]>([]);
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  // ─── Live store subscriptions ─────────────────────────────
  // The main /messages page is the source of truth for messages +
  // presence + thread metadata; the popup merely renders a slice of
  // it. We subscribe through the shared Zustand store so opening a
  // popup never duplicates state — incoming messages on one surface
  // are visible on the other without an extra fetch.
  //
  // We pull the entire `messagesByThread` map and `threads` array
  // here at the parent level (cheap; the store already memoises) and
  // each window derives its own slice via useMemo. This keeps the
  // subscription count O(1) regardless of how many popups are open.
  const messagesByThread = useMessagingStore((s) => s.messagesByThread);
  const threads = useMessagingStore((s) => s.threads);
  const presence = useMessagingStore((s) => s.presence);

  // Quick lookup: peerId -> unreadCount, derived from the shared
  // threads list. Recomputed only when threads changes.
  const unreadByPeerId = useMemo(() => {
    const map = new Map<number, number>();
    for (const t of threads) {
      const peerId = t.peer?.id;
      if (typeof peerId === 'number') {
        map.set(peerId, t.unreadCount ?? 0);
      }
    }
    return map;
  }, [threads]);

  // Resolve thread + load history + join socket room + mark read.
  const resolveThread = useCallback(async (peerId: number, knownThreadId?: number) => {
    if (!isAuthenticated) return;
    try {
      const threadId = knownThreadId ?? await useMessagingStore.getState().startUserThread(peerId);
      // Reconcile the peer from the authoritative thread record (startUserThread
      // ran loadThreads()). The sidebar-supplied avatar/name can be null or
      // stale; the thread's peer carries the canonical values, which fixes the
      // "header shows initials instead of the real avatar" case.
      const storeThread = useMessagingStore
        .getState()
        .threads.find((t) => t.id === threadId || t.peer?.id === peerId);
      const canonicalPeer = storeThread?.peer;
      setWindows((prev) =>
        prev.map((w) =>
          w.peer.id === peerId
            ? {
                ...w,
                threadId,
                historyLoading: true,
                loadError: false,
                peer: canonicalPeer
                  ? {
                      ...w.peer,
                      avatarUrl: canonicalPeer.avatarUrl ?? w.peer.avatarUrl,
                      displayName: canonicalPeer.displayName ?? w.peer.displayName,
                      username: canonicalPeer.username ?? w.peer.username,
                    }
                  : w.peer,
              }
            : w,
        ),
      );
      // Connect the socket for live updates, but DON'T await it here: if
      // connectSocket() rejects/times out it must not abort the history fetch
      // below (that left the dock permanently on the empty "start a
      // conversation" state). loadThreadMessages' internal joinThread is
      // queue-safe and joins the room once the socket comes up.
      connectSocket().catch(() => {});
      // Fetch + cache + join + markRead via the same REST + cache plumbing the
      // /messages page uses, just without setting currentThreadId.
      await useMessagingStore.getState().loadThreadMessages(threadId);
      setWindows((prev) =>
        prev.map((w) =>
          w.peer.id === peerId ? { ...w, historyLoading: false } : w,
        ),
      );
    } catch {
      setWindows((prev) =>
        prev.map((w) =>
          w.peer.id === peerId ? { ...w, historyLoading: false, loadError: !w.threadId } : w,
        ),
      );
    }
  }, [isAuthenticated]);

  // Mạng vừa có lại ⇒ tự mở lại những khung còn chưa kết nối được (thay vì kẹt "Đang kết nối…").
  const windowsRef = useRef<ChatWindowState[]>([]);
  windowsRef.current = windows;
  useEffect(() => {
    const onOnline = () => {
      for (const w of windowsRef.current) if (!w.threadId) void resolveThread(w.peer.id, w.peer.threadId);
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [resolveThread]);

  // Gọi thoại/video từ khung nhỏ: một màn hình gọi dùng chung cho cả dock.
  const realtimeOn = useMessagingStore((s) => s.isConnected);
  const [cuocGoi, setCuocGoi] = useState<{ threadId: number; peer: MiniChatPeer; goiDi: number; goiVideo: number } | null>(null);

  // ─── Listener: opened from the sidebar ───────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<MiniChatPeer>).detail;
      if (!detail || !detail.id) return;
      setWindows((prev) => {
        const existing = prev.find((w) => w.peer.id === detail.id);
        if (existing) {
          // Mở lại một khung đã có ⇒ đưa lên cuối (khung mới nhất, sát bong bóng) và bung ra.
          return [
            ...prev.filter((w) => w.peer.id !== detail.id),
            { ...existing, isOpen: true, isMinimized: false },
          ];
        }
        return [
          ...prev,
          {
            peer: detail,
            isOpen: true,
            isMinimized: false,
            threadId: null,
            historyLoading: false,
          },
        ];
      });
      // Kick off async thread resolution + history load.
      void resolveThread(detail.id, detail.threadId);
    };
    window.addEventListener('social:open-mini-chat', onOpen as EventListener);
    return () =>
      window.removeEventListener('social:open-mini-chat', onOpen as EventListener);
  }, [resolveThread]);

  const closeWindow = useCallback((peerId: number) => {
    setWindows((prev) => {
      const win = prev.find((w) => w.peer.id === peerId);
      if (win?.threadId) emitTyping(win.threadId, false);
      return prev.filter((w) => w.peer.id !== peerId);
    });
  }, []);

  const toggleMinimize = useCallback((id: number) => {
    setWindows((prev) => {
      const w = prev.find((x) => x.peer.id === id);
      if (!w) return prev;
      // Bung một bong bóng ⇒ đưa khung đó lên cuối (vị trí mới nhất, sát mép phải).
      if (w.isMinimized) return [...prev.filter((x) => x.peer.id !== id), { ...w, isMinimized: false }];
      return prev.map((x) => (x.peer.id === id ? { ...x, isMinimized: true } : x));
    });
  }, []);

  // Số khung mở vừa bề ngang màn hình (còn lại thu thành bong bóng, như Facebook).
  const [vw, setVw] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth));
  useEffect(() => {
    const on = () => setVw(window.innerWidth);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const soKhungVua = Math.max(1, Math.min(MAX_VISIBLE, Math.floor((vw - RIGHT_OFFSET - 16) / (WINDOW_WIDTH + WINDOW_GAP))));

  const visibleWindows = useMemo(() => {
    const expanded = windows.filter((w) => w.isOpen && !w.isMinimized);
    return expanded.slice(-soKhungVua);
  }, [windows, soKhungVua]);
  /** Bong bóng: khung đã thu nhỏ + khung mở bị đẩy ra vì hết chỗ. Mới nhất ở dưới cùng. */
  const bubbles = useMemo(() => {
    const shown = new Set(visibleWindows.map((w) => w.peer.id));
    return windows.filter((w) => w.isOpen && !shown.has(w.peer.id)).slice(-6);
  }, [windows, visibleWindows]);

  const overlay = realtimeOn ? (
    <CuocGoiOverlay
      threadId={cuocGoi?.threadId}
      peerId={cuocGoi?.peer.id}
      peerName={cuocGoi?.peer.displayName}
      peerAvatar={cuocGoi?.peer.avatarUrl ?? null}
      goiDi={cuocGoi?.goiDi ?? 0}
      goiVideo={cuocGoi?.goiVideo ?? 0}
    />
  ) : null;

  if (windows.length === 0) return overlay;

  return (
    <>
    {overlay}
    <div
      className="pointer-events-none fixed inset-0 z-[120]"
      aria-live="polite"
    >
      {/* Cột bong bóng (như Messenger trên Facebook): bấm ⇒ bung khung, rê chuột ⇒ hiện nút đóng */}
      <div className="ms-root pointer-events-auto absolute flex flex-col-reverse items-center gap-2.5" style={{ right: BUBBLE_RIGHT, bottom: BUBBLE_BOTTOM }}>
        <AnimatePresence>
          {bubbles.map((w) => {
            const unread = unreadByPeerId.get(w.peer.id) ?? 0;
            const online = presence.byUserId[w.peer.id]?.online ?? false;
            const ten = w.peer.displayName || w.peer.username;
            return (
              <motion.div
                key={`b-${w.peer.id}`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                className="group relative"
                style={{ width: BUBBLE_SIZE, height: BUBBLE_SIZE }}
              >
                <button
                  type="button"
                  onClick={() => toggleMinimize(w.peer.id)}
                  aria-label={`Mở đoạn chat với ${ten}`}
                  title={ten}
                  className="block h-full w-full rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.25)] transition-transform hover:scale-105"
                >
                  <AnhDaiDienTin src={w.peer.avatarUrl} ten={ten} size={BUBBLE_SIZE} online={online} vien="var(--ms-bg)" />
                </button>
                {unread > 0 && (
                  <span className="pointer-events-none absolute -left-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--ms-danger)] px-1 text-[11px] font-bold text-white ring-2 ring-[var(--ms-bg)]">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => closeWindow(w.peer.id)}
                  aria-label={`Đóng đoạn chat với ${ten}`}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ms-menu)] text-text-secondary opacity-0 shadow ring-1 ring-[var(--ms-line)] transition-opacity hover:text-text-primary focus:opacity-100 group-hover:opacity-100"
                >
                  <X size={11} weight="bold" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="pointer-events-auto absolute bottom-0 right-0 flex items-end gap-3 p-0">
        <AnimatePresence>
          {visibleWindows.map((w, i) => {
            const visibleIndex = visibleWindows.length - 1 - i;
            const rightOffset =
              RIGHT_OFFSET + visibleIndex * (WINDOW_WIDTH + WINDOW_GAP);

            // Slice the shared cache for this window. Empty array if
            // we haven't loaded yet OR the server returned nothing.
            const messages = w.threadId ? messagesByThread[w.threadId] ?? [] : [];

            // Use the live presence snapshot for the peer. Special-
            // case: if this is the current user themselves (e.g. via
            // a future "self-chat" admin thread), show online.
            const isPeerOnline = !!presence.byUserId[w.peer.id]?.online;

            // Unread badge (read from the shared threads list, not
            // a local counter). The store's applyIncomingMessage
            // bumps threads[].unreadCount for non-active threads; we
            // render whatever the store says.
            const peerUnread = unreadByPeerId.get(w.peer.id) ?? 0;

            return (
              <ChatWindow
                key={w.peer.id}
                window={w}
                messages={messages}
                isPeerOnline={isPeerOnline}
                peerUnread={peerUnread}
                rightOffset={rightOffset}
                onRetry={() => {
                  setWindows((prev) => prev.map((x) => (x.peer.id === w.peer.id ? { ...x, loadError: false } : x)));
                  void resolveThread(w.peer.id, w.peer.threadId);
                }}
                onOpenFull={() => {
                  router.push(w.threadId ? `/messages?thread=${w.threadId}` : `/messages?peer=${w.peer.id}`);
                  window.setTimeout(() => closeWindow(w.peer.id), 0);
                }}
                onCall={(video) => {
                  if (!w.threadId) return;
                  if (!realtimeOn) { toast.error('Chưa có kết nối realtime — chưa gọi được. Thử lại sau giây lát.'); return; }
                  setCuocGoi((c) => ({
                    threadId: w.threadId!,
                    peer: w.peer,
                    goiDi: (c?.goiDi ?? 0) + (video ? 0 : 1),
                    goiVideo: (c?.goiVideo ?? 0) + (video ? 1 : 0),
                  }));
                }}
                onToggleMinimize={() => toggleMinimize(w.peer.id)}
                onClose={() => closeWindow(w.peer.id)}
              />
            );
          })}
        </AnimatePresence>
      </div>
    </div>
    </>
  );
}

/* ────────────────────────────────────────────────────────────────────
 * ChatWindow — one floating popup. Renders the same dark glass UI as
 * before; the body now shows real messages from the shared cache.
 * ──────────────────────────────────────────────────────────────────── */

interface ChatWindowProps {
  window: ChatWindowState;
  messages: MessagingMessage[];
  isPeerOnline: boolean;
  peerUnread: number;
  rightOffset: number;
  onToggleMinimize: () => void;
  onClose: () => void;
  onCall: (video: boolean) => void;
  onRetry: () => void;
  onOpenFull: () => void;
}

function ChatWindow({
  window: w,
  messages,
  isPeerOnline,
  peerUnread,
  rightOffset,
  onToggleMinimize,
  onClose,
  onCall,
  onRetry,
  onOpenFull,
}: ChatWindowProps) {
  const { user } = useAuthStore();
  const router = useRouter();
  const selfId = user?.id ?? null;
  const { chuDe } = useTuyChinhHoiThoai(w.threadId);
  const dangGo = useMessagingStore((s) => {
    if (!w.threadId) return false;
    const m = s.typing.byThread[w.threadId];
    return !!m && Object.entries(m).some(([uid, han]) => Number(uid) !== selfId && han > Date.now());
  });

  // Mark-as-read khi khung đang mở VÀ có tin mới của người kia. Store chỉ tự
  // đánh dấu khi `currentThreadId` khớp (đang ở /messages); khung nổi tự gọi.
  // Theo từng tin (không theo lần mở): khung có thể mở hàng phút không có tin mới.
  const lastMarkedReadIdRef = useRef<number | null>(null);
  useEffect(() => {
    if (!w.threadId) return;
    if (w.isMinimized) return;
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.senderId === selfId) return;
    if (last.id === lastMarkedReadIdRef.current) return;
    lastMarkedReadIdRef.current = last.id;
    void useMessagingStore.getState().markRead(w.threadId);
  }, [messages, w.threadId, w.isMinimized, selfId]);

  const peerName = w.peer?.displayName ?? w.peer?.username ?? '';
  /** Hội thoại hỗ trợ chưa có admin nhận (không có người cụ thể) ⇒ id âm, không gọi/không có trang cá nhân. */
  const khongCoNguoi = w.peer.id < 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  // Quyền riêng tư: chỉ "Đang hoạt động" khi online — không "Hoạt động N phút trước".
  const trangThai = dangGo ? 'Đang soạn tin…' : isPeerOnline ? 'Đang hoạt động' : '';

  const iconBtn = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ms-accent)] transition-colors hover:bg-[var(--ms-fill-2)]';
  const mucMenu = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[14px] font-medium text-text-primary hover:bg-[var(--ms-fill-2)]';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 30, scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      data-mini-chat-window=""
      className="ms-root absolute flex flex-col overflow-hidden rounded-t-lg bg-[var(--ms-bg)] shadow-[0_12px_28px_rgba(0,0,0,0.22),0_2px_4px_rgba(0,0,0,0.1)] ring-1 ring-[var(--ms-line)]"
      style={{
        width: WINDOW_WIDTH,
        maxWidth: 'calc(100vw - 32px)',
        maxHeight: 'calc(100dvh - 40px)',
        height: w.isMinimized ? 56 : WINDOW_HEIGHT,
        right: rightOffset,
        bottom: BOTTOM_OFFSET,
        transition: 'height 0.18s ease',
        ...bienChuDe(chuDe),
      }}
    >
      {/* ── Đầu khung (như Messenger): ảnh + tên ⌄ · gọi thoại · gọi video · thu nhỏ · đóng ── */}
      <div className="flex w-full items-center gap-0.5 border-b border-[var(--ms-line)] px-1.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="relative min-w-0 flex-1" ref={menuRef}>
          <button
            type="button"
            onClick={() => (w.isMinimized ? onToggleMinimize() : setMenuOpen((v) => !v))}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex w-full min-w-0 items-center gap-2 rounded-lg py-1 pl-1 pr-1.5 text-left transition-colors hover:bg-[var(--ms-fill-1)]"
          >
            <AnhDaiDienTin src={w.peer?.avatarUrl} ten={peerName} size={32} online={isPeerOnline} />
            <div className="min-w-0">
              <p className="flex items-center gap-0.5 text-[15px] font-semibold leading-tight text-text-primary">
                <span className="truncate">{peerName}</span>
                <CaretDown size={14} weight="bold" className="shrink-0 text-[var(--ms-accent)]" />
              </p>
              {trangThai && <p className="truncate text-[11.5px] leading-tight text-text-muted">{trangThai}</p>}
            </div>
            {w.isMinimized && peerUnread > 0 && (
              <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--ms-danger)] px-1.5 text-[10px] font-bold text-white" aria-label={`${peerUnread} tin nhắn chưa đọc`}>
                {peerUnread > 99 ? '99+' : peerUnread}
              </span>
            )}
          </button>
          {menuOpen && (
            <div role="menu" className="absolute left-0 top-full z-10 mt-1 w-60 overflow-hidden rounded-lg bg-[var(--ms-menu)] p-1 shadow-[var(--ms-menu-shadow)]">
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onOpenFull(); }} className={mucMenu}>
                <ArrowsOutSimple size={18} className="text-text-secondary" />Mở trong trang Tin nhắn
              </button>
              {!khongCoNguoi && (
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); router.push(`/profile/${w.peer.id}`); }} className={mucMenu}>
                  <UserCircle size={18} className="text-text-secondary" />Xem trang cá nhân
                </button>
              )}
              {w.threadId && (
                <>
                  <div className="my-1 border-t border-[var(--ms-line)]" />
                  <p className="px-2.5 pb-1 pt-0.5 text-[12px] font-semibold text-text-muted">Chủ đề</p>
                  <div className="grid grid-cols-5 gap-1.5 px-2.5 pb-2">
                    {CHU_DE.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        title={c.ten}
                        aria-label={`Chủ đề ${c.ten}`}
                        onClick={() => datTuyChinh(w.threadId!, { chuDe: c.id })}
                        className={`aspect-square rounded-full ring-offset-2 ring-offset-[var(--ms-menu)] ${chuDe.id === c.id ? 'ring-2 ring-[var(--ms-text)]' : ''}`}
                        style={{ background: c.own }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <button type="button" onClick={() => onCall(false)} disabled={!w.threadId || khongCoNguoi} aria-label="Gọi thoại" title="Gọi thoại" className={`${iconBtn} disabled:opacity-40`}>
          <Phone size={19} weight="fill" />
        </button>
        <button type="button" onClick={() => onCall(true)} disabled={!w.threadId || khongCoNguoi} aria-label="Gọi video" title="Gọi video" className={`${iconBtn} disabled:opacity-40`}>
          <VideoCamera size={20} weight="fill" />
        </button>
        <button type="button" onClick={(e) => { e.stopPropagation(); onToggleMinimize(); }} aria-label={w.isMinimized ? 'Mở rộng' : 'Thu nhỏ'} title={w.isMinimized ? 'Mở rộng' : 'Thu nhỏ'} className={iconBtn}>
          <Minus size={19} weight="bold" />
        </button>
        <button type="button" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Đóng" title="Đóng" className={iconBtn}>
          <X size={19} weight="bold" />
        </button>
      </div>

      {!w.isMinimized && (
        <>
          <div className="min-h-0 flex-1 text-sm" data-testid={`mini-chat-scroll-${w.peer.id}`}>
            {w.loadError ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                <WifiSlash size={26} className="text-text-muted" />
                <p className="text-[13px] text-text-secondary">Chưa kết nối được tới hội thoại. Kiểm tra mạng rồi thử lại.</p>
                <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ms-accent)] px-3.5 py-1.5 text-[13px] font-semibold text-white hover:opacity-90">
                  <ArrowClockwise size={14} weight="bold" />Thử lại
                </button>
              </div>
            ) : !w.threadId || (w.historyLoading && messages.length === 0) ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 py-8 text-center text-[12px] text-text-muted">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--ms-fill-3)] border-t-[var(--ms-accent)]" />
                <span>Đang tải hội thoại…</span>
              </div>
            ) : (
              <MessageList threadId={w.threadId} gon />
            )}
          </div>

          {w.threadId ? (
            <MessageInput threadId={w.threadId} gon tuDongFocus />
          ) : (
            <div className="px-3 py-2.5">
              <div className="h-9 rounded-full bg-[var(--ms-field)] px-3 py-2 text-[14px] text-text-muted">Đang kết nối…</div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}

export default function MiniChatDock() {
  return (
    <MiniChatDockErrorBoundary>
      <MiniChatDockInner />
    </MiniChatDockErrorBoundary>
  );
}
