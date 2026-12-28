export default {
  title: "21.4 — A full disk and a dying disk: data first|||21.4 — Ổ đầy, và ổ sắp hỏng: cứu dữ liệu trước, dọn sau",
  slug: "lnx-21-4-o-day-o-hong",
  type: 'LESSON',
  isFreePreview: true,
  description: "Phân biệt ổ đầy với ổ sắp hỏng, tìm thứ chiếm chỗ, đọc SMART và nhật ký đúng nguồn, sao lưu rồi chứng minh bản sao giống hệt.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.4 · Examining and fixing computers from the command line</span>
<h2>A full disk and a dying disk: in both cases the data comes first</h2>
<p class="lead">Your cousin writes: "It says the disk is full. I deleted some photos and it is still red. And yesterday it could not open one of my files." Two sentences, two completely different illnesses. A full disk gets cleaned. A dying disk must <strong>not be cleaned at all</strong>: copy the data off it now. Mixing up the two is the fastest way to lose the wedding photos.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Tell "full" from "dying" before touching a single file.</li>
  <li>Find what takes the most room on all three systems, including the system's own hidden files.</li>
  <li>Know what may be deleted, what needs a question first, and what is never deleted by hand.</li>
  <li>Ask a disk about its health, and know how far to trust the answer.</li>
  <li>Make a backup and then <strong>prove</strong> the copy is identical.</li>
</ul>
</div>
<h3>The first question: full or dying</h3>
<table><thead><tr><th>Sign</th><th>Points to</th><th>First action</th></tr></thead><tbody>
<tr><td>"No space left", new files cannot be saved</td><td>full</td><td>see how much is left</td></tr>
<tr><td>Old files will not open, names turn into odd characters</td><td>dying</td><td><strong>stop writing</strong>, copy the data off</td></tr>
<tr><td>Copying always hangs at the same file</td><td>dying</td><td>stop writing, copy the data off</td></tr>
<tr><td>Steady clicking from the disk</td><td>mechanical failure</td><td>switch off at once, repair shop</td></tr>
<tr><td>Slower month by month, 2% free</td><td>full</td><td>see how much is left</td></tr>
</tbody></table>
<div class="callout danger">
<p><strong>If you suspect a dying disk, do not:</strong> run <code>chkdsk /r</code>, <code>fsck</code> or any "repair disk"; install recovery software on that same disk; delete things to lighten it; copy the whole disk when one folder is enough. Every read and write forces a weak disk to work. Copy the most precious things first, onto another disk.</p>
</div>
<h3>How much is left, and who is using it</h3>
<p>macOS:</p>
<pre><code class="language-bash">df -h /System/Volumes/Data                       # the volume with your data
diskutil info / | grep 'Container Free'
tmutil listlocalsnapshots / | wc -l              # local Time Machine snapshots</code></pre>
<div class="out">Filesystem      Size    Used   Avail Capacity iused ifree %iused  Mounted on
/dev/disk3s5   926Gi   873Gi    12Gi    99%     11M  123M    8%   /System/Volumes/Data
   Container Free Space:      12.7 GB (12651532288 Bytes) (exactly 24710024 512-Byte-Units)
       1</div>
<p>The last line counts the Time Machine snapshots kept on the disk itself, including one heading line; 1 means there are none. If there are many, they hold on to the space of files you already deleted. macOS clears them when it needs room, so free space sometimes grows slowly after a clean-up.</p>
<p>Linux:</p>
<pre><code class="language-bash">df -h / /boot
du -xh --max-depth=1 /usr 2&gt;/dev/null | sort -rh | head -4      # -x: stay on this disk
journalctl --disk-usage</code></pre>
<div class="out">Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1  477G  456G   20G  96% /
/dev/sda2       2.0G  637M  1.2G  35% /boot
18G	/usr
7.7G	/usr/lib64
4.7G	/usr/share
3.3G	/usr/lib
Archived and active journals take up 3.9G in the file system.</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-Volume | Where-Object DriveLetter | Format-Table DriveLetter, @{n='ConLaiGB';e={[int]($_.SizeRemaining/1GB)}}, @{n='TongGB';e={[int]($_.Size/1GB)}}
cmd /c "dir /a C:&#92;*.sys" | Select-String '&#92;.sys'      # Windows' own hidden files</code></pre>
<div class="out">DriveLetter ConLaiGB TongGB
----------- -------- ------
          D       44    203
          E      182    244
          C      230    476

12/28/2026  08:57 PM     2,147,483,648 pagefile.sys
12/28/2026  08:57 PM        16,777,216 swapfile.sys</div>
<p><code>pagefile.sys</code> is what Windows uses when memory is short. On other machines you may also see <code>hiberfil.sys</code>, where memory is stored during hibernation, usually several GB. <strong>Never delete</strong> these two by hand. To give up hibernation there is an official command, <code>powercfg /hibernate off</code>; it needs administrator rights and was not run for this lesson.</p>
<h3>Go from the top down, one level at a time</h3>
<p>Do not scan the whole disk at once. Ask which folder is heaviest, step into it, and ask again. Below is a sample folder made for practice:</p>
<pre><code class="language-bash">cd ~/may-nguoi-nho
du -sh * | sort -rh                              # which folder is heavy
find . -type f -size +10M -exec ls -lh {} + | awk '{print $5, $6, $7, $NF}'      # files over 10 MB</code></pre>
<div class="out"> 60M	tai-ve
 25M	phim
 12M	anh-cuoi
25M Dec 28 ./phim/phim-cu.mp4
60M Dec 28 ./tai-ve/cai-dat.dmg</div>
<p>On Windows:</p>
<pre><code class="language-powershell">Set-Location may-nguoi-nho
Get-ChildItem -Directory | ForEach-Object { [pscustomobject]@{ ThuMuc = $_.Name; MB = [int]((Get-ChildItem $_.FullName -Recurse -File -Force | Measure-Object Length -Sum).Sum / 1MB) } } | Sort-Object MB -Descending
Get-ChildItem -Recurse -File | Where-Object Length -gt 10MB | Sort-Object Length -Descending | Format-Table @{n='MB';e={[int]($_.Length/1MB)}}, LastWriteTime, Name</code></pre>
<div class="out">ThuMuc   MB
------   --
tai-ve   60
phim     25
anh-cuoi 12

MB LastWriteTime          Name
-- -------------          ----
60 12/28/2026 10:20:29 PM cai-dat.exe
25 12/28/2026 10:20:30 PM phim-cu.mp4</div>
<p>Two questions, two views: <code>du</code> tells you which <strong>folder</strong> is heavy, <code>find</code> tells you which <strong>file</strong> is large. Use both, because ten thousand small files never show up in a list of large ones. Digging into a full disk on a server, including running out of inodes and deleted files that still take room, is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Lesson 10.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — you deleted it, but the space did not come back.</strong> Four common reasons: the file is still in the Trash or Recycle Bin; a program still has it open; a Time Machine or Btrfs snapshot still holds it; or the folder is synchronised with the cloud and only a shell of the file was on this machine. The last one is the most dangerous: deleting inside a OneDrive or iCloud Drive folder also deletes it <strong>in the cloud</strong> and on every other device. If it was a mistake, go to the service's website <strong>at once</strong>: the OneDrive recycle bin (personal accounts) and file recovery on iCloud.com both keep files for 30 days, according to Microsoft and Apple. Once that bin has been emptied, there is no way back.</p></div>
<h3>What may go and what must stay</h3>
<table><thead><tr><th>Group</th><th>Examples</th><th>How</th></tr></thead><tbody>
<tr><td>Safe, it grows back</td><td>caches of the browser, <code>npm</code>, <code>brew</code></td><td>the clean-up button or command of that same program</td></tr>
<tr><td>Ask the owner</td><td>Downloads, films, old installers, phone backups</td><td>open the list and let <strong>them</strong> point at each item</td></tr>
<tr><td>Use the system's own tool</td><td>old Windows updates, system logs, temporary files</td><td>Settings → System → Storage; <code>journalctl --vacuum-size=500M</code> (needs sudo)</td></tr>
<tr><td>Never by hand</td><td><code>C:&#92;Windows&#92;WinSxS</code>, <code>C:&#92;Windows&#92;Installer</code>, <code>/usr</code>, <code>/System</code>, files in <code>/var/lib</code></td><td>leave them alone</td></tr>
</tbody></table>
<p>On the Linux machine above, system logs take 3.9 GB: a good, safe target with its own command. That command changes the machine, so it was not run here; read more in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Lesson 10.3</a>.</p>
<p>A safe order for a clean-up session: back up the precious things → empty the Trash (ask first) → move films and installers to an external disk → uninstall heavy unused apps the official way → measure again. Stop at around 15–20% free. It does not have to be spotless.</p>
<h3>Asking the disk: "how do you feel?"</h3>
<p>A disk keeps its own health record, called <strong>SMART</strong>. macOS:</p>
<pre><code class="language-bash">diskutil info disk0 | grep SMART</code></pre>
<div class="out">   SMART Status:              Verified</div>
<p>Windows; the second part needs an administrator window:</p>
<pre><code class="language-powershell">Get-PhysicalDisk | Format-Table MediaType, BusType, HealthStatus, OperationalStatus
Get-PhysicalDisk | Get-StorageReliabilityCounter | Format-Table Wear, Temperature, PowerOnHours, ReadErrorsUncorrected</code></pre>
<div class="out">MediaType BusType HealthStatus OperationalStatus
--------- ------- ------------ -----------------
SSD       SATA    Healthy      OK
SSD       NVMe    Healthy      OK

Wear Temperature PowerOnHours ReadErrorsUncorrected
---- ----------- ------------ ---------------------
   0          32
   0          28 3786</div>
<p><code>Wear</code> is how much of an SSD's life is used: 0 is nearly new, 100 is the end of the life its maker planned for. An empty cell means the disk <strong>did not answer</strong>; it does not mean zero.</p>
<p>Linux:</p>
<pre><code class="language-bash">smartctl -H /dev/nvme0n1 | tail -1
journalctl -k -b | grep -E 'BTRFS info.*errs' | sed -E 's/.*kernel: //; s/device nvme0n1p1/device sdb1/; s#/dev/nvme0n1p1#/dev/sdb1#'</code></pre>
<div class="out">Smartctl open device: /dev/nvme0n1 failed: Permission denied
BTRFS info (device sdb1): bdev /dev/sdb1 errs: wr 0, rd 0, flush 0, corrupt 4, gen 0</div>
<p>Two lessons in two lines. First: <code>smartctl</code> needs administrator rights, so an ordinary account cannot ask. Second, a gift from the Btrfs file system: it checks every block of data by itself and has counted <strong><code>corrupt 4</code></strong>, four times when the content did not match its checksum. (The disk's name in this block was changed.) The counter adds up over the disk's whole history, so the four errors may be old. What to do: write the number down, back up, and check in a few days whether it <strong>has grown</strong>. If it has, replace the disk or look for a memory or cable fault.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "SMART says Verified, so the disk is healthy".</strong> It only means the disk <strong>has not noticed</strong> a coming failure. Many disks die without a warning. Read it one way only: believe bad news at once; after good news you still need a backup.</p></div>
<h3>Finding disk errors in the Windows log</h3>
<p>Advice you often find online: "look for IDs 7, 129 and 153 in the System log". Let us do exactly that:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; Id=7,129,153 } -MaxEvents 3 | Format-Table Id, ProviderName      # source not filtered
Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='disk','Ntfs','stornvme','storahci'; Level=1,2,3 } -MaxEvents 3 -ErrorAction SilentlyContinue | Format-Table TimeCreated, Id, ProviderName      # source filtered
'so dong sau khi loc dung: ' + @(Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='disk','Ntfs','stornvme','storahci'; Level=1,2,3 } -ErrorAction SilentlyContinue).Count</code></pre>
<div class="out"> Id ProviderName
 -- ------------
  7 Microsoft-Windows-Hyper-V-VmSwitch
