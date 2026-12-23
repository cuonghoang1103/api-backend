/** Chữ máy đọc từ trang ảnh ("đề … A. … B. …") tách thành đề và từng phương án, để phòng ôn hiện ngay đúng chỗ trong lúc chờ bản dịch. */
export interface DocMay { de: string; pa: string[] | null }
const DAU = /^([A-Ha-h])\s?[.)]\s*(.*)$/;

/** Chỉ tách khi đọc được đủ `n` phương án theo đúng thứ tự; thiếu dù một ô thì giữ nguyên cả đoạn, không đoán. */
export function tachDocMay(tho: string, n: number): DocMay {
  const dong = tho.split('\n'); const vt: number[] = [];
  // Dò từ dưới lên: đề có thể có danh sách "a. … b. …" của riêng nó, phương án luôn là cụm cuối cùng.
  for (let i = dong.length - 1; i >= 0 && vt.length < n; i--) if (DAU.exec(dong[i])?.[1].toUpperCase() === 'ABCDEFGH'[n - 1 - vt.length]) vt.unshift(i);
  if (n < 2 || vt.length < n) return { de: tho.trim(), pa: null };
  const pa = vt.map((a, k) => [DAU.exec(dong[a])![2], ...dong.slice(a + 1, vt[k + 1] ?? dong.length)].join('\n').trim());
  const de = dong.slice(0, vt[0]).join('\n').trim();
  return de && pa.every(Boolean) ? { de, pa } : { de: tho.trim(), pa: null };
}
export const thoatHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replaceAll('|||', '| | |').replace(/\n/g, '<br>');
/** Trang gốc vốn là tiếng Việt: không cần dịch. */
export const laViet = (s: string) => { const c = s.match(/\p{L}/gu)?.length ?? 0; return c > 12 && (s.match(/[ăâđêôơưạ-ỹáàãéèíìóòõúùý]/gi)?.length ?? 0) / c > 0.12; };
