/**
 * Gọi API web đang chạy cho các kịch bản rà (24/12/2026, RAWEB2412).
 * Máy chủ cho một mạng 2.000 lượt trong 15 phút. Rà nhanh là lấy hết phần của người đang dùng web ở cùng mạng: nhạc không phát,
 * Code Lab và app báo 429. Nên: nghỉ 2,5 giây giữa hai lượt, tối đa 300 lượt một lần chạy, gặp 429 là dừng hẳn, không thử lại.
 */
export const NGHI_MS = 2500;
export const TOI_DA = 300;
export class DungRa extends Error {}

export function taoGoiWeb(goc, { nghi = NGHI_MS, toiDa = TOI_DA, tai = fetch } = {}) {
  let n = 0; let truoc = 0; let dung = null;
  return async (duong) => {
    if (dung) throw dung;
    if (n >= toiDa) throw (dung = new DungRa(`đã đủ ${toiDa} lượt gọi, dừng. Dữ liệu đã tải thì lưu ra đĩa rồi dùng lại.`));
    const cho = truoc + nghi - Date.now(); if (n && cho > 0) await new Promise((ok) => setTimeout(ok, cho));
    n += 1; truoc = Date.now(); const r = await tai(goc + duong, { headers: { 'user-agent': 'ra-noi-dung' } });
    if (r.status === 429) throw (dung = new DungRa(`máy chủ báo 429 ở lượt ${n}, dừng hẳn. Đợi ít nhất 15 phút rồi mới chạy lại.`));
    if (!r.ok) throw new Error(`HTTP ${r.status} ${duong}`);
    return (await r.json()).data;
  };
}
