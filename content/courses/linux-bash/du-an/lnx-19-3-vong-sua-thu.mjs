export default {
  title: "19.3 — The working loop: small edit, run the test, read the error, look at the diff|||19.3 — Vòng làm việc: sửa nhỏ, chạy test, đọc lỗi, xem diff",
  slug: "lnx-19-3-vong-sua-thu",
  type: 'LESSON',
  isFreePreview: true,
  description: "Làm chủ vòng làm việc bốn bước trên terminal: sửa nhỏ, chạy cả bộ và lọc đúng một bài test Node.js, giải phẫu báo lỗi, ghép chốt chặn bằng &&, soi git diff, chọn mảnh với git add -p, lùi lại an toàn bằng git restore/git stash và chạy tự động với --watch.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.3 · Working in a real project</span>
<h2>One small edit, one test, one diff at a time</h2>
<p class="lead">Fast developers do not type ten times faster; they take smaller steps and check every step immediately. This lesson teaches the four-step terminal working loop — small edit, run the test, read the error, inspect the diff — together with filtering a single test, staging one hunk at a time, stepping back safely without losing work, and closing each loop with a clean commit.</p>

<h3>Why a four-step loop of tiny edits beats big changes</h3>
<p>Think of troubleshooting an electrical panel in your house. You do not rip out every wire in the box at once and hope the lights turn back on. You flip one breaker, check which room responds, and only move to the next switch when you know what the first one did. Editing code inside a terminal follows the exact same discipline.</p>
<p>When you change one small thing and run a test right away, the feedback loop takes less than a second. If the test turns green, you know <em>exactly</em> which line fixed it. If the test stays red or breaks something else, you only have a few lines to inspect or undo.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Small edit</span><span class="lz-d">Change one clear cause in one place (with nano or vim from Lesson 19.2). Do not mix refactoring with a bug fix.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run the test</span><span class="lz-d">Run the single failing test first for instant feedback, then run the full test suite to confirm nothing else broke.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read the error</span><span class="lz-d">Read the test name, expected vs actual values, and the first line pointing to your own file before touching code again.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Inspect diff &amp; close</span><span class="lz-d">Check <code>git diff</code> and <code>git diff --staged</code>. Commit one focused change, or step back safely with <code>git restore</code> / <code>git stash</code>.</span></div>
</div>

<p>We stay with the shopping cart from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1 — Walking into an unfamiliar project</a>, but in a folder of its own, with a real bug planted in the coupon calculation. Run the setup block below (on zsh, type <code>setopt interactivecomments</code> first) to create <code>~/thu-linux/gio-hang-3</code> on your machine (zero npm installs needed — it uses Node's built-in test runner). On Windows, run all commands in Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3 — Windows: WSL2, Git Bash, and CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Create a fresh sample project in ~/thu-linux/gio-hang-3 with a planted bug</span>
mkdir -p ~/thu-linux/gio-hang-3/src ~/thu-linux/gio-hang-3/test
cd ~/thu-linux/gio-hang-3

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "test": "node --test"
  }
}
EOF

cat &gt; src/tinh-tien.mjs &lt;&lt;'EOF'
export function tinhTamTinh(items) {
  return items.reduce((tong, mon) =&gt; tong + mon.gia * mon.soLuong, 0);
}

export function apMaGiamGia(tamTinh, ma) {
  if (ma === 'GIAM10') {
    return tamTinh - 10;
  }
  if (ma === 'GIAM50K') {
    return Math.max(0, tamTinh - 50000);
  }
  return tamTinh;
}

export function tinhPhiShip(sauGiam) {
  return sauGiam &gt;= 300000 ? 0 : 30000;
}

export function tinhTongDon(items, ma = '') {
  const tamTinh = tinhTamTinh(items);
  const sauGiam = apMaGiamGia(tamTinh, ma);
  const phiShip = tinhPhiShip(sauGiam);
  return { tamTinh, sauGiam, phiShip, tongCong: sauGiam + phiShip };
}
EOF

cat &gt; test/tinh-tien.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { tinhTamTinh, apMaGiamGia, tinhPhiShip, tinhTongDon } from '../src/tinh-tien.mjs';

test('tinh tam tinh nhieu mon', () =&gt; {
  const kq = tinhTamTinh([
    { ten: 'Chuot', gia: 120000, soLuong: 1 },
    { ten: 'Lot chuot', gia: 40000, soLuong: 2 },
  ]);
  assert.strictEqual(kq, 200000);
});

test('ap ma GIAM10 giam 10 phan tram', () =&gt; {
  assert.strictEqual(apMaGiamGia(200000, 'GIAM10'), 180000);
});

test('ap ma GIAM50K khong am tien', () =&gt; {
  assert.strictEqual(apMaGiamGia(30000, 'GIAM50K'), 0);
});

test('don tu 300000 duoc mien phi ship', () =&gt; {
  assert.strictEqual(tinhPhiShip(300000), 0);
  assert.strictEqual(tinhTongDon([{ ten: 'Ban phim', gia: 350000, soLuong: 1 }]).tongCong, 350000);
});
EOF

git init -b main
git config user.name "Cuong"
git config user.email "cuong@example.local"
git add .
git commit -m "chore: khoi tao du an gio-hang"</code></pre>

<p>Everything in this lesson runs on that tiny repository. Notice we initialized Git first so every edit can be compared with <code>git diff</code> and rolled back safely if needed.</p>

<h3>Run the whole suite, then narrow down to ONE test</h3>
<p>Your first move in any unfamiliar codebase is to run the full test suite once so you see the baseline: how many tests exist, how many pass, and which exact ones fail. In Node.js (both Node 22 on Linux and Node 26.8.1 on macOS), the built-in test runner is launched with <code>node --test</code> — no Jest or Vitest installation required:</p>

<pre><code class="language-bash"><span class="tok-comment"># Run all test files (*.test.mjs) in the project</span>
node --test</code></pre>
<div class="out">✔ tinh tam tinh nhieu mon (0.506417ms)
✖ ap ma GIAM10 giam 10 phan tram (0.618292ms)
✔ ap ma GIAM50K khong am tien (0.073833ms)
✔ don tu 300000 duoc mien phi ship (0.595083ms)
ℹ tests 4
ℹ suites 0
ℹ pass 3
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 73.469333

✖ failing tests:

