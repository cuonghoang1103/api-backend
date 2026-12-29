'use client';
/** Trình phát một tệp bài nghe (mp3 trên kho): tua, tốc độ, lặp A-B. Đọc câu và từ thì dùng bộ phát chung `sach-hoc/audio.ts`. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Gauge, Pause, Play, Repeat } from 'lucide-react';
import { toast } from 'sonner';
import { stopAudio } from '@/components/sach-hoc/audio';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';

const SPEEDS = [0.5, 0.75, 0.9, 1, 1.25, 1.5] as const;
type Speed = (typeof SPEEDS)[number];

function fmtTime(s: number): string {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ─── Custom audio player (seek + speed + A-B loop) ─────────────────
export function AudioPlayer({ src }: { src: string }) {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState<Speed>(1);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);

  // keep the A-B markers current for the timeupdate listener without
  // re-binding it on every seek.
  const loopRef = useRef<{ a: number | null; b: number | null }>({ a: null, b: null });
  useEffect(() => {
    loopRef.current = { a: loopA, b: loopB };
  }, [loopA, loopB]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => {
      setCurrent(el.currentTime);
      const { a, b } = loopRef.current;
      if (a != null && b != null && b > a && el.currentTime >= b) {
        el.currentTime = a;
      }
    };
    const onMeta = () => setDuration(el.duration || 0);
    // Loa đọc từ hay câu đang nói thì dừng, không để hai tiếng chồng nhau.
    const onPlay = () => { stopAudio(); setPlaying(true); };
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
    };
  }, []);

  const toggle = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => toast.error(tx.loiPhat));
    } else {
      el.pause();
    }
  }, [tx]);

  const seek = useCallback((v: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = v;
    setCurrent(v);
  }, []);

  const pickSpeed = useCallback((s: Speed) => {
    const el = audioRef.current;
    setSpeed(s);
    if (el) el.playbackRate = s;
  }, []);

  const clearLoop = useCallback(() => {
    setLoopA(null);
    setLoopB(null);
  }, []);

  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? tx.tamDung : tx.phat}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ao-nhan/20 text-ao-nhan ring-1 ring-ao-nhan/40 transition hover:bg-ao-nhan/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-ao-nhan/60"
        >
          {playing ? <Pause size={20} /> : <Play size={20} className="translate-x-[1px]" />}
        </button>

        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.01}
            value={Math.min(current, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label={tx.thanhTua}
            className="w-full accent-ao-nhan"
          />
          <div className="mt-0.5 flex justify-between text-[11px] tabular-nums text-text-muted">
            <span>{fmtTime(current)}</span>
            <span>{fmtTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Speed control */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs text-text-muted">
          <Gauge size={14} /> {tx.tocDo}</span>
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => pickSpeed(s)}
            aria-pressed={speed === s}
            className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition ${
              speed === s
                ? 'bg-ao-nhan/20 text-ao-nhan ring-ao-nhan/40'
                : 'bg-[var(--bg-card)] text-text-secondary ring-[var(--border-color)] hover:text-text-primary'
            }`}
          >
            {nt === 'vi' ? String(s).replace('.', ',') : s}×
          </button>
        ))}
      </div>

      {/* A-B loop */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs text-text-muted">
          <Repeat size={14} /> {tx.lapAB}</span>
        <button
          type="button"
          onClick={() => setLoopA(current)}
          className="rounded-full bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-ao-phu ring-1 ring-ao-phu/30 transition hover:bg-ao-phu/10"
        >{tx.datA(loopA != null ? ` (${fmtTime(loopA)})` : '')}</button>
        <button
          type="button"
          onClick={() => setLoopB(current)}
          className="rounded-full bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-ao-phu ring-1 ring-ao-phu/30 transition hover:bg-ao-phu/10"
        >{tx.datB(loopB != null ? ` (${fmtTime(loopB)})` : '')}</button>
        {(loopA != null || loopB != null) && (
          <button
            type="button"
            onClick={clearLoop}
            className="rounded-full bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-text-muted ring-1 ring-[var(--border-color)] transition hover:text-text-primary"
          >{tx.xoaAB}</button>
        )}
        {loopA != null && loopB != null && loopB <= loopA && (
          <span className="text-[11px] text-ao-cam">{tx.bSauA}</span>
        )}
      </div>
    </div>
  );
}
