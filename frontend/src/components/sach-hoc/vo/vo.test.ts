/**
 * Vỏ trang bài học mới: chia trang trên MỌI bài IELTS thật của 5 tập, câu luyện, và tên lớp mà khoi.module.css bắt theo.
 *   npx tsx --test frontend/src/components/sach-hoc/vo/vo.test.ts
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chiaCot, chiaTrang, demBenTrong, laBaiLuyen, mocTrang, soCau, tenGon, trangCuaBaiTap, trangCuaKhoi } from './chiaTrang';
import { cachLuyen, choCuaTu, chonLuot, dungCau, manhDangDoc } from '../../../app/language/[code]/ielts/dia/cauLuyen';
import { cauDocDuoc, coSoRieng, tachBoSung } from './chuBoSung';
import { DS_CANH, buoiCua, canhLuc, docLuaChon, khoaCanh, muaCua } from './khung-canh/khungCanh';
import { TEN_NGAY } from '../../../app/language/[code]/ielts/dia/tenNgay';
import type { Block, Lesson } from '../types';

const IELTS = path.resolve('frontend/src/app/language/[code]/ielts');
let ngay1: Lesson[] = [];
let tatCa: Lesson[] = [];
before(async () => {
  // Ngày 1 viết thẳng trong data.ts (kéo theo alias @/) ⇒ nạp ở tiến trình con với tsconfig của frontend.
  // Node 22 (CI) nạp .ts qua tsx thành CommonJS nên tên xuất nằm trong `default`; Node mới hơn cho thẳng.
  const ma = `const n = await import(${JSON.stringify(path.join(IELTS, 'data.ts'))}); const m = n.DAYS ? n : n.default; process.stdout.write(JSON.stringify(m.DAYS[0].lessons));`;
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
  assert.equal(trangCuaKhoi(chiaTrang(ngay1[0].blocks!), 10), 3, 'mục 2 mở ở trang 4');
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

test('trang dài: bài đọc / nghe đi với câu hỏi thì đặt cạnh nhau, khối vẫn đủ và đúng thứ tự', () => {
  const dai = (b: Block) => (b.t === 'passage' ? b.paras.reduce((n, x) => n + x.text.length, 0) : 0);
  let haiCot = 0;
  for (const l of tatCa) for (const t of chiaTrang(l.blocks!)) {
    const c = chiaCot(t.blocks);
    if (c) {
      haiCot += 1;
      assert.ok(0 <= c.nguon && c.nguon < c.hoi && c.hoi < c.sau && c.sau <= t.blocks.length, `${l.id}: ${t.ten}`);
      assert.ok(t.blocks.slice(c.nguon, c.hoi).every((b) => b.t === 'passage' || b.t === 'listen'));
      assert.ok(!t.blocks.slice(c.sau).some(laBaiLuyen), l.id);
    } else {
      const cau = t.blocks.reduce((n, b) => n + soCau(b), 0);
      assert.ok(cau <= 30 || t.blocks.filter(laBaiLuyen).length === 1, `${l.id}: "${t.ten}" có ${cau} câu trên một trang`);
      const i = t.blocks.findIndex((b) => dai(b) >= 900);
      assert.ok(i < 0 || t.blocks.slice(i).reduce((n, b) => n + soCau(b), 0) < 3 || t.blocks.slice(0, i).some(laBaiLuyen), `${l.id}: "${t.ten}" bài đọc dài mà không hai cột`);
    }
  }
  assert.ok(haiCot > 150, `mới có ${haiCot} trang hai cột`);
});

test('chữ "phần này sách chưa có" thành nhãn, phần còn lại của tiêu đề giữ nguyên', () => {
  assert.deepEqual(tachBoSung('Phần này sách chưa có — động từ "to be"'), { chu: 'Động từ "to be"', co: true });
  assert.deepEqual(tachBoSung('Trả lời ngắn (phần này sách chưa có) — lặp lại do/does'), { chu: 'Trả lời ngắn — lặp lại do/does', co: true });
  assert.deepEqual(tachBoSung('Âm /ə/ (schwa) — phần sách chưa có'), { chu: 'Âm /ə/ (schwa)', co: true });
  assert.deepEqual(tachBoSung('Phần này sách chưa có nhưng rất hay ra'), { chu: 'Phần này sách chưa có nhưng rất hay ra', co: false });
  assert.equal(tenGon('5. Luyện tập từ vựng (phần này sách chưa có)'), 'Luyện tập từ vựng');
});

test('loa trong bảng chỉ gắn vào câu tiếng Anh trọn vẹn; câu đã mang số của đề thì không in thêm số', () => {
  assert.equal(cauDocDuoc('She **posts** photos every day.'), 'She posts photos every day.');
  for (const x of ['~~She post photos.~~', 'S + V + O.', 'go / goes.', 'Tôi đi học.', 'post', 'I like…', 'Good morning.', 'The ___ is red.']) assert.equal(cauDocDuoc(x), null, x);
  for (const x of ['14. What', '**27** The', '(3) What', '7', '5 ___ km']) assert.ok(coSoRieng(x), x);
  for (const x of ['3 people came', 'What is 5?', '2024 was good']) assert.ok(!coSoRieng(x), x);
});

test('đủ tên đĩa tiếng Anh kèm nghĩa tiếng Việt cho 129 ngày của năm tập', () => {
  assert.deepEqual(Object.values(TEN_NGAY).map((x) => x.length), [15, 24, 30, 30, 30]);
  const het = Object.values(TEN_NGAY).flat();
  assert.equal(new Set(het.map((x) => x[0])).size, het.length, 'tên trùng');
  for (const [en, vi] of het) { assert.ok(vi.trim() && /^[\x20-\x7e]+$/.test(en), en); assert.ok(Math.max(...en.split(' ').map((w) => w.length)) <= 13, en); }
});

test('khung cảnh: theo giờ và mùa ở Việt Nam, giá trị lạ về mặc định, mỗi người một lựa chọn', () => {
  assert.deepEqual([1, 2, 4, 5, 7, 8, 10, 11, 12].map(muaCua), ['dong', 'xuan', 'xuan', 'ha', 'ha', 'thu', 'thu', 'dong', 'dong']);
  assert.deepEqual([4, 5, 8, 16, 17, 19, 23].map(buoiCua), ['toi', 'som', 'ngay', 'ngay', 'chieu', 'toi', 'toi']);
  assert.deepEqual(canhLuc('tu-dong', new Date('2026-07-31T18:30:00Z')), { canh: 'thu', buoi: 'toi' }, '01:30 ngày 1/8 ở Việt Nam');
  assert.deepEqual(canhLuc('mua-dem', new Date()), { canh: 'mua-dem', buoi: 'toi' });
  for (const x of [null, 'hỏng', '{}', '{"canh":"la"}', '[]', '1']) assert.deepEqual(docLuaChon(x), { canh: 'tu-dong', hieuUng: true }, String(x));
  assert.deepEqual(docLuaChon('{"canh":"bien","hieuUng":false}'), { canh: 'bien', hieuUng: false });
  assert.notEqual(khoaCanh(7), khoaCanh(null));
  assert.equal(DS_CANH.length, 9);
  // Hiệu ứng phải tự dừng: rời thẻ, đang gõ, đang có tiếng, đang ghi âm, người dùng xin giảm chuyển động.
  const hat = readFileSync(path.resolve('frontend/src/components/sach-hoc/vo/khung-canh/HatRoi.tsx'), 'utf8');
  for (const x of ['document.hidden', 'oGo(document.activeElement)', 'dangCoLuotPhat()', 'dangGhiAm()', 'prefers-reduced-motion']) assert.ok(hat.includes(x), x);
});

test('thanh nhanh ở điện thoại đứng trên thanh web, thanh nhạc đứng trên thanh nhanh, robot nổi nhường cho nút Hỏi (WEB-54)', () => {
  const css = readFileSync('frontend/src/components/sach-hoc/vo/vo.module.css', 'utf8');
  assert.match(css, /:global\(html:not\(\.chrome-hidden\)\) \.duoi \{ bottom: calc\(var\(--app-bottom-nav-h, 0px\) \+ env\(safe-area-inset-bottom/);
  // Luật nhường chỗ nằm ở ui-v2.css, bật bằng lớp `co-vo-bai` do VoBaiHoc gắn lên <html>: `body:has(...)` bắt tính lại kiểu cả trang (LANGCUON2412).
  const chung = readFileSync('frontend/src/app/ui-v2.css', 'utf8');
  assert.match(chung, /html\.co-vo-bai body \.ai-robot-fab \{ display: none/);
  assert.match(chung, /html\.chrome-hidden\.co-vo-bai body \.music-bar-fixed/);
  assert.match(readFileSync('frontend/src/components/sach-hoc/vo/VoBaiHoc.tsx', 'utf8'), /useLopHtml\('co-vo-bai'\)/);
  // Trang có nền tràn tự chừa chỗ trong nền của mình, không để dải trống dưới nền (WEB-57).
  assert.match(chung, /html\.nen-tran \.app-main \{ padding-bottom: 0 !important/); assert.doesNotMatch(chung, /\.app-main:has\(\[/);
  for (const f of ['components/sach-hoc/vo/VoBaiHoc.tsx', 'app/language/[code]/ielts/dia/BanDia.tsx', 'app/language/[code]/ch/tu/TuChu.tsx']) assert.match(readFileSync(`frontend/src/${f}`, 'utf8'), /data-nen-tran="\w+"[^>]*><NenTran \/>/, f);
});

test('đổi phong cách giữa bài: trang nào cũng có mốc ở Cổ điển (WEB-57)', () => {
  const t = chiaTrang([{ t: 'p', text: 'a' }, { t: 'h', text: 'Mục 1' }, { t: 'p', text: 'b' }, { t: 'quiz', id: 'q1', title: 'x', kind: 'fill', items: [] }, { t: 'h', text: 'Mục 2' }, { t: 'p', text: 'c' }] as Block[]);
  const m = mocTrang(t);
  assert.equal(m.length, t.length);
  assert.equal(m[0], null);
  assert.ok(m.includes('vt-1') && m.includes('vt-4'), m.join());
  assert.ok(m.slice(1).every(Boolean));
});
