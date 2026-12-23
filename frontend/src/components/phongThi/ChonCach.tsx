'use client';

/** Chọn cách làm MỘT đề có sẵn rồi vào phòng thi. Dùng ở hộp "Thi" trên trang môn và ở trang riêng của đề (/exam/<id>). */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { examApi, examMockApi } from '@/lib/api';
import { loiCua } from '@/lib/phongThi/api';
import { useAuthStore } from '@/store/authStore';
import { BtOn, BtThi } from './bia';
import { chu, type L } from './dungChung';
import g from './goc.module.css';
import s from './trangMotMon.module.css';

export interface DeChon {
  id: number; nguon: 'EXAM' | 'CODELAB'; kind: 'FE' | 'PE'; peType: string | null; phut: number; soCau: number | null;
  coDapAn: 'DU' | 'MOT_PHAN' | 'KHONG'; thamKhao?: boolean; peZip: boolean; coMayCham?: boolean;
}
export type Cach = 'thi' | 'luyen' | 'cuongmini' | 'ai';

export default function ChonCach({ de, ma, L, nutPhu, dau }: { de: DeChon; ma: string; L: L; nutPhu?: React.ReactNode; /** Lối đã bấm ở danh sách đề. */ dau?: Cach }) {
  const t = chu(L);
  const router = useRouter();
  const dangNhap = useAuthStore((x) => x.isAuthenticated);
  const [dangMo, setDangMo] = useState(false);
  const [dao, setDao] = useState(false);
  useEffect(() => { try { setDao(localStorage.getItem('exam.daoThuTu') === '1'); } catch { /* chế độ riêng tư */ } }, []);

  const dsCach: Array<[Cach, string, string]> = [];
  const phut = t(`${de.phut} phút`, `${de.phut} min`);
  if (de.kind === 'FE') {
    if (de.coDapAn !== 'KHONG') dsCach.push(['thi', t('Thi như thật', 'Real exam'), t(`${phut}, chỉ đề và ô A, B, C, D. Xem đáp án sau khi nộp.`, `${phut}, just the paper and A, B, C, D. Answers after you submit.`)]);
    dsCach.push(['cuongmini', t('Ôn cùng CuongMini', 'Study with CuongMini'), t(`Đề tiếng Anh kèm tiếng Việt, hỏi AI từng câu, xem đáp án${de.thamKhao ? ' tham khảo' : ''} ngay.${de.coDapAn === 'KHONG' ? ' Đề chưa đủ đáp án nên chưa thi lấy điểm được.' : ' Không tính giờ.'}`, `English with Vietnamese, ask AI about any question, see the ${de.thamKhao ? 'reference ' : ''}answer at once.${de.coDapAn === 'KHONG' ? ' Not enough answers yet for a scored exam.' : ' Untimed.'}`)]);
  } else if (de.peZip || de.nguon === 'CODELAB') {
    dsCach.push(['thi', t(`Thi như thật, ${phut}`, `Real exam, ${phut}`), t('Làm trên máy, nộp một file .zip, tự chấm theo tiêu chí', 'Work on your machine, hand in one .zip, mark it with the rubric')]);
    dsCach.push(['luyen', t('Luyện, không tính giờ', 'Practise, untimed'), de.coMayCham ? t('Có máy chấm chạy trong trình duyệt', 'With a grader that runs in your browser') : t('Vẫn nộp .zip và tự chấm theo tiêu chí', 'Same .zip hand-in and rubric')]);
    if (de.nguon === 'EXAM' && de.peType === 'CODE') dsCach.push(['ai', t(`Thi, AI chấm điểm, ${phut}`, `Exam marked by AI, ${phut}`), t('Nộp .zip, AI đọc mã và cho điểm từng câu', 'Hand in a .zip, AI reads the code and marks each task')]);
    if (de.nguon === 'EXAM' && de.peType === 'WRITE') dsCach.push(['cuongmini', t('Gõ bài trên trang', 'Type your answer here'), t('Không tính giờ, AI chấm theo tiêu chí', 'Untimed, marked by AI with the rubric')]);
  } else {
    const noi = de.peType === 'SPEAK';
    dsCach.push(['thi', t(`Thi như thật, ${phut}`, `Real exam, ${phut}`), noi ? t('Thu âm từng câu, AI chấm nội dung và phát âm', 'Record each answer, AI marks content and pronunciation') : t('Viết bài trên trang, AI chấm theo tiêu chí', 'Write on the page, marked by AI with the rubric')]);
    dsCach.push(['cuongmini', t('Luyện, không tính giờ', 'Practise, untimed'), t('Vẫn được AI chấm khi nộp', 'Still marked by AI when you submit')]);
  }
  const [cach, setCach] = useState<Cach>(dsCach.some(([k]) => k === dau) ? dau! : dsCach[0][0]);
  const coDao = de.kind === 'FE' && cach !== 'luyen' && (de.soCau ?? 0) > 1;

  const vao = async () => {
    if (!dangNhap) { router.push(`/login?callbackUrl=${encodeURIComponent(de.nguon === 'EXAM' ? `/exam/${de.id}` : `/exam/${ma}?the=pe`)}`); return; }
    setDangMo(true);
    try {
      let luot: number;
      if (de.kind === 'FE' && cach === 'luyen') luot = (await examMockApi.startFe(ma, { deId: de.id, cheDo: 'luyen' })).data.data.attemptId;
      else if (de.nguon === 'CODELAB' || (de.peZip && (cach === 'thi' || cach === 'luyen'))) luot = (await examMockApi.startPe(ma, { ...(de.nguon === 'CODELAB' ? { exerciseId: de.id } : { examId: de.id }), cheDo: cach === 'luyen' ? 'luyen' : 'thi' })).data.data.attemptId;
      else {
        if (coDao) try { localStorage.setItem('exam.daoThuTu', dao ? '1' : '0'); } catch { /* bỏ qua */ }
        luot = (await examApi.start(de.id, { ...(cach === 'cuongmini' ? { aiAssisted: true } : {}), ...(coDao && dao ? { daoThuTu: true } : {}) })).data.data.attemptId;
      }
      router.push(`/exam/phong/${luot}`);
    } catch (e) { setDangMo(false); toast.error(loiCua(e, t('Chưa mở được đề. Thử lại nhé.', 'Could not open the paper. Please try again.'), L)); }
  };

  return (
    <>
      <div className={`${s.cds} ${de.kind === 'FE' && dsCach.length === 2 ? s.doi : ''}`} role="group" aria-label={t('Cách làm', 'Mode')}>
        {dsCach.map(([k, a, b], i) => <button key={k} type="button" data-dau={i === 0 ? true : undefined} aria-pressed={cach === k} onClick={() => setCach(k)} style={{ padding: '11px 14px' }} data-viec={k === 'thi' || k === 'ai' ? 'thi' : 'on'}><b>{k === 'thi' || k === 'ai' ? <BtThi /> : <BtOn />}{a}</b><span>{b}</span></button>)}
      </div>
      {coDao && (
        <label style={{ display: 'flex', gap: 12, alignItems: 'center', minHeight: 44, cursor: 'pointer' }}>
          <input type="checkbox" checked={dao} onChange={(e) => setDao(e.target.checked)} style={{ width: 20, height: 20, accentColor: 'var(--ok)', flex: 'none' }} />
          <span>{t('Đảo thứ tự câu', 'Shuffle the questions')}<span className={g.mo} style={{ display: 'block', fontSize: 14 }}>{t('Phương án A, B, C, D giữ nguyên', 'Options A, B, C, D stay in place')}</span></span>
        </label>
      )}
      <div className={g.nut}>{nutPhu}<button type="button" className={cach === 'thi' || cach === 'ai' ? g.thi : g.on} disabled={dangMo} onClick={() => void vao()}>{cach === 'thi' || cach === 'ai' ? <BtThi /> : <BtOn />}{dangMo ? t('Đang mở đề', 'Opening') : cach === 'thi' || cach === 'ai' ? t('Vào thi', 'Start exam') : de.kind === 'FE' && cach === 'cuongmini' ? t('Vào phòng ôn', 'Open the study room') : t('Bắt đầu luyện', 'Start practice')}</button></div>
    </>
  );
}
