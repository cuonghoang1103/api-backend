import { createHash } from 'node:crypto';

function bucket(account) {
  const key = 'release-42:' + account;
  return createHash('sha256').update(key).digest().readUInt32BE() % 10000;
}

const users = Array.from({ length: 10000 }, (_, id) => String(id));
let previous = new Set();
for (const percent of [1, 10, 100]) {
  const cohort = new Set(users.filter(id => bucket(id) < percent * 100));
  const lost = [...previous].filter(id => !cohort.has(id));
  console.log(percent, 'accounts', cohort.size, 'lost', lost.length);
  previous = cohort;
}
