export default {
  title: "20.3 — PowerShell every day: files, processes, services, network and a busy port|||20.3 — PowerShell hằng ngày: tệp, tiến trình, dịch vụ, mạng và cổng bị chiếm",
  slug: "lnx-20-3-powershell-hang-ngay",
  type: 'LESSON',
  isFreePreview: true,
  description: "Tìm lệnh khi không nhớ tên, tìm tệp và lỗi, dừng đúng tiến trình đang giữ cổng, kiểm tra mạng, và chỗ PowerShell 5.1 khác bản 7.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.3 · Mastering Windows from the command line</span>
<h2>PowerShell every day: files, processes, services, ports</h2>
<p class="lead">Your dev server says the port is busy. The disk is full. A service will not start. On Linux you know what to type. This lesson gives you the same reflexes on Windows, using the commands a programmer really needs every week.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Find the command you need when you do not remember its name.</li>
  <li>Find big files, search logs, and preview a deletion before doing it.</li>
  <li>Find and stop exactly the process that holds a port.</li>
  <li>Check services and network connections, and call an API.</li>
  <li>Know where Windows PowerShell 5.1 differs from PowerShell 7.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Already covered, not repeated:</strong> why the pipe carries objects, the bash to PowerShell translation table, <code>Get-Member</code>, <code>ConvertTo-Json</code>. All of it is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-4-powershell-cho-nguoi-biet-bash">Lesson 15.4</a>. If you have not read it, read its first section now. This lesson uses those ideas for real work on Windows.</p>
</div>
<h3>One idea for the whole lesson</h3>
<p>In bash you cut text by column. In PowerShell you ask an <strong>object</strong> for a named property. Almost every daily task is the same line of steps:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Get</span><span class="lz-t"><code>Get-…</code></span><span class="lz-d">processes, files, services, ports</span></div>
  <div class="lz-step"><span class="lz-k">Filter</span><span class="lz-t"><code>Where-Object</code></span><span class="lz-d">keep what you need</span></div>
  <div class="lz-step"><span class="lz-k">Sort</span><span class="lz-t"><code>Sort-Object</code></span><span class="lz-d">largest first</span></div>
  <div class="lz-step"><span class="lz-k">Look</span><span class="lz-t"><code>Format-Table</code></span><span class="lz-d">always last</span></div>
  <div class="lz-step"><span class="lz-k">Act</span><span class="lz-t"><code>Stop-…</code>, <code>Remove-…</code></span><span class="lz-d">add <code>-WhatIf</code> to try it first</span></div>
</div>
<h3>Forgot the name? Search for it</h3>
<p>Command names are always <em>Verb-Noun</em>. Know one half and you can find the other:</p>
<pre><code class="language-powershell">Get-Command -Noun NetTCP*, Service | Format-Table CommandType, Name</code></pre>
<div class="out">CommandType Name
----------- ----
   Function Get-NetTCPConnection
   Function Get-NetTCPSetting
   Function Set-NetTCPSetting
     Cmdlet Get-Service
     Cmdlet New-Service
     Cmdlet Restart-Service
     Cmdlet Resume-Service
     Cmdlet Set-Service
     Cmdlet Start-Service
     Cmdlet Stop-Service
     Cmdlet Suspend-Service</div>
<p>Three questions are enough to teach yourself any new command:</p>
<pre><code class="language-powershell">Get-Command *port*                         # guess from one word
Get-Help Stop-Process -Examples            # see examples
Get-Process | Get-Member                   # what properties the result has</code></pre>
<p><code>Tab</code> helps too: type <code>Get-Net</code> and press <code>Tab</code> several times, or <code>Ctrl</code> + <code>Space</code> for the whole list. The first time you use <code>Get-Help</code>, it may offer to download the help files; Microsoft's website has the same content.</p>
<h3>Files: find, read, delete safely</h3>
<p>Create a few log files to play with:</p>
<pre><code class="language-powershell">New-Item -ItemType Directory -Force "$PWD&#92;log" | Out-Null
1..300 | ForEach-Object { "{0:d3} {1} yeu cau so {0}" -f $_, $(if ($_ % 90 -eq 0) { 'ERROR' } else { 'INFO' }) } | Set-Content log&#92;app.log
1..40  | ForEach-Object { "{0:d3} INFO dang nhap" -f $_ } | Set-Content log&#92;web.log
Get-ChildItem log | Format-Table Name, Length</code></pre>
<div class="out">Name    Length
----    ------
app.log   7395
web.log    800</div>
<p>Find files larger than 1 KB, find the error lines, then <strong>try</strong> a deletion:</p>
<pre><code class="language-powershell">Get-ChildItem -Recurse -Filter *.log | Where-Object Length -gt 1KB | Sort-Object Length -Descending | Format-Table Name, Length
Select-String -Path log&#92;*.log -Pattern ERROR | Format-Table Filename, LineNumber, Line
Remove-Item log&#92;*.log -WhatIf</code></pre>
<div class="out">Name    Length
----    ------
app.log   7395

Filename LineNumber Line
-------- ---------- ----
app.log          90 090 ERROR yeu cau so 90
app.log         180 180 ERROR yeu cau so 180
app.log         270 270 ERROR yeu cau so 270

What if: Performing the operation "Remove File" on target "C:&#92;Users&#92;an&#92;hoc-windows&#92;log&#92;app.log".
What if: Performing the operation "Remove File" on target "C:&#92;Users&#92;an&#92;hoc-windows&#92;log&#92;web.log".</div>
<ul>
  <li><code>1KB</code>, <code>10MB</code>, <code>2GB</code> are numbers you can write directly in PowerShell.</li>
  <li><code>-WhatIf</code> says what the command <em>would</em> do, without doing it. Almost every command that changes something accepts it. Make it a reflex before each <code>Remove-Item</code>.</li>
  <li><code>Get-Content app.log -Wait -Tail 20</code> is <code>tail -f</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>Remove-Item</code> has no recycle bin.</strong> What you delete on the command line is gone; it does not go to the Recycle Bin. And <code>Remove-Item -Recurse -Force $thuMuc</code> with <code>$thuMuc</code> empty or wrong does great damage. Always run the <code>-WhatIf</code> version first, read the list, then remove <code>-WhatIf</code>.</p></div>
<h3><code>Format-Table</code> always goes last</h3>
<p>Almost every beginner meets this one. The same commands in the wrong order:</p>
<pre><code class="language-powershell">Get-ChildItem log | Format-Table Name, Length | Sort-Object Length</code></pre>
<div class="out">out-lineoutput : The object of type "Microsoft.PowerShell.Commands.Internal.Format.FormatEntryData" is not valid or
not in the correct sequence. This is likely caused by a user-specified "format-*" command which is conflicting with
the default formatting.
    + CategoryInfo          : InvalidData: (:) [out-lineoutput], InvalidOperationException
    + FullyQualifiedErrorId : ConsoleLineOutputOutOfSequencePacket,Microsoft.PowerShell.Commands.OutLineOutputCommand</div>
<p><code>Format-Table</code> turns objects into <strong>a drawing of a table</strong>. Give the drawing to <code>Sort-Object</code> and there is no <code>Length</code> left to sort by. The rule: <code>Format-…</code> is always the last command. To pick columns along the way, use <code>Select-Object</code>.</p>
<h3>Processes</h3>
<p>Start a harmless process, look at it, stop it:</p>
<pre><code class="language-powershell">$p = Start-Process ping.exe -ArgumentList '-n', '60', '127.0.0.1' -WindowStyle Hidden -PassThru
Get-Process -Id $p.Id | Format-Table Name, Id, Responding
Stop-Process -Id $p.Id
Start-Sleep 1
Get-Process -Id $p.Id</code></pre>
<div class="out">Name    Id Responding
----    -- ----------
PING 12088       True

Get-Process : Cannot find a process with the process identifier 12088.
At line:1 char:1
+ Get-Process -Id $p.Id
+ ~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (12088:Int32) [Get-Process], ProcessCommandException
    + FullyQualifiedErrorId : NoProcessFoundForGivenId,Microsoft.PowerShell.Commands.GetProcessCommand</div>
<p>The error at the end is <strong>what we want to see</strong>: no process has that number any more. Reading its first line is enough; the lines starting with <code>+</code> only say where it happened.</p>
<p><code>-PassThru</code> hands back the process object, so <code>$p.Id</code> is exactly the number of what we started. Stopping by <strong>number</strong> is safer than by name: <code>Stop-Process -Name node</code> stops <em>every</em> Node program on the machine, including tools that VS Code runs.</p>
<table><thead><tr><th>You want</th><th>PowerShell</th><th>Linux</th></tr></thead><tbody>
<tr><td>The five processes using most memory</td><td><code>Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5</code></td><td><code>ps aux --sort=-rss | head</code></td></tr>
<tr><td>The full command line that started one</td><td><code>Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Select-Object ProcessId, CommandLine</code></td><td><code>ps -ef | grep node</code></td></tr>
<tr><td>Stop one by number</td><td><code>Stop-Process -Id 1234</code></td><td><code>kill 1234</code></td></tr>
<tr><td>Wait until it ends</td><td><code>Wait-Process -Id 1234</code></td><td><code>wait</code></td></tr>
</tbody></table>
<p>One difference from Linux: <code>Stop-Process</code> stops <strong>at once</strong>, like <code>kill -9</code>, with no chance to clean up. For a dev server, press <code>Ctrl</code> + <code>C</code> in its own window first; <code>Stop-Process</code> is the last resort.</p>
<h3>A busy port, from start to finish</h3>
<p>This is the most common error in project work. The file <code>may-chu.js</code> is a tiny server:</p>
<pre><code class="language-javascript">const http = require('node:http');
http.createServer((q, r) =&gt; { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ ten: 'gio-hang', so_mon: 3 })); })
  .listen(21610, '127.0.0.1', () =&gt; console.log('dang nghe 21610'));</code></pre>
