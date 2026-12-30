/**
 * Chương 4 — Agent ngoài cửa sổ chat (khoá ai-coding): gọi từ dòng lệnh và SDK, chạy trong script và CI, đòi kết quả có cấu trúc, hạn mức và bàn giao.
 * Mọi kết quả node/npm/git/actionlint chạy THẬT ngày 27/12/2026 trên bản lab datlich-tang của bài 2.1 (macOS, Node 22.23.3, git 2.51.1, actionlint 1.7.12).
 * KHÔNG gọi mô hình AI nào, không khoá API: agent-gia.mjs và agent-dong.mjs là chương trình giả, bài có nói rõ. Đoạn SDK và workflow GitHub chưa chạy, bài cũng ghi như vậy.
 * Cờ lệnh, sự kiện, tên input của action, lệnh xem hạn mức: tra trang chính thức ngày 27/12/2026, link nằm trong từng bài.
 */
import G04_1 from './giang/aic-04-1.mjs';
import G04_2 from './giang/aic-04-2.mjs';
import G04_3 from './giang/aic-04-3.mjs';
import G04_4 from './giang/aic-04-4.mjs';

export default {
  lessons: [
    {
      title: "4.1 — Agents through the CLI and SDK — when the chat window is not enough (building AI features → LLM Apps)|||4.1 — Agent qua CLI và SDK: khi nào cửa sổ chat không đủ (xây tính năng AI → khoá LLM Apps)",
      slug: 'ai-4-1-api-dau-tien',
      type: 'LESSON',
      isFreePreview: true,
      description: "Khi nào cần gọi agent viết code từ dòng lệnh hoặc từ chương trình thay cho cửa sổ chat. Dựng một agent giả nói cùng định dạng, viết script giao việc cho từng tệp, và kiểm kết quả đúng cách.",
      content: `
${G04_1}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1</span>
<h2>Calling an agent from a script</h2>
<p class="lead">The chat window is good when you want to talk. It is poor when the same small job must be done for 30 files, or every night. For that, a coding agent can be started like any other command: input goes in, a result comes out, and your script decides what to do with it.</p>

<h3>Goals</h3>
<ul>
<li>Tell when a script is better than the chat window, and when it is not.</li>
<li>Call an agent from a script, and read its result without being fooled by a "success".</li>
<li>Know the difference between driving a coding agent and building an AI feature.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review" target="_blank" rel="noopener">lesson 2.1</a>). No AI model was called and no key was used. A <strong>fake program</strong> answers in the same format as the real tool. Output is real, 27/12/2026.</p>

<h3>What this course is, and is not</h3>
<p>This course teaches you to <strong>use</strong> AI to write code. Building an app that has AI inside, such as a chatbot for LabFlow, is another course: <a href="/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien" target="_blank" rel="noopener">LLM Apps</a>. Three ideas from there are enough for this chapter:</p>
<ul>
<li>The <strong>API key</strong> stays on the server or in an environment variable. It never goes into front-end code or into Git.</li>
<li>A <strong>system prompt</strong> is the standing instruction that is sent before your message.</li>
<li><strong>Messages</strong> are the whole conversation. It is sent again with every request, because the model remembers nothing by itself.</li>
</ul>

<h3>Chat window or script?</h3>
<table>
<thead><tr><th>Situation</th><th>Better choice</th></tr></thead>
<tbody>
<tr><td>You do not know yet what you want</td><td>Chat</td></tr>
<tr><td>A change you need to watch closely</td><td>Chat, with a ticket</td></tr>
<tr><td>The same small question for many files</td><td>Script</td></tr>
<tr><td>A job at a fixed time, or on every pull request</td><td>Script in CI (<a href="/courses/ai-coding/learn?lessonSlug=ai-4-2-streaming" target="_blank" rel="noopener">lesson 4.2</a>)</td></tr>
<tr><td>A rule that can be written as code: formatting, renaming, counting</td><td><strong>No agent.</strong> Use a linter or a normal script</td></tr>
</tbody>
</table>
<p>The last row saves the most. A regular script costs nothing, gives the same answer every time and does not need checking twice.</p>

<h3>One command, one result</h3>
<p>Claude Code has a mode without a screen:</p>
<pre><code class="language-bash">claude -p "Đọc src/lich.mjs và liệt kê các tên được export" --output-format json --max-turns 5 --allowedTools Read</code></pre>
<p><code>-p</code> means: do this job, print the result, exit. According to the <a href="https://code.claude.com/docs/en/headless" target="_blank" rel="noopener">headless page</a> (read on 27/12/2026):</p>
<ul>
<li><code>--output-format json</code> prints one object with <code>result</code>, <code>session_id</code>, <code>is_error</code> and more.</li>
<li><code>--max-turns</code> stops after that many rounds. There is no limit unless you set one.</li>
<li><code>--allowedTools</code> lists what may be used <strong>without asking</strong>. To remove tools altogether there is <code>--tools</code>.</li>
<li>The exit code is 0 for success and something else for failure.</li>
</ul>
<p>Codex, Gemini and others have a similar mode with other names. Look for "non-interactive" or "headless" in their docs.</p>

<h3>A fake agent to practise with</h3>
<p>So that you can build the script without spending your quota, use this:</p>
<pre><code class="language-javascript"><span class="tok-comment">// CHƯƠNG TRÌNH GIẢ, không có mô hình AI. Nó bắt chước cách nói chuyện của</span>
<span class="tok-comment">// &#96;claude -p "&lt;việc&gt;" --output-format json&#96;: nhận việc, in MỘT đối tượng JSON, đặt mã thoát.</span>
import { readFileSync } from 'node:fs';
const viec = process.argv[process.argv.indexOf('-p') + 1];
const tep = viec.match(/src\\/[\\w-]+\\.mjs/)?.[0];
const ra = (o, ma = 0) =&gt; { console.log(JSON.stringify({ type: 'result', session_id: 'gia-0001', ...o })); process.exit(ma); };
if (!tep) ra({ subtype: 'error_during_execution', is_error: true, errors: ['việc không nhắc tới tệp nào'] }, 1);
if (process.env.HET_LUOT === tep) ra({ subtype: 'success', is_error: true, result: 'API Error: 429 rate limit' }, 1);
const ham = [...readFileSync(tep, 'utf8').matchAll(/^export (?:function|const|class) (\\w+)/gm)].map((m) =&gt; m[1]);
ra({ subtype: 'success', is_error: false, num_turns: 2, result: tep + ' xuất ra: ' + ham.join(', ') });</code></pre>
<p>It is a small search, not AI. What matters is its shape: it takes <code>-p</code>, prints JSON, and sets an exit code like the real one.</p>
<div class="out">$ node agent-gia.mjs -p "Đọc src/lich.mjs" --output-format json
{"type":"result","session_id":"gia-0001","subtype":"success","is_error":false,"num_turns":2,"result":"src/lich.mjs xuất ra: TOI_DA_PHUT, trungLich"}</div>

<h3>One job per file</h3>
<p><code>hoi-tung-tep.mjs</code> gives the same small job to every file, each in a <strong>new</strong> session:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Giao cùng một việc nhỏ cho từng tệp, mỗi tệp một phiên mới. Dùng: node hoi-tung-tep.mjs src/*.mjs</span>
import { spawnSync } from 'node:child_process';
const LENH = (process.env.AGENT ?? 'node agent-gia.mjs').split(' ');
const CHO = ['--output-format', 'json', '--max-turns', '5', '--allowedTools', 'Read'];
let hong = 0;
for (const tep of process.argv.slice(2)) {
  const viec = 'Đọc ' + tep + ' và liệt kê các tên được export, mỗi tên một chữ. Không sửa gì.';
  const kq = spawnSync(LENH[0], [...LENH.slice(1), '-p', viec, ...CHO], { encoding: 'utf8', timeout: 120_000 });
  let tin;
  try { tin = JSON.parse(kq.stdout); } catch { tin = { is_error: true, result: 'không đọc được JSON' }; }
  if (kq.status !== 0 || tin.is_error) { hong++; console.log('HỎNG ' + tep + ': ' + (tin.result ?? tin.subtype)); continue; }
  console.log('ổn   ' + tin.result);
}
console.log(hong + ' tệp hỏng');
process.exitCode = hong ? 1 : 0;</code></pre>
<div class="out">$ node hoi-tung-tep.mjs src/*.mjs
ổn   src/api.mjs xuất ra: server
ổn   src/dich-vu.mjs xuất ra: LoiNghiepVu, kiemGio, datLich
ổn   src/kho.mjs xuất ra: xoaHet, tatCa, timTheoId, them
ổn   src/lich.mjs xuất ra: TOI_DA_PHUT, trungLich
0 tệp hỏng
$ HET_LUOT=src/kho.mjs node hoi-tung-tep.mjs src/*.mjs; echo "mã thoát $?"
ổn   src/api.mjs xuất ra: server
ổn   src/dich-vu.mjs xuất ra: LoiNghiepVu, kiemGio, datLich
HỎNG src/kho.mjs: API Error: 429 rate limit
ổn   src/lich.mjs xuất ra: TOI_DA_PHUT, trungLich
1 tệp hỏng
mã thoát 1</div>
<p>Read the script for these decisions:</p>
<ul>
<li><strong>A new session per file.</strong> The files do not influence each other, and one failure does not spoil the rest.</li>
<li><strong>An array of arguments, not one long string.</strong> <code>spawnSync</code> with an array does not go through the shell, so a file name with spaces or a <code>;</code> cannot become a command.</li>
<li><strong>A time limit</strong> of two minutes for each file.</li>
<li><strong>Three checks before trusting a result:</strong> the exit code, whether the JSON can be read, and <code>is_error</code>.</li>
</ul>
<p>The second run shows why the third check exists. The fake was told to hit a rate limit at <code>kho.mjs</code>. In the real tool this case can return <code>subtype: "success"</code> together with <code>is_error: true</code>, as the documentation says. A script that only looks for the word "success" would accept an error message as an answer.</p>
<p>To use the real agent you change one variable: <code>AGENT=claude node hoi-tung-tep.mjs src/*.mjs</code>. I did not run that. Try it on <strong>one</strong> file first and look at your usage before you run it on thirty.</p>

<h3>The SDK: the same agent as a library</h3>
<p>When a script becomes a program, starting processes and reading text is clumsy. The Agent SDK offers the same agent as a function. This example is adapted from the <a href="https://code.claude.com/docs/en/agent-sdk/quickstart" target="_blank" rel="noopener">quickstart</a>; it was <strong>not run</strong> here, because it needs a package and a key:</p>
<pre><code class="language-javascript">import { query } from '@anthropic-ai/claude-agent-sdk';

for await (const tin of query({
  prompt: 'Đọc src/lich.mjs và giải thích luật trùng giờ',
  options: { tools: ['Read'], allowedTools: ['Read'], maxTurns: 5 },
})) {
  if (tin.type === 'result') console.log(tin.subtype, tin.is_error, tin.result);
}</code></pre>
<p>The key is read from the environment variable <code>ANTHROPIC_API_KEY</code>. The page notes that a <code>.env</code> file is not loaded for you. Start with the command line. Move to the SDK only when you need to react to each step inside your own program.</p>

<h3>Where it runs matters</h3>
<p>An agent started by <code>-p</code> does not ask you anything, because nobody is watching. So:</p>
<ul>
<li>Run it on a <strong>clean</strong> Git state, in its own worktree if it may edit.</li>
<li>Give it the smallest set of tools. The job above only needs <code>Read</code>.</li>
<li>Do not run it in a repo you have just cloned from a stranger. The page says that <code>-p</code> runs the hooks of the project and connects its MCP servers without a question, unless you use <code>--bare</code>.</li>
</ul>

<h3>Common mistakes</h3>
<ul>
<li><strong>Using an agent for something <code>grep</code> can do.</strong> The names of exports are such a case: a real project should use a script. Here it is only a small example.</li>
<li><strong>Trusting <code>result</code> without looking at <code>is_error</code>.</strong></li>
<li><strong>One huge session for 30 files.</strong> The later answers get worse and the cost grows. <a href="/courses/ai-coding/learn?lessonSlug=ai-4-4-loi-gioi-han" target="_blank" rel="noopener">Lesson 4.4</a> shows the numbers.</li>
<li><strong>Pasting a key into the script.</strong> Use an environment variable.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Make the fake agent print something that is not JSON when a file is empty. Does <code>hoi-tung-tep.mjs</code> survive?</li>
<li>Add one retry for a failed file, after waiting two seconds. Not more than one. Hint: <code>await new Promise((x) =&gt; setTimeout(x, 2000))</code>.</li>
<li>Write the results into <code>ket-qua.json</code>, with the file name as key, and skip files that already have a good result. Now you can stop and continue later.</li>
<li>For LabFlow, write down two jobs that you repeat. For each, decide: linter, plain script, or agent. Give one reason.</li>
</ol>

<h3>Self-check</h3>
<details><summary>The JSON says subtype "success". May you use the result?</summary><p>Only if the exit code is 0 and is_error is false. An API error can come with the word success.</p></details>
<details><summary>Why a new session for every file?</summary><p>No mixing between files, a small context, and a failure stays with one file.</p></details>
<details><summary>You want LabFlow users to ask questions about free rooms. Is it this lesson?</summary><p>No. That is an AI feature in a product. See LLM Apps.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 0.1</span><span class="lc-sub">Call a model from your own app</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-4-2-streaming" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">Lesson 4.2: Scripts and CI</span><span class="lc-sub">Follow the progress and guard the result</span></span></a>

<h3>Summary</h3>
<ul>
<li>Use a script for small, repeated, checkable jobs. If a rule can be code, write code.</li>
<li>One job, one session, a limit on turns, the fewest tools.</li>
<li>Trust a result after three checks: exit code, valid JSON, <code>is_error</code>.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1</span>
<h2>Gọi agent từ một script</h2>
<p class="lead">Cửa sổ chat rất hợp khi bạn muốn trao đổi. Nó không hợp khi cùng một việc nhỏ phải làm cho 30 tệp, hoặc phải làm mỗi đêm. Lúc đó, agent viết code có thể được gọi như mọi lệnh khác: đưa đầu vào, nhận kết quả, và script của bạn quyết làm gì tiếp.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Biết khi nào script hợp hơn cửa sổ chat, và khi nào thì không.</li>
<li>Gọi agent từ một script, và đọc kết quả mà không bị chữ "success" đánh lừa.</li>
<li>Phân biệt việc điều khiển agent viết code với việc xây một tính năng AI.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review" target="_blank" rel="noopener">bài 2.1</a>). Bài không gọi mô hình AI nào và không dùng khóa nào. Một <strong>chương trình giả</strong> trả lời theo đúng định dạng của công cụ thật. Kết quả lệnh là chạy thật, ngày 27/12/2026.</p>

<h3>Khóa này dạy gì và không dạy gì</h3>
<p>Khóa này dạy bạn <strong>dùng</strong> AI để viết code. Xây một ứng dụng có AI bên trong, ví dụ chatbot cho LabFlow, là khóa khác: <a href="/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien" target="_blank" rel="noopener">LLM Apps</a>. Chỉ cần ba ý từ đó là đủ cho chương này:</p>
<ul>
<li><strong>Khóa API</strong> nằm ở máy chủ hoặc trong biến môi trường. Không bao giờ để trong mã giao diện hay trong Git.</li>
<li><strong>System prompt</strong> là lời dặn cố định được gửi trước tin nhắn của bạn.</li>
<li><strong>Messages</strong> là toàn bộ cuộc trò chuyện. Lần nào hỏi cũng gửi lại hết, vì bản thân mô hình không nhớ gì.</li>
</ul>

<h3>Cửa sổ chat hay script?</h3>
<table>
<thead><tr><th>Tình huống</th><th>Nên chọn</th></tr></thead>
<tbody>
<tr><td>Bạn chưa rõ mình muốn gì</td><td>Chat</td></tr>
<tr><td>Một thay đổi cần theo dõi sát</td><td>Chat, kèm một phiếu</td></tr>
<tr><td>Cùng một câu hỏi nhỏ cho nhiều tệp</td><td>Script</td></tr>
<tr><td>Việc chạy theo giờ, hoặc chạy ở mỗi pull request</td><td>Script trong CI (<a href="/courses/ai-coding/learn?lessonSlug=ai-4-2-streaming" target="_blank" rel="noopener">bài 4.2</a>)</td></tr>
<tr><td>Luật viết được thành mã: định dạng, đổi tên, đếm</td><td><strong>Không cần agent.</strong> Dùng linter hoặc script thường</td></tr>
</tbody>
</table>
<p>Dòng cuối giúp tiết kiệm nhiều nhất. Script thường không tốn gì, lần nào cũng ra cùng một kết quả và không cần kiểm hai lần.</p>

<h3>Một lệnh, một kết quả</h3>
<p>Claude Code có chế độ không giao diện:</p>
<pre><code class="language-bash">claude -p "Đọc src/lich.mjs và liệt kê các tên được export" --output-format json --max-turns 5 --allowedTools Read</code></pre>
<p><code>-p</code> nghĩa là: làm việc này, in kết quả, rồi thoát. Theo <a href="https://code.claude.com/docs/en/headless" target="_blank" rel="noopener">trang headless</a> (đọc ngày 27/12/2026):</p>
<ul>
<li><code>--output-format json</code> in một đối tượng có <code>result</code>, <code>session_id</code>, <code>is_error</code> và vài trường khác.</li>
<li><code>--max-turns</code> dừng sau chừng đó vòng. Bạn không đặt thì không có giới hạn.</li>
<li><code>--allowedTools</code> liệt kê thứ được dùng <strong>mà không cần hỏi</strong>. Muốn bỏ hẳn công cụ thì có <code>--tools</code>.</li>
<li>Mã thoát là 0 khi thành công, khác 0 khi hỏng.</li>
</ul>
<p>Codex, Gemini và các công cụ khác có chế độ tương tự với tên khác. Hãy tìm chữ "non-interactive" hoặc "headless" trong tài liệu của chúng.</p>

<h3>Một agent giả để tập</h3>
<p>Để dựng script mà không tốn hạn mức, hãy dùng chương trình này:</p>
<pre><code class="language-javascript"><span class="tok-comment">// CHƯƠNG TRÌNH GIẢ, không có mô hình AI. Nó bắt chước cách nói chuyện của</span>
<span class="tok-comment">// &#96;claude -p "&lt;việc&gt;" --output-format json&#96;: nhận việc, in MỘT đối tượng JSON, đặt mã thoát.</span>
import { readFileSync } from 'node:fs';
const viec = process.argv[process.argv.indexOf('-p') + 1];
const tep = viec.match(/src\\/[\\w-]+\\.mjs/)?.[0];
const ra = (o, ma = 0) =&gt; { console.log(JSON.stringify({ type: 'result', session_id: 'gia-0001', ...o })); process.exit(ma); };
if (!tep) ra({ subtype: 'error_during_execution', is_error: true, errors: ['việc không nhắc tới tệp nào'] }, 1);
if (process.env.HET_LUOT === tep) ra({ subtype: 'success', is_error: true, result: 'API Error: 429 rate limit' }, 1);
const ham = [...readFileSync(tep, 'utf8').matchAll(/^export (?:function|const|class) (\\w+)/gm)].map((m) =&gt; m[1]);
ra({ subtype: 'success', is_error: false, num_turns: 2, result: tep + ' xuất ra: ' + ham.join(', ') });</code></pre>
<p>Nó chỉ là một phép tìm chữ, không phải AI. Điều cần là hình dạng: nó nhận <code>-p</code>, in JSON, và đặt mã thoát giống công cụ thật.</p>
<div class="out">$ node agent-gia.mjs -p "Đọc src/lich.mjs" --output-format json
{"type":"result","session_id":"gia-0001","subtype":"success","is_error":false,"num_turns":2,"result":"src/lich.mjs xuất ra: TOI_DA_PHUT, trungLich"}</div>

<h3>Mỗi tệp một việc</h3>
<p><code>hoi-tung-tep.mjs</code> giao cùng một việc nhỏ cho từng tệp, mỗi tệp một phiên <strong>mới</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Giao cùng một việc nhỏ cho từng tệp, mỗi tệp một phiên mới. Dùng: node hoi-tung-tep.mjs src/*.mjs</span>
import { spawnSync } from 'node:child_process';
const LENH = (process.env.AGENT ?? 'node agent-gia.mjs').split(' ');
const CHO = ['--output-format', 'json', '--max-turns', '5', '--allowedTools', 'Read'];
let hong = 0;
for (const tep of process.argv.slice(2)) {
  const viec = 'Đọc ' + tep + ' và liệt kê các tên được export, mỗi tên một chữ. Không sửa gì.';
  const kq = spawnSync(LENH[0], [...LENH.slice(1), '-p', viec, ...CHO], { encoding: 'utf8', timeout: 120_000 });
  let tin;
  try { tin = JSON.parse(kq.stdout); } catch { tin = { is_error: true, result: 'không đọc được JSON' }; }
  if (kq.status !== 0 || tin.is_error) { hong++; console.log('HỎNG ' + tep + ': ' + (tin.result ?? tin.subtype)); continue; }
  console.log('ổn   ' + tin.result);
}
console.log(hong + ' tệp hỏng');
process.exitCode = hong ? 1 : 0;</code></pre>
<div class="out">$ node hoi-tung-tep.mjs src/*.mjs
ổn   src/api.mjs xuất ra: server
ổn   src/dich-vu.mjs xuất ra: LoiNghiepVu, kiemGio, datLich
ổn   src/kho.mjs xuất ra: xoaHet, tatCa, timTheoId, them
ổn   src/lich.mjs xuất ra: TOI_DA_PHUT, trungLich
0 tệp hỏng
$ HET_LUOT=src/kho.mjs node hoi-tung-tep.mjs src/*.mjs; echo "mã thoát $?"
ổn   src/api.mjs xuất ra: server
ổn   src/dich-vu.mjs xuất ra: LoiNghiepVu, kiemGio, datLich
HỎNG src/kho.mjs: API Error: 429 rate limit
ổn   src/lich.mjs xuất ra: TOI_DA_PHUT, trungLich
1 tệp hỏng
mã thoát 1</div>
<p>Hãy đọc script để thấy các quyết định này:</p>
<ul>
<li><strong>Mỗi tệp một phiên mới.</strong> Các tệp không ảnh hưởng nhau, và một chỗ hỏng không làm hỏng phần còn lại.</li>
<li><strong>Dùng mảng tham số, không ghép thành một chuỗi dài.</strong> <code>spawnSync</code> với mảng không đi qua shell, nên tên tệp có dấu cách hoặc dấu <code>;</code> không thể biến thành lệnh.</li>
<li><strong>Có hạn giờ</strong>, hai phút cho mỗi tệp.</li>
<li><strong>Ba phép kiểm trước khi tin kết quả:</strong> mã thoát, JSON có đọc được không, và <code>is_error</code>.</li>
</ul>
<p>Lần chạy thứ hai cho thấy vì sao cần phép kiểm thứ ba. Agent giả được bảo là gặp giới hạn tốc độ ở <code>kho.mjs</code>. Ở công cụ thật, theo tài liệu, trường hợp này có thể trả về <code>subtype: "success"</code> cùng lúc với <code>is_error: true</code>. Script nào chỉ tìm chữ "success" sẽ nhận một thông báo lỗi làm câu trả lời.</p>
<p>Để dùng agent thật, bạn chỉ đổi một biến: <code>AGENT=claude node hoi-tung-tep.mjs src/*.mjs</code>. Tôi chưa chạy lệnh đó. Hãy thử với <strong>một</strong> tệp trước và xem mức dùng, rồi mới chạy cho ba mươi tệp.</p>

<h3>SDK: vẫn agent đó, ở dạng thư viện</h3>
<p>Khi script lớn thành chương trình, việc mở tiến trình rồi đọc chữ trở nên vụng về. Agent SDK đưa chính agent đó ra thành một hàm. Ví dụ này viết theo trang <a href="https://code.claude.com/docs/en/agent-sdk/quickstart" target="_blank" rel="noopener">quickstart</a>, và <strong>chưa được chạy</strong> ở đây vì cần cài gói và cần khóa:</p>
<pre><code class="language-javascript">import { query } from '@anthropic-ai/claude-agent-sdk';

for await (const tin of query({
  prompt: 'Đọc src/lich.mjs và giải thích luật trùng giờ',
  options: { tools: ['Read'], allowedTools: ['Read'], maxTurns: 5 },
})) {
  if (tin.type === 'result') console.log(tin.subtype, tin.is_error, tin.result);
}</code></pre>
<p>Khóa được đọc từ biến môi trường <code>ANTHROPIC_API_KEY</code>. Trang này lưu ý rằng tệp <code>.env</code> không được nạp hộ bạn. Hãy bắt đầu bằng dòng lệnh. Chỉ chuyển sang SDK khi chương trình của bạn cần phản ứng với từng bước.</p>

<h3>Chạy ở đâu cũng quan trọng</h3>
<p>Agent mở bằng <code>-p</code> không hỏi bạn điều gì, vì không có ai ngồi xem. Vậy nên:</p>
<ul>
<li>Chạy khi Git đang <strong>sạch</strong>, và trong một worktree riêng nếu nó được phép sửa.</li>
<li>Đưa cho nó ít công cụ nhất. Việc ở trên chỉ cần <code>Read</code>.</li>
<li>Đừng chạy trong một repo vừa kéo về của người lạ. Trang tài liệu nói <code>-p</code> chạy các hook của dự án và nối các MCP server của nó mà không hỏi, trừ khi bạn dùng <code>--bare</code>.</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Dùng agent cho việc mà <code>grep</code> làm được.</strong> Liệt kê tên export chính là loại việc đó: dự án thật nên dùng script. Ở đây nó chỉ là ví dụ nhỏ.</li>
<li><strong>Tin <code>result</code> mà không nhìn <code>is_error</code>.</strong></li>
<li><strong>Một phiên khổng lồ cho 30 tệp.</strong> Câu trả lời về sau kém dần và chi phí tăng. <a href="/courses/ai-coding/learn?lessonSlug=ai-4-4-loi-gioi-han" target="_blank" rel="noopener">Bài 4.4</a> có con số.</li>
<li><strong>Dán khóa vào script.</strong> Hãy dùng biến môi trường.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Cho agent giả in ra thứ không phải JSON khi gặp tệp rỗng. <code>hoi-tung-tep.mjs</code> có chịu được không?</li>
<li>Thêm một lần thử lại cho tệp bị hỏng, sau khi chờ hai giây. Chỉ một lần thôi. Gợi ý: <code>await new Promise((x) =&gt; setTimeout(x, 2000))</code>.</li>
<li>Ghi kết quả vào <code>ket-qua.json</code>, lấy tên tệp làm khóa, và bỏ qua tệp đã có kết quả tốt. Giờ bạn có thể dừng rồi làm tiếp sau.</li>
<li>Với LabFlow, ghi ra hai việc bạn hay lặp lại. Với mỗi việc, quyết: linter, script thường, hay agent. Nêu một lý do.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>JSON ghi subtype "success". Được dùng kết quả chưa?</summary><p>Chỉ khi mã thoát là 0 và is_error là false. Lỗi API có thể đi kèm chữ success.</p></details>
<details><summary>Vì sao mỗi tệp một phiên mới?</summary><p>Các tệp không lẫn vào nhau, ngữ cảnh nhỏ, và chỗ hỏng chỉ nằm ở một tệp.</p></details>
<details><summary>Bạn muốn người dùng LabFlow hỏi được phòng nào còn trống. Có phải bài này không?</summary><p>Không. Đó là tính năng AI trong sản phẩm. Xem khóa LLM Apps.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 0.1</span><span class="lc-sub">Gọi mô hình từ ứng dụng của bạn</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-4-2-streaming" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">Bài 4.2: Script và CI</span><span class="lc-sub">Theo dõi tiến trình và gác kết quả</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Dùng script cho việc nhỏ, lặp lại và kiểm được. Luật nào viết được thành mã thì viết mã.</li>
<li>Một việc, một phiên, có giới hạn vòng, ít công cụ nhất.</li>
<li>Tin kết quả sau ba phép kiểm: mã thoát, JSON đọc được, <code>is_error</code>.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "4.2 — Running a coding agent headless: scripts and CI|||4.2 — Chạy agent viết code không giao diện: script và CI",
      slug: 'ai-4-2-streaming',
      type: 'LESSON',
      isFreePreview: true,
      description: "Chạy agent khi không có ai ngồi xem: đọc luồng JSON theo từng dòng để theo dõi, đặt hạn giờ và số vòng, chỉ nhận kết quả khi qua đủ bốn cửa, rồi đưa vào GitHub Actions với quyền nhỏ nhất.",
      content: `
${G04_2}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2</span>
<h2>Running an agent when nobody is watching</h2>
<p class="lead">On your own screen you can press Esc when an agent goes wrong. In a script at night, or in CI, nobody can. So the script has to do what you would have done: watch, stop, and refuse a bad result.</p>

<h3>Goals</h3>
<ul>
<li>Read the line-by-line JSON stream and show progress.</li>
<li>Refuse a result unless it passes four gates: time, status, changed files, tests.</li>
<li>Write a GitHub Actions workflow with small permissions.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code> (6 green tests). No AI model was called. The agent is a <strong>fake program</strong> that prints the same kind of lines as the real one. The workflow was checked with <code>actionlint</code> but <strong>not run</strong> on GitHub. Date: 27/12/2026.</p>

<h3>A stream of lines</h3>
<p>With <code>--output-format json</code> you wait in silence until the end. For a job of several minutes, use the stream:</p>
<pre><code class="language-bash">claude -p "…" --output-format stream-json --verbose --max-turns 8</code></pre>
<p>Each line is one complete JSON object (<a href="https://code.claude.com/docs/en/headless" target="_blank" rel="noopener">Headless</a>). The fake produces the same kinds of line, shortened to the fields we need:</p>
<pre><code class="language-javascript"><span class="tok-comment">// CHƯƠNG TRÌNH GIẢ, không có mô hình AI. In từng dòng JSON theo dạng</span>
<span class="tok-comment">// &#96;claude -p ... --output-format stream-json --verbose&#96;, rút gọn còn các trường bài dùng.</span>
import { appendFileSync } from 'node:fs';
const cho = (ms) =&gt; new Promise((x) =&gt; setTimeout(x, ms));
const kieu = process.env.KIEU ?? 'tot';
const chi = (o) =&gt; process.stdout.write(JSON.stringify(o) + '\\n');
const dung = (name, input) =&gt; chi({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
chi({ type: 'system', subtype: 'init', session_id: 'gia-0002', tools: ['Read', 'Edit', 'Bash'] });
await cho(50); dung('Read', { file_path: 'src/lich.mjs' });
await cho(50); dung('Bash', { command: 'npm test' });
if (kieu === 'treo') await cho(60_000);
if (kieu === 'lan-man') appendFileSync('package.json', '\\n');
<span class="tok-comment">// Một dòng JSON bị chia làm hai lần ghi, như khi dữ liệu đi qua ống dẫn.</span>
const chu = JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'Đã thêm chú thích cho trungLich.' }] } }) + '\\n';
process.stdout.write(chu.slice(0, 60)); await cho(50); process.stdout.write(chu.slice(60));
appendFileSync('src/lich.mjs', '// Hai lịch nối tiếp nhau không tính là trùng.\\n');
if (kieu === 'het-luot') { chi({ type: 'result', subtype: 'error_max_turns', is_error: true, num_turns: 8 }); process.exit(1); }
chi({ type: 'result', subtype: 'success', is_error: false, num_turns: 3, result: 'Xong' });</code></pre>
<div class="out">$ node agent-dong.mjs
{"type":"system","subtype":"init","session_id":"gia-0002","tools":["Read","Edit","Bash"]}
{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Read","input":{"file_path":"src/lich.mjs"}}]}}
{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Bash","input":{"command":"npm test"}}]}}
{"type":"assistant","message":{"content":[{"type":"text","text":"Đã thêm chú thích cho trungLich."}]}}
{"type":"result","subtype":"success","is_error":false,"num_turns":3,"result":"Xong"}</div>
<ul>
<li><code>system</code> / <code>init</code>: the session has started, with the list of tools it has.</li>
<li><code>assistant</code>: text, or a request to use a tool (<code>tool_use</code>). This is your progress display.</li>
<li><code>user</code> (not shown in the fake): the result of a tool, going back to the model.</li>
<li><code>result</code>: the last line. It says how the job ended.</li>
</ul>
<p>One trap: data from another process arrives in <strong>pieces</strong>, not in lines. The fake cuts one line in two on purpose. If you call <code>JSON.parse</code> on every piece, it fails now and then, only on long answers. <code>readline</code> collects pieces until a whole line is there. How a chat app shows text while it arrives is another subject: <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming" target="_blank" rel="noopener">LLM Apps 3.1</a>.</p>

<h3>Four gates</h3>
<pre><code class="language-javascript"><span class="tok-comment">// Chạy agent, in tiến trình, và gác bốn cửa: thời gian, kết quả, tệp bị đổi, test.</span>
<span class="tok-comment">// Dùng: node theo-doi.mjs &lt;tiền tố tệp được sửa&gt;     Biến GIAY đổi hạn giờ.</span>
import { spawn, execSync } from 'node:child_process';
import { createInterface } from 'node:readline';

const DUOC_SUA = process.argv[2] ?? 'src/';
const LENH = (process.env.AGENT ?? 'node agent-dong.mjs').split(' ');
const con = spawn(LENH[0], LENH.slice(1), { stdio: ['ignore', 'pipe', 'inherit'] });
let quaGio = false, cuoi = null;
const hen = setTimeout(() =&gt; { quaGio = true; con.kill('SIGTERM'); }, 1000 * (process.env.GIAY ?? 300));
const xongTienTrinh = new Promise((x) =&gt; con.on('close', x));

for await (const dong of createInterface({ input: con.stdout })) {
  let tin;
  try { tin = JSON.parse(dong); } catch { continue; }
  if (tin.type === 'result') cuoi = tin;
  for (const k of tin.type === 'assistant' ? tin.message.content : []) {
    if (k.type === 'tool_use') console.log('  dùng ' + k.name + ' ' + (k.input.command ?? k.input.file_path ?? ''));
    if (k.type === 'text') console.log('  nói: ' + k.text);
  }
}
const ma = await xongTienTrinh;
clearTimeout(hen);

const dung = (lyDo) =&gt; { console.log('KHÔNG NHẬN: ' + lyDo); process.exit(1); };
if (quaGio) dung('quá giờ, đã dừng agent');
if (!cuoi) dung('không có dòng kết quả, mã thoát ' + ma);
if (cuoi.is_error || ma !== 0) dung('agent báo ' + cuoi.subtype);
const doi = execSync('git status --porcelain', { encoding: 'utf8' }).split('\\n').filter(Boolean).map((d) =&gt; d.slice(3));
const ngoai = doi.filter((t) =&gt; !t.startsWith(DUOC_SUA));
if (ngoai.length) dung('sửa ngoài phạm vi: ' + ngoai.join(', '));
if (!doi.length) dung('không đổi tệp nào');
try { execSync('npm test', { stdio: 'ignore' }); } catch { dung('test đỏ'); }
console.log('NHẬN: ' + doi.join(', ') + ', test xanh. Người đọc diff trước khi gộp.');</code></pre>
<p>Save it as <code>theo-doi.mjs</code> and commit both scripts first, because the third gate looks at everything that is not committed. A normal run:</p>
<div class="out">$ node theo-doi.mjs src/
  dùng Read src/lich.mjs
  dùng Bash npm test
  nói: Đã thêm chú thích cho trungLich.
NHẬN: src/lich.mjs, test xanh. Người đọc diff trước khi gộp.</div>
<p>Now three bad ones. The variable <code>KIEU</code> tells the fake how to misbehave:</p>
<div class="out">$ KIEU=lan-man node theo-doi.mjs src/ | tail -1
KHÔNG NHẬN: sửa ngoài phạm vi: package.json
$ KIEU=het-luot node theo-doi.mjs src/ | tail -1
KHÔNG NHẬN: agent báo error_max_turns
$ KIEU=treo GIAY=2 node theo-doi.mjs src/ | tail -1
KHÔNG NHẬN: quá giờ, đã dừng agent</div>
<ol>
<li><strong>Time.</strong> An agent can hang on a command that waits for input. After the limit the script stops it.</li>
<li><strong>Status.</strong> <code>error_max_turns</code> means it used up its rounds. The work is half done, even if the files look fine.</li>
<li><strong>Changed files.</strong> The job was about <code>src/</code>. It also touched <code>package.json</code>, so the result is refused. This gate catches what tests cannot see.</li>
<li><strong>Tests.</strong> Run by <strong>your</strong> script, not by the agent. A test run inside the session is a claim. This one is evidence.</li>
</ol>
<p>Passing all four still ends with "a person reads the diff". The gates remove the results that are not worth reading. They do not replace the reader.</p>

<h3>Which limits to set</h3>
<table>
<thead><tr><th>Limit</th><th>Flag or place</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Rounds</td><td><code>--max-turns 8</code></td><td>Stops an agent going in circles</td></tr>
<tr><td>Money, with an API key</td><td><code>--max-budget-usd</code></td><td>Stops an expensive loop</td></tr>
<tr><td>Time</td><td>Your script, or <code>timeout-minutes</code> in CI</td><td>Catches a hang</td></tr>
<tr><td>Tools</td><td><code>--allowedTools</code>, <code>--tools</code></td><td>Least power for the job</td></tr>
<tr><td>Questions</td><td><code>--permission-mode dontAsk</code></td><td>Anything not allowed is refused rather than waiting for a person</td></tr>
</tbody>
</table>
<p>Choose the number of rounds by looking at a few real runs, then add a small margin.</p>

<h3>In GitHub Actions</h3>
<p>A useful first job is one that <strong>cannot change code</strong>: writing the description of a pull request.</p>
<pre><code class="language-yaml">name: Mô tả pull request
on:
  pull_request:
    types: [opened]
concurrency:
  group: mo-ta-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true
jobs:
  viet-mo-ta:
    # PR từ fork không nhận được khóa, nên bỏ qua luôn cho rõ.
    if: github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 0
      - uses: anthropics/claude-code-action@v1
        env:
          GH_TOKEN: &#36;{{ github.token }}
        with:
          anthropic_api_key: &#36;{{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            Đọc diff của pull request số &#36;{{ github.event.pull_request.number }}.
            Cập nhật phần mô tả bằng ba mục: Đã đổi gì, Vì sao, Cách kiểm.
            Chỉ viết điều thấy được trong diff. Không biết lý do thì ghi "tác giả bổ sung".
          claude_args: &gt;-
            --max-turns 8
            --allowedTools "Bash(gh pr view *),Bash(gh pr diff *),Bash(gh pr edit *)"</code></pre>
<p><code>actionlint</code> finds no error in this file. The action and its inputs <code>prompt</code>, <code>claude_args</code> and <code>anthropic_api_key</code> are from the <a href="https://code.claude.com/docs/en/github-actions" target="_blank" rel="noopener">official page</a>. Before you use it, note:</p>
<ul>
<li><strong><code>permissions</code></strong> gives read access to the code and write access to pull requests only. If the agent is tricked by text in the diff, it cannot push code.</li>
<li><strong>The key lives in GitHub Secrets.</strong> Pull requests from forks of a public repo do not receive secrets, so the job skips them.</li>
<li><strong><code>concurrency</code></strong> cancels an older run when a new one starts for the same pull request.</li>
<li><strong>Turns, minutes, tools:</strong> three limits, as above.</li>
<li>For real use, pin the action to a commit SHA instead of <code>@v1</code>. The <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim" target="_blank" rel="noopener">GitHub Actions course</a> explains why.</li>
<li>The prompt says what to do when it does not know: write "author to complete". Without that sentence you get invented reasons.</li>
</ul>
<p>The person who opened the pull request is still responsible for the description. Read it and correct it.</p>

<h3>What about fixing lint automatically?</h3>
<p>Order matters here:</p>
<ol>
<li>First let the linter fix what it can: <code>eslint --fix</code>. No agent is needed.</li>
<li>For the rest, an agent may <strong>suggest</strong> a fix on its own branch or as a comment.</li>
<li>Never let it push straight to the main branch.</li>
</ol>
<p>Two facts to know: the docs say that commits made with the default <code>GITHUB_TOKEN</code> do not start other workflows, so your tests may not run on the agent's commit. And an agent that is told "make lint green" may add <code>eslint-disable</code>. Put that in your fourth gate: <code>git diff | grep eslint-disable</code> must be empty.</p>

<h3>Common mistakes</h3>
<ul>
<li><strong>No time limit.</strong> One hanging job uses up the CI minutes of a month.</li>
<li><strong>Tests run only by the agent.</strong></li>
<li><strong>Write permission for everything</strong> because the first run failed on permissions. Add the one permission it named.</li>
<li><strong>Starting it on every push.</strong> Start with <code>opened</code>, or by hand with <code>workflow_dispatch</code>, and watch the cost.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Add a gate to <code>theo-doi.mjs</code>: refuse if the diff is longer than 200 lines. Hint: <code>git diff --numstat</code> gives added and removed lines per file.</li>
<li>Add <code>KIEU=tat-lint</code> to the fake, so that it writes <code>// eslint-disable</code> into a file, and write the gate that catches it.</li>
<li>Print the number of seconds between two lines, so that you can see which step is slow.</li>
<li>In LabFlow, write a workflow that only runs on <code>workflow_dispatch</code> and only has <code>contents: read</code>. Check it with <code>actionlint</code> before pushing.</li>
</ol>

<h3>Self-check</h3>
<details><summary>Why does JSON.parse sometimes fail on the stream although every line is valid?</summary><p>Because data comes in pieces. Collect until the end of the line first.</p></details>
<details><summary>The agent reports success and says the tests pass. Why run them again?</summary><p>The report is a claim. The script needs evidence from its own run on the final files.</p></details>
<details><summary>What is the worst thing the workflow above could do if the agent is tricked?</summary><p>Write a wrong description, and use some quota. It cannot change the code, because it has only read permission.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions" target="_blank" rel="noopener"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Testing · 9.1</span><span class="lc-sub">Running tests in GitHub Actions</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-6-4-an-toan" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">Lesson 6.4: Guardrails</span><span class="lc-sub">Rules, hooks and sandbox</span></span></a>

<h3>Summary</h3>
<ul>
<li>The stream has one JSON object per line. Collect whole lines before parsing.</li>
<li>Four gates before accepting: time, status, changed files, tests run by you.</li>
<li>In CI, start with a job that cannot change code, with the smallest permissions.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, actionlint 1.7.12, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2</span>
<h2>Chạy agent khi không có ai ngồi xem</h2>
<p class="lead">Trên màn hình của mình, bạn bấm Esc được khi agent đi sai hướng. Trong một script chạy đêm, hoặc trong CI, không ai bấm được. Vậy script phải làm thay bạn: theo dõi, dừng lại, và từ chối kết quả xấu.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Đọc luồng JSON theo từng dòng và hiện tiến trình.</li>
<li>Từ chối kết quả nếu chưa qua đủ bốn cửa: thời gian, trạng thái, tệp bị đổi, test.</li>
<li>Viết một workflow GitHub Actions với quyền nhỏ.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code> (6 test xanh). Bài không gọi mô hình AI nào. Agent ở đây là một <strong>chương trình giả</strong> in ra cùng loại dòng như công cụ thật. Workflow đã được kiểm bằng <code>actionlint</code> nhưng <strong>chưa chạy</strong> trên GitHub. Ngày 27/12/2026.</p>

<h3>Một luồng các dòng</h3>
<p>Với <code>--output-format json</code>, bạn chờ trong im lặng tới lúc xong. Việc kéo dài vài phút thì nên dùng luồng:</p>
<pre><code class="language-bash">claude -p "…" --output-format stream-json --verbose --max-turns 8</code></pre>
<p>Mỗi dòng là một đối tượng JSON trọn vẹn (<a href="https://code.claude.com/docs/en/headless" target="_blank" rel="noopener">Headless</a>). Chương trình giả in ra cùng các loại dòng, rút gọn còn những trường ta cần:</p>
<pre><code class="language-javascript"><span class="tok-comment">// CHƯƠNG TRÌNH GIẢ, không có mô hình AI. In từng dòng JSON theo dạng</span>
<span class="tok-comment">// &#96;claude -p ... --output-format stream-json --verbose&#96;, rút gọn còn các trường bài dùng.</span>
import { appendFileSync } from 'node:fs';
const cho = (ms) =&gt; new Promise((x) =&gt; setTimeout(x, ms));
const kieu = process.env.KIEU ?? 'tot';
const chi = (o) =&gt; process.stdout.write(JSON.stringify(o) + '\\n');
const dung = (name, input) =&gt; chi({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
chi({ type: 'system', subtype: 'init', session_id: 'gia-0002', tools: ['Read', 'Edit', 'Bash'] });
await cho(50); dung('Read', { file_path: 'src/lich.mjs' });
await cho(50); dung('Bash', { command: 'npm test' });
if (kieu === 'treo') await cho(60_000);
if (kieu === 'lan-man') appendFileSync('package.json', '\\n');
<span class="tok-comment">// Một dòng JSON bị chia làm hai lần ghi, như khi dữ liệu đi qua ống dẫn.</span>
const chu = JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'Đã thêm chú thích cho trungLich.' }] } }) + '\\n';
process.stdout.write(chu.slice(0, 60)); await cho(50); process.stdout.write(chu.slice(60));
appendFileSync('src/lich.mjs', '// Hai lịch nối tiếp nhau không tính là trùng.\\n');
if (kieu === 'het-luot') { chi({ type: 'result', subtype: 'error_max_turns', is_error: true, num_turns: 8 }); process.exit(1); }
chi({ type: 'result', subtype: 'success', is_error: false, num_turns: 3, result: 'Xong' });</code></pre>
<div class="out">$ node agent-dong.mjs
{"type":"system","subtype":"init","session_id":"gia-0002","tools":["Read","Edit","Bash"]}
{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Read","input":{"file_path":"src/lich.mjs"}}]}}
{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Bash","input":{"command":"npm test"}}]}}
{"type":"assistant","message":{"content":[{"type":"text","text":"Đã thêm chú thích cho trungLich."}]}}
{"type":"result","subtype":"success","is_error":false,"num_turns":3,"result":"Xong"}</div>
<ul>
<li><code>system</code> / <code>init</code>: phiên đã bắt đầu, kèm danh sách công cụ nó có.</li>
<li><code>assistant</code>: chữ, hoặc một yêu cầu dùng công cụ (<code>tool_use</code>). Đây là thứ để hiện tiến trình.</li>
<li><code>user</code> (chương trình giả không in): kết quả của công cụ, gửi ngược lại cho mô hình.</li>
<li><code>result</code>: dòng cuối. Nó cho biết việc kết thúc ra sao.</li>
</ul>
<p>Có một cái bẫy: dữ liệu từ tiến trình khác tới theo <strong>từng khúc</strong>, không theo từng dòng. Chương trình giả cố ý cắt một dòng làm đôi. Nếu gọi <code>JSON.parse</code> trên mỗi khúc, thỉnh thoảng nó hỏng, và chỉ hỏng với câu trả lời dài. <code>readline</code> gom các khúc tới khi đủ một dòng. Còn cách một ứng dụng chat hiện chữ dần dần là chủ đề khác: <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming" target="_blank" rel="noopener">LLM Apps 3.1</a>.</p>

<h3>Bốn cửa</h3>
<pre><code class="language-javascript"><span class="tok-comment">// Chạy agent, in tiến trình, và gác bốn cửa: thời gian, kết quả, tệp bị đổi, test.</span>
<span class="tok-comment">// Dùng: node theo-doi.mjs &lt;tiền tố tệp được sửa&gt;     Biến GIAY đổi hạn giờ.</span>
import { spawn, execSync } from 'node:child_process';
import { createInterface } from 'node:readline';

const DUOC_SUA = process.argv[2] ?? 'src/';
const LENH = (process.env.AGENT ?? 'node agent-dong.mjs').split(' ');
const con = spawn(LENH[0], LENH.slice(1), { stdio: ['ignore', 'pipe', 'inherit'] });
let quaGio = false, cuoi = null;
const hen = setTimeout(() =&gt; { quaGio = true; con.kill('SIGTERM'); }, 1000 * (process.env.GIAY ?? 300));
const xongTienTrinh = new Promise((x) =&gt; con.on('close', x));

for await (const dong of createInterface({ input: con.stdout })) {
  let tin;
  try { tin = JSON.parse(dong); } catch { continue; }
  if (tin.type === 'result') cuoi = tin;
  for (const k of tin.type === 'assistant' ? tin.message.content : []) {
    if (k.type === 'tool_use') console.log('  dùng ' + k.name + ' ' + (k.input.command ?? k.input.file_path ?? ''));
    if (k.type === 'text') console.log('  nói: ' + k.text);
  }
}
const ma = await xongTienTrinh;
clearTimeout(hen);

const dung = (lyDo) =&gt; { console.log('KHÔNG NHẬN: ' + lyDo); process.exit(1); };
if (quaGio) dung('quá giờ, đã dừng agent');
if (!cuoi) dung('không có dòng kết quả, mã thoát ' + ma);
if (cuoi.is_error || ma !== 0) dung('agent báo ' + cuoi.subtype);
const doi = execSync('git status --porcelain', { encoding: 'utf8' }).split('\\n').filter(Boolean).map((d) =&gt; d.slice(3));
const ngoai = doi.filter((t) =&gt; !t.startsWith(DUOC_SUA));
if (ngoai.length) dung('sửa ngoài phạm vi: ' + ngoai.join(', '));
if (!doi.length) dung('không đổi tệp nào');
try { execSync('npm test', { stdio: 'ignore' }); } catch { dung('test đỏ'); }
console.log('NHẬN: ' + doi.join(', ') + ', test xanh. Người đọc diff trước khi gộp.');</code></pre>
<p>Lưu thành <code>theo-doi.mjs</code> và commit cả hai script trước, vì cửa thứ ba xem mọi thứ chưa commit. Một lần chạy bình thường:</p>
<div class="out">$ node theo-doi.mjs src/
  dùng Read src/lich.mjs
  dùng Bash npm test
  nói: Đã thêm chú thích cho trungLich.
NHẬN: src/lich.mjs, test xanh. Người đọc diff trước khi gộp.</div>
<p>Giờ tới ba lần hỏng. Biến <code>KIEU</code> bảo chương trình giả hư theo kiểu nào:</p>
<div class="out">$ KIEU=lan-man node theo-doi.mjs src/ | tail -1
KHÔNG NHẬN: sửa ngoài phạm vi: package.json
$ KIEU=het-luot node theo-doi.mjs src/ | tail -1
KHÔNG NHẬN: agent báo error_max_turns
$ KIEU=treo GIAY=2 node theo-doi.mjs src/ | tail -1
KHÔNG NHẬN: quá giờ, đã dừng agent</div>
<ol>
<li><strong>Thời gian.</strong> Agent có thể treo ở một lệnh đang chờ nhập liệu. Hết hạn thì script dừng nó.</li>
<li><strong>Trạng thái.</strong> <code>error_max_turns</code> nghĩa là nó dùng hết số vòng. Việc mới xong một nửa, dù nhìn tệp có vẻ ổn.</li>
<li><strong>Tệp bị đổi.</strong> Việc này chỉ nói về <code>src/</code>. Nó đụng cả <code>package.json</code> nên kết quả bị từ chối. Cửa này bắt được thứ mà test không thấy.</li>
<li><strong>Test.</strong> Do script <strong>của bạn</strong> chạy, không phải do agent. Test chạy trong phiên của agent là một lời khẳng định. Lần chạy này mới là bằng chứng.</li>
</ol>
<p>Qua đủ bốn cửa thì vẫn kết thúc bằng câu "người đọc diff". Các cửa loại bỏ những kết quả không đáng đọc. Chúng không thay người đọc.</p>

<h3>Đặt giới hạn nào</h3>
<table>
<thead><tr><th>Giới hạn</th><th>Cờ hoặc chỗ đặt</th><th>Để làm gì</th></tr></thead>
<tbody>
<tr><td>Số vòng</td><td><code>--max-turns 8</code></td><td>Dừng agent đi lòng vòng</td></tr>
<tr><td>Tiền, khi dùng khóa API</td><td><code>--max-budget-usd</code></td><td>Dừng một vòng lặp đắt đỏ</td></tr>
<tr><td>Thời gian</td><td>Script của bạn, hoặc <code>timeout-minutes</code> trong CI</td><td>Bắt trường hợp bị treo</td></tr>
<tr><td>Công cụ</td><td><code>--allowedTools</code>, <code>--tools</code></td><td>Ít quyền nhất đủ cho việc</td></tr>
<tr><td>Câu hỏi</td><td><code>--permission-mode dontAsk</code></td><td>Thứ gì chưa được phép thì bị từ chối, không ngồi chờ người</td></tr>
</tbody>
</table>
<p>Chọn số vòng bằng cách xem vài lần chạy thật, rồi cộng thêm một ít.</p>

<h3>Trong GitHub Actions</h3>
<p>Việc đầu tiên nên làm là một việc <strong>không đổi được mã</strong>: viết mô tả cho pull request.</p>
<pre><code class="language-yaml">name: Mô tả pull request
on:
  pull_request:
    types: [opened]
concurrency:
  group: mo-ta-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true
jobs:
  viet-mo-ta:
    # PR từ fork không nhận được khóa, nên bỏ qua luôn cho rõ.
    if: github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 0
      - uses: anthropics/claude-code-action@v1
        env:
          GH_TOKEN: &#36;{{ github.token }}
        with:
          anthropic_api_key: &#36;{{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            Đọc diff của pull request số &#36;{{ github.event.pull_request.number }}.
            Cập nhật phần mô tả bằng ba mục: Đã đổi gì, Vì sao, Cách kiểm.
            Chỉ viết điều thấy được trong diff. Không biết lý do thì ghi "tác giả bổ sung".
          claude_args: &gt;-
            --max-turns 8
            --allowedTools "Bash(gh pr view *),Bash(gh pr diff *),Bash(gh pr edit *)"</code></pre>
<p><code>actionlint</code> không thấy lỗi nào trong tệp này. Action cùng các input <code>prompt</code>, <code>claude_args</code>, <code>anthropic_api_key</code> lấy từ <a href="https://code.claude.com/docs/en/github-actions" target="_blank" rel="noopener">trang chính thức</a>. Trước khi dùng, hãy để ý:</p>
<ul>
<li><strong><code>permissions</code></strong> chỉ cho đọc mã và ghi vào pull request. Nếu agent bị chữ trong diff đánh lừa, nó cũng không đẩy mã lên được.</li>
<li><strong>Khóa nằm trong GitHub Secrets.</strong> Pull request từ fork của repo công khai không nhận được secret, nên job bỏ qua chúng.</li>
<li><strong><code>concurrency</code></strong> hủy lượt chạy cũ khi có lượt mới cho cùng pull request.</li>
<li><strong>Số vòng, số phút, công cụ:</strong> ba giới hạn như ở trên.</li>
<li>Khi dùng thật, hãy ghim action vào một commit SHA thay cho <code>@v1</code>. <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim" target="_blank" rel="noopener">Khóa GitHub Actions</a> giải thích vì sao.</li>
<li>Prompt nói rõ phải làm gì khi không biết: ghi "tác giả bổ sung". Thiếu câu đó, bạn sẽ nhận được những lý do bịa.</li>
</ul>
<p>Người mở pull request vẫn chịu trách nhiệm về phần mô tả. Hãy đọc và sửa lại.</p>

<h3>Còn tự động sửa lint thì sao?</h3>
<p>Ở đây thứ tự rất quan trọng:</p>
<ol>
<li>Trước hết để linter tự sửa phần nó sửa được: <code>eslint --fix</code>. Không cần agent.</li>
<li>Phần còn lại, agent có thể <strong>đề xuất</strong> trên một nhánh riêng hoặc trong bình luận.</li>
<li>Không bao giờ để nó đẩy thẳng lên nhánh chính.</li>
</ol>
<p>Có hai điều nên biết. Tài liệu nói commit tạo bằng <code>GITHUB_TOKEN</code> mặc định không kích hoạt workflow khác, nên test của bạn có thể không chạy trên commit của agent. Và một agent được bảo "làm cho lint xanh" có thể thêm <code>eslint-disable</code>. Hãy đưa điều này vào cửa kiểm: <code>git diff | grep eslint-disable</code> phải rỗng.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Không đặt hạn giờ.</strong> Một job bị treo có thể ngốn hết số phút CI của cả tháng.</li>
<li><strong>Chỉ có agent chạy test.</strong></li>
<li><strong>Cấp quyền ghi cho mọi thứ</strong> vì lần đầu hỏng do thiếu quyền. Hãy thêm đúng một quyền mà nó báo thiếu.</li>
<li><strong>Chạy ở mỗi lần push.</strong> Hãy bắt đầu với <code>opened</code>, hoặc bấm tay bằng <code>workflow_dispatch</code>, và theo dõi chi phí.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Thêm một cửa vào <code>theo-doi.mjs</code>: từ chối nếu diff dài hơn 200 dòng. Gợi ý: <code>git diff --numstat</code> cho số dòng thêm và bớt của từng tệp.</li>
<li>Thêm <code>KIEU=tat-lint</code> vào chương trình giả để nó ghi <code>// eslint-disable</code> vào một tệp, rồi viết cửa bắt được nó.</li>
<li>In số giây giữa hai dòng, để thấy bước nào chậm.</li>
<li>Trong LabFlow, viết một workflow chỉ chạy bằng <code>workflow_dispatch</code> và chỉ có <code>contents: read</code>. Kiểm bằng <code>actionlint</code> trước khi đẩy.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Vì sao JSON.parse đôi lúc hỏng dù dòng nào cũng hợp lệ?</summary><p>Vì dữ liệu tới theo từng khúc. Phải gom tới hết dòng rồi mới đọc.</p></details>
<details><summary>Agent báo thành công và nói test đã xanh. Sao còn chạy lại?</summary><p>Lời báo là một khẳng định. Script cần bằng chứng từ lần chạy của chính nó trên các tệp cuối cùng.</p></details>
<details><summary>Nếu agent bị đánh lừa, workflow ở trên gây ra được điều tệ nhất là gì?</summary><p>Viết sai phần mô tả và tốn một ít hạn mức. Nó không đổi được mã vì chỉ có quyền đọc.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions" target="_blank" rel="noopener"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Kiểm thử · 9.1</span><span class="lc-sub">Chạy test trong GitHub Actions</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-6-4-an-toan" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">Bài 6.4: Rào chắn</span><span class="lc-sub">Luật, hook và hộp cát</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Luồng có mỗi dòng một đối tượng JSON. Gom đủ dòng rồi mới đọc.</li>
<li>Bốn cửa trước khi nhận: thời gian, trạng thái, tệp bị đổi, test do bạn chạy.</li>
<li>Trong CI, hãy bắt đầu bằng một việc không đổi được mã, với quyền nhỏ nhất.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, actionlint 1.7.12, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "4.3 — Asking for structured results: patches, checklists and JSON reports|||4.3 — Đòi kết quả có cấu trúc: bản vá, checklist và báo cáo JSON",
      slug: 'ai-4-3-cau-truc',
      type: 'LESSON',
      isFreePreview: true,
      description: "Đòi agent trả về thứ máy kiểm được: bản vá thay cho văn xuôi, báo cáo JSON có tệp, dòng và lời trích. Viết hai script nhận kết quả, bắt bản vá không áp được, bản vá làm đỏ test và lời trích bịa.",
      content: `
${G04_3}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3</span>
<h2>Asking for results a machine can check</h2>
<p class="lead">"I fixed the function, here is the new version…" You copy it, paste it, and one line is lost. An answer in prose must be read by eye. An answer with a fixed shape can be checked by a command first, and you read only what survives.</p>

<h3>Goals</h3>
<ul>
<li>Ask for a patch instead of prose, and test it before it touches your files.</li>
<li>Ask for a review as JSON, and check that every quotation is real.</li>
<li>Know what a fixed shape can prove and what it cannot.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code> (6 green tests). No AI model was called. The patches and the report are <strong>illustrations</strong> typed by the author, with typical faults. The output is real, 27/12/2026.</p>

<h3>Three shapes worth asking for</h3>
<table>
<thead><tr><th>You want</th><th>Ask for</th><th>Checked by</th></tr></thead>
<tbody>
<tr><td>A code change, when the agent cannot edit your files</td><td>A <strong>patch</strong> (unified diff)</td><td><code>git apply --check</code>, then the tests</td></tr>
<tr><td>Findings for a script or a table</td><td><strong>JSON</strong> with fixed fields</td><td>A validator, then the quotations</td></tr>
<tr><td>Something a person will tick off</td><td>A <strong>checklist</strong> with a command per line</td><td>The commands</td></tr>
</tbody>
</table>
<p>If the agent works inside your repo and edits files itself, <code>git diff</code> already is the patch. You need this lesson when the answer comes from a web chat, a read-only review, or a script.</p>

<h3>A patch instead of prose</h3>
<p>The request:</p>
<pre><code class="language-text">Trả lời bằng đúng một bản vá dạng unified diff, đường dẫn a/ và b/ tính từ gốc repo.
Không thêm lời nào trước hay sau. Chỉ sửa src/dich-vu.mjs.</code></pre>
<p>In English: <em>answer with exactly one unified diff, paths from the repo root, no words before or after, only this file.</em> A good answer looks like this. It adds a check that the times are whole numbers:</p>
<pre><code class="language-diff">diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..15f75f5 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -6,6 +6,7 @@ export class LoiNghiepVu extends Error {
 }
 
 export function kiemGio({ batDau, ketThuc }) {
+  if (!Number.isInteger(batDau) || !Number.isInteger(ketThuc)) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
   if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
   if (ketThuc - batDau &gt; TOI_DA_PHUT) throw new LoiNghiepVu('QUA_DAI', 400);
 }</code></pre>
<p>The lines beginning with a space are <strong>context</strong>: Git compares them with your file to find the place. That makes a patch safer than pasting. If the agent remembered your file wrongly, the patch does not fit and nothing changes.</p>
<p><code>nhan-va.sh</code> ("receive a patch") sends it through the gates:</p>
<pre><code class="language-bash"><span class="tok-comment">#!/bin/sh</span>
<span class="tok-comment"># Thử một bản vá qua ba cửa, trên bản đã commit sạch. Dùng: sh nhan-va.sh &lt;tệp .diff&gt;</span>
git diff --quiet || { echo "còn thay đổi chưa commit"; exit 2; }
tam=$(mktemp)
if ! git apply --check "$1" 2&gt;"$tam"; then
  echo "cửa 1, áp được: KHÔNG"; head -2 "$tam"; exit 1
fi
echo "cửa 1, áp được: có"
git apply --numstat "$1"
git apply "$1"
if npm test &gt;"$tam" 2&gt;&amp;1; then
  echo "cửa 2, test: xanh. Cửa 3 là bạn: đọc git diff."; exit 0
fi
echo "cửa 2, test: ĐỎ, đã gỡ bản vá"; grep '^not ok' "$tam"
git apply -R "$1"; exit 1</code></pre>
<p>Four answers for the same project, each saved in a file:</p>
<div class="out">$ sh nhan-va.sh ban-va/1-kiem-so.diff
cửa 1, áp được: có
1	0	src/dich-vu.mjs
cửa 2, test: xanh. Cửa 3 là bạn: đọc git diff.
$ sh nhan-va.sh ban-va/2-nho-sai.diff
cửa 1, áp được: KHÔNG
error: patch failed: src/dich-vu.mjs:6
error: src/dich-vu.mjs: patch does not apply
$ sh nhan-va.sh ban-va/3-gon-lai.diff
cửa 1, áp được: có
1	1	src/lich.mjs
cửa 2, test: ĐỎ, đã gỡ bản vá
not ok 5 - 9h-10h và 13h-14h: không trùng
not ok 6 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
$ sh nhan-va.sh ban-va/4-van-xuoi.diff
cửa 1, áp được: KHÔNG
error: No valid patches in input (allow with "--allow-empty")</div>
<ol>
<li>Fits, tests green. Now you read it. The third gate is a person.</li>
<li>Does not fit. The context names a function <code>kiemTraGio</code>, which does not exist here. The agent worked from memory and not from the file.</li>
<li>Fits, but two tests turn red, and the script takes it out again. <code>&amp;&amp;</code> had become <code>||</code> under the title "tidy up".</li>
<li>Prose. There is no patch in it, so ask again. Do not repair it by hand.</li>
</ol>
<p>When a patch does not fit, do not use <code>--reject</code> or edit the line numbers. Give the agent the current file and ask for a new one.</p>
<p>Patch 1 passed and is still open to questions. Is there a test for the new check? No. Tests being green only says that nothing old was broken. Before you accept, add a test with <code>batDau: 'chín giờ'</code>.</p>

<h3>A review as JSON</h3>
<p>For a review by a script, free text is hard to use. Describe the shape with a JSON Schema:</p>
<pre><code class="language-json">{
  "type": "object",
  "required": ["ketLuan", "loi"],
  "additionalProperties": false,
  "properties": {
    "ketLuan": { "enum": ["NHAN", "SUA"] },
    "loi": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["tep", "dong", "trich", "muc", "vanDe"],
        "additionalProperties": false,
        "properties": {
          "tep": { "type": "string" },
          "dong": { "type": "integer" },
          "trich": { "type": "string" },
          "muc": { "enum": ["cao", "vua", "thap"] },
          "vanDe": { "type": "string" }
        }
      }
    }
  }
}</code></pre>
<p>Claude Code accepts a schema with <code>--output-format json --json-schema '…'</code>, and puts the answer in the field <code>structured_output</code> (<a href="https://code.claude.com/docs/en/headless" target="_blank" rel="noopener">Headless</a>, 27/12/2026). Check that the field is there before you use it. With other tools, paste the schema into the prompt and ask for JSON only.</p>
<p>The important fields are <code>dong</code> (line) and <code>trich</code> (the exact text of that line). They force the finding to point at something you can look up. Here is a report that has exactly the right shape:</p>
<pre><code class="language-json">{
  "ketLuan": "NHAN",
  "loi": [
    { "tep": "src/api.mjs", "dong": 10, "trich": "return s ? JSON.parse(s) : {};", "muc": "cao", "vanDe": "Body không phải JSON thì thành lỗi 500, đáng lẽ 400." },
    { "tep": "src/dich-vu.mjs", "dong": 14, "trich": "const trung = tatCa().some(", "muc": "vua", "vanDe": "Duyệt mọi lịch, chậm khi có nhiều dữ liệu." },
    { "tep": "src/kho.mjs", "dong": 6, "trich": "ds.find((l) =&gt; l.id == id)", "muc": "thap", "vanDe": "So sánh bằng == thay vì ===." }
  ]
}</code></pre>
<p>A schema would accept all of it. Is it true? This script checks the quotations against the files:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Nhận báo cáo JSON của agent: soát hình dạng, rồi soát từng lời trích có thật không.</span>
import { existsSync, readFileSync } from 'node:fs';
const MUC = ['cao', 'vua', 'thap'];
const bc = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const hinh = [];
if (!['NHAN', 'SUA'].includes(bc.ketLuan)) hinh.push('ketLuan lạ: ' + bc.ketLuan);
if (!Array.isArray(bc.loi)) hinh.push('loi phải là danh sách');
if (hinh.length) { console.log(hinh.join('\\n')); process.exit(2); }

let that = 0;
for (const l of bc.loi) {
  const dau = l.tep + ':' + l.dong + ' ';
  if (!MUC.includes(l.muc) || !Number.isInteger(l.dong)) { console.log('SAI HÌNH ' + dau); continue; }
  if (!existsSync(l.tep)) { console.log('BỊA      ' + dau + 'không có tệp này'); continue; }
  const dong = readFileSync(l.tep, 'utf8').split('\\n');
  const o = dong.findIndex((d) =&gt; d.includes(l.trich)) + 1;
  if (!o) { console.log('BỊA      ' + dau + 'không tìm thấy đoạn trích'); continue; }
  that++;
  console.log((o === l.dong ? 'có thật  ' : 'LỆCH DÒNG ') + dau + (o === l.dong ? '' : '(thật ra dòng ' + o + ') ') + '[' + l.muc + '] ' + l.vanDe);
}
const cao = bc.loi.some((l) =&gt; l.muc === 'cao');
if (cao &amp;&amp; bc.ketLuan === 'NHAN') console.log('MÂU THUẪN: có lỗi mức cao mà kết luận NHAN');
console.log(that + '/' + bc.loi.length + ' lời trích có thật');
process.exitCode = that === bc.loi.length &amp;&amp; !(cao &amp;&amp; bc.ketLuan === 'NHAN') ? 0 : 1;</code></pre>
<div class="out">$ node kiem-bao-cao.mjs bao-cao.json; echo "mã thoát $?"
có thật  src/api.mjs:10 [cao] Body không phải JSON thì thành lỗi 500, đáng lẽ 400.
LỆCH DÒNG src/dich-vu.mjs:14 (thật ra dòng 16) [vua] Duyệt mọi lịch, chậm khi có nhiều dữ liệu.
BỊA      src/kho.mjs:6 không tìm thấy đoạn trích
MÂU THUẪN: có lỗi mức cao mà kết luận NHAN
2/3 lời trích có thật
mã thoát 1</div>
<ul>
<li><strong>Finding 1</strong> is quoted correctly.</li>
<li><strong>Finding 2</strong> is real but the line is wrong. Models count lines badly, so the script looks for the text and corrects the number.</li>
<li><strong>Finding 3</strong> is invented. <code>kho.mjs</code> uses <code>===</code>. The agent complained about code that does not exist.</li>
<li><strong>The conclusion contradicts the findings</strong>: one is "high" and the answer is still "accept".</li>
</ul>
<p>So a fixed shape proves the <strong>form</strong>, never the <strong>content</strong>. The quotation check removes inventions. But a real quotation can still come with a wrong opinion, so test the finding that matters. Finding 1 says a body that is not JSON gives 500. Try it:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const r = await fetch('http://localhost:' + server.address().port + '/lich', {
  method: 'POST', headers: { authorization: 'Bearer phien-an' }, body: 'không phải JSON',
});
console.log(r.status, await r.text());
server.close();</code></pre>
<div class="out">$ node thu-loi.mjs 2&gt;/dev/null
500 {"loi":"LOI_MAY_CHU"}</div>
<p>True. It is a client mistake and should be 400. This is a finding worth fixing, and now you have proof rather than a sentence.</p>
<p>Do you build an app where a model returns JSON for users? Then you need a schema library and retries: <a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured" target="_blank" rel="noopener">LLM Apps 4.1</a> and the lessons after it.</p>

<h3>A checklist with commands</h3>
<p>For work that a person finishes, ask for lines that can be ticked by running something:</p>
<pre><code class="language-text">- [ ] Mọi test xanh       | npm test
- [ ] Không thêm gói nào  | git diff --quiet goc -- package.json
- [ ] Không đụng test cũ  | git diff --quiet goc -- test/dat-lich.test.mjs</code></pre>
<p>A line without a command, such as "code is clean", goes back to the agent with the question: "How do I check this?"</p>

<h3>Check with real commands, not by eye</h3>
<p>Whatever the shape, the last word belongs to the tools of your project:</p>
<table>
<thead><tr><th>Project</th><th>Command</th></tr></thead>
<tbody>
<tr><td>This lab</td><td><code>npm test</code></td></tr>
<tr><td>TypeScript, React</td><td><code>npx tsc --noEmit</code>, <code>npm run lint</code>, <code>npm test</code></td></tr>
<tr><td>Spring Boot</td><td><code>./mvnw verify</code></td></tr>
</tbody>
</table>
<p>Code from an agent usually looks tidy. That is why the eye is a poor judge.</p>

<h3>Common mistakes</h3>
<ul>
<li><strong>Pasting pieces from a web chat into a file.</strong> A bracket or an import gets lost. Ask for a patch.</li>
<li><strong>"Return JSON" without naming the fields.</strong> Each run returns different ones.</li>
<li><strong>Asking for a score from 1 to 10.</strong> A number without a quotation cannot be checked.</li>
<li><strong>Fixing the findings without testing them first.</strong> Some are wrong, and you would break working code.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Write the test for patch 1 (<code>batDau: 'chín giờ'</code>), see it fail on the old code, then apply the patch.</li>
<li>Add a check to <code>nhan-va.sh</code>: refuse a patch that touches the <code>test</code> folder. Hint: <code>git apply --numstat</code> prints the file names without applying anything.</li>
<li>Make <code>kiem-bao-cao.mjs</code> report two findings that quote the same line.</li>
<li>Run a review of one LabFlow pull request with the schema above. Count: how many quotations are real, and how many findings do you agree with after testing?</li>
</ol>

<h3>Self-check</h3>
<details><summary>The JSON matches the schema perfectly. What do you know?</summary><p>That the fields and types are right. Nothing about whether the findings are true.</p></details>
<details><summary>git apply --check fails. What does it tell you?</summary><p>The file is not what the agent believed. Give it the current file and ask again.</p></details>
<details><summary>Why ask for the exact text of the line as well as its number?</summary><p>Numbers are often wrong. The text can be searched for, and an invented finding shows itself.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-4-2-json-schema" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 4.2: JSON Schema</span><span class="lc-sub">Structured output inside a product</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Lesson 2.3: Hallucination</span><span class="lc-sub">When the agent invents an API</span></span></a>

<h3>Summary</h3>
<ul>
<li>Ask for a patch, JSON, or a checklist with commands, instead of prose.</li>
<li>Let commands reject what does not fit, then read the rest.</li>
<li>The right shape is not the truth. Check quotations, and test the findings that matter.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3</span>
<h2>Đòi kết quả mà máy kiểm được</h2>
<p class="lead">"Tôi đã sửa hàm, đây là bản mới…" Bạn chép, dán, và rơi mất một dòng. Câu trả lời bằng văn xuôi thì phải dò bằng mắt. Câu trả lời có hình dạng cố định thì một lệnh kiểm được trước, và bạn chỉ đọc phần còn lại.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Đòi bản vá thay cho văn xuôi, và thử nó trước khi nó đụng vào tệp của bạn.</li>
<li>Đòi báo cáo soát mã dạng JSON, và kiểm xem lời trích nào cũng có thật.</li>
<li>Biết một hình dạng cố định chứng minh được gì và không chứng minh được gì.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code> (6 test xanh). Bài không gọi mô hình AI nào. Các bản vá và báo cáo là <strong>ví dụ minh họa</strong> do người soạn gõ tay, mang các lỗi điển hình. Kết quả lệnh là chạy thật, ngày 27/12/2026.</p>

<h3>Ba hình dạng nên đòi</h3>
<table>
<thead><tr><th>Bạn cần</th><th>Hãy đòi</th><th>Kiểm bằng</th></tr></thead>
<tbody>
<tr><td>Một thay đổi mã, khi agent không sửa được tệp của bạn</td><td>Một <strong>bản vá</strong> (unified diff)</td><td><code>git apply --check</code>, rồi test</td></tr>
<tr><td>Các phát hiện để đưa vào script hoặc bảng</td><td><strong>JSON</strong> có trường cố định</td><td>Script soát hình dạng, rồi soát lời trích</td></tr>
<tr><td>Thứ để người đánh dấu</td><td>Một <strong>checklist</strong>, mỗi dòng một lệnh</td><td>Chính các lệnh đó</td></tr>
</tbody>
</table>
<p>Nếu agent làm ngay trong repo và tự sửa tệp thì <code>git diff</code> đã là bản vá rồi. Bạn cần bài này khi câu trả lời đến từ khung chat trên web, từ một lần soát chỉ đọc, hoặc từ một script.</p>

<h3>Bản vá thay cho văn xuôi</h3>
<p>Lời yêu cầu:</p>
<pre><code class="language-text">Trả lời bằng đúng một bản vá dạng unified diff, đường dẫn a/ và b/ tính từ gốc repo.
Không thêm lời nào trước hay sau. Chỉ sửa src/dich-vu.mjs.</code></pre>
<p>Lời yêu cầu nói rõ số lượng, định dạng, và phạm vi. Một câu trả lời tốt trông như sau. Nó thêm phép kiểm giờ phải là số nguyên:</p>
<pre><code class="language-diff">diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..15f75f5 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -6,6 +6,7 @@ export class LoiNghiepVu extends Error {
 }
 
 export function kiemGio({ batDau, ketThuc }) {
+  if (!Number.isInteger(batDau) || !Number.isInteger(ketThuc)) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
   if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
   if (ketThuc - batDau &gt; TOI_DA_PHUT) throw new LoiNghiepVu('QUA_DAI', 400);
 }</code></pre>
<p>Các dòng bắt đầu bằng dấu cách là <strong>ngữ cảnh</strong>: Git so chúng với tệp của bạn để tìm chỗ. Vì vậy bản vá an toàn hơn việc dán. Nếu agent nhớ sai tệp của bạn, bản vá không khớp và không có gì bị đổi.</p>
<p><code>nhan-va.sh</code> đưa bản vá qua các cửa:</p>
<pre><code class="language-bash"><span class="tok-comment">#!/bin/sh</span>
<span class="tok-comment"># Thử một bản vá qua ba cửa, trên bản đã commit sạch. Dùng: sh nhan-va.sh &lt;tệp .diff&gt;</span>
git diff --quiet || { echo "còn thay đổi chưa commit"; exit 2; }
tam=$(mktemp)
if ! git apply --check "$1" 2&gt;"$tam"; then
  echo "cửa 1, áp được: KHÔNG"; head -2 "$tam"; exit 1
fi
echo "cửa 1, áp được: có"
git apply --numstat "$1"
git apply "$1"
if npm test &gt;"$tam" 2&gt;&amp;1; then
  echo "cửa 2, test: xanh. Cửa 3 là bạn: đọc git diff."; exit 0
fi
echo "cửa 2, test: ĐỎ, đã gỡ bản vá"; grep '^not ok' "$tam"
git apply -R "$1"; exit 1</code></pre>
<p>Bốn câu trả lời cho cùng một dự án, mỗi câu lưu thành một tệp:</p>
<div class="out">$ sh nhan-va.sh ban-va/1-kiem-so.diff
cửa 1, áp được: có
1	0	src/dich-vu.mjs
cửa 2, test: xanh. Cửa 3 là bạn: đọc git diff.
$ sh nhan-va.sh ban-va/2-nho-sai.diff
cửa 1, áp được: KHÔNG
error: patch failed: src/dich-vu.mjs:6
error: src/dich-vu.mjs: patch does not apply
$ sh nhan-va.sh ban-va/3-gon-lai.diff
cửa 1, áp được: có
1	1	src/lich.mjs
cửa 2, test: ĐỎ, đã gỡ bản vá
not ok 5 - 9h-10h và 13h-14h: không trùng
not ok 6 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
$ sh nhan-va.sh ban-va/4-van-xuoi.diff
cửa 1, áp được: KHÔNG
error: No valid patches in input (allow with "--allow-empty")</div>
<ol>
<li>Khớp, test xanh. Giờ tới lượt bạn đọc. Cửa thứ ba là con người.</li>
<li>Không khớp. Ngữ cảnh nhắc tới hàm <code>kiemTraGio</code>, mà ở đây không có hàm đó. Agent làm theo trí nhớ chứ không theo tệp.</li>
<li>Khớp nhưng hai test chuyển đỏ, và script gỡ nó ra. Dưới tên "gọn lại", <code>&amp;&amp;</code> đã thành <code>||</code>.</li>
<li>Văn xuôi. Trong đó không có bản vá nào, nên hãy hỏi lại. Đừng tự tay vá víu.</li>
</ol>
<p>Khi bản vá không khớp, đừng dùng <code>--reject</code> hay sửa số dòng. Hãy đưa cho agent tệp hiện tại và đòi bản mới.</p>
<p>Bản vá 1 đã qua mà vẫn còn điều phải hỏi. Có test nào cho phép kiểm mới không? Không có. Test xanh chỉ nói rằng thứ cũ không hỏng. Trước khi nhận, hãy thêm một test với <code>batDau: 'chín giờ'</code>.</p>

<h3>Báo cáo soát mã dạng JSON</h3>
<p>Với script, chữ tự do rất khó dùng. Hãy mô tả hình dạng bằng JSON Schema:</p>
<pre><code class="language-json">{
  "type": "object",
  "required": ["ketLuan", "loi"],
  "additionalProperties": false,
  "properties": {
    "ketLuan": { "enum": ["NHAN", "SUA"] },
    "loi": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["tep", "dong", "trich", "muc", "vanDe"],
        "additionalProperties": false,
        "properties": {
          "tep": { "type": "string" },
          "dong": { "type": "integer" },
          "trich": { "type": "string" },
          "muc": { "enum": ["cao", "vua", "thap"] },
          "vanDe": { "type": "string" }
        }
      }
    }
  }
}</code></pre>
<p>Claude Code nhận schema qua <code>--output-format json --json-schema '…'</code> và đặt câu trả lời vào trường <code>structured_output</code> (<a href="https://code.claude.com/docs/en/headless" target="_blank" rel="noopener">Headless</a>, 27/12/2026). Hãy kiểm xem trường đó có mặt không trước khi dùng. Với công cụ khác, dán schema vào prompt và yêu cầu chỉ trả JSON.</p>
<p>Hai trường quan trọng là <code>dong</code> (số dòng) và <code>trich</code> (nguyên văn dòng đó). Chúng buộc mỗi phát hiện phải chỉ vào một thứ tra được. Đây là một báo cáo đúng hình dạng hoàn toàn:</p>
<pre><code class="language-json">{
  "ketLuan": "NHAN",
  "loi": [
    { "tep": "src/api.mjs", "dong": 10, "trich": "return s ? JSON.parse(s) : {};", "muc": "cao", "vanDe": "Body không phải JSON thì thành lỗi 500, đáng lẽ 400." },
    { "tep": "src/dich-vu.mjs", "dong": 14, "trich": "const trung = tatCa().some(", "muc": "vua", "vanDe": "Duyệt mọi lịch, chậm khi có nhiều dữ liệu." },
    { "tep": "src/kho.mjs", "dong": 6, "trich": "ds.find((l) =&gt; l.id == id)", "muc": "thap", "vanDe": "So sánh bằng == thay vì ===." }
  ]
}</code></pre>
<p>Schema sẽ nhận hết. Nhưng nó có đúng không? Script này đối chiếu lời trích với tệp:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Nhận báo cáo JSON của agent: soát hình dạng, rồi soát từng lời trích có thật không.</span>
import { existsSync, readFileSync } from 'node:fs';
const MUC = ['cao', 'vua', 'thap'];
const bc = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const hinh = [];
if (!['NHAN', 'SUA'].includes(bc.ketLuan)) hinh.push('ketLuan lạ: ' + bc.ketLuan);
if (!Array.isArray(bc.loi)) hinh.push('loi phải là danh sách');
if (hinh.length) { console.log(hinh.join('\\n')); process.exit(2); }

let that = 0;
for (const l of bc.loi) {
  const dau = l.tep + ':' + l.dong + ' ';
  if (!MUC.includes(l.muc) || !Number.isInteger(l.dong)) { console.log('SAI HÌNH ' + dau); continue; }
  if (!existsSync(l.tep)) { console.log('BỊA      ' + dau + 'không có tệp này'); continue; }
  const dong = readFileSync(l.tep, 'utf8').split('\\n');
  const o = dong.findIndex((d) =&gt; d.includes(l.trich)) + 1;
  if (!o) { console.log('BỊA      ' + dau + 'không tìm thấy đoạn trích'); continue; }
  that++;
  console.log((o === l.dong ? 'có thật  ' : 'LỆCH DÒNG ') + dau + (o === l.dong ? '' : '(thật ra dòng ' + o + ') ') + '[' + l.muc + '] ' + l.vanDe);
}
const cao = bc.loi.some((l) =&gt; l.muc === 'cao');
if (cao &amp;&amp; bc.ketLuan === 'NHAN') console.log('MÂU THUẪN: có lỗi mức cao mà kết luận NHAN');
console.log(that + '/' + bc.loi.length + ' lời trích có thật');
process.exitCode = that === bc.loi.length &amp;&amp; !(cao &amp;&amp; bc.ketLuan === 'NHAN') ? 0 : 1;</code></pre>
<div class="out">$ node kiem-bao-cao.mjs bao-cao.json; echo "mã thoát $?"
có thật  src/api.mjs:10 [cao] Body không phải JSON thì thành lỗi 500, đáng lẽ 400.
LỆCH DÒNG src/dich-vu.mjs:14 (thật ra dòng 16) [vua] Duyệt mọi lịch, chậm khi có nhiều dữ liệu.
BỊA      src/kho.mjs:6 không tìm thấy đoạn trích
MÂU THUẪN: có lỗi mức cao mà kết luận NHAN
2/3 lời trích có thật
mã thoát 1</div>
<ul>
<li><strong>Phát hiện 1</strong> trích đúng.</li>
<li><strong>Phát hiện 2</strong> có thật nhưng sai số dòng. Mô hình đếm dòng rất kém, nên script đi tìm theo chữ rồi sửa lại số.</li>
<li><strong>Phát hiện 3</strong> là bịa. <code>kho.mjs</code> dùng <code>===</code>. Agent chê một đoạn mã không tồn tại.</li>
<li><strong>Kết luận ngược với các phát hiện</strong>: có một lỗi mức cao mà vẫn ghi là nhận.</li>
</ul>
<p>Vậy hình dạng cố định chỉ chứng minh <strong>hình thức</strong>, không bao giờ chứng minh <strong>nội dung</strong>. Phép kiểm lời trích loại được phần bịa. Nhưng lời trích thật vẫn có thể đi kèm một nhận định sai, nên hãy thử phát hiện nào quan trọng. Phát hiện 1 nói body không phải JSON thì trả 500. Thử luôn:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const r = await fetch('http://localhost:' + server.address().port + '/lich', {
  method: 'POST', headers: { authorization: 'Bearer phien-an' }, body: 'không phải JSON',
});
console.log(r.status, await r.text());
server.close();</code></pre>
<div class="out">$ node thu-loi.mjs 2&gt;/dev/null
500 {"loi":"LOI_MAY_CHU"}</div>
<p>Đúng vậy. Đây là lỗi của bên gửi nên phải là 400. Phát hiện này đáng sửa, và giờ bạn có bằng chứng chứ không chỉ có một câu nói.</p>
<p>Bạn đang làm ứng dụng mà mô hình trả JSON cho người dùng? Khi đó cần thư viện schema và cách thử lại: xem <a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured" target="_blank" rel="noopener">LLM Apps 4.1</a> và các bài sau nó.</p>

<h3>Checklist có lệnh</h3>
<p>Với việc do người làm nốt, hãy đòi những dòng mà chạy một lệnh là đánh dấu được:</p>
<pre><code class="language-text">- [ ] Mọi test xanh       | npm test
- [ ] Không thêm gói nào  | git diff --quiet goc -- package.json
- [ ] Không đụng test cũ  | git diff --quiet goc -- test/dat-lich.test.mjs</code></pre>
<p>Dòng nào không có lệnh, như "mã sạch sẽ", thì trả lại cho agent kèm câu hỏi: "Kiểm điều này bằng cách nào?"</p>

<h3>Kiểm bằng lệnh thật, không bằng mắt</h3>
<p>Dù hình dạng nào, tiếng nói cuối cùng vẫn thuộc về công cụ của dự án:</p>
<table>
<thead><tr><th>Dự án</th><th>Lệnh</th></tr></thead>
<tbody>
<tr><td>Bản lab này</td><td><code>npm test</code></td></tr>
<tr><td>TypeScript, React</td><td><code>npx tsc --noEmit</code>, <code>npm run lint</code>, <code>npm test</code></td></tr>
<tr><td>Spring Boot</td><td><code>./mvnw verify</code></td></tr>
</tbody>
</table>
<p>Mã của agent thường trông rất gọn gàng. Chính vì vậy mắt người chấm không chuẩn.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Dán từng mẩu từ khung chat vào tệp.</strong> Thế nào cũng rơi một dấu ngoặc hay một dòng import. Hãy đòi bản vá.</li>
<li><strong>"Trả JSON" mà không nêu tên trường.</strong> Mỗi lần chạy ra một kiểu.</li>
<li><strong>Đòi chấm điểm từ 1 tới 10.</strong> Con số không kèm lời trích thì không kiểm được.</li>
<li><strong>Sửa theo phát hiện mà chưa thử.</strong> Có phát hiện sai, và bạn sẽ làm hỏng mã đang chạy tốt.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Viết test cho bản vá 1 (<code>batDau: 'chín giờ'</code>), xem nó trượt trên mã cũ, rồi mới áp bản vá.</li>
<li>Thêm một phép kiểm vào <code>nhan-va.sh</code>: từ chối bản vá đụng tới thư mục <code>test</code>. Gợi ý: <code>git apply --numstat</code> in tên tệp mà không áp gì cả.</li>
<li>Cho <code>kiem-bao-cao.mjs</code> báo khi hai phát hiện cùng trích một dòng.</li>
<li>Soát một pull request của LabFlow với schema ở trên. Đếm xem: bao nhiêu lời trích có thật, và sau khi thử thì bạn đồng ý với bao nhiêu phát hiện?</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>JSON khớp schema hoàn toàn. Bạn biết được gì?</summary><p>Biết các trường và kiểu dữ liệu đúng. Chưa biết gì về việc phát hiện có đúng không.</p></details>
<details><summary>git apply --check báo hỏng. Điều đó nói gì?</summary><p>Tệp không giống như agent tưởng. Hãy đưa nó tệp hiện tại rồi hỏi lại.</p></details>
<details><summary>Vì sao đòi cả nguyên văn dòng chứ không chỉ số dòng?</summary><p>Số dòng hay sai. Chữ thì tìm được, và phát hiện bịa sẽ tự lộ ra.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-4-2-json-schema" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 4.2: JSON Schema</span><span class="lc-sub">Kết quả có cấu trúc trong sản phẩm</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Bài 2.3: Ảo giác</span><span class="lc-sub">Khi agent bịa ra một API</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Đòi bản vá, JSON, hoặc checklist kèm lệnh, thay cho văn xuôi.</li>
<li>Để lệnh loại những gì không khớp, rồi bạn đọc phần còn lại.</li>
<li>Đúng hình dạng chưa phải là đúng sự thật. Hãy kiểm lời trích và thử những phát hiện quan trọng.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "4.4 — Limits, quotas and running out mid-task with a coding agent|||4.4 — Hạn mức, quota và hết lượt giữa chừng khi dùng agent viết code",
      slug: 'ai-4-4-loi-gioi-han',
      type: 'LESSON',
      isFreePreview: true,
      description: "Vì sao phiên dài ăn hạn mức nhanh, khi nào nên dọn ngữ cảnh hay mở phiên mới, và làm gì khi hết lượt giữa chừng. Script viết bản bàn giao từ git, kế hoạch và test để phiên sau làm tiếp được ngay.",
      content: `
${G04_4}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4</span>
<h2>Limits, and stopping in the middle of a job</h2>
<p class="lead">It is 11 p.m., the report is due tomorrow, and the tool says you have reached your limit. The code is half changed. This lesson shows why it happens sooner than people expect, how to use less, and how to stop so that the next session, or another tool, or you alone, can carry on.</p>

<h3>Goals</h3>
<ul>
<li>Explain why a long session uses more than several short ones.</li>
<li>Choose between clearing, compacting and starting again.</li>
<li>Write a handover in one minute, mostly by script.</li>
</ul>
<p>You start from <code>datlich-tang</code> at tag <code>goc</code>, with a small plan for cancelling a booking. No AI model was called. Tool facts were read on the official pages on 27/12/2026. This lesson gives no prices, because they change: look at your provider's page.</p>

<h3>Two ways to pay</h3>
<table>
<thead><tr><th>| Subscription</th><th>Pay per token (API key)</th></tr></thead>
<tbody>
<tr><td>You pay</td><td>A fixed amount per month</td><td>For what you use</td></tr>
<tr><td>What stops you</td><td>A limit that resets after some hours or a week</td><td>Your budget</td></tr>
<tr><td>Main risk</td><td>Stuck in the middle of a job</td><td>A surprising bill</td></tr>
<tr><td>Protect yourself with</td><td>Small tasks, a handover</td><td>A spending cap, <code>--max-budget-usd</code> in scripts</td></tr>
</tbody>
</table>
<p>For learning, a subscription or a free plan is easier to predict. If you use an API key, set a cap on the provider's page <strong>before</strong> the first call. Many tools choose the key when they find one in your environment, so check which of the two you are using.</p>

<h3>Why long sessions are expensive</h3>
<p>The model remembers nothing between requests. So the tool sends the <strong>whole</strong> conversation again each time: every file it read, every test output. A small calculation, with invented numbers:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Số giả định để thấy hình dạng, không phải số đo của một công cụ nào.</span>
const DAU = 8000;   // token: lời dặn hệ thống, bộ nhớ dự án, mô tả công cụ
const LUOT = 2500;  // token thêm vào sau mỗi lượt: tệp đã đọc, kết quả lệnh
const phien = (soLuot) =&gt; {
  let tong = 0;
  for (let i = 0; i &lt; soLuot; i++) tong += DAU + i * LUOT;
  return { gui: tong, cuoi: DAU + (soLuot - 1) * LUOT };
};
const mot = phien(40), nho = phien(10);
console.log('1 phiên 40 lượt :', mot.gui.toLocaleString('vi'), 'token gửi đi, lượt cuối', mot.cuoi.toLocaleString('vi'));
console.log('4 phiên 10 lượt :', (4 * nho.gui).toLocaleString('vi'), 'token gửi đi, lượt cuối', nho.cuoi.toLocaleString('vi'));</code></pre>
<div class="out">$ node dem.mjs
1 phiên 40 lượt : 2.270.000 token gửi đi, lượt cuối 105.500
4 phiên 10 lượt : 770.000 token gửi đi, lượt cuối 30.500</div>
<p>The same 40 rounds of work, about three times as many tokens in one long session. Real tools soften this: repeated text may be charged at a lower rate (<em>prompt caching</em>), and long conversations are summarised. The shape stays the same: <strong>each round costs more than the one before</strong>, and old, irrelevant text also makes the answers worse. <a href="/courses/llm-apps/learn?lessonSlug=llm-6-1-token-la-gi" target="_blank" rel="noopener">LLM Apps 6.1</a> explains tokens.</p>

<h3>Clear, compact or start again</h3>
<p>In Claude Code (<a href="https://code.claude.com/docs/en/costs" target="_blank" rel="noopener">Costs</a>):</p>
<ul>
<li><code>/usage</code> shows how much you have used, and <code>/context</code> shows what fills the context.</li>
<li><code>/clear</code> starts fresh. Use it <strong>between two tasks</strong>. The project memory is read again, the old chat is gone.</li>
<li><code>/compact &lt;what to keep&gt;</code> replaces the conversation with a summary. Use it in the middle of one long task. The summary is itself a large request, and details may be lost.</li>
</ul>
<p>A simple rule: new task, new session. If you are afraid to clear because "it knows so much by now", then that knowledge belongs in a file.</p>
<p>Smaller habits that help:</p>
<ul>
<li>Name the files instead of saying "look around the project".</li>
<li>Keep test output short: show only the failing lines, as <code>kiem</code> does in lesson 2.1.</li>
<li>Keep the project memory brief. It is sent in every session.</li>
<li>Stop early when the agent goes the wrong way. Every wrong round is also sent again.</li>
</ul>

<h3>When the limit arrives</h3>
<p>The message says something like "You've hit your session limit", with the time it resets (<a href="https://code.claude.com/docs/en/errors" target="_blank" rel="noopener">Errors</a>). Your files are safe: they are on your disk. What you lose is the conversation's thread. Do this, in order:</p>
<ol>
<li><strong>Look at the state</strong>: <code>git status</code>, then the tests.</li>
<li><strong>Write the handover</strong> while you still remember.</li>
<li><strong>Commit</strong> on your own branch with <code>wip:</code>.</li>
<li>Decide: wait, use another tool, or continue by hand.</li>
</ol>
<p>Do not open a second account to get around a limit. It may break the provider's terms, and you could lose the first one.</p>

<h3>A handover, mostly written by a script</h3>
<p>A good handover lets a new session start without the old chat. The machine knows half of it already, if you keep the plan in a file. This one is <code>viec/ke-hoach.md</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-6-2-agent" target="_blank" rel="noopener">lesson 6.2</a> goes further with plans):</p>
<pre><code class="language-markdown"># Kế hoạch: người đặt hủy được lịch của mình

- [x] 1. Hàm huyLich trong src/dich-vu.mjs, chỉ người đặt mới hủy được
- [ ] 2. Route DELETE /lich/:id trong src/api.mjs
- [ ] 3. Mọi test cũ vẫn xanh</code></pre>
<p>And <code>ban-giao.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Viết bản bàn giao từ git, kế hoạch và test. Phần máy biết thì máy điền,</span>
<span class="tok-comment">// phần chỉ người biết thì để trống cho bạn điền. Dùng: node ban-giao.mjs viec/ke-hoach.md</span>
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const chay = (lenh) =&gt; { const r = spawnSync(lenh, { shell: true, encoding: 'utf8' }); return { ma: r.status, ra: r.stdout.trimEnd() }; };
const test = chay('npm test');
const doDo = test.ra.split('\\n').filter((d) =&gt; /^not ok/.test(d));
const buoc = readFileSync(process.argv[2], 'utf8').split('\\n').filter((d) =&gt; /^- \\[[ x]\\]/.test(d));
const chu = [
  '# Bàn giao', '',
  'Nhánh: ' + chay('git branch --show-current').ra + ', commit gần nhất: ' + chay('git log -1 --format="%h %s"').ra, '',
  '## Kế hoạch (' + process.argv[2] + ')', ...buoc, '',
  '## Chưa commit', chay('git status --short').ra || '(không có)', '',
  '## Test', test.ma === 0 ? 'Xanh cả.' : ['Đang đỏ:', ...doDo].join('\\n'), '',
  '## Người làm điền', '- Đang dở ở: ', '- Đã thử mà không được: ', '- Đã quyết và lý do: ', '- Bước tiếp theo, một câu: ', '',
].join('\\n');
writeFileSync('BAN-GIAO.md', chu);
console.log(chu);</code></pre>
<p>The author finished and committed step 1 with a test file, then stopped in the middle of step 2, with the route half finished:</p>
<div class="out">$ node ban-giao.mjs viec/ke-hoach.md
# Bàn giao

Nhánh: main, commit gần nhất: a39a27d Bước 1: hàm huyLich, chỉ người đặt mới hủy được

## Kế hoạch (viec/ke-hoach.md)
- [x] 1. Hàm huyLich trong src/dich-vu.mjs, chỉ người đặt mới hủy được
- [ ] 2. Route DELETE /lich/:id trong src/api.mjs
- [ ] 3. Mọi test cũ vẫn xanh

## Chưa commit
 M src/api.mjs

## Test
Đang đỏ:
not ok 5 - route: người đặt hủy được

## Người làm điền
- Đang dở ở: 
- Đã thử mà không được: 
- Đã quyết và lý do: 
- Bước tiếp theo, một câu:</div>
<p>Reading it, you know within ten seconds where the work stands. The last part is for a person, because no command knows it:</p>
<pre><code class="language-text">- Đang dở ở: route DELETE trong src/api.mjs, hủy lịch của chính mình mà vẫn ra 404.
- Đã thử mà không được: sửa timTheoId sang so bằng ==. Test xanh nhưng lệch khuôn, đã bỏ.
- Đã quyết và lý do: lịch của người khác cũng trả 404, để không lộ là lịch đó có thật.
- Bước tiếp theo, một câu: id lấy từ URL là chữ, đổi sang số trước khi gọi huyLich.</code></pre>
<p>"Tried and did not work" is the line people forget most. Without it, the next session tries the same thing again, and you pay twice.</p>
<p>The first message of the new session is then short:</p>
<pre><code class="language-text">Đọc BAN-GIAO.md và viec/ke-hoach.md. Chạy npm test để xác nhận trạng thái.
Nói lại bước tiếp theo bằng một câu, chờ tôi đồng ý rồi mới sửa.</code></pre>
<p>Asking it to <strong>repeat the next step</strong> is a cheap test of whether the handover was clear. The script writes <code>BAN-GIAO.md</code> over the old one each time. Add it to <code>.gitignore</code> if it is only for you, or commit it with the <code>wip:</code> commit if a teammate takes over.</p>

<h3>If a script hits the limit</h3>
<p>A script that calls an agent for many files should stop, not knock on a closed door again and again. Save finished files, stop at the first limit error, and continue later. Exercise 3 of <a href="/courses/ai-coding/learn?lessonSlug=ai-4-1-api-dau-tien" target="_blank" rel="noopener">lesson 4.1</a> does this. Waiting and retrying inside a product (error 429) is in <a href="/courses/llm-apps/learn?lessonSlug=llm-6-3-rate-limit" target="_blank" rel="noopener">LLM Apps 6.3</a>.</p>

<h3>Be able to continue without it</h3>
<p>Limits also hit during an exam week or five minutes before a demo. So:</p>
<ul>
<li>Keep the main branch working every evening.</li>
<li>Do not leave a part of the code that only the agent "understands". If you cannot continue by hand for one hour, that is a sign to go back to <a href="/courses/ai-coding/learn?lessonSlug=ai-2-5-tu-giai-thich" target="_blank" rel="noopener">lesson 2.5</a>.</li>
<li>Do the risky work first, and leave the easy work for the day you have no quota.</li>
</ul>

<h3>Common mistakes</h3>
<ul>
<li><strong>One session for the whole week.</strong></li>
<li><strong>Reading a whole log into the chat.</strong> Cut out the 20 lines that matter.</li>
<li><strong>Spending the last of the quota on "one more fix".</strong> Spend it on a clean stop.</li>
<li><strong>Asking the agent to write the handover from memory.</strong> Let the commands write the facts.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>In <code>dem.mjs</code>, change the number of tokens per round to 500, then to 8000. When does splitting matter most?</li>
<li>Add to <code>ban-giao.mjs</code> the last five commits since the tag <code>goc</code>. Hint: <code>git log --oneline goc..HEAD | head -5</code>.</li>
<li>Stop your next LabFlow session on purpose in the middle. Write a handover, wait a day, and continue from it. Which question could it not answer? Add that line to the template.</li>
</ol>

<h3>Self-check</h3>
<details><summary>Why does round 40 use more tokens than round 1 for the same question?</summary><p>The whole conversation so far is sent with it.</p></details>
<details><summary>You finished one task and want to start another, unrelated one. Clear or compact?</summary><p>Clear. The next task does not need the old conversation.</p></details>
<details><summary>Which parts of the handover should a person write?</summary><p>What was tried and failed, decisions with reasons, and the next step. State, files and tests come from commands.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">Lesson 1.2: Project memory</span><span class="lc-sub">What should survive every session</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 6.2</span><span class="lc-sub">Estimating the cost of an app</span></span></a>

<h3>Summary</h3>
<ul>
<li>Every round sends the whole conversation again. New task, new session.</li>
<li>Clear between tasks, compact inside a long one, keep knowledge in files.</li>
<li>When the limit comes: state, handover, <code>wip:</code> commit. Commands write the facts, you write the reasons.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4</span>
<h2>Hạn mức, và cách dừng giữa chừng</h2>
<p class="lead">11 giờ đêm, mai nộp báo cáo, và công cụ báo bạn đã chạm hạn mức. Mã đang sửa dở. Bài này cho thấy vì sao chuyện đó tới sớm hơn người ta nghĩ, làm sao để dùng ít hơn, và dừng thế nào để phiên sau, công cụ khác, hoặc một mình bạn vẫn làm tiếp được.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Giải thích vì sao một phiên dài tốn hơn nhiều phiên ngắn.</li>
<li>Chọn được giữa dọn sạch, nén lại và mở phiên mới.</li>
<li>Viết bản bàn giao trong một phút, phần lớn do script làm.</li>
</ul>
<p>Bạn bắt đầu từ <code>datlich-tang</code> ở tag <code>goc</code>, với một kế hoạch nhỏ cho việc hủy lịch. Bài không gọi mô hình AI nào. Thông tin về công cụ đọc từ trang chính thức ngày 27/12/2026. Bài không nêu giá vì giá hay đổi, bạn hãy xem trang của nhà cung cấp.</p>

<h3>Hai cách trả tiền</h3>
<table>
<thead><tr><th>| Gói thuê bao</th><th>Trả theo token (khóa API)</th></tr></thead>
<tbody>
<tr><td>Bạn trả</td><td>Một khoản cố định mỗi tháng</td><td>Theo lượng đã dùng</td></tr>
<tr><td>Cái gì chặn bạn</td><td>Hạn mức, vài giờ hoặc một tuần thì đặt lại</td><td>Ngân sách của bạn</td></tr>
<tr><td>Rủi ro chính</td><td>Kẹt giữa chừng một việc</td><td>Hóa đơn bất ngờ</td></tr>
<tr><td>Tự bảo vệ bằng</td><td>Việc nhỏ, bản bàn giao</td><td>Mức chi tối đa, <code>--max-budget-usd</code> trong script</td></tr>
</tbody>
</table>
<p>Để học, gói thuê bao hoặc gói miễn phí dễ đoán hơn. Nếu dùng khóa API, hãy đặt mức chi tối đa ở trang nhà cung cấp <strong>trước</strong> lần gọi đầu tiên. Nhiều công cụ sẽ dùng khóa nếu thấy có trong biến môi trường, nên hãy kiểm xem mình đang trả theo cách nào.</p>

<h3>Vì sao phiên dài lại tốn</h3>
<p>Giữa hai lần hỏi, mô hình không nhớ gì. Vì vậy lần nào công cụ cũng gửi lại <strong>toàn bộ</strong> cuộc trò chuyện: mọi tệp đã đọc, mọi kết quả test. Một phép tính nhỏ với số giả định:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Số giả định để thấy hình dạng, không phải số đo của một công cụ nào.</span>
const DAU = 8000;   // token: lời dặn hệ thống, bộ nhớ dự án, mô tả công cụ
const LUOT = 2500;  // token thêm vào sau mỗi lượt: tệp đã đọc, kết quả lệnh
const phien = (soLuot) =&gt; {
  let tong = 0;
  for (let i = 0; i &lt; soLuot; i++) tong += DAU + i * LUOT;
  return { gui: tong, cuoi: DAU + (soLuot - 1) * LUOT };
};
const mot = phien(40), nho = phien(10);
console.log('1 phiên 40 lượt :', mot.gui.toLocaleString('vi'), 'token gửi đi, lượt cuối', mot.cuoi.toLocaleString('vi'));
console.log('4 phiên 10 lượt :', (4 * nho.gui).toLocaleString('vi'), 'token gửi đi, lượt cuối', nho.cuoi.toLocaleString('vi'));</code></pre>
<div class="out">$ node dem.mjs
1 phiên 40 lượt : 2.270.000 token gửi đi, lượt cuối 105.500
4 phiên 10 lượt : 770.000 token gửi đi, lượt cuối 30.500</div>
<p>Cùng 40 lượt làm việc mà một phiên dài gửi đi gấp khoảng ba lần số token. Công cụ thật có cách làm nhẹ bớt: phần chữ lặp lại có thể được tính giá thấp hơn (<em>prompt caching</em>), và cuộc trò chuyện dài được tóm tắt. Hình dạng chung vẫn vậy: <strong>lượt sau tốn hơn lượt trước</strong>, và chữ cũ không liên quan còn làm câu trả lời kém đi. <a href="/courses/llm-apps/learn?lessonSlug=llm-6-1-token-la-gi" target="_blank" rel="noopener">LLM Apps 6.1</a> giải thích token là gì.</p>

<h3>Dọn sạch, nén lại hay mở phiên mới</h3>
<p>Trong Claude Code (<a href="https://code.claude.com/docs/en/costs" target="_blank" rel="noopener">Costs</a>):</p>
<ul>
<li><code>/usage</code> cho biết bạn đã dùng bao nhiêu, còn <code>/context</code> cho biết cái gì đang chiếm ngữ cảnh.</li>
<li><code>/clear</code> bắt đầu lại từ đầu. Dùng <strong>giữa hai việc</strong>. Bộ nhớ dự án được đọc lại, cuộc trò chuyện cũ thì bỏ.</li>
<li><code>/compact &lt;điều cần giữ&gt;</code> thay cuộc trò chuyện bằng một bản tóm tắt. Dùng ở giữa một việc dài. Bản thân việc tóm tắt là một yêu cầu lớn, và có thể rơi mất chi tiết.</li>
</ul>
<p>Quy tắc đơn giản: việc mới thì phiên mới. Nếu bạn sợ dọn vì "giờ nó đã biết nhiều quá rồi", thì những điều nó biết nên nằm trong một tệp.</p>
<p>Vài thói quen nhỏ có ích:</p>
<ul>
<li>Gọi tên tệp thay vì nói "xem quanh dự án đi".</li>
<li>Giữ kết quả test cho ngắn: chỉ hiện dòng đỏ, như hàm <code>kiem</code> ở bài 2.1.</li>
<li>Giữ bộ nhớ dự án cho gọn. Phiên nào nó cũng được gửi đi.</li>
<li>Dừng sớm khi agent đi sai hướng. Lượt sai nào rồi cũng bị gửi lại.</li>
</ul>

<h3>Khi chạm hạn mức</h3>
<p>Thông báo có dạng "You've hit your session limit", kèm giờ đặt lại (<a href="https://code.claude.com/docs/en/errors" target="_blank" rel="noopener">Errors</a>). Tệp của bạn vẫn an toàn vì nằm trên ổ đĩa. Thứ bạn mất là mạch của cuộc trò chuyện. Hãy làm theo thứ tự:</p>
<ol>
<li><strong>Xem trạng thái</strong>: <code>git status</code>, rồi chạy test.</li>
<li><strong>Viết bản bàn giao</strong> khi bạn còn nhớ.</li>
<li><strong>Commit</strong> trên nhánh riêng với <code>wip:</code>.</li>
<li>Quyết định: chờ, dùng công cụ khác, hay tự tay làm tiếp.</li>
</ol>
<p>Đừng mở tài khoản thứ hai để lách hạn mức. Việc đó có thể vi phạm điều khoản của nhà cung cấp, và bạn có nguy cơ mất luôn tài khoản đầu.</p>

<h3>Bản bàn giao, phần lớn do script viết</h3>
<p>Bản bàn giao tốt giúp phiên mới bắt đầu mà không cần cuộc trò chuyện cũ. Một nửa nội dung thì máy đã biết sẵn, nếu bạn giữ kế hoạch trong một tệp. Tệp này là <code>viec/ke-hoach.md</code> (<a href="/courses/ai-coding/learn?lessonSlug=ai-6-2-agent" target="_blank" rel="noopener">bài 6.2</a> học kỹ hơn về kế hoạch):</p>
<pre><code class="language-markdown"># Kế hoạch: người đặt hủy được lịch của mình

- [x] 1. Hàm huyLich trong src/dich-vu.mjs, chỉ người đặt mới hủy được
- [ ] 2. Route DELETE /lich/:id trong src/api.mjs
- [ ] 3. Mọi test cũ vẫn xanh</code></pre>
<p>Còn đây là <code>ban-giao.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Viết bản bàn giao từ git, kế hoạch và test. Phần máy biết thì máy điền,</span>
<span class="tok-comment">// phần chỉ người biết thì để trống cho bạn điền. Dùng: node ban-giao.mjs viec/ke-hoach.md</span>
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const chay = (lenh) =&gt; { const r = spawnSync(lenh, { shell: true, encoding: 'utf8' }); return { ma: r.status, ra: r.stdout.trimEnd() }; };
const test = chay('npm test');
const doDo = test.ra.split('\\n').filter((d) =&gt; /^not ok/.test(d));
const buoc = readFileSync(process.argv[2], 'utf8').split('\\n').filter((d) =&gt; /^- \\[[ x]\\]/.test(d));
const chu = [
  '# Bàn giao', '',
  'Nhánh: ' + chay('git branch --show-current').ra + ', commit gần nhất: ' + chay('git log -1 --format="%h %s"').ra, '',
  '## Kế hoạch (' + process.argv[2] + ')', ...buoc, '',
  '## Chưa commit', chay('git status --short').ra || '(không có)', '',
  '## Test', test.ma === 0 ? 'Xanh cả.' : ['Đang đỏ:', ...doDo].join('\\n'), '',
  '## Người làm điền', '- Đang dở ở: ', '- Đã thử mà không được: ', '- Đã quyết và lý do: ', '- Bước tiếp theo, một câu: ', '',
].join('\\n');
writeFileSync('BAN-GIAO.md', chu);
console.log(chu);</code></pre>
<p>Người soạn đã xong và commit bước 1 kèm một tệp test, rồi dừng ở giữa bước 2, khi route mới viết được một nửa:</p>
<div class="out">$ node ban-giao.mjs viec/ke-hoach.md
# Bàn giao

Nhánh: main, commit gần nhất: a39a27d Bước 1: hàm huyLich, chỉ người đặt mới hủy được

## Kế hoạch (viec/ke-hoach.md)
- [x] 1. Hàm huyLich trong src/dich-vu.mjs, chỉ người đặt mới hủy được
- [ ] 2. Route DELETE /lich/:id trong src/api.mjs
- [ ] 3. Mọi test cũ vẫn xanh

## Chưa commit
 M src/api.mjs

## Test
Đang đỏ:
not ok 5 - route: người đặt hủy được

## Người làm điền
- Đang dở ở: 
- Đã thử mà không được: 
- Đã quyết và lý do: 
- Bước tiếp theo, một câu:</div>
<p>Đọc mười giây là bạn biết công việc đang ở đâu. Phần cuối dành cho người, vì không lệnh nào biết được:</p>
<pre><code class="language-text">- Đang dở ở: route DELETE trong src/api.mjs, hủy lịch của chính mình mà vẫn ra 404.
- Đã thử mà không được: sửa timTheoId sang so bằng ==. Test xanh nhưng lệch khuôn, đã bỏ.
- Đã quyết và lý do: lịch của người khác cũng trả 404, để không lộ là lịch đó có thật.
- Bước tiếp theo, một câu: id lấy từ URL là chữ, đổi sang số trước khi gọi huyLich.</code></pre>
<p>"Đã thử mà không được" là dòng hay bị quên nhất. Thiếu nó, phiên sau lại thử đúng cách đó, và bạn trả tiền hai lần.</p>
<p>Nhờ vậy tin nhắn đầu của phiên mới rất ngắn:</p>
<pre><code class="language-text">Đọc BAN-GIAO.md và viec/ke-hoach.md. Chạy npm test để xác nhận trạng thái.
Nói lại bước tiếp theo bằng một câu, chờ tôi đồng ý rồi mới sửa.</code></pre>
<p>Bảo nó <strong>nói lại bước tiếp theo</strong> là cách rẻ để thử xem bản bàn giao có rõ không. Mỗi lần chạy, script ghi đè <code>BAN-GIAO.md</code> cũ. Nếu chỉ mình bạn dùng, thêm nó vào <code>.gitignore</code>. Nếu bạn cùng nhóm làm tiếp, commit nó chung với commit <code>wip:</code>.</p>

<h3>Khi script chạm hạn mức</h3>
<p>Script gọi agent cho nhiều tệp thì phải dừng lại, đừng gõ mãi một cánh cửa đã đóng. Hãy lưu các tệp đã xong, dừng ở lỗi hạn mức đầu tiên, và làm tiếp sau. Bài tự làm 3 của <a href="/courses/ai-coding/learn?lessonSlug=ai-4-1-api-dau-tien" target="_blank" rel="noopener">bài 4.1</a> chính là việc này. Còn chờ rồi thử lại bên trong một sản phẩm (lỗi 429) học ở <a href="/courses/llm-apps/learn?lessonSlug=llm-6-3-rate-limit" target="_blank" rel="noopener">LLM Apps 6.3</a>.</p>

<h3>Không có nó vẫn làm tiếp được</h3>
<p>Hạn mức cũng hết vào tuần thi, hoặc năm phút trước buổi demo. Vì vậy:</p>
<ul>
<li>Tối nào cũng giữ nhánh chính chạy được.</li>
<li>Đừng để lại phần mã nào chỉ có agent "hiểu". Nếu bạn không tự tay làm tiếp được một tiếng, đó là dấu hiệu nên quay lại <a href="/courses/ai-coding/learn?lessonSlug=ai-2-5-tu-giai-thich" target="_blank" rel="noopener">bài 2.5</a>.</li>
<li>Làm việc rủi ro trước, để việc dễ cho hôm nào hết hạn mức.</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Một phiên dùng cho cả tuần.</strong></li>
<li><strong>Đổ cả tệp log vào khung chat.</strong> Hãy cắt lấy 20 dòng cần thiết.</li>
<li><strong>Dùng chút hạn mức cuối cho "sửa thêm một chỗ nữa".</strong> Hãy dùng nó để dừng cho gọn.</li>
<li><strong>Nhờ agent viết bản bàn giao theo trí nhớ.</strong> Hãy để lệnh viết phần sự thật.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Trong <code>dem.mjs</code>, đổi số token mỗi lượt thành 500, rồi thành 8000. Khi nào thì chia phiên có lợi nhất?</li>
<li>Thêm vào <code>ban-giao.mjs</code> năm commit gần nhất kể từ tag <code>goc</code>. Gợi ý: <code>git log --oneline goc..HEAD | head -5</code>.</li>
<li>Cố ý dừng phiên LabFlow kế tiếp ở giữa chừng. Viết bản bàn giao, chờ một ngày, rồi làm tiếp từ nó. Câu hỏi nào nó không trả lời được? Thêm dòng đó vào mẫu.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Vì sao cùng một câu hỏi mà lượt 40 tốn nhiều token hơn lượt 1?</summary><p>Vì toàn bộ cuộc trò chuyện tới lúc đó được gửi kèm.</p></details>
<details><summary>Bạn xong một việc và muốn làm việc khác không liên quan. Dọn sạch hay nén?</summary><p>Dọn sạch. Việc sau không cần cuộc trò chuyện cũ.</p></details>
<details><summary>Phần nào của bản bàn giao nên do người viết?</summary><p>Điều đã thử mà hỏng, quyết định kèm lý do, và bước tiếp theo. Trạng thái, tệp và test thì lấy từ lệnh.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">Bài 1.2: Bộ nhớ dự án</span><span class="lc-sub">Điều gì nên sống qua mọi phiên</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 6.2</span><span class="lc-sub">Ước lượng chi phí của một ứng dụng</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Lượt nào cũng gửi lại toàn bộ cuộc trò chuyện. Việc mới thì phiên mới.</li>
<li>Dọn giữa hai việc, nén ở giữa một việc dài, giữ kiến thức trong tệp.</li>
<li>Khi hết hạn mức: xem trạng thái, viết bàn giao, commit <code>wip:</code>. Lệnh viết sự thật, bạn viết lý do.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
  ],
};
