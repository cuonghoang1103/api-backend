/**
 * J6 — khớp màu + kính đo trên KHUNG MÀU THẬT (cùng chuỗi ffmpeg của bản xuất: `window.ctlt.khungMau`), dùng chung cho
 * thẻ Màu và công cụ Trợ lý (`khop_mau`, `do_kinh`). Toán thuần ở shared/mauLop.ts.
 */
import type { DuAn } from '../../shared/duAn';
import { batDauClip } from '../../shared/chuoi';
import { daiDung } from '../../shared/toc';
import { deltaETrungBinh, gopThongKe, thongKeLab, tinhChinhKhop, tinhKhopMau, tomTatKinh, type LopMau, type ThongKeLab } from '../../shared/mauLop';
import type { Lenh } from '../../shared/lenh';

export const ID_LOP_KHOP = 'khop-mau';

/** Ảnh (data URL / URL) ⇒ điểm ảnh RGBA. */
export async function diemAnh(url: string, toiDa = 640): Promise<{ data: Uint8ClampedArray; w: number; h: number }> {
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  await img.decode();
  const k = Math.min(1, toiDa / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k));
  const h = Math.max(1, Math.round(img.naturalHeight * k));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' })!;
  c.drawImage(img, 0, 0, w, h);
  return { data: c.getImageData(0, 0, w, h).data, w, h };
}

/** Dự án bỏ look (thống kê màu đo TRƯỚC look: hạt/tối viền làm lệch thống kê). */
const boLook = (d: DuAn): DuAn => { const z: DuAn = { ...d, chuoi: d.chuoi.map((c) => { const x = { ...c }; delete x.look; return x; }) }; delete z.look; return z; };

/** Giây dựng để lấy mẫu trong clip (20 / 50 / 80 % — tránh khung đen đầu/cuối). */
export function mocClip(d: DuAn, id: string, so = 3): number[] {
  const i = d.chuoi.findIndex((c) => c.id === id);
  if (i < 0) return [];
  const dau = batDauClip(d.chuoi)[i];
  const dai = daiDung(d.chuoi[i]);
  return Array.from({ length: so }, (_, k) => dau + dai * ((k + 1) / (so + 1)));
}

export async function khungDiem(mucId: string, d: DuAn, t: number) {
  const r = await window.ctlt.khungMau(mucId, d, t);
  if (!r.ok || !r.url) throw new Error(r.loi ?? 'Không dựng được khung màu thật.');
  return diemAnh(r.url);
}

export async function thongKeClip(mucId: string, d: DuAn, id: string): Promise<ThongKeLab> {
  const ds: ThongKeLab[] = [];
  for (const t of mocClip(d, id)) { const p = await khungDiem(mucId, boLook(d), t); ds.push(thongKeLab(p.data, p.w, p.h)); }
  if (!ds.length) throw new Error(`Không có clip "${id}".`);
  return gopThongKe(ds);
}

export interface KetQuaKhop { deTruoc: number; deSau: number; lop: LopMau | null; thamChieu: ThongKeLab; truoc: ThongKeLab; sau: ThongKeLab }

/**
 * Khớp clip `den` theo tham chiếu (clip khác hoặc ảnh): bỏ lớp khớp cũ của clip đích ⇒ đo ⇒ tính ⇒ thêm/thay lớp
 * "Khớp màu" (id `khop-mau`, cuối chuỗi lớp của clip) ⇒ đo lại trên khung thật của BẢN XUẤT. Một lệnh = một bước ⌘Z.
 */
export async function khopMau(o: {
  mucId: string; duAn: DuAn; thamChieu: { clip: string } | { anh: string }; den: string; cach?: 'thong-ke' | 'histogram'; manh?: number;
  thucHien: (l: Lenh, gop?: string | null) => { duAn: DuAn; loi?: string }; gop?: string | null;
}): Promise<KetQuaKhop> {
  const { mucId, den } = o;
  const gop = o.gop ?? `khop-mau-${den}-${Date.now()}`; // mọi lệnh của một lần khớp = một bước ⌘Z
  const clip = o.duAn.chuoi.find((c) => c.id === den);
  if (!clip) throw new Error(`Không có clip đích "${den}".`);
  let d0 = o.duAn;
  if (clip.mauLop?.some((l) => l.id === ID_LOP_KHOP)) d0 = { ...d0, chuoi: d0.chuoi.map((c) => (c.id === den ? { ...c, mauLop: c.mauLop!.filter((l) => l.id !== ID_LOP_KHOP) } : c)) };
  let thamChieu: ThongKeLab;
  if ('clip' in o.thamChieu) thamChieu = await thongKeClip(mucId, d0, o.thamChieu.clip);
  else { const p = await diemAnh(o.thamChieu.anh); thamChieu = thongKeLab(p.data, p.w, p.h); }
  const truoc = await thongKeClip(mucId, d0, den);
  const x = tinhKhopMau(thamChieu, truoc, o.cach ?? 'thong-ke');
  const lop = { ...x, id: ID_LOP_KHOP, ten: 'Khớp màu', manh: typeof o.manh === 'number' ? Math.max(0, Math.min(1, o.manh)) : 1 };
  const coSan = clip.mauLop?.some((l) => l.id === ID_LOP_KHOP);
  const r = coSan
    ? o.thucHien({ loai: 'lopMau', hanhDong: 'sua', clip: den, id: ID_LOP_KHOP, thayDoi: { ...lop, khop: x.khop ?? null, cong: x.cong ?? { tong: [], r: [], g: [], b: [] } } }, gop)
    : o.thucHien({ loai: 'lopMau', hanhDong: 'them', clip: den, lop }, gop);
  if (r.loi) throw new Error(r.loi);
  let dd = r.duAn;
  let sau = await thongKeClip(mucId, dd, den);
  // Vòng hai: phần lệch còn lại (kẹp gam màu, LUT, mã hoá) cộng vào hệ số dịch — cùng bước ⌘Z (cùng khoá gộp).
  const k1 = dd.chuoi.find((c) => c.id === den)?.mauLop?.find((l) => l.id === ID_LOP_KHOP)?.khop;
  if (k1 && deltaETrungBinh(thamChieu, sau) > 0.8) {
    const r2 = o.thucHien({ loai: 'lopMau', hanhDong: 'sua', clip: den, id: ID_LOP_KHOP, thayDoi: { khop: tinhChinhKhop(k1, thamChieu, sau) } }, gop);
    if (!r2.loi) { dd = r2.duAn; sau = await thongKeClip(mucId, dd, den); }
  }
  return {
    deTruoc: deltaETrungBinh(thamChieu, truoc), deSau: deltaETrungBinh(thamChieu, sau),
    lop: dd.chuoi.find((c) => c.id === den)?.mauLop?.find((l) => l.id === ID_LOP_KHOP) ?? null, thamChieu, truoc, sau,
  };
}

/** Kính đo (số tóm tắt) trên khung màu thật ở giây t. */
export async function doKinh(mucId: string, d: DuAn, t: number) {
  const p = await khungDiem(mucId, d, t);
  return tomTatKinh(p.data, p.w, p.h);
}

/** Làm tròn thống kê để báo cáo. */
export const tomTatThongKe = (s: ThongKeLab) => ({ L: Math.round(s.tb[0] * 10) / 10, a: Math.round(s.tb[1] * 10) / 10, b: Math.round(s.tb[2] * 10) / 10, lechL: Math.round(s.lech[0] * 10) / 10 });
