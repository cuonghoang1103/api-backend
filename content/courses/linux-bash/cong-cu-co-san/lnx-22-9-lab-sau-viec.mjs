export default {
  title: "22.9 — Practice room: six jobs, each done twice|||22.9 — Phòng tập: sáu việc, mỗi việc làm hai lần",
  slug: "lnx-22-9-lab-sau-viec",
  type: 'LESSON',
  isFreePreview: true,
  description: "Dựng sáu tình huống trên máy mình, tìm đáp án bằng cửa sổ rồi bằng lệnh, tự chấm và dọn sạch. Mỗi lần chạy ra số khác.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.9 · Practice room</span>
<h2>Practice room: six jobs, each done twice</h2>
<p class="lead">Knowing the names of tools is easy. With someone waiting behind you, your hand has to find the right window and the right column by itself. This room sets up six small stories on your own machine, with new numbers every time. You do each job <strong>twice</strong>: first with a window, then with a command. Both ways must give <strong>the same answer</strong>. If they do not, you are reading the wrong column.</p>
<div class="callout ok">
<p><strong>You will practise:</strong></p>
<ul>
  <li>Going from a question straight to a tool, not opening them one after another.</li>
  <li>Checking one tool with another.</li>
  <li>Knowing which jobs are faster in a window and which with a command.</li>
  <li>Cleaning up what you set up.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>You need:</strong> Node.js, a browser and your own machine. No network, no administrator rights. Fully run on macOS. On Windows the setup, the check, the clean-up and five of the six jobs were run with commands; job 3 in the Resource Monitor window is <strong>not tried yet</strong>. On Fedora we ran the setup, the check and the clean-up. The way to each answer depends on the system.</p>
</div>
<p>The program creates three small processes, one folder and two log files, all inside a folder called <code>sau-viec</code> ("six jobs"). One process keeps a CPU core busy on purpose, so the fan may speak up. They end by themselves after 40 minutes, or as soon as you type <code>stop</code>.</p>
<h3>🧪 Practice (15–20 min)</h3>
<p>That is the time for <strong>the first three jobs</strong>, both rounds. All six take about 40 minutes.</p>
<h4>Step 0: set it up</h4>
<p>Create an empty folder and save this file as <code>sau-viec.mjs</code>. Reading it does not give the answers away, because every value is chosen when it runs:</p>
<pre><code class="language-bash">// sau-viec.mjs — practice room: six jobs, new values every time. Local only, no packages.
// node sau-viec.mjs start | check | stop
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createHash, randomInt, randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, openSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = join(process.cwd(), 'sau-viec'), TOI = fileURLToPath(import.meta.url);
const bam = (so, x) =&gt; createHash('sha256').update(&#96;22.9:&#36;{so}:&#36;{String(x).trim().toLowerCase()}&#96;).digest('hex');
const chon = (a) =&gt; a[randomInt(a.length)];
const [viec, a, b] = process.argv.slice(2);

// ---- small background programs: each ends when "stop" is asked for, or after 40 minutes
const HET = Date.now() + 40 * 60e3, CO = process.env.SAU_VIEC_CO, xong = () =&gt; existsSync(CO) || Date.now() &gt; HET;
const canh = () =&gt; setInterval(() =&gt; xong() &amp;&amp; process.exit(0), 500);
if (viec === 'm1') { let n = 0; while (n % 5e7 || !xong()) n++; process.exit(0); }
if (viec === 'm2') { openSync(a, 'a'); canh(); }
if (viec === 'm3') {
  const ten = ['price', 'stock', 'reviews', 'delivery', 'offers'];
  http.createServer((q, r) =&gt; {
    const t = q.url.slice(5);
    if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(&#96;&lt;!doctype html&gt;&lt;title&gt;Shop&lt;/title&gt;&lt;h1&gt;Shop&lt;/h1&gt;&lt;script&gt;for (const t of &#36;{JSON.stringify(ten)}) fetch('/api/' + t);&lt;/script&gt;&#96;); }
    r.writeHead(ten.includes(t) ? (t === b ? 503 : 200) : 404); r.end('{}');
  }).listen(Number(a), 'localhost');
  canh();
}

if (viec === 'start') {
  if (existsSync(GOC)) { console.log('sau-viec/ already exists: run "stop" first'); process.exit(1); }
  const kho = join(GOC, 'kho'); const la = [];
  for (const x of ['anh', 'nhac', 'du-an', 'tai-ve']) for (const y of ['cu', 'moi', 'khac']) { const d = join(kho, x, y); mkdirSync(d, { recursive: true }); la.push(d); for (let i = 0; i &lt; 4; i++) writeFileSync(join(d, &#96;t&#36;{i}.dat&#96;), Buffer.alloc(randomInt(20, 200) * 1024)); }
  const to = &#96;&#36;{randomBytes(3).toString('hex')}.bak&#96;; writeFileSync(join(chon(la), to), Buffer.alloc(60 * 1024 * 1024, 1));
  mkdirSync(join(GOC, 'log'));
  const dong = randomInt(20, 90), hong = randomInt(60, 170); let vao = '', ung = '', ma = '';
  for (let i = 0; i &lt; 200; i++) {
    const rid = randomBytes(4).toString('hex'), t = new Date(Date.UTC(2026, 11, 28, 3, 0, i * 7)).toISOString(), loi = i === hong || i % 41 === 7;
    if (i === hong) ma = rid;
    vao += &#96;127.0.0.1 - - [&#36;{t}] "POST /api/order HTTP/1.1" &#36;{loi ? 500 : 200} rid=&#36;{rid}&#92;n&#96;;
    ung += JSON.stringify(loi ? { level: 'error', time: t, rid, msg: i === hong ? 'Cannot read properties of undefined' : 'out of stock', stack: &#96;Error&#92;n    at order (order.js:&#36;{i === hong ? dong : 12}:9)&#92;n    at main (server.js:88:3)&#96; } : { level: 'info', time: t, rid, msg: 'ok' }) + '&#92;n';
  }
  writeFileSync(join(GOC, 'log', 'access.log'), vao); writeFileSync(join(GOC, 'log', 'app.log'), ung);
  const giu = join(GOC, 'bao-cao.txt'); writeFileSync(giu, 'report&#92;n');
  const cong = randomInt(19000, 19900), hu = chon(['price', 'stock', 'reviews', 'delivery', 'offers']);
  const chay = (...x) =&gt; { const p = spawn(process.execPath, [TOI, ...x], { detached: true, stdio: 'ignore', env: { ...process.env, SAU_VIEC_CO: join(GOC, '.stop') } }); p.unref(); return p.pid; };
  const p = [chay('m1'), chay('m2', giu), chay('m3', cong, hu)];
  writeFileSync(join(GOC, '.dap-an'), [p[0], to, p[1], cong, &#96;order.js:&#36;{dong}&#96;, hu].map((x, i) =&gt; bam(i + 1, x)).join('&#92;n'));
  writeFileSync(join(GOC, 'tra-loi.txt'), '1=&#92;n2=&#92;n3=&#92;n4=&#92;n5=&#92;n6=&#92;n');
  console.log(&#96;1. Which PID keeps one core completely busy?
2. Something in sau-viec/kho takes 60 MB. What is the file called?
3. Which PID holds sau-viec/bao-cao.txt open?
4. One of these programs listens on a port between 19000 and 19900. Which port?
5. A customer sends the code &#36;{ma}. Which file and line failed? (like order.js:1)
6. Open http://localhost:&lt;port from 4&gt;. Which /api/... call fails? (the last word)
Write the answers into sau-viec/tra-loi.txt, then: node sau-viec.mjs check&#96;);
}

if (viec === 'check') {
  const dap = readFileSync(join(GOC, '.dap-an'), 'utf8').split('&#92;n'); let diem = 0;
  for (const d of readFileSync(join(GOC, 'tra-loi.txt'), 'utf8').split('&#92;n').filter(Boolean)) {
    const [so, x = ''] = d.split('='); const dung = bam(Number(so), x) === dap[so - 1]; diem += dung;
    console.log(&#96;&#36;{so}  &#36;{dung ? 'right' : x.trim() ? 'not yet' : 'empty'}&#96;);
  }
  console.log(&#96;score: &#36;{diem}/6&#96;);
}

if (viec === 'stop') {
  writeFileSync(join(GOC, '.stop'), '');          // the three programs see this and leave on their own
  setTimeout(() =&gt; { rmSync(GOC, { recursive: true }); console.log('stopped and removed'); }, 3000);
}</code></pre>
<p>Run it, then grade an empty sheet:</p>
<pre><code class="language-bash">node sau-viec.mjs start
node sau-viec.mjs check</code></pre>
<div class="out">1. Which PID keeps one core completely busy?
2. Something in sau-viec/kho takes 60 MB. What is the file called?
3. Which PID holds sau-viec/bao-cao.txt open?
4. One of these programs listens on a port between 19000 and 19900. Which port?
5. A customer sends the code c6ade7a9. Which file and line failed? (like order.js:1)
6. Open http://localhost:&lt;port from 4&gt;. Which /api/... call fails? (the last word)
Write the answers into sau-viec/tra-loi.txt, then: node sau-viec.mjs check
1  empty
2  empty
3  empty
4  empty
5  empty
6  empty
score: 0/6</div>
<p>Your customer code and numbers will be different. A PID is the number of a process, and job 6 only needs the last word of the address.</p>
<h3>Six people behind you</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🌀</span><div class="lz-nbody"><div class="lz-ntitle">Job 1</div><div class="lz-nsub">"The fan has been loud for a while, what is running?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Job 2</div><div class="lz-nsub">"This folder has only a few small files, why is it so big?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔒</span><div class="lz-nbody"><div class="lz-ntitle">Job 3</div><div class="lz-nsub">"I cannot delete the report, it says some program has it open."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🚪</span><div class="lz-nbody"><div class="lz-ntitle">Job 4</div><div class="lz-nsub">"Which port was the test site on? I forgot."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Job 5</div><div class="lz-nsub">"A customer sent this code. Where did it break?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">🕸️</span><div class="lz-nbody"><div class="lz-ntitle">Job 6</div><div class="lz-nsub">"The page opens, but one box is missing."</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trying to delete the report in job 3.</strong> The practice program opens the file in a way that still allows deletion, so on Windows too the delete <strong>really happens</strong>. In real life the message comes from programs that open a file for themselves alone. Your job is only to find who holds it.</p></div>
<h3>Six jobs, six ways in</h3>
<table><thead><tr><th>Job</th><th>Windows 11</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>1. Who keeps a core busy</td><td>Task Manager, Details</td><td>Activity Monitor, CPU</td><td>System Monitor</td></tr>
<tr><td>2. Where is the big file</td><td>Settings, Storage, or sort by size</td><td>Finder, search by size</td><td>Filelight, Disk Usage Analyzer</td></tr>
<tr><td>3. Who holds the file</td><td>Resource Monitor, CPU</td><td>Activity Monitor, double-click, Open Files and Ports</td><td>GNOME: Search for Open Files</td></tr>
<tr><td>4. Which port</td><td>Resource Monitor, Network, Listening Ports</td><td>as for job 3</td><td>no window, use <code>ss</code></td></tr>
<tr><td>5. The log line for a code</td><td>an editor's search box</td><td>same as left</td><td>same as left</td></tr>
<tr><td>6. Which call fails</td><td>browser, DevTools, Network</td><td>same as left</td><td>same as left</td></tr>
</tbody></table>
<p>"No window" is an answer too: there, commands are all you have.</p>
<h3>The rules</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Guess</span><span class="lz-t">which tool will you open? Write it down</span><span class="lz-d">before opening anything</span></div>
  <div class="lz-step"><span class="lz-k">Window</span><span class="lz-t">find the answer, stop the time</span><span class="lz-d">write it into <code>tra-loi.txt</code></span></div>
  <div class="lz-step"><span class="lz-k">Command</span><span class="lz-t">find it again from zero, stop the time</span><span class="lz-d">without looking at the old answer</span></div>
  <div class="lz-step"><span class="lz-k">Compare</span><span class="lz-t">are both answers equal</span><span class="lz-d">if not, find out why</span></div>
</div>
<ul>
  <li>Write into <code>sau-viec/tra-loi.txt</code>, one line each as <code>number=answer</code>, then run <code>node sau-viec.mjs check</code>.</li>
  <li>Do not use Quit, End task or <code>kill</code> on anything. Your job is to <strong>find</strong>, not to stop.</li>
  <li>At most six minutes per job and round. When the time is up, open a hint.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — three processes, all called <code>node</code>.</strong> Your machine may be running other <code>node</code> programs that do real work, such as a test server or an editor. The same name does not mean the same thing. Switch on the <strong>Command line</strong> column or double-click for details. This is exactly how people end up stopping a colleague's program.</p></div>
<h3>Hints in three levels</h3>
<p><strong>Level 1: ask the right question</strong></p>
<ul>
  <li>Job 1: which number means "one whole core" on your machine? Windows and macOS count differently.</li>
  <li>Job 2: search by <strong>size</strong>, not by name.</li>
  <li>Jobs 3 and 4 are one question: "which process has what open".</li>
  <li>Job 5: which notebook says <strong>what</strong> went wrong, and which only <strong>that</strong> something did?</li>
  <li>Job 6: which earlier answer do you need for the address?</li>
</ul>
<p><strong>Level 2: where to look</strong></p>
<ul>
  <li>Job 1: <code>top</code>, or <code>ps</code> sorted by CPU. On Windows: 100 divided by the number of processors.</li>
  <li>Job 2: <code>find</code> has a <code>-size</code> flag. PowerShell: <code>Get-ChildItem -Recurse</code>, then sort by <code>Length</code>.</li>
  <li>Job 3: <code>lsof</code> with the file name. Windows has no built-in command; the window wins.</li>
  <li>Job 4: <code>lsof -iTCP</code>, <code>ss -ltnp</code>, <code>Get-NetTCPConnection -State Listen</code>.</li>
  <li>Job 5: <code>grep</code> the code in <code>log/app.log</code>, then <code>jq -r .stack</code>. Other errors were added to mislead you.</li>
  <li>Job 6: open Network and <strong>only then</strong> load the page. With commands: a <code>curl</code> loop over five addresses.</li>
</ul>
<p><strong>Level 3: where you learned it</strong></p>
<ul>
  <li>Job 1: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5</a>. Job 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a>.</li>
  <li>Jobs 3 and 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-12-bang-tra">21.12</a>. Job 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6</a>. Job 6: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7</a>.</li>
</ul>
<h3>Clean up</h3>
<p>When you are done, clean up at once, even before celebrating:</p>
<pre><code class="language-bash">node sau-viec.mjs stop</code></pre>
<div class="out">stopped and removed</div>
<p>If you forget, the three processes end after 40 minutes, but the 60 MB folder stays. Check it the way you learned in job 1: is any <code>sau-viec.mjs</code> process left?</p>
<h3>Grade yourself</h3>
<table><thead><tr><th>Part</th><th>Points</th><th>Reached when</th></tr></thead><tbody>
<tr><td>Answers</td><td>6</td><td><code>check</code> prints <code>score: 6/6</code></td></tr>
<tr><td>Two ways</td><td>6</td><td>every job done with a window and a command, same answer; "no window" counts</td></tr>
<tr><td>Right tool guessed</td><td>3</td><td>at least five of six guesses right before opening</td></tr>
<tr><td>Penalty</td><td>−3</td><td>you stopped a program that does not belong to the room</td></tr>
</tbody></table>
<p>12 points or more: you can use these tools with someone standing next to you. Below 9: do it again next week, with completely different numbers.</p>
<h3>Harder, please</h3>
<ul>
  <li>All six again with commands only, in under five minutes.</li>
  <li>Add one command per job to your <code>tra.tsv</code> from <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-12-bang-tra">Lesson 21.12</a>.</li>
  <li>Let a friend run <code>start</code>, and enter the machine only over SSH. Which jobs are impossible now?</li>
</ul>
<h3>Questions to think about</h3>
<ul>
  <li>Which job is clearly faster in a window? Which with a command? Why?</li>
  <li>Was there a job where both ways gave different numbers and both were right?</li>
  <li>If Windows renamed all its menus tomorrow, how much of this lesson could you still use?</li>
</ul>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PID</span><span class="v">the number of a process; a new number every time it starts</span></div>
  <div class="kv"><span class="k">Listening port</span><span class="v">the door a program opens to wait for callers</span></div>
  <div class="kv"><span class="k">Command line</span><span class="v">the program's name with everything it was started with</span></div>
  <div class="kv"><span class="k">Cross-check</span><span class="v">asking the same question with two different tools</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
  <li>Guess the tool before you open it. A wrong guess teaches you too.</li>
  <li>Two ways, one answer. A difference means the wrong column or another way of counting.</li>
  <li>The same name is not the same program: read the command line.</li>
  <li>Clean up what you set up, then check that it is gone.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-10-quiz">22.10, the chapter quiz</a>.</p>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/view-information-about-processes-actmntr1001/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Apple: information about processes</span><span class="lc-sub">for jobs 1, 3 and 4 on a Mac</span></span>
</a>
<a class="link-card" href="https://help.gnome.org/gnome-system-monitor/process-identify-file.html" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">GNOME: which program uses a file</span><span class="lc-sub">for job 3 on Linux</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.9 · Phòng tập</span>
<h2>Phòng tập: sáu việc, mỗi việc làm hai lần</h2>
<p class="lead">Biết tên công cụ thì dễ. Lúc có người đứng sau lưng chờ, tay phải tự tìm tới đúng cửa sổ, đúng cột. Phòng tập này dựng sáu chuyện nho nhỏ ngay trên máy bạn, mỗi lần chạy ra số khác. Bạn làm mỗi việc <strong>hai lần</strong>: lần một bằng cửa sổ, lần hai bằng lệnh. Hai cách phải ra <strong>cùng một đáp án</strong>. Không ra thì bạn đang đọc nhầm cột.</p>
<div class="callout ok">
<p><strong>Bạn sẽ luyện:</strong></p>
<ul>
  <li>Từ câu hỏi chọn ngay công cụ, không mở lần lượt từng cái.</li>
  <li>Kiểm một công cụ bằng một công cụ khác.</li>
  <li>Biết việc nào cửa sổ nhanh hơn, việc nào lệnh nhanh hơn.</li>
  <li>Dọn sạch những gì mình bày ra.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Bạn cần:</strong> Node.js, một trình duyệt, và máy của chính bạn. Không cần mạng, không cần quyền quản trị. Đã chạy thật trọn vẹn trên macOS. Trên Windows đã chạy phần dựng, chấm, dọn và giải năm việc bằng lệnh; riêng việc 3, tìm bằng cửa sổ Resource Monitor, thì <strong>chưa thử</strong>. Trên Fedora đã chạy phần dựng, chấm và dọn. Cách tìm đáp án thì theo từng hệ.</p>
</div>
<p>Chương trình dựng ra ba tiến trình nhỏ, một thư mục và hai tệp log, tất cả nằm trong thư mục <code>sau-viec</code>. Một tiến trình cố tình làm bận một nhân CPU, nên quạt có thể kêu. Chúng tự tắt sau 40 phút, hoặc ngay khi bạn gõ <code>stop</code>.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Đó là thời gian cho <strong>ba việc đầu</strong>, cả hai lượt. Đủ sáu việc mất chừng 40 phút.</p>
<h4>Bước 0: dựng</h4>
<p>Tạo một thư mục trống, lưu tệp này thành <code>sau-viec.mjs</code>. Đọc nó cũng không lộ đáp án, vì mọi giá trị được chọn lúc chạy:</p>
<pre><code class="language-bash">// sau-viec.mjs — practice room: six jobs, new values every time. Local only, no packages.
// node sau-viec.mjs start | check | stop
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createHash, randomInt, randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, openSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = join(process.cwd(), 'sau-viec'), TOI = fileURLToPath(import.meta.url);
const bam = (so, x) =&gt; createHash('sha256').update(&#96;22.9:&#36;{so}:&#36;{String(x).trim().toLowerCase()}&#96;).digest('hex');
const chon = (a) =&gt; a[randomInt(a.length)];
const [viec, a, b] = process.argv.slice(2);

// ---- small background programs: each ends when "stop" is asked for, or after 40 minutes
const HET = Date.now() + 40 * 60e3, CO = process.env.SAU_VIEC_CO, xong = () =&gt; existsSync(CO) || Date.now() &gt; HET;
const canh = () =&gt; setInterval(() =&gt; xong() &amp;&amp; process.exit(0), 500);
if (viec === 'm1') { let n = 0; while (n % 5e7 || !xong()) n++; process.exit(0); }
if (viec === 'm2') { openSync(a, 'a'); canh(); }
if (viec === 'm3') {
  const ten = ['price', 'stock', 'reviews', 'delivery', 'offers'];
  http.createServer((q, r) =&gt; {
    const t = q.url.slice(5);
    if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(&#96;&lt;!doctype html&gt;&lt;title&gt;Shop&lt;/title&gt;&lt;h1&gt;Shop&lt;/h1&gt;&lt;script&gt;for (const t of &#36;{JSON.stringify(ten)}) fetch('/api/' + t);&lt;/script&gt;&#96;); }
    r.writeHead(ten.includes(t) ? (t === b ? 503 : 200) : 404); r.end('{}');
  }).listen(Number(a), 'localhost');
  canh();
}

if (viec === 'start') {
  if (existsSync(GOC)) { console.log('sau-viec/ already exists: run "stop" first'); process.exit(1); }
  const kho = join(GOC, 'kho'); const la = [];
  for (const x of ['anh', 'nhac', 'du-an', 'tai-ve']) for (const y of ['cu', 'moi', 'khac']) { const d = join(kho, x, y); mkdirSync(d, { recursive: true }); la.push(d); for (let i = 0; i &lt; 4; i++) writeFileSync(join(d, &#96;t&#36;{i}.dat&#96;), Buffer.alloc(randomInt(20, 200) * 1024)); }
  const to = &#96;&#36;{randomBytes(3).toString('hex')}.bak&#96;; writeFileSync(join(chon(la), to), Buffer.alloc(60 * 1024 * 1024, 1));
  mkdirSync(join(GOC, 'log'));
  const dong = randomInt(20, 90), hong = randomInt(60, 170); let vao = '', ung = '', ma = '';
  for (let i = 0; i &lt; 200; i++) {
    const rid = randomBytes(4).toString('hex'), t = new Date(Date.UTC(2026, 11, 28, 3, 0, i * 7)).toISOString(), loi = i === hong || i % 41 === 7;
    if (i === hong) ma = rid;
    vao += &#96;127.0.0.1 - - [&#36;{t}] "POST /api/order HTTP/1.1" &#36;{loi ? 500 : 200} rid=&#36;{rid}&#92;n&#96;;
    ung += JSON.stringify(loi ? { level: 'error', time: t, rid, msg: i === hong ? 'Cannot read properties of undefined' : 'out of stock', stack: &#96;Error&#92;n    at order (order.js:&#36;{i === hong ? dong : 12}:9)&#92;n    at main (server.js:88:3)&#96; } : { level: 'info', time: t, rid, msg: 'ok' }) + '&#92;n';
  }
  writeFileSync(join(GOC, 'log', 'access.log'), vao); writeFileSync(join(GOC, 'log', 'app.log'), ung);
  const giu = join(GOC, 'bao-cao.txt'); writeFileSync(giu, 'report&#92;n');
  const cong = randomInt(19000, 19900), hu = chon(['price', 'stock', 'reviews', 'delivery', 'offers']);
  const chay = (...x) =&gt; { const p = spawn(process.execPath, [TOI, ...x], { detached: true, stdio: 'ignore', env: { ...process.env, SAU_VIEC_CO: join(GOC, '.stop') } }); p.unref(); return p.pid; };
  const p = [chay('m1'), chay('m2', giu), chay('m3', cong, hu)];
  writeFileSync(join(GOC, '.dap-an'), [p[0], to, p[1], cong, &#96;order.js:&#36;{dong}&#96;, hu].map((x, i) =&gt; bam(i + 1, x)).join('&#92;n'));
  writeFileSync(join(GOC, 'tra-loi.txt'), '1=&#92;n2=&#92;n3=&#92;n4=&#92;n5=&#92;n6=&#92;n');
  console.log(&#96;1. Which PID keeps one core completely busy?
2. Something in sau-viec/kho takes 60 MB. What is the file called?
3. Which PID holds sau-viec/bao-cao.txt open?
4. One of these programs listens on a port between 19000 and 19900. Which port?
5. A customer sends the code &#36;{ma}. Which file and line failed? (like order.js:1)
6. Open http://localhost:&lt;port from 4&gt;. Which /api/... call fails? (the last word)
Write the answers into sau-viec/tra-loi.txt, then: node sau-viec.mjs check&#96;);
}

if (viec === 'check') {
  const dap = readFileSync(join(GOC, '.dap-an'), 'utf8').split('&#92;n'); let diem = 0;
  for (const d of readFileSync(join(GOC, 'tra-loi.txt'), 'utf8').split('&#92;n').filter(Boolean)) {
    const [so, x = ''] = d.split('='); const dung = bam(Number(so), x) === dap[so - 1]; diem += dung;
    console.log(&#96;&#36;{so}  &#36;{dung ? 'right' : x.trim() ? 'not yet' : 'empty'}&#96;);
  }
  console.log(&#96;score: &#36;{diem}/6&#96;);
}

if (viec === 'stop') {
  writeFileSync(join(GOC, '.stop'), '');          // the three programs see this and leave on their own
  setTimeout(() =&gt; { rmSync(GOC, { recursive: true }); console.log('stopped and removed'); }, 3000);
}</code></pre>
<p>Chạy, rồi chấm thử tờ giấy trắng:</p>
<pre><code class="language-bash">node sau-viec.mjs start
node sau-viec.mjs check</code></pre>
<div class="out">1. Which PID keeps one core completely busy?
2. Something in sau-viec/kho takes 60 MB. What is the file called?
3. Which PID holds sau-viec/bao-cao.txt open?
4. One of these programs listens on a port between 19000 and 19900. Which port?
5. A customer sends the code c6ade7a9. Which file and line failed? (like order.js:1)
6. Open http://localhost:&lt;port from 4&gt;. Which /api/... call fails? (the last word)
Write the answers into sau-viec/tra-loi.txt, then: node sau-viec.mjs check
1  empty
2  empty
3  empty
4  empty
5  empty
6  empty
score: 0/6</div>
<p>Mã khách và các con số của bạn sẽ khác. Trong đề, PID là số của tiến trình, còn câu 6 chỉ cần ghi từ cuối của địa chỉ.</p>
<h3>Sáu người đứng sau lưng</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🌀</span><div class="lz-nbody"><div class="lz-ntitle">Việc 1</div><div class="lz-nsub">"Quạt kêu nãy giờ, cái gì đang chạy vậy?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Việc 2</div><div class="lz-nsub">"Thư mục có mấy tệp nhỏ thôi mà sao nặng thế?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔒</span><div class="lz-nbody"><div class="lz-ntitle">Việc 3</div><div class="lz-nsub">"Xoá báo cáo không được, nó bảo đang có chương trình mở."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🚪</span><div class="lz-nbody"><div class="lz-ntitle">Việc 4</div><div class="lz-nsub">"Web thử chạy ở cổng mấy, em quên rồi."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Việc 5</div><div class="lz-nsub">"Khách gửi cái mã này, hỏng ở đâu?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">🕸️</span><div class="lz-nbody"><div class="lz-ntitle">Việc 6</div><div class="lz-nsub">"Trang hiện ra nhưng thiếu một ô."</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá thử bản báo cáo ở việc 3.</strong> Chương trình trong phòng tập mở tệp theo kiểu vẫn cho xoá, nên trên Windows cũng <strong>xoá được thật</strong>. Ngoài đời, câu báo lỗi kia đến từ chương trình mở tệp cho riêng mình. Việc của bạn chỉ là tìm ai đang giữ.</p></div>
<h3>Sáu việc, sáu lối vào</h3>
<table><thead><tr><th>Việc</th><th>Windows 11</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>1. Ai làm bận một nhân</td><td>Task Manager, Details</td><td>Activity Monitor, CPU</td><td>System Monitor</td></tr>
<tr><td>2. Tệp to nằm đâu</td><td>Settings, Storage, hoặc xếp theo cỡ</td><td>Finder, tìm theo cỡ</td><td>Filelight, Disk Usage Analyzer</td></tr>
<tr><td>3. Ai giữ tệp</td><td>Resource Monitor, CPU</td><td>Activity Monitor, bấm đúp, Open Files and Ports</td><td>GNOME: Search for Open Files</td></tr>
<tr><td>4. Cổng nào</td><td>Resource Monitor, Network, Listening Ports</td><td>như việc 3</td><td>không có cửa sổ, dùng <code>ss</code></td></tr>
<tr><td>5. Dòng log theo mã</td><td>trình soạn thảo, ô tìm kiếm</td><td>như bên trái</td><td>như bên trái</td></tr>
<tr><td>6. Lần gọi nào hỏng</td><td>trình duyệt, DevTools, Network</td><td>như bên trái</td><td>như bên trái</td></tr>
</tbody></table>
<p>Cột nào ghi "không có cửa sổ" cũng là một câu trả lời: ở đó bạn chỉ có lệnh.</p>
<h3>Luật chơi</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đoán</span><span class="lz-t">đoán mở công cụ nào, viết ra</span><span class="lz-d">trước khi mở</span></div>
  <div class="lz-step"><span class="lz-k">Cửa sổ</span><span class="lz-t">tìm đáp án, bấm giờ</span><span class="lz-d">ghi vào <code>tra-loi.txt</code></span></div>
  <div class="lz-step"><span class="lz-k">Lệnh</span><span class="lz-t">tìm lại từ đầu, bấm giờ</span><span class="lz-d">không nhìn đáp án cũ</span></div>
  <div class="lz-step"><span class="lz-k">So</span><span class="lz-t">hai đáp án có trùng không</span><span class="lz-d">không trùng thì tìm vì sao</span></div>
</div>
<ul>
  <li>Ghi vào <code>sau-viec/tra-loi.txt</code>, mỗi dòng dạng <code>số=đáp án</code>, rồi chạy <code>node sau-viec.mjs check</code>.</li>
  <li>Không dùng Quit, End task hay <code>kill</code> với tiến trình nào. Việc của bạn là <strong>tìm</strong>, không phải dừng.</li>
  <li>Mỗi việc tối đa sáu phút một lượt. Hết giờ thì mở gợi ý.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba tiến trình cùng tên <code>node</code>.</strong> Máy bạn có thể còn nhiều <code>node</code> khác đang chạy việc thật, như máy chủ thử hay trình soạn thảo. Tên giống nhau không có nghĩa là cùng một thứ. Hãy bật cột <strong>dòng lệnh</strong> (Command line) hoặc bấm đúp để xem chi tiết. Đây chính là lỗi khiến người ta dừng nhầm chương trình của đồng nghiệp.</p></div>
<h3>Gợi ý ba bậc</h3>
<p><strong>Bậc 1: hỏi đúng câu</strong></p>
<ul>
  <li>Việc 1: con số nào là "trọn một nhân" trên máy bạn? Windows và macOS tính khác nhau.</li>
  <li>Việc 2: tìm theo <strong>cỡ</strong>, không theo tên.</li>
  <li>Việc 3 và 4: hai câu này là một câu: "tiến trình nào đang mở thứ gì".</li>
  <li>Việc 5: cuốn sổ nào ghi <strong>lỗi gì</strong>, cuốn nào chỉ ghi <strong>có lỗi</strong>?</li>
  <li>Việc 6: địa chỉ trang lấy từ đáp án nào?</li>
</ul>
<p><strong>Bậc 2: nhìn vào đâu</strong></p>
<ul>
  <li>Việc 1: <code>top</code>, hoặc <code>ps</code> xếp theo CPU. Windows: 100 chia số luồng.</li>
  <li>Việc 2: <code>find</code> có cờ <code>-size</code>. PowerShell: <code>Get-ChildItem -Recurse</code> rồi xếp theo <code>Length</code>.</li>
  <li>Việc 3: <code>lsof</code> đi với tên tệp. Windows không có lệnh sẵn, cửa sổ thắng.</li>
  <li>Việc 4: <code>lsof -iTCP</code>, <code>ss -ltnp</code>, <code>Get-NetTCPConnection -State Listen</code>.</li>
  <li>Việc 5: <code>grep</code> mã trong <code>log/app.log</code>, rồi <code>jq -r .stack</code>. Có nhiều lỗi khác được đặt vào để đánh lạc hướng.</li>
  <li>Việc 6: mở Network rồi <strong>mới</strong> tải trang. Bằng lệnh thì một vòng lặp <code>curl</code> qua năm địa chỉ.</li>
</ul>
<p><strong>Bậc 3: chỗ đã học</strong></p>
<ul>
  <li>Việc 1: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5</a>. Việc 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a>.</li>
  <li>Việc 3 và 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-12-bang-tra">21.12</a>. Việc 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6</a>. Việc 6: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7</a>.</li>
</ul>
<h3>Dọn</h3>
<p>Làm xong thì dọn ngay, trước cả khi ăn mừng:</p>
<pre><code class="language-bash">node sau-viec.mjs stop</code></pre>
<div class="out">stopped and removed</div>
<p>Nếu quên, ba tiến trình tự tắt sau 40 phút, nhưng thư mục 60 MB vẫn còn. Tự kiểm lại bằng chính cách bạn vừa học ở việc 1: còn tiến trình <code>sau-viec.mjs</code> nào không?</p>
<h3>Tự chấm điểm</h3>
<table><thead><tr><th>Mục</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Đáp án</td><td>6</td><td><code>check</code> in <code>score: 6/6</code></td></tr>
<tr><td>Hai đường</td><td>6</td><td>mỗi việc có cả cửa sổ và lệnh, cùng đáp án; "không có cửa sổ" cũng tính</td></tr>
<tr><td>Đoán đúng công cụ</td><td>3</td><td>ít nhất năm trên sáu lần đoán đúng trước khi mở</td></tr>
<tr><td>Trừ điểm</td><td>−3</td><td>dừng nhầm một chương trình không phải của phòng tập</td></tr>
</tbody></table>
<p>Từ 12 điểm: bạn dùng được các công cụ này khi có người đứng cạnh. Dưới 9: tuần sau làm lại, số sẽ khác hẳn.</p>
<h3>Muốn khó hơn</h3>
<ul>
  <li>Làm lại cả sáu chỉ bằng lệnh, dưới năm phút.</li>
  <li>Viết một dòng lệnh cho mỗi việc vào tệp <code>tra.tsv</code> của <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-12-bang-tra">Bài 21.12</a>.</li>
  <li>Nhờ bạn cùng nhóm chạy <code>start</code>, còn bạn chỉ được vào máy qua SSH. Việc nào không làm được nữa?</li>
</ul>
<h3>Câu hỏi suy ngẫm</h3>
<ul>
  <li>Việc nào cửa sổ nhanh hơn hẳn? Việc nào lệnh nhanh hơn hẳn? Vì sao?</li>
  <li>Có việc nào hai cách ra hai con số khác nhau, mà cả hai đều đúng?</li>
  <li>Nếu ngày mai Windows đổi hết tên menu, bạn còn dùng lại được bao nhiêu phần của bài này?</li>
</ul>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PID</span><span class="v">số của một tiến trình; mỗi lần chạy là một số mới</span></div>
  <div class="kv"><span class="k">Cổng đang nghe</span><span class="v">cửa mà một chương trình mở ra để chờ người gọi tới</span></div>
  <div class="kv"><span class="k">Dòng lệnh (command line)</span><span class="v">tên chương trình cùng mọi tham số lúc nó được chạy</span></div>
  <div class="kv"><span class="k">Kiểm chéo</span><span class="v">hỏi cùng một câu bằng hai công cụ khác nhau</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đoán công cụ trước khi mở. Đoán sai cũng là học.</li>
  <li>Hai đường, một đáp án. Lệch nhau là đọc nhầm cột hoặc khác cách tính.</li>
  <li>Tên giống nhau chưa phải cùng một chương trình: xem dòng lệnh.</li>
  <li>Bày ra thì dọn, rồi kiểm lại là đã sạch.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-10-quiz">22.10, kiểm tra cuối chương</a>.</p>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/view-information-about-processes-actmntr1001/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Apple: xem thông tin về tiến trình</span><span class="lc-sub">cho việc 1, 3 và 4 trên Mac</span></span>
</a>
<a class="link-card" href="https://help.gnome.org/gnome-system-monitor/process-identify-file.html" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">GNOME: tìm chương trình đang giữ tệp</span><span class="lc-sub">cho việc 3 trên Linux</span></span>
</a>
</div>
`,
};
