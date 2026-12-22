/**
 * Vị trí nghe THEO TỪNG BÀI (MUS-01, 22/12/2026). Trước đó `cuong-music-v2` giữ một `currentTime` chung nên giây đang nghe ở
 * bài này bị áp sang bài khác. Nay mỗi bài một số, lưu ở máy và gửi lên tài khoản.
 */
const KHOA = 'nhac-vi-tri-v1';
const TOI_DA = 200;
/** Bài dài (mixset, podcast): bấm lại là nghe tiếp. Bài thường bấm lại là nghe từ đầu, chỉ nhớ chỗ khi mở lại trang. */
export const BAI_DAI_GIAY = 10 * 60;

type So = Record<string, { g: number; l: number }>;
const doc = (): So => { try { return JSON.parse(localStorage.getItem(KHOA) ?? '{}') as So; } catch { return {}; } };
const ghi = (s: So) => {
  const e = Object.entries(s).sort((a, b) => b[1].l - a[1].l).slice(0, TOI_DA);
  try { localStorage.setItem(KHOA, JSON.stringify(Object.fromEntries(e))); } catch { /* hết chỗ / chế độ riêng tư */ }
};

/** Có đáng nhớ không: mới nghe vài giây hoặc sắp hết bài ⇒ lần sau nghe từ đầu. */
export const nenNho = (giay: number, tong: number) => Number.isFinite(giay) && giay >= 5 && !(tong > 0 && giay > tong - 10);

export function docViTri(id: string | null | undefined): number {
  if (!id || typeof window === 'undefined') return 0;
  const g = doc()[id]?.g;
  return typeof g === 'number' && Number.isFinite(g) && g > 0 ? g : 0;
}
/** Trả về giây đã nhớ (0 = đã xoá). */
export function nhoViTri(id: string, giay: number, tong: number, luc = Date.now()): number {
  const s = doc(); const g = nenNho(giay, tong) ? Math.round(giay * 10) / 10 : 0;
  if (g) s[id] = { g, l: luc }; else delete s[id];
  ghi(s);
  return g;
}
/** Trộn vị trí từ tài khoản: chỉ thêm bài máy này chưa có, không đè chỗ vừa nghe ở đây. */
export function tronViTri(tuMayChu: Record<string, number>): void {
  const s = doc();
  for (const [id, g] of Object.entries(tuMayChu)) if (!s[id] && g > 0) s[id] = { g, l: 0 };
  ghi(s);
}
