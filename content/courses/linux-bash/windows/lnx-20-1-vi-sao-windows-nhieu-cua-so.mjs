export default {
  title: "20.1 — Why Windows has so many command windows, and which one to use|||20.1 — Vì sao Windows có nhiều cửa sổ dòng lệnh thế, và nên dùng cái nào",
  slug: "lnx-20-1-vi-sao-windows-nhieu-cua-so",
  type: 'LESSON',
  isFreePreview: true,
  description: "Terminal, cmd, PowerShell, Git Bash, Ubuntu, Notepad khác nhau ở đâu; vì sao Mac và Linux trông ít hơn; và lựa chọn mặc định cho từng việc.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.1 · Mastering Windows from the command line</span>
<h2>Why does Windows have so many command windows?</h2>
<p class="lead">Terminal, Command Prompt, blue PowerShell, black PowerShell, Git Bash, Ubuntu, and Notepad on top. Open a Mac and there is one app called Terminal. Why is Windows such a crowd, and which one should you use? This lesson answers that directly, then gives you a way of seeing so that any window you meet from now on makes sense.</p>
<div class="callout ok">
<p><strong>The short answer, usable today:</strong></p>
<ul>
  <li>Open <strong>Windows Terminal</strong>. It is the <em>window</em>. Every shell can run inside it, one per tab.</li>
  <li>To learn Linux and do backend work: an <strong>Ubuntu</strong> tab (WSL2).</li>
  <li>To control Windows itself: a <strong>PowerShell 7</strong> tab.</li>
  <li><code>cmd</code> and Git Bash: learn to <em>read</em> them, use them when there is a reason. Notepad is not a terminal.</li>
</ul>
</div>
<h3>Three different things that share one name</h3>
<p>The confusion starts because people call anything with text on a dark background "the terminal". There are really three kinds of thing, doing three jobs:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🪟</span><div class="lz-nbody"><div class="lz-ntitle">Window (terminal)</div><div class="lz-nsub">Draws text on the screen and receives your key presses. Understands no commands. Examples: Windows Terminal, the old console window, the terminal panel in VS Code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧠</span><div class="lz-nbody"><div class="lz-ntitle">Shell</div><div class="lz-nsub">Reads the line you typed, understands it, runs programs. Examples: <code>cmd</code>, PowerShell, bash, zsh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📝</span><div class="lz-nbody"><div class="lz-ntitle">Text editor</div><div class="lz-nsub">Opens and changes files. Runs no commands. Examples: Notepad, VS Code, nano.</div></div></div>
</div>
<p>Think of the window as a <strong>telephone</strong> and the shell as the <strong>person on the line</strong>. One phone can call many people, and one person can be reached from many phones. So "how is Windows Terminal different from PowerShell?" is like asking "how is a telephone different from a doctor?".</p>
<h3>See it: one line, three listeners</h3>
<p>Here is one command line, typed exactly the same into three shells on the same Windows 11 machine. It only asks for the user name, written in three styles at once:</p>
<pre><code class="language-text">echo %USERNAME% $env:USERNAME $USERNAME</code></pre>
<p>In <code>cmd</code>:</p>
<div class="out">an $env:USERNAME $USERNAME</div>
<p>In PowerShell:</p>
<div class="out">%USERNAME%
an</div>
<p>In Git Bash:</p>
<div class="out">%USERNAME% :USERNAME an</div>
<p>Each shell recognises only <strong>its own style</strong> and leaves the other two alone, or damages them. <code>cmd</code> understands <code>%USERNAME%</code>. PowerShell understands <code>$env:USERNAME</code> and prints each part on its own line; the third is a variable that was never set, so nothing appears. Bash understands <code>$USERNAME</code>; to bash <code>$env</code> is an empty variable, so only <code>:USERNAME</code> is left over.</p>
<p>This is behind most errors when copying commands from the internet: the command is not wrong, you said the right sentence to the wrong person.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting bash commands into PowerShell.</strong> <code>export PORT=3000</code>, <code>rm -rf node_modules</code>, a <code>&#92;</code> at the end of a line to continue it: all three belong to bash. PowerShell writes <code>$env:PORT = 3000</code>, <code>Remove-Item -Recurse -Force node_modules</code>, and uses a backtick at the end of a line. Before pasting, look at the prompt to see which shell you are in. When you ask an AI, write "I use PowerShell 7 on Windows"; if you do not, it has to guess, and it usually guesses bash.</p></div>
<h3>A shell does not need a window</h3>
<p>One more proof that the two are separate. Here we enter the Windows machine remotely over SSH, with no window opened on it, and ask PowerShell "who are your ancestors?":</p>
<pre><code class="language-powershell">$p = Get-CimInstance Win32_Process -Filter "ProcessId=$PID"
while ($p) { "{0,-6} {1}" -f $p.ProcessId, $p.Name; $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.ParentProcessId)" }</code></pre>
<div class="out">24068  powershell.exe
17396  cmd.exe
5412   sshd.exe
18940  sshd.exe
22560  sshd.exe
1352   services.exe
1224   wininit.exe</div>
<p>Read it from the bottom up: Windows (<code>wininit</code>, then <code>services</code>) started the <code>sshd</code> service, <code>sshd</code> made extra copies of itself to serve this session, then started <code>cmd</code>, and <code>cmd</code> started PowerShell. Windows Terminal is nowhere to be seen, yet the shell runs. The window is only there for people to look at.</p>
<h3>Why Windows has so many</h3>
<p>Because Windows almost never removes old things. Countless companies still run <code>.bat</code> files written more than twenty years ago; changing <code>cmd</code> would break their work. So whenever something better was needed, Microsoft <strong>put it next to</strong> the old thing instead of replacing it.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1980s–90s</span><span class="lz-t"><code>cmd</code></span><span class="lz-d">keeps the MS-DOS way of typing, so old files still run</span></div>
  <div class="lz-step"><span class="lz-k">2006</span><span class="lz-t">Windows PowerShell</span><span class="lz-d">manage Windows with objects, not text</span></div>
  <div class="lz-step"><span class="lz-k">2010s</span><span class="lz-t">Git Bash</span><span class="lz-d">programmers need git and Unix-style commands</span></div>
  <div class="lz-step"><span class="lz-k">2016–2020</span><span class="lz-t">WSL, WSL2</span><span class="lz-d">real Linux inside Windows</span></div>
  <div class="lz-step"><span class="lz-k">2018–2020</span><span class="lz-t">PowerShell 6, then 7</span><span class="lz-d">a new version that also runs on Mac and Linux</span></div>
  <div class="lz-step"><span class="lz-k">2019</span><span class="lz-t">Windows Terminal</span><span class="lz-d">one good window to hold them all</span></div>
</div>
<p>Look at the two PowerShell rows. Version 5.1 comes with Windows and Microsoft keeps it unchanged so that nothing breaks; version 7 is installed separately and has another program name (<code>pwsh</code> instead of <code>powershell</code>), so <strong>the two live side by side</strong>. That is why you see two PowerShells.</p>
<p>On a Windows machine, ask what is there:</p>
<pre><code class="language-powershell">Get-Command cmd, powershell, pwsh, bash, wsl, wt, notepad -ErrorAction SilentlyContinue | Format-Table Name, Source</code></pre>
<div class="out">Name           Source
----           ------
cmd.exe        C:&#92;WINDOWS&#92;system32&#92;cmd.exe
powershell.exe C:&#92;WINDOWS&#92;System32&#92;WindowsPowerShell&#92;v1.0&#92;powershell.exe
pwsh.exe       C:&#92;Program Files&#92;PowerShell&#92;7&#92;pwsh.exe
bash.exe       C:&#92;Users&#92;an&#92;AppData&#92;Local&#92;Microsoft&#92;WindowsApps&#92;bash.exe
wsl.exe        C:&#92;WINDOWS&#92;system32&#92;wsl.exe
wt.exe         C:&#92;Users&#92;an&#92;AppData&#92;Local&#92;Microsoft&#92;WindowsApps&#92;wt.exe
notepad.exe    C:&#92;WINDOWS&#92;system32&#92;notepad.exe</div>
<p>The command skips whatever is not installed, so your list may differ. <code>wt</code> is Windows Terminal. Look at the <code>bash</code> line: it is the door to <strong>WSL</strong>, not Git Bash. With Ubuntu installed, typing <code>bash</code> in PowerShell takes you straight into Ubuntu. By default Git adds only the <code>git</code> command to PATH, not <code>bash</code>, precisely to avoid taking that name. For Git Bash, open it from Start or from a tab in Windows Terminal.</p>
<h3>Mac and Linux have many too</h3>
<p>Ask a Mac which shells it comes with:</p>
<pre><code class="language-bash">grep -v '^#' /etc/shells</code></pre>
<div class="out">
/bin/bash
/bin/csh
/bin/dash
/bin/ksh
/bin/sh
/bin/tcsh
/bin/zsh</div>
<p>Seven shells, preinstalled. A Fedora machine:</p>
<pre><code class="language-bash">cat /etc/shells</code></pre>
<div class="out">/bin/sh
/bin/bash
/usr/bin/sh
/usr/bin/bash
/usr/bin/tmux
/bin/tmux
/usr/bin/zsh
/bin/zsh</div>
<p>There are plenty of windows as well: a Mac can have Terminal, iTerm2, Ghostty; Linux has GNOME Terminal, Konsole, Alacritty and more. So why does it <strong>look</strong> like fewer?</p>
<table><thead><tr><th>What differs</th><th>Windows</th><th>macOS and Linux</th></tr></thead><tbody>
<tr><td>Are the shells related?</td><td>no: <code>cmd</code>, PowerShell and bash are three unrelated languages</td><td>yes: <code>sh</code>, bash, zsh, dash and ksh are one family (<code>csh</code> and <code>tcsh</code> are another, rarely used today)</td></tr>
<tr><td>The default choice</td><td>unclear for years, every guide says something else</td><td>very clear: zsh on a Mac, bash on most Linux systems</td></tr>
<tr><td>Window and shell</td><td>used to be glued together, so people took them for one thing</td><td>separate from the start; changing one does not affect the other</td></tr>
<tr><td>Do you relearn when you switch?</td><td>almost from zero</td><td>almost nothing</td></tr>
</tbody></table>
<p>In short: on Mac and Linux, switching shells is like meeting a regional accent. On Windows it is <strong>switching to another language</strong>. So it feels like a lot, and that feeling is correct.</p>
<h3>The prompt tells you who you are talking to</h3>
<table><thead><tr><th>The prompt looks like</th><th>You are in</th><th>Script files end in</th></tr></thead><tbody>
<tr><td><code>C:&#92;Users&#92;an&gt;</code></td><td><code>cmd</code> (Command Prompt)</td><td><code>.bat</code>, <code>.cmd</code></td></tr>
<tr><td><code>PS C:&#92;Users&#92;an&gt;</code></td><td>PowerShell, 5.1 or 7 not yet known</td><td><code>.ps1</code></td></tr>
<tr><td><code>an@MAY MINGW64 ~</code> with <code>$</code> on the next line</td><td>Git Bash</td><td><code>.sh</code></td></tr>
<tr><td><code>an@may:~$</code></td><td>bash in Ubuntu (WSL2), or a remote Linux machine</td><td><code>.sh</code></td></tr>
</tbody></table>
<p>A prompt may have been decorated. To be sure, ask. In PowerShell:</p>
<pre><code class="language-powershell">$PSVersionTable.PSVersion      # a number appears: this is PowerShell; Major 5 is the old one, 7 the new one</code></pre>
<p>In bash:</p>
<pre><code class="language-bash">uname -s      # Linux: bash in WSL. MINGW64_NT…: Git Bash</code></pre>
<h3>Each one, briefly</h3>
<ul>
  <li><strong>Windows Terminal</strong> — the new window, with tabs, split panes and good fonts. Since Windows 11 version 22H2 it is the default window when you open a shell. On older machines, install it free from the Microsoft Store.</li>
  <li><strong>Console host</strong> (<code>conhost.exe</code>) — the old window, plain border, no tabs. Still there for old programs. You never need to choose it.</li>
  <li><strong>Command Prompt</strong> (<code>cmd.exe</code>) — the oldest <em>shell</em>. Enough to run a command and to understand someone's <code>.bat</code> file.</li>
  <li><strong>Windows PowerShell 5.1</strong> — on every Windows machine. Use it on a machine where you cannot install anything.</li>
  <li><strong>PowerShell 7</strong> — the one for daily use. Taught in <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Lesson 20.3</a>.</li>
  <li><strong>Git Bash</strong> — bash and some Unix tools compiled for Windows, delivered with Git. Handy, but <strong>not Linux</strong>: no <code>apt</code>, no Docker inside.</li>
  <li><strong>Ubuntu (WSL2)</strong> — real Linux in a light virtual machine. See <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-7-may-that-may-ao-container">Lesson 15.7</a>.</li>
  <li><strong>PowerShell ISE</strong> — an old script editor that Microsoft no longer develops. Skip it and use VS Code.</li>
  <li><strong>The terminal panel in VS Code</strong> — still only a <em>window</em>. A menu at its top right chooses the shell inside.</li>
</ul>
<h3>And Notepad?</h3>
<p>Notepad is a text editor: open a file, change it, save. It runs no commands. People see it near terminals because so many guides say "open the configuration file in Notepad". From any shell on Windows, <code>notepad file-name.txt</code> opens a file at once.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — saving a script in Notepad as <code>chay.ps1.txt</code>.</strong> Notepad likes to add <code>.txt</code>, and File Explorer hides extensions, so you see <code>chay.ps1</code> and it does not run. When saving, choose "All files" as the type. And show extensions: File Explorer → View → Show → File name extensions. For source code, simply use VS Code.</p></div>
<h3>Which one, when</h3>
<table><thead><tr><th>You want to</th><th>Use</th><th>Because</th></tr></thead><tbody>
<tr><td>Follow this course, run Docker, backend, <code>.sh</code> scripts</td><td>Ubuntu (WSL2)</td><td>the same as a real server</td></tr>
<tr><td>See processes, services, ports and logs of Windows</td><td>PowerShell 7</td><td>it can see everything in Windows</td></tr>
<tr><td>Work on a machine where you may not install anything</td><td>Windows PowerShell 5.1</td><td>every machine has it</td></tr>
<tr><td>Run a <code>.bat</code> file, follow an old guide</td><td><code>cmd</code></td><td>it is what the author used</td></tr>
<tr><td>Type <code>git</code> quickly, no WSL2 yet</td><td>Git Bash</td><td>comes with Git, close to bash</td></tr>
<tr><td>Fix one text file quickly</td><td>Notepad</td><td>opens instantly</td></tr>
<tr><td>Write code</td><td>VS Code, IntelliJ</td><td>colours, suggestions, debugging</td></tr>
</tbody></table>
<p>Not sure? Decide with one question: <strong>does this end up running on Linux or on Windows?</strong> Linux means Ubuntu. Windows means PowerShell 7. Two tabs next to each other in one Windows Terminal are enough for this whole course.</p>
<h3>Set up Windows Terminal in two minutes</h3>
<ul>
  <li>Open it: Windows key, type <code>terminal</code>, Enter.</li>
  <li>Choose the default shell: <code>Ctrl</code> + <code>,</code> opens Settings → Startup → <strong>Default profile</strong> → PowerShell (version 7) or Ubuntu.</li>
  <li><code>Ctrl</code> + <code>Shift</code> + <code>T</code>: a new tab. The ⌄ arrow next to the plus sign: choose another shell.</li>
  <li><code>Alt</code> + <code>Shift</code> + <code>D</code>: split in two, handy for a server on one side and commands on the other.</li>
  <li>Paste: <code>Ctrl</code> + <code>V</code>. In Ubuntu, if that does not work, <code>Ctrl</code> + <code>Shift</code> + <code>V</code>.</li>
</ul>
<p>You can also open it from a command line:</p>
<pre><code class="language-powershell">wt                            # open Windows Terminal
wt -p "Command Prompt"        # open one shell directly by name
wt split-pane                 # split the window in two</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — opening everything with "Run as administrator" to be safe.</strong> An administrator window gives your commands full power, so a wrong command, or a package with malware in it, has full power too. Use an ordinary window for daily work. Open an administrator window only for the command that needs it, then close it, just like <code>sudo</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">Lesson 4.4</a>.</p></div>
<h3>What companies do</h3>
<ul>
  <li>A team agrees on <strong>one</strong> shell for shared scripts and writes it in the README. Scripts for a Linux server are written in bash and tried in WSL2.</li>
  <li>Windows administration scripts are written in PowerShell and run without any window (schedules, SSH, CI).</li>
  <li>Bug reports state the operating system, the shell and its version. Without that line the helper has to guess.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "What is the difference between a terminal and a shell?"<br><em>Sample:</em> "The terminal is the window that shows text and receives keys. The shell is the program that understands commands. One terminal can run many shells, and a shell can run without a terminal, for example in a script."<br><em>Follow-up:</em> "Then what role does SSH play?"</li>
  <li><strong>Intermediate:</strong> "Why are there both <code>powershell</code> and <code>pwsh</code>?"<br><em>Sample:</em> "<code>powershell</code> is version 5.1, part of Windows, built on .NET Framework. <code>pwsh</code> is version 7, open source, running on all three systems. Different names let both be installed."<br><em>Follow-up:</em> "Your script must run in both. What do you watch out for?"</li>
  <li><strong>Hard:</strong> "A teammate's script works in Git Bash but fails on the server. What comes to mind?"<br><em>Sample:</em> "Git Bash is not Linux. I suspect CRLF line endings, upper and lower case in file names, or a tool that differs from the server's version. I run it in WSL2 or a container to reproduce it."<br><em>Follow-up:</em> "How could CI catch this earlier?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th><th>Where</th></tr></thead><tbody>
<tr><td>The PowerShell version</td><td><code>$PSVersionTable.PSVersion</code></td><td>PowerShell</td></tr>
<tr><td>The Windows version</td><td><code>ver</code></td><td><code>cmd</code></td></tr>
<tr><td>To jump from PowerShell into Ubuntu</td><td><code>wsl</code></td><td>PowerShell, <code>cmd</code></td></tr>
<tr><td>To call Windows' PowerShell from Ubuntu</td><td><code>powershell.exe -c 'Get-Date'</code></td><td>Ubuntu in WSL2</td></tr>
<tr><td>Open the current folder in File Explorer</td><td><code>explorer .</code></td><td>PowerShell, <code>cmd</code></td></tr>
<tr><td>Open a file in Notepad</td><td><code>notepad ghi-chu.txt</code></td><td>any shell on Windows</td></tr>
<tr><td>Leave the inner shell</td><td><code>exit</code></td><td>everywhere</td></tr>
</tbody></table>
<p>The first four rows were run for real while writing this lesson. The others open or close a window, so try them yourself.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> a Windows 10 or 11 machine. No administrator rights. If you only have a Mac or Linux, do step 5 and study the three outputs in the experiment.</p>
<ol>
  <li>Open Windows Terminal. Click the arrow next to the plus sign and open every shell you have as a tab. Write down each prompt.</li>
  <li>In each tab type exactly <code>echo %USERNAME% $env:USERNAME $USERNAME</code>. <strong>Guess</strong> the result before pressing Enter.</li>
  <li>In a PowerShell tab type <code>cmd</code>, then <code>powershell</code>, then <code>exit</code> twice. Draw which shell sits inside which at every step.</li>
  <li>Set the default shell for the work you do most, and say why in one sentence.</li>
  <li>On a Mac or Linux: <code>cat /etc/shells</code>, then type <code>sh</code>, try <code>echo $HOME</code>, <code>exit</code>. Did you have to relearn anything?</li>
</ol>
<p><strong>You pass when:</strong> given a screenshot of any prompt, you can say which shell it is, what it is for, and what the window around it is called.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Windows Terminal and PowerShell: what is the relation?<br>A. Windows Terminal is the newer version of PowerShell, with tabs<br>B. Terminal is a window; PowerShell is one of the shells that can run in it<br>C. PowerShell can only run when Windows Terminal is installed<br>D. They are two names for the same program</li>
  <li>You paste <code>export PORT=3000</code> and get an error saying <code>export</code> is not recognised. The prompt is <code>PS C:&#92;du-an&gt;</code>. What is the best fix?<br>A. Open the window again with administrator rights<br>B. Install the <code>export</code> program and add it to PATH<br>C. Write <code>$env:PORT = 3000</code>, the way PowerShell expects<br>D. Write <code>%PORT% = 3000</code>, because this is a Windows machine</li>
  <li>Why does switching shells feel harder on Windows than on a Mac?<br>A. cmd, PowerShell and bash are unrelated languages<br>B. A Mac comes with only one shell, so there is nothing to switch to<br>C. Windows allows a single shell per user account at any one time<br>D. Shells on Windows cannot start each other</li>
  <li>A deploy script will run on an Ubuntu server. Where should you try it on your Windows laptop first?<br>A. Git Bash, because it is also bash and starts faster<br>B. PowerShell 7, because it also runs on Linux<br>C. cmd, because every Windows machine has it<br>D. Ubuntu in WSL2</li>
  <li>Both <code>powershell</code> and <code>pwsh</code> work on a machine. What does that tell you?<br>A. Two versions are installed side by side: 5.1 and 7<br>B. <code>pwsh</code> is a short name for the same program<br>C. The older one should be uninstalled to avoid conflicts<br>D. <code>pwsh</code> is the copy that runs inside WSL2</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Terminal</span><span class="v">the window that shows text and receives keys; understands no commands</span></div>
  <div class="kv"><span class="k">Shell</span><span class="v">the program that reads and runs commands</span></div>
  <div class="kv"><span class="k">Windows Terminal</span><span class="v">Microsoft's new window, able to hold every shell</span></div>
  <div class="kv"><span class="k">Console host</span><span class="v">the old window, <code>conhost.exe</code></span></div>
  <div class="kv"><span class="k"><code>cmd</code></span><span class="v">the MS-DOS style shell; its script files end in <code>.bat</code></span></div>
  <div class="kv"><span class="k"><code>powershell</code> / <code>pwsh</code></span><span class="v">version 5.1, built in / version 7, installed separately</span></div>
  <div class="kv"><span class="k">Git Bash</span><span class="v">bash compiled for Windows, delivered with Git</span></div>
  <div class="kv"><span class="k">Backward compatibility</span><span class="v">new versions still let old things run</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> PowerShell also runs in the old console window, inside VS Code, or over SSH with no window at all.</li>
  <li><strong>C.</strong> The prompt starts with PS, so this is PowerShell. <code>export</code> belongs to bash and <code>%PORT%</code> belongs to cmd; neither problem is about permissions.</li>
  <li><strong>A.</strong> A Mac ships several shells, but the ones people use belong to one family and share the basic syntax.</li>
  <li><strong>D.</strong> Only WSL2 gives you a real Linux with the same tools as the server. Git Bash runs bash, but the programs around it are Windows programs.</li>
  <li><strong>A.</strong> Microsoft changed the name precisely so that both can live together. 5.1 is part of Windows; leave it alone.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Three different kinds: window, shell, text editor. Windows Terminal is a window; PowerShell is a shell; Notepad is a text editor.</li>
  <li>Windows has many shells because it adds new ones without removing old ones, and they are different languages.</li>
  <li>Mac and Linux have many shells too, but from one family and with a clear default.</li>
  <li>Your default: Windows Terminal, an Ubuntu tab for Linux and backend, a PowerShell 7 tab for Windows.</li>
  <li>A copied command fails: check that you are speaking to the right shell before you blame the command.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">20.2, a map of Windows for people who know Linux</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/terminal/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows Terminal</span><span class="lc-sub">installing, tabs, split panes, shortcuts</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/console/ecosystem-roadmap" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: the history of console and terminal</span><span class="lc-sub">why window and shell were once glued together, told by the team that built them</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell" target="_blank" rel="noopener">
  <span class="lc-ico">🔷</span>
  <span class="lc-body"><span class="lc-title">Microsoft: how PowerShell 5.1 and 7 differ</span><span class="lc-sub">the full list, for when a script works in one and fails in the other</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.1 · Làm chủ Windows bằng dòng lệnh</span>
<h2>Vì sao Windows có nhiều cửa sổ dòng lệnh thế?</h2>
<p class="lead">Terminal, Command Prompt, PowerShell xanh, PowerShell đen, Git Bash, Ubuntu, rồi cả Notepad. Mở máy Mac thì chỉ thấy một ứng dụng Terminal. Sao Windows rối vậy, và rốt cuộc phải dùng cái nào? Bài này trả lời thẳng câu đó, rồi cho bạn một cách nhìn để từ nay thấy cửa sổ nào cũng biết nó là gì.</p>
<div class="callout ok">
<p><strong>Trả lời ngắn, dùng được luôn hôm nay:</strong></p>
<ul>
  <li>Mở <strong>Windows Terminal</strong>. Đó là <em>cửa sổ</em>. Mọi shell đều chạy được bên trong nó, mỗi cái một thẻ.</li>
  <li>Học Linux, làm backend: thẻ <strong>Ubuntu</strong> (WSL2).</li>
  <li>Điều khiển chính Windows: thẻ <strong>PowerShell 7</strong>.</li>
  <li><code>cmd</code> và Git Bash: chỉ cần <em>đọc hiểu</em>, dùng khi có lý do. Notepad không phải terminal.</li>
</ul>
</div>
<h3>Ba loại đồ khác nhau, bị gọi chung một tên</h3>
<p>Nhầm lẫn bắt đầu từ chỗ người ta gọi mọi thứ có chữ trên nền đen là "terminal". Thật ra có ba loại, làm ba việc:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🪟</span><div class="lz-nbody"><div class="lz-ntitle">Cửa sổ (terminal)</div><div class="lz-nsub">Vẽ chữ lên màn hình, nhận phím bạn bấm. Không hiểu lệnh nào cả. Ví dụ: Windows Terminal, cửa sổ console cũ, khung terminal trong VS Code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧠</span><div class="lz-nbody"><div class="lz-ntitle">Shell</div><div class="lz-nsub">Đọc dòng bạn gõ, hiểu nó, chạy chương trình. Ví dụ: <code>cmd</code>, PowerShell, bash, zsh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📝</span><div class="lz-nbody"><div class="lz-ntitle">Trình soạn chữ</div><div class="lz-nsub">Mở và sửa tệp. Không chạy lệnh. Ví dụ: Notepad, VS Code, nano.</div></div></div>
</div>
<p>Hình dung: cửa sổ là <strong>điện thoại</strong>, shell là <strong>người ở đầu dây</strong>. Một chiếc điện thoại gọi được cho nhiều người, và một người nghe được từ nhiều điện thoại. Cho nên "Windows Terminal khác PowerShell thế nào" giống như hỏi "điện thoại khác bác sĩ thế nào".</p>
<h3>Thử cho thấy: một dòng, ba người nghe</h3>
<p>Đây là một dòng lệnh, gõ y hệt vào ba shell trên cùng một máy Windows 11. Nó chỉ xin in ra tên người dùng, viết theo ba kiểu cùng lúc:</p>
<pre><code class="language-text">echo %USERNAME% $env:USERNAME $USERNAME</code></pre>
<p>Trong <code>cmd</code>:</p>
<div class="out">an $env:USERNAME $USERNAME</div>
<p>Trong PowerShell:</p>
<div class="out">%USERNAME%
an</div>
<p>Trong Git Bash:</p>
<div class="out">%USERNAME% :USERNAME an</div>
<p>Mỗi shell chỉ nhận ra <strong>kiểu viết của mình</strong> và để nguyên, hoặc làm hỏng, hai kiểu còn lại. <code>cmd</code> hiểu <code>%USERNAME%</code>. PowerShell hiểu <code>$env:USERNAME</code>, và tách ba phần ra từng dòng; phần thứ ba là một biến chưa đặt nên không in gì. Bash hiểu <code>$USERNAME</code>, còn <code>$env</code> với nó là một biến rỗng nên chỉ còn sót lại <code>:USERNAME</code>.</p>
<p>Đó là gốc của phần lớn lỗi khi chép lệnh trên mạng: lệnh không sai, bạn nói đúng câu đó với nhầm người.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán lệnh bash vào PowerShell.</strong> <code>export PORT=3000</code>, <code>rm -rf node_modules</code>, dấu <code>&#92;</code> ở cuối dòng để viết tiếp: cả ba là của bash. PowerShell viết <code>$env:PORT = 3000</code>, <code>Remove-Item -Recurse -Force node_modules</code>, và dùng dấu huyền (backtick) ở cuối dòng. Trước khi dán, nhìn dấu nhắc xem mình đang ở shell nào. Khi hỏi AI, ghi rõ "tôi dùng PowerShell 7 trên Windows"; không ghi thì nó phải đoán, và thường đoán bash.</p></div>
<h3>Shell không cần cửa sổ</h3>
<p>Thêm một bằng chứng nữa rằng hai thứ tách rời. Ở đây ta vào máy Windows từ xa bằng SSH, không có cửa sổ nào được mở trên máy đó, rồi hỏi PowerShell "tổ tiên của bạn là ai":</p>
<pre><code class="language-powershell">$p = Get-CimInstance Win32_Process -Filter "ProcessId=$PID"
while ($p) { "{0,-6} {1}" -f $p.ProcessId, $p.Name; $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.ParentProcessId)" }</code></pre>
<div class="out">24068  powershell.exe
17396  cmd.exe
5412   sshd.exe
18940  sshd.exe
22560  sshd.exe
1352   services.exe
1224   wininit.exe</div>
<p>Đọc từ dưới lên: Windows (<code>wininit</code>, rồi <code>services</code>) bật dịch vụ <code>sshd</code>, <code>sshd</code> tự tách thêm bản để phục vụ phiên này, rồi bật <code>cmd</code>, và <code>cmd</code> bật PowerShell. Không thấy Windows Terminal đâu, mà shell vẫn chạy. Cửa sổ chỉ là chỗ để người nhìn.</p>
<h3>Vì sao Windows có nhiều đến vậy</h3>
<p>Vì Windows gần như không bao giờ bỏ đi thứ cũ. Có vô số công ty còn chạy tệp <code>.bat</code> viết từ hơn hai mươi năm trước; đổi <code>cmd</code> là làm hỏng việc của họ. Nên mỗi khi cần thứ tốt hơn, Microsoft <strong>đặt thêm bên cạnh</strong> chứ không thay.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1980s–90s</span><span class="lz-t"><code>cmd</code></span><span class="lz-d">giữ cách gõ của MS-DOS, để tệp cũ vẫn chạy</span></div>
  <div class="lz-step"><span class="lz-k">2006</span><span class="lz-t">Windows PowerShell</span><span class="lz-d">quản trị Windows bằng đối tượng, không phải chữ</span></div>
  <div class="lz-step"><span class="lz-k">2010s</span><span class="lz-t">Git Bash</span><span class="lz-d">dân lập trình cần git và lệnh kiểu Unix</span></div>
  <div class="lz-step"><span class="lz-k">2016–2020</span><span class="lz-t">WSL, WSL2</span><span class="lz-d">Linux thật ngay trong Windows</span></div>
  <div class="lz-step"><span class="lz-k">2018–2020</span><span class="lz-t">PowerShell 6 rồi 7</span><span class="lz-d">bản mới, chạy cả trên Mac và Linux</span></div>
  <div class="lz-step"><span class="lz-k">2019</span><span class="lz-t">Windows Terminal</span><span class="lz-d">một cửa sổ đẹp để chứa tất cả</span></div>
</div>
<p>Để ý hai dòng PowerShell. Bản 5.1 đi kèm Windows và Microsoft giữ nguyên để không làm hỏng gì; bản 7 phải cài riêng, có tên chương trình khác (<code>pwsh</code> thay vì <code>powershell</code>), nên <strong>hai bản sống cạnh nhau</strong>. Đó là lý do bạn thấy hai PowerShell.</p>
<p>Trên một máy Windows, hỏi xem đang có gì:</p>
<pre><code class="language-powershell">Get-Command cmd, powershell, pwsh, bash, wsl, wt, notepad -ErrorAction SilentlyContinue | Format-Table Name, Source</code></pre>
<div class="out">Name           Source
----           ------
cmd.exe        C:&#92;WINDOWS&#92;system32&#92;cmd.exe
powershell.exe C:&#92;WINDOWS&#92;System32&#92;WindowsPowerShell&#92;v1.0&#92;powershell.exe
pwsh.exe       C:&#92;Program Files&#92;PowerShell&#92;7&#92;pwsh.exe
bash.exe       C:&#92;Users&#92;an&#92;AppData&#92;Local&#92;Microsoft&#92;WindowsApps&#92;bash.exe
wsl.exe        C:&#92;WINDOWS&#92;system32&#92;wsl.exe
wt.exe         C:&#92;Users&#92;an&#92;AppData&#92;Local&#92;Microsoft&#92;WindowsApps&#92;wt.exe
notepad.exe    C:&#92;WINDOWS&#92;system32&#92;notepad.exe</div>
<p>Lệnh này bỏ qua những thứ chưa cài, nên máy bạn có thể ra danh sách khác. <code>wt</code> là Windows Terminal. Để ý dòng <code>bash</code>: đó là cửa vào <strong>WSL</strong>, không phải Git Bash. Máy đã cài Ubuntu thì gõ <code>bash</code> trong PowerShell là vào thẳng Ubuntu. Khi cài, Git chỉ thêm lệnh <code>git</code> vào PATH chứ không thêm <code>bash</code>, chính là để khỏi giành tên này. Muốn Git Bash thì mở nó từ Start hoặc từ một thẻ của Windows Terminal.</p>
<h3>Mac và Linux thật ra cũng có nhiều</h3>
<p>Hỏi một máy Mac xem nó có sẵn những shell nào:</p>
<pre><code class="language-bash">grep -v '^#' /etc/shells</code></pre>
<div class="out">
/bin/bash
/bin/csh
/bin/dash
/bin/ksh
/bin/sh
/bin/tcsh
/bin/zsh</div>
<p>Bảy shell, cài sẵn. Một máy Fedora thì:</p>
<pre><code class="language-bash">cat /etc/shells</code></pre>
<div class="out">/bin/sh
/bin/bash
/usr/bin/sh
/usr/bin/bash
/usr/bin/tmux
/bin/tmux
/usr/bin/zsh
/bin/zsh</div>
<p>Cửa sổ cũng nhiều: Mac có Terminal, iTerm2, Ghostty; Linux có GNOME Terminal, Konsole, Alacritty và nhiều nữa. Vậy sao <strong>trông</strong> ít hơn?</p>
<table><thead><tr><th>Điều khác nhau</th><th>Windows</th><th>macOS và Linux</th></tr></thead><tbody>
<tr><td>Các shell có họ hàng không?</td><td>không: <code>cmd</code>, PowerShell và bash là ba ngôn ngữ khác hẳn</td><td>có: <code>sh</code>, bash, zsh, dash, ksh cùng một họ (<code>csh</code>, <code>tcsh</code> là họ khác, nay ít ai dùng)</td></tr>
<tr><td>Lựa chọn mặc định</td><td>lâu nay không rõ, mỗi hướng dẫn nói một kiểu</td><td>rất rõ: Mac là zsh, đa số Linux là bash</td></tr>
<tr><td>Cửa sổ và shell</td><td>thời trước dính nhau, nên người ta tưởng là một</td><td>tách từ đầu, đổi cái này không ảnh hưởng cái kia</td></tr>
<tr><td>Đổi shell thì phải học lại?</td><td>gần như học lại từ đầu</td><td>gần như không</td></tr>
</tbody></table>
<p>Nói gọn: bên Mac và Linux, đổi shell giống như đổi giọng nói vùng miền. Bên Windows, đổi shell là <strong>đổi sang tiếng khác</strong>. Vì vậy bạn cảm thấy nhiều, và cảm giác đó đúng.</p>
<h3>Nhìn dấu nhắc là biết đang nói với ai</h3>
<table><thead><tr><th>Dấu nhắc trông như</th><th>Bạn đang ở</th><th>Viết tệp chạy đuôi gì</th></tr></thead><tbody>
<tr><td><code>C:&#92;Users&#92;an&gt;</code></td><td><code>cmd</code> (Command Prompt)</td><td><code>.bat</code>, <code>.cmd</code></td></tr>
<tr><td><code>PS C:&#92;Users&#92;an&gt;</code></td><td>PowerShell, chưa rõ 5.1 hay 7</td><td><code>.ps1</code></td></tr>
<tr><td><code>an@MAY MINGW64 ~</code> rồi <code>$</code> ở dòng dưới</td><td>Git Bash</td><td><code>.sh</code></td></tr>
<tr><td><code>an@may:~$</code></td><td>bash trong Ubuntu (WSL2), hoặc một máy Linux từ xa</td><td><code>.sh</code></td></tr>
</tbody></table>
<p>Dấu nhắc có thể đã bị trang trí lại. Muốn chắc thì hỏi. Trong PowerShell:</p>
<pre><code class="language-powershell">$PSVersionTable.PSVersion      # có số hiện ra: đang ở PowerShell; Major 5 là bản cũ, 7 là bản mới</code></pre>
<p>Trong bash:</p>
<pre><code class="language-bash">uname -s      # Linux: bash trong WSL. MINGW64_NT…: Git Bash</code></pre>
<h3>Từng cái một, nói gọn</h3>
<ul>
  <li><strong>Windows Terminal</strong> — cửa sổ mới, có thẻ, chia đôi, font đẹp. Từ Windows 11 bản 22H2, nó là cửa sổ mặc định khi bạn mở một shell. Máy cũ hơn thì cài miễn phí từ Microsoft Store.</li>
  <li><strong>Console host</strong> (<code>conhost.exe</code>) — cửa sổ cũ, viền đơn giản, không có thẻ. Vẫn còn đó cho chương trình cũ. Không cần chọn nó.</li>
  <li><strong>Command Prompt</strong> (<code>cmd.exe</code>) — <em>shell</em> cổ nhất. Đủ để chạy một lệnh, và để hiểu tệp <code>.bat</code> người khác viết.</li>
  <li><strong>Windows PowerShell 5.1</strong> — có sẵn trên mọi máy Windows. Dùng khi ở máy lạ, không cài được gì.</li>
  <li><strong>PowerShell 7</strong> — bản nên dùng hằng ngày. Dạy ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Bài 20.3</a>.</li>
  <li><strong>Git Bash</strong> — bash cùng vài công cụ Unix được biên dịch cho Windows, đi kèm Git. Tiện, nhưng <strong>không phải Linux</strong>: không có <code>apt</code>, không có Docker bên trong.</li>
  <li><strong>Ubuntu (WSL2)</strong> — Linux thật trong máy ảo nhẹ. Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-7-may-that-may-ao-container">Bài 15.7</a>.</li>
  <li><strong>PowerShell ISE</strong> — khung soạn script cũ, Microsoft không phát triển nữa. Bỏ qua, dùng VS Code.</li>
  <li><strong>Khung terminal trong VS Code</strong> — vẫn chỉ là <em>cửa sổ</em>. Góc trên bên phải của khung có menu để chọn shell bên trong.</li>
</ul>
<h3>Còn Notepad?</h3>
<p>Notepad là trình soạn chữ: mở tệp, sửa, lưu. Nó không chạy lệnh. Người ta hay thấy nó chung với terminal vì nhiều hướng dẫn viết "mở tệp cấu hình bằng Notepad". Trong mọi shell trên Windows, gõ <code>notepad ten-tep.txt</code> là mở được tệp ngay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lưu script bằng Notepad thành <code>chay.ps1.txt</code>.</strong> Notepad thích thêm đuôi <code>.txt</code>, còn File Explorer lại giấu đuôi tệp, nên bạn nhìn thấy <code>chay.ps1</code> mà nó không chạy. Khi lưu, chọn "All files" ở ô loại tệp. Và bật xem đuôi: File Explorer → View → Show → File name extensions. Với mã nguồn thì nên dùng VS Code luôn.</p></div>
<h3>Nên dùng cái nào, khi nào</h3>
<table><thead><tr><th>Bạn muốn</th><th>Dùng</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Theo khoá này, chạy Docker, backend, script <code>.sh</code></td><td>Ubuntu (WSL2)</td><td>giống máy chủ thật</td></tr>
<tr><td>Xem tiến trình, dịch vụ, cổng, nhật ký của Windows</td><td>PowerShell 7</td><td>thấy được mọi thứ của Windows</td></tr>
<tr><td>Ở máy lạ, không được cài gì</td><td>Windows PowerShell 5.1</td><td>máy nào cũng có</td></tr>
<tr><td>Chạy tệp <code>.bat</code>, làm theo hướng dẫn cũ</td><td><code>cmd</code></td><td>đúng thứ người viết đã dùng</td></tr>
<tr><td>Gõ <code>git</code> nhanh, máy chưa có WSL2</td><td>Git Bash</td><td>đi kèm Git, gần giống bash</td></tr>
<tr><td>Sửa nhanh một tệp chữ</td><td>Notepad</td><td>mở tức thì</td></tr>
<tr><td>Viết mã</td><td>VS Code, IntelliJ</td><td>có tô màu, gợi ý, gỡ lỗi</td></tr>
</tbody></table>
<p>Chưa biết chọn gì thì chọn theo một câu hỏi: <strong>thứ này cuối cùng chạy trên Linux hay Windows?</strong> Linux thì Ubuntu. Windows thì PowerShell 7. Hai thẻ cạnh nhau trong cùng một Windows Terminal, vậy là đủ cho cả khoá.</p>
<h3>Sắp xếp Windows Terminal trong hai phút</h3>
<ul>
  <li>Mở: phím Windows, gõ <code>terminal</code>, Enter.</li>
  <li>Chọn shell mặc định: <code>Ctrl</code> + <code>,</code> để mở Settings → Startup → <strong>Default profile</strong> → PowerShell (bản 7) hoặc Ubuntu.</li>
  <li><code>Ctrl</code> + <code>Shift</code> + <code>T</code>: thẻ mới. Mũi tên ⌄ cạnh dấu cộng: chọn shell khác.</li>
  <li><code>Alt</code> + <code>Shift</code> + <code>D</code>: chia đôi, tiện để một bên chạy máy chủ, một bên gõ lệnh.</li>
  <li>Dán: <code>Ctrl</code> + <code>V</code>. Trong Ubuntu, nếu không được thì <code>Ctrl</code> + <code>Shift</code> + <code>V</code>.</li>
</ul>
<p>Từ dòng lệnh cũng mở được:</p>
<pre><code class="language-powershell">wt                            # mở Windows Terminal
wt -p "Command Prompt"        # mở thẳng một shell theo tên
wt split-pane                 # chia đôi cửa sổ</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở mọi thứ bằng "Run as administrator" cho chắc.</strong> Cửa sổ quản trị viên cho lệnh của bạn toàn quyền, nên một lệnh sai, hay một gói cài về có mã độc, cũng có toàn quyền. Việc hằng ngày thì dùng cửa sổ thường. Chỉ mở cửa sổ quản trị cho đúng lệnh cần nó rồi đóng lại, giống như <code>sudo</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">Bài 4.4</a>.</p></div>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Nhóm thống nhất <strong>một</strong> shell cho script chung và ghi trong README. Script để trên máy chủ Linux thì viết bash và thử trong WSL2.</li>
  <li>Script quản trị Windows viết bằng PowerShell, chạy được cả khi không có cửa sổ nào (lịch chạy, SSH, CI).</li>
  <li>Trong báo lỗi, người ta ghi rõ hệ điều hành, shell và phiên bản. Thiếu dòng đó, người giúp phải đoán.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Terminal và shell khác nhau thế nào?"<br><em>Mẫu:</em> "Terminal là cửa sổ hiện chữ và nhận phím. Shell là chương trình hiểu lệnh. Một terminal chạy được nhiều shell, và shell chạy được cả khi không có terminal, ví dụ trong script."<br><em>Đào sâu:</em> "Vậy SSH đóng vai nào?"</li>
  <li><strong>Trung bình:</strong> "Vì sao có cả <code>powershell</code> và <code>pwsh</code>?"<br><em>Mẫu:</em> "<code>powershell</code> là bản 5.1 đi kèm Windows, dựa trên .NET Framework. <code>pwsh</code> là bản 7, mã nguồn mở, chạy trên cả ba hệ điều hành. Tên khác nhau để cài song song."<br><em>Đào sâu:</em> "Script của em cần chạy ở cả hai thì chú ý gì?"</li>
  <li><strong>Khó:</strong> "Đồng đội nói script chạy được trong Git Bash nhưng lên máy chủ thì hỏng. Em nghĩ tới gì?"<br><em>Mẫu:</em> "Git Bash không phải Linux. Em nghi xuống dòng CRLF, chữ hoa chữ thường trong tên tệp, hoặc lệnh có trên Git Bash nhưng khác bản trên máy chủ. Em chạy lại trong WSL2 hoặc container để tái hiện."<br><em>Đào sâu:</em> "Làm sao để CI bắt lỗi này trước?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th><th>Ở đâu</th></tr></thead><tbody>
<tr><td>Biết đang ở PowerShell bản nào</td><td><code>$PSVersionTable.PSVersion</code></td><td>PowerShell</td></tr>
<tr><td>Biết bản Windows</td><td><code>ver</code></td><td><code>cmd</code></td></tr>
<tr><td>Từ PowerShell nhảy sang Ubuntu</td><td><code>wsl</code></td><td>PowerShell, <code>cmd</code></td></tr>
<tr><td>Từ Ubuntu gọi PowerShell của Windows</td><td><code>powershell.exe -c 'Get-Date'</code></td><td>Ubuntu trong WSL2</td></tr>
<tr><td>Mở thư mục hiện tại bằng File Explorer</td><td><code>explorer .</code></td><td>PowerShell, <code>cmd</code></td></tr>
<tr><td>Mở tệp bằng Notepad</td><td><code>notepad ghi-chu.txt</code></td><td>mọi shell trên Windows</td></tr>
<tr><td>Thoát shell bên trong, về shell ngoài</td><td><code>exit</code></td><td>mọi nơi</td></tr>
</tbody></table>
<p>Bốn dòng đầu đã chạy thật khi soạn bài. Các dòng còn lại mở hoặc đóng cửa sổ, nên bạn tự thử.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một máy Windows 10 hoặc 11. Không cần quyền quản trị. Nếu chỉ có Mac hoặc Linux, làm bước 5 và đọc kỹ ba kết quả ở phần thí nghiệm.</p>
<ol>
  <li>Mở Windows Terminal. Bấm mũi tên cạnh dấu cộng, mở mỗi shell bạn có thành một thẻ. Ghi lại dấu nhắc của từng cái.</li>
  <li>Trong mỗi thẻ, gõ đúng dòng <code>echo %USERNAME% $env:USERNAME $USERNAME</code>. <strong>Đoán</strong> kết quả trước khi nhấn Enter.</li>
  <li>Trong thẻ PowerShell gõ <code>cmd</code>, rồi <code>powershell</code>, rồi <code>exit</code> hai lần. Vẽ ra giấy: shell nào đang nằm trong shell nào ở mỗi bước.</li>
  <li>Đặt shell mặc định theo việc bạn làm nhiều nhất, và nói vì sao bằng một câu.</li>
  <li>Trên Mac hoặc Linux: <code>cat /etc/shells</code>, rồi gõ <code>sh</code>, thử <code>echo $HOME</code>, <code>exit</code>. Có phải học lại gì không?</li>
</ol>
<p><strong>Đạt khi:</strong> đưa bạn ảnh chụp một dấu nhắc bất kỳ, bạn nói được nó là shell nào, dùng để làm gì, và cửa sổ quanh nó tên gì.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Windows Terminal và PowerShell có quan hệ gì?<br>A. Windows Terminal là bản mới hơn của PowerShell, có thêm thẻ<br>B. Terminal là cửa sổ; PowerShell là một trong các shell chạy được trong đó<br>C. PowerShell chỉ chạy được khi đã cài Windows Terminal<br>D. Đó là hai tên của cùng một chương trình</li>
  <li>Bạn dán <code>export PORT=3000</code> và bị báo không nhận ra <code>export</code>. Dấu nhắc là <code>PS C:&#92;du-an&gt;</code>. Cách sửa tốt nhất?<br>A. Mở lại cửa sổ bằng quyền quản trị<br>B. Cài chương trình <code>export</code> rồi thêm vào PATH<br>C. Viết <code>$env:PORT = 3000</code>, theo cách của PowerShell<br>D. Viết <code>%PORT% = 3000</code>, vì đây là máy Windows</li>
  <li>Vì sao đổi shell trên Windows thấy khó hơn trên Mac?<br>A. cmd, PowerShell và bash là các ngôn ngữ không họ hàng<br>B. Mac chỉ có một shell nên không có gì để đổi<br>C. Windows chỉ cho mỗi tài khoản dùng một shell tại một thời điểm<br>D. Các shell trên Windows không gọi được nhau</li>
  <li>Một script deploy sẽ chạy trên máy chủ Ubuntu. Trên laptop Windows, nên chạy thử ở đâu trước?<br>A. Git Bash, vì cũng là bash và mở nhanh hơn<br>B. PowerShell 7, vì nó cũng chạy trên Linux<br>C. cmd, vì máy Windows nào cũng có<br>D. Ubuntu trong WSL2</li>
  <li>Trên một máy, cả <code>powershell</code> lẫn <code>pwsh</code> đều chạy. Điều đó cho biết gì?<br>A. Có hai bản cài cạnh nhau: 5.1 và 7<br>B. <code>pwsh</code> là tên viết tắt của cùng chương trình đó<br>C. Nên gỡ bản cũ đi để tránh xung đột<br>D. <code>pwsh</code> là bản chạy bên trong WSL2</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Terminal</span><span class="v">cửa sổ hiện chữ và nhận phím; không hiểu lệnh</span></div>
  <div class="kv"><span class="k">Shell</span><span class="v">chương trình đọc và chạy lệnh</span></div>
  <div class="kv"><span class="k">Windows Terminal</span><span class="v">cửa sổ mới của Microsoft, chứa được mọi shell</span></div>
  <div class="kv"><span class="k">Console host</span><span class="v">cửa sổ cũ, <code>conhost.exe</code></span></div>
  <div class="kv"><span class="k"><code>cmd</code></span><span class="v">shell theo kiểu MS-DOS, tệp chạy <code>.bat</code></span></div>
  <div class="kv"><span class="k"><code>powershell</code> / <code>pwsh</code></span><span class="v">bản 5.1 có sẵn / bản 7 cài thêm</span></div>
  <div class="kv"><span class="k">Git Bash</span><span class="v">bash biên dịch cho Windows, đi kèm Git</span></div>
  <div class="kv"><span class="k">Tương thích ngược</span><span class="v">thứ mới ra vẫn để thứ cũ chạy được</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> PowerShell còn chạy được trong cửa sổ console cũ, trong VS Code, hoặc qua SSH mà không có cửa sổ nào.</li>
  <li><strong>C.</strong> Dấu nhắc bắt đầu bằng PS nên đây là PowerShell. <code>export</code> là của bash, <code>%PORT%</code> là của cmd; không liên quan gì tới quyền.</li>
  <li><strong>A.</strong> Mac cài sẵn nhiều shell, nhưng những shell hay dùng cùng một họ và chung cú pháp cơ bản.</li>
  <li><strong>D.</strong> Chỉ WSL2 cho bạn Linux thật với công cụ giống máy chủ. Git Bash có bash, nhưng các chương trình xung quanh là của Windows.</li>
  <li><strong>A.</strong> Microsoft đổi tên chính là để hai bản sống cạnh nhau. Bản 5.1 là một phần của Windows, cứ để yên.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ba loại khác nhau: cửa sổ, shell, trình soạn chữ. Windows Terminal là cửa sổ; PowerShell là shell; Notepad là trình soạn chữ.</li>
  <li>Windows có nhiều shell vì nó thêm thứ mới mà không bỏ thứ cũ, và các shell đó là những ngôn ngữ khác nhau.</li>
  <li>Mac và Linux cũng có nhiều shell, nhưng cùng một họ và mặc định rõ ràng.</li>
  <li>Mặc định của bạn: Windows Terminal, thẻ Ubuntu cho Linux và backend, thẻ PowerShell 7 cho Windows.</li>
  <li>Lệnh chép về không chạy: kiểm xem mình có nói với đúng shell không, trước khi nghi ngờ lệnh.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">20.2, bản đồ Windows cho người biết Linux</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/terminal/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows Terminal</span><span class="lc-sub">cài đặt, thẻ, chia đôi, phím tắt</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/console/ecosystem-roadmap" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: lịch sử console và terminal</span><span class="lc-sub">vì sao cửa sổ và shell từng dính vào nhau, do chính nhóm làm ra kể</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell" target="_blank" rel="noopener">
  <span class="lc-ico">🔷</span>
  <span class="lc-body"><span class="lc-title">Microsoft: PowerShell 5.1 khác 7 ở đâu</span><span class="lc-sub">danh sách đầy đủ, để tra khi script chạy bản này mà hỏng bản kia</span></span>
</a>
</div>
`,
};
