export default {
  title: "20.2 — A map of Windows for people who know Linux|||20.2 — Bản đồ Windows cho người biết Linux: ổ đĩa, registry, dịch vụ, nhật ký, quyền",
  slug: "lnx-20-2-ban-do-windows",
  type: 'LESSON',
  isFreePreview: true,
  description: "Mỗi thứ bên Linux nằm ở đâu trên Windows: đường dẫn, AppData, registry, PATH, dịch vụ, Event Viewer, NTFS, UAC, CRLF và mã hoá chữ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.2 · Mastering Windows from the command line</span>
<h2>A map of Windows for people who know Linux</h2>
<p class="lead">You are used to <code>/etc</code>, <code>/var/log</code>, <code>systemctl</code>, <code>chmod</code>. On Windows everything seems hidden. In fact almost everything has an equivalent; it just lives elsewhere under another name. This lesson is the map: each part starts from something you know on Linux, shows where it is on Windows, and gives one command to see it yourself.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Find programs, settings, data and logs on a Windows machine you have never seen.</li>
  <li>Read the registry, environment variables and PATH without breaking anything.</li>
  <li>Explain NTFS permissions and UAC by comparing them with <code>chmod</code> and <code>sudo</code>.</li>
  <li>Know why a "file is in use" and why accented letters break, and fix the right place.</li>
</ul>
</div>
<h3>The whole map in one table</h3>
<table><thead><tr><th>On Linux</th><th>On Windows</th><th>See it with PowerShell</th></tr></thead><tbody>
<tr><td><code>/</code>, one single tree</td><td>several drives: <code>C:&#92;</code>, <code>D:&#92;</code></td><td><code>Get-PSDrive</code></td></tr>
<tr><td><code>/home/an</code></td><td><code>C:&#92;Users&#92;an</code></td><td><code>$HOME</code></td></tr>
<tr><td><code>/usr/bin</code>, <code>/opt</code></td><td><code>C:&#92;Program Files</code></td><td><code>$env:ProgramFiles</code></td></tr>
<tr><td><code>~/.config</code></td><td><code>C:&#92;Users&#92;an&#92;AppData</code></td><td><code>$env:APPDATA</code></td></tr>
<tr><td><code>/etc</code></td><td>the registry and <code>C:&#92;ProgramData</code></td><td><code>Get-ItemProperty HKLM:&#92;…</code></td></tr>
<tr><td><code>systemctl</code></td><td>services</td><td><code>Get-Service</code></td></tr>
<tr><td><code>journalctl</code></td><td>Event Viewer</td><td><code>Get-WinEvent</code></td></tr>
<tr><td><code>ps</code>, <code>kill</code></td><td>processes</td><td><code>Get-Process</code>, <code>Stop-Process</code></td></tr>
<tr><td><code>chmod</code>, <code>chown</code></td><td>NTFS permissions (ACL)</td><td><code>icacls</code></td></tr>
<tr><td><code>sudo</code></td><td>UAC, "Run as administrator"</td><td>open another window</td></tr>
<tr><td>LF line endings</td><td>CRLF</td><td><code>Format-Hex</code></td></tr>
</tbody></table>
<p>We take them one at a time. Create a folder to play in; every command below runs there:</p>
<pre><code class="language-powershell">New-Item -ItemType Directory -Force "$HOME&#92;hoc-windows" | Out-Null
Set-Location "$HOME&#92;hoc-windows"</code></pre>
<p>The outputs below are real, from Windows 11 with Windows PowerShell 5.1, the version every machine has. User name, machine name and folder have been replaced.</p>
<h3>Drives and paths: a forest, not a tree</h3>
<p>Linux attaches every disk to <strong>one</strong> tree starting at <code>/</code>. Windows gives each disk a letter, and each has its own tree. PowerShell goes further: it treats the registry and environment variables as "drives" too, so the same commands walk through them.</p>
<pre><code class="language-powershell">Get-PSDrive | Sort-Object Provider, Name | Format-Table Name, Provider</code></pre>
<div class="out">Name     Provider
----     --------
Alias    Microsoft.PowerShell.Core&#92;Alias
Env      Microsoft.PowerShell.Core&#92;Environment
C        Microsoft.PowerShell.Core&#92;FileSystem
D        Microsoft.PowerShell.Core&#92;FileSystem
E        Microsoft.PowerShell.Core&#92;FileSystem
Function Microsoft.PowerShell.Core&#92;Function
HKCU     Microsoft.PowerShell.Core&#92;Registry
HKLM     Microsoft.PowerShell.Core&#92;Registry
Variable Microsoft.PowerShell.Core&#92;Variable
Cert     Microsoft.PowerShell.Security&#92;Certificate
WSMan    Microsoft.WSMan.Management&#92;WSMan</div>
<p>The <code>Provider</code> column says what kind of store is behind it. <code>HKLM:</code> and <code>HKCU:</code> are the registry, <code>Env:</code> holds environment variables. That is why <code>Get-ChildItem Env:</code> works like listing a folder.</p>
<p>Three differences that trip people coming from Linux:</p>
<ul>
  <li><strong>The slash</strong>: Windows uses <code>&#92;</code>. PowerShell also accepts <code>/</code>, but some old programs read <code>/</code> as the start of a flag.</li>
  <li><strong>Forbidden names</strong>: a file cannot be called <code>con</code>, <code>nul</code>, <code>prn</code>, <code>aux</code>, <code>com1</code>…, and cannot contain <code>&lt; &gt; : " / &#92; | ? *</code>. If a project made on a Mac has a file <code>aux.js</code>, Git on Windows refuses it with <code>Invalid path 'aux.js'</code>. Rename the file and the problem is gone.</li>
  <li><strong>Upper and lower case</strong>: Windows remembers how you wrote a name but <strong>ignores case</strong> when looking for it.</li>
</ul>
<pre><code class="language-powershell">'xin chao' | Set-Content Ghi-Chu.txt
Get-Content ghi-chu.TXT
Get-Item .&#92;GHI-CHU.txt | Format-Table Name, Length</code></pre>
<div class="out">xin chao

Name        Length
----        ------
GHI-CHU.txt     10</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — wrong case works on Windows and fails on the server.</strong> <code>import './Header'</code> when the file is <code>header.js</code>: Windows finds it, Linux says it does not exist. The error shows up only at deployment, so it costs hours. Team rule: lower-case file names joined with hyphens, and CI that runs on Linux.</p></div>
<h3>Where things are kept</h3>
<pre><code class="language-powershell">$env:USERPROFILE
$env:APPDATA
$env:LOCALAPPDATA
$env:ProgramFiles
&#36;{env:ProgramFiles(x86)}
$env:ProgramData
$env:SystemRoot</code></pre>
<div class="out">C:&#92;Users&#92;an
C:&#92;Users&#92;an&#92;AppData&#92;Roaming
C:&#92;Users&#92;an&#92;AppData&#92;Local
C:&#92;Program Files
C:&#92;Program Files (x86)
C:&#92;ProgramData
C:&#92;WINDOWS</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle"><code>C:&#92;Program Files</code> and <code>(x86)</code></div><div class="lz-nsub">Programs installed for the <strong>whole machine</strong>. <code>(x86)</code> holds the 32-bit ones. Writing here needs administrator rights.</div></div></div>
  <div class="lz-node"><span class="lz-badge">👤</span><div class="lz-nbody"><div class="lz-ntitle"><code>AppData&#92;Local</code></div><div class="lz-nsub">Your own data and caches. Many apps now install themselves here to avoid asking for rights, VS Code for example.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧳</span><div class="lz-nbody"><div class="lz-ntitle"><code>AppData&#92;Roaming</code></div><div class="lz-nsub">Your own settings. In a company network this part may follow you to another machine.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏢</span><div class="lz-nbody"><div class="lz-ntitle"><code>C:&#92;ProgramData</code></div><div class="lz-nsub">Data shared by the whole machine, roughly <code>/etc</code> plus <code>/var/lib</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⚙️</span><div class="lz-nbody"><div class="lz-ntitle"><code>C:&#92;Windows&#92;System32</code></div><div class="lz-nsub">The core, including <code>cmd.exe</code> and <code>notepad.exe</code>. Read only: never edit, never delete.</div></div></div>
</div>
<p><code>AppData</code> is hidden. In File Explorer, type <code>%APPDATA%</code> in the address bar to get there.</p>
<h3>The registry: where Windows keeps settings</h3>
<p>Linux keeps settings in text files under <code>/etc</code>. Windows keeps most of them in the <strong>registry</strong>, a database shaped like a tree. <code>HKLM</code> belongs to the whole machine, <code>HKCU</code> to the account that is logged in. Reading is safe:</p>
<pre><code class="language-powershell">Get-ItemProperty 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion' | Format-List DisplayVersion, CurrentBuild</code></pre>
<div class="out">DisplayVersion : 26H2
CurrentBuild   : 26300</div>
<p>Those two numbers are the right answer to "which Windows is this?". A build of <strong>22000</strong> or higher is Windows 11. Do not rely on <code>ProductName</code> in the same place: on this very Windows 11 machine it still says "Windows 10". The general lesson: the registry is written for programs, not always for people.</p>
<div class="callout danger">
<p><strong>Read the registry freely; change it only with a reason.</strong> There is no undo button, and one wrong value can stop Windows from starting. "Registry tweaks to speed up your PC" are mostly useless. When you truly must change something, back up that exact branch first with <code>reg export</code>, and prefer the Settings app if it offers the same switch. Never run a <code>.reg</code> file from a stranger.</p>
</div>
<h3>Environment variables and PATH</h3>
<p>Exactly the idea from Chapter 8. What differs is where they are stored and how they are separated: Linux writes them in <code>~/.bashrc</code> and separates with <code>:</code>, Windows stores them in the registry and separates with <code>;</code>. PATH has <strong>two parts</strong> joined together: the machine's part comes first, yours comes second.</p>
<pre><code class="language-powershell">$may = [Environment]::GetEnvironmentVariable('Path', 'Machine') -split ';'      # the part shared by the whole machine
$toi = [Environment]::GetEnvironmentVariable('Path', 'User') -split ';'         # your own part
"may: $($may.Count) thu muc, toi: $($toi.Count) thu muc"
$may -match 'nodejs|Adoptium|Git&#92;&#92;'
where.exe java | Select-Object -First 3</code></pre>
<div class="out">may: 33 thu muc, toi: 21 thu muc
C:&#92;Program Files&#92;Eclipse Adoptium&#92;jdk-21.0.12.101-hotspot&#92;bin
C:&#92;Program Files&#92;Git&#92;cmd
C:&#92;Program Files&#92;nodejs
C:&#92;Program Files&#92;nodejs&#92;
C:&#92;Program Files&#92;Eclipse Adoptium&#92;jdk-21.0.12.101-hotspot&#92;bin&#92;java.exe
C:&#92;Program Files&#92;Common Files&#92;Oracle&#92;Java&#92;javapath&#92;java.exe
C:&#92;Program Files&#92;Microsoft&#92;jdk-21.0.1.12-hotspot&#92;bin&#92;java.exe</div>
<p>Two things to notice. First, <code>nodejs</code> appears twice: untidy but harmless. Second, this machine has <strong>several copies of Java</strong>, and the last three lines show which one runs: the top one. Add Java 17 at the end of PATH and <code>java -version</code> still says 21. When a command has the wrong version, <code>where.exe</code> is the first place to ask.</p>
<p>When you type <code>java</code>, Windows searches in exactly this order and stops at the <strong>first</strong> match:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The machine's PATH</span><span class="lz-d">folder by folder, left to right</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Your PATH</span><span class="lz-d">only if the part above had no match</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">In each folder</span><span class="lz-d">tries <code>java</code> with the endings in <code>PATHEXT</code>: <code>.exe</code>, <code>.bat</code>, <code>.cmd</code>…</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Not found</span><span class="lz-d">"is not recognized"</span></div>
</div>
<p>Two levels cover daily work; choose the smaller one if it is enough. The third level, the whole machine, needs administrator rights and is rarely necessary:</p>
<pre><code class="language-powershell">$env:PORT = '3000'                                                    # this window only, gone when you close it
[Environment]::SetEnvironmentVariable('APP_ENV', 'dev', 'User')       # saved for your account; visible in a new window
[Environment]::SetEnvironmentVariable('APP_ENV', $null, 'User')       # remove it again</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — PATH is fixed but the command is still "not found".</strong> A program reads environment variables only <strong>when it starts</strong>. A window that is already open keeps the old copy. Close the terminal completely (and VS Code too), then open it again. Restarting the computer is almost never needed.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>setx PATH "%PATH%;C:&#92;moi"</code>.</strong> Many guides contain this line. It mixes the machine's part into yours and cuts the value at 1024 characters, so you can lose half of PATH. To add to PATH, use Settings: search for "environment variables", choose Path, press New.</p></div>
<h3>Services: the <code>systemctl</code> of Windows</h3>
<pre><code class="language-powershell">Get-CimInstance Win32_Service -Filter "Name='sshd'" | Format-List Name, State, StartMode, StartName, PathName</code></pre>
<div class="out">Name      : sshd
State     : Running
StartMode : Auto
StartName : LocalSystem
PathName  : C:&#92;WINDOWS&#92;System32&#92;OpenSSH&#92;sshd.exe</div>
<p>Compared with a systemd unit (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Lesson 11.1</a>): <code>PathName</code> is <code>ExecStart</code>, <code>StartMode: Auto</code> is <code>enable</code>, <code>StartName</code> is <code>User=</code>. <code>LocalSystem</code> is the most powerful account on the machine, stronger than an administrator. The graphical version is <code>services.msc</code>.</p>
<h3>Logs: Event Viewer</h3>
<p>Linux has the journal, Windows has the <strong>Event Log</strong>. The two stores you use most are <code>System</code> (Windows and drivers) and <code>Application</code> (apps). Level 1 is critical, 2 is error. "What reported the most errors this week?" is typed like this:</p>
<pre><code class="language-powershell">$tu = (Get-Date).AddDays(-7)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = $tu } -ErrorAction SilentlyContinue |
  Group-Object ProviderName | Sort-Object Count -Descending | Select-Object -First 5 | Format-Table Count, Name</code></pre>
