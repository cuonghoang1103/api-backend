/**
 * Phần tiếng Anh của dữ liệu máy chủ (chu/noiDung), câu khuôn nhận xét tuần (chu/nhanXet.ts), tiêu đề tab, trang app và trang linh vật.
 *   npx tsx --test frontend/src/app/language/chu/noiDung.test.ts        (chạy từ gốc repo)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { chuVietLot, coDauViet } from '../../../../../scripts/chu-viet-khong-dau.mjs';
import { SUA, ghiChuMoi } from '../../../../../scripts/ctlanguage/sua-bang-chu-en.mjs';
import { BANG as CHU_CAI } from './noiDung/chuCai';
import { BANG as CHUYEN_NGANH } from './noiDung/chuyenNganh';
import { BANG as HOI_THOAI } from './noiDung/hoiThoai';
import { BANG as NGU_PHAP } from './noiDung/nguPhap';
import { BANG as NHOM_NGHE } from './noiDung/nhomNghe';
import { BANG as PODCAST } from './noiDung/podcast';
import { cauNhanXet } from './nhanXet';
import { tenNoiDung } from './tenNoiDung';
import { tieuDeTabEn } from '../tieuDeTabEn';
import { CTLANGUAGE_SITE as SITE_VI } from '../app/site';
import { CTLANGUAGE_SITE_EN as SITE_EN } from '../app/site.en';
import { CHU as LINH_VAT, TEN_EN } from '../linh-vat/chu';

/** Chữ chỉ tiếng Việt mới có. Pinyin (má, hǎo, běi) dùng chung dấu sắc, huyền với tiếng Việt nên bảng có pinyin chỉ xét các chữ này. */
const CHI_VIET = /[ăâđêôơưạảãậấầẩẫặắằẳẵẹẻẽệếềểễịỉĩọỏõộốồổỗợớờởỡụủũựứừửữỵỷỹỳ]/i;
/** Tên riêng giữ dấu: ngày Tết, tên người làm app. */
const viet = (goc: string, coPinyin = false) => { const s = goc.replace(/Tết|Hoàng Nghĩa Cường/g, ' '); return (coPinyin ? CHI_VIET.test(s) : coDauViet(s)) || (chuVietLot(s) as string[]).length > 0; };

test('bảng nội dung: câu gốc là tiếng Việt, bản EN sạch chữ Việt', () => {
  for (const [ten, b, soMuc, coAm] of [['chuCai', CHU_CAI, 270, true], ['chuyenNganh', CHUYEN_NGANH, 292, true], ['hoiThoai', HOI_THOAI, 157, true], ['nguPhap', NGU_PHAP, 1166, true], ['nhomNghe', NHOM_NGHE, 720, false], ['podcast', PODCAST, 238, true]] as const) {
    assert.equal(Object.keys(b).length, soMuc, ten);
    for (const [v, e] of Object.entries(b)) {
      assert.ok(e.trim() && !viet(e, coAm), `${ten}: ${e}`);
      assert.doesNotMatch(e, /\uFFFD|undefined| {2,}|\{\w+\}/, e);
      assert.equal(v, v.normalize('NFC')); assert.equal(e, e.normalize('NFC'));
    }
  }
});

test('ba mẹo đọc vừa sửa: nguồn seed đã đúng, câu mới có bản tiếng Anh giống câu cũ (BANGCHUEN3012)', () => {
  const seed = readFileSync('prisma/seed.en-extra.ts', 'utf8');
  for (const s of SUA) {
    const cu = Object.keys(CHU_CAI).filter((k) => k.includes(s.tu));
    assert.equal(cu.length, 1, s.character);
    const moi = ghiChuMoi(cu[0], s) as string | null;
    assert.ok(moi && seed.includes(moi) && !seed.includes(s.tu), s.character);
    assert.equal(CHU_CAI[moi], CHU_CAI[cu[0]!]);
    assert.equal(ghiChuMoi(moi, s), null);
  }
});

test('tra bảng riêng của trang trước bảng chung; tên ghép theo từng mảnh', () => {
  const nd = (s: string) => tenNoiDung(s, 'en', CHUYEN_NGANH);
  assert.equal(nd('CSI104/CSI106 · 1. Dữ liệu và máy tính'), 'CSI104/CSI106 · 1. Data and computers');
  assert.equal(nd('Chuyên ngành · CSI104/CSI106 · 1. Dữ liệu và máy tính · 2'), 'Work vocabulary · CSI104/CSI106 · 1. Data and computers · 2');
  assert.equal(nd('SEP490 · Đồ án tốt nghiệp'), 'SEP490 · Capstone project');
  assert.equal(nd('CSI104 · 9. Phần chưa dịch'), 'CSI104 · 9. Phần chưa dịch');
  assert.equal(tenNoiDung('Năm đầu tiên xa nhà', 'vi', PODCAST), 'Năm đầu tiên xa nhà');
  assert.equal(tenNoiDung('Colors — Màu sắc', 'en', NGU_PHAP), 'Colors');
});

