'use client';
import { TheHoSo } from '@/components/common/hoSo/TheHoSo';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Component, type ReactNode, useEffect, useState } from 'react';
import { TrendUp } from '@phosphor-icons/react/dist/csr/TrendUp';
import { Hash } from '@phosphor-icons/react/dist/csr/Hash';
import { X } from '@phosphor-icons/react/dist/csr/X';
import { ChatCircleDots } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { UserPlus } from '@phosphor-icons/react/dist/csr/UserPlus';
import { Check } from '@phosphor-icons/react/dist/csr/Check';
import { Compass } from '@phosphor-icons/react/dist/csr/Compass';
import { Play } from '@phosphor-icons/react/dist/csr/Play';
import { GraduationCap } from '@phosphor-icons/react/dist/csr/GraduationCap';
import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { api, friendApi, socialUserApi, type FriendRequest } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useMessagingStore } from '@/store/messagingStore';
import SafeAvatar from '@/components/ui/SafeAvatar';
import { khamPhaApi, anhBiaCua, daRaMat, type TomTatVideoKP } from '@/lib/khamPha';
import { iconDanhMuc } from '@/components/kham-pha/IconDanhMuc';
import toast from 'react-hot-toast';
import './xaHoi.css';

interface TrendingTopic {
  id: number;
  tag: string;
  postsCount: number;
}

interface SuggestedUser {
  id: number;
  username: string;
  displayName?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  isOnline?: boolean;
}

const tenCua = (u: SuggestedUser) => (u.displayName || u.fullName || u.username || '?').trim();

class SocialRightWidgetErrorBoundary extends Component<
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

/**
 * Cột phải của /feed — làm lại 21/12/2026 theo Facebook (bỏ khối "AI Assistant" to, vốn trùng nút trợ lý nổi).
 * Thứ tự, khối nào RỖNG thì TỰ ẨN (không còn "Chưa có chủ đề thịnh hành"):
 *  1. Lời mời kết bạn (FriendRequestsPanel)
 *  2. Đang hoạt động — người trong mạng lưới (bạn bè ∪ đang theo dõi) đang online. Chỉ CHẤM XANH, không "hoạt động
 *     N phút trước" (quyền riêng tư: server đã trả isOnline=false cho người tắt show_active_status; ở đây còn lọc
 *     thêm theo presence sống từ socket).
 *  3. Gợi ý kết bạn — GET /users/suggestions, nút "Thêm bạn bè" (POST /friends/request).
 *  4. Mới trên Khám phá — video đã ra mắt mới nhất (nếu chưa có video nào: 1 dòng mời ghé trang).
 *  5. Xu hướng — hashtag (ẩn khi rỗng).
 *  6. Liên hệ admin — một dòng gọn.
 */
