/**
 * Trình dựng (CT Studio đợt 1): công cụ | khung xem (video + lớp phủ canvas + ô chọn kéo được) | thuộc tính / trợ lý
 * AI, timeline nhiều rãnh ở dưới. MỌI thay đổi đi qua `thucHien(lenh)` của lớp lệnh (`shared/lenh.ts`) — nút, kéo,
 * phím tắt, và (đợt 2) khung chat AI dùng chung một cửa, chung undo/redo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { doanGiu, nguonSangXuat, nhayQuaCat, tiLeKhung, tongDai, vungCat, type CauTg, type DuAn, type Lop } from '../../shared/duAn';
import type { MoDuAn, MucThuVien, TrangThaiApp } from '../../shared/ipc';
import { apDung, lichSuMoi, hoanTac, lamLai, thucHienLenh, type KetQuaLenh, type Lenh, type LichSu } from '../../shared/lenh';
import { docSrt } from '../../shared/srt';
import { dinhDangThoiLuong } from '../../shared/tenTep';
import type { MoPhat } from '../App';
import { Icon, Robot } from '../Hinh';
import { BangCongCu, type TabCongCu } from './BangCongCu';
import { BangThuocTinh } from './BangThuocTinh';
import { DongThoiGian } from './DongThoiGian';
import { HopXuat } from './HopXuat';
import { chuoiNgay, meoHomNay } from '../../shared/thoiQuen';
import { docNgayXuat } from '../GoiY';
import { KHOA_TOUR, Tour } from './Tour';
import { kichThuocLop, trangThaiTai, veLopPhu, choFont, type KhoAnh } from './ve';

export type ThucHien = (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;

/** 75.4 ⇒ "1:15.4" */
export function tgChinhXac(t: number): string {
  const s = Math.max(0, t);
  return `${dinhDangThoiLuong(s)}.${Math.floor((s % 1) * 10)}`;
}

