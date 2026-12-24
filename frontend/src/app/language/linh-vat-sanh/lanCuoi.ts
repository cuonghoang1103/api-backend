/** Lần cuối người học ghé sảnh, nhớ trên máy: đọc rồi ghi lại giờ này. Trả về số ngày vắng, null là lần đầu. */
const KHOA_LAN_CUOI = 'langLastSeen';
export function docVaGhiLanCuoi(now: number = Date.now()): number | null {
  let vang: number | null = null;
  try {
    const cu = Number(window.localStorage.getItem(KHOA_LAN_CUOI));
    if (cu > 0) vang = Math.floor((now - cu) / 86_400_000);
    window.localStorage.setItem(KHOA_LAN_CUOI, String(now));
  } catch { /* riêng tư thì coi như lần đầu */ }
  return vang;
}