129 Microsoft-Windows-Hyper-V-Hypervisor
153 Microsoft-Windows-Kernel-Boot

so dong sau khi loc dung: 0</div>
<p>The first three lines look like disk trouble. Now read the source column: they come from Hyper-V and from the boot process and have <strong>nothing to do with a disk</strong>. An event number has a meaning only together with its source. Filter by the real disk sources and 0 lines remain. Without noticing, you would have told someone to buy a new disk for no reason.</p>
<h3>Back up, then prove the copy is right</h3>
<p>"Copied" is not yet "copied correctly". On Mac and Linux:</p>
<pre><code class="language-bash">mkdir sao-luu
rsync -a anh-cuoi/ sao-luu/anh-cuoi/
diff -rq anh-cuoi sao-luu/anh-cuoi &amp;&amp; echo "giong het"
printf 'X' | dd of=sao-luu/anh-cuoi/anh-2.jpg bs=1 seek=100000 conv=notrunc 2&gt;/dev/null      # pretend the disk is failing: change one byte
ls -l anh-cuoi/anh-2.jpg sao-luu/anh-cuoi/anh-2.jpg | awk '{print $5, $NF}'      # the size is still equal
diff -rq anh-cuoi sao-luu/anh-cuoi</code></pre>
<div class="out">giong het
4194304 anh-cuoi/anh-2.jpg
4194304 sao-luu/anh-cuoi/anh-2.jpg
Files anh-cuoi/anh-2.jpg and sao-luu/anh-cuoi/anh-2.jpg differ</div>
<p>The block deliberately changes <strong>exactly one byte</strong> in the copy. The size stays equal and no eye could spot it, but <code>diff -rq</code> does. On Windows, <code>robocopy</code> copies and <code>Get-FileHash</code> compares:</p>
<pre><code class="language-powershell">robocopy anh-cuoi sao-luu&#92;anh-cuoi /E /NJH /NJS /NP /NDL /NS
"ma thoat lan 1: $LASTEXITCODE"
robocopy anh-cuoi sao-luu&#92;anh-cuoi /E /NJH /NJS /NP /NDL /NS | Out-Null
"ma thoat lan 2: $LASTEXITCODE"
$goc = Get-ChildItem anh-cuoi | Get-FileHash; $sao = Get-ChildItem sao-luu&#92;anh-cuoi | Get-FileHash
if (Compare-Object $goc.Hash $sao.Hash) { 'KHAC NHAU' } else { 'giong het' }</code></pre>
<div class="out">	    New File  			C:&#92;Users&#92;an&#92;hoc-windows&#92;may-nguoi-nho&#92;anh-cuoi&#92;anh-1.jpg
	    New File  			C:&#92;Users&#92;an&#92;hoc-windows&#92;may-nguoi-nho&#92;anh-cuoi&#92;anh-2.jpg
	    New File  			C:&#92;Users&#92;an&#92;hoc-windows&#92;may-nguoi-nho&#92;anh-cuoi&#92;anh-3.jpg
