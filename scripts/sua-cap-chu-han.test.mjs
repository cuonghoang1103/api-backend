/** node --test scripts/sua-cap-chu-han.test.mjs — không đụng cơ sở dữ liệu nào (kho giả trong bộ nhớ). */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { CAN_SUA, docThamSo, suaCap } from './sua-cap-chu-han.mjs';

const khop = (r, w) => Object.entries(w).every(([k, v]) => (v && typeof v === 'object' ? v.in.includes(r[k]) : r[k] === v));
function khoGia(rows) {
  let soGhi = 0;
  return {
    rows, soGhi: () => soGhi,
    language: { findUnique: async ({ where }) => ({ ja: { id: 1 }, zh: { id: 2 } })[where.code] ?? null },
    langHanziChar: {
      findMany: async ({ where }) => rows.filter((r) => khop(r, where)).map((r) => ({ ...r })),
      updateMany: async ({ where, data }) => {
        soGhi++;
        const m = rows.filter((r) => khop(r, where));
        m.forEach((r) => Object.assign(r, data));
        return { count: m.length };
      },
    },
  };
}
const bang = () => khoGia([
  ...[...'田花魚飲口目手足安新耳分日'].map((c, i) => ({ id: 100 + i, languageId: 1, char: c, level: 'N5' })),
  { id: 200, languageId: 2, char: '入', level: 'HSK1' }, { id: 201, languageId: 2, char: '目', level: 'HSK1' },
  { id: 202, languageId: 2, char: '洞', level: 'HSK3' }, { id: 203, languageId: 2, char: '王', level: 'HSK4' },
]);
const cap = (p, c, l = 1) => p.rows.find((r) => r.char === c && r.languageId === l).level;
const im = () => {};

test('mặc định chỉ xem thử: không một lệnh ghi', async () => {
  const p = bang(); const truoc = JSON.stringify(p.rows);
  const kq = await suaCap(p, docThamSo([]), im);
  assert.equal(kq.seDoi, 11);
  assert.equal(p.soGhi(), 0);
  assert.equal(JSON.stringify(p.rows), truoc);
});

test('--ghi: đổi đúng 11 chữ, giữ id, 分 và 日 vẫn N5, tiếng Trung không đụng; chạy lại không đổi gì', async () => {
  const p = bang(); const ids = p.rows.map((r) => r.id);
  const kq = await suaCap(p, docThamSo(['--ghi']), im);
  assert.equal(kq.daDoi.length, 11);
  assert.deepEqual([cap(p, '田'), cap(p, '耳'), cap(p, '分'), cap(p, '日'), cap(p, '目', 2)], ['N4', 'N3', 'N5', 'N5', 'HSK1']);
  assert.deepEqual(p.rows.map((r) => r.id), ids);
  assert.equal((await suaCap(p, docThamSo(['--ghi']), im)).daDoi.length, 0);
});

test('admin đã sửa tay thì giữ nguyên; hoàn tác chỉ trả đúng các dòng đã đổi', async () => {
  const p = bang(); const dau = JSON.stringify(p.rows);
  p.rows.find((r) => r.char === '花').level = 'N2';
  const kq = await suaCap(p, docThamSo(['--tieng', 'ja,zh', '--ghi']), im);
  assert.equal(kq.daDoi.length, 14);
  assert.equal(cap(p, '花'), 'N2');
  await suaCap(p, docThamSo(['--hoan-tac', kq.daDoi.join(',')]), im);
  assert.equal(cap(p, '田'), 'N4', 'hoàn tác cũng xem thử trước');
  await suaCap(p, docThamSo(['--hoan-tac', kq.daDoi.join(','), '--ghi']), im);
  p.rows.find((r) => r.char === '花').level = 'N5';
  assert.equal(JSON.stringify(p.rows), dau);
});

test('bảng sửa khớp danh sách chuẩn trong repo; seed soạn tay cũng gắn đúng cấp', () => {
  const ja = JSON.parse(readFileSync('content/ctlanguage/chuan/ja/jlpt-kanji.json', 'utf8')).kanji;
  const zh = JSON.parse(readFileSync('content/ctlanguage/chuan/zh/hsk30-chu.json', 'utf8')).chu;
  for (const [c, sai, dung] of CAN_SUA.ja) { assert.ok(ja[dung].includes(c), c); assert.ok(!ja[sai].includes(c), c); }
  for (const [c, sai, dung] of CAN_SUA.zh) { assert.ok(zh[dung.slice(3)].includes(c), c); assert.ok(!zh[sai.slice(3)].includes(c), c); }
  const sj = readFileSync('prisma/seed.hanzi-ja.ts', 'utf8');
  const sz = readFileSync('prisma/seed.hanzi-zh.ts', 'utf8');
  for (const [c, , dung] of CAN_SUA.ja) assert.match(sj, new RegExp(`${c}: '${dung}'`));
  for (const c of ['入', '目']) assert.match(sz, new RegExp(`${c}: 'HSK2'`));
});

test('tham số lạ hoặc id hỏng thì dừng, không chạy', () => {
  assert.throws(() => docThamSo(['--gi']));
  assert.throws(() => docThamSo(['--tieng', 'en']));
  assert.throws(() => docThamSo(['--hoan-tac', '--ghi']));
});

test('data/hanzi-levels.json.gz ghi đúng cấp mà script này đặt (lượt nạp sau không ghi ngược)', () => {
  const d = JSON.parse(gunzipSync(readFileSync(new URL('../data/hanzi-levels.json.gz', import.meta.url))).toString('utf8'));
  for (const [nn, ds] of Object.entries(CAN_SUA)) for (const [c, , dung] of ds) assert.equal(d[nn][c]?.lv, dung, `${nn} ${c}`);
  assert.equal(d.ja['分'].lv, 'N5');
  assert.equal(Object.keys(d.ja).length, 2212);
  assert.equal(Object.keys(d.zh).length, 1800);
  for (let i = 1; i <= 6; i++) assert.equal(Object.values(d.zh).filter((x) => x.lv === `HSK${i}`).length, 300, `HSK${i}`);
});
