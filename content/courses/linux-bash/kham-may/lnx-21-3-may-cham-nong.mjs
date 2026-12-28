export default {
  title: "21.3 — Slow, hot, noisy: who is using up the machine|||21.3 — Máy chậm, nóng, ồn: ai đang ăn hết sức máy (CPU, RAM, ổ đĩa, nhiệt)",
  slug: "lnx-21-3-may-cham-nong",
  type: 'LESSON',
  isFreePreview: true,
  description: "Tìm thứ đang cạn trong bốn phút trên Windows, macOS, Linux: CPU, RAM, ổ đĩa, nhiệt, và những thứ tự chạy khi mở máy.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.3 · Examining and fixing computers from the command line</span>
<h2>Slow, hot and noisy: who is using up the machine</h2>
<p class="lead">Your roommate pushes a laptop across the table: "I only have a browser open and the fan sounds like a plane. Even typing lags." The usual advice online is to install a cleaner, or reinstall Windows. Both are guesses. A computer has only four things that can run out: CPU, memory, disk speed, and the ability to get rid of heat. This lesson shows how to ask about each one, find the program responsible, and only then decide what to do.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Find out in four minutes which one is exhausted: CPU, memory, disk or cooling.</li>
  <li>See the CPU percentage of each program <strong>right now</strong> on all three systems.</li>
  <li>Tell "memory looks full" from "memory is really short".</li>
  <li>List what starts by itself with the machine, and switch some of it off without breaking anything.</li>
  <li>Recognise when a loud fan is about dust and thermal paste, not software.</li>
</ul>
</div>
<h3>Ask in this order</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Is the CPU busy?</span><span class="lz-d">yes: find the program at the top</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Is memory really short?</span><span class="lz-d">yes: find the program holding the most</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Is the disk congested?</span><span class="lz-d">yes: find who reads and writes, and check the free space</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Is it so hot that it slows itself down?</span><span class="lz-d">yes: dust, air vents, thermal paste</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">All four at rest?</span><span class="lz-d">the fault is in that one program, or in the network</span></div>
</div>
<p>Ask the owner to <strong>make it slow again</strong>, and only then measure. A resting machine shows nothing.</p>
<h3>CPU: who is on top, right now</h3>
<p>To be sure we read the tools correctly, we make our own trouble-maker: <code>yes</code> prints the letter "y" forever. It will eat exactly one core. Then we see whether each tool points at it.</p>
<p>On macOS:</p>
<pre><code class="language-bash">yes &gt; /dev/null &amp;                          # make a trouble-maker that only prints y
moi=$!
sleep 5
ps -Aco pid,pcpu,comm -r | head -6
kill $moi                                  # stop exactly our own number</code></pre>
<div class="out">  PID  %CPU COMM
 9100 143.6 dartaotruntime
13945 106.5 node
16230 100.0 yes
62335  17.6 WindowServer
    1  14.5 launchd</div>
<p>On Linux:</p>
<pre><code class="language-bash">yes &gt; /dev/null &amp;
moi=$!
sleep 4
top -b -n 2 -d 1 | grep -A3 'PID USER' | tail -3 | awk '{print $1, $9, $12}'      # number, %CPU, name
kill $moi</code></pre>
<div class="out">1665135 111.7 ffmpeg
1665319 99.9 yes
1631291 96.9 journal+</div>
<p>On Windows, <code>Get-Process</code> gives only total seconds, so we ask the performance counters. The trouble-maker here is a PowerShell running an empty loop:</p>
<pre><code class="language-powershell">$moi = Start-Process powershell '-NoProfile -Command while(1){}' -PassThru -WindowStyle Hidden
Start-Sleep 4
$nhan = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object Name -notin '_Total', 'Idle' | Sort-Object PercentProcessorTime -Descending | Select-Object -First 3 IDProcess, Name, PercentProcessorTime, @{n='CaMay';e={'{0:N1}%' -f ($_.PercentProcessorTime / $nhan)}} | Format-Table
Stop-Process -Id $moi.Id</code></pre>
<div class="out">IDProcess Name                PercentProcessorTime CaMay
--------- ----                -------------------- -----
    25820 powershell#3                         103 6.4%
    10328 UngDungKhac                          81 5.1%
     1440 lsass                                 16 1.0%</div>
<p>All three say the same thing: the trouble-maker uses about <strong>100, which is one core</strong>. The <code>CaMay</code> column ("whole machine") divides that by the 16 logical processors: only 6.4% in total. Task Manager counts this way. So on Windows a program stuck in a loop may show just "6%" and still be the culprit. Know the one-core figure of your own machine: 100 divided by the number of logical processors.</p>
<p>The other programs in the lists are doing real work on the machines used for this lesson. Being near the top is not a crime.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>%CPU</code> in Linux <code>ps</code> is not "right now".</strong> It is the average <strong>since the program started</strong>. A service that ran quietly all week and went wild five minutes ago still shows 0.3. For the present moment use <code>top</code>, and skip its first round: <code>top -b -n 2</code>, then read the second. On macOS, <code>ps</code> averages over roughly the last minute, which is closer to reality.</p></div>
<h3>Read the strange name before you convict it</h3>
<table><thead><tr><th>At the top of the list</th><th>Usually</th><th>What to do</th></tr></thead><tbody>
<tr><td><code>mds_stores</code>, <code>mdworker</code> (Mac), <code>SearchIndexer</code> (Windows), <code>baloo_file</code> (KDE)</td><td>building the search index</td><td>wait; normally done a few hours after copying many files</td></tr>
<tr><td><code>kernel_task</code> (Mac)</td><td>possibly macOS holding the CPU back to cool it</td><td>see the heat section; do not try to kill it</td></tr>
<tr><td><code>TiWorker</code>, <code>MoUsoCoreWorker</code> (Windows)</td><td>installing updates</td><td>let it finish, then restart</td></tr>
<tr><td><code>MsMpEng</code> (Windows)</td><td>Microsoft Defender scanning</td><td>wait; if it happens daily, move the scan time</td></tr>
<tr><td>A browser's name, many lines</td><td>each tab is a process</td><td>use the browser's own task manager to see which tab</td></tr>
<tr><td>A name you do not know</td><td>unknown so far</td><td>look at the path of its file first, then go to <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Lesson 21.8</a></td></tr>
</tbody></table>
<p>Stop a program gently first: close it with its own button, wait, and only then use a command. Ask the owner whether anything is unsaved. Stop signals are explained in <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Lesson 5.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Lesson 20.3</a>.</p>
<h3>Memory: looking full and being short are two things</h3>
<p>macOS:</p>
<pre><code class="language-bash">memory_pressure | tail -1
sysctl vm.swapusage</code></pre>
<div class="out">System-wide memory free percentage: 64%
vm.swapusage: total = 18432.00M  used = 17722.31M  free = 709.69M  (encrypted)</div>
<p>Linux:</p>
<pre><code class="language-bash">free -h
cat /proc/pressure/memory</code></pre>
<div class="out">               total        used        free      shared  buff/cache   available
Mem:            31Gi       9.2Gi       392Mi       475Mi        22Gi        21Gi
Swap:          8.0Gi       785Mi       7.2Gi
some avg10=0.56 avg60=0.16 avg300=0.03 total=926363
full avg10=0.44 avg60=0.13 avg300=0.02 total=891493</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory | Format-List AvailableMBytes, PercentCommittedBytesInUse, PagesPersec</code></pre>
<div class="out">AvailableMBytes            : 20828
PercentCommittedBytesInUse : 36
PagesPersec                : 0</div>
<table><thead><tr><th>System</th><th>Read</th><th>Really short when</th></tr></thead><tbody>
<tr><td>macOS</td><td><code>free percentage</code>, and <code>used</code> in the swap line</td><td>below 10%, and swap <strong>keeps growing</strong> when you repeat it a minute later</td></tr>
<tr><td>Linux</td><td>the <code>available</code> column and the <code>some avg10</code> value</td><td><code>available</code> is near 0, or <code>avg10</code> reaches the tens</td></tr>
<tr><td>Windows</td><td><code>AvailableMBytes</code>, <code>PagesPersec</code></td><td>a few hundred MB left and <code>PagesPersec</code> stays high <strong>all the time</strong></td></tr>
</tbody></table>
<p>The Mac above is a good example: 17.7 GB of swap in use sounds frightening (macOS adds more room when it needs to), yet 64% of memory is still usable. So <strong>earlier</strong> it was short and moved data out to disk. Now it may not be. One snapshot does not tell the story; run it twice, a minute apart, and compare.</p>
<p>Linux's <code>/proc/pressure</code> answers exactly the question we care about: "in the last 10 seconds, what share of the time was some program <strong>standing still</strong>, waiting for memory?" 0.56 means almost nobody waited.</p>
<p>When memory really is short, go from cheap to expensive: close tabs and unused apps, start fewer things automatically, add memory if the machine allows it. A "RAM cleaner" only pushes data out to disk, which the machine then has to read back, so it usually makes things slower.</p>
<h3>Disk: idle or congested</h3>
<p>macOS:</p>
<pre><code class="language-bash">iostat -d -w 1 -c 3 disk0</code></pre>
<div class="out">              disk0 
    KB/t  tps  MB/s 
   12.77 2452 30.59 
   34.15   93  3.09 
    8.61  162  1.36 </div>
<p>Linux:</p>
<pre><code class="language-bash">cat /proc/pressure/io
vmstat 1 3</code></pre>
<div class="out">some avg10=0.00 avg60=0.40 avg300=0.78 total=22633353
full avg10=0.00 avg60=0.06 avg300=0.26 total=14849814
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
18  1 810348 465284 224428 23385616  0  239  9397 23303 27546  32 46  9 45  0  0  0
41  0 818076 554232 224380 23264608  0 7544     0 10592 53733 39070 69 15 17 0 0  0
28  0 825488 816508 224316 23156388  8 6952    24  7232 48118 38650 66 13 21 0 0  0</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk | Format-Table @{n='O';e={($_.Name -split ' ')[0]}}, PercentIdleTime, CurrentDiskQueueLength, AvgDisksecPerTransfer</code></pre>
<div class="out">O      PercentIdleTime CurrentDiskQueueLength AvgDisksecPerTransfer
-      --------------- ---------------------- ---------------------
0                   96                      0                     0
1                   96                      2                     0
_Total              96                      2                     0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the first line of <code>iostat</code> and <code>vmstat</code>.</strong> The first line is the average <strong>since the machine was switched on</strong>, not now. On the Mac above it says 30 MB/s, while the next two seconds show only 3 and 1. Always skip the first line.</p></div>
<p>Reading it quickly: on Windows look at <code>PercentIdleTime</code>; 96 means the disk is relaxing, near 0 for minutes means congestion. On Linux look at the <code>wa</code> column of <code>vmstat</code> and at <code>/proc/pressure/io</code>. In the output above <code>wa</code> is 0, but the <code>r</code> column reaches 28–41 on a machine with 12 logical processors: work is queueing for the <strong>CPU</strong>, not for the disk. Deeper analysis is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Lesson 12.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Lesson 14.2</a>.</p>
<p>On an old machine, a disk that is busy all day often has a simple reason: it is still a <strong>spinning disk</strong>. Check with the command from <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Lesson 21.2</a>. Moving to an SSD is the best money you can spend on such a machine.</p>
<h3>Heat: when the machine brakes by itself</h3>
<p>A CPU that gets too hot slows itself down to avoid damage. The user just sees a sluggish computer.</p>
<pre><code class="language-bash">pmset -g therm</code></pre>
<div class="out">Note: No thermal warning level has been recorded
Note: No performance warning level has been recorded
Note: No CPU power status has been recorded</div>
<p>On a Mac, three "No … recorded" lines mean it has not been slowed. On Linux:</p>
<pre><code class="language-bash">sensors | grep -E 'Package|Composite'</code></pre>
<div class="out">Package id 0:  +65.0 C  (high = +80.0 C, crit = +100.0 C)
Composite:    +35.9 C  (low  = -20.1 C, high = +82.8 C)
Composite:    +46.9 C  (low  = -20.1 C, high = +74.8 C)</div>
<p>The CPU is at 65 degrees under heavy work and its <code>high</code> limit is 80: fine. On Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_Counters_ProcessorInformation -Filter "Name='_Total'" | Format-List PercentProcessorTime, PercentProcessorPerformance</code></pre>
<div class="out">PercentProcessorTime        : 8
PercentProcessorPerformance : 111</div>
<p>Windows has <strong>no</strong> built-in command that reads temperatures reliably; on the laptop used for this lesson, both of the places people usually suggest came back empty. But <code>PercentProcessorPerformance</code> shows the effect: 111 means the CPU is running <strong>faster</strong> than its base speed. If the CPU is busy and this number stays below 100, the machine is being held back, by heat or by a power-saving mode.</p>
<p>Before blaming software, try three free things: put the laptop on a hard surface instead of a blanket, look for dust in the vents, plug in the charger and measure again. A machine that is always hot after three or four years without cleaning should go to a shop for cleaning and new thermal paste.</p>
<h3>What starts together with the machine</h3>
<p>When a machine needs three minutes after start-up before it is usable, too many things usually want to run at once.</p>
<p>macOS, counting the items added by installed software:</p>
<pre><code class="language-bash">ls ~/Library/LaunchAgents /Library/LaunchAgents /Library/LaunchDaemons 2&gt;/dev/null | grep -c plist</code></pre>
<div class="out">10</div>
<p>Linux:</p>
<pre><code class="language-bash">systemd-analyze
systemd-analyze blame | head -3
systemctl --user list-unit-files --state=enabled --no-legend | wc -l</code></pre>
<div class="out">Startup finished in 25.977s (firmware) + 15.006s (loader) + 1.184s (kernel) + 2.362s (initrd) + 14.849s (userspace) = 59.380s 
graphical.target reached after 14.849s in userspace.
5.869s dnf-makecache.service
5.204s docker.service
3.726s systemd-fsck@dev-disk-by&#92;x2duuid-1111aaaa&#92;x2d2222&#92;x2d3333&#92;x2d4444&#92;x2d555566667777.service
37</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_StartupCommand | Measure-Object | Select-Object Count
Get-CimInstance Win32_StartupCommand | Where-Object Name -like 'OneDrive*' | Select-Object -First 1 | Format-List Name, Command, Location</code></pre>
<div class="out">Count
-----
   25

Name     : OneDriveSetup
Command  : C:&#92;Windows&#92;System32&#92;OneDriveSetup.exe /thfirstsetup
Location : HKU&#92;S-1-5-19&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</div>
<p>This Windows machine has <strong>25 entries</strong> that start by themselves, not counting services and scheduled tasks. Many are the same program repeated for each account, so read the names instead of just the total. On Linux, the first 26 seconds are <code>firmware</code>: time spent by the motherboard before Linux gets to do anything. Tuning the operating system does not help there; see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-6-tu-nut-nguon-toi-dau-nhac">Lesson 15.6</a>.</p>
<p>Where to switch things off safely:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v">Task Manager → <strong>Startup apps</strong> → choose an item → Disable</span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">System Settings → General → <strong>Login Items &amp; Extensions</strong></span></div>
  <div class="kv"><span class="k">KDE Plasma</span><span class="v">System Settings → <strong>Autostart</strong></span></div>
  <div class="kv"><span class="k">Ubuntu (GNOME)</span><span class="v">the <strong>Startup Applications</strong> app</span></div>
</div>
<p>Only <strong>disable</strong>, never delete: a mistake can then be undone. Disable two or three items you recognise, restart, and look again. Leave anything that belongs to the trackpad, sound, graphics card or antivirus. Menu names for Windows and macOS follow the makers' documentation.</p>
<h3>What to tell the person</h3>
<p>"Your browser has 40 tabs open and holds 11 of your 16 GB of memory, so the machine uses the disk as spare memory. I closed some tabs, measured again, and the stutter is gone. The fan is still loud because the vents are full of dust; have a shop clean it once." A cause, evidence, and something to do.</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>Too hot to touch, or it switches off under load: stop heavy use and have the cooling cleaned.</li>
  <li>The fan rattles, scrapes the case, or does not turn at all.</li>
  <li>Everything has been closed, CPU, memory and disk are at rest, and it still freezes in a rhythm: possibly hardware.</li>
  <li>The culprit is the company's security software: tell IT, do not remove it yourself.</li>
</ul>
<h3>Going further: catching a culprit that appears only at 3 a.m.</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📝</span><div class="lz-nbody"><div class="lz-ntitle">Record regularly</div><div class="lz-nsub">Every minute, write the top three programs to a file, with a timer (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Lesson 11.2</a>) or Task Scheduler. In the morning you just read it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📈</span><div class="lz-nbody"><div class="lz-ntitle">Measure twice, subtract</div><div class="lz-nsub">Every "since start-up" counter becomes "right now" when you measure twice and take the difference.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔬</span><div class="lz-nbody"><div class="lz-ntitle">Look inside</div><div class="lz-nsub">macOS has <code>sample &lt;process number&gt;</code>, Linux has <code>perf</code> and <code>strace</code>. They show which function is running.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧮</span><div class="lz-nbody"><div class="lz-ntitle">Do not trust the average alone</div><div class="lz-nsub">On 16 logical processors, one stuck at 100% shows as 6%. Look per core before saying "but the CPU is idle".</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A user's machine is slow. Which four things do you check?"<br><em>Sample:</em> "CPU, memory, disk and heat. I measure while it is slow and find the top program for whichever one is exhausted."<br><em>Follow-up:</em> "And if all four are at rest?"</li>
  <li><strong>Intermediate:</strong> "Task Manager shows 6% for a program and you call it the culprit. Why?"<br><em>Sample:</em> "With 16 logical processors, one running flat out is about 6%. If the user's work sits in that one thread, they have to wait."<br><em>Follow-up:</em> "How do you prove it?"</li>
  <li><strong>Hard:</strong> "Is 95% memory use a problem?"<br><em>Sample:</em> "Not necessarily. The system uses spare memory as a cache. I check how much can still be given out, and whether any program is waiting or constantly exchanging data with swap."<br><em>Follow-up:</em> "Which file tells you that on Linux?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>CPU per program, now</td><td>class <code>Win32_PerfFormattedData_PerfProc_Process</code></td><td><code>top -o cpu</code></td><td><code>top</code></td></tr>
<tr><td>Who holds the memory</td><td><code>Get-Process | Sort-Object WorkingSet64 -Descending</code></td><td><code>top -o mem</code></td><td><code>ps -eo rss,comm --sort=-rss</code></td></tr>
<tr><td>Memory still usable</td><td><code>Win32_PerfFormattedData_PerfOS_Memory</code></td><td><code>memory_pressure</code></td><td><code>free -h</code></td></tr>
<tr><td>Is the disk busy</td><td><code>Win32_PerfFormattedData_PerfDisk_PhysicalDisk</code></td><td><code>iostat -w 1</code></td><td><code>cat /proc/pressure/io</code></td></tr>
<tr><td>Slowed down by heat</td><td><code>PercentProcessorPerformance</code></td><td><code>pmset -g therm</code></td><td><code>sensors</code></td></tr>
<tr><td>What starts with the machine</td><td><code>Get-CimInstance Win32_StartupCommand</code></td><td>the <code>LaunchAgents</code> folders</td><td><code>systemd-analyze blame</code></td></tr>
</tbody></table>
<p>All of these were run for real. On Windows we use the <code>Win32_PerfFormattedData</code> classes instead of <code>Get-Counter</code>, because the counter names in <code>Get-Counter</code> change with the language of Windows.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine. Every step only reads, except the trouble-maker that you start and stop yourself.</p>
<ol>
  <li>Work out the one-core figure of your machine: 100 divided by the number of logical processors.</li>
  <li>Start the trouble-maker, find it with a command, write down its process number, then stop <strong>exactly that number</strong>. Check that it is gone.</li>
  <li>Measure memory twice, a minute apart, the second time after opening 15 more browser tabs. Which number changed most?</li>
  <li>Run <code>iostat</code> or the Windows disk command while copying a large file. Compare with a quiet moment.</li>
  <li>List what starts with the machine. Pick three items you understand and write for each: keep or disable, and why. No need to disable anything yet.</li>
</ol>
<p><strong>Done when:</strong> you can say which of the four things your machine is shortest of right now, with one number.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>A Windows machine has 20 logical processors. One program is stuck in a loop on one of them. What does Task Manager show for it, roughly?<br>A. 100%<br>B. 5%<br>C. 20%<br>D. 0%, because it does nothing useful</li>
  <li>You run <code>vmstat 1 3</code>. Which lines tell you about now?<br>A. Only the first<br>B. All three equally<br>C. None; you need administrator rights for that<br>D. The second and third</li>
  <li>Linux shows <code>free</code> 392 MB, <code>available</code> 21 GB, <code>some avg10=0.56</code>. What do you tell the owner?<br>A. Memory is not the reason<br>B. Buy more memory today, before it crashes<br>C. Install a program that frees memory<br>D. Turn off swap</li>
  <li>The CPU is at 95% and <code>PercentProcessorPerformance</code> stays at 45. What is the best reading?<br>A. The CPU is faster than normal<br>B. 45% of the CPU is broken<br>C. Something holds it back: heat, or power saving<br>D. The disk is the bottleneck, so the CPU number can be ignored</li>
  <li>A machine starts slowly and you find 12 start-up items. What is the safest first move?<br>A. Delete all twelve<br>B. Disable two or three you recognise, restart, compare<br>C. Delete those with English names<br>D. Reinstall the system without them</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Logical processor (thread)</span><span class="v">how many things the CPU can run at the same moment</span></div>
  <div class="kv"><span class="k">Swap</span><span class="v">room on the disk used when memory is short</span></div>
  <div class="kv"><span class="k">PSI (<code>/proc/pressure</code>)</span><span class="v">the share of time programs had to wait for CPU, memory or disk</span></div>
  <div class="kv"><span class="k">Throttling</span><span class="v">the CPU slowing itself down because of heat or too little power</span></div>
  <div class="kv"><span class="k">Indexing</span><span class="v">reading files ahead of time so that searches are fast</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> 100 / 20 = 5. A small number can still be the culprit.</li>
  <li><strong>D.</strong> The first line averages everything since the machine was switched on.</li>
  <li><strong>A.</strong> 21 GB can still be handed out and almost nobody waited in the last ten seconds.</li>
  <li><strong>C.</strong> It is busy but running below its base speed. Plug in the charger, check vents and power mode, measure again.</li>
  <li><strong>B.</strong> Disabling can be undone, and changing a few at a time shows which one mattered.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Measure while it is slow. Ask in turn: CPU, memory, disk, heat.</li>
  <li>100% can mean one core (macOS, Linux) or the whole machine (Task Manager). Know your one-core figure.</li>
  <li>Memory that looks full is normal. It is short when programs have to wait.</li>
  <li>Skip the first line of <code>iostat</code> and <code>vmstat</code>, and the first round of <code>top</code>.</li>
  <li>Disable start-up items, do not delete them. Lasting heat is a job for a dust brush and a repair shop.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4, a full disk and a dying disk</a>.</p>
<a class="link-card" href="https://docs.kernel.org/accounting/psi.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Linux kernel: PSI</span><span class="lc-sub">how to read <code>some</code>, <code>full</code> and <code>avg10</code></span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Activity Monitor</span><span class="lc-sub">the windowed version of the numbers in this lesson</span></span>
</a>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/tips-to-improve-pc-performance-in-windows-b3b3ef5b-5953-fb6a-2528-4bbed82fba96" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: tips to improve PC performance</span><span class="lc-sub">including how to disable start-up apps</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man8/vmstat.8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">vmstat(8)</span><span class="lc-sub">what each column means, and the note about the first line</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.3 · Khám và chữa máy bằng lệnh</span>
<h2>Máy chậm, nóng, ồn: ai đang ăn hết sức máy</h2>
<p class="lead">Bạn cùng phòng quăng cái laptop sang: "Mở có mỗi trình duyệt mà quạt kêu như máy bay, gõ chữ cũng trễ." Lời khuyên hay gặp trên mạng là cài phần mềm dọn máy, hoặc cài lại Windows. Cả hai đều là đoán. Một cái máy chỉ có bốn thứ để cạn: CPU, RAM, ổ đĩa, và khả năng thoát nhiệt. Bài này chỉ cách hỏi từng thứ, tìm đúng chương trình gây ra, rồi mới quyết định làm gì.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Tìm ra trong bốn phút thứ nào đang cạn: CPU, RAM, ổ đĩa hay nhiệt.</li>
  <li>Xem phần trăm CPU <strong>ngay lúc này</strong> của từng chương trình trên cả ba hệ.</li>
  <li>Phân biệt "RAM trông đầy" với "RAM thật sự thiếu".</li>
  <li>Xem thứ gì tự chạy khi mở máy, và tắt bớt mà không làm hỏng.</li>
  <li>Biết lúc nào quạt kêu là chuyện của bụi và keo tản nhiệt, không phải của phần mềm.</li>
</ul>
</div>
<h3>Hỏi theo thứ tự này</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">CPU có bận không?</span><span class="lz-d">có: tìm chương trình đứng đầu</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">RAM có thiếu thật không?</span><span class="lz-d">có: tìm chương trình giữ nhiều nhất</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ổ đĩa có đang nghẽn không?</span><span class="lz-d">có: tìm ai đọc ghi, và xem ổ còn trống bao nhiêu</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Máy có bị nóng tới mức tự giảm tốc không?</span><span class="lz-d">có: bụi, khe gió, keo tản nhiệt</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Cả bốn đều rảnh?</span><span class="lz-d">lỗi ở chính chương trình đó, hoặc ở mạng</span></div>
</div>
<p>Nhờ chủ máy <strong>làm lại cho nó chậm</strong> rồi mới đo. Đo lúc máy đang rảnh thì không thấy gì cả.</p>
<h3>CPU: ai đứng đầu, ngay lúc này</h3>
<p>Để biết mình đọc đúng, ta tự tạo một chương trình phá: <code>yes</code> chỉ in chữ "y" mãi mãi. Nó sẽ ăn trọn một nhân. Rồi xem công cụ có chỉ ra nó không.</p>
<p>Trên macOS:</p>
<pre><code class="language-bash">yes &gt; /dev/null &amp;                          # tạo một chương trình phá: chỉ in chữ y
moi=$!
sleep 5
ps -Aco pid,pcpu,comm -r | head -6
kill $moi                                  # dừng đúng số của mình</code></pre>
<div class="out">  PID  %CPU COMM
 9100 143.6 dartaotruntime
13945 106.5 node
16230 100.0 yes
62335  17.6 WindowServer
    1  14.5 launchd</div>
<p>Trên Linux:</p>
<pre><code class="language-bash">yes &gt; /dev/null &amp;
moi=$!
sleep 4
top -b -n 2 -d 1 | grep -A3 'PID USER' | tail -3 | awk '{print $1, $9, $12}'      # số, %CPU, tên
kill $moi</code></pre>
<div class="out">1665135 111.7 ffmpeg
1665319 99.9 yes
1631291 96.9 journal+</div>
<p>Trên Windows, <code>Get-Process</code> chỉ cho tổng số giây, nên ta hỏi bộ đếm hiệu năng. Chương trình phá ở đây là một PowerShell chạy vòng lặp rỗng:</p>
<pre><code class="language-powershell">$moi = Start-Process powershell '-NoProfile -Command while(1){}' -PassThru -WindowStyle Hidden
Start-Sleep 4
$nhan = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object Name -notin '_Total', 'Idle' | Sort-Object PercentProcessorTime -Descending | Select-Object -First 3 IDProcess, Name, PercentProcessorTime, @{n='CaMay';e={'{0:N1}%' -f ($_.PercentProcessorTime / $nhan)}} | Format-Table
Stop-Process -Id $moi.Id</code></pre>
<div class="out">IDProcess Name                PercentProcessorTime CaMay
--------- ----                -------------------- -----
    25820 powershell#3                         103 6.4%
    10328 UngDungKhac                          81 5.1%
     1440 lsass                                 16 1.0%</div>
<p>Ba kết quả cùng nói một điều: chương trình phá chiếm khoảng <strong>100, tức một nhân</strong>. Cột <code>CaMay</code> chia thêm cho 16 luồng của máy đó: chỉ 6,4% cả máy. Task Manager hiện theo cách chia này. Vì vậy trên Windows, một chương trình kẹt vòng lặp có thể chỉ hiện "6%" mà vẫn là thủ phạm. Hãy nhớ con số "một nhân" của máy mình: 100 chia cho số luồng.</p>
<p>Các chương trình khác trong danh sách đang làm việc thật của máy soạn bài. Đứng cao không phải là tội.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>%CPU</code> của <code>ps</code> trên Linux không phải lúc này.</strong> Nó là trung bình <strong>từ lúc chương trình được bật</strong>. Một dịch vụ chạy cả tuần vừa phát điên năm phút trước vẫn hiện 0,3. Muốn biết ngay lúc này, dùng <code>top</code>, và bỏ lượt đầu tiên: <code>top -b -n 2</code> rồi đọc lượt hai. Trên macOS, <code>ps</code> tính trung bình trong khoảng một phút gần nhất nên gần với thực tế hơn.</p></div>
<h3>Đọc tên lạ trước khi kết tội</h3>
<table><thead><tr><th>Thấy ở hàng đầu</th><th>Thường là</th><th>Nên làm</th></tr></thead><tbody>
<tr><td><code>mds_stores</code>, <code>mdworker</code> (Mac), <code>SearchIndexer</code> (Windows), <code>baloo_file</code> (KDE)</td><td>đang lập chỉ mục tìm kiếm</td><td>chờ; thường xong trong vài giờ sau khi chép nhiều tệp</td></tr>
<tr><td><code>kernel_task</code> (Mac)</td><td>có thể macOS đang giữ chỗ để CPU bớt nóng</td><td>xem mục nhiệt, đừng tìm cách tắt</td></tr>
<tr><td><code>TiWorker</code>, <code>MoUsoCoreWorker</code> (Windows)</td><td>đang cài cập nhật</td><td>để nó xong rồi khởi động lại</td></tr>
<tr><td><code>MsMpEng</code> (Windows)</td><td>Microsoft Defender đang quét</td><td>chờ; nếu ngày nào cũng vậy thì đổi giờ quét</td></tr>
<tr><td>Tên trình duyệt, nhiều dòng</td><td>mỗi thẻ là một tiến trình</td><td>dùng trình quản lý tác vụ của chính trình duyệt để biết thẻ nào</td></tr>
<tr><td>Tên bạn không nhận ra</td><td>chưa biết</td><td>xem đường dẫn tệp chạy trước, rồi sang <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Bài 21.8</a></td></tr>
</tbody></table>
<p>Dừng một chương trình thì đi từ nhẹ tới mạnh: đóng bằng nút của nó, chờ, rồi mới tới lệnh. Hỏi chủ máy "có gì chưa lưu không". Cách gửi tín hiệu dừng ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Bài 5.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Bài 20.3</a>.</p>
<h3>RAM: trông đầy và thiếu thật là hai chuyện</h3>
<p>macOS:</p>
<pre><code class="language-bash">memory_pressure | tail -1
sysctl vm.swapusage</code></pre>
<div class="out">System-wide memory free percentage: 64%
vm.swapusage: total = 18432.00M  used = 17722.31M  free = 709.69M  (encrypted)</div>
<p>Linux:</p>
<pre><code class="language-bash">free -h
cat /proc/pressure/memory</code></pre>
<div class="out">               total        used        free      shared  buff/cache   available
Mem:            31Gi       9.2Gi       392Mi       475Mi        22Gi        21Gi
Swap:          8.0Gi       785Mi       7.2Gi
some avg10=0.56 avg60=0.16 avg300=0.03 total=926363
full avg10=0.44 avg60=0.13 avg300=0.02 total=891493</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory | Format-List AvailableMBytes, PercentCommittedBytesInUse, PagesPersec</code></pre>
<div class="out">AvailableMBytes            : 20828
PercentCommittedBytesInUse : 36
PagesPersec                : 0</div>
<table><thead><tr><th>Hệ</th><th>Đọc dòng</th><th>Thiếu thật khi</th></tr></thead><tbody>
<tr><td>macOS</td><td><code>free percentage</code>, và <code>used</code> của swap</td><td>dưới 10%, và swap <strong>đang tăng</strong> khi bạn gõ lại sau một phút</td></tr>
<tr><td>Linux</td><td>cột <code>available</code>, và dòng <code>some avg10</code></td><td><code>available</code> gần 0, hoặc <code>avg10</code> lên hàng chục</td></tr>
<tr><td>Windows</td><td><code>AvailableMBytes</code>, <code>PagesPersec</code></td><td>còn vài trăm MB, và <code>PagesPersec</code> cao <strong>liên tục</strong></td></tr>
</tbody></table>
<p>Máy Mac ở trên là một ví dụ hay: swap đã dùng 17,7 GB, nghe đáng sợ (macOS tự nới thêm chỗ khi cần), nhưng 64% RAM vẫn dùng được. Nghĩa là <strong>trước đó</strong> nó từng thiếu và đã cất bớt dữ liệu ra ổ. Bây giờ thì chưa chắc. Một ảnh chụp không kể được chuyện; chạy hai lần, cách nhau một phút, rồi so.</p>
<p>Dòng <code>/proc/pressure</code> của Linux trả lời đúng câu ta cần: "trong 10 giây qua, bao nhiêu phần trăm thời gian có chương trình phải <strong>đứng chờ</strong> RAM?" 0,56 là gần như không ai chờ.</p>
<p>Khi RAM thiếu thật, cách chữa theo thứ tự rẻ tới đắt: đóng thẻ trình duyệt và ứng dụng không dùng, bớt thứ tự chạy khi mở máy, thêm RAM nếu máy cho thêm. "Phần mềm giải phóng RAM" chỉ đẩy dữ liệu ra ổ rồi máy lại phải đọc vào, nên thường làm chậm thêm.</p>
<h3>Ổ đĩa: rảnh hay nghẽn</h3>
<p>macOS:</p>
<pre><code class="language-bash">iostat -d -w 1 -c 3 disk0</code></pre>
<div class="out">              disk0 
    KB/t  tps  MB/s 
   12.77 2452 30.59 
   34.15   93  3.09 
    8.61  162  1.36 </div>
<p>Linux:</p>
<pre><code class="language-bash">cat /proc/pressure/io
vmstat 1 3</code></pre>
<div class="out">some avg10=0.00 avg60=0.40 avg300=0.78 total=22633353
full avg10=0.00 avg60=0.06 avg300=0.26 total=14849814
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
18  1 810348 465284 224428 23385616  0  239  9397 23303 27546  32 46  9 45  0  0  0
41  0 818076 554232 224380 23264608  0 7544     0 10592 53733 39070 69 15 17 0 0  0
28  0 825488 816508 224316 23156388  8 6952    24  7232 48118 38650 66 13 21 0 0  0</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk | Format-Table @{n='O';e={($_.Name -split ' ')[0]}}, PercentIdleTime, CurrentDiskQueueLength, AvgDisksecPerTransfer</code></pre>
<div class="out">O      PercentIdleTime CurrentDiskQueueLength AvgDisksecPerTransfer
-      --------------- ---------------------- ---------------------
0                   96                      0                     0
1                   96                      2                     0
_Total              96                      2                     0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc dòng đầu tiên của <code>iostat</code> và <code>vmstat</code>.</strong> Dòng đầu là trung bình <strong>từ lúc mở máy</strong>, không phải bây giờ. Trên Mac ở trên, dòng đầu ghi 30 MB/s trong khi hai giây sau chỉ còn 3 và 1. Luôn bỏ dòng đầu.</p></div>
<p>Cách đọc nhanh: Windows nhìn <code>PercentIdleTime</code>, 96 là ổ đang chơi, gần 0 suốt nhiều phút là nghẽn. Linux nhìn cột <code>wa</code> của <code>vmstat</code> và <code>/proc/pressure/io</code>. Trong kết quả trên, <code>wa</code> bằng 0 nhưng cột <code>r</code> lên 28–41 trong khi máy có 12 luồng: việc đang xếp hàng chờ <strong>CPU</strong>, không phải chờ ổ. Phân tích sâu hơn ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Bài 12.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Bài 14.2</a>.</p>
<p>Ổ nghẽn suốt ngày trên máy cũ thường có một lý do: máy còn dùng <strong>đĩa quay</strong>. Kiểm bằng lệnh ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Bài 21.2</a>. Đổi sang SSD là khoản nâng cấp đáng tiền nhất cho một máy như vậy.</p>
<h3>Nóng: khi máy tự đạp phanh</h3>
<p>CPU quá nóng sẽ tự chạy chậm lại để khỏi hỏng. Người dùng chỉ thấy "máy ì".</p>
<pre><code class="language-bash">pmset -g therm</code></pre>
<div class="out">Note: No thermal warning level has been recorded
Note: No performance warning level has been recorded
Note: No CPU power status has been recorded</div>
<p>Trên Mac, ba dòng "No … recorded" là chưa hề bị giảm tốc. Trên Linux:</p>
<pre><code class="language-bash">sensors | grep -E 'Package|Composite'</code></pre>
<div class="out">Package id 0:  +65.0 C  (high = +80.0 C, crit = +100.0 C)
Composite:    +35.9 C  (low  = -20.1 C, high = +82.8 C)
Composite:    +46.9 C  (low  = -20.1 C, high = +74.8 C)</div>
<p>CPU 65 độ khi đang làm nặng, ngưỡng <code>high</code> là 80: ổn. Trên Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_PerfFormattedData_Counters_ProcessorInformation -Filter "Name='_Total'" | Format-List PercentProcessorTime, PercentProcessorPerformance</code></pre>
<div class="out">PercentProcessorTime        : 8
PercentProcessorPerformance : 111</div>
<p>Windows <strong>không có</strong> lệnh sẵn nào đọc nhiệt độ một cách đáng tin; trên laptop soạn bài, cả hai chỗ người ta hay chỉ đều trả về trống. Nhưng <code>PercentProcessorPerformance</code> cho biết kết quả: 111 nghĩa là CPU đang chạy <strong>nhanh hơn</strong> tốc độ gốc. Nếu CPU bận mà số này nằm lì dưới 100, máy đang bị ghìm lại, do nóng hoặc do chế độ tiết kiệm pin.</p>
<p>Trước khi đổ cho phần mềm, thử ba thứ không tốn tiền: kê máy lên mặt cứng thay vì chăn nệm, nhìn khe gió có bụi không, cắm sạc rồi đo lại. Máy dùng ba bốn năm chưa vệ sinh lần nào mà lúc nào cũng nóng thì đưa ra tiệm làm sạch và thay keo tản nhiệt.</p>
<h3>Thứ gì tự chạy khi mở máy</h3>
<p>Máy mở lên mà ba phút sau mới dùng được thường là do quá nhiều thứ đòi chạy cùng lúc.</p>
<p>macOS, đếm các mục do phần mềm cài thêm:</p>
<pre><code class="language-bash">ls ~/Library/LaunchAgents /Library/LaunchAgents /Library/LaunchDaemons 2&gt;/dev/null | grep -c plist</code></pre>
<div class="out">10</div>
<p>Linux:</p>
<pre><code class="language-bash">systemd-analyze
systemd-analyze blame | head -3
systemctl --user list-unit-files --state=enabled --no-legend | wc -l</code></pre>
<div class="out">Startup finished in 25.977s (firmware) + 15.006s (loader) + 1.184s (kernel) + 2.362s (initrd) + 14.849s (userspace) = 59.380s 
graphical.target reached after 14.849s in userspace.
5.869s dnf-makecache.service
5.204s docker.service
3.726s systemd-fsck@dev-disk-by&#92;x2duuid-1111aaaa&#92;x2d2222&#92;x2d3333&#92;x2d4444&#92;x2d555566667777.service
37</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_StartupCommand | Measure-Object | Select-Object Count
Get-CimInstance Win32_StartupCommand | Where-Object Name -like 'OneDrive*' | Select-Object -First 1 | Format-List Name, Command, Location</code></pre>
<div class="out">Count
-----
   25

Name     : OneDriveSetup
Command  : C:&#92;Windows&#92;System32&#92;OneDriveSetup.exe /thfirstsetup
Location : HKU&#92;S-1-5-19&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</div>
<p>Máy Windows này có <strong>25 dòng</strong> tự chạy, chưa kể dịch vụ và tác vụ hẹn giờ. Nhiều dòng là cùng một chương trình lặp lại cho từng tài khoản, nên đừng chỉ nhìn tổng số mà hãy đọc tên. Trên Linux, 26 giây đầu là <code>firmware</code>: thời gian của bo mạch chủ, trước khi Linux kịp làm gì. Tối ưu hệ điều hành không giúp được đoạn đó, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-6-tu-nut-nguon-toi-dau-nhac">Bài 15.6</a>.</p>
<p>Tắt ở đâu cho an toàn:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v">Task Manager → <strong>Startup apps</strong> → chọn mục → Disable</span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">System Settings → General → <strong>Login Items &amp; Extensions</strong></span></div>
  <div class="kv"><span class="k">KDE Plasma</span><span class="v">System Settings → <strong>Autostart</strong></span></div>
  <div class="kv"><span class="k">Ubuntu (GNOME)</span><span class="v">ứng dụng <strong>Startup Applications</strong></span></div>
</div>
<p>Chỉ <strong>tắt</strong>, đừng xoá: tắt nhầm thì bật lại được. Mỗi lần tắt hai ba mục bạn nhận ra, khởi động lại rồi xem. Giữ nguyên thứ thuộc về bàn di chuột, âm thanh, card màn hình, phần mềm diệt virus. Tên menu trên Windows và macOS lấy theo tài liệu của hãng.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Trình duyệt của bạn mở 40 thẻ, giữ 11 GB trong 16 GB RAM, nên máy phải lấy ổ đĩa làm RAM tạm. Mình đóng bớt thẻ thì đo lại thấy hết giật. Quạt vẫn kêu vì khe gió đầy bụi, bạn mang ra tiệm vệ sinh một lần nhé." Có nguyên nhân, có bằng chứng, có việc phải làm.</p>
<h3>Khi nào dừng và đưa thợ</h3>
<ul>
  <li>Nóng rát tay hoặc tự tắt khi đang làm việc nặng: ngừng dùng nặng, đưa đi vệ sinh tản nhiệt.</li>
  <li>Quạt kêu lọc cọc, cạ vào vỏ, hay không quay chút nào.</li>
  <li>Đã tắt bớt mọi thứ, CPU RAM ổ đều rảnh mà vẫn giật từng nhịp: có thể là phần cứng.</li>
  <li>Thủ phạm là phần mềm bảo mật của công ty: báo IT, đừng tự gỡ.</li>
</ul>
<h3>Nâng cao: bắt thủ phạm chỉ hiện lúc 3 giờ sáng</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📝</span><div class="lz-nbody"><div class="lz-ntitle">Ghi lại đều đặn</div><div class="lz-nsub">Cứ một phút ghi ba chương trình đứng đầu vào tệp, bằng lịch chạy (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Bài 11.2</a>) hoặc Task Scheduler. Sáng ra chỉ việc đọc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📈</span><div class="lz-nbody"><div class="lz-ntitle">Đo hai lần, lấy hiệu</div><div class="lz-nsub">Mọi bộ đếm "từ lúc mở máy" đều thành "lúc này" nếu bạn đo hai lần rồi trừ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔬</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn vào bên trong</div><div class="lz-nsub">macOS có <code>sample &lt;số tiến trình&gt;</code>, Linux có <code>perf</code> và <code>strace</code>. Đọc được hàm nào đang chạy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧮</span><div class="lz-nbody"><div class="lz-ntitle">Đừng nhìn một mình trung bình</div><div class="lz-nsub">Máy 16 luồng mà một luồng kẹt 100% chỉ hiện 6%. Xem theo từng nhân trước khi nói "CPU rảnh mà".</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Máy người dùng chậm, em xem bốn thứ gì?"<br><em>Mẫu:</em> "CPU, RAM, ổ đĩa, nhiệt. Em đo lúc máy đang chậm, tìm chương trình đứng đầu ở thứ bị cạn."<br><em>Đào sâu:</em> "Cả bốn đều rảnh thì sao?"</li>
  <li><strong>Trung bình:</strong> "Task Manager ghi một chương trình 6% mà em nói nó là thủ phạm. Vì sao?"<br><em>Mẫu:</em> "Máy có 16 luồng nên một luồng chạy hết sức chỉ là khoảng 6%. Nếu việc của người dùng nằm đúng trong luồng đó thì họ phải chờ."<br><em>Đào sâu:</em> "Em chứng minh thế nào?"</li>
  <li><strong>Khó:</strong> "RAM dùng 95% có phải là vấn đề không?"<br><em>Mẫu:</em> "Chưa chắc. Hệ điều hành dùng RAM trống làm bộ nhớ đệm. Em xem phần còn cấp được, và có chương trình nào đang phải chờ hay đang trao đổi liên tục với swap không."<br><em>Đào sâu:</em> "Trên Linux em đọc tệp nào để biết điều đó?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>CPU theo chương trình, lúc này</td><td>lớp <code>Win32_PerfFormattedData_PerfProc_Process</code></td><td><code>top -o cpu</code></td><td><code>top</code></td></tr>
<tr><td>Ai giữ nhiều RAM</td><td><code>Get-Process | Sort-Object WorkingSet64 -Descending</code></td><td><code>top -o mem</code></td><td><code>ps -eo rss,comm --sort=-rss</code></td></tr>
<tr><td>RAM còn dùng được</td><td><code>Win32_PerfFormattedData_PerfOS_Memory</code></td><td><code>memory_pressure</code></td><td><code>free -h</code></td></tr>
<tr><td>Ổ có bận không</td><td><code>Win32_PerfFormattedData_PerfDisk_PhysicalDisk</code></td><td><code>iostat -w 1</code></td><td><code>cat /proc/pressure/io</code></td></tr>
<tr><td>Có bị giảm tốc vì nóng</td><td><code>PercentProcessorPerformance</code></td><td><code>pmset -g therm</code></td><td><code>sensors</code></td></tr>
<tr><td>Thứ tự chạy khi mở máy</td><td><code>Get-CimInstance Win32_StartupCommand</code></td><td>thư mục <code>LaunchAgents</code></td><td><code>systemd-analyze blame</code></td></tr>
</tbody></table>
<p>Đã chạy thật tất cả các lệnh này. Trên Windows, dùng các lớp <code>Win32_PerfFormattedData</code> thay cho <code>Get-Counter</code> vì tên bộ đếm của <code>Get-Counter</code> thay đổi theo ngôn ngữ của Windows.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn. Mọi bước chỉ đọc, trừ chương trình phá do chính bạn bật và tự dừng.</p>
<ol>
  <li>Tính con số "một nhân" của máy bạn: 100 chia cho số luồng.</li>
  <li>Bật chương trình phá, tìm nó bằng lệnh, ghi số tiến trình, rồi dừng <strong>đúng số đó</strong>. Kiểm lại là nó đã hết.</li>
  <li>Đo RAM hai lần cách nhau một phút, lần hai sau khi mở thêm 15 thẻ trình duyệt. Con số nào đổi nhiều nhất?</li>
  <li>Chạy <code>iostat</code> hoặc lệnh ổ đĩa của Windows trong lúc chép một tệp lớn. So với lúc rảnh.</li>
  <li>Liệt kê thứ tự chạy khi mở máy. Chọn ba mục bạn hiểu rõ, viết cho mỗi mục: giữ hay tắt, vì sao. Chưa cần tắt thật.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nói được máy mình lúc này thiếu thứ gì trong bốn thứ, kèm một con số.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Máy Windows có 20 luồng. Một chương trình kẹt vòng lặp trên một luồng. Task Manager hiện khoảng bao nhiêu cho nó?<br>A. 100%<br>B. 5%<br>C. 20%<br>D. 0%, vì nó không làm gì có ích</li>
  <li>Bạn chạy <code>vmstat 1 3</code>. Dòng nào nói về lúc này?<br>A. Chỉ dòng đầu<br>B. Cả ba như nhau<br>C. Không dòng nào; phải có quyền quản trị mới xem được<br>D. Dòng hai và ba</li>
  <li>Linux ghi <code>free</code> 392 MB, <code>available</code> 21 GB, <code>some avg10=0.56</code>. Bạn nói gì với chủ máy?<br>A. RAM không phải nguyên nhân<br>B. Mua thêm RAM ngay hôm nay kẻo máy treo<br>C. Cài phần mềm giải phóng RAM<br>D. Tắt swap đi</li>
  <li>CPU bận 95% và <code>PercentProcessorPerformance</code> nằm lì ở 45. Hiểu thế nào là đúng nhất?<br>A. CPU đang nhanh hơn bình thường<br>B. 45% CPU đã hỏng<br>C. Máy bị ghìm lại: do nóng hoặc tiết kiệm pin<br>D. Ổ đĩa mới là chỗ nghẽn nên bỏ qua số của CPU</li>
  <li>Máy mở lên chậm, bạn thấy 12 mục tự chạy. Bước đầu nào an toàn nhất?<br>A. Xoá cả mười hai mục<br>B. Tắt hai ba mục bạn nhận ra, khởi động lại, so sánh<br>C. Xoá những mục tên tiếng Anh<br>D. Cài lại hệ điều hành cho sạch</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Luồng (thread, logical processor)</span><span class="v">số việc CPU chạy được cùng một lúc</span></div>
  <div class="kv"><span class="k">Swap</span><span class="v">chỗ trên ổ đĩa dùng tạm khi RAM thiếu</span></div>
  <div class="kv"><span class="k">PSI (<code>/proc/pressure</code>)</span><span class="v">phần trăm thời gian chương trình phải chờ CPU, RAM hay ổ</span></div>
  <div class="kv"><span class="k">Giảm tốc (throttling)</span><span class="v">CPU tự chạy chậm lại vì nóng hoặc thiếu điện</span></div>
  <div class="kv"><span class="k">Lập chỉ mục</span><span class="v">đọc trước nội dung tệp để tìm kiếm cho nhanh</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> 100 / 20 = 5. Con số nhỏ vẫn có thể là thủ phạm.</li>
  <li><strong>D.</strong> Dòng đầu là trung bình của mọi thứ từ lúc bật máy.</li>
  <li><strong>A.</strong> Còn 21 GB cấp được và gần như không ai phải chờ trong mười giây qua.</li>
  <li><strong>C.</strong> Nó bận mà chạy dưới tốc độ gốc. Cắm sạc, xem khe gió và chế độ nguồn, rồi đo lại.</li>
  <li><strong>B.</strong> Tắt thì bật lại được, và đổi vài mục một lần mới biết mục nào có tác dụng.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đo lúc máy đang chậm. Hỏi lần lượt: CPU, RAM, ổ đĩa, nhiệt.</li>
  <li>100% có thể là một nhân (macOS, Linux) hoặc cả máy (Task Manager). Biết số "một nhân" của máy mình.</li>
  <li>RAM trông đầy là bình thường. Thiếu thật là khi chương trình phải chờ.</li>
  <li>Bỏ dòng đầu của <code>iostat</code>, <code>vmstat</code>; bỏ lượt đầu của <code>top</code>.</li>
  <li>Tắt bớt thứ tự chạy, đừng xoá. Nóng kéo dài là việc của chổi quét bụi và thợ.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4, ổ đầy và ổ sắp hỏng</a>.</p>
<a class="link-card" href="https://docs.kernel.org/accounting/psi.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Nhân Linux: PSI</span><span class="lc-sub">cách đọc <code>some</code>, <code>full</code>, <code>avg10</code></span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Activity Monitor</span><span class="lc-sub">bản có cửa sổ của những con số trong bài</span></span>
</a>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/tips-to-improve-pc-performance-in-windows-b3b3ef5b-5953-fb6a-2528-4bbed82fba96" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: mẹo cải thiện hiệu năng Windows</span><span class="lc-sub">gồm cách tắt ứng dụng tự chạy</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man8/vmstat.8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">vmstat(8)</span><span class="lc-sub">nghĩa của từng cột, và ghi chú về dòng đầu tiên</span></span>
</a>
</div>
`,
};
