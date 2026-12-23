/**
 * Bộ điều khiển lớp mùa: MỘT canvas, MỘT vòng lặp cho hạt rơi, tuyết đọng, quả cầu và lớp phủ khi treo tab. Chỉ lắng nghe thụ động
 * (passive) trên window; canvas không nhận chuột nên không bao giờ chặn một cú bấm hay một lần cuộn của trang.
 */
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { PHU_KIN, PHU_TU, PHU_TU_HOI_THOAI, duocPhu, mucPhu } from '@/lib/chuDeMua/phuTuyet';
import type { AmMua } from './amMua';
import { PhuKinh } from './phuKinh';
import { BoTuyet, taoThanh, type Thanh } from './tuyetDong';
import { soHat, veKhung } from './veHat';
import { veTuyetDong } from './veTuyet';

export interface TuyChon {
  mua: Mua; le: Le | null; toi: boolean;
  /** hệ điều hành giảm chuyển động ⇒ hạt rơi chậm, thưa; tuyết đọng mỏng, đứng yên */ giam: boolean;
  /** công tắc của web ⇒ đứng yên hẳn */ dungYen: boolean;
  duongDan: () => string; nhacPhat: () => boolean; am: () => AmMua | null;
  baoBien: (thanhTren: number, day: number) => void; baoCuon: (xuong: boolean) => void; baoPhu: (co: boolean) => void;
}
interface Tim { el: HTMLElement; x: number; y: number; w: number; bo: number; tran: number }

export const matThanh = () => { const b = document.querySelector('.app-top-nav')?.getBoundingClientRect(); return b ? Math.max(0, Math.min(b.bottom, 120)) : 0; };
const ro = (m: string) => m !== 'transparent' && !/, 0\)$/.test(m);
const coKhung = (g: CSSStyleDeclaration) => (parseFloat(g.borderTopWidth) > 0 && ro(g.borderTopColor)) || ro(g.backgroundColor) || g.backgroundImage !== 'none' || (g.boxShadow !== 'none' && g.boxShadow !== '');

/** Thứ có mép trên để tuyết đọng: ô nhập lớn, thẻ, nút lớn. Dò theo hình và kiểu tính được, không theo tên class. */
export function timThanh(w: number, h: number, mat: number): Tim[] {
  const ra: Tim[] = [], nho = w < 700, he = nho ? 0.8 : 1;
  const them = (el: HTMLElement, tran: number, hopLe: (b: DOMRect, g: CSSStyleDeclaration) => boolean) => {
    if (ra.some((o) => o.el === el) || el.closest('[role="dialog"],[data-lop-mua]')) return;
    const b = el.getBoundingClientRect(); if (b.top < mat + 14 || b.top > h - 40 || b.left < -4 || b.right > w + 4) return;
    const g = getComputedStyle(el); if (!coKhung(g) || !hopLe(b, g)) return;
    const giua = document.elementFromPoint(b.left + b.width / 2, b.top + 3); if (!giua || !(el.contains(giua) || giua.contains(el))) return; // bị thứ khác che
    if (ra.some((o) => b.top < o.y + 60 && b.top > o.y - 44 && b.left < o.x + o.w && b.right > o.x)) return; // lồng nhau
    ra.push({ el, x: b.left, y: b.top, w: b.width, bo: Math.min(parseFloat(g.borderTopLeftRadius) || 0, b.height / 2, 28), tran });
  };
  // 1. Ô nhập: leo lên khung bao có viền hoặc nền, bo góc
  for (const o of document.querySelectorAll<HTMLElement>('textarea, input[type="search"], input[type="text"], input:not([type]), [role="search"], [role="combobox"]')) {
    let n: HTMLElement | null = o; for (let d = 0; n && d < 6; n = n.parentElement, d++) { const b = n.getBoundingClientRect(); if (b.width < 200 || b.height > 300) { if (b.width >= 200) break; continue; } if (b.width > w * 0.965) break; const g = getComputedStyle(n); if ((parseFloat(g.borderTopLeftRadius) || 0) >= 6 && coKhung(g)) { them(n, (o.tagName === 'TEXTAREA' ? 16 : 11) * he, () => true); break; } }
    if (ra.length >= 3) break;
  }
  // 2. Thẻ, theo lưới điểm trên màn
  const cot = nho ? 2 : 9, ung = new Set<HTMLElement>();
  for (let i = 0; i < cot; i++) for (let j = 0; j < 8; j++) { let n = document.elementFromPoint((w * (i + 0.5)) / cot, mat + ((h - mat) * (j + 0.5)) / 8) as HTMLElement | null; for (let d = 0; n && n !== document.body && d < 9; n = n.parentElement, d++) { const b = n.getBoundingClientRect(); if (b.width > w * 0.96) break; if (b.width >= 170 && b.height >= 64) ung.add(n); } }
  for (const el of ung) { if (ra.length >= 13) break; them(el, 7 * he, (b, g) => b.top <= h - 80 && (parseFloat(g.borderTopLeftRadius) || 0) >= 6 && g.position !== 'fixed' && g.position !== 'sticky'); }
  // 3. Nút lớn có nền
  let nut = 0; for (const el of document.querySelectorAll<HTMLElement>('main a, main button')) { if (nut >= 4) break; const b = el.getBoundingClientRect(); if (b.width < 104 || b.width > 360 || b.height < 38 || b.height > 66) continue; const n = ra.length; them(el, 5 * he, (_b, g) => (ro(g.backgroundColor) || g.backgroundImage !== 'none') && (parseFloat(g.borderTopLeftRadius) || 0) >= 5); if (ra.length > n) nut++; }
  return ra;
}

