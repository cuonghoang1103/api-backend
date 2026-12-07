'use client';

/**
 * Cửa vào sân chơi 3D — bản CT Design v1 của `landing/PlaygroundGate.tsx` (giữ nguyên lý do & hành vi, đổi giao diện).
 *
 * Sân chơi là thế giới WebGPU tải ~35 MB và chạy bằng card đồ hoạ của MÁY KHÁCH ⇒ bấm KHÔNG đi ngay mà mở hộp thoại nói
 * thẳng ba điều, khách tự quyết. Cái bấm là `<a href="/playground">` thật (Googlebot bò được, Ctrl/Cmd/Shift/Alt/bấm giữa
 * đi thẳng — không chặn người cố ý mở tab mới). Hộp thoại: Esc đóng, khoá cuộn nền, tiêu điểm vào nút "Bước vào", đóng
 * thì trả tiêu điểm về đúng cái đã mở, Tab không lọt ra ngoài hộp thoại.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight } from 'lucide-react';
import type { BoChuTC } from './chuTrangChuV2';
import { keuBam, keuHover } from './amThanhCute';

const URL_SAN_CHOI = '/playground';

export default function CuaSanChoiV2({
  c,
  className,
  children,
  nhanAria,
  coTieng = true,
}: {
  c: BoChuTC;
  className?: string;
  children: ReactNode;
  nhanAria?: string;
  coTieng?: boolean;
}) {
  const g = c.cuaSanChoi;
  const [mo, setMo] = useState(false);
  const [gan, setGan] = useState(false);
  const nutVao = useRef<HTMLAnchorElement | null>(null);
  const nutMo = useRef<HTMLAnchorElement | null>(null);
  const hop = useRef<HTMLDivElement | null>(null);

  useEffect(() => setGan(true), []);

  const dong = useCallback(() => {
    setMo(false);
    nutMo.current?.focus();
  }, []);

  useEffect(() => {
    if (!mo) return;
    const phim = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dong();
        return;
      }
      if (e.key !== 'Tab' || !hop.current) return;
      const ds = [...hop.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
      if (!ds.length) return;
      const dau = ds[0];
      const cuoi = ds[ds.length - 1];
      if (e.shiftKey && document.activeElement === dau) {
        e.preventDefault();
        cuoi.focus();
      } else if (!e.shiftKey && document.activeElement === cuoi) {
        e.preventDefault();
        dau.focus();
      }
    };
    window.addEventListener('keydown', phim);
    const cuCu = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => nutVao.current?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', phim);
      document.body.style.overflow = cuCu;
      window.clearTimeout(t);
    };
  }, [mo, dong]);

  const hopThoai = (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tc-cua-tieu-de"
      aria-describedby="tc-cua-mo-ta"
    >
      <button
        type="button"
        aria-label={g.dong}
        tabIndex={-1}
        onClick={dong}
        className="absolute inset-0 h-full w-full cursor-default bg-ct-overlay"
      />
      <div
        ref={hop}
        className="relative w-full max-w-lg overflow-hidden rounded-ct-xl border border-ct-border bg-ct-surface shadow-ct-3"
      >
        <div className="border-b border-ct-border px-6 py-5">
          <p className="text-ct-caption uppercase text-ct-text-3">{g.nhan}</p>
          <h2 id="tc-cua-tieu-de" className="mt-1.5 font-ct-heading text-ct-h3 font-semibold text-ct-text">
            {g.tieuDe}
          </h2>
        </div>
        <div id="tc-cua-mo-ta" className="space-y-4 px-6 py-5 text-ct-sm text-ct-text-2">
          <p>{g.moDau}</p>
          <ul className="space-y-2.5">
            {g.y.map(([dau, than]) => (
              <li key={dau} className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ct-text-3" />
                <span>
                  <strong className="font-semibold text-ct-text">{dau}</strong> — {than}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-ct-text-3">{g.ket}</p>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-ct-border px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={dong}
            className="ct-anim inline-flex h-10 items-center justify-center rounded-ct-md px-4 text-ct-sm font-semibold text-ct-text-2 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
          >
            {g.oLai}
          </button>
          {/* <a> thật, không next/link: sân chơi là ứng dụng tĩnh ngoài router của Next. */}
          <a
            ref={nutVao}
            href={URL_SAN_CHOI}
            data-im={coTieng ? '' : undefined}
            onClick={() => coTieng && keuBam('bip')}
            className="ct-anim inline-flex h-10 items-center justify-center gap-1.5 rounded-ct-md bg-ct-accent px-5 text-ct-sm font-semibold text-ct-on-accent transition-colors duration-[120ms] hover:bg-ct-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
          >
            {g.vao}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <a
        ref={nutMo}
        href={URL_SAN_CHOI}
        data-im={coTieng ? '' : undefined}
        aria-label={nhanAria}
        className={className}
        onPointerEnter={() => coTieng && keuHover('pop')}
        onFocus={() => coTieng && keuHover('pop')}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          if (coTieng) keuBam('chuong');
          setMo(true);
        }}
      >
        {children}
      </a>
      {gan && mo && createPortal(hopThoai, document.body)}
    </>
  );
}
