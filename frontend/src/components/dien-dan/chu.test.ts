import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cauLoi, khoaNenHoc, luc, ngayGon, tachDong } from './chu';

const vi = (a: string) => a, en = (_: string, b: string) => b;
describe('Diễn đàn: chữ', () => {
  it('tách dòng, bỏ dấu gạch và số người viết tự gõ, giữ câu bắt đầu bằng số', () => {
    assert.deepEqual(tachDong('- Viết API\n\n• Biết SQL\n2) Rảnh tối\n2 bạn IT'), ['Viết API', 'Biết SQL', 'Rảnh tối', '2 bạn IT']); assert.deepEqual(tachDong(null), []);
  });
  it('ngày không lệch múi giờ', () => { assert.equal(ngayGon('2027-01-10', true), '10/01/2027'); assert.equal(ngayGon('2027-01-10', false), '10 Jan 2027'); });
  it('hôm nay, hôm qua, vài ngày', () => {
    const n = new Date(2027, 0, 1, 0, 30); assert.match(luc(new Date(2026, 11, 31, 23, 50).toISOString(), true, n), /^Hôm qua, 23:50$/); assert.match(luc(new Date(2027, 0, 1, 0, 5).toISOString(), false, n), /^Today, 00:05$/); assert.equal(luc(new Date(2026, 11, 29, 9).toISOString(), true, n), '3 ngày trước');
  });
  it('gợi ý khoá trải đều các vị trí, không trùng', () => { assert.deepEqual(khoaNenHoc(['FE', 'BE', 'DESIGN', 'FE']).map((x) => x.slug), ['react', 'spring-boot', 'ux-ui-for-developers', 'web-foundations']); });
  it('câu lỗi theo ngôn ngữ', () => { const e = { response: { data: { code: 'FORUM_FULL', message: 'Vị trí này đã đủ người' } } }; assert.equal(cauLoi(e, vi), 'Vị trí này đã đủ người'); assert.equal(cauLoi(e, en), 'That role is full.'); assert.equal(cauLoi(null, en), 'That did not work. Try again.'); });
});
