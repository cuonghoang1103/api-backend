'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, X, Youtube, CloudUpload, Loader2, Keyboard } from 'lucide-react';
import { useMusicStore } from '@/store/musicStore';
import { useAuthStore } from '@/store/authStore';
import { musicApi } from '@/lib/api';
import { useNhacAdmin, useNhacAdminStore, laBaiYouTube, daLuuR2 } from '@/hooks/useNhacAdmin';
import type { Track } from '@/types';
import CyberAudioVisualizer from './CyberAudioVisualizer';
import ShareTrackModal from './ShareTrackModal';

function isSafeUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  return url.startsWith('http') || url.startsWith('/uploads/');
}

const C = {
  primary: '#8B5CF6',
  secondary: '#06b6d4',
  accent: '#ec4899',
  glow: 'rgba(139,92,246,0.4)',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  glassBg: 'rgba(15,23,42,0.75)',
  glassBgLight: 'rgba(20,15,40,0.6)',
  border: 'rgba(139,92,246,0.15)',
  progressBg: 'rgba(255,255,255,0.06)',
};

// For YouTube thumbnails: try successively smaller variants until one loads.
// maxresdefault (1280px) is often absent for older videos; hqdefault (480px)
// and mqdefault (320px) are almost always present.
function downgradeYouTubeThumb(url: string): string | null {
  if (url.includes('maxresdefault')) return url.replace('maxresdefault', 'hqdefault');
  if (url.includes('hqdefault')) return url.replace('hqdefault', 'mqdefault');
  if (url.includes('sddefault')) return url.replace('sddefault', 'mqdefault');
  return null; // no further downgrade possible
}

function VinylDisc({
  coverImage, title, isPlaying,
}: {
  coverImage: string; title: string; isPlaying: boolean;
}) {
  const SIZE = 160;
  // Progressive fallback for YouTube thumbnails:
  //   maxresdefault → hqdefault → mqdefault → letter placeholder
  const [resolvedCover, setResolvedCover] = useState(coverImage);
  const [imgError, setImgError] = useState(false);

  // Reset whenever the track changes
  useEffect(() => {
    setResolvedCover(coverImage);
    setImgError(false);
  }, [coverImage]);

  const handleImgError = () => {
    const next = downgradeYouTubeThumb(resolvedCover);
    if (next && next !== resolvedCover) {
      setResolvedCover(next);
    } else {
      setImgError(true);
    }
  };

  const showFallback = !resolvedCover || imgError || !isSafeUrl(resolvedCover);

  return (
    <div
      className="relative shrink-0"
      style={{ width: SIZE, height: SIZE }}
    >
      {/* Glow pulse — separate static wrapper so it doesn't recalculate
          blur vectors on every frame of rotation */}
      {isPlaying && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: `radial-gradient(circle, ${C.primary}30 0%, transparent 70%)` }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Vinyl — only this element rotates; glow is in a separate layer above */}
      <motion.div
        className="vinyl-disc-container"
        animate={{ rotate: isPlaying ? 360 : 0 }}
        transition={{ duration: isPlaying ? 8 : 0, repeat: Infinity, ease: 'linear' }}
        style={{ width: SIZE, height: SIZE }}
      >
        {/* Vinyl base */}
        <div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 30% 30%, #1a1a2e 0%, #0d0d15 60%, #080810 100%)',
            boxShadow: `0 0 40px ${C.glow}, 0 0 80px rgba(139,92,246,0.15), inset 0 0 20px rgba(0,0,0,0.5)`,
          }}
        >
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{ inset: `${8 + i * 12}px`, border: '1px solid rgba(255,255,255,0.03)' }}
            />
          ))}
          <div
            className="absolute rounded-full"
            style={{
              top: '5%', left: '10%', width: '35%', height: '20%',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 100%)',
            }}
          />
        </div>

        {/* Cover art center */}
        <div
          className="absolute rounded-full overflow-hidden"
          style={{
            top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            width: `${SIZE * 0.42}px`, height: `${SIZE * 0.42}px`,
            boxShadow: `0 0 20px ${C.glow}, 0 2px 8px rgba(0,0,0,0.8)`,
          }}
        >
          {showFallback ? (
            // Initial-letter fallback. Shown when the cover URL is
            // missing, unsafe, or the <Image> reported an onError
            // (e.g. YouTube returned a 404 placeholder, R2 had a
            // transient 5xx, or the request was blocked by CSP).
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.accent})` }}
            >
              <span className="text-white/50 font-bold text-3xl">{title.charAt(0)}</span>
            </div>
          ) : (
            // `<img>` instead of next/image: avoids the next/image
            // `fill` + explicit `width`/`height` conflict, and
            // makes the onError handler fire reliably for external
            // hosts (the next/image error event is swallowed on
            // some builds when the host isn't in remotePatterns).
            // NOTE: do NOT add `referrerPolicy="no-referrer"` here.
            // YouTube's i.ytimg.com CDN (which serves thumbnails)
            // returns a 404 placeholder image when the Referer header
            // is missing — so stripping the referer actually causes
            // YouTube thumbnails to disappear instead of load.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedCover}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover"
              onError={handleImgError}
            />
          )}
        </div>

        {/* Spindle */}
        <div
          className="absolute rounded-full"
          style={{
            top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            width: '10px', height: '10px',
            background: 'radial-gradient(circle, #2a2a3a 0%, #111118 100%)',
            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.1), 0 1px 2px rgba(0,0,0,0.8)',
          }}
        />

        {/* Tonearm hint */}
        {isPlaying && (
          <div
            className="absolute"
            style={{
              top: '50%', right: '-4px', transform: 'translateY(-50%)',
              width: '32px', height: '3px', borderRadius: '2px',
              background: `linear-gradient(to left, ${C.primary}, transparent)`,
              opacity: 0.6,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}

function formatTime(t: number) {
  if (!t || isNaN(t) || !Number.isFinite(t)) return '0:00';
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const g = Math.floor(t % 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(g).padStart(2, '0')}` : `${m}:${String(g).padStart(2, '0')}`;
}

