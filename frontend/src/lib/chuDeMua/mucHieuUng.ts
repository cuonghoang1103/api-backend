/** Mức hiệu ứng mùa: người dùng chọn Đầy đủ / Nhẹ / Tắt; ngoài ra máy tự hạ bậc khi khung hình dài (24/12/2026). Thuần, có test. */
export type MucHieuUng = 'day' | 'nhe' | 'tat';
/** 0 đủ · 1 ít bông, không xe tuần lộc · 2 không rơi · 3 chỉ đống tuyết tĩnh, là mức Nhẹ (người dùng chọn, hoặc mucMay.ts tự hạ) */
export type Bac = 0 | 1 | 2 | 3;
export const KHOA_BAC = 'chuDeMua.bac';
/** Hạ thêm mấy bậc theo khung giữa (ms). 60 Hz là 16,7. */
export const haBac = (khungGiua: number): 0 | 1 | 2 | 3 => (khungGiua > 60 ? 3 : khungGiua > 38 ? 2 : khungGiua > 24 ? 1 : 0);
export const bacBanDau = (loi: number | undefined, ram: number | undefined, muc: MucHieuUng, luu: string | null): Bac => Math.min(3, Math.max(muc === 'nhe' ? 3 : 0, (loi ?? 8) <= 2 || (ram ?? 8) <= 2 ? 2 : (loi ?? 8) <= 4 || (ram ?? 8) <= 4 ? 1 : 0, /^[0-3]$/.test(luu ?? '') ? Number(luu) : 0)) as Bac;
export const giuaDay = (ds: number[]): number => { const s = [...ds].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] ?? 0; };
