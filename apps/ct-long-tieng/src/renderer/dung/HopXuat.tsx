/**
 * Hộp Xuất: chọn chất lượng / phụ đề mềm / ảnh bìa ⇒ vẽ mỗi trạng thái lớp phủ khác nhau thành một PNG (cùng hàm
 * vẽ với khung xem) ⇒ main ghép bằng ffmpeg cục bộ. Có tiến độ, nút huỷ; bản xuất là tệp MỚI `… [chỉnh sửa].mp4`.
 */
import { ChonMaHoa, docLuaChonMaHoa } from './ChonMaHoa';
import { TEN_MA_HOA, type MaHoaXuat } from '../../shared/lenhXuat';
import { useEffect, useRef, useState } from 'react';
import { chuanBiMatNaXuat, kiemXoaTruocXuat } from './xuatMatNa';
import { chiaKhungPhu, kichThuocXuat, type CauTg, type DuAn, type HoaTron } from '../../shared/duAn';
import type { TienDoXuat } from '../../shared/ipc';
import { dinhDangThoiLuong } from '../../shared/tenTep';
import type { MoPhat } from '../App';
import { Icon } from '../Hinh';
import { ghiNgayXuat } from '../GoiY';
import { CongTac } from './BangCongCu';
import type { ThucHien } from './TrinhDung';
import { choFont, veLopPhu, type KhoAnh } from './ve';
import { dangKyFontKho } from './fontKho';
import { laAnhDong, napAnhDong } from './anhDong';
import { napLopDong } from './lopDong';
import { veChuyenGLPhien } from './glChuyen';
import { canhBaoDoDai, PRESET_XUAT, type MaPreset } from '../../shared/presetXuat';
import { trangThaiXuatAi } from './troLyCongCu';
import type { BanXuatRieng } from './congCu/g1';
import { moSoat } from './SoatGoiDangBai';
import { ChonXuatTieng } from './ChonXuatTieng';
import { DINH_DANG_TIENG, laTepTieng, type DinhDangTieng } from '../../shared/xuatTieng';
import { danLaiTheoKhung } from '../../shared/danKhung';
import { cauDoi, daNapCauMoi, layNhap, luuNhap, ngheNhap, soChuaLuu } from './phuDeChuaLuu';
import { goiCongCu } from './troLyCongCu';

type KetXuat = { ok: boolean; tep?: string; loi?: string };

const TEN_GIAI: Record<TienDoXuat['giai'], string> = {
  'chuan-bi': 'Đang chuẩn bị…', nen: 'Đang dựng hình nền (lượt 1/2)…', 'tach-nguoi': 'Đang tách người khỏi nền (Apple Vision, trên máy)…', 'ma-hoa': 'Đang mã hoá video…', 'anh-bia': 'Đang nhúng ảnh bìa…', xong: 'Xong', loi: 'Lỗi', huy: 'Đã huỷ',
};

