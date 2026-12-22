'use client';
/** Hẹn tắt tiếng (ngủ) và hạ nhạc khi podcast đang đọc. Trình phát nhạc giữ nguyên, chỉ dùng nút âm lượng/tạm dừng sẵn có của nó. */
import { create } from 'zustand';
import { useMusicStore } from '@/store/musicStore';
import { useKhongGian } from './kho';
import { datTong } from './mayTieng';

let goc: number | null = null, heSo = 1;
/** Hạ nhạc còn `k` lần; null = trả về mức cũ (người dùng tự chỉnh trong lúc hạ thì tôn trọng mức đó). */
export function haNhac(k: number | null): void {
  const m = useMusicStore.getState();
  if (k === null) { if (goc !== null && Math.abs(m.volume - goc * heSo) < 0.02) m.setVolume(goc); goc = null; return; }
  if (goc !== null && Math.abs(m.volume - goc * heSo) >= 0.02) goc = m.volume; else goc ??= m.volume;
  heSo = k; m.setVolume(goc * k);
}

let hen: ReturnType<typeof setTimeout> | undefined, nhip: ReturnType<typeof setInterval> | undefined;
const DAI = 12_000;
export const useHenNgu = create<{ phut: number; dat(phut: number): void }>((set, get) => ({
  phut: 0,
  dat(phut) {
    clearTimeout(hen);
    if (nhip) { clearInterval(nhip); nhip = undefined; haNhac(null); datTong(useKhongGian.getState().tong); }
    const moi = phut === get().phut ? 0 : phut;
    set({ phut: moi });
    if (!moi) return;
    hen = setTimeout(() => {
      const bd = Date.now();
      nhip = setInterval(() => {
        const k = Math.max(0, 1 - (Date.now() - bd) / DAI), kg = useKhongGian.getState();
        haNhac(k); datTong(kg.tong * k);
        if (k > 0) return;
        clearInterval(nhip); nhip = undefined;
        useMusicStore.getState().pause(); kg.tatTieng();
        setTimeout(() => { haNhac(null); datTong(useKhongGian.getState().tong); }, 1500);
        set({ phut: 0 });
      }, 200);
    }, moi * 60_000);
  },
}));
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => haNhac(null));
