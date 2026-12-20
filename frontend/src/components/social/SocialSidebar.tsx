'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, Loader2, MessageCircle } from 'lucide-react';
// Phosphor (21/12/2026): khung trái /feed theo kiểu menu Facebook — mỗi mục một icon MÀU RIÊNG (duotone; đang ở trang
// ⇒ fill), không ô nền tím, không vạch gradient. Màu đạt ≥ 3:1 trên nền sáng; theme tối nâng sáng ở ui-v3.css.
import { House } from '@phosphor-icons/react/dist/csr/House';
import { UsersThree } from '@phosphor-icons/react/dist/csr/UsersThree';
import { ChatCircleDots } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { UserCircle } from '@phosphor-icons/react/dist/csr/UserCircle';
import { Article } from '@phosphor-icons/react/dist/csr/Article';
import { FolderOpen } from '@phosphor-icons/react/dist/csr/FolderOpen';
import { MusicNotes } from '@phosphor-icons/react/dist/csr/MusicNotes';
import { Wallet } from '@phosphor-icons/react/dist/csr/Wallet';
import { BookmarkSimple } from '@phosphor-icons/react/dist/csr/BookmarkSimple';
import { ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { Tray } from '@phosphor-icons/react/dist/csr/Tray';
import { Folder } from '@phosphor-icons/react/dist/csr/Folder';
import type { Icon as PhIcon } from '@phosphor-icons/react/dist/lib/types';
import { useAuthStore } from '@/store/authStore';
import { useMusicAccess } from '@/hooks/useMusicAccess';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { socialApi } from '@/lib/api';
import { socialUserApi, friendApi } from '@/lib/api';
import type { FeedCollection } from '@/types/social';
import SafeAvatar from '@/components/ui/SafeAvatar';

interface SocialSidebarProps {
  unreadNotifications?: number;
  unreadMessages?: number;
}

/** Fetches the user's collection list. Stale for 30s so the
 *  sidebar always shows fresh counts without hammering the API.
 *  `enabled` must be auth-gated by the caller — /feed/collections is a
 *  per-user endpoint and 401s for guests (same pattern as the
 *  friend-request-count query below). */
function useCollections(enabled: boolean) {
  return useQuery({
    queryKey: ['sidebar-collections'] as const,
    queryFn: () =>
      socialApi
        .listCollectionsV2()
        .then((r: any) => r.data.data as {
          collections: FeedCollection[];
          uncategorized: number;
          total: number;
        }),
    staleTime: 30_000,
    retry: false,
    enabled: typeof window !== 'undefined' && enabled,
  });
}

/**
 * Left navigation column of the 3-column social layout.
 * Compact icon-only on the rail; expands to icon+label on hover
 * (or always-expanded on >=lg screens). Active route is highlighted
 * with the violet accent so users can see where they are at a glance.
 *
 * Items here mirror the top-level destination of the social app.
 * They are decorative; the real navigation happens in the right
 * Navbar. We keep this rail small and consistent so the centre
 * column (the feed) keeps the visual focus.
 */
export default function SocialSidebar({
  unreadNotifications = 0,
  unreadMessages = 0,
}: SocialSidebarProps) {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isAdmin = mounted && (user as any)?.roles?.some((r: string) =>
    ['admin', 'ADMIN', 'ROLE_ADMIN', 'SUPER_ADMIN'].includes(r)
  );

  const { hasAccess: hasMusicAccess } = useMusicAccess();

  // Pending incoming friend-request count → drives the badge on the
  // "Bạn bè" nav row. Stale for 30s; only when logged in.
  const { data: friendRequestCount = 0 } = useQuery({
    queryKey: ['friend-request-count'] as const,
    queryFn: () => friendApi.requestCount().then((r) => r.data.data.count),
    staleTime: 30_000,
    retry: false,
    enabled: mounted && !!user,
  });

  const items: NavRow[] = [
    { href: '/', label: 'Home', icon: House, tone: '#2563EB', exact: true },
    { href: '/friends', label: 'Bạn bè', icon: UsersThree, tone: '#0F766E', badge: friendRequestCount },
    { href: '/messages', label: 'Messages', icon: ChatCircleDots, tone: '#6D4AFF', badge: unreadMessages },
    { href: '/about', label: 'About', icon: UserCircle, tone: '#52525B' },
  ];

  const explore: NavRow[] = [
    { href: '/tech-trends', label: 'Blog', icon: Article, tone: '#C2410C' },
    { href: '/projects', label: 'Projects', icon: FolderOpen, tone: '#15803D' },
    // /music only when the viewer is granted access (3-tier, realtime).
    ...(hasMusicAccess ? [{ href: '/music', label: 'Music', icon: MusicNotes, tone: '#DB2777' }] : []),
    { href: '/finance', label: 'MoneyFlow', icon: Wallet, tone: '#0369A1' },
  ];

  return (
    <aside className="sticky top-20 self-start w-full">
      <div className="ct-snav space-y-0.5">
        {items.map((it) => (
          <SideRow key={it.href} it={it} active={it.exact ? pathname === it.href : !!pathname?.startsWith(it.href)} />
        ))}
      </div>

      {/* ── Saved Collections ─────────────────────────────────── */}
      <CollectionsSection />

      {/* ── Online Users / Suggestions ─────────────────────────── */}
      <FriendsSection />

      <div className="ct-snav__head">Khám phá</div>
      <div className="ct-snav mt-1 space-y-0.5">
        {explore.map((it) => (
          <SideRow key={it.href} it={it} active={!!pathname?.startsWith(it.href)} />
        ))}
      </div>

      {mounted && isAdmin && (
        <>
          <div className="ct-snav__head">Quản trị</div>
          <div className="ct-snav mt-1">
            <SideRow it={{ href: '/admin', label: 'Admin Panel', icon: ShieldCheck, tone: '#B45309' }} active={!!pathname?.startsWith('/admin')} />
          </div>
        </>
      )}
    </aside>
  );
}

interface NavRow {
  href: string;
  label: string;
  icon: PhIcon;
  /** Màu icon riêng của mục (kiểu menu Facebook). */
  tone: string;
  exact?: boolean;
  badge?: number;
}

/** Một dòng của khung trái: icon màu riêng + nhãn + số đếm. Kiểu ở ui-v3.css (`.ct-snav__row`). */
function SideRow({ it, active }: { it: NavRow; active: boolean }) {
  const Icon = it.icon;
  return (
    <Link
      href={it.href}
      className="ct-snav__row"
      aria-current={active ? 'page' : undefined}
      style={{ ['--tone' as string]: it.tone }}
    >
      <span className="ct-snav__icon" aria-hidden>
        <Icon size={24} weight={active ? 'fill' : 'duotone'} />
      </span>
      <span className="ct-snav__label">{it.label}</span>
      {typeof it.badge === 'number' && it.badge > 0 && (
        <span className="ct-snav__badge">{it.badge > 99 ? '99+' : it.badge}</span>
      )}
    </Link>
  );
}

// ─── CollectionsSection ─────────────────────────────────────────────
// Lives inside the sidebar. Shows "Đã lưu" link + the user's
// collection folders. Inline create so they never need to leave
// the feed to make a new folder. Only shown to logged-in users.

function CollectionsSection() {
  const pathname = usePathname();
  const qc = useQueryClient();
  // Auth-gate the fetch (401 for guests otherwise). `mounted` avoids the
  // SSR/first-render mismatch, same pattern as the parent sidebar.
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const collectionsQuery = useCollections(mounted && !!user);
  const collections = collectionsQuery.data?.collections ?? [];
  const uncategorized = collectionsQuery.data?.uncategorized ?? 0;
  const total = collectionsQuery.data?.total ?? 0;
  const [showAll, setShowAll] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  // Active = on the saved page or any collection sub-page.
  const isActive = pathname?.startsWith('/saved');

  const createCollection = async () => {
    const name = newName.trim();
    if (!name || creating) return;
    setCreating(true);
    try {
      await socialApi.createCollectionV2(name);
      qc.invalidateQueries({ queryKey: ['sidebar-collections'] });
      setNewName('');
    } catch (err: any) {
      // ignore
    } finally {
      setCreating(false);
    }
  };

  const visible = showAll ? collections : collections.slice(0, 4);
  const hasMore = collections.length > 4;

  return (
    <>
      {/* Section header */}
      <div className="ct-snav mt-0.5">
        <Link
          href="/saved"
          className="ct-snav__row"
          aria-current={isActive ? 'page' : undefined}
          style={{ ['--tone' as string]: '#9333EA' }}
        >
          <span className="ct-snav__icon" aria-hidden>
            <BookmarkSimple size={24} weight={isActive ? 'fill' : 'duotone'} />
          </span>
          <span className="ct-snav__label">Đã lưu</span>
          {total > 0 && <span className="ct-snav__count">{total > 99 ? '99+' : total}</span>}
        </Link>
      </div>

      {/* Collection folders */}
      {collections.length > 0 && (
        <div className="mt-1 px-3">
          <div className="space-y-0.5">
            {/* Uncategorised bucket */}
            {uncategorized > 0 && (
              <Link
                href="/saved?tab=uncategorized"
                className="ct-snav__sub"
              >
                <Tray size={16} weight="duotone" aria-hidden className="shrink-0 text-[var(--c-text-3)]" />
                <span className="flex-1 truncate">Chưa phân loại</span>
                <span className="ct-snav__count">
                  {uncategorized}
                </span>
              </Link>
            )}
            {visible.map((c) => (
              <Link
                key={c.id}
                href={`/saved?tab=${c.id}`}
                className="ct-snav__sub"
              >
                {c.icon
                  ? <span className="w-4 shrink-0 text-center text-[13px]" aria-hidden>{c.icon}</span>
                  : <Folder size={16} weight="duotone" aria-hidden className="shrink-0 text-[var(--c-text-3)]" />}
                <span className="flex-1 truncate">{c.name}</span>
                <span className="ct-snav__count">
                  {c.count}
                </span>
              </Link>
            ))}
          </div>

          {hasMore && !showAll && (
            <button
              onClick={() => setShowAll(true)}
              className="mt-1 w-full rounded-lg py-1 text-xs text-text-muted hover:text-text-secondary transition-colors"
            >
              +{collections.length - 4} thêm...
            </button>
          )}

          {/* Collapse */}
          {showAll && (
            <button
              onClick={() => setShowAll(false)}
              className="mt-1 w-full rounded-lg py-1 text-xs text-text-muted hover:text-text-secondary transition-colors"
            >
              Thu gọn
            </button>
          )}
        </div>
      )}

      {/* Inline create */}
      <div className="mt-2 px-3">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); void createCollection(); }
            }}
            maxLength={80}
            placeholder="+ New collection"
            className="ct-snav__input flex-1"
          />
          {newName.trim() && (
            <button
              onClick={() => void createCollection()}
              disabled={creating}
              className="ct-btn-icon flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-40"
              style={{ background: 'var(--c-accent)', color: 'var(--c-on-accent)' }}
              title="Tạo"
              aria-label="Tạo bộ sưu tập"
            >
              {creating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={14} />}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Online Users / Suggestions Section ───────────────────────
// Shows suggested users with their online status and a quick-follow
// button. Appears in the left navigation sidebar of the social feed.

interface SuggestedUser {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isOnline: boolean;
  followedAt: Date;
}

function FriendsSection() {
  const { user } = useAuthStore();
  // "My network": accepted friends ∪ people I follow — real connections only.
  // (Previously used getSuggestions, the who-to-follow list, which surfaced
  // strangers and looked like "all users".)
  const [friends, setFriends] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    socialUserApi.getNetwork(30)
      .then((r: any) => setFriends(r.data?.data ?? []))
      .catch(() => {/* ignore */})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  return (
    <div className="mt-2">
      <div className="ct-snav__head">
        Bạn bè
      </div>
      <div className="mt-2 space-y-1 max-h-[260px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {loading ? (
          // Khung chờ (21/12/2026) thay vòng quay: 4 dòng ảnh + tên đúng cỡ dòng thật ⇒ không nhảy bố cục.
          <div className="space-y-1 px-3 py-1" aria-busy="true" aria-label="Đang tải bạn bè">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2.5 py-1.5">
                <span className="ct-skel h-8 w-8 rounded-full" />
                <span className="flex-1 space-y-1.5">
                  <span className="ct-skel block h-3 w-24 rounded" />
                  <span className="ct-skel block h-2.5 w-16 rounded" />
                </span>
              </div>
            ))}
          </div>
        ) : friends.length === 0 ? (
          <div className="px-3 py-3 text-center text-xs text-text-muted leading-relaxed">
            Chưa có bạn bè. Kết bạn hoặc theo dõi ai đó để họ hiện ở đây.
          </div>
        ) : (
          friends.map(u => {
            // Prefer the friendly displayName; fall back to the username.
            // The grey secondary line is always the raw @username so the
            // user can still reference the handle when searching for the
            // account (Facebook-style avatar + name + @handle layout).
            const friendlyName = u.displayName?.trim() || u.username;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(
                      new CustomEvent('social:open-mini-chat', {
                        detail: {
                          id: u.id,
                          username: u.username,
                          displayName: friendlyName,
                          avatarUrl: u.avatarUrl,
                        },
                      }),
                    );
                  }
                }}
                className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-all hover:bg-[var(--bg-surface-hover)] text-left"
              >
                <div className="relative shrink-0">
                  <SafeAvatar
                    src={u.avatarUrl}
                    alt={friendlyName}
                    seed={u.username}
                    size={32}
                    rounded="full"
                  />
                  {u.isOnline && (
                    <span
                      className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[var(--bg-card)] bg-[#31A24C]"
                      title="Đang hoạt động"
                      aria-label="Đang hoạt động"
                    >
                      {/* 21/12/2026: chấm xanh đứng yên như Facebook (bỏ vòng "ping" nhấp nháy — rối mắt khi nhiều bạn online). */}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text-secondary group-hover:text-text-primary transition-colors">
                    {friendlyName}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      'text-text-muted'
                    }`}
                  >
                    {/* Always show the grayed @handle so the
                        row reads as a real identity (not a
                        test id). When the friend is online we
                        prefix the handle with a green pulse
                        marker that mirrors the avatar dot. */}
                    <span className="text-text-muted/50">@</span>
                    {u.username}
                  </p>
                </div>
                {/* Chat affordance — the whole row already opens the mini
                    chat; this icon just signals it (FB-style). These are
                    already-connected people, so no follow button here. */}
                <span className="shrink-0 rounded-lg p-1 text-text-muted opacity-0 group-hover:opacity-100 group-hover:text-[var(--c-accent-text)] transition-all">
                  <MessageCircle size={14} />
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
