'use client';

/**
 * Học từ vựng — bản web của màn "Học từ vựng" trong app CT Language (`Modules/HocTuVung/HocTuVungCTL.swift`), 24/11/2026.
 * Từ trên xuống: thẻ HÔM NAY (x/N từ mới + "Học tiếp" bài kế + "Ôn n thẻ đến hạn") · thống kê (đã học, đã thuộc, đang ôn,
 * chuỗi ngày; học lại / ôn đã thuộc / chỉ từ khó) · chọn lộ trình (en: IELTS 0 → 8.0 = Ngày 1 → 440, 20 từ/ngày · theo chủ
 * đề, gồm các nhóm "Chuyên ngành · môn") · danh sách nhóm / bài có tiến độ.
 * Dùng CHUNG với app theo tài khoản: từ đã học ⇒ thẻ trong sổ "Học từ vựng" (ôn lặp + máy kia thấy "đã học"), chuỗi ngày,
 * lịch ôn. Chỉ ở trình duyệt: mục tiêu/ngày, "đã biết / khó / số lần đúng", bài gần nhất (app cũng giữ trên máy).
 * `?nhom=<mã>` mở thẳng một nhóm (lộ trình theo chủ đề) · `?bai=<id>` mở thẳng một bài.
 * Bù cho bằng app (24/11/2026): thẻ "Đợt kiểm tra đến hạn" (đợt 4 ngày — app báo bằng thông báo đẩy, web hiện ở đây) ·
 * câu ngữ pháp chèn trong phiên học (trường `nguPhap` của lộ trình) · "Từ của tôi" (lọc, ôn lại, đánh dấu) · nói theo + chấm
 * phát âm trên thẻ từ.
 */
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle, ArrowRight, BadgeCheck, Bookmark, BookOpenText, CalendarClock, ChevronDown, Clock3, Flame, FastForward, GraduationCap,
  LayoutGrid, Loader2, Play, RefreshCw, Repeat, Search, Settings2, TrendingUp,
} from 'lucide-react';
import { KhungCTL, Vong, capCss, css as s, useBao } from '@/components/language/ctl/chung';
import { TuBaiKe } from '@/components/language/ctl/TuBaiKe';
import { PhienHoc, type CheDoPhien } from '@/components/language/ctl/PhienHoc';
import { OnThe } from '@/components/language/ctl/OnThe';
import { TuCuaToi, type MucTuCuaToi } from '@/components/language/ctl/TuCuaToi';
import { apiHocTuVung, loiMang, nnTuCode, type BaiHtv, type LoTrinhHtv, type NguPhapGoiY, type TheoHtv, type TomTatBaiHtv } from '@/lib/ctlanguage/api';
import { useSoTu } from '@/lib/ctlanguage/dongBo';
import { useChuoiChung } from '@/lib/ctlanguage/chuoi';
import {
  MUC_TIEU_CHON, SO_NGAY_DOT, daGapTu, doiDot, donDotRong, dotDenHan, dotSapToi, moiHomNay, thuocTu, tienDoBai, tuCua, tuCuaDot,
  type DotOn, type KhoHtv, type TuHoc,
} from '@/lib/ctlanguage/hocTuVung';
import { khoHtv } from '@/lib/ctlanguage/khoTrinhDuyet';
import { denHan, khoaNgay, nguonSoHtv, soNgayLienTiep, soTheoNguon, theHtvTheoKhoa, theTrongSo, type NnCTL } from '@/lib/ctlanguage/soTu';
import { maVung, tenTieng, useChu, useTieng } from '@/app/language/chu/chung';
import { useNoiDung } from '@/app/language/chu/noiDung';
import { CHU_LUYEN } from '@/app/language/chu/luyen';

type Tx = (typeof CHU_LUYEN)['vi'];

const DEM_LT = new Map<string, LoTrinhHtv>();
const CAP: Record<NnCTL, string[]> = { en: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], ja: ['N5', 'N4', 'N3', 'N2', 'N1'], zh: ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6'] };

function tenLoTrinh(tx: Tx, l: TheoHtv, nn: NnCTL, soNgay?: number) {
  if (l === 'chu-de') return { ten: tx.theoChuDe, moTa: nn === 'en' ? tx.theoChuDeAnh : tx.theoChuDeMo };
  if (nn === 'en') return { ten: tx.loTrinhIelts, moTa: soNgay ? tx.loTrinhIeltsMo(soNgay) : tx.loTrinhIeltsNgan };
  return nn === 'zh' ? { ten: tx.theoHsk, moTa: tx.theoHskMo } : { ten: tx.theoJlpt, moTa: tx.theoJlptMo };
}

