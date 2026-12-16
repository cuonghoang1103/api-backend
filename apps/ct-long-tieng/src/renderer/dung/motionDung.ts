/**
 * Phần renderer của K4 (mẫu motion creator, caption Hormozi/MrBeast, kinetic từ lời) — DÙNG CHUNG cho công cụ Trợ lý
 * (`congCu/motion.ts`) và bảng mẫu (`BangMauMotion.tsx`): đọc brand kit + khung xuất thật + mốc từng từ qua cầu
 * `window.ctlt`, rồi phát chuỗi lệnh thuần (`themMotion`, `lenhCaption`, `lenhChuDongTuLoi`) qua `thucHien` với MỘT
 * khoá gộp ⇒ mỗi thao tác là một bước ⌘Z.
 */
import { kichThuocXuat, type DuAn } from '../../shared/duAn';
import type { KetQuaLenh, Lenh } from '../../shared/lenh';
import { tuTrenTimeline, type Tu } from '../../shared/phuDeDong';
import { BRAND_MOTION_MAC_DINH, timMauThuVien, THU_VIEN_MOTION, type BrandMotion, type MauThuVien } from '../../shared/thuVienMotion';
import { lenhCaption, lenhChuDongTuLoi, type KieuCaption, type KieuKinetic } from '../../shared/chuDongLoi';
import { docMocTuCacNguon } from './mocTuNguon';