<p>Start it in the background, then try to start it a second time:</p>
<pre><code class="language-powershell">$sv = Start-Process node -ArgumentList 'may-chu.js' -WindowStyle Hidden -PassThru; Start-Sleep 2      # start a test server in the background
node may-chu.js 2&gt;&amp;1 | Select-String EADDRINUSE | Select-Object -First 1      # start it again: the port is busy
$cong = Get-NetTCPConnection -LocalPort 21610 -State Listen
$cong | Format-Table LocalAddress, LocalPort, OwningProcess
Get-Process -Id $cong.OwningProcess | Format-Table Name, Id, StartTime
Invoke-RestMethod http://127.0.0.1:21610/
Stop-Process -Id $cong.OwningProcess
Start-Sleep 1
Get-NetTCPConnection -LocalPort 21610 -State Listen -ErrorAction SilentlyContinue
"con lai: $(@(Get-NetTCPConnection -LocalPort 21610 -State Listen -ErrorAction SilentlyContinue).Count)"</code></pre>
<div class="out">Error: listen EADDRINUSE: address already in use 127.0.0.1:21610

LocalAddress LocalPort OwningProcess
------------ --------- -------------
127.0.0.1        21610          8640

Name   Id StartTime
----   -- ---------
node 8640 12/28/2026 8:08:33 PM

ten      so_mon
---      ------
gio-hang      3

con lai: 0</div>
<p>The second server died with <code>EADDRINUSE</code>. From port 21610 we got the process number, and from the number the name <code>node</code> and its start time. The start time is useful: it tells you whether this is a server you forgot yesterday or something just opened. <code>con lai: 0</code> (0 left) proves the port is free.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t"><code>EADDRINUSE</code></span><span class="lz-d">someone already holds the port</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>Get-NetTCPConnection</code></span><span class="lz-d">port → process number</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t"><code>Get-Process -Id</code></span><span class="lz-d">process number → name</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Decide</span><span class="lz-d">yours: stop it; someone else's: change your port</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Check again</span><span class="lz-d">the port is free</span></div>
</div>
<p>If a machine lacks <code>Get-NetTCPConnection</code>, the old way works in every shell on Windows: <code>netstat -ano | findstr :21610</code>. The last column is the process number.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — finding a process called <code>System</code> or <code>svchost</code> and stopping it.</strong> Those are parts of Windows. Number 4 is <code>System</code>, which often holds port 80 on behalf of a web service. Stopping it can crash the machine. In that case change the port of your own app and leave the process alone.</p></div>
<h3>Services</h3>
<pre><code class="language-powershell">Get-Service sshd | Get-Member -MemberType Property | Select-Object -First 6 | Format-Table Name
Get-Service sshd | Format-Table Name, StartType, Status</code></pre>
<div class="out">Name
----
CanPauseAndContinue
CanShutdown
CanStop
Container
DependentServices
DisplayName

Name StartType  Status
---- ---------  ------
sshd Automatic Running</div>
<p>The first command asks "what does this object have?", the second picks three things to show. To change the state use <code>Start-Service</code>, <code>Stop-Service</code>, <code>Restart-Service</code>, in an administrator window:</p>
<pre><code class="language-powershell">Restart-Service Spooler          # needs an administrator window
Get-Service Spooler              # check again after the change</code></pre>
<p>In an ordinary window you get an error saying the service cannot be opened. That error is about rights; the service itself is not broken.</p>
<h3>Network</h3>
<p>The question "can this machine reach that machine, on exactly that port?":</p>
<pre><code class="language-powershell">Test-NetConnection learn.microsoft.com -Port 443 | Format-List ComputerName, RemotePort, TcpTestSucceeded
Resolve-DnsName learn.microsoft.com -Type A | Where-Object Type -eq A | Measure-Object | Format-Table Count</code></pre>
<div class="out">ComputerName     : learn.microsoft.com
RemotePort       : 443
TcpTestSucceeded : True

Count
-----
    1</div>
