/**
 * LECHKHUNG — khi DỪNG, tua `<video>` của khung xem tới giây nguồn mà trình duyệt hiện ĐÚNG khung bản xuất ở giây dựng t
 * (main › giayXemKhung, shared/khungXuat.ts › giayXemKhungXuat). Tua thẳng tới giây nguồn của t thì khung xem sớm hơn
 * bản xuất một khung ở phần lớn các mốc (đo 16/12: nguồn 30 fps, clip từ 2,02 s ⇒ 13/30 mốc lệch; Pocket 3 qua proxy
 * cũ ⇒ cả clip lệch).
 *
 * Giây nguồn đó có thể lệch giây của t tới ~1,5 khung ⇒ trả kèm `moc` (giây nguồn đã tua ⇒ giây dựng t) để `sangDung`
 * đổi ngược đúng t (sự kiện seeked / phím ⌥← → đọc giờ từ `<video>`), không để đầu phát trôi theo.
 */
import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import type { DuAn } from '../../shared/duAn';

export interface MocXem { tn: number; T: number }

/** Giây nguồn `tn` của `<video>` là chỗ đã tua cho khung xem ⇒ giây dựng tương ứng; null = không phải. */
export const giayDungTuMoc = (moc: MocXem | null, tn: number): number | null => (moc && Math.abs(tn - moc.tn) < 1e-5 ? moc.T : null);

export function useKhopKhungXem(
  mucId: string, duAn: DuAn | null, t: number, dangPhat: boolean,
  video: RefObject<HTMLVideoElement>, viTriCho: MutableRefObject<{ t: number; phat: boolean } | null>,
): MutableRefObject<MocXem | null> {
  const moc = useRef<MocXem | null>(null);
  const chuoi = duAn?.chuoi;
  const amThanh = duAn?.amThanh;
  useEffect(() => {
    if (dangPhat || !chuoi || !amThanh || !window.ctlt.giayXemKhung) return undefined;
    let huy = false;
    const h = window.setTimeout(() => {
      void window.ctlt.giayXemKhung(mucId, { chuoi, amThanh }, t).then((r) => {
        const v = video.current;
        if (huy || !r.ok || r.tn === undefined || !v || !v.paused || viTriCho.current) return;
        moc.current = { tn: r.tn, T: t };
        if (Math.abs(v.currentTime - r.tn) > 1e-6) v.currentTime = r.tn;
      }).catch(() => undefined);
    }, 60);
    return () => { huy = true; window.clearTimeout(h); };
  }, [mucId, chuoi, amThanh, t, dangPhat, video, viTriCho]);
  return moc;
}
