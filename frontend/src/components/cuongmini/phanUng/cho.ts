/** Con lớn đứng đâu. Thuần: DOM chỉ hỏi qua `vuong`. */
export interface O { x: number; y: number; w: number; h: number }
/** Bề ngang con lớn theo bề ngang màn hình (px). */
export const coLon = (w: number): number => (w < 640 ? Math.round(Math.min(130, Math.max(110, w * 0.32))) : w < 1100 ? 160 : 190);
/** Chỗ đứng ngay góc con nhỏ, nở lên trên và sang trái. Vướng nút, ô nhập, đáp án thì nhỏ lại, rồi nhích lên; kín hẳn thì `null` (con nhỏ tự diễn tại chỗ). */
export function chonCho(nut: O, man: { w: number; h: number }, vuong: (o: O) => boolean): { x: number; y: number; co: number } | null {
  const lon = coLon(man.w); const phai = Math.min(man.w - 6, nut.x + nut.w + 12); const day = Math.min(man.h - 4, nut.y + nut.h + 8); const buoc = Math.round(lon * 0.3);
  const thu = (co: number, len: number) => { const c = { x: Math.max(0, phai - co), y: day - co - len, co }; return c.y >= 60 && !vuong({ x: c.x, y: c.y, w: co, h: co }) ? c : null; };
  for (const co of [lon, Math.round(lon * 0.88)]) { const c = thu(co, 0); if (c) return c; }
  for (let len = buoc; len <= man.h * 0.42; len += buoc) { const c = thu(lon, len) ?? thu(Math.round(lon * 0.88), len); if (c) return c; }
  return thu(Math.round(lon * 0.66), 0);
}
