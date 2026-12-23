/** npx tsx --test frontend/src/lib/phongThi/chuDe.test.ts — các chuỗi lấy từ câu thật trong kho đề (mã câu ghi cạnh). */
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { canGiuDong, chuanChuDe, thutLeMa } from './chuDe';
import { thoatDauNhoHon } from '../dauNhoHon';
import { tachDoLa } from './dauDoLa';

test('rào Markdown (PRO192 D13#11, D12#35, MAS291 D33#45)', () => {
  assert.equal(chuanChuDe('<p>What is the output? ```java</p><pre><code>int x = -1;</code></pre><p>```</p>'), '<p>What is the output?</p><pre><code>int x = -1;</code></pre>');
  assert.equal(chuanChuDe('<p>Given:<br/>```java<br/>int[] arr = new int[100];<br/>```<br/>Which is correct?</p>'), '<p>Given:</p><pre><code class="language-java">int[] arr = new int[100];</code></pre><p>Which is correct?</p>');
  assert.equal(chuanChuDe('<p>Display.<br/><br/>```<br/>3 | 1 1 1<br/>4 | 4 6 7<br/>```<br/><br/>Which?</p>'), '<p>Display.</p><pre><code>3 | 1 1 1\n4 | 4 6 7</code></pre><p>Which?</p>');
});

test('thực thể thoát hai lần (WED201c D14#3, D17#5); câu hỏi về chính thực thể thì để nguyên (NODEJS PE-06, PRM392 FE3#1)', () => {
  assert.equal(chuanChuDe('&amp;lt;link rel=&quot;stylesheet&quot;&amp;gt;'), '&lt;link rel=&quot;stylesheet&quot;&gt;');
  assert.equal(chuanChuDe('<pre><code>&amp;<span class="hljs-keyword">lt</span>;p&amp;<span class="hljs-keyword">gt</span>;</code></pre>'), '<pre><code>&lt;p&gt;</code></pre>');
  for (const s of ['replaced by <code>&amp;amp;</code>, <code>&amp;lt;</code>', '&lt;Customer&gt;David &amp;amp; Jason&lt;/Customer&gt;']) assert.equal(chuanChuDe(s), s);
});

test('thẻ định dạng hiện thành chữ: chỉ đổi trong lời giải (JPD123 D2#1, FER202 FE10#21)', () => {
  assert.equal(chuanChuDe('is read &lt;b&gt;はんとし&lt;/b&gt;: 半', true), 'is read <b>はんとし</b>: 半');
  assert.equal(chuanChuDe('&lt;code&gt;&amp;lt;Col&amp;gt;&lt;/code&gt; or', true), '<code>&lt;Col&gt;</code> or');
  assert.equal(chuanChuDe('What does &lt;b&gt;x&lt;/b&gt; do?'), 'What does &lt;b&gt;x&lt;/b&gt; do?');
  assert.equal(chuanChuDe('<code>&lt;b&gt;x&lt;/b&gt;</code>', true), '<code>&lt;b&gt;x&lt;/b&gt;</code>');
});

test('dấu huyền ngược (PRJ301 FE15#42); chuỗi mẫu JavaScript, dấu lẻ và mã thì để nguyên', () => {
  assert.equal(chuanChuDe('Using the `&lt;jsp:taglib&gt;` directive.'), 'Using the <code>&lt;jsp:taglib&gt;</code> directive.');
  for (const s of ['log(`x = ${x}`)', 'Java 3.0 and `?', '<code>a`b`</code>', '<pre>`ls`</pre>']) assert.equal(chuanChuDe(s), s);
});

test('thẻ tô màu chen giữa từ tiếng Việt (CSD201 D31#6)', () => {
  assert.equal(chuanChuDe('<pre><code>while(cò<span class="hljs-built_in">n</span> ký <span class="hljs-built_in">t</span>ự)</code></pre>'), '<pre><code>while(còn ký tự)</code></pre>');
  const dung = '<pre><code><span class="hljs-keyword">int</span> x;</code></pre>';
  assert.equal(chuanChuDe(dung), dung);
});

