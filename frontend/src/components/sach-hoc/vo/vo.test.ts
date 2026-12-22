/**
 * Vỏ trang bài học mới: chia trang trên MỌI bài IELTS thật của 5 tập, câu luyện, và tên lớp mà khoi.module.css bắt theo.
 *   npx tsx --test frontend/src/components/sach-hoc/vo/vo.test.ts
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chiaTrang, demBenTrong, laBaiLuyen, tenGon, trangCuaBaiTap, trangCuaKhoi } from './chiaTrang';
import { cachLuyen, choCuaTu, chonLuot, dungCau, manhDangDoc } from '../../../app/language/[code]/ielts/dia/cauLuyen';
import type { Block, Lesson } from '../types';

const IELTS = path.resolve('frontend/src/app/language/[code]/ielts');
let ngay1: Lesson[] = [];
let tatCa: Lesson[] = [];
before(async () => {
  // Ngày 1 viết thẳng trong data.ts (kéo theo alias @/) ⇒ nạp ở tiến trình con với tsconfig của frontend.
  const ma = `const m = await import(${JSON.stringify(path.join(IELTS, 'data.ts'))}); process.stdout.write(JSON.stringify(m.DAYS[0].lessons));`;
  ngay1 = JSON.parse(execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', ma], { env: { ...process.env, TSX_TSCONFIG_PATH: 'frontend/tsconfig.json', NODE_OPTIONS: '' }, maxBuffer: 1 << 26 }).toString());
  tatCa = [...ngay1];
  for (const t of ['ngay', 'tap-2/ngay', 'tap-3/ngay', 'tap-4/ngay', 'tap-5/ngay']) {
    for (const f of readdirSync(path.join(IELTS, t)).filter((x) => /^ngay\d+\.ts$/.test(x))) {
      const m = (await import(path.join(IELTS, t, f))) as Record<string, unknown>;
      tatCa.push(...(Object.values(m).find(Array.isArray) as Lesson[]));
    }
  }
});

const ten = (l: Lesson) => chiaTrang(l.blocks!).map((t) => t.ten);
const kieu = (l: Lesson) => chiaTrang(l.blocks!).map((t) => t.blocks.map((b) => b.t).join(' '));
const k = (t: string, them: object = {}) => ({ t, text: '', title: '', items: [], ...them }) as unknown as Block;

test('mọi bài của 5 tập: không mất, không lặp, không đảo khối; không có trang rỗng', () => {
  assert.ok(tatCa.length > 500, `mới nạp được ${tatCa.length} bài`);
  for (const l of tatCa) {
    const p = chiaTrang(l.blocks!);
    const noi = p.flatMap((t) => [...(t.viTriH !== null ? [t.viTriH] : []), ...t.viTri]);
    assert.deepEqual(noi, l.blocks!.map((_, i) => i), l.id);
    for (const t of p) { assert.ok(t.blocks.length, `${l.id}: trang rỗng "${t.ten}"`); assert.ok(t.ten.trim(), l.id); }
  }
});

test('mọi bài nghe đứng cùng trang với câu hỏi đầu tiên của nó', () => {
  for (const l of tatCa) {
    chiaTrang(l.blocks!).forEach((t, i, p) => {
      if (!t.blocks.some((b) => b.t === 'listen')) return;
      const cuoi = t.blocks.map((b) => b.t).lastIndexOf('listen');
      const sau = p[i + 1];
      const coCauHoi = t.blocks.slice(cuoi + 1).some(laBaiLuyen);
      assert.ok(coCauHoi || !sau || !/^questions?\b/i.test(sau.ten), `${l.id}: "${t.ten}" bị tách khỏi "${sau?.ten}"`);
      assert.ok(coCauHoi || !sau || !sau.blocks.slice(0, 2).some(laBaiLuyen), `${l.id}: "${t.ten}" → "${sau?.ten}"`);
    });
  }
});

test('Ngày 1: đúng các trang như bản thiết kế', () => {
  assert.deepEqual(ngay1.map((l) => l.id), ['d1-ngu-phap', 'd1-tu-vung', 'd1-nghe', 'd1-bai-tap']);
  assert.deepEqual(ngay1.map((l) => ten(l).length), [9, 7, 5, 4]);
  assert.deepEqual(ten(ngay1[0]).slice(0, 3), ['Mở đầu', 'Câu đơn là gì?', 'Luyện: viết câu đơn (5 câu)']);
  assert.equal(kieu(ngay1[2])[4], 'p canh sodo listen quiz note');
  assert.equal(trangCuaKhoi(chiaTrang(ngay1[0].blocks!), 9), 3, 'mục 2 mở ở trang 4');
  const bt = ngay1[3].blocks!.find((b) => b.t === 'mcq') as { id: string };
  assert.equal(trangCuaBaiTap(chiaTrang(ngay1[3].blocks!), bt.id), 2);
  assert.match(demBenTrong(ngay1[1].blocks!, 2), /^2 video, 38 từ, 1 bảng, 2 bài luyện$/);
});

test('từng quy tắc cắt trang', () => {
  assert.equal(chiaTrang([]).length, 0);
  const p = (...ts: string[]) => chiaTrang([k('h', { text: '1. Mục' }), ...ts.map((t) => k(t))]).map((t) => t.blocks.map((b) => b.t).join(' '));
  assert.deepEqual(p('p', 'p', 'p', 'sodo'), ['p p p sodo'], 'mới 3 khối thì sơ đồ ở lại');
  assert.deepEqual(p('p', 'p', 'p', 'p', 'sodo', 'p'), ['p p p p', 'sodo p']);
  assert.deepEqual(p('p', 'p', 'quiz'), ['p p quiz']);
  assert.deepEqual(p('p', 'p', 'p', 'quiz', 'mcq', 'note'), ['p p p', 'quiz mcq note']);
  assert.deepEqual(p('p', 'p', 'p', 'listen', 'note', 'table', 'p', 'p', 'sodo', 'quiz'), ['p p p listen note table p p sodo quiz'], 'bài nghe chờ câu hỏi: không cắt');
  const q = chiaTrang([k('h', { text: 'Bài nghe' }), k('listen'), k('h', { text: 'Questions 1–5' }), k('p'), k('quiz'), k('h', { text: 'Mẹo' }), k('p')]);
  assert.deepEqual(q.map((t) => t.ten), ['Bài nghe', 'Mẹo']);
  assert.deepEqual(chiaTrang([k('h', { text: 'A' }), k('h', { text: 'B' }), k('p')]).map((t) => t.blocks.length), [2], 'hai tiêu đề liền nhau không đẻ trang rỗng');
});

test('tên gọn bỏ số, biểu tượng, markup; giữ chữ Hán của khoá Trung', () => {
  assert.equal(tenGon('2. Thì **hiện tại** đơn'), 'Thì hiện tại đơn');
  assert.equal(tenGon('🔊 ① {你好|nǐ hǎo} — chào'), '你好 — chào');
  assert.equal(tenGon('27 từ cốt lõi'), '27 từ cốt lõi');
});

test('câu điền lời lấy từ dữ liệu ngày 1: đúng chỗ, ba dải khác nhau, có đúng một dải đúng', () => {
  const ds = dungCau(ngay1);
  assert.ok(ds.length >= 36, `chỉ dựng được ${ds.length} câu`);
  for (const c of ds) {
    assert.equal(c.tu.slice(c.o, c.o + c.dai).join(' '), c.dung + c.dau);
    assert.equal(new Set(c.chon.map((x) => x.toLowerCase())).size, 3, c.cau);
    assert.ok(c.chon.includes(c.dung) && c.nghia && c.tuVi, c.cau);
  }
  assert.deepEqual(choCuaTu('I deleted the photo.', 'delete'), { o: 1, dai: 1, dung: 'deleted', dau: '' });
  assert.deepEqual(choCuaTu('It only takes a minute to sign up.', 'sign up'), { o: 6, dai: 2, dung: 'sign up', dau: '.' });
  assert.equal(choCuaTu('Nothing here', 'post'), null);
  const luot = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => chonLuot(ds, i));
  assert.equal(new Set(luot).size, ds.length, 'đi hết các lượt là gặp hết các câu');
  assert.deepEqual(cachLuyen(ngay1).map((x) => x.ma), ['dien', 'nghe', 'nhai']);
  assert.deepEqual(cachLuyen([]), []);
  assert.deepEqual([0, 0.5, 1].map((f) => manhDangDoc(['She', 'posts', 'photos'], f)), [0, 1, 2]);
});

test('mọi tên lớp khoi.module.css bắt theo còn tồn tại trong ba tệp CSS của khung', () => {
  const doc = (f: string) => readFileSync(path.resolve('frontend/src/components/sach-hoc', f), 'utf8');
  const nguon = ['course.module.css', 'sodo.module.css', 'hinh.module.css'].map(doc).join('\n');
  const css = doc('vo/khoi.module.css');
  const dung = [...new Set([...css.matchAll(/\*='_([A-Za-z0-9_]+?)_'/g)].map((m) => m[1]))];
  assert.ok(dung.length > 100);
  assert.deepEqual(dung.filter((n) => !new RegExp(`\\.${n}\\b`).test(nguon)), []);
  // Lớp của chính vỏ mà nằm trong tờ giấy thì không được trùng tên, kẻo bị bắt nhầm.
  const vo = [...new Set([...doc('vo/vo.module.css').matchAll(/\.([a-zA-Z][a-zA-Z0-9]*)/g)].map((m) => m[1]))].filter((n) => !['dau', 'khung'].includes(n));
  assert.deepEqual(vo.filter((n) => dung.includes(n)), []);
  assert.doesNotMatch(css + doc('vo/vo.module.css'), /dark:/);
});
