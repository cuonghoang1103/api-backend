// Lint survey questions for leading words, double-barreled prompts, vague frequency, and unbalanced scales.
const LEADING = /\b(amazing|awesome|easy|fast|simple|intuitive|frustrating|terrible|love)\b/i;
const VAGUE = /\b(often|usually|frequently|regularly|sometimes)\b/i;

function lintSurvey(questions) {
  return questions.map((q, idx) => {
    const flags = [];
    if (LEADING.test(q.text)) flags.push('leading-word');
    if (/\band\b/i.test(q.text) && q.topics > 1) flags.push('double-barreled');
    if (VAGUE.test(q.text)) flags.push('vague-frequency');
    if (q.scale && q.scale.pos !== q.scale.neg) flags.push('unbalanced-scale');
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
  console.log(`${label}: ${total} issue(s)`);
  for (const r of res) console.log(`  Q${r.id}: ${r.flags.length ? r.flags.join(', ') : 'clear'}`);
};

fmt('Before rewrite', lintSurvey(before));
fmt('After rewrite ', lintSurvey(after));
