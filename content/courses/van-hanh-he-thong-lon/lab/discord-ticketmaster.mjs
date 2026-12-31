import { setTimeout as wait } from 'node:timers/promises';
import { existsSync } from 'node:fs';

async function exercise(shared) {
  if (existsSync('STOP')) throw Error('stopped');
  let queries = 0;
  const pending = new Map();
  async function query(key) {
    queries++;
    await wait(5);
    return 'rows:' + key;
  }
  function get(key) {
    if (!shared) return query(key);
    if (!pending.has(key)) {
      pending.set(key, query(key).finally(() => pending.delete(key)));
    }
    return pending.get(key);
  }
  const keys = Array.from({ length: 100 }, (_, i) => i < 90 ? 'A' : 'B');
  const replies = await Promise.all(keys.map(get));
  const correct = replies.filter((r, i) => r === 'rows:' + keys[i]).length;
  console.log('shared', shared, 'queries', queries, 'correct', correct);
  await get('A');
  console.log('later_queries', queries, 'pending', pending.size);
}

await exercise(false);
await exercise(true);