<p><code>Test-NetConnection</code> does the work of <code>ping</code> and <code>nc -vz</code> together. <code>TcpTestSucceeded: True</code> means something answers on that port. If it is <code>False</code>, follow the order of Chapter 9: does the name resolve, is there a route, is anyone listening, does the firewall let it through?</p>
<p>To call an API, use <code>Invoke-RestMethod</code> as in the port section: JSON becomes an object by itself, so adding <code>.so_mon</code> gives you the number.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>curl</code> in Windows PowerShell 5.1 is not curl.</strong> It is a short name for <code>Invoke-WebRequest</code>, so a <code>curl -H "…" -d '…'</code> copied from documentation fails with a confusing message:</p>
<pre><code class="language-powershell">Get-Alias curl, ls, cat, rm | Format-Table Name, Definition</code></pre>
<div class="out">Name Definition
---- ----------
curl Invoke-WebRequest
ls   Get-ChildItem
cat  Get-Content
rm   Remove-Item</div>
<p>Type <code>curl.exe</code> to call the real curl, included since Windows 10. PowerShell 7 dropped this short name.</p></div>
<h3>Save the result as CSV</h3>
<p>Because the data are objects, a spreadsheet file takes one command:</p>
<pre><code class="language-powershell">Get-ChildItem log | Select-Object Name, Length | Export-Csv ds.csv -NoTypeInformation
Get-Content ds.csv
Import-Csv ds.csv | Measure-Object Length -Sum | Format-Table Count, Sum</code></pre>
<div class="out">"Name","Length"
"app.log","7395"
"web.log","800"

Count  Sum
-----  ---
    2 8195</div>
