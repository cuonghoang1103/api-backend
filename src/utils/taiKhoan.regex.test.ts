/**
 * Đường cần đăng nhập nhận chữ hoặc tệp của người dùng (REGEXTREO2312): mỗi nơi đo bằng chuỗi xấu dài đúng trần thật, phải xong dưới 200 ms.
 * Không ghi ở đây các chuỗi lấy từ báo cáo; `xau()` tự ghép từ ký tự mà từng nơi có xử lý riêng.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import AdmZip from 'adm-zip';
import { extractPptx, extractXlsx } from '../services/chatFileText.js';
import { docOffice } from '../services/agent/docOffice.js';
import { chiaDong, parseRawText, timEmail } from '../services/cv/import.service.js';
import { donDong } from '../services/cv/tachMuc.js';
import { markdownToHtml, titleFromMarkdown } from '../services/ghiNhanhNoiDung.js';
import { goiYWhisper } from '../services/ielts/chamNoiNhatThuan.js';
import { tachTu } from '../services/interview/khopY.js';
import { detectInjection } from '../services/interview/scoring.js';
import { soatDuAn } from '../services/labRoom/soatJava.js';
import { boThe } from '../services/noteEmbedding.service.js';
import { bocKhoi, tenFileAnToan } from '../services/noteExport.service.js';
import { htmlToText } from '../services/notes.service.js';
import { flowNodes, normName } from '../services/work/diagram.js';
import { cleanBody, excerptOf, hashtagsIn } from '../services/work/feedRules.js';
import { typeFromPlantUml } from '../services/work/plantuml.js';
import { normalizeShort, parseGift, tachGift } from '../services/work/quizRules.js';
import { looksLikeCsv, normalizeUrl, parseImport } from '../services/work/resourceRules.js';
import { acceptanceCriteria, aiCoAuthorIn } from '../services/work/specFidelity.js';
import { parseStateValues } from '../services/work/srsModels.js';
import { readXlsx } from '../services/work/xlsxStyled.js';
import { coHan, QuaHan } from './coHan.js';
import { nhanh, ngauNhien } from './doNhanh.testkit.js';
import { khoiXml, thuocTinh, trongThe } from './xmlTuyenTinh.js';

const MB = 1_000_000;
/** Mỗi mẩu lặp tới `dai` ký tự, có và không có phần đầu/đuôi khiến phép dò phải lùi lại. */
function* xau(manh: string[], dai: number, dau = ''): Generator<string> {
  for (const m of manh) { const x = m.repeat(Math.ceil(dai / m.length)); yield dau + x; yield `${dau + x}\u0001`; }
}
const do_ = (ten: string, fn: (s: string) => unknown, manh: string[], dai: number, dau = '', ms = 200) => {
  let i = 0; for (const s of xau(manh, dai, dau)) nhanh(`${ten} · ${JSON.stringify(manh[i >> 1])}${i % 2 ? '+đuôi' : ''}${dau ? ` sau ${JSON.stringify(dau)}` : ''}`, () => fn(s), ms), i++;
};

test('CV dán vào (60.000 ký tự)', () => {
  const m = [' ', '(', '( ', '-', '- ', '|', ',', ', ', '•', '• ', 'a', 'a@', '@', '.', '1', '1 ', '06/', 'từ ', 'GPA: ', 'a-', '\t', '\n'];
  for (const dau of ['', 'KINH NGHIỆM\n', 'KỸ NĂNG\n', 'NGOẠI NGỮ\n', 'HỌC VẤN\n(', 'x\nKINH NGHIỆM\nCông ty A (']) do_('parseRawText', parseRawText, m, 60_000, dau);
  do_('donDong', donDong, [' ', '( ', '|', ', '], 60_000, '('); do_('timEmail', timEmail, ['a', '@', 'a@', 'a.'], 60_000);
  assert.equal(timEmail('liên hệ: Lan.Pham+cv@mail.example.vn, 09…'), 'Lan.Pham+cv@mail.example.vn');
  assert.deepEqual(chiaDong('a\tb    c  \nd'), ['a b  c', 'd']); assert.equal(chiaDong('x'.repeat(2500)).join(''), 'x'.repeat(2500));
});

