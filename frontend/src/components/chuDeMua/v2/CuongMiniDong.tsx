'use client';
/**
 * CuongMini chơi tuyết (24/12/2026): đứng trên mép ô chat hoặc ô tìm, không có chỗ thì ngồi góc dưới. Bốn trò, mỗi trò 20–40 giây; giữa
 * hai trò robot nghỉ, tự nhìn theo chuột. Bấm vào thì đổi trò. Bản vẽ robot ở components/cuongmini (một con cho cả web), ở đây chỉ có
 * đồ vật, chỗ đứng và lịch. Mỗi bước là một hẹn giờ vài trăm mili giây; khuất màn hình hoặc đổi tab thì dừng, không vòng lặp nào.
 * Chỗ đứng do dieuKhien.ts đo (timCho): luôn là khoảng trống thật, không có thì ẩn.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, X } from 'lucide-react';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import type { ChoDung } from './dieuKhien';
import { BUOC, DS_TRO, doiTro, type Tro } from './lichTro';
import { BongTuyet, LuoiTruot, MatBang, NguoiTuyet, Vun } from './doVat';
import s from './cuongMini.module.css';

const CHU = {
  vi: { ten: 'CuongMini đang chơi tuyết. Bấm để đổi trò', bat: 'Bật tiếng tuyết', tat: 'Tắt tiếng tuyết', an: 'Ẩn hiệu ứng mùa', daAn: 'Bật lại ở Cài đặt → Giao diện' },
  en: { ten: 'CuongMini is playing in the snow. Click for another game', bat: 'Turn on the snow sound', tat: 'Turn off the snow sound', an: 'Hide seasonal effects', daAn: 'Turn it back on in Settings → Appearance' },
};

export default function CuongMiniDong({ cho, en, yen, am, doiAm, onAn }: { cho: ChoDung | null; en: boolean; yen: boolean; am: boolean; doiAm: () => void; onAn: () => void }) {
  const t = CHU[en ? 'en' : 'vi'], goc = useRef<HTMLDivElement>(null), [tro, setTro] = useState<Tro>(() => DS_TRO[Math.floor(Math.random() * DS_TRO.length)]), [nghi, setNghi] = useState(false), [i, setI] = useState(0), [thay, setThay] = useState(true);
  const host = cho?.host;
  useEffect(() => { const e = goc.current; if (!e) return; const io = new IntersectionObserver(([x]) => setThay(x.isIntersecting && document.visibilityState !== 'hidden')), f = () => setThay(document.visibilityState !== 'hidden' && e.getBoundingClientRect().bottom > 0); io.observe(e); document.addEventListener('visibilitychange', f); return () => { io.disconnect(); document.removeEventListener('visibilitychange', f); }; }, [host]);
  // Từng bước của trò đang chơi
  useEffect(() => { if (yen || nghi || !thay || !host) return; const h = setTimeout(() => setI((n) => (n + 1) % BUOC[tro].length), BUOC[tro][i].ms); return () => clearTimeout(h); }, [i, tro, nghi, thay, yen, host]);
  // Chơi 20–40 giây, nghỉ 7 giây, sang trò khác
  useEffect(() => { if (yen || !thay || !host) return; const h = setTimeout(() => { if (nghi) { setTro(doiTro); setI(0); } setNghi(!nghi); }, nghi ? 7000 : 20_000 + Math.random() * 20_000); return () => clearTimeout(h); }, [nghi, tro, thay, yen, host]);
  if (!cho) return null;
  const b = yen ? BUOC.cacao[0] : BUOC[tro][i], choi = !nghi || yen, k = yen ? 'cacao' : tro;
  return createPortal(
    <div ref={goc} className={s.goc} style={{ transform: `translate(${Math.round(cho.x)}px, ${Math.round(cho.y) - 60}px)` }} data-cuongmini={choi ? k : 'nghi'}>
      <span className={s.canh} aria-hidden="true">
        {choi && k === 'truot' && <span className={s.bang}><MatBang /></span>}
        {choi && k === 'tuyet' && <span className={s.nguoi} data-an={b.muc === undefined || undefined}><NguoiTuyet muc={b.muc ?? 5} /></span>}
        <span className={s.robot} style={{ transform: `translate(${choi ? b.x : 28}px, 0px) rotate(${choi ? b.nghieng ?? 0 : 0}deg)`, transitionDuration: `${choi ? b.truot ?? 180 : 300}ms` }}>
          <span className={s.lat} style={choi && b.lat ? { transform: 'scaleX(-1)' } : undefined}>{choi ? <CuongMiniRobot size={52} dang={b.dang} khung={b.khung} mu /> : <CuongMiniRobot size={52} mu choi />}</span>
          {choi && k === 'truot' && <span className={s.luoi}><LuoiTruot mot={b.khung === 1} /></span>}
        </span>
        {choi && b.vat === 'bong' && <span key={`b${i}`} className={s.bong}><BongTuyet /></span>}
        {choi && b.vat === 'vun' && <span key={`v${i}`} className={s.vun}><Vun /></span>}
        {choi && k === 'cacao' && !yen && <span className={s.hoi}><i /><i /></span>}
      </span>
      <button type="button" className={s.nut} onClick={() => { setNghi(false); setTro(doiTro); setI(0); }} aria-label={t.ten} title={t.ten} />
      <span className={s.phu}>
        <button type="button" onClick={doiAm} aria-pressed={am} aria-label={am ? t.tat : t.bat} title={am ? t.tat : t.bat}>{am ? <Volume2 size={14} aria-hidden /> : <VolumeX size={14} aria-hidden />}</button>
        <button type="button" onClick={onAn} aria-label={t.an} title={`${t.an}. ${t.daAn}`}><X size={14} aria-hidden /></button>
      </span>
    </div>, cho.host);
}
