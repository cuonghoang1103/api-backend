'use client';

/** Xem trước từ của bài kế bằng thẻ ảnh: bấm một thẻ là nghe từ đó. Không tự phát tiếng; tải sau khi trang đã hiện. */
import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { apiHocTuVung, type TuHtv } from '@/lib/ctlanguage/api';
import type { NnCTL } from '@/lib/ctlanguage/soTu';
import { GIONG_MAC_DINH, phat } from './chung';
import s from './ctl.module.css';
import { useChu } from '@/app/language/chu/chung';
import { CHU_LUYEN } from '@/app/language/chu/luyen';

const dem = new Map<string, TuHtv[]>();
const SO_THE = 6;

export function TuBaiKe({ nn, baiId, daGap }: { nn: NnCTL; baiId: string; daGap: (k: string) => boolean }) {
  const tx = useChu(CHU_LUYEN);
  const khoa = `${nn}|${baiId}`;
  const [tu, setTu] = useState<{ khoa: string; ds: TuHtv[] } | null>(null);
  useEffect(() => {
    const co = dem.get(khoa);
    if (co) { setTu({ khoa, ds: co }); return; }
    let con = true;
    apiHocTuVung.bai(nn, baiId).then((b) => { dem.set(khoa, b.tu); if (con) setTu({ khoa, ds: b.tu }); }, () => { /* không có thẻ xem trước thì vẫn học được */ });
    return () => { con = false; };
  }, [khoa, nn, baiId]);

  const ds = tu?.khoa === khoa ? tu.ds : null;
  if (ds && !ds.length) return null;
  // Từ chưa gặp đứng trước, có ảnh đứng trước.
  const hien = ds ? [...ds].sort((a, b) => Number(daGap(a.k)) - Number(daGap(b.k)) || Number(!b.anhUrl) - Number(!a.anhUrl)).slice(0, SO_THE) : null;
  return (
    <section className={s.xemTruoc} aria-label={tx.vaiTu}>
      <h2 className={s.h3}>{tx.vaiTu}</h2>
      <ul>
        {hien ? hien.map((w) => (
          <li key={w.k}>
            <button type="button" onClick={() => void phat({ text: w.chu, voice: GIONG_MAC_DINH[nn] })} aria-label={tx.ngheTuNghia(w.chu, w.nghia)}>
              {w.anhUrl ? <img src={w.anhUrl} alt="" loading="lazy" decoding="async" /> : <span className={s.khongAnh} lang={nn}>{w.chu}</span>}
              <b lang={nn}>{w.chu} <Volume2 size={15} aria-hidden /></b>
              <small>{w.nghia}</small>
            </button>
          </li>
        )) : Array.from({ length: SO_THE }, (_, i) => <li key={i} aria-hidden><div className={s.cho} /></li>)}
      </ul>
    </section>
  );
}
