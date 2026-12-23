/**
 * Dấu "$" là tiền hay ký tự in ra, KHÔNG phải mở công thức (23/12/2026).
 *
 * KaTeX coi mọi cặp `$…$` là công thức, nên "$25,000 is 80%… over $30,000" biến thành một dòng chữ nghiêng dính liền, và đáp án in
 * ra "$$$" thành lỗi đỏ. Hàm này đi qua phần CHỮ của HTML đã lọc (bỏ qua <pre>, <code>), ghép cặp "$" đúng như KaTeX, rồi bọc những
 * dấu không phải công thức vào một <span> riêng. KaTeX chỉ ghép cặp trong cùng một nút chữ nên dấu đó hiện nguyên là "$".
 * Chỉ bọc dấu "$", không sửa chữ nào khác.
 */
const BOC = '<span>$</span>';
const TU = '[A-Za-zÀ-ỹ]';
/** Ba từ thường liền nhau, có một từ từ bốn chữ cái, là câu chữ (`ab, bc, cd` là các cạnh của đồ thị). Từ viết HOA hết không tính: `\\{HHT, HTT, THT\\}` là một tập hợp. */
const TU_THUONG = '(?![A-Z]+(?![A-Za-zÀ-ỹ]))[A-Za-zÀ-ỹ]{2,}';
const BA_TU = new RegExp(`${TU_THUONG}[,;:]? ${TU_THUONG}[,;:]? ${TU_THUONG}`, 'g');
/** Phép tính bị cắt giữa chừng: "1,000 + ", "500+0 = " — phần trước dấu "$" của số tiền kế tiếp. */
const SO = '(?:\\d{1,3}(?:[.,]\\d{3})+|\\d+(?:[.,]\\d+)?)';
const TOAN = '(?:\\s*[-+−–=/×*]\\s*|\\sx\\s)';
const TINH_DO = new RegExp(`^\\s?${SO}(?:${TOAN}${SO})*(?:${TOAN}|\\s\\()[-−(]?$`);
const CHU_DAI = new RegExp(`${TU}{4,}`);
const laCauChu = (s: string) => (s.match(BA_TU) ?? []).some((m) => CHU_DAI.test(m));
const TIEN = new RegExp(`^\\s?\\d{1,3}(?:[.,]?\\d{3})*(?:[.,]\\d+)?(?:[KMBkmb]|\\s?%)?(?:[,;.)]?\\s+(?:[–—-]\\s+)?[("“]?${TU}{2,}|/${TU}{3,})`);

/** Phần giữa hai dấu "$" có phải công thức không. `mot` = đang xét cặp "$…$" đơn. */
export function laCongThuc(t: string, mot = true): boolean {
  if (!/[\p{L}\p{N}]/u.test(t)) return mot && !/^[\s,.]*$/.test(t) && /^\s*[\\=<>+\-*/.,()[\]|^_{}≤≥≠∈∪∩∅]+\s*$/.test(t); // chỉ có ký hiệu: `$=$`
  const tran = t.replace(/\\(?:text|textbf|textit|mathrm|mathbf|mathit|operatorname|mbox)\s*\{[^{}]*\}/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ');
  if (laCauChu(tran)) return false;
  if (!mot || !/^\s?\d/.test(t)) return true;
  // Bắt đầu bằng số: "$1,000 + Side3 50% x $", "$2.500 − $" là hai số tiền trong một phép tính viết bằng chữ, không phải công thức.
  if ((!t.includes('\\') && CHU_DAI.test(tran)) || (TINH_DO.test(t) && /\s|[.,]\d/.test(t))) return false; // `$5+$` (không dấu cách) vẫn là công thức
  return /\\[a-zA-Z]|[=^_]/.test(t) || !TIEN.test(t);
}

/** Vị trí dấu đóng, theo đúng luật KaTeX: bỏ qua ký tự sau "\\" và phần trong ngoặc nhọn. */
function timDong(s: string, tu: string, i: number): number {
  let sau = 0;
  for (; i < s.length; i++) {
    if (sau <= 0 && s.startsWith(tu, i)) return i;
    if (s[i] === '\\') i++; else if (s[i] === '{') sau++; else if (s[i] === '}') sau--;
  }
  return -1;
}

function xuLyChu(s: string): string {
  let ra = '';
  for (let i = 0; i < s.length;) {
    if (s[i] === '\\' && s[i + 1] === '$') { ra += BOC; i += 2; continue; }
    if (s[i] !== '$') { ra += s[i++]; continue; }
    const doi = s[i + 1] === '$'; const mo = doi ? '$$' : '$';
    const j = timDong(s, mo, i + mo.length);
    if (j > i + mo.length && laCongThuc(s.slice(i + mo.length, j), !doi)) { ra += s.slice(i, j + mo.length); i = j + mo.length; continue; }
    ra += BOC; i++;
  }
  return ra;
}

export function tachDoLa(html: string): string {
  if (!html || !html.includes('$')) return html;
  let trongMa = 0;
  return html.split(/(<[^>]*>)/).map((k) => {
    if (k.startsWith('<') && k.endsWith('>')) {
      if (/^<(?:pre|code)\b/i.test(k)) trongMa++; else if (/^<\/(?:pre|code)\b/i.test(k)) trongMa = Math.max(0, trongMa - 1);
      return k;
    }
    return trongMa ? k : xuLyChu(k);
  }).join('');
}
