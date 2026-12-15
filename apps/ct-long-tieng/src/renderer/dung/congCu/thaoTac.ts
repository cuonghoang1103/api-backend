/**
 * L4 (16/12/2026) — công cụ Trợ lý `thao_tac`: những thao tác người dùng làm được trên giao diện dựng mà KHÔNG phải lệnh
 * của dự án (lớp lệnh = thuc_hien_lenh), gộp vào MỘT công cụ theo `hanhDong` để không phình mục lục công cụ:
 *  - tua              đưa đầu phát tới giây dựng t (nút ◀ ▶ / phím ← → / Home / End) — không đổi dự án.
 *  - tach_giong_nhac  tách giọng / nhạc nền bằng Demucs trên máy (nút "Tách giọng / nhạc" ở bảng Thuộc tính clip).
 *  - nhap_anh         chép ảnh / logo (PNG JPG WebP SVG), Lottie .json, mô hình .glb từ ĐƯỜNG DẪN vào tài nguyên dự án
 *                     rồi chèn lớp qua lớp lệnh (themAnh / themLottie / themMoHinh3d ⇒ một bước ⌘Z) — thay hộp "Chọn logo".
 *  - luu_cong_thuc    lưu "Công thức của tôi" (nút Lưu ở khung chat) — không ghi đè tên đã có.
 *  - ma_hoa           bộ mã hoá hình cho các lần xuất sau trên máy này (hộp Xuất › Mã hoá).
 *  - hien_tep         mở Finder tại tệp xuất của dự án (nút "Hiện trong Finder").
 *  - phien_ban        L4b: CHỈ ĐỌC — liệt kê phiên bản theo lượt AI / so sánh một bản {id} (khác biệt, vùng sửa, giây để
 *                     xem_khung, so với hiện tại). Quay về phiên bản thay cả dự án ⇒ CHỈ người dùng bấm (có xác nhận).
 * Schema MCP: resources/mcp/cong-cu/thao-tac.json. Bảng đối chiếu thao tác ↔ công cụ: docs/mcp-doi-chieu.md.
 */
import { tongDaiChuoi } from '../../../shared/chuoi';
import { boDauThuong, chuanHoaMotCongThuc, idMoi, TOI_DA_CUA_TOI } from '../../../shared/congThuc';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import type { LuaChonMaHoa } from '../../../shared/lenhXuat';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import { dongTomTat, loaiPhienBan, motDong, tomTatKhacBiet } from '../../../shared/phienBan';
import { giaySoSanh } from '../phienBanDung';
import { vungThayDoi } from '../troLyBuoc';
import type { XuLyCongCu } from './index';

type KetQua = { ketQua?: unknown; loi?: string };
const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number): number => Math.round(x * 1000) / 1000;

export const HANH_DONG_THAO_TAC = ['tua', 'tach_giong_nhac', 'nhap_anh', 'luu_cong_thuc', 'ma_hoa', 'hien_tep', 'phien_ban'] as const;
export type HanhDongThaoTac = typeof HANH_DONG_THAO_TAC[number];

/** Cùng khoá với `ChonMaHoa.tsx` (hộp Xuất đọc khi xuất) — `thaoTac.test.ts` đối chiếu để hai bên không lệch. */
export const KHOA_MA_HOA = 'td-xuat-ma-hoa';
const MA_HOA: Record<LuaChonMaHoa, string> = { 'tu-dong': 'Tự động (H.264 chip mã hoá)', 'phan-mem': 'x264 (phần mềm)', hevc: 'HEVC (H.265)' };

/** Cửa của trình dựng (TrinhDung đặt khi mở): tua đầu phát, độ dài. */
const cuaDung = () => (globalThis as unknown as { window?: { __ctltDung?: { tua?: (t: number) => void; tong?: () => number } } }).window?.__ctltDung;

const gopCua = (ten: string): string => layLuotGop() ?? `${TIEN_TO_LUOT}thao-tac-${ten}-${Date.now()}`;

function tua(o: Record<string, unknown>, n: NguCanhTroLy): KetQua {
  if (!so(o.t)) return { loi: 'tua cần t = giây dựng (số hoặc "1:05").' };
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const t = Math.max(0, Math.min(tong, o.t));
  const c = cuaDung();
  if (!c?.tua) return { loi: 'Trình dựng chưa mở.' };
  c.tua(t);
  return { ketQua: { ok: true, dauPhat: tron(t), ...(o.t > tong ? { ghiChu: `Bản dựng chỉ dài ${tron(tong)} s — đã đưa về cuối.` } : {}) } };
}

