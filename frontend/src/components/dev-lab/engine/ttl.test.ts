/** npx tsx --test frontend/src/components/dev-lab/engine/ttl.test.ts — so với ttl-that.json, ghi từ Redis thật bằng scripts/lab-ttl-that.mts. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { BAI_TTL, chayTtl } from './ttl';

const that = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'ttl-that.json'), 'utf8')) as { ban: string; bai: Record<string, { lenh: string; ra: string; dbsize: number }[]> };
const bai = (ma: string) => BAI_TTL.find((b) => b.ma === ma)!; const cuoi = (ma: string) => chayTtl(bai(ma)).at(-1)!; const dap = (ma: string) => bai(ma).dap[bai(ma).dung][0];

for (const b of BAI_TTL) test(`${b.ma}: từng câu trả lời và số khoá trong bộ nhớ giống Redis ${that.ban}`, () => {
  const t = that.bai[b.ma]; const anh = chayTtl(b); assert.deepEqual(t.map((x) => x.lenh), anh.at(-1)!.dong.map((x) => x.chu), 'đổi lệnh thì chạy lại scripts/lab-ttl-that.mts');
  t.forEach((x, i) => { const a = anh[i + 1]; const d = a.dong.at(-1)!; if (d.loai === 'redis') assert.equal(d.ra, x.ra, x.lenh); assert.equal(a.khoa.length, x.dbsize, x.lenh); });
});
test('đáp án đoán đúng với kết quả', () => {
  const ra = (ma: string, l: string, k = 0) => cuoi(ma).dong.filter((d) => d.chu.startsWith(l))[k].ra;
  assert.equal(ra('expire', 'DBSIZE'), `(integer) ${dap('expire')}`); assert.ok(dap('keep').startsWith(ra('keep', 'TTL', 1).replace('(integer) ', '')));
  assert.equal(cuoi('stampede').db!.dem, 3); assert.equal(dap('stampede'), 'three times'); assert.equal(cuoi('lock').db!.dem, 1); assert.equal(dap('lock'), 'once'); assert.equal(cuoi('race').dong.at(-1)!.ra, `"${dap('race')}"`); assert.equal(cuoi('race').db!.gia, '99');
});
test('bước nào cũng có lời hai thứ tiếng', () => { for (const b of BAI_TTL) for (const a of chayTtl(b)) assert.ok(a.ev[0] && a.ev[1]); });
