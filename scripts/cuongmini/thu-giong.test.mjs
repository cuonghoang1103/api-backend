import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { bangGiong, docThamSo, lapViec, MAU, phaiDung, soKyTu, tenTep, TRAN_KY_TU } from './keHoach.mjs';

const cau = JSON.parse(readFileSync(new URL('./cau.json', import.meta.url), 'utf8')); const chay = (...a) => spawnSync(process.execPath, ['scripts/cuongmini/thu-giong.mjs', ...a], { encoding: 'utf8', env: { PATH: process.env.PATH } });
test('kế hoạch: bốn câu mẫu mỗi câu hai giọng, đủ câu thì mỗi câu một giọng, dưới trần', () => {
  const thu = lapViec(cau, docThamSo(['--thu'])); assert.equal(thu.length, 8); assert.deepEqual([...new Set(thu.map((v) => v.id))], MAU);
  const het = lapViec(cau, docThamSo(['--het', '--zh=zh-xiaoyi'])); assert.equal(het.length, cau.length); assert.ok(het.every((v) => v.giong === (v.tieng === 'ja' ? 'ja-aoi' : 'zh-xiaoyi')));
  assert.ok(het.reduce((a, v) => a + v.kyTu, 0) <= TRAN_KY_TU); assert.equal(new Set(het.map((v) => v.tep)).size, het.length); assert.ok(het.every((v) => v.tep.startsWith('cuongmini/giong-goc/')));
});
test('--chi=zh chỉ thu tiếng Trung', () => {
  const m = lapViec(cau, docThamSo(['--thu', '--chi=zh'])); assert.equal(m.length, 4); assert.ok(m.every((v) => v.tieng === 'zh')); const h = lapViec(cau, docThamSo(['--het', '--chi=zh'])); assert.equal(h.length, 20); assert.ok(h.every((v) => v.giong === 'zh-xiaoshuang')); assert.throws(() => docThamSo(['--het', '--chi=en']));
});
test('đổi chữ hay đổi giọng thì sang tệp khác; chữ Hán tính hai ký tự', () => { assert.notEqual(tenTep('ja-aoi', 'x', 'a'), tenTep('ja-aoi', 'x', 'b')); assert.notEqual(tenTep('ja-aoi', 'x', 'a'), tenTep('ja-mayu', 'x', 'a')); assert.equal(soKyTu('日本語だよ'), 8); });
test('tham số lạ, thiếu, hay giọng ngoài danh sách thì báo lỗi', () => { for (const a of [[], ['--thu', '--het'], ['--xoa'], ['--het', '--ja=ja-keita']]) assert.throws(() => docThamSo(a)); });
test('--kho chạy không cần khoá; thiếu khoá thì thoát 1 và nói rõ', () => {
  const k = chay('--thu', '--kho'); assert.equal(k.status, 0, k.stderr); assert.match(k.stdout, /8 tệp/); const t = chay('--thu'); assert.equal(t.status, 1); assert.match(t.stderr, /Thiếu AZURE_SPEECH_KEY/);
});
test('lượt mẫu: giọng thiếu thì bỏ qua, lỗi khoá hay hết hạn mức thì dừng; đủ câu thì lỗi nào cũng dừng', () => {
  const l = (ma) => new Error(`Azure TTS ${ma}: x`); for (const ma of [401, 403, 429]) assert.equal(phaiDung('thu', l(ma)), true); assert.equal(phaiDung('thu', l(400)), false); assert.equal(phaiDung('thu', new Error('Azure TTS trả về rỗng')), false); assert.equal(phaiDung('thu', new Error('Thiếu AZURE_SPEECH_KEY')), true); assert.equal(phaiDung('het', l(400)), true);
  assert.deepEqual(bangGiong([{ giong: 'a' }, { giong: 'b', loi: 'lỗi 400' }, { giong: 'a' }]), ['a\tđược, 2 câu', 'b\tKHÔNG được (lỗi 400)']);
});
