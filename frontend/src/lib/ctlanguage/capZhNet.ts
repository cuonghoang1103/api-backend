/** Các cấp của trang luyện viết chữ Hán tiếng Trung (thuần, test chung với zhNetTienDo.test.ts). */

/** Khớp `CAP_ZH_NET` ở server. `7-9-1` … `7-9-4` là bốn PHẦN của nhóm 7–9 (chuẩn không tách từng cấp 7, 8, 9). */
export const CAP_ZH_NET = ['1', '2', '3', '4', '5', '6', '7-9-1', '7-9-2', '7-9-3', '7-9-4'] as const;
export type CapZhNet = (typeof CAP_ZH_NET)[number];
/** Tổng số chữ của danh sách (300 chữ × 10). */
export const SO_CHU_ZH_NET = 3000;

export const laNhomCao = (c: CapZhNet): boolean => c.startsWith('7-9-');
/** "5" ⇒ "5"; "7-9-2" ⇒ "7–9 · 2/4". */
export const tenCapZh = (c: CapZhNet): string => (laNhomCao(c) ? `7–9 · ${c.slice(4)}/4` : c);
