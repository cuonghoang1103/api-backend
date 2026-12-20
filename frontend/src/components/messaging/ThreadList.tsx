'use client';

/**
 * Cột "Đoạn chat" của trang /messages — bố cục kiểu Messenger (21/12/2026):
 *
 *   Đoạn chat                     [⋯] [✎]
 *   ( 🔍 Tìm kiếm trong tin nhắn         )
 *   [Tất cả] [Chưa đọc] [Đã ghim] [Lưu trữ]
 *   ◯ Tên đậm khi chưa đọc            •
 *     Bạn: xem trước · 3 giờ
 *
 * Rê chuột lên một hàng ⇒ nút ⋯ tròn (ghim, tắt thông báo, lưu trữ, đánh dấu
 * đã đọc/chưa đọc, chặn, xoá, báo cáo — ThreadRowMenu). "Đoạn chat đã xoá"
 * (khôi phục được) nằm trong menu ⋯ của tiêu đề.
 *
 * Hội thoại HỖ TRỢ (type ADMIN): trước đây gắn nhãn "HỖ TRỢ" màu lên MỖI
 * hàng — tài khoản admin có hàng chục hội thoại loại này nên danh sách rối
 * (người dùng chụp màn hình 21/12/2026). Nay chỉ một icon tai nghe nhỏ xám
 * cạnh tên.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useMessagingStore } from '@/store/messagingStore';
import { useAuthStore } from '@/store/authStore';
import type { MessagingThread } from '@/lib/api';
import { cn } from '@/lib/utils';
import { thoiGianGon, xemTruocHoiThoai } from '@/lib/tinNhan/chuDe';
import ThreadRowMenu from './ThreadRowMenu';
import NewMessageModal from './NewMessageModal';
import ActiveNowRow from './ActiveNowRow';
import TimNguoiDeNhan from './TimNguoiDeNhan';
import AnhDaiDienTin from './AnhDaiDienTin';
import {
  ArrowBendUpLeft, ArrowClockwise, ArrowCounterClockwise, BellSlash, CaretRight, Checks, DotsThree, Headset,
  MagnifyingGlass, NotePencil, PushPin, ShieldSlash, Trash, X, ChatCircleDots, Archive,
} from './bieuTuong';

type FilterMode = 'all' | 'unread' | 'pinned' | 'archived' | 'deleted';

/** Sự kiện mở tab "Đã xoá" từ chỗ khác (menu ⋯ của trang). */
export const SU_KIEN_LOC = 'tin-nhan:loc';

export function tenHoiThoai(t: MessagingThread): string {
  if (t.type === 'ADMIN' && !t.peer) return 'Hỗ trợ CuongThai';
  return t.peer?.alias || t.peer?.displayName || t.peer?.username || 'Người dùng';
}

