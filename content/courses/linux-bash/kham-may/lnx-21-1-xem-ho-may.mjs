export default {
  title: "21.1 — \"Could you look at my computer?\": a ten-minute routine|||21.1 — \"Xem hộ cái máy với\": quy trình 10 phút, năm câu hỏi và sáu con số",
  slug: "lnx-21-1-xem-ho-may",
  type: 'LESSON',
  isFreePreview: true,
  description: "Quy trình khám một cái máy lạ bằng lệnh trên Windows, macOS, Linux: hỏi gì trước, đọc sáu con số, nói kết luận thế nào, khi nào đưa thợ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.1 · Examining and fixing computers from the command line</span>
<h2>"Could you take a look at my computer?": a ten-minute routine</h2>
<p class="lead">Your neighbour puts a laptop on the table: "You study IT, don't you? Something is off with this thing lately." You have been programming for three years, and nobody ever taught you where this conversation starts. This lesson gives you a fixed routine: ask five questions, type six commands, read six numbers, and give one decent answer. Ten minutes, the same on Windows, macOS and Linux.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Ask the right five questions before touching someone else's computer.</li>
  <li>Collect six basic numbers on all three systems with commands that change nothing.</li>
  <li>Point at the number that is wrong, and know which lesson of this chapter comes next.</li>
  <li>Explain your conclusion in three sentences that someone outside IT understands.</li>
  <li>Know when to stop and send the machine to a repair shop.</li>
</ul>
</div>
<h3>Before you touch the machine: five questions</h3>
<p>A doctor asks first and picks up the stethoscope second. So do you. "Something is off" is not a symptom yet.</p>
<ol>
  <li><strong>What happens, and what does it look like?</strong> Ask them to do it again while you watch. "Slow" can mean a slow website, a slow start, or letters appearing late. Those are three different illnesses.</li>
  <li><strong>Since when?</strong> "Since yesterday" and "since I bought it" lead in completely different directions.</li>
  <li><strong>What changed just before?</strong> An update, new software, a fall, a spill, a new network.</li>
  <li><strong>Always, or now and then?</strong> If it comes and goes, you need the exact time, so that you can match it with the logs later.</li>
  <li><strong>What is on it that could never be replaced? Is there a backup?</strong> This is the most important one. If the answer is "my children's photos, never backed up", the first job is copying the photos, not repairing the computer.</li>
</ol>
<p>Write the five answers on paper or in a note on your phone. In half an hour you will need them.</p>
<h3>Good manners are part of the skill</h3>
<p>A computer is the most private place a person owns. Lose their trust and no amount of skill will save the visit.</p>
<table><thead><tr><th>Do</th><th>Do not</th></tr></thead><tbody>
<tr><td>Keep the owner next to you and say what you are about to do</td><td>Take the laptop to your room and return an hour later</td></tr>
<tr><td>Let the owner type the password while you look away</td><td>Ask for the password, or write it down "to save time"</td></tr>
<tr><td>Open only what you need to see</td><td>Open photos, messages or browsing history</td></tr>
<tr><td>Ask before deleting or removing <strong>anything</strong></td><td>Tidy up the Downloads folder as a favour</td></tr>
<tr><td>Only read for the first ten minutes</td><td>Update things or install a "PC optimiser"</td></tr>
<tr><td>Write down everything you changed</td><td>Change five things at once and never learn which one helped</td></tr>
</tbody></table>
<div class="callout danger">
<p><strong>Stop at once, without typing anything, if you see one of these:</strong> a swollen battery, a bent case or a trackpad pushed upwards; a burning smell; a fresh liquid spill; a hard disk clicking at a steady rhythm. Switch off and unplug the charger. Never plug a swollen battery in again. This is work for a repair shop, and every extra minute of running adds risk.</p>
</div>
<h3>How the ten minutes are spent</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0–2 min</span><span class="lz-t">Ask</span><span class="lz-d">the five questions above; have them repeat the problem</span></div>
  <div class="lz-step"><span class="lz-k">2–3 min</span><span class="lz-t">Open a command line</span><span class="lz-d">an ordinary window, no administrator rights</span></div>
  <div class="lz-step"><span class="lz-k">3–6 min</span><span class="lz-t">Six numbers</span><span class="lz-d">system, uptime, disk, memory, CPU, network</span></div>
  <div class="lz-step"><span class="lz-k">6–8 min</span><span class="lz-t">Go deeper into the <strong>one</strong> worst number</span><span class="lz-d">pick the next lesson of this chapter</span></div>
  <div class="lz-step"><span class="lz-k">8–10 min</span><span class="lz-t">Say your conclusion</span><span class="lz-d">what I saw, what it means, what to do</span></div>
</div>
<p>Opening a command line quickly:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v">press <code>Win</code> + <code>X</code> and choose Terminal; or <code>Win</code> + <code>R</code>, then type <code>powershell</code></span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">press <code>Cmd</code> + <code>Space</code>, type <code>terminal</code>, press <code>Enter</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v">look for "Terminal" among the applications; Ubuntu and KDE usually have <code>Ctrl</code> + <code>Alt</code> + <code>T</code></span></div>
</div>
<h3>Six numbers on macOS</h3>
<pre><code class="language-bash">sw_vers -productVersion               # which macOS
uptime                                # up since when, how loaded
df -h /System/Volumes/Data            # disk space left
memory_pressure | tail -1             # is memory all right
ps -Aco pcpu,comm -r | head -4        # top three CPU users
ping -c 2 1.1.1.1 | tail -2           # does the Internet answer</code></pre>
<div class="out">27.2.1
22:16  up 7 days, 18:34, 22 users, load averages: 18.36 19.97 15.33
Filesystem      Size    Used   Avail Capacity iused ifree %iused  Mounted on
/dev/disk3s5   926Gi   873Gi    12Gi    99%     11M  125M    8%   /System/Volumes/Data
System-wide memory free percentage: 63%
 %CPU COMM
147.5 dartaotruntime
100.2 node
 98.4 mds_stores
2 packets transmitted, 2 packets received, 0.0% packet loss
round-trip min/avg/max/stddev = 44.898/45.489/46.080/0.591 ms</div>
<p>The six blocks answer six questions, in the order of the commands. From top to bottom: up for seven days without a restart; the data volume is <strong>99% full with 12 GB left</strong>; memory can still breathe (63% free); a few programs are working hard; the network is fine, no packets lost. The worst number stands out: the disk is nearly full.</p>
<p>On a Mac, ask about <code>/System/Volumes/Data</code>, not <code>/</code>. The <code>/</code> volume holds only the operating system and always looks roomy.</p>
<h3>Six numbers on Linux</h3>
<pre><code class="language-bash">grep PRETTY_NAME /etc/os-release      # which Linux
uptime                                # up since when, how loaded
df -h /                               # disk space left
free -h                               # memory: read the available column
ps -eo pcpu,comm --sort=-pcpu | head -4      # top three CPU users
ping -c 2 1.1.1.1 | tail -2           # does the Internet answer</code></pre>
<div class="out">PRETTY_NAME="Fedora Linux 44 (KDE Plasma Desktop Edition)"
 22:16:26 up 55 min,  4 users,  load average: 8.43, 10.48, 10.67
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1  477G  455G   21G  96% /
               total        used        free      shared  buff/cache   available
Mem:            31Gi       7.8Gi       800Mi       485Mi        23Gi        23Gi
Swap:          8.0Gi       642Mi       7.4Gi
%CPU COMMAND
 157 node
 100 chrome-headless
98.4 journalctl
2 packets transmitted, 2 received, 0% packet loss, time 1001ms
rtt min/avg/max/mdev = 41.330/41.698/42.067/0.368 ms</div>
<p>Two places are easy to misread. First, the <code>free</code> column shows only 800 MB, but <strong><code>available</code> says 23 GB</strong>: Linux borrows unused memory as a cache and gives it back on demand, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Lesson 5.2</a>. Second, <code>%CPU</code> for <code>node</code> is 157: on Linux and macOS, 100 means <strong>one core</strong> at full effort, so values above 100 are normal.</p>
<h3>Six numbers on Windows</h3>
<pre><code class="language-powershell">$os = Get-CimInstance Win32_OperatingSystem
"$($os.Caption), build $($os.BuildNumber)"      # which Windows
'Bat tu: ' + $os.LastBootUpTime.ToString('dd/MM HH:mm')      # up since when
Get-Volume -DriveLetter C | Format-Table DriveLetter, HealthStatus, @{n='ConLaiGB';e={[int]($_.SizeRemaining/1GB)}}, @{n='TongGB';e={[int]($_.Size/1GB)}}
'RAM trong: {0:N1} / {1:N1} GB' -f ($os.FreePhysicalMemory/1MB), ($os.TotalVisibleMemorySize/1MB)
Get-Process | Sort-Object CPU -Descending | Select-Object -First 3 Name, CPU      # CPU here means SECONDS used so far
Test-Connection 1.1.1.1 -Count 2 | Select-Object Address, ResponseTime</code></pre>
<div class="out">Microsoft Windows 11 Home Single Language, build 26300
Bat tu: 28/12 20:57

DriveLetter HealthStatus ConLaiGB TongGB
----------- ------------ -------- ------
          C Healthy           230    476

RAM trong: 20.4 / 31.4 GB

Name               CPU
----               ---
dwm           822.4375
services       502.125
SearchIndexer 414.8125

Address ResponseTime
------- ------------
1.1.1.1           44
1.1.1.1           42</div>
<p>This machine is healthy: 230 GB left on C, 20 GB of memory, 44 milliseconds to the Internet.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the <code>CPU</code> column of <code>Get-Process</code> is not a percentage.</strong> It is the total number of CPU <strong>seconds</strong> the program has used since it started. <code>dwm</code> is first with 822 seconds simply because it has been running since the machine was switched on. Do not blame it for being slow today. How to see the percentage right now is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Lesson 21.3</a>.</p></div>
<h3>Which numbers are normal, and which should worry you</h3>
<table><thead><tr><th>Number</th><th>Fine</th><th>Watch</th><th>Worry</th><th>Go to</th></tr></thead><tbody>
<tr><td>Operating system</td><td>still receives updates</td><td>support ends soon</td><td>no more updates</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">21.2</a></td></tr>
<tr><td>Uptime</td><td>a few days</td><td>weeks, with updates waiting</td><td>it restarts by itself</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6</a></td></tr>
<tr><td>Free disk space</td><td>above 15%</td><td>5–15%</td><td>below 5%, or below 10 GB</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a></td></tr>
<tr><td>Usable memory</td><td>above 25%</td><td>10–25%</td><td>below 10% and the machine stutters</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a></td></tr>
<tr><td>CPU while idle</td><td>almost resting</td><td>one program eats a whole core</td><td>several cores, for a long time, unasked</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a></td></tr>
<tr><td><code>ping</code> 1.1.1.1</td><td>0% loss</td><td>a few percent lost</td><td>everything lost</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5</a></td></tr>
</tbody></table>
<p>These limits come from experience and tell you where to look first. They are not any manufacturer's standard. A computer that uses all its CPU for two hours while exporting a film is working, not ill.</p>
<h3>Follow one number only</h3>
<p>Beginners see three bad things and fix all three. Do not. Choose the number that <strong>matches the story</strong>. She says "I can't save photos" and the disk has 1 GB left: a match, go into the disk. She says "websites are slow" and the disk has 1 GB left: worth mentioning, but check the network first.</p>
<p>If all six numbers look good and the machine still feels wrong, you have learned something useful: the fault is not in the basics. Go back to question 1, have them repeat the problem, and this time note the clock and open the logs.</p>
<h3>Save the result so you can compare</h3>
<p>Save the output in a file on their machine, with the date and time. Next visit you can compare "that day" with "today".</p>
<pre><code class="language-bash">cd ~
tep="kham-$(date +%Y%m%d-%H%M).txt"
{ date; uptime; df -h /System/Volumes/Data; } &gt; "$tep"      # several commands, one file
ls -l kham-*.txt | awk '{print $5, $NF}' | tail -1</code></pre>
<div class="out">261 kham-20261228-2224.txt</div>
<p>Tell the owner that you left a file and where it is, and skim it before sending it to anyone: command output often contains user names, computer names and network addresses.</p>
<h3>Say your conclusion in three sentences</h3>
<p>The person does not need to know how <code>available</code> differs from <code>free</code>. They need three sentences: <strong>what I saw, what it means, what to do.</strong></p>
<table><thead><tr><th>Easy to understand</th><th>Frightening</th></tr></thead><tbody>
<tr><td>"Your disk has 1 GB left out of 256. The computer has no room for its temporary files, so it stutters. Let's copy the photos to an external drive and then remove some old films; you choose which."</td><td>"Your SSD is basically full, we should clean and reinstall Windows."</td></tr>
<tr><td>"I don't see anything unusual yet. Next time it freezes, look at the clock and text me."</td><td>"Your computer is fine."</td></tr>
<tr><td>"This battery is swelling. Please don't charge it again, and take it to a shop tomorrow for a new one. Your photos are safe."</td><td>"Oh no, it's about to explode!"</td></tr>
</tbody></table>
<p>Say what you are <strong>not sure</strong> about too. "I think it is the full disk; after cleaning we look again, and if it is still slow then I was wrong" is more convincing than false certainty.</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>Any danger sign from the red box above.</li>
  <li>The disk reports trouble and there is no copy of the data: copy the most important files first, then stop. Do not run more tests.</li>
  <li>The case has to be opened and you have never done it, especially under warranty.</li>
  <li><strong>It belongs to a company or a school.</strong> Send it to their IT department. Removing the wrong management software gets the owner into trouble.</li>
  <li>You tried two directions and both were wrong. Saying so and recommending someone else is a good outcome.</li>
</ul>
<h3>Going further: when this is your paid job</h3>
<p>At a help desk the routine stays the same, with four additions:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">The ticket</div><div class="lz-nsub">The five answers and six numbers go into the ticket. The next person can continue without asking again.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Exact times</div><div class="lz-nsub">Record the time and the time zone for each step. Logs help only when you know which minute to search.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🖥️</span><div class="lz-nbody"><div class="lz-ntitle">Remote help</div><div class="lz-nsub">Use the tool your company allows; the user approves every session and can see what you do.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔁</span><div class="lz-nbody"><div class="lz-ntitle">One change at a time</div><div class="lz-nsub">Change one thing, test, record the result, then change the next.</div></div></div>
</div>
<p>By the twentieth time you type these six commands you will want them in one. That is <code>khammay</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">Lesson 21.9</a>. For servers, the sixty-second sweep is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-1-phuong-phap">Lesson 12.1</a>.</p>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A user says the computer is slow. What do you do first?"<br><em>Sample:</em> "I ask what is slow, since when, and what changed, and I have them show me. Then I look at disk, memory, CPU and network without changing anything."<br><em>Follow-up:</em> "And if all four look fine?"</li>
  <li><strong>Intermediate:</strong> "The disk has 2% left and the CPU is at 100%. Which first?"<br><em>Sample:</em> "Whichever matches the story, and whichever could cause the other. A full disk makes programs retry over and over, which raises the CPU. I deal with the disk and measure the CPU again."<br><em>Follow-up:</em> "What must you be sure of before deleting anything?"</li>
  <li><strong>Hard:</strong> "The user is annoyed and wants Windows reinstalled now."<br><em>Sample:</em> "I check that the data is backed up, because a reinstall cannot be undone. I say what I have seen and ask for ten minutes to find the cause. If we still reinstall, I first record versions, programs and licences."<br><em>Follow-up:</em> "When is reinstalling really the right choice?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>System name and version</td><td><code>Get-CimInstance Win32_OperatingSystem</code></td><td><code>sw_vers</code></td><td><code>cat /etc/os-release</code></td></tr>
<tr><td>Up since when</td><td><code>(Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></td><td><code>uptime</code></td><td><code>uptime</code></td></tr>
<tr><td>Disk space left</td><td><code>Get-Volume</code></td><td><code>df -h /System/Volumes/Data</code></td><td><code>df -h</code></td></tr>
<tr><td>Memory left</td><td><code>FreePhysicalMemory</code> in the first command, in KB</td><td><code>memory_pressure</code></td><td><code>free -h</code></td></tr>
<tr><td>Who uses the CPU</td><td>see Lesson 21.3</td><td><code>ps -Aco pcpu,comm -r</code></td><td><code>ps -eo pcpu,comm --sort=-pcpu</code></td></tr>
<tr><td>Does the Internet answer</td><td><code>Test-Connection 1.1.1.1</code></td><td><code>ping -c 2 1.1.1.1</code></td><td><code>ping -c 2 1.1.1.1</code></td></tr>
</tbody></table>
<p>All of these were run for real while writing this lesson, on a Mac, a Fedora machine and a Windows 11 laptop. None of them needs administrator rights.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own computer and, if possible, that of a relative who agrees.</p>
<ol>
  <li>Run the six commands on your machine. Write down six numbers and one word for each: fine, watch or worry.</li>
  <li>Save the output in a file with the date and time in its name. Open it and look for user names or addresses.</li>
  <li>Ask a relative the five questions about their computer. Write their exact words; do not translate them into IT language.</li>
  <li>Take the worst number of your machine and write the three-sentence conclusion as if to your neighbour. Read it to someone outside IT and ask what they understood.</li>
  <li>Turn off the screen and recite the five questions and the six numbers.</li>
</ol>
<p><strong>Done when:</strong> the listener repeats your meaning correctly, and you can name the command behind each number.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Your aunt says "it is slow". What is the best first move?<br>A. Restart it and see<br>B. Install a cleaning program<br>C. Ask her to show you what is slow<br>D. Run <code>top</code> straight away and look for the highest number</li>
  <li>On Linux, <code>free</code> shows 800 MB and <code>available</code> shows 23 GB. Is memory the problem?<br>A. No: 23 GB can still be handed out<br>B. Yes: under 1 GB is always too little<br>C. Yes: the two numbers should be equal on a healthy machine<br>D. Impossible to say without administrator rights</li>
  <li><code>Get-Process</code> lists <code>dwm</code> first with CPU 822. What does 822 mean?<br>A. It is using 822% of one core right now<br>B. It uses 822 MB<br>C. It has 822 open windows and files<br>D. It has used 822 seconds of CPU since it started</li>
  <li>The laptop's trackpad is pushed up and the case no longer closes flat. What do you do?<br>A. Check the battery report first, then decide<br>B. Switch off, unplug, and send it to a shop<br>C. Charge it fully so the photos can be copied<br>D. Press the case flat and keep it closed</li>
  <li>Three numbers look bad at once. Which one do you follow?<br>A. The one you know best how to fix<br>B. All three, to save time<br>C. The one that matches what the owner described<br>D. The one printed first</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Symptom</span><span class="v">what the user sees; not yet the cause</span></div>
  <div class="kv"><span class="k">Load</span><span class="v">how much work is running or waiting, on Linux and macOS</span></div>
  <div class="kv"><span class="k"><code>available</code></span><span class="v">the memory that can really still be given to programs</span></div>
  <div class="kv"><span class="k">Packet loss</span><span class="v">the share of packets that never got an answer</span></div>
  <div class="kv"><span class="k">Ticket</span><span class="v">the record of one support job, from report to finish</span></div>
  <div class="kv"><span class="k">MDM</span><span class="v">software a company uses to manage its employees' machines</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> "Slow" may be a website, the start-up or typing. Watching it once tells you which number to check.</li>
  <li><strong>A.</strong> Linux fills unused memory with cache and gives it back on demand. Read <code>available</code>.</li>
  <li><strong>D.</strong> The column adds up seconds. A program that has run all day can lead the list while doing almost nothing now.</li>
  <li><strong>B.</strong> These are signs of a swollen battery. No command can make it safe, and charging is the worst choice.</li>
  <li><strong>C.</strong> Changing three things at once also hides which one helped. Mention the others, fix one, measure again.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Ask five questions first. The most important: what could never be replaced, and is it backed up?</li>
  <li>Only read for ten minutes. Six numbers: system, uptime, disk, memory, CPU, network.</li>
  <li>Go deeper into one number, the one that matches the story.</li>
  <li>Conclude in three sentences: what I saw, what it means, what to do. Include what you are unsure of.</li>
  <li>Swollen battery, burning smell, spill, clicking disk: stop and hand it over.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">21.2, what machine is this, and is it still any good</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/samples/collecting-information-about-computers" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: collecting information about computers with PowerShell</span><span class="lc-sub">the everyday <code>Get-CimInstance</code> commands</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/terminal/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Terminal User Guide</span><span class="lc-sub">opening, configuring and using Terminal on a Mac</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/free.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">free(1)</span><span class="lc-sub">why you read <code>available</code> and not <code>free</code></span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.1 · Khám và chữa máy bằng lệnh</span>
<h2>"Xem hộ cái máy với": quy trình 10 phút</h2>
<p class="lead">Cô hàng xóm đặt cái laptop xuống bàn: "Cháu học IT à? Xem hộ cô, dạo này nó cứ sao sao ấy." Bạn học lập trình ba năm, nhưng không ai dạy câu này phải bắt đầu từ đâu. Bài này cho bạn một quy trình cố định: hỏi năm câu, gõ sáu lệnh, đọc sáu con số, rồi nói được một câu trả lời tử tế. Mười phút, trên Windows, macOS hay Linux đều vậy.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Hỏi đúng năm câu trước khi chạm vào máy của người khác.</li>
  <li>Lấy sáu con số cơ bản trên cả ba hệ bằng lệnh, không sửa gì.</li>
  <li>Chỉ ra con số nào bất thường và nên đi tiếp vào bài nào của chương.</li>
  <li>Nói kết luận bằng ba câu mà người không học IT vẫn hiểu.</li>
  <li>Biết lúc nào phải dừng tay và đưa máy cho thợ.</li>
</ul>
</div>
<h3>Trước khi chạm vào máy: năm câu hỏi</h3>
<p>Bác sĩ hỏi bệnh trước rồi mới cầm ống nghe. Bạn cũng vậy. "Sao sao ấy" chưa phải là triệu chứng.</p>
<ol>
  <li><strong>Chuyện gì xảy ra, trông thế nào?</strong> Nhờ họ làm lại cho bạn xem. "Chậm" có thể là web chậm, mở máy lâu, hay gõ chữ bị trễ. Ba bệnh khác nhau.</li>
  <li><strong>Từ bao giờ?</strong> "Từ hôm qua" và "từ lúc mua" dẫn tới hai hướng khác hẳn.</li>
  <li><strong>Trước đó có gì đổi?</strong> Cập nhật, cài thêm phần mềm, rơi máy, đổ nước, đổi mạng.</li>
  <li><strong>Lúc nào cũng bị hay thỉnh thoảng?</strong> Thỉnh thoảng thì cần giờ chính xác, để lát nữa đối chiếu với nhật ký.</li>
  <li><strong>Trong máy có gì mất thì không lấy lại được? Đã sao lưu chưa?</strong> Đây là câu quan trọng nhất. Nếu câu trả lời là "ảnh con cô, chưa sao lưu bao giờ" thì việc đầu tiên là chép ảnh ra, không phải chữa máy.</li>
</ol>
<p>Ghi năm câu trả lời ra giấy hoặc một ghi chú trên điện thoại. Nửa tiếng sau bạn sẽ cần chúng.</p>
<h3>Phép lịch sự cũng là kỹ thuật</h3>
<p>Máy tính là chỗ riêng tư nhất của một người. Làm mất lòng tin thì chữa giỏi mấy cũng hỏng việc.</p>
<table><thead><tr><th>Nên</th><th>Không nên</th></tr></thead><tbody>
<tr><td>Để chủ máy ngồi cạnh, nói mình sắp làm gì</td><td>Cầm máy về phòng, một tiếng sau mang ra</td></tr>
<tr><td>Để chủ máy tự gõ mật khẩu, mình quay đi</td><td>Hỏi mật khẩu, hay ghi lại "cho tiện"</td></tr>
<tr><td>Mở đúng thứ cần xem</td><td>Mở ảnh, tin nhắn, lịch sử duyệt web</td></tr>
<tr><td>Hỏi trước khi xoá hay gỡ <strong>bất cứ</strong> thứ gì</td><td>Dọn "hộ" thư mục Downloads</td></tr>
<tr><td>Mười phút đầu chỉ đọc, không sửa</td><td>Cập nhật, cài thêm phần mềm "tối ưu máy"</td></tr>
<tr><td>Ghi lại mọi thứ mình đã đổi</td><td>Đổi năm thứ một lúc rồi không biết cái nào có tác dụng</td></tr>
</tbody></table>
<div class="callout danger">
<p><strong>Dừng ngay, không gõ lệnh nào, nếu thấy một trong các dấu hiệu này:</strong> pin phồng, thân máy cong hoặc bàn di chuột bị đẩy lên; mùi khét; vừa đổ nước; ổ cứng kêu lạch cạch đều đều. Tắt máy, rút sạc. Pin phồng thì tuyệt đối không cắm sạc lại. Đây là việc của thợ, mỗi phút máy chạy thêm là một phút rủi ro.</p>
</div>
<h3>Mười phút chia thế nào</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0–2 phút</span><span class="lz-t">Hỏi</span><span class="lz-d">năm câu ở trên, nhờ họ làm lại lỗi</span></div>
  <div class="lz-step"><span class="lz-k">2–3 phút</span><span class="lz-t">Mở dòng lệnh</span><span class="lz-d">cửa sổ thường, không cần quyền quản trị</span></div>
  <div class="lz-step"><span class="lz-k">3–6 phút</span><span class="lz-t">Sáu con số</span><span class="lz-d">hệ điều hành, bật bao lâu, ổ, RAM, CPU, mạng</span></div>
  <div class="lz-step"><span class="lz-k">6–8 phút</span><span class="lz-t">Đi sâu vào <strong>một</strong> con số xấu nhất</span><span class="lz-d">chọn bài tiếp theo trong chương</span></div>
  <div class="lz-step"><span class="lz-k">8–10 phút</span><span class="lz-t">Nói kết luận</span><span class="lz-d">thấy gì, nghĩa là gì, nên làm gì</span></div>
</div>
<p>Mở dòng lệnh thật nhanh:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v">bấm <code>Win</code> + <code>X</code> rồi chọn Terminal; hoặc <code>Win</code> + <code>R</code>, gõ <code>powershell</code></span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">bấm <code>Cmd</code> + <code>Space</code>, gõ <code>terminal</code>, <code>Enter</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v">tìm "Terminal" trong danh sách ứng dụng; Ubuntu và KDE thường có sẵn phím <code>Ctrl</code> + <code>Alt</code> + <code>T</code></span></div>
</div>
<h3>Sáu con số trên macOS</h3>
<pre><code class="language-bash">sw_vers -productVersion               # máy chạy macOS nào
uptime                                # bật từ bao giờ, tải bao nhiêu
df -h /System/Volumes/Data            # ổ còn bao nhiêu
memory_pressure | tail -1             # RAM còn thở được không
ps -Aco pcpu,comm -r | head -4        # ba chương trình ăn CPU nhất
ping -c 2 1.1.1.1 | tail -2           # có ra được Internet không</code></pre>
<div class="out">27.2.1
22:16  up 7 days, 18:34, 22 users, load averages: 18.36 19.97 15.33
Filesystem      Size    Used   Avail Capacity iused ifree %iused  Mounted on
/dev/disk3s5   926Gi   873Gi    12Gi    99%     11M  125M    8%   /System/Volumes/Data
System-wide memory free percentage: 63%
 %CPU COMM
147.5 dartaotruntime
100.2 node
 98.4 mds_stores
2 packets transmitted, 2 packets received, 0.0% packet loss
round-trip min/avg/max/stddev = 44.898/45.489/46.080/0.591 ms</div>
<p>Sáu khối trên trả lời sáu câu, theo đúng thứ tự lệnh. Đọc từ trên xuống: máy bật bảy ngày chưa khởi động lại; ổ dữ liệu <strong>đầy 99%, còn 12 GB</strong>; RAM còn thở được (63% trống); vài chương trình đang làm việc nặng; mạng tốt, không mất gói nào. Con số xấu nhất nhảy ra ngay: ổ sắp đầy.</p>
<p>Trên Mac, nhớ hỏi <code>/System/Volumes/Data</code> chứ đừng hỏi <code>/</code>. Phân vùng <code>/</code> chỉ chứa hệ điều hành và luôn trông trống trải.</p>
<h3>Sáu con số trên Linux</h3>
<pre><code class="language-bash">grep PRETTY_NAME /etc/os-release      # bản Linux nào
uptime                                # bật từ bao giờ, tải bao nhiêu
df -h /                               # ổ còn bao nhiêu
free -h                               # RAM: đọc cột available
ps -eo pcpu,comm --sort=-pcpu | head -4      # ba chương trình ăn CPU nhất
ping -c 2 1.1.1.1 | tail -2           # có ra được Internet không</code></pre>
<div class="out">PRETTY_NAME="Fedora Linux 44 (KDE Plasma Desktop Edition)"
 22:16:26 up 55 min,  4 users,  load average: 8.43, 10.48, 10.67
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1  477G  455G   21G  96% /
               total        used        free      shared  buff/cache   available
Mem:            31Gi       7.8Gi       800Mi       485Mi        23Gi        23Gi
Swap:          8.0Gi       642Mi       7.4Gi
%CPU COMMAND
 157 node
 100 chrome-headless
98.4 journalctl
2 packets transmitted, 2 received, 0% packet loss, time 1001ms
rtt min/avg/max/mdev = 41.330/41.698/42.067/0.368 ms</div>
<p>Hai chỗ hay đọc nhầm. Thứ nhất, cột <code>free</code> của RAM chỉ còn 800 MB nhưng cột <strong><code>available</code> còn 23 GB</strong>: Linux mượn RAM trống làm bộ nhớ đệm và trả lại khi cần, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Bài 5.2</a>. Thứ hai, <code>%CPU</code> của <code>node</code> là 157: trên Linux và macOS, 100 nghĩa là <strong>một nhân</strong> chạy hết sức, nên số này vượt 100 là bình thường.</p>
<h3>Sáu con số trên Windows</h3>
<pre><code class="language-powershell">$os = Get-CimInstance Win32_OperatingSystem
"$($os.Caption), build $($os.BuildNumber)"      # bản Windows nào
'Bat tu: ' + $os.LastBootUpTime.ToString('dd/MM HH:mm')      # bật từ bao giờ
Get-Volume -DriveLetter C | Format-Table DriveLetter, HealthStatus, @{n='ConLaiGB';e={[int]($_.SizeRemaining/1GB)}}, @{n='TongGB';e={[int]($_.Size/1GB)}}
'RAM trong: {0:N1} / {1:N1} GB' -f ($os.FreePhysicalMemory/1MB), ($os.TotalVisibleMemorySize/1MB)
Get-Process | Sort-Object CPU -Descending | Select-Object -First 3 Name, CPU      # CPU ở đây là số GIÂY đã dùng
Test-Connection 1.1.1.1 -Count 2 | Select-Object Address, ResponseTime</code></pre>
<div class="out">Microsoft Windows 11 Home Single Language, build 26300
Bat tu: 28/12 20:57

DriveLetter HealthStatus ConLaiGB TongGB
----------- ------------ -------- ------
          C Healthy           230    476

RAM trong: 20.4 / 31.4 GB

Name               CPU
----               ---
dwm           822.4375
services       502.125
SearchIndexer 414.8125

Address ResponseTime
------- ------------
1.1.1.1           44
1.1.1.1           42</div>
<p>Máy này khoẻ: ổ C còn 230 GB, RAM còn 20 GB, mạng 44 mili giây.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cột <code>CPU</code> của <code>Get-Process</code> không phải phần trăm.</strong> Đó là tổng số <strong>giây</strong> CPU mà chương trình đã dùng từ lúc được bật. <code>dwm</code> đứng đầu với 822 giây chỉ vì nó chạy từ lúc mở máy. Đừng vội kết luận nó đang làm máy chậm. Cách xem phần trăm ngay lúc này ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Bài 21.3</a>.</p></div>
<h3>Số nào là bình thường, số nào đáng lo</h3>
<table><thead><tr><th>Con số</th><th>Ổn</th><th>Để ý</th><th>Lo thật</th><th>Đi tiếp</th></tr></thead><tbody>
<tr><td>Hệ điều hành</td><td>còn được cập nhật</td><td>sắp hết hạn</td><td>hết hạn cập nhật</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">21.2</a></td></tr>
<tr><td>Bật bao lâu</td><td>vài ngày</td><td>vài tuần, có cập nhật đang chờ</td><td>tự khởi động lại mà chủ máy không bấm</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6</a></td></tr>
<tr><td>Ổ còn trống</td><td>trên 15%</td><td>5–15%</td><td>dưới 5%, hoặc dưới 10 GB</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a></td></tr>
<tr><td>RAM còn dùng được</td><td>trên 25%</td><td>10–25%</td><td>dưới 10% và máy giật</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a></td></tr>
<tr><td>CPU lúc không làm gì</td><td>gần như nghỉ</td><td>một chương trình ăn trọn một nhân</td><td>nhiều nhân, kéo dài, không ai yêu cầu</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a></td></tr>
<tr><td><code>ping</code> 1.1.1.1</td><td>0% mất gói</td><td>mất vài phần trăm</td><td>mất hết</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5</a></td></tr>
</tbody></table>
<p>Các ngưỡng này là kinh nghiệm để biết nên nhìn vào đâu trước, không phải tiêu chuẩn của hãng nào. Một máy biên tập phim dùng hết CPU trong hai tiếng là đang làm việc, không phải bị bệnh.</p>
<h3>Chỉ đi vào một con số</h3>
<p>Người mới hay thấy ba thứ xấu là sửa cả ba. Đừng. Chọn con số <strong>khớp với lời kể</strong>. Cô kêu "lưu ảnh không được" và ổ còn 1 GB: khớp, đi vào ổ. Cô kêu "web chậm" mà ổ còn 1 GB: đáng nhắc, nhưng vẫn phải kiểm mạng trước.</p>
<p>Nếu cả sáu số đều đẹp mà máy vẫn "sao sao", bạn đã biết được một điều có ích: lỗi không nằm ở phần cơ bản. Quay lại câu hỏi 1, nhờ họ làm lại lỗi, và lần này nhìn giờ rồi mở nhật ký.</p>
<h3>Lưu lại để so sánh</h3>
<p>Chép kết quả ra tệp trong máy của họ, có ngày giờ. Lần sau quay lại, bạn so được "hôm đó" với "hôm nay".</p>
<pre><code class="language-bash">cd ~
tep="kham-$(date +%Y%m%d-%H%M).txt"
{ date; uptime; df -h /System/Volumes/Data; } &gt; "$tep"      # gom nhiều lệnh vào một tệp
ls -l kham-*.txt | awk '{print $5, $NF}' | tail -1</code></pre>
<div class="out">261 kham-20261228-2224.txt</div>
<p>Nhớ nói cho chủ máy biết bạn vừa để lại một tệp ở đâu, và đọc lướt nội dung trước khi gửi cho ai: kết quả lệnh hay kèm tên người dùng, tên máy, địa chỉ mạng.</p>
<h3>Nói kết luận bằng ba câu</h3>
<p>Người nhờ không cần biết <code>available</code> khác <code>free</code>. Họ cần ba câu: <strong>thấy gì, nghĩa là gì, nên làm gì.</strong></p>
<table><thead><tr><th>Nghe là hiểu</th><th>Nghe là sợ</th></tr></thead><tbody>
<tr><td>"Ổ của cô còn 1 GB trên 256. Máy không còn chỗ ghi tạm nên mới giật. Mình chép ảnh sang ổ ngoài rồi xoá mấy phim cũ, cô chọn giúp cháu nhé."</td><td>"SSD của cô gần full, chắc phải clean rồi reinstall Windows."</td></tr>
<tr><td>"Cháu chưa thấy gì bất thường. Lúc nào nó đứng nữa, cô nhìn giờ rồi nhắn cháu."</td><td>"Máy cô bình thường mà."</td></tr>
<tr><td>"Pin này đang phồng. Cô đừng cắm sạc nữa, mai mang ra tiệm thay pin. Ảnh của cô vẫn còn nguyên."</td><td>"Chết rồi, máy cô sắp nổ!"</td></tr>
</tbody></table>
<p>Nói cả phần mình <strong>không chắc</strong>. "Cháu nghĩ do ổ đầy, dọn xong mình xem lại, nếu vẫn chậm thì cháu đoán sai" nghe đáng tin hơn một câu chắc nịch.</p>
<h3>Khi nào dừng và đưa thợ</h3>
<ul>
  <li>Các dấu hiệu nguy hiểm ở khung đỏ phía trên.</li>
  <li>Ổ báo sắp hỏng mà dữ liệu chưa có bản sao: chép dữ liệu quan trọng nhất ra trước, rồi dừng. Đừng chạy thêm phép kiểm nào.</li>
  <li>Phải mở máy ra mà bạn chưa từng làm, nhất là khi máy còn bảo hành.</li>
  <li><strong>Máy của công ty hay trường.</strong> Đưa cho bộ phận IT của họ. Bạn gỡ nhầm một phần mềm quản lý là rắc rối cho chủ máy.</li>
  <li>Bạn đã thử hai hướng và cả hai đều sai. Nói thật và giới thiệu người khác là một kết quả tốt.</li>
</ul>
<h3>Nâng cao: khi đây là việc được trả lương</h3>
<p>Ở bàn hỗ trợ kỹ thuật, quy trình này vẫn vậy, thêm bốn thứ:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🎫</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu (ticket)</div><div class="lz-nsub">Năm câu trả lời và sáu con số được dán vào phiếu. Người tiếp theo đọc là làm tiếp được, không hỏi lại từ đầu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Giờ chính xác</div><div class="lz-nsub">Ghi giờ kèm múi giờ cho từng việc. Nhật ký chỉ có ích khi bạn biết tìm quanh giờ nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🖥️</span><div class="lz-nbody"><div class="lz-ntitle">Làm từ xa</div><div class="lz-nsub">Dùng công cụ được công ty cho phép, người dùng bấm đồng ý mỗi phiên, và nhìn thấy bạn đang làm gì.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔁</span><div class="lz-nbody"><div class="lz-ntitle">Một lần một thay đổi</div><div class="lz-nsub">Đổi một thứ, thử lại, ghi kết quả, rồi mới đổi thứ tiếp theo.</div></div></div>
</div>
<p>Khi phải gõ sáu lệnh này lần thứ hai mươi, bạn sẽ muốn gói lại thành một. Đó là <code>khammay</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">Bài 21.9</a>. Còn với máy chủ, cuộc quét 60 giây đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-1-phuong-phap">Bài 12.1</a>.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Người dùng báo máy chậm. Em làm gì đầu tiên?"<br><em>Mẫu:</em> "Em hỏi chậm khi làm gì, từ bao giờ, trước đó có đổi gì, rồi nhờ họ làm lại cho em xem. Sau đó em xem ổ, RAM, CPU, mạng, chưa sửa gì."<br><em>Đào sâu:</em> "Cả bốn số đều đẹp thì sao?"</li>
  <li><strong>Trung bình:</strong> "Em thấy ổ còn 2% và CPU đang 100%. Sửa cái nào trước?"<br><em>Mẫu:</em> "Em xem cái nào khớp với lời kể, và cái nào có thể gây ra cái kia. Ổ đầy làm nhiều chương trình thử lại liên tục nên CPU cũng cao. Em xử lý ổ rồi đo lại CPU."<br><em>Đào sâu:</em> "Trước khi xoá gì, em cần chắc điều gì?"</li>
  <li><strong>Khó:</strong> "Người dùng đang bực, đòi cài lại Windows ngay."<br><em>Mẫu:</em> "Em xác nhận dữ liệu đã có bản sao chưa, vì cài lại không quay ngược được. Em nói điều đã thấy, xin mười phút tìm nguyên nhân. Nếu vẫn cài lại, em ghi lại phiên bản, phần mềm, giấy phép trước."<br><em>Đào sâu:</em> "Khi nào cài lại thật sự là lựa chọn đúng?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Tên và bản hệ điều hành</td><td><code>Get-CimInstance Win32_OperatingSystem</code></td><td><code>sw_vers</code></td><td><code>cat /etc/os-release</code></td></tr>
<tr><td>Bật từ bao giờ</td><td><code>(Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></td><td><code>uptime</code></td><td><code>uptime</code></td></tr>
<tr><td>Ổ còn bao nhiêu</td><td><code>Get-Volume</code></td><td><code>df -h /System/Volumes/Data</code></td><td><code>df -h</code></td></tr>
<tr><td>RAM còn bao nhiêu</td><td><code>FreePhysicalMemory</code> ở lệnh đầu, đơn vị KB</td><td><code>memory_pressure</code></td><td><code>free -h</code></td></tr>
<tr><td>Chương trình ăn CPU</td><td>xem Bài 21.3</td><td><code>ps -Aco pcpu,comm -r</code></td><td><code>ps -eo pcpu,comm --sort=-pcpu</code></td></tr>
<tr><td>Ra được Internet không</td><td><code>Test-Connection 1.1.1.1</code></td><td><code>ping -c 2 1.1.1.1</code></td><td><code>ping -c 2 1.1.1.1</code></td></tr>
</tbody></table>
<p>Tất cả đã chạy thật khi soạn bài, trên một máy Mac, một máy Fedora và một laptop Windows 11. Không lệnh nào cần quyền quản trị.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn, và nếu được, máy của một người thân đồng ý cho bạn xem.</p>
<ol>
  <li>Chạy sáu lệnh trên máy mình. Viết ra sáu con số, mỗi số một chữ: ổn, để ý, hay lo.</li>
  <li>Lưu kết quả vào tệp có ngày giờ trong tên. Mở ra, tìm xem có chỗ nào lộ tên người dùng hay địa chỉ không.</li>
  <li>Hỏi một người thân năm câu hỏi về máy của họ. Ghi lại nguyên văn, đừng "dịch" sang lời IT.</li>
  <li>Chọn con số xấu nhất của máy bạn, viết kết luận ba câu như nói với cô hàng xóm. Đọc cho một người không học IT nghe, hỏi họ hiểu gì.</li>
  <li>Tắt màn hình, tự kể lại năm câu hỏi và sáu con số.</li>
</ol>
<p><strong>Đạt khi:</strong> người nghe nói lại đúng ý bạn, và bạn chỉ ra được lệnh nào cho ra từng con số.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Dì bạn nói "máy chậm lắm". Bước đầu tiên tốt nhất là gì?<br>A. Khởi động lại rồi xem sao<br>B. Cài một phần mềm dọn máy<br>C. Nhờ dì làm lại cho xem chậm ở đâu<br>D. Chạy ngay <code>top</code> và tìm con số cao nhất</li>
  <li>Trên Linux, <code>free</code> còn 800 MB và <code>available</code> còn 23 GB. RAM có phải thủ phạm không?<br>A. Không: vẫn còn 23 GB cấp được<br>B. Có: dưới 1 GB luôn là quá ít<br>C. Có: máy khoẻ thì hai số phải bằng nhau<br>D. Không thể biết nếu thiếu quyền quản trị</li>
  <li><code>Get-Process</code> xếp <code>dwm</code> đứng đầu với CPU 822. Số 822 nghĩa là gì?<br>A. Nó đang dùng 822% của một nhân<br>B. Nó dùng 822 MB<br>C. Nó đang mở 822 cửa sổ và tệp<br>D. Nó đã dùng 822 giây CPU từ lúc được bật</li>
  <li>Bàn di chuột của laptop bị đẩy lên, nắp không khép phẳng được nữa. Bạn làm gì?<br>A. Xem báo cáo pin trước rồi quyết định<br>B. Tắt máy, rút sạc, đưa ra tiệm<br>C. Sạc đầy để còn chép ảnh ra<br>D. Ép cho phẳng rồi đóng lại</li>
  <li>Ba con số cùng xấu. Bạn đi theo con số nào?<br>A. Con số bạn biết sửa nhất<br>B. Cả ba, cho nhanh<br>C. Con số khớp với lời chủ máy kể<br>D. Con số được in ra đầu tiên</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Triệu chứng</span><span class="v">điều người dùng thấy, chưa phải nguyên nhân</span></div>
  <div class="kv"><span class="k">Tải (load)</span><span class="v">số việc đang chạy hoặc đang chờ, trên Linux và macOS</span></div>
  <div class="kv"><span class="k"><code>available</code></span><span class="v">phần RAM thật sự còn cấp được cho chương trình</span></div>
  <div class="kv"><span class="k">Mất gói (packet loss)</span><span class="v">phần trăm gói tin gửi đi mà không có trả lời</span></div>
  <div class="kv"><span class="k">Ticket</span><span class="v">phiếu ghi một việc cần hỗ trợ, từ lúc báo tới lúc xong</span></div>
  <div class="kv"><span class="k">MDM</span><span class="v">phần mềm để công ty quản lý máy của nhân viên</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> "Chậm" có thể là trang web, lúc mở máy hay lúc gõ chữ. Nhìn tận mắt một lần là biết nên kiểm con số nào.</li>
  <li><strong>A.</strong> Linux lấy RAM trống làm bộ nhớ đệm và trả lại khi cần. Hãy đọc <code>available</code>.</li>
  <li><strong>D.</strong> Cột này cộng dồn số giây. Chương trình chạy cả ngày có thể đứng đầu dù lúc này gần như không làm gì.</li>
  <li><strong>B.</strong> Đó là dấu hiệu pin phồng. Không lệnh nào làm nó an toàn được, và sạc thêm là cách tệ nhất.</li>
  <li><strong>C.</strong> Đổi ba thứ cùng lúc thì không biết thứ nào có tác dụng. Nhắc hai số kia, sửa một, rồi đo lại.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hỏi năm câu trước. Câu quan trọng nhất: dữ liệu nào mất là không lấy lại được, đã sao lưu chưa?</li>
  <li>Mười phút đầu chỉ đọc. Sáu con số: hệ điều hành, bật bao lâu, ổ, RAM, CPU, mạng.</li>
  <li>Đi sâu vào một con số, cái khớp với lời kể.</li>
  <li>Kết luận ba câu: thấy gì, nghĩa là gì, nên làm gì. Nói cả phần chưa chắc.</li>
  <li>Pin phồng, mùi khét, đổ nước, ổ kêu: dừng và đưa thợ.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">21.2, máy này là máy gì, còn dùng tốt không</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/samples/collecting-information-about-computers" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: thu thập thông tin về máy bằng PowerShell</span><span class="lc-sub">các lệnh <code>Get-CimInstance</code> hay dùng</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/terminal/welcome/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: hướng dẫn dùng Terminal</span><span class="lc-sub">mở, cấu hình và làm việc với Terminal trên Mac</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/free.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">free(1)</span><span class="lc-sub">vì sao đọc <code>available</code> chứ không đọc <code>free</code></span></span>
</a>
</div>
`,
};