export function TrinhDung({ mucId, baoToast, moPhat, dong }: {
  mucId: string;
  baoToast: (m: string) => void;
  moPhat: (p: MoPhat) => void;
  dong: () => void;
}) {
  const [m, datM] = useState<MucThuVien | null | undefined>(undefined);
  const [mo, datMo] = useState<MoDuAn | null>(null);
  const [ls, datLs] = useState<LichSu | null>(null);
  const lsRef = useRef<LichSu | null>(null);
  const [cauVi, datCauVi] = useState<CauTg[]>([]);
  const [cauGoc, datCauGoc] = useState<CauTg[]>([]);
  const [khoAnh, datKhoAnh] = useState<KhoAnh>(new Map());
  const [chon, datChon] = useState<string | null>(null);
  const [t, datT] = useState(0);
  const [dangPhat, datDangPhat] = useState(false);
  const [io, datIo] = useState<{ vao: number | null; ra: number | null }>({ vao: null, ra: null });
  const [tab, datTab] = useState<TabCongCu>('chu');
  const [tabPhai, datTabPhai] = useState<'thuoc-tinh' | 'tro-ly'>('thuoc-tinh');
  const [luu, datLuu] = useState<'da-luu' | 'dang-luu' | 'loi' | null>(null);
  const [moXuat, datMoXuat] = useState(false);
  const [kichVideo, datKichVideo] = useState<{ w: number; h: number } | null>(null);
  const [tour, datTour] = useState(() => !localStorage.getItem(KHOA_TOUR));
  const [caoTl, datCaoTl] = useState(() => Number(localStorage.getItem('td-cao-tl')) || 236);
  const video = useRef<HTMLVideoElement>(null);
  const viTriCho = useRef<{ t: number; phat: boolean } | null>(null);

  // ── Nạp ──
  useEffect(() => {
    let huy = false;
    void (async () => {
      const [ds, moDa] = await Promise.all([window.ctlt.thuVien(), window.ctlt.docDuAn(mucId)]);
      if (huy) return;
      const x = ds.find((d) => d.id === mucId) ?? null;
      datM(x);
      datMo(moDa);
      if (moDa.canhBao) baoToast(moDa.canhBao);
      const { chuanHoaDuAn, duAnMoi } = await import('../../shared/duAn');
      let dau = moDa.duAn ? chuanHoaDuAn(moDa.duAn) : duAnMoi();
      if (x && !x.vi && x.viGoc && !moDa.duAn) dau = { ...dau, amThanh: { ...dau.amThanh, ranh: 'viGoc' } };
      // Mẫu bắt đầu nhanh chọn ở màn chào: áp một lần cho dự án MỚI của đúng mục này.
      const cho = docMauCho();
      if (cho && cho.mucId === mucId) {
        localStorage.removeItem(KHOA_MAU_CHO);
        if (!moDa.duAn) for (const lenh of MAU_DU_AN[cho.mau]?.lenh ?? []) dau = apDung(dau, lenh, moDa.thoiLuong ?? Infinity).duAn;
      }
      const l = lichSuMoi(dau);
      if (dau.catDau > 0) datT(dau.catDau); // mở ở đầu bản dựng, không phải giây 0 của nguồn
      lsRef.current = l;
      datLs(l);
      if (moDa.rong && moDa.cao) datKichVideo({ w: moDa.rong, h: moDa.cao });
      if (x?.coPhuDeVi) void window.ctlt.docPhuDe(mucId, 'vi').then((s) => { if (!huy && s) datCauVi(docSrt(s)); });
      if (x?.coPhuDeGoc) void window.ctlt.docPhuDe(mucId, 'goc').then((s) => { if (!huy && s) datCauGoc(docSrt(s)); });
    })();
    return () => { huy = true; };
  }, [mucId, baoToast]);

  const duAn = ls?.hienTai ?? null;
  const thoiLuong = mo?.thoiLuong ?? m?.thoiLuong ?? video.current?.duration ?? 0;

  const thucHien: ThucHien = useCallback((lenh, khoaGop = null) => {
    const cu = lsRef.current;
    if (!cu) return { duAn: null as unknown as DuAn, loi: 'Dự án chưa nạp xong.' };
    const r = thucHienLenh(cu, lenh, thoiLuong || Infinity, khoaGop, performance.now());
    if (r.kq.loi) baoToast(r.kq.loi);
    lsRef.current = r.ls;
    datLs(r.ls);
    return r.kq;
  }, [thoiLuong, baoToast]);

  const hoanTacF = useCallback(() => { if (lsRef.current) { const x = hoanTac(lsRef.current); lsRef.current = x; datLs(x); } }, []);
  const lamLaiF = useCallback(() => { if (lsRef.current) { const x = lamLai(lsRef.current); lsRef.current = x; datLs(x); } }, []);

  // Cửa cho đợt 2 (khung chat AI / MCP cục bộ) và cho kiểm thử tự động: chạy lệnh có kiểu, đọc dự án.
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__ctltDung = { thucHien, duAn: () => lsRef.current?.hienTai, hoanTac: hoanTacF, lamLai: lamLaiF };
    return () => { delete (window as unknown as Record<string, unknown>).__ctltDung; };
  }, [thucHien, hoanTacF, lamLaiF]);

  // ── Tự lưu (0,7 s sau thay đổi cuối) ──
  const duAnDaLuu = useRef<DuAn | null>(null);
  useEffect(() => {
    if (!duAn) return undefined;
    if (!duAnDaLuu.current) { duAnDaLuu.current = duAn; return undefined; }
    if (duAnDaLuu.current === duAn) return undefined;
    datLuu('dang-luu');
    const h = window.setTimeout(() => {
      void window.ctlt.luuDuAn(mucId, duAn).then((r) => {
        duAnDaLuu.current = duAn;
        datLuu(r.ok ? 'da-luu' : 'loi');
        if (!r.ok && r.loi) baoToast(r.loi);
      });
    }, 700);
    return () => window.clearTimeout(h);
  }, [duAn, mucId, baoToast]);

  // ── Ảnh lớp ──
  useEffect(() => {
    if (!duAn) return;
    for (const l of duAn.lop) {
      if (l.loai !== 'anh' || khoAnh.has(l.tep)) continue;
      const tep = l.tep;
      void window.ctlt.docAnhLop(mucId, tep).then((u) => {
        if (!u) return;
        const img = new Image();
        img.onload = () => datKhoAnh((k) => new Map(k).set(tep, img));
        img.src = u;
      });
    }
  }, [duAn, khoAnh, mucId]);
  const themAnhVaoKho = useCallback((tep: string, img: HTMLImageElement) => datKhoAnh((k) => new Map(k).set(tep, img)), []);

  // ── Phát / tua ──
  const giu = useMemo(() => (duAn && thoiLuong ? doanGiu(duAn, thoiLuong) : []), [duAn, thoiLuong]);
  const tua = useCallback((x: number) => {
    const v = video.current;
    const tt = Math.max(0, Math.min(thoiLuong || x, x));
    if (v) v.currentTime = tt;
    datT(tt);
  }, [thoiLuong]);

  const phatDung = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      // Đứng ngoài phần giữ lại ⇒ nhảy vào đoạn giữ kế tiếp (hoặc về đầu bản dựng).
      const toi = nhayQuaCat(v.currentTime, giu);
      if (toi === null && giu.length) v.currentTime = giu[0].a;
      else if (toi !== null && toi !== v.currentTime) v.currentTime = toi;
      void v.play();
    } else v.pause();
  }, [giu]);

  // Vòng rAF lúc phát: đầu phát mượt + nhảy qua phần cắt bỏ + dừng ở điểm kết thúc.
  useEffect(() => {
    if (!dangPhat) return undefined;
    let h = 0;
    const buoc = () => {
      const v = video.current;
      if (v) {
        let x = v.currentTime;
        if (giu.length) {
          const toi = nhayQuaCat(x, giu);
          if (toi === null) { v.pause(); x = giu[giu.length - 1].b; v.currentTime = x; } else if (toi - x > 0.02) { v.currentTime = toi; x = toi; }
        }
        datT(x);
      }
      h = requestAnimationFrame(buoc);
    };
    h = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(h);
  }, [dangPhat, giu]);

  // Âm thanh xem trước theo rãnh + âm lượng (trình duyệt trần 100 %).
  const ranh = duAn?.amThanh.ranh ?? 'vi';
  const srcXem = m ? (ranh === 'viGoc' && m.viGoc ? m.viGoc : m.vi ?? m.viGoc) : null;
  useEffect(() => {
    const v = video.current;
    if (!v || !duAn) return;
    v.muted = duAn.amThanh.ranh === 'tat';
    v.volume = Math.min(1, duAn.amThanh.amLuong);
  }, [duAn, srcXem]);
  // Đổi tệp nguồn (VI ↔ VI + gốc) giữ nguyên vị trí + trạng thái phát.
  const srcCu = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (srcCu.current && srcCu.current !== srcXem && video.current) viTriCho.current = { t: video.current.currentTime, phat: !video.current.paused };
    srcCu.current = srcXem;
  }, [srcXem]);

  // ── Phím tắt ──
  const tHienThi = t;
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable) return;
      if (!duAn || moXuat) return;
      const cmd = e.metaKey || e.ctrlKey;
      const k = e.key;
      // Đọc thẳng từ <video> — nhấn phím liên tiếp nhanh hơn một lần vẽ lại vẫn cộng dồn đúng.
      const t = video.current?.currentTime ?? tHienThi;
      let xong = true;
      if (cmd && (k === 'z' || k === 'Z')) { if (e.shiftKey) lamLaiF(); else hoanTacF(); }
      else if (cmd && (k === 'y' || k === 'Y')) lamLaiF();
      else if (cmd && (k === 'd' || k === 'D')) { if (chon) { const r = thucHien({ loai: 'nhanBanLop', id: chon }); if (r.idMoi) datChon(r.idMoi); } }
      else if (cmd) xong = false;
      else if (k === ' ') phatDung();
      else if (k === 'ArrowLeft') tua(t - (e.shiftKey ? 10 : 1));
      else if (k === 'ArrowRight') tua(t + (e.shiftKey ? 10 : 1));
      else if (k === ',') tua(t - 1 / 30);
      else if (k === '.') tua(t + 1 / 30);
      else if (k === 'Home') tua(giu[0]?.a ?? 0);
      else if (k === 'End') tua(giu[giu.length - 1]?.b ?? thoiLuong);
      else if (k === 'i' || k === 'I') datIo((x) => ({ ...x, vao: t }));
      else if (k === 'o' || k === 'O') datIo((x) => ({ ...x, ra: t }));
      else if ((k === 'x' || k === 'X') && io.vao !== null && io.ra !== null) { thucHien({ loai: 'catBoDoan', a: io.vao, b: io.ra }); datIo({ vao: null, ra: null }); }
      else if (k === 'q' || k === 'Q') thucHien({ loai: 'tachXoa', t, phia: 'truoc' });
      else if (k === 'w' || k === 'W') thucHien({ loai: 'tachXoa', t, phia: 'sau' });
      else if (k === 'm' || k === 'M') thucHien({ loai: 'themDanhDau', t });
      else if (k === 't' || k === 'T') { const r = thucHien({ loai: 'themChu', batDau: t, ketThuc: t + 4 }); if (r.idMoi) datChon(r.idMoi); }
      else if ((k === 'Delete' || k === 'Backspace') && chon) { thucHien({ loai: 'xoaLop', id: chon }); datChon(null); }
      else if (k === 'Escape') { datChon(null); datIo({ vao: null, ra: null }); }
      else xong = false;
      if (xong) e.preventDefault();
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  });

  // ── Kéo đổi chiều cao timeline ──
  const keoTl = (e: React.PointerEvent) => {
    const y0 = e.clientY;
    const c0 = caoTl;
    const di = (ev: PointerEvent) => datCaoTl(Math.max(150, Math.min(window.innerHeight - 320, c0 - (ev.clientY - y0))));
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };
  useEffect(() => { localStorage.setItem('td-cao-tl', String(caoTl)); }, [caoTl]);

  if (m === undefined || !ls || !duAn) return <div className="trong-rong" style={{ height: '100%' }}>Đang mở dự án…</div>;
  if (m === null || !srcXem) {
    return (
      <div className="trong-rong" style={{ height: '100%' }}>
        <b>Không mở được video này</b>
        <span>Thư mục có thể đã bị xoá hoặc đổi tên.</span>
        <button className="nut" onClick={dong}>{Icon.quayLai(14)} Chọn video khác</button>
      </div>
    );
  }

  const lopChon = duAn.lop.find((l) => l.id === chon) ?? null;
  const daiBanDung = tongDai(giu);
  const tXuat = nguonSangXuat(t, giu);
  const vw = kichVideo?.w ?? 1920;
  const vh = kichVideo?.h ?? 1080;

  return (
    <div className="td" style={{ ['--cao-tl' as string]: `${caoTl}px` }}>
      <div className="td-tren">
        <button className="nut trong nho" onClick={dong} data-goi-y="Chọn video khác">{Icon.quayLai(14)} Video</button>
        <span className="ten" data-goi-y={m.tieuDe}>{m.tieuDe}</span>
        <span className="trang-thai-luu">{luu === 'dang-luu' ? 'Đang lưu…' : luu === 'loi' ? 'Chưa lưu được' : luu === 'da-luu' ? 'Đã lưu dự án' : ''}</span>
        <span className="gian" />
        <button className="nut trong nho vuong" data-goi-y="Hoàn tác (⌘Z)" aria-label="Hoàn tác" disabled={!ls.truoc.length} onClick={hoanTacF}>{Icon.hoanTac(15)}</button>
        <button className="nut trong nho vuong" data-goi-y="Làm lại (⇧⌘Z)" aria-label="Làm lại" disabled={!ls.sau.length} onClick={lamLaiF}>{Icon.lamLai(15)}</button>
        <span className="duong-ke" style={{ width: 1, height: 18, margin: '0 4px' }} />
        <button className="nut trong nho vuong" data-goi-y="Hướng dẫn nhanh — xem lại tour 5 bước" aria-label="Hướng dẫn nhanh" onClick={() => datTour(true)}>?</button>
        <button className="nut nho" onClick={() => moPhat({ mucId })}>{Icon.phat(12)} Xem bản gốc</button>
        <button className="nut xuat" onClick={() => { video.current?.pause(); datMoXuat(true); }}>{Icon.xuat(14)} Xuất video</button>
      </div>

      <div className="td-giua">
        <BangCongCu
          tab={tab} datTab={datTab} duAn={duAn} m={m} t={t} io={io} datIo={datIo} giu={giu} thoiLuong={thoiLuong}
          coPhuDe={cauVi.length > 0 || cauGoc.length > 0} coPhuDeVi={cauVi.length > 0} coPhuDeGoc={cauGoc.length > 0}
          thucHien={thucHien} datChon={datChon} mucId={mucId} themAnhVaoKho={themAnhVaoKho} baoToast={baoToast}
        />

        <KhungXem
          duAn={duAn} src={srcXem} video={video} viTriCho={viTriCho} t={t} datT={datT} dangPhat={dangPhat} datDangPhat={datDangPhat}
          cauVi={cauVi} cauGoc={cauGoc} khoAnh={khoAnh} chon={chon} datChon={datChon} thucHien={thucHien}
          vw={vw} vh={vh} datKichVideo={datKichVideo}
        >
          <button className="nut trong nho vuong" aria-label="Lùi 1 giây" data-goi-y="Lùi 1 s (←)" onClick={() => tua(t - 1)}>{Icon.lui10(16)}</button>
          <button className="nut nho vuong" aria-label={dangPhat ? 'Dừng' : 'Phát'} data-goi-y="Phát / dừng (Space)" onClick={phatDung}>{dangPhat ? Icon.dung(14) : Icon.phat(14)}</button>
          <button className="nut trong nho vuong" aria-label="Tới 1 giây" data-goi-y="Tới 1 s (→)" onClick={() => tua(t + 1)}>{Icon.toi10(16)}</button>
          <span className="tg">
            <b>{tgChinhXac(t)}</b> <span>/ {dinhDangThoiLuong(thoiLuong)}</span>
          </span>
          <span className="gian" />
          <span className="ghi-chu so">
            {tXuat === null ? 'Đoạn này bị cắt bỏ' : `Bản dựng ${tgChinhXac(tXuat)} / ${dinhDangThoiLuong(daiBanDung)}`}
          </span>
        </KhungXem>

        <aside className="bang thuoc-tinh-bang" aria-label="Thuộc tính">
          <div className="bang-dau">
            <div className="phan-doan" role="tablist">
              <button role="tab" aria-pressed={tabPhai === 'thuoc-tinh'} onClick={() => datTabPhai('thuoc-tinh')}>Thuộc tính</button>
              <button role="tab" aria-pressed={tabPhai === 'tro-ly'} onClick={() => datTabPhai('tro-ly')}>{Icon.nhan(13)} Trợ lý AI</button>
            </div>
          </div>
          <div className="bang-than">
            {tabPhai === 'thuoc-tinh'
              ? <BangThuocTinh duAn={duAn} lop={lopChon} t={t} thucHien={thucHien} datChon={datChon} giu={giu} thoiLuong={thoiLuong} khung={tiLeKhung(duAn.xuat.khung, vw, vh)} />
              : <TroLyAi thucHien={thucHien} />}
          </div>
        </aside>
      </div>

      <div className="keo-doi" onPointerDown={keoTl} role="separator" aria-orientation="horizontal" aria-label="Kéo đổi chiều cao timeline" />

      <DongThoiGian
        duAn={duAn} thoiLuong={thoiLuong} t={t} tua={tua} chon={chon} datChon={datChon} thucHien={thucHien}
        io={io} cauVi={cauVi} cauGoc={cauGoc} tuQuay={m.loai === 'tu-quay'}
      />

      {tour && <Tour xong={() => datTour(false)} />}
      {moXuat && (
        <HopXuat
          mucId={mucId} duAn={duAn} thoiLuong={thoiLuong} vw={vw} vh={vh} cauVi={cauVi} cauGoc={cauGoc} khoAnh={khoAnh}
          dong={() => datMoXuat(false)} moPhat={moPhat} baoToast={baoToast} thucHien={thucHien}
        />
      )}
    </div>
  );
}

