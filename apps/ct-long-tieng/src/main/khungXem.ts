/**
 * LECHKHUNG — giây nguồn để tua `<video>` của khung xem khi DỪNG sao cho khung trình duyệt hiện (pts ≤ currentTime) đúng là
 * khung bản xuất ở giây dựng T. Tua thẳng tới giây nguồn của T thì trình duyệt lấy khung có pts ≤ t, còn bản xuất làm tròn
 * gần nhất trên lưới tính từ khung đầu sau mốc tua (shared/khungXuat.ts) ⇒ nền khung xem sớm hơn bản xuất một khung ở
 * phần lớn các mốc.
 *
 * KHUNG043 — ô khung tính trên LƯỚI CỦA CẢ BÀI (`shared/khungChuoi.ts › khungXuatO`): clip thứ 2 trở đi của chuỗi nối thẳng
 * và clip tốc độ không đổi (0,5×, 2×…) cũng khớp. Trong nửa khung quanh mép clip bản xuất có thể đang hiện clip kề bên: cùng
 * tệp ⇒ tua tới khung của clip đó; khác tệp (`<video>` đang mở tệp của clip timeline) ⇒ khung mép của clip timeline.
 *
 * KHUNG047 — đường cong tốc độ + clip có chuyển cảnh vào cũng mô hình được (`khungChuoi.ts › luongKhungXuat`). Clip ngược /
 * đóng băng: renderer gửi chuỗi PHÁT (clip đã đổi sang tệp J7 — `<video>` đang mở đúng tệp đó) ⇒ giây trả về là giây của
 * tệp J7; chuỗi thô (clip còn `nguoc`) thì tự đổi như bản xuất. Trước 0.4.7 hook gửi chuỗi THÔ ⇒ dừng trên clip ngược thì
 * `<video>` (đang mở tệp ngược) bị tua tới giây nguồn XUÔI — sai hẳn khung, không chỉ một khung.
 */
import { viTriTrongChuoi } from '../shared/chuoi';
import { chuanHoaDuAn, type Clip } from '../shared/duAn';
import { khungXuatClip, khungXuatO, luongKhungXuat, tuyLuong } from '../shared/khungChuoi';
import { giayXemKhungXuat, soKhungClip } from '../shared/khungXuat';
import { daiDung } from '../shared/toc';
import { doTep } from './doVideo';
import { lechKhungDau } from './khungDau';
import { chuoiTinhKhung, tepNguonJ7 } from './tepJ7';
import { tepVideoCua } from './thuVien';

/** Tệp video của clip (nguồn thư viện hoặc `@j7:` — tệp dựng sẵn). */
export async function tepCuaClip(goc: string, mucId: string, c: Clip, ranh: string): Promise<string | null> {
  const j7 = await tepNguonJ7(goc, mucId, c.nguon);
  if (j7) return j7;
  const ban = c.nguon === '' && ranh === 'viGoc' ? 'viGoc' : 'vi';
  return await tepVideoCua(goc, c.nguon || mucId, ban) ?? await tepVideoCua(goc, c.nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
}

export async function giayXemKhung(goc: string, mucId: string, v: unknown, T: unknown): Promise<{ ok: boolean; loi?: string; tn?: number }> {
  if (typeof T !== 'number' || !Number.isFinite(T)) return { ok: false, loi: 'Thiếu giây.' };
  const d = chuanHoaDuAn(v);
  const ch = chuoiTinhKhung(d.chuoi, (n) => (n === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi'));
  const vt = viTriTrongChuoi(ch, T);
  if (!vt) return { ok: false, loi: 'Bản dựng trống.' };
  let kx = khungXuatO(ch, T);
  if (kx && kx.i !== vt.i && ch[kx.i].nguon !== ch[vt.i].nguon) {
    // Bản xuất đang hiện clip kề (khác tệp) ⇒ khung mép của clip timeline: khung cuối nếu bản xuất đã sang clip sau, khung đầu nếu còn ở clip trước.
    const so = soKhungClip(ch.map((c) => daiDung(c)))[vt.i];
    kx = so < 1 ? null : khungXuatClip(ch, vt.i, kx.i > vt.i ? so - 1 : 0);
  }
  if (!kx) return { ok: true, tn: vt.tn };
  const c = ch[kx.i];
  const tep = await tepCuaClip(goc, mucId, c, d.amThanh.ranh);
  if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
  const lk = luongKhungXuat(ch, kx, (await doTep(tep)).thoiLuong ?? undefined);
  if (!lk) return { ok: true, tn: vt.tn };
  const tuy = tuyLuong(lk, await lechKhungDau(tep, lk.goc));
  const tn = giayXemKhungXuat(lk.goc, 0, tuy.n0 ?? 0, 30, tuy);
  return { ok: true, tn: Math.max(tn, Math.min(c.a, c.b)) };
}
