// Score candidate pain points with (Severity x Frequency) / Effort, and lint HMW prompts (EN).
const candidates = [
  { id: 'P1', label: 'Stage 3: form clears all 4 IDs on 1 error', severity: 4, frequency: 4, effortDays: 1.5 },
  { id: 'P2', label: 'Stage 2: no time-slot filter across rooms', severity: 4, frequency: 5, effortDays: 3.0 },
  { id: 'P3', label: 'Stage 4: vague receipt, no shareable code', severity: 2, frequency: 2, effortDays: 1.0 },
  { id: 'P4', label: 'Cards: polish hover shadow & dark theme',   severity: 1, frequency: 0, effortDays: 2.0 },
];

const ranked = candidates
  .map((c) => ({ ...c, score: (c.severity * c.frequency) / c.effortDays }))
  .sort((a, b) => b.score - a.score);

console.log('Rank  ID  Score  S x F / Days   Candidate');
ranked.forEach((c, i) => {
  console.log(
    `#${i + 1}    ${c.id}  ${c.score.toFixed(2).padStart(5)}  ${c.severity} x ${c.frequency} / ${c.effortDays.toFixed(1)}    ${c.label}`
  );
});

const bannedWidgets = /\b(dropdowns?|modals?|popups?|chatbots?|tooltips?|sliders?|buttons?|redesign)\b/i;
const bannedAi = /\bAI\b/;
const tooBroad = /\b(better|nicer|easier|improve everything)\b/i;
const hmws = [
  'How might we make room booking better?',
  'How might we add an AI chatbot and regex tooltip for student IDs?',
  'How might we let a group confirm four members without losing work on one typo?',
];

console.log('---');
for (const q of hmws) {
  const words = q.trim().split(/\s+/).length;
  let verdict = 'Well-scoped: specific and open';
  if (bannedWidgets.test(q) || bannedAi.test(q)) verdict = 'Too narrow: bakes in a solution';
  else if (tooBroad.test(q) || words < 9) verdict = 'Too broad: no specific pain';
  console.log(`[${verdict}] ${q}`);
}
