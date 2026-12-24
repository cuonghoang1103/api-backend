'use client';

/**
 * CuongMini ở con phố: đứng dưới lòng đường, đi tới tiệm đang được rê hoặc chạm, nói một câu tiếng Anh, và khi bấm vào học thì chạy vào đúng cửa tiệm đó.
 *
 * Đi mà không trượt: chỉ đổi chỗ ĐÚNG lúc đổi khung chân (mỗi khung nửa sải), hoặc lúc hai chân đang rời đất. Mọi chuyển động là transform và opacity,
 * chạy bằng Web Animations nên trang vẫn mượt trong lúc trang học đang được dựng. Toạ độ cửa: vaoCua.ts.
 * Máy yếu (mucMay.ts › 'nhe', cùng cờ với robot và lớp mùa): không đi bộ dọc phố, không phóng khung hình; cảnh vào cửa vẫn có.
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import CuongMiniRobot, { type CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';
import { docMuc } from '@/components/cuongmini/mucMay';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { CUA, mocVaoCua } from './vaoCua';
import s from './pho.module.css';

/** Một khung chân đi nửa sải: 14 đơn vị của khung vẽ 168 (hai bàn chân cách nhau 28). */
const NUA_SAI = 14 / 168; const KHUNG_MS = 88; const DOI_MS = 70; const DAY_CHAN = 0.945; const DI_TOI_DA = 12; const NHAY_MS = 270; const CHAM_DAT = 0.24;
const NHAY: Keyframe[] = [{ transform: 'scale(1.09,.88)', offset: 0 }, { transform: 'scale(1.05,.93)', offset: 0.12 }, { transform: 'scale(.97,1.04)', offset: CHAM_DAT, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: 'translateY(-17%) scale(1)', offset: 0.62, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'scale(1.09,.88)', offset: 1 }];
export interface TayNam { diToi: (code: MaTieng, xong?: () => void) => void; vaoCua: (code: MaTieng, chuyenTrang: () => void) => boolean; ve: () => void }
const cho = (ms: number, f: () => void) => window.setTimeout(f, ms);
const giam = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const SanKhau = forwardRef<TayNam, { co: number; mat: CamXucCuongMini; dangNoi: boolean; ten: string; onBam: () => void; onBen: (ben: 'trai' | 'phai', x: number) => void; onDi: (di: boolean) => void; onMo: (code: MaTieng | null) => void }>(function SanKhau({ co, mat, dangNoi, ten, onBam, onBen, onDi, onMo }, ref) {
  const vien = useRef<HTMLDivElement>(null); const nhun = useRef<HTMLSpanElement>(null); const x = useRef(0); const [che, datChe] = useState<'dung' | 'di'>('dung'); const [vay, datVay] = useState<'vay' | null>(null); const [khung, datKhung] = useState(0);
  const hen = useRef<number[]>([]); const dangVao = useRef<{ chuyen: () => void; hoatHinh: Animation[] } | null>(null); const viec = useRef<Animation[]>([]);
  const san = () => vien.current!.parentElement!;
  const dat = useCallback((nx: number) => { x.current = nx; const v = vien.current; if (v) v.style.transform = `translate3d(${nx}px,0,0)`; }, []);
  /** Đang đi dở mà đổi hướng: đứng lại đúng chỗ đang thấy. */
  const dungLai = useCallback(() => { hen.current.forEach(clearTimeout); hen.current = []; const v = vien.current; if (v && viec.current.length) { const m = new DOMMatrixReadOnly(getComputedStyle(v).transform); viec.current.forEach((a) => a.cancel()); viec.current = []; dat(m.m41); } }, [dat]);
  const giuaTiem = (code: MaTieng) => { const o = san().querySelector<HTMLElement>(`[data-tiem="${code}"]`); if (!o) return null; const a = o.getBoundingClientRect(); const b = san().getBoundingClientRect(); return { l: a.left - b.left, t: a.top - b.top, w: a.width, h: (a.width * 5.4) / 4 }; };

  const diToi = useCallback((code: MaTieng, xong?: () => void) => {
    const g = giuaTiem(code); const v = vien.current; if (!g || !v || dangVao.current) return; dungLai(); const rong = san().clientWidth;
    // Màn hẹp: phố cuộn ngang, robot đứng yên một bên; chỉ quay lại nói.
    if (rong < 760) { xong?.(); return; }
    const dich = Math.max(8, Math.min(rong - co - 8, g.l + g.w * 0.16)); const xa = dich - x.current; const buoc = Math.round(Math.abs(xa) / (co * NUA_SAI)); onBen(dich + co + 410 > rong ? 'trai' : 'phai', dich);
    if (buoc < 2 || giam() || docMuc() === 'nhe') { dat(dich); datChe('dung'); onDi(false); xong?.(); return; }
    onDi(true); v.dataset.huong = xa < 0 ? 'trai' : 'phai'; const x0 = x.current; let a: Animation;
    if (buoc <= DI_TOI_DA) { // Bước đi: robot chuyển chân mềm trong DOI_MS (cùng đường cong với RobotKhop), thân dời đúng quãng của bàn chân đang chạm đất rồi nghỉ tới khung sau.
      const kf: Keyframe[] = []; for (let i = 0; i < buoc; i += 1) { const den = `translate3d(${x0 + (xa * (i + 1)) / buoc}px,0,0)`; kf.push({ transform: `translate3d(${x0 + (xa * i) / buoc}px,0,0)`, offset: i / buoc, easing: 'cubic-bezier(.5,1,.89,1)' }, { transform: den, offset: (i + DOI_MS / KHUNG_MS) / buoc }); } kf.push({ transform: `translate3d(${dich}px,0,0)`, offset: 1 });
      datKhung(1); datChe('di'); a = v.animate(kf, { duration: buoc * KHUNG_MS, fill: 'forwards' }); let k = 1; const nhip = window.setInterval(() => { k += 1; if (k <= buoc) datKhung(k % 4); }, KHUNG_MS); hen.current.push(nhip); viec.current = [a]; } else {
      // Xa thì nhảy chân sáo: chạm đất thì đứng yên một nhịp, chỉ dời chỗ lúc đang ở trên không.
      const n = Math.max(2, Math.round(Math.abs(xa) / (co * 1.05))); const kf: Keyframe[] = []; for (let i = 0; i < n; i += 1) { const o = `translate3d(${x0 + (xa * i) / n}px,0,0)`; kf.push({ transform: o, offset: i / n }, { transform: o, offset: (i + CHAM_DAT) / n }); } kf.push({ transform: `translate3d(${dich}px,0,0)`, offset: 1 });
      datChe('dung'); a = v.animate(kf, { duration: n * NHAY_MS, fill: 'forwards' }); const b = nhun.current?.animate(NHAY, { duration: NHAY_MS, iterations: n }); viec.current = b ? [a, b] : [a];
    }
    a.onfinish = () => { hen.current.forEach(clearInterval); hen.current = []; dat(dich); viec.current.forEach((y) => y.cancel()); viec.current = []; datChe('dung'); onDi(false); xong?.(); };
  }, [co, dat, dungLai, onBen, onDi]);

  const ve = useCallback(() => { const d = dangVao.current; dangVao.current = null; hen.current.forEach(clearTimeout); hen.current = []; d?.hoatHinh.forEach((a) => a.cancel()); viec.current.forEach((a) => a.cancel()); viec.current = []; const v = vien.current; if (v) { v.style.transform = `translate3d(${x.current}px,0,0)`; delete v.dataset.truoc; } datVay(null); datChe('dung'); onDi(false); onMo(null); }, [onDi, onMo]);

  const vaoCua = useCallback((code: MaTieng, chuyenTrang: () => void): boolean => {
    const v = vien.current; const cua = CUA[code]; if (dangVao.current) { const c = dangVao.current.chuyen; c(); return true; } dungLai(); const g = giuaTiem(code); if (!g || !v || giam()) return false; const S = san();
    let daChuyen = false; const chuyen = () => { if (daChuyen) return; daChuyen = true; chuyenTrang(); }; const hh: Animation[] = []; dangVao.current = { chuyen, hoatHinh: hh };
    const diem = v.getBoundingClientRect(); const goc = S.getBoundingClientRect(); const chanY = diem.top - goc.top + co * 0.98 * DAY_CHAN; const chanX = x.current + co / 2;
    const dx = g.l + (g.w * cua.chan[0]) / 100 - chanX; const dy = g.t + (g.h * cua.chan[1]) / 100 - chanY; const tl = (g.w * cua.rong) / 100 / co; const m = mocVaoCua(Math.hypot(dx, dy)); const lay = (q: string) => S.querySelector<HTMLElement>(`[data-tiem="${code}"] [data-viec="${q}"]`);
    onDi(true); onMo(code); datChe('dung'); datVay('vay'); /* bay lên là bắt đầu vẫy, tới cửa thì tay đang giơ cao */ v.dataset.truoc = '';
    // 1. Một cú nhảy dài tới trước cửa: co chân, bay vòng cung, tiếp đất hơi lún.
    const o = `translate3d(${x.current}px,0,0)`; const cao = Math.min(90, 34 + Math.abs(dx) * 0.12); const den = (k: number) => `translate3d(${x.current + dx * k}px,${dy * k}px,0) scale(${1 + (tl - 1) * k})`;
    hh.push(v.animate([{ transform: o, offset: 0 }, { transform: o, offset: 0.14 }, { transform: den(1), offset: 1 }], { duration: m.bay, fill: 'forwards' }));
    if (nhun.current) hh.push(nhun.current.animate([{ transform: 'scale(1)', offset: 0 }, { transform: 'scale(1.1,.86)', offset: 0.07 }, { transform: 'scale(.95,1.06)', offset: 0.11, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translateY(${-cao}px) scale(1)`, offset: 0.42, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'scale(.98,1.03)', offset: 0.78 }, { transform: 'scale(1.1,.87)', offset: 0.86 }, { transform: 'scale(1)', offset: 1 }], { duration: m.bay / 0.78 }));
    // Các lớp của cửa được React vẽ ngay sau lệnh onMo; chờ một khung hình rồi mới diễn.
    requestAnimationFrame(() => {
      if (!dangVao.current) return; const [mo0, mo1] = m.moCua; const mem = { duration: mo1, delay: mo0, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' } as const; const chay = (q: string, kf: Keyframe[], t: KeyframeAnimationOptions = mem) => { const e = lay(q); if (e) hh.push(e.animate(kf, t)); };
      chay('canh', [{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(-74deg)' }]); if (code === 'en') chay('giay', [{ transform: 'perspective(900px) rotateY(0) rotate(-2deg)' }, { transform: 'perspective(900px) rotateY(-74deg) rotate(-2deg)' }]); chay('rem-trai', [{ transform: 'none' }, { transform: 'scaleX(.2)' }]); chay('rem-phai', [{ transform: 'none' }, { transform: 'scaleX(.2)' }]);
      chay('chan', [{ transform: 'none' }, { transform: 'scaleX(0)' }], { ...mem, duration: 170 }); chay('may-sang', [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.6 }]); chay('anh-hat', [{ opacity: 0 }, { opacity: 1 }]);
      // 3. Quay lưng bước vào, khung cửa che dần. Mỗi khung chân là một đoạn đường.
      hh.push(v.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, delay: m.vay, fill: 'forwards' })); const n = 8; const mot = m.buoc / n; const [lx, ly, nho] = cua.di; const r = lay('robot'); if (r) hh.push(r.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1, delay: m.vay, fill: 'forwards' }), r.animate([{ transform: 'translate3d(0,0,0) scale(1)' }, { transform: `translate3d(${(lx * g.w) / 100}px,${(ly * g.w) / 100}px,0) scale(${nho})` }], { duration: m.buoc, delay: m.vay, easing: `steps(${n}, end)`, fill: 'both' }));
      r?.querySelectorAll<HTMLElement>('[data-khung]').forEach((e, i) => { const kf = Array.from({ length: n + 1 }, (_, k) => ({ opacity: k % 4 === i ? 1 : 0, offset: k / n, easing: 'step-end' })); hh.push(e.animate(kf, { duration: mot * n, delay: m.vay, fill: 'both' })); });
      // 4. Khung hình tiến qua cửa, ánh đèn trong tiệm phủ dần.
      const mq = S.closest<HTMLElement>('[data-may-quay]'); const am = mq?.parentElement?.querySelector<HTMLElement>('[data-anh-vao]'); if (mq && am && docMuc() !== 'nhe') { const b = mq.getBoundingClientRect(); const cx = goc.left - b.left + g.l + (g.w * (cua.o[0] + cua.o[2])) / 200; const cy = goc.top - b.top + g.t + (g.h * (cua.o[1] + cua.o[3] * 1.6)) / 260; mq.style.transformOrigin = `${cx}px ${cy}px`; const t = { duration: m.tien[1], delay: m.tien[0], fill: 'both' } as const; hh.push(mq.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.7)' }], { ...t, easing: 'cubic-bezier(.45,.05,.6,.95)' }), am.animate([{ opacity: 0 }, { opacity: 0, offset: 0.74 }, { opacity: 1 }], t)); }
    });
    hen.current.push(cho(m.chuyen, chuyen));
    return true;
  }, [co, dungLai, onDi, onMo]);

  useImperativeHandle(ref, () => ({ diToi, vaoCua, ve }), [diToi, vaoCua, ve]);
  /* Chỗ đứng lúc đầu, và khi đổi cỡ màn hình. Quay lại bằng nút của trình duyệt (trang còn nguyên trong bộ nhớ) thì dọn cảnh cuối. */
  useEffect(() => {
    const xep = () => { if (dangVao.current || !vien.current) return; dungLai(); const r = san().clientWidth; const nx = r < 760 ? 10 : Math.round(Math.max(20, r / 2 - co - 130)); dat(nx); onBen('phai', nx); datChe('dung'); onDi(false); }; xep(); let rong = san().clientWidth; const ro = new ResizeObserver(() => { const r = san().clientWidth; if (Math.abs(r - rong) > 2) { rong = r; xep(); } }); ro.observe(san());
    const hien = (e: PageTransitionEvent) => { if (e.persisted) ve(); }; window.addEventListener('pageshow', hien);
    return () => { ro.disconnect(); window.removeEventListener('pageshow', hien); hen.current.forEach(clearTimeout); };
  }, [co, dat, dungLai, onBen, onDi, ve]);

  return (
    <div ref={vien} className={s.vien} data-che={che} style={{ width: co, height: co * 0.98 }}>
      <i className={s.bong} aria-hidden />
      <span ref={nhun} className={s.nhun} data-noi={dangNoi && che === 'dung' ? '' : undefined}>
        <button type="button" className={s.nutRobot} onClick={onBam} aria-label={ten} title={ten} data-tranh-mua data-cm-sanh data-di={che === 'di' || undefined}><CuongMiniRobot size={co} mood={vay ?? (dangNoi ? mat : 'thuong')} dang={che === 'di' ? 'di' : undefined} khung={khung} chuyen={DOI_MS} /></button>
      </span>
    </div>
  );
});
