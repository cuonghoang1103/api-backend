export default {
  title: "20.6 — Real projects on Windows: Java, Node, Git, and when to use WSL2|||20.6 — Làm dự án thật trên Windows: Java, Node, Git, và khi nào dùng WSL2",
  slug: "lnx-20-6-du-an-tren-windows",
  type: 'LESSON',
  isFreePreview: true,
  description: "JAVA_HOME và PATH, script npm chạy được trên ba hệ điều hành, .gitattributes, chữ Việt thành dấu hỏi, chọn chạy thẳng trên Windows hay WSL2.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.6 · Mastering Windows from the command line</span>
<h2>Real projects on Windows: Java, Node, Git, and when to use WSL2</h2>
<p class="lead">The README says "just run <code>npm install</code>, then <code>npm start</code>". On your teammate's Mac that is true. On your Windows machine it says <code>'PORT' is not recognized</code>, Maven picks the wrong Java, and accented letters print as question marks. Each of these errors has a name, a cause, and a fix you make once for the whole team.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Check in one minute whether a machine has the right tools and versions.</li>
  <li>Change Java for a single window, and know how Maven chooses its Java.</li>
  <li>Write <code>npm</code> scripts that run on all three systems.</li>
  <li>Stop line-ending errors with one file in the project.</li>
  <li>Decide which project runs directly on Windows and which belongs in WSL2.</li>
</ul>
</div>
<h3>The first minute on a Windows machine</h3>
<pre><code class="language-powershell">java -version 2&gt;&amp;1 | Select-Object -First 1 | ForEach-Object { "$_" }
mvn -version | Select-Object -First 1
node --version
git --version</code></pre>
<div class="out">openjdk version "21.0.12.1" 2026-08-18 LTS
Apache Maven 3.9.9 (8e8579a9e76f7d015ee5ec7bfcdc97d260186937)
v24.19.0
git version 2.40.1.windows.1</div>
<p>These four lines belong in every bug report you send. Missing tools are installed with <code>winget</code>, the package installer that comes with Windows 11: <code>winget search temurin</code> to look, <code>winget install …</code> to install. Installing each tool is covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-0-1-cai-dat">Spring Boot 0.1</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-0-3-cai-dat">Node 0.3</a> and <a href="/courses/git/learn?lessonSlug=git-kd-1-kiem-tra-cai-dat">Git</a>, so it is not repeated here.</p>
<h3>Java and Maven choose Java in two different ways</h3>
<p>Many people get stuck here: <code>java -version</code> shows one version while Maven compiles with another.</p>
<pre><code class="language-powershell">java -version 2&gt;&amp;1 | Select-Object -First 1 | ForEach-Object { "$_" }
mvn -version | Select-String 'Java version'
$env:JAVA_HOME = 'C:&#92;Program Files&#92;Java&#92;jdk-17'      # this window only
java -version 2&gt;&amp;1 | Select-Object -First 1 | ForEach-Object { "$_" }
mvn -version | Select-String 'Java version'</code></pre>
<div class="out">openjdk version "21.0.12.1" 2026-08-18 LTS

Java version: 21.0.12.1, vendor: Eclipse Adoptium, runtime: C:&#92;Program Files&#92;Eclipse Adoptium&#92;jdk-21.0.12.101-hotspot

openjdk version "21.0.12.1" 2026-08-18 LTS

Java version: 17.0.12, vendor: Oracle Corporation, runtime: C:&#92;Program Files&#92;Java&#92;jdk-17</div>
<p>Four lines, two pairs, before and after changing <code>JAVA_HOME</code>. <code>java</code> did not change; Maven did:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k"><code>java</code></span><span class="lz-t">looks in <code>PATH</code></span><span class="lz-d">the first line of <code>where.exe java</code></span></div>
  <div class="lz-step"><span class="lz-k"><code>mvn</code></span><span class="lz-t">looks at <code>JAVA_HOME</code></span><span class="lz-d">ignores <code>PATH</code> if this variable has a value</span></div>
  <div class="lz-step"><span class="lz-k">IDE</span><span class="lz-t">follows its own settings</span><span class="lz-d">Project SDK, possibly a third version</span></div>
</div>
<p>Setting <code>$env:JAVA_HOME</code> as above affects only the window that is open, which is just what you need when two projects use two versions of Java. Close the window and everything is as before.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>JAVA_HOME</code> pointing at the <code>bin</code> folder.</strong> The right value is the folder that <strong>contains</strong> <code>bin</code>, for example <code>C:&#92;Program Files&#92;Java&#92;jdk-17</code>. Point it at <code>…&#92;bin</code> and Maven answers <code>JAVA_HOME environment variable is not defined correctly</code>. The project's own <code>./mvnw.cmd</code> fixes the version of Maven, but Java still follows <code>JAVA_HOME</code>.</p></div>
<h3>Node: an npm script written for a Mac breaks on Windows</h3>
<p>A very common <code>package.json</code>, called in two ways:</p>
<pre><code class="language-powershell">New-Item -ItemType Directory -Force web | Out-Null; Set-Location web
'{ "name": "web", "scripts": { "start": "PORT=4000 node -p process.env.PORT" } }' | Set-Content package.json
npm run start
npm.cmd run start</code></pre>
<div class="out">npm : File C:&#92;Program Files&#92;nodejs&#92;npm.ps1 cannot be loaded. The file C:&#92;Program Files&#92;nodejs&#92;npm.ps1 is not digitally
signed. You cannot run this script on the current system. For more information about running scripts and setting
execution policy, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
At line:1 char:1
+ npm run start
+ ~~~
    + CategoryInfo          : SecurityError: (:) [], PSSecurityException
    + FullyQualifiedErrorId : UnauthorizedAccess

&gt; start
&gt; PORT=4000 node -p process.env.PORT

'PORT' is not recognized as an internal or external command,
operable program or batch file.</div>
<p>Two different errors. Read each one:</p>
<ul>
  <li><strong>The first</strong> is about PowerShell: <code>npm</code> points to <code>npm.ps1</code>, a script, and this machine's policy blocks it. Call <code>npm.cmd</code> to go another way, or adjust the policy as in <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Lesson 20.4</a>.</li>
  <li><strong>The second</strong> is about the project: on Windows, <code>npm</code> runs scripts with <code>cmd</code>, even when you typed the command in PowerShell. And <code>PORT=4000 command</code> is bash syntax that <code>cmd</code> does not understand.</li>
</ul>
<p>Do not change it to <code>set PORT=4000&amp;&amp; …</code>, because then it breaks on the Mac. Move the value out of the script:</p>
<pre><code class="language-powershell">'PORT=4000' | Set-Content .env -Encoding Ascii
'{ "name": "web", "scripts": { "start": "node --env-file=.env -p process.env.PORT" } }' | Set-Content package.json
npm.cmd run start</code></pre>
<div class="out">&gt; start
&gt; node --env-file=.env -p process.env.PORT

4000</div>
<p><code>--env-file</code> is built in since Node 20.6 and works the same on every system. Remember to put <code>.env</code> in <code>.gitignore</code> and to leave a <code>.env.example</code>, as in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Lesson 19.4</a>.</p>
<table><thead><tr><th>In an npm script</th><th>Breaks on Windows because</th><th>Write instead</th></tr></thead><tbody>
<tr><td><code>PORT=4000 node app.js</code></td><td>bash syntax</td><td><code>node --env-file=.env app.js</code></td></tr>
<tr><td><code>rm -rf dist</code></td><td><code>cmd</code> has no <code>rm</code></td><td><code>node -e "fs.rmSync('dist',{recursive:true,force:true})"</code></td></tr>
<tr><td><code>cp -r a b</code></td><td><code>cmd</code> has no <code>cp</code></td><td><code>node -e "fs.cpSync('a','b',{recursive:true})"</code></td></tr>
<tr><td><code>'src/**/*.js'</code></td><td><code>cmd</code> does not understand single quotes</td><td><code>&#92;"src/**/*.js&#92;"</code></td></tr>
<tr><td><code>a &amp;&amp; b</code></td><td>it does not break</td><td>leave it</td></tr>
</tbody></table>
<h3>Environment variables and ports for a trial run</h3>
<p>Start a server on its own port, call it, then stop exactly that one:</p>
<pre><code class="language-powershell">'require("http").createServer((q, r) =&gt; r.end("ok")).listen(process.env.PORT, "127.0.0.1")' | Set-Content app.js
$env:PORT = '21611'
$sv = Start-Process node app.js -WindowStyle Hidden -PassThru; Start-Sleep 2
Invoke-RestMethod http://127.0.0.1:21611/
Get-NetTCPConnection -LocalPort 21611 -State Listen | Format-Table LocalAddress, LocalPort
Stop-Process -Id $sv.Id</code></pre>
<div class="out">ok

LocalAddress LocalPort
------------ ---------
127.0.0.1        21611</div>
<p>The <code>127.0.0.1</code> in the code is deliberate: the server accepts connections only from this machine. Leave it out and Node listens on every address, and Windows shows a firewall box asking for permission. For a dev server you do not need to allow it, unless you want to open the page from a phone on the same network. If the port is taken, follow the five steps of <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Lesson 20.3</a>.</p>
<h3>Git on Windows: line endings</h3>
<p>When installed, Git for Windows usually sets an option for the whole machine:</p>
<pre><code class="language-powershell">git config --show-origin --get core.autocrlf
git config --show-origin --get core.longpaths</code></pre>
<div class="out">file:C:/Program Files/Git/etc/gitconfig	true</div>
<p><code>true</code> means: store files with LF, but turn them into CRLF on checkout. Watch it happen to a script, and the one line of configuration that cures it:</p>
<pre><code class="language-powershell">git init -q kho; Set-Location kho
[IO.File]::WriteAllText("$PWD&#92;chay.sh", "#a new file with LF line endings
git add chay.sh; git commit -qm 'them chay.sh'
Remove-Item chay.sh; git checkout -q -- chay.sh                         # get it back from git, as a clone would
git ls-files --eol
'*.sh text eol=lf' | Set-Content .gitattributes -Encoding Ascii
Remove-Item chay.sh; git checkout -q -- chay.sh
git ls-files --eol chay.sh</code></pre>
<div class="out">warning: in the working copy of 'chay.sh', LF will be replaced by CRLF the next time Git touches it
i/lf    w/crlf  attr/                 	chay.sh
i/lf    w/lf    attr/text eol=lf      	chay.sh</div>
<p>Read the <code>w/</code> column (the file on disk). First it is <code>w/crlf</code>: copy this script to a server or a container and it breaks. With <code>.gitattributes</code>, the same file becomes <code>w/lf</code>. This file lives <strong>in the project</strong>, so the whole team is protected and nobody has to configure a machine. A full version for a project is in <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git 14.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the whole file shows as "changed" although you edited one line.</strong> Your editor just changed the line endings of the entire file. Look again with <code>git diff --ignore-space-at-eol</code>: if that is almost empty, this is the cause. Save the file with LF (bottom right of VS Code, click <code>CRLF</code>) and do not commit the noise.</p></div>
<h3>Accented letters print as question marks</h3>
<p>A small Java program prints a Vietnamese sentence, run twice:</p>
<pre><code class="language-powershell">@'
public class Chao {
  public static void main(String[] a) {
    System.out.println("Xin ch&#92;u00e0o, ti&#92;u1ebfng Vi&#92;u1ec7t");
    System.out.println(System.getProperty("stdout.encoding"));
  }
}
'@ | Set-Content Chao.java -Encoding Ascii
(java Chao.java) -join "&#96;n"
(java '-Dstdout.encoding=UTF-8' Chao.java) -join "&#96;n"</code></pre>
<div class="out">Xin ch�o, ti?ng Vi?t
Cp1252
Xin chào, tiếng Việt
UTF-8</div>
<p>Java chooses its output encoding from Windows, and the old Windows code page has no such letters. The source is right, the data is right, only the way out is wrong. When the output goes to a file or a pipe, set <code>-Dstdout.encoding=UTF-8</code>. For a window, type <code>chcp 65001</code> first so the window understands UTF-8 too.</p>
<h3>Directly on Windows or inside WSL2</h3>
<table><thead><tr><th>Project</th><th>Best place</th><th>Because</th></tr></thead><tbody>
<tr><td>Java, Spring Boot, only a JDK and Maven</td><td>Windows, with your usual IDE</td><td>Java behaves the same and the tools are complete</td></tr>
<tr><td>Node, React with nothing specific to Linux</td><td>Windows is fine</td><td>remember the npm scripts above</td></tr>
<tr><td>Has Docker, <code>.sh</code> scripts, or is deployed to Linux</td><td>WSL2</td><td>like the server, fewer surprises</td></tr>
<tr><td>Software that exists only for Windows (WPF, SQL Server Management Studio)</td><td>Windows</td><td>there is no other choice</td></tr>
</tbody></table>
<p>One rule decides speed, explained in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>: <strong>source code lives on the same side as the tools that run it.</strong> With Linux tools, keep it in <code>~</code> of Ubuntu. With Windows tools, keep it in <code>C:&#92;Users&#92;an</code>. The bridge <code>/mnt/c</code> works but is slow, and a Node project with tens of thousands of small files feels it at once.</p>
<p>How slow? Do not take anyone's word for it, this lesson included. Measure. The script below makes 3000 small files, does six common jobs three times each, and cleans up after itself:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># does each job 3 times and prints all 3 numbers (seconds). Usage: bash do-toc-do.sh FOLDER</span>
set -euo pipefail
export LC_ALL=C; TIMEFORMAT=%R
goc=$(mktemp -d "$1/do-toc-do.XXXXXX")
trap 'rm -rf -- "$goc"' EXIT
declare -A so
do_gio() { local ten=$1 t; shift; t=$( { time "$@" &lt; /dev/null &gt; /dev/null 2&gt;&amp;1; } 2&gt;&amp;1 ); so[$ten]+="  $t"; }

<span class="tok-comment"># 3000 small files in 60 folders, packed into one .tar</span>
mau=$(mktemp -d "$HOME/mau.XXXXXX"); trap 'rm -rf -- "$goc" "$mau"' EXIT
for d in {1..60}; do mkdir "$mau/d$d"; for f in {1..50}; do
  printf 'export const so = %s;&#92;n%0900d&#92;n' "$f" "$d" &gt; "$mau/d$d/f$f.js"; done; done
tar -cf "$mau.tar" -C "$mau" . ; mv "$mau.tar" "$mau/kho.tar"

for lan in 1 2 3; do
  mkdir "$goc/x"
  do_gio 'bung 3000 tep (tar)' tar -xf "$mau/kho.tar" -C "$goc/x"
  git -C "$goc/x" init -q
  do_gio 'git add .'           git -C "$goc/x" add .
  do_gio 'git status'          git -C "$goc/x" status
  do_gio 'grep -r'             grep -r 'so = 49;' "$goc/x" --include='*.js'
  do_gio 'xoa het (rm -rf)'     rm -rf "$goc/x"
  do_gio 'ghi 1 tep 512 MB'    dd if=/dev/zero of="$goc/to" bs=1M count=512 conv=fsync
  rm "$goc/to"
done
echo "$(df --output=fstype "$goc" | tail -1)  $1"
for ten in 'bung 3000 tep (tar)' 'git add .' 'git status' 'grep -r' 'xoa het (rm -rf)' 'ghi 1 tep 512 MB'; do
  printf '%-22s%s&#92;n' "$ten" "&#36;{so[$ten]}"; done</code></pre>
<p>Run in Ubuntu on WSL2, once with <code>~</code> and once with <code>/mnt/c/Users/an/hoc-windows</code>:</p>
<div class="out">ext4  /home/an
bung 3000 tep (tar)     0.098  0.096  0.090
git add .               0.496  0.463  0.472
git status              0.010  0.011  0.011
grep -r                 0.022  0.021  0.022
xoa het (rm -rf)        0.089  0.087  0.089
ghi 1 tep 512 MB        0.579  0.354  0.619

9p  /mnt/c/Users/an/hoc-windows
bung 3000 tep (tar)     8.234  7.888  8.181
git add .               40.262  41.211  40.792
git status              1.215  1.201  1.182
grep -r                 7.810  7.304  7.156
xoa het (rm -rf)        7.902  7.518  7.771
ghi 1 tep 512 MB        4.294  4.260  4.209</div>
<p>Read the middle number of each row, next to the same job done by the <strong>Windows</strong> <code>git</code> and <code>tar</code> on that same C drive:</p>
<table><thead><tr><th>Job with 3000 small files</th><th>Ubuntu, code in <code>~</code></th><th>Ubuntu, code in <code>/mnt/c</code></th><th>Windows tools, code on <code>C:&#92;</code></th></tr></thead><tbody>
<tr><td>Unpack a <code>.tar</code></td><td>0.1 s</td><td>8.2 s</td><td>1.4 s</td></tr>
<tr><td><code>git add .</code></td><td>0.5 s</td><td>41 s</td><td>5.1 s</td></tr>
<tr><td><code>git status</code></td><td>0.01 s</td><td>1.2 s</td><td>0.05 s</td></tr>
<tr><td><code>grep -r</code> over the project</td><td>0.02 s</td><td>7.3 s</td><td>not measured</td></tr>
<tr><td>Write one 512 MB file</td><td>0.6 s</td><td>4.3 s</td><td>not measured</td></tr>
</tbody></table>
<ul>
  <li><strong>Many small files</strong> suffer most: about 85 times slower when unpacking or running <code>git add</code>, over 300 times for <code>grep -r</code>. Every open, look and close is a trip across the bridge. One large file is only about 7 times slower.</li>
  <li>The disk is not the main culprit. On the same C drive, Windows tools are about 6 to 23 times faster than going through <code>/mnt/c</code>.</li>
  <li>This was one laptop, with the data still in memory, and the share taken by antivirus software was not separated. Your numbers will differ; compare the two columns with each other, not with my machine. <code>npm install</code> was not measured, because that Ubuntu had no Node.</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧭</span><div class="lz-nbody"><div class="lz-ntitle">One side per project</div><div class="lz-nsub">Do not run <code>npm install</code> on Windows and then use the same folder from Ubuntu: some packages contain parts compiled for one system.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧰</span><div class="lz-nbody"><div class="lz-ntitle">Open it properly</div><div class="lz-nsub">For a project in WSL2, type <code>code .</code> from Ubuntu. VS Code connects to the Linux side by itself.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🐳</span><div class="lz-nbody"><div class="lz-ntitle">Docker</div><div class="lz-nsub">Docker Desktop runs on WSL2. Call <code>docker</code> from Ubuntu, and keep mounted folders in <code>~</code> as well.</div></div></div>
</div>
<h3>When a path is too long</h3>
<p>Many Windows programs still limit a path to about 260 characters. Nested <code>node_modules</code> reach that easily. Keep projects somewhere short, such as <code>C:&#92;Users&#92;an&#92;du-an</code>, not four folders deep. For Git, <code>git config --global core.longpaths true</code> lets Git handle long paths.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — keeping a project in a folder synced by OneDrive.</strong> On many machines Desktop and Documents are synced automatically. <code>node_modules</code> has thousands of files that keep changing, so the machine slows down, files are locked halfway, and "file in use" errors come and go. Keep code in a folder that is not synced, and use git as your backup.</p></div>
<h3>What companies do</h3>
<ul>
  <li>The README has a section for Windows, naming the shell and the versions.</li>
  <li>Versions are fixed in the project: <code>mvnw</code> and <code>java.version</code> for Java, <code>engines</code> or <code>.nvmrc</code> for Node.</li>
  <li>CI runs on Linux; projects with Windows users add a run on <code>windows-latest</code>.</li>
  <li><code>.gitattributes</code>, <code>.editorconfig</code> and <code>.env.example</code> are there from the first commit.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "<code>java -version</code> says 21 but Maven reports 17. Why?"<br><em>Sample:</em> "<code>java</code> follows PATH, Maven follows <code>JAVA_HOME</code>. I look at <code>mvn -version</code> and <code>$env:JAVA_HOME</code> and make them agree."<br><em>Follow-up:</em> "What if two projects need two versions of Java?"</li>
  <li><strong>Intermediate:</strong> "An npm script works on a Mac and fails on Windows. What do you check?"<br><em>Sample:</em> "npm on Windows runs scripts with <code>cmd</code>, so I look for bash syntax: a variable at the start of the line, <code>rm</code>, <code>cp</code>, single quotes. I replace them with Node code or <code>--env-file</code>."<br><em>Follow-up:</em> "How do you stop this error from coming back?"</li>
  <li><strong>Hard:</strong> "Installing packages for a Node project in WSL2 takes five minutes; on the next machine it takes half a minute."<br><em>Sample:</em> "I suspect the code is in <code>/mnt/c</code>, where every file crosses between two systems. I check with <code>pwd</code>, copy the project to <code>~</code> and measure again."<br><em>Follow-up:</em> "What else could it be, and how would you measure it?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type in PowerShell</th></tr></thead><tbody>
<tr><td>To check the four tools</td><td><code>java -version; mvn -version; node --version; git --version</code></td></tr>
<tr><td>To look for a package</td><td><code>winget search temurin</code></td></tr>
<tr><td>Another Java for this window</td><td><code>$env:JAVA_HOME = 'C:&#92;Program Files&#92;Java&#92;jdk-17'</code></td></tr>
<tr><td>Every Java on the machine</td><td><code>where.exe java</code></td></tr>
<tr><td>npm when scripts are blocked</td><td><code>npm.cmd run start</code></td></tr>
<tr><td>The line endings of each file</td><td><code>git ls-files --eol</code></td></tr>
<tr><td>Where a git setting comes from</td><td><code>git config --show-origin --get core.autocrlf</code></td></tr>
<tr><td>To delete a build folder, dry run first</td><td><code>Remove-Item target -Recurse -Force -WhatIf</code></td></tr>
</tbody></table>
<p>Only the <code>winget</code> row was not run while writing this lesson, because it needs the network. The others were run for real.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Work in <code>hoc-windows</code>. Install nothing, no administrator rights.</p>
<ol>
  <li>Type the four version commands and save the result in <code>may-toi.txt</code>, ready to paste when you ask for help.</li>
  <li>Compare <code>java -version</code> with <code>mvn -version</code>. If the machine has two JDKs, change <code>JAVA_HOME</code> in this window and see which line changes.</li>
  <li>Create a <code>web</code> folder with the Mac-style <code>package.json</code> from the lesson. Make it fail, read the error, then fix it with <code>--env-file</code>.</li>
  <li>Create a test git repository, add <code>chay.sh</code>, and look at <code>git ls-files --eol</code> before and after <code>.gitattributes</code>.</li>
  <li>Take a project of your own: does it belong on Windows or in WSL2? Answer from the table above, in one sentence.</li>
</ol>
<p><strong>You pass when:</strong> you can hand your team a <code>package.json</code> and a <code>.gitattributes</code> that work on Windows, Mac and Linux.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>You set <code>$env:JAVA_HOME</code> to JDK 17. <code>java -version</code> still says 21. What will Maven use?<br>A. 21, because <code>java</code> comes first in PATH<br>B. 17, because it reads JAVA_HOME<br>C. Neither, until the computer restarts<br>D. The newest version found on the disk</li>
  <li>Why does <code>"start": "PORT=4000 node app.js"</code> fail even when you call it from PowerShell 7?<br>A. PowerShell 7 does not support environment variables<br>B. Port 4000 is reserved by Windows<br>C. The file <code>package.json</code> needs CRLF line endings<br>D. On Windows npm runs its scripts with cmd</li>
  <li>A new teammate clones the repository on Windows and <code>deploy.sh</code> breaks on the server. Which fix protects everyone?<br>A. Commit <code>.gitattributes</code> with <code>*.sh text eol=lf</code><br>B. Ask everyone to set <code>core.autocrlf</code> by hand<br>C. Open the script in Notepad and save it again<br>D. Rename it to <code>deploy.bat</code> for Windows users</li>
  <li>Java prints <code>ti?ng Vi?t</code> on Windows. Where is the problem?<br>A. In the source file, which lost its accents<br>B. In the font of the window<br>C. In the encoding used for the output<br>D. In the JDK, which must be reinstalled with a language pack</li>
  <li>You run Docker and Node inside Ubuntu (WSL2). Where should the source code live?<br>A. In <code>C:&#92;Users&#92;an</code>, opened through <code>/mnt/c</code><br>B. On a second drive, <code>D:</code>, to spread the load<br>C. In both places, copied by a script before each run<br>D. In the home folder of Ubuntu, <code>~</code></li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>JAVA_HOME</code></span><span class="v">the JDK folder used by Maven and many tools</span></div>
  <div class="kv"><span class="k"><code>winget</code></span><span class="v">the package installer of Windows</span></div>
  <div class="kv"><span class="k"><code>--env-file</code></span><span class="v">the Node option that reads a <code>.env</code> file</span></div>
  <div class="kv"><span class="k"><code>core.autocrlf</code></span><span class="v">the Git option that converts line endings per machine</span></div>
  <div class="kv"><span class="k"><code>.gitattributes</code></span><span class="v">line-ending rules that travel with the project</span></div>
  <div class="kv"><span class="k"><code>chcp 65001</code></span><span class="v">makes the window understand UTF-8</span></div>
  <div class="kv"><span class="k"><code>/mnt/c</code></span><span class="v">drive C seen from inside WSL2</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> The two tools choose Java in different ways. <code>mvn -version</code> shows which one Maven has picked.</li>
  <li><strong>D.</strong> The shell you type in only starts npm. npm then hands the script to cmd, which reads <code>PORT=4000</code> as a program name.</li>
  <li><strong>A.</strong> The rule travels with the project, so it does not depend on anyone remembering a setting.</li>
  <li><strong>C.</strong> The old Windows code page has no such letters, so they become <code>?</code>. A wrong font would show boxes. Setting <code>stdout.encoding</code> to UTF-8 fixes the output.</li>
  <li><strong>D.</strong> Keep code on the same side as the tools. Every file read through <code>/mnt/c</code> crosses between two systems.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li><code>java</code> follows PATH, Maven follows <code>JAVA_HOME</code>. Always look at both.</li>
  <li>On Windows <code>npm</code> runs scripts with <code>cmd</code>. Avoid syntax that only bash knows.</li>
  <li><code>.gitattributes</code> in the project cures line endings for the whole team.</li>
  <li>Letters turning into question marks come from the way out, not from the source.</li>
  <li>Each project picks one side, and code lives on the same side as its tools.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-7-lab-chan-doan-windows">20.7, the troubleshooting lab</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/wsl/filesystems" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Microsoft: working across file systems</span><span class="lc-sub">why code should live on the same side as the tools</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Microsoft: file names and path length</span><span class="lc-sub">the 260-character limit and how to go beyond it</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/cli.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js: command-line options</span><span class="lc-sub">see <code>--env-file</code> and the rest</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.6 · Làm chủ Windows bằng dòng lệnh</span>
<h2>Làm dự án thật trên Windows: Java, Node, Git, và khi nào dùng WSL2</h2>
<p class="lead">README ghi "chỉ cần <code>npm install</code> rồi <code>npm start</code>". Trên Mac của bạn cùng nhóm thì đúng. Trên máy Windows của bạn, nó báo <code>'PORT' is not recognized</code>, Maven lại dùng nhầm Java, và chữ Việt in ra thành dấu hỏi. Đây đều là lỗi có tên, có nguyên nhân, và sửa được một lần cho cả nhóm.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Kiểm trong một phút xem máy đã đủ công cụ và đúng phiên bản chưa.</li>
  <li>Đổi Java cho riêng một cửa sổ, và biết Maven chọn Java theo đâu.</li>
  <li>Viết script <code>npm</code> chạy được trên cả ba hệ điều hành.</li>
  <li>Chặn lỗi xuống dòng bằng một tệp trong dự án.</li>
  <li>Quyết định dự án nào chạy thẳng trên Windows, dự án nào đặt trong WSL2.</li>
</ul>
</div>
<h3>Phút đầu tiên trên một máy Windows</h3>
<pre><code class="language-powershell">java -version 2&gt;&amp;1 | Select-Object -First 1 | ForEach-Object { "$_" }
mvn -version | Select-Object -First 1
node --version
git --version</code></pre>
<div class="out">openjdk version "21.0.12.1" 2026-08-18 LTS
Apache Maven 3.9.9 (8e8579a9e76f7d015ee5ec7bfcdc97d260186937)
v24.19.0
git version 2.40.1.windows.1</div>
<p>Bốn dòng này nên có trong mọi báo lỗi bạn gửi đi. Thiếu công cụ nào thì cài bằng <code>winget</code>, trình cài gói có sẵn của Windows 11: <code>winget search temurin</code> để tìm, <code>winget install …</code> để cài. Cách cài từng thứ đã có ở <a href="/courses/spring-boot/learn?lessonSlug=sb-0-1-cai-dat">Spring Boot 0.1</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-0-3-cai-dat">Node 0.3</a> và <a href="/courses/git/learn?lessonSlug=git-kd-1-kiem-tra-cai-dat">Git</a>, bài này không lặp lại.</p>
<h3>Java và Maven: hai thứ chọn Java theo hai cách</h3>
<p>Đây là chỗ rất nhiều người kẹt: <code>java -version</code> ra bản này mà Maven biên dịch bằng bản khác.</p>
<pre><code class="language-powershell">java -version 2&gt;&amp;1 | Select-Object -First 1 | ForEach-Object { "$_" }
mvn -version | Select-String 'Java version'
$env:JAVA_HOME = 'C:&#92;Program Files&#92;Java&#92;jdk-17'      # chỉ cửa sổ này
java -version 2&gt;&amp;1 | Select-Object -First 1 | ForEach-Object { "$_" }
mvn -version | Select-String 'Java version'</code></pre>
<div class="out">openjdk version "21.0.12.1" 2026-08-18 LTS

Java version: 21.0.12.1, vendor: Eclipse Adoptium, runtime: C:&#92;Program Files&#92;Eclipse Adoptium&#92;jdk-21.0.12.101-hotspot

openjdk version "21.0.12.1" 2026-08-18 LTS

Java version: 17.0.12, vendor: Oracle Corporation, runtime: C:&#92;Program Files&#92;Java&#92;jdk-17</div>
<p>Bốn dòng, hai cặp trước và sau khi đổi <code>JAVA_HOME</code>. <code>java</code> không đổi, Maven thì đổi:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k"><code>java</code></span><span class="lz-t">tìm theo <code>PATH</code></span><span class="lz-d">bản đứng đầu trong <code>where.exe java</code></span></div>
  <div class="lz-step"><span class="lz-k"><code>mvn</code></span><span class="lz-t">tìm theo <code>JAVA_HOME</code></span><span class="lz-d">bỏ qua <code>PATH</code> nếu biến này có giá trị</span></div>
  <div class="lz-step"><span class="lz-k">IDE</span><span class="lz-t">theo cài đặt của IDE</span><span class="lz-d">Project SDK, có thể là bản thứ ba</span></div>
</div>
<p>Đặt <code>$env:JAVA_HOME</code> như trên chỉ có tác dụng trong cửa sổ đang mở, đúng thứ bạn cần khi hai dự án dùng hai bản Java. Đóng cửa sổ là trở lại như cũ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>JAVA_HOME</code> trỏ vào thư mục <code>bin</code>.</strong> Giá trị đúng là thư mục <strong>chứa</strong> <code>bin</code>, ví dụ <code>C:&#92;Program Files&#92;Java&#92;jdk-17</code>. Trỏ vào <code>…&#92;bin</code> thì Maven báo <code>JAVA_HOME environment variable is not defined correctly</code>. Dùng <code>./mvnw.cmd</code> của dự án thì phiên bản Maven được ghim, nhưng Java vẫn theo <code>JAVA_HOME</code>.</p></div>
<h3>Node: script npm viết cho Mac thì hỏng ở Windows</h3>
<p>Một <code>package.json</code> rất thường gặp, và hai cách gọi:</p>
<pre><code class="language-powershell">New-Item -ItemType Directory -Force web | Out-Null; Set-Location web
'{ "name": "web", "scripts": { "start": "PORT=4000 node -p process.env.PORT" } }' | Set-Content package.json
npm run start
npm.cmd run start</code></pre>
<div class="out">npm : File C:&#92;Program Files&#92;nodejs&#92;npm.ps1 cannot be loaded. The file C:&#92;Program Files&#92;nodejs&#92;npm.ps1 is not digitally
signed. You cannot run this script on the current system. For more information about running scripts and setting
execution policy, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
At line:1 char:1
+ npm run start
+ ~~~
    + CategoryInfo          : SecurityError: (:) [], PSSecurityException
    + FullyQualifiedErrorId : UnauthorizedAccess

&gt; start
&gt; PORT=4000 node -p process.env.PORT

'PORT' is not recognized as an internal or external command,
operable program or batch file.</div>
<p>Hai lỗi khác nhau, đọc kỹ từng cái:</p>
<ul>
  <li><strong>Lỗi một</strong> là của PowerShell: <code>npm</code> trỏ tới <code>npm.ps1</code>, một script, và chính sách của máy chặn nó. Gọi <code>npm.cmd</code> để đi đường khác, hoặc chỉnh chính sách như ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Bài 20.4</a>.</li>
  <li><strong>Lỗi hai</strong> là của dự án: trên Windows, <code>npm</code> chạy các script bằng <code>cmd</code>, dù bạn gõ từ PowerShell. Và <code>PORT=4000 lệnh</code> là cú pháp của bash, <code>cmd</code> không hiểu.</li>
</ul>
<p>Đừng sửa thành <code>set PORT=4000&amp;&amp; …</code>, vì khi đó Mac lại hỏng. Chuyển giá trị ra khỏi script:</p>
<pre><code class="language-powershell">'PORT=4000' | Set-Content .env -Encoding Ascii
'{ "name": "web", "scripts": { "start": "node --env-file=.env -p process.env.PORT" } }' | Set-Content package.json
npm.cmd run start</code></pre>
<div class="out">&gt; start
&gt; node --env-file=.env -p process.env.PORT

4000</div>
<p><code>--env-file</code> có sẵn từ Node 20.6 và chạy giống nhau trên mọi hệ điều hành. Nhớ đưa <code>.env</code> vào <code>.gitignore</code> và để lại <code>.env.example</code>, như <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Bài 19.4</a>.</p>
<table><thead><tr><th>Trong script npm</th><th>Hỏng ở Windows vì</th><th>Viết thay bằng</th></tr></thead><tbody>
<tr><td><code>PORT=4000 node app.js</code></td><td>cú pháp của bash</td><td><code>node --env-file=.env app.js</code></td></tr>
<tr><td><code>rm -rf dist</code></td><td><code>cmd</code> không có <code>rm</code></td><td><code>node -e "fs.rmSync('dist',{recursive:true,force:true})"</code></td></tr>
<tr><td><code>cp -r a b</code></td><td><code>cmd</code> không có <code>cp</code></td><td><code>node -e "fs.cpSync('a','b',{recursive:true})"</code></td></tr>
<tr><td><code>'src/**/*.js'</code></td><td><code>cmd</code> không hiểu nháy đơn</td><td><code>&#92;"src/**/*.js&#92;"</code></td></tr>
<tr><td><code>a &amp;&amp; b</code></td><td>không hỏng</td><td>giữ nguyên</td></tr>
</tbody></table>
<h3>Biến môi trường và cổng khi chạy thử</h3>
<p>Bật máy chủ với cổng riêng, gọi thử, rồi dừng đúng nó:</p>
<pre><code class="language-powershell">'require("http").createServer((q, r) =&gt; r.end("ok")).listen(process.env.PORT, "127.0.0.1")' | Set-Content app.js
$env:PORT = '21611'
$sv = Start-Process node app.js -WindowStyle Hidden -PassThru; Start-Sleep 2
Invoke-RestMethod http://127.0.0.1:21611/
Get-NetTCPConnection -LocalPort 21611 -State Listen | Format-Table LocalAddress, LocalPort
Stop-Process -Id $sv.Id</code></pre>
<div class="out">ok

LocalAddress LocalPort
------------ ---------
127.0.0.1        21611</div>
<p>Chuỗi <code>127.0.0.1</code> trong mã là có chủ ý: máy chủ chỉ nhận kết nối từ chính máy này. Nếu bỏ đi, Node nghe trên mọi địa chỉ và Windows sẽ hiện hộp thoại tường lửa hỏi có cho phép không. Với máy chủ dev bạn không cần cho phép, trừ khi muốn mở bằng điện thoại trong cùng mạng. Cổng bị chiếm thì theo năm bước ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Bài 20.3</a>.</p>
<h3>Git trên Windows: xuống dòng</h3>
<p>Khi cài, Git for Windows thường đặt sẵn một tuỳ chọn cho cả máy:</p>
<pre><code class="language-powershell">git config --show-origin --get core.autocrlf
git config --show-origin --get core.longpaths</code></pre>
<div class="out">file:C:/Program Files/Git/etc/gitconfig	true</div>
<p><code>true</code> nghĩa là: lưu vào kho bằng LF, nhưng khi lấy ra thì đổi thành CRLF. Xem điều đó xảy ra với một script, và một dòng cấu hình chữa nó:</p>
<pre><code class="language-powershell">git init -q kho; Set-Location kho
[IO.File]::WriteAllText("$PWD&#92;chay.sh", "#!/bin/bash&#96;necho ok&#96;n")      # tệp mới, xuống dòng LF
git add chay.sh; git commit -qm 'them chay.sh'
Remove-Item chay.sh; git checkout -q -- chay.sh                         # lấy lại từ git, như khi clone
git ls-files --eol
'*.sh text eol=lf' | Set-Content .gitattributes -Encoding Ascii
Remove-Item chay.sh; git checkout -q -- chay.sh
git ls-files --eol chay.sh</code></pre>
<div class="out">warning: in the working copy of 'chay.sh', LF will be replaced by CRLF the next time Git touches it
i/lf    w/crlf  attr/                 	chay.sh
i/lf    w/lf    attr/text eol=lf      	chay.sh</div>
<p>Đọc cột <code>w/</code> (tệp trên đĩa). Lần đầu là <code>w/crlf</code>: script này chép lên máy chủ hay vào container là hỏng. Sau khi có <code>.gitattributes</code>, cùng tệp đó thành <code>w/lf</code>. Tệp này nằm <strong>trong dự án</strong>, nên cả nhóm được bảo vệ, không cần ai tự cấu hình máy. Bản đầy đủ cho một dự án có ở <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git 14.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cả tệp hiện là "đã sửa" dù bạn chỉ đổi một dòng.</strong> Trình soạn thảo vừa đổi xuống dòng của cả tệp. Xem lại bằng <code>git diff --ignore-space-at-eol</code>: nếu gần như trống thì đúng là lỗi này. Sửa bằng cách lưu lại với LF (góc dưới VS Code, bấm <code>CRLF</code>), đừng commit.</p></div>
<h3>Chữ Việt in ra thành dấu hỏi</h3>
<p>Một chương trình Java nhỏ in một câu tiếng Việt, chạy hai lần:</p>
<pre><code class="language-powershell">@'
public class Chao {
  public static void main(String[] a) {
    System.out.println("Xin ch&#92;u00e0o, ti&#92;u1ebfng Vi&#92;u1ec7t");
    System.out.println(System.getProperty("stdout.encoding"));
  }
}
'@ | Set-Content Chao.java -Encoding Ascii
(java Chao.java) -join "&#96;n"
(java '-Dstdout.encoding=UTF-8' Chao.java) -join "&#96;n"</code></pre>
<div class="out">Xin ch�o, ti?ng Vi?t
Cp1252
Xin chào, tiếng Việt
UTF-8</div>
<p>Java chọn cách mã hoá output theo Windows, và bảng mã cũ của Windows không có chữ "ế". Mã nguồn không sai, dữ liệu cũng không sai, chỉ có đường ra màn hình sai. Khi output đi vào tệp hay ống dẫn, đặt <code>-Dstdout.encoding=UTF-8</code>. Với cửa sổ, gõ <code>chcp 65001</code> trước để cửa sổ cũng hiểu UTF-8.</p>
<h3>Chạy thẳng trên Windows hay đặt trong WSL2</h3>
<table><thead><tr><th>Dự án</th><th>Nên đặt ở</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Java, Spring Boot, chỉ cần JDK và Maven</td><td>Windows, dùng IDE như thường</td><td>Java chạy như nhau, công cụ đầy đủ</td></tr>
<tr><td>Node, React không dùng thứ riêng của Linux</td><td>Windows đều được</td><td>nhớ các script npm ở trên</td></tr>
<tr><td>Có Docker, script <code>.sh</code>, hoặc deploy lên Linux</td><td>WSL2</td><td>giống máy chủ, ít bất ngờ</td></tr>
<tr><td>Phần mềm chỉ có trên Windows (WPF, SQL Server Management Studio)</td><td>Windows</td><td>không có lựa chọn khác</td></tr>
</tbody></table>
<p>Một luật quyết định tốc độ, giải thích ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>: <strong>mã nguồn nằm cùng phía với công cụ chạy nó.</strong> Công cụ Linux thì mã để trong <code>~</code> của Ubuntu. Công cụ Windows thì mã để ở <code>C:&#92;Users&#92;an</code>. Bắc cầu qua <code>/mnt/c</code> chạy được nhưng chậm, và một dự án Node có hàng chục nghìn tệp nhỏ sẽ cảm thấy ngay.</p>
<p>Chậm bao nhiêu thì đừng tin lời ai, kể cả bài này. Hãy đo. Script sau tạo 3000 tệp nhỏ, làm sáu việc hay gặp, mỗi việc ba lần, rồi tự dọn:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># do-toc-do.sh: mỗi việc làm 3 lần, in cả 3 số (giây). Dùng: bash do-toc-do.sh THƯ_MỤC</span>
set -euo pipefail
export LC_ALL=C; TIMEFORMAT=%R
goc=$(mktemp -d "$1/do-toc-do.XXXXXX")
trap 'rm -rf -- "$goc"' EXIT
declare -A so
do_gio() { local ten=$1 t; shift; t=$( { time "$@" &lt; /dev/null &gt; /dev/null 2&gt;&amp;1; } 2&gt;&amp;1 ); so[$ten]+="  $t"; }

<span class="tok-comment"># 3000 tệp nhỏ trong 60 thư mục, gói sẵn thành một tệp .tar</span>
mau=$(mktemp -d "$HOME/mau.XXXXXX"); trap 'rm -rf -- "$goc" "$mau"' EXIT
for d in {1..60}; do mkdir "$mau/d$d"; for f in {1..50}; do
  printf 'export const so = %s;&#92;n%0900d&#92;n' "$f" "$d" &gt; "$mau/d$d/f$f.js"; done; done
tar -cf "$mau.tar" -C "$mau" . ; mv "$mau.tar" "$mau/kho.tar"

for lan in 1 2 3; do
  mkdir "$goc/x"
  do_gio 'bung 3000 tep (tar)' tar -xf "$mau/kho.tar" -C "$goc/x"
  git -C "$goc/x" init -q
  do_gio 'git add .'           git -C "$goc/x" add .
  do_gio 'git status'          git -C "$goc/x" status
  do_gio 'grep -r'             grep -r 'so = 49;' "$goc/x" --include='*.js'
  do_gio 'xoa het (rm -rf)'     rm -rf "$goc/x"
  do_gio 'ghi 1 tep 512 MB'    dd if=/dev/zero of="$goc/to" bs=1M count=512 conv=fsync
  rm "$goc/to"
done
echo "$(df --output=fstype "$goc" | tail -1)  $1"
for ten in 'bung 3000 tep (tar)' 'git add .' 'git status' 'grep -r' 'xoa het (rm -rf)' 'ghi 1 tep 512 MB'; do
  printf '%-22s%s&#92;n' "$ten" "&#36;{so[$ten]}"; done</code></pre>
<p>Chạy trong Ubuntu của WSL2, một lần với <code>~</code>, một lần với <code>/mnt/c/Users/an/hoc-windows</code>:</p>
<div class="out">ext4  /home/an
bung 3000 tep (tar)     0.098  0.096  0.090
git add .               0.496  0.463  0.472
git status              0.010  0.011  0.011
grep -r                 0.022  0.021  0.022
xoa het (rm -rf)        0.089  0.087  0.089
ghi 1 tep 512 MB        0.579  0.354  0.619

9p  /mnt/c/Users/an/hoc-windows
bung 3000 tep (tar)     8.234  7.888  8.181
git add .               40.262  41.211  40.792
git status              1.215  1.201  1.182
grep -r                 7.810  7.304  7.156
xoa het (rm -rf)        7.902  7.518  7.771
ghi 1 tep 512 MB        4.294  4.260  4.209</div>
<p>Đọc bảng bằng số ở giữa của mỗi hàng, đặt cạnh cùng việc đó làm bằng <code>git</code> và <code>tar</code> <strong>của Windows</strong> trên chính ổ C ấy:</p>
<table><thead><tr><th>Việc với 3000 tệp nhỏ</th><th>Ubuntu, mã trong <code>~</code></th><th>Ubuntu, mã ở <code>/mnt/c</code></th><th>Công cụ Windows, mã ở <code>C:&#92;</code></th></tr></thead><tbody>
<tr><td>Bung tệp <code>.tar</code></td><td>0,1 giây</td><td>8,2 giây</td><td>1,4 giây</td></tr>
<tr><td><code>git add .</code></td><td>0,5 giây</td><td>41 giây</td><td>5,1 giây</td></tr>
<tr><td><code>git status</code></td><td>0,01 giây</td><td>1,2 giây</td><td>0,05 giây</td></tr>
<tr><td><code>grep -r</code> cả dự án</td><td>0,02 giây</td><td>7,3 giây</td><td>không đo</td></tr>
<tr><td>Ghi một tệp 512 MB</td><td>0,6 giây</td><td>4,3 giây</td><td>không đo</td></tr>
</tbody></table>
<ul>
  <li>Tệp <strong>nhỏ và nhiều</strong> bị nặng nhất: khoảng 85 lần khi bung tệp hay <code>git add</code>, hơn 300 lần khi <code>grep -r</code>. Mỗi lần mở, hỏi, đóng một tệp là một chuyến qua cầu. Tệp lớn chỉ chậm khoảng 7 lần.</li>
  <li>Ổ đĩa không phải thủ phạm chính. Cùng ổ C đó, công cụ Windows nhanh hơn khoảng 6 đến 23 lần so với đi qua <code>/mnt/c</code>.</li>
  <li>Phép đo này làm trên một laptop, dữ liệu còn nằm trong bộ nhớ đệm, và không tách riêng phần của phần mềm diệt virus. Máy bạn sẽ ra số khác; hãy so hai cột với nhau, đừng so với máy của tôi. <code>npm install</code> chưa đo, vì Ubuntu đó chưa cài Node.</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧭</span><div class="lz-nbody"><div class="lz-ntitle">Chọn một phía cho mỗi dự án</div><div class="lz-nsub">Không vừa <code>npm install</code> ở Windows vừa chạy trong Ubuntu trên cùng thư mục: các gói có phần biên dịch riêng cho từng hệ điều hành.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧰</span><div class="lz-nbody"><div class="lz-ntitle">Mở đúng cách</div><div class="lz-nsub">Dự án trong WSL2: gõ <code>code .</code> từ Ubuntu. VS Code tự nối vào phía Linux.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🐳</span><div class="lz-nbody"><div class="lz-ntitle">Docker</div><div class="lz-nsub">Docker Desktop dùng WSL2 làm nền. Gọi <code>docker</code> từ Ubuntu, thư mục gắn vào container cũng để trong <code>~</code>.</div></div></div>
</div>
<h3>Khi đường dẫn quá dài</h3>
<p>Nhiều chương trình Windows vẫn giới hạn khoảng 260 ký tự cho một đường dẫn. <code>node_modules</code> lồng nhau dễ vượt. Để dự án ở chỗ ngắn, ví dụ <code>C:&#92;Users&#92;an&#92;du-an</code>, không để trong bốn lớp thư mục. Với Git, <code>git config --global core.longpaths true</code> cho phép Git xử lý đường dẫn dài.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để dự án trong thư mục đang đồng bộ OneDrive.</strong> Trên nhiều máy, Desktop và Documents được đồng bộ tự động. <code>node_modules</code> có hàng nghìn tệp đổi liên tục, nên máy chậm, tệp bị khoá giữa chừng, và lỗi "file in use" xuất hiện lúc có lúc không. Để mã trong một thư mục ngoài vùng đồng bộ, và sao lưu bằng git.</p></div>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>README có mục riêng cho Windows, ghi shell nào và phiên bản nào.</li>
  <li>Phiên bản được ghim trong dự án: <code>mvnw</code> và <code>java.version</code> cho Java, <code>engines</code> hoặc <code>.nvmrc</code> cho Node.</li>
  <li>CI chạy trên Linux; dự án có người dùng Windows thì thêm một lần chạy trên <code>windows-latest</code>.</li>
  <li><code>.gitattributes</code>, <code>.editorconfig</code>, <code>.env.example</code> có mặt từ commit đầu tiên.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "<code>java -version</code> là 21 mà Maven báo đang dùng 17. Vì sao?"<br><em>Mẫu:</em> "<code>java</code> theo PATH, Maven theo <code>JAVA_HOME</code>. Em xem <code>mvn -version</code> và <code>$env:JAVA_HOME</code> rồi đặt cho khớp."<br><em>Đào sâu:</em> "Hai dự án cần hai bản Java thì em làm sao?"</li>
  <li><strong>Trung bình:</strong> "Script npm chạy trên Mac mà hỏng trên Windows. Em kiểm gì?"<br><em>Mẫu:</em> "npm trên Windows chạy script bằng <code>cmd</code>, nên em tìm cú pháp của bash: gán biến đầu dòng, <code>rm</code>, <code>cp</code>, nháy đơn. Em thay bằng thứ của Node hoặc <code>--env-file</code>."<br><em>Đào sâu:</em> "Làm sao để lỗi này không quay lại?"</li>
  <li><strong>Khó:</strong> "Dự án Node trong WSL2 cài gói mất năm phút, máy bạn bên cạnh mất nửa phút."<br><em>Mẫu:</em> "Em nghi mã nằm ở <code>/mnt/c</code>, mỗi tệp phải qua ranh giới hai hệ điều hành. Em kiểm bằng <code>pwd</code>, chép dự án vào <code>~</code> rồi đo lại."<br><em>Đào sâu:</em> "Còn nghi phạm nào khác, và em đo thế nào?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ trong PowerShell</th></tr></thead><tbody>
<tr><td>Kiểm bốn công cụ</td><td><code>java -version; mvn -version; node --version; git --version</code></td></tr>
<tr><td>Tìm gói để cài</td><td><code>winget search temurin</code></td></tr>
<tr><td>Đổi Java cho cửa sổ này</td><td><code>$env:JAVA_HOME = 'C:&#92;Program Files&#92;Java&#92;jdk-17'</code></td></tr>
<tr><td>Mọi bản Java trên máy</td><td><code>where.exe java</code></td></tr>
<tr><td>Chạy npm khi bị chặn script</td><td><code>npm.cmd run start</code></td></tr>
<tr><td>Xuống dòng của từng tệp</td><td><code>git ls-files --eol</code></td></tr>
<tr><td>Cấu hình git đến từ đâu</td><td><code>git config --show-origin --get core.autocrlf</code></td></tr>
<tr><td>Xoá thư mục dựng, thử trước</td><td><code>Remove-Item target -Recurse -Force -WhatIf</code></td></tr>
</tbody></table>
<p>Riêng dòng <code>winget</code> không chạy khi soạn bài, vì nó cần mạng. Các dòng còn lại đã chạy thật.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Làm trong <code>hoc-windows</code>. Không cài gì, không cần quyền quản trị.</p>
<ol>
  <li>Gõ bốn lệnh kiểm công cụ, lưu kết quả vào <code>may-toi.txt</code> để dán khi hỏi người khác.</li>
  <li>So <code>java -version</code> với <code>mvn -version</code>. Nếu máy có hai JDK, đổi <code>JAVA_HOME</code> trong cửa sổ này và xem dòng nào đổi.</li>
  <li>Tạo thư mục <code>web</code> với <code>package.json</code> kiểu Mac trong bài. Làm nó hỏng, đọc lỗi, rồi sửa bằng <code>--env-file</code>.</li>
  <li>Tạo kho git thử, thêm <code>chay.sh</code>, xem <code>git ls-files --eol</code> trước và sau <code>.gitattributes</code>.</li>
  <li>Lấy một dự án của bạn: nó nên nằm ở Windows hay WSL2? Trả lời bằng bảng ở trên, một câu.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đưa được cho nhóm một <code>package.json</code> và một <code>.gitattributes</code> chạy đúng trên cả Windows, Mac và Linux.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Bạn đặt <code>$env:JAVA_HOME</code> về JDK 17. <code>java -version</code> vẫn ra 21. Maven sẽ dùng bản nào?<br>A. 21, vì <code>java</code> đứng đầu trong PATH<br>B. 17, vì nó đọc JAVA_HOME<br>C. Không bản nào, cho tới khi khởi động lại máy<br>D. Bản mới nhất tìm thấy trên ổ đĩa</li>
  <li>Vì sao <code>"start": "PORT=4000 node app.js"</code> hỏng ngay cả khi bạn gọi từ PowerShell 7?<br>A. PowerShell 7 không hỗ trợ biến môi trường<br>B. Windows giữ riêng cổng 4000<br>C. Tệp <code>package.json</code> cần xuống dòng CRLF<br>D. Trên Windows, npm chạy script bằng cmd</li>
  <li>Bạn mới clone kho về Windows và <code>deploy.sh</code> hỏng trên máy chủ. Cách nào bảo vệ được cả nhóm?<br>A. Commit <code>.gitattributes</code> có dòng <code>*.sh text eol=lf</code><br>B. Nhờ từng người tự đặt <code>core.autocrlf</code><br>C. Mở script bằng Notepad rồi lưu lại<br>D. Đổi tên thành <code>deploy.bat</code> cho người dùng Windows</li>
  <li>Java in ra <code>ti?ng Vi?t</code> trên Windows. Vấn đề nằm ở đâu?<br>A. Ở tệp mã nguồn, đã mất dấu<br>B. Ở font chữ của cửa sổ<br>C. Ở cách mã hoá khi in ra<br>D. Ở JDK, phải cài lại kèm gói ngôn ngữ</li>
  <li>Bạn chạy Docker và Node trong Ubuntu (WSL2). Mã nguồn nên nằm ở đâu?<br>A. Trong <code>C:&#92;Users&#92;an</code>, mở qua <code>/mnt/c</code><br>B. Trên ổ thứ hai, <code>D:</code>, để chia tải<br>C. Ở cả hai nơi, chép bằng script trước mỗi lần chạy<br>D. Trong thư mục nhà của Ubuntu, <code>~</code></li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>JAVA_HOME</code></span><span class="v">thư mục JDK mà Maven và nhiều công cụ dùng</span></div>
  <div class="kv"><span class="k"><code>winget</code></span><span class="v">trình cài gói của Windows</span></div>
  <div class="kv"><span class="k"><code>--env-file</code></span><span class="v">tuỳ chọn của Node để đọc tệp <code>.env</code></span></div>
  <div class="kv"><span class="k"><code>core.autocrlf</code></span><span class="v">tuỳ chọn Git đổi xuống dòng theo máy</span></div>
  <div class="kv"><span class="k"><code>.gitattributes</code></span><span class="v">luật xuống dòng đi theo dự án</span></div>
  <div class="kv"><span class="k"><code>chcp 65001</code></span><span class="v">cho cửa sổ hiểu UTF-8</span></div>
  <div class="kv"><span class="k"><code>/mnt/c</code></span><span class="v">ổ C nhìn từ bên trong WSL2</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Hai công cụ chọn Java theo hai cách. <code>mvn -version</code> cho biết Maven đã chọn bản nào.</li>
  <li><strong>D.</strong> Shell bạn đang gõ chỉ bật npm. npm lại đưa script cho cmd, và cmd coi <code>PORT=4000</code> là tên chương trình.</li>
  <li><strong>A.</strong> Luật đi theo dự án, nên không phụ thuộc việc ai có nhớ cấu hình hay không.</li>
  <li><strong>C.</strong> Bảng mã cũ của Windows không có những chữ đó nên thành <code>?</code>. Sai font thì hiện ô vuông. Đặt <code>stdout.encoding</code> thành UTF-8 là hết.</li>
  <li><strong>D.</strong> Để mã cùng phía với công cụ. Mỗi lần đọc tệp qua <code>/mnt/c</code> là một lần băng qua hai hệ điều hành.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>java</code> theo PATH, Maven theo <code>JAVA_HOME</code>. Luôn xem cả hai.</li>
  <li><code>npm</code> trên Windows chạy script bằng <code>cmd</code>. Tránh cú pháp riêng của bash.</li>
  <li><code>.gitattributes</code> trong dự án chữa lỗi xuống dòng cho cả nhóm.</li>
  <li>Chữ Việt thành dấu hỏi là do đường ra, không phải do mã nguồn.</li>
  <li>Mỗi dự án chọn một phía, và mã nằm cùng phía với công cụ.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-7-lab-chan-doan-windows">20.7, phòng tập chẩn đoán</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/wsl/filesystems" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Microsoft: làm việc qua hai hệ thống tệp</span><span class="lc-sub">vì sao mã nên nằm cùng phía với công cụ</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Microsoft: tên và độ dài đường dẫn</span><span class="lc-sub">giới hạn 260 ký tự và cách vượt qua</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/cli.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js: tuỳ chọn dòng lệnh</span><span class="lc-sub">mục <code>--env-file</code> và các tuỳ chọn khác</span></span>
</a>
</div>
`,
};
