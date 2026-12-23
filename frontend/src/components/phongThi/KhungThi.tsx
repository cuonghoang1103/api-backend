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
import type { BanChu, CauPhong, KetQuaCau, LuotPhong } from '@/lib/phongThi/api';
import { loiCua } from '@/lib/phongThi/api';
import { bangGio, docTraLoi } from '@/lib/phongThi/luot';
import { lietKeChu } from '@/lib/phongThi/lietKe';
import { laViet, tachDocMay, thoatHtml } from '@/lib/phongThi/docMay';
import { tachNgu } from '@/lib/phongThi/haiNgu';
import CongCuPhong, { NutThoat, TenDe, type TenGon, useCoChu } from './CongCuPhong';
import HaiNgu, { ThanhNgu, useHaiNgu } from './HaiNgu';
import TuKhoaDe from './TuKhoaDe';
import TraTu, { type TuMo } from './TraTu';
import TrangDeAnh from './TrangDeAnh';
import SoanMa, { TEN_TEP } from './soanMa/SoanMa';
import { chiChuCai, chu, dem, Hop, type L } from './dungChung';
import g from './goc.module.css';
import s from './phong.module.css';
import o from './on.module.css';

const CHU = 'ABCDEFGH';

export interface BaiLam { traLoi: Record<string, number[]>; maCode: Record<string, string>; co: number[]; viTri: number }
/** Phòng ôn: đề hai thứ tiếng, hiện đáp án, làm lại, tra từ, dịch câu ảnh, hỏi CuongMini. Không truyền khi đang thi. */
export interface PhongOn {
  /** Gửi một câu hỏi tự gõ sang CuongMini. */
  hoi?: (cau: string) => void;
  /** Các câu đã hỏi CuongMini, đánh dấu nhỏ trên bảng số câu. */
  daHoi?: ReadonlySet<number>;
  dich?: (cauId: number) => Promise<BanChu>;
  /** Tài khoản được dịch bằng AI: phòng tự dịch sẵn câu đang xem và ba câu kế ở nền. */
  tuDich?: boolean;
  lamLai?: (cauIds: number[]) => Promise<unknown>;
}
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
  on?: PhongOn;
  /** Cột phải của phòng ôn (bình luận, CuongMini). `rong` tính bằng px; đóng thì bảng số câu rộng lại như thường. */
  phai?: { mo: boolean; rong: number; noiDung: ReactNode };
  /** Mỗi lần người thi rời cửa sổ (tổng số lần từ đầu lượt). */
  khiRoi?: (lan: number) => void;
  /** Dòng nhắc trên đầu cột câu hỏi (vd "Đề chưa có đáp án"). */
  loiNhac?: string | null;
  /** Khối dưới câu (bình luận…); nhận câu đang mở và đã xem đáp án chưa. */
  duoiCau?: (c: CauPhong, viTri: number, daXem: boolean) => ReactNode;
  /** Nút mở cột phải, nằm ở thanh dưới trên điện thoại. */
  nutDuoi?: ReactNode;
  /** Nút thêm cạnh "Xem lại sau" (vd Hỏi CuongMini). */
  nutCau?: (c: CauPhong, viTri: number) => ReactNode;
  /** Báo câu đang mở ra ngoài (ngữ cảnh CuongMini). */
  khiMoCau?: (c: CauPhong, viTri: number, chon: number[]) => void;
}

/** Tia sáng ngắn quanh ô chữ cái khi trả lời đúng. Tắt khi máy đặt giảm chuyển động. */
const LapLanh = () => <span className={s.tia} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ ['--g' as string]: `${i * 36}deg`, ['--x' as string]: i % 2 ? '25px' : '34px' }} />)}</span>;

