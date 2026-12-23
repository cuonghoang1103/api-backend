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
import { slideTrongBai } from '../services/courseTutor.cauMau.js';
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
import { colName, loiDocXlsx, oCoNoiDung, readXlsx } from '../services/work/xlsxStyled.js';
import { pickMeta } from '../services/hub.service.js';
import { layYoutubeId } from '../services/khamPha/khamPha.js';
import { maYouTube } from '../services/nhac/nguonPhat.js';
import { parseYoutubeId } from '../services/voiceHub/voice.service.js';
import { plainText } from '../services/work/chatRules.js';
import { importFile, parseDrawio } from '../services/work/diagramImport.js';
import { markdownToTiptap } from '../services/work/docMarkdown.js';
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
  const b = xlsx('<sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1"/><c r="C1"><v>2.5</v></c></row><row r="2"/><row r="3"><c r="B3" t="inlineStr"><is><t>x &amp; y</t></is></c><c r="C3"><f>A1*2</f></c></row></sheetData>', '<sst><si><r><t>Xin </t></r><r><t xml:space="preserve">chào</t></r></si></sst>');
  assert.equal((await extractXlsx(b)).text, '## Trang tính "A"\nXin chào,,2.5\n,x & y,=A1*2');
  const [s] = readXlsx(b); assert.deepEqual([...s.cells], [['A1', 'Xin chào'], ['C1', 2.5], ['B3', 'x & y'], ['C3', '=A1*2']]); assert.deepEqual([s.maxRow, s.maxCol], [3, 3]);
});

