'use client';

/**
 * Trang /music.
 *
 * 08/12/2026 — nâng cấp: ô tìm nhận LINK YouTube (video + danh sách phát), thao tác ADMIN tại chỗ
 * (Lưu về R2 · Xoá, máy chủ kiểm vai trò), nhãn tiếng Việt thay chữ "cyber" vô nghĩa, thời lượng
 * thật thay "0:00", tên bài 2 dòng, "Tiếp theo", chia sẻ, phím tắt ("/" tìm, "?" bảng phím),
 * nạp đủ thư viện > 100 bài, trạng thái đang tải / lỗi / trống rõ ràng, điện thoại gọn hơn.
 */
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Headphones, RefreshCw, Maximize2, AlertTriangle, Keyboard } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useMusicAccess } from '@/hooks/useMusicAccess';
import ClientOnly from '@/components/providers/ClientOnly';
import CyberBackground from '@/components/music/CyberBackground';
import CyberPlayer from '@/components/music/CyberPlayer';
import CyberPlaylist from '@/components/music/CyberPlaylist';
import CyberSearch from '@/components/music/CyberSearch';
import PlaylistSection from '@/components/music/PlaylistSection';
import PlaylistView from '@/components/music/PlaylistView';
import PlaylistDrawer from '@/components/music/PlaylistDrawer';
import { HopXoaBai, TienTrinhNhac } from '@/components/music/NhacAdminUi';
import { Modal } from '@/components/ui/Modal';
import { useMusicStore } from '@/store/musicStore';
import { useTracks } from '@/hooks/useMusicQueries';
import { useLaAdminNhac } from '@/hooks/useNhacAdmin';

const C = {
  primary: '#8B5CF6',
  secondary: '#06b6d4',
  accent: '#ec4899',
  text: 'var(--nhac-chu)',
  textMuted: 'var(--nhac-chu-2)',
  dark: '#0f172a',
};

const PHIM_TAT: Array<[string, string]> = [
  ['/', 'Tìm bài / dán link YouTube'],
  ['Space', 'Phát / tạm dừng'],
  ['← →', 'Tua lùi / tới 5 giây'],
  ['Shift + N', 'Bài sau'],
  ['Shift + P', 'Bài trước (hoặc về đầu bài)'],
  ['M', 'Tắt / bật tiếng'],
  ['?', 'Mở bảng này'],
  ['Esc', 'Đóng ô tìm / hộp thoại'],
];

function CyberShell({ chu = 'Đang mở trang nhạc…' }: { chu?: string }) {
  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: 'var(--nhac-nen)' }}
    >
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen">
        <motion.div
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.98, 1, 0.98] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-4"
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, boxShadow: '0 0 40px rgba(139,92,246,0.4)' }}
          >
            <Headphones className="w-8 h-8 text-white" />
          </div>
          <span className="text-sm" style={{ color: C.textMuted }}>{chu}</span>
        </motion.div>
      </div>
    </div>
  );
}

/** Khung xương danh sách khi đang tải — đúng hình dáng trang, không chỉ một vòng quay. */
function KhungXuong() {
  return (
    <div className="max-w-7xl mx-auto flex flex-col xl:flex-row gap-6" aria-label="Đang tải thư viện nhạc" role="status">
      <div className="w-full xl:w-[42%] rounded-3xl p-5 space-y-3" style={{ background: 'var(--nhac-kinh)', border: '1px solid rgba(139,92,246,0.15)' }}>
        <div className="h-14 w-1/2 rounded-2xl nhac-xuong animate-pulse" />
        <div className="h-9 rounded-xl nhac-xuong animate-pulse" />
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg nhac-xuong animate-pulse" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 rounded nhac-xuong animate-pulse" style={{ width: `${55 + ((i * 17) % 35)}%` }} />
              <div className="h-2.5 w-1/4 rounded nhac-bg-phu animate-pulse" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden xl:block flex-1 rounded-3xl nhac-bg-phu animate-pulse" style={{ minHeight: 420 }} />
    </div>
  );
}

