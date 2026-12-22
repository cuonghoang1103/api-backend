/** Quét MỌI trường hiển thị của lộ trình: đủ VI + EN, không ký tự lỗi, không thẻ thô, tên ngắn vừa khung. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error — tiện ích thuần .mjs dùng chung với giáo trình, không có kiểu
import { chuVietLot, coDauViet } from '../../scripts/chu-viet-khong-dau.mjs';
import { ROADMAP_SEED } from './roadmap.seed.js';
import { docNoiDung, khoaBuoc } from './roadmap.noiDung.js';
import { baiEn, buocEn, docEn, taiNguyenEn } from './roadmap.en.js';
import { docSoDo, tenNganChang, TEN_NGAN_TOI_DA } from './roadmap.soDo.js';

const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
/** Tên riêng có dấu được phép đứng trong bản EN. */
const TEN_RIENG = /Pólya/g;
/** Chữ Việt không dấu lọt vào tên tiếng Anh ("Mocking trong Testing"). */
const VIET_KHONG_DAU = /\b(?:trong|cho|khung|theo|của|nâng cao)\b|\b(?:qua|hay) (?:CLI|Managed)\b/i;
/** Chữ Hán, Nhật, Hàn, Nga lọt vào khi máy soạn. */
const LOI: Array<[string, RegExp]> = [
  ['U+FFFD', /\uFFFD/], ['chữ nước khác', /[\u0400-\u04FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/], ['thực thể HTML', /&(?:amp|lt|gt|quot|nbsp|#\d+);/], ['chữ đậm Markdown', /\*\*[^\s*/][^*]*\*\*/],
  ['khoảng trắng thừa', /^\s|\s$| {2}|\t|\n/], ['ký tự điều khiển / vô hình', /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200B\u200E\u200F\uFEFF]/],
  ['thẻ HTML thô', /<\/?(?:p|b|i|br|div|span|strong|em|a|ul|li)\b[^>]*>/i],
];
const soat = (noi: string, s: string, en: boolean): string[] => [
  ...LOI.filter(([, re]) => re.test(s)).map(([ten]) => `${noi}: ${ten}: ${s.slice(0, 80)}`),
  ...(s !== s.normalize('NFC') ? [`${noi}: chưa NFC`] : []),
  ...(en && (VIET.test(s.replace(TEN_RIENG, '')) || coDauViet(s.replace(TEN_RIENG, '')) || VIET_KHONG_DAU.test(s) || chuVietLot(s).length > 0) ? [`${noi}: chữ Việt trong EN: ${s.slice(0, 80)}`] : []),
];

test('mọi lộ trình, chặng, bước, tài nguyên, bài học có đủ bản EN và chữ sạch ở cả hai bản', () => {
  const loi: string[] = [];
  for (const r of ROADMAP_SEED) {
    const en = docEn(r.slug);
    const nd = docNoiDung(r.slug);
    const vi = (noi: string, s?: string | null) => { if (s) loi.push(...soat(noi, s, false)); };
    const anh = (noi: string, s?: string | null) => { if (s) loi.push(...soat(`${noi} [en]`, s, true)); else loi.push(`${noi}: THIẾU EN`); };
    vi(r.slug, r.title); vi(r.slug, r.description); anh(`${r.slug} tên`, en.ten); anh(`${r.slug} mô tả`, en.moTa);
    for (const s of r.stages) {
      const c = en.chang[s.label];
      const ngan = docSoDo(r.slug).chang[s.label]?.tenNgan ?? tenNganChang(s.label);
      vi(`${r.slug} chặng`, s.label); vi(`${r.slug} tenNgan`, ngan); anh(`${r.slug} › ${s.label}`, c?.ten); anh(`${r.slug} › ${s.label} tenNgan`, c?.tenNgan);
      for (const t of [ngan, c?.tenNgan ?? '']) if ([...t].length > TEN_NGAN_TOI_DA) loi.push(`${r.slug} › ${s.label}: tenNgan dài ${[...t].length}`);
      for (const n of s.nodes) {
        const k = khoaBuoc(s.label, n.title);
        const noi = `${r.slug} › ${k}`;
        const lamDuoc = nd[k]?.soDo?.lamDuoc ?? null;
        const b = buocEn(en, s.label, n.title, lamDuoc);
        vi(noi, n.title); vi(noi, n.description); vi(noi, n.subtitle); vi(noi, lamDuoc);
        anh(noi, b.titleEn);
        if (n.description) anh(`${noi} mô tả`, b.descriptionEn);
        if (lamDuoc) { anh(`${noi} lamDuoc`, b.lamDuocEn); if (lamDuoc !== n.description) loi.push(`${noi}: lamDuoc khác mô tả, bản EN dùng chung sẽ sai`); }
        for (const t of taiNguyenEn([...(n.resources ?? []), ...(nd[k]?.more ?? [])]) ?? []) { vi(noi, t.title); anh(`${noi} tài nguyên`, t.titleEn); }
        for (const l of baiEn(nd[k]?.lessons ?? null) ?? []) { vi(noi, l.ten); vi(noi, l.nguon); anh(`${noi} bài ${l.href}`, l.tenEn); anh(`${noi} nguồn ${l.href}`, l.nguonEn); }
      }
    }
  }
  assert.equal(loi.length, 0, `${loi.length} lỗi:\n${loi.slice(0, 60).join('\n')}`);
});

test('EN giống hệt VI chỉ khi tên vốn là tiếng Anh', () => {
  const trung = ROADMAP_SEED.flatMap((r) => r.stages.flatMap((s) => s.nodes.filter((n) => VIET.test(n.title) && docEn(r.slug).buoc[khoaBuoc(s.label, n.title)]?.ten === n.title).map((n) => `${r.slug} › ${n.title}`)));
  assert.deepEqual(trung, []);
});
