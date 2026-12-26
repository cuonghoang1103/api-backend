// Computes category agreement from a 5-participant closed card sort.
const sessions = [
  {
    'Course catalog': 'Courses',
    'Student roster': 'People',
    'Download PDF invoice': 'Billing',
    'Change password': 'Account',
    'Course certificates': 'Courses',
    'Team permissions': 'People',
    'Billing alerts': 'Billing',
    'System parameters': 'Account'
  },
  {
    'Course catalog': 'Courses',
    'Student roster': 'People',
    'Download PDF invoice': 'Billing',
    'Change password': 'Account',
    'Course certificates': 'Courses',
    'Team permissions': 'People',
    'Billing alerts': 'Account',
    'System parameters': 'People'
  },
  {
    'Course catalog': 'Courses',
    'Student roster': 'People',
    'Download PDF invoice': 'Billing',
    'Change password': 'Account',
    'Course certificates': 'Account',
    'Team permissions': 'People',
    'Billing alerts': 'Billing',
    'System parameters': 'Billing'
  },
  {
    'Course catalog': 'Courses',
    'Student roster': 'People',
    'Download PDF invoice': 'Billing',
    'Change password': 'Account',
    'Course certificates': 'Courses',
    'Team permissions': 'Account',
    'Billing alerts': 'Account',
    'System parameters': 'Account'
  },
  {
    'Course catalog': 'Courses',
    'Student roster': 'People',
    'Download PDF invoice': 'Billing',
    'Change password': 'Account',
    'Course certificates': 'Courses',
    'Team permissions': 'People',
    'Billing alerts': 'Billing',
    'System parameters': 'People'
  }
];

const cards = Object.keys(sessions[0]);
const total = sessions.length;

for (const card of cards) {
  const counts = {};
  for (const s of sessions) {
    const group = s[card];
    counts[group] = (counts[group] || 0) + 1;
  }
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const topCount = ranked[0][1];
  const topGroups = ranked.filter(([, c]) => c === topCount).map(([g]) => g).join(' / ');
  const pct = Math.round((topCount / total) * 100);
  const verdict = pct >= 80 ? 'Clear' : pct >= 60 ? 'Split (cross-link)' : 'Rewrite label';
  console.log(
    `${card.padEnd(20)} | ${topGroups.padEnd(16)} | ${String(pct).padStart(3)}% (${topCount}/${total}) | ${verdict}`
  );
}
