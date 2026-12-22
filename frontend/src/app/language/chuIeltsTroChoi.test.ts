/**
 * Bản tiếng Anh của khu IELTS, trò chơi và 1000 câu nền (23/12/2026).
 *   npx tsx --test frontend/src/app/language/chuIeltsTroChoi.test.ts
 * Hai lớp: (1) từ điển đủ khoá, EN không lọt chữ Việt (có hay không dấu), không ký tự hỏng; (2) mã giao diện không viết thẳng chữ Việt.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { chuVietLot, coDauViet, giongHet } from '../../../../scripts/chu-viet-khong-dau.mjs';

const GOC = path.dirname(new URL(import.meta.url).pathname);
const APP = path.dirname(decodeURIComponent(GOC));
const C = path.join(APP, 'language', '[code]');
const DS = [
  ...['chung/chu', 'chung/chuRieng', 'dia/chu', 'kho-de/chu', 'luyen-them/chu', 'phong-thi/chu', 'so-loi/chu', 'the-tu/chu', 'thi-may/chu'].map((x) => path.join(C, 'ielts', x)),
  path.join(C, 'tro-choi/chu'), path.join(C, 'cau-nen/chuGiaoDien'), path.join(APP, 'tech-trends/ielts/chu'),
];
type Cay = { [k: string]: unknown };
/** Chữ của mọi nhãn; nhãn là hàm thì gọi với số 1 và số 3 (số ít, số nhiều). */
function trai(x: unknown, duong = ''): [string, string][] {
  if (typeof x === 'string') return [[duong, x]];
  if (typeof x === 'function') return [1, 3].map((n) => [`${duong}(${n})`, String((x as (...a: number[]) => string)(...Array<number>(x.length).fill(n)))]);
  if (x && typeof x === 'object') return Object.entries(x as Cay).flatMap(([k, v]) => trai(v, duong ? `${duong}.${k}` : k));
  return [];
}
const HONG = /\uFFFD|Ã.|â€|undefined|\[object|\$\{|NaN/;
/** Từ tiếng Anh trùng mặt chữ, tên người học gõ, nhãn để nguyên trong cả hai thứ tiếng. */
const GIONG_DUOC = new Set(['Combo']);

async function tuDien(): Promise<[string, { vi: Cay; en: Cay }][]> {
  const ra: [string, { vi: Cay; en: Cay }][] = [];
  for (const f of DS) ra.push([path.relative(APP, f), (await import(`${f}.ts`)).CHU]);
  ra.push(['chuXepLop', (await import(path.join(C, 'ielts/thi-may/chuXepLop.ts'))).CHU_XEP_LOP]);
  return ra;
}

test('từ điển: cùng khoá, EN không có chữ Việt, không ký tự hỏng', async () => {
  const loi: string[] = [];
  let tong = 0;
  for (const [ten, { vi, en }] of await tuDien()) {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(vi).sort(), ten);
    for (const [d, s] of trai(en)) {
      if (/^(loc|nhom)\./.test(d) && !s) continue;
      tong++;
      if (!s.trim()) loi.push(`${ten} ${d}: rỗng`);
      if (coDauViet(s) || chuVietLot(s).length) loi.push(`${ten} ${d}: còn chữ Việt «${s}»`);
      if (HONG.test(s)) loi.push(`${ten} ${d}: ký tự hỏng «${s}»`);
    }
    for (const g of giongHet(vi, en)) if (g.nghi && !GIONG_DUOC.has(g.chu)) loi.push(`${ten} ${g.duong}: EN y hệt VI «${g.chu}»`);
  }
  assert.deepEqual(loi, []);
  assert.ok(tong > 1300, `chỉ thấy ${tong} nhãn`);
  const { CHU } = await import(path.join(C, 'ielts/thi-may/chu.ts'));
  assert.equal(CHU.en.trungBinh(1), 'average of 1 skill, rounded to .0/.5');
  assert.equal(CHU.en.trungBinh(4), 'average of 4 skills, rounded to .0/.5');
});

test('tên đề, bộ đề, bộ từ, 30 ngày, đĩa tra cứu đều có tên tiếng Anh', async () => {
  const { nhanDe } = await import(path.join(C, 'ielts/thi-may/nhanDe.ts'));
  const { MUC_LUC, BO_DE, TEN_KY_NANG } = await import(path.join(C, 'ielts/thi-may/de/index.ts'));
  const chu: string[] = [...MUC_LUC.flatMap((m: Record<string, string>) => [m.ten, m.boDe, m.capDo, m.moTa]), ...BO_DE.flatMap((b: Record<string, string>) => [b.ten, b.viTri, b.capDo]), ...Object.values(TEN_KY_NANG as Record<string, string>)];
  assert.deepEqual(chu.map((s) => nhanDe('en', s)).filter((s) => coDauViet(s)), []);
  assert.equal(nhanDe('vi', 'Đề 3'), 'Đề 3');
  const { TEN_NGAY_EN } = await import(path.join(C, 'cau-nen/tenNgay.ts'));
  const { MUC_LUC: CN } = await import(path.join(C, 'cau-nen/muc-luc.ts'));
  assert.equal(TEN_NGAY_EN.length, CN.length);
  CN.forEach((m: { khung: string }, i: number) => { const [t, k] = TEN_NGAY_EN[i]; assert.equal(coDauViet(t + (k ?? m.khung)), false, `ngày ${i + 1}`); });
  const { tenBo, MA_CO_TEN_EN } = await import(path.join(C, 'tro-choi/tenBo.ts'));
  const cd = JSON.parse(readFileSync(path.join(APP, '../../../content/ctlanguage/chu-de-tu/_chu-de.json'), 'utf8')).chuDe as { ma: string }[];
  assert.deepEqual(cd.map((c) => c.ma).filter((m) => !MA_CO_TEN_EN.includes(m)), []);
  assert.equal(tenBo('en', { ma: 'dk3', ten: 'Bài 3', nhom: 'dekiru' }), 'Lesson 3');
  assert.equal(tenBo('en', { ma: 'bs-chuan-jlpt-n5n4-2', ten: 'Bù N4 · từ chuẩn JLPT còn thiếu · 1', nhom: 'bo-sung' }), 'N4 gap-filler · missing JLPT words · 1');
});

test('dòng Sổ lỗi lưu tiếng Việt được đổi nhãn khi hiện bản tiếng Anh', async () => {
  const { hienMuc } = await import(path.join(C, 'ielts/so-loi/hienMuc.ts'));
  assert.equal(hienMuc('en', '[Listening · câu 7] Complete…\nLựa chọn: A x'), '[Listening · question 7] Complete…\nOptions: A x');
  assert.equal(hienMuc('en', 'Điền lời'), 'Fill the gaps');
  assert.equal(hienMuc('vi', 'Điền lời'), 'Điền lời');
});

/** Tệp nội dung bài hoặc bảng tên: không phải chữ giao diện viết thẳng. */
const BO_TEP = /\/(ngay|du-lieu|de|data)\/|tracuu|\/videos\.ts|\/data\.ts|tuHocThuat|\/chu(Rieng|GiaoDien|XepLop)?\.ts|tenNgay\.ts|tenBo\.ts|nhanDe\.ts|hienMuc\.ts|muc-luc\.ts|boTu\.ts|boTap\.ts|\/layout\.tsx|IeltsClient|soLoiTuDe\.ts|\.test\.ts/;
/** Chữ Việt cố ý còn trong mã: dữ liệu ghi vào Sổ lỗi, khoá so sánh với dữ liệu gốc, khối chỉ hiện ở bản tiếng Việt. */
const CHO_PHEP: [RegExp, RegExp][] = [
  [/LuyenDia/, /^Điền lời$/], [/TrangIelts|tap-\d\/page/, /Tập/], [/LuyenThem/, /^Chặng$/], [/ngonNgu\.ts/, /./],
  [/TheTu/, /^(Chính tả \(nghe – gõ\)|Nghe và gõ lại từ:|\(bỏ trống\)|\. Ví dụ:)$/], [/PhieuDiem/, /^Viết lại cho đúng: "$/],
  [/ManTruocThi/, /^(3 bài đọc|Chính tả phải|Hết giờ hệ|Băng phát|Hết băng|Kiểm tai|2 bài:|Không có kiểm|Sau khi nộp)/],
  [/PhongNoi/, /^(Giới thiệu|Part 2 · Câu nối)$/], [/ManDoiDap/, /Xiǎotù/], [/khung\.ts/, /^Bài$/],
  [/DailyView/, /^Từ này tiếng Anh là gì\?$/], [/LifeView|QuestionTypesView/, /^(Tất cả|Đời sống|Công việc|Lập trình viên|Nghe|Đọc|Bạn)$/],
];
test('mã giao diện không viết thẳng chữ Việt', () => {
  const di = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? di(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
  const loi: string[] = [];
  const tep = [path.join(C, 'ielts'), path.join(C, 'tro-choi'), path.join(C, 'cau-nen'), path.join(APP, 'tech-trends/ielts')].flatMap(di).filter((f) => !BO_TEP.test(f));
  assert.ok(tep.length > 50);
  for (const f of tep) {
    const sf = ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const xem = (n: ts.Node) => {
      const jsx = ts.isJsxText(n) || (ts.isStringLiteral(n) && ts.isJsxAttribute(n.parent) && /^(aria-label|title|placeholder|alt)$/.test(n.parent.name.getText()));
      if (jsx || ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
        const t = (n as ts.StringLiteralLike).text.replace(/\s+/g, ' ').trim();
        if ((coDauViet(t) || (jsx && chuVietLot(t).length)) && !CHO_PHEP.some(([p, c]) => p.test(f) && c.test(t))) loi.push(`${path.relative(APP, f)}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1} «${t.slice(0, 80)}»`);
      }
      ts.forEachChild(n, xem);
    };
    xem(sf);
  }
  assert.deepEqual(loi, []);
});
