'use client';

/** Kết quả một lượt: điểm, theo chương và chuẩn đầu ra, xem lại từng câu, lọc "Chỉ câu sai", đưa câu sai vào sổ tay. */
import { useEffect, useMemo, useState } from 'react';
import { useBaoKhi } from '@/components/cuongmini/gan/useBaoKhi';
import NenTran from '@/components/common/NenTran';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import ExamQuestionComments from '@/app/exam/ExamQuestionComments';
import ExamRichContent from '@/app/exam/ExamRichContent';
import { useNgonNguDe } from '@/app/exam/useNgonNguDe';
import { examApi, examMockApi } from '@/lib/api';
import { loiCua, phongThiApi, type BanChu, type LuotHoi } from '@/lib/phongThi/api';
import DaHoiCau from './DaHoiCau';
import { giaiMaThucThe, pickLang } from '@/lib/utils';
import type { MucNgu } from '@/lib/phongThi/haiNgu';
import HaiNgu, { ThanhNgu, useHaiNgu } from './HaiNgu';
import TrangDeAnh from './TrangDeAnh';
import { chiChuCai, chu, dem, diem1, ngayGio, ten, thoiLuong, type L } from './dungChung';
import { BaoSai, loiVeDapAn } from './ThamKhao';
import { tenChuong } from './TrangMotMon';
import g from './goc.module.css';
import s from './ketQua.module.css';

interface Cau {
  id: number; kind: string; points: number; prompt: string; imageUrl: string | null; options: { text: string }[] | null; correctIndexes: number[]; explanation: string | null;
  sampleSolution: string | null; expectedOutput: string | null; myAnswer: unknown; bookmarked?: boolean; bookmarkNote?: string | null; canSave?: boolean; chiAnh?: boolean; banChu?: BanChu | null;
  khongKhoiPhuc?: boolean; banCu?: boolean; suaDapAn?: boolean; chapter?: { title: string; clo: string[] };
}
interface Muc { khoa: string; ten: string; dung: number; tong: number; tiLe: number }
interface Cham { score: number; maxScore: number; percent: number; verdict: string; summary: string; criteria: { id: string; name: string; score: number; maxScore: number; comment: string }[]; suggestions: string[]; transcript?: string }
interface KetQua {
  attempt: { id: number; status: string; submittedAt: string | null; timeSpentSeconds: number; score: number | null; maxScore: number | null; passed: boolean | null; gradingMode: string; feedback: { perQuestion?: { questionId: number; correct?: boolean; grade?: Cham; ungraded?: boolean }[]; correctCount?: number; total?: number; chuaCoDapAn?: number } };
  exam: { id: number; kind: string; title: string; nhan?: string | null; ky?: string | null; deThatId?: number | null; totalPoints: number; passMark: number; thamKhao?: boolean };
  course?: { courseCode: string | null; slug: string } | null; examBookmarked?: boolean; soKhongKhoiPhuc?: number; questions: Cau[];
  mock?: { mode: string; loai: 'FE' | 'PE'; courseCode: string; cloTen: Record<string, string> } | null;
  chapterStats?: { theoChuong: Muc[]; theoClo: Muc[] } | null; cloTen?: Record<string, string>;
}
type Loc = 'tat-ca' | 'sai' | 'bo-trong' | 'luu';

