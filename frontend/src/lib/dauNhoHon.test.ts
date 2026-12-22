/** WEB-48: dấu "<" trong công thức không được làm cụt đề, và bộ lọc XSS vẫn nguyên. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { thoatDauNhoHon } from './dauNhoHon';
import { sanitizeHtml } from './utils';

const chu = (html: string) => html.replace(/<[^<>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('MAD101 PT câu 2 (/exam/112): đủ cả (M) và (N)', () => {
  const de = 'Find the truth values. (M) $\\forall x\\forall y[(x=y^2)\\land(x<y)]$ (N) $\\exists x\\exists y[(x=y^2)\\land(x<y)]$';
  assert.equal(chu(sanitizeHtml(de)), de);
});

test('"<" cạnh chữ, số, ngoặc, và nuốt tới dấu ">" của thẻ sau', () => {
  for (const s of ['$a<b$ và $c>d$', 'if (x<y && y>z) return', 'x<b and c', '$0<p<1$', 'i<n; i++', 'a<=b', 'List<String> ds', 'Map<K, V>', 'Set<T>', 'x <- y', '1<2', 'a<', '<', '$s<u$', '<B>', 'Comparable<Object>', 'useState<Button>'])
    assert.equal(chu(sanitizeHtml(s)), s, s);
  assert.equal(sanitizeHtml('<p>$x<y$</p><p>sau</p>'), '<p>$x&lt;y$</p><p>sau</p>');
  assert.equal(sanitizeHtml('<b>a<c</b> d'), '<b>a&lt;c</b> d');
});

test('HTML thật không đổi', () => {
  for (const s of ['<div class="ml-en"><p>Hi <br/>x</p></div>', '<img src="/a.png" alt="x > y">', '<a href="https://a.b/?x=1&amp;y=2" target="_blank">z</a>', '<details><summary>s</summary>n</details>', '<ol start="4"><li>x</li></ol>', '<!-- ghi chú < x -->a', '<pre><code class="language-ts">a &lt; b</code></pre>', '<svg viewBox="0 0 1 1"><linearGradient id="g"></linearGradient></svg>', '<input disabled>', '<BR>', '<p class="a"">x</p>'])
    assert.equal(thoatDauNhoHon(s), s, s);
});

test('XSS vẫn bị chặn', () => {
  for (const s of ['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<IMG SRC=x ONERROR=alert(1)>', '<iframe src="javascript:alert(1)"></iframe>', '<a href="javascript:alert(1)">x</a>', '<svg onload=alert(1)>', '<svg/onload=alert(1)>', '<ScRiPt>alert(1)</ScRiPt>', '$x<img src=x onerror=alert(1)>$', '<<img src=x onerror=alert(1)>', '<b <img src=x onerror=alert(1)>', '<img src="x"onerror="alert(1)">', '<p title="<img src=x onerror=alert(1)>">', '<math><mtext></p><style><img src onerror=alert(1)></style></mtext></math>']) {
    const ra = sanitizeHtml(s);
    assert.doesNotMatch(ra.replace(/"[^"]*"/g, '""').replace(/&lt;[^<]*/g, ''), /<script|<iframe|<svg|javascript:|<[^>]*\son\w+\s*=/i, `${s} ⇒ ${ra}`);
  }
});
