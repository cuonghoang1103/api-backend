/** npx tsx --test frontend/src/components/roadmap/v2/nhomLoTrinhV2.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chiaNhom, chuanHoaTim, goiYBatDau, khopTim, nhomCua, nhomTuUrl } from './nhomLoTrinhV2';

const r = (slug: string, title: string, type = 'skill', nhom?: 'nen-tang' | 'nghe' | 'ky-nang' | 'di-lam' | 'san-pham') =>
  ({ slug, title, type, description: null, nhom, nodeCount: 10, doneCount: 0 });

it('tìm có dấu, không dấu, đ/Đ và đảo thứ tự đều khớp', () => {
  const td = r('tu-duy-giai-quyet-van-de', 'Tư duy giải quyết vấn đề');
  for (const c of ['tư duy', 'tu duy', 'TU DUY', 'vấn đề', 'van de tu duy', '  giải   quyết ']) assert.ok(khopTim(td, c), c);
  assert.ok(!khopTim(td, 'docker'));
  assert.equal(chuanHoaTim('Đi làm  ĐÚNG'), 'di lam dung');
});
it('từ hay gõ tìm ra lộ trình tên tiếng Anh', () => {
  assert.ok(khopTim(r('qa', 'QA Engineer'), 'kiểm thử'));
  assert.ok(khopTim(r('cyber-security', 'Cyber Security'), 'bao mat'));
  assert.ok(khopTim(r('marketing-san-pham-so', 'Marketing'), 'quảng cáo'));
});
it('chia nhóm đúng thứ tự, bỏ nhóm rỗng; máy chủ cũ không có nhom thì suy từ type', () => {
  const ds = [r('a', 'A', 'role', 'san-pham'), r('b', 'B', 'role'), r('c', 'C', 'skill', 'nen-tang'), r('d', 'D')];
  assert.deepEqual(chiaNhom(ds).map((n) => [n.id, n.items.map((x) => x.slug)]), [['nen-tang', ['c']], ['nghe', ['b']], ['ky-nang', ['d']], ['san-pham', ['a']]]);
  assert.equal(nhomCua({ type: 'role' }), 'nghe');
});
it('địa chỉ: nhom mới, loai cũ, giá trị lạ', () => {
  assert.equal(nhomTuUrl('?nhom=di-lam'), 'di-lam');
  assert.equal(nhomTuUrl('?loai=role'), 'nghe');
  assert.equal(nhomTuUrl('?loai=skill'), 'ky-nang');
  assert.equal(nhomTuUrl('?nhom=la'), 'all');
});
it('gợi ý bắt đầu chỉ hiện lộ trình có thật và chưa xong', () => {
  assert.deepEqual(goiYBatDau([r('sinh-vien-se', 'X'), { ...r('ky-nang-di-lam', 'Y'), doneCount: 10 }]).map((g) => g.id), ['moi-vao']);
});
