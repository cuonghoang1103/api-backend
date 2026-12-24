'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Sparkles } from 'lucide-react';
import type { MonChuongTrinh, NamChuongTrinh } from '@/types';
import { cn } from '@/lib/utils';
import { chonNgonNgu, type BoChu, type NgonNgu } from '../chu';
import v2s from './v2.module.css';

/** Đang cuộn thì đổi mục nhiều nhất chừng này một lần (ms); ngừng tay thì đổi ngay. */
const NHIP_DOI = 400;
/**
 * Theo dõi phần (#ky-N, #khoa-moi, #tu-chon) đang nằm trong vùng nhìn.
 * Gọi ở đúng thanh điều hướng cần nó, ĐỪNG gọi ở gốc trang: mỗi lần đổi mục là nơi gọi phải dựng lại, mà gốc trang có gần trăm thẻ
 * (đo 24/12/2026 ở /courses, CPU chậm 4 lần: đổi mục lúc cuộn là nguồn khung giật lớn nhất, kể cả khi tắt hiệu ứng).
 * `chiKhi`: chỉ theo dõi khi khớp truy vấn màn hình này, dành cho thanh bị CSS ẩn ở khổ khác.
 */
export function useMucDangXem(ids: string[], chiKhi?: string): string | null {
  const khoa = ids.join('|');
  const dsId = useMemo(() => (khoa ? khoa.split('|') : []), [khoa]);
  const [dangXem, setDangXem] = useState<string | null>(() => dsId[0] ?? null);
  const [khop, setKhop] = useState(false);

  useEffect(() => {
    if (!chiKhi) return;
    const mq = window.matchMedia(chiKhi);
    const f = () => setKhop(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [chiKhi]);

  useEffect(() => {
    setDangXem((cu) => (cu && dsId.includes(cu) ? cu : (dsId[0] ?? null)));
    if (dsId.length === 0 || typeof IntersectionObserver === 'undefined') return;
    if (chiKhi && !khop) return;

    const dangGiao = new Set<string>();
    let hen = 0;
    let lucDoi = -NHIP_DOI;
    let moi: string | undefined;
    const doi = () => {
      hen = 0;
      lucDoi = performance.now();
      if (moi) setDangXem(moi);
    };
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) dangGiao.add(e.target.id);
          else dangGiao.delete(e.target.id);
        }
        moi = dsId.find((id) => dangGiao.has(id)) ?? moi;
        if (!hen) hen = window.setTimeout(doi, Math.max(0, lucDoi + NHIP_DOI - performance.now()));
      },
      { rootMargin: '-120px 0px -55% 0px' },
    );

    for (const id of dsId) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }

    return () => {
      window.clearTimeout(hen);
      obs.disconnect();
    };
  }, [dsId, chiKhi, khop]);

  return dangXem;
}

export interface ThanhHocKyProps {
  nam: NamChuongTrinh[];
  kyGocMap: ReadonlyMap<number, MonChuongTrinh[]>;
  coKhoaMoi: boolean;
  soTuChon: number;
  /** các mục theo thứ tự trên trang, để biết đang xem mục nào */
  ids: string[];
  c: BoChu;
  nn: NgonNgu;
}