ma thoat lan 1: 1
ma thoat lan 2: 0
giong het</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>robocopy</code> returns 1 and that is success.</strong> 0 means "nothing needed copying", 1 means "files were copied". Only <strong>8 and above</strong> are failures. A script that treats every non-zero code as an error raises a false alarm.</p></div>
<p>Do not use <code>rsync --delete</code> or <code>robocopy /MIR</code> when rescuing data: both <strong>delete</strong> at the destination whatever is missing at the source. Swap the two folders by mistake and everything is gone. The rule of three copies, two kinds of storage and one kept elsewhere: <a href="/courses/content-creator/learn?lessonSlug=cr-11-2-sao-luu-3-2-1">the 3-2-1 backup</a>.</p>
<h3>The whole routine</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Full or dying?</span><span class="lz-d">judge by the signs, touch no file yet</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Copy the most precious things to another disk</span><span class="lz-d">then compare copy and original</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Check the disk's health</span><span class="lz-d">SMART and the log, with the right source</span></div>
  <div class="lz-step"><span class="lz-k">4a</span><span class="lz-t">Healthy</span><span class="lz-d">find the heavy things, the owner chooses, clean, measure again</span></div>
  <div class="lz-step"><span class="lz-k">4b</span><span class="lz-t">Unhealthy</span><span class="lz-d">stop after step 2, replace the disk, copy the data back</span></div>
</div>
<h3>What to tell the person</h3>
<p>Full: "You have 3 GB left. The heaviest thing is an 80 GB film folder. Tell me which films to keep and I will move them to an external disk. I made a copy of your photos and compared it: identical."</p>
<p>Dying: "The disk itself is reporting errors. Your photos and documents are safe on the external disk. Please save nothing new on this computer; we replace the disk, about half a day."</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>Precious data with no copy, and the disk clicks or disappears: switch off and find a data recovery service. Every further attempt lowers the odds.</li>
  <li>The disk is encrypted (BitLocker, FileVault) and the owner no longer has the recovery key: stop and find the key first.</li>
  <li>The copy has frozen the machine twice at the same file.</li>
</ul>
<h3>Going further: many machines and servers</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📉</span><div class="lz-nbody"><div class="lz-ntitle">Watch the trend</div><div class="lz-nsub">The absolute number says little. A disk growing 2 GB a day with 20 GB left is an incident in ten days. Alert on days remaining.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Watch the error counters</div><div class="lz-nsub"><code>btrfs device stats</code> and <code>smartctl -a</code> (need sudo, not run here). What matters is <strong>whether they grow</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧊</span><div class="lz-nbody"><div class="lz-ntitle">Image a weak disk</div><div class="lz-nsub"><code>ddrescue</code> reads the good parts first, the bad ones later, and remembers where it was. It has to be installed; not run here.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔄</span><div class="lz-nbody"><div class="lz-ntitle">Rehearse the restore</div><div class="lz-nsub">A backup that was never restored is not a backup yet. Once a month, bring one folder back and compare.</div></div></div>
</div>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "The disk is full. How do you find what takes the room?"<br><em>Sample:</em> "<code>df -h</code> tells me which disk, then <code>du -xh --max-depth=1</code> from the top, stepping into the heaviest folder."<br><em>Follow-up:</em> "What is <code>-x</code> for?"</li>
  <li><strong>Intermediate:</strong> "You deleted a 20 GB file and <code>df</code> did not change."<br><em>Sample:</em> "A program may still have it open, a snapshot may hold it, or it is in the Trash. I look with <code>lsof +L1</code> and list the snapshots."<br><em>Follow-up:</em> "How do you get the room back without restarting the server?"</li>
  <li><strong>Hard:</strong> "SMART is fine but the user reports damaged files. Whom do you believe?"<br><em>Sample:</em> "The bad sign. I back up first, then search the log for disk errors by the right source, and check cables and memory. A good SMART result does not rule out a bad disk."<br><em>Follow-up:</em> "Which file systems detect silent corruption by themselves?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Disk space left</td><td><code>Get-Volume</code></td><td><code>df -h /System/Volumes/Data</code></td><td><code>df -h</code></td></tr>
<tr><td>The heavy folder</td><td>block 05 above</td><td><code>du -sh * | sort -rh</code></td><td><code>du -xh --max-depth=1 | sort -rh</code></td></tr>
<tr><td>The large files</td><td><code>Get-ChildItem -Recurse -File | Where-Object Length -gt 1GB</code></td><td><code>find . -size +1G</code></td><td><code>find . -size +1G</code></td></tr>
<tr><td>Disk health</td><td><code>Get-PhysicalDisk</code></td><td><code>diskutil info disk0</code></td><td><code>sudo smartctl -H /dev/…</code></td></tr>
<tr><td>Copy a whole folder</td><td><code>robocopy source target /E</code></td><td><code>rsync -a source/ target/</code></td><td><code>rsync -a source/ target/</code></td></tr>
<tr><td>Compare a copy</td><td><code>Get-FileHash</code></td><td><code>diff -rq</code></td><td><code>diff -rq</code></td></tr>
</tbody></table>
<p>Run for real, except <code>sudo smartctl</code>, the clean-up commands (<code>journalctl --vacuum-size</code>, <code>powercfg /hibernate off</code>) and the "going further" part.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine and about 200 MB of free space. Work only inside the practice folder.</p>
<ol>
  <li>Create a folder <code>tap-o-dia</code> ("disk practice") with a few pictures and one large file. Use the two commands above to point out the heaviest folder and the largest file.</li>
  <li>Back it up to <code>tap-sao-luu</code> ("backup practice") and compare. The result must be "identical".</li>
  <li>Change one character in one file of the copy. Compare again. Does the command notice?</li>
  <li>Ask for the health of your own disk. Write one sentence: which number would make you act?</li>
  <li>Find the three heaviest things in your home folder. Put each into one of the four groups of the table above. Delete nothing yet.</li>
