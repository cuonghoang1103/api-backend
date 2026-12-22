'use client';

/**
 * Việc nền của trình phát, mount một lần ở layout gốc: hẹn giờ tắt, giữ màn hình sáng, vị trí nghe và hàng đợi theo tài
 * khoản. Không hiện gì. Chỉ gọi máy chủ khi người này được dùng trang nhạc VÀ đã đụng tới nhạc.
 */
import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCaiDatNghe } from '@/store/caiDatNghe';
import { useMusicStore } from '@/store/musicStore';
import { nhoViTri, tronViTri } from '@/lib/nhac/viTri';
import { normalizeTrack } from '@/hooks/useMusicQueries';

const API = '/api/v1/music';
const gui = (duong: string, method: string, body: unknown, keepalive = false) =>
  fetch(`${API}${duong}`, { method, credentials: 'include', keepalive, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
const laIdSo = (id: string | undefined | null): id is string => /^\d+$/.test(id ?? '');

export default function NenNgheNhac() {
  const daDangNhap = useAuthStore((s) => s.isAuthenticated);
  const coBai = useMusicStore((s) => !!s.currentTrack);
  const dangPhat = useMusicStore((s) => s.isPlaying);
  const { giuSang, henTat } = useCaiDatNghe();

  /* Hẹn giờ tắt: so mốc giờ, không đếm lùi, nên tab ngủ dậy vẫn đúng. 'het-bai' do trình phát tự xử lúc hết bài. */
  useEffect(() => {
    if (typeof henTat !== 'number') return;
    const xem = () => { if (Date.now() >= henTat) { useMusicStore.getState().pause(); useCaiDatNghe.getState().dat({ henTat: null }); } };
    const t = setInterval(xem, 1000);
    document.addEventListener('visibilitychange', xem);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', xem); };
  }, [henTat]);

  /* Giữ màn hình sáng — khoá bị nhả mỗi khi tab ẩn, nên xin lại khi hiện. */
  useEffect(() => {
    if (!giuSang || !dangPhat || !('wakeLock' in navigator)) return;
    let khoa: { release: () => Promise<void> } | null = null; let bo = false;
    const xin = () => { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((k) => { if (bo) void k.release(); else khoa = k; }).catch(() => { /* pin yếu */ }); };
    xin();
    document.addEventListener('visibilitychange', xin);
    return () => { bo = true; document.removeEventListener('visibilitychange', xin); void khoa?.release().catch(() => {}); };
  }, [giuSang, dangPhat]);

  /* Vị trí nghe theo từng bài (MUS-01): nhớ ở máy mỗi 5 giây, gửi lên tài khoản mỗi 20 giây và khi dừng / đổi bài / đóng trang. */
  const cuoi = useRef<{ id: string; giay: number; tong: number; guiLuc: number } | null>(null);
  useEffect(() => {
    const day = (dong = false) => {
      const c = cuoi.current; if (!c) return;
      const g = nhoViTri(c.id, c.giay, c.tong);
      if (daDangNhap && laIdSo(c.id)) { c.guiLuc = Date.now(); void gui('/vi-tri', 'PUT', { trackId: Number(c.id), giay: g }, dong); }
    };
    let mocNho = 0;
    const bo = useMusicStore.subscribe((s, truoc) => {
      const doi = s.currentTrack?.id !== truoc.currentTrack?.id;
      if (doi || (truoc.isPlaying && !s.isPlaying)) day();
      if (doi) { cuoi.current = null; return; }
      if (!s.currentTrack || !s.isPlaying || s.currentTime === truoc.currentTime) return;
      cuoi.current = { id: s.currentTrack.id, giay: s.currentTime, tong: s.duration, guiLuc: cuoi.current?.guiLuc ?? Date.now() };
      const n = Date.now();
      if (n - mocNho > 5000) { mocNho = n; nhoViTri(s.currentTrack.id, s.currentTime, s.duration); }
      if (n - cuoi.current.guiLuc > 20_000) day();
    });
    const roi = () => day(true);
    window.addEventListener('pagehide', roi);
    return () => { bo(); window.removeEventListener('pagehide', roi); };
  }, [daDangNhap]);

  /* Hàng đợi theo tài khoản: lấy về một lần, sau đó mỗi thay đổi gửi cả thứ tự (gộp 800 ms). */
  const daLay = useRef(false);
  useEffect(() => {
    if (!daDangNhap || !coBai) return;
    let huy = false; let hen: ReturnType<typeof setTimeout> | null = null;
    if (!daLay.current) {
      daLay.current = true;
      void fetch(`${API}/vi-tri`, { credentials: 'include' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.data) tronViTri(j.data); }).catch(() => {});
      void fetch(`${API}/queue`, { credentials: 'include' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
        if (huy || !Array.isArray(j?.data) || !j.data.length || useMusicStore.getState().manualQueue.length) return;
        useMusicStore.getState().hydrateManualQueue(j.data.map((d: any) => normalizeTrack({ ...d, id: d.trackId })));
      }).catch(() => {});
    }
    const bo = useMusicStore.subscribe((s, truoc) => {
      if (s.manualQueue === truoc.manualQueue) return;
      if (hen) clearTimeout(hen);
      hen = setTimeout(() => { void gui('/queue/dat', 'PUT', { trackIds: useMusicStore.getState().manualQueue.map((t) => t.id).filter(laIdSo).map(Number) }); }, 800);
    });
    return () => { huy = true; bo(); if (hen) clearTimeout(hen); };
  }, [daDangNhap, coBai]);

  return null;
}
