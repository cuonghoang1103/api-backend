export default {
  title: "15.6 — From the power button to the prompt: firmware, bootloader, kernel, PID 1|||15.6 — Từ nút nguồn tới dấu nhắc lệnh: firmware, bootloader, nhân, PID 1",
  slug: "lnx-15-6-tu-nut-nguon-toi-dau-nhac",
  type: 'LESSON',
  isFreePreview: true,
  description: "Bấm nút nguồn thì chuyện gì xảy ra: BIOS và UEFI, phân vùng EFI, GRUB, initramfs, systemd; vì sao USB cứu được máy hỏng, và máy kẹt ở chặng nào.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 15 · Lesson 15.6 · How a machine starts</span>
<h2>From the power button to the prompt</h2>
<p class="lead">You press the power button. Some seconds later a <code>$</code> blinks and waits for you. In between, five or six programs run a relay race, and each one has a single job: find the next one and wake it up. Once you know who runs before whom, questions that sounded hard get easy: does the BIOS disappear when you reinstall Windows, why can a USB stick rescue a broken machine, and at which stage is a black screen stuck?</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Name the stages in order, from firmware to shell, on Linux, Windows and macOS.</li>
  <li>Say where the BIOS/UEFI lives, and what a Windows reinstall removes and what it leaves alone.</li>
  <li>See how your own machine started, using <strong>read-only</strong> commands.</li>
  <li>Look at a symptom and guess which stage is stuck.</li>
  <li>Know what not to press "just to see" in the firmware settings.</li>
</ul>
</div>
<div class="callout warn">
<p><strong>This lesson never asks you to change anything in the BIOS/UEFI.</strong> Every command below only looks. On a company machine, a school machine, or a machine you take exams on: do not change boot settings, ask the person in charge of it first.</p>
</div>
<h3>The relay race in one picture</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Firmware (BIOS or UEFI)</span><span class="lz-d">runs from a chip on the motherboard, wakes the hardware</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Bootloader</span><span class="lz-d">a small file on the drive that knows where the kernel is</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kernel</span><span class="lz-d">takes over CPU, memory, drives</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">initramfs</span><span class="lz-d">a tiny system in RAM that finds and opens the real drive</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">PID 1</span><span class="lz-d">systemd, launchd… starts the services</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Login → shell</span><span class="lz-d">the prompt appears</span></div>
</div>
<p>Why so many stages? Because each one knows very little. The firmware chip has no room to understand every operating system, so it only needs to find <strong>one small file</strong> on the drive. That file knows a bit more: enough to load the kernel. The kernel knows almost everything, but it does not have the password of an encrypted drive, so one more step sits in between. Layer by layer, each builds the next.</p>
<h3>Stage 1: firmware, BIOS and UEFI</h3>
<p><strong>Firmware</strong> is software stored in a memory chip soldered to the motherboard. It is not on your drive. As soon as there is power, the CPU runs the firmware first: check the memory, turn on keyboard, screen and drives, then look for something to start.</p>
<ul>
  <li><strong>BIOS</strong> is the old style, from the PCs of the early 1980s. It reads the first 512 bytes of the drive (the MBR) and runs them, without understanding files or folders.</li>
  <li><strong>UEFI</strong> is the new style, used by almost every PC today. It can read a FAT partition, find a <strong>file</strong> ending in <code>.efi</code> there, and run it. It also remembers a list of named boot entries and can check signatures (Secure Boot).</li>
</ul>
<p>Many people, and many manufacturers, still say "enter the BIOS" on a UEFI machine. That is fine, as long as you know it is UEFI underneath.</p>
<table><thead><tr><th>Question</th><th>Old BIOS</th><th>UEFI</th></tr></thead><tbody>
<tr><td>What does it look for?</td><td>the first 512 bytes of the drive</td><td>an <code>.efi</code> file on the EFI partition</td></tr>
<tr><td>Usual partition table</td><td>MBR (drives up to about 2 TB)</td><td>GPT (far larger drives)</td></tr>
<tr><td>Checks a signature first?</td><td>no</td><td>yes, when Secure Boot is on</td></tr>
<tr><td>Remembers several systems?</td><td>only an order of drives</td><td>separate entries, each with a name</td></tr>
</tbody></table>
<h3>Does the BIOS disappear when you reinstall Windows?</h3>
<p>No. The drive and the firmware chip are two different places. Wipe the drive, reinstall Windows, even take the drive out: switch the machine on and you can still open the firmware settings.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">💾</span><div class="lz-nbody"><div class="lz-ntitle">On the drive: gone when you wipe it</div><div class="lz-nsub">Windows or Linux, your files, the EFI partition and the bootloaders inside it</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔧</span><div class="lz-nbody"><div class="lz-ntitle">In the motherboard chip: untouched</div><div class="lz-nsub">the BIOS/UEFI program and its settings: boot order, Secure Boot, list of boot entries</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔐</span><div class="lz-nbody"><div class="lz-ntitle">In the TPM security chip: still there, but tied to the state of the machine</div><div class="lz-nsub">the key BitLocker uses to open the drive by itself</div></div></div>
</div>
<p>Two details to get right. First, an operating system installer <strong>does add</strong> an entry to the boot list in the chip; it adds its own line and does not replace the firmware. Second, firmware can be <strong>updated</strong> (by the manufacturer, sometimes through Windows Update). That is the one moment that deserves real care: plug in the charger and never switch off halfway.</p>
<h3>Stage 2: the EFI partition and the bootloader</h3>
<p>A UEFI machine has a small FAT partition called the <strong>EFI System Partition</strong>, or ESP. Every operating system keeps its bootloader in its own folder there:</p>
<ul>
  <li>Windows: <code>&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi</code>, called <strong>Windows Boot Manager</strong>.</li>
  <li>Fedora, Ubuntu…: <code>&#92;EFI&#92;fedora&#92;shimx64.efi</code>. This small <code>shim</code> carries a signature Secure Boot trusts; it then calls <strong>GRUB</strong>, which shows the menu of systems.</li>
  <li>Installation USB sticks: <code>&#92;EFI&#92;BOOT&#92;BOOTX64.EFI</code>. A conventional name, so that firmware that has never seen the stick knows where to look.</li>
</ul>
<p>On a Linux machine you can look like this. Machine names and disk identifiers in the output below are replaced with invented ones; everything else is real output from Fedora 44.</p>
<pre><code class="language-bash">if [ -d /sys/firmware/efi ]; then echo "khoi dong kieu UEFI"; else echo "khoi dong kieu BIOS cu"; fi
cat /sys/firmware/efi/fw_platform_size</code></pre>
<div class="out">khoi dong kieu UEFI
64</div>
<p>If the folder <code>/sys/firmware/efi</code> exists, the machine started in UEFI mode. The <code>64</code> means 64-bit UEFI. If it does not exist, the machine started the old BIOS way (or you are inside a container, or in a virtual machine set to the old style).</p>
<pre><code class="language-bash">efibootmgr</code></pre>
<div class="out">BootCurrent: 0002
Timeout: 2 seconds
BootOrder: 0002
Boot0002* Fedora	HD(1,GPT,1111aaaa-…,0x800,0x12c000)/&#92;EFI&#92;fedora&#92;shimx64.efi</div>
<p>Line by line: <code>BootCurrent</code> is the entry used this time, <code>BootOrder</code> is the order that will be tried, <code>*</code> marks an active entry, and the end of the line is the very <code>.efi</code> file that was run. This list lives in the chip, not on the drive.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>efibootmgr</code> alone is harmless; add a flag and it edits the chip.</strong> Plain <code>efibootmgr</code> only prints the list. But <code>-o</code> changes the order, <code>-B</code> deletes an entry, <code>-c</code> creates one, and they write straight into the motherboard's memory. Paste a line with those flags from the internet, run it with <code>sudo</code>, and the next power-on may not find any system at all. While learning, use only the version with no flags.</p></div>
<pre><code class="language-bash">lsblk -o NAME,FSTYPE,MOUNTPOINTS,PARTTYPENAME | grep -E 'NAME|/boot'
ls /boot | grep -E '^(vmlinuz|initramfs)-[0-9]+&#92;.[0-9]+&#92;.'</code></pre>
<div class="out">NAME        FSTYPE MOUNTPOINTS                     PARTTYPENAME
|-sda1      vfat   /boot/efi                       EFI System
|-sda2      ext4   /boot                           Linux filesystem
initramfs-6.19.10-300.fc44.x86_64.img
initramfs-7.1.3-201.fc44.x86_64.img
vmlinuz-6.19.10-300.fc44.x86_64
vmlinuz-7.1.3-201.fc44.x86_64</div>
<p>Two partitions, two roles: <code>/boot/efi</code> is the ESP (FAT, readable by firmware), and <code>/boot</code> holds the kernel <code>vmlinuz</code> and the <code>initramfs</code>. There are two kernel versions because Fedora keeps the previous one when it updates. If the new kernel misbehaves, choose the old one in the GRUB menu and you are back in.</p>
<h3>What Secure Boot does, and what it does not</h3>
<p>With <strong>Secure Boot</strong> on, the firmware only runs <code>.efi</code> files that carry a signature it trusts. This makes it hard for malware to slip in <em>before</em> the operating system, where antivirus software cannot see it.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Yes</span><span class="v">Blocks bootloaders and kernels without a trusted signature</span></div>
  <div class="kv"><span class="k">No</span><span class="v">It does not encrypt the drive. That is the job of BitLocker, FileVault, LUKS</span></div>
  <div class="kv"><span class="k">No</span><span class="v">It does not stop malware that runs once the system is up</span></div>
  <div class="kv"><span class="k">No</span><span class="v">It does not forbid Linux: many large distributions ship a signed <code>shim</code> and start normally</span></div>
</div>
<h3>Stages 3 and 4: the kernel and initramfs</h3>
<p>The bootloader loads two files into RAM and hands over: <code>vmlinuz</code> (the kernel) and <code>initramfs</code>. It also gives the kernel one line of parameters. Look at that line:</p>
<pre><code class="language-bash">tr ' ' '&#92;n' &lt; /proc/cmdline | head -3</code></pre>
<div class="out">BOOT_IMAGE=(hd1,gpt2)/vmlinuz-7.1.3-201.fc44.x86_64
root=UUID=1111aaaa-…
ro</div>
<p><code>root=UUID=…</code> tells the kernel which partition is the root <code>/</code>. But there is a chicken-and-egg problem: to read <code>/</code> you need the driver for the drive, and the driver is a file <strong>inside</strong> <code>/</code>. The <strong>initramfs</strong> unties that knot. It is a tiny system that sits entirely in RAM, carries the drivers it needs, and can even ask for the password of an encrypted drive. Once the real drive is open, it steps aside.</p>
<p>You can see that exact moment in the log. The line below filters the log of <strong>this boot</strong> (<code>-b</code>); the first column is seconds since the kernel started:</p>
<pre><code class="language-bash">journalctl -b -o short-monotonic --no-pager | grep -E ' kernel: (Linux version|efi: EFI|Freeing initrd|Run /init)|systemd&#92;[1&#92;]: (systemd [0-9]|Switching root|Reached target graphical)' | cut -c1-84</code></pre>
<div class="out">[    0.882003] may-linux kernel: Linux version 7.1.3-201.fc44.x86_64 (mockbuild@fa63
[    0.882150] may-linux kernel: efi: EFI v2.8 by …
[    0.893646] may-linux kernel: Freeing initrd memory: 149932K
[    0.894624] may-linux kernel: Run /init as init process
[    0.894659] may-linux systemd[1]: systemd 259.7-1.fc44 running in system mode (+P
[    3.479978] may-linux systemd[1]: Switching root.
[    4.371558] may-linux systemd[1]: systemd 259.7-1.fc44 running in system mode (+P
[   25.259077] may-linux systemd[1]: Reached target graphical.target - Graphical Int</div>
<p>Notice that <code>systemd</code> appears <strong>twice</strong>. The first, at second 0.89, is the copy inside the initramfs. Second 3.48 says <code>Switching root</code>: drop the tiny system, move to the real drive. Second 4.37 is <code>systemd</code> from the real drive, the one that lives until you shut down.</p>
<h3>Stage 5: PID 1 starts everything else</h3>
<p>The kernel starts only <strong>one</strong> program by itself, so that program gets number 1. Every other process descends from it. On Linux it is usually <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Lesson 11.1</a>), on macOS it is <code>launchd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-15-2-macos-cong-cu">Lesson 15.2</a>). Windows splits the job between a few processes; the one that keeps the services is <code>services.exe</code>.</p>
<p>A slow boot: slow where? Do not guess, ask:</p>
<pre><code class="language-bash">systemd-analyze
systemd-analyze critical-chain --no-pager | tail -n +4 | head -5</code></pre>
<div class="out">Startup finished in 12.368s (firmware) + 5.610s (loader) + 776ms (kernel) + 2.768s (initrd) + 21.713s (userspace) = 43.238s 
graphical.target reached after 21.713s in userspace.
graphical.target @21.713s
└─multi-user.target @21.713s
  └─docker.service @16.213s +5.498s
    └─network-online.target @16.210s
      └─NetworkManager-wait-online.service @13.215s +2.994s</div>
<p>The first line adds up the whole relay: firmware 12.4 seconds, bootloader 5.6 seconds (including any time the GRUB menu waits for you), kernel under 1 second, initramfs 2.8 seconds, and the remaining 21.7 seconds are services. So tuning the kernel would gain nothing here. The lower part shows the chain of waiting: Docker waits for the network, and the whole machine waits for Docker.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>systemd-analyze blame</code> is not a list of "who slowed the boot".</strong> On that same machine, <code>blame</code> puts two jobs of 7 and almost 6 minutes on top, while the whole boot took 43 seconds. The reason: they are scheduled jobs that ran <strong>after</strong> the machine was up, and nobody waited for them. To learn what made the machine wait, read <code>critical-chain</code>.</p></div>
<pre><code class="language-bash">systemd-analyze blame --no-pager | grep -E 'plocate|fstrim|docker'</code></pre>
<div class="out">7min 11.150s plocate-updatedb.service
5min 54.385s fstrim.service
      5.498s docker.service
         9ms docker.socket</div>
<h3>Stage 6: login, terminal, shell</h3>
<p>The login service (a graphical screen, or <code>sshd</code> when you come in remotely) checks who you are and opens a session. In that session a terminal runs a shell, and the shell prints the prompt. From the shell you can walk back through the family tree all the way to PID 1:</p>
<pre><code class="language-bash">p=$$
while [ "$p" -gt 0 ]; do ps -o pid=,ppid=,comm= -p "$p"; p=$(ps -o ppid= -p "$p" | tr -d ' '); done</code></pre>
<div class="out">1027036 1027003 bash
1027003 1026696 sshd-session
1026696    1089 sshd-session
   1089       1 sshd
      1       0 systemd</div>
<p>This session came in over SSH, so <code>sshd</code> sits above <code>bash</code>. If you type directly at the machine, you will see the name of your terminal app in the middle. The last line is always PID 1, and its parent is <code>0</code>: the kernel itself. For the difference between a terminal and a shell, go back to <a href="/courses/linux-bash/learn?lessonSlug=lnx-0-2-kernel-shell-terminal">Lesson 0.2</a>.</p>
<h3>Three operating systems side by side</h3>
<table><thead><tr><th>Stage</th><th>Linux (PC)</th><th>Windows</th><th>macOS (Apple chip)</th></tr></thead><tbody>
<tr><td>Firmware</td><td>BIOS or UEFI</td><td>usually UEFI</td><td>Boot ROM inside the chip, no BIOS menu</td></tr>
<tr><td>Bootloader</td><td>shim → GRUB, or systemd-boot</td><td>Windows Boot Manager → winload</td><td>LLB → iBoot</td></tr>
<tr><td>Kernel</td><td>Linux (<code>vmlinuz</code>)</td><td><code>ntoskrnl.exe</code></td><td>XNU</td></tr>
<tr><td>PID 1 or its equivalent</td><td><code>systemd</code></td><td><code>wininit.exe</code>, <code>services.exe</code></td><td><code>launchd</code></td></tr>
<tr><td>Open the boot menu</td><td>the maker's key: F2, F12, Del…</td><td>same as left, or Settings → Recovery</td><td>shut down, then hold the power button</td></tr>
<tr><td>Usual shell</td><td>bash</td><td>PowerShell</td><td>zsh</td></tr>
</tbody></table>
<p><strong>A Mac with an Apple chip has no BIOS to enter.</strong> The first code is fixed inside the chip and cannot be changed; it checks the signature of the next layer, which checks the one after that. To choose a startup disk, shut down and hold the power button until the startup options appear. This is also why an Ubuntu USB stick made for PCs will not start on an Apple-chip Mac. To use Linux there, run it in a virtual machine (<a href="/courses/linux-bash/learn?lessonSlug=lnx-15-7-may-that-may-ao-container">Lesson 15.7</a>).</p>
<p>Look for yourself on a Mac, still read-only:</p>
<pre><code class="language-bash">system_profiler SPSoftwareDataType | grep -E 'System Version|Kernel Version|Boot Volume|Boot Mode|System Integrity'
system_profiler SPiBridgeDataType | grep -E 'Secure Boot|Signed System Volume'</code></pre>
<div class="out">      System Version: macOS 27.2.1 (26B131)
      Kernel Version: Darwin 27.2.0
      Boot Volume: Macintosh HD
      Boot Mode: Normal
      System Integrity Protection: Enabled
        Secure Boot: Full Security
        Signed System Volume: Enabled</div>
<pre><code class="language-bash">ps -p 1 -o pid,ppid,comm
diskutil info / | grep -E 'Volume Name|File System Personality|Sealed'
last reboot | head -2</code></pre>
<div class="out">  PID  PPID COMM
    1     0 /sbin/launchd
   Volume Name:               Macintosh HD
   File System Personality:   APFS
   Sealed:                    Yes
reboot time                                Mon Dec 21 03:41
reboot time                                Mon Dec 21 00:26</div>
<p><code>Sealed: Yes</code> means the system part is sealed with a signature: change one byte and it shows. <code>PID 1</code> is <code>launchd</code> and its parent is <code>0</code>, exactly as on Linux.</p>
<p>On Windows 11 (really run, PowerShell 5.1), <code>True</code> means Secure Boot is on. The three processes below play the part of PID 1; Windows has no single “PID 1”:</p>
<pre><code class="language-powershell">Confirm-SecureBootUEFI      # needs PowerShell as administrator; True means Secure Boot is on
Get-Process -Name wininit, services, winlogon | Select-Object Name, Id</code></pre>
<div class="out">True

Name       Id
----       --
services 1352
wininit  1224
winlogon 1328</div>
<p>Without administrator rights, open <code>msinfo32</code> and read the lines <code>BIOS Mode</code> and <code>Secure Boot State</code>.</p>
<h3>Why a USB stick can rescue a broken machine</h3>
<p>Now you can explain it yourself. Windows is broken, meaning stage 2 onwards <strong>on the internal drive</strong> is broken. The firmware lives in a chip, so it is still alive. You tell it to start from USB; it finds <code>&#92;EFI&#92;BOOT&#92;BOOTX64.EFI</code> on the stick and runs it. From there the bootloader, kernel, initramfs and programs all come from the stick. The internal drive is now just a warehouse to read from.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">USB stick</span><span class="lz-v">its own bootloader, its own kernel, its own programs: enough to run alone</span></div>
  <div class="lz-layer"><span class="lz-k">Firmware on the motherboard</span><span class="lz-v">still healthy, it only needs to be told "start from USB"</span></div>
  <div class="lz-layer"><span class="lz-k">Internal drive (broken Windows)</span><span class="lz-v">not started, only read, like a data drive</span></div>
</div>
<p>A USB stick is not magic. It cannot help when:</p>
<ul>
  <li><strong>The hardware is broken</strong>: memory, motherboard, power supply. If the firmware cannot finish, neither can the stick.</li>
  <li><strong>The drive is encrypted</strong> with BitLocker or LUKS and you do not have the key: the system on the stick runs, but the data on the drive is meaningless noise.</li>
  <li><strong>Secure Boot is on</strong> and the stick has no trusted signature: the firmware refuses to run it.</li>
</ul>
<div class="callout danger">
<p><strong>BitLocker may ask for a 48-digit recovery key.</strong> BitLocker keeps its key in the TPM and opens by itself only while the startup looks the same as before. According to Microsoft, a firmware upgrade, a change to the boot manager, turning off or clearing the TPM, or a new motherboard can all make the machine stop and ask for the key. <strong>Before you touch anything in the firmware, find the recovery key and store it somewhere outside that machine</strong> (your Microsoft account, a printout, or your IT department). Without it, treat the data as lost.</p>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — opening the Windows drive from a Linux USB while Windows is not really off.</strong> Windows has a feature called Fast Startup: "Shut down" actually saves the kernel to disk so that the next start is quicker. The drive is then in the middle of something, and writing to it from Linux can damage files. When rescuing data, mount the drive read-only and copy out. This is also why "Restart" often fixes odd Windows problems that "Shut down" does not: only Restart starts the kernel from scratch.</p></div>
<h3>Which stage is stuck? Read the symptom</h3>
<table><thead><tr><th>You see</th><th>Stuck at</th><th>Think of</th></tr></thead><tbody>
<tr><td>No light, no fan</td><td>before firmware</td><td>power supply, battery, charging cable</td></tr>
<tr><td>Fan or beeps, black screen, no logo</td><td>firmware</td><td>memory, screen, motherboard</td></tr>
<tr><td>The logo, then "No bootable device"</td><td>firmware → bootloader</td><td>loose or dead drive, boot order, missing ESP</td></tr>
<tr><td><code>grub&gt;</code> or <code>grub rescue&gt;</code></td><td>bootloader</td><td>GRUB cannot find its configuration or partition</td></tr>
<tr><td>"emergency mode", or <code>dracut:/#</code>, <code>(initramfs)</code></td><td>initramfs</td><td>the root drive is missing or cannot be opened</td></tr>
<tr><td>You can log in but services are dead</td><td>PID 1</td><td><code>systemctl --failed</code>, <code>journalctl -b -p err</code></td></tr>
<tr><td>A blue screen asking for 48 digits</td><td>the Windows bootloader</td><td>BitLocker needs the recovery key</td></tr>
</tbody></table>
<p>When you ask a person, or an AI, to help with a machine that will not start, the most useful thing you can say is "it gets as far as this stage". Take a photo of where it stops and say what you did just before. The AI cannot see your machine; if its first answer is to turn off Secure Boot or "reset the TPM", stop and ask why, and what that will do to BitLocker.</p>
<h3>What companies do</h3>
<ul>
  <li>Servers carry a small separate computer that lets people control them when the operating system is dead (called a BMC, iDRAC or iLO). Someone far away can still see the firmware screen.</li>
  <li>On a rented VPS the equivalent is the "console" or "rescue mode" on the provider's page: it starts your machine from another system, exactly the USB idea.</li>
  <li>After a kernel update, teams schedule the restart and keep the old kernel to go back to, instead of trusting that the new one will work.</li>
  <li>BitLocker recovery keys are stored centrally, not in each person's memory.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Tell me what happens from the power button to the prompt."<br><em>Sample:</em> "The firmware runs first and finds a bootloader on the EFI partition. The bootloader loads the kernel and the initramfs. The initramfs opens the root drive and hands over to PID 1. PID 1 starts the services, login among them, and the login session runs a shell."<br><em>Follow-up:</em> "Why is an initramfs needed?"</li>
  <li><strong>Intermediate:</strong> "A server takes 3 minutes to start. How do you find out why?"<br><em>Sample:</em> "I run <code>systemd-analyze</code> to see which part takes the time. If it is userspace I read <code>critical-chain</code>, because <code>blame</code> also lists work nobody waits for."<br><em>Follow-up:</em> "And if the firmware takes 2 minutes?"</li>
  <li><strong>Hard:</strong> "After an update a server lands in emergency mode. What do you do?"<br><em>Sample:</em> "The kernel and the initramfs have run, so I suspect the root drive or a line in <code>/etc/fstab</code>. I read <code>journalctl -b -p err</code>, try the old kernel from GRUB, and only then change something."<br><em>Follow-up:</em> "How do you check <code>/etc/fstab</code> before restarting?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th><th>Where</th></tr></thead><tbody>
<tr><td>To know whether it started as UEFI or BIOS</td><td><code>ls -d /sys/firmware/efi</code></td><td>Linux</td></tr>
<tr><td>The list of boot entries</td><td><code>efibootmgr</code> (no flags)</td><td>Linux with UEFI</td></tr>
<tr><td>Errors of this boot</td><td><code>journalctl -b -p err</code></td><td>Linux</td></tr>
<tr><td>Errors of the previous boot</td><td><code>journalctl -b -1 -p err</code></td><td>Linux, if the log is kept</td></tr>
<tr><td>Where the boot time goes</td><td><code>systemd-analyze</code>, then <code>systemd-analyze critical-chain</code></td><td>Linux</td></tr>
<tr><td>Since when the machine has been up</td><td><code>uptime</code>; on a Mac also <code>last reboot</code></td><td>both</td></tr>
<tr><td>The boot security level</td><td><code>system_profiler SPiBridgeDataType</code></td><td>macOS</td></tr>
<tr><td>BIOS Mode and Secure Boot</td><td><code>msinfo32</code></td><td>Windows</td></tr>
</tbody></table>
<p>More on reading the log in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Lesson 10.3</a>. To read the original documentation on a Linux machine:</p>
<pre><code class="language-bash">man systemd-analyze
man efibootmgr
man bootup</code></pre>
<h3>🧪 Practice (15–20 min)</h3>
<p>Read-only commands only. Do not open the firmware screen and do not add <code>sudo</code>.</p>
<div class="callout ok">
<p><strong>Part 1: redraw the chain of your own machine.</strong> Take paper and write the six stages. For each one, fill in the real name on your machine using the commands of this lesson. Mac: <code>system_profiler SPSoftwareDataType</code>, <code>ps -p 1 -o comm</code>. Linux: <code>efibootmgr</code>, <code>cat /proc/cmdline</code>, <code>ps -p 1 -o comm</code>.</p>
<p><strong>Part 2: since when has it been up?</strong> On a Mac run the lines below. On Linux use <code>uptime -s</code>.</p>
</div>
<pre><code class="language-bash">echo "bat may tu: $(sysctl -n kern.boottime | sed 's/.*} //')"
uptime | sed 's/,.*//; s/^.*up/up/'</code></pre>
<div class="out">bat may tu: Mon Dec 21 03:41:58 2026
up 7 days</div>
<div class="callout ok">
<p><strong>Part 3: guess the stage.</strong> Cover the middle column of the symptom table, read the left one and say where it is stuck. Five or more correct is a pass.</p>
<p><strong>Part 4: safety.</strong> If you use Windows with an encrypted drive, find out where its recovery key is stored. Only find and remember the place; never paste the key into a chat or a screenshot.</p>
</div>
<p><strong>Check yourself:</strong> you pass when you can name the six stages without looking, and when you can answer "does reinstalling Windows remove the BIOS?" including the <em>why</em>.</p>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are right below the key terms.</p>
<ol>
  <li>You erase the whole drive and reinstall Windows. What happens to the BIOS/UEFI program?<br>A. It is reinstalled together with Windows, from the same installation USB<br>B. It is lost, so the machine must go back to the manufacturer<br>C. Nothing: it lives in a chip on the motherboard<br>D. It drops back to the old BIOS style until Windows Update restores UEFI</li>
  <li>Why does a Linux system need an initramfs before it can use the real disk?<br>A. Because the drivers needed to read the root disk are stored on that same disk<br>B. Because UEFI can only start programs that are smaller than 512 bytes<br>C. Because the shell has to be running before any partition may be mounted at all<br>D. Because it keeps a copy of your files in case the disk fails</li>
  <li><code>systemd-analyze blame</code> puts a 7-minute job first, yet the machine was ready in 43 seconds. How?<br>A. The clock of the machine was wrong during boot, so the numbers cannot be compared<br>B. Nothing waited for that job; it ran after boot<br>C. The 7 minutes were spent in firmware, which is not counted in the total<br>D. The job was stopped by systemd after the first 43 seconds</li>
  <li>Windows no longer starts. A Linux USB boots fine on the same machine. What does this tell you?<br>A. Windows files must be undamaged, so a restart will be enough<br>B. BitLocker is off, because an encrypted machine refuses every USB<br>C. The Windows bootloader was copied onto the USB and is being used from there<br>D. Firmware, CPU and memory work well enough; suspect the drive or Windows itself</li>
  <li>You must update the firmware of a Windows laptop with BitLocker on. What comes first?<br>A. Turn Secure Boot off so that the new firmware is allowed to start<br>B. Make sure the recovery key is stored somewhere outside that laptop<br>C. Clear the TPM so that it has room for the new keys<br>D. Remove the boot entries with <code>efibootmgr -B</code> and let Windows add them again</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Firmware</span><span class="v">software inside a motherboard chip, the first thing to run when there is power</span></div>
  <div class="kv"><span class="k">UEFI / BIOS</span><span class="v">two kinds of PC firmware; UEFI is the newer one and can read files on a FAT partition</span></div>
  <div class="kv"><span class="k">ESP</span><span class="v">the small FAT partition that holds the <code>.efi</code> bootloaders</span></div>
  <div class="kv"><span class="k">Bootloader</span><span class="v">a small program that loads the kernel into RAM (GRUB, Windows Boot Manager, iBoot)</span></div>
  <div class="kv"><span class="k">Secure Boot</span><span class="v">the firmware only runs files with a trusted signature</span></div>
  <div class="kv"><span class="k">TPM</span><span class="v">a chip, or part of one, that keeps keys tied to the state of the startup</span></div>
  <div class="kv"><span class="k">initramfs</span><span class="v">a tiny system in RAM that finds and opens the root drive</span></div>
  <div class="kv"><span class="k">PID 1</span><span class="v">the first process the kernel starts, ancestor of all the others</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> The drive and the firmware chip are two different places. What the wipe does remove is the EFI partition on the drive, and the installer creates that again.</li>
  <li><strong>A.</strong> It is a chicken-and-egg problem. The small system in RAM carries the drivers, opens the real root, then hands over. The 512-byte limit belongs to the old BIOS, not to UEFI.</li>
  <li><strong>B.</strong> blame lists how long each unit took, not who made others wait. <code>critical-chain</code> answers the second question. Firmware time is counted: it is the first number of the total.</li>
  <li><strong>D.</strong> The USB brings its own bootloader, kernel and programs, so it tests everything except the internal drive and its contents. An encrypted drive does not stop the USB from starting; you just cannot read that drive without the key.</li>
  <li><strong>B.</strong> A firmware upgrade is on Microsoft's list of things that can trigger recovery mode. Clearing the TPM is on that list too, so it makes the problem certain instead of avoiding it.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Starting up is a relay race: firmware → bootloader → kernel → initramfs → PID 1 → login → shell.</li>
  <li>Firmware lives in a motherboard chip, so reinstalling a system does not remove it. The EFI partition and the bootloader live on the drive.</li>
  <li>A USB stick brings its own bootloader, kernel and programs, so it runs even when the internal Windows is broken, as long as the hardware is fine.</li>
  <li>Do not change firmware settings you do not understand, and always store the BitLocker recovery key outside the machine first.</li>
  <li>Slow boot: read <code>systemd-analyze</code>, then <code>critical-chain</code>; do not trust <code>blame</code> alone.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-7-may-that-may-ao-container">15.7: real machines, virtual machines, containers and WSL2</a>.</p>
<a class="link-card" href="https://support.apple.com/guide/security/boot-process-secac71d5623/web" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: boot process of a Mac with an Apple chip</span><span class="lc-sub">Boot ROM, LLB, iBoot and the chain of signatures, from Apple itself</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft: when BitLocker asks for the recovery key</span><span class="lc-sub">the list of situations and where keys are stored</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man7/bootup.7.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">bootup(7): how systemd brings a system up</span><span class="lc-sub">the full map of stages, including the initramfs part</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 15 · Bài 15.6 · Máy khởi động thế nào</span>
<h2>Từ nút nguồn tới dấu nhắc lệnh</h2>
<p class="lead">Bạn bấm nút nguồn. Vài chục giây sau, dấu <code>$</code> nhấp nháy chờ bạn gõ. Ở giữa có một cuộc chạy tiếp sức gồm năm, sáu chương trình; mỗi chương trình chỉ làm một việc là tìm ra và đánh thức chương trình kế tiếp. Biết ai chạy trước ai thì bạn trả lời được những câu tưởng là khó: BIOS có mất khi cài lại Windows không, vì sao một chiếc USB cứu được máy hỏng, và máy đứng ở màn hình đen là đang kẹt ở chặng nào.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Kể đúng thứ tự từ firmware tới shell, trên Linux, Windows và macOS.</li>
  <li>Nói được BIOS/UEFI nằm ở đâu, và cài lại Windows thì cái gì mất, cái gì còn.</li>
  <li>Tự xem máy mình đã khởi động thế nào bằng các lệnh <strong>chỉ đọc</strong>.</li>
  <li>Nhìn triệu chứng, đoán được máy kẹt ở chặng nào.</li>
  <li>Biết việc nào không nên bấm thử trong màn hình cài đặt firmware.</li>
</ul>
</div>
<div class="callout warn">
<p><strong>Bài này không yêu cầu bạn vào BIOS/UEFI sửa gì cả.</strong> Mọi lệnh bên dưới chỉ xem. Máy của công ty, của trường, hay máy đang dùng để thi: đừng đổi cài đặt khởi động, hỏi người quản lý máy trước.</p>
</div>
<h3>Cuộc chạy tiếp sức, nhìn một lần cho nhớ</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Firmware (BIOS hoặc UEFI)</span><span class="lz-d">chạy từ con chip trên bo mạch, đánh thức phần cứng</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Bootloader</span><span class="lz-d">tệp nhỏ trên ổ đĩa, biết nhân nằm ở đâu</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nhân (kernel)</span><span class="lz-d">nắm CPU, bộ nhớ, ổ đĩa</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">initramfs</span><span class="lz-d">hệ thống tí hon trong RAM, tìm và mở ổ thật</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">PID 1</span><span class="lz-d">systemd, launchd… bật các dịch vụ</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Đăng nhập → shell</span><span class="lz-d">dấu nhắc lệnh hiện ra</span></div>
</div>
<p>Vì sao phải nhiều chặng vậy? Vì mỗi chặng chỉ biết rất ít. Con chip firmware không đủ chỗ để hiểu mọi loại hệ điều hành, nên nó chỉ cần biết tìm <strong>một tệp nhỏ</strong> trên ổ. Tệp nhỏ đó biết nhiều hơn một chút, đủ để nạp nhân. Nhân thì biết gần hết, nhưng chưa có mật khẩu mở ổ mã hoá, nên cần thêm một bước đệm. Cứ thế, từng lớp dựng lớp sau.</p>
<h3>Chặng 1: firmware, BIOS và UEFI</h3>
<p><strong>Firmware</strong> là phần mềm nằm sẵn trong một con chip nhớ gắn trên bo mạch chủ. Nó không nằm trên ổ cứng. Vừa có điện, CPU chạy firmware trước tiên: kiểm tra bộ nhớ, bật bàn phím, màn hình, ổ đĩa, rồi đi tìm thứ để khởi động.</p>
<ul>
  <li><strong>BIOS</strong> là kiểu cũ, từ thời máy PC đầu thập niên 1980. Nó đọc 512 byte đầu tiên của ổ (gọi là MBR) rồi chạy luôn đoạn đó, không cần hiểu tệp hay thư mục.</li>
  <li><strong>UEFI</strong> là kiểu mới, gần như mọi máy PC hiện nay dùng. Nó đọc được một phân vùng FAT, tìm một <strong>tệp</strong> đuôi <code>.efi</code> trong đó và chạy. Nó còn nhớ được danh sách "mục khởi động" và biết kiểm chữ ký (Secure Boot).</li>
</ul>
<p>Nhiều người, và cả nhiều hãng máy, vẫn gọi màn hình cài đặt là "vào BIOS" dù máy dùng UEFI. Gọi vậy không sao, chỉ cần biết bên trong là UEFI.</p>
<table><thead><tr><th>Câu hỏi</th><th>BIOS cũ</th><th>UEFI</th></tr></thead><tbody>
<tr><td>Tìm gì trên ổ?</td><td>512 byte đầu của ổ</td><td>một tệp <code>.efi</code> trên phân vùng EFI</td></tr>
<tr><td>Bảng phân vùng thường đi kèm</td><td>MBR (ổ tới khoảng 2 TB)</td><td>GPT (ổ lớn hơn nhiều)</td></tr>
<tr><td>Kiểm chữ ký trước khi chạy?</td><td>không</td><td>có, nếu bật Secure Boot</td></tr>
<tr><td>Nhớ được nhiều hệ điều hành?</td><td>chỉ nhớ thứ tự ổ</td><td>nhớ từng mục, có tên riêng</td></tr>
</tbody></table>
<h3>Cài lại Windows thì BIOS có mất không?</h3>
<p>Không. Ổ đĩa và chip firmware là hai chỗ chứa khác nhau. Xoá sạch ổ, cài lại Windows, thậm chí tháo ổ ra, bật máy lên bạn vẫn vào được màn hình cài đặt firmware.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">💾</span><div class="lz-nbody"><div class="lz-ntitle">Trên ổ đĩa: mất khi xoá sạch ổ</div><div class="lz-nsub">Windows hoặc Linux, tệp của bạn, phân vùng EFI và bootloader trong đó</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔧</span><div class="lz-nbody"><div class="lz-ntitle">Trong chip của bo mạch: còn nguyên</div><div class="lz-nsub">chương trình BIOS/UEFI, các cài đặt như thứ tự khởi động, Secure Boot, danh sách mục khởi động</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔐</span><div class="lz-nbody"><div class="lz-ntitle">Trong chip bảo mật TPM: còn, nhưng gắn với tình trạng máy</div><div class="lz-nsub">chìa mà BitLocker dùng để tự mở ổ</div></div></div>
</div>
<p>Có hai điểm cần nói cho đúng. Một là trình cài đặt hệ điều hành <strong>có ghi thêm</strong> một mục vào danh sách khởi động trong chip; nó thêm dòng của mình chứ không thay firmware. Hai là firmware có thể được <strong>cập nhật</strong> (từ hãng máy, có khi qua cả Windows Update). Đó là lúc duy nhất nên thật sự cẩn thận: cắm sạc, đừng tắt máy giữa chừng.</p>
<h3>Chặng 2: phân vùng EFI và bootloader</h3>
<p>Máy dùng UEFI có một phân vùng nhỏ định dạng FAT, tên là <strong>EFI System Partition</strong>, gọi tắt là ESP. Mỗi hệ điều hành để bootloader của mình vào một thư mục riêng ở đó:</p>
<ul>
  <li>Windows: <code>&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi</code>, tên là <strong>Windows Boot Manager</strong>.</li>
  <li>Fedora, Ubuntu…: <code>&#92;EFI&#92;fedora&#92;shimx64.efi</code>. Tệp <code>shim</code> nhỏ này có chữ ký được Secure Boot tin; nó gọi tiếp <strong>GRUB</strong>, thứ hiện ra menu chọn hệ điều hành.</li>
  <li>USB cài đặt: <code>&#92;EFI&#92;BOOT&#92;BOOTX64.EFI</code>. Đây là tên quy ước, để firmware lạ cũng biết đường tìm.</li>
</ul>
<p>Trên máy Linux, xem như sau. Tên máy và mã ổ trong các kết quả dưới đây đã được thay bằng tên hư cấu, còn lại là kết quả chạy thật trên Fedora 44.</p>
<pre><code class="language-bash">if [ -d /sys/firmware/efi ]; then echo "khoi dong kieu UEFI"; else echo "khoi dong kieu BIOS cu"; fi
cat /sys/firmware/efi/fw_platform_size</code></pre>
<div class="out">khoi dong kieu UEFI
64</div>
<p>Có thư mục <code>/sys/firmware/efi</code> nghĩa là máy đã khởi động kiểu UEFI. Số <code>64</code> là UEFI 64 bit. Không có thư mục này thì máy khởi động kiểu BIOS cũ (hoặc bạn đang ở trong container hay máy ảo dùng kiểu cũ).</p>
<pre><code class="language-bash">efibootmgr</code></pre>
<div class="out">BootCurrent: 0002
Timeout: 2 seconds
BootOrder: 0002
Boot0002* Fedora	HD(1,GPT,1111aaaa-…,0x800,0x12c000)/&#92;EFI&#92;fedora&#92;shimx64.efi</div>
<p>Đọc từng dòng: <code>BootCurrent</code> là mục vừa dùng để khởi động lần này, <code>BootOrder</code> là thứ tự sẽ thử, dấu <code>*</code> là mục đang bật, và phần cuối là đúng cái tệp <code>.efi</code> được chạy. Danh sách này nằm trong chip, không nằm trên ổ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>efibootmgr</code> xem thì vô hại, thêm cờ là sửa chip.</strong> Gõ trơ <code>efibootmgr</code> chỉ in danh sách. Nhưng <code>-o</code> đổi thứ tự, <code>-B</code> xoá mục, <code>-c</code> tạo mục mới, và chúng ghi thẳng vào bộ nhớ của bo mạch. Chép một dòng lệnh trên mạng có mấy cờ này rồi chạy với <code>sudo</code> là có thể khiến lần bật sau máy không tìm thấy hệ điều hành. Đang học thì chỉ dùng bản không cờ.</p></div>
<pre><code class="language-bash">lsblk -o NAME,FSTYPE,MOUNTPOINTS,PARTTYPENAME | grep -E 'NAME|/boot'
ls /boot | grep -E '^(vmlinuz|initramfs)-[0-9]+&#92;.[0-9]+&#92;.'</code></pre>
<div class="out">NAME        FSTYPE MOUNTPOINTS                     PARTTYPENAME
|-sda1      vfat   /boot/efi                       EFI System
|-sda2      ext4   /boot                           Linux filesystem
initramfs-6.19.10-300.fc44.x86_64.img
initramfs-7.1.3-201.fc44.x86_64.img
vmlinuz-6.19.10-300.fc44.x86_64
vmlinuz-7.1.3-201.fc44.x86_64</div>
<p>Hai phân vùng khác vai: <code>/boot/efi</code> là ESP (FAT, firmware đọc được), còn <code>/boot</code> chứa nhân <code>vmlinuz</code> và <code>initramfs</code>. Có hai phiên bản nhân vì khi cập nhật, Fedora giữ lại bản cũ. Nhân mới có lỗi thì chọn bản cũ trong menu GRUB là vào được máy.</p>
<h3>Secure Boot làm gì, và không làm gì</h3>
<p>Khi bật <strong>Secure Boot</strong>, firmware chỉ chạy tệp <code>.efi</code> có chữ ký mà nó tin. Nhờ vậy, mã độc khó chen vào <em>trước</em> hệ điều hành, nơi mà phần mềm diệt virus không nhìn tới.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Có</span><span class="v">Chặn bootloader và nhân lạ, không có chữ ký được tin</span></div>
  <div class="kv"><span class="k">Không</span><span class="v">Không mã hoá ổ đĩa. Việc đó là của BitLocker, FileVault, LUKS</span></div>
  <div class="kv"><span class="k">Không</span><span class="v">Không chặn phần mềm độc chạy sau khi đã vào hệ điều hành</span></div>
  <div class="kv"><span class="k">Không</span><span class="v">Không cấm Linux: nhiều bản phân phối lớn có <code>shim</code> đã ký nên vẫn chạy</span></div>
</div>
<h3>Chặng 3 và 4: nhân và initramfs</h3>
<p>Bootloader nạp hai tệp vào RAM rồi trao quyền: <code>vmlinuz</code> (nhân) và <code>initramfs</code>. Nó cũng đưa cho nhân một dòng tham số. Xem dòng đó:</p>
<pre><code class="language-bash">tr ' ' '&#92;n' &lt; /proc/cmdline | head -3</code></pre>
<div class="out">BOOT_IMAGE=(hd1,gpt2)/vmlinuz-7.1.3-201.fc44.x86_64
root=UUID=1111aaaa-…
ro</div>
<p><code>root=UUID=…</code> nói cho nhân biết phân vùng nào là gốc <code>/</code>. Nhưng ở đây có chuyện con gà và quả trứng: muốn đọc <code>/</code> phải có driver của ổ đĩa, mà driver lại là tệp nằm <strong>trong</strong> <code>/</code>. <strong>initramfs</strong> gỡ nút đó. Nó là một hệ thống tí hon nằm trọn trong RAM, mang sẵn driver cần thiết, biết cả cách hỏi mật khẩu ổ mã hoá. Mở được ổ thật rồi, nó nhường chỗ.</p>
<p>Bạn xem được đúng khoảnh khắc nhường chỗ đó trong nhật ký. Dòng dưới lọc nhật ký của <strong>lần khởi động này</strong> (<code>-b</code>), cột đầu là số giây kể từ lúc nhân chạy:</p>
<pre><code class="language-bash">journalctl -b -o short-monotonic --no-pager | grep -E ' kernel: (Linux version|efi: EFI|Freeing initrd|Run /init)|systemd&#92;[1&#92;]: (systemd [0-9]|Switching root|Reached target graphical)' | cut -c1-84</code></pre>
<div class="out">[    0.882003] may-linux kernel: Linux version 7.1.3-201.fc44.x86_64 (mockbuild@fa63
[    0.882150] may-linux kernel: efi: EFI v2.8 by …
[    0.893646] may-linux kernel: Freeing initrd memory: 149932K
[    0.894624] may-linux kernel: Run /init as init process
[    0.894659] may-linux systemd[1]: systemd 259.7-1.fc44 running in system mode (+P
[    3.479978] may-linux systemd[1]: Switching root.
[    4.371558] may-linux systemd[1]: systemd 259.7-1.fc44 running in system mode (+P
[   25.259077] may-linux systemd[1]: Reached target graphical.target - Graphical Int</div>
<p>Hãy để ý <code>systemd</code> xuất hiện <strong>hai lần</strong>. Lần đầu ở giây 0,89 là bản nằm trong initramfs. Giây 3,48 ghi <code>Switching root</code>: bỏ hệ thống tí hon, chuyển sang ổ thật. Giây 4,37 là <code>systemd</code> trên ổ thật, thứ sẽ sống tới lúc bạn tắt máy.</p>
<h3>Chặng 5: PID 1 bật mọi thứ còn lại</h3>
<p>Nhân chỉ tự tay chạy <strong>một</strong> chương trình, nên nó mang số 1. Mọi tiến trình khác là con cháu của nó. Trên Linux thường là <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Bài 11.1</a>), trên macOS là <code>launchd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-15-2-macos-cong-cu">Bài 15.2</a>). Windows chia việc này cho vài tiến trình; phần giữ các dịch vụ là <code>services.exe</code>.</p>
<p>Máy khởi động lâu thì lâu ở đâu? Đừng đoán, hãy hỏi:</p>
<pre><code class="language-bash">systemd-analyze
systemd-analyze critical-chain --no-pager | tail -n +4 | head -5</code></pre>
<div class="out">Startup finished in 12.368s (firmware) + 5.610s (loader) + 776ms (kernel) + 2.768s (initrd) + 21.713s (userspace) = 43.238s 
graphical.target reached after 21.713s in userspace.
graphical.target @21.713s
└─multi-user.target @21.713s
  └─docker.service @16.213s +5.498s
    └─network-online.target @16.210s
      └─NetworkManager-wait-online.service @13.215s +2.994s</div>
<p>Dòng đầu cộng đủ cả cuộc chạy tiếp sức: firmware 12,4 giây, bootloader 5,6 giây (gồm cả lúc menu GRUB đứng chờ bạn chọn, nếu có), nhân chưa tới 1 giây, initramfs 2,8 giây, còn lại 21,7 giây là dịch vụ. Vậy muốn nhanh hơn, tối ưu nhân là vô ích. Phần dưới chỉ ra chuỗi phải chờ nhau: Docker đứng đợi mạng, và cả máy đứng đợi Docker.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>systemd-analyze blame</code> không phải bảng "ai làm chậm khởi động".</strong> Trên cùng máy đó, <code>blame</code> xếp đầu bảng hai việc chạy tới 7 phút và gần 6 phút, trong khi cả máy khởi động xong trong 43 giây. Lý do: chúng là việc định kỳ, chạy <strong>sau</strong> khi máy đã lên, không ai phải đợi. Muốn biết thứ gì bắt máy phải chờ, đọc <code>critical-chain</code>.</p></div>
<pre><code class="language-bash">systemd-analyze blame --no-pager | grep -E 'plocate|fstrim|docker'</code></pre>
<div class="out">7min 11.150s plocate-updatedb.service
5min 54.385s fstrim.service
      5.498s docker.service
         9ms docker.socket</div>
<h3>Chặng 6: đăng nhập, terminal, shell</h3>
<p>Dịch vụ đăng nhập (màn hình đồ hoạ, hoặc <code>sshd</code> nếu bạn vào từ xa) kiểm tra bạn là ai rồi mở phiên. Trong phiên đó, terminal chạy shell, và shell in dấu nhắc. Từ shell, bạn lần ngược được cả dòng họ về tới PID 1:</p>
<pre><code class="language-bash">p=$$
while [ "$p" -gt 0 ]; do ps -o pid=,ppid=,comm= -p "$p"; p=$(ps -o ppid= -p "$p" | tr -d ' '); done</code></pre>
<div class="out">1027036 1027003 bash
1027003 1026696 sshd-session
1026696    1089 sshd-session
   1089       1 sshd
      1       0 systemd</div>
<p>Phiên này vào bằng SSH nên trên <code>bash</code> là <code>sshd</code>. Gõ ngay trên máy có màn hình, bạn sẽ thấy tên ứng dụng terminal ở giữa. Dòng cuối luôn là PID 1, cha của nó là <code>0</code>: chính là nhân. Terminal và shell khác nhau thế nào, xem lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-0-2-kernel-shell-terminal">Bài 0.2</a>.</p>
<h3>Ba hệ điều hành, đặt cạnh nhau</h3>
<table><thead><tr><th>Chặng</th><th>Linux (PC)</th><th>Windows</th><th>macOS (chip Apple)</th></tr></thead><tbody>
<tr><td>Firmware</td><td>BIOS hoặc UEFI</td><td>thường là UEFI</td><td>Boot ROM trong chip, không có menu BIOS</td></tr>
<tr><td>Bootloader</td><td>shim → GRUB, hoặc systemd-boot</td><td>Windows Boot Manager → winload</td><td>LLB → iBoot</td></tr>
<tr><td>Nhân</td><td>Linux (<code>vmlinuz</code>)</td><td><code>ntoskrnl.exe</code></td><td>XNU</td></tr>
<tr><td>PID 1 hoặc tương đương</td><td><code>systemd</code></td><td><code>wininit.exe</code>, <code>services.exe</code></td><td><code>launchd</code></td></tr>
<tr><td>Mở menu khởi động</td><td>phím của hãng máy: F2, F12, Del…</td><td>như bên trái, hoặc Settings → Recovery</td><td>tắt máy, rồi giữ nút nguồn</td></tr>
<tr><td>Shell thường gặp</td><td>bash</td><td>PowerShell</td><td>zsh</td></tr>
</tbody></table>
<p><strong>Máy Mac chip Apple không có BIOS để vào.</strong> Mã đầu tiên nằm chết trong con chip, không sửa được; nó kiểm chữ ký tầng kế tiếp, tầng đó lại kiểm tầng sau. Muốn chọn ổ khởi động, bạn tắt máy rồi giữ nút nguồn tới khi hiện tuỳ chọn khởi động. Vì vậy một USB cài Ubuntu dành cho PC cắm vào Mac chip Apple sẽ không khởi động được. Muốn dùng Linux ở đó thì chạy trong máy ảo (<a href="/courses/linux-bash/learn?lessonSlug=lnx-15-7-may-that-may-ao-container">Bài 15.7</a>).</p>
<p>Tự xem trên Mac, vẫn chỉ đọc:</p>
<pre><code class="language-bash">system_profiler SPSoftwareDataType | grep -E 'System Version|Kernel Version|Boot Volume|Boot Mode|System Integrity'
system_profiler SPiBridgeDataType | grep -E 'Secure Boot|Signed System Volume'</code></pre>
<div class="out">      System Version: macOS 27.2.1 (26B131)
      Kernel Version: Darwin 27.2.0
      Boot Volume: Macintosh HD
      Boot Mode: Normal
      System Integrity Protection: Enabled
        Secure Boot: Full Security
        Signed System Volume: Enabled</div>
<pre><code class="language-bash">ps -p 1 -o pid,ppid,comm
diskutil info / | grep -E 'Volume Name|File System Personality|Sealed'
last reboot | head -2</code></pre>
<div class="out">  PID  PPID COMM
    1     0 /sbin/launchd
   Volume Name:               Macintosh HD
   File System Personality:   APFS
   Sealed:                    Yes
reboot time                                Mon Dec 21 03:41
reboot time                                Mon Dec 21 00:26</div>
<p><code>Sealed: Yes</code> nghĩa là phần hệ thống được niêm phong bằng chữ ký, sửa một byte là lộ. <code>PID 1</code> là <code>launchd</code>, cha là <code>0</code>, y như Linux.</p>
<p>Trên Windows 11 (chạy thật, PowerShell 5.1), <code>True</code> là Secure Boot đang bật. Ba tiến trình dưới là phần tương đương của PID 1; Windows không có một “PID 1” duy nhất:</p>
<pre><code class="language-powershell">Confirm-SecureBootUEFI      # cần PowerShell quyền quản trị; True là đang bật Secure Boot
Get-Process -Name wininit, services, winlogon | Select-Object Name, Id</code></pre>
<div class="out">True

Name       Id
----       --
services 1352
wininit  1224
winlogon 1328</div>
<p>Không có quyền quản trị thì mở <code>msinfo32</code>, đọc hai dòng <code>BIOS Mode</code> và <code>Secure Boot State</code>.</p>
<h3>Vì sao một chiếc USB cứu được máy hỏng</h3>
<p>Giờ bạn tự giải thích được. Windows trong máy hỏng, tức là chặng 2 trở đi trên <strong>ổ trong máy</strong> hỏng. Firmware nằm ở chip nên vẫn sống. Bạn bảo nó khởi động từ USB; nó tìm <code>&#92;EFI&#92;BOOT&#92;BOOTX64.EFI</code> trên USB và chạy. Từ đó, bootloader, nhân, initramfs, chương trình đều lấy từ USB. Ổ trong máy lúc này chỉ là một cái kho để đọc.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">USB</span><span class="lz-v">bootloader riêng, nhân riêng, chương trình riêng: đủ để chạy một mình</span></div>
  <div class="lz-layer"><span class="lz-k">Firmware trên bo mạch</span><span class="lz-v">vẫn khoẻ, chỉ cần được bảo "khởi động từ USB"</span></div>
  <div class="lz-layer"><span class="lz-k">Ổ trong máy (Windows hỏng)</span><span class="lz-v">không được chạy, chỉ được đọc như ổ dữ liệu</span></div>
</div>
<p>USB không phải phép màu. Nó không giúp được khi:</p>
<ul>
  <li><strong>Phần cứng hỏng</strong>: RAM, bo mạch, nguồn. Firmware còn không chạy xong thì USB cũng không.</li>
  <li><strong>Ổ bị mã hoá</strong> bằng BitLocker hay LUKS mà bạn không có khoá: hệ thống trên USB vẫn chạy, nhưng dữ liệu trong ổ là chuỗi vô nghĩa.</li>
  <li><strong>Secure Boot đang bật</strong> mà USB không có chữ ký được tin: firmware từ chối chạy.</li>
</ul>
<div class="callout danger">
<p><strong>BitLocker có thể hỏi khoá khôi phục 48 chữ số.</strong> BitLocker cất chìa trong TPM và chỉ tự mở khi quá trình khởi động giống như cũ. Theo tài liệu Microsoft, các việc như nâng cấp firmware, đổi trình quản lý khởi động, tắt hay xoá TPM, đổi bo mạch đều có thể làm máy dừng ở màn hình hỏi khoá. <strong>Trước khi đụng vào bất cứ thứ gì ở firmware, hãy tìm và cất khoá khôi phục ở một nơi ngoài chiếc máy đó</strong> (tài khoản Microsoft của bạn, bản in, hoặc bộ phận IT). Không có khoá, dữ liệu coi như mất.</p>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở ổ Windows từ USB Linux khi Windows chưa tắt hẳn.</strong> Windows có tính năng Fast Startup: bấm "Shut down" thật ra là cất nhân xuống đĩa để lần sau bật nhanh. Ổ lúc đó đang ở giữa chừng, ghi vào từ Linux có thể làm hỏng tệp. Khi cứu dữ liệu, chỉ gắn ổ ở chế độ chỉ đọc rồi chép ra. Đây cũng là lý do khi Windows trục trặc lạ, "Restart" hay có tác dụng hơn "Shut down": Restart mới khởi động lại nhân từ đầu.</p></div>
<h3>Máy kẹt ở chặng nào? Đọc triệu chứng</h3>
<table><thead><tr><th>Bạn thấy</th><th>Kẹt ở chặng</th><th>Nghĩ tới</th></tr></thead><tbody>
<tr><td>Không đèn, không quạt</td><td>trước firmware</td><td>nguồn, pin, dây sạc</td></tr>
<tr><td>Có quạt, có tiếng bíp, màn hình đen, không logo</td><td>firmware</td><td>RAM, màn hình, bo mạch</td></tr>
<tr><td>Có logo hãng, rồi "No bootable device"</td><td>firmware → bootloader</td><td>ổ lỏng hoặc hỏng, thứ tự khởi động, mất ESP</td></tr>
<tr><td>Hiện <code>grub&gt;</code> hoặc <code>grub rescue&gt;</code></td><td>bootloader</td><td>GRUB không tìm thấy cấu hình hay phân vùng</td></tr>
<tr><td>Vào "emergency mode", hoặc <code>dracut:/#</code>, <code>(initramfs)</code></td><td>initramfs</td><td>không tìm thấy hay không mở được ổ gốc</td></tr>
<tr><td>Đăng nhập được nhưng dịch vụ chết</td><td>PID 1</td><td><code>systemctl --failed</code>, <code>journalctl -b -p err</code></td></tr>
<tr><td>Màn hình xanh hỏi 48 chữ số</td><td>bootloader của Windows</td><td>BitLocker cần khoá khôi phục</td></tr>
</tbody></table>
<p>Khi nhờ ai đó, hay nhờ AI, giúp máy không lên, câu hữu ích nhất bạn có thể nói là "nó đi tới chặng nào". Chụp màn hình lúc kẹt, kèm việc bạn vừa làm trước đó. AI không nhìn thấy máy bạn; nếu nó bảo bạn tắt Secure Boot hay "reset TPM" ngay ở câu đầu, hãy dừng lại hỏi vì sao và chuyện gì xảy ra với BitLocker.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Máy chủ có một máy tính con riêng để điều khiển từ xa khi hệ điều hành chết (thường gọi là BMC, iDRAC, iLO). Nhờ nó, người ở xa vẫn xem được màn hình firmware.</li>
  <li>Với VPS thuê, chức năng tương đương là "console" hay "rescue mode" trên trang quản lý: nó khởi động máy bạn bằng một hệ thống khác, đúng ý tưởng chiếc USB.</li>
  <li>Sau khi cập nhật nhân, người ta hẹn giờ khởi động lại và giữ nhân cũ để quay về, thay vì tin rằng nhân mới chắc chắn chạy.</li>
  <li>Khoá khôi phục BitLocker được lưu tập trung, không nằm trong đầu từng người.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Kể chuyện xảy ra từ lúc bấm nút nguồn tới lúc thấy dấu nhắc."<br><em>Mẫu:</em> "Firmware chạy trước, tìm bootloader trên phân vùng EFI. Bootloader nạp nhân và initramfs. initramfs mở ổ gốc rồi nhường cho PID 1. PID 1 bật dịch vụ, trong đó có đăng nhập, và phiên đăng nhập chạy shell."<br><em>Đào sâu:</em> "Vì sao cần initramfs?"</li>
  <li><strong>Trung bình:</strong> "Một máy chủ khởi động mất 3 phút. Em tìm nguyên nhân thế nào?"<br><em>Mẫu:</em> "Em chạy <code>systemd-analyze</code> để biết phần nào chiếm thời gian. Nếu là userspace, em xem <code>critical-chain</code>, vì <code>blame</code> lẫn cả việc không ai phải đợi."<br><em>Đào sâu:</em> "Nếu phần firmware chiếm 2 phút thì sao?"</li>
  <li><strong>Khó:</strong> "Sau khi cập nhật, máy chủ rơi vào emergency mode. Em làm gì?"<br><em>Mẫu:</em> "Nhân và initramfs đã chạy, nên em nghi ổ gốc hoặc một dòng <code>/etc/fstab</code>. Em đọc <code>journalctl -b -p err</code>, thử nhân cũ trong GRUB, rồi mới sửa."<br><em>Đào sâu:</em> "Làm sao kiểm <code>/etc/fstab</code> trước khi khởi động lại?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th><th>Ở đâu</th></tr></thead><tbody>
<tr><td>Biết máy khởi động UEFI hay BIOS</td><td><code>ls -d /sys/firmware/efi</code></td><td>Linux</td></tr>
<tr><td>Xem danh sách mục khởi động</td><td><code>efibootmgr</code> (không thêm cờ)</td><td>Linux dùng UEFI</td></tr>
<tr><td>Xem lỗi của lần khởi động này</td><td><code>journalctl -b -p err</code></td><td>Linux</td></tr>
<tr><td>Xem lỗi của lần khởi động trước</td><td><code>journalctl -b -1 -p err</code></td><td>Linux, nếu nhật ký được lưu lại</td></tr>
<tr><td>Biết khởi động lâu ở đâu</td><td><code>systemd-analyze</code>, rồi <code>systemd-analyze critical-chain</code></td><td>Linux</td></tr>
<tr><td>Xem máy bật từ lúc nào</td><td><code>uptime</code>; trên Mac thêm <code>last reboot</code></td><td>cả hai</td></tr>
<tr><td>Xem mức bảo mật khởi động</td><td><code>system_profiler SPiBridgeDataType</code></td><td>macOS</td></tr>
<tr><td>Xem BIOS Mode, Secure Boot</td><td><code>msinfo32</code></td><td>Windows</td></tr>
</tbody></table>
<p>Thêm về đọc nhật ký ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Bài 10.3</a>. Muốn đọc tài liệu gốc ngay trong máy Linux:</p>
<pre><code class="language-bash">man systemd-analyze
man efibootmgr
man bootup</code></pre>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Chỉ dùng lệnh đọc. Không vào màn hình firmware, không thêm <code>sudo</code>.</p>
<div class="callout ok">
<p><strong>Phần 1: vẽ lại chuỗi của chính máy bạn.</strong> Lấy giấy, viết sáu chặng. Với mỗi chặng, điền tên thật trên máy bạn, dùng lệnh trong bài để tìm. Mac: <code>system_profiler SPSoftwareDataType</code>, <code>ps -p 1 -o comm</code>. Linux: <code>efibootmgr</code>, <code>cat /proc/cmdline</code>, <code>ps -p 1 -o comm</code>.</p>
<p><strong>Phần 2: máy bật từ khi nào?</strong> Trên Mac, chạy đoạn dưới. Trên Linux dùng <code>uptime -s</code>.</p>
</div>
<pre><code class="language-bash">echo "bat may tu: $(sysctl -n kern.boottime | sed 's/.*} //')"
uptime | sed 's/,.*//; s/^.*up/up/'</code></pre>
<div class="out">bat may tu: Mon Dec 21 03:41:58 2026
up 7 days</div>
<div class="callout ok">
<p><strong>Phần 3: đoán chặng.</strong> Che cột giữa của bảng triệu chứng, đọc cột trái và tự nói kẹt ở chặng nào. Đúng từ năm dòng trở lên là đạt.</p>
<p><strong>Phần 4: an toàn.</strong> Nếu bạn dùng Windows có mã hoá ổ, hãy tìm xem khoá khôi phục đang được lưu ở đâu. Chỉ tìm và ghi nhớ chỗ lưu, đừng dán khoá vào chat hay ảnh chụp màn hình.</p>
</div>
<p><strong>Tự kiểm:</strong> bạn đạt khi kể được sáu chặng không nhìn bài, và với câu "cài lại Windows có mất BIOS không", bạn trả lời được cả <em>vì sao</em>.</p>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ngay bên dưới phần thuật ngữ.</p>
<ol>
  <li>Bạn xoá sạch ổ rồi cài lại Windows. Chương trình BIOS/UEFI ra sao?<br>A. Nó được cài lại cùng với Windows, từ chính USB cài đặt đó<br>B. Nó mất, nên phải mang máy ra hãng<br>C. Không sao: nó nằm trong chip trên bo mạch<br>D. Nó lùi về kiểu BIOS cũ cho tới khi Windows Update đưa UEFI trở lại</li>
  <li>Vì sao Linux cần initramfs trước khi dùng được ổ thật?<br>A. Vì driver để đọc ổ gốc lại nằm trên chính ổ đó<br>B. Vì UEFI chỉ chạy được chương trình nhỏ hơn 512 byte<br>C. Vì phải có shell chạy trước thì mới được gắn bất kỳ phân vùng nào<br>D. Vì nó giữ một bản sao tệp của bạn phòng khi ổ hỏng</li>
  <li><code>systemd-analyze blame</code> xếp đầu một việc chạy 7 phút, mà máy sẵn sàng sau 43 giây. Vì sao?<br>A. Đồng hồ của máy sai lúc khởi động nên không so được các con số<br>B. Không ai đợi việc đó; nó chạy sau khi máy đã lên<br>C. 7 phút đó nằm ở firmware, phần không được tính vào tổng<br>D. Việc đó bị systemd dừng sau 43 giây đầu</li>
  <li>Windows không lên nữa. USB Linux khởi động tốt trên cùng máy đó. Điều này cho biết gì?<br>A. Tệp Windows chắc chắn còn nguyên, chỉ cần khởi động lại<br>B. BitLocker đang tắt, vì máy mã hoá từ chối mọi USB<br>C. Bootloader của Windows đã được chép sang USB và đang chạy từ đó<br>D. Firmware, CPU, bộ nhớ còn chạy được; nghi ổ trong máy hoặc chính Windows</li>
  <li>Bạn cần cập nhật firmware cho laptop Windows đang bật BitLocker. Việc đầu tiên là gì?<br>A. Tắt Secure Boot để firmware mới được phép chạy<br>B. Bảo đảm khoá khôi phục đã được cất ở nơi ngoài chiếc laptop đó<br>C. Xoá TPM để có chỗ cho khoá mới<br>D. Xoá các mục khởi động bằng <code>efibootmgr -B</code> rồi để Windows thêm lại</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Firmware</span><span class="v">phần mềm nằm trong chip của bo mạch, chạy đầu tiên khi có điện</span></div>
  <div class="kv"><span class="k">UEFI / BIOS</span><span class="v">hai kiểu firmware của PC; UEFI là kiểu mới, đọc được tệp trên phân vùng FAT</span></div>
  <div class="kv"><span class="k">ESP</span><span class="v">phân vùng nhỏ định dạng FAT chứa các bootloader <code>.efi</code></span></div>
  <div class="kv"><span class="k">Bootloader</span><span class="v">chương trình nhỏ nạp nhân vào RAM (GRUB, Windows Boot Manager, iBoot)</span></div>
  <div class="kv"><span class="k">Secure Boot</span><span class="v">firmware chỉ chạy tệp có chữ ký được tin</span></div>
  <div class="kv"><span class="k">TPM</span><span class="v">chip hoặc phần của chip giữ chìa khoá, gắn với tình trạng khởi động</span></div>
  <div class="kv"><span class="k">initramfs</span><span class="v">hệ thống tí hon trong RAM, tìm và mở ổ gốc</span></div>
  <div class="kv"><span class="k">PID 1</span><span class="v">tiến trình đầu tiên nhân chạy, tổ tiên của mọi tiến trình khác</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Ổ đĩa và chip firmware là hai chỗ khác nhau. Thứ bị xoá là phân vùng EFI trên ổ, và trình cài đặt sẽ tạo lại nó.</li>
  <li><strong>A.</strong> Đây là chuyện con gà quả trứng. Hệ thống tí hon trong RAM mang sẵn driver, mở ổ gốc rồi nhường chỗ. Giới hạn 512 byte là của BIOS cũ, không phải UEFI.</li>
  <li><strong>B.</strong> blame liệt kê mỗi unit chạy bao lâu, không nói ai bắt người khác phải đợi. <code>critical-chain</code> mới trả lời câu đó. Thời gian firmware có được tính: nó là số đầu tiên trong tổng.</li>
  <li><strong>D.</strong> USB tự mang bootloader, nhân và chương trình, nên nó thử mọi thứ trừ ổ trong máy và nội dung ổ đó. Ổ mã hoá không ngăn USB khởi động; chỉ là không có khoá thì không đọc được ổ.</li>
  <li><strong>B.</strong> Nâng cấp firmware nằm trong danh sách của Microsoft về việc có thể khiến BitLocker hỏi khoá. Xoá TPM cũng nằm trong danh sách đó, nên nó gây ra đúng vấn đề bạn muốn tránh.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Khởi động là chạy tiếp sức: firmware → bootloader → nhân → initramfs → PID 1 → đăng nhập → shell.</li>
  <li>Firmware ở trong chip bo mạch, nên cài lại hệ điều hành không làm mất nó. Phân vùng EFI và bootloader thì ở trên ổ.</li>
  <li>USB có đủ bootloader, nhân và chương trình riêng, nên chạy được khi Windows trong máy hỏng, miễn là phần cứng còn tốt.</li>
  <li>Đừng đổi cài đặt firmware khi chưa hiểu, và luôn cất khoá khôi phục BitLocker ở ngoài máy trước.</li>
  <li>Khởi động chậm: đọc <code>systemd-analyze</code> rồi <code>critical-chain</code>, đừng tin riêng <code>blame</code>.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-7-may-that-may-ao-container">15.7: máy thật, máy ảo, container và WSL2</a>.</p>
<a class="link-card" href="https://support.apple.com/guide/security/boot-process-secac71d5623/web" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: quá trình khởi động của Mac chip Apple</span><span class="lc-sub">Boot ROM, LLB, iBoot và chuỗi kiểm chữ ký, từ chính Apple</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft: khi nào BitLocker hỏi khoá khôi phục</span><span class="lc-sub">danh sách tình huống và nơi lưu khoá</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man7/bootup.7.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">bootup(7): systemd khởi động hệ thống thế nào</span><span class="lc-sub">sơ đồ đầy đủ các chặng, cả phần trong initramfs</span></span>
</a>
</div>
`,
};
