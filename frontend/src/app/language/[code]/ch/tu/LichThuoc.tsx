'use client';

/** "Mỗi ngày một thang": bảy gói thuốc là bảy ngày trong tuần. Đổi xong phải bấm Lưu mới ghi vào lịch chung của khoá. */
import { useEffect, useState } from 'react';
import { keu, useIm } from '@/lib/amThanhHoc';
import type { TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { buildIcs, fmtDate, khoiLuong, lichGoiY, schedule, tinhVe, todayIso, WEEKDAYS, type Plan } from '@/components/sach-hoc/lichHoc';
import { ANH } from './anh';
import { nganCua } from './chuTu';
import s from './tu.module.css';

const bo = (t: string) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

export function LichThuoc({ course, plan, savePlan, sanSang, xongNgay, done, loggedIn, onOpenDay }: Pick<TongQuanProps, 'course' | 'done' | 'plan' | 'savePlan' | 'sanSang' | 'loggedIn' | 'onOpenDay'> & { xongNgay: boolean[] }) {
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
    const ics = buildIcs(p, course.days.map((d) => ({ n: d.n, title: d.lessons.map((l) => bo(l.title)).join(' · ') })), `${window.location.origin}${window.location.pathname}`, course.title, course.stage);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = `lich-hoc-${course.stage}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <section className={s.lich} aria-label="Lịch học">
      <div className={s.giay}>
        <h2>Mỗi ngày một thang</h2>
        <p>{!hien ? 'Bấm vào gói để chọn ngày học trong tuần.' : !p.days.length ? 'Chọn lại ít nhất một gói để có lịch.' : tre ? 'Bạn đang trễ lịch. Không sao, học tiếp hôm nay là được.' : xongVao ? `${p.days.length} buổi mỗi tuần: ${conLai} ngăn đang có bài mà chưa học xong sẽ đầy vào ${fmtDate(xongVao.den)}.` : 'Mọi ngăn đang có bài đều đã đầy.'}</p>
      </div>
      <div className={s.cacGoi} {...im} role="group" aria-label="Học vào các thứ">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const bat = hien && p.days.includes(d);
          return (
            <button key={d} type="button" aria-pressed={bat} disabled={!hien} aria-label={d ? `Thứ ${d + 1}` : 'Chủ nhật'} onClick={() => { keu('goiThuoc'); doi({ days: bat ? p.days.filter((x) => x !== d) : [...p.days, d].sort() }); }}>
              <img src={ANH.goi} alt="" width={420} height={440} loading="lazy" /><span aria-hidden>{WEEKDAYS[d]}</span><small aria-hidden>{!hien ? '\u00a0' : bat ? 'học' : 'nghỉ'}</small>
            </button>
          );
        })}
      </div>
      <div className={`${s.giay} ${s.toLich}`}>
        <div className={s.gio}>
          <label>Bắt đầu <input type="date" value={hien ? p.start : ''} disabled={!hien} onChange={(e) => doi({ start: e.target.value })} /></label>
          <label>Giờ học <input type="time" value={p.time} disabled={!hien} onChange={(e) => doi({ time: e.target.value })} /></label>
          {hien && (nhap || !plan) && <button type="button" className={`${s.the} ${s.son}`} {...im} disabled={!p.days.length || !p.start} onClick={() => { keu('canDong'); savePlan(p); setNhap(null); }}>Lưu lịch này</button>}
          {hien && nhap && plan && <button type="button" className={s.the} onClick={() => setNhap(null)}>Bỏ thay đổi</button>}
        </div>
        <ol>
          {lich.slice(0, du ? undefined : 5).map((x, i) => {
            const g = nganCua(course, course.days[i]);
            return <li key={x}><button type="button" onClick={() => onOpenDay(i + 1)}><span>{fmtDate(x)}</span><b>Bài {g.so}: {g.ten}</b><small>{xongNgay[i] ? 'đã học' : x === homNay ? 'hôm nay' : ''}</small></button></li>;
          })}
        </ol>
        {hien && (
          <div className={s.hang}>
            {lich.length > 5 && <button type="button" className={s.lienKet} aria-expanded={du} onClick={() => setDu(!du)}>{du ? 'Gấp lại' : `Xem đủ ${n} bài`}</button>}
            {plan && !nhap && <button type="button" className={s.lienKet} onClick={tai}>Thêm nhắc nhở vào Lịch của máy</button>}
          </div>
        )}
        {!loggedIn && hien && <p className={s.nho}>Đăng nhập để lịch và tiến độ theo bạn sang máy khác.</p>}
      </div>
    </section>
  );
}
