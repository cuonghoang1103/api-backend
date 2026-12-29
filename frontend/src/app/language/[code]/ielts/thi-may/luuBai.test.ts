import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { ghiBai, docBai, dsBaiDangLam, baiTrong } from './luuBai';

const kho = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = {
  get length() { return kho.size; },
  key: (i: number) => [...kho.keys()][i] ?? null,
  getItem: (k: string) => kho.get(k) ?? null,
  setItem: (k: string, v: string) => { kho.set(k, v); },
  removeItem: (k: string) => { kho.delete(k); },
};
(globalThis as unknown as { window: unknown }).window = globalThis;

const nen = { deId: 'de-thu', kyNang: 'nghe', cheDo: 'practice', phanChon: [1], luc: Date.now() } as unknown as Parameters<typeof ghiBai>[0];
const lam = { ans: {}, co: [], hl: {}, batDau: Date.now(), hetLuc: null };
beforeEach(() => kho.clear());

test('mở phòng thi rồi thoát ngay thì không để lại bản nháp', () => {
  ghiBai({ ...nen, lam } as typeof nen);
  assert.equal(docBai('de-thu'), null);
  assert.equal(dsBaiDangLam().length, 0);
});

test('đã điền một câu thì giữ; xoá hết câu trả lời thì bản nháp cũng hết', () => {
  ghiBai({ ...nen, lam: { ...lam, ans: { 1: 'Tuesday' } } } as typeof nen);
  assert.equal(dsBaiDangLam().length, 1);
  ghiBai({ ...nen, lam: { ...lam, ans: { 1: '  ' } } } as typeof nen);
  assert.equal(docBai('de-thu'), null);
});

test('đánh dấu, bài viết, băng thi thật đã phát và bộ đề đều tính là đang làm', () => {
  assert.equal(baiTrong({ lam: { ...lam, co: [3] } } as never), false);
  assert.equal(baiTrong({ lam: { ...lam, daNghe: true } } as never), false);
  assert.equal(baiTrong({ viet: { bai: { 1: 'In my view' }, batDau: 0, hetLuc: null } } as never), false);
  assert.equal(baiTrong({ viet: { bai: {}, batDau: 0, hetLuc: null } } as never), true);
  assert.equal(baiTrong({ bo: { id: 'bo-1' }, lam } as never), false);
});
