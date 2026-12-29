import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { cauCoCachDoc, clipLoi, moBaiNghe } from '../../frontend/src/lib/baiNghe';
import { boDoc } from '../../frontend/src/lib/baiDoc';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { THU_MUC_NGHE, bamNghe, dauNghe, docBanGocNghe, docKhoNghe, goiNghe, quyetDinhNghe } from './baiNgheGoi.mjs';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { khacNhau } from './napChung.mjs';

type Nn = 'en' | 'ja' | 'zh';
interface Hoi { question: string; answer: string; options: string[]; correctIndex: number; explanation: string }
interface Bai { nguoi?: { ma: string; ten: string; giong: string }[]; gioiThieu?: string; tuVung?: { chu: string; doc?: string; nghia: string }[]; id: string; nn: Nn; cap: string; tua: string; tuaViet: string; audio?: string; transcript?: string; translation?: string; cauHoi: Hoi[]; dong?: { ai: string; t: string; v: string }[] }
const TIENG: Nn[] = ['en', 'zh', 'ja'];
const KHO = Object.fromEntries(TIENG.map((nn) => [nn, docKhoNghe(nn)])) as Record<Nn, Bai[]>;
const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

test('bài nghe: đủ phần, câu hỏi một đáp án, lời giải tiếng Việt, đáp án không lộ', () => {
  assert.equal(KHO.en.length, 7);
  assert.deepEqual(KHO.en.map((b) => b.tua).sort(), Object.keys(docBanGocNghe().en).sort());
  for (const nn of TIENG) {
    const cho = [0, 0, 0, 0];
    let lo = 0, tong = 0;
    for (const b of KHO[nn]) {
      assert.match(b.tuaViet, VIET, b.id);
      assert.ok(b.audio?.startsWith('https://media.cuongthai.com/audio/') ? b.transcript && b.translation : b.dong?.length, b.id);
      assert.equal(b.cauHoi.length, 4, b.id);
      for (const q of b.cauHoi) {
        assert.ok(q.answer, b.id);
        assert.equal(new Set(q.options).size, 4, `${b.id}: ${q.question}`);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, b.id);
        assert.match(q.explanation, VIET, `${b.id}: ${q.question}`);
        const dai = q.options.map((x) => boDoc(x).length);
        cho[q.correctIndex]!++; tong++;
        if (dai.every((d, i) => i === q.correctIndex || d < dai[q.correctIndex]!)) lo++;
      }
    }
    if (!tong) continue;
    assert.ok(Math.max(...cho) - Math.min(...cho) <= 3, `${nn}: vị trí đáp án lệch ${cho}`);
    assert.ok(lo <= tong * 0.35, `${nn}: đáp án đúng dài nhất ${lo}/${tong}`);
  }
});