/** Có gì đang diễn ra khiến không được phủ kín. */
function canhBao(o: TuyChon) {
  const h = window.innerHeight, w = window.innerWidth, thay = (e: Element) => { const b = e.getBoundingClientRect(); return b.width > 60 && b.height > 20 && b.bottom > 0 && b.top < h && b.right > 0 && b.left < w; };
  const phim = [...document.querySelectorAll('video, audio')].some((v) => { const m = v as HTMLMediaElement; return !m.paused && !m.ended && ((!m.muted && m.volume > 0) || (!m.loop && thay(m))); }) || [...document.querySelectorAll('iframe')].some((f) => /youtube|vimeo|player/.test(f.src) && thay(f));
  const go = [...document.querySelectorAll<HTMLElement>('textarea, input, [contenteditable="true"]')].some((e) => { const i = e as HTMLInputElement; if (e.tagName === 'INPUT' && !/^(text|search|email|url|tel|number|password|)$/.test(i.type)) return false; return ((i.value ?? e.textContent) || '').trim() !== '' && thay(e); });
  return { duongDan: o.duongDan(), dangPhat: o.nhacPhat() || phim, dangGo: go, aiDangTraLoi: !!document.querySelector('.ctc-caret, .ctc-send[data-stop], [data-dang-tra-loi], main [aria-busy="true"]'), coHopThoai: [...document.querySelectorAll('[role="dialog"], dialog[open]')].some(thay) };
}

