/** npx tsx --test frontend/src/components/dev-lab/engine/js.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { BAI_JS, chayJs, xaoDoan } from './js';

async function chayThat(src: string): Promise<string[]> {
  const out: string[] = [];
  vm.runInNewContext(src, { console: { log: (...a: unknown[]) => out.push(a.join(' ')) }, setTimeout, Promise });
  await new Promise((r) => setTimeout(r, 40)); return out;
}
for (const b of BAI_JS) {
  test(`${b.ma}: in ra đúng như Node chạy chính đoạn mã đó`, async () => {
    const a = chayJs(b); const cuoi = a[a.length - 1];
    assert.deepEqual(cuoi.out, await chayThat(b.src)); assert.deepEqual([cuoi.stack.length, cuoi.micro.length, cuoi.task.length], [0, 0, 0]);
    const dong = b.src.split('\n').length;
    for (const [i, x] of a.entries()) {
      assert.ok(x.ln === null || (x.ln >= 1 && x.ln <= dong), `bước ${i}`); assert.ok(x.ev[0] && x.ev[1]);
      if (i) assert.deepEqual(x.out.slice(0, a[i - 1].out.length), a[i - 1].out, 'console chỉ dài thêm');
      if (x.pha === 'task' && a[i - 1]?.pha !== 'task') assert.equal(a[i - 1].micro.length, 0, 'chỉ lấy task khi hết microtask');
    }
    assert.notDeepEqual(xaoDoan(cuoi.out), cuoi.out, 'câu đoán không được xếp sẵn đúng thứ tự');
  });
}
test('call stack: square nằm trên sum, sum nằm trên script; biến đúng', () => {
  const a = chayJs(BAI_JS[0]); const s = a.find((x) => x.stack.length === 3 && x.stack[2].ten === 'square(3)')!;
  assert.deepEqual(s.stack.map((k) => k.ten), ['(script)', 'sum(2, 3)', 'square(3)']); assert.equal(s.stack[1].bien.x, 4);
});
test('await: hàm rời stack, phần sau thành microtask', () => {
  const a = chayJs(BAI_JS[3]); const i = a.findIndex((x) => x.micro.some((m) => m.startsWith('load()')));
  assert.ok(i > 0); assert.ok(!a[i + 1].stack.some((k) => k.ten === 'load()'));
});
