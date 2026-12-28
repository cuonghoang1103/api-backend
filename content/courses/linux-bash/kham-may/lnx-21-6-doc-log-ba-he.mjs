export default {
  title: "21.6 — Reading three logs: restarts, crashes, blue screens|||21.6 — Đọc log ba hệ: máy tự khởi động lại, ứng dụng văng, màn hình xanh",
  slug: "lnx-21-6-doc-log-ba-he",
  type: 'LESSON',
  isFreePreview: true,
  description: "Tìm mốc giờ rồi đọc quanh mốc: phân biệt tắt đàng hoàng, mất điện, màn hình xanh, ứng dụng văng, và bẫy đồng hồ lệch múi giờ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.6 · Examining and fixing computers from the command line</span>
<h2>Reading the logs of all three systems: surprise restarts, crashed apps, blue screens</h2>
<p class="lead">"Last night I was working and it just switched off. Everything was gone. Why?" They have no photo of anything, and by the time you arrive the machine runs normally. Luckily computers keep a diary. The difficulty is that the diary has tens of thousands of lines, most of them harmless "errors". This lesson teaches one way of reading for all three systems: <strong>find the time first, then read around that time</strong>.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Answer "when did it go off, and was it a clean shutdown or a sudden one?" on all three systems.</li>
  <li>Match the times of two kinds of events to tell a blue screen from a power loss.</li>
  <li>Find which app just crashed and take the three facts you need to search further.</li>
  <li>Skip harmless errors without missing real ones.</li>
  <li>Notice when the clock inside the log is itself wrong.</li>
</ul>
</div>
<h3>Four questions, in order</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">When?</span><span class="lz-d">ask the user for a rough time, then take the exact one from the log</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">How did it go off?</span><span class="lz-d">cleanly, suddenly, with a blue screen, or only one app crashed</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">What came just before?</span><span class="lz-d">read 2–5 minutes before that moment, not the whole day</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Does it repeat?</span><span class="lz-d">same code, same hour, same activity</span></div>
</div>
<p>Each system keeps its diary somewhere else:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v">the Event Log: <code>System</code> for the machine, <code>Application</code> for apps; read it with <code>Get-WinEvent</code></span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">the unified log, read with <code>/usr/bin/log</code>; crash reports are in <code>~/Library/Logs/DiagnosticReports</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v">the journal, read with <code>journalctl</code>; servers also have <code>/var/log</code></span></div>
</div>
<p>Filtering with <code>journalctl</code> was covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Lesson 10.3</a>, and the meaning of severity levels in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-3-muc-log">the Logging course, lesson 1.3</a>. Here we use them to investigate.</p>
<h3>Windows: when did it go off suddenly</h3>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='Microsoft-Windows-Kernel-Power'; Id=41 } -MaxEvents 3 | Format-Table TimeCreated, Id
Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='EventLog'; Id=6008 } -MaxEvents 3 | ForEach-Object Message</code></pre>
<div class="out">TimeCreated           Id
-----------           --
12/26/2026 8:59:47 AM 41
11/4/2026 8:30:24 AM  41
10/8/2026 3:26:28 PM  41

The previous system shutdown at 8:58:21 AM on ‎12/‎26/‎2026 was unexpected.
The previous system shutdown at 8:04:38 AM on ‎11/‎4/‎2026 was unexpected.
The previous system shutdown at 11:01:39 AM on ‎10/‎1/‎2026 was unexpected.</div>
<p>Event <strong>41</strong> from Kernel-Power is written when the machine comes <strong>back on</strong> and means "last time it was not shut down properly". Event <strong>6008</strong> gives the time it died. So 41 is not the cause; it is the death certificate. Three possibilities: the power or battery ran out, somebody held the power button, or the machine froze or had a blue screen.</p>
<h3>Match two books to narrow it down</h3>
<p>A blue screen leaves its own mark, an error code:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='Microsoft-Windows-WER-SystemErrorReporting' } -MaxEvents 3 | ForEach-Object { $_.TimeCreated.ToString('yyyy-MM-dd HH:mm') + '  ' + ([regex]::Match($_.Message, '0x[0-9a-f]{8}').Value) }</code></pre>
<div class="out">2026-11-04 08:30  0x00000139
2026-04-19 00:18  0x000000a0
2025-08-23 02:03  0x0000003d</div>
<p>Now match the times:</p>
<table><thead><tr><th>Sudden stop (41)</th><th>A blue screen code at the same time?</th><th>Conclusion</th></tr></thead><tbody>
<tr><td>4 Nov, 08:30</td><td>yes, <code>0x139</code> at 08:30</td><td><strong>a blue screen</strong></td></tr>
<tr><td>26 Dec, 08:59</td><td>no</td><td>power loss, the power button, or a hard freeze; ask the user</td></tr>
<tr><td>8 Oct, 15:26</td><td>no</td><td>the same</td></tr>
</tbody></table>
<p>The same event 41, three times, and not the same cause. Look up the names in Microsoft's table: <code>0x139</code> is KERNEL_SECURITY_CHECK_FAILURE, <code>0xA0</code> is INTERNAL_POWER_ERROR, <code>0x3D</code> is INTERRUPT_EXCEPTION_NOT_HANDLED. Three times, three different codes, months apart: that does not look like one dying part. If the same code returned every week, that would be worth chasing: a new driver, memory, heat.</p>
<h3>Who asked for the restart?</h3>
<p>Often a machine that "restarted by itself" was told to, and Windows writes down by whom:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='User32'; Id=1074 } -MaxEvents 3 | ForEach-Object { $_.TimeCreated.ToString('MM-dd HH:mm') + '  ' + (($_.Properties[0].Value -split '&#92;&#92;')[-1] -replace ' .*') + '  ' + $_.Properties[4].Value + '  ' + $_.Properties[2].Value }</code></pre>
<div class="out">12-28 20:55  MoNotificationUx.exe  restart  Operating System: Service pack (Planned)
12-28 20:09  StartMenuExperienceHost.exe  restart  Other (Unplanned)
12-28 11:20  StartMenuExperienceHost.exe  power off  Other (Unplanned)</div>
<p>First line: <code>MoNotificationUx.exe</code>, the notification part of Windows Update, restarted to install a patch, as planned. The next two: <code>StartMenuExperienceHost.exe</code>, meaning someone clicked in the Start menu. For the first line you can tell the person: "Nothing is broken, Windows updated itself. Let's set your active hours so it does not do that while you work."</p>
<h3>Linux: which stop was cut off</h3>
<pre><code class="language-bash">journalctl --list-boots --no-pager | tail -4 | sed -E 's/ [0-9a-f]{32} / 0000… /'
for lan in -3 -2 -1; do      # _PID=1: listen only to process number one
  printf 'lan %s: ' $lan
  timeout 40 journalctl -b $lan _PID=1 -o cat --no-pager | grep 'Reached target.*Shutdown' || echo '(dut ngang, khong co dong tat may)'
