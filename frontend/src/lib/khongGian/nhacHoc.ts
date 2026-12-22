'use client';
/**
 * Nhạc lúc học (22/12/2026): danh sách bài chủ trang mở cho MỌI NGƯỜI ở mục học bài (`GET /music/hoc-bai`, không cần quyền trang nhạc).
 * Một thẻ audio riêng, phát nối tiếp, tự nhỏ khi có giọng nói như tiếng nền. Trình phát của trang nhạc chạy thì cái này nhường, và ngược lại.
 */
import { create } from 'zustand';
import api from '@/lib/api';
import { useMusicStore } from '@/store/musicStore';
import { ngheNho } from './mayTieng';

export interface BaiHoc { id: number; title: string; artist: string; linkNghe: string }
interface NhacHoc { ds: BaiHoc[] | null; id: number | null; phat: boolean; am: number; hong: boolean; nap(): Promise<void>; choi(id: number): void; dung(): void; datAm(v: number): void }
let a: HTMLAudioElement | null = null, nho = 1, hongLien = 0;
const KHOA = 'ct-kg-nhac:am';
const amCu = () => { try { const v = Number(localStorage.getItem(KHOA) ?? NaN); return v >= 0 && v <= 1 ? v : 0.5; } catch { return 0.5; } };

export const useNhacHoc = create<NhacHoc>((set, get) => {
  const datAmThe = () => { if (a) a.volume = Math.max(0, Math.min(1, get().am * nho)); };
  const ke = () => { const { ds, id } = get(); if (!ds?.length || hongLien >= ds.length) { set({ phat: false, hong: hongLien > 0 }); hongLien = 0; return; } get().choi(ds[(ds.findIndex((x) => x.id === id) + 1) % ds.length]!.id); };
  if (typeof window !== 'undefined') {
    ngheNho((v) => { nho = v; datAmThe(); });
    useMusicStore.subscribe((s, cu) => { if (s.isPlaying && !cu.isPlaying && get().phat) get().dung(); });
  }
  return {
    ds: null, id: null, phat: false, am: typeof window === 'undefined' ? 0.5 : amCu(), hong: false,
    async nap() { if (get().ds) return; try { set({ ds: ((await api.get('/music/hoc-bai')).data as { data?: BaiHoc[] }).data ?? [] }); } catch { set({ ds: [] }); } },
    choi(id) {
      const b = get().ds?.find((x) => x.id === id);
      if (!b) return;
      if (!a) { a = new Audio(); a.preload = 'auto'; a.onended = ke; a.onplaying = () => { hongLien = 0; set({ hong: false }); }; a.onerror = () => { if (get().phat) { hongLien++; ke(); } }; }
      if (useMusicStore.getState().isPlaying) useMusicStore.getState().pause();
      if (get().id !== id || !a.src) a.src = b.linkNghe;
      set({ id, phat: true }); datAmThe();
      a.play().catch((e: unknown) => { if ((e as Error).name === 'NotAllowedError') set({ phat: false }); });
    },
    dung() { set({ phat: false }); a?.pause(); },
    datAm(v) { set({ am: v }); datAmThe(); try { localStorage.setItem(KHOA, String(v)); } catch { /* bỏ */ } },
  };
});
