'use client';

/**
 * Kho phía trình duyệt của chủ đề mùa: đọc/ghi localStorage (bọc try/catch — chế độ riêng tư vẫn chạy trong phiên),
 * gắn `data-mua` / `data-mua-yen` lên <html>, báo cho mọi component đang nghe. Tab khác đổi ⇒ tab này theo.
 * Luật thuần ở ./logic (có test).
 */

import { useCallback, useSyncExternalStore } from 'react';
import {
  ATTR_MUA, ATTR_YEN, KHOA_CHU_DE, KHOA_CHU_DE_WEB, KHOA_HIEU_UNG,
  KHOA_LE_RIENG, KHOA_LE_WEB, chonChuDe, giaiLe, maHoaChuDeWeb, parseChuDe, parseDatLe, trangThaiDom, type ChuDe, type DatLe,
} from './logic';
import { doCuaRobot, parseDatLe as docLe, raLuaChon, tuLuaChon, type LuaChon } from './leHoi';
import { daChonMuc, datLaiMuc, docMuc, ngheMuc } from '@/components/cuongmini/mucMay';
import { chamNut, trangThaiNut, type MucHieuUng, type TrangThaiNut } from './mucHieuUng';

// Giá trị dự phòng khi localStorage bị chặn — vẫn đổi được trong phiên.
let chuDeTam: ChuDe | null = null;
let webTam: string | null = null;
let dongTam: boolean | null = null;
const nghe = new Set<() => void>();

function doc(k: string): string | null {
  try { return localStorage.getItem(k); } catch { return null; }
}
function ghi(k: string, v: string) {
  try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ }
}

export function docChuDe(): ChuDe {
  if (typeof window === 'undefined') return 'macDinh';
  return chonChuDe(chuDeTam ?? doc(KHOA_CHU_DE), webTam ?? doc(KHOA_CHU_DE_WEB));
}
/** Admin đang ÉP chủ đề cho mọi người (trang Cài đặt hiện chú thích, khoá lựa chọn). */
export function docEpBoiAdmin(): boolean {
  if (typeof window === 'undefined') return false;
  return (webTam ?? doc(KHOA_CHU_DE_WEB) ?? '').endsWith('!');
}

/** Nạp chủ đề admin đặt cho cả web — MỘT lần mỗi lần tải trang, sau khi trang đã vẽ (không chặn gì). Có thay đổi ⇒
 *  ghi đệm (lần tải sau script chống nháy áp ngay từ khung đầu) + áp luôn bây giờ. */
let daNapWeb = false;
export function napChuDeWeb() {
  if (daNapWeb || typeof window === 'undefined') return;
  daNapWeb = true;
  const chay = () => {
    fetch('/api/v1/giao-dien', { credentials: 'omit' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const d = j?.data;
        if (!d) return;
        const le = parseDatLe(d.leHoi);
        if (le !== docLeWeb()) { leTam = le; ghi(KHOA_LE_WEB, le); apChuDeLenDom(); bao(); }
        const ma = maHoaChuDeWeb(parseChuDe(d.chuDeMacDinh), d.epTatCa === true);
        if (ma === (webTam ?? doc(KHOA_CHU_DE_WEB))) return;
        webTam = ma;
        ghi(KHOA_CHU_DE_WEB, ma);
        apChuDeLenDom();
        bao();
      })
      .catch(() => { /* mạng hỏng ⇒ giữ đệm cũ */ });
  };
  const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (ric) ric(chay, { timeout: 4000 }); else setTimeout(chay, 1500);
}
let leTam: DatLe | null = null;
const docLeWeb = (): DatLe => leTam ?? parseDatLe(doc(KHOA_LE_WEB));
let leRiengTam: DatLe | null = null;
/** Lễ hiệu lực: admin ép ⇒ của admin; người dùng đã chọn ⇒ của họ; còn lại theo cài đặt của web. */
export function docDatLe(): DatLe {
  if (typeof window === 'undefined') return 'tuDong';
  const r = leRiengTam ?? doc(KHOA_LE_RIENG); return docEpBoiAdmin() || r === null ? docLeWeb() : docLe(r);
}
export const useDatLe = (): DatLe => useSyncExternalStore(dangKy, docDatLe, () => 'tuDong' as DatLe);
export function docHieuUngDong(): boolean {
  if (typeof window === 'undefined') return true;
  return dongTam ?? doc(KHOA_HIEU_UNG) !== '0';
}

