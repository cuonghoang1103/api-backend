/**
 * Gia sư hỏi đáp trong khoá (mục 91/94, 21/12/2026) — chỉ kiểm phần thuần, KHÔNG gọi AI.
 *   npx tsx --test src/services/ielts/hoiAI.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gotLichSu, demTu, DAN_CAU_DANG_CHO, IELTS_WRITING_RUBRIC } from './hoiAI.service.js';

test('lịch sử giữ ĐUÔI câu trả lời: câu hỏi kiểm tra ở cuối không bị cắt mất', () => {
  const dai = `${'Giải thích skimming. '.repeat(120)}\n**Câu kiểm tra:** Tìm giá vé trong tờ quảng cáo thì dùng skimming hay scanning?`;
  const ls = gotLichSu([{ q: 'Giảng lại', a: dai }]);
  assert.equal(ls.length, 1);
  assert.ok(ls[0].a.includes('skimming hay scanning?'), 'mất câu hỏi đang chờ');
  assert.ok(ls[0].a.length < dai.length);
});

test('lịch sử: tối đa 3 lượt, bỏ lượt thiếu q/a, câu ngắn giữ nguyên', () => {
  const ls = gotLichSu([{ q: 'a', a: '1' }, { q: 'b', a: '2' }, { q: '', a: '3' }, { q: 'd', a: '4' }]);
  assert.deepEqual(ls.map((x) => x.q), ['b', 'd']);
  assert.equal(gotLichSu('rác').length, 0);
});

test('lời dặn: câu trả lời ngắn = đáp án cho câu đang chờ, nhận xét đúng/sai trước', () => {
  assert.match(DAN_CAU_DANG_CHO, /Đúng\*\* hoặc \*\*Chưa đúng/);
  assert.match(DAN_CAU_DANG_CHO, /KHÔNG giảng lại/);
});

test('rubric Writing: không áp luật làm tròn Overall cho điểm một bài; nhắc số từ', () => {
  assert.match(IELTS_WRITING_RUBRIC, /KHÔNG áp quy tắc làm tròn Overall/);
  assert.match(IELTS_WRITING_RUBRIC, /150 từ.*250 từ/);
  assert.doesNotMatch(IELTS_WRITING_RUBRIC, /trung bình cộng bốn tiêu chí, làm tròn 0\.5\)/);
  assert.equal(demTu('  Uniforms make   students equal. '), 4);
  assert.equal(demTu(''), 0);
});
