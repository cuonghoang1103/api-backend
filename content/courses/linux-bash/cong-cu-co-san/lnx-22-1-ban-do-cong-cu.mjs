export default {
  title: "22.1 — A map of built-in tools: what to open for what|||22.1 — Bản đồ công cụ: cần xem gì thì mở gì",
  slug: "lnx-22-1-ban-do-cong-cu",
  type: 'LESSON',
  isFreePreview: true,
  description: "Từ câu hỏi tới công cụ có sẵn trên Windows, macOS và Linux; mở bằng tên lệnh; khi nào dùng cửa sổ, khi nào dùng lệnh.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.1 · The tools already on your machine</span>
<h2>A map of tools: what to open for what you need to know</h2>
<p class="lead">"You study IT, open that panel and look at my computer!" Which panel? Windows alone has at least ten, one for each kind of question, and many people know exactly one after ten years. Chapter 21 taught you to type commands. This chapter teaches the rest: the <strong>windows that are already there</strong> on all three systems, how to open them with two seconds of typing, which column to read first, and which command gives the same result.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Go from a question ("who uses the CPU", "why did it switch off") to the right tool on each system.</li>
  <li>Open every tool by its command name, whatever language the machine uses.</li>
  <li>Know when a window is better and when a command is better.</li>
</ul>
</div>
<p>How this chapter was checked: app names and command names on macOS and Fedora come from real machines running macOS 27 and Fedora 44 KDE. Menu names inside the apps come from the makers' documentation. Where we have <strong>not seen it on screen ourselves</strong>, the text says "according to the documentation".</p>
<h3>Which question, which tool</h3>
<table><thead><tr><th>You need to know</th><th>Windows 11</th><th>macOS</th><th>Linux with a desktop (KDE / GNOME)</th></tr></thead><tbody>
<tr><td>Who uses CPU and memory</td><td>Task Manager</td><td>Activity Monitor</td><td>System Monitor / System Monitor</td></tr>
<tr><td>Who keeps the disk busy</td><td>Resource Monitor</td><td>Activity Monitor, Disk tab</td><td>System Monitor / System Monitor</td></tr>
<tr><td>Since which day it is unstable</td><td>Reliability Monitor</td><td>Console, the reports</td><td>the journal / Logs</td></tr>
<tr><td>The exact error line</td><td>Event Viewer</td><td>Console</td><td>the journal / Logs</td></tr>
<tr><td>Is a service running</td><td>Services</td><td>no window of its own</td><td>not included, use <code>systemctl</code></td></tr>
<tr><td>Devices and drivers</td><td>Device Manager</td><td>System Information</td><td>Info Center / Settings</td></tr>
<tr><td>Disks and partitions</td><td>Disk Management</td><td>Disk Utility</td><td>Partition Manager / Disks</td></tr>
<tr><td>What takes up space</td><td>Settings, Storage</td><td>System Settings, Storage</td><td>Filelight / Disk Usage Analyzer</td></tr>
<tr><td>Scheduled jobs</td><td>Task Scheduler</td><td>no window of its own</td><td>not included, use <code>systemctl list-timers</code></td></tr>
<tr><td>Wi-Fi signal</td><td>no dedicated tool</td><td>Wireless Diagnostics</td><td>not included, use <code>nmcli</code></td></tr>
<tr><td>Antivirus, firewall</td><td>Windows Security</td><td>System Settings, Privacy &amp; Security</td><td>depends on the distribution</td></tr>
</tbody></table>
<p>The "no window" entries tell you something: the commands of Chapter 21 were not wasted.</p>
<h3>Open by name instead of hunting through menus</h3>
<p>Menus move with every version; command names hardly ever change. A Vietnamese Windows calls Task Manager something else entirely, but every machine understands <code>taskmgr</code>.</p>
<p><strong>Windows:</strong> press <code>Win + R</code>, type one of these names, Enter. Typing them in PowerShell works too:</p>
<pre><code class="language-powershell">taskmgr                # Task Manager
resmon                 # Resource Monitor
perfmon /rel           # Reliability Monitor
eventvwr.msc           # Event Viewer
services.msc           # Services
devmgmt.msc            # Device Manager
diskmgmt.msc           # Disk Management
taskschd.msc           # Task Scheduler
msinfo32               # System Information
start windowsdefender: # Windows Security</code></pre>
<p>This block was not run while writing, because each line opens a window. The names come from Microsoft's documentation. Two shortcuts worth learning: <code>Ctrl + Shift + Esc</code> opens Task Manager directly, and <code>Win + X</code> opens a list that contains Event Viewer, Device Manager and Disk Management.</p>
<p><strong>macOS:</strong> press <code>Cmd + Space</code> and type the first letters. The apps live in two places:</p>
<pre><code class="language-bash">ls /System/Applications/Utilities | grep -E 'Monitor|Console|Disk|Information'
ls /System/Library/CoreServices/Applications | grep Wireless</code></pre>
<div class="out">Activity Monitor.app
Console.app
Disk Utility.app
System Information.app
Wireless Diagnostics.app</div>
<p>From the command line use <code>open -a</code> with the English name, even on a machine set to another language:</p>
<pre><code class="language-bash">open -a 'Activity Monitor'
open -a Console
open -a 'Disk Utility'
open -a 'System Information'
open '/System/Library/CoreServices/Applications/Wireless Diagnostics.app'</code></pre>
<p>Wireless Diagnostics sits in a folder few people open. The official way: hold <code>Option</code> and click the Wi-Fi symbol in the menu bar.</p>
<p><strong>Linux:</strong> every app has a <code>.desktop</code> file with its display name and the command that starts it. Read it and you know:</p>
<pre><code class="language-bash">cd /usr/share/applications
grep -m1 -H '^Name=' org.kde.plasma-systemmonitor.desktop org.kde.kinfocenter.desktop org.kde.filelight.desktop org.kde.partitionmanager.desktop | sed 's/.desktop:Name=/  →  /'
grep '^Exec=' org.kde.plasma-systemmonitor.desktop</code></pre>
<div class="out">org.kde.plasma-systemmonitor  →  System Monitor
org.kde.kinfocenter  →  Info Center
org.kde.filelight  →  Filelight
org.kde.partitionmanager  →  KDE Partition Manager
Exec=plasma-systemmonitor
Exec=plasma-systemmonitor --page-id overview.page
Exec=plasma-systemmonitor --page-id history.page
Exec=plasma-systemmonitor --page-id processes.page
Exec=plasma-systemmonitor --page-id applications.page</div>
<p>The last <code>Exec</code> lines show that KDE's System Monitor can open on a chosen page:</p>
<pre><code class="language-bash">plasma-systemmonitor --page-id processes.page &amp;      # opens straight on the processes page
filelight ~ &amp;                                        # a size map of your home folder
xdg-open .                                           # the current folder, on any Linux with a desktop</code></pre>
<h3>Window or command</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📈</span><div class="lz-nbody"><div class="lz-ntitle">A window wins when</div><div class="lz-nsub">you need to see <strong>how something moves over time</strong>, you do not know yet what you are looking for, or you are showing the owner</div></div></div>
  <div class="lz-node"><span class="lz-badge">⌨️</span><div class="lz-nbody"><div class="lz-ntitle">A command wins when</div><div class="lz-nsub">you repeat it, the machine is far away, you must send the result to someone, or there is no screen</div></div></div>
  <div class="lz-node"><span class="lz-badge">🤝</span><div class="lz-nbody"><div class="lz-ntitle">Use both when</div><div class="lz-nsub">the window suggests a suspect and the command collects exact evidence</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Always remember</div><div class="lz-nsub">windows and commands read <strong>the same source</strong>. Numbers differ mostly because they were taken at different moments or divided differently</div></div></div>
</div>
<p>The two most common questions, answered by commands on a Mac:</p>
<pre><code class="language-bash">df -h /System/Volumes/Data | awk 'NR==2 {print "o da dung", $5}'
ps -Aro pcpu= | head -1 | awk '{print "chuong trinh ban nhat dung", $1 "% cua mot nhan"}'</code></pre>
<div class="out">o da dung 99%
chuong trinh ban nhat dung 145.1% cua mot nhan</div>
<p>("o da dung" is the used part of the disk; the second line is the busiest program, in percent of one core.) The second number can exceed 100%: <code>ps</code> and Activity Monitor count per <strong>core</strong>. Windows Task Manager divides by the <strong>whole machine</strong>. A program that fills exactly one core of an 8-core machine shows 100% on a Mac and about 12.5% on Windows.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — downloading a "PC checker" when the machine already has one.</strong> Search for one and you soon meet advertising pages pushing cleaners, optimisers and boosters. Every question in the table can be answered with what the maker already installed. When you truly need more, <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">Lesson 22.8</a> points to official sources.</p></div>
<h3>The first three minutes with windows</h3>
<p>At someone else's machine, open them in this order:</p>
<ol>
  <li><strong>The monitor</strong> (Task Manager, Activity Monitor, System Monitor). Sort by CPU, then by memory. Leave it open for a minute and see what jumps up.</li>
  <li><strong>Disk space.</strong> Below 10% free explains many strange things.</li>
  <li><strong>Where trouble is recorded</strong> (Reliability Monitor, Console, the journal). Find the day it all began.</li>
</ol>
<p>So far no button with the word End, Delete, Erase, Repair or Disable has been pressed. The first three minutes are for looking.</p>
<h3>What to tell the person</h3>
<p>"Your computer already has a panel for this, let me open it with you. This column shows who uses the machine most. Next time it feels slow, press these three keys and send me a picture." Teaching one shortcut saves you half of the phone calls.</p>
<h3>When to stop and use another way</h3>
<ul>
  <li>The window asks for an administrator password that the owner does not have or does not want to give: close it.</li>
  <li>The tool opens empty or says your organisation blocks it: somebody manages this machine, ask them.</li>
  <li>You are about to press a button and do not know what it does: stop and look it up first.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🗂️</span><div class="lz-nbody"><div class="lz-ntitle">Windows Tools</div><div class="lz-nsub">The Control Panel of Windows 11 has a folder named Windows Tools that collects the administrative tools. The list depends on the edition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧩</span><div class="lz-nbody"><div class="lz-ntitle">Computer Management</div><div class="lz-nsub"><code>compmgmt.msc</code> puts Event Viewer, Device Manager, Disk Management, Services and Task Scheduler into one window.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🖧</span><div class="lz-nbody"><div class="lz-ntitle">Looking at another machine</div><div class="lz-nsub">Event Viewer, Services and Computer Management can connect to other machines in the same company domain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📌</span><div class="lz-nbody"><div class="lz-ntitle">Pin it in advance</div><div class="lz-nsub">Put your favourite tool in the taskbar or Dock, so that you can still click it when the machine is struggling.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A user says the computer is slow. What do you open first on Windows?"<br><em>Sample:</em> "Task Manager with Ctrl+Shift+Esc, sorted by CPU, then memory, then disk, to see what is short."<br><em>Follow-up:</em> "What if all three are low?"</li>
  <li><strong>Intermediate:</strong> "When do you choose a command over a window?"<br><em>Sample:</em> "For many machines, for remote machines, or when I need to keep evidence to compare later."<br><em>Follow-up:</em> "And the other way round?"</li>
  <li><strong>Hard:</strong> "Two tools show two different CPU numbers. How do you explain it?"<br><em>Sample:</em> "I check whether each divides by one core or by the whole machine, how long it samples, and whether kernel time is included."<br><em>Follow-up:</em> "Give an example on 8 cores."</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want to open</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>The system monitor</td><td><code>taskmgr</code></td><td><code>open -a 'Activity Monitor'</code></td><td><code>plasma-systemmonitor</code> / <code>gnome-system-monitor</code></td></tr>
<tr><td>The logs</td><td><code>eventvwr.msc</code></td><td><code>open -a Console</code></td><td><code>ksystemlog</code> / <code>gnome-logs</code> (often an extra install)</td></tr>
<tr><td>Disks and partitions</td><td><code>diskmgmt.msc</code></td><td><code>open -a 'Disk Utility'</code></td><td><code>partitionmanager</code> / <code>gnome-disks</code></td></tr>
<tr><td>Machine information</td><td><code>msinfo32</code></td><td><code>open -a 'System Information'</code></td><td><code>kinfocenter</code> / <code>gnome-control-center</code></td></tr>
<tr><td>The current folder</td><td><code>explorer .</code></td><td><code>open .</code></td><td><code>xdg-open .</code></td></tr>
</tbody></table>
<p>The commands that open windows were not run while writing. The GNOME names come from documentation, because the test machine uses KDE.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine. Only open and look; press no button that changes something.</p>
<ol>
  <li>Open five tools of your system <strong>with the keyboard only</strong>. Time yourself.</li>
  <li>For each tool write one sentence: which question does it answer?</li>
  <li>Find the same number in two ways (window and command): how much memory is left. Do they differ, and why?</li>
  <li>Leave the monitor open for a minute. Which program rises to the top that you did not expect?</li>
  <li>Write down the three tools you will open in the first three minutes at someone else's machine.</li>
</ol>
<p><strong>Done when:</strong> you can open any tool in the table in under five seconds.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>A friend's Windows is in Vietnamese and you cannot find "Task Manager" in the menu. What is the surest way?<br>A. Change the system language to English<br>B. Press Win + R and type <code>taskmgr</code><br>C. Download an English version of the tool<br>D. Search every submenu until you see a picture of a chart</li>
  <li>One program fills exactly one core of an 8-core machine. What do Activity Monitor and Task Manager show?<br>A. 100% and 100%<br>B. 12.5% and 12.5%<br>C. 12.5% and 800%<br>D. 100% and about 12.5%</li>
  <li>You must check the same thing on 30 machines and keep the results. Window or command?<br>A. A command, with the output saved<br>B. A window, because it is more accurate<br>C. A window with a screenshot for every machine<br>D. Neither, only a paid tool can do that</li>
  <li>Which tool answers "since which day has this Windows machine been unstable?"<br>A. Disk Management<br>B. Device Manager<br>C. Reliability Monitor<br>D. Resource Monitor, with its live charts of the last minute</li>
  <li>During the first three minutes at someone's machine, what do you avoid?<br>A. Pressing End, Erase, Repair or Disable<br>B. Sorting a list by memory<br>C. Letting the owner watch<br>D. Opening more than one tool in the same session</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Built-in tool</span><span class="v">software installed with the operating system, nothing to download</span></div>
  <div class="kv"><span class="k"><code>.msc</code> file</span><span class="v">one of Windows' administrative consoles, opened by name</span></div>
  <div class="kv"><span class="k"><code>Win + R</code></span><span class="v">the Windows Run box: type a program name to open it</span></div>
  <div class="kv"><span class="k">Spotlight</span><span class="v">the search field of macOS, opened with <code>Cmd + Space</code></span></div>
  <div class="kv"><span class="k"><code>.desktop</code> file</span><span class="v">a text file that describes an app in a Linux menu</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Command names do not follow the display language.</li>
  <li><strong>D.</strong> The Mac counts per core, Windows divides by the whole machine.</li>
  <li><strong>A.</strong> Both read the same source; only the command repeats easily and can be compared.</li>
  <li><strong>C.</strong> It shows failures and installs by day. Resource Monitor only shows what happens now.</li>
  <li><strong>A.</strong> Look first. Those buttons change the machine and may destroy evidence.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Go from the question to the tool, not the other way round.</li>
  <li>Open by command name: fast, and independent of the machine's language.</li>
  <li>Windows for seeing trends, commands for repeating and for evidence.</li>
  <li>CPU percent on a Mac counts one core, on Windows the whole machine.</li>
  <li>For the first three minutes only look; press nothing that repairs.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2, Task Manager and its two siblings</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/system-configuration-tools-in-windows-f8a49657-b038-43b8-82d3-28bea0c5666b" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: system configuration tools</span><span class="lc-sub">how to open each one, with shortcuts and command names</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Activity Monitor User Guide</span><span class="lc-sub">choose your macOS version at the top of the page</span></span>
</a>
<a class="link-card" href="https://apps.kde.org/plasma-systemmonitor/" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">KDE: System Monitor</span><span class="lc-sub">and KDE's other system apps</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.1 · Công cụ có sẵn trên máy</span>
<h2>Bản đồ công cụ: cần xem gì thì mở gì</h2>
<p class="lead">"Em học IT mà, mở cái bảng xem máy giùm chị!" Cái bảng nào? Windows có ít nhất mười cái, mỗi cái cho một chuyện, và nhiều người dùng máy mười năm chỉ biết đúng một. Chương 21 dạy bạn gõ lệnh. Chương này dạy phần còn lại: những <strong>cửa sổ có sẵn</strong> trên cả ba hệ, mở bằng hai giây gõ phím, nhìn cột nào trước, và lệnh nào cho ra cùng kết quả.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Từ một câu hỏi ("ai ăn CPU", "sao tự tắt") chọn đúng công cụ trên từng hệ.</li>
  <li>Mở mọi công cụ bằng tên lệnh, không phụ thuộc máy để tiếng Anh hay tiếng Việt.</li>
  <li>Biết lúc nào nên dùng cửa sổ, lúc nào nên dùng lệnh.</li>
</ul>
</div>
<p>Cách kiểm của chương này: tên ứng dụng và tên lệnh trên macOS và Fedora lấy từ chính máy đang chạy macOS 27 và Fedora 44 KDE. Tên menu bên trong lấy từ tài liệu của hãng. Chỗ nào bọn mình <strong>chưa tự mắt thấy</strong> trên màn hình thì ghi "theo tài liệu".</p>
<h3>Câu hỏi nào, công cụ nào</h3>
<table><thead><tr><th>Cần biết</th><th>Windows 11</th><th>macOS</th><th>Linux có màn hình (KDE / GNOME)</th></tr></thead><tbody>
<tr><td>Ai đang ăn CPU, RAM</td><td>Task Manager</td><td>Activity Monitor</td><td>System Monitor / System Monitor</td></tr>
<tr><td>Ổ đĩa đang bận vì ai</td><td>Resource Monitor</td><td>Activity Monitor, thẻ Disk</td><td>System Monitor / System Monitor</td></tr>
<tr><td>Máy bất ổn từ hôm nào</td><td>Reliability Monitor</td><td>Console, mục báo cáo</td><td>nhật ký / Logs</td></tr>
<tr><td>Dòng lỗi cụ thể</td><td>Event Viewer</td><td>Console</td><td>nhật ký / Logs</td></tr>
<tr><td>Dịch vụ chạy hay dừng</td><td>Services</td><td>không có cửa sổ riêng</td><td>không có sẵn, dùng <code>systemctl</code></td></tr>
<tr><td>Thiết bị, driver</td><td>Device Manager</td><td>System Information</td><td>Info Center / Settings</td></tr>
<tr><td>Ổ và phân vùng</td><td>Disk Management</td><td>Disk Utility</td><td>Partition Manager / Disks</td></tr>
<tr><td>Thứ gì chiếm chỗ</td><td>Settings, mục Storage</td><td>System Settings, mục Storage</td><td>Filelight / Disk Usage Analyzer</td></tr>
<tr><td>Việc hẹn giờ</td><td>Task Scheduler</td><td>không có cửa sổ riêng</td><td>không có sẵn, dùng <code>systemctl list-timers</code></td></tr>
<tr><td>Sóng Wi-Fi</td><td>không có công cụ riêng</td><td>Wireless Diagnostics</td><td>không có sẵn, dùng <code>nmcli</code></td></tr>
<tr><td>Diệt virus, tường lửa</td><td>Windows Security</td><td>System Settings, Privacy &amp; Security</td><td>tuỳ bản phân phối</td></tr>
</tbody></table>
<p>Hai chỗ "không có cửa sổ" nói lên một điều: học lệnh ở Chương 21 không hề thừa.</p>
<h3>Mở bằng tên, đừng mò menu</h3>
<p>Menu đổi chỗ theo từng bản, tên lệnh thì gần như không đổi. Windows tiếng Việt gọi Task Manager là "Trình quản lý Tác vụ", nhưng gõ <code>taskmgr</code> thì máy nào cũng hiểu.</p>
<p><strong>Windows:</strong> bấm <code>Win + R</code>, gõ một trong các tên này, Enter. Gõ trong PowerShell cũng được:</p>
<pre><code class="language-powershell">taskmgr                # Task Manager
resmon                 # Resource Monitor
perfmon /rel           # Reliability Monitor
eventvwr.msc           # Event Viewer
services.msc           # Services
devmgmt.msc            # Device Manager
diskmgmt.msc           # Disk Management
taskschd.msc           # Task Scheduler
msinfo32               # System Information
start windowsdefender: # Windows Security</code></pre>
<p>Khối này chưa chạy lúc soạn bài, vì mỗi dòng mở một cửa sổ. Tên lấy từ tài liệu Microsoft. Hai phím tắt nên thuộc: <code>Ctrl + Shift + Esc</code> mở thẳng Task Manager, và <code>Win + X</code> mở một danh sách có sẵn Event Viewer, Device Manager, Disk Management.</p>
<p><strong>macOS:</strong> bấm <code>Cmd + Space</code>, gõ vài chữ đầu. Các ứng dụng này nằm ở hai chỗ:</p>
<pre><code class="language-bash">ls /System/Applications/Utilities | grep -E 'Monitor|Console|Disk|Information'
ls /System/Library/CoreServices/Applications | grep Wireless</code></pre>
<div class="out">Activity Monitor.app
Console.app
Disk Utility.app
System Information.app
Wireless Diagnostics.app</div>
<p>Mở bằng lệnh thì dùng <code>open -a</code> với tên tiếng Anh, kể cả khi máy để tiếng Việt:</p>
<pre><code class="language-bash">open -a 'Activity Monitor'
open -a Console
open -a 'Disk Utility'
open -a 'System Information'
open '/System/Library/CoreServices/Applications/Wireless Diagnostics.app'</code></pre>
<p>Wireless Diagnostics nằm trong một thư mục ít ai mở. Cách chính thức: giữ phím <code>Option</code> rồi bấm biểu tượng Wi-Fi trên thanh menu.</p>
<p><strong>Linux:</strong> mỗi ứng dụng có một tệp <code>.desktop</code> ghi tên hiển thị và lệnh để mở. Đọc nó là biết:</p>
<pre><code class="language-bash">cd /usr/share/applications
grep -m1 -H '^Name=' org.kde.plasma-systemmonitor.desktop org.kde.kinfocenter.desktop org.kde.filelight.desktop org.kde.partitionmanager.desktop | sed 's/.desktop:Name=/  →  /'
grep '^Exec=' org.kde.plasma-systemmonitor.desktop</code></pre>
<div class="out">org.kde.plasma-systemmonitor  →  System Monitor
org.kde.kinfocenter  →  Info Center
org.kde.filelight  →  Filelight
org.kde.partitionmanager  →  KDE Partition Manager
Exec=plasma-systemmonitor
Exec=plasma-systemmonitor --page-id overview.page
Exec=plasma-systemmonitor --page-id history.page
Exec=plasma-systemmonitor --page-id processes.page
Exec=plasma-systemmonitor --page-id applications.page</div>
<p>Bốn dòng <code>Exec</code> cuối cho thấy System Monitor của KDE mở thẳng được từng trang:</p>
<pre><code class="language-bash">plasma-systemmonitor --page-id processes.page &amp;      # mở thẳng trang tiến trình
filelight ~ &amp;                                        # bản đồ dung lượng của thư mục nhà
xdg-open .                                           # thư mục hiện tại, mọi bản Linux có màn hình</code></pre>
<h3>Cửa sổ hay lệnh</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📈</span><div class="lz-nbody"><div class="lz-ntitle">Cửa sổ thắng khi</div><div class="lz-nsub">cần thấy <strong>đường đi theo thời gian</strong>, chưa biết mình tìm gì, hoặc đang chỉ cho chủ máy xem</div></div></div>
  <div class="lz-node"><span class="lz-badge">⌨️</span><div class="lz-nbody"><div class="lz-ntitle">Lệnh thắng khi</div><div class="lz-nsub">làm lại nhiều lần, làm trên máy ở xa, cần chép kết quả gửi cho người khác, hoặc máy không có màn hình</div></div></div>
  <div class="lz-node"><span class="lz-badge">🤝</span><div class="lz-nbody"><div class="lz-ntitle">Dùng cả hai khi</div><div class="lz-nsub">cửa sổ gợi ý chỗ nghi, lệnh lấy bằng chứng chính xác</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Luôn nhớ</div><div class="lz-nsub">cửa sổ và lệnh đọc <strong>cùng một nguồn số liệu</strong>. Số lệch nhau thường vì đo ở hai thời điểm, hoặc chia khác nhau</div></div></div>
</div>
<p>Ví dụ hai câu hỏi hay gặp nhất, trả lời bằng lệnh trên Mac:</p>
<pre><code class="language-bash">df -h /System/Volumes/Data | awk 'NR==2 {print "o da dung", $5}'
ps -Aro pcpu= | head -1 | awk '{print "chuong trinh ban nhat dung", $1 "% cua mot nhan"}'</code></pre>
<div class="out">o da dung 99%
chuong trinh ban nhat dung 145.1% cua mot nhan</div>
<p>Số thứ hai có thể vượt 100%: <code>ps</code> và Activity Monitor tính theo <strong>một nhân</strong>. Task Manager của Windows thì chia cho <strong>cả máy</strong>. Cùng một chương trình bận trọn một nhân, trên máy 8 nhân, Mac ghi 100% còn Windows ghi khoảng 12,5%.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tải công cụ "xem máy" trên mạng khi máy đã có sẵn.</strong> Tìm "phần mềm kiểm tra máy tính" là gặp ngay vài trang quảng cáo đẩy bản dọn rác, tối ưu, tăng tốc. Mọi câu trong bảng trên trả lời được bằng thứ hãng đã cài sẵn. Khi thật sự cần thêm, <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">Bài 22.8</a> chỉ nguồn chính thức.</p></div>
<h3>Ba phút đầu với cửa sổ</h3>
<p>Khi ngồi vào máy người khác, mở theo thứ tự này:</p>
<ol>
  <li><strong>Công cụ theo dõi</strong> (Task Manager, Activity Monitor, System Monitor). Xếp theo CPU, rồi theo RAM. Để mở một phút, xem cái nào nhảy lên.</li>
  <li><strong>Dung lượng ổ.</strong> Dưới 10% là đủ giải thích nhiều chuyện lạ.</li>
  <li><strong>Chỗ ghi sự cố</strong> (Reliability Monitor, Console, nhật ký). Tìm ngày mọi chuyện bắt đầu.</li>
</ol>
<p>Chưa bấm nút nào có chữ End, Delete, Erase, Repair, Disable. Ba phút đầu chỉ để nhìn.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Máy có sẵn bảng theo dõi, em mở cho chị xem cùng. Cột này là ai đang dùng máy nhiều nhất. Lần sau thấy chậm, chị bấm ba phím này rồi chụp gửi em." Dạy họ một phím tắt giúp bạn đỡ được nửa số cuộc gọi.</p>
<h3>Khi nào dừng và dùng cách khác</h3>
<ul>
  <li>Cửa sổ đòi mật khẩu quản trị mà chủ máy không có hoặc không muốn đưa: đóng lại.</li>
  <li>Công cụ mở lên trống trơn hoặc báo bị tổ chức chặn: máy có người quản lý, hỏi họ.</li>
  <li>Bạn định bấm một nút mà chưa biết nó làm gì: dừng, tra trước.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🗂️</span><div class="lz-nbody"><div class="lz-ntitle">Windows Tools</div><div class="lz-nsub">Trong Control Panel của Windows 11 có thư mục Windows Tools gom các công cụ quản trị. Danh sách khác nhau theo bản Windows.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧩</span><div class="lz-nbody"><div class="lz-ntitle">Computer Management</div><div class="lz-nsub"><code>compmgmt.msc</code> gom Event Viewer, Device Manager, Disk Management, Services và Task Scheduler vào một cửa sổ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🖧</span><div class="lz-nbody"><div class="lz-ntitle">Xem máy khác</div><div class="lz-nsub">Event Viewer, Services và Computer Management nối được tới máy khác trong cùng miền công ty.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📌</span><div class="lz-nbody"><div class="lz-ntitle">Ghim sẵn</div><div class="lz-nsub">Đặt công cụ hay dùng vào thanh tác vụ hoặc Dock của máy bạn, để lúc máy treo vẫn bấm được.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Người dùng báo máy chậm. Em mở gì đầu tiên trên Windows?"<br><em>Mẫu:</em> "Task Manager bằng Ctrl+Shift+Esc, xếp theo CPU, bộ nhớ rồi ổ đĩa, để biết đang thiếu cái gì."<br><em>Đào sâu:</em> "Cả ba đều thấp thì sao?"</li>
  <li><strong>Trung bình:</strong> "Khi nào em chọn lệnh thay vì cửa sổ?"<br><em>Mẫu:</em> "Khi làm trên nhiều máy, máy ở xa, hoặc cần lưu bằng chứng để so lần sau."<br><em>Đào sâu:</em> "Khi nào ngược lại?"</li>
  <li><strong>Khó:</strong> "Hai công cụ cho hai con số CPU khác nhau. Em giải thích thế nào?"<br><em>Mẫu:</em> "Xem mỗi cái chia cho một nhân hay cả máy, lấy mẫu trong bao lâu, và có tính phần nhân hệ điều hành không."<br><em>Đào sâu:</em> "Ví dụ cụ thể trên máy 8 nhân?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn mở</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Theo dõi máy</td><td><code>taskmgr</code></td><td><code>open -a 'Activity Monitor'</code></td><td><code>plasma-systemmonitor</code> / <code>gnome-system-monitor</code></td></tr>
<tr><td>Nhật ký</td><td><code>eventvwr.msc</code></td><td><code>open -a Console</code></td><td><code>ksystemlog</code> / <code>gnome-logs</code> (thường phải cài thêm)</td></tr>
<tr><td>Ổ và phân vùng</td><td><code>diskmgmt.msc</code></td><td><code>open -a 'Disk Utility'</code></td><td><code>partitionmanager</code> / <code>gnome-disks</code></td></tr>
<tr><td>Thông tin máy</td><td><code>msinfo32</code></td><td><code>open -a 'System Information'</code></td><td><code>kinfocenter</code> / <code>gnome-control-center</code></td></tr>
<tr><td>Thư mục hiện tại</td><td><code>explorer .</code></td><td><code>open .</code></td><td><code>xdg-open .</code></td></tr>
</tbody></table>
<p>Các lệnh mở cửa sổ trong bài chưa chạy lúc soạn. Tên lệnh GNOME lấy theo tài liệu, vì máy thử dùng KDE.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn. Chỉ mở và nhìn, không bấm nút sửa.</p>
<ol>
  <li>Mở năm công cụ của hệ bạn đang dùng, <strong>chỉ bằng bàn phím</strong>. Bấm giờ.</li>
  <li>Với mỗi công cụ, viết một câu: nó trả lời câu hỏi nào?</li>
  <li>Tìm cùng một con số bằng hai cách (cửa sổ và lệnh): RAM còn bao nhiêu. Có lệch không, vì sao?</li>
  <li>Để công cụ theo dõi mở một phút. Chương trình nào nhảy lên đầu mà bạn không ngờ?</li>
  <li>Viết ra giấy ba công cụ bạn sẽ mở trong ba phút đầu ở máy người khác.</li>
</ol>
<p><strong>Đạt khi:</strong> mở được công cụ bất kỳ trong bảng dưới năm giây.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Máy bạn để tiếng Việt, bạn không thấy "Task Manager" trong menu. Cách chắc nhất là gì?<br>A. Đổi ngôn ngữ hệ thống sang tiếng Anh<br>B. Bấm Win + R rồi gõ <code>taskmgr</code><br>C. Tải bản tiếng Anh của công cụ<br>D. Tìm từng menu con tới khi thấy hình biểu đồ</li>
  <li>Một chương trình dùng trọn đúng một nhân trên máy 8 nhân. Activity Monitor và Task Manager ghi bao nhiêu?<br>A. 100% và 100%<br>B. 12,5% và 12,5%<br>C. 12,5% và 800%<br>D. 100% và khoảng 12,5%</li>
  <li>Bạn phải kiểm cùng một thứ trên 30 máy và giữ kết quả. Cửa sổ hay lệnh?<br>A. Lệnh, và lưu kết quả lại<br>B. Cửa sổ, vì chính xác hơn<br>C. Cửa sổ, chụp màn hình từng máy<br>D. Không cách nào, phải mua phần mềm</li>
  <li>Công cụ nào trả lời câu "máy Windows này bất ổn từ hôm nào"?<br>A. Disk Management<br>B. Device Manager<br>C. Reliability Monitor<br>D. Resource Monitor, với biểu đồ của một phút gần nhất</li>
  <li>Trong ba phút đầu ở máy người khác, bạn tránh việc gì?<br>A. Bấm End, Erase, Repair hay Disable<br>B. Xếp danh sách theo bộ nhớ<br>C. Để chủ máy cùng xem<br>D. Mở hơn một công cụ trong cùng một buổi</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Công cụ có sẵn</span><span class="v">phần mềm hãng cài cùng hệ điều hành, không phải tải</span></div>
  <div class="kv"><span class="k">Tệp <code>.msc</code></span><span class="v">một bảng điều khiển quản trị của Windows, mở bằng tên</span></div>
  <div class="kv"><span class="k"><code>Win + R</code></span><span class="v">hộp Run của Windows, gõ tên chương trình để mở</span></div>
  <div class="kv"><span class="k">Spotlight</span><span class="v">ô tìm của macOS, mở bằng <code>Cmd + Space</code></span></div>
  <div class="kv"><span class="k">Tệp <code>.desktop</code></span><span class="v">tệp chữ mô tả một ứng dụng trong menu Linux</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Tên lệnh không đổi theo ngôn ngữ hiển thị.</li>
  <li><strong>D.</strong> Mac tính theo một nhân, Windows chia cho cả máy.</li>
  <li><strong>A.</strong> Hai cách đọc cùng một nguồn; chỉ lệnh mới lặp lại dễ và so sánh được.</li>
  <li><strong>C.</strong> Nó xếp sự cố và lần cài đặt theo ngày. Resource Monitor chỉ cho thấy lúc này.</li>
  <li><strong>A.</strong> Nhìn trước đã. Những nút đó làm thay đổi máy và có thể xoá mất bằng chứng.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đi từ câu hỏi tới công cụ, không đi ngược lại.</li>
  <li>Mở bằng tên lệnh: nhanh, và không phụ thuộc ngôn ngữ máy.</li>
  <li>Cửa sổ để thấy xu hướng, lệnh để lặp lại và làm bằng chứng.</li>
  <li>Phần trăm CPU trên Mac tính theo một nhân, trên Windows tính theo cả máy.</li>
  <li>Ba phút đầu chỉ nhìn, không bấm nút sửa.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2, Task Manager và hai người anh em</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/system-configuration-tools-in-windows-f8a49657-b038-43b8-82d3-28bea0c5666b" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: công cụ cấu hình của Windows</span><span class="lc-sub">cách mở từng cái, gồm phím tắt và tên lệnh</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: hướng dẫn Activity Monitor</span><span class="lc-sub">chọn đúng phiên bản macOS ở đầu trang</span></span>
</a>
<a class="link-card" href="https://apps.kde.org/plasma-systemmonitor/" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">KDE: System Monitor</span><span class="lc-sub">và các ứng dụng hệ thống khác của KDE</span></span>
</a>
</div>
`,
};
