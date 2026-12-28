export default {
  title: "22.2 — Task Manager, Resource Monitor, Reliability Monitor|||22.2 — Task Manager, Resource Monitor, Reliability Monitor: đọc đúng cột",
  slug: "lnx-22-2-task-manager",
  type: 'LESSON',
  isFreePreview: true,
  description: "Đọc từng thẻ của Task Manager, tìm tệp đang làm ổ bận hay đang bị giữ, tìm ngày máy bắt đầu hỏng, và lệnh PowerShell cho cùng con số.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.2 · The tools already on your machine</span>
<h2>Task Manager, Resource Monitor, Reliability Monitor: three windows for half of all Windows cases</h2>
<p class="lead">"My computer keeps freezing, have a look." You press Ctrl+Shift+Esc and see a table full of numbers. Everyone has opened this table; few can read it. This lesson goes through it tab by tab, then opens two windows that few people know: one tells you <strong>which file keeps the disk busy</strong>, the other <strong>since which day</strong> the trouble began.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Read Task Manager in order: CPU, memory, disk, and only then program names.</li>
  <li>Use Resource Monitor to find a file that is held open and the program writing to the disk.</li>
  <li>Use Reliability Monitor to find the day it started and what was installed that day.</li>
  <li>Get the same numbers with PowerShell.</li>
</ul>
</div>
<p><strong>What we saw and what we did not.</strong> Tab, button and column names were compared with the text files inside an English Windows 11 machine (a preview build). We <strong>have not looked at the screen ourselves</strong>, so positions may differ a little, and the colours in Reliability Monitor are still unchecked. What each item means follows Microsoft's documentation, linked at the end. A Windows in another language shows other names. The PowerShell results were really run on a Windows 11 machine.</p>
<h3>Window 1: Task Manager</h3>
<p>Open it with <code>Ctrl + Shift + Esc</code>, or <code>Win + R</code> and <code>taskmgr</code>. On Windows 10, if you only see a short list, choose <strong>More details</strong>.</p>
<table><thead><tr><th>Tab</th><th>Question it answers</th><th>Look first at</th></tr></thead><tbody>
<tr><td>Processes</td><td>who is using the machine</td><td>click the CPU column title, then Memory, then Disk, to sort from the top</td></tr>
<tr><td>Performance</td><td>what is in short supply</td><td>four charts: which one is <strong>flat at the top</strong>?</td></tr>
<tr><td>Startup apps</td><td>what starts with the machine</td><td>the <strong>Startup impact</strong> column</td></tr>
<tr><td>Users</td><td>who is signed in and how much they use</td><td>shared machines</td></tr>
<tr><td>Details</td><td>the real file name, the PID, who runs it</td><td>right-click a column title, <strong>Select columns</strong> to add more</td></tr>
<tr><td>Services</td><td>which services are running</td><td>leads to the full Services window</td></tr>
</tbody></table>
<p>The right order is <strong>Performance first, Processes second</strong>. Know what is short before asking who took it.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">CPU at the top</span><span class="lz-t">some program is computing without pause</span><span class="lz-d">go to Processes, sort by CPU</span></div>
  <div class="lz-step"><span class="lz-k">Memory almost full</span><span class="lz-t">Windows has to borrow from the disk</span><span class="lz-d">sort by Memory, close the biggest thing you do not need</span></div>
  <div class="lz-step"><span class="lz-k">Disk at 100%</span><span class="lz-t">everything waits for the disk</span><span class="lz-d">go to Resource Monitor</span></div>
  <div class="lz-step"><span class="lz-k">All three low</span><span class="lz-t">the machine is <strong>waiting</strong> for something else: network, server, network drive</span><span class="lz-d">see <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Lesson 21.5</a></span></div>
</div>
<p>The same question in PowerShell. A loop was started on purpose here to keep one core busy:</p>
<pre><code class="language-powershell">$nhan = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object Name -notin '_Total', 'Idle' | Sort-Object PercentProcessorTime -Descending | Select-Object -First 3 IDProcess, Name, PercentProcessorTime, @{n='CaMay';e={'{0:N1}%' -f ($_.PercentProcessorTime / $nhan)}} | Format-Table</code></pre>
<div class="out">IDProcess Name                PercentProcessorTime CaMay
--------- ----                -------------------- -----
    25820 powershell#3                         103 6.4%
    10328 UngDungKhac                          81 5.1%
     1440 lsass                                 16 1.0%</div>
<p><code>PercentProcessorTime</code> counts per core, so it can exceed 100. The <code>CaMay</code> column ("whole machine") is divided by the number of processors: <strong>6.4%</strong> is what Task Manager will show, and on 16 logical processors 6.4% means <strong>one of them is completely stuck</strong>. A program that stays near 100 divided by the number of processors is a sign of an endless loop.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pressing End task on whatever is first.</strong> Three things are often killed unjustly: <code>System</code>, <code>Windows Explorer</code> (the taskbar disappears, usually to come back) and an antivirus during a scan. Before you press: right-click the row, open the file location or look the name up. End task is like pulling a plug: unsaved work in that program is gone.</p></div>
<h3>Memory: which number is worth worrying about</h3>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory | Format-List AvailableMBytes, PercentCommittedBytesInUse, PagesPersec</code></pre>
<div class="out">AvailableMBytes            : 20828
PercentCommittedBytesInUse : 36
PagesPersec                : 0</div>
<p><code>AvailableMBytes</code> is what can be used right now. "70% used" is fine while this number is still in the thousands. <code>PagesPersec</code> staying high <strong>for a long time</strong> is the sign that Windows is using the disk as memory.</p>
<h3>Startup apps: the most useful tab for your family</h3>
<p>The <strong>Startup impact</strong> column follows clear limits published by Microsoft:</p>
<table><thead><tr><th>Level</th><th>Means</th></tr></thead><tbody>
<tr><td>Low</td><td>under 300 milliseconds of CPU and under 292 KB of disk</td></tr>
<tr><td>Medium</td><td>up to 1 second of CPU, or up to 3 MB</td></tr>
<tr><td>High</td><td>over 1 second of CPU, or over 3 MB</td></tr>
<tr><td>Not measured</td><td>no data yet, usually just installed</td></tr>
</tbody></table>
<p>Switch off with the <strong>Disable</strong> button. That is off, not removed: you can enable it again at any time. Ask the owner about each one, and leave antivirus, keyboard, mouse and audio software alone.</p>
<pre><code class="language-powershell">Get-CimInstance Win32_StartupCommand | Measure-Object | Select-Object Count
Get-CimInstance Win32_StartupCommand | Where-Object Name -like 'OneDrive*' | Select-Object -First 1 | Format-List Name, Command, Location</code></pre>
<div class="out">Count
-----
   25

Name     : OneDriveSetup
Command  : C:&#92;Windows&#92;System32&#92;OneDriveSetup.exe /thfirstsetup
Location : HKU&#92;S-1-5-19&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</div>
<p>The command counts <strong>more</strong> than Task Manager because it includes the system's own accounts. Do not be surprised when the two lists differ.</p>
<h3>Window 2: Resource Monitor</h3>
<p>Open it with <code>resmon</code>. It has five tabs: Overview, CPU, Memory, Disk, Network. Two things it can do and Task Manager cannot:</p>
<p><strong>Job 1: which file keeps the disk busy.</strong> The <strong>Disk</strong> tab, the <strong>Disk Activity</strong> section, sorted by <strong>Total (B/sec)</strong>. Every row is a program with the <strong>path of the file</strong> it is reading or writing. You see at once whether it is an update, cloud synchronisation or the search index.</p>
<p><strong>Job 2: who is holding this file.</strong> Windows says "the file is open in another program" without saying which:</p>
<ol>
  <li>Open <code>resmon</code>, go to the <strong>CPU</strong> tab.</li>
  <li>Open the <strong>Associated Handles</strong> section.</li>
  <li>Type part of the file name into the search box.</li>
  <li>The <strong>Image</strong> column is the program holding it.</li>
</ol>
<p>A command that tells whether the disk is busy:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk | Format-Table @{n='O';e={($_.Name -split ' ')[0]}}, PercentIdleTime, CurrentDiskQueueLength, AvgDisksecPerTransfer</code></pre>
<div class="out">O      PercentIdleTime CurrentDiskQueueLength AvgDisksecPerTransfer
-      --------------- ---------------------- ---------------------
0                   96                      0                     0
1                   96                      2                     0
_Total              96                      2                     0</div>
<p><code>PercentIdleTime</code> 96 means the disk is idle 96% of the time. <code>CurrentDiskQueueLength</code> is the number of requests waiting at that instant; a single small number says nothing, staying high is what matters.</p>
<h3>Window 3: Reliability Monitor</h3>
<p>Open it with <code>perfmon /rel</code>, or type "reliability" into Start. Few people know this window, and it suits beginners best: it is a <strong>calendar</strong>. One column per day, a line on top showing the stability score, with 10 as the best. Below it: red marks for failures, yellow for warnings, blue for installations.</p>
<p>Step by step, for "I don't know since when it's broken":</p>
<ol>
  <li>Find the day the score <strong>dropped</strong> for the first time.</li>
  <li>Click that day. The list below has two groups: which program failed, and <strong>what was installed that day or the day before</strong>.</li>
  <li>Double-click a row for details: application name, module name, error code.</li>
  <li>Ask the owner: "Did you install something on Saturday?" With a concrete day people do remember.</li>
</ol>
<p>The same thing in the log:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='Application'; ProviderName='Application Error'; Id=1000 } -MaxEvents 1 | ForEach-Object { ($_.Message -split "&#96;n")[0..3] }</code></pre>
<div class="out">Faulting application name: TextInputHost.exe, version: 2610.26001.0.0, time stamp: 0x6adf2ef0
Faulting module name: Windows.UI.Xaml.dll, version: 10.0.26100.10068, time stamp: 0xd1350331
Exception code: 0xc0000409
Fault offset: 0x00000000003351ee</div>
<p>These four lines are the details behind one red mark. How to read them is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a>; this window has a lesson of its own in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-3-6-reliability-monitor">Log A to Z, 3.6</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — two things on the same day, therefore cause and effect.</strong> Software installed on Saturday, machine broken on Saturday: it sounds clear. But Windows may have updated itself that day too, and many failures had been repeating unnoticed. Treat it as <strong>suspect number one</strong>, then test: remove or disable it and see whether the failures stop.</p></div>
<h3>What to tell the person</h3>
<p>"Your computer is not weak. A photo sync program has been writing to the disk since this morning, so everything had to wait. We paused it together. The stability chart shows that it all began on Saturday, the day it was installed." One sentence for the cause, one for the evidence, one for what you did.</p>
<h3>When to stop and use another way</h3>
<ul>
  <li>Reliability Monitor is full of red hardware marks (Windows Hardware error): back up, and stop cleaning software.</li>
  <li>The program you want to stop belongs to a company: ask IT.</li>
  <li>Task Manager freezes too: wait a minute. If even the mouse pointer stands still, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Lesson 21.3</a>.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔗</span><div class="lz-nbody"><div class="lz-ntitle">Analyze wait chain</div><div class="lz-nsub">Details tab, right-click a frozen program: Windows shows <strong>whom it is waiting for</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📸</span><div class="lz-nbody"><div class="lz-ntitle">Create memory dump file</div><div class="lz-nsub">In the same right-click menu. Creates a file for developers. It contains everything in memory, passwords included: do not send it around.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧮</span><div class="lz-nbody"><div class="lz-ntitle">A chart per processor</div><div class="lz-nsub">Performance tab, right-click the CPU chart, Change graph to, Logical processors. One box at the ceiling is a single-threaded program.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📈</span><div class="lz-nbody"><div class="lz-ntitle">Performance Monitor</div><div class="lz-nsub"><code>perfmon</code> can record numbers to a file for days. Use it when the trouble only happens at midnight.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Task Manager shows Disk 100%. What next?"<br><em>Sample:</em> "Open Resource Monitor, Disk tab, see which program writes which file, then decide whether to stop it or wait."<br><em>Follow-up:</em> "What does 100% at only a few MB per second mean?"</li>
  <li><strong>Intermediate:</strong> "A program sits at 12.5% CPU on 8 logical processors for an hour. Your thoughts?"<br><em>Sample:</em> "It uses one processor completely: an endless loop or single-threaded computing. I would look at its threads with Process Explorer."<br><em>Follow-up:</em> "How do you tell the two apart?"</li>
  <li><strong>Hard:</strong> "The trouble only happens at three in the morning. Nobody is there."<br><em>Sample:</em> "I check Reliability Monitor and Event Viewer around that time, compare with scheduled tasks, then let a performance recording run overnight."<br><em>Follow-up:</em> "Which counters, and how often?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Window</th><th>PowerShell</th></tr></thead><tbody>