<p>Note <code>Select-Object</code>, not <code>Format-Table</code>, following the rule above. <code>Import-Csv</code> reads the file back into objects.</p>
<h3>Windows PowerShell 5.1 and PowerShell 7</h3>
<p>This line typed in 5.1:</p>
<pre><code class="language-powershell">"mot" &amp;&amp; "hai"</code></pre>
<div class="out">At line:1 char:7
+ "mot" &amp;&amp; "hai"
+       ~~
The token '&amp;&amp;' is not a valid statement separator in this version.
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : InvalidEndOfLine</div>
<p>Version 7 accepts it. Some things only version 7 has:</p>
<pre><code class="language-powershell">$PSVersionTable.PSVersion.ToString()
"mot" &amp;&amp; "hai"                                       # run the second only if the first worked
$n = 3; $n -gt 2 ? 'nhieu' : 'it'                    # choose one of two
$ten = $null; $ten ?? 'chua dat'                     # a fallback when empty
$dongHo = [Diagnostics.Stopwatch]::StartNew()
1..3 | ForEach-Object -Parallel { Start-Sleep 1; $_ } | Out-Null      # three jobs of one second each, at the same time
"het $([math]::Round($dongHo.Elapsed.TotalSeconds, 1)) giay"</code></pre>
<div class="out">7.7.1
mot
hai
nhieu
chua dat
het 1.1 giay</div>
<p>Three jobs of one second each finish in about one second, because they run at the same time.</p>
<table><thead><tr><th>Topic</th><th>5.1 (built in)</th><th>7 (installed separately)</th></tr></thead><tbody>
<tr><td>Program name</td><td><code>powershell</code></td><td><code>pwsh</code></td></tr>
<tr><td>Runs on</td><td>Windows only</td><td>Windows, macOS, Linux</td></tr>
<tr><td><code>&amp;&amp;</code>, <code>||</code>, <code>??</code>, <code>? :</code></td><td>no</td><td>yes</td></tr>
<tr><td>Parallel work</td><td>write it yourself with jobs</td><td><code>ForEach-Object -Parallel</code></td></tr>
<tr><td>Writing accented text</td><td>each command its own encoding (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">Lesson 20.2</a>)</td><td>UTF-8</td></tr>
<tr><td>Very old admin modules</td><td>all run</td><td>a few must call 5.1 again</td></tr>
</tbody></table>
<p><strong>How to choose:</strong> type in 7 every day. When writing a script for other people's machines, make it run in 5.1 too, unless the team agreed to install 7.</p>
<h3>What companies do</h3>
<ul>
  <li>In remote support, people first send <strong>read-only</strong> commands (<code>Get-…</code>), look at the result, and only then send a command that changes something.</li>
  <li>Commands that change something are run with <code>-WhatIf</code>, and the output is pasted into the ticket before the real run.</li>
  <li>Scripts use full names (<code>Get-ChildItem</code>), never short ones (<code>ls</code>, <code>gci</code>, <code>%</code>). Short names are for typing by hand.</li>
  <li>Each project's port is written in its README, so two projects do not fight.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Port 8080 is taken on Windows. What do you do?"<br><em>Sample:</em> "I run <code>Get-NetTCPConnection -LocalPort 8080 -State Listen</code>, take <code>OwningProcess</code> and see which program it is. If it is my old process, I stop it by number; otherwise I change my port."<br><em>Follow-up:</em> "And if the process number is 4?"</li>
  <li><strong>Intermediate:</strong> "Why should <code>Format-Table</code> not be in the middle of a pipeline?"<br><em>Sample:</em> "It turns objects into instructions for drawing a table, so the next command has no properties to filter or sort. I keep it last and use <code>Select-Object</code> in the middle."<br><em>Follow-up:</em> "Then what goes before <code>Export-Csv</code>?"</li>
  <li><strong>Hard:</strong> "A script runs on your machine and fails on a Windows server. What do you check first?"<br><em>Sample:</em> "The version: <code>$PSVersionTable</code>. I may have 7 and the server 5.1, so <code>&amp;&amp;</code>, <code>??</code> or file encoding differ. After that, rights and the execution policy."<br><em>Follow-up:</em> "How can the script itself report a wrong version?" Hint: <code>#Requires -Version 7</code>.</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th></tr></thead><tbody>
<tr><td>Who holds port 8080</td><td><code>Get-Process -Id (Get-NetTCPConnection -LocalPort 8080 -State Listen).OwningProcess</code></td></tr>
<tr><td>The ten largest files below this folder</td><td><code>Get-ChildItem -Recurse -File | Sort-Object Length -Descending | Select-Object -First 10 Name, Length</code></td></tr>
<tr><td>To follow a log</td><td><code>Get-Content app.log -Wait -Tail 20</code></td></tr>
<tr><td>Free space on every drive</td><td><code>Get-PSDrive -PSProvider FileSystem</code></td></tr>
<tr><td>How long the machine has been on</td><td><code>(Get-Date) - (Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></td></tr>
<tr><td>To test a port on another machine</td><td><code>Test-NetConnection may-chu -Port 5432</code></td></tr>
<tr><td>To copy a result to the clipboard</td><td><code>Get-Process | Out-String | Set-Clipboard</code></td></tr>
<tr><td>To see earlier commands</td><td><code>Get-History</code>, or <code>Ctrl</code> + <code>R</code> to search</td></tr>
</tbody></table>
<p>These were run for real with the ports and names of the test machine. Only <code>Set-Clipboard</code>, <code>-Wait</code> and <code>Ctrl</code> + <code>R</code> need a real window, so try those yourself.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Work in the <code>hoc-windows</code> folder, in an ordinary window, with no administrator rights. Step 3 needs Node; without it, use any dev server of yours.</p>
<ol>
  <li>Create the two log files from the start of the lesson. Find the three <code>ERROR</code> lines and give their line numbers.</li>
  <li>Guess the output of <code>Remove-Item log&#92;*.log -WhatIf</code>, run it, then check that the files are still there.</li>
  <li>Save <code>may-chu.js</code> and start it in one tab. In another tab start it again to see the error. Go from the port to the process number, then to the name. Stop exactly that one and prove the port is free.</li>
  <li>Export the ten processes using most memory to <code>ram.csv</code>, with only name, number and size. Open the file.</li>
  <li>Run a command containing <code>&amp;&amp;</code> in <code>powershell</code>, then in <code>pwsh</code>. Explain.</li>
</ol>
<p><strong>You pass when:</strong> step 3 works without stopping any other process, and you can explain every arrow of the port diagram.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li><code>npm run dev</code> says port 5173 is in use. Which first command brings you closest to the cause?<br>A. <code>Stop-Process -Name node</code><br>B. <code>Test-NetConnection localhost -Port 5173</code><br>C. <code>Get-NetTCPConnection -LocalPort 5173 -State Listen</code><br>D. <code>Restart-Service WinNat</code></li>
  <li><code>Get-Process | Format-Table Name, Id | Where-Object Name -eq node</code> shows nothing although node is running. Why?<br>A. After Format-Table there are no processes left in the pipe, only drawing instructions<br>B. <code>-eq</code> is case sensitive and the process is called Node<br>C. <code>Where-Object</code> works only on files<br>D. The name must be written as node.exe, with its extension</li>
  <li>You copy <code>curl -X POST -d '{}' http://localhost:3000</code> into Windows PowerShell 5.1 and get a strange parameter error. What is the simplest fix?<br>A. Reinstall curl from its official website<br>B. Type <code>curl.exe</code> instead of <code>curl</code><br>C. Run the window as administrator<br>D. Replace the quotes with double quotes everywhere</li>
  <li>What does <code>Remove-Item build -Recurse -WhatIf</code> do?<br>A. Moves the folder to the Recycle Bin<br>B. Asks yes or no before each file<br>C. Deletes the folder and prints a list of what was removed<br>D. Prints what would be deleted and deletes nothing</li>
  <li>A script uses <code>??</code> and works for you, but a colleague gets a syntax error. What do you compare first?<br>A. The contents of <code>$env:PATH</code> on both machines<br>B. The execution policy of both machines<br>C. <code>$PSVersionTable.PSVersion</code> on both machines<br>D. Whether both windows run as administrator</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cmdlet</span><span class="v">a PowerShell command, named Verb-Noun</span></div>
  <div class="kv"><span class="k">Object, property</span><span class="v">what flows through the pipe, and its named parts</span></div>
  <div class="kv"><span class="k">Alias</span><span class="v">a short name, such as <code>ls</code> for <code>Get-ChildItem</code></span></div>
  <div class="kv"><span class="k">PID, <code>OwningProcess</code></span><span class="v">the number of a process; the number of the one holding a port</span></div>
  <div class="kv"><span class="k"><code>-WhatIf</code></span><span class="v">say what would happen without doing it</span></div>
  <div class="kv"><span class="k"><code>-PassThru</code></span><span class="v">hand back the object just created or changed</span></div>
  <div class="kv"><span class="k">CIM</span><span class="v">the system information store of Windows, read with <code>Get-CimInstance</code></span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> It gives <code>OwningProcess</code>, the number of the program that holds the port. Test-NetConnection only says that something answers; stopping every node process may hit tools you need.</li>
  <li><strong>A.</strong> Filter first, format last. <code>-eq</code> ignores case, and Get-Process shows names without .exe.</li>
  <li><strong>B.</strong> In 5.1 <code>curl</code> is another name for Invoke-WebRequest, which has other parameters. The real curl is already on the machine.</li>
  <li><strong>D.</strong> Asking before each step is <code>-Confirm</code>. Deleting from the command line never uses the Recycle Bin.</li>
  <li><strong>C.</strong> <code>??</code> exists only from version 7. An execution policy problem would say that running scripts is disabled, not that the syntax is wrong.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Get, filter, sort, look, act. <code>Format-Table</code> goes last.</li>
  <li>Forgot a command: <code>Get-Command</code>, <code>Get-Help -Examples</code>, <code>Get-Member</code>.</li>
  <li>Busy port: port → <code>OwningProcess</code> → name → decide → check again.</li>
  <li><code>-WhatIf</code> before every deletion. Stop processes by number, not by name.</li>
  <li>In 5.1 type <code>curl.exe</code>. Use PowerShell 7 every day.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">20.4, writing PowerShell scripts</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Get-NetTCPConnection</span><span class="lc-sub">every connection state and how to filter by port</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_objects" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microsoft: objects in PowerShell</span><span class="lc-sub">why results have properties</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/whats-new/migrating-from-windows-powershell-51-to-powershell-7" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Microsoft: moving from 5.1 to 7</span><span class="lc-sub">side-by-side install, differences, modules that still need 5.1</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.3 · Làm chủ Windows bằng dòng lệnh</span>
<h2>PowerShell hằng ngày: tệp, tiến trình, dịch vụ, cổng</h2>
<p class="lead">Máy chủ dev báo cổng đang bận. Ổ đĩa đầy. Một dịch vụ không chịu chạy. Trên Linux bạn biết gõ gì. Bài này cho bạn cùng phản xạ đó trên Windows, bằng đúng những lệnh một lập trình viên dùng mỗi tuần.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Tự tìm ra lệnh cần dùng khi không nhớ tên.</li>
  <li>Tìm tệp lớn, tìm chữ trong log, xem trước khi xoá.</li>
  <li>Tìm và dừng đúng tiến trình đang chiếm một cổng.</li>
  <li>Kiểm tra dịch vụ, kết nối mạng, gọi thử API.</li>
  <li>Biết chỗ nào Windows PowerShell 5.1 khác PowerShell 7.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Đã học rồi, không lặp lại:</strong> vì sao ống dẫn chuyền đối tượng, bảng dịch bash sang PowerShell, <code>Get-Member</code>, <code>ConvertTo-Json</code>. Tất cả ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-4-powershell-cho-nguoi-biet-bash">Bài 15.4</a>. Nếu bạn chưa đọc, đọc mục đầu của bài đó trước. Bài này dùng chúng để làm việc thật trên Windows.</p>
</div>
<h3>Một ý để nhớ cả bài</h3>
<p>Trong bash, bạn cắt chữ theo cột. Trong PowerShell, bạn hỏi <strong>đối tượng</strong> theo tên thuộc tính. Gần như mọi việc hằng ngày đều là cùng một dây chuyền:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lấy</span><span class="lz-t"><code>Get-…</code></span><span class="lz-d">tiến trình, tệp, dịch vụ, cổng</span></div>
  <div class="lz-step"><span class="lz-k">Lọc</span><span class="lz-t"><code>Where-Object</code></span><span class="lz-d">giữ cái mình cần</span></div>
  <div class="lz-step"><span class="lz-k">Sắp</span><span class="lz-t"><code>Sort-Object</code></span><span class="lz-d">lớn nhất lên đầu</span></div>
  <div class="lz-step"><span class="lz-k">Xem</span><span class="lz-t"><code>Format-Table</code></span><span class="lz-d">luôn để cuối cùng</span></div>
  <div class="lz-step"><span class="lz-k">Làm</span><span class="lz-t"><code>Stop-…</code>, <code>Remove-…</code></span><span class="lz-d">thêm <code>-WhatIf</code> để thử trước</span></div>
</div>
<h3>Không nhớ tên lệnh thì tìm</h3>
<p>Tên lệnh luôn là <em>Động từ-Danh từ</em>. Biết một nửa là tìm được nửa kia:</p>
<pre><code class="language-powershell">Get-Command -Noun NetTCP*, Service | Format-Table CommandType, Name</code></pre>
<div class="out">CommandType Name
----------- ----
   Function Get-NetTCPConnection
   Function Get-NetTCPSetting
   Function Set-NetTCPSetting
     Cmdlet Get-Service
     Cmdlet New-Service
     Cmdlet Restart-Service
     Cmdlet Resume-Service
     Cmdlet Set-Service
     Cmdlet Start-Service
     Cmdlet Stop-Service
     Cmdlet Suspend-Service</div>
<p>Ba câu hỏi đủ để tự học mọi lệnh mới:</p>
<pre><code class="language-powershell">Get-Command *port*                         # đoán theo một chữ
Get-Help Stop-Process -Examples            # xem ví dụ
Get-Process | Get-Member                   # kết quả có những thuộc tính gì</code></pre>
<p>Phím <code>Tab</code> cũng tìm giúp: gõ <code>Get-Net</code> rồi bấm <code>Tab</code> nhiều lần, hoặc <code>Ctrl</code> + <code>Space</code> để hiện cả danh sách. Lần đầu dùng <code>Get-Help</code>, máy có thể hỏi tải phần trợ giúp về; trang trên web của Microsoft có cùng nội dung.</p>
<h3>Tệp: tìm, đọc, xoá an toàn</h3>
<p>Tạo vài tệp log để thử:</p>
<pre><code class="language-powershell">New-Item -ItemType Directory -Force "$PWD&#92;log" | Out-Null
1..300 | ForEach-Object { "{0:d3} {1} yeu cau so {0}" -f $_, $(if ($_ % 90 -eq 0) { 'ERROR' } else { 'INFO' }) } | Set-Content log&#92;app.log
1..40  | ForEach-Object { "{0:d3} INFO dang nhap" -f $_ } | Set-Content log&#92;web.log
Get-ChildItem log | Format-Table Name, Length</code></pre>
<div class="out">Name    Length
----    ------
app.log   7395
web.log    800</div>
<p>Tìm tệp lớn hơn 1 KB, tìm dòng lỗi, rồi <strong>thử</strong> xoá:</p>
<pre><code class="language-powershell">Get-ChildItem -Recurse -Filter *.log | Where-Object Length -gt 1KB | Sort-Object Length -Descending | Format-Table Name, Length
Select-String -Path log&#92;*.log -Pattern ERROR | Format-Table Filename, LineNumber, Line
Remove-Item log&#92;*.log -WhatIf</code></pre>
<div class="out">Name    Length
----    ------
app.log   7395

Filename LineNumber Line
-------- ---------- ----
app.log          90 090 ERROR yeu cau so 90
app.log         180 180 ERROR yeu cau so 180
app.log         270 270 ERROR yeu cau so 270

What if: Performing the operation "Remove File" on target "C:&#92;Users&#92;an&#92;hoc-windows&#92;log&#92;app.log".
What if: Performing the operation "Remove File" on target "C:&#92;Users&#92;an&#92;hoc-windows&#92;log&#92;web.log".</div>
<ul>
  <li><code>1KB</code>, <code>10MB</code>, <code>2GB</code> là số viết được thẳng trong PowerShell.</li>
  <li><code>-WhatIf</code> nói lệnh <em>sẽ</em> làm gì mà không làm. Hầu hết lệnh có thay đổi đều nhận nó. Hãy tập thành phản xạ trước mỗi <code>Remove-Item</code>.</li>
  <li><code>Get-Content app.log -Wait -Tail 20</code> là <code>tail -f</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>Remove-Item</code> không có thùng rác.</strong> Xoá bằng dòng lệnh là mất luôn, không vào Recycle Bin. Và <code>Remove-Item -Recurse -Force $thuMuc</code> với <code>$thuMuc</code> rỗng hay sai thì hậu quả rất lớn. Luôn chạy bản có <code>-WhatIf</code> trước, đọc danh sách, rồi mới bỏ <code>-WhatIf</code>.</p></div>
<h3><code>Format-Table</code> luôn đứng cuối</h3>
<p>Đây là lỗi mà gần như ai mới học cũng gặp. Cùng ba lệnh, đảo thứ tự:</p>
<pre><code class="language-powershell">Get-ChildItem log | Format-Table Name, Length | Sort-Object Length</code></pre>
<div class="out">out-lineoutput : The object of type "Microsoft.PowerShell.Commands.Internal.Format.FormatEntryData" is not valid or
not in the correct sequence. This is likely caused by a user-specified "format-*" command which is conflicting with
the default formatting.
    + CategoryInfo          : InvalidData: (:) [out-lineoutput], InvalidOperationException
    + FullyQualifiedErrorId : ConsoleLineOutputOutOfSequencePacket,Microsoft.PowerShell.Commands.OutLineOutputCommand</div>
<p><code>Format-Table</code> biến đối tượng thành <strong>hình vẽ của bảng</strong>. Đưa hình vẽ cho <code>Sort-Object</code> thì nó không còn cột <code>Length</code> nào để sắp. Quy tắc: <code>Format-…</code> luôn là lệnh cuối. Cần chọn cột ở giữa đường thì dùng <code>Select-Object</code>.</p>
<h3>Tiến trình</h3>
<p>Bật một tiến trình vô hại để thử, xem nó, rồi dừng nó:</p>
<pre><code class="language-powershell">$p = Start-Process ping.exe -ArgumentList '-n', '60', '127.0.0.1' -WindowStyle Hidden -PassThru
Get-Process -Id $p.Id | Format-Table Name, Id, Responding
Stop-Process -Id $p.Id
Start-Sleep 1
Get-Process -Id $p.Id</code></pre>
<div class="out">Name    Id Responding
----    -- ----------
PING 12088       True

Get-Process : Cannot find a process with the process identifier 12088.
At line:1 char:1
+ Get-Process -Id $p.Id
+ ~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (12088:Int32) [Get-Process], ProcessCommandException
    + FullyQualifiedErrorId : NoProcessFoundForGivenId,Microsoft.PowerShell.Commands.GetProcessCommand</div>
<p>Lỗi ở cuối là <strong>điều ta muốn thấy</strong>: tiến trình số đó không còn nữa. Đọc dòng đầu của lỗi là đủ; các dòng bắt đầu bằng <code>+</code> chỉ nói lỗi nằm ở đâu.</p>
<p><code>-PassThru</code> trả lại đối tượng tiến trình, nên <code>$p.Id</code> là đúng số của cái ta vừa bật. Dừng theo <strong>số</strong> an toàn hơn theo tên: <code>Stop-Process -Name node</code> dừng <em>mọi</em> chương trình Node trên máy, kể cả công cụ của VS Code.</p>
<table><thead><tr><th>Muốn</th><th>PowerShell</th><th>Linux</th></tr></thead><tbody>
<tr><td>Năm tiến trình tốn RAM nhất</td><td><code>Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5</code></td><td><code>ps aux --sort=-rss | head</code></td></tr>
<tr><td>Xem đủ dòng lệnh đã bật nó</td><td><code>Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Select-Object ProcessId, CommandLine</code></td><td><code>ps -ef | grep node</code></td></tr>
<tr><td>Dừng theo số</td><td><code>Stop-Process -Id 1234</code></td><td><code>kill 1234</code></td></tr>
<tr><td>Chờ nó xong</td><td><code>Wait-Process -Id 1234</code></td><td><code>wait</code></td></tr>
</tbody></table>
<p>Khác Linux một điểm: <code>Stop-Process</code> dừng <strong>ngay</strong>, giống <code>kill -9</code>, không cho chương trình dọn dẹp. Máy chủ dev thì nên dừng bằng <code>Ctrl</code> + <code>C</code> ở cửa sổ của nó trước; <code>Stop-Process</code> là cách sau cùng.</p>
<h3>Cổng đang bị chiếm: làm từ đầu tới cuối</h3>
<p>Đây là lỗi hay gặp nhất khi làm dự án. Tệp <code>may-chu.js</code> là một máy chủ rất nhỏ:</p>
<pre><code class="language-javascript">const http = require('node:http');
http.createServer((q, r) =&gt; { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ ten: 'gio-hang', so_mon: 3 })); })
  .listen(21610, '127.0.0.1', () =&gt; console.log('dang nghe 21610'));</code></pre>
