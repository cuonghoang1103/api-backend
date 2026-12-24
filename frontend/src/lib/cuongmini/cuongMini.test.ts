/** npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/lib/cuongmini/cuongMini.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { goiYMoMan, nenMoi, noiMo } from './goiYMoMan';
import { boDauGachDung, gonLienKet, layLienKet, loaiLienKet } from './lienKetTraLoi';
import { docLoiModel, gioCoLai, modelGui, modelTiep, tinhTrang, type LuotModel } from './luotModel';

const luot = (o: Partial<LuotModel> = {}, con = 7): LuotModel => ({ khach: false, voHan: false, canXacThucEmail: false, tinhLaiLuc: '2026-12-23T17:00:00.000Z', duLieu: { tienDo: false, lichSuThi: false },
  model: [{ id: 'cuongmini-3.11', gioiHan: null, con: null, canDangNhap: false }, { id: 'cuongmini-pro', gioiHan: 20, con, canDangNhap: false }, { id: 'cuongmini-pro-2', gioiHan: 20, con: 20, canDangNhap: false }, { id: 'cuongmini-max', gioiHan: 10, con: 10, canDangNhap: false }], ...o });

it('model gửi đi: khách và máy chủ cũ về 3.11, hết lượt vẫn giữ lựa chọn để hỏi lại người dùng', () => {
  assert.equal(modelGui(luot(), true, 'cuongmini-pro', false), 'cuongmini-pro'); assert.equal(modelGui(luot({}, 0), true, 'cuongmini-pro', false), 'cuongmini-pro'); assert.equal(tinhTrang(luot({}, 0), 'cuongmini-pro'), 'het');
  const k = luot({ khach: true }); k.model.forEach((m, i) => { if (i) m.canDangNhap = true; }); assert.equal(modelGui(k, true, 'cuongmini-max', false), 'cuongmini-3.11'); assert.equal(tinhTrang(k, 'cuongmini-max'), 'dangNhap');
  assert.equal(modelGui(luot({ canXacThucEmail: true }), true, 'cuongmini-pro', false), 'cuongmini-3.11'); assert.equal(modelGui(null, false, 'cuongmini-pro', false), 'cuongmini-3.11'); assert.equal(modelGui(null, false, 'cuongmini-pro', true), 'cuongmini-pro');
});
it('đọc lỗi hết lượt và mời model còn dùng được', () => {
  const l = docLoiModel({ success: false, message: 'x', code: 'HET_LUOT_MODEL', data: { model: 'cuongmini-pro', gioiHan: 20, con: 0, tinhLaiLuc: '2026-12-23T17:00:00.000Z', conDung: ['cuongmini-3.11', 'cuongmini-max'] } })!;
  assert.equal(l.gioiHan, 20); assert.equal(modelTiep(l, false), 'cuongmini-3.11'); assert.equal(modelTiep(l, true), 'cuongmini-max'); assert.equal(docLoiModel({ code: 'KHAC' }), null); assert.equal(docLoiModel(null), null);
  const vn = { getTimezoneOffset: () => -420 }; assert.equal(gioCoLai('2026-12-23T17:00:00.000Z', false, vn), '0:00 đêm nay'); assert.equal(gioCoLai('2026-12-23T17:00:00.000Z', false, { getTimezoneOffset: () => 0 }), '0:00 đêm nay (giờ Việt Nam)'); assert.equal(gioCoLai(null, true, vn), 'tomorrow');
});
it('link nội bộ thành thẻ: khoá trước bài, không trùng, bỏ link ngoài và link trong khối mã', () => {
  const md = 'Xem khoá [Performance & Load Testing](https://cuongthai.com/courses/performance-load-testing), bài [1.2 Thông lượng](/courses/performance-load-testing/learn?lessonId=812).\nhttps://cuongthai.com/courses/performance-load-testing.\n[k6](https://k6.io) `https://cuongthai.com/courses/docker`\n```\nhttps://cuongthai.com/courses/redis\n```';
  assert.deepEqual(layLienKet(md).map((x) => [x.loai, x.ten, x.duong]), [['khoa', 'Performance & Load Testing', '/courses/performance-load-testing'], ['bai', '1.2 Thông lượng', '/courses/performance-load-testing/learn?lessonId=812']]);
  assert.equal(loaiLienKet('https://evil.com/courses/x'), null); assert.equal(loaiLienKet('//evil.com/courses/x'), null); assert.equal(loaiLienKet('javascript:alert(1)'), null); assert.equal(loaiLienKet('https://cuongthai.com.evil.com/courses/x'), null);
});
it('link trần dài trong chữ được thay bằng tên, khối mã giữ nguyên', () => {
  assert.equal(gonLienKet('Có khoá: https://cuongthai.com/courses/performance-load-testing.'), 'Có khoá: [Performance Load Testing](/courses/performance-load-testing).');
  assert.equal(gonLienKet('[Khoá AI](https://cuongthai.com/courses/ai-agents)'), '[Khoá AI](/courses/ai-agents)'); assert.equal(gonLienKet('`https://cuongthai.com/courses/x`'), '`https://cuongthai.com/courses/x`'); assert.equal(gonLienKet('[a](https://github.com/x)'), '[a](https://github.com/x)');
});
it('gợi ý theo trang và theo người xem; câu cần dữ liệu riêng chỉ hiện khi có dữ liệu', () => {
  const g = (o: object) => goiYMoMan({ duong: '/', loai: 'trang', khach: true, en: false, ...o }).cau;
  assert.deepEqual(['/', '/courses', '/courses/docker', '/courses/docker/learn', '/exam', '/exam/SWT301', '/exam/phong/8', '/exam/12'].map(noiMo), ['chu', 'dsKhoa', 'khoa', 'khac', 'thi', 'thi', 'khac', 'khac']);
  assert.notDeepEqual(g({}), g({ khach: false })); assert.ok(!JSON.stringify(g({ khach: false })).includes('học tiếp bài')); assert.ok(g({ khach: false, duLieu: { tienDo: true, lichSuThi: false } })[0].includes('học tiếp bài'));
  assert.ok(g({ duong: '/exam', khach: false, duLieu: { tienDo: false, lichSuThi: true } }).some((x) => x.includes('hay sai'))); assert.ok(g({ duong: '/courses/x/learn', loai: 'bai-hoc' }).includes('Tóm tắt bài này')); assert.equal(g({ en: true }).length, 3);
});
it('mời đăng nhập sau câu trả lời có ích thứ ba, nghỉ 7 ngày sau khi bấm Để sau', () => {
  const dai = 'x'.repeat(80); assert.equal(nenMoi(true, [dai, dai], 0), false); assert.equal(nenMoi(true, [dai, dai, 'ngắn'], 0), false); assert.equal(nenMoi(true, [dai, dai, dai], 0), true); assert.equal(nenMoi(false, [dai, dai, dai], 0), false);
  assert.equal(nenMoi(true, [dai, dai, dai], 1000, 1000 + 6 * 86_400_000), false); assert.equal(nenMoi(true, [dai, dai, dai], 1000, 1000 + 8 * 86_400_000), true);
});

it('WEB-62: tên "EN|||VI" lọt vào câu trả lời thì chỉ còn đúng một thứ tiếng', () => {
  const md = 'Học **Web Foundations|||Nền tảng Web** ([Web Foundations|||Nền tảng Web](https://cuongthai.com/courses/web-foundations)), rồi "A|||B".';
  assert.equal(gonLienKet(md, false), 'Học **Nền tảng Web** ([Nền tảng Web](/courses/web-foundations)), rồi "B".'); assert.equal(gonLienKet(md, true), 'Học **Web Foundations** ([Web Foundations](/courses/web-foundations)), rồi "A".');
  assert.equal(layLienKet(md, 4, false)[0].ten, 'Nền tảng Web'); assert.equal(layLienKet(md, 4, true)[0].ten, 'Web Foundations');
  assert.equal(boDauGachDung('Docker ||| Docker từ đầu', true), 'Docker / Docker từ đầu'); assert.equal(boDauGachDung('"Chỉ có Anh|||"', false), '"Chỉ có Anh / "');
  for (const giu of ['|||\n|---|---|---|', '| a ||| b |', '`x|||y`', '```\na|||b\n```']) assert.equal(boDauGachDung(giu, false), giu);
});
