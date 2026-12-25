'use client';
/**
 * Ông Noel bay qua trang chủ thì thả một hộp quà cho CuongMini (24/12/2026). Lớp mùa (LopMuaV2) chỉ gắn thành phần này khi đang là lễ Noel, ở trang chủ, hiệu ứng
 * đang bật. Lúc không diễn thì không có vòng lặp nào: chỉ một hẹn giờ khi xe đang bay. Robot lúc diễn là một bản vẽ riêng đặt đúng chỗ con đang đứng
 * (con kia ẩn tạm bằng data-dang-tro, như các trò tuyết), hộp quà gắn vào hai tay của bộ xương nên không bao giờ lệch tay.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { createPortal, flushSync } from 'react-dom';
import { RobotDang } from '@/components/cuongmini/RobotDang';
import { dangCuon } from '@/components/cuongmini/giacQuan';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { coHopThoai, dangSoan, dangXem, timCho, timRobot } from '@/components/cuongmini/loiNhan/timCho';
import { BAT_DUOC, CAT_DI, CHAY_DON, CHO, DQ, KHEP, MO_NAP, THAY, dai, giuaTay, type Buoc, type TenDang } from './dangQua';
import { CAM_MO, CAM_QUA, HopQua, KHUNG_QUA, Nap } from './hopQua';
import type { LoiChuc } from './loiChuc';
import { taoNhip, type NhipCanh } from './nhipCanh';
import { CHO_TOI_DA, chonLoiChuc, conBaoLau, denLuot, docMo, docNem, duongRoi, ghiMo, ghiNem, ranh, type Duong } from './luatQua';
import s from './quaNoel.module.css';

const napMoQua = () => import('./MoQua');
const MoQua = dynamic(() => napMoQua().catch(() => ({ default: () => null })), { ssr: false });
/** thay: trước lúc ném · roi: quà đang rơi · om: ôm quà chờ bấm · chan: quà nằm cạnh chân, robot thật đã trở lại · mo: đang mở, đang xem thiệp · ket: tan cảnh */
type Pha = 'thay' | 'roi' | 'om' | 'chan' | 'mo' | 'ket';
interface Cho { nut: HTMLElement; cha: HTMLElement; trai: number; tren: number; rong: number }
/** Các dáng lúc ôm quà chờ: nhích 11 lần một giây như robot nhỏ thường ngày là đủ, nhẹ máy; lúc bắt quà, mở quà mới cần mượt. */
const CHO_NHE = new Set<TenDang>(CHO.map((x) => x[0]));
const SAO = '<svg viewBox="-10 -10 20 20" width="15" height="15"><path d="M0 -9 Q1.4 -1.4 9 0 Q1.4 1.4 0 9 Q-1.4 1.4 -9 0 Q-1.4 -1.4 0 -9z" fill="#ffc23d"/></svg>';
const rongQua = (k: number) => KHUNG_QUA.w * k; const goc0 = `${-KHUNG_QUA.x / KHUNG_QUA.w * 100}% ${-KHUNG_QUA.y / KHUNG_QUA.h * 100}%`;
const Hinh = ({ k, nap }: { k: number; nap?: boolean }) => <svg viewBox={`${KHUNG_QUA.x} ${KHUNG_QUA.y} ${KHUNG_QUA.w} ${KHUNG_QUA.h}`} width={rongQua(k)} height={KHUNG_QUA.h * k} aria-hidden="true">{nap ? <Nap /> : <HopQua />}</svg>;

