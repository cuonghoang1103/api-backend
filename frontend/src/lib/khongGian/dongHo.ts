/**
 * Đồng hồ học (22/12/2026) — phần THUẦN. Mọi phép tính dựa vào MỐC GIỜ (Date.now()), không đếm từng giây: tab ẩn, máy ngủ
 * hay đổi trang thì lúc quay lại vẫn đúng.
 *   Tập trung (nghỉ 5 phút, sau mỗi 4 phiên nghỉ 15) · Đếm ngược · Bấm giờ · Đồng hồ · Thở 4-7-8
 */
export type KieuDongHo = 'tap' | 'dem' | 'bam' | 'dh' | 'tho';
export const KIEU_DONG_HO: KieuDongHo[] = ['tap', 'dem', 'bam', 'dh', 'tho'];

export interface DongHo {
  kieu: KieuDongHo;
  /** Số phút của phiên tập trung / đếm ngược. */
  phut: number;
  nghi: boolean;
  /** Mốc hết giờ (ms) khi đang chạy; null khi dừng. */
  han: number | null;
  /** Còn lại (ms) khi đang dừng. */
  con: number;
  /** Lúc bắt đầu phiên này (ms) — cũng là mã phiên, nên hai tab cùng báo hết giờ chỉ tính một. */
  batDau: number | null;
  /** Bấm giờ: mốc bắt đầu lượt đang chạy, và phần đã cộng từ các lượt trước. */
  bamTu: number | null;
  bamCong: number;
  /** Số phiên tập trung xong liền nhau (để biết lúc nghỉ dài). */
  lien: number;
}
const P = 60_000;
export const PHUT_MIN = 5, PHUT_MAX = 180;

export const dongHoMoi = (phut = 25): DongHo => ({ kieu: 'tap', phut, nghi: false, han: null, con: phut * P, batDau: null, bamTu: null, bamCong: 0, lien: 0 });
export const dangChay = (d: DongHo) => (d.kieu === 'bam' ? d.bamTu !== null : d.han !== null);
export const conLai = (d: DongHo, luc: number) => (d.han === null ? d.con : Math.max(0, d.han - luc));
export const daBam = (d: DongHo, luc: number) => d.bamCong + (d.bamTu === null ? 0 : Math.max(0, luc - d.bamTu));

export function chay(d: DongHo, luc: number): DongHo {
  if (dangChay(d) || d.kieu === 'dh' || d.kieu === 'tho') return d;
  if (d.kieu === 'bam') return { ...d, bamTu: luc };
  const con = d.con > 0 ? d.con : d.phut * P;
  return { ...d, con, han: luc + con, batDau: d.batDau ?? luc };
}
export function dung(d: DongHo, luc: number): DongHo {
  if (!dangChay(d)) return d;
  return d.kieu === 'bam' ? { ...d, bamCong: daBam(d, luc), bamTu: null } : { ...d, con: conLai(d, luc), han: null };
}
export const datLai = (d: DongHo): DongHo => ({ ...d, nghi: false, han: null, con: d.phut * P, batDau: null, bamTu: null, bamCong: 0 });
export function doiKieu(d: DongHo, kieu: KieuDongHo): DongHo {
  if (kieu === d.kieu) return d;
  const phut = kieu === 'tap' ? 25 : kieu === 'dem' ? 15 : d.phut;
  return { ...dongHoMoi(phut), kieu, lien: d.lien };
}
/** Thêm bớt phút. Đang chạy thì dời mốc hết giờ, còn ít nhất 1 phút. */
export function chinh(d: DongHo, them: number, luc: number): DongHo {
  const phut = Math.max(PHUT_MIN, Math.min(PHUT_MAX, d.phut + them));
  if (d.han !== null) return phut === d.phut ? d : { ...d, phut, han: Math.max(luc + P, d.han + (phut - d.phut) * P) };
  // Đang tạm dừng giữa chừng: cộng vào phần còn lại, không kéo về đầu.
  if (d.batDau !== null) return phut === d.phut ? d : { ...d, phut, con: Math.max(P, d.con + (phut - d.phut) * P) };
  return { ...d, phut, con: phut * P };
}
export interface HetGio { sau: DongHo; viec: 'tap' | 'nghi' | 'dem'; phien: { batDau: number; phut: number } | null; nghiPhut: number }
/** Tới giờ chưa? Tới rồi thì trả trạng thái kế tiếp (đứng yên, chờ người học bấm) và phiên để ghi. */
export function xetHetGio(d: DongHo, luc: number): HetGio | null {
  if (d.han === null || luc < d.han) return null;
  if (d.kieu === 'dem') return { sau: { ...d, han: null, con: d.phut * P, batDau: null }, viec: 'dem', phien: null, nghiPhut: 0 };
  if (d.nghi) return { sau: { ...d, nghi: false, han: null, con: d.phut * P, batDau: null }, viec: 'nghi', phien: null, nghiPhut: 0 };
  const lien = d.lien + 1, nghiPhut = lien % 4 === 0 ? 15 : 5;
  return { sau: { ...d, nghi: true, han: null, con: nghiPhut * P, batDau: null, lien }, viec: 'tap', phien: d.batDau === null ? null : { batDau: d.batDau, phut: d.phut }, nghiPhut };
}

const h2 = (n: number) => String(n).padStart(2, '0');
/** ms ⇒ "24:59" / "1:02:03". Đếm ngược làm tròn LÊN để không hiện 00:00 khi còn nửa giây. */
export function chuGio(ms: number, len = true): string {
  const s = Math.max(0, len ? Math.ceil(ms / 1000) : Math.floor(ms / 1000)), h = Math.floor(s / 3600);
  return `${h ? `${h}:` : ''}${h2(Math.floor(s / 60) % 60)}:${h2(s % 60)}`;
}
/** Nhịp thở 4-7-8. `to` 0..1 là độ nở của vòng tròn. */
export function nhipTho(giay: number): { pha: 0 | 1 | 2; to: number } {
  const c = ((giay % 19) + 19) % 19, k = c < 4 ? c / 4 : c < 11 ? 1 : 1 - (c - 11) / 8;
  return { pha: c < 4 ? 0 : c < 11 ? 1 : 2, to: k * k * (3 - 2 * k) };
}
/** Đọc trạng thái đã lưu; sai chỗ nào về mặc định chỗ đó. */
export function docDongHo(tho: unknown): DongHo {
  const o = (tho && typeof tho === 'object' ? tho : {}) as Partial<Record<keyof DongHo, unknown>>;
  const so = (v: unknown, a: number, b: number): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b ? v : null);
  const kieu = KIEU_DONG_HO.includes(o.kieu as KieuDongHo) ? (o.kieu as KieuDongHo) : 'tap', phut = so(o.phut, 1, PHUT_MAX) ?? 25, moc = 1e14;
  return { kieu, phut, nghi: o.nghi === true, han: so(o.han, 1, moc), con: so(o.con, 0, 12 * 3600_000) ?? phut * P, batDau: so(o.batDau, 1, moc), bamTu: so(o.bamTu, 1, moc), bamCong: so(o.bamCong, 0, moc) ?? 0, lien: so(o.lien, 0, 1e4) ?? 0 };
}
