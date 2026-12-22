'use client';

/**
 * Trang "Kế hoạch & tiến độ" chung của các khoá kiểu sách. Tệp riêng (22/12/2026, tách từ TongQuan.tsx) để CoursePage nạp
 * chậm: khoá có trang tổng quan riêng (`tongQuan`) không phải tải nó, trừ khi người học chọn giao diện cũ.
 */
import { useEffect, useRef, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { isReady } from './course';
import { dayDone, type Common } from './TongQuan';
import { buildIcs, fmtDate, khoiLuong, lichGoiY, schedule, tinhVe, todayIso, WEEKDAYS, type Plan } from './lichHoc';
import s from './course.module.css';

/* ─────────────────────────── Kế hoạch & tiến độ ─────────────────────────── */

export default function KeHoach({ course, done, scores, plan, onOpen, onOpenDay, savePlan, loggedIn }: Common & {
  onOpenDay: (n: number) => void;
  savePlan: (p: Plan | null) => void;
  loggedIn: boolean;
}) {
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
  const { conLai, gioMoiBai } = khoiLuong(course, done);
  const uoc = tinhVe(draft.days, draft.start, today, conLai);
  const [nam, thang] = uoc ? uoc.den.split('-').map(Number) : [0, 0];
  const dv = course.unit.toLowerCase();
  const soVn = (n: number) => String(n).replace('.', ',');

  const downloadIcs = () => {
    if (!plan) return;
    const ics = buildIcs(
      plan,
      DAYS.map((d) => ({ n: d.n, title: d.lessons.map((l) => l.title).join(' · ') })),
      `${window.location.origin}${window.location.pathname}`,
      course.title,
      course.stage,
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
          <div className={s.dayKind}>Kế hoạch & tiến độ · {course.title}</div>
          <h1 className={s.h1}>Quản lý việc học</h1>
        </div>
      </header>

      <div className={s.statGrid}>
        <div className={s.statBox}><div className={s.statBig}>{doneDays}<span>/{DAYS.length}</span></div><div className={s.statLbl}>buổi đã xong</div></div>
        <div className={s.statBox}><div className={s.statBig}>{lessonsDone}<span>/{lessonsReady.length}</span></div><div className={s.statLbl}>bài đã học (bài đã có)</div></div>
        <div className={s.statBox}><div className={s.statBig}>{avg == null ? '—' : `${avg}%`}</div><div className={s.statLbl}>điểm bài tập trung bình</div></div>
      </div>
      {/* 05/10/2026: thanh tính theo BÀI (trước tính theo buổi trọn vẹn — đánh dấu 1 bài thì thanh đứng im
          tới khi xong cả buổi 4–8 bài, người học tưởng hỏng). */}
      <div className={s.progressBar} title={`${lessonsDone}/${lessonsReady.length} bài`}><span style={{ width: `${lessonsReady.length ? (lessonsDone / lessonsReady.length) * 100 : 0}%` }} /></div>
      <p className={s.quizSub} style={{ marginTop: 6 }}>
        Đang học {course.dayName(current.n)}: <b>{current.lessons.filter((l) => isReady(l) && done.includes(l.id)).length}/{current.lessons.filter(isReady).length}</b> bài · cả khoá <b>{lessonsReady.length ? Math.round((lessonsDone / lessonsReady.length) * 100) : 0}%</b>.
      </p>
      <p className={s.quizSub} style={{ marginTop: 6 }}>
        {loggedIn ? 'Tiến độ lưu vào tài khoản — mở trên laptop hay iPad đều thấy như nhau.' : 'Đăng nhập để tiến độ đồng bộ giữa laptop và iPad. Hiện chỉ lưu trên trình duyệt này.'}
        {' '}Đã soạn xong {readyDays.length}/{DAYS.length} buổi.
      </p>

      <div className={s.nextBox} style={{ marginTop: 24 }}>
        <div className="min-w-0">
          <div className={s.nextLabel}>{late ? 'Bạn đang trễ lịch' : 'Buổi tiếp theo'}</div>
          <div className={s.nextTitle}>
            {course.dayName(current.n)}{due ? ` · ${fmtDate(due)}${due === today ? ' (hôm nay)' : ''}` : ''}
          </div>
          {late && <div className={s.quizSub}>Không sao cả — học tiếp buổi này hôm nay, lịch các buổi sau giữ nguyên nhịp.</div>}
        </div>
        <button type="button" className={s.btn} onClick={() => onOpenDay(current.n)}>Mở {course.dayName(current.n).toLowerCase()}</button>
      </div>

      <section className={s.gbox}>
        <div className={s.gboxTitle}>Lịch học của bạn</div>
        {editing ? (
          <div className={s.planForm}>
            <label className={s.field}>
              <span>Ngày bắt đầu</span>
              <input type="date" className={s.input} value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
            </label>
            <div className={s.field}>
              <span>Học vào các thứ</span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((w, i) => {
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
              <span>Giờ học</span>
              <input type="time" className={s.input} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
            </label>
            <div className="flex flex-wrap gap-2" style={{ marginTop: 6 }}>
              <button
                type="button"
                className={s.btn}
                disabled={!draft.days.length || !draft.start}
                onClick={() => { savePlan(draft); setEditing(false); }}
              >
                Lưu kế hoạch
              </button>
              {plan && <button type="button" className={s.btnGhost} onClick={() => setEditing(false)}>Huỷ</button>}
            </div>
            <p className={s.quizSub}>
              {uoc ? `Còn ${conLai} ${dv}${readyDays.length < DAYS.length ? ' đang có nội dung' : ''}. Học ${uoc.moiTuan} ${dv} mỗi tuần thì còn khoảng ${uoc.tuan} tuần, tầm tháng ${thang}/${nam}. Một ${dv} trung bình khoảng ${soVn(gioMoiBai)} giờ nếu học hết mọi mục, tức khoảng ${soVn(gioMoiBai * uoc.moiTuan)} giờ mỗi tuần.` : 'Chọn ít nhất một ngày để thấy thời gian cần học.'} Học đều quan trọng hơn học nhiều.
            </p>
          </div>
        ) : plan ? (
          <>
            <div className="flex flex-wrap items-center gap-2" style={{ marginBottom: 12 }}>
              <span className={s.p} style={{ margin: 0 }}>
                Học <b>{plan.days.map((d) => WEEKDAYS[d]).join(', ')}</b> lúc <b>{plan.time}</b>, bắt đầu {fmtDate(plan.start)}. Dự kiến xong: <b>{fmtDate(dates[dates.length - 1])}</b>.
              </span>
            </div>
            <div className="flex flex-wrap gap-2" style={{ marginBottom: 16 }}>
              <button type="button" className={s.btn} onClick={downloadIcs}><CalendarPlus size={16} /> Thêm nhắc nhở vào Lịch</button>
              <button type="button" className={s.btnGhost} onClick={() => { setDraft(plan); setEditing(true); }}>Sửa lịch</button>
            </div>
            <p className={s.quizSub} style={{ marginBottom: 12 }}>
              Nút trên tải một file lịch: mở nó trên Mac hoặc iPad là {dates.length} buổi vào app Lịch, mỗi buổi nhắc trước 10 phút, kể cả khi không mở web.
            </p>
            <div className={s.tableWrap} style={{ margin: 0 }}>
              <table className={s.table}>
                <thead><tr><th>{course.unit}</th><th>Ngày</th><th>Nội dung</th><th>Trạng thái</th></tr></thead>
                <tbody>
                  {DAYS.map((d, i) => {
                    const isDone = dayDone(d, done);
                    const date = dates[i];
                    const st = isDone ? 'Xong' : date < today ? 'Trễ' : date === today ? 'Hôm nay' : '';
                    return (
                      <tr key={d.n} className={s.schedRow} onClick={() => onOpenDay(d.n)}>
                        <td className={`${s.cell} ${s.cellFirst}`}>{course.shownNum ? course.shownNum(d.n) : d.n}</td>
                        <td className={s.cell} style={{ whiteSpace: 'nowrap' }}>{fmtDate(date)}</td>
                        <td className={s.cell}>{d.lessons.map((l) => l.title).join(' · ')}</td>
                        <td className={s.cell} style={{ whiteSpace: 'nowrap' }}>
                          <span className={isDone ? s.good : st === 'Trễ' ? s.bad : st ? s.linkBtn : s.muted}>{st || '—'}</span>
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
        <div className={s.gboxTitle}>Cách dùng khoá cho hiệu quả</div>
        <ul className={s.noteList}>
          <li className={s.noteItem}>Mỗi buổi: mở <b>Tổng quan buổi</b> → học lần lượt từng bài → làm Homework → xem điểm.</li>
          <li className={s.noteItem}>Bài tập dưới <b>80%</b>: làm lại sau 1 ngày. Lặp lại cách quãng giúp nhớ lâu hơn học dồn.</li>
          <li className={s.noteItem}>Trước mỗi buổi mới, dành 5 phút ôn <b>từ vựng buổi trước</b> ở trang tổng quan của nó.</li>
          <li className={s.noteItem}>Không hiểu thì hỏi <b>gia sư</b> ngay trên trang, đừng để dồn sang buổi sau.</li>
        </ul>
      </section>
      <button type="button" className={s.btnGhost} style={{ marginTop: 16 }} onClick={() => onOpen(INTRO)}>Đọc phần Bắt đầu tại đây</button>
    </>
  );
}