async function tachGiongNhac(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  const nguon = typeof o.nguon === 'string' ? o.nguon : '';
  const clip = n.duAn.chuoi.filter((c) => c.nguon === nguon).map((c) => c.id);
  if (nguon && !clip.length) return { loi: `Nguồn "${nguon}" không có clip nào trên rãnh chính — bỏ trống = video chính.` };
  const muc = nguon || n.mucId;
  const ban = n.duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const sau = `Đặt tiếng từng clip bằng thuc_hien_lenh {loai: "suaClip", id, amNguon: "giong" | "nhac" | "goc"} (clip: ${clip.join(', ') || '—'}).`;
  const tl = await window.ctlt.tuLieu(muc, ban).catch(() => null);
  if (tl?.tach) return { ketQua: { daCo: true, huongDan: `Đã tách xong. ${sau}` } };
  const cc = await window.ctlt.congCu().catch(() => null);
  const v = tl?.khoa ? cc?.viec.find((x) => x.loai === 'tach' && x.khoa === tl.khoa) : undefined;
  if (v && (v.giai === 'cho' || v.giai === 'chay')) return { ketQua: { dang: true, phanTram: v.phanTram, ...(v.chiTiet ? { chiTiet: v.chiTiet } : {}), huongDan: 'Đang tách nền — gọi lại hanhDong "tach_giong_nhac" sau ít phút để xem tiến độ.' } };
  const r = await window.ctlt.tachNhac(muc, ban);
  if (!r.ok) {
    const thieu = (r as { thieuMoHinh?: string[] }).thieuMoHinh;
    return { loi: `${r.loi ?? 'Không tách được.'}${thieu?.length ? ` Mở hộp hỏi tải bằng trang_thai_mo_hinh {hoiTai: ${JSON.stringify(thieu)}} rồi nhờ người dùng bấm Tải.` : ''}` };
  }
  return { ketQua: { batDau: true, huongDan: `Đã bắt đầu tách (chạy nền, cỡ 1/3 độ dài video). Gọi lại hanhDong "tach_giong_nhac" để xem tiến độ; xong thì ${sau}` } };
}

/** Tỉ lệ rộng/cao của ảnh (data URL). Ngoài trình duyệt (test) hoặc ảnh hỏng ⇒ 1. */
export function doTiLeAnh(url: string): Promise<number> {
  const Anh = (globalThis as unknown as { Image?: new () => HTMLImageElement }).Image;
  if (!Anh) return Promise.resolve(1);
  return new Promise((res) => {
    const img = new Anh();
    img.onload = () => res(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1);
    img.onerror = () => res(1);
    img.src = url;
  });
}

async function nhapAnh(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  const p = typeof o.duongDan === 'string' ? o.duongDan.trim() : '';
  if (!p) return { loi: 'nhap_anh cần duongDan = đường dẫn TUYỆT ĐỐI người dùng đưa (vd "/Users/ten/Desktop/logo.png" hoặc "~/Desktop/logo.png").' };
  const r = await window.ctlt.anhTuDuongDan(n.mucId, p);
  if (!r.ok || !r.tep || !r.url) return { loi: r.loi ?? 'Không chép được tệp.' };
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const suot = o.suotVideo === true;
  const batDau = suot ? 0 : so(o.batDau) ? Math.max(0, o.batDau) : n.t;
  const ketThuc = suot ? Math.max(tong, 0.1) : so(o.ketThuc) && o.ketThuc > batDau ? o.ketThuc : batDau + (so(o.dai) && o.dai > 0 ? o.dai : 4);
  const vt: Record<string, number> = {};
  for (const k of ['x', 'y', 'rong', 'doMo'] as const) if (so(o[k])) vt[k] = o[k] as number;
  const ten = typeof o.ten === 'string' && o.ten.trim() ? o.ten.trim().slice(0, 40) : p.split(/[\\/]/).pop()!.replace(/\.[^.]+$/, '').slice(0, 40);
  const gop = gopCua('nhap-anh');
  const duoi = r.tep.split('.').pop()!.toLowerCase();
  let kq;
  if (duoi === 'json' || duoi === 'glb') {
    const { napLopDong, thongTinLopDong } = await import('../lopDong');
    if (!(await napLopDong(r.tep, r.url))) return { loi: duoi === 'json' ? 'Không đọc được hoạt hình Lottie này.' : 'Không đọc được mô hình .glb này.' };
    const tt = thongTinLopDong(r.tep);
    const kieu = { x: 0.5, y: 0.5, rong: 0.3, ...vt, ten };
    kq = duoi === 'json'
      ? n.thucHien({ loai: 'themLottie', tep: r.tep, tiLe: tt ? tt.w / tt.h : 1, dai: tt?.dai ?? 0, batDau, ketThuc, kieu, lottie: { lap: o.lap !== false } }, gop)
      : n.thucHien({ loai: 'themMoHinh3d', tep: r.tep, batDau, ketThuc, kieu, moHinh: { coHoatHinh: !!tt?.coHoatHinh } }, gop);
  } else {
    const tiLe = await doTiLeAnh(r.url);
    kq = n.thucHien({ loai: 'themAnh', tep: r.tep, tiLe, batDau, ketThuc, kieu: { ...vt, ten } }, gop);
  }
  if (kq.loi) return { loi: kq.loi };
  return { ketQua: { ok: true, idMoi: kq.idMoi, batDau: tron(batDau), ketThuc: tron(ketThuc), ghiChu: 'Đã chép tệp vào thư mục dự án (bản gốc không đổi) và chèn lớp — dời / đổi cỡ bằng suaLop {id, x, y, rong}; ⌘Z gỡ lớp.' } };
}

