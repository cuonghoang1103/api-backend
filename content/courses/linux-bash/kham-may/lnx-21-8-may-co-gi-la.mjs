export default {
  title: "21.8 — Is something strange going on? Spotting malware safely|||21.8 — Máy có gì lạ không: nhận ra mã độc, dọn an toàn, khi nào cài lại",
  slug: "lnx-21-8-may-co-gi-la",
  type: 'LESSON',
  isFreePreview: true,
  description: "Phòng thủ: phân biệt quảng cáo với mã độc thật, kiểm chỗ tự chạy, chữ ký, mã băm, và làm đúng thứ tự khi nghi bị xâm nhập.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.8 · Examining and fixing computers from the command line</span>
<h2>Is something strange going on: spotting malware, cleaning safely, and when to start over</h2>
<p class="lead">"My computer opens advertisements by itself, it must have a virus!" Maybe. Or maybe it is just a browser extension installed by mistake. Most of the "viruses" people tell you about are advertising, fake warnings, or a slow machine. But a small part is real, and that part costs money and accounts. This lesson teaches <strong>defence only</strong>: where to look, how to read it, what to do first, and when starting over is the right decision.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Tell worrying signs from merely annoying ones.</li>
  <li>Check the four places where unwanted software hides to survive a restart.</li>
  <li>Check the signature and hash of a file before opening it.</li>
  <li>Do things in the right order when a break-in is suspected, above all changing passwords.</li>
  <li>Choose between scanning, removing and reinstalling.</li>
</ul>
</div>
<div class="callout danger">
<p><strong>Stop and do three things at once if any of these is happening:</strong> someone phones as the police, a bank or Microsoft and tells you to install an app; somebody is controlling the machine remotely; money has just left the account.</p>
<ol>
  <li>Cut that machine off the network: Wi-Fi off, cable out.</li>
  <li>Use <strong>another phone</strong> to call the bank on the number printed on the card and ask them to block it.</li>
  <li>Delete and reinstall nothing yet. It is evidence.</li>
</ol>
</div>
<h3>Worrying or just annoying</h3>
<table><thead><tr><th>You see</th><th>Usually</th><th>Level</th></tr></thead><tbody>
<tr><td>"Your PC has 5 viruses, call this number" in the browser</td><td>a scam website; nothing has happened to the machine</td><td>close the tab, do not call</td></tr>
<tr><td>Advertisements in the corner even without a browser open</td><td>a site that was allowed to send notifications</td><td>take that permission away</td></tr>
<tr><td>Home page and search engine changed</td><td>an unknown browser extension</td><td>remove the extension</td></tr>
<tr><td>The antivirus is off and you did not do it</td><td>possibly real</td><td><strong>worrying</strong></td></tr>
<tr><td>Friends get odd messages from you</td><td>the account was taken over, not necessarily the machine</td><td>change the password from a clean machine</td></tr>
<tr><td>Files get strange endings and a note asks for money</td><td>ransomware</td><td><strong>off the network now</strong></td></tr>
<tr><td>The mouse moves, windows open by themselves</td><td>someone controls it remotely</td><td><strong>off the network now</strong></td></tr>
<tr><td>Slow, loud fan</td><td>usually not a virus</td><td>back to <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Lesson 21.3</a></td></tr>
</tbody></table>
<h3>What bad software wants: to survive and stay quiet</h3>
<p>To survive a restart it has to attach itself to something that starts automatically. There are not many such places, and you already know most of them.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🚪</span><div class="lz-nbody"><div class="lz-ntitle">Starting with the machine</div><div class="lz-nsub">Startup, LaunchAgents, services, <code>systemd --user</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">⏰</span><div class="lz-nbody"><div class="lz-ntitle">Scheduled jobs</div><div class="lz-nsub">Task Scheduler, <code>cron</code>, timers</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧩</span><div class="lz-nbody"><div class="lz-ntitle">Inside the browser</div><div class="lz-nsub">extensions, notification permissions</div></div></div>
  <div class="lz-node"><span class="lz-badge">📒</span><div class="lz-nbody"><div class="lz-ntitle">Changing the route</div><div class="lz-nsub">the <code>hosts</code> file, DNS, proxy, configuration profiles</div></div></div>
</div>
<h3>Step 1: is the protection on</h3>
<p>On Windows:</p>
<pre><code class="language-bash">Get-CimInstance -Namespace root/SecurityCenter2 AntiVirusProduct | Select-Object displayName      # which antivirus is registered
Get-MpComputerStatus | Format-List AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated</code></pre>
<p>You must see at least one protection running: either Defender with <code>RealTimeProtectionEnabled : True</code>, or another product that is registered and active. Defender steps aside by itself when another one is present. If <strong>nothing is running</strong>, the machine is unprotected: open Windows Security, go to Virus &amp; threat protection and turn it back on. If it refuses to turn on, that is a worrying sign.</p>
<h4>Switched off by a policy without the owner knowing</h4>
<p>One kind of "off" is easy to miss: someone, or some tool, set a <strong>policy</strong> telling Windows not to run Defender. The machine works as usual, sometimes with no warning at all, and the owner believes they are still protected. Three places to check, reading only:</p>
<pre><code class="language-powershell">Get-Service WinDefend | Select-Object Status, StartType      # is the service running, or set to Disabled
Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled
Get-ItemProperty 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows Defender' -ErrorAction SilentlyContinue |
  Select-Object DisableAntiSpyware, DisableAntiVirus         # no output means no policy turns it off</code></pre>
<p>How to read it: a service that is <code>Stopped</code> and <code>Disabled</code>, the mode <code>Not running</code>, and a value of <code>1</code> under the <code>Policies</code> key mean it was switched off on purpose, not that it stepped aside. Check too whether another antivirus is running instead; if one is, this is normal.</p>
<p>What to do next:</p>
<ul>
  <li><strong>Ask first, do not jump to conclusions.</strong> On a company or school machine IT may have set it: ask them and change nothing yourself. On a private machine: did the owner ever run a "Windows optimiser", an "update blocker" or a crack? Those often bring this along.</li>
  <li><strong>Turn it back on with the owner's agreement</strong>, restart, look at the three lines again and scan the whole machine. The time without protection is the period to be suspicious about.</li>
  <li><strong>If it switches itself off again</strong>, something on the machine is doing it. Go to the section on real cases below.</li>
</ul>
<p>macOS has XProtect built in, which updates its own rules:</p>
<pre><code class="language-bash">grep -v '^#any strange line
system_profiler SPInstallHistoryDataType | grep -A3 'XProtectPlistConfigData' | grep -E 'Version|Install Date' | tail -2      # Apple's malware rules</code></pre>
<div class="out">127.0.0.1	localhost
255.255.255.255	broadcasthost
::1             localhost
      Version: 5377
      Version: 5380</div>
<p>The first three lines are the <code>hosts</code> file, explained in step 4. The last two show that the scanning rules are being updated.</p>
<h3>Step 2: does anything unknown start by itself</h3>
<p>On Windows, look at scheduled tasks that are <strong>not</strong> Microsoft's and where they run files from:</p>
<pre><code class="language-powershell">$viec = Get-ScheduledTask | Where-Object { $_.State -ne 'Disabled' -and $_.TaskPath -notlike '&#92;Microsoft&#92;*' }
$viec.Count
$viec | ForEach-Object { $_.Actions.Execute } | Where-Object { $_ } | ForEach-Object { switch -Regex ($_) { 'Program Files' {'Program Files'; break} 'AppData|Users|Temp' {'THU MUC NGUOI DUNG'; break} 'Windows|system32' {'Windows'; break} default {'khac'} } } | Group-Object | Format-Table Count, Name
Get-Content C:&#92;Windows&#92;System32&#92;drivers&#92;etc&#92;hosts | Where-Object { $_ -notmatch '^&#92;s*(#|$)' } | Measure-Object | Select-Object Count</code></pre>
<div class="out">36

Count Name
----- ----
   29 Program Files
    2 khac
    2 THU MUC NGUOI DUNG

Count
-----
    0</div>
<p>36 tasks. 29 run from <code>Program Files</code>, where writing needs administrator rights: normal. <strong>Two run from a user's folder</strong> ("THU MUC NGUOI DUNG"); look at those first ("khac" means "other"). Many decent apps install there too, to avoid asking for permission, so this is a reason to read closely, not a verdict. The last number, 0, is how many lines were added to the <code>hosts</code> file.</p>
<p>On macOS every self-starting item is a <code>.plist</code> file. This one is a sample made for reading practice and was never loaded:</p>
<pre><code class="language-bash">plutil -p com.vi-du.nhac.plist                   # read what it runs</code></pre>
<div class="out">{
  "Label" =&gt; "com.vi-du.nhac"
  "ProgramArguments" =&gt; [
    0 =&gt; "/bin/sh"
    1 =&gt; "/Users/Shared/.an/nhac.sh"
  ]
  "RunAtLoad" =&gt; true
  "StartInterval" =&gt; 300
}</div>
<p>Three things to question here: the file it runs is in a <strong>hidden</strong> folder (<code>.an</code>, the name starts with a dot); it is under <code>/Users/Shared</code>, where everyone may write; and it runs every 300 seconds. Decent apps usually point into <code>/Applications/…</code>. Each point alone is harmless; together they demand an explanation.</p>
<p>On Linux:</p>
<pre><code class="language-bash">grep -v '^#' /etc/hosts
crontab -l 2&gt;/dev/null | grep -vc '^#scheduled jobs of this account
systemctl list-timers --no-pager --no-legend | wc -l
rpm -V openssh-clients coreutils &amp;&amp; echo "khong tep nao bi doi"      # compare files on disk with the original package</code></pre>
<div class="out">127.0.0.1   localhost localhost.localdomain localhost4 localhost4.localdomain4
::1         localhost localhost.localdomain localhost6 localhost6.localdomain6
0
8
khong tep nao bi doi</div>
<p><code>rpm -V</code> compares every file on disk with the distribution's original package. No output means no file was changed ("khong tep nao bi doi"). Debian and Ubuntu have <code>dpkg --verify</code>, not run here. Also look for unknown keys in <code>~/.ssh/authorized_keys</code> and at the logins listed by <code>last</code>.</p>
<h3>Step 3: who signed this file</h3>
<pre><code class="language-powershell">$tep = Get-Process | Where-Object Path | Select-Object -ExpandProperty Path -Unique
$tep | Get-AuthenticodeSignature | Group-Object Status | Format-Table Count, Name
Get-AuthenticodeSignature C:&#92;Windows&#92;System32&#92;notepad.exe | Format-List Status, @{n='AiKy';e={$_.SignerCertificate.Subject -replace ',.*'}}</code></pre>
<div class="out">Count Name
----- ----
  106 Valid
    7 NotSigned

Status : Valid
AiKy   : CN=Microsoft Windows</div>
<p>Among the programs running, 106 files have a valid signature and 7 are unsigned ("AiKy" means "signed by").</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — unsigned means malware, signed means safe.</strong> Both halves are wrong. Many small open-source tools are unsigned because certificates cost money. And criminals sometimes use stolen certificates. A signature answers "who made it, was it changed", not "is it good". Use it to <strong>decide what to look at first</strong>: unsigned + in a user's folder + starts by itself = top of the list.</p></div>
<p>For a downloaded file, compare its hash with the one the maker published:</p>
<pre><code class="language-bash">echo 'bo cai dat gia de tap' &gt; bo-cai.dmg        # a downloaded file, made up for practice
shasum -a 256 bo-cai.dmg
shasum -a 256 -c SHA256SUMS                      # the maker publishes SHA256SUMS
echo x &gt;&gt; bo-cai.dmg
shasum -a 256 -c SHA256SUMS</code></pre>
<div class="out">94053e8f11bf5368059cfd3b71e7f1f627847defc750ddf433c3091f01e11013  bo-cai.dmg
bo-cai.dmg: OK
bo-cai.dmg: FAILED
shasum: WARNING: 1 computed checksum did NOT match</div>
<p>One extra line in the file and it says <code>FAILED</code>. Note: a hash taken from the <strong>same page</strong> as the file only proves the download is complete. If the page itself was taken over, the attacker can change both.</p>
<p>To ask many antivirus engines at once, VirusTotal lets you <strong>search by hash</strong>. Do not upload private files there: uploaded files are shared with others.</p>
<h3>Step 4: has the route been bent</h3>
<p>A clean <code>hosts</code> file has only the few <code>localhost</code> lines shown above. A bank's name or an update server pointing at an unknown address is a serious sign. Check the proxy and DNS in the network settings too, and configuration profiles on a Mac with <code>profiles list</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Lesson 21.2</a>).</p>
<p>In the browser, open the extensions page (<code>chrome://extensions</code>, <code>about:addons</code>) <strong>together with the owner</strong> and ask about each one: "did you install this?" Many cases end right here.</p>
<h3>If it looks real: the right order</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Cut the network</span><span class="lz-d">so it cannot send more data or receive orders</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">From <strong>another device</strong>, change passwords</span><span class="lz-d">email first, then the bank, then social media; sign out everywhere; turn on two-factor</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Copy the data off</span><span class="lz-d">photos and documents; <strong>not</strong> programs, installers, <code>.exe</code>, <code>.bat</code>, <code>.js</code> or <code>.lnk</code> files</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Scan while the system is not running</span><span class="lz-d">Windows: Microsoft Defender Offline</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Decide</span><span class="lz-d">cleaned, or reinstall</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing passwords on the suspect machine.</strong> If something records the keys you press, you have just handed over the new password too. Step 2 belongs on a phone or another computer. Email comes first because every other account resets its password through email.</p></div>
<h3>Clean it or start over</h3>
<table><thead><tr><th>Situation</th><th>Do</th></tr></thead><tbody>
<tr><td>Browser extension, advertising, an unknown app that can be removed</td><td>remove, scan, watch for a week</td></tr>
<tr><td>A crack that ran with administrator rights</td><td>reinstall</td></tr>
<tr><td>Someone controlled it remotely, even for ten minutes</td><td>reinstall</td></tr>
<tr><td>The antivirus will not start, or it returns after cleaning</td><td>reinstall</td></tr>
<tr><td>The machine is used for banking or business money</td><td>reinstall, without regret</td></tr>
<tr><td>Ransomware</td><td>leave the disk as it is, ask an expert, look for a tool at No More Ransom</td></tr>
</tbody></table>
<p>The reason to lean towards reinstalling: once an attacker had administrator rights, you cannot prove that you found everything. Install from the official installer, made on a clean machine, then copy back only data. To make the installer follow the official pages: <a href="https://support.microsoft.com/en-us/windows/create-installation-media-for-windows-99a58364-8c02-206f-aa6f-40c3b507420d" target="_blank" rel="noopener">Microsoft for Windows</a>, <a href="https://support.apple.com/en-us/101578" target="_blank" rel="noopener">Apple for the Mac</a>. A Mac usually needs no USB stick: <a href="https://support.apple.com/en-us/102655" target="_blank" rel="noopener">reinstalling from Recovery</a> is enough. Why a computer can start from USB and how to choose the start-up disk is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-6-tu-nut-nguon-toi-dau-nhac">Lesson 15.6</a>.</p>
<h3>What not to do</h3>
<ul>
  <li>Do not download an "antivirus" from an advertisement. Many of those are the malware.</li>
  <li>Do not run two antivirus programs together: they block each other and slow the machine.</li>
  <li>Do not open a suspicious file "just to see", not even in a virtual machine, until you have learned how to isolate one.</li>
  <li>Do not open the owner's email, messages or photos to look for traces. They have to do that themselves.</li>
  <li>Do not promise "completely clean". Say: "I no longer see any sign in the places I checked".</li>
</ul>
<h3>What to tell the person</h3>
<p>"Nothing has happened to your computer. A website was allowed to send notifications and used it for advertising; we have switched that off together." Or: "Someone was inside your computer the other day. I cannot be sure what they left. The safest way is to reinstall; I have copied your photos. Let's change your bank and email passwords on your phone right now." Do not blame them. People who feel ashamed will hide it next time.</p>
<h3>When to stop and ask someone else</h3>
<ul>
  <li>Money is gone: the bank first, then the police. Leave the machine as it is and save the messages and phone numbers.</li>
  <li>A company machine: cut the network, tell IT <strong>at once</strong>, clean nothing. Cleaning destroys the traces they need.</li>
  <li>Data encrypted and no backup: do not hurry to pay, ask an expert.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧰</span><div class="lz-nbody"><div class="lz-ntitle">Autoruns</div><div class="lz-nsub">Microsoft's tool that lists <strong>every</strong> place where things start on Windows, with signatures. Turn on "Hide Microsoft entries" to keep it short. See <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">Lesson 22.8</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📸</span><div class="lz-nbody"><div class="lz-ntitle">A clean baseline</div><div class="lz-nsub">Save the list of start-up items, services and open ports while the machine is healthy. Compare with <code>diff</code> or <code>Compare-Object</code> when in doubt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔗</span><div class="lz-nbody"><div class="lz-ntitle">Look at parents and children</div><div class="lz-nsub">Word starting PowerShell, PowerShell downloading a file: the chain is more suspicious than each process alone.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📕</span><div class="lz-nbody"><div class="lz-ntitle">Incident procedure</div><div class="lz-nsub">At work: detect, contain, collect evidence, remove, recover, learn. Keeping the timeline is a role of its own.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A user reports a window saying the PC is infected."<br><em>Sample:</em> "I check whether it is a web page or the real security software. If it is a page, close the tab, remove the notification permission, look at extensions."<br><em>Follow-up:</em> "What if they already called the number?"</li>
  <li><strong>Intermediate:</strong> "Where do you look for unknown software that starts by itself?"<br><em>Sample:</em> "Startup, services, scheduled tasks, browser extensions. I look first at unsigned files in a user's folder."<br><em>Follow-up:</em> "Can you skip it once the signature is valid?"</li>
  <li><strong>Hard:</strong> "An employee's machine may be compromised. Your first three actions?"<br><em>Sample:</em> "Isolate it from the network but keep it on if evidence is needed, end that account's sessions and reset its password from another machine, tell the security team and note the time."<br><em>Follow-up:</em> "Why not reinstall right away?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Is protection on</td><td><code>Get-MpComputerStatus</code></td><td>XProtect runs by itself; <code>spctl --status</code></td><td><code>sestatus</code>, the firewall</td></tr>
<tr><td>What starts itself</td><td><code>Get-CimInstance Win32_StartupCommand</code></td><td><code>ls ~/Library/LaunchAgents</code></td><td><code>systemctl --user list-unit-files --state=enabled</code></td></tr>
<tr><td>Scheduled jobs</td><td><code>Get-ScheduledTask</code></td><td><code>crontab -l</code></td><td><code>systemctl list-timers</code>, <code>crontab -l</code></td></tr>
<tr><td>Who signed it</td><td><code>Get-AuthenticodeSignature</code></td><td><code>spctl -a -vv</code></td><td><code>rpm -V</code> / <code>dpkg --verify</code></td></tr>
<tr><td>Hash</td><td><code>Get-FileHash</code></td><td><code>shasum -a 256</code></td><td><code>sha256sum</code></td></tr>
<tr><td>The hosts file</td><td><code>Get-Content C:&#92;Windows&#92;System32&#92;drivers&#92;etc&#92;hosts</code></td><td><code>cat /etc/hosts</code></td><td><code>cat /etc/hosts</code></td></tr>
</tbody></table>
<p>Not run while writing: <code>dpkg --verify</code> and Defender's offline scan. The Defender check was run, but its output is not shown because it describes the protection of a real machine.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine. Only read; remove nothing during the exercise.</p>
<ol>
  <li>Check the protection: which product is on, and when was it last updated?</li>
  <li>List start-up items and scheduled jobs. Mark each one: recognised, or to look up.</li>
  <li>Choose one to look up. Write down where the file is, who signed it and when it runs. Conclude in one sentence.</li>
  <li>Download an open-source program that publishes its SHA-256 and compare the hash.</li>
  <li>Open your browser's extensions page. Is there one you do not remember installing?</li>
</ol>
<p><strong>Done when:</strong> you have saved a "clean baseline" to compare with later.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>A browser page shouts "5 viruses found, call this number". What do you do?<br>A. Call, but give no password<br>B. Install the scanner it offers<br>C. Close the tab<br>D. Reinstall the system today, to be on the safe side</li>
  <li>You suspect a keylogger. Where do you change the email password?<br>A. On another, clean device<br>B. On this machine, quickly, before it notices<br>C. On this machine, in a private window<br>D. Nowhere until the scan is finished</li>
  <li>A running program is unsigned. What is the correct reading?<br>A. It is malware, delete it<br>B. It cannot be harmful<br>C. Windows will block it at the next start<br>D. Look closer: where is it, does it start itself</li>
  <li>A stranger controlled the machine remotely for ten minutes yesterday. The scan finds nothing. What now?<br>A. Nothing, the scan is clean<br>B. Reinstall from an official installer<br>C. Install a second antivirus next to the first<br>D. Change the wallpaper password and wait a month</li>
  <li>Which saved list is most useful when you later suspect an infection?<br>A. Start-up items from when the machine was healthy<br>B. The names of all your photos<br>C. The browser history of the last year<br>D. Every error in the system log since the day you bought it</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Malware</span><span class="v">the general name for harmful software: viruses, keyloggers, ransomware…</span></div>
  <div class="kv"><span class="k">Persistence</span><span class="v">how software starts itself again after a restart</span></div>
  <div class="kv"><span class="k">Keylogger</span><span class="v">software that records everything you type</span></div>
  <div class="kv"><span class="k">Ransomware</span><span class="v">encrypts data and demands money for it</span></div>
  <div class="kv"><span class="k">Two-factor authentication</span><span class="v">a second code besides the password</span></div>
  <div class="kv"><span class="k">Baseline</span><span class="v">the state of a healthy machine, kept for comparison</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> A web page cannot scan your computer. The number leads to the scammers.</li>
  <li><strong>A.</strong> Whatever records keys also records the new password, in any window.</li>
  <li><strong>D.</strong> A signature helps you set priorities. It does not convict or acquit anyone.</li>
  <li><strong>B.</strong> A clean scan does not prove that nothing was left. Starting over does.</li>
  <li><strong>A.</strong> With a baseline you only read what is new.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>A virus warning in the browser is nearly always a scam. Close it, do not call.</li>
  <li>Four places to check: start-up, scheduled jobs, the browser, the network route.</li>
  <li>A signature says who made it, not whether it is good.</li>
  <li>If it is real: cut the network, change passwords from another device, copy data, scan, decide.</li>
  <li>Remote control by a stranger, or a crack run as administrator: reinstall.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">21.9, writing your own <code>khammay</code></a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-offline" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Defender Offline</span><span class="lc-sub">scanning while Windows is not running</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/mac-help/protect-your-mac-from-malware-mh40596/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: protect your Mac from malware</span><span class="lc-sub">built-in layers and recommended settings</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Microsoft Sysinternals: Autoruns</span><span class="lc-sub">every place where things start on Windows</span></span>
</a>
<a class="link-card" href="https://www.nomoreransom.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">No More Ransom</span><span class="lc-sub">free decryption tools for some kinds of ransomware</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.8 · Khám và chữa máy bằng lệnh</span>
<h2>Máy có gì lạ không: nhận ra mã độc, dọn an toàn, và khi nào nên cài lại</h2>
<p class="lead">"Máy mình tự mở trang quảng cáo, chắc dính virus rồi!" Có thể đúng, có thể chỉ là một tiện ích trình duyệt cài nhầm. Phần lớn "virus" người quen kể với bạn là quảng cáo, là thông báo giả, hoặc là máy chậm. Nhưng có một phần nhỏ là thật, và phần đó làm mất tiền, mất tài khoản. Bài này chỉ dạy <strong>phòng thủ</strong>: nhìn vào đâu, đọc thế nào, làm gì trước, và lúc nào thì cài lại từ đầu là quyết định đúng.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Phân biệt dấu hiệu đáng lo với dấu hiệu chỉ gây khó chịu.</li>
  <li>Kiểm bốn chỗ mà phần mềm lạ hay bám vào để sống sót sau khi khởi động lại.</li>
  <li>Kiểm chữ ký và mã băm của một tệp trước khi mở.</li>
  <li>Làm đúng thứ tự khi nghi máy đã bị xâm nhập, nhất là chuyện đổi mật khẩu.</li>
  <li>Quyết định giữa quét, gỡ và cài lại.</li>
</ul>
</div>
<div class="callout danger">
<p><strong>Dừng lại, làm ngay ba việc nếu có một trong các chuyện này:</strong> ai đó gọi điện xưng là công an, ngân hàng, Microsoft và bảo cài ứng dụng; có người đang điều khiển máy từ xa; tiền trong tài khoản vừa bị trừ.</p>
<ol>
  <li>Ngắt mạng máy đó: tắt Wi-Fi, rút dây.</li>
  <li>Dùng <strong>một điện thoại khác</strong> gọi ngân hàng theo số in sau thẻ, yêu cầu khoá.</li>
  <li>Chưa xoá, chưa cài lại gì. Đó là bằng chứng.</li>
</ol>
</div>
<h3>Đáng lo hay chỉ khó chịu</h3>
<table><thead><tr><th>Thấy</th><th>Thường là</th><th>Mức</th></tr></thead><tbody>
<tr><td>Cửa sổ "máy bạn có 5 virus, gọi số này" trong trình duyệt</td><td>trang web lừa đảo, máy chưa bị gì</td><td>đóng thẻ, không gọi</td></tr>
<tr><td>Quảng cáo ở góc màn hình kể cả khi không mở web</td><td>một trang được cho phép gửi thông báo</td><td>tắt quyền thông báo của trình duyệt</td></tr>
<tr><td>Trang chủ, máy tìm kiếm tự đổi</td><td>tiện ích trình duyệt lạ</td><td>gỡ tiện ích</td></tr>
<tr><td>Diệt virus bị tắt mà bạn không tắt</td><td>có thể thật</td><td><strong>đáng lo</strong></td></tr>
<tr><td>Bạn bè nhận tin nhắn lạ từ bạn</td><td>tài khoản bị chiếm, chưa chắc là máy</td><td>đổi mật khẩu từ máy sạch</td></tr>
<tr><td>Tệp đổi đuôi lạ, có thư đòi tiền</td><td>mã độc tống tiền</td><td><strong>ngắt mạng ngay</strong></td></tr>
<tr><td>Chuột tự chạy, cửa sổ tự mở</td><td>có người điều khiển từ xa</td><td><strong>ngắt mạng ngay</strong></td></tr>
<tr><td>Máy chậm, quạt kêu</td><td>thường không phải virus</td><td>quay lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Bài 21.3</a></td></tr>
</tbody></table>
<h3>Phần mềm xấu muốn gì: sống sót và ở yên</h3>
<p>Muốn sống qua lần khởi động lại, nó phải bám vào một chỗ tự chạy. Số chỗ đó không nhiều, và bạn đã biết gần hết.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🚪</span><div class="lz-nbody"><div class="lz-ntitle">Khởi động cùng máy</div><div class="lz-nsub">Startup, LaunchAgents, dịch vụ, <code>systemd --user</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">⏰</span><div class="lz-nbody"><div class="lz-ntitle">Việc hẹn giờ</div><div class="lz-nsub">Task Scheduler, <code>cron</code>, timer</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧩</span><div class="lz-nbody"><div class="lz-ntitle">Bên trong trình duyệt</div><div class="lz-nsub">tiện ích, quyền thông báo</div></div></div>
  <div class="lz-node"><span class="lz-badge">📒</span><div class="lz-nbody"><div class="lz-ntitle">Chỉnh đường đi</div><div class="lz-nsub">tệp <code>hosts</code>, DNS, proxy, hồ sơ cấu hình</div></div></div>
</div>
<h3>Bước 1: lớp bảo vệ có đang bật không</h3>
<p>Trên Windows:</p>
<pre><code class="language-bash">Get-CimInstance -Namespace root/SecurityCenter2 AntiVirusProduct | Select-Object displayName      # phần mềm diệt virus nào đã đăng ký
Get-MpComputerStatus | Format-List AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated</code></pre>
<p>Phải thấy ít nhất một phần mềm đang bật: hoặc Defender có <code>RealTimeProtectionEnabled : True</code>, hoặc một phần mềm khác đứng tên và đang chạy. Defender tự nhường chỗ khi có phần mềm khác. Nếu <strong>không cái nào chạy</strong>, máy đang để trần: mở Windows Security, vào Virus &amp; threat protection, bật lại. Không bật lại được thì đó là dấu hiệu đáng lo.</p>
<h4>Bị tắt bằng chính sách mà chủ máy không hay</h4>
<p>Có một kiểu tắt dễ bỏ sót: ai đó, hoặc một công cụ nào đó, đặt <strong>chính sách</strong> bảo Windows đừng chạy Defender. Máy vẫn chạy bình thường, có khi không cảnh báo gì, và chủ máy tin là mình vẫn được bảo vệ. Ba chỗ để kiểm, chỉ đọc:</p>
<pre><code class="language-powershell">Get-Service WinDefend | Select-Object Status, StartType      # dịch vụ có chạy không, có bị đặt Disabled không
Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled
Get-ItemProperty 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows Defender' -ErrorAction SilentlyContinue |
  Select-Object DisableAntiSpyware, DisableAntiVirus         # không in gì là không có chính sách nào tắt nó</code></pre>
<p>Đọc như sau: dịch vụ <code>Stopped</code> cùng <code>Disabled</code>, chế độ <code>Not running</code>, và có giá trị <code>1</code> trong khoá <code>Policies</code> thì nó đã bị tắt có chủ ý, không phải tạm nhường chỗ. Nhớ kiểm luôn xem có phần mềm diệt virus khác đang chạy thay không; nếu có thì chuyện này bình thường.</p>
<p>Việc cần làm tiếp:</p>
<ul>
  <li><strong>Hỏi trước, đừng kết luận.</strong> Máy công ty hay trường học: có thể do bộ phận IT đặt, hãy hỏi họ và không tự sửa. Máy riêng: chủ máy có từng chạy công cụ "tối ưu Windows", "tắt cập nhật" hay phần mềm bẻ khoá không? Những thứ đó hay kèm việc này.</li>
  <li><strong>Bật lại với sự đồng ý của chủ máy</strong>, khởi động lại, rồi xem lại ba dòng trên và quét toàn máy. Thời gian máy không được bảo vệ là khoảng cần nghi ngờ.</li>
  <li><strong>Bật rồi mà nó tự tắt lại</strong> thì có thứ gì đó trong máy đang làm việc đó. Chuyển sang phần xử lý khi nghi thật ở dưới.</li>
</ul>
<p>macOS có sẵn XProtect, tự cập nhật luật nhận dạng:</p>
<pre><code class="language-bash">grep -v '^#' /etc/hosts                          # có dòng lạ nào không
system_profiler SPInstallHistoryDataType | grep -A3 'XProtectPlistConfigData' | grep -E 'Version|Install Date' | tail -2      # bản quét mã độc của Apple</code></pre>
<div class="out">127.0.0.1	localhost
255.255.255.255	broadcasthost
::1             localhost
      Version: 5377
      Version: 5380</div>
<p>Ba dòng đầu là tệp <code>hosts</code>, sẽ nói ở bước 4. Hai dòng cuối cho thấy luật quét đang được cập nhật đều.</p>
<h3>Bước 2: thứ tự chạy có gì không nhận ra</h3>
<p>Trên Windows, xem việc hẹn giờ <strong>không</strong> phải của Microsoft và nơi chúng chạy tệp:</p>
<pre><code class="language-powershell">$viec = Get-ScheduledTask | Where-Object { $_.State -ne 'Disabled' -and $_.TaskPath -notlike '&#92;Microsoft&#92;*' }
$viec.Count
$viec | ForEach-Object { $_.Actions.Execute } | Where-Object { $_ } | ForEach-Object { switch -Regex ($_) { 'Program Files' {'Program Files'; break} 'AppData|Users|Temp' {'THU MUC NGUOI DUNG'; break} 'Windows|system32' {'Windows'; break} default {'khac'} } } | Group-Object | Format-Table Count, Name
Get-Content C:&#92;Windows&#92;System32&#92;drivers&#92;etc&#92;hosts | Where-Object { $_ -notmatch '^&#92;s*(#|$)' } | Measure-Object | Select-Object Count</code></pre>
<div class="out">36

Count Name
----- ----
   29 Program Files
    2 khac
    2 THU MUC NGUOI DUNG

Count
-----
    0</div>
<p>36 việc. 29 việc chạy từ <code>Program Files</code>, nơi muốn ghi vào phải có quyền quản trị: bình thường. <strong>Hai việc chạy từ thư mục người dùng</strong> là chỗ xem trước. Nhiều ứng dụng tử tế cũng cài ở đó để khỏi xin quyền, nên đây là lý do để đọc kỹ, chưa phải lời kết tội. Con số cuối, 0, là số dòng tự thêm trong tệp <code>hosts</code>.</p>
<p>Trên macOS, mỗi mục tự chạy là một tệp <code>.plist</code>. Đây là một tệp mẫu mình tạo để tập đọc, không nạp vào máy:</p>
<pre><code class="language-bash">plutil -p com.vi-du.nhac.plist                   # đọc xem nó chạy gì</code></pre>
<div class="out">{
  "Label" =&gt; "com.vi-du.nhac"
  "ProgramArguments" =&gt; [
    0 =&gt; "/bin/sh"
    1 =&gt; "/Users/Shared/.an/nhac.sh"
  ]
  "RunAtLoad" =&gt; true
  "StartInterval" =&gt; 300
}</div>
<p>Ba điểm phải hỏi khi đọc nó: tệp chạy nằm trong thư mục <strong>ẩn</strong> (<code>.an</code>, tên bắt đầu bằng dấu chấm); nó ở <code>/Users/Shared</code>, nơi ai cũng ghi được; và cứ 300 giây lại chạy. Ứng dụng tử tế thường trỏ vào <code>/Applications/…</code>. Từng điểm riêng lẻ thì vô hại, cộng lại thì phải tìm hiểu cho ra.</p>
<p>Trên Linux:</p>
<pre><code class="language-bash">grep -v '^#' /etc/hosts
crontab -l 2&gt;/dev/null | grep -vc '^#'           # số việc hẹn giờ của tài khoản này
systemctl list-timers --no-pager --no-legend | wc -l
rpm -V openssh-clients coreutils &amp;&amp; echo "khong tep nao bi doi"      # so tệp trên ổ với gói gốc</code></pre>
<div class="out">127.0.0.1   localhost localhost.localdomain localhost4 localhost4.localdomain4
::1         localhost localhost.localdomain localhost6 localhost6.localdomain6
0
8
khong tep nao bi doi</div>
<p><code>rpm -V</code> so từng tệp trên ổ với gói gốc của bản phân phối. Không in gì là không tệp nào bị đổi. Debian và Ubuntu có <code>dpkg --verify</code>, chưa chạy ở đây. Xem thêm khoá lạ trong <code>~/.ssh/authorized_keys</code> và các lần đăng nhập bằng <code>last</code>.</p>
<h3>Bước 3: tệp này do ai ký</h3>
<pre><code class="language-powershell">$tep = Get-Process | Where-Object Path | Select-Object -ExpandProperty Path -Unique
$tep | Get-AuthenticodeSignature | Group-Object Status | Format-Table Count, Name
Get-AuthenticodeSignature C:&#92;Windows&#92;System32&#92;notepad.exe | Format-List Status, @{n='AiKy';e={$_.SignerCertificate.Subject -replace ',.*'}}</code></pre>
<div class="out">Count Name
----- ----
  106 Valid
    7 NotSigned

Status : Valid
AiKy   : CN=Microsoft Windows</div>
<p>Trong các chương trình đang chạy, 106 tệp có chữ ký hợp lệ, 7 tệp không ký.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — không có chữ ký thì là mã độc, có chữ ký thì an toàn.</strong> Cả hai vế đều sai. Nhiều công cụ nguồn mở nhỏ không ký vì chứng chỉ tốn tiền. Ngược lại, kẻ xấu đôi khi dùng chứng chỉ ăn cắp. Chữ ký trả lời "ai làm ra, có bị sửa không", không trả lời "có tốt không". Dùng nó để <strong>xếp thứ tự xem trước</strong>: không ký + nằm trong thư mục người dùng + tự chạy = xem đầu tiên.</p></div>
<p>Với tệp tải về, so mã băm với con số hãng công bố:</p>
<pre><code class="language-bash">echo 'bo cai dat gia de tap' &gt; bo-cai.dmg        # tệp tải về, giả để tập
shasum -a 256 bo-cai.dmg
shasum -a 256 -c SHA256SUMS                      # hãng công bố SHA256SUMS
echo x &gt;&gt; bo-cai.dmg
shasum -a 256 -c SHA256SUMS</code></pre>
<div class="out">94053e8f11bf5368059cfd3b71e7f1f627847defc750ddf433c3091f01e11013  bo-cai.dmg
bo-cai.dmg: OK
bo-cai.dmg: FAILED
shasum: WARNING: 1 computed checksum did NOT match</div>
<p>Chỉ thêm một dòng vào tệp là <code>FAILED</code>. Lưu ý: mã băm lấy từ <strong>cùng một trang</strong> với tệp thì chỉ chứng minh tải không thiếu. Trang đã bị chiếm thì kẻ xấu sửa được cả hai.</p>
<p>Muốn hỏi nhiều phần mềm diệt virus cùng lúc, VirusTotal cho <strong>tra bằng mã băm</strong>. Đừng tải tệp riêng tư lên đó: tệp tải lên được chia sẻ với bên khác.</p>
<h3>Bước 4: đường đi có bị bẻ không</h3>
<p>Tệp <code>hosts</code> sạch chỉ có vài dòng <code>localhost</code> như ở trên. Thấy tên ngân hàng hay trang cập nhật trỏ tới một địa chỉ lạ là dấu hiệu nặng. Cũng xem proxy và DNS trong cài đặt mạng, và hồ sơ cấu hình trên Mac bằng <code>profiles list</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Bài 21.2</a>).</p>
<p>Trong trình duyệt, mở trang quản lý tiện ích (<code>chrome://extensions</code>, <code>about:addons</code>) <strong>cùng chủ máy</strong> và hỏi từng cái: "cái này chị cài à?" Rất nhiều ca dừng ở đây.</p>
<h3>Nếu nghi là thật: làm đúng thứ tự</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ngắt mạng</span><span class="lz-d">để nó không gửi thêm dữ liệu, không nhận lệnh</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Từ <strong>máy khác</strong>, đổi mật khẩu</span><span class="lz-d">email trước, rồi ngân hàng, rồi mạng xã hội; đăng xuất mọi thiết bị; bật xác thực hai lớp</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chép dữ liệu ra</span><span class="lz-d">ảnh, tài liệu; <strong>không</strong> chép chương trình, bộ cài, tệp <code>.exe</code>, <code>.bat</code>, <code>.js</code>, <code>.lnk</code></span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Quét khi hệ điều hành chưa chạy</span><span class="lz-d">Windows: Microsoft Defender Offline</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Quyết định</span><span class="lz-d">dọn được, hay cài lại</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi mật khẩu ngay trên máy đang nghi.</strong> Nếu có phần mềm ghi phím, bạn vừa trao luôn mật khẩu mới. Bước 2 phải làm trên điện thoại hoặc máy khác. Email đứng đầu vì mọi tài khoản khác đều đặt lại mật khẩu qua email.</p></div>
<h3>Dọn hay cài lại</h3>
<table><thead><tr><th>Tình huống</th><th>Nên</th></tr></thead><tbody>
<tr><td>Tiện ích trình duyệt, quảng cáo, ứng dụng lạ gỡ được</td><td>gỡ, quét, theo dõi một tuần</td></tr>
<tr><td>Phần mềm bẻ khoá đã chạy bằng quyền quản trị</td><td>cài lại</td></tr>
<tr><td>Có người đã điều khiển từ xa, dù chỉ mười phút</td><td>cài lại</td></tr>
<tr><td>Diệt virus không bật lên được, tái đi tái lại sau khi dọn</td><td>cài lại</td></tr>
<tr><td>Máy dùng để giao dịch tiền bạc</td><td>cài lại, đừng tiếc</td></tr>
<tr><td>Tống tiền</td><td>giữ nguyên ổ, hỏi chuyên gia, tìm công cụ giải mã ở No More Ransom</td></tr>
</tbody></table>
<p>Lý do nghiêng về cài lại: khi kẻ xấu từng có quyền quản trị, bạn không chứng minh được là đã tìm hết. Cài lại từ bộ cài chính thức, tạo trên một máy sạch, rồi chỉ chép dữ liệu về. Cách tạo bộ cài theo trang chính thức: <a href="https://support.microsoft.com/en-us/windows/create-installation-media-for-windows-99a58364-8c02-206f-aa6f-40c3b507420d" target="_blank" rel="noopener">Microsoft cho Windows</a>, <a href="https://support.apple.com/en-us/101578" target="_blank" rel="noopener">Apple cho Mac</a>. Mac thường không cần USB: <a href="https://support.apple.com/en-us/102655" target="_blank" rel="noopener">cài lại từ Recovery</a> là đủ. Vì sao máy khởi động được từ USB và chọn ổ khởi động ra sao: <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-6-tu-nut-nguon-toi-dau-nhac">Bài 15.6</a>.</p>
<h3>Việc không làm</h3>
<ul>
  <li>Không tải "phần mềm diệt virus" từ quảng cáo. Rất nhiều cái chính là mã độc.</li>
  <li>Không cài hai phần mềm diệt virus cùng chạy: chúng cản nhau và làm máy ì.</li>
  <li>Không mở thử tệp nghi ngờ "xem nó là gì", kể cả trên máy ảo, khi bạn chưa học cách cách ly.</li>
  <li>Không mở email, tin nhắn, ảnh của chủ máy để tìm dấu vết. Việc đó phải do chính họ làm.</li>
  <li>Không hứa "sạch hoàn toàn". Hãy nói: "mình không còn thấy dấu hiệu nào ở những chỗ đã kiểm".</li>
</ul>
<h3>Nói gì với người nhờ</h3>
<p>"Máy bạn chưa bị gì. Một trang web được phép gửi thông báo nên nó hiện quảng cáo, mình đã tắt cùng bạn." Hoặc: "Hôm trước có người vào máy bác từ xa. Cháu không chắc họ để lại gì. Cách yên tâm nhất là cài lại; ảnh của bác cháu đã chép ra. Mật khẩu ngân hàng và email mình đổi trên điện thoại ngay bây giờ nhé." Đừng trách. Người bị lừa mà thấy xấu hổ sẽ giấu lần sau.</p>
<h3>Khi nào dừng và nhờ người khác</h3>
<ul>
  <li>Đã mất tiền: ngân hàng trước, rồi trình báo công an. Giữ nguyên máy, chụp lại tin nhắn, số điện thoại.</li>
  <li>Máy cơ quan: ngắt mạng, báo IT <strong>ngay</strong>, đừng tự dọn. Bạn dọn là mất dấu vết họ cần.</li>
  <li>Dữ liệu bị mã hoá mà không có bản sao: đừng trả tiền vội, hỏi chuyên gia.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧰</span><div class="lz-nbody"><div class="lz-ntitle">Autoruns</div><div class="lz-nsub">Công cụ của Microsoft liệt kê <strong>mọi</strong> chỗ tự chạy trên Windows, kèm chữ ký. Bật "Hide Microsoft entries" để còn ít dòng. Xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">Bài 22.8</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📸</span><div class="lz-nbody"><div class="lz-ntitle">Mốc sạch</div><div class="lz-nsub">Chụp danh sách tự chạy, dịch vụ, cổng đang mở lúc máy còn tốt. So bằng <code>diff</code> hay <code>Compare-Object</code> khi nghi ngờ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔗</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn quan hệ cha con</div><div class="lz-nsub">Word mở PowerShell, PowerShell tải tệp: chuỗi đó đáng ngờ hơn từng tiến trình đứng riêng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📕</span><div class="lz-nbody"><div class="lz-ntitle">Quy trình sự cố</div><div class="lz-nsub">Ở công ty: phát hiện, khoanh vùng, thu bằng chứng, loại bỏ, phục hồi, rút kinh nghiệm. Người viết nhật ký giờ giấc là một vai riêng.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Người dùng báo có cửa sổ nói máy nhiễm virus."<br><em>Mẫu:</em> "Em xem đó là trang web hay thông báo của phần mềm bảo mật thật. Trang web thì đóng thẻ, tắt quyền thông báo, xem tiện ích."<br><em>Đào sâu:</em> "Họ đã gọi vào số trên màn hình rồi thì sao?"</li>
  <li><strong>Trung bình:</strong> "Em kiểm những chỗ nào để tìm phần mềm tự chạy lạ?"<br><em>Mẫu:</em> "Startup, dịch vụ, việc hẹn giờ, tiện ích trình duyệt. Em ưu tiên thứ không ký, nằm trong thư mục người dùng."<br><em>Đào sâu:</em> "Có chữ ký hợp lệ rồi thì bỏ qua được chưa?"</li>
  <li><strong>Khó:</strong> "Một máy nhân viên nghi bị chiếm quyền. Ba việc đầu tiên?"<br><em>Mẫu:</em> "Cách ly khỏi mạng nhưng giữ máy bật nếu cần thu bằng chứng, khoá phiên và đổi mật khẩu tài khoản đó từ máy khác, báo đội an ninh và ghi giờ."<br><em>Đào sâu:</em> "Vì sao không cài lại ngay?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Lớp bảo vệ bật chưa</td><td><code>Get-MpComputerStatus</code></td><td>XProtect tự chạy; <code>spctl --status</code></td><td><code>sestatus</code>, tường lửa</td></tr>
<tr><td>Thứ tự chạy</td><td><code>Get-CimInstance Win32_StartupCommand</code></td><td><code>ls ~/Library/LaunchAgents</code></td><td><code>systemctl --user list-unit-files --state=enabled</code></td></tr>
<tr><td>Việc hẹn giờ</td><td><code>Get-ScheduledTask</code></td><td><code>crontab -l</code></td><td><code>systemctl list-timers</code>, <code>crontab -l</code></td></tr>
<tr><td>Ai ký</td><td><code>Get-AuthenticodeSignature</code></td><td><code>spctl -a -vv</code></td><td><code>rpm -V</code> / <code>dpkg --verify</code></td></tr>
<tr><td>Mã băm</td><td><code>Get-FileHash</code></td><td><code>shasum -a 256</code></td><td><code>sha256sum</code></td></tr>
<tr><td>Tệp hosts</td><td><code>Get-Content C:&#92;Windows&#92;System32&#92;drivers&#92;etc&#92;hosts</code></td><td><code>cat /etc/hosts</code></td><td><code>cat /etc/hosts</code></td></tr>
</tbody></table>
<p>Chưa chạy khi soạn bài: <code>dpkg --verify</code>, quét offline của Defender. Khối kiểm Defender đã chạy, nhưng kết quả không in ra đây vì đó là tình trạng bảo vệ của một máy thật.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn. Chỉ đọc, không gỡ gì trong lúc tập.</p>
<ol>
  <li>Kiểm lớp bảo vệ: phần mềm nào đang bật, cập nhật lần cuối khi nào?</li>
  <li>Liệt kê thứ tự chạy và việc hẹn giờ. Đánh dấu mỗi mục: nhận ra, hoặc phải tra.</li>
  <li>Chọn một mục phải tra. Viết ra: tệp nằm đâu, ai ký, chạy lúc nào. Kết luận bằng một câu.</li>
  <li>Tải một phần mềm nguồn mở có công bố SHA-256, so mã băm.</li>
  <li>Mở trang tiện ích của trình duyệt. Có cái nào bạn không nhớ đã cài?</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một danh sách "mốc sạch" lưu lại để so về sau.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Một trang web hiện to "phát hiện 5 virus, gọi số này". Làm gì?<br>A. Gọi, nhưng không đưa mật khẩu<br>B. Cài phần mềm quét nó mời<br>C. Đóng thẻ đó<br>D. Cài lại máy ngay hôm nay cho chắc</li>
  <li>Bạn nghi máy có phần mềm ghi phím. Đổi mật khẩu email ở đâu?<br>A. Trên một thiết bị khác, sạch<br>B. Ngay trên máy này, thật nhanh<br>C. Trên máy này, dùng cửa sổ ẩn danh<br>D. Chưa đổi, chờ quét xong đã</li>
  <li>Một chương trình đang chạy không có chữ ký. Hiểu thế nào là đúng?<br>A. Là mã độc, xoá đi<br>B. Không thể gây hại<br>C. Lần khởi động sau Windows sẽ chặn<br>D. Xem kỹ hơn: nằm đâu, có tự chạy không</li>
  <li>Hôm qua có người lạ điều khiển máy từ xa mười phút. Quét không thấy gì. Làm gì?<br>A. Không làm gì, quét sạch rồi<br>B. Cài lại từ bộ cài chính thức<br>C. Cài thêm phần mềm diệt virus thứ hai<br>D. Đổi mật khẩu màn hình khoá rồi chờ một tháng</li>
  <li>Danh sách nào lưu sẵn sẽ có ích nhất khi sau này nghi nhiễm?<br>A. Các mục tự chạy lúc máy còn tốt<br>B. Tên mọi tấm ảnh của bạn<br>C. Lịch sử duyệt web một năm qua<br>D. Mọi dòng lỗi trong log từ ngày mua máy</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mã độc (malware)</span><span class="v">tên chung của phần mềm làm hại: virus, ghi phím, tống tiền…</span></div>
  <div class="kv"><span class="k">Bám trụ (persistence)</span><span class="v">cách phần mềm tự chạy lại sau khi khởi động</span></div>
  <div class="kv"><span class="k">Ghi phím (keylogger)</span><span class="v">phần mềm lưu lại mọi thứ bạn gõ</span></div>
  <div class="kv"><span class="k">Tống tiền (ransomware)</span><span class="v">mã hoá dữ liệu rồi đòi tiền chuộc</span></div>
  <div class="kv"><span class="k">Xác thực hai lớp</span><span class="v">cần thêm một mã ngoài mật khẩu để đăng nhập</span></div>
  <div class="kv"><span class="k">Mốc sạch (baseline)</span><span class="v">trạng thái lúc máy còn tốt, dùng để so sánh</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Trang web không quét được máy bạn. Số điện thoại đó là của kẻ lừa.</li>
  <li><strong>A.</strong> Thứ ghi phím sẽ ghi luôn mật khẩu mới, ở cửa sổ nào cũng vậy.</li>
  <li><strong>D.</strong> Chữ ký giúp xếp thứ tự ưu tiên. Nó không kết tội cũng không minh oan.</li>
  <li><strong>B.</strong> Quét sạch không chứng minh là không còn gì. Cài lại thì có.</li>
  <li><strong>A.</strong> Có mốc sạch thì chỉ phải đọc những gì mới xuất hiện.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Cửa sổ doạ virus trong trình duyệt gần như luôn là lừa đảo. Đóng, không gọi.</li>
  <li>Bốn chỗ phải xem: khởi động cùng máy, việc hẹn giờ, trình duyệt, đường đi mạng.</li>
  <li>Chữ ký cho biết ai làm ra, không cho biết tốt hay xấu.</li>
  <li>Nghi thật: ngắt mạng, đổi mật khẩu từ máy khác, chép dữ liệu, quét, rồi quyết định.</li>
  <li>Từng bị điều khiển từ xa hay chạy bản bẻ khoá bằng quyền quản trị: cài lại.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">21.9, tự viết công cụ <code>khammay</code></a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-offline" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Defender Offline</span><span class="lc-sub">quét khi Windows chưa chạy</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/mac-help/protect-your-mac-from-malware-mh40596/mac" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: bảo vệ Mac khỏi mã độc</span><span class="lc-sub">các lớp có sẵn và cài đặt nên để</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Microsoft Sysinternals: Autoruns</span><span class="lc-sub">xem mọi chỗ tự chạy trên Windows</span></span>
</a>
<a class="link-card" href="https://www.nomoreransom.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">No More Ransom</span><span class="lc-sub">công cụ giải mã miễn phí cho một số loại tống tiền</span></span>
</a>
</div>
`,
};
