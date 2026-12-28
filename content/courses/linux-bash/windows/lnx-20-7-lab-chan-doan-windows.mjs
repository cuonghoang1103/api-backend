export default {
  title: "20.7 — Lab: five problems on one Windows machine|||20.7 — Phòng tập: năm sự cố trên một máy Windows",
  slug: "lnx-20-7-lab-chan-doan-windows",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Dựng năm sự cố thật bằng một script, chẩn đoán bằng bằng chứng, sửa nhỏ nhất, tự chấm rồi dọn sạch. Không cần quyền quản trị.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.7 · Lab</span>
<h2>Lab: five problems on one Windows machine</h2>
<p class="lead">Monday morning, and you inherit a Windows laptop. The dev server will not start, Node reports a strange version, a log file refuses to be deleted, and the checking script always says "done" even though nothing is right. Five problems, all of which appeared in this chapter. This time nobody tells you where they are.</p>
<div class="callout ok">
<p><strong>You will practise:</strong></p>
<ul>
  <li>Going from symptom to evidence before fixing anything.</li>
  <li>Choosing the right PowerShell command for each kind of problem without looking it up.</li>
  <li>Making the smallest possible fix, then proving it worked.</li>
  <li>Cleaning up without stopping someone else's program.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>You need:</strong> Windows 10 or 11, Node, PowerShell 5.1 or 7. No administrator rights, no network, nothing to install. Everything lives in one folder, <code>lab-win</code>, and a script cleans it up. Tested for real on both versions of PowerShell.</p>
</div>
<h3>Step 0: build the lab</h3>
<p>In the <code>hoc-windows</code> folder, use VS Code to save the three files below. Save them with the encoding <strong>UTF-8 with BOM</strong> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Lesson 20.4</a> explains why).</p>
<p>The first file, <code>dung-lab.ps1</code> (build). You may read it to be sure it does no harm, but reading closely gives the answers away. A fair way: let a teammate read it while you only run it.</p>
<pre><code class="language-powershell"><span class="tok-comment"># dung-lab.ps1: create five problems inside the lab-win folder</span>
<span class="tok-comment"># Run it with a leading dot so it can change this window's PATH: . .&#92;dung-lab.ps1</span>
$goc = Join-Path $PWD 'lab-win'
if (Test-Path $goc) { Write-Host 'Da co lab-win. Chay don-lab.ps1 truoc.'; return }
New-Item -ItemType Directory "$goc&#92;cong-cu", "$goc&#92;log" | Out-Null

Set-Content "$goc&#92;cong-cu&#92;node.cmd" -Encoding Ascii -Value '@echo v12.0.0'
$env:Path = "$goc&#92;cong-cu;$env:Path"
$nodeThat = (Get-Command node.exe).Source

