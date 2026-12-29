// Chạy riêng: npx tsx --test scripts/ngu-phap-cu-sua.test.mts (không cần cơ sở dữ liệu)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { docTep, docTruong, lapKeHoach, soatTep, TIENG, type BanGhi, type KetQua, type MucSua } from './ngu-phap-cu-sua.mjs';

const ban = (o: Partial<BanGhi> = {}): BanGhi => ({
  id: 7, level: 'HSK1', title: 'A cũ', structure: 'S cũ', explanation: '<p>X</p>', commonMistakes: null, comparedWith: 'C',
  examples: [{ sentence: 's1', pronunciation: 'p1', meaningVi: 'v1', them: 1 }, { sentence: 's2', meaningVi: 'v2' }], ...o,
});
const sua = (truong: string, cu: string | null, moi: string | null, o: Partial<MucSua> = {}): MucSua => ({ nn: 'zh', level: 'HSK1', title: 'A cũ', truong, cu, moi, loai: 'nghia', lyDo: 'l', ...o });
/** Áp kế hoạch lên bản sao, như cơ sở dữ liệu sẽ làm. */
const ap = (ds: BanGhi[], kq: KetQua) => ds.map((b) => ({ ...b, ...kq.doi.find((d) => d.id === b.id)?.data }) as BanGhi);

const BO = [sua('title', 'A cũ', 'A mới'), sua('structure', 'S cũ', 'S mới'), sua('commonMistakes', null, 'M mới'), sua('examples[0].sentence', 's1', 's1 mới'), sua('examples[1].pronunciation', null, 'p2 mới')];

test('sửa đúng trường, giữ khoá lạ, không đụng bản ghi đầu vào', () => {
  const ds = [ban(), ban({ id: 8, title: 'B' })]; const goc = structuredClone(ds);
  const kq = lapKeHoach(ds, BO);
  assert.deepEqual(ds, goc);
  assert.equal(kq.doi.length, 1); assert.equal(kq.doi[0].id, 7); assert.equal(kq.doi[0].soTruong, 5);
  const [b, khac] = ap(ds, kq);
  assert.equal(b.title, 'A mới'); assert.equal(b.structure, 'S mới'); assert.equal(b.commonMistakes, 'M mới'); assert.equal(b.comparedWith, 'C');
  assert.deepEqual(b.examples, [{ sentence: 's1 mới', pronunciation: 'p1', meaningVi: 'v1', them: 1 }, { sentence: 's2', pronunciation: 'p2 mới', meaningVi: 'v2' }]);
  assert.deepEqual(khac, goc[1]);
  assert.ok(!('id' in kq.doi[0].data) && !('level' in kq.doi[0].data));
});

test('chạy lần hai không đổi gì, kể cả khi đã đổi tiêu đề', () => {
  const sau = ap([ban()], lapKeHoach([ban()], BO)); const kq = lapKeHoach(sau, BO);
  assert.deepEqual([kq.doi.length, kq.lech.length, kq.khongThay.length, kq.daXong], [0, 0, 0, BO.length]);
});

test('hoàn tác trả về giá trị cũ, hoàn tác lần hai không đổi gì', () => {
  const sau = ap([ban()], lapKeHoach([ban()], BO)); const ve = ap(sau, lapKeHoach(sau, BO, 'hoan-tac'));
  assert.equal(ve[0].title, 'A cũ'); assert.equal(ve[0].commonMistakes, null); assert.equal(docTruong(ve[0], 'examples[0].sentence'), 's1');
  assert.equal(docTruong(ve[0], 'examples[1].pronunciation'), null);
  assert.equal(lapKeHoach(ve, BO, 'hoan-tac').doi.length, 0);
});

test('giá trị đang có khác cả cũ lẫn mới thì bỏ qua và báo, trường khác vẫn sửa', () => {
  const kq = lapKeHoach([ban({ structure: 'người khác đã sửa' })], BO);
  assert.deepEqual(kq.lech.map((l) => l.truong), ['structure']);
  assert.ok(!('structure' in kq.doi[0].data)); assert.equal(kq.doi[0].data.title, 'A mới');
});

test('một trường của ví dụ bị lệch thì giữ nguyên cả ví dụ đó', () => {
  const bo = [sua('examples[0].sentence', 's1', 'câu mới'), sua('examples[0].meaningVi', 'v1', 'nghĩa mới'), sua('examples[1].sentence', 's2', 's2 mới')];
  const kq = lapKeHoach([ban({ examples: [{ sentence: 'khác', pronunciation: 'p1', meaningVi: 'v1' }, { sentence: 's2', meaningVi: 'v2' }] })], bo);
  assert.equal(kq.lech.length, 2); assert.equal(kq.doi[0].soTruong, 1);
  assert.deepEqual(kq.doi[0].data.examples, [{ sentence: 'khác', pronunciation: 'p1', meaningVi: 'v1' }, { sentence: 's2 mới', meaningVi: 'v2' }]);
});

test('không thấy, trùng tên, sai cấp, thiếu ví dụ thì không đổi', () => {
  assert.equal(lapKeHoach([], BO).khongThay.length, 1);
  assert.equal(lapKeHoach([ban({ level: 'HSK2' })], BO).khongThay.length, 1);
  assert.equal(lapKeHoach([ban(), ban({ id: 9, title: 'A mới' })], BO).trung.length, 1);
  const kq = lapKeHoach([ban({ examples: null })], [sua('examples[0].pronunciation', null, 'x')]);
  assert.deepEqual([kq.doi.length, kq.lech.length], [0, 1]);
});

test('soatTep bắt trường lạ, trùng, rỗng', () => {
  assert.deepEqual(soatTep(BO, 'zh'), []);
  assert.equal(soatTep([sua('id', '1', '2')], 'zh').length, 1);
  assert.equal(soatTep([sua('structure', 'a', 'a')], 'zh').length, 1);
  assert.equal(soatTep([sua('structure', 'a', ' ')], 'zh').length, 1);
  assert.equal(soatTep([sua('structure', 'a', 'b'), sua('structure', 'a', 'c')], 'zh').length, 1);
});

for (const nn of TIENG) test(`tệp ${nn}.json: hợp lệ, áp rồi hoàn tác về đúng như cũ`, (t) => {
  const bo = docTep(nn); if (!bo) return t.skip('chưa có tệp');
  assert.deepEqual(soatTep(bo, nn), []);
  // Dựng bản ghi tối thiểu từ chính giá trị cũ.
  const nhom = new Map<string, BanGhi>();
  for (const s of bo) {
    const k = `${s.level}|${s.title}`; const b = nhom.get(k) ?? ban({ id: nhom.size + 1, level: s.level, title: s.title, examples: [{}, {}, {}, {}, {}, {}] }); nhom.set(k, b);
    const m = /^examples\[(\d)\]\.(\w+)$/.exec(s.truong);
    if (m) (b.examples as Record<string, unknown>[])[Number(m[1])][m[2]] = s.cu; else (b as Record<string, unknown>)[s.truong] = s.cu;
  }
  const ds = [...nhom.values()]; const kq = lapKeHoach(ds, bo);
  assert.deepEqual([kq.lech, kq.khongThay, kq.trung], [[], [], []]);
  assert.equal(kq.doi.reduce((n, d) => n + d.soTruong, 0), bo.length);
  const sau = ap(ds, kq); assert.equal(lapKeHoach(sau, bo).doi.length, 0);
  assert.deepEqual(ap(sau, lapKeHoach(sau, bo, 'hoan-tac')), ds);
});