export default function ThreadList({ onOpenBlocked }: { onOpenBlocked?: () => void } = {}) {
  const threads = useMessagingStore((s) => s.threads);
  const threadsLoaded = useMessagingStore((s) => s.threadsLoaded);
  const threadsLoading = useMessagingStore((s) => s.threadsLoading);
  const deletedThreads = useMessagingStore((s) => s.deletedThreads);
  const deletedThreadsLoaded = useMessagingStore((s) => s.deletedThreadsLoaded);
  const deletedThreadsLoading = useMessagingStore((s) => s.deletedThreadsLoading);
  const currentThreadId = useMessagingStore((s) => s.currentThreadId);
  const presence = useMessagingStore((s) => s.presence);
  const auth = useAuthStore();
  const selfId = auth.user?.id ?? null;
  const isAdmin = (auth.user?.roles ?? []).some(
    (r) => r.replace('ROLE_', '').toUpperCase() === 'ADMIN',
  );

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [activeMenuThreadId, setActiveMenuThreadId] = useState<number | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);

  useEffect(() => {
    const st = useMessagingStore.getState();
    if (!st.threadsLoaded) void st.loadThreads();
  }, []);

  // Mở tab "Đã xoá" từ menu ⋯ (hoặc nơi khác) qua sự kiện cửa sổ.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<FilterMode>).detail;
      if (d) setFilter(d);
    };
    window.addEventListener(SU_KIEN_LOC, on);
    return () => window.removeEventListener(SU_KIEN_LOC, on);
  }, []);

  useEffect(() => {
    if (filter === 'deleted' && !deletedThreadsLoaded) void useMessagingStore.getState().loadDeletedThreads();
  }, [filter, deletedThreadsLoaded]);

  // Bấm ra ngoài ⇒ đóng menu ⋯ của hàng đang mở.
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!activeMenuThreadId) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setActiveMenuThreadId(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [activeMenuThreadId]);

  const handleStartAdmin = async () => {
    try {
      const st = useMessagingStore.getState();
      const id = await st.startAdminThread();
      await st.openThread(id);
    } catch (e: any) {
      toast.error(e?.userFriendlyMessage ?? e?.message ?? 'Không thể mở cuộc trò chuyện với admin');
    }
  };

  const handleRestore = async (threadId: number) => {
    try {
      await useMessagingStore.getState().restoreChat(threadId);
      toast.success('Đã khôi phục đoạn chat');
    } catch {
      toast.error('Không thể khôi phục đoạn chat');
    }
  };

  const khop = (t: MessagingThread, q: string) => {
    if (!q) return true;
    const name = `${tenHoiThoai(t)} ${t.peer?.username ?? ''}`.toLowerCase();
    return name.includes(q) || (t.lastMessage?.content?.toLowerCase() ?? '').includes(q);
  };

  const visibleThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((t) => {
      const isArchived = !!t.preferences?.archivedAt;
      if (filter === 'archived' && !isArchived) return false;
      if (filter !== 'archived' && isArchived) return false;
      if (filter === 'unread' && !((t.unreadCount ?? 0) > 0 || t.preferences?.markedUnreadAt)) return false;
      if (filter === 'pinned' && !t.preferences?.pinnedAt) return false;
      return khop(t, q);
    });
  }, [threads, query, filter]);

  const visibleDeleted = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deletedThreads.filter((t) => khop(t, q));
  }, [deletedThreads, query]);

  const counts = useMemo(() => ({
    archived: threads.filter((t) => t.preferences?.archivedAt).length,
    pinned: threads.filter((t) => t.preferences?.pinnedAt && !t.preferences?.archivedAt).length,
    unread: threads.filter((t) => !t.preferences?.archivedAt && ((t.unreadCount ?? 0) > 0 || t.preferences?.markedUnreadAt)).length,
  }), [threads]);

  // Tab đang xem rỗng đi (vừa bỏ lưu trữ / bỏ ghim cái cuối) ⇒ về "Tất cả".
  useEffect(() => {
    if (!threadsLoaded || visibleThreads.length > 0 || query) return;
    if ((filter === 'archived' && counts.archived === 0) || (filter === 'pinned' && counts.pinned === 0)) setFilter('all');
  }, [visibleThreads.length, filter, counts.archived, counts.pinned, threadsLoaded, query]);

  const coHoTro = threads.some((t) => t.type === 'ADMIN');

  const tabs: { id: FilterMode; label: string; n?: number }[] = [
    { id: 'all', label: 'Tất cả' },
    { id: 'unread', label: 'Chưa đọc', n: counts.unread },
    { id: 'pinned', label: 'Đã ghim' },
    { id: 'archived', label: 'Lưu trữ' },
  ];

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1 flex-col">
      <NewMessageModal open={composeOpen} onClose={() => setComposeOpen(false)} />

      {/* Tiêu đề cột */}
      <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-3">
        <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-text-primary">Đoạn chat</h1>
        <div className="flex items-center gap-1.5">
          <InboxTopMenu onOpenBlocked={onOpenBlocked} onOpenDeleted={() => setFilter('deleted')} />
          <button
            type="button"
            onClick={() => setComposeOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ms-fill-2)] text-text-primary transition-colors hover:bg-[var(--ms-fill-3)]"
            aria-label="Tin nhắn mới"
            title="Tin nhắn mới"
          >
            <NotePencil size={20} weight="bold" />
          </button>
        </div>
      </div>

      {/* Ô tìm */}
      <div className="shrink-0 px-4 py-2">
        <label className="flex h-9 items-center gap-2 rounded-full bg-[var(--ms-field)] px-3">
          <MagnifyingGlass size={16} className="shrink-0 text-text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm trong tin nhắn"
            aria-label="Tìm kiếm trong tin nhắn"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-text-primary placeholder:text-text-muted focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-text-muted hover:text-text-primary" aria-label="Xoá tìm kiếm">
              <X size={14} weight="bold" />
            </button>
          )}
        </label>
      </div>

      {/* Dải "Đang hoạt động" — chỉ điện thoại (như app Messenger). */}
      <div className="md:hidden">
        <ActiveNowRow />
      </div>

      {filter === 'deleted' ? (
        <div className="flex shrink-0 items-center gap-1 px-2 pb-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary hover:bg-[var(--ms-fill-2)]"
            aria-label="Quay lại tất cả đoạn chat"
          >
            <ArrowBendUpLeft size={16} weight="bold" />
          </button>
          <span className="text-[15px] font-semibold text-text-primary">Đoạn chat đã xoá</span>
        </div>
      ) : (
        <div className="flex shrink-0 gap-1.5 overflow-x-auto px-4 pb-2" role="tablist" style={{ scrollbarWidth: 'none' }}>
          {tabs.map((tb) => (
            <button
              key={tb.id}
              type="button"
              role="tab"
              aria-selected={filter === tb.id}
              onClick={() => setFilter(tb.id)}
              className={cn(
                'flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[14px] font-semibold transition-colors',
                filter === tb.id
                  ? 'bg-[var(--ms-accent-soft)] text-[var(--ms-accent)]'
                  : 'text-text-primary hover:bg-[var(--ms-fill-2)]',
              )}
            >
              {tb.label}
              {!!tb.n && tb.n > 0 && <span className="tabular-nums">{tb.n > 99 ? '99+' : tb.n}</span>}
            </button>
          ))}
        </div>
      )}

      <div className="ms-cuon min-h-0 flex-1 overflow-y-auto px-2 pb-2" data-testid="thread-list">
        {filter !== 'deleted' && <TimNguoiDeNhan query={query} onDaMo={() => setQuery('')} />}

        {filter === 'all' && !query && !isAdmin && threadsLoaded && !coHoTro && (
          <button
            type="button"
            onClick={handleStartAdmin}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--ms-fill-1)]"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ms-accent-soft)] text-[var(--ms-accent)] md:h-12 md:w-12">
              <Headset size={24} weight="fill" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium text-text-primary">Hỗ trợ từ Admin</span>
              <span className="block truncate text-[13px] text-text-muted">Cần giúp gì? Nhắn trực tiếp cho đội ngũ CuongThai</span>
            </span>
            <CaretRight size={16} className="text-text-muted" />
          </button>
        )}

        {filter === 'deleted' ? (
          <DeletedList
            loading={deletedThreadsLoading && !deletedThreadsLoaded}
            threads={visibleDeleted}
            hasQuery={!!query.trim()}
            onRestore={handleRestore}
          />
        ) : threadsLoading && !threadsLoaded ? (
          <SkeletonRows />
        ) : visibleThreads.length === 0 ? (
          <EmptyState
            filter={filter}
            hasQuery={!!query.trim()}
            onStartAdmin={handleStartAdmin}
            onNewMessage={() => setComposeOpen(true)}
            onClearFilter={() => { setFilter('all'); setQuery(''); }}
          />
        ) : (
          <ul>
            {visibleThreads.map((t) => {
              const online = !!(t.peer && presence.byUserId[t.peer.id]?.online);
              const isPinned = !!t.preferences?.pinnedAt;
              const mutedUntil = t.preferences?.mutedUntil;
              const isMuted = mutedUntil ? new Date(mutedUntil) > new Date() : false;
              const chuaDoc = (t.unreadCount ?? 0) > 0 || !!t.preferences?.markedUnreadAt;
              const dangMo = currentThreadId === t.id;
              const menuMo = activeMenuThreadId === t.id;
              const ten = tenHoiThoai(t);
              return (
                <li key={t.id} className="group relative" data-testid="thread-row" data-thread-id={t.id}>
                  <button
                    onClick={() => useMessagingStore.getState().openThread(t.id)}
                    onContextMenu={(e) => { e.preventDefault(); setActiveMenuThreadId(t.id); }}
                    title={t.peer?.username ? `@${t.peer.username}` : undefined}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-2 py-2 pr-3 text-left transition-colors',
                      dangMo ? 'bg-[var(--ms-accent-soft)]' : 'hover:bg-[var(--ms-fill-1)]',
                    )}
                  >
                    <AnhDaiDienTin src={t.peer?.avatarUrl} ten={ten} online={online} size={56} vien="var(--ms-side)" className="md:!h-12 md:!w-12" />
                    <div className="min-w-0 flex-1">
                      <p className={cn('flex min-w-0 items-center gap-1 text-[15px] text-text-primary', chuaDoc ? 'font-semibold' : 'font-normal')}>
                        <span className="truncate">{ten}</span>
                        {t.type === 'ADMIN' && <Headset size={14} className="shrink-0 text-text-muted" aria-label="Hội thoại hỗ trợ" />}
                      </p>
                      <p className={cn('flex min-w-0 items-center gap-1 text-[13px]', chuaDoc ? 'font-semibold text-text-primary' : 'text-text-muted')}>
                        <span className="truncate">{xemTruocHoiThoai(t.lastMessage, selfId)}</span>
                        {t.lastMessageAt && <span className="shrink-0">· {thoiGianGon(t.lastMessageAt)}</span>}
                      </p>
                    </div>
                    <span className={cn('flex shrink-0 items-center gap-1.5 transition-opacity', 'md:group-hover:opacity-0', menuMo && 'opacity-0')}>
                      {isPinned && <PushPin size={14} weight="fill" className="text-text-muted" aria-label="Đã ghim" />}
                      {isMuted && <BellSlash size={14} className="text-text-muted" aria-label="Đã tắt thông báo" />}
                      {chuaDoc && <span className="h-3 w-3 rounded-full bg-[var(--ms-accent)]" aria-label="Chưa đọc" />}
                    </span>
                  </button>

                  <button
                    data-kebab
                    onClick={(e) => { e.stopPropagation(); setActiveMenuThreadId((cur) => (cur === t.id ? null : t.id)); }}
                    className={cn(
                      'absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--ms-menu)] text-text-secondary shadow-[0_1px_4px_rgba(0,0,0,0.18)] ring-1 ring-[var(--ms-line)] transition-opacity hover:text-text-primary',
                      menuMo ? 'opacity-100' : 'opacity-0 focus:opacity-100 group-hover:opacity-100',
                    )}
                    aria-label={`Tuỳ chọn cho ${ten}`}
                    aria-haspopup="menu"
                    aria-expanded={menuMo}
                  >
                    <DotsThree size={18} weight="bold" />
                  </button>

                  <AnimatePresence>
                    {menuMo && <ThreadRowMenu thread={t} onClose={() => setActiveMenuThreadId(null)} />}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-1 p-1" aria-label="Đang tải đoạn chat">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 px-2 py-2">
          <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-[var(--ms-fill-2)]" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/5 animate-pulse rounded-full bg-[var(--ms-fill-2)]" />
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-[var(--ms-fill-1)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── "Đã xoá": khôi phục đoạn chat đã xoá-với-mình ─────────────────
function DeletedList({
  loading,
  threads,
  hasQuery,
  onRestore,
}: {
  loading: boolean;
  threads: MessagingThread[];
  hasQuery: boolean;
  onRestore: (threadId: number) => void;
}) {
  if (loading) return <SkeletonRows />;
  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
        <Trash size={36} className="text-text-muted opacity-60" />
        <p className="text-[14px] font-medium text-text-secondary">{hasQuery ? 'Không tìm thấy kết quả' : 'Chưa có đoạn chat đã xoá'}</p>
        <p className="text-[12.5px] text-text-muted">Đoạn chat bạn xoá nằm ở đây và khôi phục được bất cứ lúc nào.</p>
      </div>
    );
  }
  return (
    <ul>
      {threads.map((t) => <DeletedRow key={t.id} thread={t} onRestore={onRestore} />)}
    </ul>
  );
}

function DeletedRow({ thread, onRestore }: { thread: MessagingThread; onRestore: (threadId: number) => void }) {
  const [restoring, setRestoring] = useState(false);
  const name = tenHoiThoai(thread);
  const handle = async () => {
    if (restoring) return;
    setRestoring(true);
    try { await onRestore(thread.id); } finally { setRestoring(false); }
  };
  return (
    <li className="flex items-center gap-3 rounded-lg px-2 py-2">
      <AnhDaiDienTin src={thread.peer?.avatarUrl} ten={name} size={48} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium text-text-primary">{name}</p>
        <p className="truncate text-[13px] text-text-muted">{xemTruocHoiThoai(thread.lastMessage, null)}</p>
      </div>
      <button
        onClick={handle}
        disabled={restoring}
        className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--ms-accent-soft)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ms-accent)] transition-opacity hover:opacity-80 disabled:opacity-50"
        title="Khôi phục đoạn chat"
      >
        <ArrowCounterClockwise size={14} weight="bold" className={cn(restoring && 'animate-spin')} />
        Khôi phục
      </button>
    </li>
  );
}

