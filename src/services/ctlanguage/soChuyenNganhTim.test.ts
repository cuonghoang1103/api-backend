/** Tìm trong Sổ chuyên ngành — `npx tsx --test src/services/ctlanguage/soChuyenNganhTim.test.ts` (đọc nội dung thật, không cần CSDL). */
import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { NN_SCN, timTrongBo, type BoChuyenNganh } from './soChuyenNganhThuan.js';

const goc = 'content/ctlanguage/so-chuyen-nganh';
const kho = NN_SCN.flatMap((nn) => readdirSync(`${goc}/${nn}`).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${goc}/${nn}/${f}`, 'utf8')) as BoChuyenNganh));
const theo = (nn: string) => kho.filter((b) => b.nn === nn);

test('MỌI từ của ba tiếng đều tìm ra được bằng chính chữ của nó, đúng bộ', () => {
  const sot: string[] = [];
  for (const b of kho) for (const t of b.tu) {
    const kq = timTrongBo([b], t.chu, 200).find((x) => x.ma === b.ma);
    if (!kq?.tu.some((x) => x.chu === t.chu)) sot.push(`${b.nn}/${b.ma}/${t.chu}`);
  }
  assert.deepEqual(sot, []);
});

test('tìm theo cách đọc và nghĩa, có dấu hay không dấu', () => {
  const co = (nn: string, q: string, chu: string) => assert.ok(timTrongBo(theo(nn), q, 50).some((b) => b.tu.some((t) => t.chu === chu)), `${nn}: ${q} → ${chu}`);
  co('ja', 'バグ', 'バグ'); co('ja', 'ばぐ', 'バグ'); co('ja', 'lỗi phần mềm', 'バグ'); co('ja', 'loi phan mem', 'バグ');
  co('ja', '詳細設計', '詳細設計');
  const zh = theo('zh')[0]!.tu.find((t) => t.doc)!;
  co('zh', zh.doc!, zh.chu); co('zh', zh.doc!.normalize('NFD').replace(/[\u0300-\u036f\s]/g, ''), zh.chu);
  assert.deepEqual(timTrongBo(kho, '   '), []);
});
