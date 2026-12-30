/**
 * Mở tệp bài làm từ máy: đọc trong trình duyệt, ghép đúng tên tệp của đề.
 *   npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/components/code-lab/kiemBai/napTep.test.ts
 */
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { describe, it } from 'node:test';
import { taoZip } from '../zipNho';
import { docCacTep, docChu, ghepTep, tenSach, TRAN_TEP, type TepMay } from './napTep';

const tep = (name: string, noi: string | Uint8Array, size?: number): TepMay => { const b = typeof noi === 'string' ? new TextEncoder().encode(noi) : noi; return { name, size: size ?? b.length, arrayBuffer: async () => b.slice().buffer as ArrayBuffer }; };
const F = (name: string, code = 'cũ') => ({ name, language: 'java', code });

describe('mở tệp bài làm từ máy', () => {
  it('tên lạ: bỏ đường dẫn thoát thư mục, ký tự điều khiển, ổ đĩa; giữ chữ Việt', () => {
    assert.equal(tenSach('..\\..\\Main.java'), 'Main.java'); assert.equal(tenSach('C:\\bai\\Main.java'), 'bai/Main.java'); assert.equal(tenSach('/etc/Main.java'), 'etc/Main.java');
    assert.equal(tenSach('Bài 1 (2).java'), 'Bài 1 (2).java'); assert.equal(tenSach('Ma\u0000in\n.java'), 'Main.java'); assert.equal(tenSach('Số.java'.normalize('NFD')), 'Số.java'); assert.equal(tenSach('../'), ''); assert.equal(tenSach(`${'a'.repeat(400)}.java`).length <= 160, true);
  });
  it('quá lớn thì không đọc; nhị phân, sai loại, tệp có khoá thì từ chối kèm lý do', async () => {
    let doc = 0; const to: TepMay = { name: 'To.java', size: TRAN_TEP + 1, arrayBuffer: async () => { doc += 1; return new ArrayBuffer(1); } };
    const r = await docCacTep([to, tep('a.class', 'x'), tep('Anh.java', new Uint8Array([0xca, 0xfe, 0, 1, 2])), tep('.env', 'KEY=1'), tep('Main.java', 'class Main {}')]);
    assert.equal(doc, 0); assert.deepEqual(r.tep.map((t) => t.name), ['Main.java']); assert.deepEqual(r.bo.map((b) => [b.ten, b.lyDo]), [['To.java', 'quaLon'], ['a.class', 'loaiKhac'], ['Anh.java', 'nhiPhan'], ['.env', 'loaiKhac']]);
  });
  it('nói dối kích thước vẫn bị chặn sau khi đọc', async () => { const r = await docCacTep([tep('a.js', 'x'.repeat(TRAN_TEP + 5), 3)]); assert.deepEqual([r.tep.length, r.bo[0].lyDo], [0, 'quaLon']); });
  it('đọc được UTF-8 có BOM và UTF-16 của Notepad; bảng mã khác thì báo', () => {
    assert.deepEqual(docChu(new Uint8Array([0xef, 0xbb, 0xbf, 0x61])), { chu: 'a' }); const u16 = new Uint8Array([0xff, 0xfe, 0x61, 0, 0x01, 0x1e]); assert.deepEqual(docChu(u16), { chu: 'aḁ' });
    assert.deepEqual(docChu(new Uint8Array([0x61, 0xe9, 0x62])), { loi: 'bangMa' }); assert.deepEqual(docChu(new Uint8Array([0x61, 0, 0x62])), { loi: 'nhiPhan' }); assert.deepEqual(docChu(new Uint8Array()), { chu: '' }); assert.deepEqual(docChu(new TextEncoder().encode('a\r\nb')), { chu: 'a\nb' });
  });
  it('mở được .zip ngay trong trình duyệt: bỏ thư mục gốc, bỏ build, .git, rác macOS', async () => {
    const z = taoZip([['src/Main.java', 'class Main {}'], ['src/Account.java', 'class Account {}'], ['build/Main.java', 'rác'], ['.git/config.txt', 'x'], ['nbproject/project.xml', 'x']].map(([name, code]) => ({ name: `du-an/${name}`, code })));
    const b = new Uint8Array(await z.arrayBuffer()); const r = await docCacTep([tep('bai.zip', b)]); assert.deepEqual(r.tep.map((t) => t.name).sort(), ['src/Account.java', 'src/Main.java']);
  });
  it('zip nén deflate; zip bom và zip hỏng thì từ chối, không nuốt bộ nhớ', async () => {
    const goi = (ten: string, noi: Uint8Array, khaiTo = noi.length) => { const n = new TextEncoder().encode(ten); const d = new Uint8Array(deflateRawSync(noi)); const dau = new DataView(new ArrayBuffer(30)); dau.setUint32(0, 0x04034b50, true); dau.setUint16(8, 8, true); dau.setUint16(26, n.length, true); const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(10, 8, true); c.setUint32(20, d.length, true); c.setUint32(24, khaiTo, true); c.setUint16(28, n.length, true); const k = new DataView(new ArrayBuffer(22)); k.setUint32(0, 0x06054b50, true); k.setUint16(8, 1, true); k.setUint16(10, 1, true); k.setUint32(12, 46 + n.length, true); k.setUint32(16, 30 + n.length + d.length, true); return new Uint8Array(Buffer.concat([new Uint8Array(dau.buffer), n, d, new Uint8Array(c.buffer), n, new Uint8Array(k.buffer)])); };
    const ok = await docCacTep([tep('a.zip', goi('Main.java', new TextEncoder().encode('class Main { /* đủ */ }')))]); assert.equal(ok.tep[0].code, 'class Main { /* đủ */ }');
    const bom = await docCacTep([tep('b.zip', goi('Main.java', new Uint8Array(30_000_000).fill(97), 10))]); assert.deepEqual([bom.tep.length, bom.bo[0].lyDo], [0, 'quaLon']);
    const hong = await docCacTep([tep('c.zip', 'không phải zip')]); assert.deepEqual([hong.tep.length, hong.bo[0].lyDo], [0, 'zipHong']);
  });
});

