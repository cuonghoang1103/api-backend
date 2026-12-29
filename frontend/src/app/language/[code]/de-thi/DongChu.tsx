'use client';
/** Vẽ chữ của đề: chữ Hán và Nhật cỡ lớn đúng phông theo tiếng, phiên âm thành dòng riêng, từ được hỏi gạch chân, ô trống thấy rõ. */
import { useState } from 'react';
import { useChu } from '@/app/language/chu/chung';
import { CHU_THI } from './chu';
import { anhDe, catDoan, CO_CJK, tachDe, type DongDe } from './chuDe';
import type { NnThi } from './kieu';
import s from './deThi.module.css';

export const maChu = (nn: NnThi) => (nn === 'ja' ? 'ja' : nn === 'zh' ? 'zh-Hans' : 'en');

export function DongChu({ chu, nn }: { chu: string; nn: NnThi }) {
  const tx = useChu(CHU_THI);
  return (
    <span lang={CO_CJK.test(chu) ? maChu(nn) : undefined}>
      {catDoan(chu).map((d, i) => (d.loai === 'hoi' ? <u key={i} className={s.tuHoi}>{d.chu}</u>
        : d.loai === 'o' ? <b key={i} className={s.oSo}>{d.chu}</b>
          : d.loai === 'trong' ? <span key={i} className={s.oTrong} role="img" aria-label={tx.oTrong} /> : d.chu))}
    </span>
  );
}

export function MotDong({ d, nn }: { d: DongDe; nn: NnThi }) {
  return <>{d.chu ? <DongChu chu={d.chu} nn={nn} /> : null}{d.doc && <span className={s.phienAm} lang="zh-Latn">{d.doc.replace(/_{3}/g, '…')}</span>}</>;
}

export function KhoiDe({ de, nn }: { de: string; nn: NnThi }) {
  const tx = useChu(CHU_THI);
  return (
    <div className={s.de} data-cjk={CO_CJK.test(de) || undefined}>
      {tachDe(de).map((d, i) => (
        <p key={i} data-loai={d.loai}>
          {d.loai && <span className={s.nhan}>{d.loai === 'hinh' ? tx.hinhTa : tx.tuCho}</span>}
          <MotDong d={d} nn={nn} />
        </p>
      ))}
    </div>
  );
}

/** Ảnh của đề. Hỏng thì chỉ còn chữ tả hình bên cạnh, câu vẫn làm được. */
export function AnhDe({ slug, ta, nho }: { slug: string; ta: string; nho?: boolean }) {
  const [hong, setHong] = useState(false);
  // eslint-disable-next-line @next/next/no-img-element
  return hong ? null : <img src={anhDe(slug)} alt={ta} className={nho ? s.anhNho : s.anh} width={nho ? 320 : 640} height={nho ? 240 : 480} loading="lazy" onError={() => setHong(true)} />;
}