// ── Khung xem ────────────────────────────────────────────────────────────────

function KhungXem({ duAn, src, video, viTriCho, t, datT, dangPhat, datDangPhat, cauVi, cauGoc, khoAnh, chon, datChon, thucHien, vw, vh, datKichVideo, children }: {
  duAn: DuAn; src: string; video: React.RefObject<HTMLVideoElement>; viTriCho: React.MutableRefObject<{ t: number; phat: boolean } | null>;
  t: number; datT: (t: number) => void; dangPhat: boolean; datDangPhat: (b: boolean) => void;
  cauVi: CauTg[]; cauGoc: CauTg[]; khoAnh: KhoAnh; chon: string | null; datChon: (id: string | null) => void; thucHien: ThucHien;
  vw: number; vh: number; datKichVideo: (k: { w: number; h: number }) => void; children: React.ReactNode;
}) {
  const sanKhau = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const nenMo = useRef<HTMLCanvasElement>(null);
  const [kich, datKich] = useState({ w: 640, h: 360 });
  const [fontXong, datFontXong] = useState(0);

  useEffect(() => {
    const el = sanKhau.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => datKich({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { void choFont(duAn).then(() => datFontXong((n) => n + 1)); }, [duAn]);

  const R = tiLeKhung(duAn.xuat.khung, vw, vh);
  const fw = Math.max(40, Math.min(kich.w - 28, (kich.h - 28) * R));
  const fh = fw / R;
  const cungTiLe = Math.abs(vw / vh - R) < 0.01;
  const cheDo = cungTiLe ? 'gian' : duAn.xuat.cachVua;

  // Đặt video trong khung ra: giãn thẳng / cắt theo vùng / vừa khung trên nền mờ.
  let kieuVideo: React.CSSProperties = { left: 0, top: 0, width: '100%', height: '100%', objectFit: 'fill' };
  if (cheDo === 'cat') {
    const c = vungCat(vw, vh, R, duAn.xuat.reX, duAn.xuat.reY);
    const k = fw / c.rong;
    kieuVideo = { left: -c.x * k, top: -c.y * k, width: vw * k, height: vh * k, objectFit: 'fill' };
  } else if (cheDo === 'nen-mo') {
    const k = Math.min(fw / vw, fh / vh);
    kieuVideo = { left: (fw - vw * k) / 2, top: (fh - vh * k) / 2, width: vw * k, height: vh * k, objectFit: 'fill' };
  }

  // Vẽ lớp phủ (cùng hàm với bản xuất).
  const dpr = window.devicePixelRatio || 1;
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const W = Math.round(fw * dpr);
    const H = Math.round(fh * dpr);
    if (cv.width !== W) cv.width = W;
    if (cv.height !== H) cv.height = H;
    const c = cv.getContext('2d')!;
    c.clearRect(0, 0, W, H);
    veLopPhu(c, duAn, trangThaiTai(duAn, t, cauVi, cauGoc), W, H, khoAnh);
  }, [duAn, t, fw, fh, dpr, cauVi, cauGoc, khoAnh, fontXong]);

  // Nền mờ: vẽ khung hình hiện tại phóng đầy + làm mờ (chỉ để hiển thị — không đọc pixel nên không lo "taint").
  useEffect(() => {
    if (cheDo !== 'nen-mo') return;
    const cv = nenMo.current;
    const v = video.current;
    if (!cv || !v || !v.videoWidth) return;
    const W = Math.round(fw / 2);
    const H = Math.round(fh / 2);
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d')!;
    const k = Math.max(W / v.videoWidth, H / v.videoHeight);
    c.filter = 'blur(10px) brightness(0.9)';
    c.drawImage(v, (W - v.videoWidth * k) / 2, (H - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
  }, [cheDo, t, fw, fh, video]);

  const khiNap = () => {
    const v = video.current;
    if (!v) return;
    if (v.videoWidth && v.videoHeight) datKichVideo({ w: v.videoWidth, h: v.videoHeight });
    const cho = viTriCho.current;
    if (cho) {
      v.currentTime = cho.t;
      if (cho.phat) void v.play();
      viTriCho.current = null;
    } else if (t > 0) v.currentTime = t;
  };

  // Ô chọn trên khung xem cho các lớp đang hiện.
  const dang = duAn.lop.filter((l) => !l.an && l.batDau <= t && t < l.ketThuc);

  return (
    <section className="xem-truoc" aria-label="Khung xem">
      <div className="san-khau" ref={sanKhau} onPointerDown={(e) => { if (e.target === e.currentTarget) datChon(null); }}>
        <div className="khung-ra" style={{ width: fw, height: fh }}>
          {cheDo === 'nen-mo' && <canvas className="nen-mo" ref={nenMo} style={{ left: 0, top: 0, width: '100%', height: '100%' }} />}
          <video
            ref={video}
            key={src}
            src={src}
            style={kieuVideo}
            preload="auto"
            playsInline
            onLoadedMetadata={khiNap}
            onPlay={() => datDangPhat(true)}
            onPause={(e) => { datDangPhat(false); datT(e.currentTarget.currentTime); }}
            onSeeked={(e) => { if (!dangPhat) datT(e.currentTarget.currentTime); }}
          />
          <canvas className="phu" ref={canvas} />
          <div className="lop-chon" onPointerDown={(e) => { if (e.target === e.currentTarget) datChon(null); }}>
            {dang.map((l) => <OChon key={l.id} l={l} fw={fw} fh={fh} khoAnh={khoAnh} chon={l.id === chon} datChon={datChon} thucHien={thucHien} />)}
          </div>
        </div>
      </div>
      <div className="thanh-xem">{children}</div>
    </section>
  );
}

/** Ô bao một lớp: bấm để chọn; lớp đang chọn kéo để dời, kéo góc để đổi cỡ. */
function OChon({ l, fw, fh, khoAnh, chon, datChon, thucHien }: {
  l: Lop; fw: number; fh: number; khoAnh: KhoAnh; chon: boolean; datChon: (id: string) => void; thucHien: ThucHien;
}) {
  const { w, h } = kichThuocLop(l, fw, fh, khoAnh);
  const pad = 4;
  const kieu: React.CSSProperties = {
    left: l.x * fw - w / 2 - pad, top: l.y * fh - h / 2 - pad, width: w + pad * 2, height: h + pad * 2,
    transform: l.xoay ? `rotate(${l.xoay}deg)` : undefined,
  };
  const batDauKeo = (e: React.PointerEvent, goc: 'giua' | 'tl' | 'tr' | 'bl' | 'br') => {
    e.stopPropagation();
    e.preventDefault();
    datChon(l.id);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const cu = l;
    const tamX = cu.x * fw;
    const tamY = cu.y * fh;
    const r = (e.currentTarget as HTMLElement).closest('.khung-ra')!.getBoundingClientRect();
    const kc0 = Math.hypot(x0 - r.left - tamX, y0 - r.top - tamY) || 1;
    const khoa = `keo-${l.id}-${goc}`;
    const di = (ev: PointerEvent) => {
      if (goc === 'giua') {
        const nx = cu.x + (ev.clientX - x0) / fw;
        const ny = cu.y + (ev.clientY - y0) / fh;
        // Hít vào giữa khung khi gần (±1 %).
        thucHien({ loai: 'suaLop', id: cu.id, thayDoi: { x: Math.abs(nx - 0.5) < 0.01 ? 0.5 : nx, y: Math.abs(ny - 0.5) < 0.01 ? 0.5 : ny } }, khoa);
      } else {
        const f = Math.max(0.05, Math.hypot(ev.clientX - r.left - tamX, ev.clientY - r.top - tamY) / kc0);
        if (cu.loai === 'chu' || cu.loai === 'nhan') thucHien({ loai: 'suaLop', id: cu.id, thayDoi: { co: Math.round(cu.co * f) } }, khoa);
        else if (cu.loai === 'hinh') thucHien({ loai: 'suaLop', id: cu.id, thayDoi: { rong: cu.rong * f, cao: cu.cao * f } }, khoa);
        else thucHien({ loai: 'suaLop', id: cu.id, thayDoi: { rong: cu.rong * f } }, khoa);
      }
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };
  if (!chon) return <div className="hop-cham" style={kieu} data-goi-y={l.ten || l.loai} onPointerDown={(e) => batDauKeo(e, 'giua')} />;
  return (
    <div className="hop-chon" style={kieu} onPointerDown={(e) => batDauKeo(e, 'giua')}>
      {(['tl', 'tr', 'bl', 'br'] as const).map((g) => <span key={g} className={`tay ${g}`} onPointerDown={(e) => batDauKeo(e, g)} />)}
    </div>
  );
}

// ── Trợ lý AI (đợt 2) ───────────────────────────────────────────────────────

function TroLyAi({ thucHien }: { thucHien: ThucHien }) {
  const [json, datJson] = useState('{ "loai": "themChu", "noiDung": "Xin chào", "batDau": 0, "ketThuc": 4 }');
  const [kq, datKq] = useState<string | null>(null);
  const chay = () => {
    try {
      const x = JSON.parse(json) as Lenh | Lenh[];
      const ds = Array.isArray(x) ? x : [x];
      const ra = ds.map((l) => thucHien(l));
      datKq(ra.map((r, i) => (r.loi ? `#${i + 1} lỗi: ${r.loi}` : `#${i + 1} xong${r.idMoi ? ` (lớp ${r.idMoi})` : ''}`)).join('\n'));
    } catch (e) {
      datKq(`JSON sai: ${(e as Error).message}`);
    }
  };
  return (
    <div>
      <div className="trong-rong" style={{ padding: '22px 16px 10px' }}>
        <Robot size={54} />
        <b>Trợ lý dựng — sắp có</b>
        <span className="goi-y">
          Đợt sau bạn sẽ ra lệnh bằng lời ở đây: "chèn logo góc phải từ giây 5", "cắt 3 giây đầu", "xuất bản 9:16 cho TikTok".
          Trợ lý dùng đúng các lệnh của trình dựng nên mọi việc nó làm đều hoàn tác được bằng ⌘Z.
        </span>
      </div>
      <div className="nhom-tt" style={{ borderTop: '1px solid var(--vien-nhat)' }}>
        <h3>Chạy lệnh trực tiếp</h3>
        <div className="thuoc-tinh">
          <textarea className="o-nhap rong" rows={5} spellCheck={false} value={json} onChange={(e) => datJson(e.target.value)} aria-label="Lệnh JSON" style={{ fontSize: 11.5 }} />
          <div className="rong hang"><button className="nut nho" onClick={chay}>Chạy lệnh</button><span className="goi-y">Một lệnh hoặc một mảng lệnh.</span></div>
          {kq && <pre className="rong goi-y chon-duoc" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{kq}</pre>}
        </div>
      </div>
    </div>
  );
}

// ── Màn chào trình dựng: chuỗi ngày, mẹo hôm nay, dự án gần đây, mẫu bắt đầu nhanh ─────────────────────────

const KHOA_MAU_CHO = 'ct-studio-mau-cho';
type MaMau = 'vlog-doc' | 'bai-giang' | 'tiktok-nhac';
const MAU_DU_AN: Record<MaMau, { ten: string; mo: string; lenh: Lenh[] }> = {
  'vlog-doc': {
    ten: 'Vlog dọc 9:16', mo: 'Clip iPhone / Pocket 3 ⇒ Reels, TikTok. Khung dọc, tiêu đề 3 giây đầu.',
    lenh: [
      { loai: 'datKhung', khung: '9:16', cachVua: 'cat' },
      { loai: 'themChu', noiDung: 'Một ngày của mình', batDau: 0, ketThuc: 3, kieu: { co: 92, dam: true, y: 0.2, vien: { bat: true, mau: '#000000', day: 6 } } },
    ],
  },
  'bai-giang': {
    ten: 'Bài giảng EX 16:9', mo: 'YouTube ngang 1080p, thẻ tên người 6 giây đầu, phụ đề mềm.',
    lenh: [
      { loai: 'datKhung', khung: '16:9', cachVua: 'nen-mo' },
      { loai: 'datXuat', chatLuong: '1080p', kemPhuDeMem: true },
      { loai: 'themChu', noiDung: 'Cường Hoàng\nBài giảng', batDau: 0, ketThuc: 6, kieu: { co: 44, dam: true, x: 0.2, y: 0.82, canh: 'trai', nen: { bat: true, mau: '#12a9bb', doMo: 0.95, bo: 8 }, bong: false } },
    ],
  },
  'tiktok-nhac': {
    ten: 'TikTok theo nhạc', mo: 'Khung dọc + chữ móc câu. Cắt theo nhịp nhạc tự động: đợt sau.',
    lenh: [
      { loai: 'datKhung', khung: '9:16', cachVua: 'nen-mo' },
      { loai: 'themChu', noiDung: 'Đợi tới cuối nhé 👀', batDau: 0, ketThuc: 2.5, kieu: { co: 84, dam: true, mau: '#ffe14d', y: 0.18, vien: { bat: true, mau: '#111111', day: 7 } } },
    ],
  },
};

function docMauCho(): { mucId: string; mau: MaMau } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_MAU_CHO) ?? 'null') as { mucId?: unknown; mau?: unknown } | null;
    return v && typeof v.mucId === 'string' && typeof v.mau === 'string' && v.mau in MAU_DU_AN ? { mucId: v.mucId, mau: v.mau as MaMau } : null;
  } catch { return null; }
}

