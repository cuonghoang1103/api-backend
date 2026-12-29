/**
 * Chữ hai thứ tiếng của các trang luyện Ngoại ngữ. Chạy từ gốc repo: npx tsx --test frontend/src/app/language/chu/chu.test.ts
 *  1. Từ điển: EN không còn chữ Việt (có dấu lẫn không dấu), không ký tự lỗi, không dấu cách thừa, số nhiều đúng.
 *  2. Mã nguồn: không còn chữ Việt viết thẳng trong trang, trừ danh sách cho phép ở dưới (dữ liệu, câu gửi đi, bản VI của từ điển nhỏ).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { chuVietLot, coDauViet } from '../../../../../scripts/chu-viet-khong-dau.mjs';
import { loiMayChu, so, tenTieng } from './so';
import { BANG_TEN_EN, tenNoiDung } from './tenNoiDung';
import { CHU_TU_VUNG } from './tuVung';
import { CHU_LOP } from './lop';
import { CHU_NGHE_DOC } from './ngheDoc';
import { CHU_VIET } from './viet';
import { CHU_CHU_CAI } from './chuCai';
import { CHU_LUYEN } from './luyen';
import { CHU_KHOA_PHU } from './khoaPhu';
import { CHU_KIEM_TRA_NOI } from './kiemTraNoi';

const viet = (s: string): boolean => coDauViet(s) || (chuVietLot(s) as string[]).length > 0;
const BANG = { CHU_TU_VUNG, CHU_LOP, CHU_NGHE_DOC, CHU_VIET, CHU_CHU_CAI, CHU_LUYEN, CHU_KHOA_PHU, CHU_KIEM_TRA_NOI };
/** Câu EN cố ý có chữ Việt: ví dụ gõ thử của Cầu Hán Việt. */
const EN_CO_Y = new Set(['CHU_CHU_CAI.goiYTra']);

