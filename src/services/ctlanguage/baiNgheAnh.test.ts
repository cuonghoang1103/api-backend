/** Bài nghe tiếng Anh soạn tay (DOCNGHE2912): câu hỏi trắc nghiệm đúng khuôn, có lời giải. Chạy: npx tsx --test src/services/ctlanguage/baiNgheAnh.test.ts */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

type Cau = { question: string; answer: string; options?: string[]; correctIndex?: number; explanation?: string };
type Bai = { slug?: string; youtubeUrl?: string; title: string; transcript: string | null; translation: string | null; questions: Cau[] };
const TEP = path.join(process.cwd(), 'content/my-language/en-listening.mjs');

// Cây làm việc rút gọn có thể không có thư mục này; CI và máy chủ luôn có.
test('bài nghe Anh: 7 bài có tiếng đều đủ câu trắc nghiệm và lời giải tiếng Việt', { skip: !existsSync(TEP) }, async () => {
  const ds = (await import(pathToFileURL(TEP).href)).default as Bai[];
  const coTieng = ds.filter((b) => b.slug);
  assert.equal(coTieng.length, 7);
  const viTri = [0, 0, 0, 0];
  let daiNhat = 0;
  let tong = 0;
  for (const b of coTieng) {
    assert.ok(b.transcript && b.translation, b.title);
    assert.equal(b.questions.length, 4, b.title);
    for (const q of b.questions) {
      const o = q.options ?? [];
      assert.equal(new Set(o).size, 4, `${b.title}: ${q.question}`);
      assert.ok(q.correctIndex! >= 0 && q.correctIndex! < 4, q.question);
      assert.match(q.explanation ?? '', /[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/, q.question);
      viTri[q.correctIndex!]!++; tong++;
      if (o.every((x, i) => i === q.correctIndex || x.length < o[q.correctIndex!]!.length)) daiNhat++;
    }
  }
  assert.ok(Math.max(...viTri) - Math.min(...viTri) <= 2, `vị trí đáp án lệch: ${viTri}`);
  assert.ok(daiNhat <= tong * 0.35, `đáp án đúng dài nhất ${daiNhat}/${tong}`);
});
