// chay/2-session-log-en.mjs
import fs from 'node:fs';

const sessions = JSON.parse(fs.readFileSync(process.argv[2] ?? new URL('./test-log.json', import.meta.url), 'utf8'));
const med = (a) => {
  const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

for (const id of new Set(sessions.flatMap((s) => s.tasks.map((t) => t.id)))) {
  const rows = sessions.flatMap((s) => s.tasks.filter((t) => t.id === id));
  const c = (st) => rows.filter((r) => r.status === st).length, p = c('pass');
  console.log(`${id}: unassisted ${p}/${rows.length} (${(p / rows.length * 100).toFixed(0).padStart(3)}%) | assisted ${c('assisted')} | fail ${c('fail')} | median ${med(rows.map((r) => r.sec))}s`);
}

const issues = new Map(), early = [];
for (const s of sessions) for (const t of s.tasks) {
  if (t.issue) (issues.get(t.issue) ?? issues.set(t.issue, new Set()).get(t.issue)).add(s.user);
  if (t.hintAtSec != null && t.hintAtSec < 60) early.push(`${s.user} ${t.id} (hint at ${t.hintAtSec}s)`);
}
console.log('\nIssues by user count:');
for (const [k, u] of [...issues].sort((a, b) => b[1].size - a[1].size)) {
  console.log(`  ${u.size}/${sessions.length} users  ${k}`);
}
console.log(`Early hints (<60s): ${early.length ? early.join(', ') : 'none'}`);