<div class="out">Count Name
----- ----
  135 Service Control Manager
   15 Microsoft-Windows-DistributedCOM
   14 Microsoft-Windows-Windows Firewall With Advanced Security
    1 EventLog
    1 Microsoft-Windows-Kernel-Power</div>
<p>At the top is <code>Service Control Manager</code>, which manages services: usually some service that could not start. A large number is not bad by itself; every healthy Windows machine has errors in its log. Look for what appeared <strong>at the time</strong> of your problem.</p>
<p>Press <code>Win</code> + <code>R</code> and type <code>eventvwr</code> for the graphical version. If a machine restarted by itself, look for <code>Kernel-Power</code> in <code>System</code>.</p>
<h3>Permissions: NTFS instead of <code>chmod</code>, UAC instead of <code>sudo</code></h3>
<p>Linux gives each file an owner, a group and three sets of <code>rwx</code>. Windows gives it a <strong>list</strong> (ACL): each line is a person or group and what they may do. More detailed, and harder to read:</p>
<pre><code class="language-powershell">icacls .&#92;Ghi-Chu.txt</code></pre>
<div class="out">.&#92;Ghi-Chu.txt NT AUTHORITY&#92;Authenticated Users:(I)(M)
              NT AUTHORITY&#92;SYSTEM:(I)(F)
              BUILTIN&#92;Administrators:(I)(F)
              BUILTIN&#92;Users:(I)(RX)

Successfully processed 1 files; Failed processing 0 files</div>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>(F)</code></span><span class="v">full control</span></div>
  <div class="kv"><span class="k"><code>(M)</code></span><span class="v">may change and delete</span></div>
  <div class="kv"><span class="k"><code>(RX)</code></span><span class="v">may read and run</span></div>
  <div class="kv"><span class="k"><code>(I)</code></span><span class="v">inherited from the parent folder, not set on this file</span></div>
