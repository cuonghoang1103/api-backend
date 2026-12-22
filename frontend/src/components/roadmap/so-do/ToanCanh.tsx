'use client';

/** "Toàn cảnh" ở đầu /roadmap: lộ trình nào học trước lộ trình nào, mình đang ở đâu. Bấm một ô là vào lộ trình đó. */
import { Fragment, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import type { RoadmapListItemT } from '@/lib/api';
import { doiHinh, DUONG_CHINH, dungToanCanh, type LoTrinhVao, type NhomLoTrinhT } from '@/lib/soDoLoTrinh';
import { cn } from '@/lib/utils';
import { nguCua, soNhieu } from '@/lib/soDoHoc';
import s from './toanCanh.module.css';

const T = {
  vi: {
    tieuDe: 'Toàn cảnh', phu: 'Đi theo mũi tên, bấm một ô để vào lộ trình. Trên máy tính, rê chuột hoặc Tab tới một ô sẽ thấy nên học gì trước và học xong đi tiếp đâu.', buoc: () => 'bước', gio: 'giờ', xong: 'xong', dang: 'đang học', chua: 'chưa học', truoc: 'Nên học trước', sau: 'Học tiếp được', dangTai: 'Đang tải sơ đồ các lộ trình',
    nhom: { 'nen-tang': ['Nền tảng', 'Ai cũng cần, học trước'], 'ky-nang': ['Công nghệ, kỹ năng', 'Học khi nghề cần tới'], nghe: ['Nghề', 'Chọn một hướng'], 'di-lam': ['Đi làm', 'Phỏng vấn, làm việc'], 'san-pham': ['Sản phẩm riêng', 'Làm ra, đưa tới người dùng'] } as Record<NhomLoTrinhT, [string, string]>,
  },
  en: {
    tieuDe: 'The big picture', phu: 'Follow the arrows and pick a box to open a roadmap. On a computer, hover or Tab to a box to see what to learn first and where it leads.', buoc: (n: number) => soNhieu(n, 'step'), gio: 'h', xong: 'done', dang: 'in progress', chua: 'not started', truoc: 'Learn first', sau: 'Leads to', dangTai: 'Loading the roadmap overview',
    nhom: { 'nen-tang': ['Foundations', 'Everyone needs these first'], 'ky-nang': ['Tools and skills', 'When your role needs them'], nghe: ['Careers', 'Pick one direction'], 'di-lam': ['Getting hired', 'Interviews and work'], 'san-pham': ['Your own product', 'Build it, reach users'] } as Record<NhomLoTrinhT, [string, string]>,
  },
};

export default function ToanCanh({ ds, loading, lang }: { ds: RoadmapListItemT[]; loading: boolean; lang: 'vi' | 'en' }) {
  const t = T[lang];
  const [xem, setXem] = useState<string | null>(null);
  const nhom = useMemo(() => dungToanCanh(ds as LoTrinhVao[]), [ds]);
  const theo = useMemo(() => new Map([...nhom.values()].flat().map((o) => [o.slug, o])), [nhom]);
  const dangXem = xem ? theo.get(xem) : undefined;
  const ten = (ds_: string[]) => ds_.map((x) => theo.get(x)!.ten).join(', ');
  if (!loading && !nhom.size) return null;

  const khoi = (n: NhomLoTrinhT, lop?: string) => (
    <section className={cn(s.nhom, lop)} aria-label={t.nhom[n][0]}>
      <h3>{t.nhom[n][0]}</h3>
      <p>{t.nhom[n][1]}</p>
      <div className={s.luoi}>
        {nhom.get(n)!.map((o) => {
          const bia = doiHinh(o.bia, lang);
          const tt = o.trangThai === 'xong' ? t.xong : o.trangThai === 'dang' ? `${t.dang} ${o.xong}/${o.tong}` : t.chua;
          return (
            <Link
              key={o.slug} href={`/roadmap/${o.slug}`} onMouseEnter={() => setXem(o.slug)} onFocus={() => setXem(o.slug)} onBlur={() => setXem(null)}
              aria-label={[o.ten, `${o.tong}\u00a0${t.buoc(o.tong)}`, tt, o.truoc.length ? `${t.truoc}: ${ten(o.truoc)}` : '', o.sau.length ? `${t.sau}: ${ten(o.sau)}` : ''].filter(Boolean).join('. ')}
              title={o.ten} lang={nguCua(o.ten, lang)}
              className={cn(s.o, bia && s.coBia, o.trangThai === 'xong' && s.xong, o.trangThai === 'dang' && s.dang, o.slug === xem && s.xem, dangXem?.truoc.includes(o.slug) && s.truoc, dangXem?.sau.includes(o.slug) && s.sau)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ R2, tải lười */}
              {bia && <img src={bia.url800 || bia.url} alt="" width={38} height={38} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />}
              <strong>{o.ten}</strong>
              <small>{o.trangThai === 'dang' ? `${o.xong}/${o.tong}\u00a0${t.buoc(o.tong)}` : o.trangThai === 'xong' ? t.xong : [`${o.tong}\u00a0${t.buoc(o.tong)}`, o.phut ? `${Math.round(o.phut / 60)}\u00a0${t.gio}` : ''].filter(Boolean).join(', ')}</small>
              {o.trangThai === 'dang' && <i style={{ width: `${(100 * o.xong) / o.tong}%` }} />}
            </Link>
          );
        })}
      </div>
    </section>
  );
  const chinh = DUONG_CHINH.filter((n) => nhom.has(n));
  return (
    <section aria-labelledby="toan-canh" className="mt-8">
      <h2 id="toan-canh" className="font-ct-heading text-ct-h2 font-semibold text-ct-text">{t.tieuDe}</h2>
      <p className="mb-4 mt-1 text-ct-sm text-ct-text-2">{t.phu}</p>
      {loading ? <div className={cn(s.cho, 'motion-safe:animate-pulse')} role="status"><span className="sr-only">{t.dangTai}</span></div> : (
        <div className={s.khung} onMouseLeave={() => setXem(null)}>
          <div className={s.chinh}>
            {chinh.map((n, i) => (
              <Fragment key={n}>
                {i > 0 && <span className={s.mui} aria-hidden="true"><ArrowRight size={22} /></span>}
                {khoi(n, n === 'nghe' ? s.rong : undefined)}
              </Fragment>
            ))}
          </div>
          {nhom.has('ky-nang') && <><div className={s.muiLen} aria-hidden="true"><ArrowUp size={22} /></div>{khoi('ky-nang')}</>}
        </div>
      )}
      <p className={s.chuGiai} aria-hidden="true">
        {dangXem && dangXem.truoc.length > 0 && <span><i style={{ color: 'var(--c-info, #1560bd)' }} />{t.truoc}: {ten(dangXem.truoc)}</span>}
        {dangXem && dangXem.sau.length > 0 && <span><i style={{ color: 'var(--c-warning, #a24e00)' }} />{t.sau}: {ten(dangXem.sau)}</span>}
      </p>
    </section>
  );
}
