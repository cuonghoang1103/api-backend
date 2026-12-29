import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { boDoc as boDocTrang, htmlThanhDoan, moBai, tachDoc, type NnDoc } from '../../frontend/src/lib/baiDoc';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { CAC_TIENG, THU_MUC, bam, bamDong, dauCua, docBanGoc, docKho, goiBai, quyetDinh, seedDuocGhi } from './baiDocGoi.mjs';

interface Hoi { id: string; kind: 'mc' | 'open'; prompt: string; options?: string[]; correctIndex?: number; sampleAnswer?: string; explanation: string }
interface Bai { id: string; nn: NnDoc; cap: string; tua: string; tuaViet: string; gioiThieu: string; cu?: true; sua?: string; doan: { t: string; v: string }[][]; tuVung: { chu: string; doc?: string; nghia: string }[]; cauHoi: Hoi[] }
const KHO = Object.fromEntries(CAC_TIENG.map((nn: NnDoc) => [nn, docKho(nn)])) as Record<NnDoc, Bai[]>;
const TAT_CA = Object.values(KHO).flat();
const goc = docBanGoc() as Record<NnDoc, Record<string, [string, string]>>;
/** Băm chữ trơn (bỏ khoảng trắng, nháy) của bài cũ lúc chụp, để biết bài nào đã đổi chữ. */
const chuGoc = JSON.parse(readFileSync(path.join(THU_MUC, '_goc-chu.json'), 'utf8')) as Record<NnDoc, Record<string, string>>;
const bamChu = (b: Bai) => bam(b.doan.flat().map((c) => boDocTrang(c.t)).join('').replace(/[\s"“”]/g, ''));
const HAN = /[㐀-鿿々]/;
const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

test('đủ bài mỗi cấp, đủ bài cũ, tựa không trùng', () => {
  const it: Record<NnDoc, Record<string, number>> = {
    en: { A1: 2, A2: 3, B1: 3, B2: 3, C1: 3, C2: 2 },
    zh: { HSK1: 2, HSK2: 2, HSK3: 2, HSK4: 2, HSK5: 2, HSK6: 2 },
    ja: { N5: 2, N4: 2, N3: 2, N2: 2, N1: 2 },
  };
  for (const nn of CAC_TIENG as NnDoc[]) {
    for (const [cap, n] of Object.entries(it[nn])) assert.ok(KHO[nn].filter((b) => b.cap === cap).length >= n, `${nn} ${cap}`);
    assert.ok(KHO[nn].every((b) => b.cap in it[nn]), `${nn}: có cấp lạ`);
    assert.equal(new Set(KHO[nn].map((b) => b.tua)).size, KHO[nn].length);
    assert.deepEqual(KHO[nn].filter((b) => b.cu).map((b) => b.tua).sort(), Object.keys(goc[nn]).sort(), `${nn}: bài cũ phải khớp đúng tựa đang chạy`);
  }
});

test('mỗi bài đủ phần: tựa Việt, giới thiệu, dịch từng câu, bảng từ có trong bài', () => {
  for (const b of TAT_CA) {
    assert.match(b.tuaViet, VIET, b.id);
    assert.ok(b.gioiThieu.length > 20, b.id);
    assert.ok(b.doan.length >= 2 && b.doan.every((d) => d.length && d.every((c) => c.t.trim() && c.v.trim())), b.id);
    assert.ok(b.tuVung.length >= 8, b.id);
    for (const t of b.tuVung) { assert.ok(t.nghia, `${b.id} ${t.chu}`); if (b.nn !== 'en' && HAN.test(t.chu)) assert.ok(t.doc, `${b.id} ${t.chu}: thiếu cách đọc`); }
  }
});

test('5 câu hỏi: một đáp án đúng, lựa chọn khác nhau, lời giải tiếng Việt', () => {
  for (const b of TAT_CA) {
    assert.equal(b.cauHoi.length, 5, b.id);
    assert.deepEqual(b.cauHoi.map((q) => q.id), ['q1', 'q2', 'q3', 'q4', 'q5'], b.id);
    for (const q of b.cauHoi) {
      const o = `${b.id} ${q.id}`;
      assert.match(q.explanation ?? '', VIET, `${o}: lời giải phải có tiếng Việt`);
      if (q.kind === 'open') { assert.ok(q.sampleAnswer, o); continue; }
      assert.equal(new Set(q.options!.map((x) => x.trim().toLowerCase())).size, 4, o);
      assert.ok(Number.isInteger(q.correctIndex) && q.correctIndex! >= 0 && q.correctIndex! < 4, o);
    }
  }
});

test('đáp án đúng không lộ vì dài nhất hay vì đứng một chỗ', () => {
  for (const nn of CAC_TIENG as NnDoc[]) {
    const cho = [0, 0, 0, 0];
    for (const b of KHO[nn]) {
      let lo = 0;
      for (const q of b.cauHoi) if (q.kind === 'mc') {
        const dai = q.options!.map((x) => boDocTrang(x).length);
        if (dai.every((d, i) => i === q.correctIndex || d < dai[q.correctIndex!]!)) lo++;
        cho[q.correctIndex!]!++;
      }
      assert.ok(lo <= 2, `${b.id}: ${lo} câu có đáp án đúng dài nhất`);
    }
    const tong = cho.reduce((a, c) => a + c);
    assert.ok(cho.every((c) => c / tong > 0.15 && c / tong < 0.35), `${nn}: ${cho}`);
  }
});

test('Nhật: mọi chữ Hán có furigana viết bằng kana', () => {
  for (const b of KHO.ja) for (const s of [...b.doan.flat().map((c) => c.t), ...b.cauHoi.filter((q) => q.prompt.includes('|')).flatMap((q) => [q.prompt, ...(q.options ?? [])])]) for (const m of tachDoc(s)) {
    if (m.doc) assert.match(m.doc, /^[ぁ-んァ-ヶー]+$/, `${b.id}: ${m.chu}`); else assert.ok(!HAN.test(m.chu), `${b.id}: "${m.chu}" thiếu furigana`);
  }
});

test('Trung: mọi chữ có pinyin, số âm tiết khớp số chữ', () => {
  const thuong = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀́̄̌]/g, '').normalize('NFC');
  const am = new Set<string>(['r']);
  for (const w of JSON.parse(readFileSync(path.join(THU_MUC, '../chuan/zh/hsk30-tu.json'), 'utf8')).tu as { py: string }[]) for (const x of thuong(w.py).split(/[^a-zü]+/)) if (x) am.add(x);
  const dem = (s: string, n: number): boolean => (n === 0 ? s === '' : [1, 2, 3, 4, 5, 6].some((k) => k <= s.length && am.has(s.slice(0, k)) && dem(s.slice(k), n - 1)));
  for (const b of KHO.zh) for (const s of [...b.doan.flat().map((c) => c.t), ...b.cauHoi.filter((q) => q.prompt.includes('|')).flatMap((q) => [q.prompt, ...(q.options ?? [])])]) for (const m of tachDoc(s)) {
    if (m.doc) assert.ok(dem(thuong(m.doc).replace(/['’\s]/g, ''), [...m.chu].length), `${b.id}: ${m.chu} ${m.doc}`); else assert.ok(!HAN.test(m.chu), `${b.id}: "${m.chu}" thiếu pinyin`);
  }
});

test('bài cũ nào đổi chữ gốc cũng phải ghi lý do ở `sua`; không còn dấu ngoặc của bản nháp', () => {
  for (const b of TAT_CA) {
    for (const s of [...b.doan.flat().flatMap((c) => [c.t, c.v]), ...b.cauHoi.flatMap((q) => [q.prompt, q.explanation, ...(q.options ?? [])]), ...b.tuVung.map((t) => t.nghia)]) assert.doesNotMatch(s, /[[\]]|\|\||[a-z]\d_/, `${b.id}: ${s}`);
    if (b.cu && !b.sua) assert.equal(bamChu(b), chuGoc[b.nn][b.tua], `${b.id}: chữ khác bản đang chạy mà không ghi lý do`);
  }
});

/** Chép cách app iOS đổi HTML ra chữ (Shared/NgonNgu/ChuHTML.swift: `doan` + `goThe`), phần dùng tới ở bài đọc. */
const appHien = (html: string) => html.split('</p>').map((k) => k.replaceAll('<p>', '').trim()).filter(Boolean).map((k) => k.replace(/<[^>]+>/g, '')
  .replaceAll('&nbsp;', ' ').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&'));
test('app chỉ in content và translation: hai cột không có ngoặc cách đọc, app hiện đúng chữ trơn', () => {
  for (const b of TAT_CA) {
    const d = goiBai(b), noi = b.nn === 'en' ? ' ' : '';
    for (const s of [d.title, d.content, d.translation]) assert.doesNotMatch(s, /\{[^|{}]+\|[^|{}]+\}/, b.id);
    assert.deepEqual(appHien(d.content), b.doan.map((x) => x.map((c) => boDocTrang(c.t)).join(noi)), b.id);
    assert.deepEqual(appHien(d.translation), b.doan.map((x) => x.map((c) => c.v).join(' ')), b.id);
  }
});

test('đóng gói rồi trang mở ra đúng như bản soạn', () => {
  for (const b of TAT_CA) {
    const d = goiBai(b);
    assert.ok(d.title.length <= 255 && d.level.length <= 20);
    const mo = moBai(d, b.nn);
    assert.equal(mo.tuaViet, b.tuaViet, b.id);
    assert.deepEqual(mo.doan.map((x) => x.cau.map((c) => [c.goc.trim(), c.viet])), b.doan.map((x) => x.map((c) => [c.t, c.v])), b.id);
    assert.deepEqual(mo.tuVung, b.tuVung, b.id);
    assert.equal(mo.coCachDoc, b.nn !== 'en', b.id);
    assert.equal(htmlThanhDoan(d.translation).length, b.doan.length, b.id);
    assert.deepEqual(dauCua(d.content), bamDong(d), b.id);
  }
});

test('nạp lại không ghi gì; bài sửa tay không bị đè; câu hỏi AI thêm được giữ', () => {
  const b = KHO.ja.find((x) => x.cu)!, moi = goiBai(b);
  const cu = { level: null, content: '<p>原文。</p>', translation: null, questions: null };
  const banGoc = bamDong(cu);
  assert.equal(quyetDinh(undefined, moi, undefined).viec, 'them');
  const lan1 = quyetDinh(cu, moi, banGoc);
  assert.deepEqual([lan1.viec, Object.keys(lan1.data).sort()], ['sua', ['content', 'level', 'questions', 'translation']]);
  // jsonb trả về khoá đảo thứ tự
  const dao = (moi.questions as Hoi[]).map((q) => Object.fromEntries(Object.entries(q).reverse()));
  const sauNap = { ...cu, ...lan1.data, questions: dao };
  assert.equal(quyetDinh(sauNap, moi, banGoc).viec, 'giong');
  // bản soạn mới hơn ⇒ vẫn cập nhật được nhờ dấu
  const moi2 = goiBai({ ...b, gioiThieu: `${b.gioiThieu} Thêm.` });
  assert.deepEqual(Object.keys(quyetDinh(sauNap, moi2, banGoc).data).sort(), ['content', 'level', 'translation']);
  // chỉ câu hỏi đổi ⇒ dấu mới phải khớp cho lượt sau
  const moi3 = goiBai({ ...b, cauHoi: b.cauHoi.map((q, i) => (i ? q : { ...q, explanation: 'Lời giải mới' })) });
  const q3 = quyetDinh(sauNap, moi3, banGoc);
  assert.deepEqual([q3.viec, quyetDinh({ ...sauNap, ...q3.data }, moi3, banGoc).viec, dauCua(q3.data.content)], ['sua', 'giong', bamDong(moi3)]);
  // người sửa chữ trong bài
  const tay = { ...sauNap, content: sauNap.content.replace('<p>', '<p>x') };
  assert.deepEqual([quyetDinh(tay, moi2, banGoc).viec, quyetDinh(tay, moi2, banGoc, true).viec], ['boQua', 'sua']);
  // AI thêm câu hỏi ⇒ giữ, phần bài vẫn cập nhật, và lượt sau vẫn giữ
  const them = { ...sauNap, questions: [...dao, { id: 'ai1' }] };
  const q4 = quyetDinh(them, moi2, banGoc);
  assert.ok(q4.viec === 'sua' && q4.giuHoi && !('questions' in q4.data));
  assert.equal(quyetDinh({ ...them, ...q4.data }, moi2, banGoc).viec, 'boQua');
});

test('seed tiếng Anh lúc deploy không đè bài đã soạn lại', () => {
  const soanLai = new Set(KHO.en.map((b) => b.tua));
  assert.equal(seedDuocGhi('My Family', true, soanLai), false);
  assert.equal(seedDuocGhi('My Family', false, soanLai), true);
  assert.equal(seedDuocGhi('Another Text', true, soanLai), true);
  const src = readFileSync(path.join(THU_MUC, '../../../scripts/my-language-en-seed.mjs'), 'utf8');
  assert.ok(src.indexOf('seedDuocGhi(r.title') < src.indexOf('langReadingArticle.update('));
});