<p>Bật nó ở nền, rồi cố bật lần thứ hai:</p>
<pre><code class="language-powershell">$sv = Start-Process node -ArgumentList 'may-chu.js' -WindowStyle Hidden -PassThru; Start-Sleep 2      # chạy máy chủ thử ở nền
node may-chu.js 2&gt;&amp;1 | Select-String EADDRINUSE | Select-Object -First 1      # chạy lần hai: cổng bận
$cong = Get-NetTCPConnection -LocalPort 21610 -State Listen
$cong | Format-Table LocalAddress, LocalPort, OwningProcess
Get-Process -Id $cong.OwningProcess | Format-Table Name, Id, StartTime
Invoke-RestMethod http://127.0.0.1:21610/
Stop-Process -Id $cong.OwningProcess
Start-Sleep 1
Get-NetTCPConnection -LocalPort 21610 -State Listen -ErrorAction SilentlyContinue
"con lai: $(@(Get-NetTCPConnection -LocalPort 21610 -State Listen -ErrorAction SilentlyContinue).Count)"</code></pre>
<div class="out">Error: listen EADDRINUSE: address already in use 127.0.0.1:21610

LocalAddress LocalPort OwningProcess
------------ --------- -------------
127.0.0.1        21610          8640

Name   Id StartTime
----   -- ---------
node 8640 12/28/2026 8:08:33 PM