describe('ghép tệp vừa mở vào bài', () => {
  const T = (name: string, code = 'mới') => ({ name, code });
  it('trùng tên tệp thì vào đúng chỗ dù đề để trong src/, không phân biệt hoa thường; tệp khác giữ nguyên', () => {
    const r = ghepTep([F('src/Main.java'), F('src/Account.java'), F('tests/1.in')], [T('account.java')]); assert.deepEqual(r.files.map((f) => [f.name, f.code]), [['src/Main.java', 'cũ'], ['src/Account.java', 'mới'], ['tests/1.in', 'cũ']]); assert.deepEqual(r.thay, [{ tu: 'account.java', vao: 'src/Account.java' }]);
  });
  it('tệp mới thì thêm cạnh các tệp cùng loại; dữ liệu kiểm và máy tự chấm của đề không bị đè', () => {
    const r = ghepTep([F('src/Main.java'), F('tests/1.out'), F('cham.mjs')], [T('Bank.java'), T('tests/1.out'), T('cham.mjs')]); assert.deepEqual(r.files.map((f) => f.name), ['src/Main.java', 'tests/1.out', 'cham.mjs', 'src/Bank.java']); assert.equal(r.files[1].code, 'cũ'); assert.deepEqual(r.giuGoc, ['tests/1.out', 'cham.mjs']); assert.equal(r.files[3].language, 'java');
  });
  it('đề chỉ có một tệp mã: bai1.js vẫn vào solution.js; Java thường thì không đoán vì tên lớp phải trùng tên tệp', () => {
    assert.deepEqual(ghepTep([{ name: 'solution.js', language: 'javascript', code: 'cũ' }], [T('bai1.js')]).files, [{ name: 'solution.js', language: 'javascript', code: 'mới' }]); assert.deepEqual(ghepTep([F('Main.java')], [T('Bai1.java')]).files.map((f) => f.name), ['Main.java', 'Bai1.java']);
  });
  it('đề nhiều ngôn ngữ: .java vào Solution.java và chuyển sang Java, nháp ngôn ngữ khác còn nguyên', () => {
    const js = { name: 'solution.js', language: 'javascript', code: 'js của tôi' }; const r = ghepTep([js], [T('Bai1.java', 'class Solution {}'), T('Phu.java', 'class Phu {}')], { ngonCo: ['javascript', 'java', 'python'] }); assert.equal(r.ngon, 'java'); assert.deepEqual(r.files, [js, { name: 'Solution.java', language: 'java', code: 'class Solution {}' }]); assert.deepEqual(r.boQua, ['Phu.java']);
    assert.deepEqual(ghepTep([js], [T('x.py')], { ngonCo: ['javascript', 'python'] }).files[1].name, 'solution.py'); assert.equal(ghepTep([js], [T('a.js')], { ngonCo: ['javascript', 'java'] }).files[0].code, 'mới');
  });
  it('hai tệp trùng tên khác thư mục thì theo đường dẫn, không đè lẫn nhau', () => { const r = ghepTep([F('a/X.java'), F('b/X.java')], [T('b/X.java')]); assert.deepEqual(r.files.map((f) => f.code), ['cũ', 'mới']); });
});
