/**
 * Giữ hai thứ tiếng của khung khoá học đủ và sạch (23/12/2026). Chạy từ gốc repo:
 *   npx tsx --test frontend/src/components/sach-hoc/chu/chu.test.ts
 * 1. Từ điển: hai bảng cùng khoá, bản EN không sót chữ Việt (có dấu, không dấu), không ký tự lỗi.
 * 2. Mã nguồn: ngoài từ điển và danh sách cho phép, không còn chữ Việt viết thẳng trong chuỗi hay JSX.
 * 3. Bảng tra theo nguyên văn (ChiaDongTu, lời chấm câu, tên nhóm) không thiếu dòng nào của dữ liệu.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { CHU as CHUNG } from './chung';
import { CHU as NHAT } from './nhat';
import { CHU as GOI } from './goi';
import { CHU as TU } from '../../../app/language/[code]/ch/tu/chu';
import { CHU as GA } from '../../../app/language/[code]/dekiru/ga/chu';
import { CHIA_EN, dichChia } from './chiaEn';
import { MEO_EN } from './meoKanaEn';
import { khoaTheoNgonNgu } from './khoa';
import { MEO } from '../nhat/kanaData';
import { defineCourse } from '../course';
import { MANIFEST as MUC_JA } from '../../../app/language/[code]/dekiru/bai/manifest';
import { MANIFEST as MUC_ZH } from '../../../app/language/[code]/ch/bai/manifest';
import { OUTLINE } from '../../../app/language/[code]/dekiru/tenBai';
import { NHOM_HOC_DEKIRU, ganNhomHocDekiru } from '../../../app/language/[code]/dekiru/nhomHoc';
import { videoLoTrinh } from '../../../app/language/[code]/dekiru/videoLoTrinh';
import { DEKIRU_EN } from '../../../app/language/[code]/dekiru/tenEn';
import { CH_EN } from '../../../app/language/[code]/ch/tenEn';
import { GHEP, KHOI } from '../../../app/language/[code]/ch/tu/chuTu';

/* Nằm ngoài frontend/: ảnh Docker của web không có tệp này mà `next build` vẫn soát kiểu tệp test ⇒ nạp lúc chạy, không import tĩnh. */
const { chuVietLot, coDauViet, giongHet } = createRequire(`${process.cwd()}/x.js`)('./scripts/chu-viet-khong-dau.mjs') as {
  chuVietLot: (s: string) => string[]; coDauViet: (s: string) => boolean; giongHet: (a: unknown, b: unknown) => { duong: string; chu: string; nghi: boolean }[];
};

const G = 'frontend/src/';
const TU_DIEN = { chung: CHUNG, nhat: NHAT, goi: GOI, tu: TU, ga: GA };
/** Chữ Việt đứng trong câu tiếng Anh một cách có chủ ý: tên giọng đọc, ví dụ gõ nghĩa tiếng Việt, thứ Năm (Thu). */
const DUOC = /Khánh Linh|Cường|phía bắc|^Thu$/;
/** Âm Hán ngữ (pinyin) mang dấu giống chữ Việt. */
const PINYIN = /(?:sound )[a-zà-ỹěǎǐǔǚ]+/g;

/** Mọi chữ của một bảng: hàm thì gọi thử với vài bộ tham số. */
function trai(x: unknown, duong: string, ra: [string, string][]) {
  if (typeof x === 'string') ra.push([duong, x]);
  else if (typeof x === 'function') {
    for (const n of [1, 2]) for (const b of [true, false]) {
      const f = x as (...a: unknown[]) => unknown;
      const loai = ['en', 'ja', 'zh', 'S', 'video', { ans: [null, 1], co: [b] }];
      for (const dau of [n, 'X', b, ...loai]) {
        try { trai(f(dau, n, n, n, n, n, n, n), duong, ra); } catch { /* bộ tham số này không hợp hàm */ }
        try { trai(f('2026-12-21', 'X', b, n), duong, ra); trai(f(dau, 'X', b, n), duong, ra); trai(f(n, b, n), duong, ra); } catch { /* như trên */ }
      }
    }
  } else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) trai(v, duong ? `${duong}.${k}` : k, ra);
}
const khoa = (x: unknown): string[] => (x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => [k, ...khoa(v).map((y) => `${k}.${y}`)]) : []);
/** Bảng tra chỉ có ở bản EN (bản VI là {} vì chữ gốc đã là tiếng Việt). */
const CHI_EN = /^(?:ghiCham|nhomHan|phanBai0|nghiaChu)\b/;

