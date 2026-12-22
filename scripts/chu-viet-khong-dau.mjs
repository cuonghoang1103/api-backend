/**
 * Bắt chữ Việt lọt vào bản tiếng Anh, kể cả chữ KHÔNG dấu ("ai", "sai", "xem") mà phép tìm dấu bỏ sót. THUẦN, dùng chung.
 *
 *   import { chuVietLot, giongHet } from './chu-viet-khong-dau.mjs';
 *   chuVietLot('who, where from')            // []
 *   chuVietLot('ai, where from')             // ['ai']
 *   giongHet({ sai: 'Sai', run: 'Run' }, { sai: 'Sai', run: 'Run' })   // [{ duong: 'sai', chu: 'Sai', nghi: true }, { duong: 'run', … nghi: false }]
 *
 * Bỏ qua: mã giữa hai dấu `…`, thẻ HTML, tên tệp/định danh (dính . / _ - [ ] = :), tên riêng viết hoa giữa câu.
 */
export const CO_DAU = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
/** Dấu trên từ mượn của tiếng Anh (café, résumé, naïve) và tên đơn vị tiền không phải chữ Việt sót. */
export const coDauViet = (s) => CO_DAU.test(s.replace(/(?<!\p{L})(?:caf[eé]|r[eé]sum[eé]|clich[eé]|expos[eé]|B[eé]zier|d[eé]j[aà] vu|voil[aà])s?(?!\p{L})/giu, ' ').replace(/(?<=\d)đ(?!\p{L})/gu, ''));
/** Không trùng từ tiếng Anh nào: gặp một chữ là đủ. */
const CHAC = new Set(('ai sai khi cho theo xem hai ba trong ghi giao gom xong xoay nhanh nhau quay trang tranh trung tay ngay khung khoa nghe nghi ngon trao tra thay thua chung danh canh kho cung nay vai xa ' +
  // viết không dấu (kết quả in ra từ script, nhãn gõ vội)
  'khong duoc nhung cua cac mot voi nguoi nhieu truoc sau tren duoi vao luot dong lenh loi dung doc bai chuong cau hoi buoc lan mau chay moi cu bang phut giay thu tep tim tao xoa sua luu gui nhan mat khau may chu mang cong ngu nghia vi du thuc hanh tat nguon hinh lam lai tiep dem').split(' '));
/** Có nghĩa tiếng Anh, là viết tắt hay tên quen ("trung" thì không): chỉ tính khi đi cùng một chữ Việt khác. */
const NGO = new Set('hay sang qua ra tin ban me may man can con do la co an bi va hoa mai lan cong mang doc du lam lai mat dung dong bang tim tat ba cu vi trong chu hoi xa vai loi hinh dem tay tra trang nay cung thu mau bai cau kho nghi than thanh tan pha song ma no nam sao gian to ten so i a'.split(' '));

/** Tên người hay gặp: viết hoa ở đầu câu thì là tên ("Khoa follows a tutorial"). */
const TEN = new Set('khoa trang thanh trung hoa mai danh khanh lan nam minh son'.split(' '));

/** Chữ thường của câu: bỏ mã, thẻ, định danh. */
const boMa = (s) => s.replace(/`[^`]*`/g, ' ').replace(/<[^>]+>/g, ' ');

/** Các chữ Việt còn trong một câu đáng lẽ là tiếng Anh. Rỗng = sạch. `ma: true` cho dòng log/kết quả (cần hai chữ mới kết luận). */
export function chuVietLot(s, { ma = false } = {}) {
  const van = boMa(s);
  const tu = [...van.matchAll(/(?<![\p{L}\p{N}._/\\[\](){}=:@$#'’-])\p{L}+(?![\p{L}\p{N}_/\\[\]={}@$'’-]|[.:(][\p{L}\p{N}])/gu)].map((m, i) => ({ w: m[0], dau: i === 0 }));
  // Viết hoa giữa câu là tên riêng ("An", "Trang"); viết hoa cả chữ là viết tắt ("AI").
  const thuong = tu.filter((x) => /^\p{Ll}+$/u.test(x.w) || (x.dau && /^\p{Lu}\p{Ll}+$/u.test(x.w) && !(tu.length > 2 && TEN.has(x.w.toLowerCase())))).map((x) => x.w.toLowerCase());
  const chac = thuong.filter((w) => CHAC.has(w) && !NGO.has(w));
  const ngo = thuong.filter((w) => NGO.has(w) && !['a', 'i', 'to', 'so', 'do', 'me', 'can', 'no', 'an', 'man', 'may', 'con', 'ten', 'ban', 'than', 'song', 'tan'].includes(w));
  if (chac.length >= (ma ? 2 : 1) || (chac.length && ngo.length)) return [...chac, ...ngo];
  // Nhãn rất ngắn gồm toàn chữ nghi ("tra", "trang", "hay").
  if (!ma && ngo.length && ngo.length * 2 > thuong.length && tu.length <= 3) return ngo;
  return ngo.length >= 3 && ngo.length * 2 > thuong.length ? ngo : [];
}

/** So hai cây nhãn cùng khung: chỗ nào VI và EN y hệt nhau. `nghi` = có chữ Việt (có hay không dấu) ⇒ quên dịch. */
export function giongHet(vi, en, bo = [], duong = '') {
  if (typeof vi === 'string') return typeof en === 'string' && vi.trim() && vi === en && /\p{L}{2}/u.test(vi) ? [{ duong, chu: vi, nghi: coDauViet(vi) || chuVietLot(vi).length > 0 }] : [];
  if (!vi || typeof vi !== 'object' || !en || typeof en !== 'object') return [];
  return Object.keys(vi).filter((k) => !bo.includes(k)).flatMap((k) => giongHet(vi[k], en[k], bo, duong ? `${duong}.${k}` : k));
}