test('ghi chú: nhập Markdown (512 KB), HTML của ghi chú (10 MB)', () => {
  do_('titleFromMarkdown', titleFromMarkdown, ['#', '# ', ' ', '#\n', '\n', ' \n', 'a '], 512_000); do_('titleFromMarkdown', titleFromMarkdown, [' ', '#', ' #', '# '], 512_000, '# a');
  const the = ['<', '<p>', '<script', '<style>', '<pre><code', '<li>', '<hr', '<hr ', '<ul>', '&', ' ', '\n'];
  do_('htmlToText', htmlToText, the, 3 * MB); do_('boThe', boThe, the, 3 * MB); do_('bocKhoi', bocKhoi, the, 3 * MB); do_('bocKhoi', bocKhoi, ['<li>', '\n', '<code'], MB, '<ul>');
  do_('tenFileAnToan', (s) => tenFileAnToan(s, 'md'), ['-', ' ', '.', '<'], MB);
  assert.match(markdownToHtml('# a\n\n*b* c'), /<h1>a<\/h1>\n<p><em>b<\/em> c<\/p>/);
});

test('Markdown làm thư viện đọc quá lâu: báo lỗi sau hạn, không treo', () => {
  const t = performance.now(); try { markdownToHtml('*a '.repeat(170_000)); } catch (e) { assert.match((e as Error).message, /quá phức tạp/); }
  assert.ok(performance.now() - t < 6_000);
  assert.throws(() => coHan(50, () => { for (;;); }), QuaHan); assert.throws(() => coHan(50, () => { throw new RangeError('x'); }), RangeError); assert.equal(coHan(50, () => 7), 7);
});

test('sơ đồ CT Work: mermaid 200.000, PlantUML 60.000, giá trị Data Dictionary', () => {
  const m = [' ', 'A[', 'A[ ', '"', '|', '«', 'A', 'a b', '-->', '('];
  for (const dau of ['flowchart LR\nA[', 'flowchart LR\n', 'flowchart LR\nA["']) do_('flowNodes', flowNodes, m, 200_000, dau);
  do_('normName', normName, ['«', '(', 'a'], 200_000); do_('parseStateValues', parseStateValues, [' ', 'a ', ', ', '\n', ' or', '"', '.', 'values '], MB, 'a');
  for (const dau of ['', '@startuml\n', '@startuml\n(', '@startuml\n:']) do_('typeFromPlantUml', typeFromPlantUml, ['\n', ' ', ' \n', '(', '(a', ':', ':a', ';', 'a ', 'class ', 'a -', '-', 'start '], 60_000, dau);
});

test('CT Work: bảng tin, trắc nghiệm, tài nguyên, nội dung thẻ và commit', () => {
  do_('cleanBody', cleanBody, [' ', '\t', ' \n', '\n', 'a '], 10 * MB); do_('excerptOf', excerptOf, ['[', '![', '[a](', '](', '`', '*', ' '], 100_000); do_('hashtagsIn', hashtagsIn, ['#', '](', '`', '#a', 'https://'], 100_000);
  do_('normalizeShort', normalizeShort, ['.', '. ', ' ', 'a', '。'], 10 * MB); do_('tachGift', tachGift, [':', '::', '{', '}', '::{', '}{', 'a'], 10 * MB); do_('tachGift', tachGift, ['{', '::', '}'], 10 * MB, '::a');
  do_('parseGift', parseGift, ['::{', '{', '=', '~', '#', '{=a', '%1', '\\{'], 300_000);
  do_('parseImport', parseImport, ['# a   b', '# ', '[', '[a](', '[a]( ', ' ', '"url"', 'url ', 'https://', '#a ', '- '], 300_000); do_('parseImport', parseImport, [' ', '#', 'a', '['], 300_000, '# a');
  do_('looksLikeCsv', looksLikeCsv, [' ', 'url', ' url', ',', ';'], 300_000, 'url'); do_('normalizeUrl', normalizeUrl, ['@', 'a@', '.', 'a', '%20'], MB, 'mailto:');
  do_('aiCoAuthorIn', aiCoAuthorIn, [' ', 'a ', '<', '\n', 'co-authored-by:'], MB, 'co-authored-by: a'); do_('acceptanceCriteria', acceptanceCriteria, ['\n', ' ', '\n ', '- ', 'tiêu ', 'ac ', 'unhappy', 'given '], 200_000);
});