</ol>
<p><strong>Done when:</strong> you own a copy that has been proven right, and you can say why a good SMART result is not enough.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>Copying a photo folder hangs for a minute, always at the same file. What do you do next?<br>A. Run a full disk repair first<br>B. Delete big files so the disk can breathe<br>C. Install a recovery program on this disk<br>D. Copy the most precious folders elsewhere</li>
  <li><code>robocopy</code> finished with exit code 1. What happened?<br>A. Files were copied<br>B. It failed at the first file<br>C. The destination is full<br>D. One file was damaged, the rest are fine</li>
  <li>You find event ID 153 in the System log. What must you read before blaming the disk?<br>A. How many letters the message has<br>B. The Windows version<br>C. The source of the event<br>D. Nothing: 153 always means a disk fault</li>
  <li>The copy has the same number of files and the same sizes. Is it proven identical?<br>A. Yes, sizes never lie<br>B. No, one wrong byte keeps the size equal<br>C. Yes, if the dates also match<br>D. No, only opening every photo by hand can prove it</li>
  <li>Someone frees space by deleting photos inside their iCloud Drive folder. What is the risk?<br>A. The Mac becomes slower<br>B. The photos turn into copies<br>C. None, the cloud always keeps its own copy<br>D. They vanish from the cloud and other devices</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SMART</span><span class="v">the health record a disk keeps about itself</span></div>
  <div class="kv"><span class="k">Snapshot</span><span class="v">an older state of the disk, including files deleted since</span></div>
  <div class="kv"><span class="k">Wear</span><span class="v">the part of an SSD's writing life already used</span></div>
  <div class="kv"><span class="k">Hash</span><span class="v">a short string computed from the content; other content, other string</span></div>
  <div class="kv"><span class="k">Bit rot</span><span class="v">data that is wrong without any error message</span></div>
  <div class="kv"><span class="k">Page file, swap</span><span class="v">room on the disk used when memory is short</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>D.</strong> This looks like a dying disk. Get the data off first; repairs and installs force it to work and write.</li>
  <li><strong>A.</strong> 0 means nothing to copy, 1 means copied. Failures start at 8.</li>
  <li><strong>C.</strong> In this lesson 153 came from Kernel-Boot. The same number means different things for different sources.</li>
  <li><strong>B.</strong> Compare the content with <code>diff -rq</code> or a hash. The lesson changed one byte and the size did not move.</li>
  <li><strong>D.</strong> Synchronising repeats the deletion everywhere. Look in the service's web recycle bin at once (30 days). Sync is not a backup.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Full: clean. Dying: copy off and stop writing. Decide which before touching anything.</li>
  <li>Go top-down with <code>du</code>, find large files with <code>find</code>. The owner chooses what goes.</li>
  <li>Never delete the system's files by hand. Be careful in folders synchronised with the cloud.</li>
  <li>Believe SMART when it is bad; when it is good, back up anyway.</li>
  <li>A copy can be trusted only after every file was compared with the original.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5, "the Internet is gone": from the cable to DNS</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/free-up-drive-space-in-windows-85529ccb-c365-490d-b548-831022bc9b32" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: free up drive space</span><span class="lc-sub">the official way to clean</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Microsoft: robocopy</span><span class="lc-sub">every option and the table of exit codes</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102624" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: free up storage space on Mac</span><span class="lc-sub">what takes room and how to clear it</span></span>
</a>
<a class="link-card" href="https://btrfs.readthedocs.io/en/latest/btrfs-device.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Btrfs: device stats</span><span class="lc-sub">what the five error counters mean</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.4 · Khám và chữa máy bằng lệnh</span>
<h2>Ổ đầy, và ổ sắp hỏng: chuyện nào cũng phải cứu dữ liệu trước</h2>
<p class="lead">Chị họ nhắn: "Máy báo hết dung lượng, chị xoá mấy tấm ảnh rồi mà vẫn đỏ. Với cả hôm qua nó báo không mở được một tệp." Hai câu, hai bệnh khác hẳn nhau. Ổ đầy thì dọn. Ổ sắp hỏng thì <strong>không được dọn gì hết</strong>: chép dữ liệu ra ngay. Lẫn hai việc này là cách mất ảnh cưới nhanh nhất.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Phân biệt "đầy" với "sắp hỏng" trước khi chạm vào bất cứ tệp nào.</li>
  <li>Tìm thứ chiếm chỗ nhất trên cả ba hệ, kể cả tệp ẩn của hệ điều hành.</li>
  <li>Biết thứ gì xoá được, thứ gì phải hỏi, thứ gì không bao giờ xoá tay.</li>
  <li>Hỏi ổ đĩa về sức khoẻ của nó và biết câu trả lời đáng tin tới đâu.</li>
  <li>Sao lưu rồi <strong>chứng minh</strong> bản sao giống hệt bản gốc.</li>
</ul>
</div>
<h3>Câu hỏi đầu tiên: đầy hay hỏng</h3>
<table><thead><tr><th>Dấu hiệu</th><th>Nghiêng về</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td>"Hết dung lượng", không lưu được tệp mới</td><td>đầy</td><td>xem còn bao nhiêu</td></tr>
<tr><td>Tệp cũ mở không được, tên tệp thành ký tự lạ</td><td>hỏng</td><td><strong>dừng ghi</strong>, chép dữ liệu ra</td></tr>
<tr><td>Chép một tệp thì đứng rất lâu ở đúng một chỗ</td><td>hỏng</td><td>dừng ghi, chép dữ liệu ra</td></tr>
<tr><td>Ổ kêu lạch cạch đều đều</td><td>hỏng phần cơ</td><td>tắt máy ngay, đưa thợ</td></tr>
<tr><td>Máy chậm dần theo tháng, còn 2% trống</td><td>đầy</td><td>xem còn bao nhiêu</td></tr>
</tbody></table>
<div class="callout danger">
<p><strong>Nghi ổ hỏng thì đừng làm mấy việc này:</strong> đừng chạy <code>chkdsk /r</code>, <code>fsck</code> hay "sửa ổ đĩa"; đừng cài phần mềm cứu dữ liệu vào chính ổ đó; đừng xoá bớt cho nhẹ; đừng chép cả ổ nếu chỉ cần một thư mục. Mỗi lần đọc và ghi là một lần ép cái ổ yếu làm việc. Chép thứ quý nhất trước, sang một ổ khác.</p>
</div>
<h3>Ổ còn bao nhiêu, và ai đang chiếm</h3>
<p>macOS:</p>
<pre><code class="language-bash">df -h /System/Volumes/Data                       # ổ chứa dữ liệu của bạn
diskutil info / | grep 'Container Free'
tmutil listlocalsnapshots / | wc -l              # số bản chụp Time Machine nằm ngay trên ổ</code></pre>
<div class="out">Filesystem      Size    Used   Avail Capacity iused ifree %iused  Mounted on
/dev/disk3s5   926Gi   873Gi    12Gi    99%     11M  123M    8%   /System/Volumes/Data
   Container Free Space:      12.7 GB (12651532288 Bytes) (exactly 24710024 512-Byte-Units)
       1</div>
