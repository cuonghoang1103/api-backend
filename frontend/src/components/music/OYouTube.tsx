'use client';

import { Play } from 'lucide-react';
import { useMusicStore } from '@/store/musicStore';
import { isYouTubeUrl } from '@/lib/youtube-player';

/** Ô dành cho trình phát YouTube (KhungYouTube.tsx dời khung vào đây). Lúc chưa phát: ảnh video và nút phát, không để ô trống. */
export default function OYouTube({ className = '' }: { className?: string }) {
  const url = useMusicStore((s) => s.currentTrack?.audioUrl); const ten = useMusicStore((s) => s.currentTrack?.title);
  const phat = useMusicStore((s) => s.play);
  const { videoId } = isYouTubeUrl(url);
  return (
    <div data-cho-youtube className={`relative aspect-video overflow-hidden rounded-2xl nhac-bg-phu ${className}`} style={{ minHeight: 200 }}>
      <button type="button" onClick={phat} aria-label={`Phát ${ten ?? ''} bằng trình phát YouTube`} className="group absolute inset-0 flex items-center justify-center bg-cover bg-center"
        style={videoId ? { backgroundImage: `url("https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg")` } : undefined}>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/70 text-white transition-transform group-hover:scale-105"><Play className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden /></span>
      </button>
    </div>
  );
}
