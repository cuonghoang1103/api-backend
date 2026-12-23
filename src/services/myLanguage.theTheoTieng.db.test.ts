/**
 * Số thẻ cần ôn phải tách theo từng tiếng (THETHEOTIENG2412) — CSDL thật, chỉ chạy cục bộ:
 *   WORK_DB_TEST=1 npx tsx --test src/services/myLanguage.theTheoTieng.db.test.ts
 */
import '../routes/work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import { prisma } from '../config/database.js';
import { getLanguages, getReviewQueue } from './myLanguage.service.js';

const RUN = process.env.WORK_DB_TEST === '1';
const ma = randomBytes(3).toString('hex');
const GIO = 3_600_000;

describe('Thẻ cần ôn theo từng tiếng', { skip: !RUN }, () => {
  let userId = 0;
  const tieng: Record<'a' | 'b' | 'c', { id: number; code: string }> = { a: { id: 0, code: `a${ma}` }, b: { id: 0, code: `b${ma}` }, c: { id: 0, code: `c${ma}` } };

  const themTu = async (k: 'a' | 'b' | 'c', so: number, luiGio: number, status: 'LEARNING' | 'MASTERED' = 'LEARNING') => {
    const nhom = await prisma.langVocabCategory.create({ data: { languageId: tieng[k].id, name: `nhom-${ma}` } });
    for (let i = 0; i < so; i++) {
      const w = await prisma.langVocabWord.create({ data: { categoryId: nhom.id, word: `${k}${i}`, meaningVi: 'x' } });
      await prisma.langUserProgress.create({ data: { userId, itemType: 'VOCAB', itemId: w.id, status, nextReviewAt: new Date(Date.now() - luiGio * GIO) } });
    }
  };

  before(async () => {
    userId = (await prisma.user.create({ data: { username: `tt${ma}`, email: `tt${ma}@e2e.local`, password: 'x' } as never })).id;
    for (const k of ['a', 'b', 'c'] as const) tieng[k].id = (await prisma.language.create({ data: { code: tieng[k].code, name: `T-${k}`, nameEn: `T-${k}`, flagEmoji: '-' } })).id;
    await themTu('a', 105, 48);              // quá hạn lâu, đông: từng chiếm hết 100 chỗ của hàng ôn
    await themTu('b', 3, 1);                 // vừa quá hạn 1 giờ
    await themTu('b', 2, -1, 'MASTERED');    // một giờ nữa mới tới hạn: lệch múi giờ là đếm nhầm ngay
    const g = await prisma.langGrammarPoint.create({ data: { languageId: tieng.b.id, title: 'g', structure: 'x' } });
    await prisma.langUserProgress.create({ data: { userId, itemType: 'GRAMMAR', itemId: g.id, status: 'LEARNING', nextReviewAt: new Date(Date.now() - GIO) } });
    await prisma.langUserProgress.create({ data: { userId, itemType: 'VOCAB', itemId: 2_000_000_000, status: 'LEARNING', nextReviewAt: new Date(Date.now() - GIO) } }); // từ đã bị xoá
  });
  after(async () => {
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.language.deleteMany({ where: { id: { in: Object.values(tieng).map((t) => t.id) } } });
    await prisma.$disconnect();
  });

  it('mỗi tiếng một con số, tiếng chưa học là 0', async () => {
    const ds = await getLanguages(userId);
    const cua = (k: 'a' | 'b' | 'c') => ds.find((l) => l.id === tieng[k].id)?.progress;
    if (!cua('a')) return assert.fail('danh sách tiếng đang lấy từ bộ nhớ đệm cũ (Redis, 120 giây): chạy lại sau');
    assert.equal(cua('a')!.due, 105);
    assert.equal(cua('b')!.due, 3, 'chỉ từ vựng đã tới hạn, không tính ngữ pháp vì trang ôn không mở được');
    assert.equal(cua('b')!.mastered, 2);
    assert.equal(cua('b')!.learned, 6);
    assert.deepEqual([cua('c')!.due, cua('c')!.learned, cua('c')!.mastered], [0, 0, 0]);
  });

  it('hàng ôn của tiếng ít thẻ không bị tiếng nhiều thẻ chiếm chỗ, và khớp con số ở sảnh', async () => {
    const b = await getReviewQueue(userId, tieng.b.code);
    assert.equal(b.count, 3);
    assert.ok(b.items.every((x) => x.word?.word.startsWith('b')));
    const a = await getReviewQueue(userId, tieng.a.code);
    assert.equal(a.count, 105);
    assert.equal(a.items.length, 100);
    assert.equal((await getReviewQueue(userId, tieng.c.code)).count, 0);
  });
});
