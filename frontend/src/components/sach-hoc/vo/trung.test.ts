/**
 * Giao diện "tủ trăm chữ" của khoá tiếng Trung, kiểm trên MỌI bài thật (Bài 0–7).
 *   npx tsx --test frontend/src/components/sach-hoc/vo/trung.test.ts
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chiaTrang } from './chiaTrang';
import { docDuoc, tachCongThuc } from './chuTrung';
import { chuBoc, chuTrongBai, dungKhoi, GHEP, hanPhan, khayCua, KHOI, nganCua, soHan, tenPhan } from '../../../app/language/[code]/ch/tu/chuTu';
import { chamOn, congNgay, toiLuot } from '../../../app/language/[code]/ch/tu/onChu';
import { DAU, duongCaoDo, gocCan, LUOT, type KhoThanh } from '../../../app/language/[code]/ch/tu/thanh';
import type { Course } from '../course';
import type { Block, Lesson } from '../types';

const CH = path.resolve('frontend/src/app/language/[code]/ch');
const bai: Lesson[][] = [];
before(async () => {
  for (const f of readdirSync(path.join(CH, 'bai')).filter((x) => /^bai\d+\.ts$/.test(x))) {
    const m = (await import(path.join(CH, 'bai', f))) as Record<string, unknown>;
    bai[Number(f.match(/\d+/)![0])] = Object.values(m).find(Array.isArray) as Lesson[];
  }
});
const khoi = () => bai.flat().flatMap((l) => (l.blocks ?? []).map((b) => ({ l, b })));

test('mọi bài: chia trang không mất, không lặp, không đảo khối; không trang rỗng; tên trang không trống', () => {
  assert.ok(bai.length >= 8 && bai.flat().length >= 58);
  for (const l of bai.flat()) {
    const p = chiaTrang(l.blocks!);
    assert.deepEqual(p.flatMap((t) => [...(t.viTriH !== null ? [t.viTriH] : []), ...t.viTri]), l.blocks!.map((_, i) => i), l.id);
    for (const t of p) assert.ok(t.blocks.length && t.ten.trim(), `${l.id}: "${t.ten}"`);
  }
});

test('công thức cắt thành khối gỗ: nối lại đúng nguyên văn, ngoặc không bị chẻ', () => {
  const ds = khoi().flatMap(({ b }) => (b.t === 'patterns' ? b.rows.map((r) => r.formula) : b.t === 'rule' ? [b.formula] : []));
  assert.ok(ds.length > 80);
  for (const f of ds) {
    const m = tachCongThuc(f);
    assert.equal(m.map((x) => x.chu).join(''), f);
    for (const x of m) if (!x.noi) assert.equal((x.chu.match(/[(（[]/g) ?? []).length, (x.chu.match(/[)）\]]/g) ?? []).length, `${f} → ${x.chu}`);
  }
  assert.deepEqual(tachCongThuc('S + 很 + Adj').map((x) => x.chu), ['S', ' + ', '很', ' + ', 'Adj']);
  assert.deepEqual(tachCongThuc('S + 很 + Adj。 · S + 不 + Adj？').map((x) => [x.chu, x.noi]).filter(([c]) => /Adj|。|？/.test(String(c))), [['Adj', false], ['。', true], ['Adj', false], ['？', true]]);
  assert.equal(tachCongThuc('S + 有 + (số + lượng từ) + N').filter((x) => !x.noi).length, 4);
});

test('loa trong bảng chỉ đọc tiếng Trung, không bao giờ đọc câu sai', () => {
  assert.equal(docDuoc('{你好|nǐ hǎo}！'), '你好！');
  assert.equal(docDuoc('七 qī — bảy · 去 qù — đi'), '七，去');
  assert.equal(docDuoc('xiǎo 小'), '小');
  assert.equal(docDuoc('我不好。Wǒ bù hǎo. (ít nói)'), '我不好。');
  for (const x of ['~~我很学生。~~', 'S + 不 + Adj', 'Giống: "là" ↔ 是, cùng vị trí.', '亻 (người)', 'trong số nhiều chữ → 二', '✗ (không nói 多少岁)', 'mẹ', '300']) assert.equal(docDuoc(x), '', x);
  let co = 0;
  for (const { b } of khoi()) {
    if (b.t !== 'table') continue;
    for (const o of b.rows.flat()) {
      const d = docDuoc(o);
      if (!d) continue;
      co++;
      assert.match(d, /^[\u3400-\u9fff\d\s，。！？、：；“”‘’…]+$/, o);
      assert.doesNotMatch(o, /~~/);
    }
  }
  assert.ok(co > 500, `mới ${co} ô có loa`);
});

test('bốc chữ: mọi bài đang có đều chơi được; pinyin, nghĩa lấy từ bảng chữ của bài; khối nào cũng có nghĩa', () => {
  bai.forEach((ls, n) => {
    const ds = chuBoc(ls);
    assert.equal(ds.length, 6, `Bài ${n}`);
    assert.equal(new Set(ds.map((x) => x.chu)).size, 6);
    const bang = new Map(chuTrongBai(ls).map((x) => [x.chu, x]));
    if (n > 0) assert.equal(bang.size, 12, `Bài ${n}`);
    ds.forEach((x, i) => {
      if (n > 0 && !x.on) assert.deepEqual([x.pin, x.nghia], [bang.get(x.chu)!.pin, bang.get(x.chu)!.nghia]);
      assert.ok(x.pin && x.nghia);
      const k = khayCua(ds, i);
      assert.equal(k.length, 8); assert.equal(new Set(k).size, 8);
      for (const y of x.khoi) assert.ok(k.includes(y));
      for (const y of k) assert.ok(KHOI[y], y);
    });
  });
  assert.ok(dungKhoi(['子', '女'], GHEP['好']) && dungKhoi(['木', '木'], GHEP['林']) && !dungKhoi(['木', '木'], GHEP['休']));
});

test('chữ ghép đúng thật: số nét hai khối cộng lại bằng số nét của chữ (dữ liệu hanzi-writer)', () => {
  const net = (c: string): number | null => {
    for (const g of ['node_modules/hanzi-writer-data', 'frontend/node_modules/hanzi-writer-data']) if (existsSync(`${g}/${c}.json`)) return (JSON.parse(readFileSync(`${g}/${c}.json`, 'utf8')) as { strokes: string[] }).strokes.length;
    return null;
  };
  let kiem = 0;
  for (const [c, [a, b]] of Object.entries(GHEP)) {
    const n = [net(c), net(a), net(b)];
    if (n.some((x) => x === null)) continue;
    kiem++;
    assert.equal(n[1]! + n[2]!, n[0], `${c} = ${a} + ${b}`);
  }
  assert.ok(kiem >= 25, `chỉ kiểm được ${kiem} chữ`);
});

test('ngăn tủ: 21 bài đủ chữ, tên, câu; ô của Bài 0 gọi tên riêng', () => {
  const muc = [...readFileSync(path.join(CH, 'data.ts'), 'utf8').matchAll(/\{ n: (\d+), title: '([^']+)' \}/g)].map((m) => ({ n: Number(m[1]) + 1, title: m[2], lessons: [] }));
  const c = { shownNum: (n: number) => n - 1, label: (k: string) => k, en: () => '会话 · Hội thoại' } as unknown as Course;
  const ds = muc.map((d) => nganCua(c, d));
  assert.equal(ds.length, 21);
  assert.deepEqual([ds[0].ten, ds[0].cau, ds[1].cau, ds[1].ten], ['Pinyin & thanh điệu', '拼音', '你好', 'Chào hỏi, cảm ơn, xin lỗi']);
  ds.forEach((x, i) => {
    assert.ok(x.ten && !/HSK 1 ·|[\u3400-\u9fff].* — /.test(x.ten), x.ten);
    if (x.cau && i > 0) assert.ok(x.cau.includes(x.chu), `${x.chu} không có trong ${x.cau}`);
  });
  const ten = bai[0].map((l) => tenPhan(c, l));
  assert.equal(new Set(ten).size, bai[0].length, ten.join());
  assert.equal(hanPhan(c, bai[1][0]), '会话');
  assert.deepEqual([1, 10, 11, 20].map(soHan), ['一', '十', '十一', '二十']);
});

test('sắc lại chữ cũ: nhớ thì giãn ra, quên thì mai gặp lại, chữ hẹn lâu nhất lên trước', () => {
  const ds = ['a', 'b', 'c'].map((w) => ({ w, ipa: '', vi: '' }));
  let k = chamOn({}, 'a', true, '2026-12-30');
  assert.deepEqual(k.a, { nac: 1, han: '2026-12-31' });
  k = chamOn(k, 'a', true, '2026-12-31');
  assert.deepEqual(k.a, { nac: 2, han: '2027-01-02' });
  assert.deepEqual(chamOn(k, 'a', false, '2027-01-02').a, { nac: 0, han: '2027-01-03' });
  assert.deepEqual(toiLuot(ds, k, '2027-01-01').map((x) => x.w), ['b', 'c']);
  assert.deepEqual(toiLuot(ds, k, '2027-01-02').map((x) => x.w), ['a', 'b', 'c']);
  for (let i = 0; i < 9; i++) k = chamOn(k, 'a', true, '2027-01-02');
  assert.equal(k.a.han, congNgay('2027-01-02', 30));
});

test('cân thanh: đủ 16 bản thu, đường cao độ nằm trong tệp và đi đúng hướng của thanh', () => {
  const kho = JSON.parse(readFileSync(path.join(CH, 'tu/am/thanh.json'), 'utf8')) as KhoThanh;
  for (const am of Object.keys(DAU)) for (const t of [1, 2, 3, 4]) {
    const x = kho[`${am}${t}`];
    assert.ok(x?.am.length > 2000 && x.f0.length > 5, `${am}${t}`);
    assert.ok(x.f0[x.f0.length - 1][0] <= x.dai);
    const h = x.f0.map((p) => p[1]);
    if (t === 2) assert.ok(h[h.length - 1] > h[0]);
    if (t === 4) assert.ok(h[h.length - 1] < h[0]);
    if (t === 3) assert.ok(Math.min(...h) < h[0] && Math.min(...h) < h[h.length - 1]);
  }
  for (const [, am, t] of LUOT) assert.ok(DAU[am][t - 1]);
  assert.equal(gocCan(kho.ma1.f0, 0), 0);
  assert.ok(gocCan(kho.ma1.f0, 0.2) > 0);
  assert.match(duongCaoDo(kho.ma2.f0), /^M22\.0 .*L378\.0 /);
});

test('mọi tên lớp ao.module.css bắt theo còn thật; không dùng dark: của Tailwind', () => {
  const doc = (f: string) => readFileSync(path.resolve('frontend/src/components/sach-hoc', f), 'utf8');
  const nguon = ['course.module.css', 'sodo.module.css', 'hinh.module.css', 'vo/vo.module.css'].map(doc).join('\n');
  const css = readFileSync(path.join(CH, 'tu/ao.module.css'), 'utf8');
  const dung = [...new Set([...css.matchAll(/\*='_([A-Za-z0-9_]+?)_'/g)].map((m) => m[1]))];
  assert.ok(dung.length > 60);
  assert.deepEqual(dung.filter((n) => !new RegExp(`\\.${n}\\b`).test(nguon)), []);
  for (const f of ['ao', 'tu', 'luyen', 'khung']) assert.doesNotMatch(readFileSync(path.join(CH, `tu/${f}.module.css`), 'utf8'), /dark:/);
});

test('mọi khối có chữ trong bài đều thuộc loại vỏ mới biết vẽ', () => {
  const co = new Set<Block['t']>(khoi().map((x) => x.b.t));
  const biet = new Set(['recap', 'h', 'p', 'table', 'note', 'alphabet', 'phatam', 'mcq', 'quiz', 'examples', 'listen', 'write', 'dialogue', 'vocab', 'patterns', 'rule', 'build', 'readkanji', 'speak', 'passage']);
  assert.deepEqual([...co].filter((t) => !biet.has(t)), []);
});