function SocialRightWidgetInner() {
  const router = useRouter();
  const auth = useAuthStore();
  const presence = useMessagingStore((st) => st.presence.byUserId);
  const [trending, setTrending] = useState<TrendingTopic[]>([]);
  const [admin, setAdmin] = useState<SuggestedUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);
  const [mang, setMang] = useState<SuggestedUser[]>([]);
  const [goiY, setGoiY] = useState<SuggestedUser[]>([]);
  const [daMoi, setDaMoi] = useState<Record<number, 'dang' | 'xong'>>({});
  const [videoMoi, setVideoMoi] = useState<TomTatVideoKP[] | null>(null);
  const [tenDM, setTenDM] = useState<Record<string, string>>({});
  const [starting, setStarting] = useState<Record<number, boolean>>({});

  const handleHashtagClick = (tag: string) => {
    const next = activeHashtag === tag ? null : tag;
    setActiveHashtag(next);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('social:filter-hashtag', { detail: { hashtag: next } }));
    }
  };

  /** Mở cuộc trò chuyện (chưa đăng nhập ⇒ /login rồi quay về đúng luồng). Luôn điều hướng kể cả khi tạo luồng lỗi. */
  const handleMessage = async (userId: number) => {
    if (starting[userId]) return;
    if (!auth.isAuthenticated) {
      router.push(`/login?next=/messages?peer=${userId}`);
      return;
    }
    setStarting((s) => ({ ...s, [userId]: true }));
    try {
      await useMessagingStore.getState().startUserThread(userId);
    } catch (e: any) {
      const msg =
        e?.response?.data?.code === 'MESSAGES_DISABLED'
          ? 'Người dùng này không nhận tin nhắn từ người lạ'
          : e?.userFriendlyMessage ?? e?.message ?? 'Không thể mở cuộc trò chuyện';
      toast.error(msg);
    } finally {
      setStarting((s) => ({ ...s, [userId]: false }));
    }
    router.push(`/messages?peer=${userId}`);
  };

  const moiKetBan = async (u: SuggestedUser) => {
    if (daMoi[u.id]) return;
    setDaMoi((d) => ({ ...d, [u.id]: 'dang' }));
    try {
      const r = await friendApi.sendRequest(u.id);
      setDaMoi((d) => ({ ...d, [u.id]: 'xong' }));
      toast.success(r.data?.data?.autoAccepted ? `Bạn và ${tenCua(u)} đã là bạn bè` : `Đã gửi lời mời tới ${tenCua(u)}`);
    } catch (e: any) {
      setDaMoi((d) => { const n = { ...d }; delete n[u.id]; return n; });
      toast.error(e?.userFriendlyMessage ?? 'Không gửi được lời mời, thử lại sau');
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [t, s, kp] = await Promise.allSettled([
          api.get('/social/trending', { params: { limit: 5 } }),
          api.get('/social/admin-contact'),
          khamPhaApi.danhSach(),
        ]);
        if (cancelled) return;
        if (t.status === 'fulfilled') setTrending((t.value.data?.data as TrendingTopic[]) || []);
        if (s.status === 'fulfilled') setAdmin((s.value.data?.data as SuggestedUser) || null);
        if (kp.status === 'fulfilled') {
          const ds = (kp.value.video || []).filter(daRaMat)
            .sort((a, b) => String(b.ngayRa ?? '').localeCompare(String(a.ngayRa ?? '')));
          setVideoMoi(ds.slice(0, 3));
          setTenDM(Object.fromEntries((kp.value.danhMuc || []).map((d) => [d.ma, d.ten])));
        } else setVideoMoi([]);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    let cancelled = false;
    socialUserApi.getNetwork(40)
      .then((r: any) => { if (!cancelled) setMang(r.data?.data ?? []); })
      .catch(() => {/* ignore */});
    socialUserApi.getSuggestions(6)
      .then((r: any) => { if (!cancelled) setGoiY(r.data?.data ?? []); })
      .catch(() => {/* ignore */});
    return () => { cancelled = true; };
  }, [auth.isAuthenticated]);

  const toiId = (auth.user as { id?: number } | null)?.id;
  const dangOnline = mang
    .filter((u) => u.id !== toiId && (presence[u.id] ? presence[u.id]!.online : !!u.isOnline))
    .slice(0, 8);
  const idMang = new Set(mang.map((u) => u.id));
  const goiYLoc = goiY.filter((u) => u.id !== toiId && !idMang.has(u.id)).slice(0, 4);

  return (
    <aside className="sticky top-20 self-start w-full space-y-3" aria-label="Cột thông tin bảng tin">
      <FriendRequestsPanel />

      {dangOnline.length > 0 && (
        <section className="ct-khoi-phai">
          <div className="ct-khoi-phai__dau">
            <h3>Đang hoạt động</h3>
            <Link href="/messages">Tin nhắn</Link>
          </div>
          <ul>
            {dangOnline.map((u) => (
              <li key={u.id}>
                <button type="button" className="ct-dong-phai" onClick={() => handleMessage(u.id)} aria-label={`Nhắn tin với ${tenCua(u)}`}>
                  <span className="relative shrink-0">
                    <SafeAvatar src={u.avatarUrl ?? undefined} alt={tenCua(u)} seed={u.username} size={34} rounded="full" />
                    <span className="ct-cham-online" aria-label="đang hoạt động" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{tenCua(u)}</span>
                  <ChatCircleDots size={18} className="shrink-0 opacity-50" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {goiYLoc.length > 0 && (
        <section className="ct-khoi-phai">
          <div className="ct-khoi-phai__dau">
            <h3>Gợi ý kết bạn</h3>
            <Link href="/friends">Xem tất cả</Link>
          </div>
          <ul className="space-y-1">
            {goiYLoc.map((u) => {
              const tt = daMoi[u.id];
              return (
                <li key={u.id} className="flex items-center gap-2.5 py-1">
                  <TheHoSo userId={u.id} chamDeMo>
                    <Link href={`/profile/${u.id}`} className="shrink-0">
                      <SafeAvatar src={u.avatarUrl ?? undefined} alt={tenCua(u)} seed={u.username} size={40} rounded="full" />
                    </Link>
                  </TheHoSo>
                  <div className="min-w-0 flex-1">
                    <Link href={`/profile/${u.id}`} className="block truncate text-[14px] font-medium hover:underline" style={{ color: 'var(--text-primary)' }}>{tenCua(u)}</Link>
                    <p className="truncate text-[12px]" style={{ color: 'var(--text-muted)' }}>@{u.username}</p>
                  </div>
                  <button type="button" className={`ct-nut-phu ${tt === 'xong' ? 'ct-nut-phu--xam' : ''}`} disabled={!!tt} onClick={() => moiKetBan(u)}>
                    {tt === 'xong' ? <><Check size={14} weight="bold" /> Đã gửi</> : <><UserPlus size={14} weight="bold" /> Kết bạn</>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {videoMoi && (
        <section className="ct-khoi-phai">
          <div className="ct-khoi-phai__dau">
            <h3>Mới trên Khám phá</h3>
            <Link href="/kham-pha">Xem tất cả</Link>
          </div>
          {videoMoi.length > 0 ? (
            <ul className="space-y-1">
              {videoMoi.map((v) => {
                const bia = anhBiaCua(v);
                const { Icon, mau } = iconDanhMuc(v.danhMuc);
                return (
                  <li key={v.slug}>
                    <Link href={`/kham-pha/${v.slug}`} className="ct-dong-phai items-start">
                      <span className="relative block h-[54px] w-[96px] shrink-0 overflow-hidden rounded-lg" style={{ background: `color-mix(in srgb, ${mau} 22%, #0f172a)` }}>
                        {bia ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={bia} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                        ) : (
                          <span className="grid h-full w-full place-items-center"><Icon size={26} weight="duotone" color={mau} /></span>
                        )}
                        <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-black/70 text-white"><Play size={10} weight="fill" /></span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[13.5px] font-medium leading-snug">{v.tieuDe}</span>
                        <span className="mt-0.5 block text-[12px]" style={{ color: 'var(--text-muted)' }}>{tenDM[v.danhMuc] ?? 'Khám phá'}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Link href="/kham-pha" className="ct-dong-phai">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: 'rgba(20,184,166,0.14)' }}>
                <Compass size={22} weight="duotone" color="#14b8a6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium">Video khoa học phổ thông</span>
                <span className="block text-[12px]" style={{ color: 'var(--text-muted)' }}>Máy tính, Internet, AI, vũ trụ… sắp ra mắt</span>
              </span>
              <ArrowRight size={16} className="shrink-0 opacity-50" />
            </Link>
          )}
          <Link href="/courses" className="ct-dong-phai mt-1">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: 'rgba(91,61,245,0.12)' }}>
              <GraduationCap size={22} weight="duotone" color="#5b3df5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium">Khoá học</span>
              <span className="block text-[12px]" style={{ color: 'var(--text-muted)' }}>Từ số 0 tới đi làm, có lab chạy thật</span>
            </span>
            <ArrowRight size={16} className="shrink-0 opacity-50" />
          </Link>
        </section>
      )}

      {(trending.length > 0 || activeHashtag) && (
        <section className="ct-khoi-phai">
          <div className="ct-khoi-phai__dau">
            <h3 className="inline-flex items-center gap-1.5"><TrendUp size={17} weight="bold" color="#f97316" /> Xu hướng</h3>
          </div>
          {activeHashtag && (
            <div className="mb-2 flex items-center gap-1.5 rounded-lg px-2 py-1" style={{ background: 'rgba(91,61,245,0.1)' }}>
              <Hash size={13} weight="bold" color="#5b3df5" />
              <span className="flex-1 truncate text-[13px] font-medium" style={{ color: '#5b3df5' }}>{activeHashtag}</span>
              <button type="button" onClick={() => handleHashtagClick(activeHashtag)} aria-label="Xoá bộ lọc hashtag" style={{ color: 'var(--text-muted)' }}>
                <X size={13} weight="bold" />
              </button>
            </div>
          )}
          <ul>
            {trending.map((t) => {
              const isActive = activeHashtag === t.tag;
              return (
                <li key={t.id}>
                  <button type="button" onClick={() => handleHashtagClick(t.tag)} className="ct-dong-phai" aria-pressed={isActive}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold" style={isActive ? { color: '#5b3df5' } : undefined}>#{t.tag}</span>
                      <span className="block text-[12px]" style={{ color: 'var(--text-muted)' }}>{t.postsCount} bài viết</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {loaded && admin && toiId !== admin.id && (
        <section className="ct-khoi-phai">
          <div className="ct-khoi-phai__dau"><h3>Liên hệ admin</h3></div>
          <div className="flex items-center gap-2.5">
            <TheHoSo userId={admin.id} className="flex flex-1 min-w-0">
              <Link href={`/profile/${admin.id}`} className="ct-dong-phai flex-1 min-w-0">
                <SafeAvatar src={admin.avatarUrl ?? undefined} alt={tenCua(admin)} seed={admin.username} size={34} rounded="full" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{tenCua(admin)}</span>
                  <span className="block truncate text-[12px]" style={{ color: 'var(--text-muted)' }}>@{admin.username}</span>
                </span>
              </Link>
            </TheHoSo>
            <button type="button" className="ct-nut-phu" onClick={() => handleMessage(admin.id)} disabled={!!starting[admin.id]}
              aria-label={`Nhắn tin với ${tenCua(admin)}`}>
              <ChatCircleDots size={15} weight="bold" /> {starting[admin.id] ? 'Đang mở…' : 'Nhắn tin'}
            </button>
          </div>
        </section>
      )}

      <p className="px-2 text-center text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <Link href="/about" className="hover:underline">Giới thiệu</Link> · <Link href="/dieu-khoan-su-dung" className="hover:underline">Điều khoản</Link> · © CuongThai
      </p>
    </aside>
  );
}

/**
 * Incoming friend-requests box. Mirrors Facebook's "Friend requests"
 * panel: avatar + name + Confirm / Delete. Self-hides when empty so
 * it never adds visual noise. Independent fetch (best-effort).
 */
function FriendRequestsPanel() {
  const auth = useAuthStore();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [busy, setBusy] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    let cancelled = false;
    friendApi
      .incoming(6)
      .then((r) => { if (!cancelled) setRequests(r.data.data ?? []); })
      .catch(() => {/* ignore */});
    return () => { cancelled = true; };
  }, [auth.isAuthenticated]);

  const act = async (requesterId: number, accept: boolean) => {
    if (busy[requesterId]) return;
    setBusy((b) => ({ ...b, [requesterId]: true }));
    try {
      await friendApi.respond(requesterId, accept);
      setRequests((prev) => prev.filter((x) => x.user.id !== requesterId));
    } catch {
      toast.error('Không thực hiện được, thử lại sau');
      setBusy((b) => ({ ...b, [requesterId]: false }));
    }
  };

  if (!auth.isAuthenticated || requests.length === 0) return null;

  return (
    <section className="ct-khoi-phai">
      <div className="ct-khoi-phai__dau">
        <h3>Lời mời kết bạn <span className="ml-1 rounded-full px-1.5 text-[12px] text-white" style={{ background: '#e11d48' }}>{requests.length}</span></h3>
        <Link href="/friends">Xem tất cả</Link>
      </div>
      <ul className="space-y-3">
        {requests.map((r) => {
          const name = r.user.displayName?.trim() || r.user.username;
          const isBusy = !!busy[r.user.id];
          return (
            <li key={r.friendshipId} className="flex items-center gap-2.5">
              <TheHoSo userId={r.user.id} chamDeMo>
              <Link href={`/profile/${r.user.id}`} className="shrink-0">
                <SafeAvatar src={r.user.avatarUrl} alt={name} seed={r.user.username} size={40} rounded="full" />
              </Link>
              </TheHoSo>
              <div className="min-w-0 flex-1">
                <Link href={`/profile/${r.user.id}`} className="block truncate text-[14px] font-medium hover:underline" style={{ color: 'var(--text-primary)' }}>{name}</Link>
                <div className="mt-1 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => act(r.user.id, true)}
                    disabled={isBusy}
                    className="ct-nut-phu"
                  >
                    <Check size={13} weight="bold" /> Xác nhận
                  </button>
                  <button
                    type="button"
                    onClick={() => act(r.user.id, false)}
                    disabled={isBusy}
                    className="ct-nut-phu ct-nut-phu--xam"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function SocialRightWidget() {
  return (
    <SocialRightWidgetErrorBoundary>
      <SocialRightWidgetInner />
    </SocialRightWidgetErrorBoundary>
  );
}
