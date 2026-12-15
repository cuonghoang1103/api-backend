/**
 * Lệch (giây) của khung nguồn ĐẦU TIÊN sau khi tua `-ss` như bản xuất (mốc làm tròn mili giây — `mocTuaXuat`). `fps` của
 * bản xuất đặt lưới khung theo khung đầu đó (rồi `setpts=PTS-STARTPTS` dời về 0) ⇒ khung n của luồng clip = ô lưới
 * n + `oKhungDau(lệch)`, không phải n. Bỏ qua thì lệch MỘT khung ở mọi clip mà mốc a rơi quá nửa khung trước một khung
 * nguồn. Dùng chung cho khung màu thật (`trinhDung`), khung nháp (`khungNhap`) và khung xem khi dừng (`khungXem`).
 */
import { mocTuaXuat } from '../shared/khungXuat';
import { chayFfmpeg } from './doVideo';

const boDemDau = new Map<string, number>();

export async function lechKhungDau(tep: string, goc: number): Promise<number> {
  const moc = mocTuaXuat(Math.max(0, goc));
  const k = `${tep}|${moc}`;
  const c = boDemDau.get(k);
  if (c !== undefined) return c;
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-v', 'info', '-ss', String(moc), '-t', '0.2', '-i', tep, '-map', '0:v:0', '-vf', 'showinfo', '-frames:v', '1', '-f', 'null', '-'], 20_000);
  const m = /pts_time:\s*(-?[\d.]+)/.exec(r.loi);
  const v = m ? Math.max(0, Number(m[1])) : 0;
  if (boDemDau.size > 500) boDemDau.clear();
  boDemDau.set(k, v);
  return v;
}