<tr><td>Who uses the CPU</td><td><code>taskmgr</code>, Processes</td><td>the class <code>Win32_PerfFormattedData_PerfProc_Process</code></td></tr>
<tr><td>Memory left</td><td><code>taskmgr</code>, Performance, Memory</td><td><code>Win32_PerfFormattedData_PerfOS_Memory</code></td></tr>
<tr><td>Is the disk busy</td><td><code>resmon</code>, Disk</td><td><code>Win32_PerfFormattedData_PerfDisk_PhysicalDisk</code></td></tr>
<tr><td>What starts by itself</td><td><code>taskmgr</code>, Startup apps</td><td><code>Get-CimInstance Win32_StartupCommand</code></td></tr>
<tr><td>Who holds a file</td><td><code>resmon</code>, CPU, Associated Handles</td><td>nothing built in; <code>handle</code> from Sysinternals</td></tr>
<tr><td>Since which day</td><td><code>perfmon /rel</code></td><td>the block below</td></tr>
<tr><td>Stop a program</td><td>End task</td><td><code>Stop-Process -Id …</code></td></tr>
</tbody></table>
<p>Reading Reliability Monitor's data with a command (run in an administrator window; a normal window may be refused):</p>
<pre><code class="language-powershell">Get-CimInstance Win32_ReliabilityRecords | Sort-Object TimeGenerated -Descending |
  Select-Object -First 10 TimeGenerated, SourceName, ProductName
