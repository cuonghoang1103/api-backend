export default {
  title: "20.5 — cmd and Git Bash: read them, use them at the right time|||20.5 — cmd và Git Bash: đọc được, dùng đúng lúc",
  slug: "lnx-20-5-cmd-git-bash",
  type: 'LESSON',
  isFreePreview: true,
  description: "Đọc tệp .bat, hai bẫy của biến trong cmd, Git Bash tự đổi đường dẫn và giấu lỗi CRLF, vì sao script chạy ở đây lại hỏng trên máy chủ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.5 · Mastering Windows from the command line</span>
<h2>cmd and Git Bash: read them, use them at the right time</h2>
<p class="lead">You open an old Java project and find <code>mvnw.cmd</code>, <code>startup.bat</code>, <code>gradlew.bat</code>. A teammate sends you commands typed in Git Bash. You do not need to be an expert in either, but you should be able to read them, change a line, and know where they mislead people. This lesson covers exactly that.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Read a <code>.bat</code> file and say what it does, even when it fails.</li>
  <li>Avoid the traps of variables in <code>cmd</code>.</li>
  <li>Say what Git Bash is, what it is not, and why it changes your paths.</li>
  <li>Explain why a script that "works in Git Bash" breaks on the server.</li>
</ul>
</div>
<h3>The two side by side</h3>
<table><thead><tr><th></th><th><code>cmd</code></th><th>Git Bash</th></tr></thead><tbody>
<tr><td>What it is</td><td>the old Windows shell</td><td>bash and some Unix tools, compiled for Windows</td></tr>
<tr><td>Script files</td><td><code>.bat</code>, <code>.cmd</code></td><td><code>.sh</code></td></tr>
<tr><td>Paths</td><td><code>C:&#92;du-an</code></td><td><code>/c/du-an</code></td></tr>
<tr><td>Variables</td><td><code>%TEN%</code></td><td><code>$TEN</code></td></tr>
<tr><td>Use it to</td><td>run existing <code>.bat</code> files, follow old guides</td><td>type <code>git</code> and a few Unix commands quickly</td></tr>
<tr><td>Do not use it to</td><td>write new scripts</td><td>test scripts meant for a server</td></tr>
</tbody></table>
<p>For new scripts on Windows use PowerShell (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Lesson 20.4</a>). Scripts for Linux are written and tested in WSL2 (<a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>).</p>
<h3>Reading a .bat file</h3>
<p>The file <code>chay-app.bat</code> below has everything you will meet in most <code>.bat</code> files:</p>
<pre><code class="language-text">@echo off
setlocal
set PORT=%1
if "%PORT%"=="" set PORT=3000
echo Chay o cong %PORT%
node -e "process.exit(3)"
if errorlevel 1 (
  echo Hong, ma %ERRORLEVEL%
  exit /b %ERRORLEVEL%
)
echo Xong</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>@echo off</code></span><span class="v">do not print each command before running it</span></div>
  <div class="kv"><span class="k"><code>setlocal</code></span><span class="v">variables set in this file do not leak out</span></div>
  <div class="kv"><span class="k"><code>%1</code>, <code>%~dp0</code></span><span class="v">the first argument; the folder this file is in</span></div>
  <div class="kv"><span class="k"><code>if errorlevel 1</code></span><span class="v">if the exit code is <strong>1 or higher</strong>, not "equal to 1"</span></div>
  <div class="kv"><span class="k"><code>exit /b 3</code></span><span class="v">leave the file with code 3; without <code>/b</code> the window closes too</span></div>
  <div class="kv"><span class="k"><code>call khac.bat</code></span><span class="v">run another <code>.bat</code> file and then <strong>come back</strong></span></div>
  <div class="kv"><span class="k"><code>rem</code>, <code>::</code></span><span class="v">comments</span></div>
  <div class="kv"><span class="k"><code>&gt;nul 2&gt;&amp;1</code></span><span class="v">throw away all output, like <code>&gt;/dev/null 2&gt;&amp;1</code></span></div>
</div>
<p>Run it twice, once with an argument and once without:</p>
<pre><code class="language-text">@echo off
call chay-app.bat 8080
echo ma thoat: %ERRORLEVEL%
call chay-app.bat</code></pre>
<div class="out">Chay o cong 8080
Hong, ma 3
ma thoat: 3
Chay o cong 3000
Hong, ma 3</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling another <code>.bat</code> without <code>call</code>.</strong> Put <code>mvn clean</code> and then <code>echo Xong</code> in a <code>.bat</code> file and you will never see "Xong" (done). On Windows <code>mvn</code> is itself a <code>.cmd</code> file, and running such a file without <code>call</code> hands control over for good. Write <code>call mvn clean</code>. The same goes for <code>npm</code>. <code>git</code>, <code>java</code> and <code>node</code> are <code>.exe</code> files and do not need it.</p></div>
<h3>Variables in cmd: two places that mislead</h3>
<p>The first. Guess whether the first line prints 1 or 2:</p>
<pre><code class="language-text">@echo off
set x=1
if 1==1 (
  set x=2
  echo trong khoi: %x%
)
echo ngoai khoi: %x%</code></pre>
<div class="out">trong khoi: 1
ngoai khoi: 2</div>
<p><code>cmd</code> replaces <code>%x%</code> with its value <strong>when it reads the whole bracketed block</strong>, before the line <code>set x=2</code> runs. So inside the block you still see the old value. When a <code>.bat</code> changes a variable inside <code>if (…)</code> or <code>for (…)</code> and gives a strange result, suspect this first. The cure in an old file is <code>setlocal enabledelayedexpansion</code> and then <code>!x!</code>.</p>
<p>The second is spaces around the equals sign:</p>
<pre><code class="language-text">@echo off
set TEN = an
echo [%TEN%]
echo [%TEN %]
set "TEN=an"
echo [%TEN%]</code></pre>
<div class="out">[]
[ an]
[an]</div>
<p><code>set TEN = an</code> creates a variable whose name is <code>TEN</code> <strong>plus a space</strong>, and whose value also starts with a space. The variable <code>TEN</code> you wanted is empty. The safe form is <code>set "TEN=an"</code>, with quotes around name and value together.</p>
<p>One more difference: inside a <code>.bat</code> file an empty variable prints as nothing, as above. Typed straight into the window, <code>cmd</code> prints the text <code>%TEN%</code> back, percent signs included. Both mean the same thing: no such variable.</p>
<h3>A few cmd commands to recognise</h3>
<pre><code class="language-text">@echo off
cd /d %~dp0log
dir /b
type app.log | find /c "ERROR"
findstr /n "ERROR" app.log
where node</code></pre>
<div class="out">app.log
web.log
3
90:090 ERROR yeu cau so 90
180:180 ERROR yeu cau so 180
270:270 ERROR yeu cau so 270
C:&#92;Program Files&#92;nodejs&#92;node.exe</div>
<p><code>%~dp0log</code> is the <code>log</code> folder next to the <code>.bat</code> file. <code>find /c</code> counts matching lines, <code>findstr /n</code> prints line numbers, <code>where</code> finds a program. <code>cd /d</code> changes both the drive and the folder: type only <code>cd D:&#92;du-an</code> while on drive C and the prompt does not change, a very common question from beginners.</p>
<h3>What Git Bash is</h3>
<p>Git for Windows brings bash and some Unix tools along, because <code>git</code> itself needs them. Ask it a few questions:</p>
<pre><code class="language-bash">uname -s | cut -d- -f1
pwd
cygpath -w "$PWD"
which git node bash
command -v apt || echo "khong co apt"</code></pre>
<div class="out">MINGW64_NT
/c/Users/an/hoc-windows
C:&#92;Users&#92;an&#92;hoc-windows
/mingw64/bin/git
/c/Program Files/nodejs/node
/usr/bin/bash
khong co apt</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">You type</span><span class="lz-v">familiar bash commands: <code>ls</code>, <code>grep</code>, <code>sed</code>, <code>find</code></span></div>
  <div class="lz-layer"><span class="lz-k">bash 5.2</span><span class="lz-v">compiled for Windows, understands paths like <code>/c/Users</code></span></div>
  <div class="lz-layer"><span class="lz-k">Windows programs</span><span class="lz-v"><code>node</code>, <code>java</code>, <code>mvn</code> are still the Windows versions you installed</span></div>
  <div class="lz-layer"><span class="lz-k">The Windows kernel</span><span class="lz-v">no Linux kernel, no <code>apt</code>, no <code>systemctl</code></span></div>
</div>
<p>On the test machine <code>rsync</code> and <code>make</code> were missing too. <code>cygpath</code> translates between the two path styles: <code>cygpath -w</code> gives the Windows form, <code>cygpath -u</code> the Unix form.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Git Bash changes your paths by itself.</strong> You pass <code>/api/don-hang</code> to a Windows program, and Git Bash thinks it is a file path and translates it for you:</p>
<pre><code class="language-bash">node -p 'process.argv[1]' /api/don-hang
MSYS_NO_PATHCONV=1 node -p 'process.argv[1]' /api/don-hang</code></pre>
<div class="out">C:/Program Files/Git/api/don-hang
/api/don-hang</div>
<p>The first line is what Node really received. It hurts most with Docker: <code>docker run -w /app</code> becomes <code>C:/Program Files/Git/app</code>. Put <code>MSYS_NO_PATHCONV=1</code> in front of the command, or start with two slashes: <code>//app</code> is left alone, and Linux reads <code>//app</code> as <code>/app</code>.</p></div>
<h3>Works here, breaks on the server</h3>
<p>This is the main reason not to test server scripts in Git Bash. A file with Windows line endings (<code>&#92;r&#92;n</code>), run in Git Bash:</p>
<pre><code class="language-bash">printf '#!/bin/bash&#92;nTEN=an&#92;r&#92;necho "[$TEN]"&#92;r&#92;n' &gt; crlf.sh
bash crlf.sh | od -c | head -3</code></pre>
<div class="out">0000000   [   a   n   ]  &#92;n
0000005</div>
<p>It looks perfect. The same file on a Mac, and Linux behaves the same:</p>
<pre><code class="language-bash">printf '#!/bin/bash&#92;nTEN=an&#92;r&#92;necho "[$TEN]"&#92;r&#92;n' &gt; crlf.sh
bash crlf.sh | od -c | head -3</code></pre>
<div class="out">0000000    [   a   n  &#92;r   ]  &#92;r  &#92;n                                    
0000007</div>
<p>The <code>&#92;r</code> sticks to the value of the variable. The bash inside Git Bash <strong>ignores</strong> <code>&#92;r</code> when it reads a script; the bash on a server does not. So Git Bash hides exactly the error you need to see. The lasting cure, <code>.gitattributes</code>, is in Lesson 20.6.</p>
<p>The permission to run is imitated as well:</p>
<pre><code class="language-bash">printf 'echo xin chao&#92;n' &gt; a.sh
chmod 755 a.sh; stat -c '%A %n' a.sh
printf '#!/bin/bash&#92;necho xin chao&#92;n' &gt; b.sh
stat -c '%A %n' b.sh</code></pre>
<div class="out">-rw-r--r-- a.sh
-rwxr-xr-x b.sh</div>
<p><code>chmod 755</code> has no effect on <code>a.sh</code>. And <code>b.sh</code>, which nobody changed, shows <code>x</code> only because its first line starts with <code>#!</code>. To carry the permission to a server, record it in git: <code>git update-index --chmod=+x b.sh</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Write</span><span class="lz-d">VS Code, LF line endings</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Test</span><span class="lz-d">WSL2 or a container, not Git Bash</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Record the permission</span><span class="lz-d"><code>git update-index --chmod=+x</code></span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">CI</span><span class="lz-d">runs on Linux and catches what is left</span></div>
</div>
<h3>Calling one from the other</h3>
<table><thead><tr><th>You are in</th><th>You want to run</th><th>Type</th></tr></thead><tbody>
<tr><td>PowerShell</td><td>a <code>cmd</code> command</td><td><code>cmd /c "dir /b"</code></td></tr>
<tr><td>PowerShell</td><td>a <code>.bat</code> file</td><td><code>.&#92;chay-app.bat 8080</code></td></tr>
<tr><td><code>cmd</code></td><td>a PowerShell script</td><td><code>powershell -NoProfile -File .&#92;x.ps1</code></td></tr>
<tr><td>Git Bash</td><td>a <code>cmd</code> command</td><td><code>cmd //c "dir /b"</code>, two slashes because of the path trap</td></tr>
</tbody></table>
<p>Variables set in an inner shell do not come back to the outer one. So a <code>.bat</code> file whose job is to "set up the environment" only works when called from <code>cmd</code> itself; called from PowerShell, its variables vanish as soon as it ends.</p>
<h3>What companies do</h3>
<ul>
  <li>Old <code>.bat</code> files that work are left alone and changed only when needed. Rewriting them in PowerShell needs someone to test every branch again.</li>
  <li>Projects carry two launchers: <code>mvnw</code> for Linux and Mac, <code>mvnw.cmd</code> for Windows. Both are in git.</li>
  <li>Instructions say which shell each block is for.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Is Git Bash Linux?"<br><em>Sample:</em> "No. It is bash and some tools compiled for Windows. There is no Linux kernel and no <code>apt</code>. For real Linux I use WSL2 or a container."<br><em>Follow-up:</em> "Do you use Git Bash at all, and for what?"</li>
  <li><strong>Intermediate:</strong> "A <code>.bat</code> file calls <code>npm install</code> and stops; the lines after it never run. Why?"<br><em>Sample:</em> "On Windows <code>npm</code> is a <code>.cmd</code> file. Without <code>call</code> control does not return. I add <code>call</code>."<br><em>Follow-up:</em> "How do you stop correctly when <code>npm install</code> fails?"</li>
  <li><strong>Hard:</strong> "<code>docker run -v /du-lieu:/data</code> works on a Mac and gives a strange error in Git Bash."<br><em>Sample:</em> "Git Bash turns arguments that look like Unix paths into Windows paths. I switch that off for this command with <code>MSYS_NO_PATHCONV=1</code>, or run it in WSL2."<br><em>Follow-up:</em> "How would you prove that this is the cause?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>In <code>cmd</code></th><th>In Git Bash</th></tr></thead><tbody>
<tr><td>Where am I</td><td><code>cd</code></td><td><code>pwd</code></td></tr>
<tr><td>File names only</td><td><code>dir /b</code></td><td><code>ls</code></td></tr>
<tr><td>To read a file</td><td><code>type app.log</code></td><td><code>cat app.log</code></td></tr>
<tr><td>To find text with line numbers</td><td><code>findstr /n "ERROR" app.log</code></td><td><code>grep -n ERROR app.log</code></td></tr>
<tr><td>Where a program is</td><td><code>where git</code></td><td><code>type -a git</code></td></tr>
<tr><td>The last exit code</td><td><code>echo %ERRORLEVEL%</code></td><td><code>echo $?</code></td></tr>
<tr><td>The other path style</td><td>not available</td><td><code>cygpath -w "$PWD"</code></td></tr>
<tr><td>To open this folder</td><td><code>explorer .</code></td><td><code>explorer .</code></td></tr>
</tbody></table>
<p>All of these were run for real except the <code>explorer</code> row, because it opens a window.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Work in <code>hoc-windows</code>. You need Node and Git for Windows.</p>
<ol>
  <li>Save <code>chay-app.bat</code> and run it in <code>cmd</code>, then change <code>process.exit(3)</code> to <code>process.exit(0)</code>. What is the exit code of the file each time?</li>
  <li>Write a <code>.bat</code> file with the line <code>npm --version</code> followed by <code>echo Xong</code>. Run it. Add <code>call</code>. Run it again.</li>
  <li>In Git Bash, type the Node command from the path trap with a path of your own. Fix it with <code>MSYS_NO_PATHCONV=1</code>, then with <code>//</code>.</li>
  <li>Create <code>crlf.sh</code> as in the lesson. Run it in Git Bash, then in WSL2 or on a Mac. Use <code>od -c</code> to point at the <code>&#92;r</code>.</li>
  <li>Open a <code>.bat</code> or <code>.cmd</code> file from a real project (<code>mvnw.cmd</code>, for example). Find <code>%~dp0</code>, <code>setlocal</code>, <code>exit /b</code> and say what each does.</li>
</ol>
<p><strong>You pass when:</strong> you can explain steps 2 and 4 to someone else without opening this lesson.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>A <code>.bat</code> file has two lines: <code>npm install</code> and <code>echo Done</code>. "Done" never appears although the install works. Why?<br>A. <code>echo</code> is switched off for the whole file after an install<br>B. npm is a <code>.cmd</code> file and was run without <code>call</code><br>C. <code>npm install</code> closes the window by itself as soon as it finishes<br>D. The file must be run as administrator</li>
  <li>In a <code>.bat</code> file, after <code>set PORT = 3000</code>, what does <code>echo %PORT%</code> show?<br>A. 3000<br>B. <code> 3000</code>, with a space in front<br>C. An error saying that spaces are not allowed around the equals sign<br>D. No value: the name got a space</li>
  <li>In Git Bash, <code>docker run -w /app …</code> fails with a path starting <code>C:/Program Files/Git/</code>. What fixes it?<br>A. Put <code>MSYS_NO_PATHCONV=1</code> in front of the command<br>B. Reinstall Git in a folder without spaces<br>C. Write the path with backslashes: <code>&#92;app</code><br>D. Create the folder <code>C:&#92;Program Files&#92;Git&#92;app</code></li>
  <li>Your script runs in Git Bash, but on Ubuntu a file name ends in <code>&#92;r</code>. What does this tell you about testing?<br>A. Ubuntu needs an extra package to read Windows files<br>B. The script should be saved with a <code>.bat</code> ending<br>C. Git Bash hides CRLF problems, so test in WSL2 or a container<br>D. The file was damaged by the network while being copied to the server</li>
  <li>Which job is still a good fit for Git Bash?<br>A. Installing a server package with <code>apt</code><br>B. Quick <code>git</code> and <code>grep</code> work on a Windows machine without WSL2<br>C. Testing a systemd service before deployment<br>D. Managing Windows services and the Event Log</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Batch file</span><span class="v">a <code>.bat</code> or <code>.cmd</code> file, run by <code>cmd</code></span></div>
  <div class="kv"><span class="k"><code>ERRORLEVEL</code></span><span class="v">the exit code of the last command in <code>cmd</code></span></div>
  <div class="kv"><span class="k"><code>call</code></span><span class="v">run another batch file and come back</span></div>
  <div class="kv"><span class="k">Delayed expansion</span><span class="v">read the variable at run time, written <code>!x!</code></span></div>
  <div class="kv"><span class="k">MSYS2, MINGW64</span><span class="v">the base Git Bash is built on</span></div>
  <div class="kv"><span class="k">Path conversion</span><span class="v">Git Bash turning <code>/c/…</code> into <code>C:&#92;…</code> when it calls a Windows program</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Running one batch file from another without <code>call</code> hands over control and never comes back.</li>
  <li><strong>D.</strong> The space before = becomes part of the name. Write <code>set "PORT=3000"</code>.</li>
  <li><strong>A.</strong> Git Bash translated an argument that looked like a Unix path. The variable turns that off for one command; <code>//app</code> also works.</li>
  <li><strong>C.</strong> The bash inside Git Bash ignores <code>&#92;r</code> in scripts. The one on the server keeps it as part of the text.</li>
  <li><strong>B.</strong> <code>apt</code> and systemd need a real Linux; Windows services belong to PowerShell.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li><code>cmd</code>: read it, change small things. Do not write new scripts in it.</li>
  <li>In a <code>.bat</code>: <code>call</code> for other <code>.cmd</code> files, <code>set "NAME=value"</code>, and remember that <code>%x%</code> inside brackets is the old value.</li>
  <li>Git Bash is bash on Windows, not Linux.</li>
  <li>It changes paths that start with <code>/</code>, ignores <code>&#92;r</code>, and imitates the permission to run.</li>
  <li>So scripts for a server must be tested in WSL2 or a container.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">20.6, real projects on Windows</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Microsoft: cmd</span><span class="lc-sub">every option, including delayed expansion</span></span>
</a>
<a class="link-card" href="https://gitforwindows.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Git for Windows</span><span class="lc-sub">the official home of the installer that contains Git Bash</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/console/definitions" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: console, shell, terminal</span><span class="lc-sub">short definitions of each word</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.5 · Làm chủ Windows bằng dòng lệnh</span>
<h2>cmd và Git Bash: đọc được, dùng đúng lúc</h2>
<p class="lead">Bạn mở một dự án Java cũ và thấy <code>mvnw.cmd</code>, <code>startup.bat</code>, <code>gradlew.bat</code>. Đồng đội gửi lệnh gõ trong Git Bash. Bạn không cần giỏi hai thứ này, nhưng cần đọc hiểu, sửa được một dòng, và biết những chỗ chúng đánh lừa người dùng. Bài này gom đúng phần đó.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Đọc một tệp <code>.bat</code> và nói nó làm gì, kể cả khi nó hỏng.</li>
  <li>Tránh ba cái bẫy của biến trong <code>cmd</code>.</li>
  <li>Biết Git Bash là gì, không phải là gì, và vì sao nó đổi đường dẫn của bạn.</li>
  <li>Giải thích vì sao script "chạy được trong Git Bash" lại hỏng trên máy chủ.</li>
</ul>
</div>
<h3>Nhìn hai thứ cạnh nhau</h3>
<table><thead><tr><th></th><th><code>cmd</code></th><th>Git Bash</th></tr></thead><tbody>
<tr><td>Là gì</td><td>shell cũ của Windows</td><td>bash cùng vài công cụ Unix, biên dịch cho Windows</td></tr>
<tr><td>Tệp chạy</td><td><code>.bat</code>, <code>.cmd</code></td><td><code>.sh</code></td></tr>
<tr><td>Đường dẫn</td><td><code>C:&#92;du-an</code></td><td><code>/c/du-an</code></td></tr>
<tr><td>Biến</td><td><code>%TEN%</code></td><td><code>$TEN</code></td></tr>
<tr><td>Khi nào dùng</td><td>chạy tệp <code>.bat</code> có sẵn, làm theo tài liệu cũ</td><td>gõ <code>git</code>, vài lệnh Unix nhanh</td></tr>
<tr><td>Đừng dùng để</td><td>viết script mới</td><td>thử script sẽ chạy trên máy chủ</td></tr>
</tbody></table>
<p>Viết script mới cho Windows thì dùng PowerShell (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Bài 20.4</a>). Script cho Linux thì viết và thử trong WSL2 (<a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>).</p>
<h3>Đọc một tệp .bat</h3>
<p>Tệp <code>chay-app.bat</code> dưới đây có đủ những thứ bạn sẽ gặp trong hầu hết tệp <code>.bat</code>:</p>
<pre><code class="language-text">@echo off
setlocal
set PORT=%1
if "%PORT%"=="" set PORT=3000
echo Chay o cong %PORT%
node -e "process.exit(3)"
if errorlevel 1 (
  echo Hong, ma %ERRORLEVEL%
  exit /b %ERRORLEVEL%
)
echo Xong</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>@echo off</code></span><span class="v">đừng in lại từng lệnh trước khi chạy</span></div>
  <div class="kv"><span class="k"><code>setlocal</code></span><span class="v">biến đặt trong tệp này không rò ra ngoài</span></div>
  <div class="kv"><span class="k"><code>%1</code>, <code>%~dp0</code></span><span class="v">tham số thứ nhất; thư mục chứa chính tệp này</span></div>
  <div class="kv"><span class="k"><code>if errorlevel 1</code></span><span class="v">nếu mã thoát <strong>từ 1 trở lên</strong>, không phải "bằng 1"</span></div>
  <div class="kv"><span class="k"><code>exit /b 3</code></span><span class="v">thoát khỏi tệp với mã 3; thiếu <code>/b</code> thì đóng luôn cửa sổ</span></div>
  <div class="kv"><span class="k"><code>call khac.bat</code></span><span class="v">gọi tệp <code>.bat</code> khác rồi <strong>quay lại</strong></span></div>
  <div class="kv"><span class="k"><code>rem</code>, <code>::</code></span><span class="v">ghi chú</span></div>
  <div class="kv"><span class="k"><code>&gt;nul 2&gt;&amp;1</code></span><span class="v">bỏ hết output, như <code>&gt;/dev/null 2&gt;&amp;1</code></span></div>
</div>
<p>Gọi nó hai lần, một lần có tham số và một lần không:</p>
<pre><code class="language-text">@echo off
call chay-app.bat 8080
echo ma thoat: %ERRORLEVEL%
call chay-app.bat</code></pre>
<div class="out">Chay o cong 8080
Hong, ma 3
ma thoat: 3
Chay o cong 3000
Hong, ma 3</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>.bat</code> khác mà quên <code>call</code>.</strong> Viết <code>mvn clean</code> rồi <code>echo Xong</code> trong một tệp <code>.bat</code>, bạn sẽ không bao giờ thấy "Xong". Trên Windows <code>mvn</code> cũng là tệp <code>.cmd</code>, và gọi tệp như vậy mà không có <code>call</code> thì quyền chạy chuyển hẳn sang nó, không quay lại. Viết <code>call mvn clean</code>. <code>npm</code> cũng vậy. <code>git</code>, <code>java</code>, <code>node</code> là <code>.exe</code> nên không cần.</p></div>
<h3>Biến trong cmd: hai chỗ đánh lừa</h3>
<p>Chỗ thứ nhất. Đoán xem dòng đầu in ra 1 hay 2:</p>
<pre><code class="language-text">@echo off
set x=1
if 1==1 (
  set x=2
  echo trong khoi: %x%
)
echo ngoai khoi: %x%</code></pre>
<div class="out">trong khoi: 1
ngoai khoi: 2</div>
<p><code>cmd</code> thay <code>%x%</code> bằng giá trị <strong>ngay lúc đọc cả khối trong ngoặc</strong>, trước khi dòng <code>set x=2</code> chạy. Vì vậy trong khối vẫn thấy giá trị cũ. Khi đọc <code>.bat</code> có biến đổi trong <code>if (…)</code> hay <code>for (…)</code> mà ra kết quả lạ, đây là nghi phạm số một. Cách chữa trong tệp cũ là <code>setlocal enabledelayedexpansion</code> rồi viết <code>!x!</code>.</p>
<p>Chỗ thứ hai là dấu cách quanh dấu bằng:</p>
<pre><code class="language-text">@echo off
set TEN = an
echo [%TEN%]
echo [%TEN %]
set "TEN=an"
echo [%TEN%]</code></pre>
<div class="out">[]
[ an]
[an]</div>
<p><code>set TEN = an</code> tạo ra biến tên là <code>TEN</code> <strong>kèm dấu cách</strong>, với giá trị cũng có dấu cách ở đầu. Biến <code>TEN</code> bạn cần thì rỗng. Dạng an toàn là <code>set "TEN=an"</code>, nháy bọc cả tên lẫn giá trị.</p>
<p>Thêm một khác biệt: trong tệp <code>.bat</code>, biến không có thì in ra trống như ở trên. Còn gõ thẳng trong cửa sổ, <code>cmd</code> in lại nguyên chữ <code>%TEN%</code>, kèm cả dấu phần trăm. Hai kiểu cùng một nghĩa: không có biến nào tên như vậy.</p>
<h3>Vài lệnh cmd nên nhận ra</h3>
<pre><code class="language-text">@echo off
cd /d %~dp0log
dir /b
type app.log | find /c "ERROR"
findstr /n "ERROR" app.log
where node</code></pre>
<div class="out">app.log
web.log
3
90:090 ERROR yeu cau so 90
180:180 ERROR yeu cau so 180
270:270 ERROR yeu cau so 270
C:&#92;Program Files&#92;nodejs&#92;node.exe</div>
<p><code>%~dp0log</code> là thư mục <code>log</code> nằm cạnh tệp <code>.bat</code>. <code>find /c</code> đếm dòng khớp, <code>findstr /n</code> in kèm số dòng, <code>where</code> tìm chương trình. <code>cd /d</code> là để đổi cả ổ đĩa lẫn thư mục: chỉ gõ <code>cd D:&#92;du-an</code> khi đang ở ổ C thì dấu nhắc không đổi, và đó là câu hỏi rất hay gặp của người mới.</p>
<h3>Git Bash là gì</h3>
<p>Git for Windows mang theo bash và một số công cụ Unix, vì chính <code>git</code> cần chúng. Hỏi nó vài câu:</p>
<pre><code class="language-bash">uname -s | cut -d- -f1
pwd
cygpath -w "$PWD"
which git node bash
command -v apt || echo "khong co apt"</code></pre>
<div class="out">MINGW64_NT
/c/Users/an/hoc-windows
C:&#92;Users&#92;an&#92;hoc-windows
/mingw64/bin/git
/c/Program Files/nodejs/node
/usr/bin/bash
khong co apt</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bạn gõ</span><span class="lz-v">lệnh bash quen thuộc: <code>ls</code>, <code>grep</code>, <code>sed</code>, <code>find</code></span></div>
  <div class="lz-layer"><span class="lz-k">bash 5.2</span><span class="lz-v">biên dịch cho Windows, hiểu đường dẫn kiểu <code>/c/Users</code></span></div>
  <div class="lz-layer"><span class="lz-k">Chương trình Windows</span><span class="lz-v"><code>node</code>, <code>java</code>, <code>mvn</code> vẫn là bản Windows bạn đã cài</span></div>
  <div class="lz-layer"><span class="lz-k">Nhân Windows</span><span class="lz-v">không có nhân Linux, không <code>apt</code>, không <code>systemctl</code></span></div>
</div>
<p>Trên máy thử, <code>rsync</code> và <code>make</code> cũng không có sẵn. <code>cygpath</code> đổi qua lại hai kiểu đường dẫn: <code>cygpath -w</code> ra kiểu Windows, <code>cygpath -u</code> ra kiểu Unix.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Git Bash tự đổi đường dẫn của bạn.</strong> Bạn truyền <code>/api/don-hang</code> cho một chương trình Windows, Git Bash tưởng đó là đường dẫn tệp và dịch hộ:</p>
<pre><code class="language-bash">node -p 'process.argv[1]' /api/don-hang
MSYS_NO_PATHCONV=1 node -p 'process.argv[1]' /api/don-hang</code></pre>
<div class="out">C:/Program Files/Git/api/don-hang
/api/don-hang</div>
<p>Dòng đầu là chuỗi thật mà Node nhận được. Lỗi này hay gặp nhất với Docker: <code>docker run -w /app</code> bị thành <code>C:/Program Files/Git/app</code>. Đặt <code>MSYS_NO_PATHCONV=1</code> trước lệnh, hoặc viết hai dấu gạch ở đầu: <code>//app</code> được để nguyên, và Linux hiểu <code>//app</code> như <code>/app</code>.</p></div>
<h3>Script chạy được ở đây, hỏng trên máy chủ</h3>
<p>Đây là lý do quan trọng nhất để không thử script máy chủ trong Git Bash. Một tệp có xuống dòng kiểu Windows (<code>&#92;r&#92;n</code>), chạy trong Git Bash:</p>
<pre><code class="language-bash">printf '#!/bin/bash&#92;nTEN=an&#92;r&#92;necho "[$TEN]"&#92;r&#92;n' &gt; crlf.sh
bash crlf.sh | od -c | head -3</code></pre>
<div class="out">0000000   [   a   n   ]  &#92;n
0000005</div>
<p>Trông hoàn hảo. Cùng tệp đó trên Mac, và trên Linux cũng vậy:</p>
<pre><code class="language-bash">printf '#!/bin/bash&#92;nTEN=an&#92;r&#92;necho "[$TEN]"&#92;r&#92;n' &gt; crlf.sh
bash crlf.sh | od -c | head -3</code></pre>
<div class="out">0000000    [   a   n  &#92;r   ]  &#92;r  &#92;n                                    
0000007</div>
<p>Ký tự <code>&#92;r</code> dính vào giá trị của biến. Bản bash của Git Bash <strong>bỏ qua</strong> <code>&#92;r</code> khi đọc script, còn bash trên máy chủ thì không. Nên Git Bash giấu đúng cái lỗi bạn cần thấy. Cách chữa tận gốc bằng <code>.gitattributes</code> có ở Bài 20.6.</p>
<p>Quyền chạy cũng là giả lập:</p>
<pre><code class="language-bash">printf 'echo xin chao&#92;n' &gt; a.sh
chmod 755 a.sh; stat -c '%A %n' a.sh
printf '#!/bin/bash&#92;necho xin chao&#92;n' &gt; b.sh
stat -c '%A %n' b.sh</code></pre>
<div class="out">-rw-r--r-- a.sh
-rwxr-xr-x b.sh</div>
<p><code>chmod 755</code> không có tác dụng với <code>a.sh</code>. Còn <code>b.sh</code> không ai <code>chmod</code> mà vẫn hiện <code>x</code>, chỉ vì dòng đầu là <code>#!</code>. Muốn quyền chạy đi theo tệp lên máy chủ, ghi thẳng vào git: <code>git update-index --chmod=+x b.sh</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Viết</span><span class="lz-d">VS Code, xuống dòng LF</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thử</span><span class="lz-d">WSL2 hoặc container, không phải Git Bash</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ghi quyền</span><span class="lz-d"><code>git update-index --chmod=+x</code></span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">CI</span><span class="lz-d">chạy trên Linux, bắt nốt phần còn sót</span></div>
</div>
<h3>Gọi lẫn nhau</h3>
<table><thead><tr><th>Đang ở</th><th>Muốn chạy</th><th>Gõ</th></tr></thead><tbody>
<tr><td>PowerShell</td><td>một lệnh của <code>cmd</code></td><td><code>cmd /c "dir /b"</code></td></tr>
<tr><td>PowerShell</td><td>một tệp <code>.bat</code></td><td><code>.&#92;chay-app.bat 8080</code></td></tr>
<tr><td><code>cmd</code></td><td>một script PowerShell</td><td><code>powershell -NoProfile -File .&#92;x.ps1</code></td></tr>
<tr><td>Git Bash</td><td>một lệnh của <code>cmd</code></td><td><code>cmd //c "dir /b"</code>, hai dấu gạch vì bẫy đổi đường dẫn</td></tr>
</tbody></table>
<p>Biến đặt trong shell con không quay về shell cha. Vì vậy tệp <code>.bat</code> có nhiệm vụ "đặt môi trường" chỉ có tác dụng khi gọi từ chính <code>cmd</code>; gọi từ PowerShell thì các biến đó mất ngay khi nó chạy xong.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Tệp <code>.bat</code> cũ đang chạy tốt thì để yên, chỉ sửa khi có việc. Viết lại sang PowerShell cần có người thử lại từng nhánh.</li>
  <li>Dự án có hai bản chạy: <code>mvnw</code> cho Linux và Mac, <code>mvnw.cmd</code> cho Windows. Cả hai đều đưa lên git.</li>
  <li>Khi viết hướng dẫn, ghi rõ khối lệnh dành cho shell nào.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Git Bash có phải Linux không?"<br><em>Mẫu:</em> "Không. Đó là bash và vài công cụ biên dịch cho Windows. Không có nhân Linux, không cài gói bằng <code>apt</code>. Muốn Linux thật thì dùng WSL2 hoặc container."<br><em>Đào sâu:</em> "Vậy em có dùng Git Bash không, vào việc gì?"</li>
  <li><strong>Trung bình:</strong> "Một tệp <code>.bat</code> gọi <code>npm install</code> rồi dừng, các dòng sau không chạy. Vì sao?"<br><em>Mẫu:</em> "<code>npm</code> trên Windows là tệp <code>.cmd</code>. Gọi mà không có <code>call</code> thì không quay lại. Em thêm <code>call</code>."<br><em>Đào sâu:</em> "Làm sao để dừng đúng khi <code>npm install</code> lỗi?"</li>
  <li><strong>Khó:</strong> "Lệnh <code>docker run -v /du-lieu:/data</code> chạy ổn trên Mac mà báo lỗi lạ trong Git Bash."<br><em>Mẫu:</em> "Git Bash đổi đối số trông giống đường dẫn Unix sang đường dẫn Windows. Em tắt bằng <code>MSYS_NO_PATHCONV=1</code> cho lệnh đó, hoặc chạy trong WSL2."<br><em>Đào sâu:</em> "Làm sao em chứng minh đúng là lỗi đó?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Trong <code>cmd</code></th><th>Trong Git Bash</th></tr></thead><tbody>
<tr><td>Biết đang ở đâu</td><td><code>cd</code></td><td><code>pwd</code></td></tr>
<tr><td>Liệt kê tệp, chỉ tên</td><td><code>dir /b</code></td><td><code>ls</code></td></tr>
<tr><td>Đọc tệp</td><td><code>type app.log</code></td><td><code>cat app.log</code></td></tr>
<tr><td>Tìm chữ, có số dòng</td><td><code>findstr /n "ERROR" app.log</code></td><td><code>grep -n ERROR app.log</code></td></tr>
<tr><td>Chương trình nằm đâu</td><td><code>where git</code></td><td><code>type -a git</code></td></tr>
<tr><td>Mã thoát vừa rồi</td><td><code>echo %ERRORLEVEL%</code></td><td><code>echo $?</code></td></tr>
<tr><td>Đổi kiểu đường dẫn</td><td>không có</td><td><code>cygpath -w "$PWD"</code></td></tr>
<tr><td>Mở thư mục này</td><td><code>explorer .</code></td><td><code>explorer .</code></td></tr>
</tbody></table>
<p>Đã chạy thật tất cả, trừ dòng <code>explorer</code>, vì nó mở cửa sổ.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Làm trong <code>hoc-windows</code>. Cần Node và Git for Windows.</p>
<ol>
  <li>Lưu <code>chay-app.bat</code>, chạy trong <code>cmd</code>, rồi đổi <code>process.exit(3)</code> thành <code>process.exit(0)</code>. Mã thoát của tệp là gì trong mỗi lần?</li>
  <li>Viết tệp <code>.bat</code> có dòng <code>npm --version</code> rồi <code>echo Xong</code>. Chạy. Thêm <code>call</code>. Chạy lại.</li>
  <li>Trong Git Bash, gõ lệnh Node ở phần bẫy với đường dẫn của bạn. Sửa bằng <code>MSYS_NO_PATHCONV=1</code>, rồi bằng <code>//</code>.</li>
  <li>Tạo <code>crlf.sh</code> như trong bài, chạy ở Git Bash, rồi ở WSL2 hoặc Mac. Dùng <code>od -c</code> để chỉ ra <code>&#92;r</code>.</li>
  <li>Mở một tệp <code>.bat</code> trong dự án thật (<code>mvnw.cmd</code> chẳng hạn). Tìm <code>%~dp0</code>, <code>setlocal</code>, <code>exit /b</code> và nói mỗi cái làm gì.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn giải thích được bước 2 và bước 4 cho người khác mà không mở lại bài.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Tệp <code>.bat</code> có hai dòng: <code>npm install</code> và <code>echo Xong</code>. Cài thành công mà không bao giờ thấy "Xong". Vì sao?<br>A. <code>echo</code> bị tắt cho cả tệp sau khi cài<br>B. npm là tệp <code>.cmd</code> và được chạy mà không có <code>call</code><br>C. <code>npm install</code> tự đóng cửa sổ ngay khi chạy xong, nên không kịp thấy<br>D. Phải chạy tệp bằng quyền quản trị</li>
  <li>Trong một tệp <code>.bat</code>, sau <code>set PORT = 3000</code>, lệnh <code>echo %PORT%</code> cho thấy gì?<br>A. 3000<br>B. <code> 3000</code>, có dấu cách ở đầu<br>C. Lỗi báo rằng không được có dấu cách quanh dấu bằng<br>D. Không có giá trị: tên biến bị dính dấu cách</li>
  <li>Trong Git Bash, <code>docker run -w /app …</code> hỏng với đường dẫn bắt đầu bằng <code>C:/Program Files/Git/</code>. Sửa thế nào?<br>A. Đặt <code>MSYS_NO_PATHCONV=1</code> trước lệnh<br>B. Cài lại Git vào thư mục không có dấu cách<br>C. Viết đường dẫn bằng gạch chéo ngược: <code>&#92;app</code><br>D. Tạo thư mục <code>C:&#92;Program Files&#92;Git&#92;app</code></li>
  <li>Script chạy trong Git Bash, nhưng trên Ubuntu tên tệp lại có <code>&#92;r</code> ở cuối. Điều này nói gì về việc thử nghiệm?<br>A. Ubuntu cần thêm một gói để đọc tệp Windows<br>B. Nên lưu script với đuôi <code>.bat</code><br>C. Git Bash giấu lỗi CRLF, nên thử trong WSL2 hoặc container<br>D. Tệp bị hỏng do đường truyền trong lúc chép lên máy chủ</li>
  <li>Việc nào vẫn hợp với Git Bash?<br>A. Cài gói máy chủ bằng <code>apt</code><br>B. Gõ nhanh <code>git</code> và <code>grep</code> trên máy Windows chưa có WSL2<br>C. Thử một dịch vụ systemd trước khi deploy<br>D. Quản lý dịch vụ và Event Log của Windows</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Batch file</span><span class="v">tệp <code>.bat</code> hoặc <code>.cmd</code>, chạy bằng <code>cmd</code></span></div>
  <div class="kv"><span class="k"><code>ERRORLEVEL</code></span><span class="v">mã thoát của lệnh vừa chạy trong <code>cmd</code></span></div>
  <div class="kv"><span class="k"><code>call</code></span><span class="v">gọi tệp batch khác rồi quay lại</span></div>
  <div class="kv"><span class="k">Delayed expansion</span><span class="v">đọc biến lúc chạy, viết <code>!x!</code></span></div>
  <div class="kv"><span class="k">MSYS2, MINGW64</span><span class="v">nền mà Git Bash dựa vào</span></div>
  <div class="kv"><span class="k">Path conversion</span><span class="v">Git Bash tự dịch <code>/c/…</code> sang <code>C:&#92;…</code> khi gọi chương trình Windows</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Gọi tệp batch này từ tệp batch kia mà không có <code>call</code> thì quyền chạy chuyển hẳn đi, không quay lại.</li>
  <li><strong>D.</strong> Dấu cách trước dấu = thành một phần của tên. Viết <code>set "PORT=3000"</code>.</li>
  <li><strong>A.</strong> Git Bash đã dịch một đối số trông giống đường dẫn Unix. Biến này tắt việc đó cho một lệnh; <code>//app</code> cũng được.</li>
  <li><strong>C.</strong> Bash trong Git Bash bỏ qua <code>&#92;r</code> trong script. Bash trên máy chủ giữ nó như một phần của chữ.</li>
  <li><strong>B.</strong> <code>apt</code> và systemd cần Linux thật; dịch vụ Windows là việc của PowerShell.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>cmd</code>: đọc hiểu, sửa nhỏ. Không viết mới.</li>
  <li>Trong <code>.bat</code>: <code>call</code> khi gọi tệp <code>.cmd</code> khác, <code>set "TEN=giá trị"</code>, và nhớ rằng <code>%x%</code> trong ngoặc là giá trị cũ.</li>
  <li>Git Bash là bash trên Windows, không phải Linux.</li>
  <li>Nó đổi đường dẫn bắt đầu bằng <code>/</code>, bỏ qua <code>&#92;r</code>, và giả lập quyền chạy.</li>
  <li>Vì vậy script cho máy chủ phải thử trong WSL2 hoặc container.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">20.6, làm dự án thật trên Windows</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Microsoft: cmd</span><span class="lc-sub">mọi tuỳ chọn, và delayed expansion</span></span>
</a>
<a class="link-card" href="https://gitforwindows.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Git for Windows</span><span class="lc-sub">trang chính thức của bộ cài có Git Bash</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/console/definitions" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: console, shell, terminal</span><span class="lc-sub">định nghĩa gọn của từng từ</span></span>
</a>
</div>
`,
};
