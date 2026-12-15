/**
 * Lớp xem trước LOOK (K1) trên khung xem: canvas WebGL2 cỡ khung XUẤT (1080p…), vẽ lại video chính (+ nền mờ) qua đúng
 * các khâu của bản xuất (xemLook.ts). Nằm ngay trên thẻ <video> trong `.lop-hinh` ⇒ vẫn chịu CSS hiệu ứng nhịp như video.
 * Cũng là đường vẽ MÀU TOÀN BÀI (LUT nướng, xemMauDuAn.ts) và lớp màu J6 — có một trong ba là canvas này bật. Khung đen vẽ thêm một lần bằng hai dải trên cùng (đè cả video phủ B-roll, như bản xuất).
 * Khi phát: vẽ theo từng khung video mới (requestVideoFrameCallback). Đo FPS: `window.__ctltLook`.
 */
import { useEffect, useMemo, useRef } from 'react';
import type { DuAn } from '../../shared/duAn';
import { kichThuocXuat } from '../../shared/duAn';
import { viTriTrongChuoi } from '../../shared/chuoi';
import { LOOK_KHONG, lookCoTacDung, thamSoLook, type Look } from '../../shared/look';
import { MayLook } from './xemLook';
import { ChiaMauXem, lopMauTai } from './MauLopXem';
import { useSoSanhMau } from './xemMauLop';
import { useMauNuong } from './xemMauDuAn';

/** Look hiệu lực ở giây dựng t: look riêng của clip, không thì look dự án. */
export function lookTai(d: DuAn, t: number): Look | null {
  const vt = viTriTrongChuoi(d.chuoi, t);
  const l = (vt ? d.chuoi[vt.i].look : undefined) ?? d.look;
  return lookCoTacDung(l) ? l : null;
}

export function LookXem({ duAn, t, dangPhat, video, fw, fh, cw, ch, nguoi, khiVe }: {
  duAn: DuAn; t: number; dangPhat: boolean; video: React.RefObject<HTMLVideoElement>; fw: number; fh: number; cw: number; ch: number;
  /** MAU — khung người tách (PNG cả khung, RGB dưới alpha 0 còn nguyên) ⇒ vẽ thêm qua CÙNG chuỗi màu, ra canvas riêng. */
  nguoi?: HTMLImageElement | null;
  /** MAU — báo mỗi lần vẽ xong một khung: canvas khung xem + (nếu có `nguoi`) canvas khung người đã chỉnh màu. */
  khiVe?: (cv: HTMLCanvasElement, nguoi: { img: HTMLImageElement; cv: HTMLCanvasElement } | null) => void;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const may = useRef<MayLook | null>(null);
  // J6: có lớp chỉnh màu mà không look ⇒ vẫn vẽ qua MayLook với look rỗng (ghép → lớp màu → ra).
  const lopMau = lopMauTai(duAn, t);
  const ss = useSoSanhMau();
  const lookThat = lookTai(duAn, t);
  // Màu toàn bài (duAn.mau): LUT nướng bằng chuỗi ffmpeg của bản xuất — vẽ sau J6, trước look (xemMauDuAn.ts).
  const mauDuAn = useMauNuong(duAn.mau);
  const look = lookThat ?? (lopMau.length || mauDuAn ? LOOK_KHONG : null);
  const lopRef = useRef(lopMau);
  lopRef.current = lopMau;
  const mauRef = useRef(mauDuAn);
  mauRef.current = mauDuAn;
  const khoaLook = look ? JSON.stringify([look, lopMau, lopMau.length ? ss : 0, mauDuAn?.khoa ?? '']) : '';
  const { rong: W, cao: H } = kichThuocXuat(duAn.xuat.chatLuong, duAn.xuat.khung, cw || 1920, ch || 1080);
  const lookRef = useRef(look);
  lookRef.current = look;
  const tRef = useRef(t);
  tRef.current = t;
  const khiVeRef = useRef(khiVe);
  khiVeRef.current = khiVe;
  const nguoiRef = useRef(nguoi ?? null);
  nguoiRef.current = nguoi ?? null;
  const mayNg = useRef<MayLook | null>(null);
  const bars = useMemo(() => (lookThat ? thamSoLook(lookThat, W, H).bars / H : 0), [khoaLook, W, H]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { may.current?.huy(); may.current = null; mayNg.current?.huy(); mayNg.current = null; }, []);

  useEffect(() => {
    const c = cv.current;
    if (!look || !c) return undefined;
    if (!may.current || may.current.canvas !== c) {
      try { may.current = new MayLook(c); } catch (e) { console.warn('[look]', (e as Error).message); return undefined; }
    }
    let dung = false;
    let khung = Math.round(tRef.current * 30);
    const veMot = () => {
      const l = lookRef.current;
      const m = may.current;
      const v = video.current;
      if (!l || !m || dung) return;
      const k = W / Math.max(1, fw);
      const rect = v && v.videoWidth ? { x: v.offsetLeft * k, y: v.offsetTop * k, w: v.offsetWidth * k, h: v.offsetHeight * k } : null;
      const nen = (c.parentElement?.querySelector('canvas.nen-mo') as HTMLCanvasElement | null) ?? null;
      m.ve(l, { video: v, rect, nen: nen && nen.width > 0 ? nen : null }, W, H, khung, veMot, lopRef.current, mauRef.current);
      Object.assign(window, { __ctltLook: m.do, __ctltMayLook: m }); // đo hiệu năng / thử xuất GPU qua CDP
      // MAU — người tách: cùng look / J6 / màu toàn bài / số khung (hạt trùng mẫu với nền), cả khung (rect = khung ra).
      const ng = nguoiRef.current;
      let veNg: { img: HTMLImageElement; cv: HTMLCanvasElement } | null = null;
      if (ng && ng.complete && ng.naturalWidth) {
        try {
          mayNg.current ??= new MayLook(document.createElement('canvas'));
          mayNg.current.ve(l, { video: ng, rect: { x: 0, y: 0, w: W, h: H }, nen: null }, W, H, khung, veMot, lopRef.current, mauRef.current);
          veNg = { img: ng, cv: mayNg.current.canvas };
        } catch (e) { console.warn('[look] người:', (e as Error).message); }
      }
      khiVeRef.current?.(c, veNg);
    };
    const v = video.current;
    if (dangPhat && v && 'requestVideoFrameCallback' in v) {
      let h = 0;
      const moi = () => { khung += 1; veMot(); h = v.requestVideoFrameCallback(moi); };
      h = v.requestVideoFrameCallback(moi);
      veMot();
      return () => { dung = true; v.cancelVideoFrameCallback(h); };
    }
    // Dừng: vẽ ngay + khi khung video sẵn sàng sau khi tua.
    veMot();
    const lai = () => veMot();
    v?.addEventListener('seeked', lai);
    v?.addEventListener('loadeddata', lai);
    const h2 = window.setTimeout(lai, 120);
    return () => { dung = true; window.clearTimeout(h2); v?.removeEventListener('seeked', lai); v?.removeEventListener('loadeddata', lai); };
  }, [khoaLook, dangPhat, dangPhat ? 0 : t, W, H, fw, fh, video, nguoi]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!look) return null;
  return (
    <>
      <canvas ref={cv} className="phu" aria-label="Xem trước look" />
      <ChiaMauXem co={lopMau.length > 0} />
      {bars > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${bars * 100}%`, background: 'black', pointerEvents: 'none', zIndex: 1 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${bars * 100}%`, background: 'black', pointerEvents: 'none', zIndex: 1 }} />
        </>
      )}
    </>
  );
}