Get-CimInstance Win32_ReliabilityStabilityMetrics | Group-Object { $_.TimeGenerated.ToString('yyyy-MM-dd') } |
  Select-Object -First 7 Name, @{n='Diem';e={$_.Group[0].SystemStabilityIndex}}      # one stability score (Diem) per day, 10 is the best</code></pre>
<p>Windows stores one score per hour. <code>Group-Object</code> keeps the latest one of each day, like the calendar in the window.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> a Windows 10 or 11 machine. No administrator rights.</p>
<ol>
  <li>Open Task Manager and leave the Performance tab open for two minutes of normal work. Write down the four "normal" levels of your machine. Only then will you recognise what is strange.</li>
  <li>In Startup apps find three entries marked High. Which ones do you really need right at start-up?</li>
  <li>Open a Word file, then use Resource Monitor to find who is holding it.</li>
  <li>Open Reliability Monitor and find the day with the lowest score. Read one row of details.</li>
  <li>Run the first PowerShell block and compare it with Task Manager.</li>
</ol>
<p><strong>Done when:</strong> you can say how much CPU, memory and disk your machine normally uses.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Which tab do you open first when a Windows machine feels slow?<br>A. Users<br>B. Services<br>C. Performance<br>D. Details, sorted by the name of the program</li>
  <li>On 16 logical processors a program stays at 6.2% for an hour. What does it mean?<br>A. It uses one processor completely<br>B. It is almost idle<br>C. Task Manager is wrong<br>D. It uses 6.2% of each of the sixteen processors in turn</li>
  <li>"The file is open in another program." Where do you find which one?<br>A. Reliability Monitor, today's column<br>B. Task Manager, Startup apps<br>C. Disk Management<br>D. Resource Monitor, CPU tab, Associated Handles</li>
  <li>The score dropped on the 14th, and an app was installed on the 14th. What is the right next step?<br>A. Tell the owner the app is malware<br>B. Disable or remove it and see whether the failures stop<br>C. Reinstall Windows, since the date is proven<br>D. Ignore it, dates never help</li>
  <li>What does Disable in Startup apps do?<br>A. Removes the app<br>B. Stops it from starting by itself; you can enable it again<br>C. Blocks its network access<br>D. Deletes the app's settings but keeps its files on the disk</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PID</span><span class="v">the number Windows gives to each running process</span></div>
  <div class="kv"><span class="k">Handle</span><span class="v">the "grip" a program uses to hold an open file</span></div>
  <div class="kv"><span class="k">Startup impact</span><span class="v">how much an app slows down the start of the machine</span></div>
  <div class="kv"><span class="k">Logical processor</span><span class="v">how many things the CPU can do at once; often twice the number of cores</span></div>
  <div class="kv"><span class="k">Stability score</span><span class="v">Reliability Monitor's scale up to 10, which drops when something fails</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> First find out what is short: CPU, memory or disk. Then ask who uses it.</li>
  <li><strong>A.</strong> 100 / 16 = 6.25. Staying exactly there suggests a loop on one thread.</li>
  <li><strong>D.</strong> Type part of the file name there; the Image column names the program.</li>
  <li><strong>B.</strong> A matching date gives a suspect. Only a test gives a cause.</li>
  <li><strong>B.</strong> The app stays installed and still opens when you click it.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Performance first to see what is short, Processes second to see who took it.</li>
  <li>100 divided by the number of processors is the mark of a program stuck on one core.</li>
  <li>Resource Monitor knows file names: who writes them, who holds them.</li>
  <li>Reliability Monitor is a calendar: find the day of the drop, see what was installed.</li>
  <li>The same day makes a suspect, not a verdict.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-3-event-viewer-services">22.3, Event Viewer, Services and four admin panels</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/troubleshoot/windows-server/support-tools/support-tools-task-manager" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Microsoft: troubleshooting with Task Manager</span><span class="lc-sub">the tabs, wait chains, a chart per processor</span></span>