/**
 * Điền thời lượng THẬT cho bài còn trống (08/12/2026): trình phát biết số giây khi nạp xong
 * file ⇒ sửa ngay trong store (danh sách hết "trống") và báo máy chủ một lần (máy chủ chỉ ghi
 * khi cột đang trống). `duration` của store KHÔNG reset khi đổi bài ⇒ chỉ tin số đã ĐỔI sau khi
 * bài này bắt đầu, và bài đã chạy được > 2 giây.
 */
function useDienThoiLuong(currentTrack: Track | null, duration: number, currentTime: number) {
  const mocRef = useRef<{ id: string | null; dur: number }>({ id: null, dur: 0 });
  const daBaoRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    mocRef.current = { id: currentTrack?.id ?? null, dur: useMusicStore.getState().duration };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id]);
  useEffect(() => {
    if (!currentTrack || currentTrack.durationSeconds) return;
    if (mocRef.current.id !== currentTrack.id || duration === mocRef.current.dur) return;
    if (!Number.isFinite(duration) || duration < 1 || duration > 36000 || currentTime < 2) return;
    const giay = Math.round(duration);
    const chu = formatTime(giay);
    const id = currentTrack.id;
    useMusicStore.setState((s) => {
      const va = (t: Track) => (t.id === id ? { ...t, durationSeconds: giay, duration: chu } : t);
      return { tracks: s.tracks.map(va), allTracks: s.allTracks.map(va), queue: s.queue.map(va) };
    });
    const so = Number(id);
    if (Number.isFinite(so) && so > 0 && useAuthStore.getState().isAuthenticated && !daBaoRef.current.has(id)) {
      daBaoRef.current.add(id);
      musicApi.baoThoiLuong(so, giay).catch(() => { /* không quan trọng — lần phát sau báo lại */ });
    }
  }, [currentTrack, duration, currentTime]);
}