function EmptyState({
  filter,
  hasQuery,
  onStartAdmin,
  onNewMessage,
  onClearFilter,
}: {
  filter: FilterMode;
  hasQuery: boolean;
  onStartAdmin: () => void;
  onNewMessage: () => void;
  onClearFilter: () => void;
}) {
  let title = 'Chưa có đoạn chat nào';
  let hint = 'Tìm bạn bè để bắt đầu trò chuyện.';
  let Icon = ChatCircleDots;
  if (hasQuery) { title = 'Không tìm thấy kết quả'; hint = 'Thử từ khoá khác.'; Icon = MagnifyingGlass; }
  else if (filter === 'archived') { title = 'Không có đoạn chat lưu trữ'; hint = 'Lưu trữ giúp gọn danh sách mà vẫn giữ lịch sử.'; Icon = Archive; }
  else if (filter === 'unread') { title = 'Bạn đã đọc hết rồi!'; hint = 'Không có đoạn chat chưa đọc.'; Icon = Checks; }
  else if (filter === 'pinned') { title = 'Chưa ghim đoạn chat nào'; hint = 'Ghim để đoạn chat luôn nằm trên cùng.'; Icon = PushPin; }
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-12 text-center">
      <Icon size={36} className="mb-1 text-text-muted opacity-60" />
      <p className="text-[14px] font-medium text-text-secondary">{title}</p>
      <p className="text-[12.5px] text-text-muted">{hint}</p>
      {filter === 'all' && !hasQuery ? (
        <div className="mt-2 flex gap-2">
          <button onClick={onNewMessage} className="rounded-lg bg-[var(--ms-accent)] px-3 py-1.5 text-[13px] font-semibold text-white hover:opacity-90">
            Tin nhắn mới
          </button>
          <button onClick={onStartAdmin} className="rounded-lg bg-[var(--ms-fill-2)] px-3 py-1.5 text-[13px] font-semibold text-text-primary hover:bg-[var(--ms-fill-3)]">
            Chat với Admin
          </button>
        </div>
      ) : (
        <button onClick={onClearFilter} className="mt-2 rounded-lg bg-[var(--ms-fill-2)] px-3 py-1.5 text-[13px] font-semibold text-text-primary hover:bg-[var(--ms-fill-3)]">
          Xem tất cả đoạn chat
        </button>
      )}
    </div>
  );
}

