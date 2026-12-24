/**
 * Mức hiệu ứng đang chạy. MỘT nguồn cho cả robot lẫn lớp mùa. 'du': đủ hiệu ứng. 'nhe': tuyết nằm yên, không có gì rơi, robot chỉ chớp mắt và ngủ.
 * Chủ web 25/12/2026: mặc định ĐẦY ĐỦ cho mọi người, không đoán theo số nhân, bộ nhớ. Thứ tự quyết định:
 *   1. người dùng chọn Đầy đủ hoặc Nhẹ (Cài đặt, bảng chọn chủ đề, nút ở góc): theo đúng ý họ, không bao giờ tự đổi;
 *   2. phao cứu: trong phiên này trang đã giật liên tục thật khi cuộn;
 *   3. còn lại: đầy đủ.
 */
export type MucMay = 'du' | 'nhe';
const KHOA = 'cm.mucMay3'; const KHOA_CHON = 'chuDeMua.muc'; let muc: MucMay | null = null; let daXem = false; const nghe = new Set<() => void>();
/** Một đoạn cuộn có giật thật không: từ một phần sáu số khung trở lên dài hơn 25 ms (tuyết tự nó chỉ làm thêm vài phần trăm). */
export const cuonGiat = (ds: readonly number[]): boolean => ds.length >= 12 && ds.filter((x) => x > 25).length >= ds.length / 6;
/** Phải giật bao nhiêu đoạn cuộn liền nhau thì mới hạ. Một đoạn êm là đếm lại từ đầu. */
export const GIAT_LIEN = 3;
export const demGiat = (dang: number, ds: readonly number[]): number => (ds.length < 12 ? dang : cuonGiat(ds) ? dang + 1 : 0);
export const quyetMuc = (chon: MucMay | null, phien: string | null): MucMay => chon ?? (phien === 'nhe' ? 'nhe' : 'du');
/** Người dùng đã tự chọn mức chưa; `null` = chưa, đang theo mặc định. */
export const daChonMuc = (): MucMay | null => { try { const c = localStorage.getItem(KHOA_CHON); return c === 'nhe' ? 'nhe' : c === 'day' ? 'du' : null; } catch { return chonTam; } };
let chonTam: MucMay | null = null; let phienTam: string | null = null;
const docPhien = () => { try { return sessionStorage.getItem(KHOA); } catch { return phienTam; } };
const bao = (m: MucMay) => { if (m === muc) return; muc = m; document.documentElement.dataset.mucMay = m; nghe.forEach((f) => f()); };
export function docMuc(): MucMay {
  if (typeof window === 'undefined') return 'du'; if (muc) return muc;
  muc = quyetMuc(daChonMuc(), docPhien()); document.documentElement.dataset.mucMay = muc; return muc;
}
/** Người dùng vừa đổi mức, ở bất cứ chỗ nào. `chon` để dùng khi trình duyệt chặn lưu. */
export function datLaiMuc(chon?: MucMay): void { if (chon) chonTam = chon; bao(quyetMuc(daChonMuc(), docPhien())); }
const chay = (ms: number, xong: (ds: number[]) => void, dung: () => boolean) => { const ds: number[] = []; let truoc = 0; const dau = performance.now(); const f = (t: number) => { if (document.hidden) return xong([]); if (truoc) ds.push(t - truoc); truoc = t; return t - dau < ms && !dung() ? requestAnimationFrame(f) : xong(ds); }; requestAnimationFrame(f); };
/** Phao cứu: chỉ theo dõi lúc người dùng cuộn, một lần cho cả trang. Người dùng đã chọn mức thì không theo dõi, đang theo dõi mà chọn thì thôi. */
export function doMay(): void {
  if (daXem || docMuc() === 'nhe' || daChonMuc()) return; daXem = true;
  let giat = 0; let doan = 0; let cuoi = 0; let dangDo = false; const san = performance.now() + 2500;
  const thoi = () => window.removeEventListener('scroll', khiCuon, { capture: true });
  function khiCuon() {
    cuoi = performance.now(); if (dangDo || cuoi < san) return; if (daChonMuc()) { thoi(); return; } dangDo = true;
    chay(700, (ds) => { dangDo = false; if (ds.length >= 12) doan += 1; giat = demGiat(giat, ds); if (giat >= GIAT_LIEN && !daChonMuc()) { phienTam = 'nhe'; try { sessionStorage.setItem(KHOA, 'nhe'); } catch { /* chế độ riêng tư */ } bao('nhe'); } if (giat >= GIAT_LIEN || doan >= 24) thoi(); }, () => performance.now() - cuoi > 220);
  }
  window.addEventListener('scroll', khiCuon, { passive: true, capture: true });
}
export const ngheMuc = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