done</code></pre>
<div class="out"> -3 0000… Sat 2026-12-19 16:13:23 +07 Fri 2026-12-25 00:32:25 +07
 -2 0000… Fri 2026-12-25 12:45:21 +07 Fri 2026-12-25 21:03:32 +07
 -1 0000… Sat 2026-12-26 04:04:47 +07 Mon 2026-12-28 21:20:23 +07
  0 0000… Tue 2026-12-29 04:21:26 +07 Mon 2026-12-28 23:08:58 +07
lan -3: (dut ngang, khong co dong tat may)
lan -2: (dut ngang, khong co dong tat may)
lan -1: (dut ngang, khong co dong tat may)</div>
<p>("dut ngang, khong co dong tat may" means "cut off, no shutdown line".) All three <strong>break off in the middle</strong>: power loss, a hard freeze, or a pulled plug. After a normal shutdown, process number one records that it reached the shutdown target, in the form <code>Reached target shutdown.target - System Shutdown</code>. The test machine has no such boot to show you; the wording comes from the description file on the machine (the block below) and <a href="https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html" target="_blank" rel="noopener">the systemd documentation</a>. To read the last seconds: <code>journalctl -b -1 -n 50</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the right sentence from the wrong speaker.</strong> Leave out <code>_PID=1</code> and boot −2 suddenly has a line "Reached target shutdown.target", and it is easy to conclude that the machine was shut down properly. This very lesson once got it wrong that way. Before you believe a log line, ask <strong>who wrote it</strong>:</p></div>
<pre><code class="language-bash">journalctl -b -2 SYSLOG_IDENTIFIER=systemd -g 'Reached target.*Shutdown' -o json --no-pager | jq -c '{MESSAGE, _PID, _UID}'
getent passwd 981 | cut -d: -f1
grep -H '^Description' /usr/lib/systemd/{system,user}/shutdown.target</code></pre>
<div class="out">{"MESSAGE":"Reached target shutdown.target - Shutdown.","_PID":"1730","_UID":"981"}
plasmalogin
/usr/lib/systemd/system/shutdown.target:Description=System Shutdown
/usr/lib/systemd/user/shutdown.target:Description=Shutdown</div>
<p>Process 1730 wrote it, under the account of the <strong>login screen</strong>. Every user has a session manager of their own, and it has a target named <code>shutdown.target</code> too; here it only says that the login screen's session was closed, which has nothing to do with the whole machine. Look at the descriptions: for the machine it is <code>System Shutdown</code>, for a user session just <code>Shutdown</code>.</p>
<p>Cross-check with a second book. This command asks for both kinds of lines, <code>reboot</code> and <code>shutdown</code>:</p>
<pre><code class="language-bash">last -x -n 6 reboot shutdown | head -6</code></pre>
<div class="out">reboot   system boot  7.1.3-201.fc44.* Mon Dec 28 21:21   still running
reboot   system boot  7.1.3-201.fc44.* Fri Dec 25 21:04   still running
reboot   system boot  7.1.3-201.fc44.* Fri Dec 25 05:45   still running
reboot   system boot  7.1.3-201.fc44.* Fri Dec 18 16:06   still running
reboot   system boot  7.1.3-201.fc44.* Thu Dec 17 20:14   still running
reboot   system boot  7.1.3-201.fc44.* Sat Dec 12 15:29   still running</div>
<p>There is no <code>shutdown</code> line between the <code>reboot</code> lines, and every line says <code>still running</code> because nobody closed the entry. The second book tells the same story: none of these stops was normal.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the two books disagree by exactly seven hours.</strong> <code>journalctl</code> says boot −1 began at <strong>04:04 on the 26th</strong>, <code>last</code> says <strong>21:04 on the 25th</strong>. Who is right? Look at the beginning of the current boot:</p></div>
<pre><code class="language-bash">journalctl -b -o short-iso --no-pager | awk 'NR==1{print $1} {truoc=$1; d[++n]=$1} END{for(i=2;i&lt;=n;i++) if(d[i]&lt;d[i-1]){print d[i-1]; print d[i]; exit}}'
timedatectl | grep -E 'Local time|RTC'</code></pre>
<div class="out">2026-12-29T04:21:26+07:00
2026-12-29T04:21:28+07:00
2026-12-28T21:21:29+07:00
               Local time: Mon 2026-12-28 22:19:10 +07
                 RTC time: Mon 2026-12-28 22:19:10
          RTC in local TZ: yes
 
Warning: The system is configured to read the RTC time in the local time zone.
         This mode cannot be fully supported. It will create various problems
         with time zone changes and daylight saving time adjustments. The RTC
         time is never updated, it relies on external facilities to maintain it.
         If at all possible, use RTC in UTC by calling
         'timedatectl set-local-rtc 0'.</div>
<p>The log starts at 04:21 on the 29th and three lines later <strong>jumps back</strong> to 21:21 on the 28th. The last line explains it: <code>RTC in local TZ: yes</code>. The clock on the motherboard keeps local time, while the freshly woken Linux kernel assumes it is universal time and adds 7 hours, correcting itself a few seconds later. So the <strong>start</strong> times in <code>--list-boots</code> are seven hours wrong and the end times are right. This is common on machines that once shared a disk with Windows. Miss it and you will tell a completely false story: "it switched itself on at 4 a.m."</p>
<h3>macOS: start-ups and crash reports</h3>
<pre><code class="language-bash">last reboot | head -3                            # the start-ups
/usr/bin/log show --last 2m --predicate 'messageType == error' --style compact | awk 'NR&gt;1{print $4}' | sed 's/&#92;[.*//' | sort | uniq -c | sort -rn | head -4      # who logged most errors in 2 minutes</code></pre>
<div class="out">reboot time                                Mon Dec 21 03:41
reboot time                                Mon Dec 21 00:26
reboot time                                Mon Nov 30 07:59
3770 cfprefsd
1041 WindowServer
 256 mDNSResponder
 160 syspolicyd</div>