export function chayLopMua(cv: HTMLCanvasElement, o: TuyChon): () => void {
  const c = cv.getContext('2d'); if (!c) return () => undefined;
  const dong = o.mua === 'dong', tinh = o.giam || o.dungYen, bo = new BoTuyet(), phu = dong && !tinh ? new PhuKinh() : null, nhoThanh = new WeakMap<HTMLElement, Thanh>();
  let w = 0, h = 0, dpr = 1, mat = 0, raf = 0, truoc = performance.now(), veCuoi = 0, dem = 0, cuon = -1e9, mo = 0, muc = 0, soat = 0, ghiLuc = 0, hen: ReturnType<typeof setTimeout> | undefined, baoCo = false, dau = true, trang = o.duongDan();
  let tuPhu = PHU_TU, hoat = performance.now(), ds: Tim[] = []; const goc = performance.now() - 40_000;
  const tro = { x: 0, y: 0, x0: 0, y0: 0, luc: -1e9, moi: false, cham: false };
  const nho = () => w < 700;

  const co = () => { w = window.innerWidth; h = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, nho() ? 1.5 : 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); bo.day = h + 20; phu?.co(w, h); };
  const doc = () => {
    mat = matThanh(); ds = dong ? timThanh(w, h, mat) : [];
    bo.datThanh(ds.map((t, i) => { let q = nhoThanh.get(t.el); if (!q || Math.abs(q.w - t.w) > 3) { q = taoThanh({ ...t, hat: (Math.round(t.x * 7 + t.w) % 900) + i }, tinh ? 0.5 : dau ? 0.34 : 0.5); nhoThanh.set(t.el, q); } q.x = t.x; q.y = t.y; q.w = t.w; q.bo = t.bo; return q; })); dau = false;
    let d = 0; for (const x of [0.12, 0.5, 0.88]) for (const n of document.elementsFromPoint(w * x, h - 6)) { for (let p: Element | null = n; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') { const b = p.getBoundingClientRect(); if (b.width > w * 0.6 && b.height < h * 0.4) d = Math.max(d, h - b.top); break; } }
    o.baoBien(mat, Math.round(d));
  };
  const theoSat = (tatCa: boolean) => { for (const [i, t] of ds.entries()) { if (!tatCa && t.tran < 9) continue; const b = t.el.getBoundingClientRect(), q = bo.thanh[i]; if (q && b.width) { q.x = b.left; q.y = b.top; } } };
  const ve = (luc: number) => {
    const rong = nho() ? w * 0.86 : Math.min(1290, w * 0.9), kin = muc >= 1 && phu?.phanLau() === 0;
    veKhung(c, { w, h, dpr, t: ((luc - goc) / 1000) * (o.giam ? 0.5 : 1), mua: o.mua, toi: o.toi, rong, mat, phaoHoa: o.le === 'namMoi' && !tinh, dayThem: Math.min(1, muc * 2.5) }, kin ? [0, 0, 0] : soHat(w, o.giam));
    if (dong && !kin) veTuyetDong(c, bo, { toi: o.toi, noel: o.le === 'noel', t: luc / 1000, mo });
    phu?.ve(c);
  };
  const quayLai = (luc: number) => { if (phu?.coPhu) phu.tanDi(); hoat = luc; };
  const vong = (luc: number) => {
    raf = requestAnimationFrame(vong); const that = (luc - truoc) / 1000, dt = Math.min(0.05, that); dem++;
    const yen = (luc - hoat) / 1000, dangDong = bo.dangDong() || luc - tro.luc < 900 || luc - cuon < 600 || mo < 1;
    const cho = muc >= 1 && phu?.phanLau() === 0 && !dangDong ? 240 : !dangDong && yen > 8 ? 31 : 0; if (luc - veCuoi < cho) return; // đứng yên thì vẽ thưa đi
    truoc = luc; veCuoi = luc;
    if (o.duongDan() !== trang) { trang = o.duongDan(); quayLai(luc); clearTimeout(hen); hen = setTimeout(doc, 350); } // sang trang khác
    if (phu && luc - soat > 1000 && (yen > PHU_TU - 8 || phu.coPhu)) {
      soat = luc; const cam = canhBao(o), hoi = cam.duongDan === '/chat' && !document.querySelector('.ctc-home'), tu = hoi ? PHU_TU_HOI_THOAI : PHU_TU;
      const duoc = duocPhu(cam); cv.dataset.chan = duoc ? '' : Object.entries(cam).filter(([k, v]) => v === true || k === 'duongDan').map(([k, v]) => (v === true ? k : v)).join(' ');
      if (!duoc) { muc = 0; quayLai(luc); } else tuPhu = tu;
    }
    if (phu) { if (phu.tanXong && !(luc - soat > 1500 && muc === 0)) muc = mucPhu(yen, tuPhu); if (!phu.tanXong || yen < PHU_TU) muc = 0; if (phu.buoc(dt, luc / 1000, muc, o.toi)) veCuoi = luc; const coPhu = phu.coPhu && muc > 0.45; if (coPhu !== baoCo) { baoCo = coPhu; o.baoPhu(coPhu); } }
    if (dong) {
      mo = Math.max(0, Math.min(1, mo + (luc - cuon > 240 ? dt / 0.28 : -dt / 0.08))); if (dem % 3 === 0) theoSat(dem % 24 === 0);
      if (!tinh) {
        bo.them(that, 1 + muc * 3);
        if (tro.moi) { tro.moi = false; if (muc < 0.3 && luc - cuon > 200) { const v = bo.quet(tro.x0, tro.y0, tro.x, tro.y, Math.max(dt, 0.008), tro.cham ? 15 : 11); if (v > 6) o.am()?.laoXao(Math.min(1, v / 160)); } tro.x0 = tro.x; tro.y0 = tro.y; }
        bo.buoc(dt);
      }
    }
    if (luc - ghiLuc > 250) { ghiLuc = luc; cv.dataset.phu = muc.toFixed(2); cv.dataset.cau = String(bo.cau.length); cv.dataset.nguoi = String(bo.cau.filter((k) => k.dau).length); }
    ve(luc);
  };
  const chay = () => { cancelAnimationFrame(raf); raf = 0; if (o.dungYen) { mo = 1; ve(goc + 90_000); return; } if (document.visibilityState !== 'hidden') { truoc = performance.now(); raf = requestAnimationFrame(vong); } };

  // ── Nghe trang ──
  const diChuyen = (x: number, y: number, cham: boolean) => {
    const luc = performance.now(); if (luc - tro.luc > 260) { tro.x0 = x; tro.y0 = y; } const x0 = tro.x, y0 = tro.y; tro.x = x; tro.y = y; tro.cham = cham; tro.moi = true;
    if (!cham && phu?.coPhu) { if (luc - tro.luc < 260) phu.lauVet(x0, y0, x, y, luc / 1000); else phu.lauVet(x, y, x, y, luc / 1000); if (phu.phanLau() > 0.5 || muc < 0.14) quayLai(luc); else hoat = luc - (tuPhu + muc * (PHU_KIN - PHU_TU)) * 1000; } else if (!cham) hoat = luc;
    tro.luc = luc;
  };
  const khiChuot = (e: PointerEvent) => { if (e.pointerType !== 'touch' && (e.movementX || e.movementY || !e.isTrusted)) diChuyen(e.clientX, e.clientY, false); };
  const khiCham = (e: TouchEvent) => { quayLai(performance.now()); const t = e.touches[0]; if (t) diChuyen(t.clientX, t.clientY, true); };
  const khiLam = () => quayLai(performance.now());
  const khiBam = (e: MouseEvent) => { if (!tinh) bo.vayTay(e.clientX, e.clientY); };
  const khiCuon = () => { cuon = performance.now(); o.baoCuon(window.scrollY > 260); clearTimeout(hen); hen = setTimeout(() => { doc(); if (o.dungYen) chay(); }, 250); };
  const khiCo = () => { co(); khiCuon(); if (o.dungYen) chay(); };
  const khiAn = () => { if (document.visibilityState === 'hidden') { cancelAnimationFrame(raf); raf = 0; } else { const l = performance.now(); if (dong && !tinh) bo.them((l - truoc) / 1000); chay(); } };
  const giu = () => { if (document.visibilityState === 'hidden' || performance.now() - cuon < 300 || (phu?.coPhu && muc >= 1)) return; doc(); if (o.dungYen) chay(); };

  co(); doc(); chay(); const lai = setTimeout(giu, 1400), dinhKy = setInterval(giu, 4000), P = { passive: true } as const;
  window.addEventListener('scroll', khiCuon, { passive: true, capture: true }); window.addEventListener('resize', khiCo); document.addEventListener('visibilitychange', khiAn);
  if (dong && !tinh) { window.addEventListener('pointermove', khiChuot, P); window.addEventListener('touchmove', khiCham, P); window.addEventListener('click', khiBam, P); for (const l of ['keydown', 'pointerdown', 'wheel', 'touchstart']) window.addEventListener(l, khiLam, P); }
  return () => {
    cancelAnimationFrame(raf); clearTimeout(hen); clearTimeout(lai); clearInterval(dinhKy); window.removeEventListener('scroll', khiCuon, { capture: true }); window.removeEventListener('resize', khiCo); document.removeEventListener('visibilitychange', khiAn);
    window.removeEventListener('pointermove', khiChuot); window.removeEventListener('touchmove', khiCham); window.removeEventListener('click', khiBam); for (const l of ['keydown', 'pointerdown', 'wheel', 'touchstart']) window.removeEventListener(l, khiLam); if (baoCo) o.baoPhu(false);
  };
}