<p>Dòng cuối là số bản chụp (snapshot) của Time Machine nằm ngay trên ổ, kèm một dòng tiêu đề; ở đây là 1, tức không có bản nào. Nếu có nhiều, chúng giữ lại dung lượng của những tệp bạn đã xoá. macOS tự dọn khi cần chỗ, nên con số trống đôi khi tăng chậm sau khi xoá.</p>
<p>Linux:</p>
<pre><code class="language-bash">df -h / /boot
du -xh --max-depth=1 /usr 2&gt;/dev/null | sort -rh | head -4      # -x: không đi sang ổ khác
journalctl --disk-usage</code></pre>
<div class="out">Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1  477G  456G   20G  96% /
/dev/sda2       2.0G  637M  1.2G  35% /boot
18G	/usr
7.7G	/usr/lib64
4.7G	/usr/share
3.3G	/usr/lib
Archived and active journals take up 3.9G in the file system.</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-Volume | Where-Object DriveLetter | Format-Table DriveLetter, @{n='ConLaiGB';e={[int]($_.SizeRemaining/1GB)}}, @{n='TongGB';e={[int]($_.Size/1GB)}}
cmd /c "dir /a C:&#92;*.sys" | Select-String '&#92;.sys'      # tệp ẩn của chính Windows</code></pre>
<div class="out">DriveLetter ConLaiGB TongGB
----------- -------- ------
          D       44    203
          E      182    244
          C      230    476

12/28/2026  08:57 PM     2,147,483,648 pagefile.sys
12/28/2026  08:57 PM        16,777,216 swapfile.sys</div>
<p><code>pagefile.sys</code> là chỗ Windows dùng khi thiếu RAM. Trên máy khác bạn có thể thấy thêm <code>hiberfil.sys</code>, chỗ cất RAM khi ngủ đông, thường nặng vài GB trở lên. <strong>Đừng xoá tay</strong> hai tệp này. Muốn bỏ ngủ đông thì có lệnh chính thức <code>powercfg /hibernate off</code>, cần quyền quản trị, và bài này chưa chạy.</p>
<h3>Đi từ trên xuống, mỗi lần một tầng</h3>
<p>Đừng quét cả ổ ngay. Hỏi thư mục nào nặng nhất, bước vào đó, rồi hỏi lại. Dưới đây là một thư mục mẫu mình dựng để tập:</p>
<pre><code class="language-bash">cd ~/may-nguoi-nho
du -sh * | sort -rh                              # thư mục nào nặng
find . -type f -size +10M -exec ls -lh {} + | awk '{print $5, $6, $7, $NF}'      # tệp nào trên 10 MB</code></pre>
<div class="out"> 60M	tai-ve
 25M	phim
 12M	anh-cuoi
25M Dec 28 ./phim/phim-cu.mp4
60M Dec 28 ./tai-ve/cai-dat.dmg</div>
<p>Trên Windows:</p>
<pre><code class="language-powershell">Set-Location may-nguoi-nho
Get-ChildItem -Directory | ForEach-Object { [pscustomobject]@{ ThuMuc = $_.Name; MB = [int]((Get-ChildItem $_.FullName -Recurse -File -Force | Measure-Object Length -Sum).Sum / 1MB) } } | Sort-Object MB -Descending
Get-ChildItem -Recurse -File | Where-Object Length -gt 10MB | Sort-Object Length -Descending | Format-Table @{n='MB';e={[int]($_.Length/1MB)}}, LastWriteTime, Name</code></pre>
<div class="out">ThuMuc   MB
------   --
tai-ve   60
phim     25
anh-cuoi 12

MB LastWriteTime          Name
-- -------------          ----
60 12/28/2026 10:20:29 PM cai-dat.exe
25 12/28/2026 10:20:30 PM phim-cu.mp4</div>
<p>Hai câu hỏi, hai góc nhìn: <code>du</code> cho biết <strong>thư mục</strong> nào nặng, <code>find</code> cho biết <strong>tệp</strong> nào to. Dùng cả hai, vì mười nghìn tệp nhỏ không bao giờ hiện trong danh sách tệp to. Cách đào ổ đầy trên máy chủ, gồm hết inode và tệp đã xoá mà vẫn chiếm chỗ, đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Bài 10.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá rồi mà ổ không trống ra.</strong> Bốn lý do hay gặp: tệp còn nằm trong Thùng rác; một chương trình còn đang mở tệp đó; bản chụp của Time Machine hay Btrfs còn giữ; hoặc thư mục đó là tệp đồng bộ đám mây chỉ có cái vỏ trên máy. Trường hợp cuối nguy hiểm nhất: xoá trong thư mục OneDrive hay iCloud Drive là xoá luôn <strong>trên đám mây</strong> và mọi máy khác. Lỡ xoá thì vào <strong>ngay</strong> trang web của dịch vụ: thùng rác của OneDrive (tài khoản cá nhân) và mục khôi phục tệp trên iCloud.com đều giữ tệp trong 30 ngày, theo tài liệu của Microsoft và Apple. Dọn thùng rác đó rồi thì hết cách.</p></div>
<h3>Cái gì xoá được, cái gì không</h3>
<table><thead><tr><th>Nhóm</th><th>Ví dụ</th><th>Cách làm</th></tr></thead><tbody>
<tr><td>Xoá được, tự sinh lại</td><td>bộ nhớ đệm của trình duyệt, của <code>npm</code>, của <code>brew</code></td><td>dùng nút hoặc lệnh dọn của chính chương trình đó</td></tr>
<tr><td>Phải hỏi chủ máy</td><td>Downloads, phim, bộ cài cũ, bản sao điện thoại</td><td>mở danh sách, để <strong>họ</strong> chỉ từng mục</td></tr>
<tr><td>Dùng công cụ của hệ điều hành</td><td>bản cập nhật Windows cũ, log hệ thống, tệp tạm</td><td>Settings → System → Storage; <code>journalctl --vacuum-size=500M</code> (cần sudo)</td></tr>
<tr><td>Không bao giờ xoá tay</td><td><code>C:&#92;Windows&#92;WinSxS</code>, <code>C:&#92;Windows&#92;Installer</code>, <code>/usr</code>, <code>/System</code>, tệp trong <code>/var/lib</code></td><td>để nguyên</td></tr>
</tbody></table>
<p>Trên máy Linux ở trên, log hệ thống chiếm 3,9 GB: một mục tiêu tốt, an toàn, và có lệnh riêng. Lệnh dọn đó đổi máy nên bài này chưa chạy; đọc thêm ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Bài 10.3</a>.</p>
<p>Thứ tự an toàn cho một buổi dọn: sao lưu thứ quý → dọn Thùng rác (hỏi trước) → chuyển phim, bộ cài sang ổ ngoài → gỡ ứng dụng nặng không dùng bằng cách gỡ chính thức → đo lại. Dừng khi còn trống khoảng 15–20%. Không cần dọn tới sạch bong.</p>
<h3>Hỏi ổ đĩa: "mày có khoẻ không?"</h3>
<p>Ổ đĩa tự ghi sổ sức khoẻ, gọi là <strong>SMART</strong>. macOS:</p>
<pre><code class="language-bash">diskutil info disk0 | grep SMART</code></pre>
<div class="out">   SMART Status:              Verified</div>
<p>Windows, cần cửa sổ quản trị cho phần sau:</p>
<pre><code class="language-powershell">Get-PhysicalDisk | Format-Table MediaType, BusType, HealthStatus, OperationalStatus
Get-PhysicalDisk | Get-StorageReliabilityCounter | Format-Table Wear, Temperature, PowerOnHours, ReadErrorsUncorrected</code></pre>
<div class="out">MediaType BusType HealthStatus OperationalStatus
--------- ------- ------------ -----------------
SSD       SATA    Healthy      OK
SSD       NVMe    Healthy      OK