</div>
<p>This test folder sits directly under the <code>C:</code> drive, so every signed-in account (<code>Authenticated Users</code>) may change the file. Your personal folder is different: usually only you, <code>SYSTEM</code> and <code>Administrators</code> are listed. That is a good reason to keep projects in <code>C:&#92;Users&#92;an</code> and not at the root of a drive.</p>
<p>The <code>(I)</code> is the biggest difference: on Windows, permissions usually <strong>flow down from the folder</strong>. Put a file in the right folder and its rights are right; you rarely adjust single files.</p>
<p><strong>UAC</strong> is the box that asks "Do you want to allow this app…". On Windows even an administrator account normally runs with ordinary rights; when more is needed, Windows asks. See which level the current window has:</p>
<pre><code class="language-powershell">whoami /groups /fo csv | ConvertFrom-Csv | Where-Object { $_.'Group Name' -like '*Mandatory*' } | Format-List 'Group Name'</code></pre>
<div class="out">Group Name : Mandatory Label&#92;High Mandatory Level</div>
<p><code>High</code> means an administrator window (this session came in over SSH with an administrator account, so it is high from the start). A window you open normally says <code>Medium</code>.</p>
<p>One difference from <code>sudo</code>: high rights belong to the <strong>whole window</strong>, not to one command. An open window cannot raise itself; you open a new one with "Run as administrator".</p>
<h3>An open file cannot be deleted</h3>
<p>On Linux you can delete a file that another program has open; the data disappears only when that program closes it. Windows locks it instead:</p>
<pre><code class="language-powershell">$giu = [IO.File]::Open("$PWD&#92;Ghi-Chu.txt", 'Open', 'Read', 'None')      # a program has the file open
Remove-Item .&#92;Ghi-Chu.txt
$giu.Close()
Remove-Item .&#92;Ghi-Chu.txt
Test-Path .&#92;Ghi-Chu.txt</code></pre>
<div class="out">Remove-Item : Cannot remove item C:&#92;Users&#92;an&#92;hoc-windows&#92;Ghi-Chu.txt: The process cannot access the file
'C:&#92;Users&#92;an&#92;hoc-windows&#92;Ghi-Chu.txt' because it is being used by another process.
At line:1 char:1
+ Remove-Item .&#92;Ghi-Chu.txt
+ ~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : WriteError: (C:&#92;Users&#92;an&#92;hoc-windows&#92;Ghi-Chu.txt:FileInfo) [Remove-Item], IOException
    + FullyQualifiedErrorId : RemoveFileSystemItemIOError,Microsoft.PowerShell.Commands.RemoveItemCommand
False</div>
<p>The first deletion fails because a program holds the file; after it is closed, deletion works. This is why <code>npm install</code> or <code>mvn clean</code> on Windows sometimes cannot delete something: a dev server, the IDE or antivirus software has the file open. The cure is to stop that program, not to try again as administrator.</p>
<h3>Line endings and text encoding</h3>
<pre><code class="language-powershell">"dong 1", "dong 2" | Set-Content hai-dong.txt
Format-Hex hai-dong.txt</code></pre>
<div class="out">           Path: C:&#92;Users&#92;an&#92;hoc-windows&#92;hai-dong.txt

           00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F

00000000   64 6F 6E 67 20 31 0D 0A 64 6F 6E 67 20 32 0D 0A  dong 1..dong 2..</div>
<p>Each line ends in two bytes, <code>0D 0A</code>, which is CRLF. Linux uses only <code>0A</code>. How a <code>.sh</code> script breaks because of <code>0D</code> is taken apart in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>.</p>
<p>And accented letters? The same word "Chào", written three ways in Windows PowerShell 5.1:</p>
<pre><code class="language-powershell">$chu = "Ch$([char]0xE0)o"      # the word "Chào"
$chu &gt; a.txt
$chu | Set-Content b.txt
$chu | Set-Content c.txt -Encoding UTF8
foreach ($f in 'a.txt', 'b.txt', 'c.txt') { "{0}: {1}" -f $f, ((Format-Hex $f).Bytes.ForEach({ $_.ToString('X2') }) -join ' ') }</code></pre>
<div class="out">a.txt: FF FE 43 00 68 00 E0 00 6F 00 0D 00 0A 00
b.txt: 43 68 E0 6F 0D 0A
c.txt: EF BB BF 43 68 C3 A0 6F 0D 0A</div>
<table><thead><tr><th>File</th><th>Written with</th><th>The letter "à" becomes</th><th>Encoding</th></tr></thead><tbody>
<tr><td><code>a.txt</code></td><td><code>&gt;</code></td><td><code>E0 00</code></td><td>UTF-16, starts with <code>FF FE</code>, two bytes per letter</td></tr>
<tr><td><code>b.txt</code></td><td><code>Set-Content</code></td><td><code>E0</code></td><td>the old Windows code page, with nothing to identify it</td></tr>
<tr><td><code>c.txt</code></td><td><code>-Encoding UTF8</code></td><td><code>C3 A0</code></td><td>UTF-8, starts with the BOM <code>EF BB BF</code></td></tr>
</tbody></table>
<p>Same text, three different sets of bytes. Send <code>a.txt</code> to Linux and <code>grep</code> finds nothing, because there is a zero byte between the letters. <code>b.txt</code> is worse: a letter the old code page does not have is lost for good. Writing a Vietnamese sentence with <code>Set-Content</code> and reading it back on this machine gave <code>b?n t…</code>; the question marks used to be letters, and no command brings them back. So in 5.1 always write <code>-Encoding UTF8</code> for accented text.</p>
<p>PowerShell 7 ended this mess: every command writes UTF-8 without a BOM. One more reason to use version 7.</p>
<h3>What companies do</h3>
<ul>
  <li>Settings are pushed to Windows machines from one central place (Group Policy, Intune). That is why some switches are locked, and you should not look for ways around them.</li>
  <li>People work in an ordinary account; the administrator account is separate.</li>
  <li>In-house apps do not keep data in <code>Program Files</code>; data goes to <code>ProgramData</code> or <code>AppData</code>.</li>
  <li>Projects carry <code>.gitattributes</code> and <code>.editorconfig</code>, so line endings and encoding do not depend on anyone's machine (<a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git 14.4</a>).</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Where do you look at services and logs on Windows?"<br><em>Sample:</em> "Services: <code>Get-Service</code> or <code>services.msc</code>. Logs: <code>Get-WinEvent</code> or Event Viewer, starting with <code>System</code> and <code>Application</code>."<br><em>Follow-up:</em> "How do you filter the errors of the last hour?"</li>
  <li><strong>Intermediate:</strong> "You added Java to PATH but <code>java -version</code> still shows the old one. Why?"<br><em>Sample:</em> "Perhaps the window was not reopened, or the old one is in the machine's part of PATH, which comes before the user's part. I run <code>where.exe java</code> to see the order."<br><em>Follow-up:</em> "And who reads <code>JAVA_HOME</code>?"</li>
  <li><strong>Hard:</strong> "How do NTFS permissions differ from Unix permissions?"<br><em>Sample:</em> "Unix has an owner, a group, others and nine bits. NTFS is a list of entries for many people, with allow and deny, inherited from the parent folder."<br><em>Follow-up:</em> "In WSL2, does <code>chmod</code> work on <code>/mnt/c</code>?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th></tr></thead><tbody>
<tr><td>To open your settings folder</td><td><code>explorer $env:APPDATA</code></td></tr>
<tr><td>To find where a program is</td><td><code>where.exe java</code> or <code>Get-Command java</code></td></tr>
<tr><td>All environment variables</td><td><code>Get-ChildItem Env:</code></td></tr>
<tr><td>The 20 latest system errors</td><td><code>Get-WinEvent -FilterHashtable @{LogName='System';Level=2} -MaxEvents 20</code></td></tr>
<tr><td>The permissions of a file</td><td><code>icacls ten-tep</code></td></tr>
<tr><td>Running services</td><td><code>Get-Service | Where-Object Status -eq Running</code></td></tr>
<tr><td>The real bytes in a file</td><td><code>Format-Hex ten-tep</code></td></tr>
</tbody></table>
<p>All of these were run for real except the <code>explorer</code> row, because it opens a window. In Windows PowerShell 5.1, write <code>where.exe</code> with its extension: plain <code>where</code> is a short name for <code>Where-Object</code>.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Read only, and create files only inside <code>hoc-windows</code>. No administrator rights needed.</p>
<ol>
  <li>Take the first table and cover the middle and right columns. For each Linux entry, say where it is on Windows.</li>
  <li>Find where <code>git</code> lives on your machine, and whether it is in the machine's part of PATH or yours.</li>
  <li>Choose a service you recognise (<code>Spooler</code> is printing). Find its <code>StartMode</code>, <code>StartName</code> and program file.</li>
  <li>Find what reported the most errors in <code>Application</code> this week, then read one event: add <code>-MaxEvents 1 | Format-List Message</code>.</li>
  <li>Write accented text into a file with <code>&gt;</code>, open it in Notepad, then look at it with <code>Format-Hex</code>. Say which encoding it uses.</li>
</ol>
<p><strong>You pass when:</strong> for every step you can show the command you used and one line of output as evidence.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>You added a folder to PATH in Settings, but the open terminal still says the command is not found. What do you do?<br>A. Add the same folder a second time, to the machine part<br>B. Open a new terminal window<br>C. Reinstall the program for all users<br>D. Run the command as administrator, which always reads the fresh PATH</li>
  <li><code>import './Header'</code> works on your Windows laptop and fails on the Linux server. The file is <code>header.js</code>. Why?<br>A. Linux does not accept file names that contain capital letters<br>B. The server saved the file with LF line endings instead of CRLF<br>C. NTFS renamed the file when it was committed to git<br>D. Windows ignores case when looking up names; Linux does not</li>
  <li><code>mvn clean</code> reports that a file in <code>target</code> is in use. What is the most sensible next step?<br>A. Find and stop the program that has it open<br>B. Run the same command in an administrator window<br>C. Give everyone full control of the folder with <code>icacls</code><br>D. Delete the folder from the registry first</li>
  <li>In <code>icacls</code>, a line ends with <code>(I)(RX)</code>. What does <code>(I)</code> mean?<br>A. The file is important to Windows and protected<br>B. The entry is ignored because another one overrides it<br>C. The permission was inherited from the parent folder<br>D. The user may install programs from this file</li>
  <li>A log written with <code>&gt;</code> in Windows PowerShell 5.1 looks normal in Notepad, but <code>grep</code> in Ubuntu finds nothing in it. Why?<br>A. <code>grep</code> cannot read files that come from an NTFS drive<br>B. The file is UTF-16, so there is a zero byte between the letters<br>C. The file has no read permission for the Linux user<br>D. Notepad converted the file while showing it</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Registry</span><span class="v">the settings database of Windows; <code>HKLM</code> for the machine, <code>HKCU</code> for your account</span></div>
  <div class="kv"><span class="k">AppData</span><span class="v">the hidden folder with your own app settings and data</span></div>
  <div class="kv"><span class="k">Service</span><span class="v">a background program managed by Windows</span></div>
  <div class="kv"><span class="k">Event Log</span><span class="v">the logs of Windows, shown by Event Viewer</span></div>
  <div class="kv"><span class="k">ACL</span><span class="v">the list of who may do what with a file</span></div>
  <div class="kv"><span class="k">UAC</span><span class="v">the question asked before a program gets administrator rights</span></div>
  <div class="kv"><span class="k">CRLF</span><span class="v">the two-byte line ending of Windows</span></div>
  <div class="kv"><span class="k">BOM</span><span class="v">a few bytes at the start of a file that tell its encoding</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> A program copies the environment once, when it starts. The new window gets the new PATH because it is new, not because it has more rights.</li>
  <li><strong>D.</strong> Linux accepts capitals perfectly well; to it, <code>Header.js</code> and <code>header.js</code> are simply two different files.</li>
  <li><strong>A.</strong> It is a lock, not a permission. An administrator hits the same lock. Usually it is your own running server or the IDE.</li>
  <li><strong>C.</strong> Most permissions on Windows flow down from the folder, so putting a file in the right folder usually settles its rights.</li>
  <li><strong>B.</strong> In 5.1, <code>&gt;</code> writes UTF-16. Notepad recognises it from the mark at the start; grep compares bytes. Write with <code>-Encoding utf8</code>, or use PowerShell 7.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Windows has the same parts as Linux in other places: registry for <code>/etc</code>, Event Log for the journal, ACL for <code>rwx</code>, UAC for <code>sudo</code>.</li>
  <li>Several drives, <code>&#92;</code> as separator, case ignored. A Linux server does care about case.</li>
  <li>PATH is the machine's part followed by yours. After a change, open a new window.</li>
  <li>Reading the registry is safe; changing it needs a reason and a backup.</li>
  <li>"File in use" means a program has it open. Find that program and close it.</li>
  <li>When writing accented text in PowerShell 5.1, name the encoding, or use version 7.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3, PowerShell every day</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Registry</span><span class="lc-sub">how it is built and how to work with it</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file" target="_blank" rel="noopener">
  <span class="lc-ico">📛</span>
  <span class="lc-body"><span class="lc-title">Microsoft: naming files and paths</span><span class="lc-sub">the forbidden names and the length limits</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Microsoft: text encoding in PowerShell</span><span class="lc-sub">what 5.1 writes and what 7 writes</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.2 · Làm chủ Windows bằng dòng lệnh</span>
<h2>Bản đồ Windows cho người biết Linux</h2>
<p class="lead">Bạn đã quen <code>/etc</code>, <code>/var/log</code>, <code>systemctl</code>, <code>chmod</code>. Sang Windows, mọi thứ như bị giấu đi. Thật ra gần như thứ gì cũng có bản tương đương, chỉ ở chỗ khác và mang tên khác. Bài này là tấm bản đồ: mỗi mục đi từ thứ bạn đã biết bên Linux sang chỗ của nó trên Windows, kèm một lệnh để tự nhìn thấy.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Tìm được chương trình, cấu hình, dữ liệu và nhật ký trên một máy Windows lạ.</li>
  <li>Đọc registry, biến môi trường và PATH mà không làm hỏng gì.</li>
  <li>Giải thích quyền NTFS và UAC bằng cách so với <code>chmod</code> và <code>sudo</code>.</li>
  <li>Biết vì sao "tệp đang được dùng" và chữ Việt bị vỡ, rồi sửa đúng chỗ.</li>
</ul>
</div>
<h3>Cả tấm bản đồ trong một bảng</h3>
<table><thead><tr><th>Bên Linux</th><th>Bên Windows</th><th>Xem bằng PowerShell</th></tr></thead><tbody>
<tr><td><code>/</code> một cây duy nhất</td><td>nhiều ổ: <code>C:&#92;</code>, <code>D:&#92;</code></td><td><code>Get-PSDrive</code></td></tr>
<tr><td><code>/home/an</code></td><td><code>C:&#92;Users&#92;an</code></td><td><code>$HOME</code></td></tr>
<tr><td><code>/usr/bin</code>, <code>/opt</code></td><td><code>C:&#92;Program Files</code></td><td><code>$env:ProgramFiles</code></td></tr>
<tr><td><code>~/.config</code></td><td><code>C:&#92;Users&#92;an&#92;AppData</code></td><td><code>$env:APPDATA</code></td></tr>
<tr><td><code>/etc</code></td><td>registry và <code>C:&#92;ProgramData</code></td><td><code>Get-ItemProperty HKLM:&#92;…</code></td></tr>
<tr><td><code>systemctl</code></td><td>dịch vụ (services)</td><td><code>Get-Service</code></td></tr>
<tr><td><code>journalctl</code></td><td>Event Viewer</td><td><code>Get-WinEvent</code></td></tr>
<tr><td><code>ps</code>, <code>kill</code></td><td>tiến trình</td><td><code>Get-Process</code>, <code>Stop-Process</code></td></tr>
<tr><td><code>chmod</code>, <code>chown</code></td><td>quyền NTFS (ACL)</td><td><code>icacls</code></td></tr>
<tr><td><code>sudo</code></td><td>UAC, "Run as administrator"</td><td>mở cửa sổ khác</td></tr>
<tr><td>Xuống dòng LF</td><td>CRLF</td><td><code>Format-Hex</code></td></tr>
</tbody></table>
<p>Ta sẽ đi từng chặng. Tạo một thư mục để thử, rồi mọi lệnh trong bài chạy ở đó:</p>
<pre><code class="language-powershell">New-Item -ItemType Directory -Force "$HOME&#92;hoc-windows" | Out-Null
Set-Location "$HOME&#92;hoc-windows"</code></pre>
<p>Các kết quả bên dưới chạy thật trên Windows 11 bằng Windows PowerShell 5.1, bản máy nào cũng có. Tên người dùng, tên máy và thư mục đã được thay.</p>
<h3>Ổ đĩa và đường dẫn: rừng, không phải cây</h3>
<p>Linux gắn mọi ổ vào <strong>một</strong> cây bắt đầu từ <code>/</code>. Windows cho mỗi ổ một chữ cái, mỗi ổ một cây riêng. PowerShell còn đi xa hơn: nó coi cả registry và biến môi trường là "ổ" để bạn đi lại bằng cùng một bộ lệnh.</p>
<pre><code class="language-powershell">Get-PSDrive | Sort-Object Provider, Name | Format-Table Name, Provider</code></pre>
<div class="out">Name     Provider
----     --------
Alias    Microsoft.PowerShell.Core&#92;Alias
Env      Microsoft.PowerShell.Core&#92;Environment
C        Microsoft.PowerShell.Core&#92;FileSystem
D        Microsoft.PowerShell.Core&#92;FileSystem
E        Microsoft.PowerShell.Core&#92;FileSystem
Function Microsoft.PowerShell.Core&#92;Function
HKCU     Microsoft.PowerShell.Core&#92;Registry
HKLM     Microsoft.PowerShell.Core&#92;Registry
Variable Microsoft.PowerShell.Core&#92;Variable
Cert     Microsoft.PowerShell.Security&#92;Certificate
WSMan    Microsoft.WSMan.Management&#92;WSMan</div>
<p>Cột <code>Provider</code> nói loại kho phía sau. <code>HKLM:</code> và <code>HKCU:</code> là registry, <code>Env:</code> là biến môi trường. Vì vậy <code>Get-ChildItem Env:</code> chạy được, giống như liệt kê một thư mục.</p>
<p>Ba khác biệt hay làm người từ Linux vấp:</p>
<ul>
  <li><strong>Dấu gạch</strong>: Windows dùng <code>&#92;</code>. PowerShell cũng nhận <code>/</code>, nhưng vài chương trình cũ hiểu <code>/</code> là dấu mở đầu của cờ.</li>
  <li><strong>Tên bị cấm</strong>: không đặt tên tệp là <code>con</code>, <code>nul</code>, <code>prn</code>, <code>aux</code>, <code>com1</code>… và không dùng các ký tự <code>&lt; &gt; : " / &#92; | ? *</code>. Một dự án tạo trên Mac có tệp <code>aux.js</code> thì Git trên Windows từ chối, báo <code>Invalid path 'aux.js'</code>. Đổi tên tệp là xong.</li>
  <li><strong>Chữ hoa chữ thường</strong>: Windows nhớ cách bạn viết nhưng <strong>không phân biệt</strong> khi tìm.</li>
</ul>
<pre><code class="language-powershell">'xin chao' | Set-Content Ghi-Chu.txt
Get-Content ghi-chu.TXT
Get-Item .&#92;GHI-CHU.txt | Format-Table Name, Length</code></pre>
<div class="out">xin chao

Name        Length
----        ------
GHI-CHU.txt     10</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sai chữ hoa trên Windows vẫn chạy, lên máy chủ thì hỏng.</strong> <code>import './Header'</code> trong khi tệp tên <code>header.js</code>: Windows tìm thấy, Linux báo không có. Lỗi này chỉ hiện khi deploy, nên rất tốn giờ. Quy ước của nhóm: tên tệp viết thường, nối bằng gạch ngang, và để CI chạy trên Linux.</p></div>
<h3>Đồ đạc nằm ở đâu</h3>
<pre><code class="language-powershell">$env:USERPROFILE
$env:APPDATA
$env:LOCALAPPDATA
$env:ProgramFiles
&#36;{env:ProgramFiles(x86)}
$env:ProgramData
$env:SystemRoot</code></pre>
<div class="out">C:&#92;Users&#92;an
C:&#92;Users&#92;an&#92;AppData&#92;Roaming
C:&#92;Users&#92;an&#92;AppData&#92;Local
C:&#92;Program Files
C:&#92;Program Files (x86)
C:&#92;ProgramData
C:&#92;WINDOWS</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle"><code>C:&#92;Program Files</code> và <code>(x86)</code></div><div class="lz-nsub">Chương trình cài cho <strong>cả máy</strong>. <code>(x86)</code> là chỗ của bản 32 bit. Muốn ghi vào phải có quyền quản trị.</div></div></div>
  <div class="lz-node"><span class="lz-badge">👤</span><div class="lz-nbody"><div class="lz-ntitle"><code>AppData&#92;Local</code></div><div class="lz-nsub">Dữ liệu và bộ đệm của riêng bạn. Ngày nay nhiều ứng dụng cài thẳng vào đây để khỏi xin quyền, VS Code chẳng hạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧳</span><div class="lz-nbody"><div class="lz-ntitle"><code>AppData&#92;Roaming</code></div><div class="lz-nsub">Cấu hình của riêng bạn. Trong mạng công ty, phần này có thể đi theo bạn sang máy khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏢</span><div class="lz-nbody"><div class="lz-ntitle"><code>C:&#92;ProgramData</code></div><div class="lz-nsub">Dữ liệu dùng chung của cả máy, gần giống <code>/etc</code> cộng <code>/var/lib</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⚙️</span><div class="lz-nbody"><div class="lz-ntitle"><code>C:&#92;Windows&#92;System32</code></div><div class="lz-nsub">Phần lõi, gồm cả <code>cmd.exe</code>, <code>notepad.exe</code>. Chỉ đọc, không sửa, không xoá.</div></div></div>
</div>
<p><code>AppData</code> là thư mục ẩn. Trong File Explorer, gõ thẳng <code>%APPDATA%</code> vào thanh địa chỉ là tới.</p>
<h3>Registry: nơi Windows cất cấu hình</h3>
<p>Linux cất cấu hình trong các tệp chữ ở <code>/etc</code>. Windows cất phần lớn vào <strong>registry</strong>, một cơ sở dữ liệu dạng cây. <code>HKLM</code> là của cả máy, <code>HKCU</code> là của tài khoản đang đăng nhập. Đọc thì an toàn:</p>
<pre><code class="language-powershell">Get-ItemProperty 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion' | Format-List DisplayVersion, CurrentBuild</code></pre>
<div class="out">DisplayVersion : 26H2
CurrentBuild   : 26300</div>
<p>Hai số đó là câu trả lời đúng cho "máy đang chạy Windows nào". Số build từ <strong>22000</strong> trở lên là Windows 11. Đừng dựa vào mục <code>ProductName</code> ở cùng chỗ: trên chính máy Windows 11 này nó vẫn ghi "Windows 10". Bài học chung: registry là chỗ chương trình đọc, không phải lúc nào cũng viết cho người.</p>
<div class="callout danger">
<p><strong>Đọc registry thoải mái, sửa thì phải có lý do.</strong> Không có nút hoàn tác, và một giá trị sai có thể làm Windows không khởi động. Lời khuyên "sửa registry cho máy nhanh hơn" trên mạng phần lớn vô ích. Khi thật sự phải sửa, hãy sao lưu đúng nhánh đó trước bằng <code>reg export</code>, và ưu tiên trang Settings nếu nó có mục tương ứng. Đừng chạy tệp <code>.reg</code> lạ.</p>
</div>
<h3>Biến môi trường và PATH</h3>
<p>Ý tưởng giống hệt Linux, học ở Chương 8. Khác ở chỗ lưu và dấu ngăn cách: Linux ghi vào <code>~/.bashrc</code> và ngăn bằng <code>:</code>, Windows lưu trong registry và ngăn bằng <code>;</code>. PATH có <strong>hai phần</strong> ghép lại: phần của máy đứng trước, phần của bạn đứng sau.</p>
<pre><code class="language-powershell">$may = [Environment]::GetEnvironmentVariable('Path', 'Machine') -split ';'      # phần chung cả máy
$toi = [Environment]::GetEnvironmentVariable('Path', 'User') -split ';'         # phần riêng của bạn
"may: $($may.Count) thu muc, toi: $($toi.Count) thu muc"
$may -match 'nodejs|Adoptium|Git&#92;&#92;'
where.exe java | Select-Object -First 3</code></pre>
<div class="out">may: 33 thu muc, toi: 21 thu muc
C:&#92;Program Files&#92;Eclipse Adoptium&#92;jdk-21.0.12.101-hotspot&#92;bin
C:&#92;Program Files&#92;Git&#92;cmd
C:&#92;Program Files&#92;nodejs
C:&#92;Program Files&#92;nodejs&#92;
C:&#92;Program Files&#92;Eclipse Adoptium&#92;jdk-21.0.12.101-hotspot&#92;bin&#92;java.exe
C:&#92;Program Files&#92;Common Files&#92;Oracle&#92;Java&#92;javapath&#92;java.exe
C:&#92;Program Files&#92;Microsoft&#92;jdk-21.0.1.12-hotspot&#92;bin&#92;java.exe</div>
<p>Hai điều đáng nhìn. Thứ nhất, <code>nodejs</code> có mặt hai lần: thừa nhưng vô hại. Thứ hai, máy này có <strong>nhiều bản Java</strong>, và ba dòng cuối cho thấy bản nào được chạy: bản đứng trên cùng. Cài thêm Java 17 vào cuối PATH thì <code>java -version</code> vẫn ra 21. Muốn biết vì sao một lệnh ra sai phiên bản, <code>where.exe</code> là chỗ hỏi đầu tiên.</p>
<p>Khi bạn gõ <code>java</code>, Windows đi tìm theo đúng thứ tự này và dừng ở chỗ <strong>đầu tiên</strong> tìm thấy:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">PATH của máy</span><span class="lz-d">từng thư mục, từ trái sang phải</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">PATH của bạn</span><span class="lz-d">chỉ tới lượt nếu phần trên không có</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Trong mỗi thư mục</span><span class="lz-d">thử <code>java</code> với các đuôi trong biến <code>PATHEXT</code>: <code>.exe</code>, <code>.bat</code>, <code>.cmd</code>…</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Không thấy</span><span class="lz-d">"is not recognized"</span></div>
</div>
<p>Hai mức hay dùng, chọn mức nhỏ hơn nếu đủ. Mức thứ ba là cả máy, cần quyền quản trị và hiếm khi cần tới:</p>
<pre><code class="language-powershell">$env:PORT = '3000'                                                    # chỉ cửa sổ này, đóng là mất
[Environment]::SetEnvironmentVariable('APP_ENV', 'dev', 'User')       # lưu cho tài khoản của bạn; mở cửa sổ mới mới thấy
[Environment]::SetEnvironmentVariable('APP_ENV', $null, 'User')       # gỡ đi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa PATH xong mà lệnh vẫn "không tìm thấy".</strong> Một chương trình chỉ đọc biến môi trường <strong>lúc nó được bật</strong>. Cửa sổ đang mở vẫn giữ bản cũ. Hãy đóng hẳn cửa sổ terminal (và cả VS Code) rồi mở lại. Khởi động lại máy hầu như không cần.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>setx PATH "%PATH%;C:&#92;moi"</code>.</strong> Dòng này có trong rất nhiều hướng dẫn. Nó gộp phần của máy vào phần của bạn, và cắt giá trị ở 1024 ký tự, nên có thể làm mất nửa PATH. Thêm vào PATH thì dùng Settings: tìm "environment variables", chọn Path, bấm New.</p></div>
<h3>Dịch vụ: <code>systemctl</code> của Windows</h3>
<pre><code class="language-powershell">Get-CimInstance Win32_Service -Filter "Name='sshd'" | Format-List Name, State, StartMode, StartName, PathName</code></pre>
<div class="out">Name      : sshd
State     : Running
StartMode : Auto
StartName : LocalSystem
PathName  : C:&#92;WINDOWS&#92;System32&#92;OpenSSH&#92;sshd.exe</div>
<p>So với một unit của systemd (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Bài 11.1</a>): <code>PathName</code> là <code>ExecStart</code>, <code>StartMode: Auto</code> là <code>enable</code>, <code>StartName</code> là <code>User=</code>. <code>LocalSystem</code> là tài khoản mạnh nhất trên máy, còn hơn cả quản trị viên. Mở giao diện bằng <code>services.msc</code>.</p>
<h3>Nhật ký: Event Viewer</h3>
<p>Linux có journal, Windows có <strong>Event Log</strong>. Hai kho dùng nhiều nhất: <code>System</code> (Windows và driver) và <code>Application</code> (ứng dụng). Mức 1 là nghiêm trọng, 2 là lỗi. Câu hỏi "tuần qua thứ gì báo lỗi nhiều nhất" gõ như sau:</p>
<pre><code class="language-powershell">$tu = (Get-Date).AddDays(-7)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = $tu } -ErrorAction SilentlyContinue |
  Group-Object ProviderName | Sort-Object Count -Descending | Select-Object -First 5 | Format-Table Count, Name</code></pre>
