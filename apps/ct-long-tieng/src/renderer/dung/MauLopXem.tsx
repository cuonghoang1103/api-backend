/**
 * J6 — phần khung xem của chỉnh màu nhiều lớp: chuỗi lớp hiệu lực ở giây t + tay kéo đường chia trước/sau.
 * Bản vẽ thật nằm trong MayLook (LookXem.tsx ⇒ xemLook.ts ⇒ xemMauLop.ts).
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DuAn } from '../../shared/duAn';
import { viTriTrongChuoi } from '../../shared/chuoi';
import { chuoiLopMau, type LopMau } from '../../shared/mauLop';
import { soSanhMau, useSoSanhMau } from './xemMauLop';

/** Lớp chỉnh màu hiệu lực ở giây dựng t: lớp của clip rồi lớp dự án. */
export function lopMauTai(d: DuAn, t: number): LopMau[] {
  const vt = viTriTrongChuoi(d.chuoi, t);
  return chuoiLopMau(vt ? d.chuoi[vt.i].mauLop : null, d.mauLop);
}

/** Tay kéo đường chia (chỉ hiện khi đang so sánh chia đôi) — gắn vào cuối `.khung-ra` (trên lớp chọn) bằng portal. */
export function ChiaMauXem({ co }: { co: boolean }) {
  const s = useSoSanhMau();
  const moc = useRef<HTMLSpanElement>(null);
  const [khungRa, datKhungRa] = useState<Element | null>(null);
  useLayoutEffect(() => { datKhungRa(moc.current?.closest('.khung-ra') ?? null); }, []);
  const hien = co && s.che === 'chia';
  const keo = (e: React.PointerEvent<HTMLDivElement>) => {
    const khung = khungRa?.getBoundingClientRect();
    if (!khung) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const di = (x: number) => soSanhMau.dat({ x: Math.min(0.98, Math.max(0.02, (x - khung.left) / khung.width)) });
    di(e.clientX);
    const el = e.currentTarget;
    const move = (ev: PointerEvent) => di(ev.clientX);
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  };
  return (
    <>
      <span ref={moc} hidden />
      {hien && khungRa && createPortal(<div onPointerDown={keo} aria-label="Kéo đường chia trước / sau" data-goi-y="Kéo để dời đường chia: trái = gốc, phải = đã chỉnh màu"
        style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(${s.x * 100}% - 8px)`, width: 16, cursor: 'ew-resize', zIndex: 5, touchAction: 'none' }} />, khungRa)}
    </>
  );
}
