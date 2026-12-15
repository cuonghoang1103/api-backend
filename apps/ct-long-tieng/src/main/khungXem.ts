/**
 * LECHKHUNG — giây nguồn để tua `<video>` của khung xem khi DỪNG sao cho khung trình duyệt hiện (pts ≤ currentTime) đúng là
 * khung bản xuất ở giây dựng T. Tua thẳng tới giây nguồn của T thì trình duyệt lấy khung có pts ≤ t, còn bản xuất làm tròn
 * gần nhất trên lưới tính từ khung đầu sau mốc tua (shared/khungXuat.ts) ⇒ nền khung xem sớm hơn bản xuất một khung ở
 * phần lớn các mốc. Clip đổi tốc độ / ngược / đóng băng / có chuyển cảnh vào ⇒ giữ giây nguồn như cũ (cùng phạm vi với
 * khung màu thật).
 */
import { viTriTrongChuoi } from '../shared/chuoi';
import { chuanHoaDuAn } from '../shared/duAn';
import { giayXemKhungXuat, oKhungDau } from '../shared/khungXuat';
import { coDoiToc } from '../shared/toc';
import { lechKhungDau } from './khungDau';
import { tepVideoCua } from './thuVien';

export async function giayXemKhung(goc: string, mucId: string, v: unknown, T: unknown): Promise<{ ok: boolean; loi?: string; tn?: number }> {
  if (typeof T !== 'number' || !Number.isFinite(T)) return { ok: false, loi: 'Thiếu giây.' };
  const d = chuanHoaDuAn(v);
  const vt = viTriTrongChuoi(d.chuoi, T);
  if (!vt) return { ok: false, loi: 'Bản dựng trống.' };
  const c = d.chuoi[vt.i];
  if (coDoiToc(c) || c.nguoc || c.dongBang || (vt.i > 0 && c.chuyen)) return { ok: true, tn: vt.tn };
  const ban = c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const tep = await tepVideoCua(goc, c.nguon || mucId, ban) ?? await tepVideoCua(goc, c.nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
  if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
  const tn = giayXemKhungXuat(c.a, vt.tn, oKhungDau(await lechKhungDau(tep, c.a)));
  // Không ra khỏi clip (khung cuối của clip: bản xuất cũng giữ khung cuối).
  return { ok: true, tn: Math.min(Math.max(tn, c.a), c.b - 1e-4) };
}
