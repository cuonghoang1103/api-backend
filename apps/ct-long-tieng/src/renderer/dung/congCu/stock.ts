/**
 * Công cụ Trợ lý nhóm STOCK + HDRI (đợt H2): video stock ⇒ video phủ B-roll, ảnh stock ⇒ lớp ảnh, HDRI ⇒ ánh sáng
 * môi trường của lớp 3D. Ba hàm `them*` dùng chung cho `them_tu_kho` (troLyCongCu.ts — kéo thả từ kho cũng đi đường
 * đó) và công cụ riêng `dat_hdri`. Schema MCP: resources/mcp/cong-cu/stock.json.
 */
import { tongDaiChuoi } from '../../../shared/chuoi';
import type { MucKho } from '../../../shared/kho';
import { chonMucTheoMoTa } from '../../../shared/khoLoi';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

type KetQua = { ketQua?: unknown; loi?: string };
const tron = (x: number) => Math.round(x * 1000) / 1000;
const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Báo trình dựng đọc lại thư viện (mục B-roll vừa nhập) — TrinhDung nghe sự kiện này. */
export const SU_KIEN_THU_VIEN_DOI = 'ctlt-thu-vien-doi';

/**
 * Video stock ⇒ VIDEO PHỦ (B-roll phủ kín khung, tiếng tắt). Tệp được nhập vào thư viện như một mục ẩn (clone, dùng
 * lại theo id kho) ⇒ xem trước / proxy 4K / bản xuất chạy như mọi video phủ khác; `khoId` ⇒ tự ghi nguồn CC BY.
 * Mặc định dài min(5 s, độ dài tệp), không vượt cuối bản dựng; `dai` hoặc `ketThuc` để đổi, `a` = giây bắt đầu trong tệp.
 */
export async function themVideoStock(m: MucKho, o: Record<string, unknown>, n: NguCanhTroLy, gop: string): Promise<KetQua> {
  const r = await window.ctlt.khoVideoVaoThuVien(m.id);
  if (!r.ok || !r.mucId) return { loi: r.loi ?? 'Không nhập được video stock.' };
  window.dispatchEvent(new CustomEvent(SU_KIEN_THU_VIEN_DOI));
  const daiTep = r.thoiLuong ?? m.thoiLuong ?? 0;
  if (daiTep < 0.2) return { loi: 'Video stock quá ngắn.' };
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const batDau = so(o.batDau) ? Math.max(0, o.batDau) : n.t;
  const a = so(o.a) ? Math.max(0, Math.min(daiTep - 0.2, o.a)) : 0;
  let dai = so(o.dai) ? o.dai : so(o.ketThuc) ? o.ketThuc - batDau : Math.min(5, daiTep);
  dai = Math.min(dai, daiTep - a, tong > 0 ? tong - batDau : dai);
  if (!(dai >= 0.1)) return { loi: tong > 0 && batDau >= tong ? `batDau ${tron(batDau)} s đã quá cuối bản dựng (${tron(tong)} s).` : 'Khúc B-roll quá ngắn.' };
  const khung = o.vua === 'khung';
  const kq = n.thucHien({
    loai: 'themVideoPhu', nguon: r.mucId, a: tron(a), b: tron(a + dai), batDau: tron(batDau), vua: khung ? 'khung' : 'phu', ten: m.tenVi, khoId: m.id,
    amLuong: so(o.amLuong) ? o.amLuong : 0, ...(so(o.x) ? { x: o.x } : {}), ...(so(o.y) ? { y: o.y } : {}), ...(so(o.rong) ? { rong: o.rong } : {}),
  }, gop);
  if (kq.loi) return { loi: kq.loi };
  return {
    ketQua: {
      ok: true, idMoi: kq.idMoi, nguon: r.mucId, batDau: tron(batDau), dai: tron(dai), kich: r.rong && r.cao ? `${r.rong}×${r.cao}` : undefined,
      ghiChu: `B-roll "${m.tenVi}" phủ ${tron(batDau)}–${tron(batDau + dai)} s (tiếng tắt). Sửa bằng suaVideoPhu {id: idMoi, a, b, batDau, vua…}.${m.yeuCauGhiNguon ? ' Nguồn CC BY được tự ghi khi xuất / gói đăng bài.' : ''}`,
    },
  };
}

/** Ảnh stock ⇒ LỚP ẢNH (mặc định phủ ngang khung, 4 s tại đầu phát). */
export async function themAnhStock(m: MucKho, o: Record<string, unknown>, n: NguCanhTroLy, gop: string): Promise<KetQua> {
  if (!m.duongDan) return { loi: 'Mục ảnh stock thiếu tệp.' };
  const r = await window.ctlt.khoVaoMuc(n.mucId, m.duongDan);
  if (!r.ok || !r.tep || !r.url) return { loi: r.loi ?? 'Không lấy được ảnh từ kho.' };
  const tiLe = await new Promise<number>((res) => { const img = new Image(); img.onload = () => res(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1); img.onerror = () => res(1); img.src = r.url!; });
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const batDau = so(o.batDau) ? Math.max(0, o.batDau) : n.t;
  const ketThuc = so(o.ketThuc) ? o.ketThuc : Math.min(tong || batDau + 4, batDau + (so(o.dai) ? o.dai : 4));
  const kq = n.thucHien({
    loai: 'themAnh', tep: r.tep, tiLe, khoId: m.id, batDau, ketThuc,
    kieu: { x: so(o.x) ? o.x : 0.5, y: so(o.y) ? o.y : 0.5, rong: so(o.rong) ? o.rong : 1, ten: m.tenVi },
  }, gop);
  return kq.loi ? { loi: kq.loi } : { ketQua: { ok: true, idMoi: kq.idMoi, ghiChu: `Lớp ảnh stock "${m.tenVi}" — sửa bằng suaLop/datKhoa theo idMoi (thiSai = parallax 2.5D qua tao_do_sau).${m.yeuCauGhiNguon ? ' Nguồn được tự ghi khi xuất.' : ''}` } };
}

