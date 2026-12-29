'use client';
/**
 * Người canh lúc cho bong bóng lời nhắn. Không hỏi vòng: mỗi lần động tới trang chỉ ghi lại mốc giờ, một hẹn giờ duy nhất tính tới lúc đủ rảnh.
 * Đủ điều kiện mới tải bong bóng và kho câu. Hết lượt, đang tắt, hay ở trang cấm thì không gắn gì cả.
 */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePhuDe } from '../phanUng/usePhuDe';
import { usePreferencesStore } from '@/store/preferencesStore';
import { dangCuon } from '../giacQuan';
import { trangEm } from '../dieuKhienRobot';
import { useNutNoiStore } from '../nutNoiStore';
import { CACH_NHAU, MOI_PHIEN, RANH, VANG_MAT, YEN_KHI_DOC, boNgon, trangCam, vuong } from './nhip';
import { boHomNay, docLan, tuLanTruoc, vangNgay } from './nhoLoi';
import { coHopThoai, dangSoan, dangXem, timRobot } from './timCho';

const BongLoiNhan = dynamic(() => import('./BongLoiNhan').catch(() => ({ default: () => null })), { ssr: false });
const THU_LAI = 10_000;

export default function CanhLoiNhan({ duong: diaChi, banChat }: { duong: string; banChat: boolean }) {
  const duong = boNgon(diaChi); const phuDe = usePhuDe(); const en = phuDe === 'en'; // chữ của CuongMini theo Cài đặt → CuongMini, không theo ngôn ngữ giao diện
  const bat = usePreferencesStore((s) => s.loiNhan) !== false && phuDe !== 'tat'; const manDay = useNutNoiStore((s) => s.manDay > 0); const [mo, datMo] = useState(false); const luc = useRef({ banChat, manDay }); luc.current = { banChat, manDay };
  useEffect(() => { vangNgay(Date.now()); }, []);
  useEffect(() => {
    if (!bat || mo || trangCam(duong) || docLan() >= MOI_PHIEN) return undefined;
    let cuoi = Date.now(); let cuon = -Infinity; let h = 0; const hen = (ms: number) => { window.clearTimeout(h); h = window.setTimeout(xet, Math.max(400, ms)); };
    function xet() {
      h = 0; const nay = Date.now(); const yen = nay - cuoi; const r = timRobot();
      const l = vuong({ duong, bat: true, an: document.hidden, ...luc.current, go: dangSoan(), video: dangXem(), hopThoai: coHopThoai(), cuon: dangCuon(), dangTro: !!r?.el.hasAttribute('data-dang-tro'), yen, tuCuon: nay - cuon, tuLanTruoc: tuLanTruoc(nay), daHien: docLan(), boHomNay: boHomNay(new Date()) });
      if (!l && r) { datMo(true); return; } if (l === 'hetPhien' || l === 'nghiNgay' || l === 'an') return;
      if (l === 'moiHien') hen(CACH_NHAU - (tuLanTruoc(nay) ?? 0)); else if (yen > VANG_MAT) return; else if (l === 'chuaRanh') hen(RANH - yen); else if (l === 'dangDoc') hen(YEN_KHI_DOC - (nay - cuon)); else hen(THU_LAI);
    }
    const cham = () => { cuoi = Date.now(); if (!h) hen(RANH); }; const lan = () => { cuon = Date.now(); cham(); }; const hien = () => { if (!document.hidden) cham(); };
    if (trangEm(duong)) cuon = Date.now(); // vừa mở bài là đang đọc
    const P = { passive: true, capture: true } as const; const DS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const; DS.forEach((t) => window.addEventListener(t, cham, P)); window.addEventListener('scroll', lan, P); document.addEventListener('visibilitychange', hien); hen(RANH);
    return () => { window.clearTimeout(h); DS.forEach((t) => window.removeEventListener(t, cham, P)); window.removeEventListener('scroll', lan, P); document.removeEventListener('visibilitychange', hien); };
  }, [bat, mo, duong]);
  useEffect(() => { datMo(false); }, [duong]); useEffect(() => { if (banChat || manDay || !bat) datMo(false); }, [banChat, manDay, bat]);
  return mo ? <BongLoiNhan duong={duong} en={en} xong={() => datMo(false)} /> : null;
}