/** Đồ CuongMini đang mang; CSS ở components/cuongmini đọc thuộc tính này. */
const ATTR_DO = 'data-do';
/** Lễ đang bật, không có lễ thì không có thuộc tính. Trang khác (sảnh ngoại ngữ) đọc để dựng theo. */
const ATTR_LE = 'data-le';
/** Gắn đúng thuộc tính lên <html> cho đường dẫn hiện tại. Mặc định ⇒ gỡ sạch (không để lại gì). */
export function apChuDeLenDom(pathname: string = typeof location !== 'undefined' ? location.pathname : '/') {
  if (typeof document === 'undefined') return;
  const h = document.documentElement;
  const { mua, yen } = trangThaiDom(docChuDe(), pathname);
  if (mua) {
    if (h.getAttribute(ATTR_MUA) !== mua) h.setAttribute(ATTR_MUA, mua);
  } else if (h.hasAttribute(ATTR_MUA)) h.removeAttribute(ATTR_MUA);
  const le = mua ? giaiLe(docDatLe()) : null; if (le) { if (h.getAttribute(ATTR_LE) !== le) h.setAttribute(ATTR_LE, le); } else if (h.hasAttribute(ATTR_LE)) h.removeAttribute(ATTR_LE);
  const mac = doCuaRobot(mua, le);
  if (mac) { if (h.getAttribute(ATTR_DO) !== mac) h.setAttribute(ATTR_DO, mac); } else if (h.hasAttribute(ATTR_DO)) h.removeAttribute(ATTR_DO);
  if (mua && yen) {
    if (!h.hasAttribute(ATTR_YEN)) h.setAttribute(ATTR_YEN, '');
  } else if (h.hasAttribute(ATTR_YEN)) h.removeAttribute(ATTR_YEN);
}

function bao() { nghe.forEach((f) => f()); }

let daNgheStorage = false;
function dangKy(f: () => void) {
  nghe.add(f);
  if (!daNgheStorage && typeof window !== 'undefined') {
    daNgheStorage = true;
    window.addEventListener('storage', (e) => {
      if (e.key === KHOA_CHU_DE || e.key === KHOA_HIEU_UNG || e.key === KHOA_CHU_DE_WEB || e.key === KHOA_LE_RIENG || e.key === KHOA_MUC) { webTam = chuDeTam = leRiengTam = mucTam = null; dongTam = null; datLaiMuc(); apChuDeLenDom(); bao(); }
    });
  }
  return () => { nghe.delete(f); };
}

export function datChuDe(c: ChuDe) {
  chuDeTam = c;
  ghi(KHOA_CHU_DE, c);
  apChuDeLenDom();
  bao();
}
/** Một lựa chọn: tự động, tắt, một mùa hoặc một lễ. Có hiệu lực ngay, nhớ trên máy này. Đang tắt hiệu ứng mà chọn một chủ đề ⇒ bật lại. */
export function datLuaChon(l: LuaChon) {
  const { chuDe, le } = tuLuaChon(l); leRiengTam = le; ghi(KHOA_LE_RIENG, le); if (l !== 'tat' && !docHieuUngDong()) datMucHieuUng('day'); datChuDe(chuDe);
}
/** Nút ở thanh trên mở bảng chọn; ChuDeMuaHost nghe và dựng bảng (chỉ tải khi mở). */
export const SU_KIEN_MO_BANG = 'chu-de:mo-bang';
export const moBangChon = () => { window.dispatchEvent(new Event(SU_KIEN_MO_BANG)); };
export const docLuaChon = (): LuaChon => raLuaChon(docChuDe(), docDatLe());
export const useLuaChon = (): LuaChon => useSyncExternalStore(dangKy, docLuaChon, () => 'tat' as LuaChon);
export function datHieuUngDong(v: boolean) {
  dongTam = v;
  ghi(KHOA_HIEU_UNG, v ? '1' : '0');
  bao();
}

