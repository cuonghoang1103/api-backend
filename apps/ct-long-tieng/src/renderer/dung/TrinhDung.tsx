/**
 * Trình dựng (CT Studio đợt 1): công cụ | khung xem (video + lớp phủ canvas + ô chọn kéo được) | thuộc tính / trợ lý
 * AI, timeline nhiều rãnh ở dưới. MỌI thay đổi đi qua `thucHien(lenh)` của lớp lệnh (`shared/lenh.ts`) — nút, kéo,
 * phím tắt, và (đợt 2) khung chat AI dùng chung một cửa, chung undo/redo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { tamTai } from '../../shared/reframe';
import { vungSauZoom, zoomCuaClip } from '../../shared/tuZoom';
import type { DinhDangTieng } from '../../shared/xuatTieng';
import { GoiYTuZoom } from './TuZoomConTro';
import { batDauClip, cauTheoChuoi, nguonCuaChuoi, tongDaiChuoi, viTriTrongChuoi } from '../../shared/chuoi';
import { duAnMoi, HOA_TRON, tiLeKhung, vungCat, type CauTg, type Clip, type DuAn, type HoaTron, type Lop } from '../../shared/duAn';
import { MAU_NEN_XOA_PHONG } from '../../shared/netClip';
import { useAmPhuXemTruoc, useTiengTach } from './amXemTruoc';
import { NutNgheNhuXuat } from './NutNgheNhuXuat';
import { heSoKf } from '../../shared/mixer';
import { useNguonTieng } from './ngheNhuXuat';
import { NutDongBo } from './HopDongBo';
import type { MoDuAn, MucThuVien, TrangThaiApp, TuLieu } from '../../shared/ipc';
import { apDung, lichSuMoi, hoanTac, lamLai, thucHienLenh, type KetQuaLenh, type Lenh, type LichSu } from '../../shared/lenh';
import { demLenhLuot, gioPhienBan } from './phienBanDung';
import { cauKetQuaLuuTay } from './phienBanTay';
import { useSuaTayPhienBan } from './useSuaTayPhienBan';
import { useDuckingTuDong } from './duckingTuDongDung';
import { docSrt } from '../../shared/srt';
import { dinhDangThoiLuong } from '../../shared/tenTep';
import { dangKyDuAnMo } from '../duAnDangMo';
import type { MoPhat } from '../App';
import { Icon } from '../Hinh';
import { BangCongCu, type TabCongCu } from './BangCongCu';
import { BangThuocTinh } from './BangThuocTinh';
import { useCongCu } from './CongCuAi';
import { camTai, dungTai, tocTai } from '../../shared/toc';
import { TIEN_TO_J7 } from '../../shared/tepJ7';
import { srcJ7, useChuoiPhat } from './tocXem';
import { napAnhDong } from './anhDong';
import { napLopDong } from './lopDong';
import { VideoPhuXem } from './VideoPhuXem';
import { LuoiGoc, MulticamXem } from './Multicam';
import { NutMulticam } from './HopMulticam';
import { NutVai } from './HopVai';
import { useXemTimeline } from './RanhKhoi';
import { apVai } from '../../shared/vai';
import { NutQuay } from '../quay/moQuay';
import { cssXemTruoc, kenBurnsXem } from './xemHieuUng';
import { LookXem } from './LookXem';
import { nguoiTheoMau, veToiVien } from './nguoiMau';
import { LopVeHinh } from './BangHinh';
import { LopMatNa } from './BangMatNa';
import { MatNaXem } from './MatNaXem';
import { useMatNa } from './matNaStore';
import { coKhoaBienHinh, noiSuy } from '../../shared/hoatHinh';
import { useKho } from './KhoLuoi';
import { dangKyFontKho } from './fontKho';
import { DongThoiGian } from './DongThoiGian';
import { MixerDock } from './DaiKenh';
import { useUi04 } from '../ui04';
import { HopXuat } from './HopXuat';
import type { MaPreset } from '../../shared/presetXuat';
import { HopTuDung } from './HopTuDung';
import { HopSoatGoi } from './SoatGoiDangBai';
import { SuaTheoLoi } from './SuaTheoLoi';
import { TroLyAi } from './TroLyAi';
import type { BanXuatRieng } from './congCu/g1';
import { apMauDuAn, datGoiCongCu, datLuotGop, KEO_KHO, layLuotGop, trangThaiXuatAi, xuLyCongCuTroLy, type NguCanhTroLy } from './troLyCongCu';
import { goiTrongPhien, huyLuotCuaMuc, mucCuaLuot, tachMucId, taoPhien, taoTuLuu, type PhienDung } from './phienDung';
import { taoGopLuotNgoai } from './luotNgoai';
import { taoGomPhienBanNgoai } from './phienBanNgoai';
import { brandChoDuAnMoi } from './congCu/brand';
import { giayTaiChoTha } from './BangMeme';
import { MAU_DU_AN, type MaMauDuAn } from '../../shared/mauDuAn';
import { KHOA_Y_TUONG, ThuThachNgay } from './ThuThachNgay';
import { chuoiNgay, meoHomNay } from '../../shared/thoiQuen';
import { docNgayXuat } from '../GoiY';
import { KHOA_TOUR, Tour } from './Tour';
import { kichThuocLop, trangThaiTai, veLopPhu, choFont, type KhoAnh } from './ve';
import { cachDenClip, giayDungTuMoc, useKhopKhungXem } from './khopKhungXem';

export type ThucHien = (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;
/** Thứ đang chọn trong bảng Media để chèn/ghi đè vào timeline (phím , và .). */
export type ChonNguon = { loai: 'muc'; id: string } | { loai: 'doan'; id: string };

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
  const [mucs, datMucs] = useState<Map<string, MucThuVien>>(new Map());
  const [cauCua, datCauCua] = useState<Record<string, { vi: CauTg[]; goc: CauTg[] }>>({});
  const [tuLieu, datTuLieu] = useState<Record<string, TuLieu>>({});
  const [dungProxy, datDungProxy] = useState(() => localStorage.getItem('td-proxy') !== '0');
  /** Khung "màu thật" (ffmpeg) đang hiện đè lên video — chỉ khi đứng yên đúng giây đó và màu chưa đổi. */
  const [khungMau, datKhungMau] = useState<{ url: string; t: number; khoa: string } | null>(null);
  const [iClip, datIClip] = useState(0);
  const iClipRef = useRef(0);
  /** Mốc vừa tua tới (trước khi tệp mới nạp xong) — phím bấm liên tiếp cộng dồn đúng. */
  const tTua = useRef(0);
  const [chonNguon, datChonNguon] = useState<ChonNguon | null>(null);
  const [khoAnh, datKhoAnh] = useState<KhoAnh>(new Map());
  const [chon, datChon] = useState<string | null>(null);
  const [t, datT] = useState(0);
  const [dangPhat, datDangPhat] = useState(false);
  const [io, datIo] = useState<{ vao: number | null; ra: number | null }>({ vao: null, ra: null });
  const [tab, datTab] = useState<TabCongCu>('chu');
  const [tabPhai, datTabPhai] = useState<'thuoc-tinh' | 'tro-ly' | 'loi'>(() => (localStorage.getItem(KHOA_Y_TUONG)?.includes(`"mucId":${JSON.stringify(mucId)}`) ? 'tro-ly' : 'thuoc-tinh'));
  const [luu, datLuu] = useState<'da-luu' | 'dang-luu' | 'loi' | null>(null);
  const [moXuat, datMoXuat] = useState(false);
  const [moTuDung, datMoTuDung] = useState(false);
  const [kichVideo, datKichVideo] = useState<{ w: number; h: number } | null>(null);
  const [kichChinh, datKichChinh] = useState<{ w: number; h: number } | null>(null);
  const [tour, datTour] = useState(() => !localStorage.getItem(KHOA_TOUR));
  const [caoTl, datCaoTl] = useState(() => Number(localStorage.getItem('td-cao-tl')) || 272);
  const ui04 = useUi04();
  const video = useRef<HTMLVideoElement>(null);
  const viTriCho = useRef<{ t: number; phat: boolean } | null>(null);
  // Phiên của lần mở này (CHEO): đóng khi đổi dự án / rời trình dựng ⇒ việc dở của dự án này không áp vào đâu nữa.
  const tenMuc = useRef(mucId);
  const phien = useRef<PhienDung>(taoPhien(mucId));
  const daBaoHuy = useRef(false);
  // Việc nền (hàng đợi đêm) đang giữ mục ⇒ mở CHỈ ĐỌC: không áp lệnh, không tự lưu (main cũng từ chối lưu).
  const chiDoc = useRef<string | null>(null);
  const [chiDocChu, datChiDocChu] = useState<string | null>(null);
  const daBaoChiDoc = useRef(false);
  useEffect(() => {
    const p = taoPhien(mucId, () => tenMuc.current);
    phien.current = p;
    return () => p.dong();
  }, [mucId]);

  // ── Nạp ──
  useEffect(() => {
    let huy = false;
    void (async () => {
      const [ds, moDa] = await Promise.all([window.ctlt.thuVien(), window.ctlt.docDuAn(mucId)]);
      if (huy) return;
      const x = ds.find((d) => d.id === mucId) ?? null;
      datM(x);
      if (x?.tieuDe) tenMuc.current = x.tieuDe;
      datMucs(new Map(ds.map((d) => [d.id, d])));
      datMo(moDa);
      if (moDa.canhBao) baoToast(moDa.canhBao);
      if (moDa.chiDoc) { chiDoc.current = moDa.chiDoc; datChiDocChu(moDa.chiDoc); baoToast(moDa.chiDoc); }
      const { chuanHoaDuAn } = await import('../../shared/duAn');
      const tl = moDa.thoiLuong ?? x?.thoiLuong ?? 0;
      let dau = moDa.duAn ? chuanHoaDuAn(moDa.duAn, tl) : duAnMoi(tl);
      // Dự án mở từ màn xem nguồn (chỉ có đoạn con) chưa có clip nào ⇒ rãnh video = cả video chính.
      if (!dau.chuoi.length && tl > 0) dau = { ...dau, chuoi: duAnMoi(tl).chuoi };
      if (x && !x.vi && x.viGoc && !moDa.duAn) dau = { ...dau, amThanh: { ...dau.amThanh, ranh: 'viGoc' } };
      // Mẫu bắt đầu nhanh chọn ở màn chào: áp một lần cho dự án MỚI của đúng mục này.
      const cho = docMauCho();
      if (cho && cho.mucId === mucId) {
        localStorage.removeItem(KHOA_MAU_CHO);
        if (!moDa.duAn) {
          for (const lenh of MAU_DU_AN[cho.mau]?.lenh ?? []) dau = apDung(dau, lenh, moDa.thoiLuong ?? Infinity).duAn;
          // Phần cần máy (nhạc kho, cắt lặng/từ đệm, phụ đề động, nhịp, chuyển cảnh) chạy sau khi trình dựng sẵn sàng.
          const mm = MAU_DU_AN[cho.mau];
          if (mm && (mm.nhac || mm.viec?.length || mm.chuyen) && !moDa.chiDoc) mauConViec.current = cho.mau;
        }
      }
      if (!moDa.duAn) dau = await brandChoDuAnMoi(mucId, dau, tl, x?.tieuDe); // brand kit tự áp cho dự án mới (công tắc trong brand)
      const l = lichSuMoi(dau);
      const c0 = dau.chuoi[0];
      if (c0) viTriCho.current = { t: c0.a, phat: false };
      lsRef.current = l;
      datLs(l);
      if (moDa.rong && moDa.cao) { datKichVideo({ w: moDa.rong, h: moDa.cao }); datKichChinh({ w: moDa.rong, h: moDa.cao }); }
    })();
    return () => { huy = true; };
  }, [mucId, baoToast]);

  const duAn = ls?.hienTai ?? null;
  // PBTAY: phiên bản cho sửa tay — đếm lệnh tay, tự lưu điểm mốc (≥ 5 lệnh + nghỉ 60 s / đóng dự án), ⌥⌘S lưu tay.
  const suaTay = useSuaTayPhienBan(mucId, () => lsRef.current?.hienTai, duAn);
  // Vai tắt (J2) ⇒ dự án HIỆU LỰC cho xem trước / nghe / xuất (cùng hàm với main); timeline vẽ bản gom khối + vai thu gọn.
  const duAnXem = useMemo(() => (duAn ? apVai(duAn) : null), [duAn]);
  const duAnTl = useXemTimeline(duAn);
  const thoiLuong = mo?.thoiLuong ?? m?.thoiLuong ?? 0;
  const chuoiGoc = duAn?.chuoi ?? [];
  // J7: clip chạy ngược / đóng băng khung phát trên tệp dựng sẵn — CHUNG tệp với bản xuất (tocXem.ts).
  const chuoi = useChuoiPhat(chuoiGoc, mucId, duAn?.amThanh.ranh ?? 'vi');
  // LECHKHUNG: dừng ⇒ <video> tua tới đúng khung bản xuất ở giây t (khopKhungXem.ts). KHUNG047: gửi chuỗi PHÁT (clip ngược /
  // đóng băng đã đổi sang tệp J7 mà <video> đang mở) — chuỗi thô làm khung xem của clip ngược tua nhầm sang giây nguồn xuôi.
  const mocXem = useKhopKhungXem(mucId, duAn ? chuoi : undefined, duAn?.amThanh, t, dangPhat, video, viTriCho);
  const dauClip = useMemo(() => batDauClip(chuoi), [chuoi]);
  const tong = useMemo(() => tongDaiChuoi(chuoi), [chuoi]);
  const dsNguon = useMemo(() => nguonCuaChuoi(chuoiGoc), [chuoiGoc]);
  const ranh = duAn?.amThanh.ranh ?? 'vi';
  /** Mục thư viện + bản video (vi / viGoc) của một nguồn clip. */
  const banCua = useCallback((nguon: string): { muc: string; ban: 'vi' | 'viGoc' } => ({ muc: nguon || mucId, ban: nguon === '' && ranh === 'viGoc' ? 'viGoc' : 'vi' }), [mucId, ranh]);

  // Phụ đề của từng nguồn (nạp một lần) ⇒ phụ đề theo thời gian dựng.
  // Kèm số nguồn: [] và [''] (chỉ video chính) cùng nối ra '' ⇒ trước đây effect không chạy lại khi chuỗi clip nạp xong
  // ⇒ mở dự án là "chưa có phụ đề" (Trợ lý, chip công thức, phụ đề đốt) tới khi có gì đó đọc lại phụ đề.
  const khoaNguon = `${dsNguon.length}:${dsNguon.join('\u0000')}`;
  const [lanPD, datLanPD] = useState(0);
  useEffect(() => {
    let huy = false;
    for (const n of dsNguon) {
      if (n in cauCua) continue;
      const x = n ? mucs.get(n) : m;
      if (!x) continue;
      datCauCua((c) => ({ ...c, [n]: { vi: [], goc: [] } }));
      void Promise.all([
        x.coPhuDeVi ? window.ctlt.docPhuDe(x.id, 'vi') : null,
        x.coPhuDeGoc ? window.ctlt.docPhuDe(x.id, 'goc') : null,
      ]).then(([vi, goc]) => { if (!huy) datCauCua((c) => ({ ...c, [n]: { vi: vi ? docSrt(vi) : [], goc: goc ? docSrt(goc) : [] } })); });
    }
    return () => { huy = true; };
  }, [khoaNguon, mucs, m, lanPD]); // eslint-disable-line react-hooks/exhaustive-deps
  // Phụ đề vừa sửa (Trợ lý / bảng Phụ đề) ⇒ đọc lại.
  useEffect(() => { const f = () => { datCauCua({}); datLanPD((x) => x + 1); }; window.addEventListener('ctlt-phu-de-doi', f); return () => window.removeEventListener('ctlt-phu-de-doi', f); }, []);
  const cauVi = useMemo(() => cauTheoChuoi(chuoiGoc, (n) => cauCua[n]?.vi), [chuoiGoc, cauCua]);
  const cauGoc = useMemo(() => cauTheoChuoi(chuoiGoc, (n) => cauCua[n]?.goc), [chuoiGoc, cauCua]);

  // Tư liệu (proxy / sóng âm / dải ảnh) của từng nguồn; main báo khi tạo xong ⇒ hỏi lại.
  // Gồm cả nguồn của VIDEO PHỦ (B-roll 4K/HEVC cũng cần proxy để xem trước mượt — trước chỉ nguồn của rãnh chính).
  const dsNguonTuLieu = useMemo(() => [...new Set([...dsNguon, ...(duAn?.videoPhu ?? []).map((v) => v.nguon), ...(duAn?.multicam?.goc ?? []).map((g) => g.nguon)])], [dsNguon, duAn?.videoPhu, duAn?.multicam]);
  // Khoá phải PHÂN BIỆT "chưa có nguồn nào" với "một nguồn là video chính" (mã nguồn ''): [''].join() cũng ra '' nên
  // effect nạp tư liệu không chạy lại sau khi dự án nạp xong ⇒ video 4K đã có sẵn proxy vẫn xem bằng tệp gốc, không dải ảnh.
  const khoaTuLieu = `${dsNguonTuLieu.length}\u0000${dsNguonTuLieu.join('\u0000')}`;
  const napTuLieu = useCallback(() => {
    for (const n of dsNguonTuLieu) {
      const { muc, ban } = banCua(n);
      void window.ctlt.tuLieu(muc, ban).then((tl) => datTuLieu((x) => ({ ...x, [`${muc}|${ban}`]: tl })));
    }
  }, [dsNguonTuLieu, banCua]);
  useEffect(() => { napTuLieu(); }, [khoaTuLieu, ranh]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => window.ctlt.onTuLieuDoi(napTuLieu), [napTuLieu]);
  const tuLieuCua = useCallback((c: Clip) => { const { muc, ban } = banCua(c.nguon); return tuLieu[`${muc}|${ban}`]; }, [banCua, tuLieu]);
  useEffect(() => { localStorage.setItem('td-proxy', dungProxy ? '1' : '0'); }, [dungProxy]);

  /** URL xem trước của nguồn: proxy (nếu bật + đã có) hoặc tệp gốc. */
  const srcCua = useCallback((nguon: string): string | null => {
    if (nguon.startsWith(TIEN_TO_J7)) return srcJ7(nguon);
    const x = nguon ? mucs.get(nguon) : m;
    if (!x) return null;
    const { muc, ban } = banCua(nguon);
    const tl = tuLieu[`${muc}|${ban}`];
    if (dungProxy && tl?.proxy) return tl.proxy;
    return ban === 'viGoc' ? x.viGoc ?? x.vi : x.vi ?? x.viGoc;
  }, [mucs, m, banCua, tuLieu, dungProxy]);
  const tenNguon = useCallback((n: string) => (n ? mucs.get(n)?.tieuDe ?? n.replace(/^\d{4}-\d{2}-\d{2} /, '') : m?.tieuDe ?? 'Video chính'), [mucs, m]);

  const thucHien: ThucHien = useCallback((lenh, khoaGop = null) => {
    const cu = lsRef.current;
    if (!phien.current.conMo()) {
      // Lệnh muộn của công cụ / lượt AI bắt đầu trước khi đổi dự án: không áp (trình dựng này đã đóng, đã lưu).
      if (!daBaoHuy.current) { daBaoHuy.current = true; baoToast(phien.current.loi()); }
      return { duAn: cu?.hienTai ?? (null as unknown as DuAn), loi: phien.current.loi() };
    }
    if (chiDoc.current) {
      if (!daBaoChiDoc.current) { daBaoChiDoc.current = true; baoToast(chiDoc.current); }
      return { duAn: cu?.hienTai ?? (null as unknown as DuAn), loi: chiDoc.current };
    }
    if (!cu) return { duAn: null as unknown as DuAn, loi: 'Dự án chưa nạp xong.' };
    const r = thucHienLenh(cu, lenh, thoiLuong || Infinity, khoaGop, performance.now());
    if (r.kq.loi) baoToast(r.kq.loi);
    else { if (r.kq.canhBao) baoToast(r.kq.canhBao); demLenhLuot(khoaGop); suaTay.current?.ghiLenh(khoaGop, performance.now()); } // L4b lượt AI · PBTAY sửa tay
    lsRef.current = r.ls;
    datLs(r.ls);
    return r.kq;
  }, [thoiLuong, baoToast]);

  // P0 21/12: đăng ký bản đang mở ⇒ màn "Xem bản gốc" của cùng mục chạy lệnh (đoạn con, sao, mốc) qua đây, không ghi đè đĩa.
  useEffect(() => dangKyDuAnMo({ mucId, lay: () => lsRef.current?.hienTai ?? null, chay: (l, k) => thucHien(l, k ?? null) }), [mucId, thucHien]);

  const hoanTacF = useCallback(() => { if (lsRef.current) { const x = hoanTac(lsRef.current); lsRef.current = x; datLs(x); } }, []);
  const lamLaiF = useCallback(() => { if (lsRef.current) { const x = lamLai(lsRef.current); lsRef.current = x; datLs(x); } }, []);
  // K5: ducking đang bật ⇒ sửa clip / nhạc / SFX xong 0,8 s tự dựng lại đường ducking, gộp vào bước ⌘Z vừa làm.
  useDuckingTuDong({ mucId, ls, lsRef, datLs, conMo: () => phien.current.conMo(), thoiLuong, cauVi });


  // ── Tự lưu (0,7 s sau thay đổi cuối); đổi dự án / đóng / tải lại khi còn sửa đổi chưa lưu ⇒ LƯU NGAY vào đúng mục này ──
  const [tuLuu] = useState(() => taoTuLuu<DuAn>((d) => {
    datLuu('dang-luu');
    void window.ctlt.luuDuAn(mucId, d).then((r) => {
      datLuu(r.ok ? 'da-luu' : 'loi');
      if (!r.ok && r.loi) baoToast(r.loi);
    });
  }));
  useEffect(() => { if (duAn && !chiDoc.current && tuLuu.doi(duAn)) datLuu('dang-luu'); }, [duAn, tuLuu]);
  useEffect(() => {
    const xa = () => { tuLuu.xaNgay(); };
    window.addEventListener('beforeunload', xa);
    return () => { window.removeEventListener('beforeunload', xa); xa(); };
  }, [tuLuu]);

  // ── Ảnh lớp (kèm bản đồ chiều sâu của lớp parallax) ──
  useEffect(() => {
    if (!duAn) return;
    for (const l of duAn.lop) {
      if (l.loai === 'anh' && l.thiSai && !khoAnh.has(l.thiSai.tep)) {
        const sau = l.thiSai.tep;
        void window.ctlt.docAnhLop(mucId, sau).then((u) => { if (!u) return; const img = new Image(); img.onload = () => datKhoAnh((k) => new Map(k).set(sau, img)); img.src = u; });
      }
      if (l.loai !== 'anh' || khoAnh.has(l.tep)) continue;
      const tep = l.tep;
      if (l.lottie || l.moHinh) {
        // Lottie / mô hình .glb: nạp trình vẽ + tệp; ô trong kho ảnh chỉ là chỗ giữ (đánh dấu "đã nạp", gọi vẽ lại).
        datKhoAnh((k) => (k.has(tep) ? k : new Map(k).set(tep, document.createElement('canvas'))));
        void window.ctlt.docAnhLop(mucId, tep).then((u) => (u ? napLopDong(tep, u) : false)).then((ok) => { if (ok) datKhoAnh((k) => new Map(k)); });
        continue;
      }
      void window.ctlt.docAnhLop(mucId, tep).then((u) => {
        if (!u) return;
        const img = new Image();
        img.onload = () => datKhoAnh((k) => new Map(k).set(tep, img));
        img.src = u;
        // Sticker động: giải mã đủ khung để khung xem chạy đúng như bản xuất.
        void napAnhDong(tep, u).then((d) => { if (d) datKhoAnh((k) => new Map(k)); });
      });
    }
  }, [duAn, khoAnh, mucId]);
  const themAnhVaoKho = useCallback((tep: string, img: HTMLImageElement) => {
    datKhoAnh((k) => new Map(k).set(tep, img));
    void napAnhDong(tep, img.src).then((d) => { if (d) datKhoAnh((k) => new Map(k)); });
  }, []);

  // ── Phát / tua (thời gian DỰNG; một <video> đổi nguồn khi sang clip của tệp khác) ──
  /** Lý do tắt tiếng KHÔNG theo tốc độ (rãnh tắt, clip tắt, tiếng tách) — đoạn tốc độ của J7 cộng thêm lúc phát. */
  const tatGoc = useRef(false);
  const iHien = Math.min(iClip, Math.max(0, chuoi.length - 1));
  const clipHien = chuoi[iHien] ?? null;
  const srcXem = clipHien ? srcCua(clipHien.nguon) : null;

  /** Hiện clip i ở giây nguồn tn. Cùng tệp ⇒ tua tại chỗ; khác tệp ⇒ đổi src, tua khi tệp mới nạp xong. */
  const denClip = useCallback((i: number, tn: number, phat: boolean) => {
    const c = chuoi[i];
    if (!c) return;
    const v = video.current;
    // KETDAU2112: so với tệp <video> đang mở thật (thuộc tính src = srcXem đã vẽ), không với chuoi[iClipRef] — chỉ số đó có thể
    // thuộc chuỗi CŨ (tách → hoàn tác) ⇒ viTriCho treo, chỉ báo thời gian kẹt.
    const cungTep = cachDenClip(v?.getAttribute('src'), srcCua(c.nguon)) === 'tua-tai-cho';
    iClipRef.current = i;
    datIClip(i);
    // Tệp này còn đang nạp (chưa có metadata) ⇒ đổi mốc chờ; đã nạp ⇒ mốc chờ (nếu sót) là rác — bỏ rồi tua tại chỗ.
    if (cungTep && v && viTriCho.current && v.readyState === 0) viTriCho.current = { t: tn, phat };
    else if (cungTep && v) {
      viTriCho.current = null;
      if (Math.abs(v.currentTime - tn) > 0.01) v.currentTime = tn;
      if (phat && v.paused) void v.play();
    } else viTriCho.current = { t: tn, phat };
  }, [chuoi, srcCua]);

  const tua = useCallback((T: number) => {
    const tt = Math.max(0, Math.min(tong, T));
    const vt = viTriTrongChuoi(chuoi, tt);
    if (vt) denClip(vt.i, vt.tn, !!video.current && !video.current.paused);
    tTua.current = tt;
    datT(tt);
  }, [chuoi, tong, denClip]);
  // Cửa cho trợ lý AI (MCP cục bộ) và cho kiểm thử tự động: chạy lệnh có kiểu, đọc dự án, tua.
  const tuaRef = useRef(tua);
  tuaRef.current = tua;
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__ctltDung = { thucHien, duAn: () => lsRef.current?.hienTai, hoanTac: hoanTacF, lamLai: lamLaiF, lichSu: () => lsRef.current, tua: (T: number) => tuaRef.current(T), phat: () => { const v = video.current; if (v?.paused) void v.play().catch(() => undefined); }, dauClip: () => (lsRef.current ? batDauClip(lsRef.current.hienTai.chuoi) : []), tong: () => (lsRef.current ? tongDaiChuoi(lsRef.current.hienTai.chuoi) : 0) };
    return () => { delete (window as unknown as Record<string, unknown>).__ctltDung; };
  }, [thucHien, hoanTacF, lamLaiF]);
  // Chuỗi đổi (cắt, xoá, chèn) ⇒ đặt lại đúng clip cho mốc t hiện tại.
  useEffect(() => {
    const vt = viTriTrongChuoi(chuoi, Math.min(t, tong));
    if (vt && (vt.i !== iClipRef.current || chuoi[vt.i] !== clipHien)) denClip(vt.i, vt.tn, !!video.current && !video.current.paused);
    if (t > tong) datT(tong);
  }, [chuoi]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Giây nguồn của <video> ⇒ giây dựng. Đang CHỜ tệp của clip kế nạp (`viTriCho`) thì giây của <video> còn là của tệp cũ — dùng
   * nó sẽ ra mốc sai (đo thật: đầu phát nhảy tới CUỐI clip kế một khung ⇒ nhạc nền bị tua đi rồi tua lại, nghe khựng ở mọi chỗ
   * nối sang tệp khác) ⇒ lấy mốc đang chờ.
   */
  const sangDung = useCallback((tn: number) => {
    const c = chuoi[iClipRef.current];
    const tt = viTriCho.current ? viTriCho.current.t : tn;
    const tMoc = viTriCho.current ? null : giayDungTuMoc(mocXem.current, tn);
    if (tMoc !== null) return tMoc;
    return c ? dauClip[iClipRef.current] + dungTai(c, Math.max(c.a, Math.min(c.b, tt))) : 0;
  }, [chuoi, dauClip]);

  /** Tệp nguồn phát hết (clip kéo tới cuối tệp) ⇒ sang clip kế; vòng rAF đã dừng vì sự kiện pause đến trước. */
  const khiHetTep = useCallback(() => {
    const j = iClipRef.current + 1;
    if (j < chuoi.length) denClip(j, chuoi[j].a, true);
  }, [chuoi, denClip]);

  const phatDung = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      if (t >= tong - 0.05) tua(0);
      void v.play();
    } else v.pause();
  }, [t, tong, tua]);

  // Vòng rAF lúc phát: đầu phát mượt + sang clip kế tiếp ở cuối mỗi clip + dừng ở cuối bản dựng.
  useEffect(() => {
    if (!dangPhat) return undefined;
    let h = 0;
    const buoc = () => {
      const v = video.current;
      const i = iClipRef.current;
      const c = chuoi[i];
      // Đang chờ tệp của clip này nạp xong: giây của <video> chưa thuộc về nó ⇒ không xét "hết clip", chỉ giữ đầu phát ở mốc chờ.
      if (v && c && viTriCho.current) datT(sangDung(viTriCho.current.t));
      else if (v && c) {
        if (v.currentTime >= c.b - 0.02 || v.ended) {
          const j = i + 1;
          if (j >= chuoi.length) { v.pause(); datT(tong); return; }
          const n = chuoi[j];
          // Clip kế cùng tệp và nối liền (vừa tách) ⇒ cứ chạy tiếp, không tua.
          if (srcCua(n.nguon) === srcCua(c.nguon) && Math.abs(n.a - v.currentTime) < 0.06) { iClipRef.current = j; datIClip(j); }
          else denClip(j, n.a, true);
        }
        // Tốc độ / đường cong của clip ⇒ playbackRate theo đoạn tốc độ hiện tại.
        const cc = chuoi[iClipRef.current];
        if (cc) { const r = tocTai(cc, v.currentTime); if (Math.abs(v.playbackRate - r) > 0.001) v.playbackRate = r; }
        if (cc?.tiengToc) { const m = tatGoc.current || camTai(cc, v.currentTime); if (v.muted !== m) v.muted = m; }
        datT(sangDung(v.currentTime));
      }
      h = requestAnimationFrame(buoc);
    };
    h = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(h);
  }, [dangPhat, chuoi, tong, srcCua, denClip, sangDung]);

  // Clip dùng tiếng đã tách (giọng / nhạc) ⇒ tắt tiếng video, phát tệp tách cùng giây nguồn.
  const tlClipHien = clipHien ? tuLieuCua(clipHien) : undefined;
  // Tiếng thay (I4): clip của nguồn đã đồng bộ với mic rời ⇒ phát tệp mic theo lech/toc, tiếng video tắt (xem trước = bản xuất).
  const ttHien = clipHien && !clipHien.amNguon ? duAn?.tiengThay?.find((x) => x.nguon === clipHien.nguon) : undefined;
  const urlThay = ttHien ? (ttHien.muc ? mucs.get(ttHien.muc) : m)?.vi ?? null : null;
  const urlTach = useNguonTieng(clipHien?.amNguon && tlClipHien?.tach ? tlClipHien.tach[clipHien.amNguon] : urlThay, srcXem);
  // Keyframe âm lượng của clip (J5): hệ số tại đầu phát — cùng hàm nội suy với bản xuất.
  const kfHien = clipHien?.kfAm ? heSoKf(clipHien.kfAm, Math.max(0, t - (dauClip[iHien] ?? 0))) : 1;
  // Âm thanh xem trước: âm lượng chung × riêng của clip (trình duyệt trần 100 %).
  useEffect(() => {
    const v = video.current;
    if (!v || !duAn) return;
    tatGoc.current = duAn.amThanh.ranh === 'tat' || !!clipHien?.tat || !!duAnXem?.chuoi[iHien]?.tat || !!urlTach;
    v.muted = tatGoc.current || (!!clipHien?.tiengToc && camTai(clipHien, v.currentTime));
    v.volume = Math.min(1, duAn.amThanh.amLuong * (clipHien?.amLuong ?? 1) * kfHien);
  }, [duAn, duAnXem, iHien, srcXem, clipHien, urlTach, kfHien]);
  useTiengTach(urlTach, video, dangPhat, t, duAn && clipHien && !clipHien.tat && !duAnXem?.chuoi[iHien]?.tat && duAn.amThanh.ranh !== 'tat' ? Math.min(1, duAn.amThanh.amLuong * clipHien.amLuong * kfHien) : 0, ttHien && urlTach === urlThay ? ttHien : null);
  // Đổi tệp (VI ↔ VI + gốc, bật/tắt proxy) giữ nguyên vị trí + trạng thái phát.
  const srcCu = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (srcCu.current && srcCu.current !== srcXem && video.current && !viTriCho.current) viTriCho.current = { t: video.current.currentTime, phat: !video.current.paused };
    srcCu.current = srcXem;
  }, [srcXem]);

  useAmPhuXemTruoc(duAnXem?.amPhu ?? [], t, dangPhat);

  /** Đặt nguồn đang chọn trong bảng Media vào timeline tại đầu phát. */
  const datNguonVao = useCallback((cheDo: 'chen' | 'ghiDe' | 'cuoi' | 'phu', nguon: ChonNguon | null = chonNguon) => {
    if (!nguon) { baoToast('Chọn một video hoặc đoạn con trong bảng Media trước (bấm vào nó).'); return; }
    if (cheDo === 'phu') {
      // Video phủ (B-roll) tại đầu phát: đoạn con ⇒ đúng khúc đó; cả video ⇒ 4 giây đầu (kéo mép trên timeline để đổi).
      const dc = nguon.loai === 'doan' ? duAn?.doanCon.find((x) => x.id === nguon.id) : null;
      const x = nguon.loai === 'muc' ? mucs.get(nguon.id) : null;
      if (nguon.loai === 'muc' && !x?.thoiLuong) { baoToast('Chưa đo được độ dài video này — thử lại sau giây lát.'); return; }
      const r = dc
        ? thucHien({ loai: 'themVideoPhu', nguon: '', a: dc.a, b: dc.b, batDau: t, ten: dc.ten })
        : thucHien({ loai: 'themVideoPhu', nguon: nguon.id === mucId ? '' : nguon.id, a: 0, b: Math.min(x!.thoiLuong!, 4), batDau: t, ten: x!.tieuDe });
      if (r.idMoi) datChon(r.idMoi);
      return;
    }
    const tt = cheDo === 'cuoi' ? tong : t;
    const che = cheDo === 'ghiDe' ? 'ghiDe' : 'chen';
    if (nguon.loai === 'doan') thucHien({ loai: 'chenDoanCon', id: nguon.id, t: tt, cheDo: che });
    else {
      const x = mucs.get(nguon.id);
      if (!x?.thoiLuong) { baoToast('Chưa đo được độ dài video này — thử lại sau giây lát.'); return; }
      thucHien({ loai: 'chenDoan', nguon: nguon.id === mucId ? '' : nguon.id, a: 0, b: x.thoiLuong, t: tt, cheDo: che });
    }
  }, [chonNguon, tong, t, thucHien, mucs, mucId, baoToast, duAn]);
  const lamMoiMucs = useCallback(async () => { const ds = await window.ctlt.thuVien(); datMucs(new Map(ds.map((d) => [d.id, d]))); }, []);
  // Thư viện vừa có mục mới (B-roll nhập từ video stock của kho — them_tu_kho) ⇒ đọc lại để video phủ tìm thấy nguồn.
  useEffect(() => { const f = () => void lamMoiMucs(); window.addEventListener('ctlt-thu-vien-doi', f); return () => window.removeEventListener('ctlt-thu-vien-doi', f); }, [lamMoiMucs]);
  // Phụ đề tự động xong ⇒ đọc lại phụ đề của nguồn đó (cờ coPhuDe của mục còn cũ nên đọc thẳng).
  const congCu = useCongCu();
  const phuDeDaNap = useRef(new Set<string>());
  useEffect(() => {
    for (const v of congCu?.viec ?? []) {
      if (v.loai !== 'phu-de' || v.giai !== 'xong' || !v.mucId || phuDeDaNap.current.has(`${v.id}|${v.chiTiet}`)) continue;
      phuDeDaNap.current.add(`${v.id}|${v.chiTiet}`);
      const n = v.mucId === mucId ? '' : v.mucId;
      void Promise.all([window.ctlt.docPhuDe(v.mucId, 'vi'), window.ctlt.docPhuDe(v.mucId, 'goc')]).then(([vi, goc]) => {
        datCauCua((c) => ({ ...c, [n]: { vi: vi ? docSrt(vi) : [], goc: goc ? docSrt(goc) : [] } }));
      });
      void lamMoiMucs();
    }
  }, [congCu, mucId, lamMoiMucs]);

  // ── Phím tắt ──
  const tHienThi = t;
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable) return;
      if (!duAn || moXuat || moTuDung) return;
      const cmd = e.metaKey || e.ctrlKey;
      const k = e.key;
      // Đọc thẳng từ <video> — nhấn phím liên tiếp nhanh hơn một lần vẽ lại vẫn cộng dồn đúng.
      const t = video.current && video.current.readyState > 0 && !viTriCho.current ? sangDung(video.current.currentTime) : tTua.current ?? tHienThi;
      let xong = true;
      if (cmd && (k === 'z' || k === 'Z')) { if (e.shiftKey) lamLaiF(); else hoanTacF(); }
      else if (cmd && (k === 'y' || k === 'Y')) lamLaiF();
      else if (cmd && (k === 'd' || k === 'D')) { if (chon && duAn.lop.some((l) => l.id === chon)) { const r = thucHien({ loai: 'nhanBanLop', id: chon }); if (r.idMoi) datChon(r.idMoi); } }
      else if (cmd && (k === 'b' || k === 'B')) thucHien({ loai: 'catTai', t });
      else if (cmd && e.altKey && e.code === 'KeyS') void suaTay.current?.luuTay('').then((r) => baoToast(cauKetQuaLuuTay(r, gioPhienBan))); // PBTAY ⌥⌘S
      else if (cmd) xong = false;
      else if (k === ' ') phatDung();
      else if (k === 'ArrowLeft') tua(t - (e.altKey ? 1 / 30 : e.shiftKey ? 10 : 1));
      else if (k === 'ArrowRight') tua(t + (e.altKey ? 1 / 30 : e.shiftKey ? 10 : 1));
      else if (k === ',') datNguonVao('chen');
      else if (k === '.') datNguonVao('ghiDe');
      else if (k === 's' || k === 'S') thucHien({ loai: 'catTai', t });
      else if (k === 'Home') tua(0);
      else if (k === 'End') tua(tong);
      else if (k === 'i' || k === 'I') datIo((x) => ({ ...x, vao: t }));
      else if (k === 'o' || k === 'O') datIo((x) => ({ ...x, ra: t }));
      else if ((k === 'x' || k === 'X') && io.vao !== null && io.ra !== null) { thucHien({ loai: 'catBoDoan', a: io.vao, b: io.ra }); datIo({ vao: null, ra: null }); }
      else if (k === 'q' || k === 'Q') thucHien({ loai: 'tachXoa', t, phia: 'truoc' });
      else if (k === 'w' || k === 'W') thucHien({ loai: 'tachXoa', t, phia: 'sau' });
      else if (k === 'm' || k === 'M') thucHien({ loai: 'themDanhDau', t });
      else if (k === 't' || k === 'T') { const r = thucHien({ loai: 'themChu', batDau: t, ketThuc: t + 4 }); if (r.idMoi) datChon(r.idMoi); }
      else if ((k === 'Delete' || k === 'Backspace') && chon) { thucHien(chuoi.some((c) => c.id === chon) ? { loai: 'xoaClip', id: chon } : duAn.amPhu.some((x) => x.id === chon) ? { loai: 'xoaAmPhu', id: chon } : duAn.videoPhu.some((x) => x.id === chon) ? { loai: 'xoaVideoPhu', id: chon } : { loai: 'xoaLop', id: chon }); datChon(null); }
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

  // Trợ lý AI: phục vụ công cụ MCP bằng ngữ cảnh mới nhất (dự án đọc thẳng từ lịch sử ⇒ thấy ngay lệnh vừa chạy).
  const { kho: khoTroLy } = useKho();
  const nguCanhTroLy = useRef<() => NguCanhTroLy | null>(() => null);
  const [xuatTuDong, datXuatTuDong] = useState<{ preset: MaPreset[]; ban?: BanXuatRieng[]; tieng?: DinhDangTieng; n: number } | null>(null);
  useEffect(() => {
    const f = (e: Event) => {
      const d = (e as CustomEvent<{ mucId?: string; tuXuat?: boolean; preset?: MaPreset[]; ban?: BanXuatRieng[]; tieng?: DinhDangTieng } | null>).detail;
      // Lệnh xuất của dự án KHÁC (công cụ bắt đầu trước khi đổi dự án) ⇒ không xuất dự án đang mở.
      if (d?.mucId && d.mucId !== mucId) { if (d.tuXuat) trangThaiXuatAi.dang = false; return; }
      video.current?.pause(); datXuatTuDong(d?.tuXuat ? { preset: d.preset ?? [], ...(d.ban?.length ? { ban: d.ban } : {}), ...(d.tieng ? { tieng: d.tieng } : {}), n: Date.now() } : null); datMoXuat(true); };
    window.addEventListener('ctlt-mo-xuat', f);
    return () => window.removeEventListener('ctlt-mo-xuat', f);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  nguCanhTroLy.current = () => (lsRef.current ? { mucId, get duAn() { return lsRef.current!.hienTai; }, thucHien, cauVi, kho: khoTroLy?.muc ?? [], t, tenNguon } : null);
  const baoToastRef = useRef(baoToast);
  baoToastRef.current = baoToast;
  const mauConViec = useRef<MaMau | null>(null);
  useEffect(() => {
    const ma = mauConViec.current;
    const n = duAn ? nguCanhTroLy.current() : null;
    if (!ma || !n) return;
    mauConViec.current = null;
    baoToastRef.current(`Đang hoàn tất mẫu "${MAU_DU_AN[ma].ten}"…`);
    void apMauDuAn(ma, n, true).then((bao) => baoToastRef.current(bao.join(' · ')));
  }, [duAn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Mỗi lời gọi gắn với phiên (mục) lúc bắt đầu: đổi dự án giữa chừng ⇒ không áp, trả lỗi rõ (phienDung.ts).
    const goi = async (ten: string, ts: unknown) => {
      const n = nguCanhTroLy.current();
      return n ? goiTrongPhien(phien.current, () => xuLyCongCuTroLy(ten, ts, n)) : { loi: 'Dự án chưa nạp xong.' };
    };
    // Lời gọi từ MCP: thêm chốt "lượt Trợ lý trong app của dự án khác" (lượt hỏi cho X không được sửa Y).
    const goiMcp = async (ten: string, tsVao: unknown) => {
      // mucId tuỳ chọn (MCP): lệch dự án đang mở ⇒ từ chối, không chạy; không có ⇒ như cũ.
      const { ts, loi } = tachMucId(tsVao, mucId, tenMuc.current);
      if (loi) return { loi };
      const n = nguCanhTroLy.current();
      return n ? goiTrongPhien(phien.current, () => xuLyCongCuTroLy(ten, ts, n), () => mucCuaLuot(layLuotGop())) : { loi: 'Dự án chưa nạp xong.' };
    };
    // Móc thử (CDP): gọi công cụ trợ lý y như MCP gọi.
    (window as unknown as Record<string, unknown>).__ctltTroLy = goiMcp;
    datGoiCongCu(goi);
    // PBMCP: chuỗi lời gọi ghi của Claude Code ngoài app ⇒ MỘT phiên bản "Claude Code" (phienBanNgoai.ts).
    const gomPb = taoGomPhienBanNgoai(mucId, () => lsRef.current?.hienTai);
    const bo = window.ctlt.onTroLyGoi(taoGopLuotNgoai(goiMcp, { lay: layLuotGop, dat: datLuotGop, batDauGoi: (k, ten) => gomPb.batDauGoi(k, ten) })); // lời gọi từ MCP: liền nhau ⇒ một bước ⌘Z
    // Kéo mục kho (sticker, nhạc, LUT, chuyển cảnh…) thả vào trình dựng ⇒ dùng tại đầu phát.
    const qua = (e: DragEvent) => { if (e.dataTransfer?.types.includes(KEO_KHO)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } };
    const tha = (e: DragEvent) => {
      const id = e.dataTransfer?.getData(KEO_KHO);
      if (!id) return;
      e.preventDefault();
      void goi('them_tu_kho', { id, batDau: giayTaiChoTha(e) ?? nguCanhTroLy.current()?.t ?? 0 }).then((r) => baoToastRef.current(r.loi ?? 'Đã thêm từ kho — ⌘Z để hoàn tác.'));
    };
    window.addEventListener('dragover', qua);
    window.addEventListener('drop', tha);
    return () => {
      bo(); void gomPb.dong(); datGoiCongCu(null); window.removeEventListener('dragover', qua); window.removeEventListener('drop', tha); delete (window as unknown as Record<string, unknown>).__ctltTroLy;
      // Lượt Trợ lý trong app đang chạy cho dự án này ⇒ dừng, gỡ khoá gộp ⌘Z của nó (không gộp sang dự án mở sau).
      for (const k of huyLuotCuaMuc(mucId)) if (layLuotGop() === k) datLuotGop(null);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
  const clipChon = chuoiGoc.find((c) => c.id === chon) ?? null;
  const amChon = duAn.amPhu.find((x) => x.id === chon) ?? null;
  const vpChon = duAn.videoPhu.find((x) => x.id === chon) ?? null;
  const vw = kichVideo?.w ?? 1920;
  const vh = kichVideo?.h ?? 1080;
  const cw = kichChinh?.w ?? vw;
  const ch = kichChinh?.h ?? vh;
  const tlHien = clipHien ? tuLieuCua(clipHien) : undefined;
  const tenAm = duAn.amThanh.ranh === 'tat' ? 'Không tiếng' : m.loai === 'tu-quay' ? 'Âm thanh gốc' : duAn.amThanh.ranh === 'viGoc' ? 'Việt + giọng gốc' : 'Giọng Việt';

  return (
    <div className="td" style={{ ['--cao-tl' as string]: `${caoTl}px` }}>
      <div className="td-tren">
        <button className="nut trong nho" onClick={dong} data-goi-y="Chọn video khác">{Icon.quayLai(14)} Video</button>
        <span className="ten" data-goi-y={m.tieuDe}>{m.tieuDe}</span>
        <span className="trang-thai-luu" data-goi-y={chiDocChu ?? undefined}>{chiDocChu ? 'Chỉ đọc — hàng đợi đêm đang xử lý mục này' : luu === 'dang-luu' ? 'Đang lưu…' : luu === 'loi' ? 'Chưa lưu được' : luu === 'da-luu' ? 'Đã lưu dự án' : ''}</span>
        <span className="gian" />
        <button className="nut trong nho vuong" data-goi-y="Hoàn tác (⌘Z)" aria-label="Hoàn tác" disabled={!ls.truoc.length} onClick={hoanTacF}>{Icon.hoanTac(15)}</button>
        <button className="nut trong nho vuong" data-goi-y="Làm lại (⇧⌘Z)" aria-label="Làm lại" disabled={!ls.sau.length} onClick={lamLaiF}>{Icon.lamLai(15)}</button>
        <span className="duong-ke" style={{ width: 1, height: 18, margin: '0 4px' }} />
        <button className="nut trong nho vuong" data-goi-y="Hướng dẫn nhanh — xem lại tour 5 bước" aria-label="Hướng dẫn nhanh" onClick={() => datTour(true)}>{Icon.hoi(15)}</button>
        {Object.values(tuLieu).some((x) => x.canProxy) && (
          <button className="nut trong nho" aria-pressed={dungProxy} onClick={() => datDungProxy(!dungProxy)} data-goi-y="Xem trước bằng bản proxy 720p cho video 4K/HEVC — tua mượt hơn; bản xuất luôn dùng tệp gốc">
            Proxy {dungProxy ? 'bật' : 'tắt'}{tlHien?.tienDoProxy != null ? ` · đang tạo ${tlHien.tienDoProxy}%` : ''}
          </button>
        )}
        {/* 21/12 (LOPTOC): công tắc cho lệnh datLienKet — câu cảnh báo khi cắt mất lớp nhắc tới nó. */}
        <button
          className="nut trong nho" aria-pressed={duAn.lienKet !== false}
          data-goi-y={duAn.lienKet === false ? 'Lớp phủ, video phủ, mốc đang ĐỨNG YÊN khi cắt / chèn / đổi tốc độ — bấm để cho đi theo clip' : 'Lớp phủ, video phủ, mốc đi theo clip khi cắt / chèn / đổi tốc độ — bấm để giữ chúng đứng yên'}
          onClick={() => { const bat = duAn.lienKet === false; const r = thucHien({ loai: 'datLienKet', bat }); baoToast(r.loi ?? (bat ? 'Liên kết lớp: BẬT — lớp đi theo clip khi cắt / chèn.' : 'Liên kết lớp: TẮT — lớp đứng yên khi cắt / chèn. ⌘Z để hoàn tác.')); }}
        >{Icon.link(12)} Liên kết lớp {duAn.lienKet === false ? 'tắt' : 'bật'}</button>
        <button className="nut nho" onClick={() => moPhat({ mucId })}>{Icon.phat(12)} Xem bản gốc</button>
        <button className="nut nho" onClick={() => { video.current?.pause(); datMoTuDung(true); }} data-goi-y="Gọi công cụ dung-video trên máy: cắt lặng, phụ đề Whisper, intro/outro, xuất dọc + ngang">{Icon.dungPhim(14)} Tự dựng</button>
        <NutDongBo mucId={mucId} duAn={duAn} m={m} mucs={mucs} tenNguon={tenNguon} thucHien={thucHien} baoToast={baoToast} viTriNguon={() => (clipHien ? { nguon: clipHien.nguon, t: video.current?.currentTime ?? clipHien.a } : null)} dungPhat={() => video.current?.pause()} />
        <NutMulticam mucId={mucId} duAn={duAn} m={m} mucs={mucs} tenNguon={tenNguon} thucHien={thucHien} baoToast={baoToast} dungPhat={() => video.current?.pause()} />
        <NutVai mucId={mucId} duAn={duAn} chon={chon} thucHien={thucHien} baoToast={baoToast} dungPhat={() => video.current?.pause()} />
        <NutQuay chiHinh />
        <button className="nut xuat" onClick={() => { video.current?.pause(); datMoXuat(true); }}>{Icon.xuat(14)} Xuất video</button>
      </div>

      <div className="td-giua">
        <BangCongCu
          tab={tab} datTab={datTab} duAn={duAn} m={m} t={t} io={io} datIo={datIo} tong={tong} thoiLuong={thoiLuong}
          mucs={mucs} chonNguon={chonNguon} datChonNguon={datChonNguon} datNguonVao={datNguonVao} lamMoiMucs={lamMoiMucs}
          coPhuDe={cauVi.length > 0 || cauGoc.length > 0} coPhuDeVi={cauVi.length > 0} coPhuDeGoc={cauGoc.length > 0}
          thucHien={thucHien} datChon={datChon} mucId={mucId} themAnhVaoKho={themAnhVaoKho} baoToast={baoToast}
          chon={chon}
          xemMauThat={async () => {
            const r = await window.ctlt.khungMau(mucId, duAn, t);
            if (!r.ok || !r.url) { baoToast(r.loi ?? 'Không dựng được khung.'); return; }
            datKhungMau({ url: r.url, t, khoa: JSON.stringify(duAn.mau) });
          }}
        />

        <KhungXem
          duAn={duAnXem ?? duAn} src={srcXem} video={video} viTriCho={viTriCho} t={t} datT={(tn) => datT(sangDung(tn))} dangPhat={dangPhat} datDangPhat={datDangPhat} khiHetTep={khiHetTep}
          cauVi={cauVi} cauGoc={cauGoc} khoAnh={khoAnh} chon={chon} datChon={datChon} thucHien={thucHien}
          vw={vw} vh={vh} cw={cw} ch={ch} datKichVideo={datKichVideo} srcCua={srcCua} hieuUng={khungMau && Math.abs(khungMau.t - t) < 0.02 && khungMau.khoa === JSON.stringify(duAn.mau) ? {} : cssXemTruoc(duAn, t, dauClip)}
          anhMau={khungMau && Math.abs(khungMau.t - t) < 0.02 && khungMau.khoa === JSON.stringify(duAn.mau) ? khungMau.url : null} mucId={mucId}
        >
          <button className="nut trong nho vuong" aria-label="Lùi 1 giây" data-goi-y="Lùi 1 s (←)" onClick={() => tua(t - 1)}>{Icon.lui10(16)}</button>
          <button className="nut nho vuong" aria-label={dangPhat ? 'Dừng' : 'Phát'} data-goi-y="Phát / dừng (Space)" onClick={phatDung}>{dangPhat ? Icon.dung(14) : Icon.phat(14)}</button>
          <button className="nut trong nho vuong" aria-label="Tới 1 giây" data-goi-y="Tới 1 s (→)" onClick={() => tua(t + 1)}>{Icon.toi10(16)}</button>
          <span className="tg">
            <b>{tgChinhXac(t)}</b> <span>/ {dinhDangThoiLuong(tong)}</span>
          </span>
          <span className="gian" />
          <NutNgheNhuXuat duAn={duAnXem ?? duAn} mucId={mucId} t={t} dangPhat={dangPhat} />
          <span className="ghi-chu so">
            {clipHien ? `Clip ${iHien + 1}/${chuoi.length} · ${tenNguon(chuoiGoc[iHien]?.nguon ?? clipHien.nguon)} @ ${tgChinhXac(video.current?.currentTime ?? clipHien.a)}` : 'Rãnh video trống'}
          </span>
          {duAn.multicam && <LuoiGoc duAn={duAn} video={video} t={t} dangPhat={dangPhat} thucHien={thucHien} tenNguon={tenNguon} />}
        </KhungXem>

        <aside className="bang thuoc-tinh-bang" aria-label="Thuộc tính">
          <div className="bang-dau">
            <div className="phan-doan" role="tablist">
              <button role="tab" aria-pressed={tabPhai === 'thuoc-tinh'} onClick={() => datTabPhai('thuoc-tinh')}>Thuộc tính</button>
              <button role="tab" aria-pressed={tabPhai === 'tro-ly'} onClick={() => datTabPhai('tro-ly')}>{Icon.nhan(13)} Trợ lý AI</button>
              <button role="tab" aria-pressed={tabPhai === 'loi'} onClick={() => datTabPhai('loi')} data-goi-y="Sửa video bằng cách sửa chữ: bấm từ để tua, chọn rồi Delete để cắt, bỏ câu nói lại">Lời</button>
            </div>
          </div>
          <div className="bang-than">
            {tabPhai === 'loi' ? <SuaTheoLoi mucId={mucId} duAn={duAn} t={t} tua={tua} thucHien={thucHien} baoToast={baoToast} /> : tabPhai === 'thuoc-tinh'
              ? <BangThuocTinh duAn={duAn} lop={lopChon} clip={clipChon} am={amChon} vp={vpChon} t={t} thucHien={thucHien} datChon={datChon} tong={tong} thoiLuong={thoiLuong} khung={tiLeKhung(duAn.xuat.khung, cw, ch)} tenNguon={tenNguon} tuLieuCua={tuLieuCua} banCua={banCua} />
              : <TroLyAi mucId={mucId} thucHien={thucHien} />}
          </div>
        </aside>
      </div>

      <div className="keo-doi" onPointerDown={keoTl} role="separator" aria-orientation="horizontal" aria-label="Kéo đổi chiều cao timeline" />

      {(() => {
        const tl = (
          <DongThoiGian
            duAn={duAnTl ?? duAn} tong={tong} t={t} tua={tua} chon={chon} datChon={datChon} thucHien={thucHien}
            io={io} cauVi={cauVi} cauGoc={cauGoc} tuLieuCua={tuLieuCua} tenNguon={tenNguon} tenAm={tenAm}
          />
        );
        // UI04: timeline + mixer dock cạnh nhau (dock thu gọn được, không đè lên timeline). Tắt ⇒ đúng như 0.3.1.
        return ui04 ? <div className="ui04-tl-mixer">{tl}<MixerDock duAn={duAn} thucHien={thucHien} /></div> : tl;
      })()}

      {tour && <Tour xong={() => datTour(false)} />}
      <HopSoatGoi mucId={mucId} tua={tua} baoToast={baoToast} />
      <GoiYTuZoom mucId={mucId} duAn={duAn} thucHien={thucHien} baoToast={baoToast} />
      {moTuDung && <HopTuDung mucId={mucId} tieuDe={m.tieuDe} dong={() => datMoTuDung(false)} baoToast={baoToast} />}
      {moXuat && (
        <HopXuat
          key={xuatTuDong?.n ?? 'tay'}
          mucId={mucId} duAn={duAnXem ?? duAn} tong={tong} vw={cw} vh={ch} cauVi={cauVi} cauGoc={cauGoc} khoAnh={khoAnh}
          dong={() => { datMoXuat(false); datXuatTuDong(null); }} moPhat={moPhat} baoToast={baoToast} thucHien={thucHien} tuDong={xuatTuDong}
        />
      )}
    </div>
  );
}

// ── Khung xem ────────────────────────────────────────────────────────────────

function KhungXem({ duAn, srcCua, src, video, viTriCho, t, datT, dangPhat, datDangPhat, khiHetTep, cauVi, cauGoc, khoAnh, chon, datChon, thucHien, vw, vh, cw, ch, datKichVideo, hieuUng, anhMau, mucId, children }: {
  hieuUng: { filter?: string; transform?: string }; anhMau: string | null; mucId: string; srcCua: (n: string) => string | null;
  duAn: DuAn; src: string | null; video: React.RefObject<HTMLVideoElement>; viTriCho: React.MutableRefObject<{ t: number; phat: boolean } | null>;
  t: number; datT: (t: number) => void; dangPhat: boolean; datDangPhat: (b: boolean) => void; khiHetTep: () => void;
  cauVi: CauTg[]; cauGoc: CauTg[]; khoAnh: KhoAnh; chon: string | null; datChon: (id: string | null) => void; thucHien: ThucHien;
  vw: number; vh: number; cw: number; ch: number; datKichVideo: (k: { w: number; h: number }) => void; children: React.ReactNode;
}) {
  const sanKhau = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const nenMo = useRef<HTMLCanvasElement>(null);
  const [kich, datKich] = useState({ w: 640, h: 360 });
  const [fontXong, datFontXong] = useState(0);
  const canvasHoa = useRef(new Map<HoaTron, HTMLCanvasElement>());
  const cheHoaChuoi = [...new Set(duAn.lop.filter((l) => l.hoaTron && !l.sauNguoi).map((l) => l.hoaTron!))].sort().join(',');
  const cheHoa = useMemo(() => (cheHoaChuoi ? cheHoaChuoi.split(',') as HoaTron[] : []), [cheHoaChuoi]);
  // Người tách ở khung đang dừng (chỉ khi có lớp "sau người" đang hiện) — main chạy Vision trên khung đó.
  const [nguoi, datNguoi] = useState<{ t: number; img: HTMLImageElement } | null>(null);
  const mnTruoc = useMatNa();
  // MAU — canvas LookXem vừa vẽ (khung đã qua J6 → màu toàn bài → look): người / vật "trước" lấy điểm màu từ đây.
  const lookCv = useRef<HTMLCanvasElement | null>(null);
  const lookNg = useRef<{ img: HTMLImageElement; cv: HTMLCanvasElement } | null>(null);
  const tamNguoi = useRef<HTMLCanvasElement | null>(null);
  const canLook = useRef(false);
  const [lookN, datLookN] = useState(0);
  const khiVeLook = useCallback((cv: HTMLCanvasElement, ng: { img: HTMLImageElement; cv: HTMLCanvasElement } | null) => {
    lookCv.current = cv;
    lookNg.current = ng;
    if (canLook.current) datLookN((n) => n + 1); // chỉ vẽ lại lớp phủ khi đang dán người (tránh render thừa mỗi khung)
  }, []);
  // K3 — clip đang dừng có XOÁ PHÔNG ⇒ cũng xin người tách ở khung này để xem trước nền mới (trước đây chỉ thấy ở bản xuất).
  const xoaPhongT = viTriTrongChuoi(duAn.chuoi, t)?.i ?? -1;
  const kieuXoaPhong = xoaPhongT >= 0 ? duAn.chuoi[xoaPhongT].xoaPhong ?? null : null;
  const coSauNguoi = !!kieuXoaPhong || duAn.lop.some((l) => l.sauNguoi && !l.an && l.batDau <= t && t < l.ketThuc);
  // Nhớ theo tham chiếu: chuỗi 200 clip (kèm vệt reframe) mà stringify ở MỖI lần vẽ là hàng trăm KB chữ mỗi khung.
  const khoaChuoi = useMemo(() => JSON.stringify([duAn.chuoi, duAn.xuat]), [duAn.chuoi, duAn.xuat]);
  useEffect(() => {
    if (!coSauNguoi || dangPhat) return undefined;
    const h = window.setTimeout(() => {
      void window.ctlt.khungMau(mucId, duAn, t, 'nguoi').then((r) => {
        if (!r.ok || !r.url) return;
        const img = new Image();
        img.onload = () => datNguoi({ t, img });
        img.src = r.url;
      });
    }, 250);
    return () => window.clearTimeout(h);
  }, [coSauNguoi, dangPhat, t, khoaChuoi, mucId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = sanKhau.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => datKich({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { kho } = useKho();
  useEffect(() => { if (kho) dangKyFontKho(kho.muc); }, [kho]);
  useEffect(() => { void choFont(duAn).then(() => datFontXong((n) => n + 1)); }, [duAn, kho]);

  const R = tiLeKhung(duAn.xuat.khung, cw, ch);
  const fw = Math.max(40, Math.min(kich.w - 28, (kich.h - 28) * R));
  const fh = fw / R;
  const cungTiLe = Math.abs(vw / vh - R) < 0.01;
  const cheDo = cungTiLe ? 'gian' : duAn.xuat.cachVua;

  // Đặt video trong khung ra: giãn thẳng / cắt theo vùng / vừa khung trên nền mờ.
  let kieuVideo: React.CSSProperties = { left: 0, top: 0, width: '100%', height: '100%', objectFit: 'fill' };
  // Tự zoom theo con trỏ (I6b): cùng khoá + đường cong với bản xuất (shared/tuZoom.ts); nền mờ thì không zoom.
  const vt = viTriTrongChuoi(duAn.chuoi, t);
  const zm = vt && cheDo !== 'nen-mo' ? zoomCuaClip(duAn.chuoi[vt.i], vt.tn) : null;
  if (cheDo === 'cat' || zm) {
    let c = cheDo === 'cat' ? vungCat(vw, vh, R, duAn.xuat.reX, duAn.xuat.reY) : { x: 0, y: 0, rong: vw, cao: vh };
    // Reframe theo người: vùng cắt dời theo vệt tâm của clip đang phát (cùng công thức với bản xuất).
    const tam = vt && cheDo === 'cat' && !duAn.chuoi[vt.i].tuZoom ? tamTai(duAn.chuoi[vt.i].theo ?? [], vt.tn) : null;
    if (tam) {
      c.x = Math.min(vw - c.rong, Math.max(0, tam[0] * vw - c.rong / 2));
      c.y = Math.min(vh - c.cao, Math.max(0, tam[1] * vh - c.cao / 2));
    }
    if (zm) c = vungSauZoom(c, vw, vh, zm);
    const k = fw / c.rong;
    kieuVideo = { left: -c.x * k, top: -c.y * k, width: vw * k, height: vh * k, objectFit: 'fill' };
  } else if (cheDo === 'nen-mo') {
    const k = Math.min(fw / vw, fh / vh);
    kieuVideo = { left: (fw - vw * k) / 2, top: (fh - vh * k) / 2, width: vw * k, height: vh * k, objectFit: 'fill' };
  }

  // KBMC — Ken Burns của clip (bản xuất áp lên hình clip + góc multicam, trước mặt nạ / video phủ / lớp phủ).
  const kb = kenBurnsXem(duAn, t);
  const kieuKb: React.CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none', ...(kb ? { transform: kb, transformOrigin: '0 0' } : {}) };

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
    const tt = trangThaiTai(duAn, t, cauVi, cauGoc);
    // J3 — vật roto "trước" (MatNaXem cắt sẵn từ khung đang hiện) thay người của Vision — chạy được cả lúc đang phát.
    const ngVision = nguoi && Math.abs(nguoi.t - t) < 0.02 && !dangPhat ? nguoi.img : null;
    const ng0 = mnTruoc.truoc ?? ngVision;
    canLook.current = !!ng0 && !dangPhat;
    // Canvas LookXem còn trong khung (không có màu/J6/look thì nó bị gỡ ⇒ dán người gốc như cũ — dự án cũ không đổi).
    const lk = lookCv.current?.isConnected && lookCv.current.width > 0 ? lookCv.current : null;
    // Người của Vision: LookXem đã vẽ CHÍNH khung đó (PNG từ main, đúng giây ffmpeg) qua chuỗi màu ⇒ khớp viền tuyệt đối.
    // Vật roto "trước" cắt từ khung video đang hiện ⇒ lấy màu từ canvas LookXem (cùng khung). Chưa sẵn ⇒ tạm canvas LookXem.
    const lkNg = lk && ngVision && !mnTruoc.truoc && lookNg.current?.img === ngVision ? lookNg.current.cv : null;
    const ngMau = lkNg ?? lk;
    const ng = ng0 && ngMau ? nguoiTheoMau(ng0, ngMau, W, H, (tamNguoi.current ??= document.createElement('canvas')), duAn.mau.toiVien) : ng0;
    if (ng) {
      // K3 — xoá phông: nền mới (màu của bản xuất / chính khung đó làm mờ) nằm DƯỚI lớp sau-người và người.
      if (kieuXoaPhong && ngVision) {
        c.save();
        const mauNen = MAU_NEN_XOA_PHONG[kieuXoaPhong];
        if (mauNen) { c.fillStyle = mauNen; c.fillRect(0, 0, W, H); } else if (ngMau) {
          // Nền mờ = khung ĐÃ chỉnh màu làm mờ (bản xuất boxblur trên [vc] sau chuỗi màu), nới mép như dưới.
          const rm = Math.round(Math.min(W, H) / 30);
          c.filter = `blur(${rm}px)`;
          c.drawImage(ngMau, -2 * rm, -2 * rm, W + 4 * rm, H + 4 * rm);
          c.filter = 'none';
          veToiVien(c, W, H, duAn.mau.toiVien);
        } else if (video.current) {
          const px = (v: unknown, md: number) => (typeof v === 'number' ? v * dpr : md);
          // Nới hình ra 2 lần bán kính mờ để mép khung không bị mờ lẫn vào vùng trống (bản xuất kẹp mép).
          const rm = Math.round(Math.min(W, H) / 30);
          c.filter = `blur(${rm}px)`;
          c.drawImage(video.current, px(kieuVideo.left, 0) - 2 * rm, px(kieuVideo.top, 0) - 2 * rm, px(kieuVideo.width, W) + 4 * rm, px(kieuVideo.height, H) + 4 * rm);
        }
        c.restore();
      }
      // Chữ SAU người: vẽ lớp "sau người", dán người (tách bằng Vision ở main) lên, rồi tới các lớp thường.
      veLopPhu(c, duAn, tt, W, H, khoAnh, (l) => !!l.sauNguoi, false);
      c.save();
      if (hieuUng.filter) c.filter = hieuUng.filter;
      c.drawImage(ng, 0, 0, W, H);
      c.restore();
      veLopPhu(c, duAn, tt, W, H, khoAnh, (l) => !l.sauNguoi && !l.hoaTron);
    } else veLopPhu(c, duAn, tt, W, H, khoAnh, (l) => !l.hoaTron || !!l.sauNguoi);
    // Lớp hoà trộn: mỗi chế độ một canvas riêng nằm dưới canvas thường, trộn với video bằng CSS mix-blend-mode.
    for (const m of cheHoa) {
      const ch2 = canvasHoa.current.get(m);
      if (!ch2) continue;
      if (ch2.width !== W) ch2.width = W;
      if (ch2.height !== H) ch2.height = H;
      const c2 = ch2.getContext('2d')!;
      c2.clearRect(0, 0, W, H);
      veLopPhu(c2, duAn, tt, W, H, khoAnh, (l) => l.hoaTron === m && !l.sauNguoi, false);
    }
  }, [duAn, t, fw, fh, dpr, cauVi, cauGoc, khoAnh, fontXong, nguoi, dangPhat, hieuUng.filter, cheHoa, mnTruoc.truoc, mnTruoc.truoc ? mnTruoc.n : 0, kieuXoaPhong, lookN]);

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
    }
  };

  // Ô chọn trên khung xem cho các lớp đang hiện.
  const dang = duAn.lop.filter((l) => !l.an && l.batDau <= t && t < l.ketThuc);

  return (
    <section className="xem-truoc" aria-label="Khung xem">
      <div className="dau-xem ui04-chi">
        <span className="ui04-nhan-vung">Khung xem</span>
        <span className="phu so" data-goi-y="Khung ra của bản xuất">{duAn.xuat.khung === 'goc' ? 'Tỉ lệ gốc' : duAn.xuat.khung} · {duAn.xuat.chatLuong}</span>
        <span className="gian" />
        <span className="phu so" data-goi-y="Độ phân giải video nguồn đang xem">Nguồn {vw} × {vh}</span>
      </div>
      <div className="san-khau" ref={sanKhau} onPointerDown={(e) => { if (e.target === e.currentTarget) datChon(null); }}>
        <div className="khung-ra" style={{ width: fw, height: fh }}>
          <div className="lop-hinh" style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...hieuUng }}>
          <div className="lop-kb" style={kieuKb}>
          {cheDo === 'nen-mo' && <canvas className="nen-mo" ref={nenMo} style={{ left: 0, top: 0, width: '100%', height: '100%' }} />}
          <video
            ref={video}
            key={src ?? 'trong'}
            src={src ?? undefined}
            style={kieuVideo}
            preload="auto"
            playsInline
            onLoadedMetadata={khiNap}
            onPlay={() => datDangPhat(true)}
            onPause={(e) => { datDangPhat(false); datT(e.currentTarget.currentTime); }}
            onSeeked={(e) => { if (!dangPhat) datT(e.currentTarget.currentTime); }}
            onEnded={khiHetTep}
          />
          <LookXem duAn={duAn} t={t} dangPhat={dangPhat} video={video} fw={fw} fh={fh} cw={cw} ch={ch} nguoi={coSauNguoi && !dangPhat && nguoi && Math.abs(nguoi.t - t) < 0.02 ? nguoi.img : null} khiVe={khiVeLook} />
          </div>
          <MatNaXem duAn={duAn} t={t} dangPhat={dangPhat} video={video} fw={fw} fh={fh} cw={cw} ch={ch} mucId={mucId} />
          {duAn.multicam && <div className="lop-kb" style={kieuKb}><MulticamXem duAn={duAn} srcCua={srcCua} t={t} dangPhat={dangPhat} /></div>}
          {duAn.videoPhu.length > 0 && <VideoPhuXem ds={duAn.videoPhu} srcCua={srcCua} fw={fw} fh={fh} t={t} dangPhat={dangPhat} />}
          {duAn.mau.toiVien > 0 && <div className="xem-toi-vien" style={{ opacity: duAn.mau.toiVien }} />}
          {duAn.mau.hat > 0 && <div className="xem-hat" style={{ opacity: duAn.mau.hat * 0.5 }} />}
          {anhMau && !dangPhat && <img className="xem-mau-that" src={anhMau} alt="Khung màu thật" />}
          </div>
          {cheHoa.map((m) => (
            <canvas key={m} className="phu" style={{ mixBlendMode: HOA_TRON[m].css as React.CSSProperties['mixBlendMode'] }}
              ref={(el) => { if (el) canvasHoa.current.set(m, el); else canvasHoa.current.delete(m); }} />
          ))}
          <canvas className="phu" ref={canvas} />
          <div className="lop-chon" onPointerDown={(e) => { if (e.target === e.currentTarget) datChon(null); }}>
            {dang.map((l) => <OChon key={l.id} l={l} fw={fw} fh={fh} khoAnh={khoAnh} chon={l.id === chon} datChon={datChon} thucHien={thucHien} t={t} />)}
          </div>
          <LopVeHinh duAn={duAn} t={t} fw={fw} fh={fh} chon={chon} datChon={datChon} thucHien={thucHien} />
          <LopMatNa duAn={duAn} t={t} fw={fw} fh={fh} chon={chon} thucHien={thucHien} mucId={mucId} />
        </div>
      </div>
      <div className="thanh-xem">{children}</div>
    </section>
  );
}

/** Ô bao một lớp: bấm để chọn; lớp đang chọn kéo để dời, kéo góc để đổi cỡ. */
function OChon({ l: l0, fw, fh, khoAnh, chon, datChon, thucHien, t }: {
  l: Lop; fw: number; fh: number; khoAnh: KhoAnh; chon: boolean; datChon: (id: string) => void; thucHien: ThucHien; t: number;
}) {
  // Lớp có khung hoá: ô chọn đi theo giá trị đang hiện ở t; kéo / co = đặt khoá tại t (auto-key như CapCut).
  const coKhoa = coKhoaBienHinh(l0);
  const g = coKhoa ? noiSuy(l0, t - l0.batDau) : null;
  const l = g ? { ...l0, x: g.x, y: g.y, xoay: g.xoay } : l0;
  const tl = g?.tiLe ?? 1;
  const kt = kichThuocLop(l, fw, fh, khoAnh);
  const w = kt.w * tl;
  const h = kt.h * tl;
  const pad = 4;
  const kieu: React.CSSProperties = {
    left: l.x * fw - w / 2 - pad + (l.loai === 'chu' && l.neo ? (l.neo === 'trai' ? w / 2 : -w / 2) : 0), top: l.y * fh - h / 2 - pad, width: w + pad * 2, height: h + pad * 2,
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
      if (coKhoa) {
        if (goc === 'giua') thucHien({ loai: 'datKhoa', id: cu.id, t, thayDoi: { x: cu.x + (ev.clientX - x0) / fw, y: cu.y + (ev.clientY - y0) / fh } }, khoa);
        else thucHien({ loai: 'datKhoa', id: cu.id, t, thayDoi: { tiLe: tl * Math.max(0.05, Math.hypot(ev.clientX - r.left - tamX, ev.clientY - r.top - tamY) / kc0) } }, khoa);
        return;
      }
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

// ── Màn chào trình dựng: chuỗi ngày, mẹo hôm nay, dự án gần đây, mẫu bắt đầu nhanh ─────────────────────────

const KHOA_MAU_CHO = 'ct-studio-mau-cho';
type MaMau = MaMauDuAn;
/** Hình minh hoạ (CSS sẵn có) cho từng mẫu. */
const MINH_HOA: Record<MaMau, string> = { 'vlog-doc': 'vlog-doc', 'reel-ex': 'vlog-doc', 'tiktok-xu-huong': 'tiktok-nhac', 'youtube-intro': 'bai-giang', 'bai-giang': 'bai-giang' };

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
      <aside className="chao-trai bang" aria-label="Dự án mới">
        <div className="bang-dau"><h2>Dự án mới</h2></div>
        <div className="bang-than">
          <button className="dong-mau nhap" onClick={() => void nhap()} data-goi-y="Chọn clip trên máy (mp4, mov từ iPhone, Pocket 3, quay màn hình)">
            <span className="minh-hoa">{Icon.them(14)}</span>
            <span className="chu-mau"><b>Nhập video…</b><small>Video gốc không bao giờ bị sửa</small></span>
          </button>
          <div className="nhan-nhom">Mẫu</div>
          {(Object.keys(MAU_DU_AN) as MaMau[]).map((k) => (
            <button key={k} className="dong-mau" onClick={() => void nhap(k)} data-goi-y={`Chọn clip rồi áp mẫu "${MAU_DU_AN[k].ten}" — sửa được hết sau đó`}>
              <span className={`minh-hoa ${MINH_HOA[k]}`}><i /></span>
              <span className="chu-mau"><b>{MAU_DU_AN[k].ten}</b><small>{MAU_DU_AN[k].mo}</small></span>
            </button>
          ))}
        </div>
        <div style={{ marginTop: 'auto' }}>
        <dl className="chao-so">
          <dt>Chuỗi xuất</dt>
          <dd data-goi-y="Số ngày liên tiếp bạn xuất ít nhất một video">
            <b className="so">{chuoi} ngày</b>{chuoi === 0 ? ' · xuất một video hôm nay để bắt đầu' : homNayXong ? ' · hôm nay xong' : ' · xuất hôm nay để giữ chuỗi'}
          </dd>
          <dt>Mẹo</dt>
          <dd>{meoHomNay()}</dd>
        </dl>
        <ThuThachNgay moDung={moDung} mucGanNhat={ganDay[0]?.id ?? tatCa[0]?.id ?? null} />
        </div>
      </aside>

      <section className="chao-phai">
        {ganDay.length > 0 && (
          <>
            <div className="chao-nhom"><h2>Dự án gần đây</h2><span className="dem so">{ganDay.length}</span></div>
            <div className="luoi-tv">{ganDay.map(o)}</div>
          </>
        )}
        <div className="chao-nhom"><h2>Thư viện</h2><span className="dem so">{ds ? ds.length : ''}</span></div>
        {ds && !ds.length && <div className="trong-rong"><b>Thư viện còn trống</b><span>Nhập một clip để bắt đầu.</span></div>}
        <div className="luoi-tv">{tatCa.map(o)}</div>
      </section>
    </div>
  );
}
