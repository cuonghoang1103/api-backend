/**
 * Lõi ô soạn Code Lab (mục 65):
 *   npx tsx --test frontend/src/components/code-lab/editor/soanLogic.test.ts
 *
 * Ký hiệu trong ca kiểm: `|` = con trỏ, `[...]` = vùng chọn.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  apSua, batTatChuThich, donViThutLe, doiDong, goKyTu, hoNgon, nhanDoiDong, thutLe, xoaLui, xuongDong, type Ho, type Sua, type Vao,
} from './soanLogic';
import { layGoiY, moRongDoanMau } from './goiY';

/** "ab|c" / "a[bc]d" ⇒ Vao */
function vao(mau: string, ho: Ho = 'js'): Vao {
  if (mau.includes('[')) {
    const s = mau.indexOf('[');
    const e = mau.indexOf(']') - 1;
    return { text: mau.replace('[', '').replace(']', ''), s, e, ho };
  }
  const s = mau.indexOf('|');
  return { text: mau.replace('|', ''), s, e: s, ho };
}
/** Áp phép sửa rồi in lại với `|` / `[...]` */
function ra(v: Vao, sua: Sua | null): string {
  if (!sua) return '(trình duyệt tự xử lý)';
  const t = apSua(v.text, sua);
  if (sua.chonDau === sua.chonCuoi) return t.slice(0, sua.chonDau) + '|' + t.slice(sua.chonDau);
  return t.slice(0, sua.chonDau) + '[' + t.slice(sua.chonDau, sua.chonCuoi) + ']' + t.slice(sua.chonCuoi);
}
const go = (mau: string, ch: string, ho: Ho = 'js') => { const v = vao(mau, ho); return ra(v, goKyTu(v, ch)); };

describe('hoNgon', () => {
  it('nhận đúng họ', () => {
    assert.equal(hoNgon('src/App.js', 'javascript', "import { useState } from 'react';"), 'jsx');
    assert.equal(hoNgon('src/App.jsx', 'jsx'), 'jsx');
    assert.equal(hoNgon('main.js', 'javascript', 'function f() {}'), 'js');
    assert.equal(hoNgon('solution.py', 'python'), 'python');
    assert.equal(hoNgon('Solution.java', 'java'), 'java');
    assert.equal(hoNgon('query.sql', 'sql'), 'sql');
  });
  it('đơn vị thụt lề theo tệp', () => {
    assert.equal(donViThutLe('class A {\n    int x;\n}', 'java'), '    ');
    assert.equal(donViThutLe('if (a) {\n  b();\n}', 'java'), '  ');
    assert.equal(donViThutLe('', 'python'), '    ');
    assert.equal(donViThutLe('', 'js'), '  ');
    assert.equal(donViThutLe('def f():\n\treturn 1', 'python'), '\t');
  });
});

describe('goKyTu — tự đóng cặp (tái hiện: gõ "(" không tự đóng)', () => {
  it('ngoặc', () => {
    assert.equal(go('console.log|', '('), 'console.log(|)');
    assert.equal(go('f(|)', '['), 'f([|])');
    assert.equal(go('if (a) |', '{'), 'if (a) {|}');
  });
  it('không tự đóng khi ngay sau là chữ', () => {
    assert.equal(go('|abc', '('), '(trình duyệt tự xử lý)');
  });
  it('bọc vùng chọn', () => {
    assert.equal(go('x = [a + b]', '('), 'x = ([a + b])');
    assert.equal(go('say [hi]', '"'), 'say "[hi]"');
  });
  it('nhảy qua dấu đóng có sẵn', () => {
    assert.equal(go('f(a|)', ')'), 'f(a)|');
    assert.equal(go('s = "ab|"', '"'), 's = "ab"|');
  });
  it('nháy: không đóng trong từ (don\'t), sau \\, hay f"…"', () => {
    assert.equal(go("don|", "'"), '(trình duyệt tự xử lý)');
    assert.equal(go('s = "\\|', '"'), '(trình duyệt tự xử lý)');
    assert.equal(go('x = |', "'"), "x = '|'");
    assert.equal(go('print(f|)', '"', 'python'), '(trình duyệt tự xử lý)');
  });
  it('backtick chỉ cho JS', () => {
    assert.equal(go('const s = |', '`'), 'const s = `|`');
    assert.equal(go('x = |', '`', 'python'), '(trình duyệt tự xử lý)');
  });
  it('JSX: tự đóng thẻ, bỏ qua => và thẻ rỗng', () => {
    assert.equal(go('return <div className="a"|', '>', 'jsx'), 'return <div className="a">|</div>');
    assert.equal(go('<Route path="/" element={<Home />}|', '>', 'jsx'), '<Route path="/" element={<Home />}>|</Route>');
    assert.equal(go('const f = (a) =|', '>', 'jsx'), '(trình duyệt tự xử lý)');
    assert.equal(go('<input type="text"|', '>', 'jsx'), '(trình duyệt tự xử lý)');
    assert.equal(go('<br /|', '>', 'jsx'), '(trình duyệt tự xử lý)');
    assert.equal(go('if (a <b|', '>', 'js'), '(trình duyệt tự xử lý)');
  });
});

describe('xoaLui', () => {
  it('xoá cả cặp rỗng', () => {
    const v = vao('f(|)');
    assert.equal(ra(v, xoaLui(v)), 'f|');
  });
  it('lùi một bậc thụt lề', () => {
    const v = vao('if (a) {\n    |', 'java');
    assert.equal(ra(v, xoaLui(v)), 'if (a) {\n|');
  });
  it('bình thường ⇒ trình duyệt', () => {
    const v = vao('ab|c');
    assert.equal(xoaLui(v), null);
  });
});

