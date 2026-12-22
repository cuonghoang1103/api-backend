// Bộ kiểm máy cho đáp án quiz (QUIZ2212). kiemCau ⇒ danh sách lý do hỏng (rỗng = đạt); kiemQuiz ⇒ phân bố hạng độ dài cả quiz.
import { tach, lay, motNgu } from './chung.mjs';
export const NN = ['en', 'vi'];
const TEN = { en: 'EN', vi: 'VI' };
const gon = (s) => s.replace(/`/g, '').trim();
export const dai = (s) => [...gon(s)].length;
const chuanSo = (s) => gon(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const TUYET = { en: /\b(always|never|permanently|forever|completely|entirely|impossible|every single|under any circumstances)\b/i, vi: /(luôn luôn|luôn|không bao giờ|vĩnh viễn|mãi mãi|hoàn toàn|tuyệt đối|bất kể|trong mọi trường hợp)/i };
const HAN = { en: /\b(only|just)\b/i, vi: /(^|\s)((?<!địa )chỉ|duy nhất)(\s|$)/i };
const LYDO = { en: /\b(because|since|so that|therefore)\b/i, vi: /(bởi vì|(^|\s)(?<!thay )vì\s|cho nên|do đó)/i };
const GOP = { en: /\b(all|none|both) of (the )?(above|these)\b|\bboth a and b\b/i, vi: /(tất cả|cả) (các )?(đáp án|ý|phương án|câu) (trên|dưới)|không (đáp án|câu|ý) nào|cả a (và|lẫn) b/i };
const DUNG_EN = new Set('which these with that this what when your from does into have after before their there where while would should could about than then them they each will were been being same only just more most over under'.split(' '));
const DAU = [['gạch ngang dài', /[—–]/], ['chấm phẩy', /;/], ['ngoặc đơn', /\([^)]{3,}\)/], ['dấu hai chấm', /:\s/]];
const maTrong = (s) => (s.match(/`[^`]+`/g) || []).length;
const tuKhoa = (s, nn) => { // từ mang nội dung của câu hỏi: EN ≥5 chữ; VI lấy từ Latin không dấu/tên lệnh ≥4 (từ ghép tiếng Việt tách không đáng tin)
  const t = gon(s).split(/[^\p{L}\p{N}_*]+/u).filter(Boolean);
  return new Set((nn === 'en' ? t.filter((x) => x.length >= 5) : t.filter((x) => /^[A-Za-z_*0-9]{4,}$/.test(x))).map((x) => x.toLowerCase().replace(/(ing|ed|es|s)$/, '')).filter((x) => !DUNG_EN.has(x) && !/^\d+$/.test(x)));
};
const doi = (s) => { const t = chuanSo(s).split(' '); return new Set(t.map((x, i) => `${x} ${t[i + 1] ?? ''}`)); }; // so theo cặp từ liền nhau: cùng từ mà đảo vai (A 5 lần, B 1 lần) không phải trùng
const giong = (a, b) => { const A = doi(a); const B = doi(b); const g = [...A].filter((x) => B.has(x)).length; return g / (A.size + B.size - g || 1); };