// ── Menu ⋯ của tiêu đề cột: đã chặn · đọc hết · đã xoá · làm mới ──
function InboxTopMenu({ onOpenBlocked, onOpenDeleted }: { onOpenBlocked?: () => void; onOpenDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const blockedCount = useMessagingStore((s) => s.blockedUsers.length);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleRefresh = async () => {
    setOpen(false);
    try {
      await useMessagingStore.getState().loadThreads();
      toast.success('Đã làm mới');
    } catch {
      toast.error('Không thể làm mới');
    }
  };

  const handleMarkAllRead = async () => {
    setOpen(false);
    setMarkingAll(true);
    try {
      const store = useMessagingStore.getState();
      await Promise.allSettled(
        store.threads.filter((t) => (t.unreadCount ?? 0) > 0).map((t) => store.markRead(t.id)),
      );
      await store.loadThreads();
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch {
      toast.error('Không thể đánh dấu tất cả đã đọc');
    } finally {
      setMarkingAll(false);
    }
  };

  const muc = 'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[14px] font-medium text-text-primary hover:bg-[var(--ms-fill-2)] disabled:opacity-50';

  return (
    // Menu mở sang PHẢI của nút? Không — nút nằm sát mép phải cột ⇒ mở về TRÁI,
    // nhưng neo `right-0` trong cột nên không tràn ra ngoài (app desktop từng cắt
    // mất nửa chữ sau thanh bên, 04/10/2026).
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((s) => !s)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ms-fill-2)] text-text-primary transition-colors hover:bg-[var(--ms-fill-3)]"
        aria-label="Tuỳ chọn hộp thư"
        title="Tuỳ chọn"
        aria-expanded={open}
      >
        <DotsThree size={20} weight="bold" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full z-30 mt-1.5 w-64 origin-top-right rounded-xl bg-[var(--ms-menu)] p-1.5 shadow-[var(--ms-menu-shadow)]"
          >
            <button onClick={handleMarkAllRead} disabled={markingAll} className={muc}>
              <Checks size={18} /> Đánh dấu tất cả là đã đọc
            </button>
            <button onClick={() => { setOpen(false); onOpenDeleted(); }} className={muc}>
              <Trash size={18} /> Đoạn chat đã xoá
            </button>
            {onOpenBlocked && (
              <button onClick={() => { setOpen(false); onOpenBlocked(); }} className={muc}>
                <ShieldSlash size={18} />
                <span className="flex-1">Người dùng đã chặn</span>
                {blockedCount > 0 && <span className="text-[12px] tabular-nums text-text-muted">{blockedCount}</span>}
              </button>
            )}
            <div className="my-1 border-t border-[var(--ms-line)]" />
            <button onClick={handleRefresh} className={muc}>
              <ArrowClockwise size={18} /> Làm mới
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
