'use client';

import { BiaPixel } from './pixel';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Clock } from 'lucide-react';
import type { PlaylistSummary } from '@/types';
import { formatDuration } from '@/hooks/useMusicQueries';

interface PlaylistCardProps {
  playlist: PlaylistSummary;
  onClick: (playlist: PlaylistSummary) => void;
  /** Thẻ nằm ngang, thấp. */
  ngang?: boolean;
}

function PlaylistCard({ playlist, onClick, ngang = false }: PlaylistCardProps) {
  const [imgError, setImgError] = useState(false);

  const previewTracks = playlist.tracks?.slice(0, 4) ?? [];
  const parseDurSec = (s?: number | null) => (typeof s === 'number' ? s : 0);
  const totalSec = previewTracks.reduce((acc, t) => acc + parseDurSec(t.durationSeconds), 0);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`nhac-bg-phu backdrop-blur-sm border nhac-vien rounded-2xl overflow-hidden cursor-pointer group ${ngang ? 'flex items-center' : ''}`}
      onClick={() => onClick(playlist)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(playlist); } }}
    >
      {/* Cover grid */}
      <div className={`relative aspect-square shrink-0 overflow-hidden ${ngang ? 'w-20' : ''}`}>
        {playlist.coverUrl && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={playlist.coverUrl}
            alt={playlist.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : previewTracks.length >= 4 ? (
          <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
            {previewTracks.map((t) => (
              <div key={t.id} className="overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.coverImage ? <img src={t.coverImage} alt="" className="w-full h-full object-cover" /> : <BiaPixel bai={t} />}
              </div>
            ))}
          </div>
        ) : previewTracks.length > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          previewTracks[0].coverImage ? <img src={previewTracks[0].coverImage} alt="" className="w-full h-full object-cover" /> : <BiaPixel bai={previewTracks[0]} />
        ) : (
          <BiaPixel bai={{ id: `p${playlist.id}`, title: playlist.name }} />
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-neon-violet flex items-center justify-center shadow-lg shadow-neon-violet/40">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1 p-3">
        <p className="text-sm font-semibold nhac-c1 truncate">{playlist.name}</p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs nhac-c2 truncate">
            {playlist.trackCount} bài
          </p>
          {totalSec > 0 && (
            <p className="text-xs nhac-c3 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDuration(totalSec)}
            </p>
          )}
        </div>
        {/* Creator */}
        {playlist.user && (
          <p className="text-xs nhac-c3 mt-1 truncate">
            của {playlist.user.username}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default PlaylistCard;