type Mo = {
  loai: 'phien'; ten: string; baiId: string | null; tu: TuHoc[]; cheDo: CheDoPhien;
  nguPhap?: NguPhapGoiY | null; cap?: string | null; dotId?: string | null;
} | { loai: 'on' } | { loai: 'tuCuaToi' } | null;

const ngayNgan = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;
const tuHocCua = (t: KhoHtv['tu'][string]): TuHoc => ({ k: t.k, id: t.id0 ?? -1, chu: t.chu, doc: t.doc, nghia: t.nghia, cap: t.cap, viDu: t.viDu, viDuNghia: t.viDuNghia });

/** Thẻ "Bạn còn nhớ các từ 4 ngày qua đã học không?" (app `TheDotOnHTV`) — web không có thông báo đẩy nên đây là lời nhắc. */
function TheDotOn({ d, kho, kiemTra, doi }: { d: DotOn; kho: KhoHtv; kiemTra: () => void; doi: () => void }) {
  const tx = useChu(CHU_LUYEN);
  const ds = tuCuaDot(kho, d);
  const b = new Date(d.batDau);
  const cuoi = new Date(b.getFullYear(), b.getMonth(), b.getDate() + SO_NGAY_DOT - 1);
  return (
    <div className={`${s.card} ${s.cardPad}`} style={{ marginBottom: 12, borderColor: 'color-mix(in srgb, #7c3aed 45%, var(--lh-line))', background: 'color-mix(in srgb, #7c3aed 6%, var(--lh-surface))' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <CuongMiniRobot size={56} mood="vay" choi={false} />
        <div className={s.minh}>
          <div className={s.dangLabel} style={{ color: '#7c3aed' }}>{tx.dotDenHan}</div>
          <div className={s.h3} style={{ fontSize: 18, marginTop: 2 }}>{tx.conNho}</div>
          <div className={s.note}>{tx.tuHocTu(ds.length, ngayNgan(b), ngayNgan(cuoi), d.soLanDoi ? tx.daDoi(d.soLanDoi) : '')}</div>
        </div>
      </div>
      <div className={s.chips} style={{ marginTop: 12, gap: 6 }}>
        {ds.slice(0, 8).map((t) => <span key={t.k} className={`${s.chip} ${s.chipNho}`}>{t.chu}</span>)}
        {ds.length > 8 ? <span className={s.note} style={{ alignSelf: 'center' }}>+{ds.length - 8}</span> : null}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <button type="button" className={`${s.btn} ${s.btnLon}`} style={{ flex: '1 1 200px', background: '#7c3aed', color: '#fff' }} onClick={kiemTra}>
          <BadgeCheck size={18} /> {tx.kiemTraToi}</button>
        <button type="button" className={`${s.btn} ${s.btnPhu}`} style={{ flex: '1 1 120px' }} onClick={doi}><Clock3 size={15} /> {tx.chua}</button>
        <button type="button" className={`${s.btn} ${s.btnPhu}`} style={{ flex: '1 1 120px' }} onClick={doi}><FastForward size={15} /> {tx.boQua}</button>
      </div>
      <p className={s.note} style={{ marginTop: 8, fontSize: 12.5 }}>{tx.dotGiai}</p>
    </div>
  );
}

export default function HocTuVungPage() {
  const tx = useChu(CHU_LUYEN);
  const nt = useTieng();
  const nd = useNoiDung('chuyenNganh');
  const code = String(useParams().code);
  const nn = nnTuCode(code);
  const kho = khoHtv.useGiaTri();
  const so = useSoTu();
  // Chuỗi CHUNG của tài khoản (web · desktop · iOS, mọi nguồn) — số trên máy chỉ là lưới đỡ khi chưa tải / mất mạng.
  const chuoiSv = useChuoiChung(so.dangNhap, so.guong.ngay.size);
  const { hien, nut: bao } = useBao();
  const [lt, setLt] = useState<LoTrinhHtv | null>(null);
  const [loiGoc, setLoi] = useState<unknown>(null);
  const loi = loiGoc ? loiMang(loiGoc, nt) : null;
  const [mo, setMo] = useState<Set<string>>(new Set());
  const [dangMo, setDangMo] = useState<string | null>(null);
  const [phien, setPhien] = useState<Mo>(null);
  const [caiDat, setCaiDat] = useState(false);
  /** Mục 84: bảng Cài đặt mở BÊN DƯỚI màn đang xem (1024×660 ⇒ ngoài khung nhìn, tưởng nút không chạy) ⇒ cuộn tới. */
  const caiDatRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!caiDat) return;
    const id = window.setTimeout(() => {
      const el = caiDatRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      el.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(id);
  }, [caiDat]);
  const [loc, setLoc] = useState<'tat-ca' | 'chu-de' | 'chuyen-nganh'>('tat-ca');
  const [tim, setTim] = useState('');
  const [bayGio, setBayGio] = useState(() => new Date());
  const [daDoi, setDaDoi] = useState<string | null>(null);

  // Đồng hồ phút: đợt tới hạn lúc 9:00 thì thẻ tự hiện dù trang mở từ trước. Mở trang ⇒ đóng các đợt rỗng đã hết 4 ngày.
  useEffect(() => {
    const k = khoHtv.lay(), k2 = donDotRong(k);
    if (k2 !== k) khoHtv.dat(() => k2);
    const t = setInterval(() => setBayGio(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const loai: TheoHtv = (nn && kho.caiDat.loTrinh[nn]) || 'cap';
  const datLoai = (l: TheoHtv) => { if (!nn) return; khoHtv.dat((k) => ({ ...k, caiDat: { ...k.caiDat, loTrinh: { ...k.caiDat.loTrinh, [nn]: l } } })); setMo(new Set()); };

  // ?nhom= / ?bai= (từ Sổ chuyên ngành, hub…). Đọc trong effect: khi điều hướng phía client, Next đổi URL SAU lần vẽ đầu.
  useEffect(() => {
    const thamSo = new URLSearchParams(window.location.search);
    const n = thamSo.get('nhom');
    if (n && nn) { if (loai !== 'chu-de') datLoai('chu-de'); setMo(new Set([n])); setNhomDich(n); if (n.startsWith('cn-')) setLoc('chuyen-nganh'); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /**
   * Mục 83 (21/12/2026): mở từ Sổ chuyên ngành (`?nhom=cn-…`) — trước đây đầu trang vẫn "Học tiếp: Chào hỏi…" còn nhóm vừa
   * mở nằm sâu bên dưới. Nay: thanh ngữ cảnh ở đầu trang (học bài kế của ĐÚNG nhóm đó) + cuộn tới nhóm.
   */
  const [nhomDich, setNhomDich] = useState<string | null>(null);
  const nhomDaCuon = useRef(false);

  useEffect(() => {
    if (!nn) return;
    const k = `${nn}|${loai}`;
    const co = DEM_LT.get(k);
    setLt(co ?? null);
    setLoi(null);
    if (co) return;
    let song = true;
    apiHocTuVung.loTrinh(nn, loai).then((d) => { DEM_LT.set(k, d); if (song) setLt(d); }).catch((e) => song && setLoi(e));
    return () => { song = false; };
  }, [nn, loai]);

  // Thẻ sổ "Học từ vựng" của tài khoản (học trên điện thoại cũng hiện ở đây).
  const theHtv = useMemo(() => (nn ? theHtvTheoKhoa(so.guong, nn) : new Map()), [so.guong, nn]);
  const soHtv = useMemo(() => (nn ? soTheoNguon(so.guong, nn, nguonSoHtv(nn)).map((x) => x.id) : []), [so.guong, nn]);
  const denHanOn = useMemo(() => (nn ? denHan(theTrongSo(so.guong, nn, soHtv), new Date()) : []), [so.guong, nn, soHtv]);

  const gapK = useCallback((k: string) => !!nn && daGapTu(kho, theHtv, nn, k), [kho, theHtv, nn]);
  const tatCaBai = useMemo(() => lt?.nhom.flatMap((n) => n.bai) ?? [], [lt]);
  const baiKe = useMemo(() => {
    const conMoi = (b: TomTatBaiHtv) => (b.k ?? []).some((k) => !gapK(k));
    const g = nn ? kho.ganNhat[`${nn}|${loai}`] : undefined;
    const b = g ? tatCaBai.find((x) => x.id === g) : undefined;
    return b && conMoi(b) ? b : tatCaBai.find(conMoi) ?? null;
  }, [tatCaBai, gapK, kho.ganNhat, nn, loai]);

  const nhomNguCanh = useMemo(() => (nhomDich && lt ? lt.nhom.find((g) => g.ma === nhomDich) ?? null : null), [nhomDich, lt]);
  const baiKeNhom = useMemo(() => nhomNguCanh?.bai.find((b) => (b.k ?? []).some((k) => !gapK(k))) ?? null, [nhomNguCanh, gapK]);
  useEffect(() => {
    if (!nhomNguCanh || nhomDaCuon.current) return;
    nhomDaCuon.current = true;
    const id = window.setTimeout(() => document.getElementById(`nhom-${nhomNguCanh.ma}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    return () => window.clearTimeout(id);
  }, [nhomNguCanh]);

  // Mở sẵn nhóm chứa bài kế.
  useEffect(() => {
    if (!lt || mo.size || !baiKe) return;
    const n = lt.nhom.find((x) => x.bai.some((b) => b.id === baiKe.id));
    if (n) setMo(new Set([n.ma]));
  }, [lt, baiKe, mo.size]);

  const moBai = useCallback(async (id: string, cheDoEp?: CheDoPhien) => {
    if (!nn || dangMo) return;
    setDangMo(id);
    try {
      const b: BaiHtv = await apiHocTuVung.bai(nn, id);
      khoHtv.dat((k) => ({ ...k, ganNhat: { ...k.ganNhat, [`${nn}|${loai}`]: id } }));
      const conMoi = b.tu.some((w) => !gapK(w.k));
      setPhien({ loai: 'phien', ten: nd(b.ten), baiId: b.id, tu: b.tu, cheDo: cheDoEp ?? (conMoi ? 'hoc' : 'on'), nguPhap: b.nguPhap ?? null, cap: b.cap ?? null });
    } catch (e) { hien(loiMang(e, nt)); } finally { setDangMo(null); }
  }, [nn, dangMo, loai, gapK, hien, nt, nd]);

  useEffect(() => {
    const b = new URLSearchParams(window.location.search).get('bai');
    if (b && nn) void moBai(b);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!nn) return <KhungCTL code={code} dangO="hoc-tu-vung" tieuDe={tx.hocTuVung}><div className={s.trong}>{tx.mucNayCo}</div></KhungCTL>;

  // ── Số liệu ──
  const homNayK = khoaNgay(new Date());
  const tuMay = tuCua(kho, nn);
  const daCoK = new Set(tuMay.map((t) => t.k));
  const tuTaiKhoan = [...theHtv.entries()].filter(([k]) => !daCoK.has(k));
  const x = moiHomNay(kho, nn) + tuTaiKhoan.filter(([, t]) => khoaNgay(new Date(t.themLuc)) === homNayK && t.khoangNgay < 21).length;
  const n = kho.caiDat.mucTieu;
  const tatCaTu: MucTuCuaToi[] = [
    ...tuMay.map((t) => ({
      ...tuHocCua(t), kho: t.kho, thuoc: thuocTu(kho, theHtv, nn, t.k), daBiet: t.trangThai === 'daBiet', coThe: theHtv.has(t.k), hocLuc: t.hocLuc,
    })),
    ...tuTaiKhoan.map(([k, t]) => ({
      k, id: t.muc.id, chu: t.muc.chu, doc: t.muc.doc, nghia: t.muc.nghiaVi || t.muc.nghiaEn || '', thuoc: thuocTu(kho, theHtv, nn, k),
      chiTaiKhoan: true, coThe: true, hocLuc: t.themLuc,
    })),
  ];
  const dotHan = dotDenHan(kho, nn, bayGio);
  const dotKe = dotHan ? null : dotSapToi(kho, nn, bayGio);
  const thuoc = tatCaTu.filter((t) => t.thuoc);
  const dangOn = tatCaTu.filter((t) => !t.thuoc).sort((a, b) => Number(!!b.kho) - Number(!!a.kho));
  const khoDs = tatCaTu.filter((t) => t.kho);
  const tong = Math.max(lt?.tongTu ?? 0, tatCaTu.length);
  const chuoi = so.dangNhap ? Math.max(chuoiSv?.chuoi ?? 0, soNgayLienTiep(so.guong.ngay, new Date())) : null;
  const capTu = new Map<string, string>();
  for (const b of tatCaBai) for (const k of b.k ?? []) capTu.set(k, b.cap ?? '');
  const theoCap = new Map<string, number>();
  for (const t of thuoc) { const c = t.cap || capTu.get(t.k) || ''; if (c) theoCap.set(c, (theoCap.get(c) ?? 0) + 1); }

  const nhomHien = (lt?.nhom ?? []).filter((g) => {
    if (loai === 'chu-de' && loc === 'chuyen-nganh' && !g.ma.startsWith('cn-')) return false;
    if (loai === 'chu-de' && loc === 'chu-de' && g.ma.startsWith('cn-')) return false;
    const q = tim.trim().toLowerCase();
    const tim2 = (ten: string) => ten.toLowerCase().includes(q) || nd(ten).toLowerCase().includes(q);
    return !q || tim2(g.ten) || g.bai.some((b) => tim2(b.ten) || (b.mau ?? []).some((m) => m.toLowerCase().includes(q)));
  });
  const coCn = loai === 'chu-de' && (lt?.nhom ?? []).some((g) => g.ma.startsWith('cn-'));
  const soNgay = loai === 'cap' ? tatCaBai.filter((b) => /-ngay-\d+$/.test(b.id)).length : 0;
  const L = tenLoTrinh(tx, loai, nn, soNgay);
  const moNhom = (ten: string, ds: TuHoc[]) => { if (ds.length) setPhien({ loai: 'phien', ten, baiId: null, tu: ds.slice(0, 20), cheDo: 'on' }); };

  return (
    <KhungCTL code={code} dangO="hoc-tu-vung" tieuDe={tx.htvTieuDe(tenTieng(nn, nt))}>
      <p className={s.eyebrow}>{tenTieng(nn, nt)} · {L.ten}</p>
      <h1 className={s.h1}>{tx.hocTuVung}</h1>
      <p className={s.lede}>{tx.htvMo}</p>
      {!so.dangNhap ? (
        <div className={s.bao} style={{ marginTop: 14 }}>{tx.khongDangNhap}{' '}<Link href="/login">{tx.dangNhap}</Link> {tx.deDongBo}</div>
      ) : null}

      {/* ── Hôm nay ── */}
      <div className={s.section}>
        {dotHan ? (
          <TheDotOn d={dotHan} kho={kho} kiemTra={() => {
            setDaDoi(null);
            const ds = tuCuaDot(kho, dotHan).map(tuHocCua);
            setPhien({ loai: 'phien', ten: tx.tu4Ngay(ds.length), baiId: null, tu: ds, cheDo: 'kiemTraDot', dotId: dotHan.id });
          }} doi={() => { khoHtv.dat((k) => doiDot(k, dotHan.id)); setDaDoi(tx.daDoiMai); }} />
        ) : daDoi ? (
          <div className={s.bao} style={{ marginBottom: 12 }}><Clock3 size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {daDoi}</div>
        ) : null}
        {nhomNguCanh && (
          <div className={`${s.card} ${s.cardPad}`} role="status" style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <span style={{ flex: '1 1 260px', minWidth: 0 }}>
              <b>{tx.dangMoNhom(nd(nhomNguCanh.ten))}</b>
              <span className={s.note} style={{ display: 'block' }}>{tx.baiCuaNhom(nhomNguCanh.bai.length, baiKeNhom ? tx.baiKeNhom(nd(baiKeNhom.ten)) : tx.hetTuNhom)}</span>
            </span>
            {baiKeNhom && (
              <button type="button" className={s.btn} disabled={!!dangMo} onClick={() => moBai(baiKeNhom.id)}><Play size={15} /> {tx.hocBaiKeNhom}</button>
            )}
            <button type="button" className={s.chip} onClick={() => document.getElementById(`nhom-${nhomNguCanh.ma}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{tx.xemBaiNhom}</button>
            <button type="button" className={s.chip} onClick={() => setNhomDich(null)} aria-label={tx.anThanhNhom}>{tx.an}</button>
          </div>
        )}
        <div className={s.today}>
          <div className={s.todayRow}>
            <Vong tien={x / Math.max(1, n)}>
              <span className={s.ringSo}>{x}</span>
              <span className={s.ringNho}>{tx.trenTu(n)}</span>
            </Vong>
            <div className={s.minh}>
              <div className={s.todayTag}>{tx.homNay}</div>
              <div className={s.todayBig}>{x >= n ? tx.datMucTieu : tx.conTuMoi(n - x)}</div>
              <div className={s.todaySub}>{baiKe ? tx.baiKeTen(nd(baiKe.ten)) : lt ? tx.hetLoTrinh : loi ? tx.kiemTraMang : tx.dangTaiLt}</div>
              {dotKe ? (
                <div className={s.todaySub} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <CalendarClock size={14} /> {tx.dotKe(tuCuaDot(kho, dotKe).length, new Date(dotKe.hanHoi).toLocaleString(maVung(nt), { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }))}</div>
              ) : null}
            </div>
          </div>
          <div className={s.todayBtns}>
            <button type="button" className={s.todayMain} disabled={!baiKe || !!dangMo} onClick={() => baiKe && moBai(baiKe.id)}>
              {dangMo && dangMo === baiKe?.id ? <Loader2 size={18} className={s.spin} /> : <Play size={17} fill="currentColor" />}
              {!lt ? (loi ? tx.chuaTaiDuoc : tx.dangTaiLt) : !baiKe ? tx.daHocHet : tatCaTu.length ? tx.hocTiep : tx.batDauHoc}
            </button>
            <button type="button" className={s.todayPhu} disabled={!denHanOn.length} onClick={() => setPhien({ loai: 'on' })}
              title={so.dangNhap ? tx.onLapApp : tx.dangNhapOn}>
              <Repeat size={16} /> {!so.dangNhap ? tx.onLapCan : denHanOn.length ? tx.onTheHan(denHanOn.length) : tx.khongTheHan}
            </button>
          </div>
        </div>
      </div>

      {baiKe && <TuBaiKe nn={nn} baiId={baiKe.id} daGap={gapK} />}

      {/* ── Thống kê ── */}
      <div className={s.section}>
        <div className={s.statGrid}>
          <div className={s.statO}><BookOpenText size={17} className={s.statIco} /><div className={s.statSo}>{tatCaTu.length}</div><div className={s.statNhan}>{tx.daHocNho}</div></div>
          <div className={s.statO}><BadgeCheck size={17} className={s.statIco} /><div className={s.statSo}>{thuoc.length}</div><div className={s.statNhan}>{tx.daThuocNho}</div></div>
          <div className={s.statO}><RefreshCw size={17} className={s.statIco} /><div className={s.statSo}>{dangOn.length}</div><div className={s.statNhan}>{tx.dangOnNho}</div></div>
          <div className={s.statO}><Flame size={17} className={s.statIco} /><div className={s.statSo}>{chuoi ?? '—'}</div><div className={s.statNhan}>{tx.ngayLien}</div></div>
        </div>
        {tong > 0 ? (
          <div className={`${s.card} ${s.cardPad}`} style={{ marginTop: 10 }}>
            <div className={s.note}><b>{lt ? tx.caLoTrinh(tong.toLocaleString(maVung(nt))) : tx.tuCuaBan}</b> {tx.thuocDang(thuoc.length, dangOn.length)}</div>
            <div className={s.doan}>
              <i style={{ width: `${(thuoc.length / tong) * 100}%`, background: 'var(--lh-ok)' }} />
              <i style={{ width: `${(dangOn.length / tong) * 100}%`, background: 'var(--lh-warn)' }} />
            </div>
            <div className={s.chips} style={{ marginTop: 12 }}>
              <button type="button" className={s.chip} disabled={!dangOn.length} onClick={() => moNhom(tx.hocLaiDaHoc, dangOn)}><RefreshCw size={14} /> {tx.hocLaiDaHocSo(dangOn.length)}</button>
              <button type="button" className={s.chip} disabled={!thuoc.length} onClick={() => moNhom(tx.onDaThuoc, [...thuoc].sort(() => Math.random() - 0.5))}><BadgeCheck size={14} /> {tx.onDaThuocSo(thuoc.length)}</button>
              <button type="button" className={s.chip} disabled={!khoDs.length} onClick={() => moNhom(tx.chiTuKho, khoDs)}><AlertTriangle size={14} /> {tx.chiTuKhoSo(khoDs.length)}</button>
              <button type="button" className={s.chip} disabled={!tatCaTu.length} onClick={() => setPhien({ loai: 'tuCuaToi' })}><Bookmark size={14} /> {tx.tuCuaToiSo(tatCaTu.length)}</button>
              <button type="button" className={s.chip} onClick={() => setCaiDat(!caiDat)} data-on={caiDat || undefined} aria-expanded={caiDat}><Settings2 size={14} /> {tx.caiDat}</button>
            </div>
            <div className={s.chips} style={{ marginTop: 10, alignItems: 'center' }}>
              <span className={s.note}>{tx.thuocTheoCap}</span>
              {CAP[nn].map((c) => (
                <span key={c} className={`${s.chip} ${s.chipNho}`} style={theoCap.get(c) ? { ...capCss(c), background: 'var(--c2)', color: '#fff', borderColor: 'transparent' } : undefined}>
                  {c.replace('HSK', 'HSK ')} <span className={s.chipSo}>{theoCap.get(c) ?? 0}</span>
                </span>
              ))}
            </div>
          </div>
        ) : null}
        {caiDat || tong === 0 ? (
          <div ref={caiDatRef} tabIndex={-1} role="region" aria-label={tx.caiDatHtv} className={`${s.card} ${s.cardPad}`} style={{ marginTop: 10, display: 'grid', gap: 12, outline: 'none', scrollMarginTop: 72 }}>
            <div>
              <div className={s.h3}>{tx.mucTieuNgay}</div>
              <div className={s.seg} style={{ marginTop: 8 }}>
                {MUC_TIEU_CHON.map((v) => (
                  <button key={v} type="button" className={s.segBtn} data-on={kho.caiDat.mucTieu === v || undefined}
                    onClick={() => khoHtv.dat((k) => ({ ...k, caiDat: { ...k.caiDat, mucTieu: v } }))}>{tx.soTu(v)}</button>
                ))}
              </div>
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
              <input type="checkbox" checked={kho.caiDat.tuDoc} onChange={(e) => khoHtv.dat((k) => ({ ...k, caiDat: { ...k.caiDat, tuDoc: e.target.checked } }))} />{tx.tuDoc}</label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
              <input type="checkbox" checked={kho.caiDat.ghepNguPhap !== false} onChange={(e) => khoHtv.dat((k) => ({ ...k, caiDat: { ...k.caiDat, ghepNguPhap: e.target.checked } }))} />{tx.ghepNp}</label>
            <p className={s.note}>{tx.caiDatMo}</p>
          </div>
        ) : null}
      </div>

      {/* ── Lộ trình ── */}
      <div className={s.section}>
        <div className={s.sectionHead}><h2 className={s.h2}>{tx.loTrinh}</h2></div>
        <div className={s.loTrinhGrid}>
          {(['cap', 'chu-de'] as TheoHtv[]).map((l) => {
            const t = tenLoTrinh(tx, l, nn, l === 'cap' ? soNgay || undefined : undefined);
            return (
              <button key={l} type="button" className={s.loTrinh} data-on={l === loai || undefined} onClick={() => l !== loai && datLoai(l)} aria-pressed={l === loai}>
                <span className={s.loIco}>{l === 'cap' ? <TrendingUp size={20} /> : <LayoutGrid size={20} />}</span>
                <span className={s.minh}><span className={s.h3} style={{ display: 'block' }}>{t.ten}</span><span className={s.note}>{t.moTa}</span></span>
              </button>
            );
          })}
        </div>
        {nn === 'ja' ? <p className={s.note} style={{ marginTop: 8 }}>{tx.hocTheoSach}{' '}<Link href="/language/ja/dekiru" style={{ color: 'var(--lh-accent)' }}>{tx.khoaDekiru}</Link>.</p> : null}
      </div>

      {/* ── Các bài ── */}
      <div className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>{tx.cacBai(L.ten)}</h2>
          {lt ? <span className={s.note}>{tx.baiVaTu(lt.soBai.toLocaleString(maVung(nt)), lt.tongTu.toLocaleString(maVung(nt)))}</span> : null}
        </div>
        {lt ? (
          <div className={s.chips} style={{ marginBottom: 12, alignItems: 'center' }}>
            {coCn ? (
              <div className={s.seg}>
                {([['tat-ca', tx.tatCa], ['chu-de', tx.chuDe], ['chuyen-nganh', tx.chuyenNganhMon]] as const).map(([m, t]) => (
                  <button key={m} type="button" className={s.segBtn} data-on={loc === m || undefined} onClick={() => setLoc(m)}>{t}</button>
                ))}
              </div>
            ) : null}
            <label className={s.chip} style={{ flex: '1 1 220px', maxWidth: 360 }}>
              <Search size={14} />
              <input value={tim} onChange={(e) => setTim(e.target.value)} placeholder={loai === 'cap' && nn === 'en' ? tx.timNgay : tx.timNhom}
                style={{ background: 'transparent', outline: 'none', border: 0, flex: 1, minWidth: 0, color: 'var(--lh-ink)' }} aria-label={tx.timBai} />
            </label>
            {loai === 'chu-de' && nn === 'en' ? <Link href={`/language/${code}/so-chuyen-nganh`} className={`${s.chip}`}><GraduationCap size={14} /> {tx.scnTheoMon}{' '}<ArrowRight size={13} /></Link> : null}
          </div>
        ) : null}
        {loi && !lt ? <div className={s.loi}>{loi}</div> : null}
        {!lt && !loi ? <div className={s.trong}><Loader2 size={18} className={s.spin} style={{ display: 'inline' }} /> {tx.dangTaiLt}</div> : null}
        {nhomHien.map((g) => {
          const td = g.bai.map((b) => tienDoBai(kho, theHtv, nn, b.k ?? []));
          const xong = td.filter((t) => t.tong > 0 && t.gap >= t.tong).length;
          const dangMoNhom = mo.has(g.ma) || (!!tim.trim() && nhomHien.length <= 6);
          return (
            <div key={g.ma} className={s.nhom} id={`nhom-${g.ma}`} style={{ scrollMarginTop: 72 }}>
              <button type="button" className={s.nhomHead} aria-expanded={dangMoNhom}
                onClick={() => { const m = new Set(mo); if (m.has(g.ma)) m.delete(g.ma); else m.add(g.ma); setMo(m); }}>
                <span className={s.loIco} style={xong === g.bai.length && xong ? { background: 'var(--lh-ok)', color: 'var(--lh-accent-ink)' } : undefined}>
                  {xong === g.bai.length && xong ? <BadgeCheck size={20} /> : <BookOpenText size={20} />}
                </span>
                <span className={s.minh}>
                  <span className={s.h3} style={{ display: 'block' }}>{nd(g.ten)}</span>
                  {g.moTa ? <span className={`${s.note} ${s.ten2}`}>{nd(g.moTa)}</span> : null}
                  <span className={s.note} style={{ display: 'block', color: xong ? 'var(--lh-ok)' : undefined, fontWeight: 600 }}>{tx.baiXong(xong, g.bai.length, g.soTu ?? 0)}</span>
                  <span className={s.thanh} style={{ display: 'block' }}><i style={{ width: `${g.bai.length ? (xong / g.bai.length) * 100 : 0}%` }} /></span>
                </span>
                <ChevronDown size={18} style={{ transform: dangMoNhom ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s', color: 'var(--lh-ink-3)', flex: 'none' }} />
              </button>
              {dangMoNhom ? (
                <div className={s.nhomBody}>
                  {g.bai.map((b, i) => {
                    const t = td[i]!;
                    const xongB = t.tong > 0 && t.gap >= t.tong;
                    const dangB = t.gap > 0 && !xongB;
                    const pt = t.tong ? Math.round((t.thuoc / t.tong) * 100) : 0;
                    return (
                      <button key={b.id} type="button" className={s.bai} data-ke={b.id === baiKe?.id || undefined} onClick={() => moBai(b.id)} disabled={!!dangMo}>
                        <span className={s.baiSo} data-xong={xongB || undefined}>
                          {dangB ? (
                            <svg width={38} height={38} aria-hidden><circle cx={19} cy={19} r={17} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"
                              strokeDasharray={2 * Math.PI * 17} strokeDashoffset={2 * Math.PI * 17 * (1 - t.gap / Math.max(1, t.tong))} /></svg>
                          ) : null}
                          {dangMo === b.id ? <Loader2 size={15} className={s.spin} /> : xongB ? '✓' : i + 1}
                        </span>
                        <span className={s.minh}>
                          <span className={s.baiTen} style={{ display: 'block' }}>
                            {nd(b.ten)} {b.nhanCap && loai !== 'cap' ? <span className={s.capTag} style={capCss(b.cap ?? '')}>{b.nhanCap}</span> : null}
                          </span>
                          <span className={s.baiMau} style={{ display: 'block' }}>{(b.mau ?? []).join(' · ')}{b.mau?.length ? ' …' : ''}</span>
                          <span className={s.baiTT} data-tt={xongB ? 'xong' : dangB ? 'dang' : undefined} style={{ display: 'block' }}>
                            {xongB ? tx.xongThuoc(pt) : dangB ? tx.dangHocXy(t.gap, t.tong) : tx.tuChuaHoc(t.tong)}
                            {b.id === baiKe?.id ? tx.baiKeNhan : ''}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
        {lt && !nhomHien.length ? <div className={s.trong}>{tx.khongNhomKhop}</div> : null}
      </div>

      {phien?.loai === 'phien' ? (
        <PhienHoc
          key={`${phien.baiId}-${phien.cheDo}-${phien.ten}`}
          nn={nn} tenBai={phien.ten} baiId={phien.baiId} tu={phien.tu} cheDo={phien.cheDo} daGap={gapK}
          nguPhap={phien.nguPhap} cap={phien.cap} dotId={phien.dotId}
          dong={() => setPhien(null)}
          baiKe={phien.cheDo === 'hoc' || phien.baiId ? () => {
            const ke = tatCaBai.find((b) => b.id !== phien.baiId && (b.k ?? []).some((k) => !gapK(k)));
            setPhien(null);
            if (ke) void moBai(ke.id, 'hoc');
          } : null}
        />
      ) : null}
      {phien?.loai === 'on' ? <OnThe nn={nn} the={denHanOn} tuDoc={kho.caiDat.tuDoc} dong={() => setPhien(null)} /> : null}
      {phien?.loai === 'tuCuaToi' ? (
        <TuCuaToi nn={nn} ds={tatCaTu} dong={() => setPhien(null)}
          onLai={(ten, ds) => setPhien({ loai: 'phien', ten, baiId: null, tu: ds, cheDo: 'on' })} />
      ) : null}
      {bao}
    </KhungCTL>
  );
}
