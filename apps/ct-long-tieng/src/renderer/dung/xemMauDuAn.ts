/**
 * Màu toàn bài ở khung xem = LUT 3D nướng bằng CHÍNH chuỗi ffmpeg của bản xuất (main/nuongMau.ts ⇐ shared/nuongMau.ts),
 * vẽ qua MayLook (WebGL) sau lớp màu J6, trước look K1 — đúng thứ tự `lenhXuat`. Thay CSS brightness/sepia… cũ
 * (lệch bản xuất ΔE00 4–10, LUT thì không hiện được).
 * Kéo thanh trượt: mỗi lúc chỉ MỘT lượt nướng (~30–150 ms); xong mà thông số đã đổi thì nướng tiếp bằng thông số mới
 * nhất ⇒ trong lúc kéo khung xem dùng LUT của lượt trước (gần đúng, trễ một nhịp), thả tay là đúng thông số.
 */
import { useEffect, useRef, useState } from 'react';
import type { MauToanBai } from '../../shared/hieuUng';
import { khoaNuong, mauNuongDuoc } from '../../shared/nuongMau';

export interface LutNuong { khoa: string; n: number; du: Float32Array }

/** LUT nướng mới nhất cho màu toàn bài `m` (null = không có gì để nướng / chưa nướng xong lượt đầu). */
export function useMauNuong(m: MauToanBai): LutNuong | null {
  const khoa = khoaNuong(mauNuongDuoc(m));
  const [lut, datLut] = useState<LutNuong | null>(null);
  const moiNhat = useRef(m);
  moiNhat.current = m;
  const dang = useRef(false);
  const song = useRef(true);
  useEffect(() => () => { song.current = false; }, []);
  useEffect(() => {
    if (!khoa) { datLut(null); return; }
    const chay = () => {
      if (dang.current) return; // lượt đang chạy sẽ tự gọi lại khi xong
      const mm = moiNhat.current;
      const k = khoaNuong(mauNuongDuoc(mm));
      if (!k) return;
      dang.current = true;
      void window.ctlt.nuongMau(mm).then((r) => {
        dang.current = false;
        if (!song.current) return;
        if (r.ok && r.du && r.khoa && r.n) datLut({ khoa: r.khoa, n: r.n, du: r.du });
        else if (!r.ok) console.warn('[mau] nướng LUT:', r.loi);
        if (khoaNuong(mauNuongDuoc(moiNhat.current)) !== r.khoa && r.ok) chay();
      }, () => { dang.current = false; });
    };
    chay();
  }, [khoa]);
  return khoa ? lut : null;
}