<p>Two start-ups a little over three hours apart in the night of 21 December: worth asking the user about. The lower part is a warning: in just <strong>two minutes</strong>, a perfectly healthy Mac wrote thousands of "error" lines. Counting errors tells you nothing. Times do.</p>
<p>A crashed app leaves an <code>.ips</code> file:</p>
<pre><code class="language-bash">cd ~/Library/Logs/DiagnosticReports; f=$(ls -t *.ips | head -1)      # the newest crash report
head -1 "$f" | tr ',' '&#92;n' | grep -E 'app_name|timestamp|bug_type'
tail -n +2 "$f" | grep -m3 -E '"(type|signal|indicator)"' | tr -s ' '</code></pre>
<div class="out">{"app_name":"Blender"
"timestamp":"2026-12-28 09:00:11.00 +0700"
"bug_type":"309"
 "exception" : {"codes":"0x0000000000000000, 0x0000000000000000","rawCodes":[0,0],"type":"EXC_CRASH","signal":"SIGSEGV"},
 "termination" : {"flags":0,"code":11,"namespace":"SIGNAL","indicator":"Segmentation fault: 11","byProc":"Blender","byPid":10544},</div>
<p>Three facts to take: <strong>which app</strong> (Blender), <strong>when</strong> (09:00:11), and <strong>how it died</strong> (<code>SIGSEGV</code>, touching memory it was not allowed to). The file also contains the computer's name, paths and a list of libraries: read it before sending it to anyone. When the whole Mac goes down, the report has the word <code>panic</code> in it and is stored in <code>/Library/Logs/DiagnosticReports</code>.</p>
<h3>Windows: which app crashed</h3>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='Application'; ProviderName='Application Error'; Id=1000 } -MaxEvents 1 | ForEach-Object { ($_.Message -split "&#96;n")[0..3] }</code></pre>
<div class="out">Faulting application name: TextInputHost.exe, version: 2610.26001.0.0, time stamp: 0x6adf2ef0
Faulting module name: Windows.UI.Xaml.dll, version: 10.0.26100.10068, time stamp: 0xd1350331
Exception code: 0xc0000409
Fault offset: 0x00000000003351ee</div>
<p>Read two names: the <strong>application</strong> that died (<code>TextInputHost.exe</code>, the text input box of Windows) and the <strong>module</strong> where it died (<code>Windows.UI.Xaml.dll</code>). Code <code>0xc0000409</code> is STATUS_STACK_BUFFER_OVERRUN: the program noticed that its own memory had been overwritten and stopped itself on purpose.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing a Windows file name and concluding "Windows is broken".</strong> The module is only <strong>where it fell</strong>, not necessarily where it tripped. If an app hands bad data to a good library, the library's name is the one in the report. When many different apps die in the same module, then suspect the module.</p></div>
<h3>Which errors can be ignored</h3>
<p>On Linux, the kernel only, error level, since start-up:</p>
<pre><code class="language-bash">journalctl -k -b -p err -q --no-pager | wc -l       # -k: kernel only, -b: since start-up, -p err: error level
journalctl -k -b -p err -q --no-pager -o cat | sort | uniq -c | sort -rn | head -2 | cut -c1-90</code></pre>
<div class="out">25
     10 ACPI BIOS Error (bug): Could not resolve symbol [&#92;_SB.UBTC.RUCC], AE_NOT_FOUND (20
      5 ACPI Error: Aborting method &#92;_SB.PC00.XHCI.RHUB.HS01._PLD due to previous error (A</div>
<p>These are mistakes in the hardware description written carelessly by the motherboard's maker. Almost every machine has a few, they repeat at each start-up, and the machine works anyway.</p>
<table><thead><tr><th>Looks harmless</th><th>Worth following</th></tr></thead><tbody>
<tr><td>There since day one, identical at each start-up</td><td>appeared on the day the trouble began</td></tr>
<tr><td>Spread over the whole day</td><td>crowded into the seconds before the moment</td></tr>
<tr><td>Matches nothing the user noticed</td><td>matches exactly what the user described</td></tr>
<tr><td>Found online on thousands of healthy machines</td><td>contains I/O error, corrupt, out of memory, thermal</td></tr>
</tbody></table>
<p>A quick way to separate them: compare the log of a <strong>good day</strong> with that of a <strong>bad day</strong>. Only lines that exist on the bad day are worth reading.</p>
<h3>Write it up as a timeline</h3>
<p>When you are done, write three or four lines like these, in that machine's own time:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">08:29</span><span class="v">the user was opening a large file (their account; invented here as an example)</span></div>
  <div class="kv"><span class="k">08:30:24</span><span class="v">event 41: the machine is back after an unclean stop</span></div>
  <div class="kv"><span class="k">08:30</span><span class="v">code <code>0x139</code> recorded: a blue screen</span></div>
  <div class="kv"><span class="k">Before</span><span class="v">never the same code: watch it, back up, replace nothing yet</span></div>
</div>
<p>A timeline forces you to separate "they told me", "the log says" and "I guess". It is also the only thing the next person needs to read.</p>
<h3>What to tell the person</h3>
<p>"Your computer is not broken: last night Windows restarted at 20:55 to install a patch, and it is written in the log. I have shown you where to set the hours. Turn on autosave in Word as well and you will not lose your work." Or: "It went off suddenly and left no error code. I am thinking of a loose charger or an empty battery, but I am not certain. Next time, please look at the charging light."</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>The same blue screen code returns after the new driver was removed: possibly memory or the motherboard.</li>
  <li>It switches off under heavy work with no code: suspect the power supply, battery or heat.</li>
  <li>The log contains I/O errors or <code>corrupt</code>: go back to <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Lesson 21.4</a> and save the data first.</li>
  <li>The log shows a stranger signing in: stop, clean nothing, go to <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Lesson 21.8</a>.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🕒</span><div class="lz-nbody"><div class="lz-ntitle">Speak UTC</div><div class="lz-nsub">When comparing logs from several machines, convert all of them to UTC: <code>journalctl --utc</code>, or <code>ToUniversalTime()</code> in PowerShell.</div></div></div>
  <div class="lz-node"><span class="lz-badge">💥</span><div class="lz-nbody"><div class="lz-ntitle">Open the dump</div><div class="lz-nsub">A blue screen writes a file to <code>C:&#92;Windows&#92;Minidump</code>. Read it with WinDbg and <code>!analyze -v</code>. It has to be installed; not run here.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Core dumps on Linux</div><div class="lz-nsub"><code>coredumpctl list</code> and <code>coredumpctl info</code> for programs that crashed. The Linux machine here has none, so its list is empty.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧲</span><div class="lz-nbody"><div class="lz-ntitle">Collect in one place</div><div class="lz-nsub">From a few machines upwards, send logs to a log server: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-6-ban-do-nguon">the map of log sources</a>.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A Windows machine restarted by itself. Where do you look?"<br><em>Sample:</em> "The System log: 1074 if a program asked for it, 41 and 6008 if it stopped suddenly, and the blue screen code if there is one."<br><em>Follow-up:</em> "Is 41 the cause?"</li>
  <li><strong>Intermediate:</strong> "On Linux, how do you know the last shutdown was clean?"<br><em>Sample:</em> "I filter process number one of the previous boot, <code>journalctl -b -1 _PID=1 -e</code>, and look for the System Shutdown target. If it is missing and the log just stops, it was a power loss or a freeze."<br><em>Follow-up:</em> "What if <code>journalctl -b -1</code> says there is no data?"</li>
  <li><strong>Hard:</strong> "Two log sources differ by a whole number of hours."<br><em>Sample:</em> "I suspect time zones first. I check which source writes UTC, what the motherboard clock keeps, and when NTP corrected it. I look for one event that is in both as an anchor."<br><em>Follow-up:</em> "How is a 3-second difference unlike a 7-hour one?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Start-ups</td><td><code>Get-WinEvent</code>, source Kernel-Power</td><td><code>last reboot</code></td><td><code>journalctl --list-boots</code></td></tr>
<tr><td>Sudden stops</td><td>IDs 41 and 6008</td><td>reports with <code>panic</code></td><td>the end of <code>journalctl -b -1</code></td></tr>
<tr><td>Who asked for a restart</td><td>ID 1074, source User32</td><td><code>last shutdown</code></td><td><code>journalctl -b -1 -u systemd-logind</code></td></tr>
<tr><td>Crashed apps</td><td>ID 1000, source Application Error</td><td><code>.ips</code> files</td><td><code>coredumpctl list</code></td></tr>
<tr><td>One time window only</td><td><code>StartTime</code>, <code>EndTime</code> in the filter</td><td><code>log show --start … --end …</code></td><td><code>journalctl --since … --until …</code></td></tr>
<tr><td>Errors only</td><td><code>Level=1,2</code></td><td><code>--predicate 'messageType == error'</code></td><td><code>-p err</code></td></tr>
</tbody></table>
<p>Every block with output was run for real. Not run: WinDbg, <code>journalctl --utc</code>, <code>log show --start</code>.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine. Every step only reads.</p>
<ol>
  <li>List the last five start-ups. Which ones do you remember doing yourself?</li>
  <li>Find the latest sudden stop, or write "none". Which command told you?</li>
  <li>Find an app that once crashed. Take the three facts: name, time, how it died.</li>
  <li>Pick an error line that repeats often. Use the table above to judge whether it is harmless, and write why.</li>
  <li>Write a four-line timeline for one restart of your machine, marking what the log says and what you guess.</li>
</ol>
<p><strong>Done when:</strong> your timeline has at least two exact times taken from a log.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>What does Kernel-Power event 41 tell you?<br>A. The power supply is faulty<br>B. The previous stop was not clean<br>C. Windows installed an update and restarted by itself<br>D. The disk is full</li>
  <li><code>journalctl --list-boots</code> says 04:04, <code>last</code> says 21:04 the evening before. The user is in UTC+7. First suspicion?<br>A. The motherboard clock keeps local time<br>B. Somebody used the machine at night<br>C. The log was edited by an attacker<br>D. One of the two disks is failing</li>
  <li>A crash report names app <code>Editor.exe</code> and module <code>ntdll.dll</code>. What is the fairest conclusion?<br>A. Windows is damaged, reinstall it<br>B. <code>ntdll.dll</code> is a virus and must be deleted<br>C. The app died inside that library<br>D. The memory is certainly faulty</li>
  <li>A Mac logged 3,000 error lines in two minutes. The user complains about nothing. What do you do?<br>A. Restart it until the number falls<br>B. Read all of them carefully from the first line<br>C. Reinstall macOS<br>D. Nothing; a count alone means little</li>
  <li>Which event tells you that a program asked Windows to restart, and which program?<br>A. 41, Kernel-Power<br>B. 1074, User32<br>C. 6008, EventLog<br>D. 1000, Application Error</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bugcheck</span><span class="v">the technical name of a blue screen, with a code number</span></div>
  <div class="kv"><span class="k">Kernel panic</span><span class="v">the same thing on macOS and Linux</span></div>
  <div class="kv"><span class="k">Module</span><span class="v">the library file a program was in when it died</span></div>
  <div class="kv"><span class="k"><code>SIGSEGV</code></span><span class="v">stopped for reading or writing memory it was not allowed to</span></div>
  <div class="kv"><span class="k">RTC</span><span class="v">the battery-powered clock on the motherboard</span></div>
  <div class="kv"><span class="k">Timeline</span><span class="v">events in order of time, separating what was recorded from what is guessed</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> It is written after the machine is back on. The cause must be found elsewhere, for example in a blue screen code at the same time.</li>
  <li><strong>A.</strong> The difference equals the time zone exactly. Whole hours almost always mean a time zone.</li>
  <li><strong>C.</strong> The module is where it fell, not necessarily where it tripped. See whether other apps die there too.</li>
  <li><strong>D.</strong> Healthy systems log errors all the time. You need a moment and a symptom to match them with.</li>
  <li><strong>B.</strong> 1074 names the process and the reason. 41 and 6008 appear after unclean stops, 1000 is a crashed app.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Time first, then read around it. Never read the whole log.</li>
  <li>Event 41 only says "last time was not a clean shutdown". Match it with blue screen codes to rule things out.</li>
  <li>An event number has a meaning only together with its source.</li>
  <li>A healthy machine still writes thousands of "error" lines. Compare a good day with a bad one.</li>
  <li>Two books that differ by whole hours: suspect the time zone first.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-7-ung-dung">21.7, apps that will not open, will not uninstall, or freeze</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/event-id-41-restart" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Event ID 41</span><span class="lc-sub">the three situations that produce it</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-code-reference2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft: bug check code reference</span><span class="lc-sub">look up the name and causes of each code</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/console/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Console</span><span class="lc-sub">reading logs and crash reports in a window</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/journalctl.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">journalctl(1)</span><span class="lc-sub">every way to filter the journal</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.6 · Khám và chữa máy bằng lệnh</span>
<h2>Đọc log của cả ba hệ: máy tự khởi động lại, ứng dụng văng, màn hình xanh</h2>
<p class="lead">"Tối qua mình đang làm bài thì máy tắt phụt, mở lên mất hết. Vì sao thế?" Người nhờ không chụp lại được gì, và lúc bạn tới thì máy đã chạy bình thường. May là máy có viết nhật ký. Khó ở chỗ nhật ký có hàng vạn dòng, phần lớn là "lỗi" vô hại. Bài này dạy một cách đọc duy nhất cho cả ba hệ: <strong>tìm mốc giờ trước, rồi mới đọc quanh mốc đó</strong>.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Trả lời "máy tắt lúc mấy giờ, và tắt đàng hoàng hay tắt đột ngột?" trên cả ba hệ.</li>
  <li>Ghép mốc giờ của hai loại sự kiện để biết đó là màn hình xanh hay mất điện.</li>
  <li>Tìm ứng dụng nào vừa văng và lấy đúng ba dữ kiện để tra tiếp.</li>
  <li>Bỏ qua lỗi vô hại mà không bỏ sót lỗi thật.</li>
  <li>Phát hiện khi chính đồng hồ trong nhật ký đang sai.</li>
</ul>
</div>
<h3>Bốn câu hỏi, theo thứ tự</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lúc nào?</span><span class="lz-d">hỏi người dùng khoảng giờ, rồi lấy giờ chính xác từ nhật ký</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Máy tắt kiểu gì?</span><span class="lz-d">đàng hoàng, đột ngột, màn hình xanh, hay chỉ một ứng dụng văng</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ngay trước đó có gì?</span><span class="lz-d">đọc 2–5 phút trước mốc, không đọc cả ngày</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Có lặp lại không?</span><span class="lz-d">cùng mã, cùng giờ, cùng việc đang làm</span></div>
</div>
<p>Mỗi hệ để nhật ký một nơi:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v">Event Log: cuốn <code>System</code> cho máy, <code>Application</code> cho ứng dụng; đọc bằng <code>Get-WinEvent</code></span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">nhật ký hợp nhất đọc bằng <code>/usr/bin/log</code>; báo cáo văng nằm trong <code>~/Library/Logs/DiagnosticReports</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v">journal, đọc bằng <code>journalctl</code>; máy chủ còn có <code>/var/log</code></span></div>
</div>
<p>Cách lọc <code>journalctl</code> đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Bài 10.3</a>, ý nghĩa của các mức lỗi ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-3-muc-log">khoá Log, bài 1.3</a>. Ở đây ta dùng chúng để điều tra.</p>
<h3>Windows: máy tắt đột ngột lúc nào</h3>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='Microsoft-Windows-Kernel-Power'; Id=41 } -MaxEvents 3 | Format-Table TimeCreated, Id
Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='EventLog'; Id=6008 } -MaxEvents 3 | ForEach-Object Message</code></pre>
<div class="out">TimeCreated           Id
-----------           --
12/26/2026 8:59:47 AM 41
11/4/2026 8:30:24 AM  41
10/8/2026 3:26:28 PM  41

