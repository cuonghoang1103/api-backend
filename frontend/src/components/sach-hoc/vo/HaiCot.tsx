'use client';

/**
 * Một trang có bài đọc / bài nghe dài và câu hỏi của nó. Màn rộng: hai cột, mỗi cột cuộn riêng, như thi trên máy. Màn hẹp: hai
 * thẻ "Bài đọc | Câu hỏi", đổi qua lại vẫn ở đúng chỗ đang xem. Mọi khối luôn có trong trang ⇒ chữ đang gõ không mất.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Block } from '../types';
import { Blocks } from '../Blocks';
import type { Cot } from './chiaTrang';
import s from './vo.module.css';
import { useChu } from '../chu/useChu';

type Ben = 'nguon' | 'hoi';
const khungCuon = (e: HTMLElement): HTMLElement => {
  for (let c = e.parentElement; c && c !== document.body; c = c.parentElement) if (/auto|scroll/.test(getComputedStyle(c).overflowY) && c.scrollHeight > c.clientHeight + 4) return c;
  return (document.scrollingElement ?? document.documentElement) as HTMLElement;
};

export function HaiCot({ blocks, cot, sauTieuDe, moHoi }: { blocks: Block[]; cot: Cot; sauTieuDe?: (i: number) => ReactNode; /** Đang nhảy tới một bài tập trong trang ⇒ mở thẻ Câu hỏi. */ moHoi: boolean }) {
  const cx = useChu();
  const [ben, setBen] = useState<Ben>('nguon');
  const goc = useRef<HTMLDivElement>(null);
  const cho = useRef<Partial<Record<Ben, number>>>({});
  const canCuon = useRef(false);
  if (moHoi && ben !== 'hoi') setBen('hoi');
  const doi = (b: Ben) => {
    if (b === ben || !goc.current) return;
    cho.current[ben] = khungCuon(goc.current).scrollTop;
    canCuon.current = true;
    setBen(b);
  };
  useLayoutEffect(() => {
    if (!canCuon.current || !goc.current) return;
    canCuon.current = false;
    const k = khungCuon(goc.current), tab = goc.current.querySelector<HTMLElement>('[data-hai-the]');
    const nav = parseFloat(getComputedStyle(goc.current).scrollMarginTop) || 0;
    k.scrollTo({ top: cho.current[ben] ?? Math.min(k.scrollTop, k.scrollTop + (tab?.parentElement ?? goc.current).getBoundingClientRect().top - nav), behavior: 'instant' }); // web đặt cuộn mượt toàn trang; ở đây phải tới nơi ngay
  }, [ben]);
  const ve = (tu: number, den: number) => (tu < den ? <Blocks blocks={blocks.slice(tu, den)} sauTieuDe={sauTieuDe ? (j) => sauTieuDe(tu + j) : undefined} /> : null);
  const ten = cot.kieu === 'doc' ? cx.baiDoc : cx.baiNghe;
  return (
    <>
      {ve(0, cot.nguon)}
      <div ref={goc} className={s.haiCot} data-loai={cot.kieu} data-ben={ben}>
        <div className={s.haiThe} role="group" aria-label={cx.xemHaiThe(ten.toLowerCase())} data-hai-the>
          {([['nguon', ten], ['hoi', cx.cauHoi]] as const).map(([b, t]) => <button key={b} type="button" aria-pressed={ben === b} onClick={() => doi(b)}>{t}</button>)}
        </div>
        <div className={s.cotNguon} role="region" aria-label={ten} tabIndex={0}>{ve(cot.nguon, cot.hoi)}</div>
        <div className={s.cotHoi} role="region" aria-label={cx.cauHoi} tabIndex={0}>{ve(cot.hoi, cot.sau)}</div>
      </div>
      {ve(cot.sau, blocks.length)}
    </>
  );
}
