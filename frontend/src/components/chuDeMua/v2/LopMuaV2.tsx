'use client';
/**
 * Lớp mùa của giao diện mới (23/12/2026): hạt rơi trước nội dung, tuyết đọng trên mép thẻ, sương góc màn, và phần lễ
 * (dây đèn, gấu tuyết pixel, xe tuần lộc, pháo hoa). Mọi thứ `pointer-events: none`, trừ gấu và hai nút nhỏ của nó.
 * Chỉ nạp khi ChuDeMuaHost thấy cần (lib/chuDeMua/logic.ts › lopMuaCanDung). Không hiện ở màn tập trung (MAN_YEN).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, X } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { useMusicStore } from '@/store/musicStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { datHieuUngDong } from '@/lib/chuDeMua/useChuDeMua';
import { batAmMua, type AmMua } from './amMua';
import { GauTuyet, XeTuanLoc } from './hinhNoel';
import { soHat, veKhung, type The } from './veHat';
import s from './muaV2.module.css';

const KHOA_AM = 'chuDeMua.am';
const docAm = () => { try { return localStorage.getItem(KHOA_AM) === '1'; } catch { return false; } };
const CHU = {
  vi: { gau: 'Gấu tuyết: âm thanh và ẩn hiệu ứng', bat: 'Bật tiếng gió tuyết', tat: 'Tắt tiếng gió tuyết', an: 'Ẩn hiệu ứng mùa', daAn: 'Bật lại ở Cài đặt → Giao diện → Hiệu ứng động' },
  en: { gau: 'Snow bear: sound and hide effects', bat: 'Turn on the winter sound', tat: 'Turn off the winter sound', an: 'Hide seasonal effects', daAn: 'Turn it back on in Settings → Appearance' },
};

/** Thẻ đang thấy để đọng tuyết. Dò theo lưới điểm trên màn (không theo tên class, vì class module bị băm khi dựng): từ mỗi
 *  điểm đi lên tìm khối có viền hoặc nền riêng, bo góc, đủ rộng; bỏ khối cố định và khối bị thứ khác che mép trên. */
function timThe(w: number, h: number, mat: number): The[] {
  const ung = new Set<HTMLElement>();
  const cot = w < 700 ? 2 : 9, hang = 8;
  for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) {
    let n = document.elementFromPoint((w * (i + 0.5)) / cot, mat + ((h - mat) * (j + 0.5)) / hang) as HTMLElement | null;
    for (let d = 0; n && n !== document.body && d < 9; n = n.parentElement, d++) {
      const b = n.getBoundingClientRect();
      if (b.width > w * 0.96) break;
      if (b.width >= 170 && b.height >= 64 && b.top >= mat + 16 && b.top <= h - 80 && b.left >= -4 && b.right <= w + 4) ung.add(n);
    }
  }
  const ra: The[] = [];
  for (const el of ung) {
    const g = getComputedStyle(el), bo = parseFloat(g.borderTopLeftRadius) || 0;
    if (bo < 6 || g.position === 'fixed' || g.position === 'sticky') continue;
    const ro = (m: string) => m !== 'transparent' && !/, 0\)$/.test(m);
    if (!(parseFloat(g.borderTopWidth) > 0 && ro(g.borderTopColor)) && !ro(g.backgroundColor) && g.backgroundImage === 'none') continue;
    const b = el.getBoundingClientRect();
    const giua = document.elementFromPoint(b.left + b.width / 2, b.top + 3);
    if (!giua || !(el.contains(giua) || giua.contains(el))) continue;
    if (ra.some((o) => b.top < o.y + 90 && b.top > o.y - 12 && b.left < o.x + o.w && b.right > o.x)) continue; // thẻ lồng trong thẻ
    ra.push({ x: b.left, y: b.top, w: b.width, bo: Math.min(bo, 24), hien: 0 });
    if (ra.length >= 12) break;
  }
  return ra;
}
const matThanh = () => { const b = document.querySelector('.app-top-nav')?.getBoundingClientRect(); return b ? Math.max(0, Math.min(b.bottom, 120)) : 0; };

