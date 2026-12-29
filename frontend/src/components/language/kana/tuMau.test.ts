import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TEN_CHU_EN, tuMau } from './chuTiengAnh';

test('đủ 26 tên chữ cái', () => assert.equal(Object.keys(TEN_CHU_EN).length, 26));
test('tách từ mẫu ở cuối mẹo đọc', () => {
  assert.deepEqual(tuMau("Đọc như 'ây' — apple, ant, animal"), ['apple', 'ant', 'animal']);
  assert.deepEqual(tuMau("Trượt từ /e/ sang /ɪ/, như 'ây' — day, name, wait. Đừng đọc thành 'ê' phẳng kiểu Việt"), ['day', 'name', 'wait']);
  assert.deepEqual(tuMau("VÔ THANH — như 'p' nhưng BẬT HƠI mạnh ở đầu từ (đặt tờ giấy trước miệng phải rung) — pen, park, happy"), ['pen', 'park', 'happy']);
});
test('mẹo là quy tắc, không có danh sách từ, thì không bịa nút', () => {
  assert.deepEqual(tuMau('Sau âm VÔ THANH (p,k,f,s,ʃ,tʃ) → /t/: stopped, watched.'), []);
  assert.deepEqual(tuMau(''), []);
});
