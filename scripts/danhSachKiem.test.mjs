// Danh sách tệp kiểm trong `npm test` gõ tay: gõ sai tên, hoặc nối nhầm vào sau `nav:test`, thì tệp đó bị bỏ qua mà không báo gì (KIEMBOSOT2912).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const doan = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).scripts.test.split(' && ');
const tep = (s) => s.split(/\s+/).map((x) => x.replace(/^'|'$/g, '')).filter((x) => /\.test\.\w+$/.test(x));
const coChay = (s) => /\s--test\s/.test(s);

test('mọi tệp kiểm trong npm test đều có thật', () => {
  const thieu = doan.flatMap(tep).filter((x) => !existsSync(new URL(`../${x.replace('/*/', '/[code]/')}`, import.meta.url)));
  assert.deepEqual(thieu, []);
});

test('tệp kiểm chỉ nằm trong đoạn lệnh có --test', () => assert.deepEqual(doan.filter((s) => !coChay(s)).flatMap(tep), []));

test('đường dẫn có [code] phải viết bằng *, vì bộ chạy hiểu ngoặc vuông là mẫu tìm', () => assert.deepEqual(doan.flatMap(tep).filter((x) => x.includes('[')), []));
