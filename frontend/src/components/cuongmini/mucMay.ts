/**
 * BỘ ĐIỀU TIẾT CHUNG cho mọi hiệu ứng (tuyết, xe tuần lộc, quà, robot, làng): một nguồn, bốn nấc. Luật ở luatMuot.ts (thuần, có test); tệp này chỉ đo và báo.
 * Chủ web 25/12/2026: "mượt trên mọi máy mà vẫn thấy đầy đủ mọi thứ cute". Mặc định ĐỦ cho mọi người, không đoán theo số nhân, bộ nhớ; chỉ hạ khi đo thấy giật thật.
 *   1. người dùng chọn Đầy đủ hoặc Nhẹ (Cài đặt, bảng chủ đề, nút ở góc): theo đúng ý họ, không bao giờ tự đổi;
 *   2. còn lại: đo khung hình lúc cuộn, cộng với các khung hiệu ứng tự báo lúc đứng yên; hạ nhanh, nâng chậm.
 * Đọc: `docNac()` (0 đủ tới 3 thưa nhất, gọi mỗi khung được), `ngheNac`. Báo: `baoKhung(trễ, vẽ)`. `docMuc()` là cách đọc cũ hai mức, 'nhe' = nấc 3.
 */
import { BAT_DAU, GOM, NAC_CUOI, buoc, doDoan, khungCham, xepHang, type Nac, type TrangThai } from './luatMuot';

export type { Nac } from './luatMuot';
export type MucMay = 'du' | 'nhe';
const KHOA = 'cm.nac'; const KHOA_CHON = 'chuDeMua.muc';
let nac: Nac = 0; let tt: TrangThai | null = null; const nghe = new Set<() => void>(); let chonTam: MucMay | null = null; let phienTam: string | null = null;
/** Người dùng đã tự chọn mức chưa; `null` = chưa, đang theo mặc định. */
export const daChonMuc = (): MucMay | null => { try { const c = localStorage.getItem(KHOA_CHON); return c === 'nhe' ? 'nhe' : c === 'day' ? 'du' : null; } catch { return chonTam; } };
/** Nấc nhớ trong phiên: "nấc,sàn". */
export const docNho = (tho: string | null): [Nac, Nac] => { const m = /^([0-3]),([0-3])$/.exec(tho ?? ''); return m ? [Number(m[1]) as Nac, Number(m[2]) as Nac] : [0, 0]; };
const docPhien = () => { try { return sessionStorage.getItem(KHOA); } catch { return phienTam; } };
const ghiPhien = (t: TrangThai) => { phienTam = `${t.nac},${t.san}`; try { sessionStorage.setItem(KHOA, phienTam); } catch { /* chế độ riêng tư */ } };
/** Người dùng chọn thì theo họ, chưa chọn thì theo phép đo. */
export const quyetNac = (chon: MucMay | null, do2: Nac): Nac => (chon === 'nhe' ? NAC_CUOI : chon === 'du' ? 0 : do2);
const ve = () => { const h = document.documentElement; h.dataset.nac = String(nac); h.dataset.mucMay = nac === NAC_CUOI ? 'nhe' : 'du'; };
const san = (): TrangThai => { if (!tt) { const [a, b] = docNho(docPhien()); tt = BAT_DAU(a, b); nac = quyetNac(daChonMuc(), a); ve(); } return tt; };
const dat = (n: Nac) => { if (n === nac) return; nac = n; ve(); nghe.forEach((f) => f()); };

export const docNac = (): Nac => { if (!tt && typeof window !== 'undefined') san(); return nac; };
export const docMuc = (): MucMay => (docNac() === NAC_CUOI ? 'nhe' : 'du');
export const ngheNac = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
export const ngheMuc = ngheNac;
/** Người dùng vừa đổi mức, ở bất cứ chỗ nào. `chon` để dùng khi trình duyệt chặn lưu. */
export function datLaiMuc(chon?: MucMay): void { if (chon) chonTam = chon; if (typeof window === 'undefined') return; dat(quyetNac(daChonMuc(), san().nac)); }

const them = (ds: { giat: number; max: number; so: number }) => { const cu = san(); const moi = buoc(cu, ds, performance.now()); tt = moi; if (moi.nac !== cu.nac || moi.san !== cu.san) ghiPhien(moi); if (!daChonMuc()) dat(moi.nac); };

// ── Hiệu ứng tự báo khung của mình lúc đứng yên ──
let gom = 0; let cham = 0; let lauNhat = 0;
/** Một khung hiệu ứng vừa vẽ: tới trễ so với hẹn bao nhiêu ms, vẽ mất bao nhiêu ms. Chỉ cộng số. Trình duyệt bóp hẹn giờ ở tab ẩn thì trễ cả giây: bỏ. */
export function baoKhung(tre: number, veMat: number): void {
  if (tre > 900) return; gom += 1; if (khungCham(tre, veMat)) cham += 1; if (tre + veMat > lauNhat) lauNhat = tre + veMat;
  if (gom < GOM) return; const d = { giat: cham / gom, max: lauNhat, so: gom }; gom = cham = lauNhat = 0;
  /* Đứng yên thì vài khung chậm không ai thấy: chỉ kể khi nặng rõ, và không lấy lúc yên làm bằng chứng để nâng. */ if (d.giat >= 0.25) them({ ...d, giat: Math.min(0.33, d.giat) });
}

// ── Đo lúc cuộn ──
const DAI_DOAN = 700; let daXem = false;
/** Gắn một lần cho cả trang. Chỉ đếm khung trong lúc người dùng cuộn; trang êm hoài thì đo thưa dần. */
export function doMay(): void {
  if (daXem || typeof window === 'undefined') return; daXem = true; san();
  let cuoi = 0; let dang = false; let nghiToi = performance.now() + 2500; let emLien = 0;
  const mau = () => { const ds: number[] = []; let truoc = 0; const dau = performance.now(); const xong = () => { dang = false; const d = document.hidden ? null : doDoan(ds); if (!d) return; const h = xepHang(d); emLien = h === 'em' ? emLien + 1 : 0; nghiToi = performance.now() + (emLien > 8 ? 5000 : 300); them(d); };
    const f = (t: number) => { if (document.hidden) { xong(); return; } if (truoc) ds.push(t - truoc); truoc = t; if (t - dau < DAI_DOAN && performance.now() - cuoi < 220) requestAnimationFrame(f); else xong(); }; requestAnimationFrame(f); };
  window.addEventListener('scroll', () => { cuoi = performance.now(); if (dang || cuoi < nghiToi || daChonMuc()) return; dang = true; mau(); }, { passive: true, capture: true });
}
