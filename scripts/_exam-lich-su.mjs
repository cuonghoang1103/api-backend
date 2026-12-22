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

/** `anhXa[cũ] = mới` khi hai bộ phương án cùng nội dung (đã chuẩn hoá) ; null = không khẳng định được. */
function anhXaPhuongAn(cu, moi) {
  if (cu.length !== moi.length || !cu.length) return null;
  const a = cu.map(chuanHoa); const b = moi.map(chuanHoa);
  if (a.every((t, i) => t === b[i])) return cu.map((_, i) => i); // kể cả khi hai phương án chỉ khác dấu câu
  if (new Set(a).size === a.length && new Set(b).size === b.length && a.every((t) => b.includes(t))) return a.map((t) => b.indexOf(t));
  // Sửa chữ (chính tả, dịch lại) tại chỗ: mỗi phương án phải giống bản cũ CÙNG vị trí rõ hơn mọi vị trí khác.
  const taiCho = cu.every((t, i) => {
    const g = moi.map((m) => giong(t, m));
    return g[i] >= 0.6 && g.every((x, j) => j === i || x < g[i] - 0.15);
  });
  return taiCho ? cu.map((_, i) => i) : null;
}

/** null = không đổi gì ảnh hưởng tới chỉ số phương án · 0 = câu khác · mảng = hoán vị · 'k' = chỉ sửa đáp án. */
export function soSanhCau(cu, moi) {
  if (cu.kind !== moi.kind) return 0;
  if (cu.kind !== 'MCQ') return giong(cu.prompt, moi.prompt) >= 0.5 ? null : 0;
  if (giong(cu.prompt, moi.prompt) < 0.6) return 0;
  const ax = anhXaPhuongAn(cu.options, moi.options);
  if (!ax) return 0;
  const doiKey = (k) => [...k].sort((x, y) => x - y).join();
  const giuKey = doiKey(cu.key.map((x) => ax[x])) === doiKey(moi.key);
  if (ax.every((x, i) => x === i)) return giuKey ? null : 'k';
  return giuKey ? ax : 0; // vừa đổi thứ tự vừa đổi đáp án: hiếm, coi như không chắc
}

/**
 * Câu cũ nào là câu mới nào — để seed giữ nguyên mã câu khi đề chèn, bỏ hay đổi chỗ câu (WEB-47). Trước đây ghép theo vị
 * trí: chèn một câu ở đầu là mọi mã câu phía sau trỏ sang câu khác, bookmark/bình luận/đáp án cũ lệch theo.
 * Trả mảng dài bằng `moi`: chỉ số câu cũ, hoặc -1 (tạo mới). Vòng 1: y nguyên tại chỗ · 2: đề bài + phương án y nguyên ở chỗ
 * khác · 3: cùng đề bài · 4: còn lại thì theo vị trí (sửa nội dung tại chỗ, như cũ).
 */
export function ghepCau(cu, moi) {
  const kq = moi.map(() => -1); const dung = new Set();
  const lay = (i, j) => { kq[i] = j; dung.add(j); };
  const pa = (q) => JSON.stringify((q.options ?? []).map((o) => String(o?.text ?? '')));
  const vong = [(a, b) => a.prompt === b.prompt && pa(a) === pa(b), (a, b) => a.prompt === b.prompt, (a, b) => a.prompt.length > 40 && giong(a.prompt, b.prompt) >= 0.8 && pa(a) === pa(b)];
  const c = cu.map((q) => ({ prompt: q.prompt ?? '', options: q.options })); const m = moi.map((q) => ({ prompt: q.prompt ?? '', options: q.options }));
  for (const khop of vong) {
    m.forEach((q, i) => { if (kq[i] < 0 && i < c.length && !dung.has(i) && khop(c[i], q)) lay(i, i); });
    m.forEach((q, i) => { if (kq[i] >= 0) return; const j = c.findIndex((x, k) => !dung.has(k) && khop(x, q)); if (j >= 0) lay(i, j); });
  }
  m.forEach((_, i) => { if (kq[i] < 0 && i < c.length && !dung.has(i)) lay(i, i); });
  return kq;
}

/** 6 ký tự hex: đề bài + phương án + đáp án. */
export const vanTayCau = (q) => createHash('sha1')
  .update(JSON.stringify([q.kind, q.prompt, q.options, [...q.key].sort((a, b) => a - b)])).digest('hex').slice(0, 6);
