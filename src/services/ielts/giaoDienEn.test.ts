/**
 * Lời nhắc CuongMini theo ngôn ngữ giao diện — chỉ kiểm phần thuần, KHÔNG gọi AI.
 *   npx tsx --test src/services/ielts/giaoDienEn.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docGiaoDien, LUAT_TRA_LOI_EN, theoGiaoDien, theoGiaoDienNoi } from './giaoDienEn.js';
import { CAC_Y, danCuaY, IELTS_WRITING_RUBRIC, loiNhacGiaSu } from './hoiAI.service.js';
import { markdownChamNhat } from './chamNoiNhatThuan.js';
import { docKetQua } from './chamDich.service.js';

const MON = ['ielts', 'nhat', 'jp', 'trung', undefined];

test('không gửi giaoDien, hay gửi giá trị lạ ⇒ tiếng Việt', () => {
  for (const x of [undefined, null, '', 'vi', 'EN', 'ja', 1, {}]) assert.equal(docGiaoDien(x), 'vi');
  assert.equal(docGiaoDien('en'), 'en');
});

test('giao diện VI: lời nhắc gia sư giữ nguyên, không nhắc tới tiếng Anh dễ hiểu', () => {
  for (const mon of MON) for (const y of [...CAC_Y, undefined]) for (const dai of [true, false]) {
    const o = { mon, dan: y && danCuaY(y), dai, coLichSu: true };
    const s = loiNhacGiaSu(o);
    assert.equal(loiNhacGiaSu({ ...o, giaoDien: 'vi' }), s);
    assert.match(s, /bằng TIẾNG VIỆT, ngắn và thẳng/);
    assert.ok(!s.includes('TIẾNG ANH dễ hiểu') && !s.includes(LUAT_TRA_LOI_EN));
    assert.ok(s.endsWith('đừng phiên âm kiểu Việt hoá.'));
  }
  assert.equal(theoGiaoDien(IELTS_WRITING_RUBRIC, 'vi'), IELTS_WRITING_RUBRIC);
});

test('giao diện EN: mọi môn, mọi nút đều dặn trả lời bằng tiếng Anh, không còn lời dặn trái lại', () => {
  for (const mon of MON) for (const y of [...CAC_Y, undefined]) for (const dai of [true, false]) {
    const s = loiNhacGiaSu({ mon, dan: y && danCuaY(y), dai, coLichSu: true, giaoDien: 'en' });
    assert.ok(s.endsWith(LUAT_TRA_LOI_EN), `${mon} ${y}`);
    const than = s.slice(0, -LUAT_TRA_LOI_EN.length);
    assert.match(than, /bằng TIẾNG ANH dễ hiểu/);
    assert.doesNotMatch(than, /TIẾNG VIỆT|nghĩa tiếng Việt|bản dịch tiếng Việt|bằng tiếng Việt|sang tiếng Việt/, `${mon} ${y}`);
  }
  assert.match(loiNhacGiaSu({ mon: 'nhat', dai: true, coLichSu: true, giaoDien: 'en' }), /\*\*Correct\*\* hoặc \*\*Not quite\*\*/);
  // Quy tắc riêng của môn vẫn còn.
  assert.match(loiNhacGiaSu({ mon: 'nhat', dai: true, coLichSu: false, giaoDien: 'en' }), /漢字\(かんじ\)/);
  assert.match(loiNhacGiaSu({ mon: 'trung', dai: true, coLichSu: false, giaoDien: 'en' }), /pinyin CÓ DẤU THANH/);
});

test('bộ chấm Writing ở giao diện EN: giữ cách tính band, đổi câu cố định sang tiếng Anh', () => {
  const s = theoGiaoDien(IELTS_WRITING_RUBRIC, 'en');
  assert.match(s, /KHÔNG áp quy tắc làm tròn Overall/);
  assert.match(s, /FIX THESE FIRST/);
  assert.match(s, /This band is an AI estimate/);
  assert.doesNotMatch(s, /TIẾNG VIỆT|SỬA NGAY|Band này do AI/);
});

test('lời nói: khoá tiếng Anh nói tiếng Anh; khoá Nhật/Trung chỉ đổi phần chữ trên màn', () => {
  assert.equal(theoGiaoDienNoi('GỐC', 'vi', 'en', true), 'GỐC');
  assert.match(theoGiaoDienNoi('GỐC', 'en', 'en', true), /LỜI NÓI: chỉ dùng tiếng Anh[\s\S]*"viSao", "nghia" và "dich"/);
  const ja = theoGiaoDienNoi('GỐC', 'en', 'ja', true);
  assert.ok(ja.startsWith('GỐC\n') && !ja.includes('LỜI NÓI') && ja.includes('"viSao"'));
  assert.equal(theoGiaoDienNoi('GỐC', 'en', 'zh', false), 'GỐC');
});

test('khung chữ của máy chủ quanh lời chấm', () => {
  const k = { diem: 7.5, dungTrongTam: true, nhanXet: 'Good.', loi: [{ goc: 'a', sua: 'b', vi: 'c' }], cauDung: 'x', cauDungRo: '', cauNangCao: 'y', cauNangCaoRo: '', nghiaNangCao: '' };
  assert.match(markdownChamNhat(k), /Điểm: 7,5\/10[\s\S]*Sửa:[\s\S]*Câu đúng/);
  const en = markdownChamNhat(k, 'en');
  assert.match(en, /Score: 7\.5\/10[\s\S]*Fix:[\s\S]*Correct answer/);
  assert.doesNotMatch(en, /[ăâđêôơưạảấầậếềệốồộớờợụủứừựỉịọỏ]/i);
  assert.equal(docKetQua('{"dung":true}')?.nhanXet, 'Câu của bạn đúng.');
  assert.equal(docKetQua('{"dung":true}', 'en')?.nhanXet, 'Your sentence is correct.');
});
