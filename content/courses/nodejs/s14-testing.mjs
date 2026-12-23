/**
 * Node.js — Chương 14: Kiểm thử.
 * Mọi output là đo thật: Node v22.21.0 (máy 10 nhân), vitest 4.1.10,
 * jest 30.4.2, supertest 7.2.2, node:test có sẵn trong Node 22,
 * PostgreSQL 16 (local :5433 và container tạm), express 5.2.1, zod 4.4.3.
 * Phần CI và bộ test production lấy từ chính repo cuongthai.com.
 */
import G141 from './giang/node-14-1.mjs';

import G142 from './giang/node-14-2.mjs';
import G143 from './giang/node-14-3.mjs';
import G144 from './giang/node-14-4.mjs';
import G145 from './giang/node-14-5.mjs';
const REF = '?ref=%2Fcourses%2Fnodejs%2Flearn&reflabel=Node.js';

export default {
  title: 'Chapter 14 — Testing|||Chương 14 — Kiểm thử',
  description: 'Một bài test đáng giá bao nhiêu mili-giây, vì sao repo giả nói dối còn bảng thật thì không, làm sao để test chạy song song mà không giẫm chân nhau, và vì sao 100% độ phủ dòng vẫn để lọt một lỗ leo thang quyền.',
  lessons: [
    /* ─────────────────────────── 14.1 ─────────────────────────── */
    {
      title: '14.1 — What a test costs and what it buys|||14.1 — Một bài test giá bao nhiêu và mua được gì',
      slug: 'nodejs-14-1-vi-sao-test',
      type: 'VIDEO',
      description: 'Đo giá thật của một bài test ở ba tầng (0,0006ms · 5,5ms · 3,3ms), rồi so ba bộ chạy test node:test, vitest và jest bằng cùng một bộ 1000 test.',
      content: `${G141}

<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.1</span>
<h2>What a test costs and what it buys</h2>
<p class="lead">Thirteen chapters have shipped code by running it once and looking at the output. That works while a feature is new and you are the only person touching it. It stops working the moment a change in chapter 12 breaks something you wrote in chapter 8 — because nothing in your workflow re-checks chapter 8. A test suite is that re-check, automated. The question is not whether to have one. The question is what each second of test time buys you, and the answer differs by a factor of ten thousand depending on which kind of test you write.</p>

<h3>Three kinds of test, measured</h3>
<p>Take one assertion — "creating a note returns 201 and the slug is derived from the title" — and write it three ways against the same application code. A hundred repetitions each, on the Notes API this course has been building:</p>
<div class="out">unit  (repo giả)          0.5ms / 100 = 0.005ms mỗi test
integration (app + DB)    548.5ms / 100 = 5.5ms mỗi test  (1216× unit)
e2e (server thật + HTTP)  331.0ms / 100 = 3.3ms mỗi test  (734× unit)</div>
<p>Pushed to a hundred thousand iterations, the pure business-logic call settles at <strong>0,0006ms — 1.613.019 calls per second</strong>. The same logic exercised through HTTP and a real PostgreSQL table costs <strong>5,5ms</strong>. That is roughly <strong>9.000×</strong>.</p>
<p>Read that as a budget, not as a verdict. A ten-second test suite can hold either 16 million unit assertions or 1.800 integration ones. Both suites take ten seconds; they do not catch the same bugs.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-t">Unit</span><span class="lz-d">0.0006ms · tests one function with every dependency faked. Catches logic errors, boundary errors, arithmetic errors</span></div>
  <div class="lz-node"><span class="lz-t">Integration</span><span class="lz-d">5.5ms · tests route + service + a real DB. Catches SQL errors, constraint violations, status codes, authorisation</span></div>
  <div class="lz-node"><span class="lz-t">E2E</span><span class="lz-d">3.3ms and up · a real server listening on a port, a real HTTP client. Catches assembly errors: middleware in the wrong order, a route never mounted</span></div>
</div>

<div class="callout">
<p><strong>The surprise in that table.</strong> The e2e number (3,3ms) is <em>lower</em> than the integration number (5,5ms), which contradicts every pyramid diagram ever drawn. The reason is a tool detail, not a law of nature: <code>supertest</code> boots an ephemeral HTTP server for <em>every single request</em> and tears it down afterwards, while the e2e loop called <code>server.listen()</code> once and reused it. Lesson 14.3 comes back to this. The lesson for now: measure your own suite instead of trusting the diagram.</p>
</div>

<h3>Choosing a runner — with numbers instead of opinions</h3>
<p>Three realistic choices in 2026: the runner built into Node, vitest, and jest. The comparison below is the <strong>same six assertions</strong> and then the <strong>same 1000 assertions</strong> (50 files × 20 tests), same machine, best of three runs, wall-clock time of the whole command:</p>
<div class="out">                     6 test    1000 test   gói cài thêm   dung lượng
node:test (Node 22)   0,10s      0,71s          0            0
vitest 4.1.10         0,76s      2,20s         75          34MB
jest 30.4.2           0,86s*     2,08s        322          43MB

* jest đo trên 12 test (bộ tương đương), không có mốc 6 test riêng</div>
<p>Two things fall out of that table, and neither matches the marketing.</p>
<p><strong>One.</strong> "vitest is much faster than jest" is not true for plain unit tests — at 1000 tests jest was <em>slightly ahead</em>. Vitest's speed advantage is real in a Vite front-end project, where it reuses the same transform pipeline your app already uses. On a plain Node backend there is no such pipeline to reuse.</p>
<p><strong>Two.</strong> The built-in runner beat both at every size, and it beat them by the widest margin on the small suite — 0,10s versus 0,76s — which is exactly the case you run hundreds of times a day while writing code.</p>
<div class="callout"><p><strong>Re-measured for the video (08/11/2026 — Node 22.23.3, vitest 5.1.0, jest 30.5.2).</strong> Same rule, median of five rounds of 100: unit 0.001 ms, integration 2.398 ms, end-to-end 2.110 ms per test — end-to-end still cheaper than integration; the pure slugify call 0.0004 ms (2,355,643 calls per second). Runners, best of three, 6 / 1000 tests: node:test 0.09 s / 0.58 s, vitest 0.49 s / 1.36 s, jest 0.44 s / 0.96 s — this time jest was ahead of vitest at <em>both</em> sizes. A fresh install added 35 packages / 38 MB (vitest) and 278 packages / 50 MB (jest). Different machine, different versions, the same conclusions — which is exactly why you measure your own.</p></div>

<h3>What the built-in runner looks like</h3>
<p>No install, no config file, no <code>node_modules</code> entry:</p>
<pre><code class="language-javascript">import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, canEdit } from '../src/slug.mjs';

describe('slugify', () =&gt; {
  test('lowercases and joins with dashes', () =&gt; assert.equal(slugify('Hello World'), 'hello-world'));
  test('drops the extra dashes', () =&gt; assert.equal(slugify('  --Hello--  '), 'hello'));
  test('caps the length at 60', () =&gt; assert.equal(slugify('a'.repeat(200)).length, 60));
});</code></pre>
<div class="out">$ node --test 'nodetest/**/*.test.mjs'
# tests 6
# suites 2
# pass 6
# fail 0
# duration_ms 62.064542
real 0.10</div>
<p>With <code>--test-reporter=dot</code> the output collapses to <code>........</code>. Node also ships <code>--watch</code>, <code>--test-only</code>, <code>--test-name-pattern</code>, and — since Node 22 — built-in coverage with <code>--experimental-test-coverage</code>.</p>

<div class="pitfall">
<p><strong>Pitfall — a bare directory is not a glob.</strong> <code>node --test nodetest/</code> looks like it should work and instead dies with <code>Error: Cannot find module '…/nodetest'</code> and <code>MODULE_NOT_FOUND</code>, because the argument is resolved as a file to execute. Pass a quoted glob: <code>node --test 'nodetest/**/*.test.mjs'</code>, or pass nothing at all and let Node discover <code>*.test.*</code> files itself.</p>
</div>

<h3>Where jest costs you a day</h3>
<p>The 1000-test benchmark above ran identical source files under both runners. Getting jest to that starting line took a detour that vitest and node:test did not:</p>
<div class="out">$ npx jest
    /…/tests/service.test.mjs:1
    import { describe, it, expect, jest } from '@jest/globals';
    ^^^^^^
    SyntaxError: Cannot use import statement outside a module
Test Suites: 2 failed, 2 total
Tests:       0 total</div>
<p>The package has <code>"type": "module"</code>, the files are <code>.mjs</code>, and jest 30 still needs a flag:</p>
<div class="out">$ NODE_OPTIONS=--experimental-vm-modules npx jest
(node:10774) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
Test Suites: 2 passed, 2 total
Tests:       12 passed, 12 total</div>
<p>Two more small taxes surfaced while porting: <code>vi.fn</code> becomes <code>jest.fn</code>, and vitest's <code>toHaveBeenCalledOnce()</code> does not exist in jest — <code>ReferenceError: vi is not defined</code> and a missing-matcher error respectively. None of this is hard. All of it is friction you pay once per project and then again every time a contributor's editor autocompletes the wrong one.</p>

<h3>So which one</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">A pure Node backend, JS or TS through tsx</span><span class="v">node:test — zero dependencies, fastest on small suites, and never made obsolete by a Vite release</span></div>
  <div class="kv"><span class="k">A Vite / React frontend in the same repo</span><span class="v">vitest — shares the transform, the config and the matchers with the frontend</span></div>
  <div class="kv"><span class="k">An older repo with thousands of existing jest tests</span><span class="v">keep jest — the migration cost buys you nothing in the table above</span></div>
</div>
<p>This chapter writes its examples in vitest, because its <code>expect</code> API is the one most readers will meet in job interviews and in existing repos, and because its assertion output is the most readable while you are learning. Every example converts to <code>node:test</code> mechanically: <code>expect(x).toBe(y)</code> becomes <code>assert.equal(x, y)</code>, and lesson 14.2 shows the one place where the two runners genuinely behave differently.</p>

<div class="note-ct">
<p><strong>How cuongthai.com does it.</strong> This site runs the built-in runner and nothing else. <code>package.json</code> has <code>"test": "tsx --test src/services/finance/money.test.ts src/services/payment/vnpay.test.ts src/services/cv/cv.test.ts"</code> — those were the first three files; the list has since grown to <strong>190 test files</strong> (43 of them database tests that only run against a real PostgreSQL, see lesson 14.4), still with zero test-framework dependencies in <code>devDependencies</code>. The header comment of <code>money.test.ts</code> states the selection rule out loud: "Pure functions — no DB, no network — so they run fast and deterministically in CI." What got tested is exactly what is expensive to get wrong and cheap to check: decimal-safe money arithmetic (<code>0.1 + 0.2</code> must be <code>0.3</code>, not <code>0.30000000000000004</code>), HALF_UP rounding, a hand-verified 12-month debt schedule, and VNPay signature verification. Nobody wrote a test for "the profile page renders".</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/nodejs-express${REF}#module-325"><span class="lc-t">Code Lab · Testing, Deployment, and Production Readiness</span><span class="lc-d">Testing exercises for a Node/Express backend</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/javascript${REF}#module-268"><span class="lc-t">Code Lab · JavaScript Patterns and Testing</span><span class="lc-d">Foundations of writing tests in JavaScript</span></a>
</div>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Testing — lesson 0.1: the testing pyramid</span><span class="lc-sub">The course behind this chapter: what each level costs and catches, drawn as a pyramid. This lesson measured the price on one rule — 0.001 ms as a unit test, 2.398 ms through supertest and PostgreSQL, 2.110 ms end-to-end — so you can see where the textbook shape holds and where it does not.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write one test at each level — a pure unit test, an in-process HTTP test, and a DB-backed test — and time each.</li>
<li>Run the same small suite under <code>node:test</code> and under one third-party runner and compare startup and run time.</li>
<li>Write down, for a feature you know, which level of test would have caught its worst bug.</li>
</ol>
<p><strong>Done when:</strong> you timed a test at each level, compared two runners, and can say which level catches which kind of bug.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Unit test</span><span class="v">Tests one function in isolation — cheapest and fastest.</span></div>
  <div class="kv"><span class="k">Integration/HTTP test</span><span class="v">Exercises several parts together through the API.</span></div>
  <div class="kv"><span class="k">DB-backed test</span><span class="v">Runs against a real database — slower, more faithful.</span></div>
  <div class="kv"><span class="k">Test runner</span><span class="v">The tool that finds and runs tests (node:test, vitest, jest).</span></div>
  <div class="kv"><span class="k">node:test</span><span class="v">Node's built-in test runner, zero install.</span></div>
  <div class="kv"><span class="k">Test cost</span><span class="v">The time each level takes to run.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>The three levels (unit, HTTP, DB) cost very different amounts of time.</li><li>Pick a runner on measured startup/run time, not on opinion.</li><li>node:test is built in and fast; heavier runners can cost you setup time.</li><li>Spend most tests at the cheap levels and reserve the slow ones for what needs them.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.1</span>
<h2>Một bài test giá bao nhiêu và mua được gì</h2>
<p class="lead">Mười ba chương vừa rồi, cách bạn giao code là chạy thử một lần rồi nhìn output. Cách đó ổn khi tính năng còn mới và chỉ mình bạn động vào. Nó hết ổn đúng vào lúc một thay đổi ở chương 12 làm hỏng thứ bạn viết từ chương 8 — bởi vì trong quy trình của bạn không có gì kiểm lại chương 8 nữa cả. Bộ test chính là phép kiểm lại đó, được tự động hoá. Câu hỏi không phải là có nên có hay không. Câu hỏi là mỗi giây chạy test mua được cho bạn cái gì, và câu trả lời chênh nhau tới mười nghìn lần tuỳ vào bạn viết loại test nào.</p>

<h3>Ba loại test, đo bằng số</h3>
<p>Lấy đúng một khẳng định — "tạo ghi chú thì trả 201 và slug suy ra từ tiêu đề" — rồi viết ba cách khác nhau trên cùng một đoạn code ứng dụng. Mỗi cách lặp 100 lần, trên chính Notes API mà khoá học này dựng suốt từ đầu:</p>
<div class="out">unit  (repo giả)          0.5ms / 100 = 0.005ms mỗi test
integration (app + DB)    548.5ms / 100 = 5.5ms mỗi test  (1216× unit)
e2e (server thật + HTTP)  331.0ms / 100 = 3.3ms mỗi test  (734× unit)</div>
<p>Đẩy lên một trăm nghìn vòng lặp, lời gọi logic nghiệp vụ thuần ổn định ở mức <strong>0,0006ms — 1.613.019 lần mỗi giây</strong>. Cũng logic ấy nhưng đi qua HTTP và một bảng PostgreSQL thật thì tốn <strong>5,5ms</strong>. Chênh khoảng <strong>9.000 lần</strong>.</p>
<p>Hãy đọc con số này như một ngân sách chứ không phải như một bản án. Một bộ test mười giây chứa được hoặc 16 triệu khẳng định unit, hoặc 1.800 khẳng định integration. Cả hai đều mất mười giây; chúng không bắt được cùng một loại lỗi.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-t">Unit</span><span class="lz-d">0,0006ms · kiểm một hàm, mọi phụ thuộc đều là hàng giả. Bắt lỗi logic, lỗi biên, lỗi tính toán</span></div>
  <div class="lz-node"><span class="lz-t">Integration</span><span class="lz-d">5,5ms · kiểm route + service + DB thật. Bắt lỗi SQL, ràng buộc, mã trạng thái, phân quyền</span></div>
  <div class="lz-node"><span class="lz-t">E2E</span><span class="lz-d">từ 3,3ms trở lên · server thật nghe cổng, client HTTP thật. Bắt lỗi lắp ráp: middleware sai thứ tự, route chưa mount</span></div>
</div>

<div class="callout">
<p><strong>Điều bất ngờ trong bảng trên.</strong> Con số e2e (3,3ms) lại <em>thấp hơn</em> con số integration (5,5ms), trái ngược với mọi sơ đồ kim tự tháp từng được vẽ ra. Lý do nằm ở chi tiết của công cụ chứ không phải quy luật tự nhiên: <code>supertest</code> dựng một server HTTP tạm cho <em>từng request một</em> rồi dẹp đi ngay sau đó, trong khi vòng lặp e2e gọi <code>server.listen()</code> đúng một lần và dùng lại nó. Bài 14.3 sẽ quay lại chuyện này. Bài học lúc này: hãy đo bộ test của chính bạn thay vì tin vào sơ đồ.</p>
</div>

<h3>Chọn bộ chạy test — bằng số thay vì bằng cảm tính</h3>
<p>Năm 2026 có ba lựa chọn thực tế: bộ chạy có sẵn trong Node, vitest, và jest. So sánh dưới đây dùng <strong>đúng sáu khẳng định</strong>, rồi <strong>đúng 1000 khẳng định</strong> (50 file × 20 test), cùng máy, lấy lần tốt nhất trong ba lần, đo thời gian tường của cả lệnh:</p>
<div class="out">                     6 test    1000 test   gói cài thêm   dung lượng
node:test (Node 22)   0,10s      0,71s          0            0
vitest 4.1.10         0,76s      2,20s         75          34MB
jest 30.4.2           0,86s*     2,08s        322          43MB

* jest đo trên 12 test (bộ tương đương), không có mốc 6 test riêng</div>
<p>Bảng này rút ra hai điều, và cả hai đều không khớp với lời quảng cáo.</p>
<p><strong>Một.</strong> "vitest nhanh hơn jest nhiều" là không đúng với test unit thuần — ở mốc 1000 test thì jest còn <em>nhỉnh hơn một chút</em>. Lợi thế tốc độ của vitest là có thật trong một dự án front-end dùng Vite, nơi nó dùng lại đúng đường ống biên dịch mà ứng dụng của bạn đã có sẵn. Trên một backend Node thuần thì không có đường ống nào để dùng lại cả.</p>
<p><strong>Hai.</strong> Bộ chạy có sẵn thắng cả hai ở mọi kích cỡ, và thắng đậm nhất ở bộ nhỏ — 0,10s so với 0,76s — mà đó lại đúng là trường hợp bạn chạy hàng trăm lần mỗi ngày trong lúc đang viết code.</p>
<div class="callout"><p><strong>Đo lại cho video (08/11/2026 — Node 22.23.3, vitest 5.1.0, jest 30.5.2).</strong> Cùng một luật, trung vị năm vòng × 100: unit 0,001 ms, integration 2,398 ms, end-to-end 2,110 ms mỗi test — end-to-end vẫn rẻ hơn integration; riêng hàm slugify thuần 0,0004 ms (2.355.643 lần mỗi giây). Bộ chạy, tốt nhất trong ba lần, 6 / 1000 test: node:test 0,09 s / 0,58 s, vitest 0,49 s / 1,36 s, jest 0,44 s / 0,96 s — lần này jest nhanh hơn vitest ở <em>cả hai</em> cỡ. Cài mới thêm 35 gói / 38 MB (vitest) và 278 gói / 50 MB (jest). Máy khác, phiên bản khác, kết luận vẫn vậy — chính vì thế phải tự đo.</p></div>

<h3>Bộ chạy có sẵn trông thế nào</h3>
<p>Không cài gì, không file cấu hình, không có dòng nào trong <code>node_modules</code>:</p>
<pre><code class="language-javascript">import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, canEdit } from '../src/slug.mjs';

describe('slugify', () =&gt; {
  test('viết thường và nối bằng gạch ngang', () =&gt; assert.equal(slugify('Hello World'), 'hello-world'));
  test('bỏ gạch thừa hai đầu', () =&gt; assert.equal(slugify('  --Hello--  '), 'hello'));
  test('cắt còn 60 ký tự', () =&gt; assert.equal(slugify('a'.repeat(200)).length, 60));
});</code></pre>
<div class="out">$ node --test 'nodetest/**/*.test.mjs'
# tests 6
# suites 2
# pass 6
# fail 0
# duration_ms 62.064542
real 0.10</div>
<p>Thêm <code>--test-reporter=dot</code> thì output rút gọn còn <code>........</code>. Node cũng có sẵn <code>--watch</code>, <code>--test-only</code>, <code>--test-name-pattern</code>, và từ Node 22 là độ phủ tích hợp qua <code>--experimental-test-coverage</code>.</p>

<div class="pitfall">
<p><strong>Bẫy — một thư mục trần không phải là glob.</strong> <code>node --test nodetest/</code> trông như phải chạy được, nhưng lại chết với <code>Error: Cannot find module '…/nodetest'</code> kèm <code>MODULE_NOT_FOUND</code>, vì tham số đó bị phân giải như một file cần thực thi. Hãy truyền glob có nháy: <code>node --test 'nodetest/**/*.test.mjs'</code>, hoặc không truyền gì cả và để Node tự đi tìm các file <code>*.test.*</code>.</p>
</div>

<h3>Chỗ jest lấy của bạn một ngày công</h3>
<p>Phép đo 1000 test ở trên chạy trên những file nguồn y hệt nhau ở cả hai bộ chạy. Đưa jest tới được vạch xuất phát đó mất một đoạn đường vòng mà vitest và node:test không có:</p>
<div class="out">$ npx jest
    /…/tests/service.test.mjs:1
    import { describe, it, expect, jest } from '@jest/globals';
    ^^^^^^
    SyntaxError: Cannot use import statement outside a module
Test Suites: 2 failed, 2 total
Tests:       0 total</div>
<p>Package đã khai <code>"type": "module"</code>, các file đều đuôi <code>.mjs</code>, vậy mà jest 30 vẫn cần một cờ:</p>
<div class="out">$ NODE_OPTIONS=--experimental-vm-modules npx jest
(node:10774) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
Test Suites: 2 passed, 2 total
Tests:       12 passed, 12 total</div>
<p>Còn hai khoản thuế nhỏ nữa hiện ra trong lúc chuyển: <code>vi.fn</code> phải đổi thành <code>jest.fn</code>, và matcher <code>toHaveBeenCalledOnce()</code> của vitest không tồn tại trong jest — lần lượt cho ra <code>ReferenceError: vi is not defined</code> và lỗi thiếu matcher. Không có gì trong số này là khó. Nhưng tất cả đều là ma sát: bạn trả một lần cho mỗi dự án, rồi trả lại mỗi lần trình soạn thảo của một người trong nhóm gợi ý nhầm cái kia.</p>

<h3>Vậy chọn cái nào</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Backend Node thuần, JS hoặc TS chạy qua tsx</span><span class="v">node:test — 0 phụ thuộc, nhanh nhất ở bộ nhỏ, không bao giờ lỗi thời theo Vite</span></div>
  <div class="kv"><span class="k">Có front-end Vite / React trong cùng repo</span><span class="v">vitest — dùng chung transform, chung config, chung matcher với front-end</span></div>
  <div class="kv"><span class="k">Repo cũ đã có sẵn hàng nghìn test jest</span><span class="v">giữ jest — chi phí chuyển đổi không đổi lại được gì trong bảng số ở trên</span></div>
</div>
<p>Chương này viết ví dụ bằng vitest, vì API <code>expect</code> của nó là thứ đa số người đọc sẽ gặp trong phỏng vấn và trong các repo có sẵn, và vì thông báo lỗi của nó dễ đọc nhất trong lúc đang học. Mọi ví dụ đều chuyển sang <code>node:test</code> được một cách máy móc: <code>expect(x).toBe(y)</code> thành <code>assert.equal(x, y)</code>. Bài 14.2 sẽ chỉ ra đúng một chỗ mà hai bộ chạy này hành xử khác nhau thật sự.</p>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào.</strong> Site này chạy bộ test có sẵn và không dùng gì khác. Trong <code>package.json</code>: <code>"test": "tsx --test src/services/finance/money.test.ts src/services/payment/vnpay.test.ts src/services/cv/cv.test.ts"</code> — đó là ba file đầu tiên; danh sách nay đã lên <strong>190 file test</strong> (43 file trong đó là test cơ sở dữ liệu, chỉ chạy với một PostgreSQL thật, xem bài 14.4), vẫn không một gói framework test nào trong <code>devDependencies</code>. Khối chú thích đầu file <code>money.test.ts</code> nói thẳng ra quy tắc chọn lọc: "Hàm thuần — không DB, không mạng — nên chúng chạy nhanh và tất định trong CI." Thứ được chọn để test đúng là thứ sai thì đắt mà kiểm thì rẻ: số học tiền tệ an toàn thập phân (<code>0.1 + 0.2</code> phải bằng <code>0.3</code>, không phải <code>0.30000000000000004</code>), làm tròn HALF_UP, một bảng lịch trả nợ 12 tháng đã tính tay đối chiếu, và việc kiểm chữ ký VNPay. Không ai viết test cho chuyện "trang cá nhân hiển thị được".</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/nodejs-express${REF}#module-325"><span class="lc-t">Code Lab · Testing, Deployment, and Production Readiness</span><span class="lc-d">Bài tập kiểm thử cho backend Node/Express</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/javascript${REF}#module-268"><span class="lc-t">Code Lab · JavaScript Patterns and Testing</span><span class="lc-d">Nền tảng viết test cho JavaScript</span></a>
</div>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Testing — bài 0.1: kim tự tháp kiểm thử</span><span class="lc-sub">Khoá học đứng sau chương này: mỗi tầng tốn bao nhiêu và bắt được gì, vẽ thành kim tự tháp. Bài này đo giá trên đúng một luật — 0,001 ms ở unit, 2,398 ms qua supertest và PostgreSQL, 2,110 ms end-to-end — để bạn thấy chỗ hình sách giáo khoa đúng và chỗ nó không đúng.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một test ở mỗi tầng — một unit test thuần, một test HTTP trong-tiến-trình, và một test có DB — và đo từng cái.</li>
<li>Chạy cùng một bộ nhỏ dưới <code>node:test</code> và dưới một runner bên thứ ba và so thời gian khởi động và chạy.</li>
<li>Ghi lại, với một tính năng bạn biết, tầng test nào sẽ bắt được bug tệ nhất của nó.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đo một test ở mỗi tầng, so hai runner, và nói được tầng nào bắt loại bug nào.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Unit test</span><span class="v">Kiểm một hàm cô lập — rẻ và nhanh nhất.</span></div>
  <div class="kv"><span class="k">Test tích hợp/HTTP</span><span class="v">Vận hành nhiều phần cùng nhau qua API.</span></div>
  <div class="kv"><span class="k">Test có DB</span><span class="v">Chạy trên một database thật — chậm hơn, trung thực hơn.</span></div>
  <div class="kv"><span class="k">Test runner</span><span class="v">Công cụ tìm và chạy test (node:test, vitest, jest).</span></div>
  <div class="kv"><span class="k">node:test</span><span class="v">Runner test dựng sẵn của Node, không cần cài.</span></div>
  <div class="kv"><span class="k">Giá của test</span><span class="v">Thời gian mỗi tầng tốn để chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Ba tầng (unit, HTTP, DB) tốn lượng thời gian rất khác nhau.</li><li>Chọn runner theo thời gian khởi động/chạy đo được, không theo ý kiến.</li><li>node:test dựng sẵn và nhanh; runner nặng hơn có thể tốn thời gian cài đặt.</li><li>Dồn phần lớn test ở tầng rẻ và dành tầng chậm cho thứ cần.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-13-1-why-test" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 13.1 — Why tests exist</span><span class="lc-sub">The beginner version: the pyramid and a regression caught for real</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-13-1-why-test" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 13.1 — Vì sao có test</span><span class="lc-sub">Bản cho người mới: tháp kiểm thử và một lỗi hồi quy bị bắt thật</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-10-1-think-like-a-programmer" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 10.1 — Thinking like a programmer</span><span class="lc-sub">Plan, trace, then turn edge cases into node --test tests: a first version passing 1 of 5, fixed to 5 of 5</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-10-1-think-like-a-programmer" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 10.1 — Tư duy như lập trình viên</span><span class="lc-sub">Lập kế hoạch, dò tay, rồi biến ca biên thành phép kiểm node --test: bản đầu đạt 1/5, sửa tới 5/5</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 14.2 ─────────────────────────── */
    {
      title: '14.2 — Unit tests, test doubles, and tests that assert nothing|||14.2 — Test đơn vị, hàng giả, và những bài test không kiểm gì cả',
      slug: 'nodejs-14-2-unit-test',
      type: 'VIDEO',
      description: 'Viết test đầu tiên theo AAA, tiêm phụ thuộc để thay bằng repo giả, dùng đồng hồ giả để 20 phút trôi trong 4ms, và bốn kiểu test màu xanh mà không kiểm gì — đo xem bộ chạy nào bắt được kiểu nào.',
      content: `${G142}

<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.2</span>
<h2>Unit tests, test doubles, and tests that assert nothing</h2>
<p class="lead">A unit test is cheap because it touches nothing outside the function under test. That property is not something you switch on in the test file — it is something the <em>application</em> code either allows or forbids. This lesson writes the first tests for the Notes API, and along the way it changes the application to make them possible, because that is the honest order of events.</p>

<h3>The shape of a test</h3>
<p>Three parts, in this order, every time: arrange the inputs, act by calling the thing, assert on the result. The name of the test states the rule, not the mechanics:</p>
<pre><code class="language-javascript">import { describe, it, expect } from 'vitest';
import { slugify } from '../src/slug.mjs';

describe('slugify', () =&gt; {
  it('lowercases and joins with dashes', () =&gt; {
    expect(slugify('Hello World')).toBe('hello-world');       // arrange + act + assert
  });
  it('drops leading and trailing separators', () =&gt; {
    expect(slugify('  --Hello--  ')).toBe('hello');
  });
  it('caps the length at 60', () =&gt; {
    expect(slugify('a'.repeat(200)).length).toBe(60);
  });
});</code></pre>
<p>Compare two names for the same test: <code>it('works')</code> and <code>it('caps the length at 60')</code>. When the second one goes red in CI six months from now, the failure report alone tells the next person what invariant broke. When the first one goes red, they have to read the body.</p>

<h3>Why the service could not be tested — and what changed</h3>
<p>The original Notes service imported its database module directly:</p>
<pre><code class="language-javascript">import { db } from './db.mjs';                 // ← khoá chặt vào PostgreSQL
export async function create(actor, input) {
  const existing = await db.query('SELECT …');
  …
}</code></pre>
<p>Nothing about that is wrong at runtime, and everything about it is wrong for testing: to call <code>create()</code> at all you need a running PostgreSQL. Every test becomes an integration test, at 5,5ms instead of 0,0006ms, and you cannot easily simulate "the database threw".</p>
<p>The fix is one line of structure — pass the dependency in instead of importing it:</p>
<pre><code class="language-javascript">export function createNotesService(repo) {
  return {
    async create(actor, input) {
      const slug = slugify(input.title);
      if (!slug) throw Object.assign(new Error('EMPTY_SLUG'), { status: 400 });
      const existing = await repo.findBySlug(slug);
      if (existing) throw Object.assign(new Error('SLUG_TAKEN'), { status: 409 });
      return repo.insert({ title: input.title, slug, body: input.body ?? '', authorId: actor.id });
    },
    …
  };
}</code></pre>
<p>Production wires it to <code>createNotesRepo(pool)</code>. Tests wire it to an object literal. Same service code, two speeds — and the ability to make the fake behave in ways a real database rarely does on demand.</p>

<h3>The five kinds of test double</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dummy</span><span class="v">purely to fill a parameter slot; never actually called</span></div>
  <div class="kv"><span class="k">Stub</span><span class="v">returns a canned value: <code>findBySlug: async () =&gt; null</code></span></div>
  <div class="kv"><span class="k">Spy</span><span class="v">calls through for real but records the call so you can inspect it later</span></div>
  <div class="kv"><span class="k">Mock</span><span class="v">a stub plus an expectation about how it must be called</span></div>
  <div class="kv"><span class="k">Fake</span><span class="v">a miniature but genuinely working implementation, such as a repository backed by a Map</span></div>
</div>
<p>In practice the distinction that matters is <em>state versus interaction</em>. Assert on the returned value when you can; assert on "was this called" only when the call itself <strong>is</strong> the behaviour — as in "a duplicate slug must not reach the database at all":</p>
<pre><code class="language-javascript">function fakeRepo(overrides = {}) {
  return {
    findBySlug: vi.fn(async () =&gt; null),
    findById:   vi.fn(async () =&gt; null),
    insert:     vi.fn(async (n) =&gt; ({ id: 1, ...n })),
    update:     vi.fn(async (id, p) =&gt; ({ id, ...p })),
    listByAuthor: vi.fn(async () =&gt; []),
    ...overrides,
  };
}

it('rejects a duplicate slug with 409', async () =&gt; {
  const repo = fakeRepo({ findBySlug: vi.fn(async () =&gt; ({ id: 3 })) });
  const svc = createNotesService(repo);
  await expect(svc.create(actor, { title: 'Hello World' })).rejects.toMatchObject({ status: 409 });
  expect(repo.insert).not.toHaveBeenCalled();      // ← ĐÂY mới là hành vi cần khẳng định
});</code></pre>
<div class="out">$ npx vitest run
 Test Files  2 passed (2)
      Tests  12 passed (12)
   Duration  153ms (transform 41ms, import 62ms, tests 8ms)</div>
<p>Twelve tests, <strong>8ms of actual test time</strong>. The other 145ms is the runner starting up — which is the whole reason lesson 14.1 measured startup separately.</p>

<h3>The authorization test that is worth more than the rest</h3>
<p>Chapter 8 established that a note belonging to someone else must answer <code>404</code>, not <code>403</code> — a <code>403</code> confirms the resource exists. That rule is invisible: nothing crashes if it regresses, the app keeps working, and only an attacker notices. It is exactly the kind of rule a test should hold in place:</p>
<pre><code class="language-javascript">it('404s (not 403) when the note belongs to someone else', async () =&gt; {
  const repo = fakeRepo({ findById: vi.fn(async () =&gt; ({ id: 5, authorId: 99 })) });
  const svc = createNotesService(repo);
  await expect(svc.update(actor, 5, { title: 'x' })).rejects.toMatchObject({ status: 404 });
  expect(repo.update).not.toHaveBeenCalled();
});</code></pre>

<h3>Time is a dependency too</h3>
<p>Sessions expire fifteen minutes after they are created, and a cleaner sweeps them every five minutes. Testing that honestly with real time takes twenty minutes. Fake timers make the clock an input you control:</p>
<pre><code class="language-javascript">it('expires exactly at the 15 minute mark', () =&gt; {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-07-28T10:00:00Z'));
  const s = { createdAt: Date.now() };
  expect(isExpired(s)).toBe(false);
  vi.advanceTimersByTime(TTL_MS - 1);
  expect(isExpired(s)).toBe(false);        // 14:59.999 — vẫn còn sống
  vi.advanceTimersByTime(1);
  expect(isExpired(s)).toBe(true);         // 15:00.000 — hết hạn
});</code></pre>
<div class="out">$ npx vitest run tests/time.test.mjs        (2 test, mô phỏng 20 phút)
      Tests  2 passed (2)
   Duration  132ms (tests 4ms)

$ npx vitest run tests/time-real.test.mjs   (1 test, chờ THẬT 1,5 giây)
      Tests  1 passed (1)
   Duration  1.75s (tests 1.61s)</div>
<p>Twenty simulated minutes across two tests: <strong>4ms</strong>. A single real 1,5-second wait: <strong>1610ms</strong>, four hundred times more, for one third of the coverage. And the fake-timer test can assert the <em>boundary</em> — millisecond 899.999 versus 900.000 — which no real-time test can do reliably.</p>
<p>The enabling detail is in the application code, not the test: <code>isExpired(session, now = Date.now())</code> takes the clock as a defaulted parameter. Even without fake timers, that signature alone makes the boundary testable.</p>

<h3>Four tests that pass while checking nothing</h3>
<p>This is the failure mode nobody warns you about. Every one of these looks like a test, is counted as a test, turns the suite green, and verifies precisely nothing:</p>
<pre><code class="language-javascript">async function chuyenTien() { throw new Error('INSUFFICIENT_FUNDS'); }
async function computeTotal() { return 5; }

it('1. quên await ở rejects', () =&gt; {
  expect(chuyenTien()).rejects.toThrow('THÔNG_ĐIỆP_HOÀN_TOÀN_SAI');   // thiếu await
});
it('2. quên await ở lời gọi async', () =&gt; {
  expect(computeTotal()).toBe(999);                                        // so Promise với số
});
it('3. assertion nằm trong callback không bao giờ chạy', () =&gt; {
  [].forEach(() =&gt; { expect(1).toBe(2); });
});
it('4. try/catch nuốt lỗi', async () =&gt; {
  try { expect(await computeTotal()).toBe(999); } catch { /* nuốt */ }
});</code></pre>
<p>Run under vitest 4.1.10:</p>
<div class="out">× 1. quên await ở rejects                              7ms
× 2. quên await ở lời gọi async                        1ms
✓ 3. assertion nằm trong callback không bao giờ chạy   0ms
✓ 4. try/catch nuốt lỗi                                0ms
 Tests  2 failed | 2 passed (4)</div>
<p>Vitest catches the two missing <code>await</code>s. It cannot catch the other two, because from its point of view nothing bad happened: no assertion ran, and no assertion failed.</p>
<p>The same four under <code>node:test</code>:</p>
<div class="out">ok 1 - 1. quên await ở rejects                 ← LỌT
not ok 2 - 2. quên await ở lời gọi async
ok 3 - 3. assertion trong callback không chạy  ← LỌT
not ok 4 - 4. plan() bắt được ca 3             ← bị bắt nhờ t.plan(1)
# pass 2  # fail 2</div>
<p>This is the one place the runners genuinely differ: <code>assert.rejects()</code> without <code>await</code> passes silently in <code>node:test</code>, while vitest flags it. In exchange, <code>node:test</code> ships <code>t.plan(n)</code>, which catches the never-run-callback case that vitest missed.</p>
<p>Vitest's equivalent is <code>expect.assertions(n)</code>:</p>
<div class="out">$ npx vitest run green/fix.test.mjs
Error: expected number of assertions to be 1, but got 0     ← bắt được ca 3
 Tests  1 failed | 1 passed (2)</div>
<div class="callout warn">
<p><strong>Read that second line honestly.</strong> <code>expect.assertions(1)</code> caught case 3 and <em>did not</em> catch case 4. In the swallowed-<code>catch</code> case the assertion really did run — it ran, it failed, and the <code>catch</code> ate the failure — so the counter reads 1 and the guard is satisfied. There is no runner flag that saves you from writing <code>catch {}</code> around your own assertion. The only defence is the habit in the next box.</p>
</div>

<div class="pitfall">
<p><strong>Pitfall — the only reliable proof that a test tests something.</strong> Break the production code on purpose and watch the test go red. If it stays green, the test is decoration. This takes ten seconds, it is the single highest-value habit in this chapter, and it is the reason the branch bug in lesson 14.5 survived a suite reporting 100% line coverage.</p>
</div>

<div class="note-ct">
<p><strong>How cuongthai.com does it.</strong> <code>src/services/cv/cv.test.ts</code> (176 lines, one of the 190 test files in <code>npm test</code>) never touches the database, because the CV bullet linter it guards is a pure function over text. That is what makes the interesting assertion possible: the comment on the CI step that runs its golden set says it "fails the build if the CV bullet linter regresses — especially if it starts marking STRONG bullets WEAK", the exact false positive that would quietly ruin every user's CV review while nothing appeared broken. The same repo also has a fabrication test that feeds the AI reviewer a CV with no metrics in it and fails if the model invents a number — a test that <em>skips</em> (exit 0) when no AI key is present, so the suite stays runnable on a laptop.</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/javascript${REF}#module-565"><span class="lc-t">Code Lab · Advanced Testing, CI/CD, and Deployment</span><span class="lc-d">Test doubles, mocks and organising a suite</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/typescript${REF}#module-571"><span class="lc-t">Code Lab · TypeScript Testing Strategies</span><span class="lc-d">Testing with static types — and testing the types themselves</span></a>
</div>
<h3>A unit test that can actually fail</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Arrange, act, assert</span><span class="lz-d">Set up the input, call the thing, check the output. A test that does not fit this shape is usually testing more than one thing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Inject what you want to replace</span><span class="lz-d">A service that constructs its own database client cannot be tested without one. Passing it in is what makes a double possible.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Assert on the outcome, not the calls</span><span class="lz-d">&quot;<code>save</code> was called once&quot; passes after a refactor that broke the behaviour. &quot;The stored record has status paid&quot; does not.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Make it fail once, deliberately</span><span class="lz-d">A new test that has never failed might be asserting nothing — a missing <code>await</code>, an assertion in a callback that never runs.</span></div>
</div>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-1-tdd" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in the Testing course — 10.1: TDD, and the classicist vs mockist choice</span><span class="lc-sub">Same: inject what you replace, assert on the outcome rather than the calls. Deeper there: a feature built test-first in seven recorded red/green steps, and the same service tested both ways — a harmless refactor turns the mockist test red, a repository bug leaves it green.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Testing — lesson 3.4: designing for test doubles</span><span class="lc-sub">Why the Notes service could only be unit-tested after it took its repository as an argument — the course lesson turns that one-line change into a design rule, with the five kinds of double and when a call is the behaviour.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write a unit test in Arrange-Act-Assert form for one pure function and make it fail once to prove it can.</li>
<li>Inject a fake repository (a test double) into a service so you can test logic without a database.</li>
<li>Use a fake clock to make a time-dependent branch run in milliseconds, and write one test that passes while asserting nothing to see how weak that is.</li>
</ol>
<p><strong>Done when:</strong> you wrote an AAA test that can fail, injected a fake repo, used a fake clock, and recognised an assert-nothing test.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">AAA</span><span class="v">Arrange, Act, Assert — the shape of a good test.</span></div>
  <div class="kv"><span class="k">Test double</span><span class="v">A stand-in (stub, mock, fake) for a real dependency.</span></div>
  <div class="kv"><span class="k">Dependency injection</span><span class="v">Passing dependencies in so they can be swapped in tests.</span></div>
  <div class="kv"><span class="k">Fake clock</span><span class="v">A controllable time source for time-dependent logic.</span></div>
  <div class="kv"><span class="k">Assert-nothing test</span><span class="v">A green test that checks nothing — false safety.</span></div>
  <div class="kv"><span class="k">Authorization test</span><span class="v">The high-value test proving a forbidden action is blocked.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A good unit test follows Arrange-Act-Assert and must be able to fail.</li><li>Inject dependencies so you can swap in a test double instead of a real DB.</li><li>A fake clock makes time-dependent logic testable in milliseconds.</li><li>Watch for tests that pass while asserting nothing — they give false confidence.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.2</span>
<h2>Test đơn vị, hàng giả, và những bài test không kiểm gì cả</h2>
<p class="lead">Test đơn vị rẻ vì nó không chạm vào bất cứ thứ gì bên ngoài hàm đang được kiểm. Tính chất đó không phải là thứ bạn bật lên trong file test — nó là thứ mà code <em>ứng dụng</em> hoặc cho phép, hoặc cấm. Bài này viết những bài test đầu tiên cho Notes API, và trên đường đi có sửa cả code ứng dụng để chúng viết được, bởi vì đó mới là trình tự trung thực của sự việc.</p>

<h3>Hình dạng của một bài test</h3>
<p>Ba phần, theo đúng thứ tự này, lần nào cũng vậy: chuẩn bị đầu vào, gọi thứ cần kiểm, khẳng định về kết quả. Tên bài test phát biểu <em>luật</em> chứ không mô tả thao tác:</p>
<pre><code class="language-javascript">import { describe, it, expect } from 'vitest';
import { slugify } from '../src/slug.mjs';

describe('slugify', () =&gt; {
  it('viết thường và nối bằng gạch ngang', () =&gt; {
    expect(slugify('Hello World')).toBe('hello-world');       // chuẩn bị + gọi + khẳng định
  });
  it('bỏ dấu phân cách thừa ở hai đầu', () =&gt; {
    expect(slugify('  --Hello--  ')).toBe('hello');
  });
  it('cắt độ dài còn tối đa 60', () =&gt; {
    expect(slugify('a'.repeat(200)).length).toBe(60);
  });
});</code></pre>
<p>Hãy so hai cái tên cho cùng một bài test: <code>it('chạy được')</code> và <code>it('cắt độ dài còn tối đa 60')</code>. Khi cái thứ hai đỏ lên trong CI sáu tháng sau, chỉ riêng dòng báo lỗi đã nói cho người kế tiếp biết bất biến nào vừa vỡ. Khi cái thứ nhất đỏ lên, họ phải mở thân hàm ra đọc.</p>

<h3>Vì sao service không test được — và đã sửa gì</h3>
<p>Bản Notes service ban đầu import thẳng module cơ sở dữ liệu:</p>
<pre><code class="language-javascript">import { db } from './db.mjs';                 // ← khoá chặt vào PostgreSQL
export async function create(actor, input) {
  const existing = await db.query('SELECT …');
  …
}</code></pre>
<p>Lúc chạy thật thì chẳng có gì sai, còn với việc kiểm thử thì sai toàn tập: để gọi được <code>create()</code> dù chỉ một lần, bạn phải có một PostgreSQL đang chạy. Mọi bài test đều trở thành test tích hợp, 5,5ms thay vì 0,0006ms, và bạn không có cách nào dễ dàng để mô phỏng tình huống "cơ sở dữ liệu ném lỗi".</p>
<p>Cách sửa chỉ là một thay đổi về cấu trúc — truyền phụ thuộc vào thay vì import nó:</p>
<pre><code class="language-javascript">export function createNotesService(repo) {
  return {
    async create(actor, input) {
      const slug = slugify(input.title);
      if (!slug) throw Object.assign(new Error('EMPTY_SLUG'), { status: 400 });
      const existing = await repo.findBySlug(slug);
      if (existing) throw Object.assign(new Error('SLUG_TAKEN'), { status: 409 });
      return repo.insert({ title: input.title, slug, body: input.body ?? '', authorId: actor.id });
    },
    …
  };
}</code></pre>
<p>Production nối nó với <code>createNotesRepo(pool)</code>. Test nối nó với một object literal. Vẫn một đoạn code service, hai tốc độ — kèm khả năng bắt hàng giả cư xử theo những cách mà cơ sở dữ liệu thật hiếm khi chịu diễn theo yêu cầu.</p>

<h3>Năm loại hàng giả</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dummy</span><span class="v">chỉ để lấp chỗ trống trong tham số, không bao giờ bị gọi</span></div>
  <div class="kv"><span class="k">Stub</span><span class="v">trả về giá trị định sẵn: <code>findBySlug: async () =&gt; null</code></span></div>
  <div class="kv"><span class="k">Spy</span><span class="v">vẫn gọi thật nhưng ghi lại lời gọi để kiểm về sau</span></div>
  <div class="kv"><span class="k">Mock</span><span class="v">stub cộng thêm kỳ vọng về việc nó phải được gọi ra sao</span></div>
  <div class="kv"><span class="k">Fake</span><span class="v">bản cài đặt thu nhỏ nhưng chạy thật, ví dụ repo lưu bằng Map</span></div>
</div>
<p>Trong thực tế, ranh giới đáng quan tâm là <em>trạng thái so với tương tác</em>. Khẳng định trên giá trị trả về khi còn khẳng định được; chỉ khẳng định "cái này có bị gọi không" khi bản thân lời gọi <strong>chính là</strong> hành vi cần kiểm — như trong "slug trùng thì tuyệt đối không được chạm tới cơ sở dữ liệu":</p>
<pre><code class="language-javascript">function fakeRepo(overrides = {}) {
  return {
    findBySlug: vi.fn(async () =&gt; null),
    findById:   vi.fn(async () =&gt; null),
    insert:     vi.fn(async (n) =&gt; ({ id: 1, ...n })),
    update:     vi.fn(async (id, p) =&gt; ({ id, ...p })),
    listByAuthor: vi.fn(async () =&gt; []),
    ...overrides,
  };
}

it('slug trùng thì trả 409', async () =&gt; {
  const repo = fakeRepo({ findBySlug: vi.fn(async () =&gt; ({ id: 3 })) });
  const svc = createNotesService(repo);
  await expect(svc.create(actor, { title: 'Hello World' })).rejects.toMatchObject({ status: 409 });
  expect(repo.insert).not.toHaveBeenCalled();      // ← ĐÂY mới là hành vi cần khẳng định
});</code></pre>
<div class="out">$ npx vitest run
 Test Files  2 passed (2)
      Tests  12 passed (12)
   Duration  153ms (transform 41ms, import 62ms, tests 8ms)</div>
<p>Mười hai bài test, <strong>8ms thời gian chạy test thật sự</strong>. 145ms còn lại là bộ chạy khởi động — và đó chính là lý do bài 14.1 tách riêng phần khởi động ra để đo.</p>

<h3>Bài test phân quyền đáng giá hơn tất cả những bài còn lại</h3>
<p>Chương 8 đã chốt rằng một ghi chú của người khác phải trả <code>404</code>, không phải <code>403</code> — vì <code>403</code> là lời xác nhận rằng tài nguyên đó có tồn tại. Luật này vô hình: nếu nó bị phá thì chẳng có gì sập, ứng dụng vẫn chạy bình thường, chỉ kẻ tấn công là nhận ra. Đó đúng là loại luật cần một bài test giữ chỗ:</p>
<pre><code class="language-javascript">it('trả 404 (KHÔNG phải 403) khi ghi chú thuộc về người khác', async () =&gt; {
  const repo = fakeRepo({ findById: vi.fn(async () =&gt; ({ id: 5, authorId: 99 })) });
  const svc = createNotesService(repo);
  await expect(svc.update(actor, 5, { title: 'x' })).rejects.toMatchObject({ status: 404 });
  expect(repo.update).not.toHaveBeenCalled();
});</code></pre>

<h3>Thời gian cũng là một phụ thuộc</h3>
<p>Phiên hết hạn mười lăm phút sau khi tạo, và một bộ dọn quét mỗi năm phút. Kiểm chuyện đó một cách trung thực bằng thời gian thật thì mất hai mươi phút. Đồng hồ giả biến thời gian thành một đầu vào do bạn điều khiển:</p>
<pre><code class="language-javascript">it('hết hạn đúng vào mốc 15 phút', () =&gt; {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-07-28T10:00:00Z'));
  const s = { createdAt: Date.now() };
  expect(isExpired(s)).toBe(false);
  vi.advanceTimersByTime(TTL_MS - 1);
  expect(isExpired(s)).toBe(false);        // 14:59.999 — vẫn còn sống
  vi.advanceTimersByTime(1);
  expect(isExpired(s)).toBe(true);         // 15:00.000 — hết hạn
});</code></pre>
<div class="out">$ npx vitest run tests/time.test.mjs        (2 test, mô phỏng 20 phút)
      Tests  2 passed (2)
   Duration  132ms (tests 4ms)

$ npx vitest run tests/time-real.test.mjs   (1 test, chờ THẬT 1,5 giây)
      Tests  1 passed (1)
   Duration  1.75s (tests 1.61s)</div>
<p>Hai mươi phút mô phỏng trải trên hai bài test: <strong>4ms</strong>. Một lần chờ thật 1,5 giây: <strong>1610ms</strong>, gấp bốn trăm lần, để đổi lấy một phần ba số thứ được kiểm. Và bài test dùng đồng hồ giả còn khẳng định được <em>ngay tại mốc biên</em> — mili-giây 899.999 so với 900.000 — điều mà không bài test dùng thời gian thật nào làm nổi một cách ổn định.</p>
<p>Chi tiết khiến chuyện này khả thi nằm trong code ứng dụng chứ không nằm trong test: <code>isExpired(session, now = Date.now())</code> nhận đồng hồ như một tham số có giá trị mặc định. Ngay cả khi không dùng đồng hồ giả, riêng chữ ký hàm đó đã làm cho mốc biên trở nên kiểm được.</p>

<h3>Bốn bài test màu xanh mà chẳng kiểm gì</h3>
<p>Đây là kiểu hỏng mà không ai cảnh báo bạn. Từng cái một trong số này đều trông như một bài test, đều được đếm là một bài test, đều làm bộ test xanh lè, và đều xác minh đúng bằng không:</p>
<pre><code class="language-javascript">async function chuyenTien() { throw new Error('INSUFFICIENT_FUNDS'); }
async function computeTotal() { return 5; }

it('1. quên await ở rejects', () =&gt; {
  expect(chuyenTien()).rejects.toThrow('THÔNG_ĐIỆP_HOÀN_TOÀN_SAI');   // thiếu await
});
it('2. quên await ở lời gọi async', () =&gt; {
  expect(computeTotal()).toBe(999);                                        // so Promise với số
});
it('3. assertion nằm trong callback không bao giờ chạy', () =&gt; {
  [].forEach(() =&gt; { expect(1).toBe(2); });
});
it('4. try/catch nuốt lỗi', async () =&gt; {
  try { expect(await computeTotal()).toBe(999); } catch { /* nuốt */ }
});</code></pre>
<p>Chạy dưới vitest 4.1.10:</p>
<div class="out">× 1. quên await ở rejects                              7ms
× 2. quên await ở lời gọi async                        1ms
✓ 3. assertion nằm trong callback không bao giờ chạy   0ms
✓ 4. try/catch nuốt lỗi                                0ms
 Tests  2 failed | 2 passed (4)</div>
<p>Vitest bắt được hai chỗ thiếu <code>await</code>. Nó không bắt được hai chỗ còn lại, vì đứng từ góc nhìn của nó thì chẳng có chuyện gì xấu xảy ra cả: không có khẳng định nào chạy, và cũng không có khẳng định nào hỏng.</p>
<p>Cũng bốn ca đó dưới <code>node:test</code>:</p>
<div class="out">ok 1 - 1. quên await ở rejects                 ← LỌT
not ok 2 - 2. quên await ở lời gọi async
ok 3 - 3. assertion trong callback không chạy  ← LỌT
not ok 4 - 4. plan() bắt được ca 3             ← bị bắt nhờ t.plan(1)
# pass 2  # fail 2</div>
<p>Đây là đúng một chỗ mà hai bộ chạy khác nhau thật sự: <code>assert.rejects()</code> mà thiếu <code>await</code> thì lọt lưới im lặng trong <code>node:test</code>, còn vitest thì tuýt còi. Đổi lại, <code>node:test</code> có sẵn <code>t.plan(n)</code>, thứ bắt được ca callback không bao giờ chạy mà vitest để lọt.</p>
<p>Bên vitest, thứ tương đương là <code>expect.assertions(n)</code>:</p>
<div class="out">$ npx vitest run green/fix.test.mjs
Error: expected number of assertions to be 1, but got 0     ← bắt được ca 3
 Tests  1 failed | 1 passed (2)</div>
<div class="callout warn">
<p><strong>Hãy đọc dòng thứ hai đó một cách trung thực.</strong> <code>expect.assertions(1)</code> bắt được ca 3 và <em>không</em> bắt được ca 4. Trong ca <code>catch</code> nuốt lỗi thì khẳng định thật sự có chạy — nó chạy, nó hỏng, và khối <code>catch</code> đã nuốt mất cái hỏng ấy — nên bộ đếm đọc ra 1 và chốt chặn coi như đã thoả. Không có cờ nào của bộ chạy cứu được bạn khỏi việc tự tay viết <code>catch {}</code> bọc quanh khẳng định của chính mình. Phòng tuyến duy nhất là thói quen trong khung dưới đây.</p>
</div>

<div class="pitfall">
<p><strong>Bẫy — bằng chứng đáng tin duy nhất rằng một bài test có kiểm thật.</strong> Cố tình phá code production rồi xem bài test có đỏ lên không. Nếu nó vẫn xanh thì bài test đó chỉ là đồ trang trí. Việc này mất mười giây, là thói quen có giá trị cao nhất trong cả chương này, và chính nó là lý do lỗi ở nhánh trong bài 14.5 sống sót qua một bộ test báo cáo độ phủ dòng 100%.</p>
</div>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào.</strong> <code>src/services/cv/cv.test.ts</code> (176 dòng, một trong 190 file test của <code>npm test</code>) không hề chạm vào cơ sở dữ liệu, vì bộ soát gạch đầu dòng CV mà nó canh giữ là một hàm thuần trên văn bản. Chính điều đó làm cho khẳng định thú vị nhất trở nên khả thi: chú thích của bước CI chạy bộ mẫu chuẩn của nó ghi rằng nó "làm hỏng build nếu bộ soát gạch đầu dòng CV bị thoái hoá — đặc biệt là nếu nó bắt đầu chấm các gạch đầu dòng MẠNH thành YẾU", đúng cái dương tính giả sẽ âm thầm phá hỏng phần nhận xét CV của mọi người dùng trong khi ngoài mặt chẳng có gì trông có vẻ hỏng. Cũng repo đó còn có một bài test chống bịa đặt: đưa cho bộ nhận xét AI một bản CV không có con số nào và bắt lỗi nếu mô hình tự nghĩ ra một con số — bài test này <em>tự bỏ qua</em> (thoát 0) khi không có khoá AI, để bộ test vẫn chạy được trên máy cá nhân.</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/javascript${REF}#module-565"><span class="lc-t">Code Lab · Advanced Testing, CI/CD, and Deployment</span><span class="lc-d">Test double, mock và cách tổ chức bộ test</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/typescript${REF}#module-571"><span class="lc-t">Code Lab · TypeScript Testing Strategies</span><span class="lc-d">Kiểm thử khi đã có kiểu tĩnh — và kiểm chính cái kiểu</span></a>
</div>
<h3>Một bài kiểm thử đơn vị thật sự hỏng được</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sắp xếp, hành động, khẳng định</span><span class="lz-d">Dựng đầu vào, gọi cái thứ đó, kiểm đầu ra. Một bài kiểm thử không vừa hình dạng này thì thường đang kiểm nhiều hơn một thứ.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hãy tiêm vào thứ bạn muốn thay thế</span><span class="lz-d">Một service tự dựng client cơ sở dữ liệu của chính nó thì không kiểm thử được nếu không có một cái thật. Truyền nó vào từ ngoài mới là thứ làm cho một test double trở nên khả thi.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Khẳng định về KẾT CỤC, đừng khẳng định về các lời gọi</span><span class="lz-d">&quot;<code>save</code> đã được gọi một lần&quot; vẫn qua sau một lần tái cấu trúc làm hỏng hành vi. Còn &quot;bản ghi đã lưu có trạng thái paid&quot; thì không.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hãy cố ý làm nó hỏng một lần</span><span class="lz-d">Một bài kiểm thử mới chưa từng hỏng lần nào có thể là đang chẳng khẳng định gì — thiếu một <code>await</code>, hoặc một phép khẳng định nằm trong một callback chẳng bao giờ chạy.</span></div>
</div>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-1-tdd" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở khoá Testing — 10.1: TDD, và chọn classicist hay mockist</span><span class="lc-sub">Giống: tiêm thứ cần thay, khẳng định kết cục thay vì các lời gọi. Sâu thêm ở đó: một tính năng viết test trước qua bảy bước đỏ/xanh có ghi lại, và cùng một service được test theo cả hai kiểu — refactor vô hại làm test mockist đỏ, bug ở repository lại để nó xanh.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Testing — bài 3.4: thiết kế để dùng được hàng giả</span><span class="lc-sub">Vì sao service ghi chú chỉ unit test được sau khi nhận repository làm tham số — bài của khoá biến thay đổi một dòng đó thành một nguyên tắc thiết kế, kèm năm loại hàng giả và khi nào lời gọi chính là hành vi.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một unit test theo dạng Arrange-Act-Assert cho một hàm thuần và làm nó fail một lần để chứng minh nó có thể.</li>
<li>Tiêm một repository giả (một test double) vào một service để test logic mà không cần database.</li>
<li>Dùng một đồng hồ giả để một nhánh phụ thuộc thời gian chạy trong mili giây, và viết một test xanh mà không kiểm gì để thấy nó yếu thế nào.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn viết một test AAA có thể fail, tiêm một repo giả, dùng một đồng hồ giả, và nhận ra một test không-kiểm-gì.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">AAA</span><span class="v">Arrange, Act, Assert — hình dạng của một test tốt.</span></div>
  <div class="kv"><span class="k">Test double</span><span class="v">Một thứ thay thế (stub, mock, fake) cho một phụ thuộc thật.</span></div>
  <div class="kv"><span class="k">Tiêm phụ thuộc</span><span class="v">Truyền phụ thuộc vào để thay được trong test.</span></div>
  <div class="kv"><span class="k">Đồng hồ giả</span><span class="v">Một nguồn thời gian điều khiển được cho logic phụ thuộc thời gian.</span></div>
  <div class="kv"><span class="k">Test không-kiểm-gì</span><span class="v">Một test xanh mà không kiểm gì — an toàn giả.</span></div>
  <div class="kv"><span class="k">Test phân quyền</span><span class="v">Test giá trị cao chứng minh một hành động cấm bị chặn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Một unit test tốt theo Arrange-Act-Assert và phải có khả năng fail.</li><li>Tiêm phụ thuộc để thay được một test double thay vì một DB thật.</li><li>Một đồng hồ giả làm logic phụ thuộc thời gian test được trong mili giây.</li><li>Cảnh giác các test xanh mà không kiểm gì — chúng cho tự tin giả.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 14.3 ─────────────────────────── */
    {
      title: '14.3 — Testing the HTTP layer with supertest|||14.3 — Kiểm tầng HTTP bằng supertest',
      slug: 'nodejs-14-3-supertest',
      type: 'VIDEO',
      description: 'Tách app ra khỏi listen, gửi request thật vào Express mà không mở cổng, khẳng định trên mã trạng thái như một hợp đồng, và bài test hồi quy cho đúng lỗ IDOR đã sửa thật trên site này.',
      content: `${G143}

<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.3</span>
<h2>Testing the HTTP layer with supertest</h2>
<p class="lead">Chapter 6 spent a whole lesson arguing that status codes are a contract: 401 versus 403 versus 404 versus 422 each mean something specific to the client. A contract nobody re-checks is a comment. This lesson makes the contract executable — the request goes through the real router, the real <code>express.json()</code>, the real zod schema and the real error handler, and only stops short of a real TCP port.</p>

<h3>One structural change: the app factory</h3>
<p>A file that calls <code>app.listen()</code> at import time cannot be imported by a test — importing it starts a server. Split the two:</p>
<pre><code class="language-javascript">// src/app.mjs — chỉ LẮP RÁP, không nghe cổng
export function createApp({ service, auth }) {
  const app = express();
  app.use(express.json());
  app.use((req, res, next) =&gt; { req.user = auth(req); next(); });
  app.post('/notes', …);
  app.patch('/notes/:id', …);
  app.use((err, req, res, _next) =&gt; res.status(err.status ?? 500).json({ error: err.message }));
  return app;
}

// src/server.mjs — only THIS file may call listen
import { createApp } from './app.mjs';
createApp({ service: realService, auth: jwtAuth }).listen(3000);</code></pre>
<p>The factory also takes its dependencies as arguments, which is what lets one test file run the whole app against a fake service and another run it against a real database — without a single environment variable.</p>

<h3>The first HTTP test</h3>
<pre><code class="language-javascript">import request from 'supertest';
import { createApp, headerAuth } from '../src/app.mjs';

it('401 without a user', async () =&gt; {
  const res = await request(app).post('/notes').send({ title: 'Hi' });
  expect(res.status).toBe(401);
});</code></pre>
<p><code>request(app)</code> takes the Express app <em>object</em>, not a URL. Supertest binds it to an ephemeral port on <code>127.0.0.1</code>, sends a genuine HTTP request over the loopback, and closes it again. No <code>listen()</code> in your test, no port to pick, no leaked server between test files.</p>

<h3>The contract, spelled out as assertions</h3>
<p>Six tests, each one pinning a rule that chapters 6, 8 and 9 established:</p>
<pre><code class="language-javascript">it('422 with the failing field named', async () =&gt; {
  const res = await request(app).post('/notes').set('x-user-id', '7').send({ title: '' });
  expect(res.status).toBe(422);
  expect(res.body.fields[0].path).toBe('title');       // hình dạng lỗi cũng là hợp đồng
});

it('201 and persists the row', async () =&gt; {
  const res = await request(app).post('/notes').set('x-user-id', '7').send({ title: 'Ghi chu dau tien' });
  expect(res.status).toBe(201);
  expect(res.body.slug).toBe('ghi-chu-dau-tien');
  const { rows } = await client.query('SELECT count(*)::int c FROM notes WHERE author_id = 7');
  expect(rows[0].c).toBe(1);                            // ← khẳng định cả ở PHÍA CƠ SỞ DỮ LIỆU
});

it('409 on a duplicate slug', async () =&gt; {
  const send = () =&gt; request(app).post('/notes').set('x-user-id', '7').send({ title: 'Trung slug' });
  expect((await send()).status).toBe(201);
  expect((await send()).status).toBe(409);
});</code></pre>
<div class="out">$ npx vitest run tests/http.int.test.mjs
 Test Files  1 passed (1)
      Tests  6 passed (6)
   Duration  455ms (transform 37ms, import 222ms, tests 117ms)</div>
<p>Six HTTP round trips plus real SQL: <strong>117ms</strong>, about 20ms each. Twelve unit tests in lesson 14.2 cost 8ms total. That ratio is the whole reason not to write every test at this level — and the reason to write <em>some</em> of them here, because none of the twelve unit tests would have noticed if <code>express.json()</code> were missing, if the error handler were registered before the routes, or if the route were mounted at <code>/note</code>.</p>

<h3>The test that pays for the whole file</h3>
<p>This one is a regression test for a real vulnerability that shipped on this site:</p>
<pre><code class="language-sql">it('404 when another user owns the note', async () =&gt; {
  const created = await request(app).post('/notes').set('x-user-id', '7').send({ title: 'Cua an' });
  const res = await request(app).patch(\`/notes/\${created.body.id}\`).set('x-user-id', '8').send({ title: 'hack' });
  expect(res.status).toBe(404);
  const { rows } = await client.query('SELECT title FROM notes WHERE id = $1', [created.body.id]);
  expect(rows[0].title).toBe('Cua an');                 // ← và dữ liệu KHÔNG bị đổi
});</code></pre>
<p>Note the second assertion. Checking only the status code would let a future refactor return 404 <em>and still perform the update</em>. The test asserts on the effect, not just on the answer.</p>

<div class="note-ct">
<p><strong>How cuongthai.com does it — the bug this test would have caught.</strong> While writing chapter 11 of this very course, a real IDOR turned up in the messaging socket and was fixed in commit <code>a8e998e</code>. The old handler was one line: <code>socket.on('thread:join', (threadId) =&gt; { if (typeof threadId === 'number') socket.join(\`thread:\${threadId}\`); })</code>. Authentication ran <strong>once</strong>, at the handshake — so any logged-in user could emit <code>thread:join</code> with someone else's conversation id (they are sequential integers) and from then on receive that conversation's <code>thread:new-message</code> events: the message bodies, live, with no REST call to audit afterwards. The fix re-checks participation on every event using the same rule as <code>MessagesService.assertParticipant</code>, fails <em>closed</em> if the database errors, and emits <code>thread:join-denied</code>. The transferable lesson is in the commit message: <em>authentication once, authorization every time</em>. A single test — "user B joins user A's thread and must be denied" — is the difference between finding that in a course draft and finding it in a breach report.</p>
</div>

<h3>What this level cannot test, and the trap it sets</h3>
<div class="pitfall">
<p><strong>Pitfall — mocking the service in a route test tests the router and nothing else.</strong> It is tempting to write <code>createApp({ service: fakeService })</code> for every HTTP test, because it is fast and needs no database. Do it and the 409 test above proves only that "when the service throws an object with status 409, Express answers 409" — which is a fact about Express, not about your application. The rules you actually care about (duplicate slugs, ownership, validation) live below the route. Wire the real service to a real database for the tests that assert rules; wire a fake one only for the cases you cannot produce otherwise, such as "the database is down and the route must answer 503".</p>
</div>

<h3>The cost detail from lesson 14.1, explained</h3>
<p>The pyramid measurement showed supertest at 5,5ms per request and a long-lived server at 3,3ms. Supertest is not slow — it is doing more work:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-t">supertest</span><span class="lz-d">every time <code>request(app)</code>: create the server → <code>listen(0)</code> → send → close the server. Perfectly safe with no leaked ports, at the price of a full server lifecycle per request</span></div>
  <div class="lz-step"><span class="lz-t">a long-lived server</span><span class="lz-d">once <code>listen()</code> trong <code>beforeAll</code>, closed in <code>afterAll</code>; every request reuses it. Faster, but closing it is your responsibility</span></div>
</div>
<p>At six tests per file the difference is two milliseconds and not worth a line of code. At six hundred it is 1,3 seconds per file. Measure before optimising; the shape of your suite decides which side of that line you are on.</p>
<div class="callout"><p><strong>Re-measured for the video (08/11/2026).</strong> Six HTTP tests against PostgreSQL 17: 147 ms inside the file, 525 ms for the whole command. supertest 2.398 ms versus a long-lived server 2.110 ms per request — a gap of 0.29 ms, so six hundred requests cost about 0.17 s per file on that machine, not 1.3 s. The gap is a property of the machine; measure yours before you optimise.</p></div>

<div class="callout ok">
<p><strong>Two habits that keep this level cheap.</strong> First, <code>await</code> every supertest call — it is a thenable, and an un-awaited one produces exactly the silent green test from lesson 14.2. Second, never assert on the whole response body with <code>toEqual</code>: an object comparison that includes <code>id</code>, <code>createdAt</code> and every column will go red on the next migration for reasons that have nothing to do with the rule being tested. Assert on the fields the contract actually promises.</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/nodejs-express${REF}#module-619"><span class="lc-t">Code Lab · API Versioning, Documentation, and Contract Testing</span><span class="lc-d">Testing the API contract, not just the code</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/socket-io${REF}#module-946"><span class="lc-t">Code Lab · Testing &amp; Debugging Realtime</span><span class="lc-d">Testing authorisation per socket event — exactly the error class in the frame above</span></a>
</div>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-5-1-supertest" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Testing — lesson 5.1: Supertest, requests without a running server</span><span class="lc-sub">The same createApp/listen split on a bigger API, with headers and bodies in the contract. This lesson ran six HTTP tests against PostgreSQL 17 in 147 ms and showed the 404 test that must also read the row back.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Refactor to an app factory (export the Express app without calling listen) so supertest can drive it without a port.</li>
<li>Write a supertest test asserting the status code and body of one endpoint as a contract.</li>
<li>Write a regression test for an IDOR fix: one user must get 404 (not 403) for another user's resource.</li>
</ol>
<p><strong>Done when:</strong> you have an app factory, an HTTP test asserting the contract, and a regression test pinning an IDOR fix.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">supertest</span><span class="v">A library sending HTTP requests to an app in-process.</span></div>
  <div class="kv"><span class="k">App factory</span><span class="v">Exporting the app so tests run it without opening a port.</span></div>
  <div class="kv"><span class="k">Contract assertion</span><span class="v">Asserting status and body as the endpoint's promise.</span></div>
  <div class="kv"><span class="k">Regression test</span><span class="v">A test pinning a fixed bug so it cannot return.</span></div>
  <div class="kv"><span class="k">IDOR</span><span class="v">Accessing another user's object by guessing its id.</span></div>
  <div class="kv"><span class="k">404 vs 403</span><span class="v">Returning not-found instead of forbidden to avoid leaking existence.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>An app factory lets supertest drive Express in-process, no port needed.</li><li>Assert status and body as the endpoint's contract.</li><li>A regression test pins a fixed bug (like an IDOR) so it cannot silently return.</li><li>HTTP tests cannot see inside the DB — that trap is the next lesson.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.3</span>
<h2>Kiểm tầng HTTP bằng supertest</h2>
<p class="lead">Chương 6 đã dành hẳn một bài để lập luận rằng mã trạng thái là một bản hợp đồng: 401, 403, 404, 422 — mỗi cái mang một nghĩa cụ thể với phía client. Một bản hợp đồng không ai kiểm lại thì chỉ là một dòng chú thích. Bài này biến hợp đồng đó thành thứ chạy được — request đi qua router thật, qua <code>express.json()</code> thật, qua lược đồ zod thật và bộ xử lý lỗi thật, chỉ dừng lại trước đúng một thứ: một cổng TCP thật.</p>

<h3>Một thay đổi về cấu trúc: nhà máy tạo app</h3>
<p>Một file gọi <code>app.listen()</code> ngay lúc import thì không thể được test import — vì import nó là khởi động luôn server. Hãy tách đôi:</p>
<pre><code class="language-javascript">// src/app.mjs — chỉ LẮP RÁP, không nghe cổng
export function createApp({ service, auth }) {
  const app = express();
  app.use(express.json());
  app.use((req, res, next) =&gt; { req.user = auth(req); next(); });
  app.post('/notes', …);
  app.patch('/notes/:id', …);
  app.use((err, req, res, _next) =&gt; res.status(err.status ?? 500).json({ error: err.message }));
  return app;
}

// src/server.mjs — chỉ file NÀY được phép gọi listen
import { createApp } from './app.mjs';
createApp({ service: realService, auth: jwtAuth }).listen(3000);</code></pre>
<p>Nhà máy này cũng nhận các phụ thuộc qua tham số, và chính điều đó cho phép một file test chạy cả ứng dụng trên một service giả còn file test khác chạy nó trên cơ sở dữ liệu thật — mà không cần một biến môi trường nào.</p>

<h3>Bài test HTTP đầu tiên</h3>
<pre><code class="language-javascript">import request from 'supertest';
import { createApp, headerAuth } from '../src/app.mjs';

it('trả 401 khi không có người dùng', async () =&gt; {
  const res = await request(app).post('/notes').send({ title: 'Hi' });
  expect(res.status).toBe(401);
});</code></pre>
<p><code>request(app)</code> nhận vào <em>đối tượng</em> Express app chứ không phải một URL. Supertest gắn nó vào một cổng tạm trên <code>127.0.0.1</code>, gửi một request HTTP thật qua loopback, rồi đóng lại. Không có <code>listen()</code> nào trong test của bạn, không phải chọn cổng, không rò server giữa các file test.</p>

<h3>Bản hợp đồng, viết ra thành các khẳng định</h3>
<p>Sáu bài test, mỗi bài ghim một luật mà chương 6, 8 và 9 đã chốt:</p>
<pre><code class="language-javascript">it('trả 422 và gọi tên trường bị sai', async () =&gt; {
  const res = await request(app).post('/notes').set('x-user-id', '7').send({ title: '' });
  expect(res.status).toBe(422);
  expect(res.body.fields[0].path).toBe('title');       // hình dạng lỗi cũng là hợp đồng
});

it('trả 201 và ghi được vào bảng', async () =&gt; {
  const res = await request(app).post('/notes').set('x-user-id', '7').send({ title: 'Ghi chu dau tien' });
  expect(res.status).toBe(201);
  expect(res.body.slug).toBe('ghi-chu-dau-tien');
  const { rows } = await client.query('SELECT count(*)::int c FROM notes WHERE author_id = 7');
  expect(rows[0].c).toBe(1);                            // ← khẳng định cả ở PHÍA CƠ SỞ DỮ LIỆU
});

it('trả 409 khi slug trùng', async () =&gt; {
  const send = () =&gt; request(app).post('/notes').set('x-user-id', '7').send({ title: 'Trung slug' });
  expect((await send()).status).toBe(201);
  expect((await send()).status).toBe(409);
});</code></pre>
<div class="out">$ npx vitest run tests/http.int.test.mjs
 Test Files  1 passed (1)
      Tests  6 passed (6)
   Duration  455ms (transform 37ms, import 222ms, tests 117ms)<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-5-1-supertest" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Testing — bài 5.1: Supertest, gửi request không cần bật server</span><span class="lc-sub">Cùng cách tách createApp khỏi listen trên một API lớn hơn, header và body cũng nằm trong hợp đồng. Bài này chạy sáu test HTTP với PostgreSQL 17 trong 147 ms và cho thấy bài test 404 phải đọc lại cả dòng dữ liệu.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>
</div>
<p>Sáu vòng HTTP kèm SQL thật: <strong>117ms</strong>, khoảng 20ms mỗi bài. Mười hai bài test đơn vị ở bài 14.2 tốn tổng cộng 8ms. Chính tỉ lệ đó là lý do đừng viết mọi bài test ở tầng này — và cũng là lý do phải viết <em>một số</em> bài ở đây, bởi không một bài nào trong mười hai bài kia nhận ra được nếu thiếu <code>express.json()</code>, nếu bộ xử lý lỗi bị đăng ký trước các route, hay nếu route bị gắn nhầm vào <code>/note</code>.</p>

<h3>Bài test trả đủ tiền cho cả file</h3>
<p>Bài này là test hồi quy cho một lỗ hổng có thật đã từng lên production của site này:</p>
<pre><code class="language-sql">it('trả 404 khi ghi chú thuộc về người khác', async () =&gt; {
  const created = await request(app).post('/notes').set('x-user-id', '7').send({ title: 'Cua an' });
  const res = await request(app).patch(\`/notes/\${created.body.id}\`).set('x-user-id', '8').send({ title: 'hack' });
  expect(res.status).toBe(404);
  const { rows } = await client.query('SELECT title FROM notes WHERE id = $1', [created.body.id]);
  expect(rows[0].title).toBe('Cua an');                 // ← và dữ liệu KHÔNG bị sửa
});</code></pre>
<p>Hãy để ý khẳng định thứ hai. Nếu chỉ kiểm mã trạng thái thì một lần tái cấu trúc trong tương lai vẫn có thể trả 404 <em>mà vẫn thực hiện phép cập nhật</em>. Bài test này khẳng định trên hệ quả, chứ không chỉ trên câu trả lời.</p>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào — đúng con bug mà bài test này bắt được.</strong> Trong lúc soạn chương 11 của chính khoá học này, một lỗ IDOR thật lộ ra ở socket tin nhắn và đã được vá ở commit <code>a8e998e</code>. Hàm xử lý cũ chỉ có một dòng: <code>socket.on('thread:join', (threadId) =&gt; { if (typeof threadId === 'number') socket.join(\`thread:\${threadId}\`); })</code>. Việc xác thực chạy <strong>đúng một lần</strong>, lúc bắt tay — nên bất kỳ người dùng đã đăng nhập nào cũng có thể emit <code>thread:join</code> với id cuộc trò chuyện của người khác (id là số nguyên tuần tự) và từ đó nhận toàn bộ sự kiện <code>thread:new-message</code> của cuộc trò chuyện ấy: nguyên nội dung tin nhắn, trực tiếp, không để lại một lời gọi REST nào để về sau còn truy vết. Bản vá kiểm lại tư cách người trong cuộc ở <em>từng</em> sự kiện theo đúng luật của <code>MessagesService.assertParticipant</code>, chọn <em>đóng</em> khi cơ sở dữ liệu lỗi, và emit <code>thread:join-denied</code>. Bài học mang đi được nằm ngay trong lời commit: <em>xác thực một lần, phân quyền mọi lần</em>. Chỉ một bài test — "người dùng B vào phòng của người dùng A và phải bị từ chối" — là ranh giới giữa việc phát hiện chuyện đó trong một bản nháp giáo trình và phát hiện nó trong một báo cáo rò rỉ dữ liệu.</p>
</div>

<h3>Thứ tầng này không kiểm được, và cái bẫy nó giăng ra</h3>
<div class="pitfall">
<p><strong>Bẫy — mock service trong test route thì chỉ đang kiểm cái router chứ không kiểm gì khác.</strong> Rất dễ bị cám dỗ viết <code>createApp({ service: fakeService })</code> cho mọi bài test HTTP, vì nó nhanh và không cần cơ sở dữ liệu. Làm vậy thì bài test 409 ở trên chỉ chứng minh được rằng "khi service ném ra một object có status 409 thì Express trả về 409" — đó là một sự thật về Express, không phải về ứng dụng của bạn. Những luật bạn thật sự quan tâm (slug trùng, quyền sở hữu, kiểm dữ liệu vào) nằm ở dưới route. Hãy nối service thật với cơ sở dữ liệu thật cho các bài test khẳng định luật; chỉ nối hàng giả cho những tình huống không tạo ra được bằng cách khác, ví dụ "cơ sở dữ liệu chết và route phải trả 503".</p>
</div>

<h3>Chi tiết về giá đã nói ở bài 14.1, nay giải thích</h3>
<p>Phép đo kim tự tháp cho thấy supertest tốn 5,5ms mỗi request còn server thường trú tốn 3,3ms. Supertest không chậm — nó đang làm nhiều việc hơn:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-t">supertest</span><span class="lz-d">mỗi lần <code>request(app)</code>: tạo server → <code>listen(0)</code> → gửi → đóng server. An toàn tuyệt đối, không rò cổng, nhưng trả giá bằng cả một vòng đời server cho từng request</span></div>
  <div class="lz-step"><span class="lz-t">server thường trú</span><span class="lz-d">gọi <code>listen()</code> một lần trong <code>beforeAll</code>, đóng ở <code>afterAll</code>; mọi request dùng lại. Nhanh hơn, nhưng bạn tự chịu trách nhiệm đóng nó</span></div>
</div>
<p>Ở mức sáu bài test mỗi file thì khác biệt là hai mili-giây, không đáng đổi lấy một dòng code. Ở mức sáu trăm bài thì đó là 1,3 giây cho mỗi file. Hãy đo trước rồi hãy tối ưu; hình dạng bộ test của bạn quyết định bạn nằm ở phía nào của cái ranh đó.</p>
<div class="callout"><p><strong>Đo lại cho video (08/11/2026).</strong> Sáu test HTTP với PostgreSQL 17: 147 ms trong file, 525 ms cả lệnh. supertest 2,398 ms so với server sống lâu 2,110 ms mỗi request — chênh 0,29 ms, nên sáu trăm request chỉ tốn khoảng 0,17 giây mỗi file trên máy đó, không phải 1,3 giây. Khoảng chênh là tính chất của máy; đo máy bạn trước khi tối ưu.</p></div>

<div class="callout ok">
<p><strong>Hai thói quen giữ cho tầng này rẻ.</strong> Thứ nhất, <code>await</code> mọi lời gọi supertest — nó là một thenable, và một lời gọi quên await sẽ cho ra đúng cái bài test xanh im lặng ở bài 14.2. Thứ hai, đừng bao giờ khẳng định trên nguyên cả thân phản hồi bằng <code>toEqual</code>: một phép so object bao gồm <code>id</code>, <code>createdAt</code> và mọi cột sẽ đỏ lên ở lần migration kế tiếp vì những lý do chẳng liên quan gì tới cái luật đang được kiểm. Hãy khẳng định trên đúng những trường mà hợp đồng có hứa.</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/nodejs-express${REF}#module-619"><span class="lc-t">Code Lab · API Versioning, Documentation, and Contract Testing</span><span class="lc-d">Kiểm hợp đồng API, không chỉ kiểm code</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/socket-io${REF}#module-946"><span class="lc-t">Code Lab · Testing &amp; Debugging Realtime</span><span class="lc-d">Kiểm phân quyền theo từng sự kiện socket — đúng lớp lỗi ở khung trên</span></a>
</div>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tái cấu trúc thành một app factory (xuất app Express mà không gọi listen) để supertest điều khiển nó mà không cần cổng.</li>
<li>Viết một test supertest khẳng định mã trạng thái và body của một endpoint như một hợp đồng.</li>
<li>Viết một test hồi quy cho một bản vá IDOR: một người dùng phải nhận 404 (không phải 403) cho tài nguyên của người khác.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một app factory, một test HTTP khẳng định hợp đồng, và một test hồi quy ghim một bản vá IDOR.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">supertest</span><span class="v">Một thư viện gửi request HTTP tới một app trong-tiến-trình.</span></div>
  <div class="kv"><span class="k">App factory</span><span class="v">Xuất app để test chạy nó mà không mở cổng.</span></div>
  <div class="kv"><span class="k">Khẳng định hợp đồng</span><span class="v">Khẳng định status và body như lời hứa của endpoint.</span></div>
  <div class="kv"><span class="k">Test hồi quy</span><span class="v">Một test ghim một bug đã sửa để nó không quay lại.</span></div>
  <div class="kv"><span class="k">IDOR</span><span class="v">Truy cập object của người khác bằng cách đoán id của nó.</span></div>
  <div class="kv"><span class="k">404 vs 403</span><span class="v">Trả not-found thay vì forbidden để không lộ sự tồn tại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Một app factory cho supertest điều khiển Express trong-tiến-trình, không cần cổng.</li><li>Khẳng định status và body như hợp đồng của endpoint.</li><li>Một test hồi quy ghim một bug đã sửa (như một IDOR) để nó không âm thầm quay lại.</li><li>Test HTTP không nhìn được vào trong DB — cái bẫy đó là bài kế tiếp.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 14.4 ─────────────────────────── */
    {
      title: '14.4 — Testing against a real database|||14.4 — Kiểm thử trên cơ sở dữ liệu thật',
      slug: 'nodejs-14-4-db-that',
      type: 'VIDEO',
      description: 'Repo giả trả 5 lần 201 trong khi bảng thật chỉ nhận 1 và ném 23505 bốn lần — cùng ba cách cô lập test (transaction, TRUNCATE, schema riêng) và giá thật của một container Postgres dùng một lần.',
      content: `${G144}

<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.4</span>
<h2>Testing against a real database</h2>
<p class="lead">A fake repository answers whatever you told it to answer. That is its value in a unit test and its danger everywhere else, because a real table has opinions your fake does not: unique constraints, column widths, foreign keys, isolation levels, and a clock that keeps running while your code is between two statements. This lesson measures the gap.</p>

<h3>The measurement that settles the argument</h3>
<p>The Notes service checks for a duplicate slug and then inserts — the classic check-then-act. Five concurrent creates of the same title, first against the fake repo the unit tests use, then against the real table:</p>
<div class="out">[repo giả]  5 request song song -> 201 201 201 201 201
[DB thật]   5 kết nối MỞ SẴN    ->
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  OK   id=1
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  số dòng = 1</div>
<p>The unit suite is green. In production the same code answers <code>500</code> four times out of five, because the thrown error carries a PostgreSQL <code>code</code> but no <code>status</code>, so the error handler falls through to its default. The user sees "Internal Server Error" for something that is plainly a <code>409</code>.</p>
<p>The fix belongs in the repository, where the driver's vocabulary is already in scope:</p>
<pre><code class="language-sql">async insert(n) {
  try {
    const r = await db.query('INSERT INTO notes (title, slug, body, author_id) VALUES ($1,$2,$3,$4) RETURNING *', […]);
    return r.rows[0];
  } catch (e) {
    if (e.code === '23505') throw Object.assign(new Error('SLUG_TAKEN'), { status: 409 });
    throw e;
  }
}</code></pre>
<p>The pre-check stays — it makes the common case one round trip cheaper and produces a better message — but the constraint is what actually enforces uniqueness. <strong>Validation in application code is a courtesy; the constraint is the rule.</strong></p>

<div class="pitfall">
<p><strong>Pitfall in the measurement itself.</strong> The first two attempts to reproduce this race <em>failed</em> — five parallel requests produced <code>201 409 409 409 409</code>, the correct answer, and the bug looked imaginary. The reason: <code>pg.Pool</code> opens connections lazily, and the TCP + authentication handshake for connections 2 to 5 took longer than the first request's whole check-then-act, so they were serialised by accident. The race only appears once five connections are <strong>opened and warmed</strong> first. Any concurrency bug you cannot reproduce may be hiding behind a warm-up cost like this — and it is precisely why the same code behaves differently under production load than on your laptop.</p>
<div class="callout"><p><strong>Re-measured for the video (08/11/2026, PostgreSQL 17).</strong> On that machine even the <em>cold</em> pool raced: <code>500 201 500 500 500</code>, the same as the warm one — every 500 a driver error <code>23505 notes_slug_key</code>, one row in the table. Whether the race shows depends on handshake cost versus the length of check-then-act; that dependence is the lesson, not the exact sequence.</p></div>
</div>

<h3>What else a fake will never tell you</h3>
<div class="out">code = 23505 | constraint = notes_slug_key | duplicate key value violates unique constraint
code = 22001 | value too long for type character varying(200)</div>
<p><code>22001</code> is the one that bites in production: zod caps <code>title</code> at 200 characters, the column is <code>varchar(200)</code>, and the two agree — until someone widens the zod schema to 500 and forgets the migration. No unit test can notice, because the fake accepts any string. An integration test notices immediately.</p>

<h3>Isolation: three ways, measured</h3>
<p>Tests that share a table interfere with each other. The three real options:</p>

<h4>1. Transaction and rollback — the fastest correct answer</h4>
<pre><code class="language-typescript">beforeAll(async () =&gt; { pool = new pg.Pool({ connectionString: URL, max: 4 }); client = await pool.connect(); });
afterAll(async () =&gt; { client.release(); await pool.end(); });

beforeEach(async () =&gt; {
  await client.query('BEGIN');
  app = createApp({ service: createNotesService(createNotesRepo(client)), auth: headerAuth });
});
afterEach(async () =&gt; { await client.query('ROLLBACK'); });</code></pre>
<p>The critical detail is that the app is built <strong>around the same client</strong> that holds the transaction — not around the pool. Hand the pool to the app and its queries run on a different connection, outside your transaction, and the rollback cleans up nothing. Cost: one <code>BEGIN</code> and one <code>ROLLBACK</code> per test, well under a millisecond, and the table is byte-identical afterwards.</p>
<p>Its one limitation: code under test that manages its own transactions. A service calling <code>BEGIN</code> inside your <code>BEGIN</code> needs savepoints, and a test for "the transaction rolled back on error" cannot itself run inside a transaction.</p>

<h4>2. TRUNCATE between tests — simple, and it defeats parallelism</h4>
<p>Four test files, each with <code>beforeAll(() =&gt; db.query('TRUNCATE notes RESTART IDENTITY'))</code>, each inserting 20 rows and asserting it sees 20. Ten consecutive runs:</p>
<div class="out">SONG SONG (mặc định): PASS=0 FAIL=10
AssertionError: expected 76 to be 20
AssertionError: expected 78 to be 20
AssertionError: expected 80 to be 20</div>
<p>Each file truncates the table the others are mid-way through filling. Not flaky — <em>reliably</em> broken, 10 out of 10.</p>

<h4>3. A schema per worker — parallel and correct</h4>
<pre><code class="language-sql">const SCHEMA = 'test_w1';                       // một schema cho mỗi file test
beforeAll(async () =&gt; {
  await pool.query(\`DROP SCHEMA IF EXISTS \${SCHEMA} CASCADE\`);
  await pool.query(\`CREATE SCHEMA \${SCHEMA}\`);
  await pool.query(\`CREATE TABLE \${SCHEMA}.notes (…)\`);
});
afterAll(async () =&gt; { await pool.query(\`DROP SCHEMA \${SCHEMA} CASCADE\`); await pool.end(); });</code></pre>
<p>All three approaches, ten runs each:</p>
<div class="out">                                  đậu/10   thời gian tường   test time
song song, dùng chung bảng          0/10       0,89s            260ms
tuần tự (--no-file-parallelism)    10/10       1,37s            731ms
song song, mỗi file một schema     10/10       0,89s            258ms</div>
<p>Turning off parallelism fixes correctness and costs <strong>2,8×</strong> the test time. Isolating by schema fixes correctness and costs <strong>nothing</strong> — 258ms against 260ms. On a four-file demo that is a second; on a real suite it is the difference between a CI step you wait for and one you do not.</p>

<div class="callout">
<p><strong>Why the sequential number is worse than it looks.</strong> Four files ran in 731ms sequentially versus 260ms in parallel on a 10-core machine. The gap widens with every file you add, because the parallel run is bounded by the slowest single file while the sequential run is bounded by their sum. Reaching for <code>--no-file-parallelism</code> is the standard reflex when a suite goes flaky; it works, and it quietly converts your test time from O(max) to O(sum) forever.</p>
</div>

<h3>Where the database comes from</h3>
<p>A throwaway container per test run, in the style of Testcontainers, timed end to end:</p>
<div class="out">docker run trả về sau        202 ms
pg_isready báo OK lần đầu    954 ms
psql kết nối THẬT được      1149 ms
lỗi trong khoảng giữa: psql: error: connection to server on socket
  "/var/run/postgresql/.s.PGSQL.5432" failed: No such file or directory</div>
<p><strong>1149ms</strong> is the honest price of a guaranteed-clean database per run — cheap against a five-minute CI job, expensive against the 0,10s inner loop you run while typing.</p>
<div class="callout"><p><strong>Re-measured for the video (08/11/2026, postgres:17).</strong> <code>docker run</code> returned after 443 ms, <code>pg_isready</code> first said OK at 2,015 ms, a real <code>SELECT 1</code> from Node worked at 2,345 ms (psql inside the container at 2,402 ms). Seen <em>after</em> pg_isready said OK: "Connection terminated unexpectedly", "database \"notes\" does not exist", "the database system is shutting down", "No such file or directory", "the database system is starting up".</p></div>
<div class="pitfall">
<p><strong>Pitfall — <code>pg_isready</code> lies during initialisation.</strong> It reported ready at 954ms; a real connection only succeeded at 1149ms, and in between the socket did not exist. The Postgres entrypoint starts a temporary server to run the init scripts, then shuts it down and starts the real one, and <code>pg_isready</code> happily answers during that window. Wait for a <strong>real query</strong> to succeed — <code>SELECT 1</code> in a retry loop — not for a health probe. This 195ms window is the source of an entire genre of "works locally, fails in CI" reports.</p>
</div>
<p>Which to use: a long-lived local Postgres (the <code>:5433</code> container this course has used since chapter 7) for the loop you run while writing code, and a throwaway container in CI where a clean start matters more than 1,1 seconds. Same connection string, different value of <code>DATABASE_URL</code>.</p>

<h3>The trap this lesson walked into</h3>
<p>Halfway through writing it, the integration suite from lesson 14.3 went red — with no change to either the tests or the application:</p>
<div class="out">FAIL  tests/http.int.test.mjs &gt; POST /notes &gt; 201 and persists the row
AssertionError: expected 2 to be 1
FAIL  tests/http.int.test.mjs &gt; POST /notes &gt; does not see rows from the previous test
AssertionError: expected 1 to be +0</div>
<p>The cause was a separate script — the race demo at the top of this lesson — which had left one row in the table. Transaction rollback isolates each test from <em>the other tests</em>; it does nothing about state that was already there when the suite started. Two defences, and use both: assert relative to what the test itself created (<code>WHERE author_id = 7</code>, not <code>count(*)</code>), and start the suite from a known state (<code>TRUNCATE</code> once in <code>beforeAll</code>, or a fresh schema).</p>

<div class="note-ct">
<p><strong>How cuongthai.com does it.</strong> When this lesson was first written the site had <strong>no</strong> database tests and CI never started a PostgreSQL — the compensating control was the migration protocol in <code>CLAUDE.md</code> (no <code>prisma migrate reset</code> or <code>db push</code> against production, no auto-resolving a failed migration, <code>prisma migrate diff</code> before touching a drifted schema). Since October 2026 the gap is closed: <strong>43 database test files</strong> (<code>*.db.test.ts</code>, enabled by <code>WORK_DB_TEST=1</code>) and a <code>work-db-tests</code> job in <code>.github/workflows/ci-lint.yml</code> that starts a <code>pgvector/pgvector:pg16</code> service with <code>--health-cmd "pg_isready …"</code>, rebuilds the schema from the migration history (<code>scripts/db-test-tu-migration.mjs</code>), then runs the files one by one. Note the order: the health probe only gates the service; the tests start after real queries have built the schema — exactly the "wait for a real query" rule above. Measured on 08/11/2026: that test step takes 451 s, the longest pole of the whole CI run.</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/prisma-orm${REF}#module-2371"><span class="lc-t">Code Lab · Testing Prisma Applications</span><span class="lc-d">Test isolation, fixtures and migrations in CI</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/nodejs-express${REF}#module-325"><span class="lc-t">Code Lab · Testing, Deployment, and Production Readiness</span><span class="lc-d">An integration suite for a Node backend</span></a>
</div>
<h3>What only a real database can tell you</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Whether the SQL is valid</span><span class="lz-d">A fake accepts any query object. A real database rejects a typo'd column at the moment the test runs, not in production.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Whether the constraint fires</span><span class="lz-d">Unique violations, foreign keys, check constraints, cascade deletes. A mock returns whatever you told it to.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Whether the transaction rolls back</span><span class="lz-d">The behaviour under a mid-transaction failure is the thing you most want tested, and it is exactly what a fake cannot simulate.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">At a cost you can measure</span><span class="lz-d">A container per suite is seconds; per test is minutes. Isolation by transaction rollback keeps it fast and keeps tests independent.</span></div>
</div>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-11-2-backend" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in the Testing course — 11.2: four bugs only PostgreSQL shows</span><span class="lc-sub">Same: tests against a real database, not a fake. Deeper there: one feature with a measured list of what the in-memory version cannot see — dates handed back as JS Dates at local midnight, an exclusion constraint that still blocks a cancelled slot, a non-atomic UPDATE that lets two cancels win, an id beyond int4 that becomes a 500 — every unit test green, every integration test red.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Testing — lesson 4.1: why integration tests</span><span class="lc-sub">The case for a real database, made in general terms. This lesson made it with one measurement: five concurrent duplicates answer 201 five times against a fake and 500 four times against a real table (code 23505).</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Show a fake repo returns 201 five times for a duplicate insert while a real table rejects four with a unique-violation (23505).</li>
<li>Isolate tests three ways — a rolled-back transaction, TRUNCATE between tests, and a fresh schema — and compare the speed.</li>
<li>Spin up a disposable Postgres (e.g. a container) for the suite and measure its startup cost.</li>
</ol>
<p><strong>Done when:</strong> you saw a fake lie about uniqueness, tried three isolation strategies, and measured a disposable DB's cost.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Real-DB test</span><span class="v">A test against actual PostgreSQL, catching what fakes cannot.</span></div>
  <div class="kv"><span class="k">Fake limitation</span><span class="v">A fake cannot enforce real constraints like uniqueness.</span></div>
  <div class="kv"><span class="k">Isolation</span><span class="v">Keeping tests from leaking state into each other.</span></div>
  <div class="kv"><span class="k">Transaction rollback</span><span class="v">Undo each test's writes — fast isolation.</span></div>
  <div class="kv"><span class="k">TRUNCATE / fresh schema</span><span class="v">Other ways to reset state between tests.</span></div>
  <div class="kv"><span class="k">Disposable database</span><span class="v">A throwaway DB (container) spun up for the suite.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A fake repo cannot enforce constraints, so it lies about things like uniqueness.</li><li>Only a real database catches a unique-violation (23505) your fake missed.</li><li>Isolate tests via transaction rollback, TRUNCATE, or a fresh schema — measure which fits.</li><li>A disposable Postgres container gives a faithful, clean DB per run.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.4</span>
<h2>Kiểm thử trên cơ sở dữ liệu thật</h2>
<p class="lead">Một repository giả trả lời đúng những gì bạn bảo nó trả lời. Đó là giá trị của nó trong test đơn vị và là mối nguy của nó ở mọi chỗ khác, bởi vì một cái bảng thật có những ý kiến riêng mà hàng giả không có: ràng buộc duy nhất, độ rộng cột, khoá ngoại, mức cô lập, và một cái đồng hồ vẫn chạy trong lúc code của bạn đang nằm giữa hai câu lệnh. Bài này đo cái khoảng cách đó.</p>

<h3>Phép đo phân định cuộc tranh cãi</h3>
<p>Notes service kiểm slug trùng rồi mới chèn — đúng mẫu kiểm-rồi-làm kinh điển. Năm lượt tạo cùng một tiêu đề chạy song song, trước là trên repo giả mà test đơn vị đang dùng, sau là trên bảng thật:</p>
<div class="out">[repo giả]  5 request song song -> 201 201 201 201 201
[DB thật]   5 kết nối MỞ SẴN    ->
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  OK   id=1
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  LỖI  status=(KHÔNG CÓ -> 500) code=23505 | duplicate key value violates unique constraint "notes_slug_key"
  số dòng = 1</div>
<p>Bộ test đơn vị xanh lè. Còn trên production thì cũng đoạn code ấy trả <code>500</code> bốn lần trên năm, vì lỗi được ném ra có mang <code>code</code> của PostgreSQL nhưng không có <code>status</code>, nên bộ xử lý lỗi rơi xuống nhánh mặc định. Người dùng nhìn thấy "Internal Server Error" cho một chuyện rõ ràng là <code>409</code>.</p>
<p>Chỗ để sửa là ở tầng repository, nơi từ vựng của driver vốn đã nằm trong tầm với:</p>
<pre><code class="language-sql">async insert(n) {
  try {
    const r = await db.query('INSERT INTO notes (title, slug, body, author_id) VALUES ($1,$2,$3,$4) RETURNING *', […]);
    return r.rows[0];
  } catch (e) {
    if (e.code === '23505') throw Object.assign(new Error('SLUG_TAKEN'), { status: 409 });
    throw e;
  }
}</code></pre>
<p>Phép kiểm trước vẫn giữ — nó làm trường hợp thông thường rẻ đi một vòng đi-về và cho ra thông điệp đẹp hơn — nhưng thứ thật sự bắt buộc tính duy nhất là cái ràng buộc. <strong>Kiểm ở tầng ứng dụng là phép lịch sự; ràng buộc mới là luật.</strong></p>

<div class="pitfall">
<p><strong>Bẫy nằm ngay trong chính phép đo.</strong> Hai lần đầu dựng lại cuộc đua này đều <em>thất bại</em> — năm request song song cho ra <code>201 409 409 409 409</code>, tức là đáp án đúng, và con bug trông như tưởng tượng. Lý do: <code>pg.Pool</code> mở kết nối một cách lười biếng, và cú bắt tay TCP cộng xác thực cho các kết nối thứ 2 tới 5 lâu hơn cả quãng kiểm-rồi-làm của request đầu tiên, nên chúng bị tuần tự hoá một cách tình cờ. Cuộc đua chỉ hiện ra khi năm kết nối đã được <strong>mở sẵn và làm nóng</strong> trước. Bất kỳ lỗi tương tranh nào bạn không dựng lại được đều có thể đang nấp sau một khoản chi phí khởi động kiểu này — và đó chính xác là lý do cùng một đoạn code lại cư xử khác nhau dưới tải production so với trên máy của bạn.</p>
<div class="callout"><p><strong>Đo lại cho video (08/11/2026, PostgreSQL 17).</strong> Trên máy đó ngay cả pool <em>nguội</em> cũng đua: <code>500 201 500 500 500</code>, y như pool ấm — mỗi 500 là một lỗi driver <code>23505 notes_slug_key</code>, bảng chỉ có một dòng. Cuộc đua có lộ ra hay không tuỳ chi phí bắt tay so với độ dài quãng kiểm-rồi-làm; sự phụ thuộc đó mới là bài học, không phải đúng chuỗi kết quả.</p></div>
</div>

<h3>Còn gì nữa mà hàng giả sẽ không bao giờ nói cho bạn biết</h3>
<div class="out">code = 23505 | constraint = notes_slug_key | duplicate key value violates unique constraint
code = 22001 | value too long for type character varying(200)</div>
<p><code>22001</code> mới là cái cắn đau trên production: zod chặn <code>title</code> ở 200 ký tự, cột là <code>varchar(200)</code>, và hai bên khớp nhau — cho tới khi ai đó nới lược đồ zod lên 500 mà quên migration. Không một bài test đơn vị nào nhận ra được, vì hàng giả nhận mọi chuỗi. Một bài test tích hợp thì nhận ra ngay lập tức.</p>

<h3>Cô lập: ba cách, có đo</h3>
<p>Các bài test dùng chung một cái bảng thì giẫm chân nhau. Ba lựa chọn thực tế:</p>

<h4>1. Transaction rồi rollback — đáp án đúng và nhanh nhất</h4>
<pre><code class="language-typescript">beforeAll(async () =&gt; { pool = new pg.Pool({ connectionString: URL, max: 4 }); client = await pool.connect(); });
afterAll(async () =&gt; { client.release(); await pool.end(); });

beforeEach(async () =&gt; {
  await client.query('BEGIN');
  app = createApp({ service: createNotesService(createNotesRepo(client)), auth: headerAuth });
});
afterEach(async () =&gt; { await client.query('ROLLBACK'); });</code></pre>
<p>Chi tiết sống còn là app phải được dựng <strong>quanh đúng cái client</strong> đang giữ transaction — chứ không phải quanh cái pool. Đưa pool cho app thì các truy vấn của nó chạy trên một kết nối khác, nằm ngoài transaction của bạn, và lệnh rollback dọn được đúng số không. Giá phải trả: một <code>BEGIN</code> và một <code>ROLLBACK</code> mỗi bài test, chưa tới một mili-giây, và cái bảng sau đó giống hệt tới từng byte.</p>
<p>Nó có đúng một giới hạn: đoạn code đang được kiểm mà tự quản transaction của chính nó. Một service gọi <code>BEGIN</code> bên trong <code>BEGIN</code> của bạn thì cần savepoint, và một bài test kiểm "transaction đã cuộn ngược khi lỗi" thì bản thân nó không chạy trong transaction được.</p>

<h4>2. TRUNCATE giữa các bài — đơn giản, và giết chết tính song song</h4>
<p>Bốn file test, mỗi file có <code>beforeAll(() =&gt; db.query('TRUNCATE notes RESTART IDENTITY'))</code>, mỗi file chèn 20 dòng rồi khẳng định nó nhìn thấy 20. Chạy mười lần liên tiếp:</p>
<div class="out">SONG SONG (mặc định): PASS=0 FAIL=10
AssertionError: expected 76 to be 20
AssertionError: expected 78 to be 20
AssertionError: expected 80 to be 20<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Testing — bài 4.1: vì sao cần test tích hợp</span><span class="lc-sub">Lập luận cho một cơ sở dữ liệu thật, ở dạng tổng quát. Bài này lập luận bằng một phép đo: năm yêu cầu trùng đồng thời ra 201 năm lần với đồ giả và 500 bốn lần với bảng thật (mã 23505).</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>
</div>
<p>Mỗi file xoá sạch cái bảng mà các file kia đang đổ dữ liệu vào dở dang. Không phải chập chờn — mà là hỏng <em>một cách chắc chắn</em>, 10 trên 10.</p>

<h4>3. Mỗi worker một schema — vừa song song vừa đúng</h4>
<pre><code class="language-sql">const SCHEMA = 'test_w1';                       // một schema cho mỗi file test
beforeAll(async () =&gt; {
  await pool.query(\`DROP SCHEMA IF EXISTS \${SCHEMA} CASCADE\`);
  await pool.query(\`CREATE SCHEMA \${SCHEMA}\`);
  await pool.query(\`CREATE TABLE \${SCHEMA}.notes (…)\`);
});
afterAll(async () =&gt; { await pool.query(\`DROP SCHEMA \${SCHEMA} CASCADE\`); await pool.end(); });</code></pre>
<p>Cả ba cách, mỗi cách chạy mười lần:</p>
<div class="out">                                  đậu/10   thời gian tường   test time
song song, dùng chung bảng          0/10       0,89s            260ms
tuần tự (--no-file-parallelism)    10/10       1,37s            731ms
song song, mỗi file một schema     10/10       0,89s            258ms</div>
<p>Tắt song song thì sửa được tính đúng đắn và trả giá <strong>2,8 lần</strong> thời gian test. Cô lập bằng schema thì cũng sửa được tính đúng đắn mà trả giá <strong>bằng không</strong> — 258ms so với 260ms. Trên một demo bốn file thì đó là một giây; trên một bộ test thật thì đó là ranh giới giữa một bước CI bạn phải ngồi chờ và một bước bạn không phải chờ.</p>

<div class="callout">
<p><strong>Vì sao con số tuần tự tệ hơn vẻ ngoài của nó.</strong> Bốn file chạy hết 731ms khi tuần tự so với 260ms khi song song trên một máy 10 nhân. Khoảng cách ấy nới rộng ra theo từng file bạn thêm vào, vì lượt chạy song song bị chặn bởi file chậm nhất còn lượt chạy tuần tự bị chặn bởi tổng của tất cả. Với tay lấy <code>--no-file-parallelism</code> là phản xạ tiêu chuẩn khi một bộ test đâm ra chập chờn; nó có tác dụng thật, và nó âm thầm biến thời gian test của bạn từ O(lớn nhất) thành O(tổng) vĩnh viễn.</p>
</div>

<h3>Cơ sở dữ liệu ấy lấy từ đâu</h3>
<p>Một container dùng một lần cho mỗi lượt chạy, theo kiểu Testcontainers, bấm giờ từ đầu tới cuối:</p>
<div class="out">docker run trả về sau        202 ms
pg_isready báo OK lần đầu    954 ms
psql kết nối THẬT được      1149 ms
lỗi trong khoảng giữa: psql: error: connection to server on socket
  "/var/run/postgresql/.s.PGSQL.5432" failed: No such file or directory</div>
<p><strong>1149ms</strong> là cái giá trung thực cho một cơ sở dữ liệu bảo đảm sạch ở mỗi lượt chạy — rẻ khi so với một job CI năm phút, đắt khi so với vòng lặp 0,10s bạn chạy trong lúc đang gõ code.</p>
<div class="callout"><p><strong>Đo lại cho video (08/11/2026, postgres:17).</strong> <code>docker run</code> trả về sau 443 ms, <code>pg_isready</code> báo OK lần đầu ở 2.015 ms, một <code>SELECT 1</code> thật từ Node chạy được ở 2.345 ms (psql trong container ở 2.402 ms). Thấy <em>sau</em> khi pg_isready đã báo OK: "Connection terminated unexpectedly", "database \"notes\" does not exist", "the database system is shutting down", "No such file or directory", "the database system is starting up".</p></div>
<div class="pitfall">
<p><strong>Bẫy — <code>pg_isready</code> nói dối trong lúc khởi tạo.</strong> Nó báo sẵn sàng ở mốc 954ms; một kết nối thật chỉ thành công ở mốc 1149ms, và ở quãng giữa thì cái socket còn chưa tồn tại. Entrypoint của Postgres dựng một server tạm để chạy các script khởi tạo, rồi tắt nó đi và mới dựng server thật, còn <code>pg_isready</code> thì vẫn vui vẻ trả lời trong suốt cửa sổ đó. Hãy chờ cho tới khi một <strong>truy vấn thật</strong> chạy được — <code>SELECT 1</code> trong một vòng lặp thử lại — chứ đừng chờ một phép thăm dò sức khoẻ. Cửa sổ 195ms này là nguồn gốc của cả một dòng họ báo cáo "chạy ở máy tôi thì được, lên CI thì hỏng".</p>
</div>
<p>Dùng cái nào: một Postgres cục bộ chạy dài hạn (cái container <code>:5433</code> mà khoá học này dùng từ chương 7) cho vòng lặp bạn chạy trong lúc viết code, và một container dùng một lần trong CI, nơi việc bắt đầu từ trạng thái sạch đáng giá hơn 1,1 giây. Cùng một chuỗi kết nối, chỉ khác giá trị của <code>DATABASE_URL</code>.</p>

<h3>Cái bẫy mà chính bài này đã bước vào</h3>
<p>Viết tới nửa bài thì bộ test tích hợp của bài 14.3 đỏ lên — trong khi không có thay đổi nào ở cả test lẫn ứng dụng:</p>
<div class="out">FAIL  tests/http.int.test.mjs &gt; POST /notes &gt; 201 and persists the row
AssertionError: expected 2 to be 1
FAIL  tests/http.int.test.mjs &gt; POST /notes &gt; does not see rows from the previous test
AssertionError: expected 1 to be +0</div>
<p>Thủ phạm là một script riêng — chính cái demo tương tranh ở đầu bài này — đã để sót lại một dòng trong bảng. Rollback theo transaction cô lập từng bài test khỏi <em>các bài test khác</em>; nó không làm gì được với trạng thái vốn đã nằm sẵn ở đó từ trước khi bộ test bắt đầu. Hai phòng tuyến, và hãy dùng cả hai: khẳng định tương đối so với thứ chính bài test đó tạo ra (<code>WHERE author_id = 7</code> chứ không phải <code>count(*)</code>), và khởi động bộ test từ một trạng thái đã biết (một lần <code>TRUNCATE</code> trong <code>beforeAll</code>, hoặc một schema mới tinh).</p>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào.</strong> Lúc bài này mới viết, site <strong>chưa có</strong> bài test cơ sở dữ liệu nào và CI không bao giờ khởi động PostgreSQL — thứ bù lại là quy trình migration trong <code>CLAUDE.md</code> (cấm <code>prisma migrate reset</code> và <code>db push</code> vào production, cấm tự gỡ một migration hỏng, bắt chạy <code>prisma migrate diff</code> trước khi đụng vào schema bị lệch). Từ tháng 10/2026 lỗ hổng đó đã được lấp: <strong>43 file test cơ sở dữ liệu</strong> (<code>*.db.test.ts</code>, bật bằng <code>WORK_DB_TEST=1</code>) và một job <code>work-db-tests</code> trong <code>.github/workflows/ci-lint.yml</code> dựng service <code>pgvector/pgvector:pg16</code> kèm <code>--health-cmd "pg_isready …"</code>, dựng lại schema từ lịch sử migration (<code>scripts/db-test-tu-migration.mjs</code>), rồi chạy từng file một. Để ý thứ tự: phép dò sức khoẻ chỉ chặn service; test chỉ chạy sau khi truy vấn thật đã dựng xong schema — đúng luật "chờ một truy vấn thật" ở trên. Đo ngày 08/11/2026: bước test đó tốn 451 giây, cây cột dài nhất của cả lượt CI.</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/prisma-orm${REF}#module-2371"><span class="lc-t">Code Lab · Testing Prisma Applications</span><span class="lc-d">Cô lập test, dữ liệu mẫu và migration trong CI</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/nodejs-express${REF}#module-325"><span class="lc-t">Code Lab · Testing, Deployment, and Production Readiness</span><span class="lc-d">Bộ test tích hợp cho backend Node</span></a>
</div>
<h3>Chỉ một cơ sở dữ liệu thật mới nói cho bạn biết những gì</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đoạn SQL có hợp lệ không</span><span class="lz-d">Một bản giả nhận mọi object truy vấn. Một cơ sở dữ liệu thật từ chối một cột gõ nhầm ngay lúc bài kiểm thử chạy, chứ không phải trên production.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ràng buộc có nổ không</span><span class="lz-d">Vi phạm tính duy nhất, khoá ngoại, ràng buộc kiểm, xoá dây chuyền. Một mock trả về đúng thứ bạn bảo nó trả về.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Giao dịch có quay lui không</span><span class="lz-d">Hành vi khi hỏng giữa chừng một giao dịch là thứ bạn muốn kiểm thử nhất, và đó chính xác là thứ một bản giả không mô phỏng nổi.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Với một cái giá đo được</span><span class="lz-d">Một container cho mỗi bộ kiểm thử là vài giây; cho mỗi bài kiểm thử là vài phút. Cô lập bằng cách quay lui giao dịch giữ cho nó nhanh và giữ cho các bài kiểm thử độc lập.</span></div>
</div>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-11-2-backend" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở khoá Testing — 11.2: bốn bug chỉ PostgreSQL mới thấy</span><span class="lc-sub">Giống: test với CSDL thật, không phải đồ giả. Sâu hơn ở đó: một tính năng với danh sách đo được những gì bản bộ nhớ không thể thấy — ngày trả về thành JS Date lúc nửa đêm giờ máy, ràng buộc loại trừ vẫn chặn khung đã huỷ, UPDATE không nguyên tử để hai lượt huỷ cùng thắng, id vượt int4 thành lỗi 500 — mọi unit test xanh, mọi test tích hợp đỏ.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Chỉ ra một repo giả trả 201 năm lần cho một chèn trùng trong khi một bảng thật từ chối bốn lần với vi-phạm-duy-nhất (23505).</li>
<li>Cô lập test ba cách — một transaction cuộn ngược, TRUNCATE giữa các test, và một schema mới — và so tốc độ.</li>
<li>Dựng một Postgres dùng-một-lần (ví dụ một container) cho bộ test và đo chi phí khởi động của nó.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy một repo giả nói dối về tính duy nhất, thử ba cách cô lập, và đo chi phí một DB dùng-một-lần.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Test DB thật</span><span class="v">Một test trên PostgreSQL thật, bắt được thứ repo giả không bắt.</span></div>
  <div class="kv"><span class="k">Giới hạn của giả</span><span class="v">Một repo giả không ép được ràng buộc thật như duy nhất.</span></div>
  <div class="kv"><span class="k">Cô lập</span><span class="v">Giữ các test không rò trạng thái vào nhau.</span></div>
  <div class="kv"><span class="k">Transaction cuộn ngược</span><span class="v">Hoàn tác lệnh ghi của mỗi test — cô lập nhanh.</span></div>
  <div class="kv"><span class="k">TRUNCATE / schema mới</span><span class="v">Các cách khác đặt lại trạng thái giữa test.</span></div>
  <div class="kv"><span class="k">Database dùng-một-lần</span><span class="v">Một DB vứt đi (container) dựng cho bộ test.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Một repo giả không ép được ràng buộc, nên nó nói dối về những thứ như tính duy nhất.</li><li>Chỉ một database thật mới bắt được vi-phạm-duy-nhất (23505) mà repo giả bỏ sót.</li><li>Cô lập test bằng transaction cuộn ngược, TRUNCATE, hoặc một schema mới — đo cái nào hợp.</li><li>Một container Postgres dùng-một-lần cho một DB trung thực, sạch mỗi lần chạy.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 14.5 ─────────────────────────── */
    {
      title: '14.5 — Coverage, flaky tests, and CI|||14.5 — Độ phủ, test chập chờn và CI',
      slug: 'nodejs-14-5-do-phu-flaky-ci',
      type: 'VIDEO',
      description: 'Một lỗ leo thang quyền sống sót qua báo cáo độ phủ 100% ở cả bốn cột — cộng với cách săn test chập chờn và bộ CI thật của cuongthai.com, từng bước một, kèm thời gian chạy thật.',
      content: `${G145}

<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.5</span>
<h2>Coverage, flaky tests, and CI</h2>
<p class="lead">Three things stand between a suite that exists and a suite that protects you: knowing what it does not check, knowing which of its failures are lies, and running it somewhere that is not your laptop. This lesson takes them in that order, and it opens with the most uncomfortable measurement in the chapter.</p>

<h3>A privilege escalation that survives 100% coverage</h3>
<p>Here is the whole authorization rule for editing a note:</p>
<pre><code class="language-javascript">export function canEdit(user, note) {
  if (!user) return false;
  if (user.role === 'ADMIN') return true;
  return note.authorId === user.id || user.role === 'EDITOR';   // ← dòng 15
}</code></pre>
<p>Run the unit tests from lesson 14.2 with coverage on:</p>
<div class="out">-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
 slug.mjs          |     100 |    83.33 |     100 |     100 | 15</div>
<p>One hundred percent of statements, functions and lines. The only imperfect number is branches, and it points at line 15. Now add the service tests — the ones that check ownership through <code>svc.update()</code> — and re-measure the same file:</p>
<div class="out">slug.mjs {"lines":{"pct":100},"functions":{"pct":100},"statements":{"pct":100},"branches":{"total":6,"covered":6,"pct":100}}</div>
<p><strong>One hundred percent on all four metrics.</strong> And this still holds:</p>
<div class="out">$ node -e "…canEdit({id:2, role:'EDITOR'}, {authorId:1})"
canEdit({id:2,role:EDITOR},{authorId:1}) = true</div>
<p>Any user carrying the <code>EDITOR</code> role can edit <em>every note on the site</em>. No test anywhere asserts that this is intended. The report says the line is fully covered — and it is telling the truth about what it measures.</p>

<h3>What coverage actually counts</h3>
<p>V8 branch coverage records whether each side of an expression was <strong>evaluated</strong>, not whether each <strong>outcome</strong> occurred. The service test passes a <code>USER</code> whose id does not match, so JavaScript evaluates <code>note.authorId === user.id</code> (false), then evaluates <code>user.role === 'EDITOR'</code> (also false). Both operands ran. The counter is satisfied. The case where that second operand is <em>true</em> — the escalation — was never produced by any test, and coverage has no way to represent that.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-t">Coverage answers ONLY</span><span class="lz-d">"was this line/branch executed while the tests ran?"</span></div>
  <div class="lz-layer"><span class="lz-t">It does NOT answer</span><span class="lz-d">"would any test GO RED if this line were wrong?"</span></div>
  <div class="lz-layer"><span class="lz-t">The consequence</span><span class="lz-d">a suite with not a single assertion in it still reaches 100% in all four columns</span></div>
</div>
<p>Use coverage the way a smoke detector is used: a low number is real information, a high number is not a certificate. The useful reading is the <em>uncovered</em> column — <code>app.mjs | 41,46-49</code> in the full run below says the error branches of <code>PATCH /notes/:id</code> were never exercised, and that is a genuine to-do list:</p>
<div class="out">-------------------|---------|----------|---------|---------|-------------------
All files          |   83.33 |    70.83 |   79.16 |   84.61 |
 app.mjs           |   79.48 |    61.11 |   77.77 |   85.29 | 41,46-49
 notes.repo.mjs    |   63.63 |     37.5 |   66.66 |   63.63 | 21-29
 notes.service.mjs |   93.33 |    83.33 |      75 |    90.9 | 21
-------------------|---------|----------|---------|---------|-------------------
21 test · Duration 1.84s</div>
<div class="callout"><p><strong>Re-measured for the video (08/11/2026, vitest 5.1.0 + @vitest/coverage-v8 5.1.0).</strong> The four test files of this chapter, 20 tests: All files 90.62 / 90.32 / 88.46 / 89.36 — <code>slug.mjs</code> and <code>notes.service.mjs</code> at 100 % in every column (and still holding the EDITOR escalation), <code>app.mjs</code> line 28, <code>notes.repo.mjs</code> lines 17–25: the 23505 → 409 branch of 14.4 that no test reaches.</p></div>
<div class="callout ok">
<p><strong>The technique that does answer the real question.</strong> Change the production code on purpose and check that a test goes red — <code>canEdit</code> with <code>||</code> swapped for <code>&amp;&amp;</code>, a <code>404</code> changed to <code>403</code>, a <code>&gt;=</code> changed to <code>&gt;</code>. Automating exactly this is called mutation testing (Stryker is the usual tool in the Node ecosystem); doing it by hand on the ten most dangerous lines in your codebase costs an afternoon and finds more than any coverage threshold ever will.</p>
</div>

<h3>Flaky tests: the four causes, all measured in this chapter</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Shared state</span><span class="v">4 files TRUNCATE the same table: <strong>red 10 times out of 10</strong>, "expected 76 to be 20" (lesson 14.4)</span></div>
  <div class="kv"><span class="k">Leftover garbage</span><span class="v">a single row left behind by another script: "expected 2 to be 1", while neither the test nor the code changed a character (lesson 14.4)</span></div>
  <div class="kv"><span class="k">Real time</span><span class="v">asserting on a boundary using the system clock — right today, wrong on the day the clocks change (lesson 14.2)</span></div>
  <div class="kv"><span class="k">Non-deterministic concurrency</span><span class="v">the same 23505 race: it appears 0 times in 5 with a cold pool, 4 times in 5 once the connections are warm (lesson 14.4)</span></div>
</div>
<p>A flaky test is worse than no test. It trains the team to re-run CI instead of reading it, and once that habit exists a <em>real</em> failure gets re-run too. Two tools for hunting one down:</p>
<pre><code class="language-bash"># 1. Chạy lặp — chập chờn theo xác suất thì lộ ra ở tần suất
for i in $(seq 1 10); do npx vitest run --config vitest.flaky.mjs; done
# → PASS=0 FAIL=10 : not flaky, reliably broken
# → PASS=7 FAIL=3  : that is genuinely flaky — go looking for shared state

# 2. Shuffle the order — exposes order dependence
npx vitest run --sequence.shuffle</code></pre>
<div class="out">$ npx vitest run tests/slug.test.mjs --sequence.shuffle --reporter=verbose
 ✓ canEdit &gt; allows the author
 ✓ canEdit &gt; allows admin          ← lần 1
 ✓ slugify &gt; drops separators
$ (lần 2)
 ✓ canEdit &gt; allows admin
 ✓ canEdit &gt; rejects anonymous     ← thứ tự đã khác
 ✓ slugify &gt; caps the length at 60</div>
<p>A test that only passes in one order is a test that depends on another test's leftovers. Shuffle makes that visible in one run instead of on a random Tuesday.</p>
<div class="pitfall">
<p><strong>Pitfall — <code>retry: 3</code> in the config is not a fix.</strong> It converts a test that fails 30% of the time into one that fails 2,7% of the time, and it hides the underlying shared state until that state causes a production incident instead. Retries have exactly one legitimate use: a test that genuinely depends on an external system you do not control. Everything else gets isolated, not retried.</p>
</div>

<h3>Running it somewhere that is not your laptop</h3>
<p>The value of CI is not that it runs the tests — it is that it runs them on a machine with none of your local state: no leftover rows, no <code>node_modules</code> from three branches ago, no environment variable you exported in October and forgot.</p>
<p>Here is the workflow this site actually uses, step by step, from <code>.github/workflows/ci-lint.yml</code>:</p>
<pre><code class="language-typescript">on:
  pull_request: { branches: [main] }
  push:
    branches: [main]
    paths: ['src/**', 'frontend/src/**', 'prisma/**', 'package.json', …]   # chỉ chạy khi ĐÁNG chạy
  workflow_dispatch: {}                                                    # bấm chạy tay được

jobs:
  backend-lint:
    runs-on: ubuntu-24.04
    timeout-minutes: 10                       # ← chốt chặn: job treo phải chết, không được treo mãi
    steps:
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'npm' }   # 22 khớp runtime production (node:22-alpine)
      - run: npm ci --no-audit --no-fund       # ci, KHÔNG install: dựng lại đúng lockfile
      - run: npx tsc --noEmit                  # bắt buộc
      - run: npm run eval:grader               # bắt buộc — bộ vàng, không DB, không khoá LLM
      - run: npm run eval:cv-linter            # bắt buộc
      - run: npm run eval:cv-fabrication       # tự BỎ QUA nếu thiếu khoá AI
      - run: npm test                          # bắt buộc — 190 file test (DB test tự bỏ qua ở job này)
      - run: npm run lint
        continue-on-error: true                # ← chỉ để tham khảo, không chặn merge</code></pre>
<div class="out">gh run list --workflow=ci-lint.yml --limit 8      (08/11/2026)
failure  push  2026-11-03 17:52  10m20s
failure  push  2026-11-03 15:58  11m51s
failure  push  2026-11-03 13:48  11m28s
failure  push  2026-11-03 04:25  8m44s
failure  push  2026-11-02 09:43  8m53s
failure  push  2026-11-02 04:51  8m24s
failure  push  2026-11-01 14:26  11m16s
failure  push  2026-11-01 14:24  11m29s
gh run view 41688419844 --json jobs   (the newest run)
CT Work DB tests (Postgres): success · 615 s   (test step 451 s)
Frontend Type Check: failure · 340 s   (TypeScript type-check 208 s)
Backend Type Check: failure · 169 s    (TypeScript type-check 109 s · unit tests skipped)</div>
<p>When this lesson was first written the whole run took 1m30s–2m08s with a 1,3-second test step. Today the workflow has three jobs and every one of the last eight runs took 8m24s–11m51s — and failed, at the TypeScript type-check of the frontend and backend, not at a test. The longest pole is the database job (451 s). A clean <code>node:22-alpine</code> container shows the same shape at small scale: <code>npm ci</code> 21.142 ms, the 20 tests of this chapter 842 ms. Nearly all of it is <code>npm ci</code> and TypeScript. That ratio is normal, and it is the reason "our tests are too slow for CI" is almost never true at this size — install and type-check dominate long before the tests do.</p>

<h3>Four design decisions visible in that file</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>paths:</code> filter</span><span class="v">editing the README does not run CI. It keeps the CI signal meaningful and the queue short</span></div>
  <div class="kv"><span class="k"><code>npm ci</code> rather than <code>npm install</code></span><span class="v">chapter 4 measured this: <code>install</code> jumped to 4.22.2, while <code>ci</code> stayed at 4.18.0 per the lockfile</span></div>
  <div class="kv"><span class="k">Blocking versus advisory</span><span class="v">tsc, eval and the tests block the merge; eslint <code>continue-on-error</code>. A lint warning blocking a hotfix is the fastest way to teach a whole team to ignore CI</span></div>
  <div class="kv"><span class="k">Tests that skip themselves when a secret is missing</span><span class="v">the anti-fabrication test exits 0 when there is no AI key, so the suite still runs on forks and on personal machines</span></div>
</div>

<h3>What should block a merge</h3>
<p>The list is shorter than it looks, and it follows from the whole chapter: type check, the tests whose failure means something is <em>wrong</em> rather than <em>untidy</em>, and — once a suite touches the database — a migration that applies cleanly on an empty schema. Style opinions, coverage thresholds and lint warnings belong in the informational column. Every gate you add that a developer cannot fix in under a minute is a gate they will eventually learn to bypass.</p>

<div class="note-ct">
<p><strong>How cuongthai.com does it — including what is still missing.</strong> The deploy path here is deliberately not push-to-deploy: the local checklist first, a commit to local <code>main</code>, then <code>bash deploy-nha.sh</code> — the home machine builds both images, pushes them to GHCR, the VPS only swaps them and smoke-tests; finally the script runs the required CI checks on a <em>clean git worktree of exactly the deployed commit</em> and pushes that commit to GitHub only if they pass. The reason is written in the file — two workflows racing each other caused real outages on 2026-07-03 and 2026-07-06. On top of that, the deploy ends with a <strong>post-deploy smoke test</strong> that curls core GET routes on the internal backend and fails the deploy if any returns 404, because a 404 means the route was never mounted, which means the container is running a stale image — the exact failure that took the GIF picker down on 2026-07-02. That smoke test is an end-to-end test wearing a shell script's clothes, and it earns its place: it catches the one class of bug no unit test can, namely "the thing that got deployed is not the thing you built".</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/github-actions${REF}#module-924"><span class="lc-t">Code Lab · Building &amp; Testing Projects</span><span class="lc-d">Building a CI pipeline that runs Node tests</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/observability-monitoring${REF}#module-993"><span class="lc-t">Code Lab · Observability in CI/CD</span><span class="lc-d">Observing the pipeline itself — continuing into chapter 15</span></a>
</div>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in the Testing course — Chapter 9: tests in CI, step by step</span><span class="lc-sub">Same: CI runs the suite on every push. Deeper there: the course project’s workflow rehearsed with act — a PostgreSQL service, Playwright, reports and artifacts, one required check, a Node matrix and shards.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-1-do-phu" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Testing — lesson 8.1: coverage</span><span class="lc-sub">What the four columns of a coverage report count, and how to read the uncovered column. This lesson measured the trap: canEdit at 100 % in all four columns while any EDITOR can edit every note.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-3-flaky" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Testing — lesson 8.3: flaky tests</span><span class="lc-sub">Hunting order dependence, shared state and real clocks. Every one of the four causes listed in this lesson was measured somewhere in chapter 14 — 0/10 on a shared table, "expected 2 to be 1" from one leftover row.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write a feature with a privilege-escalation hole, then confirm a test suite at 100% coverage still passes — coverage is not correctness.</li>
<li>Reproduce a flaky test (timing or shared state), then make it deterministic.</li>
<li>Add a CI workflow that runs the suite on push and decide what should block a merge.</li>
</ol>
<p><strong>Done when:</strong> you saw 100% coverage miss a bug, fixed a flaky test, and set up CI with a merge gate.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coverage</span><span class="v">Which lines/branches tests execute — not whether they assert correctly.</span></div>
  <div class="kv"><span class="k">100% coverage trap</span><span class="v">Full coverage can still miss a real bug.</span></div>
  <div class="kv"><span class="k">Flaky test</span><span class="v">A test that passes or fails nondeterministically.</span></div>
  <div class="kv"><span class="k">Determinism</span><span class="v">Removing timing/order/shared-state causes of flakiness.</span></div>
  <div class="kv"><span class="k">CI</span><span class="v">Running tests automatically on each push.</span></div>
  <div class="kv"><span class="k">Merge gate</span><span class="v">The checks that must pass before merging.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Coverage measures executed lines, not correctness — 100% can still hide a bug.</li><li>Flaky tests come from timing, order or shared state; make them deterministic.</li><li>Run the suite in CI, not just on your laptop.</li><li>Decide deliberately what must block a merge.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.5</span>
<h2>Độ phủ, test chập chờn và CI</h2>
<p class="lead">Có ba thứ ngăn cách giữa một bộ test tồn tại và một bộ test thật sự bảo vệ bạn: biết nó KHÔNG kiểm cái gì, biết trong những lần nó báo hỏng thì lần nào là nói dối, và chạy nó ở một nơi không phải máy của bạn. Bài này đi theo đúng thứ tự đó, và mở đầu bằng phép đo khó chịu nhất cả chương.</p>

<h3>Một lỗ leo thang quyền sống sót qua độ phủ 100%</h3>
<p>Đây là toàn bộ luật phân quyền cho việc sửa một ghi chú:</p>
<pre><code class="language-javascript">export function canEdit(user, note) {
  if (!user) return false;
  if (user.role === 'ADMIN') return true;
  return note.authorId === user.id || user.role === 'EDITOR';   // ← dòng 15
}</code></pre>
<p>Chạy các bài test đơn vị của bài 14.2 kèm đo độ phủ:</p>
<div class="out">-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
 slug.mjs          |     100 |    83.33 |     100 |     100 | 15</div>
<p>Một trăm phần trăm câu lệnh, hàm và dòng. Con số duy nhất chưa tròn là nhánh, và nó chỉ đúng vào dòng 15. Giờ thêm các bài test service — những bài kiểm quyền sở hữu thông qua <code>svc.update()</code> — rồi đo lại chính file đó:</p>
<div class="out">slug.mjs {"lines":{"pct":100},"functions":{"pct":100},"statements":{"pct":100},"branches":{"total":6,"covered":6,"pct":100}}</div>
<p><strong>Một trăm phần trăm ở cả bốn cột.</strong> Vậy mà điều này vẫn đúng:</p>
<div class="out">$ node -e "…canEdit({id:2, role:'EDITOR'}, {authorId:1})"
canEdit({id:2,role:EDITOR},{authorId:1}) = true</div>
<p>Bất kỳ người dùng nào mang vai <code>EDITOR</code> đều sửa được <em>mọi ghi chú trên toàn site</em>. Không một bài test nào ở đâu khẳng định rằng đó là điều cố ý. Bản báo cáo nói dòng đó đã được phủ kín — và nó đang nói thật về đúng cái mà nó đo.</p>

<h3>Độ phủ thật ra đếm cái gì</h3>
<p>Độ phủ nhánh của V8 ghi lại việc mỗi vế của một biểu thức có được <strong>đánh giá</strong> hay không, chứ không phải mỗi <strong>kết cục</strong> có xảy ra hay không. Bài test service truyền vào một <code>USER</code> có id không khớp, nên JavaScript đánh giá <code>note.authorId === user.id</code> (sai), rồi đánh giá tiếp <code>user.role === 'EDITOR'</code> (cũng sai). Cả hai toán hạng đều đã chạy. Bộ đếm thoả mãn. Còn trường hợp toán hạng thứ hai là <em>đúng</em> — tức là cú leo thang quyền — thì chưa bài test nào từng tạo ra, và độ phủ không có cách nào biểu diễn được chuyện đó.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-t">Độ phủ CHỈ trả lời</span><span class="lz-d">"dòng/nhánh này có được thực thi trong lúc chạy test không?"</span></div>
  <div class="lz-layer"><span class="lz-t">Nó KHÔNG trả lời</span><span class="lz-d">"có bài test nào sẽ ĐỎ LÊN nếu dòng này sai không?"</span></div>
  <div class="lz-layer"><span class="lz-t">Hệ quả</span><span class="lz-d">một bộ test không chứa một khẳng định nào vẫn đạt 100% cả bốn cột</span></div>
</div>
<p>Hãy dùng độ phủ như dùng một cái đầu báo khói: con số thấp là thông tin thật, con số cao không phải là giấy chứng nhận. Phần đọc được việc là cột <em>chưa phủ</em> — dòng <code>app.mjs | 41,46-49</code> trong lượt chạy đầy đủ dưới đây nói rằng các nhánh lỗi của <code>PATCH /notes/:id</code> chưa từng được chạm tới, và đó là một danh sách việc cần làm có thật:</p>
<div class="out">-------------------|---------|----------|---------|---------|-------------------
All files          |   83.33 |    70.83 |   79.16 |   84.61 |
 app.mjs           |   79.48 |    61.11 |   77.77 |   85.29 | 41,46-49
 notes.repo.mjs    |   63.63 |     37.5 |   66.66 |   63.63 | 21-29
 notes.service.mjs |   93.33 |    83.33 |      75 |    90.9 | 21
-------------------|---------|----------|---------|---------|-------------------
21 test · Duration 1.84s</div>
<div class="callout"><p><strong>Đo lại cho video (08/11/2026, vitest 5.1.0 + @vitest/coverage-v8 5.1.0).</strong> Bốn file test của chương, 20 test: All files 90,62 / 90,32 / 88,46 / 89,36 — <code>slug.mjs</code> và <code>notes.service.mjs</code> 100 % mọi cột (và vẫn giữ lỗ leo thang EDITOR), <code>app.mjs</code> dòng 28, <code>notes.repo.mjs</code> dòng 17–25: nhánh 23505 → 409 của bài 14.4 chưa test nào chạy tới.</p></div>
<div class="callout ok">
<p><strong>Kỹ thuật thật sự trả lời được câu hỏi thật.</strong> Cố ý sửa code production rồi kiểm xem có bài test nào đỏ lên không — đổi <code>||</code> trong <code>canEdit</code> thành <code>&amp;&amp;</code>, đổi một mã <code>404</code> thành <code>403</code>, đổi một dấu <code>&gt;=</code> thành <code>&gt;</code>. Tự động hoá đúng việc này gọi là mutation testing (trong hệ sinh thái Node thì công cụ thông dụng là Stryker); còn làm bằng tay trên mười dòng nguy hiểm nhất của dự án thì tốn một buổi chiều và tìm ra nhiều hơn bất kỳ ngưỡng độ phủ nào.</p>
</div>

<h3>Test chập chờn: bốn nguyên nhân, cả bốn đều đã đo trong chương này</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Trạng thái dùng chung</span><span class="v">4 file cùng TRUNCATE một bảng: <strong>đỏ 10/10</strong>, "expected 76 to be 20" (bài 14.4)</span></div>
  <div class="kv"><span class="k">Rác còn sót lại từ trước</span><span class="v">một dòng do script khác để lại: "expected 2 to be 1", trong khi test và code không đổi một chữ (bài 14.4)</span></div>
  <div class="kv"><span class="k">Thời gian thật</span><span class="v">khẳng định ở mốc biên bằng đồng hồ hệ thống — hôm nay đúng, tới ngày đổi giờ thì sai (bài 14.2)</span></div>
  <div class="kv"><span class="k">Tương tranh không tất định</span><span class="v">cùng cuộc đua 23505: hiện ra 0/5 lần khi pool còn lạnh, 4/5 khi kết nối đã ấm (bài 14.4)</span></div>
</div>
<p>Một bài test chập chờn còn tệ hơn không có test. Nó huấn luyện cả nhóm phản xạ bấm chạy lại CI thay vì đọc CI, và một khi thói quen đó hình thành thì một lần hỏng <em>thật</em> cũng bị bấm chạy lại. Hai công cụ để đi săn:</p>
<pre><code class="language-bash"># 1. Chạy lặp — chập chờn theo xác suất thì lộ ra ở tần suất
for i in $(seq 1 10); do npx vitest run --config vitest.flaky.mjs; done
# → PASS=0 FAIL=10 : không phải chập chờn, mà là hỏng chắc chắn
# → PASS=7 FAIL=3  : cái này mới đúng là chập chờn, hãy đi tìm trạng thái dùng chung

# 2. Xáo thứ tự — làm lộ ra sự phụ thuộc vào trình tự
npx vitest run --sequence.shuffle</code></pre>
<div class="out">$ npx vitest run tests/slug.test.mjs --sequence.shuffle --reporter=verbose
 ✓ canEdit &gt; allows the author
 ✓ canEdit &gt; allows admin          ← lần 1
 ✓ slugify &gt; drops separators
$ (lần 2)
 ✓ canEdit &gt; allows admin
 ✓ canEdit &gt; rejects anonymous     ← thứ tự đã khác
 ✓ slugify &gt; caps the length at 60</div>
<p>Một bài test chỉ đậu ở đúng một thứ tự là một bài test phụ thuộc vào rác của bài test khác. Xáo thứ tự làm chuyện đó lộ ra ngay trong một lượt chạy, thay vì lộ ra vào một ngày thứ Ba ngẫu nhiên nào đó.</p>
<div class="pitfall">
<p><strong>Bẫy — <code>retry: 3</code> trong cấu hình KHÔNG phải là cách sửa.</strong> Nó biến một bài test hỏng 30% số lần thành một bài hỏng 2,7% số lần, và nó che luôn cái trạng thái dùng chung nằm dưới cho tới khi chính trạng thái đó gây ra sự cố trên production. Việc thử lại có đúng một công dụng chính đáng: một bài test thật sự phụ thuộc vào hệ thống bên ngoài mà bạn không điều khiển được. Mọi trường hợp còn lại thì phải cô lập, không phải thử lại.</p>
</div>

<h3>Chạy nó ở một nơi không phải máy của bạn</h3>
<p>Giá trị của CI không nằm ở chỗ nó chạy test — mà ở chỗ nó chạy test trên một cái máy không mang theo chút trạng thái cục bộ nào của bạn: không có dòng dữ liệu sót lại, không có <code>node_modules</code> từ ba nhánh trước, không có biến môi trường bạn export từ tháng Mười rồi quên mất.</p>
<p>Đây là workflow mà site này thật sự đang dùng, từng bước một, trích từ <code>.github/workflows/ci-lint.yml</code>:</p>
<pre><code class="language-typescript">on:
  pull_request: { branches: [main] }
  push:
    branches: [main]
    paths: ['src/**', 'frontend/src/**', 'prisma/**', 'package.json', …]   # chỉ chạy khi ĐÁNG chạy
  workflow_dispatch: {}                                                    # bấm chạy tay được

jobs:
  backend-lint:
    runs-on: ubuntu-24.04
    timeout-minutes: 10                       # ← chốt chặn: job treo phải chết, không được treo mãi
    steps:
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'npm' }   # 22 khớp runtime production (node:22-alpine)
      - run: npm ci --no-audit --no-fund       # ci, KHÔNG phải install: dựng lại đúng theo lockfile
      - run: npx tsc --noEmit                  # bắt buộc
      - run: npm run eval:grader               # bắt buộc — bộ vàng, không DB, không khoá LLM
      - run: npm run eval:cv-linter            # bắt buộc
      - run: npm run eval:cv-fabrication       # tự BỎ QUA nếu thiếu khoá AI
      - run: npm test                          # bắt buộc — 190 file test (DB test tự bỏ qua ở job này)
      - run: npm run lint
        continue-on-error: true                # ← chỉ để tham khảo, không chặn merge</code></pre>
<div class="out">gh run list --workflow=ci-lint.yml --limit 8      (08/11/2026)
failure  push  2026-11-03 17:52  10m20s
failure  push  2026-11-03 15:58  11m51s
failure  push  2026-11-03 13:48  11m28s
failure  push  2026-11-03 04:25  8m44s
failure  push  2026-11-02 09:43  8m53s
failure  push  2026-11-02 04:51  8m24s
failure  push  2026-11-01 14:26  11m16s
failure  push  2026-11-01 14:24  11m29s
gh run view 41688419844 --json jobs   (the newest run)
CT Work DB tests (Postgres): success · 615 s   (test step 451 s)
Frontend Type Check: failure · 340 s   (TypeScript type-check 208 s)
Backend Type Check: failure · 169 s    (TypeScript type-check 109 s · unit tests skipped)</div>
<p>Lúc bài này mới viết, cả lượt chạy chỉ 1 phút 30 tới 2 phút 8, bước test 1,3 giây. Hôm nay workflow có ba job, và cả tám lượt gần nhất đều mất 8 phút 24 tới 11 phút 51 — và đều đỏ, ở bước kiểm kiểu TypeScript của frontend và backend, không phải ở test. Cây cột dài nhất là job cơ sở dữ liệu (451 giây). Một container <code>node:22-alpine</code> sạch cho thấy cùng hình dạng ở cỡ nhỏ: <code>npm ci</code> 21.142 ms, 20 test của chương này 842 ms. Gần như toàn bộ thời gian là <code>npm ci</code> và TypeScript. Tỉ lệ này là bình thường, và nó là lý do câu "test của tụi mình chậm quá không đưa lên CI được" gần như không bao giờ đúng ở quy mô này — cài đặt và kiểm kiểu áp đảo phần test từ rất lâu trước đó.</p>

<h3>Bốn quyết định thiết kế nhìn thấy được trong file đó</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bộ lọc <code>paths:</code></span><span class="v">sửa README thì không chạy CI. Giữ cho tín hiệu CI có ý nghĩa và cho hàng đợi ngắn lại</span></div>
  <div class="kv"><span class="k"><code>npm ci</code> chứ không <code>npm install</code></span><span class="v">chương 4 đã đo: <code>install</code> nhảy lên 4.22.2, còn <code>ci</code> giữ nguyên 4.18.0 theo lockfile</span></div>
  <div class="kv"><span class="k">Bắt buộc so với tham khảo</span><span class="v">tsc, eval và test thì chặn merge; eslint để <code>continue-on-error</code>. Một cảnh báo lint chặn được hotfix là cách nhanh nhất dạy cả nhóm phớt lờ CI</span></div>
  <div class="kv"><span class="k">Test tự bỏ qua khi thiếu bí mật</span><span class="v">bài test chống bịa đặt thoát 0 khi không có khoá AI, nên bộ test vẫn chạy được ở fork và trên máy cá nhân</span></div>
</div>

<h3>Cái gì nên chặn merge</h3>
<p>Danh sách ngắn hơn vẻ ngoài của nó, và nó suy ra từ cả chương: kiểm kiểu, những bài test mà hỏng nghĩa là có gì đó <em>sai</em> chứ không phải <em>chưa gọn</em>, và — một khi bộ test đã chạm tới cơ sở dữ liệu — một migration áp được sạch sẽ lên lược đồ trống. Ý kiến về phong cách, ngưỡng độ phủ và cảnh báo lint thì thuộc về cột tham khảo. Mỗi cái chốt chặn bạn thêm vào mà lập trình viên không sửa nổi trong vòng một phút là một cái chốt rồi họ sẽ học được cách đi vòng qua.</p>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào — kể cả phần còn thiếu.</strong> Đường deploy ở đây cố ý không phải là đẩy-lên-là-deploy: chạy checklist ở máy trước, commit vào <code>main</code> ở máy, rồi <code>bash deploy-nha.sh</code> — máy nhà dựng cả hai ảnh, đẩy lên GHCR, VPS chỉ tráo ảnh rồi smoke test; cuối cùng script chạy các phép kiểm CI bắt buộc trên một <em>git worktree sạch đúng commit vừa deploy</em> và chỉ đẩy commit đó lên GitHub nếu xanh. Lý do được ghi thẳng trong file — hai workflow chạy đua nhau đã gây ra sự cố thật vào ngày 03/07/2026 và 06/07/2026. Trên nữa, lượt deploy kết thúc bằng một <strong>bài smoke test sau deploy</strong>: nó curl các route GET lõi trên backend nội bộ và làm hỏng cả lượt deploy nếu có route nào trả 404, bởi 404 nghĩa là route chưa từng được mount, nghĩa là container đang chạy một ảnh cũ — đúng cái lỗi đã hạ gục bộ chọn GIF ngày 02/07/2026. Bài smoke test đó là một bài test đầu-cuối khoác áo shell script, và nó xứng đáng có mặt: nó bắt được đúng lớp lỗi mà không test đơn vị nào bắt nổi, ấy là "thứ vừa được deploy không phải thứ bạn vừa build".</p>
</div>

<div class="link-card codelab">
  <a href="/code-lab/github-actions${REF}#module-924"><span class="lc-t">Code Lab · Building &amp; Testing Projects</span><span class="lc-d">Dựng pipeline CI chạy test cho Node</span></a>
</div>
<div class="link-card codelab">
  <a href="/code-lab/observability-monitoring${REF}#module-993"><span class="lc-t">Code Lab · Observability in CI/CD</span><span class="lc-d">Quan sát chính cái pipeline — nối tiếp chương 15</span></a>
</div>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở khoá Testing — Chương 9: test trong CI, từng bước</span><span class="lc-sub">Giống: CI chạy bộ test ở mỗi lần push. Sâu thêm ở đó: workflow của dự án khoá học tổng duyệt bằng act — service PostgreSQL, Playwright, báo cáo và artifact, một check bắt buộc, matrix Node và shard.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-1-do-phu" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Testing — bài 8.1: độ phủ</span><span class="lc-sub">Bốn cột của báo cáo độ phủ đếm gì, và cách đọc cột chưa phủ. Bài này đo cái bẫy: canEdit đạt 100 % cả bốn cột trong khi mọi EDITOR sửa được mọi ghi chú.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-3-flaky" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Testing — bài 8.3: test chập chờn</span><span class="lc-sub">Săn phụ thuộc thứ tự, trạng thái dùng chung và đồng hồ thật. Cả bốn nguyên nhân trong bài này đều đã đo ở chương 14 — 0/10 trên một bảng chung, "expected 2 to be 1" từ một dòng sót.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một tính năng có lỗ leo thang quyền, rồi xác nhận một bộ test đạt 100% độ phủ vẫn pass — độ phủ không phải tính đúng.</li>
<li>Tái hiện một test chập chờn (thời gian hoặc trạng thái chung), rồi làm nó tất định.</li>
<li>Thêm một workflow CI chạy bộ test khi push và quyết định cái gì nên chặn một merge.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy 100% độ phủ bỏ sót một bug, sửa một test chập chờn, và dựng CI với một cổng merge.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Độ phủ</span><span class="v">Test chạy qua dòng/nhánh nào — không phải chúng kiểm có đúng không.</span></div>
  <div class="kv"><span class="k">Bẫy 100% độ phủ</span><span class="v">Độ phủ đầy vẫn có thể bỏ sót một bug thật.</span></div>
  <div class="kv"><span class="k">Test chập chờn</span><span class="v">Một test pass hoặc fail không tất định.</span></div>
  <div class="kv"><span class="k">Tính tất định</span><span class="v">Loại các nguyên nhân thời gian/thứ tự/trạng thái chung gây chập chờn.</span></div>
  <div class="kv"><span class="k">CI</span><span class="v">Chạy test tự động mỗi lần push.</span></div>
  <div class="kv"><span class="k">Cổng merge</span><span class="v">Các phép kiểm phải pass trước khi merge.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Độ phủ đo dòng được chạy, không phải tính đúng — 100% vẫn giấu được một bug.</li><li>Test chập chờn đến từ thời gian, thứ tự hay trạng thái chung; làm chúng tất định.</li><li>Chạy bộ test trong CI, không chỉ trên máy bạn.</li><li>Quyết định có chủ đích cái gì phải chặn một merge.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 14.6 ─────────────────────────── */
    {
      title: '14.6 — Quiz: testing|||14.6 — Kiểm tra: kiểm thử',
      slug: 'nodejs-14-6-quiz',
      type: 'QUIZ',
      description: 'Mười câu về giá của từng tầng test, hàng giả nói dối, cô lập dữ liệu, độ phủ, test chập chờn và CI — mỗi câu đều được phân định bởi một phép đo trong bài 14.1 tới 14.5.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Every question below is settled by a measurement in lessons 14.1 to 14.5 — the runner that won without being installed, the fake repository that reported five successes where the table accepted one, the four parallel test files that failed ten times out of ten, and the authorization hole that survived a coverage report reading 100% in all four columns. Testing is the one topic where intuition is most often wrong, so prefer the output block.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mọi câu dưới đây đều được phân định bởi một phép đo trong bài 14.1 tới 14.5 — bộ chạy test thắng cuộc mà không cần cài đặt, cái repository giả báo năm lần thành công trong khi bảng thật chỉ nhận một, bốn file test song song hỏng mười lần trên mười, và lỗ phân quyền sống sót qua bản báo cáo độ phủ ghi 100% ở cả bốn cột. Kiểm thử là chủ đề mà trực giác sai nhiều nhất, nên hãy tin khối kết quả đo.</p>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'Running the same 1000 unit tests took 0.71s under node:test (0 extra packages), 2.20s under vitest (75 packages, 34MB) and 2.08s under jest (322 packages, 43MB). What follows from this?|||Chạy cùng một bộ 1000 test đơn vị mất 0,71s với node:test (0 gói cài thêm), 2,20s với vitest (75 gói, 34MB) và 2,08s với jest (322 gói, 43MB). Từ đó rút ra điều gì?',
            options: [
              'Pick `vitest` for plain Node apps because its transform pipeline speeds up standalone suites|||Chọn `vitest` cho backend Node vì đường ống biến đổi giúp tăng tốc bộ test độc lập',
              'Pick a runner by ecosystem and package cost because `vitest` speed needs a Vite pipeline|||Chọn bộ chạy theo hệ sinh thái và chi phí gói vì tốc độ của `vitest` cần có Vite',
              'Pick `jest` as the default for Node projects because it finished ahead of `vitest` in this run|||Chọn `jest` làm mặc định cho dự án Node vì nó chạy nhanh hơn `vitest` ở mốc 1000 test',
              'Trim `node_modules` because package weight directly sets unit test execution speed|||Giảm dung lượng `node_modules` vì kích thước gói quyết định tốc độ chạy test',
            ],
            correctIndex: 1,
            explanation: 'On a plain Node backend, `vitest` has no Vite transform pipeline to reuse, so speed slogans do not hold; choose by ecosystem fit and dependency cost (`node:test` adds 0 packages and runs fastest here, while `vitest` fits repos sharing a Vite frontend). Claiming `vitest` accelerates standalone Node suites contradicts the measurement (2.20s vs 0.71s). Making `jest` the default ignores that `node:test` beat it with 322 fewer packages. Disk size in `node_modules` does not directly dictate runtime, as `jest` was larger than `vitest` yet ran slightly faster.|||Trên backend Node thuần, `vitest` không có đường ống biến đổi Vite nào để dùng lại nên lời đồn tốc độ không đúng; hãy chọn theo hệ sinh thái và chi phí gói (`node:test` không thêm gói và nhanh nhất, còn `vitest` hợp repo dùng chung Vite). Cho rằng `vitest` tăng tốc bộ test độc lập trái với số đo (2,20s so với 0,71s). Đặt `jest` làm mặc định bỏ qua việc `node:test` nhanh hơn hẳn với ít hơn 322 gói. Dung lượng `node_modules` cũng không trực tiếp quyết định tốc độ, vì `jest` nặng hơn `vitest` nhưng lại chạy nhỉnh hơn.',
            points: 1,
          },
          {
            question: 'The same assertion cost 0.0006ms as a unit test with a fake repository and 5.5ms as an integration test through HTTP and a real table — a factor of about 9,000. What is the correct conclusion?|||Cùng một khẳng định tốn 0,0006ms khi là test đơn vị với repository giả và 5,5ms khi là test tích hợp đi qua HTTP và bảng thật — chênh khoảng 9.000 lần. Kết luận đúng là gì?',
            options: [
              'Skip integration tests because fake repositories check the same logic 9,000x faster|||Bỏ test tích hợp vì dùng repository giả vẫn kiểm được cùng logic nhanh hơn 9.000 lần',
              'Use cheap unit tests broadly for logic and spend integration tests on wiring and DB rules|||Dùng test đơn vị rộng cho phần logic và dành test tích hợp cho lắp ráp cùng luật dữ liệu',
              'Delete integration tests once unit tests already execute the same lines and branches of code|||Xoá bớt test tích hợp một khi test đơn vị đã chạy qua cùng các dòng và nhánh trong mã nguồn',
              'Tune the database configuration because a 9,000x gap signals slow queries or indexing|||Tinh chỉnh lại cấu hình cơ sở dữ liệu vì mức chênh 9.000 lần báo hiệu truy vấn bị chậm',
            ],
            correctIndex: 1,
            explanation: 'Read the 9,000x ratio as a time budget rather than a verdict: unit tests and integration tests catch different bug classes, so spend cheap unit tests broadly on pure logic and reserve slower integration tests for HTTP wiring, SQL, and database constraints. Skipping integration tests for fake repositories misses SQL errors, constraints, and middleware bugs. Deleting integration tests after line coverage overlaps ignores that fakes do not exercise real DB rules. A 5.5ms HTTP plus PostgreSQL round-trip compared to an in-memory call is normal I/O overhead, not proof of misconfiguration.|||Hãy xem mức chênh 9.000 lần như một ngân sách thời gian chứ không phải bản án: hai loại test bắt các nhóm lỗi khác nhau, nên dùng test đơn vị rộng cho logic thuần và dành test tích hợp cho lắp ráp HTTP, SQL cùng ràng buộc DB. Bỏ test tích hợp để dùng repository giả sẽ bỏ sót lỗi SQL, ràng buộc và middleware. Xoá test tích hợp khi đã trùng độ phủ dòng bỏ qua việc đồ giả không chạy luật của bảng thật. Mức 5,5ms cho một vòng HTTP cộng PostgreSQL so với lời gọi trong bộ nhớ là chi phí I/O bình thường, không chứng tỏ DB cấu hình sai.',
            points: 1,
          },
          {
            question: 'In the layer measurement, e2e through a real listening server cost 3.3ms per request while the supertest integration test cost 5.5ms — the pyramid upside down. Why?|||Trong phép đo theo tầng, e2e qua một server thật đang nghe cổng tốn 3,3ms mỗi request trong khi test tích hợp bằng supertest tốn 5,5ms — kim tự tháp lộn ngược. Vì sao?',
            options: [
              'Real HTTP traffic over `127.0.0.1` bypasses middleware overhead that `supertest` runs inline|||HTTP thật qua `127.0.0.1` bỏ qua lớp middleware nặng mà `supertest` phải chạy trong cùng tiến trình',
              '`supertest` starts and closes an ephemeral server per request, while e2e reuses one `listen()`|||`supertest` dựng rồi đóng một server tạm cho mỗi request, còn e2e gọi `listen()` một lần rồi dùng lại',
              'The e2e runner caches `POST` database writes in memory, whereas `supertest` hits PostgreSQL|||Vòng lặp e2e lưu đệm các lệnh ghi `POST` trong bộ nhớ, còn `supertest` ghi thẳng xuống PostgreSQL',
              'Express routes execute faster on a fixed `listen()` port than on an ephemeral `supertest` one|||Express định tuyến nhanh hơn khi gắn vào cổng `listen()` cố định so với cổng tạm của `supertest`',
            ],
            correctIndex: 1,
            explanation: 'Each `request(app)` call in `supertest` creates a temporary HTTP server, calls `listen(0)`, sends one real HTTP request over `127.0.0.1`, and tears the server down; the e2e loop called `listen()` once and reused it, saving per-request lifecycle overhead. Both layers actually run the same Express middleware over loopback, so e2e does not bypass middleware. Neither test caches `POST` writes in memory; both hit the real PostgreSQL table. Express routing speed itself does not change based on whether a port is fixed or ephemeral.|||Mỗi lần gọi `request(app)`, `supertest` dựng một server HTTP tạm, gọi `listen(0)`, gửi một request HTTP thật qua `127.0.0.1` rồi đóng server; còn vòng lặp e2e gọi `listen()` một lần và dùng lại nên đỡ chi phí tạo-huỷ theo từng request. Cả hai tầng đều gửi HTTP qua loopback và chạy cùng middleware, không có chuyện e2e bỏ qua middleware. Vòng lặp e2e cũng không lưu đệm `POST` trong bộ nhớ mà vẫn ghi xuống PostgreSQL thật. Tốc độ định tuyến của Express không thay đổi chỉ vì dùng cổng cố định hay cổng tạm.',
            points: 1,
          },
          {
            question: 'Five concurrent creates of the same title returned 201 five times against the fake repository, but against the real table gave one success and four errors with code 23505 and no status field — which the error handler turned into HTTP 500. What is the right fix?|||Năm lượt tạo cùng một tiêu đề chạy song song trả 201 năm lần trên repository giả, nhưng trên bảng thật thì cho một lần thành công và bốn lỗi mang mã 23505 mà không có trường status — thứ bị bộ xử lý lỗi biến thành HTTP 500. Cách sửa đúng là gì?',
            options: [
              'Drop the `UNIQUE` constraint on the table and rely on the service pre-check for slugs|||Gỡ bỏ ràng buộc `UNIQUE` trên bảng thật rồi dựa vào bước kiểm trước ở tầng service',
              'Keep the pre-check, catch code `23505` in the repository, and rethrow it as an HTTP `409`|||Giữ bước kiểm trước, bắt mã `23505` ngay tại tầng repository rồi ném lại thành lỗi `409`',
              'Serialize all `INSERT` writes through a single database connection so the race cannot occur|||Tuần tự hoá các lệnh `INSERT` qua một kết nối cơ sở dữ liệu duy nhất để tránh xung đột ghi',
              'Update the fake repository to throw `23505` too and keep running tests against the fake|||Sửa repository giả để cũng ném mã `23505` rồi tiếp tục chạy bộ test trên repository giả',
            ],
            correctIndex: 1,
            explanation: 'Keep the pre-check for fast, friendly handling in the common case, but catch PostgreSQL error `23505` in the repository and map it to a `409` error because the `UNIQUE` constraint is the real enforcer under concurrency. Dropping `UNIQUE` allows duplicate slugs to be inserted whenever concurrent pre-checks pass at once. Serializing all `INSERT`s through one connection bottlenecks write throughput instead of handling a normal conflict error. Making the fake throw `23505` still leaves the production repository returning `500` unless the real error mapping is implemented.|||Hãy giữ bước kiểm trước cho trường hợp thông thường để phản hồi đẹp, nhưng bắt mã `23505` ở tầng repository rồi đổi thành lỗi `409`, vì ràng buộc `UNIQUE` mới là luật thật khi có đồng thời. Gỡ ràng buộc `UNIQUE` sẽ làm lọt slug trùng mỗi khi nhiều request vượt qua bước kiểm trước cùng lúc. Tuần tự hoá mọi lệnh `INSERT` qua một kết nối gây nghẽn thông lượng ghi thay vì xử lý đúng lỗi xung đột. Chỉ sửa repository giả cho ném `23505` không sửa được lỗi trả `500` ở mã chạy thật trên bảng thật.',
            points: 1,
          },
          {
            question: 'The first two attempts to reproduce that race produced the correct answer (201 409 409 409 409) and the bug looked imaginary; it only appeared once five connections had been opened and warmed first. What is the transferable lesson?|||Hai lần đầu dựng lại cuộc đua đó cho ra đáp án đúng (201 409 409 409 409) và con bug trông như tưởng tượng; nó chỉ hiện ra khi năm kết nối đã được mở sẵn và làm nóng trước. Bài học mang đi được là gì?',
            options: [
              'Warming five connections creates an artificial race that `pg.Pool` avoids under normal traffic|||Làm nóng năm kết nối tạo ra cuộc đua giả tạo mà `pg.Pool` tránh được khi chạy lưu lượng thường',
              'Lazy `pg.Pool` handshakes can serialize requests and hide concurrency bugs until warm-up|||Bắt tay lười của `pg.Pool` có thể vô tình xếp hàng request và che giấu lỗi tương tranh',
              'PostgreSQL delays checking `UNIQUE` constraints until `pg.Pool` reaches a higher load level|||PostgreSQL hoãn kiểm tra ràng buộc `UNIQUE` cho tới khi `pg.Pool` đạt mức tải kết nối cao',
              'Single-threaded Node prevents request races unless `pg.Pool` runs across worker threads|||Node đơn luồng ngăn chặn cuộc đua request trừ khi `pg.Pool` chạy trên nhiều worker',
            ],
            correctIndex: 1,
            explanation: '`pg.Pool` opens connections lazily, so TCP and auth handshakes for connections 2 through 5 can take longer than the first request\'s check-then-act window, accidentally serializing requests locally while a warm production pool exposes the race. Warm connections reflect normal production pools rather than an artificial artifact. PostgreSQL enforces `UNIQUE` constraints on every insert regardless of pool load. Even with a single-threaded event loop, Node interleaves async I/O between `await` points, so concurrent requests still race against the database.|||`pg.Pool` mở kết nối lười biếng nên cú bắt tay TCP và xác thực của các kết nối sau có thể lâu hơn quãng kiểm-rồi-làm của request đầu, vô tình xếp hàng chúng trên máy cá nhân trong khi pool ấm trên production làm lộ cuộc đua. Kết nối đã làm nóng phản ánh trạng thái thật của production chứ không phải lỗi giả tạo. PostgreSQL kiểm ràng buộc `UNIQUE` ở mọi lệnh chèn bất kể mức tải. Dù vòng lặp sự kiện Node chạy đơn luồng, các tác vụ I/O bất đồng bộ vẫn xen kẽ qua các điểm `await` nên các request vẫn đua với nhau trên DB.',
            points: 1,
          },
          {
            question: 'Four test files sharing one table and each calling TRUNCATE failed 10 runs out of 10 ("expected 76 to be 20"). Turning off parallelism passed 10/10 but raised test time from 260ms to 731ms; giving each file its own schema passed 10/10 at 258ms. Which conclusion is right?|||Bốn file test dùng chung một bảng và mỗi file đều gọi TRUNCATE đã hỏng 10 trên 10 lượt chạy ("expected 76 to be 20"). Tắt chạy song song thì đậu 10/10 nhưng thời gian test tăng từ 260ms lên 731ms; cho mỗi file một schema riêng thì đậu 10/10 ở mức 258ms. Kết luận nào đúng?',
            options: [
              'Disable parallelism with `--no-file-parallelism` as the standard fix for shared tables|||Tắt chạy song song với `--no-file-parallelism` làm cách chuẩn cho test dùng chung bảng',
              'Isolate test data with a `SCHEMA` per worker instead of serializing the test runner|||Cô lập dữ liệu bằng mỗi worker một `SCHEMA` riêng thay vì tuần tự hoá bộ chạy test',
              'Replace `TRUNCATE` with `DELETE` so parallel test files stop wiping each other|||Đổi `TRUNCATE` sang `DELETE` để các file test song song không xoá nhầm dữ liệu',
              'Run tests on four Postgres servers because one DB cannot run a `SCHEMA` per file|||Tách sang bốn bản Postgres vì một DB không chạy nổi mỗi file một `SCHEMA` riêng',
            ],
            correctIndex: 1,
            explanation: 'Isolating data with a dedicated `SCHEMA` per worker or file fixes the 10/10 interference at virtually zero time cost (258ms vs 260ms). Turning off parallelism with `--no-file-parallelism` works at first but turns runtime from O(slowest file) into O(sum of files), slowing CI as the suite grows. Replacing `TRUNCATE` with `DELETE` on the same shared table still lets one file wipe rows another file just inserted. Running four separate Postgres servers is unnecessary because a single database easily handles a `SCHEMA` per file concurrently.|||Cô lập dữ liệu bằng một `SCHEMA` riêng cho mỗi worker hoặc file sửa lỗi đụng độ 10/10 mà gần như không tốn thêm thời gian (258ms so với 260ms). Tắt song song bằng `--no-file-parallelism` biến thời gian chạy từ O(file chậm nhất) thành O(tổng các file), khiến CI ngày càng chậm khi thêm test. Đổi `TRUNCATE` sang `DELETE` trên cùng bảng dùng chung vẫn khiến file này xoá mất dòng file kia vừa chèn. Tách thành bốn bản Postgres là thừa vì một cơ sở dữ liệu hoàn toàn chạy song song được mỗi file một `SCHEMA` riêng.',
            points: 1,
          },
          {
            question: 'A throwaway Postgres container reported ready via pg_isready at 954ms, but a real connection only succeeded at 1149ms; in between, psql failed with "connection to server on socket … failed: No such file or directory". What should a test harness wait for?|||Một container Postgres dùng một lần báo sẵn sàng qua pg_isready ở mốc 954ms, nhưng một kết nối thật chỉ thành công ở mốc 1149ms; ở quãng giữa, psql hỏng với lỗi "connection to server on socket … failed: No such file or directory". Bộ khung test nên chờ cái gì?',
            options: [
              'Wait for `pg_isready` to pass and then add a fixed one-second `sleep` delay margin|||Chờ `pg_isready` báo thành công rồi cộng thêm một khoảng `sleep` cố định một giây',
              'Wait for a `SELECT 1` query to pass in a retry loop before starting the suite|||Chờ truy vấn `SELECT 1` chạy đạt trong vòng lặp thử lại trước khi kiểm thử',
              'Wait for the `docker run` command to exit before sending the test queries|||Chờ lệnh `docker run` trả về rồi bắt đầu gửi ngay các truy vấn kiểm thử',
              'Wait for `docker logs` to print the ready line from the Postgres startup output|||Chờ `docker logs` in ra dòng báo sẵn sàng từ quá trình khởi động của Postgres',
            ],
            correctIndex: 1,
            explanation: 'The Postgres entrypoint starts a temporary server for init scripts, stops it, and then starts the real server; retrying a real query like `SELECT 1` ensures the final server actually accepts client queries. Adding a fixed `sleep` after `pg_isready` wastes time on fast machines and can still fail on slower CI runners. Waiting for `docker run` to exit (at 202ms) only means the container started, long before Postgres is accepting connections. Matching a ready line in `docker logs` has the same trap because the temporary init server also logs readiness.|||Entrypoint của Postgres dựng một server tạm để chạy script khởi tạo, tắt đi rồi mới mở server thật; lặp thử một truy vấn thật như `SELECT 1` bảo đảm server cuối đã nhận kết nối ổn định. Thêm `sleep` cố định sau `pg_isready` vừa lãng phí thời gian trên máy nhanh vừa vẫn có thể hỏng trên máy CI chậm. Lệnh `docker run` trả về ở mốc 202ms mới chỉ báo container đã chạy, rất lâu trước khi Postgres sẵn sàng. Đọc dòng báo sẵn sàng trong `docker logs` cũng mắc bẫy tương tự vì server tạm lúc khởi tạo cũng in thông báo sẵn sàng.',
            points: 1,
          },
          {
            question: 'With the unit tests plus the service tests running, slug.mjs reported 100% statements, 100% functions, 100% lines AND 100% branches — while canEdit({id:2, role:\'EDITOR\'}, {authorId:1}) still returned true, letting any EDITOR edit every note. How is that possible?|||Khi chạy cả test đơn vị lẫn test service, slug.mjs báo 100% câu lệnh, 100% hàm, 100% dòng VÀ 100% nhánh — trong khi canEdit({id:2, role:\'EDITOR\'}, {authorId:1}) vẫn trả về true, cho phép mọi EDITOR sửa mọi ghi chú. Chuyện đó xảy ra được là nhờ đâu?',
            options: [
              'V8 coverage skips short-circuit `||` checks and omits untested paths from the report|||Công cụ đo V8 đếm sót biểu thức `||` đoản mạch nên bỏ qua nhánh chưa chạy trong báo cáo',
              'V8 branch coverage checks if each `||` side ran, not if both outcomes occurred|||Độ phủ nhánh V8 đếm xem từng vế `||` có chạy không, không đếm đủ hai kết quả',
              'Full `100%` branch coverage proves the `||` rule is verified and matches the spec|||Độ phủ nhánh `100%` chứng tỏ luật ở biểu thức `||` đã được kiểm đúng và khớp yêu cầu',
              'V8 coverage tracks internal helpers and excludes exported `canEdit` branch logic|||Độ phủ V8 đo các hàm nội bộ và không thống kê nhánh của hàm `canEdit` được export',
            ],
            correctIndex: 1,
            explanation: 'V8 branch coverage records whether each operand of `||` was evaluated, not whether both `true` and `false` outcomes occurred: a non-author regular user evaluated both sides to `false`, satisfying the counter while the `EDITOR` escalation case returning `true` was never tested. The coverage tool is not bugged or omitting paths; it accurately reports execution rather than assertion quality. `100%` coverage does not prove correctness, because even assertion-free tests can hit `100%`. V8 does measure exported functions, which is why `slug.mjs` showed 6 of 6 branches covered.|||Độ phủ nhánh của V8 ghi nhận việc mỗi toán hạng của `||` có được đánh giá hay không, chứ không kiểm cả hai kết quả `true` và `false`: người dùng thường không phải tác giả khiến cả hai vế đều chạy ra `false`, làm bộ đếm đạt chuẩn trong khi ca `EDITOR` trả `true` chưa từng được test. Công cụ đo không bị lỗi hay bỏ sót nhánh; nó báo đúng thứ nó đo là lượt thực thi. Độ phủ `100%` không chứng minh đúng đặc tả vì test không có khẳng định vẫn đạt `100%`. V8 có đo hàm export, nên `slug.mjs` mới báo phủ đủ 6/6 nhánh.',
            points: 1,
          },
          {
            question: 'Of four tests that passed while checking nothing, vitest flagged the two missing awaits, node:test flagged different ones, and expect.assertions(1) caught the never-run callback but NOT the assertion swallowed by try/catch. What is the only reliable proof that a test tests something?|||Trong bốn bài test đậu mà không kiểm gì, vitest tuýt còi hai chỗ thiếu await, node:test tuýt còi những chỗ khác, còn expect.assertions(1) bắt được ca callback không bao giờ chạy nhưng KHÔNG bắt được ca khẳng định bị try/catch nuốt mất. Bằng chứng đáng tin duy nhất rằng một bài test có kiểm thật là gì?',
            options: [
              'Require a green test suite together with a branch coverage threshold above 90%|||Giữ cho bộ test chạy xanh đồng thời đặt ngưỡng độ phủ nhánh bắt buộc trên mức 90%',
              'Break the production code on purpose and verify that the test actually turns red|||Cố ý làm hỏng đoạn code production rồi xác nhận rằng bài test thật sự chuyển sang đỏ',
              'Count the assertions inside each test file and match them to the test count|||Đếm tổng số câu lệnh khẳng định trong từng file rồi đối chiếu với số bài test',
              'Switch to a runner that statically flags all four silent-pass test cases|||Chuyển sang một bộ chạy test có khả năng cảnh báo đủ cả bốn kiểu đậu âm thầm',
            ],
            correctIndex: 1,
            explanation: 'Intentionally mutating production code (for example flipping `404` to `403` or `||` to `&&`) and watching the test turn red proves the test actually catches regressions; a test that stays green is decoration. High coverage with a green suite can still pass while asserting nothing or missing an outcome. Counting assertions in a file does not detect assertions in never-run callbacks or swallowed by `try/catch`. No runner flag catches an assertion whose failure you swallow inside your own `catch {}` block.|||Cố ý sửa sai code production (ví dụ đổi `404` thành `403` hay `||` thành `&&`) rồi thấy bài test chuyển đỏ mới chứng minh bài test có khả năng bắt lỗi; nếu vẫn xanh thì nó chỉ là đồ trang trí. Bộ test xanh kèm độ phủ trên 90% vẫn có thể đậu mà không kiểm gì hoặc sót kết cục. Đếm số khẳng định trong file không phát hiện được khẳng định nằm trong callback không chạy hay bị `try/catch` nuốt. Không có bộ chạy nào bắt được khẳng định mà chính bạn bọc trong khối `catch {}` rỗng.',
            points: 1,
          },
          {
            question: 'In a clean node:22-alpine container npm ci took 21,142 ms and the 20 tests of this chapter 842 ms, and on the CI of this site the lint step is marked continue-on-error while tsc and npm test are required. Which reading of those two facts is correct?|||Trong một container node:22-alpine sạch, npm ci mất 21.142 ms còn 20 test của chương này 842 ms; còn trên CI của site này, bước lint được đánh dấu continue-on-error trong khi tsc và npm test là bắt buộc. Cách hiểu nào về hai dữ kiện đó là đúng?',
            options: [
              'The test suite is too small, so `npm test` should expand to take longer than `npm ci`|||Bộ test còn quá nhỏ, nên `npm test` cần mở rộng để chạy lâu hơn cả bước `npm ci`',
              '`npm ci` dominates `npm test` at this scale, and CI gates should block on real bugs|||`npm ci` áp đảo `npm test` ở quy mô này, và cổng CI nên chặn các lỗi sai thật',
              'The `lint` step should also block merges like `tsc`, since style is part of correctness|||Bước `lint` nên chặn merge như `tsc`, vì phong cách là một phần của tính đúng đắn',
              'The `npm test` step should use `retry: 3` so intermittent failures stop blocking merges|||Bước `npm test` nên dùng `retry: 3` để các lần hỏng chập chờn ngừng chặn việc merge',
            ],
            correctIndex: 1,
            explanation: 'At 21,142 ms for `npm ci` versus 842 ms for 20 tests (roughly 25x), setup dominates runtime, so claiming tests are too slow for CI is rarely true at this scale; required gates (`tsc`, `npm test`) should block on real bugs rather than lint warnings that stall hotfixes and train teams to bypass CI. Fast tests are a strength, not a reason to pad `npm test` to outrun `npm ci`. While some linter rules catch real issues, style warnings are not correctness bugs and work best as advisory checks. Adding `retry: 3` hides flaky tests instead of isolating and fixing their root cause.|||Với 21.142 ms cho `npm ci` so với 842 ms cho 20 test (gấp khoảng 25 lần), khâu cài đặt áp đảo thời gian chạy nên lý do test quá chậm cho CI hiếm khi đúng ở quy mô này; cổng chặn bắt buộc (`tsc`, `npm test`) nên chặn lỗi sai thật thay vì cảnh báo `lint` dễ làm tắc hotfix và khiến cả nhóm lách CI. Test chạy nhanh là ưu điểm, không phải lý do để phình `npm test` cho lâu hơn `npm ci`. Dù linter có thể có quy tắc bắt lỗi thật, cảnh báo phong cách không phải lỗi tính đúng đắn nên hợp để tham khảo. Thêm `retry: 3` che giấu test chập chờn thay vì cô lập và sửa nguyên nhân gốc.',
            points: 1,
          },
        ],
      },
    },
    /* END-LESSONS */
  ],
};