</a>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/configure-startup-applications-in-windows-115a420a-0bff-4a6f-90e0-1934c844e473" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Microsoft: startup applications</span><span class="lc-sub">the limits for Low, Medium, High</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Microsoft: the <code>perfmon</code> command</span><span class="lc-sub"><code>/rel</code>, <code>/res</code>, <code>/report</code></span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.2 · Công cụ có sẵn trên máy</span>
<h2>Task Manager, Resource Monitor, Reliability Monitor: ba cửa sổ đủ cho nửa số ca Windows</h2>
<p class="lead">"Máy anh cứ đứng hình, em xem hộ." Bạn bấm Ctrl+Shift+Esc, thấy một bảng đầy số. Ai cũng từng mở bảng này, ít người đọc được nó. Bài này đọc cùng bạn từng thẻ, rồi mở thêm hai cửa sổ mà ít người biết: một cái cho biết <strong>ổ đĩa bận vì tệp nào</strong>, một cái cho biết <strong>máy bắt đầu hỏng từ hôm nào</strong>.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Đọc Task Manager theo thứ tự: CPU, bộ nhớ, ổ đĩa, rồi mới tới tên chương trình.</li>
  <li>Dùng Resource Monitor để tìm tệp đang bị giữ và chương trình đang ghi ổ.</li>
  <li>Dùng Reliability Monitor để tìm ngày sự cố bắt đầu và thứ được cài hôm đó.</li>
  <li>Lấy lại đúng những con số ấy bằng PowerShell.</li>
