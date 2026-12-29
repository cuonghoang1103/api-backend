/**
 * Tên tiếng Anh của khoá IELTS (năm tập), Giao tiếp, Nền tảng A0, JP và các mục theo buổi của khoá Dekiru: đủ bài, sạch chữ Việt.
 *   npx tsx --test frontend/src/components/sach-hoc/chu/khoaAnh.test.ts
 * data.ts dùng bí danh `@/` mà node --test không hiểu ⇒ lấy mã bài từ mục lục sinh sẵn, bài viết thẳng thì đọc mã nguồn.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { KhoaEn } from './khoa';
import type { Lesson } from '../types';
import { MANIFEST as T1 } from '../../../app/language/[code]/ielts/ngay/manifest';
import { MANIFEST as T2 } from '../../../app/language/[code]/ielts/tap-2/ngay/manifest';
import { MANIFEST as T3 } from '../../../app/language/[code]/ielts/tap-3/ngay/manifest';
import { MANIFEST as T4 } from '../../../app/language/[code]/ielts/tap-4/ngay/manifest';
import { MANIFEST as T5 } from '../../../app/language/[code]/ielts/tap-5/ngay/manifest';
import { MANIFEST as GT } from '../../../app/language/[code]/giao-tiep/ngay/manifest';
import { MANIFEST as A0 } from '../../../app/language/[code]/nen-tang/ngay/manifest';
import { MANIFEST as JP } from '../../../app/language/[code]/jp/bai/manifest';
import { MANIFEST as JA } from '../../../app/language/[code]/dekiru/bai/manifest';
import { TEN_NGAY } from '../../../app/language/[code]/ielts/dia/tenNgay';
import { IELTS_T1_EN } from '../../../app/language/[code]/ielts/ten-en/tap1';
import { IELTS_T2_EN } from '../../../app/language/[code]/ielts/ten-en/tap2';
import { IELTS_T3_EN } from '../../../app/language/[code]/ielts/ten-en/tap3';
import { IELTS_T4_EN } from '../../../app/language/[code]/ielts/ten-en/tap4';
import { IELTS_T5_EN } from '../../../app/language/[code]/ielts/ten-en/tap5';
import { GIAO_TIEP_EN } from '../../../app/language/[code]/giao-tiep/tenEn';
import { MANIFEST as BC } from '../../../app/language/[code]/bac-cau/ngay/manifest';
import { BAC_CAU_EN } from '../../../app/language/[code]/bac-cau/tenEn';
import { MANIFEST as LH } from '../../../app/language/[code]/lenh-hop/ngay/manifest';
import { LENH_HOP_EN } from '../../../app/language/[code]/lenh-hop/tenEn';
import { MANIFEST as VL } from '../../../app/language/[code]/vlog/ngay/manifest';
import { VLOG_EN } from '../../../app/language/[code]/vlog/tenEn';
import { NEN_TANG_EN } from '../../../app/language/[code]/nen-tang/tenEn';
import { JP_EN } from '../../../app/language/[code]/jp/tenEn';
import { DEKIRU_EN } from '../../../app/language/[code]/dekiru/tenEn';

const { chuVietLot, coDauViet } = createRequire(`${process.cwd()}/x.js`)('./scripts/chu-viet-khong-dau.mjs') as { chuVietLot: (s: string) => string[]; coDauViet: (s: string) => boolean };
const xau = (s: string) => coDauViet(s) || chuVietLot(s).length > 0 || /\uFFFD|undefined| {2,}|^ | $/.test(s);

const G = 'frontend/src/app/language/[code]/';
type Muc = Record<number, { lessons: Lesson[] }>;
const KHOA: [tep: string, en: KhoaEn, muc: Muc, soNgay: number, soBai: number][] = [
  ['ielts/data.ts', IELTS_T1_EN, T1, 15, 63], ['ielts/tap-2/data.ts', IELTS_T2_EN, T2, 24, 99], ['ielts/tap-3/data.ts', IELTS_T3_EN, T3, 30, 125], ['ielts/tap-4/data.ts', IELTS_T4_EN, T4, 30, 125], ['ielts/tap-5/data.ts', IELTS_T5_EN, T5, 30, 125],
  ['giao-tiep/data.ts', GIAO_TIEP_EN, GT, 30, 125], ['nen-tang/data.ts', NEN_TANG_EN, A0, 28, 112],
  ['bac-cau/data.ts', BAC_CAU_EN, BC, 20, 80],
  ['vlog/data.ts', VLOG_EN, VL, 12, 48],
  // Đang soạn: số ngày và số bài là phần đã có.
  ['lenh-hop/data.ts', LENH_HOP_EN, LH, 4, 16],
];
const bai = (id: string, kind: Lesson['kind'], title: string) => ({ id, kind, title, goal: '', minutes: 1 }) as Lesson;

test('IELTS, Giao tiếp, Nền tảng: bài nào cũng có tên tiếng Anh, không bài nào trùng tên trong một khoá', () => {
  for (const [tep, en, muc, soNgay, soBai] of KHOA) {
    const nguon = readFileSync(G + tep, 'utf8');
    // Mở đầu, tra cứu và ngày viết thẳng trong data.ts.
    const thang = [...nguon.matchAll(/\n {0,4}id: '([\w-]+)',\s*kind: '(\w+)',\s*title: '([^']+)'/g)].map((m) => bai(m[1], m[2] as Lesson['kind'], m[3]));
    assert.ok(thang.length >= 1, `${tep}: không đọc được bài mở đầu`);
    const trongNgay = Object.values(muc).flatMap((d) => d.lessons), daCo = new Set(trongNgay.map((l) => l.id));
    const ds = [...trongNgay, ...thang.filter((l) => !daCo.has(l.id))];
    assert.equal(ds.filter((l) => /d\d+-/.test(l.id)).length, soBai, tep);
    const ten = new Set<string>();
    for (const l of ds) {
      const t = en.bai?.(l);
      assert.ok(t?.title && !xau(t.title), `${tep} ${l.id}: ${t?.title}`);
      assert.ok(!t.goal || !xau(t.goal), t.goal);
      assert.ok(!ten.has(t.title), `${tep}: trùng tên "${t.title}"`);
      ten.add(t.title);
    }
    const so = new Set(ds.map((l) => Number(/d(\d+)-/.exec(l.id)?.[1] ?? 0)));
    assert.equal(so.size - 1, soNgay, `${tep}: số ngày`);
    assert.ok(!xau(en.title + en.giaSu));
    // Nhãn các trang đi kèm khoá (links) và dải chọn tập.
    for (const m of nguon.matchAll(/\{ href: '[^']+', label: '((?:[^'\\]|\\.)*)' \}/g)) assert.ok(en.chuoi?.[m[1]], `${tep}: nhãn chưa dịch "${m[1]}"`);
    for (const [v, e] of Object.entries(en.chuoi ?? {})) assert.ok(!xau(e), `${v} ⇒ ${e}`);
  }
  for (const m of readFileSync(`${G}ielts/boTap.ts`, 'utf8').matchAll(/mota: '([^']+)'/g)) assert.ok(IELTS_T1_EN.chuoi?.[m[1]], m[1]);
});

test('IELTS: tên ngày lấy từ tên đĩa', () => {
  assert.equal(IELTS_T3_EN.ngay?.({ n: 4, lessons: [] }), 'Crime & Law');
  KHOA.slice(0, 5).forEach(([, en, , n], i) => { for (let d = 1; d <= n; d++) assert.equal(en.ngay?.({ n: d, lessons: [] }), TEN_NGAY[`sach${i + 1}`][d - 1][0]); });
});

test('khoá JP: đủ tên bài, kể cả bài chưa soạn; giữ nguyên chữ Nhật của tên gốc', () => {
  const ten = [...readFileSync(`${G}jp/data.ts`, 'utf8').matchAll(/\{ n: (\d+), title: '([^']+)' \}/g)].map((m) => ({ n: Number(m[1]), title: m[2] }));
  assert.equal(ten.length, 25);
  const nhat = (s: string) => (s.match(/[\u3041-\u30fa\u4e00-\u9fff]+/g) ?? []).join('|');
  for (const { n, title } of ten) {
    const e = JP_EN.ngay?.({ n: n + 1, title, lessons: [] });
    assert.ok(e && !xau(e), title);
    assert.equal(nhat(e), nhat(title), title);
    for (const l of (JP as Muc)[n]?.lessons ?? [bai(`b${n}-1`, 'conversation', title)]) { const t = JP_EN.bai?.(l)?.title; assert.ok(t && !xau(t), l.id); assert.equal(nhat(t), nhat(l.title), l.id); }
  }
});

test('khoá Dekiru: slot, buổi, slide, đề thử, kho từ đều có tên tiếng Anh, giữ biểu tượng', () => {
  const ds = Object.values(JA as Muc).flatMap((d) => d.lessons);
  assert.ok(ds.length > 900);
  for (const l of ds) {
    const t = DEKIRU_EN.bai?.(l)?.title;
    assert.ok(t && !xau(t), `${l.id}: ${t}`);
    if (/^(?:slot|co113|s113)-/.test(l.id)) assert.equal(/^\p{Extended_Pictographic}/u.test(t), /^\p{Extended_Pictographic}/u.test(l.title), l.id);
  }
  const ten = (id: string, title: string) => DEKIRU_EN.bai?.(bai(id, 'review', title))?.title;
  assert.equal(ten('slot-co-u10', '🗓 Slot 11 · Bài 1 · ST1: Nghề nghiệp, nơi học'), '🗓 Slot 11 · Lesson 1 · ST1: Job and school');
  assert.equal(ten('b57-kho-05-kinh-te', 'Kho từ vựng N2 · 5 — Kinh tế & tài chính (76 từ)'), 'N2 word bank · 5 · Economy and finance (76 words)');
});