<div class="out">Count Name
----- ----
  135 Service Control Manager
   15 Microsoft-Windows-DistributedCOM
   14 Microsoft-Windows-Windows Firewall With Advanced Security
    1 EventLog
    1 Microsoft-Windows-Kernel-Power</div>
<p>Đứng đầu là <code>Service Control Manager</code>, phần quản lý dịch vụ: thường là một dịch vụ khởi động không được. Con số lớn không tự nó là chuyện xấu; máy Windows khoẻ mạnh nào cũng có lỗi trong nhật ký. Hãy nhìn thứ xuất hiện <strong>đúng lúc</strong> bạn gặp sự cố.</p>
<p>Bấm <code>Win</code> + <code>R</code>, gõ <code>eventvwr</code> là mở được bản có giao diện. Khi máy tự khởi động lại, tìm <code>Kernel-Power</code> trong <code>System</code>.</p>
<h3>Quyền: NTFS thay cho <code>chmod</code>, UAC thay cho <code>sudo</code></h3>
<p>Linux gắn cho mỗi tệp một chủ, một nhóm và ba bộ <code>rwx</code>. Windows gắn một <strong>danh sách</strong> (ACL): mỗi dòng là một người hoặc nhóm, kèm việc được làm. Chi tiết hơn, và cũng khó đọc hơn:</p>
<pre><code class="language-powershell">icacls .&#92;Ghi-Chu.txt</code></pre>
<div class="out">.&#92;Ghi-Chu.txt NT AUTHORITY&#92;Authenticated Users:(I)(M)
              NT AUTHORITY&#92;SYSTEM:(I)(F)
              BUILTIN&#92;Administrators:(I)(F)
              BUILTIN&#92;Users:(I)(RX)

