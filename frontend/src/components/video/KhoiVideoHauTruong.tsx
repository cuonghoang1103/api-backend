'use client';

/**
 * Khối video "Hậu trường / Cách làm" (giai đoạn 7b) — nhúng video 3D giới thiệu CT Work / AI Code vào bài viết và trang
 * giới thiệu. KHÔNG tự phát, KHÔNG tải trước (`preload="none"` — chỉ poster), người xem bấm mới tải; màn hẹp hoặc bật
 * tiết kiệm dữ liệu ⇒ bản 720p (~14 MB) thay 1080p (~40 MB). Mốc chương bấm để tua. Màu theo token CT Design v1.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clapperboard, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VideoHauTruong } from './hauTruong';

function dinhGio(s: number): string {
  const r = Math.round(s);
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`;
}

const VONG = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus';

export default function KhoiVideoHauTruong({
  v,
  nhan = 'Hậu trường · Cách làm',
  coLinkBai = true,
  className,
}: {
  v: VideoHauTruong;
  nhan?: string;
  coLinkBai?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [nguon, setNguon] = useState<string | undefined>(undefined);
  const [daBam, setDaBam] = useState(false);

  useEffect(() => {
    const tietKiem = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    setNguon(window.innerWidth < 900 || tietKiem ? v.videoNhe : v.video);
  }, [v.video, v.videoNhe]);

  const phat = (t?: number) => {
    const el = ref.current;
    if (!el) return;
    setDaBam(true);
    if (t != null) el.currentTime = t;
    void el.play().catch(() => {});
  };

  return (
    <section
      aria-labelledby={`hau-truong-${v.id}`}
      className={cn('rounded-ct-xl border border-ct-border bg-ct-surface p-4 text-ct-text sm:p-5', className)}
    >
      <p className="inline-flex items-center gap-1.5 text-ct-caption uppercase text-ct-accent-text">
        <Clapperboard size={14} aria-hidden="true" />
        {nhan}
      </p>
      <h2 id={`hau-truong-${v.id}`} className="mt-1.5 font-ct-heading text-ct-h3 font-semibold text-ct-text">
        {v.tieuDe}
      </h2>
      <p className="mt-1 text-ct-sm text-ct-text-2">{v.moTa}</p>

      <div className="relative mt-4 aspect-video overflow-hidden rounded-ct-lg border border-ct-border bg-ct-code-bg">
        <video
          ref={ref}
          src={nguon}
          poster={v.poster}
          controls={daBam}
          playsInline
          preload="none"
          onPlay={() => setDaBam(true)}
          aria-label={`Video giới thiệu ${v.ten}`}
          className="absolute inset-0 h-full w-full object-contain"
        />
        {!daBam && (
          <button
            type="button"
            onClick={() => phat()}
            aria-label={`Phát video ${v.ten} (${v.thoiLuong})`}
            className={cn('group absolute inset-0 flex items-center justify-center', VONG)}
          >
            <span className="ct-anim inline-flex h-14 items-center gap-2 rounded-full bg-ct-surface px-5 text-ct-body font-semibold text-ct-text shadow-ct-3 transition-transform duration-[120ms] group-hover:scale-[1.04]">
              <Play size={20} aria-hidden="true" className="fill-current text-ct-accent-text" />
              Xem video · {v.thoiLuong}
            </span>
          </button>
        )}
      </div>

      <ol aria-label="Mốc trong video" className="mt-3 flex flex-wrap gap-1.5">
        {v.chuong.map((ch) => (
          <li key={ch.t}>
            <button
              type="button"
              onClick={() => phat(ch.t)}
              className={cn(
                'ct-anim inline-flex h-8 items-center gap-1.5 rounded-full border border-ct-border bg-ct-surface px-2.5 text-ct-xs text-ct-text-2 transition-colors duration-[120ms] hover:border-ct-border-strong hover:text-ct-text',
                VONG,
              )}
            >
              <span className="tabular-nums text-ct-text-3">{dinhGio(ch.t)}</span>
              {ch.nhan}
            </button>
          </li>
        ))}
      </ol>

      {coLinkBai && (
        <Link
          href={`/tech-trends/${v.baiViet.slug}`}
          className={cn('mt-4 inline-flex items-center gap-1.5 rounded-ct-xs text-ct-sm font-semibold text-ct-accent-text hover:text-ct-accent-hover', VONG)}
        >
          {v.baiViet.nhan}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}