The previous system shutdown at 8:58:21 AM on ‎12/‎26/‎2026 was unexpected.
The previous system shutdown at 8:04:38 AM on ‎11/‎4/‎2026 was unexpected.
The previous system shutdown at 11:01:39 AM on ‎10/‎1/‎2026 was unexpected.</div>
<p>Sự kiện <strong>41</strong> của Kernel-Power được ghi lúc máy <strong>bật lại</strong>, nghĩa là "lần trước máy không được tắt đàng hoàng". Sự kiện <strong>6008</strong> cho biết giờ máy chết. Vậy 41 không phải nguyên nhân; nó là tờ giấy báo tử. Ba khả năng: mất điện hoặc hết pin, người ta đè nút nguồn, hoặc máy treo hay màn hình xanh.</p>
<h3>Ghép hai cuốn sổ để loại bớt</h3>
<p>Màn hình xanh để lại dấu riêng, một mã lỗi:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='Microsoft-Windows-WER-SystemErrorReporting' } -MaxEvents 3 | ForEach-Object { $_.TimeCreated.ToString('yyyy-MM-dd HH:mm') + '  ' + ([regex]::Match($_.Message, '0x[0-9a-f]{8}').Value) }</code></pre>
<div class="out">2026-11-04 08:30  0x00000139
2026-04-19 00:18  0x000000a0
2025-08-23 02:03  0x0000003d</div>
<p>Giờ ghép giờ với nhau:</p>
<table><thead><tr><th>Lần tắt đột ngột (41)</th><th>Có mã màn hình xanh cùng giờ?</th><th>Kết luận</th></tr></thead><tbody>
<tr><td>04/11, 08:30</td><td>có, <code>0x139</code> lúc 08:30</td><td><strong>màn hình xanh</strong></td></tr>
<tr><td>26/12, 08:59</td><td>không</td><td>mất điện, đè nút nguồn, hoặc treo cứng; phải hỏi người dùng</td></tr>
<tr><td>08/10, 15:26</td><td>không</td><td>như trên</td></tr>
</tbody></table>
<p>Cùng một sự kiện 41, ba lần, mà không cùng nguyên nhân. Tra tên mã trong bảng của Microsoft: <code>0x139</code> là KERNEL_SECURITY_CHECK_FAILURE, <code>0xA0</code> là INTERNAL_POWER_ERROR, <code>0x3D</code> là INTERRUPT_EXCEPTION_NOT_HANDLED. Ba lần, ba mã khác nhau, cách nhau nhiều tháng: không giống một linh kiện đang chết. Nếu cùng một mã tuần nào cũng quay lại, đó mới là chuyện phải theo tới cùng: driver mới cài, RAM, nhiệt.</p>
<h3>Ai ra lệnh khởi động lại?</h3>
<p>Nhiều lần "máy tự khởi động lại" thật ra có người ra lệnh, và Windows ghi tên:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='User32'; Id=1074 } -MaxEvents 3 | ForEach-Object { $_.TimeCreated.ToString('MM-dd HH:mm') + '  ' + (($_.Properties[0].Value -split '&#92;&#92;')[-1] -replace ' .*') + '  ' + $_.Properties[4].Value + '  ' + $_.Properties[2].Value }</code></pre>
<div class="out">12-28 20:55  MoNotificationUx.exe  restart  Operating System: Service pack (Planned)
12-28 20:09  StartMenuExperienceHost.exe  restart  Other (Unplanned)
12-28 11:20  StartMenuExperienceHost.exe  power off  Other (Unplanned)</div>
<p>Dòng đầu: <code>MoNotificationUx.exe</code>, phần thông báo của Windows Update, khởi động lại để cài bản vá, có hẹn trước. Hai dòng sau: <code>StartMenuExperienceHost.exe</code>, tức có người bấm trong menu Start. Câu trả lời cho người nhờ khi gặp dòng đầu: "Không hỏng gì, Windows cập nhật. Mình đặt giờ hoạt động để nó khỏi làm lúc bạn đang dùng."</p>
<h3>Linux: lần tắt nào là đứt ngang</h3>
<pre><code class="language-bash">journalctl --list-boots --no-pager | tail -4 | sed -E 's/ [0-9a-f]{32} / 0000… /'
for lan in -3 -2 -1; do      # _PID=1: chỉ nghe lời của tiến trình số một
  printf 'lan %s: ' $lan
  timeout 40 journalctl -b $lan _PID=1 -o cat --no-pager | grep 'Reached target.*Shutdown' || echo '(dut ngang, khong co dong tat may)'