Successfully processed 1 files; Failed processing 0 files</div>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>(F)</code></span><span class="v">toàn quyền</span></div>
  <div class="kv"><span class="k"><code>(M)</code></span><span class="v">sửa và xoá được</span></div>
  <div class="kv"><span class="k"><code>(RX)</code></span><span class="v">đọc và chạy</span></div>
  <div class="kv"><span class="k"><code>(I)</code></span><span class="v">thừa hưởng từ thư mục cha, không đặt riêng cho tệp này</span></div>
</div>
<p>Thư mục thử này nằm ngay dưới ổ <code>C:</code>, nên mọi tài khoản đã đăng nhập (<code>Authenticated Users</code>) đều sửa được tệp. Trong thư mục cá nhân của bạn thì khác: thường chỉ còn bạn, <code>SYSTEM</code> và <code>Administrators</code>. Đó là lý do nên để dự án trong <code>C:&#92;Users&#92;an</code>, không để ở gốc ổ đĩa.</p>
<p>Chữ <code>(I)</code> là chỗ khác lớn nhất: trên Windows, quyền thường <strong>chảy từ thư mục xuống</strong>. Đặt tệp đúng thư mục là có quyền đúng, ít khi phải chỉnh từng tệp.</p>
<p><strong>UAC</strong> là hộp thoại "Do you want to allow this app…". Tài khoản quản trị viên trên Windows bình thường vẫn chạy với quyền thường; khi cần nhiều hơn, Windows hỏi. Xem cửa sổ hiện tại đang ở mức nào:</p>
<pre><code class="language-powershell">whoami /groups /fo csv | ConvertFrom-Csv | Where-Object { $_.'Group Name' -like '*Mandatory*' } | Format-List 'Group Name'</code></pre>
<div class="out">Group Name : Mandatory Label&#92;High Mandatory Level</div>
<p><code>High</code> là cửa sổ quản trị (phiên này vào bằng SSH với tài khoản quản trị nên có luôn mức cao). Cửa sổ bạn mở bình thường sẽ ghi <code>Medium</code>.</p>
<p>Khác <code>sudo</code> ở một điểm: quyền cao gắn với <strong>cả cửa sổ</strong>, không phải từng lệnh. Một cửa sổ đang mở không tự nâng quyền được, phải mở cửa sổ mới bằng "Run as administrator".</p>
<h3>Tệp đang mở thì không xoá được</h3>
<p>Trên Linux, bạn xoá được tệp mà chương trình khác đang mở; dữ liệu chỉ mất khi chương trình đó đóng. Windows thì khoá lại:</p>
<pre><code class="language-powershell">$giu = [IO.File]::Open("$PWD&#92;Ghi-Chu.txt", 'Open', 'Read', 'None')      # một chương trình đang mở tệp
Remove-Item .&#92;Ghi-Chu.txt
$giu.Close()
Remove-Item .&#92;Ghi-Chu.txt
Test-Path .&#92;Ghi-Chu.txt</code></pre>
<div class="out">Remove-Item : Cannot remove item C:&#92;Users&#92;an&#92;hoc-windows&#92;Ghi-Chu.txt: The process cannot access the file
'C:&#92;Users&#92;an&#92;hoc-windows&#92;Ghi-Chu.txt' because it is being used by another process.
At line:1 char:1
+ Remove-Item .&#92;Ghi-Chu.txt
+ ~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : WriteError: (C:&#92;Users&#92;an&#92;hoc-windows&#92;Ghi-Chu.txt:FileInfo) [Remove-Item], IOException
    + FullyQualifiedErrorId : RemoveFileSystemItemIOError,Microsoft.PowerShell.Commands.RemoveItemCommand
False</div>
<p>Lần xoá đầu thất bại vì có chương trình đang giữ tệp, đóng ra rồi thì xoá được. Đây là lý do <code>npm install</code> hay <code>mvn clean</code> trên Windows thỉnh thoảng báo không xoá được: máy chủ dev, IDE hoặc phần mềm diệt virus đang mở tệp. Cách xử lý là tắt chương trình đó, không phải chạy lại bằng quyền quản trị.</p>
<h3>Xuống dòng và mã hoá chữ</h3>
<pre><code class="language-powershell">"dong 1", "dong 2" | Set-Content hai-dong.txt
Format-Hex hai-dong.txt</code></pre>
<div class="out">           Path: C:&#92;Users&#92;an&#92;hoc-windows&#92;hai-dong.txt

           00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F

00000000   64 6F 6E 67 20 31 0D 0A 64 6F 6E 67 20 32 0D 0A  dong 1..dong 2..</div>
<p>Mỗi dòng kết thúc bằng hai byte <code>0D 0A</code>, tức CRLF. Linux chỉ dùng <code>0A</code>. Chuyện script <code>.sh</code> hỏng vì <code>0D</code> đã mổ kỹ ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>.</p>
<p>Còn chữ Việt? Cùng một chữ "Chào", ghi ba cách trong Windows PowerShell 5.1:</p>
<pre><code class="language-powershell">$chu = "Ch$([char]0xE0)o"      # chữ "Chào"
$chu &gt; a.txt
$chu | Set-Content b.txt
$chu | Set-Content c.txt -Encoding UTF8
foreach ($f in 'a.txt', 'b.txt', 'c.txt') { "{0}: {1}" -f $f, ((Format-Hex $f).Bytes.ForEach({ $_.ToString('X2') }) -join ' ') }</code></pre>
<div class="out">a.txt: FF FE 43 00 68 00 E0 00 6F 00 0D 00 0A 00
b.txt: 43 68 E0 6F 0D 0A
c.txt: EF BB BF 43 68 C3 A0 6F 0D 0A</div>
<table><thead><tr><th>Tệp</th><th>Ghi bằng</th><th>Chữ "à" thành</th><th>Mã hoá</th></tr></thead><tbody>
<tr><td><code>a.txt</code></td><td><code>&gt;</code></td><td><code>E0 00</code></td><td>UTF-16, mở đầu <code>FF FE</code>, mỗi chữ hai byte</td></tr>
<tr><td><code>b.txt</code></td><td><code>Set-Content</code></td><td><code>E0</code></td><td>bảng mã cũ của Windows, không có dấu hiệu nhận biết</td></tr>
<tr><td><code>c.txt</code></td><td><code>-Encoding UTF8</code></td><td><code>C3 A0</code></td><td>UTF-8, mở đầu bằng BOM <code>EF BB BF</code></td></tr>
</tbody></table>
<p>Ba tệp cùng nội dung, ba dãy byte khác nhau. Gửi <code>a.txt</code> sang Linux thì <code>grep</code> không tìm thấy gì, vì giữa các chữ có byte 0. Còn <code>b.txt</code> nguy hiểm hơn: chữ nào bảng mã cũ không có thì mất luôn. Ghi câu "bạn tên gì, đến" bằng <code>Set-Content</code> rồi đọc lại, máy này trả về <code>b?n tên gì, d?n</code>, và không lệnh nào cứu lại được. Vì vậy trong 5.1 luôn viết <code>-Encoding UTF8</code> khi có chữ Việt.</p>
<p>PowerShell 7 đã bỏ sự lộn xộn này: mọi lệnh ghi UTF-8 không BOM. Thêm một lý do để dùng bản 7.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Cấu hình máy Windows được đẩy xuống từ một nơi chung (Group Policy, Intune). Vì vậy có mục bị khoá, và bạn không nên tìm cách mở.</li>
  <li>Người dùng làm việc bằng tài khoản thường, tài khoản quản trị tách riêng.</li>
  <li>Ứng dụng tự viết không cất dữ liệu trong <code>Program Files</code>; dữ liệu vào <code>ProgramData</code> hoặc <code>AppData</code>.</li>
  <li>Dự án có <code>.gitattributes</code> và <code>.editorconfig</code> để xuống dòng và mã hoá không phụ thuộc máy ai (<a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git 14.4</a>).</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Trên Windows, em xem dịch vụ và nhật ký ở đâu?"<br><em>Mẫu:</em> "Dịch vụ: <code>Get-Service</code> hoặc <code>services.msc</code>. Nhật ký: <code>Get-WinEvent</code> hoặc Event Viewer, em xem <code>System</code> và <code>Application</code> trước."<br><em>Đào sâu:</em> "Lọc riêng lỗi trong một giờ qua thế nào?"</li>
  <li><strong>Trung bình:</strong> "Em thêm Java vào PATH mà <code>java -version</code> vẫn ra bản cũ. Vì sao?"<br><em>Mẫu:</em> "Có thể cửa sổ chưa mở lại, hoặc bản cũ nằm ở phần PATH của máy, vốn đứng trước phần của người dùng. Em chạy <code>where.exe java</code> để xem thứ tự."<br><em>Đào sâu:</em> "Còn <code>JAVA_HOME</code> thì ai đọc?"</li>
  <li><strong>Khó:</strong> "Quyền NTFS khác quyền Unix ở đâu?"<br><em>Mẫu:</em> "Unix có chủ, nhóm, người khác và chín bit. NTFS là danh sách nhiều mục cho nhiều người, có cho phép và từ chối, và thừa hưởng từ thư mục cha."<br><em>Đào sâu:</em> "Trong WSL2, <code>chmod</code> trên <code>/mnt/c</code> có tác dụng không?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th></tr></thead><tbody>
<tr><td>Mở thư mục cấu hình của mình</td><td><code>explorer $env:APPDATA</code></td></tr>
<tr><td>Tìm chương trình nằm ở đâu</td><td><code>where.exe java</code> hoặc <code>Get-Command java</code></td></tr>
<tr><td>Xem mọi biến môi trường</td><td><code>Get-ChildItem Env:</code></td></tr>
<tr><td>Xem 20 lỗi gần nhất của hệ thống</td><td><code>Get-WinEvent -FilterHashtable @{LogName='System';Level=2} -MaxEvents 20</code></td></tr>
<tr><td>Xem quyền của một tệp</td><td><code>icacls ten-tep</code></td></tr>
<tr><td>Xem dịch vụ đang chạy</td><td><code>Get-Service | Where-Object Status -eq Running</code></td></tr>
<tr><td>Xem byte thật trong tệp</td><td><code>Format-Hex ten-tep</code></td></tr>
</tbody></table>
<p>Đã chạy thật tất cả, trừ dòng <code>explorer</code>, vì nó mở cửa sổ. Trong Windows PowerShell 5.1, viết <code>where.exe</code> có đuôi: <code>where</code> trơn là tên tắt của <code>Where-Object</code>.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Chỉ đọc, và chỉ tạo tệp trong <code>hoc-windows</code>. Không cần quyền quản trị.</p>
<ol>
  <li>Lấy bảng đầu bài, che cột giữa và cột phải. Với mỗi dòng Linux, nói chỗ tương ứng trên Windows.</li>
  <li>Tìm xem <code>git</code> trên máy bạn nằm ở đâu, thuộc phần PATH của máy hay của bạn.</li>
  <li>Chọn một dịch vụ bạn nhận ra (<code>Spooler</code> là in ấn). Tìm <code>StartMode</code>, <code>StartName</code> và tệp chạy của nó.</li>
  <li>Tìm nguồn báo lỗi nhiều nhất trong <code>Application</code> tuần qua, rồi đọc nội dung một sự kiện: thêm <code>-MaxEvents 1 | Format-List Message</code>.</li>
  <li>Ghi chữ có dấu vào tệp bằng <code>&gt;</code>, mở bằng Notepad, rồi xem bằng <code>Format-Hex</code>. Nói tệp đó đang ở mã hoá nào.</li>
</ol>
<p><strong>Đạt khi:</strong> với mỗi bước bạn đưa ra được lệnh đã dùng và một dòng kết quả làm bằng chứng.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Bạn đã thêm thư mục vào PATH trong Settings, nhưng cửa sổ đang mở vẫn báo không tìm thấy lệnh. Làm gì?<br>A. Thêm lại thư mục đó lần nữa vào phần của máy<br>B. Mở cửa sổ terminal mới<br>C. Cài lại chương trình cho mọi người dùng<br>D. Chạy lệnh bằng quyền quản trị, vì nó luôn đọc PATH mới</li>
  <li><code>import './Header'</code> chạy trên laptop Windows mà hỏng trên máy chủ Linux. Tệp tên <code>header.js</code>. Vì sao?<br>A. Linux không nhận tên tệp có chữ hoa<br>B. Máy chủ lưu tệp với xuống dòng LF thay vì CRLF<br>C. NTFS đã đổi tên tệp khi đưa lên git<br>D. Windows bỏ qua hoa thường khi tìm tên; Linux thì không</li>
  <li><code>mvn clean</code> báo một tệp trong <code>target</code> đang được dùng. Bước hợp lý nhất?<br>A. Tìm và tắt chương trình đang mở nó<br>B. Chạy lại lệnh trong cửa sổ quản trị<br>C. Cho mọi người toàn quyền trên thư mục bằng <code>icacls</code><br>D. Xoá thư mục đó khỏi registry trước</li>
  <li>Trong <code>icacls</code>, một dòng kết thúc bằng <code>(I)(RX)</code>. <code>(I)</code> nghĩa là gì?<br>A. Tệp quan trọng với Windows và được bảo vệ<br>B. Mục này bị bỏ qua vì có mục khác đè lên<br>C. Quyền này được thừa hưởng từ thư mục cha<br>D. Người dùng được cài chương trình từ tệp này</li>
  <li>Một tệp log ghi bằng <code>&gt;</code> trong Windows PowerShell 5.1 mở bằng Notepad thì bình thường, nhưng <code>grep</code> trong Ubuntu không tìm thấy gì. Vì sao?<br>A. <code>grep</code> không đọc được tệp nằm trên ổ NTFS<br>B. Tệp là UTF-16, giữa các chữ cái có byte 0<br>C. Người dùng Linux không có quyền đọc tệp<br>D. Notepad đã chuyển đổi tệp khi hiển thị</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Registry</span><span class="v">cơ sở dữ liệu cấu hình của Windows; <code>HKLM</code> cả máy, <code>HKCU</code> tài khoản của bạn</span></div>
  <div class="kv"><span class="k">AppData</span><span class="v">thư mục ẩn chứa cấu hình và dữ liệu ứng dụng của riêng bạn</span></div>
  <div class="kv"><span class="k">Service</span><span class="v">chương trình chạy nền do Windows quản lý</span></div>
  <div class="kv"><span class="k">Event Log</span><span class="v">nhật ký của Windows, xem bằng Event Viewer</span></div>
  <div class="kv"><span class="k">ACL</span><span class="v">danh sách ai được làm gì với một tệp</span></div>
  <div class="kv"><span class="k">UAC</span><span class="v">bước hỏi trước khi cho một chương trình quyền quản trị</span></div>
  <div class="kv"><span class="k">CRLF</span><span class="v">cách xuống dòng hai byte của Windows</span></div>
  <div class="kv"><span class="k">BOM</span><span class="v">vài byte đầu tệp cho biết mã hoá</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Một chương trình chép biến môi trường đúng một lần, lúc được bật. Cửa sổ mới có PATH mới vì nó mới, không phải vì nó nhiều quyền hơn.</li>
  <li><strong>D.</strong> Linux nhận chữ hoa bình thường; với nó, <code>Header.js</code> và <code>header.js</code> là hai tệp khác nhau.</li>
  <li><strong>A.</strong> Đây là khoá, không phải quyền. Quản trị viên cũng gặp đúng cái khoá đó. Thường là máy chủ bạn đang chạy hoặc IDE.</li>
  <li><strong>C.</strong> Phần lớn quyền trên Windows chảy từ thư mục xuống, nên đặt tệp đúng thư mục thường là đủ.</li>
  <li><strong>B.</strong> Ở bản 5.1, <code>&gt;</code> ghi UTF-16. Notepad nhận ra nhờ dấu ở đầu tệp; grep thì so từng byte. Ghi kèm <code>-Encoding utf8</code>, hoặc dùng PowerShell 7.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Windows có đủ các phần như Linux, chỉ khác chỗ: registry thay <code>/etc</code>, Event Log thay journal, ACL thay <code>rwx</code>, UAC thay <code>sudo</code>.</li>
  <li>Nhiều ổ, dấu <code>&#92;</code>, không phân biệt hoa thường. Máy chủ Linux thì có phân biệt.</li>
  <li>PATH gồm phần của máy rồi tới phần của bạn. Sửa xong phải mở cửa sổ mới.</li>
  <li>Đọc registry thì an toàn; sửa phải có lý do và bản sao lưu.</li>
  <li>"Tệp đang được dùng" nghĩa là có chương trình đang mở nó. Tìm và đóng chương trình đó.</li>
  <li>Ghi tệp chữ Việt trong PowerShell 5.1 thì chỉ rõ mã hoá, hoặc dùng bản 7.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3, PowerShell hằng ngày</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Registry</span><span class="lc-sub">cấu trúc và cách làm việc với registry</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file" target="_blank" rel="noopener">
  <span class="lc-ico">📛</span>
  <span class="lc-body"><span class="lc-title">Microsoft: quy tắc đặt tên tệp và đường dẫn</span><span class="lc-sub">danh sách tên bị cấm và giới hạn độ dài</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Microsoft: mã hoá chữ trong PowerShell</span><span class="lc-sub">bản 5.1 ghi kiểu gì, bản 7 ghi kiểu gì</span></span>
</a>
</div>
`,
};