</ul>
</div>
<p><strong>Chỗ nào đã thấy, chỗ nào chưa.</strong> Tên thẻ, nút và cột đã đối chiếu với tệp chữ bên trong một máy Windows 11 tiếng Anh (bản dùng thử). Bọn mình <strong>chưa tự mắt nhìn trên màn hình</strong>, nên vị trí có thể khác đôi chút, và màu dấu trong Reliability Monitor thì chưa kiểm được. Nghĩa của từng mục theo tài liệu Microsoft, dẫn ở cuối bài. Windows tiếng Việt sẽ ghi khác. Kết quả PowerShell là chạy thật trên một máy Windows 11.</p>
<h3>Cửa sổ 1: Task Manager</h3>
<p>Mở: <code>Ctrl + Shift + Esc</code>, hoặc <code>Win + R</code> rồi gõ <code>taskmgr</code>. Trên Windows 10, nếu chỉ thấy một danh sách ngắn, bấm <strong>More details</strong>.</p>
<table><thead><tr><th>Thẻ</th><th>Trả lời câu hỏi</th><th>Nhìn gì trước</th></tr></thead><tbody>
<tr><td>Processes</td><td>ai đang dùng máy</td><td>bấm tiêu đề cột CPU, rồi Memory, rồi Disk để xếp từ cao xuống</td></tr>
<tr><td>Performance</td><td>máy thiếu thứ gì</td><td>bốn biểu đồ: cái nào <strong>nằm ngang ở đỉnh</strong>?</td></tr>
<tr><td>Startup apps</td><td>cái gì tự chạy khi mở máy</td><td>cột <strong>Startup impact</strong></td></tr>
<tr><td>Users</td><td>ai đang đăng nhập, dùng bao nhiêu</td><td>máy chung nhiều người</td></tr>
<tr><td>Details</td><td>tên tệp thật, số PID, người chạy</td><td>bấm phải tiêu đề cột, <strong>Select columns</strong> để thêm cột</td></tr>
<tr><td>Services</td><td>dịch vụ nào đang chạy</td><td>có đường sang cửa sổ Services đầy đủ</td></tr>
</tbody></table>
<p>Thứ tự đúng là <strong>Performance trước, Processes sau</strong>. Biết thiếu thứ gì rồi mới hỏi ai lấy.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">CPU ở đỉnh</span><span class="lz-t">có chương trình tính toán liên tục</span><span class="lz-d">sang Processes, xếp theo CPU</span></div>
  <div class="lz-step"><span class="lz-k">Memory gần đầy</span><span class="lz-t">Windows phải dùng tạm ổ đĩa</span><span class="lz-d">xếp theo Memory, đóng thứ to nhất mà không cần</span></div>
  <div class="lz-step"><span class="lz-k">Disk 100%</span><span class="lz-t">mọi thứ phải chờ ổ</span><span class="lz-d">sang Resource Monitor</span></div>
  <div class="lz-step"><span class="lz-k">Cả ba đều thấp</span><span class="lz-t">máy đang <strong>chờ</strong> thứ khác: mạng, máy chủ, ổ mạng</span><span class="lz-d">xem lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Bài 21.5</a></span></div>
</div>
<p>Cùng câu hỏi đó bằng PowerShell. Ở đây có một vòng lặp cố tình chạy để làm bận một nhân:</p>
<pre><code class="language-powershell">$nhan = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object Name -notin '_Total', 'Idle' | Sort-Object PercentProcessorTime -Descending | Select-Object -First 3 IDProcess, Name, PercentProcessorTime, @{n='CaMay';e={'{0:N1}%' -f ($_.PercentProcessorTime / $nhan)}} | Format-Table</code></pre>
<div class="out">IDProcess Name                PercentProcessorTime CaMay
--------- ----                -------------------- -----
    25820 powershell#3                         103 6.4%
    10328 UngDungKhac                          81 5.1%
     1440 lsass                                 16 1.0%</div>
<p>Cột <code>PercentProcessorTime</code> tính theo một nhân nên có thể vượt 100. Cột <code>CaMay</code> đã chia cho số nhân: <strong>6,4%</strong> là con số Task Manager sẽ cho thấy, và 6,4% ở máy 16 luồng nghĩa là <strong>trọn một nhân đang kẹt cứng</strong>. Một chương trình đứng mãi quanh con số 100 chia số luồng là dấu hiệu của vòng lặp vô tận.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bấm End task thứ đứng đầu bảng.</strong> Ba thứ hay bị giết oan: <code>System</code>, <code>Windows Explorer</code> (mất thanh tác vụ, thường tự quay lại) và phần mềm diệt virus đang quét. Trước khi bấm: bấm phải vào dòng đó, chọn mở nơi chứa tệp hoặc tìm trên mạng. End task giống rút phích: việc đang làm dở trong chương trình đó mất luôn.</p></div>
<h3>Bộ nhớ: con số nào mới đáng lo</h3>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory | Format-List AvailableMBytes, PercentCommittedBytesInUse, PagesPersec</code></pre>
<div class="out">AvailableMBytes            : 20828
PercentCommittedBytesInUse : 36
PagesPersec                : 0</div>
<p><code>AvailableMBytes</code> là phần còn dùng được ngay. RAM "đã dùng 70%" không sao khi con số này còn vài nghìn. <code>PagesPersec</code> cao <strong>kéo dài</strong> mới là dấu hiệu Windows đang phải mượn ổ đĩa làm RAM.</p>
<h3>Thẻ Startup apps: việc hữu ích nhất cho người nhà</h3>
<p>Cột <strong>Startup impact</strong> có ngưỡng rõ ràng do Microsoft công bố:</p>
<table><thead><tr><th>Mức</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td>Low</td><td>dưới 300 mili giây CPU và dưới 292 KB đọc ổ</td></tr>
<tr><td>Medium</td><td>tới 1 giây CPU, hoặc tới 3 MB</td></tr>
<tr><td>High</td><td>trên 1 giây CPU, hoặc trên 3 MB</td></tr>
<tr><td>Not measured</td><td>chưa đo được, thường là mới cài</td></tr>
</tbody></table>
<p>Tắt bằng nút <strong>Disable</strong>. Đây là tắt, không phải gỡ: bật lại được bất cứ lúc nào. Hỏi chủ máy từng cái một, và đừng tắt phần mềm diệt virus, driver bàn phím, chuột, âm thanh.</p>
<pre><code class="language-powershell">Get-CimInstance Win32_StartupCommand | Measure-Object | Select-Object Count
Get-CimInstance Win32_StartupCommand | Where-Object Name -like 'OneDrive*' | Select-Object -First 1 | Format-List Name, Command, Location</code></pre>
<div class="out">Count
-----
   25