done</code></pre>
<div class="out"> -3 0000… Sat 2026-12-19 16:13:23 +07 Fri 2026-12-25 00:32:25 +07
 -2 0000… Fri 2026-12-25 12:45:21 +07 Fri 2026-12-25 21:03:32 +07
 -1 0000… Sat 2026-12-26 04:04:47 +07 Mon 2026-12-28 21:20:23 +07
  0 0000… Tue 2026-12-29 04:21:26 +07 Mon 2026-12-28 23:08:58 +07
lan -3: (dut ngang, khong co dong tat may)
lan -2: (dut ngang, khong co dong tat may)
lan -1: (dut ngang, khong co dong tat may)</div>
<p>Cả ba lần đều <strong>đứt giữa chừng</strong>: mất điện, treo cứng, hoặc bị ngắt nguồn. Khi tắt bình thường, tiến trình số một ghi rằng nó đã tới đích tắt máy, dạng <code>Reached target shutdown.target - System Shutdown</code>. Máy thử chưa có lần nào như vậy để cho bạn xem; dạng câu này lấy từ tệp mô tả trên máy (khối ngay dưới) và <a href="https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html" target="_blank" rel="noopener">tài liệu của systemd</a>. Muốn đọc những giây cuối: <code>journalctl -b -1 -n 50</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đúng câu, sai người nói.</strong> Bỏ <code>_PID=1</code> đi thì lần −2 bỗng có dòng "Reached target shutdown.target", và ta dễ kết luận là máy tắt đàng hoàng. Chính bài này từng viết sai như thế. Trước khi tin một dòng log, hãy hỏi <strong>ai ghi nó</strong>:</p></div>
<pre><code class="language-bash">journalctl -b -2 SYSLOG_IDENTIFIER=systemd -g 'Reached target.*Shutdown' -o json --no-pager | jq -c '{MESSAGE, _PID, _UID}'
getent passwd 981 | cut -d: -f1
grep -H '^Description' /usr/lib/systemd/{system,user}/shutdown.target</code></pre>
<div class="out">{"MESSAGE":"Reached target shutdown.target - Shutdown.","_PID":"1730","_UID":"981"}
plasmalogin
/usr/lib/systemd/system/shutdown.target:Description=System Shutdown
/usr/lib/systemd/user/shutdown.target:Description=Shutdown</div>
<p>Dòng đó do tiến trình 1730 ghi, thuộc tài khoản của <strong>màn hình đăng nhập</strong>. Mỗi người dùng có một trình quản lý phiên riêng, và nó cũng có đích tên <code>shutdown.target</code>; ở đây nó chỉ báo phiên của màn hình đăng nhập đã đóng, không liên quan gì tới việc tắt cả máy. Để ý phần mô tả: của cả máy là <code>System Shutdown</code>, của phiên người dùng chỉ là <code>Shutdown</code>.</p>
<p>Đối chiếu bằng cuốn sổ thứ hai. Lệnh này hỏi cả hai loại dòng, <code>reboot</code> và <code>shutdown</code>:</p>
<pre><code class="language-bash">last -x -n 6 reboot shutdown | head -6</code></pre>
<div class="out">reboot   system boot  7.1.3-201.fc44.* Mon Dec 28 21:21   still running
reboot   system boot  7.1.3-201.fc44.* Fri Dec 25 21:04   still running
reboot   system boot  7.1.3-201.fc44.* Fri Dec 25 05:45   still running
reboot   system boot  7.1.3-201.fc44.* Fri Dec 18 16:06   still running
reboot   system boot  7.1.3-201.fc44.* Thu Dec 17 20:14   still running
reboot   system boot  7.1.3-201.fc44.* Sat Dec 12 15:29   still running</div>
<p>Không có dòng <code>shutdown</code> nào giữa các lần <code>reboot</code>, và mọi dòng đều ghi <code>still running</code> vì chưa ai đóng sổ cho lần đó. Cuốn sổ thứ hai nói cùng một điều: không lần nào tắt bình thường.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai cuốn sổ cãi nhau, lệch đúng bảy tiếng.</strong> <code>journalctl</code> nói lần −1 bắt đầu lúc <strong>04:04 ngày 26</strong>, còn <code>last</code> nói <strong>21:04 ngày 25</strong>. Ai đúng? Xem đoạn đầu của lần khởi động này:</p></div>
<pre><code class="language-bash">journalctl -b -o short-iso --no-pager | awk 'NR==1{print $1} {truoc=$1; d[++n]=$1} END{for(i=2;i&lt;=n;i++) if(d[i]&lt;d[i-1]){print d[i-1]; print d[i]; exit}}'
timedatectl | grep -E 'Local time|RTC'</code></pre>
<div class="out">2026-12-29T04:21:26+07:00
2026-12-29T04:21:28+07:00
2026-12-28T21:21:29+07:00
               Local time: Mon 2026-12-28 22:19:10 +07
                 RTC time: Mon 2026-12-28 22:19:10
          RTC in local TZ: yes
 
