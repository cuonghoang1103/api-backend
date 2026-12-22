'use client';

/**
 * Ô tìm của trang /music — thư viện + YouTube, và (08/12/2026) nhận LINK dán thẳng:
 *   • link video (youtube.com/watch, youtu.be, shorts, live, music.youtube…) ⇒ thẻ đúng bài đó,
 *     phát thử được ngay; bài đã có trong thư viện (kể cả đã rút về R2) ⇒ báo "Đã có";
 *   • link danh sách phát (youtube.com/playlist?list=…) ⇒ tối đa 50 bài, "Phát tất cả";
 *   • link khác ⇒ nói rõ chỉ nhận link YouTube (trước đây đem cả link đi tìm theo chữ ⇒ ra bài linh tinh).
 * Admin thấy thêm nút "Lưu về R2" (máy chủ requireRole('ADMIN') — xem useNhacAdmin).
 * Ngang tính năng app desktop (desktop/src/renderer/features/music/MusicPage.tsx › idLinkYT).
 */
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CloudUpload, Link2, ListMusic, Loader2, Play, Search, X, Youtube } from 'lucide-react';
import { useYouTubeSearch, musicKeys } from '@/hooks/useMusicQueries';
import { useMusicStore } from '@/store/musicStore';
import { useAuthStore } from '@/store/authStore';
import { loadYouTubeAPI } from '@/lib/youtube-player';
import { maVideoCuaBai, phanLoaiTruyVan } from '@/lib/linkYouTube';
import { useNhacAdmin, useNhacAdminStore, daLuuR2 } from '@/hooks/useNhacAdmin';
import { musicApi } from '@/lib/api';
import { phatDanhSach, tuBaiMo } from '@/lib/nhac/baiMo';
import type { Track } from '@/types';
import DongNhacMo from './DongNhacMo';
import type { YouTubeSearchResult } from '@/hooks/useMusicQueries';

const C = {
  primary: '#8B5CF6',
  secondary: '#06b6d4',
  accent: '#ec4899',
  text: 'var(--nhac-chu)',
  textMuted: 'var(--nhac-chu-2)',
};

interface KetQua {
  loai: 'thu-vien' | 'youtube';
  key: string;
  title: string;
  artist: string;
  thumbnail: string;
  duration?: string;
  durationSeconds?: number;
  /** Bài trong thư viện (khi loai = thu-vien). */
  track?: Track;
  videoId?: string;
}

interface CyberSearchProps {
  localTracks: Track[];
}

function giayRaChu(s?: number): string {
  if (!s || !Number.isFinite(s)) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const g = Math.floor(s % 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(g).padStart(2, '0')}` : `${m}:${String(g).padStart(2, '0')}`;
}

/** Bỏ dấu để tìm "lac troi" ra "Lạc Trôi". */
function boDau(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

function AnhBia({ src, ten, to = 40, yt }: { src: string; ten: string; to?: number; yt?: boolean }) {
  const [hong, setHong] = useState(false);
  useEffect(() => setHong(false), [src]);
  return (
    <div className="relative shrink-0 overflow-hidden rounded-lg bg-black/40" style={{ width: to, height: to }}>
      {src && !hong ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setHong(true)} />
      ) : (
        <div className="flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.accent})` }}>
          <span className="text-sm font-bold text-white/60">{ten.charAt(0)}</span>
        </div>
      )}
      {yt && (
        <span className="absolute bottom-0.5 right-0.5 rounded bg-black/70 p-0.5" aria-hidden>
          <Youtube className="h-2.5 w-2.5 text-[#ff4d4d]" />
        </span>
      )}
    </div>
  );
}