ten      so_mon
---      ------
gio-hang      3

con lai: 0</div>
<p>Máy chủ thứ hai chết vì <code>EADDRINUSE</code>. Từ số cổng 21610 ta hỏi ra số tiến trình, từ số tiến trình ra tên <code>node</code> và giờ bật. Giờ bật rất hữu ích: nó cho biết đây là máy chủ bạn quên từ hôm qua hay thứ vừa mở. <code>con lai: 0</code> chứng minh cổng đã trống.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t"><code>EADDRINUSE</code></span><span class="lz-d">có ai đó đang giữ cổng</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>Get-NetTCPConnection</code></span><span class="lz-d">cổng → số tiến trình</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t"><code>Get-Process -Id</code></span><span class="lz-d">số tiến trình → tên</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Quyết định</span><span class="lz-d">của mình thì dừng, của người khác thì đổi cổng</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Kiểm lại</span><span class="lz-d">cổng đã trống</span></div>
</div>
<p>Máy không có <code>Get-NetTCPConnection</code> thì dùng cách cũ, chạy trong mọi shell trên Windows: <code>netstat -ano | findstr :21610</code>. Cột cuối là số tiến trình.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tìm ra tiến trình tên <code>System</code> hoặc <code>svchost</code> rồi dừng nó.</strong> Đó là phần của Windows. Số 4 là <code>System</code>, thường giữ cổng 80 hộ một dịch vụ web. Dừng nó có thể làm máy treo. Gặp trường hợp này thì đổi cổng của ứng dụng bạn, đừng dừng tiến trình.</p></div>
<h3>Dịch vụ</h3>
<pre><code class="language-powershell">Get-Service sshd | Get-Member -MemberType Property | Select-Object -First 6 | Format-Table Name
Get-Service sshd | Format-Table Name, StartType, Status</code></pre>
<div class="out">Name
----
CanPauseAndContinue
CanShutdown
CanStop
Container
DependentServices
DisplayName

Name StartType  Status
---- ---------  ------
sshd Automatic Running</div>
<p>Lệnh đầu hỏi "đối tượng này có những gì", lệnh sau chọn ba thứ để xem. Đổi trạng thái thì dùng <code>Start-Service</code>, <code>Stop-Service</code>, <code>Restart-Service</code>, và cần cửa sổ quản trị:</p>
<pre><code class="language-powershell">Restart-Service Spooler          # cần cửa sổ quản trị
Get-Service Spooler              # xem lại sau khi đổi</code></pre>
<p>Chạy ở cửa sổ thường, bạn nhận lỗi không mở được dịch vụ. Lỗi đó nói về quyền, không phải dịch vụ hỏng.</p>
<h3>Mạng</h3>
<p>Câu hỏi "máy này có nối được tới máy kia, đúng cổng đó không":</p>
<pre><code class="language-powershell">Test-NetConnection learn.microsoft.com -Port 443 | Format-List ComputerName, RemotePort, TcpTestSucceeded
Resolve-DnsName learn.microsoft.com -Type A | Where-Object Type -eq A | Measure-Object | Format-Table Count</code></pre>
<div class="out">ComputerName     : learn.microsoft.com
RemotePort       : 443
TcpTestSucceeded : True

Count
-----
    1</div>
