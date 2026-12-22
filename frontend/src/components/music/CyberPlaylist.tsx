'use client';

/**
 * Danh sách bài của trang /music: Tất cả · Đã thích · Nghe nhiều · Lịch sử · Thống kê.
 *
 * 08/12/2026: nhãn tiếng Việt (bỏ chữ "cyber" vô nghĩa kiểu SYS.INFO / ENGINE ZUSTAND), tên bài
 * dài hiện 2 dòng + tooltip, bài chưa rõ thời lượng thì ẩn (không hiện "0:00"), nút thao tác
 * không còn chiếm chỗ của tên bài trên máy tính, menu "⋯" gọn cho điện thoại, và thao tác ADMIN
 * ngay tại chỗ: "Lưu về R2" + "Xoá" (hộp xác nhận của web) — máy chủ kiểm vai trò (useNhacAdmin).
 */
import { useState, useRef, useEffect, useMemo, useCallback, type Dispatch, type SetStateAction } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, ListPlus, CornerDownLeft, Heart, Flame, Clock, Loader2, BarChart3, ListMusic,
  CloudUpload, HardDrive, Pencil, Trash2, MoreHorizontal, Youtube, Search, X,
} from 'lucide-react';
import { useMusicStore } from '@/store/musicStore';
import { usePlaylistStore } from '@/store/playlistStore';
import { useAuthStore } from '@/store/authStore';
import { normalizeTrack, useAddToQueue, useLikedTracks, useToggleLike, useMostPlayedTracks, useMusicHistory } from '@/hooks/useMusicQueries';
import { useNhacAdmin, useNhacAdminStore, daLuuR2, laBaiYouTube } from '@/hooks/useNhacAdmin';
import { toast } from 'sonner';
import type { Track } from '@/types';
import { useSuaBai } from './SuaBaiModal';
import TrenMayNay from './TrenMayNay';

function isSafeUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  return url.startsWith('http') || url.startsWith('/uploads/');
}

const C = {
  primary: '#8B5CF6',
  secondary: '#06b6d4',
  accent: '#ec4899',
  glow: 'rgba(139,92,246,0.2)',
  text: 'var(--nhac-chu)',
  textSecondary: 'var(--nhac-chu-2)',
  textMuted: 'var(--nhac-chu-3)',
  glassBg: 'var(--nhac-kinh)',
  border: 'rgba(139,92,246,0.15)',
  cardBgHover: 'rgba(139,92,246,0.08)',
  activeBg: 'rgba(139,92,246,0.12)',
};

function giayCua(t: Pick<Track, 'duration' | 'durationSeconds'>): number {
  if (t.durationSeconds && Number.isFinite(t.durationSeconds)) return t.durationSeconds;
  const d = t.duration;
  if (!d) return 0;
  const p = d.split(':').map(Number);
  if (p.some((x) => !Number.isFinite(x))) return 0;
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0] || 0;
}