test('mã mất thụt lề (CSD201 D12#18)', () => {
  assert.equal(
    thutLeMa('void printOut(int n)\n{if((n % 2) == 0)\nSystem.err.println("{");\nelse\nSystem.out.println(n);\nif(n == 0) return;\nelse\nprintOut(n-1);\n}'),
    'void printOut(int n)\n{   if((n % 2) == 0)\n        System.err.println("{");\n    else\n        System.out.println(n);\n    if(n == 0) return;\n    else\n        printOut(n-1);\n}',
  );
  assert.equal(thutLeMa('switch(x){\ncase 1:\na();\nbreak;\ndefault:\nb();\n}'), 'switch(x){\n    case 1:\n        a();\n        break;\n    default:\n        b();\n}');
  for (const s of ['class A {\n  int x;\n}\nclass B {}', '1. try {\n2. a();\n3. }\n4. b();', '{ ABD -> C ;\nCD -> A ;\nAC -> B ;\nAC -> D }', 'a {\nb({\nc({\nd', 'model User {\n- a(x)\n+ b(y)\n}']) assert.equal(thutLeMa(s), s);
  const bo = (s: string) => s.replace(/\s+/g, '');
  const m = 'class A{\nvoid f(){\nfor(;;)\nif(a)\nb();\n}\n}';
  assert.equal(bo(thutLeMa(m)), bo(m));
});

test('phương án là mã nhiều dòng thì giữ xuống dòng (CSD201 D1#21)', () => {
  assert.equal(canGiuDong('That&#39;s all!\n***\n**\n*'), true);
  for (const s of ['một dòng', '<pre>a\nb</pre>', '<p>a</p>\n<p>b</p>']) assert.equal(canGiuDong(s), false);
});

test('không mở đường cho mã chạy: phần dọn không tạo ra thẻ lạ hay thuộc tính, bộ lọc vẫn gỡ hết', () => {
  const nap = createRequire(import.meta.url);
  const { JSDOM } = nap('jsdom');
  const loc = nap('dompurify')(new JSDOM('').window);
  const DOC = [
    '&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;', '&lt;b onclick=x&gt;a&lt;/b&gt;', '&lt;code&gt;&lt;img src=x onerror=alert(1)&gt;&lt;/code&gt;', '`<img src=x onerror=alert(1)>`',
    '```html<br/><script>alert(1)</script><br/>```', '```" onload="x<br/>a<br/>```', '<pre><code>{<span class="hljs-x">&amp;<b onclick=1>lt</b>;script&amp;gt;</span>\na()\nb()\n}</code></pre>', '&lt;b&gt;<svg onload=alert(1)>&lt;/b&gt;', '$<img src=x onerror=alert(1)>$',
  ];
  for (const s of DOC) for (const loiGiai of [false, true]) {
    const ra = tachDoLa(loc.sanitize(thoatDauNhoHon(chuanChuDe(s, loiGiai)), { ALLOWED_TAGS: ['p', 'br', 'b', 'i', 'em', 'strong', 'code', 'pre', 'span'], ALLOWED_ATTR: ['class'] }));
    const d = new JSDOM(`<body>${ra}</body>`).window.document;
    assert.equal(d.querySelectorAll('script,img,svg,iframe').length, 0, s);
    for (const e of d.querySelectorAll('*')) for (const a of e.getAttributeNames()) assert.equal(a, 'class', s);
  }
});

test('chuỗi dài bất thường không làm treo trang', () => {
  const dai = ['```'.repeat(20_000), '`a'.repeat(20_000), '&lt;b&gt;'.repeat(10_000), '&amp;<b>'.repeat(10_000), `<pre>${'{\n'.repeat(300)}</pre>`, `${'<br/>'.repeat(10_000)}\`\`\``, `<pre>${'à<span class="hljs">'.repeat(5_000)}`];
  for (const s of dai) {
    const t0 = performance.now(); chuanChuDe(s, true); const ms = performance.now() - t0;
    assert.ok(ms < 1_500, `${s.slice(0, 12)} ${ms.toFixed(0)} ms`);
  }
});
