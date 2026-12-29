/**
 * Tiếng động của ba khoá ngoại ngữ (22/12/2026): nhà ga, phòng đĩa than, tủ trăm chữ. Phần này nhẹ, nạp cùng trang;
 * phần tổng hợp và máy phát (tieng.ts, may.ts) chỉ tải khi có người để tiếng bật.
 *
 *   keu('lenTau')                              sau một cú bấm của người học
 *   keu('dongDau', { sau: 0.66 })              hẹn cho khớp hoạt ảnh
 *   keu('tauVao', { daChay: () => giây })      hoạt ảnh đã chạy trước, tiếng nhảy tới đúng chỗ
 *   nen('buiDia') / nen(null)                  tiếng nền chạy vòng
 *
 * Tự lo: bật tắt và độ to (nút loa, mục Âm thanh trong Công cụ), nhỏ lại khi có giọng đọc, video hay CuongMini nói, im khi thu âm, làm bài có giờ hoặc ẩn tab, bấm dồn dập.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { docCaiDat as docAmThanhWeb } from '@/lib/amThanhUi';
import { docCaiDat, KHOA, VUA, type CaiDat } from './quyTac';
import type { TenTieng } from './tieng';

export type { CaiDat, TenTieng };
export { tenMuc, VUA } from './quyTac';
export type LuaKeu = {
  /** Giây chờ trước khi kêu. */
  sau?: number;
  /** Hoạt ảnh đi kèm đã chạy bao nhiêu giây (hỏi đúng lúc phát). */
  daChay?: () => number;
  /** Tiếng dẫn vào giọng đọc (đặt kim): chỉ nhỏ lại khi giọng thật sự cất lên. */
  truocGiong?: boolean;
};

let caiDat: CaiDat | null = null;
const CHUA_BIET: CaiDat = { bat: true, to: VUA, nen: {} };
let khoaIm = 0, tuBat = false, daKeu = false;
const nghe = new Set<() => void>();
const bao = () => nghe.forEach((f) => f());
const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };

export function layCaiDat(): CaiDat {
  if (caiDat) return caiDat;
  try { caiDat = docCaiDat(localStorage, !docAmThanhWeb().bat); } catch { caiDat = CHUA_BIET; }
  return caiDat;
}
/** Đang bật và không kéo về 0. */
const coTieng = () => { const c = layCaiDat(); return c.bat && c.to > 0; };
export const dangIm = () => khoaIm > 0 && !tuBat;
export const daTungKeu = () => daKeu;

let ac: AudioContext | null = null;
/** Tạo và đánh thức NGAY trong cú bấm (iPhone chỉ cho lúc đó). */
function may(): AudioContext | null {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ac ??= new AC({ latencyHint: 'interactive' });
  if (ac.state !== 'running') void ac.resume().catch(() => {});
  return ac;
}
let modun: Promise<typeof import('./may')> | null = null;
const nap = () => (modun ??= import('./may').catch((e: unknown) => { modun = null; throw e; }));
/** Trang vừa mở, người học chưa chạm gì: không được kêu. Chuyển trang bằng cú bấm thì được. */
const daCham = () => navigator.userActivation?.hasBeenActive ?? ac?.state === 'running';

export function keu(ten: TenTieng, o: LuaKeu = {}): void {
  if (typeof window === 'undefined' || !coTieng() || dangIm() || !daCham()) return;
  const a = may();
  if (a) void nap().then((m) => m.phat(a, ten, o)).then((co) => { if (co && !daKeu) { daKeu = true; bao(); } }).catch(() => { /* mạng rớt: chỉ thiếu tiếng */ });
}
export function nen(ten: TenTieng | null): void {
  if (typeof window === 'undefined') return;
  if (!ten) { if (modun && ac) { const a = ac; void modun.then((m) => m.datNen(a, null)).catch(() => {}); } return; }
  if (!layCaiDat().bat || !daCham()) return;
  const a = may();
  if (a) void nap().then((m) => m.datNen(a, ten)).catch(() => {});
}
export function chuanBi(ds: readonly TenTieng[]): void {
  if (coTieng()) void nap().then((m) => m.chuanBi(ds)).catch(() => {});
}
export function datCaiDat(x: Partial<CaiDat>): void {
  caiDat = { ...layCaiDat(), ...x };
  if (x.bat && caiDat.to === 0) caiDat = { ...caiDat, to: VUA }; // bật lại khi đang ở 0 thì phải nghe được
  try { localStorage.setItem(KHOA, JSON.stringify(caiDat)); } catch { /* chỉ giữ trong lần mở này */ }
  void modun?.then((m) => m.capNhat()).catch(() => {});
  bao();
}
/** Người học tự bật tiếng trong lúc làm bài có giờ; hết bài thì quên. */
export function tuBatTieng(): void { tuBat = true; bao(); void modun?.then((x) => x.capNhat()).catch(() => {}); }

export function useCaiDat(): CaiDat { return useSyncExternalStore(dangKy, layCaiDat, () => CHUA_BIET); }
export function useDangIm(): boolean { return useSyncExternalStore(dangKy, dangIm, () => false); }
export function useDaKeu(): boolean { return useSyncExternalStore(dangKy, daTungKeu, () => false); }

/** Đang làm bài có giờ (`dang` = true): tắt hẳn tiếng động tới khi xong. */
export function useImKhiThi(dang: boolean): void {
  useEffect(() => {
    if (!dang) return;
    khoaIm++; bao(); void modun?.then((x) => x.capNhat()).catch(() => {});
    return () => { khoaIm--; if (!khoaIm) tuBat = false; bao(); void modun?.then((x) => x.capNhat()).catch(() => {}); };
  }, [dang]);
}

/** Rải lên nút (hoặc khung bọc nút) đã có tiếng riêng: `{...im}` tắt tiếng "tách" chung của web ở đó, khỏi kêu đôi. */
export function useIm(): { 'data-im'?: '' } {
  const c = useCaiDat(), i = useDangIm();
  return !c.bat || !c.to || i ? KHONG : IM;
}
const IM = { 'data-im': '' } as const, KHONG = {};
