'use client';

/**
 * Chỗ đứng NHÌN THẤY ĐƯỢC của trình phát YouTube (22/12/2026). YouTube đòi trình phát hiện rõ, tối thiểu 200 × 200 px.
 *
 * Khung iframe chỉ có MỘT và không bao giờ bị chuyển cha (chuyển là nạp lại từ đầu), nên nó nằm cố định ở <body>; tệp này
 * chỉ dời nó tới đúng chỗ: trùm lên ô `[data-cho-youtube]` (chỗ đĩa than của trang nhạc) khi ô đó đang nằm trong màn hình,
 * còn lại thì thu về thẻ nhỏ ở góc.
 */
import { useEffect } from 'react';
import { useMusicStore } from '@/store/musicStore';
import { isYouTubeUrl } from '@/lib/youtube-player';

const RONG = 256; const CAO = 200; const THANH_PHAT = 92;
/** Chừa cột nút trợ lý ở góc phải: YouTube không cho vật khác đè lên khung. */
const LE = 84;
const cat = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export default function KhungYouTube() {
  const laYT = useMusicStore((s) => isYouTubeUrl(s.currentTrack?.audioUrl).isYT);
  const dangPhat = useMusicStore((s) => s.isPlaying);

  useEffect(() => {
    let raf = 0; let cu = '';
    const dat = (k: HTMLElement, css: string) => { if (css !== cu) { cu = css; k.style.cssText = css; } };
    const nhip = () => {
      raf = requestAnimationFrame(nhip);
      const k = document.getElementById('youtube-player-container');
      if (!k) return;
      // Không phải bài YouTube: giấu hẳn (player đã dừng). Không `display:none` vì Safari huỷ iframe khi hiện lại.
      const an = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;overflow:hidden;z-index:1;';
      if (!laYT) { dat(k, an); return; }
      const o = [...document.querySelectorAll<HTMLElement>('[data-cho-youtube]')].find((e) => e.offsetParent !== null);
      const r = o?.getBoundingClientRect();
      const tren = document.querySelector('.nhac-khung-dinh')?.getBoundingClientRect().bottom ?? 0;
      const biChe = r && [...document.querySelectorAll('[data-tren-youtube]')].some((e) => cat(r, e.getBoundingClientRect()));
      if (r && r.width >= 200 && r.top >= tren && r.bottom <= window.innerHeight && !biChe) {
        dat(k, `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:16px;overflow:hidden;z-index:15;`);
        return;
      }
      if (!dangPhat) { dat(k, an); return; }
      dat(k, `position:fixed;right:${LE}px;bottom:calc(${THANH_PHAT}px + env(safe-area-inset-bottom, 0px));width:${RONG}px;height:${CAO}px;border-radius:14px;overflow:hidden;z-index:58;box-shadow:0 12px 32px rgba(0,0,0,.35);`);
    };
    raf = requestAnimationFrame(nhip);
    return () => cancelAnimationFrame(raf);
  }, [laYT, dangPhat]);
  return null;
}
