// chay/1-en.mjs — Affinity map aggregator: compare raw mention count vs unique participants
const notes = [
  { id: 'N01', p: 'P1', cluster: 'Deadlines split across 3 portals', text: 'Checks LMS, Zalo, and email every Sunday night to copy due dates into Notion.' },
  { id: 'N02', p: 'P2', cluster: 'Custom dark theme & accent colors', text: 'Wants neon purple theme with animated sidebar icons.' },
  { id: 'N03', p: 'P2', cluster: 'Custom dark theme & accent colors', text: 'Asked for custom profile banner and font picker.' },
  { id: 'N04', p: 'P3', cluster: 'Deadlines split across 3 portals', text: 'Missed a 10% quiz because it was only posted in a course announcement.' },
  { id: 'N05', p: 'P4', cluster: 'Deadlines split across 3 portals', text: 'Screenshots the syllabus table and pins it on desktop.' },
  { id: 'N06', p: 'P2', cluster: 'Custom dark theme & accent colors', text: 'Mentioned liking apps that let users change card corner radius.' },
  { id: 'N07', p: 'P1', cluster: 'Unclear teammate task ownership', text: 'Two teammates built the same login form because Trello was outdated.' },
  { id: 'N08', p: 'P5', cluster: 'Deadlines split across 3 portals', text: 'Forgot lab submission time zone was UTC instead of local time.' },
  { id: 'N09', p: 'P3', cluster: 'Unclear teammate task ownership', text: 'Messaged group chat at 11 PM asking who owns the slide deck.' },
  { id: 'N10', p: 'P2', cluster: 'Custom dark theme & accent colors', text: 'Said plain gray UI feels boring during long study sessions.' },
  { id: 'N11', p: 'P4', cluster: 'Unclear teammate task ownership', text: 'Tracks who finished what inside a pinned Google Sheet.' },
  { id: 'N12', p: 'P5', cluster: 'PDF rubric buried inside folders', text: 'Clicked 4 nested folders to check grading weights before uploading.' },
  { id: 'N13', p: 'P2', cluster: 'Custom dark theme & accent colors', text: 'Repeated request for theme store at the end of the interview.' },
  { id: 'N14', p: 'P1', cluster: 'PDF rubric buried inside folders', text: 'Downloaded the wrong rubric version from last semester.' },
  { id: 'N15', p: 'P4', cluster: 'Mobile check before class', text: 'Opens schedule on the bus with one hand; tiny links are hard to tap.' },
  { id: 'N16', p: 'P3', cluster: 'Mobile check before class', text: 'Zooms in on PDF timetable on phone outside the lecture hall.' },
  { id: 'N17', p: 'P5', cluster: 'Unclear teammate task ownership', text: 'Nobody noticed a broken merge until 2 hours before the demo.' },
  { id: 'N18', p: 'P5', cluster: 'Mobile check before class', text: 'Checks room number on phone in hallway while carrying a backpack.' }
];

const totalParticipants = new Set(notes.map((n) => n.p)).size;
const groups = new Map();

for (const n of notes) {
  if (!groups.has(n.cluster)) groups.set(n.cluster, { cluster: n.cluster, count: 0, people: new Set() });
  const g = groups.get(n.cluster);
  g.count += 1;
  g.people.add(n.p);
}

const rows = [...groups.values()].map((g) => {
  const reach = g.people.size;
  const pct = Math.round((reach / totalParticipants) * 100);
  const perPersonMax = Math.max(...[...g.people].map((p) => notes.filter((n) => n.cluster === g.cluster && n.p === p).length));
  const dominated = perPersonMax / g.count > 0.5 || reach < 2;
  return { ...g, reach, pct, dominated };
});

console.log(`Total notes: ${notes.length} | Unique participants: ${totalParticipants}`);
console.log('');
console.log('RANKED BY RAW NOTE COUNT (misleading):');
[...rows]
  .sort((a, b) => b.count - a.count || b.reach - a.reach)
  .forEach((r, i) => {
    const flag = r.dominated ? ' [BIAS: 1 person dominates]' : '';
    console.log(`  ${i + 1}. ${r.cluster.padEnd(36)} notes=${String(r.count).padStart(2)}  users=${r.reach}/${totalParticipants} (${String(r.pct).padStart(3)}%)${flag}`);
  });

console.log('');
console.log('RANKED BY UNIQUE PARTICIPANTS (evidence-first):');
[...rows]
  .sort((a, b) => b.reach - a.reach || b.count - a.count)
  .forEach((r, i) => {
    const status = r.reach >= 3 ? 'PRIORITY' : r.reach === 2 ? 'WATCH' : 'DROP/PARK';
    console.log(`  ${i + 1}. ${r.cluster.padEnd(36)} users=${r.reach}/${totalParticipants} (${String(r.pct).padStart(3)}%)  notes=${String(r.count).padStart(2)}  -> ${status}`);
  });