/** Thanh học kỳ cố định bên trái (desktop lg+). */
export function ThanhHocKyDesktop({
  nam,
  kyGocMap,
  coKhoaMoi,
  soTuChon,
  ids,
  c,
  nn,
}: ThanhHocKyProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const dangXem = useMucDangXem(ids, '(min-width: 1024px)');

  useEffect(() => {
    const aside = asideRef.current;
    if (!aside || !dangXem) return;
    const row = aside.querySelector<HTMLElement>(`[data-muc="${dangXem}"]`);
    if (!row) return;
    const pad = 12;
    const asideRect = aside.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const topRel = rowRect.top - asideRect.top;
    const botRel = rowRect.bottom - asideRect.bottom;
    if (topRel < pad) {
      aside.scrollTop += topRel - pad;
    } else if (botRel > -pad) {
      aside.scrollTop += botRel + pad;
    }
  }, [dangXem]);

  return (
    <aside
      ref={asideRef}
      aria-label={c.dieuHuong}
      className={`${v2s.thanhBen} hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pr-2`}
    >
      <h2 className="mb-2 px-2 font-ct-heading text-ct-sm font-semibold text-ct-text">
        {c.dieuHuong}
      </h2>
      <ol>
        {nam.map((n, idx) => (
          <li key={n.so}>
            <p
              className={cn(
                'px-2 pb-1 text-ct-caption uppercase tracking-[0.06em] tabular-nums text-ct-text-3',
                idx === 0 ? 'pt-1' : 'pt-4',
              )}
            >
              {c.namNgan(n.so)} · {chonNgonNgu(n.ten, n.tenEn, nn)}
            </p>
            <ol className="space-y-0.5">
              {n.ky.map((k) => {
                const id = `ky-${k.so}`;
                const active = dangXem === id;
                const tenKy = chonNgonNgu(k.ten, k.tenEn, nn);
                const monKy = kyGocMap.get(k.so) ?? k.mon;
                const coTienDo = monKy.some((m) => m.progress != null);
                const soXong = monKy.filter((m) => (m.progress ?? 0) >= 100).length;
                const xongHet = monKy.length > 0 && monKy.every((m) => (m.progress ?? 0) >= 100);

                return (
                  <li key={k.so}>
                    <a
                      href={`#${id}`}
                      data-muc={id}
                      title={tenKy}
                      aria-current={active ? 'location' : undefined}
                      className={cn(
                        'ct-anim relative flex min-h-[34px] items-center gap-2.5 rounded-ct-sm px-2 py-1.5 text-ct-sm leading-snug hover:transition-colors hover:duration-[120ms]',
                        'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus',
                        active
                          ? `${v2s.dongActive} bg-ct-accent-soft font-medium text-ct-text`
                          : 'text-ct-text-2 hover:bg-ct-surface-2 hover:text-ct-text',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid h-[22px] w-[22px] shrink-0 place-items-center rounded-ct-xs border text-ct-caption tabular-nums',
                          xongHet
                            ? 'border-transparent bg-ct-success-bg text-ct-success'
                            : active
                              ? 'border-ct-accent text-ct-accent-text'
                              : 'border-ct-border-strong text-ct-text-3',
                        )}
                      >
                        {xongHet ? <Check size={14} aria-hidden="true" /> : k.so}
                      </span>
                      <span className="min-w-0 flex-1 break-words">{tenKy}</span>
                      {coTienDo && (
                        <span className="shrink-0 text-ct-caption tabular-nums text-ct-text-3">
                          {soXong}/{monKy.length}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>

      {(coKhoaMoi || soTuChon > 0) && (
        <div className="mt-3 space-y-0.5 border-t border-ct-border pt-3">
          {coKhoaMoi && (
            <a
              href="#khoa-moi"
              data-muc="khoa-moi"
              title={c.khoaMoi}
              aria-current={dangXem === 'khoa-moi' ? 'location' : undefined}
              className={cn(
                'ct-anim relative flex min-h-[34px] items-center gap-2.5 rounded-ct-sm px-2 py-1.5 text-ct-sm leading-snug hover:transition-colors hover:duration-[120ms]',
                'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus',
                dangXem === 'khoa-moi'
                  ? `${v2s.dongActive} bg-ct-accent-soft font-medium text-ct-text`
                  : 'text-ct-text-2 hover:bg-ct-surface-2 hover:text-ct-text',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-[22px] w-[22px] shrink-0 place-items-center',
                  dangXem === 'khoa-moi' ? 'text-ct-accent-text' : 'text-ct-text-3',
                )}
              >
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 break-words">{c.khoaMoi}</span>
            </a>
          )}

          {soTuChon > 0 && (
            <a
              href="#tu-chon"
              data-muc="tu-chon"
              title={c.tuChonTieuDe}
              aria-current={dangXem === 'tu-chon' ? 'location' : undefined}
              className={cn(
                'ct-anim relative flex min-h-[34px] items-center gap-2.5 rounded-ct-sm px-2 py-1.5 text-ct-sm leading-snug hover:transition-colors hover:duration-[120ms]',
                'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus',
                dangXem === 'tu-chon'
                  ? `${v2s.dongActive} bg-ct-accent-soft font-medium text-ct-text`
                  : 'text-ct-text-2 hover:bg-ct-surface-2 hover:text-ct-text',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-[22px] w-[22px] shrink-0 place-items-center',
                  dangXem === 'tu-chon' ? 'text-ct-accent-text' : 'text-ct-text-3',
                )}
              >
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 break-words">{c.tuChonNgan}</span>
              <span className="shrink-0 text-ct-caption tabular-nums text-ct-text-3">
                {soTuChon}
              </span>
            </a>
          )}
        </div>
      )}
    </aside>
  );
}

/** Thanh nhảy học kỳ dính ở đầu cột nội dung trên điện thoại / máy tính bảng (< lg). */
export function ThanhHocKyMobile({
  nam,
  coKhoaMoi,
  soTuChon,
  ids,
  c,
  nn,
}: Omit<ThanhHocKyProps, 'kyGocMap'>) {
  const selectId = useId();
  const dangXem = useMucDangXem(ids, '(max-width: 1023.98px)');
  const [ghim, setGhim] = useState<string | null>(null);

  useEffect(() => {
    if (ghim && dangXem === ghim) {
      setGhim(null);
    }
  }, [dangXem, ghim]);

  useEffect(() => {
    if (!ghim) return;
    const t = window.setTimeout(() => setGhim(null), 1500);
    return () => window.clearTimeout(t);
  }, [ghim]);

  const onChon = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    setGhim(id);
    const giamChuyenDong =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: giamChuyenDong ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div
      className={`${v2s.thanhMobile} -mx-4 border-b border-ct-border bg-ct-canvas px-4 py-1.5 sm:-mx-6 sm:px-6 sm:py-2 lg:hidden`}
    >
      <div className="relative">
        <label htmlFor={selectId} className="sr-only">
          {c.denHocKy}
        </label>
        <select
          id={selectId}
          value={ghim ?? dangXem ?? ''}
          onChange={onChon}
          className="ct-anim h-10 w-full cursor-pointer appearance-none rounded-ct-sm border border-ct-border bg-ct-surface pl-3 pr-9 text-ct-sm font-medium text-ct-text transition-colors duration-[120ms] hover:border-ct-border-strong focus:border-ct-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
        >
          {nam.map((n) => (
            <optgroup
              key={n.so}
              label={`${c.namNgan(n.so)} · ${chonNgonNgu(n.ten, n.tenEn, nn)}`}
            >
              {n.ky.map((k) => (
                <option key={k.so} value={`ky-${k.so}`}>
                  {`${c.kyNgan(k.so)} · ${chonNgonNgu(k.ten, k.tenEn, nn)}`}
                </option>
              ))}
            </optgroup>
          ))}
          {coKhoaMoi && <option value="khoa-moi">{c.khoaMoi}</option>}
          {soTuChon > 0 && <option value="tu-chon">{c.tuChonNgan}</option>}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ct-text-3"
        />
      </div>
    </div>
  );
}
