'use client';
/** Một câu chạm được từng từ, có furigana / pinyin trên đầu chữ (bài đọc, DOCNGHE2912). Chỗ cắt từ: `lib/baiDoc.ts`. */
import { useMemo, type KeyboardEvent } from 'react';
import { gopTu, tuSoanSan, type Manh } from '@/lib/baiDoc';
import type { NnCTL } from '@/lib/ctlanguage/soTu';
import { tach } from './chung';
import s from './chuDoc.module.css';

const Ruby = ({ m, hien }: { m: Manh; hien: boolean }) => (m.doc && hien ? <ruby>{m.chu}<rt>{m.doc}</rt></ruby> : <>{m.chu}</>);

export function ChuDoc({ goc, nn, hienDoc, onTu, nhan, className }: {
  /** Câu có ngoặc cách đọc: {漢字|かんじ} */
  goc: string; nn: NnCTL; hienDoc: boolean;
  /** Bỏ trống ⇒ chỉ hiện chữ (câu hỏi, đáp án). */
  onTu?: (tu: string) => void;
  /** Từ có trong bảng "Từ trong bài": gạch chấm dưới chân. */
  nhan?: ReadonlySet<string>; className?: string;
}) {
  const ds = useMemo(() => (nn === 'zh' && goc.includes('|') ? tuSoanSan(goc) : gopTu(goc, (c) => tach(c, nn))), [goc, nn]);
  return (
    <span className={`${s.cau} ${className ?? ''}`} data-doc={(hienDoc && goc.includes('|')) || undefined} lang={nn === 'zh' ? 'zh-CN' : nn}>
      {ds.map((t, i) => {
        const chu = t.manh.map((m, j) => <Ruby key={j} m={m} hien={hienDoc} />);
        if (!t.laTu || !onTu) return <span key={i}>{chu}</span>;
        const mo = () => onTu(t.chu);
        return (
          <span key={i} role="button" tabIndex={0} className={s.tu} data-nhan={nhan?.has(t.chu.toLowerCase()) || undefined} onClick={mo}
            onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); mo(); } }}>{chu}</span>
        );
      })}
    </span>
  );
}
