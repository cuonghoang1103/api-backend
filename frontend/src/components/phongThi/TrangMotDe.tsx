'use client';

/** Trang của MỘT đề (/exam/<id>): thông tin đề, lần trước, chọn cách làm. Liên kết cũ tới từng đề vẫn mở đúng ở đây. */
import { useEffect, useState } from 'react';
import NenTran from '@/components/common/NenTran';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useNgonNguDe } from '@/app/exam/useNgonNguDe';
import { examApi, type ExamHeader, type ExamTakingQuestion } from '@/lib/api';
import { loiCua, phongThiApi } from '@/lib/phongThi/api';
import { useAdminCheck } from '@/lib/useAdminCheck';
import { pickLang, sanitizeHtml, stripInlineColors } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import ChonCach from './ChonCach';
import { loiVeDapAn } from './ThamKhao';
import { chu, dem, diem1, ten, TEN_LOAI } from './dungChung';
import g from './goc.module.css';
import s from './ketQua.module.css';

type De = ExamHeader & { questions: ExamTakingQuestion[]; peTaiPea?: string | null; peZip?: boolean };

export default function TrangMotDe({ id }: { id: number }) {
  const [L] = useNgonNguDe();
  const t = chu(L);
  const [d, setD] = useState<De | null>(null); const [loi, setLoi] = useState<string | null>(null);
  const [luu, setLuu] = useState<boolean | null>(null); const [an, setAn] = useState(false);
  const user = useAuthStore((x) => x.user);
  const laAdmin = useAdminCheck(user?.id ? String(user.id) : null, false);
  useEffect(() => {
    let song = true;
    examApi.getForTaking(id).then((r) => { if (song) setD(r.data.data); }).catch((e) => { if (song) setLoi(loiCua(e, '')); });
    examApi.myExamBookmarks().then((r) => { if (song) setLuu(((r.data as { data: { examId: number }[] }).data ?? []).some((b) => b.examId === id)); }).catch(() => {});
    return () => { song = false; };
  }, [id]);
  const ma = d?.course?.courseCode ?? d?.course?.slug ?? '';
  const tenDe = d ? [d.course?.courseCode, ten(d.nhan, L)].filter(Boolean).join(', ') : '';
  useEffect(() => { if (tenDe) document.title = `${tenDe} | CuongThai`; }, [tenDe]);

  if (loi !== null) return <div className={g.goc}><div className={s.bao}><p role="alert" style={{ paddingTop: 30 }}>{loi || t('Chưa tải được đề. Kiểm tra mạng rồi tải lại trang.', 'Could not load this paper. Check your connection and reload.')} <Link className={g.gach} href="/exam">{t('Xem tất cả môn', 'See all courses')}</Link></p></div></div>;
  if (!d) return <div className={g.goc}><div className={s.bao}><p className={g.mo} role="status" style={{ paddingTop: 30 }}>{t('Đang tải đề', 'Loading the paper')}</p></div></div>;
  const loai = d.loai ?? d.kind; const my = d.my; const doDang = my?.inProgressId;
  return (
    <div className={`${g.goc} ${s.goc}`} data-nen-tran="trang" data-ml={L}><NenTran />
      <div className={`${s.bao} ${s.the}`}>
        <div className={s.tren}><Link className={g.lk} href={ma ? `/exam/${ma}` : '/exam'}>{d.course?.courseCode ? t(`← Môn ${ma}`, `← ${ma}`) : t('← Trang môn', '← Course page')}</Link></div>
        <div className={s.cau} style={{ marginTop: 8 }}>
          <h1 style={{ fontSize: 28, lineHeight: 1.25, fontWeight: 800 }}>{tenDe}</h1>
          <p className={g.mo} style={{ marginTop: 6 }}>{[TEN_LOAI[loai][L === 'vi' ? 0 : 1], d.ky, d.source === 'SAMPLE' ? t('đề tự soạn', 'practice paper') : t('đề thật', 'real paper'), d.code ? t(`mã ${d.code}`, `code ${d.code}`) : ''].filter(Boolean).join(', ')}</p>
          <dl className={s.dl}>
            <div><dt>{t('Thời gian', 'Time')}</dt><dd>{t(`${d.durationMinutes} phút`, `${d.durationMinutes} min`)}</dd></div>
            <div><dt>{t('Số câu', 'Questions')}</dt><dd>{d.questions.length}</dd></div>
            <div><dt>{t('Điểm đạt', 'Pass mark')}</dt><dd>{t(`từ ${diem1(d.passMark, L)}/${d.totalPoints}`, `${diem1(d.passMark, L)}/${d.totalPoints}`)}</dd></div>
            {my?.bestScore != null && <div><dt>{t('Cao nhất của bạn', 'Your best')}</dt><dd>{diem1(my.bestScore, L)}</dd></div>}
          </dl>
          {d.kind === 'FE' && loiVeDapAn(L, { soCau: d.questions.length, soDapAn: d.soDapAn, thamKhao: d.thamKhao }) && <p className={s.ghi} role="note">{loiVeDapAn(L, { soCau: d.questions.length, soDapAn: d.soDapAn, thamKhao: d.thamKhao })}</p>}
          {d.instructions && <div className={s.dan} dangerouslySetInnerHTML={{ __html: sanitizeHtml(stripInlineColors(pickLang(d.instructions, L))) }} />}
          {d.attachmentUrl && <p style={{ margin: '14px 0' }}><a className={g.phu} href={d.attachmentUrl} download>{d.attachmentName ? ten(d.attachmentName, L) : t('Tải file Given', 'Download Given files')}</a></p>}
          {doDang ? (
            <div className={s.ghi}><p style={{ marginBottom: 10 }}>{d.kind === 'FE' ? t('Bạn đang thi dở đề này. Phòng ôn cùng CuongMini mở lại sau khi bạn nộp bài.', 'You have a timed attempt in progress. The study room opens again after you submit.') : t('Bạn đang làm dở đề này.', 'You have this paper in progress.')}</p><Link className={g.chinh} href={`/exam/phong/${doDang}`}>{t('Làm tiếp', 'Resume')}</Link></div>
          ) : (
            <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
              {my?.aiInProgressId && <p className={g.mo}>{t('Bạn đang ôn dở đề này cùng CuongMini. ', 'You have a study session open. ')}<Link className={g.gach} href={`/exam/phong/${my.aiInProgressId}`}>{t('Ôn tiếp', 'Resume')}</Link></p>}
              <ChonCach L={L} ma={ma} de={{ id: d.id, nguon: 'EXAM', kind: d.kind, peType: d.peType, phut: d.durationMinutes, soCau: d.questions.length, coDapAn: d.coDapAn ?? 'DU', thamKhao: d.thamKhao, peZip: d.peZip ?? (d.kind === 'PE' && loai === 'PE' && (d.peType === 'CODE' || !!d.peTaiPea)) }} />
            </div>
          )}
          {my && my.attempts > 0 && <p style={{ marginTop: 14 }}>{t(`Đã làm ${my.attempts} lần, lần gần nhất ${my.lastScore != null ? diem1(my.lastScore, L) : 'chưa có điểm'}. `, `Taken ${dem(my.attempts, 'time')}, last score ${my.lastScore != null ? diem1(my.lastScore, L) : 'not available'}. `)}{my.lastAttemptId && <Link className={g.gach} href={`/exam/attempt/${my.lastAttemptId}`}>{t('Xem lại', 'Review')}</Link>}</p>}
          <div className={s.nut}>
            {luu !== null && <button type="button" className={g.phu} data-bat={luu} aria-pressed={luu} onClick={async () => { try { setLuu((await examApi.toggleExamBookmark(id)).data.data.bookmarked); } catch (e) { toast.error(loiCua(e, t('Chưa lưu được đề', 'Could not save the paper'), L)); } }}>{luu ? t('Đã lưu vào sổ tay', 'In your notebook') : t('Lưu vào sổ tay', 'Save to notebook')}</button>}
            {laAdmin && <button type="button" className={g.phu} onClick={async () => { try { await phongThiApi.anDe({ id, an: !an }); setAn(!an); toast.success(!an ? t('Đã ẩn đề khỏi web', 'Paper hidden') : t('Đề đã hiện lại', 'Paper visible again')); } catch (e) { toast.error(loiCua(e, t('Chưa đổi được', 'Could not change it'), L)); } }}>{an ? t('Hiện lại đề này', 'Show this paper again') : t('Ẩn đề này khỏi web', 'Hide this paper')}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
