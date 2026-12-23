import assert from 'node:assert/strict';
import test from 'node:test';
import { chuSangHtml, locChuMay } from './chuDe.js';
import { khoaCau } from './lichSuHoi.js';

test('chữ máy đọc: bỏ vết in chìm, nút phần mềm thi và dòng đáp án; giữ đề, mã và phương án', () => {
  assert.equal(locChuMay('Which hook?\nA. useState\nHzam\nB. useRef\nAWK\nЛexaт\nEOSLoader\n(1866)\nAnswer\nĐáp án: B'), 'Which hook?\nA. useState\nB. useRef');
  const giu = 'int main() {\n  return 0;\n}\nelse\nAnswer true or false to the following\nA. Đáp án A\nD. HOMO < LUMO';
  assert.equal(locChuMay(giu), giu.replace('\n  return', '\nreturn'));
});
test('chữ của AI ⇒ HTML: mã giữ xuống dòng, ký hiệu không thành thẻ, công thức để nguyên', () => {
  assert.equal(chuSangHtml('Chọn `<div>`\nvới $x<1$\n```js\nif (a < b) {\n  f();\n}\n```'), 'Chọn <code>&lt;div&gt;</code><br>với $x&lt;1$<pre><code>if (a &lt; b) {\n  f();\n}</code></pre>');
});
test('khoá câu: seed lại đề đổi thẻ HTML thì vẫn là câu đó; câu ảnh theo đường ảnh', () => {
  assert.equal(khoaCau({ prompt: '<p>What is  JSX?</p>' }), khoaCau({ prompt: 'what is JSX?' }));
  assert.notEqual(khoaCau({ prompt: 'x', imageUrl: 'https://a/1.webp' }), khoaCau({ prompt: 'x', imageUrl: 'https://a/2.webp' }));
});