test('Excel CT Work: hàng trăm nghìn ô trống kẻ khung đọc nhanh; đọc đúng như duyệt từng ô; lỗi nói đúng lý do', () => {
  const trong = Array.from({ length: 400 }, (_, r) => `<row r="${r + 1}">${Array.from({ length: 1000 }, (_, c) => `<c r="${colName(c + 1)}${r + 1}" s="3"/>`).join('')}<c r="A${r + 1}"><v>${r}</v></c></row>`).join('');
  const b = xlsx(trong); nhanh('400.000 ô trống', () => assert.equal(readXlsx(b)[0].cells.size, 400), 1000);
  for (const x of ngauNhien(['<c r="A1">', '<c r="B2" s="1"/>', '<c r="C3" t="str">', '<c>', '<c/>', '</c>', '</c >', '</col>', '<cols>', '<col min="1"/>', '<v>1</v>', '<v>', '</v>', '<f>A1</f>', '<', '>', ' ', 'x'], 40_000)) {
    assert.deepEqual([...oCoNoiDung(x)], [...khoiXml(x, 'c')].filter((k) => k.trong).map((k) => ({ thuoc: k.thuoc, trong: k.trong })), x);
  }
  assert.match(loiDocXlsx(new Error('XLSX_TOO_SLOW'), 'hỏng'), /took too long to read/); assert.match(loiDocXlsx(new Error('XLSX_TOO_BIG'), 'hỏng'), /too large/); assert.equal(loiDocXlsx(new Error('NOT_XLSX'), 'hỏng'), 'hỏng');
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

test('AI Chat đọc Excel lớn: lấy các dòng đầu rồi dừng, không từ chối cả tệp', async () => {
  const dong = (i: number) => `<row r="${i + 1}">${Array.from({ length: 10 }, (_, c) => `<c r="${'ABCDEFGHIJ'[c]}${i + 1}" t="s"><v>${i * 10 + c}</v></c>`).join('')}</row>`;
  const N = 120_000; const si: string[] = []; const ds: string[] = [];
  for (let i = 0; i < N; i++) { ds.push(dong(i)); for (let c = 0; c < 10; c++) si.push(`<si><t>Sinh viên số ${i} cột ${c}</t></si>`); }
  const b = xlsx(`<sheetData>${ds.join('')}</sheetData>`, `<sst>${si.join('')}</sst>`); const t = performance.now(); const { text, pages } = await extractXlsx(b);
  assert.ok(performance.now() - t < 4_000); const d = text.split('\n'); assert.equal(pages, 1); assert.equal(d.length, 402);
  assert.equal(d[1], Array.from({ length: 10 }, (_, c) => `Sinh viên số 0 cột ${c}`).join(',')); assert.match(d[400], /^Sinh viên số 399 cột 0,.*cột 9$/); assert.equal(d[401], '[… chỉ lấy 400 dòng đầu]');
  // Tệp nở quá trần ở phần đuôi vẫn đọc được phần đầu; phần đầu không có gì thì báo là chưa đọc.
  assert.match((await extractXlsx(xlsx(`<row><c r="A1"><v>1</v></c></row>${' '.repeat(31 * 1024 * 1024)}`))).text, /^## Trang tính "A"\n1\n\[… chỉ lấy 1 dòng đầu\]$/);
  assert.match((await extractXlsx(xlsx(' '.repeat(31 * 1024 * 1024)))).text, /quá lớn/);
});

const VE = (trong: string) => `<mxfile><diagram name="Trang">${`<mxGraphModel><root>${trong}</root></mxGraphModel>`}</diagram></mxfile>`;
test('nhập draw.io: chuỗi thẻ mở lặp lại 3 MB; tệp thường đọc đúng', () => {
  for (const m of ['<object>', '<object><mxCell>', '<mxCell>', '<mxCell id="a" ', '<UserObject label="a">', '<mxCell id="1" vertex="1"><mxGeometry>', '<mxGeometry ', '<diagram>']) {
    for (const s of [VE(m.repeat(3 * MB / m.length)), `<mxfile>${m.repeat(3 * MB / m.length)}`]) nhanh(`parseDrawio ${m}`, () => thu(() => parseDrawio(s)), 400);
  }
  nhanh('mxPoint', () => thu(() => parseDrawio(VE(`<mxCell id="1" vertex="1"><mxGeometry>${'<mxPoint as="offset"'.repeat(50_000)}</mxGeometry></mxCell>`))), 400);
  const [p] = parseDrawio(VE('<mxCell id="0"/><object label="Khách &lt;b&gt;hàng&lt;/b&gt;" id="a"><mxCell style="rhombus" vertex="1" parent="0"><mxGeometry x="5" y="6" width="70" height="30" as="geometry"/></mxCell></object><mxCell id="b" value="Đơn" vertex="1" parent="0"><mxGeometry x="1" y="2" width="3" height="4" as="geometry"><mxPoint x="9" y="8" as="offset"/></mxGeometry></mxCell><mxCell id="e" edge="1" source="a" target="b" value="đặt" parent="0"/>'));
  assert.deepEqual(p.nodes.map((n) => [n.id, n.label, n.shape, n.x, n.w]), [['a', 'Khách hàng', 'rhombus', 5, 70], ['b', 'Đơn', 'rect', 1, 3]]); assert.deepEqual(p.edges.map((e) => [e.source, e.target, e.label]), [['a', 'b', 'đặt']]);
  assert.throws(() => importFile({ fileName: 'x.sql', content: '[' }), /CREATE TABLE/);
});

test('trang Docs từ Markdown: dấu nhấn và danh sách lồng dở dang bị cắt theo hạn với câu lỗi rõ, trang thường không đổi', () => {
  for (const m of ['**a', '1. ', '> ']) {
    const t = performance.now(); assert.throws(() => markdownToTiptap(m.repeat(300_000 / m.length), { hanMs: 700 }), /took too long/); assert.ok(performance.now() - t < 5_000);
  }
  assert.equal(markdownToTiptap('# Tiêu đề\n\n- a\n- **b**').title, 'Tiêu đề');
});

test('og:title có dấu lớn hơn, bé hơn; link có ngoặc trong địa chỉ', () => {
  const m = (h: string) => pickMeta(h, ['og:title']);
  assert.equal(m('<meta property="og:title" content="Docs > API <v2>">'), 'Docs > API <v2>'); assert.equal(m("<meta content='It\'s' name=x><meta content='a > b' property='og:title' />"), 'a > b');
  assert.equal(m('<meta name="og:title" content=Ngắn>'), 'Ngắn'); assert.equal(m('<meta property="og:title" content="hở'), null);
  do_('pickMeta', m, ['<meta ', '<meta a="', "<meta a='", '<meta a=b ', '<meta "', '<'], 2 * MB);
  const L = '[Java](https://en.wikipedia.org/wiki/Java_(programming_language))';
  assert.equal(plainText(`Xem ${L} nhé`), 'Xem Java nhé'); assert.equal(excerptOf(`Xem ${L} nhé`), 'Xem Java nhé');
  assert.deepEqual(parseImport(`- ${L}`).rows.map((x) => [x.title, x.url]), [['Java', 'https://en.wikipedia.org/wiki/Java_(programming_language)']]);
  do_('plainText', plainText, ['[a](', '](', '(', '[a](b(', '![', '[a](b()'], 20_000); do_('excerptOf', (s) => excerptOf(s), ['[a](', '](', '(', '[a](b(', '[a](b()'], 20_000);
  for (const f of [layYoutubeId, maYouTube, parseYoutubeId]) do_(f.name, f, ['youtube.com/watch?', 'youtube.com/watch?a&', 'youtu.be/', 'v='], 200_000);
  assert.deepEqual(parseStateValues('Pending or\nApproved'), ['Pending', 'Approved']);
});

test('đọc slide trong bài (HTML 2 MB): chuỗi thẻ mở lặp lại; chú thích và ảnh thường đọc đúng', () => {
  do_('slideTrongBai', slideTrongBai, ['<p class="chu-thich">', '<p class="chu-thich"><strong>', '<p class="chu-thich"><strong>A</strong> slide 1/2 ', '<img ', '<img alt="', '<img alt="A slide 1:" ', '<img alt="A slide 1:"> <p class="chu-thich"><span class="ml-en">', '<strong>', ' '], 2 * MB, '', 400);
  const b = '<img src="x" alt="ACC &amp; B slide 3: Tài sản > nợ"> <p class="chu-thich"><span class="ml-en">📑 <strong>ACC &amp; B</strong> · slide 3/40 — Assets</span><span class="ml-vi">📑 <strong>ACC &amp; B</strong> · slide 3/40 — Tài sản</span></p><p class="chu-thich">không phải slide</p>';
  const x = slideTrongBai(b).get('ACC & B#3'); assert.deepEqual([x?.ten[0], x?.ten.includes('Assets'), x?.so], ['Tài sản > nợ', true, 3]);
});
