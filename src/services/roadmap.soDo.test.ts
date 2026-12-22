/** Dữ liệu sơ đồ lộ trình.  npx tsx --test src/services/roadmap.soDo.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { ROADMAP_SEED } from './roadmap.seed.js';
import { khoaBuoc } from './roadmap.noiDung.js';
import { chuanHinh, docSoDo, soDoCacBuoc, suyLoai, tenNganChang, TEN_NGAN_TOI_DA, timVong, toanCanh, TOAN_CANH, tongPhut, type BuocVao } from './roadmap.soDo.js';

const buocCua = (r: (typeof ROADMAP_SEED)[number]): BuocVao[] => {
  let id = 0;
  return r.stages.flatMap((s) => s.nodes.map((n) => ({ id: ++id, stageLabel: s.label, title: n.title, kind: n.kind ?? 'primary', coBaiWeb: true })));
};

describe('toàn cảnh', () => {
  it('mọi lộ trình đều được khai nhóm; "truoc" trỏ lộ trình có thật và không có vòng', () => {
    const co = new Set(ROADMAP_SEED.map((r) => r.slug));
    for (const s of co) assert.ok(TOAN_CANH[s], `chưa khai nhóm: ${s}`);
    for (const [s, t] of Object.entries(TOAN_CANH)) for (const x of t.truoc) assert.ok(TOAN_CANH[x], `${s} cần ${x} không có`);
    assert.deepEqual(timVong(new Map(Object.entries(TOAN_CANH).map(([k, v]) => [k, v.truoc]))), []);
  });
  it('timVong bắt được vòng thật; slug chưa có trên web bị lọc', () => {
    assert.deepEqual(timVong(new Map([['a', ['b']], ['b', ['c']], ['c', ['a']]])), ['a', 'b', 'c', 'a']);
    assert.deepEqual(toanCanh('dsa', 'skill', new Set(['git'])).truoc, []);
    assert.deepEqual(toanCanh('la-lam', 'role'), { nhom: 'nghe', truoc: [] });
  });
});

describe('sơ đồ từng lộ trình', () => {
  it('tên ngắn chặng: không rỗng, ≤ 28 ký tự, không trùng trong một lộ trình', () => {
    for (const r of ROADMAP_SEED) {
      const tep = docSoDo(r.slug);
      const ten = r.stages.map((s) => tep.chang[s.label]?.tenNgan ?? tenNganChang(s.label));
      for (const t of ten) assert.ok(t.length > 0 && t.length <= TEN_NGAN_TOI_DA, `${r.slug}: "${t}"`);
      assert.equal(new Set(ten).size, ten.length, `${r.slug}: tên chặng trùng`);
      for (const k of Object.keys(tep.chang)) assert.ok(r.stages.some((s) => s.label === k), `${r.slug}: _chang lạ "${k}"`);
    }
  });
  it('mọi bước đủ trường, canTruoc chỉ trỏ bước đứng trước; soDo soạn tay trỏ bước có thật', () => {
    for (const r of ROADMAP_SEED) {
      const ds = buocCua(r), tep = docSoDo(r.slug), sd = soDoCacBuoc(ds, tep);
      const khoa = new Map(ds.map((b) => [khoaBuoc(b.stageLabel, b.title), b.id]));
      for (const b of ds) {
        const s = sd.get(b.id)!;
        assert.ok(s.phut >= 5 && s.phut <= 6000, `${r.slug} › ${b.title}: ${s.phut} phút`);
        for (const t of s.canTruoc) assert.ok(t < b.id);
        const tay = tep.buoc[khoaBuoc(b.stageLabel, b.title)]?.soDo;
        for (const k of tay?.canTruoc ?? []) assert.ok((khoa.get(k) ?? Infinity) < b.id, `${r.slug} › ${b.title}: cần "${k}" không đứng trước`);
      }
      assert.ok(tongPhut(ds, sd) > 0);
    }
  });
  it('suy loại theo tiêu đề; "kiểm thử" là bài học, không phải kiểm tra', () => {
    assert.equal(suyLoai('Dự án cuối: triển khai'), 'du-an');
    assert.equal(suyLoai('Kiểm thử đơn vị'), 'hoc');
    assert.equal(suyLoai('Đề thi thử'), 'kiem-tra');
    assert.equal(suyLoai('Thực hành phishing có kiểm soát'), 'thuc-hanh');
  });
  it('nhóm chọn một chỉ tính một lựa chọn; bước tuỳ chọn không tính', () => {
    const b = (id: number, kind: string, nhomChon?: string): BuocVao => ({ id, stageLabel: 'C', title: `T${id}`, kind, coBaiWeb: false, nhomChon });
    const ds = [b(1, 'primary'), b(2, 'primary', 'g'), b(3, 'primary', 'g'), b(4, 'alternative'), b(5, 'primary')];
    const sd = soDoCacBuoc(ds, { chang: {}, buoc: { 'C › T3': { doDaiBai: 0, soDo: { phut: 40, lamDuoc: 'làm X' } } } });
    assert.equal(tongPhut(ds, sd), 15 + 40 + 15);
    assert.deepEqual(sd.get(5)!.canTruoc, [1]); // không bắt học hết nhóm chọn một
    assert.equal(sd.get(3)!.lamDuoc, 'làm X');
  });
});

it('chuanHinh: khoá "bia" của bộ vẽ hình ra "_bia"; không lộ loiNhac, bamMoTa; tệp thật nào cũng có bìa', () => {
  const h = { url: 'https://x/a.webp', url800: 'https://x/a-800.webp', rong: 1600, cao: 900, alt: { vi: 'a' }, loiNhac: 'câu lệnh vẽ', bamMoTa: 'abc' };
  assert.deepEqual(chuanHinh({ bia: h, 'Nền tảng': h, hong: {} }), { _bia: { url: h.url, url800: h.url800, rong: 1600, cao: 900, alt: h.alt }, 'Nền tảng': { url: h.url, url800: h.url800, rong: 1600, cao: 900, alt: h.alt } });
  assert.deepEqual([chuanHinh(null), chuanHinh([]), chuanHinh({}), chuanHinh({ bia: { loiNhac: 'chưa vẽ' } })], [null, null, null, null]);
  const dir = 'content/roadmap-images';
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const d = chuanHinh(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
    assert.ok(d?._bia, `${f}: thiếu bìa`);
    assert.doesNotMatch(JSON.stringify(d), /loiNhac|bamMoTa/);
  }
});