type ThucHien = (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;

/** Brand kit của kênh (tệp brand.json do main giữ) ⇒ phần mẫu motion cần; lỗi ⇒ brand mặc định. */
export async function brandMotion(): Promise<BrandMotion> {
  try {
    const { brand } = await window.ctlt.brandDoc();
    return { ten: brand.logo?.chu || brand.ten, font: brand.font, mau: brand.mau };
  } catch { return BRAND_MOTION_MAC_DINH; }
}

/** Tỉ lệ rộng/cao của bản xuất THẬT (khung 9:16 / 1:1 / 16:9, hoặc "Tỉ lệ gốc" theo nguồn). */
export async function tiLeXuat(mucId: string, d: DuAn): Promise<number> {
  if (d.xuat.khung === '9:16') return 9 / 16;
  if (d.xuat.khung === '1:1') return 1;
  if (d.xuat.khung === '16:9') return 16 / 9;
  try {
    const md = await window.ctlt.docDuAn(mucId);
    const k = kichThuocXuat(d.xuat.chatLuong, d.xuat.khung, md.rong ?? 1920, md.cao ?? 1080);
    return k.rong / k.cao;
  } catch { return 16 / 9; }
}

/** Tỉ lệ rộng/cao của VIDEO NGUỒN (neo dàn lại cần để đổi khung "Tỉ lệ gốc" + đổi điểm chỉ của callout). */
export async function tiLeNguon(mucId: string): Promise<number | undefined> {
  try {
    const md = await window.ctlt.docDuAn(mucId);
    return md.rong && md.cao ? md.rong / md.cao : undefined;
  } catch { return undefined; }
}

/** Mốc từng từ của mọi nguồn trong bản dựng ⇒ từ trên timeline (giây dựng). */
export async function tuCuaDuAn(mucId: string, d: DuAn): Promise<{ tu: Tu[]; thieu: string[]; uoc: string[] }> {
  // LOI043: nguồn chỉ có phụ đề theo câu ⇒ mốc ước lượng (uoc) — caption / chữ động vẫn dựng được.
  const { tu: bang, thieu, uoc } = await docMocTuCacNguon(mucId, d.chuoi.map((c) => c.nguon));
  return { tu: tuTrenTimeline(d.chuoi, (x) => bang.get(x)), thieu, uoc };
}

const bo = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
/** Tìm mẫu theo mã hoặc tên hiển thị (không phân biệt dấu/hoa), lọc theo nhóm nếu có. */
export function timMau(ten: unknown, nhom?: unknown): MauThuVien | undefined {
  if (typeof ten !== 'string' || !ten.trim()) return undefined;
  const ds = typeof nhom === 'string' && nhom ? THU_VIEN_MOTION.filter((m) => m.nhom === nhom) : THU_VIEN_MOTION;
  return timMauThuVien(ten.trim()) ?? ds.find((m) => bo(m.ten) === bo(ten)) ?? ds.find((m) => bo(m.ten).includes(bo(ten)) || bo(m.moTa).includes(bo(ten)));
}

export interface ThamSoChen {
  batDau: number;
  ketThuc?: number;
  chu?: string[];
  diem?: [number, number];
  tu?: number;
  den?: number;
}

/** Chèn một mẫu thư viện (một bước ⌘Z). Trả id các lớp mới. */
export async function chenMauMotion(mucId: string, d: DuAn, thucHien: ThucHien, ma: string, ts: ThamSoChen, khoa: string): Promise<{ ids: string[]; loi?: string }> {
  const [brand, tiLe, rGoc] = await Promise.all([brandMotion(), tiLeXuat(mucId, d), tiLeNguon(mucId)]);
  const truoc = new Set(d.lop.map((l) => l.id));
  const r = thucHien({ loai: 'themMotion', mau: ma, ...ts, brand, tiLe, ...(rGoc ? { rGoc } : {}) } as Lenh, khoa);
  if (r.loi) return { ids: [], loi: r.loi };
  return { ids: r.duAn.lop.filter((l) => !truoc.has(l.id)).map((l) => l.id) };
}

/** Caption Hormozi / MrBeast cho cả bản dựng (hoặc đoạn [tu, den)) — thay cụm phụ đề động cũ, tắt phụ đề đốt. */
export async function dungCaption(mucId: string, d: DuAn, thucHien: ThucHien, kieu: KieuCaption, o: { tuKhoa?: string[]; emoji?: boolean | Record<string, string>; y?: number; co?: number; tu?: number; den?: number; mauNhan?: string }, khoa: string): Promise<{ soCum: number; soTu: number; tuKhoa: string[]; thieu: string[]; uoc: string[]; loi?: string }> {
  const [{ tu, thieu, uoc }, R, rGoc] = await Promise.all([tuCuaDuAn(mucId, d), tiLeXuat(mucId, d), tiLeNguon(mucId)]);
  const ds = tu.filter((x) => (typeof o.tu !== 'number' || x.a >= o.tu - 0.05) && (typeof o.den !== 'number' || x.a < o.den));
  if (!ds.length) return { soCum: 0, soTu: 0, tuKhoa: [], thieu, uoc, loi: `Chưa có lời (cả mốc từng từ lẫn phụ đề) — gọi tao_phu_de cho: ${thieu.join(', ') || '(video chính)'} rồi đợi xong.` };
  for (const l of d.lop) if (l.ten.startsWith('Phụ đề động')) thucHien({ loai: 'xoaLop', id: l.id }, khoa);
  const lenh = lenhCaption(ds, kieu, { R, rGoc, tuKhoa: o.tuKhoa, emoji: o.emoji, y: o.y, co: o.co, mauNhan: o.mauNhan });
  const daNhan: string[] = [];
  for (const l of lenh) {
    const r = thucHien(l, khoa);
    if (r.loi) return { soCum: 0, soTu: ds.length, tuKhoa: daNhan, thieu, uoc, loi: r.loi };
    // themChu đặt tên lớp theo chữ ⇒ đổi về `Phụ đề động N` (để lần dựng sau thay đúng cụm cũ).
    if (r.idMoi) thucHien({ loai: 'suaLop', id: r.idMoi, thayDoi: { ten: (l as Lenh & { kieu: { ten: string } }).kieu.ten } } as Lenh, khoa);
    const k = l as Lenh & { noiDung: string; kieu: { chuDong: { nhan: number[] } } };
    const w = k.noiDung.split(/\s+/);
    for (const i of k.kieu.chuDong.nhan) if (w[i]) daNhan.push(w[i].replace(/[^\p{L}\p{N}]+$/u, ""));
  }
  if (d.phuDe.bat) thucHien({ loai: 'datPhuDe', thayDoi: { bat: false } } as Lenh, khoa);
  // Caption giữ chỗ (ưu tiên cao) ⇒ mẫu đang hiện cùng lúc (tiến độ, bảng tên…) tự dời tránh.
  thucHien({ loai: 'datKhung', danLai: true }, khoa);
  return { soCum: lenh.length, soTu: ds.length, tuKhoa: daNhan, thieu, uoc };
}

/** Kinetic typography cho đoạn lời [tu, den) giây dựng. */
export async function dungKinetic(mucId: string, d: DuAn, thucHien: ThucHien, tuGiay: number, denGiay: number, kieu: KieuKinetic, o: { tuKhoa?: string[] }, khoa: string): Promise<{ ids: string[]; chu: string; loi?: string }> {
  const [{ tu, thieu }, R, brand, rGoc] = await Promise.all([tuCuaDuAn(mucId, d), tiLeXuat(mucId, d), brandMotion(), tiLeNguon(mucId)]);
  if (!tu.length) return { ids: [], chu: '', loi: `Chưa có lời (cả mốc từng từ lẫn phụ đề) — gọi tao_phu_de cho: ${thieu.join(', ') || '(video chính)'} rồi đợi xong.` };
  const lenh = lenhChuDongTuLoi(tu, tuGiay, denGiay, kieu, { R, rGoc, brand, tuKhoa: o.tuKhoa });
  if (!lenh.length) return { ids: [], chu: '', loi: `Không có từ nào nói trong ${tuGiay.toFixed(1)}–${denGiay.toFixed(1)} s.` };
  const ids: string[] = [];
  for (const l of lenh) {
    const r = thucHien(l, khoa);
    if (r.loi) return { ids, chu: '', loi: r.loi };
    if (r.idMoi) { ids.push(r.idMoi); thucHien({ loai: 'suaLop', id: r.idMoi, thayDoi: { ten: (l as Lenh & { kieu: { ten: string } }).kieu.ten } } as Lenh, khoa); }
  }
  thucHien({ loai: 'datKhung', danLai: true }, khoa);
  return { ids, chu: lenh.map((l) => (l as Lenh & { noiDung: string }).noiDung).join(' / ') };
}
