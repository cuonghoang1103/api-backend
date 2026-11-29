/** Tiến độ luyện viết chữ HSK trên máy (thuần, test: npx tsx --test frontend/src/lib/ctlanguage/zhNetTienDo.test.ts). */
/* ── Tiến độ trên máy (localStorage) ─────────────────────────────────────── */

/** `nho` = đã viết đúng từ trí nhớ ít nhất một lần; `sai` = số nét sai ít nhất ở một lần viết hết chữ. */
export type TienDoChu = { nho: boolean; sai: number | null; lan: number };
const KHOA = 'ctl:zh-viet-chu:v1';

export function docTienDo(): Record<string, TienDoChu> {
  try { return JSON.parse(localStorage.getItem(KHOA) ?? '{}') as Record<string, TienDoChu>; } catch { return {}; }
}

/** Ghi một lần viết hết chữ. Thuần (trả bản mới) để test được; `luu` ghi xuống máy. */
export function ghiLanViet(td: Record<string, TienDoChu>, c: string, sai: number, tuTriNho: boolean): Record<string, TienDoChu> {
  const cu = td[c] ?? { nho: false, sai: null, lan: 0 };
  return {
    ...td,
    [c]: {
      // Chỉ viết từ trí nhớ mà sai ≤ 1 nét mới tính là "nhớ" — tô theo mẫu không chứng minh gì.
      nho: cu.nho || (tuTriNho && sai <= 1),
      sai: cu.sai === null ? sai : Math.min(cu.sai, sai),
      lan: cu.lan + 1,
    },
  };
}

export function luuTienDo(td: Record<string, TienDoChu>) {
  try { localStorage.setItem(KHOA, JSON.stringify(td)); } catch { /* đầy bộ nhớ / chế độ riêng tư — bỏ qua */ }
}
