export default {
  title: "22.8 — Tools worth installing, and how not to install a fake|||22.8 — Công cụ đáng cài thêm, và cách không cài nhầm hàng giả",
  slug: "lnx-22-8-cong-cu-cai-them",
  type: 'LESSON',
  isFreePreview: true,
  description: "Sysinternals, htop, btop, lnav, DBeaver, Wireshark: mỗi cái trả lời câu gì, giấy phép ra sao, trang chính thức ở đâu, kiểm mã băm và chữ ký thế nào.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.8 · The tools already on your machine</span>
<h2>Tools worth installing, and how not to install a fake</h2>
<p class="lead">What is built in solves most cases. But a few tools live on every repair person's machine, because they answer questions the built-in ones cannot. They are also so famous that <strong>people make fakes of them</strong>. So this lesson has two halves: what to install, and how to be sure that you downloaded the real thing.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Tell when the built-in tools are enough and when to install something.</li>
  <li>Choose one tool per kind of question instead of installing a dozen.</li>
  <li>Find the official site, read the licence, check a hash or a signature.</li>
  <li>Know in advance which tools expose data and which need permission.</li>
</ul>
</div>
<p><strong>We installed nothing to write this lesson.</strong> The home pages and licences below were opened and read on 28 December 2026. Only <code>btop</code> was already present on our Fedora test machine. The others we <strong>did not use while writing</strong>: their descriptions come from the official pages.</p>
<h3>To install or not to install?</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Built-in tools can answer it</span><span class="lz-t">stop there</span><span class="lz-d">install nothing</span></div>
  <div class="lz-step"><span class="lz-k">Needed <strong>once</strong>, someone else's machine</span><span class="lz-t">a version that runs without installing</span><span class="lz-d">delete it afterwards</span></div>
  <div class="lz-step"><span class="lz-k">Needed <strong>every week</strong>, your own machine</span><span class="lz-t">install from the official repository</span><span class="lz-d">updates included</span></div>
  <div class="lz-step"><span class="lz-k">A company's or school's machine</span><span class="lz-t">ask first</span><span class="lz-d">it may be forbidden</span></div>
</div>
<p>On someone else's machine leave as little behind as possible. A strange program there today is a question next week.</p>
<h3>Seven tools, seven questions</h3>
<table><thead><tr><th>Tool</th><th>Answers</th><th>Runs on</th><th>Licence</th></tr></thead><tbody>
<tr><td><strong>Process Explorer</strong></td><td>whose process is this, which files does it hold</td><td>Windows</td><td>Sysinternals: free to use, not to redistribute</td></tr>
<tr><td><strong>Autoruns</strong></td><td>everything that starts by itself, even where Task Manager does not look</td><td>Windows</td><td>Sysinternals</td></tr>
<tr><td><strong>Process Monitor</strong></td><td>which files and registry keys did this program just touch</td><td>Windows</td><td>Sysinternals</td></tr>
<tr><td><strong>htop, btop</strong></td><td>like <code>top</code>, but readable, coloured, clickable</td><td>Linux, macOS</td><td>GPL v2 (htop), Apache 2.0 (btop)</td></tr>
<tr><td><strong>lnav</strong></td><td>merges several logs into one timeline</td><td>Linux, macOS</td><td>BSD with two clauses</td></tr>
<tr><td><strong>DBeaver Community</strong></td><td>opens many kinds of databases in one window</td><td>all three</td><td>Apache 2.0</td></tr>
<tr><td><strong>Wireshark</strong></td><td>every packet that crosses the network</td><td>all three</td><td>GPL v2</td></tr>
</tbody></table>
<p>"Free" has several meanings. GPL, Apache and BSD are <strong>open source</strong>: you may use, copy and change under the conditions written there. Sysinternals is free but <strong>not</strong> open: its terms let you install and use any number of copies, but not publish them for others to download. To share it, send the link to the official page.</p>
<h3>Three steps before installing anything</h3>
<p><strong>Step 1: ask the software repository, not the search box.</strong> The first search result may be an advert leading to a fake site. The system's repository already knows the home page and the licence. On Fedora:</p>
<pre><code class="language-bash">dnf -q repoquery --cacheonly --latest-limit=1 --qf '%{name} | %{license} | %{url}&#92;n' btop htop lnav | column -t -s'|'</code></pre>
<div class="out">btop    Apache-2.0 AND ISC AND MIT AND LicenseRef-Fedora-Public-Domain    https://github.com/aristocratos/btop
htop    GPL-2.0-or-later                                                  https://htop.dev/
lnav    LicenseRef-Callaway-BSD                                           http://lnav.org</div>
<p>Homebrew for macOS has a public data page that you can ask without installing anything:</p>
<pre><code class="language-bash">for t in htop btop lnav; do curl -s https://formulae.brew.sh/api/formula/$t.json | jq -r '[.name, .license, .homepage] | @tsv'; done</code></pre>
<div class="out">htop	GPL-2.0-or-later	https://htop.dev/
btop	Apache-2.0	https://github.com/aristocratos/btop
lnav	BSD-2-Clause	https://lnav.org/</div>
<p>Two independent repositories name the same home page. That is good evidence. On Windows, <code>winget show</code> gives the same kind of information.</p>
<p><strong>Step 2: install from the repository if you can.</strong> It lets you update and remove things cleanly later (this block was not run, because we installed nothing):</p>
<pre><code class="language-bash"><span class="tok-comment"># Windows</span>
winget show --id Microsoft.Sysinternals.ProcessExplorer -e      # read first: source, licence
winget install --id Microsoft.Sysinternals.ProcessExplorer -e
<span class="tok-comment"># macOS</span>
brew info btop                                                  # read first
brew install btop
<span class="tok-comment"># Fedora, Ubuntu</span>
sudo dnf install btop htop lnav
sudo apt install btop htop lnav</code></pre>
<p><strong>Step 3: if you must download a file, check it.</strong> Makers often publish a hash beside the download button. Here is the test on a sample file, and again after changing the file a little:</p>
<pre><code class="language-bash">echo 'bo cai mau' &gt; bo-cai.zip; shasum -a 256 bo-cai.zip &gt; ma.txt      # the maker publishes this code
shasum -a 256 -c ma.txt
echo 'them mot chu' &gt;&gt; bo-cai.zip      # the file changed on its way
shasum -a 256 -c ma.txt 2&gt; /dev/null</code></pre>
<div class="out">bo-cai.zip: OK
bo-cai.zip: FAILED</div>
<p>A few extra letters, and it says <code>FAILED</code>. On Windows an <code>.exe</code> may carry a <strong>signature</strong>:</p>
<pre><code class="language-powershell">Get-AuthenticodeSignature C:&#92;Windows&#92;System32&#92;notepad.exe | Format-List Status, @{n='AiKy';e={$_.SignerCertificate.Subject -replace ',.*'}}</code></pre>
<div class="out">Status : Valid
AiKy   : CN=Microsoft Windows</div>
<p>(<code>AiKy</code> means "who signed".) <code>Valid</code>, together with the name of the maker you expect, is reassuring. Read the <strong>name of the signer</strong>, not just the word Valid: a valid signature from a strange company is still a stranger's.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a hash taken from the same fake site.</strong> A fake site publishes a hash too, and it matches the fake file perfectly. A hash proves that "the file was not damaged on the way", it does <strong>not</strong> prove that the site is real. The address must come from another source: a repository, the maker's documentation, or this lesson.</p></div>
<h3>Which one for what</h3>
<p><strong>Process Explorer, instead of Task Manager.</strong> Two things it does better: it finds quickly who has a file open, and it shows which process started which. Run <code>procexp.exe</code> directly, no installation. According to its download page it now needs Windows 11 or later.</p>
<p><strong>Autoruns, when something strange starts by itself.</strong> Microsoft says that it has the most comprehensive knowledge of auto-starting locations. Switch on <strong>Hide Signed Microsoft Entries</strong> first and the list shrinks from hundreds to dozens. Untick to disable; do not delete.</p>
<p><strong>Process Monitor, when "it fails and does not say why".</strong> It records every access to files and the registry. Set a filter for the program's name <strong>first</strong>, because without one you get tens of thousands of lines a minute.</p>
<p><strong>btop or htop.</strong> Choose one, you do not need both. In <code>htop</code>, <code>F6</code> picks the sort column, <code>F5</code> shows the tree, <code>F9</code> sends a stop signal.</p>
<p><strong>lnav, as soon as you have two log files.</strong> Point it at a folder; it recognises the formats and sorts all lines by time. The problem of the two notebooks in <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">Lesson 22.6</a> was made for it.</p>
<p><strong>DBeaver, when you want to see data as a table.</strong> Learn <code>psql</code> first (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Lesson 19.7</a>), because servers only have <code>psql</code>. For real data, give DBeaver a <strong>read-only</strong> account: one wrong click in a table is an update command.</p>
<p><strong>Wireshark, when everything else has failed.</strong> It shows single packets. Most network cases are solved with <code>ping</code>, <code>curl</code> and <code>dig</code> long before you need it (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Lesson 21.5</a>).</p>
<pre><code class="language-bash">handle.exe bao-cao.docx                  # who holds this file
autorunsc.exe -a * -m -c &gt; tu-chay.csv   # everything that starts by itself, minus Microsoft
lnav /var/log/nginx/ app.log             # merge several logs by time</code></pre>
<p>These three commands were not run; they follow each tool's documentation.</p>
<div class="callout danger">
<p><strong>Wireshark: capture only on your own network, or with written permission.</strong> Listening to other people's traffic can be a crime, even if you are "just curious". A capture contains addresses, site names and possibly content. Files saved by Process Monitor and Process Explorer deserve the same care: the Sysinternals terms say plainly that they may contain sensitive information.</p>
</div>
<h3>Three things not to install</h3>
<ul>
  <li>"Cleaner and booster" suites. You already learned to do their work by hand in Chapter 21.</li>
  <li>"Automatic driver updaters". Drivers come from Windows Update or the computer's maker.</li>
  <li>"Unlocked" versions of paid software. The person who cracked it gives it away for nothing, and takes something back in another way.</li>
</ul>
<h3>What to tell the person</h3>
<p>"I am going to run a Microsoft tool to see what starts by itself on your computer. It needs no installation, and I will delete it when we are done. I am not taking any files with me." Say it before, not after they ask.</p>
<h3>When to stop and ask</h3>
<ul>
  <li>The antivirus blocks your tool: stop and check the source again. Do not switch the antivirus off to make it run.</li>
  <li>No repository has it and only one unknown site is left: do not install it.</li>
  <li>The machine is managed by a company: ask IT, even for tools from Microsoft.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🌐</span><div class="lz-nbody"><div class="lz-ntitle">Sysinternals Live</div><div class="lz-nsub">Run the tools straight from Microsoft's address <code>live.sysinternals.com</code>. Good for a machine you examine once.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle"><code>autorunsc</code></div><div class="lz-nsub">The command version of Autoruns, exports CSV. Save one while the machine is healthy and compare next month.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Read a licence in three minutes</div><div class="lz-nsub">Look for three answers: may I use it at work, may I share it, does it send data anywhere.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔌</span><div class="lz-nbody"><div class="lz-ntitle">Browser extensions</div><div class="lz-nsub">They are software too, and often may read every page you open. Check them like a program.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Why is installing from a repository better than downloading a file?"<br><em>Sample:</em> "The repository is signed, knows the home page, and updates and removes with one command. Nobody reminds you of a patch for a file you downloaded by hand."<br><em>Follow-up:</em> "Has a repository ever delivered malware?"</li>
  <li><strong>Intermediate:</strong> "The hash matches. Is the file safe?"<br><em>Sample:</em> "I only know that it equals the file on that site. Whether it is safe depends on whether the site is real and the maker trustworthy. I also check the signature."<br><em>Follow-up:</em> "Does a valid signature mean that there is no malware?"</li>
  <li><strong>Hard:</strong> "A customer does not allow any installation on the server. How do you find the fault?"<br><em>Sample:</em> "With what is there: journalctl, ss, <code>/proc</code>. If I need more, I copy the logs to my machine after removing private data and open them in lnav."<br><em>Follow-up:</em> "What if logs may not leave the server either?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Command</th></tr></thead><tbody>
<tr><td>Home page and licence, Windows</td><td><code>winget show --id … -e</code></td></tr>
<tr><td>The same, macOS</td><td><code>brew info …</code></td></tr>
<tr><td>The same, Fedora and Ubuntu</td><td><code>dnf info …</code>, <code>apt show …</code></td></tr>
<tr><td>A hash</td><td><code>Get-FileHash</code>, <code>shasum -a 256</code>, <code>sha256sum</code></td></tr>
<tr><td>Who signed an <code>.exe</code></td><td><code>Get-AuthenticodeSignature</code></td></tr>
<tr><td>Remove what you no longer use</td><td><code>winget uninstall</code>, <code>brew uninstall</code>, <code>sudo dnf remove</code></td></tr>
</tbody></table>
<p>Really run: asking Fedora's repository, asking Homebrew's data page, the hash test, the signature. No installation command was run, nor the three commands of the tools.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine. Install nothing before step 4.</p>
<ol>
  <li>Write down three questions about your machine that you could not answer this week. Which can the built-in tools answer?</li>
  <li>Choose <strong>one</strong> tool for what is left. Find its home page through a repository, not a search engine.</li>
  <li>Read its licence and answer the three questions from Going further.</li>
  <li>Install it from the repository. Use it to answer exactly the question from step 1.</li>
  <li>Decide: keep or remove? If remove, do it now.</li>
</ol>
<p><strong>Done when:</strong> you can say why you installed it, where it came from, and who is allowed to use it.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>The hash of your download matches the one on the page. What has been proven?<br>A. The page belongs to the real maker<br>B. The file has no malware<br>C. The file is the same as the one on that page<br>D. The maker checked the file before publishing it there</li>
  <li>You examine a neighbour's PC once and need to know who holds a file. What do you do?<br>A. Use what is built in, or a tool that needs no installation<br>B. Install the whole Sysinternals set and leave it there<br>C. Install Wireshark<br>D. Take the file home and look at it there</li>
  <li>Where should the address of a tool's home page come from?<br>A. The first advert in a search engine<br>B. A comment under a video<br>C. Whichever site offers the fastest download<br>D. The system's repository or the maker's documentation</li>
  <li>Sysinternals tools are free. May you upload them to your own website for friends?<br>A. Yes, free means open source<br>B. No, its terms do not allow redistribution; send the link<br>C. Yes, if you mention Microsoft<br>D. Only after changing the file's name and icon</li>
  <li>The antivirus blocks a tool you just downloaded. What is the right reaction?<br>A. Switch the antivirus off for five minutes<br>B. Stop and check where the file came from<br>C. Rename the file so that it is not recognised<br>D. Try the same download in another browser</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Repository</span><span class="v">the place where a system gets checked and signed packages, such as <code>dnf</code>, <code>apt</code>, <code>winget</code>, <code>brew</code></span></div>
  <div class="kv"><span class="k">Hash</span><span class="v">a short string calculated from a file; change one letter and the whole string changes</span></div>
  <div class="kv"><span class="k">Digital signature</span><span class="v">proof of who published a file and that nobody changed it</span></div>
  <div class="kv"><span class="k">Open source</span><span class="v">anyone may read the code, and use and change it under the licence's conditions</span></div>
  <div class="kv"><span class="k">Packet</span><span class="v">a small piece of data travelling over a network</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> A fake page can publish a matching hash for its fake file.</li>
  <li><strong>A.</strong> Resource Monitor can answer it. Leave as little behind as possible.</li>
  <li><strong>D.</strong> Repositories record the home page of every package.</li>
  <li><strong>B.</strong> Free to use is not the same as free to publish.</li>
  <li><strong>B.</strong> Check source and signature first. Famous tools are often faked.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Ask first: can the built-in tools answer it?</li>
  <li>One tool per question. Do not install the whole set.</li>
  <li>Repository first, home page second, an advert never.</li>
  <li>A matching hash means an intact file, not a genuine site.</li>
  <li>Free is not the same as open source. Read the licence before you share.</li>
  <li>Capture packets only where you are allowed to.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-9-lab-sau-viec">22.9, the practice room with six jobs</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/sysinternals/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Sysinternals</span><span class="lc-sub">the official site; terms under License</span></span>
</a>
<a class="link-card" href="https://htop.dev" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">htop</span><span class="lc-sub">home page</span></span>
</a>
<a class="link-card" href="https://github.com/aristocratos/btop" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">btop</span><span class="lc-sub">home page</span></span>
</a>
<a class="link-card" href="https://docs.lnav.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">lnav</span><span class="lc-sub">documentation</span></span>
</a>
<a class="link-card" href="https://dbeaver.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">DBeaver Community</span><span class="lc-sub">home page of the open-source version</span></span>
</a>
<a class="link-card" href="https://www.wireshark.org" target="_blank" rel="noopener">
  <span class="lc-ico">🦈</span>
  <span class="lc-body"><span class="lc-title">Wireshark</span><span class="lc-sub">home page</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.8 · Công cụ có sẵn trên máy</span>
<h2>Những công cụ đáng cài thêm, và cách không cài nhầm hàng giả</h2>
<p class="lead">Có sẵn đã đủ cho phần lớn ca. Nhưng có vài công cụ mà dân sửa máy nào cũng có, vì chúng trả lời được câu mà đồ có sẵn đành chịu. Chúng cũng nổi tiếng tới mức <strong>bị làm giả</strong>. Vì vậy bài này có hai nửa: cài gì, và làm sao chắc rằng mình tải đúng thứ thật.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Biết khi nào đồ có sẵn là đủ, khi nào mới cần cài thêm.</li>
  <li>Chọn đúng một công cụ cho mỗi loại câu hỏi, thay vì cài cả chục.</li>
  <li>Tìm trang chính thức, đọc giấy phép và kiểm mã băm hoặc chữ ký.</li>
  <li>Biết trước công cụ nào lộ dữ liệu, công cụ nào cần xin phép.</li>
</ul>
</div>
<p><strong>Bọn mình không cài gì để soạn bài này.</strong> Trang chủ và giấy phép dưới đây đều đã mở ra đọc ngày 28/12/2026. Riêng <code>btop</code> có sẵn trên máy Fedora thử nghiệm. Các công cụ còn lại, bọn mình <strong>chưa tự dùng để viết bài</strong>: phần mô tả lấy từ trang chính thức.</p>
<h3>Cài hay không cài?</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đồ có sẵn trả lời được</span><span class="lz-t">dừng ở đó</span><span class="lz-d">đừng cài</span></div>
  <div class="lz-step"><span class="lz-k">Cần làm <strong>một lần</strong>, máy của người khác</span><span class="lz-t">bản chạy không cần cài</span><span class="lz-d">xong thì xoá</span></div>
  <div class="lz-step"><span class="lz-k">Cần <strong>hằng tuần</strong>, máy của mình</span><span class="lz-t">cài từ kho chính thức</span><span class="lz-d">có cập nhật tự động</span></div>
  <div class="lz-step"><span class="lz-k">Máy công ty, máy trường</span><span class="lz-t">hỏi trước</span><span class="lz-d">có thể bị cấm</span></div>
</div>
<p>Khám máy hộ người khác thì để lại càng ít càng tốt. Một chương trình lạ trên máy người ta hôm nay là một câu hỏi tuần sau.</p>
<h3>Bảy công cụ, bảy câu hỏi</h3>
<table><thead><tr><th>Công cụ</th><th>Trả lời câu</th><th>Chạy trên</th><th>Giấy phép</th></tr></thead><tbody>
<tr><td><strong>Process Explorer</strong></td><td>tiến trình này của ai, đang giữ tệp nào</td><td>Windows</td><td>Sysinternals: dùng miễn phí, không được phát tán lại</td></tr>
<tr><td><strong>Autoruns</strong></td><td>mọi thứ tự chạy, kể cả chỗ Task Manager không thấy</td><td>Windows</td><td>Sysinternals</td></tr>
<tr><td><strong>Process Monitor</strong></td><td>chương trình này vừa đụng tệp nào, khoá registry nào</td><td>Windows</td><td>Sysinternals</td></tr>
<tr><td><strong>htop, btop</strong></td><td>như <code>top</code> nhưng dễ đọc, có màu, bấm được</td><td>Linux, macOS</td><td>GPL v2 (htop), Apache 2.0 (btop)</td></tr>
<tr><td><strong>lnav</strong></td><td>gộp nhiều tệp log thành một dòng thời gian</td><td>Linux, macOS</td><td>BSD hai điều khoản</td></tr>
<tr><td><strong>DBeaver Community</strong></td><td>mở nhiều loại cơ sở dữ liệu bằng một cửa sổ</td><td>cả ba</td><td>Apache 2.0</td></tr>
<tr><td><strong>Wireshark</strong></td><td>từng gói tin đi qua mạng</td><td>cả ba</td><td>GPL v2</td></tr>
</tbody></table>
<p>"Miễn phí" có nhiều nghĩa. GPL, Apache, BSD là <strong>mã nguồn mở</strong>: dùng, sao chép, sửa đều được theo điều kiện ghi trong đó. Sysinternals thì miễn phí nhưng <strong>không</strong> mở: điều khoản cho cài và dùng bao nhiêu bản tuỳ ý, không cho đăng lại cho người khác tải. Muốn chia sẻ thì gửi link trang chính thức.</p>
<h3>Ba bước trước khi cài bất cứ thứ gì</h3>
<p><strong>Bước 1: hỏi kho phần mềm, đừng hỏi ô tìm kiếm.</strong> Kết quả đầu tiên trên máy tìm kiếm có thể là quảng cáo trỏ tới trang giả. Kho của hệ điều hành ghi sẵn trang chủ và giấy phép. Trên Fedora:</p>
<pre><code class="language-bash">dnf -q repoquery --cacheonly --latest-limit=1 --qf '%{name} | %{license} | %{url}&#92;n' btop htop lnav | column -t -s'|'</code></pre>
<div class="out">btop    Apache-2.0 AND ISC AND MIT AND LicenseRef-Fedora-Public-Domain    https://github.com/aristocratos/btop
htop    GPL-2.0-or-later                                                  https://htop.dev/
lnav    LicenseRef-Callaway-BSD                                           http://lnav.org</div>
<p>Homebrew trên macOS có trang dữ liệu công khai, hỏi được mà không cần cài gì:</p>
<pre><code class="language-bash">for t in htop btop lnav; do curl -s https://formulae.brew.sh/api/formula/$t.json | jq -r '[.name, .license, .homepage] | @tsv'; done</code></pre>
<div class="out">htop	GPL-2.0-or-later	https://htop.dev/
btop	Apache-2.0	https://github.com/aristocratos/btop
lnav	BSD-2-Clause	https://lnav.org/</div>
<p>Hai kho độc lập nói cùng một trang chủ. Đó là một bằng chứng tốt. Trên Windows, <code>winget show</code> cho cùng loại thông tin.</p>
<p><strong>Bước 2: cài từ kho nếu có.</strong> Kho giúp bạn cập nhật và gỡ sạch về sau (khối này chưa chạy, vì bọn mình không cài gì):</p>
<pre><code class="language-bash"><span class="tok-comment"># Windows</span>
winget show --id Microsoft.Sysinternals.ProcessExplorer -e      # đọc trước: nguồn, giấy phép
winget install --id Microsoft.Sysinternals.ProcessExplorer -e
<span class="tok-comment"># macOS</span>
brew info btop                                                  # đọc trước
brew install btop
<span class="tok-comment"># Fedora, Ubuntu</span>
sudo dnf install btop htop lnav
sudo apt install btop htop lnav</code></pre>
<p><strong>Bước 3: nếu buộc phải tải tệp, kiểm nó.</strong> Hãng thường đăng mã băm cạnh nút tải. Đây là phép thử với một tệp mẫu, rồi thử sửa tệp đi một chữ:</p>
<pre><code class="language-bash">echo 'bo cai mau' &gt; bo-cai.zip; shasum -a 256 bo-cai.zip &gt; ma.txt      # hãng đăng mã này
shasum -a 256 -c ma.txt
echo 'them mot chu' &gt;&gt; bo-cai.zip      # tệp bị đổi trên đường tải
shasum -a 256 -c ma.txt 2&gt; /dev/null</code></pre>
<div class="out">bo-cai.zip: OK
bo-cai.zip: FAILED</div>
<p>Chỉ thêm vài chữ là <code>FAILED</code>. Trên Windows, tệp <code>.exe</code> có thể có <strong>chữ ký</strong>:</p>
<pre><code class="language-powershell">Get-AuthenticodeSignature C:&#92;Windows&#92;System32&#92;notepad.exe | Format-List Status, @{n='AiKy';e={$_.SignerCertificate.Subject -replace ',.*'}}</code></pre>
<div class="out">Status : Valid
AiKy   : CN=Microsoft Windows</div>
<p><code>Valid</code> và tên người ký đúng là hãng bạn chờ thì yên tâm. Đọc <strong>tên người ký</strong>, đừng chỉ đọc chữ Valid: chữ ký hợp lệ của một công ty lạ vẫn là của người lạ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mã băm lấy từ cùng một trang giả.</strong> Trang giả cũng đăng mã băm, và mã đó khớp hoàn hảo với tệp giả. Mã băm chứng minh "tệp không hỏng trên đường tải", nó <strong>không</strong> chứng minh trang đó là thật. Địa chỉ trang phải đến từ một nguồn khác: kho phần mềm, tài liệu của hãng, hoặc bài học này.</p></div>
<h3>Dùng cái gì cho việc gì</h3>
<p><strong>Process Explorer, thay Task Manager.</strong> Hai việc nó làm tốt hơn: tìm nhanh ai đang mở một tệp, và cho thấy tiến trình nào do tiến trình nào sinh ra. Chạy thẳng <code>procexp.exe</code>, không cần cài. Chỉ có ở Windows 11 trở lên theo trang tải hiện tại.</p>
<p><strong>Autoruns, khi máy có thứ lạ tự chạy.</strong> Microsoft gọi nó là công cụ biết nhiều chỗ tự khởi động nhất. Bật <strong>Hide Signed Microsoft Entries</strong> trước, danh sách từ vài trăm còn vài chục. Bỏ dấu để tắt; đừng xoá.</p>
<p><strong>Process Monitor, khi "nó báo lỗi mà không nói vì sao".</strong> Nó ghi mọi lần đọc ghi tệp và registry. Đặt bộ lọc theo tên chương trình <strong>trước</strong>, vì không lọc thì có hàng chục nghìn dòng mỗi phút.</p>
<p><strong>btop hoặc htop.</strong> Chọn một, không cần cả hai. Trong <code>htop</code>, <code>F6</code> chọn cột xếp, <code>F5</code> hiện dạng cây, <code>F9</code> gửi tín hiệu dừng.</p>
<p><strong>lnav, khi có từ hai tệp log trở lên.</strong> Chỉ nó vào một thư mục, nó tự nhận định dạng và xếp mọi dòng theo giờ. Bài toán hai cuốn sổ ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">Bài 22.6</a> sinh ra để dành cho nó.</p>
<p><strong>DBeaver, khi muốn thấy dữ liệu bằng bảng.</strong> Học <code>psql</code> trước (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Bài 19.7</a>), vì máy chủ chỉ có <code>psql</code>. Với dữ liệu thật, tạo tài khoản <strong>chỉ đọc</strong> cho DBeaver: một cú bấm nhầm trong bảng là một lệnh sửa.</p>
<p><strong>Wireshark, khi mọi cách khác đã hết.</strong> Nó cho thấy từng gói tin. Phần lớn ca mạng giải được bằng <code>ping</code>, <code>curl</code> và <code>dig</code> trước khi cần tới nó (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Bài 21.5</a>).</p>
<pre><code class="language-bash">handle.exe bao-cao.docx                  # ai đang giữ tệp này
autorunsc.exe -a * -m -c &gt; tu-chay.csv   # mọi thứ tự chạy, bỏ của Microsoft
lnav /var/log/nginx/ app.log             # gộp nhiều log theo giờ</code></pre>
<p>Ba lệnh trên chưa chạy, theo tài liệu của từng công cụ.</p>
<div class="callout danger">
<p><strong>Wireshark: chỉ bắt gói trên mạng của mình hoặc khi được phép bằng văn bản.</strong> Nghe lưu lượng của người khác có thể phạm luật, kể cả khi bạn "chỉ tò mò". Tệp bắt được chứa địa chỉ, tên trang và có thể cả nội dung. Tệp ghi của Process Monitor và Process Explorer cũng vậy: điều khoản Sysinternals nói rõ chúng có thể chứa thông tin nhạy cảm.</p>
</div>
<h3>Ba thứ đừng cài</h3>
<ul>
  <li>"Dọn rác, tăng tốc máy" nhiều chức năng trong một. Việc nó làm bạn đã biết làm bằng tay ở Chương 21.</li>
  <li>"Tự cập nhật driver". Driver lấy từ Windows Update hoặc hãng máy.</li>
  <li>Bản "đã mở khoá" của phần mềm trả tiền. Người bẻ khoá cho không bạn, và họ lấy lại bằng cách khác.</li>
</ul>
<h3>Nói gì với người nhờ</h3>
<p>"Em chạy một công cụ của Microsoft để xem máy anh có gì tự khởi động. Nó không cần cài, xem xong em xoá. Em không mang tệp nào về." Nói trước khi làm, không phải sau khi bị hỏi.</p>
<h3>Khi nào dừng và hỏi</h3>
<ul>
  <li>Phần mềm diệt virus chặn công cụ của bạn: dừng, kiểm lại nguồn. Đừng tắt diệt virus để chạy cho được.</li>
  <li>Kho không có gói, chỉ còn một trang lạ: đừng cài.</li>
  <li>Máy có quản lý của công ty: hỏi IT, kể cả với công cụ của Microsoft.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🌐</span><div class="lz-nbody"><div class="lz-ntitle">Sysinternals Live</div><div class="lz-nsub">Chạy thẳng công cụ từ địa chỉ <code>live.sysinternals.com</code> của Microsoft. Hợp với máy chỉ khám một lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle"><code>autorunsc</code></div><div class="lz-nsub">Bản dòng lệnh của Autoruns, xuất CSV. Lưu lại lúc máy khoẻ, tháng sau so hai tệp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Đọc giấy phép trong ba phút</div><div class="lz-nsub">Tìm ba câu: dùng cho công việc được không, chia sẻ lại được không, có gửi dữ liệu đi không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔌</span><div class="lz-nbody"><div class="lz-ntitle">Tiện ích trình duyệt</div><div class="lz-nsub">Cũng là phần mềm, và thường có quyền đọc mọi trang bạn mở. Kiểm như kiểm một chương trình.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Vì sao cài từ kho tốt hơn tải tệp từ web?"<br><em>Mẫu:</em> "Kho có chữ ký, biết trang chủ, cập nhật và gỡ được bằng một lệnh. Tệp tải tay thì không ai nhắc khi có bản vá."<br><em>Đào sâu:</em> "Kho có bao giờ bị cài mã độc không?"</li>
  <li><strong>Trung bình:</strong> "Mã băm khớp. Tệp đã an toàn chưa?"<br><em>Mẫu:</em> "Mới biết tệp giống tệp trên trang đó. An toàn hay không còn tuỳ trang có thật và hãng có đáng tin không. Em kiểm thêm chữ ký."<br><em>Đào sâu:</em> "Chữ ký hợp lệ có nghĩa là không có mã độc không?"</li>
  <li><strong>Khó:</strong> "Khách không cho cài gì lên máy chủ. Em tìm lỗi thế nào?"<br><em>Mẫu:</em> "Dùng đồ có sẵn: journalctl, ss, <code>/proc</code>. Cần xem kỹ hơn thì chép log về máy em sau khi đã bỏ dữ liệu riêng, rồi mở bằng lnav."<br><em>Đào sâu:</em> "Khách cũng không cho chép log ra ngoài thì sao?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Lệnh</th></tr></thead><tbody>
<tr><td>Trang chủ và giấy phép, Windows</td><td><code>winget show --id … -e</code></td></tr>
<tr><td>Như trên, macOS</td><td><code>brew info …</code></td></tr>
<tr><td>Như trên, Fedora và Ubuntu</td><td><code>dnf info …</code>, <code>apt show …</code></td></tr>
<tr><td>Mã băm</td><td><code>Get-FileHash</code>, <code>shasum -a 256</code>, <code>sha256sum</code></td></tr>
<tr><td>Ai ký tệp <code>.exe</code></td><td><code>Get-AuthenticodeSignature</code></td></tr>
<tr><td>Gỡ khi không dùng nữa</td><td><code>winget uninstall</code>, <code>brew uninstall</code>, <code>sudo dnf remove</code></td></tr>
</tbody></table>
<p>Đã chạy thật: hỏi kho Fedora, hỏi trang dữ liệu Homebrew, thử mã băm, xem chữ ký. Mọi lệnh cài và ba lệnh của công cụ chưa chạy.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của chính bạn. Chưa cài gì tới bước 4.</p>
<ol>
  <li>Viết ra ba câu hỏi về máy mà tuần này bạn không trả lời được. Câu nào đồ có sẵn trả lời được?</li>
  <li>Chọn <strong>một</strong> công cụ cho câu còn lại. Tìm trang chủ của nó từ kho, không từ máy tìm kiếm.</li>
  <li>Đọc giấy phép, trả lời ba câu trong mục Nâng cao.</li>
  <li>Cài từ kho. Dùng nó trả lời đúng câu hỏi ở bước 1.</li>
  <li>Quyết định: giữ hay gỡ? Gỡ thì gỡ ngay.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nói được vì sao cài công cụ này, nó từ đâu tới, và ai được phép dùng.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Mã băm của tệp tải về khớp mã trên trang. Điều gì đã được chứng minh?<br>A. Trang đó đúng là của hãng<br>B. Tệp không có mã độc<br>C. Tệp giống hệt tệp trên trang đó<br>D. Hãng đã kiểm tệp trước khi đăng ở đó</li>
  <li>Bạn khám máy hàng xóm một lần và cần biết ai giữ một tệp. Làm gì?<br>A. Dùng đồ có sẵn, hoặc công cụ không cần cài<br>B. Cài cả bộ Sysinternals rồi để đó<br>C. Cài Wireshark<br>D. Mang tệp về nhà xem</li>
  <li>Địa chỉ trang chủ của một công cụ nên lấy từ đâu?<br>A. Quảng cáo đầu tiên trên máy tìm kiếm<br>B. Bình luận dưới một video<br>C. Trang nào tải nhanh nhất<br>D. Kho phần mềm của hệ điều hành hoặc tài liệu của hãng</li>
  <li>Công cụ Sysinternals miễn phí. Bạn có được đăng lên web của mình cho bạn bè tải không?<br>A. Được, miễn phí nghĩa là mã nguồn mở<br>B. Không, điều khoản không cho phát tán lại; hãy gửi link<br>C. Được, nếu có ghi tên Microsoft<br>D. Chỉ khi đã đổi tên và biểu tượng của tệp</li>
  <li>Phần mềm diệt virus chặn công cụ bạn vừa tải. Phản ứng đúng là gì?<br>A. Tắt diệt virus năm phút<br>B. Dừng lại, kiểm xem tệp từ đâu tới<br>C. Đổi tên tệp để nó không bị nhận ra<br>D. Tải lại y như vậy bằng trình duyệt khác</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kho phần mềm</span><span class="v">nơi hệ điều hành lấy gói đã kiểm và ký, ví dụ <code>dnf</code>, <code>apt</code>, <code>winget</code>, <code>brew</code></span></div>
  <div class="kv"><span class="k">Mã băm</span><span class="v">chuỗi ngắn tính từ nội dung tệp; đổi một chữ là đổi cả chuỗi</span></div>
  <div class="kv"><span class="k">Chữ ký số</span><span class="v">bằng chứng ai phát hành tệp và tệp chưa bị sửa</span></div>
  <div class="kv"><span class="k">Mã nguồn mở</span><span class="v">ai cũng đọc được mã, dùng và sửa theo điều kiện của giấy phép</span></div>
  <div class="kv"><span class="k">Gói tin</span><span class="v">mẩu dữ liệu nhỏ đi trên mạng</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Trang giả cũng đăng được mã băm khớp với tệp giả của nó.</li>
  <li><strong>A.</strong> Resource Monitor trả lời được. Để lại trên máy người ta càng ít càng tốt.</li>
  <li><strong>D.</strong> Kho phần mềm ghi sẵn trang chủ của từng gói.</li>
  <li><strong>B.</strong> Được dùng miễn phí không có nghĩa là được đăng lại.</li>
  <li><strong>B.</strong> Kiểm nguồn và chữ ký trước. Công cụ nổi tiếng hay bị làm giả.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hỏi trước: đồ có sẵn trả lời được chưa?</li>
  <li>Mỗi câu hỏi một công cụ. Đừng cài cả bộ.</li>
  <li>Kho trước, trang chủ sau, không bao giờ là quảng cáo.</li>
  <li>Mã băm khớp nghĩa là tệp nguyên vẹn, không có nghĩa là trang thật.</li>
  <li>Miễn phí khác mã nguồn mở. Đọc giấy phép trước khi chia sẻ lại.</li>
  <li>Bắt gói tin chỉ trên mạng được phép.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-9-lab-sau-viec">22.9, phòng tập sáu việc</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/sysinternals/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Sysinternals</span><span class="lc-sub">trang chính thức; điều khoản ở mục License</span></span>
</a>
<a class="link-card" href="https://htop.dev" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">htop</span><span class="lc-sub">trang chủ</span></span>
</a>
<a class="link-card" href="https://github.com/aristocratos/btop" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">btop</span><span class="lc-sub">trang chủ</span></span>
</a>
<a class="link-card" href="https://docs.lnav.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">lnav</span><span class="lc-sub">tài liệu</span></span>
</a>
<a class="link-card" href="https://dbeaver.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">DBeaver Community</span><span class="lc-sub">trang chủ, bản mã nguồn mở</span></span>
</a>
<a class="link-card" href="https://www.wireshark.org" target="_blank" rel="noopener">
  <span class="lc-ico">🦈</span>
  <span class="lc-body"><span class="lc-title">Wireshark</span><span class="lc-sub">trang chủ</span></span>
</a>
</div>
`,
};