export default function CyberSearch({ localTracks }: CyberSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [focusedIdx, setFocusedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [ytQuery, setYtQuery] = useState('');
  const [hetMo, setHetMo] = useState(false);
  useEffect(() => setHetMo(false), [ytQuery]);
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { laAdmin, luuVeR2, luuTatCaVeR2 } = useNhacAdmin();
  const viec = useNhacAdminStore((s) => s.viec);
  const loat = useNhacAdminStore((s) => s.loat);

  const loai = useMemo(() => phanLoaiTruyVan(query), [query]);
  const laLink = loai.loai === 'video' || loai.loai === 'playlist';

  const { data: ytResults, isLoading: ytLoading, isError: ytError } = useYouTubeSearch(
    ytQuery,
    open && ytQuery.trim().length >= 2 && phanLoaiTruyVan(ytQuery).loai !== 'link-khac',
  );

  // Nhóm "Tải được": nhạc giấy phép mở. Không tìm khi đang dán link.
  const timMo = !laLink && loai.loai !== 'link-khac' && ytQuery.trim().length >= 2;
  const { data: mo = [], isLoading: moLoading, isError: moError } = useQuery({
    queryKey: ['music', 'nguon-mo', ytQuery.trim().toLowerCase()], queryFn: () => musicApi.timNhacMo(ytQuery.trim()),
    enabled: open && timMo, staleTime: 30 * 60_000, retry: 1,
  });
  const dsMo = timMo && ytQuery.trim() === query.trim() ? mo : [];

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    // Nạp sẵn YouTube IFrame API ngay khi gõ — để cú bấm vào kết quả YouTube nằm trọn trong
    // "cử chỉ người dùng" (trình duyệt chặn tự phát nếu phải chờ API nạp xong).
    if (typeof window !== 'undefined') void loadYouTubeAPI();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const l = phanLoaiTruyVan(value).loai;
    // Link dán vào ⇒ hỏi ngay, không đợi gõ thêm.
    if (l === 'video' || l === 'playlist') { setYtQuery(value.trim()); return; }
    debounceRef.current = setTimeout(() => setYtQuery(value), 450);
  }, []);

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  /** Bài trong thư viện ứng với link video đã dán (so theo mã video, kể cả bài đã rút R2). */
  const baiTrongThuVien = useMemo(() => {
    if (loai.loai !== 'video') return null;
    return localTracks.find((t) => maVideoCuaBai(t) === loai.videoId) ?? null;
  }, [loai, localTracks]);

  const results = useMemo((): KetQua[] => {
    const tuThuVien = (t: Track): KetQua => ({
      loai: 'thu-vien',
      key: `local-${t.id}`,
      title: t.title,
      artist: t.artist,
      thumbnail: t.coverImage || '',
      duration: t.duration || giayRaChu(t.durationSeconds),
      durationSeconds: t.durationSeconds,
      track: t,
      videoId: maVideoCuaBai(t) ?? undefined,
    });
    const tuYouTube = (r: YouTubeSearchResult): KetQua => ({
      loai: 'youtube',
      key: `yt-${r.videoId}`,
      title: r.title,
      artist: r.artist,
      thumbnail: r.thumbnail,
      duration: r.durationSeconds ? giayRaChu(r.durationSeconds) : '',
      durationSeconds: r.durationSeconds,
      videoId: r.videoId,
    });

    if (loai.loai === 'link-khac') return [];
    const yt = (ytQuery.trim() === query.trim() ? ytResults?.data ?? [] : []).map(tuYouTube);

    if (laLink) {
      // Bài nào của danh sách/link đã có trong thư viện thì hiện bản thư viện (đã R2 ⇒ nghe nền được).
      const theoMa = new Map<string, Track>();
      for (const t of localTracks) { const m = maVideoCuaBai(t); if (m) theoMa.set(m, t); }
      const ds = yt.map((r) => (r.videoId && theoMa.has(r.videoId) ? tuThuVien(theoMa.get(r.videoId)!) : r));
      if (loai.loai === 'video' && baiTrongThuVien && !ds.some((r) => r.track?.id === baiTrongThuVien.id)) {
        return [tuThuVien(baiTrongThuVien), ...ds];
      }
      return ds;
    }

    const q = boDau(query.trim());
    const thuVien = q
      ? localTracks.filter((t) => boDau(t.title).includes(q) || boDau(t.artist).includes(q)).slice(0, 6)
      : [];
    const maDaCo = new Set(thuVien.map((t) => maVideoCuaBai(t)).filter(Boolean));
    return [...thuVien.map(tuThuVien), ...yt.filter((r) => !maDaCo.has(r.videoId ?? ''))];
  }, [loai, laLink, localTracks, query, ytQuery, ytResults, baiTrongThuVien]);

  const totalResults = results.length;
  const dangTim = ytLoading && ytQuery.trim().length >= 2 && loai.loai !== 'link-khac';

  /** Phát một bài YouTube chưa có trong thư viện: phát NGAY trong cú bấm, ghi vào thư viện sau. */
  const phatYouTube = useCallback((r: KetQua, conLai: KetQua[] = []) => {
    const thanhTrack = (x: KetQua): Track => ({
      id: `yt-${x.videoId}`,
      title: x.title,
      artist: x.artist,
      coverImage: x.thumbnail,
      audioUrl: `https://www.youtube.com/watch?v=${x.videoId}`,
      duration: x.duration || '',
      durationSeconds: x.durationSeconds || undefined,
    });
    const baiChinh = r.track ?? thanhTrack(r);
    const them = conLai.map((x) => x.track ?? thanhTrack(x));

    // ── PHÁT TRƯỚC (trong cửa sổ cử chỉ của cú bấm) ──
    // KHÔNG chờ mạng trước khi phát: trình phát YouTube chỉ tự phát trong cửa sổ cử chỉ; chờ
    // POST /tracks/remote xong mới phát là bài YouTube đầu tiên câm (lỗi cũ, xem lịch sử tệp).
    const cu = useMusicStore.getState().tracks;
    const moi = [baiChinh, ...them].filter((t) => !cu.some((c) => c.id === t.id));
    if (moi.length) useMusicStore.setState({ tracks: [...cu, ...moi] });
    const fresh = useMusicStore.getState().tracks;
    const idx = fresh.findIndex((t) => t.id === baiChinh.id);
    useMusicStore.getState().playTrackAtIndex(idx >= 0 ? idx : fresh.length - 1);
    // "Phát tất cả" của danh sách: các bài sau vào hàng đợi, đúng thứ tự.
    if (them.length) {
      useMusicStore.setState((s) => ({
        manualQueue: [...s.manualQueue.filter((t) => !them.some((x) => x.id === t.id)), ...them],
      }));
    }

    // ── GHI VÀO THƯ VIỆN (nền) ── chỉ người đã đăng nhập (máy chủ đòi authenticate).
    if (!isAuthenticated) return;
    const canGhi = [r, ...conLai].filter((x) => x.loai === 'youtube' && x.videoId);
    void (async () => {
      let coBaiMoi = false;
      for (const x of canGhi) {
        try {
          const res = await fetch('/api/v1/music/tracks/remote', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: x.title,
              artist: x.artist,
              audioUrl: `https://www.youtube.com/watch?v=${x.videoId}`,
              coverImage: x.thumbnail,
              durationSeconds: x.durationSeconds,
              source: 'youtube',
              videoId: x.videoId,
            }),
          });
          if (res.ok) coBaiMoi = true;
        } catch { /* mạng/máy chủ trục trặc — bài vẫn đang phát từ store */ }
      }
      if (coBaiMoi) queryClient.invalidateQueries({ queryKey: musicKeys.tracks() });
    })();
  }, [isAuthenticated, queryClient]);

  const phat = useCallback((r: KetQua, conLai: KetQua[] = []) => {
    if (r.loai === 'thu-vien' && r.track && conLai.length === 0) {
      useMusicStore.getState().playTrack(r.track);
    } else {
      phatYouTube(r, conLai);
    }
  }, [phatYouTube]);

  const dong = useCallback(() => {
    setOpen(false);
    setFocusedIdx(-1);
  }, []);

  const chon = useCallback((r: KetQua) => {
    phat(r);
    dong();
    setQuery('');
    setYtQuery('');
  }, [phat, dong]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { dong(); inputRef.current?.blur(); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIdx((i) => Math.min(i + 1, totalResults - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      const r = results[focusedIdx >= 0 ? focusedIdx : 0];
      if (r) { e.preventDefault(); chon(r); }
    }
  }, [open, totalResults, results, focusedIdx, chon, dong]);

  // Bấm ra ngoài ⇒ đóng.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const tieuDe = loai.loai === 'video'
    ? 'Video trong link bạn dán'
    : loai.loai === 'playlist'
      ? `Danh sách phát YouTube${totalResults ? ` · ${totalResults} bài` : ''}`
      : 'Kết quả';

  /** Kết quả → Track (bài tạm `yt-<id>` nếu chưa có trong thư viện). */
  const thanhTrackTam = (r: KetQua): Track => r.track ?? {
    id: `yt-${r.videoId}`, title: r.title, artist: r.artist, coverImage: r.thumbnail,
    audioUrl: `https://www.youtube.com/watch?v=${r.videoId}`, duration: r.duration || '', durationSeconds: r.durationSeconds,
  };
  const soCanLuu = loai.loai === 'playlist' ? results.filter((r) => !(r.track && daLuuR2(r.track))).length : 0;
  const dangChayLoat = !!loat?.dangChay;
  /** Trạng thái của dòng trong lượt "Lưu tất cả" đang chạy (theo id bài hoặc `yt-<id>`). */
  const ttLoat = (r: KetQua) => {
    if (!dangChayLoat) return undefined;
    const khoa = r.track ? String(r.track.id) : `yt-${r.videoId}`;
    const khoaYt = `yt-${r.videoId}`;
    return loat!.muc.find((m) => m.khoa === khoa || m.khoa === khoaYt)?.trangThai;
  };

  const nutLuu = (r: KetQua) => {
    if (!laAdmin) return null;
    const daR2 = r.track ? daLuuR2(r.track) : false;
    const tt = ttLoat(r);
    if (!daR2 && (tt === 'cho' || tt === 'loi')) {
      return <span className="nhac-chip" data-tt={tt}>{tt === 'cho' ? 'Đang chờ' : 'Lỗi'}</span>;
    }
    if (daR2) {
      return (
        <span className="nhac-chip nhac-chip-r2" title="Bài đã có bản trên R2 — nghe nền / khoá màn hình được">
          <CheckCircle2 className="h-3 w-3" aria-hidden /> R2
        </span>
      );
    }
    const khoa = r.track ? String(r.track.id) : `yt-${r.videoId}`;
    const dangLuu = viec?.khoa === khoa;
    return (
      <button
        type="button"
        className="nhac-nut-nho nhac-nut-r2"
        disabled={!!viec}
        onClick={(e) => {
          e.stopPropagation();
          void luuVeR2(thanhTrackTam(r));
        }}
        title="Tải âm thanh về máy chủ (R2) — nghe nền, khoá màn hình, không phụ thuộc YouTube"
      >
        {dangLuu ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> : <CloudUpload className="h-3 w-3" aria-hidden />}
        <span>{dangLuu ? 'Đang lưu…' : 'Lưu về R2'}</span>
      </button>
    );
  };

  /** Thẻ lớn cho link video: rõ ràng là ĐÚNG bài trong link, phát thử ngay. */
  const theLink = (r: KetQua) => (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <button type="button" onClick={() => chon(r)} className="group relative shrink-0 self-start" aria-label={`Phát ${r.title}`}>
        <AnhBia src={r.thumbnail} ten={r.title} to={88} yt={r.loai === 'youtube'} />
        <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/35 opacity-90 transition-opacity group-hover:opacity-100">
          <Play className="h-7 w-7 text-white" fill="white" aria-hidden />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p className="nhac-ten-2-dong text-sm font-semibold" style={{ color: C.text }} title={r.title}>{r.title}</p>
        <p className="mt-0.5 truncate text-xs" style={{ color: C.textMuted }} title={r.artist}>
          {r.artist}{r.duration ? ` · ${r.duration}` : ''}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {r.loai === 'thu-vien'
            ? <span className="nhac-chip nhac-chip-co"><CheckCircle2 className="h-3 w-3" aria-hidden /> Đã có trong thư viện</span>
            : <span className="nhac-chip nhac-chip-yt"><Youtube className="h-3 w-3" aria-hidden /> Từ YouTube</span>}
          <button type="button" className="nhac-nut-nho nhac-nut-chinh" onClick={() => chon(r)}>
            <Play className="h-3 w-3" fill="currentColor" aria-hidden /> Phát
          </button>
          {nutLuu(r)}
        </div>
      </div>
    </div>
  );

  const dongKetQua = (ds: Array<readonly [KetQua, number]>) => (
    <>
      {ds.map(([r, idx]) => {
                const chonDong = focusedIdx === idx;
                return (
                  <div
                    key={r.key}
                    role="option"
                    aria-selected={chonDong}
                    className="group flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors"
                    style={{
                      background: chonDong ? `${C.primary}14` : 'transparent',
                      borderLeft: chonDong ? `2px solid ${C.primary}` : '2px solid transparent',
                    }}
                    onClick={() => chon(r)}
                    onMouseEnter={() => setFocusedIdx(idx)}
                  >
                    <AnhBia src={r.thumbnail} ten={r.title} yt={r.loai === 'youtube'} />
                    <div className="min-w-0 flex-1">
                      <p className="nhac-ten-2-dong text-[13px] font-semibold leading-snug" style={{ color: C.text }} title={r.title}>{r.title}</p>
                      <p className="truncate text-[11px]" style={{ color: C.textMuted }} title={r.artist}>
                        {r.loai === 'thu-vien' ? 'Thư viện · ' : ''}{r.artist}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {nutLuu(r)}
                      {r.loai === 'youtube' && <a className="nhac-nut-nho" href={`https://www.youtube.com/watch?v=${r.videoId}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Mở YouTube</a>}
                      {r.duration && (
                        <span className="w-10 text-right text-[11px] tabular-nums" style={{ color: C.textMuted }}>{r.duration}</span>
                      )}
                    </div>
                  </div>
                );
              })}
    </>
  );
  const danhSo = results.map((r, i) => [r, i] as const).filter(([, i]) => loai.loai !== 'video' || i > 0);
  const tuKho = danhSo.filter(([r]) => r.loai === 'thu-vien');
  const tuYT = danhSo.filter(([r]) => r.loai === 'youtube');
  const TenNhom = ({ children, ghi }: { children: React.ReactNode; ghi?: string }) => (
    <p className="px-4 pb-1 pt-3 text-xs font-semibold" style={{ color: C.text }}>{children}{ghi && <span className="ml-1.5 font-normal" style={{ color: C.textMuted }}>{ghi}</span>}</p>
  );

  const hienKhung = open && query.trim().length >= 1;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <div className="pointer-events-none absolute left-3.5 flex items-center">
          {dangTim
            ? <Loader2 className="h-4 w-4 animate-spin" style={{ color: C.primary }} aria-hidden />
            : laLink
              ? <Link2 className="h-4 w-4" style={{ color: C.secondary }} aria-hidden />
              : <Search className="h-4 w-4" style={{ color: C.textMuted }} aria-hidden />}
        </div>
        <input
          ref={inputRef}
          id="o-tim-nhac"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            handleQueryChange(e.target.value);
            setOpen(true);
            setFocusedIdx(-1);
          }}
          onFocus={() => {
            if (typeof window !== 'undefined') void loadYouTubeAPI();
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Tên bài, ca sĩ hoặc link YouTube…"
          aria-label="Tìm bài hát hoặc dán link YouTube"
          aria-expanded={hienKhung}
          aria-controls="ket-qua-tim-nhac"
          className="w-full rounded-xl py-2.5 pl-10 pr-9 text-sm outline-none transition-all sm:pr-16"
          style={{
            background: 'var(--nhac-phu)',
            border: `1px solid ${open ? C.primary : 'rgba(139,92,246,0.22)'}`,
            color: C.text,
            boxShadow: open ? '0 0 20px rgba(139,92,246,0.15)' : 'none',
          }}
        />
        {query ? (
          <button
            type="button"
            onClick={() => { setQuery(''); setYtQuery(''); inputRef.current?.focus(); }}
            className="absolute right-3 rounded p-1 transition-colors nhac-hover-phu"
            style={{ color: C.textMuted }}
            aria-label="Xoá ô tìm"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-3 hidden rounded border px-1.5 text-[10px] sm:inline" style={{ borderColor: 'var(--nhac-vien-nhe)', color: C.textMuted }}>/</kbd>
        )}
      </div>

      <AnimatePresence>
        {hienKhung && (
          <motion.div
            id="ket-qua-tim-nhac"
            data-tren-youtube
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl md:left-auto md:w-[min(560px,92vw)]"
            style={{
              background: 'var(--nhac-the-dac)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(139,92,246,0.25)',
              boxShadow: '0 20px 60px var(--nhac-bong-mau)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5" style={{ borderBottom: '1px solid rgba(139,92,246,0.12)' }}>
              <span className="flex min-w-0 items-center gap-1.5 truncate text-[11px] font-bold uppercase tracking-wider" style={{ color: C.primary }}>
                {loai.loai === 'playlist' ? <ListMusic className="h-3.5 w-3.5" aria-hidden /> : laLink ? <Link2 className="h-3.5 w-3.5" aria-hidden /> : null}
                {tieuDe}
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                {laAdmin && loai.loai === 'playlist' && results.length > 0 && (
                  soCanLuu === 0 ? (
                    <span className="nhac-chip nhac-chip-r2" title="Mọi bài trong danh sách đã có bản trên R2">
                      <CheckCircle2 className="h-3 w-3" aria-hidden /> Cả danh sách đã ở R2
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="nhac-nut-nho nhac-nut-r2"
                      disabled={!!viec || dangChayLoat}
                      onClick={() => void luuTatCaVeR2(results.map(thanhTrackTam))}
                      title={`Lưu lần lượt ${soCanLuu} bài chưa có trên R2 — bài đã có thì bỏ qua, bài lỗi không làm dừng cả lượt. Tiến độ hiện ở thanh phía trên.`}
                    >
                      {dangChayLoat ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> : <CloudUpload className="h-3 w-3" aria-hidden />}
                      <span>{dangChayLoat ? 'Đang lưu…' : `Lưu tất cả về R2 (${soCanLuu})`}</span>
                    </button>
                  )
                )}
                {loai.loai === 'playlist' && results.length > 1 && (
                  <button
                    type="button"
                    className="nhac-nut-nho nhac-nut-chinh"
                    onClick={() => { phat(results[0], results.slice(1)); dong(); setQuery(''); setYtQuery(''); }}
                  >
                    <Play className="h-3 w-3" fill="currentColor" aria-hidden /> Phát tất cả
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[min(70vh,440px)] overflow-y-auto py-1" role="listbox" aria-label="Kết quả tìm">
              {loai.loai === 'link-khac' && (
                <p className="px-4 py-6 text-center text-xs leading-relaxed" style={{ color: C.textMuted }}>
                  Chỉ nhận link <b>video</b> hoặc <b>danh sách phát</b> YouTube
                  <br />(youtube.com/watch, youtu.be, shorts, music.youtube.com, youtube.com/playlist).
                </p>
              )}

              {dangTim && totalResults === 0 && laLink && (
                <div className="space-y-2 px-4 py-3" aria-label="Đang tìm">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="h-10 w-10 animate-pulse rounded-lg nhac-xuong" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 w-2/3 animate-pulse rounded nhac-xuong" />
                        <div className="h-2.5 w-1/3 animate-pulse rounded nhac-bg-phu" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!dangTim && !moLoading && totalResults === 0 && !dsMo.length && loai.loai !== 'link-khac' && (
                <p className="px-4 py-8 text-center text-xs" style={{ color: C.textMuted }}>
                  {ytError
                    ? 'Không tìm được trên YouTube lúc này, thử lại sau ít phút.'
                    : laLink
                      ? 'Không mở được link này — có thể video riêng tư, bị chặn theo vùng hoặc đã bị xoá.'
                      : query.trim().length < 2 ? 'Gõ thêm chữ để tìm…' : `Không có bài nào khớp “${query.trim()}”.`}
                </p>
              )}

              {loai.loai === 'video' && results.length > 0 && theLink(results[0])}

              {laLink ? dongKetQua(danhSo) : (
                <>
                  {tuKho.length > 0 && <><TenNhom>Trong thư viện</TenNhom>{dongKetQua(tuKho)}</>}
                  {timMo && (
                    <>
                      <TenNhom ghi="khoá màn hình vẫn nghe">Tải được</TenNhom>
                      <div className="px-2">
                        {moLoading ? <p className="px-2 py-2 text-xs" style={{ color: C.textMuted }}>Đang tìm trong kho nhạc mở…</p>
                          : moError ? <p className="px-2 py-2 text-xs" style={{ color: C.textMuted }}>Kho nhạc mở chưa trả lời, thử lại sau.</p>
                          : dsMo.length ? dsMo.slice(0, hetMo ? 40 : 5).map((b, k) => <DongNhacMo key={b.ma} bai={b} onPhat={() => phatDanhSach(dsMo.map(tuBaiMo), k)} />)
                          : <p className="px-2 py-2 text-xs" style={{ color: C.textMuted }}>Không có bài giấy phép mở nào khớp. Kho này gắn tên tiếng Anh, thử gõ “piano”, “rain”.</p>}
                        {!hetMo && dsMo.length > 5 && <button type="button" className="px-2 py-2 text-xs font-semibold underline" style={{ color: C.textMuted }} onClick={() => setHetMo(true)}>Xem thêm {dsMo.length - 5} bài</button>}
                      </div>
                    </>
                  )}
                  {(tuYT.length > 0 || dangTim) && <><TenNhom ghi="điện thoại khoá màn hình thì dừng">Trên YouTube</TenNhom>{dongKetQua(tuYT)}</>}
                </>
              )}
            </div>

            {totalResults > 0 && (
              <div className="hidden items-center gap-3 px-4 py-2 text-[10px] sm:flex" style={{ borderTop: '1px solid rgba(139,92,246,0.1)', color: C.textMuted }}>
                <span>↑↓ chọn</span>
                <span>↵ phát</span>
                <span>Esc đóng</span>
                {!laLink && <span className="ml-auto">Mẹo: dán link YouTube để mở đúng bài</span>}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
