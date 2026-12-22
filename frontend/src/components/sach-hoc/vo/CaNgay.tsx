'use client';

/** Tab đầu của một buổi: học tiếp ở đâu, có những phần nào, từ và ngữ pháp hôm nay, điểm từng bài tập, phần luyện. */
import { useEffect, useState, type ReactNode } from 'react';
import { isReady } from '../course';
import type { Lesson } from '../types';
import { Inline } from '../Blocks';
import { play } from '../audio';
import { fmtDate, schedule } from '../lichHoc';
import { demDaLam } from '../nhoBaiLam';
import { chiaTrang, demBenTrong, trangCuaKhoi } from './chiaTrang';
import { ghiTruyVan } from '../moiTruong';
import type { Ao, VoBaiProps } from './kieu';
import s from './vo.module.css';

const bo = (t: string) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

export function CaNgay({ ao, course, day, noiDung, done, scores, plan, sanSang, onMoBai, onTuKiem, onMoBaiTap, onSach, cacBai, luyen }: VoBaiProps & { ao: Ao; cacBai: Lesson[]; luyen: ReactNode }) {
  const sum = course.summary(day);
  const tenPhan = (l: Lesson) => ao.tenPhan?.(course, l) ?? course.label(l.kind);
  /** "Ngày" ⇒ hôm nay · ngày sau; "Bài" ⇒ của bài · bài sau. */
  const theoNgay = course.unit === 'Ngày';
  const { ten, lang, nghia } = ao.tenNgay(course, day);
  const ngay = plan && sanSang ? schedule(plan, course.days.length)[day.n - 1] : null;
  const tiep = cacBai.find((l) => !done.includes(l.id)) ?? null;
  const daHoc = cacBai.filter((l) => done.includes(l.id)).length;
  const kyNang = sum.skills.length;
  const diemBai = (l: Lesson) => {
    const d = sum.quizzes.filter((q) => q.lessonId === l.id && scores[q.id] != null).map((q) => scores[q.id]);
    return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : null;
  };
  const coYeu = sum.quizzes.some((q) => scores[q.id] != null && scores[q.id] < 80);
  /** Bài chưa có điểm nhưng đang làm dở trên máy này ⇒ "Đang làm 2/10". Đọc localStorage nên chỉ sau lần vẽ đầu. */
  const [dangLam, setDangLam] = useState<Record<string, number>>({});
  useEffect(() => {
    const ra: Record<string, number> = {};
    for (const l of noiDung ?? []) for (const b of l.blocks ?? []) if ('id' in b && 'items' in b && b.id) ra[b.id] = demDaLam(course.storageKey, b.id, b.items);
    setDangLam(ra);
  }, [noiDung, course.storageKey]);
  /** Mở đúng trang của một điểm ngữ pháp: ghi ?trang= rồi mới mở bài, vỏ đọc lại lúc đổi bài. */
  const moNguPhap = (g: string) => {
    for (const l of noiDung ?? day.lessons) {
      const i = (l.blocks ?? []).findIndex((b) => b.t === 'h' && b.text.replace(/^\d+\.\s*/, '') === g);
      if (i < 0) continue;
      const t = trangCuaKhoi(chiaTrang(l.blocks!), i);
      onMoBai(l);
      if (t > 0) ghiTruyVan((q) => q.set('trang', String(t + 1)));
      return;
    }
  };
  const Bia = ao.Bia;
  const intro = day.n === 1 && isReady(course.intro) ? course.intro : null;

  return (
    <>
      <header className={s.bia}>
        {Bia && <div aria-hidden><Bia course={course} day={day} /></div>}
        <div>
          <p className={s.nhom}>{course.title} · {course.dayName(day.n)}</p>
          <h1 lang={lang}>{ten}</h1>
          {nghia && <p className={s.nghiaTen}>{nghia}</p>}
          <p className={s.dich}>
            {[sum.grammar.length && `${sum.grammar.length} điểm ngữ pháp`, sum.vocab.length && `${sum.vocab.length} từ và cụm từ`, kyNang && `${kyNang} bài kỹ năng`, sum.quizzes.length && `${sum.quizzes.length} bài tập`].filter(Boolean).join(', ')}. Khoảng {sum.minutes} phút.
            {ngay && <> Lịch học: <b>{fmtDate(ngay)}</b>.</>}
          </p>
        </div>
      </header>
      <div className={s.hocTiep}>
        <button type="button" className={`${s.nhan} ${s.do} ${s.toNut}`} onClick={() => onMoBai(tiep ?? cacBai[0])}>
          {tiep ? `${daHoc ? 'Học tiếp' : 'Bắt đầu'}: ${tenPhan(tiep)}, ${tiep.minutes} phút` : 'Ôn lại từ đầu'}
        </button>
        {intro && <button type="button" className={s.nut} onClick={() => onMoBai(intro)}>Mới vào khoá? {intro.title}</button>}
      </div>

      <ol className={s.phan}>
        {cacBai.map((l, i) => {
          const nd = noiDung?.find((x) => x.id === l.id)?.blocks;
          const d = diemBai(l);
          return (
            <li key={l.id}>
              <button type="button" data-nay={tiep?.id === l.id || undefined} onClick={() => onMoBai(l)}>
                {ao.hanPhan ? <b className={s.phanSo} lang={course.lang}>{ao.hanPhan(course, l)}</b> : <b className={s.phanSo}>{i + 1}</b>}
                <span className={s.phanChu}>
                  <strong>{tenPhan(l)}</strong>
                  <span><Inline text={l.title} /></span>
                  <span>{nd ? demBenTrong(nd, course.videos?.[l.id]?.length ?? 0) : '\u00a0'}</span>
                </span>
                <span className={s.phanTt}>
                  {l.minutes} phút
                  <small>{done.includes(l.id) ? 'Đã học' : tiep?.id === l.id ? 'Học tiếp ở đây' : 'Chưa học'}</small>
                  {d != null && <small data-yeu={d < 80 || undefined}>Điểm {d}%{d < 80 ? ', nên làm lại' : ''}</small>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {sum.grammar.length > 0 && (
        <section className={s.luoiMuc}>
          <h3>Ngữ pháp {theoNgay ? 'hôm nay' : 'của bài'}</h3>
          <div>{sum.grammar.map((g) => <button key={g} type="button" onClick={() => moNguPhap(g)}><b><Inline text={g} /></b></button>)}</div>
        </section>
      )}
      {sum.vocab.length > 0 && (
        <section className={s.luoiMuc}>
          <h3>{sum.vocab.length} từ {theoNgay ? 'hôm nay' : 'của bài'}, chạm để nghe</h3>
          <div>
            {sum.vocab.map((v) => (
              <button key={v.w} type="button" onClick={() => play({ text: v.w })} aria-label={`Nghe từ ${bo(v.w)}: ${v.vi}`}>
                <b lang={course.lang}><Inline text={v.w} /></b><small>{v.vi}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      {luyen}
      {sum.quizzes.length > 0 && (
        <section className={s.diemMuc}>
          <h3>Tự kiểm tra</h3>
          <ul>
            {sum.quizzes.map((q) => {
              const d = scores[q.id];
              return (
                <li key={q.id}>
                  <button type="button" onClick={() => onMoBaiTap(q.lessonId, q.id)}>
                    <span><Inline text={q.title} /> <small>{q.count} câu</small></span>
                    <b data-kq={d == null ? undefined : d < 80 ? 'yeu' : 'tot'}>{d == null ? (dangLam[q.id] ? `Đang làm ${Math.min(dangLam[q.id], q.count)}/${q.count}` : 'Chưa làm') : d < 80 ? `${d}%, làm lại` : `${d}%, đạt`}</b>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <div className={s.latTrang}>
        <p>{coYeu ? `Có bài dưới 80%. Làm lại bài đó trước khi sang ${course.unit.toLowerCase()} sau nhé.` : `Phần nào dưới 80% thì nên làm lại trước khi sang ${course.unit.toLowerCase()} sau.`}</p>
        <button type="button" className={s.nut} onClick={onTuKiem}>Tự kiểm tra cả buổi với CuongMini</button>
        <button type="button" className={s.nut} onClick={onSach}>Bản sách cả {course.dayName(day.n).toLowerCase()} (in được)</button>
      </div>
    </>
  );
}
