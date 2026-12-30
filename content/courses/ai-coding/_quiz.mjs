/**
 * Viết câu hỏi quiz gọn: cau(đề EN, đề VI, chỉ số đúng, [[EN, VI, vì sao EN, vì sao VI] × 4]).
 * Web trộn thứ tự đáp án, nên giải thích KHÔNG nhắc chữ A/B/C/D mà nhắc lại lời của đáp án.
 */
export const cau = (en, vi, dung, chon) => {
  const dong = (i) => [chon[dung][i + 2], ...chon.filter((_, k) => k !== dung).map((c) => `“${c[i].replace(/\.$/, '')}”: ${c[i + 2]}`)].join('\n');
  return { question: `${en}|||${vi}`, options: chon.map((c) => `${c[0]}|||${c[1]}`), correctIndex: dung, points: 1, explanation: `${dong(0)}|||${dong(1)}` };
};
