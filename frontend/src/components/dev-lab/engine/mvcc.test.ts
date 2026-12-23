/** npx tsx --test frontend/src/components/dev-lab/engine/mvcc.test.ts — so với mvcc-that.json, ghi từ PostgreSQL thật bằng scripts/lab-mvcc-that.mts. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { BAI_MVCC, chayMvcc, XID0, type Phien } from './mvcc';

type That = { p: Phien; sql: string; ra: Partial<Record<Phien, string>>; treo: Phien[]; ban: { o: number; id: string; so: number; xmin: number; xmax: number; khoa: boolean }[] };
const that = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'mvcc-that.json'), 'utf8')) as { ban: string; bai: Record<string, That[]> };

for (const b of BAI_MVCC) test(`${b.ma}: câu trả lời, ai chờ, từng phiên bản dòng giống PostgreSQL ${that.ban}`, () => {
  const t = that.bai[b.ma]; assert.deepEqual(t.map((x) => [x.p, x.sql]), b.buoc.map((x) => [x.p, x.sql]), 'đổi lệnh thì chạy lại scripts/lab-mvcc-that.mts');
  const anh = chayMvcc(b); let ra = 0;
  t.forEach((x, i) => {
    const a = anh.filter((y) => y.dong.length === i + 1).at(-1)!; // trạng thái cuối cùng trước lệnh kế tiếp
    assert.deepEqual(a.ban.map((y) => ({ ...y, xmin: y.xmin - XID0, xmax: y.xmax && y.xmax - XID0 })), x.ban, x.sql); assert.deepEqual(a.cho.map((c) => c.p), x.treo, x.sql);
    for (const p of ['A', 'B'] as const) if (x.ra[p] !== undefined) { ra += 1; assert.equal(a.dong.filter((d) => d.p === p).at(-1)!.ra[0], x.ra[p], `${p}: ${x.sql}`); }
  });
  assert.equal(ra, b.buoc.length, 'lệnh nào cũng có câu trả lời thật');
});
test('đáp án đoán đúng với kết quả', () => {
  const so = (ma: string, p: Phien, k: number) => chayMvcc(BAI_MVCC.find((b) => b.ma === ma)!).at(-1)!.dong.filter((d) => d.p === p && d.sql.startsWith('SELECT')).at(k)!.ra[0]; const dap = (ma: string) => { const b = BAI_MVCC.find((x) => x.ma === ma)!; return b.dap[b.dung][0]; };
  assert.equal(dap('read'), `B reads ${so('read', 'B', 0)}`); assert.equal(dap('snapshot'), so('snapshot', 'B', 1)); assert.equal(dap('lost'), so('lost', 'A', -1)); assert.equal(dap('lock'), so('lock', 'B', 0));
  assert.equal(chayMvcc(BAI_MVCC.find((b) => b.ma === 'deadlock')!).at(-1)!.dong.filter((d) => d.ra[0].startsWith('ERROR')).length, 1);
});
test('bước nào cũng có lời hai thứ tiếng; mỗi phiên thấy nhiều nhất một bản của một dòng', () => {
  for (const b of BAI_MVCC) for (const a of chayMvcc(b)) { assert.ok(a.ev[0] && a.ev[1], b.ma); for (const p of ['A', 'B'] as const) { const id = a.thay[p].map((o) => a.ban.find((x) => x.o === o)!.id); assert.equal(new Set(id).size, id.length); } }
});
