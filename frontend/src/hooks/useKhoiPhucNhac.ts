'use client';

import { useEffect, useState } from 'react';
import { normalizeTrack } from '@/hooks/useMusicQueries';
import { api } from '@/lib/api';
import { docViTri } from '@/lib/nhac/viTri';
import { useMusicStore } from '@/store/musicStore';

/** MUS-06: mở thẳng hoặc tải lại trang trình phát thì lấy lại bài đang nghe dở (id nằm ở `cuong-music-v2`) kèm danh sách của nó. */
export function useKhoiPhucNhac(): { dangTai: boolean } {
  const [dangTai, setDangTai] = useState(true);
  useEffect(() => {
    if (useMusicStore.getState().currentTrack) { setDangTai(false); return; }
    let id: string | null = null;
    try { id = JSON.parse(localStorage.getItem('cuong-music-v2') ?? '{}').currentTrackId ?? null; } catch { /* hỏng thì thôi */ }
    if (!id || !/^\d+$/.test(id)) { setDangTai(false); return; }
    let bo = false;
    void (async () => {
      try {
        const bai = normalizeTrack((await api.get(`/music/tracks/${id}`)).data.data);
        const r = await api.get('/music/tracks', { params: { size: 100, category: bai.category ?? 'NORMAL' } });
        if (bo || useMusicStore.getState().currentTrack) return;
        const ds = (r.data.data as Parameters<typeof normalizeTrack>[0][]).map(normalizeTrack);
        const co = ds.findIndex((t) => t.id === bai.id);
        const tracks = co >= 0 ? ds : [bai, ...ds];
        useMusicStore.setState({ tracks, allTracks: tracks, savedAllTracks: tracks, queue: tracks, currentTrack: bai, currentIndex: Math.max(0, co), currentTime: docViTri(bai.id) });
      } catch { /* bài đã gỡ hoặc mất mạng ⇒ trang tự mời chọn bài */ } finally { if (!bo) setDangTai(false); }
    })();
    return () => { bo = true; };
  }, []);
  return { dangTai };
}