Warning: The system is configured to read the RTC time in the local time zone.
         This mode cannot be fully supported. It will create various problems
         with time zone changes and daylight saving time adjustments. The RTC
         time is never updated, it relies on external facilities to maintain it.
         If at all possible, use RTC in UTC by calling
         'timedatectl set-local-rtc 0'.</div>
<p>Nhật ký bắt đầu ở 04:21 ngày 29, ba dòng sau <strong>nhảy lùi</strong> về 21:21 ngày 28. Dòng cuối giải thích: <code>RTC in local TZ: yes</code>. Đồng hồ trên bo mạch đang giữ giờ địa phương, còn nhân Linux lúc mới dậy tưởng đó là giờ quốc tế nên cộng thêm 7 tiếng, vài giây sau mới sửa. Vậy giờ <strong>bắt đầu</strong> của mỗi lần trong <code>--list-boots</code> sai bảy tiếng, còn giờ kết thúc đúng. Hay gặp ở máy từng cài chung với Windows. Nếu không nhận ra, bạn sẽ kể một câu chuyện sai hoàn toàn: "máy tự bật lúc 4 giờ sáng".</p>
<h3>macOS: báo cáo văng và lần khởi động</h3>
<pre><code class="language-bash">last reboot | head -3                            # các lần khởi động
/usr/bin/log show --last 2m --predicate 'messageType == error' --style compact | awk 'NR&gt;1{print $4}' | sed 's/&#92;[.*//' | sort | uniq -c | sort -rn | head -4      # ai ghi nhiều lỗi nhất trong 2 phút</code></pre>
<div class="out">reboot time                                Mon Dec 21 03:41
reboot time                                Mon Dec 21 00:26
reboot time                                Mon Nov 30 07:59
3770 cfprefsd
1041 WindowServer
 256 mDNSResponder
 160 syspolicyd</div>