/** Có video hoặc âm thanh nào trên trang đang phát tiếng không (bắt mọi thẻ media, kể cả thêm sau). */
function useMediaDangPhat(): boolean {
  const [co, setCo] = useState(false);
  useEffect(() => {
    const ds = new Set<HTMLMediaElement>();
    const f = (e: Event) => { const m = e.target as HTMLMediaElement; if (!(m instanceof HTMLMediaElement)) return; if (!m.paused && !m.ended && !m.muted && m.volume > 0) ds.add(m); else ds.delete(m); for (const x of ds) if (x.paused || !x.isConnected) ds.delete(x); setCo(ds.size > 0); };
    const loai = ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied'];
    loai.forEach((l) => document.addEventListener(l, f, true));
    return () => loai.forEach((l) => document.removeEventListener(l, f, true));
  }, []);
  return co;
}

export default function LopMuaV2({ mua, le, toi, giam, dungYen }: { mua: Mua; le: Le | null; toi: boolean; /** hệ điều hành giảm chuyển động */ giam: boolean; /** công tắc của web */ dungYen: boolean }) {
  const cv = useRef<HTMLCanvasElement | null>(null);
  const en = useTranslation().locale !== 'vi';
  const t = CHU[en ? 'en' : 'vi'];
  const [day, setDay] = useState(0); // chừa thanh cố định ở đáy
  const [thanh, setThanh] = useState(0);
  const [xe, setXe] = useState(0);
  const [moNut, setMoNut] = useState(false);
  const [xuong, setXuong] = useState(false); // điện thoại: cuộn xuống thì gấu lánh đi, không che nút của trang
  const muaVe: Mua = le === 'namMoi' ? 'dong' : mua;

  useEffect(() => {
    const el = cv.current, c = el?.getContext('2d'); if (!el || !c) return;
    let w = 0, h = 0, dpr = 1, raf = 0, the: The[] = [], cuon = 0, mat = 0; const goc = performance.now() - 40_000;
    let hen: ReturnType<typeof setTimeout> | undefined; const nho = () => w < 700;
    const co = () => { w = window.innerWidth; h = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, nho() ? 1.5 : 2); el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); };
    const doc = () => { mat = matThanh(); setThanh(mat); the = muaVe === 'dong' ? timThe(w, h, mat) : []; let d = 0; for (const x of [0.12, 0.5, 0.88]) for (const n of document.elementsFromPoint(w * x, h - 6)) { for (let p: Element | null = n; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') { const b = p.getBoundingClientRect(); if (b.width > w * 0.6 && b.height < h * 0.4) d = Math.max(d, h - b.top); break; } } setDay(Math.round(d)); };
    const ve = (luc: number) => veKhung(c, { w, h, dpr, t: ((luc - goc) / 1000) * (giam ? 0.5 : 1), mua: muaVe, toi, rong: nho() ? w * 0.86 : Math.min(1290, w * 0.9), mat, the, phaoHoa: le === 'namMoi' && !dungYen && !giam }, soHat(w, giam));
    const vong = (luc: number) => { raf = requestAnimationFrame(vong); const im = luc - cuon > 240; for (const o of the) o.hien = Math.max(0, Math.min(1, o.hien + (im ? 0.007 : -0.12))); ve(luc); };
    const chay = () => { cancelAnimationFrame(raf); raf = 0; if (dungYen) { the.forEach((o) => { o.hien = 1; }); ve(goc + 90_000); return; } if (document.visibilityState !== 'hidden') raf = requestAnimationFrame(vong); };
    const khiCuon = () => { cuon = performance.now(); setXuong(window.scrollY > 260); clearTimeout(hen); hen = setTimeout(() => { doc(); if (dungYen) chay(); }, 260); };
    const khiCo = () => { co(); khiCuon(); if (dungYen) chay(); };
    const khiAn = () => { if (document.visibilityState === 'hidden') { cancelAnimationFrame(raf); raf = 0; } else chay(); };
    co(); doc(); chay(); const giu = () => { if (document.visibilityState === 'hidden' || performance.now() - cuon < 300) return; const cu = the; doc(); for (const o of the) o.hien = cu.find((x) => Math.abs(x.x - o.x) < 3 && Math.abs(x.y - o.y) < 3)?.hien ?? 0; if (dungYen) chay(); };
    const lai = setTimeout(giu, 1600), dinhKy = setInterval(giu, 4000);
    window.addEventListener('scroll', khiCuon, { passive: true, capture: true }); window.addEventListener('resize', khiCo); document.addEventListener('visibilitychange', khiAn);
    return () => { cancelAnimationFrame(raf); clearTimeout(hen); clearTimeout(lai); clearInterval(dinhKy); window.removeEventListener('scroll', khiCuon, { capture: true }); window.removeEventListener('resize', khiCo); document.removeEventListener('visibilitychange', khiAn); };
  }, [muaVe, le, toi, giam, dungYen]);

  // Xe tuần lộc: lần đầu sau 6 giây, rồi mỗi 50–80 giây.
  useEffect(() => {
    if (le !== 'noel' || dungYen || giam) return;
    let h: ReturnType<typeof setTimeout>; const bay = () => { if (document.visibilityState !== 'hidden') setXe((n) => n + 1); h = setTimeout(bay, 50_000 + Math.random() * 30_000); };
    h = setTimeout(bay, 6000); return () => clearTimeout(h);
  }, [le, dungYen, giam]);

  // Âm thanh: mặc định tắt; nhớ lựa chọn; trình duyệt đòi một lần chạm trước khi phát.
  const [am, setAm] = useState(false);
  const may = useRef<AmMua | null>(null);
  const nhacChay = useMusicStore((m) => m.isPlaying), media = useMediaDangPhat();
  const [an, setAn] = useState(false);
  useEffect(() => { setAm(docAm()); const f = () => setAn(document.visibilityState === 'hidden'); f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const im = nhacChay || media || an;
  const mo = useCallback(() => { if (!may.current) may.current = batAmMua(le === 'noel' || le === 'namMoi'); }, [le]);
  useEffect(() => {
    if (!am || muaVe !== 'dong') { may.current?.dung(); may.current = null; return; }
    if (may.current) { may.current.tam(im); return; }
    if (im) return;
    const f = () => mo(); window.addEventListener('pointerdown', f, { once: true }); window.addEventListener('keydown', f, { once: true });
    return () => { window.removeEventListener('pointerdown', f); window.removeEventListener('keydown', f); };
  }, [am, im, mo, muaVe]);
  useEffect(() => () => { may.current?.dung(); may.current = null; }, []);
  const doiAm = () => { const v = !am; try { localStorage.setItem(KHOA_AM, v ? '1' : '0'); } catch { /* chế độ riêng tư */ } if (v && !im) mo(); setAm(v); };

  const dong = muaVe === 'dong', cheDo = dungYen ? 'yen' : giam ? 'cham' : 'chay';
  return createPortal(
    <div className={s.goc} data-lop-mua={muaVe} data-le={le ?? ''} data-che-do={cheDo} style={{ '--thanh': `${thanh}px`, '--day': `${day}px` } as React.CSSProperties}>
      {dong && <div className={s.suong} aria-hidden="true"><i /><i /></div>}
      <canvas ref={cv} className={s.canvas} aria-hidden="true" />
      {le === 'noel' && <div className={s.den} aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div>}
      {xe > 0 && <div key={xe} className={s.xe} aria-hidden="true"><XeTuanLoc className={s.xeHinh} /></div>}
      {dong && (
        <div className={s.gau} data-xuong={(xuong && !moNut) || undefined}>
          <div className={s.nut} data-mo={moNut || undefined}>
            <button type="button" onClick={doiAm} aria-pressed={am} aria-label={am ? t.tat : t.bat} title={am ? t.tat : t.bat}>{am ? <Volume2 size={15} aria-hidden /> : <VolumeX size={15} aria-hidden />}</button>
            <button type="button" onClick={() => datHieuUngDong(false)} aria-label={t.an} title={`${t.an}. ${t.daAn}`}><X size={15} aria-hidden /></button>
          </div>
          <button type="button" className={s.gauNut} onClick={() => setMoNut((v) => !v)} aria-expanded={moNut} aria-label={t.gau}><GauTuyet noel={le === 'noel'} className={s.gauHinh} /></button>
        </div>
      )}
    </div>, document.body);
}