test('từ điển: hai bảng cùng khoá', () => {
  for (const [ten, c] of Object.entries(TU_DIEN)) {
    const vi = khoa(c.vi).filter((k) => !CHI_EN.test(k)).sort(), en = khoa(c.en).filter((k) => !CHI_EN.test(k)).sort();
    assert.deepEqual(en, vi, ten);
  }
});

test('từ điển: bản tiếng Anh không sót chữ Việt, không ký tự lỗi', () => {
  const loi: string[] = [];
  let dem = 0;
  for (const [ten, c] of Object.entries(TU_DIEN)) {
    const ds: [string, string][] = [];
    trai(c.en, '', ds);
    for (const [k, s] of ds) {
      dem += 1;
      const t = s.replace(DUOC, ' ').replace(PINYIN, ' ');
      if (coDauViet(t) || chuVietLot(t).length) loi.push(`${ten}.${k}: ${s}`);
      if (/\uFFFD|Ã.|â€/.test(s) || s !== s.normalize('NFC')) loi.push(`ký tự lỗi ${ten}.${k}: ${s}`);
    }
    const vi: [string, string][] = [];
    trai(c.vi, '', vi);
    for (const [k, s] of vi) if (/\uFFFD|Ã.|â€/.test(s) || s !== s.normalize('NFC')) loi.push(`ký tự lỗi vi ${ten}.${k}: ${s}`);
    for (const g of giongHet(c.vi, c.en)) if (g.nghi) loi.push(`chưa dịch ${ten}.${g.duong}: ${g.chu}`);
  }
  assert.deepEqual([...new Set(loi)], []);
  assert.ok(dem > 900, `chỉ đọc được ${dem} câu`);
});

test('số ít, số nhiều', () => {
  assert.equal(CHUNG.en.phut(19), '19 min');
  assert.equal(CHUNG.en.soMuc(1), '1 section');
  assert.equal(CHUNG.en.soMuc(2), '2 sections');
  assert.equal(CHUNG.en.gomCo(1, 40, 0, 2, 30), '1 grammar point, 40 words and phrases, 2 exercises. About 30 min.');
  assert.equal(CHUNG.vi.gomCo(1, 40, 0, 2, 30), '1 điểm ngữ pháp, 40 từ và cụm từ, 2 bài tập. Khoảng 30 phút.');
  assert.equal(CHUNG.vi.ngay('2026-12-23'), 'T4, 23/12');
  assert.equal(CHUNG.en.ngay('2026-12-23'), 'Wed, 23 Dec');
});

/* ── Quét mã nguồn ── */

