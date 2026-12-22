/** npx tsx --test frontend/src/lib/songNguKhoa.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { ghepSongNguKhoa, gopMoTaBai } from './songNguKhoa';

it('ghép EN|||VI ở khoá, chương, bài; thiếu EN hoặc đã song ngữ thì giữ nguyên', () => {
  const r = ghepSongNguKhoa({
    description: 'Mô tả', descriptionEn: 'About', requirements: 'Biết Git', whatYouLearn: 'A|||B', whatYouLearnEn: 'X',
    sections: [{ description: 'Chương', descriptionEn: 'Chapter', lessons: [{ description: 'Bài', descriptionEn: 'Lesson' }, { description: 'Chưa dịch' }, { description: null }] }],
  });
  assert.equal(r.description, 'About|||Mô tả');
  assert.equal(r.requirements, 'Biết Git');
  assert.equal(r.whatYouLearn, 'A|||B');
  assert.equal(r.sections[0].description, 'Chapter|||Chương');
  assert.deepEqual(r.sections[0].lessons.map((l) => l.description), ['Lesson|||Bài', 'Chưa dịch', null]);
});
it('ghép hai lần không nhân đôi; dữ liệu rỗng không vỡ', () => {
  const k = { description: 'Mô tả', descriptionEn: 'About', sections: [] };
  assert.deepEqual(ghepSongNguKhoa(ghepSongNguKhoa(k)), ghepSongNguKhoa(k));
  for (const x of [null, undefined, {}, { sections: null }]) assert.deepEqual(ghepSongNguKhoa(x), x);
});

it('đổi sang EN giữa chừng: chỉ thay mô tả bài, giữ nguyên tiến độ và quyền của gói đang hiện', () => {
  const r = gopMoTaBai({ hasPaidAccess: true, sections: [{ lessons: [{ id: 1, description: 'Bài', content: 'x' }, { id: 2, description: 'Khác' }] }] }, { sections: [{ lessons: [{ id: 1, description: 'Lesson|||Bài' }, { id: 2, description: 'Khác' }] }] });
  assert.equal(r.hasPaidAccess, true);
  assert.deepEqual(r.sections[0].lessons, [{ id: 1, description: 'Lesson|||Bài', content: 'x' }, { id: 2, description: 'Khác' }]);
});