export default function KetQuaThi({ luot }: { luot: number }) {
  const [L, setL] = useNgonNguDe();
  const t = chu(L);
  const router = useRouter();
  const [d, setD] = useState<KetQua | null>(null); const [loi, setLoi] = useState(false);
  const [loc, setLoc] = useState<Loc>('tat-ca');
  const [luuDe, setLuuDe] = useState(false); const [luu, setLuu] = useState<Record<number, { on: boolean; ghi: string }>>({});
  const [dangLuu, setDangLuu] = useState(false); const [daHoi, setDaHoi] = useState<Record<string, LuotHoi[]>>({}); useEffect(() => { phongThiApi.hoiCuaLuot(luot).then((r) => setDaHoi(r.data.data)).catch(() => {}); }, [luot]);
  const [dangMoOn, setDangMoOn] = useState(false); const [ngu, datNgu] = useHaiNgu();

  useEffect(() => {
    let song = true;
    examApi.getAttempt(luot).then((r) => {
      if (!song) return; const x = r.data.data as KetQua;
      if (x.attempt.status === 'IN_PROGRESS') { router.replace(`/exam/phong/${luot}`); return; }
      setD(x); setLuuDe(!!x.examBookmarked); setLuu(Object.fromEntries(x.questions.map((q) => [q.id, { on: !!q.bookmarked, ghi: q.bookmarkNote ?? '' }])));
    }).catch(() => { if (song) setLoi(true); });
    return () => { song = false; };
  }, [luot, router]);

  /* Vừa nộp xong (trong mười phút) thì CuongMini mừng hoặc động viên; mở lại bài cũ để xem thì đứng yên. */
  const diemThi = d?.attempt.score != null ? d.attempt.score / Math.max(1, d.attempt.maxScore ?? d.exam.totalPoints) : undefined; const vuaNop = !!d?.attempt.submittedAt && Math.abs(Date.now() - Date.parse(d.attempt.submittedAt)) < 600_000;
  useBaoKhi(vuaNop, 'xong', { sauNop: true, diem: diemThi });
  const ma = d ? d.mock?.courseCode ?? d.course?.courseCode ?? d.course?.slug ?? '' : '';
  const tenDe = d ? ten(d.exam.nhan || d.exam.title, L) : '';
  useEffect(() => { if (d) document.title = `${t('Kết quả', 'Result')}: ${[d.exam.nhan ? ma : '', tenDe].filter(Boolean).join(', ')} | CuongThai`; }, [d, ma, tenDe, t]);

  const tt = useMemo(() => {
    const per = new Map((d?.attempt.feedback.perQuestion ?? []).map((x) => [x.questionId, x]));
    return (d?.questions ?? []).map((q) => {
      const chon = Array.isArray(q.myAnswer) ? (q.myAnswer as number[]) : []; const x = per.get(q.id);
      const dung = q.kind === 'MCQ' ? (x?.correct ?? (q.correctIndexes.length && !q.khongKhoiPhuc ? [...chon].sort().join() === [...q.correctIndexes].sort().join() : null)) : x?.grade ? x.grade.percent >= 50 : null;
      return { q, x, chon, dung: q.correctIndexes.length || q.kind !== 'MCQ' ? dung : null, trong: q.kind === 'MCQ' && !chon.length && !q.khongKhoiPhuc };
    });
  }, [d]);

  if (loi) return <div className={g.goc}><div className={s.bao}><p role="alert" style={{ paddingTop: 30 }}>{t('Chưa tải được kết quả. Kiểm tra mạng rồi tải lại trang.', 'Could not load this result. Check your connection and reload.')} <Link className={g.gach} href="/exam?muc=lich-su">{t('Về lịch sử thi', 'Back to history')}</Link></p></div></div>;
  if (!d) return <div className={g.goc}><div className={s.bao}><p className={g.mo} role="status" style={{ paddingTop: 30 }}>{t('Đang tải kết quả', 'Loading your result')}</p></div></div>;

  const { attempt: a, exam } = d; const f = a.feedback; const thang = a.maxScore ?? exam.totalPoints; const coDiem = a.score != null; const dat = a.passed === true;
  const soSai = tt.filter((x) => x.dung === false && !x.trong).length; const soTrong = tt.filter((x) => x.trong && x.dung !== null).length; const soLuuDuoc = tt.filter((x) => x.dung === false && x.q.canSave !== false && !luu[x.q.id]?.on).length;
  const hien = tt.map((x, i) => ({ ...x, i })).filter((x) => loc === 'tat-ca' || (loc === 'sai' ? x.dung === false : loc === 'bo-trong' ? x.trong : luu[x.q.id]?.on));
  const deGoc = d.mock ? exam.deThatId : exam.id; const lai = deGoc ? `/exam/${deGoc}` : `/exam/${ma}`;

  const doiLuuDe = async () => { try { const r = await examApi.toggleExamBookmark(exam.id); setLuuDe(r.data.data.bookmarked); toast.success(r.data.data.bookmarked ? t('Đã lưu đề vào sổ tay', 'Paper saved to your notebook') : t('Đã bỏ lưu đề', 'Paper removed')); } catch (e) { toast.error(loiCua(e, t('Chưa lưu được đề', 'Could not save the paper'), L)); } };
  const doiLuuCau = async (id: number) => { try { const r = await examApi.toggleQuestionBookmark(id, luu[id]?.ghi || undefined); setLuu((x) => ({ ...x, [id]: { on: r.data.data.bookmarked, ghi: x[id]?.ghi ?? '' } })); toast.success(r.data.data.bookmarked ? t('Đã lưu câu vào sổ tay', 'Question saved') : t('Đã bỏ câu khỏi sổ tay', 'Question removed')); } catch (e) { toast.error(loiCua(e, t('Chưa lưu được câu', 'Could not save the question'), L)); } };
  const cauOn = tt.filter((x) => x.dung === false && x.q.kind === 'MCQ' && !x.q.banCu && !x.q.khongKhoiPhuc).map((x) => x.q.id).slice(0, 100);
  const onLai = async () => {
    setDangMoOn(true);
    try { router.push(`/exam/phong/${(await examMockApi.startFe(ma, { cheDo: 'cuongmini', cauIds: cauOn })).data.data.attemptId}`); }
    catch (e) { setDangMoOn(false); toast.error(loiCua(e, t('Chưa mở được phòng ôn. Thử lại nhé.', 'Could not open the study room. Please try again.'), L)); }
  };
  const luuHet = async () => {
    setDangLuu(true);
    try { const r = (await phongThiApi.luuCauSai(luot)).data.data; setLuu((x) => ({ ...x, ...Object.fromEntries(r.cauIds.map((id) => [id, { on: true, ghi: x[id]?.ghi ?? '' }])) })); toast.success(r.them ? t(`Đã đưa ${r.them} câu vào sổ tay`, `${dem(r.them, 'question')} added to your notebook`) : t('Các câu này đã có trong sổ tay', 'These are already in your notebook')); }
    catch (e) { toast.error(loiCua(e, t('Chưa lưu được. Thử lại nhé.', 'Could not save. Please try again.'), L)); } finally { setDangLuu(false); }
  };

  return (
    <div className={`${g.goc} ${s.goc}`} data-nen-tran="trang" data-ml={L}><NenTran />
      <div className={s.bao}>
        <div className={s.tren}><Link className={g.lk} href={ma ? `/exam/${ma}` : '/exam'}>{ma && d.course?.courseCode ? t(`← Môn ${ma}`, `← ${ma}`) : t('← Trang môn', '← Course page')}</Link>
          <button type="button" className={g.lk} onClick={() => setL(L === 'vi' ? 'en' : 'vi')}>{L === 'vi' ? 'Read in English' : 'Đọc bằng tiếng Việt'}</button></div>
        <header className={s.dau}>
          <div className={s.so}>{coDiem ? <>{diem1(a.score!, L)}<small> / {thang}</small></> : <span aria-hidden="true">–</span>}</div>
          <div>
            <p className={s.tt} data-dat={coDiem ? dat : undefined}>{coDiem ? (dat ? t('Đạt', 'Passed') : t('Chưa đạt', 'Not passed')) : a.status === 'EXPIRED' ? t('Hết giờ, chưa nộp bài', 'Ran out of time') : t('Chưa có điểm', 'No score')}</p>
            <h1>{[exam.nhan && d.course?.courseCode ? ma : '', tenDe, d.mock && !exam.deThatId ? '' : exam.ky].filter(Boolean).join(', ')}</h1>
            <p>{[coDiem ? t(`Đạt từ ${diem1(exam.passMark, L)}`, `Pass mark ${diem1(exam.passMark, L)}`) : '', f.correctCount != null && f.total ? t(`đúng ${f.correctCount} trên ${f.total} câu`, `${f.correctCount} of ${f.total} correct`) : '', d.mock?.mode === 'MOCK_PRACTICE' ? t('luyện', 'practice') : '', a.timeSpentSeconds ? thoiLuong(a.timeSpentSeconds, L) : '', a.submittedAt ? ngayGio(a.submittedAt, L) : ''].filter(Boolean).join(', ')}</p>
          </div>
        </header>
        <div className={s.nut}>
          <Link className={g.chinh} href={lai}>{deGoc ? t('Làm lại đề này', 'Retake this paper') : t('Tạo đề mới', 'Create a new paper')}</Link>
          {soLuuDuoc > 0 && <button type="button" className={g.phu} disabled={dangLuu} onClick={() => void luuHet()}>{dangLuu ? t('Đang lưu', 'Saving') : t(`Đưa ${soLuuDuoc} câu sai vào sổ tay`, `Save ${dem(soLuuDuoc, 'wrong answer')} to notebook`)}</button>}
          {cauOn.length > 0 && <button type="button" className={g.phu} disabled={dangMoOn} onClick={() => void onLai()}>{dangMoOn ? t('Đang mở phòng ôn', 'Opening') : t(`Ôn lại ${cauOn.length} câu sai cùng CuongMini`, `Study ${dem(cauOn.length, 'wrong answer')} with CuongMini`)}</button>}
          {!d.mock && <button type="button" className={g.phu} data-bat={luuDe} aria-pressed={luuDe} onClick={() => void doiLuuDe()}>{luuDe ? t('Đã lưu đề', 'Paper saved') : t('Lưu đề', 'Save paper')}</button>}
        </div>

        {(!!f.chuaCoDapAn || exam.thamKhao) && <p className={s.ghi} role="note">{loiVeDapAn(L, { soCau: d.questions.length, soDapAn: d.questions.length - (f.chuaCoDapAn ?? 0), thamKhao: exam.thamKhao })}{!coDiem && !!f.chuaCoDapAn ? ` ${t('Lựa chọn của bạn vẫn được lưu bên dưới.', 'Your choices are saved below.')}` : ''}</p>}
        {!!d.soKhongKhoiPhuc && <p className={s.ghi} role="note">{t(`Đề đã được cập nhật sau lượt thi này. Điểm giữ nguyên, nhưng ${d.soKhongKhoiPhuc} trên ${d.questions.length} câu không khôi phục được lựa chọn của bạn.`, `This paper was updated after you took it. Your score is unchanged, but your choices could not be restored for ${d.soKhongKhoiPhuc} of ${dem(d.questions.length, 'question')}.`)}</p>}

        {d.chapterStats && d.chapterStats.theoChuong.length > 0 && (<>
          <h2 className={s.muc}>{t('Theo chương', 'By chapter')}</h2>
          {[...d.chapterStats.theoChuong].sort((x, y) => x.tiLe - y.tiLe).map((m) => <HangMuc key={m.khoa} m={m} ten={tenChuong(m.ten, L)} />)}
          {d.chapterStats.theoClo.length > 0 && <h2 className={s.muc}>{t('Theo chuẩn đầu ra (CLO)', 'By learning outcome (CLO)')}</h2>}
          {d.chapterStats.theoClo.map((m) => { const c = (d.mock?.cloTen ?? d.cloTen ?? {})[m.khoa]; return <HangMuc key={m.khoa} m={m} ten={`${m.khoa}${c ? `: ${ten(c, L)}` : ''}`} />; })}
        </>)}

        <div style={{ marginTop: 26 }}><ThanhNgu L={L} v={ngu} dat={datNgu} coVi={false} /></div>
        <div className={s.loc} role="group" aria-label={t('Lọc câu', 'Filter questions')}>
          {([['tat-ca', t(`Tất cả ${tt.length} câu`, `All ${tt.length}`)], soSai + soTrong ? ['sai', t(`Chỉ câu sai (${tt.filter((x) => x.dung === false).length})`, `Wrong only (${tt.filter((x) => x.dung === false).length})`)] : null, soTrong ? ['bo-trong', t(`Bỏ trống (${soTrong})`, `Blank (${soTrong})`)] : null, tt.some((x) => luu[x.q.id]?.on) ? ['luu', t('Trong sổ tay', 'In notebook')] : null].filter(Boolean) as Array<[Loc, string]>)
            .map(([k, n]) => <button key={k} type="button" aria-pressed={loc === k} onClick={() => setLoc(k)}>{n}</button>)}
        </div>
        {!hien.length && <p className={g.mo} style={{ padding: '20px 0' }}>{t('Không có câu nào ở mục này.', 'Nothing here.')}</p>}
        {hien.map(({ q, x, chon, dung, i }) => (
          <article key={q.id} className={s.cau}>
            <header>
              <b data-dung={dung ?? undefined}>{t(`Câu ${i + 1}`, `Question ${i + 1}`)}{q.kind === 'MCQ' ? (q.khongKhoiPhuc ? '' : !q.correctIndexes.length ? t(', chưa có đáp án', ', no answer key') : dung ? t(', đúng', ', correct') : !chon.length ? t(', bỏ trống', ', blank') : t(', sai', ', wrong')) : `, ${t(`${q.points} điểm`, dem(q.points, 'mark'))}`}</b>
              {q.canSave !== false && <button type="button" className={g.phu} data-bat={!!luu[q.id]?.on} aria-pressed={!!luu[q.id]?.on} onClick={() => void doiLuuCau(q.id)}>{luu[q.id]?.on ? t('Đã lưu', 'Saved') : t('Lưu câu', 'Save')}</button>}
            </header>
            {q.chapter && <p className={g.mo} style={{ marginBottom: 8 }}>{tenChuong(q.chapter.title, L)}{q.chapter.clo.length ? `, ${q.chapter.clo.join(', ')}` : ''}</p>}
            <DeCau q={q} so={i + 1} L={L} muc={ngu.muc} />
            {q.kind === 'MCQ' && <PhuongAn q={q} chon={chon} L={L} muc={ngu.muc} />}
            {q.kind !== 'MCQ' && <BaiCham q={q} g0={x?.grade} boCham={!!x?.ungraded} L={L} />}
            {q.kind === 'MCQ' && q.explanation && <div className={s.gt}><h3>{t('Giải thích', 'Explanation')}</h3><HaiNgu html={q.explanation} muc={ngu.muc} loiGiai /></div>}
            {!!daHoi[q.id]?.length && <DaHoiCau L={L} ds={daHoi[q.id]} doi={(ds) => setDaHoi((y) => ({ ...y, [q.id]: ds }))} />}
            {luu[q.id]?.on && <GhiChu id={q.id} dau={luu[q.id].ghi} L={L} xong={(v) => setLuu((y) => ({ ...y, [q.id]: { on: true, ghi: v } }))} />}
            {q.canSave !== false && <div style={{ marginTop: 14 }}><BaoSai cauId={q.id} so={i + 1} tenDe={`${ma} ${tenDe}`} L={L} /><ExamQuestionComments questionId={q.id} vi={L === 'vi'} /></div>}
          </article>
        ))}
      </div>
    </div>
  );
}