describe('xuongDong — giữ thụt lề', () => {
  it('tách {|} thành ba dòng', () => {
    const v = vao('function f() {|}');
    assert.equal(ra(v, xuongDong(v)), 'function f() {\n  |\n}');
  });
  it('giữ thụt lề dòng trên', () => {
    const v = vao('  const a = 1;|');
    assert.equal(ra(v, xuongDong(v)), '  const a = 1;\n  |');
  });
  it('Python: sau ":" thụt thêm', () => {
    const v = vao('def f(x):|', 'python');
    assert.equal(ra(v, xuongDong(v)), 'def f(x):\n    |');
  });
  it('JSX: <div>|</div>', () => {
    const v = vao('  <div>|</div>', 'jsx');
    assert.equal(ra(v, xuongDong(v)), '  <div>\n    |\n  </div>');
  });
});

describe('thutLe / Shift+Tab', () => {
  it('Tab không chọn ⇒ chèn một bậc', () => {
    const v = vao('a|', 'python');
    assert.equal(ra(v, thutLe(v, false)), 'a    |');
  });
  it('Tab có chọn nhiều dòng ⇒ thụt mọi dòng, không xoá chữ', () => {
    const v = vao('[a\nb]\nc');
    assert.equal(ra(v, thutLe(v, false)), '  [a\n  b]\nc');
  });
  it('Shift+Tab ⇒ lùi dòng hiện tại', () => {
    const v = vao('    ret|urn 1', 'java');
    assert.equal(ra(v, thutLe(v, true)), 'ret|urn 1');
  });
  it('Shift+Tab ở dòng không thụt ⇒ để trình duyệt (không ăn phím vô ích)', () => {
    const v = vao('a|');
    assert.equal(thutLe(v, true), null);
  });
});

describe('Ctrl+/ chú thích', () => {
  it('thêm rồi bỏ //', () => {
    const v = vao('  [a();\n  b();]');
    const s1 = batTatChuThich(v)!;
    assert.equal(apSua(v.text, s1), '  // a();\n  // b();');
    const v2: Vao = { text: apSua(v.text, s1), s: 0, e: 0, ho: 'js' };
    assert.equal(apSua(v2.text, batTatChuThich({ ...v2, e: v2.text.length })!), '  a();\n  b();');
  });
  it('Python dùng #, SQL dùng --', () => {
    const p = vao('x = 1|', 'python');
    assert.equal(apSua(p.text, batTatChuThich(p)!), '# x = 1');
    const q = vao('SELECT 1|', 'sql');
    assert.equal(apSua(q.text, batTatChuThich(q)!), '-- SELECT 1');
  });
});

describe('Alt+↑/↓ và nhân đôi dòng', () => {
  it('dời dòng xuống rồi lên', () => {
    const v = vao('a|\nb\nc');
    assert.equal(ra(v, doiDong(v, false)), 'b\na|\nc');
    const w = vao('a\nb|\nc');
    assert.equal(ra(w, doiDong(w, true)), 'b|\na\nc');
    assert.equal(doiDong(vao('a|\nb'), true), null);
  });
  it('nhân đôi', () => {
    const v = vao('x = 1|\ny');
    assert.equal(ra(v, nhanDoiDong(v)), 'x = 1\nx = 1|\ny');
  });
});

describe('layGoiY (tái hiện: "console." và Ctrl+Space không hiện gợi ý)', () => {
  it('console. ⇒ log đứng đầu', () => {
    const t = 'console.';
    const g = layGoiY(t, t.length, 'js')!;
    assert.ok(g);
    assert.equal(g.muc[0].nhan, 'log');
    assert.equal(g.muc[0].chen, 'log($0)');
  });
  it('System.out. (Java) ⇒ println', () => {
    const t = 'System.out.pr';
    const g = layGoiY(t, t.length, 'java')!;
    assert.deepEqual(g.muc.map((m) => m.nhan).slice(0, 2).sort(), ['print', 'println'].sort());
    assert.equal(g.tienTo, 'pr');
  });
  it('Python: list.ap ⇒ append; tiền tố khớp từ khoá', () => {
    assert.equal(layGoiY('xs.ap', 5, 'python')!.muc[0].nhan, 'append');
    assert.ok(layGoiY('ret', 3, 'python')!.muc.some((m) => m.nhan === 'return'));
  });
  it('React: useS ⇒ useState; gõ 1 ký tự không tự bật, Ctrl+Space thì bật', () => {
    assert.ok(layGoiY('const [a, b] = useS', 19, 'jsx')!.muc.some((m) => m.nhan === 'useState'));
    assert.equal(layGoiY('u', 1, 'jsx'), null);
    assert.ok(layGoiY('u', 1, 'jsx', true));
  });
  it('tên trong tệp', () => {
    const t = 'const totalPrice = 1;\ntot';
    assert.ok(layGoiY(t, t.length, 'js')!.muc.some((m) => m.nhan === 'totalPrice'));
  });
  it('không tự bật trong chú thích hay chuỗi', () => {
    const t = '// console';
    assert.equal(layGoiY(t, t.length, 'js'), null);
    const s = 'const s = "cons';
    assert.equal(layGoiY(s, s.length, 'js'), null);
  });
  it('đoạn mẫu: $0 là con trỏ, dòng sau theo thụt lề', () => {
    const r = moRongDoanMau('for (let i = 0; i < $0; i++) {\n  \n}', '    ');
    assert.equal(r.chen, 'for (let i = 0; i < ; i++) {\n      \n    }');
    assert.equal(r.conTro, 'for (let i = 0; i < '.length);
  });
});