Name     : OneDriveSetup
Command  : C:&#92;Windows&#92;System32&#92;OneDriveSetup.exe /thfirstsetup
Location : HKU&#92;S-1-5-19&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</div>
<p>Lệnh đếm được <strong>nhiều hơn</strong> Task Manager vì nó tính cả các tài khoản của hệ thống. Đừng ngạc nhiên khi hai danh sách lệch nhau.</p>
<h3>Cửa sổ 2: Resource Monitor</h3>
<p>Mở: <code>resmon</code>. Có năm thẻ: Overview, CPU, Memory, Disk, Network. Hai việc nó làm được mà Task Manager không làm:</p>
<p><strong>Việc 1: ổ bận vì tệp nào.</strong> Thẻ <strong>Disk</strong>, ô <strong>Disk Activity</strong>, xếp theo cột <strong>Total (B/sec)</strong>. Mỗi dòng là một chương trình cùng <strong>đường dẫn tệp</strong> nó đang đọc ghi. Bạn thấy ngay là do bản cập nhật, do đồng bộ đám mây, hay do chỉ mục tìm kiếm.</p>
<p><strong>Việc 2: ai đang giữ tệp này.</strong> Windows báo "tệp đang được mở trong chương trình khác" mà không nói chương trình nào:</p>
<ol>
  <li>Mở <code>resmon</code>, sang thẻ <strong>CPU</strong>.</li>
  <li>Mở ô <strong>Associated Handles</strong>.</li>
  <li>Gõ một phần tên tệp vào ô tìm.</li>
  <li>Cột <strong>Image</strong> là tên chương trình đang giữ nó.</li>
</ol>
<p>Lệnh cho biết ổ có bận không:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk | Format-Table @{n='O';e={($_.Name -split ' ')[0]}}, PercentIdleTime, CurrentDiskQueueLength, AvgDisksecPerTransfer</code></pre>
<div class="out">O      PercentIdleTime CurrentDiskQueueLength AvgDisksecPerTransfer
-      --------------- ---------------------- ---------------------
0                   96                      0                     0
1                   96                      2                     0
_Total              96                      2                     0</div>
<p><code>PercentIdleTime</code> 96 nghĩa là ổ rảnh 96%. <code>CurrentDiskQueueLength</code> là số yêu cầu đang xếp hàng ngay lúc đo; một con số lẻ tẻ không nói lên gì, đứng cao suốt mới đáng lo.</p>
<h3>Cửa sổ 3: Reliability Monitor</h3>
<p>Mở: <code>perfmon /rel</code>, hoặc gõ "reliability" vào Start. Đây là cửa sổ ít người biết mà hợp với người mới nhất: một <strong>cuốn lịch</strong>. Mỗi cột một ngày, đường ở trên là điểm ổn định, cao nhất là 10. Bên dưới là dấu đỏ cho sự cố, dấu vàng cho cảnh báo, dấu xanh cho lần cài đặt.</p>
<p>Làm từng bước với câu "máy anh hỏng từ hôm nào không rõ":</p>
<ol>
  <li>Tìm ngày điểm <strong>tụt xuống</strong> lần đầu.</li>
  <li>Bấm vào cột ngày đó. Danh sách bên dưới có hai nhóm: chương trình nào hỏng, và <strong>thứ gì được cài cùng ngày hoặc hôm trước</strong>.</li>
  <li>Bấm đúp một dòng để xem chi tiết: tên ứng dụng, tên module, mã lỗi.</li>
  <li>Hỏi chủ máy: "Hôm thứ bảy anh có cài gì không?" Có ngày cụ thể thì người ta nhớ ra.</li>
