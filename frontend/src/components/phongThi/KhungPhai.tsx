'use client';

/** Cột phải của phòng ôn: hai thẻ Bình luận và CuongMini dùng chung một chỗ nên không bao giờ che đề. Kéo mép trái để đổi bề rộng; điện thoại thì là ngăn kéo nửa màn. */
import { useRef, type ReactNode } from 'react';
import { chu, type L } from './dungChung';
import s from './on.module.css';

type The = 'binh-luan' | 'cuongmini';
const TRAN = [320, 640] as const;
export default function KhungPhai({ L, the, datThe, dong, rong, datRong, soBinhLuan, soDaHoi, children }: { L: L; the: The; datThe: (x: The) => void; dong: () => void; rong: number; datRong: (x: number) => void; soBinhLuan?: number; soDaHoi?: number; children: ReactNode }) {
  const t = chu(L);
  const keo = useRef<{ x: number; rong: number } | null>(null);
  const dat = (x: number) => datRong(Math.round(Math.min(TRAN[1], Math.max(TRAN[0], x))));
  const ds: Array<[The, string, number | undefined]> = [['binh-luan', t('Bình luận', 'Comments'), soBinhLuan], ['cuongmini', 'CuongMini', soDaHoi]];
  return (
    <section className={s.phai} aria-label={t('Bình luận và CuongMini', 'Comments and CuongMini')}>
      <div className={s.keo} role="separator" tabIndex={0} aria-orientation="vertical" aria-label={t('Đổi bề rộng khung', 'Resize the panel')} aria-valuemin={TRAN[0]} aria-valuemax={TRAN[1]} aria-valuenow={rong}
        onPointerDown={(e) => { keo.current = { x: e.clientX, rong }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (keo.current) dat(keo.current.rong + keo.current.x - e.clientX); }}
        onPointerUp={() => { keo.current = null; }} onPointerCancel={() => { keo.current = null; }}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); dat(rong + (e.key === 'ArrowLeft' ? 24 : -24)); } }} />
      <header className={s.dauPhai}>
        <div role="tablist" aria-label={t('Khung bên phải', 'Side panel')}>
          {ds.map(([k, n, so]) => <button key={k} type="button" role="tab" aria-selected={the === k} onClick={() => datThe(k)}>{n}{so ? <span> {so}</span> : null}</button>)}
        </div>
        <button type="button" className={s.dongPhai} onClick={dong} aria-label={t('Thu khung này lại', 'Hide this panel')}>×</button>
      </header>
      <div className={s.thanPhai} role="tabpanel">{children}</div>
    </section>
  );
}
