/**
 * Tiến độ luyện viết chữ HSK — chạy: npx tsx --test frontend/src/lib/ctlanguage/zhNetTienDo.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAP_ZH_NET, laNhomCao, SO_CHU_ZH_NET, tenCapZh } from './capZhNet';
import { docTienDo, ghiLanViet, luuTienDo } from './zhNetTienDo';

test('tô theo mẫu KHÔNG tính là nhớ; viết từ trí nhớ sai ≤ 1 nét mới tính', () => {
  let td = ghiLanViet({}, '爱', 0, false);
  assert.deepEqual(td['爱'], { nho: false, sai: 0, lan: 1 });
  td = ghiLanViet(td, '爱', 3, true);
  assert.deepEqual(td['爱'], { nho: false, sai: 0, lan: 2 });
  td = ghiLanViet(td, '爱', 1, true);
  assert.equal(td['爱'].nho, true);
  // Đã nhớ thì một lần viết hỏng sau đó không xoá dấu nhớ; `sai` giữ số ít nhất.
  td = ghiLanViet(td, '爱', 5, true);
  assert.deepEqual(td['爱'], { nho: true, sai: 0, lan: 4 });
});

test('không đụng chữ khác, không sửa đối tượng cũ', () => {
  const cu = { 我: { nho: true, sai: 0, lan: 2 } };
  const moi = ghiLanViet(cu, '你', 2, false);
  assert.deepEqual(moi['我'], cu['我']);
  assert.equal((cu as Record<string, unknown>)['你'], undefined);
});

test('thêm cấp 5–9 không đụng tiến độ đã lưu của cấp 1–4: khoá cũ, theo từng chữ', () => {
  const kho = new Map<string, string>([['ctl:zh-viet-chu:v1', '{"我":{"nho":true,"sai":0,"lan":3}}']]);
  const g = globalThis as unknown as { localStorage?: unknown };
  const cu = g.localStorage;
  g.localStorage = { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => { kho.set(k, v); } };
  try {
    luuTienDo(ghiLanViet(docTienDo(), '谓', 0, true));
    assert.deepEqual([...kho.keys()], ['ctl:zh-viet-chu:v1']);
    assert.deepEqual(docTienDo()['我'], { nho: true, sai: 0, lan: 3 });
    assert.equal(docTienDo()['谓'].nho, true);
  } finally { g.localStorage = cu; }
});

test('danh sách cấp ở trình duyệt khớp máy chủ và mục lục dữ liệu; nhãn nhóm 7–9 không giả làm cấp', () => {
  const goc = new URL('../../../../', import.meta.url);
  const server = readFileSync(new URL('src/services/ctlanguage/zhNet.ts', goc), 'utf8');
  assert.ok(server.includes(`export const CAP_ZH_NET = [${CAP_ZH_NET.map((c) => `'${c}'`).join(', ')}] as const;`));
  const ml = JSON.parse(readFileSync(new URL('content/ctlanguage/zh-net/muc-luc.json', goc), 'utf8')) as Record<string, { chu: unknown[] }>;
  assert.deepEqual(Object.keys(ml).sort(), [...CAP_ZH_NET].sort());
  assert.equal(Object.values(ml).reduce((n, x) => n + x.chu.length, 0), SO_CHU_ZH_NET);
  assert.equal(tenCapZh('5'), '5');
  assert.equal(tenCapZh('7-9-2'), '7–9 · 2/4');
  assert.deepEqual(CAP_ZH_NET.filter(laNhomCao).length, 4);
});
