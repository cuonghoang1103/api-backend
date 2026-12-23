/** cd frontend && npx tsx --test src/lib/phongThi/lietKe.test.ts — câu lấy nguyên từ kho đề. */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { capSoMuc, lietKeChu, lietKeMarkdown, soMucLietKe, tachHaiVe, xuongDongLietKe } from './lietKe';

const muc = (h: string) => [...xuongDongLietKe(h).matchAll(/<span class="lk-nhan">([^<]*)<\/span> <span class="lk-chu">([\s\S]*?)<\/span><\/span>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, '')]);
const chu = (h: string) => h.replace(/<br\s?\/?>|<\/?span[^>]*>|\s/g, '');

it('SWT301: i. ii. iii. iv. v. mỗi mục một dòng, câu dẫn đứng trên, không đổi chữ nào', () => {
  const s = '<p>Regression testing should be performed: i. Every week ii. After the software has changed iii. As often as possible iv. When the environment has changed v. When the project manager says</p>';
  assert.deepEqual(muc(s).map((x) => x[0]), ['i.', 'ii.', 'iii.', 'iv.', 'v.']); assert.equal(muc(s)[1][1], 'After the software has changed'); assert.equal(chu(xuongDongLietKe(s)), chu(s));
  assert.ok(xuongDongLietKe(s).startsWith('<p>Regression testing should be performed:<span class="lk-ds">'));
  const v = '<p>Kiểm thử hồi quy nên được thực hiện: i. Mỗi tuần ii. Sau khi phần mềm thay đổi iii. Càng thường xuyên càng tốt iv. Khi môi trường thay đổi v. Khi quản lý dự án yêu cầu</p>'; assert.equal(capSoMuc(s, v), undefined);
});
it('MAE101: (i)…(iv) toàn công thức; (x), (1) nằm trong công thức không phải mục', () => {
  const s = 'Find $dy/dx$ by implicit differentiation: $9xy+2y-2=0$.<br>(i) $(-9y(x+1))/2$ (ii) $(-9y)/(9xy+2)$ (iii) $-9(x+y)/2$ (iv) $(-9y)/(9x+2)$';
  assert.deepEqual(muc(s).map((x) => x[1]), ['$(-9y(x+1))/2$', '$(-9y)/(9xy+2)$', '$-9(x+y)/2$', '$(-9y)/(9x+2)$']); assert.equal(soMucLietKe('Let $T(1,1)=(1,0)$ and $(i)$ then $(ii)$ hold.'), 0);
});
it('câu hỏi kết đứng riêng ở dưới; câu ghép đôi có hai dãy lồng nhau', () => {
  const s = '(1) An I/O module must recognize one unique address for each peripheral it controls. (2) I/O channels are commonly seen on microcomputers. The statement (1) is ____ and (2) is ____';
  assert.equal(muc(s).length, 2); assert.ok(xuongDongLietKe(s).endsWith('</span></span>The statement (1) is ____ and (2) is ____'));
  const g = 'Match the following: 1. Test estimation 2. Test control 3. Test monitoring a. Measures of tracking process b. Effort required to perform activities c. Reallocation of resources';
  assert.equal((xuongDongLietKe(g).match(/lk-muc/g) ?? []).length, 6);
});
it('tiếng Nhật: hội thoại A, B mỗi lượt một dòng; ①②③ là mục, còn chỗ trống ＿①＿ thì không', () => {
  assert.equal(xuongDongLietKe('Choose the correct answer: A: 日本の おこのみやきは とても おいしいです（ ）。 B: そうですね。'), 'Choose the correct answer:<br>A: 日本の おこのみやきは とても おいしいです（ ）。<br>B: そうですね。');
  assert.equal(soMucLietKe('Which word does NOT belong? ① カメラ ② スーパー ③ パソコン ④ けしゴム'), 4); assert.equal(soMucLietKe('やまに ＿＿①＿＿。人が ＿＿②＿＿です。おんせんに ＿＿③＿＿。'), 0);
});
it('không nhận nhầm', () => {
  for (const s of ['We compare histogram (1) with bars of equal height, histogram (2) with tall bars and histogram (3) with two peaks.', 'Choose (i), because immutable is advisory, so (ii) buys nothing over a short TTL.', 'Neither (i) nor (ii) is true.', 'Both (i) and (iii)', '(i), (ii) and (iii)', '(1) (5) (2) (4)', 'A hand deploy passed checks (a), (b) and (c) — exit code 0', 'for (i = 0; i < n; i++) swap(a, b)', 'Python 1.2.3 and Java 1. 2', 'e.g. a stack, i.e. LIFO',
    'The rank of the matrix is 2. Then m is 3. What is n?', 'If f(x) = 0.25, x = 0, 1, 2, 3 is a function, find F(2).', '<pre><code>1. a\n2. b\n3. c</code></pre>', 'machine A: 0.01, machine B: 0.05, machine C: 0.03', 'I think i am right. ii is odd'])
    assert.equal(xuongDongLietKe(s), s, s);
});
it('đề đã xuống dòng sẵn thì để nguyên; mã LZW chỉ có bốn mục dù cuối câu hỏi mã (5)', () => {
  const s = '<p>Choose:<br/>i. one<br/>ii. two<br/>iii. three</p>'; assert.equal(xuongDongLietKe(s), s);
  const l = 'Contents of the dictionary are:<br/>(1) A (2) B (3) C (4) D<br/>Mã (5) biểu diễn cho chuỗi nào?'; assert.equal(soMucLietKe(l), 4); assert.ok(xuongDongLietKe(l).endsWith('Mã (5) biểu diễn cho chuỗi nào?'));
});
it('hai bản lệch số mục thì không tách bản nào', () => { assert.equal(capSoMuc('(i) a (ii) b (iii) c', '(i) a (ii) b và c'), -1); assert.equal(xuongDongLietKe('(i) a (ii) b', -1), '(i) a (ii) b'); });
it('phương án hai vế: bọc từng vế, chữ giữ nguyên', () => {
  const ve = (x: string) => [...tachHaiVe(x).matchAll(/<span class="lk-ve">(.*?)<\/span>/g)].map((m) => m[1]);
  assert.deepEqual(ve('i &amp; ii are true, iii, iv &amp; v are false'), ['i &amp; ii are true,', 'iii, iv &amp; v are false']); assert.deepEqual(ve('iii is correct, i,ii,iv are incorrect.'), ['iii is correct,', 'i,ii,iv are incorrect.']);
  assert.deepEqual(ve('i,ii are true and iii,iv are false'), ['i,ii are true', 'and iii,iv are false']); assert.equal(tachHaiVe('Statements that are true and useful'), 'Statements that are true and useful');
  assert.deepEqual(ve('i, ii đúng, iii sai'), ['i, ii đúng,', 'iii sai']); assert.equal(tachHaiVe('This is true, and we know why.'), 'This is true, and we know why.');
});
it('thẻ <b> bắc qua hai mục: vẫn xuống dòng, không làm vỡ thẻ', () => { const s = 'Note: (i) <b>one (ii) two</b> (iii) three'; const r = xuongDongLietKe(s); assert.ok(!r.includes('lk-ds') && (r.match(/<br>/g) ?? []).length === 3); });
it('câu trả lời của CuongMini', () => {
  assert.equal(lietKeMarkdown('Các bước: (1) đọc đề, (2) gạch từ khoá, (3) loại trừ.'), 'Các bước:  \n(1) đọc đề,  \n(2) gạch từ khoá,  \n(3) loại trừ.');
  for (const s of ['- (i) a (ii) b', '```\n(1) a (2) b (3) c\n```', '| (1) a | (2) b |', 'Mục (i) và (ii) đều sai.']) assert.equal(lietKeMarkdown(s), s);
});
it('chữ thuần của quiz trong bài học: chèn xuống dòng, không thêm thẻ', () => {
  assert.equal(lietKeChu('Xét ba phát biểu: (1) `a(1)` chạy; (2) `b(2)` lỗi; (3) cả hai. Phát biểu nào đúng?'), 'Xét ba phát biểu:\n(1) `a(1)` chạy;\n(2) `b(2)` lỗi;\n(3) cả hai.\nPhát biểu nào đúng?');
  for (const s of ['Chạy `for (i) (ii) (iii)` rồi xem kết quả in ra màn hình.', 'Node 22.1.0 và 1. 5 giây không phải danh sách nào cả.']) assert.equal(lietKeChu(s), s);
});
it('hai dãy ở hai đoạn: báo cáo (1)…(3) rồi mô tả (a)…(c)', () => {
  const h = xuongDongLietKe('<p>Which matching is correct?<br/>Report types: (1) Status (2) Progress (3) Forecasting<br/>Descriptions: (a) Predicting progress. (b) What was done. (c) Where it stands now.</p>');
  assert.equal((h.match(/lk-muc/g) ?? []).length, 6); assert.ok(h.includes('Descriptions:<span class="lk-ds">'));
});
it('tên đứng trước số là một phần của nhãn', () => {
  assert.deepEqual(muc('Which graphs are trees? Graph (i): a star. Graph (ii): an F-shaped component. Graph (iii): a triangle.'), [['Graph (i):', 'a star.'], ['Graph (ii):', 'an F-shaped component.'], ['Graph (iii):', 'a triangle.']]);
  assert.deepEqual(muc('Đồ thị nào là cây? Đồ thị (i): hình sao. Đồ thị (ii): hình chữ F. Đồ thị (iii): tam giác.').map((x) => x[0]), ['Đồ thị (i):', 'Đồ thị (ii):', 'Đồ thị (iii):']);
});
it('dãy trong ngoặc vuông', () => { assert.equal(soMucLietKe('Sắp thứ tự: [1. Viết test, 2. Chạy test, 3. Sửa mã]'), 3); });