const di = (d: string): string[] => readdirSync(G + d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? di(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []));
/** Tệp chứa dữ liệu bài, từ điển, hoặc hàm thuần trên dữ liệu tiếng Việt. */
const BO_TEP = /\.test\.ts$|\/chu\/|\/bai\/|\/data\.ts$|\/(?:chu|tenBai|tenEn|videos|videoYt|videoLoTrinh|nhom|nhomHoc|layout)\.tsx?$/;
/** Chữ Việt được phép còn trong mã, kèm lý do. */
const CHO_PHEP: [RegExp, RegExp, string][] = [
  [/course\.ts$/, /./, 'lessonText: bối cảnh gửi cho AI; DEFAULT_LABEL: bản tiếng Việt, bản EN ở chu/khoa.ts'],
  [/manifest\.ts$/, /Nghe chép đánh vần/, 'tên bài tập sinh vào manifest'],
  [/lichHoc\.ts$/, /^(?:T[2-7]|CN|Thu)$|Buổi|Mở bài học|Đến giờ học/, 'bản tiếng Việt mặc định của tệp lịch'],
  [/lichSuGiaSu\.ts$/, /bị gián đoạn/, 'chuỗi đã lưu trên máy người học, hiện ra qua cx.gianDoan'],
  [/vo\/(?:chiaTrang|chuTrung|chuBoSung)\.ts$/, /./, 'tên trang mặc định tiếng Việt và phép so chữ trong dữ liệu bài'],
  [/khungCanh\.ts$|NutKhungCanh\.tsx$/, /./, 'có sẵn hai thứ tiếng'],
  [/GiaSu\.tsx$/, /^(?:Giải thích lại|Cho thêm 3|Ra 3 câu)/, 'lời gửi cho AI'],
  [/Blocks\.tsx$/, /^Câu tiếng Việt: /, 'lời gửi cho AI'],
  [/CoursePage\.tsx$/, /^Buổi/, 'lời gửi cho AI'],
  [/CoursePage\.tsx$/, /^hàn$/, 'pinyin trên nút'],
  [/khoiTrung\.tsx$|Blocks2\.tsx$/, /^Giám khảo$/, 'tên người nói, dùng để chọn con dấu'],
  [/VideoBai\.tsx$/, /không khớp tiêu đề nào/, 'cảnh báo cho người soạn, chỉ ở bản dev'],
  [/goi\/(?:chu|TongKetBuoi|ChonNoiDung)\.tsx?$/, /./, 'có sẵn hai thứ tiếng'],
  [/goi\/TheSuaLoi\.tsx$/, /./, 'nội dung ghi vào sổ ôn trên máy chủ'],
  [/nhat\/(?:chia|chamCau|deThiThuan|nganHangThuan|kanaData)\.ts$/, /./, 'dữ liệu và lời chấm tiếng Việt, bản EN ở chu/chiaEn.ts, chu/nhat.ts'],
  [/nhat\/ChiaDongTu\.tsx$/, /./, 'dữ liệu trang tra cứu, hiện qua dich(): xem phép kiểm bên dưới'],
  [/nhat\/OnTapThe\.tsx$/, /^Chữ Hán của lớp/, 'tên nhóm trong dữ liệu thẻ, hiện qua cx.nhomHan'],
  [/nhat\/ThiNoiAi\.tsx$/, /^Thẻ:/, 'lời gửi cho AI'],
  [/ch\/tu\/(?:chuTu|thanh)\.ts$/, /./, 'dữ liệu chữ, bản EN ở ch/tu/chu.ts'],
  [/dekiru\/(?:sach-goc\/.*)?page\.tsx$|ch\/page\.tsx$/, /./, 'có sẵn hai thứ tiếng'],
];
/** Chuỗi máy: lớp CSS, khoá, đường dẫn. */
const MAY = /^[a-z0-9][\w:./#?=&-]*$/;

test('mã nguồn: không còn chữ Việt viết thẳng ngoài từ điển', () => {
  const tep = ['components/sach-hoc', 'app/language/[code]/dekiru', 'app/language/[code]/ch'].flatMap(di).filter((f) => !BO_TEP.test(f));
  assert.ok(tep.length > 60, `chỉ thấy ${tep.length} tệp`);
  const loi: string[] = [];
  for (const f of tep) {
    const sf = ts.createSourceFile(f, readFileSync(G + f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const phep = CHO_PHEP.filter(([r]) => r.test(f)).map(([, r]) => r);
    const xet = (n: ts.Node, tho: string, jsx: boolean) => {
      const s = tho.replace(/\s+/g, ' ').trim();
      if (!s || (!jsx && MAY.test(s)) || phep.some((r) => r.test(s))) return;
      if (coDauViet(s) || ((jsx || /\s|^\p{Lu}/u.test(s)) && chuVietLot(s).length)) loi.push(`${f}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1} ${s.slice(0, 80)}`);
    };
    (function duyet(n: ts.Node) {
      if (ts.isImportDeclaration(n)) return;
      if (ts.isJsxText(n)) xet(n, n.text, true);
      else if (ts.isStringLiteralLike(n)) xet(n, n.text, false);
      else if (ts.isTemplateExpression(n)) xet(n, [n.head.text, ...n.templateSpans.map((x) => x.literal.text)].join(' '), false);
      ts.forEachChild(n, duyet);
    })(sf);
  }
  assert.deepEqual(loi, []);
});

/* ── Bảng tra theo nguyên văn ── */

const chuoiCua = (f: string) => {
  const ra: string[] = [];
  const sf = ts.createSourceFile(f, readFileSync(G + f, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  (function duyet(n: ts.Node) { if (ts.isStringLiteralLike(n) && coDauViet(n.text)) ra.push(n.text); ts.forEachChild(n, duyet); })(sf);
  return ra;
};

test('trang chia động từ: câu nào cũng có bản tiếng Anh', () => {
  const thieu = ['components/sach-hoc/nhat/ChiaDongTu.tsx', 'components/sach-hoc/nhat/chia.ts'].flatMap(chuoiCua).filter((s) => !CHIA_EN[s]);
  assert.deepEqual(thieu, []);
  // Nghĩa một âm tiết không dấu ("to", "leo", "bay", "xa") không lọt phép tìm dấu ⇒ quét thẳng danh sách từ.
  for (const m of readFileSync(`${G}components/sach-hoc/nhat/chia.ts`, 'utf8').matchAll(/\b[VA]\('[^']+', '([^']+)', /g)) assert.ok(CHIA_EN[m[1]], m[1]);
  for (const s of Object.values(CHIA_EN)) assert.ok(!coDauViet(s) && !chuVietLot(s).length, s);
  assert.equal(dichChia('Đuôi く (không phải る) → luôn là nhóm I.'), 'Ends in く (not る) → always Group I.');
});

test('lời chấm câu, mẹo nhớ kana, khối chữ: đủ bản tiếng Anh', () => {
  const cham = chuoiCua('components/sach-hoc/nhat/chamCau.ts').filter((s) => /^(?:Bạn|Gần đúng)/.test(s));
  assert.ok(cham.length >= 4);
  for (const s of cham) assert.ok(NHAT.en.ghiCham[s], s);
  assert.deepEqual(Object.keys(MEO_EN), Object.keys(MEO));
  assert.deepEqual(Object.keys(TU.en.khoi).sort(), Object.keys(KHOI).sort());
  assert.deepEqual(Object.keys(TU.en.nghiaChu).sort(), Object.keys(GHEP).sort());
});

/* data.ts dùng bí danh `@/` mà node --test không hiểu ⇒ dựng lại khoá từ mục lục sinh sẵn; tên bài CH đọc thẳng từ mã nguồn. */
const TEN_CH = [...readFileSync(`${G}app/language/[code]/ch/data.ts`, 'utf8').matchAll(/\{ n: (\d+), title: '([^']+)' \}/g)].map((m) => ({ n: Number(m[1]), title: m[2] }));
const dung = (ten: { n: number; title: string }[], muc: typeof MUC_JA, kindEn: Record<string, string>, them = {}) => defineCourse({
  stage: 't', storageKey: 't', title: 'Khoá', backHref: '/', unit: 'Bài', badgeWord: 'Bài', shownNum: (n) => n - 1, voice: 'ja-nu', kindLabel: { review: 'Theo sách' }, kindEn, kindHue: {}, planContext: '',
  tutor: { name: 'Gia sư', mon: 'nhat' }, intro: { id: 'bat-dau', kind: 'intro', title: 'Bắt đầu tại đây', goal: 'Biết khoá học', minutes: 1, blocks: [{ t: 'p', text: 'Lời giảng' }] },
  days: ten.map(({ n, title }) => ({ n: n + 1, title, lessons: muc[n]?.lessons ?? [] })), manifest: Object.fromEntries(Object.entries(muc).map(([k, v]) => [Number(k) + 1, v])), ...them,
});
const DEKIRU = dung(OUTLINE, MUC_JA, { grammar: '文法 · Ngữ pháp', kanji: '漢字 · Chữ Hán', kana: 'ひらがな・カタカナ', review: '教科書 · Theo sách' }, { nhomHoc: { ds: NHOM_HOC_DEKIRU, gan: ganNhomHocDekiru }, videoLoTrinh });
const CH = dung(TEN_CH, MUC_ZH, { grammar: '语法 · Ngữ pháp', kanji: '汉字 · Chữ Hán', review: '复习 · Ôn tập' });

test('khoá theo ngôn ngữ: chỉ đổi tên, giữ mã, thứ tự và nội dung', () => {
  assert.equal(TEN_CH.length, 21);
  assert.equal(OUTLINE.length, 58);
  for (const [goc, en] of [[DEKIRU, DEKIRU_EN], [CH, CH_EN]] as const) {
    assert.equal(khoaTheoNgonNgu(goc, 'vi', en), goc);
    const k = khoaTheoNgonNgu(goc, 'en', en);
    assert.deepEqual(k.allLessons.map((l) => [l.id, l.kind, l.minutes, l.ready]), goc.allLessons.map((l) => [l.id, l.kind, l.minutes, l.ready]));
    assert.deepEqual(k.days.map((d) => d.n), goc.days.map((d) => d.n));
    assert.equal(k.stage, goc.stage);
    assert.equal(k.storageKey, goc.storageKey);
    assert.equal(k.intro.blocks, goc.intro.blocks);
    assert.equal(k.dayName(2), 'Lesson 1');
    assert.equal(k.dayOf(goc.days[1].lessons[0].id)?.title, k.days[1].title);
    for (const d of k.days) assert.ok(d.title && !coDauViet(d.title), `tên bài chưa có bản EN: ${d.title}`);
    for (const x of ['grammar', 'vocab', 'kanji', 'listening', 'review', 'homework'] as const) assert.ok(!coDauViet(k.label(x) + k.en(x)), k.en(x));
    for (const l of [k.intro, ...(k.ghim ? [k.ghim] : [])]) assert.ok(!coDauViet(l.title + l.goal), l.title);
    for (const n of k.nhomHoc?.ds ?? []) assert.ok(!coDauViet(n.ten + n.moTa), n.ten);
    for (const g of k.videoLoTrinh?.(k.days[5].lessons, 6) ?? []) assert.ok(!coDauViet(g.ten + g.mota), g.ten);
  }
});
