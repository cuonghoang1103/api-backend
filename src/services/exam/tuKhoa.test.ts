/** npx tsx --test src/services/exam/tuKhoa.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chonNghia, dangGoc, tuKhoaCuaCau, tuKhoaCuaDe } from './tuKhoa.js';

const nghia = (ma: string, en: string, vi = '', pa: string[] = []) => Object.fromEntries(tuKhoaCuaDe(ma, { en, vi, pa }).map((x) => [x.tu.toLowerCase(), x.vi]));

it('thuật ngữ của môn đứng trước, có phiên âm và câu ví dụ lấy từ chính đề', () => {
  const ds = tuKhoaCuaDe('MAE101', { en: 'Let W be a subspace. Find the dimension of the column space of the matrix.', vi: '', pa: [] });
  const t = ds.find((x) => x.tu === 'column space')!;
  assert.ok(ds.length >= 3 && ds[0].mon); assert.equal(t.vi, 'không gian cột'); assert.match(t.doc!, /^\/.+\/$/); assert.equal(t.vd, 'Find the dimension of the column space of the matrix.');
});
it('một từ, mỗi môn một nghĩa', () => {
  assert.equal(nghia('MLN131', 'Which class leads the revolution?').class, 'giai cấp'); assert.equal(nghia('PRO192', 'A class has two constructors.').class, 'lớp');
  assert.equal(nghia('ACC101', 'Record the journal entry for this transaction.')['journal entry'], 'bút toán nhật ký'); assert.equal(nghia('LAW102', 'A cash dividend is paid.').dividend, 'cổ tức');
  // Nghĩa có trong chính bản dịch của câu thắng nghĩa mặc định, nhưng không dò trong phần giảng giải.
  assert.equal(chonNghia('cỡ, kích thước ma trận', 'MAE101', 'toan', 'Kích thước ma trận A là'), 'kích thước ma trận');
  assert.equal(chonNghia('luồng dữ liệu — mũi tên giữa tiến trình, kho', 'SWR302', 'lap-trinh', 'kho dữ liệu'), 'luồng dữ liệu');
});
it('đề gốc tiếng Việt: hiện thuật ngữ tiếng Anh tương ứng', () => {
  const ds = tuKhoaCuaDe('MLN131', { en: 'Đối tượng nghiên cứu của chủ nghĩa xã hội khoa học là gì?', vi: '', pa: ['Những quy luật của lực lượng sản xuất'] });
  assert.deepEqual(ds.map((x) => x.tu), ['scientific socialism', 'productive forces']);
});
it('tiếng Nhật: có cách đọc, nhận dạng chia, và không lộ chữ đang bị hỏi', () => {
  const a = tuKhoaCuaDe('JPD123', { en: 'きょねん ほっかいどうに 行きました。', vi: '', pa: [] }).find((x) => x.tu === '行きます'); assert.equal(a?.doc, 'いきます'); assert.equal(a?.nn, 'ja');
  const b = tuKhoaCuaDe('JPD113', { en: '【学生】ですか。 How is the kanji read? 日本 の 先生', vi: '', pa: ['がくせい', 'がくせん'] }).map((x) => x.tu);
  assert.ok(!b.includes('学生') && b.includes('日本'));
  assert.ok(!tuKhoaCuaDe('JPD113', { en: 'ついたち', vi: '', pa: [] }).some((x) => x.nn === 'ja' && x.tu !== '一日' && x.vi.includes('bật'))); // "ついた" không phải つきます
});
it('mã, công thức và câu chỉ có ảnh không sinh từ', () => {
  assert.deepEqual(tuKhoaCuaCau('PRF192', { prompt: '<pre><code>int main() { return variable; }</code></pre>', options: [] }), []);
  assert.deepEqual(tuKhoaCuaCau('PRF192', { prompt: '<div class="ml-en"><p><b>Page 5/9</b> of the original paper — read the image and write your answer.</p></div><div class="ml-vi"><p>x</p></div>', options: null }), []);
});
it('từ CuongMini chọn khi dịch đứng trước, không lặp', () => {
  const ds = tuKhoaCuaCau('MAE101', { banChu: { prompt: 'Find the matrix rank|||Tìm hạng của ma trận', options: [], tu: [{ en: 'rank', vi: 'hạng ma trận' }] } });
  assert.equal(ds[0].vi, 'hạng ma trận'); assert.equal(ds.filter((x) => x.tu.toLowerCase() === 'rank').length, 1); assert.ok(ds.some((x) => x.tu === 'matrix'));
});
it('từ có gạch nối khớp với mục viết rời', () => { assert.ok('linked list' in nghia('CSD201', 'In a circular linked-list we need a tail node.') || 'circular linked list' in nghia('CSD201', 'In a circular linked-list we need a tail node.')); });
it('nghĩa theo ngữ cảnh: key benefit không phải khoá, field của bảng dữ liệu, appeal của luật', () => {
  assert.equal(nghia('SWR302', 'What is a key benefit of using a requirements tool?').key, 'chính, then chốt'); assert.match(nghia('DBI202', 'Which key of the relation identifies a row?').key, /khoá/);
  assert.match(nghia('DBI202', 'A table consists of fields and records.').field, /^trường/); assert.equal(nghia('LAW102', 'The court must take all cases appealed to it.').appeal, 'kháng cáo'); assert.match(nghia('IOT102', 'Which capacitor is used here?').capacitor, /tụ điện/);
});
it('dạng gốc', () => { assert.ok(dangGoc('matrices').includes('matrix') && dangGoc('queries').includes('query') && dangGoc('running').includes('run')); assert.ok(!dangGoc('focus').includes('focu')); });