function HangMuc({ m, ten: n }: { m: Muc; ten: string }) {
  return <div className={s.hang}><span>{n}</span><i aria-hidden="true"><u data-yeu={m.tiLe < 50} style={{ width: `${m.tiLe}%` }} /></i><b>{m.dung}/{m.tong}</b></div>;
}

function DeCau({ q, so, L, muc }: { q: Cau; so: number; L: L; muc: MucNgu }) {
  const t = chu(L); const [anh, setAnh] = useState(false);
  if (q.chiAnh && q.imageUrl && !q.banChu) return <TrangDeAnh url={q.imageUrl} so={so} L={L} />;
  return (<>
    <div className={s.hoi}><HaiNgu html={q.banChu?.prompt ?? q.prompt} muc={muc} /></div>
    {q.imageUrl && <p style={{ marginTop: 10 }}><button type="button" className={g.phu} aria-expanded={anh} onClick={() => setAnh((x) => !x)}>{anh ? t('Ẩn trang đề gốc', 'Hide original page') : t('Trang đề gốc', 'Original page')}</button></p>}
    {anh && q.imageUrl && <div style={{ marginTop: 10 }}><TrangDeAnh url={q.imageUrl} so={so} L={L} /></div>}
  </>);
}

function PhuongAn({ q, chon, L, muc }: { q: Cau; chon: number[]; L: L; muc: MucNgu }) {
  const t = chu(L);
  const nhac = q.khongKhoiPhuc ? t('Đề đã được cập nhật sau lượt thi này, không khôi phục được lựa chọn của bạn ở câu này.', 'This question was updated after your attempt, so your choice cannot be restored.')
    : q.banCu ? t('Câu này đã được sửa sau lượt thi. Đây là bản bạn đã làm.', 'This question has been edited since. This is the version you answered.')
      : q.suaDapAn && chon.length ? t('Đáp án của câu này đã được sửa sau lượt thi; điểm của lượt này tính theo đáp án cũ.', 'The answer key was corrected after your attempt; this attempt was scored with the old key.') : null;
  return (<>
    {nhac && <p className={g.mo} style={{ marginTop: 12 }}>{nhac}</p>}
    <div className={`${s.pa} ${chiChuCai(q) ? s.chuCai : ''}`}>
      {(q.options ?? []).map((o, i) => { const dung = q.correctIndexes.includes(i); const cua = chon.includes(i); return (
        <div key={i} data-tt={dung ? 'dung' : cua && q.correctIndexes.length ? 'sai' : undefined}><kbd>{'ABCDEFGH'[i]}</kbd>{q.banChu?.options.length === q.options?.length ? <HaiNgu html={q.banChu!.options[i]} muc={muc} inline /> : chiChuCai(q) ? <span /> : <HaiNgu html={o.text} muc={muc} inline />}<em>{[cua ? t('Bạn chọn', 'Your choice') : '', dung ? t('Đáp án đúng', 'Correct answer') : ''].filter(Boolean).join(', ')}</em></div>
      ); })}
    </div>
  </>);
}

