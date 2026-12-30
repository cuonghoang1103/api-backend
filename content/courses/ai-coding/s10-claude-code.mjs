/**
 * Chương 10 — Claude Code như người đi làm (khoá ai-coding). Thêm ngày 30/12/2026, đối chiếu tài liệu chính thức code.claude.com cùng ngày, Claude Code 2.1.358.
 * Bài 10.1: MỘT lượt giao việc chạy thật (claude -p, cấu hình riêng của dự án) trên repo lab datlich, Node 22.23.3. Mã trang chủ, câu tóm tắt và lời xin chạy
 * script Python trong bài là của lượt đó. Màn hình hỏi quyền chụp từ Claude Code thật, phát lại đúng các bước ấy. Bảng "hỏi hay không hỏi" đo từng ô
 * (frontend/src/components/dev-lab/engine/permit-that.json). Mọi kết quả git/npm chạy thật.
 * LUẬT CHỐNG LỖI THỜI: không ghi giá, hạn mức, tên model ở đây; những thứ đó chỉ nằm trong bài bảng tra của chương 12.
 */
import { labEmbed } from '../../_labs.mjs';

const e = (s) => s.replace(/^\n|\n$/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ma = (loai, s) => `<pre><code class="language-${loai}">${e(s)}</code></pre>`;
const ra = (s) => `<div class="out">${e(s)}</div>`;

const TEST = String.raw`
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { taoServer } from '../src/server.mjs';

let server, goc;
before(async () => {
  server = taoServer([{ phong: 'A101', nguoi: 'Lan', batDau: 540, ketThuc: 600 }]);
  await new Promise((xong) => server.listen(0, xong));
  goc = 'http://localhost:' + server.address().port;
});
after(() => server.close());

test('GET / trả về trang HTML có tên phòng, tên người và giờ dạng 09:00', async () => {
  const r = await fetch(goc + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  const chu = await r.text();
  for (const can of ['A101', 'Lan', '09:00', '10:00']) assert.ok(chu.includes(can), 'thiếu ' + can);
});`;
const LUAT = `
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}`;
const DO = `
$ npm test 2>&1 | grep -E "^(not ok|# (tests|pass|fail))"
not ok 9 - GET / trả về trang HTML có tên phòng, tên người và giờ dạng 09:00
# tests 9
# pass 8
# fail 1
$ git add .claude && git commit -qm "chore: cấm agent đọc .env"
$ git add test && git commit -qm "test: trang chủ phải hiện bảng lịch"
$ git log --oneline
d8e478d test: trang chủ phải hiện bảng lịch
5656696 chore: cấm agent đọc .env
4817bea chore: datlich, 8 test xanh (hết bài 1.8)`;
const TIN = `
 Trust this folder?
 /home/ban/datlich
 Files here can run code without asking.

 ❯ No, exit
   Yes, I trust this folder`;
const HOI1 = `
 python3 - <<'EOF'
 p='src/server.mjs'
 s=open(p).read()
 …
 open(p,'w').write(s)
 EOF

 A quote after an opening brace in this command can't be checked before it runs
 Do you want to proceed?
 ❯ 1. Yes
   2. Yes, and switch to auto mode · auto mode handles these prompts for you
   3. No

 ↑ 20 more lines
 tab to amend · esc to cancel`;
const HOI2 = `
 Do you want to make this edit to server.mjs?
 ❯ 1. Yes
   2. Yes, and switch to accept edits (auto-approve file edits and common file commands) for this
      session (shift+tab)
   3. No`;
const HOI3 = `
 npm test 2>&1 | tail -30; git status --short

 Do you want to proceed?
 ❯ 1. Yes
   2. Yes, and don't ask again for: npm test *
   3. Yes, and switch to auto mode · auto mode handles these prompts for you
   4. No`;
const DATMAU = `node -e "for (const [phong, nguoi, batDau, ketThuc] of [['B202','Minh',480,570],['A101','Huy',600,690],['A101','Lan',540,600]]) fetch('http://localhost:3000/lich',{method:'POST',body:JSON.stringify({phong,nguoi,batDau,ketThuc})}).then(r=>console.log(r.status))"`;
const DIFF = String.raw`
$ git diff --stat
 src/server.mjs | 41 +++++++++++++++++++++++++++++++++++++++++
 1 file changed, 41 insertions(+)

+// Dữ liệu do người dùng gửi lên, phải thoát ký tự trước khi chèn vào HTML.
+const thoatHtml = (chu) => String(chu ?? '').replace(/[&<>"']/g, (c) => ${'`&#${c.charCodeAt(0)};`'});
+const gio = (phut) => [Math.floor(phut / 60), phut % 60].map((so) => String(so).padStart(2, '0')).join(':');
+function trangLich(danhSach) {
+  const hang = [...danhSach]
+    .sort((a, b) => String(a.phong).localeCompare(String(b.phong), 'vi', { numeric: true }) || a.batDau - b.batDau)
+    .map((l) => ${"`<tr>${[l.phong, l.nguoi, gio(l.batDau), gio(l.ketThuc)].map((o) => `<td>${thoatHtml(o)}</td>`).join('')}</tr>`"})
+    .join('\n');
   …
+    if (req.method === 'GET' && req.url === '/') {
+      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
+      return res.end(trangLich(danhSach));
+    }`;
const PHA = String.raw`
$ git add src/server.mjs
  … đổi <td>${'${thoatHtml(o)}'}</td> thành <td>${'${o}'}</td> …
$ npm test 2>&1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 9
# pass 9
# fail 0`;
const TEST2 = String.raw`
test('tên có thẻ HTML thì hiện ra như chữ thường, không thành thẻ thật', async () => {
  const dat = { phong: 'B202', nguoi: '<b>Tí</b>', batDau: 480, ketThuc: 540 };
  await fetch(goc + '/lich', { method: 'POST', body: JSON.stringify(dat) });
  const chu = await (await fetch(goc + '/')).text();
  assert.equal(chu.includes('<b>Tí</b>'), false);
});`;
const PHA2 = `
$ npm test 2>&1 | grep -E "^(not ok|# (tests|pass|fail))"
not ok 10 - tên có thẻ HTML thì hiện ra như chữ thường, không thành thẻ thật
# tests 10
# pass 9
# fail 1
$ git restore src/server.mjs
$ npm test 2>&1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 10
# pass 10
# fail 0
$ git add test && git commit -qm "feat: trang chủ hiện bảng lịch, chặn thẻ HTML trong tên"`;
const BANG = (p, n, t, d) => `<table><thead><tr><th>${p}</th><th>${n}</th><th>${t}</th><th>${d}</th></tr></thead><tbody><tr><td>A101</td><td>Lan</td><td>09:00</td><td>10:00</td></tr><tr><td>A101</td><td>Huy</td><td>10:00</td><td>11:30</td></tr><tr><td>B202</td><td>Minh</td><td>08:00</td><td>09:30</td></tr></tbody></table>`;
const D = 'https://code.claude.com/docs/en';
const lk = (p, chu) => `<a href="${D}/${p}" target="_blank" rel="noopener">${chu}</a>`;
const cheo = (slug, bai, ico, ten, vi) => `<a class="link-card lien-ket-cheo" href="/courses/${slug}/learn?lessonSlug=${bai}" target="_blank" rel="noopener"><span class="lc-ico">${ico}</span><span class="lc-body"><span class="lc-title">${ten}</span><span class="lc-sub">${vi}</span></span></a>`;

import G10_1 from './giang/aic-10-1.mjs';

export default {
  lessons: [
    {
      title: 'Claude Code from zero: install, sign in, and stand guard|||Claude Code từ đầu: cài, đăng nhập và đứng gác',
      slug: 'ai-10-1-phien-dau',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: nhờ Claude Code thêm trang xem lịch cho repo datlich rồi mở trình duyệt thấy bảng. Cài và đăng nhập, bốn màn hình đầu tiên, một luật cấm đọc .env, ba câu hỏi quyền gặp thật, từ chối một script không đọc nổi, đọc diff, thử phá để lộ chỗ test chưa canh. Có mô phỏng "cho phép hay từ chối".',
      content: `
${G10_1}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Claude Code</span>
<h2>Claude Code from zero: install, sign in, and stand guard</h2>
<p class="lead">Your ten-minute mission: <code>datlich</code> has an API but no page. Ask Claude Code to add one, open the browser, and see a table of bookings. On the way you learn the skill that matters most in the terminal, which is answering its questions well.</p>

<div class="callout warn">
<p><strong>Checked on 30/12/2026 with Claude Code 2.1.358.</strong> See your own version: <code>claude --version</code>.</p>
<table>
<thead><tr><th>Lasts for years</th><th>Changes often, look again here</th></tr></thead>
<tbody>
<tr><td>Small task, limits, a command that proves it</td><td>Install commands: ${lk('setup', 'Setup')}</td></tr>
<tr><td>Read each request before you answer</td><td>Names of the modes and which one a session starts in: ${lk('permission-modes', 'Permission modes')}</td></tr>
<tr><td>Block secrets with a rule, not with a promise</td><td>Wording of the questions and keys: ${lk('interactive-mode', 'Interactive mode')}</td></tr>
<tr><td>The diff is the truth, and you make the commit</td><td>Which plans include Claude Code: ${lk('setup', 'Setup')}</td></tr>
</tbody>
</table>
</div>

<p>Lesson 1.8 was a first session with any agent. This one is only about Claude Code, screen by screen. If something here does not match your screen, trust your screen and open the page on the right.</p>

<h3>Goals</h3>
<ul>
<li>Install, sign in, and know what each of the first screens is asking.</li>
<li>Write one rule that keeps <code>.env</code> out of the conversation.</li>
<li>Answer the three kinds of question: a command, an edit, a test run.</li>
<li>Refuse a request with a reason, and see the agent change its approach.</li>
<li>Find something your tests do not guard yet.</li>
</ul>

<h3>Step 1. Install</h3>
<table>
<thead><tr><th>System</th><th>Command</th><th>Updates itself?</th></tr></thead>
<tbody>
<tr><td>macOS, Linux, WSL</td><td><code>curl -fsSL https://claude.ai/install.sh | bash</code></td><td>Yes</td></tr>
<tr><td>Windows PowerShell</td><td><code>irm https://claude.ai/install.ps1 | iex</code></td><td>Yes</td></tr>
<tr><td>Homebrew</td><td><code>brew install --cask claude-code</code></td><td>No: <code>brew upgrade claude-code</code></td></tr>
<tr><td>WinGet</td><td><code>winget install Anthropic.ClaudeCode</code></td><td>No: <code>winget upgrade Anthropic.ClaudeCode</code></td></tr>
</tbody>
</table>
<p>Pick <strong>one</strong> row. Then open a <strong>new</strong> terminal window and check:</p>
${ra('$ claude --version\n2.1.358 (Claude Code)')}
<p>"Command not found"? The program is there but your shell does not know the folder. The page ${lk('troubleshoot-install', 'Troubleshoot installation')} has the fix for each system. On Windows, <a href="https://git-scm.com/downloads/win" target="_blank" rel="noopener">Git for Windows</a> is recommended, so that the agent can use Bash.</p>

<h3>Step 2. Prepare the repo, before the agent wakes up</h3>
<p>You need <code>datlich</code> as it was at the end of lesson 1.8: eight green tests, nothing uncommitted. Make a branch, then two small files.</p>
${ma('bash', 'git switch -c hoc/trang-lich')}
<p><strong>File one is a rule.</strong> Claude Code may read any file in the project without asking you, and that includes <code>.env</code>. Put this in <code>.claude/settings.json</code>:</p>
${ma('json', LUAT)}
<p>I measured it on 2.1.358. Without the rule, the fake key in <code>.env</code> was read at once, with no question, in manual mode too. With the rule, reading the file is refused, and so is <code>cat .env</code>. It is not a wall, though: a program you allow to run can still open the file. Real keys do not belong in a practice repo at all.</p>
<p><strong>File two is the red test.</strong> Create <code>test/trang.test.mjs</code>:</p>
${ma('javascript', TEST)}
${ra(DO)}
<p>One red, for the right reason: there is no page yet. Now the agent has a target you wrote yourself.</p>

<h3>Step 3. Start it, and read four screens</h3>
${ma('bash', 'cd datlich\nclaude --permission-mode manual')}
<ol>
<li><strong>Colours.</strong> Pick one that you can read. You can change it later with <code>/theme</code>.</li>
<li><strong>Sign in.</strong> Choose your Claude account with a subscription, or a Console account that pays for what you use. A browser window opens. If it does not, press <code>c</code> to copy the address. The free claude.ai plan does not include Claude Code.</li>
<li><strong>Security notes.</strong> Two sentences worth reading: Claude can make mistakes, and only use it with code you trust.</li>
<li><strong>Do you trust this folder?</strong> A project can carry settings that run programs, so a stranger's repo deserves a look first.</li>
</ol>
${ra(TIN)}
<p>Look where the arrow stands. It is on <strong>No</strong>. If you press Enter out of habit, Claude Code closes and tells you the folder is not trusted. Nothing is broken: run it again and choose Yes, because you wrote this repo.</p>
<p>Then the prompt appears. Read the last line of the screen: <code>⏸ manual mode on</code>. Without the flag, a recent version starts in <strong>auto</strong> mode, where a second model checks the actions instead of you. That is lesson 10.2. While you are learning, be the one who answers.</p>
<p>Did you set the variable <code>ANTHROPIC_API_KEY</code> some time ago? Then you get one more question, whether to use that key. The suggested answer is No. A Yes means this session is billed to the key, not to your plan.</p>

<h3>Step 4. Give the task</h3>
${ma('text', `
Make the failing test in test/trang.test.mjs pass.
- Add GET / in src/server.mjs: an HTML page with a table of bookings.
- Columns: Phòng, Người đặt, Từ, Đến. Times as 09:00. Sort by room, then by start.
- Pleasant to look at, CSS inside the page. Add no package.
- Do not change the test folder or src/lich.mjs.
- Check with: npm test. All 9 tests must be green.
Summarise in three lines when done. Do not commit.`)}
<p>From here on you see one real run from 30/12/2026. Your agent will write different code. The questions will look the same.</p>

<h3>Step 5. Three questions, three answers</h3>
<h4>Question one: a script you cannot check</h4>
<p>It read the files first, which needed no permission. Then it asked for this. I have cut the middle: the real command was 50 lines long.</p>
${ra(HOI1)}
<p><strong>The agent is going the wrong way. What do you do?</strong> It wants to change a file with a Python script instead of its edit tool. The change may be fine. The point is that you cannot see it. Move to <strong>No</strong>, press <code>Tab</code>, and say what you want instead:</p>
${ma('text', 'No, do not edit files with a script. Use the edit tool so I can see the diff.')}
<p>"No" on its own stops the agent. "No, and here is why" steers it. The very next request was the right one.</p>

<h4>Question two: an edit</h4>
${ra(HOI2)}
<p>Above this question the screen shows the change itself, line by line, with a <code>+</code> in front. That is what you read. Is it the right file? Is there anything you did not ask for? Then <strong>Yes</strong>. Choice 2 stops asking about edits for the whole session. Keep it for the day you are used to reading <code>git diff</code> at the end.</p>

<h4>Question three: running the tests</h4>
${ra(HOI3)}
<p>You named this command in the task. Yes. Here "don't ask again" is a reasonable choice, because you know exactly what <code>npm test</code> does in this repo.</p>
<p>When it finished, it wrote three lines:</p>
${ra(`Đã thêm GET / trong src/server.mjs: bảng lịch 4 cột, giờ dạng 09:00, xếp theo phòng rồi giờ bắt đầu, CSS ngay trong trang.
npm test xanh cả 9/9; chỉ sửa src/server.mjs, không thêm gói và chưa commit.
Tên phòng và người đặt được thoát ký tự HTML, để dữ liệu gửi qua POST /lich không chèn được mã vào trang.`)}
<p>Three claims: the page exists, only one file changed, and names are made safe. Keep them. You are about to check all three.</p>

<h3>Play it: yes or no?</h3>
<p>Eight requests from one session. Decide each one. Some of them never ask, and that is the lesson. Play once as it is, then add the <code>deny</code> rule, then switch to Accept edits.</p>
${labEmbed('dev-lab', 'permit', 'manual', 'en', 'guard the terminal: eight requests, yes or no')}

<h3>Step 6. See it with your own eyes</h3>
<p>Before, <code>http://localhost:3000/</code> answered <code>{"loi":"Không có đường dẫn này"}</code>. Now start the server in a second terminal with <code>npm start</code>, and book three rooms from the first:</p>
${ma('bash', DATMAU)}
${ra('201\n201\n201')}
<p>Open <code>http://localhost:3000/</code>. You sent room B202 first, and the page still shows A101 on top:</p>
${BANG('Phòng', 'Người đặt', 'Từ', 'Đến')}
<p>That is the result of the ten minutes. Claim one is true.</p>

<h3>Step 7. Read the diff, then break it</h3>
<p>Leave Claude Code with <code>/exit</code>, or use another terminal.</p>
${ra(DIFF)}
<p>One file, 41 new lines, nothing removed. Claim two is true.</p>
<p>Read all 41 once. About thirty of them are HTML and CSS, and you judged those with your eyes in step 6. Then stop at three lines, because these make decisions:</p>
<table>
<thead><tr><th>The line</th><th>What it decides</th><th>Verdict</th></tr></thead>
<tbody>
<tr><td><code>const hang = [...danhSach]</code></td><td>Sorts a copy. I removed the <code>[...]</code> to see: after one visit to the page, the API <code>GET /lich</code> answered in a different order</td><td>Good. Keep it</td></tr>
<tr><td><code>&lt;td&gt;\${thoatHtml(o)}&lt;/td&gt;</code></td><td>What a visitor's browser receives when a name contains code</td><td>Good. But who guards it?</td></tr>
<tr><td><code>req.url === '/'</code></td><td>Which address gets the page. It must match exactly, so <code>/?x=1</code> answers 404</td><td><strong>Suspicious.</strong> A link shared in a chat app often gets a tail added</td></tr>
</tbody>
</table>
<p>The suspicious line is not wrong for today's task. You asked for <code>GET /</code> and you got it. But now you know where the edge is, so you decide: fix it now, or write it down. That is what reading a diff is for. Look for lines that compare, change shared data, or handle something a stranger typed.</p>
<p>Claim three is the interesting one. <code>thoatHtml</code> turns <code>&lt;</code> into a harmless code, so a person who books with the name <code>&lt;script&gt;…</code> cannot run a program in your visitors' browsers. Is any test guarding that line? Save the good version with <code>git add</code>, remove the call, and run the tests:</p>
${ra(PHA)}
<p><strong>Still nine green.</strong> The protection is gone and no test noticed. The next person, or the next agent, could delete it while "tidying up", and you would never know. So write the missing test at the end of <code>test/trang.test.mjs</code>:</p>
${ma('javascript', TEST2)}
${ra(PHA2)}
<p>Red with the damage, green with the good version. Now the line is guarded, and you commit with your own hand.</p>

<h3>Quick reference</h3>
<table>
<thead><tr><th>In your shell</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>claude</code></td><td>Start in this folder</td></tr>
<tr><td><code>claude --permission-mode manual</code></td><td>Start with questions on</td></tr>
<tr><td><code>claude -c</code></td><td>Continue the latest conversation here</td></tr>
<tr><td><code>claude doctor</code></td><td>Check the installation</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Inside a session</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>Esc</code></td><td>Stop it now. Work done so far stays</td></tr>
<tr><td><code>Esc</code> <code>Esc</code> on an empty line</td><td>Go back to an earlier point (<code>/rewind</code>)</td></tr>
<tr><td><code>Shift</code>+<code>Tab</code></td><td>Change the permission mode</td></tr>
<tr><td><code>Tab</code> on Yes or No</td><td>Add a sentence to your answer</td></tr>
<tr><td><code>@</code> and a file name</td><td>Point at a file</td></tr>
<tr><td><code>!</code> and a command</td><td>Run a command yourself, and let it see the output</td></tr>
<tr><td><code>/status</code>, <code>/usage</code></td><td>Version and account; how much you have used</td></tr>
<tr><td><code>/help</code>, <code>/powerup</code></td><td>List of commands; short lessons inside the program</td></tr>
<tr><td><code>/changelog</code></td><td>What changed in each version</td></tr>
</tbody>
</table>

<h3>When it goes wrong</h3>
<table>
<thead><tr><th>You see</th><th>Do this</th></tr></thead>
<tbody>
<tr><td>It closed right after the trust question</td><td>Enter chose No. Start again and move to Yes</td></tr>
<tr><td>No questions at all, files are changing</td><td>Press <code>Esc</code>. Read the last line of the screen, press <code>Shift</code>+<code>Tab</code> until it says manual</td></tr>
<tr><td>A command you do not understand</td><td>No, then: "explain this command, part by part"</td></tr>
<tr><td>It asks to change a test</td><td>No, and repeat the limit from the task</td></tr>
<tr><td>You said Yes to something wrong</td><td><code>Esc</code>, then <code>git status</code> and <code>git diff</code>. Nothing is lost if you committed first</td></tr>
</tbody>
</table>

<h3>Practice</h3>
<ol>
<li>Do the mission. Write down every question it asked and what you answered.</li>
<li>Ask it to highlight the bookings of one room, for example <code>/?phong=A101</code>. Before you start, open <code>/?x=1</code> in the browser. What do you get, and why? Look at how the code compares <code>req.url</code>.</li>
<li>Send a booking that starts at minute 90.5. Look at the page. Write the test that should have stopped it. (This is the practice task from lesson 1.8, now you can see the damage.)</li>
</ol>

<h3>Check yourself</h3>
<details><summary>Manual mode is on. Does Claude Code ask before reading .env?</summary><p>No. Reading inside the project never asks. You need a <code>deny</code> rule, and it is better to have no real secret there at all.</p></details>
<details><summary>Why refuse a script that would probably do the right thing?</summary><p>Because you cannot see the change. The edit tool shows the same change as a diff, so you lose nothing by asking for it.</p></details>
<details><summary>Nine tests are green. How did we find out that something was not guarded?</summary><p>By removing the line on purpose. The tests stayed green, so nobody was watching it.</p></details>

<h3>Go deeper</h3>
${cheo('git', 'git-2-2-show-va-diff', '🌿', 'Git · 2.2: show and diff', 'Read 41 new lines without getting lost')}
${cheo('testing', 'tst-1-1-cau-truc', '🧪', 'Testing · 1.1: The structure of a test', 'If the red test in step 2 felt hard')}

<h3>Summary</h3>
<ul>
<li>One install method, a new terminal, <code>claude --version</code>.</li>
<li>The trust question starts on No. The last line of the screen tells you the mode.</li>
<li>Reading never asks, so protect <code>.env</code> with a rule.</li>
<li>No, plus a reason, is how you steer.</li>
<li>Green tests only guard what they test. Break a line to find out.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Claude Code</span>
<h2>Claude Code từ đầu: cài, đăng nhập và đứng gác</h2>
<p class="lead">Nhiệm vụ mười phút: <code>datlich</code> có API mà chưa có trang nào để xem. Bạn nhờ Claude Code thêm một trang, mở trình duyệt, và thấy bảng lịch hiện ra. Trên đường đi, bạn học kỹ năng quan trọng nhất khi ngồi trước terminal: trả lời cho khéo những câu nó hỏi.</p>

<div class="callout warn">
<p><strong>Kiểm ngày 30/12/2026 với Claude Code 2.1.358.</strong> Xem bản của bạn: <code>claude --version</code>.</p>
<table>
<thead><tr><th>Bền lâu</th><th>Hay đổi, xem lại ở đây</th></tr></thead>
<tbody>
<tr><td>Việc nhỏ, giới hạn rõ, có lệnh chứng minh</td><td>Lệnh cài: ${lk('setup', 'Setup')}</td></tr>
<tr><td>Đọc từng yêu cầu rồi mới trả lời</td><td>Tên các chế độ, và phiên bắt đầu ở chế độ nào: ${lk('permission-modes', 'Permission modes')}</td></tr>
<tr><td>Chặn bí mật bằng luật, không bằng lời hứa</td><td>Câu chữ của các câu hỏi, phím tắt: ${lk('interactive-mode', 'Interactive mode')}</td></tr>
<tr><td>Diff mới là sự thật, và người commit là bạn</td><td>Gói nào dùng được Claude Code: ${lk('setup', 'Setup')}</td></tr>
</tbody>
</table>
</div>

<p>Bài 1.8 là buổi đầu với một agent bất kỳ. Bài này chỉ nói về Claude Code, đi qua từng màn hình. Chỗ nào không giống màn hình của bạn thì hãy tin màn hình của bạn, rồi mở trang ở cột bên phải.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Cài, đăng nhập, và biết mỗi màn hình đầu tiên đang hỏi gì.</li>
<li>Viết một luật giữ <code>.env</code> ở ngoài cuộc trò chuyện.</li>
<li>Trả lời được ba loại câu hỏi: chạy lệnh, sửa tệp, chạy test.</li>
<li>Từ chối kèm lý do, và thấy agent đổi cách làm.</li>
<li>Tìm ra một chỗ mà bộ test chưa canh.</li>
</ul>

<h3>Bước 1. Cài</h3>
<table>
<thead><tr><th>Máy</th><th>Lệnh</th><th>Tự cập nhật?</th></tr></thead>
<tbody>
<tr><td>macOS, Linux, WSL</td><td><code>curl -fsSL https://claude.ai/install.sh | bash</code></td><td>Có</td></tr>
<tr><td>Windows PowerShell</td><td><code>irm https://claude.ai/install.ps1 | iex</code></td><td>Có</td></tr>
<tr><td>Homebrew</td><td><code>brew install --cask claude-code</code></td><td>Không: <code>brew upgrade claude-code</code></td></tr>
<tr><td>WinGet</td><td><code>winget install Anthropic.ClaudeCode</code></td><td>Không: <code>winget upgrade Anthropic.ClaudeCode</code></td></tr>
</tbody>
</table>
<p>Chọn <strong>một</strong> dòng thôi. Rồi mở một cửa sổ terminal <strong>mới</strong> và kiểm:</p>
${ra('$ claude --version\n2.1.358 (Claude Code)')}
<p>Báo "command not found"? Chương trình đã có, chỉ là shell chưa biết thư mục đó. Trang ${lk('troubleshoot-install', 'Troubleshoot installation')} có cách sửa cho từng hệ máy. Trên Windows thì nên cài thêm <a href="https://git-scm.com/downloads/win" target="_blank" rel="noopener">Git for Windows</a> để agent dùng được Bash.</p>

<h3>Bước 2. Dọn sẵn repo, trước khi agent thức dậy</h3>
<p>Bạn cần <code>datlich</code> như lúc hết bài 1.8: tám test xanh, không còn gì chưa commit. Tạo một nhánh, rồi viết hai tệp nhỏ.</p>
${ma('bash', 'git switch -c hoc/trang-lich')}
<p><strong>Tệp thứ nhất là một luật.</strong> Claude Code được đọc mọi tệp trong dự án mà không cần hỏi bạn, kể cả <code>.env</code>. Đặt đoạn này vào <code>.claude/settings.json</code>:</p>
${ma('json', LUAT)}
<p>Mình đã đo trên bản 2.1.358. Không có luật thì khoá giả trong <code>.env</code> bị đọc ngay, không một câu hỏi, kể cả ở chế độ manual. Có luật thì đọc tệp bị từ chối, và <code>cat .env</code> cũng bị từ chối. Nhưng nó không phải bức tường: một chương trình bạn đã cho chạy vẫn mở được tệp đó. Repo để tập thì đừng bao giờ chứa khoá thật.</p>
<p><strong>Tệp thứ hai là bài test đỏ.</strong> Tạo <code>test/trang.test.mjs</code>:</p>
${ma('javascript', TEST)}
${ra(DO)}
<p>Một cái đỏ, đúng lý do: chưa có trang nào cả. Giờ agent có một cái đích do chính bạn viết.</p>

<h3>Bước 3. Mở lên, và đọc bốn màn hình</h3>
${ma('bash', 'cd datlich\nclaude --permission-mode manual')}
<ol>
<li><strong>Màu chữ.</strong> Chọn kiểu nào bạn đọc rõ. Sau này đổi bằng <code>/theme</code>.</li>
<li><strong>Đăng nhập.</strong> Chọn tài khoản Claude có gói trả phí, hoặc tài khoản Console trả theo lượng dùng. Trình duyệt sẽ mở ra. Nếu nó không mở, bấm <code>c</code> để chép địa chỉ. Gói miễn phí của claude.ai không dùng được Claude Code.</li>
<li><strong>Ghi chú an toàn.</strong> Hai câu đáng đọc: Claude có thể sai, và chỉ dùng với mã bạn tin.</li>
<li><strong>Bạn có tin thư mục này không?</strong> Một dự án có thể mang theo cấu hình tự chạy chương trình, nên repo của người lạ thì phải ngó qua trước đã.</li>
</ol>
${ra(TIN)}
<p>Nhìn xem mũi tên đang đứng ở đâu. Nó đứng ở <strong>No</strong>. Bấm Enter theo thói quen là Claude Code đóng lại, và báo thư mục này chưa được tin. Không có gì hỏng cả: chạy lại rồi chọn Yes, vì repo này do bạn viết.</p>
<p>Rồi ô nhập hiện ra. Đọc dòng cuối màn hình: <code>⏸ manual mode on</code>. Nếu không có cờ kia, bản gần đây sẽ bắt đầu ở chế độ <strong>auto</strong>, nơi một model thứ hai xét các hành động thay bạn. Chuyện đó để bài 10.2. Đang học thì hãy là người trả lời.</p>
<p>Hồi trước bạn từng đặt biến <code>ANTHROPIC_API_KEY</code>? Vậy sẽ có thêm một câu hỏi: có dùng khoá đó không. Câu trả lời được gợi ý là No. Chọn Yes nghĩa là phiên này tính tiền vào khoá, không tính vào gói của bạn.</p>

<h3>Bước 4. Giao việc</h3>
${ma('text', `
Làm cho test đỏ trong test/trang.test.mjs xanh.
- Thêm GET / trong src/server.mjs: trả về một trang HTML hiện bảng lịch đặt phòng.
- Cột: Phòng, Người đặt, Từ, Đến. Giờ viết dạng 09:00. Xếp theo phòng, rồi theo giờ bắt đầu.
- Trang nhìn dễ chịu, CSS đặt ngay trong trang. Không thêm gói nào.
- Không sửa thư mục test và src/lich.mjs.
- Kiểm bằng: npm test. Cả 9 test phải xanh.
Xong thì tóm tắt trong ba dòng. Đừng commit.`)}
<p>Từ đây trở đi là một lượt chạy thật ngày 30/12/2026. Agent của bạn sẽ viết mã khác. Còn các câu hỏi thì trông giống vậy.</p>

<h3>Bước 5. Ba câu hỏi, ba cách trả lời</h3>
<h4>Câu một: một script bạn không kiểm nổi</h4>
<p>Nó đọc các tệp trước, việc này không cần xin phép. Rồi nó xin chạy cái dưới đây. Mình đã cắt phần giữa: lệnh thật dài 50 dòng.</p>
${ra(HOI1)}
<p><strong>Agent đang đi sai đường. Bạn xử lý sao?</strong> Nó muốn sửa tệp bằng một script Python, thay vì dùng công cụ sửa tệp. Có thể thay đổi đó vẫn đúng. Vấn đề là bạn không nhìn thấy nó. Chuyển xuống <strong>No</strong>, bấm <code>Tab</code>, rồi nói điều bạn muốn:</p>
${ma('text', 'Đừng sửa tệp bằng script. Dùng công cụ sửa để mình xem diff.')}
<p>Chỉ nói "không" thì agent dừng lại. Nói "không, vì thế này" thì bạn đang lái nó. Ngay yêu cầu kế tiếp đã đúng ý.</p>

<h4>Câu hai: sửa tệp</h4>
${ra(HOI2)}
<p>Phía trên câu hỏi này, màn hình hiện chính thay đổi đó, từng dòng, có dấu <code>+</code> ở đầu. Cái cần đọc là chỗ đó. Đúng tệp chưa? Có gì bạn không nhờ không? Ổn thì <strong>Yes</strong>. Lựa chọn 2 là thôi hỏi về chuyện sửa tệp trong cả phiên. Để dành nó cho lúc bạn đã quen đọc <code>git diff</code> cuối buổi.</p>

<h4>Câu ba: chạy test</h4>
${ra(HOI3)}
<p>Lệnh này bạn đã nêu trong lời giao việc. Đồng ý. Ở đây chọn "đừng hỏi lại" cũng hợp lý, vì bạn biết rõ <code>npm test</code> làm gì trong repo này.</p>
<p>Làm xong, nó viết ba dòng:</p>
${ra(`Đã thêm GET / trong src/server.mjs: bảng lịch 4 cột, giờ dạng 09:00, xếp theo phòng rồi giờ bắt đầu, CSS ngay trong trang.
npm test xanh cả 9/9; chỉ sửa src/server.mjs, không thêm gói và chưa commit.
Tên phòng và người đặt được thoát ký tự HTML, để dữ liệu gửi qua POST /lich không chèn được mã vào trang.`)}
<p>Ba lời khẳng định: đã có trang, chỉ sửa một tệp, và tên người được làm cho an toàn. Giữ lại đó. Bạn sắp kiểm cả ba.</p>

<h3>Chơi thử: cho phép hay từ chối?</h3>
<p>Tám yêu cầu trong một buổi, bạn quyết từng cái. Có cái không hề hỏi, và đó mới là bài học. Chơi một lượt như sẵn có, rồi bật luật <code>deny</code>, rồi đổi sang Accept edits.</p>
${labEmbed('dev-lab', 'permit', 'manual', 'vi', 'đứng gác terminal: tám yêu cầu, cho hay không')}

<h3>Bước 6. Nhìn tận mắt</h3>
<p>Lúc trước, <code>http://localhost:3000/</code> trả lời <code>{"loi":"Không có đường dẫn này"}</code>. Giờ mở terminal thứ hai chạy <code>npm start</code>, rồi ở terminal đầu đặt ba phòng:</p>
${ma('bash', DATMAU)}
${ra('201\n201\n201')}
<p>Mở <code>http://localhost:3000/</code>. Bạn gửi phòng B202 trước, vậy mà trang vẫn xếp A101 lên đầu:</p>
${BANG('Phòng', 'Người đặt', 'Từ', 'Đến')}
<p>Đây là thành quả của mười phút. Lời khẳng định thứ nhất đúng.</p>

<h3>Bước 7. Đọc diff, rồi thử phá</h3>
<p>Thoát Claude Code bằng <code>/exit</code>, hoặc dùng một terminal khác.</p>
${ra(DIFF)}
<p>Một tệp, 41 dòng mới, không xoá dòng nào. Lời khẳng định thứ hai đúng.</p>
<p>Đọc hết 41 dòng một lượt. Khoảng ba mươi dòng là HTML và CSS, những dòng đó bạn đã chấm bằng mắt ở bước 6. Rồi dừng lại ở ba dòng, vì ba dòng này đang quyết định thay bạn:</p>
<table>
<thead><tr><th>Dòng</th><th>Nó quyết định gì</th><th>Kết luận</th></tr></thead>
<tbody>
<tr><td><code>const hang = [...danhSach]</code></td><td>Xếp trên một bản sao. Mình thử bỏ <code>[...]</code>: mở trang một lần xong, API <code>GET /lich</code> trả lời theo thứ tự khác</td><td>Tốt. Giữ nguyên</td></tr>
<tr><td><code>&lt;td&gt;\${thoatHtml(o)}&lt;/td&gt;</code></td><td>Trình duyệt của người xem nhận được gì khi một cái tên có chứa mã</td><td>Tốt. Nhưng ai canh nó?</td></tr>
<tr><td><code>req.url === '/'</code></td><td>Địa chỉ nào thì ra trang. Phải khớp y hệt, nên <code>/?x=1</code> trả về 404</td><td><strong>Đáng nghi.</strong> Link gửi qua ứng dụng chat hay bị gắn thêm đuôi</td></tr>
</tbody>
</table>
<p>Dòng đáng nghi không sai với việc hôm nay. Bạn xin <code>GET /</code> và bạn có <code>GET /</code>. Nhưng giờ bạn biết cái mép nằm ở đâu, nên bạn là người quyết: sửa luôn, hay ghi lại để sau. Đọc diff là để làm việc đó. Tìm những dòng so sánh, những dòng sửa dữ liệu dùng chung, và những dòng cầm thứ do người lạ gõ vào.</p>
<p>Lời thứ ba mới thú vị. <code>thoatHtml</code> đổi dấu <code>&lt;</code> thành một mã vô hại, để người đặt phòng với cái tên <code>&lt;script&gt;…</code> không chạy được chương trình trong trình duyệt của người xem. Có bài test nào canh dòng đó không? Cất bản tốt bằng <code>git add</code>, bỏ lời gọi đó đi, rồi chạy test:</p>
${ra(PHA)}
<p><strong>Vẫn chín cái xanh.</strong> Lớp bảo vệ đã mất mà không bài test nào hay. Người sau, hoặc agent sau, có thể xoá nó trong lúc "dọn cho gọn", và bạn sẽ không bao giờ biết. Vậy thì viết bài test còn thiếu vào cuối <code>test/trang.test.mjs</code>:</p>
${ma('javascript', TEST2)}
${ra(PHA2)}
<p>Đang hỏng thì đỏ, trả lại bản tốt thì xanh. Giờ dòng đó đã có người canh, và bạn tự tay commit.</p>

<h3>Thẻ tra nhanh</h3>
<table>
<thead><tr><th>Gõ ở shell</th><th>Để làm gì</th></tr></thead>
<tbody>
<tr><td><code>claude</code></td><td>Mở trong thư mục này</td></tr>
<tr><td><code>claude --permission-mode manual</code></td><td>Mở, và bật chế độ hỏi</td></tr>
<tr><td><code>claude -c</code></td><td>Nói tiếp cuộc trò chuyện gần nhất ở đây</td></tr>
<tr><td><code>claude doctor</code></td><td>Kiểm tra bản cài</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Trong phiên</th><th>Để làm gì</th></tr></thead>
<tbody>
<tr><td><code>Esc</code></td><td>Dừng ngay. Phần đã làm vẫn còn</td></tr>
<tr><td><code>Esc</code> <code>Esc</code> khi ô nhập trống</td><td>Quay về một điểm trước đó (<code>/rewind</code>)</td></tr>
<tr><td><code>Shift</code>+<code>Tab</code></td><td>Đổi chế độ quyền</td></tr>
<tr><td><code>Tab</code> khi đứng ở Yes hoặc No</td><td>Viết thêm một câu vào câu trả lời</td></tr>
<tr><td><code>@</code> rồi tên tệp</td><td>Chỉ đích danh một tệp</td></tr>
<tr><td><code>!</code> rồi một lệnh</td><td>Tự chạy lệnh, và cho nó thấy kết quả</td></tr>
<tr><td><code>/status</code>, <code>/usage</code></td><td>Phiên bản và tài khoản; đã dùng bao nhiêu</td></tr>
<tr><td><code>/help</code>, <code>/powerup</code></td><td>Danh sách lệnh; bài học ngắn ngay trong chương trình</td></tr>
<tr><td><code>/changelog</code></td><td>Mỗi phiên bản đổi gì</td></tr>
</tbody>
</table>

<h3>Khi không suôn sẻ</h3>
<table>
<thead><tr><th>Bạn thấy</th><th>Hãy làm</th></tr></thead>
<tbody>
<tr><td>Vừa hỏi có tin thư mục không thì nó đóng luôn</td><td>Enter đã chọn No. Mở lại, chuyển xuống Yes</td></tr>
<tr><td>Nó không hỏi gì mà tệp cứ đổi</td><td>Bấm <code>Esc</code>. Đọc dòng cuối màn hình, bấm <code>Shift</code>+<code>Tab</code> tới khi hiện chữ manual</td></tr>
<tr><td>Một lệnh bạn không hiểu</td><td>No, rồi nhắn: "giải thích lệnh này, từng phần một"</td></tr>
<tr><td>Nó xin sửa tệp test</td><td>No, và nhắc lại giới hạn trong lời giao việc</td></tr>
<tr><td>Bạn lỡ bấm Yes một thứ sai</td><td><code>Esc</code>, rồi <code>git status</code> và <code>git diff</code>. Đã commit trước thì không mất gì</td></tr>
</tbody>
</table>

<h3>Bài tự làm</h3>
<ol>
<li>Làm trọn nhiệm vụ. Ghi lại từng câu nó hỏi và bạn đã trả lời gì.</li>
<li>Nhờ nó làm nổi các lịch của một phòng, ví dụ <code>/?phong=A101</code>. Trước khi giao, mở thử <code>/?x=1</code> trên trình duyệt. Bạn nhận được gì, và vì sao? Nhìn chỗ mã so sánh <code>req.url</code>.</li>
<li>Gửi một lịch bắt đầu ở phút 90.5 rồi nhìn trang. Viết bài test đáng ra phải chặn nó. (Đây là bài tự làm của bài 1.8, giờ thì bạn nhìn thấy hậu quả.)</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Đang ở chế độ manual. Claude Code có hỏi trước khi đọc .env không?</summary><p>Không. Đọc tệp trong dự án thì không bao giờ hỏi. Phải có luật <code>deny</code>, và tốt nhất là đừng để bí mật thật ở đó.</p></details>
<details><summary>Vì sao từ chối một script mà nhiều khả năng nó chạy đúng?</summary><p>Vì bạn không nhìn thấy thay đổi. Công cụ sửa tệp cho xem đúng thay đổi đó dưới dạng diff, nên đòi như vậy bạn không mất gì.</p></details>
<details><summary>Chín test đều xanh. Bằng cách nào ta biết có chỗ chưa ai canh?</summary><p>Bằng cách cố tình bỏ dòng đó đi. Test vẫn xanh, nghĩa là không ai trông nó cả.</p></details>

<h3>Học sâu hơn</h3>
${cheo('git', 'git-2-2-show-va-diff', '🌿', 'Git · 2.2: show và diff', 'Đọc 41 dòng mới mà không lạc')}
${cheo('testing', 'tst-1-1-cau-truc', '🧪', 'Kiểm thử · 1.1: Cấu trúc một bài test', 'Nếu bạn thấy khó ở bài test đỏ của bước 2')}

<h3>Tóm tắt</h3>
<ul>
<li>Một cách cài, một terminal mới, <code>claude --version</code>.</li>
<li>Câu hỏi tin thư mục đứng sẵn ở No. Dòng cuối màn hình cho biết chế độ.</li>
<li>Đọc tệp thì không hỏi, nên giữ <code>.env</code> bằng luật.</li>
<li>Từ chối kèm lý do là cách lái agent.</li>
<li>Test xanh chỉ canh đúng thứ nó kiểm. Muốn biết thì thử phá một dòng.</li>
</ul>
</div>
`,
    },
  ],
};
