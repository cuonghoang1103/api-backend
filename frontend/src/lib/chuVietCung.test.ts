/**
 * Khu đã có đủ hai thứ tiếng không được có chữ Việt viết cứng (WEB-65, 24/12/2026). Chữ Việt chỉ được đứng ở vế đầu của `tr('…', '…')`
 * / `dich('…', '…')`, hoặc ở nhánh tiếng Việt có sẵn cặp tiếng Anh. Thêm khu mới đã dịch xong thì thêm vào KHU.
 * Từ gốc repo: npx tsx --test frontend/src/lib/chuVietCung.test.ts
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KHU = ['app/settings', 'components/settings', 'app/code-lab', 'components/code-lab', 'lib/codelabUi.ts', 'lib/codelabToc.ts', 'store/preferencesStore.ts'];
/** Tệp miễn, kèm lý do. */
const MIEN: Record<string, string> = {
  'components/code-lab/cham/': 'câu máy chấm dịch lúc hiện: cham/dichThongBao.ts, có test bao phủ riêng',
  'app/code-lab/phong-van/layout.tsx': 'siêu dữ liệu tĩnh, cố ý ghi cả hai thứ tiếng',
};
const VN = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
/** Chữ Việt KHÔNG DẤU đã từng lọt: nằm trọn trong chữ hiện ra hoặc thuộc tính. */
const KHONG_DAU = /^(Nam|Sai|Sau|In ra|Xem|Xem trang|Trang sau|Tham gia|Thi|Cao|RA|Chung|Hai|Thoi gian|Xem the|Tim|Luu|Xoa)$/;
const HAM = /^(tr|dichChu|dich|dm)$/;

const tep = (d: string): string[] => (/\.tsx?$/.test(d) ? [d] : readdirSync(path.join(SRC, d), { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? tep(`${d}/${x.name}`) : /\.tsx?$/.test(x.name) ? [`${d}/${x.name}`] : [])))
  .filter((f) => !/\.test\.tsx?$|\/(opengraph|twitter)-image/.test(f) && !Object.keys(MIEN).some((m) => f.startsWith(m)));

export function chuCung(ma: string, ten = 'x.tsx'): string[] {
  const sf = ts.createSourceFile(ten, ma, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX); const ra: string[] = [];
  /** Có bản tiếng Anh đứng cạnh chưa. */
  const coCap = (n: ts.Node): boolean => {
    for (let c = n, p = n.parent; p; c = p, p = p.parent) {
      if (ts.isCallExpression(p) && HAM.test(p.expression.getText()) && p.arguments.length >= 2) return p.arguments[p.arguments.length - 1] !== c;
      if (ts.isConditionalExpression(p) && p.condition !== c && /['"](vi|en)['"]|\b(en|vi)\b/.test(p.condition.getText())) return true;
      if (ts.isPropertyAssignment(p) && /^['"]?(vi|VI)['"]?$/.test(p.name.getText())) return true;
      if (ts.isVariableDeclaration(p) && /(^|_)VI$/.test(p.name.getText())) return true;
      if (ts.isImportDeclaration(p) || ts.isLiteralTypeNode(p) || ts.isFunctionLike(p) && !ts.isArrowFunction(p) || ts.isJsxElement(p)) return false;
    }
    return false;
  };
  const di = (n: ts.Node) => {
    const chu = ts.isJsxText(n) ? n.text : ts.isStringLiteralLike(n) ? n.text : ts.isTemplateExpression(n) ? [n.head.text, ...n.templateSpans.map((s) => s.literal.text)].join('…') : null;
    if (chu !== null && !coCap(n)) {
      const gon = chu.trim().replace(/\s+/g, ' ');
      if (VN.test(gon) || ((ts.isJsxText(n) || ts.isJsxAttribute(n.parent)) && KHONG_DAU.test(gon))) ra.push(`${ten}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1} ${gon.slice(0, 80)}`);
    }
    ts.forEachChild(n, di);
  };
  di(sf); return ra;
}

test('Cài đặt và Code Lab: không còn chữ Việt viết cứng', () => {
  const ds = KHU.flatMap(tep); assert.ok(ds.length > 50, `${ds.length} tệp`);
  assert.deepEqual(ds.flatMap((f) => chuCung(readFileSync(path.join(SRC, f), 'utf8'), f)), []);
});

test('bộ quét bắt đúng lỗi, và không bắt oan', () => {
  for (const s of ['<p>Đề bài</p>', '<b title="Gợi ý" />', 'const x = `Nộp ${n} lần`;', "toast.error('Không lưu được');", "tr('Nộp', 'Nộp bài')", '<option>Nam</option>', "tr('Lưu', a ? 'Đã' : 'Saved')"]) assert.equal(chuCung(s).length, 1, s);
  for (const s of ["<p>{tr('Đề bài', 'Problem')}</p>", '<b title={tr(`Bài ${n}`, `Lesson ${n}`)} />', "lang === 'vi' ? 'Hỏi' : 'Ask'", "const T = { vi: { a: 'Đề' }, en: { a: 'Problem' } };", '// chú thích tiếng Việt', "get ten() { return dich('Dễ', 'Easy'); }", "tr('Nam', 'Male')"]) assert.deepEqual(chuCung(s), [], s);
});

test('lib/dich.ts không kéo React theo: component máy chủ nạp nó thì `next build` không gãy', () => {
  assert.ok(!/^import /m.test(readFileSync(path.join(SRC, 'lib/dich.ts'), 'utf8')));
  // Tệp dữ liệu thuần được cả máy chủ nạp thì không được import hook.
  for (const f of ['lib/codelabUi.ts', 'lib/codelabToc.ts', 'components/code-lab/cham/kieu.ts', 'components/code-lab/cham/dichThongBao.ts', 'components/code-lab/phong-van/logic.ts']) assert.ok(!/useDich|dichKhu/.test(readFileSync(path.join(SRC, f), 'utf8')), f);
});
