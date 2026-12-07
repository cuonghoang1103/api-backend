'use client';

/**
 * Làng pixel CuongMini trên trang chủ v2 (giai đoạn 7b) — cảnh SỐNG của `agentWorld/` (bấm vào từng bạn ⇒ bong bóng gợi ý
 * dẫn tới tính năng thật), đặt trong khung CT Design v1.
 *
 * - Cảnh (`AgentScene`, ~15 KB gzip) chỉ tải khi sân khấu cách mép màn hình ≤ 250 px VÀ trình duyệt rảnh
 *   (requestIdleCallback) — y như `AgentWorldLazy` của trang cũ, không tranh CPU lúc tải trang.
 * - Sân khấu giữ chỗ đúng chiều cao (CSS `.tc-lang .aw-stage` trong `ui-v2.css`) ⇒ CLS 0 khi cảnh hiện.
 * - Màu cảnh vật dùng biến `--aw-*` của `agentWorld.css` (chạng vạng ở theme sáng, đêm ở theme tối); chữ nhỏ trong cảnh
 *   được nâng lên ≥ 12 px và về Inter ở `ui-v2.css` mục 1j.
 * - Danh sách "Ai trực ở đâu" là liên kết SSR (tốt cho SEO/trình đọc màn hình), cảnh thì `aria-hidden` phần trang trí.
 */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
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
    let cho = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const ric = (window as Window & { requestIdleCallback?: RIC }).requestIdleCallback;
        cho = ric ? ric(() => setGan(true), { timeout: 1500 }) : window.setTimeout(() => setGan(true), 300);
      },
      { rootMargin: '250px 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      const cic = (window as Window & { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
      if (cic) cic(cho);
      else window.clearTimeout(cho);
    };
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
              <Link
                href={a.href}
                onPointerEnter={() => keuHover('pop')}
                className="ct-anim inline-flex h-9 items-center gap-2 rounded-full border border-ct-border bg-ct-surface px-3 text-ct-sm text-ct-text-2 transition-[border-color,color] duration-[120ms] hover:border-ct-border-strong hover:text-ct-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
              >
                {/* Chấm màu là màu riêng của nhân vật (như trong cảnh), không phải màu giao diện. */}
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: a.accent }} />
                <span className="font-semibold text-ct-text">{a.name}</span>
                <span className="text-ct-text-3">{a.place[nn]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