async function luuCongThuc(o: Record<string, unknown>): Promise<KetQua> {
  const c = chuanHoaMotCongThuc({ ten: o.ten, prompt: o.prompt, cheDo: o.cheDo, id: idMoi() });
  if (!c) return { loi: 'luu_cong_thuc cần ten (≤ 40 ký tự) và prompt (câu nhờ, ≤ 4000 ký tự).' };
  const { ds } = await window.ctlt.congThucDoc();
  if (ds.some((x) => boDauThuong(x.ten) === boDauThuong(c.ten))) {
    return { loi: `Đã có công thức "${c.ten}" — chọn tên khác; muốn sửa / xoá công thức cũ thì người dùng làm trong khung chat của app (KHÔNG ghi đè thay họ).` };
  }
  if (ds.length >= TOI_DA_CUA_TOI) return { loi: `Đã đủ ${TOI_DA_CUA_TOI} công thức của tôi — nhờ người dùng xoá bớt trong app.` };
  const r = await window.ctlt.congThucGhi([...ds, c]);
  if (!r.ok) return { loi: r.loi ?? 'Không lưu được.' };
  return { ketQua: { ok: true, id: c.id, ten: c.ten, ghiChu: 'Đã lưu vào "Công thức của tôi" — chạy lại bằng chay_cong_thuc {ten}. Khung chat của app hiện chip mới sau khi mở lại.' } };
}

function maHoa(o: Record<string, unknown>): KetQua {
  const ma = o.ma;
  if (ma !== 'tu-dong' && ma !== 'phan-mem' && ma !== 'hevc') return { loi: 'ma_hoa cần ma = tu-dong | phan-mem | hevc.' };
  globalThis.localStorage?.setItem(KHOA_MA_HOA, ma);
  return { ketQua: { ok: true, maHoa: MA_HOA[ma], ghiChu: 'Áp cho các lần xuất sau trên máy này (không lưu trong dự án). Máy không hỗ trợ thì app tự lùi bộ kế.' } };
}

async function hienTep(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  const ten = typeof o.ten === 'string' ? o.ten.split(/[\\/]/).pop()!.trim() : '';
  if (!ten) return { loi: 'hien_tep cần ten = tên tệp xuất (lấy từ trang_thai_xuat).' };
  await window.ctlt.hienTep(n.mucId, ten);
  return { ketQua: { ok: true, ghiChu: `Đã mở Finder tại "${ten}" (nếu tệp có trong thư mục dự án).` } };
}

const QUAY_VE_CHI_NGUOI = 'Quay về một phiên bản thay CẢ dự án ⇒ chỉ người dùng bấm "Quay về phiên bản này" (nút đồng hồ ở tiêu đề khung Trợ lý, hoặc So sánh trên thẻ kết quả lượt; có hỏi xác nhận, ⌘Z được). Bạn chỉ đề xuất bản nào (giờ + câu yêu cầu); gỡ lượt vừa rồi thì nhắc ⌘Z.';
const XOA_CHI_NGUOI = 'Xoá phiên bản (một bản hoặc tất cả) CHỈ người dùng bấm trong danh sách Phiên bản (nút đồng hồ ở tiêu đề khung Trợ lý; có hỏi xác nhận, không hoàn tác được). Bạn không xoá được phiên bản — nếu người dùng muốn dọn, chỉ cho họ nút đó.';

