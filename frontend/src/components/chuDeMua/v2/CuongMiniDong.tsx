'use client';
/**
 * CuongMini chơi theo mùa (24/12/2026): đứng trên mép ô chat hoặc ô tìm, không có chỗ thì ngồi góc dưới. Trò nào thuộc mùa nào ở boLe.ts; mỗi trò 20–40
 * giây, giữa hai trò robot nghỉ, tự nhìn theo chuột. Bấm vào thì đổi trò và nói một câu. Bản vẽ robot ở components/cuongmini (một con cho cả web).
 * Mỗi bước là một hẹn giờ vài trăm mili giây; khuất màn hình hoặc đổi tab thì dừng. Tắt hiệu ứng ở Cài đặt hoặc bảng chọn chủ đề, không có nút tắt cạnh robot
 * (chủ web 24/12: bấm nhầm là mất).
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import type { HaiThu } from '@/lib/chuDeMua/leHoi';
import type { ChoDung } from './dieuKhien';
import { CanhDien } from './CanhDien';
import { BUOC, doiTro, type Tro } from './lichTro';
import s from './cuongMini.module.css';

const CHU = { vi: { ten: 'CuongMini đang chơi. Bấm để đổi trò', bat: 'Bật tiếng theo mùa', tat: 'Tắt tiếng theo mùa' }, en: { ten: 'CuongMini is playing. Click for another game', bat: 'Turn on seasonal sounds', tat: 'Turn off seasonal sounds' } };

export default function CuongMiniDong({ cho, en, yen, am, doiAm, dsTro, cau }: { cho: ChoDung | null; en: boolean; yen: boolean; am: boolean; doiAm: () => void; dsTro: readonly Tro[]; cau: readonly HaiThu[] }) {
  const t = CHU[en ? 'en' : 'vi'], goc = useRef<HTMLDivElement>(null), [tro, setTro] = useState<Tro>(dsTro[0]), [nghi, setNghi] = useState(false), [i, setI] = useState(0), [thay, setThay] = useState(true), [loi, setLoi] = useState<{ n: number; k: number } | null>(null);
  const host = cho?.host;
  useEffect(() => { const e = goc.current; if (!e) return; const io = new IntersectionObserver(([x]) => setThay(x.isIntersecting && document.visibilityState !== 'hidden')), f = () => setThay(document.visibilityState !== 'hidden' && e.getBoundingClientRect().bottom > 0); io.observe(e); document.addEventListener('visibilitychange', f); return () => { io.disconnect(); document.removeEventListener('visibilitychange', f); }; }, [host]);
  useEffect(() => { if (yen || nghi || !thay || !host) return; const h = setTimeout(() => setI((n) => (n + 1) % BUOC[tro].length), BUOC[tro][i].ms); return () => clearTimeout(h); }, [i, tro, nghi, thay, yen, host]);
  // Chơi 20–40 giây, nghỉ 7 giây, sang trò khác
  useEffect(() => { if (yen || !thay || !host) return; const h = setTimeout(() => { if (nghi) { setTro((c) => doiTro(c, dsTro)); setI(0); } setNghi(!nghi); }, nghi ? 7000 : 20_000 + Math.random() * 20_000); return () => clearTimeout(h); }, [nghi, tro, thay, yen, host, dsTro]);
  useEffect(() => { if (!loi) return; const h = setTimeout(() => setLoi(null), 3200); return () => clearTimeout(h); }, [loi]);
  if (!cho) return null;
  const choi = !nghi || yen, k: Tro = yen ? 'cacao' : tro, b = yen ? BUOC.cacao[0] : BUOC[tro][i];
  return createPortal(
    <div ref={goc} className={s.goc} style={{ transform: `translate(${Math.round(cho.x)}px, ${Math.round(cho.y) - 60}px)` }} data-cuongmini={choi ? k : 'nghi'}>
      <span className={s.canh} data-tro={choi ? k : undefined} aria-hidden="true">{choi ? <CanhDien key={k} tro={k} b={b} i={i} yen={yen} /> : <span className={s.robot} style={{ transform: 'translate(28px, 0px)' }}><CuongMiniRobot size={52} choi /></span>}</span>
      {loi && cau.length > 0 && <span key={loi.k} className={s.loi} role="status">{cau[loi.n % cau.length][en ? 'en' : 'vi']}</span>}
      <button type="button" className={s.nut} onClick={() => { setNghi(false); setTro(doiTro(tro, dsTro)); setI(0); setLoi((l) => ({ n: (l?.n ?? -1) + 1, k: Date.now() })); }} aria-label={t.ten} title={t.ten} />
      <span className={s.phu}><button type="button" onClick={doiAm} aria-pressed={am} aria-label={am ? t.tat : t.bat} title={am ? t.tat : t.bat}>{am ? <Volume2 size={14} aria-hidden /> : <VolumeX size={14} aria-hidden />}</button></span>
    </div>, cho.host);
}
