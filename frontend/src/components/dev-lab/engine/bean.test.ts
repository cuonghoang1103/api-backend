/** npx tsx --test frontend/src/components/dev-lab/engine/bean.test.ts — so với bean-that.json, ghi từ Spring thật bằng scripts/lab-bean-that.mts. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { BAI_BEAN, DUOI_PROXY } from './bean';

const that = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'bean-that.json'), 'utf8')) as { spring: string; java: string; bai: { start: string[]; proto: string[]; shared: string[]; proxy: string[]; stop: { SIGTERM: string[]; SIGKILL: string[] } } };
const bai = (ma: string) => BAI_BEAN.find((b) => b.ma === ma)!; const ra = (ma: string) => bai(ma).anh.at(-1)!.ra; const dap = (ma: string) => bai(ma).dap[bai(ma).dung][0];

test(`console giống Spring ${that.spring}, Java ${that.java}`, () => {
  assert.deepEqual(that.bai.start.filter((x) => !x.startsWith('class: ')), ra('start')); assert.ok(that.bai.start.includes(`class: SmsGateway${DUOI_PROXY}`));
  assert.deepEqual(that.bai.proto, ra('proto')); assert.deepEqual(that.bai.shared, ra('shared')); assert.deepEqual(that.bai.proxy.filter((x) => x !== '--'), ra('proxy'));
  const stop = bai('stop').anh; assert.deepEqual(stop[4].ra, that.bai.stop.SIGTERM); assert.deepEqual(stop.at(-1)!.ra, that.bai.stop.SIGKILL);
});
test('đáp án đoán đúng với kết quả', () => {
  assert.equal(`constructor: ${dap('start')}`, ra('start')[0]); assert.equal(dap('proto'), ra('proto').slice(0, 2).map((x) => x.slice(6)).join(' and ')); assert.equal(dap('shared'), `${ra('shared')[0].slice(9)}’s profile`);
  assert.equal(dap('proxy'), 'no'); assert.equal(ra('proxy').filter((x) => x === 'BEGIN').length, 1); assert.equal(dap('stop'), String(ra('stop').length));
});
test('dòng được tô có thật; chữ do mã in ra thì dòng đang tô đúng là dòng in', () => {
  for (const b of BAI_BEAN) { const dong = b.ma_.split('\n'); b.anh.forEach((a, i) => {
    for (const k of Object.keys(a.dong)) assert.ok(dong[Number(k) - 1]?.trim(), `${b.ma} dòng ${k}`); assert.ok(a.ev[0] && a.ev[1]);
    const moi = a.ra.length > (b.anh[i - 1]?.ra.length ?? 0) ? a.ra.at(-1)! : null;
    if (moi && !['BEGIN', 'COMMIT'].includes(moi)) assert.ok(Object.keys(a.dong).some((k) => /println|return/.test(dong[Number(k) - 1])), `${b.ma}: ${moi}`);
  }); }
});
