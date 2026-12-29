'use client';

/**
 * Trang "Kế hoạch & tiến độ" chung của các khoá kiểu sách. Tệp riêng (22/12/2026, tách từ TongQuan.tsx) để CoursePage nạp
 * chậm: khoá có trang tổng quan riêng (`tongQuan`) không phải tải nó, trừ khi người học chọn giao diện cũ.
 */
import { useEffect, useRef, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { isReady } from './course';
import { dayDone, type Common } from './TongQuan';
import { buildIcs, khoiLuong, lichGoiY, schedule, tinhVe, todayIso, type Plan } from './lichHoc';
import s from './course.module.css';
import { useChu } from './chu/useChu';
import { Dam } from './chu/nen';

/* ─────────────────────────── Kế hoạch & tiến độ ─────────────────────────── */

export default function KeHoach({ course, done, scores, plan, onOpen, onOpenDay, savePlan, loggedIn }: Common & {
  onOpenDay: (n: number) => void;
  savePlan: (p: Plan | null) => void;
  loggedIn: boolean;
}) {
  const cx = useChu();
  const DAYS = course.days;
  const INTRO = course.intro;
  const [draft, setDraft] = useState<Plan>(plan ?? lichGoiY(course, todayIso()));
  const [editing, setEditing] = useState(!plan);
  // Kế hoạch về SAU lần vẽ đầu (localStorage đọc trong effect, server còn
  // chậm hơn) — lúc đó mới biết người dùng đã có lịch, nên đóng form lại.
  // Chỉ một lần: đang sửa dở thì đừng giật form khỏi tay người ta.
  const seen = useRef(!!plan);
  useEffect(() => {
    if (plan && !seen.current) {
      seen.current = true;
      setDraft(plan);
      setEditing(false);
    }
  }, [plan]);
  const dates = plan ? schedule(plan, DAYS.length) : [];
  const today = todayIso();

  const readyDays = DAYS.filter((d) => course.summary(d).ready);
  const doneDays = DAYS.filter((d) => dayDone(d, done)).length;
  const lessonsReady = DAYS.flatMap((d) => d.lessons).filter(isReady);
  const lessonsDone = lessonsReady.filter((l) => done.includes(l.id)).length;
  const scoreVals = Object.values(scores);
  const avg = scoreVals.length ? Math.round(scoreVals.reduce((a, b) => a + b, 0) / scoreVals.length) : null;

  // Buổi đang học = buổi đầu tiên chưa xong. Trễ lịch nếu ngày dự kiến của nó đã qua.
  const current = DAYS.find((d) => !dayDone(d, done)) ?? DAYS[DAYS.length - 1];
  const due = plan ? dates[current.n - 1] : null;
  const late = due ? due < today : false;

  /** Cùng cách tính với phong cách kia (lichHoc.ts). */
  const { conLai, gioMoiBai, gioChinh } = khoiLuong(course, done);
  const uoc = tinhVe(draft.days, draft.start, today, conLai);
  const [nam, thang] = uoc ? uoc.den.split('-').map(Number) : [0, 0];
  const dv = course.unit.toLowerCase();

  const downloadIcs = () => {
    if (!plan) return;
    const ics = buildIcs(
      plan,
      DAYS.map((d) => ({ n: d.n, title: d.lessons.map((l) => l.title).join(' · ') })),
      `${window.location.origin}${window.location.pathname}`,
      course.title,
      course.stage,
      cx.ics,
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = `lich-hoc-${course.stage}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  return (
    <>
      <header className={s.dayHead} data-ke-hoach>
        <div className={s.dayBadge}>
          <span className={s.dayWord}>Plan</span>
          <span className={s.dayNum}>{doneDays}</span>
        </div>
        <div className="min-w-0">
          <div className={s.dayKind}>{cx.keHoach} · {course.title}</div>
          <h1 className={s.h1}>{cx.quanLyHoc}</h1>
        </div>
      </header>

      <div className={s.statGrid}>
        <div className={s.statBox}><div className={s.statBig}>{doneDays}<span>/{DAYS.length}</span></div><div className={s.statLbl}>{cx.buoiXong(dv)}</div></div>
        <div className={s.statBox}><div className={s.statBig}>{lessonsDone}<span>/{lessonsReady.length}</span></div><div className={s.statLbl}>{cx.baiDaHoc}</div></div>
        <div className={s.statBox}><div className={s.statBig}>{avg == null ? '—' : `${avg}%`}</div><div className={s.statLbl}>{cx.diemTb}</div></div>
      </div>
      {/* 05/10/2026: thanh tính theo BÀI (trước tính theo buổi trọn vẹn — đánh dấu 1 bài thì thanh đứng im
          tới khi xong cả buổi 4–8 bài, người học tưởng hỏng). */}
      <div className={s.progressBar} title={cx.baiTren(lessonsDone, lessonsReady.length)}><span style={{ width: `${lessonsReady.length ? (lessonsDone / lessonsReady.length) * 100 : 0}%` }} /></div>
      <p className={s.quizSub} style={{ marginTop: 6 }}>
        <Dam t={cx.dangHocO(course.dayName(current.n), current.lessons.filter((l) => isReady(l) && done.includes(l.id)).length, current.lessons.filter(isReady).length, lessonsReady.length ? Math.round((lessonsDone / lessonsReady.length) * 100) : 0)} />
      </p>
      <p className={s.quizSub} style={{ marginTop: 6 }}>
        {loggedIn ? cx.luuTaiKhoan : cx.luuMay}
        {' '}{cx.daSoan(readyDays.length, DAYS.length, dv)}
      </p>

      <div className={s.nextBox} style={{ marginTop: 24 }}>
        <div className="min-w-0">
          <div className={s.nextLabel}>{late ? cx.treLich : cx.buoiTiep}</div>
          <div className={s.nextTitle}>
            {course.dayName(current.n)}{due ? ` · ${cx.ngay(due)}${due === today ? ` (${cx.homNayThuong})` : ''}` : ''}
          </div>
          {late && <div className={s.quizSub}>{cx.khongSao}</div>}
        </div>
        <button type="button" className={s.btn} onClick={() => onOpenDay(current.n)}>{cx.moBuoi(course.dayName(current.n))}</button>
      </div>

      <section className={s.gbox}>
        <div className={s.gboxTitle}>{cx.lichCuaBan}</div>
        {editing ? (
          <div className={s.planForm}>
            <label className={s.field}>
              <span>{cx.ngayBatDau}</span>
              <input type="date" className={s.input} value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
            </label>
            <div className={s.field}>
              <span>{cx.hocCacThu}</span>
              <div className="flex flex-wrap gap-1.5">
                {cx.thu.map((w, i) => {
                  const on = draft.days.includes(i);
                  return (
                    <button
                      key={w}
                      type="button"
                      className={`${s.dayToggle} ${on ? s.dayToggleOn : ''}`}
                      onClick={() => setDraft({ ...draft, days: on ? draft.days.filter((x) => x !== i) : [...draft.days, i].sort() })}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className={s.field}>
              <span>{cx.gioHoc}</span>
              <input type="time" className={s.input} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
            </label>
            <div className="flex flex-wrap gap-2" style={{ marginTop: 6 }}>
              <button
                type="button"
                className={s.btn}
                disabled={!draft.days.length || !draft.start}
                onClick={() => { savePlan(draft); setEditing(false); }}
              >
                {cx.luuKeHoach}
              </button>
              {plan && <button type="button" className={s.btnGhost} onClick={() => setEditing(false)}>{cx.huy}</button>}
            </div>
            <p className={s.quizSub}>
              {uoc ? cx.uocTinh(conLai, dv, readyDays.length < DAYS.length, uoc.moiTuan, uoc.tuan, thang, nam, gioMoiBai, gioChinh) : cx.chonMotNgay} {cx.hocDeu}
            </p>
          </div>
        ) : plan ? (
          <>
            <div className="flex flex-wrap items-center gap-2" style={{ marginBottom: 12 }}>
              <span className={s.p} style={{ margin: 0 }}>
                <Dam t={cx.lichTom(plan.days.map((d) => cx.thu[d]).join(', '), plan.time, cx.ngay(plan.start), cx.ngay(dates[dates.length - 1]))} />
              </span>
            </div>
            <div className="flex flex-wrap gap-2" style={{ marginBottom: 16 }}>
              <button type="button" className={s.btn} onClick={downloadIcs}><CalendarPlus size={16} /> {cx.themLich}</button>
              <button type="button" className={s.btnGhost} onClick={() => { setDraft(plan); setEditing(true); }}>{cx.suaLich}</button>
            </div>
            <p className={s.quizSub} style={{ marginBottom: 12 }}>
              {cx.lichMo(dates.length)}
            </p>
            <div className={s.tableWrap} style={{ margin: 0 }}>
              <table className={s.table}>
                <thead><tr><th>{course.unit}</th><th>{cx.cotNgay}</th><th>{cx.cotNoiDung}</th><th>{cx.cotTrangThai}</th></tr></thead>
                <tbody>
                  {DAYS.map((d, i) => {
                    const isDone = dayDone(d, done);
                    const date = dates[i];
                    const st = isDone ? cx.ttXong : date < today ? cx.ttTre : date === today ? cx.homNay : '';
                    return (
                      <tr key={d.n} className={s.schedRow} onClick={() => onOpenDay(d.n)}>
                        <td className={`${s.cell} ${s.cellFirst}`}>{course.shownNum ? course.shownNum(d.n) : d.n}</td>
                        <td className={s.cell} style={{ whiteSpace: 'nowrap' }}>{cx.ngay(date)}</td>
                        <td className={s.cell}>{d.lessons.map((l) => l.title).join(' · ')}</td>
                        <td className={s.cell} style={{ whiteSpace: 'nowrap' }}>
                          <span className={isDone ? s.good : st === cx.ttTre ? s.bad : st ? s.linkBtn : s.muted}>{st || '—'}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </section>

      <section className={s.gbox}>
        <div className={s.gboxTitle}>{cx.cachDung}</div>
        <ul className={s.noteList}>
          <li className={s.noteItem}><Dam t={cx.meo1} /></li>
          <li className={s.noteItem}><Dam t={cx.meo2} /></li>
          <li className={s.noteItem}><Dam t={cx.meo3} /></li>
          <li className={s.noteItem}><Dam t={cx.meo4} /></li>
        </ul>
      </section>
      <button type="button" className={s.btnGhost} style={{ marginTop: 16 }} onClick={() => onOpen(INTRO)}>{cx.docBatDau}</button>
    </>
  );
}
