'use client';
import { useEffect, useRef, useState } from 'react';
import { toMauTrong } from '@/lib/toMauCode';
import type { NhomVideo } from '@/lib/boCongCu';
import { CHU_BCC, type NgonNgu } from './chu';
import s from './boCongCu.module.css';

/** Cùng một việc làm bằng ứng dụng rồi bằng lệnh. Nhiều nhóm ⇒ hàng nút chọn; nhóm đã có video thì phát ngay trên đầu. */
export default function HaiCach({ nhom, n }: { nhom: NhomVideo[]; n: NgonNgu }) {
  const c = CHU_BCC[n]; const [id, dat] = useState(nhom[0]?.id);
  const x = nhom.find((g) => g.id === id) ?? nhom[0];
  const khung = useRef<HTMLDivElement>(null);
  useEffect(() => { void toMauTrong(khung.current); }, [x?.id, n]);
  if (!x) return null;
  return (
    <>
      {nhom.length > 1 && (
        <div className={s.chonNhom} role="group" aria-label={c.viecKhac}>
          {nhom.map((g) => <button key={g.id} type="button" aria-pressed={g.id === x.id} onClick={() => dat(g.id)}>{g.ngan[n]}</button>)}
        </div>
      )}
      {x.video && <video key={x.id} className={s.phim} src={x.video.url} poster={x.video.poster} controls playsInline preload="none" aria-label={x.ten[n]} />}
      <p style={{ marginTop: '1rem' }}>{x.viec[n]}</p>
      <div className={s.haiCot}>
        <div>
          <h3>{c.app} ({x.ungDung})</h3>
          <ol>{x.buoc.map((b) => <li key={b.en}>{b[n]}</li>)}</ol>
        </div>
        <div style={{ minWidth: 0 }}>
          <h3>{c.lenh}</h3>
          <div key={x.id + n} ref={khung} className={`rich-content ${s.phien}`} data-ml={n} dangerouslySetInnerHTML={{ __html: x.phienHtml }} />
        </div>
      </div>
      <dl className={s.soSanh}>
        <div><dt>{c.khac}</dt><dd>{x.khac[n]}</dd></div>
        <div><dt>{c.diLam}</dt><dd>{x.diLam[n]}</dd></div>
      </dl>
    </>
  );
}
