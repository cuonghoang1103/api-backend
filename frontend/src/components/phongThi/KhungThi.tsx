'use client';

/**
 * KHUNG THI trắc nghiệm dùng chung (hợp đồng: docs/phong-thi-khung.md). Không biết gì về API: nơi gọi truyền đề và các hàm
 * lưu / nộp / kiểm. Phòng thi FPTU, đề trộn, luyện, học cùng CuongMini và bài thi cuối khoá đều dùng đúng khung này.
 *
 * Giữ các luật cũ: đồng hồ theo giờ máy chủ; hết giờ tự nộp ĐÚNG MỘT LẦN kể cả khi lần đó hỏng (06/08/2026: vòng lặp tự nộp
 * bắn 18.297 yêu cầu trong 10 phút); tự lưu sau mỗi thao tác, mất mạng thì giữ bản trên máy và lưu lại khi có mạng.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import ExamRichContent from '@/app/exam/ExamRichContent';
import { useAnKhungWeb } from '@/lib/phongThi/anKhungWeb';
import type { CauPhong, KetQuaCau, LuotPhong } from '@/lib/phongThi/api';
import { loiCua } from '@/lib/phongThi/api';
import { bangGio, docTraLoi } from '@/lib/phongThi/luot';
import CongCuPhong, { NutThoat, TenDe, type TenGon, useCoChu } from './CongCuPhong';
import TrangDeAnh from './TrangDeAnh';
import { chiChuCai, chu, dem, Hop, type L } from './dungChung';
import g from './goc.module.css';
import s from './phong.module.css';

const CHU = 'ABCDEFGH';

export interface BaiLam { traLoi: Record<string, number[]>; maCode: Record<string, string>; co: number[]; viTri: number }
export interface KhungThiProps {
  L: L;
  /** Tên hiện trên đầu phòng, đã theo ngôn ngữ. */
  tieuDe: string;
  /** Tên gọn cho thanh trên ở điện thoại, vd { ngan: 'JPD113', ky: 'SU26' }; bỏ trống thì cắt bớt tieuDe. */
  tenGon?: TenGon;
  luot: LuotPhong;
  cau: CauPhong[];
  dau: { traLoi: Record<string, unknown>; co: number[]; viTri: number };
  duongThoat: string;
  luu: (b: BaiLam) => Promise<void>;
  /** Nộp xong trả đường của trang kết quả. */
  nop: (b: BaiLam & { tinHieu: { blurCount: number; auto: boolean } }) => Promise<string>;
  /** Có hàm này thì mỗi câu có nút "Kiểm tra" (chế độ luyện). Không truyền khi đang thi. */
  kiem?: (cauId: number, chon: number[]) => Promise<KetQuaCau>;
  /** Mỗi lần người thi rời cửa sổ (tổng số lần từ đầu lượt). */
  khiRoi?: (lan: number) => void;
  /** Dòng nhắc trên đầu cột câu hỏi (vd "Đề chưa có đáp án"). */
  loiNhac?: string | null;
  /** Khối dưới câu (bình luận…); nhận câu đang mở và đã xem đáp án chưa. */
  duoiCau?: (c: CauPhong, viTri: number, daXem: boolean) => ReactNode;
  /** Nút thêm cạnh "Xem lại sau" (vd Hỏi CuongMini). */
  nutCau?: (c: CauPhong, viTri: number) => ReactNode;
  /** Báo câu đang mở ra ngoài (ngữ cảnh CuongMini). */
  khiMoCau?: (c: CauPhong, viTri: number, chon: number[]) => void;
}