<p>Hai lần khởi động cách nhau hơn ba tiếng trong đêm 21/12: đáng hỏi người dùng. Còn phần dưới là lời cảnh tỉnh: chỉ trong <strong>hai phút</strong>, một máy Mac chạy hoàn toàn bình thường ghi hàng nghìn dòng mức "lỗi". Đếm lỗi không nói lên điều gì. Mốc giờ mới nói.</p>
<p>Một ứng dụng văng thì để lại tệp <code>.ips</code>:</p>
<pre><code class="language-bash">cd ~/Library/Logs/DiagnosticReports; f=$(ls -t *.ips | head -1)      # báo cáo văng mới nhất
head -1 "$f" | tr ',' '&#92;n' | grep -E 'app_name|timestamp|bug_type'
tail -n +2 "$f" | grep -m3 -E '"(type|signal|indicator)"' | tr -s ' '</code></pre>
<div class="out">{"app_name":"Blender"
"timestamp":"2026-12-28 09:00:11.00 +0700"
"bug_type":"309"
 "exception" : {"codes":"0x0000000000000000, 0x0000000000000000","rawCodes":[0,0],"type":"EXC_CRASH","signal":"SIGSEGV"},
 "termination" : {"flags":0,"code":11,"namespace":"SIGNAL","indicator":"Segmentation fault: 11","byProc":"Blender","byPid":10544},</div>
<p>Ba dữ kiện cần lấy: <strong>ứng dụng nào</strong> (Blender), <strong>lúc nào</strong> (09:00:11), <strong>kiểu chết</strong> (<code>SIGSEGV</code>, đọc vào vùng nhớ không được phép). Tệp còn chứa tên máy, đường dẫn, danh sách thư viện: đọc lại trước khi gửi cho ai. Khi cả máy Mac sập, báo cáo có chữ <code>panic</code> và nằm trong <code>/Library/Logs/DiagnosticReports</code>.</p>
<h3>Windows: ứng dụng nào văng</h3>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='Application'; ProviderName='Application Error'; Id=1000 } -MaxEvents 1 | ForEach-Object { ($_.Message -split "&#96;n")[0..3] }</code></pre>
<div class="out">Faulting application name: TextInputHost.exe, version: 2610.26001.0.0, time stamp: 0x6adf2ef0
Faulting module name: Windows.UI.Xaml.dll, version: 10.0.26100.10068, time stamp: 0xd1350331
Exception code: 0xc0000409
Fault offset: 0x00000000003351ee</div>
<p>Đọc hai tên: <strong>ứng dụng</strong> bị chết (<code>TextInputHost.exe</code>, ô gõ chữ của Windows) và <strong>module</strong> nơi nó chết (<code>Windows.UI.Xaml.dll</code>). Mã <code>0xc0000409</code> là STATUS_STACK_BUFFER_OVERRUN: chương trình tự phát hiện bộ nhớ của mình bị ghi hỏng và chủ động dừng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy tên tệp của Windows rồi kết luận "Windows hỏng".</strong> Module chỉ là <strong>nơi ngã xuống</strong>, chưa chắc là nơi trượt chân. Ứng dụng truyền dữ liệu sai vào một thư viện tốt thì chính thư viện đó đứng tên trong báo cáo. Nếu nhiều ứng dụng khác nhau cùng chết ở một module, lúc đó mới nghi module.</p></div>
<h3>Lỗi nào bỏ qua được</h3>
<p>Trên Linux, chỉ nhìn phần của nhân, mức lỗi, từ lúc bật máy:</p>
<pre><code class="language-bash">journalctl -k -b -p err -q --no-pager | wc -l       # -k: chỉ nhân, -b: từ lúc bật máy, -p err: mức lỗi
journalctl -k -b -p err -q --no-pager -o cat | sort | uniq -c | sort -rn | head -2 | cut -c1-90</code></pre>
<div class="out">25
     10 ACPI BIOS Error (bug): Could not resolve symbol [&#92;_SB.UBTC.RUCC], AE_NOT_FOUND (20
      5 ACPI Error: Aborting method &#92;_SB.PC00.XHCI.RHUB.HS01._PLD due to previous error (A</div>
<p>Đây là lỗi trong bảng mô tả phần cứng mà hãng bo mạch viết ẩu. Máy nào cũng có vài dòng, lần khởi động nào cũng lặp lại, và máy vẫn chạy.</p>
<table><thead><tr><th>Dấu hiệu lỗi vô hại</th><th>Dấu hiệu đáng theo</th></tr></thead><tbody>
<tr><td>Có từ ngày đầu, lần khởi động nào cũng y hệt</td><td>mới xuất hiện từ ngày bắt đầu có triệu chứng</td></tr>
<tr><td>Rải đều cả ngày</td><td>dồn vào vài giây trước mốc giờ</td></tr>
<tr><td>Không trùng việc gì người dùng thấy</td><td>trùng đúng lúc người dùng kể</td></tr>
<tr><td>Tìm trên mạng: hàng nghìn máy khoẻ cũng có</td><td>có chữ I/O error, corrupt, out of memory, thermal</td></tr>
</tbody></table>
<p>Cách tách nhanh: so nhật ký của <strong>ngày tốt</strong> với <strong>ngày xấu</strong>. Dòng chỉ có ở ngày xấu mới đáng đọc.</p>
<h3>Viết lại thành dòng thời gian</h3>
<p>Đọc xong, viết ra ba bốn dòng như thế này, bằng giờ của chính máy đó:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">08:29</span><span class="v">người dùng đang mở một tệp lớn (lời kể, đặt ra làm ví dụ)</span></div>
  <div class="kv"><span class="k">08:30:24</span><span class="v">sự kiện 41: máy vừa bật lại sau khi tắt không đàng hoàng</span></div>
  <div class="kv"><span class="k">08:30</span><span class="v">mã <code>0x139</code> được ghi: màn hình xanh</span></div>
  <div class="kv"><span class="k">Trước đó</span><span class="v">chưa có lần nào cùng mã: theo dõi, sao lưu, chưa thay gì</span></div>
</div>
<p>Dòng thời gian buộc bạn phân biệt "lời kể", "nhật ký ghi" và "mình đoán". Nó cũng là thứ duy nhất người tiếp theo cần đọc.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Tối qua máy bạn không hỏng: Windows tự khởi động lại để cài bản vá lúc 20:55, nhật ký ghi rõ. Mình đã chỉ bạn chỗ đặt giờ. Bật tự lưu trong Word nữa là không mất bài." Hoặc: "Máy tắt đột ngột mà không để lại mã lỗi. Mình nghĩ tới sạc lỏng hoặc hết pin, chưa chắc. Lần sau bạn nhìn giúp đèn sạc."</p>
<h3>Khi nào dừng và đưa thợ</h3>
<ul>
  <li>Cùng một mã màn hình xanh quay lại sau khi đã gỡ driver mới: có thể là RAM hay bo mạch.</li>
  <li>Máy tắt phụt khi làm việc nặng, không có mã: nghi nguồn, pin, nhiệt.</li>
  <li>Nhật ký có I/O error hay <code>corrupt</code>: quay về <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Bài 21.4</a>, cứu dữ liệu trước.</li>
  <li>Nhật ký cho thấy có người lạ đăng nhập: dừng, đừng dọn dẹp, sang <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Bài 21.8</a>.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🕒</span><div class="lz-nbody"><div class="lz-ntitle">Nói chuyện bằng UTC</div><div class="lz-nsub">So nhật ký nhiều máy thì đổi hết về UTC: <code>journalctl --utc</code>, <code>ToUniversalTime()</code> trong PowerShell.</div></div></div>
  <div class="lz-node"><span class="lz-badge">💥</span><div class="lz-nbody"><div class="lz-ntitle">Mở tệp dump</div><div class="lz-nsub">Màn hình xanh ghi tệp vào <code>C:&#92;Windows&#92;Minidump</code>. Đọc bằng WinDbg, lệnh <code>!analyze -v</code>. Phải cài thêm, chưa chạy ở đây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Core dump trên Linux</div><div class="lz-nsub"><code>coredumpctl list</code> và <code>coredumpctl info</code> cho chương trình vừa văng. Máy Linux ở đây chưa có lần nào nên danh sách trống.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧲</span><div class="lz-nbody"><div class="lz-ntitle">Gom về một nơi</div><div class="lz-nsub">Từ vài máy trở lên thì đẩy nhật ký về máy chủ log: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-6-ban-do-nguon">bản đồ nguồn log</a>.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Máy Windows tự khởi động lại, em xem ở đâu?"<br><em>Mẫu:</em> "Cuốn System: 1074 nếu có chương trình ra lệnh, 41 và 6008 nếu tắt đột ngột, và mã màn hình xanh nếu có."<br><em>Đào sâu:</em> "41 có phải là nguyên nhân không?"</li>
  <li><strong>Trung bình:</strong> "Trên Linux, làm sao biết lần trước tắt đàng hoàng?"<br><em>Mẫu:</em> "Em lọc tiến trình số một của lần trước, <code>journalctl -b -1 _PID=1 -e</code>, tìm dòng tới đích System Shutdown. Không có mà nhật ký dừng ngang thì là mất điện hoặc treo."<br><em>Đào sâu:</em> "Nếu <code>journalctl -b -1</code> báo không có dữ liệu thì sao?"</li>
  <li><strong>Khó:</strong> "Hai nguồn log lệch nhau đúng một số giờ chẵn."<br><em>Mẫu:</em> "Nghi múi giờ trước. Em xem nguồn nào ghi UTC, đồng hồ bo mạch giữ giờ gì, NTP chỉnh lúc nào. Tìm một sự kiện có ở cả hai để làm mốc."<br><em>Đào sâu:</em> "Lệch 3 giây thì khác gì lệch 7 giờ?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Các lần bật máy</td><td><code>Get-WinEvent</code>, nguồn Kernel-Power</td><td><code>last reboot</code></td><td><code>journalctl --list-boots</code></td></tr>
<tr><td>Tắt đột ngột</td><td>mã 41 và 6008</td><td>báo cáo có chữ <code>panic</code></td><td>cuối <code>journalctl -b -1</code></td></tr>
<tr><td>Ai ra lệnh khởi động lại</td><td>mã 1074, nguồn User32</td><td><code>last shutdown</code></td><td><code>journalctl -b -1 -u systemd-logind</code></td></tr>
<tr><td>Ứng dụng văng</td><td>mã 1000, nguồn Application Error</td><td>tệp <code>.ips</code></td><td><code>coredumpctl list</code></td></tr>
<tr><td>Chỉ lấy một khoảng giờ</td><td><code>StartTime</code>, <code>EndTime</code> trong bộ lọc</td><td><code>log show --start … --end …</code></td><td><code>journalctl --since … --until …</code></td></tr>
<tr><td>Chỉ mức lỗi</td><td><code>Level=1,2</code></td><td><code>--predicate 'messageType == error'</code></td><td><code>-p err</code></td></tr>
</tbody></table>
<p>Đã chạy thật các khối có kết quả. Chưa chạy: WinDbg, <code>journalctl --utc</code>, <code>log show --start</code>.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn. Mọi bước chỉ đọc.</p>
<ol>
  <li>Liệt kê năm lần bật máy gần nhất. Lần nào bạn nhớ là tự tay bật?</li>
  <li>Tìm lần tắt đột ngột gần nhất, hoặc ghi "không có". Lệnh nào cho bạn biết?</li>
  <li>Tìm một ứng dụng từng văng. Lấy đủ ba dữ kiện: tên, giờ, kiểu chết.</li>
  <li>Chọn một dòng lỗi lặp nhiều lần. Dùng bảng "bỏ qua được" để xét xem nó vô hại hay không, viết lý do.</li>
  <li>Viết dòng thời gian bốn dòng cho một lần khởi động lại của máy bạn, ghi rõ đâu là nhật ký, đâu là bạn đoán.</li>
</ol>
<p><strong>Đạt khi:</strong> dòng thời gian của bạn có ít nhất hai giờ chính xác lấy từ nhật ký.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Sự kiện 41 của Kernel-Power cho biết điều gì?<br>A. Bộ nguồn bị hỏng<br>B. Lần tắt trước không đàng hoàng<br>C. Windows vừa cài bản cập nhật rồi tự khởi động lại<br>D. Ổ đĩa bị đầy</li>
  <li><code>journalctl --list-boots</code> ghi 04:04, <code>last</code> ghi 21:04 tối hôm trước. Người dùng ở UTC+7. Nghi gì trước?<br>A. Đồng hồ bo mạch giữ giờ địa phương<br>B. Có người dùng máy lúc nửa đêm<br>C. Nhật ký bị kẻ xấu sửa<br>D. Một trong hai ổ sắp hỏng</li>
  <li>Báo cáo văng ghi ứng dụng <code>Editor.exe</code>, module <code>ntdll.dll</code>. Kết luận công bằng nhất?<br>A. Windows hỏng, cài lại<br>B. <code>ntdll.dll</code> là virus, phải xoá<br>C. Ứng dụng chết khi đang ở trong thư viện đó<br>D. RAM chắc chắn bị lỗi</li>
  <li>Máy Mac ghi 3.000 dòng lỗi trong hai phút. Người dùng không kêu gì. Bạn làm gì?<br>A. Khởi động lại tới khi số giảm<br>B. Đọc kỹ từng dòng từ đầu<br>C. Cài lại macOS<br>D. Không làm gì; số đếm không nói lên nhiều</li>
  <li>Sự kiện nào cho biết có chương trình yêu cầu Windows khởi động lại, và là chương trình nào?<br>A. 41, Kernel-Power<br>B. 1074, User32<br>C. 6008, EventLog<br>D. 1000, Application Error</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bugcheck</span><span class="v">tên kỹ thuật của màn hình xanh, kèm một mã số</span></div>
  <div class="kv"><span class="k">Kernel panic</span><span class="v">điều tương tự trên macOS và Linux</span></div>
  <div class="kv"><span class="k">Module</span><span class="v">tệp thư viện nơi chương trình đang chạy lúc nó chết</span></div>
  <div class="kv"><span class="k"><code>SIGSEGV</code></span><span class="v">bị dừng vì đọc hay ghi vùng nhớ không được phép</span></div>
  <div class="kv"><span class="k">RTC</span><span class="v">đồng hồ chạy pin trên bo mạch chủ</span></div>
  <div class="kv"><span class="k">Dòng thời gian</span><span class="v">danh sách sự kiện theo giờ, tách điều đã ghi và điều phỏng đoán</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Nó được ghi sau khi máy bật lại. Nguyên nhân phải tìm ở chỗ khác, ví dụ mã màn hình xanh cùng giờ.</li>
  <li><strong>A.</strong> Khoảng lệch đúng bằng múi giờ. Lệch tròn giờ gần như luôn là chuyện múi giờ.</li>
  <li><strong>C.</strong> Module là nơi ngã, chưa chắc nơi trượt chân. Xem ứng dụng khác có chết ở đó không.</li>
  <li><strong>D.</strong> Máy khoẻ vẫn ghi lỗi liên tục. Phải có mốc giờ và triệu chứng để ghép vào.</li>
  <li><strong>B.</strong> 1074 ghi tên tiến trình và lý do. 41 và 6008 có sau khi tắt đột ngột, 1000 là ứng dụng văng.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mốc giờ trước, đọc quanh mốc sau. Đừng đọc cả cuốn nhật ký.</li>
  <li>Sự kiện 41 chỉ nói "lần trước tắt không đàng hoàng". Ghép với mã màn hình xanh để loại trừ.</li>
  <li>Số sự kiện chỉ có nghĩa khi đi cùng tên nguồn.</li>
  <li>Máy khoẻ vẫn ghi hàng nghìn dòng "lỗi". So ngày tốt với ngày xấu.</li>
  <li>Hai cuốn sổ lệch nhau tròn số giờ: nghi múi giờ trước.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-7-ung-dung">21.7, ứng dụng không mở, không gỡ được, bị treo</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/event-id-41-restart" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Event ID 41</span><span class="lc-sub">ba tình huống tạo ra sự kiện này</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-code-reference2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft: bảng mã bugcheck</span><span class="lc-sub">tra tên và nguyên nhân từng mã</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/console/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Console</span><span class="lc-sub">đọc nhật ký và báo cáo văng bằng cửa sổ</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/journalctl.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">journalctl(1)</span><span class="lc-sub">mọi cách lọc nhật ký</span></span>
</a>
</div>
`,
};
