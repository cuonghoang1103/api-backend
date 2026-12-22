/** Giải mã thực thể HTML trong chữ gửi AI — ca thật: bài fer202-10-ex23-lazy tới gia sư dưới dạng `&#x27;react&#x27;`. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { plain } from '../services/courseTutor.context.js';
import { giaiMaThucThe } from './boTheHtml.js';

test('JSX trong khối mã tới gia sư đúng như người học thấy', () => {
  const html = `<pre><code><span class="k">import</span> React, { lazy } <span>from</span> &#x27;react&#x27;;
const User = lazy(() =&gt; import(&quot;./User&quot;));
return &lt;Suspense fallback={&lt;p&gt;&#96;Đợi&#96;&lt;/p&gt;}&gt;{a &amp;&amp; &lt;User /&gt;}&lt;/Suspense&gt;;</code></pre>`;
  const t = plain(html).replace(/\s+/g, ' ');
  assert.match(t, /from 'react';/);
  assert.match(t, /lazy\(\(\) => import\("\.\/User"\)\);/);
  assert.match(t, /<Suspense fallback=\{<p>`Đợi`<\/p>\}>\{a && <User \/>\}<\/Suspense>;/);
  assert.doesNotMatch(t, /&(#|quot|lt|gt|amp)/);
});

test('một lượt như trình duyệt; tên lạ và mã hỏng giữ nguyên', () => {
  assert.equal(giaiMaThucThe('&amp;lt;b&amp;gt;'), '&lt;b&gt;');
  assert.equal(giaiMaThucThe('a &rarr; b &ge; 3 &#36;x &#92; &#160;|&nbsp;|'), 'a → b ≥ 3 $x \\  | |');
  assert.equal(giaiMaThucThe('&Omega; &omega; &#x1F600;'), 'Ω ω 😀');
  assert.equal(giaiMaThucThe('?a=1&copyx=2 &khongco; &#xD800; &#0;'), '?a=1&copyx=2 &khongco; &#xD800; &#0;');
});