export function HopXuat({ mucId, duAn, tong, vw, vh, cauVi, cauGoc, khoAnh, dong, moPhat, baoToast, thucHien, tuDong }: {
  mucId: string; duAn: DuAn; tong: number; vw: number; vh: number; cauVi: CauTg[]; cauGoc: CauTg[]; khoAnh: KhoAnh;
  dong: () => void; moPhat: (p: MoPhat) => void; baoToast: (m: string) => void; thucHien: ThucHien;
  /** Trợ lý AI nhờ xuất: chạy ngay khi mở (preset rỗng = theo khung/chất lượng của dự án). */
  tuDong?: { preset: MaPreset[]; ban?: BanXuatRieng[]; tieng?: DinhDangTieng } | null;
}) {
  const [chonPreset, datChonPreset] = useState<MaPreset[]>(tuDong?.preset ?? []);
  /** Xuất CHỈ TIẾNG (I6b): định dạng đang chọn, null = không. */
  const [chonTieng, datChonTieng] = useState<DinhDangTieng | null>(tuDong?.tieng ?? null);
  const [luot, datLuot] = useState<{ i: number; n: number; ten: string } | null>(null);
  const cho = useRef(new Map<string, (k: KetXuat) => void>());
  const [td, datTd] = useState<TienDoXuat | null>(null);
  const [veKhung, datVeKhung] = useState<{ da: number; tong: number; ten?: string } | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const phien = useRef<string | null>(null);
  const mucVuaXuat = useRef(mucId);
  const batDauLuc = useRef(0);
  const [bayGio, datBayGio] = useState(Date.now());

  const { rong, cao } = kichThuocXuat(duAn.xuat.chatLuong, duAn.xuat.khung, vw, vh);
  // Câu phụ đề sửa mà CHƯA LƯU (phuDeChuaLuu): hỏi trước khi xuất, không tự lưu ngầm.
  const [soNhap, datSoNhap] = useState(() => soChuaLuu(mucId));
  useEffect(() => { datSoNhap(soChuaLuu(mucId)); return ngheNhap(() => datSoNhap(soChuaLuu(mucId))); }, [mucId]);
  const [hoiLuu, datHoiLuu] = useState(false);
  const [dangLuuPd, datDangLuuPd] = useState(false);
  /** "Lưu rồi xuất": chờ trình dựng nạp lại phụ đề (prop cauVi đổi) rồi mới xuất — xuất ngay là xuất câu cũ. */
  const choSauLuu = useRef<{ cho: Array<{ a: number; chu: string }>; hen: ReturnType<typeof setTimeout> } | null>(null);
  const dangChay = luot !== null || (veKhung !== null && !td) || (td !== null && (td.giai === 'chuan-bi' || td.giai === 'nen' || td.giai === 'tach-nguoi' || td.giai === 'ma-hoa' || td.giai === 'anh-bia'));

  useEffect(() => window.ctlt.onTienDoXuat((x) => {
    if (x.phien !== phien.current) return;
    datTd(x);
    const ai = trangThaiXuatAi.ban[trangThaiXuatAi.ban.length - 1];
    if (ai && trangThaiXuatAi.dang) Object.assign(ai, { giai: x.giai, phanTram: Math.round(x.phanTram), ...(x.tep ? { tep: x.tep } : {}), ...(x.loi ? { loi: x.loi } : {}) });
    if (x.giai === 'xong') ghiNgayXuat();
    if (x.giai === 'xong' || x.giai === 'loi' || x.giai === 'huy') { cho.current.get(x.phien)?.({ ok: x.giai === 'xong', tep: x.tep, loi: x.loi ?? (x.giai === 'huy' ? 'Đã huỷ.' : undefined) }); cho.current.delete(x.phien); }
  }), []);
  useEffect(() => {
    if (!dangChay) return undefined;
    const h = window.setInterval(() => datBayGio(Date.now()), 500);
    return () => window.clearInterval(h);
  }, [dangChay]);
  useEffect(() => {
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape' && !dangChay) dong(); };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [dangChay, dong]);

  /** Xuất MỘT bản theo `dVao` (khung/chất lượng lấy từ dVao.xuat) — trả khi ffmpeg xong/lỗi/huỷ. */
  const chung = { tong, cauVi, cauGoc };
  // K4b — khung đang dựng: bản xuất khác khung (nhiều tỉ lệ / hook theo preset) ⇒ mẫu motion + caption dựng lại theo khung đó.
  const khungDangDung = duAn.xuat;
  const xuatMot = async (dVao: DuAn, nhan?: string, rieng?: BanXuatRieng, chiTieng?: DinhDangTieng): Promise<KetXuat> => {
    // Biến thể (hook A/B…): chuỗi khác bản đang mở ⇒ độ dài + phụ đề trên timeline của riêng nó.
    const { tong, cauVi, cauGoc } = rieng ?? chung;
    // K6: biến thể là MỤC CON (cùng video gốc, clone) ⇒ tệp ra + tài nguyên lớp đọc ở thư mục mục con.
    const muc = rieng?.mucId ?? mucId;
    mucVuaXuat.current = muc;
    datLoi(null);
    datTd(null);
    if (!dVao.chuoi.length || tong < 0.05) { datLoi('Không còn đoạn nào để xuất.'); return { ok: false, loi: 'Không còn đoạn nào để xuất.' }; }
    batDauLuc.current = Date.now();
    if (chiTieng) {
      // Chỉ tiếng (I6b): không vẽ ảnh phủ — main dựng đúng chuỗi trộn tiếng của bản video rồi mã hoá m4a/mp3/wav.
      const mo = await window.ctlt.xuatMo(muc, { duAn: dVao, soKhung: 0, chiTieng });
      if (!mo.ok || !mo.phien) { datLoi(mo.loi ?? 'Không mở được phiên xuất.'); return { ok: false, loi: mo.loi ?? 'Không mở được phiên xuất.' }; }
      phien.current = mo.phien;
      const ket = new Promise<KetXuat>((r) => cho.current.set(mo.phien!, r));
      const r = await window.ctlt.xuatChay(mo.phien, []);
      if (!r.ok) { phien.current = null; cho.current.delete(mo.phien); datLoi(r.loi ?? 'Không bắt đầu được ffmpeg.'); return { ok: false, loi: r.loi ?? 'Không bắt đầu được ffmpeg.' }; }
      return ket;
    }
    const khacKhung = dVao.xuat.khung !== khungDangDung.khung || dVao.xuat.cachVua !== khungDangDung.cachVua;
    let duAn = khacKhung ? danLaiTheoKhung(dVao, { dungLai: true }).duAn : dVao;
    const { rong, cao } = kichThuocXuat(duAn.xuat.chatLuong, duAn.xuat.khung, vw, vh);
    // Sticker động: giải mã đủ khung trước, đánh dấu lớp "động" để mỗi khung hình một ảnh phủ.
    for (const l of duAn.lop) {
      if (l.loai !== 'anh' || l.an) continue;
      const u = await window.ctlt.docAnhLop(muc, l.tep);
      // Lottie / mô hình .glb: nạp xong mới vẽ (vẽ là đồng bộ); chúng tự khai khoảng động qua `khoangDong`.
      if (u && (l.lottie || l.moHinh)) await napLopDong(l.tep, u);
      else if (u) await napAnhDong(l.tep, u);
    }
    const duAnGoc = duAn;
    duAn = { ...duAnGoc, lop: duAnGoc.lop.map((l) => (l.loai === 'anh' && laAnhDong(l.tep) ? { ...l, dong: true } : l)) };
    // Hai tầng ảnh phủ: thường (trên cùng, kèm phụ đề đốt) và SAU người (lớp đánh dấu "sau người").
    const ds = chiaKhungPhu(duAn, cauVi, cauGoc, 0, tong, 30, (l) => !l.sauNguoi && !l.hoaTron);
    // Mỗi chế độ hoà trộn một tầng riêng (ffmpeg trộn tầng đó với video theo đúng chế độ).
    const cheHoa = [...new Set(duAn.lop.filter((l) => l.hoaTron && !l.sauNguoi && !l.an && l.batDau < tong).map((l) => l.hoaTron!))];
    const dsHoa = cheHoa.map((m) => ({ m, ds: chiaKhungPhu(duAn, cauVi, cauGoc, 0, tong, 30, (l) => l.hoaTron === m && !l.sauNguoi, false) }));
    const coSau = duAn.lop.some((l) => l.sauNguoi && !l.an && l.batDau < tong);
    const dsSau = coSau ? chiaKhungPhu(duAn, cauVi, cauGoc, 0, tong, 30, (l) => !!l.sauNguoi, false) : [];
    const coPhu = ds.some((d) => d.khoa !== '');
    const coPhuSau = dsSau.some((d) => d.khoa !== '');
    const khoa: string[] = [];
    const chiSo = new Map<string, number>();
    const nguon = new Map<string, { d: (typeof ds)[number]; sau: boolean }>();
    const nguonTang = new Map<string, HoaTron>();
    const ghi = (x: typeof ds, sau: boolean) => { for (const d of x) { const k = `${sau ? 's' : 't'}:${d.khoa}`; if (!chiSo.has(k)) { chiSo.set(k, khoa.length); khoa.push(k); nguon.set(k, { d, sau }); } } };
    const ghiTang = (x: typeof ds, m: HoaTron) => { for (const d of x) { const k = `h-${m}:${d.khoa}`; if (!chiSo.has(k)) { chiSo.set(k, khoa.length); khoa.push(k); nguon.set(k, { d, sau: false }); nguonTang.set(k, m); } } };
    if (coPhu) ghi(ds, false);
    if (coPhuSau) ghi(dsSau, true);
    for (const h of dsHoa) ghiTang(h.ds, h.m);
    // J3 — khung mặt nạ clip / video phủ: đánh số nối sau khung ảnh phủ.
    const loiXoa = kiemXoaTruocXuat(duAn);
    if (loiXoa) { datVeKhung(null); datLoi(loiXoa); return { ok: false, loi: loiXoa }; }
    const mn = chuanBiMatNaXuat(duAn, tong, muc, vw, vh);
    datVeKhung({ da: 0, tong: khoa.length });
    const mo = await window.ctlt.xuatMo(muc, { duAn, soKhung: khoa.length + mn.soKhung, ...(nhan ? { nhan } : {}) });
    if (!mo.ok || !mo.phien) { datVeKhung(null); datLoi(mo.loi ?? 'Không mở được phiên xuất.'); return { ok: false, loi: mo.loi ?? 'Không mở được phiên xuất.' }; }
    phien.current = mo.phien;
    const ket = new Promise<KetXuat>((r) => cho.current.set(mo.phien!, r));
    try {
      dangKyFontKho((await window.ctlt.kho()).muc);
      await choFont(duAn);
      const cv = document.createElement('canvas');
      cv.width = rong;
      cv.height = cao;
      const c = cv.getContext('2d')!;
      for (let i = 0; i < khoa.length; i += 1) {
        if (phien.current !== mo.phien) return { ok: false, loi: 'Đã huỷ.' };
        const { d, sau } = nguon.get(khoa[i])!;
        const m = nguonTang.get(khoa[i]);
        c.clearRect(0, 0, rong, cao);
        veLopPhu(c, duAn, { t: d.t, lop: d.lop, cauVi: d.cauVi >= 0 ? cauVi[d.cauVi].chu : null, cauGoc: d.cauGoc >= 0 ? cauGoc[d.cauGoc].chu : null }, rong, cao, khoAnh,
          m ? (l) => l.hoaTron === m && !l.sauNguoi : (l) => !!l.sauNguoi === sau && (sau || !l.hoaTron), !sau && !m);
        const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/png'));
        if (!blob) throw new Error('Không vẽ được lớp phủ.');
        const r = await window.ctlt.xuatKhung(mo.phien, i, new Uint8Array(await blob.arrayBuffer()));
        if (!r.ok) throw new Error(r.loi ?? 'Không gửi được khung lớp phủ.');
        datVeKhung({ da: i + 1, tong: khoa.length });
      }
      await mn.gui(mo.phien, khoa.length, rong, cao, (da, n) => datVeKhung({ da, tong: n, ten: 'mặt nạ' }), () => phien.current === mo.phien);
      // Chuyển cảnh GL: main lấy khung hai bên chỗ nối, ở đây vẽ shader (cùng hàm với "Xem chuyển cảnh thật").
      if (duAn.chuoi.some((c) => c.chuyen?.kieu.startsWith('gl:'))) {
        await veChuyenGLPhien(mo.phien, (da, n) => datVeKhung({ da, tong: n, ten: 'chuyển cảnh GL' }));
      }
      const r = await window.ctlt.xuatChay(
        mo.phien,
        coPhu ? ds.map((d) => ({ k: chiSo.get(`t:${d.khoa}`)!, dai: d.b - d.a })) : [],
        coPhuSau ? dsSau.map((d) => ({ k: chiSo.get(`s:${d.khoa}`)!, dai: d.b - d.a })) : [],
        dsHoa.filter((h) => h.ds.some((d) => d.khoa !== '')).map((h) => ({ che: h.m, doan: h.ds.map((d) => ({ k: chiSo.get(`h-${h.m}:${d.khoa}`)!, dai: d.b - d.a })) })),
        docLuaChonMaHoa(),
        mn.thamSo(khoa.length),
      );
      if (!r.ok) throw new Error(r.loi ?? 'Không bắt đầu được ffmpeg.');
    } catch (e) {
      await window.ctlt.xuatHuy(mo.phien);
      phien.current = null;
      datVeKhung(null);
      datLoi((e as Error).message);
      cho.current.delete(mo.phien);
      return { ok: false, loi: (e as Error).message };
    }
    return ket;
  };

  /** Xuất một hoặc nhiều preset liền nhau (không đổi dự án — mỗi bản một khung riêng). */
  const xuat = async (ds: MaPreset[] = chonPreset, tieng: DinhDangTieng | null = chonTieng): Promise<KetXuat[]> => {
    if (tieng) {
      // Bản chỉ tiếng đi trước; chỉ có nó ⇒ không xuất thêm bản video theo cài đặt dự án.
      if (tuDong) trangThaiXuatAi.ban.push({ preset: `am_thanh ${tieng}`, giai: 'chuan-bi', phanTram: 0 });
      datLuot(ds.length ? { i: 0, n: ds.length + 1, ten: `Âm thanh ${DINH_DANG_TIENG[tieng].ten}` } : null);
      const k = await xuatMot(duAn, undefined, undefined, tieng);
      if (!k.ok || !ds.length) { datLuot(null); return [k]; }
      const sau = await xuat(ds, null);
      return [k, ...sau];
    }
    if (tuDong?.ban?.length) {
      const ra: KetXuat[] = [];
      for (const [i, b] of tuDong.ban.entries()) {
        datLuot({ i, n: tuDong.ban.length, ten: b.nhan });
        trangThaiXuatAi.ban.push({ preset: b.nhan, giai: 'chuan-bi', phanTram: 0 });
        ra.push(await xuatMot(b.duAn, b.nhan, b));
        if (!ra[i].ok) break;
      }
      datLuot(null);
      return ra;
    }
    if (!ds.length) {
      if (tuDong) trangThaiXuatAi.ban.push({ preset: `${duAn.xuat.khung} ${duAn.xuat.chatLuong}`, giai: 'chuan-bi', phanTram: 0 });
      return [await xuatMot(duAn)];
    }
    const ra: KetXuat[] = [];
    for (let i = 0; i < ds.length; i += 1) {
      const p = PRESET_XUAT[ds[i]];
      datLuot({ i, n: ds.length, ten: p.ten });
      if (tuDong) trangThaiXuatAi.ban.push({ preset: ds[i], giai: 'chuan-bi', phanTram: 0 });
      const k = await xuatMot({ ...duAn, xuat: { ...duAn.xuat, khung: p.khung, chatLuong: p.chatLuong, cachVua: duAn.xuat.khung === p.khung ? duAn.xuat.cachVua : 'cat' } }, p.nhan);
      ra.push(k);
      if (!k.ok) break;
    }
    datLuot(null);
    return ra;
  };

  const daTuDong = useRef(false);
  useEffect(() => {
    if (!tuDong || daTuDong.current) return;
    daTuDong.current = true;
    void xuat(tuDong.preset, tuDong.tieng ?? null).then((ds) => {
      trangThaiXuatAi.dang = false;
      const loi = ds.find((x) => !x.ok);
      for (const [i, k] of ds.entries()) { const b = trangThaiXuatAi.ban[i]; if (b) Object.assign(b, { giai: k.ok ? 'xong' : 'loi', ...(k.ok ? { phanTram: 100 } : {}), ...(k.tep ? { tep: k.tep } : {}), ...(k.loi ? { loi: k.loi } : {}) }); }
      if (!loi) baoToast(`Trợ lý đã xuất xong ${ds.length} bản.`);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const huy = async () => {
    if (phien.current) await window.ctlt.xuatHuy(phien.current);
    datTd((x) => (x ? { ...x, giai: 'huy' } : x));
    datVeKhung(null);
    phien.current = null;
  };

  const xemBan = async () => {
    const ds = await window.ctlt.thuVien();
    const b = ds.find((m) => m.id === mucVuaXuat.current)?.banXuat.find((x) => x.ten === td?.tep);
    if (b) { dong(); moPhat({ mucId: mucVuaXuat.current, banXuat: b.url }); } else baoToast('Không tìm thấy bản xuất trong thư viện.');
  };

  const daChay = Math.max(0, (bayGio - batDauLuc.current) / 1000);
  const pt = td?.phanTram ?? 0;
  const conLai = (td?.giai === 'ma-hoa' || td?.giai === 'nen' || td?.giai === 'tach-nguoi') && pt > 3 ? (daChay / pt) * (100 - pt) : null;

  const bamXuat = () => { if (soChuaLuu(mucId) > 0) { datHoiLuu(true); return; } void xuat(); };
  const luuRoiXuat = async () => {
    datDangLuuPd(true);
    const canCo = cauDoi(layNhap(mucId)).map((c) => ({ a: c.a, chu: c.moi.trim() }));
    const r = await luuNhap(mucId, async (sua) => goiCongCu('sua_phu_de', { sua }));
    datDangLuuPd(false);
    if (!r.ok) { datLoi(`Không lưu được phụ đề: ${r.loi ?? 'lỗi lạ'} — chưa xuất.`); return; }
    datHoiLuu(false);
    baoToast(`Đã lưu ${r.so} câu phụ đề — đang nạp lại rồi xuất…`);
    choSauLuu.current = { cho: canCo, hen: setTimeout(() => { if (choSauLuu.current) { choSauLuu.current = null; datLoi('Đã lưu phụ đề nhưng trình dựng chưa nạp lại câu mới — chưa xuất. Bấm Xuất lần nữa.'); } }, 5000) };
  };
  useEffect(() => {
    const c = choSauLuu.current;
    // Đợi tới khi phụ đề nạp lại CÓ đủ câu vừa lưu — trình dựng xoá rỗng trước khi đọc lại; xuất lúc rỗng = mất phụ đề cứng
    // (đo 21/12 trên bản d281bb312: bản "Lưu rồi xuất" có phụ đề mềm đúng nhưng KHÔNG có phụ đề cứng).
    if (!c || !daNapCauMoi(cauVi, c.cho)) return;
    clearTimeout(c.hen);
    choSauLuu.current = null;
    void xuat();
  }, [cauVi]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (choSauLuu.current) clearTimeout(choSauLuu.current.hen); }, []);

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget && !dangChay) dong(); }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Xuất video">
        <div className="bang-dau">
          <h2>Xuất video</h2>
          <span className="gian" />
          {!dangChay && <button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button>}
        </div>

        {!td && veKhung === null && (
          <div className="thuoc-tinh">
            <label>Nền tảng</label>
            <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
              {(Object.keys(PRESET_XUAT) as MaPreset[]).map((k) => (
                <button key={k} className="nut nho" aria-pressed={chonPreset.includes(k)} title={PRESET_XUAT[k].goiY}
                  onClick={() => datChonPreset((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]))}>{PRESET_XUAT[k].ten}</button>
              ))}
            </div>
            {chonPreset.length > 0 && (
              <span className="goi-y rong">
                {chonPreset.length > 1 ? `Xuất ${chonPreset.length} bản liền nhau (mỗi bản một tệp “… [${PRESET_XUAT[chonPreset[0]].nhan}].mp4”…). ` : `${PRESET_XUAT[chonPreset[0]].goiY} `}
                {chonPreset.map((k) => canhBaoDoDai(k, tong)).filter(Boolean).join(' ')}
              </span>
            )}
            <label>Chất lượng</label>
            <div className="phan-doan">
              <button aria-pressed={duAn.xuat.chatLuong === '720p'} onClick={() => thucHien({ loai: 'datXuat', chatLuong: '720p' })}>720p</button>
              <button aria-pressed={duAn.xuat.chatLuong === '1080p'} onClick={() => thucHien({ loai: 'datXuat', chatLuong: '1080p' })}>1080p</button>
            </div>
            <ChonMaHoa />
            <ChonXuatTieng chon={chonTieng} dat={datChonTieng} coVideo={chonPreset.length > 0} />
            <span className="nhan">Kích thước</span><span className="so">{rong}×{cao} · mp4 + AAC</span>
            <span className="nhan">Độ dài</span><span className="so">{dinhDangThoiLuong(tong)}{duAn.chuoi.length > 1 ? ` · ghép ${duAn.chuoi.length} clip` : ''}</span>
            <span className="nhan">Lớp phủ</span><span>{duAn.lop.filter((l) => !l.an).length} lớp{duAn.phuDe.bat ? ' + phụ đề cứng' : ''}</span>
            <label>Phụ đề mềm</label>
            <div className="hang"><CongTac bat={duAn.xuat.kemPhuDeMem} doi={(b) => thucHien({ loai: 'datXuat', kemPhuDeMem: b })} nhan="Kèm phụ đề mềm" /><span className="goi-y">bật/tắt được khi xem</span></div>
            <label>Ảnh bìa</label>
            <div className="hang"><CongTac bat={duAn.anhBia.bat} doi={(b) => thucHien({ loai: 'datAnhBia', bat: b })} nhan="Nhúng ảnh bìa" /><span className="goi-y so">khung {dinhDangThoiLuong(duAn.anhBia.t)}</span></div>
            <span className="goi-y rong">Lưu thành tệp MỚI “… [chỉnh sửa].mp4” cạnh video gốc — video gốc giữ nguyên. Mã hoá trên máy bằng ffmpeg, không gửi đi đâu.</span>
            {loi && <div className="loi-thanh rong">{loi}</div>}
          </div>
        )}

        {(td || veKhung !== null) && (
          <div className="tien-do-xuat">
            {luot && <span className="goi-y">Bản {luot.i + 1}/{luot.n}: {luot.ten}</span>}
            <b>{td ? TEN_GIAI[td.giai] : `Đang vẽ ${veKhung!.ten ?? 'lớp phủ'} ${veKhung!.da}/${veKhung!.tong}…`}</b>
            <div className={`thanh-tien-do${!td && veKhung ? '' : ''}`}><i style={{ width: `${td ? (td.giai === 'xong' ? 100 : pt) : veKhung && veKhung.tong ? (veKhung.da / veKhung.tong) * 5 : 0}%` }} /></div>
            <div className="so">
              <span>{td && td.tong ? `${dinhDangThoiLuong(td.daLam)} / ${dinhDangThoiLuong(td.tong)}` : ''}{td?.maHoa ? ` · ${TEN_MA_HOA[td.maHoa as MaHoaXuat] ?? td.maHoa}` : ''}</span>
              <span>{td?.giai === 'xong' ? `Mất ${dinhDangThoiLuong(daChay)}` : dangChay ? `Đã chạy ${dinhDangThoiLuong(daChay)}${conLai !== null ? ` · còn ~${dinhDangThoiLuong(conLai)}` : ''}` : ''}</span>
            </div>
            {td?.giai === 'xong' && <span className="chon-duoc" style={{ overflowWrap: 'anywhere' }}>{td.tep}</span>}
            {td?.giai === 'xong' && td.ghiNguon && (
              <div className="ghi-nguon">
                <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <b style={{ fontSize: 12 }}>Ghi nguồn (dán vào mô tả YouTube / TikTok)</b>
                  <span style={{ flex: 1 }} />
                  <button className="nut trong nho" onClick={() => { void navigator.clipboard.writeText(td.ghiNguon!); baoToast('Đã chép lời ghi nguồn.'); }}>Chép</button>
                </div>
                <pre className="chon-duoc">{td.ghiNguon}</pre>
                <small className="goi-y">Đã lưu cạnh bản xuất: “… — ghi nguồn.txt”.</small>
              </div>
            )}
            {td?.giai === 'loi' && <div className="loi-thanh">{td.loi}</div>}
            {loi && <div className="loi-thanh">{loi}</div>}
          </div>
        )}

        {hoiLuu && !dangChay && (
          <div className="viec-ai" role="alertdialog" aria-label="Phụ đề chưa lưu" style={{ borderLeft: '3px solid var(--vang)', paddingLeft: 8 }}>
            <span className="goi-y"><b>Còn {soNhap} câu phụ đề đã sửa nhưng chưa lưu.</b> Bản xuất đọc phụ đề đã lưu — xuất bây giờ sẽ dùng câu cũ.</span>
            <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
              <button className="nut chinh nho" disabled={dangLuuPd} onClick={() => void luuRoiXuat()}>{dangLuuPd ? 'Đang lưu…' : 'Lưu rồi xuất'}</button>
              <button className="nut nho" disabled={dangLuuPd} onClick={() => { datHoiLuu(false); void xuat(); }}>Xuất bản đã lưu</button>
              <button className="nut trong nho" disabled={dangLuuPd} onClick={() => datHoiLuu(false)}>Huỷ</button>
            </div>
          </div>
        )}
        {!hoiLuu && !dangChay && !td && soNhap > 0 && <span className="goi-y" style={{ color: 'var(--vang)' }}>● {soNhap} câu phụ đề chưa lưu (Dựng › Phụ đề › Sửa chữ phụ đề).</span>}

        <div className="chan-hop">
          {dangChay && <button className="nut nguy" onClick={() => void huy()}>{Icon.huy(14)} Huỷ xuất</button>}
          {!dangChay && td?.giai === 'xong' && (
            <>
              <button className="nut" onClick={() => td.tep && void window.ctlt.hienTep(mucId, td.tep)}>{Icon.thuMuc(14)} Hiện trong Finder</button>
              {!laTepTieng(td.tep) && <button className="nut" onClick={() => { const ten = td.tep?.split('/').pop(); dong(); moSoat(ten); }}>Soát trước khi giao</button>}
              {!laTepTieng(td.tep) && <button className="nut chinh" onClick={() => void xemBan()}>{Icon.phat(12)} Xem bản xuất</button>}
            </>
          )}
          {!dangChay && td?.giai !== 'xong' && (
            <>
              <button className="nut trong" onClick={dong}>Đóng</button>
              <button className="nut xuat" disabled={!duAn.chuoi.length || hoiLuu || dangLuuPd} onClick={bamXuat}>{Icon.xuat(14)} {td || loi ? 'Xuất lại' : chonTieng && !chonPreset.length ? 'Xuất âm thanh' : chonPreset.length + (chonTieng ? 1 : 0) > 1 ? `Xuất ${chonPreset.length + (chonTieng ? 1 : 0)} bản` : 'Xuất'}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