/** L4b: liệt kê phiên bản theo lượt AI, hoặc so sánh một bản {id} — chỉ đọc. */
async function phienBan(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  // Chỉ đọc: mọi tham số kiểu xoá đều bị từ chối TRƯỚC khi chạm máy (công cụ này không có đường gọi kênh xoá phiên bản của máy).
  if (['xoa', 'xoaTatCa', 'tatCa', 'xoaHet'].some((k) => o[k] !== undefined)) return { loi: XOA_CHI_NGUOI };
  const id = typeof o.id === 'string' ? o.id.trim() : '';
  if (!id) {
    const r = await window.ctlt.phienBanDs(n.mucId);
    return { ketQua: {
      tong: r.ds.length, tran: r.tran.so,
      ds: r.ds.map((m) => ({ id: m.id, luc: new Date(m.luc).toISOString(), loai: loaiPhienBan(m.nguon), cau: m.cau.slice(0, 160), nguon: m.nguon, soLenh: m.soLenh, tomTat: motDong(m) })),
      ghiChu: r.ds.length ? `So sánh một bản: thao_tac {hanhDong: "phien_ban", id}. ${QUAY_VE_CHI_NGUOI}` : 'Chưa có phiên bản — mỗi lượt trợ lý / công thức có sửa dự án lưu một bản (trước + sau lượt); sửa tay lưu khi người dùng bấm Lưu phiên bản (⌥⌘S) hoặc tự lưu điểm mốc (≥ 5 lệnh tay rồi nghỉ 60 s, hoặc khi đóng dự án); Claude Code ngoài app (MCP) có sửa ⇒ mỗi chuỗi lời gọi liền nhau (nghỉ ≤ 90 s) là MỘT bản loại "Claude Code".',
    } };
  }
  const pb = await window.ctlt.phienBanDoc(n.mucId, id);
  if (!pb) return { loi: `Không có phiên bản "${id}" — lấy id từ thao_tac {hanhDong: "phien_ban"}.` };
  const v = vungThayDoi(pb.truoc, pb.sau);
  const { t } = giaySoSanh(pb.truoc, pb.sau);
  const soHienTai = dongTomTat(tomTatKhacBiet(pb.sau, n.duAn));
  return { ketQua: {
    id: pb.id, luc: new Date(pb.luc).toISOString(), loai: loaiPhienBan(pb.nguon), cau: pb.cau, nguon: pb.nguon, soLenh: pb.soLenh, soBuoc: pb.soBuoc,
    khacBiet: dongTomTat(pb.tomTat), chiTiet: pb.tomTat.chiTiet,
    vungSua: v ? { a: tron(v.a), b: tron(v.b), toanBai: v.toanBai } : null,
    giayXem: tron(t),
    soVoiHienTai: soHienTai[0] === 'Không khác biệt đáng kể' ? 'Bản dựng hiện tại giống bản SAU lượt này.' : soHienTai,
    huongDan: `Xem hình: xem_khung tại giây ${tron(t)} (bản hiện tại). ${QUAY_VE_CHI_NGUOI}`,
  } };
}

const thaoTac: XuLyCongCu = async (o, n) => {
  const hd = o.hanhDong;
  switch (hd as HanhDongThaoTac) {
    case 'tua': return tua(o, n);
    case 'tach_giong_nhac': return tachGiongNhac(o, n);
    case 'nhap_anh': return nhapAnh(o, n);
    case 'luu_cong_thuc': return luuCongThuc(o);
    case 'ma_hoa': return maHoa(o);
    case 'hien_tep': return hienTep(o, n);
    case 'phien_ban': return phienBan(o, n);
    default:
      if (typeof hd === 'string' && /xoa|xo[aá]|delete|remove/i.test(hd) && /phien|ban|version/i.test(hd)) return { loi: XOA_CHI_NGUOI }; return { loi: `hanhDong = ${HANH_DONG_THAO_TAC.join(' | ')}. Thao tác sửa dự án (chữ, cắt, màu, âm…) đi qua thuc_hien_lenh.` };
  }
};

export const CONG_CU_THAO_TAC: Record<string, XuLyCongCu> = { thao_tac: thaoTac };
