'use client';
/** Người gác cửa: canh lúc nào mời được khách, dò chỗ trống cạnh robot, mượn sân khấu của robot rồi trả lại. Không khách thì chỉ là một hẹn giờ mười giây. */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import { muonSan, traSan, trangEm } from '../dieuKhienRobot';
import { dangCuon } from '../giacQuan';
import { docMuc } from '../mucMay';
import { useNutNoiStore } from '../nutNoiStore';
import type { TenBan } from './daBan';
import { rongCan } from './choKhach';
import { NGHI_SAU, khachCua, nenMoi, troKhach } from './lichKhach';
import type { TroNhom } from './troNhom';

const CanhKhach = dynamic(() => import('./CanhKhach'), { ssr: false }); const CAO = 74;
/** Vùng bên trái nút có chữ, ảnh, nút hay khung nào không. */
export function choTrong(nut: Element, RONG: number): boolean {
  const b = nut.getBoundingClientRect(); if (b.width < 20 || b.left - RONG < 8) return false;
  for (let x = b.left - RONG + 6; x < b.left; x += 16) for (let y = b.bottom - CAO; y < b.bottom; y += 14) {
    const e = document.elementFromPoint(x, y); if (!e) return false; if (e.closest('a, button, input, textarea, select, img, svg, video, iframe, canvas, table, pre, code, [role="dialog"], [data-lop-mua]:not([aria-hidden])')) return false;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent?.trim()) { const r = document.createRange(); r.selectNodeContents(n); for (const c of r.getClientRects()) if (c.right > b.left - RONG && c.left < b.left && c.bottom > b.bottom - CAO && c.top < b.bottom) return false; }
  }
  return true;
}
let lanTruoc: number | null = null; let daGhe = 0; const mo = typeof performance === 'undefined' ? 0 : performance.now();

export default function KhachGhe({ duong }: { duong: string }) {
  const ban = useNutNoiStore((x) => x.ban); const banRef = useRef(ban); banRef.current = ban; const [khach, datKhach] = useState<{ ai: TenBan; tro: TroNhom; nut: Element } | null>(null); const chu = useRef({});
  useEffect(() => {
    let cuoi = performance.now(); const cham = () => { cuoi = performance.now(); }; const P = { passive: true } as const; for (const l of ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const) window.addEventListener(l, cham, P);
    const h = window.setInterval(() => {
      const nay = performance.now(); const nut = document.querySelector('.ai-robot-fab .cmr-fab'); if (!nut || document.querySelector('[data-loi-nhan]')) return; // đang nói thì chưa mời khách
      if (!nenMoi({ em: trangEm(duong), rong: window.innerWidth, mucDu: docMuc() === 'du', giam: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion'), ban: banRef.current, cuon: dangCuon(), an: document.hidden, tuoi: nay - mo, tuLanTruoc: lanTruoc === null ? null : nay - lanTruoc, daGhe, yen: nay - cuoi, ranh: !nut.querySelector('[data-viec]') })) return;
      const ai = khachCua(duong, daGhe); const tro = troKhach(daGhe, document.documentElement.dataset.mua === 'dong'); if (!choTrong(nut, rongCan(tro)) || !muonSan(chu.current)) return; daGhe += 1; lanTruoc = nay; datKhach({ ai, tro, nut });
    }, 10_000);
    const c = chu.current; return () => { window.clearInterval(h); for (const l of ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const) window.removeEventListener(l, cham); traSan(c); datKhach(null); };
  }, [duong]);
  /* Mở khung chat, cuộn trang, đổi tab: khách về ngay. */
  useEffect(() => { if (!khach) return undefined; const { nut } = khach; const c = chu.current; nut.setAttribute('data-dang-tro', ''); const thoi = () => datKhach(null); window.addEventListener('scroll', thoi, { passive: true, once: true }); document.addEventListener('visibilitychange', thoi, { once: true }); return () => { nut.removeAttribute('data-dang-tro'); window.removeEventListener('scroll', thoi); document.removeEventListener('visibilitychange', thoi); /* khách vừa về thì robot nghỉ một lúc rồi mới bày trò: đỡ rối, và không dồn hai trò liền nhau */ window.setTimeout(() => traSan(c), NGHI_SAU); }; }, [khach]);
  useEffect(() => { if (ban) datKhach(null); }, [ban]);
  if (!khach) return null;
  return createPortal(<span aria-hidden="true" style={{ position: 'absolute', left: 7, bottom: 7, width: 66, height: 65, pointerEvents: 'none' }}><CanhKhach ai={khach.ai} tro={khach.tro} xong={() => datKhach(null)} /></span>, khach.nut);
}
