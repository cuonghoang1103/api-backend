export default {
  title: "22.5 — Linux with a screen, and what servers use instead|||22.5 — Linux có màn hình, và máy chủ thì dùng gì thay",
  slug: "lnx-22-5-linux-co-man-hinh",
  type: 'LESSON',
  isFreePreview: true,
  description: "System Monitor, Filelight, Disks, Logs trên KDE và GNOME, đi kèm lệnh thay thế trên máy chủ: systemd-cgtop, /proc/pressure, journalctl.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.5 · The tools already on your machine</span>
<h2>Linux with a screen, and what to use on servers without one</h2>
<p class="lead">At home you learn a pretty window on Fedora. At work the server greets you with a black box of text and no windows at all. That is why this lesson always goes in pairs: <strong>which window on the desktop, which command on the server</strong>. Learn once, use in both places.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Tell whether a machine runs KDE or GNOME and open the right tool.</li>
  <li>Find the program that eats the machine, the folder that takes the space and the state of the disk with windows.</li>
  <li>Examine a server without a screen using five built-in commands.</li>
  <li>Read a log without being fooled by yourself.</li>
</ul>
</div>
<p><strong>What we saw and what we did not.</strong> We wrote this on Fedora 44 with KDE Plasma 6.7. App names, page names and every block with output come from that machine. The <strong>GNOME</strong> part (Ubuntu's default) follows GNOME's documentation; we <strong>have not seen it with our own eyes</strong>.</p>
<h3>First: which desktop is this</h3>
<p><code>echo $XDG_CURRENT_DESKTOP</code> answers at once: <code>KDE</code>, <code>GNOME</code> or <code>ubuntu:GNOME</code>. If it prints nothing, this session has no desktop, for example when you came in over SSH.</p>
<table><thead><tr><th>You need</th><th>KDE</th><th>GNOME</th><th>Server without a screen</th></tr></thead><tbody>
<tr><td>Who uses CPU, memory</td><td>System Monitor</td><td>System Monitor</td><td><code>top</code>, <code>systemd-cgtop</code></td></tr>
<tr><td>What takes the space</td><td>Filelight</td><td>Disk Usage Analyzer</td><td><code>du -xh --max-depth=1</code></td></tr>
<tr><td>Disks and partitions</td><td>Partition Manager</td><td>Disks</td><td><code>lsblk -f</code></td></tr>
<tr><td>Health of the disk</td><td>Info Center, SMART</td><td>Disks, SMART</td><td><code>sudo smartctl -H</code></td></tr>
<tr><td>Logs</td><td>KSystemLog (install it)</td><td>Logs</td><td><code>journalctl</code></td></tr>
<tr><td>Devices</td><td>Info Center</td><td>Settings, About</td><td><code>lspci</code>, <code>lsusb</code></td></tr>
</tbody></table>
<p>Opening them by command name (this block opens windows, so it was not run while writing; the GNOME commands do not exist on our test machine):</p>
<pre><code class="language-bash">plasma-systemmonitor --page-id processes.page      # KDE: straight to the process page
kinfocenter                                        # KDE: devices, SMART
filelight ~                                        # KDE: what takes the space
gnome-system-monitor                               # GNOME
gnome-disks                                        # GNOME
gnome-logs                                         # GNOME</code></pre>
<h3>1. System Monitor: two apps with one name</h3>
<p>KDE and GNOME both call it System Monitor, but they are two different programs. The KDE one is divided into pages:</p>
<pre><code class="language-bash">plasma-systemmonitor --help | grep -A1 -e '--page-id' -e '--page-name'
ls /usr/share/plasma-systemmonitor/ | grep -v old</code></pre>
<div class="out">  --page-id &lt;page-id&gt;        Start with the specified page ID shown
  --page-name &lt;page-name&gt;    Start with the specified page name shown
applications.page
history.page
overview.page
processes.page</div>
<p><strong>Overview</strong> shows the whole, <strong>Applications</strong> groups by app, <strong>History</strong> has the charts, <strong>Processes</strong> lists each process. Start with <strong>Applications</strong>: a browser with thirty processes is still one line there, much easier to understand.</p>
<p>The GNOME one has three tabs: Processes, Resources, File Systems. A real job, "what makes it slow":</p>
<ol>
  <li>Open <strong>Processes</strong> and click the <strong>% CPU</strong> column title.</li>
  <li>Select the top row and press <strong>End Process</strong>. The program still gets a chance to save.</li>
  <li>If it is still there after a few seconds, right-click and choose <strong>Force Stop</strong>. That may lose data.</li>
</ol>
<p>In the GNOME version % CPU can exceed 100% because it counts per core. In Preferences, <strong>Divide CPU Usage by CPU Count</strong> switches to counting the whole machine, like Task Manager.</p>
<h3>2. On a server: ask by group, not by process</h3>
<p>A server has hundreds of processes. The right question is "<strong>which service</strong>", and systemd has already grouped them:</p>
<pre><code class="language-bash">systemd-cgtop -b -n 1 -m --depth=1 | awk '{print $1, $4}' | head -5 | column -t</code></pre>
<div class="out">user.slice           19G
/                    11.7G
system.slice         5.9G
init.scope           40.2M
dev-hugepages.mount  1.1M</div>
<p><code>user.slice</code> is everything users opened, <code>system.slice</code> is all services. The line <code>/</code> being smaller than <code>user.slice</code> is not a mistake: the two places count cached memory differently. Raise <code>--depth</code> to go into single services.</p>
<p>Then ask whether the machine is <strong>waiting</strong>. The kernel records that itself:</p>
<pre><code class="language-bash">for x in cpu memory io; do printf '%-7s' $x; head -1 /proc/pressure/$x; done</code></pre>
<div class="out">cpu    some avg10=46.47 avg60=42.50 avg300=37.50 total=1257230799
memory some avg10=0.00 avg60=0.03 avg300=0.01 total=3138545
io     some avg10=0.43 avg60=0.29 avg300=0.10 total=61852499</div>
<p>Read <code>avg10</code> on the CPU line: during the last 10 seconds, about 46% of the time at least one task stood in line for the CPU. Memory and disk are close to 0, so this machine is short of <strong>CPU</strong>, and more memory would not help. Three short lines that answer "what should we upgrade".</p>
<p>Examine a server in this order, one command per step:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Waiting for what</span><span class="lz-t"><code>/proc/pressure</code></span><span class="lz-d">CPU, memory or disk</span></div>
  <div class="lz-step"><span class="lz-k">Used by whom</span><span class="lz-t"><code>systemd-cgtop -m</code></span><span class="lz-d">per service</span></div>
  <div class="lz-step"><span class="lz-k">What failed</span><span class="lz-t"><code>systemctl --failed</code></span><span class="lz-d">twice: system, user</span></div>
  <div class="lz-step"><span class="lz-k">What does it say</span><span class="lz-t"><code>journalctl -u &lt;name&gt;</code></span><span class="lz-d">the last few dozen lines</span></div>
</div>
<h3>3. Failed services: remember to ask twice</h3>
<pre><code class="language-bash">systemctl --failed --no-legend | wc -l
systemctl --user --failed --no-legend | wc -l</code></pre>
<div class="out">0
1</div>
<p>The first line is about system services: none failed. The second is about services of <strong>this user</strong>: one did. Someone who only types <code>systemctl --failed</code> would report "all fine" and miss it.</p>
<h3>4. Reading the log: count who talks most</h3>
<pre><code class="language-bash">journalctl -b -p err -q --no-pager -o json --output-fields=SYSLOG_IDENTIFIER |
  jq -r .SYSLOG_IDENTIFIER | sort | uniq -c | sort -rn | head -3      # count by who wrote it</code></pre>
<div class="out">     25 kernel
     16 systemd
      3 plasma-systemmonitor</div>
<p>Do not believe it right away. What are the three errors from <code>plasma-systemmonitor</code>?</p>
<pre><code class="language-bash">journalctl -b -p err -q --no-pager -t plasma-systemmonitor -o cat | head -1 | cut -c1-84</code></pre>
<div class="out">This application failed to start because no Qt platform plugin could be initialized.</div>
<p><strong>We caused them ourselves</strong> while writing this lesson, by calling an app with a window over SSH, where there is no screen. The 16 lines from <code>systemd</code> are another story: one periodic check that keeps failing, and that is the thing worth opening.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the examiner leaves traces too.</strong> Every mistyped command and every attempt may become an error line in the log. Write down the time you <strong>started</strong> examining, and trust only the lines from before.</p></div>
<p>GNOME's <strong>Logs</strong> app reads the same source, sorts it into groups such as hardware and applications, and has a search box. Deeper filtering with commands is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Lesson 10.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a>.</p>
<h3>5. Disks: free space is one thing, health another</h3>
<p><strong>What takes the space.</strong> Filelight draws rings inside rings: the inner ring is the big folders, the outer rings their subfolders. GNOME's Disk Usage Analyzer does the same job. Find the largest piece, click it, repeat.</p>
<p><strong>Is the disk about to fail.</strong> On GNOME: open <strong>Disks</strong>, select the disk on the left, press the menu button and choose <strong>SMART Data &amp; Self-Tests</strong>. <strong>Overall Assessment</strong> should say "Disk is OK". On KDE, Info Center has a SMART page among many others:</p>
<pre><code class="language-bash">ls /usr/lib64/qt6/plugins/plasma/kcms/kinfocenter | sed 's/^kcm_//; s/&#92;.so$//' | tr '&#92;n' ' '; echo</code></pre>
<div class="out">audio_information block_devices cpu disks edid egl energyinfo firmware_security glx interrupts kwinsupportinfo memory network opencl pci samba sensors usb vulkan wayland xserver </div>
<p>These are the internal names. On the screen <code>disks</code> appears as SMART Status.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — opening Partition Manager "just to look".</strong> Partition Manager and Disks can show partitions and also <strong>change</strong> them. If looking is all you need, use <code>lsblk -f</code>: it has no button to press by mistake.</p></div>
<h3>6. What if you want windows for a server</h3>
<p>There is <strong>Cockpit</strong>: a web page for managing servers, with services, logs, disks, containers and even a terminal. Its home page says that it is meant for people new to Linux, Windows administrators included. It uses the very commands you are learning.</p>
<p>Do not open that page to the internet for convenience. Go through an SSH tunnel or a private network, because whoever gets into the page gets into the server. We did not install it while writing.</p>
<h3>What to tell the person</h3>
<p>"Your machine is not short of memory but of CPU: almost half the time something waits in line. You are running two compilers at once. Try one after the other." Say <strong>what</strong> is short and <strong>which number</strong> says so.</p>
<h3>When to stop and ask someone else</h3>
<ul>
  <li>Disks says anything other than "Disk is OK": back up first, no more tests for now.</li>
  <li>A failed service on someone else's server: send its name and ten log lines, do not restart it yourself.</li>
  <li>Changing partitions on a disk that holds data: stop, ask, back up.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧪</span><div class="lz-nbody"><div class="lz-ntitle">Solaris mode</div><div class="lz-nsub">An old name for dividing by the number of CPUs. In <code>top</code>, press <code>Shift + I</code> to switch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📂</span><div class="lz-nbody"><div class="lz-ntitle">Search for Open Files</div><div class="lz-nsub">GNOME System Monitor, in the menu: finds the program holding a file. Like <code>lsof</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📊</span><div class="lz-nbody"><div class="lz-ntitle">PSI</div><div class="lz-nsub">The name behind the three files in <code>/proc/pressure</code>. <code>some</code> means a task had to wait, <code>full</code> means all of them did.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧩</span><div class="lz-nbody"><div class="lz-ntitle">Your own page</div><div class="lz-nsub">KDE's System Monitor lets you add pages: put CPU, disk and network side by side.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A server has no screen. How do you see who uses the memory?"<br><em>Sample:</em> "<code>top</code> and then M, or <code>systemd-cgtop -m</code> to see it per service."<br><em>Follow-up:</em> "Why is the view per service better?"</li>
  <li><strong>Intermediate:</strong> "The load average is 20. Is the machine overloaded?"<br><em>Sample:</em> "I cannot tell yet. I compare it with the number of cores, then read <code>/proc/pressure</code> to learn whether tasks wait for CPU, disk or memory."<br><em>Follow-up:</em> "What does high load with low CPU mean?"</li>
  <li><strong>Hard:</strong> "There are errors in the log, but you suspect that your own checks caused them. How do you prove it?"<br><em>Sample:</em> "I compare the times with when I typed, look at who wrote the line, then repeat the same command once and watch the line appear again."<br><em>Follow-up:</em> "Is repeating it safe on a live system?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Command on a server</th></tr></thead><tbody>
<tr><td>Which service uses the memory</td><td><code>systemd-cgtop -m</code></td></tr>
<tr><td>Short of CPU, memory or disk</td><td><code>head -1 /proc/pressure/*</code></td></tr>
<tr><td>Which services failed</td><td><code>systemctl --failed</code> and <code>systemctl --user --failed</code></td></tr>
<tr><td>Errors since this start</td><td><code>journalctl -b -p err</code></td></tr>
<tr><td>Which folder is big</td><td><code>sudo du -xh --max-depth=1 /var</code></td></tr>
<tr><td>Disks and partitions</td><td><code>lsblk -f</code></td></tr>
<tr><td>Health of a disk</td><td><code>sudo smartctl -H /dev/sda</code></td></tr>
</tbody></table>
<p>The two commands with <code>sudo</code> in this table were not run while writing; every block with output was.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> any Linux machine, WSL included. Without a desktop, do steps 3 to 5.</p>
<ol>
  <li>Type <code>echo $XDG_CURRENT_DESKTOP</code>. Open your System Monitor and find the app that uses the most memory.</li>
  <li>Open Filelight or Disk Usage Analyzer on your home folder. What is the largest piece? Any surprise?</li>
  <li>Read the three <code>/proc/pressure</code> lines. What is your machine short of, if anything?</li>
  <li>Run both <code>systemctl --failed</code> commands. WSL without systemd prints an error; write it down.</li>
  <li>Count the errors by who wrote them. Which ones did you cause yourself today?</li>
</ol>
<p><strong>Done when:</strong> for every window you opened, you can name the command that replaces it on a server.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li><code>systemctl --failed</code> shows nothing. What have you not checked yet?<br>A. Nothing, all services are fine<br>B. The user's own services<br>C. Whether the server has a screen<br>D. The services on the other servers of the same network</li>
  <li>CPU pressure avg10=46, memory 0, io 0.4. What would help this machine?<br>A. More memory<br>B. A faster disk<br>C. A bigger swap file, so that tasks have more room<br>D. Less work at once, or more CPU</li>
  <li>You only want to see the partitions. What is safest?<br>A. <code>lsblk -f</code><br>B. Partition Manager<br>C. Disks, without saving at the end<br>D. <code>fdisk</code>, because it is a command and commands are safe</li>
  <li>Error lines appear at 10:05. You started examining at 10:00. What is the first thing to consider?<br>A. The machine is getting worse<br>B. The clock is wrong<br>C. You may have caused them<br>D. Someone else is logged in and is working against you</li>
  <li>In GNOME System Monitor, why try End Process before Force Stop?<br>A. It is faster<br>B. It gives the program time to save its files<br>C. Force Stop needs the administrator password in every case<br>D. They do the same, the order is a habit</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Desktop</span><span class="v">the graphical environment of Linux: KDE Plasma, GNOME and many others</span></div>
  <div class="kv"><span class="k">Slice</span><span class="v">a large group that systemd uses to collect services and programs</span></div>
  <div class="kv"><span class="k">PSI</span><span class="v">a measure of how much of the time tasks wait for CPU, memory or disk</span></div>
  <div class="kv"><span class="k">SMART</span><span class="v">the self-check built into disks</span></div>
  <div class="kv"><span class="k">Cockpit</span><span class="v">a web page for managing a Linux server</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Add --user. System and user services are two separate lists.</li>
  <li><strong>D.</strong> Tasks are waiting for the CPU, not for memory or disk.</li>
  <li><strong>A.</strong> lsblk can only show. The others can also change partitions.</li>
  <li><strong>C.</strong> Your own commands and attempts write to the log as well.</li>
  <li><strong>B.</strong> End Process asks the program to close properly. Force Stop cuts it off.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>First ask whether it is KDE or GNOME, because the tools share names but differ.</li>
  <li>Every window has a command that replaces it, and servers only have the commands.</li>
  <li><code>/proc/pressure</code> says plainly whether CPU, memory or disk is short.</li>
  <li>Ask <code>systemctl --failed</code> twice: for the system and for the user.</li>
  <li>The examiner produces error lines too. Note when you started.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6, from error 500 to the exact log line</a>.</p>
<a class="link-card" href="https://help.gnome.org/gnome-system-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">GNOME: System Monitor</span><span class="lc-sub">End Process, Force Stop, how % CPU is counted</span></span>
</a>
<a class="link-card" href="https://help.gnome.org/gnome-help/disk-check.html" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">GNOME: check a disk with Disks</span><span class="lc-sub">reading Overall Assessment</span></span>
</a>
<a class="link-card" href="https://docs.kernel.org/accounting/psi.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Linux kernel documentation: PSI</span><span class="lc-sub">the meaning of some, full, avg10</span></span>
</a>
<a class="link-card" href="https://cockpit-project.org" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cockpit</span><span class="lc-sub">managing servers in a browser</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.5 · Công cụ có sẵn trên máy</span>
<h2>Linux có màn hình, và máy chủ không màn hình thì dùng gì thay</h2>
<p class="lead">Bạn học một cửa sổ đẹp trên Fedora ở nhà. Hôm đi làm, máy chủ mở ra là một ô chữ đen, không có cửa sổ nào hết. Vì vậy bài này luôn đi theo cặp: <strong>cửa sổ nào trên máy bàn, lệnh nào trên máy chủ</strong>. Học một lần, dùng được hai nơi.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Biết máy đang dùng KDE hay GNOME, và mở đúng công cụ của nó.</li>
  <li>Tìm chương trình ăn máy, thư mục chiếm chỗ và tình trạng ổ đĩa bằng cửa sổ.</li>
  <li>Khám một máy chủ không màn hình bằng năm lệnh có sẵn.</li>
  <li>Đọc nhật ký mà không bị chính mình đánh lừa.</li>
</ul>
</div>
<p><strong>Chỗ nào đã thấy, chỗ nào chưa.</strong> Bọn mình soạn trên Fedora 44 với KDE Plasma 6.7. Tên ứng dụng, tên trang và mọi khối có kết quả là từ máy đó. Phần <strong>GNOME</strong> (Ubuntu dùng mặc định) viết theo tài liệu của GNOME, bọn mình <strong>chưa tự mắt thấy</strong>.</p>
<h3>Trước hết: máy này dùng màn hình nền nào</h3>
<p><code>echo $XDG_CURRENT_DESKTOP</code> trả lời ngay: <code>KDE</code>, <code>GNOME</code> hay <code>ubuntu:GNOME</code>. Không in gì là đang ở phiên không có màn hình nền, ví dụ khi vào qua SSH.</p>
<table><thead><tr><th>Cần gì</th><th>KDE</th><th>GNOME</th><th>Máy chủ không màn hình</th></tr></thead><tbody>
<tr><td>Ai ăn CPU, RAM</td><td>System Monitor</td><td>System Monitor</td><td><code>top</code>, <code>systemd-cgtop</code></td></tr>
<tr><td>Thứ gì chiếm chỗ</td><td>Filelight</td><td>Disk Usage Analyzer</td><td><code>du -xh --max-depth=1</code></td></tr>
<tr><td>Ổ và phân vùng</td><td>Partition Manager</td><td>Disks</td><td><code>lsblk -f</code></td></tr>
<tr><td>Sức khoẻ ổ</td><td>Info Center, SMART</td><td>Disks, SMART</td><td><code>sudo smartctl -H</code></td></tr>
<tr><td>Nhật ký</td><td>KSystemLog (cài thêm)</td><td>Logs</td><td><code>journalctl</code></td></tr>
<tr><td>Thiết bị</td><td>Info Center</td><td>Settings, About</td><td><code>lspci</code>, <code>lsusb</code></td></tr>
</tbody></table>
<p>Mở bằng tên lệnh (khối này mở cửa sổ nên không chạy lúc soạn; các lệnh GNOME không có trên máy thử):</p>
<pre><code class="language-bash">plasma-systemmonitor --page-id processes.page      # KDE: mở thẳng trang tiến trình
kinfocenter                                        # KDE: thiết bị, SMART
filelight ~                                        # KDE: thứ gì chiếm chỗ
gnome-system-monitor                               # GNOME
gnome-disks                                        # GNOME
gnome-logs                                         # GNOME</code></pre>
<h3>1. System Monitor: hai ứng dụng trùng tên</h3>
<p>KDE và GNOME đều gọi nó là System Monitor, nhưng là hai chương trình khác nhau. Bản KDE chia theo trang:</p>
<pre><code class="language-bash">plasma-systemmonitor --help | grep -A1 -e '--page-id' -e '--page-name'
ls /usr/share/plasma-systemmonitor/ | grep -v old</code></pre>
<div class="out">  --page-id &lt;page-id&gt;        Start with the specified page ID shown
  --page-name &lt;page-name&gt;    Start with the specified page name shown
applications.page
history.page
overview.page
processes.page</div>
<p><strong>Overview</strong> xem tổng thể, <strong>Applications</strong> gom theo ứng dụng, <strong>History</strong> là biểu đồ, <strong>Processes</strong> là từng tiến trình. Bắt đầu ở <strong>Applications</strong>: trình duyệt có ba mươi tiến trình vẫn hiện thành một dòng, dễ hiểu hơn nhiều.</p>
<p>Bản GNOME có ba thẻ: Processes, Resources, File Systems. Một việc thật, "cái gì làm máy chậm":</p>
<ol>
  <li>Mở thẻ <strong>Processes</strong>, bấm tiêu đề cột <strong>% CPU</strong>.</li>
  <li>Chọn dòng đứng đầu, bấm <strong>End Process</strong>. Chương trình còn cơ hội lưu tệp.</li>
  <li>Vài giây sau vẫn còn, bấm phải, chọn <strong>Force Stop</strong>. Cách này có thể mất dữ liệu.</li>
</ol>
<p>Ở bản GNOME, cột % CPU có thể vượt 100% vì tính theo từng nhân. Trong Preferences có ô <strong>Divide CPU Usage by CPU Count</strong> để đổi sang cách tính cả máy, giống Task Manager.</p>
<h3>2. Trên máy chủ: hỏi theo nhóm, đừng hỏi theo tiến trình</h3>
<p>Máy chủ có hàng trăm tiến trình. Câu hỏi đúng là "<strong>dịch vụ nào</strong>", và systemd đã gom sẵn:</p>
<pre><code class="language-bash">systemd-cgtop -b -n 1 -m --depth=1 | awk '{print $1, $4}' | head -5 | column -t</code></pre>
<div class="out">user.slice           19G
/                    11.7G
system.slice         5.9G
init.scope           40.2M
dev-hugepages.mount  1.1M</div>
<p><code>user.slice</code> là mọi thứ người dùng mở, <code>system.slice</code> là mọi dịch vụ. Dòng <code>/</code> nhỏ hơn dòng <code>user.slice</code> không phải tính sai: hai chỗ này đếm bộ nhớ đệm khác nhau. Tăng <code>--depth</code> để đi vào từng dịch vụ.</p>
<p>Rồi hỏi máy có đang <strong>phải chờ</strong> không. Hạt nhân tự ghi điều đó:</p>
<pre><code class="language-bash">for x in cpu memory io; do printf '%-7s' $x; head -1 /proc/pressure/$x; done</code></pre>
<div class="out">cpu    some avg10=46.47 avg60=42.50 avg300=37.50 total=1257230799
memory some avg10=0.00 avg60=0.03 avg300=0.01 total=3138545
io     some avg10=0.43 avg60=0.29 avg300=0.10 total=61852499</div>
<p>Đọc <code>avg10</code> ở dòng CPU: trong 10 giây vừa qua, khoảng 46% thời gian có ít nhất một việc đang xếp hàng chờ CPU. Bộ nhớ và ổ đĩa gần bằng 0, vậy máy này thiếu <strong>CPU</strong>, thêm RAM không giúp gì. Ba dòng ngắn mà trả lời được câu "nâng cấp thứ gì".</p>
<p>Khám một máy chủ theo đúng thứ tự này, mỗi bước một lệnh:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đang chờ gì</span><span class="lz-t"><code>/proc/pressure</code></span><span class="lz-d">CPU, bộ nhớ hay ổ</span></div>
  <div class="lz-step"><span class="lz-k">Ai dùng</span><span class="lz-t"><code>systemd-cgtop -m</code></span><span class="lz-d">theo dịch vụ</span></div>
  <div class="lz-step"><span class="lz-k">Ai hỏng</span><span class="lz-t"><code>systemctl --failed</code></span><span class="lz-d">hai lần: hệ thống, người dùng</span></div>
  <div class="lz-step"><span class="lz-k">Nó nói gì</span><span class="lz-t"><code>journalctl -u &lt;tên&gt;</code></span><span class="lz-d">vài chục dòng cuối</span></div>
</div>
<h3>3. Dịch vụ hỏng: nhớ hỏi hai lần</h3>
<pre><code class="language-bash">systemctl --failed --no-legend | wc -l
systemctl --user --failed --no-legend | wc -l</code></pre>
<div class="out">0
1</div>
<p>Dòng đầu là dịch vụ của hệ thống: không cái nào hỏng. Dòng thứ hai là dịch vụ của <strong>riêng người dùng</strong>: có một cái. Người chỉ gõ <code>systemctl --failed</code> sẽ kết luận "mọi thứ ổn" và bỏ sót nó.</p>
<h3>4. Đọc nhật ký: đếm xem ai nói nhiều</h3>
<pre><code class="language-bash">journalctl -b -p err -q --no-pager -o json --output-fields=SYSLOG_IDENTIFIER |
  jq -r .SYSLOG_IDENTIFIER | sort | uniq -c | sort -rn | head -3      # đếm theo người ghi</code></pre>
<div class="out">     25 kernel
     16 systemd
      3 plasma-systemmonitor</div>
<p>Khoan tin ngay. Ba lỗi của <code>plasma-systemmonitor</code> là gì?</p>
<pre><code class="language-bash">journalctl -b -p err -q --no-pager -t plasma-systemmonitor -o cat | head -1 | cut -c1-84</code></pre>
<div class="out">This application failed to start because no Qt platform plugin could be initialized.</div>
<p>Đó là lỗi do <strong>chính bọn mình</strong> gây ra lúc soạn bài: gọi một ứng dụng có cửa sổ qua SSH, nơi không có màn hình. Còn 16 dòng của <code>systemd</code> thì là chuyện khác: cùng một việc kiểm tra định kỳ báo lỗi lặp lại, và đó mới là thứ đáng mở ra đọc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — người khám cũng để lại dấu vết.</strong> Mỗi lệnh bạn gõ sai, mỗi lần thử, đều có thể thành một dòng lỗi trong nhật ký. Ghi lại giờ bạn <strong>bắt đầu</strong> khám, rồi chỉ tin những dòng có trước giờ đó.</p></div>
<p>Ứng dụng <strong>Logs</strong> của GNOME đọc cùng nguồn này, chia sẵn theo nhóm như phần cứng và ứng dụng, có ô tìm kiếm. Cách lọc sâu hơn bằng lệnh ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Bài 10.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a>.</p>
<h3>5. Ổ đĩa: xem chỗ trống khác xem sức khoẻ</h3>
<p><strong>Thứ gì chiếm chỗ.</strong> Filelight vẽ các vòng tròn lồng nhau: vòng trong là thư mục lớn, vòng ngoài là thư mục con. Disk Usage Analyzer của GNOME làm cùng việc. Tìm miếng to nhất, bấm vào, lặp lại.</p>
<p><strong>Ổ có sắp hỏng không.</strong> Trên GNOME: mở <strong>Disks</strong>, chọn ổ bên trái, bấm nút menu, chọn <strong>SMART Data &amp; Self-Tests</strong>. Dòng <strong>Overall Assessment</strong> nên ghi "Disk is OK". Trên KDE, Info Center có sẵn mục SMART cùng nhiều mục khác:</p>
<pre><code class="language-bash">ls /usr/lib64/qt6/plugins/plasma/kcms/kinfocenter | sed 's/^kcm_//; s/&#92;.so$//' | tr '&#92;n' ' '; echo</code></pre>
<div class="out">audio_information block_devices cpu disks edid egl energyinfo firmware_security glx interrupts kwinsupportinfo memory network opencl pci samba sensors usb vulkan wayland xserver </div>
<p>Đây là tên bên trong. Trên màn hình, <code>disks</code> hiện là SMART Status.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở Partition Manager để "xem thử".</strong> Partition Manager và Disks vừa xem vừa <strong>sửa</strong> được phân vùng. Chỉ cần xem thì dùng <code>lsblk -f</code>: nó không có nút nào để bấm nhầm.</p></div>
<h3>6. Muốn cửa sổ cho máy chủ thì sao</h3>
<p>Có <strong>Cockpit</strong>: trang web quản trị cho máy chủ, xem được dịch vụ, nhật ký, ổ đĩa, container, có cả ô gõ lệnh. Trang chủ của nó nói rõ là dành cho người mới với Linux, kể cả người quản trị Windows. Nó dùng chính các lệnh bạn đang học.</p>
<p>Đừng mở trang đó ra internet cho tiện. Đi qua đường hầm SSH hoặc mạng riêng, vì ai vào được trang ấy là vào được máy chủ. Bọn mình không cài nó lúc soạn bài.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Máy em không thiếu RAM, mà thiếu CPU: gần nửa thời gian có việc phải xếp hàng. Em đang chạy hai trình biên dịch cùng lúc. Chạy lần lượt thử xem." Nói thiếu <strong>cái gì</strong> và dựa vào <strong>số nào</strong>.</p>
<h3>Khi nào dừng và hỏi người khác</h3>
<ul>
  <li>Disks ghi khác "Disk is OK": sao lưu trước, chưa vội thử thêm.</li>
  <li>Dịch vụ hỏng trên máy chủ của người khác: gửi tên dịch vụ và mười dòng nhật ký, đừng tự khởi động lại.</li>
  <li>Cần đổi phân vùng của ổ đang có dữ liệu: dừng, hỏi, sao lưu.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧪</span><div class="lz-nbody"><div class="lz-ntitle">Solaris mode</div><div class="lz-nsub">Tên cũ của kiểu tính chia cho số nhân. Trong <code>top</code>, bấm <code>Shift + I</code> để đổi qua lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📂</span><div class="lz-nbody"><div class="lz-ntitle">Search for Open Files</div><div class="lz-nsub">GNOME System Monitor, trong menu: tìm chương trình đang giữ một tệp. Giống <code>lsof</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📊</span><div class="lz-nbody"><div class="lz-ntitle">PSI</div><div class="lz-nsub">Tên của ba tệp trong <code>/proc/pressure</code>. <code>some</code> là có việc phải chờ, <code>full</code> là mọi việc đều phải chờ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧩</span><div class="lz-nbody"><div class="lz-ntitle">Trang tự làm</div><div class="lz-nsub">System Monitor của KDE cho thêm trang riêng: đặt CPU, ổ và mạng cạnh nhau.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Máy chủ không có màn hình. Em xem ai ăn RAM thế nào?"<br><em>Mẫu:</em> "Em dùng <code>top</code> rồi bấm M, hoặc <code>systemd-cgtop -m</code> để xem theo dịch vụ."<br><em>Đào sâu:</em> "Vì sao xem theo dịch vụ lại hay hơn?"</li>
  <li><strong>Trung bình:</strong> "Load average là 20. Máy có quá tải không?"<br><em>Mẫu:</em> "Chưa biết. Em so với số nhân, rồi xem <code>/proc/pressure</code> để biết việc đang chờ CPU, ổ hay bộ nhớ."<br><em>Đào sâu:</em> "Load cao mà CPU thấp thì nghĩa là gì?"</li>
  <li><strong>Khó:</strong> "Nhật ký có lỗi, nhưng em nghi do chính lúc kiểm tra gây ra. Chứng minh thế nào?"<br><em>Mẫu:</em> "So giờ của dòng lỗi với giờ em gõ lệnh, xem ai ghi dòng đó, rồi gõ lại đúng lệnh một lần để thấy dòng ấy hiện thêm."<br><em>Đào sâu:</em> "Trên hệ thống thật thì gõ lại có an toàn không?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Lệnh trên máy chủ</th></tr></thead><tbody>
<tr><td>Dịch vụ nào ăn RAM</td><td><code>systemd-cgtop -m</code></td></tr>
<tr><td>Đang thiếu CPU, RAM hay ổ</td><td><code>head -1 /proc/pressure/*</code></td></tr>
<tr><td>Dịch vụ nào hỏng</td><td><code>systemctl --failed</code> và <code>systemctl --user --failed</code></td></tr>
<tr><td>Lỗi từ lần bật máy này</td><td><code>journalctl -b -p err</code></td></tr>
<tr><td>Thư mục nào to</td><td><code>sudo du -xh --max-depth=1 /var</code></td></tr>
<tr><td>Ổ và phân vùng</td><td><code>lsblk -f</code></td></tr>
<tr><td>Sức khoẻ ổ</td><td><code>sudo smartctl -H /dev/sda</code></td></tr>
</tbody></table>
<p>Hai lệnh có <code>sudo</code> trong bảng chưa chạy lúc soạn; các khối có kết quả đều chạy thật.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một máy Linux bất kỳ, kể cả WSL. Không có màn hình nền thì làm bước 3 tới 5.</p>
<ol>
  <li>Gõ <code>echo $XDG_CURRENT_DESKTOP</code>. Mở System Monitor của máy bạn, tìm ứng dụng dùng nhiều RAM nhất.</li>
  <li>Mở Filelight hoặc Disk Usage Analyzer trong thư mục nhà. Miếng to nhất là gì? Có bất ngờ không?</li>
  <li>Đọc ba dòng <code>/proc/pressure</code>. Máy bạn đang thiếu thứ gì, hay không thiếu gì?</li>
  <li>Chạy cả hai câu <code>systemctl --failed</code>. WSL không bật systemd sẽ báo lỗi, ghi lại câu báo.</li>
  <li>Đếm lỗi theo người ghi. Dòng nào là do chính bạn gây ra hôm nay?</li>
</ol>
<p><strong>Đạt khi:</strong> với mỗi cửa sổ đã mở, bạn nói được lệnh thay thế trên máy chủ.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li><code>systemctl --failed</code> không ra gì. Bạn còn chưa kiểm thứ gì?<br>A. Không còn gì, mọi dịch vụ đều ổn<br>B. Dịch vụ của riêng người dùng<br>C. Máy chủ có màn hình không<br>D. Dịch vụ trên các máy chủ khác cùng mạng</li>
  <li>Áp lực CPU avg10=46, bộ nhớ 0, ổ 0,4. Thứ gì giúp được máy này?<br>A. Thêm RAM<br>B. Ổ nhanh hơn<br>C. Tệp swap lớn hơn, để các việc có thêm chỗ<br>D. Bớt việc chạy cùng lúc, hoặc thêm CPU</li>
  <li>Bạn chỉ muốn xem các phân vùng. Cách nào an toàn nhất?<br>A. <code>lsblk -f</code><br>B. Partition Manager<br>C. Disks, cuối cùng đừng lưu<br>D. <code>fdisk</code>, vì nó là lệnh, mà lệnh thì an toàn</li>
  <li>Dòng lỗi hiện lúc 10:05. Bạn bắt đầu khám lúc 10:00. Nghĩ tới điều gì trước?<br>A. Máy đang nặng thêm<br>B. Đồng hồ sai<br>C. Có thể chính bạn gây ra<br>D. Có người khác đang đăng nhập và phá bạn</li>
  <li>Trong System Monitor của GNOME, vì sao thử End Process trước Force Stop?<br>A. Nó nhanh hơn<br>B. Nó cho chương trình thời gian lưu tệp<br>C. Force Stop lúc nào cũng cần mật khẩu quản trị<br>D. Hai cái như nhau, thứ tự chỉ là thói quen</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Màn hình nền</span><span class="v">bộ giao diện của Linux: KDE Plasma, GNOME và nhiều loại khác</span></div>
  <div class="kv"><span class="k">Slice</span><span class="v">nhóm lớn mà systemd dùng để gom dịch vụ và chương trình</span></div>
  <div class="kv"><span class="k">PSI</span><span class="v">số đo phần thời gian có việc phải chờ CPU, bộ nhớ hay ổ</span></div>
  <div class="kv"><span class="k">SMART</span><span class="v">phép tự kiểm có sẵn trong ổ đĩa</span></div>
  <div class="kv"><span class="k">Cockpit</span><span class="v">trang web để quản trị một máy chủ Linux</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Thêm --user. Dịch vụ hệ thống và dịch vụ người dùng là hai danh sách riêng.</li>
  <li><strong>D.</strong> Các việc đang chờ CPU, không chờ bộ nhớ hay ổ.</li>
  <li><strong>A.</strong> lsblk chỉ biết xem. Ba thứ kia còn sửa được phân vùng.</li>
  <li><strong>C.</strong> Lệnh và các lần thử của chính bạn cũng được ghi vào nhật ký.</li>
  <li><strong>B.</strong> End Process nhờ chương trình tự đóng. Force Stop cắt ngang.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hỏi máy dùng KDE hay GNOME trước, vì công cụ trùng tên mà khác nhau.</li>
  <li>Mỗi cửa sổ có một lệnh thay thế, và máy chủ chỉ có lệnh.</li>
  <li><code>/proc/pressure</code> nói thẳng máy đang thiếu CPU, bộ nhớ hay ổ.</li>
  <li><code>systemctl --failed</code> phải hỏi hai lần: hệ thống và người dùng.</li>
  <li>Người khám cũng tạo ra dòng lỗi. Ghi giờ bắt đầu.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6, từ lỗi 500 về đúng dòng log</a>.</p>
<a class="link-card" href="https://help.gnome.org/gnome-system-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">GNOME: System Monitor</span><span class="lc-sub">End Process, Force Stop, cách tính % CPU</span></span>
</a>
<a class="link-card" href="https://help.gnome.org/gnome-help/disk-check.html" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">GNOME: kiểm tra ổ bằng Disks</span><span class="lc-sub">đọc Overall Assessment</span></span>
</a>
<a class="link-card" href="https://docs.kernel.org/accounting/psi.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Tài liệu nhân Linux: PSI</span><span class="lc-sub">nghĩa của some, full, avg10</span></span>
</a>
<a class="link-card" href="https://cockpit-project.org" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cockpit</span><span class="lc-sub">quản trị máy chủ bằng trình duyệt</span></span>
</a>
</div>
`,
};
