'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import type { Track } from '@/types';
import { toast } from 'sonner';
import { useMusicStore } from '@/store/musicStore';
import { useCaiDatNghe } from '@/store/caiDatNghe';
import { heSoDeuAm, mucNoiBai } from '@/lib/nhac/deuAm';
import { coBanMay, laBaiMay, linkTepMay } from '@/lib/nhac/khoMay';
import { setAudioAnalyser } from '@/hooks/useAudioAnalyser';
import { loadYouTubeAPI, isYouTubeUrl } from '@/lib/youtube-player';
import { getMediaUrl } from '@/lib/utils';
import { boVe, giayPhaiCho, giuVeTuoi, laLinkPhat, linkCoVe, veConHan, xinVe, veBiTuChoi } from '@/lib/veNhac';

// Declare the YouTube IFrame API global
declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        opts: Record<string, unknown>,
      ) => YouTubePlayerInstance;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number; BUFFERING: number };
    };
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YouTubePlayerInstance {
  loadVideoById: (videoId: string | { videoId: string; startSeconds?: number }, startSeconds?: number) => void;
  cueVideoById?: (videoId: string | { videoId: string; startSeconds?: number }, startSeconds?: number) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
  addEventListener: (event: string, listener: (e: unknown) => void) => void;
  getVolume: () => number;
  // Phase 1: playback speed. YouTube IFrame API supports 0.25–2.
  setPlaybackRate?: (rate: number) => void;
}

let ytPlayerInstance: YouTubePlayerInstance | null = null;
let ytContainerMounted = false;
// One hidden player for the whole session: a new iframe starts without any
// gesture context on phones, so it is created ONCE — by the first press of
// play, already holding the chosen video — and every later track goes
// through loadVideoById() on that same iframe.
// `ytSanSang` = onReady đã bắn; trước đó các hàm (seekTo, mute…) chưa tồn tại trên player.
let ytSanSang = false;
// Video cần phát MỚI NHẤT: đổi bài trong lúc API/player còn đang nạp thì onReady đọc ở đây.
let ytYeuCau: { videoId: string; startSeconds: number } | null = null;

// Export for use by other components
export function getYouTubePlayer(): YouTubePlayerInstance | null {
  return ytPlayerInstance;
}

function mountYouTubeContainer() {
  if (typeof window === 'undefined' || ytContainerMounted) return;
  if (!document.getElementById('youtube-player-container')) {
    const container = document.createElement('div');
    container.id = 'youtube-player-container';
    // Chỗ đứng do KhungYouTube.tsx dời (ô đĩa than của trang nhạc, hoặc thẻ nhỏ ở góc). Luôn nằm TRONG màn hình: iOS
    // Safari dừng media trong iframe bị đẩy ra ngoài, và YouTube đòi trình phát nhìn thấy được, tối thiểu 200 × 200.
    // Lúc mới tạo thì giấu: API nạp xong muộn, người nghe có thể đã sang bài khác và KhungYouTube không còn chạy để giấu hộ.
    container.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;overflow:hidden;z-index:1;';
    container.innerHTML = '<div id="youtube-player"></div>';
    document.body.appendChild(container);
  }
  ytContainerMounted = true;
}

/**
 * Nudge a YouTube player that *should* be playing but silently isn't —
 * mobile browsers sometimes swallow the first `playVideo()` after a
 * load when it lands outside the user-gesture window. Polls briefly,
 * then forces the pause→play cycle the user otherwise does by hand.
 */
function ensureYouTubePlaying(player: YouTubePlayerInstance) {
  let attempts = 0;
  const probe = setInterval(() => {
    attempts++;
    try {
      const state = player.getPlayerState?.();
      if (state === window.YT?.PlayerState?.PLAYING) {
        clearInterval(probe);
        return;
      }
    } catch {
      clearInterval(probe);
      return;
    }
    if (attempts >= 3) {
      clearInterval(probe);
      try {
        player.pauseVideo();
        setTimeout(() => {
          try { player.playVideo(); } catch { /* ignore */ }
        }, 100);
      } catch {
        /* ignore */
      }
    }
  }, 500);
}

/**
 * iOS/Android có thể nuốt lần phát đầu: API nạp xong thì cử chỉ bấm đã hết hiệu lực (cũng xảy ra khi "nghe cùng nhau"
 * phát bài do người khác chọn). Khi đó cú chạm KẾ TIẾP ở bất kỳ đâu gọi thẳng playVideo() trong chính cử chỉ ấy.
 * Tự gỡ ngay khi player báo PLAYING.
 */
let ytGoMoKhoa: (() => void) | null = null;
function choChamDeMoKhoa() {
  if (ytGoMoKhoa || typeof document === 'undefined') return;
  const moKhoa = () => {
    if (!ytSanSang || !useMusicStore.getState().isPlaying) return;
    try {
      if (ytPlayerInstance?.getPlayerState?.() !== window.YT?.PlayerState?.PLAYING) ytPlayerInstance?.playVideo();
    } catch { /* player vừa bị huỷ */ }
  };
  document.addEventListener('click', moKhoa, true);
  document.addEventListener('touchend', moKhoa, true);
  ytGoMoKhoa = () => {
    document.removeEventListener('click', moKhoa, true);
    document.removeEventListener('touchend', moKhoa, true);
    ytGoMoKhoa = null;
  };
}

function unmountYouTubeContainer() {
  if (typeof window === 'undefined') return;
  const container = document.getElementById('youtube-player-container');
  if (container) container.remove();
  ytContainerMounted = false;
  ytPlayerInstance = null;
  ytSanSang = false;
  ytYeuCau = null;
  ytGoMoKhoa?.();
}

