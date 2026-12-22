/** Phần tính toán của mô phỏng từng bước — thuần, test được không cần trình duyệt. */
import type { BuocRa, KhoiBuocRa, NutMoPhong } from './kieu';

/** Số bước đã có kết quả: gói tin của bước cuối chưa tới nơi thì chưa tính. */
export const soDaToi = (daGui: number, dangToi: boolean) => (daGui && dangToi ? daGui - 1 : daGui);

export function demKhop(buoc: readonly BuocRa[], daToi: number, dem: KhoiBuocRa['dem']): number {
  if (!dem) return 0;
  return buoc.slice(0, daToi).filter((b) => (!dem.tu || b.tu === dem.tu) && (!dem.ketQua || b.ketQua === dem.ketQua)).length;
}

export interface ViTri { x: number; y: number; lop: string }
/** Chỗ đứng của từng nút (phần trăm khung). Tối đa hai nguồn và một đích ⇒ nguồn bên trái, đích bên phải; bốn nút ⇒ bốn góc (ba nút xếp dọc chồng lên nhau ở 390 px). */
export function xepNut(nut: readonly NutMoPhong[]): Map<string, ViTri> {
  const ra = new Map<string, ViTri>();
  const dich = nut.find((n) => n.dich) ?? (nut.length <= 3 ? nut[nut.length - 1] : undefined);
  if (dich && nut.length <= 3) {
    const nguon = nut.filter((n) => n !== dich);
    const y = nguon.length === 1 ? [50] : [24, 76];
    nguon.forEach((n, i) => ra.set(n.id, { x: 18, y: y[i], lop: `trai${nguon.length}_${i}` }));
    ra.set(dich.id, { x: 82, y: 50, lop: 'dich' });
    return ra;
  }
  const goc = [[18, 24], [82, 24], [82, 76], [18, 76]];
  nut.slice(0, 4).forEach((n, i) => ra.set(n.id, { x: goc[i][0], y: goc[i][1], lop: `goc${i}` }));
  return ra;
}

/** Gói tin đi từ mép nút này tới sát nút kia. */
export function diemGoi(b: BuocRa | undefined, vt: ReadonlyMap<string, ViTri>, daDi: boolean): { x: number; y: number } | null {
  const a = b && vt.get(b.tu); const c = b && vt.get(b.den);
  if (!a || !c) return null;
  const t = daDi ? 0.56 : 0.25;
  return { x: a.x + (c.x - a.x) * t, y: a.y + (c.y - a.y) * t };
}

/** Các cặp nút có nối nhau, mỗi cặp một đường. */
export function duongNoi(buoc: readonly BuocRa[]): [string, string][] {
  const thay = new Map<string, [string, string]>();
  for (const b of buoc) { const k = [b.tu, b.den].sort().join('|'); if (b.tu !== b.den && !thay.has(k)) thay.set(k, [b.tu, b.den]); }
  return [...thay.values()];
}
