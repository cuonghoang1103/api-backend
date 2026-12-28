export default {
  title: "22.4 — macOS: Activity Monitor, Console, Disk Utility and two more|||22.4 — macOS: Activity Monitor, Console, Disk Utility và hai công cụ nữa",
  slug: "lnx-22-4-cong-cu-macos",
  type: 'LESSON',
  isFreePreview: true,
  description: "Đọc áp lực bộ nhớ, tìm ứng dụng làm hao pin, lấy báo cáo văng, chạy First Aid đúng thứ tự, khám Wi-Fi; kèm lệnh cho cùng kết quả.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.4 · The tools already on your machine</span>
<h2>macOS: five tools sleeping in the Utilities folder</h2>
<p class="lead">"Do Macs freeze too?" They do. The difference is that macOS hides its toolbox well: five apps sit in the Utilities folder, and most people who have used a Mac for years never opened one. This lesson opens each, does one real job with it, and shows the command that gives the same result.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Read Activity Monitor by <strong>colour</strong>, not by the biggest number.</li>
  <li>Find the app that keeps the Mac awake and drains the battery overnight.</li>
  <li>Get an app's crash report from Console.</li>
  <li>Run First Aid in the right order, and know when not to run it.</li>
  <li>Use Wireless Diagnostics instead of guessing.</li>
</ul>
</div>
<p><strong>What we saw and what we did not.</strong> Tab and button names follow Apple's guides for macOS 27, partly checked against the language files of the apps on the machine. We took no screenshots. Every block with output was really run.</p>
<table><thead><tr><th>App</th><th>What for</th><th>Look first at</th></tr></thead><tbody>
<tr><td>Activity Monitor</td><td>who uses CPU, memory, battery, disk, network</td><td>the <strong>Memory Pressure</strong> chart at the bottom of the Memory tab</td></tr>
<tr><td>Console</td><td>logs and crash reports</td><td><strong>Crash Reports</strong> in the left column</td></tr>
<tr><td>Disk Utility</td><td>disks and volumes</td><td><strong>View → Show All Devices</strong></td></tr>
<tr><td>System Information</td><td>what is inside the machine</td><td>the entry on the left that matches the complaint</td></tr>
<tr><td>Wireless Diagnostics</td><td>examining Wi-Fi</td><td>the Summary at the end</td></tr>
</tbody></table>
<p>Open them with <code>Cmd + Space</code> and the name, or with commands (this block opens windows, so we did not run it while writing):</p>
<pre><code class="language-bash">open -a "Activity Monitor"
open -a Console
open -a "Disk Utility"
open -a "System Information"
open -a "Wireless Diagnostics"</code></pre>
<h3>1. Activity Monitor: read the colour first</h3>
<p>The <strong>CPU</strong> tab: click <strong>% CPU</strong> to sort. The number counts per <strong>core</strong>, so 200% is two cores, not an error. By default you may only see your own processes; <strong>View → All Processes</strong> shows them all.</p>
<p>A command for the same list. <code>top</code> has to measure twice, because the first sample only sums up since start:</p>
<pre><code class="language-bash">top -l 2 -n 3 -o cpu -stats pid,cpu,mem,state | tail -4      # only the second sample is right</code></pre>
<div class="out">PID    %CPU MEM    STATE   
9100   57.7 89M-   running 
62335  16.7 1989M+ running 
742    12.5 42M    sleeping</div>
<p>The <strong>Memory</strong> tab: skip "Memory Used". macOS deliberately fills memory with caches. Look at the <strong>Memory Pressure</strong> chart: green is enough, yellow is getting tight, red is a real shortage.</p>
<pre><code class="language-bash">memory_pressure -Q | tail -1
sysctl -n vm.swapusage | sed 's/  */ /g'</code></pre>
<div class="out">System-wide memory free percentage: 76%
total = 18432.00M used = 17050.25M free = 1381.75M (encrypted)</div>
<p>These two lines seem to contradict each other: 76% free, yet 17 GB of swap in use. Both are true. This Mac has been on for days, and macOS moved things nobody touched to the disk. <strong>Right now</strong> it is not short of memory.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — large swap, therefore too little memory.</strong> Swap tells you that it <strong>was</strong> tight once, perhaps three days ago. Memory pressure tells you about <strong>now</strong>. Telling someone to buy a bigger machine because of an old number is expensive advice.</p></div>
<p>The <strong>Energy</strong> tab answers "I closed the lid and in the morning the battery was empty". Look at the <strong>Preventing Sleep</strong> column: a Yes is your suspect. With a command:</p>
<pre><code class="language-bash">caffeinate -t 5 &amp;      # a program asking the Mac to stay awake
sleep 1; pmset -g assertions | grep "pid $!(" | cut -c1-82</code></pre>
<div class="out">   pid 52337(caffeinate): [0x000a09a00001a4b9] 00:00:01 PreventUserIdleSystemSleep</div>
<p><code>PreventUserIdleSystemSleep</code> means this program asks the Mac to stay awake. Here it is <code>caffeinate</code>, which we started ourselves for five seconds.</p>
<p><strong>Stopping an app.</strong> A frozen app is red with "(Not Responding)". Select it and press the stop button at the top. <strong>Quit</strong> is polite: with unsaved work it will not leave. <strong>Force Quit</strong> leaves at once and may lose data.</p>
<p>Before you force a frozen app to quit, try <strong>Sample Process</strong>: for three seconds it records what the program is doing. The command version:</p>
<pre><code class="language-bash">sleep 60 &amp;      # a program that is waiting
/usr/bin/sample $! 1 -file mau.txt &gt; /dev/null 2&gt;&amp;1
grep -m1 -A5 'Call graph' mau.txt | sed 's/ *&#92;[0x.*//'</code></pre>
<div class="out">Call graph:
    880 Thread_210454933   DispatchQueue_1: com.apple.main-thread  (serial)
      880 start  (in dyld) + 6652
        880 ???  (in sleep)  load address 0x100d78000 + 0x740
          880 nanosleep  (in libsystem_c.dylib) + 220
            880 __semwait_signal  (in libsystem_kernel.dylib) + 8</div>
<p>Read the <strong>last</strong> line: <code>nanosleep</code>, the program is sitting and waiting. All 880 of 880 snapshots were there. For a truly frozen app the last line usually reveals whether it waits for the disk, for the network, or runs in circles.</p>
<h3>2. Console: two very different halves</h3>
<p>The upper half of the left column is <strong>Devices</strong>: live log messages. Press <strong>Start</strong> and text pours down like a waterfall. Apple says plainly that this slows the machine, so press Start, repeat the fault, and <strong>stop at once</strong>. A red dot is a fault, a yellow dot an error.</p>
<p>The lower half is <strong>Reports</strong>, and it is far easier to use: every time an app crashes, a file is waiting there.</p>
<ol>
  <li>Choose <strong>Crash Reports</strong>.</li>
  <li>Click the date column to bring the newest to the top.</li>
  <li>Find the app's name. Read three things: <code>Exception Type</code>, <code>Termination Reason</code>, and the first line of the crashed thread.</li>
</ol>
<p>Counting with a command:</p>
<pre><code class="language-bash">ls /Users/$(id -un)/Library/Logs/DiagnosticReports /Library/Logs/DiagnosticReports | sed -n 's/.*&#92;.//p' | sort | uniq -c | grep -E 'ips|diag|spin|panic'</code></pre>
<div class="out">  58 diag
 288 ips</div>
<p><code>.ips</code> files are crash and system reports, <code>.diag</code> files are reports about apps that used too many resources. 288 sounds like a lot, but every machine in long use looks like this. The question is whether <strong>the same name</strong> keeps coming back. How to read the content is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a>, and Console's live filters are in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-6-2-console-app">Log A to Z, 6.2</a>.</p>
<p>Console needs an administrator account. Reports may contain user names and file paths: read them before sending them to anyone.</p>
<h3>3. Disk Utility: First Aid from the inside out</h3>
<p>Choose <strong>View → Show All Devices</strong> first, or you see only half. The left column has three layers:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Volume</span><span class="lz-v">where the files live, for example "Macintosh HD"</span></div>
  <div class="lz-layer"><span class="lz-k">Container</span><span class="lz-v">the shared box that gives space to volumes</span></div>
  <div class="lz-layer"><span class="lz-k">Device</span><span class="lz-v">the real disk, on the outside</span></div>
</div>
<p>Apple's advice is to run First Aid <strong>on each volume first, then on the container, and on the device last</strong>. For the disk the system runs from, start in macOS Recovery before repairing. If it says that the disk is about to fail, stop repairing, back up and replace it.</p>
<pre><code class="language-bash">diskutil info / | grep -E 'File System Personality|SMART Status|Volume Read-Only'</code></pre>
<div class="out">   File System Personality:   APFS
   SMART Status:              Verified
   Volume Read-Only:          Yes (read-only mount flag set)</div>
<p><code>Verified</code> means the disk itself reports that it is fine. <code>Read-Only: Yes</code> is no fault: for several versions now, the system volume of macOS is locked, and your data lives on another volume.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the Erase button is right next to First Aid.</strong> One toolbar, one button that checks, one that wipes everything. Before you press anything, read the name of the selected disk on the left, <strong>out loud</strong>. On someone else's machine, let the owner press.</p></div>
<h3>4. System Information: the full inventory</h3>
<p>Hold <code>Option</code>, open the Apple menu, and <strong>About This Mac</strong> turns into <strong>System Information</strong>. The left column is long, but four entries are usually enough:</p>
<ul>
  <li><strong>Power</strong>: charge cycles and the battery's condition.</li>
  <li><strong>USB / Thunderbolt</strong>: does the device you just plugged in <strong>appear here</strong>? If not, it is the cable, the port or the device, not the software.</li>
  <li><strong>Graphics/Displays</strong>: which resolution the external monitor is using.</li>
  <li><strong>Installations</strong>: what was installed, and when. This answers "since which day".</li>
</ul>
<p>The matching command is <code>system_profiler</code>, with exactly these entries:</p>
<pre><code class="language-bash">system_profiler -listDataTypes | tail -n +2 | wc -l</code></pre>
<div class="out">      51</div>
<p>51 types of data. Ask only for the one you need: the whole report takes long and contains serial numbers, so do not post it online. How to use it is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Lesson 21.2</a>.</p>
<h3>5. Wireless Diagnostics: no more guessing</h3>
<p>Hold <code>Option</code>, click the Wi-Fi icon in the menu bar and choose <strong>Open Wireless Diagnostics</strong>. Follow the instructions; in the <strong>Summary</strong> press the info button beside each line for an explanation.</p>
<p>Holding <code>Option</code> gives you one more thing: the menu itself shows signal, noise and channel (we have not opened this one to look). How to read those numbers is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Lesson 21.5</a>.</p>
<p>It creates a compressed file in <code>/var/tmp</code> whose name starts with <code>WirelessDiagnostics</code>. It is meant for a network administrator and contains information about your network. Send it only to the right person, then delete it.</p>
<h3>What to tell the person</h3>
<p>"Your Mac has enough memory, the chart stays green. A video-meeting app keeps it awake, so it ran all night with the lid closed. We quit it completely; look at the battery tomorrow morning." There is proof in that: she will see the result herself.</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>First Aid cannot repair the disk, or SMART no longer says <code>Verified</code>: back up now, and do not run it again and again.</li>
  <li>The Mac restarts by itself with repeated <strong>panic</strong> reports: take it to the maker together with the report.</li>
  <li>The machine carries a company's management profile: leave it to their IT.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🌳</span><div class="lz-nbody"><div class="lz-ntitle">All Processes, Hierarchically</div><div class="lz-nsub">Activity Monitor, View menu: shows who started whom. Useful when a program keeps coming back.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🩺</span><div class="lz-nbody"><div class="lz-ntitle">System Diagnostics</div><div class="lz-nsub">A button in Activity Monitor: collects a large set of reports for Apple. It holds plenty of private information.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔍</span><div class="lz-nbody"><div class="lz-ntitle">Filters in Console</div><div class="lz-nsub">Type the app's name, press Enter, change the filter type to Process. Filters can be saved.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📡</span><div class="lz-nbody"><div class="lz-ntitle"><code>wdutil</code></div><div class="lz-nsub">The command version for Wi-Fi, needs <code>sudo</code>.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Activity Monitor shows 180% CPU. Is that an error?"<br><em>Sample:</em> "No. It counts per core, so it is almost two cores. I compare it with the number of cores before calling it a lot."<br><em>Follow-up:</em> "How does Task Manager on Windows count?"</li>
  <li><strong>Intermediate:</strong> "A Mac loses its battery overnight with the lid closed. Where do you start?"<br><em>Sample:</em> "The Energy tab, Preventing Sleep, and <code>pmset -g assertions</code>. Then the wake history in <code>pmset -g log</code>."<br><em>Follow-up:</em> "Nothing keeps it awake and it still drains. Now what?"</li>
  <li><strong>Hard:</strong> "An app freezes for ten seconds now and then. How do you catch it?"<br><em>Sample:</em> "While it is frozen I run <code>sample</code> on that process for a few seconds and read the function at the bottom of the stack to see what it waits for."<br><em>Follow-up:</em> "The user is far away and nobody can type in time. What then?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Window</th><th>Command</th></tr></thead><tbody>
<tr><td>Who uses the CPU</td><td>Activity Monitor, CPU</td><td><code>top -l 2 -n 3 -o cpu</code></td></tr>
<tr><td>Is memory short</td><td>Activity Monitor, Memory</td><td><code>memory_pressure -Q</code></td></tr>
<tr><td>Who keeps it awake</td><td>Activity Monitor, Energy</td><td><code>pmset -g assertions</code></td></tr>
<tr><td>What a frozen app waits for</td><td>Sample Process</td><td><code>/usr/bin/sample &lt;PID&gt; 3</code></td></tr>
<tr><td>Crash reports</td><td>Console, Crash Reports</td><td><code>ls ~/Library/Logs/DiagnosticReports</code></td></tr>
<tr><td>Check the disk</td><td>Disk Utility, First Aid</td><td><code>diskutil verifyVolume /</code></td></tr>
<tr><td>What is inside</td><td>System Information</td><td><code>system_profiler &lt;type&gt;</code></td></tr>
<tr><td>Examine Wi-Fi</td><td>Wireless Diagnostics</td><td><code>sudo wdutil info</code></td></tr>
</tbody></table>
<p>The two commands below were not run while writing: the first makes the machine pause for a while, the second needs an administrator password.</p>
<pre><code class="language-bash">diskutil verifyVolume /      # like First Aid, but checks only, repairs nothing
sudo wdutil info             # the state of the Wi-Fi link</code></pre>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> a Mac and an administrator account. No Erase, no Force Quit.</p>
<ol>
  <li>Activity Monitor: write down the colour of Memory Pressure and the three apps on top of the Memory column.</li>
  <li>Energy tab: does any app say Yes under Preventing Sleep? Compare with <code>pmset -g assertions</code>.</li>
  <li>Console, Crash Reports: which app crashed last, and when?</li>
  <li>Disk Utility: switch on Show All Devices and draw the three layers of your own disk.</li>
  <li>System Information, Installations: what was installed most recently?</li>
</ol>
<p><strong>Done when:</strong> you can answer "is anything strange with my Mac" with three things you saw, not with a feeling.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Swap used is 17 GB, Memory Pressure is green. What do you tell the owner?<br>A. Buy a Mac with more memory<br>B. It is fine right now; it was tight at some point<br>C. The disk is failing<br>D. Delete the swap files by hand to free the space</li>
  <li>An app uses 200% CPU in Activity Monitor. What does it mean?<br>A. Two cores fully used<br>B. A measuring error<br>C. Twice the speed the CPU is allowed to reach<br>D. The whole machine is full</li>
  <li>In which order does Apple recommend running First Aid?<br>A. Device, container, volumes<br>B. Only the device<br>C. Any order, it repairs the same thing each time<br>D. Volumes, container, device</li>
  <li>A USB disk does not show up in System Information. What is the most likely area?<br>A. A folder permission<br>B. The Finder sidebar settings<br>C. The cable, the port or the device<br>D. The format of the volume, which macOS cannot write to</li>
  <li>When should you press Start in Console?<br>A. Always, so nothing is missed<br>B. Just before repeating the fault, then stop<br>C. Only after erasing old reports<br>D. Before opening Crash Reports, otherwise the list stays empty</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Memory Pressure</span><span class="v">how tight memory really is right now: green, yellow, red</span></div>
  <div class="kv"><span class="k">Swap</span><span class="v">disk space used as extra memory</span></div>
  <div class="kv"><span class="k">Sample</span><span class="v">many quick snapshots of which function a program is in</span></div>
  <div class="kv"><span class="k">Volume, container</span><span class="v">the area that holds files, and the shared box that gives it space</span></div>
  <div class="kv"><span class="k">First Aid</span><span class="v">checks and repairs the structure of a disk; does not bring back deleted files</span></div>
  <div class="kv"><span class="k">Preventing Sleep</span><span class="v">an app is asking the machine to stay awake</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Swap remembers the past. Pressure describes the present.</li>
  <li><strong>A.</strong> macOS counts per core. Compare with the number of cores.</li>
  <li><strong>D.</strong> From the inside out: volumes first, the device last.</li>
  <li><strong>C.</strong> A wrong format would still show the device. Not appearing at all points to hardware.</li>
  <li><strong>B.</strong> Live logs slow the machine and bury you in lines. Reports exist without it.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Activity Monitor: watch the colour of Memory Pressure, not Memory Used or swap.</li>
  <li>Battery empty in the morning: Energy tab, Preventing Sleep.</li>
  <li>Console: begin with Crash Reports, press Start only when you are about to repeat the fault.</li>
  <li>First Aid: volume, container, then device. Beware of Erase next to it.</li>
  <li>A device that does not appear in System Information is a hardware or cable fault.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5, Linux with a screen, and what servers use instead</a>.</p>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Apple: memory in Activity Monitor</span><span class="lc-sub">what each number in the Memory tab means</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/console/log-messages-cnsl1012/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apple: log messages in Console</span><span class="lc-sub">the meaning of the coloured dots</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/disk-utility/repair-a-storage-device-dskutl1040/mac" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Apple: repair a disk with Disk Utility</span><span class="lc-sub">the order for First Aid</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/mac-help/use-wireless-diagnostics-to-fix-wi-fi-issues-mchlf4de377f/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Apple: Wireless Diagnostics</span><span class="lc-sub">how to open it, and its report file</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.4 · Công cụ có sẵn trên máy</span>
<h2>macOS: năm công cụ nằm im trong thư mục Tiện ích</h2>
<p class="lead">"Mac mà cũng treo à?" Có chứ. Khác ở chỗ macOS giấu đồ nghề rất kỹ: năm ứng dụng nằm trong thư mục Tiện ích, đa số người dùng Mac nhiều năm chưa mở lần nào. Bài này mở từng cái, làm một việc thật với nó, và chỉ ra lệnh cho cùng kết quả.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Đọc Activity Monitor theo <strong>màu</strong>, không theo con số to nhất.</li>
  <li>Tìm ra ứng dụng nào không cho máy ngủ, làm hao pin qua đêm.</li>
  <li>Lấy báo cáo văng ứng dụng trong Console.</li>
  <li>Chạy First Aid đúng thứ tự, và biết khi nào không nên chạy.</li>
  <li>Dùng Wireless Diagnostics thay vì đoán.</li>
</ul>
</div>
<p><strong>Chỗ nào đã thấy, chỗ nào chưa.</strong> Tên thẻ và nút theo hướng dẫn của Apple cho macOS 27, một phần được đối chiếu với tệp ngôn ngữ của ứng dụng trên máy. Bọn mình không chụp màn hình. Mọi khối có kết quả đều chạy thật.</p>
<table><thead><tr><th>Ứng dụng</th><th>Để làm gì</th><th>Nhìn gì trước</th></tr></thead><tbody>
<tr><td>Activity Monitor</td><td>ai dùng CPU, RAM, pin, ổ, mạng</td><td>biểu đồ <strong>Memory Pressure</strong> ở đáy thẻ Memory</td></tr>
<tr><td>Console</td><td>nhật ký và báo cáo văng</td><td>mục <strong>Crash Reports</strong> ở cột trái</td></tr>
<tr><td>Disk Utility</td><td>ổ đĩa và phân vùng</td><td><strong>View → Show All Devices</strong></td></tr>
<tr><td>System Information</td><td>máy có những gì bên trong</td><td>mục nào ở cột trái liên quan tới lời than</td></tr>
<tr><td>Wireless Diagnostics</td><td>chẩn đoán Wi-Fi</td><td>bảng Summary ở cuối</td></tr>
</tbody></table>
<p>Mở bằng <code>Cmd + Space</code> rồi gõ tên, hoặc bằng lệnh (khối này mở cửa sổ nên bọn mình không chạy lúc soạn):</p>
<pre><code class="language-bash">open -a "Activity Monitor"
open -a Console
open -a "Disk Utility"
open -a "System Information"
open -a "Wireless Diagnostics"</code></pre>
<h3>1. Activity Monitor: đọc màu trước</h3>
<p>Thẻ <strong>CPU</strong>: bấm cột <strong>% CPU</strong> để xếp. Con số tính theo <strong>một nhân</strong>, nên 200% là hai nhân, không phải lỗi. Mặc định bảng chỉ có tiến trình của bạn; <strong>View → All Processes</strong> để thấy hết.</p>
<p>Lệnh cho cùng danh sách. <code>top</code> cần đo hai lần, lần đầu chỉ là số dồn từ lúc bật máy:</p>
<pre><code class="language-bash">top -l 2 -n 3 -o cpu -stats pid,cpu,mem,state | tail -4      # lần đo thứ hai mới đúng</code></pre>
<div class="out">PID    %CPU MEM    STATE   
9100   57.7 89M-   running 
62335  16.7 1989M+ running 
742    12.5 42M    sleeping</div>
<p>Thẻ <strong>Memory</strong>: bỏ qua ô "Memory Used". macOS cố tình dùng hết RAM làm bộ đệm. Nhìn biểu đồ <strong>Memory Pressure</strong>: xanh là đủ, vàng là bắt đầu chật, đỏ là thiếu thật.</p>
<pre><code class="language-bash">memory_pressure -Q | tail -1
sysctl -n vm.swapusage | sed 's/  */ /g'</code></pre>
<div class="out">System-wide memory free percentage: 76%
total = 18432.00M used = 17050.25M free = 1381.75M (encrypted)</div>
<p>Hai dòng này nhìn như cãi nhau: còn trống 76%, mà tệp hoán đổi đã dùng 17 GB. Cả hai đều đúng. Máy này bật nhiều ngày, macOS đã đẩy những thứ lâu không đụng tới ra ổ. <strong>Lúc này</strong> nó không thiếu RAM.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy swap lớn là kết luận thiếu RAM.</strong> Swap kể chuyện <strong>đã từng</strong> chật, có khi từ ba hôm trước. Áp lực bộ nhớ mới nói chuyện <strong>bây giờ</strong>. Khuyên người ta mua máy nhiều RAM hơn chỉ vì một con số cũ là lời khuyên đắt tiền.</p></div>
<p>Thẻ <strong>Energy</strong> trả lời câu "gập máy qua đêm mà sáng ra hết pin". Xem cột <strong>Preventing Sleep</strong>: chữ Yes là thủ phạm. Bằng lệnh:</p>
<pre><code class="language-bash">caffeinate -t 5 &amp;      # một chương trình xin máy đừng ngủ
sleep 1; pmset -g assertions | grep "pid $!(" | cut -c1-82</code></pre>
<div class="out">   pid 52337(caffeinate): [0x000a09a00001a4b9] 00:00:01 PreventUserIdleSystemSleep</div>
<p><code>PreventUserIdleSystemSleep</code> nghĩa là chương trình này xin máy đừng ngủ. Ở đây là <code>caffeinate</code> do bọn mình tự chạy năm giây.</p>
<p><strong>Dừng một ứng dụng.</strong> Ứng dụng đang đơ hiện màu đỏ kèm "(Not Responding)". Chọn nó, bấm nút dừng ở góc trên. <strong>Quit</strong> thì lịch sự, có việc chưa lưu thì nó không thoát. <strong>Force Quit</strong> thì thoát ngay, có thể mất dữ liệu.</p>
<p>Trước khi Force Quit một ứng dụng đơ, thử <strong>Sample Process</strong>: trong ba giây nó ghi lại chương trình đang làm gì. Bản dòng lệnh:</p>
<pre><code class="language-bash">sleep 60 &amp;      # một chương trình đang chờ
/usr/bin/sample $! 1 -file mau.txt &gt; /dev/null 2&gt;&amp;1
grep -m1 -A5 'Call graph' mau.txt | sed 's/ *&#92;[0x.*//'</code></pre>
<div class="out">Call graph:
    880 Thread_210454933   DispatchQueue_1: com.apple.main-thread  (serial)
      880 start  (in dyld) + 6652
        880 ???  (in sleep)  load address 0x100d78000 + 0x740
          880 nanosleep  (in libsystem_c.dylib) + 220
            880 __semwait_signal  (in libsystem_kernel.dylib) + 8</div>
<p>Đọc dòng <strong>cuối cùng</strong>: <code>nanosleep</code>, tức là chương trình đang ngồi đợi. 880 trên 880 lần chụp đều ở đó. Với một ứng dụng đơ thật, dòng cuối thường lộ ra nó đang chờ đọc ổ, chờ mạng, hay quay vòng.</p>
<h3>2. Console: hai nửa rất khác nhau</h3>
<p>Nửa trên cột trái là <strong>Devices</strong>: dòng nhật ký chạy trực tiếp. Bấm <strong>Start</strong> thì chữ chạy như thác. Apple ghi rõ là việc này làm chậm máy, nên bấm Start, làm lại lỗi, rồi <strong>dừng ngay</strong>. Chấm đỏ là fault, chấm vàng là error.</p>
<p>Nửa dưới là <strong>Reports</strong>, và nửa này dễ dùng hơn nhiều: mỗi lần một ứng dụng văng là một tệp có sẵn.</p>
<ol>
  <li>Chọn <strong>Crash Reports</strong>.</li>
  <li>Bấm cột ngày để đưa mới nhất lên đầu.</li>
  <li>Tìm tên ứng dụng. Đọc ba dòng: <code>Exception Type</code>, <code>Termination Reason</code>, và dòng đầu của luồng bị văng.</li>
</ol>
<p>Đếm bằng lệnh:</p>
<pre><code class="language-bash">ls /Users/$(id -un)/Library/Logs/DiagnosticReports /Library/Logs/DiagnosticReports | sed -n 's/.*&#92;.//p' | sort | uniq -c | grep -E 'ips|diag|spin|panic'</code></pre>
<div class="out">  58 diag
 288 ips</div>
<p><code>.ips</code> là báo cáo văng và báo cáo hệ thống, <code>.diag</code> là báo cáo ứng dụng dùng quá nhiều tài nguyên. 288 nghe nhiều nhưng máy nào dùng lâu cũng vậy. Điều đáng hỏi là <strong>cùng một tên</strong> có lặp đi lặp lại không. Cách đọc nội dung ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a>, còn bộ lọc trực tiếp của Console ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-6-2-console-app">Log A đến Z, 6.2</a>.</p>
<p>Console đòi tài khoản quản trị. Báo cáo có thể chứa tên người dùng và đường dẫn tệp: đọc qua trước khi gửi ai.</p>
<h3>3. Disk Utility: First Aid từ trong ra ngoài</h3>
<p>Bấm <strong>View → Show All Devices</strong> trước, nếu không bạn chỉ thấy một nửa. Cột trái có ba tầng:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Volume</span><span class="lz-v">nơi chứa tệp, ví dụ "Macintosh HD"</span></div>
  <div class="lz-layer"><span class="lz-k">Container</span><span class="lz-v">thùng chung chia chỗ cho các volume</span></div>
  <div class="lz-layer"><span class="lz-k">Thiết bị</span><span class="lz-v">ổ thật, nằm ngoài cùng</span></div>
</div>
<p>Apple dặn chạy First Aid <strong>từng volume trước, rồi container, cuối cùng là thiết bị</strong>. Ổ đang chạy hệ thống thì khởi động vào macOS Recovery rồi mới sửa. Nếu nó báo ổ sắp hỏng thì ngừng sửa, sao lưu và thay ổ.</p>
<pre><code class="language-bash">diskutil info / | grep -E 'File System Personality|SMART Status|Volume Read-Only'</code></pre>
<div class="out">   File System Personality:   APFS
   SMART Status:              Verified
   Volume Read-Only:          Yes (read-only mount flag set)</div>
<p><code>Verified</code> là ổ tự báo ổn. <code>Read-Only: Yes</code> không phải lỗi: từ nhiều đời nay volume hệ thống của macOS được khoá chỉ đọc, dữ liệu của bạn nằm ở volume khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nút Erase nằm ngay cạnh First Aid.</strong> Cùng một thanh công cụ, một nút kiểm tra, một nút xoá sạch. Trước khi bấm bất cứ thứ gì, đọc tên ổ đang được chọn ở cột trái, <strong>đọc thành tiếng</strong>. Khi khám máy hộ, để chính chủ máy bấm.</p></div>
<h3>4. System Information: bản kê khai đầy đủ</h3>
<p>Giữ phím <code>Option</code>, mở menu Apple, mục <strong>About This Mac</strong> biến thành <strong>System Information</strong>. Cột trái dài, nhưng thường chỉ cần bốn mục:</p>
<ul>
  <li><strong>Power</strong>: số chu kỳ sạc và tình trạng pin.</li>
  <li><strong>USB / Thunderbolt</strong>: thiết bị vừa cắm <strong>có hiện ở đây không</strong>. Không hiện là lỗi dây, cổng hay thiết bị, không phải lỗi phần mềm.</li>
  <li><strong>Graphics/Displays</strong>: màn hình ngoài đang chạy độ phân giải bao nhiêu.</li>
  <li><strong>Installations</strong>: đã cài gì, hôm nào. Đây là chỗ trả lời "từ hôm nào bắt đầu hỏng".</li>
</ul>
<p>Lệnh tương ứng là <code>system_profiler</code>, có đúng bằng ấy mục:</p>
<pre><code class="language-bash">system_profiler -listDataTypes | tail -n +2 | wc -l</code></pre>
<div class="out">      51</div>
<p>51 loại dữ liệu. Chỉ hỏi đúng loại cần, vì chạy hết thì rất lâu và kết quả có số sê-ri: đừng đăng lên mạng. Cách dùng ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Bài 21.2</a>.</p>
<h3>5. Wireless Diagnostics: đỡ phải đoán</h3>
<p>Giữ <code>Option</code> rồi bấm biểu tượng Wi-Fi trên thanh menu, chọn <strong>Open Wireless Diagnostics</strong>. Làm theo hướng dẫn, đến bảng <strong>Summary</strong> thì bấm nút thông tin cạnh từng dòng để đọc giải thích.</p>
<p>Bấm <code>Option</code> như vậy còn được thêm một thứ: menu hiện thẳng cường độ sóng, nhiễu, kênh (chỗ này bọn mình chưa tự mở để nhìn). Cách đọc mấy con số đó ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Bài 21.5</a>.</p>
<p>Nó tạo một tệp nén trong <code>/var/tmp</code>, tên bắt đầu bằng <code>WirelessDiagnostics</code>. Tệp này dành cho người quản trị mạng và chứa thông tin mạng của bạn. Chỉ gửi cho đúng người, xong thì xoá.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Máy chị đủ RAM, biểu đồ vẫn xanh. Có một ứng dụng họp trực tuyến không cho máy ngủ, nên gập lại mà nó vẫn chạy tới sáng. Em với chị thoát hẳn nó, tối nay thử lại xem pin còn bao nhiêu." Có kiểm chứng: sáng mai chị ấy tự thấy kết quả.</p>
<h3>Khi nào dừng và đưa người khác</h3>
<ul>
  <li>First Aid báo không sửa được, hoặc SMART không còn <code>Verified</code>: sao lưu ngay, đừng chạy lại nhiều lần.</li>
  <li>Máy tự khởi động lại kèm báo cáo <strong>panic</strong> lặp lại: mang tới hãng cùng tệp báo cáo.</li>
  <li>Máy có hồ sơ quản lý của công ty: để IT của họ xử lý.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🌳</span><div class="lz-nbody"><div class="lz-ntitle">All Processes, Hierarchically</div><div class="lz-nsub">Activity Monitor, menu View: thấy ai sinh ra ai. Hợp khi một chương trình cứ tắt lại tự mọc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🩺</span><div class="lz-nbody"><div class="lz-ntitle">System Diagnostics</div><div class="lz-nsub">Nút trên thanh Activity Monitor: gom một bộ báo cáo lớn cho Apple. Chứa nhiều thông tin riêng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔍</span><div class="lz-nbody"><div class="lz-ntitle">Lọc trong Console</div><div class="lz-nsub">Gõ tên ứng dụng, Enter, rồi đổi loại lọc thành Process. Lưu lại được bộ lọc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📡</span><div class="lz-nbody"><div class="lz-ntitle"><code>wdutil</code></div><div class="lz-nsub">Bản dòng lệnh cho Wi-Fi, cần <code>sudo</code>.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Activity Monitor báo 180% CPU. Có lỗi không?"<br><em>Mẫu:</em> "Không. Số đó tính theo một nhân, 180% là gần hai nhân. Em so với tổng số nhân của máy rồi mới nói là nhiều."<br><em>Đào sâu:</em> "Task Manager của Windows tính khác thế nào?"</li>
  <li><strong>Trung bình:</strong> "Mac hết pin qua đêm dù đã gập. Em tìm từ đâu?"<br><em>Mẫu:</em> "Thẻ Energy, cột Preventing Sleep, và <code>pmset -g assertions</code>. Sau đó xem lịch sử thức dậy bằng <code>pmset -g log</code>."<br><em>Đào sâu:</em> "Không có ai giữ máy thức mà vẫn hao thì sao?"</li>
  <li><strong>Khó:</strong> "Một ứng dụng thỉnh thoảng đơ mười giây rồi tự hết. Làm sao bắt được?"<br><em>Mẫu:</em> "Lúc nó đơ, chạy <code>sample</code> vào đúng tiến trình đó vài giây, đọc hàm ở đáy ngăn xếp để biết nó chờ gì."<br><em>Đào sâu:</em> "Người dùng ở xa, không ai gõ kịp thì làm thế nào?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Cửa sổ</th><th>Lệnh</th></tr></thead><tbody>
<tr><td>Ai ăn CPU</td><td>Activity Monitor, CPU</td><td><code>top -l 2 -n 3 -o cpu</code></td></tr>
<tr><td>Có thiếu RAM không</td><td>Activity Monitor, Memory</td><td><code>memory_pressure -Q</code></td></tr>
<tr><td>Ai không cho máy ngủ</td><td>Activity Monitor, Energy</td><td><code>pmset -g assertions</code></td></tr>
<tr><td>Ứng dụng đơ đang chờ gì</td><td>Sample Process</td><td><code>/usr/bin/sample &lt;PID&gt; 3</code></td></tr>
<tr><td>Báo cáo văng</td><td>Console, Crash Reports</td><td><code>ls ~/Library/Logs/DiagnosticReports</code></td></tr>
<tr><td>Kiểm ổ</td><td>Disk Utility, First Aid</td><td><code>diskutil verifyVolume /</code></td></tr>
<tr><td>Máy có gì</td><td>System Information</td><td><code>system_profiler &lt;loại&gt;</code></td></tr>
<tr><td>Khám Wi-Fi</td><td>Wireless Diagnostics</td><td><code>sudo wdutil info</code></td></tr>
</tbody></table>
<p>Hai lệnh cuối dưới đây chưa chạy lúc soạn: lệnh đầu làm máy khựng lại một lúc, lệnh sau cần mật khẩu quản trị.</p>
<pre><code class="language-bash">diskutil verifyVolume /      # như First Aid nhưng chỉ kiểm, không sửa
sudo wdutil info             # tình trạng Wi-Fi</code></pre>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một máy Mac và tài khoản quản trị. Không bấm Erase, không Force Quit.</p>
<ol>
  <li>Activity Monitor: ghi lại màu Memory Pressure và ba ứng dụng đứng đầu cột Memory.</li>
  <li>Thẻ Energy: có ứng dụng nào ghi Yes ở Preventing Sleep không? So với <code>pmset -g assertions</code>.</li>
  <li>Console, Crash Reports: ứng dụng nào văng gần nhất, hôm nào?</li>
  <li>Disk Utility: bật Show All Devices, vẽ lại ba tầng của ổ trong máy bạn.</li>
  <li>System Information, mục Installations: thứ gì được cài gần đây nhất?</li>
</ol>
<p><strong>Đạt khi:</strong> bạn trả lời được câu "máy em có gì lạ không" bằng ba điều nhìn thấy, không phải bằng cảm giác.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Swap đã dùng 17 GB, Memory Pressure màu xanh. Bạn nói gì với chủ máy?<br>A. Mua máy nhiều RAM hơn<br>B. Lúc này ổn; trước đó có lúc từng chật<br>C. Ổ đĩa sắp hỏng<br>D. Xoá tay các tệp swap để lấy lại chỗ</li>
  <li>Một ứng dụng dùng 200% CPU trong Activity Monitor. Nghĩa là gì?<br>A. Dùng trọn hai nhân<br>B. Đo sai<br>C. Gấp đôi tốc độ CPU được phép chạy<br>D. Cả máy đã đầy</li>
  <li>Apple khuyên chạy First Aid theo thứ tự nào?<br>A. Thiết bị, container, volume<br>B. Chỉ thiết bị<br>C. Thứ tự nào cũng được, lần nào cũng sửa như nhau<br>D. Volume, container, thiết bị</li>
  <li>Ổ USB không hiện trong System Information. Khả năng cao lỗi nằm ở đâu?<br>A. Quyền của thư mục<br>B. Cài đặt thanh bên của Finder<br>C. Dây, cổng hoặc chính thiết bị<br>D. Định dạng của volume mà macOS không ghi được</li>
  <li>Khi nào nên bấm Start trong Console?<br>A. Luôn bật, để không bỏ sót<br>B. Ngay trước khi làm lại lỗi, rồi dừng<br>C. Chỉ sau khi xoá báo cáo cũ<br>D. Trước khi mở Crash Reports, nếu không danh sách sẽ trống</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Memory Pressure</span><span class="v">mức chật thật sự của bộ nhớ lúc này: xanh, vàng, đỏ</span></div>
  <div class="kv"><span class="k">Swap</span><span class="v">phần ổ đĩa dùng tạm làm RAM</span></div>
  <div class="kv"><span class="k">Sample</span><span class="v">chụp nhanh nhiều lần xem chương trình đang ở hàm nào</span></div>
  <div class="kv"><span class="k">Volume, container</span><span class="v">vùng chứa tệp, và thùng chung chia chỗ cho các vùng ấy</span></div>
  <div class="kv"><span class="k">First Aid</span><span class="v">kiểm tra và sửa cấu trúc của ổ, không cứu tệp đã xoá</span></div>
  <div class="kv"><span class="k">Preventing Sleep</span><span class="v">ứng dụng đang xin máy đừng ngủ</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Swap kể chuyện đã qua. Áp lực bộ nhớ nói chuyện hiện tại.</li>
  <li><strong>A.</strong> macOS tính theo từng nhân. So với tổng số nhân rồi mới kết luận.</li>
  <li><strong>D.</strong> Từ trong ra ngoài: volume trước, thiết bị sau cùng.</li>
  <li><strong>C.</strong> Sai định dạng thì thiết bị vẫn hiện. Không hiện gì cả là chuyện phần cứng.</li>
  <li><strong>B.</strong> Nhật ký trực tiếp làm chậm máy và chôn bạn trong chữ. Báo cáo văng thì có sẵn, không cần bấm.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Activity Monitor: nhìn màu Memory Pressure, đừng nhìn Memory Used hay swap.</li>
  <li>Hao pin qua đêm: thẻ Energy, cột Preventing Sleep.</li>
  <li>Console: bắt đầu từ Crash Reports, chỉ bấm Start khi sắp làm lại lỗi.</li>
  <li>First Aid: volume, container, rồi thiết bị. Coi chừng nút Erase ở cạnh.</li>
  <li>Thiết bị cắm vào không hiện trong System Information là lỗi phần cứng hoặc dây.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5, Linux có màn hình, và máy chủ thì dùng gì thay</a>.</p>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Apple: xem bộ nhớ trong Activity Monitor</span><span class="lc-sub">giải thích từng con số ở thẻ Memory</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/console/log-messages-cnsl1012/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apple: đọc nhật ký trong Console</span><span class="lc-sub">ý nghĩa từng màu chấm</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/disk-utility/repair-a-storage-device-dskutl1040/mac" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Apple: sửa ổ bằng Disk Utility</span><span class="lc-sub">thứ tự chạy First Aid</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/mac-help/use-wireless-diagnostics-to-fix-wi-fi-issues-mchlf4de377f/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Apple: Wireless Diagnostics</span><span class="lc-sub">cách mở và tệp báo cáo</span></span>
</a>
</div>
`,
};
