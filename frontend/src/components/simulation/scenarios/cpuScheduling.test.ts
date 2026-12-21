/**
 * Kiểm số liệu của mô phỏng Lập lịch CPU — `npx tsx --test frontend/src/components/simulation/scenarios/cpuScheduling.test.ts`.
 *
 * Bản trước ghi FCFS chờ TB 17,25ms (đúng là 20,25) và trộn "phần việc còn lại"
 * với "thời gian chờ" ở Round Robin. Test này TỰ tính lại lịch từ bốn burst
 * (24, 3, 3, 6 — cùng tới t = 0, bỏ qua chi phí chuyển ngữ cảnh) rồi đối chiếu
 * với chữ trong kịch bản, để lần sửa sau không lệch nữa.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpuSchedulingScenario } from './cpuScheduling';

const BURST: Record<string, number> = { P1: 24, P2: 3, P3: 3, P4: 6 };

/** Không ngắt: chờ = lúc bắt đầu (vì cùng tới t = 0). */
function nonPreemptive(order: string[]) {
  let t = 0;
  const wait: Record<string, number> = {};
  for (const p of order) {
    wait[p] = t;
    t += BURST[p];
  }
  return wait;
}

/** Round Robin lượng tử q: trả về tổng thời gian chờ và thời gian đáp ứng lần đầu. */
function roundRobin(order: string[], q: number) {
  const left = { ...BURST };
  const queue = [...order];
  const first: Record<string, number> = {};
  const finish: Record<string, number> = {};
  const slices: string[] = [];
  let t = 0;
  while (queue.length) {
    const p = queue.shift()!;
    if (first[p] === undefined) first[p] = t;
    const run = Math.min(q, left[p]);
    slices.push(`${p} ${t}-${t + run}`);
    t += run;
    left[p] -= run;
    if (left[p] > 0) queue.push(p);
    else finish[p] = t;
  }
  const wait: Record<string, number> = {};
  for (const p of order) wait[p] = finish[p] - BURST[p];
  return { wait, first, slices };
}

const avg = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0) / Object.values(o).length;
const vn = (n: number) => n.toFixed(2).replace('.', ',');
const textOf = (algo: string) =>
  cpuSchedulingScenario
    .build({ algo })
    .map((s) => `${s.title.vi} ${s.detail.vi} ${(s.ops ?? []).map((o) => JSON.stringify(o)).join(' ')}`)
    .join('\n');

test('FCFS: chờ TB = 20,25ms và không còn con số sai 17,25', () => {
  const w = nonPreemptive(['P1', 'P2', 'P3', 'P4']);
  assert.deepEqual(w, { P1: 0, P2: 24, P3: 27, P4: 30 });
  assert.equal(vn(avg(w)), '20,25');
  const txt = textOf('fcfs');
  assert.ok(txt.includes('20,25'), 'kịch bản FCFS phải ghi 20,25');
  assert.ok(!txt.includes('17,25'), 'không được còn 17,25');
});

test('SJF: chờ TB = 5,25ms và so sánh với FCFS dùng đúng 20,25', () => {
  const w = nonPreemptive(['P2', 'P3', 'P4', 'P1']);
  assert.equal(vn(avg(w)), '5,25');
  const txt = textOf('sjf');
  assert.ok(txt.includes('5,25'));
  assert.ok(txt.includes('20,25'));
  assert.ok(!txt.includes('17,25'));
});

test('Round Robin q=4: lịch, tổng thời gian chờ và đáp ứng lần đầu khớp kịch bản', () => {
  const { wait, first, slices } = roundRobin(['P1', 'P2', 'P3', 'P4'], 4);
  assert.deepEqual(slices, ['P1 0-4', 'P2 4-7', 'P3 7-10', 'P4 10-14', 'P1 14-18', 'P4 18-20', 'P1 20-24', 'P1 24-28', 'P1 28-32', 'P1 32-36']);
  assert.deepEqual(wait, { P1: 12, P2: 4, P3: 7, P4: 14 });
  assert.deepEqual(first, { P1: 0, P2: 4, P3: 7, P4: 10 });
  assert.equal(vn(avg(wait)), '9,25');
  assert.equal(vn(avg(first)), '5,25');
  const steps = cpuSchedulingScenario.build({ algo: 'rr' });
  const txt = textOf('rr');
  assert.ok(txt.includes('9,25') && txt.includes('5,25'));
  // Biểu đồ của RR phải là TỔNG thời gian chờ (P1 = 12), không phải phần còn lại (20).
  const bars = new Map<string, number>();
  for (const s of steps) for (const o of s.ops ?? []) if (o.op === 'value' && o.p === 'chart') bars.set(o.key, o.value);
  assert.deepEqual(Object.fromEntries(bars), wait);
});
