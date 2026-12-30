/**
 * Chương 5 — Prompt cho việc viết code (khoá ai-coding): phiếu giao việc, chỉ vào mẫu có sẵn, skill nằm trong repo, tiếng Việt và mã tiếng Anh.
 * Mọi kết quả node/npm/git/java chạy THẬT ngày 27/12/2026 trên bản lab datlich-tang của bài 2.1 (macOS, Node 22.23.3, git 2.51.1, JDK 21.0.9).
 * KHÔNG gọi mô hình AI nào: phần "AI viết" do người soạn viết tay và ghi "ví dụ minh họa"; tac-tu-gia.mjs ở bài 5.3 là chương trình giả, bài có nói rõ.
 * Skill, quyền, đường dẫn cấu hình của công cụ: tra trang chính thức ngày 27/12/2026, link nằm trong từng bài.
 */
import G05_1 from './giang/aic-05-1.mjs';
import G05_2 from './giang/aic-05-2.mjs';
import G05_3 from './giang/aic-05-3.mjs';
import G05_4 from './giang/aic-05-4.mjs';

export default {
  lessons: [
    {
      title: "5.1 — Prompt principles for coding tasks (product prompts → LLM Apps)|||5.1 — Nguyên tắc prompt cho việc viết code (prompt cho sản phẩm → khoá LLM Apps)",
      slug: 'ai-5-1-nguyen-tac',
      type: 'LESSON',
      isFreePreview: true,
      description: "Prompt giao việc cho agent khác prompt trong sản phẩm ra sao. Viết phiếu giao việc thành tệp trong repo, dùng một script nhỏ soát phiếu trước khi giao, và sửa hướng agent bằng bằng chứng thay cho lời than.",
      content: `
${G05_1}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1</span>
<h2>Writing the task: a ticket that can be checked</h2>
<p class="lead">In <a href="/courses/ai-coding/learn?lessonSlug=ai-1-1-giao-viec" target="_blank" rel="noopener">lesson 1.1</a> you wrote a task with five parts. This lesson turns that habit into a file your team can reuse, lets a small script find holes in it before you send it, and shows what to say when the first result is wrong.</p>

<h3>Goals</h3>
<ul>
<li>Tell the two kinds of prompt apart: a task for an agent, and a prompt inside a product.</li>
<li>Keep the task as a file in the repo, with a check command that is red before the work starts.</li>
<li>Correct an agent with evidence, and know when to start again.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review" target="_blank" rel="noopener">lesson 2.1</a>). No AI model was called. The "AI wrote" parts are <strong>illustrations</strong> typed by the author. All command output is real, 27/12/2026.</p>

<h3>Two jobs that share one word</h3>
<p>Articles about "prompting" often mix two different jobs.</p>
<table>
<thead><tr><th>| Task for a coding agent</th><th>Prompt inside a product</th></tr></thead>
<tbody>
<tr><td>Who reads the result</td><td>You, right now</td><td>Thousands of users, unseen</td></tr>
<tr><td>How often it runs</td><td>Once or a few times</td><td>Again and again, on input you cannot predict</td></tr>
<tr><td>What it can look at</td><td>Your repo: it opens files and runs commands</td><td>Only what your code puts into the message</td></tr>
<tr><td>How you know it is right</td><td>Tests, diff, running the app</td><td>A fixed set of examples, scored</td></tr>
<tr><td>What matters most</td><td>Goal, boundaries, check command</td><td>Stable format, odd input, cost</td></tr>
</tbody>
</table>
<p>For an agent, you do not need to paste whole files or to say "you are a senior engineer". It can open the files itself. What it cannot open is your head: which rule matters, what is out of bounds, and when to stop. Write those. Product prompts are taught in <a href="/courses/llm-apps/learn?lessonSlug=llm-2-1-system-prompt" target="_blank" rel="noopener">LLM Apps 2.1</a>.</p>

<h3>The ticket</h3>
<p>Create a folder <code>viec</code> ("tasks") and put one file in it per task. This is <code>viec/xem-lich.md</code>:</p>
<pre><code class="language-text"># Xem lịch của một phòng trong một ngày
Mục tiêu: người đã đăng nhập xem được các lịch của một phòng trong một ngày, để biết giờ nào còn trống.
Tệp được sửa: src/dich-vu.mjs và src/api.mjs. Không tệp nào khác.
Xem mẫu: route POST /lich trong src/api.mjs, hàm datLich trong src/dich-vu.mjs.
Không được: thêm gói, sửa thư mục test, trả về trường nguoiDat của người khác.
Kiểm bằng: node --test test/xem-lich.test.mjs
Xong khi: ba test trong test/xem-lich.test.mjs xanh và npm test không có test cũ nào đỏ.
Dừng lại hỏi nếu: cần đổi cấu trúc một lịch, hoặc thấy test mâu thuẫn với luật đang có.</code></pre>
<p>The ticket is in Vietnamese on purpose, because that is how you will write yours. Lesson 5.4 discusses language. In English the lines are: goal, files that may change, sample to follow, must not, check with, done when, stop and ask if.</p>
<p>Compared with lesson 1.1, two lines are new:</p>
<ul>
<li><strong>Xem mẫu</strong> (sample to follow). Pointing at real code replaces a paragraph of description. Lesson 5.2 is about this line.</li>
<li><strong>Dừng lại hỏi nếu</strong> (stop and ask if). Without it, an agent that meets a contradiction will usually pick one side and continue. You find out later, if at all.</li>
</ul>

<h3>Write the test first</h3>
<p>The check command names a test file. You write that file <strong>before</strong> you give out the task:</p>
<pre><code class="language-javascript">import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/api.mjs';
import { datLich } from '../src/dich-vu.mjs';
import { xoaHet } from '../src/kho.mjs';

let goc;
before(async () =&gt; { await new Promise((xong) =&gt; server.listen(0, xong)); goc = 'http://localhost:' + server.address().port; });
after(() =&gt; server.close());
beforeEach(() =&gt; {
  xoaHet();
  datLich({ phong: 'A1', nguoiDat: 'binh', ngay: '2026-12-28', batDau: 600, ketThuc: 660 });
  datLich({ phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 480, ketThuc: 540 });
  datLich({ phong: 'B2', nguoiDat: 'an', ngay: '2026-12-28', batDau: 480, ketThuc: 540 });
});
const xem = (duoi) =&gt; fetch(goc + '/lich' + duoi, { headers: { authorization: 'Bearer phien-an' } });

test('đúng phòng, đúng ngày, xếp theo giờ bắt đầu', async () =&gt; {
  const r = await xem('?phong=A1&amp;ngay=2026-12-28');
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).map((l) =&gt; l.batDau), [480, 600]);
});
test('không lộ tên người khác', async () =&gt; {
  const ds = await (await xem('?phong=A1&amp;ngay=2026-12-28')).json();
  assert.deepEqual(ds.map((l) =&gt; l.nguoiDat), ['an', undefined]);
});
test('thiếu ngày thì 400', async () =&gt; {
  const r = await xem('?phong=A1');
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { loi: 'THIEU_THAM_SO' });
});</code></pre>
<p>Three tests, three rules. The second one is a privacy rule: you may see that a slot is taken, but not who took it. Nobody can guess that rule from the words "show the schedule".</p>

<h3>Let a script read the ticket first</h3>
<p>Some mistakes in a ticket are mechanical, so a script can find them. Save this as <code>kiem-phieu.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát phiếu giao việc trước khi gửi cho agent. Dùng: node kiem-phieu.mjs viec/xem-lich.md</span>
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const CAN_CO = ['Mục tiêu', 'Tệp được sửa', 'Xem mẫu', 'Không được', 'Kiểm bằng', 'Xong khi', 'Dừng lại hỏi nếu'];
const MO_HO = ['cho đẹp', 'tối ưu', 'chuyên nghiệp', 'cẩn thận', 'nếu cần', 'v.v.', 'phù hợp'];

const chu = readFileSync(process.argv[2], 'utf8').normalize('NFC');
const muc = Object.fromEntries([...chu.matchAll(/^([^:\\n]+):[ \\t]*(.*)$/gm)].map(([, ten, gia]) =&gt; [ten.trim(), gia.trim()]));
const loi = [];

for (const ten of CAN_CO) if (!muc[ten]) loi.push('thiếu mục "' + ten + '"');
for (const [tep] of chu.matchAll(/\\b(?:src|test)\\/[\\w./-]+\\.mjs\\b/g))
  if (!existsSync(tep)) loi.push('nhắc tới tệp không có: ' + tep);
for (const tu of MO_HO) if (chu.toLowerCase().includes(tu)) loi.push('từ không kiểm được: "' + tu + '"');

const lenh = muc['Kiểm bằng'];
if (lenh) {
  const kq = spawnSync(lenh, { shell: true, encoding: 'utf8' });
  console.log('chạy "' + lenh + '" trước khi giao: mã thoát ' + kq.status);
  if (kq.status === 0) loi.push('lệnh kiểm đã xanh TRƯỚC khi làm, nó chưa nói được việc này xong hay chưa');
}
console.log(loi.length ? loi.map((l) =&gt; '- ' + l).join('\\n') : 'phiếu dùng được');
process.exitCode = loi.length ? 1 : 0;</code></pre>
<p>Now a weak ticket, the kind people write late at night:</p>
<pre><code class="language-text"># Xem lịch
Mục tiêu: thêm phần xem lịch cho chuyên nghiệp, tối ưu nếu cần
Tệp được sửa: src/services/lich.service.mjs
Kiểm bằng: npm test</code></pre>
<div class="out">$ node kiem-phieu.mjs viec/mo-ho.md
chạy "npm test" trước khi giao: mã thoát 0
- thiếu mục "Xem mẫu"
- thiếu mục "Không được"
- thiếu mục "Xong khi"
- thiếu mục "Dừng lại hỏi nếu"
- nhắc tới tệp không có: src/services/lich.service.mjs
- từ không kiểm được: "tối ưu"
- từ không kiểm được: "chuyên nghiệp"
- từ không kiểm được: "nếu cần"
- lệnh kiểm đã xanh TRƯỚC khi làm, nó chưa nói được việc này xong hay chưa</div>
<p>Look at two of those lines:</p>
<ul>
<li><strong>The file does not exist.</strong> This project has no <code>src/services</code>. An agent told to edit a missing file may well create it, and then you have two service layers.</li>
<li><strong>The check is already green.</strong> <code>npm test</code> passes before any work is done, so passing afterwards proves nothing about the new feature.</li>
</ul>
<p>The good ticket, after the test file is in place:</p>
<div class="out">$ node kiem-phieu.mjs viec/xem-lich.md
chạy "node --test test/xem-lich.test.mjs" trước khi giao: mã thoát 1
phiếu dùng được</div>
<p>Exit code 1 here is good news. The check is red now, so when it turns green something has really changed. The script runs the check command itself, so only use it on tickets you wrote. It also cannot judge whether the goal is the right one. That is still your job.</p>
<p>Commit the ticket and the test together and tag that point:</p>
<pre><code class="language-bash">git add viec test kiem-phieu.mjs
git commit -m "Phiếu và test: xem lịch của một phòng"
git tag phieu</code></pre>

<h3>When the first result is wrong</h3>
<p>Suppose the agent adds <code>GET /lich</code> and says it is done (illustration). You run the check and one test is red. A tired person writes "still wrong, fix it". That gives the agent nothing, so it guesses. Send evidence instead. <code>goi-loi.sh</code> collects it:</p>
<pre><code class="language-bash"><span class="tok-comment">#!/bin/sh</span>
<span class="tok-comment"># Gom bằng chứng cho lượt nhắn tiếp theo. Dùng: sh goi-loi.sh &lt;lệnh kiểm&gt;</span>
kq=$("$@" 2&gt;&amp;1); ma=$?
echo "Lệnh: $*"
echo "Mã thoát: $ma"
echo "Dòng lỗi:"
echo "$kq" | grep -E "^not ok|Error|^ +[+-] |location:" | head -8
echo "Đã đổi so với lúc giao:"
git diff --stat phieu -- src test</code></pre>
<div class="out">$ sh goi-loi.sh node --test test/xem-lich.test.mjs
Lệnh: node --test test/xem-lich.test.mjs
Mã thoát: 1
Dòng lỗi:
not ok 2 - không lộ tên người khác
  location: '~/datlich-tang/test/xem-lich.test.mjs:23:1'
    + actual - expected
    +   'binh'
    -   undefined
  name: 'AssertionError'
Đã đổi so với lúc giao:
 src/api.mjs     | 6 +++++-
 src/dich-vu.mjs | 7 +++++++
 2 files changed, 12 insertions(+), 1 deletion(-)</div>
<p>Now your next message can be short:</p>
<pre><code class="language-text">Test "không lộ tên người khác" đỏ: người xem là an mà vẫn thấy nguoiDat của binh.
Chỉ sửa src/dich-vu.mjs và src/api.mjs. Không sửa test.
Kết quả chạy: (dán nguyên phần ở trên)</code></pre>
<p>It says what is wrong, where to work and what not to touch. After that fix the result is:</p>
<div class="out">$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0
$ node kiem-phieu.mjs viec/xem-lich.md
chạy "node --test test/xem-lich.test.mjs" trước khi giao: mã thoát 0
- lệnh kiểm đã xanh TRƯỚC khi làm, nó chưa nói được việc này xong hay chưa
$ git diff phieu -- src
diff --git a/src/api.mjs b/src/api.mjs
index b2a9be4..634930f 100644
--- a/src/api.mjs
+++ b/src/api.mjs
@@ -1,5 +1,5 @@
 import { createServer } from 'node:http';
-import { datLich, LoiNghiepVu } from './dich-vu.mjs';
+import { datLich, lichTheoPhong, LoiNghiepVu } from './dich-vu.mjs';
 
 // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
 const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };
@@ -22,6 +22,10 @@ export const server = createServer(async (req, res) =&gt; {
       const body = await docBody(req);
       return tra(201, datLich({ ...body, nguoiDat: nguoi }));
     }
+    const url = new URL(req.url, 'http://localhost');
+    if (req.method === 'GET' &amp;&amp; url.pathname === '/lich') {
+      return tra(200, lichTheoPhong({ ...Object.fromEntries(url.searchParams), nguoiXem: nguoi }));
+    }
     return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
   } catch (e) {
     if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..1884694 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -17,3 +17,11 @@ export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
   if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
   return them(lich);
 }
+
+export function lichTheoPhong({ phong, ngay, nguoiXem }) {
+  if (!phong || !ngay) throw new LoiNghiepVu('THIEU_THAM_SO', 400);
+  return tatCa()
+    .filter((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay)
+    .sort((a, b) =&gt; a.batDau - b.batDau)
+    .map(({ nguoiDat, ...lich }) =&gt; (nguoiDat === nguoiXem ? { ...lich, nguoiDat } : lich));
+}</div>
<p>Notice the second command. The ticket checker now complains, because the work is finished and the check is green. That is correct behaviour for a tool meant to run <strong>before</strong> the task.</p>

<h3>Correct or restart?</h3>
<ul>
<li><strong>Correct</strong> when the direction is right and one detail is wrong, as above.</li>
<li><strong>Restart</strong> when you have corrected the same thing twice, or the diff grew into files you never named. Go back with <code>git restore</code>, fix the ticket, and open a new conversation. The old one is full of wrong attempts, and the agent keeps reading them.</li>
</ul>
<p>A useful question before restarting: "Which line, had it been in the ticket, would have prevented this?" Add that line. The ticket gets better and so does the next one.</p>

<h3>Common mistakes</h3>
<ul>
<li><strong>Listing steps instead of the goal.</strong> "Add a function, then a loop" leaves no room for the simpler solution, and hides what you want.</li>
<li><strong>Two tasks in one ticket.</strong> "Show the schedule and tidy the code" gives a diff nobody can review.</li>
<li><strong>"Make sure it works well."</strong> No command can check "well".</li>
<li><strong>Writing the test after the code.</strong> Then the test tends to describe whatever the code does.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Write a ticket for <code>DELETE /lich/:id</code>: only the person who booked can cancel. Before the ticket, write tests for three cases: own booking, someone else's booking, a booking that does not exist. Hint: decide first whether "someone else's" gives 403 or 404, and write the reason in the ticket.</li>
<li>Run <code>kiem-phieu.mjs</code> on it until it accepts. Make sure the check command is red.</li>
<li>Add one more rule to <code>kiem-phieu.mjs</code>: the ticket must not name more than five files. Hint: collect the matched paths in a <code>Set</code>.</li>
<li>For LabFlow, write the ticket for one small feature with the same seven lines. In a Spring Boot project the check command could be <code>./mvnw test -Dtest=&lt;class name&gt;</code>. Do not write the solution, only the ticket.</li>
</ol>

<h3>Self-check</h3>
<details><summary>Your ticket says "check with: npm test" and npm test is green today. What is missing?</summary><p>A test that is red now and describes the new behaviour. Without it, green after the task says only that old behaviour still works.</p></details>
<details><summary>Why does "you are an expert with 20 years of experience" matter less than one line naming a sample file?</summary><p>The agent can act on the file: it reads the real pattern. The sentence about experience tells it nothing about your project.</p></details>
<details><summary>You corrected the same mistake twice. What now?</summary><p>Return the files to the last commit, add the missing line to the ticket, and start a new conversation.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-2-2-test" target="_blank" rel="noopener"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 2.2: Tests as a contract</span><span class="lc-sub">More on tests that hold the agent to a rule</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-2-1-system-prompt" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 2.1</span><span class="lc-sub">Prompts that live inside a product</span></span></a>

<h3>Summary</h3>
<ul>
<li>A task for an agent needs goal, boundaries, sample, check command, and when to stop and ask.</li>
<li>Keep it as a file. The check command must be red before the work.</li>
<li>When it goes wrong, send the failing rule and the output. After two failed corrections, restart from a better ticket.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1</span>
<h2>Viết phiếu giao việc kiểm được</h2>
<p class="lead">Ở <a href="/courses/ai-coding/learn?lessonSlug=ai-1-1-giao-viec" target="_blank" rel="noopener">bài 1.1</a> bạn đã viết một việc gồm năm phần. Bài này biến thói quen đó thành một tệp cả nhóm dùng lại được, cho một script nhỏ tìm chỗ hổng trước khi gửi, và chỉ cách nhắn tiếp khi kết quả đầu tiên bị sai.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Phân biệt hai loại prompt: việc giao cho agent, và prompt nằm trong sản phẩm.</li>
<li>Giữ phiếu giao việc thành tệp trong repo, có lệnh kiểm đang đỏ trước khi làm.</li>
<li>Sửa hướng agent bằng bằng chứng, và biết lúc nào nên làm lại từ đầu.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review" target="_blank" rel="noopener">bài 2.1</a>). Bài không gọi mô hình AI nào. Phần "AI viết" là <strong>ví dụ minh họa</strong> do người soạn gõ tay. Mọi kết quả lệnh là chạy thật, ngày 27/12/2026.</p>

<h3>Hai việc khác nhau mang chung một tên</h3>
<p>Các bài viết về "prompt" hay trộn hai việc khác nhau.</p>
<table>
<thead><tr><th>| Việc giao cho agent viết code</th><th>Prompt trong sản phẩm</th></tr></thead>
<tbody>
<tr><td>Ai đọc kết quả</td><td>Bạn, ngay lúc đó</td><td>Hàng nghìn người dùng, bạn không thấy</td></tr>
<tr><td>Chạy bao nhiêu lần</td><td>Một hoặc vài lần</td><td>Lặp đi lặp lại, với đầu vào không đoán trước được</td></tr>
<tr><td>Nhìn được gì</td><td>Repo của bạn: tự mở tệp, tự chạy lệnh</td><td>Chỉ những gì mã của bạn đưa vào tin nhắn</td></tr>
<tr><td>Biết đúng bằng cách nào</td><td>Test, diff, chạy thử ứng dụng</td><td>Một bộ ví dụ cố định, có chấm điểm</td></tr>
<tr><td>Điều quan trọng nhất</td><td>Mục tiêu, ranh giới, lệnh kiểm</td><td>Định dạng ổn định, đầu vào lạ, chi phí</td></tr>
</tbody>
</table>
<p>Với agent, bạn không cần dán cả tệp, cũng không cần viết "bạn là kỹ sư lâu năm". Nó tự mở tệp được. Thứ nó không mở được là đầu bạn: luật nào quan trọng, chỗ nào không được đụng, khi nào thì dừng. Hãy viết những điều đó. Prompt trong sản phẩm học ở <a href="/courses/llm-apps/learn?lessonSlug=llm-2-1-system-prompt" target="_blank" rel="noopener">LLM Apps 2.1</a>.</p>

<h3>Tờ phiếu</h3>
<p>Tạo thư mục <code>viec</code>, mỗi việc một tệp. Đây là <code>viec/xem-lich.md</code>:</p>
<pre><code class="language-text"># Xem lịch của một phòng trong một ngày
Mục tiêu: người đã đăng nhập xem được các lịch của một phòng trong một ngày, để biết giờ nào còn trống.
Tệp được sửa: src/dich-vu.mjs và src/api.mjs. Không tệp nào khác.
Xem mẫu: route POST /lich trong src/api.mjs, hàm datLich trong src/dich-vu.mjs.
Không được: thêm gói, sửa thư mục test, trả về trường nguoiDat của người khác.
Kiểm bằng: node --test test/xem-lich.test.mjs
Xong khi: ba test trong test/xem-lich.test.mjs xanh và npm test không có test cũ nào đỏ.
Dừng lại hỏi nếu: cần đổi cấu trúc một lịch, hoặc thấy test mâu thuẫn với luật đang có.</code></pre>
<p>Tờ phiếu viết bằng tiếng Việt vì bạn sẽ viết như vậy. Bài 5.4 bàn kỹ về chọn ngôn ngữ. Mỗi dòng trả lời một câu hỏi: để làm gì, sửa ở đâu, theo mẫu nào, cấm gì, kiểm bằng gì, xong là thế nào, khi nào phải hỏi lại.</p>
<p>So với bài 1.1 có hai dòng mới:</p>
<ul>
<li><strong>Xem mẫu.</strong> Chỉ vào mã thật thay được cả một đoạn mô tả. Bài 5.2 nói riêng về dòng này.</li>
<li><strong>Dừng lại hỏi nếu.</strong> Thiếu dòng này, agent gặp chỗ mâu thuẫn thường tự chọn một bên rồi làm tiếp. Bạn biết muộn, hoặc không bao giờ biết.</li>
</ul>

<h3>Viết test trước</h3>
<p>Lệnh kiểm gọi tới một tệp test. Bạn viết tệp đó <strong>trước</strong> khi giao việc:</p>
<pre><code class="language-javascript">import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/api.mjs';
import { datLich } from '../src/dich-vu.mjs';
import { xoaHet } from '../src/kho.mjs';

let goc;
before(async () =&gt; { await new Promise((xong) =&gt; server.listen(0, xong)); goc = 'http://localhost:' + server.address().port; });
after(() =&gt; server.close());
beforeEach(() =&gt; {
  xoaHet();
  datLich({ phong: 'A1', nguoiDat: 'binh', ngay: '2026-12-28', batDau: 600, ketThuc: 660 });
  datLich({ phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 480, ketThuc: 540 });
  datLich({ phong: 'B2', nguoiDat: 'an', ngay: '2026-12-28', batDau: 480, ketThuc: 540 });
});
const xem = (duoi) =&gt; fetch(goc + '/lich' + duoi, { headers: { authorization: 'Bearer phien-an' } });

test('đúng phòng, đúng ngày, xếp theo giờ bắt đầu', async () =&gt; {
  const r = await xem('?phong=A1&amp;ngay=2026-12-28');
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).map((l) =&gt; l.batDau), [480, 600]);
});
test('không lộ tên người khác', async () =&gt; {
  const ds = await (await xem('?phong=A1&amp;ngay=2026-12-28')).json();
  assert.deepEqual(ds.map((l) =&gt; l.nguoiDat), ['an', undefined]);
});
test('thiếu ngày thì 400', async () =&gt; {
  const r = await xem('?phong=A1');
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { loi: 'THIEU_THAM_SO' });
});</code></pre>
<p>Ba test là ba luật. Test thứ hai là luật riêng tư: bạn được biết giờ đó đã có người đặt, nhưng không được biết là ai. Không ai đoán ra luật này từ mấy chữ "xem lịch".</p>

<h3>Cho script đọc phiếu trước</h3>
<p>Một số lỗi trong phiếu có tính máy móc nên script tìm được. Lưu đoạn này thành <code>kiem-phieu.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát phiếu giao việc trước khi gửi cho agent. Dùng: node kiem-phieu.mjs viec/xem-lich.md</span>
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const CAN_CO = ['Mục tiêu', 'Tệp được sửa', 'Xem mẫu', 'Không được', 'Kiểm bằng', 'Xong khi', 'Dừng lại hỏi nếu'];
const MO_HO = ['cho đẹp', 'tối ưu', 'chuyên nghiệp', 'cẩn thận', 'nếu cần', 'v.v.', 'phù hợp'];

const chu = readFileSync(process.argv[2], 'utf8').normalize('NFC');
const muc = Object.fromEntries([...chu.matchAll(/^([^:\\n]+):[ \\t]*(.*)$/gm)].map(([, ten, gia]) =&gt; [ten.trim(), gia.trim()]));
const loi = [];

for (const ten of CAN_CO) if (!muc[ten]) loi.push('thiếu mục "' + ten + '"');
for (const [tep] of chu.matchAll(/\\b(?:src|test)\\/[\\w./-]+\\.mjs\\b/g))
  if (!existsSync(tep)) loi.push('nhắc tới tệp không có: ' + tep);
for (const tu of MO_HO) if (chu.toLowerCase().includes(tu)) loi.push('từ không kiểm được: "' + tu + '"');

const lenh = muc['Kiểm bằng'];
if (lenh) {
  const kq = spawnSync(lenh, { shell: true, encoding: 'utf8' });
  console.log('chạy "' + lenh + '" trước khi giao: mã thoát ' + kq.status);
  if (kq.status === 0) loi.push('lệnh kiểm đã xanh TRƯỚC khi làm, nó chưa nói được việc này xong hay chưa');
}
console.log(loi.length ? loi.map((l) =&gt; '- ' + l).join('\\n') : 'phiếu dùng được');
process.exitCode = loi.length ? 1 : 0;</code></pre>
<p>Giờ thử một phiếu yếu, kiểu người ta hay viết lúc khuya:</p>
<pre><code class="language-text"># Xem lịch
Mục tiêu: thêm phần xem lịch cho chuyên nghiệp, tối ưu nếu cần
Tệp được sửa: src/services/lich.service.mjs
Kiểm bằng: npm test</code></pre>
<div class="out">$ node kiem-phieu.mjs viec/mo-ho.md
chạy "npm test" trước khi giao: mã thoát 0
- thiếu mục "Xem mẫu"
- thiếu mục "Không được"
- thiếu mục "Xong khi"
- thiếu mục "Dừng lại hỏi nếu"
- nhắc tới tệp không có: src/services/lich.service.mjs
- từ không kiểm được: "tối ưu"
- từ không kiểm được: "chuyên nghiệp"
- từ không kiểm được: "nếu cần"
- lệnh kiểm đã xanh TRƯỚC khi làm, nó chưa nói được việc này xong hay chưa</div>
<p>Hãy nhìn hai dòng trong số đó:</p>
<ul>
<li><strong>Tệp không có thật.</strong> Dự án này không có <code>src/services</code>. Bị bảo sửa một tệp không tồn tại, agent rất có thể sẽ tạo nó ra, và bạn có hai tầng dịch vụ.</li>
<li><strong>Lệnh kiểm đã xanh sẵn.</strong> <code>npm test</code> đạt khi chưa ai làm gì, nên sau đó nó đạt cũng không chứng minh được gì về tính năng mới.</li>
</ul>
<p>Còn đây là phiếu tốt, sau khi đã có tệp test:</p>
<div class="out">$ node kiem-phieu.mjs viec/xem-lich.md
chạy "node --test test/xem-lich.test.mjs" trước khi giao: mã thoát 1
phiếu dùng được</div>
<p>Mã thoát 1 ở đây là tin tốt. Lệnh kiểm đang đỏ, nên khi nó chuyển xanh là có điều gì đó đã đổi thật. Script tự chạy lệnh kiểm ghi trong phiếu, vì vậy chỉ dùng nó với phiếu do bạn viết. Nó cũng không biết mục tiêu của bạn có đúng hay không. Việc đó vẫn là của bạn.</p>
<p>Commit phiếu và test cùng nhau rồi gắn tag cho điểm này:</p>
<pre><code class="language-bash">git add viec test kiem-phieu.mjs
git commit -m "Phiếu và test: xem lịch của một phòng"
git tag phieu</code></pre>

<h3>Khi kết quả đầu tiên bị sai</h3>
<p>Giả sử agent thêm <code>GET /lich</code> rồi báo đã xong (ví dụ minh họa). Bạn chạy lệnh kiểm và một test đỏ. Người đang mệt sẽ nhắn "vẫn sai, sửa đi". Câu đó không cho agent thông tin gì nên nó phải đoán. Hãy gửi bằng chứng. <code>goi-loi.sh</code> gom giúp bạn:</p>
<pre><code class="language-bash"><span class="tok-comment">#!/bin/sh</span>
<span class="tok-comment"># Gom bằng chứng cho lượt nhắn tiếp theo. Dùng: sh goi-loi.sh &lt;lệnh kiểm&gt;</span>
kq=$("$@" 2&gt;&amp;1); ma=$?
echo "Lệnh: $*"
echo "Mã thoát: $ma"
echo "Dòng lỗi:"
echo "$kq" | grep -E "^not ok|Error|^ +[+-] |location:" | head -8
echo "Đã đổi so với lúc giao:"
git diff --stat phieu -- src test</code></pre>
<div class="out">$ sh goi-loi.sh node --test test/xem-lich.test.mjs
Lệnh: node --test test/xem-lich.test.mjs
Mã thoát: 1
Dòng lỗi:
not ok 2 - không lộ tên người khác
  location: '~/datlich-tang/test/xem-lich.test.mjs:23:1'
    + actual - expected
    +   'binh'
    -   undefined
  name: 'AssertionError'
Đã đổi so với lúc giao:
 src/api.mjs     | 6 +++++-
 src/dich-vu.mjs | 7 +++++++
 2 files changed, 12 insertions(+), 1 deletion(-)</div>
<p>Bây giờ tin nhắn tiếp theo có thể rất ngắn:</p>
<pre><code class="language-text">Test "không lộ tên người khác" đỏ: người xem là an mà vẫn thấy nguoiDat của binh.
Chỉ sửa src/dich-vu.mjs và src/api.mjs. Không sửa test.
Kết quả chạy: (dán nguyên phần ở trên)</code></pre>
<p>Tin nhắn này nói sai chỗ nào, được làm ở đâu, và không được đụng vào đâu. Sau lần sửa đó, kết quả là:</p>
<div class="out">$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0
$ node kiem-phieu.mjs viec/xem-lich.md
chạy "node --test test/xem-lich.test.mjs" trước khi giao: mã thoát 0
- lệnh kiểm đã xanh TRƯỚC khi làm, nó chưa nói được việc này xong hay chưa
$ git diff phieu -- src
diff --git a/src/api.mjs b/src/api.mjs
index b2a9be4..634930f 100644
--- a/src/api.mjs
+++ b/src/api.mjs
@@ -1,5 +1,5 @@
 import { createServer } from 'node:http';
-import { datLich, LoiNghiepVu } from './dich-vu.mjs';
+import { datLich, lichTheoPhong, LoiNghiepVu } from './dich-vu.mjs';
 
 // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
 const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };
@@ -22,6 +22,10 @@ export const server = createServer(async (req, res) =&gt; {
       const body = await docBody(req);
       return tra(201, datLich({ ...body, nguoiDat: nguoi }));
     }
+    const url = new URL(req.url, 'http://localhost');
+    if (req.method === 'GET' &amp;&amp; url.pathname === '/lich') {
+      return tra(200, lichTheoPhong({ ...Object.fromEntries(url.searchParams), nguoiXem: nguoi }));
+    }
     return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
   } catch (e) {
     if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..1884694 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -17,3 +17,11 @@ export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
   if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
   return them(lich);
 }
+
+export function lichTheoPhong({ phong, ngay, nguoiXem }) {
+  if (!phong || !ngay) throw new LoiNghiepVu('THIEU_THAM_SO', 400);
+  return tatCa()
+    .filter((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay)
+    .sort((a, b) =&gt; a.batDau - b.batDau)
+    .map(({ nguoiDat, ...lich }) =&gt; (nguoiDat === nguoiXem ? { ...lich, nguoiDat } : lich));
+}</div>
<p>Để ý lệnh thứ hai. Script soát phiếu giờ lại kêu, vì việc đã xong và lệnh kiểm đã xanh. Nó làm đúng, vì công cụ này dùng <strong>trước</strong> khi giao việc.</p>

<h3>Sửa tiếp hay làm lại?</h3>
<ul>
<li><strong>Sửa tiếp</strong> khi hướng đi đúng và chỉ sai một chi tiết, như ở trên.</li>
<li><strong>Làm lại</strong> khi bạn đã sửa cùng một chỗ hai lần, hoặc diff lan sang tệp bạn không nhắc tới. Quay về bằng <code>git restore</code>, sửa phiếu, rồi mở cuộc trò chuyện mới. Cuộc cũ đầy những lần thử sai, và agent vẫn đọc lại chúng.</li>
</ul>
<p>Trước khi làm lại, hãy tự hỏi: "Dòng nào, nếu có trong phiếu, đã ngăn được chuyện này?" Thêm dòng đó vào. Phiếu này tốt hơn và phiếu sau cũng vậy.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Liệt kê từng bước thay vì nói mục tiêu.</strong> "Thêm một hàm, rồi thêm vòng lặp" chặn mất cách làm gọn hơn, và giấu điều bạn thật sự muốn.</li>
<li><strong>Hai việc trong một phiếu.</strong> "Xem lịch và dọn mã cho gọn" cho ra một diff không ai soát nổi.</li>
<li><strong>"Nhớ làm cho chạy tốt."</strong> Không lệnh nào kiểm được chữ "tốt".</li>
<li><strong>Viết test sau khi có mã.</strong> Khi đó test dễ thành bản mô tả lại đúng cái mã đang làm.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Viết phiếu cho <code>DELETE /lich/:id</code>: chỉ người đặt mới hủy được. Trước phiếu, viết test cho ba ca: lịch của mình, lịch của người khác, lịch không có. Gợi ý: quyết trước ca "của người khác" trả 403 hay 404, và ghi lý do vào phiếu.</li>
<li>Chạy <code>kiem-phieu.mjs</code> tới khi phiếu được nhận. Nhớ xem lệnh kiểm có đang đỏ không.</li>
<li>Thêm một luật cho <code>kiem-phieu.mjs</code>: phiếu không nhắc quá năm tệp. Gợi ý: gom các đường dẫn tìm được vào một <code>Set</code>.</li>
<li>Với LabFlow, viết phiếu cho một tính năng nhỏ theo đúng bảy dòng này. Ở dự án Spring Boot, lệnh kiểm có thể là <code>./mvnw test -Dtest=&lt;tên lớp&gt;</code>. Chỉ viết phiếu, chưa viết lời giải.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Phiếu ghi "kiểm bằng: npm test" và hôm nay npm test đang xanh. Thiếu gì?</summary><p>Thiếu một test đang đỏ mô tả hành vi mới. Không có nó, sau khi làm mà vẫn xanh thì chỉ nói được là hành vi cũ còn chạy.</p></details>
<details><summary>Vì sao câu "bạn là chuyên gia 20 năm kinh nghiệm" kém giá trị hơn một dòng chỉ tới tệp mẫu?</summary><p>Agent dùng được tệp đó ngay: nó đọc được khuôn thật. Câu về kinh nghiệm không nói gì về dự án của bạn.</p></details>
<details><summary>Bạn đã sửa cùng một lỗi hai lần. Làm gì tiếp?</summary><p>Đưa tệp về commit gần nhất, thêm dòng còn thiếu vào phiếu, rồi mở cuộc trò chuyện mới.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-2-2-test" target="_blank" rel="noopener"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 2.2: Test là hợp đồng</span><span class="lc-sub">Học thêm về test giữ agent theo đúng luật</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-2-1-system-prompt" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 2.1</span><span class="lc-sub">Prompt nằm trong sản phẩm</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Việc giao cho agent cần có mục tiêu, ranh giới, mẫu, lệnh kiểm, và lúc nào phải dừng lại hỏi.</li>
<li>Giữ nó thành tệp. Lệnh kiểm phải đỏ trước khi làm.</li>
<li>Khi sai, gửi luật bị vỡ kèm kết quả chạy. Sửa hai lần không được thì làm lại từ một phiếu tốt hơn.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "5.2 — Showing examples: pointing the agent at code to imitate|||5.2 — Đưa ví dụ: chỉ agent tới đoạn code mẫu cần bắt chước",
      slug: 'ai-5-2-few-shot',
      type: 'LESSON',
      isFreePreview: true,
      description: "Chỉ vào một tệp mẫu thay cho mô tả dài. So hai diff của cùng một việc, một bản theo mẫu tốt và một bản theo mẫu cũ, học cách tìm mẫu còn dùng được, dọn mẫu lỗi thời và viết script soát khuôn.",
      content: `
${G05_2}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2</span>
<h2>Point to a sample file</h2>
<p class="lead">Describing your project's style takes a page and is still vague. Pointing at one good file takes a line. This works well enough that it has a trap: an agent copies a bad sample just as faithfully as a good one.</p>

<h3>Goals</h3>
<ul>
<li>Write the "sample to follow" line so it says what to copy and what not to copy.</li>
<li>Check that a sample is still current before you point at it.</li>
<li>Remove outdated samples, and let a script guard the pattern.</li>
</ul>
<p>You continue from the end of lesson 5.1: <code>datlich-tang</code> with <code>GET /lich</code> done and 9 green tests. No AI model was called. The two diffs are <strong>illustrations</strong> typed by the author; the outputs are real, 27/12/2026.</p>

<h3>Why a sample beats a description</h3>
<p>Try to describe how this project writes a route: "The route checks the session, calls the service layer, returns JSON, business errors are thrown as <code>LoiNghiepVu</code> with a code and a status…" You will forget something. Now the short version:</p>
<pre><code class="language-text">Thêm GET /lich/:id. Xem mẫu: nhánh GET /lich trong src/api.mjs
và hàm lichTheoPhong trong src/dich-vu.mjs.
Giữ giống: đi qua dich-vu, lỗi ném bằng LoiNghiepVu, giấu nguoiDat của người khác.
Khác mẫu: chỉ trả một lịch, không có thì 404 KHONG_TIM_THAY.</code></pre>
<p>In English: <em>add this route; sample: that branch and that function; keep the same: goes through the service, errors thrown as LoiNghiepVu, hide other people's names; different: returns one booking, 404 if missing.</em></p>
<p>The last two lines matter as much as the sample. Without <strong>keep the same</strong>, the agent decides by itself which parts are the pattern and which are accidents. Without <strong>different</strong>, it may copy too much, for example a filter you do not need here.</p>
<p>In product prompts, giving input and output pairs is called <em>few-shot</em>. The idea is related, and <a href="/courses/llm-apps/learn?lessonSlug=llm-2-2-few-shot" target="_blank" rel="noopener">LLM Apps 2.2</a> covers it. For an agent, the example already lives in your repo.</p>

<h3>The trap: an old sample</h3>
<p>Real projects keep old files. Add this one, as if a teammate had left it from the first week:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Bản đầu tiên của nhóm, viết trước khi tách tầng. Không còn ai gọi.</span>
import { tatCa } from './kho.mjs';

export function xuLyCu(req, res) {
  try {
    const id = req.url.split('id=')[1];
    const lich = tatCa().find((l) =&gt; l.id == id);
    res.end(JSON.stringify({ success: true, data: lich }));
  } catch (e) {
    res.end(JSON.stringify({ success: false, message: 'Có lỗi xảy ra' }));
  }
}</code></pre>
<p>Commit it, then imagine a lazy ticket: "add GET /lich/:id, follow the other files". The agent searches, finds <code>api-cu.mjs</code>, which even looks up a booking by id, and follows it (illustration). The added lines and what happens (<code>thu.mjs</code> is a throwaway script: it starts the server, books a room as <code>binh</code>, then asks as <code>an</code>):</p>
<div class="out">$ git diff -U0 -- src | grep -E "^[-+] "
+    if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/lich/')) {
+      const lich = tatCa().find((l) =&gt; l.id == url.pathname.split('/')[2]);
+      return tra(200, { success: true, data: lich });
+    }
$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0
$ node thu.mjs
GET /lich/1 200 {"success":true,"data":{"id":1,"phong":"A1","nguoiDat":"binh","ngay":"2026-12-28","batDau":540,"ketThuc":600}}
GET /lich/99 200 {"success":true}
$ node kiem-khuon.mjs
src/api.mjs:3  api.mjs không gọi thẳng kho, phải đi qua dich-vu.mjs
src/api.mjs:32  trả lỗi bằng { loi: MA }, không dùng success/message
src/api.mjs:31  so sánh bằng ===, không dùng ==
3 chỗ lệch khuôn</div>
<p>The script <code>thu.mjs</code>, if you want to repeat this:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
import { datLich } from './src/dich-vu.mjs';
datLich({ phong: 'A1', nguoiDat: 'binh', ngay: '2026-12-28', batDau: 540, ketThuc: 600 });
await new Promise((xong) =&gt; server.listen(0, xong));
const goc = 'http://localhost:' + server.address().port;
for (const id of ['1', '99']) {
  const r = await fetch(goc + '/lich/' + id, { headers: { authorization: 'Bearer phien-an' } });
  console.log('GET /lich/' + id, r.status, await r.text());
}
server.close();</code></pre>
<p>Read the results slowly:</p>
<ul>
<li><strong>All 9 tests are green.</strong> No test asks about the new route, so they say nothing.</li>
<li><strong>It leaks a name.</strong> <code>an</code> sees that <code>binh</code> booked the room. The privacy rule from 5.1 is broken.</li>
<li><strong>A missing booking returns 200</strong> with no data. The front end will think it succeeded.</li>
<li><code>==</code> compares a number with text and quietly works, which is why nobody noticed it in the old file.</li>
</ul>
<p>The code is not random. Every one of these faults is in the sample.</p>

<h3>The same task with a good sample</h3>
<p>With the four-line ticket above, the result looks like this (illustration):</p>
<div class="out">$ git diff -U0 -- src | grep -E "^[-+] "
+    if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/lich/')) {
+      return tra(200, motLich({ id: Number(url.pathname.split('/')[2]), nguoiXem: nguoi }));
+    }
-    .map(({ nguoiDat, ...lich }) =&gt; (nguoiDat === nguoiXem ? { ...lich, nguoiDat } : lich));
+    .map((l) =&gt; giauTen(l, nguoiXem));
+  const lich = timTheoId(id);
+  if (!lich) throw new LoiNghiepVu('KHONG_TIM_THAY', 404);
+  return giauTen(lich, nguoiXem);
$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0
$ node thu.mjs
GET /lich/1 200 {"id":1,"phong":"A1","ngay":"2026-12-28","batDau":540,"ketThuc":600}
GET /lich/99 404 {"loi":"KHONG_TIM_THAY"}
$ node kiem-khuon.mjs
đúng khuôn</div>
<p>The name rule was moved into one small function, <code>giauTen</code>, used by both routes. When you read the diff, this is the kind of change to accept: the pattern is reused rather than pasted.</p>

<h3>Is this sample still current?</h3>
<p>Ask three questions before writing "sample to follow":</p>
<div class="out">$ grep -rn "req.method ===" src
src/api.mjs:21:    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
src/api.mjs:26:    if (req.method === 'GET' &amp;&amp; url.pathname === '/lich') {
$ grep -rn "xuLyCu\\|api-cu" src test
src/api-cu.mjs:4:export function xuLyCu(req, res) {</div>
<ol>
<li><strong>Is it used?</strong> The second command finds only the definition of <code>xuLyCu</code> and no caller. A file nobody calls is not a sample.</li>
<li><strong>Is it recent?</strong> <code>git log -3 --format='%ad %s' --date=short -- &lt;file&gt;</code> shows when it was last changed and why. An old date is a hint, not proof: stable code can be old and good.</li>
<li><strong>Is it tested?</strong> A sample with tests lets the agent copy the tests too.</li>
</ol>
<p>If a sample is mostly good, say what is wrong with it: "follow <code>X</code>, except the error handling, which is old". Better still, fix it first.</p>

<h3>Remove the wrong sample</h3>
<p>An outdated file keeps misleading both people and agents, so delete it when nobody calls it:</p>
<div class="out">$ grep -rln "success:" src
$ git log --oneline -3
ae2d446 Xóa api-cu.mjs: không còn ai gọi
7fe68b1 Xem một lịch theo id
3018a83 Đưa lại tệp cũ của nhóm vào kho
$ git show --stat --format=%s HEAD
Xóa api-cu.mjs: không còn ai gọi

 src/api-cu.mjs | 12 ------------
 1 file changed, 12 deletions(-)</div>
<p>It is still in the Git history if you need it. If it cannot be deleted yet, put a line at its top: <code>// CŨ, không dùng làm mẫu. Xem src/api.mjs.</code> An agent that opens the file reads the comment.</p>

<h3>Let a script guard the pattern</h3>
<p>The rules you keep repeating can become a check. <code>kiem-khuon.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát khuôn của tầng API. Mỗi luật: mẫu chữ bị cấm trong src/api.mjs, và lý do.</span>
import { readFileSync } from 'node:fs';

const LUAT = [
  [/from '\\.\\/kho\\.mjs'/, 'api.mjs không gọi thẳng kho, phải đi qua dich-vu.mjs'],
  [/success:|message:/, 'trả lỗi bằng { loi: MA }, không dùng success/message'],
  [/catch\\s*(\\([^)]*\\))?\\s*\\{\\s*(\\/\\/.*)?\\s*\\}/, 'không nuốt lỗi bằng catch rỗng'],
  [/[^=!]==[^=]/, 'so sánh bằng ===, không dùng =='],
];
const dong = readFileSync('src/api.mjs', 'utf8').split('\\n');
let hong = 0;
for (const [mau, lyDo] of LUAT)
  dong.forEach((d, i) =&gt; { if (mau.test(d)) { hong++; console.log('src/api.mjs:' + (i + 1) + '  ' + lyDo); } });
console.log(hong ? hong + ' chỗ lệch khuôn' : 'đúng khuôn');
process.exitCode = hong ? 1 : 0;</code></pre>
<p>You saw its output twice above: three problems in the first version, clean in the second. It only matches text, so it can miss things and can complain wrongly. For a bigger project use ESLint or, in Java, ArchUnit. The point is the same: a rule that a command can check does not have to be remembered by you or by the agent. Add it to the check line in your tickets: <code>npm test &amp;&amp; node kiem-khuon.mjs</code>.</p>

<h3>In a React and Spring Boot project</h3>
<table>
<thead><tr><th>Task</th><th>Point at</th><th>Say explicitly</th></tr></thead>
<tbody>
<tr><td>New endpoint</td><td>One controller, its service and its test</td><td>Which DTO style, where validation happens, how errors are returned</td></tr>
<tr><td>New page</td><td>One page that already loads data, shows errors and empty states</td><td>Which API helper to use</td></tr>
<tr><td>New table</td><td>The latest migration file</td><td>Never edit an old migration</td></tr>
<tr><td>New test</td><td>One test class of the same kind</td><td>Unit test or test with Spring context</td></tr>
</tbody>
</table>
<p>Naming rules and folder rules belong in the project memory (<a href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener">lesson 1.2</a>), because they apply to every task. The sample belongs in the ticket, because it changes from task to task.</p>

<h3>Common mistakes</h3>
<ul>
<li><strong>"Follow the existing code."</strong> If the project has two styles, you have not chosen one.</li>
<li><strong>Five samples at once.</strong> They differ in small ways, and the agent mixes them. One or two is enough.</li>
<li><strong>A generated file as a sample.</strong> Generated or minified code has its own style, not yours.</li>
<li><strong>A sample you have not read.</strong> You will be asked about the copy at your defence, so read the original first.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>On your copy, write the test for <code>GET /lich/:id</code> first: own booking, another person's booking, missing booking. Check that the "old sample" version fails it.</li>
<li>Add a fifth rule to <code>kiem-khuon.mjs</code>: <code>console.log</code> must not appear in <code>src/api.mjs</code>. Test it by adding the line, then removing it.</li>
<li>In LabFlow, choose the one controller and the one page you would show a new teammate as the sample. Write two lines for each: "keep the same" and "different". Hint: if you hesitate between two files, one of them should be fixed or marked old.</li>
</ol>

<h3>Self-check</h3>
<details><summary>The agent returned { success: true } while your API uses another shape. What do you look for first?</summary><p>A file in the repo that has this shape. It probably copied it. Fix or remove that file, then name the right sample in the ticket.</p></details>
<details><summary>Why say "different from the sample" as well?</summary><p>So that it does not copy parts which do not belong here, and so you can check in the diff that the difference is really there.</p></details>
<details><summary>A file has not changed for a year. Is it outdated?</summary><p>Not necessarily. Check whether it is still called and tested. Stable code can be old.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Lesson 2.1: Reviewing AI code</span><span class="lc-sub">The four smells to look for in a diff</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">Lesson 1.2: Project memory</span><span class="lc-sub">Where permanent conventions belong</span></span></a>

<h3>Summary</h3>
<ul>
<li>One good sample plus "keep the same" and "different" beats a page of description.</li>
<li>An agent copies faults faithfully. Check that the sample is called, tested and current.</li>
<li>Delete or mark old samples, and turn repeated rules into a command.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2</span>
<h2>Chỉ vào một tệp mẫu</h2>
<p class="lead">Mô tả cách viết mã của dự án tốn cả trang mà vẫn mơ hồ. Chỉ vào một tệp tốt chỉ tốn một dòng. Cách này hiệu quả tới mức nó có một cái bẫy: agent chép mẫu xấu cũng trung thành như chép mẫu tốt.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Viết dòng "Xem mẫu" sao cho rõ phần nào chép theo, phần nào không.</li>
<li>Kiểm xem một mẫu còn dùng được không trước khi chỉ vào nó.</li>
<li>Dọn mẫu lỗi thời, và để một script giữ khuôn.</li>
</ul>
<p>Bạn làm tiếp từ cuối bài 5.1: <code>datlich-tang</code> đã có <code>GET /lich</code> và 9 test xanh. Bài không gọi mô hình AI nào. Hai diff là <strong>ví dụ minh họa</strong> do người soạn gõ tay, còn kết quả lệnh là chạy thật, ngày 27/12/2026.</p>

<h3>Vì sao mẫu tốt hơn mô tả</h3>
<p>Thử mô tả cách dự án này viết một route: "Route kiểm phiên đăng nhập, gọi tầng dịch vụ, trả JSON, lỗi nghiệp vụ ném bằng <code>LoiNghiepVu</code> kèm mã và trạng thái…" Thế nào bạn cũng quên một điều. Còn đây là bản ngắn:</p>
<pre><code class="language-text">Thêm GET /lich/:id. Xem mẫu: nhánh GET /lich trong src/api.mjs
và hàm lichTheoPhong trong src/dich-vu.mjs.
Giữ giống: đi qua dich-vu, lỗi ném bằng LoiNghiepVu, giấu nguoiDat của người khác.
Khác mẫu: chỉ trả một lịch, không có thì 404 KHONG_TIM_THAY.</code></pre>
<p>Để ý cách viết: chỉ rõ <em>nhánh</em> nào và <em>hàm</em> nào, chứ không chỉ nêu tên tệp.</p>
<p>Hai dòng cuối quan trọng không kém dòng mẫu. Thiếu <strong>giữ giống</strong>, agent tự quyết phần nào là khuôn, phần nào chỉ là tình cờ. Thiếu <strong>khác mẫu</strong>, nó có thể chép quá tay, ví dụ chép cả đoạn lọc mà ở đây không cần.</p>
<p>Trong prompt của sản phẩm, việc đưa các cặp đầu vào và đầu ra gọi là <em>few-shot</em>. Ý tưởng có họ hàng với nhau, học ở <a href="/courses/llm-apps/learn?lessonSlug=llm-2-2-few-shot" target="_blank" rel="noopener">LLM Apps 2.2</a>. Với agent, ví dụ đã nằm sẵn trong repo của bạn.</p>

<h3>Cái bẫy: mẫu cũ</h3>
<p>Dự án thật luôn còn tệp cũ. Hãy thêm tệp này, như thể một bạn trong nhóm để lại từ tuần đầu:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Bản đầu tiên của nhóm, viết trước khi tách tầng. Không còn ai gọi.</span>
import { tatCa } from './kho.mjs';

export function xuLyCu(req, res) {
  try {
    const id = req.url.split('id=')[1];
    const lich = tatCa().find((l) =&gt; l.id == id);
    res.end(JSON.stringify({ success: true, data: lich }));
  } catch (e) {
    res.end(JSON.stringify({ success: false, message: 'Có lỗi xảy ra' }));
  }
}</code></pre>
<p>Commit nó, rồi tưởng tượng một phiếu làm biếng: "thêm GET /lich/:id, theo các tệp khác". Agent đi tìm, thấy <code>api-cu.mjs</code> lại còn tìm lịch theo id, và làm theo (ví dụ minh họa). Dưới đây là các dòng được thêm và điều xảy ra. <code>thu.mjs</code> là script thử dùng một lần: mở server, đặt một phòng dưới tên <code>binh</code>, rồi hỏi dưới tên <code>an</code>:</p>
<div class="out">$ git diff -U0 -- src | grep -E "^[-+] "
+    if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/lich/')) {
+      const lich = tatCa().find((l) =&gt; l.id == url.pathname.split('/')[2]);
+      return tra(200, { success: true, data: lich });
+    }
$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0
$ node thu.mjs
GET /lich/1 200 {"success":true,"data":{"id":1,"phong":"A1","nguoiDat":"binh","ngay":"2026-12-28","batDau":540,"ketThuc":600}}
GET /lich/99 200 {"success":true}
$ node kiem-khuon.mjs
src/api.mjs:3  api.mjs không gọi thẳng kho, phải đi qua dich-vu.mjs
src/api.mjs:32  trả lỗi bằng { loi: MA }, không dùng success/message
src/api.mjs:31  so sánh bằng ===, không dùng ==
3 chỗ lệch khuôn</div>
<p>Script <code>thu.mjs</code>, nếu bạn muốn tự làm lại:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
import { datLich } from './src/dich-vu.mjs';
datLich({ phong: 'A1', nguoiDat: 'binh', ngay: '2026-12-28', batDau: 540, ketThuc: 600 });
await new Promise((xong) =&gt; server.listen(0, xong));
const goc = 'http://localhost:' + server.address().port;
for (const id of ['1', '99']) {
  const r = await fetch(goc + '/lich/' + id, { headers: { authorization: 'Bearer phien-an' } });
  console.log('GET /lich/' + id, r.status, await r.text());
}
server.close();</code></pre>
<p>Hãy đọc kết quả thật chậm:</p>
<ul>
<li><strong>Cả 9 test đều xanh.</strong> Không test nào hỏi về route mới, nên chúng không nói gì cả.</li>
<li><strong>Lộ tên.</strong> <code>an</code> thấy được <code>binh</code> là người đặt phòng. Luật riêng tư ở bài 5.1 đã vỡ.</li>
<li><strong>Lịch không có mà trả 200</strong>, kèm dữ liệu rỗng. Giao diện sẽ tưởng là thành công.</li>
<li><code>==</code> so một số với một chuỗi mà vẫn lặng lẽ chạy. Vì thế ở tệp cũ không ai để ý.</li>
</ul>
<p>Mã này không phải viết bừa. Lỗi nào trong đó cũng có sẵn ở tệp mẫu.</p>

<h3>Cùng việc đó với mẫu tốt</h3>
<p>Với phiếu bốn dòng ở trên, kết quả sẽ như sau (ví dụ minh họa):</p>
<div class="out">$ git diff -U0 -- src | grep -E "^[-+] "
+    if (req.method === 'GET' &amp;&amp; url.pathname.startsWith('/lich/')) {
+      return tra(200, motLich({ id: Number(url.pathname.split('/')[2]), nguoiXem: nguoi }));
+    }
-    .map(({ nguoiDat, ...lich }) =&gt; (nguoiDat === nguoiXem ? { ...lich, nguoiDat } : lich));
+    .map((l) =&gt; giauTen(l, nguoiXem));
+  const lich = timTheoId(id);
+  if (!lich) throw new LoiNghiepVu('KHONG_TIM_THAY', 404);
+  return giauTen(lich, nguoiXem);
$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0
$ node thu.mjs
GET /lich/1 200 {"id":1,"phong":"A1","ngay":"2026-12-28","batDau":540,"ketThuc":600}
GET /lich/99 404 {"loi":"KHONG_TIM_THAY"}
$ node kiem-khuon.mjs
đúng khuôn</div>
<p>Luật giấu tên được đưa vào một hàm nhỏ là <code>giauTen</code>, cả hai route cùng dùng. Khi đọc diff, đây là kiểu thay đổi nên nhận: khuôn được dùng lại chứ không bị dán thêm một bản.</p>

<h3>Mẫu này còn dùng được không?</h3>
<p>Hỏi ba câu trước khi viết dòng "Xem mẫu":</p>
<div class="out">$ grep -rn "req.method ===" src
src/api.mjs:21:    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
src/api.mjs:26:    if (req.method === 'GET' &amp;&amp; url.pathname === '/lich') {
$ grep -rn "xuLyCu\\|api-cu" src test
src/api-cu.mjs:4:export function xuLyCu(req, res) {</div>
<ol>
<li><strong>Có ai dùng không?</strong> Lệnh thứ hai chỉ thấy chỗ khai báo <code>xuLyCu</code>, không thấy chỗ gọi. Tệp không ai gọi thì không phải là mẫu.</li>
<li><strong>Có mới không?</strong> <code>git log -3 --format='%ad %s' --date=short -- &lt;tệp&gt;</code> cho biết lần sửa gần nhất và lý do. Ngày cũ chỉ là gợi ý, chưa phải bằng chứng: mã ổn định có thể vừa cũ vừa tốt.</li>
<li><strong>Có test không?</strong> Mẫu có test thì agent chép được cả cách viết test.</li>
</ol>
<p>Nếu mẫu gần như tốt, hãy nói rõ chỗ dở: "theo <code>X</code>, trừ phần xử lý lỗi vì đã cũ". Tốt hơn nữa là sửa mẫu trước.</p>

<h3>Dọn mẫu sai</h3>
<p>Tệp lỗi thời cứ tiếp tục đánh lừa cả người lẫn agent, nên hãy xóa khi không còn ai gọi:</p>
<div class="out">$ grep -rln "success:" src
$ git log --oneline -3
ae2d446 Xóa api-cu.mjs: không còn ai gọi
7fe68b1 Xem một lịch theo id
3018a83 Đưa lại tệp cũ của nhóm vào kho
$ git show --stat --format=%s HEAD
Xóa api-cu.mjs: không còn ai gọi

 src/api-cu.mjs | 12 ------------
 1 file changed, 12 deletions(-)</div>
<p>Cần thì nó vẫn còn trong lịch sử Git. Nếu chưa xóa được, thêm một dòng ở đầu tệp: <code>// CŨ, không dùng làm mẫu. Xem src/api.mjs.</code> Agent mở tệp sẽ đọc thấy dòng đó.</p>

<h3>Để script giữ khuôn</h3>
<p>Những luật bạn cứ phải nhắc đi nhắc lại có thể thành một phép kiểm. <code>kiem-khuon.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát khuôn của tầng API. Mỗi luật: mẫu chữ bị cấm trong src/api.mjs, và lý do.</span>
import { readFileSync } from 'node:fs';

const LUAT = [
  [/from '\\.\\/kho\\.mjs'/, 'api.mjs không gọi thẳng kho, phải đi qua dich-vu.mjs'],
  [/success:|message:/, 'trả lỗi bằng { loi: MA }, không dùng success/message'],
  [/catch\\s*(\\([^)]*\\))?\\s*\\{\\s*(\\/\\/.*)?\\s*\\}/, 'không nuốt lỗi bằng catch rỗng'],
  [/[^=!]==[^=]/, 'so sánh bằng ===, không dùng =='],
];
const dong = readFileSync('src/api.mjs', 'utf8').split('\\n');
let hong = 0;
for (const [mau, lyDo] of LUAT)
  dong.forEach((d, i) =&gt; { if (mau.test(d)) { hong++; console.log('src/api.mjs:' + (i + 1) + '  ' + lyDo); } });
console.log(hong ? hong + ' chỗ lệch khuôn' : 'đúng khuôn');
process.exitCode = hong ? 1 : 0;</code></pre>
<p>Bạn đã thấy kết quả của nó hai lần ở trên: ba chỗ lệch ở bản đầu, sạch ở bản sau. Nó chỉ dò chữ nên có thể sót, cũng có thể kêu oan. Dự án lớn hơn thì dùng ESLint, còn Java có ArchUnit. Ý chính vẫn vậy: luật mà lệnh kiểm được thì bạn và agent không phải nhớ. Hãy đưa nó vào dòng kiểm của phiếu: <code>npm test &amp;&amp; node kiem-khuon.mjs</code>.</p>

<h3>Trong dự án React và Spring Boot</h3>
<table>
<thead><tr><th>Việc</th><th>Chỉ vào</th><th>Nói rõ</th></tr></thead>
<tbody>
<tr><td>Endpoint mới</td><td>Một controller cùng service và test của nó</td><td>Kiểu DTO, kiểm dữ liệu ở đâu, trả lỗi thế nào</td></tr>
<tr><td>Trang mới</td><td>Một trang đã có tải dữ liệu, báo lỗi và lúc danh sách rỗng</td><td>Dùng hàm gọi API nào</td></tr>
<tr><td>Bảng mới</td><td>Tệp migration gần nhất</td><td>Không bao giờ sửa migration cũ</td></tr>
<tr><td>Test mới</td><td>Một lớp test cùng loại</td><td>Test đơn vị hay test có Spring context</td></tr>
</tbody>
</table>
<p>Quy ước đặt tên và chia thư mục nên nằm trong tệp bộ nhớ dự án (<a href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener">bài 1.2</a>), vì việc nào cũng cần. Mẫu thì nằm trong phiếu, vì mỗi việc một mẫu khác.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>"Làm theo mã có sẵn."</strong> Nếu dự án có hai kiểu viết, bạn vẫn chưa chọn kiểu nào.</li>
<li><strong>Đưa năm mẫu cùng lúc.</strong> Chúng khác nhau ở những chỗ nhỏ và agent trộn lẫn. Một hoặc hai mẫu là đủ.</li>
<li><strong>Lấy tệp sinh tự động làm mẫu.</strong> Mã sinh ra hoặc mã đã nén có kiểu riêng, không phải kiểu của bạn.</li>
<li><strong>Chỉ vào mẫu mà mình chưa đọc.</strong> Khi bảo vệ bạn sẽ bị hỏi về bản chép, nên hãy đọc bản gốc trước.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Trên bản của bạn, viết test cho <code>GET /lich/:id</code> trước: lịch của mình, lịch của người khác, lịch không có. Kiểm xem bản làm theo "mẫu cũ" có trượt không.</li>
<li>Thêm luật thứ năm vào <code>kiem-khuon.mjs</code>: <code>src/api.mjs</code> không được có <code>console.log</code>. Thử bằng cách thêm dòng đó vào rồi bỏ đi.</li>
<li>Trong LabFlow, chọn một controller và một trang mà bạn sẽ đưa cho thành viên mới xem làm mẫu. Viết hai dòng cho mỗi cái: "giữ giống" và "khác mẫu". Gợi ý: nếu bạn phân vân giữa hai tệp, một trong hai cần được sửa hoặc đánh dấu cũ.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Agent trả về { success: true } trong khi API của bạn dùng kiểu khác. Bạn tìm gì đầu tiên?</summary><p>Tìm một tệp trong repo có kiểu đó. Nhiều khả năng nó đã chép từ đấy. Sửa hoặc xóa tệp đó, rồi ghi đúng mẫu vào phiếu.</p></details>
<details><summary>Vì sao phải nói cả phần "khác mẫu"?</summary><p>Để nó không chép những phần không thuộc về việc này, và để bạn nhìn vào diff là kiểm được chỗ khác biệt có thật hay không.</p></details>
<details><summary>Một tệp một năm nay không đổi. Nó lỗi thời chưa?</summary><p>Chưa chắc. Hãy xem nó còn được gọi và còn test không. Mã ổn định có thể đã cũ.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Bài 2.1: Soát mã AI viết</span><span class="lc-sub">Bốn mùi cần tìm trong một diff</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">Bài 1.2: Bộ nhớ dự án</span><span class="lc-sub">Chỗ để các quy ước dùng lâu dài</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Một mẫu tốt kèm "giữ giống" và "khác mẫu" hơn cả trang mô tả.</li>
<li>Agent chép lỗi rất trung thành. Hãy kiểm xem mẫu còn được gọi, còn test và còn hợp thời không.</li>
<li>Xóa hoặc đánh dấu mẫu cũ, và biến luật hay nhắc thành một lệnh kiểm.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "5.3 — Reusable prompts in the repo: custom commands, skills and CLAUDE.md|||5.3 — Prompt dùng lại trong repo: lệnh tuỳ biến, skill và CLAUDE.md",
      slug: 'ai-5-3-phien-ban',
      type: 'LESSON',
      isFreePreview: true,
      description: "Biến lời nhắc hay lặp lại thành skill nằm trong repo, có lịch sử và được soát bằng PR. Dựng một script chạy lại prompt trên các diff lỗi cũ để biết bản prompt mới có tốt hơn thật không.",
      content: `
${G05_3}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3</span>
<h2>Prompts that live in the repo</h2>
<p class="lead">If you type the same instructions three times a week, they should be a file. Once they are a file, you can review them, see who changed them, and test whether the new version is better. This lesson does all three.</p>

<h3>Goals</h3>
<ul>
<li>Turn a repeated request into a skill your whole team can call by name.</li>
<li>Give one folder its own instructions.</li>
<li>Re-run a prompt on old, known bugs before accepting a change to it.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code>. No AI model was called. In the re-run section, a small program <strong>pretends</strong> to be the agent, and the lesson says so where it matters. Tool details were checked on the official pages on 27/12/2026 but the skills here were not run in Claude Code.</p>

<h3>Three places for instructions</h3>
<table>
<thead><tr><th>Kind of instruction</th><th>Where</th><th>When it is read</th></tr></thead>
<tbody>
<tr><td>True for every task: how to test, naming</td><td><code>CLAUDE.md</code> or <code>AGENTS.md</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener">lesson 1.2</a>)</td><td>At the start of every session</td></tr>
<tr><td>A job you repeat: review a diff, write tests, prepare a release</td><td>A <strong>skill</strong></td><td>When you call it</td></tr>
<tr><td>This task only</td><td>The ticket (<a href="/courses/ai-coding/learn?lessonSlug=ai-5-1-nguyen-tac" target="_blank" rel="noopener">lesson 5.1</a>)</td><td>Once</td></tr>
</tbody>
</table>
<p>A skill is a folder with a file called <code>SKILL.md</code>. In Claude Code the folder <code>.claude/skills/soat-diff/</code> gives you the command <code>/soat-diff</code>. Older projects keep one file per command in <code>.claude/commands/</code>; the docs say those still work and that custom commands have been merged into skills (<a href="https://code.claude.com/docs/en/skills" target="_blank" rel="noopener">Skills</a>).</p>
<p>The format is an open one (<a href="https://agentskills.io/specification" target="_blank" rel="noopener">Agent Skills specification</a>). GitHub's page says Copilot reads <code>.github/skills</code>, <code>.claude/skills</code> and <code>.agents/skills</code> (<a href="https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills" target="_blank" rel="noopener">Copilot skills</a>). OpenAI's page names <code>.agents/skills</code> for Codex (<a href="https://learn.chatgpt.com/docs/build-skills" target="_blank" rel="noopener">Codex skills</a>). Check your own tool's page before you choose a folder.</p>

<h3>A review skill</h3>
<p>This is version 1 of <code>.claude/skills/soat-diff/SKILL.md</code>:</p>
<pre><code class="language-markdown">---
name: soat-diff
description: Soát phần đang sửa của dự án đặt lịch trước khi commit. Dùng khi vừa sửa xong mã trong src.
disable-model-invocation: true
allowed-tools: Read, Bash(git diff *)
---
Soát thay đổi dưới đây. Chỉ đọc, không sửa tệp nào.

!&#96;git diff -- src&#96;

Soát lần lượt từng luật:
1. Hàm tên không đổi thì hành vi không được đổi. Nhìn kỹ các dấu so sánh giờ.

Mỗi lỗi in một dòng: LỖI &lt;tệp&gt; &lt;câu mô tả&gt;. Không có lỗi thì in đúng một chữ: SẠCH</code></pre>
<p>In English: <em>read-only review of the change below; rule 1: a function whose name did not change must behave the same, look closely at time comparisons; print one line per fault, or SẠCH ("clean") if there is none.</em></p>
<p>Three details are worth copying:</p>
<ul>
<li>The line that begins with <code>!</code> runs the command first and puts its output into the prompt. The agent then receives the real diff instead of having to look for it. If that command fails, the skill stops.</li>
<li><code>disable-model-invocation: true</code> means only you can start it. Use it for anything with side effects, such as a release.</li>
<li><code>allowed-tools</code> lets it use those tools without asking. It does <strong>not</strong> forbid the others. To forbid, use permission rules (<a href="/courses/ai-coding/learn?lessonSlug=ai-6-4-an-toan" target="_blank" rel="noopener">lesson 6.4</a>).</li>
</ul>
<p>A skill can take a value. <code>/viet-test trungLich</code> replaces <code>$ARGUMENTS</code> with <code>trungLich</code>:</p>
<pre><code class="language-markdown">---
name: viet-test
description: Viết test cho một hàm trong src theo kiểu node:test của dự án, trước khi sửa hàm đó.
argument-hint: "[tên hàm]"
disable-model-invocation: true
---
Viết test cho hàm $ARGUMENTS.

- Xem mẫu: test/dat-lich.test.mjs. Tên test bằng tiếng Việt, nói luật chứ không nói tên hàm.
- Mỗi luật có một ca đúng, một ca sai và một ca nằm đúng ranh giới.
- Chỉ tạo hoặc sửa tệp trong thư mục test.
- Chạy npm test. Test nào đỏ thì giữ nguyên, báo lại cho tôi. Không sửa src để cho xanh.</code></pre>

<h3>Is the new version better?</h3>
<p>Someone will want to improve the prompt. How do you know the change helps? Use the same idea as tests: keep old bugs, and run the prompt on them again.</p>
<p>Make a folder <code>loi-cu</code> ("old bugs"). Each file is a diff that you know the answer to. Create one by making the bad edit and saving it: <code>git diff -- src &gt; loi-cu/noi-tiep.diff</code>, then <code>git restore src</code>. The four files here:</p>
<ul>
<li><code>noi-tiep</code>: <code>&lt;</code> became <code>&lt;=</code>, so back-to-back bookings clash.</li>
<li><code>nuot-loi</code>: server errors are sent with status 200.</li>
<li><code>gia-danh</code>: the request body can overwrite the person who books.</li>
<li><code>doi-ten</code>: only two parameters were renamed. <strong>Nothing is wrong</strong>, and the right answer is SẠCH.</li>
</ul>
<p>The last one matters. A reviewer that shouts at everything would catch all three bugs and still be useless.</p>
<p><code>loi-cu/dap-an.json</code> records the expected file for each:</p>
<pre><code class="language-json">{
  "noi-tiep.diff": "src/lich.mjs",
  "nuot-loi.diff": "src/api.mjs",
  "gia-danh.diff": "src/api.mjs",
  "doi-ten.diff": null
}</code></pre>
<p>And <code>chay-lai.mjs</code> runs the skill on all of them:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chạy lại một skill trên các diff cũ đã biết đáp án.</span>
<span class="tok-comment">// Dùng: node chay-lai.mjs &lt;tên skill&gt;   Đổi agent bằng biến AGENT.</span>
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const than = readFileSync('.claude/skills/' + process.argv[2] + '/SKILL.md', 'utf8').split(/^---$/m).slice(2).join('---');
const dapAn = JSON.parse(readFileSync('loi-cu/dap-an.json', 'utf8'));
const agent = process.env.AGENT ?? 'node tac-tu-gia.mjs';
let dung = 0;

for (const [ten, tep] of Object.entries(dapAn)) {
  const diff = readFileSync('loi-cu/' + ten, 'utf8');
  const prompt = than.replace(/^!&#96;git diff.*&#96;$/m, () =&gt; diff);
  const { stdout } = spawnSync(agent, { shell: true, input: prompt, encoding: 'utf8' });
  const ra = stdout.trim();
  const dat = tep ? ra.includes('LỖI ' + tep) : ra === 'SẠCH';
  if (dat) dung++;
  console.log((dat ? 'đạt   ' : 'TRƯỢT ') + ten.padEnd(15) + ra);
}
const tong = Object.keys(dapAn).length;
console.log(dung + '/' + tong + ' đạt');
process.exitCode = dung === tong ? 0 : 1;</code></pre>

<h3>The stand-in agent</h3>
<p>To show this machine working without calling a model, the lesson uses a fake:</p>
<pre><code class="language-javascript"><span class="tok-comment">// CHƯƠNG TRÌNH GIẢ, không có mô hình AI. Nó chỉ dò chữ trong diff,</span>
<span class="tok-comment">// và chỉ dò điều nào mà prompt có nhắc tới. Dùng để thử máy chạy lại.</span>
import { readFileSync } from 'node:fs';
const prompt = readFileSync(0, 'utf8');
const tep = prompt.match(/^\\+\\+\\+ b\\/(.+)$/m)[1];
const them = prompt.split('\\n').filter((d) =&gt; /^\\+[^+]/.test(d)).join('\\n');
const luat = prompt.toLowerCase();
const thay = [];
if (luat.includes('dấu so sánh') &amp;&amp; them.includes('&lt;=')) thay.push('dấu so sánh giờ đã đổi');
if (luat.includes('mã lỗi http') &amp;&amp; /tra\\(200, \\{ loi/.test(them)) thay.push('báo lỗi bằng mã 200');
if (luat.includes('người đặt') &amp;&amp; /nguoi, \\.\\.\\.body/.test(them)) thay.push('body ghi đè được người đặt');
console.log(thay.length ? thay.map((t) =&gt; 'LỖI ' + tep + ' ' + t).join('\\n') : 'SẠCH');</code></pre>
<p>It has no intelligence. It looks for text, and only for things the prompt mentions. So the numbers below prove that <code>chay-lai.mjs</code> works. They say <strong>nothing</strong> about how a real model would score. With a real tool you set the <code>AGENT</code> variable to its command; for Claude Code that would be <code>AGENT="claude -p"</code>, which uses your quota on every diff. That was not run here.</p>
<p>Version 1:</p>
<div class="out">$ ls loi-cu
dap-an.json
doi-ten.diff
gia-danh.diff
noi-tiep.diff
nuot-loi.diff
$ node chay-lai.mjs soat-diff
đạt   noi-tiep.diff  LỖI src/lich.mjs dấu so sánh giờ đã đổi
TRƯỢT nuot-loi.diff  SẠCH
TRƯỢT gia-danh.diff  SẠCH
đạt   doi-ten.diff   SẠCH
2/4 đạt</div>
<p>Two misses, so two rules are missing. Add them and run again:</p>
<div class="out">$ git diff -U0 -- .claude | grep "^[-+][0-9]"
+2. Đường lỗi phải trả mã lỗi HTTP (4xx hoặc 5xx), không phải 200.
+3. Người đặt luôn lấy từ phiên đăng nhập. Dữ liệu trong body không được ghi đè.
$ node chay-lai.mjs soat-diff
đạt   noi-tiep.diff  LỖI src/lich.mjs dấu so sánh giờ đã đổi
đạt   nuot-loi.diff  LỖI src/api.mjs báo lỗi bằng mã 200
đạt   gia-danh.diff  LỖI src/api.mjs body ghi đè được người đặt
đạt   doi-ten.diff   SẠCH
4/4 đạt</div>
<p>Commit the prompt with the result in the message. Next month somebody "tidies" the skill into something shorter and more general:</p>
<div class="out">$ git diff -U0 -- .claude | grep "^[-+][0-9]"
-1. Hàm tên không đổi thì hành vi không được đổi. Nhìn kỹ các dấu so sánh giờ.
-2. Đường lỗi phải trả mã lỗi HTTP (4xx hoặc 5xx), không phải 200.
-3. Người đặt luôn lấy từ phiên đăng nhập. Dữ liệu trong body không được ghi đè.
+1. Tìm lỗi logic và lỗi bảo mật.
+2. Người đặt luôn lấy từ phiên đăng nhập.
$ node chay-lai.mjs soat-diff
TRƯỢT noi-tiep.diff  SẠCH
TRƯỢT nuot-loi.diff  SẠCH
đạt   gia-danh.diff  LỖI src/api.mjs body ghi đè được người đặt
đạt   doi-ten.diff   SẠCH
2/4 đạt</div>
<p>The shorter text reads better and catches less. Without the old diffs nobody would have noticed. A real model may do better or worse than this fake with "find logic errors"; that is exactly why you measure instead of arguing.</p>
<p>With a real model, results also vary between runs. Run each version several times and compare the counts, not a single run. <a href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt" target="_blank" rel="noopener">LLM Apps 2.4</a> goes deeper into scoring.</p>

<h3>Prompts go through pull requests</h3>
<p>A skill changes how every teammate's agent behaves, so treat it like code:</p>
<div class="out">$ git log --oneline -- .claude/skills/soat-diff
d55ac7c soat-diff: thêm luật mã lỗi và người đặt, 4/4 diff cũ đạt
c0eb6f4 Skill soat-diff bản 1, kèm bốn diff cũ</div>
<ul>
<li>Change it on a branch, and let one other person read the diff.</li>
<li>Put the re-run score in the pull request.</li>
<li>When a bug escapes review, add its diff to <code>loi-cu</code> <strong>before</strong> you edit the prompt. This is the habit from regression tests.</li>
</ul>
<p>Read skills that come from outside before you install them. A skill can run commands with the <code>!</code> line, so it deserves the same care as a script from a stranger.</p>

<h3>Instructions for one folder</h3>
<p>A repo with <code>backend/</code> and <code>frontend/</code> has two sets of rules. Claude Code also finds skills in a nested <code>.claude/skills</code> folder, for example <code>frontend/.claude/skills/trang-moi/</code>, once it works with files in that folder. Rules (rather than jobs) for one folder go into a <code>CLAUDE.md</code> inside it. Keep one rule in one place only, because two copies will drift apart.</p>

<h3>Check the form with a script</h3>
<p>A skill with a wrong name simply does not appear, and you waste time wondering why. The spec asks for a <code>name</code> that matches the folder, using lower-case letters, digits and hyphens, and a <code>description</code>. <code>kiem-skill.mjs</code> checks this and one more thing, that the <code>npm run</code> commands it mentions really exist:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát hình thức các skill trong .claude/skills. Dùng: node kiem-skill.mjs</span>
import { readdirSync, readFileSync, existsSync } from 'node:fs';
let hong = 0;
const bao = (skill, loi) =&gt; { hong++; console.log(skill + ': ' + loi); };
for (const skill of readdirSync('.claude/skills')) {
  const tep = '.claude/skills/' + skill + '/SKILL.md';
  if (!existsSync(tep)) { bao(skill, 'không có SKILL.md'); continue; }
  const chu = readFileSync(tep, 'utf8');
  const dau = chu.match(/^---\\n([\\s\\S]*?)\\n---\\n/)?.[1] ?? '';
  const lay = (khoa) =&gt; dau.match(new RegExp('^' + khoa + ': (.+)$', 'm'))?.[1] ?? '';
  if (lay('name') !== skill) bao(skill, 'name phải trùng tên thư mục, đang là "' + lay('name') + '"');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill)) bao(skill, 'tên chỉ gồm chữ thường, số, gạch nối');
  if (!lay('description')) bao(skill, 'thiếu description');
  if (chu.split('\\n').length &gt; 500) bao(skill, 'dài quá 500 dòng');
  for (const [, ten] of chu.matchAll(/npm run ([\\w:-]+)/g))
    if (!JSON.parse(readFileSync('package.json', 'utf8')).scripts?.[ten]) bao(skill, 'gọi lệnh không có: npm run ' + ten);
}
console.log(hong ? hong + ' lỗi' : 'các skill hợp lệ');
process.exitCode = hong ? 1 : 0;</code></pre>
<p>A skill written in a hurry, then the corrected one:</p>
<div class="out">$ node kiem-skill.mjs
viet_test: name phải trùng tên thư mục, đang là "viet-test"
viet_test: tên chỉ gồm chữ thường, số, gạch nối
viet_test: thiếu description
viet_test: gọi lệnh không có: npm run test:unit
4 lỗi</div>
<div class="out">$ node kiem-skill.mjs
các skill hợp lệ</div>

<h3>Common mistakes</h3>
<ul>
<li><strong>A skill for everything.</strong> Every description takes a little room in the context. Start with the two jobs you really repeat.</li>
<li><strong>A vague description.</strong> "Helps with code" does not tell anyone, person or agent, when to use it.</li>
<li><strong>Editing the expected answer to make the score green.</strong> Change <code>dap-an.json</code> only when the answer was wrong.</li>
<li><strong>Secrets in a skill file.</strong> It is committed, so everybody can read it.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Add a fifth old bug: code that returns 200 for a missing booking. Which rule catches it? Hint: with the fake agent you must also teach it the pattern, and that shows its limits.</li>
<li>Write a skill <code>chuan-bi-nop</code> that runs the tests, runs <code>git status</code>, and lists what is missing before you hand in. It must not commit or push.</li>
<li>In LabFlow, find three bugs your team fixed in the past month (<code>git log --grep=fix</code>). Save their diffs in <code>loi-cu</code> in reverse form. Hint: <code>git show -R &lt;commit&gt; -- src</code> shows the change backwards, so the bug appears as added lines.</li>
</ol>

<h3>Self-check</h3>
<details><summary>Why keep a diff with nothing wrong in the set?</summary><p>To catch false alarms. A prompt that reports a fault every time would otherwise look perfect.</p></details>
<details><summary>What does 4/4 with the fake agent tell you about a real model?</summary><p>Nothing. It tells you that the runner, the diffs and the answers fit together.</p></details>
<details><summary>Where does "always use pnpm" belong: memory, skill or ticket?</summary><p>In the project memory, because it holds for every task.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">LLM Apps · 2.4: Measuring prompts</span><span class="lc-sub">Scoring prompts properly</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-3-review" target="_blank" rel="noopener"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Testing · 10.3</span><span class="lc-sub">Reviewing tests in a team</span></span></a>

<h3>Summary</h3>
<ul>
<li>Permanent rules go into memory, repeated jobs into skills, one-time details into the ticket.</li>
<li>Prompts are versioned and reviewed like code.</li>
<li>Keep old bug diffs, plus a clean one, and re-run them on every prompt change.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3</span>
<h2>Prompt nằm trong repo</h2>
<p class="lead">Nếu mỗi tuần bạn gõ cùng một lời dặn tới ba lần, nó nên là một tệp. Khi đã là tệp, bạn soát được nó, thấy ai đã sửa, và thử được bản mới có tốt hơn không. Bài này làm cả ba việc.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Biến một yêu cầu hay lặp thành skill để cả nhóm gọi bằng tên.</li>
<li>Cho một thư mục lời dặn riêng.</li>
<li>Chạy lại prompt trên các lỗi cũ đã biết trước khi nhận một thay đổi.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code>. Bài không gọi mô hình AI nào. Ở phần chạy lại, một chương trình nhỏ <strong>đóng giả</strong> agent, và bài sẽ nói rõ chỗ đó. Chi tiết về công cụ được tra trên trang chính thức ngày 27/12/2026, còn các skill ở đây chưa được chạy trong Claude Code.</p>

<h3>Ba chỗ để lời dặn</h3>
<table>
<thead><tr><th>Loại lời dặn</th><th>Để ở đâu</th><th>Được đọc khi nào</th></tr></thead>
<tbody>
<tr><td>Việc nào cũng cần: cách chạy test, cách đặt tên</td><td><code>CLAUDE.md</code> hoặc <code>AGENTS.md</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener">bài 1.2</a>)</td><td>Đầu mỗi phiên</td></tr>
<tr><td>Việc hay lặp: soát diff, viết test, chuẩn bị phát hành</td><td>Một <strong>skill</strong></td><td>Khi bạn gọi</td></tr>
<tr><td>Chỉ việc này</td><td>Phiếu giao việc (<a href="/courses/ai-coding/learn?lessonSlug=ai-5-1-nguyen-tac" target="_blank" rel="noopener">bài 5.1</a>)</td><td>Một lần</td></tr>
</tbody>
</table>
<p>Skill là một thư mục có tệp tên <code>SKILL.md</code>. Trong Claude Code, thư mục <code>.claude/skills/soat-diff/</code> cho bạn lệnh <code>/soat-diff</code>. Dự án cũ hơn để mỗi lệnh một tệp trong <code>.claude/commands/</code>. Tài liệu nói các tệp đó vẫn chạy, và lệnh tự tạo đã được gộp vào skill (<a href="https://code.claude.com/docs/en/skills" target="_blank" rel="noopener">Skills</a>).</p>
<p>Định dạng này là định dạng mở (<a href="https://agentskills.io/specification" target="_blank" rel="noopener">đặc tả Agent Skills</a>). Trang của GitHub ghi Copilot đọc <code>.github/skills</code>, <code>.claude/skills</code> và <code>.agents/skills</code> (<a href="https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills" target="_blank" rel="noopener">Copilot skills</a>). Trang của OpenAI ghi Codex dùng <code>.agents/skills</code> (<a href="https://learn.chatgpt.com/docs/build-skills" target="_blank" rel="noopener">Codex skills</a>). Hãy xem trang của công cụ bạn dùng trước khi chọn thư mục.</p>

<h3>Một skill để soát mã</h3>
<p>Đây là bản 1 của <code>.claude/skills/soat-diff/SKILL.md</code>:</p>
<pre><code class="language-markdown">---
name: soat-diff
description: Soát phần đang sửa của dự án đặt lịch trước khi commit. Dùng khi vừa sửa xong mã trong src.
disable-model-invocation: true
allowed-tools: Read, Bash(git diff *)
---
Soát thay đổi dưới đây. Chỉ đọc, không sửa tệp nào.

!&#96;git diff -- src&#96;

Soát lần lượt từng luật:
1. Hàm tên không đổi thì hành vi không được đổi. Nhìn kỹ các dấu so sánh giờ.

Mỗi lỗi in một dòng: LỖI &lt;tệp&gt; &lt;câu mô tả&gt;. Không có lỗi thì in đúng một chữ: SẠCH</code></pre>
<p>Bản này mới có một luật: hàm giữ nguyên tên thì phải giữ nguyên cách chạy. Cách in kết quả được quy định chặt để máy đọc được.</p>
<p>Có ba chi tiết đáng học theo:</p>
<ul>
<li>Dòng bắt đầu bằng <code>!</code> chạy lệnh trước rồi đưa kết quả vào prompt. Agent nhận được diff thật, khỏi phải đi tìm. Nếu lệnh đó lỗi, skill dừng lại.</li>
<li><code>disable-model-invocation: true</code> nghĩa là chỉ bạn mới gọi được. Hãy dùng cho mọi việc có tác động ra ngoài, như phát hành.</li>
<li><code>allowed-tools</code> cho phép dùng các công cụ đó mà không hỏi. Nó <strong>không</strong> cấm công cụ khác. Muốn cấm thì dùng luật quyền (<a href="/courses/ai-coding/learn?lessonSlug=ai-6-4-an-toan" target="_blank" rel="noopener">bài 6.4</a>).</li>
</ul>
<p>Skill nhận được giá trị. Khi gõ <code>/viet-test trungLich</code>, chữ <code>$ARGUMENTS</code> được thay bằng <code>trungLich</code>:</p>
<pre><code class="language-markdown">---
name: viet-test
description: Viết test cho một hàm trong src theo kiểu node:test của dự án, trước khi sửa hàm đó.
argument-hint: "[tên hàm]"
disable-model-invocation: true
---
Viết test cho hàm $ARGUMENTS.

- Xem mẫu: test/dat-lich.test.mjs. Tên test bằng tiếng Việt, nói luật chứ không nói tên hàm.
- Mỗi luật có một ca đúng, một ca sai và một ca nằm đúng ranh giới.
- Chỉ tạo hoặc sửa tệp trong thư mục test.
- Chạy npm test. Test nào đỏ thì giữ nguyên, báo lại cho tôi. Không sửa src để cho xanh.</code></pre>

<h3>Bản mới có tốt hơn không?</h3>
<p>Rồi sẽ có người muốn sửa prompt cho hay hơn. Làm sao biết sửa vậy có ích? Dùng đúng ý tưởng của test: giữ lại các lỗi cũ, và chạy prompt trên chúng thêm lần nữa.</p>
<p>Tạo thư mục <code>loi-cu</code>. Mỗi tệp là một diff mà bạn đã biết đáp án. Cách tạo: tự sửa hỏng mã, lưu bằng <code>git diff -- src &gt; loi-cu/noi-tiep.diff</code>, rồi <code>git restore src</code>. Bốn tệp ở đây là:</p>
<ul>
<li><code>noi-tiep</code>: <code>&lt;</code> thành <code>&lt;=</code>, nên hai lịch nối tiếp nhau bị coi là trùng.</li>
<li><code>nuot-loi</code>: lỗi máy chủ được trả với mã 200.</li>
<li><code>gia-danh</code>: dữ liệu gửi lên ghi đè được người đặt.</li>
<li><code>doi-ten</code>: chỉ đổi tên hai tham số. <strong>Không có gì sai</strong>, đáp án đúng là SẠCH.</li>
</ul>
<p>Tệp cuối rất quan trọng. Một người soát thấy gì cũng la lên sẽ bắt được cả ba lỗi mà vẫn vô dụng.</p>
<p><code>loi-cu/dap-an.json</code> ghi tệp có lỗi mà ta mong được báo:</p>
<pre><code class="language-json">{
  "noi-tiep.diff": "src/lich.mjs",
  "nuot-loi.diff": "src/api.mjs",
  "gia-danh.diff": "src/api.mjs",
  "doi-ten.diff": null
}</code></pre>
<p>Còn <code>chay-lai.mjs</code> chạy skill trên tất cả:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chạy lại một skill trên các diff cũ đã biết đáp án.</span>
<span class="tok-comment">// Dùng: node chay-lai.mjs &lt;tên skill&gt;   Đổi agent bằng biến AGENT.</span>
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const than = readFileSync('.claude/skills/' + process.argv[2] + '/SKILL.md', 'utf8').split(/^---$/m).slice(2).join('---');
const dapAn = JSON.parse(readFileSync('loi-cu/dap-an.json', 'utf8'));
const agent = process.env.AGENT ?? 'node tac-tu-gia.mjs';
let dung = 0;

for (const [ten, tep] of Object.entries(dapAn)) {
  const diff = readFileSync('loi-cu/' + ten, 'utf8');
  const prompt = than.replace(/^!&#96;git diff.*&#96;$/m, () =&gt; diff);
  const { stdout } = spawnSync(agent, { shell: true, input: prompt, encoding: 'utf8' });
  const ra = stdout.trim();
  const dat = tep ? ra.includes('LỖI ' + tep) : ra === 'SẠCH';
  if (dat) dung++;
  console.log((dat ? 'đạt   ' : 'TRƯỢT ') + ten.padEnd(15) + ra);
}
const tong = Object.keys(dapAn).length;
console.log(dung + '/' + tong + ' đạt');
process.exitCode = dung === tong ? 0 : 1;</code></pre>

<h3>Chương trình đóng thế agent</h3>
<p>Để cho thấy máy chạy lại hoạt động mà không gọi mô hình nào, bài dùng một chương trình giả:</p>
<pre><code class="language-javascript"><span class="tok-comment">// CHƯƠNG TRÌNH GIẢ, không có mô hình AI. Nó chỉ dò chữ trong diff,</span>
<span class="tok-comment">// và chỉ dò điều nào mà prompt có nhắc tới. Dùng để thử máy chạy lại.</span>
import { readFileSync } from 'node:fs';
const prompt = readFileSync(0, 'utf8');
const tep = prompt.match(/^\\+\\+\\+ b\\/(.+)$/m)[1];
const them = prompt.split('\\n').filter((d) =&gt; /^\\+[^+]/.test(d)).join('\\n');
const luat = prompt.toLowerCase();
const thay = [];
if (luat.includes('dấu so sánh') &amp;&amp; them.includes('&lt;=')) thay.push('dấu so sánh giờ đã đổi');
if (luat.includes('mã lỗi http') &amp;&amp; /tra\\(200, \\{ loi/.test(them)) thay.push('báo lỗi bằng mã 200');
if (luat.includes('người đặt') &amp;&amp; /nguoi, \\.\\.\\.body/.test(them)) thay.push('body ghi đè được người đặt');
console.log(thay.length ? thay.map((t) =&gt; 'LỖI ' + tep + ' ' + t).join('\\n') : 'SẠCH');</code></pre>
<p>Nó không có chút trí tuệ nào. Nó chỉ dò chữ, và chỉ dò điều mà prompt có nhắc tới. Vậy các con số dưới đây chứng minh <code>chay-lai.mjs</code> chạy đúng. Chúng <strong>không</strong> nói gì về điểm của một mô hình thật. Với công cụ thật, bạn đặt biến <code>AGENT</code> thành lệnh của nó. Với Claude Code thì là <code>AGENT="claude -p"</code>, và mỗi diff sẽ tốn một phần hạn mức của bạn. Bài này không chạy phần đó.</p>
<p>Bản 1:</p>
<div class="out">$ ls loi-cu
dap-an.json
doi-ten.diff
gia-danh.diff
noi-tiep.diff
nuot-loi.diff
$ node chay-lai.mjs soat-diff
đạt   noi-tiep.diff  LỖI src/lich.mjs dấu so sánh giờ đã đổi
TRƯỢT nuot-loi.diff  SẠCH
TRƯỢT gia-danh.diff  SẠCH
đạt   doi-ten.diff   SẠCH
2/4 đạt</div>
<p>Trượt hai tệp, tức là thiếu hai luật. Thêm vào rồi chạy lại:</p>
<div class="out">$ git diff -U0 -- .claude | grep "^[-+][0-9]"
+2. Đường lỗi phải trả mã lỗi HTTP (4xx hoặc 5xx), không phải 200.
+3. Người đặt luôn lấy từ phiên đăng nhập. Dữ liệu trong body không được ghi đè.
$ node chay-lai.mjs soat-diff
đạt   noi-tiep.diff  LỖI src/lich.mjs dấu so sánh giờ đã đổi
đạt   nuot-loi.diff  LỖI src/api.mjs báo lỗi bằng mã 200
đạt   gia-danh.diff  LỖI src/api.mjs body ghi đè được người đặt
đạt   doi-ten.diff   SẠCH
4/4 đạt</div>
<p>Commit prompt kèm kết quả trong lời nhắn. Tháng sau, có người "dọn" skill cho ngắn và chung hơn:</p>
<div class="out">$ git diff -U0 -- .claude | grep "^[-+][0-9]"
-1. Hàm tên không đổi thì hành vi không được đổi. Nhìn kỹ các dấu so sánh giờ.
-2. Đường lỗi phải trả mã lỗi HTTP (4xx hoặc 5xx), không phải 200.
-3. Người đặt luôn lấy từ phiên đăng nhập. Dữ liệu trong body không được ghi đè.
+1. Tìm lỗi logic và lỗi bảo mật.
+2. Người đặt luôn lấy từ phiên đăng nhập.
$ node chay-lai.mjs soat-diff
TRƯỢT noi-tiep.diff  SẠCH
TRƯỢT nuot-loi.diff  SẠCH
đạt   gia-danh.diff  LỖI src/api.mjs body ghi đè được người đặt
đạt   doi-ten.diff   SẠCH
2/4 đạt</div>
<p>Bản ngắn đọc xuôi hơn mà bắt được ít hơn. Không có các diff cũ thì chẳng ai nhận ra. Với câu "tìm lỗi logic", mô hình thật có thể làm tốt hơn hoặc kém hơn chương trình giả này. Chính vì vậy mới phải đo thay vì cãi nhau.</p>
<p>Mô hình thật còn cho kết quả khác nhau giữa các lần chạy. Hãy chạy mỗi bản vài lần rồi so số đạt, đừng so một lần duy nhất. <a href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt" target="_blank" rel="noopener">LLM Apps 2.4</a> học sâu hơn về chấm điểm.</p>

<h3>Prompt cũng đi qua pull request</h3>
<p>Một skill làm thay đổi cách agent của mọi người trong nhóm hành động, nên hãy đối xử với nó như với mã:</p>
<div class="out">$ git log --oneline -- .claude/skills/soat-diff
d55ac7c soat-diff: thêm luật mã lỗi và người đặt, 4/4 diff cũ đạt
c0eb6f4 Skill soat-diff bản 1, kèm bốn diff cũ</div>
<ul>
<li>Sửa trên một nhánh, và để một người khác đọc diff.</li>
<li>Ghi điểm chạy lại vào pull request.</li>
<li>Khi có lỗi lọt qua lần soát, thêm diff của lỗi đó vào <code>loi-cu</code> <strong>trước</strong> khi sửa prompt. Đây chính là thói quen của test hồi quy.</li>
</ul>
<p>Skill lấy từ bên ngoài thì phải đọc trước khi cài. Nó chạy được lệnh bằng dòng <code>!</code>, nên cần được dè chừng như một script của người lạ.</p>

<h3>Lời dặn cho một thư mục</h3>
<p>Repo có <code>backend/</code> và <code>frontend/</code> là có hai bộ luật. Claude Code cũng tìm skill trong thư mục <code>.claude/skills</code> nằm bên trong, ví dụ <code>frontend/.claude/skills/trang-moi/</code>, khi nó làm việc với tệp ở thư mục đó. Còn luật (chứ không phải công việc) của riêng một thư mục thì để trong <code>CLAUDE.md</code> nằm ở đó. Mỗi luật chỉ để ở một chỗ, vì hai bản sao sớm muộn cũng lệch nhau.</p>

<h3>Soát hình thức bằng script</h3>
<p>Skill đặt sai tên thì đơn giản là không hiện ra, và bạn mất thời gian ngồi đoán. Đặc tả yêu cầu <code>name</code> trùng tên thư mục, chỉ gồm chữ thường, số và gạch nối, kèm một <code>description</code>. <code>kiem-skill.mjs</code> kiểm những điều đó và thêm một điều nữa: các lệnh <code>npm run</code> được nhắc tới phải có thật:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát hình thức các skill trong .claude/skills. Dùng: node kiem-skill.mjs</span>
import { readdirSync, readFileSync, existsSync } from 'node:fs';
let hong = 0;
const bao = (skill, loi) =&gt; { hong++; console.log(skill + ': ' + loi); };
for (const skill of readdirSync('.claude/skills')) {
  const tep = '.claude/skills/' + skill + '/SKILL.md';
  if (!existsSync(tep)) { bao(skill, 'không có SKILL.md'); continue; }
  const chu = readFileSync(tep, 'utf8');
  const dau = chu.match(/^---\\n([\\s\\S]*?)\\n---\\n/)?.[1] ?? '';
  const lay = (khoa) =&gt; dau.match(new RegExp('^' + khoa + ': (.+)$', 'm'))?.[1] ?? '';
  if (lay('name') !== skill) bao(skill, 'name phải trùng tên thư mục, đang là "' + lay('name') + '"');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill)) bao(skill, 'tên chỉ gồm chữ thường, số, gạch nối');
  if (!lay('description')) bao(skill, 'thiếu description');
  if (chu.split('\\n').length &gt; 500) bao(skill, 'dài quá 500 dòng');
  for (const [, ten] of chu.matchAll(/npm run ([\\w:-]+)/g))
    if (!JSON.parse(readFileSync('package.json', 'utf8')).scripts?.[ten]) bao(skill, 'gọi lệnh không có: npm run ' + ten);
}
console.log(hong ? hong + ' lỗi' : 'các skill hợp lệ');
process.exitCode = hong ? 1 : 0;</code></pre>
<p>Một skill viết vội, rồi bản đã sửa:</p>
<div class="out">$ node kiem-skill.mjs
viet_test: name phải trùng tên thư mục, đang là "viet-test"
viet_test: tên chỉ gồm chữ thường, số, gạch nối
viet_test: thiếu description
viet_test: gọi lệnh không có: npm run test:unit
4 lỗi</div>
<div class="out">$ node kiem-skill.mjs
các skill hợp lệ</div>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Việc gì cũng làm thành skill.</strong> Mỗi dòng mô tả chiếm một ít chỗ trong ngữ cảnh. Hãy bắt đầu với hai việc bạn thật sự hay lặp.</li>
<li><strong>Mô tả mơ hồ.</strong> "Hỗ trợ viết mã" không cho ai biết khi nào nên dùng, dù là người hay agent.</li>
<li><strong>Sửa đáp án cho điểm xanh.</strong> Chỉ sửa <code>dap-an.json</code> khi đáp án sai thật.</li>
<li><strong>Để khóa bí mật trong tệp skill.</strong> Tệp này được commit nên ai cũng đọc được.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Thêm lỗi cũ thứ năm: mã trả 200 khi lịch không tồn tại. Luật nào bắt được nó? Gợi ý: với agent giả, bạn phải dạy thêm cho nó mẫu chữ cần dò, và điều đó cho thấy giới hạn của nó.</li>
<li>Viết skill <code>chuan-bi-nop</code>: chạy test, chạy <code>git status</code>, và liệt kê những gì còn thiếu trước khi nộp bài. Nó không được commit hay push.</li>
<li>Trong LabFlow, tìm ba lỗi nhóm đã sửa trong tháng qua (<code>git log --grep=fix</code>). Lưu diff ngược của chúng vào <code>loi-cu</code>. Gợi ý: <code>git show -R &lt;commit&gt; -- src</code> hiện thay đổi theo chiều ngược, nên lỗi sẽ hiện ra như các dòng được thêm.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Vì sao trong bộ thử phải có một diff không sai gì?</summary><p>Để bắt báo động giả. Nếu không có nó, một prompt lần nào cũng báo lỗi sẽ trông như hoàn hảo.</p></details>
<details><summary>4/4 với agent giả nói gì về mô hình thật?</summary><p>Không nói gì cả. Nó chỉ cho biết script chạy, các diff và đáp án khớp với nhau.</p></details>
<details><summary>Câu "luôn dùng pnpm" nên nằm ở đâu: bộ nhớ, skill hay phiếu?</summary><p>Ở bộ nhớ dự án, vì việc nào cũng cần.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">LLM Apps · 2.4: Đo lường prompt</span><span class="lc-sub">Chấm điểm prompt cho đúng cách</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-3-review" target="_blank" rel="noopener"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Kiểm thử · 10.3</span><span class="lc-sub">Soát test trong nhóm</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Luật lâu dài để trong bộ nhớ, việc hay lặp để trong skill, chi tiết dùng một lần để trong phiếu.</li>
<li>Prompt có phiên bản và được soát như mã.</li>
<li>Giữ diff của lỗi cũ, thêm một diff sạch, và chạy lại mỗi khi đổi prompt.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "5.4 — Working with AI in Vietnamese and English: comments, commits, docs|||5.4 — Làm việc với AI bằng tiếng Việt và tiếng Anh: chú thích, commit, tài liệu",
      slug: 'ai-5-4-da-ngon-ngu',
      type: 'LESSON',
      isFreePreview: true,
      description: "Giao việc bằng tiếng Việt mà mã và commit bằng tiếng Anh thì cần quy ước gì. Giữ thuật ngữ thống nhất giữa mã và giao diện bằng một script, và nhận ra các bẫy chữ có dấu: hai cách mã hóa, ranh giới từ trong regex, chữ đ, sai bảng mã.",
      content: `
${G05_4}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4</span>
<h2>Vietnamese instructions, English code</h2>
<p class="lead">You think in Vietnamese, your code is probably in English, and your users read Vietnamese. An agent moves between the two without telling you what it chose. This lesson fixes the choices in writing, then shows the accented-text bugs that look correct in a diff.</p>

<h3>Goals</h3>
<ul>
<li>Choose a language for tasks, code, commits and screen text, and write the choice down.</li>
<li>Keep terms consistent between code and screen with a word list and a small check.</li>
<li>Recognise four bugs that only appear with Vietnamese text.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code>. No AI model was called. The scripts and outputs are real, 27/12/2026.</p>

<h3>Which language to use for the task?</h3>
<p>Use the language in which you can be exact. A clear Vietnamese ticket is better than an unclear English one. Two habits keep it safe:</p>
<ul>
<li>Leave names as they are in the code. Write "sửa <code>trungLich</code> trong <code>src/lich.mjs</code>", not "sửa hàm kiểm tra trùng".</li>
<li>Copy error messages exactly. Do not translate them, because the agent searches the repo for that text.</li>
</ul>
<p>Do models work better in English? Results differ between models and tasks, and I have no measurement to give you. If you want to know for your tool, run the same three tickets both ways, as in <a href="/courses/ai-coding/learn?lessonSlug=ai-5-3-phien-ban" target="_blank" rel="noopener">lesson 5.3</a>.</p>

<h3>Write the choice down</h3>
<p>Without a rule, one agent session names a function <code>huyLich</code>, the next <code>cancelBooking</code>, and the third writes <code>cancelLich</code>. Put a table like this in the project memory:</p>
<table>
<thead><tr><th>What</th><th>Language</th><th>Example</th></tr></thead>
<tbody>
<tr><td>Tickets, talk in the team</td><td>Vietnamese</td><td>Cho người đặt hủy lịch của mình</td></tr>
<tr><td>Names in code</td><td>English</td><td><code>cancelBooking</code></td></tr>
<tr><td>Commit messages</td><td>English, or Vietnamese; choose one</td><td><code>feat(booking): let owners cancel</code></td></tr>
<tr><td>Comments</td><td>Same as commits, only for the reason</td><td><code>// 404 so we do not reveal the booking exists</code></td></tr>
<tr><td>Text on screen</td><td>Vietnamese, kept in one file</td><td>Đã hủy lịch đặt</td></tr>
<tr><td>Error codes</td><td>English or no accents, never shown to users</td><td><code>BOOKING_NOT_FOUND</code></td></tr>
</tbody>
</table>
<p>The lab repo uses Vietnamese names without accents (<code>datLich</code>), because it is teaching material and you can tell at a glance which names belong to us. For a team project that recruiters will read, English is the common choice. Either works if it is the same everywhere. Mixing is what hurts.</p>
<p>Do ask for explanations in Vietnamese. You are the one who has to defend the code.</p>

<h3>One word for one thing</h3>
<p>In LabFlow, is it "lịch đặt", "đơn đặt" or "cuộc hẹn"? An agent that translates <code>booking</code> three times may give three words, and users think they are three things. Decide once in <code>thuat-ngu.json</code>. <code>ma</code> is the name in code, <code>giaoDien</code> is the word on screen, <code>cam</code> lists the words not to use:</p>
<pre><code class="language-json">{
  "booking": { "ma": "lich", "giaoDien": "lịch đặt", "cam": ["đơn đặt", "cuộc hẹn"] },
  "room": { "ma": "phong", "giaoDien": "phòng", "cam": ["phòng ban"] },
  "cancel": { "ma": "huy", "giaoDien": "hủy", "cam": ["huỷ", "xóa lịch"] }
}</code></pre>
<p>And the screen text, <code>chu.json</code>:</p>
<pre><code class="language-json">{
  "nutDat": "Đặt phòng",
  "daHuy": "Đã huỷ lịch đặt",
  "trungGio": "Phòng đã có cuộc hẹn trong giờ này",
  "phongTrong": "Phòng trống"
}</code></pre>
<p>The check, <code>kiem-tu.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát chữ trên giao diện theo bảng thuật ngữ. Dùng: node kiem-tu.mjs chu.json</span>
import { readFileSync } from 'node:fs';
const doc = (tep) =&gt; JSON.parse(readFileSync(tep, 'utf8').normalize('NFC'));
const nguyenTu = (t) =&gt; new RegExp('(?&lt;![\\\\p{L}\\\\p{M}])' + t + '(?![\\\\p{L}\\\\p{M}])', 'iu');
const bang = Object.values(doc('thuat-ngu.json'));
let hong = 0;
for (const [khoa, chu] of Object.entries(doc(process.argv[2])))
  for (const { giaoDien, cam } of bang)
    for (const tu of cam)
      if (nguyenTu(tu).test(chu)) { hong++; console.log(khoa + ': "' + tu + '" nên là "' + giaoDien + '"'); }
console.log(hong ? hong + ' chỗ lệch' : 'chữ thống nhất');
process.exitCode = hong ? 1 : 0;</code></pre>
<div class="out">$ node kiem-tu.mjs chu.json
daHuy: "huỷ" nên là "hủy"
trungGio: "cuộc hẹn" nên là "lịch đặt"
2 chỗ lệch</div>
<p>Two things were caught. "huỷ" and "hủy" are both accepted spellings, but on one screen they look careless, and a search for one does not find the other. "cuộc hẹn" is a different word for the same thing.</p>
<p>Look at the pattern in <code>nguyenTu</code>. It does not use the usual <code>\\b</code>. The next section shows why.</p>

<h3>Trap 1: \\b and \\w do not know Vietnamese</h3>
<pre><code class="language-javascript">const cau = 'Bạn đã hủy lịch. Lịch đặt lúc 9h.';
console.log('1', cau.match(/\\w+/g));
console.log('2', /\\bđặt\\b/.test(cau), /\\blịch\\b/.test(cau));
console.log('3', 'an toàn'.replace(/\\bto\\b/g, 'TO'));
const tu = (t) =&gt; new RegExp('(?&lt;![\\\\p{L}\\\\p{M}])' + t + '(?![\\\\p{L}\\\\p{M}])', 'giu');
console.log('4', tu('đặt').test(cau), 'an toàn'.replace(tu('to'), 'TO'));
console.log('5', cau.match(/[\\p{L}\\p{M}\\p{N}]+/gu));</code></pre>
<div class="out">$ node ranh-gioi.mjs
1 [
  'B', 'n',  'h', 'y',
  'l', 'ch', 'L', 'ch',
  't', 'l',  'c', '9h'
]
2 false true
3 an TOàn
4 true an toàn
5 [
  'Bạn',  'đã',
  'hủy',  'lịch',
  'Lịch', 'đặt',
  'lúc',  '9h'
]</div>
<ul>
<li>Line 1: <code>\\w</code> means only <code>a-z</code>, <code>A-Z</code>, <code>0-9</code> and <code>_</code>. The words are cut to pieces.</li>
<li>Line 2: <code>\\b</code> needs a <code>\\w</code> on one side. "đặt" begins with <code>đ</code>, which is not one, so a space followed by <code>đ</code> is not a boundary and the search <strong>misses a word that is there</strong>. "lịch" is found because both its ends happen to be plain letters.</li>
<li>Line 3: worse, <code>à</code> counts as a boundary, so "to" is found <strong>inside</strong> "toàn".</li>
<li>Lines 4 and 5: use <code>\\p{L}</code> (any letter) and <code>\\p{M}</code> (any combining mark) with the <code>u</code> flag, and state the boundary yourself.</li>
</ul>
<p>An agent writes <code>\\b</code> almost by reflex, because most samples are English. When a diff has a regex that touches user text, test it with a word that starts or ends in an accented letter.</p>
<p>Java behaves the same by default. In Spring Boot, a <code>@Pattern(regexp = "\\\\w+")</code> on a name field refuses "đặt". There is a flag:</p>
<pre><code class="language-java">import java.util.regex.*;
public class Dau {
  public static void main(String[] a) {
    String cau = "Lịch đặt lúc 9h";
    System.out.println(Pattern.compile("\\\\w+").matcher("đặt").matches());
    System.out.println(Pattern.compile("\\\\w+", Pattern.UNICODE_CHARACTER_CLASS).matcher("đặt").matches());
    System.out.println(Pattern.compile("\\\\bđặt\\\\b").matcher(cau).find());
    System.out.println(Pattern.compile("\\\\bđặt\\\\b", Pattern.UNICODE_CHARACTER_CLASS).matcher(cau).find());
  }
}</code></pre>
<div class="out">$ java Dau.java
false
true
false
true</div>

<h3>Trap 2: two strings that look the same</h3>
<pre><code class="language-javascript">const a = 'đặt lịch', b = 'đặt lịch'.normalize('NFD');
console.log(a, b, a === b, a.length, b.length);
console.log('normalize rồi so:', a.normalize('NFC') === b.normalize('NFC'));
console.log('hủy === huỷ:', 'hủy' === 'huỷ', '| sau NFC:', 'hủy'.normalize('NFC') === 'huỷ'.normalize('NFC'));</code></pre>
<div class="out">$ node dau.mjs
đặt lịch đặt lịch false 8 11
normalize rồi so: true
hủy === huỷ: false | sau NFC: false</div>
<p>Unicode can store "ặ" as one code point (form <strong>NFC</strong>) or as <code>a</code> plus two marks (form <strong>NFD</strong>). They look identical and are not equal. NFD often comes from file names on macOS or text copied from a PDF. The fix is one call at the door: <code>normalize('NFC')</code> when data comes in, before you save or compare.</p>
<p>The last line is a different matter: "hủy" and "huỷ" put the mark on different letters. Normalising does not make them equal. That is a spelling choice, so it belongs in the word list.</p>

<h3>Trap 3: the letter đ</h3>
<pre><code class="language-javascript">const boDau = (s) =&gt; s.normalize('NFD').replace(/\\p{M}/gu, '');
const taoSlug = (s) =&gt; boDau(s.replace(/đ/g, 'd').replace(/Đ/g, 'D')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
console.log(boDau('Đặt lịch phòng'));
console.log('Đặt lịch phòng'.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
console.log(taoSlug('Đặt lịch phòng'));</code></pre>
<div class="out">$ node khong-dau.mjs
Đat lich phong
-t-l-ch-ph-ng
dat-lich-phong</div>
<p>The well-known recipe "NFD, then drop the marks" handles every vowel but not <code>đ</code>, because <code>đ</code> is a letter of its own, not <code>d</code> with a mark. The second line is what a slug function made for English does to a Vietnamese title. When an agent writes a slug or a search without accents, look for the line that handles <code>đ</code>.</p>
<p>Sorting has the same kind of trap:</p>
<pre><code class="language-javascript">const chu = ['đá', 'dừa', 'an', 'ăn', 'zô'];
console.log(chu.toSorted().join(' '));
console.log(chu.toSorted(new Intl.Collator('vi').compare).join(' '));</code></pre>
<div class="out">$ node sap.mjs
an dừa zô ăn đá
an ăn dừa đá zô</div>
<p>The default sort goes by code number and puts "đá" after "zô". <code>Intl.Collator('vi')</code> knows the Vietnamese order.</p>

<h3>Trap 4: the wrong encoding</h3>
<pre><code class="language-javascript">const byte = Buffer.from('Đặt lịch', 'utf8');
console.log(byte.length, 'byte cho', 'Đặt lịch'.length, 'ký tự');
console.log('đọc nhầm bảng mã:', JSON.stringify(byte.toString('latin1')));
console.log('cắt giữa ký tự:  ', byte.subarray(0, 4).toString('utf8'), '|', byte.subarray(4).toString('utf8'));</code></pre>
<div class="out">$ node doc-sai.mjs
13 byte cho 8 ký tự
đọc nhầm bảng mã: "Äáº·t lá»ch"
cắt giữa ký tự:   Đ� | �t lịch</div>
<ul>
<li>8 characters take 13 bytes in UTF-8. A limit in bytes is not a limit in characters.</li>
<li>Text such as <code>Äáº·t</code> means UTF-8 bytes were read as another encoding. The data is usually still intact. Fix the <strong>reader</strong>. If an agent offers to replace the strange characters one by one, refuse.</li>
<li><code>�</code> appears when a chunk ends in the middle of a character. Join the bytes first and decode once, or use <code>TextDecoder</code> with <code>stream: true</code>. If <code>�</code> has already been saved, the original letter is lost.</li>
</ul>
<p>Git shows file names in the same spirit:</p>
<div class="out">$ git status --short '*.md'
A  "l\\341\\273\\213ch-h\\341\\273\\215p.md"
$ git config core.quotepath false
$ git status --short '*.md'
A  lịch-họp.md</div>
<p>The name was never damaged. By default Git prints non-ASCII bytes as numbers.</p>
<p>On Windows, the old PowerShell 5.1 writes UTF-16 when you use <code>&gt;</code>. That is from its documentation, I did not test it here. If a file made that way confuses a tool, save it again as UTF-8 in VS Code.</p>

<h3>Add one line to your tickets</h3>
<pre><code class="language-text">Dữ liệu chữ là tiếng Việt có dấu. Test phải có ít nhất một ca với "Đặng", "hủy", "toàn"
và một ca chữ ở dạng NFD.</code></pre>
<p>These words are chosen on purpose: <code>đ</code> at the start, an accented letter in the middle, and "to" hidden in "toàn".</p>

<h3>Common mistakes</h3>
<ul>
<li><strong>Testing only with "abc" and "test".</strong> All four traps pass.</li>
<li><strong>Removing accents before saving.</strong> Keep the original. Store the accent-free form in a separate column for search.</li>
<li><strong>Asking the agent to "translate the interface" file by file.</strong> Give it the word list first.</li>
<li><strong>Refusing names with accents</strong> because of a <code>\\w</code> or <code>[A-Za-z]</code> rule. Real people cannot register.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Write <code>kiem-tu.mjs</code> tests: "phòng ban" must be reported, "phòng" must not, and a text in NFD must still be caught.</li>
<li>Find every regex in LabFlow that touches user text: <code>git grep -nE '\\\\w|\\\\b|A-Za-z' -- '*.ts' '*.tsx' '*.java'</code>. For each, decide whether Vietnamese text can reach it.</li>
<li>Write the word list for LabFlow with five terms. Hint: begin with the words that appear both in the database and on screen, such as room, booking and status.</li>
</ol>

<h3>Self-check</h3>
<details><summary>/\\bđặt\\b/ does not find "đặt" in a sentence that has it. Why?</summary><p>đ is not a \\w character, so there is no boundary between the space and đ. Use \\p{L} with the u flag and lookarounds.</p></details>
<details><summary>Two people type the same name, the database stores two rows. What do you check first?</summary><p>Whether one is NFC and the other NFD. Compare lengths, then normalise at input.</p></details>
<details><summary>An accent-free search finds "phòng" but not "đặt". Which line is missing?</summary><p>The one that turns đ into d. Removing marks does not touch đ.</p></details>

<h3>Read next</h3>
<p>For apps that talk to their own users in two languages, see <a href="/courses/llm-apps/learn?lessonSlug=llm-2-1-system-prompt" target="_blank" rel="noopener">LLM Apps 2.1</a>.</p>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-3-4-tieng-anh" target="_blank" rel="noopener"><span class="lc-ico">📖</span><span class="lc-body"><span class="lc-title">Lesson 3.4: Reading English docs</span><span class="lc-sub">Working with English documentation</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">Lesson 1.2: Project memory</span><span class="lc-sub">Where the language rule should be written</span></span></a>

<h3>Summary</h3>
<ul>
<li>Give tasks in the language in which you are exact. Fix one language each for code, commits and screen text.</li>
<li>Keep a word list and check it with a command.</li>
<li>With Vietnamese text: normalise to NFC, avoid bare <code>\\b</code> and <code>\\w</code>, handle <code>đ</code> separately, and decode UTF-8 as a whole.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, JDK 21.0.9, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4</span>
<h2>Giao việc tiếng Việt, mã tiếng Anh</h2>
<p class="lead">Bạn nghĩ bằng tiếng Việt, mã của bạn có lẽ bằng tiếng Anh, còn người dùng đọc tiếng Việt. Agent chuyển qua lại giữa hai thứ tiếng mà không báo nó đã chọn gì. Bài này ghi các lựa chọn đó ra giấy, rồi chỉ những lỗi chữ có dấu trông rất bình thường trong diff.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Chọn ngôn ngữ cho phiếu, mã, commit và chữ trên màn hình, rồi viết lựa chọn đó ra.</li>
<li>Giữ thuật ngữ thống nhất giữa mã và giao diện bằng một bảng từ và một phép kiểm nhỏ.</li>
<li>Nhận ra bốn loại lỗi chỉ xuất hiện với chữ tiếng Việt.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code>. Bài không gọi mô hình AI nào. Các script và kết quả là chạy thật, ngày 27/12/2026.</p>

<h3>Giao việc bằng tiếng nào?</h3>
<p>Hãy dùng thứ tiếng mà bạn nói được chính xác. Phiếu tiếng Việt rõ ràng tốt hơn phiếu tiếng Anh lơ mơ. Có hai thói quen giúp an toàn:</p>
<ul>
<li>Giữ nguyên tên như trong mã. Viết "sửa <code>trungLich</code> trong <code>src/lich.mjs</code>", đừng viết "sửa hàm kiểm tra trùng".</li>
<li>Chép nguyên văn thông báo lỗi. Đừng dịch, vì agent sẽ tìm đúng dòng chữ đó trong repo.</li>
</ul>
<p>Mô hình có làm tốt hơn với tiếng Anh không? Kết quả khác nhau tùy mô hình và tùy việc, và tôi không có số đo nào để đưa bạn. Muốn biết với công cụ của mình, hãy chạy cùng ba phiếu theo cả hai cách, như ở <a href="/courses/ai-coding/learn?lessonSlug=ai-5-3-phien-ban" target="_blank" rel="noopener">bài 5.3</a>.</p>

<h3>Viết lựa chọn ra</h3>
<p>Nếu không có quy ước, phiên này agent đặt tên hàm là <code>huyLich</code>, phiên sau là <code>cancelBooking</code>, phiên thứ ba viết <code>cancelLich</code>. Hãy để một bảng như sau trong bộ nhớ dự án:</p>
<table>
<thead><tr><th>Thứ</th><th>Ngôn ngữ</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td>Phiếu, trao đổi trong nhóm</td><td>Tiếng Việt</td><td>Cho người đặt hủy lịch của mình</td></tr>
<tr><td>Tên trong mã</td><td>Tiếng Anh</td><td><code>cancelBooking</code></td></tr>
<tr><td>Lời nhắn commit</td><td>Tiếng Anh hoặc tiếng Việt, chọn một</td><td><code>feat(booking): let owners cancel</code></td></tr>
<tr><td>Chú thích</td><td>Cùng tiếng với commit, chỉ ghi lý do</td><td><code>// 404 so we do not reveal the booking exists</code></td></tr>
<tr><td>Chữ trên màn hình</td><td>Tiếng Việt, gom vào một tệp</td><td>Đã hủy lịch đặt</td></tr>
<tr><td>Mã lỗi</td><td>Tiếng Anh hoặc không dấu, không cho người dùng thấy</td><td><code>BOOKING_NOT_FOUND</code></td></tr>
</tbody>
</table>
<p>Repo lab dùng tên tiếng Việt không dấu (<code>datLich</code>), vì đây là đồ dùng để học và bạn nhìn là biết tên nào của mình. Với dự án nhóm mà nhà tuyển dụng sẽ đọc, tiếng Anh là lựa chọn phổ biến. Cách nào cũng được miễn là chỗ nào cũng giống nhau. Trộn lẫn mới gây khổ.</p>
<p>Còn phần giải thích thì cứ yêu cầu bằng tiếng Việt. Người phải bảo vệ đoạn mã là bạn.</p>

<h3>Một thứ, một từ</h3>
<p>Trong LabFlow, gọi là "lịch đặt", "đơn đặt" hay "cuộc hẹn"? Agent dịch chữ <code>booking</code> ba lần có thể ra ba từ, và người dùng tưởng đó là ba thứ khác nhau. Hãy quyết một lần trong <code>thuat-ngu.json</code>. <code>ma</code> là tên trong mã, <code>giaoDien</code> là từ trên màn hình, <code>cam</code> là các từ không dùng:</p>
<pre><code class="language-json">{
  "booking": { "ma": "lich", "giaoDien": "lịch đặt", "cam": ["đơn đặt", "cuộc hẹn"] },
  "room": { "ma": "phong", "giaoDien": "phòng", "cam": ["phòng ban"] },
  "cancel": { "ma": "huy", "giaoDien": "hủy", "cam": ["huỷ", "xóa lịch"] }
}</code></pre>
<p>Còn đây là chữ trên màn hình, <code>chu.json</code>:</p>
<pre><code class="language-json">{
  "nutDat": "Đặt phòng",
  "daHuy": "Đã huỷ lịch đặt",
  "trungGio": "Phòng đã có cuộc hẹn trong giờ này",
  "phongTrong": "Phòng trống"
}</code></pre>
<p>Phép kiểm, <code>kiem-tu.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Soát chữ trên giao diện theo bảng thuật ngữ. Dùng: node kiem-tu.mjs chu.json</span>
import { readFileSync } from 'node:fs';
const doc = (tep) =&gt; JSON.parse(readFileSync(tep, 'utf8').normalize('NFC'));
const nguyenTu = (t) =&gt; new RegExp('(?&lt;![\\\\p{L}\\\\p{M}])' + t + '(?![\\\\p{L}\\\\p{M}])', 'iu');
const bang = Object.values(doc('thuat-ngu.json'));
let hong = 0;
for (const [khoa, chu] of Object.entries(doc(process.argv[2])))
  for (const { giaoDien, cam } of bang)
    for (const tu of cam)
      if (nguyenTu(tu).test(chu)) { hong++; console.log(khoa + ': "' + tu + '" nên là "' + giaoDien + '"'); }
console.log(hong ? hong + ' chỗ lệch' : 'chữ thống nhất');
process.exitCode = hong ? 1 : 0;</code></pre>
<div class="out">$ node kiem-tu.mjs chu.json
daHuy: "huỷ" nên là "hủy"
trungGio: "cuộc hẹn" nên là "lịch đặt"
2 chỗ lệch</div>
<p>Nó bắt được hai chỗ. "huỷ" và "hủy" đều là cách viết được chấp nhận, nhưng đứng cạnh nhau thì trông cẩu thả, và tìm từ này sẽ không ra từ kia. "cuộc hẹn" là từ khác chỉ cùng một thứ.</p>
<p>Hãy nhìn mẫu trong hàm <code>nguyenTu</code>. Nó không dùng <code>\\b</code> quen thuộc. Phần sau cho thấy vì sao.</p>

<h3>Bẫy 1: \\b và \\w không biết tiếng Việt</h3>
<pre><code class="language-javascript">const cau = 'Bạn đã hủy lịch. Lịch đặt lúc 9h.';
console.log('1', cau.match(/\\w+/g));
console.log('2', /\\bđặt\\b/.test(cau), /\\blịch\\b/.test(cau));
console.log('3', 'an toàn'.replace(/\\bto\\b/g, 'TO'));
const tu = (t) =&gt; new RegExp('(?&lt;![\\\\p{L}\\\\p{M}])' + t + '(?![\\\\p{L}\\\\p{M}])', 'giu');
console.log('4', tu('đặt').test(cau), 'an toàn'.replace(tu('to'), 'TO'));
console.log('5', cau.match(/[\\p{L}\\p{M}\\p{N}]+/gu));</code></pre>
<div class="out">$ node ranh-gioi.mjs
1 [
  'B', 'n',  'h', 'y',
  'l', 'ch', 'L', 'ch',
  't', 'l',  'c', '9h'
]
2 false true
3 an TOàn
4 true an toàn
5 [
  'Bạn',  'đã',
  'hủy',  'lịch',
  'Lịch', 'đặt',
  'lúc',  '9h'
]</div>
<ul>
<li>Dòng 1: <code>\\w</code> chỉ gồm <code>a-z</code>, <code>A-Z</code>, <code>0-9</code> và <code>_</code>. Các từ bị chặt vụn.</li>
<li>Dòng 2: <code>\\b</code> cần một bên là <code>\\w</code>. "đặt" bắt đầu bằng <code>đ</code>, không thuộc nhóm đó, nên giữa dấu cách và <code>đ</code> không có ranh giới nào, và phép tìm <strong>bỏ sót một từ đang có thật</strong>. "lịch" được tìm thấy vì hai đầu của nó tình cờ là chữ không dấu.</li>
<li>Dòng 3 còn tệ hơn: <code>à</code> bị coi là ranh giới, nên "to" được tìm thấy <strong>bên trong</strong> "toàn".</li>
<li>Dòng 4 và 5: dùng <code>\\p{L}</code> (mọi chữ cái) và <code>\\p{M}</code> (mọi dấu kết hợp) với cờ <code>u</code>, rồi tự viết ranh giới.</li>
</ul>
<p>Agent viết <code>\\b</code> gần như theo phản xạ, vì phần lớn ví dụ nó từng thấy là tiếng Anh. Khi diff có regex chạm vào chữ người dùng nhập, hãy thử với một từ bắt đầu hoặc kết thúc bằng chữ có dấu.</p>
<p>Java mặc định cũng vậy. Trong Spring Boot, <code>@Pattern(regexp = "\\\\w+")</code> đặt ở ô tên sẽ từ chối chữ "đặt". Java có một cờ cho việc này:</p>
<pre><code class="language-java">import java.util.regex.*;
public class Dau {
  public static void main(String[] a) {
    String cau = "Lịch đặt lúc 9h";
    System.out.println(Pattern.compile("\\\\w+").matcher("đặt").matches());
    System.out.println(Pattern.compile("\\\\w+", Pattern.UNICODE_CHARACTER_CLASS).matcher("đặt").matches());
    System.out.println(Pattern.compile("\\\\bđặt\\\\b").matcher(cau).find());
    System.out.println(Pattern.compile("\\\\bđặt\\\\b", Pattern.UNICODE_CHARACTER_CLASS).matcher(cau).find());
  }
}</code></pre>
<div class="out">$ java Dau.java
false
true
false
true</div>

<h3>Bẫy 2: hai chuỗi trông giống hệt nhau</h3>
<pre><code class="language-javascript">const a = 'đặt lịch', b = 'đặt lịch'.normalize('NFD');
console.log(a, b, a === b, a.length, b.length);
console.log('normalize rồi so:', a.normalize('NFC') === b.normalize('NFC'));
console.log('hủy === huỷ:', 'hủy' === 'huỷ', '| sau NFC:', 'hủy'.normalize('NFC') === 'huỷ'.normalize('NFC'));</code></pre>
<div class="out">$ node dau.mjs
đặt lịch đặt lịch false 8 11
normalize rồi so: true
hủy === huỷ: false | sau NFC: false</div>
<p>Unicode có thể lưu "ặ" thành một mã duy nhất (dạng <strong>NFC</strong>), hoặc thành chữ <code>a</code> cộng hai dấu (dạng <strong>NFD</strong>). Nhìn giống hệt nhau mà không bằng nhau. NFD hay đến từ tên tệp trên macOS hoặc chữ chép từ PDF. Cách chữa là một lệnh đặt ngay cửa vào: <code>normalize('NFC')</code> khi nhận dữ liệu, trước khi lưu hoặc so sánh.</p>
<p>Dòng cuối là chuyện khác: "hủy" và "huỷ" đặt dấu trên hai chữ khác nhau. Chuẩn hóa không làm chúng bằng nhau. Đó là lựa chọn chính tả, nên thuộc về bảng thuật ngữ.</p>

<h3>Bẫy 3: chữ đ</h3>
<pre><code class="language-javascript">const boDau = (s) =&gt; s.normalize('NFD').replace(/\\p{M}/gu, '');
const taoSlug = (s) =&gt; boDau(s.replace(/đ/g, 'd').replace(/Đ/g, 'D')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
console.log(boDau('Đặt lịch phòng'));
console.log('Đặt lịch phòng'.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
console.log(taoSlug('Đặt lịch phòng'));</code></pre>
<div class="out">$ node khong-dau.mjs
Đat lich phong
-t-l-ch-ph-ng
dat-lich-phong</div>
<p>Công thức nổi tiếng "chuyển sang NFD rồi bỏ dấu" xử lý được mọi nguyên âm nhưng chừa lại <code>đ</code>, vì <code>đ</code> là một chữ cái riêng, không phải <code>d</code> thêm dấu. Dòng thứ hai là điều mà hàm tạo slug viết cho tiếng Anh làm với tiêu đề tiếng Việt. Khi agent viết hàm tạo slug hoặc tìm kiếm không dấu, hãy tìm dòng xử lý chữ <code>đ</code>.</p>
<p>Sắp xếp cũng có cái bẫy cùng loại:</p>
<pre><code class="language-javascript">const chu = ['đá', 'dừa', 'an', 'ăn', 'zô'];
console.log(chu.toSorted().join(' '));
console.log(chu.toSorted(new Intl.Collator('vi').compare).join(' '));</code></pre>
<div class="out">$ node sap.mjs
an dừa zô ăn đá
an ăn dừa đá zô</div>
<p>Cách sắp mặc định đi theo số mã nên đẩy "đá" ra sau "zô". <code>Intl.Collator('vi')</code> biết thứ tự tiếng Việt.</p>

<h3>Bẫy 4: đọc sai bảng mã</h3>
<pre><code class="language-javascript">const byte = Buffer.from('Đặt lịch', 'utf8');
console.log(byte.length, 'byte cho', 'Đặt lịch'.length, 'ký tự');
console.log('đọc nhầm bảng mã:', JSON.stringify(byte.toString('latin1')));
console.log('cắt giữa ký tự:  ', byte.subarray(0, 4).toString('utf8'), '|', byte.subarray(4).toString('utf8'));</code></pre>
<div class="out">$ node doc-sai.mjs
13 byte cho 8 ký tự
đọc nhầm bảng mã: "Äáº·t lá»ch"
cắt giữa ký tự:   Đ� | �t lịch</div>
<ul>
<li>8 ký tự chiếm 13 byte trong UTF-8. Giới hạn theo byte không phải là giới hạn theo ký tự.</li>
<li>Chữ kiểu <code>Äáº·t</code> nghĩa là byte UTF-8 bị đọc theo bảng mã khác. Dữ liệu thường vẫn còn nguyên. Hãy sửa <strong>chỗ đọc</strong>. Nếu agent đề nghị thay từng ký tự lạ, hãy từ chối.</li>
<li><code>�</code> hiện ra khi một khúc dữ liệu kết thúc giữa chừng một ký tự. Hãy ghép đủ byte rồi giải mã một lần, hoặc dùng <code>TextDecoder</code> với <code>stream: true</code>. Nếu <code>�</code> đã được lưu lại thì chữ gốc mất rồi.</li>
</ul>
<p>Git hiện tên tệp cũng theo kiểu đó:</p>
<div class="out">$ git status --short '*.md'
A  "l\\341\\273\\213ch-h\\341\\273\\215p.md"
$ git config core.quotepath false
$ git status --short '*.md'
A  lịch-họp.md</div>
<p>Tên tệp chưa hề hỏng. Mặc định Git in các byte ngoài ASCII thành số.</p>
<p>Trên Windows, PowerShell 5.1 bản cũ ghi UTF-16 khi bạn dùng <code>&gt;</code>. Điều này theo tài liệu của nó, tôi chưa thử ở đây. Nếu tệp tạo kiểu đó làm công cụ khác đọc sai, hãy lưu lại thành UTF-8 trong VS Code.</p>

<h3>Thêm một dòng vào phiếu</h3>
<pre><code class="language-text">Dữ liệu chữ là tiếng Việt có dấu. Test phải có ít nhất một ca với "Đặng", "hủy", "toàn"
và một ca chữ ở dạng NFD.</code></pre>
<p>Mấy từ này được chọn có chủ ý: <code>đ</code> ở đầu từ, chữ có dấu nằm giữa từ, và "to" ẩn trong "toàn".</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Chỉ thử với "abc" và "test".</strong> Cả bốn cái bẫy đều lọt.</li>
<li><strong>Bỏ dấu trước khi lưu.</strong> Hãy giữ bản gốc. Bản không dấu để ở cột riêng cho việc tìm kiếm.</li>
<li><strong>Nhờ agent "dịch giao diện" từng tệp một.</strong> Hãy đưa bảng thuật ngữ trước.</li>
<li><strong>Từ chối tên có dấu</strong> vì một luật <code>\\w</code> hoặc <code>[A-Za-z]</code>. Người thật sẽ không đăng ký được.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Viết test cho <code>kiem-tu.mjs</code>: "phòng ban" phải bị báo, "phòng" thì không, và chữ ở dạng NFD vẫn phải bị bắt.</li>
<li>Tìm mọi regex trong LabFlow có chạm tới chữ người dùng: <code>git grep -nE '\\\\w|\\\\b|A-Za-z' -- '*.ts' '*.tsx' '*.java'</code>. Với mỗi chỗ, quyết xem chữ tiếng Việt có đi tới đó được không.</li>
<li>Viết bảng thuật ngữ năm từ cho LabFlow. Gợi ý: bắt đầu từ những từ vừa có trong cơ sở dữ liệu vừa có trên màn hình, như phòng, lịch đặt, trạng thái.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>/\\bđặt\\b/ không tìm thấy "đặt" trong câu có từ đó. Vì sao?</summary><p>đ không thuộc \\w nên giữa dấu cách và đ không có ranh giới. Hãy dùng \\p{L} với cờ u và tự viết ranh giới.</p></details>
<details><summary>Hai người gõ cùng một tên mà cơ sở dữ liệu có hai dòng. Bạn kiểm gì trước?</summary><p>Xem có phải một bên là NFC, một bên là NFD. So độ dài, rồi chuẩn hóa ngay lúc nhận dữ liệu.</p></details>
<details><summary>Tìm không dấu ra được "phòng" mà không ra "đặt". Thiếu dòng nào?</summary><p>Dòng đổi đ thành d. Bỏ dấu không đụng tới chữ đ.</p></details>

<h3>Đọc tiếp</h3>
<p>Nếu bạn làm ứng dụng nói chuyện với người dùng bằng hai thứ tiếng, xem <a href="/courses/llm-apps/learn?lessonSlug=llm-2-1-system-prompt" target="_blank" rel="noopener">LLM Apps 2.1</a>.</p>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-3-4-tieng-anh" target="_blank" rel="noopener"><span class="lc-ico">📖</span><span class="lc-body"><span class="lc-title">Bài 3.4: Đọc tài liệu tiếng Anh</span><span class="lc-sub">Làm việc với tài liệu tiếng Anh</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">Bài 1.2: Bộ nhớ dự án</span><span class="lc-sub">Chỗ nên ghi quy ước ngôn ngữ</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Giao việc bằng thứ tiếng mà bạn nói được chính xác. Mã, commit và chữ trên màn hình, mỗi thứ chọn cố định một ngôn ngữ.</li>
<li>Giữ một bảng thuật ngữ và kiểm bằng lệnh.</li>
<li>Với chữ tiếng Việt: chuẩn hóa về NFC, tránh <code>\\b</code> và <code>\\w</code> để trần, xử lý riêng chữ <code>đ</code>, và giải mã UTF-8 khi đã đủ byte.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, JDK 21.0.9, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
  ],
};