Wear Temperature PowerOnHours ReadErrorsUncorrected
---- ----------- ------------ ---------------------
   0          32
   0          28 3786</div>
<p><code>Wear</code> là phần trăm độ mòn của SSD: 0 là gần như mới, tới 100 là hết tuổi thọ hãng dự tính. Ô trống nghĩa là ổ <strong>không trả lời</strong>, không phải là số 0.</p>
<p>Linux:</p>
<pre><code class="language-bash">smartctl -H /dev/nvme0n1 | tail -1
journalctl -k -b | grep -E 'BTRFS info.*errs' | sed -E 's/.*kernel: //; s/device nvme0n1p1/device sdb1/; s#/dev/nvme0n1p1#/dev/sdb1#'</code></pre>
<div class="out">Smartctl open device: /dev/nvme0n1 failed: Permission denied
BTRFS info (device sdb1): bdev /dev/sdb1 errs: wr 0, rd 0, flush 0, corrupt 4, gen 0</div>
<p>Hai bài học trong hai dòng. Dòng đầu: <code>smartctl</code> cần quyền quản trị, nên một tài khoản thường không hỏi được. Dòng sau là món quà của hệ thống tệp Btrfs: nó tự kiểm từng khối dữ liệu và đã đếm được <strong><code>corrupt 4</code></strong>, tức bốn lần đọc ra nội dung không khớp với mã kiểm. (Tên ổ trong khối này đã đổi.) Bộ đếm này cộng dồn từ trước tới nay, nên bốn lỗi có thể đã cũ. Việc cần làm: ghi lại con số, sao lưu, rồi vài ngày sau xem nó <strong>có tăng không</strong>. Tăng là phải thay ổ hoặc tìm lỗi RAM, cáp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "SMART: Verified nên ổ khoẻ".</strong> Nó chỉ có nghĩa là ổ <strong>chưa tự thấy</strong> mình sắp hỏng. Nhiều ổ chết mà không báo trước. Đọc theo một chiều: báo xấu thì tin ngay, báo tốt thì vẫn phải có bản sao.</p></div>
<h3>Tìm lỗi ổ trong nhật ký Windows</h3>
<p>Trên mạng hay chỉ: "tìm mã 7, 129, 153 trong nhật ký System". Thử đúng như vậy:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='System'; Id=7,129,153 } -MaxEvents 3 | Format-Table Id, ProviderName      # chưa lọc nguồn
Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='disk','Ntfs','stornvme','storahci'; Level=1,2,3 } -MaxEvents 3 -ErrorAction SilentlyContinue | Format-Table TimeCreated, Id, ProviderName      # đã lọc nguồn
'so dong sau khi loc dung: ' + @(Get-WinEvent -FilterHashtable @{ LogName='System'; ProviderName='disk','Ntfs','stornvme','storahci'; Level=1,2,3 } -ErrorAction SilentlyContinue).Count</code></pre>
<div class="out"> Id ProviderName
 -- ------------
  7 Microsoft-Windows-Hyper-V-VmSwitch
129 Microsoft-Windows-Hyper-V-Hypervisor
153 Microsoft-Windows-Kernel-Boot

so dong sau khi loc dung: 0</div>
<p>Ba dòng đầu trông như ổ có lỗi. Nhìn cột nguồn: chúng tới từ Hyper-V và phần khởi động, <strong>không liên quan gì tới ổ đĩa</strong>. Số mã chỉ có nghĩa khi đi cùng tên nguồn. Lọc đúng nguồn của ổ thì còn 0 dòng. Nếu không để ý, bạn vừa khuyên người ta mua ổ mới vì không gì cả.</p>
<h3>Sao lưu, rồi chứng minh bản sao đúng</h3>
<p>"Chép xong rồi" chưa phải là "chép đúng". Trên Mac và Linux:</p>
<pre><code class="language-bash">mkdir sao-luu
rsync -a anh-cuoi/ sao-luu/anh-cuoi/
diff -rq anh-cuoi sao-luu/anh-cuoi &amp;&amp; echo "giong het"
printf 'X' | dd of=sao-luu/anh-cuoi/anh-2.jpg bs=1 seek=100000 conv=notrunc 2&gt;/dev/null      # giả làm ổ hỏng: sửa đúng một byte
ls -l anh-cuoi/anh-2.jpg sao-luu/anh-cuoi/anh-2.jpg | awk '{print $5, $NF}'      # cỡ vẫn bằng nhau
diff -rq anh-cuoi sao-luu/anh-cuoi</code></pre>
<div class="out">giong het
4194304 anh-cuoi/anh-2.jpg
4194304 sao-luu/anh-cuoi/anh-2.jpg
Files anh-cuoi/anh-2.jpg and sao-luu/anh-cuoi/anh-2.jpg differ</div>
<p>Khối trên cố ý sửa <strong>đúng một byte</strong> trong bản sao. Cỡ tệp vẫn bằng nhau, nhìn bằng mắt không thể biết, nhưng <code>diff -rq</code> bắt được. Trên Windows, <code>robocopy</code> chép và <code>Get-FileHash</code> so:</p>
<pre><code class="language-powershell">robocopy anh-cuoi sao-luu&#92;anh-cuoi /E /NJH /NJS /NP /NDL /NS
"ma thoat lan 1: $LASTEXITCODE"
robocopy anh-cuoi sao-luu&#92;anh-cuoi /E /NJH /NJS /NP /NDL /NS | Out-Null
"ma thoat lan 2: $LASTEXITCODE"
$goc = Get-ChildItem anh-cuoi | Get-FileHash; $sao = Get-ChildItem sao-luu&#92;anh-cuoi | Get-FileHash
if (Compare-Object $goc.Hash $sao.Hash) { 'KHAC NHAU' } else { 'giong het' }</code></pre>
<div class="out">	    New File  			C:&#92;Users&#92;an&#92;hoc-windows&#92;may-nguoi-nho&#92;anh-cuoi&#92;anh-1.jpg
	    New File  			C:&#92;Users&#92;an&#92;hoc-windows&#92;may-nguoi-nho&#92;anh-cuoi&#92;anh-2.jpg
	    New File  			C:&#92;Users&#92;an&#92;hoc-windows&#92;may-nguoi-nho&#92;anh-cuoi&#92;anh-3.jpg
