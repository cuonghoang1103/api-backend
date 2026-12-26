// Kiểm tra câu hỏi khảo sát: từ dẫn dắt, gộp hai ý, tần suất mơ hồ và thang đo lệch.
const LEADING = /\b(amazing|awesome|easy|fast|simple|intuitive|frustrating|terrible|love)\b/i;
const VAGUE = /\b(often|usually|frequently|regularly|sometimes)\b/i;

function lintSurvey(questions) {
  return questions.map((q, idx) => {
    const flags = [];
    if (LEADING.test(q.text)) flags.push('từ dẫn dắt');
    if (/\band\b/i.test(q.text) && q.topics > 1) flags.push('gộp hai ý');
    if (VAGUE.test(q.text)) flags.push('tần suất mơ hồ');
    if (q.scale && q.scale.pos !== q.scale.neg) flags.push('thang đo lệch');
    return { id: idx + 1, flags };
  });
}

const before = [
  { text: 'How easy and intuitive was our fast registration flow?', topics: 2, scale: { pos: 4, neg: 1 } },
  { text: 'How often do you use the search filter?', topics: 1, scale: null },
  { text: 'Would you recommend our amazing app to friends?', topics: 1, scale: { pos: 3, neg: 1 } },
];

const after = [
  { text: 'Which step in registration took you the longest today?', topics: 1, scale: null },
  { text: 'In the past 7 days, how many times did you use the search filter?', topics: 1, scale: null },
  { text: 'How clear were the course fee details? (1 Very unclear to 5 Very clear)', topics: 1, scale: { pos: 2, neg: 2 } },
];

const fmt = (label, res) => {
  const total = res.reduce((a, r) => a + r.flags.length, 0);
  console.log(`${label}: ${total} lỗi`);
  for (const r of res) console.log(`  Câu ${r.id}: ${r.flags.length ? r.flags.join(', ') : 'ổn'}`);
};

fmt('Trước khi viết lại', lintSurvey(before));
fmt('Sau khi viết lại  ', lintSurvey(after));
