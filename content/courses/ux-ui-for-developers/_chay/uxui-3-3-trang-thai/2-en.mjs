// Sample scenario: summarizes a manually filled 5-state checklist for 4 screens.

const STATES = ['empty', 'loading', 'error', 'partial', 'success'];

const before = [
  { screen: 'Course list',     empty: false, loading: true,  error: false, partial: false, success: true },
  { screen: 'Search results',  empty: false, loading: false, error: false, partial: false, success: true },
  { screen: 'Saved bookmarks', empty: false, loading: false, error: false, partial: false, success: true },
  { screen: 'Enroll checkout', empty: true,  loading: true,  error: false, partial: false, success: true },
];

const after = [
  { screen: 'Course list',     empty: true,  loading: true,  error: true,  partial: true,  success: true },
  { screen: 'Search results',  empty: true,  loading: true,  error: true,  partial: true,  success: true },
  { screen: 'Saved bookmarks', empty: true,  loading: true,  error: true,  partial: true,  success: true },
  { screen: 'Enroll checkout', empty: true,  loading: true,  error: true,  partial: true,  success: true },
];

function summarize(name, rows) {
  let covered = 0;
  const total = rows.length * STATES.length;
  console.log(`=== ${name} ===`);
  for (const row of rows) {
    const missing = STATES.filter((s) => !row[s]);
    const ok = STATES.length - missing.length;
    covered += ok;
    const missText = missing.length ? `missing: ${missing.join(', ')}` : 'complete';
    console.log(`${row.screen.padEnd(16)} ${ok}/5  (${missText})`);
  }
  const pct = Math.round((covered / total) * 100);
  console.log(`Total: ${covered}/${total} states (${pct}%)`);
}

summarize('Before audit', before);
console.log('');
summarize('After fixes', after);