export default function CyberMusicPage() {
  const setTracks = useMusicStore((s) => s.setTracks);
  const storeTracks = useMusicStore((s) => s.tracks);
  const recentlyPlayed = useMusicStore((s) => s.recentlyPlayed);
  const laAdmin = useLaAdminNhac();

  const [isMounted, setIsMounted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activePlaylistId, setActivePlaylistId] = useState<number | null>(null);
  const [hienPhimTat, setHienPhimTat] = useState(false);
  // Điện thoại (dưới xl): danh sách + trình phát xếp chồng sẽ rất dài ⇒ một nút chuyển, mỗi lần
  // hiện một khung. Từ xl trở lên cả hai khung luôn hiện.
  const [mobilePane, setMobilePane] = useState<'list' | 'player'>('list');

  // Quyền vào trang (ADMIN_ONLY | SPECIFIC | EVERYONE) — mất quyền giữa chừng thì socket đổi cờ và trang tự rời.
  const router = useRouter();
  const { hasAccess, isLoading: accessLoading } = useMusicAccess();
  useEffect(() => {
    if (!accessLoading && !hasAccess) {
      toast.error('Bạn không có quyền truy cập trang nhạc');
      router.replace('/');
    }
  }, [accessLoading, hasAccess, router]);

  // Chỉ thư viện THƯỜNG (REMIX nằm ở /music/remix). `all`: nạp hết các trang — máy chủ chặn 100 bài/trang.
  const { data, isLoading, isError, refetch } = useTracks({ size: 100, category: 'NORMAL', all: true });

  // Mỗi lần vào /music nạp lại danh sách (bài YouTube vừa ghi qua ô tìm có thể chưa nằm trong cache).
  useEffect(() => {
    if (!isMounted) return;
    void refetch();
  }, [isMounted, refetch]);

  // Đồng bộ kết quả query → store, KHÔNG phá bài đang phát: chỉ setTracks khi danh sách thật sự
  // khác (so id + độ dài) — gọi thừa sẽ tạo currentTrack mới, trình phát nạp lại từ giây 0.
  useEffect(() => {
    if (!isMounted) return;
    const newTracks = data?.data;
    if (!newTracks) return;
    const currentTracks = useMusicStore.getState().tracks;
    if (currentTracks.length === newTracks.length) {
      let same = true;
      for (let i = 0; i < newTracks.length; i++) {
        if (currentTracks[i]?.id !== newTracks[i]?.id) { same = false; break; }
      }
      if (same) return;
    }
    setTracks(newTracks);
  }, [data, isMounted, setTracks]);

  useEffect(() => { setIsMounted(true); }, []);

  // Phím tắt riêng của trang: "/" vào ô tìm, "?" mở bảng phím tắt. (Space/←/→/M/Shift+N/P do
  // useMusicKeyboardShortcuts của trình phát toàn cục lo.)
  useEffect(() => {
    const laOGo = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || laOGo(e.target)) return;
      if (e.key === '/') {
        const o = document.getElementById('o-tim-nhac') as HTMLInputElement | null;
        if (o) { e.preventDefault(); o.focus(); o.select(); }
      } else if (e.key === '?') {
        e.preventDefault();
        setHienPhimTat(true);
      }
    };
    const moBang = () => setHienPhimTat(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('nhac:phim-tat', moBang);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('nhac:phim-tat', moBang); };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  if (!isMounted) return <CyberShell />;
  if (accessLoading || !hasAccess) return <CyberShell />;

  const showEmpty = !isLoading && !isError && storeTracks.length === 0;

  return (
    <div
      className="nhac-trang relative min-h-screen overflow-x-clip"
      style={{ background: 'var(--nhac-nen)' }}
    >
      {/* Đường quét mờ (chất "cyber" giữ lại, rất nhẹ) */}
      <div
        className="nhac-vach-quet pointer-events-none fixed inset-0 z-50"
        aria-hidden
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
          backgroundSize: '100% 4px',
        }}
      />

      <ClientOnly>
        <CyberBackground />
      </ClientOnly>

      <div className="relative z-10 flex flex-col min-h-screen pt-16">
        {/* Khung dính phía trên, ngay dưới thanh điều hướng */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="nhac-khung-dinh sticky top-16 z-20 w-full"
        >
          <div
            className="px-4 sm:px-6 py-3"
            style={{
              background: 'var(--nhac-thanh)',
              borderBottom: '1px solid var(--nhac-thanh-vien)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
            }}
          >
            <div className="max-w-7xl mx-auto flex flex-wrap md:flex-nowrap items-center gap-x-3 gap-y-2.5">
              {/* Thương hiệu */}
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, boxShadow: '0 0 20px rgba(139,92,246,0.3)' }}
                >
                  <Headphones className="w-4 h-4 text-white" aria-hidden />
                </div>
                <div className="min-w-0">
                  <h1
                    className="text-base font-black leading-none font-mono tracking-wide"
                    style={{ background: 'linear-gradient(90deg, #0ea5e9, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                  >
                    CYBER_MUSIC
                  </h1>
                  <p className="mt-1 text-[11px] truncate" style={{ color: C.textMuted }}>
                    {storeTracks.length > 0 ? `${storeTracks.length} bài · ${recentlyPlayed.length} bài đã nghe gần đây` : 'Thư viện nhạc dùng chung'}
                  </p>
                </div>
              </div>

              {/* Thường ↔ Remix */}
              <nav
                aria-label="Chọn thư viện"
                className="inline-flex items-center gap-1 p-1 rounded-xl shrink-0 md:ml-2"
                style={{ background: 'var(--nhac-phu)', border: '1px solid var(--nhac-vien-nhe)' }}
              >
                <span
                  aria-current="page"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                  style={{ background: `${C.secondary}22`, color: 'var(--nhac-lam)', border: `1px solid ${C.secondary}55` }}
                >
                  Nhạc thường
                </span>
                <Link href="/music/remix" className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors nhac-hover-c1" style={{ color: 'var(--nhac-chu-2)' }}>
                  Remix
                </Link>
                <Link href="/music/khong-gian" className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors nhac-hover-c1" style={{ color: 'var(--nhac-chu-2)' }}>
                  Không gian
                </Link>
              </nav>

              {/* Nút (bên phải trên điện thoại, cuối hàng trên máy tính) */}
              <div className="ml-auto flex items-center gap-2 shrink-0 md:order-last">
                <button
                  type="button"
                  onClick={() => setHienPhimTat(true)}
                  className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors nhac-hover-phu"
                  style={{ color: C.textMuted, border: '1px solid var(--nhac-vien-nhe)' }}
                  title="Phím tắt (?)"
                  aria-label="Xem phím tắt"
                >
                  <Keyboard className="w-3.5 h-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={refresh}
                  disabled={refreshing || isLoading}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-40 hover:brightness-125"
                  style={{ background: `${C.primary}18`, border: '1px solid rgba(139,92,246,0.25)', color: 'var(--nhac-tim)' }}
                  title="Tải lại danh sách bài"
                  aria-label="Làm mới danh sách"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden />
                  <span className="hidden sm:inline">Làm mới</span>
                </button>
                <Link
                  href="/music/now-playing"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:brightness-125"
                  style={{ background: `${C.secondary}15`, border: '1px solid rgba(6,182,212,0.25)', color: 'var(--nhac-lam)' }}
                  title="Mở trình phát toàn màn hình (lời bài hát, nghe cùng nhau)"
                  aria-label="Toàn màn hình"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden />
                  <span className="hidden sm:inline">Toàn màn hình</span>
                </Link>
              </div>

              {/* Ô tìm — rộng, chiếm hết phần giữa; xuống dòng riêng trên điện thoại */}
              <div className="w-full md:w-auto md:flex-1 md:max-w-xl md:mx-auto">
                <CyberSearch localTracks={storeTracks} />
              </div>
            </div>

            <div className="max-w-7xl mx-auto">
              {laAdmin && <TienTrinhNhac />}

              {/* Điện thoại: chuyển Danh sách / Trình phát */}
              {activePlaylistId === null && !isLoading && !isError && (
                <div
                  className="mt-2.5 flex gap-1 rounded-xl p-1 xl:hidden"
                  style={{ background: 'var(--nhac-phu)', border: '1px solid var(--nhac-vien-nhe)' }}
                  role="tablist"
                  aria-label="Chuyển danh sách / trình phát"
                >
                  {([['list', 'Danh sách bài', C.secondary], ['player', 'Trình phát', C.primary]] as const).map(([k, nhan, mau]) => (
                    <button
                      key={k}
                      type="button"
                      role="tab"
                      aria-selected={mobilePane === k}
                      onClick={() => setMobilePane(k)}
                      className="flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                      style={
                        mobilePane === k
                          ? { background: `${mau}22`, color: 'var(--nhac-chu)', border: `1px solid ${mau}55` }
                          : { color: 'var(--nhac-chu-2)', border: '1px solid transparent' }
                      }
                    >
                      {nhan}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.header>

        <main className="flex-1 px-3 sm:px-6 pt-5 pb-24">
          {isLoading && <KhungXuong />}

          {!isLoading && isError && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-center" role="alert">
              <AlertTriangle className="w-9 h-9" style={{ color: 'var(--nhac-vang)' }} aria-hidden />
              <p className="text-sm font-semibold" style={{ color: C.text }}>Chưa tải được danh sách bài</p>
              <p className="text-xs max-w-sm" style={{ color: C.textMuted }}>Mạng chập chờn hoặc máy chủ đang bận. Bài đang phát (nếu có) vẫn tiếp tục.</p>
              <button
                type="button"
                onClick={refresh}
                className="mt-1 px-4 py-2 rounded-lg text-xs font-semibold text-white"
                style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})` }}
              >
                Thử lại
              </button>
            </div>
          )}

          {!isLoading && !isError && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="max-w-7xl mx-auto">
              {activePlaylistId !== null ? (
                <PlaylistView playlistId={activePlaylistId} onBack={() => setActivePlaylistId(null)} />
              ) : (
                <>
                  {showEmpty && (
                    <div className="mb-6 rounded-2xl px-5 py-6 text-center" style={{ background: 'var(--nhac-kinh)', border: '1px dashed rgba(139,92,246,0.35)' }}>
                      <p className="text-sm font-semibold" style={{ color: C.text }}>Thư viện chưa có bài nào</p>
                      <p className="mt-1 text-xs" style={{ color: C.textMuted }}>
                        Dán link YouTube vào ô tìm phía trên để nghe ngay{laAdmin ? ' — rồi bấm “Lưu về R2” để đưa vào thư viện.' : '.'}
                      </p>
                    </div>
                  )}

                  <div className="mb-8">
                    <PlaylistSection onPlaylistClick={(pl) => setActivePlaylistId(pl.id)} />
                  </div>

                  <div className="flex flex-col xl:flex-row gap-6 items-start">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.05 }}
                      className={`w-full min-w-0 xl:w-[42%] xl:shrink-0 xl:block ${mobilePane === 'list' ? 'block' : 'hidden'}`}
                    >
                      <ClientOnly>
                        <CyberPlaylist />
                      </ClientOnly>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                      className={`flex-1 w-full min-w-0 xl:block xl:sticky xl:top-[12rem] ${mobilePane === 'player' ? 'block' : 'hidden'}`}
                    >
                      <ClientOnly>
                        <CyberPlayer />
                      </ClientOnly>
                    </motion.div>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </main>
      </div>

      <ClientOnly>
        <PlaylistDrawer />
        <HopXoaBai />
      </ClientOnly>

      <Modal open={hienPhimTat} onClose={() => setHienPhimTat(false)} size="sm" title="Phím tắt trang nhạc">
        <dl className="nhac-phim space-y-2">
          {PHIM_TAT.map(([phim, viec]) => (
            <div key={phim} className="flex items-center justify-between gap-4">
              <dt className="text-ct-sm text-ct-text-2">{viec}</dt>
              <dd><kbd>{phim}</kbd></dd>
            </div>
          ))}
        </dl>
      </Modal>
    </div>
  );
}
