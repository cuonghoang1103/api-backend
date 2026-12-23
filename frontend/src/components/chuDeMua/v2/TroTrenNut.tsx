'use client';
/**
 * Trò tuyết trên nút trợ lý nổi (24/12/2026). Trang nào có nút trợ lý thì chỉ có MỘT CuongMini: con trên nút thỉnh thoảng đắp người tuyết,
 * hứng tuyết hoặc trượt một vòng ngắn rồi về, không có con thứ hai ở góc khác. Khung cảnh vẽ vào trong nút và không nhận chuột, nên bấm lúc nào
 * cũng mở được khung chat. Mở khung, đang trả lời, khuất màn hình thì thôi ngay. Trang học và bài thi không nạp lớp mùa nên không có trò nào.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { BUOC, type Tro } from './lichTro';
import { NGHI_NUT, chonTroNut, xNut } from './lichTroNut';
import { BongTuyet, LuoiTruot, MatBang, NguoiTuyet, Vun } from './doVat';
import s from './troTrenNut.module.css';

export default function TroTrenNut({ duong }: { duong: string }) {
  const ban = useNutNoiStore((x) => x.ban); const [nut, datNut] = useState<Element | null>(null);
  const [an, datAn] = useState(false); const [tro, datTro] = useState<Tro | null>(null); const [cu, datCu] = useState<Tro | null>(null); const [i, datI] = useState(0);
  useEffect(() => { datNut(document.querySelector('.cmr-fab')); }, [duong]);
  useEffect(() => { const f = () => datAn(document.visibilityState === 'hidden'); f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const duoc = !!nut && !ban && !an;
  useEffect(() => {
    if (!duoc) { datTro(null); return undefined; } if (tro) return undefined;
    const [it, them] = cu ? NGHI_NUT.giua : NGHI_NUT.dau;
    const h = setTimeout(() => { const m = chonTroNut(cu); datCu(m); datI(0); datTro(m); }, it + Math.random() * them); return () => clearTimeout(h);
  }, [duoc, tro, cu]);
  useEffect(() => {
    if (!tro) return undefined;
    const h = setTimeout(() => { if (i + 1 < BUOC[tro].length) datI(i + 1); else datTro(null); }, BUOC[tro][i].ms); return () => clearTimeout(h);
  }, [tro, i]);
  const dien = !!(duoc && tro);
  useEffect(() => { if (!nut || !dien) return undefined; nut.setAttribute('data-dang-tro', ''); return () => nut.removeAttribute('data-dang-tro'); }, [nut, dien]);
  if (!nut || !dien || !tro) return null;
  const b = BUOC[tro][i];
  return createPortal(
    <span className={s.canh} data-tro-nut={tro} aria-hidden="true">
      {tro === 'truot' && <span className={s.bang}><MatBang /></span>}
      {tro === 'tuyet' && <span className={s.nguoi} data-an={b.muc === undefined || undefined}><NguoiTuyet muc={b.muc ?? 5} /></span>}
      <span className={s.robot} style={{ transform: `translate(${xNut(tro, b.x)}px, 0px) rotate(${b.nghieng ?? 0}deg)`, transitionDuration: `${b.truot ?? 180}ms` }}>
        <span className={s.lat} style={b.lat ? { transform: 'scaleX(-1)' } : undefined}><CuongMiniRobot size={52} dang={b.dang} khung={b.khung} mu /></span>
        {tro === 'truot' && <span className={s.luoi}><LuoiTruot mot={b.khung === 1} /></span>}
      </span>
      {b.vat === 'bong' && <span key={`b${i}`} className={s.bong}><BongTuyet /></span>}
      {b.vat === 'vun' && <span key={`v${i}`} className={s.vun}><Vun /></span>}
    </span>, nut);
}
