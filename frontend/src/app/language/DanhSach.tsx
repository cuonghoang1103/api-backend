'use client';

/** Mọi trang học viết thành chữ, ba cột theo ngôn ngữ, các khoá đứng đầu. Có ở cuối con phố, và là thân của phong cách Cổ điển. */
import { useState } from 'react';
import Link from 'next/link';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { cacKhoa, ghiChon } from '@/lib/mucTieuNgonNgu';
import type { ChuNN } from './chuNgoaiNgu';
import { moiDoNghe } from './doNghe';
import type { Tiem } from './useNgoaiNgu';
import s from './danhSach.module.css';

export function DanhSach({ tiem, c, nn, onDoi }: { tiem: Tiem[]; c: ChuNN; nn: 'vi' | 'en'; /** Mở hộp "Bạn muốn học gì?" ở tiếng này. */ onDoi: (t: MaTieng) => void }) {
  /** Điện thoại: mỗi ngôn ngữ gập lại, bấm tên để mở (link vẫn nằm sẵn trong trang). Màn rộng luôn mở cả ba. */
  const [mo, setMo] = useState<string[]>([]);
  const so = (n: number) => n.toLocaleString(nn === 'vi' ? 'vi-VN' : 'en-US');
  return (
    <div className={s.cot}>
      {tiem.map((t) => (
        <section key={t.code} data-tieng={t.code} aria-labelledby={`ds-${t.code}`} data-gap={!mo.includes(t.code) || undefined}>
          <h3 id={`ds-${t.code}`}>
            <span className={s.rong}>{t.ten[nn]}</span>
            <button type="button" className={s.hep} aria-expanded={mo.includes(t.code)} onClick={() => setMo((x) => (x.includes(t.code) ? x.filter((y) => y !== t.code) : [...x, t.code]))}>{t.ten[nn]}</button>
          </h3>
          <div className={s.tien}>
            <p>{t.bai !== null && c.daHoc(t.bai)}{t.due > 0 && `, ${c.canOn(t.due)}`}</p>
            {t.doi && <button type="button" className={s.doiO} aria-label={`${c.doiKhoa} ${t.ten[nn]}`} onClick={() => onDoi(t.code)}>{c.doiKhoa}</button>}
          </div>
          <ul className={s.khoa} aria-label={c.cacMucTieu}>
            {cacKhoa(t.code).map((k) => (
              <li key={k.ma}><Link href={k.href} onClick={() => ghiChon(k.ma)}><b>{k.hoi[nn]}</b>{t.dang?.ma === k.ma && <em>{c.dangHocKhoa}</em>}<span>{k.mo[nn]}</span></Link></li>
            ))}
          </ul>
          <ul>
            {moiDoNghe(t.code as MaTieng).filter((d) => !cacKhoa(t.code).some((k) => k.href === d.href)).map((d) => {
              const n = d.dem ? t.counts?.[d.dem] : undefined;
              return (
                <li key={d.href}>
                  <Link href={d.href}>
                    <b>{d.ten[nn]}</b>
                    <span>{d.mo[nn]}{d.pro ? ` (${c.pro})` : ''}{n === undefined ? '' : n > 0 ? `, ${d.dem === 'words' ? c.tuVung(so(n)) : c.muc(so(n))}` : `, ${c.sapCo}`}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