/** Hạng độ dài của đáp án đúng: 1 = dài nhất. Bằng nhau ⇒ hạng giữa. */
export function hang(options, dung, nn) { const L = options.map((o) => dai(lay(o, nn))); const h = L.filter((x, i) => i !== dung && x > L[dung]).length; const b = L.filter((x, i) => i !== dung && x === L[dung]).length; return 1 + h + Math.floor(b / 2); }
/** Đáp án là mã/lệnh/giá trị in ra/chữ Nhật ⇒ độ dài do bản chất quyết định, nới luật. */
export const laMa = (s) => /[<>{}=;$\\]|\w\(|\w\.\w|^[\/@.-]|=>|--\w|[\u3040-\u30ff\u4e00-\u9fff]/.test(s) || !/\s/.test(s.trim());
export function tiLe(options, dung, nn) { const L = options.map((o) => dai(lay(o, nn))); const sai = L.filter((_, i) => i !== dung); return L[dung] / (sai.reduce((a, b) => a + b, 0) / sai.length || 1); }

/** Giải thích gọi đáp án bằng chữ cái/số: trang xáo thứ tự đáp án nên nhãn đó sai với người học. */
export const nhanChu = (g) => /\b(option|answer|choice) [A-D1-4]\b/i.test(g.en) || /(^|[.;:(] ?)[A-D] (is|was) (right|wrong|correct|incorrect|the|tempting)\b/.test(g.en) || /(đáp án|phương án|câu) ([A-D]|[1-4])\b/.test(g.vi) || /(^|[.;:(] ?)[A-D] (đúng|sai|là (phương án|đáp án|bẫy))/.test(g.vi);
/** goc: câu gốc; moi: { options: ['EN|||VI'], explanation }. */
export function kiemCau(goc, moi, { canGiaiThich = true, giuDapAn = false } = {}) {
  const loi = []; const d = goc.correctIndex; const op = moi?.options;
  if (!Array.isArray(op) || op.length !== goc.options.length) return [`phải có đúng ${goc.options.length} đáp án`];
  const mot = motNgu(goc); const giaTri = op.filter((o) => laMa(lay(o, 'en'))).length >= op.length - 1;
  for (const re of [/^[0-9]/, /^-?[\d.]+$/]) if (goc.options.every((o) => re.test(o.trim())) !== op.every((o) => re.test(String(o).trim()))) return ['bốn đáp án gốc cùng (hoặc không cùng) bắt đầu bằng số; phải giữ đúng như vậy vì hàm trộn đáp án dựa vào đó'];
  const moiChu = [...op, ...(moi.explanation ? [moi.explanation] : [])];
  for (const [i, s] of moiChu.entries()) {
    const ten = i < op.length ? `đáp án ${i + 1}` : 'giải thích'; const p = String(s).split('|||');
    if (i < op.length && p.length === 1 && p[0].trim() && (mot || goc.options.every((o) => { const t = tach(o); return !t.vi || t.vi === t.en; }) || laMa(s) || !/\p{L}/u.test(s) || s.trim().split(/\s+/).length <= 3 || goc.options.includes(s))) { /* một thứ tiếng là hợp lệ */ } else if (i < op.length && mot) loi.push(`${ten}: đáp án gốc chỉ có một thứ tiếng, không dịch`); else if (p.length !== 2 || !p[0].trim() || !p[1].trim()) loi.push(`${ten}: thiếu một ngôn ngữ`);
    if (/<\/?[a-z][^>]*>|&(lt|gt|amp|quot|nbsp|#\d+);/i.test(s.replace(/`[^`]*`/g, '')) && !/<\/?[a-z]/i.test(goc.options.join() + goc.question + (goc.code || '') + (goc.explanation || ''))) loi.push(`${ten}: có HTML/thực thể (trang quiz hiện chữ thuần)`);
    if (/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\ufeff\ufffd]/.test(s)) loi.push(`${ten}: ký tự điều khiển/ẩn`);
    if (/\*\*|^#+ /m.test(s)) loi.push(`${ten}: có Markdown đậm/tiêu đề`);
    if (((s.split('|||')[0].match(/`/g) || []).length) % 2 || ((s.split('|||')[1]?.match(/`/g) || []).length) % 2) loi.push(`${ten}: dấu \` lẻ`);
    if (s !== s.normalize('NFC')) loi.push(`${ten}: chữ chưa chuẩn NFC`);
  }
  if (loi.length) return loi;
  if (canGiaiThich) {
    const g = tach(moi.explanation || ''); if (!g.en || !g.vi) loi.push('thiếu giải thích hai ngôn ngữ');
    else { if (dai(g.vi) < 120) loi.push('giải thích VI quá ngắn: phải nói vì sao đúng và vì sao TỪNG đáp án sai là sai'); if (dai(g.vi) > 900) loi.push('giải thích VI quá dài (>900 ký tự)');
      if (nhanChu(g)) loi.push('giải thích gọi đáp án bằng chữ cái/số (trang không hiện chữ cái) — hãy nhắc theo nội dung'); }
  }
  if (giuDapAn) return loi;
  const CH = { en: lay(moi.question || goc.question, 'en'), vi: lay(moi.question || goc.question, 'vi') };
  for (const nn of mot ? ['en'] : NN) {
    const T = op.map((o) => lay(o, nn)); const sai = T.filter((_, i) => i !== d); const dg = T[d]; const L = T.map(dai);
    const chi = (re) => ({ dung: re.test(dg), sai: sai.filter((x) => re.test(x)).length });
    if (nn === 'en' && T.some((x) => /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(x) && !/[ăđơưạ-ỹ]/i.test(CH.en))) loi.push('EN: lẫn tiếng Việt');
    const tb = sai.map(dai).reduce((a, b) => a + b, 0) / sai.length; const r = dai(dg) / tb;
    if ((giaTri ? r < 0.5 || r > 1.45 : r < 0.8 || r > 1.2) && Math.abs(dai(dg) - tb) > (giaTri ? 8 : 4)) loi.push(`${TEN[nn]}: đáp án đúng dài ${dai(dg)} ký tự, trung bình câu sai ${Math.round(tb)} (tỉ lệ ${r.toFixed(2)}, cần 0,8–1,2)`);
    if (!giaTri) { const tbAll = L.reduce((a, b) => a + b, 0) / L.length; L.forEach((x, i) => { if (Math.abs(x - tbAll) > 12 && (x < tbAll * 0.6 || x > tbAll * 1.5)) loi.push(`${TEN[nn]}: đáp án ${i + 1} dài ${x}, lệch hẳn mức chung ${Math.round(tbAll)}`); }); }
    if (dai(dg) > 170) loi.push(`${TEN[nn]}: đáp án đúng quá dài (${dai(dg)} ký tự) — chuyển phần lý giải xuống giải thích`);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      if (chuanSo(T[i]) === chuanSo(T[j]) && T[i].replace(/\s/g, '') === T[j].replace(/\s/g, '')) loi.push(`${TEN[nn]}: đáp án ${i + 1} và ${j + 1} trùng nhau`);
      else if (chuanSo(T[i]).split(' ').length >= 7 && giong(T[i], T[j]) > 0.92) loi.push(`${TEN[nn]}: đáp án ${i + 1} và ${j + 1} gần như trùng`);
    }
    if (T.some((x) => GOP[nn].test(x))) loi.push(`${TEN[nn]}: có dạng "cả A và B / tất cả các ý"`);
    if (giaTri) continue; // mã/giá trị: dấu câu, số, từ khoá là bản chất, không phải dấu lộ
    const t = chi(TUYET[nn]); if (t.sai && !t.dung) loi.push(`${TEN[nn]}: từ tuyệt đối chỉ có ở câu sai (${sai.filter((x) => TUYET[nn].test(x)).map((x) => x.match(TUYET[nn])[0].trim()).join(', ')})`);
    if (t.dung && !t.sai) loi.push(`${TEN[nn]}: từ tuyệt đối chỉ có ở câu đúng (${dg.match(TUYET[nn])[0].trim()})`);
    const h = chi(HAN[nn]); if (h.sai >= 2 && !h.dung) loi.push(`${TEN[nn]}: "only/chỉ" có ở ${h.sai} câu sai mà không có ở câu đúng`); if (h.dung && !h.sai) loi.push(`${TEN[nn]}: "only/chỉ" chỉ có ở câu đúng`);
    const m = T.map(maTrong); if (m[d] && !m.some((x, i) => x && i !== d)) loi.push(`${TEN[nn]}: chỉ câu đúng có \`mã\``); if (!m[d] && m.filter((x, i) => x && i !== d).length === sai.length) loi.push(`${TEN[nn]}: chỉ câu đúng không có \`mã\``);
    const l = chi(LYDO[nn]); if (l.dung && !l.sai) loi.push(`${TEN[nn]}: chỉ câu đúng có vế lý do (vì/because)`); if (!l.dung && l.sai === sai.length) loi.push(`${TEN[nn]}: mọi câu sai có vế lý do còn câu đúng thì không`);
    for (const [ten, re] of DAU) { const x = chi(re); if (x.dung && !x.sai) loi.push(`${TEN[nn]}: chỉ câu đúng có ${ten}`); if (!x.dung && x.sai === sai.length) loi.push(`${TEN[nn]}: chỉ câu đúng không có ${ten}`); }
    const so = chi(/(?<![\p{L}\d]-?)\d/u); // bỏ qua số dính trong tên: RESP2, UTF-8, db0 if (so.dung && !so.sai) loi.push(`${TEN[nn]}: chỉ câu đúng có con số`);
    const mo = T.map((x) => chuanSo(x).replace(/^(a|an|the) /, '').split(' ')[0]); const moSai = mo.filter((_, i) => i !== d);
    if (T.length > 2 && moSai.every((x) => x === moSai[0]) && mo[d] !== moSai[0]) loi.push(`${TEN[nn]}: mọi câu sai mở đầu bằng "${moSai[0]}" còn câu đúng thì "${mo[d]}"`);
    const kh = tuKhoa(CH[nn], nn); const K = T.map((x) => tuKhoa(x, nn)); const rieng = [...kh].filter((w) => K[d].has(w) && !K.some((s, i) => i !== d && s.has(w)));
    if (rieng.length) loi.push(`${TEN[nn]}: từ khoá của câu hỏi chỉ lặp ở câu đúng (${rieng.join(', ')})`);
  }
  return loi;
}
/** Phân bố hạng cả quiz. Trả { bang: {en:[..],vi:[..]}, doi: [{ i, nn, tu, sang }] } — doi = câu nên đổi hạng để hết lệch. */
export function kiemQuiz(caus) { // caus: [{ goc, options }]
  const bang = {}; const doi = []; const m = caus.filter((c) => c.options.length === 4); const n = m.length; const tran = Math.ceil(n / 4) + 1;
  for (const nn of NN) {
    const H = caus.map((c) => (c.options.length === 4 ? hang(c.options, c.goc.correctIndex, nn) : 0)); const dem = [1, 2, 3, 4].map((h) => H.filter((x) => x === h).length); bang[nn] = [...dem];
    if (n >= 4) for (let h = 1; h <= 4; h++) while (dem[h - 1] > tran) { const sang = dem.indexOf(Math.min(...dem)) + 1; const i = H.lastIndexOf(h); H[i] = -1; dem[h - 1]--; dem[sang - 1]++; doi.push({ i, nn, tu: h, sang }); }
  }
  return { bang, doi };
}