/** Lớp nhận HDRI: `lop` (id) hoặc mọi lớp đang là 3D (chữ 3D, logo 3D, mô hình .glb). */
const lop3d = (n: NguCanhTroLy, id: unknown) => n.duAn.lop.filter((l) => (l.loai === 'chu' || l.loai === 'anh') && !!l.baChieu && (typeof id !== 'string' || l.id === id));

/** HDRI ⇒ ánh sáng môi trường của lớp 3D (`suaLop {baChieu: {hdri, hdriSang, hdriXoay}}`, một bước ⌘Z). */
export function datHdriChoLop(m: MucKho | null, o: Record<string, unknown>, n: NguCanhTroLy, gop: string): KetQua {
  const ds = lop3d(n, o.lop);
  if (!ds.length) return { loi: typeof o.lop === 'string' ? `Lớp "${o.lop}" không phải lớp 3D (chữ 3D / logo 3D / mô hình .glb).` : 'Dự án chưa có lớp 3D — thêm chữ 3D (themChu3d) hoặc mô hình (them_tu_kho loai mo-hinh-3d) trước.' };
  const bc: Record<string, unknown> = m ? { hdri: m.duongDan } : { hdri: null };
  if (so(o.sang)) bc.hdriSang = o.sang;
  if (so(o.xoay)) bc.hdriXoay = o.xoay;
  for (const l of ds) {
    const r = n.thucHien({ loai: 'suaLop', id: l.id, thayDoi: { baChieu: bc } }, gop);
    if (r.loi) return { loi: r.loi };
  }
  return { ketQua: m ? `Đã đặt HDRI "${m.tenVi}" cho ${ds.length} lớp 3D (${ds.map((l) => l.id).join(', ')}). Xem bằng xem_khung.` : `Đã về môi trường mặc định cho ${ds.length} lớp 3D.` };
}

/** HDRI của kho gắn thẻ tiếng Anh (Poly Haven) ⇒ dịch vài từ Việt hay gặp trước khi chấm điểm khớp. */
const TU_HDRI: Array<[RegExp, string]> = [
  [/hoang hon|binh minh|chieu ta|mat troi lan/g, 'sunrise-sunset'], [/\bdem\b|ban dem|toi\b/g, 'night'], [/sao troi|ngan ha/g, 'stars'],
  [/thanh pho|do thi|pho\b/g, 'city'], [/trong nha/g, 'indoor'], [/ngoai troi/g, 'outdoor'], [/nha kho|xuong/g, 'warehouse'],
  [/phong chup|phong studio/g, 'studio'], [/khach san/g, 'hotel'], [/phong\b/g, 'room'], [/thien nhien|doi nui|nui\b|dong co/g, 'nature'],
  [/ban ngay|buoi sang|buoi chieu/g, 'morning-afternoon'], [/may\b|u am/g, 'overcast'],
];
const boDauHdri = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
export const dichTimHdri = (tim: string): string => TU_HDRI.reduce((s, [re, en]) => s.replace(re, ` ${en} `), boDauHdri(tim));

export const CONG_CU_STOCK: Record<string, XuLyCongCu> = {
  /** Đặt / bỏ HDRI cho lớp 3D: id (mục kho loại hdri) hoặc tim (mô tả: "studio", "hoàng hôn", "đêm thành phố"…). */
  async dat_hdri(o, n) {
    const gop = layLuotGop() ?? `ai-${Date.now()}`;
    if (o.tat === true) return datHdriChoLop(null, o, n, gop);
    const m = n.kho.find((x) => x.id === o.id && x.loai === 'hdri')
      ?? (typeof o.tim === 'string' && o.tim.trim() ? chonMucTheoMoTa(n.kho, dichTimHdri(o.tim), ['hdri']) ?? chonMucTheoMoTa(n.kho, o.tim, ['hdri']) : null)
      ?? (typeof o.id !== 'string' && typeof o.tim !== 'string' ? n.kho.find((x) => x.loai === 'hdri' && x.coTep !== false) ?? null : null);
    if (!m || !m.duongDan) return { loi: 'Không có HDRI khớp — xem doc_kho {loai: "hdri"} (20 ảnh 360°: studio, hoàng hôn, đêm, trong nhà, ngoài trời…).' };
    if (m.coTep === false) {
      if (!m.taiVe) return { loi: `"${m.tenVi}" không có trên máy này.` };
      const r = await window.ctlt.khoTai(m.id);
      if (!r.ok) return { loi: r.loi ?? 'Không tải được HDRI.' };
    }
    return datHdriChoLop(m, o, n, gop);
  },
};