test('nhận xét tuần: mọi câu khuôn của máy chủ có bản tiếng Anh', () => {
  const nguon = readFileSync('src/services/ielts/nhanXetTuanThuan.ts', 'utf8');
  const doan = nguon.slice(nguon.indexOf('export function chonDiemYeu'), nguon.indexOf('export function soLieuGon'));
  assert.ok(doan.length > 5000);
  // Thay từng ${…} bằng một số rồi thử dịch.
  const gia = (s: string) => s.replace(/\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '7');
  const ds: string[] = [];
  for (const m of doan.matchAll(/(?:tieuDe|cau|nhan): (?:s\.xepLop \? )?(`[^`]*`|'[^']*')(?: : ('[^']*'))?/g)) for (const x of [m[1], m[2]]) if (x) ds.push(gia(x.slice(1, -1)));
  const cachSua = /const CACH_SUA[^{]*\{([\s\S]*?)\n\};/.exec(nguon)?.[1] ?? '';
  for (const m of cachSua.matchAll(/: '([^']+)'/g)) ds.push(m[1]);
  for (const m of (/const LY_DO_TEN[^{]*\{([\s\S]*?)\n\};/.exec(nguon)?.[1] ?? '').matchAll(/: '([^']+)'/g)) ds.push(m[1]);
  assert.ok(ds.length > 50, `rút được ${ds.length} câu`);
  // Câu này nối thêm chuỗi ngày hoặc dấu chấm ở dòng dưới.
  const sot = ds.map((s) => (s === 'Học đều 7/7 ngày' ? `${s}.` : s)).filter((s) => coDauViet(s) && viet(cauNhanXet(s, 'en')));
  assert.deepEqual(sot, []);
});

test('nhận xét tuần: bằng chứng ghép, tổng quan, số ít số nhiều; lời model viết thì giữ nguyên', () => {
  const e = (s: string) => cauNhanXet(s, 'en');
  assert.equal(e('3 câu sai dạng "True / False / Not Given" trong tuần, cộng dồn 5 lần sai (tính cả lần làm lại).'), '3 wrong answers of type “True / False / Not Given” this week, 5 mistakes in all (retries included).');
  assert.equal(e('1 câu sai dạng "Khác" trong tuần, cộng dồn 1 lần sai (tính cả lần làm lại).'), '1 wrong answer of type “Other” this week, 1 mistake in all (retries included).');
  assert.equal(e('Reading band 5.5, thấp hơn Listening (6.5) 1 band.'), 'Reading is at band 5.5, 1 below Listening (6.5).');
  assert.equal(e('GRA trung bình 5.5 qua 2 bài Writing, thấp nhất trong 4 tiêu chí (band Writing 6).'), 'GRA averages 5.5 over 2 Writing answers, the lowest of 4 criteria (Writing band 6).');
  assert.equal(e('P trung bình 5 qua 1 lượt Speaking; điểm phát âm Azure trung bình 61/100.'), 'P averages 5 over 1 Speaking test; average Azure pronunciation score 61/100.');
  assert.equal(e('Chỉ 2/7 ngày có học (tuần trước 4/7).'), 'You studied on only 2 of 7 days (last week 4/7).');
  assert.equal(e('Bài tập "Quiz 1" (IELTS Tập 2, Ngày 1) đạt 55%; tuần này có 2 bài tập dưới 70%.'), 'You scored 55% on “Quiz 1” (IELTS Book 2, Day 1); exercises below 70% this week: 2.');
  assert.equal(e('Sửa điểm yếu: Dạng câu "Matching headings" (Reading) — Mở Sổ lỗi'), 'Fix a weak spot: Question type “Matching headings” (Reading) — Open the mistake log');
  assert.equal(e('Sửa điểm yếu: Writing — Lexical Resource — Viết lại một bài ở phòng thi máy'), 'Fix a weak spot: Writing — Lexical Resource — Rewrite an essay in the test room');
  assert.equal(e('IELTS Tập 2 — Ngày 4'), 'IELTS Book 2 — Day 4');
  assert.equal(e('Lỗi lặp lại: nhầm NOT GIVEN với FALSE/NO'), 'Repeated mistake: mixed up NOT GIVEN and FALSE/NO');
  assert.equal(e('Tuần 30/11–06/12: học 5/7 ngày, khoảng 234 phút, xong 3 bài IELTS Tập 2, 1 bài Tiếng Anh giao tiếp, 1 lượt thi máy. Ưu tiên tuần sau: Học chưa đều.'), '30/11–06/12: studied 5 of 7 days, about 234 minutes, 3 lessons of IELTS Book 2, 1 lesson of Everyday English, 1 computer test. First priority next week: Irregular study days.');
  assert.equal(e('Tuần 30/11–06/12: học 1/7 ngày, khoảng 20 phút.'), '30/11–06/12: studied 1 of 7 days, about 20 minutes.');
  const ai = 'Tuần này bạn học đều hơn hẳn, nhưng Reading vẫn kéo band xuống.';
  assert.equal(e(ai), ai);
  assert.equal(cauNhanXet('Mở Sổ lỗi', 'vi'), 'Mở Sổ lỗi');
});

test('tiêu đề tab: trang nào của /language cũng có tên tiếng Anh', () => {
  const G = 'frontend/src/app/language/';
  const thu: string[] = ['/language', '/language/notebook', '/language/linh-vat', '/language/app'];
  for (const d of readdirSync(`${G}app`, { withFileTypes: true })) if (d.isDirectory()) thu.push(`/language/app/${d.name}`);
  const cuaTieng: Record<string, string> = { dekiru: 'ja', jp: 'ja', ch: 'zh' };
  for (const d of readdirSync(`${G}[code]`, { withFileTypes: true })) if (d.isDirectory()) thu.push(`/language/${cuaTieng[d.name] ?? 'en'}/${d.name}`);
  for (const d of readdirSync(`${G}[code]/ielts`, { withFileTypes: true })) if (d.isDirectory() && existsSync(`${G}[code]/ielts/${d.name}/page.tsx`)) thu.push(`/language/en/ielts/${d.name}`);
  assert.ok(thu.length > 40);
  const goc = tieuDeTabEn('/language/en/ielts');
  for (const p of thu) {
    const t = tieuDeTabEn(p);
    assert.ok(t && !viet(t), `${p}: ${t}`);
    if (p.startsWith('/language/en/ielts/')) assert.notEqual(t, goc, p);
  }
  assert.equal(tieuDeTabEn('/language/ja/vocab'), 'Vocabulary · Japanese');
  assert.equal(tieuDeTabEn('/language/zh/podcast/zh-01'), 'Podcasts · Chinese');
  assert.equal(tieuDeTabEn('/language/ja'), 'Learn Japanese');
  assert.equal(tieuDeTabEn('/courses/linux-bash'), undefined);
});

/** Mọi chuỗi của một object, kèm đường dẫn. */
const trai = (x: unknown, p = ''): [string, string][] => (typeof x === 'string' ? [[p, x]] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => trai(v, `${p}.${k}`)) : []);

test('trang app CT Language: bản tiếng Anh cùng khung, cùng ảnh và đường dẫn với bản tiếng Việt', () => {
  const vi = trai(SITE_VI), en = new Map(trai(SITE_EN));
  for (const [p, s] of vi) assert.ok(en.has(p), `thiếu ${p}: ${s}`);
  assert.equal(en.size, vi.length + 1, 'chỉ thêm trường nn');
  for (const [p, s] of en) {
    if (/\.(?:anh|anhIpad|href|icon|emoji|id|mau2?|goc|email|appStoreId|nhanDan\.\d)$/.test(p)) assert.equal(s, new Map(vi).get(p), p);
    else assert.ok(!viet(s), `${p}: ${s}`);
  }
  // Giá, số câu, số tập là một.
  const so = (x: unknown) => trai(x).flatMap(([, s]) => s.replace(/(\d)[.,](\d)/g, '$1$2').match(/\d{2,}/g) ?? []).sort().join(' ');
  assert.equal(so(SITE_EN.pro), so(SITE_VI.pro));
  assert.equal(so(SITE_EN.conSo), so(SITE_VI.conSo));
  assert.equal(so(SITE_EN.hoiDap), so(SITE_VI.hoiDap));
});

test('trang linh vật: đủ chữ tiếng Anh', () => {
  assert.deepEqual(Object.keys(LINH_VAT.en).sort(), Object.keys(LINH_VAT.vi).sort());
  for (const [p, s] of trai(TEN_EN)) assert.ok(!viet(s), `${p}: ${s}`);
  for (const [k, x] of Object.entries(LINH_VAT.en)) { const s = typeof x === 'function' ? String((x as (...a: never[]) => string)(...([2, 3] as never[]))) : x; assert.ok(s.trim() && !viet(s), `${k}: ${s}`); }
});
