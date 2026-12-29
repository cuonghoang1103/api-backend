// Chạy riêng: npx tsx --test scripts/ngu-phap-cu-sua.test.mts (không cần cơ sở dữ liệu)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { BANG } from '../frontend/src/app/language/chu/noiDung/nguPhap.js';
import { apDung, banNguonJpd113, docDoiTen, docTep, docTruong, lapKeHoach, soatTep, tepChuaChac, TEP_JPD113, TIENG, type Bo, type BanGhi, type KetQua, type Kho, type MucSua } from './ngu-phap-cu-sua.mjs';

const ban = (o: Partial<BanGhi> = {}): BanGhi => ({
  id: 7, level: 'HSK1', title: 'A cũ', structure: 'S cũ', explanation: '<p>X</p>', commonMistakes: null, comparedWith: 'C',
  examples: [{ sentence: 's1', pronunciation: 'p1', meaningVi: 'v1', them: 1 }, { sentence: 's2', meaningVi: 'v2' }], ...o,
});
const sua = (truong: string, cu: string | null, moi: string | null, o: Partial<MucSua> = {}): MucSua => ({ nn: 'zh', level: 'HSK1', title: 'A cũ', truong, cu, moi, loai: 'nghia', lyDo: 'l', muc: truong === 'title' ? 'C' : 'A', ...o });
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
  assert.deepEqual(soatTep(BO.slice(1), 'zh'), []);
  assert.deepEqual(soatTep(BO.slice(0, 1), 'zh', 'chua-chac'), []);
  assert.equal(soatTep([sua('id', '1', '2')], 'zh').length, 1);
  assert.equal(soatTep([sua('structure', 'a', 'a')], 'zh').length, 1);
  assert.equal(soatTep([sua('structure', 'a', ' ')], 'zh').length, 1);
  assert.equal(soatTep([sua('structure', 'a', 'b'), sua('structure', 'a', 'c')], 'zh').length, 1);
});

/** Bản ghi tối thiểu dựng từ chính giá trị cũ trong tệp sửa. */
function dungTuTep(bo: MucSua[]): BanGhi[] {
  const nhom = new Map<string, BanGhi>();
  for (const s of bo) {
    const k = `${s.level}|${s.title}`; const b = nhom.get(k) ?? ban({ id: nhom.size + 1, level: s.level, title: s.title, examples: [{}, {}, {}, {}, {}, {}] }); nhom.set(k, b);
    const m = /^examples\[(\d)\]\.(\w+)$/.exec(s.truong);
    if (m) (b.examples as Record<string, unknown>[])[Number(m[1])][m[2]] = s.cu; else (b as Record<string, unknown>)[s.truong] = s.cu;
  }
  return [...nhom.values()];
}

/** Kho giả: trả bản sao như Prisma, đổi updatedAt mỗi lần ghi, giao dịch hỏng thì trả lại như trước. */
function khoGia(theoTieng: Record<string, BanGhi[]>) {
  let nhip = 0; let soGhi = 0;
  let dong = Object.entries(theoTieng).flatMap(([nn, ds]) => ds.map((b) => ({ nn, ...structuredClone(b), updatedAt: new Date(0) })));
  const tx: Kho = { langGrammarPoint: {
    findMany: async ({ where }) => structuredClone(dong.filter((d) => d.nn === where.language.code)),
    updateMany: async ({ where, data }) => {
      const khop = dong.filter((d) => d.id === where.id && d.updatedAt.getTime() === where.updatedAt.getTime());
      for (const d of khop) { Object.assign(d, structuredClone(data), { updatedAt: new Date(++nhip) }); soGhi++; }
      return { count: khop.length };
    },
  } };
  return {
    tx, soGhi: () => soGhi, noiDung: () => dong.map(({ updatedAt: _, ...d }) => d),
    giaoDich: async (viec: (t: Kho) => Promise<void>) => { const truoc = structuredClone(dong); try { await viec(tx); } catch (e) { dong = truoc; throw e; } },
  };
}
const im = () => {};

