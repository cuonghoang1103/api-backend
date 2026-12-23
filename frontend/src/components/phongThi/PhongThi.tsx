'use client';

/** Phòng thi của MỘT lượt (/exam/phong/<lượt>): nạp lượt rồi chọn khung đúng kiểu — trắc nghiệm, viết, nói, nộp .zip. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useNgonNguDe } from '@/app/exam/useNgonNguDe';
import CuongMiniPanel, { type CheDoCuongMini } from '@/app/exam/[examId]/CuongMiniPanel';
import ExamQuestionComments from '@/app/exam/ExamQuestionComments';
import { usePro } from '@/hooks/usePro';
import { examMockApi } from '@/lib/api';
import { loiCua, phongThiApi, type CauPhong, type DuLieuPhong, type LuotHoi } from '@/lib/phongThi/api';
import { useAnKhungWeb } from '@/lib/phongThi/anKhungWeb';
import { giaiMaThucThe, pickLang } from '@/lib/utils';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import KhungPhai from './KhungPhai';
import KhungThi, { type PhongOn } from './KhungThi';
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
  useAnKhungWeb(true, true);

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

/** Bật tắt, bề rộng và thẻ đang mở của cột phải, nhớ theo máy. Điện thoại luôn bắt đầu ở trạng thái đóng. */
type Phai = { mo: boolean; rong: number; the: 'binh-luan' | 'cuongmini' };
const KHOA_PHAI = 'pt-phai';
function usePhai(): [Phai, (b: Partial<Phai>) => void] {
  const [v, setV] = useState<Phai>(() => {
    let x: Phai = { mo: true, rong: 400, the: 'binh-luan' };
    try { x = { ...x, ...(JSON.parse(localStorage.getItem(KHOA_PHAI) || '{}') as Partial<Phai>) }; } catch { /* chế độ riêng tư */ }
    return { ...x, rong: Math.min(640, Math.max(320, Number(x.rong) || 400)), mo: x.mo && window.innerWidth > 860 };
  });
  const dat = useCallback((b: Partial<Phai>) => setV((x) => { const y = { ...x, ...b }; if (window.innerWidth > 860) try { localStorage.setItem(KHOA_PHAI, JSON.stringify(y)); } catch { /* bỏ qua */ } return y; }), []);
  return [v, dat];
}

