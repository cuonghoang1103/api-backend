import assert from 'node:assert/strict';
import test from 'node:test';
import { chuPhuongAn, hatGiongMoi, laDung, phimChonPhuongAn, phuThuocViTri, thuTuHienThi, type QuizQuestion } from '../app/courses/[slug]/learn/quizLogic';

const q = (options: string[], them: Partial<QuizQuestion> = {}): QuizQuestion => ({ id: 'q1', question: 'Why?|||Vì sao?', options, correctIndex: 1, points: 1, ...them });
const THUONG = ['Disk I/O|||Đọc ghi đĩa', 'The network round trip|||Vòng đi về của mạng', 'JSON|||JSON', 'Waiting|||Chờ'];

test('cùng hạt giống thì cùng thứ tự; là hoán vị đủ; hạt giống khác thì đảo khác', () => {
  const a = thuTuHienThi(q(THUONG), 7);
  assert.deepEqual(thuTuHienThi(q(THUONG), 7), a);
  assert.deepEqual([...a].sort(), [0, 1, 2, 3]);
  assert.ok(new Set(Array.from({ length: 40 }, (_, i) => thuTuHienThi(q(THUONG), i).join())).size > 8);
});

test('đáp án đúng không dồn về một vị trí', () => {
  const dem = [0, 0, 0, 0];
  for (let i = 0; i < 4000; i++) dem[thuTuHienThi(q(THUONG), Math.imul(i, 2654435761) >>> 0).indexOf(1)]!++;
  for (const d of dem) assert.ok(d > 850 && d < 1150, dem.join());
});

test('chấm theo chỉ số gốc, một và nhiều đáp án', () => {
  assert.ok(laDung(q(THUONG), [1]));
  assert.ok(!laDung(q(THUONG), []));
  const nhieu = q(THUONG, { correctIndexes: [0, 2] });
  assert.ok(laDung(nhieu, [2, 0]));
  assert.ok(!laDung(nhieu, [0]));
  assert.ok(!laDung(q(THUONG, { correctIndex: undefined }), []), 'câu thiếu đáp án không được tính là đúng');
});

test('làm lại: thứ tự khác lượt trước', () => {
  const ds = [q(THUONG), q(THUONG, { id: 'q2' })];
  const day = [0.5, 0.5, 0.9][Symbol.iterator]();
  const cu = Math.floor(0.5 * 0xffffffff) >>> 0;
  const moi = hatGiongMoi(ds, cu, () => day.next().value ?? 0.1);
  assert.notDeepEqual(ds.map((x) => thuTuHienThi(x, moi)), ds.map((x) => thuTuHienThi(x, cu)));
});

test('KHÔNG đảo khi đáp án phụ thuộc vị trí — tiếng Anh', () => {
  for (const o of ['All of the above', 'None of the above.', 'None of these', 'Both A and B', 'A and C', 'A, B', 'Neither A nor B', 'All of them', 'Only B', 'Option C is wrong', 'All are correct'])
    assert.ok(phuThuocViTri(q(['x', 'y', 'z', o])), o);
});

test('KHÔNG đảo khi đáp án phụ thuộc vị trí — tiếng Việt', () => {
  for (const o of ['Tất cả các đáp án trên', 'Tất cả đều đúng', 'Tất cả ở trên', 'Cả A và B', 'Cả ba đáp án trên', 'Cả hai đều đúng', 'Không có đáp án nào đúng', 'Không câu nào đúng', 'A và C', 'Mọi phương án'])
    assert.ok(phuThuocViTri(q(['x', 'y', 'z', o])), o);
  assert.ok(phuThuocViTri(q(['x', 'y', 'z', 'ok|||Tất cả các ý trên'])), 'chỉ nửa tiếng Việt nhắc vị trí');
});

test('KHÔNG đảo dãy số có thứ tự, Đúng/Sai, và câu mà lời giải gọi đáp án bằng chữ cái', () => {
  for (const ds of [['1', '2', '3', '4'], ['10 ms', '100 ms', '1.000 ms'], ['`8 GB`', '4 GB', '2 GB'], ['1–10', '11–20', '21–30'], ['< 5%', '10%', '> 20%'], ['True', 'False'], ['Đúng', 'Sai']])
    assert.ok(phuThuocViTri(q(ds)), ds.join());
  assert.ok(phuThuocViTri(q(THUONG, { explanation: 'Option B is right.|||Đáp án B đúng.' })));
  assert.ok(phuThuocViTri(q(THUONG, { question: 'Why is answer A wrong?' })));
});

test('VẪN đảo câu thường dù có chữ dễ nhầm', () => {
  for (const ds of [THUONG, ['3', '1', '4', '2'], ['A class and B-tree index', 'Hash', 'GIN'], ['Both threads block', 'One runs', 'None'], ['Cả nhóm cùng họp', 'Một người quyết', 'Bỏ phiếu'], ['All requests fail', 'Some succeed', 'It retries'],
    ['Tất cả yêu cầu bị từ chối', 'Một phần qua', 'Tự thử lại'], ['404 Not Found trả về khi không có trang nào khớp', '200 OK', '500']])
    assert.ok(!phuThuocViTri(q(ds)), ds.join(' | '));
  assert.ok(!phuThuocViTri(q(THUONG, { explanation: 'The answer is a round trip.|||Phương án này dùng mạng.' })));
});

test('chữ A–D theo thứ tự đang hiện; phím trả về chỉ số gốc', () => {
  const tt = thuTuHienThi(q(THUONG), 7);
  assert.deepEqual(tt.map((_, i) => chuPhuongAn(i)), ['A', 'B', 'C', 'D']);
  tt.forEach((goc, i) => { assert.equal(phimChonPhuongAn({ key: chuPhuongAn(i) }, tt), goc); assert.equal(phimChonPhuongAn({ key: chuPhuongAn(i).toLowerCase() }, tt), goc); });
  for (const e of [{ key: 'E' }, { key: '1' }, { key: 'Enter' }, { key: 'Tab' }, { key: 'a', ctrlKey: true }, { key: 'c', metaKey: true }, { key: 'd', altKey: true }]) assert.equal(phimChonPhuongAn(e, tt), null, e.key);
  const nhac = q(THUONG, { explanation: 'B is right.|||B đúng.' });
  assert.equal(phimChonPhuongAn({ key: 'b' }, thuTuHienThi(nhac, 99)), 1, 'câu không xáo: chữ B trên màn hình là phương án B của lời giải');
});
