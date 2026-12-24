'use client';

/**
 * Làng pixel CuongMini trên trang chủ v2 (giai đoạn 7b) — cảnh SỐNG của `agentWorld/` (bấm vào từng bạn ⇒ bong bóng gợi ý
 * dẫn tới tính năng thật), đặt trong khung CT Design v1.
 *
 * - Cảnh (`AgentScene`, ~15 KB gzip) tải khi trang đã yên: máy khoẻ thì sau khi mở trang vài giây, máy chậm thì khi người
 *   xem dừng ở gần sân khấu. Không bao giờ dựng giữa lúc đang cuộn.
 * - Sân khấu giữ chỗ đúng chiều cao (CSS `.tc-lang .aw-stage` trong `ui-v2.css`) ⇒ CLS 0 khi cảnh hiện.
 * - Màu cảnh vật dùng biến `--aw-*` của `agentWorld.css` (chạng vạng ở theme sáng, đêm ở theme tối); chữ nhỏ trong cảnh
 *   được nâng lên ≥ 12 px và về Inter ở `ui-v2.css` mục 1j.
 * - Danh sách "Ai trực ở đâu" là liên kết SSR (tốt cho SEO/trình đọc màn hình), cảnh thì `aria-hidden` phần trang trí.
 */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { LinkThe } from '@/components/common/LinkThe';
import { docMuc } from '@/components/cuongmini/mucMay';
import { AGENTS } from '../agentWorld/agents';
import '../agentWorld/agentWorld.css';
import type { BoChuTC, NgonNguTC } from './chuTrangChuV2';
import { keuHover } from './amThanhCute';

const AgentScene = dynamic(
  () =>
    import('../agentWorld/AgentScene').catch(() => ({
      default: function CanhKhongTai() {
        return null;
      },
    })),
  { ssr: false },
);

type RIC = (cb: () => void, o?: { timeout: number }) => number;

export default function LangPixelV2({ c, nn }: { c: BoChuTC; nn: NgonNguTC }) {
  const lp = c.langPixel;
  const sanKhau = useRef<HTMLDivElement>(null);
  const [gan, setGan] = useState(false);

  useEffect(() => {
    const el = sanKhau.current;
    if (!el || gan) return;
    if (typeof IntersectionObserver === 'undefined') {
      setGan(true);
      return;
    }
    /* Dựng cảnh là một lần dàn trang chừng 600 phần tử, ở máy chậm mất hơn 150 ms: rơi vào giữa lúc cuộn thì trang khựng lại (đo 24/12/2026).
       Vì vậy: máy khoẻ thì dựng sẵn lúc trang đã yên vài giây; còn không thì đợi người xem DỪNG ở gần sân khấu. Đang lướt qua thì không dựng. */
    let ganDay = false; let cuoi = -1e9; let hen = 0; let xong = false; const w = window as Window & { requestIdleCallback?: RIC; cancelIdleCallback?: (h: number) => void }; let cho = 0;
    const yen = () => performance.now() - cuoi > 220;
    const dung = () => { if (xong) return; const f = () => { cho = 0; if (xong) return; if (!yen()) { hoi(); return; } xong = true; setGan(true); }; if (cho) return; if (w.requestIdleCallback) cho = w.requestIdleCallback(f, { timeout: 1500 }); else window.setTimeout(f, 60); };
    const hoi = () => { window.clearTimeout(hen); if (!xong && ganDay) hen = window.setTimeout(() => (yen() ? dung() : hoi()), 240); };
    const khiCuon = () => { cuoi = performance.now(); hoi(); };
    const io = new IntersectionObserver(([e]) => { ganDay = !!e?.isIntersecting; hoi(); }, { rootMargin: '400px 0px' }); io.observe(el);
    window.addEventListener('scroll', khiCuon, { passive: true }); const som = window.setTimeout(() => { if (docMuc() === 'du' && !document.hidden && yen()) dung(); }, 4500);
    return () => { xong = true; io.disconnect(); window.clearTimeout(hen); window.clearTimeout(som); window.removeEventListener('scroll', khiCuon); if (cho) w.cancelIdleCallback?.(cho); };
  }, [gan]);

  return (
    <section id="lang-pixel" aria-labelledby="tc-lang" className="mt-16 scroll-mt-24 sm:mt-20">
      <div className="flex flex-col gap-2">
        <p className="text-ct-caption uppercase text-ct-accent-text">{c.noiBat.nhanKhu}</p>
        <h2 id="tc-lang" className="font-ct-heading text-ct-h2 font-semibold text-ct-text">
          {lp.tieuDe}
        </h2>
        <p className="max-w-[68ch] text-ct-body text-ct-text-2">{lp.moTa(AGENTS.length - 1)}</p>
      </div>

      <div className="tc-lang aw-section mt-6 overflow-hidden rounded-ct-xl border border-ct-border">
        <div ref={sanKhau} className="aw-stage">
          <div className="aw-sky" aria-hidden="true" />
          {gan ? <AgentScene vi={nn === 'vi'} /> : <span className="sr-only">{lp.tai}</span>}
        </div>
      </div>

      <nav aria-label={lp.nhanDs} className="mt-4">
        <ul className="flex flex-wrap gap-2">
          {AGENTS.map((a) => (
            <li key={a.id}>
              <LinkThe
                href={a.href}
                onPointerEnter={() => keuHover('pop')}
                className="ct-anim inline-flex h-9 items-center gap-2 rounded-full border border-ct-border bg-ct-surface px-3 text-ct-sm text-ct-text-2 transition-[border-color,color] duration-[120ms] hover:border-ct-border-strong hover:text-ct-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
              >
                {/* Chấm màu là màu riêng của nhân vật (như trong cảnh), không phải màu giao diện. */}
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: a.accent }} />
                <span className="font-semibold text-ct-text">{a.name}</span>
                <span className="text-ct-text-3">{a.place[nn]}</span>
              </LinkThe>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
