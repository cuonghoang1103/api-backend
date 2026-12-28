export default {
  title: "19.5 — Reading long output: find the first error, keep and filter the log|||19.5 — Đọc kết quả dài: tìm lỗi đầu tiên, lưu và lọc log",
  slug: "lnx-19-5-ket-qua-dai",
  type: 'LESSON',
  isFreePreview: true,
  description: "Tìm đúng lỗi đầu tiên trong log build/test dài hàng trăm dòng bằng tee giữ mã thoát, rg/grep/sed lấy ngữ cảnh, đọc stack trace Node và Java, tắt màu ANSI, so diff hai lần chạy và gửi báo lỗi gọn sạch không lộ bí mật.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.5 · Working in a real project</span>
<h2>Find the first error, keep the log, and filter out the noise</h2>
<p class="lead">A broken build or test run rarely prints one neat sentence — it dumps hundreds of lines that scroll straight off your screen. This lesson shows you how to save both streams without losing the exit code, jump straight to the first error instead of the noisy last line, read Node.js and Java stack traces, strip ANSI colors, compare two runs with <code>diff</code>, and share a clean, secret-free bug report.</p>

<h3>Why the first error is the root cause</h3>
<p>Picture a row of fifty dominoes. Push domino #1 and all forty-nine behind it crash down in half a second. If you walk into the room afterward and stare only at domino #50 lying on the floor, trying to stand #50 back up fixes nothing — you have to walk back to domino #1 to see what actually knocked the row over.</p>
<p>Long compiler, build, and test logs work the exact same way. A single mistake near the start — one typo in an environment variable, one missing import, one unmigrated database table — causes dozens of downstream tests or modules to crash with secondary errors like <code>Cannot read properties of null</code> or <code>Cannot find symbol</code>. Those downstream lines are <em>symptoms</em>, not causes. Fix the very first real error and fifty red lines often turn green in one shot.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Capture cleanly</span><span class="lz-d">Run with <code>NO_COLOR=1</code>, merge stderr with <code>2&gt;&amp;1</code>, save via <code>tee build.log</code>, and protect the exit code with <code>pipefail</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Jump to error #1</span><span class="lz-d">Use <code>rg -n -m1</code> or <code>grep -n -m1 -iE "error|fail"</code> so you stop at the first failure instead of drowning in 50 cascade lines.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read context &amp; stack</span><span class="lz-d">Pull 10–20 lines around that line number (<code>-B/-A</code> or <code>sed -n</code>) and spot your own source file (or the bottom <code>Caused by:</code> in Java).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compare or share</span><span class="lz-d">Strip timestamps and <code>diff -u</code> against a passing run, or redact secrets and send a tight 4-part bug report.</span></div>
</div>

<p>The sample is still the shopping cart from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1 — Walking into an unfamiliar project</a>, in a folder of its own. Run the setup snippet below (on zsh, type <code>setopt interactivecomments</code> first) to create a self-contained copy in <code>~/thu-linux/gio-hang-5</code> with a check script that prints 120 passing checks, hits one real config bug, and then triggers 12 cascading failures — zero <code>npm install</code> needed. On Windows, run these commands in Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3 — Windows: WSL2, Git Bash, and CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Create a sample project in ~/thu-linux/gio-hang-5 that produces a 141-line failing log</span>
mkdir -p ~/thu-linux/gio-hang-5/src ~/thu-linux/gio-hang-5/scripts
cd ~/thu-linux/gio-hang-5

cat &gt; src/config.mjs &lt;&lt;'EOF'
export function docCauHinh() {
  const raw = process.env.SHIPPING_FREE_FROM ?? '300000d';
  const freeShipFrom = Number(raw);
  if (Number.isNaN(freeShipFrom)) {
    throw new Error(&#96;Cau hinh SHIPPING_FREE_FROM="&#36;{raw}" khong phai so hop le (src/config.mjs:5)&#96;);
  }
  return { freeShipFrom, phiShipMacDinh: 30000 };
}
EOF

cat &gt; scripts/kiem-tra.mjs &lt;&lt;'EOF'
import { docCauHinh } from '../src/config.mjs';

for (let i = 1; i &lt;= 120; i++) {
  const num = String(i).padStart(3, '0');
  console.log(&#96;[check &#36;{num}/120] OK kiem tra dinh dang muc hang #&#36;{num}&#96;);
}

console.log('[step 121] Khoi tao du lieu gio hang mau...');
console.log('[step 122] Doc cau hinh tu bien moi truong SHIPPING_FREE_FROM...');

let cfg = null;
let passCount = 120;
let failCount = 0;
try {
  cfg = docCauHinh();
} catch (err) {
  failCount++;
  console.error(&#96;ERROR [config] &#36;{err.message}&#96;);
  console.error('  -&gt; Giu cfg = null va chay tiep bo kiem tra tinh tien');
}

const caKiemTra = [
  'don 100k tinh phi ship',
  'don 299k tinh phi ship',
  'don 300k mien phi ship',
  'don 500k mien phi ship',
  'ap ma GIAM10 truoc khi tinh ship',
  'ap ma GIAM50K khong am tien',
  'gio hang rong tra tong 0',
  'cap nhat so luong tang phi',
  'xoa san pham tinh lai tong',
  'tach don theo kho',
  'xuat hoa don VAT 8%',
  'kiem tra tong thanh toan cuoi',
];

for (const ten of caKiemTra) {
  try {
    const phi = 350000 &gt;= cfg.freeShipFrom ? 0 : cfg.phiShipMacDinh;
    passCount++;
    console.log(&#96;PASS &#36;{ten} (phi=&#36;{phi})&#96;);
  } catch (err) {
    failCount++;
    console.error(&#96;FAIL &#36;{ten}: &#36;{err.name}: &#36;{err.message}&#96;);
  }
}

console.log('--------------------------------------------------');
console.log(&#96;TONG KET: &#36;{passCount} pass, &#36;{failCount} fail&#96;);
if (failCount &gt; 0) {
  console.log('Build ket thuc voi loi (ma thoat 1).');
  console.log('Xem chi tiet phia tren de tim nguyen nhan.');
  console.error("npm error Lifecycle script 'check' failed with status 1");
} else {
  console.log('Build xanh (ma thoat 0).');
}
process.exit(failCount ? 1 : 0);
EOF</code></pre>

<p>Look at what happens if you run that script and only glance at the last 6 lines left visible at the bottom of your terminal:</p>

<pre><code class="language-bash"><span class="tok-comment"># Run once, save build.log, and look only at the bottom 6 lines</span>
NO_COLOR=1 node scripts/kiem-tra.mjs &gt; build.log 2&gt;&amp;1
wc -l build.log
tail -n 6 build.log</code></pre>
<div class="out">     141 build.log
FAIL kiem tra tong thanh toan cuoi: TypeError: Cannot read properties of null (reading 'freeShipFrom')
--------------------------------------------------
TONG KET: 120 pass, 13 fail
Build ket thuc voi loi (ma thoat 1).
Xem chi tiet phia tren de tim nguyen nhan.
npm error Lifecycle script 'check' failed with status 1</div>

<p>Those last six lines tell you almost nothing useful: <code>npm error Lifecycle script 'check' failed with status 1</code> only says "something failed", and the last test complains that <code>cfg</code> is <code>null</code> without saying <em>why</em> <code>cfg</code> became <code>null</code>. The real culprit — a stray letter <code>d</code> in <code>SHIPPING_FREE_FROM="300000d"</code> — is sitting 18 lines higher up.</p>

<h3>Save both streams with tee without losing the exit code</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Lesson 3.1 — Three streams, and every way to redirect them</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">Lesson 3.2 — Pipes: two programs, running at the same time</a>: <code>2&gt;&amp;1</code> merges standard error into standard output, <code>tee</code> splits one stream to both your screen and a file, and a pipeline defaults to reporting only the last command's exit status. We will not repeat file-descriptor tables or kernel buffers here; instead we apply them directly to keeping build/test logs without fooling your shell or CI into thinking a broken build passed.</p></div>

<p>When a build takes two minutes, redirecting purely to a file (<code>&gt; build.log 2&gt;&amp;1</code>) leaves your terminal blank so you cannot tell whether it is still making progress or hung. Piping through <code>tee</code> (named after a T-shaped water pipe fitting that splits one flow into two) lets you watch output live <em>and</em> keep a complete file to search afterward:</p>

<pre><code class="language-bash"><span class="tok-comment"># Watch output live AND save both stdout and stderr to build.log</span>
<span class="tok-comment"># DANGER without pipefail: $? becomes tee's exit code (0), hiding the failure!</span>
NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log
echo "ma_thoat_mac_dinh=$?"</code></pre>
<div class="out">[check 001/120] OK kiem tra dinh dang muc hang #001
…
npm error Lifecycle script 'check' failed with status 1
ma_thoat_mac_dinh=0</div>

<p>Look closely at <code>ma_thoat_mac_dinh=0</code>! Even though <code>node scripts/kiem-tra.mjs</code> exited with <code>1</code>, <code>tee build.log</code> successfully wrote the file and exited with <code>0</code>. Because a pipeline reports the <em>rightmost</em> command's status by default, your shell — and any CI step or <code>&amp;&amp; deploy.sh</code> chained after it — now believes the broken build succeeded!</p>
<p>You have two clean ways to keep the true exit code, and you must know the difference between <strong>bash</strong> (Linux default and scripts starting with <code>#!/usr/bin/env bash</code>) and <strong>zsh</strong> (macOS default interactive terminal):</p>
<ul>
<li><strong>Method 1 — Turn on <code>set -o pipefail</code></strong>: works identically in both bash and zsh. With <code>pipefail</code> enabled, the pipeline returns the exit code of the rightmost command that exited nonzero (or <code>0</code> only if <em>every</em> command in the pipe succeeded). Put <code>set -euo pipefail</code> at the top of build/deploy scripts.</li>
<li><strong>Method 2 — Inspect the status array right away</strong>: in <strong>bash</strong>, arrays start at index <code>0</code>, so the first command's exit code is <code>&#36;{PIPESTATUS[0]}</code>. In <strong>zsh</strong>, arrays start at index <code>1</code>, so it is <code>$pipestatus[1]</code> (or <code>&#36;{pipestatus[1]}</code>). Copy the array immediately into a variable because the very next command overwrites it.</li>
</ul>

<p>The first half of this block is for <strong>bash</strong>. On a Mac, type <code>bash</code> first to open it, and <code>exit</code> when you are done; pasted straight into zsh, <code>PIPESTATUS</code> comes out empty. The last two lines need zsh, which Fedora does not install by default, so skip them there.</p>
<pre><code class="language-bash"><span class="tok-comment"># In bash: save PIPESTATUS right away (0-indexed: [0] is node, [1] is tee)</span>
NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log
st=("&#36;{PIPESTATUS[@]}")
echo "PIPESTATUS[0]=&#36;{st[0]} PIPESTATUS[1]=&#36;{st[1]}"

<span class="tok-comment"># In bash: turn on set -o pipefail (inside a subshell here so it stays local)</span>
(
  set -o pipefail
  NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log
  echo "ma_thoat_co_pipefail=$?"
)

<span class="tok-comment"># In zsh (default interactive shell on macOS): pipestatus is 1-indexed!</span>
zsh -c 'NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log; ps=($pipestatus); echo "zsh_mac_dinh=$? | pipestatus[1]=&#36;{ps[1]} pipestatus[2]=&#36;{ps[2]}"'
zsh -c 'set -o pipefail; NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log; echo "zsh_co_pipefail=$?"'</code></pre>
<div class="out">…
PIPESTATUS[0]=1 PIPESTATUS[1]=0
…
ma_thoat_co_pipefail=1
…
zsh_mac_dinh=0 | pipestatus[1]=1 pipestatus[2]=0
…
zsh_co_pipefail=1</div>

<p><em>(Each <code>…</code> omits the 141 live lines <code>tee</code> printed to the screen before each status line. Measured on the Mac this lesson was written on: macOS arm64, GNU bash 3.2.57 and zsh 5.9, Node 26.8.1.)</em></p>
<p><strong>macOS vs Linux note:</strong> always write <code>2&gt;&amp;1 | tee build.log</code> rather than the bash 4+ shorthand <code>|&amp; tee build.log</code>. macOS still ships <code>/bin/bash</code> 3.2, which rejects <code>|&amp;</code> with a syntax error, whereas <code>2&gt;&amp;1 |</code> works identically on macOS bash 3.2, macOS zsh, and Linux bash 5. Need to append instead of overwriting an existing log? Use <code>tee -a build.log</code> (<code>-a</code> = <em>append</em>).</p>

<h3>Find the first error and slice context: rg, grep, and sed</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Lesson 10.3 — Logs: journalctl, /var/log and rotation</a>: long-running server services write to <code>journalctl</code> and <code>/var/log</code>. This lesson focuses on the second kind of log you read every day while coding: <strong>ephemeral build, test, and deploy output</strong> you just saved to a local file like <code>build.log</code>. (For deep grep regex and sed editing syntax, review <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">Lesson 3.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">Lesson 3.5</a>.)</p></div>

<p>Once <code>build.log</code> is on disk, never scroll through 500 lines with your mouse wheel. Ask the shell for the <strong>exact line number of the very first error</strong> using <code>-m1</code> (<code>--max-count=1</code> — stop immediately after the first match):</p>

<table>
<thead>
<tr><th>Flag</th><th>Stands for</th><th>What it does on a long log</th></tr>
</thead>
<tbody>
<tr><td><code>-n</code></td><td><code>--line-number</code></td><td>Prints the exact line number before every match so you can jump straight there with <code>sed</code> or <code>less +123</code>.</td></tr>
<tr><td><code>-m1</code></td><td><code>--max-count=1</code></td><td>Stops at the <strong>first</strong> match instead of flooding your terminal with 50 cascading errors.</td></tr>
<tr><td><code>-i</code></td><td><code>--ignore-case</code></td><td>Matches <code>ERROR</code>, <code>Error</code>, and <code>error</code> without guessing capitalization.</td></tr>
<tr><td><code>-E</code></td><td><code>--extended-regexp</code></td><td>Enables <code>|</code> ("or") in <code>grep</code> so <code>"error|fail"</code> matches either word (not needed in <code>rg</code>, which uses modern regex by default).</td></tr>
<tr><td><code>-B 3</code></td><td><code>--before-context</code></td><td>Shows 3 lines <strong>before</strong> the match — usually the step that triggered the crash.</td></tr>
<tr><td><code>-A 6</code></td><td><code>--after-context</code></td><td>Shows 6 lines <strong>after</strong> the match — usually the explanation or top of the stack trace.</td></tr>
<tr><td><code>-C 5</code></td><td><code>--context</code></td><td>Shorthand for <code>-B 5 -A 5</code> (5 lines above and 5 lines below).</td></tr>
</tbody>
</table>

<p>If <code>rg</code> (ripgrep — introduced in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1</a>) is installed on your machine (for instance on your home Fedora Linux box), it is the fastest option and uses extended regex automatically:</p>

<pre><code class="language-bash"><span class="tok-comment"># With ripgrep (if installed): stop at the first error/fail with line number and context</span>
rg -n -m1 -i "error|fail" build.log
rg -n -m1 -i -B 3 -A 6 "error|fail" build.log</code></pre>
<p>Both commands find the same line 123 as the <code>grep</code> version right below.</p>

<p>When you are on a server or container that only has stock POSIX tools, <code>grep -n -m1 -iE</code> works everywhere on both macOS and Linux. Compare how noisy the full log is (15 lines matching <code>error|fail</code> across 141 lines) against stopping cleanly at match #1:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Check total lines and how many lines mention error or fail</span>
wc -l build.log
grep -c -iE "error|fail" build.log

<span class="tok-comment"># 2. Find ONLY the first error/fail line with its line number</span>
grep -n -m1 -iE "error|fail" build.log

<span class="tok-comment"># 3. Pull 3 lines before (-B 3) and 6 lines after (-A 6) that first error</span>
grep -n -m1 -iE -B 3 -A 6 "error|fail" build.log</code></pre>
<div class="out">     141 build.log
15
123:ERROR [config] Cau hinh SHIPPING_FREE_FROM="300000d" khong phai so hop le (src/config.mjs:5)
120-[check 120/120] OK kiem tra dinh dang muc hang #120
121-[step 121] Khoi tao du lieu gio hang mau...
122-[step 122] Doc cau hinh tu bien moi truong SHIPPING_FREE_FROM...
123:ERROR [config] Cau hinh SHIPPING_FREE_FROM="300000d" khong phai so hop le (src/config.mjs:5)
124-  -&gt; Giu cfg = null va chay tiep bo kiem tra tinh tien
125-FAIL don 100k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
126-FAIL don 299k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
127-FAIL don 300k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
128-FAIL don 500k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
129-FAIL ap ma GIAM10 truoc khi tinh ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')</div>

<p>Look at the punctuation <code>grep</code> prints when context flags are active: line <code>123:</code> has a <strong>colon</strong> (the actual matching line), while context lines <code>120-</code> through <code>129-</code> have a <strong>hyphen</strong>. Within one second you see the whole story: step 122 tried to read <code>SHIPPING_FREE_FROM</code>, line 123 threw because <code>"300000d"</code> is not a valid number, line 124 left <code>cfg = null</code>, and every single <code>FAIL</code> from line 125 onward is just a domino falling because <code>cfg</code> was <code>null</code>.</p>
<p><strong>The first match is not always the first error.</strong> A line such as <code>Tests: 0 failed</code>, or a file named <code>error-page.ts</code>, also contains those words. If the first hit is harmless, drop <code>-m1</code> and read the next few: <code>grep -n -iE "error|fail" build.log | head</code>.</p>
<p>Once you know the error sits at line 123, you can also carve out an exact line range — say lines 120 to 140 — using <code>sed -n '120,140p'</code> (<code>-n</code> = suppress automatic printing of every line; <code>120,140p</code> = <em>print</em> only lines 120 through 140). This is especially handy when you want to inspect or copy a fixed slice around an error:</p>

<pre><code class="language-bash"><span class="tok-comment"># Print strictly lines 120 through 140 of build.log</span>
sed -n '120,140p' build.log</code></pre>
<div class="out">[check 120/120] OK kiem tra dinh dang muc hang #120
[step 121] Khoi tao du lieu gio hang mau...
[step 122] Doc cau hinh tu bien moi truong SHIPPING_FREE_FROM...
ERROR [config] Cau hinh SHIPPING_FREE_FROM="300000d" khong phai so hop le (src/config.mjs:5)
  -&gt; Giu cfg = null va chay tiep bo kiem tra tinh tien
FAIL don 100k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL don 299k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL don 300k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL don 500k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL ap ma GIAM10 truoc khi tinh ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL ap ma GIAM50K khong am tien: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL gio hang rong tra tong 0: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL cap nhat so luong tang phi: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL xoa san pham tinh lai tong: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL tach don theo kho: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL xuat hoa don VAT 8%: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL kiem tra tong thanh toan cuoi: TypeError: Cannot read properties of null (reading 'freeShipFrom')
--------------------------------------------------
TONG KET: 120 pass, 13 fail
Build ket thuc voi loi (ma thoat 1).
Xem chi tiet phia tren de tim nguyen nhan.</div>

<p><em>Tip for giant logs (hundreds of megabytes):</em> add <code>;141q</code> — <code>sed -n '120,140p;141q' huge.log</code> — so <code>sed</code> quits immediately at line 141 instead of scanning the remaining millions of lines. (For multi-gigabyte logs, see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-1-file-lon">Reading Logs A–Z — Lesson 2.1: Reading huge files safely</a>.)</p>

<h3>Reading Node.js and Java stack traces: where is your own code?</h3>
<p>A <strong>stack trace</strong> (the call stack snapshot captured at the instant a program crashes) often looks intimidating because most of its lines belong to Node internals, Express middleware, or Spring Boot proxies — not code you wrote. You do not read a stack trace like a novel from line 1 to line 150. You scan it with two simple rules depending on the runtime:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Node.js (top &rarr; down)</span><span class="lz-v">Read the <strong>error type + message</strong> at the top, then scan downward skipping <code>node:internal/...</code> and <code>node_modules/...</code>. Stop at the <strong>first frame inside your project</strong> (<code>src/...</code> or <code>test/...</code>) and read <code>file:line:column</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Java / Spring (bottom Caused by)</span><span class="lz-v">The top exception is usually an outer wrapper (<code>IllegalStateException</code>, <code>ServletException</code>, <code>BeanCreationException</code>). Jump straight to the <strong>LAST <code>Caused by:</code></strong> block at the bottom — that is the root cause — then find the first <code>at</code> line in your own package (e.g. <code>vn.cuongthai...</code>), skipping <code>java.*</code>, <code>jdk.*</code>, and <code>org.springframework.*</code>.</span></div>
</div>

<p>Let us trigger a real Node.js stack trace right inside <code>~/thu-linux/gio-hang-5</code> by passing a broken JSON string (trailing comma <code>{"tyLe": 0.1,}</code>) through three files: <code>src/app.mjs</code> &rarr; <code>src/don-hang.mjs</code> &rarr; <code>src/tinh-tien.mjs</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Create 3 small Node.js modules with a real JSON parsing crash</span>
cat &gt; src/tinh-tien.mjs &lt;&lt;'EOF'
export function docTyLeGiam(maJson) {
  const data = JSON.parse(maJson);
  return data.tyLe;
}
EOF

cat &gt; src/don-hang.mjs &lt;&lt;'EOF'
import { docTyLeGiam } from './tinh-tien.mjs';

export function tinhDonHang(tamTinh, maJson) {
  const tyLe = docTyLeGiam(maJson);
  return Math.round(tamTinh * (1 - tyLe));
}
EOF

cat &gt; src/app.mjs &lt;&lt;'EOF'
import { tinhDonHang } from './don-hang.mjs';

function xuLyThanhToan() {
  const ketQua = tinhDonHang(200000, '{"tyLe": 0.1,}');
  console.log(ketQua);
}

xuLyThanhToan();
EOF

NO_COLOR=1 node src/app.mjs &gt; node-err.log 2&gt;&amp;1
cat node-err.log</code></pre>
<div class="out">&lt;anonymous_script&gt;:1
{"tyLe": 0.1,}
             ^

SyntaxError: Expected double-quoted property name in JSON at position 13 (line 1 column 14)
    at JSON.parse (&lt;anonymous&gt;)
    at docTyLeGiam (file://gio-hang-5/src/tinh-tien.mjs:2:21)
    at tinhDonHang (file://gio-hang-5/src/don-hang.mjs:4:16)
    at xuLyThanhToan (file://gio-hang-5/src/app.mjs:4:18)
    at file://gio-hang-5/src/app.mjs:8:1
    at ModuleJob.run (node:internal/modules/esm/module_job:569:25)
    at async node:internal/modules/esm/loader:650:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v26.8.1</div>

<p><em>(On your machine, <code>file://gio-hang-5/</code> will show the full path to your <code>~/thu-linux/gio-hang-5/</code> folder.)</em></p>
<p>Read it in three seconds: (1) top message: <code>SyntaxError</code> in JSON at position 13; (2) first frame <code>JSON.parse (&lt;anonymous&gt;)</code> is built into V8, skip it; (3) the very next frame is <strong>your code</strong>: <code>src/tinh-tien.mjs:2:21</code> called by <code>src/don-hang.mjs:4:16</code> called by <code>src/app.mjs:4:18</code>. Ignore the <code>node:internal/...</code> lines below. When a Node stack trace has 40 frames of Express or Prisma wrappers, filter straight to your project folder with <code>grep -nE</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Collapse a noisy Node stack trace down to the error message + your own src/ frames</span>
grep -nE "Error:|gio-hang-5/src/" node-err.log</code></pre>
<div class="out">5:SyntaxError: Expected double-quoted property name in JSON at position 13 (line 1 column 14)
7:    at docTyLeGiam (file://gio-hang-5/src/tinh-tien.mjs:2:21)
8:    at tinhDonHang (file://gio-hang-5/src/don-hang.mjs:4:16)
9:    at xuLyThanhToan (file://gio-hang-5/src/app.mjs:4:18)
10:    at file://gio-hang-5/src/app.mjs:8:1</div>

<p>Now compare that with a real <strong>Java</strong> chained stack trace (the exact pattern you see every day in Spring Boot). When layer A catches an exception from layer B and re-throws a higher-level exception wrapping it, Java prints the outer wrapper at the top and chains every inner exception underneath with <code>Caused by:</code>. (You need a JDK for this block; without one, just read the output.)</p>

<pre><code class="language-bash"><span class="tok-comment"># Create, compile, and run a tiny Java class that throws a 3-layer chained exception</span>
mkdir -p java-demo/vn/cuongthai/giohang
cat &gt; java-demo/vn/cuongthai/giohang/CheckoutApp.java &lt;&lt;'EOF'
package vn.cuongthai.giohang;

public class CheckoutApp {
    static int parseFreeShipThreshold(String raw) {
        return Integer.parseInt(raw);
    }

    static int calculateShipping(int subtotal, String rawThreshold) {
        try {
            int threshold = parseFreeShipThreshold(rawThreshold);
            return subtotal &gt;= threshold ? 0 : 30000;
        } catch (RuntimeException ex) {
            throw new IllegalArgumentException("Khong tinh duoc phi ship cho gio hang", ex);
        }
    }

    static void checkout(String orderId, int subtotal, String rawThreshold) {
        try {
            int fee = calculateShipping(subtotal, rawThreshold);
            System.out.println("Order " + orderId + " fee=" + fee);
        } catch (RuntimeException ex) {
            throw new IllegalStateException("Thanh toan that bai cho don " + orderId, ex);
        }
    }

    public static void main(String[] args) {
        checkout("DH-2026-09", 350000, "300000d");
    }
}
EOF

javac java-demo/vn/cuongthai/giohang/CheckoutApp.java
java -cp java-demo vn.cuongthai.giohang.CheckoutApp &gt; java-err.log 2&gt;&amp;1
cat java-err.log</code></pre>
<div class="out">Exception in thread "main" java.lang.IllegalStateException: Thanh toan that bai cho don DH-2026-09
	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:22)
	at vn.cuongthai.giohang.CheckoutApp.main(CheckoutApp.java:27)
Caused by: java.lang.IllegalArgumentException: Khong tinh duoc phi ship cho gio hang
	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:13)
	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:19)
	... 1 more
Caused by: java.lang.NumberFormatException: For input string: "300000d"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at java.base/java.lang.Integer.parseInt(Integer.java:778)
	at vn.cuongthai.giohang.CheckoutApp.parseFreeShipThreshold(CheckoutApp.java:5)
	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:10)
	... 2 more</div>

<p>Notice the complete reversal compared to reading a build log: the top line (<code>IllegalStateException: Thanh toan that bai</code>) only tells you <em>what failed at the surface</em>. The real root cause sits at the <strong>last <code>Caused by:</code></strong> block: <code>NumberFormatException: For input string: "300000d"</code> triggered at <code>CheckoutApp.java:5</code> (skipping the three <code>java.base/...</code> JDK lines above it). In a real Spring Boot project, there can be 120 lines of <code>org.springframework...</code> between those blocks — collapse them instantly with one <code>grep</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Keep only Exception headers, Caused by lines, and your own Java package</span>
grep -nE "Exception|Caused by:|vn&#92;.cuongthai&#92;.giohang" java-err.log</code></pre>
<div class="out">1:Exception in thread "main" java.lang.IllegalStateException: Thanh toan that bai cho don DH-2026-09
2:	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:22)
3:	at vn.cuongthai.giohang.CheckoutApp.main(CheckoutApp.java:27)
4:Caused by: java.lang.IllegalArgumentException: Khong tinh duoc phi ship cho gio hang
5:	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:13)
6:	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:19)
8:Caused by: java.lang.NumberFormatException: For input string: "300000d"
9:	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
12:	at vn.cuongthai.giohang.CheckoutApp.parseFreeShipThreshold(CheckoutApp.java:5)
13:	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:10)</div>

<p>Want to go deeper into async Node stack traces, source maps, and Spring Boot proxy walls? See <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-1-giai-phau">Debugging Methodically — Lesson 2.1: Stack trace anatomy</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-2-java">Lesson 2.2 (Java)</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-3-javascript">Lesson 2.3 (JavaScript/Node)</a>.</p>

<h3>Strip ANSI colors: NO_COLOR=1 and --no-color</h3>
<p>Colors look great on a live terminal, but they are a hidden landmine inside saved log files. Terminal colors are not magic metadata — they are invisible <strong>ANSI escape sequences</strong> (special byte sequences starting with byte <code>ESC</code> = <code>&#92;x1b</code>, shown by <code>cat -v</code> or plain <code>less</code> as gibberish like <code>^[[31mFAIL^[[39m</code>).</p>
<p>Why does that matter? Because those invisible bytes sit <em>inside</em> the text! If a CI runner or tool forces color (for example via <code>FORCE_COLOR=1</code>), a line that looks like <code>FAIL apMaGiamGia</code> to your eyes actually begins with <code>^[[31m</code>. Searching for lines starting with <code>^FAIL</code> silently returns <strong>zero matches</strong>!</p>

<pre><code class="language-bash"><span class="tok-comment"># Create a tiny Node script using Node's built-in styleText (respects FORCE_COLOR and NO_COLOR)</span>
cat &gt; scripts/in-mau.mjs &lt;&lt;'EOF'
import { styleText } from 'node:util';

console.log(styleText('green', 'PASS') + ' tinhTamTinh (1ms)');
console.log(styleText('red', 'FAIL') + ' apMaGiamGia: expected 180000, got 199990');
console.log(styleText('yellow', 'WARN') + ' dung phi ship mac dinh 30000');
EOF

<span class="tok-comment"># 1. With forced ANSI color: cat -v exposes ^[[31m and grep '^FAIL' finds 0 lines!</span>
FORCE_COLOR=1 node scripts/in-mau.mjs &gt; mau.log
cat -v mau.log
echo -n "grep -c '^FAIL' mau.log =&gt; "
grep -c '^FAIL' mau.log || true

<span class="tok-comment"># 2. Turn color off at the source with NO_COLOR=1</span>
NO_COLOR=1 node scripts/in-mau.mjs &gt; sach.log
cat -v sach.log
echo -n "grep -c '^FAIL' sach.log =&gt; "
grep -c '^FAIL' sach.log || true</code></pre>
<div class="out">^[[32mPASS^[[39m tinhTamTinh (1ms)
^[[31mFAIL^[[39m apMaGiamGia: expected 180000, got 199990
^[[33mWARN^[[39m dung phi ship mac dinh 30000
grep -c '^FAIL' mau.log =&gt; 0
PASS tinhTamTinh (1ms)
FAIL apMaGiamGia: expected 180000, got 199990
WARN dung phi ship mac dinh 30000
grep -c '^FAIL' sach.log =&gt; 1</div>

<p>Whenever you capture a log for filtering or sharing, turn colors off <em>before</em> the command runs:</p>
<ul>
<li><strong>Universal standard</strong>: prefix the command with <code>NO_COLOR=1</code> (supported by Node.js, npm, ripgrep, Jest, Vitest, Docker Compose, and hundreds of modern CLIs).</li>
<li><strong>Tool-specific flags</strong> when a tool ignores <code>NO_COLOR</code>: <code>--no-color</code> (Jest, ESLint, Vite), <code>--color=never</code> (<code>grep</code>, <code>rg</code>, <code>ls</code>, <code>git diff</code>), or <code>mvn -B -Dstyle.color=never</code> for Maven (<code>-B</code> = batch mode, non-interactive).</li>
</ul>
<p>What if a teammate or CI system already handed you a dirty <code>mau.log</code> full of <code>^[[31m</code> codes? Clean it in one command using portable <code>sed</code> (works identically on macOS BSD <code>sed</code>, Linux GNU <code>sed</code>, bash 3.2, and zsh):</p>

<pre><code class="language-bash"><span class="tok-comment"># Strip ANSI color escape codes from an already-saved log file (portable Mac + Linux)</span>
ESC="$(printf '&#92;033')"
sed "s/&#36;{ESC}&#92;[[0-9;]*m//g" mau.log &gt; da-loc.log
cat -v da-loc.log
echo -n "grep -c '^FAIL' da-loc.log =&gt; "
grep -c '^FAIL' da-loc.log || true</code></pre>
<div class="out">PASS tinhTamTinh (1ms)
FAIL apMaGiamGia: expected 180000, got 199990
WARN dung phi ship mac dinh 30000
grep -c '^FAIL' da-loc.log =&gt; 1</div>

<h3>Compare two runs with diff: spot the exact line that changed</h3>
<p>One of the fastest debugging tricks in software engineering is comparison: "This build passed yesterday and failed today — what changed?" or "It works on my Mac and fails on the staging VPS — where do the two logs diverge?" Instead of reading both logs side by side with your eyes, let <code>diff -u</code> (<code>-u</code> = <em>unified format</em>, the exact same <code>-</code>/<code>+</code> layout you saw in <code>git diff</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Lesson 19.3</a>) point straight at the difference.</p>
<p>There is one catch everyone hits the first time: <strong>timestamps</strong> (and PIDs or millisecond timings) differ on every single run, so a raw <code>diff -u</code> marks every line as changed:</p>

<pre><code class="language-bash"><span class="tok-comment"># Create two logs: yesterday (passing) vs today (failing)</span>
cat &gt; run-hom-qua.log &lt;&lt;'EOF'
[2026-12-27 09:00:01] START gio-hang check
[2026-12-27 09:00:01] ENV NODE_ENV=test
[2026-12-27 09:00:01] ENV SHIPPING_FREE_FROM=300000
[2026-12-27 09:00:02] PASS tinhTamTinh
[2026-12-27 09:00:02] PASS apMaGiamGia
[2026-12-27 09:00:02] PASS tinhPhiShip
[2026-12-27 09:00:02] DONE status=0
EOF

cat &gt; run-hom-nay.log &lt;&lt;'EOF'
[2026-12-28 10:15:02] START gio-hang check
[2026-12-28 10:15:02] ENV NODE_ENV=test
[2026-12-28 10:15:02] ENV SHIPPING_FREE_FROM=300000d
[2026-12-28 10:15:03] PASS tinhTamTinh
[2026-12-28 10:15:03] PASS apMaGiamGia
[2026-12-28 10:15:03] FAIL tinhPhiShip: NaN
[2026-12-28 10:15:03] DONE status=1
EOF

<span class="tok-comment"># Raw diff -u: noisy because every timestamp changed</span>
diff -u run-hom-qua.log run-hom-nay.log || true</code></pre>
<div class="out">--- run-hom-qua.log	2026-12-28 10:20:59
+++ run-hom-nay.log	2026-12-28 10:20:59
@@ -1,7 +1,7 @@
-[2026-12-27 09:00:01] START gio-hang check
-[2026-12-27 09:00:01] ENV NODE_ENV=test
-[2026-12-27 09:00:01] ENV SHIPPING_FREE_FROM=300000
-[2026-12-27 09:00:02] PASS tinhTamTinh
-[2026-12-27 09:00:02] PASS apMaGiamGia
-[2026-12-27 09:00:02] PASS tinhPhiShip
-[2026-12-27 09:00:02] DONE status=0
+[2026-12-28 10:15:02] START gio-hang check
+[2026-12-28 10:15:02] ENV NODE_ENV=test
+[2026-12-28 10:15:02] ENV SHIPPING_FREE_FROM=300000d
+[2026-12-28 10:15:03] PASS tinhTamTinh
+[2026-12-28 10:15:03] PASS apMaGiamGia
+[2026-12-28 10:15:03] FAIL tinhPhiShip: NaN
+[2026-12-28 10:15:03] DONE status=1</div>

<p>Now strip the leading <code>[...] </code> timestamp from both files first, and run <code>diff -u</code> again:</p>

<pre><code class="language-bash"><span class="tok-comment"># Normalize timestamps first, then diff -u shows ONLY real behavioral differences</span>
sed -E 's/^&#92;[[^]]+&#92;] //' run-hom-qua.log &gt; hom-qua.norm
sed -E 's/^&#92;[[^]]+&#92;] //' run-hom-nay.log &gt; hom-nay.norm
diff -u hom-qua.norm hom-nay.norm
echo "ma_thoat_diff=$?"</code></pre>
<div class="out">--- hom-qua.norm	2026-12-28 10:20:59
+++ hom-nay.norm	2026-12-28 10:20:59
@@ -1,7 +1,7 @@
 START gio-hang check
 ENV NODE_ENV=test
-ENV SHIPPING_FREE_FROM=300000
+ENV SHIPPING_FREE_FROM=300000d
 PASS tinhTamTinh
 PASS apMaGiamGia
-PASS tinhPhiShip
-DONE status=0
+FAIL tinhPhiShip: NaN
+DONE status=1
ma_thoat_diff=1</div>

<p>Instantly, your eye locks onto <code>-ENV SHIPPING_FREE_FROM=300000</code> vs <code>+ENV SHIPPING_FREE_FROM=300000d</code>. Also note <code>diff</code>'s exit codes: <code>0</code> means the files are identical, <code>1</code> means differences were found (normal — not a crash!), and <code>2</code> means a real error such as a missing file. If you only want a yes/no check without printing lines, pass <code>diff -q</code> (<code>--brief</code>). In bash/zsh you can even skip temporary files with process substitution: <code>diff -u &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' a.log) &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' b.log)</code>.</p>

<h3>Sending an error to someone else: concise, reproducible, and secret-free</h3>
<p>At school or at work, you will often need help from a teammate, a mentor, or a GitHub maintainer. A blurry screenshot of the last five lines — or pasting 2,000 raw lines into Slack — forces the helper to ask three follow-up questions before they can even start. A great error report takes 30 seconds to build and contains exactly four parts:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exact command you ran</div><div class="lz-nsub">Copy the exact command and flags (e.g. <code>NO_COLOR=1 npm run smoke</code>), not "I ran the script".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Environment &amp; versions</div><div class="lz-nsub">One line from <code>uname -sm</code>, <code>node -v</code>, <code>npm -v</code> (or <code>java -version</code>) so they know macOS vs Linux and runtime versions.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">~20 lines around the FIRST error</div><div class="lz-nsub">Plain text (no ANSI color codes) around the first failure plus your own stack frame — never just the last summary line.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Secrets redacted &amp; verified</div><div class="lz-nsub">Replace passwords, <code>Bearer</code> tokens, <code>DATABASE_URL</code> credentials, cookies, and API keys with <code>[REDACTED]</code>, then grep to verify none remain.</div></div></div>
</div>

<p><strong>Security angle — why attackers love raw logs:</strong> automated bots continuously scrape public GitHub issues, Stack Overflow posts, pastebins, and leaked team chats looking for patterns like <code>postgres://user:pass@</code>, <code>Bearer eyJ...</code>, or <code>AKIA...</code>. One careless copy-paste of a debug log can hand an attacker direct database or cloud access within minutes (review <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Lesson 8.3 — Environment variables and secrets</a> for how to keep secrets out of logs in the first place). Always redact and double-check before pasting:</p>

<pre><code class="language-bash"><span class="tok-comment"># Simulate a staging failure log that accidentally contains fake demo secrets</span>
cat &gt; deploy-fail.log &lt;&lt;'EOF'
[10:20:01] INFO Starting gio-hang smoke check...
[10:20:01] INFO NODE_ENV=staging
[10:20:01] INFO DATABASE_URL=postgres://giohang_user:DemoPass_NotReal_99@127.0.0.1:5432/giohang
[10:20:02] INFO Request GET /api/coupons/GIAM10
[10:20:02] INFO Authorization: Bearer demo_jwt_header_payload_signature_fake
[10:20:02] INFO X-Api-Key: demo_key_not_real_88421
[10:20:02] ERROR [db] relation "coupons" does not exist
    at Query.run (gio-hang/src/db.mjs:24:11)
    at timMaGiamGia (gio-hang/src/coupons.mjs:12:18)
[10:20:02] FAIL GET /api/coupons/GIAM10 -&gt; HTTP 500
[10:20:03] FAIL GET /api/cart/checkout -&gt; HTTP 500 (depends on coupons)
[10:20:03] INFO Smoke check finished with 2 failures
EOF

<span class="tok-comment"># 1. Mask DB passwords, Bearer tokens, and API keys with [REDACTED]</span>
sed -E &#92;
  -e 's#(postgres(ql)?://[^:]+:)[^@]+@#&#92;1[REDACTED]@#g' &#92;
  -e 's#(Bearer )[A-Za-z0-9._-]+#&#92;1[REDACTED]#g' &#92;
  -e 's#((X-Api-Key|API_KEY|TOKEN|PASSWORD)[=: ]+)[^[:space:]]+#&#92;1[REDACTED]#gi' &#92;
  deploy-fail.log &gt; deploy-fail-sach.log

<span class="tok-comment"># 2. Verify zero sensitive tokens survived redaction</span>
echo -n "so_dong_lot_bi_mat="
grep -cE "DemoPass_NotReal_99|demo_jwt_header|demo_key_not_real" deploy-fail-sach.log || true

<span class="tok-comment"># 3. Print the clean 4-part bug report</span>
echo "Lenh da go: NO_COLOR=1 npm run smoke 2&gt;&amp;1 | tee deploy-fail.log"
echo "Moi truong: $(uname -sm) | node $(node -v) | npm $(npm -v)"
echo "--- Trich doan quanh loi dau tien (da che bi mat) ---"
grep -n -m1 -iE -B 5 -A 5 "error|fail" deploy-fail-sach.log</code></pre>
<div class="out">so_dong_lot_bi_mat=0
Lenh da go: NO_COLOR=1 npm run smoke 2&gt;&amp;1 | tee deploy-fail.log
Moi truong: Darwin arm64 | node v26.8.1 | npm 11.19.0
--- Trich doan quanh loi dau tien (da che bi mat) ---
2-[10:20:01] INFO NODE_ENV=staging
3-[10:20:01] INFO DATABASE_URL=postgres://giohang_user:[REDACTED]@127.0.0.1:5432/giohang
4-[10:20:02] INFO Request GET /api/coupons/GIAM10
5-[10:20:02] INFO Authorization: Bearer [REDACTED]
6-[10:20:02] INFO X-Api-Key: [REDACTED]
7:[10:20:02] ERROR [db] relation "coupons" does not exist
8-    at Query.run (gio-hang/src/db.mjs:24:11)
9-    at timMaGiamGia (gio-hang/src/coupons.mjs:12:18)
10-[10:20:02] FAIL GET /api/coupons/GIAM10 -&gt; HTTP 500
11-[10:20:03] FAIL GET /api/cart/checkout -&gt; HTTP 500 (depends on coupons)
12-[10:20:03] INFO Smoke check finished with 2 failures</div>

<p>Any senior engineer reading those 12 lines knows the exact root cause in five seconds: the staging database is missing the <code>coupons</code> migration — and zero secrets left your terminal. (Notice also that we used <code>#</code> as the <code>sed</code> delimiter instead of <code>/</code> so <code>postgres://</code> does not need ugly backslashes.)</p>
<p>These patterns only catch the shapes you listed. A cookie, a customer email, or a database password that itself contains <code>@</code> would slip through, so read the excerpt with your own eyes before you send it.</p>

<h3>Two traps that waste half a day</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Reading only the last line of a log.</strong> The last lines of <code>npm</code>, <code>mvn</code>, <code>docker build</code>, or a test suite are almost always generic tombstones (<code>npm error Lifecycle script failed with status 1</code>, <code>BUILD FAILURE</code>, or cascading <code>TypeError: Cannot read properties of null</code>). Spending an hour debugging error #13 while ignoring error #1 is the #1 beginner time sink. Always run <code>grep -n -m1 -iE "error|fail" build.log</code> first; and inside a Java stack trace, check the <strong>bottom-most <code>Caused by:</code></strong> inside that first error.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Piping into tee without pipefail (and pasting unredacted logs).</strong> Writing <code>npm test 2&gt;&amp;1 | tee test.log</code> inside a deploy or CI script without <code>set -o pipefail</code> turns a red test into exit code <code>0</code> — your script happily deploys broken code! Always enable <code>set -o pipefail</code> (or check <code>&#36;{PIPESTATUS[0]}</code> in bash / <code>$pipestatus[1]</code> in zsh). And before pasting any captured log into chat, an issue tracker, or an AI prompt, run a quick redaction pass and check that no <code>Bearer</code> tokens, cookies, or database passwords leaked.</p></div>

<h3>Quick reference: want to do X &rarr; type Y</h3>
<table>
<thead>
<tr><th>When you want to...</th><th>Type this command</th></tr>
</thead>
<tbody>
<tr><td>Watch a build live AND save stdout + stderr safely (bash/zsh)</td><td><code>set -o pipefail; NO_COLOR=1 cmd 2&gt;&amp;1 | tee build.log</code></td></tr>
<tr><td>Read the build's exit code after <code>| tee</code> without <code>pipefail</code></td><td>Bash: <code>&#36;{PIPESTATUS[0]}</code> · Zsh: <code>$pipestatus[1]</code></td></tr>
<tr><td>Find the line number of the FIRST error/fail</td><td><code>rg -n -m1 -i "error|fail" build.log</code> or <code>grep -n -m1 -iE "error|fail" build.log</code></td></tr>
<tr><td>See 3 lines before and 8 lines after the first error</td><td><code>grep -n -m1 -iE -B 3 -A 8 "error|fail" build.log</code></td></tr>
<tr><td>Cut out exact lines 120 to 140 of a log</td><td><code>sed -n '120,140p;141q' build.log</code></td></tr>
<tr><td>Collapse a Java stack trace to root causes + your package</td><td><code>grep -nE "Exception|Caused by:|vn&#92;.cuongthai" err.log</code></td></tr>
<tr><td>Turn off ANSI colors when running a command</td><td><code>NO_COLOR=1 cmd</code> (or <code>--no-color</code> / <code>--color=never</code>)</td></tr>
<tr><td>Strip ANSI color codes from an already-saved file</td><td><code>ESC="$(printf '&#92;033')"; sed "s/&#36;{ESC}&#92;[[0-9;]*m//g" mau.log &gt; sach.log</code></td></tr>
<tr><td>Compare two runs ignoring leading <code>[...]</code> timestamps</td><td><code>diff -u &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' a.log) &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' b.log)</code></td></tr>
<tr><td>Check if a secret string is still inside a log before sharing</td><td><code>grep -iE "password|bearer|api_key|postgres://" share.log | grep -v REDACTED</code></td></tr>
</tbody>
</table>

<h3>How teams do this at work</h3>
<p>In real engineering teams — including your upcoming OJT internship — nobody asks you to memorize every error message. They expect you to isolate the first error cleanly before pinging a senior. When a CI pipeline on GitHub Actions or Jenkins fails with 900 lines of Maven or Next.js output, download the raw log, run <code>grep -n -m1 -iE "error|fail"</code>, slice 20 lines around it, and check whether the error sits in your code or in an upstream dependency. When you paste a clean 4-part summary into Slack, a teammate can point you to the fix in two minutes instead of playing twenty questions.</p>

<div class="note-ct">
<p><strong>Real incidents from cuongthai.com:</strong> on <strong>18/08/2026</strong>, two separate production headaches proved why reading the <em>first</em> error matters. First, a backend Docker image was built using the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine): the build was green and container swap succeeded, yet the API returned <strong>502 for about seven minutes</strong> while the container reboot-looped — the later lines only showed retries and healthcheck failures, whereas the very first startup error immediately pointed to the musl/glibc engine mismatch. On the same day, another deploy died mid-way: the final line only said the build failed, while scrolling up to the first real error revealed <code>no space left on device</code> (VPS disk had dropped to 1.8 GB during a Next.js build). Both fixes came from reading the first failure, not the last summary line.</p>
</div>

<h3>AI agents run this exact same loop</h3>
<p>When a terminal AI agent like CuongMini CLI or Claude Code runs a long build or test command, it should not dump 4,000 lines straight into its context window — that wastes tokens and buries the real clue. A good one runs the exact workflow you just practiced: disable ANSI colors with <code>NO_COLOR=1</code>, save or capture the output, search with <code>rg</code>/<code>grep -n -m1</code> for the first failure, slice ~20–30 lines around that line number, locate the first frame in your project files (or the final <code>Caused by:</code> in Java), and only then open that source file. Knowing this workflow lets you spot immediately if an AI agent gets distracted by a cascading error at the bottom of the log.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>OJT / Fresher — "Our deploy script runs <code>npm test 2&gt;&amp;1 | tee test.log</code> and then deploys if it succeeds, yet it deployed right after a test failed. Why?"</strong><br>
<em>Model answer:</em> Without <code>set -o pipefail</code>, a pipeline returns only the exit status of the rightmost command (<code>tee</code>), which exited <code>0</code> because writing <code>test.log</code> succeeded. Turning on <code>set -o pipefail</code> (or explicitly checking <code>&#36;{PIPESTATUS[0]}</code> in bash) makes the pipeline fail whenever <code>npm test</code> exits nonzero.<br>
<em>Follow-up:</em> How does checking the pipeline array differ between bash and macOS's default zsh, and why must you save it before running <code>echo</code>? (Bash uses 0-indexed <code>&#36;{PIPESTATUS[0]}</code>; zsh uses 1-indexed <code>$pipestatus[1]</code>; any subsequent command — including <code>echo</code> — immediately overwrites the array.)</li>
<li><strong>Junior — "You get a 150-line Java stack trace with three <code>Caused by:</code> blocks, or a Node.js trace full of <code>node:internal/...</code> lines. Where do you look first?"</strong><br>
<em>Model answer:</em> In Node.js, read the top error message and scan downward until the first frame pointing to your own project folder, skipping <code>node:internal/</code> and <code>node_modules/</code>. In Java, jump to the <strong>last</strong> <code>Caused by:</code> block at the bottom (the true root cause under the outer wrapper exceptions) and find the first frame in your own package.<br>
<em>Follow-up:</em> What if there are zero frames from your own package inside the stack trace? (Then the failure happened during framework startup, configuration parsing, dependency mismatch, or reflection before your handler ran — check the message and config/dependencies, not your controller code.)</li>
<li><strong>Mid / DevOps — "A 700-line build log passed yesterday and failed today, has ANSI color codes mixed in, and contains staging environment variables. How do you pinpoint the cause and share it safely in three minutes?"</strong><br>
<em>Model answer:</em> Strip ANSI codes (or re-run with <code>NO_COLOR=1</code>), normalize timestamps/durations with <code>sed</code>, and run <code>diff -u</code> against yesterday's passing log to isolate the exact divergence. Also check the first error via <code>grep -n -m1 -iE -B 3 -A 8 "error|fail"</code>. Before sharing, redact credentials/tokens to <code>[REDACTED]</code>, verify with <code>grep</code> that no secret remains, and send the exact command, environment versions, and ~20 lines around that first error.<br>
<em>Follow-up:</em> Why does a raw <code>diff</code> between two log files usually mark nearly every line as changed? (Because timestamps, process IDs, request IDs, or millisecond durations change on every run — normalizing them first strips the noise.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Scenario:</strong> your teammate ran <code>node scripts/kiem-tra.mjs</code> in <code>~/thu-linux/gio-hang-5</code> and only sent you the message "It says <code>Cannot read properties of null</code> at the end, help!" Reproduce the failure locally, capture a clean log, isolate the root cause, fix it, and prove the difference with <code>diff</code>.</p>
<ol>
<li>Create the sample <code>~/thu-linux/gio-hang-5</code> project from the setup snippet above. Run <code>NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee run-fail.log</code> inside a subshell with <code>set -o pipefail</code> and verify the exit code is <code>1</code> (not <code>0</code>).</li>
<li>Find the exact line number of the first error using <code>grep -n -m1 -iE "error|fail" run-fail.log</code>, then inspect lines <code>120</code> to <code>140</code> with <code>sed -n '120,140p' run-fail.log</code>.</li>
<li>Fix the bug by passing a valid number: run <code>SHIPPING_FREE_FROM=300000 NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee run-ok.log</code> inside a subshell with <code>set -o pipefail</code> and confirm it prints <code>Build xanh (ma thoat 0).</code> with exit code <code>0</code> (you can also fix the default <code>'300000d'</code> &rarr; <code>'300000'</code> in <code>src/config.mjs</code> so running without the env var passes too).</li>
<li>Compare the failing and passing runs with <code>diff -u run-fail.log run-ok.log</code> so you see all 13 cascading failures vanish from a single fix.</li>
<li>Run the Java <code>CheckoutApp</code> example and filter its stack trace down to just <code>Caused by:</code> and <code>vn.cuongthai.giohang</code> lines; then run the <code>sed</code> redaction command on <code>deploy-fail.log</code> and confirm <code>grep -cE "DemoPass|demo_jwt|demo_key"</code> returns <code>0</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>set -o pipefail</code> prints exit code <code>1</code> on <code>run-fail.log</code> and <code>0</code> (with <code>Build xanh (ma thoat 0).</code>) on <code>run-ok.log</code>; <code>grep -n -m1 -iE "error|fail" run-fail.log</code> prints line <code>123</code> pointing to <code>SHIPPING_FREE_FROM="300000d"</code>; <code>diff -u run-fail.log run-ok.log</code> highlights only the lines from <code>123</code> downward; and your redacted log returns <code>0</code> matches on all fake demo secrets.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cascading failure</span><span class="v">Downstream errors triggered purely because an earlier step failed — always fix error #1 first.</span></div>
<div class="kv"><span class="k">tee</span><span class="v">A Unix command that reads stdin and writes the same stream to both stdout (your screen) and one or more files.</span></div>
<div class="kv"><span class="k">pipefail</span><span class="v">A shell option (<code>set -o pipefail</code>) that makes a pipeline return a nonzero exit code if any stage fails, not just the last command.</span></div>
<div class="kv"><span class="k">PIPESTATUS / pipestatus</span><span class="v">Shell array holding every stage's exit code from the last pipeline: 0-indexed <code>&#36;{PIPESTATUS[0]}</code> in bash, 1-indexed <code>$pipestatus[1]</code> in zsh.</span></div>
<div class="kv"><span class="k">Stack trace &amp; Caused by</span><span class="v">Call stack captured on crash; scan top-down for your code in Node.js, and jump to the last <code>Caused by:</code> block in Java.</span></div>
<div class="kv"><span class="k">ANSI escape sequence</span><span class="v">Invisible control bytes (such as <code>^[[31m</code>) used to color terminal text; disable with <code>NO_COLOR=1</code> when saving logs.</span></div>
<div class="kv"><span class="k">Redaction</span><span class="v">Masking passwords, tokens, and API keys with <code>[REDACTED]</code> before sharing logs externally.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always hunt the <strong>first</strong> error in a long build or test log — later failures and the final summary line are usually domino effects.</li>
<li>Save both streams while watching live with <code>2&gt;&amp;1 | tee build.log</code>, and enable <code>set -o pipefail</code> (or inspect bash <code>&#36;{PIPESTATUS[0]}</code> / zsh <code>$pipestatus[1]</code>) so a broken build never exits <code>0</code>.</li>
<li>Jump straight to error #1 with <code>rg -n -m1</code> or <code>grep -n -m1 -iE "error|fail"</code>, then pull surrounding lines using <code>-B/-A</code> or <code>sed -n '120,140p;141q'</code>.</li>
<li>In Node.js stack traces, stop at the first frame inside your own project files; in Java stack traces, jump to the bottom-most <code>Caused by:</code> and then your own package.</li>
<li>Prevent color garbage with <code>NO_COLOR=1</code> or <code>--no-color</code> (or strip it with <code>sed</code>), and strip timestamps before running <code>diff -u</code> between two runs.</li>
<li>Share errors as a tight 4-part package: exact command, environment versions, ~20 lines around the first error, and verified secret redaction — next, <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Lesson 19.6</a> pairs <code>curl</code> with <code>jq</code> to inspect JSON APIs directly from the terminal.</li>
</ul>

<a class="link-card" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Official documentation for pipelines, <code>set -o pipefail</code>, <code>PIPESTATUS</code>, and stream redirection.</span></span>
</a>
<a class="link-card" href="https://github.com/BurntSushi/ripgrep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ripgrep (rg) — Official Repository &amp; Guide</span><span class="lc-sub">Reference for fast log and codebase searching with <code>-n</code>, <code>-m1</code>, <code>-B/-A</code>, and <code>--color=never</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Documentation — Test Runner &amp; Reporters</span><span class="lc-sub">Official guide to Node.js test output formats, exit codes, and clean CLI test execution.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.5 · Làm việc trong dự án thật</span>
<h2>Tìm đúng lỗi đầu tiên, lưu log và lọc sạch phần nhiễu</h2>
<p class="lead">Một lần build hoặc chạy test bị hỏng hiếm khi chỉ in một câu gọn gàng — nó thường tuôn ra hàng trăm dòng trôi tuột khỏi màn hình. Bài này hướng dẫn bạn cách lưu cả hai luồng đầu ra mà không làm mất mã thoát, nhảy thẳng tới lỗi đầu tiên thay vì đọc dòng cuối, đọc dấu vết ngăn xếp (<em>stack trace</em>) Node.js và Java, bỏ màu ANSI, so hai lần chạy bằng <code>diff</code>, và gửi báo lỗi gọn sạch không lộ bí mật.</p>

<h3>Vì sao lỗi đầu tiên mới là nguyên nhân gốc?</h3>
<p>Hãy tưởng tượng một hàng năm mươi quân domino. Bạn đẩy đổ quân số 1, lập tức bốn mươi chín quân phía sau ngã rạp trong nửa giây. Nếu bước vào phòng rồi chỉ nhìn quân số 50 nằm dưới sàn mà loay hoay dựng nó lên thì vô ích — bạn bắt buộc phải đi ngược về quân số 1 để xem thứ gì đã đẩy đổ cả hàng.</p>
<p>Log build, biên dịch và chạy test dài hàng trăm dòng cũng vận hành y hệt như vậy. Chỉ một lỗi nhỏ ngay khúc đầu — gõ nhầm một ký tự trong biến môi trường, thiếu một dòng <code>import</code>, hay quên chạy migration tạo bảng CSDL — sẽ làm hàng chục bài test hoặc mô-đun phía sau sập hàng loạt theo kiểu <strong>lỗi dây chuyền</strong> (<em>cascading failure</em>) với các câu báo như <code>Cannot read properties of null</code> hay <code>Cannot find symbol</code>. Những dòng phía sau chỉ là <em>hệ quả</em>, không phải nguyên nhân. Sửa đúng lỗi thật đầu tiên thì cả năm mươi dòng đỏ thường tự chuyển xanh trong một lượt.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lưu log sạch</span><span class="lz-d">Chạy kèm <code>NO_COLOR=1</code>, gộp luồng lỗi <code>2&gt;&amp;1</code>, lưu qua <code>tee build.log</code> và bật <code>pipefail</code> để giữ đúng mã thoát.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhảy tới lỗi số 1</span><span class="lz-d">Dùng <code>rg -n -m1</code> hoặc <code>grep -n -m1 -iE "error|fail"</code> để dừng ngay ở lỗi đầu tiên thay vì ngập trong 50 lỗi hệ quả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc ngữ cảnh &amp; stack</span><span class="lz-d">Cắt 10–20 dòng quanh số dòng đó (<code>-B/-A</code> hoặc <code>sed -n</code>), tìm đúng dòng mã của mình (hoặc khối <code>Caused by:</code> dưới cùng bên Java).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So diff hoặc gửi lỗi</span><span class="lz-d">Bỏ mốc giờ rồi <code>diff -u</code> với lần chạy xanh hôm qua, hoặc che bí mật rồi gửi gọn 4 phần cho đồng nghiệp.</span></div>
</div>

<p>Dự án mẫu vẫn là giỏ hàng như ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1 — Vào một dự án lạ</a>, nằm trong thư mục riêng. Bạn chạy đoạn lệnh sau (dùng zsh thì gõ <code>setopt interactivecomments</code> trước) để tự tạo bản thực hành hoàn chỉnh trong <code>~/thu-linux/gio-hang-5</code>: một script kiểm tra in ra 120 bước đầu đều xanh, vấp đúng một lỗi cấu hình rồi kéo đổ dây chuyền 12 bài kiểm tra phía sau — không cần <code>npm install</code>. Trên Windows dùng Git Bash hoặc WSL2, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3 — Windows: WSL2, Git Bash, và lỗi CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Tự tạo dự án mẫu ~/thu-linux/gio-hang-5 sinh ra tệp log dài 141 dòng có lỗi dây chuyền</span>
mkdir -p ~/thu-linux/gio-hang-5/src ~/thu-linux/gio-hang-5/scripts
cd ~/thu-linux/gio-hang-5

cat &gt; src/config.mjs &lt;&lt;'EOF'
export function docCauHinh() {
  const raw = process.env.SHIPPING_FREE_FROM ?? '300000d';
  const freeShipFrom = Number(raw);
  if (Number.isNaN(freeShipFrom)) {
    throw new Error(&#96;Cau hinh SHIPPING_FREE_FROM="&#36;{raw}" khong phai so hop le (src/config.mjs:5)&#96;);
  }
  return { freeShipFrom, phiShipMacDinh: 30000 };
}
EOF

cat &gt; scripts/kiem-tra.mjs &lt;&lt;'EOF'
import { docCauHinh } from '../src/config.mjs';

for (let i = 1; i &lt;= 120; i++) {
  const num = String(i).padStart(3, '0');
  console.log(&#96;[check &#36;{num}/120] OK kiem tra dinh dang muc hang #&#36;{num}&#96;);
}

console.log('[step 121] Khoi tao du lieu gio hang mau...');
console.log('[step 122] Doc cau hinh tu bien moi truong SHIPPING_FREE_FROM...');

let cfg = null;
let passCount = 120;
let failCount = 0;
try {
  cfg = docCauHinh();
} catch (err) {
  failCount++;
  console.error(&#96;ERROR [config] &#36;{err.message}&#96;);
  console.error('  -&gt; Giu cfg = null va chay tiep bo kiem tra tinh tien');
}

const caKiemTra = [
  'don 100k tinh phi ship',
  'don 299k tinh phi ship',
  'don 300k mien phi ship',
  'don 500k mien phi ship',
  'ap ma GIAM10 truoc khi tinh ship',
  'ap ma GIAM50K khong am tien',
  'gio hang rong tra tong 0',
  'cap nhat so luong tang phi',
  'xoa san pham tinh lai tong',
  'tach don theo kho',
  'xuat hoa don VAT 8%',
  'kiem tra tong thanh toan cuoi',
];

for (const ten of caKiemTra) {
  try {
    const phi = 350000 &gt;= cfg.freeShipFrom ? 0 : cfg.phiShipMacDinh;
    passCount++;
    console.log(&#96;PASS &#36;{ten} (phi=&#36;{phi})&#96;);
  } catch (err) {
    failCount++;
    console.error(&#96;FAIL &#36;{ten}: &#36;{err.name}: &#36;{err.message}&#96;);
  }
}

console.log('--------------------------------------------------');
console.log(&#96;TONG KET: &#36;{passCount} pass, &#36;{failCount} fail&#96;);
if (failCount &gt; 0) {
  console.log('Build ket thuc voi loi (ma thoat 1).');
  console.log('Xem chi tiet phia tren de tim nguyen nhan.');
  console.error("npm error Lifecycle script 'check' failed with status 1");
} else {
  console.log('Build xanh (ma thoat 0).');
}
process.exit(failCount ? 1 : 0);
EOF</code></pre>

<p>Hãy xem chuyện gì xảy ra nếu bạn chạy script này rồi chỉ liếc 6 dòng cuối cùng còn đọng lại ở đáy cửa sổ terminal:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy thử, lưu build.log, rồi thử chỉ nhìn 6 dòng cuối cùng</span>
NO_COLOR=1 node scripts/kiem-tra.mjs &gt; build.log 2&gt;&amp;1
wc -l build.log
tail -n 6 build.log</code></pre>
<div class="out">     141 build.log
FAIL kiem tra tong thanh toan cuoi: TypeError: Cannot read properties of null (reading 'freeShipFrom')
--------------------------------------------------
TONG KET: 120 pass, 13 fail
Build ket thuc voi loi (ma thoat 1).
Xem chi tiet phia tren de tim nguyen nhan.
npm error Lifecycle script 'check' failed with status 1</div>

<p>Sáu dòng cuối gần như không cho bạn manh mối nào: <code>npm error Lifecycle script 'check' failed with status 1</code> chỉ báo "có lỗi xảy ra", còn dòng test cuối cùng than <code>cfg</code> bị <code>null</code> mà không nói <em>vì sao</em> <code>cfg</code> bị <code>null</code>. Thủ phạm thật sự — dư đúng một chữ <code>d</code> trong <code>SHIPPING_FREE_FROM="300000d"</code> — nằm tít phía trên tận 18 dòng.</p>

<h3>Lưu cả hai luồng bằng tee mà không đánh mất mã thoát</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Bài 3.1 — Ba dòng chuẩn, và mọi cách chuyển hướng chúng</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">Bài 3.2 — Ống dẫn: hai chương trình, chạy cùng một lúc</a>: <code>2&gt;&amp;1</code> gộp luồng lỗi (<em>stderr</em>) vào luồng chuẩn (<em>stdout</em>), <code>tee</code> chẻ một dòng dữ liệu ra cả màn hình lẫn tệp, và ống dẫn mặc định chỉ trả mã thoát (<em>exit code</em>) của lệnh cuối cùng. Ở đây ta không nhắc lại bảng bộ mô tả tệp hay bộ đệm nhân, mà xử lý thẳng vấn đề thực chiến: lưu log build/test dài mà <strong>không làm shell hay CI tưởng nhầm bản build hỏng đã xanh</strong>.</p></div>

<p>Khi một lệnh build chạy mất hai phút, nếu bạn chuyển hướng thẳng vào tệp (<code>&gt; build.log 2&gt;&amp;1</code>) thì màn hình đứng im trắng trơn — không biết máy đang chạy hay đã treo. Dùng ống dẫn nối qua <code>tee</code> (đặt tên theo khớp nối ống nước chữ T chẻ một dòng thành hai nhánh) giúp bạn vừa xem trực tiếp trên màn hình vừa giữ trọn một bản log để tìm lại sau:</p>

<pre><code class="language-bash"><span class="tok-comment"># Vừa xem vừa lưu cả stdout lẫn stderr vào build.log</span>
<span class="tok-comment"># NGUY HIỂM nếu quên pipefail: $? trở thành mã thoát của tee (0), nuốt mất lỗi!</span>
NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log
echo "ma_thoat_mac_dinh=$?"</code></pre>
<div class="out">[check 001/120] OK kiem tra dinh dang muc hang #001
…
npm error Lifecycle script 'check' failed with status 1
ma_thoat_mac_dinh=0</div>

<p>Nhìn kỹ dòng <code>ma_thoat_mac_dinh=0</code>! Dù <code>node scripts/kiem-tra.mjs</code> đã chết với mã thoát <code>1</code>, lệnh <code>tee build.log</code> ở cuối ống vẫn ghi tệp thành công nên trả về <code>0</code>. Vì ống dẫn mặc định chỉ lấy mã thoát của lệnh <em>ngoài cùng bên phải</em>, nên shell — cùng bất kỳ bước CI hoặc lệnh <code>&amp;&amp; deploy.sh</code> nối theo sau — sẽ tưởng bản build hỏng vừa rồi đã chạy xanh!</p>
<p>Có hai cách chuẩn để không bao giờ đánh mất mã thoát, và bạn cần nhớ rõ sự khác nhau giữa <strong>bash</strong> (mặc định trên Linux và mọi script có dòng đầu <code>#!/usr/bin/env bash</code>) với <strong>zsh</strong> (shell gõ tay mặc định trên macOS):</p>
<ul>
<li><strong>Cách 1 — Bật <code>set -o pipefail</code></strong> (<em>pipefail</em> = ống dẫn báo hỏng nếu bất kỳ khâu nào hỏng): chạy giống hệt nhau trên cả bash lẫn zsh. Khi bật lên, ống dẫn trả về mã thoát khác 0 của lệnh hỏng nằm xa nhất bên phải, và chỉ trả <code>0</code> khi <em>tất cả</em> các khâu đều thành công. Trong script build/deploy, đặt <code>set -euo pipefail</code> ngay đầu tệp.</li>
<li><strong>Cách 2 — Đọc mảng mã thoát ngay lập tức</strong>: trong <strong>bash</strong>, mảng đánh số từ <code>0</code> nên mã thoát của lệnh đầu tiên là <code>&#36;{PIPESTATUS[0]}</code>. Trong <strong>zsh</strong>, mảng đánh số từ <code>1</code> nên phải viết <code>$pipestatus[1]</code> (hoặc <code>&#36;{pipestatus[1]}</code>). Phải chép mảng này vào biến ngay lập tức vì chỉ cần chạy thêm một lệnh <code>echo</code> là mảng bị ghi đè mất.</li>
</ul>

<p>Nửa đầu của khối này dành cho <strong>bash</strong>. Trên Mac, bạn gõ <code>bash</code> trước để mở nó, xong thì gõ <code>exit</code>; dán thẳng vào zsh thì <code>PIPESTATUS</code> sẽ rỗng. Hai dòng cuối cần zsh, mà Fedora không cài sẵn zsh, nên trên Fedora bạn bỏ qua hai dòng đó.</p>
<pre><code class="language-bash"><span class="tok-comment"># Trong bash: chép ngay mảng PIPESTATUS (đánh số từ 0: [0] là node, [1] là tee)</span>
NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log
st=("&#36;{PIPESTATUS[@]}")
echo "PIPESTATUS[0]=&#36;{st[0]} PIPESTATUS[1]=&#36;{st[1]}"

<span class="tok-comment"># Trong bash: bật set -o pipefail (đặt trong ngoặc tròn để chỉ tác dụng cục bộ)</span>
(
  set -o pipefail
  NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log
  echo "ma_thoat_co_pipefail=$?"
)

<span class="tok-comment"># Trong zsh (shell gõ tay mặc định trên macOS): pipestatus đánh số từ 1!</span>
zsh -c 'NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log; ps=($pipestatus); echo "zsh_mac_dinh=$? | pipestatus[1]=&#36;{ps[1]} pipestatus[2]=&#36;{ps[2]}"'
zsh -c 'set -o pipefail; NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee build.log; echo "zsh_co_pipefail=$?"'</code></pre>
<div class="out">…
PIPESTATUS[0]=1 PIPESTATUS[1]=0
…
ma_thoat_co_pipefail=1
…
zsh_mac_dinh=0 | pipestatus[1]=1 pipestatus[2]=0
…
zsh_co_pipefail=1</div>

<p><em>(Mỗi dấu <code>…</code> rút gọn 141 dòng log mà <code>tee</code> vừa in trực tiếp ra màn hình trước dòng báo mã thoát. Đo chạy thật trên máy viết bài này: macOS arm64, GNU bash 3.2.57 và zsh 5.9, Node 26.8.1.)</em></p>
<p><strong>Khác biệt Mac và Linux:</strong> luôn viết đầy đủ <code>2&gt;&amp;1 | tee build.log</code> thay vì lối viết tắt <code>|&amp; tee build.log</code> của bash 4+. Trên macOS, <code>/bin/bash</code> vẫn là bản 3.2 nên gặp <code>|&amp;</code> sẽ báo lỗi cú pháp, trong khi <code>2&gt;&amp;1 |</code> chạy chuẩn trên cả bash 3.2 (Mac), zsh (Mac) lẫn bash 5 (Linux). Muốn ghi nối tiếp vào cuối tệp log cũ thay vì ghi đè thì thêm cờ <code>-a</code> (<em>append</em> = nối đuôi): <code>tee -a build.log</code>.</p>

<h3>Tìm đúng lỗi đầu tiên và cắt ngữ cảnh: rg, grep và sed</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Bài 10.3 — Log: journalctl, /var/log và việc xoay vòng</a>: log của các dịch vụ chạy nền dài hạn trên máy chủ nằm ở <code>journalctl</code> và <code>/var/log</code>. Bài 19.5 tập trung vào loại log thứ hai bạn gặp mỗi ngày lúc viết mã: <strong>kết quả build, test hoặc deploy</strong> vừa lưu ra một tệp cục bộ như <code>build.log</code>. (Muốn ôn lại biểu thức chính quy và cú pháp sửa tệp của <code>sed</code>, xem lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">Bài 3.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">Bài 3.5</a>.)</p></div>

<p>Khi đã có <code>build.log</code> trong tay, đừng cuộn chuột dò mắt qua 500 dòng. Hãy bảo máy chỉ ra đúng <strong>số dòng của lỗi đầu tiên</strong> bằng cờ <code>-m1</code> (<em>max-count = 1</em> — dừng ngay sau khi gặp kết quả đầu tiên):</p>

<table>
<thead>
<tr><th>Cờ</th><th>Viết tắt của từ tiếng Anh</th><th>Tác dụng khi đọc log dài</th></tr>
</thead>
<tbody>
<tr><td><code>-n</code></td><td><code>--line-number</code> (số dòng)</td><td>In kèm số dòng trước mỗi kết quả khớp để lát cắt nhanh bằng <code>sed</code> hoặc nhảy thẳng trong <code>less +123</code>.</td></tr>
<tr><td><code>-m1</code></td><td><code>--max-count=1</code> (tối đa 1 kết quả)</td><td>Dừng ngay ở lỗi <strong>đầu tiên</strong>, không xả thêm 50 lỗi hệ quả phía sau.</td></tr>
<tr><td><code>-i</code></td><td><code>--ignore-case</code> (bỏ qua hoa/thường)</td><td>Khớp cả <code>ERROR</code>, <code>Error</code> lẫn <code>error</code> mà không cần đoán cách viết hoa.</td></tr>
<tr><td><code>-E</code></td><td><code>--extended-regexp</code> (regex mở rộng)</td><td>Bật dấu <code>|</code> ("hoặc") trong <code>grep</code> để viết <code>"error|fail"</code> (bên <code>rg</code> đã bật sẵn nên không cần <code>-E</code>).</td></tr>
<tr><td><code>-B 3</code></td><td><code>--before-context</code> (ngữ cảnh trước)</td><td>Hiện thêm 3 dòng <strong>trước</strong> dòng lỗi — thường là bước vừa chạy ngay trước khi sập.</td></tr>
<tr><td><code>-A 6</code></td><td><code>--after-context</code> (ngữ cảnh sau)</td><td>Hiện thêm 6 dòng <strong>sau</strong> dòng lỗi — thường là giải thích chi tiết hoặc đầu stack trace.</td></tr>
<tr><td><code>-C 5</code></td><td><code>--context</code> (ngữ cảnh hai phía)</td><td>Viết gọn của <code>-B 5 -A 5</code> (lấy cả 5 dòng trước lẫn 5 dòng sau).</td></tr>
</tbody>
</table>

<p>Nếu máy bạn đã cài <code>rg</code> (<em>ripgrep</em> — đã làm quen ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1</a>, ví dụ trên máy Linux Fedora ở nhà), nó tìm cực nhanh và hiểu luôn dấu <code>|</code> mà không cần <code>-E</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Dùng ripgrep (khi máy đã cài rg): tìm lỗi đầu tiên kèm số dòng và ngữ cảnh</span>
rg -n -m1 -i "error|fail" build.log
rg -n -m1 -i -B 3 -A 6 "error|fail" build.log</code></pre>
<p>Cả hai lệnh đều tìm ra dòng 123, giống bản <code>grep</code> ngay phía dưới.</p>

<p>Trên mọi máy chủ Linux hay macOS mặc định chưa cài <code>rg</code>, lệnh <code>grep -n -m1 -iE</code> luôn có sẵn. Hãy xem sự khác biệt giữa cả tệp log 141 dòng có tới 15 dòng chứa chữ <code>error</code>/<code>fail</code> với việc dừng ngay ở lỗi số 1:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Đếm tổng số dòng của build.log và số dòng nhắc tới error/fail</span>
wc -l build.log
grep -c -iE "error|fail" build.log

<span class="tok-comment"># 2. Tìm ĐÚNG dòng lỗi đầu tiên kèm số dòng</span>
grep -n -m1 -iE "error|fail" build.log

<span class="tok-comment"># 3. Lấy thêm 3 dòng trước (-B 3) và 6 dòng sau (-A 6) quanh lỗi đầu tiên</span>
grep -n -m1 -iE -B 3 -A 6 "error|fail" build.log</code></pre>
<div class="out">     141 build.log
15
123:ERROR [config] Cau hinh SHIPPING_FREE_FROM="300000d" khong phai so hop le (src/config.mjs:5)
120-[check 120/120] OK kiem tra dinh dang muc hang #120
121-[step 121] Khoi tao du lieu gio hang mau...
122-[step 122] Doc cau hinh tu bien moi truong SHIPPING_FREE_FROM...
123:ERROR [config] Cau hinh SHIPPING_FREE_FROM="300000d" khong phai so hop le (src/config.mjs:5)
124-  -&gt; Giu cfg = null va chay tiep bo kiem tra tinh tien
125-FAIL don 100k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
126-FAIL don 299k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
127-FAIL don 300k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
128-FAIL don 500k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
129-FAIL ap ma GIAM10 truoc khi tinh ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')</div>

<p>Để ý dấu câu mà <code>grep</code> đánh dấu khi dùng cờ ngữ cảnh: dòng <code>123:</code> có dấu <strong>hai chấm</strong> (đúng dòng khớp từ khoá), còn các dòng ngữ cảnh <code>120-</code> tới <code>129-</code> mang dấu <strong>gạch ngang</strong>. Chỉ liếc một giây là rõ toàn bộ câu chuyện: bước 122 đọc biến <code>SHIPPING_FREE_FROM</code>, dòng 123 báo <code>"300000d"</code> không phải số hợp lệ tại <code>src/config.mjs:5</code>, dòng 124 đành giữ <code>cfg = null</code>, và toàn bộ 12 dòng <code>FAIL</code> từ dòng 125 trở xuống chỉ là quân domino đổ theo vì <code>cfg</code> bị <code>null</code>.</p>
<p><strong>Dòng khớp đầu tiên chưa chắc đã là lỗi đầu tiên.</strong> Một dòng như <code>Tests: 0 failed</code>, hay tệp tên <code>error-page.ts</code>, cũng chứa mấy chữ đó. Thấy kết quả đầu vô hại thì bỏ <code>-m1</code> rồi đọc vài dòng kế tiếp: <code>grep -n -iE "error|fail" build.log | head</code>.</p>
<p>Khi đã biết lỗi nằm ở dòng 123, bạn còn có thể cắt chính xác một khúc dòng bất kỳ — chẳng hạn từ dòng 120 đến 140 — bằng <code>sed -n '120,140p'</code> (<code>-n</code> = không tự in tất cả các dòng; <code>120,140p</code> = chỉ <em>print</em> từ dòng 120 tới 140). Cách này rất tiện khi cần soi rộng hơn hoặc trích một đoạn sạch để gửi cho đồng nghiệp:</p>

<pre><code class="language-bash"><span class="tok-comment"># Cắt in đúng từ dòng 120 đến dòng 140 của build.log</span>
sed -n '120,140p' build.log</code></pre>
<div class="out">[check 120/120] OK kiem tra dinh dang muc hang #120
[step 121] Khoi tao du lieu gio hang mau...
[step 122] Doc cau hinh tu bien moi truong SHIPPING_FREE_FROM...
ERROR [config] Cau hinh SHIPPING_FREE_FROM="300000d" khong phai so hop le (src/config.mjs:5)
  -&gt; Giu cfg = null va chay tiep bo kiem tra tinh tien
FAIL don 100k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL don 299k tinh phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL don 300k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL don 500k mien phi ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL ap ma GIAM10 truoc khi tinh ship: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL ap ma GIAM50K khong am tien: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL gio hang rong tra tong 0: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL cap nhat so luong tang phi: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL xoa san pham tinh lai tong: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL tach don theo kho: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL xuat hoa don VAT 8%: TypeError: Cannot read properties of null (reading 'freeShipFrom')
FAIL kiem tra tong thanh toan cuoi: TypeError: Cannot read properties of null (reading 'freeShipFrom')
--------------------------------------------------
TONG KET: 120 pass, 13 fail
Build ket thuc voi loi (ma thoat 1).
Xem chi tiet phia tren de tim nguyen nhan.</div>

<p><em>Mẹo cho tệp log nặng hàng trăm MB:</em> thêm <code>;141q</code> — <code>sed -n '120,140p;141q' huge.log</code> — để <code>sed</code> thoát ngay (<em>quit</em>) ở dòng 141 thay vì đọc nốt hàng triệu dòng phía sau. (Muốn học sâu cách đọc tệp log cỡ gigabyte, xem <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-1-file-lon">Khoá Log từ A đến Z — Bài 2.1: Đọc tệp khổng lồ an toàn</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-2-grep-regex">Bài 2.2: grep và ripgrep cho log</a>.)</p>

<h3>Đọc stack trace Node.js và Java: dòng mã của mình nằm đâu?</h3>
<p>Một <strong>stack trace</strong> (dấu vết ngăn xếp gọi hàm — bức ảnh chụp lại chuỗi hàm đang gọi nhau đúng lúc chương trình sập) thường trông rất đáng sợ vì phần lớn số dòng thuộc ruột của Node.js, thư viện Express hay lớp proxy của Spring Boot, không phải mã bạn viết. Đừng đọc stack trace như đọc tiểu thuyết từ dòng 1 tới dòng 150. Hãy quét theo đúng hai luật tuỳ ngôn ngữ:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Node.js (từ trên xuống)</span><span class="lz-v">Đọc <strong>tên lỗi + thông điệp</strong> ở dòng đầu, rồi quét xuống dưới, bỏ qua mọi dòng <code>node:internal/...</code> và <code>node_modules/...</code>. Dừng ngay ở <strong>dòng đầu tiên trỏ vào thư mục dự án của mình</strong> (<code>src/...</code> hoặc <code>test/...</code>) và đọc <code>tệp:dòng:cột</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Java / Spring (Caused by dưới cùng)</span><span class="lz-v">Ngoại lệ trên cùng thường chỉ là lớp vỏ bọc ngoài (<code>IllegalStateException</code>, <code>ServletException</code>, <code>BeanCreationException</code>). Nhảy thẳng xuống khối <strong><code>Caused by:</code> CUỐI CÙNG</strong> ở đáy — đó mới là nguyên nhân gốc — rồi tìm dòng <code>at</code> đầu tiên thuộc package của bạn (ví dụ <code>vn.cuongthai...</code>), bỏ qua <code>java.*</code>, <code>jdk.*</code> và <code>org.springframework.*</code>.</span></div>
</div>

<p>Hãy tự tạo một stack trace Node.js thật ngay trong <code>~/thu-linux/gio-hang-5</code> bằng cách truyền một chuỗi JSON bị dư dấu phẩy cuối (<code>{"tyLe": 0.1,}</code>) xuyên qua ba tệp: <code>src/app.mjs</code> &rarr; <code>src/don-hang.mjs</code> &rarr; <code>src/tinh-tien.mjs</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo 3 tệp Node.js nhỏ gọi lồng nhau để sinh stack trace thật</span>
cat &gt; src/tinh-tien.mjs &lt;&lt;'EOF'
export function docTyLeGiam(maJson) {
  const data = JSON.parse(maJson);
  return data.tyLe;
}
EOF

cat &gt; src/don-hang.mjs &lt;&lt;'EOF'
import { docTyLeGiam } from './tinh-tien.mjs';

export function tinhDonHang(tamTinh, maJson) {
  const tyLe = docTyLeGiam(maJson);
  return Math.round(tamTinh * (1 - tyLe));
}
EOF

cat &gt; src/app.mjs &lt;&lt;'EOF'
import { tinhDonHang } from './don-hang.mjs';

function xuLyThanhToan() {
  const ketQua = tinhDonHang(200000, '{"tyLe": 0.1,}');
  console.log(ketQua);
}

xuLyThanhToan();
EOF

NO_COLOR=1 node src/app.mjs &gt; node-err.log 2&gt;&amp;1
cat node-err.log</code></pre>
<div class="out">&lt;anonymous_script&gt;:1
{"tyLe": 0.1,}
             ^

SyntaxError: Expected double-quoted property name in JSON at position 13 (line 1 column 14)
    at JSON.parse (&lt;anonymous&gt;)
    at docTyLeGiam (file://gio-hang-5/src/tinh-tien.mjs:2:21)
    at tinhDonHang (file://gio-hang-5/src/don-hang.mjs:4:16)
    at xuLyThanhToan (file://gio-hang-5/src/app.mjs:4:18)
    at file://gio-hang-5/src/app.mjs:8:1
    at ModuleJob.run (node:internal/modules/esm/module_job:569:25)
    at async node:internal/modules/esm/loader:650:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v26.8.1</div>

<p><em>(Trên máy bạn, chỗ <code>file://gio-hang-5/</code> sẽ hiện đường dẫn đầy đủ tới thư mục <code>~/thu-linux/gio-hang-5/</code>.)</em></p>
<p>Đọc trong ba giây: (1) thông điệp trên cùng báo <code>SyntaxError</code> trong chuỗi JSON ở vị trí 13; (2) khung đầu tiên <code>JSON.parse (&lt;anonymous&gt;)</code> là hàm có sẵn của nhân JavaScript V8, bỏ qua; (3) khung kế tiếp chính là <strong>mã của bạn</strong>: <code>src/tinh-tien.mjs:2:21</code> được gọi từ <code>src/don-hang.mjs:4:16</code>, gọi từ <code>src/app.mjs:4:18</code>. Các dòng <code>node:internal/...</code> bên dưới là phần khởi động module của Node, bỏ qua. Khi gặp stack trace Express hay Prisma dài 40 khung, chỉ cần lọc bằng <code>grep -nE</code> để giữ lại đúng tên lỗi và thư mục <code>src/</code> của mình:</p>

<pre><code class="language-bash"><span class="tok-comment"># Gom gọn stack trace Node: chỉ giữ dòng báo lỗi và các khung nằm trong src/ của dự án</span>
grep -nE "Error:|gio-hang-5/src/" node-err.log</code></pre>
<div class="out">5:SyntaxError: Expected double-quoted property name in JSON at position 13 (line 1 column 14)
7:    at docTyLeGiam (file://gio-hang-5/src/tinh-tien.mjs:2:21)
8:    at tinhDonHang (file://gio-hang-5/src/don-hang.mjs:4:16)
9:    at xuLyThanhToan (file://gio-hang-5/src/app.mjs:4:18)
10:    at file://gio-hang-5/src/app.mjs:8:1</div>

<p>Bây giờ hãy so với một stack trace <strong>Java</strong> có chuỗi ngoại lệ lồng nhau — đúng kiểu bạn sẽ gặp suốt trong Spring Boot. Khi tầng ngoài bắt lỗi từ tầng trong rồi bọc vào một ngoại lệ mới để ném tiếp, Java in lớp vỏ ngoài lên trên cùng và nối các nguyên nhân bên trong xuống dưới bằng chữ <code>Caused by:</code> ("Gây ra bởi:"). Khối này cần cài JDK; chưa có thì bạn chỉ cần đọc output.</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo, biên dịch và chạy một lớp Java nhỏ ném ngoại lệ bọc 3 tầng</span>
mkdir -p java-demo/vn/cuongthai/giohang
cat &gt; java-demo/vn/cuongthai/giohang/CheckoutApp.java &lt;&lt;'EOF'
package vn.cuongthai.giohang;

public class CheckoutApp {
    static int parseFreeShipThreshold(String raw) {
        return Integer.parseInt(raw);
    }

    static int calculateShipping(int subtotal, String rawThreshold) {
        try {
            int threshold = parseFreeShipThreshold(rawThreshold);
            return subtotal &gt;= threshold ? 0 : 30000;
        } catch (RuntimeException ex) {
            throw new IllegalArgumentException("Khong tinh duoc phi ship cho gio hang", ex);
        }
    }

    static void checkout(String orderId, int subtotal, String rawThreshold) {
        try {
            int fee = calculateShipping(subtotal, rawThreshold);
            System.out.println("Order " + orderId + " fee=" + fee);
        } catch (RuntimeException ex) {
            throw new IllegalStateException("Thanh toan that bai cho don " + orderId, ex);
        }
    }

    public static void main(String[] args) {
        checkout("DH-2026-09", 350000, "300000d");
    }
}
EOF

javac java-demo/vn/cuongthai/giohang/CheckoutApp.java
java -cp java-demo vn.cuongthai.giohang.CheckoutApp &gt; java-err.log 2&gt;&amp;1
cat java-err.log</code></pre>
<div class="out">Exception in thread "main" java.lang.IllegalStateException: Thanh toan that bai cho don DH-2026-09
	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:22)
	at vn.cuongthai.giohang.CheckoutApp.main(CheckoutApp.java:27)
Caused by: java.lang.IllegalArgumentException: Khong tinh duoc phi ship cho gio hang
	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:13)
	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:19)
	... 1 more
Caused by: java.lang.NumberFormatException: For input string: "300000d"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at java.base/java.lang.Integer.parseInt(Integer.java:778)
	at vn.cuongthai.giohang.CheckoutApp.parseFreeShipThreshold(CheckoutApp.java:5)
	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:10)
	... 2 more</div>

<p>Thấy chiều đọc ngược lại chưa? Dòng trên cùng (<code>IllegalStateException: Thanh toan that bai</code>) chỉ là <em>triệu chứng bề mặt</em>. Thủ phạm gốc nằm ở khối <strong><code>Caused by:</code> cuối cùng</strong>: <code>NumberFormatException: For input string: "300000d"</code>, và bỏ qua ba dòng <code>java.base/...</code> của JDK thì dòng mã đầu tiên của bạn là <code>CheckoutApp.java:5</code>. Trong dự án Spring Boot thật, giữa các khối có thể xen hơn trăm dòng <code>org.springframework...</code> — bạn dọn sạch bức tường chữ đó bằng đúng một lệnh <code>grep</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chỉ giữ tiêu đề Exception, các dòng Caused by: và package của riêng mình</span>
grep -nE "Exception|Caused by:|vn&#92;.cuongthai&#92;.giohang" java-err.log</code></pre>
<div class="out">1:Exception in thread "main" java.lang.IllegalStateException: Thanh toan that bai cho don DH-2026-09
2:	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:22)
3:	at vn.cuongthai.giohang.CheckoutApp.main(CheckoutApp.java:27)
4:Caused by: java.lang.IllegalArgumentException: Khong tinh duoc phi ship cho gio hang
5:	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:13)
6:	at vn.cuongthai.giohang.CheckoutApp.checkout(CheckoutApp.java:19)
8:Caused by: java.lang.NumberFormatException: For input string: "300000d"
9:	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
12:	at vn.cuongthai.giohang.CheckoutApp.parseFreeShipThreshold(CheckoutApp.java:5)
13:	at vn.cuongthai.giohang.CheckoutApp.calculateShipping(CheckoutApp.java:10)</div>

<p>Để học sâu hơn về stack trace bất đồng bộ (<em>async</em>), source map trong Node.js và bức tường proxy của Spring Boot, xem thêm <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-1-giai-phau">Khoá Gỡ lỗi có phương pháp — Bài 2.1: Giải phẫu stack trace</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-2-java">Bài 2.2 (Java)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-3-javascript">Bài 2.3 (JavaScript/Node)</a>.</p>

<h3>Bỏ màu ANSI khi lưu log: NO_COLOR=1 và --no-color</h3>
<p>Chữ xanh chữ đỏ nhìn rất dễ chịu trên terminal trực tiếp, nhưng lại là cái bẫy ẩn bên trong tệp log lưu lại. Màu trên terminal không phải thuộc tính siêu nhiên — nó là các <strong>chuỗi mã điều khiển màu ANSI</strong> (<em>ANSI escape sequence</em>, bắt đầu bằng byte điều khiển <code>ESC</code> = <code>&#92;x1b</code>; khi mở bằng <code>cat -v</code> hay <code>less</code> thường không có <code>-R</code>, chúng hiện thành rác <code>^[[31mFAIL^[[39m</code>).</p>
<p>Vì sao chuyện này nguy hiểm? Vì các byte vô hình đó nằm <em>xen thẳng vào trong chữ</em>! Nếu CI hay công cụ bật ép màu (chẳng hạn biến <code>FORCE_COLOR=1</code>), dòng bạn nhìn bằng mắt thấy bắt đầu bằng <code>FAIL apMaGiamGia</code> thật ra lại bắt đầu bằng <code>^[[31m</code>. Khi bạn gõ <code>grep '^FAIL'</code> (tìm dòng bắt đầu bằng chữ <code>FAIL</code>), kết quả trả về <strong>0 dòng</strong> dù lỗi nằm sờ sờ trước mắt!</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo script Node nhỏ dùng hàm styleText có sẵn (tự nghe theo FORCE_COLOR và NO_COLOR)</span>
cat &gt; scripts/in-mau.mjs &lt;&lt;'EOF'
import { styleText } from 'node:util';

console.log(styleText('green', 'PASS') + ' tinhTamTinh (1ms)');
console.log(styleText('red', 'FAIL') + ' apMaGiamGia: expected 180000, got 199990');
console.log(styleText('yellow', 'WARN') + ' dung phi ship mac dinh 30000');
EOF

<span class="tok-comment"># 1. Khi bị dính mã màu ANSI: cat -v lộ ^[[31m và grep '^FAIL' trả về 0!</span>
FORCE_COLOR=1 node scripts/in-mau.mjs &gt; mau.log
cat -v mau.log
echo -n "grep -c '^FAIL' mau.log =&gt; "
grep -c '^FAIL' mau.log || true

<span class="tok-comment"># 2. Tắt màu ngay từ nguồn bằng NO_COLOR=1</span>
NO_COLOR=1 node scripts/in-mau.mjs &gt; sach.log
cat -v sach.log
echo -n "grep -c '^FAIL' sach.log =&gt; "
grep -c '^FAIL' sach.log || true</code></pre>
<div class="out">^[[32mPASS^[[39m tinhTamTinh (1ms)
^[[31mFAIL^[[39m apMaGiamGia: expected 180000, got 199990
^[[33mWARN^[[39m dung phi ship mac dinh 30000
grep -c '^FAIL' mau.log =&gt; 0
PASS tinhTamTinh (1ms)
FAIL apMaGiamGia: expected 180000, got 199990
WARN dung phi ship mac dinh 30000
grep -c '^FAIL' sach.log =&gt; 1</div>

<p>Mỗi khi lưu log để lọc hoặc chia sẻ, hãy tắt màu <em>ngay từ lúc chạy lệnh</em>:</p>
<ul>
<li><strong>Quy ước chung</strong>: đặt biến <code>NO_COLOR=1</code> ngay trước lệnh (được Node.js, npm, ripgrep, Jest, Vitest, Docker Compose và hàng trăm công cụ CLI hiện đại hỗ trợ).</li>
<li><strong>Cờ riêng của từng công cụ</strong> (nếu công cụ cũ chưa nghe <code>NO_COLOR</code>): <code>--no-color</code> (Jest, ESLint, Vite), <code>--color=never</code> (<code>grep</code>, <code>rg</code>, <code>ls</code>, <code>git diff</code>), hoặc <code>mvn -B -Dstyle.color=never</code> với Maven (<code>-B</code> = <em>batch mode</em>, chế độ chạy không tương tác).</li>
</ul>
<p>Còn nếu đồng nghiệp hoặc máy CI đã lỡ gửi cho bạn một tệp <code>mau.log</code> dính đầy <code>^[[31m</code> thì sao? Gỡ sạch mã màu bằng một lệnh <code>sed</code> chạy được trên cả macOS (BSD <code>sed</code>, bash 3.2, zsh) lẫn Linux (GNU <code>sed</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Gỡ sạch mã màu ANSI từ tệp log đã lưu sẵn (chạy chuẩn trên cả Mac và Linux)</span>
ESC="$(printf '&#92;033')"
sed "s/&#36;{ESC}&#92;[[0-9;]*m//g" mau.log &gt; da-loc.log
cat -v da-loc.log
echo -n "grep -c '^FAIL' da-loc.log =&gt; "
grep -c '^FAIL' da-loc.log || true</code></pre>
<div class="out">PASS tinhTamTinh (1ms)
FAIL apMaGiamGia: expected 180000, got 199990
WARN dung phi ship mac dinh 30000
grep -c '^FAIL' da-loc.log =&gt; 1</div>

<h3>So hai lần chạy bằng diff: tìm đúng dòng vừa đổi</h3>
<p>Một trong những tuyệt chiêu gỡ lỗi nhanh nhất là so sánh: "Hôm qua chạy xanh, hôm nay chạy đỏ — thứ gì vừa thay đổi?" hoặc "Máy Mac mình chạy êm, lên VPS staging lại lỗi — hai bản log tách nhau ở đúng dòng nào?" Thay vì căng mắt dò từng dòng, hãy để <code>diff -u</code> (<code>-u</code> = <em>unified format</em>, định dạng so sánh gộp hiển thị dấu <code>-</code>/<code>+</code> giống hệt <code>git diff</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Bài 19.3</a>) chỉ thẳng chỗ khác.</p>
<p>Chỉ có một rắc rối ai cũng vấp lần đầu: <strong>mốc thời gian</strong> (và PID hay thời lượng mili-giây) khác nhau ở mọi lượt chạy, nên nếu <code>diff -u</code> trực tiếp thì máy báo dòng nào cũng thay đổi:</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo hai tệp log: hôm qua (xanh) và hôm nay (đỏ)</span>
cat &gt; run-hom-qua.log &lt;&lt;'EOF'
[2026-12-27 09:00:01] START gio-hang check
[2026-12-27 09:00:01] ENV NODE_ENV=test
[2026-12-27 09:00:01] ENV SHIPPING_FREE_FROM=300000
[2026-12-27 09:00:02] PASS tinhTamTinh
[2026-12-27 09:00:02] PASS apMaGiamGia
[2026-12-27 09:00:02] PASS tinhPhiShip
[2026-12-27 09:00:02] DONE status=0
EOF

cat &gt; run-hom-nay.log &lt;&lt;'EOF'
[2026-12-28 10:15:02] START gio-hang check
[2026-12-28 10:15:02] ENV NODE_ENV=test
[2026-12-28 10:15:02] ENV SHIPPING_FREE_FROM=300000d
[2026-12-28 10:15:03] PASS tinhTamTinh
[2026-12-28 10:15:03] PASS apMaGiamGia
[2026-12-28 10:15:03] FAIL tinhPhiShip: NaN
[2026-12-28 10:15:03] DONE status=1
EOF

<span class="tok-comment"># So diff -u trực tiếp: toàn bộ 7 dòng đều bị đánh dấu khác vì mốc giờ khác nhau</span>
diff -u run-hom-qua.log run-hom-nay.log || true</code></pre>
<div class="out">--- run-hom-qua.log	2026-12-28 10:20:59
+++ run-hom-nay.log	2026-12-28 10:20:59
@@ -1,7 +1,7 @@
-[2026-12-27 09:00:01] START gio-hang check
-[2026-12-27 09:00:01] ENV NODE_ENV=test
-[2026-12-27 09:00:01] ENV SHIPPING_FREE_FROM=300000
-[2026-12-27 09:00:02] PASS tinhTamTinh
-[2026-12-27 09:00:02] PASS apMaGiamGia
-[2026-12-27 09:00:02] PASS tinhPhiShip
-[2026-12-27 09:00:02] DONE status=0
+[2026-12-28 10:15:02] START gio-hang check
+[2026-12-28 10:15:02] ENV NODE_ENV=test
+[2026-12-28 10:15:02] ENV SHIPPING_FREE_FROM=300000d
+[2026-12-28 10:15:03] PASS tinhTamTinh
+[2026-12-28 10:15:03] PASS apMaGiamGia
+[2026-12-28 10:15:03] FAIL tinhPhiShip: NaN
+[2026-12-28 10:15:03] DONE status=1</div>

<p>Bây giờ ta gọt bỏ đoạn mốc giờ <code>[...] </code> ở đầu mỗi dòng trước rồi mới chạy <code>diff -u</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chuẩn hoá (gọt mốc giờ) trước rồi mới diff -u: chỉ còn đúng những dòng thật sự đổi</span>
sed -E 's/^&#92;[[^]]+&#92;] //' run-hom-qua.log &gt; hom-qua.norm
sed -E 's/^&#92;[[^]]+&#92;] //' run-hom-nay.log &gt; hom-nay.norm
diff -u hom-qua.norm hom-nay.norm
echo "ma_thoat_diff=$?"</code></pre>
<div class="out">--- hom-qua.norm	2026-12-28 10:20:59
+++ hom-nay.norm	2026-12-28 10:20:59
@@ -1,7 +1,7 @@
 START gio-hang check
 ENV NODE_ENV=test
-ENV SHIPPING_FREE_FROM=300000
+ENV SHIPPING_FREE_FROM=300000d
 PASS tinhTamTinh
 PASS apMaGiamGia
-PASS tinhPhiShip
-DONE status=0
+FAIL tinhPhiShip: NaN
+DONE status=1
ma_thoat_diff=1</div>

<p>Đập ngay vào mắt là đúng hai chỗ đổi: <code>-ENV SHIPPING_FREE_FROM=300000</code> thành <code>+ENV SHIPPING_FREE_FROM=300000d</code>, kéo theo <code>tinhPhiShip</code> gãy. Chú ý thêm mã thoát của <code>diff</code>: <code>0</code> là hai tệp giống hệt nhau, <code>1</code> là có khác nhau (bình thường, không phải lệnh lỗi!), còn <code>2</code> mới là lỗi thật như không tìm thấy tệp. Nếu chỉ cần biết "có khác hay không" mà khỏi in chi tiết, dùng <code>diff -q</code> (<em>brief</em> = gọn). Trên bash/zsh bạn còn bỏ qua luôn tệp tạm bằng thay thế tiến trình: <code>diff -u &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' a.log) &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' b.log)</code>.</p>

<h3>Gửi lỗi cho người khác sao cho họ giúp được ngay (và không lộ bí mật)</h3>
<p>Dù làm đồ án nhóm ở trường hay đi thực tập ở công ty, sẽ có lúc bạn cần nhờ đồng nghiệp, mentor hoặc tác giả thư viện xem hộ một lỗi. Gửi một tấm ảnh chụp màn hình mờ tịt 5 dòng cuối — hoặc thả nguyên 2.000 dòng log vào nhóm chat — chỉ làm người giúp phải hỏi vặn lại ba lần trước khi bắt đầu đoán bệnh. Một gói báo lỗi chuẩn chỉnh chỉ mất 30 giây chuẩn bị và luôn đủ đúng 4 phần:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lệnh chính xác đã gõ</div><div class="lz-nsub">Chép nguyên dòng lệnh kèm cờ (ví dụ <code>NO_COLOR=1 npm run smoke</code>), đừng viết chung chung "em chạy script rồi lỗi".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiên bản môi trường</div><div class="lz-nsub">Một dòng từ <code>uname -sm</code>, <code>node -v</code>, <code>npm -v</code> (hoặc <code>java -version</code>) để người đọc biết ngay máy Mac hay Linux và bản runtime nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khoảng 20 dòng quanh lỗi ĐẦU TIÊN</div><div class="lz-nsub">Dạng chữ thuần (đã bỏ mã màu ANSI) quanh lỗi đầu tiên kèm dòng stack trace trỏ vào mã của mình — không chỉ gửi dòng tổng kết cuối.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đã che bí mật và kiểm tra lại</div><div class="lz-nsub">Thay mọi mật khẩu, <code>Bearer</code> token, chuỗi <code>DATABASE_URL</code>, cookie và API key thành <code>[REDACTED]</code>, rồi <code>grep</code> kiểm lại không còn sót.</div></div></div>
</div>

<p><strong>Góc bảo mật — vì sao kẻ xấu săn log dán bừa:</strong> các chương trình quét tự động của kẻ tấn công liên tục lục GitHub Issue công khai, trang dán chữ (pastebin) và cả kênh chat nội bộ bị rò để gom đúng các mẫu như <code>postgres://user:pass@</code>, <code>Bearer eyJ...</code> hay <code>AKIA...</code>. Chỉ một cú dán log bất cẩn là lộ thẳng mật khẩu CSDL hoặc khoá cloud trong vài phút (xem lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Bài 8.3 — Biến môi trường và bí mật</a> để thiết kế ứng dụng không in bí mật ra log ngay từ đầu). Trước khi gửi log cho bất kỳ ai (kể cả dán vào khung chat AI), luôn chạy qua một bước <strong>che bí mật</strong> (<em>redaction</em>) rồi kiểm tra lại:</p>

<pre><code class="language-bash"><span class="tok-comment"># Giả lập một tệp log staging lỡ in kèm chuỗi bí mật mẫu (không phải mật khẩu thật)</span>
cat &gt; deploy-fail.log &lt;&lt;'EOF'
[10:20:01] INFO Starting gio-hang smoke check...
[10:20:01] INFO NODE_ENV=staging
[10:20:01] INFO DATABASE_URL=postgres://giohang_user:DemoPass_NotReal_99@127.0.0.1:5432/giohang
[10:20:02] INFO Request GET /api/coupons/GIAM10
[10:20:02] INFO Authorization: Bearer demo_jwt_header_payload_signature_fake
[10:20:02] INFO X-Api-Key: demo_key_not_real_88421
[10:20:02] ERROR [db] relation "coupons" does not exist
    at Query.run (gio-hang/src/db.mjs:24:11)
    at timMaGiamGia (gio-hang/src/coupons.mjs:12:18)
[10:20:02] FAIL GET /api/coupons/GIAM10 -&gt; HTTP 500
[10:20:03] FAIL GET /api/cart/checkout -&gt; HTTP 500 (depends on coupons)
[10:20:03] INFO Smoke check finished with 2 failures
EOF

<span class="tok-comment"># 1. Che mật khẩu CSDL, Bearer token và API key bằng [REDACTED]</span>
sed -E &#92;
  -e 's#(postgres(ql)?://[^:]+:)[^@]+@#&#92;1[REDACTED]@#g' &#92;
  -e 's#(Bearer )[A-Za-z0-9._-]+#&#92;1[REDACTED]#g' &#92;
  -e 's#((X-Api-Key|API_KEY|TOKEN|PASSWORD)[=: ]+)[^[:space:]]+#&#92;1[REDACTED]#gi' &#92;
  deploy-fail.log &gt; deploy-fail-sach.log

<span class="tok-comment"># 2. Kiểm tra lại xem còn sót chuỗi nhạy cảm nào không</span>
echo -n "so_dong_lot_bi_mat="
grep -cE "DemoPass_NotReal_99|demo_jwt_header|demo_key_not_real" deploy-fail-sach.log || true

<span class="tok-comment"># 3. In gói báo lỗi 4 phần sạch sẽ sẵn sàng gửi đi</span>
echo "Lenh da go: NO_COLOR=1 npm run smoke 2&gt;&amp;1 | tee deploy-fail.log"
echo "Moi truong: $(uname -sm) | node $(node -v) | npm $(npm -v)"
echo "--- Trich doan quanh loi dau tien (da che bi mat) ---"
grep -n -m1 -iE -B 5 -A 5 "error|fail" deploy-fail-sach.log</code></pre>
<div class="out">so_dong_lot_bi_mat=0
Lenh da go: NO_COLOR=1 npm run smoke 2&gt;&amp;1 | tee deploy-fail.log
Moi truong: Darwin arm64 | node v26.8.1 | npm 11.19.0
--- Trich doan quanh loi dau tien (da che bi mat) ---
2-[10:20:01] INFO NODE_ENV=staging
3-[10:20:01] INFO DATABASE_URL=postgres://giohang_user:[REDACTED]@127.0.0.1:5432/giohang
4-[10:20:02] INFO Request GET /api/coupons/GIAM10
5-[10:20:02] INFO Authorization: Bearer [REDACTED]
6-[10:20:02] INFO X-Api-Key: [REDACTED]
7:[10:20:02] ERROR [db] relation "coupons" does not exist
8-    at Query.run (gio-hang/src/db.mjs:24:11)
9-    at timMaGiamGia (gio-hang/src/coupons.mjs:12:18)
10-[10:20:02] FAIL GET /api/coupons/GIAM10 -&gt; HTTP 500
11-[10:20:03] FAIL GET /api/cart/checkout -&gt; HTTP 500 (depends on coupons)
12-[10:20:03] INFO Smoke check finished with 2 failures</div>

<p>Bất kỳ anh chị senior nào đọc 12 dòng này cũng chỉ ra bệnh ngay trong năm giây: môi trường staging chưa chạy migration tạo bảng <code>coupons</code> — và tuyệt đối không một bí mật nào lọt ra ngoài. (Để ý mẹo nhỏ: dùng dấu <code>#</code> làm ký tự ngăn cách cho <code>sed</code> thay cho <code>/</code> để viết <code>postgres://</code> khỏi phải thêm gạch chéo ngược rối mắt.)</p>
<p>Mấy mẫu này chỉ bắt được đúng những dạng bạn đã liệt kê. Cookie, email khách hàng, hay mật khẩu CSDL có chứa sẵn chữ <code>@</code> vẫn lọt, nên hãy tự đọc lại đoạn trích bằng mắt trước khi gửi.</p>

<h3>Hai cái bẫy khiến người mới mất cả buổi</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ đọc dòng cuối cùng của log.</strong> Những dòng cuối của <code>npm</code>, <code>mvn</code>, <code>docker build</code> hay bộ test hầu như chỉ là tờ cáo phó chung chung (<code>npm error Lifecycle script failed with status 1</code>, <code>BUILD FAILURE</code>, hoặc lỗi hệ quả <code>TypeError: Cannot read properties of null</code>). Loay hoay cả tiếng đi chữa lỗi thứ 13 mà bỏ quên lỗi số 1 là cái bẫy tốn thời gian nhất của người mới. Luôn gõ <code>grep -n -m1 -iE "error|fail" build.log</code> trước tiên; còn riêng trong stack trace Java thì đọc khối <strong><code>Caused by:</code> dưới cùng</strong> nằm trong lỗi đầu tiên đó.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nối ống sang tee mà quên pipefail (và dán nguyên log còn bí mật).</strong> Viết <code>npm test 2&gt;&amp;1 | tee test.log</code> trong script deploy hay CI mà không bật <code>set -o pipefail</code> sẽ biến bài test đỏ thành mã thoát <code>0</code> — script hồn nhiên đẩy bản mã hỏng lên máy chủ! Luôn bật <code>set -o pipefail</code> (hoặc kiểm <code>&#36;{PIPESTATUS[0]}</code> ở bash / <code>$pipestatus[1]</code> ở zsh). Và trước khi dán bất kỳ đoạn log nào lên nhóm chat, GitHub Issue hay khung chat AI, nhớ che sạch <code>Bearer</code> token, cookie và mật khẩu CSDL rồi kiểm lại bằng <code>grep</code>.</p></div>

<h3>Bảng tra nhanh: muốn làm gì thì gõ gì</h3>
<table>
<thead>
<tr><th>Muốn làm gì...</th><th>Thì gõ lệnh này</th></tr>
</thead>
<tbody>
<tr><td>Vừa xem trực tiếp vừa lưu cả stdout + stderr không mất mã thoát</td><td><code>set -o pipefail; NO_COLOR=1 lenh 2&gt;&amp;1 | tee build.log</code></td></tr>
<tr><td>Xem mã thoát của lệnh trước <code>| tee</code> khi không bật <code>pipefail</code></td><td>Bash: <code>&#36;{PIPESTATUS[0]}</code> · Zsh: <code>$pipestatus[1]</code></td></tr>
<tr><td>Tìm số dòng của lỗi/fail ĐẦU TIÊN trong log</td><td><code>rg -n -m1 -i "error|fail" build.log</code> hoặc <code>grep -n -m1 -iE "error|fail" build.log</code></td></tr>
<tr><td>Xem 3 dòng trước và 8 dòng sau lỗi đầu tiên</td><td><code>grep -n -m1 -iE -B 3 -A 8 "error|fail" build.log</code></td></tr>
<tr><td>Cắt đúng từ dòng 120 đến dòng 140 của log</td><td><code>sed -n '120,140p;141q' build.log</code></td></tr>
<tr><td>Lọc gọn stack trace Java còn nguyên nhân gốc + package của mình</td><td><code>grep -nE "Exception|Caused by:|vn&#92;.cuongthai" err.log</code></td></tr>
<tr><td>Tắt màu ANSI ngay từ lúc chạy lệnh</td><td><code>NO_COLOR=1 lenh</code> (hoặc <code>--no-color</code> / <code>--color=never</code>)</td></tr>
<tr><td>Gỡ mã màu ANSI khỏi tệp log đã lưu sẵn</td><td><code>ESC="$(printf '&#92;033')"; sed "s/&#36;{ESC}&#92;[[0-9;]*m//g" mau.log &gt; sach.log</code></td></tr>
<tr><td>So hai lần chạy, bỏ qua mốc giờ <code>[...]</code> ở đầu dòng</td><td><code>diff -u &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' a.log) &lt;(sed -E 's/^&#92;[[^]]+&#92;] //' b.log)</code></td></tr>
<tr><td>Kiểm tra lần cuối xem log gửi đi còn sót bí mật không</td><td><code>grep -iE "password|bearer|api_key|postgres://" gui-di.log | grep -v REDACTED</code></td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT ở FPT Software hay làm backend ở bất kỳ công ty nào, không ai bắt bạn thuộc lòng mọi thông báo lỗi. Thứ đồng nghiệp đánh giá cao nhất là bạn tự khoanh được lỗi đầu tiên trước khi nhắn hỏi. Khi một lượt chạy CI trên GitHub Actions hay Jenkins hỏng với 900 dòng log Maven hoặc Next.js, bạn tải tệp log thô về, chạy <code>grep -n -m1 -iE "error|fail"</code>, cắt 20 dòng quanh nó và kiểm xem lỗi thuộc mã dự án hay thư viện ngoài. Gửi lên Slack một gói 4 phần gọn gàng, senior đọc 30 giây là chỉ đúng hướng sửa thay vì phải hỏi lại nửa buổi.</p>

<div class="note-ct">
<p><strong>Sự cố thật trên cuongthai.com:</strong> ngay trong ngày <strong>18/08/2026</strong>, hai sự cố khác nhau đều nhắc cùng một bài học về việc đọc <em>lỗi đầu tiên</em>. Lần thứ nhất, ảnh Docker backend bị dựng bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma lại là bản glibc): bước build xanh, đẩy ảnh xanh, tráo container xanh, nhưng <strong>API chết 502 khoảng bảy phút</strong> do container khởi động lại liên tục — các dòng log phía sau toàn báo thử lại và mất kết nối, còn đúng dòng lỗi đầu tiên lúc container vừa bật lên mới chỉ thẳng sự lệch giữa musl và glibc. Cùng ngày hôm đó, một lần deploy khác chết giữa chừng: dòng cuối chỉ ghi build thất bại, còn kéo lên lỗi đầu tiên mới thấy <code>no space left on device</code> (đĩa VPS tụt xuống còn 1,8 GB giữa lúc build Next.js). Cả hai lần đều giải quyết được nhờ bỏ qua dòng tổng kết cuối mà đọc đúng lỗi đầu tiên.</p>
</div>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Khi một tác nhân AI trên terminal như CuongMini CLI hay Claude Code chạy một lệnh build hay test dài, nó không nên đổ trọn 4.000 dòng log vào cửa sổ ngữ cảnh — vừa tốn token vừa làm loãng manh mối thật. Làm tốt thì nó đi đúng quy trình bạn vừa học: tắt màu bằng <code>NO_COLOR=1</code>, lưu kết quả hoặc lọc bằng <code>rg</code>/<code>grep -n -m1</code> tìm lỗi đầu tiên, cắt 20–30 dòng ngữ cảnh, tìm dòng đầu tiên trỏ vào mã dự án (hoặc <code>Caused by:</code> cuối cùng bên Java) rồi mới mở đúng tệp đó. Hiểu quy trình này giúp bạn kiểm soát được việc AI làm và bắt ngay nếu AI đang sửa nhầm lỗi hệ quả ở cuối log.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức OJT / Fresher — "Script deploy chạy <code>npm test 2&gt;&amp;1 | tee test.log</code> rồi mới deploy nếu thành công, nhưng hôm qua test đỏ mà script vẫn deploy luôn. Tại sao?"</strong><br>
<em>Trả lời mẫu:</em> Khi chưa bật <code>set -o pipefail</code>, ống dẫn chỉ trả mã thoát của lệnh ngoài cùng bên phải là <code>tee</code>; vì <code>tee</code> ghi tệp thành công nên thoát <code>0</code>, làm mất mã thoát khác 0 của <code>npm test</code>. Cách sửa là bật <code>set -o pipefail</code> ở đầu script (hoặc đọc trực tiếp <code>&#36;{PIPESTATUS[0]}</code> trong bash).<br>
<em>Câu hỏi đào sâu:</em> Đọc mảng mã thoát ống dẫn khác nhau thế nào giữa bash và zsh trên macOS, và vì sao phải gán nó sang biến trước khi chạy <code>echo</code>? (Bash đánh số từ 0: <code>&#36;{PIPESTATUS[0]}</code>; zsh đánh số từ 1: <code>$pipestatus[1]</code>; mọi lệnh chạy sau đó kể cả <code>echo</code> sẽ lập tức ghi đè mảng này.)</li>
<li><strong>Mức Junior — "Bạn nhận một stack trace Java dài 150 dòng có ba khối <code>Caused by:</code>, hoặc một stack trace Node.js dày đặc dòng <code>node:internal/...</code>. Bạn đọc từ đâu trước?"</strong><br>
<em>Trả lời mẫu:</em> Với Node.js, đọc tên lỗi và thông điệp ở trên cùng rồi quét xuống tới khung đầu tiên trỏ vào thư mục mã dự án của mình, bỏ qua <code>node:internal/</code> và <code>node_modules/</code>. Với Java, nhảy xuống khối <strong><code>Caused by:</code> cuối cùng</strong> ở đáy (nguyên nhân gốc bên dưới các lớp ngoại lệ bọc ngoài) rồi tìm dòng <code>at</code> đầu tiên thuộc package của dự án.<br>
<em>Câu hỏi đào sâu:</em> Nếu cả stack trace không có dòng nào thuộc package của dự án thì sao? (Lỗi xảy ra ngay lúc framework khởi động, đọc cấu hình, xung đột phiên bản thư viện hoặc proxy trước khi chạy vào mã nghiệp vụ — cần kiểm thông báo lỗi, tệp cấu hình và danh sách phụ thuộc.)</li>
<li><strong>Mức Mid / DevOps — "Một bản build 700 dòng hôm qua xanh hôm nay đỏ, log dính đầy mã màu ANSI và có biến môi trường staging. Trong 3 phút bạn khoanh vùng và gửi lỗi cho team khác thế nào?"</strong><br>
<em>Trả lời mẫu:</em> Chạy lại với <code>NO_COLOR=1</code> (hoặc gỡ mã màu ANSI bằng <code>sed</code>), chuẩn hoá bỏ mốc giờ/thời lượng rồi chạy <code>diff -u</code> với log xanh hôm qua để thấy đúng dòng tách nhánh; đồng thời lọc lỗi đầu tiên bằng <code>grep -n -m1 -iE -B 3 -A 8 "error|fail"</code>. Trước khi gửi, thay mọi mật khẩu/token thành <code>[REDACTED]</code>, <code>grep</code> kiểm không còn sót, rồi gửi đủ 4 phần: lệnh đã gõ, phiên bản môi trường, ~20 dòng quanh lỗi đầu tiên và xác nhận đã che bí mật.<br>
<em>Câu hỏi đào sâu:</em> Vì sao chạy <code>diff</code> thẳng giữa hai tệp log thường báo khác gần như toàn bộ các dòng? (Vì mốc giờ, PID, request ID hoặc thời gian chạy mili-giây thay đổi ở mỗi lượt chạy — phải chuẩn hoá bỏ phần động đó đi trước khi so.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Tình huống:</strong> đồng đội bạn chạy <code>node scripts/kiem-tra.mjs</code> trong <code>~/thu-linux/gio-hang-5</code> rồi chỉ nhắn vỏn vẹn "Cuối log báo <code>Cannot read properties of null</code>, cứu mình với!". Hãy tự tái hiện trên máy mình, lưu log sạch, tìm đúng lỗi đầu tiên, sửa lỗi rồi chứng minh khác biệt bằng <code>diff</code>.</p>
<ol>
<li>Tạo dự án mẫu <code>~/thu-linux/gio-hang-5</code> bằng đoạn lệnh đầu bài. Chạy <code>NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee run-fail.log</code> trong một subshell có bật <code>set -o pipefail</code> và kiểm tra chắc chắn mã thoát là <code>1</code> (không phải <code>0</code>).</li>
<li>Tìm chính xác số dòng của lỗi đầu tiên bằng <code>grep -n -m1 -iE "error|fail" run-fail.log</code>, sau đó cắt riêng đoạn dòng <code>120</code> tới <code>140</code> bằng <code>sed -n '120,140p' run-fail.log</code>.</li>
<li>Sửa lỗi bằng cách truyền giá trị hợp lệ: chạy <code>SHIPPING_FREE_FROM=300000 NO_COLOR=1 node scripts/kiem-tra.mjs 2&gt;&amp;1 | tee run-ok.log</code> trong một subshell có bật <code>set -o pipefail</code> và xác nhận in <code>Build xanh (ma thoat 0).</code> cùng mã thoát <code>0</code> (bạn cũng có thể sửa luôn giá trị mặc định <code>'300000d'</code> &rarr; <code>'300000'</code> trong <code>src/config.mjs</code> để chạy không cần biến môi trường vẫn xanh).</li>
<li>So hai lần chạy đỏ và xanh bằng <code>diff -u run-fail.log run-ok.log</code> để thấy tận mắt toàn bộ 13 lỗi dây chuyền biến mất chỉ sau một sửa nhỏ.</li>
<li>Biên dịch và chạy mẫu Java <code>CheckoutApp</code> rồi lọc stack trace chỉ giữ các dòng <code>Caused by:</code> và <code>vn.cuongthai.giohang</code>; cuối cùng chạy lệnh <code>sed</code> che bí mật trên <code>deploy-fail.log</code> và kiểm tra <code>grep -cE "DemoPass|demo_jwt|demo_key"</code> trả về <code>0</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>set -o pipefail</code> trả mã thoát <code>1</code> ở lần chạy lỗi và <code>0</code> (kèm dòng <code>Build xanh (ma thoat 0).</code>) ở lần chạy xanh <code>run-ok.log</code>; <code>grep -n -m1 -iE "error|fail" run-fail.log</code> chỉ đúng dòng <code>123</code> có <code>SHIPPING_FREE_FROM="300000d"</code>; <code>diff -u run-fail.log run-ok.log</code> chỉ báo khác từ dòng <code>123</code> trở xuống; và tệp log đã che bí mật trả về <code>0</code> kết quả khớp với mọi chuỗi bí mật mẫu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cascading failure (lỗi dây chuyền)</span><span class="v">Hàng loạt lỗi phía sau chỉ nổ ra vì một bước ở đầu đã hỏng — luôn phải sửa lỗi số 1 trước.</span></div>
<div class="kv"><span class="k">tee (lệnh chẻ luồng hình chữ T)</span><span class="v">Lệnh đọc từ đầu vào chuẩn rồi vừa in ra màn hình vừa ghi xuống tệp cùng lúc.</span></div>
<div class="kv"><span class="k">pipefail (báo hỏng cả ống dẫn)</span><span class="v">Tuỳ chọn <code>set -o pipefail</code> giúp ống dẫn trả mã thoát khác 0 nếu bất kỳ lệnh nào trong ống bị hỏng, không chỉ lệnh cuối.</span></div>
<div class="kv"><span class="k">PIPESTATUS / pipestatus (mảng mã thoát ống)</span><span class="v">Mảng lưu mã thoát từng khâu của ống dẫn vừa chạy: bash đánh số từ 0 (<code>&#36;{PIPESTATUS[0]}</code>), zsh đánh số từ 1 (<code>$pipestatus[1]</code>).</span></div>
<div class="kv"><span class="k">Stack trace &amp; Caused by (dấu vết gọi hàm)</span><span class="v">Chuỗi hàm đang gọi nhau lúc chương trình sập; Node.js đọc từ trên xuống tìm mã của mình, Java nhảy xuống khối <code>Caused by:</code> dưới cùng.</span></div>
<div class="kv"><span class="k">ANSI escape sequence (mã màu ANSI)</span><span class="v">Các byte điều khiển vô hình (như <code>^[[31m</code>) tô màu chữ trên terminal; tắt bằng <code>NO_COLOR=1</code> khi lưu log.</span></div>
<div class="kv"><span class="k">Redaction (che bí mật)</span><span class="v">Thay mật khẩu, token và API key bằng <code>[REDACTED]</code> trước khi gửi log ra ngoài.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn tìm <strong>lỗi đầu tiên</strong> trong log build/test dài — các lỗi phía sau và dòng tổng kết cuối thường chỉ là quân domino đổ theo.</li>
<li>Vừa xem vừa lưu cả hai luồng bằng <code>2&gt;&amp;1 | tee build.log</code>, luôn bật <code>set -o pipefail</code> (hoặc đọc bash <code>&#36;{PIPESTATUS[0]}</code> / zsh <code>$pipestatus[1]</code>) để không bao giờ nuốt mất mã thoát lỗi.</li>
<li>Nhảy thẳng tới lỗi số 1 bằng <code>rg -n -m1</code> hoặc <code>grep -n -m1 -iE "error|fail"</code>, lấy ngữ cảnh bằng <code>-B/-A</code> hoặc cắt khúc dòng bằng <code>sed -n '120,140p;141q'</code>.</li>
<li>Đọc stack trace Node.js từ trên xuống dừng ở dòng đầu tiên thuộc thư mục dự án; đọc stack trace Java từ khối <code>Caused by:</code> cuối cùng rồi tìm package của mình.</li>
<li>Tắt màu ANSI bằng <code>NO_COLOR=1</code> hoặc <code>--no-color</code> (hoặc gỡ bằng <code>sed</code>), và gọt mốc thời gian trước khi chạy <code>diff -u</code> so hai lần chạy.</li>
<li>Gửi lỗi cho người khác đủ 4 phần: lệnh đã gõ, phiên bản môi trường, ~20 dòng quanh lỗi đầu tiên và đã che sạch bí mật — bài tiếp theo <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Bài 19.6</a> sẽ kết hợp <code>curl</code> với <code>jq</code> để gọi và lọc JSON API ngay từ terminal.</li>
</ul>

<a class="link-card" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GNU Bash Reference Manual</span><span class="lc-sub">Tra cứu chuẩn về ống dẫn, <code>set -o pipefail</code>, mảng <code>PIPESTATUS</code> và chuyển hướng luồng.</span></span>
</a>
<a class="link-card" href="https://github.com/BurntSushi/ripgrep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ripgrep (rg) — Kho mã và hướng dẫn chính thức</span><span class="lc-sub">Tài liệu tra cứu nhanh cho các cờ tìm log tốc độ cao như <code>-n</code>, <code>-m1</code>, <code>-B/-A</code> và <code>--color=never</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Test Runner &amp; Reporters</span><span class="lc-sub">Hướng dẫn chính thức về định dạng báo cáo test, mã thoát và tuỳ chọn xuất kết quả sạch trên CLI.</span></span>
</a>
</div>
`,
};
