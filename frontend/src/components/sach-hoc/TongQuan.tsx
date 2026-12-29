'use client';

import { useState } from 'react';
import { Check, Volume2, PlayCircle } from 'lucide-react';
import { isReady, type Course } from './course';
import type { Day, Lesson } from './types';
import { Inline } from './Blocks';
import {schedule, todayIso, type Plan } from './useTienDo';
import { play } from './audio';
import { NhomHocList } from './NhomHocList';
import { khongLapNhan, mucHocTiep, xepNhomHoc } from './nhomHoc';
import s from './course.module.css';
import { useChu } from './chu/useChu';

export type Common = {
  course: Course;
  done: string[];
  scores: Record<string, number>;
  plan: Plan | null;
  onOpen: (l: Lesson) => void;
};

/** Buổi n đã học xong khi mọi bài CÓ NỘI DUNG của nó đã đánh dấu xong. */
export function dayDone(d: Day, done: string[]) {
  const ready = d.lessons.filter(isReady);
  return ready.length > 0 && ready.every((l) => done.includes(l.id));
}

/* ─────────────────────────── Tổng quan một buổi ─────────────────────────── */

export function TongQuanBuoi({ course, day, done, scores, plan, onOpen, onAskDay }: Common & { day: Day; onAskDay: () => void }) {
  const cx = useChu();
  const DAYS = course.days;
  const INTRO = course.intro;
  // Tóm tắt lấy từ mục lục (manifest) — không cần tải nội dung buổi.
  const sum = course.summary(day);
  const date = plan ? schedule(plan, DAYS.length)[day.n - 1] : null;
  const lessons = day.n === 1 ? [INTRO, ...day.lessons] : day.lessons;
  // Nhóm HỌC (29/11/2026, chung với app iOS — nhomHoc.ts) thắng nhóm cũ `nhomMuc`; khoá không khai ⇒ như cũ.
  const nhomHoc = xepNhomHoc(lessons, course.nhomHoc);
  const [nhomMo, setNhomMo] = useState<Record<string, boolean>>({});
  const nhom = nhomHoc || day.n === 1 ? null : course.nhomMuc?.(day.lessons) ?? null;
  const tiep = nhomHoc ? mucHocTiep(nhomHoc, done, isReady) : null;
  // "Học tiếp" đi theo thứ tự nhóm (cốt lõi trước), không theo thứ tự ghép tệp.
  const firstTodo = nhomHoc ? tiep?.lesson : (nhom ? nhom.flatMap((n) => n.lessons) : lessons).find((l) => isReady(l) && !done.includes(l.id));

  return (
    <>
      <header className={s.dayHead}>
        <div className={s.dayBadge}>
          <span className={s.dayWord}>{course.badgeWord}</span>
          <span className={s.dayNum}>{course.dayNum(day.n)}</span>
        </div>
        <div className="min-w-0">
          <div className={s.dayKind}>{cx.tongQuanNhan}</div>
          <h1 className={s.h1}>{course.dayName(day.n)}</h1>
        </div>
      </header>
      <div className={s.goal}>
        <b>{cx.buoiGom}</b> {cx.buoiGomDs(sum.grammar.length, sum.vocab.length, sum.skills.length, sum.quizzes.length, sum.minutes)}
        {date && <> {cx.lichHoc} <b>{cx.ngay(date)}</b>{date === todayIso() ? ` (${cx.homNayThuong})` : ''}.</>}
      </div>

      {!sum.ready ? (
        <div className={s.soonBox}>
          {cx.dangSoan}
        </div>
      ) : (
        <>
          {firstTodo && (
            <div className={s.nextBox}>
              <div className="min-w-0">
                <div className={s.nextLabel}>{cx.hocTiep}{tiep ? <> · <span className={s.emo} aria-hidden>{tiep.nhom.bieuTuong} </span>{tiep.nhom.ten}</> : null}</div>
                <div className={s.nextTitle}>{khongLapNhan(course.label(firstTodo.kind), firstTodo.title)}<Inline text={firstTodo.title} /></div>
              </div>
              <button type="button" className={s.btn} onClick={() => onOpen(firstTodo)}>
                <PlayCircle size={16} /> {cx.vaoHoc}
              </button>
            </div>
          )}

          {(() => {
            const lt = course.videoLoTrinh?.(day.lessons, day.n) ?? [];
            if (!lt.length) return null;
            const tongGiay = lt.reduce((a, g) => a + g.videos.reduce((b, v) => b + (v.giay ?? 0), 0), 0);
            const tongSo = lt.reduce((a, g) => a + g.videos.length, 0);
            let so = 0;
            return (
              <section className={s.gbox}>
                <div className={s.gboxTitle}><span className={s.emo} aria-hidden>🎬 </span>{cx.hocVideo(tongSo, Math.round(tongGiay / 60))}</div>
                <p className={s.quizSub} style={{ marginBottom: 8 }}>{cx.videoMo}</p>
                {lt.map((g) => (
                  <div key={g.ten} style={{ marginBottom: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{g.ten}</div>
                    <div className={s.quizSub} style={{ marginBottom: 4 }}>{g.mota}</div>
                    <div className={s.checklist}>
                      {g.videos.map((v) => {
                        so++;
                        const l = lessons.find((x) => x.id === v.lessonId) ?? course.extras?.find((x) => x.id === v.lessonId);
                        return (
                          <button key={v.id} type="button" className={s.checkRow} onClick={() => l && onOpen(l)} disabled={!l}>
                            <span className={s.tocDot} style={{ fontSize: 10, fontWeight: 700, display: 'grid', placeItems: 'center' }}>{so}</span>
                            <span className="min-w-0 flex-1 text-left">
                              <span className={s.tocKind}>{v.giay ? cx.phut(Math.round(v.giay / 60)) : 'video'}</span>
                              {v.tieuDe}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </section>
            );
          })()}

          <section className={s.gbox}>
            <div className={s.gboxTitle}>{cx.cacBaiBuoi}</div>
            {(() => {
              const hang = (l: Lesson, so?: number) => {
                const isDone = done.includes(l.id);
                return (
                  <button key={l.id} type="button" className={s.checkRow} onClick={() => onOpen(l)} disabled={!isReady(l)}>
                    <span className={`${s.tocDot} ${isDone ? s.tocDotDone : ''} ${so != null && !isDone ? s.tocDotSo : ''}`}>{isDone ? <Check size={11} strokeWidth={3} /> : so ?? null}</span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className={s.tocKind}>{course.label(l.kind)} · ~{cx.phut(l.minutes)}</span>
                      <Inline text={l.title} />
                    </span>
                  </button>
                );
              };
              if (nhomHoc) {
                return (
                  <NhomHocList nhom={nhomHoc} done={done} moKey={`tq${day.n}`} mo={nhomMo} setMo={setNhomMo} renderItem={(l, so) => hang(l, so)} />
                );
              }
              if (!nhom) return <div className={s.checklist}>{lessons.map((l) => hang(l))}</div>;
              return nhom.map((n) => (
                <details key={n.key} open={!!n.batDau} className={s.tqNhom}>
                  <summary className={s.tqNhomHead}>
                    <b>{n.ten}</b>{n.batDau ? <em> — ★ {cx.batDauDayThuong}</em> : null}
                    <small> · {cx.mucTren(n.lessons.filter((l) => done.includes(l.id)).length, n.lessons.length)}</small>
                  </summary>
                  <p className={s.tocNhomMota}>{n.mota}</p>
                  <div className={s.checklist}>{n.lessons.map((l) => hang(l))}</div>
                </details>
              ));
            })()}
          </section>

          {sum.grammar.length > 0 && (
            <section className={s.gbox}>
              <div className={s.gboxTitle}>{cx.nguPhapBuoi}</div>
              <ul className={s.noteList}>
                {sum.grammar.map((g, i) => <li key={i} className={s.noteItem}>{g}</li>)}
              </ul>
            </section>
          )}

          {sum.vocab.length > 0 && (
            <section className={s.gbox}>
              <div className={s.gboxTitle}>{cx.tuVungBuoi(sum.vocab.length)}</div>
              <p className={s.quizSub} style={{ marginBottom: 10 }}>{cx.tuVungMo}</p>
              <div className={s.wordGrid}>
                {sum.vocab.map((v) => (
                  <button key={v.w} type="button" className={s.wordChip} onClick={() => play({ text: v.w })} aria-label={cx.ngheTu(v.w.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), v.vi)} title={cx.bamNghe}>
                    <Volume2 size={14} className={s.wordChipLoa} aria-hidden />
                    <span className={s.wordChipChu}>
                      <b><Inline text={v.w} /></b>
                      <span className={s.wordChipNghia}>{v.vi}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {sum.quizzes.length > 0 && (
            <section className={s.gbox}>
              <div className={s.gboxTitle}>{cx.baiTapDiem}</div>
              <div className={s.checklist}>
                {sum.quizzes.map((q) => {
                  const sc = scores[q.id];
                  const l = lessons.find((x) => x.id === q.lessonId);
                  return (
                    <button key={q.id} type="button" className={s.checkRow} onClick={() => l && onOpen(l)}>
                      <span className="min-w-0 flex-1 text-left">
                        <Inline text={q.title} />
                        <span className={s.tocKind}>{cx.soCau(q.count)}</span>
                      </span>
                      <span className={sc == null ? s.muted : sc >= 80 ? s.good : s.bad} style={{ fontWeight: 600, fontSize: 14 }}>
                        {sc == null ? cx.chuaLam : `${sc}%`}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className={s.quizSub} style={{ marginTop: 10 }}>{cx.duoi80}</p>
            </section>
          )}

          <div className={s.nextBox} style={{ marginTop: 28 }}>
            <div className="min-w-0">
              <div className={s.nextTitle}>{cx.tuKiemBuoi}</div>
              <div className={s.quizSub}>{cx.giaSuRa(day.n)}</div>
            </div>
            <button type="button" className={s.btnGhost} onClick={onAskDay}>{cx.hoiGiaSu}</button>
          </div>
        </>
      )}
    </>
  );
}
