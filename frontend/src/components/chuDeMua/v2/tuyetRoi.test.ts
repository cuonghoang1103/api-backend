import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { MA_THO } from './tuyetRoi';

/** Chạy mã luồng phụ với canvas và hẹn giờ giả, bấm giờ bằng tay. */
function dungTho() {
  const gui: Array<Record<string, unknown>> = []; let hen: Array<() => void> = []; let gio = 0;
  const but = new Proxy({ canvas: { width: 0, height: 0, transferToImageBitmap(this: { width: number; height: number }) { return { width: this.width, height: this.height }; } } } as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => undefined), set: (o, k, v) => { o[k as string] = v; return true; } });
  const bc: Record<string, unknown> = { postMessage: (t: Record<string, unknown>) => gui.push(t), performance: { now: () => gio }, Math, Array, OffscreenCanvas: class { getContext() { return but; } }, setTimeout: (f: () => void) => hen.push(f), clearTimeout: () => { hen = []; } };
  vm.createContext(bc); vm.runInContext(`${MA_THO};this.nhanTin=onmessage`, bc);
  return { gui, nhan: (data: unknown) => (bc.nhanTin as (e: { data: unknown }) => void)({ data }), nhip: () => { gio += 42; const cu = hen; hen = []; cu.forEach((f) => f()); }, anh: () => gui.filter((t) => t.anh).length };
}
const DAU = { w: 1000, h: 600, so: 20, nhip: 42, mau: '#fff', cham: 1 };

test('mỗi nhịp gửi về một tấm ảnh đúng cỡ màn; trang chưa treo kịp thì không dồn quá hai tấm', () => {
  const t = dungTho(); t.nhan(DAU); assert.equal((t.gui[0].hinh as unknown[]).length, 20);
  for (let i = 0; i < 6; i += 1) t.nhip(); assert.equal(t.anh(), 2); assert.deepEqual({ ...(t.gui.find((x) => x.anh)!.anh as object) }, { width: 1000, height: 600 });
  t.nhan({ xong: 1 }); t.nhip(); assert.equal(t.anh(), 3);
});

test('bắt đầu cuộn: trao vị trí từng bông rồi nghỉ hẳn; ngừng cuộn: có ảnh mới rồi mới báo sẵn sàng', () => {
  const t = dungTho(); t.nhan(DAU); t.nhip(); t.nhan({ xong: 1 }); t.nhan({ nghi: true, trao: 1 });
  assert.equal((t.gui.at(-1)!.cho as unknown[]).length, 20); const n = t.anh(); for (let i = 0; i < 5; i += 1) t.nhip(); assert.equal(t.anh(), n);
  t.nhan({ nghi: false, roi: [50, 50] }); assert.ok(t.gui.at(-2)!.anh); assert.equal(t.gui.at(-1)!.san, 1);
});

test('màn chưa có cỡ (tab mở nền) không làm luồng phụ hỏng', () => { const t = dungTho(); t.nhan({ ...DAU, w: 0, h: 0 }); t.nhip(); assert.equal(t.anh(), 1); });

test('không giao canvas của trang cho luồng phụ: chỉ một cái cũng làm trang rớt khung lúc cuộn', () => {
  assert.doesNotMatch(readFileSync(new URL('./tuyetRoi.ts', import.meta.url), 'utf8'), /\.transferControlToOffscreen\s*\(/);
});
