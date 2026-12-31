/**
 * quizChuong — bài kiểm tra cuối chương cho khoá dựng bằng _chung/khung.mjs.
 *
 *   <khoá>/_quiz.mjs:   export const quiz = { 1: { lead: [EN, VI], tuKiem: [[EN, VI]…], cau: [[đề, [phương án…], giải thích]…] }, 2: … }
 *                       đề / giải thích = [EN, VI]; phương án = [EN, VI] hoặc chuỗi (lệnh, con số). Phương án ĐÚNG đứng đầu, máy tự đảo chỗ.
 *   <khoá>/_da-soan.mjs: ganQuiz(sections, 'ml', quiz) — thêm một bài QUIZ vào cuối chương có khai.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const VT = [1, 3, 0, 2, 3, 1, 2, 0, 1, 3, 0, 2];
const cap = (x) => (Array.isArray(x) ? (x[0] === x[1] ? x[0] : x.join('|||')) : x);

function bai(tt, n, so, { lead, tuKiem, cau }) {
  const loi = (m) => { throw new Error(`quizChuong ${tt} chương ${n}: ${m}`); };
  if (cau.length < 8) loi(`mới có ${cau.length} câu`);
  const mot = (v) => `<span class="eyebrow">${n === 0 ? (v ? 'Mục 0' : 'Section 0') : (v ? `Chương ${n}` : `Chapter ${n}`)} · ${v ? 'Kiểm tra' : 'Check'}</span>\n<h2>${v ? 'Xem thử đọng lại được gì' : 'Check what stuck'}</h2>\n<p class="lead">${md(lead[v])}</p>\n<h3>${v ? 'Tự kiểm trước khi làm' : 'Self-check before you start'}</h3>\n<ul>\n${tuKiem.map((x) => `<li>${md(x[v])}</li>`).join('\n')}\n</ul>`;
  const questions = cau.map(([q, op, gt], i) => {
    if (op.length !== 4) loi(`câu ${i + 1} có ${op.length} phương án`);
    if (new Set(op.map((o) => String(cap(o)).trim().toLowerCase())).size !== 4) loi(`câu ${i + 1} trùng phương án`);
    const v = VT[(i + n) % VT.length]; const sai = op.slice(1);
    return { question: cap(q), options: [...sai.slice(0, v), op[0], ...sai.slice(v)].map(cap), correctIndex: v, points: 1, explanation: `EN: ${gt[0]}|||VI: ${gt[1]}` };
  });
  const ten = n === 0 ? ['Section 0 quiz', 'Kiểm tra Mục 0'] : [`Chapter ${n} quiz`, `Kiểm tra Chương ${n}`];
  return {
    title: `${so} — ${ten[0]}|||${so} — ${ten[1]}`, slug: `${tt}-quiz-ch${n}`, type: 'QUIZ', isFreePreview: true,
    description: `${cau.length} questions on ${n === 0 ? 'Section 0' : `Chapter ${n}`}, each with an explanation.|||${cau.length} câu về ${n === 0 ? 'Mục 0' : `Chương ${n}`}, câu nào cũng có lời giải.`,
    content: `\n<div class="ml-en">\n${mot(0)}\n</div>\n<div class="ml-vi">\n${mot(1)}\n</div>\n`,
    quiz: { timeLimitSeconds: Math.max(600, cau.length * 90), questions },
  };
}

export function ganQuiz(sections, tt, quiz) {
  return sections.map((s, n) => {
    if (!quiz[n]) return s;
    const cuoi = Math.max(0, ...s.lessons.map((l) => Number(/^\d+\.(\d+) /.exec(l.title)?.[1] ?? 0)));
    return { ...s, lessons: [...s.lessons, bai(tt, n, `${n}.${cuoi + 1}`, quiz[n])] };
  });
}
