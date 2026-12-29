/**
 * Thứ tự cấp cho hàng nút lọc ở trang chữ Hán (29/12/2026).
 *
 * CSDL trả `distinct level` không theo thứ tự nào nên hàng nút từng hiện N5, N1, N4… Thứ tự đúng là thứ tự học:
 * N5 → N1, HSK 1 → 6 → nhóm 7–9, cấp lạ sau cùng, rồi tới nhãn khoá học (JPD113…).
 */
function hang(cap: string): number {
  const n = /^N([1-5])$/i.exec(cap);
  if (n) return 5 - Number(n[1]);
  const h = /^HSK\s*(\d)/i.exec(cap);
  if (h) return 10 + Number(h[1]);
  return 99;
}

/** Xếp cấp theo thứ tự học, bỏ trùng; nhãn khoá (extraLevels) đứng sau mọi cấp chính. */
export function xepCapHanzi(cap: Iterable<string | null>, nhan: Iterable<string> = []): string[] {
  const xep = (ds: string[]) => ds.sort((a, b) => hang(a) - hang(b) || a.localeCompare(b, 'en', { numeric: true }));
  const chinh = xep([...new Set(cap)].filter((c): c is string => !!c));
  return [...chinh, ...xep([...new Set(nhan)].filter((c) => c && !chinh.includes(c)))];
}
