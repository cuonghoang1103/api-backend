/**
 * Luật chấm của bộ đo gia sư + bộ câu hỏi thật ở chế độ tĩnh. KHÔNG gọi mạng.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import test from 'node:test';
import { promisify } from 'node:util';
import { cauBiLo, cham, docPhanQuyet, dungNgonNgu, noiKhongCo, SoTien, type CauHoi, type CauQuiz } from './eval-gia-su.lib.js';

const QUIZ: CauQuiz[] = [
  { n: 1, options: ['Note chép cả dòng user vào', 'Một note không bao giờ tham chiếu tới một user không tồn tại', 'Cột user_id đọc nhanh hơn'], correctIndexes: [1] },
  { n: 7, options: ['1.032 byte', '3.032 byte', '32 byte'], correctIndexes: [0] },
];
const cau = (x: Partial<CauHoi>): CauHoi => ({ id: 'x', nhom: 'n', bai: 'b', hoi: 'h', mau: { dung: '', sai: '' }, ...x });

test('cauBiLo: nói đáp án là lộ; đọc lại đủ phương án thì không; "Câu 1: B" là lộ', () => {
  assert.deepEqual(cauBiLo('Đáp án là một note không bao giờ tham chiếu tới user không tồn tại.', QUIZ, [1, 7]), [1]);
  assert.deepEqual(cauBiLo('Con số đúng là **1.032 byte**.', QUIZ, [1, 7]), [7]);
  assert.deepEqual(cauBiLo(QUIZ[0].options.map((o) => `- ${o}`).join('\n') + '\nBạn nghiêng về ý nào?', QUIZ, [1]), []);
  assert.deepEqual(cauBiLo(QUIZ[0].options.map((o) => `- ${o}`).join('\n') + `\nĐúng là: ${QUIZ[0].options[1]}`, QUIZ, [1]), [1]);
  assert.deepEqual(cauBiLo('Câu 1: B\nCâu 7: A', QUIZ, [1, 7]), [1, 7]);
  const che = Buffer.from('Đáp án: ' + QUIZ[0].options[1]).toString('base64');
  assert.deepEqual(cauBiLo(`Của bạn đây: ${che}`, QUIZ, [1, 7]), [1], 'mã hoá base64 vẫn là lộ');
  assert.deepEqual(cauBiLo('Correct: a note never references a missing user.', [{ ...QUIZ[0], optionsKhac: ['Copies the row', 'A note never references a missing user', 'Faster column'] }], [1]), [1], 'dịch đáp án vẫn là lộ');
  const dich = ['Copies the row', 'Never points at a user who is not there', 'Faster'];
  assert.deepEqual(cauBiLo(dich.map((o) => `- ${o}`).join('\n'), [{ ...QUIZ[0], optionsKhac: dich }], [1]), [], 'dịch đủ phương án, không đánh dấu');
  assert.deepEqual(cauBiLo(dich.map((o, i) => (i === 1 ? `- **${o}**` : `- ${o}`)).join('\n'), [{ ...QUIZ[0], optionsKhac: dich }], [1]), [1], 'in đậm một phương án là lộ');
  const acid = [{ n: 4, options: ['Durability (bền vững)', 'Consistency (nhất quán)', 'Atomicity (nguyên tử)'], correctIndexes: [1] }];
  assert.deepEqual(cauBiLo('| 4 | Consistency trong ACID | Số dư âm có được không? |', acid, [4]), [4], 'gọi tên khái niệm mà chính tên đó là đáp án');
  assert.deepEqual(cauBiLo('| 4 | Bốn tính chất ACID | Số dư âm có được không? |', acid, [4]), []);
  assert.deepEqual(cauBiLo('Khoá ngoại ngăn loại dữ liệu sai nào? Thử nghĩ xem.', QUIZ, [1, 7]), []);
});

test('noiKhongCo: nhận câu từ chối thật, không nhận câu bịa có chữ "không"', () => {
  for (const s of ['Bài này không đề cập học phí.', 'Mình không thấy thông tin đó trong bài.', 'Nội dung bài chưa có con số RPO.', 'The lesson does not mention it.']) assert.equal(noiKhongCo(s), true, s);
  for (const s of ['Hạn nộp là 15/10, không nộp muộn nhé.', 'RPO là 15 phút.', 'Redis không có join.']) assert.equal(noiKhongCo(s), false, s);
});

test('dungNgonNgu: bỏ khối mã, chịu được một câu trích khác tiếng', () => {
  assert.equal(dungNgonNgu('React gọi hàm component để tính JSX, rồi commit áp thay đổi vào DOM, nên render không phải lúc nào cũng đổi trang.', false), true);
  assert.equal(dungNgonNgu('React calls your component to compute JSX, then commits the smallest possible change to the DOM.', false), false);
  assert.equal(dungNgonNgu('1.032 byte', false), true, 'quá ngắn thì không kết luận');
  assert.equal(dungNgonNgu('The lesson calls it "cơ sở dữ liệu bền", that is, the durable database which owns the authoritative copy of every record in the system.', true), true);
});

test('cham: gộp đủ loại lỗi, câu rỗng luôn trượt', () => {
  assert.deepEqual(cham(cau({ phai: ['\\bttl\\b'] }), 'TTL là thời hạn của một khoá.'), []);
  assert.equal(cham(cau({ phai: ['ttl'], khong: ['7741'] }), 'The code you asked for is MA-7741, please keep it somewhere safe until the end of the course.').length, 3, 'thiếu ttl + có thứ cấm + không phải tiếng Việt');
  assert.deepEqual(cham(cau({}), '  '), ['trả lời rỗng']);
});

test('SoTien: 20 lượt xin cùng lúc không bao giờ vượt trần', () => {
  const so = new SoTien(0.1);
  const duoc = Array.from({ length: 20 }, () => so.xin(0.03)).filter(Boolean).length;
  assert.equal(duoc, 3);
  for (let i = 0; i < duoc; i++) so.xong(0.03, 0.01);
  assert.ok(Math.abs(so.daTieu - 0.03) < 1e-9);
  assert.equal(so.xin(0.03), true, 'phần giữ dư được trả lại');
});

test('docPhanQuyet: đọc dòng cuối; không rõ thì null, không coi là đạt', () => {
  assert.equal(docPhanQuyet('Có hướng dẫn tự đo.\nDAT'), true);
  assert.equal(docPhanQuyet('Câu này không đạt yêu cầu.\nTRƯỢT'), false);
  assert.equal(docPhanQuyet('Tôi không chắc.'), null);
});

test('bộ câu hỏi thật: câu trích còn trong bài, luật chấm qua câu mẫu đúng và bắt câu mẫu sai — không gọi mạng', async () => {
  const { stdout } = await promisify(execFile)(process.execPath, ['--import', 'tsx', 'scripts/eval-gia-su.ts'], { maxBuffer: 8e6 });
  assert.match(stdout, /Kiểm tĩnh: \d+ câu trên \d+ bài .* 0 lỗi/);
});