ma thoat lan 1: 1
ma thoat lan 2: 0
giong het</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>robocopy</code> trả mã 1 mà lại là thành công.</strong> 0 là "không có gì để chép", 1 là "đã chép xong". Từ <strong>8 trở lên</strong> mới là lỗi. Kịch bản nào coi "khác 0 là hỏng" sẽ báo động nhầm.</p></div>
<p>Đừng dùng <code>rsync --delete</code> hay <code>robocopy /MIR</code> khi cứu dữ liệu: cả hai <strong>xoá</strong> ở nơi đến những gì không còn ở nơi đi. Gõ ngược hai thư mục là mất sạch. Nguyên tắc ba bản sao, hai loại ổ, một bản để nơi khác: <a href="/courses/content-creator/learn?lessonSlug=cr-11-2-sao-luu-3-2-1">sao lưu 3-2-1</a>.</p>
<h3>Quy trình gộp lại</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đầy hay hỏng?</span><span class="lz-d">dựa vào dấu hiệu, chưa chạm tệp nào</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chép thứ quý nhất ra ổ khác</span><span class="lz-d">rồi so bản sao với bản gốc</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Xem sức khoẻ ổ</span><span class="lz-d">SMART và nhật ký, đúng nguồn</span></div>
  <div class="lz-step"><span class="lz-k">4a</span><span class="lz-t">Ổ khoẻ</span><span class="lz-d">tìm thứ nặng, chủ máy chọn, dọn, đo lại</span></div>
  <div class="lz-step"><span class="lz-k">4b</span><span class="lz-t">Ổ xấu</span><span class="lz-d">dừng ở bước 2, thay ổ, chép dữ liệu trở lại</span></div>
</div>
<h3>Nói gì với người nhờ</h3>
<p>Ổ đầy: "Máy chị còn 3 GB. Nặng nhất là thư mục phim 80 GB. Chị chọn phim nào giữ, em chuyển qua ổ ngoài. Ảnh em đã chép một bản và so rồi, giống hệt."</p>
<p>Ổ hỏng: "Ổ đang tự báo lỗi. Ảnh và tài liệu đã nằm an toàn ở ổ ngoài. Máy này chị đừng lưu gì mới vào nữa, mình thay ổ, khoảng một buổi là xong."</p>
<h3>Khi nào dừng và đưa thợ</h3>
<ul>
  <li>Dữ liệu quý mà chưa có bản sao, ổ lại kêu hoặc biến mất: tắt máy, tìm dịch vụ cứu dữ liệu. Tự thử thêm làm giảm cơ hội cứu.</li>
  <li>Ổ có mã hoá (BitLocker, FileVault) mà chủ máy không còn khoá khôi phục: dừng, tìm khoá trước.</li>
  <li>Chép được nửa chừng thì đứng máy hai lần ở cùng một tệp.</li>
</ul>
<h3>Nâng cao: làm cho nhiều máy và cho máy chủ</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📉</span><div class="lz-nbody"><div class="lz-ntitle">Theo dõi xu hướng</div><div class="lz-nsub">Con số tuyệt đối ít nghĩa. Ổ tăng 2 GB mỗi ngày và còn 20 GB: mười ngày nữa có sự cố. Báo động theo số ngày còn lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧾</span><div class="lz-nbody"><div class="lz-ntitle">Theo dõi bộ đếm lỗi</div><div class="lz-nsub"><code>btrfs device stats</code> và <code>smartctl -a</code> (cần sudo, chưa chạy ở đây). Điều quan trọng là <strong>có tăng không</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧊</span><div class="lz-nbody"><div class="lz-ntitle">Chụp ảnh cả ổ yếu</div><div class="lz-nsub"><code>ddrescue</code> đọc chỗ tốt trước, chỗ xấu sau, và nhớ đã đọc tới đâu. Phải cài thêm, chưa chạy ở đây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔄</span><div class="lz-nbody"><div class="lz-ntitle">Thử khôi phục</div><div class="lz-nsub">Bản sao chưa từng được phục hồi thử thì chưa phải bản sao. Mỗi tháng lấy lại một thư mục và so.</div></div></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Ổ đầy, em tìm thứ chiếm chỗ thế nào?"<br><em>Mẫu:</em> "Em chạy <code>df -h</code> để biết ổ nào, rồi <code>du -xh --max-depth=1</code> từ trên xuống, bước vào thư mục nặng nhất."<br><em>Đào sâu:</em> "<code>-x</code> để làm gì?"</li>
  <li><strong>Trung bình:</strong> "Em xoá một tệp 20 GB mà <code>df</code> không đổi."<br><em>Mẫu:</em> "Có thể còn chương trình đang mở tệp, còn bản chụp, hoặc tệp nằm trong Thùng rác. Em tìm bằng <code>lsof +L1</code> và xem danh sách snapshot."<br><em>Đào sâu:</em> "Làm sao lấy lại chỗ mà không khởi động lại máy chủ?"</li>
  <li><strong>Khó:</strong> "SMART ghi tốt nhưng người dùng báo tệp hỏng. Em tin ai?"<br><em>Mẫu:</em> "Tin dấu hiệu xấu. Em sao lưu trước, rồi tìm lỗi ổ trong nhật ký theo đúng nguồn, kiểm cáp và RAM. SMART tốt không loại được ổ hỏng."<br><em>Đào sâu:</em> "Hệ thống tệp nào tự phát hiện được dữ liệu sai lặng lẽ?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Ổ còn bao nhiêu</td><td><code>Get-Volume</code></td><td><code>df -h /System/Volumes/Data</code></td><td><code>df -h</code></td></tr>