Set-Content "$goc&#92;nen.js" -Encoding Ascii -Value 'require("http").createServer((q, r) =&gt; r.end("cu")).listen(21620, "127.0.0.1")'
Set-Content "$goc&#92;may-chu.js" -Encoding Ascii -Value @'
const fs = require("fs");
const env = {};
for (const d of fs.readFileSync(__dirname + "/.env", "utf8").split(/&#92;r?&#92;n/)) { const i = d.indexOf("="); if (i &gt; 0) env[d.slice(0, i)] = d.slice(i + 1); }
const cong = Number(env.PORT || 21620);
require("http").createServer((q, r) =&gt; r.end("moi")).listen(cong, "127.0.0.1", () =&gt; console.log("dang nghe " + cong));
'@
'PORT=21621' | Out-File "$goc&#92;.env" -Encoding Unicode
Set-Content "$goc&#92;kiem.js" -Encoding Ascii -Value 'console.log("kiem cau hinh: HONG"); process.exit(3)'
Set-Content "$goc&#92;kiem.bat" -Encoding Ascii -Value "@echo off&#96;r&#96;nnode.exe &#96;"%~dp0kiem.js&#96;"&#96;r&#96;necho Da kiem xong"
Set-Content "$goc&#92;log&#92;cu.log" -Encoding Ascii -Value 'log cu'

$giu = "&#96;$f=[IO.File]::Open('$goc&#92;log&#92;cu.log','Open','Read','None'); Start-Sleep 7200"
$a = Start-Process $nodeThat -ArgumentList "&#96;"$goc&#92;nen.js&#96;"" -WindowStyle Hidden -PassThru
$b = Start-Process powershell -ArgumentList '-NoProfile', '-Command', "&#96;"$giu&#96;"" -WindowStyle Hidden -PassThru
Set-Content "$goc&#92;pid.txt" -Encoding Ascii -Value $a.Id, $b.Id
Start-Sleep 3
Write-Host 'Da dung xong. Nam su co dang cho ban trong lab-win.'</code></pre>
<p>The second file, <code>cham-lab.ps1</code> (mark):</p>
<pre><code class="language-powershell"><span class="tok-comment"># cham-lab.ps1: mark each problem</span>
$goc = Join-Path $PWD 'lab-win'
function Cham($so, $dat, $ten) { '{0} {1}  {2}' -f $so, $(if ($dat) { 'DAT ' } else { 'CHUA' }), $ten }
$env0 = Join-Path $goc '.env'
$dau = [IO.File]::ReadAllBytes($env0)
Cham 1 ((Get-Command node).Source -notlike "$goc*") 'node la ban that'
Cham 2 (-not (Get-NetTCPConnection -LocalPort 21620 -State Listen -ErrorAction SilentlyContinue)) 'cong 21620 da trong'
Cham 3 ($dau[0] -eq 0x50) '.env doc duoc'
Cham 4 (-not (Test-Path "$goc&#92;log&#92;cu.log")) 'cu.log da xoa'
cmd /c "&#96;"$goc&#92;kiem.bat&#96;" &gt;nul"
Cham 5 ($LASTEXITCODE -eq 3) 'kiem.bat bao dung ma 3'</code></pre>
<p>The third file, <code>don-lab.ps1</code> (clean up):</p>
<pre><code class="language-powershell"><span class="tok-comment"># don-lab.ps1: stop only the two processes the lab started, then delete lab-win</span>
$goc = Join-Path $PWD 'lab-win'
if (-not (Test-Path "$goc&#92;pid.txt")) { Write-Host 'Khong thay lab-win.'; return }
foreach ($so in Get-Content "$goc&#92;pid.txt") {
  $t = Get-CimInstance Win32_Process -Filter "ProcessId=$so"
  if ($t -and $t.CommandLine -like '*lab-win*') { Stop-Process -Id $so -Force }
}
Start-Sleep 1
Remove-Item $goc -Recurse -Force
$env:Path = ($env:Path -split ';' | Where-Object { $_ -ne "$goc&#92;cong-cu" }) -join ';'
Write-Host 'Da don.'</code></pre>
<p>Build it and mark it once. The dot and the space at the start of the first line are needed. <code>CHUA</code> means not yet, <code>DAT</code> means passed:</p>
<pre><code class="language-powershell">. .&#92;dung-lab.ps1
.&#92;cham-lab.ps1</code></pre>
<div class="out">Da dung xong. Nam su co dang cho ban trong lab-win.
1 CHUA  node la ban that
2 CHUA  cong 21620 da trong
3 CHUA  .env doc duoc
4 CHUA  cu.log da xoa
5 CHUA  kiem.bat bao dung ma 3</div>
<p>If the scripts are blocked, open the smallest scope as in Lesson 20.4: <code>Set-ExecutionPolicy RemoteSigned -Scope Process</code>. Do the whole lab in <strong>the same window</strong>.</p>
<h3>Five tickets</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1</div><div class="lz-nsub">"<code>node -v</code> says v12, but I just installed a new version."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2</div><div class="lz-nsub">"<code>node.exe lab-win&#92;may-chu.js</code> says the port is in use. I have nothing open."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3</div><div class="lz-nsub">"I wrote <code>PORT=21621</code> in <code>.env</code>, and the server still wants port 21620."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 4</div><div class="lz-nsub">"<code>lab-win&#92;log&#92;cu.log</code> cannot be deleted, even with VS Code closed."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 5</div><div class="lz-nsub">"<code>lab-win&#92;kiem.bat</code> says it is finished and CI is green, but the configuration is still broken."</div></div></div>
</div>
<h3>Rules of the game</h3>
<p>For each ticket write four lines <strong>before</strong> you fix it:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Guess</span><span class="lz-t">what you suspect</span><span class="lz-d">one sentence, on paper</span></div>
  <div class="lz-step"><span class="lz-k">Type</span><span class="lz-t">the command that checks it</span><span class="lz-d">read-only commands</span></div>
  <div class="lz-step"><span class="lz-k">See</span><span class="lz-t">the line of output that is your evidence</span><span class="lz-d">copy that exact line</span></div>
  <div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">the smallest change</span><span class="lz-d">then run <code>cham-lab.ps1</code> again</span></div>
</div>
<ul>
  <li>Do not restart the machine. A restart destroys the evidence, and you learn nothing.</li>
  <li>Do not use <code>Stop-Process -Name</code>. Stop by number only, once you know who that number is.</li>
  <li>Do not open an administrator window. No problem here needs it.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing ticket 2 and believing ticket 3 is fixed too.</strong> Once port 21620 is free, the server starts, so all looks well. But it is running on the <strong>default</strong> port, not the one you wrote. "It runs" is not "it runs correctly": read the line <code>dang nghe …</code> (listening on …).</p></div>
<h3>Hints in three levels</h3>
<p>Open one level at a time. Work five more minutes before going down to the next.</p>
<p><strong>Level 1: ask the right question</strong></p>
<ul>
  <li>Ticket 1: which file does the name <code>node</code> point to?</li>
  <li>Ticket 2: who holds the port, and who started it?</li>
  <li>Ticket 3: which bytes are really in the file?</li>
  <li>Ticket 4: which program has the file open?</li>
  <li>Ticket 5: whose exit code does the <code>.bat</code> file return?</li>
</ul>
<p><strong>Level 2: the tools</strong></p>
<ul>
  <li>Ticket 1: <code>where.exe</code>, <code>Get-Command -All</code>.</li>
  <li>Ticket 2: <code>Get-NetTCPConnection</code>, then <code>Get-CimInstance Win32_Process</code> to see the whole command line.</li>
  <li>Ticket 3: <code>Format-Hex</code>.</li>
  <li>Ticket 4: search the <code>CommandLine</code> of the running processes.</li>
  <li>Ticket 5: <code>$LASTEXITCODE</code> right after the run, then read the <code>.bat</code> file from the bottom up.</li>
</ul>
<p><strong>Level 3: where you learned it</strong></p>
<ul>
  <li>Tickets 1 and 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">Lesson 20.2</a>. Ticket 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Lesson 20.3</a>. Ticket 3: Lesson 20.2, the part on text encoding. Ticket 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">Lesson 20.5</a>.</li>
</ul>
<h3>Solutions (read only after trying)</h3>
<p><strong>Ticket 1.</strong> Ask for the path as well as the name:</p>
<pre><code class="language-powershell">node -v
where.exe node</code></pre>
<div class="out">v12.0.0
C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;cong-cu&#92;node.cmd
C:&#92;Program Files&#92;nodejs&#92;node.exe</div>
<p>There are two <code>node</code>s. The first is a <code>.cmd</code> file inside <code>lab-win&#92;cong-cu</code>, a folder that was put at the front of PATH in this window. In real life the culprit is usually an old installation or a version manager. Note that <code>node.exe</code>, written in full, still finds the real one, because the fake is called <code>node.cmd</code>.</p>
<p><strong>Ticket 2.</strong> From the port to a number, from the number to a command line:</p>
<pre><code class="language-powershell">node.exe lab-win&#92;may-chu.js 2&gt;&amp;1 | Select-String EADDR | Select-Object -First 1
$cong = Get-NetTCPConnection -LocalPort 21620 -State Listen
Get-CimInstance Win32_Process -Filter "ProcessId=$($cong.OwningProcess)" | Format-List Name, CommandLine</code></pre>
<div class="out">Error: listen EADDRINUSE: address already in use 127.0.0.1:21620

Name        : node.exe
CommandLine : "C:&#92;Program Files&#92;nodejs&#92;node.exe" "C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;nen.js"</div>
<p><code>CommandLine</code> tells you more than the name: "node" could be anything, while <code>nen.js</code> inside <code>lab-win</code> clearly belongs to this lab.</p>
<p><strong>Ticket 3.</strong> It looks right, but the bytes are not:</p>
<pre><code class="language-powershell">Get-Content lab-win&#92;.env
Format-Hex lab-win&#92;.env</code></pre>
<div class="out">PORT=21621

           Path: C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;.env

           00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F

00000000   FF FE 50 00 4F 00 52 00 54 00 3D 00 32 00 31 00  .þP.O.R.T.=.2.1.
00000010   36 00 32 00 31 00 0D 00 0A 00                    6.2.1.....</div>
<p><code>FF FE</code> at the start and <code>00</code> between the letters: this is UTF-16. The program reads UTF-8, finds no name <code>PORT</code>, and uses its default, 21620. Such a file appears when someone types <code>"PORT=21621" &gt; .env</code> in PowerShell 5.1.</p>
<p><strong>Ticket 4.</strong> Read the error, then find who holds the file:</p>
<pre><code class="language-powershell">try { Remove-Item lab-win&#92;log&#92;cu.log -ErrorAction Stop } catch { $_.Exception.Message }
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*cu.log*' -and $_.ProcessId -ne $PID } | Format-Table ProcessId, Name</code></pre>
<div class="out">The process cannot access the file 'C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;log&#92;cu.log' because it is being used by another process.

ProcessId Name
--------- ----
    24572 powershell.exe</div>
<p>Windows has no built-in command like <code>lsof</code>. Searching the command lines works when the path of the file is in one of them. If not, open Resource Monitor (<code>resmon</code>), the CPU tab, the <strong>Associated Handles</strong> box, and type the file name.</p>
<p><strong>Ticket 5.</strong> The check reports a failure, yet the file as a whole reports success:</p>
<pre><code class="language-powershell">cmd /c lab-win&#92;kiem.bat
"ma thoat: $LASTEXITCODE"
Get-Content lab-win&#92;kiem.bat</code></pre>
<div class="out">kiem cau hinh: HONG
Da kiem xong
ma thoat: 0
@echo off
node.exe "%~dp0kiem.js"
echo Da kiem xong</div>
<p>The exit code of a <code>.bat</code> file is that of its <strong>last command</strong>, here <code>echo</code>, which always succeeds. It is the same mistake a bash script without <code>set -e</code> makes.</p>
<p><strong>Fix all five, mark, clean up:</strong></p>
<pre><code class="language-powershell">$env:Path = ($env:Path -split ';' | Where-Object { $_ -notlike '*lab-win*' }) -join ';'                    # 1
Stop-Process -Id $cong.OwningProcess                                                                      # 2
'PORT=21621' | Set-Content lab-win&#92;.env -Encoding Ascii                                                   # 3
$giu = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*cu.log*' -and $_.ProcessId -ne $PID }
Stop-Process -Id $giu.ProcessId; Start-Sleep 1; Remove-Item lab-win&#92;log&#92;cu.log                            # 4
(Get-Content lab-win&#92;kiem.bat) -replace '^node.exe .*', '$0 || exit /b 3' | Set-Content lab-win&#92;kiem.bat -Encoding Ascii      # 5
Get-Content lab-win&#92;kiem.bat
.&#92;cham-lab.ps1
.&#92;don-lab.ps1</code></pre>
<div class="out">@echo off
node.exe "%~dp0kiem.js" || exit /b 3
echo Da kiem xong
1 DAT   node la ban that
2 DAT   cong 21620 da trong
3 DAT   .env doc duoc
4 DAT   cu.log da xoa
5 DAT   kiem.bat bao dung ma 3
Da don.</div>
<p>In ticket 5, <code>|| exit /b 3</code> means "if the command before it failed, leave with code 3". To keep the program's own code, use a separate line right below: <code>if errorlevel 1 exit /b %ERRORLEVEL%</code>. Do not merge it into <code>|| exit /b %ERRORLEVEL%</code>: when we ran that, it returned <strong>0</strong>, because <code>cmd</code> had replaced the variable before the program ran, exactly the trap from Lesson 20.5.</p>
<h3>Mark yourself</h3>
<table><thead><tr><th>What</th><th>Points</th></tr></thead><tbody>
<tr><td>Five <code>DAT</code> lines from <code>cham-lab.ps1</code></td><td>5</td></tr>
<tr><td>Evidence written down before the fix, for every ticket</td><td>2</td></tr>
<tr><td>No process stopped except the two that belong to the lab</td><td>1</td></tr>
<tr><td>The server prints <code>dang nghe 21621</code></td><td>1</td></tr>
<tr><td>You can explain how tickets 2 and 3 are connected</td><td>1</td></tr>
</tbody></table>
<p>With 8 points or more you are ready. Below 6, clean up, wait a day, build it again and work without the hints.</p>
<h3>Extra challenges</h3>
<ul>
  <li>Change <code>cham-lab.ps1</code> so that it returns exit code 1 while any ticket is open.</li>
  <li>Make a sixth ticket for a teammate: an <code>npm</code> script with bash syntax, or a <code>chay.sh</code> with CRLF.</li>
  <li>Do all five tickets again in ten minutes.</li>
</ul>
<h3>The Chapter 20 milestone</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Recognise</span><span class="lz-v">which window, which shell, which version</span></div>
  <div class="lz-layer"><span class="lz-k">Find</span><span class="lz-v">programs, settings, logs, permissions</span></div>
  <div class="lz-layer"><span class="lz-k">Control</span><span class="lz-v">files, processes, services, ports</span></div>
  <div class="lz-layer"><span class="lz-k">Automate</span><span class="lz-v">scripts with parameters, exit codes and <code>-WhatIf</code></span></div>
  <div class="lz-layer"><span class="lz-k">Work</span><span class="lz-v">Java and Node projects that run correctly, on the right side: Windows or WSL2</span></div>
</div>
<p>Tick each floor you can do without looking anything up. For a floor you are unsure of, go back to that one lesson; there is no need to repeat the chapter.</p>
<h3>What companies do</h3>
<p>A good support ticket has three parts: the symptom, the evidence, the change that was made. The next person on duty reads it and understands without asking. "I restarted it and now it works" is not a solution: the problem will come back, and nobody will know why the next time either.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Build the lab and write down the starting time.</li>
  <li>Work through the five tickets in any order, with all four lines for each.</li>
  <li>Run <code>cham-lab.ps1</code> until you have five <code>DAT</code> lines.</li>
  <li>Start the server, call <code>Invoke-RestMethod http://127.0.0.1:21621/</code>, see the word <code>moi</code> (new), then stop it with <code>Ctrl</code> + <code>C</code>.</li>
  <li>Run <code>don-lab.ps1</code> and check that <code>lab-win</code> is gone.</li>
</ol>
<p><strong>You pass when:</strong> someone else can read your notes and repeat all five diagnoses.</p>
</div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Symptom</span><span class="v">what the user sees</span></div>
  <div class="kv"><span class="k">Evidence</span><span class="v">the line of output that shows the cause</span></div>
  <div class="kv"><span class="k">Dot-source</span><span class="v">run a script as <code>. .&#92;x.ps1</code> so its variables stay in this window</span></div>
  <div class="kv"><span class="k">Handle</span><span class="v">a program's hold on a file it has open</span></div>
  <div class="kv"><span class="k"><code>CommandLine</code></span><span class="v">the full command that started a process</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
  <li>Symptom, guess, measure, small fix, proof. That order is right on every system.</li>
  <li>The same name may be a different file. The same text may be different bytes.</li>
  <li>"It runs" is not yet "it runs correctly".</li>
  <li>A swallowed exit code gives you a CI that is green and wrong.</li>
</ul>
<p>The last lesson of the chapter: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-8-quiz">20.8, the quiz</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Get-NetTCPConnection</span><span class="lc-sub">from a port to a process</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent" target="_blank" rel="noopener">
  <span class="lc-ico">📓</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Get-WinEvent</span><span class="lc-sub">when the evidence is in the Windows logs</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.7 · Phòng tập</span>
<h2>Phòng tập: năm sự cố trên một máy Windows</h2>
<p class="lead">Sáng thứ hai, bạn nhận bàn giao một laptop Windows. Máy chủ dev không lên, Node báo phiên bản lạ, một tệp log không xoá được, và script kiểm tra thì luôn nói "xong" dù chẳng có gì đúng. Năm sự cố, tất cả đã xuất hiện trong chương này. Lần này không ai chỉ cho bạn chúng nằm ở đâu.</p>
<div class="callout ok">
<p><strong>Bạn sẽ luyện:</strong></p>
<ul>
  <li>Đi từ triệu chứng tới bằng chứng trước khi sửa.</li>
  <li>Dùng đúng lệnh PowerShell cho từng loại sự cố, không nhìn bài.</li>
  <li>Sửa nhỏ nhất có thể, rồi chứng minh đã hết.</li>
  <li>Dọn dẹp mà không dừng nhầm chương trình của người khác.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Bạn cần:</strong> Windows 10 hoặc 11, Node, PowerShell 5.1 hoặc 7. Không cần quyền quản trị, không cần mạng, không cài gì. Mọi thứ nằm trong một thư mục <code>lab-win</code>, và có script dọn. Đã chạy thật trên cả hai bản PowerShell.</p>
</div>
<h3>Bước 0: dựng phòng tập</h3>
<p>Trong thư mục <code>hoc-windows</code>, dùng VS Code lưu ba tệp dưới đây. Lưu với mã hoá <strong>UTF-8 with BOM</strong> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Bài 20.4</a> giải thích vì sao).</p>
<p>Tệp thứ nhất, <code>dung-lab.ps1</code>. Bạn được đọc để biết nó không làm gì hại máy, nhưng đọc kỹ là lộ đáp án. Một cách công bằng: nhờ bạn cùng nhóm đọc, còn mình chỉ chạy.</p>
<pre><code class="language-powershell"><span class="tok-comment"># dung-lab.ps1: tạo năm sự cố trong thư mục lab-win</span>
<span class="tok-comment"># Chạy có dấu chấm ở đầu, để đổi được PATH của cửa sổ này: . .&#92;dung-lab.ps1</span>
$goc = Join-Path $PWD 'lab-win'
if (Test-Path $goc) { Write-Host 'Da co lab-win. Chay don-lab.ps1 truoc.'; return }
New-Item -ItemType Directory "$goc&#92;cong-cu", "$goc&#92;log" | Out-Null

Set-Content "$goc&#92;cong-cu&#92;node.cmd" -Encoding Ascii -Value '@echo v12.0.0'
$env:Path = "$goc&#92;cong-cu;$env:Path"
$nodeThat = (Get-Command node.exe).Source

Set-Content "$goc&#92;nen.js" -Encoding Ascii -Value 'require("http").createServer((q, r) =&gt; r.end("cu")).listen(21620, "127.0.0.1")'
Set-Content "$goc&#92;may-chu.js" -Encoding Ascii -Value @'
const fs = require("fs");
const env = {};
for (const d of fs.readFileSync(__dirname + "/.env", "utf8").split(/&#92;r?&#92;n/)) { const i = d.indexOf("="); if (i &gt; 0) env[d.slice(0, i)] = d.slice(i + 1); }
const cong = Number(env.PORT || 21620);
require("http").createServer((q, r) =&gt; r.end("moi")).listen(cong, "127.0.0.1", () =&gt; console.log("dang nghe " + cong));
'@
'PORT=21621' | Out-File "$goc&#92;.env" -Encoding Unicode
Set-Content "$goc&#92;kiem.js" -Encoding Ascii -Value 'console.log("kiem cau hinh: HONG"); process.exit(3)'
Set-Content "$goc&#92;kiem.bat" -Encoding Ascii -Value "@echo off&#96;r&#96;nnode.exe &#96;"%~dp0kiem.js&#96;"&#96;r&#96;necho Da kiem xong"
Set-Content "$goc&#92;log&#92;cu.log" -Encoding Ascii -Value 'log cu'

$giu = "&#96;$f=[IO.File]::Open('$goc&#92;log&#92;cu.log','Open','Read','None'); Start-Sleep 7200"
$a = Start-Process $nodeThat -ArgumentList "&#96;"$goc&#92;nen.js&#96;"" -WindowStyle Hidden -PassThru
$b = Start-Process powershell -ArgumentList '-NoProfile', '-Command', "&#96;"$giu&#96;"" -WindowStyle Hidden -PassThru
Set-Content "$goc&#92;pid.txt" -Encoding Ascii -Value $a.Id, $b.Id
Start-Sleep 3
Write-Host 'Da dung xong. Nam su co dang cho ban trong lab-win.'</code></pre>
<p>Tệp thứ hai, <code>cham-lab.ps1</code>, để chấm:</p>
<pre><code class="language-powershell"><span class="tok-comment"># cham-lab.ps1: chấm từng sự cố</span>
$goc = Join-Path $PWD 'lab-win'
function Cham($so, $dat, $ten) { '{0} {1}  {2}' -f $so, $(if ($dat) { 'DAT ' } else { 'CHUA' }), $ten }
$env0 = Join-Path $goc '.env'
$dau = [IO.File]::ReadAllBytes($env0)
Cham 1 ((Get-Command node).Source -notlike "$goc*") 'node la ban that'
Cham 2 (-not (Get-NetTCPConnection -LocalPort 21620 -State Listen -ErrorAction SilentlyContinue)) 'cong 21620 da trong'
Cham 3 ($dau[0] -eq 0x50) '.env doc duoc'
Cham 4 (-not (Test-Path "$goc&#92;log&#92;cu.log")) 'cu.log da xoa'
cmd /c "&#96;"$goc&#92;kiem.bat&#96;" &gt;nul"
Cham 5 ($LASTEXITCODE -eq 3) 'kiem.bat bao dung ma 3'</code></pre>
<p>Tệp thứ ba, <code>don-lab.ps1</code>, để dọn:</p>
<pre><code class="language-powershell"><span class="tok-comment"># don-lab.ps1: chỉ dừng hai tiến trình do lab bật, rồi xoá lab-win</span>
$goc = Join-Path $PWD 'lab-win'
if (-not (Test-Path "$goc&#92;pid.txt")) { Write-Host 'Khong thay lab-win.'; return }
foreach ($so in Get-Content "$goc&#92;pid.txt") {
  $t = Get-CimInstance Win32_Process -Filter "ProcessId=$so"
  if ($t -and $t.CommandLine -like '*lab-win*') { Stop-Process -Id $so -Force }
}
Start-Sleep 1
Remove-Item $goc -Recurse -Force
$env:Path = ($env:Path -split ';' | Where-Object { $_ -ne "$goc&#92;cong-cu" }) -join ';'
Write-Host 'Da don.'</code></pre>
<p>Dựng rồi chấm lần đầu. Dấu chấm và dấu cách ở đầu dòng thứ nhất là cần thiết:</p>
<pre><code class="language-powershell">. .&#92;dung-lab.ps1
.&#92;cham-lab.ps1</code></pre>
<div class="out">Da dung xong. Nam su co dang cho ban trong lab-win.
1 CHUA  node la ban that
2 CHUA  cong 21620 da trong
3 CHUA  .env doc duoc
4 CHUA  cu.log da xoa
5 CHUA  kiem.bat bao dung ma 3</div>
<p>Nếu script bị chặn, mở ở mức nhỏ nhất như Bài 20.4: <code>Set-ExecutionPolicy RemoteSigned -Scope Process</code>. Làm toàn bộ phòng tập trong <strong>cùng một cửa sổ</strong>.</p>
<h3>Năm phiếu sự cố</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1</div><div class="lz-nsub">"Gõ <code>node -v</code> ra v12, mà tôi vừa cài bản mới."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2</div><div class="lz-nsub">"Chạy <code>node.exe lab-win&#92;may-chu.js</code> báo cổng đang bận. Tôi có mở gì đâu."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3</div><div class="lz-nsub">"Trong <code>.env</code> tôi ghi <code>PORT=21621</code>, mà máy chủ cứ đòi cổng 21620."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 4</div><div class="lz-nsub">"Tệp <code>lab-win&#92;log&#92;cu.log</code> không xoá được, kể cả tắt VS Code."</div></div></div>
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 5</div><div class="lz-nsub">"<code>lab-win&#92;kiem.bat</code> báo xong, CI xanh, mà cấu hình vẫn hỏng."</div></div></div>
</div>
<h3>Luật chơi</h3>
<p>Với mỗi phiếu, ghi bốn dòng <strong>trước khi</strong> sửa:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đoán</span><span class="lz-t">nghi cái gì</span><span class="lz-d">một câu, viết ra giấy</span></div>
  <div class="lz-step"><span class="lz-k">Gõ</span><span class="lz-t">lệnh nào kiểm được điều đó</span><span class="lz-d">chỉ lệnh đọc</span></div>
  <div class="lz-step"><span class="lz-k">Thấy</span><span class="lz-t">dòng kết quả nào làm bằng chứng</span><span class="lz-d">chép đúng dòng đó</span></div>
  <div class="lz-step"><span class="lz-k">Sửa</span><span class="lz-t">thay đổi nhỏ nhất</span><span class="lz-d">rồi chạy lại <code>cham-lab.ps1</code></span></div>
</div>
<ul>
  <li>Không khởi động lại máy. Khởi động lại làm mất bằng chứng, và bạn không học được gì.</li>
  <li>Không dùng <code>Stop-Process -Name</code>. Chỉ dừng theo số, sau khi biết số đó là ai.</li>
  <li>Không mở cửa sổ quản trị. Không sự cố nào ở đây cần nó.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa xong phiếu 2 rồi tưởng xong luôn phiếu 3.</strong> Khi cổng 21620 đã trống, máy chủ chạy được, nên trông như ổn. Nhưng nó đang chạy ở cổng <strong>mặc định</strong>, không phải cổng bạn ghi. "Chạy được" khác với "chạy đúng": hãy đọc dòng <code>dang nghe …</code>.</p></div>
<h3>Gợi ý ba bậc</h3>
<p>Mở từng bậc một. Làm thêm năm phút trước khi xuống bậc sau.</p>
<p><strong>Bậc 1: hỏi đúng câu</strong></p>
<ul>
  <li>Phiếu 1: tên <code>node</code> đang trỏ tới tệp nào?</li>
  <li>Phiếu 2: ai đang giữ cổng, và ai đã bật nó?</li>
  <li>Phiếu 3: trong tệp thật sự có những byte gì?</li>
  <li>Phiếu 4: chương trình nào đang mở tệp?</li>
  <li>Phiếu 5: mã thoát của tệp <code>.bat</code> là của lệnh nào?</li>
</ul>
<p><strong>Bậc 2: công cụ</strong></p>
<ul>
  <li>Phiếu 1: <code>where.exe</code>, <code>Get-Command -All</code>.</li>
  <li>Phiếu 2: <code>Get-NetTCPConnection</code>, rồi <code>Get-CimInstance Win32_Process</code> để xem cả dòng lệnh.</li>
  <li>Phiếu 3: <code>Format-Hex</code>.</li>
  <li>Phiếu 4: tìm trong <code>CommandLine</code> của các tiến trình.</li>
  <li>Phiếu 5: <code>$LASTEXITCODE</code> ngay sau khi chạy, rồi đọc tệp <code>.bat</code> từ dưới lên.</li>
</ul>
<p><strong>Bậc 3: chỗ đã học</strong></p>
<ul>
  <li>Phiếu 1 và 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">Bài 20.2</a>. Phiếu 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Bài 20.3</a>. Phiếu 3: Bài 20.2, phần mã hoá chữ. Phiếu 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">Bài 20.5</a>.</li>
</ul>
<h3>Lời giải (chỉ đọc sau khi đã thử)</h3>
<p><strong>Phiếu 1.</strong> Hỏi cả tên lẫn đường dẫn:</p>
<pre><code class="language-powershell">node -v
where.exe node</code></pre>
<div class="out">v12.0.0
C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;cong-cu&#92;node.cmd
C:&#92;Program Files&#92;nodejs&#92;node.exe</div>
<p>Có hai <code>node</code>. Bản đứng trước là một tệp <code>.cmd</code> nằm trong <code>lab-win&#92;cong-cu</code>, và PATH của cửa sổ này bị chèn thư mục đó lên đầu. Ngoài đời, thủ phạm thường là một bản cài cũ hoặc trình quản lý phiên bản. Để ý: <code>node.exe</code> viết đủ đuôi thì vẫn ra bản thật, vì tệp giả tên là <code>node.cmd</code>.</p>
<p><strong>Phiếu 2.</strong> Từ cổng ra số, từ số ra dòng lệnh:</p>
<pre><code class="language-powershell">node.exe lab-win&#92;may-chu.js 2&gt;&amp;1 | Select-String EADDR | Select-Object -First 1
$cong = Get-NetTCPConnection -LocalPort 21620 -State Listen
Get-CimInstance Win32_Process -Filter "ProcessId=$($cong.OwningProcess)" | Format-List Name, CommandLine</code></pre>
<div class="out">Error: listen EADDRINUSE: address already in use 127.0.0.1:21620

Name        : node.exe
CommandLine : "C:&#92;Program Files&#92;nodejs&#92;node.exe" "C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;nen.js"</div>
<p><code>CommandLine</code> hữu ích hơn tên: "node" thì có thể là bất cứ thứ gì, còn <code>nen.js</code> trong <code>lab-win</code> thì rõ là của phòng tập này.</p>
<p><strong>Phiếu 3.</strong> Mắt nhìn thì đúng, byte thì không:</p>
<pre><code class="language-powershell">Get-Content lab-win&#92;.env
Format-Hex lab-win&#92;.env</code></pre>
<div class="out">PORT=21621

           Path: C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;.env

           00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F

00000000   FF FE 50 00 4F 00 52 00 54 00 3D 00 32 00 31 00  .þP.O.R.T.=.2.1.
00000010   36 00 32 00 31 00 0D 00 0A 00                    6.2.1.....</div>
<p><code>FF FE</code> ở đầu và số <code>00</code> xen giữa: đây là UTF-16. Chương trình đọc theo UTF-8, không thấy tên <code>PORT</code>, nên dùng cổng mặc định 21620. Tệp kiểu này sinh ra khi ai đó gõ <code>"PORT=21621" &gt; .env</code> trong PowerShell 5.1.</p>
<p><strong>Phiếu 4.</strong> Đọc câu lỗi, rồi tìm ai đang giữ:</p>
<pre><code class="language-powershell">try { Remove-Item lab-win&#92;log&#92;cu.log -ErrorAction Stop } catch { $_.Exception.Message }
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*cu.log*' -and $_.ProcessId -ne $PID } | Format-Table ProcessId, Name</code></pre>
<div class="out">The process cannot access the file 'C:&#92;Users&#92;an&#92;hoc-windows&#92;lab-win&#92;log&#92;cu.log' because it is being used by another process.

ProcessId Name
--------- ----
    24572 powershell.exe</div>
<p>Windows không có sẵn lệnh như <code>lsof</code>. Tìm theo dòng lệnh hiệu quả khi đường dẫn tệp có trong đó. Nếu không, mở Resource Monitor (<code>resmon</code>), thẻ CPU, ô <strong>Associated Handles</strong>, gõ tên tệp.</p>
<p><strong>Phiếu 5.</strong> Chương trình kiểm báo hỏng, mà cả tệp lại báo thành công:</p>
<pre><code class="language-powershell">cmd /c lab-win&#92;kiem.bat
"ma thoat: $LASTEXITCODE"
Get-Content lab-win&#92;kiem.bat</code></pre>
<div class="out">kiem cau hinh: HONG
Da kiem xong
ma thoat: 0
@echo off
node.exe "%~dp0kiem.js"
echo Da kiem xong</div>
<p>Mã thoát của tệp <code>.bat</code> là của <strong>lệnh cuối cùng</strong>, ở đây là <code>echo</code>, lúc nào cũng thành công. Đúng lỗi mà script bash không có <code>set -e</code> hay mắc.</p>
<p><strong>Sửa cả năm, rồi chấm và dọn:</strong></p>
<pre><code class="language-powershell">$env:Path = ($env:Path -split ';' | Where-Object { $_ -notlike '*lab-win*' }) -join ';'                    # 1
Stop-Process -Id $cong.OwningProcess                                                                      # 2
'PORT=21621' | Set-Content lab-win&#92;.env -Encoding Ascii                                                   # 3
$giu = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*cu.log*' -and $_.ProcessId -ne $PID }
Stop-Process -Id $giu.ProcessId; Start-Sleep 1; Remove-Item lab-win&#92;log&#92;cu.log                            # 4
(Get-Content lab-win&#92;kiem.bat) -replace '^node.exe .*', '$0 || exit /b 3' | Set-Content lab-win&#92;kiem.bat -Encoding Ascii      # 5
Get-Content lab-win&#92;kiem.bat
.&#92;cham-lab.ps1
.&#92;don-lab.ps1</code></pre>
<div class="out">@echo off
node.exe "%~dp0kiem.js" || exit /b 3
echo Da kiem xong
1 DAT   node la ban that
2 DAT   cong 21620 da trong
3 DAT   .env doc duoc
4 DAT   cu.log da xoa
5 DAT   kiem.bat bao dung ma 3
Da don.</div>
<p>Ở phiếu 5, <code>|| exit /b 3</code> nghĩa là "nếu lệnh trước hỏng thì thoát với mã 3". Muốn giữ mã của chương trình gốc thì viết thành dòng riêng ngay bên dưới: <code>if errorlevel 1 exit /b %ERRORLEVEL%</code>. Đừng gộp thành <code>|| exit /b %ERRORLEVEL%</code>: chạy thử thật nó trả về <strong>0</strong>, vì <code>cmd</code> đã thay biến trước khi chương trình chạy, đúng cái bẫy ở Bài 20.5.</p>
<h3>Tự chấm điểm</h3>
<table><thead><tr><th>Việc</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Năm dòng <code>DAT</code> trong <code>cham-lab.ps1</code></td><td>5</td></tr>
<tr><td>Có bằng chứng ghi lại trước khi sửa, cho mỗi phiếu</td><td>2</td></tr>
<tr><td>Không dừng tiến trình nào ngoài hai tiến trình của phòng tập</td><td>1</td></tr>
<tr><td>Máy chủ in ra <code>dang nghe 21621</code></td><td>1</td></tr>
<tr><td>Giải thích được vì sao phiếu 2 và phiếu 3 dính vào nhau</td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm trở lên là sẵn sàng. Dưới 6 điểm thì dọn, đợi một ngày, rồi dựng và làm lại mà không mở gợi ý.</p>
<h3>Thử thách thêm</h3>
<ul>
  <li>Viết <code>cham-lab.ps1</code> sao cho nó trả mã thoát 1 khi còn phiếu chưa đạt.</li>
  <li>Tạo phiếu thứ sáu cho bạn cùng nhóm: một script <code>npm</code> có cú pháp bash, hoặc một <code>chay.sh</code> bị CRLF.</li>
  <li>Làm lại cả năm phiếu trong mười phút.</li>
</ul>
<h3>Mốc của Chương 20</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nhìn ra</span><span class="lz-v">cửa sổ nào, shell nào, phiên bản nào</span></div>
  <div class="lz-layer"><span class="lz-k">Tìm thấy</span><span class="lz-v">chương trình, cấu hình, nhật ký, quyền</span></div>
  <div class="lz-layer"><span class="lz-k">Điều khiển</span><span class="lz-v">tệp, tiến trình, dịch vụ, cổng</span></div>
  <div class="lz-layer"><span class="lz-k">Tự động</span><span class="lz-v">script có tham số, có mã thoát, có <code>-WhatIf</code></span></div>
  <div class="lz-layer"><span class="lz-k">Làm việc</span><span class="lz-v">dự án Java và Node chạy đúng, đúng phía Windows hay WSL2</span></div>
</div>
<p>Đánh dấu tầng nào bạn làm được mà không cần tra. Tầng chưa chắc thì quay lại đúng bài đó, không cần học lại cả chương.</p>
<h3>Ở công ty làm thế nào</h3>
<p>Phiếu hỗ trợ tốt có ba phần: triệu chứng, bằng chứng, thay đổi đã làm. Người nhận ca sau đọc là hiểu, không phải hỏi lại. Câu "tôi khởi động lại rồi nó chạy" không phải lời giải: sự cố sẽ quay lại và lần sau vẫn không ai biết vì sao.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Dựng phòng tập và ghi giờ bắt đầu.</li>
  <li>Làm năm phiếu theo thứ tự bạn muốn, mỗi phiếu ghi đủ bốn dòng.</li>
  <li>Chạy <code>cham-lab.ps1</code> cho tới khi đủ năm dòng <code>DAT</code>.</li>
  <li>Bật máy chủ, gọi <code>Invoke-RestMethod http://127.0.0.1:21621/</code>, thấy chữ <code>moi</code>, rồi dừng nó bằng <code>Ctrl</code> + <code>C</code>.</li>
  <li>Chạy <code>don-lab.ps1</code> và kiểm rằng <code>lab-win</code> không còn.</li>
</ol>
<p><strong>Đạt khi:</strong> người khác đọc giấy ghi của bạn và lặp lại được cả năm lần chẩn đoán.</p>
</div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Triệu chứng</span><span class="v">điều người dùng nhìn thấy</span></div>
  <div class="kv"><span class="k">Bằng chứng</span><span class="v">dòng kết quả cho biết nguyên nhân</span></div>
  <div class="kv"><span class="k">Dot-source</span><span class="v">chạy script bằng <code>. .&#92;x.ps1</code> để biến của nó ở lại cửa sổ này</span></div>
  <div class="kv"><span class="k">Handle</span><span class="v">chỗ bám của một chương trình vào tệp đang mở</span></div>
  <div class="kv"><span class="k"><code>CommandLine</code></span><span class="v">toàn bộ dòng lệnh đã bật một tiến trình</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Triệu chứng, đoán, đo, sửa nhỏ, chứng minh. Thứ tự đó đúng cho mọi hệ điều hành.</li>
  <li>Tên giống nhau chưa chắc cùng một tệp. Nhìn giống nhau chưa chắc cùng byte.</li>
  <li>"Chạy được" chưa phải là "chạy đúng".</li>
  <li>Mã thoát bị nuốt thì CI xanh giả.</li>
</ul>
<p>Bài cuối của chương: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-8-quiz">20.8, kiểm tra</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Get-NetTCPConnection</span><span class="lc-sub">từ cổng ra tiến trình</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent" target="_blank" rel="noopener">
  <span class="lc-ico">📓</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Get-WinEvent</span><span class="lc-sub">khi bằng chứng nằm trong nhật ký Windows</span></span>
</a>
</div>
`,
};