test('phỏng vấn (20.000), luyện nói Nhật (1 MB), bài Java (300 KB một tệp)', () => {
  do_('tachTu', tachTu, ['.', '. ', '\n', 'a', '.a', '…'], 30_000); do_('detectInjection', detectInjection, ['as an ai ', 'this candidate is exceptional ', 'system ', ' '], 10 * MB);
  do_('goiYWhisper', goiYWhisper, ['{', '{a|', '{!', '|', ' '], MB);
  for (const dau of ['', 'for(', 'class A {\n  void f() {\n    for (', 'x = "']) do_('soatDuAn', (s) => soatDuAn([{ duong: 'src/A.java', noiDung: s }]), [' ', '\n', 'a ', '(', '<', '{', 'public ', '- ', '"', '=', '%'], 300_000, dau, 1500); // 300.000 dòng trống mất ~250 ms khi máy rảnh: tuyến tính, chỉ là nhiều dòng
});

test('bài Java: 300 KB toàn dòng dở dang có dải khoảng trắng', () => {
  const S = ' '.repeat(100);
  for (const l of [`for (${S}x`, `for (a${S}b${S}c`, `private${S}static${S}`, `if (${S})${S}x`, `a <${S}b${S}> (`, `return${S}a${S}`, `x =${S}"${S}"${S}+`, `List<${S}A${S}>${S}x${S}`]) {
    nhanh(`soatDuAn ${l.replaceAll(S, '·')}`, () => soatDuAn([{ duong: 'src/A.java', noiDung: `class A {\n  void f() {\n${`${l}\n`.repeat(300_000 / l.length)}}\n}` }]), 500);
  }
});

/** Tệp Office vài KB nhưng giải nén ra toàn thẻ mở. */
function zip(tep: Record<string, string>): Buffer { const z = new AdmZip(); for (const [k, v] of Object.entries(tep)) z.addFile(k, Buffer.from(v)); return z.toBuffer(); }
const xlsx = (sheet: string, chung = '') => zip({
  'xl/workbook.xml': '<workbook><sheets><sheet name="A" sheetId="1" r:id="rId1"/></sheets></workbook>', 'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml': sheet, 'xl/sharedStrings.xml': chung,
});
const pptx = (s: string) => zip({ 'ppt/slides/slide1.xml': s });
const thu = (f: () => unknown) => { try { return f(); } catch { return null; } };

