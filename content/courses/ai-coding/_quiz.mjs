/**
 * Viết câu hỏi quiz gọn: cau(đề EN, đề VI, chỉ số đúng, [[EN, VI, vì sao EN, vì sao VI] × 4]).
 * Web trộn thứ tự đáp án, nên giải thích KHÔNG nhắc chữ A/B/C/D mà nhắc lại lời của đáp án.
 */
/** Khung quiz hiện CHỮ THƯỜNG và chỉ hiểu `mã` trong dấu backtick (LessonQuizPlayer › ChuCoMa) ⇒ đổi thẻ code và thực thể HTML. */
const sach = (s) => s.replace(/<\/?code>/g, '`').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
export const cau = (en0, vi0, dung, chon0) => {
  const [en, vi, chon] = [sach(en0), sach(vi0), chon0.map((c) => c.map(sach))];
  const dong = (i) => [chon[dung][i + 2], ...chon.filter((_, k) => k !== dung).map((c) => `“${c[i].replace(/\.$/, '')}”: ${c[i + 2]}`)].join('\n');
  return { question: `${en}|||${vi}`, options: chon.map((c) => `${c[0]}|||${c[1]}`), correctIndex: dung, points: 1, explanation: `${dong(0)}|||${dong(1)}` };
};
/** Cả bài quiz chương: { ch, slug, en, vi, moTa, danEN, danVI, tuEN:[], tuVI:[], cau:[] }. */
export const baiQuiz = ({ ch, slug, en, vi, moTa, danEN, danVI, tuEN, tuVI, cau: questions }) => {
  const ul = (d) => `<ul>\n${d.map((x) => `  <li>${x}</li>`).join('\n')}\n</ul>`;
  return {
    title: `Quiz: ${en}|||Kiểm tra: ${vi}`, slug, type: 'QUIZ', isFreePreview: true, description: moTa,
    content: `
<div class="ml-en">
<span class="eyebrow">Chapter ${ch} · Quiz</span>
<h2>${en[0].toUpperCase()}${en.slice(1)}</h2>
<p class="lead">${danEN}</p>
<h3>Self-check before you start</h3>
${ul(tuEN)}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương ${ch} · Kiểm tra</span>
<h2>${vi[0].toUpperCase()}${vi.slice(1)}</h2>
<p class="lead">${danVI}</p>
<h3>Tự kiểm trước khi làm</h3>
${ul(tuVI)}
</div>`,
    quiz: { timeLimitSeconds: 900, questions },
  };
};
