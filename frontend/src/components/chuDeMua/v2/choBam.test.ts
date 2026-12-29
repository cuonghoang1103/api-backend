/** npx tsx --test frontend/src/components/chuDeMua/v2/choBam.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { hopChua, mauRo, vuongChu } from './choBam';

const n = (viTri = 'static', cuon = false) => ({ viTri, cuon });

test('cột bài học vừa ghim vừa tự cuộn: tuyết phải nằm trong chính cột đó', () => {
  assert.deepEqual(hopChua([n(), n(), n('sticky', true), n()]), { kieu: 'hop', vao: 2, cuon: 2 });
});
test('khung ghim không cuộn, khung cuộn có vị trí: gắn vào khung gần nhất', () => {
  assert.deepEqual(hopChua([n(), n('sticky'), n()]), { kieu: 'hop', vao: 1, cuon: -1 });
  assert.deepEqual(hopChua([n(), n('relative', true), n('fixed')]), { kieu: 'hop', vao: 1, cuon: 1 });
});
test('khung cuộn không nhận con đặt tuyệt đối, hoặc chính thẻ đang ghim: tự theo', () => {
  assert.deepEqual(hopChua([n(), n('static', true), n('sticky')]), { kieu: 'man', vao: -1, cuon: 1 });
  assert.equal(hopChua([n('fixed'), n()]).kieu, 'man');
});
test('ô nhập tự cuộn chữ bên trong vẫn trôi cùng trang', () => { assert.equal(hopChua([n('static', true), n(), n('relative')]).kieu, 'trang'); });
test('màu trong suốt viết lối nào cũng nhận ra', () => {
  for (const m of ['', 'transparent', 'rgba(0, 0, 0, 0)', 'color(srgb 0.2 0.1 0 / 0)', 'oklab(0.5 0 0 / 0%)']) assert.equal(mauRo(m), false, m);
  for (const m of ['rgb(0, 0, 0)', 'rgba(0, 0, 0, 0.4)', 'color(srgb 1 0.7 0)', 'color(srgb 1 1 1 / 0.05)', 'rgb(10, 20, 0)']) assert.equal(mauRo(m), true, m);
});
test('tiêu đề vắt ngang mép khung thì không đặt tuyết; chữ cách mép thì được', () => {
  const y = 300; assert.equal(vuongChu([{ top: 288, bottom: 312, width: 90 }], y), true); assert.equal(vuongChu([{ top: 302, bottom: 326, width: 90 }], y), true);
  assert.equal(vuongChu([{ top: 310, bottom: 330, width: 90 }], y), false); assert.equal(vuongChu([{ top: 200, bottom: 224, width: 90 }, { top: 290, bottom: 312, width: 0 }], y), false);
});