let ytVolume = 70;
let ytMuted = false;

// Module-level callback refs: handleYouTubeTrack swaps them per track without
// recreating the iframe (recreating resets the gesture context on mobile and
// causes the "ấn play nhiều lần" problem).
let ytOnStateChange: ((state: number) => void) | null = null;
let ytOnEnded: (() => void) | null = null;
let ytOnError: ((err: unknown) => void) | null = null;

function createYouTubePlayer(
  videoId: string,
  startSeconds: number,
  onReady: () => void,
  onStateChange: (state: number) => void,
  onEnded: () => void,
  onError: (err: unknown) => void,
): YouTubePlayerInstance {
  ytOnStateChange = onStateChange;
  ytOnEnded = onEnded;
  ytOnError = onError;

  mountYouTubeContainer();

  const player = new window.YT.Player('youtube-player', {
    height: '100%',
    width: '100%',
    videoId,
    playerVars: {
      autoplay: 0,
      start: startSeconds,
      controls: 1,
      disablekb: 0,
      enablejsapi: 1,
      fs: 1,
      iv_load_policy: 3,
      origin: window.location.origin,
      playsinline: 1,
      rel: 0,
      cc_load_policy: 0,
    },
    events: {
      onReady: (e: unknown) => {
        const evt = e as { target: YouTubePlayerInstance };
        ytPlayerInstance = evt.target;
        ytSanSang = true;
        ytVolume = evt.target.getVolume();
        onReady();
      },
      // Delegate to the module-level refs (set above + swapped per track
      // by handleYouTubeTrack) instead of the captured closures, so this
      // is the ONE and only onStateChange/onError listener for the life
      // of the player — no per-track accumulation.
      onStateChange: (e: unknown) => {
        const evt = e as { data: number };
        if (evt.data === window.YT?.PlayerState?.PLAYING) ytGoMoKhoa?.();
        ytOnStateChange?.(evt.data);
      },
      onError: (e: unknown) => {
        ytOnError?.(e);
      },
    },
  });

  return player;
}

/** Hết bài (không phải bấm "bài sau"): hẹn tắt → dừng · lặp một bài → phát lại · còn lại → bài kế. Trả true nếu phải tua về đầu bài đang nạp. */
function hetBai(): boolean {
  const s = useMusicStore.getState();
  const cd = useCaiDatNghe.getState();
  if (cd.henTat === 'het-bai') { cd.dat({ henTat: null }); s.pause(); return false; }
  if (s.repeatMode === 'one') { s.setCurrentTime(0); return true; }
  const cu = s.currentTrack?.id;
  s.next();
  const n = useMusicStore.getState();
  return n.isPlaying && n.currentTrack?.id === cu;
}
function hetBaiYouTube() {
  if (hetBai()) { try { ytPlayerInstance?.seekTo(0, true); ytPlayerInstance?.playVideo(); } catch { /* player vừa bị huỷ */ } }
}

/** YouTube từ chối phát: 101/150 = chủ video không cho nhúng, 100 = đã xoá/riêng tư ⇒ mời mở ở YouTube rồi tự sang bài kế. */
function loiYouTube(e: unknown) {
  const ma = (e as { data?: number } | null)?.data;
  const bai = useMusicStore.getState().currentTrack;
  if (!bai) return;
  const link = bai.audioUrl;
  toast.error(ma === 101 || ma === 150 ? `“${bai.title}” không cho phát ngoài YouTube. Sang bài kế sau 5 giây.` : `YouTube không phát được “${bai.title}”. Sang bài kế sau 5 giây.`, {
    duration: 8000,
    action: { label: 'Mở trên YouTube', onClick: () => window.open(link, '_blank', 'noopener') },
  });
  setTimeout(() => {
    const s = useMusicStore.getState();
    if (s.currentTrack?.id === bai.id && s.isPlaying && s.tracks.length > 1) s.next();
  }, 5000);
}

const laCamUng = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)')?.matches;
/** Link cố định của bài; '' = chưa có đường phát (bài chưa có mã YouTube, tệp trong máy chưa nạp). */
const linkCua = (t: Track) => (laBaiMay(t.id) ? '' : t.cachNghe === 'can-tim' && !t.audioUrl ? '' : getMediaUrl(t.localPath, t.audioUrl, t.id));
const laTep = (t: Track | null): t is Track => !!t && !laBaiMay(t.id) && !coBanMay(t.id) && !!linkCua(t) && !isYouTubeUrl(linkCua(t)).isYT;

/** Một "đĩa": thẻ <audio> và núm âm lượng riêng của nó trong Web Audio (nếu có). */
interface Dia { el: HTMLAudioElement; gain: GainNode | null; baiId: string | null; muc: number; heSo: number }

/**
 * MusicAudioController — bộ phát duy nhất của cả web, mount ở layout gốc nên đổi trang nhạc không tắt.
 *
 * HAI ĐĨA cho nhạc dạng tệp: một đĩa đang phát, đĩa kia nạp sẵn bài kế từ 25 giây cuối ⇒ chuyển bài không khựng, và nối mờ
 * dần được. Máy cảm ứng chỉ dùng MỘT đĩa: iPhone chỉ cho phát tiếp ở nền trên đúng thẻ đã được chạm.
 * YouTube: một iframe cho cả phiên (phần trên tệp này), chỗ đứng do KhungYouTube.tsx dời.
 */
