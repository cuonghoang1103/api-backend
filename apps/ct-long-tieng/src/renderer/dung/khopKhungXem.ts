/**
 * LECHKHUNG — khi DỪNG, tua `<video>` của khung xem tới giây nguồn mà trình duyệt hiện ĐÚNG khung bản xuất ở giây dựng t
 * (main › giayXemKhung, shared/khungXuat.ts › giayXemKhungXuat). Tua thẳng tới giây nguồn của t thì khung xem sớm hơn
 * bản xuất một khung ở phần lớn các mốc (đo 16/12: nguồn 30 fps, clip từ 2,02 s ⇒ 13/30 mốc lệch; Pocket 3 qua proxy
 * cũ ⇒ cả clip lệch).
 *
 * Giây nguồn đó có thể lệch giây của t tới ~1,5 khung ⇒ trả kèm `moc` (giây nguồn đã tua ⇒ giây dựng t) để `sangDung`
 * đổi ngược đúng t (sự kiện seeked / phím ⌥← → đọc giờ từ `<video>`), không để đầu phát trôi theo.
 *
 * KHUNG043 — ở nửa khung quanh mép clip, bản xuất có thể đang hiện clip KỀ BÊN (cùng tệp) ⇒ `<video>` đứng ở giây nguồn của
 * clip đó, ngoài khúc của clip timeline. Bấm phát từ đó thì vòng phát (đọc giờ trong khúc clip timeline) chạy sai khúc ⇒ lúc
 * bắt đầu phát trả `<video>` về giây nguồn của clip timeline (`giayPhatTuMoc`).
 */
import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import { viTriTrongChuoi } from '../../shared/chuoi';
import type { Clip, DuAn } from '../../shared/duAn';

export interface MocXem { tn: number; T: number }

/** Giây nguồn `tn` của `<video>` là chỗ đã tua cho khung xem ⇒ giây dựng tương ứng; null = không phải. */
export const giayDungTuMoc = (moc: MocXem | null, tn: number): number | null => (moc && Math.abs(tn - moc.tn) < 1e-5 ? moc.T : null);

/**
 * Bắt đầu phát khi `<video>` đang đứng ở chỗ đã tua cho khung xem: giây nguồn ngoài khúc [a, b) của clip timeline (khung của
 * clip kề) ⇒ giây nguồn của T trong clip timeline; còn lại null (phát tiếp tại chỗ — lệch ~1 khung trong cùng khúc là vô hại).
 */
export function giayPhatTuMoc(moc: MocXem | null, tn: number, chuoi: Clip[]): number | null {
  if (giayDungTuMoc(moc, tn) === null) return null;
  const vt = viTriTrongChuoi(chuoi, moc!.T);
  if (!vt) return null;
  const c = chuoi[vt.i];
  return tn < Math.min(c.a, c.b) - 1e-6 || tn >= Math.max(c.a, c.b) - 1e-6 ? vt.tn : null;
}

export function useKhopKhungXem(
  mucId: string, chuoi: Clip[] | undefined, amThanh: DuAn['amThanh'] | undefined, t: number, dangPhat: boolean,
  video: RefObject<HTMLVideoElement>, viTriCho: MutableRefObject<{ t: number; phat: boolean } | null>,
): MutableRefObject<MocXem | null> {
  const moc = useRef<MocXem | null>(null);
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
  useEffect(() => {
    if (!chuoi) return undefined;
    // 'play' không nổi bọt ⇒ nghe ở pha bắt (capture) của document: thẻ <video> có thể gắn sau hook này.
    const khiPhat = (e: Event) => {
      const v = video.current;
      if (!v || e.target !== v) return;
      const tn = giayPhatTuMoc(moc.current, v.currentTime, chuoi);
      if (tn !== null) v.currentTime = tn;
    };
    document.addEventListener('play', khiPhat, true);
    return () => document.removeEventListener('play', khiPhat, true);
  }, [video, chuoi]);
  return moc;
}

/**
 * KETDAU2112 — tới clip mới: tua TẠI CHỖ hay chờ `<video>` nạp tệp khác (`viTriCho`, xoá ở loadedmetadata)?
 * Phải so với tệp `<video>` ĐANG MỞ, không so với `chuoi[iClipRef]`: sau tách → hoàn tác, iClipRef còn trỏ clip 2 của chuỗi
 * cũ ⇒ `chuoi[1]` = undefined ⇒ code cũ coi là "khác tệp", đặt `viTriCho` mà src không đổi ⇒ không bao giờ có loadedmetadata
 * ⇒ `viTriCho` treo mãi ⇒ chỉ báo thời gian kẹt ở mốc cũ trong khi hình vẫn phát/tua (báo cáo GPT 21/12, Multicam sau hoàn tác).
 */
export function cachDenClip(srcDangMo: string | null | undefined, srcDich: string | null): 'tua-tai-cho' | 'cho-nap' {
  return !!srcDangMo && srcDangMo === srcDich ? 'tua-tai-cho' : 'cho-nap';
}
