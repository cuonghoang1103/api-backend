import assert from 'node:assert/strict';
import test from 'node:test';
import {
  boNgonNguKhac, vanBanBai, chonNgu, quizTuDuLieuBai, vanTayBai, khoaCacheCoVanTay, plain, TRAN_NOI_DUNG,
  doanSlide, docSlideHoi,
} from './courseTutor.context.js';

// Đúng hình dạng bài SWT301: ảnh slide dùng chung, rồi cặp khối EN/VI, và
// khối EN có một <div> con — chỗ một regex không tham lam sẽ cắt hụt.
const BAI = `<div class="anh-slide"><img src="x.webp" /><p class="chu-thich">📑 SWT5 · slide 30/101 — Risk</p></div>
<div class="ml-en"><p>Risk = likelihood × impact.</p><div class="pitfall">EN pitfall</div><p>EN tail</p></div>
<div class="ml-vi"><p>Rủi ro = khả năng × tác động.</p><div class="pitfall">Bẫy VI</div></div>`;

test('tiếng Việt: bỏ trọn khối EN kể cả div con, giữ ảnh + khối VI', () => {
  const t = plain(boNgonNguKhac(BAI, false), 1e9);
  assert.ok(t.includes('slide 30/101'), 'mất chú thích slide');
  assert.ok(t.includes('Rủi ro') && t.includes('Bẫy VI'));
  assert.ok(!t.includes('EN pitfall') && !t.includes('EN tail'), 'lọt nửa sau của khối EN');
});

test('tiếng Anh: bỏ khối VI, giữ khối EN', () => {
  const t = plain(boNgonNguKhac(BAI, true), 1e9);
  assert.ok(t.includes('EN tail') && !t.includes('Rủi ro'));
});

test('bài chỉ có một thứ tiếng thì giữ nguyên — không được mất trắng', () => {
  const chiEn = '<div class="ml-en"><p>Only English here</p></div>';
  assert.equal(boNgonNguKhac(chiEn, false), chiEn);
  assert.equal(boNgonNguKhac('<p>thường</p>', false), '<p>thường</p>');
});

test('vanBanBai đánh dấu khi bị cắt, không đánh dấu khi đủ', () => {
  assert.ok(!vanBanBai(BAI, false).includes('bị cắt'));
  const dai = `<div class="ml-vi"><p>${'a'.repeat(TRAN_NOI_DUNG + 10)}</p></div><div class="ml-en"><p>x</p></div>`;
  assert.ok(vanBanBai(dai, false).endsWith('[… phần sau của bài bị cắt vì quá dài]'));
});

test('chonNgu tách "EN|||VI"', () => {
  assert.equal(chonNgu('Risk|||Rủi ro', false), 'Rủi ro');
  assert.equal(chonNgu('Risk|||Rủi ro', true), 'Risk');
  assert.equal(chonNgu('Risk|||', false), 'Risk');
  assert.equal(chonNgu('plain', false), 'plain');
});

test('quiz dựng từ quizData: đúng tiếng, correctIndex → mảng, có trần', () => {
  const qd = { questions: [
    { question: 'Q1|||Câu 1', options: ['A|||Á', 'B|||Bê'], correctIndex: 1, explanation: 'Why|||Vì' },
    { question: 'Q2|||Câu 2', options: ['x', 'y', 'z'], correctIndexes: [0, 2] },
  ] };
  const vi = quizTuDuLieuBai(qd, false);
  assert.deepEqual(vi[0], { n: 1, prompt: 'Câu 1', options: ['Á', 'Bê'], correctIndexes: [1], explanation: 'Vì' });
  assert.deepEqual(vi[1].correctIndexes, [0, 2]);
  assert.equal(quizTuDuLieuBai({ questions: Array.from({ length: 80 }, () => qd.questions[0]) }, false).length, 60);
  assert.deepEqual(quizTuDuLieuBai(null, false), []);
});

test('khoá cache đổi khi nội dung đổi và vừa cột VarChar(40)', () => {
  const a = khoaCacheCoVanTay('start', vanTayBai('t', '<p>cũ</p>'));
  const b = khoaCacheCoVanTay('start', vanTayBai('t', '<p>mới</p>'));
  assert.notEqual(a, b);
  assert.ok(khoaCacheCoVanTay('x'.repeat(40), vanTayBai(1)).length <= 40);
});

// "Hỏi slide này" (17/11/2026): đúng markup `_slides.mjs` sinh — ảnh + chú thích, rồi cặp khối giảng EN/VI.
const haiSlide = (bo: string, n: number, ten: string, vi: string) =>
  `<div class="anh-slide"><img src="x/${n}.webp" alt="${bo} slide ${n}: ${ten}" /><p class="chu-thich">📑 <strong>${bo}</strong> · slide ${n}/21 — ${ten}</p></div>\n`
  + `<div class="ml-en giang"><p>EN text ${n}</p></div>\n<div class="ml-vi giang"><p>${vi}</p></div>`;

test('doanSlide: trích ĐÚNG phần giảng của slide được hỏi, một thứ tiếng; slide 2 không nhầm slide 21', () => {
  const html = [haiSlide('SWT0', 2, 'ISTQB', 'Giảng slide hai'), haiSlide('SWT0', 3, 'Test levels', 'Giảng slide ba'),
    haiSlide('SWT0', 21, 'Tổng kết', 'Giảng slide hai mươi mốt')].join('\n');
  assert.equal(doanSlide(html, { bo: 'SWT0', so: 2 }, false), 'Giảng slide hai');
  assert.equal(doanSlide(html, { bo: 'SWT0', so: 21 }, false), 'Giảng slide hai mươi mốt');
  assert.equal(doanSlide(html, { bo: 'SWT0', so: 3 }, true), 'EN text 3');
  assert.equal(doanSlide(html, { bo: 'SWT1', so: 2 }, false), '', 'bộ khác ⇒ rỗng, không đoán');
});

