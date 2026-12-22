/**
 * Hai việc nhỏ về chữ ở vỏ mới, hàm THUẦN. Dữ liệu bài không đổi; bản cũ vẫn hiện nguyên văn.
 *  - Tiêu đề kiểu "Trả lời ngắn (phần này sách chưa có)" ⇒ "Trả lời ngắn" + nhãn nhỏ "Bổ sung".
 *  - Ô bảng là một câu tiếng Anh trọn vẹn ⇒ có loa.
 */
export function tachBoSung(t: string): { chu: string; co: boolean } {
  const x = t
    .replace(/^Phần này sách chưa có\s*(?:[—–.:-])\s*/i, '')
    .replace(/\s*\(phần (?:này )?sách chưa có\)/i, '')
    .replace(/\s*[—–-]\s*phần (?:này )?sách chưa có$/i, '')
    .replace(/\(bổ sung ngoài sách;\s*/i, '(');
  if (x === t || !x.trim()) return { chu: t, co: false };
  const c = x.trim();
  return { chu: c[0].toUpperCase() + c.slice(1), co: true };
}

/** Câu để máy đọc, hoặc null khi ô không phải một câu tiếng Anh trọn vẹn (công thức, từ rời, câu sai gạch ngang, có tiếng Việt). */
export function cauDocDuoc(o: string): string | null {
  if (/~~|[+=→_/…|]|\.\.\./.test(o.replace(/==/g, ''))) return null;
  const c = o.replace(/\*\*|==|\*/g, '').trim();
  if (c.length > 260 || !/^["“'‘]?[A-Z][A-Za-z0-9 ,;:'’‘"“”%£$€.!?()–—-]*[.!?]["”’)]?$/.test(c)) return null;
  const tran = c.replace(/["“”]/g, '');
  return tran.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length >= 3 ? tran : null;
}
/** Câu hỏi đã tự mang số của đề ("14. …", "**14** …") ⇒ không in thêm số thứ tự 1, 2, 3 bên cạnh. */
export const coSoRieng = (q: string) => /^(?:\d+\s?[.)]|\(\d+\)|\d+(?:$|\s+_)|\*\*\(?\d+\)?[.)]?\*\*)/.test(q.trim());