/** Vệt sao nhỏ theo sau hộp quà: gắn một lần, sau đó chỉ đổi transform và opacity theo đồng hồ chung. Trả hàm đặt sao ở giây `t`, và hàm dọn. */
const SO_SAO = 9, SONG_SAO = 0.85;
function vetSao(goc: HTMLElement, d: Duong) {
  const lop = document.createElement('span'); lop.setAttribute('aria-hidden', 'true'); lop.innerHTML = `<span class="${s.sao}" style="opacity:0">${SAO}</span>`.repeat(SO_SAO); goc.prepend(lop);
  const ds = [...lop.children].map((e, i) => { const luc = (d.T * i) / (SO_SAO + 0.5) + 0.03, p = d.tai(luc); return { e: e as HTMLElement, luc, x: p.x - 7.5 + [-9, 7, -2][i % 3], y: p.y - 20, k: 0.7 + ((i * 2) % 3) * 0.28, xong: false }; });
  return { dat: (t: number) => { let con = false; for (const o of ds) { if (o.xong) continue; con = true; const u = (t - o.luc) / SONG_SAO; if (u < 0) continue; if (u >= 1) { o.xong = true; o.e.style.opacity = '0'; continue; } const v = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75; o.e.style.opacity = (0.95 * v).toFixed(2); o.e.style.transform = `translate(${o.x.toFixed(1)}px, ${(o.y + 15 * Math.max(0, u - 0.25)).toFixed(1)}px) scale(${(o.k * (0.3 + 0.7 * v)).toFixed(2)}) rotate(${Math.round(50 * u)}deg)`; } return con; }, don: () => lop.remove() };
}
const datHop = (e: HTMLElement, d: Duong, t: number) => { const p = d.tai(t); e.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.xoay.toFixed(1)}deg) scale(${p.ti.toFixed(3)})`; };

export default function QuaNoel({ xe, en, toi, tinh, giu }: { /** khác 0 = xe đang bay, đổi số là chuyến mới */ xe: number; en: boolean; toi: boolean; /** giảm chuyển động: không ném, chỉ hiện robot ôm quà đứng yên */ tinh: boolean; /** giữ sân khấu của robot trong lúc diễn */ giu: (v: boolean) => void }) {
  const u = `qn${useId().replace(/:/g, '')}`; const ban = useNutNoiStore((x) => x.ban), banRef = useRef(ban); banRef.current = ban;
  const [cho, setCho] = useState<Cho | null>(null), [pha, setPha0] = useState<Pha>('thay'), [b, setB] = useState<{ ten: TenDang; ms: number }>({ ten: 'dung', ms: 0 }), [daBat, setDaBat] = useState(false), [moi, setMoi] = useState(false), [mo, setMo] = useState<{ x: number; y: number; tren: number; loi: LoiChuc } | null>(null);
  const goc = useRef<HTMLDivElement>(null), hopRef = useRef<HTMLSpanElement>(null), napRef = useRef<HTMLSpanElement>(null), nutRef = useRef<HTMLButtonElement>(null), diRef = useRef<HTMLDivElement>(null), nhip = useRef<NhipCanh | null>(null), choRef = useRef<Cho | null>(null), phaRef = useRef<Pha>('thay'); choRef.current = cho;
  const setPha = useCallback((p: Pha) => { phaRef.current = p; setPha0(p); }, []);
  /* Hai loại hẹn giờ: `day` là chuỗi dáng đang diễn (diễn chuỗi mới thì bỏ chuỗi cũ), `phu` là mọi việc còn lại. */
  const day = useRef(0), phu = useRef(new Set<number>());
  const hen = useCallback((f: () => void, ms: number) => { const h = window.setTimeout(() => { phu.current.delete(h); f(); }, ms); phu.current.add(h); return h; }, []);
  const boHen = useCallback(() => { window.clearTimeout(day.current); phu.current.forEach((h) => window.clearTimeout(h)); phu.current.clear(); }, []);
  const vach = useCallback((d: number) => nhip.current?.vach(d) ?? d, []);
  /** Việc đang nhích theo đồng hồ chung: dời chỗ robot, hộp quà rơi, vệt sao. Việc nào xong thì tự rời; hết việc là đồng hồ dừng. */
  const viec = useRef(new Map<string, (nay: number) => boolean>()), kim = useRef(0);
  const nhich = useCallback((ten: string, f: (nay: number) => boolean) => { viec.current.set(ten, f); if (kim.current) return; const lap = () => { kim.current = 0; const nay = performance.now(); for (const [k, g] of [...viec.current]) if (viec.current.get(k) === g && !g(nay) && viec.current.get(k) === g) viec.current.delete(k); if (viec.current.size && !kim.current) kim.current = window.setTimeout(lap, vach(9)); }; kim.current = window.setTimeout(lap, vach(4)); }, [vach]);
  const dungNhich = useCallback(() => { window.clearTimeout(kim.current); kim.current = 0; viec.current.clear(); sao.current?.(); sao.current = null; }, []);
  const thaXe = useCallback(() => { nhip.current?.tra(); nhip.current = null; }, []);
  /** Robot bước ngang: đi đều từ chỗ đang đứng. */
  const cho0 = useRef(0), sao = useRef<(() => void) | null>(null);
  const buocNgang = useCallback((x: number, ms: number) => { const tu = cho0.current, dau = performance.now(); if (Math.abs(x - tu) < 0.1) return; nhich('di', (nay) => { const u = ms ? Math.min(1, (nay - dau) / ms) : 1; cho0.current = tu + (x - tu) * u; if (diRef.current) diRef.current.style.transform = u >= 1 && !x ? '' : `translateX(${((cho0.current * (choRef.current?.rong ?? 84)) / 168).toFixed(1)}px)`; return u < 1; }); }, [nhich]);
  const chay = useCallback((ds: readonly Buoc[], xong?: () => void) => { window.clearTimeout(day.current); let i = 0; const buoc = () => { if (i >= ds.length) { xong?.(); return; } const [ten, ms, dung, x = 0] = ds[i]; i += 1; setB({ ten, ms }); buocNgang(x, ms); day.current = window.setTimeout(buoc, nhip.current?.gan(ms + dung) ?? ms + dung); }; buoc(); }, [buocNgang]);

  /** Trả lại robot thật và sân khấu. */
  const doi = useCallback((v: boolean) => { for (const t of ['data-dang-tro', 'data-nhan-qua']) choRef.current?.nut.toggleAttribute(t, v); giu(v); }, [giu]), tra = useCallback(() => doi(false), [doi]);
  const het = useCallback(() => { boHen(); dungNhich(); thaXe(); tra(); setPha('ket'); hen(() => { setCho(null); setMo(null); setDaBat(false); setMoi(false); }, 260); }, [boHen, dungNhich, thaXe, tra, setPha, hen]);
  /** Đặt quà cạnh chân rồi thôi. Hộp vẫn nằm đó, bấm lúc nào cũng mở được. */
  const cat = useCallback((ngay: boolean) => { boHen(); setMoi(false); const xong = () => { tra(); setPha('chan'); }; if (ngay || tinh) xong(); else chay(CAT_DI, xong); }, [boHen, tra, setPha, chay, tinh]);
  const omCho = useCallback(() => {
    const thay = () => { const r = choRef.current?.nut.getBoundingClientRect(); return !!r && r.width > 0 && r.bottom > 60 && r.top < window.innerHeight && document.visibilityState !== 'hidden'; };
    thaXe(); /* từ đây chỉ còn robot thỉnh thoảng nhích, theo vạch của robot nhỏ */ const lap = () => { if (thay()) chay(CHO, lap); else chay([['om', 0, 2000]], lap); }; lap();
  }, [chay, thaXe]);
  /** Quà đã nằm trong tay. `nhanh`: bỏ qua phần mừng (vừa cuộn trang, vừa đổi tab). */
  const cam = useCallback((nhanh: boolean) => {
    boHen(); setPha('om'); void napMoQua().catch(() => undefined); hen(() => cat(false), CHO_TOI_DA); if (tinh) { setB({ ten: 'omMoi', ms: 0 }); setMoi(true); hen(() => setMoi(false), 9000); return; }
    if (nhanh) { omCho(); return; } chay(BAT_DUOC, omCho); hen(() => setMoi(true), dai(BAT_DUOC) - 1750); hen(() => setMoi(false), dai(BAT_DUOC) + 7500);
  }, [boHen, setPha, hen, cat, tinh, omCho, chay]);
  const dat = useCallback((p: Pha): boolean => {
    const r = timRobot(), nut = r?.el as HTMLElement | undefined, cha = nut?.parentElement, hinh = nut?.querySelector(':scope > .cmr')?.getBoundingClientRect(); if (!r || r.canh || !nut || !cha || !hinh || hinh.width < 20) return false;
    const c = cha.getBoundingClientRect(); choRef.current = { nut, cha, trai: hinh.left - c.left, tren: hinh.top - c.top, rong: hinh.width }; setCho(choRef.current); setPha(p); setDaBat(false); setMo(null); setB({ ten: 'dung', ms: 0 }); cho0.current = 0; thaXe(); if (p === 'thay') { const n = taoNhip(document.querySelector('[data-xe-noel]')); nhip.current = n; nhich('xe', n.xe); } doi(true); return true;
  }, [doi, setPha, thaXe, nhich]);
  const dangRanh = useCallback(() => ranh({ an: document.visibilityState === 'hidden', ban: banRef.current, cuon: dangCuon(), go: dangSoan(), hopThoai: coHopThoai(), video: dangXem(), coRobot: !!timRobot() }), []);

  /** Quà rời xe. Đo lại chỗ xe và chỗ robot đúng lúc này. */
  const nem = useCallback(() => {
    const e = document.querySelector('[data-xe-noel]')?.getBoundingClientRect(), g = goc.current?.getBoundingClientRect(), c = choRef.current; if (!e || !g || !c || !dangRanh()) { het(); return; }
    ghiNem(); const k = c.rong / 168, [tx, ty] = giuaTay('chup'), d = duongRoi(e.left + e.width * 0.2 - g.left, e.top + e.height * 0.34 - g.top, tx * k, ty * k);
    flushSync(() => setPha('roi')); chay(CHAY_DON); const h = hopRef.current; if (!h || !goc.current) { cam(true); return; }
    nhip.current?.day('roi'); datHop(h, d, 0); const v = vetSao(goc.current, d), dau = performance.now(); sao.current = v.don; hen(() => { if (phaRef.current === 'roi') chay([KHEP]); }, vach(d.T * 1000 - KHEP[1] - 35));
    nhich('sao', (nay) => { const con = v.dat((nay - dau) / 1000); if (!con) { v.don(); sao.current = null; } return con; });
    nhich('hop', (nay) => { const t = (nay - dau) / 1000; if (t < d.T) { datHop(h, d, t); return true; } nhip.current?.day('mung'); if (phaRef.current === 'roi') flushSync(() => cam(false)); return false; });
  }, [het, setPha, chay, cam, dangRanh, hen, nhich, vach]);

  /* Xe vừa cất cánh: tính lúc xe tới đúng chỗ thả, trừ đi đoạn CuongMini ngước nhìn và vẫy. Đang cuộn thì xe đứng lại nên phải xem lại chỗ xe, không tin đồng hồ. */
  useEffect(() => {
    if (!xe || tinh || (choRef.current && phaRef.current !== 'ket') || !denLuot({ daNem: docNem(), conHop: false, ngau: Math.random() })) return undefined; let h = 0; const giay = window.innerWidth < 700 ? 10 : 15;
    const xet = () => {
      const e = document.querySelector('[data-xe-noel]')?.getBoundingClientRect(), r = timRobot(); if (!e) return; const lai = (ms: number) => { h = window.setTimeout(xet, ms); }; if (!r || !e.width) { lai(400); return; }
      const w = window.innerWidth, x1 = r.o.left + r.o.width * 0.5, y1 = r.o.top + r.o.height * 0.7, T = duongRoi(0, e.top + e.height * 0.34, 0, y1).T, xNem = x1 - ((w + 300) / giay) * T * 1.1, con = conBaoLau(e.left, e.width * 0.2, xNem, w, giay) - dai(THAY);
      if (con > 90) { lai(Math.min(con - 40, 1200)); return; } if (con < -900) return; if (!dangRanh()) { lai(150); return; } if (dat('thay')) chay(THAY, nem);
    };
    h = window.setTimeout(xet, 120); return () => window.clearTimeout(h);
  }, [xe, tinh, dangRanh, dat, chay, nem]);
  /* Giảm chuyển động: không có xe, không ném. Một lần mỗi phiên, robot hiện ra đã ôm sẵn quà. */
  useEffect(() => { if (!tinh || docNem() > 0) return undefined; let h = 0; const xet = () => { if (dangRanh() && dat('om')) { ghiNem(); cam(true); } else h = window.setTimeout(xet, 3000); }; h = window.setTimeout(xet, 12_000); return () => window.clearTimeout(h); }, [tinh, dangRanh, dat, cam]);

  /** Bị cắt ngang giữa lúc diễn: quà chưa rời xe thì thôi, đang rơi thì cho vào tay luôn. */
  const catNgang = useCallback(() => { const p = phaRef.current; if (!choRef.current) return; if (p === 'thay') het(); else if (p === 'roi') cam(true); }, [het, cam]);
  const dien = !!cho && (pha === 'thay' || pha === 'roi');
  useEffect(() => { if (!dien) return undefined; const y0 = window.scrollY; const cuon = () => { if (Math.abs(window.scrollY - y0) > 70) catNgang(); }, an = () => { if (document.visibilityState === 'hidden') catNgang(); }; window.addEventListener('scroll', cuon, { passive: true }); window.addEventListener('resize', catNgang); document.addEventListener('visibilitychange', an); return () => { window.removeEventListener('scroll', cuon); window.removeEventListener('resize', catNgang); document.removeEventListener('visibilitychange', an); }; }, [dien, catNgang]);
  /* Mở khung chat (bằng bàn phím, hay ở chỗ khác) thì nhường ngay. */
  useEffect(() => { if (!ban || !choRef.current) return; const p = phaRef.current; if (p === 'thay' || p === 'mo') het(); else if (p === 'roi' || p === 'om') cat(true); }, [ban, het, cat]);
  useEffect(() => () => { boHen(); dungNhich(); thaXe(); if (choRef.current && phaRef.current !== 'chan') tra(); }, [boHen, dungNhich, thaXe, tra]);
  /* Trang vẽ lại chỗ đứng, hay robot chuyển nút: khung chứa không còn trên trang thì dọn. */
  useEffect(() => { if (cho && !cho.cha.isConnected) het(); });

  const moQua = useCallback(async () => {
    const c = choRef.current; if (!c || (phaRef.current !== 'om' && phaRef.current !== 'chan')) return; boHen(); setMoi(false); const { LOI_CHUC } = await import('./loiChuc').catch(() => ({ LOI_CHUC: null })); if (!LOI_CHUC || !choRef.current) { het(); return; }
    const i = chonLoiChuc(LOI_CHUC.length, docMo().gap); ghiMo(i, LOI_CHUC.length); doi(true); setPha('mo');
    const bat = () => { const g = goc.current?.getBoundingClientRect(), k = c.rong / 168; setDaBat(true); setMo({ x: (g?.left ?? 0) + 84 * k, y: (g?.top ?? 0) + 126 * k, tren: (g?.top ?? 0) - 12 * k, loi: LOI_CHUC[i] }); };
    if (tinh) { setB({ ten: 'ngam', ms: 0 }); bat(); return; }
    const lap = () => chay([['ngam', 380, 1900], ['ngam2', 380, 1900]], lap); chay(MO_NAP, lap); hen(bat, MO_NAP[0][1] + MO_NAP[0][2]);
  }, [boHen, doi, setPha, tinh, chay, hen, het]);
  /* Nắp bật lên, xoay một vòng rồi mờ đi. */
  useEffect(() => { const e = napRef.current; if (!daBat || !e || tinh) return; const [x, y] = giuaTay('bat'), k = (choRef.current?.rong ?? 84) / 168, c = (dx: number, dy: number, r: number) => `translate(${(x + dx) * k}px, ${(y + dy) * k}px) rotate(${r}deg)`; e.animate([{ opacity: 1, transform: c(0, 0, 0), easing: 'cubic-bezier(.15,.7,.4,1)' }, { opacity: 1, transform: c(46, -128, 150), offset: 0.5, easing: 'cubic-bezier(.5,0,.8,.5)' }, { opacity: 0, transform: c(82, 6, 330) }], { duration: 1150, fill: 'both' }); }, [daBat, tinh]);
  const dongThiep = useCallback(() => { const n = choRef.current?.nut; setMo(null); if (document.activeElement === document.body || document.activeElement?.closest('[data-thiep-noel]')) n?.focus({ preventScroll: true }); if (tinh) { het(); return; } chay([['ngam2', 200, 420]], het); }, [het, chay, tinh]);

  if (!cho) return null; const k = cho.rong / 168, coQua = pha === 'om' || pha === 'mo' || pha === 'ket', robot = pha !== 'chan', nhan = en ? 'Open the gift Santa gave CuongMini' : 'Mở hộp quà ông già Noel tặng CuongMini', [cx, cy] = giuaTay('dat');
  return <>
    {createPortal(
      <div ref={goc} className={s.goc} data-qua-noel={pha} data-ket={pha === 'ket' || undefined} style={{ left: cho.trai, top: cho.tren, width: cho.rong, height: Math.round(cho.rong * 0.98) }}>
        {robot && <div ref={diRef} className={s.di} aria-hidden="true"><span className="cmr" style={{ width: cho.rong, height: Math.round(cho.rong * 0.98) }}><RobotDang size={cho.rong} d={DQ[b.ten]} ms={b.ms} vach={nhip.current ? vach : undefined} u={u} mac="noel" nho={pha === 'om' && CHO_NHE.has(b.ten)} tinh={tinh} cam={coQua && (pha !== 'ket' || daBat) ? (daBat ? CAM_MO : CAM_QUA) : undefined} /></span></div>}
        {pha === 'roi' && <span ref={hopRef} className={`${s.hop} ${s.roi}`} aria-hidden="true" style={{ margin: `${KHUNG_QUA.y * k}px 0 0 ${KHUNG_QUA.x * k}px`, transformOrigin: goc0 }}><Hinh k={k} /></span>}
        {pha === 'chan' && <span className={s.hop} aria-hidden="true" style={{ transform: `translate(${(cx + KHUNG_QUA.x) * k}px, ${(cy + KHUNG_QUA.y) * k}px)` }}><Hinh k={k} /></span>}
        {daBat && !tinh && <span ref={napRef} className={s.nap} aria-hidden="true" style={{ margin: `${KHUNG_QUA.y * k}px 0 0 ${KHUNG_QUA.x * k}px`, transformOrigin: goc0, opacity: 0 }}><Hinh k={k} nap /></span>}
        {pha === 'om' && <button ref={nutRef} type="button" className={s.nut} style={{ left: -4, top: -6, right: -6, bottom: -6 }} onClick={moQua} aria-label={nhan} title={en ? 'Open the gift' : 'Mở quà'} />}
        {pha === 'chan' && <button type="button" className={s.nut} style={{ left: (cx + KHUNG_QUA.x) * k - 2, top: (cy + KHUNG_QUA.y) * k - 5, width: KHUNG_QUA.w * k + 10, height: KHUNG_QUA.h * k + 10, borderRadius: 10 }} onClick={moQua} aria-label={nhan} title={en ? 'Open the gift' : 'Mở quà'} />}
        {moi && pha === 'om' && <Bong en={en} goc={goc} bam={moQua} />}
      </div>, cho.cha)}
    {mo && <MoQua x={mo.x} y={mo.y} tren={mo.tren} loi={mo.loi} en={en} toi={toi} giam={tinh} dong={dongThiep} />}
  </>;
}

const MOI = [['Ông già Noel tặng tụi mình nè! Mở không?', 'Santa left us a gift! Shall we open it?'], ['Quà ông Noel nè, mở không?', 'A gift from Santa! Open it?'], ['Mở quà nha?', 'Open it?']] as const;
/** Bong bóng mời mở, đặt vào chỗ trống quanh robot. Câu dài không có chỗ thì đổi câu ngắn hơn; chật quá thì thôi, đã có hộp quà để bấm. */
function Bong({ en, goc, bam }: { en: boolean; goc: React.RefObject<HTMLDivElement>; bam: () => void }) {
  const ref = useRef<HTMLButtonElement>(null), [c, setC] = useState(0), [o, setO] = useState<{ x: number; y: number; duoi: string } | null>(null), k = en ? 1 : 0;
  useLayoutEffect(() => { const e = ref.current, g = goc.current?.getBoundingClientRect(); if (!e || !g || o) return; const m = timCho(new DOMRect(g.left - 2, g.top - 8, g.width + 6, g.height + 12), e.offsetWidth, e.offsetHeight); if (m) setO({ x: m.x - g.left, y: m.y - g.top, duoi: m.duoi }); else if (c < MOI.length - 1) setC(c + 1); }, [c, o, goc, en]);
  return <button ref={ref} type="button" tabIndex={-1} className={s.bong} data-loi-nhan="" data-hien={o ? '' : undefined} data-gon={c > 0 ? '' : undefined} data-duoi={o?.duoi} style={{ left: o?.x ?? 0, top: o?.y ?? 0 }} onClick={bam}><span role="status">{MOI[c][k]}</span></button>;
}