<p><code>Test-NetConnection</code> làm việc của <code>ping</code> và <code>nc -vz</code> cùng lúc. <code>TcpTestSucceeded: True</code> nghĩa là có thứ trả lời ở cổng đó. Nếu <code>False</code>, đi theo đúng thứ tự ở Chương 9: tên có phân giải được không, có đường tới không, có ai nghe không, tường lửa có cho qua không.</p>
<p>Gọi API thì dùng <code>Invoke-RestMethod</code> như ở phần cổng: JSON tự thành đối tượng, viết tiếp <code>.so_mon</code> là lấy được số.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>curl</code> trong Windows PowerShell 5.1 không phải curl.</strong> Nó là tên tắt của <code>Invoke-WebRequest</code>, nên <code>curl -H "…" -d '…'</code> chép từ tài liệu sẽ lỗi khó hiểu:</p>
<pre><code class="language-powershell">Get-Alias curl, ls, cat, rm | Format-Table Name, Definition</code></pre>
<div class="out">Name Definition
---- ----------
curl Invoke-WebRequest
ls   Get-ChildItem
cat  Get-Content
rm   Remove-Item</div>
<p>Gõ <code>curl.exe</code> để gọi curl thật, có sẵn từ Windows 10. PowerShell 7 đã bỏ tên tắt này.</p></div>
<h3>Lưu kết quả thành CSV</h3>
<p>Vì dữ liệu là đối tượng, xuất ra bảng tính chỉ mất một lệnh:</p>
<pre><code class="language-powershell">Get-ChildItem log | Select-Object Name, Length | Export-Csv ds.csv -NoTypeInformation
Get-Content ds.csv
Import-Csv ds.csv | Measure-Object Length -Sum | Format-Table Count, Sum</code></pre>
<div class="out">"Name","Length"
"app.log","7395"
"web.log","800"

Count  Sum
-----  ---
    2 8195</div>
