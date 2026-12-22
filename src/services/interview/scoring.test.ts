/** Máy chấm khái niệm (WEB-24): npx tsx --test src/services/interview/scoring.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { deterministicScore, KEYWORD_LIST_CAP, NGUOC_DAP_AN_CAP, selfAssessmentScore, withLanguagePairs } from './scoring.js';
import { neuY, nguocThuTu, tachTu } from './khopY.js';
import { boSoCuaMay, daTuCham, diemTuCham, kieuDiem, loiKhuyenDoTu } from './kieuDiem.js';
import { DO_MOI, DO_SAU, TAI_LAP, type CauDo } from './__data__/bo-thu-cham-luot4.js';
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

describe('lượt bốn: ba câu của phiên 52 và bộ đo mới', () => {
  const diem = (q: CauDo, a: string) => deterministicScore(a, { ...q, synonyms: q.synonyms ?? {}, reference: q.dapAn });
  it('câu đúng của phiên 52 đủ điểm, câu cố ý sai thấp hơn hẳn', () => {
    for (const q of TAI_LAP) {
      for (const a of q.dung) assert.ok(diem(q, a).score >= 60, `${q.ten}: ${diem(q, a).score} thiếu ${diem(q, a).mustMiss}`);
      for (const a of q.sai) assert.ok(diem(q, a).score <= NGUOC_DAP_AN_CAP, `${q.ten}: ${diem(q, a).score}`);
    }
  });
  it('không tính ý microtask cho câu chỉ nhắc Promise, dù câu hỏi khai đồng nghĩa lỏng', () => {
    assert.deepEqual(diem(TAI_LAP[2], 'Promise phải chờ mạng trả về.').mustHit, []);
  });
  it('mọi câu sai của hai bộ đo không quá 30 điểm; bộ DO_MOI giữ ít nhất 22/24 câu đúng từ 60', () => {
    for (const q of [...DO_MOI, ...DO_SAU]) for (const a of q.sai) assert.ok(diem(q, a).score <= 30, `${q.ten}: ${diem(q, a).score}`);
    const dung = DO_MOI.flatMap((q) => q.dung.map((a) => diem(q, a).score));
    assert.ok(dung.filter((d) => d >= 60).length >= 22, String(dung));
  });
  it('nói ngược thứ tự: chỉ bắt khi chắc', () => {
    const da = 'Callback của Promise chạy trước setTimeout.';
    assert.equal(nguocThuTu('setTimeout chạy trước Promise', da).length, 1);
    assert.equal(nguocThuTu('Promise runs after setTimeout', da).length, 1);
    for (const a of ['Promise chạy trước setTimeout', 'setTimeout chạy sau Promise', 'setTimeout không chạy trước Promise', 'Nhiều người nghĩ sai là setTimeout chạy trước Promise', 'Trước hết gọi setTimeout, sau đó tới Promise', 'setTimeout hẹn giờ. Trước Promise thì có nextTick'])
      assert.deepEqual(nguocThuTu(a, da), [], a);
    assert.deepEqual(nguocThuTu('setTimeout chạy trước Promise', null), []);
  });
});

it('"đống nhỏ nhất" là min-heap, không phải max-heap', () => {
  assert.ok(co('Node giữ timer trong một đống nhỏ nhất theo thời điểm hết hạn', 'min-heap'));
  assert.ok(!co('Node giữ timer trong một đống lớn nhất', 'min-heap'));
});

describe('báo cáo nói đúng những gì máy biết', () => {
  it('chưa tự chấm thì không có điểm, chấm một phần thì tính phần đã chấm', () => {
    const r = [{ id: 'a', criterion: 'A', weight: 50 }, { id: 'b', criterion: 'B', weight: 50 }];
    assert.equal(selfAssessmentScore({}, r), null);
    assert.equal(selfAssessmentScore({ a: 4 }, r)?.score, 100);
    assert.equal(selfAssessmentScore({ a: 0, b: 0 }, r)?.score, 0);
    assert.equal(daTuCham({ ratings: {}, score: 0 }, false), false);
    assert.equal(daTuCham({ ratings: { a: 0 }, score: 0 }, false), true);
    assert.equal(daTuCham({ score: 100 }, true), false);
  });
  it('có câu tự luận không qua AI ⇒ chỉ là mức phủ ý', () => {
    const t = (type: string, final: number | null, userAnswer: string | null = 'x') => ({ userAnswer, turnScore: final == null ? null : { final }, question: { type } });
    assert.equal(kieuDiem([t('CONCEPTUAL', null)]), 'PHU_Y');
    assert.equal(kieuDiem([t('CONCEPTUAL', 80), t('MCQ', null)]), 'CHAM');
    assert.equal(kieuDiem([t('CONCEPTUAL', 80), t('CONCEPTUAL', null)]), 'PHU_Y');
    assert.equal(kieuDiem([t('CONCEPTUAL', 80), t('CONCEPTUAL', null, null)]), 'CHAM');
  });
  it('câu chỉ dò từ mất số của máy, giữ danh sách ý; câu AI chấm và trắc nghiệm giữ nguyên', () => {
    const det = { score: 85, grade: 'B', mustHit: ['microtask'] };
    const t = (type: string, final?: number) => ({ userAnswer: 'x', turnScore: final == null ? null : { final }, question: { type } });
    assert.deepEqual(boSoCuaMay(t('CONCEPTUAL'), det, { deterministic: 85, self: 50, divergence: -35 }), { det: { ...det, score: null, grade: null }, ts: { deterministic: null, self: 50, divergence: null } });
    assert.deepEqual(boSoCuaMay(t('CONCEPTUAL', 70), det, null), { det, ts: null });
    assert.deepEqual(boSoCuaMay(t('MCQ'), det, null), { det, ts: null });
    assert.equal(diemTuCham([{ ...t('CONCEPTUAL'), selfScore: { ratings: { a: 2 }, score: 50 } }, { ...t('CONCEPTUAL'), selfScore: { ratings: {}, score: 0 } }, { ...t('MCQ'), selfScore: { score: 100 } }]), 50);
    for (const en of [true, false]) assert.doesNotMatch(loiKhuyenDoTu(en, 2, 3), /%|\/100/);
  });
});
