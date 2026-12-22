/** Chống dò mã + hàng chờ dựng tờ. Không cần CSDL. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DongQua, nhoLai } from './anh.js';
import { taoChongDo } from './chongDo.js';

test('chống dò: chỉ lượt sai mới tính, hết cửa sổ thì mở lại, sổ có trần', () => {
  const d = taoChongDo(3, 1000, 5);
  for (let i = 0; i < 100; i++) assert.equal(d.conChan('lop', 0), 0);
  d.ghiSai('x', 0); d.ghiSai('x', 0); assert.equal(d.conChan('x', 1), 0);
  d.ghiSai('x', 0); assert.equal(d.conChan('x', 1), 1); assert.equal(d.conChan('y', 1), 0);
  assert.equal(d.conChan('x', 1000), 0, 'hết cửa sổ');
  for (let i = 0; i < 50; i++) d.ghiSai(`ip${i}`, 2000);
  assert.ok(d.size <= 5, `${d.size}`); assert.equal(d.conChan('ip49', 2000), 0);
});

test('hàng chờ dựng: 2 chạy + 20 chờ, lượt kế tiếp bị từ chối ngay; người hỏi cùng một tờ thì đi chung', async () => {
  let mo!: () => void; const cua = new Promise<void>((r) => { mo = r; });
  const dung = async () => { await cua; return Buffer.from('x'); };
  const ds = Array.from({ length: 22 }, (_, i) => nhoLai(`thu ${i}`, dung));
  await assert.rejects(nhoLai('thu 22', dung), DongQua);
  const chung = nhoLai('thu 5', dung);
  mo(); assert.equal((await Promise.all([...ds, chung])).length, 23);
  assert.equal((await nhoLai('thu 22', dung)).toString(), 'x', 'hết đông thì nhận lại');
});