test('từ điển: EN sạch chữ Việt, cùng khung với VI', () => {
  for (const [ten, b] of Object.entries(BANG)) {
    const vi = b.vi as Record<string, unknown>, en = b.en as Record<string, unknown>;
    assert.deepEqual(Object.keys(en).sort(), Object.keys(vi).sort(), ten);
    for (const k of Object.keys(vi)) {
      const noi = `${ten}.${k}`;
      assert.equal(typeof en[k], typeof vi[k], noi);
      const doc = (x: unknown, n: number[]) => (typeof x === 'function' ? String(x(...n)) : String(x));
      for (const n of [[1, 1, 1, 1, 1], [2, 3, 4, 5, 6]]) {
        const e = doc(en[k], n), v = doc(vi[k], n);
        assert.ok(e.trim() && v.trim(), noi);
        if (!EN_CO_Y.has(noi)) assert.ok(!viet(e), `${noi}: ${e}`);
        for (const x of [e, v]) {
          assert.doesNotMatch(x, /\uFFFD|undefined|NaN|\[object| {2,}| [,.;!?](?![.\p{L}])/u, `${noi}: ${x}`);
          assert.equal(x, x.normalize('NFC'), noi);
        }
        // Chỉ câu nối (" · …", ", …") mới được có dấu cách ở đầu; không câu nào có dấu cách ở cuối.
        assert.doesNotMatch(e, /^ (?![·—(“\p{Lu}])| $/u, `${noi}: "${e}"`);
        assert.equal(/^ /.test(e), /^ /.test(v), `dấu cách đầu câu lệch: ${noi}`);
        assert.doesNotMatch(e, /(?<![\d,./]|HSK )1 (words|cards|lessons|items|questions|characters|times|sets|mistakes|lines|strokes|hearts|reviews)\b/, `${noi}: ${e}`);
      }
      if (typeof vi[k] === 'function') assert.equal((en[k] as (...a: unknown[]) => string).length, (vi[k] as (...a: unknown[]) => string).length, noi);
    }
  }
});

test('số nhiều, tên ngôn ngữ, tên chủ đề, câu báo lỗi', () => {
  assert.equal(so(1, 'word'), '1 word');
  assert.equal(so('1', 'word'), '1 word');
  assert.equal(so(0, 'word'), '0 words');
  assert.equal(so('1,200', 'match', 'matches'), '1,200 matches');
  assert.equal(tenTieng('ja', 'en'), 'Japanese');
  assert.equal(tenTieng('de', 'en', 'Tiếng Đức'), 'Tiếng Đức');
  assert.equal(tenNoiDung('A1 · Gia đình & con người', 'en'), 'A1 · Family & people');
  assert.equal(tenNoiDung('Ngày 10 · Danh từ nền tảng A1 · Tính từ thông dụng A1', 'en'), 'Day 10 · Core nouns A1 · Common adjectives A1');
  assert.equal(tenNoiDung('A2 · Sơ cấp · Ngày 90–170', 'en'), 'A2 · Elementary · Days 90–170');
  assert.equal(tenNoiDung('A1 · Chủ đề chưa dịch', 'en'), 'A1 · Chủ đề chưa dịch');
  assert.equal(tenNoiDung('Gia đình', 'vi'), 'Gia đình');
  assert.equal(tenNoiDung('Hiragana – Âm ghép (Yōon)', 'en'), 'Hiragana – Combined sounds (yōon)');
  assert.equal(tenNoiDung('Từ sống còn hằng ngày · IELTS ~2.0–3.0 · 1778 từ, 20 từ/ngày', 'en'), 'Everyday survival words · IELTS ~2.0–3.0 · 1778 words, 20 a day');
  assert.equal(tenNoiDung('IELTS Tập 1 (0 → 4.0)', 'en'), 'IELTS Book 1 (0 → 4.0)');
  for (const [v, e] of Object.entries(BANG_TEN_EN)) {
    assert.ok(e.trim() && !viet(e), `${v} ⇒ ${e}`);
    assert.doesNotMatch(e, /\uFFFD| {2,}|^ | $/, e);
  }
  assert.equal(loiMayChu({ response: { status: 429, data: { message: 'Hết lượt hôm nay.' } } }, 'en', 'x'), 'You have reached the limit for now. Please try again later.');
  assert.equal(loiMayChu({ response: { status: 429, data: { message: 'Hết lượt hôm nay.' } } }, 'vi', 'x'), 'Hết lượt hôm nay.');
  assert.equal(loiMayChu(new Error('mạng'), 'en', 'Could not load.'), 'Could not load.');
});

// ─── Quét mã nguồn ────────────────────────────────────────────────────────────────────────────────────────────────

const GOC = 'frontend/src/';
/** Không thuộc nhóm trang luyện: có từ điển riêng, là dữ liệu bài học, hay trang giới thiệu app (chu/noiDung.test.ts kiểm). */
const BO = /\/(tro-choi|cau-nen|ielts|dekiru|ch|ngay|bai|app|chu)\/|\/(data|videos|layout|tenEn)\.tsx?$|\/language\/layout\.tsx$|\.test\.ts$/;
/** Chữ Việt được phép, từng tệp, kèm lý do. */
const CHO_PHEP: Record<string, { chu: RegExp; vi: string }> = {
  '[code]/alphabet/page.tsx': { chu: /^(Ký hiệu|ghép|đặc biệt)$/, vi: 'nhận dạng tên nhóm máy chủ trả' },
  '[code]/han-viet/page.tsx': { chu: /^kinh tế$/, vi: 'âm Hán Việt gõ thử' },
  '[code]/translate/page.tsx': { chu: /^(trang trọng, lịch sự|thân mật, đời thường|ngắn gọn, súc tích|văn phong email công việc)$/, vi: 'câu gửi cho AI' },
  '[code]/roleplay/page.tsx': { chu: /— AI đóng vai/, vi: 'câu gửi cho AI' },
  'roadmap3d/loTrinhData.ts': { chu: /./, vi: 'dữ liệu chặng, bản EN cạnh đó (CHANG_EN)' },
  'mascot/mascot.tsx': { chu: /./, vi: 'câu khen, bản EN cạnh đó' },
  'linh-vat-sanh/cauNhatTrung.ts': { chu: /./, vi: 'nghĩa Việt của câu Nhật và Trung, có nghĩa Anh đứng cạnh' },
  'linh-vat-sanh/cauNoi.ts': { chu: /./, vi: 'nghĩa Việt của câu tiếng Anh CuongMini nói, chỉ hiện khi web ở VI' },
  '[code]/nhan-xet-tuan/page.tsx': { chu: /^Thu$/, vi: 'Thursday viết tắt' },
  'vo/VoMoi.tsx': { chu: /^\[phong cách học\]/, vi: 'dòng log cho người sửa web' },
  'linh-vat/page.tsx': { chu: /^Gấu CT/, vi: 'metadata dựng tĩnh, tiêu đề tab EN ở tieuDeTabEn.ts' },
  'linh-vat/chu.ts': { chu: /./, vi: 'từ điển hai thứ tiếng' },
  'language/page.tsx': { chu: /^Học mọi lúc/, vi: 'có cặp en' },
};
/** Hộp { vi: …, en: … } hay h('…', '…') viết ngay tại chỗ thì đã có hai thứ tiếng. */
function coCap(n: ts.Node): boolean {
  for (let p: ts.Node = n; p.parent; p = p.parent) {
    const c = p.parent;
    if (ts.isPropertyAssignment(c) && c.name.getText() === 'vi' && c.initializer === p) return true;
    if (ts.isCallExpression(c) && c.expression.getText() === 'h' && c.arguments[0] === p) return true;
    if (ts.isConditionalExpression(c) && /\b(nn|nt|locale)\s*===\s*'(vi|en)'|\bvi\b/.test(c.condition.getText())) return true;
  }
  return false;
}
const tepTrong = (d: string): string[] => readdirSync(GOC + d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tepTrong(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []));

test('mã nguồn: không còn chữ Việt viết thẳng trong trang luyện', () => {
  const sot: string[] = [];
  const tep = ['app/language', 'components/language'].flatMap(tepTrong).filter((f) => !BO.test(f));
  assert.ok(tep.length > 60, `quét được ${tep.length} tệp`);
  for (const f of tep) {
    const sf = ts.createSourceFile(f, readFileSync(GOC + f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const phep = Object.entries(CHO_PHEP).find(([k]) => f.endsWith(k))?.[1];
    const xet = (n: ts.Node, chu: string, long: boolean) => {
      const s = chu.replace(/\s+/g, ' ').trim();
      if (!s || !(coDauViet(s) || (long && viet(s))) || phep?.chu.test(s) || coCap(n)) return;
      sot.push(`${f}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1} ${s.slice(0, 80)}`);
    };
    (function di(n: ts.Node) {
      if (ts.isImportDeclaration(n) || ts.isTypeNode(n)) return;
      if (ts.isJsxText(n)) xet(n, n.text, true);
      else if (ts.isStringLiteralLike(n)) xet(n, n.text, /^\p{Lu}[\p{L} ]*$/u.test(n.text));
      else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) xet(n, n.text, false);
      n.forEachChild(di);
    })(sf);
  }
  assert.deepEqual(sot, []);
});