test('Excel, PowerPoint, Word: tệp nhỏ nở ra 800.000 ký tự thẻ mở', async () => {
  for (const t of ['<row>', '<row r="1">', '<c>', '<c r="A1"', '<row><c r="A1"><v>', '<row><c r="A1"><f a="', '<t>', '<t ', '<mergeCell ', '<hyperlink ', '<']) {
    const b = xlsx(t.repeat(800_000 / t.length)); assert.ok(b.length < 8_000);
    nhanh(`readXlsx ${t}`, () => thu(() => readXlsx(b))); nhanh(`docOffice ${t}`, () => thu(() => docOffice(b, '.xlsx')));
    const g = performance.now(); await extractXlsx(b).catch(() => null); assert.ok(performance.now() - g < 600, `extractXlsx ${t}`);
  }
  for (const t of ['<si>', '<si><t>', '<si><t ', '<si><r><t>']) { const b = xlsx('<row r="1"><c r="A1" t="s"><v>0</v></c></row>', t.repeat(800_000 / t.length)); nhanh(`sharedStrings ${t}`, () => thu(() => readXlsx(b))); }
  for (const t of ['<a:p>', '<a:p><a:t>', '<a:t ', '<a:p ']) { const b = pptx(t.repeat(800_000 / t.length)); const g = performance.now(); await extractPptx(b).catch(() => null); assert.ok(performance.now() - g < 600, `extractPptx ${t}`); nhanh(`docOffice ${t}`, () => thu(() => docOffice(b, '.pptx'))); }
  for (const t of ['<w:tbl>', '<w:p>', '<w:p ', '<w:tbl><w:tr>', '<w:p><w:t>']) { const b = zip({ 'word/document.xml': `<w:body>${t.repeat(800_000 / t.length)}</w:body>` }); nhanh(`docx ${t}`, () => thu(() => docOffice(b, '.docx'))); }
});

test('Excel: ô ghi địa chỉ rất xa, quá nhiều chữ sau giải nén ⇒ từ chối; bảng thường đọc đúng', async () => {
  assert.throws(() => readXlsx(xlsx('<row r="9"><c r="A1048576"><v>1</v></c></row>')), /XLSX_TOO_BIG/); assert.throws(() => readXlsx(xlsx('<row r="9"><c r="XFD1"><v>1</v></c></row>')), /XLSX_TOO_BIG/);
  await assert.rejects(extractXlsx(xlsx(`<row><c r="A1"><v>1</v></c></row>${' '.repeat(31 * 1024 * 1024)}`)));
  const b = xlsx('<sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1"/><c r="C1"><v>2.5</v></c></row><row r="2"/><row r="3"><c r="B3" t="inlineStr"><is><t>x &amp; y</t></is></c><c r="C3"><f>A1*2</f></c></row></sheetData>', '<sst><si><r><t>Xin </t></r><r><t xml:space="preserve">chào</t></r></si></sst>');
  assert.equal((await extractXlsx(b)).text, '## Trang tính "A"\nXin chào,,2.5\n,x & y,=A1*2');
  const [s] = readXlsx(b); assert.deepEqual([...s.cells], [['A1', 'Xin chào'], ['C1', 2.5], ['B3', 'x & y'], ['C3', '=A1*2']]); assert.deepEqual([s.maxRow, s.maxCol], [3, 3]);
});

test('khoiXml: như regex cũ trên XML đúng chuẩn; thẻ tự đóng không nuốt khối sau', () => {
  const cu = (x: string) => [...x.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map((m) => [m[1], m[2] ?? null]);
  for (const x of ngauNhien(['<c>', '<c r="1">', '</c>', '<c/>', '<c r="2"/>', 'a', '<v>', '</v>', ' '], 20_000)) {
    if (/<c[^>]*(?<!\/)>(?![\s\S]*<\/c>)/.test(x)) continue; // khối hở: bản cũ và mới đều bỏ, nhưng chỗ quét tiếp khác nhau
    assert.deepEqual([...khoiXml(x, 'c')].map((k) => [k.thuoc, k.trong]), cu(x), x);
  }
  assert.deepEqual([...khoiXml('<x:t>a</x:t><t>b</t><tab/>', 't', true)].map((k) => k.trong), ['a', 'b']); assert.equal(trongThe('<v/><v>1</v>', 'v'), '1');
  assert.equal(thuocTinh(' r:Id="x" Id="y"', 'Id'), 'y'); assert.equal(thuocTinh(' name=""', 'name'), ''); assert.equal(thuocTinh(' a="1"', 'b'), undefined);
});
