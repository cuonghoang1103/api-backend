export default {
  title: "22.3 — Event Viewer, Services and four admin panels of Windows|||22.3 — Event Viewer, Services và bốn bảng quản trị của Windows",
  slug: "lnx-22-3-event-viewer-services",
  type: 'LESSON',
  isFreePreview: true,
  description: "Lọc Event Viewer, đọc trạng thái dịch vụ, mã lỗi Device Manager, Disk Management an toàn, tìm việc hẹn giờ và xem Windows Security.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.3 · The tools already on your machine</span>
<h2>Event Viewer, Services and four admin panels of Windows</h2>
<p class="lead">"My speakers suddenly went silent", "I plugged in a new disk and cannot see it", "it gets slow every night at ten". Three sentences, three different windows, and all of them are already part of Windows. This lesson walks through six admin panels in the same way: how to open it, which column to read first, <strong>one real job</strong> step by step, and which command gives the same result.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Filter Event Viewer down to ten lines worth reading instead of ten thousand.</li>
  <li>Tell whether a stopped service is normal or broken.</li>
  <li>Read the error codes in Device Manager.</li>
  <li>Recognise a new disk that was never initialised, and know which partitions must not be touched.</li>
  <li>Find the scheduled job that slows the machine at a fixed hour.</li>
</ul>
</div>
<p><strong>What we saw and what we did not.</strong> Panel and menu names were compared with the text files inside an English Windows 11 machine, not with the screen, so positions may differ a little. Error codes follow Microsoft's documentation. The PowerShell results were really run.</p>
<table><thead><tr><th>Panel</th><th>Open with</th><th>Look first at</th></tr></thead><tbody>
<tr><td>Event Viewer</td><td><code>eventvwr.msc</code></td><td>the Level and Source columns</td></tr>
<tr><td>Services</td><td><code>services.msc</code></td><td>Status and Startup Type, <strong>read together</strong></td></tr>
<tr><td>Device Manager</td><td><code>devmgmt.msc</code></td><td>yellow exclamation marks, down arrows</td></tr>
<tr><td>Disk Management</td><td><code>diskmgmt.msc</code></td><td>the drawing in the lower half</td></tr>
<tr><td>Task Scheduler</td><td><code>taskschd.msc</code></td><td>Triggers and Last Run Result</td></tr>
<tr><td>Windows Security</td><td><code>start windowsdefender:</code></td><td>the green, yellow or red mark on each tile</td></tr>
</tbody></table>
<p>Every panel follows the same four steps:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Open</span><span class="lz-t">by name</span><span class="lz-d">no hunting through menus</span></div>
  <div class="lz-step"><span class="lz-k">Look</span><span class="lz-t">at the right column</span><span class="lz-d">press nothing yet</span></div>
  <div class="lz-step"><span class="lz-k">Note</span><span class="lz-t">the <strong>present</strong> state</span><span class="lz-d">so that you can go back</span></div>
  <div class="lz-step"><span class="lz-k">Change</span><span class="lz-t">one thing only, with a switch that can be undone</span><span class="lz-d">then see whether anything differs</span></div>
</div>
<h3>1. Event Viewer: filter first, read later</h3>
<p>Open Windows Logs, System, and you meet tens of thousands of lines, and <strong>a healthy machine is full of red errors too</strong>. Do not scroll. Filter:</p>
<ol>
  <li>Choose <strong>Windows Logs → System</strong> (the system's business) or <strong>Application</strong> (the apps' business).</li>
  <li>In the right column choose <strong>Filter Current Log</strong>.</li>
  <li>Set a time range around the trouble and tick <strong>Critical</strong> and <strong>Error</strong>. Press OK.</li>
  <li>Sort by <strong>Source</strong>. A source with one or two lines around that time deserves more attention than one that repeats 135 times.</li>
</ol>
<p>Counting by source with a command shows it at once:</p>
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
<p>The 135 lines from Service Control Manager are this machine's daily noise. The interesting one is the <strong>single</strong> Kernel-Power line: the machine once stopped suddenly.</p>
<p>A trick few people know: the filter window has an <strong>XML</strong> tab. It contains the filter you just clicked together, written out. Copy the text into PowerShell and you have a command to reuse forever:</p>
<pre><code class="language-powershell">$xml = '&lt;QueryList&gt;&lt;Query Path="System"&gt;&lt;Select&gt;*[System[(Level=2) and TimeCreated[timediff(@SystemTime) &amp;lt;= 86400000]]]&lt;/Select&gt;&lt;/Query&gt;&lt;/QueryList&gt;'
Get-WinEvent -FilterXml $xml | Format-Table TimeCreated, Id, ProviderName      # the string is copied from Event Viewer's XML tab</code></pre>
<p>This block was run for real: it returned the same number of rows as <code>-FilterHashtable</code>. How to read each kind of event is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a>. To save filters and go deeper, see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-3-4-loc-luu">Log A to Z, 3.4</a>.</p>
<h3>2. Services: stopped does not mean broken</h3>
<p>A service is a program that runs in the background without a window. Two columns must be read together:</p>
<table><thead><tr><th>Startup Type</th><th>Status</th><th>Means</th></tr></thead><tbody>
<tr><td>Automatic</td><td>Running</td><td>normal</td></tr>
<tr><td>Automatic</td><td>empty (stopped)</td><td><strong>worth a look</strong>: it should be running</td></tr>
<tr><td>Automatic (Trigger Start)</td><td>empty</td><td>normal: runs only when needed</td></tr>
<tr><td>Manual</td><td>empty</td><td>normal: nobody called it yet</td></tr>
<tr><td>Disabled</td><td>empty</td><td>someone switched it off; ask why before enabling it</td></tr>
</tbody></table>
<p>A real job, "the printer says offline": find <strong>Print Spooler</strong>. If it is stopped, right-click, <strong>Start</strong>. If it stops again at once, open the <strong>Recovery</strong> tab to see what Windows was told to do when it fails, then look for the reason in Event Viewer under Service Control Manager.</p>
<p>The command shows more than the window: also the file behind it and the account that runs it:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_Service -Filter "Name='sshd'" | Format-List Name, State, StartMode, StartName, PathName</code></pre>
<div class="out">Name      : sshd
State     : Running
StartMode : Auto
StartName : LocalSystem
PathName  : C:&#92;WINDOWS&#92;System32&#92;OpenSSH&#92;sshd.exe</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — following "disable these 30 services to speed up your PC".</strong> A stopped service costs nothing; an idle one costs next to nothing. But disable the wrong one, and weeks later Wi-Fi, printing or updates fail and nobody remembers why. Touch a service only when you have evidence about <strong>that very one</strong>, and write down its old state.</p></div>
<h3>3. Device Manager: read the number in brackets</h3>
<p>A yellow exclamation mark means a device with a problem; a down arrow means it was disabled. Double-click the device and read <strong>Device status</strong>. The number matters more than the sentence:</p>
<table><thead><tr><th>Code</th><th>Means</th><th>First action</th></tr></thead><tbody>
<tr><td>Code 10</td><td>the device cannot start</td><td>update the driver from the <strong>computer maker's</strong> site</td></tr>
<tr><td>Code 14</td><td>waiting for a restart</td><td>restart</td></tr>
<tr><td>Code 22</td><td>someone disabled it in Device Manager</td><td>enable it again</td></tr>
<tr><td>Code 28</td><td>no driver installed</td><td>install the driver from the computer maker's site</td></tr>
<tr><td>Code 43</td><td>the device reports that it failed</td><td>unplug and plug in again; if it stays, suspect the hardware</td></tr>
<tr><td>Code 45</td><td>the device is not connected</td><td>nothing to do</td></tr>
</tbody></table>
<p>"Silent speakers": open the group <strong>Sound, video and game controllers</strong>. No strange mark means the driver is fine and the fault is elsewhere, often Windows playing through an external monitor or headphones. With Code 28, go to the maker's site and search for the <strong>exact model</strong> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Lesson 21.2</a>).</p>
<p>To list only devices with problems (run in an administrator window; devices that were simply disabled are listed too):</p>
<pre><code class="language-text">pnputil /enum-devices /problem</code></pre>
<p>Do not download third-party "driver updaters". Drivers run in the deepest layer of Windows; a wrong one can keep the machine from starting.</p>
<h3>4. Disk Management: look at the drawing, do not click</h3>
<p>"I plugged in a new disk and it is not in This PC." Open <code>diskmgmt.msc</code> and look at the lower half:</p>
<ul>
  <li><strong>Not Initialized</strong> with a black <strong>Unallocated</strong> area: a brand-new disk that was never divided. Initialise it and create a partition, <strong>if you are sure it is new</strong>.</li>
  <li>A partition exists but has <strong>no letter</strong>: <strong>Change Drive Letter and Paths</strong> is all you need. No data is lost.</li>
  <li>It says <strong>RAW</strong>: Windows cannot read the format. <strong>Stop.</strong> If a disk with data suddenly became RAW, rescue the data first, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Lesson 21.4</a>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — a partition says "100% free", so it must be empty.</strong> Disk Management may show the EFI System and Recovery partitions as 100 percent free, while they are nearly full and hold what the machine needs to start. Microsoft recommends not modifying them in any way. Deleting that "empty 100 MB partition" to tidy up is the quickest way to a machine that no longer boots.</p></div>
<pre><code class="language-powershell">Get-PhysicalDisk | Format-Table MediaType, BusType, HealthStatus, OperationalStatus</code></pre>
<div class="out">MediaType BusType HealthStatus OperationalStatus
--------- ------- ------------ -----------------
SSD       SATA    Healthy      OK
SSD       NVMe    Healthy      OK</div>
<h3>5. Task Scheduler: slow at a fixed hour</h3>
<p>"It gets slow every night at ten." A fixed hour almost always means a scheduled job:</p>
<ol>
  <li>Open <code>taskschd.msc</code> and choose <strong>Task Scheduler Library</strong>.</li>
  <li>Sort by <strong>Next Run Time</strong> and look for something near ten at night.</li>
  <li>The <strong>Triggers</strong> tab says when it runs, the <strong>Actions</strong> tab says <strong>which file</strong>. These two are enough to tell whose it is.</li>
  <li><strong>Last Run Result</strong>: <code>0x0</code> means the last run ended without an error.</li>
  <li>To test, choose <strong>Disable</strong>, not Delete. If the slowness is gone after a few days, you found it.</li>
</ol>
<p>With a command, leaving out Microsoft's own jobs and showing where the files run from:</p>
<pre><code class="language-powershell">$viec = Get-ScheduledTask | Where-Object { $_.State -ne 'Disabled' -and $_.TaskPath -notlike '&#92;Microsoft&#92;*' }
$viec.Count
$viec | ForEach-Object { $_.Actions.Execute } | Where-Object { $_ } | ForEach-Object { switch -Regex ($_) { 'Program Files' {'Program Files'; break} 'AppData|Users|Temp' {'THU MUC NGUOI DUNG'; break} 'Windows|system32' {'Windows'; break} default {'khac'} } } | Group-Object | Format-Table Count, Name</code></pre>
<div class="out">36
Count Name
----- ----
   29 Program Files
    2 khac
    2 THU MUC NGUOI DUNG</div>
<p>("khac" means other, "THU MUC NGUOI DUNG" means the user's folder.) 36 jobs, most of them from installed software in <code>Program Files</code>. The two that run from a user's folder are the first to open and read (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Lesson 21.8</a>).</p>
<h3>6. Windows Security: is anyone guarding the door</h3>
<p>The first page consists of tiles with green, yellow or red marks. Three of them matter when you examine someone's machine:</p>
<ul>
  <li><strong>Virus &amp; threat protection</strong>: is it on, and when were the definitions updated? If another antivirus is installed, Defender steps aside; that is normal.</li>
  <li><strong>Firewall &amp; network protection</strong>: a home network marked Public is still safe, only sharing files is harder.</li>
  <li><strong>Protection history</strong>: what was blocked, and when. Few people ever open this diary.</li>
</ul>
<p>If it says "managed by your organization" and the owner insists the machine is private, read <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Lesson 21.8</a> again, the part about protection switched off by a policy.</p>
<h3>What to tell the person</h3>
<p>"Your speakers are not broken. Windows was sending the sound to the external monitor. We choose the speakers again and that's it." Do not boast about six windows. They need to know: is it broken, is it done, what to do next time.</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>Initialising, formatting or deleting a partition on a disk that <strong>might</strong> hold data: stop, ask, back up.</li>
  <li>Code 43 on the graphics card together with a broken picture or sudden shutdowns: hardware, a technician.</li>
  <li>A service or job that carries the name of a company's software: leave it to their IT.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔎</span><div class="lz-nbody"><div class="lz-ntitle">Custom Views</div><div class="lz-nsub">Save a filter as its own entry in Event Viewer; next time it is one click away.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⏲️</span><div class="lz-nbody"><div class="lz-ntitle">Attach Task To This Event</div><div class="lz-nsub">Right-click an event to let Windows run something whenever it appears.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔁</span><div class="lz-nbody"><div class="lz-ntitle">Roll Back Driver</div><div class="lz-nsub">Device Manager, Driver tab: return to the previous driver. The first thing to try when a device broke right after an update.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📚</span><div class="lz-nbody"><div class="lz-ntitle">Applications and Services Logs</div><div class="lz-nsub">The deeper branch of Event Viewer, with a log per component: Wi-Fi, printing, updates. Far more detailed than System.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A service says Automatic but is stopped. Your thoughts?"<br><em>Sample:</em> "I check whether it is Trigger Start. If not, it should be running, and I look for the reason in the System log under Service Control Manager."<br><em>Follow-up:</em> "What if it runs for a few seconds and stops again?"</li>
  <li><strong>Intermediate:</strong> "Event Viewer is full of red. How do you find the line that matters?"<br><em>Sample:</em> "Filter by the time of the trouble and by level, count by source, and compare with a normal day to remove the noise."<br><em>Follow-up:</em> "What if you do not know the time?"</li>
  <li><strong>Hard:</strong> "One of 200 machines gets slow every night at ten. What do you do?"<br><em>Sample:</em> "Export its scheduled tasks and those of a healthy machine with a command, compare the lists, and disable the difference as a test."<br><em>Follow-up:</em> "What if the lists are identical?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Window</th><th>Command</th></tr></thead><tbody>
<tr><td>Recent system errors</td><td><code>eventvwr.msc</code></td><td><code>Get-WinEvent -FilterHashtable …</code></td></tr>
<tr><td>The state of a service</td><td><code>services.msc</code></td><td><code>Get-Service</code>, <code>sc.exe query</code></td></tr>
<tr><td>Devices with problems</td><td><code>devmgmt.msc</code></td><td><code>pnputil /enum-devices /problem</code></td></tr>
<tr><td>The physical disks</td><td><code>diskmgmt.msc</code></td><td><code>Get-PhysicalDisk</code>, <code>Get-Disk</code></td></tr>
<tr><td>Scheduled jobs</td><td><code>taskschd.msc</code></td><td><code>Get-ScheduledTask</code>, <code>schtasks /query</code></td></tr>
<tr><td>Is it protected</td><td><code>start windowsdefender:</code></td><td><code>Get-MpComputerStatus</code></td></tr>
</tbody></table>
<p>Every command block in this lesson was run for real.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> a Windows machine. Only look, change nothing.</p>
<ol>
  <li>Event Viewer: filter the errors of the last 24 hours, open the XML tab and copy the text into a file.</li>
  <li>Services: find an Automatic service that is stopped. Is it Trigger Start?</li>
  <li>Device Manager: any yellow mark? Read its code.</li>
  <li>Disk Management: point at the EFI and Recovery partitions in the drawing. How much free space do they claim?</li>
  <li>Task Scheduler: pick a job that is not Microsoft's and write down which file it runs and when.</li>
</ol>
<p><strong>Done when:</strong> for every window you can say one thing about your machine that you did not know before.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Event Viewer shows 135 errors from one source, spread over the week, and one error from another source at the time of the crash. Which first?<br>A. The 135, because there are more<br>B. Neither, red lines never matter<br>C. The oldest of the 135, where everything started<br>D. The single one near the crash</li>
  <li>A service is "Automatic (Trigger Start)" and not running. What do you do?<br>A. Nothing, it runs when it is needed<br>B. Start it and set it to Automatic<br>C. Reinstall Windows<br>D. Disable it, because it clearly is not used by anything</li>
  <li>Disk Management shows a 100 MB EFI System partition as "100% free". What is true?<br>A. It is empty and can be merged<br>B. It is a leftover of an older Windows<br>C. It holds start-up files; leave it alone<br>D. It will be cleaned by Windows at the next large update</li>
  <li>A sound card shows Code 28. What does it need?<br>A. A new sound card<br>B. A driver from the computer maker's site<br>C. A louder pair of speakers<br>D. A third-party tool that updates all drivers at once</li>
  <li>You suspect a scheduled job makes the machine slow at 22:00. What is the safest test?<br>A. Disable it for a few days<br>B. Delete it<br>C. Change the clock of the machine<br>D. Delete every job that is not from Microsoft</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Service</span><span class="v">a background program without a window, often running before anyone signs in</span></div>
  <div class="kv"><span class="k">Trigger Start</span><span class="v">runs only when an event needs it</span></div>
  <div class="kv"><span class="k">Driver</span><span class="v">the software that connects Windows to a device</span></div>
  <div class="kv"><span class="k">Unallocated</span><span class="v">space on a disk that belongs to no partition</span></div>
  <div class="kv"><span class="k">RAW</span><span class="v">Windows does not recognise the partition's format</span></div>
  <div class="kv"><span class="k">Service Control Manager</span><span class="v">the part of Windows that starts, stops and watches all services</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>D.</strong> What repeats every day is noise. What appears once at the right moment is a clue.</li>
  <li><strong>A.</strong> Trigger Start means an event wakes it. Stopped is its normal state.</li>
  <li><strong>C.</strong> Microsoft warns that the display can be wrong for EFI and Recovery and advises not to modify them.</li>
  <li><strong>B.</strong> Code 28 means the driver is not installed. Get it from the maker, for the exact model.</li>
  <li><strong>A.</strong> Disabling answers the question and can be undone with one click.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Event Viewer: filter by time and level, count by source. Healthy machines have red errors too.</li>
  <li>Services: read Startup Type together with Status.</li>
  <li>Device Manager: the number in brackets says more than the sentence.</li>
  <li>Disk Management: look first, and do not believe "100% free" on EFI and Recovery.</li>
  <li>Slow at a fixed hour: open Task Scheduler. Disable to test, do not delete.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4, five tools that come with macOS</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/system-configuration-tools-in-windows-f8a49657-b038-43b8-82d3-28bea0c5666b" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Microsoft: system configuration tools</span><span class="lc-sub">Event Viewer, Computer Management and how to open them</span></span>
</a>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/error-codes-in-device-manager-in-windows-524e9e89-4dee-8883-0afa-6bca0456324e" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Device Manager error codes</span><span class="lc-sub">all codes with what to do</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/storage/disk-management/overview-of-disk-management" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Disk Management</span><span class="lc-sub">including the warning about EFI and Recovery</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-security-center-antivirus" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows Security</span><span class="lc-sub">status and protection history</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.3 · Công cụ có sẵn trên máy</span>
<h2>Event Viewer, Services và bốn bảng quản trị của Windows</h2>
<p class="lead">"Loa máy em tự nhiên mất tiếng", "cắm ổ cứng mới mà không thấy đâu", "cứ mười giờ đêm là máy chậm". Ba câu, ba cửa sổ khác nhau, và cả ba đều đã nằm sẵn trong Windows. Bài này đi qua sáu bảng quản trị theo cùng một cách: mở bằng gì, nhìn cột nào trước, làm <strong>một việc thật</strong> từng bước, và lệnh nào cho ra cùng kết quả.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Lọc Event Viewer để còn mười dòng đáng đọc thay vì mười nghìn.</li>
  <li>Biết một dịch vụ đang dừng là bình thường hay là hỏng.</li>
  <li>Đọc mã lỗi trong Device Manager.</li>
  <li>Nhận ra ổ mới chưa được khởi tạo, và biết phân vùng nào không được đụng vào.</li>
  <li>Tìm việc hẹn giờ làm máy chậm đúng một giờ cố định.</li>
</ul>
</div>
<p><strong>Chỗ nào đã thấy, chỗ nào chưa.</strong> Tên bảng và mục menu đã đối chiếu với tệp chữ bên trong một máy Windows 11 tiếng Anh, chưa nhìn trên màn hình, nên vị trí có thể khác đôi chút. Mã lỗi theo tài liệu Microsoft. Kết quả PowerShell là chạy thật.</p>
<table><thead><tr><th>Bảng</th><th>Mở bằng</th><th>Nhìn gì trước</th></tr></thead><tbody>
<tr><td>Event Viewer</td><td><code>eventvwr.msc</code></td><td>cột Level và Source</td></tr>
<tr><td>Services</td><td><code>services.msc</code></td><td>hai cột Status và Startup Type, <strong>đọc cùng nhau</strong></td></tr>
<tr><td>Device Manager</td><td><code>devmgmt.msc</code></td><td>dấu chấm than vàng, mũi tên xuống</td></tr>
<tr><td>Disk Management</td><td><code>diskmgmt.msc</code></td><td>phần hình vẽ ở nửa dưới</td></tr>
<tr><td>Task Scheduler</td><td><code>taskschd.msc</code></td><td>cột Triggers và Last Run Result</td></tr>
<tr><td>Windows Security</td><td><code>start windowsdefender:</code></td><td>dấu xanh, vàng, đỏ trên từng ô</td></tr>
</tbody></table>
<p>Bảng nào cũng đi cùng bốn bước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mở</span><span class="lz-t">bằng tên</span><span class="lz-d">không mò menu</span></div>
  <div class="lz-step"><span class="lz-k">Nhìn</span><span class="lz-t">đúng cột</span><span class="lz-d">chưa bấm gì</span></div>
  <div class="lz-step"><span class="lz-k">Ghi</span><span class="lz-t">trạng thái <strong>hiện tại</strong></span><span class="lz-d">để còn quay lại được</span></div>
  <div class="lz-step"><span class="lz-k">Đổi</span><span class="lz-t">một thứ thôi, bằng nút bật tắt được</span><span class="lz-d">rồi xem có khác không</span></div>
</div>
<h3>1. Event Viewer: lọc trước, đọc sau</h3>
<p>Mở thẳng Windows Logs, System, bạn gặp hàng chục nghìn dòng, và <strong>máy khoẻ cũng đầy lỗi đỏ</strong>. Đừng cuộn. Lọc:</p>
<ol>
  <li>Chọn <strong>Windows Logs → System</strong> (chuyện của hệ thống) hoặc <strong>Application</strong> (chuyện của ứng dụng).</li>
  <li>Ở cột bên phải, chọn <strong>Filter Current Log</strong>.</li>
  <li>Đặt khoảng giờ quanh lúc sự cố, đánh dấu <strong>Critical</strong> và <strong>Error</strong>. Bấm OK.</li>
  <li>Xếp theo <strong>Source</strong>. Nguồn nào có đúng một hai dòng quanh giờ đó đáng đọc hơn nguồn lặp 135 lần.</li>
</ol>
<p>Đếm theo nguồn bằng lệnh thì thấy ngay điều đó:</p>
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
<p>135 dòng của Service Control Manager là tiếng ồn hằng ngày của máy này. Dòng đáng chú ý lại là <strong>một</strong> dòng Kernel-Power: máy từng tắt đột ngột.</p>
<p>Mẹo ít người biết: trong cửa sổ lọc có thẻ <strong>XML</strong>. Nó viết sẵn bộ lọc bạn vừa bấm bằng chuột. Chép chuỗi đó vào PowerShell là có lệnh dùng lại mãi:</p>
<pre><code class="language-powershell">$xml = '&lt;QueryList&gt;&lt;Query Path="System"&gt;&lt;Select&gt;*[System[(Level=2) and TimeCreated[timediff(@SystemTime) &amp;lt;= 86400000]]]&lt;/Select&gt;&lt;/Query&gt;&lt;/QueryList&gt;'
Get-WinEvent -FilterXml $xml | Format-Table TimeCreated, Id, ProviderName      # chuỗi chép từ thẻ XML của Event Viewer</code></pre>
<p>Khối này đã chạy thật: ra đúng số dòng như khi lọc bằng <code>-FilterHashtable</code>. Cách đọc từng loại sự kiện nằm ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a>. Muốn lưu bộ lọc và đi sâu hơn thì sang <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-3-4-loc-luu">Log A đến Z, 3.4</a>.</p>
<h3>2. Services: đang dừng chưa chắc là hỏng</h3>
<p>Dịch vụ là chương trình chạy nền không có cửa sổ. Hai cột phải đọc cùng nhau:</p>
<table><thead><tr><th>Startup Type</th><th>Status</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td>Automatic</td><td>Running</td><td>bình thường</td></tr>
<tr><td>Automatic</td><td>trống (đang dừng)</td><td><strong>đáng xem</strong>: đáng lẽ phải chạy</td></tr>
<tr><td>Automatic (Trigger Start)</td><td>trống</td><td>bình thường: chỉ chạy khi có việc</td></tr>
<tr><td>Manual</td><td>trống</td><td>bình thường: chưa ai gọi</td></tr>
<tr><td>Disabled</td><td>trống</td><td>có người tắt; hỏi vì sao trước khi bật</td></tr>
</tbody></table>
<p>Một việc thật, "máy in báo offline": tìm <strong>Print Spooler</strong>. Nếu nó dừng, bấm phải, <strong>Start</strong>. Nếu nó dừng lại ngay lần nữa, mở thẻ <strong>Recovery</strong> xem Windows được dặn làm gì khi nó hỏng, rồi tìm lý do trong Event Viewer, nguồn Service Control Manager.</p>
<p>Lệnh cho nhiều hơn cửa sổ, vì thấy được cả tệp chạy và tài khoản chạy nó:</p>
<pre><code class="language-powershell">Get-CimInstance Win32_Service -Filter "Name='sshd'" | Format-List Name, State, StartMode, StartName, PathName</code></pre>
<div class="out">Name      : sshd
State     : Running
StartMode : Auto
StartName : LocalSystem
PathName  : C:&#92;WINDOWS&#92;System32&#92;OpenSSH&#92;sshd.exe</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm theo bài "tắt 30 dịch vụ này cho máy nhanh".</strong> Dịch vụ đang dừng không tốn gì; dịch vụ đang chạy mà rảnh cũng gần như không. Đổi lại, tắt nhầm thì vài tuần sau Wi-Fi, máy in hay cập nhật hỏng mà không ai nhớ vì sao. Chỉ đụng tới một dịch vụ khi có bằng chứng về <strong>chính nó</strong>, và ghi lại trạng thái cũ.</p></div>
<h3>3. Device Manager: đọc con số trong ngoặc</h3>
<p>Dấu chấm than vàng là thiết bị có vấn đề; mũi tên xuống là đã bị tắt. Bấm đúp vào thiết bị, đọc ô <strong>Device status</strong>. Con số quan trọng hơn câu chữ:</p>
<table><thead><tr><th>Mã</th><th>Nghĩa là</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td>Code 10</td><td>thiết bị không khởi động được</td><td>cập nhật driver từ trang của <strong>hãng máy</strong></td></tr>
<tr><td>Code 14</td><td>chờ khởi động lại</td><td>khởi động lại</td></tr>
<tr><td>Code 22</td><td>bị ai đó tắt trong Device Manager</td><td>bật lại (Enable)</td></tr>
<tr><td>Code 28</td><td>chưa có driver</td><td>cài driver từ trang của hãng máy</td></tr>
<tr><td>Code 43</td><td>thiết bị tự báo là nó hỏng</td><td>rút ra cắm lại; vẫn thế thì nghi phần cứng</td></tr>
<tr><td>Code 45</td><td>thiết bị đang không cắm</td><td>không cần làm gì</td></tr>
</tbody></table>
<p>"Loa mất tiếng": mở nhóm <strong>Sound, video and game controllers</strong>. Không có dấu lạ thì driver ổn, lỗi ở chỗ khác, thường là Windows đang phát ra màn hình ngoài hay tai nghe. Có Code 28 thì vào trang của hãng máy, tìm theo <strong>đúng tên máy</strong> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Bài 21.2</a>).</p>
<p>Liệt kê riêng thiết bị có vấn đề (đã chạy trong cửa sổ quản trị; danh sách có cả thiết bị chỉ bị tắt):</p>
<pre><code class="language-text">pnputil /enum-devices /problem</code></pre>
<p>Đừng tải "driver updater" của bên thứ ba. Driver chạy ở tầng sâu nhất của Windows; một bản sai có thể làm máy không khởi động được.</p>
<h3>4. Disk Management: nhìn hình, đừng bấm</h3>
<p>"Cắm ổ mới mà không thấy trong This PC." Mở <code>diskmgmt.msc</code>, nhìn nửa dưới:</p>
<ul>
  <li>Ổ ghi <strong>Not Initialized</strong>, vùng đen <strong>Unallocated</strong>: ổ mới tinh, chưa chia. Khởi tạo và tạo phân vùng là xong, <strong>nếu chắc là ổ mới</strong>.</li>
  <li>Có phân vùng nhưng <strong>không có chữ cái</strong>: chỉ cần <strong>Change Drive Letter and Paths</strong>. Không mất dữ liệu.</li>
  <li>Ghi <strong>RAW</strong>: Windows không đọc được định dạng. <strong>Dừng lại.</strong> Ổ có dữ liệu mà bỗng thành RAW thì lấy dữ liệu trước, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Bài 21.4</a>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — phân vùng ghi "100% free" nên tưởng là trống.</strong> Disk Management có thể ghi phân vùng EFI System và Recovery là trống 100%, trong khi chúng gần đầy và chứa thứ máy cần để khởi động. Microsoft khuyên không sửa chúng dưới bất kỳ hình thức nào. Xoá "phân vùng trống 100 MB" cho gọn là cách nhanh nhất để máy không bật lên nữa.</p></div>
<pre><code class="language-powershell">Get-PhysicalDisk | Format-Table MediaType, BusType, HealthStatus, OperationalStatus</code></pre>
<div class="out">MediaType BusType HealthStatus OperationalStatus
--------- ------- ------------ -----------------
SSD       SATA    Healthy      OK
SSD       NVMe    Healthy      OK</div>
<h3>5. Task Scheduler: máy chậm đúng một giờ</h3>
<p>"Cứ mười giờ đêm là chậm." Giờ cố định gần như luôn là việc hẹn giờ:</p>
<ol>
  <li>Mở <code>taskschd.msc</code>, chọn <strong>Task Scheduler Library</strong>.</li>
  <li>Xếp theo <strong>Next Run Time</strong>, tìm thứ gần mười giờ đêm.</li>
  <li>Thẻ <strong>Triggers</strong>: chạy khi nào. Thẻ <strong>Actions</strong>: chạy <strong>tệp nào</strong>. Hai thẻ này là đủ để biết nó của ai.</li>
  <li><strong>Last Run Result</strong>: <code>0x0</code> là lần trước chạy xong không lỗi.</li>
  <li>Muốn thử thì <strong>Disable</strong>, đừng Delete. Vài hôm sau hết chậm thì đã tìm ra.</li>
</ol>
<p>Bằng lệnh, bỏ các việc của Microsoft rồi xem chúng chạy tệp từ đâu:</p>
<pre><code class="language-powershell">$viec = Get-ScheduledTask | Where-Object { $_.State -ne 'Disabled' -and $_.TaskPath -notlike '&#92;Microsoft&#92;*' }
$viec.Count
$viec | ForEach-Object { $_.Actions.Execute } | Where-Object { $_ } | ForEach-Object { switch -Regex ($_) { 'Program Files' {'Program Files'; break} 'AppData|Users|Temp' {'THU MUC NGUOI DUNG'; break} 'Windows|system32' {'Windows'; break} default {'khac'} } } | Group-Object | Format-Table Count, Name</code></pre>
<div class="out">36
Count Name
----- ----
   29 Program Files
    2 khac
    2 THU MUC NGUOI DUNG</div>
<p>36 việc, phần lớn là của phần mềm cài thêm trong <code>Program Files</code>. Hai việc chạy từ thư mục người dùng là chỗ nên mở ra đọc trước (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Bài 21.8</a>).</p>
<h3>6. Windows Security: có ai gác cửa không</h3>
<p>Trang đầu là các ô có dấu xanh, vàng, đỏ. Ba ô nên xem khi khám máy hộ:</p>
<ul>
  <li><strong>Virus &amp; threat protection</strong>: có đang bật không, bộ nhận diện cập nhật bao giờ. Có phần mềm diệt virus khác thì Defender lùi lại, bình thường.</li>
  <li><strong>Firewall &amp; network protection</strong>: đang ở nhà mà mạng ghi Public thì vẫn an toàn, chỉ khó chia sẻ tệp.</li>
  <li><strong>Protection history</strong>: từng chặn thứ gì, hôm nào. Đây là cuốn nhật ký ít người mở.</li>
</ul>
<p>Máy ghi "managed by your organization" mà chủ máy nói là máy riêng: đọc lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Bài 21.8</a>, mục bị tắt bằng chính sách.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Loa của em không hỏng. Windows đang gửi tiếng sang màn hình ngoài. Mình chọn lại loa là xong." Đừng khoe sáu cửa sổ vừa mở. Người nhờ cần biết: hỏng hay không, đã xong chưa, lần sau làm gì.</p>
<h3>Khi nào dừng và đưa người khác</h3>
<ul>
  <li>Phải khởi tạo, định dạng, xoá phân vùng trên một ổ <strong>có thể</strong> có dữ liệu: dừng, hỏi, sao lưu.</li>
  <li>Code 43 trên card màn hình, kèm hình vỡ hay máy tắt: phần cứng, đưa thợ.</li>
  <li>Dịch vụ hay việc hẹn giờ mang tên phần mềm của công ty: để IT của họ xử lý.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔎</span><div class="lz-nbody"><div class="lz-ntitle">Custom Views</div><div class="lz-nsub">Lưu bộ lọc thành một mục riêng trong Event Viewer, lần sau bấm một cái là có.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⏲️</span><div class="lz-nbody"><div class="lz-ntitle">Attach Task To This Event</div><div class="lz-nsub">Bấm phải một sự kiện để Windows tự chạy một việc mỗi khi nó xuất hiện.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔁</span><div class="lz-nbody"><div class="lz-ntitle">Roll Back Driver</div><div class="lz-nsub">Device Manager, thẻ Driver: quay về bản driver trước. Thử đầu tiên khi thiết bị hỏng ngay sau một lần cập nhật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📚</span><div class="lz-nbody"><div class="lz-ntitle">Applications and Services Logs</div><div class="lz-nsub">Nhánh sâu của Event Viewer, mỗi thành phần có nhật ký riêng: Wi-Fi, in ấn, cập nhật. Chi tiết hơn System nhiều.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Dịch vụ ghi Automatic mà đang dừng. Em nghĩ gì?"<br><em>Mẫu:</em> "Em xem có phải loại Trigger Start không. Nếu không thì nó đáng lẽ phải chạy, em tìm lý do trong System log, nguồn Service Control Manager."<br><em>Đào sâu:</em> "Nó cứ chạy vài giây rồi dừng thì sao?"</li>
  <li><strong>Trung bình:</strong> "Event Viewer đầy lỗi đỏ. Em tìm dòng quan trọng thế nào?"<br><em>Mẫu:</em> "Lọc theo giờ sự cố và mức, đếm theo nguồn, rồi so với một ngày bình thường để bỏ tiếng ồn."<br><em>Đào sâu:</em> "Không biết giờ sự cố thì sao?"</li>
  <li><strong>Khó:</strong> "Một máy trong 200 máy cứ mười giờ đêm là chậm. Em làm gì?"<br><em>Mẫu:</em> "Xuất danh sách việc hẹn giờ của nó và của một máy tốt bằng lệnh, so hai danh sách, rồi thử tắt chỗ khác nhau."<br><em>Đào sâu:</em> "Hai danh sách giống hệt thì nghĩ tới gì?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Cửa sổ</th><th>Lệnh</th></tr></thead><tbody>
<tr><td>Lỗi hệ thống gần đây</td><td><code>eventvwr.msc</code></td><td><code>Get-WinEvent -FilterHashtable …</code></td></tr>
<tr><td>Trạng thái dịch vụ</td><td><code>services.msc</code></td><td><code>Get-Service</code>, <code>sc.exe query</code></td></tr>
<tr><td>Thiết bị có vấn đề</td><td><code>devmgmt.msc</code></td><td><code>pnputil /enum-devices /problem</code></td></tr>
<tr><td>Ổ đĩa thật</td><td><code>diskmgmt.msc</code></td><td><code>Get-PhysicalDisk</code>, <code>Get-Disk</code></td></tr>
<tr><td>Việc hẹn giờ</td><td><code>taskschd.msc</code></td><td><code>Get-ScheduledTask</code>, <code>schtasks /query</code></td></tr>
<tr><td>Đang được bảo vệ không</td><td><code>start windowsdefender:</code></td><td><code>Get-MpComputerStatus</code></td></tr>
</tbody></table>
<p>Mọi khối lệnh trong bài đều đã chạy thật.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một máy Windows. Chỉ xem, không đổi gì.</p>
<ol>
  <li>Event Viewer: lọc lỗi trong 24 giờ, mở thẻ XML, chép chuỗi ra một tệp chữ.</li>
  <li>Services: tìm một dịch vụ Automatic đang dừng. Nó có phải Trigger Start không?</li>
  <li>Device Manager: có dấu vàng nào không? Đọc mã số của nó.</li>
  <li>Disk Management: chỉ ra phân vùng EFI và Recovery trên hình. Chúng ghi trống bao nhiêu?</li>
  <li>Task Scheduler: chọn một việc không phải của Microsoft, viết ra nó chạy tệp nào và lúc nào.</li>
</ol>
<p><strong>Đạt khi:</strong> với mỗi cửa sổ bạn nói được một câu về máy của mình mà trước đó chưa biết.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Event Viewer có 135 lỗi của một nguồn rải đều cả tuần, và một lỗi của nguồn khác đúng lúc máy hỏng. Đọc cái nào trước?<br>A. 135 lỗi kia, vì nhiều hơn<br>B. Không cái nào, dòng đỏ chẳng có ý nghĩa<br>C. Lỗi cũ nhất trong 135 lỗi, nơi mọi thứ bắt đầu<br>D. Lỗi duy nhất gần lúc hỏng</li>
  <li>Một dịch vụ ghi "Automatic (Trigger Start)" và đang dừng. Bạn làm gì?<br>A. Không làm gì, khi cần nó tự chạy<br>B. Bật nó và đặt thành Automatic<br>C. Cài lại Windows<br>D. Tắt hẳn, vì rõ ràng không thứ gì dùng nó</li>
  <li>Disk Management ghi phân vùng EFI System 100 MB là "100% free". Điều nào đúng?<br>A. Nó trống, gộp vào được<br>B. Nó sót lại từ bản Windows cũ<br>C. Nó chứa tệp khởi động; đừng đụng vào<br>D. Windows sẽ dọn nó ở lần cập nhật lớn tới</li>
  <li>Card âm thanh báo Code 28. Nó cần gì?<br>A. Một card âm thanh mới<br>B. Driver từ trang của hãng máy<br>C. Một cặp loa to hơn<br>D. Một phần mềm bên thứ ba cập nhật mọi driver cùng lúc</li>
  <li>Bạn nghi một việc hẹn giờ làm máy chậm lúc 22:00. Cách thử an toàn nhất?<br>A. Tắt (Disable) nó vài hôm<br>B. Xoá nó<br>C. Đổi giờ của máy<br>D. Xoá mọi việc không phải của Microsoft</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dịch vụ (service)</span><span class="v">chương trình chạy nền, không có cửa sổ, thường chạy trước cả khi đăng nhập</span></div>
  <div class="kv"><span class="k">Trigger Start</span><span class="v">chỉ chạy khi có sự kiện cần tới nó</span></div>
  <div class="kv"><span class="k">Driver</span><span class="v">phần mềm nối Windows với một thiết bị</span></div>
  <div class="kv"><span class="k">Unallocated</span><span class="v">vùng trên ổ chưa thuộc phân vùng nào</span></div>
  <div class="kv"><span class="k">RAW</span><span class="v">Windows không nhận ra định dạng của phân vùng</span></div>
  <div class="kv"><span class="k">Service Control Manager</span><span class="v">thành phần Windows bật, tắt và theo dõi mọi dịch vụ</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>D.</strong> Thứ lặp lại hằng ngày là tiếng ồn. Thứ xuất hiện một lần đúng lúc mới là manh mối.</li>
  <li><strong>A.</strong> Trigger Start nghĩa là có sự kiện gọi thì nó mới chạy. Đang dừng là bình thường.</li>
  <li><strong>C.</strong> Microsoft cảnh báo con số có thể sai với EFI và Recovery, và khuyên không sửa chúng.</li>
  <li><strong>B.</strong> Code 28 nghĩa là chưa có driver. Lấy từ hãng, đúng tên máy.</li>
  <li><strong>A.</strong> Tắt là trả lời được câu hỏi, và bật lại chỉ bằng một cái bấm.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Event Viewer: lọc theo giờ và mức, đếm theo nguồn. Máy khoẻ cũng có lỗi đỏ.</li>
  <li>Services: đọc Startup Type cùng với Status.</li>
  <li>Device Manager: con số trong ngoặc nói nhiều hơn câu chữ.</li>
  <li>Disk Management: nhìn hình trước, không tin "100% free" ở phân vùng EFI và Recovery.</li>
  <li>Chậm đúng giờ thì mở Task Scheduler. Tắt thử, đừng xoá.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4, năm công cụ có sẵn của macOS</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/system-configuration-tools-in-windows-f8a49657-b038-43b8-82d3-28bea0c5666b" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Microsoft: công cụ cấu hình của Windows</span><span class="lc-sub">Event Viewer, Computer Management và cách mở</span></span>
</a>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/error-codes-in-device-manager-in-windows-524e9e89-4dee-8883-0afa-6bca0456324e" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Microsoft: mã lỗi trong Device Manager</span><span class="lc-sub">đủ các mã, kèm cách xử lý</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/storage/disk-management/overview-of-disk-management" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Disk Management</span><span class="lc-sub">gồm cảnh báo về phân vùng EFI và Recovery</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-security-center-antivirus" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows Security</span><span class="lc-sub">xem trạng thái và lịch sử chặn</span></span>
</a>
</div>
`,
};
