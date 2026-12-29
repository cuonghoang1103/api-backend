/** Lối vào học ở trang /language. Chạy từ gốc repo: npx tsx --test frontend/src/app/language/doNghe.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readdirSync } from 'node:fs';
import { doTrenQuay, moiDoNghe } from './doNghe';

const GOC = 'frontend/src/app/language';
const TIENG = ['en', 'ja', 'zh'] as const;

test('mọi lối vào trỏ tới trang có thật, không trùng', () => {
  for (const c of TIENG) {
    const ds = moiDoNghe(c);
    assert.equal(new Set(ds.map((d) => d.href)).size, ds.length);
    for (const d of ds) {
      const duong = d.href.split('?')[0].replace('/language/', '').replace(new RegExp(`^${c}(?=/|$)`), '[code]');
      assert.ok(existsSync(`${GOC}/${duong}/page.tsx`), d.href);
      for (const x of [d.ten.vi, d.ten.en, d.mo.vi, d.mo.en]) { assert.ok(x); assert.doesNotMatch(x, /[·—→]/); }
    }
  }
});

test('trang học nào trong [code] cũng có lối vào, không trang nào bị bỏ quên', () => {
  const coLoi = new Set(TIENG.flatMap((c) => moiDoNghe(c).map((d) => d.href.split('?')[0].split('/')[3])));
  // Khoá chính vào bằng cửa tiệm.
  for (const k of ['ielts', 'dekiru', 'ch']) coLoi.add(k);
  const trang = readdirSync(`${GOC}/[code]`, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(`${GOC}/[code]/${e.name}/page.tsx`)).map((e) => e.name);
  // Trang soạn xong nhưng cố ý chưa mở lối vào (29/12/2026). Mở lối rồi thì phải bỏ khỏi danh sách này.
  const chuaMo = ['kiem-tra-noi'];
  for (const t of chuaMo) assert.ok(trang.includes(t) && !coLoi.has(t), `${t}: đã có lối vào hoặc không còn trang, bỏ khỏi chuaMo`);
  assert.deepEqual(trang.filter((t) => !coLoi.has(t) && !chuaMo.includes(t)), []);
});

test('quầy của mỗi tiếng đủ đồ dùng nhiều nhất, không hai món cùng hình', () => {
  for (const c of TIENG) {
    const hinh = doTrenQuay(c).map((d) => d.hinh);
    for (const h of ['the', 'dai', 'so', 'dien', 'choi'] as const) assert.ok(hinh.includes(h));
    assert.equal(new Set(hinh).size, hinh.length);
  }
});