export function ChonVideoDung({ s, moDung, baoToast }: { s: TrangThaiApp; moDung: (id: string) => void; baoToast: (m: string) => void }) {
  const [ds, datDs] = useState<MucThuVien[] | null>(null);
  const [anh, datAnh] = useState<Record<string, string | null>>({});
  const soDaTai = s.viec.filter((v) => v.daTaiVe).length;
  useEffect(() => { void window.ctlt.thuVien().then(datDs); }, [soDaTai]);
  useEffect(() => {
    for (const m of (ds ?? []).slice(0, 60)) if (!(m.id in anh)) void window.ctlt.anhNho(m.id).then((u) => datAnh((a) => ({ ...a, [m.id]: u })));
  }, [ds, anh]);
  const nhap = async (mau?: MaMau) => {
    const r = await window.ctlt.nhapChon();
    if (r.loi) baoToast(r.loi);
    if (!r.them[0]) return;
    if (mau) localStorage.setItem(KHOA_MAU_CHO, JSON.stringify({ mucId: r.them[0], mau }));
    moDung(r.them[0]);
  };
  const { chuoi, homNayXong } = chuoiNgay(docNgayXuat());
  const ganDay = [...(ds ?? [])].filter((m) => m.daChinhSua).sort((a, b) => b.taoLuc - a.taoLuc).slice(0, 6);
  const tatCa = [...(ds ?? [])].sort((a, b) => b.taoLuc - a.taoLuc);
  const o = (m: MucThuVien) => (
    <div key={m.id} className="o-media" role="button" tabIndex={0} onClick={() => moDung(m.id)} onKeyDown={(e) => { if (e.key === 'Enter') moDung(m.id); }}>
      <div className="anh-nho">
        {anh[m.id] ? <img src={anh[m.id]!} alt="" /> : Icon.thuVien(24)}
        {m.thoiLuong ? <span className="tg">{dinhDangThoiLuong(m.thoiLuong)}</span> : null}
        {m.daChinhSua && <span className="da-sua">{Icon.dungPhim(13)}</span>}
      </div>
      <div className="ten">{m.tieuDe}</div>
      <div className="phu so"><span>{m.ngay}</span><span>{m.loai === 'tu-quay' ? 'Tự quay' : 'Lồng tiếng'}</span></div>
    </div>
  );
  return (
    <div className="chao">
      <div className="chao-noi">
        <header className="chao-dau">
          <div>
            <h1>Hôm nay dựng gì?</h1>
            <p className="goi-y">Nhập clip tự quay hoặc mở một video trong thư viện. Video gốc không bao giờ bị sửa.</p>
          </div>
          <div className={`chuoi-ngay${homNayXong ? ' xong' : ''}`} data-goi-y="Số ngày liên tiếp bạn xuất ít nhất một video">
            {Icon.lua(18)}
            <b className="so">{chuoi}</b>
            <span>{chuoi === 0 ? 'Xuất một video hôm nay để bắt đầu chuỗi' : homNayXong ? 'ngày liên tiếp — hôm nay xong rồi' : 'ngày liên tiếp — xuất hôm nay để giữ chuỗi'}</span>
          </div>
        </header>

        <section className="meo-hom-nay">{Icon.la(16)}<div><b>Mẹo hôm nay</b><span>{meoHomNay()}</span></div></section>

        <section>
          <h2>Bắt đầu nhanh</h2>
          <div className="luoi-mau">
            <button className="the-mau trong-mau" onClick={() => void nhap()}>
              <span className="minh-hoa">{Icon.them(22)}</span>
              <b>Nhập video</b><span>mp4, mov từ iPhone, Pocket 3, quay màn hình</span>
            </button>
            {(Object.keys(MAU_DU_AN) as MaMau[]).map((k) => (
              <button key={k} className="the-mau" onClick={() => void nhap(k)} data-goi-y={`Chọn clip rồi áp mẫu "${MAU_DU_AN[k].ten}" — sửa được hết sau đó`}>
                <span className={`minh-hoa ${k}`}><i /></span>
                <b>{MAU_DU_AN[k].ten}</b><span>{MAU_DU_AN[k].mo}</span>
              </button>
            ))}
          </div>
        </section>

        {ganDay.length > 0 && (
          <section>
            <h2>Dự án gần đây</h2>
            <div className="luoi-tv">{ganDay.map(o)}</div>
          </section>
        )}

        <section>
          <h2>Mọi video trong thư viện</h2>
          {ds && !ds.length && <div className="trong-rong"><b>Thư viện còn trống</b><span>Nhập một clip để bắt đầu.</span></div>}
          <div className="luoi-tv">{tatCa.map(o)}</div>
        </section>
      </div>
    </div>
  );
}
