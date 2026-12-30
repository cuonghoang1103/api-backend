/** Từ gốc repo: npx tsx --test frontend/src/components/code-lab/cham/dichThongBao.test.ts */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { datNgonDich } from '../../../lib/dich';
import { dichThongBao } from './dichThongBao';

const DAY = path.dirname(fileURLToPath(import.meta.url));
const VN = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
/** Câu của máy chấm trong một tệp, kể cả trong mã nguồn chạy ở worker/iframe. Phần động thay bằng `X1`. */
function cauTrong(src: string, sau = 0): string[] {
  const sf = ts.createSourceFile('x.ts', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS); const ra: string[] = [];
  const chu = (n: ts.Expression): string => {
    if (ts.isStringLiteralLike(n)) return n.text;
    if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map((s) => `X1${s.literal.text}`).join('');
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) return chu(n.left) + chu(n.right);
    return ts.isParenthesizedExpression(n) ? chu(n.expression) : 'X1';
  };
  const di = (n: ts.Node) => {
    if (ts.isCallExpression(n) && n.expression.getText() === 'dich') return;
    if (ts.isStringLiteralLike(n) || ts.isTemplateExpression(n) || (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken)) {
      const s = chu(n as ts.Expression);
      if (s.length > 600 || /\nself\./.test(s)) { if (sau < 2) ra.push(...cauTrong(s, sau + 1)); return; } // cả một tệp mã nằm trong chuỗi
      if (VN.test(s)) ra.push(s);
      if (ts.isTemplateExpression(n)) n.templateSpans.forEach((x) => di(x.expression));
      return;
    }
    ts.forEachChild(n, di);
  };
  di(sf); return ra;
}

test('MỌI câu báo trong thư mục máy chấm có bản tiếng Anh; tiếng Việt thì giữ nguyên', () => {
  // Tệp tự ghi cả hai thứ tiếng (có test riêng), và bảng tên loại đề dùng dich().
  const MIEN = new Set(['sqlLoi.ts', 'sqlSoSanh.ts', 'chamSql.ts', 'kieu.ts', 'dichThongBao.ts']);
  const cau = readdirSync(DAY).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && !MIEN.has(f)).flatMap((f) => cauTrong(readFileSync(path.join(DAY, f), 'utf8')).map((s) => [f, s] as const));
  assert.ok(cau.length > 80, `rút được ${cau.length} câu`);
  datNgonDich('en');
  assert.deepEqual(cau.filter(([, s]) => VN.test(dichThongBao(s))).map(([f, s]) => `${f}: ${s} ⇒ ${dichThongBao(s)}`), []);
  datNgonDich('vi'); for (const [, s] of cau) assert.equal(dichThongBao(s), s);
  datNgonDich('en');
});

test('không đụng vào dữ liệu của bài: chữ trên trang, chuỗi trong nháy', () => {
  datNgonDich('en');
  for (const s of ['Không có sản phẩm nào', 'không có sản phẩm', '"không có kết quả"', 'Xin chào, Lan', '["quá giờ","Số 1"]', 'Đơn hàng: thiếu: 3']) assert.equal(dichThongBao(s), s);
  assert.equal(dichThongBao('ném Error: Số lượng không hợp lệ'), 'threw Error: Số lượng không hợp lệ');
  assert.equal(dichThongBao('Lỗi SQL (dòng 1): x\n— SQL error (line 1): x'), 'SQL error (line 1): x');
  assert.equal(dichThongBao('Không tìm thấy tệp "./Thẻ" (import từ src/App.js)'), 'File "./Thẻ" was not found (imported from src/App.js)');
});

test('MỌI câu báo của máy chấm Java (backend) có bản tiếng Anh', () => {
  const cau = cauTrong(readFileSync(path.join(DAY, '../../../../../src/services/codeLab.mayChu.ts'), 'utf8'));
  assert.ok(cau.length > 15, `rút được ${cau.length} câu`);
  datNgonDich('en');
  assert.deepEqual(cau.filter((s) => VN.test(dichThongBao(s))).map((s) => `${s} ⇒ ${dichThongBao(s)}`), []);
  assert.equal(dichThongBao('Tên tệp "../Bài.java" không dùng được. Tệp bài làm phải nằm trong src/ và có đuôi .java.'), 'The file name "../Bài.java" cannot be used. Your files must be in src/ and end in .java.');
  assert.equal(dichThongBao('Chương trình dừng vì lỗi:\nException in thread "main" X: Số dư âm'), 'The program stopped with an error:\nException in thread "main" X: Số dư âm');
});
