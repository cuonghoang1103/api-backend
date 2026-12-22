'use client';
/**
 * Khi video hoặc giọng đọc của bài đang phát thì tiếng nền tự nhỏ (22/12/2026). Nghe được:
 *   - mọi thẻ <video>/<audio> trong trang (sự kiện media không nổi bọt nhưng bắt được ở pha capture);
 *   - trình phát YouTube nhúng (tin trạng thái nó gửi ra trang);
 *   - giọng đọc của trình duyệt (speechSynthesis);
 *   - nguồn riêng của trang, qua `themNguon` (vd. trình đọc của khoá ngoại ngữ dùng new Audio() ngoài trang).
 * Trình phát nhạc của trang dùng new Audio() ngoài DOM nên không bị tính: nhạc và tiếng nền vốn để nghe cùng nhau.
 */
import { datNho } from './mayTieng';
import { trangThaiYouTube } from './tinYouTube';

/** Còn khoảng 1/5 (−14 dB). */
export const MUC_NHO = 0.2;
const nguon = new Set<() => boolean>();
const the = new Set<HTMLMediaElement>();
const yt = new Set<unknown>();
let dangGan = 0, hen: ReturnType<typeof setInterval> | undefined;

const keuRo = (m: HTMLMediaElement) => m.isConnected && !m.paused && !m.ended && !m.muted && m.volume > 0;
function xet() {
  for (const m of the) if (!m.isConnected || m.paused) the.delete(m);
  for (const w of yt) if (![...document.querySelectorAll('iframe')].some((f) => f.contentWindow === w)) yt.delete(w);
  const noi = [...the].some(keuRo) || yt.size > 0 || !!window.speechSynthesis?.speaking || [...nguon].some((f) => { try { return f(); } catch { return false; } });
  datNho(noi ? MUC_NHO : 1);
}
const media = (e: Event) => { const m = e.target; if (m instanceof HTMLMediaElement && !m.dataset.nhacNen) { if (e.type === 'pause' || e.type === 'ended') the.delete(m); else if (!m.paused) the.add(m); xet(); } };
const tin = (e: MessageEvent) => { const k = trangThaiYouTube(e.origin, e.data); if (k === null || !e.source) return; if (k && !laNhac(e.source)) yt.add(e.source); else yt.delete(e.source); xet(); };
/** Trình phát nhạc của trang cũng có thể là YouTube (#youtube-player) — đó là nhạc, không phải giọng giảng. */
const laNhac = (w: unknown) => { const f = document.getElementById('youtube-player'); return f instanceof HTMLIFrameElement && f.contentWindow === w; };
const SU_KIEN = ['playing', 'pause', 'ended', 'volumechange', 'emptied'] as const;

/** Bắt đầu theo dõi (đếm lượt gắn, gọi hàm trả về để thôi). */
export function theoDoiGiong(): () => void {
  if (dangGan++ === 0) {
    SU_KIEN.forEach((k) => document.addEventListener(k, media, true));
    window.addEventListener('message', tin);
    hen = setInterval(xet, 300);
    document.querySelectorAll<HTMLMediaElement>('video,audio').forEach((m) => { if (!m.paused) the.add(m); });
    xet();
  }
  let xong = false;
  return () => {
    if (xong) return;
    xong = true;
    if (--dangGan > 0) return;
    SU_KIEN.forEach((k) => document.removeEventListener(k, media, true));
    window.removeEventListener('message', tin);
    clearInterval(hen); the.clear(); yt.clear(); datNho(1);
  };
}
export function themNguon(f: () => boolean): () => void { nguon.add(f); return () => { nguon.delete(f); }; }
