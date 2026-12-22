'use client';

/** "Mỗi ngày một thang": bảy gói thuốc là bảy ngày trong tuần. Đổi xong phải bấm Lưu mới ghi vào lịch chung của khoá. */
import { useEffect, useState } from 'react';
import { keu, useIm } from '@/lib/amThanhHoc';
import type { TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { buildIcs, khoiLuong, lichGoiY, schedule, tinhVe, todayIso, type Plan } from '@/components/sach-hoc/lichHoc';
import { ANH } from './anh';
import { nganCua } from './chuTu';
import s from './tu.module.css';
import { useChuTuDien } from './useChuTuDien';

const bo = (t: string) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

export function LichThuoc({ course, plan, savePlan, sanSang, xongNgay, done, loggedIn, onOpenDay }: Pick<TongQuanProps, 'course' | 'done' | 'plan' | 'savePlan' | 'sanSang' | 'loggedIn' | 'onOpenDay'> & { xongNgay: boolean[] }) {
  const cx = useChuTuDien();
  const [homNay, setHomNay] = useState('');
  useEffect(() => setHomNay(todayIso()), []);
  const [nhap, setNhap] = useState<Plan | null>(null);
  const [du, setDu] = useState(false);
  const p = nhap ?? plan ?? lichGoiY(course, homNay || null);
  const hien = sanSang && !!homNay;
  const n = course.days.length;
  const lich = hien && p.days.length && p.start ? schedule(p, n) : [];
  /** Chỉ tính ngăn đã có bài, cùng cách tính với phong cách Cổ điển (lichHoc.ts). */
  const { conLai } = khoiLuong(course, done);
  const xongVao = hien ? tinhVe(p.days, p.start, homNay, conLai) : null;
  const nayI = xongNgay.indexOf(false);
  const tre = plan && !nhap && nayI >= 0 && lich[nayI] < homNay;
  const im = useIm();
  const doi = (x: Partial<Plan>) => setNhap({ ...p, ...x });
  const tai = () => {
    const ics = buildIcs(p, course.days.map((d) => ({ n: d.n, title: d.lessons.map((l) => bo(l.title)).join(' · ') })), `${window.location.origin}${window.location.pathname}`, course.title, course.stage, cx.ics);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = `lich-hoc-${course.stage}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <section className={s.lich} aria-label={cx.lichHoc}>
      <div className={s.giay}>
        <h2>{cx.moiNgay}</h2>
        <p>{!hien ? cx.bamGoi : !p.days.length ? cx.chonGoi : tre ? cx.treLich : xongVao ? cx.lichDay(p.days.length, conLai, cx.ngay(xongVao.den)) : cx.dayHet}</p>
      </div>
      <div className={s.cacGoi} {...im} role="group" aria-label={cx.hocThu}>
        {[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const bat = hien && p.days.includes(d);
          return (
            <button key={d} type="button" aria-pressed={bat} disabled={!hien} aria-label={cx.thuDai[d]} onClick={() => { keu('goiThuoc'); doi({ days: bat ? p.days.filter((x) => x !== d) : [...p.days, d].sort() }); }}>
              <img src={ANH.goi} alt="" width={420} height={440} loading="lazy" /><span aria-hidden>{cx.thu[d]}</span><small aria-hidden>{!hien ? '\u00a0' : bat ? cx.hoc : cx.nghi}</small>
            </button>
          );
        })}
      </div>
      <div className={`${s.giay} ${s.toLich}`}>
        <div className={s.gio}>
          <label>{cx.batDau} <input type="date" value={hien ? p.start : ''} disabled={!hien} onChange={(e) => doi({ start: e.target.value })} /></label>
          <label>{cx.gioHoc} <input type="time" value={p.time} disabled={!hien} onChange={(e) => doi({ time: e.target.value })} /></label>
          {hien && (nhap || !plan) && <button type="button" className={`${s.the} ${s.son}`} {...im} disabled={!p.days.length || !p.start} onClick={() => { keu('canDong'); savePlan(p); setNhap(null); }}>{cx.luuLich}</button>}
          {hien && nhap && plan && <button type="button" className={s.the} onClick={() => setNhap(null)}>{cx.boThayDoi}</button>}
        </div>
        <ol>
          {lich.slice(0, du ? undefined : 5).map((x, i) => {
            const g = nganCua(course, course.days[i]);
            return <li key={x}><button type="button" onClick={() => onOpenDay(i + 1)}><span>{cx.ngay(x)}</span><b>{cx.bai(g.so)}: {g.ten}</b><small>{xongNgay[i] ? cx.daHoc : x === homNay ? cx.homNay : ''}</small></button></li>;
          })}
        </ol>
        {hien && (
          <div className={s.hang}>
            {lich.length > 5 && <button type="button" className={s.lienKet} aria-expanded={du} onClick={() => setDu(!du)}>{du ? cx.gapLai : cx.xemDu(n)}</button>}
            {plan && !nhap && <button type="button" className={s.lienKet} onClick={tai}>{cx.themLich}</button>}
          </div>
        )}
        {!loggedIn && hien && <p className={s.nho}>{cx.dangNhapLich}</p>}
      </div>
    </section>
  );
}
