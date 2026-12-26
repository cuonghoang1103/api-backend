// Score tagged notes from 5 user interviews: separate verifiable past facts and artifacts from opinions.
const sessions = [
  {
    id: 'P1', interviewerWords: 140, userWords: 490,
    lines: [
      { claim: 'deadlines', text: '[FACT] Missed lab 3 deadline last Tuesday because it was buried in a Zalo group' },
      { claim: 'workaround', text: '[ARTIFACT] Showed a yellow sticky note taped to laptop bezel with 4 due dates' },
      { claim: 'workaround', text: '[QUOTE] "I installed two calendar apps last semester and uninstalled both after 3 days"' },
      { claim: 'ai_coach', text: '[OPINION] "An AI study coach sounds cool"' },
    ],
  },
  {
    id: 'P2', interviewerWords: 115, userWords: 430,
    lines: [
      { claim: 'workaround', text: '[FACT] Copied 6 quiz dates from LMS into a pinned message to herself' },
      { claim: 'workaround', text: '[ARTIFACT] Showed self-chat thread with screenshots of syllabi' },
      { claim: 'workaround', text: '[QUOTE] "Opening LMS on my phone takes four logins so I just screenshot it"' },
      { claim: 'workaround', text: '[INTERPRETATION] Login friction pushes students out of the school portal' },
    ],
  },
  {
    id: 'P3', interviewerWords: 280, userWords: 320,
    lines: [
      { claim: null, text: '[OPINION] "Yeah I would definitely download a deadline app"' },
      { claim: 'ai_coach', text: '[OPINION] "Dark mode and AI summaries would be awesome"' },
      { claim: null, text: '[FACT] Checks Google Calendar every Sunday night for club shifts' },
    ],
  },
  {
    id: 'P4', interviewerWords: 130, userWords: 470,
    lines: [
      { claim: 'deadlines', text: '[FACT] Submitted a group slide 2 hours late last week after missing a chat mention' },
      { claim: 'workaround', text: '[ARTIFACT] Showed a shared Google Sheet with red highlight cells' },
      { claim: 'workaround', text: '[QUOTE] "Nobody updates the sheet after week 4, we just panic in chat"' },
      { claim: 'ai_coach', text: '[OPINION] "An AI assistant might help"' },
    ],
  },
  {
    id: 'P5', interviewerWords: 120, userWords: 460,
    lines: [
      { claim: 'deadlines', text: '[FACT] Missed a quiz last month because the instructor posted a change in chat' },
      { claim: 'deadlines', text: '[QUOTE] "If it is not in my phone notifications I simply forget it exists"' },
      { claim: 'deadlines', text: '[INTERPRETATION] Deadlines scattered across LMS and chat cause missed work' },
    ],
  },
];

const claims = [
  { id: 'deadlines', topic: 'deadlines lost across chat and LMS' },
  { id: 'workaround', topic: 'manual workaround (sticky note, self-chat, sheet)' },
  { id: 'ai_coach', topic: 'wants AI study coach or summaries' },
];

const counts = { FACT: 0, QUOTE: 0, ARTIFACT: 0, OPINION: 0, INTERPRETATION: 0 };
const claimStats = Object.fromEntries(
  claims.map((c) => [c.id, { FACT: 0, ARTIFACT: 0, OPINION: 0 }])
);
const overTalk = [];

for (const s of sessions) {
  const ratio = Math.round((s.interviewerWords / (s.interviewerWords + s.userWords)) * 100);
  if (ratio > 30) overTalk.push(`${s.id} (${ratio}%)`);
  for (const { claim, text } of s.lines) {
    const m = text.match(/^\[(FACT|QUOTE|ARTIFACT|OPINION|INTERPRETATION)\]/);
    if (!m) continue;
    const tag = m[1];
    counts[tag]++;
    if (claim && claimStats[claim] && tag in claimStats[claim]) {
      claimStats[claim][tag]++;
    }
  }
}

console.log(`sessions: ${sessions.length} | interviewer over 30%: ${overTalk.join(', ') || 'none'}`);
console.log(
  `tags: [FACT] ${counts.FACT}, [QUOTE] ${counts.QUOTE}, [ARTIFACT] ${counts.ARTIFACT}, [OPINION] ${counts.OPINION}, [INTERPRETATION] ${counts.INTERPRETATION}`
);

for (const c of claims) {
  const st = claimStats[c.id];
  const status = st.FACT + st.ARTIFACT >= 2 ? 'verified' : 'opinion only (do not build yet)';
  console.log(
    `claim: ${c.topic.padEnd(49)} | facts: ${st.FACT}, artifacts: ${st.ARTIFACT}, opinions: ${st.OPINION} | verdict: ${status}`
  );
}