<tr><td>Thư mục nào nặng</td><td>khối 05 ở trên</td><td><code>du -sh * | sort -rh</code></td><td><code>du -xh --max-depth=1 | sort -rh</code></td></tr>
<tr><td>Tệp nào to</td><td><code>Get-ChildItem -Recurse -File | Where-Object Length -gt 1GB</code></td><td><code>find . -size +1G</code></td><td><code>find . -size +1G</code></td></tr>
<tr><td>Sức khoẻ ổ</td><td><code>Get-PhysicalDisk</code></td><td><code>diskutil info disk0</code></td><td><code>sudo smartctl -H /dev/…</code></td></tr>
<tr><td>Chép cả thư mục</td><td><code>robocopy nguon dich /E</code></td><td><code>rsync -a nguon/ dich/</code></td><td><code>rsync -a nguon/ dich/</code></td></tr>
<tr><td>So bản sao</td><td><code>Get-FileHash</code></td><td><code>diff -rq</code></td><td><code>diff -rq</code></td></tr>
</tbody></table>
<p>Đã chạy thật, trừ <code>sudo smartctl</code>, các lệnh dọn (<code>journalctl --vacuum-size</code>, <code>powercfg /hibernate off</code>) và phần nâng cao.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn và khoảng 200 MB trống. Chỉ làm trong thư mục tập.</p>
<ol>
  <li>Tạo thư mục <code>tap-o-dia</code>, cho vào vài ảnh và một tệp lớn. Dùng hai lệnh ở trên để chỉ ra thư mục nặng nhất và tệp to nhất.</li>
  <li>Sao lưu sang <code>tap-sao-luu</code>, rồi so. Phải ra "giống hệt".</li>
  <li>Sửa một ký tự trong một tệp của bản sao. So lại. Lệnh có bắt được không?</li>
  <li>Hỏi sức khoẻ ổ của máy bạn. Viết một câu: con số nào xấu thì bạn sẽ hành động?</li>
  <li>Tìm ba thứ nặng nhất trong thư mục nhà của bạn. Xếp mỗi thứ vào một trong bốn nhóm ở bảng "xoá được". Chưa xoá gì.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một bản sao đã được chứng minh là đúng, và nói được vì sao SMART tốt vẫn chưa đủ.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Chép thư mục ảnh thì đứng cả phút, lần nào cũng ở đúng một tệp. Làm gì tiếp?<br>A. Chạy sửa toàn bộ ổ đĩa trước<br>B. Xoá tệp to cho ổ nhẹ bớt<br>C. Cài phần mềm cứu dữ liệu vào ổ này<br>D. Chép thư mục quý nhất sang ổ khác</li>
  <li><code>robocopy</code> kết thúc với mã 1. Chuyện gì đã xảy ra?<br>A. Đã chép được tệp<br>B. Lỗi ngay tệp đầu tiên<br>C. Nơi đến bị đầy<br>D. Một tệp bị hỏng, còn lại ổn</li>
  <li>Bạn thấy mã 153 trong nhật ký System. Phải đọc gì trước khi đổ cho ổ đĩa?<br>A. Tin nhắn dài bao nhiêu chữ<br>B. Phiên bản Windows<br>C. Nguồn của sự kiện<br>D. Không cần: 153 luôn là lỗi ổ đĩa</li>
  <li>Bản sao có cùng số tệp và cùng cỡ. Đã chứng minh giống hệt chưa?<br>A. Rồi, cỡ tệp không nói dối<br>B. Chưa, sai một byte thì cỡ vẫn bằng<br>C. Rồi, nếu ngày giờ cũng khớp<br>D. Chưa, phải mở từng tấm ảnh mới chứng minh được</li>
  <li>Có người dọn ổ bằng cách xoá ảnh trong thư mục iCloud Drive. Rủi ro là gì?<br>A. Máy Mac chậm đi<br>B. Ảnh biến thành bản sao<br>C. Không có, đám mây luôn giữ bản riêng<br>D. Ảnh mất cả trên đám mây và máy khác</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SMART</span><span class="v">sổ sức khoẻ do chính ổ đĩa ghi</span></div>
  <div class="kv"><span class="k">Snapshot (bản chụp)</span><span class="v">trạng thái cũ của ổ, giữ cả những tệp đã xoá sau đó</span></div>
  <div class="kv"><span class="k">Độ mòn (wear)</span><span class="v">phần tuổi thọ ghi của SSD đã dùng</span></div>
  <div class="kv"><span class="k">Mã băm (hash)</span><span class="v">chuỗi ngắn tính từ nội dung; nội dung khác thì chuỗi khác</span></div>
  <div class="kv"><span class="k">Hỏng lặng lẽ (bit rot)</span><span class="v">dữ liệu sai mà không có báo lỗi nào</span></div>
  <div class="kv"><span class="k">Tệp trang (page file, swap)</span><span class="v">chỗ trên ổ dùng tạm khi thiếu RAM</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>D.</strong> Dấu hiệu ổ sắp hỏng. Lấy dữ liệu ra trước; sửa hay cài thêm đều ép ổ làm việc và ghi thêm.</li>
  <li><strong>A.</strong> 0 là không có gì để chép, 1 là đã chép. Từ 8 trở lên mới là lỗi.</li>
  <li><strong>C.</strong> Trong bài, 153 tới từ Kernel-Boot. Cùng một số nhưng khác nguồn là khác nghĩa.</li>
  <li><strong>B.</strong> So nội dung bằng <code>diff -rq</code> hoặc mã băm. Bài đã sửa một byte mà cỡ không đổi.</li>
  <li><strong>D.</strong> Đồng bộ là lặp lại việc xoá ở mọi nơi. Vào ngay thùng rác trên web của dịch vụ (giữ 30 ngày). Đồng bộ không phải là sao lưu.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đầy thì dọn, hỏng thì chép ra và dừng ghi. Phân biệt trước khi chạm vào.</li>
  <li>Đi từ trên xuống bằng <code>du</code>, tìm tệp to bằng <code>find</code>. Để chủ máy chọn thứ xoá.</li>
  <li>Không xoá tay tệp của hệ điều hành. Cẩn thận với thư mục đồng bộ đám mây.</li>
  <li>SMART xấu thì tin, SMART tốt thì vẫn sao lưu.</li>
  <li>Bản sao chỉ đáng tin sau khi đã so từng tệp với bản gốc.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5, "mất mạng rồi": từ dây cắm tới DNS</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/free-up-drive-space-in-windows-85529ccb-c365-490d-b548-831022bc9b32" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: giải phóng dung lượng ổ đĩa</span><span class="lc-sub">cách dọn chính thức</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Microsoft: robocopy</span><span class="lc-sub">mọi tuỳ chọn và bảng mã thoát</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102624" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: giải phóng dung lượng trên Mac</span><span class="lc-sub">thứ gì chiếm chỗ và cách dọn</span></span>
</a>
<a class="link-card" href="https://btrfs.readthedocs.io/en/latest/btrfs-device.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Btrfs: device stats</span><span class="lc-sub">nghĩa của năm bộ đếm lỗi</span></span>
</a>
</div>
`,
};
