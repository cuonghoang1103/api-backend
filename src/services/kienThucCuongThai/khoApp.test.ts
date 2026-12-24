/** Kho hướng dẫn CT Work, CT Language: còn khớp nguồn, hỏi giới hạn hay chi tiết ra đúng câu của tài liệu, câu học bình thường thì không kéo vào. THUẦN. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KIEN_THUC_APP, VAN_TAY_NGUON } from '../../config/kienThucApp.gen.js';
import { khoiApp, timTrongApp } from './khoApp.js';

test('kho khớp trang giới thiệu và trung tâm trợ giúp (lệch ⇒ chạy npx tsx --tsconfig frontend/tsconfig.json scripts/sinh-kien-thuc-app.ts)', async () => {
  const TEP = '../../../scripts/sinh-kien-thuc-app.ts'; const { vanTayNguon } = (await import(TEP)) as { vanTayNguon: () => string }; assert.equal(VAN_TAY_NGUON, vanTayNguon(), 'kho kiến thức app đã cũ');
  assert.ok(KIEN_THUC_APP.length > 120); for (const m of KIEN_THUC_APP) if (m.app === 'CT Language') assert.doesNotMatch(m.dong.join(' '), /₫|\/pro\b/, m.de);
});
test('hỏi chi tiết ra đúng câu', () => {
  for (const [c, re] of [['link mời hết hạn sau mấy ngày?', /7 ngày/], ['mã lớp gồm mấy ký tự', /8 ký tự/], ['thầy chấm bài theo rubric được ko', /rubric/], ['điểm danh trong lớp học kiểu gì', /điểm danh/i], ['ct work có mất phí không', /miễn phí/i], ['how do i join a class in ct work', /Join a class/]] as const) assert.match(timTrongApp(c).join('\n'), re, c);
  assert.match(timTrongApp('hết hạn sau mấy ngày', { cauTruoc: 'gửi link mời vào nhóm ct work sao' }).join('\n'), /7 ngày/); assert.match(khoiApp('vai trò viewer trong ct work làm được gì'), /trích nguyên văn/); assert.ok(khoiApp('sprint trong ct work là gì').length < 3200);
});
test('câu học bình thường không kéo tài liệu app', () => { for (const c of ['docker là gì', 'giải thích đệ quy', 'viết hàm java đảo chuỗi', 'khoá react có mấy chương', 'chào bạn', 'thời tiết hôm nay thế nào']) assert.equal(khoiApp(c), '', c); });
test('tên app không phải từ khoá tìm: có hay không có tên app thì vẫn ra dòng đúng', () => {
  for (const [c, re] of [['ct work tối đa bao nhiêu thành viên', /200/], ['CT Work có xuất được file excel không', /Xuất bộ lọc bất kỳ ra CSV, Excel/], ['trong CT Work lời mời hết hạn sau mấy ngày', /7 ngày/], ['CT Work: mã lớp mấy ký tự', /8 ký tự/]] as const) assert.match(timTrongApp(c).join('\n'), re, c); assert.match(timTrongApp('ct work tối đa bao nhiêu thành viên').slice(0, 3).join('\n'), /200/);
  assert.deepEqual(timTrongApp('ct work'), []);
});
