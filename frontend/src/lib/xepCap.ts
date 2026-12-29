/**
 * Xếp các mức từ dễ đến khó để người mới thấy mức của mình trước: N5 → N1, A1 → C2, HSK1 → HSK9 (XEPCAP2912).
 * Máy chủ trả theo thứ tự gặp trong dữ liệu (N5, N1, N4…). Mức lạ đứng cuối, giữ nguyên thứ tự.
 */
function bac(cap: string): number {
  const c = cap.trim().toUpperCase();
  let m = /^N([1-5])$/.exec(c);
  if (m) return 5 - Number(m[1]);
  m = /^([ABC])([12])/.exec(c);
  if (m) return 'ABC'.indexOf(m[1]) * 2 + Number(m[2]) - 1;
  m = /^HSK\s*(\d)/.exec(c);
  return m ? Number(m[1]) - 1 : 99;
}
export const xepCap = (ds: readonly string[]): string[] => ds.map((c, i) => ({ c, i })).sort((a, b) => bac(a.c) - bac(b.c) || a.i - b.i).map((x) => x.c);