test at test/tinh-tien.test.mjs:13:1
✖ ap ma GIAM10 giam 10 phan tram (0.618292ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  199990 !== 180000
  
      at TestContext.&lt;anonymous&gt; (file://gio-hang/test/tinh-tien.test.mjs:14:10)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: 199990,
    expected: 180000,
    operator: 'strictEqual',
    diff: 'simple'
  }</div>

<p><em>(Measured in one run on the Mac this lesson was written on: macOS arm64, Node 26.8.1 — timings in milliseconds will differ on your machine, and the path inside <code>file://</code> shows your local project path.)</em></p>
<p>Right now the suite only has 4 tests and finishes in ~73 ms. On a real backend at work, the full test suite might have 400 tests and take 2 minutes. Re-running all 400 tests while you are debugging <strong>one</strong> function wastes time and fills your screen with noise. Instead, narrow down to just the failing test with <code>--test-name-pattern</code> (a regex/substring filter against test names):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run only tests whose name matches "GIAM10"</span>
node --test --test-name-pattern="GIAM10"</code></pre>
<div class="out">✖ ap ma GIAM10 giam 10 phan tram (0.929916ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 73.382459</div>

<p>Look at <code>ℹ tests 1</code>: the runner skipped the other three tests and ran only the one we care about. If you want to target a single file instead of a single test name, pass the path directly: <code>node --test test/tinh-tien.test.mjs</code>.</p>
<p>In real Node.js projects, teams usually hide the exact test command inside <code>package.json</code> under <code>"scripts": {"test": "..."}</code> so everyone runs <code>npm test</code>. How do you pass extra flags like <code>--test-name-pattern</code> through <code>npm test</code>? You insert a standalone double dash <code>--</code>. Everything <em>before</em> <code>--</code> belongs to <code>npm</code> itself; everything <em>after</em> <code>--</code> is forwarded untouched to the underlying command:</p>

<pre><code class="language-bash"><span class="tok-comment"># The standalone "--" tells npm: pass the rest directly to node --test</span>
npm test -- --test-name-pattern="GIAM10"</code></pre>
<div class="out">&gt; gio-hang@1.0.0 test
&gt; node --test --test-name-pattern=GIAM10

✖ ap ma GIAM10 giam 10 phan tram (0.864917ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1</div>

<p>Look at the second line npm printed: <code>&gt; node --test --test-name-pattern=GIAM10</code>. Without that <code>--</code> separator, npm tries to interpret the flag itself and silently ignores or rejects it. (In <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Lesson 19.4</a> you will see the same pattern for Java Maven with <code>mvn -Dtest=...</code>.)</p>

<h3>Anatomy of a failing test report: what to read first</h3>
<p>Beginners often freeze when a block of error text explodes across the terminal, or jump straight to the bottom line. Resist that urge. A failing test output is a structured report with four specific parts — read them in order:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Test name &amp; location</span><span class="lz-v"><code>test at test/tinh-tien.test.mjs:13:1</code> and <code>✖ ap ma GIAM10 giam 10 phan tram</code> — tells you <em>which requirement</em> failed and which line defines that test.</span></div>
<div class="lz-layer"><span class="lz-k">2. Comparison summary</span><span class="lz-v"><code>199990 !== 180000</code> — the fastest clue on the entire screen. Here 200,000 became 199,990 instead of 180,000.</span></div>
<div class="lz-layer"><span class="lz-k">3. Expected vs Actual</span><span class="lz-v"><code>actual: 199990</code> (what your code returned), <code>expected: 180000</code> (what the test asked for), <code>operator: 'strictEqual'</code> (the assertion used).</span></div>
<div class="lz-layer"><span class="lz-k">4. Your stack frame</span><span class="lz-v"><code>at TestContext.&lt;anonymous&gt; (.../test/tinh-tien.test.mjs:14:10)</code> — the exact assertion line that failed. Skip the <code>node:internal/...</code> frames below it; those belong to Node's runner, not your bug.</span></div>
</div>

<p>Pause and look at number 2: <code>199990 !== 180000</code>. Without even opening a debugger, simple arithmetic reveals the bug: <code>200000 - 10 = 199990</code>. The coupon <code>GIAM10</code> subtracted 10 VND instead of 10 percent! Open <code>src/tinh-tien.mjs</code> (with <code>nano</code> or <code>vim</code> from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">Lesson 19.2</a>) and check line 7: indeed, it says <code>return tamTinh - 10;</code>.</p>
<p>To go deeper into how assertions and test structure work, see <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing — Lesson 1.1: Anatomy of a test</a>; and for reading huge multi-hundred-line error logs, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">Lesson 19.5 — Reading long output</a>.</p>

<h3>Exit codes and &amp;&amp;: let the shell stop you automatically</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Lesson 6.4 — Exit codes, conditions and case</a>: every command returns a numeric exit code (<code>0</code> means success, nonzero means failure), and <code>a &amp;&amp; b</code> runs <code>b</code> only when <code>a</code> exited with <code>0</code>. Here we do not re-teach <code>$?</code> or <code>[[ ]]</code> — we put that exact mechanism to work as a safety gate inside the edit-test loop.</p></div>

<p>The Node test runner follows the universal Unix contract: when every test passes, <code>node --test</code> exits with <code>0</code>; when even a single test fails, it exits with <code>1</code>. That means you can chain your next step behind <code>&amp;&amp;</code> so a red test automatically blocks you from proceeding:</p>

<pre><code class="language-bash"><span class="tok-comment"># While GIAM10 is still broken: &amp;&amp; blocks the second command</span>
node --test --test-name-pattern="GIAM10" &gt;/dev/null 2&gt;&amp;1 &amp;&amp; echo "SAN SANG COMMIT" || echo "DUNG LAI: test do (ma thoat=$?)"</code></pre>
<div class="out">DUNG LAI: test do (ma thoat=1)</div>

<p>Now let us apply the single-line fix in <code>src/tinh-tien.mjs</code> — changing <code>return tamTinh - 10;</code> to <code>return Math.round(tamTinh * 0.9);</code> (you can edit it in <code>nano</code>/<code>vim</code>, or use the quick one-liner below to reproduce the exact same edit):</p>

<pre><code class="language-bash"><span class="tok-comment"># Make one small 1-line edit in src/tinh-tien.mjs</span>
node -e "
import fs from 'node:fs';
const s = fs.readFileSync('src/tinh-tien.mjs', 'utf8');
fs.writeFileSync('src/tinh-tien.mjs', s.replace('return tamTinh - 10;', 'return Math.round(tamTinh * 0.9);'));
"

<span class="tok-comment"># Step 2a: re-run just the failing test first</span>
node --test --test-name-pattern="GIAM10"</code></pre>
<div class="out">✔ ap ma GIAM10 giam 10 phan tram (0.496542ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.814125</div>

<p>The targeted test is green. Never stop at just one test — your fix could have broken another test. Run the whole suite chained with <code>&amp;&amp;</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Step 2b: run the entire suite; only print ready when exit code is 0</span>
node --test &amp;&amp; echo "SAN SANG COMMIT (ma thoat=$?)"</code></pre>
<div class="out">✔ tinh tam tinh nhieu mon (0.446042ms)
✔ ap ma GIAM10 giam 10 phan tram (0.076666ms)
✔ ap ma GIAM50K khong am tien (0.058541ms)
✔ don tu 300000 duoc mien phi ship (0.072667ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.603
SAN SANG COMMIT (ma thoat=0)</div>

<div class="note-ct"><p><strong>From real production on cuongthai.com:</strong> automated gates built on exit codes exist because human eyes miss things. On 18/08/2026, a backend Docker image was built using the wrong Dockerfile (Alpine/musl base while Prisma's engine required glibc): the build exited 0, the push exited 0, the swap exited 0, and then the API went down with 502 errors for roughly seven minutes in a restart loop. Earlier on 02/07/2026, an old build shipped without mounting <code>/api/v1/gifs</code>, returning 404. Both incidents led to mandatory verification checks that return a nonzero exit code and stop the pipeline immediately whenever a route or check fails.</p></div>

<h3>Inspect what you changed: git diff, --stat, --word-diff and --staged</h3>
<p>Before you commit anything, look at your exact changes. Think of <code>git diff</code> as holding your new draft paper directly over the original page in front of a lamp — only the lines that actually changed stand out. (For a deep dive into Git's three trees and history diffs, see <a href="/courses/git/learn?lessonSlug=git-1-3-vong-lap-hang-ngay">Git — Lesson 1.3: Daily loop: add, commit, diff and add -p</a>.)</p>

<pre><code class="language-bash"><span class="tok-comment"># Inspect line-by-line unstaged changes</span>
git diff</code></pre>
<div class="out">diff --git a/src/tinh-tien.mjs b/src/tinh-tien.mjs
index c163051..a93d483 100644
--- a/src/tinh-tien.mjs
+++ b/src/tinh-tien.mjs
@@ -4,7 +4,7 @@ export function tinhTamTinh(items) {
 
 export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
-    return tamTinh - 10;
+    return Math.round(tamTinh * 0.9);
   }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);</div>

<p>Learn to read every symbol in a unified diff once, and you will read pull requests and terminal patches effortlessly for the rest of your career:</p>
<ul>
<li><code>--- a/src/tinh-tien.mjs</code> and <code>+++ b/src/tinh-tien.mjs</code>: <code>---</code> is the old version (<code>a/</code>), <code>+++</code> is your new version (<code>b/</code>).</li>
<li><code>@@ -4,7 +4,7 @@</code> (the <strong>hunk header</strong>): <code>-4,7</code> means "in the old file, starting at line 4, showing 7 lines"; <code>+4,7</code> means "in the new file, starting at line 4, showing 7 lines". The text after the second <code>@@</code> is the last function header <em>above</em> the hunk, to help you find the place. Here it says <code>tinhTamTinh</code> even though the edit sits in the next function.</li>
<li>Lines starting with a <strong>single space</strong> are unchanged context lines. Lines starting with <code>-</code> were removed; lines starting with <code>+</code> were added.</li>
</ul>

<p>Three flags make <code>git diff</code> even more practical in daily terminal work:</p>
<ul>
<li><code>git diff --stat</code> (<code>--stat</code> = statistics): a one-line summary per file showing how many lines were added/removed — check this first when you touch several files.</li>
<li><code>git diff --word-diff</code>: highlights only the changed <em>words</em> inline as <code>[-old-]{+new+}</code> instead of repeating whole long lines — ideal for tweaking numbers, URLs, SQL queries, or prose.</li>
<li><code>git diff --staged</code> (same as <code>--cached</code>): shows what is already in the <strong>staging area</strong> (index) waiting to enter your next commit. Beginners are often startled when <code>git diff</code> suddenly prints nothing right after <code>git add</code> — because plain <code>git diff</code> only compares your working folder against the staging area!</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># 1. Quick file summary</span>
git diff --stat</code></pre>
<div class="out"> src/tinh-tien.mjs | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)</div>

<pre><code class="language-bash"><span class="tok-comment"># 2. Word-level diff: [-old-]{+new+} on the same line</span>
git diff --word-diff</code></pre>
<div class="out">@@ -4,7 +4,7 @@ export function tinhTamTinh(items) {

export function apMaGiamGia(tamTinh, ma) {
  if (ma === 'GIAM10') {
    return [-tamTinh - 10;-]{+Math.round(tamTinh * 0.9);+}
  }
  if (ma === 'GIAM50K') {
    return Math.max(0, tamTinh - 50000);</div>

<pre><code class="language-bash"><span class="tok-comment"># 3. Stage the file, then check what will actually go into the commit</span>
git add src/tinh-tien.mjs
git diff --staged</code></pre>
<div class="out">diff --git a/src/tinh-tien.mjs b/src/tinh-tien.mjs
index c163051..a93d483 100644
--- a/src/tinh-tien.mjs
+++ b/src/tinh-tien.mjs
@@ -4,7 +4,7 @@ export function tinhTamTinh(items) {
 
 export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
-    return tamTinh - 10;
+    return Math.round(tamTinh * 0.9);
   }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);</div>

<p><strong>Mac &amp; Linux tip:</strong> when a diff is longer than one screen, Git opens a pager (usually <code>less</code>) on both macOS and Linux — press <code>q</code> to exit back to the prompt. If you want Git to print straight to the terminal without opening a pager, run <code>git --no-pager diff</code> (short form <code>git -P diff</code>).</p>

<h3>Close the loop with a small, clear commit</h3>
<p>Once all tests are green and <code>git diff --staged</code> contains exactly one logical fix with zero stray debug lines, lock in your progress with a short, specific commit message that states <em>what</em> changed and <em>why</em> (avoid vague messages like <code>"fix bug"</code> or <code>"update"</code> — see <a href="/courses/git/learn?lessonSlug=git-1-4-loi-nhan-commit">Git — Lesson 1.4: Commit messages that still help a year later</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Commit the focused 1-line fix and verify the log</span>
git commit -m "fix(cart): tinh ma GIAM10 theo 10 phan tram thay vi tru 10"
git log --oneline -2</code></pre>
<div class="out">[main fb4f3f1] fix(cart): tinh ma GIAM10 theo 10 phan tram thay vi tru 10
 1 file changed, 1 insertion(+), 1 deletion(-)
fb4f3f1 fix(cart): tinh ma GIAM10 theo 10 phan tram thay vi tru 10
65fdfed chore: khoi tao du an gio-hang</div>

<p>One line changed, four tests green, one clear commit. If a bug ever shows up later, anyone reading <code>git log --oneline</code> understands this commit in two seconds and can revert it cleanly without colliding with unrelated features.</p>

<h3>Stage one hunk at a time with git add -p</h3>
<p>Real life is messy. Suppose right after committing our <code>GIAM10</code> fix, you start adding a new <code>GIAM20</code> coupon at the top of <code>src/tinh-tien.mjs</code>, and while checking the math you also drop a temporary <code>console.log('DEBUG tong:', ...)</code> near the bottom of the same file. Now one file holds <strong>two unrelated hunks</strong>. To follow along, open the file in <code>nano</code> and type in exactly the lines marked <code>+</code> below (without the <code>+</code>), then save:</p>

<div class="out">@@ -6,6 +6,9 @@ export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
     return Math.round(tamTinh * 0.9);
   }
+  if (ma === 'GIAM20') {
+    return Math.round(tamTinh * 0.8);
+  }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);
   }
@@ -20,5 +23,6 @@ export function tinhTongDon(items, ma = '') {
   const tamTinh = tinhTamTinh(items);
   const sauGiam = apMaGiamGia(tamTinh, ma);
   const phiShip = tinhPhiShip(sauGiam);
+  console.log('DEBUG tong:', sauGiam + phiShip);
   return { tamTinh, sauGiam, phiShip, tongCong: sauGiam + phiShip };
 }</div>

<p>If you run <code>git add .</code> or <code>git add src/tinh-tien.mjs</code>, the debug log rides into your commit alongside the real feature. Instead, run <code>git add -p src/tinh-tien.mjs</code> (<code>-p</code> stands for <code>--patch</code> — piece by piece). Git displays one hunk at a time and asks what to do with each:</p>

<table>
<thead>
<tr><th>Key</th><th>Meaning</th><th>When to press it</th></tr>
</thead>
<tbody>
<tr><td><code>y</code></td><td><strong>yes</strong> — stage this hunk</td><td>This change belongs in your next commit (our <code>GIAM20</code> hunk).</td></tr>
<tr><td><code>n</code></td><td><strong>no</strong> — skip this hunk</td><td>Leave it unstaged on disk (our temporary <code>console.log</code>).</td></tr>
<tr><td><code>s</code></td><td><strong>split</strong> — break hunk into smaller hunks</td><td>Two edits sit close together and Git grouped them into one block.</td></tr>
<tr><td><code>e</code></td><td><strong>edit</strong> — manually edit the patch</td><td>You need line-level control inside a hunk that <code>s</code> cannot split further.</td></tr>
<tr><td><code>q</code></td><td><strong>quit</strong> — stop and keep what you already staged</td><td>You already selected the hunks you want and do not want to step through the rest.</td></tr>
<tr><td><code>?</code></td><td><strong>help</strong> — print all key options</td><td>You forgot a key mid-session.</td></tr>
</tbody>
</table>

<p>In our example, pressing <code>y</code> for the first hunk (<code>GIAM20</code>) and <code>n</code> for the second hunk (<code>console.log</code>) splits the file cleanly between the staging area and your working tree:</p>

<pre><code class="language-bash"><span class="tok-comment"># Interactively pick hunk 1 (press y) and skip hunk 2 (press n)</span>
git add -p src/tinh-tien.mjs

<span class="tok-comment"># Inspect short status, staged diff, and remaining unstaged diff</span>
git status -s
git diff --staged
git diff</code></pre>
<div class="out">MM src/tinh-tien.mjs</div>

<p>Notice the two letters <code>MM</code> in <code>git status -s</code> (<code>-s</code> = short). The <strong>first column</strong> is the staging area (modified — has <code>GIAM20</code>); the <strong>second column</strong> is your working tree on disk (modified — still has the unstaged <code>console.log</code>). Checking <code>git diff --staged</code> and <code>git diff</code> confirms the split:</p>

<div class="out">--- git diff --staged (chi co ma GIAM20) ---
@@ -6,6 +6,9 @@ export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
     return Math.round(tamTinh * 0.9);
   }
+  if (ma === 'GIAM20') {
+    return Math.round(tamTinh * 0.8);
+  }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);
   }
--- git diff (chi con dong console.log debug) ---
@@ -23,5 +23,6 @@ export function tinhTongDon(items, ma = '') {
   const tamTinh = tinhTamTinh(items);
   const sauGiam = apMaGiamGia(tamTinh, ma);
   const phiShip = tinhPhiShip(sauGiam);
+  console.log('DEBUG tong:', sauGiam + phiShip);
   return { tamTinh, sauGiam, phiShip, tongCong: sauGiam + phiShip };
 }</div>

<h3>Step back safely: git restore and git stash</h3>
<p>Experiments fail — that is normal. What separates calm engineers from panicked ones is knowing how to step back cleanly without accidentally erasing an hour of good work. Choose the right undo tool based on whether you want to <strong>discard</strong> or <strong>set aside</strong> your edits:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Unstage without losing code: <code>git restore --staged &lt;file&gt;</code></div><div class="lz-nsub">Pulls changes out of the staging area back into your working tree. Nothing on disk is deleted.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Discard unstaged edits permanently: <code>git restore &lt;file&gt;</code></div><div class="lz-nsub">Overwrites the file on disk with the staged (or last committed) copy. Always inspect with <code>git diff &lt;file&gt;</code> first!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Park half-finished work safely: <code>git stash push -m "..."</code></div><div class="lz-nsub">Saves uncommitted changes into Git's temporary drawer and gives you a clean working tree. Bring them back later with <code>git stash pop</code>.</div></div></div>
</div>

<div class="callout danger"><p><strong>Warning — <code>git restore &lt;file&gt;</code> permanently erases unstaged edits.</strong> Anything you changed on disk that was never staged or committed does not exist in Git's object database yet. Once <code>git restore</code> overwrites that file, Git cannot get those lines back (not even with <code>git reflog</code>). Always run <code>git diff &lt;file&gt;</code> first to be 100% sure you only throw away junk like a leftover <code>console.log</code>.</p></div>

<p>Let us clean up that leftover <code>console.log</code> with <code>git restore</code>, then unstage <code>GIAM20</code> without losing it:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Throw away only the unstaged console.log line (GIAM20 stays staged!)</span>
git restore src/tinh-tien.mjs
git status -s

<span class="tok-comment"># 2. Pull GIAM20 out of staging while keeping it safely on disk</span>
git restore --staged src/tinh-tien.mjs
git status -s
git diff --stat</code></pre>
<div class="out">M  src/tinh-tien.mjs
 M src/tinh-tien.mjs
 src/tinh-tien.mjs | 3 +++
 1 file changed, 3 insertions(+)</div>

<p>Look how the <code>M</code> moved from column 1 (<code>M </code> = staged) to column 2 (<code> M</code> = unstaged on disk) while all 3 lines of <code>GIAM20</code> stayed intact. (Note: <code>git restore</code> requires Git 2.23 or newer — both macOS Git 2.51.1 and Fedora Linux Git 2.55.0 include it. For the full undo map, see <a href="/courses/git/learn?lessonSlug=git-4-1-ban-do-hoan-tac">Git — Lesson 4.1: The undo map</a>.)</p>

<p>Now imagine a teammate urgently pings you to inspect another bug on <code>main</code> while your <code>GIAM20</code> code is half-done and not ready to commit. Park it in the stash drawer with a clear message (<code>-m</code>), inspect it, and restore it when you return:</p>

<pre><code class="language-bash"><span class="tok-comment"># Save work-in-progress with a descriptive label</span>
git stash push -m "dang them ma GIAM20"
git status -s

<span class="tok-comment"># List stashes and preview what is inside before bringing it back</span>
git stash list
git stash show -p

<span class="tok-comment"># Bring it back and remove it from the stash list</span>
git stash pop</code></pre>
<div class="out">Saved working directory and index state On main: dang them ma GIAM20
stash@{0}: On main: dang them ma GIAM20
diff --git a/src/tinh-tien.mjs b/src/tinh-tien.mjs
index a93d483..972a29a 100644
--- a/src/tinh-tien.mjs
+++ b/src/tinh-tien.mjs
@@ -6,6 +6,9 @@ export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
     return Math.round(tamTinh * 0.9);
   }
+  if (ma === 'GIAM20') {
+    return Math.round(tamTinh * 0.8);
+  }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);
   }
On branch main
Changes not staged for commit:
  (use "git add &lt;file&gt;..." to update what will be committed)
  (use "git restore &lt;file&gt;..." to discard changes in working directory)
	modified:   src/tinh-tien.mjs

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (e2355fcd92922c648dab36deccf42bced8535f37)</div>

<p>Two practical details to remember about <code>git stash</code>: if you also created brand-new files that Git is not tracking yet, add <code>-u</code> (<code>--include-untracked</code>) so they get stashed too. And if you want to re-apply a stash while keeping a backup copy inside the stash list, use <code>git stash apply</code> instead of <code>git stash pop</code>. See <a href="/courses/git/learn?lessonSlug=git-4-5-stash">Git — Lesson 4.5: git stash</a> for multi-stash workflows.</p>

<h3>Re-run tests automatically on save with node --test --watch</h3>
<p>When you are iterating rapidly on one function, pressing Up-Arrow and Enter after every single save gets tedious. Add <code>--watch</code> (watch mode) to let Node monitor your test file and every module it imports, automatically re-running the test the moment you save. The sample run below illustrates watch mode back while <code>GIAM10</code> was still unfixed in our 4-test <code>gio-hang</code> suite, right as we save the one-line fix (on larger suites you can also combine <code>--watch</code> with <code>--test-name-pattern="GIAM10"</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Keep this terminal open; save src/tinh-tien.mjs in another tab or editor</span>
node --test --watch test/tinh-tien.test.mjs</code></pre>
<div class="out">✔ tinh tam tinh nhieu mon (0.487875ms)
✖ ap ma GIAM10 giam 10 phan tram (1.126625ms)
✔ ap ma GIAM50K khong am tien (0.084167ms)
✔ don tu 300000 duoc mien phi ship (0.164083ms)
ℹ tests 4
ℹ suites 0
ℹ pass 3
ℹ fail 1
ℹ duration_ms 68.665292
...
Restarted at 12/28/2026, 10:15:59 AM
✔ tinh tam tinh nhieu mon (0.398584ms)
✔ ap ma GIAM10 giam 10 phan tram (0.071625ms)
✔ ap ma GIAM50K khong am tien (0.053083ms)
✔ don tu 300000 duoc mien phi ship (0.417708ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ duration_ms 89.381917</div>

<p><em>(Measured in one run on the Mac this lesson was written on: macOS arm64, Node 26.8.1 — timestamps and durations will differ on your machine.)</em></p>
<p>Look at the line <code>Restarted at ...</code> followed immediately by all 4 tests turning green (<code>ℹ pass 4</code>, <code>ℹ fail 0</code>): the instant we saved our one-line fix in <code>src/tinh-tien.mjs</code>, Node noticed the file changed and re-ran the suite without us typing a single command. To exit watch mode, press <code>Ctrl+C</code> (which sends <code>SIGINT</code> — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Lesson 5.3 — Signals</a>).</p>
<p><strong>Mac vs Linux note:</strong> <code>--watch</code> relies on the operating system's file watcher, and macOS and Linux each have their own. Inside Docker bind mounts or network-mounted folders, file-change events are occasionally missed — always run one clean manual <code>node --test</code> right before committing.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Editing three places at once before running the test.</strong> Suppose the cart total looks wrong, so you simultaneously rewrite <code>apMaGiamGia</code>, tweak the rounding rule in <code>tinhPhiShip</code>, and rename a field in <code>tinhTongDon</code> before running <code>node --test</code>. What happens if the test is still red? You have no idea which of your three edits caused the failure. Worse, what if the test turns green? You still do not know whether one of those three edits was unnecessary or silently broke an edge case nobody tested yet. Fix <strong>one</strong> hypothesis at a time, run the test immediately, and only touch the next line after you have observed the result.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Committing blindly without reading <code>git diff --staged</code> (the security &amp; production-leak trap).</strong> When debugging under pressure, people temporarily disable an auth check, hardcode an API token, or point a test at a real cloud bucket. If you blindly run <code>git add . &amp;&amp; git commit</code> without inspecting <code>git diff --staged</code>, that temporary shortcut ships straight into Git history — where automated bots scrape leaked keys in minutes, or a disabled permission check opens an attacker's door. Even locally, running tests against real credentials hurts: on 10/10/2026 on cuongthai.com, running dev/test with real R2 storage and email credentials left 98 test files on the production bucket and sent real bounced emails to fake addresses, forcing a mandatory test sandbox. Defense: always read <code>git diff --staged</code> line by line, use <code>git add -p</code> to leave debug lines out, and keep test environments strictly isolated.</p></div>

<h3>Quick reference: what you want to do vs what to type</h3>
<table>
<thead>
<tr><th>You want to…</th><th>Command</th><th>Notes (flags / Mac &amp; Linux)</th></tr>
</thead>
<tbody>
<tr><td>Run the full Node test suite</td><td><code>node --test</code></td><td>Built into Node (v22 Linux, v26 macOS); exit <code>0</code> = pass, <code>1</code> = fail.</td></tr>
<tr><td>Run only one test by name</td><td><code>node --test --test-name-pattern="GIAM10"</code></td><td>Matches test title; saves minutes on large suites.</td></tr>
<tr><td>Pass filter flags through npm</td><td><code>npm test -- --test-name-pattern="GIAM10"</code></td><td>Standalone <code>--</code> forwards flags past npm to the script.</td></tr>
<tr><td>Auto re-run tests when files save</td><td><code>node --test --watch test/tinh-tien.test.mjs</code></td><td>Press <code>Ctrl+C</code> to stop; run one manual check before commit.</td></tr>
<tr><td>Block next step if tests fail</td><td><code>node --test &amp;&amp; git diff --stat</code></td><td><code>&amp;&amp;</code> stops immediately on nonzero exit code.</td></tr>
<tr><td>See file-level change summary</td><td><code>git diff --stat</code></td><td><code>--stat</code> = statistics (files &amp; line counts).</td></tr>
<tr><td>Inspect unstaged edits word-by-word</td><td><code>git diff --word-diff</code></td><td>Shows <code>[-old-]{+new+}</code> inline; place <code>-P</code> before <code>diff</code> to skip the pager: <code>git -P diff --word-diff</code>.</td></tr>
<tr><td>Inspect what is queued to commit</td><td><code>git diff --staged</code></td><td>Always read this before <code>git commit</code>.</td></tr>
<tr><td>Stage only selected hunks of a file</td><td><code>git add -p &lt;file&gt;</code></td><td><code>-p</code> = patch; press <code>y</code>/<code>n</code>/<code>s</code>/<code>q</code>.</td></tr>
<tr><td>Unstage without losing disk edits</td><td><code>git restore --staged &lt;file&gt;</code></td><td>Safe; moves changes from staged back to working tree.</td></tr>
<tr><td>Discard unstaged edits permanently</td><td><code>git restore &lt;file&gt;</code></td><td><strong>Destructive</strong> — run <code>git diff &lt;file&gt;</code> first!</td></tr>
<tr><td>Park unfinished edits temporarily</td><td><code>git stash push -m "note"</code></td><td>Add <code>-u</code> for new untracked files; restore with <code>git stash pop</code>.</td></tr>
</tbody>
</table>

<h3>How teams work at a company</h3>
<p>In your first week of an OJT internship (such as a Node.js or Spring Boot team at FPT Software), your first ticket is often a small bug fix in a repository with hundreds of files. Nobody expects you to memorize the codebase on day one — they watch <em>how safely you work</em>: reproducing the failure with a single targeted test, making the smallest possible edit, verifying the whole suite passes, and opening a Pull Request whose <code>git diff</code> is five clean lines with zero leftover <code>console.log</code> calls.</p>
<p>When you pair on a colleague's terminal or SSH into a staging server without a mouse, this loop is your entire workspace. And if you get stuck and need to ask a senior for help in Slack or Teams, send three crisp things instead of a screenshot of a blurry screen: (1) the exact single-test command you ran, (2) the <code>actual</code>/<code>expected</code> block and first line of the stack trace, and (3) your <code>git diff</code> showing the tiny edit you tried.</p>

<h3>AI agents follow the exact same loop</h3>
<p>Watch a coding agent like CuongMini CLI or Claude Code fix a bug in the terminal and you will recognize every step of this lesson. The agent reads the failing test output, forms one narrow hypothesis, edits a few lines, runs <code>node --test --test-name-pattern="..."</code> to verify that specific test, runs the full suite, and checks <code>git diff</code> before declaring the task done. Because you understand this loop yourself, you can supervise an AI agent like a reviewer: the moment you see it editing five unrelated files without running a test, or leaving debug statements in <code>git diff</code>, you catch the mistake immediately instead of blindly trusting a "fixed!" message.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Basic — You just ran <code>git add src/app.js</code>, then ran <code>git diff</code>, and nothing printed. Did you lose your changes?</strong><br>
<em>Sample answer:</em> No. Plain <code>git diff</code> compares the working directory against the staging area (index). Once you stage a file, both match, so <code>git diff</code> is empty. Run <code>git diff --staged</code> (or <code>--cached</code>) to compare the staging area against the last commit (<code>HEAD</code>).<br>
<em>Follow-up:</em> How do you take that file back out of staging without losing the edits on disk? (<code>git restore --staged src/app.js</code>.)</li>
<li><strong>Intermediate — You modified one file with a real bug fix plus three temporary <code>console.log</code> lines, and you need to commit only the bug fix from the terminal. What do you run?</strong><br>
<em>Sample answer:</em> Run <code>git add -p &lt;file&gt;</code>, press <code>y</code> on the bug-fix hunk (using <code>s</code> first if Git grouped them together) and <code>n</code> on the debug hunks, verify with <code>git diff --staged</code>, commit, and finally discard the leftover debug lines with <code>git restore &lt;file&gt;</code>.<br>
<em>Follow-up:</em> What if you need to keep a half-finished experiment while switching to an urgent hotfix branch? (<code>git stash push -u -m "..."</code> so even untracked files are safely parked.)</li>
<li><strong>Scenario — A CI script runs <code>npm test; ./deploy.sh</code> and deployed broken code even though two unit tests failed. Why did that happen, and how do you fix it?</strong><br>
<em>Sample answer:</em> A semicolon <code>;</code> runs the second command regardless of the first command's exit code. Even though <code>npm test</code> exited with <code>1</code>, the shell ignored it and ran <code>./deploy.sh</code>. Replacing <code>;</code> with <code>&amp;&amp;</code> (or setting <code>set -e</code> in a script) ensures deployment stops immediately whenever tests return a nonzero exit code.<br>
<em>Follow-up:</em> What if you want to pass <code>--test-name-pattern</code> into <code>npm test</code>? (Put a standalone <code>--</code> before the flag: <code>npm test -- --test-name-pattern="..."</code>.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>If you typed along above, put that copy aside first: <code>mv ~/thu-linux/gio-hang-3 ~/thu-linux/gio-hang-3-old</code>. Then run the setup block at the top of this lesson to create <code>~/thu-linux/gio-hang-3</code>, then run <code>node --test</code> and confirm 3 tests pass and 1 fails (<code>GIAM10</code>).</li>
<li>Filter to just that one test using <code>npm test -- --test-name-pattern="GIAM10"</code>, read <code>actual</code> vs <code>expected</code>, fix the single line in <code>src/tinh-tien.mjs</code>, verify with <code>node --test &amp;&amp; git diff --word-diff</code>, and commit with a clear message.</li>
<li>Add two separate changes to <code>src/tinh-tien.mjs</code>: a new coupon <code>GIAM20</code> (20% off, rounded with <code>Math.round</code>) in <code>apMaGiamGia</code> AND a temporary <code>console.log('debug')</code> at the bottom of <code>tinhTongDon</code>. Also add a matching unit test for <code>GIAM20</code> in <code>test/tinh-tien.test.mjs</code>.</li>
<li>Use <code>git add -p src/tinh-tien.mjs</code> to stage <em>only</em> the <code>GIAM20</code> hunk (press <code>y</code>, then <code>n</code> for the debug line). Verify with <code>git diff --staged</code>, discard the unstaged <code>console.log</code> using <code>git restore src/tinh-tien.mjs</code>, then stage <code>test/tinh-tien.test.mjs</code>, confirm <code>node --test</code> passes all 5 tests, and commit your <code>GIAM20</code> feature cleanly.</li>
<li>On top of that clean tree, try a small experiment in <code>src/tinh-tien.mjs</code> (e.g., changing the free-shipping threshold), park it with <code>git stash push -m "thu phi ship"</code>, confirm <code>git status -s</code> is clean, inspect it with <code>git stash show -p</code>, then bring it back with <code>git stash pop</code> and discard just that experiment with <code>git restore src/tinh-tien.mjs</code> (your committed <code>GIAM20</code> code stays safe).</li>
</ol>
<p><strong>Done when:</strong> <code>node --test &amp;&amp; git status -s</code> prints <code>pass 5</code>, <code>fail 0</code>, and zero uncommitted files; <code>git log --oneline -3</code> shows three focused commits; and <code>git show HEAD</code> contains zero <code>console.log</code> lines.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Working loop</span><span class="v">The tight four-step cycle: make one small edit, run the test, read the error, inspect the diff before committing or reverting.</span></div>
<div class="kv"><span class="k">Expected / Actual</span><span class="v">In a failing assertion, <code>expected</code> is the value the test demanded and <code>actual</code> is what your code really returned.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">The numeric status (0 = success, nonzero = failure) returned by a command; powers safety gates with <code>&amp;&amp;</code>.</span></div>
<div class="kv"><span class="k">Hunk</span><span class="v">One contiguous block of changed lines inside a <code>git diff</code>, introduced by an <code>@@ -old +new @@</code> header.</span></div>
<div class="kv"><span class="k">Staging area (Index)</span><span class="v">The waiting room holding changes selected via <code>git add</code> / <code>git add -p</code> that will go into the next commit; viewed via <code>git diff --staged</code>.</span></div>
<div class="kv"><span class="k">git restore</span><span class="v">Reverts files: <code>--staged</code> safely unstages changes, while plain <code>git restore &lt;file&gt;</code> permanently discards unstaged disk edits.</span></div>
<div class="kv"><span class="k">git stash</span><span class="v">Temporarily parks uncommitted edits in a drawer so you can work on a clean tree and restore them later with <code>pop</code> or <code>apply</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Keep edits tiny: change one cause at a time so every test run tells you with certainty what worked or broke.</li>
<li>Run the whole suite once to see the baseline, narrow down to one test with <code>--test-name-pattern</code> (or <code>npm test -- ...</code>) while fixing, and re-run the full suite before committing.</li>
<li>Read failing tests in order: test name, <code>actual</code> vs <code>expected</code>, then the first stack frame inside your own project files.</li>
<li>Chain verification with <code>&amp;&amp;</code> so a nonzero exit code stops the next step automatically, and use <code>node --test --watch</code> when iterating rapidly.</li>
<li>Always inspect <code>git diff</code> and <code>git diff --staged</code> before committing; use <code>git add -p</code> to keep debug lines and unrelated edits out of clean commits.</li>
<li>Step back deliberately: <code>git restore --staged</code> keeps your code, <code>git restore &lt;file&gt;</code> permanently erases unstaged edits (check <code>git diff</code> first!), and <code>git stash</code> parks half-done work safely.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Documentation — Test runner (node:test)</span><span class="lc-sub">Official reference for <code>node --test</code>, <code>--test-name-pattern</code>, <code>--watch</code>, and reporters.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-diff" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git Documentation — git-diff</span><span class="lc-sub">Complete manual for unified diff format, <code>--stat</code>, <code>--word-diff</code>, and <code>--staged</code>.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-stash" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git Documentation — git-stash</span><span class="lc-sub">Official guide to <code>push</code>, <code>list</code>, <code>show -p</code>, <code>pop</code>, <code>apply</code>, and <code>-u</code> for untracked files.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.3 · Làm việc trong dự án thật</span>
<h2>Mỗi lần một sửa nhỏ, một lượt test, một lần xem diff</h2>
<p class="lead">Lập trình viên làm nhanh không phải vì gõ nhanh gấp mười lần, mà vì họ đi từng bước nhỏ và kiểm chứng ngay sau mỗi bước. Bài này dạy trọn vòng làm việc bốn bước trên terminal — sửa nhỏ, chạy test, đọc lỗi, xem diff — cùng cách chạy đúng một bài test, chọn từng mảnh vào commit, lùi lại an toàn không mất bài, và chốt bằng một commit nhỏ gọn.</p>

<h3>Vì sao vòng bốn bước sửa nhỏ lại nhanh hơn sửa lớn?</h3>
<p>Hãy tưởng tượng bạn đang dò xem cầu chì nào làm mất điện trong nhà. Không ai giật tung hết mọi dây điện trong tủ một lúc rồi cầu trời cho đèn sáng lại. Bạn chỉ bật thử <strong>một</strong> cầu dao, xem phòng nào sáng, hiểu rõ tác động rồi mới đụng sang cầu dao tiếp theo. Sửa mã nguồn bằng terminal cũng vận hành theo đúng kỷ luật đó.</p>
<p>Khi bạn chỉ sửa một chỗ nhỏ rồi chạy bài kiểm thử (<em>test</em>) ngay lập tức, vòng phản hồi chỉ mất chưa đầy một giây. Test chuyển xanh ⇒ bạn biết <em>chắc chắn</em> dòng nào vừa chữa được lỗi. Test vẫn đỏ hoặc làm gãy chỗ khác ⇒ bạn chỉ phải soi hoặc lùi lại đúng vài dòng vừa chạm vào.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sửa nhỏ</span><span class="lz-d">Chỉ sửa đúng một nguyên nhân ở một chỗ (bằng nano hoặc vim ở Bài 19.2). Không trộn việc dọn mã đẹp với việc sửa lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy test</span><span class="lz-d">Chạy đúng bài test đang đỏ để nhận phản hồi tức thì, rồi chạy lại cả bộ để chắc chắn không làm gãy chỗ khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc lỗi</span><span class="lz-d">Đọc tên bài test, giá trị mong đợi so với thực tế, và dòng mã đầu tiên trỏ vào tệp của mình trước khi sửa tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xem diff &amp; chốt</span><span class="lz-d">Soi <code>git diff</code> và <code>git diff --staged</code>. Chốt bằng một commit nhỏ gọn, hoặc lùi lại an toàn bằng <code>git restore</code> / <code>git stash</code>.</span></div>
</div>

<p>Bài này vẫn là chuyện giỏ hàng như <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1 — Vào một dự án lạ</a>, nhưng nằm trong thư mục riêng và có cài sẵn một lỗi tính mã giảm giá. Chạy đoạn lệnh sau (dùng zsh thì gõ <code>setopt interactivecomments</code> trước) để tạo thư mục <code>~/thu-linux/gio-hang-3</code> trên máy bạn (không cần <code>npm install</code> — dùng thẳng bộ chạy test tích hợp sẵn trong Node.js). Trên Windows dùng Git Bash hoặc WSL2, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3 — Windows: WSL2, Git Bash, và lỗi CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Tự tạo dự án mẫu ~/thu-linux/gio-hang-3 có cài sẵn một lỗi tính mã GIAM10</span>
mkdir -p ~/thu-linux/gio-hang-3/src ~/thu-linux/gio-hang-3/test
cd ~/thu-linux/gio-hang-3

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "test": "node --test"
  }
}
EOF

cat &gt; src/tinh-tien.mjs &lt;&lt;'EOF'
export function tinhTamTinh(items) {
  return items.reduce((tong, mon) =&gt; tong + mon.gia * mon.soLuong, 0);
}

export function apMaGiamGia(tamTinh, ma) {
  if (ma === 'GIAM10') {
    return tamTinh - 10;
  }
  if (ma === 'GIAM50K') {
    return Math.max(0, tamTinh - 50000);
  }
  return tamTinh;
}

export function tinhPhiShip(sauGiam) {
  return sauGiam &gt;= 300000 ? 0 : 30000;
}

export function tinhTongDon(items, ma = '') {
  const tamTinh = tinhTamTinh(items);
  const sauGiam = apMaGiamGia(tamTinh, ma);
  const phiShip = tinhPhiShip(sauGiam);
  return { tamTinh, sauGiam, phiShip, tongCong: sauGiam + phiShip };
}
EOF

cat &gt; test/tinh-tien.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { tinhTamTinh, apMaGiamGia, tinhPhiShip, tinhTongDon } from '../src/tinh-tien.mjs';

test('tinh tam tinh nhieu mon', () =&gt; {
  const kq = tinhTamTinh([
    { ten: 'Chuot', gia: 120000, soLuong: 1 },
    { ten: 'Lot chuot', gia: 40000, soLuong: 2 },
  ]);
  assert.strictEqual(kq, 200000);
});

test('ap ma GIAM10 giam 10 phan tram', () =&gt; {
  assert.strictEqual(apMaGiamGia(200000, 'GIAM10'), 180000);
});

test('ap ma GIAM50K khong am tien', () =&gt; {
  assert.strictEqual(apMaGiamGia(30000, 'GIAM50K'), 0);
});

test('don tu 300000 duoc mien phi ship', () =&gt; {
  assert.strictEqual(tinhPhiShip(300000), 0);
  assert.strictEqual(tinhTongDon([{ ten: 'Ban phim', gia: 350000, soLuong: 1 }]).tongCong, 350000);
});
EOF

git init -b main
git config user.name "Cuong"
git config user.email "cuong@example.local"
git add .
git commit -m "chore: khoi tao du an gio-hang"</code></pre>

<p>Mọi lệnh trong bài đều chạy trực tiếp trên kho Git tí hon này. Để ý ta khởi tạo Git ngay từ đầu để sau mỗi lần sửa đều soi được <code>git diff</code> và lùi lại an toàn khi cần.</p>

<h3>Chạy cả bộ test, rồi thu hẹp về đúng MỘT bài test</h3>
<p>Việc đầu tiên khi bước vào dự án là chạy cả bộ test một lượt để biết hiện trạng: dự án có bao nhiêu test, mấy cái xanh, mấy cái đỏ. Trên cả Node 22 (máy Linux) lẫn Node 26.8.1 (máy Mac), cờ <code>--test</code> bật trình chạy test có sẵn trong Node.js, không cần cài thêm thư viện nào:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy toàn bộ tệp kiểm thử (*.test.mjs) trong dự án</span>
node --test</code></pre>
<div class="out">✔ tinh tam tinh nhieu mon (0.506417ms)
✖ ap ma GIAM10 giam 10 phan tram (0.618292ms)
✔ ap ma GIAM50K khong am tien (0.073833ms)
✔ don tu 300000 duoc mien phi ship (0.595083ms)
ℹ tests 4
ℹ suites 0
ℹ pass 3
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 73.469333

✖ failing tests:

test at test/tinh-tien.test.mjs:13:1
✖ ap ma GIAM10 giam 10 phan tram (0.618292ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  199990 !== 180000
  
      at TestContext.&lt;anonymous&gt; (file://gio-hang/test/tinh-tien.test.mjs:14:10)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: 199990,
    expected: 180000,
    operator: 'strictEqual',
    diff: 'simple'
  }</div>

<p><em>(Một lần chạy đo trên máy viết bài này: macOS arm64, Node 26.8.1 — thời gian mili-giây trên máy bạn sẽ khác, và đường dẫn sau <code>file://</code> sẽ hiện thư mục thật trên máy bạn.)</em></p>
<p>Dự án mẫu chỉ có 4 test nên chạy hết khoảng 73 ms. Nhưng trong dự án thật ở công ty, bộ test có thể gồm 400 bài và chạy mất hai phút. Nếu mỗi lần sửa một dòng mà bạn lại chạy cả 400 bài thì vừa tốn thời gian vừa ngập màn hình toàn chữ thừa. Hãy lọc để chạy đúng <strong>một</strong> bài test đang hỏng bằng cờ <code>--test-name-pattern</code> (<em>pattern</em> = mẫu khớp tên bài test):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chỉ chạy những bài test có tên chứa chữ "GIAM10"</span>
node --test --test-name-pattern="GIAM10"</code></pre>
<div class="out">✖ ap ma GIAM10 giam 10 phan tram (0.929916ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 73.382459</div>

<p>Nhìn dòng <code>ℹ tests 1</code>: Node đã bỏ qua ba bài còn lại và chạy đúng bài ta cần. Nếu muốn chỉ chạy một tệp test cụ thể thay vì lọc theo tên, bạn gõ thẳng đường dẫn tệp: <code>node --test test/tinh-tien.test.mjs</code>.</p>
<p>Trong dự án Node.js đi làm, lệnh chạy test thường nằm sẵn trong mục <code>"scripts"</code> của <code>package.json</code> để cả nhóm cùng gõ <code>npm test</code>. Muốn truyền thêm cờ như <code>--test-name-pattern</code> đi xuyên qua <code>npm test</code>, bạn phải đặt dấu hai gạch ngang đứng riêng <code>--</code> ở giữa. Mọi thứ <em>trước</em> <code>--</code> là cờ của chính <code>npm</code>; mọi thứ <em>sau</em> <code>--</code> được npm chuyển nguyên xi cho lệnh bên trong <code>package.json</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Dấu "--" đứng riêng báo cho npm truyền cờ phía sau thẳng cho node --test</span>
npm test -- --test-name-pattern="GIAM10"</code></pre>
<div class="out">&gt; gio-hang@1.0.0 test
&gt; node --test --test-name-pattern=GIAM10

✖ ap ma GIAM10 giam 10 phan tram (0.864917ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1</div>

<p>Nhìn dòng thứ hai npm tự in ra: <code>&gt; node --test --test-name-pattern=GIAM10</code>. Nếu quên dấu <code>--</code> ở giữa, npm sẽ tưởng cờ đó là của chính mình rồi bỏ qua hoặc báo lỗi. (Ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Bài 19.4</a> bạn sẽ gặp kiểu lọc đúng một test tương tự bên Java Maven với <code>mvn -Dtest=...</code>.)</p>

<h3>Giải phẫu một thông báo test hỏng: đọc dòng nào trước?</h3>
<p>Người mới dùng terminal rất hay bị ngợp khi thấy một khối báo lỗi dài hiện ra, rồi cuộn thẳng xuống dòng cuối cùng. Đừng làm vậy. Một thông báo test hỏng luôn có đúng bốn mảnh ghép — cứ đọc đúng thứ tự từ trên xuống:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Tên test &amp; vị trí</span><span class="lz-v"><code>test at test/tinh-tien.test.mjs:13:1</code> và <code>✖ ap ma GIAM10 giam 10 phan tram</code> — cho biết <em>yêu cầu nào</em> vừa gãy và nằm ở dòng nào.</span></div>
<div class="lz-layer"><span class="lz-k">2. Dòng so sánh ngắn</span><span class="lz-v"><code>199990 !== 180000</code> — manh mối nhanh nhất trên cả màn hình: đáng ra phải là 180.000 mà máy lại tính ra 199.990.</span></div>
<div class="lz-layer"><span class="lz-k">3. Expected &amp; Actual</span><span class="lz-v"><code>actual: 199990</code> (kết quả thực tế hàm trả về), <code>expected: 180000</code> (kết quả mong đợi của test), <code>operator: 'strictEqual'</code> (phép khẳng định — <em>assertion</em> — so sánh bằng chặt).</span></div>
<div class="lz-layer"><span class="lz-k">4. Dòng mã của mình</span><span class="lz-v">Trong <em>stack trace</em> (dấu vết ngăn xếp gọi hàm), nhìn dòng đầu tiên trỏ về tệp của bạn: <code>test/tinh-tien.test.mjs:14:10</code> (dòng 14, cột 10). Các dòng <code>node:internal/...</code> bên dưới là ruột của Node, bỏ qua.</span></div>
</div>

<p>Dừng một giây nhìn mục số 2: <code>199990 !== 180000</code>. Chưa cần mở trình gỡ lỗi, nhẩm bằng đầu cũng thấy ngay: <code>200000 - 10 = 199990</code>! Hàm giảm giá đang trừ thẳng 10 đồng thay vì trừ 10 phần trăm. Mở <code>src/tinh-tien.mjs</code> (bằng <code>nano</code> hoặc <code>vim</code> đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">Bài 19.2</a>) nhìn dòng 7: y như đoán, nó viết <code>return tamTinh - 10;</code>.</p>
<p>Để hiểu sâu hơn cách viết và đặt tên khẳng định kiểm thử, đọc thêm <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Khoá Testing — Bài 1.1: Giải phẫu một test</a>; còn khi gặp log lỗi dài hàng trăm dòng, ta sẽ học cách lọc ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">Bài 19.5 — Đọc kết quả dài</a>.</p>

<h3>Mã thoát và toán tử &amp;&amp;: để máy tự chặn bước tiếp theo</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Bài 6.4 — Mã thoát, điều kiện và case</a>: mỗi lệnh khi chạy xong đều trả về một mã thoát (<code>0</code> là thành công, khác <code>0</code> là thất bại), và toán tử <code>a &amp;&amp; b</code> chỉ chạy <code>b</code> khi <code>a</code> trả về <code>0</code>. Ở bài này ta không giảng lại cú pháp <code>$?</code> hay <code>[[ ]]</code>, mà dùng ngay cơ chế đó làm chốt chặn tự động trong vòng sửa–thử.</p></div>

<p>Trình chạy test của Node tuân thủ đúng quy ước Unix: mọi test đều xanh thì <code>node --test</code> thoát với mã <code>0</code>; chỉ cần một test đỏ là nó thoát với mã <code>1</code>. Nhờ đó, bạn chỉ cần nối bước tiếp theo sau <code>&amp;&amp;</code> — test còn đỏ thì terminal tự dừng, không bao giờ lỡ tay chạy bước sau:</p>

<pre><code class="language-bash"><span class="tok-comment"># Khi GIAM10 còn đang hỏng: &amp;&amp; tự chặn vế sau và nhảy sang ||</span>
node --test --test-name-pattern="GIAM10" &gt;/dev/null 2&gt;&amp;1 &amp;&amp; echo "SAN SANG COMMIT" || echo "DUNG LAI: test do (ma thoat=$?)"</code></pre>
<div class="out">DUNG LAI: test do (ma thoat=1)</div>

<p>Giờ ta sửa đúng một dòng trong <code>src/tinh-tien.mjs</code>: đổi <code>return tamTinh - 10;</code> thành <code>return Math.round(tamTinh * 0.9);</code> (bạn có thể mở <code>nano</code>/<code>vim</code> sửa tay, hoặc chạy lệnh một dòng dưới đây để máy tự thay đúng dòng đó):</p>

<pre><code class="language-bash"><span class="tok-comment"># Sửa nhỏ đúng 1 dòng trong src/tinh-tien.mjs</span>
node -e "
import fs from 'node:fs';
const s = fs.readFileSync('src/tinh-tien.mjs', 'utf8');
fs.writeFileSync('src/tinh-tien.mjs', s.replace('return tamTinh - 10;', 'return Math.round(tamTinh * 0.9);'));
"

<span class="tok-comment"># Bước 2a: chạy lại đúng bài test vừa đỏ</span>
node --test --test-name-pattern="GIAM10"</code></pre>
<div class="out">✔ ap ma GIAM10 giam 10 phan tram (0.496542ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.814125</div>

<p>Bài test mục tiêu đã xanh! Nhưng tuyệt đối đừng dừng ở một bài test — biết đâu dòng vừa sửa lại vô tình làm hỏng hàm khác. Chạy lại cả bộ kèm <code>&amp;&amp;</code> để chắc chắn toàn bộ xanh sạch:</p>

<pre><code class="language-bash"><span class="tok-comment"># Bước 2b: chạy lại cả bộ test; chỉ báo sẵn sàng khi mã thoát bằng 0</span>
node --test &amp;&amp; echo "SAN SANG COMMIT (ma thoat=$?)"</code></pre>
<div class="out">✔ tinh tam tinh nhieu mon (0.446042ms)
✔ ap ma GIAM10 giam 10 phan tram (0.076666ms)
✔ ap ma GIAM50K khong am tien (0.058541ms)
✔ don tu 300000 duoc mien phi ship (0.072667ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.603
SAN SANG COMMIT (ma thoat=0)</div>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com:</strong> những chốt chặn dựa trên mã thoát khác 0 sinh ra vì mắt người luôn có lúc nhìn sót. Ngày 18/08/2026, ảnh Docker backend từng bị dựng bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần bản glibc): lệnh build trả mã 0, đẩy ảnh trả mã 0, tráo container trả mã 0, nhưng sau đó backend khởi động lại vô tận khiến API chết 502 khoảng bảy phút. Trước đó ngày 02/07/2026, production từng chạy bản build cũ chưa gắn route <code>/api/v1/gifs</code> nên trả 404. Chính từ hai sự cố đó, quy trình deploy phải thêm các chốt kiểm tự động: hễ kiểm thất bại là thoát khác 0 và chặn ngay chuỗi lệnh phía sau.</p></div>

<h3>Xem lại mình vừa đổi gì: git diff, --stat, --word-diff và --staged</h3>
<p>Test xanh xong chưa vội commit ngay — hãy nhìn tận mắt những gì bạn vừa thay đổi. Liên tưởng đời thường: <code>git diff</code> giống như đặt tờ bản nháp mới đè lên tờ bản cũ rồi soi trước ánh đèn, chỉ những chữ khác biệt mới hiện nổi lên. (Muốn học sâu toàn bộ mô hình ba cái cây của Git, đọc thêm <a href="/courses/git/learn?lessonSlug=git-1-3-vong-lap-hang-ngay">Khoá Git — Bài 1.3: Vòng lặp hằng ngày: add, commit, diff — và add -p</a>.)</p>

<pre><code class="language-bash"><span class="tok-comment"># Xem chi tiết từng dòng vừa sửa nhưng chưa git add</span>
git diff</code></pre>
<div class="out">diff --git a/src/tinh-tien.mjs b/src/tinh-tien.mjs
index c163051..a93d483 100644
--- a/src/tinh-tien.mjs
+++ b/src/tinh-tien.mjs
@@ -4,7 +4,7 @@ export function tinhTamTinh(items) {
 
 export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
-    return tamTinh - 10;
+    return Math.round(tamTinh * 0.9);
   }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);</div>

<p>Học đọc từng ký hiệu của <em>unified diff</em> (định dạng so sánh hợp nhất) một lần, sau này bạn đọc Pull Request hay bản vá trên terminal sẽ thấy rất nhẹ nhàng:</p>
<ul>
<li><code>--- a/src/tinh-tien.mjs</code> và <code>+++ b/src/tinh-tien.mjs</code>: dấu <code>---</code> là bản cũ (<code>a/</code>), dấu <code>+++</code> là bản mới trên đĩa (<code>b/</code>).</li>
<li><code>@@ -4,7 +4,7 @@</code> (<strong>hunk header</strong> — tiêu đề mảnh thay đổi): <code>-4,7</code> nghĩa là ở bản cũ bắt đầu từ dòng 4 và hiển thị 7 dòng; <code>+4,7</code> nghĩa là ở bản mới bắt đầu từ dòng 4 và hiển thị 7 dòng. Phần chữ sau cặp <code>@@</code> thứ hai là dòng khai báo hàm gần nhất nằm <em>phía trên</em> mảnh, để bạn định vị nhanh. Ở đây nó ghi <code>tinhTamTinh</code> dù chỗ sửa nằm trong hàm kế tiếp.</li>
<li>Dòng bắt đầu bằng <strong>một dấu cách</strong> là ngữ cảnh không đổi. Dòng bắt đầu bằng <code>-</code> là dòng bị xoá; dòng bắt đầu bằng <code>+</code> là dòng vừa thêm vào.</li>
</ul>

<p>Ba cờ đi kèm giúp <code>git diff</code> cực kỳ lợi hại khi làm việc hằng ngày:</p>
<ul>
<li><code>git diff --stat</code> (<code>--stat</code> viết tắt của <em>statistics</em> — thống kê): in gọn danh sách tệp đã chạm và số dòng thêm/bớt — luôn chạy lệnh này trước khi đọc diff nhiều tệp.</li>
<li><code>git diff --word-diff</code> (so theo từng từ): tô nổi đúng từ đổi ngay trên cùng một dòng theo dạng <code>[-cũ-]{+mới+}</code> — cực dễ nhìn khi bạn chỉ sửa một con số, một đường dẫn URL hay một câu thông báo dài.</li>
<li><code>git diff --staged</code> (đồng nghĩa với <code>--cached</code>): xem những thay đổi <strong>đã đưa vào vùng chuẩn bị</strong> (<em>staging area / index</em>), tức là đúng thứ sắp chui vào commit tiếp theo. Người mới hay hoảng khi gõ <code>git add</code> xong rồi gõ <code>git diff</code> thấy trống trơn — đó là chuyện bình thường, vì <code>git diff</code> trơn chỉ so đĩa với vùng chuẩn bị!</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># 1. Xem tóm tắt số tệp và số dòng thay đổi</span>
git diff --stat</code></pre>
<div class="out"> src/tinh-tien.mjs | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)</div>

<pre><code class="language-bash"><span class="tok-comment"># 2. So theo từng từ trên cùng một dòng: [-cũ-]{+mới+}</span>
git diff --word-diff</code></pre>
<div class="out">@@ -4,7 +4,7 @@ export function tinhTamTinh(items) {

export function apMaGiamGia(tamTinh, ma) {
  if (ma === 'GIAM10') {
    return [-tamTinh - 10;-]{+Math.round(tamTinh * 0.9);+}
  }
  if (ma === 'GIAM50K') {
    return Math.max(0, tamTinh - 50000);</div>

<pre><code class="language-bash"><span class="tok-comment"># 3. Đưa tệp vào vùng chuẩn bị rồi soi lại bằng --staged</span>
git add src/tinh-tien.mjs
git diff --staged</code></pre>
<div class="out">diff --git a/src/tinh-tien.mjs b/src/tinh-tien.mjs
index c163051..a93d483 100644
--- a/src/tinh-tien.mjs
+++ b/src/tinh-tien.mjs
@@ -4,7 +4,7 @@ export function tinhTamTinh(items) {
 
 export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
-    return tamTinh - 10;
+    return Math.round(tamTinh * 0.9);
   }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);</div>

<p><strong>Lưu ý Mac &amp; Linux:</strong> khi diff dài hơn một màn hình, cả macOS lẫn Linux đều tự mở trình phân trang (thường là <code>less</code>) — bạn chỉ cần bấm phím <code>q</code> để thoát ra dấu nhắc lệnh. Nếu muốn Git in thẳng ra màn hình không qua <code>less</code>, gõ <code>git --no-pager diff</code> (hoặc viết tắt <code>git -P diff</code>).</p>

<h3>Chốt lại bằng một commit nhỏ nói đúng việc</h3>
<p>Khi toàn bộ test đã xanh và <code>git diff --staged</code> chỉ chứa đúng một thay đổi gọn gàng không dính dòng debug nào, hãy chốt vòng làm việc bằng một lời nhắn commit ngắn nhưng nói rõ <em>đã sửa gì</em> và <em>vì sao</em> (tránh viết chung chung kiểu <code>"fix bug"</code> hay <code>"update"</code> — đọc thêm <a href="/courses/git/learn?lessonSlug=git-1-4-loi-nhan-commit">Khoá Git — Bài 1.4: Lời nhắn commit một năm sau vẫn còn dùng được</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chốt commit nhỏ đúng một việc rồi kiểm lại lịch sử</span>
git commit -m "fix(cart): tinh ma GIAM10 theo 10 phan tram thay vi tru 10"
git log --oneline -2</code></pre>
<div class="out">[main fb4f3f1] fix(cart): tinh ma GIAM10 theo 10 phan tram thay vi tru 10
 1 file changed, 1 insertion(+), 1 deletion(-)
fb4f3f1 fix(cart): tinh ma GIAM10 theo 10 phan tram thay vi tru 10
65fdfed chore: khoi tao du an gio-hang</div>

<p>Một dòng sửa, bốn test xanh, một commit sạch sẽ. Về sau nếu có sự cố, ai đọc <code>git log --oneline</code> cũng hiểu ngay commit này làm gì trong hai giây và hoàn tác gọn ghẽ nếu cần mà không kéo theo tính năng khác.</p>

<h3>Chọn từng mảnh vào commit với git add -p</h3>
<p>Trong thực tế, đôi khi cùng một tệp lại chứa hai thay đổi không nên gộp chung. Giả sử sau khi commit xong lỗi <code>GIAM10</code>, bạn bắt đầu thêm mã giảm giá mới <code>GIAM20</code> ở đầu tệp <code>src/tinh-tien.mjs</code>, đồng thời tiện tay chèn thêm một dòng <code>console.log('DEBUG tong:', ...)</code> ở cuối tệp để xem tạm giá trị. Lúc này <code>git diff</code> hiện ra <strong>hai mảnh (hunk) riêng biệt</strong>. Muốn làm theo thì mở tệp bằng <code>nano</code>, gõ thêm đúng các dòng có dấu <code>+</code> dưới đây (bỏ dấu <code>+</code>) rồi lưu:</p>

<div class="out">@@ -6,6 +6,9 @@ export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
     return Math.round(tamTinh * 0.9);
   }
+  if (ma === 'GIAM20') {
+    return Math.round(tamTinh * 0.8);
+  }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);
   }
@@ -20,5 +23,6 @@ export function tinhTongDon(items, ma = '') {
   const tamTinh = tinhTamTinh(items);
   const sauGiam = apMaGiamGia(tamTinh, ma);
   const phiShip = tinhPhiShip(sauGiam);
+  console.log('DEBUG tong:', sauGiam + phiShip);
   return { tamTinh, sauGiam, phiShip, tongCong: sauGiam + phiShip };
 }</div>

<p>Nếu bạn gõ <code>git add .</code> hay <code>git add src/tinh-tien.mjs</code>, dòng <code>console.log</code> rác sẽ chui luôn vào commit. Thay vào đó, hãy gõ <code>git add -p src/tinh-tien.mjs</code> (<code>-p</code> viết tắt của <code>--patch</code> — chọn từng mảnh vá). Git sẽ hiện từng mảnh một và chờ bạn bấm một phím để quyết định:</p>

<table>
<thead>
<tr><th>Phím</th><th>Nghĩa tiếng Anh</th><th>Khi nào bấm</th></tr>
</thead>
<tbody>
<tr><td><code>y</code></td><td><strong>yes</strong> — đưa mảnh này vào vùng chuẩn bị</td><td>Đúng phần việc muốn commit (mảnh <code>GIAM20</code>).</td></tr>
<tr><td><code>n</code></td><td><strong>no</strong> — bỏ qua mảnh này</td><td>Giữ lại trên đĩa, chưa commit (dòng <code>console.log</code> debug).</td></tr>
<tr><td><code>s</code></td><td><strong>split</strong> — tách nhỏ mảnh hiện tại ra nữa</td><td>Hai sửa đổi nằm gần nhau bị Git gộp chung một khối <code>@@</code>.</td></tr>
<tr><td><code>e</code></td><td><strong>edit</strong> — tự sửa tay mảnh vá</td><td>Cần chọn chi tiết từng dòng khi <code>s</code> không tách nhỏ thêm được.</td></tr>
<tr><td><code>q</code></td><td><strong>quit</strong> — thoát ngay, giữ các mảnh đã chọn</td><td>Đã chọn xong thứ cần thiết, không muốn bấm qua các mảnh còn lại.</td></tr>
<tr><td><code>?</code></td><td><strong>help</strong> — hiện bảng giải thích phím</td><td>Quên mất phím nào làm gì giữa chừng.</td></tr>
</tbody>
</table>

<p>Với ví dụ trên, bạn bấm <code>y</code> cho mảnh 1 (<code>GIAM20</code>) rồi bấm <code>n</code> cho mảnh 2 (<code>console.log</code>). Cùng xem trạng thái ngay sau đó:</p>

<pre><code class="language-bash"><span class="tok-comment"># Bấm y cho mảnh GIAM20, bấm n cho mảnh console.log</span>
git add -p src/tinh-tien.mjs

<span class="tok-comment"># Kiểm tra trạng thái rút gọn, phần đã stage và phần còn lại trên đĩa</span>
git status -s
git diff --staged
git diff</code></pre>
<div class="out">MM src/tinh-tien.mjs</div>

<p>Chú ý hai chữ <code>MM</code> trong kết quả <code>git status -s</code> (<code>-s</code> viết tắt của <em>short</em> — ngắn gọn). <strong>Cột thứ nhất</strong> là vùng chuẩn bị (đã có thay đổi <code>GIAM20</code>); <strong>cột thứ hai</strong> là tệp trên đĩa (vẫn còn dòng <code>console.log</code> chưa đưa vào vùng chuẩn bị). Soi lại <code>git diff --staged</code> và <code>git diff</code> sẽ thấy hai mảnh đã tách bạch hoàn toàn:</p>

<div class="out">--- git diff --staged (chi co ma GIAM20) ---
@@ -6,6 +6,9 @@ export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
     return Math.round(tamTinh * 0.9);
   }
+  if (ma === 'GIAM20') {
+    return Math.round(tamTinh * 0.8);
+  }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);
   }
--- git diff (chi con dong console.log debug) ---
@@ -23,5 +23,6 @@ export function tinhTongDon(items, ma = '') {
   const tamTinh = tinhTamTinh(items);
   const sauGiam = apMaGiamGia(tamTinh, ma);
   const phiShip = tinhPhiShip(sauGiam);
+  console.log('DEBUG tong:', sauGiam + phiShip);
   return { tamTinh, sauGiam, phiShip, tongCong: sauGiam + phiShip };
 }</div>

<h3>Lùi lại an toàn: git restore và git stash</h3>
<p>Thử sai là chuyện thường ngày khi viết code. Khác biệt nằm ở chỗ bạn biết cách lùi lại gọn gàng mà không vô tình xoá mất cả tiếng làm việc. Hãy chọn đúng lệnh theo mục đích <strong>vứt bỏ hẳn</strong> hay <strong>cất tạm sang một bên</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Rút khỏi vùng chuẩn bị, GIỮ code trên đĩa: <code>git restore --staged &lt;tệp&gt;</code></div><div class="lz-nsub">Đưa thay đổi từ vùng chuẩn bị ngược về thư mục làm việc. Không mất một ký tự nào trên đĩa.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Xoá vĩnh viễn phần sửa chưa stage: <code>git restore &lt;tệp&gt;</code></div><div class="lz-nsub">Ghi đè tệp trên đĩa bằng bản đã stage (hoặc bản commit gần nhất). Luôn xem <code>git diff &lt;tệp&gt;</code> trước khi gõ!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cất tạm việc đang làm dở: <code>git stash push -m "..."</code></div><div class="lz-nsub">Cất phần chưa commit vào ngăn kéo tạm để cây làm việc sạch bong; xong việc khác thì lấy lại bằng <code>git stash pop</code>.</div></div></div>
</div>

<div class="callout danger"><p><strong>Cảnh báo — <code>git restore &lt;tệp&gt;</code> làm MẤT VĨNH VIỄN phần sửa chưa lưu vào Git.</strong> Mọi dòng bạn mới gõ trên đĩa mà chưa từng <code>git add</code> hay <code>git commit</code> đều chưa nằm trong kho đối tượng của Git. Khi <code>git restore</code> ghi đè tệp đó, Git không có thùng rác nào để khôi phục lại (kể cả <code>git reflog</code>). Luôn chạy <code>git diff &lt;tệp&gt;</code> kiểm tra trước để chắc chắn mình chỉ đang vứt rác như dòng <code>console.log</code> thừa.</p></div>

<p>Bây giờ ta vứt đúng dòng <code>console.log</code> chưa stage bằng <code>git restore</code>, rồi thử rút mảnh <code>GIAM20</code> khỏi vùng chuẩn bị mà vẫn giữ nguyên code trên đĩa:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bỏ dòng debug chưa stage (phần GIAM20 đã stage vẫn còn nguyên!)</span>
git restore src/tinh-tien.mjs
git status -s

<span class="tok-comment"># 2. Rút phần GIAM20 khỏi vùng chuẩn bị nhưng giữ nguyên trên đĩa</span>
git restore --staged src/tinh-tien.mjs
git status -s
git diff --stat</code></pre>
<div class="out">M  src/tinh-tien.mjs
 M src/tinh-tien.mjs
 src/tinh-tien.mjs | 3 +++
 1 file changed, 3 insertions(+)</div>

<p>Nhìn chữ <code>M</code> dịch từ cột 1 (<code>M </code> = đã stage) sang cột 2 (<code> M</code> = nằm trên đĩa, chưa stage), còn 3 dòng thêm của <code>GIAM20</code> vẫn nguyên vẹn. (Lưu ý: <code>git restore</code> có từ Git 2.23 trở lên — cả Git 2.51.1 trên macOS và Git 2.55.0 trên Linux Fedora đều hỗ trợ sẵn. Xem thêm bản đồ hoàn tác đầy đủ ở <a href="/courses/git/learn?lessonSlug=git-4-1-ban-do-hoan-tac">Khoá Git — Bài 4.1: Bản đồ hoàn tác</a>.)</p>

<p>Giờ giả sử đồng nghiệp nhắn gấp nhờ bạn kéo code mới về kiểm tra một lỗi khác, trong khi phần <code>GIAM20</code> mới làm dở chưa muốn commit. Thay vì xoá đi viết lại, hãy cất tạm nó vào ngăn kéo bằng <code>git stash</code> kèm lời nhắn ngắn (<code>-m</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Cất tạm phần đang làm dở kèm nhãn dễ nhớ</span>
git stash push -m "dang them ma GIAM20"
git status -s

<span class="tok-comment"># Xem danh sách ngăn kéo và soi nội dung bên trong trước khi lấy ra</span>
git stash list
git stash show -p

<span class="tok-comment"># Lấy lại vào thư mục làm việc và xoá khỏi ngăn kéo</span>
git stash pop</code></pre>
<div class="out">Saved working directory and index state On main: dang them ma GIAM20
stash@{0}: On main: dang them ma GIAM20
diff --git a/src/tinh-tien.mjs b/src/tinh-tien.mjs
index a93d483..972a29a 100644
--- a/src/tinh-tien.mjs
+++ b/src/tinh-tien.mjs
@@ -6,6 +6,9 @@ export function apMaGiamGia(tamTinh, ma) {
   if (ma === 'GIAM10') {
     return Math.round(tamTinh * 0.9);
   }
+  if (ma === 'GIAM20') {
+    return Math.round(tamTinh * 0.8);
+  }
   if (ma === 'GIAM50K') {
     return Math.max(0, tamTinh - 50000);
   }
On branch main
Changes not staged for commit:
  (use "git add &lt;file&gt;..." to update what will be committed)
  (use "git restore &lt;file&gt;..." to discard changes in working directory)
	modified:   src/tinh-tien.mjs

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (e2355fcd92922c648dab36deccf42bced8535f37)</div>

<p>Hai điểm cần nhớ khi dùng <code>git stash</code>: nếu bạn vừa tạo thêm tệp mới tinh chưa từng <code>git add</code>, nhớ thêm cờ <code>-u</code> (<code>--include-untracked</code> — gồm cả tệp chưa theo dõi) kẻo tệp mới vẫn nằm trơ lại trên đĩa. Và nếu muốn lấy ra dùng nhưng vẫn giữ bản dự phòng trong ngăn kéo, hãy dùng <code>git stash apply</code> thay vì <code>git stash pop</code>. Đọc sâu hơn ở <a href="/courses/git/learn?lessonSlug=git-4-5-stash">Khoá Git — Bài 4.5: git stash</a>.</p>

<h3>Chạy test tự động mỗi lần lưu tệp với node --test --watch</h3>
<p>Khi đang tinh chỉnh liên tục một hàm, việc cứ lưu tệp xong lại chuyển sang terminal bấm mũi tên lên rồi Enter rất mất nhịp. Thêm cờ <code>--watch</code> (theo dõi tự động): Node sẽ giữ tiến trình chạy liên tục, theo dõi tệp test cùng mọi tệp mã nguồn mà nó nhập vào, hễ bạn lưu là chạy lại ngay lập tức. Lần chạy mẫu dưới đây minh hoạ chế độ theo dõi ở thời điểm <code>GIAM10</code> chưa sửa trên đủ 4 test của <code>gio-hang</code>, ngay lúc ta lưu dòng sửa (với bộ test lớn bạn có thể ghép thêm <code>--test-name-pattern="GIAM10"</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Mở chế độ theo dõi ở một tab terminal; lưu src/tinh-tien.mjs ở tab khác</span>
node --test --watch test/tinh-tien.test.mjs</code></pre>
<div class="out">✔ tinh tam tinh nhieu mon (0.487875ms)
✖ ap ma GIAM10 giam 10 phan tram (1.126625ms)
✔ ap ma GIAM50K khong am tien (0.084167ms)
✔ don tu 300000 duoc mien phi ship (0.164083ms)
ℹ tests 4
ℹ suites 0
ℹ pass 3
ℹ fail 1
ℹ duration_ms 68.665292
...
Restarted at 12/28/2026, 10:15:59 AM
✔ tinh tam tinh nhieu mon (0.398584ms)
✔ ap ma GIAM10 giam 10 phan tram (0.071625ms)
✔ ap ma GIAM50K khong am tien (0.053083ms)
✔ don tu 300000 duoc mien phi ship (0.417708ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ duration_ms 89.381917</div>

<p><em>(Một lần chạy đo trên máy viết bài này: macOS arm64, Node 26.8.1 — mốc giờ và mili-giây trên máy bạn sẽ khác.)</em></p>
<p>Nhìn dòng <code>Restarted at ...</code> rồi ngay dưới cả 4 bài test đều chuyển xanh (<code>ℹ pass 4</code>, <code>ℹ fail 0</code>): ngay khoảnh khắc ta lưu dòng sửa trong <code>src/tinh-tien.mjs</code>, Node tự nhận ra tệp đổi và chạy lại bộ test mà không cần gõ lại lệnh. Khi xong việc, bấm <code>Ctrl+C</code> để dừng chế độ theo dõi (gửi tín hiệu <code>SIGINT</code> — đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Bài 5.3 — Tín hiệu</a>).</p>
<p><strong>Khác nhau giữa Mac và Linux:</strong> <code>--watch</code> dựa vào cơ chế theo dõi tệp của hệ điều hành, macOS và Linux mỗi bên một kiểu. Nếu chạy trong thư mục gắn vào Docker hoặc ổ mạng, đôi khi sự kiện đổi tệp bị sót — vì vậy trước khi commit hãy luôn chạy tay lại một lượt <code>node --test</code> cho chắc ăn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa ba chỗ một lúc rồi mới chạy test.</strong> Giả sử thấy tổng đơn sai, bạn tiện tay sửa luôn công thức trong <code>apMaGiamGia</code>, chỉnh cách làm tròn ở <code>tinhPhiShip</code>, rồi đổi tên trường trả về trong <code>tinhTongDon</code> xong mới gõ <code>node --test</code>. Nếu test vẫn đỏ thì sao? Bạn không biết 1 trong 3 chỗ nào đang sai. Nguy hiểm hơn, nếu test bỗng xanh thì sao? Bạn cũng chẳng biết liệu có chỗ nào sửa thừa hoặc âm thầm làm hỏng một trường hợp biên chưa có test hay không. Nguyên tắc cứng: mỗi lượt chỉ kiểm <strong>một</strong> giả thuyết nhỏ, chạy test thấy kết quả rồi mới đụng sang chỗ tiếp theo.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Commit mà không đọc <code>git diff --staged</code> (góc bảo mật &amp; sự cố thật).</strong> Lúc đang gấp tìm lỗi, lập trình viên rất dễ tạm tắt đoạn kiểm tra quyền, dán cứng một API key để thử nhanh, hoặc trỏ cấu hình test sang dịch vụ thật. Nếu bạn gõ thẳng <code>git add . &amp;&amp; git commit</code> mà không soi <code>git diff --staged</code>, những dòng thử tạm đó chui thẳng vào lịch sử Git — kẻ xấu quét kho mã nguồn công khai có thể gom khoá bí mật trong vài phút, hoặc một dòng tắt kiểm tra quyền mở toang cửa tấn công. Ngay cả chạy cục bộ cũng gây hậu quả thật: ngày 10/10/2026 trên cuongthai.com, chạy test/dev bằng khoá R2 và email thật đã làm rác 98 tệp lên bucket production và bắn hàng chục email bị trả về tới địa chỉ giả, buộc hệ thống phải dựng "hộp cát" lưu trữ và email bắt buộc cho môi trường test. Cách phòng: luôn đọc từng dòng <code>git diff --staged</code> trước khi commit, dùng <code>git add -p</code> gạt bỏ dòng debug tạm, và tách hẳn cấu hình test khỏi dữ liệu thật.</p></div>

<h3>Bảng tra nhanh: muốn làm gì thì gõ gì</h3>
<table>
<thead>
<tr><th>Bạn muốn…</th><th>Lệnh cần gõ</th><th>Giải nghĩa cờ / lưu ý Mac &amp; Linux</th></tr>
</thead>
<tbody>
<tr><td>Chạy cả bộ test Node.js</td><td><code>node --test</code></td><td>Có sẵn trong Node (v22 Linux, v26 macOS); thoát <code>0</code> = xanh, <code>1</code> = đỏ.</td></tr>
<tr><td>Chạy đúng một test theo tên</td><td><code>node --test --test-name-pattern="GIAM10"</code></td><td>Lọc theo tên test; cực nhanh trên dự án lớn.</td></tr>
<tr><td>Truyền cờ lọc qua npm test</td><td><code>npm test -- --test-name-pattern="GIAM10"</code></td><td>Dấu <code>--</code> đứng riêng để npm đẩy cờ phía sau cho lệnh test.</td></tr>
<tr><td>Tự chạy lại test mỗi khi lưu tệp</td><td><code>node --test --watch test/tinh-tien.test.mjs</code></td><td>Bấm <code>Ctrl+C</code> để dừng; chạy tay lại 1 lần trước khi commit.</td></tr>
<tr><td>Chặn bước sau nếu test đỏ</td><td><code>node --test &amp;&amp; git diff --stat</code></td><td><code>&amp;&amp;</code> dừng ngay khi mã thoát khác 0.</td></tr>
<tr><td>Xem nhanh đã sửa mấy tệp/dòng</td><td><code>git diff --stat</code></td><td><code>--stat</code> = statistics (thống kê).</td></tr>
<tr><td>So đổi theo từng từ trên cùng dòng</td><td><code>git diff --word-diff</code></td><td>Hiện <code>[-cũ-]{+mới+}</code>; đặt <code>-P</code> trước <code>diff</code> nếu không muốn mở <code>less</code>: <code>git -P diff --word-diff</code>.</td></tr>
<tr><td>Xem đúng thứ sắp vào commit</td><td><code>git diff --staged</code></td><td>Luôn soi lệnh này trước khi <code>git commit</code>.</td></tr>
<tr><td>Chọn từng mảnh trong cùng tệp</td><td><code>git add -p &lt;tệp&gt;</code></td><td><code>-p</code> = patch; bấm <code>y</code>/<code>n</code>/<code>s</code>/<code>q</code>.</td></tr>
<tr><td>Rút khỏi vùng chuẩn bị, giữ code</td><td><code>git restore --staged &lt;tệp&gt;</code></td><td>An toàn, không xoá sửa đổi trên đĩa.</td></tr>
<tr><td>Bỏ hẳn sửa đổi chưa stage</td><td><code>git restore &lt;tệp&gt;</code></td><td><strong>Mất vĩnh viễn</strong> — luôn xem <code>git diff &lt;tệp&gt;</code> trước!</td></tr>
<tr><td>Cất tạm việc đang làm dở</td><td><code>git stash push -m "ghi chu"</code></td><td>Thêm <code>-u</code> nếu có tệp mới tạo; lấy lại bằng <code>git stash pop</code>.</td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu đi thực tập OJT (ví dụ vào đội backend Node.js hay Spring Boot ở FPT Software), thẻ việc đầu tiên thường là sửa một lỗi nhỏ trong một dự án có hàng trăm tệp. Anh chị trong nhóm không bắt bạn thuộc hết mã nguồn ngay ngày đầu — họ nhìn <em>cách bạn làm việc có kỷ luật không</em>: tái hiện được lỗi bằng đúng một bài test, sửa tối giản đúng chỗ sai, chạy lại cả bộ test xanh, và mở Pull Request với <code>git diff</code> chỉ năm dòng sạch bóng, không lọt dòng <code>console.log</code> nào.</p>
<p>Khi phải ngồi ghép cặp trên máy đồng nghiệp hoặc SSH vào máy chủ thử nghiệm không có chuột, vòng bốn bước này chính là toàn bộ đồ nghề của bạn. Còn khi bị tắc và cần nhắn nhóm chat nhờ đồng nghiệp hỗ trợ, đừng chụp màn hình mờ tịt — hãy gửi gọn đúng ba thứ: (1) lệnh chạy một test bạn vừa gõ, (2) khối <code>actual</code>/<code>expected</code> cùng dòng stack trace đầu tiên của dự án, và (3) đoạn <code>git diff</code> nhỏ bạn đang thử.</p>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Quan sát một trợ lý dòng lệnh như CuongMini CLI hay Claude Code sửa lỗi, bạn sẽ thấy nó đi đúng hệt bốn bước của bài này. Nó đọc thông báo test hỏng, đặt một giả thuyết hẹp, sửa vài dòng mã, chạy đúng một bài test bằng <code>--test-name-pattern</code> để kiểm chứng giả thuyết đó, chạy lại toàn bộ bộ test rồi soi <code>git diff</code> trước khi báo hoàn thành. Nhờ nắm vững vòng này, bạn đọc nhật ký thao tác của AI như một người duyệt code thật sự: hễ thấy AI sửa lan năm tệp không liên quan mà không chạy test, hoặc để sót dòng debug trong <code>git diff</code>, bạn chặn lại được ngay thay vì tin mù quáng vào dòng chữ "đã sửa xong".</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Cơ bản — Bạn vừa gõ <code>git add src/app.js</code>, xong gõ <code>git diff</code> thì màn hình trống trơn. Có phải bạn vừa làm mất code không?</strong><br>
<em>Trả lời mẫu:</em> Không. <code>git diff</code> không kèm cờ chỉ so thư mục làm việc với vùng chuẩn bị (staging area). Khi đã <code>git add</code>, hai bên giống hệt nhau nên kết quả trống. Muốn xem phần sắp commit thì gõ <code>git diff --staged</code> (hoặc <code>--cached</code>) để so vùng chuẩn bị với commit cuối (<code>HEAD</code>).<br>
<em>Câu hỏi đào sâu:</em> Làm sao rút tệp đó khỏi vùng chuẩn bị mà không làm mất sửa đổi trên đĩa? (Dùng <code>git restore --staged src/app.js</code>.)</li>
<li><strong>Trung cấp — Trong cùng một tệp bạn vừa sửa xong một lỗi thật, vừa thêm ba dòng <code>console.log</code> debug. Chỉ dùng terminal, bạn làm thế nào để chỉ commit phần sửa lỗi?</strong><br>
<em>Trả lời mẫu:</em> Gõ <code>git add -p &lt;tệp&gt;</code>, bấm <code>y</code> ở mảnh sửa lỗi (bấm <code>s</code> tách nhỏ nếu bị gộp chung) và <code>n</code> ở các mảnh debug, kiểm lại bằng <code>git diff --staged</code> rồi commit; cuối cùng bỏ các dòng debug còn lại bằng <code>git restore &lt;tệp&gt;</code>.<br>
<em>Câu hỏi đào sâu:</em> Nếu đó không phải rác debug mà là một thử nghiệm đang làm dở cần giữ lại để chuyển sang nhánh sửa lỗi gấp thì làm sao? (Dùng <code>git stash push -u -m "..."</code> để cất cả tệp mới tạo.)</li>
<li><strong>Tình huống — Một script CI viết <code>npm test; ./deploy.sh</code> và đã đẩy code lỗi lên máy chủ dù hai unit test bị đỏ. Vì sao và sửa thế nào?</strong><br>
<em>Trả lời mẫu:</em> Dấu chấm phẩy <code>;</code> luôn chạy lệnh sau bất kể lệnh trước thành công hay thất bại; dù <code>npm test</code> thoát với mã <code>1</code>, shell vẫn chạy tiếp <code>./deploy.sh</code>. Phải đổi <code>;</code> thành <code>&amp;&amp;</code> (hoặc bật <code>set -e</code> trong script) để chuỗi dừng ngay khi test trả mã thoát khác 0.<br>
<em>Câu hỏi đào sâu:</em> Muốn truyền cờ <code>--test-name-pattern</code> xuyên qua <code>npm test</code> thì viết cú pháp thế nào? (Đặt dấu <code>--</code> đứng riêng ở giữa: <code>npm test -- --test-name-pattern="..."</code>.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Nếu bạn đã gõ theo bài ở trên thì cất bản đó sang bên trước: <code>mv ~/thu-linux/gio-hang-3 ~/thu-linux/gio-hang-3-cu</code>. Sau đó chạy đoạn lệnh khởi tạo ở đầu bài để dựng <code>~/thu-linux/gio-hang-3</code>, sau đó chạy <code>node --test</code> và xác nhận 3 test xanh, 1 test đỏ (<code>GIAM10</code>).</li>
<li>Lọc chạy đúng một test bằng <code>npm test -- --test-name-pattern="GIAM10"</code>, đọc khối <code>actual</code>/<code>expected</code>, sửa đúng một dòng trong <code>src/tinh-tien.mjs</code>, kiểm lại bằng <code>node --test &amp;&amp; git diff --word-diff</code>, rồi chốt một commit rõ nghĩa.</li>
<li>Thêm hai sửa đổi tách biệt vào <code>src/tinh-tien.mjs</code>: thêm mã <code>GIAM20</code> (giảm 20%, làm tròn bằng <code>Math.round</code>) trong <code>apMaGiamGia</code> VÀ một dòng <code>console.log('debug')</code> tạm ở cuối <code>tinhTongDon</code>. Đồng thời viết thêm một bài test cho <code>GIAM20</code> trong <code>test/tinh-tien.test.mjs</code>.</li>
<li>Dùng <code>git add -p src/tinh-tien.mjs</code> để chỉ chọn mảnh <code>GIAM20</code> (bấm <code>y</code> cho mảnh 1, <code>n</code> cho mảnh debug). Kiểm lại bằng <code>git diff --staged</code>, bỏ dòng <code>console.log</code> còn lại bằng <code>git restore src/tinh-tien.mjs</code>, rồi <code>git add test/tinh-tien.test.mjs</code>, chạy <code>node --test</code> xác nhận cả 5 test đều xanh và <code>git commit</code> gọn tính năng <code>GIAM20</code>.</li>
<li>Trên cây làm việc sạch đó, thử một thay đổi nhỏ trong <code>src/tinh-tien.mjs</code> (ví dụ đổi mốc miễn phí ship), cất tạm bằng <code>git stash push -m "thu phi ship"</code>, kiểm tra <code>git status -s</code> đã sạch, soi lại bằng <code>git stash show -p</code>, rồi lấy ra bằng <code>git stash pop</code> và bỏ riêng thử nghiệm đó bằng <code>git restore src/tinh-tien.mjs</code> (mã <code>GIAM20</code> đã commit vẫn an toàn).</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test &amp;&amp; git status -s</code> in ra <code>pass 5</code>, <code>fail 0</code> và không còn tệp chưa commit; <code>git log --oneline -3</code> có đúng 3 commit ngắn gọn; và <code>git show HEAD</code> không chứa bất kỳ dòng <code>console.log</code> nào.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Working loop (vòng làm việc)</span><span class="v">Chu trình bốn bước ngắn: sửa nhỏ một chỗ, chạy test, đọc lỗi, xem diff rồi mới commit hoặc lùi lại.</span></div>
<div class="kv"><span class="k">Expected / Actual (mong đợi / thực tế)</span><span class="v">Trong thông báo test hỏng, <code>expected</code> là kết quả test đòi hỏi còn <code>actual</code> là giá trị chương trình thật sự trả về.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Số nguyên lệnh trả về khi kết thúc (<code>0</code> = thành công, khác <code>0</code> = thất bại), làm chốt chặn khi ghép bằng <code>&amp;&amp;</code>.</span></div>
<div class="kv"><span class="k">Hunk (mảnh thay đổi)</span><span class="v">Một cụm dòng đổi liền nhau trong <code>git diff</code>, mở đầu bằng tiêu đề <code>@@ -cũ +mới @@</code>.</span></div>
<div class="kv"><span class="k">Staging area / Index (vùng chuẩn bị)</span><span class="v">Phòng chờ chứa các thay đổi đã chọn qua <code>git add</code> / <code>git add -p</code> sắp vào commit tiếp theo; xem bằng <code>git diff --staged</code>.</span></div>
<div class="kv"><span class="k">git restore (khôi phục tệp)</span><span class="v">Với <code>--staged</code> thì rút an toàn khỏi vùng chuẩn bị; không có <code>--staged</code> thì xoá vĩnh viễn sửa đổi nháp trên đĩa.</span></div>
<div class="kv"><span class="k">git stash (cất tạm vào ngăn kéo)</span><span class="v">Cất phần việc chưa commit để có cây làm việc sạch, rồi lấy lại sau bằng <code>pop</code> hoặc <code>apply</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn sửa từng mảnh nhỏ một nguyên nhân để mỗi lần chạy test đều cho biết chính xác dòng nào vừa chữa được hay làm hỏng.</li>
<li>Chạy cả bộ một lần để biết hiện trạng, lọc đúng một test bằng <code>--test-name-pattern</code> (hoặc <code>npm test -- ...</code>) lúc sửa, rồi chạy lại cả bộ trước khi commit.</li>
<li>Đọc báo lỗi test theo thứ tự: tên test, <code>actual</code> so với <code>expected</code>, rồi dòng stack trace đầu tiên thuộc tệp của mình.</li>
<li>Dùng <code>&amp;&amp;</code> để mã thoát khác 0 tự chặn bước tiếp theo, và dùng <code>node --test --watch</code> khi cần sửa–chạy liên tục.</li>
<li>Luôn đọc <code>git diff</code> và <code>git diff --staged</code> trước khi commit; dùng <code>git add -p</code> để không lọt dòng debug hay sửa đổi lạc đề vào lịch sử Git.</li>
<li>Lùi lại có chủ đích: <code>git restore --staged</code> giữ code, <code>git restore &lt;tệp&gt;</code> xoá hẳn phần chưa stage (xem <code>git diff</code> trước!), còn <code>git stash</code> cất tạm việc dang dở an toàn.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Test runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về <code>node --test</code>, cờ <code>--test-name-pattern</code>, chế độ <code>--watch</code> và các bộ xuất kết quả.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-diff" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Git — git-diff</span><span class="lc-sub">Hướng dẫn chuẩn về định dạng unified diff, <code>--stat</code>, <code>--word-diff</code> và <code>--staged</code>.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-stash" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Git — git-stash</span><span class="lc-sub">Cách dùng đầy đủ <code>push</code>, <code>list</code>, <code>show -p</code>, <code>pop</code>, <code>apply</code> và cờ <code>-u</code> cho tệp mới tạo.</span></span>
</a>
</div>
`,
};