</ol>
<p>Cùng thứ đó trong nhật ký:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='Application'; ProviderName='Application Error'; Id=1000 } -MaxEvents 1 | ForEach-Object { ($_.Message -split "&#96;n")[0..3] }</code></pre>
<div class="out">Faulting application name: TextInputHost.exe, version: 2610.26001.0.0, time stamp: 0x6adf2ef0
Faulting module name: Windows.UI.Xaml.dll, version: 10.0.26100.10068, time stamp: 0xd1350331
Exception code: 0xc0000409
Fault offset: 0x00000000003351ee</div>
<p>Bốn dòng này chính là phần chi tiết của một dấu đỏ. Cách đọc nằm ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a>; riêng cửa sổ này có hẳn một bài ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-3-6-reliability-monitor">Log A đến Z, 3.6</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy hai việc cùng ngày rồi kết luận.</strong> Cài phần mềm hôm thứ bảy, máy hỏng hôm thứ bảy, nghe như đã rõ. Nhưng hôm đó Windows cũng có thể tự cập nhật, và nhiều sự cố lặp lại từ trước mà không ai để ý. Coi đó là <strong>nghi phạm số một</strong>, rồi thử: gỡ hoặc tắt nó, xem sự cố có hết không.</p></div>
<h3>Nói gì với người nhờ</h3>
<p>"Máy anh không yếu. Có một chương trình đồng bộ ảnh đang ghi ổ liên tục từ sáng, nên cái gì cũng phải chờ. Em đã cho nó tạm dừng cùng anh. Biểu đồ ổn định cho thấy mọi chuyện bắt đầu hôm thứ bảy, đúng hôm cài nó." Một câu nguyên nhân, một câu bằng chứng, một câu việc đã làm.</p>
<h3>Khi nào dừng và làm cách khác</h3>
<ul>
  <li>Reliability Monitor đầy dấu đỏ về phần cứng (Windows Hardware error): sao lưu, đừng dọn phần mềm nữa.</li>
  <li>Chương trình bạn định dừng thuộc về công ty: hỏi IT.</li>
  <li>Task Manager cũng treo: chờ một phút. Nếu cả con trỏ chuột đứng yên, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Bài 21.3</a>.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔗</span><div class="lz-nbody"><div class="lz-ntitle">Analyze wait chain</div><div class="lz-nsub">Thẻ Details, bấm phải một chương trình đang đơ: Windows chỉ ra nó đang <strong>chờ ai</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📸</span><div class="lz-nbody"><div class="lz-ntitle">Create memory dump file</div><div class="lz-nsub">Cũng ở menu bấm phải. Tạo tệp cho lập trình viên đọc. Tệp này chứa mọi thứ trong bộ nhớ, kể cả mật khẩu: đừng gửi bừa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧮</span><div class="lz-nbody"><div class="lz-ntitle">Biểu đồ từng luồng</div><div class="lz-nsub">Thẻ Performance, bấm phải biểu đồ CPU, Change graph to, Logical processors. Một ô kịch trần là chương trình đơn luồng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📈</span><div class="lz-nbody"><div class="lz-ntitle">Performance Monitor</div><div class="lz-nsub"><code>perfmon</code> ghi số liệu nhiều ngày ra tệp. Dùng khi sự cố chỉ xảy ra lúc nửa đêm.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Task Manager ghi Disk 100%. Em làm gì tiếp?"<br><em>Mẫu:</em> "Mở Resource Monitor, thẻ Disk, xem chương trình nào ghi tệp nào, rồi mới quyết định dừng hay chờ."<br><em>Đào sâu:</em> "Ổ 100% mà tốc độ chỉ vài MB mỗi giây nghĩa là gì?"</li>
  <li><strong>Trung bình:</strong> "Một chương trình đứng ở 12,5% CPU trên máy 8 luồng suốt một giờ. Em nghĩ gì?"<br><em>Mẫu:</em> "Nó dùng trọn một luồng, nghi vòng lặp vô tận hoặc việc tính toán đơn luồng. Em xem luồng nào bận bằng Process Explorer."<br><em>Đào sâu:</em> "Phân biệt hai khả năng đó thế nào?"</li>
  <li><strong>Khó:</strong> "Sự cố chỉ xảy ra ba giờ sáng. Không ai ngồi trước máy."<br><em>Mẫu:</em> "Xem Reliability Monitor và Event Viewer quanh giờ đó, đối chiếu việc hẹn giờ, rồi đặt bộ ghi hiệu năng chạy qua đêm."<br><em>Đào sâu:</em> "Ghi những bộ đếm nào, bao lâu một lần?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Cửa sổ</th><th>PowerShell</th></tr></thead><tbody>
<tr><td>Ai ăn CPU</td><td><code>taskmgr</code>, thẻ Processes</td><td>lớp <code>Win32_PerfFormattedData_PerfProc_Process</code></td></tr>
<tr><td>RAM còn bao nhiêu</td><td><code>taskmgr</code>, Performance, Memory</td><td><code>Win32_PerfFormattedData_PerfOS_Memory</code></td></tr>
<tr><td>Ổ có bận không</td><td><code>resmon</code>, thẻ Disk</td><td><code>Win32_PerfFormattedData_PerfDisk_PhysicalDisk</code></td></tr>
<tr><td>Cái gì tự chạy</td><td><code>taskmgr</code>, thẻ Startup apps</td><td><code>Get-CimInstance Win32_StartupCommand</code></td></tr>
<tr><td>Ai giữ tệp</td><td><code>resmon</code>, thẻ CPU, Associated Handles</td><td>không có sẵn; <code>handle</code> của Sysinternals</td></tr>
<tr><td>Hỏng từ hôm nào</td><td><code>perfmon /rel</code></td><td>khối bên dưới</td></tr>
<tr><td>Dừng một chương trình</td><td>End task</td><td><code>Stop-Process -Id …</code></td></tr>
</tbody></table>
<p>Lấy dữ liệu của Reliability Monitor bằng lệnh (đã chạy trong cửa sổ quản trị; cửa sổ thường có thể bị từ chối):</p>
<pre><code class="language-powershell">Get-CimInstance Win32_ReliabilityRecords | Sort-Object TimeGenerated -Descending |
  Select-Object -First 10 TimeGenerated, SourceName, ProductName
Get-CimInstance Win32_ReliabilityStabilityMetrics | Group-Object { $_.TimeGenerated.ToString('yyyy-MM-dd') } |
  Select-Object -First 7 Name, @{n='Diem';e={$_.Group[0].SystemStabilityIndex}}      # mỗi ngày một điểm ổn định, cao nhất là 10</code></pre>
