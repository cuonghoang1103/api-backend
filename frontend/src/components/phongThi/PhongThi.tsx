'use client';

/** Phòng thi của MỘT lượt (/exam/phong/<lượt>): nạp lượt rồi chọn khung đúng kiểu — trắc nghiệm, viết, nói, nộp .zip. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useNgonNguDe } from '@/app/exam/useNgonNguDe';
import CuongMiniPanel from '@/app/exam/[examId]/CuongMiniPanel';
import ExamQuestionComments from '@/app/exam/ExamQuestionComments';
import { examMockApi } from '@/lib/api';
import { loiCua, phongThiApi, type CauPhong, type DuLieuPhong } from '@/lib/phongThi/api';
import { useAnKhungWeb } from '@/lib/phongThi/anKhungWeb';
import { giaiMaThucThe, pickLang } from '@/lib/utils';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import { hoiCuongMini } from '@/store/hoiCuongMiniStore';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import KhungThi from './KhungThi';
import { BaoSai, loiVeDapAn } from './ThamKhao';
import KhungVietNoi from './KhungVietNoi';
import PhongZip from './PhongZip';
import { chiChuCai, chu, ten } from './dungChung';
import { NgonNguPhong } from './ngonNgu';
import g from './goc.module.css';
import s from './phong.module.css';

export default function PhongThi({ luot }: { luot: number }) {
  const [L, setL] = useNgonNguDe();
  const t = chu(L);
  const router = useRouter();
  const [d, setD] = useState<DuLieuPhong | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const nap = useCallback(() => {
    setLoi(null);
    phongThiApi.phong(luot).then((r) => {
      const x = r.data.data;
      if (x.trangThai !== 'IN_PROGRESS' && x.kieu !== 'ZIP') { router.replace(x.duongKetQua); return; }
      setD(x);
    }).catch((e) => setLoi(loiCua(e, 'mang')));
  }, [luot, router]);
  useEffect(() => { nap(); }, [nap]);
  useAnKhungWeb(true, d?.luot?.cheDo !== 'luyen');

  const deMa = d?.de?.ma ?? d?.ma; const deTen = ten(d?.de?.ten ?? d?.tenDe ?? '', L);
  const tieuDe = deTen ? [deMa, deMa ? deTen.replace(/^./, (c) => c.toLowerCase()) : deTen].filter(Boolean).join(', ') : '';
  useEffect(() => { if (tieuDe) document.title = `${tieuDe} | CuongThai`; }, [tieuDe]);

  return (
    <NgonNguPhong value={setL}>
      {loi || !d ? (
        <div className={`${g.goc} ${s.pt}`}>
          <div className={s.tai}>
            {loi ? <div role="alert"><p>{loi === 'mang' ? t('Chưa mở được phòng thi. Kiểm tra mạng rồi thử lại.', 'Could not open the room. Check your connection and try again.') : loi}</p>
              <div className={g.nut} style={{ marginTop: 16, justifyContent: 'center' }}><button type="button" className={g.chinh} onClick={nap}>{t('Thử lại', 'Try again')}</button><Link className={g.phu} href="/exam">{t('Về phòng thi', 'Back to Exam Room')}</Link></div></div>
              : <p className={g.mo} role="status">{t('Đang mở phòng thi', 'Opening the room')}</p>}
          </div>
        </div>
      ) : d.kieu === 'ZIP' ? <PhongZip luot={luot} L={L} duongThoat={d.duongThoat} tieuDe={tieuDe} tenGon={{ ngan: d.ngan, ky: d.ky }} />
        : d.kieu === 'FE' ? <PhongFe d={d} tieuDe={tieuDe} L={L} />
          : <KhungVietNoi d={d} tieuDe={tieuDe} L={L} />}
    </NgonNguPhong>
  );
}

function PhongFe({ d, tieuDe, L }: { d: DuLieuPhong; tieuDe: string; L: 'en' | 'vi' }) {
  const t = chu(L);
  const luot = d.luot!; const cau = d.cau!; const cungAi = luot.cheDo === 'cuongmini'; const dangThi = luot.cheDo === 'thi';
  const [moAi, setMoAi] = useState(false);
  const [dangMo, setDangMo] = useState<{ c: CauPhong; i: number; chon: number[] } | null>(null);
  const robotSan = useGiaSuBaiStore((x) => x.robotSan);

  // Đang thi tính giờ: chỉ gửi tên đề cho CuongMini, cờ `chan` để máy chủ xoá mọi nội dung (chống gian lận). Luyện thì gửi câu đang xem.
  useNguCanhTrang((() => {
    if (dangThi || !dangMo) return { loai: 'thi-that' as const, tieuDe, chan: dangThi };
    const { c, i, chon } = dangMo; const sach = (h: string) => giaiMaThucThe(h.replace(/<br\s*\/?>|<\/(p|li|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').trim();
    const pa = chiChuCai(c) ? '' : (c.options ?? []).map((o, k) => `${'ABCDEFGH'[k]}. ${sach(pickLang(o.text, L))}${chon.includes(k) ? (L === 'vi' ? '   ← đang chọn' : '   ← picked') : ''}`).join('\n');
    return { loai: 'luyen-thi' as const, tieuDe: `${tieuDe} · ${t('Câu', 'Q')} ${i + 1}/${cau.length}`, muc: ['Exam Room', tieuDe], ngonNguTrang: L, buoc: `${t('Câu', 'Question')} ${i + 1}/${cau.length}\n${c.chiAnh ? t('(Câu chỉ có ảnh trang đề)', '(This question is a page image)') : sach(pickLang(c.prompt, L))}${pa ? `\n${pa}` : ''}` };
  })());

  const khiMoCau = useCallback((c: CauPhong, i: number, chon: number[]) => setDangMo({ c, i, chon }), []);
  const chuaDap = cau.filter((c) => c.kind === 'MCQ' && c.coDapAn === false).length;
  const loiNhac = loiVeDapAn(L, { soCau: cau.length, soDapAn: d.de?.soDapAn, thamKhao: d.de?.thamKhao });
  const luu = useCallback(async (b: { traLoi: Record<string, number[]>; maCode: Record<string, string>; co: number[]; viTri: number }) => {
    await examMockApi.saveProgress(luot.id, { answers: b.traLoi, codeAnswers: b.maCode, flags: b.co, idx: b.viTri });
  }, [luot.id]);
  const nop = useCallback(async (b: { traLoi: Record<string, number[]>; maCode: Record<string, string>; tinHieu: unknown }) =>
    (await phongThiApi.nop(luot.id, { traLoi: b.traLoi, maCode: Object.fromEntries(Object.entries(b.maCode).filter(([, v]) => v.trim())), tinHieu: b.tinHieu })).data.data.duong, [luot.id]);
  const kiem = useMemo(() => (dangThi || chuaDap === cau.length ? undefined : async (id: number, chon: number[]) => (await phongThiApi.kiem(luot.id, id, chon)).data.data), [dangThi, chuaDap, cau.length, luot.id]);

  return (
    <>
      <KhungThi L={L} tieuDe={tieuDe} tenGon={{ ngan: d.de?.ngan, ky: d.de?.ky }} luot={luot} cau={cau} dau={{ traLoi: d.traLoi ?? {}, co: d.co ?? [], viTri: d.viTri ?? 0 }} duongThoat={d.duongThoat} luu={luu} nop={nop} kiem={kiem} loiNhac={loiNhac} khiMoCau={khiMoCau}
        nutCau={cungAi ? () => <button type="button" className={g.phu} onClick={() => setMoAi(true)}>{t('Hỏi CuongMini', 'Ask CuongMini')}</button>
          : !dangThi && robotSan ? (_c, i) => <button type="button" className={g.phu} onClick={() => hoiCuongMini(t(`Giảng giúp mình câu ${i + 1}, vì sao đáp án đúng?`, `Explain question ${i + 1}: why is the answer right?`))}>{t('Hỏi CuongMini', 'Ask CuongMini')}</button> : undefined}
        duoiCau={dangThi ? undefined : (c, i, daXem) => (c.id > 0 && (cungAi || daXem) ? <div style={{ marginTop: 22 }}><BaoSai key={`b${c.id}`} cauId={c.id} so={i + 1} tenDe={tieuDe} L={L} /><ExamQuestionComments key={c.id} questionId={c.id} vi={L === 'vi'} /></div> : null)} />
      {cungAi && dangMo && moAi && <CuongMiniPanel key={dangMo.c.id} examId={d.de!.id} attemptId={luot.id} questionId={dangMo.c.id} questionLabel={`${t('Câu', 'Question')} ${dangMo.i + 1}`} isVi={L === 'vi'} mo={moAi} datMo={setMoAi} />}
    </>
  );
}
