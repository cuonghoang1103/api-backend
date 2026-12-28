export default {
  title: "21.12 — One-page reference: the same job on three systems|||21.12 — Bảng tra một trang: cùng một việc, ba hệ gõ gì",
  slug: "lnx-21-12-bang-tra",
  type: 'LESSON',
  isFreePreview: true,
  description: "42 việc hay làm nhất khi khám máy, ba cột Windows, macOS, Linux; chữ giống mà nghĩa khác; và lệnh tra để tìm ngay trong terminal.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.12 · Examining and fixing computers from the command line</span>
<h2>The one-page reference: the same job, what to type on each system</h2>
<p class="lead">You sit at someone else's computer, you know perfectly well that you must "see who holds port 3000", and your fingers do not know the Windows command. Nobody remembers them all, not even after ten years. Experienced people are better at knowing <strong>where to look within five seconds</strong>. This lesson is that page: 42 jobs, three systems, and a small command named <code>tra</code> ("look up") to search it inside the terminal.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Find the command for a job on any system within seconds.</li>
  <li>Know which words look the same on the three systems but mean different things.</li>
  <li>Ask the machine itself when the page has no answer.</li>
  <li>Keep your own reference and check that it is still right.</li>
</ul>
</div>
<h3>How to read the tables</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Say the job in words</span><span class="lz-d">"who holds port 3000", not "lsof"</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Find the group</span><span class="lz-d">seven groups, in the examining order of <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">Lesson 21.1</a></span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Replace the example parts</span><span class="lz-d"><code>1234</code>, <code>tep.zip</code>, <code>ten</code>, <code>example.com</code> are for you to fill in</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Look for <strong>[CHANGES]</strong></span><span class="lz-d">jobs with this mark change the machine; all others only read</span></div>
</div>
<p>The Windows column is PowerShell. Where the Linux column shows two commands, the first is for Fedora and the second for Ubuntu.</p>
<h3>1. What is this machine</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>System and version</td><td><code>Get-CimInstance Win32_OperatingSystem</code></td><td><code>sw_vers</code></td><td><code>cat /etc/os-release</code></td></tr>
<tr><td>CPU</td><td><code>Get-CimInstance Win32_Processor</code></td><td><code>sysctl -n machdep.cpu.brand_string</code></td><td><code>lscpu</code></td></tr>
<tr><td>Number of cores</td><td><code>$env:NUMBER_OF_PROCESSORS</code></td><td><code>sysctl -n hw.ncpu</code></td><td><code>nproc</code></td></tr>
<tr><td>Memory</td><td><code>Get-CimInstance Win32_PhysicalMemory</code></td><td><code>sysctl -n hw.memsize</code></td><td><code>free -h</code></td></tr>
<tr><td>List of disks</td><td><code>Get-PhysicalDisk</code></td><td><code>diskutil list</code></td><td><code>lsblk</code></td></tr>
<tr><td>Up since when</td><td><code>(Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></td><td><code>uptime</code></td><td><code>uptime</code></td></tr>
<tr><td>Battery</td><td><code>powercfg /batteryreport</code></td><td><code>pmset -g batt</code></td><td><code>upower -d</code></td></tr>
</tbody></table>
<h3>2. What is it busy with</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Who uses the CPU</td><td><code>Get-Process | Sort-Object CPU -Descending | Select-Object -First 10</code></td><td><code>ps -Aro pcpu,comm | head</code></td><td><code>ps -eo pcpu,comm --sort=-pcpu | head</code></td></tr>
<tr><td>Who holds memory</td><td><code>Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10</code></td><td><code>ps -Amo rss,comm | head</code></td><td><code>ps -eo rss,comm --sort=-rss | head</code></td></tr>
<tr><td>Watch live</td><td><code>Get-Counter '&#92;Processor(_Total)&#92;% Processor Time' -Continuous</code></td><td><code>top -o cpu</code></td><td><code>top</code></td></tr>
<tr><td>Find a process by name</td><td><code>Get-Process node</code></td><td><code>pgrep -lf node</code></td><td><code>pgrep -af node</code></td></tr>
<tr><td>Stop one process by number [CHANGES]</td><td><code>Stop-Process -Id 1234</code></td><td><code>kill 1234</code></td><td><code>kill 1234</code></td></tr>
<tr><td>Running services</td><td><code>Get-Service | Where-Object Status -eq Running</code></td><td><code>launchctl list</code></td><td><code>systemctl list-units --type=service --state=running</code></td></tr>
<tr><td>Scheduled jobs</td><td><code>Get-ScheduledTask</code></td><td><code>crontab -l</code></td><td><code>systemctl list-timers</code></td></tr>
</tbody></table>
<h3>3. Disk and files</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Free space</td><td><code>Get-Volume</code></td><td><code>df -h</code></td><td><code>df -h</code></td></tr>
<tr><td>Heavy folders</td><td><code>Get-ChildItem -Recurse -File | Measure-Object Length -Sum</code></td><td><code>du -sh * | sort -rh</code></td><td><code>du -sh * | sort -rh</code></td></tr>
<tr><td>Files over 1 GB</td><td><code>Get-ChildItem -Recurse -File | Where-Object Length -gt 1GB</code></td><td><code>find . -size +1G</code></td><td><code>find . -size +1G</code></td></tr>
<tr><td>Find a file by name</td><td><code>Get-ChildItem -Recurse -Filter *.log</code></td><td><code>find . -name '*.log'</code></td><td><code>find . -name '*.log'</code></td></tr>
<tr><td>Find text in files</td><td><code>Select-String -Path *.log -Pattern loi</code></td><td><code>grep -rn loi .</code></td><td><code>grep -rn loi .</code></td></tr>
<tr><td>Hash</td><td><code>Get-FileHash tep.zip</code></td><td><code>shasum -a 256 tep.zip</code></td><td><code>sha256sum tep.zip</code></td></tr>
<tr><td>Who has the file open</td><td><code>resmon</code></td><td><code>lsof tep.db</code></td><td><code>lsof tep.db</code></td></tr>
<tr><td>Open with the default app</td><td><code>Invoke-Item .</code></td><td><code>open .</code></td><td><code>xdg-open .</code></td></tr>
<tr><td>Copy output to the clipboard [CHANGES]</td><td><code>Get-Content a.txt | Set-Clipboard</code></td><td><code>pbcopy &lt; a.txt</code></td><td><code>wl-copy &lt; a.txt</code></td></tr>
</tbody></table>
<h3>4. Network</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Address of this machine</td><td><code>Get-NetIPAddress -AddressFamily IPv4</code></td><td><code>ifconfig</code></td><td><code>ip -br addr</code></td></tr>
<tr><td>Gateway</td><td><code>Get-NetRoute -DestinationPrefix 0.0.0.0/0</code></td><td><code>route -n get default</code></td><td><code>ip route</code></td></tr>
<tr><td>Is the Internet reachable</td><td><code>Test-Connection 1.1.1.1 -Count 3</code></td><td><code>ping -c 3 1.1.1.1</code></td><td><code>ping -c 3 1.1.1.1</code></td></tr>
<tr><td>Name to address</td><td><code>Resolve-DnsName example.com</code></td><td><code>dig +short example.com</code></td><td><code>getent hosts example.com</code></td></tr>
<tr><td>Is a remote port open</td><td><code>Test-NetConnection example.com -Port 443</code></td><td><code>nc -vz example.com 443</code></td><td><code>nc -vz example.com 443</code></td></tr>
<tr><td>Who holds port 3000</td><td><code>Get-NetTCPConnection -LocalPort 3000</code></td><td><code>lsof -nP -iTCP:3000</code></td><td><code>ss -ltnp</code></td></tr>
<tr><td>Ask a website</td><td><code>curl.exe -I https://example.com</code></td><td><code>curl -I https://example.com</code></td><td><code>curl -I https://example.com</code></td></tr>
</tbody></table>
<h3>5. Logs</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Recent system errors</td><td><code>Get-WinEvent -FilterHashtable @{LogName='System';Level=1,2} -MaxEvents 20</code></td><td><code>/usr/bin/log show --last 10m --predicate 'messageType == error'</code></td><td><code>journalctl -p err -n 20</code></td></tr>
<tr><td>Follow a log file</td><td><code>Get-Content app.log -Wait -Tail 20</code></td><td><code>tail -f app.log</code></td><td><code>tail -f app.log</code></td></tr>
<tr><td>Boots</td><td><code>Get-WinEvent -FilterHashtable @{LogName='System';Id=6005} -MaxEvents 5</code></td><td><code>last reboot</code></td><td><code>journalctl --list-boots</code></td></tr>
<tr><td>Log of one service</td><td><code>Get-WinEvent -FilterHashtable @{LogName='Application';ProviderName='ten'} -MaxEvents 20</code></td><td><code>/usr/bin/log show --last 1h --process ten</code></td><td><code>journalctl -u ten -n 50</code></td></tr>
</tbody></table>
<h3>6. Apps and packages</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Where is this command</td><td><code>Get-Command node -All</code></td><td><code>type -a node</code></td><td><code>type -a node</code></td></tr>
<tr><td>What is installed</td><td><code>winget list</code></td><td><code>brew list</code></td><td><code>rpm -qa</code> / <code>apt list --installed</code></td></tr>
<tr><td>What needs updating</td><td><code>winget upgrade</code></td><td><code>brew outdated</code></td><td><code>dnf check-update</code> / <code>apt list --upgradable</code></td></tr>
<tr><td>Search for a package</td><td><code>winget search jq</code></td><td><code>brew search jq</code></td><td><code>dnf search jq</code> / <code>apt search jq</code></td></tr>
<tr><td>Install [CHANGES]</td><td><code>winget install --id jqlang.jq -e</code></td><td><code>brew install jq</code></td><td><code>sudo dnf install jq</code> / <code>sudo apt install jq</code></td></tr>
</tbody></table>
<h3>7. When you forget a command</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Help for a command</td><td><code>Get-Help Get-Volume -Examples</code></td><td><code>man df</code></td><td><code>man df</code></td></tr>
<tr><td>Which commands deal with…</td><td><code>Get-Command *volume*</code></td><td><code>man -k partition</code></td><td><code>man -k partition</code></td></tr>
<tr><td>What I typed before</td><td><code>Get-History</code></td><td><code>history</code></td><td><code>history</code></td></tr>
</tbody></table>
<h3>Same word, different meaning</h3>
<p>This is where people used to one system trip on another:</p>
<table><thead><tr><th>Word</th><th>Here it is</th><th>There it is</th></tr></thead><tbody>
<tr><td><code>find</code></td><td>macOS, Linux: finds <strong>files</strong></td><td>Windows: <code>find.exe</code> finds <strong>text inside files</strong></td></tr>
<tr><td><code>sort</code></td><td>macOS, Linux: sorts lines of text</td><td>PowerShell: <code>Sort-Object</code>, sorts objects by a column</td></tr>
<tr><td><code>curl</code></td><td>everywhere: the curl program</td><td>PowerShell 5.1: another name for <code>Invoke-WebRequest</code>; type <code>curl.exe</code></td></tr>
<tr><td><code>ps</code></td><td>macOS, Linux: dozens of flags</td><td>PowerShell: another name for <code>Get-Process</code></td></tr>
<tr><td><code>sed -i</code></td><td>Linux: <code>sed -i 's/a/b/' file</code></td><td>macOS: needs an extra empty string, <code>sed -i '' 's/a/b/' file</code></td></tr>
<tr><td><code>df -h</code>, <code>du -h</code></td><td>the same on macOS and Linux</td><td>not on Windows; use <code>Get-Volume</code></td></tr>
<tr><td><code>open</code></td><td>macOS: opens with an app</td><td>Linux: <code>xdg-open</code>; PowerShell: <code>Invoke-Item</code></td></tr>
<tr><td><code>log</code></td><td>macOS: the log tool, but zsh has a command of the same name</td><td>type <code>/usr/bin/log</code> in full</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying a command for another system and seeing it run.</strong> An error is fine, because you know it is wrong. The danger is a command that <strong>runs but does something else</strong>: <code>curl -I</code> in PowerShell 5.1 does not give curl's result, and the Linux form of <code>sed -i</code> on a Mac prints a puzzling error, because it takes the file name for a sed command. Before copying, check which system the article was written for.</p></div>
<h3>The <code>tra</code> command: this page inside your terminal</h3>
<p>The tables above also exist as a file, one job per line, columns separated by tabs. <a href="/tai-lieu/linux/tra.en.tsv" download="tra.tsv">Download <code>tra.tsv</code></a>, move it to your home folder as <code>~/tra.tsv</code> and add this function:</p>
<pre><code class="language-bash"><span class="tok-comment"># Put this into ~/.zshrc or ~/.bashrc</span>
tra() {
  local cot=5; [ "$(uname -s)" = Darwin ] &amp;&amp; cot=4      # column 3 Windows, 4 macOS, 5 Linux
  grep -iF -- "$1" ~/tra.tsv | awk -F'&#92;t' -v c="$cot" '{ printf "%s&#92;n    %s&#92;n", $2, $c } END { if (!NR) print "nothing found" }'
}</code></pre>
<p><code>-F</code> takes your words literally, so a search with <code>[</code> or <code>.</code> in it does not turn into a pattern. The search also looks inside the commands: <code>tra lsof</code> works too. If capital letters with accents find nothing, as in <code>tra 'CỔNG'</code>, type <code>locale charmap</code>: it must say <code>UTF-8</code>. macOS has no <code>vi_VN.UTF-8</code>, so use <code>LANG=en_US.UTF-8</code> there.</p>
<p>On a Mac (the sample file is the Vietnamese one; an English one exists too):</p>
<pre><code class="language-bash">tra ram
tra 'cổng 3000'</code></pre>
<div class="out">RAM
    sysctl -n hw.memsize
Ai giữ RAM
    ps -Amo rss,comm | head
Ai giữ cổng 3000
    lsof -nP -iTCP:3000</div>
<p>The same questions on Fedora; the function switches columns by itself:</p>
<pre><code class="language-bash">tra ram
tra 'cổng 3000'</code></pre>
<div class="out">RAM
    free -h
Ai giữ RAM
    ps -eo rss,comm --sort=-rss | head
Ai giữ cổng 3000
    ss -ltnp</div>
<p>The PowerShell version, run on 5.1 and 7:</p>
<pre><code class="language-powershell"><span class="tok-comment"># Put this into $PROFILE</span>
function tra([string]$Tu) {
  $Mau = '*' + [WildcardPattern]::Escape($Tu) + '*'      # [ ] and * in your words stay plain text
  Import-Csv "$HOME&#92;tra.tsv" -Delimiter "&#96;t" -Header nhom, viec, win, mac, linux -Encoding UTF8 |
    Where-Object { "$($_.nhom) $($_.viec) $($_.win)" -like $Mau } | Format-List viec, win
}</code></pre>
<p>When you meet a useful new command, add a line to <code>tra.tsv</code>. After a few months it becomes your own page, and that is the best one.</p>
<h3>When the page has no answer</h3>
<p>Ask the machine before you ask the Internet:</p>
<pre><code class="language-bash">type -a git
man -k 'partition' | head -3
man df | col -b | grep -m1 -A3 '^SYNOPSIS'</code></pre>
<div class="out">git is /opt/homebrew/bin/git
git is /opt/homebrew/bin/git
git is /usr/bin/git
git is /opt/homebrew/bin/git
fdisk(8)                 - DOS partition maintenance program
gpt(8)                   - GUID partition table maintenance utility
pdisk(8)                 - Apple partition table editor
SYNOPSIS
     df [--libxo] [-b | -g | -H | -h | -k | -m | -P] [-acIilntY] [-,]
	[-T type] [file | filesystem ...]</div>
<p>Three questions, three commands: <strong>where</strong> is this program (<code>type -a</code>), which commands <strong>deal with</strong> this word (<code>man -k</code>), and <strong>how is it written</strong> (<code>man</code>). On Windows they are <code>Get-Command -All</code>, <code>Get-Command *word*</code> and <code>Get-Help … -Examples</code>. The machine's answer matches the version you have; an answer from the Internet may not.</p>
<h3>Is this page correct</h3>
<p>A wrong reference is worse than none. The cheapest check: the first word of every command must be a command that exists. On macOS:</p>
<pre><code class="language-bash">while read -r c; do type "$c" &gt; /dev/null 2&gt;&amp;1 || echo "khong co: $c"; done &lt; ten-lenh.txt
echo "da xem $(wc -l &lt; ten-lenh.txt | tr -d ' ') lenh"</code></pre>
<div class="out">da xem 34 lenh</div>
<p>On Fedora:</p>
<pre><code class="language-bash">while read -r c; do type "$c" &gt; /dev/null 2&gt;&amp;1 || echo "khong co: $c"; done &lt; ten-lenh.txt
echo "da xem $(wc -l &lt; ten-lenh.txt | tr -d ' ') lenh"</code></pre>
<div class="out">khong co: wl-copy
khong co: apt
da xem 36 lenh</div>
<p>("khong co" means missing, "da xem 36 lenh" means 36 commands checked.) Both gaps have a reason: <code>apt</code> belongs to Ubuntu, and <code>wl-copy</code> is in the package <code>wl-clipboard</code>, which must be installed. This check only says that a command <strong>exists</strong>, not that its flags are right. The Windows column was checked with <code>Get-Command</code> on a Windows 11 machine: 49 commands in 42 rows, none missing, and the flag names of the PowerShell commands exist too.</p>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📎</span><div class="lz-nbody"><div class="lz-ntitle">A page for the team</div><div class="lz-nsub">Keep <code>tra.tsv</code> in the shared repository. Whoever finds a wrong line sends a change, just like code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧪</span><div class="lz-nbody"><div class="lz-ntitle">Check it monthly</div><div class="lz-nsub">Run the check above in CI on three systems, as in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">Lesson 21.10</a>. Systems drop old commands, and the page must notice.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📚</span><div class="lz-nbody"><div class="lz-ntitle">The course's command dictionary</div><div class="lz-nsub">Every lesson lists its commands with examples and common errors. This page is for remembering names, the dictionary is for understanding.</div></div></div>
  <div class="lz-node"><span class="lz-badge">✂️</span><div class="lz-nbody"><div class="lz-ntitle">Do not shorten too early</div><div class="lz-nsub">With an alias for everything you cannot type anything on a stranger's machine. Shorten only what you already know by heart.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "You forget a command's syntax at work. What do you do?"<br><em>Sample:</em> "I read <code>man</code> or <code>--help</code> first because it matches my version, then I search online."<br><em>Follow-up:</em> "When is the local documentation not enough?"</li>
  <li><strong>Intermediate:</strong> "What do you check before running a command copied from the Internet?"<br><em>Sample:</em> "Which system it is for, whether it changes anything, what each flag means, and I try it in an empty folder."<br><em>Follow-up:</em> "What changes when it has <code>sudo</code>?"</li>
  <li><strong>Hard:</strong> "How do you keep a team's runbook from going stale?"<br><em>Sample:</em> "Keep it in the same repository as the code, give it an owner, and turn whatever can be checked into a test that runs regularly."<br><em>Follow-up:</em> "And the parts that cannot be tested?"</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> any machine with one of the three systems. Type only jobs <strong>without</strong> the [CHANGES] mark.</p>
<ol>
  <li>Cover the column of your system, read the "You want" column and type the command yourself. Mark what you did not remember.</li>
  <li>Save the forgotten jobs in <code>tra.tsv</code>, add the <code>tra</code> function and try three searches.</li>
  <li>Pick a system you do <strong>not</strong> know. In its column find three commands identical to yours and three completely different ones.</li>
  <li>Use <code>man -k</code> or <code>Get-Command</code> to find a job that is not on the page, and add it.</li>
</ol>
<p><strong>Done when:</strong> you can find the command for any job in five seconds without opening a browser.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>You type <code>find loi app.log</code> in a Windows cmd window and get an odd answer. Why?<br>A. The log file is damaged<br>B. Windows has no <code>find</code> at all<br>C. There <code>find</code> searches text, not file names<br>D. cmd needs administrator rights to search inside log files</li>
  <li>What does the [CHANGES] mark tell you?<br>A. The command alters the machine: stop and check<br>B. The command is new in this version<br>C. The command differs between Fedora and Ubuntu<br>D. The command must be typed as an administrator</li>
  <li>Which command answers "which commands deal with partitions?" on macOS and Linux?<br>A. <code>type -a partition</code><br>B. <code>man -k partition</code><br>C. <code>history partition</code><br>D. <code>find / -name partition</code></li>
  <li>The check says every first word exists. What has been proven?<br>A. Every command in the page is right<br>B. The page works on all three systems<br>C. The flags are up to date<br>D. Only that the commands exist here</li>
  <li><code>sed -i 's/a/b/' tep</code> works on Linux and fails on a Mac. What is missing?<br>A. An empty string after <code>-i</code><br>B. The word <code>sudo</code><br>C. A newer version of zsh<br>D. The full path of the file, starting from the root</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Alias</span><span class="v">a short name for a command; on another machine it may be missing or mean something else</span></div>
  <div class="kv"><span class="k">TSV</span><span class="v">a table file with columns separated by tabs</span></div>
  <div class="kv"><span class="k"><code>man</code></span><span class="v">the manual that comes with macOS and Linux</span></div>
  <div class="kv"><span class="k">Flag</span><span class="v">the part starting with <code>-</code> that changes how a command behaves</span></div>
  <div class="kv"><span class="k"><code>$PROFILE</code></span><span class="v">the file PowerShell runs whenever a window opens, like <code>~/.zshrc</code></span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> Same word, different tool. On Windows it also wants the text in double quotes.</li>
  <li><strong>A.</strong> Everything else on the page only reads.</li>
  <li><strong>B.</strong> <code>man -k</code> searches the short descriptions of all manual pages.</li>
  <li><strong>D.</strong> A cheap check catches cheap mistakes. Flags and meaning still need a real run.</li>
  <li><strong>A.</strong> On macOS <code>-i</code> always takes a suffix for the backup; <code>''</code> means no backup.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Remember the <strong>job</strong>, look up the <strong>command</strong>.</li>
  <li>The [CHANGES] mark means: pause for a second before Enter.</li>
  <li>Same word, different meaning: <code>find</code>, <code>sort</code>, <code>curl</code>, <code>sed -i</code>.</li>
  <li>Ask the machine first, the Internet second.</li>
  <li>A reference is alive: add new lines, check old ones.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-13-quiz">21.13, the Chapter 21 quiz</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/02-help-system" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: the PowerShell help system</span><span class="lc-sub"><code>Get-Help</code>, <code>Get-Command</code>, <code>Get-Member</code></span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/coreutils/manual/coreutils.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">GNU Coreutils</span><span class="lc-sub">the official manual for <code>ls</code>, <code>df</code>, <code>du</code>, <code>sort</code>…</span></span>
</a>
<a class="link-card" href="https://docs.brew.sh/Manpage" target="_blank" rel="noopener">
  <span class="lc-ico">🍺</span>
  <span class="lc-body"><span class="lc-title">Homebrew: every <code>brew</code> command</span><span class="lc-sub">for the macOS column of group 6</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.12 · Khám và chữa máy bằng lệnh</span>
<h2>Bảng tra một trang: cùng một việc, ba hệ gõ gì</h2>
<p class="lead">Đang ngồi trước máy người khác, đầu nhớ rõ "phải xem ai giữ cổng 3000" mà tay không nhớ lệnh của Windows. Không ai nhớ hết, kể cả người làm mười năm. Người giỏi hơn ở chỗ biết <strong>tra ở đâu trong năm giây</strong>. Bài này là trang đó: 42 việc, ba hệ, kèm một lệnh nhỏ tên <code>tra</code> để tìm ngay trong terminal.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Tìm ra lệnh cho một việc trên hệ bất kỳ trong vài giây.</li>
  <li>Biết chữ nào giống nhau giữa ba hệ mà nghĩa lại khác.</li>
  <li>Tự hỏi máy khi bảng tra không có.</li>
  <li>Giữ bảng tra của riêng mình, và kiểm nó còn đúng.</li>
</ul>
</div>
<h3>Cách đọc bảng</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Nói việc bằng lời</span><span class="lz-d">"ai giữ cổng 3000", không phải "lsof"</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tìm nhóm</span><span class="lz-d">bảy nhóm, theo đúng thứ tự khám ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">Bài 21.1</a></span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Thay phần ví dụ</span><span class="lz-d"><code>1234</code>, <code>tep.zip</code>, <code>ten</code>, <code>example.com</code> là chỗ bạn điền</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nhìn chữ <strong>[ĐỔI]</strong></span><span class="lz-d">việc có chữ này sẽ thay đổi máy; các việc khác chỉ đọc</span></div>
</div>
<p>Cột Windows là PowerShell. Cột Linux ghi hai lệnh thì lệnh trước cho Fedora, lệnh sau cho Ubuntu.</p>
<h3>1. Máy này là gì</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Hệ và phiên bản</td><td><code>Get-CimInstance Win32_OperatingSystem</code></td><td><code>sw_vers</code></td><td><code>cat /etc/os-release</code></td></tr>
<tr><td>CPU</td><td><code>Get-CimInstance Win32_Processor</code></td><td><code>sysctl -n machdep.cpu.brand_string</code></td><td><code>lscpu</code></td></tr>
<tr><td>Số nhân</td><td><code>$env:NUMBER_OF_PROCESSORS</code></td><td><code>sysctl -n hw.ncpu</code></td><td><code>nproc</code></td></tr>
<tr><td>RAM</td><td><code>Get-CimInstance Win32_PhysicalMemory</code></td><td><code>sysctl -n hw.memsize</code></td><td><code>free -h</code></td></tr>
<tr><td>Danh sách ổ</td><td><code>Get-PhysicalDisk</code></td><td><code>diskutil list</code></td><td><code>lsblk</code></td></tr>
<tr><td>Bật từ bao giờ</td><td><code>(Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></td><td><code>uptime</code></td><td><code>uptime</code></td></tr>
<tr><td>Pin</td><td><code>powercfg /batteryreport</code></td><td><code>pmset -g batt</code></td><td><code>upower -d</code></td></tr>
</tbody></table>
<h3>2. Đang bận gì</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Ai ăn CPU</td><td><code>Get-Process | Sort-Object CPU -Descending | Select-Object -First 10</code></td><td><code>ps -Aro pcpu,comm | head</code></td><td><code>ps -eo pcpu,comm --sort=-pcpu | head</code></td></tr>
<tr><td>Ai giữ RAM</td><td><code>Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10</code></td><td><code>ps -Amo rss,comm | head</code></td><td><code>ps -eo rss,comm --sort=-rss | head</code></td></tr>
<tr><td>Theo dõi liên tục</td><td><code>Get-Counter '&#92;Processor(_Total)&#92;% Processor Time' -Continuous</code></td><td><code>top -o cpu</code></td><td><code>top</code></td></tr>
<tr><td>Tìm tiến trình theo tên</td><td><code>Get-Process node</code></td><td><code>pgrep -lf node</code></td><td><code>pgrep -af node</code></td></tr>
<tr><td>Dừng một tiến trình theo số [ĐỔI]</td><td><code>Stop-Process -Id 1234</code></td><td><code>kill 1234</code></td><td><code>kill 1234</code></td></tr>
<tr><td>Dịch vụ đang chạy</td><td><code>Get-Service | Where-Object Status -eq Running</code></td><td><code>launchctl list</code></td><td><code>systemctl list-units --type=service --state=running</code></td></tr>
<tr><td>Việc hẹn giờ</td><td><code>Get-ScheduledTask</code></td><td><code>crontab -l</code></td><td><code>systemctl list-timers</code></td></tr>
</tbody></table>
<h3>3. Ổ và tệp</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Ổ còn bao nhiêu</td><td><code>Get-Volume</code></td><td><code>df -h</code></td><td><code>df -h</code></td></tr>
<tr><td>Thư mục nào nặng</td><td><code>Get-ChildItem -Recurse -File | Measure-Object Length -Sum</code></td><td><code>du -sh * | sort -rh</code></td><td><code>du -sh * | sort -rh</code></td></tr>
<tr><td>Tệp trên 1 GB</td><td><code>Get-ChildItem -Recurse -File | Where-Object Length -gt 1GB</code></td><td><code>find . -size +1G</code></td><td><code>find . -size +1G</code></td></tr>
<tr><td>Tìm tệp theo tên</td><td><code>Get-ChildItem -Recurse -Filter *.log</code></td><td><code>find . -name '*.log'</code></td><td><code>find . -name '*.log'</code></td></tr>
<tr><td>Tìm chữ trong tệp</td><td><code>Select-String -Path *.log -Pattern loi</code></td><td><code>grep -rn loi .</code></td><td><code>grep -rn loi .</code></td></tr>
<tr><td>Mã băm</td><td><code>Get-FileHash tep.zip</code></td><td><code>shasum -a 256 tep.zip</code></td><td><code>sha256sum tep.zip</code></td></tr>
<tr><td>Ai đang mở tệp</td><td><code>resmon</code></td><td><code>lsof tep.db</code></td><td><code>lsof tep.db</code></td></tr>
<tr><td>Mở bằng ứng dụng mặc định</td><td><code>Invoke-Item .</code></td><td><code>open .</code></td><td><code>xdg-open .</code></td></tr>
<tr><td>Chép kết quả vào khay nhớ [ĐỔI]</td><td><code>Get-Content a.txt | Set-Clipboard</code></td><td><code>pbcopy &lt; a.txt</code></td><td><code>wl-copy &lt; a.txt</code></td></tr>
</tbody></table>
<h3>4. Mạng</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Địa chỉ của máy</td><td><code>Get-NetIPAddress -AddressFamily IPv4</code></td><td><code>ifconfig</code></td><td><code>ip -br addr</code></td></tr>
<tr><td>Cổng ra</td><td><code>Get-NetRoute -DestinationPrefix 0.0.0.0/0</code></td><td><code>route -n get default</code></td><td><code>ip route</code></td></tr>
<tr><td>Ra Internet được không</td><td><code>Test-Connection 1.1.1.1 -Count 3</code></td><td><code>ping -c 3 1.1.1.1</code></td><td><code>ping -c 3 1.1.1.1</code></td></tr>
<tr><td>Tên ra số</td><td><code>Resolve-DnsName example.com</code></td><td><code>dig +short example.com</code></td><td><code>getent hosts example.com</code></td></tr>
<tr><td>Cổng bên kia mở không</td><td><code>Test-NetConnection example.com -Port 443</code></td><td><code>nc -vz example.com 443</code></td><td><code>nc -vz example.com 443</code></td></tr>
<tr><td>Ai giữ cổng 3000</td><td><code>Get-NetTCPConnection -LocalPort 3000</code></td><td><code>lsof -nP -iTCP:3000</code></td><td><code>ss -ltnp</code></td></tr>
<tr><td>Hỏi một trang web</td><td><code>curl.exe -I https://example.com</code></td><td><code>curl -I https://example.com</code></td><td><code>curl -I https://example.com</code></td></tr>
</tbody></table>
<h3>5. Nhật ký</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Lỗi gần đây của hệ</td><td><code>Get-WinEvent -FilterHashtable @{LogName='System';Level=1,2} -MaxEvents 20</code></td><td><code>/usr/bin/log show --last 10m --predicate 'messageType == error'</code></td><td><code>journalctl -p err -n 20</code></td></tr>
<tr><td>Theo dõi một tệp log</td><td><code>Get-Content app.log -Wait -Tail 20</code></td><td><code>tail -f app.log</code></td><td><code>tail -f app.log</code></td></tr>
<tr><td>Các lần khởi động</td><td><code>Get-WinEvent -FilterHashtable @{LogName='System';Id=6005} -MaxEvents 5</code></td><td><code>last reboot</code></td><td><code>journalctl --list-boots</code></td></tr>
<tr><td>Log của một dịch vụ</td><td><code>Get-WinEvent -FilterHashtable @{LogName='Application';ProviderName='ten'} -MaxEvents 20</code></td><td><code>/usr/bin/log show --last 1h --process ten</code></td><td><code>journalctl -u ten -n 50</code></td></tr>
</tbody></table>
<h3>6. Ứng dụng và gói</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Lệnh này nằm ở đâu</td><td><code>Get-Command node -All</code></td><td><code>type -a node</code></td><td><code>type -a node</code></td></tr>
<tr><td>Đã cài những gì</td><td><code>winget list</code></td><td><code>brew list</code></td><td><code>rpm -qa</code> / <code>apt list --installed</code></td></tr>
<tr><td>Cái gì cần cập nhật</td><td><code>winget upgrade</code></td><td><code>brew outdated</code></td><td><code>dnf check-update</code> / <code>apt list --upgradable</code></td></tr>
<tr><td>Tìm gói</td><td><code>winget search jq</code></td><td><code>brew search jq</code></td><td><code>dnf search jq</code> / <code>apt search jq</code></td></tr>
<tr><td>Cài [ĐỔI]</td><td><code>winget install --id jqlang.jq -e</code></td><td><code>brew install jq</code></td><td><code>sudo dnf install jq</code> / <code>sudo apt install jq</code></td></tr>
</tbody></table>
<h3>7. Khi quên lệnh</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Hướng dẫn của một lệnh</td><td><code>Get-Help Get-Volume -Examples</code></td><td><code>man df</code></td><td><code>man df</code></td></tr>
<tr><td>Lệnh nào liên quan tới…</td><td><code>Get-Command *volume*</code></td><td><code>man -k partition</code></td><td><code>man -k partition</code></td></tr>
<tr><td>Lệnh tôi đã gõ</td><td><code>Get-History</code></td><td><code>history</code></td><td><code>history</code></td></tr>
</tbody></table>
<h3>Giống chữ, khác nghĩa</h3>
<p>Đây là chỗ người quen một hệ hay vấp khi sang hệ khác:</p>
<table><thead><tr><th>Chữ</th><th>Chỗ này là</th><th>Chỗ kia là</th></tr></thead><tbody>
<tr><td><code>find</code></td><td>macOS, Linux: tìm <strong>tệp</strong></td><td>Windows: <code>find.exe</code> tìm <strong>chữ trong tệp</strong></td></tr>
<tr><td><code>sort</code></td><td>macOS, Linux: xếp dòng chữ</td><td>PowerShell: <code>Sort-Object</code>, xếp đối tượng theo cột</td></tr>
<tr><td><code>curl</code></td><td>mọi hệ: chương trình curl</td><td>PowerShell 5.1: tên khác của <code>Invoke-WebRequest</code>; gõ <code>curl.exe</code></td></tr>
<tr><td><code>ps</code></td><td>macOS, Linux: có hàng chục cờ</td><td>PowerShell: tên khác của <code>Get-Process</code></td></tr>
<tr><td><code>sed -i</code></td><td>Linux: <code>sed -i 's/a/b/' tep</code></td><td>macOS: phải có thêm chuỗi rỗng, <code>sed -i '' 's/a/b/' tep</code></td></tr>
<tr><td><code>df -h</code>, <code>du -h</code></td><td>giống nhau ở macOS và Linux</td><td>Windows không có; dùng <code>Get-Volume</code></td></tr>
<tr><td><code>open</code></td><td>macOS: mở bằng ứng dụng</td><td>Linux: <code>xdg-open</code>; PowerShell: <code>Invoke-Item</code></td></tr>
<tr><td><code>log</code></td><td>macOS: công cụ nhật ký, nhưng zsh có lệnh trùng tên</td><td>gõ đủ <code>/usr/bin/log</code></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép lệnh của hệ khác rồi thấy nó chạy được.</strong> Báo lỗi thì không sao, vì bạn biết là sai. Nguy hiểm là khi lệnh <strong>chạy mà làm việc khác</strong>: gõ <code>curl -I</code> trong PowerShell 5.1 không ra kết quả của curl, còn <code>sed -i</code> kiểu Linux trên Mac báo một câu lỗi khó hiểu, vì nó tưởng tên tệp là lệnh của sed. Trước khi chép, nhìn xem bài viết đó dành cho hệ nào.</p></div>
<h3>Lệnh <code>tra</code>: bảng này ngay trong terminal</h3>
<p>Bảng ở trên có sẵn dạng tệp, mỗi việc một dòng, các cột cách nhau bằng dấu tab. <a href="/tai-lieu/linux/tra.vi.tsv" download="tra.tsv">Tải tệp <code>tra.tsv</code></a>, chuyển vào thư mục nhà thành <code>~/tra.tsv</code> rồi thêm hàm này:</p>
<pre><code class="language-bash"><span class="tok-comment"># Đặt vào ~/.zshrc hoặc ~/.bashrc</span>
tra() {
  local cot=5; [ "$(uname -s)" = Darwin ] &amp;&amp; cot=4      # cột 3 Windows, 4 macOS, 5 Linux
  grep -iF -- "$1" ~/tra.tsv | awk -F'&#92;t' -v c="$cot" '{ printf "%s&#92;n    %s&#92;n", $2, $c } END { if (!NR) print "không thấy" }'
}</code></pre>
<p><code>-F</code> tìm đúng từng chữ bạn gõ, nên có <code>[</code> hay <code>.</code> cũng không bị hiểu thành mẫu tìm. Hàm tìm cả trong lệnh: gõ <code>tra lsof</code> cũng ra. Nếu chữ hoa có dấu không ra gì, như <code>tra 'CỔNG'</code>, hãy gõ <code>locale charmap</code>: phải thấy <code>UTF-8</code>. macOS không có <code>vi_VN.UTF-8</code>, nên trên Mac dùng <code>LANG=en_US.UTF-8</code>.</p>
<p>Trên Mac:</p>
<pre><code class="language-bash">tra ram
tra 'cổng 3000'</code></pre>
<div class="out">RAM
    sysctl -n hw.memsize
Ai giữ RAM
    ps -Amo rss,comm | head
Ai giữ cổng 3000
    lsof -nP -iTCP:3000</div>
<p>Cùng câu hỏi đó trên Fedora, hàm tự đổi cột:</p>
<pre><code class="language-bash">tra ram
tra 'cổng 3000'</code></pre>
<div class="out">RAM
    free -h
Ai giữ RAM
    ps -eo rss,comm --sort=-rss | head
Ai giữ cổng 3000
    ss -ltnp</div>
<p>Bản PowerShell, đã chạy trên 5.1 và 7:</p>
<pre><code class="language-powershell"><span class="tok-comment"># Đặt vào $PROFILE</span>
function tra([string]$Tu) {
  $Mau = '*' + [WildcardPattern]::Escape($Tu) + '*'      # dấu [ ] và * bạn gõ chỉ là chữ thường
  Import-Csv "$HOME&#92;tra.tsv" -Delimiter "&#96;t" -Header nhom, viec, win, mac, linux -Encoding UTF8 |
    Where-Object { "$($_.nhom) $($_.viec) $($_.win)" -like $Mau } | Format-List viec, win
}</code></pre>
<p>Gặp lệnh mới hay, thêm một dòng vào <code>tra.tsv</code>. Sau vài tháng nó thành bảng của riêng bạn, và đó mới là bảng tốt nhất.</p>
<h3>Khi bảng tra không có</h3>
<p>Hỏi chính cái máy trước khi hỏi mạng:</p>
<pre><code class="language-bash">type -a git
man -k 'partition' | head -3
man df | col -b | grep -m1 -A3 '^SYNOPSIS'</code></pre>
<div class="out">git is /opt/homebrew/bin/git
git is /opt/homebrew/bin/git
git is /usr/bin/git
git is /opt/homebrew/bin/git
fdisk(8)                 - DOS partition maintenance program
gpt(8)                   - GUID partition table maintenance utility
pdisk(8)                 - Apple partition table editor
SYNOPSIS
     df [--libxo] [-b | -g | -H | -h | -k | -m | -P] [-acIilntY] [-,]
	[-T type] [file | filesystem ...]</div>
<p>Ba câu hỏi, ba lệnh: chương trình này <strong>nằm ở đâu</strong> (<code>type -a</code>), có lệnh nào <strong>liên quan tới</strong> chữ này (<code>man -k</code>), và <strong>viết thế nào</strong> (<code>man</code>). Trên Windows là <code>Get-Command -All</code>, <code>Get-Command *chữ*</code>, và <code>Get-Help … -Examples</code>. Câu trả lời của máy khớp đúng phiên bản bạn đang có; câu trả lời trên mạng thì chưa chắc.</p>
<h3>Bảng này có đúng không</h3>
<p>Bảng tra sai còn tệ hơn không có. Cách kiểm rẻ nhất: mọi chữ đứng đầu lệnh phải là một lệnh có thật. Trên macOS:</p>
<pre><code class="language-bash">while read -r c; do type "$c" &gt; /dev/null 2&gt;&amp;1 || echo "khong co: $c"; done &lt; ten-lenh.txt
echo "da xem $(wc -l &lt; ten-lenh.txt | tr -d ' ') lenh"</code></pre>
<div class="out">da xem 34 lenh</div>
<p>Trên Fedora:</p>
<pre><code class="language-bash">while read -r c; do type "$c" &gt; /dev/null 2&gt;&amp;1 || echo "khong co: $c"; done &lt; ten-lenh.txt
echo "da xem $(wc -l &lt; ten-lenh.txt | tr -d ' ') lenh"</code></pre>
<div class="out">khong co: wl-copy
khong co: apt
da xem 36 lenh</div>
<p>Hai chỗ thiếu đều có lý do: <code>apt</code> là của Ubuntu, còn <code>wl-copy</code> nằm trong gói <code>wl-clipboard</code>, phải cài thêm. Phép kiểm này chỉ nói lệnh <strong>có tồn tại</strong>, chưa nói cờ đi kèm đã đúng. Cột Windows kiểm bằng <code>Get-Command</code> trên một máy Windows 11: 49 lệnh trong 42 dòng, không thiếu lệnh nào, và tên các cờ của lệnh PowerShell cũng có thật.</p>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📎</span><div class="lz-nbody"><div class="lz-ntitle">Bảng cho cả nhóm</div><div class="lz-nsub">Để <code>tra.tsv</code> trong kho mã chung. Ai sửa được một dòng sai thì gửi thay đổi, như sửa mã.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧪</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm mỗi tháng</div><div class="lz-nsub">Chạy khối kiểm ở trên bằng CI trên ba hệ, như <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">Bài 21.10</a>. Hệ điều hành bỏ lệnh cũ, bảng phải biết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📚</span><div class="lz-nbody"><div class="lz-ntitle">Từ điển lệnh của khoá</div><div class="lz-nsub">Mỗi bài trong khoá có danh sách lệnh kèm ví dụ và lỗi hay gặp. Bảng này để nhớ tên, từ điển để hiểu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">✂️</span><div class="lz-nbody"><div class="lz-ntitle">Đừng gõ tắt quá sớm</div><div class="lz-nsub">Đặt bí danh cho mọi thứ thì sang máy lạ bạn không gõ được gì. Chỉ tắt những lệnh bạn đã thuộc.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Em quên cú pháp một lệnh trong lúc làm việc. Em làm gì?"<br><em>Mẫu:</em> "Em xem <code>man</code> hoặc <code>--help</code> trước vì nó đúng phiên bản em có, rồi mới tìm trên mạng."<br><em>Đào sâu:</em> "Khi nào tài liệu trên máy không đủ?"</li>
  <li><strong>Trung bình:</strong> "Chép một lệnh từ mạng về chạy, em kiểm gì trước?"<br><em>Mẫu:</em> "Nó dành cho hệ nào, có đổi gì trên máy không, từng cờ nghĩa là gì, và chạy thử ở thư mục trống."<br><em>Đào sâu:</em> "Lệnh có <code>sudo</code> thì khác gì?"</li>
  <li><strong>Khó:</strong> "Làm sao để tài liệu vận hành của nhóm không lỗi thời?"<br><em>Mẫu:</em> "Để cùng kho với mã, có người chịu trách nhiệm, và biến phần kiểm được thành phép thử chạy định kỳ."<br><em>Đào sâu:</em> "Phần không kiểm tự động được thì sao?"</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một máy bất kỳ trong ba hệ. Chỉ gõ những việc <strong>không</strong> có chữ [ĐỔI].</p>
<ol>
  <li>Che cột hệ bạn đang dùng, đọc cột "Muốn", tự gõ lệnh. Đánh dấu việc nào không nhớ.</li>
  <li>Lưu các việc chưa nhớ vào <code>tra.tsv</code>, thêm hàm <code>tra</code>, thử ba lần tìm.</li>
  <li>Chọn một hệ bạn <strong>không</strong> quen. Đọc cột của nó, tìm ba lệnh giống hệt hệ của bạn và ba lệnh khác hẳn.</li>
  <li>Tìm bằng <code>man -k</code> hoặc <code>Get-Command</code> một việc không có trong bảng, rồi thêm vào.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tìm được lệnh cho một việc bất kỳ trong năm giây, không mở trình duyệt.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Bạn gõ <code>find loi app.log</code> trong cửa sổ cmd của Windows và nhận câu trả lời lạ. Vì sao?<br>A. Tệp log bị hỏng<br>B. Windows không hề có <code>find</code><br>C. Ở đó <code>find</code> tìm chữ, không tìm tên tệp<br>D. cmd cần quyền quản trị mới tìm được trong tệp log</li>
  <li>Chữ [ĐỔI] báo cho bạn điều gì?<br>A. Lệnh sẽ thay đổi máy: dừng lại kiểm<br>B. Lệnh mới có ở bản này<br>C. Lệnh khác nhau giữa Fedora và Ubuntu<br>D. Lệnh phải gõ bằng quyền quản trị</li>
  <li>Trên macOS và Linux, lệnh nào trả lời câu "có những lệnh nào liên quan tới phân vùng"?<br>A. <code>type -a partition</code><br>B. <code>man -k partition</code><br>C. <code>history partition</code><br>D. <code>find / -name partition</code></li>
  <li>Phép kiểm nói mọi chữ đầu lệnh đều có thật. Điều đó chứng minh gì?<br>A. Mọi lệnh trong bảng đều đúng<br>B. Bảng chạy được trên cả ba hệ<br>C. Các cờ còn đúng<br>D. Chỉ là các lệnh đó có trên máy này</li>
  <li><code>sed -i 's/a/b/' tep</code> chạy trên Linux mà hỏng trên Mac. Thiếu gì?<br>A. Một chuỗi rỗng sau <code>-i</code><br>B. Chữ <code>sudo</code><br>C. Một bản zsh mới hơn<br>D. Đường dẫn đầy đủ của tệp, tính từ gốc</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bí danh (alias)</span><span class="v">tên tắt cho một lệnh; trên máy khác có thể không có hoặc nghĩa khác</span></div>
  <div class="kv"><span class="k">TSV</span><span class="v">tệp bảng, các cột cách nhau bằng dấu tab</span></div>
  <div class="kv"><span class="k"><code>man</code></span><span class="v">sách hướng dẫn có sẵn trên macOS và Linux</span></div>
  <div class="kv"><span class="k">Cờ (flag)</span><span class="v">phần bắt đầu bằng <code>-</code> để đổi cách lệnh hoạt động</span></div>
  <div class="kv"><span class="k"><code>$PROFILE</code></span><span class="v">tệp PowerShell chạy mỗi khi mở cửa sổ, giống <code>~/.zshrc</code></span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Cùng chữ, khác công cụ. Trên Windows nó còn đòi chữ cần tìm nằm trong ngoặc kép.</li>
  <li><strong>A.</strong> Mọi việc khác trong bảng chỉ đọc.</li>
  <li><strong>B.</strong> <code>man -k</code> tìm trong dòng mô tả ngắn của mọi trang hướng dẫn.</li>
  <li><strong>D.</strong> Phép kiểm rẻ bắt lỗi rẻ. Cờ và ý nghĩa vẫn phải chạy thật mới biết.</li>
  <li><strong>A.</strong> Trên macOS <code>-i</code> luôn cần phần đuôi cho bản sao lưu; <code>''</code> nghĩa là không giữ bản sao.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nhớ <strong>việc</strong>, tra <strong>lệnh</strong>.</li>
  <li>Chữ [ĐỔI] nghĩa là dừng lại một giây trước khi bấm Enter.</li>
  <li>Cùng chữ mà khác nghĩa: <code>find</code>, <code>sort</code>, <code>curl</code>, <code>sed -i</code>.</li>
  <li>Hỏi máy trước, hỏi mạng sau.</li>
  <li>Bảng tra là thứ sống: thêm dòng mới, kiểm dòng cũ.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-13-quiz">21.13, kiểm tra Chương 21</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/02-help-system" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: hệ thống trợ giúp của PowerShell</span><span class="lc-sub"><code>Get-Help</code>, <code>Get-Command</code>, <code>Get-Member</code></span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/coreutils/manual/coreutils.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">GNU Coreutils</span><span class="lc-sub">sách chính thức của <code>ls</code>, <code>df</code>, <code>du</code>, <code>sort</code>…</span></span>
</a>
<a class="link-card" href="https://docs.brew.sh/Manpage" target="_blank" rel="noopener">
  <span class="lc-ico">🍺</span>
  <span class="lc-body"><span class="lc-title">Homebrew: mọi lệnh <code>brew</code></span><span class="lc-sub">cho cột macOS của nhóm 6</span></span>
</a>
</div>
`,
};
