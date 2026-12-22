import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closestCorners } from '@dnd-kit/core';
import { taoPhimKanban, taoVungThaKanban } from './vungThaKanban';

// Hình học thật của bảng 1440px: 4 cột rộng 284, khe 12, đệm 8, thẻ cao 96 khe 8; các ô cùng hàng cao bằng nhau.
const RONG = 284, KHE = 12, CAO_THE = 96;
const rect = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height });
type R = ReturnType<typeof rect>;
const laCot = (id: string | number) => String(id).startsWith('col:');

function bang(soThe: number[], { x0 = 260, y0 = 180, minCao = 600, lan = 1 } = {}) {
  const rects = new Map<string | number, R>();
  let id = 1;
  const the: number[][] = [];
  let y = y0;
  for (let l = 0; l < lan; l++) {
    const cao = Math.max(minCao, ...soThe.map((n) => 16 + n * (CAO_THE + 8) + 32));
    soThe.forEach((n, c) => {
      const left = x0 + c * (RONG + KHE);
      rects.set(`col:l${l}|c${c}`, rect(left, y, RONG, cao));
      const ds: number[] = [];
      for (let i = 0; i < n; i++) { rects.set(id, rect(left + 8, y + 8 + i * (CAO_THE + 8), RONG - 16, CAO_THE)); ds.push(id++); }
      the.push(ds);
    });
    y += cao + 40;
  }
  return { rects, the };
}
function goi(fn: ReturnType<typeof taoVungThaKanban>, rects: Map<string | number, R>, active: number, p: { x: number; y: number } | null, cr?: R) {
  const c = [...rects.keys()].map((id) => ({ id, disabled: false }));
  const r = cr ?? rect(p!.x - 134, p!.y - 30, RONG - 16, CAO_THE);
  return fn({ active: { id: active }, collisionRect: r, droppableRects: rects, droppableContainers: c, pointerCoordinates: p } as never)[0]?.id;
}
const X = (c: number) => 260 + c * (RONG + KHE) + RONG / 2;
const vung = taoVungThaKanban({ laCot });

test('18 thẻ: cột trống cạnh cột có thẻ, ba độ cao ⇒ đúng cột trống', () => {
  const { rects } = bang([17, 1, 0, 0]);
  for (const y of [220, 500, 900]) assert.equal(goi(vung, rects, 3, { x: X(2), y }), 'col:l0|c2');
  // Cách cũ sai trên chính hình học này (chứng minh test bắt được lỗi).
  assert.notEqual(goi(closestCorners, rects, 3, { x: X(2), y: 220 }), 'col:l0|c2');
});
test('cột đầu và cột cuối', () => {
  const { rects } = bang([0, 17, 1, 0]);
  assert.equal(goi(vung, rects, 2, { x: X(0), y: 300 }), 'col:l0|c0');
  assert.equal(goi(vung, rects, 2, { x: X(3), y: 300 }), 'col:l0|c3');
});
test('cột có thẻ: chèn trước thẻ dưới con trỏ, dưới hết ⇒ cuối cột', () => {
  const { rects, the } = bang([17, 3, 0, 0]);
  assert.equal(goi(vung, rects, 1, { x: X(1), y: 190 }), the[1][0]);
  assert.equal(goi(vung, rects, 1, { x: X(1), y: 330 }), the[1][1]); // giữa thẻ 2 (292–388)
  assert.equal(goi(vung, rects, 1, { x: X(1), y: 1500 }), 'col:l0|c1');
});
test('sắp lại trong cùng cột: thẻ gần con trỏ nhất, dưới cùng ⇒ thẻ cuối', () => {
  const { rects, the } = bang([5, 0, 0, 0]);
  assert.equal(goi(vung, rects, 1, { x: X(0), y: 350 }), the[0][1]);
  assert.equal(goi(vung, rects, 1, { x: X(0), y: 770 }), the[0][4]);
});
test('cuộn ngang/dọc: rect dịch theo khung vẫn đúng; phần khuất sau thanh công cụ không nhận', () => {
  const { rects } = bang([17, 1, 0, 0], { x0: 260 - 500, y0: 180 - 700 });
  assert.equal(goi(vung, rects, 3, { x: X(2) - 500, y: 400 }), 'col:l0|c2');
  const v2 = taoVungThaKanban({ laCot, khung: () => ({ left: 240, right: 1440, top: 160, bottom: 900 }) });
  assert.equal(goi(v2, rects, 3, { x: X(2) - 500, y: 400 }), 'col:l0|c2');
  assert.equal(goi(v2, rects, 3, { x: X(2) - 500, y: 100 }), undefined);
});
test('ngoài mọi cột ⇒ huỷ; khe giữa hai cột ⇒ cột gần hơn', () => {
  const { rects } = bang([17, 1, 0, 0]);
  assert.equal(goi(vung, rects, 3, { x: 60, y: 400 }), undefined);
  assert.equal(goi(vung, rects, 3, { x: X(1), y: 100 }), undefined);
  assert.equal(goi(vung, rects, 3, { x: 260 + 2 * (RONG + KHE) - 3, y: 500 }), 'col:l0|c2');
});
test('swimlane: đúng làn, không lẫn làn trên', () => {
  const { rects } = bang([2, 0, 1], { lan: 2, minCao: 64 });
  const o = rects.get('col:l1|c1')!;
  assert.equal(goi(vung, rects, 1, { x: X(1), y: o.top + 20 }), 'col:l1|c1');
});
test('bàn phím: → vào cột trống kề bên (không nhảy qua), ↑/↓ đi từng thẻ', () => {
  const { rects, the } = bang([17, 0, 3, 0]);
  const phim = taoPhimKanban(laCot);
  const c = [...rects.keys()].map((id) => ({ id, disabled: false }));
  let cr = rects.get(the[0][2])!;
  const bam = (code: string) => {
    const toi = phim({ code, preventDefault() {} } as never, {
      context: { active: { id: the[0][2] }, collisionRect: cr, droppableRects: rects, droppableContainers: { getEnabled: () => c } },
    } as never) as { x: number; y: number } | undefined;
    if (toi) cr = rect(toi.x, toi.y, cr.width, cr.height);
    return goi(vung, rects, the[0][2], null, cr);
  };
  assert.equal(bam('ArrowRight'), 'col:l0|c1');
  assert.equal(bam('ArrowRight'), the[2][0]);
  assert.equal(bam('ArrowDown'), the[2][1]);
  assert.equal(bam('ArrowDown'), the[2][2]);
  assert.equal(bam('ArrowDown'), 'col:l0|c2');
  assert.equal(bam('ArrowUp'), the[2][2]);
  bam('ArrowLeft');
  assert.equal(bam('ArrowLeft')! in Object.fromEntries(the[0].map((i) => [i, 1])), true);
});
