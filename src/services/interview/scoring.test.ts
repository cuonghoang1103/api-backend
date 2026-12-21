/** Máy chấm khái niệm (WEB-24): npx tsx --test src/services/interview/scoring.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { deterministicScore, KEYWORD_LIST_CAP, withLanguagePairs } from './scoring.js';
import { neuY, tachTu } from './khopY.js';
import { BO_KIEM_CHEO, BO_THU, TU_DUNG, type CauThu } from './__data__/bo-thu-cham.js';

type Khoa = { body?: string; mustMention: string[]; shouldMention?: string[]; redFlags?: string[]; synonyms?: Record<string, string[]> };

/** Khoá chấm THẬT trong seed. File seed tự chạy khi import nên chỉ đọc khối dữ liệu TRACKS. */
function cauHoiSeed(): Khoa[] {
  const s = fs.readFileSync(new URL('../../../prisma/seed.interview.ts', import.meta.url), 'utf8');
  const a = s.indexOf('const TRACKS: TrackSeed[] =');
  const khoi = s.slice(s.indexOf('[', a + 27), s.indexOf('\n];', a) + 2);
  // eslint-disable-next-line no-eval
  const tracks = (0, eval)(`(${khoi})`) as Array<{ topics: Array<{ concepts: Array<{ questions: Khoa[] }> }> }>;
  return tracks.flatMap((t) => t.topics.flatMap((x) => x.concepts.flatMap((c) => c.questions)));
}
const seed = cauHoiSeed();
// Không dùng `synonyms` riêng của câu: phần lớn ngân hàng (câu AI sinh) không có, đây là trường hợp khó.
const cham = (t: CauThu) => {
  const q = t.cau === TU_DUNG.cau ? TU_DUNG : seed.find((x) => x.body!.startsWith(t.cau))!;
  assert.ok(q, t.cau);
  return deterministicScore(t.a, { mustMention: q.mustMention, shouldMention: q.shouldMention ?? [], redFlags: q.redFlags ?? [], synonyms: {} });
};
const co = (a: string, k: string) => neuY(tachTu(a), k) !== null;

describe('bộ thử 66 câu trả lời', () => {
  for (const t of [...BO_THU, ...BO_KIEM_CHEO]) {
    it(`[${t.loai}/${t.ngu}] ${t.a.slice(0, 60)}`, () => {
      const r = cham(t);
      if (t.loai === 'dung') assert.ok(r.score >= 45, `${r.score} · thiếu ${r.mustMiss}`);
      if (t.loai === 'mot-phan') assert.ok(r.score < 60, String(r.score));
      if (t.loai === 'sai') assert.ok(r.score <= 32, String(r.score));
      if (t.loai === 'nhoi') assert.ok(r.keywordList && r.score <= KEYWORD_LIST_CAP, String(r.score));
    });
  }
});

it('ít nhất 34/36 câu đúng được từ 60 điểm', () => {
  const dung = [...BO_THU, ...BO_KIEM_CHEO].filter((t) => t.loai === 'dung').map((t) => cham(t).score);
  assert.equal(dung.length, 36);
  assert.ok(dung.filter((d) => d >= 60).length >= 34, String(dung));
});

describe('so khớp', () => {
  it('hoa thường, gạch nối, dính/rời, số nhiều, -ing, kiểu đặt dấu, gõ không dấu', () => {
    assert.ok(co('Micro-Tasks chạy trước', 'microtask'));
    assert.ok(co('dùng PromiseAll', 'promise.all'));
    assert.ok(co('batching the ids', 'batch'));
    assert.ok(co('có khóa ngoại', 'khoá ngoại'));
    assert.ok(co('vong lap su kien chay lien tuc', 'event loop'));
    assert.ok(co('O(log n)', 'o(log n)'));
    assert.ok(co('truy vấn với IN (1,2)', 'in ('));
    assert.ok(!co('it runs in order', 'in ('));
  });
  it('không trúng chữ nằm trong chữ khác, không lẫn chữ khác dấu', () => {
    assert.ok(!co('thời gian phản hồi thay đổi liên tục', 'đói'));
    assert.ok(!co('pipeline chạy xong', 'pipe'));
  });
  it('phủ nhận thì không tính; phủ định đúng nghĩa thì vẫn tính', () => {
    assert.ok(!co('Promise không phải là microtask', 'microtask'));
    assert.ok(!co('setTimeout is not a microtask', 'microtask'));
    assert.ok(!co('Node.js không có event loop', 'event loop'));
    assert.ok(co('Promise không phải macrotask mà là microtask', 'microtask'));
    assert.ok(co('mức này không có dirty read', 'dirty read'));
    assert.ok(co('không có backpressure thì bộ nhớ tràn', 'backpressure'));
    assert.ok(co('await không hề làm chặn luồng', 'non-blocking'));
    assert.ok(!co('await chặn luồng', 'non-blocking'));
  });
  it('cờ đỏ: nói NGƯỢC lại điều sai thì không bị trừ', () => {
    const q = { mustMention: ['await'], shouldMention: [], redFlags: ['await chặn cả event loop', 'setTimeout(0) luôn chạy trước Promise'], synonyms: {} };
    assert.deepEqual(deterministicScore('await không chặn cả event loop', q).redFlagsHit, []);
    assert.deepEqual(deterministicScore('Promise luôn chạy trước setTimeout(0)', q).redFlagsHit, []);
    assert.deepEqual(deterministicScore('Nhiều người nghĩ await chặn cả event loop nhưng nghĩ vậy là sai', q).redFlagsHit, []);
    assert.equal(deterministicScore('await blocks the event loop', q).redFlagsHit.length, 1);
  });
});

it('khoá Việt/Anh theo cặp là cách gọi của nhau; lệch số lượng thì không ghép', () => {
  const s = withLanguagePairs({}, [['tự khôi phục'], ['self-healing']], [['a', 'b'], ['x']]);
  assert.ok(neuY(tachTu('the pod is self healing'), 'tự khôi phục', s));
  assert.equal(s.a, undefined);
});
