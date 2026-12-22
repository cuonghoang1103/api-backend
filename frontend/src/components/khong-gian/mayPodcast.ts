'use client';
/**
 * Trình phát podcast của trang Không gian. Thẻ <audio> nằm trong khung /podcast-phat.html cùng tên miền: chỉ khung đó được phép lấy tiếng
 * từ tên miền lạ (xem CSP trong next.config.js), và nó không gửi địa chỉ trang đang mở cho máy chủ podcast.
 */
import { create } from 'zustand';
import { haNhac } from '@/lib/khongGian/henNgu';
import { themNguon } from '@/lib/khongGian/nhoKhiNoi';

export interface TapPhat { khoa: string; ten: string; nguon: string; url: string | null; /** Chạy lời không tiếng: độ dài ước lượng. */ giay: number | null; loi: string | null; moc: number[] | null }
interface May { tap: TapPhat | null; phat: boolean; vt: number; dai: number; toc: number; hong: boolean; choi(t: TapPhat): Promise<void>; bam(): void; tua(s: number): void; datToc(v: number): void; dung(): void }

let khung: HTMLIFrameElement | null = null, nhip: ReturnType<typeof setInterval> | undefined, thoiNguon: (() => void) | undefined, chuMoc = 0;
async function layThe(): Promise<HTMLAudioElement> {
  if (!khung) {
    const f = document.createElement('iframe');
    f.src = '/podcast-phat.html'; f.title = 'Podcast'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.allow = 'autoplay';
    f.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;border:0;opacity:0;pointer-events:none';
    const xong = new Promise<void>((ok) => { f.onload = () => ok(); });
    document.body.append(f); khung = f; await xong;
  }
  const a = khung.contentDocument?.querySelector('audio');
  if (!a) throw new Error('KHUNG_PODCAST');
  return a;
}
const the = () => khung?.contentDocument?.querySelector('audio') ?? null;

export const useMayPodcast = create<May>((set, get) => {
  const vaoNhip = () => {
    clearInterval(nhip);
    nhip = setInterval(() => {
      const s = get();
      if (!s.tap?.url) { const vt = Math.min(s.dai, ((Date.now() - chuMoc) / 1000) * s.toc); set({ vt }); if (vt >= s.dai) ngung(); return; }
      const a = the(); if (a) set({ vt: a.currentTime, dai: Number.isFinite(a.duration) ? a.duration : s.dai });
    }, 200);
  };
  const chay = () => { set({ phat: true, hong: false }); if (get().tap?.url) { haNhac(0.22); thoiNguon ??= themNguon(() => { const a = the(); return !!a && !a.paused; }); } vaoNhip(); };
  const ngung = () => { clearInterval(nhip); haNhac(null); set({ phat: false }); };
  return {
    tap: null, phat: false, vt: 0, dai: 0, toc: 1, hong: false,
    async choi(t) {
      ngung(); the()?.pause();
      set({ tap: t, vt: 0, dai: t.giay ?? 0, hong: false });
      if (!t.url) { chuMoc = Date.now(); chay(); return; }
      try {
        const a = await layThe();
        if (get().tap !== t) return;
        a.onended = ngung; a.onpause = ngung; a.onplay = chay; a.onerror = () => { if (get().tap === t) { ngung(); set({ hong: true }); } };
        a.src = t.url; a.playbackRate = a.defaultPlaybackRate = get().toc;
        await a.play();
      } catch { if (get().tap === t) { ngung(); set({ hong: true }); } }
    },
    bam() {
      const s = get(), a = the();
      if (!s.tap) return;
      if (!s.tap.url) { if (s.phat) ngung(); else { chuMoc = Date.now() - ((s.vt >= s.dai ? 0 : s.vt) / s.toc) * 1000; chay(); } return; }
      if (s.hong || !a) { void s.choi(s.tap); return; }
      if (a.paused) void a.play().catch(() => set({ hong: true })); else a.pause();
    },
    tua(v) { const s = get(), a = the(); if (s.tap?.url) { if (a) a.currentTime = v; } else chuMoc = Date.now() - (v / s.toc) * 1000; set({ vt: v }); },
    datToc(v) { const s = get(), a = the(); if (!s.tap?.url) chuMoc = Date.now() - (s.vt / v) * 1000; if (a) a.playbackRate = a.defaultPlaybackRate = v; set({ toc: v }); },
    dung() { ngung(); thoiNguon?.(); thoiNguon = undefined; const a = the(); if (a) { a.onpause = null; a.pause(); a.removeAttribute('src'); } khung?.remove(); khung = null; set({ tap: null, vt: 0, dai: 0 }); },
  };
});
