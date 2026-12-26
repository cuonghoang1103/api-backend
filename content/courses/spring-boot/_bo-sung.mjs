/** Tiện ích cho các bài bổ sung 26/12/2026 (3.0, 5.7, 8.7, 9.9, 14.8): hai thứ tiếng, link bài, khối gập, câu quiz. */
export const Q = (id, question, options, correctIndex, explanation) => ({ id, question, options, correctIndex, points: 1, explanation });
/** Link tới bài khác trong khoá này. */
export const lk = (slug, chu) => `<a href="/courses/spring-boot/learn?lessonSlug=${slug}">${chu}</a>`;
/** Khối gập: tên tệp + mã. */
export const mo = (ten, ma, open = false) => `<details${open ? ' open' : ''}><summary>${ten}</summary>${ma}</details>`;
export const bang = (dau, dong) => `<div class="table-wrap"><table>
<thead><tr>${dau.map((o) => `<th>${o}</th>`).join('')}</tr></thead>
<tbody>
${dong.map((d) => `<tr>${d.map((o) => `<td>${o}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
export const ds = (muc, the = 'ul') => `<${the}>\n${muc.map((m) => `<li>${m}</li>`).join('\n')}\n</${the}>`;
export const luuY = (dam, chu) => `<div class="pitfall co-tieu-de"><p><strong>${dam}</strong> ${chu}</p></div>`;

/** Dựng nội dung hai thứ tiếng từ một hàm (t, en) => html. */
export const haiTiengTu = (nhan, ten, than) => [true, false].map((en) => {
  const t = (a, b) => (en ? a : b);
  return `<div class="${en ? 'ml-en' : 'ml-vi'}">
<span class="eyebrow">${t(...nhan)}</span>
<h2>${t(...ten)}</h2>
${than(t, en)}
</div>`;
}).join('\n');

export const baiMoi = ({ so, ten, nhan, slug, moTa, than }) => ({
  title: `${so} — ${ten[0]}|||${so} — ${ten[1]}`, slug, type: 'LESSON', isFreePreview: true, description: moTa,
  content: haiTiengTu(nhan, ten, than),
});
export const quizMoi = ({ so, ten, nhan, slug, moTa, giay = 720, cau }) => ({
  title: `${so} — ${ten[0]}|||${so} — ${ten[1]}`, slug, type: 'QUIZ', isFreePreview: true, description: moTa,
  content: haiTiengTu(nhan, ten, (t) => `<p class="lead">${t(
    'Every question comes from something that ran in the lesson. A wrong answer comes with the reason.',
    'Câu nào cũng lấy từ thứ đã chạy trong bài. Trả lời sai thì có lời giải thích đi kèm.')}</p>`),
  quiz: { timeLimitSeconds: giay, questions: cau },
});
