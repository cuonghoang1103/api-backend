/**
 * LECHKHUNG — giây nguồn để tua `<video>` của khung xem khi DỪNG sao cho khung trình duyệt hiện (pts ≤ currentTime) đúng là
 * khung bản xuất ở giây dựng T. Tua thẳng tới giây nguồn của T thì trình duyệt lấy khung có pts ≤ t, còn bản xuất làm tròn
 * gần nhất trên lưới tính từ khung đầu sau mốc tua (shared/khungXuat.ts) ⇒ nền khung xem sớm hơn bản xuất một khung ở
 * phần lớn các mốc.
 *
 * KHUNG043 — ô khung tính trên LƯỚI CỦA CẢ BÀI (`shared/khungChuoi.ts › khungXuatO`): clip thứ 2 trở đi của chuỗi nối thẳng
 * và clip tốc độ không đổi (0,5×, 2×…) cũng khớp. Trong nửa khung quanh mép clip bản xuất có thể đang hiện clip kề bên: cùng
 * tệp ⇒ tua tới khung của clip đó; khác tệp (`<video>` đang mở tệp của clip timeline) ⇒ khung mép của clip timeline.
 * Đường cong tốc độ / ngược / đóng băng / có chuyển cảnh ⇒ giữ giây nguồn như cũ (cùng phạm vi với khung màu thật).
 */
import { viTriTrongChuoi } from '../shared/chuoi';
import { chuanHoaDuAn } from '../shared/duAn';
import { hanNguon, khungXuatO, tocKhongDoi } from '../shared/khungChuoi';
import { giayXemKhungXuat, mocTuaXuat, oKhungDau, soKhungClip } from '../shared/khungXuat';
import { daiDung } from '../shared/toc';
import { lechKhungDau } from './khungDau';
import { tepVideoCua } from './thuVien';

export async function giayXemKhung(goc: string, mucId: string, v: unknown, T: unknown): Promise<{ ok: boolean; loi?: string; tn?: number }> {
  if (typeof T !== 'number' || !Number.isFinite(T)) return { ok: false, loi: 'Thiếu giây.' };
  const d = chuanHoaDuAn(v);
  const vt = viTriTrongChuoi(d.chuoi, T);
  if (!vt) return { ok: false, loi: 'Bản dựng trống.' };
  let kx = khungXuatO(d.chuoi, T);
  if (kx && kx.i !== vt.i && d.chuoi[kx.i].nguon !== d.chuoi[vt.i].nguon) {
    // Bản xuất đang hiện clip kề (khác tệp) ⇒ khung mép của clip timeline: khung cuối nếu bản xuất đã sang clip sau, khung đầu nếu còn ở clip trước.
    const toc = tocKhongDoi(d.chuoi[vt.i]);
    const so = soKhungClip(d.chuoi.map((c) => daiDung(c)))[vt.i];
    kx = toc === null || so < 1 ? null : { i: vt.i, m: kx.i > vt.i ? so - 1 : 0, v: toc, so };
  }
  if (!kx) return { ok: true, tn: vt.tn };
  const c = d.chuoi[kx.i];
  const ban = c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const tep = await tepVideoCua(goc, c.nguon || mucId, ban) ?? await tepVideoCua(goc, c.nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
  if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
  const d0 = await lechKhungDau(tep, c.a);
  const tn = giayXemKhungXuat(c.a, 0, oKhungDau(d0), 30, { o: kx.m, v: kx.v, d0, han: hanNguon(c, kx.v, mocTuaXuat(c.a), d0) });
  return { ok: true, tn: Math.max(tn, c.a) };
}