export default function MusicAudioController() {
  const diaRef = useRef<Dia[]>([]);
  const chinhRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const isPlayingRef = useRef(false);
  const phucHoiRef = useRef<(() => Promise<void>) | null>(null);
  const noiRef = useRef<number | null>(null);
  const ytPollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { currentTrack, isPlaying, currentTime, isSeeking, volume, isMuted, setCurrentTime, setDuration } = useMusicStore();
  const deuAm = useCaiDatNghe((s) => s.deuAm);
  const playbackRate = useMusicStore((s) => s.playbackRate);
  /** Tăng để chạy lại đoạn "Đổi bài" cho đúng bài đang chọn. */
  const [lan, setLan] = useState(0);

  /** Đặt âm lượng thật của một đĩa = âm lượng người dùng × đều âm × mức đang nối bài. */
  const datAm = useCallback((d: Dia) => {
    const s = useMusicStore.getState();
    const he = useCaiDatNghe.getState().deuAm ? d.heSo : 1;
    const v = Math.max(0, Math.min(1, s.volume));
    // iOS không cho đổi `volume` (phím máy lo) nhưng cho đổi `muted`.
    d.el.muted = s.isMuted;
    if (d.gain) { d.el.volume = v; d.gain.gain.value = he * d.muc; }
    else d.el.volume = Math.max(0, Math.min(1, v * Math.min(1, he) * d.muc));
  }, []);

  // ── Nút ở màn hình khoá / tai nghe ────────────────────────────────
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const dat = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => { try { ms.setActionHandler(a, h); } catch { /* máy không hỗ trợ */ } };
    const st = () => useMusicStore.getState();
    dat('play', () => st().play());
    dat('pause', () => st().pause());
    dat('nexttrack', () => st().next());
    dat('previoustrack', () => st().previous());
    dat('seekto', (d) => { if (d.seekTime != null && Number.isFinite(d.seekTime)) st().setCurrentTime(d.seekTime); });
    // KHÔNG đăng ký seekbackward/seekforward: có chúng thì iOS thay nút bài trước/sau bằng nút ±10 giây.
    return () => { (['play', 'pause', 'nexttrack', 'previoustrack', 'seekto'] as MediaSessionAction[]).forEach((a) => dat(a, null)); };
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = currentTrack
        ? new MediaMetadata({ title: currentTrack.title || 'CuongThai', artist: currentTrack.artist || '', artwork: currentTrack.coverImage ? [{ src: currentTrack.coverImage, sizes: '512x512', type: 'image/jpeg' }] : [] })
        : null;
    } catch { /* bỏ qua */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id, currentTrack?.title, currentTrack?.artist, currentTrack?.coverImage]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try { navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'; } catch { /* bỏ qua */ }
  }, [isPlaying]);

  /**
   * Web Audio cho máy tính: cột sóng + nâng được bài nhỏ. KHÔNG dùng trên máy cảm ứng: trình duyệt điện thoại treo
   * AudioContext khi khoá màn hình, bài vẫn chạy mà câm.
   */
  const ensureAnalyser = useCallback(() => {
    if (audioContextRef.current || !diaRef.current.length || laCamUng()) return;
    try {
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      for (const d of diaRef.current) {
        const g = ctx.createGain();
        ctx.createMediaElementSource(d.el).connect(g);
        g.connect(analyser);
        d.gain = g;
        datAm(d);
      }
      analyser.connect(ctx.destination);
      setAudioAnalyser(analyser);
    } catch { /* không có Web Audio ⇒ phát thường */ }
  }, [datAm]);

  // Stop YouTube polling
  const stopYouTubePolling = useCallback(() => {
    if (ytPollingRef.current) {
      clearInterval(ytPollingRef.current);
      ytPollingRef.current = null;
    }
  }, []);

  // Start YouTube time polling (syncs store state)
  const startYouTubePolling = useCallback((player: YouTubePlayerInstance) => {
    stopYouTubePolling();
    let dungTu = 0;
    ytPollingRef.current = setInterval(() => {
      if (!ytYeuCau) return; // đã sang bài phát bằng tệp: đừng đè giây và độ dài của nó
      try {
        const state = player.getPlayerState?.() ?? -1;
        // Đứng hình quá 8 giây (mạng yếu) ⇒ tự nạp lại đúng chỗ.
        if (state === window.YT?.PlayerState?.BUFFERING && useMusicStore.getState().isPlaying) {
          dungTu ||= Date.now();
          if (Date.now() - dungTu > 8000 && ytYeuCau) {
            dungTu = Date.now();
            player.loadVideoById({ videoId: ytYeuCau.videoId, startSeconds: player.getCurrentTime?.() ?? 0 });
          }
        } else dungTu = 0;
        if (state === window.YT?.PlayerState?.PLAYING || state === window.YT?.PlayerState?.BUFFERING) {
          const t = player.getCurrentTime?.() ?? 0;
          setCurrentTime(t);
        }
        // Also update duration in case it wasn't available when the track loaded.
        const d = player.getDuration?.() ?? 0;
        if (d > 0) setDuration(d);
      } catch {
        // Player may be destroyed
      }
      // 500ms (was 250ms): halves the store-update / re-render rate during
      // YouTube playback — lighter on mobile, still smooth enough for the
      // 1s-resolution progress bar.
    }, 500);
  }, [stopYouTubePolling, setCurrentTime, setDuration]);

  // Teardown only — the container is mounted by createYouTubePlayer, on the first press of play.
  useEffect(() => {
    return () => {
      stopYouTubePolling();
      if (ytPlayerInstance) {
        try { ytPlayerInstance.destroy(); } catch { /* ignore */ }
        ytPlayerInstance = null;
      }
      unmountYouTubeContainer();
    };
  }, [stopYouTubePolling]);

  // ── YouTube playback handler ──────────────────────────────────────
  const handleYouTubeTrack = useCallback(
    (videoId: string, shouldPlay: boolean, startSeconds = 0) => {
      ytYeuCau = { videoId, startSeconds };

      if (!window.YT?.Player) {
        // Lần bấm phát đầu tiên: nạp API rồi tạo player với đúng video đã chọn. Trong lúc chờ mà người dùng
        // chuyển bài (hoặc sang nhạc thường ⇒ ytYeuCau = null) thì bỏ lượt này.
        loadYouTubeAPI().then(() => {
          if (ytYeuCau?.videoId === videoId) handleYouTubeTrack(videoId, shouldPlay, startSeconds);
        });
        return;
      }

      // Player đang được tạo: onReady tự nạp `ytYeuCau` mới nhất.
      if (ytPlayerInstance && !ytSanSang) return;

      // Reuse the existing player whenever possible. Destroy+recreate per
      // track (the old behaviour) resets the iframe's user-gesture
      // activation on iOS — every new YouTube track needed fresh taps to
      // make sound ("ấn play nhiều lần mới nghe được") and the teardown/
      // reload churn caused mid-track dropouts. loadVideoById keeps the
      // same activated iframe alive, switches instantly, and autoplays.
      if (ytPlayerInstance && typeof ytPlayerInstance.loadVideoById === 'function') {
        const player = ytPlayerInstance;
        try {
          stopYouTubePolling();
          const wantPlay = shouldPlay || useMusicStore.getState().isPlaying;

          // Swap the delegated track-end handler (the player already has
          // its ONE onStateChange listener from creation, which forwards
          // the raw state number here). ENDED → advance exactly once.
          // We do NOT call addEventListener — that accumulates handlers on
          // the YT IFrame API and was the root cause of the queue jumping
          // to the last song. next() is read fresh from the store so it
          // can never fire on a stale index.
          ytOnStateChange = (state: number) => {
            const { ENDED } = window.YT?.PlayerState ?? {};
            if (state === ENDED) {
              stopYouTubePolling();
              setTimeout(hetBaiYouTube, 0);
            }
          };
          ytOnError = loiYouTube;

          if (wantPlay) {
            player.loadVideoById({ videoId, startSeconds });
          } else if (typeof player.cueVideoById === 'function') {
            player.cueVideoById({ videoId, startSeconds });
          } else {
            player.loadVideoById({ videoId, startSeconds });
            player.pauseVideo();
          }
          // Set duration immediately (YouTube may have it cached).
          // Also poll via the interval in case it loads async.
          const d = player.getDuration?.() ?? 0;
          if (d > 0) setDuration(d);
          // Re-apply audio settings — a load keeps them, but be explicit.
          if (ytMuted) {
            player.mute();
          } else {
            const ytVol = Math.round(Math.max(0, Math.min(1, useMusicStore.getState().volume)) * 100);
            player.setVolume(ytVol);
            ytVolume = ytVol;
          }
          const savedRate = useMusicStore.getState().playbackRate;
          if (player.setPlaybackRate && Number.isFinite(savedRate)) {
            try { player.setPlaybackRate(Math.max(0.5, Math.min(2, savedRate))); } catch { /* ignore */ }
          }
          startYouTubePolling(player);
          if (wantPlay) {
            choChamDeMoKhoa();
            ensureYouTubePlaying(player);
          }
          return;
        } catch {
          // Player wedged — fall through to a clean recreate below.
          try { player.destroy(); } catch { /* ignore */ }
          ytPlayerInstance = null;
          ytSanSang = false;
        }
      }

      stopYouTubePolling();

      const yt = createYouTubePlayer(
        videoId,
        startSeconds,
        () => {
          // onReady
          const yeuCau = ytYeuCau;
          if (!yeuCau) return; // đã chuyển sang nhạc thường trong lúc player còn đang tạo
          if (yeuCau.videoId !== videoId) {
            handleYouTubeTrack(yeuCau.videoId, false, yeuCau.startSeconds);
            return;
          }
          if (ytMuted) {
            ytPlayerInstance?.mute();
          } else {
            // ytVolume is tracked on the 0-100 scale (matching YouTube
            // IFrame API). The store `volume` is 0-1, so convert before
            // calling setVolume. Without this, onReady always set
            // volume to whatever the last `volume` store value was,
            // which was the raw 0-1 number — YouTube then saw e.g. 0.7
            // and treated it as 0.7%.
            const ytVol = Math.round(Math.max(0, Math.min(1, useMusicStore.getState().volume)) * 100);
            ytPlayerInstance?.setVolume(ytVol);
            ytVolume = ytVol;
          }
          // Resume playback based on BOTH the explicit `shouldPlay`
          // argument AND the current store `isPlaying` flag.
          //
          // Why both: the load-track effect always passes
          // `shouldPlay=false` and relies on the play/pause toggle
          // effect to start the new video. But that effect only fires
          // when `isPlaying` *changes*. When the user picks a track
          // from search while another track is already playing,
          // `isPlaying` is already `true` so the toggle effect never
          // re-runs — the YouTube player stays paused, the UI keeps
          // showing the spinning disc (driven by `isPlaying`), and
          // the user has to click pause/play to force a re-render.
          // Checking `useMusicStore.getState().isPlaying` here covers
          // that case and makes the new track audible immediately.
          const wantPlay = shouldPlay || useMusicStore.getState().isPlaying;
          if (wantPlay) {
            const player = ytPlayerInstance!;
            player.playVideo();
            choChamDeMoKhoa();
            // Autoplay-block detection: some browsers reject playVideo()
            // from onReady when it lands outside the user-gesture window —
            // the disc spins but no audio. ensureYouTubePlaying probes for
            // ~1.5s and forces the pause→play cycle the user otherwise
            // does by hand.
            ensureYouTubePlaying(player);
          }
          const d = ytPlayerInstance?.getDuration?.() ?? 0;
          if (d > 0) setDuration(d);
          // Phase 1: apply the user's saved playback speed to a
          // freshly-created YouTube player so it doesn't always
          // start at 1.0 even if the user has 1.5× saved.
          const savedRate = useMusicStore.getState().playbackRate;
          if (ytPlayerInstance?.setPlaybackRate && Number.isFinite(savedRate)) {
            try {
              ytPlayerInstance.setPlaybackRate(Math.max(0.5, Math.min(2, savedRate)));
            } catch {
              /* ignore — player may not be fully ready */
            }
          }
          startYouTubePolling(ytPlayerInstance!);
        },
        (state) => {
          // onStateChange — handles track-end only here. We DON'T also
          // listen to onEnded because both fire for the same end event,
          // which caused next() to be called twice (skipping a track).
          const { ENDED } = window.YT?.PlayerState ?? {};
          if (state === ENDED) {
            stopYouTubePolling();
            // Defer so we don't fire `next` from inside the
            // YouTube IFrame callback (it can cause the new track to
            // race the player teardown). The store's `next()` already
            // handles all three repeat modes:
            //   - 'one' → reset currentTime to 0 (replay)
            //   - 'all' → wrap to index 0
            //   - 'none' → stop at end of playlist
            setTimeout(hetBaiYouTube, 0);
          }
        },
        () => {
          // onEnded — intentionally EMPTY. onStateChange with data=ENDED
          // already fires next() above. Having both handlers caused next()
          // to be called twice per track end (race between setTimeout and
          // synchronous call), skipping every other track in repeat-all mode.
        },
        loiYouTube,
      );
      ytPlayerInstance = yt;
    },
    // NOTE: setCurrentTime intentionally excluded to prevent effect re-running
    // during playback. The YouTube polling effect syncs currentTime separately.
    [setDuration, startYouTubePolling, stopYouTubePolling],
  );

  // ── Âm lượng, tắt tiếng, đều âm ───────────────────────────────────
  useEffect(() => {
    diaRef.current.forEach(datAm);
    ytMuted = isMuted; // onReady đọc cờ này
    if (!ytPlayerInstance || !ytSanSang) return;
    if (isMuted) { ytPlayerInstance.mute(); return; }
    ytPlayerInstance.unMute();
    // Thang của YouTube là 0–100, của store là 0–1.
    ytVolume = Math.round(Math.max(0, Math.min(1, volume)) * 100);
    ytPlayerInstance.setVolume(ytVolume);
  }, [volume, isMuted, deuAm, datAm]);

  // ── Tua ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!currentTrack || isSeeking) return;
    if (isYouTubeUrl(currentTrack.audioUrl).isYT) {
      if (!ytPlayerInstance || !ytSanSang) return;
      if (Math.abs((ytPlayerInstance.getCurrentTime?.() ?? 0) - currentTime) > 1) ytPlayerInstance.seekTo(currentTime, true);
      return;
    }
    const audio = audioRef.current;
    if (!audio || !audio.duration || !Number.isFinite(audio.duration) || diaRef.current[chinhRef.current]?.baiId !== currentTrack.id) return;
    if (Math.abs(audio.currentTime - currentTime) > 0.5) { try { audio.currentTime = currentTime; } catch { /* chưa sẵn sàng */ } }
  }, [currentTime, currentTrack, isSeeking]);

  // ── Dựng hai đĩa, một lần ─────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined' || diaRef.current.length) return;
    const go: Array<() => void> = [];

    const taoDia = (): Dia => {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      const d: Dia = { el: audio, gain: null, baiId: null, muc: 1, heSo: 1 };
      const laChinh = () => audioRef.current === audio;
      let daHet = false;
      // Đang nạp lại link (vé hết hạn / rớt mạng): bỏ qua timeupdate giây 0 của lần nạp mới, không thì mất chỗ đang nghe.
      let dangPhucHoi = false; let soLan = 0; let mocLan = 0;

      const xong = () => {
        if (daHet) return;
        daHet = true;
        if (hetBai()) { daHet = false; audio.currentTime = 0; setDuration(audio.duration || 0); void audio.play().catch(() => { /* bị chặn */ }); }
      };
      const nhip = () => {
        if (dangPhucHoi || !laChinh()) return;
        giuVeTuoi();
        const t = audio.currentTime; const dai = audio.duration;
        setCurrentTime(t);
        if (!dai || !Number.isFinite(dai)) return;
        const con = dai - t;
        if (con < 25 && !laCamUng()) napTruoc();
        // Nối mờ dần: sang bài sớm hơn đúng số giây đã chọn, chỉ khi bài kế đã nạp xong và cả hai đều đủ dài.
        const noi = useCaiDatNghe.getState().noiBai;
        const du = diaRef.current[1 - chinhRef.current];
        const sanSang = noi > 0 && dai > noi * 4 && du?.baiId && du.el.readyState >= 3 && useMusicStore.getState().repeatMode !== 'one' && useCaiDatNghe.getState().henTat !== 'het-bai';
        if (con <= (sanSang ? noi : 0.25)) xong();
        else if (con > (sanSang ? noi : 0) + 2) daHet = false;
      };
      const coSo = () => { if (laChinh()) setDuration(audio.duration); };
      const het = () => { if (laChinh()) xong(); };
      const loi = () => {
        if (!laChinh()) { d.baiId = null; return; } // đĩa nạp trước hỏng ⇒ thôi, tới lượt thì nạp như thường
        const s = useMusicStore.getState();
        if (!s.currentTrack || !audio.getAttribute('src') || dangPhucHoi) return;
        if (isYouTubeUrl(s.currentTrack.audioUrl).isYT) return; // thẻ <audio> chỉ vừa bị tháo nguồn
        if (s.isPlaying) void phucHoi(); // đang dừng thì lần bấm phát kế tiếp mới nạp lại
      };

      /** Nạp lại đúng bài, đúng giây bằng vé MỚI. Tối đa 4 lần trong 2 phút, giãn 0 · 1 · 3 · 6 giây. */
      const phucHoi = async () => {
        const s = useMusicStore.getState(); const bai = s.currentTrack;
        if (dangPhucHoi || !bai) return;
        if (Date.now() - mocLan > 120_000) { soLan = 0; mocLan = Date.now(); }
        if (soLan >= 4) {
          // Máy chủ bảo chờ (429) ⇒ đợi đúng số giây đó rồi tự phát tiếp; chỉ hỏi một lần nên không làm giỏ đầy thêm.
          const giay = laLinkPhat(audio.src) ? await giayPhaiCho(linkCoVe(boVe(audio.src))) : 0;
          if (giay > 0 && laChinh() && useMusicStore.getState().currentTrack?.id === bai.id) {
            toast(`Mạng của bạn đang gọi trang quá nhiều. Tự phát lại sau ${giay} giây.`);
            soLan = 0; mocLan = Date.now() + giay * 1000;
            setTimeout(() => { if (laChinh() && useMusicStore.getState().currentTrack?.id === bai.id && useMusicStore.getState().isPlaying) void phucHoi(); }, giay * 1000);
            return;
          }
          s.pause(); toast.error(`Chưa phát được “${bai.title}”. Thử lại sau ít phút.`); return;
        }
        const cho = [0, 1000, 3000, 6000][soLan++] ?? 6000;
        dangPhucHoi = true;
        const giay = audio.currentTime > 0.5 ? audio.currentTime : s.currentTime;
        const link = boVe(audio.src);
        const conBai = () => laChinh() && useMusicStore.getState().currentTrack?.id === bai.id;
        try {
          if (cho) await new Promise((r) => setTimeout(r, cho));
          if (laLinkPhat(link) && !(await xinVe())) {
            if (!conBai()) return;
            if (veBiTuChoi()) { useMusicStore.getState().pause(); toast.error('Trang nhạc chưa mở cho tài khoản này.'); return; }
            // Mất mạng (vào thang máy, đổi Wi-Fi): giữ nguyên chỗ đang nghe, có mạng lại thì tự phát tiếp.
            if (!navigator.onLine) { soLan = 0; window.addEventListener('online', () => { if (conBai() && useMusicStore.getState().isPlaying) void phucHoi(); }, { once: true }); toast('Mất mạng. Có mạng lại sẽ tự phát tiếp.'); return; }
            setTimeout(() => { if (conBai() && useMusicStore.getState().isPlaying) void phucHoi(); }, 0);
            return;
          }
          if (!conBai()) return;
          await new Promise<void>((ok) => {
            const thoi = () => { audio.removeEventListener('loadedmetadata', thoi); audio.removeEventListener('error', thoi); clearTimeout(hen); ok(); };
            const hen = setTimeout(thoi, 15_000);
            audio.addEventListener('loadedmetadata', thoi); audio.addEventListener('error', thoi);
            audio.src = linkCoVe(link); audio.load();
          });
          if (audio.error) { setTimeout(() => { if (conBai() && useMusicStore.getState().isPlaying) void phucHoi(); }, 0); return; }
          if (giay > 0.5) audio.currentTime = giay;
          if (useMusicStore.getState().isPlaying) audio.play().catch(() => { /* bị chặn tự phát ⇒ cú bấm kế tiếp */ });
        } finally { dangPhucHoi = false; }
      };
      (audio as HTMLAudioElement & { phucHoi?: () => Promise<void> }).phucHoi = phucHoi;

      let mocKhoa = 0;
      const viTriKhoa = (e: Event) => {
        if (!laChinh() || !('mediaSession' in navigator) || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        if (e.type === 'timeupdate' && Date.now() - mocKhoa < 4000) return;
        mocKhoa = Date.now();
        try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: audio.playbackRate || 1 }); } catch { /* bỏ qua */ }
      };
      const nghe: Array<[string, (e: Event) => void]> = [['timeupdate', nhip], ['loadedmetadata', coSo], ['ended', het], ['error', loi], ...(['timeupdate', 'seeked', 'ratechange', 'loadedmetadata'] as const).map((k) => [k, viTriKhoa] as [string, (e: Event) => void])];
      nghe.forEach(([k, f]) => audio.addEventListener(k, f));
      go.push(() => { nghe.forEach(([k, f]) => audio.removeEventListener(k, f)); audio.pause(); audio.removeAttribute('src'); audio.load(); });
      return d;
    };

    /** Nạp bài kế vào đĩa đang rảnh (chỉ bài dạng tệp). Gọi mỗi nhịp, tự bỏ qua nếu đã nạp đúng bài. */
    const napTruoc = () => {
      const du = diaRef.current[1 - chinhRef.current];
      if (!du || noiRef.current !== null || !veConHan()) return;
      const ke = useMusicStore.getState().xemBaiKe();
      if (!laTep(ke) || ke.id === useMusicStore.getState().currentTrack?.id || du.baiId === ke.id) return;
      du.baiId = ke.id; du.heSo = heSoDeuAm(ke); du.muc = 1;
      du.el.src = linkCoVe(linkCua(ke)); du.el.load();
      datAm(du);
    };

    diaRef.current = laCamUng() ? [taoDia()] : [taoDia(), taoDia()];
    audioRef.current = diaRef.current[0]!.el;
    phucHoiRef.current = async () => { await (audioRef.current as (HTMLAudioElement & { phucHoi?: () => Promise<void> }) | null)?.phucHoi?.(); };

    const danhThuc = () => { if (audioContextRef.current?.state === 'suspended') void audioContextRef.current.resume(); };
    document.addEventListener('click', danhThuc);
    document.addEventListener('keydown', danhThuc);
    return () => {
      go.forEach((f) => f());
      diaRef.current = []; audioRef.current = null;
      if (noiRef.current !== null) cancelAnimationFrame(noiRef.current);
      document.removeEventListener('click', danhThuc);
      document.removeEventListener('keydown', danhThuc);
    };
  }, [setCurrentTime, setDuration, datAm]);

  // ── Tốc độ phát ───────────────────────────────────────────────────
  useEffect(() => {
    const v = Number.isFinite(playbackRate) ? Math.max(0.5, Math.min(2, playbackRate)) : 1;
    for (const d of diaRef.current) { d.el.defaultPlaybackRate = v; d.el.playbackRate = v; }
    try { ytPlayerInstance?.setPlaybackRate?.(v); } catch { /* onReady đặt lại */ }
  }, [playbackRate, currentTrack?.id]);

  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  // ── Đổi bài ───────────────────────────────────────────────────────
  // KHÔNG phụ thuộc `isPlaying`: bấm dừng/phát mà chạy lại đoạn này là bài nhảy về đầu.
  useEffect(() => {
    const bai = currentTrack;
    if (!bai) return;
    let bo = false;
    const st = () => useMusicStore.getState();

    const dungNoi = () => {
      if (noiRef.current !== null) { cancelAnimationFrame(noiRef.current); noiRef.current = null; }
      diaRef.current.forEach((d, i) => { if (i !== chinhRef.current) { d.el.pause(); d.muc = 1; } });
    };
    const imTep = () => { dungNoi(); const d = diaRef.current[chinhRef.current]; if (d) { d.el.pause(); d.el.removeAttribute('src'); d.el.load(); d.baiId = null; } };
    const imYouTube = () => { ytYeuCau = null; stopYouTubePolling(); try { ytPlayerInstance?.pauseVideo(); } catch { /* bỏ qua */ } };

    const phatTep = (link: string) => {
      imYouTube();
      if (!diaRef.current.length) return;
      const cu = diaRef.current[chinhRef.current]!; const du = diaRef.current[1 - chinhRef.current];

      // Bài kế đã nằm sẵn ở đĩa kia ⇒ đổi đĩa, không chờ mạng.
      if (du && du.baiId === bai.id && du.el.readyState >= 2 && !du.el.error) {
        if (noiRef.current !== null) cancelAnimationFrame(noiRef.current);
        noiRef.current = null;
        chinhRef.current = 1 - chinhRef.current;
        audioRef.current = du.el;
        const giay = st().currentTime; du.el.currentTime = giay;
        setDuration(du.el.duration || 0);
        const noi = useCaiDatNghe.getState().noiBai; const conCu = (cu.el.duration || 0) - cu.el.currentTime;
        const mo = noi > 0 && !cu.el.paused && conCu > 0.5 && conCu <= noi + 0.6 && st().isPlaying;
        du.muc = mo ? 0 : 1; datAm(du);
        if (st().isPlaying) { ensureAnalyser(); void du.el.play().catch(() => { /* cú bấm kế tiếp */ }); }
        let xong = false;
        const tat = () => { if (xong) return; xong = true; cu.el.pause(); cu.el.removeAttribute('src'); cu.el.load(); cu.baiId = null; cu.muc = 1; datAm(cu); noiRef.current = null; };
        if (!mo) { tat(); return; }
        const dau = performance.now(); const lau = Math.min(noi, conCu) * 1000;
        const buoc = () => {
          const p = (performance.now() - dau) / lau; const m = mucNoiBai(p);
          cu.muc = m.cu; du.muc = m.moi; datAm(cu); datAm(du);
          if (p >= 1) tat(); else noiRef.current = requestAnimationFrame(buoc);
        };
        noiRef.current = requestAnimationFrame(buoc);
        // Tab ẩn thì requestAnimationFrame đứng ⇒ chốt bằng hẹn giờ.
        setTimeout(() => { if (!xong && noiRef.current !== null) { if (noiRef.current !== null) cancelAnimationFrame(noiRef.current); du.muc = 1; datAm(du); if (audioRef.current === du.el) tat(); } }, lau + 400);
        return;
      }

      dungNoi();
      const audio = cu.el;
      cu.heSo = heSoDeuAm(bai); cu.muc = 1; datAm(cu);
      if (cu.baiId === bai.id && boVe(audio.src) === link) return;
      cu.baiId = bai.id;
      const toi = st().currentTime;
      const phat = () => {
        audio.removeEventListener('loadedmetadata', phat);
        if (cu.baiId !== bai.id || audioRef.current !== audio) return; // đã sang bài khác
        if (toi > 0 && Math.abs(audio.currentTime - toi) > 0.5) { try { audio.currentTime = toi; } catch { /* bỏ qua */ } }
        if (!isPlayingRef.current) return;
        if (audioContextRef.current?.state === 'suspended') void audioContextRef.current.resume();
        ensureAnalyser();
        audio.play().catch(() => { audio.addEventListener('canplay', () => { if (isPlayingRef.current) void audio.play().catch(() => { /* cú bấm kế tiếp */ }); }, { once: true }); });
      };
      audio.addEventListener('loadedmetadata', phat);
      const nap = () => { audio.src = linkCoVe(link); audio.load(); };
      // Thường đã có vé sẵn ⇒ gắn link ngay trong cử chỉ bấm. Chưa có (lần đầu, tab ngủ lâu) ⇒ xin rồi nạp.
      if (laLinkPhat(link) && !veConHan()) { audio.removeAttribute('src'); void xinVe().then(() => { if (cu.baiId === bai.id) nap(); }); } else nap();
    };

    const phatYT = (videoId: string) => {
      imTep();
      // Chưa bấm phát (bài khôi phục từ lần trước) ⇒ chưa đụng tới YouTube; lần bấm phát đầu tạo player.
      if (!ytPlayerInstance && !st().isPlaying) return;
      handleYouTubeTrack(videoId, false, st().currentTime);
    };

    const boQua = (chu: string) => { imTep(); imYouTube(); toast.error(chu); if (st().isPlaying && st().tracks.length > 1) st().next(); else st().pause(); };

    // Có bản trong máy này (tệp của người dùng, hoặc bản đã tải về) ⇒ phát bản đó, không cần mạng.
    if (laBaiMay(bai.id) || coBanMay(bai.id)) {
      void linkTepMay(bai.id).then((u) => {
        if (bo) return;
        if (u) { phatTep(u); return; }
        if (laBaiMay(bai.id)) boQua(`Không thấy tệp “${bai.title}” trong trình duyệt này.`);
        else { const l = linkCua(bai); const y = isYouTubeUrl(l); if (y.isYT) phatYT(y.videoId); else if (l) phatTep(l); }
      });
      return () => { bo = true; };
    }

    const link = linkCua(bai);
    if (!link) {
      // Bài của người khác chưa nối YouTube: xin bản tìm được, chỉ gắn tạm trong lần mở này.
      if (!st().isPlaying) return () => { bo = true; };
      void import('@/lib/api').then(({ musicApi }) => musicApi.banYouTube(bai.id)).then((g) => {
        if (bo) return;
        if (!g) { boQua(`Chưa tìm được “${bai.title}” trên YouTube.`); return; }
        const audioUrl = `https://www.youtube.com/watch?v=${g.videoId}`;
        toast(`Đang phát bản tìm được trên YouTube: ${g.tieuDe}`);
        const va = (t: Track) => (t.id === bai.id ? { ...t, audioUrl } : t);
        useMusicStore.setState((s) => ({ tracks: s.tracks.map(va), currentTrack: s.currentTrack ? va(s.currentTrack) : null }));
      }).catch(() => { if (!bo) boQua(`Chưa mở được “${bai.title}” trên YouTube.`); });
      return () => { bo = true; };
    }
    const { isYT, videoId } = isYouTubeUrl(link);
    if (isYT) phatYT(videoId); else phatTep(link);
    return () => { bo = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id, currentTrack?.audioUrl, lan, ensureAnalyser, handleYouTubeTrack, stopYouTubePolling, datAm, setDuration]);

  // ── Phát / dừng ───────────────────────────────────────────────────
  useEffect(() => {
    if (!currentTrack) return;
    const { isYT, videoId } = isYouTubeUrl(currentTrack.audioUrl);
    if (isYT && !coBanMay(currentTrack.id)) {
      const player = ytPlayerInstance;
      if (!player) { if (isPlaying) handleYouTubeTrack(videoId, false, useMusicStore.getState().currentTime); return; }
      if (!ytSanSang) return; // onReady tự phát nếu lúc đó store vẫn đang "phát"
      try { if (isPlaying) player.playVideo(); else player.pauseVideo(); } catch { /* chưa sẵn sàng */ }
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (!isPlaying) { diaRef.current.forEach((d) => d.el.pause()); return; }
    ensureAnalyser();
    if (audioContextRef.current?.state === 'suspended') void audioContextRef.current.resume();
    if (audio.error) { void phucHoiRef.current?.(); return; }
    if (!audio.getAttribute('src')) {
      // Bài chưa nối YouTube được khôi phục ở trạng thái dừng ⇒ giờ mới bấm phát: chạy lại phần "Đổi bài".
      if (!linkCua(currentTrack) && !laBaiMay(currentTrack.id)) setLan((n) => n + 1);
      return; // đang xin vé — nạp xong thì tự phát
    }
    audio.play().catch(() => { audio.addEventListener('canplay', () => { if (isPlayingRef.current) void audio.play().catch(() => { /* cú bấm kế tiếp */ }); }, { once: true }); });
  }, [isPlaying, currentTrack?.id, currentTrack?.audioUrl, ensureAnalyser, handleYouTubeTrack]);

  // ── Quay lại tab: trình duyệt có thể đã tự dừng trong lúc ẩn ──────
  useEffect(() => {
    const hien = () => {
      if (document.visibilityState !== 'visible') return;
      giuVeTuoi();
      const s = useMusicStore.getState();
      if (!s.isPlaying || !s.currentTrack) return;
      if (isYouTubeUrl(s.currentTrack.audioUrl).isYT) { try { ytPlayerInstance?.playVideo(); } catch { /* bỏ qua */ } return; }
      const a = audioRef.current;
      if (a?.paused && a.getAttribute('src') && !a.error) void a.play().catch(() => { /* cú bấm kế tiếp */ });
      else if (a?.error) void phucHoiRef.current?.();
    };
    document.addEventListener('visibilitychange', hien);
    return () => document.removeEventListener('visibilitychange', hien);
  }, []);

  return null;
}
