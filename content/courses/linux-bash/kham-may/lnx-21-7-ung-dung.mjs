export default {
  title: "21.7 — Apps that will not open: version, data, settings, ports|||21.7 — Ứng dụng: từ đâu tới, để dữ liệu ở đâu, vì sao không mở, gỡ cho sạch",
  slug: "lnx-21-7-ung-dung",
  type: 'LESSON',
  isFreePreview: true,
  description: "Chữa ứng dụng không mở trên ba hệ: tra phiên bản và chữ ký, tìm nơi cất cấu hình, mở từ dòng lệnh để đọc lỗi, cập nhật và gỡ đúng đường.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.7 · Examining and fixing computers from the command line</span>
<h2>Apps: where they come from, where they keep things, why they won't open, how to remove them cleanly</h2>
<p class="lead">"I uninstalled it and installed it three times and it still won't open!" A classmate says this about all sorts of things: a music player, a game, a drawing program. Reinstalling does not help, because what is broken is usually <strong>not inside the app</strong>. It sits in the data folder that every uninstall leaves behind. This lesson teaches you to ask an app five questions: which version, from where, where do you keep your things, what do you complain about when opening, and which port are you holding.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Look up the version and origin of an app on all three systems.</li>
  <li>Find where an app keeps its settings and data, separate from the app itself.</li>
  <li>Start an app from the command line to read why it refuses to open.</li>
  <li>Reset settings without losing data: rename, do not delete.</li>
  <li>Remove and update the proper way, and know when not to do it yourself.</li>
</ul>
</div>
<h3>An app has three parts</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">The program</div><div class="lz-nsub">The files that run. A reinstall makes this part brand new. Rarely the culprit.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⚙️</span><div class="lz-nbody"><div class="lz-ntitle">Settings</div><div class="lz-nsub">Preferences, windows, accounts. <strong>They stay after an uninstall.</strong> Often the culprit.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🗂️</span><div class="lz-nbody"><div class="lz-ntitle">Data</div><div class="lz-nsub">Drawings, messages, notes. The most precious part, never deleted "to see if it helps".</div></div></div>
</div>
<p>Because the three parts live in three places, "uninstall and reinstall" replaces only the first.</p>
<h3>Ask: which version, made by whom</h3>
<p>macOS:</p>
<pre><code class="language-bash">a="/Applications/Visual Studio Code.app"
mdls -name kMDItemVersion "$a"                   # version
codesign -dv "$a" 2&gt;&amp;1 | grep -E '^Identifier'   # the identifier, used to find its data
spctl -a -vv "$a" 2&gt;&amp;1                           # does macOS trust it, who signed it</code></pre>
<div class="out">kMDItemVersion = "1.124.2"
Identifier=com.microsoft.VSCode
/Applications/Visual Studio Code.app: accepted
source=Notarized Developer ID
origin=Developer ID Application: Microsoft Corporation (UBF8T346G9)</div>
<p><code>accepted</code> and <code>Notarized Developer ID</code> mean Apple has scanned this release and the maker's signature is intact. The <code>origin</code> line says <strong>who</strong> signed it; if it is the right company, good.</p>
<p>Linux:</p>
<pre><code class="language-bash">command -v git                                   # which file runs
rpm -qf $(command -v git)                        # which package brought it
rpm -qi git-core | grep -E '^(Version|Vendor|URL)'
rpm -qc git-core openssh-clients | head -4                     # the packages' config files</code></pre>
<div class="out">/usr/bin/git
git-core-2.55.0-1.fc44.x86_64
Version     : 2.55.0
Vendor      : Fedora Project
URL         : https://git-scm.com/
/etc/ssh/ssh_config
/etc/ssh/ssh_config.d/50-redhat.conf</div>
<p>On Linux every program file belongs to a <strong>package</strong>, and the package knows everything: version, publisher, settings files. Ubuntu and Debian use <code>dpkg -S</code> and <code>apt show</code>; not run in this lesson. For apps packaged as Flatpak or Snap, ask <code>flatpak list</code> or <code>snap list</code>.</p>
<p>Windows, which has two different kinds of apps:</p>
<pre><code class="language-powershell">$noi = 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall', 'HKLM:&#92;SOFTWARE&#92;WOW6432Node&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall', 'HKCU:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall'
Get-ChildItem $noi -ErrorAction SilentlyContinue | Where-Object { $_.GetValue('DisplayName') -match '^(Git|Node&#92;.js)$' } | ForEach-Object { '{0} | {1} | {2}' -f $_.GetValue('DisplayName'), $_.GetValue('DisplayVersion'), ($_.GetValue('UninstallString') -replace '&#92;{.*&#92;}', '{...}') }
Get-AppxPackage *WindowsCalculator* | Format-List Name, Version, SignatureKind      # an app from the Microsoft Store</code></pre>
<div class="out">Git | 2.40.1 | "C:&#92;Program Files&#92;Git&#92;unins000.exe"
Node.js | 24.19.0 | MsiExec.exe /I{...}

Name          : Microsoft.WindowsCalculator
Version       : 11.2607.0.0
SignatureKind : Store</div>
<p>The first lines are classic programs, which register themselves together with their own <strong>uninstall command</strong>. The block below is an app from the Microsoft Store. If one place does not know the app, ask the other.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — many articles simply use <code>Get-ItemProperty …&#92;Uninstall&#92;*</code>.</strong> On the laptop used for this lesson that command <strong>died halfway</strong> with "Specified cast is not valid", because one program had written a value of the wrong type. The block above reads each entry with <code>GetValue</code> and does not trip. Avoid the <code>Win32_Product</code> class too: each time you ask, Windows re-checks every installer, which is very slow.</p></div>
<h3>Where the data lives</h3>
<table><thead><tr><th>System</th><th>Settings and data</th><th>Cache, safe to delete</th></tr></thead><tbody>
<tr><td>Windows</td><td><code>%APPDATA%</code> (follows the account), <code>%LOCALAPPDATA%</code> (this machine only), <code>C:&#92;ProgramData</code> (everyone)</td><td>the <code>Cache</code> folders inside <code>%LOCALAPPDATA%</code></td></tr>
<tr><td>macOS</td><td><code>~/Library/Application Support</code>, <code>~/Library/Preferences</code>, <code>~/Library/Containers</code></td><td><code>~/Library/Caches</code></td></tr>
<tr><td>Linux</td><td><code>~/.config</code>, <code>~/.local/share</code>; Flatpak: <code>~/.var/app</code></td><td><code>~/.cache</code></td></tr>
</tbody></table>
<p>Getting there quickly: on Windows press <code>Win</code> + <code>R</code> and type <code>%APPDATA%</code>. On a Mac press <code>Cmd</code> + <code>Shift</code> + <code>G</code> in Finder and paste the path. The folder is usually named after the app or after the <code>Identifier</code> shown above. This is a private place: open only the folder of the app you are repairing.</p>
<h3>"I click and nothing happens"</h3>
<p>An icon has nowhere to complain. A command line does. Start the app <strong>from the command line</strong> and read what it prints. This is a small app written for practice, with a damaged settings file ("So tay da mo" means "Notebook opened", "mau mac dinh" is "default colour"):</p>
<pre><code class="language-bash">cat so-tay.js
node so-tay.js 2&gt;&amp;1 | grep -E '^SyntaxError|so-tay.js:3:' | head -2      # open it from a terminal to see the complaint
mv ~/.config/so-tay ~/.config/so-tay.cu                            # rename, do not delete
node so-tay.js</code></pre>
<div class="out">const fs = require('fs'), os = require('os');
const t = os.homedir() + '/.config/so-tay/cau-hinh.json';
const c = fs.existsSync(t) ? JSON.parse(fs.readFileSync(t, 'utf8')) : { mau: 'mac dinh' };
console.log('So tay da mo, mau: ' + c.mau);
SyntaxError: Expected double-quoted property name in JSON at position 17 (line 2 column 1)
    at Object.&lt;anonymous&gt; (/Users/an/ung-dung/so-tay.js:3:35)
So tay da mo, mau: mac dinh</div>
<p>Read the answer: the error is in some JSON, at line 3 of the program, where it reads <code>cau-hinh.json</code>, its settings. After the settings folder is renamed the app opens with the default colour. So the illness was in the settings, and a hundred reinstalls would not have cured it.</p>
<p><strong>Renaming instead of deleting</strong> is the best habit in this lesson. If you guessed wrong, rename it back. If you guessed right, you still have the old copy to recover things from.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">macOS</span><span class="v"><code>/Applications/Name.app/Contents/MacOS/Name</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v">type the program's name; for Flatpak: <code>flatpak run …</code></span></div>
  <div class="kv"><span class="k">Windows</span><span class="v"><code>&amp; "C:&#92;Program Files&#92;Name&#92;name.exe"</code>; windowed apps often print nothing, then read event 1000 as in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a></span></div>
</div>
<h3>A missing library (common on Linux)</h3>
<pre><code class="language-bash">./ung-dung
ldd ./ung-dung | grep 'not found'                # which library is missing</code></pre>
<div class="out">./ung-dung: error while loading shared libraries: libxinchao.so: cannot open shared object file: No such file or directory
	libxinchao.so =&gt; not found</div>
<p>The error names the missing file. <code>ldd</code> lists every library a program needs. The cure is to find the <strong>package</strong> that contains it (<code>dnf provides '*/name.so'</code>, <code>apt-file search name.so</code>), not to download a single <code>.so</code> file from the web. The same goes for Windows: for "a .dll file is missing", install the Visual C++ Redistributable from Microsoft, and never fetch a <code>.dll</code> from an unknown site. Such sites are a well-known source of malware.</p>
<p>Run <code>ldd</code> only on programs you trust: its manual warns that in some circumstances it may execute the program.</p>
<h3>"macOS says it is damaged and can't be opened"</h3>
<pre><code class="language-bash">spctl -a -vv /Applications/Blender.app
codesign --verify --deep --verbose=2 /Applications/Blender.app 2&gt;&amp;1 | grep -m2 'file added' | sed 's#/Applications/.*/python#…/python#'</code></pre>
<div class="out">/Applications/Blender.app: a sealed resource is missing or invalid
file added: …/python3.13/site-packages/numpy/random/__pycache__/__init__.cpython-313.pyc
file added: …/python3.13/site-packages/numpy/random/__pycache__/_pickle.cpython-313.pyc</div>
<p>It sounds frightening: "sealed resource is missing or invalid", the seal is broken. But ask a little further and the reason appears: Blender itself, while running, created <code>.pyc</code> cache files <strong>inside</strong> its own package. Nobody attacked anything.</p>
<table><thead><tr><th>Why the seal is broken</th><th>Sign</th><th>What to do</th></tr></thead><tbody>
<tr><td>The app writes files into itself</td><td>the added files are <code>.pyc</code> or caches</td><td>ignore it, or download a fresh copy from the maker</td></tr>
<tr><td>The download is incomplete</td><td>broken from the first start</td><td>download again from the official site</td></tr>
<tr><td>Modified or cracked</td><td>the main program was changed, origin unclear</td><td>delete, download from the maker, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Lesson 21.8</a></td></tr>
</tbody></table>
<div class="callout danger">
<p><strong>The web often tells you to type <code>sudo xattr -cr</code> or to switch Gatekeeper off to "fix the damaged error".</strong> That is removing the fire alarm because it rings. Skip the warning only for <strong>one</strong> app whose origin you really know, through System Settings → Privacy &amp; Security → Open Anyway.</p>
</div>
<h3>Which port is it holding</h3>
<p>An app may refuse to start because "port already in use", or you may want to know which program listens on the network. Ask by port:</p>
<pre><code class="language-bash">lsof -nP -iTCP:8099 -sTCP:LISTEN | awk '{print $1, $2, $9}'      # who holds port 8099</code></pre>
<div class="out">COMMAND PID NAME
Python 62214 127.0.0.1:8099</div>
<pre><code class="language-bash">ss -ltnp 'sport = :8099' | awk 'NR&gt;1{print $4, $6}'</code></pre>
<div class="out">127.0.0.1:8099 users:(("python3",pid=2398124,fd=3))</div>
<pre><code class="language-powershell">Get-NetTCPConnection -LocalPort 8099 -State Listen | Select-Object LocalAddress, LocalPort, @{n='AiGiu';e={(Get-Process -Id $_.OwningProcess).Name}} | Format-Table</code></pre>
<div class="out">LocalAddress LocalPort AiGiu
------------ --------- -----
127.0.0.1         8099 node</div>
<p>Address <code>127.0.0.1</code> means only this machine can call it. <code>0.0.0.0</code> or <code>*</code> means <strong>every machine on the network</strong> can: ask whether that is needed. Stopping exactly the right process was covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Lesson 19.4</a>.</p>
<h3>A frozen app</h3>
<p>Before forcing it to close, ask two things: is anything unsaved, and have you waited long enough? An app writing a big file looks exactly like a frozen one. Check CPU and disk as in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Lesson 21.3</a>: if it still reads and writes, it is still working.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v"><code>Ctrl</code> + <code>Shift</code> + <code>Esc</code>, choose the app, End task; command: <code>Stop-Process -Id …</code></span></div>
  <div class="kv"><span class="k">macOS</span><span class="v"><code>Cmd</code> + <code>Option</code> + <code>Esc</code>, Force Quit; command: <code>kill …</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v"><code>kill …</code> first, <code>kill -9 …</code> only when the first has no effect</span></div>
</div>
<h3>Update and remove the proper way</h3>
<p>Windows has <code>winget</code>:</p>
<pre><code class="language-powershell">winget list --id Git.Git --exact --accept-source-agreements --disable-interactivity
winget show --id Git.Git --exact --accept-source-agreements --disable-interactivity | Select-String '^(Found|Version|Publisher|Homepage|License):?'</code></pre>
<div class="out">Name Id      Version Available Source
-------------------------------------
Git  Git.Git 2.40.1  2.56.1.2  winget

Found Git [Git.Git]
Version: 2.56.1.2
Publisher: The Git Development Community
Publisher Url: https://gitforwindows.org/
Publisher Support Url: https://github.com/git-for-windows/git/issues
Homepage: https://gitforwindows.org/
License: GPL-2.0
License Url: https://github.com/git-for-windows/build-extra/blob/HEAD/LICENSE.txt</div>
<p>Look at the first table: <strong>2.40.1</strong> is installed and the newest is <strong>2.56.1.2</strong>. Software that is years old is software without many security patches. <code>winget upgrade</code> lists everything outdated; it updates only when you add a name.</p>
<table><thead><tr><th>Task</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>List what has updates</td><td><code>winget upgrade</code></td><td><code>brew outdated</code>, App Store</td><td><code>dnf check-upgrade</code>, <code>apt list --upgradable</code></td></tr>
<tr><td>Update one thing</td><td><code>winget upgrade --id Git.Git</code></td><td><code>brew upgrade name</code></td><td><code>sudo dnf upgrade name</code></td></tr>
<tr><td>Remove</td><td><code>winget uninstall --id …</code> or Settings → Apps</td><td>drag to the Trash; or the maker's uninstaller</td><td><code>sudo dnf remove name</code></td></tr>
<tr><td>What stays behind</td><td><code>%APPDATA%</code>, <code>%LOCALAPPDATA%</code></td><td><code>~/Library/Application Support</code></td><td><code>~/.config</code>, <code>~/.local/share</code></td></tr>
</tbody></table>
<p>The rule: <strong>whichever way you installed it is the way you update and remove it.</strong> Mix two ways and you own two copies with one name, and the machine runs the one you did not expect. On Linux, read the "will be removed" list before pressing <code>y</code>: removing a small package can take the whole desktop with it.</p>
<h3>What to tell the person</h3>
<p>"The app is not broken; its old settings file is. I renamed that folder so it makes a new one. Your drawings are still there. If it works for a week, we delete the old folder." They hear that the data is safe and that there is a way back.</p>
<h3>When to stop and ask someone else</h3>
<ul>
  <li>Banking, digital signature or accounting software: call the maker's support. Resetting settings may lose a key.</li>
  <li>Software installed by a company or school: ask their IT.</li>
  <li>The owner asks for a cracked version: decline kindly and suggest a free alternative. There is a reason why cracks ask you to switch the antivirus off.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔍</span><div class="lz-nbody"><div class="lz-ntitle">Which files does it read</div><div class="lz-nsub">Linux: <code>strace -f -e trace=openat name</code>. Windows: Process Monitor (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">Lesson 22.8</a>). Look for "not found" just before it dies.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧪</span><div class="lz-nbody"><div class="lz-ntitle">Try a fresh account</div><div class="lz-nsub">Works in another account: the old account's settings are at fault. Does not: the app or the machine is.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📌</span><div class="lz-nbody"><div class="lz-ntitle">Pin a version</div><div class="lz-nsub">When a new release breaks your work: <code>winget pin</code>, <code>brew pin</code>, <code>dnf versionlock</code>. Write down why, and when to look again.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle">A list to rebuild a machine</div><div class="lz-nsub"><code>winget export</code>, <code>brew bundle dump</code>: set up a machine in an afternoon instead of a week.</div></div></div>
</div>
<p>The "going further" part was not run for this lesson.</p>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "An app still fails after reinstalling. What do you think?"<br><em>Sample:</em> "Uninstalling does not remove settings. I start it from the command line to read the error, rename the settings folder and try again."<br><em>Follow-up:</em> "Why rename and not delete?"</li>
  <li><strong>Intermediate:</strong> "How do you find which package installed <code>/usr/bin/git</code>?"<br><em>Sample:</em> "<code>rpm -qf</code> on Fedora, <code>dpkg -S</code> on Debian. If no package owns it, someone installed it by hand."<br><em>Follow-up:</em> "With two copies of git, which one runs?"</li>
  <li><strong>Hard:</strong> "After an update, 5% of the machines cannot open our internal app."<br><em>Sample:</em> "I look for what those 5% have in common: system version, old settings, dependencies. I roll that group back first, then compare a broken machine with a good one."<br><em>Follow-up:</em> "How do you make it 1% next time?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Version</td><td><code>winget list --id …</code></td><td><code>mdls -name kMDItemVersion …</code></td><td><code>rpm -qi …</code> / <code>apt show …</code></td></tr>
<tr><td>Who signed it</td><td><code>Get-AuthenticodeSignature file.exe</code></td><td><code>spctl -a -vv …</code></td><td>the distribution checks signatures itself</td></tr>
<tr><td>Which package owns a file</td><td>not available</td><td><code>pkgutil --file-info …</code></td><td><code>rpm -qf …</code> / <code>dpkg -S …</code></td></tr>
<tr><td>Who holds a port</td><td><code>Get-NetTCPConnection -LocalPort …</code></td><td><code>lsof -nP -iTCP:…</code></td><td><code>ss -ltnp</code></td></tr>
<tr><td>Missing libraries</td><td>SideBySide and Application Error events</td><td><code>otool -L …</code></td><td><code>ldd …</code></td></tr>
</tbody></table>
<p>Not run while writing: <code>apt show</code>, <code>dpkg -S</code>, <code>pkgutil</code>, <code>otool</code>, and every update, removal and pin command. <code>Get-AuthenticodeSignature</code> is run in Lesson 21.8.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine and an app you know well. Everything only reads, except step 4 on a practice app.</p>
<ol>
  <li>Choose an app. Find its version, who signed it and where you got it.</li>
  <li>Point at its settings folder and its data folder. How large are they?</li>
  <li>Start it from the command line. What does it print?</li>
  <li>Write a ten-line program that reads a settings file. Damage that file, read the error, cure it by renaming.</li>
  <li>List three programs on your machine that have updates. Which one first, and why?</li>
</ol>
<p><strong>Done when:</strong> you can tell someone "this app keeps its data here" and open the right folder.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>An app still crashes after a clean reinstall. Where do you look first?<br>A. The screen resolution<br>B. The Trash<br>C. Its settings folder<br>D. The installer file, which must have been damaged again</li>
  <li>You suspect the settings folder. What is the safest test?<br>A. Rename it and start the app<br>B. Delete it, the app will make a new one anyway<br>C. Open it and edit every file<br>D. Move the app to another disk</li>
  <li>A Windows program says <code>xyz.dll</code> is missing. What do you do?<br>A. Search for the file name and download the first result<br>B. Copy the file from a friend's machine<br>C. Switch the antivirus off and try again<br>D. Install the runtime package from its maker</li>
  <li><code>ss -ltnp</code> shows a program listening on <code>0.0.0.0:5000</code>. What does that mean?<br>A. Nobody can reach it<br>B. Other machines on the network can reach it<br>C. It is not running<br>D. It has crashed five thousand times since start-up</li>
  <li>macOS says an app's seal is broken. The added files are all <code>.pyc</code> inside Blender. Best reading?<br>A. The Mac is infected and must be erased<br>B. Turn Gatekeeper off for good<br>C. Python cache written by the app itself<br>D. The disk is failing</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Package</span><span class="v">software wrapped together with its version and dependencies</span></div>
  <div class="kv"><span class="k">Digital signature</span><span class="v">the maker's seal; shows a file has not changed since release</span></div>
  <div class="kv"><span class="k">Notarized</span><span class="v">Apple scanned this release automatically before it went out</span></div>
  <div class="kv"><span class="k">Gatekeeper</span><span class="v">the part of macOS that checks signatures before running an app</span></div>
  <div class="kv"><span class="k">Shared library</span><span class="v">code used by many programs: <code>.dll</code>, <code>.so</code>, <code>.dylib</code></span></div>
  <div class="kv"><span class="k">AppData</span><span class="v">the Windows folder with the settings and data of apps</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> Reinstalling replaces the program, not the settings left from before.</li>
  <li><strong>A.</strong> Renaming gives the same test as deleting, with a way back.</li>
  <li><strong>D.</strong> Libraries come in packages. Loose DLL downloads are a common way to catch malware.</li>
  <li><strong>B.</strong> 0.0.0.0 means every address of the machine. 127.0.0.1 would be this machine only.</li>
  <li><strong>C.</strong> Ask which files changed before you panic. If the main program itself had changed, download a fresh copy from the maker.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>An app has three parts: program, settings, data. Reinstalling replaces only the first.</li>
  <li>Start it from the command line to hear its complaint.</li>
  <li>If you suspect the settings, rename the folder; do not delete it.</li>
  <li>Update and remove the same way you installed.</li>
  <li>Never download single <code>.dll</code> files, and never switch protection off to "fix" an error.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">21.8, is something strange going on here</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/package-manager/winget/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: winget</span><span class="lc-sub">find, install, update and export software</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102445" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: safely open apps on your Mac</span><span class="lc-sub">Gatekeeper and the Open Anyway button</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/ldd.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">ldd(1)</span><span class="lc-sub">including its security warning</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.7 · Khám và chữa máy bằng lệnh</span>
<h2>Ứng dụng: từ đâu tới, để dữ liệu ở đâu, vì sao không mở, gỡ thế nào cho sạch</h2>
<p class="lead">"Mình gỡ rồi cài lại ba lần mà nó vẫn không mở được!" Bạn cùng lớp nói câu này về đủ thứ: trình phát nhạc, trò chơi, phần mềm vẽ. Cài lại không giúp, vì thứ hỏng thường <strong>không nằm trong ứng dụng</strong>. Nó nằm ở thư mục dữ liệu mà lần gỡ nào cũng để lại. Bài này dạy hỏi ứng dụng năm câu: phiên bản nào, từ đâu tới, để đồ ở đâu, kêu gì khi mở, và đang giữ cổng nào.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Tra phiên bản và nguồn gốc của một ứng dụng trên cả ba hệ.</li>
  <li>Tìm nơi ứng dụng cất cấu hình và dữ liệu, tách khỏi chính ứng dụng.</li>
  <li>Mở ứng dụng từ dòng lệnh để đọc được lý do nó không chịu mở.</li>
  <li>Đặt lại cấu hình mà không mất dữ liệu: đổi tên, đừng xoá.</li>
  <li>Gỡ và cập nhật đúng đường, và biết khi nào không nên tự làm.</li>
</ul>
</div>
<h3>Một ứng dụng gồm ba phần</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Phần chạy</div><div class="lz-nsub">Tệp chương trình. Cài lại thì phần này mới tinh. Hiếm khi là thủ phạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⚙️</span><div class="lz-nbody"><div class="lz-ntitle">Cấu hình</div><div class="lz-nsub">Sở thích, cửa sổ, tài khoản. <strong>Còn lại sau khi gỡ.</strong> Hay là thủ phạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🗂️</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu</div><div class="lz-nsub">Bài vẽ, tin nhắn, ghi chú. Quý nhất, không bao giờ xoá để "thử xem".</div></div></div>
</div>
<p>Vì ba phần nằm ba chỗ, "gỡ rồi cài lại" chỉ thay phần đầu tiên.</p>
<h3>Hỏi: phiên bản nào, ai làm ra</h3>
<p>macOS:</p>
<pre><code class="language-bash">a="/Applications/Visual Studio Code.app"
mdls -name kMDItemVersion "$a"                   # phiên bản
codesign -dv "$a" 2&gt;&amp;1 | grep -E '^Identifier'   # tên định danh, dùng để tìm dữ liệu
spctl -a -vv "$a" 2&gt;&amp;1                           # macOS có tin ứng dụng này không, ai ký</code></pre>
<div class="out">kMDItemVersion = "1.124.2"
Identifier=com.microsoft.VSCode
/Applications/Visual Studio Code.app: accepted
source=Notarized Developer ID
origin=Developer ID Application: Microsoft Corporation (UBF8T346G9)</div>
<p><code>accepted</code> và <code>Notarized Developer ID</code> nghĩa là Apple đã quét bản này và chữ ký của hãng còn nguyên. Dòng <code>origin</code> cho biết <strong>ai</strong> ký: đúng tên hãng thì yên tâm.</p>
<p>Linux:</p>
<pre><code class="language-bash">command -v git                                   # tệp nào chạy
rpm -qf $(command -v git)                        # gói nào mang nó tới
rpm -qi git-core | grep -E '^(Version|Vendor|URL)'
rpm -qc git-core openssh-clients | head -4                     # các tệp cấu hình của gói</code></pre>
<div class="out">/usr/bin/git
git-core-2.55.0-1.fc44.x86_64
Version     : 2.55.0
Vendor      : Fedora Project
URL         : https://git-scm.com/
/etc/ssh/ssh_config
/etc/ssh/ssh_config.d/50-redhat.conf</div>
<p>Trên Linux, mỗi tệp chương trình thuộc về một <strong>gói</strong>, và gói biết hết: phiên bản, nơi phát hành, tệp cấu hình. Ubuntu và Debian dùng <code>dpkg -S</code>, <code>apt show</code>; chưa chạy ở bài này. Ứng dụng đóng gói kiểu Flatpak hay Snap thì hỏi <code>flatpak list</code>, <code>snap list</code>.</p>
<p>Windows, nơi có hai loại ứng dụng khác nhau:</p>
<pre><code class="language-powershell">$noi = 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall', 'HKLM:&#92;SOFTWARE&#92;WOW6432Node&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall', 'HKCU:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall'
Get-ChildItem $noi -ErrorAction SilentlyContinue | Where-Object { $_.GetValue('DisplayName') -match '^(Git|Node&#92;.js)$' } | ForEach-Object { '{0} | {1} | {2}' -f $_.GetValue('DisplayName'), $_.GetValue('DisplayVersion'), ($_.GetValue('UninstallString') -replace '&#92;{.*&#92;}', '{...}') }
Get-AppxPackage *WindowsCalculator* | Format-List Name, Version, SignatureKind      # ứng dụng từ Microsoft Store</code></pre>
<div class="out">Git | 2.40.1 | "C:&#92;Program Files&#92;Git&#92;unins000.exe"
Node.js | 24.19.0 | MsiExec.exe /I{...}

Name          : Microsoft.WindowsCalculator
Version       : 11.2607.0.0
SignatureKind : Store</div>
<p>Dòng đầu là ứng dụng kiểu cũ, tự khai báo trong registry, kèm <strong>lệnh gỡ</strong> của chính nó. Khối sau là ứng dụng từ Microsoft Store. Hỏi một nơi mà không thấy thì hỏi nơi kia.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhiều bài trên mạng chỉ dùng <code>Get-ItemProperty …&#92;Uninstall&#92;*</code>.</strong> Trên laptop soạn bài, lệnh đó <strong>chết giữa chừng</strong> với câu "Specified cast is not valid", vì một phần mềm đã ghi giá trị sai kiểu vào registry. Khối trên đọc từng mục bằng <code>GetValue</code> nên không vướng. Cũng đừng dùng lớp <code>Win32_Product</code>: mỗi lần hỏi, Windows đi kiểm lại từng bộ cài, rất chậm.</p></div>
<h3>Dữ liệu nằm ở đâu</h3>
<table><thead><tr><th>Hệ</th><th>Cấu hình và dữ liệu</th><th>Bộ nhớ đệm, xoá được</th></tr></thead><tbody>
<tr><td>Windows</td><td><code>%APPDATA%</code> (đi theo tài khoản), <code>%LOCALAPPDATA%</code> (chỉ máy này), <code>C:&#92;ProgramData</code> (mọi người)</td><td>thư mục <code>Cache</code> bên trong <code>%LOCALAPPDATA%</code></td></tr>
<tr><td>macOS</td><td><code>~/Library/Application Support</code>, <code>~/Library/Preferences</code>, <code>~/Library/Containers</code></td><td><code>~/Library/Caches</code></td></tr>
<tr><td>Linux</td><td><code>~/.config</code>, <code>~/.local/share</code>; Flatpak: <code>~/.var/app</code></td><td><code>~/.cache</code></td></tr>
</tbody></table>
<p>Mở nhanh: Windows bấm <code>Win</code> + <code>R</code>, gõ <code>%APPDATA%</code>. Mac: trong Finder bấm <code>Cmd</code> + <code>Shift</code> + <code>G</code>, dán đường dẫn. Tên thư mục thường là tên ứng dụng hoặc dòng <code>Identifier</code> ở khối trên. Đây là chỗ riêng tư: chỉ mở đúng thư mục của ứng dụng đang chữa.</p>
<h3>"Bấm vào mà không thấy gì"</h3>
<p>Biểu tượng không có chỗ để kêu. Dòng lệnh thì có. Mở ứng dụng <strong>từ dòng lệnh</strong> rồi đọc câu nó in ra. Đây là một ứng dụng nhỏ mình viết để tập, có tệp cấu hình bị hỏng:</p>
<pre><code class="language-bash">cat so-tay.js
node so-tay.js 2&gt;&amp;1 | grep -E '^SyntaxError|so-tay.js:3:' | head -2      # mở từ Terminal để thấy lời kêu
mv ~/.config/so-tay ~/.config/so-tay.cu                            # đổi tên, không xoá
node so-tay.js</code></pre>
<div class="out">const fs = require('fs'), os = require('os');
const t = os.homedir() + '/.config/so-tay/cau-hinh.json';
const c = fs.existsSync(t) ? JSON.parse(fs.readFileSync(t, 'utf8')) : { mau: 'mac dinh' };
console.log('So tay da mo, mau: ' + c.mau);
SyntaxError: Expected double-quoted property name in JSON at position 17 (line 2 column 1)
    at Object.&lt;anonymous&gt; (/Users/an/ung-dung/so-tay.js:3:35)
So tay da mo, mau: mac dinh</div>
<p>Đọc ba dòng đáp: lỗi ở JSON, tại dòng 3 của chương trình, là chỗ đọc <code>cau-hinh.json</code>. Đổi tên thư mục cấu hình thì ứng dụng mở được với màu mặc định. Vậy bệnh nằm ở cấu hình, và cài lại một trăm lần cũng không khỏi.</p>
<p><strong>Đổi tên thay vì xoá</strong> là thói quen đáng học nhất bài này. Đoán sai thì đổi tên lại như cũ. Đoán đúng thì vẫn còn bản cũ để lấy lại dữ liệu bên trong.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">macOS</span><span class="v"><code>/Applications/Ten.app/Contents/MacOS/Ten</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v">gõ tên chương trình; với Flatpak: <code>flatpak run …</code></span></div>
  <div class="kv"><span class="k">Windows</span><span class="v"><code>&amp; "C:&#92;Program Files&#92;Ten&#92;ten.exe"</code>; ứng dụng có cửa sổ thường không in gì, khi đó đọc sự kiện 1000 như <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a></span></div>
</div>
<h3>Thiếu thư viện (hay gặp trên Linux)</h3>
<pre><code class="language-bash">./ung-dung
ldd ./ung-dung | grep 'not found'                # thư viện nào thiếu</code></pre>
<div class="out">./ung-dung: error while loading shared libraries: libxinchao.so: cannot open shared object file: No such file or directory
	libxinchao.so =&gt; not found</div>
<p>Câu lỗi ghi rõ tên tệp thiếu. <code>ldd</code> liệt kê mọi thư viện mà chương trình cần. Cách chữa là tìm <strong>gói</strong> có tệp đó (<code>dnf provides '*/ten.so'</code>, <code>apt-file search ten.so</code>), không phải tải một tệp <code>.so</code> lẻ trên mạng. Trên Windows cũng vậy: lỗi "thiếu file .dll" thì cài gói Visual C++ Redistributable từ Microsoft, đừng tải <code>.dll</code> từ trang lạ. Trang đó là nơi phát tán mã độc quen thuộc.</p>
<p>Chỉ chạy <code>ldd</code> với chương trình bạn tin: tài liệu của nó cảnh báo rằng trong một số trường hợp nó có thể chạy cả chương trình.</p>
<h3>"macOS báo không mở được vì bị hỏng"</h3>
<pre><code class="language-bash">spctl -a -vv /Applications/Blender.app
codesign --verify --deep --verbose=2 /Applications/Blender.app 2&gt;&amp;1 | grep -m2 'file added' | sed 's#/Applications/.*/python#…/python#'</code></pre>
<div class="out">/Applications/Blender.app: a sealed resource is missing or invalid
file added: …/python3.13/site-packages/numpy/random/__pycache__/__init__.cpython-313.pyc
file added: …/python3.13/site-packages/numpy/random/__pycache__/_pickle.cpython-313.pyc</div>
<p>Nghe đáng sợ: "sealed resource is missing or invalid", con dấu không còn nguyên. Nhưng hỏi kỹ hơn thì thấy lý do: chính Blender, trong lúc chạy, đã tạo thêm tệp đệm <code>.pyc</code> <strong>vào trong</strong> gói của nó. Không ai tấn công gì.</p>
<table><thead><tr><th>Lý do con dấu hỏng</th><th>Dấu hiệu</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>Ứng dụng tự ghi thêm tệp vào mình</td><td>tệp thêm là <code>.pyc</code>, bộ đệm</td><td>bỏ qua, hoặc tải lại bản mới từ hãng</td></tr>
<tr><td>Tải về bị thiếu</td><td>mở lần đầu đã hỏng</td><td>tải lại từ trang chính thức</td></tr>
<tr><td>Bị sửa, bị bẻ khoá</td><td>tệp chính bị đổi, không rõ nguồn</td><td>xoá, tải từ hãng, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Bài 21.8</a></td></tr>
</tbody></table>
<div class="callout danger">
<p><strong>Trên mạng hay chỉ gõ <code>sudo xattr -cr</code> hoặc tắt Gatekeeper để "sửa lỗi bị hỏng".</strong> Đó là tháo chuông báo cháy vì nó kêu. Chỉ bỏ qua cảnh báo cho <strong>một</strong> ứng dụng mà bạn biết rõ nguồn, qua System Settings → Privacy &amp; Security → Open Anyway.</p>
</div>
<h3>Nó đang giữ cổng nào</h3>
<p>Một ứng dụng mở không được vì "port already in use", hoặc bạn muốn biết phần mềm nào đang nghe mạng. Hỏi theo cổng:</p>
<pre><code class="language-bash">lsof -nP -iTCP:8099 -sTCP:LISTEN | awk '{print $1, $2, $9}'      # ai đang giữ cổng 8099</code></pre>
<div class="out">COMMAND PID NAME
Python 62214 127.0.0.1:8099</div>
<pre><code class="language-bash">ss -ltnp 'sport = :8099' | awk 'NR&gt;1{print $4, $6}'</code></pre>
<div class="out">127.0.0.1:8099 users:(("python3",pid=2398124,fd=3))</div>
<pre><code class="language-powershell">Get-NetTCPConnection -LocalPort 8099 -State Listen | Select-Object LocalAddress, LocalPort, @{n='AiGiu';e={(Get-Process -Id $_.OwningProcess).Name}} | Format-Table</code></pre>
<div class="out">LocalAddress LocalPort AiGiu
------------ --------- -----
127.0.0.1         8099 node</div>
<p>Địa chỉ <code>127.0.0.1</code> là chỉ máy này gọi được. Thấy <code>0.0.0.0</code> hay <code>*</code> là <strong>mọi máy trong mạng</strong> gọi được: hỏi xem có cần vậy không. Cách dừng đúng tiến trình đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Bài 19.4</a>.</p>
<h3>Ứng dụng treo</h3>
<p>Trước khi buộc đóng, hỏi hai câu: có gì chưa lưu, và đã chờ đủ lâu chưa? Một ứng dụng đang ghi tệp lớn trông y hệt đang treo. Xem CPU và ổ đĩa như <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Bài 21.3</a>: còn đọc ghi là còn làm việc.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows</span><span class="v"><code>Ctrl</code> + <code>Shift</code> + <code>Esc</code>, chọn ứng dụng, End task; lệnh: <code>Stop-Process -Id …</code></span></div>
  <div class="kv"><span class="k">macOS</span><span class="v"><code>Cmd</code> + <code>Option</code> + <code>Esc</code>, Force Quit; lệnh: <code>kill …</code></span></div>
  <div class="kv"><span class="k">Linux</span><span class="v"><code>kill …</code> trước, <code>kill -9 …</code> chỉ khi lệnh đầu không có tác dụng</span></div>
</div>
<h3>Cập nhật và gỡ cho đúng đường</h3>
<p>Windows có <code>winget</code>:</p>
<pre><code class="language-powershell">winget list --id Git.Git --exact --accept-source-agreements --disable-interactivity
winget show --id Git.Git --exact --accept-source-agreements --disable-interactivity | Select-String '^(Found|Version|Publisher|Homepage|License):?'</code></pre>
<div class="out">Name Id      Version Available Source
-------------------------------------
Git  Git.Git 2.40.1  2.56.1.2  winget

Found Git [Git.Git]
Version: 2.56.1.2
Publisher: The Git Development Community
Publisher Url: https://gitforwindows.org/
Publisher Support Url: https://github.com/git-for-windows/git/issues
Homepage: https://gitforwindows.org/
License: GPL-2.0
License Url: https://github.com/git-for-windows/build-extra/blob/HEAD/LICENSE.txt</div>
<p>Bảng đầu đáng để ý: đang cài <strong>2.40.1</strong>, mới nhất là <strong>2.56.1.2</strong>. Phần mềm cũ vài năm là phần mềm thiếu nhiều bản vá bảo mật. <code>winget upgrade</code> liệt kê mọi thứ cũ; thêm tên mới bắt đầu cập nhật.</p>
<table><thead><tr><th>Việc</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Xem thứ có bản mới</td><td><code>winget upgrade</code></td><td><code>brew outdated</code>, App Store</td><td><code>dnf check-upgrade</code>, <code>apt list --upgradable</code></td></tr>
<tr><td>Cập nhật một thứ</td><td><code>winget upgrade --id Git.Git</code></td><td><code>brew upgrade ten</code></td><td><code>sudo dnf upgrade ten</code></td></tr>
<tr><td>Gỡ</td><td><code>winget uninstall --id …</code> hoặc Settings → Apps</td><td>kéo vào Trash; hoặc trình gỡ của hãng</td><td><code>sudo dnf remove ten</code></td></tr>
<tr><td>Phần để lại</td><td><code>%APPDATA%</code>, <code>%LOCALAPPDATA%</code></td><td><code>~/Library/Application Support</code></td><td><code>~/.config</code>, <code>~/.local/share</code></td></tr>
</tbody></table>
<p>Nguyên tắc: <strong>cài bằng đường nào thì cập nhật và gỡ bằng đường đó.</strong> Trộn hai đường sẽ có hai bản cùng tên, và máy chạy bản bạn không ngờ. Trên Linux, đọc danh sách "sẽ gỡ" trước khi bấm <code>y</code>: gỡ một gói nhỏ đôi khi kéo theo cả giao diện màn hình.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Ứng dụng không hỏng, tệp cài đặt cũ của nó bị lỗi. Mình đổi tên thư mục đó để nó tạo cái mới. Bài vẽ của bạn vẫn còn. Dùng ổn một tuần thì mình xoá thư mục cũ." Người nghe biết dữ liệu còn đó và việc có đường lùi.</p>
<h3>Khi nào dừng và nhờ người khác</h3>
<ul>
  <li>Phần mềm ngân hàng, chữ ký số, kế toán: gọi hỗ trợ của hãng. Đặt lại cấu hình có thể mất khoá.</li>
  <li>Phần mềm do công ty hay trường cài: hỏi IT.</li>
  <li>Chủ máy nhờ cài bản bẻ khoá: từ chối nhẹ nhàng, chỉ bản miễn phí thay thế. Bộ bẻ khoá yêu cầu tắt diệt virus là có lý do.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔍</span><div class="lz-nbody"><div class="lz-ntitle">Nó đọc tệp nào</div><div class="lz-nsub">Linux: <code>strace -f -e trace=openat ten</code>. Windows: Process Monitor (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">Bài 22.8</a>). Tìm dòng "không thấy" ngay trước lúc chết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧪</span><div class="lz-nbody"><div class="lz-ntitle">Thử bằng tài khoản mới</div><div class="lz-nsub">Chạy được ở tài khoản khác: lỗi ở cấu hình của tài khoản cũ. Không chạy được: lỗi ở ứng dụng hoặc máy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📌</span><div class="lz-nbody"><div class="lz-ntitle">Ghim phiên bản</div><div class="lz-nsub">Bản mới làm hỏng việc thì <code>winget pin</code>, <code>brew pin</code>, <code>dnf versionlock</code>. Ghi lại lý do và ngày xem lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle">Danh sách để dựng lại máy</div><div class="lz-nsub"><code>winget export</code>, <code>brew bundle dump</code>: cài lại máy trong một buổi thay vì một tuần.</div></div></div>
</div>
<p>Phần nâng cao chưa chạy khi soạn bài.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Ứng dụng cài lại vẫn lỗi. Em nghĩ gì?"<br><em>Mẫu:</em> "Gỡ ứng dụng không xoá cấu hình. Em mở từ dòng lệnh để đọc lỗi, đổi tên thư mục cấu hình rồi thử lại."<br><em>Đào sâu:</em> "Vì sao đổi tên mà không xoá?"</li>
  <li><strong>Trung bình:</strong> "Tìm xem gói nào cài tệp <code>/usr/bin/git</code>?"<br><em>Mẫu:</em> "<code>rpm -qf</code> trên Fedora, <code>dpkg -S</code> trên Debian. Không gói nào nhận thì có người cài tay."<br><em>Đào sâu:</em> "Có hai bản git thì máy chạy bản nào?"</li>
  <li><strong>Khó:</strong> "Sau một bản cập nhật, 5% máy không mở được phần mềm nội bộ."<br><em>Mẫu:</em> "Em tìm điểm chung của 5% đó: phiên bản hệ điều hành, cấu hình cũ, gói phụ thuộc. Lùi bản cho nhóm đó trước, rồi so một máy hỏng với một máy tốt."<br><em>Đào sâu:</em> "Lần sau làm sao để chỉ 1% bị?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Phiên bản</td><td><code>winget list --id …</code></td><td><code>mdls -name kMDItemVersion …</code></td><td><code>rpm -qi …</code> / <code>apt show …</code></td></tr>
<tr><td>Ai ký</td><td><code>Get-AuthenticodeSignature tep.exe</code></td><td><code>spctl -a -vv …</code></td><td>kho của bản phân phối tự kiểm chữ ký</td></tr>
<tr><td>Tệp thuộc gói nào</td><td>không có</td><td><code>pkgutil --file-info …</code></td><td><code>rpm -qf …</code> / <code>dpkg -S …</code></td></tr>
<tr><td>Ai giữ cổng</td><td><code>Get-NetTCPConnection -LocalPort …</code></td><td><code>lsof -nP -iTCP:…</code></td><td><code>ss -ltnp</code></td></tr>
<tr><td>Thư viện thiếu</td><td>sự kiện SideBySide, Application Error</td><td><code>otool -L …</code></td><td><code>ldd …</code></td></tr>
</tbody></table>
<p>Chưa chạy khi soạn bài: <code>apt show</code>, <code>dpkg -S</code>, <code>pkgutil</code>, <code>otool</code>, mọi lệnh cập nhật, gỡ và ghim. <code>Get-AuthenticodeSignature</code> chạy ở Bài 21.8.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn và một ứng dụng quen thuộc. Chỉ đọc, trừ bước 4 làm trên ứng dụng tập.</p>
<ol>
  <li>Chọn một ứng dụng. Tìm phiên bản, hãng ký, và nguồn bạn đã cài nó.</li>
  <li>Chỉ ra thư mục cấu hình và thư mục dữ liệu của nó. Nặng bao nhiêu?</li>
  <li>Mở nó từ dòng lệnh. Nó in ra gì?</li>
  <li>Viết một chương trình mười dòng có đọc tệp cấu hình. Làm hỏng tệp đó, đọc lỗi, chữa bằng cách đổi tên.</li>
  <li>Liệt kê ba phần mềm trên máy đang có bản mới. Cái nào cập nhật trước, vì sao?</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nói được với một người khác "dữ liệu của ứng dụng này nằm ở đây" và mở đúng chỗ.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Ứng dụng cài lại sạch vẫn văng. Nhìn vào đâu trước?<br>A. Độ phân giải màn hình<br>B. Thùng rác<br>C. Thư mục cấu hình của nó<br>D. Bộ cài, chắc lại bị hỏng tiếp</li>
  <li>Bạn nghi thư mục cấu hình. Cách thử an toàn nhất?<br>A. Đổi tên nó rồi mở ứng dụng<br>B. Xoá luôn, đằng nào ứng dụng cũng tạo mới<br>C. Mở ra sửa từng tệp<br>D. Chuyển ứng dụng sang ổ khác</li>
  <li>Chương trình Windows báo thiếu <code>xyz.dll</code>. Làm gì?<br>A. Tìm tên tệp trên mạng rồi tải kết quả đầu<br>B. Chép tệp từ máy bạn mình<br>C. Tắt diệt virus rồi thử lại<br>D. Cài gói thư viện từ chính hãng</li>
  <li><code>ss -ltnp</code> cho thấy một chương trình nghe ở <code>0.0.0.0:5000</code>. Nghĩa là gì?<br>A. Không ai gọi được nó<br>B. Máy khác trong mạng gọi được nó<br>C. Nó không chạy<br>D. Nó đã văng năm nghìn lần từ lúc bật máy</li>
  <li>macOS báo con dấu của ứng dụng bị hỏng. Tệp thêm vào toàn là <code>.pyc</code> trong Blender. Hiểu thế nào?<br>A. Máy nhiễm mã độc, phải xoá sạch<br>B. Tắt hẳn Gatekeeper<br>C. Bộ đệm Python do chính ứng dụng ghi<br>D. Ổ đĩa sắp hỏng</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Gói (package)</span><span class="v">phần mềm đóng sẵn kèm thông tin phiên bản và phụ thuộc</span></div>
  <div class="kv"><span class="k">Chữ ký số</span><span class="v">dấu của hãng, cho biết tệp chưa bị đổi từ lúc phát hành</span></div>
  <div class="kv"><span class="k">Notarized</span><span class="v">Apple đã quét tự động bản này trước khi phát hành</span></div>
  <div class="kv"><span class="k">Gatekeeper</span><span class="v">phần của macOS kiểm chữ ký trước khi cho chạy</span></div>
  <div class="kv"><span class="k">Thư viện dùng chung</span><span class="v">tệp mã nhiều chương trình cùng dùng: <code>.dll</code>, <code>.so</code>, <code>.dylib</code></span></div>
  <div class="kv"><span class="k">AppData</span><span class="v">thư mục Windows chứa cấu hình và dữ liệu của ứng dụng</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Cài lại chỉ thay phần chạy, không thay cấu hình còn sót từ trước.</li>
  <li><strong>A.</strong> Đổi tên cho cùng một phép thử như xoá, nhưng còn đường lùi.</li>
  <li><strong>D.</strong> Thư viện đi theo gói. Tải tệp DLL lẻ là đường quen thuộc để dính mã độc.</li>
  <li><strong>B.</strong> 0.0.0.0 là mọi địa chỉ của máy. 127.0.0.1 mới là chỉ máy này.</li>
  <li><strong>C.</strong> Hỏi tệp nào đổi rồi hãy lo. Nếu chính tệp chương trình bị đổi thì tải lại bản mới từ hãng.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ứng dụng có ba phần: phần chạy, cấu hình, dữ liệu. Cài lại chỉ thay phần đầu.</li>
  <li>Mở từ dòng lệnh để nghe nó kêu gì.</li>
  <li>Nghi cấu hình thì đổi tên thư mục, đừng xoá.</li>
  <li>Cài bằng đường nào thì cập nhật và gỡ bằng đường đó.</li>
  <li>Không tải tệp <code>.dll</code> lẻ, không tắt lớp bảo vệ để "sửa lỗi".</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">21.8, máy có gì lạ không</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/package-manager/winget/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: winget</span><span class="lc-sub">tìm, cài, cập nhật, xuất danh sách phần mềm</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102445" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: mở ứng dụng an toàn trên Mac</span><span class="lc-sub">Gatekeeper và nút Open Anyway</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/ldd.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">ldd(1)</span><span class="lc-sub">gồm cả phần cảnh báo an toàn</span></span>
</a>
</div>
`,
};
