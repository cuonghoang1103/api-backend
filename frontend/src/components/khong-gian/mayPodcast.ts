'use client';
/**
 * Trình phát podcast của trang Không gian. Thẻ <audio> nằm trong khung /podcast-phat.html cùng tên miền: chỉ khung đó được phép lấy tiếng
 * từ tên miền lạ (xem CSP trong next.config.js), và nó không gửi địa chỉ trang đang mở cho máy chủ podcast.
 */
import { create } from 'zustand';
import { haNhac } from '@/lib/khongGian/henNgu';
import { themNguon } from '@/lib/khongGian/nhoKhiNoi';

export interface TapPhat { khoa: string; ten: string; nguon: string; url: string | null; /** Chạy lời không tiếng: độ dài ước lượng. */ giay: number | null; loi: string | null; moc: number[] | null }
interface May { tap: TapPhat | null; phat: boolean; vt: number; dai: number; toc: number; hong: boolean; choi(t: TapPhat): Promise<void>; /** Lời tới sau tiếng: chỉ ghép khi vẫn đang mở đúng tập ấy. */ ghepLoi(khoa: string, loi: string, moc: number[] | null): void; bam(): void; tua(s: number): void; datToc(v: number): void; dung(): void }

let khung: HTMLIFrameElement | null = null, khungXong: Promise<void> | null = null, nhip: ReturnType<typeof setInterval> | undefined, thoiNguon: (() => void) | undefined, chuMoc = 0;
const the = () => khung?.contentDocument?.querySelector('audio') ?? null;
async function layThe(): Promise<HTMLAudioElement> {
  if (!khung) {
    const f = document.createElement('iframe');
    f.src = '/podcast-phat.html'; f.title = 'Podcast'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.allow = 'autoplay';
    f.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;border:0;opacity:0;pointer-events:none';
    khungXong = new Promise<void>((ok) => { f.onload = () => ok(); });
    document.body.append(f); khung = f;
  }
  await khungXong;
  const a = the();
  if (!a) throw new Error('KHUNG_PODCAST');
  return a;
}
/** Nạp khung từ lúc mở mục Podcast. iPhone chỉ cho phát khi `play()` nằm ngay trong cú bấm, không được chờ khung nạp ở giữa. */
export const chuanBiPodcast = () => { void layThe().catch(() => undefined); };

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
  const phatThe = (a: HTMLAudioElement, t: TapPhat) => {
    const con = () => get().tap?.khoa === t.khoa; // so theo khoá: `ghepLoi` thay đối tượng tập giữa chừng
    a.onended = ngung; a.onpause = ngung; a.onplay = chay; a.onerror = () => { if (con()) { ngung(); set({ hong: true }); } };
    a.src = t.url!; a.playbackRate = a.defaultPlaybackRate = get().toc;
    a.play().catch((e: unknown) => {
      if (!con()) return;
      ngung();
      // Trình duyệt đòi bấm lần nữa, hoặc lượt phát bị lượt khác thay: tệp không hỏng, nút phát vẫn dùng được.
      if (!['NotAllowedError', 'AbortError'].includes((e as { name?: string } | null)?.name ?? '')) set({ hong: true });
    });
  };
  return {
    tap: null, phat: false, vt: 0, dai: 0, toc: 1, hong: false,
    async choi(t) {
      ngung(); the()?.pause();
      set({ tap: t, vt: 0, dai: t.giay ?? 0, hong: false });
      if (!t.url) { chuMoc = Date.now(); chay(); return; }
      const san = the();
      if (san) { phatThe(san, t); return; } // vẫn còn trong cú bấm
      const con = () => get().tap?.khoa === t.khoa;
      try { const a = await layThe(); if (con()) phatThe(a, t); } catch { if (con()) set({ hong: true }); }
    },
    ghepLoi(khoa, loi, moc) { const c = get().tap; if (c?.khoa === khoa) set({ tap: { ...c, loi, moc } }); },
    bam() {
      const s = get(), a = the();
      if (!s.tap) return;
      if (!s.tap.url) { if (s.phat) ngung(); else { chuMoc = Date.now() - ((s.vt >= s.dai ? 0 : s.vt) / s.toc) * 1000; chay(); } return; }
      if (s.hong || !a) { void s.choi(s.tap); return; }
      if (a.paused) void a.play().catch(() => set({ hong: true })); else a.pause();
    },
    tua(v) { const s = get(), a = the(); if (s.tap?.url) { if (a) a.currentTime = v; } else chuMoc = Date.now() - (v / s.toc) * 1000; set({ vt: v }); },
    datToc(v) { const s = get(), a = the(); if (!s.tap?.url) chuMoc = Date.now() - (s.vt / v) * 1000; if (a) a.playbackRate = a.defaultPlaybackRate = v; set({ toc: v }); },
    dung() { ngung(); thoiNguon?.(); thoiNguon = undefined; const a = the(); if (a) { a.onpause = null; a.pause(); a.removeAttribute('src'); } khung?.remove(); khung = null; khungXong = null; set({ tap: null, vt: 0, dai: 0 }); },
  };
});