function BaiCham({ q, g0, boCham, L }: { q: Cau; g0?: Cham; boCham: boolean; L: L }) {
  const t = chu(L); const ma = typeof q.myAnswer === 'string' ? q.myAnswer : null;
  return (<div style={{ marginTop: 14 }}>
    {g0 ? (<>
      <p><b>{diem1(g0.score, L)}/{g0.maxScore}</b>{g0.summary ? `. ${pickLang(g0.summary, L)}` : ''}</p>
      {g0.criteria?.map((c) => <div key={c.id} className={s.tc}><div><span>{ten(c.name, L)}</span><span>{c.score}/{c.maxScore}</span></div>{c.comment && <p className={g.mo}>{pickLang(c.comment, L)}</p>}</div>)}
      {g0.suggestions?.length > 0 && <div className={s.gt}><h3>{t('Nên sửa', 'To improve')}</h3><ul style={{ paddingLeft: '1.2em', listStyle: 'disc' }}>{g0.suggestions.map((x, i) => <li key={i}>{pickLang(x, L)}</li>)}</ul></div>}
      {g0.transcript && <div className={s.gt}><h3>{t('Lời bạn nói', 'What you said')}</h3><p>{g0.transcript}</p></div>}
    </>) : <p className={g.mo}>{boCham ? t('AI không chấm được câu này lúc bạn nộp, nên câu này không tính vào điểm.', 'AI could not mark this one when you submitted, so it does not count towards your score.') : t('Câu này chưa có bài chấm.', 'This one has not been marked.')}</p>}
    {ma && <details><summary className={g.lk} style={{ cursor: 'pointer' }}>{t('Bài làm của bạn', 'Your answer')}</summary><pre>{ma}</pre></details>}
    {q.sampleSolution && <details><summary className={g.lk} style={{ cursor: 'pointer' }}>{t('Đáp án mẫu', 'Model answer')}</summary><pre>{giaiMaThucThe(q.sampleSolution)}</pre></details>}
    {q.expectedOutput && <details><summary className={g.lk} style={{ cursor: 'pointer' }}>{t('Kết quả mong đợi', 'Expected output')}</summary><pre>{q.expectedOutput}</pre></details>}
  </div>);
}

function GhiChu({ id, dau, L, xong }: { id: number; dau: string; L: L; xong: (v: string) => void }) {
  const t = chu(L); const [v, setV] = useState(dau);
  return (<div><textarea className={s.ghiChu} rows={1} value={v} onChange={(e) => setV(e.target.value)} aria-label={t('Ghi chú của bạn', 'Your note')} placeholder={t('Ghi chú: vì sao câu này khó nhớ', 'Note: why is this one tricky?')} />
    {v.trim() !== dau.trim() && <button type="button" className={g.phu} style={{ marginTop: 8 }} onClick={async () => { try { await examApi.updateQuestionBookmarkNote(id, v); xong(v); toast.success(t('Đã lưu ghi chú', 'Note saved')); } catch (e) { toast.error(loiCua(e, t('Chưa lưu được ghi chú', 'Could not save the note'), L)); } }}>{t('Lưu ghi chú', 'Save note')}</button>}</div>);
}