export default function KhungThi(p: KhungThiProps) {
  const { L, luot, cau, dau } = p;
  const t = chu(L);
  const router = useRouter();
  const tinhGio = !!luot.hetHan;
  useAnKhungWeb(true, luot.cheDo === 'thi' || !!p.on);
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
    return [c.id, { dung: d.length && s0.length ? [...s0].sort().join() === [...d].sort().join() : null, dapAn: d, giaiThich: c.explanation ?? null, chon: s0, baiMau: c.baiMau }];
  })));
  const [xemAnh, setXemAnh] = useState(false);
  const [moDs, setMoDs] = useState(false);
  const [hoi, setHoi] = useState<'nop' | 'thoat' | null>(null);
  const [dangNop, setDangNop] = useState(false);
  const [dangKiem, setDangKiem] = useState(false);
  /** Phòng ôn: số câu đúng liền nhau trong lần mở này, và câu vừa đúng để ô chọn lấp lánh một lần. */
  const [chuoi, setChuoi] = useState(0); const [mung, setMung] = useState<number | null>(null);
  const [luuTt, setLuuTt] = useState<{ loi: boolean; luc: Date | null }>({ loi: false, luc: null });

  // ── Phòng ôn ──
  const on = p.on;
  const [ngu, datNgu] = useHaiNgu();
  const [hienVi, setHienVi] = useState<Record<number, true>>({});
  const [ban, setBan] = useState<Record<number, BanChu>>(() => Object.fromEntries(cau.filter((c) => c.banChu).map((c) => [c.id, c.banChu!])));
  const [dangDich, setDangDich] = useState<ReadonlySet<number>>(new Set()); const [hongDich, setHongDich] = useState<Record<number, string>>({});
  const [traTu, setTraTu] = useState(false); const [tuMo, setTuMo] = useState<TuMo | null>(null);
  const cotRef = useRef<HTMLElement>(null);
  const chuaLuu = useRef(bd.tuMay); // có thay đổi chưa lưu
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
    if (!chuaLuu.current || daNop.current) return;
    chuaLuu.current = false;
    try {
      await pRef.current.luu(baiRef.current);
      setLuuTt({ loi: false, luc: new Date() });
      try { localStorage.removeItem(khoaMay); } catch { /* bỏ qua */ }
    } catch {
      chuaLuu.current = true;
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
    chuaLuu.current = true; setI(k); setMoDs(false); cotRef.current?.scrollTo({ top: 0 });
  }, [cau.length]);
  const bam = useCallback((k: number) => {
    if (!c || c.kind !== 'MCQ' || kq[c.id] || daNop.current) return;
    chuaLuu.current = true;
    setChon((x) => {
      const cu = x[String(c.id)] ?? [];
      const moi = cu.includes(k) ? cu.filter((y) => y !== k) : c.multiSelect ? [...cu, k].sort((a, b) => a - b) : [k];
      return { ...x, [String(c.id)]: moi };
    });
  }, [c, kq]);
  const danhDau = useCallback(() => { if (!c) return; chuaLuu.current = true; setDg((x) => { const y = new Set(x); if (y.has(c.id)) y.delete(c.id); else y.add(c.id); return y; }); }, [c]);
  const kiem = useCallback(async () => {
    if (!c || !pRef.current.kiem || kq[c.id]) return;
    setDangKiem(true);
    try { await luuNgay(); const r = await pRef.current.kiem(c.id, chon[String(c.id)] ?? []); setKq((x) => ({ ...x, [c.id]: r })); if (r.dung != null) { setChuoi((x) => (r.dung ? x + 1 : 0)); setMung(r.dung ? c.id : null); } }
    catch (e) { toast.error(loiCua(e, t('Chưa kiểm tra được câu này. Thử lại nhé.', 'Could not check this one. Please try again.'), L)); }
    finally { setDangKiem(false); }
  }, [c, kq, chon, luuNgay, t]);

  // Dịch câu ảnh ở nền: câu đang xem trước, rồi ba câu kế, nhiều nhất hai lượt cùng lúc. Bản dịch dùng chung cho mọi người nên mỗi
  // trang ảnh chỉ tốn một lần. Hết hạn mức hoặc không phải Pro thì dừng hẳn, không gửi tiếp cho từng câu.
  const dangChay = useRef(new Set<number>()); const nghiDich = useRef(false); const hongRef = useRef(new Set<number>());
  const xemRef = useRef({ i, ban, chu: true }); xemRef.current = { i, ban, chu: ngu.chu };
  const bomDich = useCallback(() => {
    const f = pRef.current.on; const ds = pRef.current.cau;
    if (!f?.dich || !f.tuDich || nghiDich.current || !xemRef.current.chu) return;
    for (let k = xemRef.current.i; k <= xemRef.current.i + 3 && k < ds.length; k++) {
      const x = ds[k]; const dau2 = k === xemRef.current.i;
      if (!x.chiAnh || !x.imageUrl || x.id <= 0 || xemRef.current.ban[x.id] || dangChay.current.has(x.id) || hongRef.current.has(x.id) || laViet(x.docMay ?? '')) continue;
      if (dangChay.current.size >= (dau2 ? 3 : 2)) return;
      dangChay.current.add(x.id); setDangDich(new Set(dangChay.current));
      f.dich(x.id).then((b) => { xemRef.current.ban = { ...xemRef.current.ban, [x.id]: b }; setBan((y) => ({ ...y, [x.id]: b })); }).catch((e) => {
        const ma = (e as { response?: { status?: number } })?.response?.status;
        hongRef.current.add(x.id); if (ma === 400 || ma === 403 || ma === 429) nghiDich.current = true;
        setHongDich((y) => ({ ...y, [x.id]: loiCua(e, chu(pRef.current.L)('Chưa dịch được câu này.', 'Could not translate this one.'), pRef.current.L) }));
      }).finally(() => { dangChay.current.delete(x.id); setDangDich(new Set(dangChay.current)); bomDich(); });
    }
  }, []);
  useEffect(() => { const h = setTimeout(bomDich, 300); return () => clearTimeout(h); }, [i, ngu.chu, on?.tuDich, bomDich]);
  const thuLaiDich = (id: number) => { hongRef.current.delete(id); nghiDich.current = false; setHongDich(({ [id]: _, ...y }) => y); bomDich(); };
  // Giữ chiều cao khối chữ lúc thay bản dịch vào, để ảnh đề và các ô đáp án bên dưới không nhảy.
  const khoiChu = useRef<HTMLDivElement>(null); const caoChu = useRef<Record<number, number>>({});
  useEffect(() => { if (c && !ban[c.id] && khoiChu.current) caoChu.current[c.id] = khoiChu.current.offsetHeight; });
  const lamLai = useCallback(async (ids: number[]) => {
    const f = pRef.current.on?.lamLai; if (!f || !ids.length) return;
    try {
      await luuNgay(); await f(ids);
      const bo = new Set(ids);
      setKq((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !bo.has(Number(k)))));
      setChon((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !bo.has(Number(k)))));
      if (ids.length > 1) di(cau.findIndex((x) => bo.has(x.id)));
    } catch (e) { toast.error(loiCua(e, chu(pRef.current.L)('Chưa đặt lại được câu. Thử lại nhé.', 'Could not reset it. Please try again.'), pRef.current.L)); }
  }, [luuNgay, di, cau]);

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
  const bc = on ? ban[c.id] : undefined;
  // Câu ảnh đã có bản chữ: phương án hiện bằng chữ Anh Việt, miễn là đủ số.
  const may = on && c.chiAnh && !bc && c.docMay ? tachDocMay(c.docMay, c.options?.length ?? 0) : null;
  const gocViet = laViet(c.docMay ?? '');
  const pa = (c.options ?? []).map((x, y) => (bc && bc.options.length === c.options!.length ? { text: bc.options[y] } : may?.pa && chiChuCai(c) ? { text: thoatHtml(may.pa[y]) } : x));
  const coVi = !!on && (!!bc || tachNgu(c.prompt).vi != null || pa.some((x) => tachNgu(x.text).vi != null));
  const anVi = ngu.doan && ngu.muc === 'hai' && !hienVi[c.id] && !kq[c.id];
  const cauSai = on?.lamLai ? cau.filter((x) => kq[x.id]?.dung === false).map((x) => x.id) : [];
  const Chu = ({ html, inline, loiGiai }: { html: string; inline?: boolean; loiGiai?: boolean }) => (on ? <HaiNgu html={html} muc={ngu.muc} anVi={anVi && !loiGiai} inline={inline} loiGiai={loiGiai} /> : <ExamRichContent html={html} L={L} inline={inline} loiGiai={loiGiai} />);
  // Câu ảnh mà kho đã có đúng câu đó bằng chữ: hiện như câu chữ, trang gốc xem khi cần.
  const coHai = !!c.imageUrl && (!c.chiAnh || !!bc?.coSan) && c.kind === 'MCQ';
  const coAnh = coHai || (!!c.imageUrl && !!c.chiAnh); const anChu = !!on && coAnh && !ngu.chu;
  const laAnh = !!c.imageUrl && (coHai ? (on ? anChu : xemAnh) : !!c.chiAnh);
  const chiChu = laAnh && (anChu || !c.chiAnh || chiChuCai({ chiAnh: true, options: pa }));
  const trong = cau.findIndex((x) => !daLam(x)); const soTrong = cau.length - soLam;
  const phimMax = Math.max(...cau.map((x) => x.options?.length ?? 0), 0);
  const tt = (idx: number) => (k ? (k.dapAn.includes(idx) ? 'dung' : chonNay.includes(idx) && k.dung !== null ? 'sai' : undefined) : chonNay.includes(idx) ? 'chon' : undefined);
  const ttO = (x: CauPhong) => { const r = kq[x.id]; return r && r.dung != null ? (r.dung ? 'dung' : 'sai') : daLam(x) ? 'roi' : undefined; };
  const soDung = on ? cau.filter((x) => kq[x.id]?.dung === true).length : 0; const soSai = on ? cau.filter((x) => kq[x.id]?.dung === false).length : 0; const soKiem = soDung + soSai;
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
      <div className={s.vach} role="progressbar" aria-valuemin={0} aria-valuemax={cau.length} aria-valuenow={soLam} aria-label={t('Số câu đã làm', 'Questions done')}>{soKiem ? <><i style={{ width: `${(soDung / cau.length) * 100}%` }} /><i data-tt="sai" style={{ width: `${(soSai / cau.length) * 100}%` }} /><i data-tt="lam" style={{ width: `${(Math.max(0, soLam - soDung - soSai) / cau.length) * 100}%` }} /></> : <i style={{ width: `${(soLam / cau.length) * 100}%` }} />}</div>

      <div className={s.than} data-phai={p.phai ? (p.phai.mo ? 'mo' : 'dong') : undefined} style={p.phai ? { ['--rp' as string]: `${p.phai.rong}px` } : undefined}>
        <main className={`${s.cau} ${traTu ? o.tra : ''}`} ref={cotRef}>
          <div className={s.cot}>
            {p.loiNhac && i === 0 && <p className={s.nhan} style={{ marginBottom: 14 }} role="note">{p.loiNhac}</p>}
            <div className={s.hq}>
              <b aria-live="polite">{t(`Câu ${i + 1} trên ${cau.length}`, `Question ${i + 1} of ${cau.length}`)}</b>
              {coHai && !on && (
                <div className={s.xem} role="group" aria-label={t('Cách xem đề', 'Question view')}>
                  <button type="button" aria-pressed={!xemAnh} onClick={() => setXemAnh(false)}>{t('Chữ', 'Text')}</button>
                  <button type="button" aria-pressed={xemAnh} onClick={() => setXemAnh(true)}>{t('Trang đề gốc', 'Original page')}</button>
                </div>
              )}
              {p.nutCau?.(c, i)}
              <button type="button" className={g.phu} data-bat={dg.has(c.id)} aria-pressed={dg.has(c.id)} onClick={danhDau}>{t('Xem lại sau', 'Review later')}</button>
            </div>

            {on && <ThanhNgu L={L} v={ngu} dat={datNgu} coVi={coVi} coAnh={coAnh} traTu={traTu} datTraTu={(x) => { setTraTu(x); if (!x) setTuMo(null); }} />}
            {traTu && <p className={s.nhan} style={{ margin: '-8px 0 14px' }} role="status">{t('Bấm vào một từ tiếng Anh để xem nghĩa. Tắt Tra từ để chọn đáp án.', 'Click an English word for its meaning. Turn it off to pick an answer.')}</p>}
            {/* Chữ của câu ảnh: chữ máy đọc có ngay, bản Anh Việt thay vào đúng chỗ đó khi dịch xong. */}
            {on && c.chiAnh && laAnh && !anChu && (
              <div className={o.khoiChu} key={`c${c.id}`} ref={khoiChu} style={bc && caoChu.current[c.id] ? { minHeight: caoChu.current[c.id] } : undefined}>
                {bc ? <div className={s.hoi}>{Chu({ html: bc.prompt })}</div> : (<>
                  {may && <p className={`${s.hoi} ${o.may}`} lang={gocViet ? 'vi' : undefined}>{lietKeChu(may.de)}</p>}
                  {ngu.muc !== 'en' && dangDich.has(c.id) && <div className={o.cho} aria-hidden="true">{Array.from({ length: Math.min(5, Math.max(1, (may?.de ?? '').split('\n').length)) }, (_, y) => <i key={y} />)}</div>}
                  <p className={o.tt} role="status" data-chay={dangDich.has(c.id)}>
                    {dangDich.has(c.id) ? t('Đang dịch sang tiếng Việt. ', 'Translating into Vietnamese. ') : hongDich[c.id] ? <>{hongDich[c.id]} <button type="button" className={g.gach} onClick={() => thuLaiDich(c.id)}>{t('Thử lại', 'Try again')}</button> </> : on.dich && !on.tuDich && !gocViet ? <>{t('Bản tiếng Việt cần tài khoản Pro. ', 'The Vietnamese version needs Pro. ')}<a className={g.gach} href="/pro">{t('Xem gói Pro', 'See Pro')}</a> </> : ''}
                    {may && t('Chữ bên trên do máy đọc từ ảnh, có thể sai vài ký tự.', 'The text above was read from the image and may contain small errors.')}
                  </p>
                </>)}
              </div>)}
            {laAnh
              ? <TrangDeAnh key={c.id} url={c.imageUrl!} so={i + 1} L={L} />
              : <div className={s.hoi} key={c.id}>{Chu({ html: c.chiAnh && bc ? bc.prompt : c.prompt })}</div>}
            {on && coHai && !anChu && <details className={o.goc} open={xemAnh} onToggle={(e) => setXemAnh(e.currentTarget.open)}><summary>{t('Xem trang đề gốc', 'See the original page')}</summary>{xemAnh && <TrangDeAnh key={c.id} url={c.imageUrl!} so={i + 1} L={L} />}</details>}
            {on && anVi && coVi && !anChu && <button type="button" className={`${g.phu} ${o.hienVi}`} data-khong-tra onClick={() => setHienVi((x) => ({ ...x, [c.id]: true }))}>{t('Hiện tiếng Việt câu này', 'Show the Vietnamese')}</button>}
            {c.kind === 'MCQ' && c.multiSelect && <p className={s.nhan}>{c.selectCount > 1 ? t(`Chọn ${c.selectCount} đáp án`, `Choose ${c.selectCount} answers`) : t('Chọn một hoặc nhiều đáp án', 'Choose one or more answers')}</p>}

            {c.kind === 'MCQ' && (
              <div className={`${s.pa} ${chiChu ? s.ngang : ''}`} role="group" aria-label={t('Phương án', 'Options')}>
                {pa.map((x0, x) => (
                  <button key={x} type="button" data-tt={tt(x)} aria-pressed={chonNay.includes(x)} aria-disabled={!!k} onClick={() => bam(x)}
                    aria-label={chiChu ? `${CHU[x]}${k?.dapAn.includes(x) ? t(', đáp án đúng', ', correct answer') : ''}` : undefined}>
                    <kbd>{CHU[x]}{mung === c.id && k?.dung && k.dapAn.includes(x) && <LapLanh />}</kbd>{!chiChu && <span className={s.chu}>{Chu({ html: x0.text, inline: true })}</span>}
                  </button>
                ))}
              </div>
            )}
            {c.kind === 'CODE' && (<>
              {c.expectedOutput && <div className={s.cho}><b>{t('Kết quả mong đợi', 'Expected output')}</b><pre>{c.expectedOutput}</pre></div>}
              <SoanMa key={c.id} L={L} motTep ngon={c.language} nhan={t(`Mã nguồn câu ${i + 1}`, `Code for question ${i + 1}`)} tep={[{ ten: TEN_TEP[c.language ?? ''] ?? 'answer.txt', ma: code[c.id] ?? c.starterCode ?? '' }]}
                doi={(d) => { chuaLuu.current = true; setCode((x) => ({ ...x, [c.id]: d[0].ma })); }} />
              <p className={s.nhan}>{t('Câu này do AI chấm theo tiêu chí khi bạn nộp bài.', 'AI marks this one against the rubric when you submit.')}</p>
            </>)}

            {p.kiem && !k && (c.kind === 'MCQ' || on) && <div className={s.kiem}>
              {c.kind === 'MCQ' && <button type="button" className={g.chinh} disabled={dangKiem || !chonNay.length} onClick={() => void kiem()}>{dangKiem ? t('Đang kiểm tra', 'Checking') : t('Kiểm tra', 'Check answer')}</button>}
              {on && !chonNay.length && <button type="button" className={g.phu} disabled={dangKiem} onClick={() => void kiem()}>{c.kind === 'MCQ' ? t('Hiện đáp án', 'Show the answer') : t('Xem bài mẫu', 'Show the model answer')}</button>}
            </div>}
            {k && (
              <div className={s.gt} role="status">
                <h3 data-dung={k.dung === null ? undefined : k.dung}>{c.kind !== 'MCQ' ? t('Bài mẫu', 'Model answer') : !k.dapAn.length ? t('Câu này chưa có đáp án', 'No answer key for this question yet') : k.dung ? <>{t('Đúng rồi', 'Correct')}{mung === c.id && chuoi > 1 && <em className={s.chuoi}>{t(`${chuoi} câu đúng liền nhau`, `${chuoi} in a row`)}</em>}</> : t(`Đáp án đúng là ${chuDung(k.dapAn)}`, `The correct answer is ${chuDung(k.dapAn)}`)}</h3>
                {k.baiMau && <pre className={s.mau}>{k.baiMau}</pre>}
                {k.giaiThich ? Chu({ html: k.giaiThich, loiGiai: true }) : k.dapAn.length > 0 && c.chiAnh && <p className={g.mo}>{t('Đáp án tham khảo, chưa có người soát.', 'Reference answer, not yet reviewed.')}</p>}
              </div>
            )}
            {k && on?.lamLai && c.kind === 'MCQ' && <div className={s.kiem}><button type="button" className={g.phu} onClick={() => void lamLai([c.id])}>{t('Làm lại câu này', 'Try this one again')}</button></div>}
            {on && !anChu && <TuKhoaDe key={`t${c.id}`} ds={bc?.tuKhoa ?? c.tuKhoa ?? []} L={L} anNghia={anVi} mo={(x) => setTuMo({ tu: x.tu, nghia: x.vi, doc: x.doc ?? undefined, vd: x.vd, nn: x.nn })} />}
            {p.duoiCau?.(c, i, !!k)}
          </div>
        </main>

        {moDs && <button type="button" className={g.nenmo} tabIndex={-1} aria-label={t('Đóng danh sách câu', 'Close question list')} onClick={() => setMoDs(false)} />}
        <aside className={s.ben} data-mo={moDs} aria-label={t('Danh sách câu', 'Question list')}>
          <h2>{t(`${soLam} trên ${cau.length} câu đã làm`, `${soLam} of ${dem(cau.length, 'question')} done`)}{soKiem > 0 && <span><b data-tt="dung">{t(`${soDung} đúng`, `${soDung} right`)}</b>{soSai > 0 && <b data-tt="sai">{t(`${soSai} sai`, `${soSai} wrong`)}</b>}</span>}</h2>
          <div className={s.o10}>
            {cau.map((x, y) => (
              <button key={x.id} type="button" data-tt={ttO(x)} aria-current={y === i ? 'true' : undefined} onClick={() => di(y)}
                aria-label={`${t('Câu', 'Question')} ${y + 1}, ${kq[x.id]?.dung === false ? t('sai', 'wrong') : kq[x.id]?.dung ? t('đúng', 'correct') : daLam(x) ? t('đã làm', 'done') : t('chưa làm', 'not done')}${dg.has(x.id) ? t(', xem lại sau', ', review later') : ''}${on?.daHoi?.has(x.id) ? t(', đã hỏi CuongMini', ', asked CuongMini') : ''}`}>
                {y + 1}{dg.has(x.id) && <u />}{on?.daHoi?.has(x.id) && <s />}
              </button>
            ))}
          </div>
          <div className={s.cg}>
            <span>{t('Ô xanh: đã làm', 'Green: done')}</span>
            {p.kiem && <span>{t('Dấu ✓: đúng. Dấu ×: sai', '✓: correct. ×: wrong')}</span>}
            <span>{t('Chấm cam: xem lại sau', 'Orange dot: review later')}</span>
            {!!on?.daHoi?.size && <span>{t('Gạch dưới: đã hỏi CuongMini', 'Underlined: asked CuongMini')}</span>}
          </div>
          {cauSai.length > 0 && <button type="button" className={g.phu} onClick={() => { setMoDs(false); void lamLai(cauSai); }}>{t(`Làm lại ${cauSai.length} câu sai`, `Redo ${dem(cauSai.length, 'wrong answer')}`)}</button>}
          <p className={s.cg} style={{ marginTop: 'auto' }}>{phimMax > 0 ? t(`Phím 1 đến ${phimMax} chọn đáp án. Mũi tên đổi câu. F đánh dấu.`, `Keys 1 to ${phimMax} pick an answer. Arrows change question. F marks it.`) : ''}</p>
        </aside>
        {p.phai?.mo && p.phai.noiDung}
      </div>

      <footer className={s.duoi}>
        <button type="button" className={g.phu} disabled={i === 0} onClick={() => di(i - 1)} aria-label={t('Câu trước', 'Previous')}><span className={s.rong}>{t('Câu trước', 'Previous')}</span><span className={s.hep} aria-hidden="true">←</span></button>
        <button type="button" className={`${g.phu} ${s.mods}`} aria-expanded={moDs} onClick={() => setMoDs((x) => !x)} aria-label={t(`Danh sách câu, đang ở câu ${i + 1} trên ${cau.length}`, `Question list, ${i + 1} of ${cau.length}`)}><span className={s.rong}>{t(`Câu ${i + 1}/${cau.length}`, `${i + 1} of ${cau.length}`)}</span><span className={s.hep}>{i + 1}/{cau.length}</span></button>
        {p.nutDuoi}
        <span data-loi={luuTt.loi} role={luuTt.loi ? 'alert' : undefined}>{luuTt.loi ? t('Mất kết nối. Bài đang giữ trên máy bạn và sẽ tự lưu lại.', 'You are offline. Your answers are kept on this device and will be saved.') : luuTt.luc ? t(`Đã lưu lúc ${luuTt.luc.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`, `Saved at ${luuTt.luc.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`) : t('Bài tự lưu sau mỗi lần chọn', 'Saved after every answer')}</span>
        <button type="button" className={g.phu} disabled={i === cau.length - 1} onClick={() => di(i + 1)} aria-label={t('Câu sau', 'Next')}><span className={s.rong}>{t('Câu sau', 'Next')}</span><span className={s.hep} aria-hidden="true">→</span></button>
      </footer>

      {on && <TraTu L={L} bat={traTu} khung={cotRef} mo={tuMo} datMo={setTuMo} hoi={on.hoi} />}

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