<p>Để ý dùng <code>Select-Object</code> chứ không phải <code>Format-Table</code>, đúng theo quy tắc ở trên. <code>Import-Csv</code> đọc ngược lại thành đối tượng.</p>
<h3>Windows PowerShell 5.1 và PowerShell 7</h3>
<p>Dòng này gõ trong 5.1:</p>
<pre><code class="language-powershell">"mot" &amp;&amp; "hai"</code></pre>
<div class="out">At line:1 char:7
+ "mot" &amp;&amp; "hai"
+       ~~
The token '&amp;&amp;' is not a valid statement separator in this version.
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : InvalidEndOfLine</div>
<p>Bản 7 thì chạy. Vài thứ chỉ bản 7 có:</p>
<pre><code class="language-powershell">$PSVersionTable.PSVersion.ToString()
"mot" &amp;&amp; "hai"                                       # lệnh trước thành công thì chạy lệnh sau
$n = 3; $n -gt 2 ? 'nhieu' : 'it'                    # chọn một trong hai
$ten = $null; $ten ?? 'chua dat'                     # giá trị thay thế khi rỗng
$dongHo = [Diagnostics.Stopwatch]::StartNew()
1..3 | ForEach-Object -Parallel { Start-Sleep 1; $_ } | Out-Null      # ba việc, mỗi việc một giây, chạy cùng lúc
"het $([math]::Round($dongHo.Elapsed.TotalSeconds, 1)) giay"</code></pre>
<div class="out">7.7.1
mot
hai
nhieu
chua dat
het 1.1 giay</div>
<p>Ba việc, mỗi việc một giây, xong trong khoảng một giây vì chạy cùng lúc.</p>
<table><thead><tr><th>Việc</th><th>5.1 (có sẵn)</th><th>7 (cài thêm)</th></tr></thead><tbody>
<tr><td>Tên chương trình</td><td><code>powershell</code></td><td><code>pwsh</code></td></tr>
<tr><td>Chạy được trên</td><td>chỉ Windows</td><td>Windows, macOS, Linux</td></tr>
<tr><td><code>&amp;&amp;</code>, <code>||</code>, <code>??</code>, <code>? :</code></td><td>không</td><td>có</td></tr>
<tr><td>Chạy song song</td><td>tự viết bằng job</td><td><code>ForEach-Object -Parallel</code></td></tr>
<tr><td>Ghi tệp chữ Việt</td><td>mỗi lệnh một mã hoá (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">Bài 20.2</a>)</td><td>UTF-8</td></tr>
<tr><td>Mô-đun quản trị rất cũ</td><td>chạy hết</td><td>một số ít phải gọi lại bản 5.1</td></tr>
</tbody></table>
<p><strong>Chọn thế nào:</strong> gõ hằng ngày thì dùng 7. Viết script cho máy người khác thì viết sao cho chạy được cả 5.1, trừ khi nhóm đã thống nhất cài 7.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Khi hỗ trợ từ xa, người ta gửi nhau lệnh <strong>chỉ đọc</strong> trước (<code>Get-…</code>), xem kết quả, rồi mới gửi lệnh có thay đổi.</li>
  <li>Lệnh có thay đổi thì chạy với <code>-WhatIf</code> và dán kết quả vào phiếu việc trước khi chạy thật.</li>
  <li>Script dùng tên đầy đủ (<code>Get-ChildItem</code>), không dùng tên tắt (<code>ls</code>, <code>gci</code>, <code>%</code>). Tên tắt để gõ tay.</li>
  <li>Cổng của mỗi dự án ghi trong README, để hai dự án không giành nhau.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Trên Windows, cổng 8080 bị chiếm, em làm gì?"<br><em>Mẫu:</em> "Em dùng <code>Get-NetTCPConnection -LocalPort 8080 -State Listen</code> lấy <code>OwningProcess</code>, xem đó là chương trình nào. Nếu là tiến trình cũ của em thì dừng theo số, nếu không thì đổi cổng."<br><em>Đào sâu:</em> "Nếu số tiến trình là 4 thì sao?"</li>
  <li><strong>Trung bình:</strong> "Vì sao không nên để <code>Format-Table</code> ở giữa ống dẫn?"<br><em>Mẫu:</em> "Nó đổi đối tượng thành chỉ dẫn vẽ bảng, nên lệnh sau không còn thuộc tính để lọc hay sắp. Em để nó cuối cùng, còn ở giữa thì dùng <code>Select-Object</code>."<br><em>Đào sâu:</em> "Vậy xuất CSV thì đặt gì trước <code>Export-Csv</code>?"</li>
  <li><strong>Khó:</strong> "Script chạy trên máy em mà hỏng trên máy chủ Windows. Em kiểm gì trước?"<br><em>Mẫu:</em> "Phiên bản: <code>$PSVersionTable</code>. Máy em có thể là 7, máy chủ là 5.1, nên <code>&amp;&amp;</code>, <code>??</code> hay mã hoá tệp khác nhau. Sau đó là quyền và chính sách chạy script."<br><em>Đào sâu:</em> "Làm sao để script tự báo khi sai phiên bản?" Gợi ý: <code>#Requires -Version 7</code>.</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th></tr></thead><tbody>
<tr><td>Ai đang giữ cổng 8080</td><td><code>Get-Process -Id (Get-NetTCPConnection -LocalPort 8080 -State Listen).OwningProcess</code></td></tr>
<tr><td>Mười tệp lớn nhất dưới thư mục này</td><td><code>Get-ChildItem -Recurse -File | Sort-Object Length -Descending | Select-Object -First 10 Name, Length</code></td></tr>
<tr><td>Theo dõi log</td><td><code>Get-Content app.log -Wait -Tail 20</code></td></tr>
<tr><td>Chỗ trống còn lại của các ổ</td><td><code>Get-PSDrive -PSProvider FileSystem</code></td></tr>
<tr><td>Máy bật được bao lâu</td><td><code>(Get-Date) - (Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></td></tr>
<tr><td>Kiểm tra cổng của máy khác</td><td><code>Test-NetConnection may-chu -Port 5432</code></td></tr>
<tr><td>Chép kết quả vào bộ nhớ tạm</td><td><code>Get-Process | Out-String | Set-Clipboard</code></td></tr>
<tr><td>Xem lại lệnh đã gõ</td><td><code>Get-History</code>, hoặc <code>Ctrl</code> + <code>R</code> để tìm</td></tr>
</tbody></table>
<p>Đã chạy thật với cổng và tên máy của máy thử. Riêng <code>Set-Clipboard</code>, <code>-Wait</code> và <code>Ctrl</code> + <code>R</code> cần một cửa sổ thật nên bạn tự thử.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Làm trong thư mục <code>hoc-windows</code>, cửa sổ thường, không cần quyền quản trị. Cần Node cho bước 3; không có Node thì thay bằng một máy chủ dev bất kỳ của bạn.</p>
<ol>
  <li>Tạo hai tệp log như đầu bài. Tìm ba dòng <code>ERROR</code> và nói số dòng của chúng.</li>
  <li>Đoán kết quả của <code>Remove-Item log&#92;*.log -WhatIf</code>, chạy, rồi kiểm rằng tệp vẫn còn.</li>
  <li>Lưu <code>may-chu.js</code>, bật nó ở một thẻ. Ở thẻ khác, bật lần nữa để thấy lỗi. Từ số cổng tìm ra số tiến trình, rồi tên. Dừng đúng nó và chứng minh cổng đã trống.</li>
  <li>Xuất mười tiến trình tốn RAM nhất ra <code>ram.csv</code>, chỉ gồm tên, số và dung lượng. Mở tệp xem.</li>
  <li>Chạy một lệnh có <code>&amp;&amp;</code> trong <code>powershell</code> rồi trong <code>pwsh</code>. Giải thích.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 3 làm được mà không dừng nhầm tiến trình nào khác, và bạn nói được từng mũi tên trong sơ đồ cổng.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li><code>npm run dev</code> báo cổng 5173 đang bận. Lệnh đầu tiên nào đưa bạn gần nguyên nhân nhất?<br>A. <code>Stop-Process -Name node</code><br>B. <code>Test-NetConnection localhost -Port 5173</code><br>C. <code>Get-NetTCPConnection -LocalPort 5173 -State Listen</code><br>D. <code>Restart-Service WinNat</code></li>
  <li><code>Get-Process | Format-Table Name, Id | Where-Object Name -eq node</code> không ra gì dù node đang chạy. Vì sao?<br>A. Sau Format-Table, trong ống không còn tiến trình mà chỉ còn chỉ dẫn vẽ bảng<br>B. <code>-eq</code> phân biệt hoa thường mà tiến trình tên là Node<br>C. <code>Where-Object</code> chỉ dùng cho tệp<br>D. Phải viết tên là node.exe, có đuôi</li>
  <li>Bạn chép <code>curl -X POST -d '{}' http://localhost:3000</code> vào Windows PowerShell 5.1 và gặp lỗi tham số lạ. Cách sửa đơn giản nhất?<br>A. Cài lại curl từ trang chính thức<br>B. Gõ <code>curl.exe</code> thay cho <code>curl</code><br>C. Chạy cửa sổ bằng quyền quản trị<br>D. Đổi hết dấu nháy thành nháy kép</li>
  <li><code>Remove-Item build -Recurse -WhatIf</code> làm gì?<br>A. Chuyển thư mục vào thùng rác<br>B. Hỏi có hay không trước mỗi tệp<br>C. Xoá thư mục rồi in ra danh sách đã xoá<br>D. In ra thứ sẽ bị xoá và không xoá gì</li>
  <li>Một script dùng <code>??</code> chạy được ở máy bạn, nhưng đồng nghiệp gặp lỗi cú pháp. So sánh gì trước?<br>A. Nội dung <code>$env:PATH</code> trên hai máy<br>B. Chính sách chạy script của hai máy<br>C. <code>$PSVersionTable.PSVersion</code> trên hai máy<br>D. Hai cửa sổ có cùng chạy quyền quản trị không</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cmdlet</span><span class="v">lệnh của PowerShell, tên dạng Động từ-Danh từ</span></div>
  <div class="kv"><span class="k">Đối tượng, thuộc tính</span><span class="v">thứ chảy trong ống dẫn, và các mục có tên của nó</span></div>
  <div class="kv"><span class="k">Alias</span><span class="v">tên tắt, ví dụ <code>ls</code> cho <code>Get-ChildItem</code></span></div>
  <div class="kv"><span class="k">PID, <code>OwningProcess</code></span><span class="v">số của tiến trình; số tiến trình đang giữ cổng</span></div>
  <div class="kv"><span class="k"><code>-WhatIf</code></span><span class="v">nói sẽ làm gì mà không làm</span></div>
  <div class="kv"><span class="k"><code>-PassThru</code></span><span class="v">trả lại đối tượng vừa tạo hoặc vừa sửa</span></div>
  <div class="kv"><span class="k">CIM</span><span class="v">kho thông tin hệ thống của Windows, đọc bằng <code>Get-CimInstance</code></span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Lệnh này cho <code>OwningProcess</code>, số của chương trình đang giữ cổng. Test-NetConnection chỉ nói có thứ trả lời; dừng mọi tiến trình node có thể trúng công cụ bạn đang cần.</li>
  <li><strong>A.</strong> Lọc trước, định dạng sau cùng. <code>-eq</code> không phân biệt hoa thường, và Get-Process hiện tên không có .exe.</li>
  <li><strong>B.</strong> Ở 5.1, <code>curl</code> là tên khác của Invoke-WebRequest, có tham số khác. Curl thật đã có sẵn trên máy.</li>
  <li><strong>D.</strong> Hỏi từng bước là <code>-Confirm</code>. Xoá bằng dòng lệnh không bao giờ dùng thùng rác.</li>
  <li><strong>C.</strong> <code>??</code> chỉ có từ bản 7. Nếu do chính sách chạy script thì lỗi sẽ nói là việc chạy script bị chặn, chứ không phải sai cú pháp.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Lấy, lọc, sắp, xem, làm. <code>Format-Table</code> đứng cuối.</li>
  <li>Không nhớ lệnh: <code>Get-Command</code>, <code>Get-Help -Examples</code>, <code>Get-Member</code>.</li>
  <li>Cổng bận: cổng → <code>OwningProcess</code> → tên → quyết định → kiểm lại.</li>
  <li><code>-WhatIf</code> trước mọi lệnh xoá. Dừng tiến trình theo số, không theo tên.</li>
  <li>Trong 5.1, gõ <code>curl.exe</code>. Hằng ngày dùng PowerShell 7.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">20.4, viết script PowerShell</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Get-NetTCPConnection</span><span class="lc-sub">mọi trạng thái kết nối và cách lọc theo cổng</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_objects" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microsoft: đối tượng trong PowerShell</span><span class="lc-sub">vì sao kết quả có thuộc tính</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/whats-new/migrating-from-windows-powershell-51-to-powershell-7" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Microsoft: chuyển từ 5.1 sang 7</span><span class="lc-sub">cài song song, khác biệt, mô-đun nào còn cần 5.1</span></span>
</a>
</div>
`,
};