function tongThoiGian(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h} giờ ${m} phút` : `${m} phút`;
}

function boDau(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

function khop(t: Track, q: string): boolean {
  return boDau(t.title).includes(q) || boDau(t.artist).includes(q);
}

type Tab = 'tracks' | 'liked' | 'history' | 'most-played' | 'may' | 'info';

const TABS: ReadonlyArray<{ key: Tab; label: string; icon: typeof Heart }> = [
  { key: 'tracks', label: 'Tất cả', icon: ListMusic },
  { key: 'liked', label: 'Đã thích', icon: Heart },
  { key: 'most-played', label: 'Nghe nhiều', icon: Flame },
  { key: 'history', label: 'Lịch sử', icon: Clock },
  { key: 'may', label: 'Trên máy này', icon: HardDrive },
  { key: 'info', label: 'Thống kê', icon: BarChart3 },
];

const TIEU_DE: Record<Tab, string> = {
  tracks: 'Tất cả bài hát',
  liked: 'Bài đã thích',
  'most-played': 'Nghe nhiều nhất',
  history: 'Nghe gần đây',
  may: 'Trên máy này',
  info: 'Thống kê thư viện',
};

export default function CyberPlaylist() {
  const {
    tracks, currentTrack, isPlaying, playTrackAtIndex,
    savedAllTracks, restoreAllTracks, recentlyPlayed,
    playNext, addToManualQueue,
    likedIds, toggleLike,
  } = useMusicStore();
  const { openDrawer, setPendingTrack } = usePlaylistStore();
  const addToQueueApi = useAddToQueue();
  const toggleLikeApi = useToggleLike();

  // Danh sách theo người (thích / nghe nhiều) chỉ gọi khi đã đăng nhập — khách nhận 401 (audit 05/07).
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { laAdmin, luuVeR2, yeuCauXoa } = useNhacAdmin();
  const viec = useNhacAdminStore((s) => s.viec);
  const { data: serverLikedTracks = [] } = useLikedTracks(isAuthenticated, 200);
  const { data: serverMostPlayed = [] } = useMostPlayedTracks(isAuthenticated, 50);

  // Lịch sử theo TÀI KHOẢN (máy nào cũng thấy). Khách, hoặc máy chủ chưa trả lời, thì dùng lịch sử của máy này.
  const { data: lichSuMayChu } = useMusicHistory(isAuthenticated);
  const lichSu = useMemo<Track[]>(() => (lichSuMayChu?.data
    ? lichSuMayChu.data.map((t) => normalizeTrack(t as never))
    : recentlyPlayed.slice().reverse()), [lichSuMayChu, recentlyPlayed]);

  const hydrateLikedFromServer = useMusicStore((s) => s.hydrateLikedFromServer);
  useEffect(() => {
    const ids = serverLikedTracks.map((t) => Number(t.id)).filter(Number.isFinite);
    hydrateLikedFromServer(ids, serverLikedTracks);
  }, [serverLikedTracks, hydrateLikedFromServer]);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'added' | 'title' | 'artist' | 'duration'>('added');
  const [chiChuaR2, setChiChuaR2] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('tracks');
  const [imgError, setImgError] = useState(false);
  const [failedThumbs, setFailedThumbs] = useState<Set<string>>(new Set());

  // ── Lọc (debounce 200 ms) ──────────────────────────────────────────
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(value), 200);
  }, []);
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  const q = boDau(debouncedSearch.trim());

  const dangNgheMucKhac = useMemo(() => {
    if (!savedAllTracks.length) return false;
    const co = new Set(tracks.map((t) => t.id));
    return savedAllTracks.some((t) => !co.has(t.id));
  }, [tracks, savedAllTracks]);

  const soChuaR2 = useMemo(() => tracks.filter(laBaiYouTube).length, [tracks]);

  const filteredTracks = useMemo(() => {
    let base = q ? tracks.filter((t) => khop(t, q)) : tracks;
    if (chiChuaR2) base = base.filter(laBaiYouTube);
    if (sortBy === 'added') return base;
    const sorted = [...base];
    if (sortBy === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    else if (sortBy === 'artist') sorted.sort((a, b) => a.artist.localeCompare(b.artist, 'vi'));
    else if (sortBy === 'duration') sorted.sort((a, b) => giayCua(a) - giayCua(b));
    return sorted;
  }, [tracks, q, sortBy, chiChuaR2]);

  const filteredLikedTracks = useMemo(() => {
    const safe = Array.isArray(serverLikedTracks) ? serverLikedTracks : [];
    return q ? safe.filter((t) => khop(t, q)) : safe;
  }, [serverLikedTracks, q]);

  const filteredMostPlayed = useMemo(() => {
    const safe = Array.isArray(serverMostPlayed) ? serverMostPlayed : [];
    return q ? safe.filter((t) => khop(t, q)) : safe;
  }, [serverMostPlayed, q]);

  const thongKe = useMemo(() => {
    let tong = 0; let r2 = 0; let yt = 0; let khongRo = 0;
    for (const t of tracks) {
      const g = giayCua(t);
      tong += g;
      if (!g) khongRo += 1;
      if (daLuuR2(t)) r2 += 1; else if (laBaiYouTube(t)) yt += 1;
    }
    return { tong, r2, yt, khongRo };
  }, [tracks]);

  // ── Thao tác ───────────────────────────────────────────────────────
  const handlePlayTrack = useCallback((track: Track) => {
    const state = useMusicStore.getState();
    // Bấm vào bài đang phát ⇒ tạm dừng/phát tiếp, không phát lại từ đầu.
    if (state.currentTrack?.id === track.id) { state.togglePlay(); return; }
    // So theo id, KHÔNG theo tham chiếu: dòng lịch sử dựng lại object mới sau khi tải lại trang.
    const idx = tracks.findIndex((t) => t.id === track.id);
    if (idx >= 0) playTrackAtIndex(idx);
    else state.playTrack(track);
  }, [tracks, playTrackAtIndex]);

  const handleAddToPlaylist = useCallback((track: Track) => {
    setPendingTrack(track);
    openDrawer();
  }, [setPendingTrack, openDrawer]);

  const handlePlayNext = useCallback((track: Track) => {
    playNext(track);
    const numericId = Number(track.id);
    if (Number.isFinite(numericId) && numericId > 0 && isAuthenticated) addToQueueApi.mutate({ trackId: numericId, intent: 'next' });
    toast.success(`“${track.title}” sẽ phát tiếp theo`);
  }, [playNext, addToQueueApi, isAuthenticated]);

  const handleAddToQueue = useCallback((track: Track) => {
    addToManualQueue(track);
    const numericId = Number(track.id);
    if (Number.isFinite(numericId) && numericId > 0 && isAuthenticated) addToQueueApi.mutate({ trackId: numericId, intent: 'queue' });
    toast.success(`Đã thêm “${track.title}” vào hàng đợi`);
  }, [addToManualQueue, addToQueueApi, isAuthenticated]);

  const handleToggleLike = useCallback((track: Track) => {
    if (!isAuthenticated) { toast('Đăng nhập để lưu bài đã thích'); return; }
    const numericId = Number(track.id);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      // Bài YouTube vừa tìm còn id tạm `yt-…` (dòng thư viện đang được ghi nền).
      toast('Bài này đang được lưu vào thư viện — thử lại sau giây lát');
      return;
    }
    const isCurrentlyLiked = Array.isArray(likedIds) && likedIds.includes(numericId);
    toggleLike(numericId, track);
    toggleLikeApi.mutate(
      { trackId: numericId, intent: isCurrentlyLiked ? 'unlike' : 'like' },
      {
        onError: () => {
          toggleLike(numericId, track);
          toast.error('Chưa cập nhật được — thử lại nhé');
        },
      },
    );
  }, [likedIds, toggleLike, toggleLikeApi, isAuthenticated]);

  const renderRows = (list: Track[], opts: { badge?: (t: Track) => string; dimmed?: boolean; noIndex?: boolean } = {}) => (
    <div className="space-y-0.5">
      {list.map((track, idx) => (
        <CyberTrackItem
          key={`${track.id}-${opts.noIndex ? idx : ''}`}
          track={track}
          index={opts.noIndex ? -1 : idx}
          isActive={currentTrack?.id === track.id}
          isPlaying={currentTrack?.id === track.id && isPlaying}
          liked={Array.isArray(likedIds) && likedIds.includes(Number(track.id))}
          badge={opts.badge?.(track)}
          onPlay={() => handlePlayTrack(track)}
          onAddToPlaylist={() => handleAddToPlaylist(track)}
          onPlayNext={() => handlePlayNext(track)}
          onAddToQueue={() => handleAddToQueue(track)}
          onToggleLike={() => handleToggleLike(track)}
          onLuuR2={laAdmin && laBaiYouTube(track) ? () => void luuVeR2(track) : undefined}
          onSua={laAdmin && Number(track.id) > 0 ? () => useSuaBai.getState().mo(track) : undefined}
          onXoa={laAdmin && Number(track.id) > 0 ? () => yeuCauXoa(track) : undefined}
          dangLuu={viec?.khoa === String(track.id)}
          khoaLuu={!!viec}
          dimmed={opts.dimmed}
          failedThumbs={failedThumbs}
          setFailedThumbs={setFailedThumbs}
        />
      ))}
    </div>
  );

  const Rong = ({ icon: Icon, chu, phu }: { icon: typeof Heart; chu: string; phu?: string }) => (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <Icon className="mb-2 h-10 w-10" style={{ color: C.textMuted, opacity: 0.35 }} aria-hidden />
      <p className="mt-2 text-sm" style={{ color: C.textSecondary }}>{chu}</p>
      {phu && <p className="mt-1 text-xs" style={{ color: C.textMuted }}>{phu}</p>}
    </div>
  );

  const phuDe = activeTab === 'liked'
    ? `${serverLikedTracks.length} bài`
    : activeTab === 'most-played'
      ? `${serverMostPlayed.length} bài, xếp theo lượt nghe của bạn`
      : activeTab === 'may'
        ? 'Tệp của bạn và bản đã tải về'
        : activeTab === 'history'
        ? `${lichSu.length} bài gần nhất`
        : `${tracks.length} bài · ${tongThoiGian(thongKe.tong)}`;

  return (
    <div className="overflow-hidden rounded-3xl" style={{ background: C.glassBg, backdropFilter: 'blur(32px)', border: `1px solid ${C.border}` }}>
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${C.primary}, ${C.secondary}, ${C.accent})` }} />

      <div className="p-4 sm:p-5">
        {/* Đầu khung */}
        <div className="mb-4 flex items-center gap-3">
          <div
            className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl"
            style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, boxShadow: `0 0 30px ${C.glow}` }}
          >
            {isSafeUrl(tracks[0]?.coverImage) && !imgError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tracks[0].coverImage} alt="" className="h-full w-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <div className="flex h-full w-full items-center justify-center"><ListMusic className="h-7 w-7 text-white/70" aria-hidden /></div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: C.primary }}>Thư viện nhạc</span>
            <h2 className="mt-0.5 truncate text-base font-bold" style={{ color: C.text }}>{TIEU_DE[activeTab]}</h2>
            <p className="text-[11px]" style={{ color: C.textMuted }}>{phuDe}</p>
          </div>
        </div>

        {/* Thanh tab */}
        <div className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible" role="tablist" aria-label="Chọn danh sách">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(key)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{
                  background: isActive ? `${C.primary}22` : 'var(--nhac-phu)',
                  border: `1px solid ${isActive ? `${C.primary}55` : C.border}`,
                  color: isActive ? 'var(--nhac-tim)' : C.textMuted,
                }}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {label}
              </button>
            );
          })}
        </div>

        {/* Lọc trong danh sách */}
        {(activeTab === 'tracks' || activeTab === 'liked' || activeTab === 'most-played') && (
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: C.textMuted }} aria-hidden />
            <input
              type="text"
              placeholder="Lọc theo tên bài hoặc ca sĩ…"
              aria-label="Lọc danh sách bài"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full rounded-xl py-2.5 pl-10 pr-9 text-sm outline-none transition-colors focus:border-violet-500"
              style={{ background: 'var(--nhac-phu)', border: `1px solid ${C.border}`, color: C.text }}
            />
            {search && (
              <button type="button" aria-label="Xoá bộ lọc" onClick={() => handleSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 nhac-hover-phu" style={{ color: C.textMuted }}>
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            )}
          </div>
        )}

        {/* Sắp xếp + lọc admin */}
        {activeTab === 'tracks' && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px]" style={{ color: C.textMuted }}>Xếp theo</span>
            {([
              { key: 'added', label: 'Mới thêm' },
              { key: 'title', label: 'Tên bài' },
              { key: 'artist', label: 'Ca sĩ' },
              { key: 'duration', label: 'Thời lượng' },
            ] as const).map(({ key, label }) => {
              const isActive = sortBy === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSortBy(key)}
                  className="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all"
                  style={{
                    background: isActive ? `${C.secondary}20` : 'var(--nhac-phu)',
                    border: `1px solid ${isActive ? `${C.secondary}55` : C.border}`,
                    color: isActive ? 'var(--nhac-lam)' : C.textMuted,
                  }}
                >
                  {label}
                </button>
              );
            })}
            {laAdmin && soChuaR2 > 0 && (
              <button
                type="button"
                aria-pressed={chiChuaR2}
                onClick={() => setChiChuaR2((v) => !v)}
                className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  background: chiChuaR2 ? 'rgba(239,68,68,0.18)' : 'var(--nhac-phu)',
                  border: `1px solid ${chiChuaR2 ? 'rgba(239,68,68,0.45)' : C.border}`,
                  color: chiChuaR2 ? 'var(--nhac-do)' : C.textMuted,
                }}
                title="Chỉ hiện bài còn phát qua YouTube (chưa lưu về R2)"
              >
                <Youtube className="h-3 w-3" aria-hidden /> Chưa lưu R2 · {soChuaR2}
              </button>
            )}
          </div>
        )}

        {/* MUS-12: chỉ hiện khi đang nghe theo playlist hoặc mục khác, không hiện lúc đã ở toàn bộ thư viện. */}
        {activeTab === 'tracks' && dangNgheMucKhac && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.97 }}
            onClick={restoreAllTracks}
            className="mb-3 flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs"
            style={{ background: `${C.secondary}20`, border: `1px solid ${C.secondary}40`, color: 'var(--nhac-lam)' }}
          >
            <ListMusic className="h-3.5 w-3.5" aria-hidden /> Về thư viện ({savedAllTracks.length} bài)
          </motion.button>
        )}
      </div>

      {/* Danh sách */}
      <div
        className="overflow-y-auto px-2 pb-3 sm:px-3"
        style={{ maxHeight: 'min(62vh, 560px)', scrollbarWidth: 'thin', scrollbarColor: `${C.primary}40 transparent` }}
      >
        {activeTab === 'tracks' && (
          filteredTracks.length === 0
            ? <Rong icon={ListMusic} chu={search || chiChuaR2 ? 'Không có bài nào khớp bộ lọc' : 'Thư viện đang trống'} phu={search || chiChuaR2 ? undefined : 'Gõ tên bài hoặc dán link YouTube vào ô tìm phía trên.'} />
            : renderRows(filteredTracks)
        )}

        {activeTab === 'liked' && (
          !isAuthenticated
            ? <Rong icon={Heart} chu="Đăng nhập để lưu bài bạn thích" />
            : filteredLikedTracks.length === 0
              ? <Rong icon={Heart} chu={search ? 'Không có bài đã thích nào khớp' : 'Chưa thích bài nào'} phu="Bấm trái tim ở một bài để lưu vào đây." />
              : renderRows(filteredLikedTracks)
        )}

        {activeTab === 'most-played' && (
          !isAuthenticated
            ? <Rong icon={Flame} chu="Đăng nhập để xem bài bạn nghe nhiều nhất" />
            : filteredMostPlayed.length === 0
              ? <Rong icon={Flame} chu={search ? 'Không có bài nào khớp' : 'Chưa có lượt nghe nào'} phu="Nghe vài bài là bảng này tự đầy." />
              : renderRows(filteredMostPlayed, { badge: (t) => `×${(t as Track & { count?: number }).count ?? 0}` })
        )}

        {activeTab === 'history' && (
          lichSu.length === 0
            ? <Rong icon={Clock} chu="Chưa nghe bài nào" />
            : renderRows(lichSu, { noIndex: true })
        )}

        {activeTab === 'may' && <TrenMayNay />}

        {activeTab === 'info' && (
          <dl className="space-y-0 px-3 pb-2">
            {[
              { label: 'Số bài trong thư viện', value: String(tracks.length) },
              { label: 'Tổng thời lượng', value: tongThoiGian(thongKe.tong) },
              { label: 'Bài đã lưu trên máy chủ (nghe nền, khoá màn hình)', value: String(thongKe.r2) },
              { label: 'Bài còn phát qua YouTube', value: String(thongKe.yt) },
              ...(thongKe.khongRo ? [{ label: 'Bài chưa rõ thời lượng (tự điền khi phát)', value: String(thongKe.khongRo) }] : []),
              { label: 'Bài bạn đã thích', value: isAuthenticated ? String(serverLikedTracks.length) : '—' },
              { label: 'Số bài bạn đã nghe', value: isAuthenticated ? String(serverMostPlayed.length) : '—' },
              { label: 'Bài trong lịch sử nghe', value: `${lichSu.length} bài` },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 py-2.5" style={{ borderBottom: `1px solid ${C.border}` }}>
                <dt className="text-xs" style={{ color: C.textSecondary }}>{item.label}</dt>
                <dd className="shrink-0 text-sm font-bold tabular-nums" style={{ color: 'var(--nhac-tim)' }}>{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

// ── Một dòng bài ───────────────────────────────────────────────────────────
function CyberTrackItem({
  track, index, isActive, isPlaying, liked, badge,
  onPlay, onAddToPlaylist, onPlayNext, onAddToQueue, onToggleLike,
  onLuuR2, onSua, onXoa, dangLuu = false, khoaLuu = false,
  dimmed = false,
  failedThumbs, setFailedThumbs,
}: {
  track: Track;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  liked?: boolean;
  badge?: string;
  onPlay: () => void;
  onAddToPlaylist: () => void;
  onPlayNext: () => void;
  onAddToQueue: () => void;
  onToggleLike: () => void;
  onLuuR2?: () => void;
  onSua?: () => void;
  onXoa?: () => void;
  dangLuu?: boolean;
  khoaLuu?: boolean;
  dimmed?: boolean;
  failedThumbs: Set<string>;
  setFailedThumbs: Dispatch<SetStateAction<Set<string>>>;
}) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const yt = laBaiYouTube(track);

  useEffect(() => {
    if (!menu) return;
    const dong = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) { if (e.key === 'Escape') setMenu(false); return; }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', dong);
    document.addEventListener('keydown', dong);
    return () => { document.removeEventListener('mousedown', dong); document.removeEventListener('keydown', dong); };
  }, [menu]);

  const muc = [
    { label: 'Phát tiếp theo', icon: CornerDownLeft, onClick: onPlayNext },
    { label: 'Thêm vào hàng đợi', icon: ListPlus, onClick: onAddToQueue },
    { label: 'Thêm vào playlist', icon: Plus, onClick: onAddToPlaylist },
    ...(onLuuR2 ? [{ label: dangLuu ? 'Đang lưu về R2…' : 'Lưu về R2 (admin)', icon: CloudUpload, onClick: onLuuR2, disabled: khoaLuu, tone: 'r2' as const }] : []),
    ...(onSua ? [{ label: 'Sửa thông tin (admin)', icon: Pencil, onClick: onSua, tone: 'r2' as const }] : []),
    ...(onXoa ? [{ label: 'Xoá khỏi thư viện (admin)', icon: Trash2, onClick: onXoa, tone: 'xoa' as const }] : []),
  ];

  return (
    <div
      onClick={onPlay}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onPlay(); }}
      role="button"
      tabIndex={0}
      aria-label={`${isPlaying ? 'Tạm dừng' : 'Phát'} ${track.title} — ${track.artist}`}
      className="group relative flex cursor-pointer items-center gap-3 rounded-xl p-2.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 sm:p-3"
      style={{
        background: isActive ? C.activeBg : undefined,
        border: `1px solid ${isActive ? 'rgba(139,92,246,0.3)' : 'transparent'}`,
        opacity: dimmed ? 0.75 : 1,
      }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = C.cardBgHover; }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = ''; }}
    >
      {/* Số thứ tự / đang phát / số lượt */}
      <div className="flex w-6 shrink-0 items-center justify-center">
        {isPlaying ? (
          <div className="flex h-5 items-end gap-0.5" aria-hidden>
            <div className="cyber-bar-1 w-1 rounded-full" style={{ background: C.primary, height: 4 }} />
            <div className="cyber-bar-2 w-1 rounded-full" style={{ background: C.primary, height: 4 }} />
            <div className="cyber-bar-3 w-1 rounded-full" style={{ background: C.primary, height: 4 }} />
          </div>
        ) : badge ? (
          <span className="text-[10px] font-bold tabular-nums" style={{ color: C.accent }} title="Số lần bạn đã nghe">{badge}</span>
        ) : (
          <span className="text-[11px] tabular-nums" style={{ color: isActive ? C.primary : C.textMuted }}>
            {index >= 0 ? String(index + 1).padStart(2, '0') : '•'}
          </span>
        )}
      </div>

      {/* Ảnh bìa */}
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg shadow-md">
        {isSafeUrl(track.coverImage) && !failedThumbs.has(track.id) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={track.coverImage}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
            onError={() => setFailedThumbs((prev) => new Set(prev).add(track.id))}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.accent})` }}>
            <span className="text-sm font-bold text-white/60">{track.title.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>
          {isPlaying ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}><polygon points="5 3 19 12 5 21 5 3" /></svg>
          )}
        </div>
        {dangLuu && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60" aria-hidden>
            <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
          </div>
        )}
      </div>

      {/* Tên bài (2 dòng) + ca sĩ */}
      <div className="min-w-0 flex-1">
        <p className="nhac-ten-2-dong text-[13px] font-semibold leading-snug sm:text-sm" style={{ color: isActive ? 'var(--nhac-tim)' : C.text }} title={track.title}>
          {track.title}
        </p>
        <p className="flex items-center gap-1.5 truncate text-[11px]" style={{ color: C.textMuted }} title={track.artist}>
          {yt && (
            <span className="inline-flex shrink-0 items-center" title="Phát bằng trình phát YouTube">
              <Youtube className="h-3 w-3 text-[#ff6b6b]" aria-label="YouTube" />
            </span>
          )}
          <span className="truncate">{track.artist}</span>
        </p>
      </div>

      {/* Tim đã thích — luôn thấy trên máy tính (thanh nổi bên dưới chỉ hiện khi rê chuột) */}
      {liked && (
        <span className="hidden shrink-0 sm:inline-flex sm:group-hover:opacity-0 sm:group-focus-within:opacity-0" aria-hidden>
          <Heart className="h-3.5 w-3.5" fill={C.accent} style={{ color: C.accent }} />
        </span>
      )}

      {/* Thời lượng — ẩn khi chưa biết (không hiện "0:00" như bài hỏng) */}
      {track.duration && (
        <span className="shrink-0 text-[11px] tabular-nums transition-opacity sm:group-hover:opacity-0 sm:group-focus-within:opacity-0" style={{ color: C.textMuted }}>
          {track.duration}
        </span>
      )}

      {/* Máy tính: thanh thao tác NỔI khi rê chuột/focus — không ăn chỗ của tên bài */}
      <div
        className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-xl px-1 py-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:flex"
        style={{ background: 'var(--nhac-the-dac)', boxShadow: '0 4px 16px var(--nhac-bong-mau)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <NutIcon label={liked ? 'Bỏ thích' : 'Thích'} pressed={!!liked} onClick={onToggleLike} mau={liked ? C.accent : C.textSecondary}>
          <Heart className="h-3.5 w-3.5" fill={liked ? C.accent : 'none'} strokeWidth={liked ? 2 : 1.6} />
        </NutIcon>
        <NutIcon label="Phát tiếp theo" onClick={onPlayNext} mau={C.secondary}><CornerDownLeft className="h-3.5 w-3.5" /></NutIcon>
        <NutIcon label="Thêm vào hàng đợi" onClick={onAddToQueue} mau={C.secondary}><ListPlus className="h-3.5 w-3.5" /></NutIcon>
        <NutIcon label="Thêm vào playlist" onClick={onAddToPlaylist} mau={C.primary}><Plus className="h-3.5 w-3.5" /></NutIcon>
        {onLuuR2 && (
          <NutIcon label={dangLuu ? 'Đang lưu về R2…' : 'Lưu về R2 — nghe nền, khoá màn hình, không phụ thuộc YouTube'} onClick={onLuuR2} mau="var(--nhac-lam)" disabled={khoaLuu}>
            {dangLuu ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CloudUpload className="h-3.5 w-3.5" />}
          </NutIcon>
        )}
        {onSua && <NutIcon label="Sửa thông tin" onClick={onSua} mau="var(--nhac-lam)"><Pencil className="h-3.5 w-3.5" /></NutIcon>}
        {onXoa && (
          <NutIcon label="Xoá khỏi thư viện" onClick={onXoa} mau="var(--nhac-hong)"><Trash2 className="h-3.5 w-3.5" /></NutIcon>
        )}
      </div>

      {/* Điện thoại: tim + menu ⋯ (đủ mọi thao tác, không chen chúc 6 nút trên một dòng) */}
      <div className="flex shrink-0 items-center gap-0.5 sm:hidden" onClick={(e) => e.stopPropagation()}>
        <NutIcon
          label={liked ? 'Bỏ thích' : 'Thích'}
          pressed={!!liked}
          onClick={onToggleLike}
          mau={liked ? C.accent : C.textMuted}
          nen={liked ? `${C.accent}25` : 'transparent'}
        >
          <Heart className="h-4 w-4" fill={liked ? C.accent : 'none'} strokeWidth={liked ? 2 : 1.6} />
        </NutIcon>
        <div ref={menuRef} className="relative">
          <NutIcon label="Thêm thao tác" onClick={() => setMenu((v) => !v)} mau={C.textSecondary} nen="transparent" expanded={menu}>
            {dangLuu ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
          </NutIcon>
          {menu && (
            <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-60 overflow-hidden rounded-xl py-1" style={{ background: 'var(--nhac-the-dac)', border: `1px solid ${C.border}`, boxShadow: '0 12px 32px var(--nhac-bong-mau)' }}>
              {muc.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  role="menuitem"
                  disabled={'disabled' in m && m.disabled}
                  onClick={() => { setMenu(false); m.onClick(); }}
                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[13px] nhac-hover-phu disabled:opacity-40"
                  style={{ color: 'tone' in m ? (m.tone === 'xoa' ? 'var(--nhac-hong)' : 'var(--nhac-lam)') : C.text }}
                >
                  <m.icon className="h-4 w-4 shrink-0" aria-hidden />
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NutIcon({
  label, onClick, children, mau, nen, disabled, pressed, expanded, className = '',
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  mau: string;
  nen?: string;
  disabled?: boolean;
  pressed?: boolean;
  expanded?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); if (!disabled) onClick(); }}
      disabled={disabled}
      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-transform hover:scale-110 active:scale-90 disabled:opacity-40 sm:h-7 sm:w-7 ${className}`}
      style={{ color: mau, background: nen ?? `color-mix(in srgb, ${mau} 10%, transparent)` }}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
    >
      {children}
    </button>
  );
}