const CAC_BO: [string, Bo][] = [...TIENG.map((n): [string, Bo] => [n, 'chung']), ...TIENG.map((n): [string, Bo] => [tepChuaChac(n), 'chua-chac']), [TEP_JPD113, 'jpd113']];

for (const [ten, loaiBo] of CAC_BO) test(`tệp ${ten}.json: ghi, ghi lại, hoàn tác, hoàn tác lại trên kho giả`, async () => {
  const nn = ten.slice(0, 2); const bo = docTep(ten); assert.ok(bo, `thiếu ${ten}.json`);
  assert.deepEqual(soatTep(bo, nn, loaiBo), []);
  const ds = dungTuTep(bo); const ke = ban({ id: 9001, title: 'mục không liên quan' });
  const kq = lapKeHoach(ds, bo);
  assert.deepEqual([kq.lech, kq.khongThay, kq.trung], [[], [], []]);
  assert.equal(kq.doi.reduce((n, d) => n + d.soTruong, 0), bo.length);
  const k = khoGia({ [nn]: [...ds, ke], khac: [ban({ id: 9002 })] }); const goc = k.noiDung(); const viec = [{ nn, sua: bo }];

  await apDung(k.tx, viec, 'sua', false, im);
  assert.deepEqual([k.soGhi(), k.noiDung()], [0, goc], 'xem thử không được ghi');
  await apDung(k.tx, viec, 'sua', true, im);
  const moi = k.noiDung(); const n = k.soGhi();
  assert.equal(n, ds.length);
  for (const s of bo) assert.equal(docTruong(moi[ds.findIndex((b) => b.level === s.level && b.title === s.title)], s.truong), s.moi);
  assert.deepEqual(moi.slice(ds.length), goc.slice(ds.length), 'mục khác và tiếng khác phải y nguyên');
  await apDung(k.tx, viec, 'sua', true, im);
  assert.deepEqual([k.soGhi(), k.noiDung()], [n, moi], 'ghi lần hai không đổi gì');
  await apDung(k.tx, viec, 'hoan-tac', true, im);
  assert.deepEqual([k.soGhi(), k.noiDung()], [2 * n, goc], 'hoàn tác phải về y như cũ');
  await apDung(k.tx, viec, 'hoan-tac', true, im);
  assert.deepEqual([k.soGhi(), k.noiDung()], [2 * n, goc], 'hoàn tác lần hai không đổi gì');
});

test('có người sửa xen giữa thì ném lỗi và giao dịch trả lại hết', async () => {
  const k = khoGia({ zh: [ban(), ban({ id: 8, title: 'B' })] }); const goc = k.noiDung();
  const goi = k.tx.langGrammarPoint.updateMany; let lan = 0;
  k.tx.langGrammarPoint.updateMany = (a) => (++lan === 2 ? Promise.resolve({ count: 0 }) : goi(a));
  const bo = [...BO, sua('structure', 'S cũ', 'S mới', { title: 'B' })];
  await assert.rejects(k.giaoDich((t) => apDung(t, [{ nn: 'zh', sua: bo }], 'sua', true, im)), /vừa bị sửa/);
  assert.equal(lan, 2); assert.deepEqual(k.noiDung(), goc);
});

test('JPD113 nằm ở tệp riêng: lẫn vào bộ mặc định, hay mục khác lẫn vào bộ JPD113, đều bị chặn', () => {
  assert.equal(soatTep(docTep(TEP_JPD113)!, 'ja').filter((l) => l.startsWith('JPD113')).length, docTep(TEP_JPD113)!.length);
  assert.equal(soatTep([sua('structure', 'a', 'b')], 'zh', 'jpd113').length, 1);
});

