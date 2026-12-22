'use client';

/** "Toàn cảnh" ở đầu /roadmap: lộ trình nào học trước lộ trình nào, mình đang ở đâu. Bấm một ô là vào lộ trình đó. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { RoadmapListItemT } from '@/lib/api';
import { gioChu } from '@/lib/soDoHoc';
import { doiHinh, dungToanCanh, KTC, type LoTrinhVao, type NhomLoTrinhT } from '@/lib/soDoLoTrinh';
import { cn } from '@/lib/utils';
import s from './toanCanh.module.css';

const T = {
  vi: {
    tieuDe: 'Toàn cảnh', phu: 'Đọc từ trái sang phải. Rê hoặc Tab vào một ô để thấy nên học gì trước và học xong đi tiếp đâu.', buoc: 'bước', xong: 'xong', dang: 'đang học', chua: 'chưa học', truoc: 'Nên học trước', sau: 'Học tiếp được', dangTai: 'Đang tải sơ đồ các lộ trình',
    nhom: { 'nen-tang': ['Nền tảng', 'Ai cũng cần, học trước'], 'ky-nang': ['Công nghệ, kỹ năng', 'Học khi nghề cần tới'], nghe: ['Nghề', 'Chọn một hướng'], 'di-lam': ['Đi làm', 'Phỏng vấn, làm việc'], 'san-pham': ['Sản phẩm riêng', 'Làm ra, đưa tới người dùng'] } as Record<NhomLoTrinhT, [string, string]>,
  },
  en: {
    tieuDe: 'The big picture', phu: 'Read left to right. Hover or Tab to a box to see what to learn first and where it leads.', buoc: 'steps', xong: 'done', dang: 'in progress', chua: 'not started', truoc: 'Learn first', sau: 'Leads to', dangTai: 'Loading the roadmap overview',
    nhom: { 'nen-tang': ['Foundations', 'Everyone needs these first'], 'ky-nang': ['Tools and skills', 'When your role needs them'], nghe: ['Careers', 'Pick one direction'], 'di-lam': ['Getting hired', 'Interviews and work'], 'san-pham': ['Your own product', 'Build it, reach users'] } as Record<NhomLoTrinhT, [string, string]>,
  },
};

export default function ToanCanh({ ds, loading, lang }: { ds: RoadmapListItemT[]; loading: boolean; lang: 'vi' | 'en' }) {
  const t = T[lang];
  const khungRef = useRef<HTMLDivElement>(null);
  const [rong, setRong] = useState<number>(KTC.rong);
  const [xem, setXem] = useState<string | null>(null);
  useLayoutEffect(() => {
    const el = khungRef.current; if (!el) return;
    const do_ = () => setRong(el.clientWidth - 36);
    do_(); const ro = new ResizeObserver(do_); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const tc = useMemo(() => dungToanCanh(ds as LoTrinhVao[]), [ds]);
  const doc = rong < 760;
  const dangXem = tc.o.find((o) => o.slug === xem);
  if (!loading && !tc.o.length) return null;
  return (
    <section aria-labelledby="toan-canh" className="mt-8">
      <h2 id="toan-canh" className="font-ct-heading text-ct-h2 font-semibold text-ct-text">{t.tieuDe}</h2>
      <p className="mb-4 mt-1 text-ct-sm text-ct-text-2">{t.phu}</p>
      <div ref={khungRef} className={cn(s.khung, doc && s.doc)}>
        {loading ? <div className={cn(s.cho, 'motion-safe:animate-pulse')} role="status"><span className="sr-only">{t.dangTai}</span></div> : (
          <div className={s.ban} style={{ height: tc.cao, zoom: doc ? undefined : Math.min(1, rong / KTC.rong) }} onMouseLeave={() => setXem(null)}>
            <svg aria-hidden="true">
              {tc.day.map((d) => <path key={`${d.tu}-${d.den}`} d={d.d} className={cn(s.day, d.den === xem && s.dayTruoc, d.tu === xem && s.daySau)} />)}
            </svg>
            {tc.cot.map((c) => (
              <div key={c.nhom} role="group" aria-label={t.nhom[c.nhom][0]}>
                <div className={s.cot} style={{ left: c.x }}><b>{t.nhom[c.nhom][0]}</b><span>{t.nhom[c.nhom][1]}</span></div>
                <div className={s.luoi}>
                  {tc.o.filter((o) => o.nhom === c.nhom).map((o) => {
                    const bia = doiHinh(o.bia, lang);
                    const tt = o.trangThai === 'xong' ? t.xong : o.trangThai === 'dang' ? `${t.dang} ${o.xong}/${o.tong}` : t.chua;
                    return (
                      <Link
                        key={o.slug} href={`/roadmap/${o.slug}`} style={{ left: o.x, top: o.y }} onMouseEnter={() => setXem(o.slug)} onFocus={() => setXem(o.slug)} onBlur={() => setXem(null)}
                        title={[o.ten, `${o.tong} ${t.buoc}`, gioChu(o.phut, lang), tt].filter(Boolean).join(', ')}
                        aria-label={[o.ten, `${o.tong} ${t.buoc}`, tt, o.truoc.length ? `${t.truoc}: ${o.truoc.map((x) => tc.o.find((y) => y.slug === x)!.ten).join(', ')}` : ''].filter(Boolean).join('. ')}
                        className={cn(s.o, o.trangThai === 'xong' && s.xong, o.trangThai === 'dang' && s.dang, o.slug === xem && s.xem, dangXem?.truoc.includes(o.slug) && s.truoc, dangXem?.sau.includes(o.slug) && s.sau)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ R2, tải lười */}
                        {bia && <img src={bia.url800 || bia.url} alt="" width={28} height={28} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true; }} />}
                        <strong>{o.ten}</strong><small>{o.trangThai === 'dang' ? `${o.xong}/${o.tong}` : `${o.tong} ${t.buoc}`}</small>
                        {o.trangThai === 'dang' && <i style={{ width: `${(100 * o.xong) / o.tong}%` }} />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {!doc && !loading && (
        <p className={s.chuGiai}>
          <span><i style={{ color: 'var(--c-info, #1560bd)' }} />{t.truoc}</span><span><i style={{ color: 'var(--c-warning, #a24e00)' }} />{t.sau}</span>
        </p>
      )}
    </section>
  );
}