test('hội thoại Trung, Nhật: hai bài mỗi cấp, đúng giọng của tiếng đó, đủ dịch và cách đọc', () => {
  const dem = (nn: Nn) => KHO[nn].reduce<Record<string, number>>((o, b) => ({ ...o, [b.cap]: (o[b.cap] ?? 0) + 1 }), {});
  assert.deepEqual(dem('zh'), { HSK1: 2, HSK2: 2, HSK3: 2, HSK4: 2 });
  assert.deepEqual(dem('ja'), { N5: 2, N4: 2, N3: 2 });
  for (const b of [...KHO.zh, ...KHO.ja]) {
    assert.equal(b.nguoi!.length, 2, b.id);
    assert.equal(new Set(b.nguoi!.map((n) => n.giong)).size, 2, `${b.id}: hai người phải khác giọng`);
    assert.ok(b.gioiThieu && b.tuVung!.length >= 8, b.id);
    for (const n of b.nguoi!) { assert.ok(n.giong.startsWith(b.nn), b.id); assert.ok(b.dong!.some((x) => x.ai === n.ma), b.id); }
    const mo = moBaiNghe(goiNghe(b));
    for (const x of b.dong!) {
      assert.match(x.v, VIET, `${b.id}: ${x.t}`);
      const clip = clipLoi(mo.hoiThoai!, x, b.nn);
      assert.equal(clip.voice, b.nguoi!.find((n) => n.ma === x.ai)!.giong);
      assert.ok(clip.text.length < 200, `${b.id}: câu quá dài để đọc`);
    }
    const chu = [...b.nguoi!.map((n) => n.ten), ...b.dong!.map((x) => x.t), ...b.cauHoi.filter((q) => !VIET.test(q.question)).flatMap((q) => [q.question, ...q.options])];
    for (const s of chu) {
      assert.doesNotMatch(s.replace(/\{[^|{}]+\|[^|{}]+\}/g, ''), /[\p{Script=Han}[\]|{}]/u, `${b.id}: chữ thiếu cách đọc: ${s}`);
      for (const m of s.matchAll(/\{([^|{}]+)\|([^|{}]+)\}/g)) assert.match(m[2]!, b.nn === 'ja' ? /^[ぁ-んー]+$/ : /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü' ]+$/i, `${b.id}: ${m[0]}`);
    }
    assert.ok(!goiNghe(b).transcript.includes('|') && !goiNghe(b).questions.some((q: Hoi) => q.answer.includes('|')), b.id);
  }
});

/** App iOS đang phát hành in nguyên chữ `question`, `answer`, `transcript`, `translation` (NgheView.swift), không hiểu ngoặc cách đọc. */
test('cột lưu trong CSDL là chữ trơn, trang web vẫn có cách đọc ở câu hỏi', () => {
  let coDoc = 0;
  for (const b of Object.values(KHO).flat()) {
    const d = goiNghe(b);
    for (const s of [d.title, d.transcript, d.translation]) assert.doesNotMatch(s, /[{}|]/, b.id);
    d.questions.forEach((q: Hoi, i: number) => {
      const g = b.cauHoi[i]!;
      for (const s of [q.question, q.answer, q.explanation, ...q.options]) assert.doesNotMatch(s, /[{}|]/, `${b.id} câu ${i + 1}: ${s}`);
      assert.deepEqual([q.question, q.options, q.correctIndex], [boDoc(g.question), g.options.map(boDoc), g.correctIndex], b.id);
      // Bài Anh cũ: `answer` là câu trả lời gốc kèm dịch. Hội thoại: chính là lựa chọn đúng.
      assert.equal(q.answer, b.dong ? q.options[q.correctIndex] : g.answer, b.id);
      assert.deepEqual(cauCoCachDoc(q), { question: g.question, options: g.options }, `${b.id} câu ${i + 1}`);
      if (g.question.includes('|')) coDoc++;
    });
  }
  assert.equal(coDoc, 16, 'HSK4 và N3, mỗi cấp 2 bài, mỗi bài 4 câu');
  // Người quản trị sửa chữ của câu hỏi: dùng chữ mới, không hiện bản cách đọc cũ; phần không sửa vẫn có cách đọc.
  const b = KHO.ja.find((x) => x.cap === 'N3')!, q = goiNghe(b).questions[0];
  assert.deepEqual(cauCoCachDoc({ ...q, question: '新しい' }), { question: '新しい', options: b.cauHoi[0]!.options });
  assert.deepEqual(cauCoCachDoc({ question: 'Q', answer: 'A' }), { question: 'Q', options: undefined });
});

test('đóng gói rồi trang mở ra đúng như bản soạn', () => {
  for (const b of Object.values(KHO).flat()) {
    const d = goiNghe(b), mo = moBaiNghe(d);
    assert.equal(mo.tuaViet, b.tuaViet, b.id);
    assert.deepEqual(mo.hoiThoai?.dong, b.dong, b.id);
    assert.deepEqual(dauNghe(d.questions), bamNghe(d), b.id);
    if (b.dong) assert.equal(moBaiNghe({ ...d, transcript: `${d.transcript}x` }).hoiThoai, undefined, 'lời đã sửa tay thì không đọc lời cũ');
  }
});

test('nạp lại không ghi gì; bài sửa tay không bị đè; không đụng địa chỉ tệp tiếng', () => {
  const b = KHO.en[0]!, moi = goiNghe(b);
  const cu = { level: b.cap, transcript: b.transcript, translation: b.translation, audioUrl: b.audio, questions: [{ question: 'Q', answer: 'A' }] };
  const goc = bamNghe(cu);
  assert.equal(quyetDinhNghe(undefined, moi, undefined).viec, 'them');
  const l1 = quyetDinhNghe(cu, moi, goc);
  assert.deepEqual([l1.viec, Object.keys(l1.data)], ['sua', ['questions']]);
  const sau = { ...cu, ...l1.data };
  assert.equal(quyetDinhNghe(sau, moi, goc).viec, 'giong');
  const moi2 = goiNghe({ ...b, translation: `${b.translation} Hết.` });
  const l2 = quyetDinhNghe(sau, moi2, goc);
  assert.deepEqual(Object.keys(l2.data).sort(), ['level', 'questions', 'transcript', 'translation']);
  assert.equal(quyetDinhNghe({ ...sau, ...l2.data }, moi2, goc).viec, 'giong');
  // người sửa lời: giữ lời, và lượt sau vẫn nhận ra
  const tay = { ...sau, transcript: 'x' };
  assert.deepEqual([quyetDinhNghe(tay, moi2, goc).viec, quyetDinhNghe(tay, moi2, goc, true).viec], ['boQua', 'sua']);
  // người sửa câu hỏi
  const hoi = { ...sau, questions: [...sau.questions, { question: 'thêm', answer: '' }] };
  assert.equal(quyetDinhNghe(hoi, moi, goc).viec, 'boQua');
  assert.deepEqual(khacNhau(cu, l1.data), ['câu hỏi: 1 câu → 4 câu, có lựa chọn 0 → 4, có lời giải 0 → 4']);
});

test('seed lúc deploy không đè bài nghe đã soạn lại', () => {
  const src = readFileSync(path.join(THU_MUC_NGHE, '../../../scripts/my-language-en-seed.mjs'), 'utf8');
  assert.ok(src.includes('seedDuocGhi(it.title') && src.indexOf('seedDuocGhi(it.title') < src.indexOf('langListeningItem.update('));
});
