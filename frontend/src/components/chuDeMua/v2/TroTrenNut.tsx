'use client';
/**
 * Trò trên nút trợ lý (24/12/2026): mùa đông ném cầu tuyết, đắp người tuyết, trượt băng, hứng tuyết; mùa và lễ khác chơi trò của mình (boLe.ts) và ném
 * lá, hoa hay kẹo. Lịch do dieuKhienRobot.ts giữ chung với việc lúc
 * rảnh của robot, ở đây chỉ có cảnh. Cảnh vẽ vào trong nút và không nhận chuột, nên bấm lúc nào cũng mở được khung chat.
 * Mở khung, đang trả lời, khuất màn hình thì thôi ngay. Trang học và bài thi không nạp lớp mùa nên không có trò nào.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { datTroNgoai } from '@/components/cuongmini/dieuKhienRobot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { TRO_NUT, buocNut, daiTro, gocVo, lechCanh, xNut, type TroNut } from './lichTroNut';
import { CanhDien } from './CanhDien';
import { BUOC } from './lichTro';
import { anhNem, type VatLieu } from './veDong';
import type { Bo } from './boLe';
import { BongTuyet, LuoiTruot, MatBang, NguoiTuyet, Vun } from './doVat';
import s from './troTrenNut.module.css';

/** Quả cầu bay theo đường cong tới góc màn, vỡ thành mảng tuyết, trượt xuống rồi tan. Ba thẻ trong lớp riêng, tự dọn khi xong. */
function nemCau(nut: Element, vl: VatLieu | null) {
  const b = nut.getBoundingClientRect(); const w = window.innerWidth; const h = window.innerHeight; if (b.bottom < 0 || b.top > h) return;
  const x0 = b.left + b.width * 0.3; const y0 = b.top + b.height * 0.3; const thanh = document.querySelector('.app-top-nav')?.getBoundingClientRect().bottom ?? 0; const [x1, y1] = gocVo(x0, y0, w, h, Math.max(0, thanh));
  const lop = document.createElement('div'); lop.className = s.troi; lop.setAttribute('aria-hidden', 'true'); lop.dataset.lopMua = 'cau-tuyet';
  lop.innerHTML = `<span class="${s.ngang}"><span class="${s.doc}"><i class="${s.cau}"></i></span></span><span class="${s.vo}"><svg viewBox="0 0 80 80" width="80" height="80"><path d="M40 12c6 0 7 7 12 7s8-4 12 0-1 9 2 13 9 4 8 10-9 5-11 10 3 10-2 13-9-2-14 0-6 8-12 6-4-9-9-11-11 1-14-4 3-9 1-14-7-7-5-12 9-3 13-6 3-10 8-12 7 3 11 0z" fill="#fff" stroke="#bcd2f2" stroke-width="1.5"/><circle cx="12" cy="18" r="3" fill="#fff" stroke="#bcd2f2"/><circle cx="68" cy="14" r="2.4" fill="#fff" stroke="#bcd2f2"/><circle cx="70" cy="66" r="3.2" fill="#fff" stroke="#bcd2f2"/><circle cx="14" cy="64" r="2.4" fill="#fff" stroke="#bcd2f2"/></svg></span>`;
  if (vl) { const a = anhNem(vl); lop.querySelector(`.${s.cau}`)!.replaceWith(a.qua); lop.children[1].replaceChildren(a.vo); }
  const ngang = lop.children[0] as HTMLElement; const doc = ngang.children[0] as HTMLElement; const vo = lop.children[1] as HTMLElement; document.body.appendChild(lop);
  const T = 900; const dinh = Math.min(y0, y1) - Math.min(160, h * 0.18); const o = { duration: T, fill: 'both' as const };
  ngang.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { ...o, easing: 'linear' });
  doc.animate([{ transform: `translateY(${y0}px)`, easing: 'cubic-bezier(.2,.6,.4,1)' }, { transform: `translateY(${dinh}px)`, offset: 0.45, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translateY(${y1}px)` }], o);
  ngang.animate([{ opacity: 1 }, { opacity: 1, offset: 0.98 }, { opacity: 0 }], o);
  vo.animate([{ opacity: 0, transform: `translate(${x1 - 40}px, ${y1 - 40}px) scale(.2)` }, { opacity: 1, transform: `translate(${x1 - 40}px, ${y1 - 40}px) scale(1)`, offset: 0.08 }, { opacity: 0.95, transform: `translate(${x1 - 40}px, ${y1 - 34}px) scale(1.02)`, offset: 0.55 }, { opacity: 0, transform: `translate(${x1 - 40}px, ${y1 - 14}px) scale(.96)` }], { duration: 2600, delay: T - 20, fill: 'both' }).onfinish = () => lop.remove();
  window.setTimeout(() => lop.remove(), T + 3400);
}

/** Thứ đang cầm trong tay lúc lấy đà. */
function AnhTay({ vl }: { vl: VatLieu }) { const r = useRef<HTMLSpanElement>(null); useEffect(() => { r.current?.replaceChildren(anhNem(vl).qua); }, [vl]); return <span ref={r} className={s.tay} />; }

export default function TroTrenNut({ duong, bo }: { duong: string; bo: Bo }) {
  const vl = bo.dong === 'tuyet' ? null : bo.dong;
  const ban = useNutNoiStore((x) => x.ban); const choTrang = useNutNoiStore((x) => x.choTrang); const [nut, datNut] = useState<Element | null>(null);
  const [tro, datTro] = useState<TroNut | null>(null); const [i, datI] = useState(0);
  useEffect(() => { const h = window.setTimeout(() => datNut(document.querySelector(choTrang ? '.cm-cho-nut' : '.ai-robot-fab .cmr-fab')), 60); return () => window.clearTimeout(h); }, [duong, choTrang]);
  useEffect(() => {
    if (!nut || ban) { datTro(null); return undefined; }
    datTroNgoai({ ds: bo.dong === 'tuyet' ? TRO_NUT : vl ? ['nem', ...bo.troNut] : bo.troNut, choi: (t) => { datI(0); datTro(t as TroNut); return daiTro(t as TroNut); }, thoi: () => datTro(null) });
    return () => { datTroNgoai(null); datTro(null); };
  }, [nut, ban, vl, bo]);
  useEffect(() => {
    if (!tro || !nut) return undefined; const ds = buocNut(tro); if (ds[i].vat === 'nem') nemCau(nut, vl);
    const h = window.setTimeout(() => { if (i + 1 < ds.length) datI(i + 1); else datTro(null); }, ds[i].ms); return () => window.clearTimeout(h);
  }, [tro, i, nut, vl]);
  const dien = !!(nut && tro);
  useEffect(() => { if (!nut || !dien) return undefined; nut.setAttribute('data-dang-tro', ''); return () => nut.removeAttribute('data-dang-tro'); }, [nut, dien]);
  if (!nut || !tro) return null;
  const b = buocNut(tro)[i];
  if (bo.dong !== 'tuyet' && tro !== 'nem') return createPortal(<span className={s.canh} data-tro-nut={tro} aria-hidden="true"><span className={s.rong} style={{ left: lechCanh(tro) }}><CanhDien tro={tro} b={BUOC[tro][i]} i={i} /></span></span>, nut);
  return createPortal(
    <span className={s.canh} data-tro-nut={tro} aria-hidden="true">
      {tro === 'truot' && <span className={s.bang}><MatBang /></span>}
      {tro === 'tuyet' && <span className={s.nguoi} data-an={b.muc === undefined || undefined}><NguoiTuyet muc={b.muc ?? 5} /></span>}
      <span className={s.robot} style={{ transform: `translate(${xNut(tro, b.x)}px, 0px) rotate(${b.nghieng ?? 0}deg)`, transitionDuration: `${b.truot ?? 180}ms` }}>
        <span className={s.lat} style={b.lat ? { transform: 'scaleX(-1)' } : undefined}><CuongMiniRobot size={52} dang={b.dang} khung={b.khung} mu={!vl} />{vl && tro === 'nem' && b.khung === 0 && <AnhTay vl={vl} />}</span>
        {tro === 'truot' && <span className={s.luoi}><LuoiTruot mot={b.khung === 1} /></span>}
      </span>
      {b.vat === 'bong' && <span key={`b${i}`} className={s.bong}><BongTuyet /></span>}
      {b.vat === 'vun' && <span key={`v${i}`} className={s.vun}><Vun /></span>}
    </span>, nut);
}
