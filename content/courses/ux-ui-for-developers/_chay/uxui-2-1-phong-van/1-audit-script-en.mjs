// Audit two hypothetical 20-minute interview scripts against Mom Test rules (Node built-ins only).
// interviewerWords and participantWords below are illustrative sample counts, not field measurements.
const RULES = [
  { name: 'future', re: /\b(would you|will you|if we built|could you see yourself|do you usually|what features? should)\b/i },
  { name: 'compliment', re: /\b(do you like|good idea|looks? clean|useful|how much would you pay)\b/i },
  { name: 'leading', re: /\b(don't you hate|isn't it annoying|wouldn't it be better)\b/i },
];
const PAST_ANCHOR = /\b(last time|last week|walk me through|show me|what did you|how did you|where did|have you)\b/i;

const scripts = [
  {
    name: 'broken-script',
    questions: [
      { min: 4, text: 'Do you like the idea of a student deadline tracker?' },
      { min: 4, text: 'Would you use this app every day if we built it?' },
      { min: 3, text: "Don't you hate missing lab deadlines in group chats?" },
      { min: 3, text: 'Does this dashboard look clean and useful to you?' },
      { min: 3, text: 'Would you pay 30,000 VND a month for AI reminders?' },
      { min: 3, text: 'Will you recommend this app to your classmates?' },
    ],
    interviewerWords: 310,
    participantWords: 190,
  },
  {
    name: 'mom-test-script',
    questions: [
      { min: 2, text: 'Walk me through how you tracked assignments last week.' },
      { min: 4, text: 'Tell me about the last time you missed or nearly missed a deadline.' },
      { min: 4, text: 'What did you do right after you realized it was due?' },
      { min: 4, text: 'Show me the exact note, app, or chat you use to keep track today.' },
      { min: 3, text: 'How did you try to fix this problem in the past month?' },
      { min: 3, text: 'Who else in your class handles this differently that I could talk to?' },
    ],
    interviewerWords: 125,
    participantWords: 455,
  },
];

for (const s of scripts) {
  let future = 0, compliment = 0, leading = 0, pastAnchored = 0;
  for (const q of s.questions) {
    if (RULES[0].re.test(q.text)) future++;
    if (RULES[1].re.test(q.text)) compliment++;
    if (RULES[2].re.test(q.text)) leading++;
    if (PAST_ANCHOR.test(q.text)) pastAnchored++;
  }
  const totalMin = s.questions.reduce((sum, q) => sum + q.min, 0);
  const talkPct = Math.round((s.interviewerWords / (s.interviewerWords + s.participantWords)) * 100);
  const badFlags = future + compliment + leading;
  const verdict = badFlags === 0 && pastAnchored >= 4 && talkPct <= 30 ? 'ready' : 'needs revision';
  console.log(
    `${s.name.padEnd(16)} ${totalMin} min | past-anchored: ${pastAnchored}/6 | traps: ${badFlags} (future: ${future}, praise: ${compliment}, leading: ${leading}) | interviewer talk: ${talkPct}% | ${verdict}`
  );
}