/** "Tiếp theo": hàng đợi người dùng xếp trước, rồi các bài kế trong danh sách (khi không trộn). */
function TiepTheo() {
  const manualQueue = useMusicStore((s) => s.manualQueue);
  const tracks = useMusicStore((s) => s.tracks);
  const currentIndex = useMusicStore((s) => s.currentIndex);
  const isShuffled = useMusicStore((s) => s.isShuffled);
  const repeatMode = useMusicStore((s) => s.repeatMode);
  const removeFromManualQueue = useMusicStore((s) => s.removeFromManualQueue);

  const hang = Array.isArray(manualQueue) ? manualQueue : [];
  const ke: Track[] = [];
  if (!isShuffled && tracks.length > 0) {
    for (let i = 1; ke.length + hang.length < 5 && i < tracks.length; i++) {
      const j = currentIndex + i;
      if (j >= tracks.length && repeatMode !== 'all') break;
      ke.push(tracks[j % tracks.length]);
    }
  }
  if (hang.length === 0 && ke.length === 0) return null;

  const dong = (t: Track, trongHang: boolean, i: number) => (
    <li key={`${trongHang ? 'q' : 'k'}-${t.id}-${i}`} className="group flex items-center gap-2.5 py-1.5">
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        onClick={() => {
          const st = useMusicStore.getState();
          if (trongHang) st.removeFromManualQueue(t.id);
          const idx = st.tracks.findIndex((x) => x.id === t.id);
          if (idx >= 0) st.playTrackAtIndex(idx); else st.playTrack(t);
        }}
        title={`Phát ngay: ${t.title}`}
      >
        <span className="h-8 w-8 shrink-0 overflow-hidden rounded-md bg-white/5">
          {isSafeUrl(t.coverImage) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={t.coverImage}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
              onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold" style={{ color: C.text }}>{t.title}</span>
          <span className="block truncate text-[11px]" style={{ color: C.textMuted }}>{t.artist}</span>
        </span>
      </button>
      {trongHang ? (
        <button
          type="button"
          className="rounded p-1 opacity-60 hover:bg-white/10 hover:opacity-100"
          style={{ color: C.textSecondary }}
          onClick={() => removeFromManualQueue(t.id)}
          aria-label={`Bỏ “${t.title}” khỏi hàng đợi`}
          title="Bỏ khỏi hàng đợi"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      ) : t.duration ? (
        <span className="text-[11px] tabular-nums" style={{ color: C.textMuted }}>{t.duration}</span>
      ) : null}
    </li>
  );

  return (
    <div className="nhac-tiep-theo mt-5 pt-4">
      <p className="mb-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: C.secondary }}>
        Tiếp theo{hang.length > 0 ? ` · ${hang.length} bài trong hàng đợi` : ''}
      </p>
      <ul>
        {hang.slice(0, 5).map((t, i) => dong(t, true, i))}
        {ke.map((t, i) => dong(t, false, i))}
      </ul>
    </div>
  );
}

export default function CyberPlayer() {
  const {
    currentTrack, isPlaying, currentTime, duration, volume, isMuted,
    isShuffled, repeatMode, next, previous, togglePlay,
    setCurrentTime, setVolume, toggleMute, toggleShuffle, cycleRepeat, setIsSeeking,
  } = useMusicStore();

  const progressRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const [showVolume, setShowVolume] = useState(false);
  const [showVolumeValue, setShowVolumeValue] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const { laAdmin, luuVeR2 } = useNhacAdmin();
  const viec = useNhacAdminStore((s) => s.viec);
  useDienThoiLuong(currentTrack, duration, currentTime);
  const prevTrackRef = useRef<string | null>(null);
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Record play history when track changes
  useEffect(() => {
    if (!currentTrack || !isPlaying) return;
    if (prevTrackRef.current === currentTrack.id) return;
    prevTrackRef.current = currentTrack.id;
    // Per-user endpoint — 401s for guests, so don't fire it for them
    // (guests keep their localStorage history; audit 2026-07-05).
    if (!useAuthStore.getState().isAuthenticated) return;

    // Fire and forget — don't block playback for history recording
    fetch('/api/music/history', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: Number(currentTrack.id) }),
    }).catch(() => { /* ignore */ });
  }, [currentTrack, isPlaying]);


  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentTime(pct * duration);
  }, [duration, setCurrentTime]);

  const handleProgressPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!progressRef.current || !duration) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setIsSeeking(true);
    const rect = progressRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentTime(pct * duration);
  }, [duration, setCurrentTime, setIsSeeking]);

  const handleProgressPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentTime(pct * duration);
  }, [duration, setCurrentTime]);

  const handleProgressPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    setIsSeeking(false);
  }, [setIsSeeking]);

  const handleVolumeClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(pct);
  }, [setVolume]);

  const handleVolumePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!volumeRef.current) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const rect = volumeRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(pct);
  }, [setVolume]);

  const handleVolumePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(pct);
  }, [setVolume]);

  const handleVolumePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, []);

  if (!currentTrack) {
    return (
      <div
        className="rounded-3xl overflow-hidden"
        style={{
          background: 'rgba(15,23,42,0.95)',
          border: `1px solid ${C.border}`,
        }}
      >
        <div className="p-8 flex flex-col items-center justify-center min-h-[420px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div
              className="w-32 h-32 rounded-3xl mx-auto mb-6 flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${C.primary}20, ${C.secondary}20)`,
                border: `1px solid ${C.border}`,
                boxShadow: `0 0 40px rgba(139,92,246,0.1)`,
              }}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={C.primary} strokeWidth="1.5" opacity="0.5">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <p className="text-sm font-semibold" style={{ color: C.textSecondary }}>
              Chưa phát bài nào
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed" style={{ color: C.textMuted }}>
              Chọn một bài trong danh sách, hoặc dán link YouTube vào ô tìm phía trên để nghe ngay.
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="rounded-3xl overflow-hidden"
      style={{
        background: 'rgba(15,23,42,0.95)',
        border: `1px solid ${C.border}`,
        boxShadow: `0 0 80px ${C.glow}, 0 25px 50px rgba(0,0,0,0.4)`,
      }}
    >
      {/* Accent line */}
      <div
        className="h-0.5 w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${C.primary}, ${C.secondary}, ${C.accent}, transparent)`,
        }}
      />

      <div className="p-6">
        {/* Section label */}
        <div className="flex items-center gap-2 mb-5">
          <motion.div
            className="w-2 h-2 rounded-full"
            style={{ background: C.primary }}
            animate={isPlaying
              ? { scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }
              : { scale: 1, opacity: 0.4 }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: C.primary }}>
            {isPlaying ? 'Đang phát' : 'Tạm dừng'}
          </span>
          <button
            type="button"
            onClick={() => setShowShare(true)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-white/10"
            style={{ color: C.textSecondary, border: `1px solid ${C.border}` }}
            title="Chia sẻ bài này lên bảng tin hoặc tin nhắn"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden /> Chia sẻ
          </button>
        </div>

        {/* Disc + Info */}
        <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-center mb-6 text-center sm:text-left">
          <VinylDisc coverImage={currentTrack.coverImage} title={currentTrack.title} isPlaying={isPlaying} />

          <div className="flex-1 min-w-0">
            <h3
              className="nhac-ten-2-dong text-lg md:text-xl font-bold leading-snug"
              style={{ color: C.text }}
              title={currentTrack.title}
            >
              {currentTrack.title}
            </h3>
            <p className="mt-0.5 text-sm truncate" style={{ color: C.textSecondary }} title={currentTrack.artist}>
              {currentTrack.artist}
            </p>

            {/* Nhãn THẬT thay cho "NEURAL / CHILL" cố định: nguồn phát + thời lượng */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {laBaiYouTube(currentTrack) ? (
                <span className="nhac-chip nhac-chip-yt" title="Phát qua YouTube — điện thoại khoá màn hình sẽ dừng">
                  <Youtube className="h-3 w-3" aria-hidden /> YouTube
                </span>
              ) : daLuuR2(currentTrack) ? (
                <span className="nhac-chip nhac-chip-r2" title="Tệp nằm trên máy chủ — nghe nền, khoá màn hình được">
                  Máy chủ · nghe nền được
                </span>
              ) : null}
              {(currentTrack.duration || duration > 0) && (
                <span className="nhac-chip" style={{ background: 'rgba(139,92,246,0.14)', color: '#c4b5fd' }}>
                  {currentTrack.duration || formatTime(duration)}
                </span>
              )}
              {laAdmin && laBaiYouTube(currentTrack) && (
                <button
                  type="button"
                  className="nhac-nut-nho nhac-nut-r2"
                  disabled={!!viec}
                  onClick={() => void luuVeR2(currentTrack)}
                  title="Tải bài này về máy chủ (R2) — lần phát sau nghe nền được"
                >
                  {viec?.khoa === String(currentTrack.id)
                    ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                    : <CloudUpload className="h-3 w-3" aria-hidden />}
                  {viec?.khoa === String(currentTrack.id) ? 'Đang lưu…' : 'Lưu về R2'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Audio Visualizer */}
        <div className="mb-5">
          <CyberAudioVisualizer isPlaying={isPlaying} currentTrack={currentTrack} />
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div
            ref={progressRef}
            onClick={handleProgressClick}
            onPointerDown={handleProgressPointerDown}
            onPointerMove={handleProgressPointerMove}
            onPointerUp={handleProgressPointerUp}
            onPointerCancel={handleProgressPointerUp}
            className="relative h-1.5 rounded-full cursor-pointer group touch-none select-none"
            style={{ background: C.progressBg }}
            role="slider"
            aria-label="Vị trí bài hát"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration) || 0}
            aria-valuenow={Math.round(currentTime) || 0}
            aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
          >
            {/* Glow under progress */}
            <div
              className="absolute top-1/2 left-0 h-4 -translate-y-1/2 rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})`,
                boxShadow: `0 0 16px ${C.primary}`,
                filter: 'blur(6px)',
              }}
            />
            <motion.div
              className="absolute top-0 left-0 h-full rounded-full"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})`,
              }}
            />
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{
                left: `calc(${progress}% - 6px)`,
                background: C.text,
                boxShadow: `0 0 10px ${C.primary}`,
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[11px] tabular-nums font-mono" style={{ color: C.textMuted }}>
              {formatTime(currentTime)}
            </span>
            <span className="text-[11px] tabular-nums font-mono" style={{ color: C.textMuted }}>
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          {/* Shuffle + Repeat */}
          <div className="flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              onClick={toggleShuffle}
              className="p-2.5 rounded-xl transition-all relative"
              style={{ color: isShuffled ? C.primary : C.textMuted, background: isShuffled ? `${C.primary}15` : 'transparent' }}
              title={isShuffled ? 'Tắt trộn bài' : 'Trộn bài'}
              aria-label="Trộn bài"
              aria-pressed={isShuffled}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="16 3 21 3 21 8" />
                <line x1="4" y1="20" x2="21" y2="3" />
                <polyline points="21 16 21 21 16 21" />
                <line x1="15" y1="15" x2="21" y2="21" />
                <line x1="4" y1="4" x2="9" y2="9" />
              </svg>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              onClick={cycleRepeat}
              className="p-2.5 rounded-xl transition-all relative"
              style={{ color: repeatMode !== 'none' ? C.primary : C.textMuted, background: repeatMode !== 'none' ? `${C.primary}15` : 'transparent' }}
              title={repeatMode === 'one' ? 'Đang lặp 1 bài' : repeatMode === 'all' ? 'Đang lặp cả danh sách' : 'Lặp lại'}
              aria-label="Chế độ lặp"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
              {repeatMode === 'one' && (
                <span className="absolute -top-0.5 -right-0.5 text-[8px] font-bold" style={{ color: C.primary }}>1</span>
              )}
            </motion.button>
          </div>

          {/* Play controls */}
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              onClick={previous}
              className="p-3 rounded-xl transition-all"
              style={{ color: C.text }}
              title="Bài trước (Shift+P)"
              aria-label="Bài trước"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="19 20 9 12 19 4 19 20" />
                <line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2" />
              </svg>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={togglePlay}
              className="w-14 h-14 rounded-full flex items-center justify-center text-white"
              style={{
                background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`,
                boxShadow: `0 0 40px ${C.glow}`,
              }}
              title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
              aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
            >
              <AnimatePresence mode="wait">
                {isPlaying ? (
                  <motion.svg
                    key="pause" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    width="20" height="20" viewBox="0 0 24 24" fill="currentColor"
                  >
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="play" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    width="20" height="20" viewBox="0 0 24 24" fill="currentColor"
                    style={{ marginLeft: '2px' }}
                  >
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </motion.svg>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              onClick={next}
              className="p-3 rounded-xl transition-all"
              style={{ color: C.text }}
              title="Bài sau (Shift+N)"
              aria-label="Bài sau"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 4 15 12 5 20 5 4" />
                <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2" />
              </svg>
            </motion.button>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              onClick={toggleMute}
              onMouseEnter={() => { setShowVolume(true); setShowVolumeValue(true); }}
              onMouseLeave={() => setShowVolume(false)}
              className="p-2.5 rounded-xl transition-all"
              style={{ color: C.textMuted }}
              title={isMuted ? 'Bật tiếng (M)' : 'Tắt tiếng (M)'}
              aria-label="Âm lượng"
            >
              {isMuted || volume === 0 ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </motion.button>

            <AnimatePresence>
              {showVolume && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: -5 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: -5 }}
                  className="relative"
                  onMouseEnter={() => setShowVolume(true)}
                  onMouseLeave={() => setShowVolume(false)}
                >
                  <div
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 rounded-xl min-w-[120px]"
                    style={{
                      background: C.glassBgLight,
                      backdropFilter: 'blur(16px)',
                      border: `1px solid ${C.border}`,
                    }}
                  >
                    <div
                      ref={volumeRef}
                      onClick={handleVolumeClick}
                      onPointerDown={handleVolumePointerDown}
                      onPointerMove={handleVolumePointerMove}
                      onPointerUp={handleVolumePointerUp}
                      onPointerCancel={handleVolumePointerUp}
                      className="relative h-1.5 rounded-full cursor-crosshair touch-none select-none"
                      style={{ background: C.progressBg }}
                    >
                      <div
                        className="absolute top-0 left-0 h-full rounded-full"
                        style={{
                          width: `${isMuted ? 0 : volume * 100}%`,
                          background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})`,
                        }}
                      />
                    </div>
                    {showVolumeValue && (
                      <p className="text-center text-[10px] font-mono mt-1.5" style={{ color: C.textMuted }}>
                        {Math.round((isMuted ? 0 : volume) * 100)}%
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Tiếp theo + gợi ý phím tắt */}
        <TiepTheo />
        <div className="mt-4 flex items-center justify-center">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('nhac:phim-tat'))}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] transition-colors hover:bg-white/5"
            style={{ color: C.textMuted }}
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden /> Phím tắt (?)
          </button>
        </div>
      </div>
      <ShareTrackModal
        open={showShare}
        onClose={() => setShowShare(false)}
        item={{ kind: 'track', title: currentTrack.title, artist: currentTrack.artist, audioUrl: currentTrack.audioUrl }}
      />
    </motion.div>
  );
}
