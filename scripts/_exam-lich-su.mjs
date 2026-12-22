/** So hai bản của cùng một câu trắc nghiệm + dấu vân tay câu (WEB-47). Dùng chung: exam-lich-su-de.mjs và seed. */
import { createHash } from 'node:crypto';

const chuanHoa = (s) => String(s ?? '').split('|||')[0]
  .replace(/<[^<>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\\(?:lt|le|leq)\b/g, '<').replace(/\\(?:gt|ge|geq)\b/g, '>')
  .toLowerCase().replace(/[\s$\\{}.,;:'"“”‘’`]+/g, ' ').trim();
const tu = (s) => new Set(chuanHoa(s).split(' ').filter(Boolean));
/** Độ giống Jaccard theo từ, 1 = giống hệt. */
export const giong = (a, b) => {
  if (chuanHoa(a) === chuanHoa(b)) return 1;
  const x = tu(a); const y = tu(b);
  if (!x.size || !y.size) return 0;
  let chung = 0; for (const t of x) if (y.has(t)) chung++;
  return chung / (x.size + y.size - chung);
};

/** Con số và chữ phủ định: hai câu gần giống hệt nhau mà lệch chỗ này là nói điều khác. */
const cotLoi = (s) => (chuanHoa(s).match(/\d+|\b(?:not?|never|cannot|false|true)\b|n't|n’t|không|chưa/g) ?? []).sort().join(' ');

/** `anhXa[cũ] = mới` khi hai bộ phương án cùng nội dung (đã chuẩn hoá) ; null = không khẳng định được. */
function anhXaPhuongAn(cu, moi) {
  if (cu.length !== moi.length || !cu.length) return null;
  // Chữ y nguyên thì tin chữ gốc trước: chuẩn hoá coi "x<5" với "x\\le 5" là một, đổi chỗ hai câu đó sẽ bị bỏ sót.
  if (new Set(cu).size === cu.length && cu.every((t) => moi.includes(t))) return cu.map((t) => moi.indexOf(t));
  const a = cu.map(chuanHoa); const b = moi.map(chuanHoa);
  if (a.every((t, i) => t === b[i])) return cu.map((_, i) => i); // kể cả khi hai phương án chỉ khác dấu câu
  if (new Set(a).size === a.length && new Set(b).size === b.length && a.every((t) => b.includes(t))) return a.map((t) => b.indexOf(t));
  // Sửa chữ (chính tả, dịch lại) tại chỗ: mỗi phương án phải giống bản cũ CÙNG vị trí rõ hơn mọi vị trí khác.
  const taiCho = cu.every((t, i) => {
    const g = moi.map((m) => giong(t, m));
    return g[i] >= 0.6 && cotLoi(t) === cotLoi(moi[i]) && g.every((x, j) => j === i || x < g[i] - 0.15);
  });
  return taiCho ? cu.map((_, i) => i) : null;
}

/** Cùng đề bài, và ít nhất nửa số phương án cũ còn bóng dáng trong bản mới ⇒ vẫn là câu đó, chỉ viết lại phương án. */
const conBong = (cu, moi) => cu.length > 0 && cu.filter((t) => moi.some((m) => giong(t, m) >= 0.6)).length * 2 >= cu.length;

/**
 * null = không đổi gì ảnh hưởng tới chỉ số phương án · 0 = câu khác · mảng = hoán vị · 'k' = chỉ sửa đáp án ·
 * 'p' = vẫn câu đó nhưng phương án viết lại (không biết đã chọn gì, nhưng bỏ trống thì vẫn là bỏ trống).
 */
export function soSanhCau(cu, moi) {
  if (cu.kind !== moi.kind) return 0;
  if (cu.kind !== 'MCQ') return giong(cu.prompt, moi.prompt) >= 0.5 ? null : 0;
  // Đề cũ còn NGUYÊN trong đề mới và phương án y hệt: chỉ là chép thêm phần đề bị thiếu (WEB-52).
  const boSung = cu.prompt.length > 40 && chuanHoa(moi.prompt).includes(chuanHoa(cu.prompt)) && JSON.stringify(cu.options) === JSON.stringify(moi.options);
  if (!boSung && giong(cu.prompt, moi.prompt) < 0.6) return 0;
  const ax = anhXaPhuongAn(cu.options, moi.options);
  if (!ax) return conBong(cu.options, moi.options) ? 'p' : 0;
  const doiKey = (k) => [...k].sort((x, y) => x - y).join();
  const giuKey = doiKey(cu.key.map((x) => ax[x])) === doiKey(moi.key);
  if (ax.every((x, i) => x === i)) return giuKey ? null : 'k';
  return giuKey ? ax : 'p'; // vừa đổi thứ tự vừa đổi đáp án: hiếm, coi như không chắc
}

/**
 * So hai bản đề theo TỪNG CHỖ: { chỗ: kết quả soSanhCau }, chỗ không đổi thì không ghi. Hai câu gần giống nhau (cùng khuôn
 * hỏi) đứng cạnh nhau mà đề chèn/bỏ/đổi chỗ thì so từng chỗ tưởng là "sửa chữ" ⇒ câu cũ còn y nguyên ở chỗ khác, câu
 * mới vốn đã có ở chỗ khác, hoặc đề đổi số câu và đã lệch từ một chỗ phía trước, thì coi là câu khác.
 */
export function soSanhDe(a, b) {
  const doi = {}; const ka = a.map((q) => JSON.stringify(q)); const kb = b.map((q) => JSON.stringify(q));
  const conNguyen = new Set(kb); const daCo = new Set(ka); let daLech = false;
  for (let j = 0; j < Math.min(a.length, b.length); j++) {
    if (ka[j] === kb[j]) continue;
    const s = conNguyen.has(ka[j]) || daCo.has(kb[j]) || daLech ? 0 : soSanhCau(a[j], b[j]);
    if (s === 0 && a.length !== b.length) daLech = true;
    if (s !== null) doi[j] = s;
  }
  return doi;
}

/**
 * Câu cũ nào là câu mới nào — để seed giữ nguyên mã câu khi đề chèn, bỏ hay đổi chỗ câu (WEB-47). Trước đây ghép theo vị
 * trí: chèn một câu ở đầu là mọi mã câu phía sau trỏ sang câu khác, bookmark/bình luận/đáp án cũ lệch theo.
 * Trả mảng dài bằng `moi`: chỉ số câu cũ, hoặc -1 (tạo mới). Vòng 1: y nguyên tại chỗ · 2: y nguyên ở chỗ khác · 3: cặp giống
 * nhau nhất trong phần còn lại (đề bài trước, rồi số phương án trùng, rồi cùng chỗ) · 4: còn lại theo vị trí, như cũ.
 */
export function ghepCau(cu, moi) {
  const kq = moi.map(() => -1); const dung = new Set();
  const lay = (i, j) => { kq[i] = j; dung.add(j); };
  const rut = (q) => { const o = (q.options ?? []).map((x) => String(x?.text ?? '')); return { prompt: q.prompt ?? '', o, khoa: JSON.stringify([q.prompt ?? '', o]) }; };
  const c = cu.map(rut); const m = moi.map(rut);
  m.forEach((q, i) => { if (i < c.length && c[i].khoa === q.khoa) lay(i, i); });
  m.forEach((q, i) => { if (kq[i] >= 0) return; const j = c.findIndex((x, k) => !dung.has(k) && x.khoa === q.khoa); if (j >= 0) lay(i, j); });

  // Bản chép thêm của một câu đang có thì luôn là câu MỚI: cho nó mã của câu vừa bỏ là lựa chọn cũ hiện dưới câu khác.
  const goc = new Set(c.map((x) => x.khoa)); const banSao = m.map((q, i) => kq[i] < 0 && goc.has(q.khoa));
  const cap = [];
  m.forEach((q, i) => {
    if (kq[i] >= 0 || banSao[i]) return;
    c.forEach((x, j) => {
      if (dung.has(j)) return;
      const g = x.prompt === q.prompt ? 1 : giong(x.prompt, q.prompt);
      const dai = Math.max(x.o.length, q.o.length);
      const pa = dai ? x.o.filter((t) => q.o.includes(t)).length / dai : 0;
      // Đề ngắn dễ giống nhau tình cờ ("Tính 2 + 3" / "Tính 2 + 5") ⇒ phải trùng thêm phương án.
      if (x.prompt === q.prompt || (g >= 0.6 && (x.prompt.length > 40 || pa >= 0.5))) cap.push([g + pa + (i === j ? 0.3 : 0), i, j]);
    });
  });
  cap.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2]);
  for (const [, i, j] of cap) if (kq[i] < 0 && !dung.has(j)) lay(i, j);
  m.forEach((_, i) => { if (kq[i] < 0 && !banSao[i] && i < c.length && !dung.has(i)) lay(i, i); });
  return kq;
}

/**
 * Chỉ số phương án của lượt cũ phải đổi thế nào khi câu `cu` thành `moi`; null = không phải đổi. Trang xem lại
 * (ghepLuotCu.ts) coi MỌI hoán vị trong lịch sử từ 22/12/2026 là "seed đã đổi rồi", nên seed phải dùng đúng phép so
 * sinh ra lịch sử đó — kể cả khi đề bài được sửa chính tả cùng lúc.
 */
export function hoanViCuaSeed(cu, moi) {
  const s = soSanhCau(cu, moi);
  return Array.isArray(s) ? s : null;
}

/** 6 ký tự hex: đề bài + phương án + đáp án. */
export const vanTayCau = (q) => createHash('sha1')
  .update(JSON.stringify([q.kind, q.prompt, q.options, [...q.key].sort((a, b) => a - b)])).digest('hex').slice(0, 6);