/** Đầy đủ / Nhẹ / Tắt. "Tắt" dùng chung khoá cũ của công tắc Hiệu ứng động nên lựa chọn trước đây vẫn đúng. */
const KHOA_MUC = 'chuDeMua.muc';
let mucTam: string | null = null;
export function docMucHieuUng(): MucHieuUng { return !docHieuUngDong() ? 'tat' : (mucTam ?? (typeof window === 'undefined' ? null : doc(KHOA_MUC))) === 'nhe' ? 'nhe' : 'day'; }
export function datMucHieuUng(m: MucHieuUng) {
  if (m !== 'tat') { mucTam = m; ghi(KHOA_MUC, m); datLaiMuc(m === 'nhe' ? 'nhe' : 'du'); }
  datHieuUngDong(m !== 'tat');
}
export function useMucHieuUng() { const muc = useSyncExternalStore(dangKy, docMucHieuUng, () => 'day' as MucHieuUng); return { muc, datMuc: datMucHieuUng }; }

// ── Nút nhanh ở góc (components/chuDeMua/NutHieuUng.tsx) ──
/** Người dùng tự chọn "Tắt" trong bảng chủ đề. Admin đang ép thì lựa chọn đó không có hiệu lực. */
const docTatChuDe = (): boolean => typeof window !== 'undefined' && docChuDe() === 'macDinh' && (chuDeTam ?? doc(KHOA_CHU_DE)) === 'macDinh';
export const docTrangThaiNut = (): TrangThaiNut => (typeof window === 'undefined' ? 'bat' : trangThaiNut({ muc: docMucHieuUng(), mucMay: docMuc(), daChon: daChonMuc() !== null, tatChuDe: docTatChuDe() }));
const dangKyNut = (f: () => void) => { const a = dangKy(f), b = ngheMuc(f); return () => { a(); b(); }; };
export const useTrangThaiNut = (): TrangThaiNut => useSyncExternalStore(dangKyNut, docTrangThaiNut, () => 'bat' as TrangThaiNut);
export const useTatChuDe = (): boolean => useSyncExternalStore(dangKy, docTatChuDe, () => false);
/** Một chạm: tắt, bật lại, hoặc bật đủ khi web vừa tự hạ. Ghi đúng chỗ Cài đặt đọc nên hai nơi luôn khớp. */
export function chamNutHieuUng() { const t = docTrangThaiNut(), nho = (mucTam ?? doc(KHOA_MUC)) === 'nhe' ? 'nhe' : 'day', m = chamNut(t, nho); if (t === 'tat' && docTatChuDe()) datLuaChon('tuDong'); datMucHieuUng(m); }

export function useChuDeMua() {
  const chuDe = useSyncExternalStore(dangKy, docChuDe, () => 'macDinh' as ChuDe);
  const hieuUngDong = useSyncExternalStore(dangKy, docHieuUngDong, () => true);
  const epBoiAdmin = useSyncExternalStore(dangKy, docEpBoiAdmin, () => false);
  const setChuDe = useCallback((c: ChuDe) => datChuDe(c), []);
  const setHieuUngDong = useCallback((v: boolean) => datHieuUngDong(v), []);
  return { chuDe, setChuDe, hieuUngDong, setHieuUngDong, epBoiAdmin };
}

/** Theo dõi thuộc tính trên <html> (mùa đang vẽ, màn yên, class giảm chuyển động / sáng-tối). */
function ngheHtml(f: () => void) {
  const o = new MutationObserver(f);
  o.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR_MUA, ATTR_YEN, 'class'] });
  return () => o.disconnect();
}
const layMua = () => document.documentElement.getAttribute(ATTR_MUA);
const layYen = () => document.documentElement.hasAttribute(ATTR_YEN);
const layToi = () => document.documentElement.classList.contains('theme-dark');
const layGiam = () => document.documentElement.classList.contains('reduce-motion');

export function useDomChuDe() {
  const mua = useSyncExternalStore(ngheHtml, layMua, () => null);
  const yen = useSyncExternalStore(ngheHtml, layYen, () => false);
  const toi = useSyncExternalStore(ngheHtml, layToi, () => true);
  const giamClass = useSyncExternalStore(ngheHtml, layGiam, () => false);
  return { mua, yen, toi, giamClass };
}
