'use client';
/** KẾT QUẢ MẪU và KẾT QUẢ CỦA BẠN đứng cạnh nhau, dòng thẳng dòng, chỗ khác được tô. Khung hẹp thì dòng giống nhau chỉ hiện một lần. */
import { useEffect, useRef } from 'react';
import type { ChuKiemBai } from './chu';
import css from './kiem-bai.module.css';
import type { KetQuaSo } from './soKetQua';

const TRAN_HANG = 300;
/** Một đoạn chữ, phần [d, c) được đánh dấu. Đoạn rỗng (thiếu hẳn chữ) hiện bằng một vạch. */
export function ChuDanh({ chu, doan, ben }: { chu: string; doan?: readonly [number, number]; ben?: 'mau' | 'cua' }) {
  if (!doan) return <>{chu}</>; const [d, c] = doan; return <>{chu.slice(0, d)}<mark className={css.khac} data-ben={ben} data-rong={d === c || undefined}>{chu.slice(d, c)}</mark>{chu.slice(c)}</>;
}
function O({ chu, doan, ben, t, lech }: { chu: string | null; doan?: readonly [number, number]; ben: 'mau' | 'cua'; t: ChuKiemBai; lech: boolean }) {
  if (chu === null) return <span className={css.vang}>{t.khongCoDong}</span>; if (!chu) return lech ? <span className={css.vang}>{t.dongTrong}</span> : <>{'\u00a0'}</>; return <ChuDanh chu={chu} doan={doan} ben={ben} />;
}
export default function SoHaiBen({ kq, t }: { /** kết quả so; `trong` = chưa có phần của người học */ kq: KetQuaSo; t: ChuKiemBai }) {
  const khung = useRef<HTMLDivElement>(null); const co = !kq.trong; const dau = kq.hang.findIndex((h) => !h.giong); const hien = kq.hang.slice(0, Math.max(TRAN_HANG, dau + 20));
  /* đưa dòng lệch đầu tiên vào giữa khung, chỉ cuộn trong khung này chứ không kéo cả trang */
  useEffect(() => { const k = khung.current; if (!co || !k) return; const h = k.querySelector<HTMLElement>('[data-lech]'); k.scrollTop = h ? Math.max(0, h.offsetTop - k.clientHeight / 2) : 0; }, [kq, co]);
  return (
    <div className={css.so} data-co={co || undefined} role="table" aria-label={co ? `${t.mau}, ${t.cua}` : t.mau}>
      <div className={css.dauSo} role="row"><span aria-hidden /><span role="columnheader" data-ben="mau">{t.mau}</span>{co && <span role="columnheader" data-ben="cua">{t.cua}</span>}</div>
      <div className={css.than} ref={khung} role="rowgroup" tabIndex={0}>
        {hien.map((h, i) => { const lech = co && !h.giong; return (
          <div key={i} className={css.hang} role="row" data-lech={lech || undefined} data-cm-tranh={lech || undefined}>
            <span className={css.dong} aria-hidden>{lech ? '≠' : h.soMong ?? h.soThay}</span>
            <code role="cell" data-ben="mau"><O ben="mau" chu={h.mong} doan={lech ? h.doan?.mong : undefined} t={t} lech={lech} /></code>
            {co && <code role="cell" data-ben="cua"><O ben="cua" chu={h.thay} doan={lech ? h.doan?.thay : undefined} t={t} lech={lech} /></code>}
          </div>); })}
        {kq.hang.length > hien.length && <p className={css.nho}>{t.catBot(kq.hang.length - hien.length)}</p>}
      </div>
    </div>
  );
}
