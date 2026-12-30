/**
 * So kết quả console với kết quả mẫu, từng dòng — hàm thuần, chạy trong trình duyệt, không AI.
 *   npx tsx --test frontend/src/components/code-lab/kiemBai/soKetQua.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { boDongLenh, boPhanGo, goiY, docTuKiem, doanLech, laTuKiem, khacNhauTrongDong, soKetQua, tachDong } from './soKetQua';

const MAU = 'Deposited 500\nWithdrew 100\nLan Anh: 650\nTransactions: 3\n';

describe('so kết quả console', () => {
  it('giống hệt thì khớp; khoảng trắng cuối dòng, dòng trống cuối và CRLF không tính', () => {
    assert.equal(soKetQua(MAU, MAU).khop, true);
    assert.equal(soKetQua(MAU, 'Deposited 500  \r\nWithdrew 100\r\nLan Anh: 650\t\r\nTransactions: 3\r\n\r\n\r\n').khop, true);
    assert.equal(soKetQua('a\nb', 'a\rb').khop, true); // máy Mac cũ, vài terminal chỉ in \r
  });

  it('chỉ đúng dòng lệch đầu tiên và nói lệch kiểu gì', () => {
    const r = soKetQua(MAU, 'Deposited 500\nWithdrew 90\nLan Anh: 660\nTransactions: 3');
    assert.equal(r.khop, false);
    assert.deepEqual([r.lech?.dong, r.lech?.kieu, r.lech?.mong, r.lech?.thay], [2, 'so', 'Withdrew 100', 'Withdrew 90']);
    assert.equal(r.soLech, 2);
  });

  it('nhận ra hoa thường, khoảng trắng, dấu câu, dấu tiếng Việt, nội dung', () => {
    const kieu = (a: string, b: string) => soKetQua(a, b).lech?.kieu;
    assert.equal(kieu('Hello World', 'hello world'), 'hoaThuong');
    assert.equal(kieu('Total: 5', 'Total:5'), 'khoangTrang');
    assert.equal(kieu('  indented', 'indented'), 'khoangTrang');
    assert.equal(kieu('Total: 5', 'Total 5.'), 'dauCau');
    assert.equal(kieu('Đã giải xong', 'Da giai xong'), 'dauViet');
    assert.equal(kieu('Accepted', 'Rejected'), 'noiDung');
  });

  it('thiếu một dòng ở giữa thì báo thiếu đúng dòng đó, không tô đỏ cả phần sau', () => {
    const r = soKetQua('a\nb\nc\nd', 'a\nc\nd');
    assert.deepEqual([r.lech?.kieu, r.lech?.dong, r.lech?.mong, r.lech?.thay], ['thieuDong', 2, 'b', null]);
    assert.equal(r.soLech, 1);
  });

  it('thừa một dòng thì chỉ đúng dòng thừa; hết sớm thì là thiếu dòng', () => {
    const thua = soKetQua('a\nb', 'a\nDEBUG x\nb');
    assert.deepEqual([thua.lech?.kieu, thua.lech?.thay, thua.lech?.mong], ['thuaDong', 'DEBUG x', null]);
    const het = soKetQua('a\nb\nc', 'a\nb');
    assert.deepEqual([het.lech?.kieu, het.lech?.dong], ['thieuDong', 3]);
  });

  it('dòng trống ở giữa là kết quả thật, thiếu thì báo', () => {
    assert.deepEqual(soKetQua('a\n\nb', 'a\nb').lech?.kieu, 'thieuDong');
  });

  it('chữ Việt gõ tổ hợp dấu rời và dựng sẵn là một', () => {
    const roi = 'Số dư của Nguyễn Ánh'.normalize('NFD');
    assert.notEqual(roi, 'Số dư của Nguyễn Ánh');
    assert.equal(soKetQua('Số dư của Nguyễn Ánh', roi).khop, true);
  });

  it('bỏ dòng nhắc lệnh của bash, zsh, PowerShell, cmd, Python; bỏ chữ của IDE và mã màu', () => {
    for (const lenh of [
      '$ java Main < tests/1.in', 'lan@MacBook-Pro src % java Main', 'root@web01:~/app# node index.js', '(venv) lan@pc:~$ python a.py',
      'PS C:\\Users\\Lan\\src> java Main', 'C:\\Users\\Lan>java Main', '>>> chay()', '➜  src git:(main) ✗ node a.js', 'bash-3.2$ sh a.sh', '~/bai1 $ node a.js',
      '/Library/Java/JavaVirtualMachines/jdk-21/Contents/Home/bin/java -javaagent:/idea_rt.jar Main', 'run:',
    ]) assert.equal(soKetQua(MAU, `${lenh}\n${MAU}`).khop, true, lenh);
    assert.equal(soKetQua(MAU, `${MAU}\nProcess finished with exit code 0\n`).khop, true);
    assert.equal(soKetQua(MAU, `run:\n${MAU}BUILD SUCCESSFUL (total time: 0 seconds)\n`).khop, true);
    assert.equal(soKetQua(MAU, `${MAU}lan@MacBook-Pro src % `).khop, true);
    assert.equal(soKetQua('ok', '\u001b[32mok\u001b[0m').khop, true);
  });

  it('không bỏ nhầm: dòng giống dấu nhắc mà đề có thật, hay tiền "$ 500", vẫn được giữ', () => {
    assert.deepEqual(boDongLenh(['$ 500', '% of total', '# Title', '> quote'], []).dong, ['$ 500', '% of total', '# Title', '> quote']);
    assert.equal(soKetQua('$ echo hi\nhi', '$ echo hi\nhi').khop, true);
    assert.equal(soKetQua('$ echo hi\nhi', 'hi').lech?.kieu, 'thieuDong');
  });

  it('chữ người học gõ vào (terminal in lại) không tính là lệch', () => {
    const mau = 'ID: Name: Registered M007 An\n';
    const r = soKetQua(mau, '$ java Main\nID: M007\nName: An\nRegistered M007 An\n', { nhap: 'M007\nAn\n' });
    assert.equal(r.khop, true); assert.equal(r.boGo, 2);
    // không có phần gõ vào thì vẫn so thẳng
    assert.equal(soKetQua(mau, mau, { nhap: 'M007\nAn\n' }).khop, true);
    // dòng gõ trống
    assert.equal(boPhanGo('ID: \nEmpty\nID: x\nok\n', 'ID: Empty\nID: ok\n', '\nx\n').chu, 'ID: Empty\nID: ok\n');
  });

  it('gõ vào mà vẫn sai thì vẫn chỉ ra chỗ sai', () => {
    const r = soKetQua('ID: Name: Registered M007 An', 'ID: M007\nName: An\nRegistered M007 Anh', { nhap: 'M007\nAn' });
    assert.equal(r.khop, false); assert.equal(r.lech?.kieu, 'noiDung');
  });

  it('khoanh đúng đoạn chữ khác nhau trong một dòng', () => {
    assert.deepEqual(khacNhauTrongDong('Lan Anh: 650', 'Lan Anh: 660'), { mong: [9, 12], thay: [9, 12] });
    assert.deepEqual(khacNhauTrongDong('abc', 'abXc'), { mong: [0, 3], thay: [0, 4] });
    // không cắt đôi một emoji
    const k = khacNhauTrongDong('ok 😀', 'ok 😁'); assert.deepEqual(k, { mong: [3, 5], thay: [3, 5] });
  });

  it('dán rỗng, chỉ có dòng lệnh, hay quá dài: không vỡ', () => {
    assert.equal(soKetQua(MAU, '').trong, true); assert.equal(soKetQua(MAU, '$ java Main\n').trong, true); assert.equal(soKetQua(MAU, '').khop, false);
    const dai = Array.from({ length: 5000 }, (_, i) => `dòng ${i}`).join('\n'); const t = performance.now();
    const r = soKetQua(dai, dai.replace('dòng 4000', 'dòng x')); assert.ok(performance.now() - t < 1500); assert.equal(r.lech?.dong, 4001);
  });

  it('gợi ý mỗi kiểu lệch chỉ một bước, đủ hai tiếng, không chép kết quả đúng vào', () => {
    for (const [a, b] of [['Hello', 'hello'], ['a b', 'ab'], ['a.', 'a'], ['Đá', 'Da'], ['n 5', 'n 6'], ['BIMAT', 'khac'], ['a\nBIMAT', 'a'], ['a', 'a\nb']]) {
      const l = soKetQua(a, b).lech!; const [vi, en] = goiY(l); assert.ok(vi && en && vi !== en); assert.doesNotMatch(vi + en, /BIMAT/); assert.match(vi, /[Dd]òng \d+/); assert.match(en, /[Ll]ine \d+/);
    }
  });

  it('tách dòng: bỏ dòng trống cuối, giữ dòng trống đầu của mẫu', () => { assert.deepEqual(tachDong('\na \r\n\n'), ['', 'a']); });
  it('tô chỗ lệch ở kiểm mẫu: chỉ khi hai giá trị còn phần giống nhau', () => { assert.deepEqual(doanLech('[1, 2, 3]', '[1, 5, 3]'), { mong: [4, 5], thay: [4, 5] }); for (const [a, b] of [['abc', 'xyz'], ['"a"', ''], ['x', 'x'], ['[1,2]', 'TypeError: Cannot read properties of undefined']]) assert.equal(doanLech(a, b), null, b); });
  it('bài Linux tự kiểm: đọc dòng ĐẠT hay CHƯA ĐẠT cuối cùng, giữ mấy dòng báo ngay trước nó', () => {
    assert.ok(laTuKiem('ĐẠT') && laTuKiem('ĐẠT\n')); assert.ok(!laTuKiem('Balance') && !laTuKiem('Kết quả: ĐẠT') && !laTuKiem(''));
    assert.deepEqual(docTuKiem('an@may:~/lab$ bash check.sh\nĐẠT\nan@may:~/lab$ '), { dat: true, truoc: [] });
    assert.deepEqual(docTuKiem('an@may:~$ bash check.sh\nChưa có tệp so-luong.txt.\nCHƯA ĐẠT. Check failed / Lệnh kiểm thất bại (1)\n$ '), { dat: false, truoc: ['Chưa có tệp so-luong.txt.'] });
    assert.equal(docTuKiem('CHƯA ĐẠT. Check failed\n$ mkdir a\n$ bash check.sh\nĐẠT').dat, true); assert.equal(docTuKiem('ĐẠT\n$ rm a\n$ bash check.sh\nThiếu a\nCHƯA ĐẠT. x').dat, false); assert.deepEqual(docTuKiem('ĐẠT\n$ bash check.sh\nThiếu a\nCHƯA ĐẠT. x').truoc, ['Thiếu a']);
    assert.equal(docTuKiem("  printf '%s\\n' 'ĐẠT'\nelse").dat, null); assert.equal(docTuKiem('Lab: /tmp/linux-01').dat, null); assert.equal(docTuKiem('ĐẠT'.normalize('NFD')).dat, true); assert.equal(docTuKiem('chưa ĐẠT đâu').dat, null);
  });
  it('bài viết hàm: mẫu là GIÁ TRỊ trả về, cách console in giá trị đó không tính là lệch', () => {
    const k = (m: string, t: string) => soKetQua(m, t, { giaTri: true }).khop; for (const [m, t] of [['"J4"', 'J4'], ['[1,2]', '[ 1, 2 ]'], ['{"a":[1,"x"]}', "{ a: [ 1, 'x' ] }"], ['true', 'True'], ['null', 'None']]) assert.ok(k(m, t), `${m} ${t}`);
    for (const [m, t] of [['"J4"', 'J3'], ['[1,2]', '[1,2,3]'], ['"a b"', 'ab'], ['12', '1 2'], ['"True story"', 'true story']]) assert.ok(!k(m, t), `${m} ${t}`); assert.ok(!soKetQua('"J4"', 'J4').khop); assert.equal(soKetQua('"J4"', 'J5', { giaTri: true }).lech?.thay, 'J5');
  });
  it('tô theo TỪ hoặc số trọn vẹn, không cắt đôi chữ', () => {
    const k = (a: string, b: string) => { const r = khacNhauTrongDong(a, b); return [a.slice(...r.mong), b.slice(...r.thay)]; };
    for (const [a, b, x, y] of [['withdraw 1 -> false', 'withdraw 1 -> true', 'false', 'true'], ['  A=50000 B=0', '  A=49999 B=0', '50000', '49999'], ['Tổng: 1.250.000đ', 'Tổng: 1.350.000đ', '1.250.000', '1.350.000'], ['x = -5', 'x = 5', '-5', '5'], ['Nguyễn An', 'Nguyen An', 'Nguyễn', 'Nguyen'], ['"J4"', '"J5"', 'J4', 'J5'], ['a b', 'a  b', '', ' '], ['a, b', 'a b', ',', '']]) assert.deepEqual(k(a, b), [x, y], `${a} | ${b}`);
  });
});
