/**
 * Máy này chịu được bao nhiêu hiệu ứng. MỘT nguồn cho cả robot lẫn lớp mùa (chủ web 24/12/2026: đẹp mấy mà lag thì bỏ).
 * 'nhe': tuyết đọng nằm yên, không có gì rơi, robot chỉ chớp mắt và ngủ. Thứ tự quyết định:
 *   1. người dùng chọn Đầy đủ hoặc Nhẹ trong Cài đặt: theo đúng ý họ, không tự đổi;
 *   2. lần đo trước còn hạn (một ngày: hôm nay máy bận, mai có thể rảnh);
 *   3. cấu hình: ít nhân, ít bộ nhớ, bật tiết kiệm dữ liệu.
 * Rồi đo thật: 1,5 giây lúc trang vừa yên, và trong lúc người dùng cuộn. Chậm liên tục thì xuống mức nhẹ và nhớ.
 */
export type MucMay = 'du' | 'nhe';
const KHOA = 'cm.mucMay2'; const KHOA_CHON = 'chuDeMua.muc'; const HAN = 24 * 3600_000; let muc: MucMay | null = null; let dangDo = false; let daXem = false; const nghe = new Set<() => void>();
interface May { hardwareConcurrency?: number; deviceMemory?: number; connection?: { saveData?: boolean } }
export const mucTheoMay = (n: May): MucMay => ((n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || n.connection?.saveData ? 'nhe' : 'du');
/** Quá một phần tám số khung dài hơn 50 ms, hoặc khung giữa dài hơn 24 ms. */
export const mucTheoKhung = (ds: number[]): MucMay => { const s = [...ds].sort((a, b) => a - b); return s.length >= 20 && (s[Math.floor(s.length / 2)] > 24 || s.filter((x) => x > 50).length > s.length / 8) ? 'nhe' : 'du'; };
/** Một đoạn cuộn có giật không: từ một phần mười hai số khung trở lên dài hơn 25 ms. */
export const cuonGiat = (ds: number[]): boolean => ds.length >= 12 && ds.filter((x) => x > 25).length >= ds.length / 12;
const lay = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
/** Lần đo đã lưu, dạng "nhe|<lúc đo>"; quá hạn thì coi như chưa đo. */
export const docLuu = (v: string | null, gio: number): MucMay | null => { const m = /^(du|nhe)\|(\d+)$/.exec(v ?? ''); return m && gio - Number(m[2]) < HAN && gio >= Number(m[2]) ? (m[1] as MucMay) : null; };
/** Người dùng đã tự chọn mức trong Cài đặt chưa; `null` = để máy tự quyết. */
export const daChonMuc = (): MucMay | null => { const c = lay(KHOA_CHON); return c === 'nhe' ? 'nhe' : c === 'day' ? 'du' : null; };
const bao = (m: MucMay) => { if (m === muc) return; muc = m; document.documentElement.dataset.mucMay = m; nghe.forEach((f) => f()); };
const luu = (m: MucMay) => { try { localStorage.setItem(KHOA, `${m}|${Date.now()}`); } catch { /* chế độ riêng tư */ } bao(m); };
export function docMuc(): MucMay {
  if (typeof window === 'undefined') return 'du'; if (muc) return muc;
  muc = daChonMuc() ?? docLuu(lay(KHOA), Date.now()) ?? mucTheoMay(navigator as May); document.documentElement.dataset.mucMay = muc; return muc;
}
/** Người dùng vừa đổi mức trong Cài đặt: `null` = bỏ lựa chọn, để máy tự quyết. */
export function datLaiMuc(): void { bao(daChonMuc() ?? docLuu(lay(KHOA), Date.now()) ?? mucTheoMay(navigator as May)); }
const chay = (ms: number, xong: (ds: number[]) => void, dung: () => boolean) => { const ds: number[] = []; let truoc = 0; const dau = performance.now(); const f = (t: number) => { if (document.hidden) return xong([]); if (truoc) ds.push(t - truoc); truoc = t; return t - dau < ms && !dung() ? requestAnimationFrame(f) : xong(ds); }; requestAnimationFrame(f); };
/** Bắt đầu theo dõi, một lần cho cả trang. */
export function doMay(): void {
  if (daXem || docMuc() === 'nhe' || daChonMuc()) return; daXem = true;
  if (!docLuu(lay(KHOA), Date.now())) window.setTimeout(() => { if (document.hidden || dangDo) return; dangDo = true; chay(1500, (ds) => { dangDo = false; if (ds.length) luu(mucTheoKhung(ds)); }, () => false); }, 5000);
  /* Lúc cuộn mới biết máy có kham nổi không. Hai đoạn giật liền nhau là hạ; mỗi trang chỉ theo dõi vài đoạn đầu. */
  let giat = 0; let doan = 0; let cuoi = 0; const san = performance.now() + 2500;
  const khiCuon = () => { cuoi = performance.now(); if (dangDo || cuoi < san || muc === 'nhe') return; dangDo = true; chay(700, (ds) => { dangDo = false; if (ds.length >= 12) { doan += 1; giat = cuonGiat(ds) || mucTheoKhung(ds) === 'nhe' ? giat + 1 : 0; } if (giat >= 2 && !daChonMuc()) luu('nhe'); if (giat >= 2 || doan >= 14) window.removeEventListener('scroll', khiCuon, { capture: true }); }, () => performance.now() - cuoi > 220); };
  window.addEventListener('scroll', khiCuon, { passive: true, capture: true });
}
export const ngheMuc = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
