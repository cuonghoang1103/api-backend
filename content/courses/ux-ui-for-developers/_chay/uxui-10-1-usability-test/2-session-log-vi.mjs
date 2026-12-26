// chay/2-session-log-vi.mjs
import fs from 'node:fs';

const sessions = JSON.parse(fs.readFileSync(process.argv[2] ?? new URL('./test-log.json', import.meta.url), 'utf8'));
const nhanLoi = {
  'cancel-action-hidden': 'nút tắt gia hạn bị ẩn',
  'date-format-unclear': 'định dạng ngày khó hiểu',
};
const med = (a) => {
  const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

for (const id of new Set(sessions.flatMap((s) => s.tasks.map((t) => t.id)))) {
  const rows = sessions.flatMap((s) => s.tasks.filter((t) => t.id === id));
  const c = (st) => rows.filter((r) => r.status === st).length, p = c('pass');
  console.log(`${id}: tự lực ${p}/${rows.length} (${(p / rows.length * 100).toFixed(0).padStart(3)}%) | trợ giúp ${c('assisted')} | không xong ${c('fail')} | trung vị ${med(rows.map((r) => r.sec))} giây`);
}

const issues = new Map(), early = [];
for (const s of sessions) for (const t of s.tasks) {
  if (t.issue) (issues.get(t.issue) ?? issues.set(t.issue, new Set()).get(t.issue)).add(s.user);
  if (t.hintAtSec != null && t.hintAtSec < 60) early.push(`${s.user} ${t.id} (nhắc ở giây ${t.hintAtSec})`);
}
console.log('\nLỗi xếp theo số người vấp:');
for (const [k, u] of [...issues].sort((a, b) => b[1].size - a[1].size)) {
  console.log(`  ${u.size}/${sessions.length} người  ${nhanLoi[k] ?? k}`);
}
console.log(`Gợi ý sớm (dưới 60 giây): ${early.length ? early.join(', ') : 'không có'}`);
