export default {
  title: "21.10 — One project, three machines: \"but it works on mine\"|||21.10 — Một dự án, ba máy: \"máy tớ chạy được mà\"",
  slug: "lnx-21-10-mot-du-an-ba-may",
  type: 'LESSON',
  isFreePreview: true,
  description: "Đưa cùng một dự án qua macOS, Linux và Windows: cài, thử, chạy, đọc log, xem SQLite; bắt lỗi hoa thường và lỗi đường dẫn.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.10 · Examining and fixing computers from the command line</span>
<h2>One project, three machines: "but it works on mine!"</h2>
<p class="lead">A team of four. You finish on your Mac, three tests pass, you push. Ten minutes later: "I'm on Ubuntu, it fails on the first line", then "mine is Windows, it fails too, but differently". Identical code, three machines, three results. This lesson takes <strong>one small project</strong> through all three systems: get the code, install, test, run, read the log, look at the database, and find out why it only worked on your machine.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Take an unknown project from nothing to "tests pass" with the same six steps on three systems.</li>
  <li>Recognise two kinds of bugs that appear only when the system changes: letter case in file names, and Windows paths.</li>
  <li>Run a server in the background, read its log, and stop exactly the process you started.</li>
  <li>Look into the database with what is already there, even without <code>sqlite3</code>.</li>
  <li>Let other machines test on all three systems at every push.</li>
</ul>
</div>
<p>The project, the people and the repository address are invented. The macOS, Fedora and Windows parts were run for real; only the GitHub Actions block was not.</p>
<h3>Six steps, the same everywhere</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Get the code</span><span class="lz-d"><code>git clone</code>, read the README and the <code>scripts</code> part of <code>package.json</code></span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The right tool version</span><span class="lz-d">compare <code>node --version</code> with <code>engines</code></span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Install exactly what was locked</span><span class="lz-d"><code>npm ci</code>, not <code>npm install</code></span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Test before running</span><span class="lz-d"><code>npm test</code>; if it fails here, go no further</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Run and watch the log</span><span class="lz-d">port and data file come from environment variables</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Look at the data</span><span class="lz-d">one <code>SELECT</code> shows whether it really writes</span></div>
</div>
<p>Java and Maven versions, CRLF line endings and the script policy on Windows are in <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">Lesson 20.6</a>; running a project with Docker is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Lesson 19.4</a>. Here we only cover what <strong>differs between systems</strong>.</p>
<h3>The sample project</h3>
<p>A small server that keeps a list of tasks in SQLite, written in Node with <strong>no external packages</strong>: SQLite is part of Node and works out of the box since 22.13. These are the first ten lines of its main file:</p>
<pre><code class="language-bash">import http from 'node:http';
import { readFileSync } from 'node:fs';
import { moKho } from './Csdl.js';

const tepCauHinh = new URL('../cau-hinh.json', import.meta.url).pathname;
const { toiDa } = JSON.parse(readFileSync(tepCauHinh, 'utf8'));

export function taoMayChu(tepDb, ghi = () =&gt; {}) {
  const kho = moKho(tepDb);
  const sv = http.createServer((req, res) =&gt; {</code></pre>
<p>These ten lines contain <strong>two bugs</strong>. One shows only on Linux, one shows only on Windows. On a Mac neither shows. Try to find them before reading on.</p>
<h3>Your machine: macOS</h3>
<pre><code class="language-bash">git clone -q -b main so-viec.bundle so-viec      # normally this is a GitHub address
cd so-viec
node --version
npm ci --offline --silent &amp;&amp; npm test 2&gt;&amp;1 | grep -E '^(not )?ok|^# (pass|fail)'</code></pre>
<div class="out">v26.8.1
ok 1 - them roi doc lai
ok 2 - than hong thi 400
ok 3 - qua so viec cho phep thi 409
# pass 3
# fail 0</div>
<p>Three tests pass. You push, and now the story begins.</p>
<h3>Your team mate's machine: Linux</h3>
<pre><code class="language-bash">git clone -q -b main so-viec.bundle so-viec
cd so-viec
node --version
npm ci --offline --silent &amp;&amp; npm test 2&gt;&amp;1 | grep -E '^(not )?ok|^# (pass|fail)|Cannot find' | sort -u | sed "s#$PWD#...#g"</code></pre>
<div class="out">v22.22.2
# Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/Csdl.js' imported from .../src/may-chu.js
# fail 1
# pass 0
not ok 1 - test/viec.test.js</div>
<p>Read the error: Node cannot find <code>src/Csdl.js</code>. Compare it with the files that exist:</p>
<pre><code class="language-bash">git ls-files src
grep -n "from '&#92;./" src/*.js</code></pre>
<div class="out">src/chay.js
src/csdl.js
src/may-chu.js
src/chay.js:1:import { taoMayChu } from './may-chu.js';
src/may-chu.js:3:import { moKho } from './Csdl.js';</div>
<p>The file is called <code>csdl.js</code>, the code asks for <code>./Csdl.js</code>. The disks of macOS and Windows treat the two names as one by default. Linux treats them as <strong>two different files</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — renaming a file by letter case only.</strong> You rename <code>Csdl.js</code> to <code>csdl.js</code> on a Mac and it looks right, but Git sees no change because the disk says both names are the same. The repository keeps the old name and Linux still fails. Rename with <code>git mv Csdl.js csdl.js</code>, then check with <code>git ls-files</code>, because that is the name other people receive.</p></div>
<h3>The third machine: Windows</h3>
<p>Windows ignores letter case, so it gets past line 3 and trips on line 5. <code>new URL(…).pathname</code> returns the path part <strong>of a web address</strong>, not a file path:</p>
<table><thead><tr><th>System</th><th><code>import.meta.url</code></th><th><code>.pathname</code> returns</th><th>Does it open</th></tr></thead><tbody>
<tr><td>macOS, Linux</td><td><code>file:///home/an/so-viec/…</code></td><td><code>/home/an/so-viec/…</code></td><td>yes, because they happen to look alike</td></tr>
<tr><td>Windows</td><td><code>file:///C:/du-an/so-viec/…</code></td><td><code>/C:/du-an/so-viec/…</code></td><td>no, there is an extra slash in front</td></tr>
<tr><td>Any system, folder with a space</td><td><code>file:///home/an/so%20viec/…</code></td><td><code>/home/an/so%20viec/…</code></td><td>no, <code>%20</code> is not a space</td></tr>
</tbody></table>
<p>The error on a real Windows machine (folder name changed):</p>
<div class="out">Error: ENOENT: no such file or directory, open 'C:&#92;C:&#92;du-an&#92;so-viec&#92;cau-hinh.json'</div>
<p><code>C:&#92;</code> appears <strong>twice</strong>: that is the signature of the <code>.pathname</code> bug.</p>
<p>Node's documentation lists <code>/C:/path/</code> as the incorrect result of this very expression. The last row is the one to remember: this "Windows bug" also hits a Mac user who keeps the project in a folder named <code>My work</code>.</p>
<h3>Fix both, then test where it broke</h3>
<pre><code class="language-bash">git diff -U0 main origin/da-sua -- src | grep '^[-+] *[a-z]'</code></pre>
<div class="out">-import { moKho } from './Csdl.js';
+import { moKho } from './csdl.js';
-const tepCauHinh = new URL('../cau-hinh.json', import.meta.url).pathname;
+const tepCauHinh = new URL('../cau-hinh.json', import.meta.url);</div>
<p><code>readFileSync</code> accepts a <code>URL</code> object directly, so no conversion is needed. When you need a string, use <code>fileURLToPath</code>. Go back to <strong>the machine that reported the error</strong>:</p>
<pre><code class="language-bash">git switch -q da-sua
npm test 2&gt;&amp;1 | grep -E '^(not )?ok|^# (pass|fail)'</code></pre>
<div class="out">ok 1 - them roi doc lai
ok 2 - than hong thi 400
ok 3 - qua so viec cho phep thi 409
# pass 3
# fail 0</div>
<p>Testing again on the Mac would prove nothing, because it never failed there.</p>
<h3>Run, call, read the log, stop</h3>
<pre><code class="language-bash">git switch -q da-sua
PORT=4210 DB_FILE=thu.db node src/chay.js &gt; app.log 2&gt;&amp;1 &amp;
pid=$!; sleep 1
curl -s -d '{"ten":"mua sua"}' localhost:4210/viec
curl -s -d 'xx' localhost:4210/viec
curl -s localhost:4210/viec
kill "$pid"; wait "$pid" 2&gt;/dev/null
echo '--- app.log'; cat app.log</code></pre>
<div class="out">{"id":1}
{"loi":"than khong phai JSON"}
[{"id":1,"ten":"mua sua","xong":0}]
--- app.log
{"moc":"san sang","cong":4210,"tep":"thu.db","node":"v26.8.1","he":"darwin"}
{"luc":"2026-12-28T15:56:41.881Z","cach":"POST","duong":"/viec","ma":201,"ms":4}
{"luc":"2026-12-28T15:56:41.901Z","cach":"POST","duong":"/viec","ma":400,"ms":0}
{"luc":"2026-12-28T15:56:41.917Z","cach":"GET","duong":"/viec","ma":200,"ms":1}</div>
<p>The first log line is worth copying: the program states its port, its data file, its Node version and its system. When a team mate sends you the log, "which version are you on?" is already answered. The times end in <code>Z</code>, which means UTC, seven hours behind Vietnam.</p>
<p>With one JSON object per line, filtering is the same on every system:</p>
<pre><code class="language-bash">jq -c 'select(.ma &gt;= 400) | {luc, duong, ma}' app.log</code></pre>
<div class="out">{"luc":"2026-12-28T15:56:41.901Z","duong":"/viec","ma":400}</div>
<p>Reading logs on all three systems is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a>.</p>
<h3>Looking into the database</h3>
<pre><code class="language-bash">sqlite3 -header -column thu.db 'SELECT * FROM viec;'      # where sqlite3 exists
node -e "import('./src/csdl.js').then(({ moKho }) =&gt; console.table(moKho('thu.db').tatCa()))"</code></pre>
<div class="out">id    ten    xong
--  -------  ----
 1  mua sua     0
┌─────────┬────┬───────────┬──────┐
│ (index) │ id │ ten       │ xong │
├─────────┼────┼───────────┼──────┤
│ 0       │ 1  │ 'mua sua' │ 0    │
└─────────┴────┴───────────┴──────┘</div>
<p>Fedora and Windows usually have no <code>sqlite3</code> command. The second line uses the project's own code, so any machine that runs the project can look. For PostgreSQL the tool is <code>psql</code>, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Lesson 19.7</a>.</p>
<h3>The same work on Windows</h3>
<pre><code class="language-powershell">git clone -b main https://github.com/ten-nhom/so-viec.git      # an invented name
cd so-viec
git switch da-sua                                              # the branch with both fixes
npm.cmd ci
npm.cmd test
$env:PORT = 4210; $env:DB_FILE = 'thu.db'
$p = Start-Process node 'src/chay.js' -RedirectStandardOutput app.log -RedirectStandardError app.err -WindowStyle Hidden -PassThru
Invoke-RestMethod http://localhost:4210/viec -Method Post -Body '{"ten":"mua sua"}'
Invoke-RestMethod http://localhost:4210/viec -Method Post -Body 'xx'      # wrong on purpose: a red 400 is expected
Get-Content app.log | ConvertFrom-Json | Where-Object ma -ge 400 | Format-Table luc, duong, ma
Stop-Process -Id $p.Id                                         # exactly the process you started
Remove-Item Env:PORT, Env:DB_FILE</code></pre>
<p>The filter line prints the one failed request (PowerShell 5.1):</p>
<div class="out">luc                      duong  ma
---                      -----  --
2026-12-28T22:08:44.513Z /viec 400</div>
<p>The code came from a local copy, because the GitHub address is invented. Three differences from bash:</p>
<ul>
  <li>Environment variables are set with <code>$env:NAME</code> and <strong>stay</strong> until the window closes. In bash, a variable in front of a command lasts for that command only. That is why the last line cleans up.</li>
  <li><code>npm.cmd</code> instead of <code>npm</code>, to stay clear of the script policy.</li>
  <li><code>Start-Process</code> separates the normal log from the error log. Remember to read <code>app.err</code> too. Start <code>node</code> directly here, not <code>npm.cmd start</code>: otherwise <code>$p.Id</code> belongs to npm, and stopping it leaves <code>node</code> running and holding the port.</li>
</ul>
<h3>Let three machines test for you</h3>
<p>You do not own three computers. GitHub does. The file <code>.github/workflows/thu.yml</code>:</p>
<pre><code class="language-text">name: thu
on: [push, pull_request]
jobs:
  thu:
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    runs-on: &#36;{{ matrix.os }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
      - run: npm ci
      - run: npm test</code></pre>
<p><code>fail-fast: false</code> lets all three finish: you want to know <strong>which</strong> systems fail, not only the first. With this file both bugs above are stopped at the first push, before anyone has to message you. This block was not run while writing; <code>v7</code> was the newest version on both official repositories that day.</p>
<h3>What to tell the person</h3>
<p>Do not say "it works on mine". It is true and useless. Ask three things: which system, what <code>node --version</code> prints, and the <strong>first</strong> error line (not the last). Then say: "My mistake, I wrote a capital letter wrong and only Linux notices. It is fixed; please <code>git pull</code> and run <code>npm test</code> again."</p>
<h3>When to stop and do it another way</h3>
<ul>
  <li>More than an hour spent only on installing tools: move to a container or WSL2, one environment for the whole team.</li>
  <li>The project needs something that exists on one system only (Xcode, IIS): do not force it, split the work by machine.</li>
  <li>Real customer data: do not copy it to a private machine for testing. Ask for sample data.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧷</span><div class="lz-nbody"><div class="lz-ntitle">Lock the tool version</div><div class="lz-nsub"><code>engines</code> in <code>package.json</code>, <code>.nvmrc</code>, <code>.tool-versions</code>. Newcomers need not ask "which version".</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧱</span><div class="lz-nbody"><div class="lz-ntitle">Four more common differences</div><div class="lz-nsub">The machine's time zone, the character encoding, the order in which files are listed, and the execute permission. A test that depends on them passes and fails by turns.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🐧</span><div class="lz-nbody"><div class="lz-ntitle">A thin shell</div><div class="lz-nsub">Put commands into <code>npm run</code>, <code>make</code> or <code>just</code>, so that Windows and Mac users type the same words. Inside, avoid shell-style <code>rm</code>, <code>cp</code> and <code>&amp;&amp;</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Same system, still different</div><div class="lz-nsub">macOS can create a case-sensitive volume; Windows can switch it on per folder. Do not reason from the system's name, let a test answer.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "How does <code>npm ci</code> differ from <code>npm install</code>?"<br><em>Sample:</em> "<code>npm ci</code> installs exactly what the lock file says and fails if it does not match <code>package.json</code>. It removes the old <code>node_modules</code>. I use it on new machines and in CI."<br><em>Follow-up:</em> "When do you need <code>npm install</code>?"</li>
  <li><strong>Intermediate:</strong> "Passes on your machine, fails in CI. How do you search?"<br><em>Sample:</em> "I compare environments: system, versions, variables, time zone. I read the first error. Then I rebuild the CI environment, for example in a container."<br><em>Follow-up:</em> "What if it fails once in ten runs?"</li>
  <li><strong>Hard:</strong> "How do you keep cross-system bugs from coming back?"<br><em>Sample:</em> "Run the tests on every supported system at each push, add a lint rule for wrong case in imports, and state clearly which systems are supported."<br><em>Follow-up:</em> "Machine cost triples. How do you weigh that?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>macOS / Linux</th><th>Windows (PowerShell)</th></tr></thead><tbody>
<tr><td>Get, install, test</td><td><code>git clone …; npm ci; npm test</code></td><td>the same, with <code>npm.cmd</code></td></tr>
<tr><td>Set a variable for one run</td><td><code>PORT=4210 npm start</code></td><td><code>$env:PORT=4210; npm.cmd start</code></td></tr>
<tr><td>Run in the background with a log</td><td><code>node … &gt; app.log 2&gt;&amp;1 &amp;</code></td><td><code>Start-Process … -RedirectStandardOutput</code></td></tr>
<tr><td>Stop the right process</td><td><code>kill "$pid"</code></td><td><code>Stop-Process -Id $p.Id</code></td></tr>
<tr><td>See the file names Git really holds</td><td><code>git ls-files</code></td><td><code>git ls-files</code></td></tr>
<tr><td>Find where files are imported</td><td><code>grep -n "from './" src/*.js</code></td><td><code>Select-String "from '&#92;./" src&#92;*.js</code></td></tr>
<tr><td>Look at SQLite data</td><td><code>sqlite3 thu.db 'SELECT …'</code></td><td>through Node, as in the block above</td></tr>
</tbody></table>
<p>The GitHub Actions block was not run while writing.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> a project of your own and at least two of the three: a Mac, a Windows machine, Linux (WSL is fine).</p>
<ol>
  <li>Get the code into a <strong>new</strong> folder on the second machine. Do not copy <code>node_modules</code> or <code>target</code>.</li>
  <li>Go through the six steps. Write down everything you had to do that the README does not mention. Those are bugs in the README.</li>
  <li>Compare <code>git ls-files</code> with the <code>import</code> lines. Does the letter case differ anywhere?</li>
  <li>Put the project into a folder with a space in its name and run the tests again.</li>
  <li>Add the three-system workflow above and push it to a branch.</li>
</ol>
<p><strong>Done when:</strong> someone else gets the code and reaches "tests pass" without asking you a single question.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Tests pass on a Mac. On Linux: <code>Cannot find module './Csdl.js'</code>. What do you check first?<br>A. Whether the disk is full<br>B. The letter case of the name in <code>git ls-files</code><br>C. Whether npm needs administrator rights<br>D. Whether Linux can run JavaScript files at all</li>
  <li>Why use <code>npm ci</code> on a fresh machine?<br>A. It installs exactly the locked versions<br>B. It always picks the newest versions<br>C. It needs no <code>package-lock.json</code><br>D. It runs the tests by itself after installing</li>
  <li>The path from <code>new URL(…).pathname</code> fails in which case?<br>A. Only on Linux<br>B. Never, it is the recommended way<br>C. Only when the file is empty<br>D. On Windows, or when a folder name has a space</li>
  <li>You fixed the bug that only Linux showed. Where do you test?<br>A. On your Mac, it is faster<br>B. Nowhere, the change is one letter<br>C. On Linux, where it failed<br>D. On the machine with the newest version of Node</li>
  <li>In PowerShell you typed <code>$env:PORT = 4210</code>. An hour later, in the same window, another project starts on 4210. Why?<br>A. The variable stays until the window closes<br>B. PowerShell saves it for every user<br>C. 4210 is the default of Windows<br>D. The first project is still running and shares its port</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Lock file</span><span class="v"><code>package-lock.json</code>: records the exact version of every package</span></div>
  <div class="kv"><span class="k">Case-sensitive</span><span class="v">treats <code>Csdl.js</code> and <code>csdl.js</code> as two files</span></div>
  <div class="kv"><span class="k">Matrix</span><span class="v">running the same job with several combinations, here three systems</span></div>
  <div class="kv"><span class="k">CI</span><span class="v">a machine that runs the tests whenever new code arrives</span></div>
  <div class="kv"><span class="k">Environment variable</span><span class="v">a value handed to a program when it starts, not written in the code</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Linux treats <code>Csdl.js</code> and <code>csdl.js</code> as two files. The Mac's disk does not.</li>
  <li><strong>A.</strong> Everyone gets the same versions, or a clear error when the lock file does not match.</li>
  <li><strong>D.</strong> It is a web path: an extra slash before <code>C:</code> and <code>%20</code> instead of a space. Use the URL itself or <code>fileURLToPath</code>.</li>
  <li><strong>C.</strong> The Mac passed before the fix too, so a pass there says nothing.</li>
  <li><strong>A.</strong> Remove it with <code>Remove-Item Env:PORT</code>, or open a new window.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Six steps, the same on all three: get the code, right version, <code>npm ci</code>, test, run, look at the data.</li>
  <li>Linux catches letter case. Windows catches wrong paths. A Mac lets both through.</li>
  <li>After a fix, test on the machine that failed.</li>
  <li>Let the program print its version, port and system when it starts.</li>
  <li>Let CI run all three systems instead of saying "it works on mine".</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-11-lab-nam-nguoi-nho">21.11, practice room: five people ask for help</a>.</p>
<a class="link-card" href="https://nodejs.org/api/url.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Node.js: <code>fileURLToPath</code></span><span class="lc-sub">where <code>/C:/path/</code> is listed as incorrect</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm: <code>npm ci</code></span><span class="lc-sub">how it differs from <code>npm install</code></span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">GitHub: running one job on several systems</span><span class="lc-sub">the <code>matrix</code> and <code>fail-fast</code> syntax</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.10 · Khám và chữa máy bằng lệnh</span>
<h2>Một dự án, ba máy: "máy tớ chạy được mà!"</h2>
<p class="lead">Nhóm bốn người. Bạn viết xong trên Mac, ba phép thử đều đạt, bạn đẩy lên. Mười phút sau: "Bên tớ dùng Ubuntu, lỗi ngay dòng đầu", rồi "Windows của tớ cũng lỗi, mà lỗi khác". Mã giống hệt nhau, ba máy ba kết quả. Bài này đưa <strong>cùng một dự án nhỏ</strong> qua ba hệ: lấy mã, cài, thử, chạy, đọc log, xem cơ sở dữ liệu, và tìm ra vì sao nó chỉ chạy trên máy bạn.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Đưa một dự án lạ từ con số không tới "thử đạt" bằng cùng sáu bước trên ba hệ.</li>
  <li>Nhận ra hai loại lỗi chỉ xuất hiện khi đổi hệ: tên tệp hoa thường, và đường dẫn Windows.</li>
  <li>Chạy máy chủ ở nền, đọc log của nó, rồi dừng đúng tiến trình mình đã mở.</li>
  <li>Nhìn vào cơ sở dữ liệu bằng công cụ có sẵn, kể cả khi máy không có <code>sqlite3</code>.</li>
  <li>Để máy khác thử thay bạn trên cả ba hệ mỗi lần đẩy mã.</li>
</ul>
</div>
<p>Tên dự án, người và địa chỉ kho mã trong bài là hư cấu. Phần macOS, Fedora và Windows đã chạy thật; riêng khối GitHub Actions thì chưa.</p>
<h3>Sáu bước, máy nào cũng vậy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lấy mã</span><span class="lz-d"><code>git clone</code>, đọc README và phần <code>scripts</code> trong <code>package.json</code></span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đúng phiên bản công cụ</span><span class="lz-d">so <code>node --version</code> với mục <code>engines</code></span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cài đúng thứ đã khoá</span><span class="lz-d"><code>npm ci</code>, không phải <code>npm install</code></span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Thử trước khi chạy</span><span class="lz-d"><code>npm test</code>; hỏng ở đây thì đừng đi tiếp</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Chạy và nhìn log</span><span class="lz-d">cổng và tệp dữ liệu đặt qua biến môi trường</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Nhìn vào dữ liệu</span><span class="lz-d">một câu <code>SELECT</code> là đủ biết nó có ghi thật không</span></div>
</div>
<p>Phiên bản Java, Maven, xuống dòng CRLF và chính sách script trên Windows đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">Bài 20.6</a>; chạy dự án có Docker ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Bài 19.4</a>. Ở đây chỉ nói phần <strong>khác nhau giữa các hệ</strong>.</p>
<h3>Dự án mẫu</h3>
<p>Một máy chủ nhỏ giữ danh sách việc, lưu vào SQLite, viết bằng Node và <strong>không cần gói ngoài nào</strong>: SQLite có sẵn trong Node, dùng được ngay từ bản 22.13. Đây là mười dòng đầu của tệp chính:</p>
<pre><code class="language-bash">import http from 'node:http';
import { readFileSync } from 'node:fs';
import { moKho } from './Csdl.js';

const tepCauHinh = new URL('../cau-hinh.json', import.meta.url).pathname;
const { toiDa } = JSON.parse(readFileSync(tepCauHinh, 'utf8'));

export function taoMayChu(tepDb, ghi = () =&gt; {}) {
  const kho = moKho(tepDb);
  const sv = http.createServer((req, res) =&gt; {</code></pre>
<p>Trong mười dòng này có <strong>hai lỗi</strong>. Một lỗi chỉ lộ ra trên Linux, một lỗi chỉ lộ ra trên Windows. Trên Mac, không lỗi nào lộ ra. Bạn thử tìm trước khi đọc tiếp.</p>
<h3>Máy của bạn: macOS</h3>
<pre><code class="language-bash">git clone -q -b main so-viec.bundle so-viec      # bình thường chỗ này là địa chỉ trên GitHub
cd so-viec
node --version
npm ci --offline --silent &amp;&amp; npm test 2&gt;&amp;1 | grep -E '^(not )?ok|^# (pass|fail)'</code></pre>
<div class="out">v26.8.1
ok 1 - them roi doc lai
ok 2 - than hong thi 400
ok 3 - qua so viec cho phep thi 409
# pass 3
# fail 0</div>
<p>Ba phép thử đều đạt. Bạn đẩy lên, đúng lúc này mọi chuyện bắt đầu.</p>
<h3>Máy bạn cùng nhóm: Linux</h3>
<pre><code class="language-bash">git clone -q -b main so-viec.bundle so-viec
cd so-viec
node --version
npm ci --offline --silent &amp;&amp; npm test 2&gt;&amp;1 | grep -E '^(not )?ok|^# (pass|fail)|Cannot find' | sort -u | sed "s#$PWD#...#g"</code></pre>
<div class="out">v22.22.2
# Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/Csdl.js' imported from .../src/may-chu.js
# fail 1
# pass 0
not ok 1 - test/viec.test.js</div>
<p>Đọc dòng lỗi: Node không tìm thấy <code>src/Csdl.js</code>. So với tệp có thật:</p>
<pre><code class="language-bash">git ls-files src
grep -n "from '&#92;./" src/*.js</code></pre>
<div class="out">src/chay.js
src/csdl.js
src/may-chu.js
src/chay.js:1:import { taoMayChu } from './may-chu.js';
src/may-chu.js:3:import { moKho } from './Csdl.js';</div>
<p>Tệp tên <code>csdl.js</code>, mã gọi <code>./Csdl.js</code>. Ổ đĩa của macOS và Windows mặc định coi hai tên đó là một. Linux coi là <strong>hai tệp khác nhau</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi tên tệp chỉ khác chữ hoa chữ thường.</strong> Bạn đổi <code>Csdl.js</code> thành <code>csdl.js</code> trên Mac, thấy đúng rồi, nhưng Git không thấy gì thay đổi vì ổ đĩa nói hai tên là một. Kho mã vẫn giữ tên cũ, và máy Linux vẫn hỏng. Đổi bằng <code>git mv Csdl.js csdl.js</code>, rồi kiểm bằng <code>git ls-files</code>, vì đó mới là tên mà người khác nhận được.</p></div>
<h3>Máy người thứ ba: Windows</h3>
<p>Windows không phân biệt hoa thường nên qua được dòng 3, và vấp ở dòng 5. <code>new URL(…).pathname</code> cho ra phần đường dẫn <strong>của một địa chỉ web</strong>, không phải đường dẫn tệp:</p>
<table><thead><tr><th>Hệ</th><th><code>import.meta.url</code></th><th><code>.pathname</code> cho ra</th><th>Mở được không</th></tr></thead><tbody>
<tr><td>macOS, Linux</td><td><code>file:///home/an/so-viec/…</code></td><td><code>/home/an/so-viec/…</code></td><td>được, vì tình cờ giống nhau</td></tr>
<tr><td>Windows</td><td><code>file:///C:/du-an/so-viec/…</code></td><td><code>/C:/du-an/so-viec/…</code></td><td>không, vì thừa dấu gạch ở đầu</td></tr>
<tr><td>Hệ nào cũng vậy, thư mục có dấu cách</td><td><code>file:///home/an/so%20viec/…</code></td><td><code>/home/an/so%20viec/…</code></td><td>không, vì <code>%20</code> không phải dấu cách</td></tr>
</tbody></table>
<p>Dòng lỗi trên một máy Windows thật (đã đổi tên thư mục):</p>
<div class="out">Error: ENOENT: no such file or directory, open 'C:&#92;C:&#92;du-an&#92;so-viec&#92;cau-hinh.json'</div>
<p>Chữ <code>C:&#92;</code> xuất hiện <strong>hai lần</strong>: thấy vậy là biết ngay lỗi <code>.pathname</code>.</p>
<p>Tài liệu của Node ghi thẳng <code>/C:/path/</code> là kết quả sai của cách viết này. Dòng cuối của bảng đáng nhớ nhất: lỗi "của Windows" này cũng đánh cả người dùng Mac đặt dự án trong thư mục <code>Bai tap</code>.</p>
<h3>Chữa cả hai, rồi thử lại chỗ đã hỏng</h3>
<pre><code class="language-bash">git diff -U0 main origin/da-sua -- src | grep '^[-+] *[a-z]'</code></pre>
<div class="out">-import { moKho } from './Csdl.js';
+import { moKho } from './csdl.js';
-const tepCauHinh = new URL('../cau-hinh.json', import.meta.url).pathname;
+const tepCauHinh = new URL('../cau-hinh.json', import.meta.url);</div>
<p><code>readFileSync</code> nhận thẳng đối tượng <code>URL</code>, khỏi phải đổi. Nếu cần chuỗi thì dùng <code>fileURLToPath</code>. Quay lại <strong>đúng máy đã báo lỗi</strong>:</p>
<pre><code class="language-bash">git switch -q da-sua
npm test 2&gt;&amp;1 | grep -E '^(not )?ok|^# (pass|fail)'</code></pre>
<div class="out">ok 1 - them roi doc lai
ok 2 - than hong thi 400
ok 3 - qua so viec cho phep thi 409
# pass 3
# fail 0</div>
<p>Thử lại trên Mac thì không chứng minh được gì, vì ở đó nó chưa hề hỏng.</p>
<h3>Chạy, gọi, đọc log, dừng</h3>
<pre><code class="language-bash">git switch -q da-sua
PORT=4210 DB_FILE=thu.db node src/chay.js &gt; app.log 2&gt;&amp;1 &amp;
pid=$!; sleep 1
curl -s -d '{"ten":"mua sua"}' localhost:4210/viec
curl -s -d 'xx' localhost:4210/viec
curl -s localhost:4210/viec
kill "$pid"; wait "$pid" 2&gt;/dev/null
echo '--- app.log'; cat app.log</code></pre>
<div class="out">{"id":1}
{"loi":"than khong phai JSON"}
[{"id":1,"ten":"mua sua","xong":0}]
--- app.log
{"moc":"san sang","cong":4210,"tep":"thu.db","node":"v26.8.1","he":"darwin"}
{"luc":"2026-12-28T15:56:41.881Z","cach":"POST","duong":"/viec","ma":201,"ms":4}
{"luc":"2026-12-28T15:56:41.901Z","cach":"POST","duong":"/viec","ma":400,"ms":0}
{"luc":"2026-12-28T15:56:41.917Z","cach":"GET","duong":"/viec","ma":200,"ms":1}</div>
<p>Dòng log đầu tiên đáng học theo: chương trình tự nói nó đang ở cổng nào, dùng tệp dữ liệu nào, bản Node nào, hệ nào. Khi bạn cùng nhóm gửi log, câu hỏi "cậu chạy bản mấy" đã có sẵn câu trả lời. Giờ trong log kết thúc bằng <code>Z</code>, tức giờ quốc tế, chậm hơn giờ Việt Nam bảy tiếng.</p>
<p>Log mỗi dòng một JSON thì hệ nào cũng lọc được như nhau:</p>
<pre><code class="language-bash">jq -c 'select(.ma &gt;= 400) | {luc, duong, ma}' app.log</code></pre>
<div class="out">{"luc":"2026-12-28T15:56:41.901Z","duong":"/viec","ma":400}</div>
<p>Cách đọc log ở cả ba hệ nằm ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a>.</p>
<h3>Nhìn vào cơ sở dữ liệu</h3>
<pre><code class="language-bash">sqlite3 -header -column thu.db 'SELECT * FROM viec;'      # máy có sqlite3
node -e "import('./src/csdl.js').then(({ moKho }) =&gt; console.table(moKho('thu.db').tatCa()))"</code></pre>
<div class="out">id    ten    xong
--  -------  ----
 1  mua sua     0
┌─────────┬────┬───────────┬──────┐
│ (index) │ id │ ten       │ xong │
├─────────┼────┼───────────┼──────┤
│ 0       │ 1  │ 'mua sua' │ 0    │
└─────────┴────┴───────────┴──────┘</div>
<p>Máy Fedora và Windows thường không có lệnh <code>sqlite3</code>. Dòng thứ hai dùng chính mã của dự án nên máy nào chạy được dự án là xem được. Với PostgreSQL, công cụ là <code>psql</code>, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Bài 19.7</a>.</p>
<h3>Cùng việc đó trên Windows</h3>
<pre><code class="language-powershell">git clone -b main https://github.com/ten-nhom/so-viec.git      # tên hư cấu
cd so-viec
git switch da-sua                                              # nhánh đã sửa hai lỗi
npm.cmd ci
npm.cmd test
$env:PORT = 4210; $env:DB_FILE = 'thu.db'
$p = Start-Process node 'src/chay.js' -RedirectStandardOutput app.log -RedirectStandardError app.err -WindowStyle Hidden -PassThru
Invoke-RestMethod http://localhost:4210/viec -Method Post -Body '{"ten":"mua sua"}'
Invoke-RestMethod http://localhost:4210/viec -Method Post -Body 'xx'      # cố ý gửi sai: báo đỏ (400) là đúng
Get-Content app.log | ConvertFrom-Json | Where-Object ma -ge 400 | Format-Table luc, duong, ma
Stop-Process -Id $p.Id                                         # đúng tiến trình mình vừa mở
Remove-Item Env:PORT, Env:DB_FILE</code></pre>
<p>Dòng lọc in ra đúng một yêu cầu hỏng (PowerShell 5.1):</p>
<div class="out">luc                      duong  ma
---                      -----  --
2026-12-28T22:08:44.513Z /viec 400</div>
<p>Lúc chạy, mã lấy từ một bản sao trên máy, vì địa chỉ GitHub là hư cấu. Ba chỗ khác với bash:</p>
<ul>
  <li>Biến môi trường đặt bằng <code>$env:TÊN</code> và <strong>ở lại</strong> tới khi đóng cửa sổ. Bash đặt trước lệnh thì chỉ có tác dụng cho lệnh đó. Vì vậy có dòng dọn ở cuối.</li>
  <li><code>npm.cmd</code> thay cho <code>npm</code>, để khỏi vướng chính sách chạy script.</li>
  <li><code>Start-Process</code> tách riêng log thường và log lỗi. Nhớ xem cả <code>app.err</code>. Ở đây gọi thẳng <code>node</code>, đừng gọi <code>npm.cmd start</code>: khi đó <code>$p.Id</code> là số của npm, dừng nó thì <code>node</code> vẫn chạy và vẫn giữ cổng.</li>
</ul>
<h3>Để ba máy thử thay bạn</h3>
<p>Bạn không có ba máy tính. GitHub có. Tệp <code>.github/workflows/thu.yml</code>:</p>
<pre><code class="language-text">name: thu
on: [push, pull_request]
jobs:
  thu:
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    runs-on: &#36;{{ matrix.os }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
      - run: npm ci
      - run: npm test</code></pre>
<p><code>fail-fast: false</code> để cả ba máy chạy tới cùng: bạn muốn biết hỏng ở <strong>những</strong> hệ nào, không chỉ hệ hỏng đầu tiên. Với tệp này, hai lỗi ở trên bị chặn ngay lần đẩy đầu, trước khi ai đó nhắn cho bạn. Khối này chưa chạy trong lúc soạn; phiên bản <code>v7</code> là bản mới nhất ghi trên hai kho chính thức ngày soạn bài.</p>
<h3>Nói gì với người nhờ</h3>
<p>Đừng nói "máy tớ chạy được". Câu đó đúng mà vô ích. Hãy hỏi ba thứ: hệ gì, <code>node --version</code> ra gì, và <strong>dòng lỗi đầu tiên</strong> (không phải dòng cuối). Rồi nói: "Lỗi do tớ viết sai chữ hoa, chỉ Linux mới bắt được. Tớ sửa rồi, cậu <code>git pull</code> và chạy lại <code>npm test</code> giúp tớ."</p>
<h3>Khi nào dừng và làm cách khác</h3>
<ul>
  <li>Mất quá một giờ chỉ để cài công cụ: chuyển sang container hoặc WSL2, cả nhóm một môi trường.</li>
  <li>Dự án cần thứ chỉ có trên một hệ (Xcode, IIS): đừng ép, chia người theo máy.</li>
  <li>Dữ liệu thật của khách: không chép về máy cá nhân để thử. Xin dữ liệu mẫu.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧷</span><div class="lz-nbody"><div class="lz-ntitle">Khoá phiên bản công cụ</div><div class="lz-nsub"><code>engines</code> trong <code>package.json</code>, <code>.nvmrc</code>, <code>.tool-versions</code>. Người mới không phải hỏi "bản mấy".</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧱</span><div class="lz-nbody"><div class="lz-ntitle">Bốn khác biệt hay gặp nữa</div><div class="lz-nsub">Múi giờ của máy, bảng mã, thứ tự liệt kê tệp trong thư mục, và quyền chạy tệp. Thử nào phụ thuộc bốn thứ này sẽ lúc đạt lúc hỏng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🐧</span><div class="lz-nbody"><div class="lz-ntitle">Vỏ mỏng</div><div class="lz-nsub">Đặt lệnh trong <code>npm run</code>, <code>make</code> hay <code>just</code>, để người Windows và người Mac gõ cùng một chữ. Bên trong tránh <code>rm</code>, <code>cp</code>, <code>&amp;&amp;</code> kiểu shell.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Cùng ổ, vẫn khác nhau</div><div class="lz-nsub">macOS có thể tạo ổ phân biệt hoa thường; Windows bật được cho từng thư mục. Vì vậy đừng suy từ tên hệ, hãy để máy thử trả lời.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "<code>npm ci</code> khác <code>npm install</code> chỗ nào?"<br><em>Mẫu:</em> "<code>npm ci</code> cài đúng theo tệp khoá và báo lỗi nếu tệp khoá không khớp <code>package.json</code>. Nó xoá <code>node_modules</code> cũ. Dùng cho máy mới và CI."<br><em>Đào sâu:</em> "Khi nào phải dùng <code>npm install</code>?"</li>
  <li><strong>Trung bình:</strong> "Đạt trên máy em, hỏng trên CI. Em tìm thế nào?"<br><em>Mẫu:</em> "So môi trường: hệ, phiên bản, biến môi trường, múi giờ. Đọc dòng lỗi đầu. Rồi dựng lại đúng môi trường CI, ví dụ bằng container."<br><em>Đào sâu:</em> "Nếu mười lần mới hỏng một thì sao?"</li>
  <li><strong>Khó:</strong> "Làm sao để lỗi khác hệ không quay lại?"<br><em>Mẫu:</em> "Chạy thử trên mọi hệ được hỗ trợ ở mỗi lần đẩy, thêm luật lint bắt sai hoa thường khi import, và ghi rõ hệ nào được hỗ trợ."<br><em>Đào sâu:</em> "Chi phí máy chạy tăng gấp ba, em cân nhắc ra sao?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>macOS / Linux</th><th>Windows (PowerShell)</th></tr></thead><tbody>
<tr><td>Lấy mã, cài, thử</td><td><code>git clone …; npm ci; npm test</code></td><td>như bên trái, dùng <code>npm.cmd</code></td></tr>
<tr><td>Đặt biến cho một lần chạy</td><td><code>PORT=4210 npm start</code></td><td><code>$env:PORT=4210; npm.cmd start</code></td></tr>
<tr><td>Chạy nền, ghi log</td><td><code>node … &gt; app.log 2&gt;&amp;1 &amp;</code></td><td><code>Start-Process … -RedirectStandardOutput</code></td></tr>
<tr><td>Dừng đúng tiến trình</td><td><code>kill "$pid"</code></td><td><code>Stop-Process -Id $p.Id</code></td></tr>
<tr><td>Xem tên tệp Git thật sự giữ</td><td><code>git ls-files</code></td><td><code>git ls-files</code></td></tr>
<tr><td>Tìm chỗ gọi tệp</td><td><code>grep -n "from './" src/*.js</code></td><td><code>Select-String "from '&#92;./" src&#92;*.js</code></td></tr>
<tr><td>Xem dữ liệu SQLite</td><td><code>sqlite3 thu.db 'SELECT …'</code></td><td>qua Node như khối ở trên</td></tr>
</tbody></table>
<p>Khối GitHub Actions trong bài chưa chạy lúc soạn.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một dự án của chính bạn và ít nhất hai trong ba: máy Mac, máy Windows, Linux (WSL cũng được).</p>
<ol>
  <li>Lấy mã về một thư mục <strong>mới</strong> trên máy thứ hai. Không chép <code>node_modules</code> hay <code>target</code> sang.</li>
  <li>Đi sáu bước. Ghi lại mọi chỗ bạn phải làm mà README không nói. Đó là lỗi của README.</li>
  <li>So <code>git ls-files</code> với các dòng <code>import</code> xem có chỗ nào lệch hoa thường.</li>
  <li>Đặt dự án vào một thư mục có dấu cách rồi chạy lại phép thử.</li>
  <li>Thêm tệp chạy thử ba hệ ở trên và đẩy lên một nhánh.</li>
</ol>
<p><strong>Đạt khi:</strong> một người khác lấy mã về và tới được "thử đạt" mà không nhắn hỏi bạn câu nào.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Trên Mac đạt. Trên Linux báo <code>Cannot find module './Csdl.js'</code>. Kiểm gì trước?<br>A. Ổ có đầy không<br>B. Chữ hoa, chữ thường của tên trong <code>git ls-files</code><br>C. npm có cần quyền quản trị không<br>D. Linux có chạy được tệp JavaScript hay không</li>
  <li>Vì sao dùng <code>npm ci</code> trên máy mới?<br>A. Nó cài đúng các phiên bản đã khoá<br>B. Nó luôn lấy bản mới nhất<br>C. Nó không cần <code>package-lock.json</code><br>D. Nó tự chạy phép thử sau khi cài xong</li>
  <li>Đường dẫn lấy từ <code>new URL(…).pathname</code> hỏng trong trường hợp nào?<br>A. Chỉ trên Linux<br>B. Không bao giờ, đó là cách nên dùng<br>C. Chỉ khi tệp rỗng<br>D. Trên Windows, hoặc khi tên thư mục có dấu cách</li>
  <li>Bạn vừa sửa lỗi chỉ có trên Linux. Thử lại ở đâu?<br>A. Trên máy Mac của bạn cho nhanh<br>B. Không cần, chỉ đổi một chữ cái<br>C. Trên Linux, nơi nó đã hỏng<br>D. Trên máy có bản Node mới nhất</li>
  <li>Trong PowerShell bạn gõ <code>$env:PORT = 4210</code>. Một giờ sau, cùng cửa sổ, dự án khác cũng chạy ở 4210. Vì sao?<br>A. Biến còn đó tới khi đóng cửa sổ<br>B. PowerShell lưu nó cho mọi người dùng<br>C. 4210 là cổng mặc định của Windows<br>D. Dự án đầu vẫn chạy và chia sẻ cổng của nó</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tệp khoá (lockfile)</span><span class="v"><code>package-lock.json</code>: ghi chính xác phiên bản từng gói</span></div>
  <div class="kv"><span class="k">Phân biệt hoa thường</span><span class="v">coi <code>Csdl.js</code> và <code>csdl.js</code> là hai tệp</span></div>
  <div class="kv"><span class="k">Ma trận (matrix)</span><span class="v">chạy cùng một việc với nhiều tổ hợp, ở đây là ba hệ</span></div>
  <div class="kv"><span class="k">CI</span><span class="v">máy tự chạy phép thử mỗi lần có mã mới</span></div>
  <div class="kv"><span class="k">Biến môi trường</span><span class="v">giá trị truyền vào chương trình lúc chạy, không nằm trong mã</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Linux coi <code>Csdl.js</code> và <code>csdl.js</code> là hai tệp. Ổ của Mac thì không.</li>
  <li><strong>A.</strong> Ai cũng có cùng phiên bản, hoặc một lỗi rõ ràng khi tệp khoá không khớp.</li>
  <li><strong>D.</strong> Đó là đường dẫn web: thừa dấu gạch trước <code>C:</code> và <code>%20</code> thay dấu cách. Dùng thẳng URL hoặc <code>fileURLToPath</code>.</li>
  <li><strong>C.</strong> Trước khi sửa Mac cũng đạt, nên đạt ở đó không nói lên điều gì.</li>
  <li><strong>A.</strong> Xoá bằng <code>Remove-Item Env:PORT</code>, hoặc mở cửa sổ mới.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Sáu bước giống nhau trên ba hệ: lấy mã, đúng phiên bản, <code>npm ci</code>, thử, chạy, nhìn dữ liệu.</li>
  <li>Linux bắt lỗi hoa thường. Windows bắt lỗi đường dẫn. Mac bỏ qua cả hai.</li>
  <li>Sửa xong thì thử lại ở đúng máy đã hỏng.</li>
  <li>Cho chương trình tự in phiên bản, cổng, hệ khi khởi động.</li>
  <li>Để CI chạy cả ba hệ thay cho câu "máy tớ chạy được".</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-11-lab-nam-nguoi-nho">21.11, phòng tập: năm người nhờ</a>.</p>
<a class="link-card" href="https://nodejs.org/api/url.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Node.js: <code>fileURLToPath</code></span><span class="lc-sub">nơi ghi <code>/C:/path/</code> là kết quả sai</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm: <code>npm ci</code></span><span class="lc-sub">khác <code>npm install</code> ở những điểm nào</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">GitHub: chạy một việc trên nhiều hệ</span><span class="lc-sub">cú pháp <code>matrix</code> và <code>fail-fast</code></span></span>
</a>
</div>
`,
};
