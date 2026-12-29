import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { moBaiNghe } from '../../frontend/src/lib/baiNghe';
import { boDoc } from '../../frontend/src/lib/baiDoc';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { THU_MUC_NGHE, bamNghe, dauNghe, docBanGocNghe, docKhoNghe, goiNghe, quyetDinhNghe } from './baiNgheGoi.mjs';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { khacNhau } from './napChung.mjs';

type Nn = 'en' | 'ja' | 'zh';
interface Hoi { question: string; answer: string; options: string[]; correctIndex: number; explanation: string }
interface Bai { id: string; nn: Nn; cap: string; tua: string; tuaViet: string; audio?: string; transcript?: string; translation?: string; cauHoi: Hoi[]; dong?: { ai: string; t: string; v: string }[] }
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
