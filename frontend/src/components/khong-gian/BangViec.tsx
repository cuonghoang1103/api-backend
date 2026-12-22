'use client';
import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { BoChu } from '@/lib/khongGian/chu';
import { HAN_VIEC, useKhongGian } from '@/lib/khongGian/kho';
import s from './kg.module.css';

export default function BangViec({ t }: { t: BoChu }) {
  const { viec, homNay, sua } = useKhongGian(), [moi, setMoi] = useState('');
  return (
    <>
      <ul className={s.ds}>{viec.map((v, i) => (
        <li key={`${i}-${v.t}`} data-xong={v.x || undefined}>
          <button type="button" className={s.viec} role="checkbox" aria-checked={v.x} onClick={() => sua({ viec: viec.map((q, j) => (j === i ? { ...q, x: !q.x } : q)) })}><i aria-hidden>{v.x && <Check size={16} strokeWidth={3} />}</i><span>{v.t}</span></button>
          <button type="button" className={s.tron} aria-label={`${t.xoa}: ${v.t}`} onClick={() => sua({ viec: viec.filter((_, j) => j !== i) })}><X size={18} aria-hidden /></button>
        </li>
      ))}</ul>
      <form className={s.o} onSubmit={(e) => { e.preventDefault(); const x = moi.trim(); if (!x || viec.length >= HAN_VIEC) return; sua({ viec: [...viec, { t: x.slice(0, 200), x: false }] }); setMoi(''); }}>
        <input type="text" maxLength={200} aria-label={t.viecMoi} placeholder={t.viecVD} value={moi} onChange={(e) => setMoi(e.target.value)} /><button type="submit" className={s.phu} disabled={!moi.trim() || viec.length >= HAN_VIEC}>{t.them}</button>
      </form>
      {viec.some((v) => v.x) && <button type="button" className={s.phu} onClick={() => sua({ viec: viec.filter((v) => !v.x) })}>{t.donXong}</button>}
      <h3>{t.homNay}</h3>
      <p>{t.tong(homNay.phien, homNay.phut)}</p>
    </>
  );
}