export default function KhungThi(p: KhungThiProps) {
  const { L, luot, cau, dau } = p;
  const t = chu(L);
  const router = useRouter();
  const tinhGio = !!luot.hetHan;
  useAnKhungWeb(true, luot.cheDo === 'thi');
  const [co, datCo] = useCoChu();

  const khoaMay = `pt-luot-${luot.id}`;
  const [bd] = useState(() => {
    const m = docTraLoi(dau.traLoi); let may: BaiLam | null = null;
    // Bản giữ trên máy chỉ còn khi lần lưu cuối lên máy chủ hỏng: nó mới hơn, dùng nó.
    try { may = JSON.parse(localStorage.getItem(khoaMay) || 'null') as BaiLam | null; } catch { /* chế độ riêng tư */ }
    return may ? { chon: may.traLoi, code: may.maCode, co: may.co, viTri: may.viTri, tuMay: true } : { chon: m.chon, code: m.code, co: dau.co, viTri: dau.viTri, tuMay: false };
  });
  const [i, setI] = useState(Math.min(Math.max(0, bd.viTri), Math.max(0, cau.length - 1)));
  const [chon, setChon] = useState<Record<string, number[]>>(bd.chon);
  const [code, setCode] = useState<Record<string, string>>(bd.code);
  const [dg, setDg] = useState<Set<number>>(() => new Set(bd.co));
  const [kq, setKq] = useState<Record<number, KetQuaCau>>(() => Object.fromEntries(cau.filter((c) => c.daKiem && c.correctIndexes).map((c) => {
    const s0 = bd.chon[String(c.id)] ?? []; const d = c.correctIndexes!;
    return [c.id, { dung: d.length ? [...s0].sort().join() === [...d].sort().join() : null, dapAn: d, giaiThich: c.explanation ?? null, chon: s0 }];
  })));
  const [xemAnh, setXemAnh] = useState(false);
  const [moDs, setMoDs] = useState(false);
  const [hoi, setHoi] = useState<'nop' | 'thoat' | null>(null);
  const [dangNop, setDangNop] = useState(false);
  const [dangKiem, setDangKiem] = useState(false);
  const [luuTt, setLuuTt] = useState<{ loi: boolean; luc: Date | null }>({ loi: false, luc: null });

  const cotRef = useRef<HTMLDivElement>(null);
  const ban = useRef(bd.tuMay); // có thay đổi chưa lưu
  const daNop = useRef(false);
  const tuNopRoi = useRef(false);
  const roi = useRef(0);
  const [lech] = useState(() => new Date(luot.gioMayChu).getTime() - Date.now());
  const hetHan = luot.hetHan ? new Date(luot.hetHan).getTime() - lech : null;
  const [con, setCon] = useState(() => (hetHan ? hetHan - Date.now() : 0));

  const c = cau[i];
  const daLam = useCallback((x: CauPhong) => (x.kind === 'CODE' ? (code[x.id]?.trim().length ?? 0) > 0 : (chon[String(x.id)]?.length ?? 0) > 0), [chon, code]);
  const soLam = cau.filter(daLam).length;
  const bai = useMemo<BaiLam>(() => ({ traLoi: chon, maCode: code, co: [...dg], viTri: i }), [chon, code, dg, i]);
  const baiRef = useRef(bai); baiRef.current = bai;
  const pRef = useRef(p); pRef.current = p;

  // ── Lưu ──
  const luuNgay = useCallback(async () => {
    if (!ban.current || daNop.current) return;
    ban.current = false;
    try {
      await pRef.current.luu(baiRef.current);
      setLuuTt({ loi: false, luc: new Date() });
      try { localStorage.removeItem(khoaMay); } catch { /* bỏ qua */ }
    } catch {
      ban.current = true;
      setLuuTt((x) => ({ ...x, loi: true }));
      try { localStorage.setItem(khoaMay, JSON.stringify(baiRef.current)); } catch { /* bộ nhớ đầy: vẫn còn trong trang */ }
    }
  }, [khoaMay]);
  useEffect(() => { const h = setTimeout(() => void luuNgay(), 600); return () => clearTimeout(h); }, [bai, luuNgay]);
  useEffect(() => {
    if (!luuTt.loi) return;
    const h = setInterval(() => void luuNgay(), 6000); const co2 = () => void luuNgay();
    window.addEventListener('online', co2);
    return () => { clearInterval(h); window.removeEventListener('online', co2); };
  }, [luuTt.loi, luuNgay]);

  // ── Rời cửa sổ: đếm, và lưu ngay ──
  useEffect(() => {
    let an = false;
    const ghi = () => { if (an) return; an = true; roi.current += 1; pRef.current.khiRoi?.(roi.current); void luuNgay(); };
    const vis = () => { if (document.hidden) ghi(); else an = false; };
    const blur = () => ghi(); const focus = () => { an = false; };
    document.addEventListener('visibilitychange', vis); window.addEventListener('blur', blur); window.addEventListener('focus', focus);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('blur', blur); window.removeEventListener('focus', focus); };
  }, [luuNgay]);

  // ── Nộp ──
  const nop = useCallback(async (auto: boolean) => {
    if (daNop.current) return;
    daNop.current = true; setDangNop(true); setHoi(null);
    try {
      const duong = await pRef.current.nop({ ...baiRef.current, tinHieu: { blurCount: roi.current, auto } });
      try { localStorage.removeItem(khoaMay); } catch { /* bỏ qua */ }
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      router.replace(duong);
    } catch (e) {
      // Đã nộp từ tab khác hoặc máy chủ đã tự thu bài: sang thẳng kết quả.
      if ((e as { response?: { status?: number } })?.response?.status === 409) { router.replace(`/exam/attempt/${luot.id}`); return; }
      daNop.current = false; setDangNop(false);
      toast.error(`${loiCua(e, chu(pRef.current.L)('Nộp bài chưa được.', 'Could not submit.'))} ${chu(pRef.current.L)('Bấm Nộp bài để thử lại, bài của bạn vẫn còn.', 'Press Submit to try again, your answers are still here.')}`);
    }
  }, [khoaMay, luot.id, router]);

  useEffect(() => {
    if (!hetHan) return;
    const chay = () => {
      const x = hetHan - Date.now(); setCon(x);
      if (x <= 0 && !tuNopRoi.current && !daNop.current) { tuNopRoi.current = true; toast(chu(pRef.current.L)('Hết giờ, đang nộp bài.', "Time's up, submitting.")); void nop(true); }
    };
    chay(); const h = setInterval(chay, 500);
    return () => clearInterval(h);
  }, [hetHan, nop]);

  // ── Thao tác ──
  const di = useCallback((k: number) => {
    if (k < 0 || k >= cau.length) return;
    ban.current = true; setI(k); setMoDs(false); cotRef.current?.scrollTo({ top: 0 });
  }, [cau.length]);
  const bam = useCallback((k: number) => {
    if (!c || c.kind !== 'MCQ' || kq[c.id] || daNop.current) return;
    ban.current = true;
    setChon((x) => {
      const cu = x[String(c.id)] ?? [];
      const moi = cu.includes(k) ? cu.filter((y) => y !== k) : c.multiSelect ? [...cu, k].sort((a, b) => a - b) : [k];
      return { ...x, [String(c.id)]: moi };
    });
  }, [c, kq]);
  const danhDau = useCallback(() => { if (!c) return; ban.current = true; setDg((x) => { const y = new Set(x); if (y.has(c.id)) y.delete(c.id); else y.add(c.id); return y; }); }, [c]);
  const kiem = useCallback(async () => {
    if (!c || !pRef.current.kiem || kq[c.id]) return;
    setDangKiem(true);
    try { await luuNgay(); const r = await pRef.current.kiem(c.id, chon[String(c.id)] ?? []); setKq((x) => ({ ...x, [c.id]: r })); }
    catch (e) { toast.error(loiCua(e, t('Chưa kiểm tra được câu này. Thử lại nhé.', 'Could not check this one. Please try again.'))); }
    finally { setDangKiem(false); }
  }, [c, kq, chon, luuNgay, t]);

  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || hoi) return;
      const el = e.target as HTMLElement;
      if (el?.closest?.('input,textarea,select,[role="dialog"],[contenteditable="true"]')) return;
      if (e.key === 'Escape') setMoDs(false);
      else if (/^[1-8]$/.test(e.key) && c?.options && Number(e.key) <= c.options.length) bam(Number(e.key) - 1);
      else if (e.key === 'ArrowRight') { e.preventDefault(); di(i + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); di(i - 1); }
      else if (e.key === 'f' || e.key === 'F') danhDau();
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [bam, di, danhDau, hoi, i, c]);

  const chonNay = c ? chon[String(c.id)] ?? [] : [];
  const moCau = p.khiMoCau;
  useEffect(() => { if (c) moCau?.(c, i, chon[String(c.id)] ?? []); }, [c, i, chon, moCau]);
  if (!c) return null;

  const k = kq[c.id];
  const coHai = !!c.imageUrl && !c.chiAnh && c.kind === 'MCQ';
  const laAnh = !!c.imageUrl && (c.chiAnh || (coHai && xemAnh));
  const chiChu = laAnh && (!c.chiAnh || chiChuCai(c));
  const trong = cau.findIndex((x) => !daLam(x)); const soTrong = cau.length - soLam;
  const phimMax = Math.max(...cau.map((x) => x.options?.length ?? 0), 0);
  const tt = (idx: number) => (k ? (k.dapAn.includes(idx) ? 'dung' : chonNay.includes(idx) && k.dung !== null ? 'sai' : undefined) : chonNay.includes(idx) ? 'chon' : undefined);
  const ttO = (x: CauPhong) => { const r = kq[x.id]; return r && r.dung != null ? (r.dung ? 'roi' : 'sai') : daLam(x) ? 'roi' : undefined; };
  const chuDung = (d: number[]) => d.map((x) => CHU[x]).join(', ');

  return (
    <div className={`${g.goc} ${s.pt}`} data-ml={L} style={{ ['--co' as string]: co }}>
      <header className={s.dau}>
        <NutThoat L={L} onClick={() => setHoi('thoat')} />
        <TenDe dai={p.tieuDe} gon={p.tenGon} tienDo={`${t(`Đã làm ${soLam} trên ${cau.length} câu`, `${soLam} of ${cau.length} done`)}${luot.daoCau ? t(', đã đảo thứ tự', ', shuffled') : ''}`} tienDoGon={`${soLam}/${cau.length}`} />
        {tinhGio && <div className={s.gio} role="timer" data-gap={con < 120_000} aria-label={t(`Còn ${Math.max(0, Math.ceil(con / 60_000))} phút`, `${Math.max(0, Math.ceil(con / 60_000))} minutes left`)}>{bangGio(con)}</div>}
        <CongCuPhong L={L} co={co} datCo={datCo} />
        <button type="button" className={g.chinh} disabled={dangNop} onClick={() => { setMoDs(false); setHoi('nop'); }}>{dangNop ? t('Đang nộp', 'Submitting') : t('Nộp bài', 'Submit')}</button>
      </header>
      {tinhGio && <span className="sr-only" aria-live="assertive">{con <= 60_000 && con > 58_000 ? t('Còn một phút.', 'One minute left.') : con <= 300_000 && con > 298_000 ? t('Còn năm phút.', 'Five minutes left.') : ''}</span>}
      <div className={s.vach} role="progressbar" aria-valuemin={0} aria-valuemax={cau.length} aria-valuenow={soLam} aria-label={t('Số câu đã làm', 'Questions done')}><i style={{ width: `${(soLam / cau.length) * 100}%` }} /></div>

      <div className={s.than}>
        <main className={s.cau} ref={cotRef}>
          <div className={s.cot}>
            {p.loiNhac && i === 0 && <p className={s.nhan} style={{ marginBottom: 14 }} role="note">{p.loiNhac}</p>}
            <div className={s.hq}>
              <b aria-live="polite">{t(`Câu ${i + 1} trên ${cau.length}`, `Question ${i + 1} of ${cau.length}`)}</b>
              {coHai && (
                <div className={s.xem} role="group" aria-label={t('Cách xem đề', 'Question view')}>
                  <button type="button" aria-pressed={!xemAnh} onClick={() => setXemAnh(false)}>{t('Chữ', 'Text')}</button>
                  <button type="button" aria-pressed={xemAnh} onClick={() => setXemAnh(true)}>{t('Trang đề gốc', 'Original page')}</button>
                </div>
              )}
              {p.nutCau?.(c, i)}
              <button type="button" className={g.phu} data-bat={dg.has(c.id)} aria-pressed={dg.has(c.id)} onClick={danhDau}>{t('Xem lại sau', 'Review later')}</button>
            </div>

            {laAnh
              ? <TrangDeAnh key={c.id} url={c.imageUrl!} so={i + 1} L={L} />
              : <div className={s.hoi}><ExamRichContent key={c.id} html={c.prompt} L={L} /></div>}
            {c.kind === 'MCQ' && c.multiSelect && <p className={s.nhan}>{c.selectCount > 1 ? t(`Chọn ${c.selectCount} đáp án`, `Choose ${c.selectCount} answers`) : t('Chọn một hoặc nhiều đáp án', 'Choose one or more answers')}</p>}

            {c.kind === 'MCQ' && (
              <div className={`${s.pa} ${chiChu ? s.ngang : ''}`} role="group" aria-label={t('Phương án', 'Options')}>
                {(c.options ?? []).map((o, x) => (
                  <button key={x} type="button" data-tt={tt(x)} aria-pressed={chonNay.includes(x)} disabled={!!k} onClick={() => bam(x)}
                    aria-label={chiChu ? `${CHU[x]}${k?.dapAn.includes(x) ? t(', đáp án đúng', ', correct answer') : ''}` : undefined}>
                    <kbd>{CHU[x]}</kbd>{!chiChu && <span className={s.chu}><ExamRichContent html={o.text} L={L} inline /></span>}
                  </button>
                ))}
              </div>
            )}
            {c.kind === 'CODE' && (<>
              {c.expectedOutput && <div className={s.cho}><b>{t('Kết quả mong đợi', 'Expected output')}</b><pre>{c.expectedOutput}</pre></div>}
              <textarea className={s.go} data-ma="true" spellCheck={false} aria-label={t(`Mã nguồn câu ${i + 1}`, `Code for question ${i + 1}`)} value={code[c.id] ?? c.starterCode ?? ''}
                onChange={(e) => { ban.current = true; setCode((x) => ({ ...x, [c.id]: e.target.value })); }} />
              <p className={s.nhan}>{t('Câu này do AI chấm theo tiêu chí khi bạn nộp bài.', 'AI marks this one against the rubric when you submit.')}</p>
            </>)}

            {p.kiem && !k && c.kind === 'MCQ' && <div className={s.kiem}><button type="button" className={g.chinh} disabled={dangKiem || !chonNay.length} onClick={() => void kiem()}>{dangKiem ? t('Đang kiểm tra', 'Checking') : t('Kiểm tra', 'Check answer')}</button></div>}
            {k && (
              <div className={s.gt} role="status">
                <h3 data-dung={k.dung === null ? undefined : k.dung}>{!k.dapAn.length ? t('Câu này chưa có đáp án', 'No answer key for this question yet') : k.dung ? t('Đúng rồi', 'Correct') : t(`Đáp án đúng là ${chuDung(k.dapAn)}`, `The correct answer is ${chuDung(k.dapAn)}`)}</h3>
                {k.giaiThich ? <ExamRichContent html={k.giaiThich} L={L} loiGiai /> : k.dapAn.length > 0 && c.chiAnh && <p className={g.mo}>{t('Đáp án tham khảo, chưa có người soát.', 'Reference answer, not yet reviewed.')}</p>}
              </div>
            )}
            {p.duoiCau?.(c, i, !!k)}
          </div>
        </main>

        {moDs && <button type="button" className={g.nenmo} tabIndex={-1} aria-label={t('Đóng danh sách câu', 'Close question list')} onClick={() => setMoDs(false)} />}
        <aside className={s.ben} data-mo={moDs} aria-label={t('Danh sách câu', 'Question list')}>
          <h2>{t(`${soLam} trên ${cau.length} câu đã làm`, `${soLam} of ${dem(cau.length, 'question')} done`)}</h2>
          <div className={s.o10}>
            {cau.map((x, y) => (
              <button key={x.id} type="button" data-tt={ttO(x)} aria-current={y === i ? 'true' : undefined} onClick={() => di(y)}
                aria-label={`${t('Câu', 'Question')} ${y + 1}, ${kq[x.id]?.dung === false ? t('sai', 'wrong') : kq[x.id]?.dung ? t('đúng', 'correct') : daLam(x) ? t('đã làm', 'done') : t('chưa làm', 'not done')}${dg.has(x.id) ? t(', xem lại sau', ', review later') : ''}`}>
                {y + 1}{dg.has(x.id) && <u />}
              </button>
            ))}
          </div>
          <div className={s.cg}>
            <span>{p.kiem ? t('Ô xanh: đúng hoặc đã làm', 'Green: correct or done') : t('Ô xanh: đã làm', 'Green: done')}</span>
            {p.kiem && <span>{t('Ô cam: sai', 'Orange: wrong')}</span>}
            <span>{t('Chấm cam: xem lại sau', 'Orange dot: review later')}</span>
          </div>
          <p className={s.cg} style={{ marginTop: 'auto' }}>{phimMax > 0 ? t(`Phím 1 đến ${phimMax} chọn đáp án. Mũi tên đổi câu. F đánh dấu.`, `Keys 1 to ${phimMax} pick an answer. Arrows change question. F marks it.`) : ''}</p>
        </aside>
      </div>

      <footer className={s.duoi}>
        <button type="button" className={g.phu} disabled={i === 0} onClick={() => di(i - 1)}>{t('Câu trước', 'Previous')}</button>
        <button type="button" className={`${g.phu} ${s.mods}`} aria-expanded={moDs} onClick={() => setMoDs((x) => !x)}>{t(`Câu ${i + 1}/${cau.length}`, `${i + 1} of ${cau.length}`)}</button>
        <span data-loi={luuTt.loi} role={luuTt.loi ? 'alert' : undefined}>{luuTt.loi ? t('Mất kết nối. Bài đang giữ trên máy bạn và sẽ tự lưu lại.', 'You are offline. Your answers are kept on this device and will be saved.') : luuTt.luc ? t(`Đã lưu lúc ${luuTt.luc.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`, `Saved at ${luuTt.luc.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`) : t('Bài tự lưu sau mỗi lần chọn', 'Saved after every answer')}</span>
        <button type="button" className={g.phu} disabled={i === cau.length - 1} onClick={() => di(i + 1)}>{t('Câu sau', 'Next')}</button>
      </footer>

      {hoi === 'nop' && (
        <Hop nhan={t('Nộp bài', 'Submit')} dong={() => setHoi(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{t('Nộp bài?', 'Submit your paper?')}</h2>
          <p>{soTrong ? t(`Còn ${soTrong} câu chưa làm. Nộp rồi không sửa được.`, `${soTrong === 1 ? '1 question is' : `${soTrong} questions are`} still blank. You cannot change answers after submitting.`) : t(`Bạn đã làm đủ ${cau.length} câu. Nộp rồi không sửa được.`, `All ${cau.length} questions are done. You cannot change answers after submitting.`)}{dg.size ? t(` ${dg.size} câu đang đánh dấu xem lại.`, ` ${dg.size === 1 ? '1 question is' : `${dg.size} questions are`} marked for review.`) : ''}</p>
          <div className={g.nut}>
            <button type="button" className={g.phu} data-dau onClick={() => { setHoi(null); if (trong >= 0) di(trong); else if (dg.size) di(cau.findIndex((x) => dg.has(x.id))); }}>{trong >= 0 ? t(`Tới câu ${trong + 1}`, `Go to question ${trong + 1}`) : t('Xem lại', 'Keep checking')}</button>
            <button type="button" className={g.chinh} onClick={() => void nop(false)}>{t('Nộp bài', 'Submit')}</button>
          </div>
        </Hop>
      )}
      {hoi === 'thoat' && (
        <Hop nhan={t('Thoát phòng thi', 'Leave the room')} dong={() => setHoi(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{t('Thoát phòng thi?', 'Leave the room?')}</h2>
          <p>{tinhGio ? t('Bài đã lưu và làm tiếp được, nhưng đồng hồ vẫn chạy.', 'Your answers are saved and you can resume, but the clock keeps running.') : t('Bài đã lưu, bạn làm tiếp lúc nào cũng được.', 'Your answers are saved. You can resume at any time.')}</p>
          <div className={g.nut}>
            <button type="button" className={g.phu} data-dau onClick={() => setHoi(null)}>{t('Ở lại', 'Stay')}</button>
            <button type="button" className={g.chinh} onClick={async () => { await luuNgay(); router.push(p.duongThoat); }}>{t('Thoát', 'Leave')}</button>
          </div>
        </Hop>
      )}
    </div>
  );
}