test('mức C chỉ nằm ở tệp chua-chac, năm mục đổi tên hoặc đổi nghĩa nằm trọn ở đó', () => {
  assert.match(soatTep([sua('structure', 'a', 'b', { muc: 'C' })], 'zh')[0], /mức C phải nằm/);
  assert.match(soatTep([sua('structure', 'a', 'b')], 'zh', 'chua-chac')[0], /chỉ được có mức C/);
  assert.match(soatTep([sua('structure', 'a', 'b', { muc: 'B' })], 'zh')[0], /mức B thiếu nguồn/);
  for (const nn of TIENG) assert.ok(docTep(nn)!.every((s) => s.muc !== 'C' && s.truong !== 'title'));
  const nam = [['ja', '〜ましきの'], ['ja', '〜nite iruのだった'], ['ja', '〜uance'], ['en', 'Comparative Clauses with Repeated Nouns'], ['en', 'Inverse Linking']];
  for (const [nn, ten] of nam) {
    assert.ok(docTep(tepChuaChac(nn))!.some((s) => s.truong === 'title' && s.title.startsWith(ten)), ten);
    assert.ok(!docTep(nn)!.some((s) => s.title.startsWith(ten)), ten);
  }
});

test('mọi khoá nguồn đều có trong nguon.json, chỗ ghi nguồn trái nhau có lời chú', () => {
  const nguon = JSON.parse(readFileSync(new URL('../content/ngu-phap-cu-sua/nguon.json', import.meta.url), 'utf8')) as Record<string, { hang: number; url: string }>;
  for (const [ten] of CAC_BO) for (const s of docTep(ten)!) {
    for (const k of s.nguon ?? []) assert.match(nguon[k]?.url ?? '', /^https:/, k);
    if (s.doiChieu === 'trai') assert.ok(s.ghiChu, s.title);
    if (s.muc === 'C') assert.equal(s.doiChieu === 'chua-co', !s.nguon?.length, s.title);
  }
});

for (const nn of TIENG) test(`${nn}: bộ chung và bộ chưa chắc ghi, hoàn tác theo thứ tự nào cũng ra cùng kết quả`, async () => {
  const chung = { nn, sua: docTep(nn)!, doiTen: docDoiTen(nn) }; const c = { nn, sua: docTep(tepChuaChac(nn))!, doiTen: docDoiTen(nn) };
  const ds = dungTuTep([...chung.sua, ...c.sua]); const kq: unknown[] = [];
  for (const [truoc, sau] of [[chung, c], [c, chung]]) {
    const k = khoGia({ [nn]: ds }); const goc = k.noiDung(); const loi: string[] = []; const nghe = (s: string) => { if (s.includes('!')) loi.push(s); };
    await apDung(k.tx, [truoc], 'sua', true, nghe); const giua = k.noiDung();
    await apDung(k.tx, [sau], 'sua', true, nghe); kq.push(k.noiDung());
    await apDung(k.tx, [sau], 'hoan-tac', true, nghe); assert.deepEqual(k.noiDung(), giua);
    await apDung(k.tx, [sau], 'sua', true, nghe);
    await apDung(k.tx, [truoc], 'hoan-tac', true, nghe); await apDung(k.tx, [sau], 'hoan-tac', true, nghe);
    assert.deepEqual(k.noiDung(), goc); assert.deepEqual(loi, []);
  }
  assert.deepEqual(kq[0], kq[1]);
});

test('nguồn JPD113 hoặc nguyên bản cũ, hoặc đã áp đủ bản vá; không được nửa nọ nửa kia', async (t) => {
  const ban = await banNguonJpd113(docTep(TEP_JPD113)!);
  if (ban === null) return t.skip('cây làm việc không có content/grammar');
  if (ban === 'cũ') return t.skip('chưa áp bản vá nguồn JPD113, chờ duyệt');
  assert.equal(ban, 'mới');
});

test('tên và công thức mới đều có bản tiếng Anh cho giao diện EN', () => {
  const khoa = JSON.parse(readFileSync(new URL('../content/ngu-phap-cu-sua/khoa-giao-dien-en.json', import.meta.url), 'utf8')) as { cu: string; moi: string }[];
  for (const k of khoa) assert.ok(BANG[k.moi], k.moi);
  const viet = /[ăâđêôơưạảãậấầẩẫặắằẳẵẹẻẽệếềểễịỉĩọỏõộốồổỗợớờởỡụủũựứừửữỵỷỹỳ]/i;
  for (const [nn] of CAC_BO) for (const s of docTep(nn)!) if ((s.truong === 'title' || s.truong === 'structure') && viet.test(s.moi!)) assert.ok(BANG[s.moi!], `${nn}: ${s.moi}`);
});
