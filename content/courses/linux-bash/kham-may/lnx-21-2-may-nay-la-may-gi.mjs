export default {
  title: "21.2 — What machine is this, and is it still any good?|||21.2 — Máy này là máy gì, còn dùng tốt không: CPU, RAM, ổ, pin, khoá tài khoản",
  slug: "lnx-21-2-may-nay-la-may-gi",
  type: 'LESSON',
  isFreePreview: true,
  description: "Đọc cấu hình máy lạ bằng lệnh trên ba hệ, tính sức pin, biết ngày hết cập nhật, và kiểm máy cũ có bị khoá trước khi mua.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.2 · Examining and fixing computers from the command line</span>
<h2>What machine is this, and is it still any good?</h2>
<p class="lead">Your uncle calls: "Someone is selling a laptop for six million, says it runs like new. Should I buy it?" The sticker says i7, but an i7 from which year? How many hours does the battery still last? Is it locked to somebody else's account? This lesson answers each question with a command instead of trusting a sticker or the seller.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Read the CPU, memory, disks and graphics card of an unknown machine on all three systems.</li>
  <li>Work out how much strength the battery has left compared with new.</li>
  <li>Tell how long the machine will still receive security updates.</li>
  <li>Discover that a machine is locked to another account or company before you pay.</li>
  <li>Decide "still good or not" by the work to be done, not by big numbers.</li>
</ul>
</div>
<h3>Ask about the job first, the machine second</h3>
<p>There is no such thing as a "good" computer in general. One that is fine for films and spreadsheets can be far too weak for editing video. So the first question is: <strong>what will you use it for, and for how many years?</strong> Then look at four parts, in the order they affect how fast a machine feels every day:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Disk</span><span class="lz-v">SSD or spinning disk. The biggest difference, and usually replaceable.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Memory</span><span class="lz-v">8 GB is today's minimum, 16 GB is comfortable. In many thin laptops it is soldered and cannot be extended.</span></div>
  <div class="lz-layer"><span class="lz-k">3. CPU</span><span class="lz-v">The generation matters more than the letters i5 or i7. Not replaceable in a laptop.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Battery</span><span class="lz-v">A part that wears out. Replaceable, but add its price to the deal.</span></div>
</div>
<p>A separate graphics card matters only for games, 3D, video editing or AI.</p>
<h3>macOS: one command answers almost everything</h3>
<p>In the three output blocks of this lesson the makes, models and sizes belong to <strong>invented machines</strong> (so the disk differs from Lesson 21.1); the shape of the output is exactly what the commands print.</p>
<pre><code class="language-bash">system_profiler SPHardwareDataType | grep -E 'Model Name|Chip|Cores|Memory'
diskutil info disk0 | grep -E 'Disk Size|Solid State|SMART'
system_profiler SPDisplaysDataType | grep -E 'Chipset|Resolution'
sw_vers</code></pre>
<div class="out">      Model Name: MacBook Air
      Chip: Apple M2
      Total Number of Cores: 8 (4 Performance and 4 Efficiency)
      Memory: 16 GB
   SMART Status:              Verified
   Disk Size:                 500.3 GB (500277792768 Bytes) (exactly 977105064 512-Byte-Units)
   Solid State:               Yes
      Chipset Model: Apple M2
          Resolution: 2560 x 1664 Retina
ProductName:		macOS
ProductVersion:		27.2.1
BuildVersion:		26B131</div>
<p><code>Solid State: Yes</code> means an SSD. <code>SMART Status: Verified</code> means the disk itself reports no coming failure; what that is worth is explained in <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Lesson 21.4</a>. <code>Chip: Apple M…</code> is an Apple chip; if it says <code>Intel</code>, the machine is older.</p>
<p>The full command also prints the <strong>serial number</strong>. Here <code>grep</code> filtered it out. Never post a serial number in a chat or a forum: someone can use it to pretend to be the owner.</p>
<h3>Linux: five small commands, one part each</h3>
<pre><code class="language-bash">hostnamectl | grep -E 'Chassis|Operating System|Support|Firmware Age'
lscpu | grep -E 'Model name|^CPU&#92;(s&#92;)|Core&#92;(s&#92;)'
free -h | head -2
lsblk -d -o NAME,SIZE,ROTA,TRAN            # ROTA: 1 is a spinning disk, 0 is an SSD
lspci | grep -iE 'vga|3d'                  # graphics card</code></pre>
<div class="out">             Chassis: desktop
    Operating System: Fedora Linux 44 (KDE Plasma Desktop Edition)
      OS Support End: Wed 2027-05-19
OS Support Remaining: 4month 2w 5d
        Firmware Age: 3y 5month 3w 3d
CPU(s):                                  12
Model name:                              Intel(R) Core(TM) i5-10400F CPU
Core(s) per socket:                      6
               total        used        free      shared  buff/cache   available
Mem:            31Gi       7.9Gi       266Mi       480Mi        23Gi        23Gi
NAME      SIZE ROTA TRAN
sdb     931.5G    1 usb
nvme0n1 476.9G    0 nvme
01:00.0 VGA compatible controller: NVIDIA Corporation TU117 [GeForce GTX 1650] (rev a1)</div>
<p>The <code>ROTA</code> column is the most valuable one: <strong>1 is a spinning disk, 0 is an SSD</strong>. Here <code>nvme0n1</code> is an SSD, and <code>sdb</code> is an external USB disk that spins. <code>OS Support End</code> says when this Linux release stops being patched: a little over four months away, so it is time to plan an upgrade. This is a desktop (<code>Chassis: desktop</code>), so it has no battery.</p>
<h3>Windows: ask through CIM</h3>
<pre><code class="language-powershell">Get-CimInstance Win32_ComputerSystem | Format-List Manufacturer, @{n='RAM_GB';e={[int]($_.TotalPhysicalMemory/1GB)}}
Get-CimInstance Win32_Processor | Format-List Name, NumberOfCores
Get-PhysicalDisk | Format-Table MediaType, BusType, HealthStatus, @{n='GB';e={[int]($_.Size/1GB)}}
Get-CimInstance Win32_VideoController | Format-Table Name</code></pre>
<div class="out">Manufacturer : HANG-X
RAM_GB       : 31

Name          : AMD Ryzen 7 5800H with Radeon Graphics
NumberOfCores : 8

MediaType BusType HealthStatus  GB
--------- ------- ------------  --
SSD       SATA    Healthy      447
SSD       NVMe    Healthy      477

Name
----
NVIDIA GeForce RTX 3050
AMD Radeon(TM) Graphics</div>
<p>CIM is the hardware directory of Windows, which you met in <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Lesson 20.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "sold as 32 GB of memory but there are only 31, and the 480 GB disk is only 447".</strong> Nobody is cheating. Disk makers count 1 GB as one billion bytes; Windows counts 1 GB as 1024 × 1024 × 1024 bytes, so the number shrinks by about 7%. Memory looks smaller because the graphics built into the CPU and other hardware reserve a little. Be suspicious only when a whole step is missing: advertised as 16 GB, reported as 7.</p></div>
<h3>Reading a CPU name without memorising lists</h3>
<table><thead><tr><th>You see</th><th>It means</th></tr></thead><tbody>
<tr><td><code>Core i5-10400F</code></td><td>Intel, generation <strong>10</strong>; the digit after the i is the class (3, 5, 7, 9)</td></tr>
<tr><td><code>Core Ultra 5 …</code></td><td>a newer Intel, with a new naming scheme</td></tr>
<tr><td><code>Ryzen 7 5800H</code></td><td>AMD, the <strong>5000</strong> series; <code>H</code> is a powerful laptop part, <code>U</code> saves battery</td></tr>
<tr><td><code>Apple M2</code></td><td>Apple chip, second generation; <code>Pro</code> and <code>Max</code> have more cores</td></tr>
</tbody></table>
<p>A 12th-generation i5 is usually faster than a 7th-generation i7. So when a seller says only "i7" and not which generation, keep asking. To be sure, look up the exact name on Intel's or AMD's site and find the <strong>year it came out</strong>.</p>
<h3>The battery wears out first</h3>
<p>On a Mac:</p>
<pre><code class="language-bash">system_profiler SPPowerDataType | grep -E 'Cycle Count|Condition|Maximum Capacity'</code></pre>
<div class="out">          Cycle Count: 118
          Condition: Normal
          Maximum Capacity: 91%</div>
<p>On Windows, <code>powercfg</code> writes a whole report page. We take just three numbers from it:</p>
<pre><code class="language-powershell">powercfg /batteryreport /output pin.html | Out-Null      # Windows writes a page about the battery
$t = (Get-Content pin.html -Raw) -replace '&lt;[^&gt;]+&gt;', ' ' -replace '&#92;s+', ' '
[regex]::Matches($t, '(DESIGN CAPACITY|FULL CHARGE CAPACITY|CYCLE COUNT) [&#92;d,&#92;.]+( mWh)?') | Select-Object -First 3 -ExpandProperty Value</code></pre>
<div class="out">DESIGN CAPACITY 60,000 mWh
FULL CHARGE CAPACITY 49,750 mWh
CYCLE COUNT 608</div>
<p>Remaining strength is <code>FULL CHARGE</code> divided by <code>DESIGN</code>: 49,750 / 60,000, about <strong>83%</strong> of new after 608 cycles. One cycle means using up 100% of the battery in total, possibly spread over several days.</p>
<table><thead><tr><th>Strength left</th><th>Meaning</th></tr></thead><tbody>
<tr><td>above 80%</td><td>normal</td></tr>
<tr><td>60–80%</td><td>usable, but take the price of a new battery off the deal</td></tr>
<tr><td>below 60%, or <code>Condition: Service Recommended</code></td><td>count on replacing it</td></tr>
</tbody></table>
<p>On a Linux laptop, ask <code>upower</code>. This block was <strong>not run</strong> for the lesson, because the Linux machine here is a desktop; the line names come from the program itself:</p>
<pre><code class="language-bash">upower --battery | grep -E 'energy-full|capacity|charge-cycles'</code></pre>
<h3>How long will it still be updated?</h3>
<p>A machine that works well but gets no more security patches should not be used for banking.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows 10</span><span class="v">Microsoft ended support on 14 October 2025. The machine must be able to run Windows 11</span></div>
  <div class="kv"><span class="k">Windows 11</span><span class="v">needs TPM 2.0 and Secure Boot; the command is in the next section</span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">Apple publishes no end dates; usually only the last few versions are patched. Check whether the machine can still install the newest one</span></div>
  <div class="kv"><span class="k">Linux</span><span class="v"><code>hostnamectl</code> prints <code>OS Support End</code> when the distribution declares it</span></div>
</div>
<h3>Before you pay: does it still belong to someone else?</h3>
<p>Buyers skip this part most often, and lose the most money here. A beautiful machine locked to its previous owner's account is a brick.</p>
<p>On a Mac:</p>
<pre><code class="language-bash">system_profiler SPHardwareDataType | grep 'Activation Lock'
profiles status -type enrollment</code></pre>
<div class="out">      Activation Lock Status: Enabled
Enrolled via DEP: No
MDM enrollment: No</div>
<p><code>Activation Lock: Enabled</code> is good while the machine belongs to its old owner: it protects against theft. Before you take it, this line has to become <code>Disabled</code>, and <strong>only the seller</strong> can do that, by signing out of their Apple account and erasing the Mac. <code>MDM enrollment: No</code> means no company manages the machine remotely. If it says <code>Yes</code>, do not buy.</p>
<p>On Windows:</p>
<pre><code class="language-powershell">Get-Tpm | Format-List TpmPresent, TpmReady
'Secure Boot: ' + (Confirm-SecureBootUEFI)
dsregcmd /status | Select-String 'AzureAdJoined|DomainJoined|EnterpriseJoined'</code></pre>
<div class="out">TpmPresent : True
TpmReady   : True

Secure Boot: True

             AzureAdJoined : NO
          EnterpriseJoined : NO
              DomainJoined : NO</div>
<p>If <code>AzureAdJoined</code> or <code>DomainJoined</code> says <code>YES</code>, the machine is tied to a company or school. The TPM and Secure Boot lines also help answer "can it run Windows 11?". For a full hardware check, run Microsoft's PC Health Check app.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "everything is already installed, no need to set it up again".</strong> You do not know what is in there. For a used machine, ask the seller to erase it the maker's official way, then set it up from scratch with your own account. When the Windows licence belongs to the hardware, reinstalling does not lose it.</p></div>
<h3>Decide by the job</h3>
<table><thead><tr><th>Use</th><th>It should have at least</th><th>Walk away if</th></tr></thead><tbody>
<tr><td>Web, meetings, office work</td><td>SSD, 8 GB of memory, still updated</td><td>a spinning disk that cannot be replaced</td></tr>
<tr><td>Learning to program, Docker</td><td>SSD, 16 GB of memory</td><td>8 GB soldered in place</td></tr>
<tr><td>Video, 3D, games</td><td>also a separate card, 16–32 GB</td><td>hot and noisy while doing nothing</td></tr>
<tr><td>A child's schoolwork</td><td>battery above 70%, solid hinges</td><td>account lock or MDM still present</td></tr>
</tbody></table>
<p>Tell your uncle: "It is a 2020 machine with an SSD and 16 GB of memory, good for another three or four years of office work. The battery has about 80% left, so take the price of a new one off. Pay only after the seller has signed out in front of you." Three sentences, enough to decide.</p>
<p>Commands do not replace eyes and hands. Still try every key, look for dead pixels, test speakers, camera and each port, and check the hinges.</p>
<h3>When to stop and hand it over</h3>
<ul>
  <li>The seller will not let you open a command line, or pushes you to pay first: do not buy. No expert needed.</li>
  <li><code>SMART</code> is not <code>Verified</code>, or <code>HealthStatus</code> is not <code>Healthy</code>: add the price of a new disk, and keep nothing important on the old one.</li>
  <li>You want more memory or a new disk and have never opened that model: ask a shop. Many laptops are glued and their cables tear easily.</li>
</ul>
<h3>Going further: when you look after many machines</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle">Inventory</div><div class="lz-nsub">One line per machine: CPU generation, memory, disk type, battery strength, end of support. Sort by end of support and you have a replacement plan.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔢</span><div class="lz-nbody"><div class="lz-ntitle">Serial numbers and warranty</div><div class="lz-nsub">Read them on the spot, look them up on the maker's site, keep them in the internal inventory. Never paste them in a shared chat. On Linux this needs <code>sudo dmidecode</code>, not run here.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏷️</span><div class="lz-nbody"><div class="lz-ntitle">Output for machines</div><div class="lz-nsub">In PowerShell, add <code>| ConvertTo-Json</code> at the end. <code>lsblk</code> and <code>lscpu</code> both have <code>--json</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⚖️</span><div class="lz-nbody"><div class="lz-ntitle">Do not trust one score</div><div class="lz-nsub">Compare speed with the work itself: the build time of your project, the export time of one clip.</div></div></div>
</div>
<h3>What companies do</h3>
<ul>
  <li>Machines are enrolled in MDM before they are handed out. When someone leaves, IT erases the machine remotely and gives it to the next person.</li>
  <li>Machines out of support are kept off the internal network even if they still run well.</li>
  <li>Disks of retired machines are wiped by procedure or destroyed, never sold with data on them.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "How do you tell an SSD from an HDD with a command?"<br><em>Sample:</em> "Linux: <code>lsblk -d -o NAME,ROTA</code>, 0 is an SSD. Windows: <code>Get-PhysicalDisk</code>, column <code>MediaType</code>. Mac: <code>diskutil info disk0</code>, line <code>Solid State</code>."<br><em>Follow-up:</em> "Can you trust those values for a disk behind a USB adapter?"</li>
  <li><strong>Intermediate:</strong> "The user bought 16 GB and Windows says 15.4. What do you answer?"<br><em>Sample:</em> "That is normal. Part of the memory is reserved for the built-in graphics and the hardware. I check the total of the modules with <code>Win32_PhysicalMemory</code>."<br><em>Follow-up:</em> "What would you suspect if it said 7.9?"</li>
  <li><strong>Hard:</strong> "The company has 200 machines. Which ones go first?"<br><em>Sample:</em> "I collect the data automatically and sort by end of support, then by disk type and memory. Machines without patches go first, even fast ones."<br><em>Follow-up:</em> "How do you collect it without taking personal data?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Everything at once</td><td><code>Get-ComputerInfo</code></td><td><code>system_profiler SPHardwareDataType</code></td><td><code>hostnamectl</code> and <code>lscpu</code></td></tr>
<tr><td>CPU</td><td><code>Get-CimInstance Win32_Processor</code></td><td><code>sysctl -n machdep.cpu.brand_string</code></td><td><code>lscpu</code></td></tr>
<tr><td>Memory</td><td><code>Get-CimInstance Win32_PhysicalMemory</code></td><td><code>sysctl -n hw.memsize</code></td><td><code>free -h</code></td></tr>
<tr><td>SSD or spinning</td><td><code>Get-PhysicalDisk</code></td><td><code>diskutil info disk0</code></td><td><code>lsblk -d -o NAME,ROTA</code></td></tr>
<tr><td>Graphics card</td><td><code>Get-CimInstance Win32_VideoController</code></td><td><code>system_profiler SPDisplaysDataType</code></td><td><code>lspci</code></td></tr>
<tr><td>Battery</td><td><code>powercfg /batteryreport</code></td><td><code>system_profiler SPPowerDataType</code></td><td><code>upower --battery</code></td></tr>
<tr><td>Managed by a company</td><td><code>dsregcmd /status</code></td><td><code>profiles status -type enrollment</code></td><td>ask the owner</td></tr>
</tbody></table>
<p>All were run for real except <code>upower --battery</code>. In the TPM block, <code>Get-Tpm</code> and <code>Confirm-SecureBootUEFI</code> need an administrator window; the others do not.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine. An old one from home makes it better.</p>
<ol>
  <li>Write a five-line profile of your machine: system and end of support, CPU generation, memory, disk type, battery strength.</li>
  <li>Work out the battery strength by dividing; do not just copy the maker's percentage.</li>
  <li>Check <code>Activation Lock</code> or <code>dsregcmd</code>. Say which account the machine is tied to and whether that makes sense.</li>
  <li>Find an advertisement for a used laptop. List three things it does <strong>not</strong> say and the command that would answer each.</li>
  <li>Write the three-sentence verdict for a buyer, following the example above.</li>
</ol>
<p><strong>Done when:</strong> the profile contains no serial number, and you can name the command behind each line.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li><code>lsblk -d -o NAME,ROTA</code> prints <code>sda 1</code> and <code>nvme0n1 0</code>. Which disk is the SSD?<br>A. <code>sda</code>, because 1 means yes<br>B. Both; ROTA is only about position<br>C. <code>nvme0n1</code><br>D. Neither, since SSDs are never listed there</li>
  <li>Design capacity 60,000 mWh, full charge 36,000 mWh. How strong is the battery?<br>A. 60%, so plan for a new one<br>B. 36%, dangerous to use<br>C. 96%, almost new<br>D. It depends on the CPU generation</li>
  <li>You are buying a used MacBook. <code>Activation Lock Status</code> says Enabled. What must happen before you pay?<br>A. You restart the Mac twice<br>B. You install a newer macOS over it<br>C. The seller promises to help later if needed<br>D. The seller signs out and erases it</li>
  <li>A laptop is sold with a 512 GB disk and Windows shows 477 GB. What is going on?<br>A. The disk is worn and has lost cells<br>B. The maker and Windows count a GB differently<br>C. The previous owner hid some files<br>D. A virus occupies the missing 35 GB</li>
  <li>Which machine should be replaced first?<br>A. The one with the lowest benchmark score<br>B. The oldest-looking one<br>C. The one that no longer gets security updates<br>D. The one with an i5 instead of an i7</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SSD / HDD</span><span class="v">a disk with no moving parts / a spinning disk</span></div>
  <div class="kv"><span class="k">Cycle</span><span class="v">100% of the battery used in total, possibly over several days</span></div>
  <div class="kv"><span class="k">Design capacity</span><span class="v">what the battery held when it left the factory</span></div>
  <div class="kv"><span class="k">TPM</span><span class="v">a small chip that guards encryption keys; Windows 11 requires it</span></div>
  <div class="kv"><span class="k">Activation Lock</span><span class="v">theft protection that ties an Apple device to its owner's account</span></div>
  <div class="kv"><span class="k">MDM</span><span class="v">software an organisation uses to manage machines remotely</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> ROTA asks "does it rotate?". 0 means no moving parts, so an SSD.</li>
  <li><strong>A.</strong> 36,000 / 60,000 = 0.6. It still works, but the running time is a little over half of what it was.</li>
  <li><strong>D.</strong> Only the owner of the account can release the lock. Reinstalling does not remove it, and a promise is not proof.</li>
  <li><strong>B.</strong> The maker counts billions of bytes, Windows counts multiples of 1024. The difference is about 7%.</li>
  <li><strong>C.</strong> A slow machine is annoying. An unpatched one puts accounts and the network at risk.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Ask what the machine is for, then look at disk, memory, CPU and battery.</li>
  <li>An SSD and enough memory decide how fast it feels. The CPU generation matters more than i5 or i7.</li>
  <li>Battery strength = full charge capacity divided by design capacity.</li>
  <li>No more security patches means too old, even if it still runs well.</li>
  <li>Buying used: the seller signs out and erases it in front of you, and only then you pay.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3, slow, hot and noisy</a>.</p>
<a class="link-card" href="https://support.apple.com/en-us/102888" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: battery cycle count for Mac laptops</span><span class="lc-sub">how many cycles each model is built for</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows 11 requirements</span><span class="lc-sub">TPM 2.0, Secure Boot, memory and disk</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options" target="_blank" rel="noopener">
  <span class="lc-ico">🔋</span>
  <span class="lc-body"><span class="lc-title">Microsoft: powercfg options</span><span class="lc-sub"><code>/batteryreport</code> and the other reports</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man8/lsblk.8.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">lsblk(8)</span><span class="lc-sub">every column you can ask for, including <code>ROTA</code></span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.2 · Khám và chữa máy bằng lệnh</span>
<h2>Máy này là máy gì, và còn dùng tốt không</h2>
<p class="lead">Chú bạn gọi: "Có người để lại cái laptop sáu triệu, bảo máy ngon lắm. Cháu xem hộ chú có nên mua không." Tờ dán trên máy ghi i7, nhưng i7 của năm nào? Pin còn được mấy tiếng? Có đang bị khoá vào tài khoản của người khác không? Bài này trả lời từng câu bằng lệnh, không dựa vào nhãn dán hay lời người bán.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Đọc CPU, RAM, ổ đĩa, card màn hình của máy lạ trên cả ba hệ.</li>
  <li>Biết pin còn bao nhiêu phần trăm sức so với lúc mới.</li>
  <li>Biết máy còn được cập nhật bảo mật tới bao giờ.</li>
  <li>Phát hiện máy đang bị khoá vào tài khoản hay công ty khác trước khi trả tiền.</li>
  <li>Kết luận "còn dùng tốt không" theo việc cần làm, không theo con số to.</li>
</ul>
</div>
<h3>Hỏi việc trước, hỏi máy sau</h3>
<p>Không có máy "tốt" chung chung. Máy đủ cho chú xem phim, làm Excel có thể quá yếu cho đứa cháu dựng video. Nên câu đầu tiên là: <strong>chú dùng nó để làm gì, trong mấy năm?</strong> Có câu trả lời rồi mới nhìn bốn phần sau, theo thứ tự ảnh hưởng tới cảm giác nhanh chậm hằng ngày:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Ổ đĩa</span><span class="lz-v">SSD hay đĩa quay. Khác biệt lớn nhất, và thường thay được.</span></div>
  <div class="lz-layer"><span class="lz-k">2. RAM</span><span class="lz-v">8 GB là mức tối thiểu ngày nay, 16 GB thì thoải mái. Nhiều máy mỏng hàn chết, không thêm được.</span></div>
  <div class="lz-layer"><span class="lz-k">3. CPU</span><span class="lz-v">Đời máy quan trọng hơn chữ i5 hay i7. Không thay được trên laptop.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Pin</span><span class="lz-v">Là đồ hao mòn. Thay được, nhưng phải cộng vào giá máy.</span></div>
</div>
<p>Card màn hình rời chỉ đáng quan tâm nếu chơi game, dựng hình 3D, dựng phim hay chạy AI.</p>
<h3>macOS: một lệnh trả lời gần hết</h3>
<p>Trong ba khối kết quả của bài này, tên hãng, đời máy và dung lượng là <strong>của máy hư cấu</strong> (nên khác con số ổ ở Bài 21.1); dạng kết quả thì đúng như lệnh in ra.</p>
<pre><code class="language-bash">system_profiler SPHardwareDataType | grep -E 'Model Name|Chip|Cores|Memory'
diskutil info disk0 | grep -E 'Disk Size|Solid State|SMART'
system_profiler SPDisplaysDataType | grep -E 'Chipset|Resolution'
sw_vers</code></pre>
<div class="out">      Model Name: MacBook Air
      Chip: Apple M2
      Total Number of Cores: 8 (4 Performance and 4 Efficiency)
      Memory: 16 GB
   SMART Status:              Verified
   Disk Size:                 500.3 GB (500277792768 Bytes) (exactly 977105064 512-Byte-Units)
   Solid State:               Yes
      Chipset Model: Apple M2
          Resolution: 2560 x 1664 Retina
ProductName:		macOS
ProductVersion:		27.2.1
BuildVersion:		26B131</div>
<p><code>Solid State: Yes</code> là SSD. <code>SMART Status: Verified</code> nghĩa là ổ tự báo không thấy gì sắp hỏng; ý nghĩa và giới hạn của câu này ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Bài 21.4</a>. <code>Chip: Apple M…</code> là máy chip Apple, ghi <code>Intel</code> là đời cũ hơn.</p>
<p>Lệnh gốc còn in cả <strong>số sê-ri</strong>. Ở đây <code>grep</code> đã lọc bỏ. Đừng gửi số sê-ri lên nhóm chat hay diễn đàn: người khác có thể dùng nó để giả làm chủ máy.</p>
<h3>Linux: năm lệnh nhỏ, mỗi lệnh một phần</h3>
<pre><code class="language-bash">hostnamectl | grep -E 'Chassis|Operating System|Support|Firmware Age'
lscpu | grep -E 'Model name|^CPU&#92;(s&#92;)|Core&#92;(s&#92;)'
free -h | head -2
lsblk -d -o NAME,SIZE,ROTA,TRAN            # ROTA: 1 là đĩa quay, 0 là SSD
lspci | grep -iE 'vga|3d'                  # card màn hình</code></pre>
<div class="out">             Chassis: desktop
    Operating System: Fedora Linux 44 (KDE Plasma Desktop Edition)
      OS Support End: Wed 2027-05-19
OS Support Remaining: 4month 2w 5d
        Firmware Age: 3y 5month 3w 3d
CPU(s):                                  12
Model name:                              Intel(R) Core(TM) i5-10400F CPU
Core(s) per socket:                      6
               total        used        free      shared  buff/cache   available
Mem:            31Gi       7.9Gi       266Mi       480Mi        23Gi        23Gi
NAME      SIZE ROTA TRAN
sdb     931.5G    1 usb
nvme0n1 476.9G    0 nvme
01:00.0 VGA compatible controller: NVIDIA Corporation TU117 [GeForce GTX 1650] (rev a1)</div>
<p>Cột <code>ROTA</code> là chỗ đáng tiền nhất: <strong>1 là đĩa quay, 0 là SSD</strong>. Ở đây <code>nvme0n1</code> là SSD, còn <code>sdb</code> là ổ ngoài cắm USB, loại quay. <code>OS Support End</code> cho biết ngày bản Linux này hết được vá: còn hơn bốn tháng, tức là phải tính chuyện nâng cấp. Máy này là máy bàn (<code>Chassis: desktop</code>), nên không có pin.</p>
<h3>Windows: hỏi qua CIM</h3>
<pre><code class="language-powershell">Get-CimInstance Win32_ComputerSystem | Format-List Manufacturer, @{n='RAM_GB';e={[int]($_.TotalPhysicalMemory/1GB)}}
Get-CimInstance Win32_Processor | Format-List Name, NumberOfCores
Get-PhysicalDisk | Format-Table MediaType, BusType, HealthStatus, @{n='GB';e={[int]($_.Size/1GB)}}
Get-CimInstance Win32_VideoController | Format-Table Name</code></pre>
<div class="out">Manufacturer : HANG-X
RAM_GB       : 31

Name          : AMD Ryzen 7 5800H with Radeon Graphics
NumberOfCores : 8

MediaType BusType HealthStatus  GB
--------- ------- ------------  --
SSD       SATA    Healthy      447
SSD       NVMe    Healthy      477

Name
----
NVIDIA GeForce RTX 3050
AMD Radeon(TM) Graphics</div>
<p>CIM là danh bạ phần cứng của Windows, đã gặp ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Bài 20.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bán máy RAM 32 GB mà chỉ có 31, ổ 480 GB mà chỉ có 447".</strong> Không ai lừa ai. Hãng ổ đĩa đếm 1 GB là một tỉ byte, còn Windows đếm 1 GB là 1024 × 1024 × 1024 byte, nên con số nhỏ đi khoảng 7%. RAM thì hụt vì card màn hình liền trong CPU và phần cứng giữ riêng một ít. Chỉ nghi ngờ khi lệch hẳn một bậc: rao 16 GB mà máy báo 7.</p></div>
<h3>Đọc tên CPU mà không cần thuộc lòng</h3>
<table><thead><tr><th>Thấy</th><th>Đọc là</th></tr></thead><tbody>
<tr><td><code>Core i5-10400F</code></td><td>Intel, đời <strong>10</strong>; số sau chữ i là hạng (3, 5, 7, 9)</td></tr>
<tr><td><code>Core Ultra 5 …</code></td><td>Intel đời mới hơn, đã đổi cách đặt tên</td></tr>
<tr><td><code>Ryzen 7 5800H</code></td><td>AMD, dòng <strong>5000</strong>; <code>H</code> là loại mạnh cho laptop, <code>U</code> là loại tiết kiệm pin</td></tr>
<tr><td><code>Apple M2</code></td><td>chip Apple, thế hệ 2; <code>Pro</code>, <code>Max</code> là bản nhiều nhân hơn</td></tr>
</tbody></table>
<p>Một chiếc i5 đời 12 thường nhanh hơn i7 đời 7. Vì vậy người bán chỉ nói "i7" mà không nói đời nào là bạn phải hỏi tiếp. Muốn chắc, tra đúng tên trên trang của Intel hay AMD để biết <strong>năm ra mắt</strong>.</p>
<h3>Pin: phần hao mòn nhanh nhất</h3>
<p>Trên Mac:</p>
<pre><code class="language-bash">system_profiler SPPowerDataType | grep -E 'Cycle Count|Condition|Maximum Capacity'</code></pre>
<div class="out">          Cycle Count: 118
          Condition: Normal
          Maximum Capacity: 91%</div>
<p>Trên Windows, <code>powercfg</code> viết hẳn một trang báo cáo. Ta chỉ lấy ba con số:</p>
<pre><code class="language-powershell">powercfg /batteryreport /output pin.html | Out-Null      # Windows viết một trang báo cáo về pin
$t = (Get-Content pin.html -Raw) -replace '&lt;[^&gt;]+&gt;', ' ' -replace '&#92;s+', ' '
[regex]::Matches($t, '(DESIGN CAPACITY|FULL CHARGE CAPACITY|CYCLE COUNT) [&#92;d,&#92;.]+( mWh)?') | Select-Object -First 3 -ExpandProperty Value</code></pre>
<div class="out">DESIGN CAPACITY 60,000 mWh
FULL CHARGE CAPACITY 49,750 mWh
CYCLE COUNT 608</div>
<p>Sức pin còn lại bằng <code>FULL CHARGE</code> chia <code>DESIGN</code>: 49.750 / 60.000, tức khoảng <strong>83%</strong> so với lúc mới, sau 608 vòng sạc. Một vòng là dùng hết tổng cộng 100% pin, có thể cộng dồn qua nhiều ngày.</p>
<table><thead><tr><th>Sức còn lại</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td>trên 80%</td><td>bình thường</td></tr>
<tr><td>60–80%</td><td>dùng được, nhưng nên trừ tiền thay pin vào giá máy</td></tr>
<tr><td>dưới 60%, hoặc <code>Condition: Service Recommended</code></td><td>coi như phải thay</td></tr>
</tbody></table>
<p>Trên laptop Linux, hỏi <code>upower</code>. Khối này <strong>chưa chạy</strong> khi soạn bài vì máy Linux ở đây là máy bàn; tên các dòng lấy từ chính chương trình:</p>
<pre><code class="language-bash">upower --battery | grep -E 'energy-full|capacity|charge-cycles'</code></pre>
<h3>Còn được cập nhật tới bao giờ</h3>
<p>Máy chạy tốt mà không còn bản vá bảo mật thì không nên dùng để đăng nhập ngân hàng.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Windows 10</span><span class="v">Microsoft đã ngừng hỗ trợ từ ngày 14/10/2025. Máy cần lên được Windows 11</span></div>
  <div class="kv"><span class="k">Windows 11</span><span class="v">cần TPM 2.0 và Secure Boot; hỏi bằng khối lệnh ở mục dưới</span></div>
  <div class="kv"><span class="k">macOS</span><span class="v">Apple không công bố ngày hết hạn; thường chỉ vá cho vài bản gần nhất. Xem máy còn lên được bản mới không</span></div>
  <div class="kv"><span class="k">Linux</span><span class="v"><code>hostnamectl</code> ghi <code>OS Support End</code> nếu bản phân phối có khai báo</span></div>
</div>
<h3>Trước khi trả tiền: máy có đang thuộc về người khác không</h3>
<p>Đây là phần người mua hay bỏ qua và mất tiền nhiều nhất. Một chiếc máy đẹp mà bị khoá vào tài khoản người cũ thì chỉ là cục gạch.</p>
<p>Trên Mac:</p>
<pre><code class="language-bash">system_profiler SPHardwareDataType | grep 'Activation Lock'
profiles status -type enrollment</code></pre>
<div class="out">      Activation Lock Status: Enabled
Enrolled via DEP: No
MDM enrollment: No</div>
<p><code>Activation Lock: Enabled</code> là tốt khi máy còn là của chủ cũ: nó chống trộm. Nhưng trước khi bạn nhận máy, dòng này phải thành <code>Disabled</code>, và <strong>chỉ người bán</strong> làm được, bằng cách đăng xuất tài khoản Apple của họ rồi xoá máy. <code>MDM enrollment: No</code> nghĩa là không công ty nào đang quản lý máy từ xa. Nếu là <code>Yes</code>, đừng mua.</p>
<p>Trên Windows:</p>
<pre><code class="language-powershell">Get-Tpm | Format-List TpmPresent, TpmReady
'Secure Boot: ' + (Confirm-SecureBootUEFI)
dsregcmd /status | Select-String 'AzureAdJoined|DomainJoined|EnterpriseJoined'</code></pre>
<div class="out">TpmPresent : True
TpmReady   : True

Secure Boot: True

             AzureAdJoined : NO
          EnterpriseJoined : NO
              DomainJoined : NO</div>
<p><code>AzureAdJoined</code> hay <code>DomainJoined</code> mà <code>YES</code> thì máy đang gắn với một công ty hoặc trường. Hai dòng TPM và Secure Boot trả lời luôn câu "lên được Windows 11 không". Muốn chắc hơn về phần cứng thì chạy ứng dụng PC Health Check của Microsoft.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy cài sẵn hết rồi, cháu khỏi cài lại".</strong> Bạn không biết trong đó có gì. Nhận máy cũ thì nhờ người bán xoá sạch theo cách chính thức của hãng, rồi tự cài đặt từ đầu bằng tài khoản của mình. Với Windows kèm sẵn bản quyền theo máy, cài lại không mất bản quyền.</p></div>
<h3>Kết luận theo việc cần làm</h3>
<table><thead><tr><th>Dùng để</th><th>Tối thiểu nên có</th><th>Dừng lại nếu</th></tr></thead><tbody>
<tr><td>Lướt web, họp, văn phòng</td><td>SSD, RAM 8 GB, còn được cập nhật</td><td>ổ đĩa quay mà không thay được</td></tr>
<tr><td>Học lập trình, chạy Docker</td><td>SSD, RAM 16 GB</td><td>RAM 8 GB hàn chết</td></tr>
<tr><td>Dựng video, 3D, chơi game</td><td>thêm card rời, RAM 16–32 GB</td><td>máy nóng và ồn ngay khi chưa làm gì</td></tr>
<tr><td>Để dành cho con học</td><td>pin trên 70%, bản lề chắc</td><td>máy bị khoá tài khoản, còn MDM</td></tr>
</tbody></table>
<p>Nói với chú: "Máy đời 2020, SSD, RAM 16 GB, đủ cho chú dùng văn phòng ba bốn năm nữa. Pin còn khoảng 80% nên chú trừ tiền pin vào giá. Người bán phải đăng xuất tài khoản trước mặt mình thì hãy trả tiền." Ba câu, đủ để quyết định.</p>
<p>Lệnh không thay được mắt và tay. Vẫn phải thử bàn phím từng phím, màn hình có điểm chết không, loa, camera, từng cổng cắm, và lật xem bản lề.</p>
<h3>Khi nào dừng và đưa thợ</h3>
<ul>
  <li>Người bán không cho mở dòng lệnh, hoặc giục trả tiền trước: đừng mua, không cần thợ.</li>
  <li><code>SMART</code> không phải <code>Verified</code>, hay <code>HealthStatus</code> không phải <code>Healthy</code>: tính luôn tiền ổ mới, và đừng để dữ liệu quan trọng ở đó.</li>
  <li>Muốn nâng RAM hay thay ổ mà chưa từng mở loại máy đó: hỏi tiệm. Nhiều máy có keo dán và cáp rất dễ đứt.</li>
</ul>
<h3>Nâng cao: khi bạn quản nhiều máy</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm kê</div><div class="lz-nsub">Mỗi máy một dòng: đời CPU, RAM, loại ổ, sức pin, ngày hết hỗ trợ. Sắp theo ngày hết hỗ trợ là ra kế hoạch thay máy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔢</span><div class="lz-nbody"><div class="lz-ntitle">Số sê-ri và bảo hành</div><div class="lz-nsub">Đọc tại chỗ, tra trên trang của hãng, lưu trong kho nội bộ. Không dán vào chat chung. Trên Linux cần <code>sudo dmidecode</code>, chưa chạy ở đây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏷️</span><div class="lz-nbody"><div class="lz-ntitle">Ghi theo cách máy đọc được</div><div class="lz-nsub">Trong PowerShell, thêm <code>| ConvertTo-Json</code> vào cuối. <code>lsblk</code> và <code>lscpu</code> đều có cờ <code>--json</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">⚖️</span><div class="lz-nbody"><div class="lz-ntitle">Đừng tin một con số điểm</div><div class="lz-nsub">So tốc độ bằng chính việc sẽ làm: thời gian dựng dự án của bạn, thời gian xuất một đoạn phim.</div></div></div>
</div>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Máy cấp cho nhân viên được ghi danh vào MDM trước khi giao. Người nghỉ việc trả máy, IT xoá từ xa rồi mới giao cho người khác.</li>
  <li>Máy hết hạn hỗ trợ bị chặn khỏi mạng nội bộ dù vẫn chạy tốt.</li>
  <li>Ổ của máy thanh lý được xoá theo quy trình hoặc huỷ, không bán kèm dữ liệu.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Làm sao biết ổ là SSD hay HDD bằng lệnh?"<br><em>Mẫu:</em> "Linux: <code>lsblk -d -o NAME,ROTA</code>, 0 là SSD. Windows: <code>Get-PhysicalDisk</code>, cột <code>MediaType</code>. Mac: <code>diskutil info disk0</code>, dòng <code>Solid State</code>."<br><em>Đào sâu:</em> "Ổ cắm qua USB thì các con số này còn đáng tin không?"</li>
  <li><strong>Trung bình:</strong> "Người dùng nói máy 16 GB mà Windows chỉ báo 15,4. Em trả lời sao?"<br><em>Mẫu:</em> "Bình thường. Một phần RAM dành cho card màn hình liền và phần cứng. Em kiểm tổng dung lượng thanh RAM bằng <code>Win32_PhysicalMemory</code> để chắc."<br><em>Đào sâu:</em> "Nếu chỉ báo 7,9 thì em nghi gì?"</li>
  <li><strong>Khó:</strong> "Công ty có 200 máy, máy nào cần thay trước?"<br><em>Mẫu:</em> "Em gom dữ liệu tự động, xếp theo ngày hết hỗ trợ, rồi loại ổ và RAM. Máy hết bản vá thay trước dù còn nhanh."<br><em>Đào sâu:</em> "Em thu thập thế nào mà không lấy thừa dữ liệu cá nhân?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Tất cả trong một</td><td><code>Get-ComputerInfo</code></td><td><code>system_profiler SPHardwareDataType</code></td><td><code>hostnamectl</code> và <code>lscpu</code></td></tr>
<tr><td>CPU</td><td><code>Get-CimInstance Win32_Processor</code></td><td><code>sysctl -n machdep.cpu.brand_string</code></td><td><code>lscpu</code></td></tr>
<tr><td>RAM</td><td><code>Get-CimInstance Win32_PhysicalMemory</code></td><td><code>sysctl -n hw.memsize</code></td><td><code>free -h</code></td></tr>
<tr><td>SSD hay đĩa quay</td><td><code>Get-PhysicalDisk</code></td><td><code>diskutil info disk0</code></td><td><code>lsblk -d -o NAME,ROTA</code></td></tr>
<tr><td>Card màn hình</td><td><code>Get-CimInstance Win32_VideoController</code></td><td><code>system_profiler SPDisplaysDataType</code></td><td><code>lspci</code></td></tr>
<tr><td>Pin</td><td><code>powercfg /batteryreport</code></td><td><code>system_profiler SPPowerDataType</code></td><td><code>upower --battery</code></td></tr>
<tr><td>Có bị công ty quản lý</td><td><code>dsregcmd /status</code></td><td><code>profiles status -type enrollment</code></td><td>hỏi chủ máy</td></tr>
</tbody></table>
<p>Đã chạy thật tất cả, trừ <code>upower --battery</code>. Trong khối TPM, <code>Get-Tpm</code> và <code>Confirm-SecureBootUEFI</code> cần cửa sổ quản trị; các lệnh còn lại thì không.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn. Có thêm một máy cũ trong nhà càng hay.</p>
<ol>
  <li>Viết hồ sơ máy bạn đúng năm dòng: hệ điều hành và ngày hết hỗ trợ, CPU đời nào, RAM, loại ổ, sức pin.</li>
  <li>Tính sức pin bằng phép chia, đừng chỉ chép con số hãng in sẵn.</li>
  <li>Xem <code>Activation Lock</code> hoặc <code>dsregcmd</code>. Nói máy đang gắn với tài khoản nào, có hợp lý không.</li>
  <li>Tìm một tin rao laptop cũ trên mạng. Liệt kê ba điều tin đó <strong>không nói</strong> và lệnh để hỏi.</li>
  <li>Viết kết luận ba câu cho người mua theo mẫu ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> hồ sơ năm dòng không có số sê-ri, và mỗi dòng bạn chỉ ra được lệnh đã dùng.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li><code>lsblk -d -o NAME,ROTA</code> in ra <code>sda 1</code> và <code>nvme0n1 0</code>. Ổ nào là SSD?<br>A. <code>sda</code>, vì 1 nghĩa là có<br>B. Cả hai; ROTA chỉ nói về vị trí<br>C. <code>nvme0n1</code><br>D. Không ổ nào, vì SSD không hiện ở đó</li>
  <li>Dung lượng thiết kế 60.000 mWh, sạc đầy 36.000 mWh. Pin còn bao nhiêu sức?<br>A. 60%, nên tính tiền thay pin<br>B. 36%, dùng nguy hiểm<br>C. 96%, gần như mới<br>D. Tuỳ CPU đời nào</li>
  <li>Bạn mua MacBook cũ. <code>Activation Lock Status</code> ghi Enabled. Trước khi trả tiền phải có gì?<br>A. Bạn khởi động lại máy hai lần<br>B. Bạn cài macOS mới hơn đè lên<br>C. Người bán hứa sau này cần thì giúp<br>D. Người bán đăng xuất và xoá máy</li>
  <li>Laptop rao ổ 512 GB, Windows báo 477 GB. Chuyện gì vậy?<br>A. Ổ đã mòn và mất bớt ô nhớ<br>B. Hãng và Windows đếm 1 GB khác nhau<br>C. Chủ cũ giấu vài tệp trong đó<br>D. Virus chiếm 35 GB còn thiếu</li>
  <li>Nên thay máy nào trước?<br>A. Máy có điểm đo thấp nhất<br>B. Máy trông cũ nhất<br>C. Máy không còn được vá bảo mật<br>D. Máy dùng i5 thay vì i7</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SSD / HDD</span><span class="v">ổ không có phần chuyển động / ổ đĩa quay</span></div>
  <div class="kv"><span class="k">Vòng sạc (cycle)</span><span class="v">tổng cộng 100% pin đã dùng, có thể qua nhiều ngày</span></div>
  <div class="kv"><span class="k">Dung lượng thiết kế</span><span class="v">sức chứa của pin lúc mới xuất xưởng</span></div>
  <div class="kv"><span class="k">TPM</span><span class="v">con chip nhỏ giữ khoá mã hoá, Windows 11 bắt buộc có</span></div>
  <div class="kv"><span class="k">Activation Lock</span><span class="v">khoá chống trộm gắn máy Apple với tài khoản chủ</span></div>
  <div class="kv"><span class="k">MDM</span><span class="v">phần mềm để tổ chức quản lý máy từ xa</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> ROTA hỏi "có quay không?". 0 là không có phần chuyển động, tức SSD.</li>
  <li><strong>A.</strong> 36.000 / 60.000 = 0,6. Pin vẫn chạy, nhưng thời gian dùng chỉ còn hơn nửa lúc mới.</li>
  <li><strong>D.</strong> Chỉ chủ tài khoản mới mở khoá được. Cài lại không gỡ được khoá, còn lời hứa thì không phải bằng chứng.</li>
  <li><strong>B.</strong> Hãng đếm theo tỉ byte, Windows đếm theo bội của 1024. Chênh khoảng 7%.</li>
  <li><strong>C.</strong> Máy chậm thì khó chịu. Máy hết bản vá thì đặt tài khoản và cả mạng vào rủi ro.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hỏi dùng để làm gì trước, rồi mới xem ổ, RAM, CPU, pin.</li>
  <li>SSD và RAM quyết định cảm giác nhanh. Đời CPU quan trọng hơn chữ i5, i7.</li>
  <li>Sức pin = dung lượng sạc đầy chia dung lượng thiết kế.</li>
  <li>Hết bản vá bảo mật là hết tuổi, dù máy còn chạy tốt.</li>
  <li>Mua máy cũ: người bán tự đăng xuất và xoá máy trước mặt bạn, rồi mới trả tiền.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3, máy chậm, nóng, ồn</a>.</p>
<a class="link-card" href="https://support.apple.com/en-us/102888" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: số vòng sạc của pin MacBook</span><span class="lc-sub">mỗi đời máy chịu được bao nhiêu vòng</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: yêu cầu của Windows 11</span><span class="lc-sub">TPM 2.0, Secure Boot, RAM, ổ đĩa</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options" target="_blank" rel="noopener">
  <span class="lc-ico">🔋</span>
  <span class="lc-body"><span class="lc-title">Microsoft: các tuỳ chọn của powercfg</span><span class="lc-sub"><code>/batteryreport</code> và các báo cáo khác</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man8/lsblk.8.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">lsblk(8)</span><span class="lc-sub">mọi cột có thể hỏi, gồm cả <code>ROTA</code></span></span>
</a>
</div>
`,
};