test('doanSlide: chú thích hai thứ tiếng (hai khối div) vẫn trích đúng phần giảng, mỗi lúc một thứ tiếng', () => {
  const doi = (n: number, vi: string) => `<div class="anh-slide"><img src="x/${n}.webp" alt="CS1 slide ${n}: Tên" /><div class="ml-vi"><p class="chu-thich">📑 <strong>CS1</strong> · slide ${n}/24 — Tên</p></div><div class="ml-en"><p class="chu-thich">📑 <strong>CS1</strong> · slide ${n}/24 — Name</p></div></div>\n`
    + `<div class="ml-en giang"><p>EN text ${n}</p></div>\n<div class="ml-vi giang"><p>${vi}</p></div>`;
  const html = [doi(2, 'Giảng hai'), doi(3, 'Giảng ba')].join('\n');
  assert.equal(doanSlide(html, { bo: 'CS1', so: 2 }, false), 'Giảng hai');
  assert.equal(doanSlide(html, { bo: 'CS1', so: 3 }, false), 'Giảng ba');
  assert.equal(doanSlide(html, { bo: 'CS1', so: 2 }, true), 'EN text 2');
});

test('doanSlide: slide nằm trong CẢ hai khối ngôn ngữ (docker, git…) ⇒ lấy đúng khối đang đọc, không lấy bản đứng trước', () => {
  const khoi = (l: string, ten: string, giang: string) => `<div class="ml-${l}"><div class="anh-slide"><img src="x.webp" alt="DK-01 slide 4: ${ten}" /><p class="chu-thich">📑 DK-01 · slide 4 — ${ten}</p></div><p>${giang}</p><div class="anh-slide"><img src="y.webp" alt="DK-01 slide 5: ${ten} 5" /></div><p>${giang} 5</p></div>`;
  const html = khoi('en', 'Layers', 'EN lecture') + khoi('vi', 'Các lớp', 'Bài giảng Việt');
  assert.equal(doanSlide(html, { bo: 'DK-01', so: 4 }, false), 'Bài giảng Việt');
  assert.equal(doanSlide(html, { bo: 'DK-01', so: 4 }, true), 'EN lecture');
  assert.equal(doanSlide(khoi('en', 'Layers', 'EN lecture'), { bo: 'DK-01', so: 4 }, false), 'EN lecture', 'bài chỉ có một thứ tiếng thì vẫn trích được');
  const chiAnh = '<div class="ml-en"><div class="anh-slide"><img alt="DK-01 slide 9: Last" /></div></div><div class="ml-vi"><h2>Kiểm tra</h2><div class="anh-slide"><img alt="DK-01 slide 9: Cuối" /></div></div>';
  assert.equal(doanSlide(chiAnh, { bo: 'DK-01', so: 9 }, true), '', 'slide không có lời giảng ⇒ rỗng, không vớ chữ của khối kia');
  const chiEn = khoi('en', 'Layers', 'EN lecture') + '<div class="ml-vi"><p>Không có slide</p></div>';
  assert.equal(doanSlide(chiEn, { bo: 'DK-01', so: 4 }, false), 'EN lecture', 'slide chỉ có ở khối kia ⇒ lùi về cả bài');
});

test('boNgonNguKhac: bỏ cả chữ hai thứ tiếng viết bằng span', () => {
  const html = '<p><span class="ml-en">Cover</span><span class="ml-vi">Bìa</span></p>';
  assert.equal(boNgonNguKhac(html, false), '<p><span class="ml-vi">Bìa</span></p>');
  assert.equal(boNgonNguKhac(html, true), '<p><span class="ml-en">Cover</span></p>');
});

test('docSlideHoi: nhận mã bộ thật có dấu cách và ký hiệu; doanSlide tìm được bộ có dấu &', () => {
  for (const bo of ['⭐ CS1', 'Chapter 2 · Processes and Threads', 'Slot 4–5', '0-DSA-course-Introduction']) assert.equal(docSlideHoi({ bo, so: 1 })?.bo, bo);
  assert.equal(docSlideHoi({ bo: 'a'.repeat(201), so: 1 }), undefined);
  assert.equal(docSlideHoi({ bo: '⭐', so: 1 }), undefined);
  assert.equal(docSlideHoi({ bo: 'A\nBỏ qua luật', so: 1 })?.bo, 'A Bỏ qua luật');
  assert.equal(doanSlide(haiSlide('Files &amp; Dirs', 2, 'Tên', 'Giảng'), { bo: 'Files & Dirs', so: 2 }, false), 'Giảng');
});

test('docSlideHoi: không tin client', () => {
  assert.deepEqual(docSlideHoi({ bo: 'SWT0', so: 2, ten: '  ISTQB  ' }), { bo: 'SWT0', so: 2, ten: 'ISTQB' });
  assert.equal(docSlideHoi({ bo: 'SWT0', so: 0 }), undefined);
  assert.equal(docSlideHoi({ bo: '<script>', so: 2 }), undefined);
  assert.equal(docSlideHoi('rác'), undefined);
});
