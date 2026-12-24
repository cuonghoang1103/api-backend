'use client';
/**
 * Bong bóng lời nhắn trên đầu CuongMini (24/12/2026). Hiện sáu giây rồi tự tắt, chạm vào thì mở khung chat với câu điền sẵn, dấu x để đóng.
 * Quanh robot không còn chỗ trống (hay gặp trên điện thoại) thì chỉ hiện một nút ba chấm nằm gọn trong khung robot; người dùng bấm mới mở lời ra.
 * Chỉ có chữ, không phát tiếng. Cuộn trang là đóng ngay để không trôi đè lên bài.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import { hoiCuongMini } from '@/store/hoiCuongMiniStore';
import { dien } from '../giacQuan';
import { cauHoi, chonLoi, KHO } from './luat';
import { HIEN } from './nhip';
import { docGan, docLan, ghiBo, ghiDaNoi, vangNgay } from './nhoLoi';
import { choMo, timCho, timRobot, type Cho } from './timCho';
import s from './loiNhan.module.css';

const RONG = [340, 240, 180] as const;
/** Chữ xuống dòng thì khung vẫn giữ nguyên bề ngang tối đa, thừa một khoảng bên phải: đo dòng dài nhất rồi bóp lại. */
function bop(e: HTMLElement): void { const g = document.createRange(); const nut = e.firstElementChild as HTMLElement; g.selectNodeContents(nut); const ds = [...g.getClientRects()]; if (!ds.length || Math.max(...ds.map((r) => r.bottom)) - Math.min(...ds.map((r) => r.top)) < 30) return; const chu = Math.max(...ds.map((r) => r.right)) - Math.min(...ds.map((r) => r.left)); e.style.maxWidth = `${Math.ceil(e.offsetWidth - nut.clientWidth + chu + 16)}px`; }
export default function BongLoiNhan({ duong, en, xong }: { duong: string; en: boolean; xong: () => void }) {
  const loi = useMemo(() => chonLoi({ ngay: new Date(), duong, vangNgay: vangNgay(Date.now()), lan: docLan() }, docGan()), [duong]); const [cho, datCho] = useState<(Cho & { rong: number; gon?: boolean }) | null>(null); const [tat, datTat] = useState(false); const [giu, datGiu] = useState(false); const ref = useRef<HTMLDivElement>(null); const daGhi = useRef(false); const hetRef = useRef(xong); hetRef.current = xong;
  const dong = useCallback(() => datTat(true), []);
  /** Đo thử từng bề ngang ngay trong khung hình này, chưa ai thấy gì. */
  const dat = useCallback((buoc: boolean) => {
    const e = ref.current; const r = timRobot(); if (!e || !r) { hetRef.current(); return; } const canh = e.style; canh.pointerEvents = 'none';
    try { for (const rong of RONG) { canh.maxWidth = `${Math.min(rong, window.innerWidth - 84)}px`; bop(e); const w = e.offsetWidth; const h = e.offsetHeight; const c = buoc ? choMo(r.o, w, h) : timCho(r.o, w, h); if (c) { datCho({ ...c, rong: w + 1 }); /* offsetWidth làm tròn xuống: thiếu nửa px là chữ rớt dòng */ return; } } } finally { canh.pointerEvents = ''; }
    if (r.canh) { hetRef.current(); return; } datCho({ x: Math.max(4, r.o.left - 10), y: r.o.top - 12, duoi: 'day', rong: 0, gon: true });
  }, []);
  /* Đổi ngôn ngữ lúc đang hiện: chữ đổi ngay (cùng một câu, thứ tiếng kia), dài ngắn khác đi nên tìm chỗ lại. */
  const daMo = useRef(false); useLayoutEffect(() => { dat(daMo.current); }, [dat, en]);
  /* Chỉ tính là đã nói khi thật sự có chỗ hiện. */
  useEffect(() => { if (!cho || daGhi.current) return; daGhi.current = true; ghiDaNoi(loi.id, Date.now()); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('reduce-motion')) dien(KHO[loi.nhom].dong); }, [cho, loi]);
  useEffect(() => { if (!cho || giu || tat) return undefined; const h = window.setTimeout(dong, HIEN); return () => window.clearTimeout(h); }, [cho, giu, tat, dong]);
  useEffect(() => { const P = { passive: true, capture: true } as const; window.addEventListener('scroll', dong, P); window.addEventListener('resize', dong); document.addEventListener('visibilitychange', dong); return () => { window.removeEventListener('scroll', dong, P); window.removeEventListener('resize', dong); document.removeEventListener('visibilitychange', dong); }; }, [dong]);
  useEffect(() => { if (!tat) return undefined; const h = window.setTimeout(() => hetRef.current(), 180); return () => window.clearTimeout(h); }, [tat]);
  const mo = () => { if (loi.nhom === 'baiHoc') useGiaSuBaiStore.getState().yeuCauMo(); else hoiCuongMini(cauHoi(loi, en)); dong(); };
  const k = en ? 1 : 0; const gon = !!cho?.gon;
  return createPortal(
    <>
      {gon && !tat && <button type="button" className={s.gon} data-loi-nhan style={{ left: cho!.x, top: cho!.y }} onClick={() => { daMo.current = true; dat(true); }} aria-label={en ? 'CuongMini has a message for you' : 'CuongMini có lời nhắn'}><i /><i /><i /></button>}
      <div ref={ref} className={s.bong} data-loi-nhan data-tranh-mua={(!!cho && !gon && !tat) || undefined} data-hien={(!!cho && !gon && !tat) || undefined} data-duoi={cho?.duoi} style={cho && !gon ? { left: cho.x, top: cho.y, maxWidth: cho.rong } : undefined} onMouseEnter={() => datGiu(true)} onMouseLeave={() => datGiu(false)} onFocus={() => datGiu(true)} onBlur={() => datGiu(false)}>
        <button type="button" className={s.loi} onClick={mo} title={en ? 'Open the chat' : 'Mở khung chat'}><span role="status">{loi.dan && <b>{loi.dan[k]} </b>}{loi.cau[k]}</span></button>
        <button type="button" className={s.dong} onClick={() => { ghiBo(new Date()); dong(); }} aria-label={en ? 'Close this message' : 'Đóng lời nhắn'} title={en ? 'Close. Do it twice in a day and I stay quiet until tomorrow.' : 'Đóng. Đóng hai lần trong ngày thì mình im tới mai.'}><X size={13} aria-hidden /></button>
      </div>
    </>, document.body);
}