function PhongFe({ d, tieuDe, L }: { d: DuLieuPhong; tieuDe: string; L: 'en' | 'vi' }) {
  const t = chu(L);
  const luot = d.luot!; const cau = d.cau!; const dangThi = luot.cheDo === 'thi';
  const { isPro } = usePro();
  const [phai, datPhai] = usePhai();
  const [hoiNgay, setHoiNgay] = useState<{ mode: CheDoCuongMini; cau?: string; lan: number; id?: number } | null>(null);
  const cauMo = useRef<number>();
  const [dangMo, setDangMo] = useState<{ c: CauPhong; i: number; chon: number[] } | null>(null);
  const [lichSu, setLichSu] = useState<Record<string, LuotHoi[]> | null>(null);
  const [soBl, setSoBl] = useState<{ id: number; n: number } | null>(null);

  const napLichSu = useCallback(() => { if (!dangThi) phongThiApi.hoiCuaLuot(luot.id).then((r) => setLichSu(r.data.data)).catch(() => setLichSu((x) => x ?? {})); }, [dangThi, luot.id]);
  useEffect(() => { napLichSu(); }, [napLichSu]);
  const daHoi = useMemo(() => new Set(Object.keys(lichSu ?? {}).map(Number)), [lichSu]);

  // Đang thi tính giờ: chỉ gửi tên đề cho CuongMini, cờ `chan` để máy chủ xoá mọi nội dung (chống gian lận). Phòng ôn thì gửi câu đang xem.
  useNguCanhTrang((() => {
    if (dangThi || !dangMo) return { loai: 'thi-that' as const, tieuDe, chan: dangThi };
    const { c, i, chon } = dangMo; const sach = (h: string) => giaiMaThucThe(h.replace(/<br\s*\/?>|<\/(p|li|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').trim();
    const pa = chiChuCai(c) ? '' : (c.options ?? []).map((o, k) => `${'ABCDEFGH'[k]}. ${sach(pickLang(o.text, L))}${chon.includes(k) ? (L === 'vi' ? '   ← đang chọn' : '   ← picked') : ''}`).join('\n');
    return { loai: 'luyen-thi' as const, tieuDe: `${tieuDe} · ${t('Câu', 'Q')} ${i + 1}/${cau.length}`, muc: ['Exam Room', tieuDe], ngonNguTrang: L, buoc: `${t('Câu', 'Question')} ${i + 1}/${cau.length}\n${c.chiAnh ? t('(Câu chỉ có ảnh trang đề)', '(This question is a page image)') : sach(pickLang(c.prompt, L))}${pa ? `\n${pa}` : ''}` };
  })());

  const khiMoCau = useCallback((c: CauPhong, i: number, chon: number[]) => { cauMo.current = c.id; setDangMo({ c, i, chon }); }, []);
  const demBl = useCallback((n: number) => { if (cauMo.current != null) setSoBl({ id: cauMo.current, n }); }, []);
  const chuaDap = cau.filter((c) => c.kind === 'MCQ' && c.coDapAn === false).length;
  const loiNhac = loiVeDapAn(L, { soCau: cau.length, soDapAn: d.de?.soDapAn, thamKhao: d.de?.thamKhao });
  const luu = useCallback(async (b: { traLoi: Record<string, number[]>; maCode: Record<string, string>; co: number[]; viTri: number }) => {
    await examMockApi.saveProgress(luot.id, { answers: b.traLoi, codeAnswers: b.maCode, flags: b.co, idx: b.viTri });
  }, [luot.id]);
  const nop = useCallback(async (b: { traLoi: Record<string, number[]>; maCode: Record<string, string>; tinHieu: unknown }) =>
    (await phongThiApi.nop(luot.id, { traLoi: b.traLoi, maCode: Object.fromEntries(Object.entries(b.maCode).filter(([, v]) => v.trim())), tinHieu: b.tinHieu })).data.data.duong, [luot.id]);
  const kiem = useMemo(() => (dangThi || chuaDap === cau.length ? undefined : async (id: number, chon: number[]) => (await phongThiApi.kiem(luot.id, id, chon)).data.data), [dangThi, chuaDap, cau.length, luot.id]);
  const on = useMemo<PhongOn | undefined>(() => (dangThi ? undefined : {
    dich: async (id) => (await phongThiApi.dich(luot.id, id)).data.data, tuDich: isPro,
    lamLai: async (ids) => phongThiApi.lamLai(luot.id, ids),
    hoi: (cau2) => { datPhai({ mo: true, the: 'cuongmini' }); setHoiNgay({ mode: 'free_qa', cau: cau2, lan: Date.now(), id: cauMo.current }); },
    daHoi,
  }), [dangThi, luot.id, datPhai, daHoi, isPro]);

  const c = dangMo?.c;
  const phaiMo = dangThi ? undefined : {
    mo: phai.mo, rong: phai.rong,
    noiDung: (
      <KhungPhai L={L} the={phai.the} datThe={(the) => datPhai({ the })} dong={() => datPhai({ mo: false })} rong={phai.rong} datRong={(rong) => datPhai({ rong })} soBinhLuan={soBl?.id === c?.id ? soBl?.n : undefined} soDaHoi={c ? lichSu?.[c.id]?.length : undefined}>
        {!c ? null : phai.the === 'binh-luan'
          ? (c.id > 0 ? <ExamQuestionComments key={c.id} questionId={c.id} vi={L === 'vi'} nhung khiDem={demBl} /> : <p className={g.mo} style={{ padding: 18 }}>{t('Câu này lấy từ quiz trong bài học nên chưa có bình luận.', 'This one comes from a lesson quiz, so it has no comments.')}</p>)
          : lichSu && <CuongMiniPanel key={c.id} nhung anDapAn={c.kind === 'MCQ'} examId={d.de!.id} attemptId={luot.id} questionId={c.id} questionLabel={`${t('Câu', 'Question')} ${dangMo!.i + 1}`} isVi={L === 'vi'} mo hoiNgay={hoiNgay?.id === c.id ? hoiNgay : null}
            lichSu={lichSu[c.id]} khiXong={napLichSu} khiXoa={async () => { const ds = (await phongThiApi.hoiCuaLuot(luot.id)).data.data[c.id] ?? []; await Promise.all(ds.map((x) => phongThiApi.xoaHoi(x.id))); napLichSu(); }} />}
      </KhungPhai>
    ),
  };
  const moThe = (the: Phai['the']) => { setHoiNgay(null); datPhai({ mo: true, the }); };

  return (
    <KhungThi L={L} tieuDe={tieuDe} tenGon={{ ngan: d.de?.ngan, ky: d.de?.ky }} luot={luot} cau={cau} dau={{ traLoi: d.traLoi ?? {}, co: d.co ?? [], viTri: d.viTri ?? 0 }} duongThoat={d.duongThoat} luu={luu} nop={nop} kiem={kiem} on={on} phai={phaiMo} loiNhac={loiNhac} khiMoCau={khiMoCau}
      nutDuoi={dangThi ? undefined : <>
        <button type="button" className={`${g.phu} ${s.nutDuoi}`} aria-pressed={phai.mo && phai.the === 'binh-luan'} onClick={() => (phai.mo && phai.the === 'binh-luan' ? datPhai({ mo: false }) : moThe('binh-luan'))}>{t('Bình luận', 'Comments')}</button>
        <button type="button" className={`${g.phu} ${s.nutDuoi}`} aria-pressed={phai.mo && phai.the === 'cuongmini'} onClick={() => (phai.mo && phai.the === 'cuongmini' ? datPhai({ mo: false }) : moThe('cuongmini'))}>CuongMini</button>
      </>}
      nutCau={dangThi ? undefined : () => <>
        <button type="button" className={`${g.phu} ${s.moPhai}`} onClick={() => moThe('binh-luan')}>{t('Bình luận', 'Comments')}</button>
        <button type="button" className={`${g.phu} ${s.moPhai}`} onClick={() => moThe('cuongmini')}>{t('Hỏi CuongMini', 'Ask CuongMini')}</button>
      </>}
      duoiCau={dangThi ? undefined : (c2, i) => (c2.id > 0 ? <div style={{ marginTop: 22 }}><BaoSai key={`b${c2.id}`} cauId={c2.id} so={i + 1} tenDe={tieuDe} L={L} /></div> : null)} />
  );
}
