/**
 * Máy này chịu được bao nhiêu trò. 'nhe': robot chỉ chớp mắt và ngủ, không làm trò (chủ web 24/12/2026: đẹp mấy mà lag thì bỏ).
 * Xét ngay: ít nhân, ít bộ nhớ, bật tiết kiệm dữ liệu. Rồi đo thật một lần lúc trang rảnh: khung hình dài quá thì cũng xuống mức nhẹ, nhớ cho cả phiên.
 */
export type MucMay = 'du' | 'nhe';
const KHOA = 'cm.mucMay'; let muc: MucMay | null = null; let dangDo = false; const nghe = new Set<() => void>();
interface May { hardwareConcurrency?: number; deviceMemory?: number; connection?: { saveData?: boolean } }
export const mucTheoMay = (n: May): MucMay => ((n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || n.connection?.saveData ? 'nhe' : 'du');
/** Quá một phần tám số khung dài hơn 50 ms, hoặc khung giữa dài hơn 24 ms. */
export const mucTheoKhung = (ds: number[]): MucMay => { const s = [...ds].sort((a, b) => a - b); return s.length >= 20 && (s[Math.floor(s.length / 2)] > 24 || s.filter((x) => x > 50).length > s.length / 8) ? 'nhe' : 'du'; };
const luu = (m: MucMay) => { muc = m; try { sessionStorage.setItem(KHOA, m); } catch { /* chế độ riêng tư */ } nghe.forEach((f) => f()); };
export function docMuc(): MucMay {
  if (typeof window === 'undefined') return 'du'; if (muc) return muc;
  try { const s = sessionStorage.getItem(KHOA); if (s === 'nhe' || s === 'du') { muc = s; return s; } } catch { /* như trên */ }
  muc = mucTheoMay(navigator as May); return muc;
}
/** Đo 1,5 giây, bắt đầu khi trang đã tải xong được một lúc. Tab ẩn thì bỏ, lần sau đo. */
export function doMay(): void {
  if (dangDo || docMuc() === 'nhe') return; try { if (sessionStorage.getItem(KHOA)) return; } catch { return; } dangDo = true;
  window.setTimeout(() => {
    const ds: number[] = []; let truoc = 0; const dau = performance.now();
    const f = (t: number) => { if (document.hidden) { dangDo = false; return; } if (truoc) ds.push(t - truoc); truoc = t; if (t - dau < 1500) requestAnimationFrame(f); else { dangDo = false; luu(mucTheoKhung(ds)); } };
    requestAnimationFrame(f);
  }, 5000);
}
export const ngheMuc = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