<p>Windows ghi mỗi giờ một điểm. <code>Group-Object</code> gộp lại và giữ điểm mới nhất của từng ngày, giống cuốn lịch trong cửa sổ.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một máy Windows 10 hoặc 11. Không cần quyền quản trị.</p>
<ol>
  <li>Mở Task Manager, để thẻ Performance trong hai phút khi làm việc bình thường. Ghi lại bốn mức "bình thường" của máy bạn. Sau này mới biết thế nào là lạ.</li>
  <li>Trong thẻ Startup apps, tìm ba thứ có mức High. Cái nào bạn thật sự cần ngay khi mở máy?</li>
  <li>Mở một tệp Word, rồi dùng Resource Monitor tìm xem ai đang giữ nó.</li>
  <li>Mở Reliability Monitor, tìm ngày thấp điểm nhất. Đọc một dòng chi tiết.</li>
  <li>Chạy khối PowerShell đầu tiên và so với Task Manager.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nói được máy mình bình thường dùng bao nhiêu CPU, RAM và ổ đĩa.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Máy Windows ì ạch, mở thẻ nào trước?<br>A. Users<br>B. Services<br>C. Performance<br>D. Details, xếp theo tên chương trình</li>
  <li>Máy 16 luồng, một chương trình đứng mãi ở 6,2% suốt một giờ. Nghĩa là gì?<br>A. Nó dùng trọn một luồng<br>B. Nó gần như đang nghỉ<br>C. Task Manager đo sai<br>D. Nó lần lượt dùng 6,2% của từng luồng trong mười sáu luồng</li>
  <li>"Tệp đang được mở trong chương trình khác." Tìm chương trình đó ở đâu?<br>A. Reliability Monitor, cột hôm nay<br>B. Task Manager, Startup apps<br>C. Disk Management<br>D. Resource Monitor, thẻ CPU, Associated Handles</li>
  <li>Điểm tụt hôm 14, và có một ứng dụng được cài hôm 14. Bước tiếp theo đúng là gì?<br>A. Nói với chủ máy ứng dụng đó là mã độc<br>B. Tắt hoặc gỡ nó, xem sự cố có hết không<br>C. Cài lại Windows, vì ngày đã rõ<br>D. Bỏ qua, ngày tháng chẳng giúp được gì</li>
  <li>Nút Disable trong Startup apps làm gì?<br>A. Gỡ ứng dụng<br>B. Không cho nó tự chạy nữa; bật lại được<br>C. Chặn nó vào mạng<br>D. Xoá cài đặt của ứng dụng nhưng giữ lại tệp trên ổ</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PID</span><span class="v">con số Windows đặt cho mỗi tiến trình đang chạy</span></div>
  <div class="kv"><span class="k">Handle</span><span class="v">"tay nắm" một chương trình dùng để giữ tệp đang mở</span></div>
  <div class="kv"><span class="k">Startup impact</span><span class="v">mức làm chậm lúc mở máy của một ứng dụng</span></div>
  <div class="kv"><span class="k">Luồng (logical processor)</span><span class="v">số việc CPU làm được cùng lúc; thường gấp đôi số nhân</span></div>
  <div class="kv"><span class="k">Điểm ổn định</span><span class="v">thang tới 10 của Reliability Monitor, tụt khi có sự cố</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Trước hết xem thiếu thứ gì: CPU, bộ nhớ hay ổ đĩa. Sau đó mới hỏi ai dùng.</li>
  <li><strong>A.</strong> 100 / 16 = 6,25. Đứng đúng ở đó là dấu hiệu một luồng chạy vòng lặp.</li>
  <li><strong>D.</strong> Gõ một phần tên tệp vào đó; cột Image là tên chương trình.</li>
  <li><strong>B.</strong> Trùng ngày cho một nghi phạm. Chỉ phép thử mới cho nguyên nhân.</li>
  <li><strong>B.</strong> Ứng dụng vẫn còn đó và vẫn mở được khi bạn bấm.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Performance trước để biết thiếu gì, Processes sau để biết ai lấy.</li>
  <li>100 chia số luồng là con số của một chương trình kẹt trọn một nhân.</li>
  <li>Resource Monitor biết tên tệp: ai đang ghi, ai đang giữ.</li>
  <li>Reliability Monitor là cuốn lịch: tìm ngày điểm tụt, xem hôm đó cài gì.</li>
  <li>Trùng ngày là nghi phạm, chưa phải kết luận.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-3-event-viewer-services">22.3, Event Viewer, Services và bốn bảng quản trị</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/troubleshoot/windows-server/support-tools/support-tools-task-manager" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Microsoft: dùng Task Manager để tìm sự cố</span><span class="lc-sub">các thẻ, wait chain, biểu đồ từng luồng</span></span>
</a>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/configure-startup-applications-in-windows-115a420a-0bff-4a6f-90e0-1934c844e473" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Microsoft: ứng dụng khởi động cùng Windows</span><span class="lc-sub">ngưỡng Low, Medium, High</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Microsoft: lệnh <code>perfmon</code></span><span class="lc-sub"><code>/rel</code>, <code>/res</code>, <code>/report</code></span></span>
</a>
</div>
`,
};
