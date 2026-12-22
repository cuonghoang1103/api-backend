/**
 * Tiếng động của ba khoá ngoại ngữ (22/12/2026): nhà ga, phòng đĩa than, tủ trăm chữ. Phần này nhẹ, nạp cùng trang;
 * phần tổng hợp và máy phát (tieng.ts, may.ts) chỉ tải khi có người để tiếng bật.
 *
 *   keu('lenTau')                              sau một cú bấm của người học
 *   keu('dongDau', { sau: 0.66 })              hẹn cho khớp hoạt ảnh
 *   keu('tauVao', { daChay: () => giây })      hoạt ảnh đã chạy trước, tiếng nhảy tới đúng chỗ
 *   nen('buiDia') / nen(null)                  tiếng nền chạy vòng
 *
 * Tự lo: mức Tắt/Nhỏ/Vừa, nhỏ lại khi có giọng đọc hay video, im khi thu âm, làm bài có giờ hoặc ẩn tab, bấm dồn dập.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { docCaiDat } from '@/lib/amThanhUi';
import { docMuc, KHOA_MUC, type Muc } from './quyTac';
import type { TenTieng } from './tieng';

export type { Muc, TenTieng };
export type LuaKeu = {
  /** Giây chờ trước khi kêu. */
  sau?: number;
  /** Hoạt ảnh đi kèm đã chạy bao nhiêu giây (hỏi đúng lúc phát). */
  daChay?: () => number;
  /** Tiếng dẫn vào giọng đọc (đặt kim): chỉ nhỏ lại khi giọng thật sự cất lên. */
  truocGiong?: boolean;
};

let muc: Muc | null = null;
let khoaIm = 0, tuBat = false, daKeu = false;
const nghe = new Set<() => void>();
const bao = () => nghe.forEach((f) => f());
const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };

export function mucDang(): Muc {
  if (muc) return muc;
  try { muc = docMuc(localStorage, !docCaiDat().bat); } catch { muc = 'nho'; }
  return muc;
}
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
  if (typeof window === 'undefined' || mucDang() === 'tat' || dangIm() || !daCham()) return;
  const a = may();
  if (a) void nap().then((m) => m.phat(a, ten, o)).then((co) => { if (co && !daKeu) { daKeu = true; bao(); } }).catch(() => { /* mạng rớt: chỉ thiếu tiếng */ });
}
export function nen(ten: TenTieng | null): void {
  if (typeof window === 'undefined') return;
  if (!ten) { if (modun && ac) { const a = ac; void modun.then((m) => m.datNen(a, null)).catch(() => {}); } return; }
  if (mucDang() === 'tat' || !daCham()) return;
  const a = may();
  if (a) void nap().then((m) => m.datNen(a, ten)).catch(() => {});
}
export function chuanBi(ds: readonly TenTieng[]): void {
  if (mucDang() !== 'tat') void nap().then((m) => m.chuanBi(ds)).catch(() => {});
}
export function datMuc(m: Muc): void {
  muc = m;
  try { localStorage.setItem(KHOA_MUC, m); } catch { /* chỉ giữ trong lần mở này */ }
  void modun?.then((x) => x.capNhat()).catch(() => {});
  bao();
}
/** Người học tự bật tiếng trong lúc làm bài có giờ; hết bài thì quên. */
export function tuBatTieng(): void { tuBat = true; bao(); void modun?.then((x) => x.capNhat()).catch(() => {}); }

export function useMuc(): Muc { return useSyncExternalStore(dangKy, mucDang, () => 'nho'); }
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
  const m = useMuc(), i = useDangIm();
  return m === 'tat' || i ? KHONG : IM;
}
const IM = { 'data-im': '' } as const, KHONG = {};
