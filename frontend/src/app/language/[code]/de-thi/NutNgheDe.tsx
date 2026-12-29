'use client';
/** Nút nghe của một câu hay một nhóm câu. Thi: nghe trọn đúng số lượt của đề là khoá. Luyện và xem lại: nghe bao nhiêu cũng được. */
import { useEffect, useRef, useState } from 'react';
import { Check, Square, Volume2 } from 'lucide-react';
import { stopAudio } from '@/components/sach-hoc/audio';
import { useChu } from '@/app/language/chu/chung';
import { CHU_THI } from './chu';
import type { CauNghe } from './kieu';
import { phatLoi } from './nghe';
import { duocNghe, type CheDo, type LuotNghe } from './phien';
import s from './deThi.module.css';

export function NutNgheDe({ loi, soLuot, cheDo, luot, onLuot, chung }: {
  loi: readonly CauNghe[]; soLuot: number; cheDo: CheDo;
  luot?: LuotNghe; onLuot?: (l: LuotNghe) => void; /** Bài nghe dùng cho nhiều câu. */ chung?: boolean;
}) {
  const tx = useChu(CHU_THI);
  const [dang, setDang] = useState(false);
  const [cam, setCam] = useState(false);
  const con = useRef(true);
  useEffect(() => { con.current = true; return () => { con.current = false; }; }, []);
  // Sang câu khác thì ngắt; lượt đang dở được ghi là "bị ngắt" qua `ket('ngat')`.
  const dangRef = useRef(false);
  useEffect(() => () => { if (dangRef.current) stopAudio(); }, []);

  const thi = cheDo === 'thi', mo = duocNghe(cheDo, luot);
  const bam = () => {
    if (dang) { if (!thi) stopAudio(); return; }
    if (!mo) return;
    const lan = (luot?.lan ?? 0) + 1;
    // Ghi lượt ngay khi bấm: tải lại trang giữa chừng cũng không thành nghe lại vô hạn.
    phatLoi(loi, thi ? soLuot : 1, (k) => {
      dangRef.current = false;
      if (con.current) { setDang(false); setCam(k === 'cam'); }
      onLuot?.(k === 'cam' ? { lan: lan - 1, xong: false } : { lan, xong: k === 'xong' });
    });
    dangRef.current = true; setDang(true); setCam(false);
    onLuot?.({ lan, xong: false });
  };
  const chu = dang ? (thi ? tx.dangPhat : tx.dung) : !thi ? (luot?.lan ? tx.ngheLai : tx.nghe) : luot?.xong ? tx.daNghe : luot?.lan ? tx.ngheLai : tx.nghe;
  const ghi = cam ? tx.camTieng : dang || !thi ? (chung ? tx.nhomNghe : '') : luot?.xong ? '' : luot && luot.lan >= 2 ? tx.ngheHet : luot?.lan ? tx.ngheDut : `${soLuot > 1 ? tx.ngheHaiLan(soLuot) : tx.ngheMotLan}${chung ? ` ${tx.nhomNghe}` : ''}`;
  return (
    <div className={s.nghe}>
      <button type="button" className={s.nutNghe} data-dang={dang || undefined} onClick={bam} disabled={!dang && !mo} aria-disabled={dang && thi ? true : undefined}>
        {dang && !thi ? <Square size={20} aria-hidden /> : luot?.xong && thi ? <Check size={22} aria-hidden /> : <Volume2 size={22} aria-hidden />}
        {chu}
      </button>
      <span className={s.ngheGhi} role="status">{ghi}</span>
    </div>
  );
}
