export default {
  title: "15.7 — Real machine, virtual machine, container, WSL2: whose kernel is this?|||15.7 — Máy thật, máy ảo, container, WSL2: nhân ở đây là của ai?",
  slug: "lnx-15-7-may-that-may-ao-container",
  type: 'LESSON',
  isFreePreview: true,
  description: "Ring 0 và Ring 3, hypervisor, máy ảo, container dùng chung nhân, WSL2; vì sao Docker trên Mac cần máy ảo, và lệnh để biết mình đang ở đâu.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 15 · Lesson 15.7 · Where am I?</span>
<h2>Real machines, virtual machines, containers and WSL2</h2>
<p class="lead">You type <code>uname</code> and it answers "Linux". But where is that Linux? It could be a real machine, a rented virtual machine, a container, or a corner inside Windows. From the prompt all four look the same, and they differ exactly when it matters: when something breaks, when data vanishes, when safety is at stake. This lesson finds the one question that tells them apart: <strong>whose kernel is this?</strong></p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Explain the border between the kernel and ordinary programs, and why the CPU guards it.</li>
  <li>Say in one sentence how a virtual machine differs from a container.</li>
  <li>Understand why Docker on Mac and Windows still needs a virtual machine.</li>
  <li>Type a few read-only commands and know which environment you are standing in.</li>
  <li>Choose the right one for studying, for work, and for trying unknown software.</li>
</ul>
</div>
<h3>Start with the CPU: two privilege levels</h3>
<p>Hundreds of programs run on your machine at the same time. What stops a game from reading the passwords in your browser's memory? Not kindness. The CPU has built-in <strong>privilege levels</strong>. On Intel and AMD machines they are called rings:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ring 3 · ordinary programs</span><span class="lz-v">the shell, the browser, Node, Docker, even commands run with <code>sudo</code></span></div>
  <div class="lz-layer"><span class="lz-k">— the door: system call —</span><span class="lz-v">to open a file, use the network or create a process, you ask here</span></div>
  <div class="lz-layer"><span class="lz-k">Ring 0 · the kernel</span><span class="lz-v">Linux, XNU, the Windows kernel and drivers: can touch hardware and all memory</span></div>
</div>
<p>If a program in Ring 3 tries to touch hardware directly, the CPU blocks it, and the kernel usually ends that program. To do anything useful it must <strong>ask the kernel to do it</strong>. That request is a <em>system call</em>, taken apart in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Lesson 14.1</a>. ARM chips (recent Macs, phones) call these levels EL0, EL1 and EL2; the idea is the same.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "running with <code>sudo</code> means running in Ring 0".</strong> It does not. <code>root</code> is still an ordinary program in Ring 3. The difference is that when <code>root</code> asks, the kernel almost always says yes. User permissions are decided by the <strong>kernel</strong>; ring levels are decided by the <strong>CPU</strong>. Two separate things.</p></div>
<p>Does going through that door cost anything? Measure it. The two commands below both copy 2,000,000 bytes. The first asks the kernel one byte at a time, the second asks twice, one million bytes each time:</p>
<pre><code class="language-bash">time dd if=/dev/zero of=/dev/null bs=1 count=2000000
time dd if=/dev/zero of=/dev/null bs=1000000 count=2</code></pre>
<div class="out">2000000+0 records in
2000000+0 records out
2000000 bytes transferred in 2.883788 secs (693532 bytes/sec)

real	0m2.889s
user	0m0.355s
sys	0m2.524s
2+0 records in
2+0 records out
2000000 bytes transferred in 0.000180 secs (11111111111 bytes/sec)

real	0m0.003s
user	0m0.001s
sys	0m0.002s</div>
<p>The same amount of data, but almost 2.9 seconds against 0.003. Look at the <code>sys</code> line: nearly all the time is spent <strong>inside the kernel</strong>, because the first command goes through the door about four million times (one read and one write per byte). Your numbers will differ; the gap will not. Keep this picture of a door, because the rest of the lesson is only one question: <em>which kernel is behind the door?</em></p>
<h3>Four places, one question: whose kernel?</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🖥️</span><div class="lz-nbody"><div class="lz-ntitle">Real machine</div><div class="lz-nsub">The system's kernel runs directly on the hardware. Nobody stands in between.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Virtual machine (VM)</div><div class="lz-nsub">Has <strong>its own kernel</strong>, running on pretend hardware built by a hypervisor.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧊</span><div class="lz-nbody"><div class="lz-ntitle">Container</div><div class="lz-nsub"><strong>No kernel of its own.</strong> It is a process of the host, with its view restricted and its share limited.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🪟</span><div class="lz-nbody"><div class="lz-ntitle">WSL2</div><div class="lz-nsub">A light virtual machine managed by Windows, with a real Linux kernel inside.</div></div></div>
</div>
<p>One sentence to remember: <strong>a virtual machine imitates a computer; a container pretends to be one.</strong></p>
<h3>Virtual machines: one more layer below the kernel</h3>
<p>A kernel believes it owns everything, so how can two kernels share one machine? Something has to stand <strong>lower</strong> than the kernel: a <strong>hypervisor</strong>. Today's CPUs have special support for it (Intel VT-x, AMD-V, and level EL2 on ARM). Thanks to that, the guest kernel runs almost normally, and the hypervisor steps in only when it reaches for real hardware.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Hypervisor directly on the hardware</span><span class="v">used in data centres: VMware ESXi, Hyper-V, Xen</span></div>
  <div class="kv"><span class="k">Hypervisor inside the Linux kernel</span><span class="v">KVM, used by many VPS providers</span></div>
  <div class="kv"><span class="k">Hypervisor with an app on a personal computer</span><span class="v">VirtualBox, UTM, Parallels</span></div>
  <div class="kv"><span class="k">A virtual machine has</span><span class="v">its own kernel, its own virtual disk, its own network address, its own startup</span></div>
</div>
<p>The VPS you rent is almost always such a virtual machine. "Restart the VPS" restarts the virtual machine; the real one underneath keeps running and serving other people. A virtual machine also goes through firmware, bootloader and kernel as in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-6-tu-nut-nguon-toi-dau-nhac">Lesson 15.6</a>, only the firmware is a pretend one.</p>
<h3>Containers: there is no machine at all</h3>
<p>A container sounds like a "light virtual machine", but it is not. It is <strong>an ordinary process</strong> of the host, treated specially by the kernel in two ways:</p>
<ul>
  <li><strong>Namespaces</strong> decide what it can <em>see</em>: its own process list, its own network, its own folder tree.</li>
  <li><strong>cgroups</strong> decide how much it can <em>use</em>: memory, CPU, number of processes.</li>
</ul>
<p>Do not take my word for it, look. On a Linux machine with a few containers running, stand on the <strong>host</strong> (not inside any container) and look for processes called <code>systemd</code>:</p>
<pre><code class="language-bash">ps -C systemd -o pid,ppid,user,cgroup --no-headers | grep -E '^ +1 |docker' | cut -c1-61</code></pre>
<div class="out">      1       0 root     0::/init.scope
  13495   13326 root     0::/system.slice/docker-308b8f0465c3
  13510   13316 root     0::/system.slice/docker-99715a87fe24
  13513   13312 root     0::/system.slice/docker-c58e9a7807f3</div>
<p>There are four. Number 1 belongs to the host. The other three live in three containers, yet the host's <code>ps</code> sees them like any other process, with only the cgroup label naming the container. With a virtual machine this is impossible: the host sees <em>one</em> process, "the virtual machine", and nothing inside it.</p>
<p>So what number does that process think it has inside the container? Ask the kernel:</p>
<pre><code class="language-bash">p=$(ps -C systemd -o pid,cgroup --no-headers | awk '/docker/ {print $1; exit}')
grep NSpid "/proc/$p/status"</code></pre>
<div class="out">NSpid:	13495	1</div>
<p>Two numbers for <strong>the same process</strong>: <code>13495</code> seen from the host, <code>1</code> seen from inside the container. That is all the magic of a container. For image layers and the life cycle, see <a href="/courses/docker/learn?lessonSlug=dk-1-1-container-la-gi">Docker 1.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I use the Ubuntu image, so the kernel is Ubuntu's".</strong> An image carries only <em>files</em>: libraries, <code>apt</code>, <code>/etc/os-release</code>. The kernel is always the host's. So <code>uname -r</code> inside an <code>ubuntu</code> container and inside an <code>alpine</code> container prints the same version. In practice: if software needs a newer kernel, changing the image is useless; the host's kernel has to be upgraded.</p></div>
<p>Check it yourself when you have Docker:</p>
<pre><code class="language-bash">docker run --rm alpine uname -r      # the kernel the container is using
docker run --rm alpine cat /etc/os-release      # yet the "distribution" comes from the image</code></pre>
<h3>Why Docker on Mac and Windows still needs a virtual machine</h3>
<p>Put two pieces together: a Linux container shares the host's kernel, and that kernel <strong>has to be Linux</strong>. A Mac has the XNU kernel, Windows has the Windows kernel. There is no Linux kernel to share, so Docker Desktop quietly starts a small Linux virtual machine and runs every container inside it.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">You type <code>docker run</code> on a Mac</span><span class="lz-d">the <code>docker</code> command is a macOS program</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Linux virtual machine</span><span class="lz-d">started by Docker Desktop, has a Linux kernel</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Container</span><span class="lz-d">runs in the virtual machine and shares its kernel</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Result</span><span class="lz-d">travels back to your terminal</span></div>
</div>
<p>Knowing this, several odd things make sense: why Docker Desktop reserves part of your memory, why folders shared from the Mac into a container are slower than on Linux, and why <code>localhost</code> is not always what you expect. There is a lesson about exactly this: <a href="/courses/docker/learn?lessonSlug=dk-13-4-mac-windows">Docker 13.4</a>. On a real Linux machine step 2 does not exist.</p>
<h3>WSL2: real Linux, living inside Windows</h3>
<p><strong>WSL2</strong> (Windows Subsystem for Linux 2) is a light virtual machine that Windows starts by itself when you open it. Inside is a real Linux kernel built by Microsoft. Install Ubuntu and Debian together and both use <strong>the same kernel</strong> in the same virtual machine.</p>
<ul>
  <li>Like real Linux: <code>apt</code>, bash and most command-line tools work properly.</li>
  <li>Different: Windows decides when the virtual machine stops; the network goes through Windows; and files under <code>/mnt/c</code> are much slower than files under <code>~</code>: <code>git status</code> over 3000 files takes 1.2 seconds instead of 0.01, measured in <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">Lesson 20.6</a>.</li>
  <li><strong>Git Bash is not Linux.</strong> It is bash and some tools compiled for Windows, with no Linux kernel anywhere.</li>
</ul>
<p>How to install it and the usual errors are in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>. To see what a Windows machine has:</p>
<pre><code class="language-powershell">wsl --list --verbose     # installed Linux distributions, running or stopped, WSL 1 or 2
wsl --status             # the default one when you type plain &#96;wsl&#96;</code></pre>
<div class="out">  NAME            STATE           VERSION
* Ubuntu-26.04    Running         2
Default Distribution: Ubuntu-26.04
Default Version: 2</div>
<p>This machine has one Ubuntu, running, on WSL 2. The <code>*</code> marks the default one.</p>
<h3>Where am I? Commands that tell you</h3>
<p>On Linux the quickest question is <code>systemd-detect-virt</code>. This is the answer on a <strong>real</strong> Fedora machine:</p>
<pre><code class="language-bash">systemd-detect-virt; echo "ma thoat: $?"
grep -c -w hypervisor /proc/cpuinfo
lscpu | grep Virtualization
ls /dev/kvm</code></pre>
<div class="out">none
ma thoat: 1
0
Virtualization:                          VT-x
/dev/kvm</div>
<p>Four clues that agree:</p>
<ul>
  <li><code>none</code>, exit code <code>1</code>: it found no virtualisation. A non-zero code is <strong>not an error</strong> here, it means "no".</li>
  <li><code>0</code>: no CPU carries the <code>hypervisor</code> flag. In an x86 virtual machine this flag is usually present.</li>
  <li><code>VT-x</code> and <code>/dev/kvm</code>: this machine is <em>able to host</em> other virtual machines.</li>
</ul>
<p>In other environments the command prints the name of what it recognises:</p>
<table><thead><tr><th><code>systemd-detect-virt</code> prints</th><th>You are in</th><th>Whose kernel</th></tr></thead><tbody>
<tr><td><code>none</code></td><td>a real machine (as far as it can see)</td><td>the machine's own</td></tr>
<tr><td><code>kvm</code>, <code>qemu</code></td><td>a virtual machine, common on a VPS</td><td>the virtual machine's</td></tr>
<tr><td><code>microsoft</code></td><td>a Hyper-V virtual machine</td><td>the virtual machine's</td></tr>
<tr><td><code>vmware</code>, <code>oracle</code></td><td>a VMware or VirtualBox machine</td><td>the virtual machine's</td></tr>
<tr><td><code>docker</code>, <code>podman</code></td><td>a container</td><td>the host's</td></tr>
<tr><td><code>wsl</code></td><td>WSL</td><td>the WSL virtual machine's</td></tr>
</tbody></table>
<p>One easily confused point: the manual of this command files <code>wsl</code> under containers "for practical purposes", because several Linux distributions share one kernel. WSL2 itself runs in a virtual machine. The two statements agree: a virtual machine outside, distributions sharing it inside. You can hear both answers from one Ubuntu in WSL2 (<code>o-dau.sh</code> is the script at the end of this lesson):</p>
<pre><code class="language-bash">uname -r                        # whose kernel is this?
systemd-detect-virt             # the general answer
systemd-detect-virt --vm        # ask only about virtual machines
bash o-dau.sh</code></pre>
<div class="out">6.18.58.1-microsoft-standard-WSL2
wsl
microsoft
nhan: Linux 6.18.58.1-microsoft-standard-WSL2
dang o: WSL</div>
<p>The general question gives <code>wsl</code>; asking only about virtual machines gives <code>microsoft</code>, the Hyper-V outside.</p>
<p>Container images are often too small to include <code>systemd-detect-virt</code>. Then read the files in <code>/proc</code>:</p>
<pre><code class="language-bash">cat /proc/sys/kernel/osrelease
cat /proc/self/cgroup</code></pre>
<div class="out">7.1.3-201.fc44.x86_64
0::/user.slice/user-1000.slice/session-4955.scope</div>
<ul>
  <li>A kernel version containing <code>microsoft</code> is WSL; <code>linuxkit</code> usually means Docker Desktop's virtual machine.</li>
  <li>A cgroup like <code>user.slice/…/session-….scope</code> is an ordinary login session. If it names <code>docker-…</code>, you are looking at a container's process.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>/proc/self/cgroup</code> to conclude "I am not in a container".</strong> With cgroup v2, from <strong>inside</strong> a container you often see only <code>0::/</code>, with no <code>docker</code> anywhere. Many old snippets online search for <code>docker</code> there and answer wrongly. Also check the file <code>/.dockerenv</code> (Docker) or <code>/run/.containerenv</code> (Podman), as the script below does.</p></div>
<p>On a Mac, the same question:</p>
<pre><code class="language-bash">uname -sm
sysctl kern.hv_vmm_present kern.hv_support</code></pre>
<div class="out">Darwin arm64
kern.hv_vmm_present: 0
kern.hv_support: 1</div>
<p><code>hv_vmm_present: 0</code> means this macOS does not run in a virtual machine; <code>hv_support: 1</code> means the machine is able to run virtual machines.</p>
<p>And on Windows? One answer there is easy to misread. This is a <strong>real</strong> Windows 11 laptop:</p>
<pre><code class="language-powershell">(Get-CimInstance Win32_ComputerSystem).HypervisorPresent</code></pre>
<div class="out">True</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>HypervisorPresent: True</code> does not mean “this Windows is inside a virtual machine”.</strong> When features built on virtualisation are on (WSL2, Hyper-V, or Windows' own kernel protection), Windows itself runs <strong>on top of</strong> its hypervisor. So a real machine answers <code>True</code> as well. To be sure, look at the maker and model: <code>Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model</code>; a virtual machine usually names its virtualisation software there.</p></div>
<h3>Put it together in a script</h3>
<p>The script below only reads, works with macOS's bash 3.2, and asks from the inside out: container first, then WSL, then virtual machine. The order matters: a container running in WSL also has <code>microsoft</code> in its kernel version, so asking about WSL first gives the wrong answer.</p>
<pre><code class="language-bash">mkdir -p ~/thu-linux &amp;&amp; cd ~/thu-linux
cat &gt; o-dau.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
<span class="tok-comment"># read only: is this a real machine, a VM, a container or WSL?</span>
noi="chua ro"
case "$(uname -s)" in
  Darwin)
    noi="may that (macOS)"
    [ "$(sysctl -n kern.hv_vmm_present 2&gt;/dev/null)" = 1 ] &amp;&amp; noi="may ao macOS"
    ;;
  Linux)
    if [ -f /.dockerenv ] || [ -f /run/.containerenv ]; then
      noi="container"
    elif grep -qi microsoft /proc/version; then
      noi="WSL"
    elif command -v systemd-detect-virt &gt;/dev/null; then
      ao=$(systemd-detect-virt)
      if [ "$ao" = none ]; then noi="may that"; else noi="may ao hoac container: $ao"; fi
    fi
    ;;
  MINGW*|MSYS*) noi="Git Bash tren Windows (khong phai Linux)" ;;
esac
echo "nhan: $(uname -sr)"
echo "dang o: $noi"
EOF
bash o-dau.sh</code></pre>
<div class="out">nhan: Darwin 27.2.0
dang o: may that (macOS)</div>
<p>The same file, sent to a Linux machine over SSH without copying it:</p>
<pre><code class="language-bash">ssh may-linux "bash -s" &lt; o-dau.sh</code></pre>
<div class="out">nhan: Linux 7.1.3-201.fc44.x86_64
dang o: may that</div>
<p>To be clear about what was tried: the script really ran on one Mac, one Fedora machine and one Ubuntu in WSL2. The container and virtual machine branches were tested only with made-up inputs, not in the real environments.</p>
<h3>Which one, when</h3>
<table><thead><tr><th>Your job</th><th>Use</th><th>Because</th></tr></thead><tbody>
<tr><td>Learn Linux commands on Windows</td><td>WSL2</td><td>opens at once, and a broken one can be reinstalled</td></tr>
<tr><td>Run PostgreSQL or Redis for a project</td><td>container</td><td>starts fast, removes cleanly, same for the whole team</td></tr>
<tr><td>Package an app for a server</td><td>container</td><td>brings its libraries, not a kernel</td></tr>
<tr><td>Learn startup, partitions, firewalls, kernel upgrades</td><td>virtual machine</td><td>break it freely, go back to a snapshot</td></tr>
<tr><td>Try software you do not trust</td><td>virtual machine, shared folders and clipboard off</td><td>its own kernel makes a thicker wall</td></tr>
<tr><td>Need the full GPU or true performance numbers</td><td>real machine</td><td>no layer in between</td></tr>
<tr><td>Run Windows on an Apple-chip Mac</td><td>virtual machine with the ARM version of Windows</td><td>Apple-chip Macs have no Boot Camp</td></tr>
</tbody></table>
<h3>Safety: thick walls and thin walls</h3>
<p>Containers are separated by <strong>rules inside one kernel</strong>. Virtual machines are separated by <strong>hardware plus a hypervisor</strong>. If the kernel has a serious bug, something in a container may escape; from a virtual machine it has one more layer to get through. No wall is perfect, but they are not equally thick.</p>
<div class="callout danger">
<p><strong>Two ways to knock down a container's wall yourself:</strong> running it with <code>--privileged</code>, and mounting <code>/var/run/docker.sock</code> into it. The first removes almost every limit; the second lets the container give orders to Docker, which is close to having <code>root</code> on the host. If you see either one in instructions online, or in a command an AI suggests, stop and ask whether it is really needed.</p>
</div>
<div class="callout warn">
<p><strong>A different chip means different kernels and programs.</strong> Apple-chip Macs are ARM (<code>arm64</code>), most servers are <code>x86_64</code>. An image built for one does not run directly on the other; Docker can emulate it, slowly. The familiar error is <code>exec format error</code>. Check with <code>uname -m</code> on both ends.</p>
</div>
<h3>What companies do</h3>
<ul>
  <li>They usually <strong>stack all three</strong>: the provider's real machine → the virtual machine you rent → the application's container. In an incident the first question is "which layer?".</li>
  <li>Different customers are usually separated by virtual machines; services of one company are separated by containers.</li>
  <li>Automated tests (CI) run in a brand-new container or virtual machine every time, so that the result does not depend on anyone's computer.</li>
  <li>An AI agent that may run commands should be boxed in: a container for ordinary work, a virtual machine when it runs unknown code. A box does not replace reading a command before you approve it.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "How is a container different from a virtual machine?"<br><em>Sample:</em> "A virtual machine has its own kernel on virtual hardware. A container is a process of the host that shares the host's kernel, separated by namespaces and limited by cgroups. So containers start fast and are light, while virtual machines separate more strongly."<br><em>Follow-up:</em> "Then what does <code>uname -r</code> print in a container?"</li>
  <li><strong>Intermediate:</strong> "Why does Docker on a Mac need a virtual machine?"<br><em>Sample:</em> "Linux containers need a Linux kernel, macOS does not have one, so Docker Desktop runs a Linux virtual machine."<br><em>Follow-up:</em> "How does that affect the speed of shared folders?"</li>
  <li><strong>Hard:</strong> "An app in a container is killed suddenly and its log shows no error. What comes to mind?"<br><em>Sample:</em> "I suspect it went over the cgroup memory limit and the kernel used the OOM killer. Exit code 137 is a clue; I check <code>OOMKilled</code> in <code>docker inspect</code> and the host's kernel log."<br><em>Follow-up:</em> "Why does <code>free</code> inside the container still show plenty of memory?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th><th>Where</th></tr></thead><tbody>
<tr><td>To know if this is a virtual machine or container</td><td><code>systemd-detect-virt</code></td><td>Linux with systemd</td></tr>
<tr><td>To ask only about containers</td><td><code>systemd-detect-virt --container</code></td><td>Linux with systemd</td></tr>
<tr><td>The kernel version</td><td><code>uname -r</code></td><td>everywhere</td></tr>
<tr><td>The kind of chip</td><td><code>uname -m</code></td><td>everywhere</td></tr>
<tr><td>To recognise WSL</td><td><code>grep -i microsoft /proc/version</code></td><td>Linux</td></tr>
<tr><td>To recognise Docker or Podman</td><td><code>ls /.dockerenv /run/.containerenv</code></td><td>inside a container</td></tr>
<tr><td>Whether the CPU supports virtualisation</td><td><code>lscpu | grep Virtualization</code></td><td>Linux on Intel or AMD</td></tr>
<tr><td>Whether this Mac is a virtual machine</td><td><code>sysctl kern.hv_vmm_present</code></td><td>macOS</td></tr>
</tbody></table>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> a terminal. Docker, WSL2 or a VPS make it more interesting, but you can do it without them.</p>
<ol>
  <li>Create <code>o-dau.sh</code> in <code>~/thu-linux</code> with the commands above and run it. In zsh, turn on <code>setopt interactivecomments</code> before pasting.</li>
  <li>Run the same script in every environment you have. For each one, write down three things: what it prints, whose kernel it is, and who can switch it off.</li>
  <li>Repeat the <code>dd</code> measurement from the beginning, with <code>bs=1</code> changed to <code>bs=10</code> and <code>count=200000</code>. Guess the time <strong>before</strong> you run it, then compare.</li>
  <li>If you have Docker: run the two commands from "Check it yourself" and compare <code>uname -r</code> inside and outside. On a Mac the two differ, on a real Linux machine they match. Write one sentence explaining why.</li>
</ol>
<p><strong>You pass when:</strong> for every environment you can answer "whose kernel is this?" without looking, and your measurement in step 3 is about ten times faster than <code>bs=1</code>.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>You run an <code>ubuntu</code> container and an <code>alpine</code> container on the same Linux server. What does <code>uname -r</code> print?<br>A. Ubuntu's kernel version in the first, Alpine's kernel version in the second<br>B. An error in both, because containers are not allowed to ask about the kernel<br>C. The server's kernel version in both<br>D. The version of Docker that created each container</li>
  <li>A program is started with <code>sudo</code>. At which CPU privilege level does its code run?<br>A. Ring 3, like any other program<br>B. Ring 0, because root is allowed to touch the hardware directly<br>C. Ring 0 while it writes files and Ring 3 for the rest of the time<br>D. It depends on whether the file belongs to root or to you</li>
  <li><code>systemd-detect-virt</code> prints <code>none</code> and its exit code is 1. What should you conclude?<br>A. The command failed, so run it again with <code>sudo</code><br>B. The machine cannot run virtual machines<br>C. You are in a container whose image is too small to contain systemd<br>D. It found no virtualisation; this looks like a real machine</li>
  <li>Why does Docker Desktop on a Mac start a virtual machine?<br>A. To make containers faster than they would be on Linux<br>B. Linux containers need a Linux kernel to share<br>C. Because macOS does not allow a program to open network ports by itself<br>D. Because every container needs its own kernel, and the virtual machine supplies one for each</li>
  <li>You must run a program from a source you do not trust. Which choice gives the thickest wall?<br>A. A container started with <code>--privileged</code>, so that it cannot ask the host for more<br>B. A container that mounts <code>/var/run/docker.sock</code>, so that Docker can watch it<br>C. A separate user account on your own machine<br>D. A virtual machine with shared folders turned off</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ring 0 / Ring 3</span><span class="v">CPU privilege levels: the kernel in 0, ordinary programs in 3</span></div>
  <div class="kv"><span class="k">System call</span><span class="v">a program's request to the kernel to do privileged work</span></div>
  <div class="kv"><span class="k">Hypervisor</span><span class="v">software below the guest kernels that divides the hardware between virtual machines</span></div>
  <div class="kv"><span class="k">Virtual machine</span><span class="v">a pretend computer with its own kernel and disk</span></div>
  <div class="kv"><span class="k">Container</span><span class="v">a process separated by namespaces and limited by cgroups, sharing the host's kernel</span></div>
  <div class="kv"><span class="k">WSL2</span><span class="v">a light Linux virtual machine managed by Windows</span></div>
  <div class="kv"><span class="k">Namespace</span><span class="v">decides what a process can see</span></div>
  <div class="kv"><span class="k">cgroup</span><span class="v">decides how much a process can use</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> An image carries files, not a kernel. What differs between the two is <code>/etc/os-release</code> and the package manager.</li>
  <li><strong>A.</strong> When it writes a file, the kernel does the work in Ring 0 on its behalf; the program's own code stays in Ring 3. Root only changes how the kernel answers.</li>
  <li><strong>D.</strong> Here a non-zero code simply means no. Whether the machine can host virtual machines is another question: look at <code>/dev/kvm</code> or <code>lscpu</code>.</li>
  <li><strong>B.</strong> One virtual machine holds one Linux kernel, and all the containers share it. No container gets its own.</li>
  <li><strong>D.</strong> A virtual machine has its own kernel, so a kernel bug inside it does not reach yours directly. The first two options remove walls instead of adding them.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Always ask: <strong>whose kernel is this?</strong> A virtual machine has its own; a container uses the host's.</li>
  <li>The CPU separates ordinary programs from the kernel; a system call is the only door. <code>root</code> is still an ordinary program.</li>
  <li>Docker on Mac and Windows runs containers in a Linux virtual machine. WSL2 is a virtual machine too.</li>
  <li><code>systemd-detect-virt</code> is the quickest answer; in a small container look at <code>/.dockerenv</code> and <code>/proc/version</code>.</li>
  <li>Unknown software goes into a virtual machine. Avoid <code>--privileged</code> and <code>docker.sock</code>.</li>
</ul>
<p>To control several real and virtual machines from one keyboard, continue with <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-9-mot-ban-phim-nhieu-may">Lesson 19.9</a>.</p>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/systemd-detect-virt.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">systemd-detect-virt(1)</span><span class="lc-sub">the full table of names it recognises, including the note on WSL</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/wsl/compare-versions" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: comparing WSL 1 and WSL 2</span><span class="lc-sub">why WSL2 has a real Linux kernel and runs in a light virtual machine</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man7/namespaces.7.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧊</span>
  <span class="lc-body"><span class="lc-title">namespaces(7)</span><span class="lc-sub">the list of namespace types, the foundation of containers</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 15 · Bài 15.7 · Mình đang ở đâu?</span>
<h2>Máy thật, máy ảo, container, WSL2</h2>
<p class="lead">Bạn gõ <code>uname</code> và nó trả lời "Linux". Nhưng Linux đó nằm ở đâu? Có thể là máy thật, một máy ảo thuê trên mạng, một container, hay một góc bên trong Windows. Bốn thứ này nhìn từ dấu nhắc lệnh giống hệt nhau, và khác nhau đúng vào lúc quan trọng: khi có lỗi, khi mất dữ liệu, khi nói tới an toàn. Bài này tìm ra một câu hỏi duy nhất để phân biệt chúng: <strong>nhân ở đây là của ai?</strong></p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Giải thích ranh giới giữa nhân và chương trình thường, và vì sao CPU phải canh ranh giới đó.</li>
  <li>Nói máy ảo khác container ở đâu chỉ bằng một câu.</li>
  <li>Hiểu vì sao Docker trên Mac và Windows vẫn cần một máy ảo.</li>
  <li>Gõ vài lệnh chỉ đọc là biết mình đang đứng trong môi trường nào.</li>
  <li>Chọn được thứ phù hợp cho việc học, việc làm, và việc thử phần mềm lạ.</li>
</ul>
</div>
<h3>Bắt đầu từ CPU: hai mức quyền</h3>
<p>Trên máy bạn có hàng trăm chương trình chạy cùng lúc. Điều gì ngăn một trò chơi đọc mật khẩu trong bộ nhớ của trình duyệt? Không phải lòng tốt. CPU có sẵn các <strong>mức quyền</strong>. Trên máy Intel và AMD, chúng gọi là vòng (ring):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ring 3 · chương trình thường</span><span class="lz-v">shell, trình duyệt, Node, Docker, cả lệnh chạy bằng <code>sudo</code></span></div>
  <div class="lz-layer"><span class="lz-k">— cửa: system call —</span><span class="lz-v">muốn mở tệp, gửi mạng, tạo tiến trình thì phải xin qua đây</span></div>
  <div class="lz-layer"><span class="lz-k">Ring 0 · nhân</span><span class="lz-v">Linux, XNU, nhân Windows và driver: chạm được phần cứng và mọi vùng nhớ</span></div>
</div>
<p>Chương trình ở Ring 3 mà tự ý chạm phần cứng thì CPU chặn ngay, nhân thường kết thúc chương trình đó. Muốn làm gì đáng kể, nó phải <strong>gọi nhân làm hộ</strong>. Cuộc gọi đó là <em>system call</em>, đã mổ kỹ ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Bài 14.1</a>. Chip ARM (trong máy Mac mới, điện thoại) gọi các mức này là EL0, EL1, EL2; ý tưởng y hệt.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy bằng <code>sudo</code> là chạy ở Ring 0".</strong> Không phải. <code>root</code> vẫn là chương trình thường ở Ring 3. Khác ở chỗ: khi <code>root</code> xin, nhân hầu như luôn gật đầu. Quyền của người dùng do <strong>nhân</strong> quyết định; mức quyền của vòng do <strong>CPU</strong> quyết định. Hai chuyện khác nhau.</p></div>
<p>Đi qua cánh cửa đó có tốn gì không? Đo thử. Hai lệnh dưới cùng chép 2.000.000 byte. Lệnh đầu xin nhân từng byte một, lệnh sau xin hai lần, mỗi lần một triệu byte:</p>
<pre><code class="language-bash">time dd if=/dev/zero of=/dev/null bs=1 count=2000000
time dd if=/dev/zero of=/dev/null bs=1000000 count=2</code></pre>
<div class="out">2000000+0 records in
2000000+0 records out
2000000 bytes transferred in 2.883788 secs (693532 bytes/sec)

real	0m2.889s
user	0m0.355s
sys	0m2.524s
2+0 records in
2+0 records out
2000000 bytes transferred in 0.000180 secs (11111111111 bytes/sec)

real	0m0.003s
user	0m0.001s
sys	0m0.002s</div>
<p>Cùng lượng dữ liệu, nhưng gần 2,9 giây so với 0,003 giây. Nhìn dòng <code>sys</code>: gần như toàn bộ thời gian nằm <strong>bên trong nhân</strong>, vì lệnh đầu phải qua cửa khoảng bốn triệu lần (một lần đọc, một lần ghi cho mỗi byte). Số trên máy bạn sẽ khác, khoảng cách thì vẫn vậy. Nhớ hình ảnh "cánh cửa" này, vì phần còn lại của bài chỉ là câu hỏi: <em>phía sau cánh cửa là nhân nào?</em></p>
<h3>Bốn nơi, một câu hỏi: nhân là của ai?</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🖥️</span><div class="lz-nbody"><div class="lz-ntitle">Máy thật</div><div class="lz-nsub">Nhân của hệ điều hành chạy thẳng trên phần cứng. Không ai đứng giữa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📦</span><div class="lz-nbody"><div class="lz-ntitle">Máy ảo (VM)</div><div class="lz-nsub">Có <strong>nhân riêng</strong>, chạy trên phần cứng giả do hypervisor dựng lên.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧊</span><div class="lz-nbody"><div class="lz-ntitle">Container</div><div class="lz-nsub"><strong>Không có nhân riêng.</strong> Là tiến trình của máy chủ, bị che mắt và giới hạn phần được dùng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🪟</span><div class="lz-nbody"><div class="lz-ntitle">WSL2</div><div class="lz-nsub">Một máy ảo nhẹ do Windows quản lý, có nhân Linux thật bên trong.</div></div></div>
</div>
<p>Một câu để nhớ: <strong>máy ảo giả lập một cái máy; container giả vờ là một cái máy.</strong></p>
<h3>Máy ảo: thêm một tầng bên dưới nhân</h3>
<p>Nhân tưởng mình nắm toàn quyền, vậy làm sao chạy hai nhân trên một máy? Cần một thứ đứng <strong>thấp hơn</strong> nhân: <strong>hypervisor</strong>. CPU hiện nay có phần hỗ trợ riêng cho việc này (Intel VT-x, AMD-V, và mức EL2 trên ARM). Nhờ đó nhân khách chạy gần như bình thường, chỉ khi nó chạm phần cứng thật thì hypervisor mới xen vào.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Hypervisor chạy thẳng trên phần cứng</span><span class="v">dùng ở trung tâm dữ liệu: VMware ESXi, Hyper-V, Xen</span></div>
  <div class="kv"><span class="k">Hypervisor nằm trong nhân Linux</span><span class="v">KVM, thứ mà nhiều nhà cung cấp VPS dùng</span></div>
  <div class="kv"><span class="k">Hypervisor đi cùng ứng dụng trên máy cá nhân</span><span class="v">VirtualBox, UTM, Parallels</span></div>
  <div class="kv"><span class="k">Máy ảo có</span><span class="v">nhân riêng, ổ đĩa ảo riêng, địa chỉ mạng riêng, quá trình khởi động riêng</span></div>
</div>
<p>VPS bạn thuê hầu như luôn là một máy ảo như vậy. "Khởi động lại VPS" là khởi động lại máy ảo, còn máy thật bên dưới vẫn chạy và đang phục vụ người khác. Trong máy ảo cũng có đủ các chặng firmware, bootloader, nhân như <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-6-tu-nut-nguon-toi-dau-nhac">Bài 15.6</a>, chỉ là firmware giả.</p>
<h3>Container: không có máy nào cả</h3>
<p>Container nghe như "máy ảo nhẹ", nhưng không phải. Nó là <strong>một tiến trình bình thường</strong> của máy chủ, được nhân đối xử đặc biệt ở hai điểm:</p>
<ul>
  <li><strong>Namespace</strong> quyết định nó <em>thấy</em> gì: danh sách tiến trình riêng, mạng riêng, cây thư mục riêng.</li>
  <li><strong>cgroup</strong> quyết định nó <em>được dùng</em> bao nhiêu: bộ nhớ, CPU, số tiến trình.</li>
</ul>
<p>Tin lời thì chưa đủ, ta xem tận mắt. Trên một máy Linux đang chạy vài container, đứng ở <strong>máy chủ</strong> (không vào container nào), tìm các tiến trình tên <code>systemd</code>:</p>
<pre><code class="language-bash">ps -C systemd -o pid,ppid,user,cgroup --no-headers | grep -E '^ +1 |docker' | cut -c1-61</code></pre>
<div class="out">      1       0 root     0::/init.scope
  13495   13326 root     0::/system.slice/docker-308b8f0465c3
  13510   13316 root     0::/system.slice/docker-99715a87fe24
  13513   13312 root     0::/system.slice/docker-c58e9a7807f3</div>
<p>Có bốn <code>systemd</code>. Cái số 1 là của máy chủ. Ba cái kia nằm trong ba container, vậy mà <code>ps</code> của máy chủ thấy chúng như mọi tiến trình khác, chỉ có nhãn cgroup ghi tên container. Với máy ảo thì không thể: máy chủ chỉ thấy <em>một</em> tiến trình "máy ảo", không thấy được bên trong.</p>
<p>Vậy trong container, tiến trình đó nghĩ mình là số mấy? Hỏi nhân:</p>
<pre><code class="language-bash">p=$(ps -C systemd -o pid,cgroup --no-headers | awk '/docker/ {print $1; exit}')
grep NSpid "/proc/$p/status"</code></pre>
<div class="out">NSpid:	13495	1</div>
<p>Hai con số cho <strong>cùng một tiến trình</strong>: <code>13495</code> khi nhìn từ máy chủ, <code>1</code> khi nhìn từ trong container. Đó là tất cả phép màu của container. Chi tiết về các lớp image và vòng đời, xem <a href="/courses/docker/learn?lessonSlug=dk-1-1-container-la-gi">Docker 1.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi dùng image Ubuntu, nên nhân là Ubuntu".</strong> Image chỉ mang theo <em>tệp</em>: thư viện, <code>apt</code>, <code>/etc/os-release</code>. Nhân luôn là của máy chủ. Vì vậy <code>uname -r</code> trong container <code>ubuntu</code> và container <code>alpine</code> in ra cùng một phiên bản. Hệ quả thực tế: phần mềm đòi nhân mới thì đổi image vô ích, phải nâng nhân của máy chủ.</p></div>
<p>Bạn tự kiểm khi có Docker:</p>
<pre><code class="language-bash">docker run --rm alpine uname -r      # nhân mà container đang dùng
docker run --rm alpine cat /etc/os-release      # nhưng "bản phân phối" thì là của image</code></pre>
<h3>Vì sao Docker trên Mac và Windows vẫn cần máy ảo</h3>
<p>Ghép hai mảnh lại: container Linux dùng chung nhân của máy chủ, và nhân đó <strong>phải là Linux</strong>. Mac có nhân XNU, Windows có nhân Windows. Không có nhân Linux để dùng chung, nên Docker Desktop lặng lẽ bật một máy ảo Linux nhỏ rồi chạy mọi container trong đó.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Bạn gõ <code>docker run</code> trên Mac</span><span class="lz-d">lệnh <code>docker</code> là chương trình của macOS</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Máy ảo Linux</span><span class="lz-d">do Docker Desktop bật sẵn, có nhân Linux</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Container</span><span class="lz-d">chạy trong máy ảo, dùng chung nhân của máy ảo</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kết quả</span><span class="lz-d">gửi ngược về terminal của bạn</span></div>
</div>
<p>Biết điều này, vài chuyện lạ bỗng dễ hiểu: vì sao Docker Desktop chiếm sẵn một phần RAM, vì sao thư mục chia sẻ từ Mac vào container chậm hơn trên Linux, và vì sao <code>localhost</code> có lúc không như bạn nghĩ. Bài riêng về chuyện này: <a href="/courses/docker/learn?lessonSlug=dk-13-4-mac-windows">Docker 13.4</a>. Trên máy Linux thật thì bước 2 không tồn tại.</p>
<h3>WSL2: Linux thật, ở trọ trong Windows</h3>
<p><strong>WSL2</strong> (Windows Subsystem for Linux 2) là máy ảo nhẹ do Windows tự bật khi bạn mở. Bên trong là nhân Linux thật do Microsoft biên dịch. Bạn cài Ubuntu và Debian cùng lúc thì cả hai dùng <strong>chung một nhân</strong>, chung một máy ảo.</p>
<ul>
  <li>Giống Linux thật: <code>apt</code>, bash, hầu hết công cụ dòng lệnh chạy đúng.</li>
  <li>Khác: Windows quyết định khi nào máy ảo tắt; mạng đi qua Windows; và tệp trong <code>/mnt/c</code> chậm hơn nhiều so với tệp trong <code>~</code>: <code>git status</code> trên 3000 tệp mất 1,2 giây thay vì 0,01 giây, đo ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">Bài 20.6</a>.</li>
  <li><strong>Git Bash thì không phải Linux.</strong> Nó là bash và vài công cụ được biên dịch cho Windows, không có nhân Linux nào.</li>
</ul>
<p>Cách cài và các lỗi hay gặp đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>. Muốn xem trên Windows đang có gì:</p>
<pre><code class="language-powershell">wsl --list --verbose     # các bản Linux đã cài, đang bật hay tắt, dùng WSL 1 hay 2
wsl --status             # bản mặc định khi gõ &#96;wsl&#96; trống</code></pre>
<div class="out">  NAME            STATE           VERSION
* Ubuntu-26.04    Running         2
Default Distribution: Ubuntu-26.04
Default Version: 2</div>
<p>Máy này có một bản Ubuntu, đang bật, dùng WSL 2. Dấu <code>*</code> là bản mặc định.</p>
<h3>Mình đang ở đâu? Lệnh nhận biết</h3>
<p>Trên Linux, câu hỏi nhanh nhất là <code>systemd-detect-virt</code>. Đây là kết quả trên một máy Fedora <strong>thật</strong>:</p>
<pre><code class="language-bash">systemd-detect-virt; echo "ma thoat: $?"
grep -c -w hypervisor /proc/cpuinfo
lscpu | grep Virtualization
ls /dev/kvm</code></pre>
<div class="out">none
ma thoat: 1
0
Virtualization:                          VT-x
/dev/kvm</div>
<p>Bốn manh mối khớp nhau:</p>
<ul>
  <li><code>none</code>, mã thoát <code>1</code>: không thấy ảo hoá nào. Mã khác 0 ở đây <strong>không phải lỗi</strong>, nó nghĩa là "không".</li>
  <li><code>0</code>: không CPU nào mang cờ <code>hypervisor</code>. Trong máy ảo x86, cờ này thường có.</li>
  <li><code>VT-x</code> và <code>/dev/kvm</code>: máy này <em>đủ sức làm chủ</em> cho máy ảo khác.</li>
</ul>
<p>Trong môi trường khác, lệnh in tên thứ nó nhận ra:</p>
<table><thead><tr><th><code>systemd-detect-virt</code> in</th><th>Bạn đang ở</th><th>Nhân là của ai</th></tr></thead><tbody>
<tr><td><code>none</code></td><td>máy thật (theo những gì nó thấy)</td><td>của chính máy</td></tr>
<tr><td><code>kvm</code>, <code>qemu</code></td><td>máy ảo, hay gặp trên VPS</td><td>của máy ảo</td></tr>
<tr><td><code>microsoft</code></td><td>máy ảo Hyper-V</td><td>của máy ảo</td></tr>
<tr><td><code>vmware</code>, <code>oracle</code></td><td>máy ảo VMware, VirtualBox</td><td>của máy ảo</td></tr>
<tr><td><code>docker</code>, <code>podman</code></td><td>container</td><td>của máy chủ</td></tr>
<tr><td><code>wsl</code></td><td>WSL</td><td>của máy ảo WSL</td></tr>
</tbody></table>
<p>Để ý một chỗ dễ nhầm: tài liệu của lệnh này xếp <code>wsl</code> vào nhóm container "cho tiện dùng", vì nhiều bản Linux chung một nhân. Còn bản thân WSL2 chạy trong một máy ảo. Hai câu không mâu thuẫn: có máy ảo ở ngoài, các bản Linux chia nhau ở trong. Bạn có thể nghe cả hai câu trả lời từ cùng một Ubuntu trong WSL2 (<code>o-dau.sh</code> là script ở cuối bài):</p>
<pre><code class="language-bash">uname -r                        # nhân này của ai?
systemd-detect-virt             # câu trả lời chung
systemd-detect-virt --vm        # chỉ hỏi về máy ảo
bash o-dau.sh</code></pre>
<div class="out">6.18.58.1-microsoft-standard-WSL2
wsl
microsoft
nhan: Linux 6.18.58.1-microsoft-standard-WSL2
dang o: WSL</div>
<p>Hỏi chung thì ra <code>wsl</code>, hỏi riêng về máy ảo thì ra <code>microsoft</code>, tức Hyper-V ở bên ngoài.</p>
<p>Image container thường quá gọn, không có <code>systemd-detect-virt</code>. Khi đó đọc các tệp trong <code>/proc</code>:</p>
<pre><code class="language-bash">cat /proc/sys/kernel/osrelease
cat /proc/self/cgroup</code></pre>
<div class="out">7.1.3-201.fc44.x86_64
0::/user.slice/user-1000.slice/session-4955.scope</div>
<ul>
  <li>Phiên bản nhân có chữ <code>microsoft</code> là WSL; có <code>linuxkit</code> thường là máy ảo của Docker Desktop.</li>
  <li>cgroup dạng <code>user.slice/…/session-….scope</code> là một phiên đăng nhập bình thường. Nếu có tên <code>docker-…</code> là bạn đang nhìn một tiến trình của container.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>/proc/self/cgroup</code> để kết luận "mình không ở trong container".</strong> Với cgroup v2, đứng <strong>trong</strong> container thường chỉ thấy <code>0::/</code>, chẳng có chữ <code>docker</code> nào. Nhiều đoạn mã cũ trên mạng tìm chữ <code>docker</code> ở đó và trả lời sai. Hãy xem thêm tệp <code>/.dockerenv</code> (Docker) hoặc <code>/run/.containerenv</code> (Podman), như script dưới đây.</p></div>
<p>Trên Mac, câu hỏi tương tự:</p>
<pre><code class="language-bash">uname -sm
sysctl kern.hv_vmm_present kern.hv_support</code></pre>
<div class="out">Darwin arm64
kern.hv_vmm_present: 0
kern.hv_support: 1</div>
<p><code>hv_vmm_present: 0</code> nghĩa là macOS này không chạy trong máy ảo; <code>hv_support: 1</code> là máy đủ sức chạy máy ảo.</p>
<p>Còn trên Windows? Có một câu trả lời dễ làm bạn hiểu lầm. Đây là một laptop Windows 11 <strong>thật</strong>:</p>
<pre><code class="language-powershell">(Get-CimInstance Win32_ComputerSystem).HypervisorPresent</code></pre>
<div class="out">True</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>HypervisorPresent: True</code> không có nghĩa là “Windows này nằm trong máy ảo”.</strong> Khi các tính năng dựa trên ảo hoá được bật (WSL2, Hyper-V, hay lớp bảo vệ nhân của Windows), chính Windows cũng chạy <strong>bên trên</strong> hypervisor của nó. Nên máy thật vẫn trả lời <code>True</code>. Muốn biết chắc, xem hãng và tên máy: <code>Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model</code>; máy ảo thường ghi tên phần mềm ảo hoá ở đó.</p></div>
<h3>Gom lại thành một script</h3>
<p>Script dưới chỉ đọc, chạy được với bash 3.2 của macOS, và hỏi theo thứ tự từ trong ra ngoài: container trước, rồi WSL, rồi máy ảo. Thứ tự này quan trọng: container chạy trong WSL cũng có chữ <code>microsoft</code> trong phiên bản nhân, hỏi WSL trước là trả lời sai.</p>
<pre><code class="language-bash">mkdir -p ~/thu-linux &amp;&amp; cd ~/thu-linux
cat &gt; o-dau.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
<span class="tok-comment"># chỉ đọc, không sửa gì: máy này là máy thật, máy ảo, container hay WSL?</span>
noi="chua ro"
case "$(uname -s)" in
  Darwin)
    noi="may that (macOS)"
    [ "$(sysctl -n kern.hv_vmm_present 2&gt;/dev/null)" = 1 ] &amp;&amp; noi="may ao macOS"
    ;;
  Linux)
    if [ -f /.dockerenv ] || [ -f /run/.containerenv ]; then
      noi="container"
    elif grep -qi microsoft /proc/version; then
      noi="WSL"
    elif command -v systemd-detect-virt &gt;/dev/null; then
      ao=$(systemd-detect-virt)
      if [ "$ao" = none ]; then noi="may that"; else noi="may ao hoac container: $ao"; fi
    fi
    ;;
  MINGW*|MSYS*) noi="Git Bash tren Windows (khong phai Linux)" ;;
esac
echo "nhan: $(uname -sr)"
echo "dang o: $noi"
EOF
bash o-dau.sh</code></pre>
<div class="out">nhan: Darwin 27.2.0
dang o: may that (macOS)</div>
<p>Cùng tệp đó, gửi sang máy Linux qua SSH mà không cần chép:</p>
<pre><code class="language-bash">ssh may-linux "bash -s" &lt; o-dau.sh</code></pre>
<div class="out">nhan: Linux 7.1.3-201.fc44.x86_64
dang o: may that</div>
<p>Nói rõ phần đã thử: script chạy thật trên một máy Mac, một máy Fedora và một Ubuntu trong WSL2. Hai nhánh container và máy ảo mới được thử bằng dữ liệu giả lập, chưa chạy trong môi trường thật tương ứng.</p>
<h3>Chọn cái nào, khi nào</h3>
<table><thead><tr><th>Việc của bạn</th><th>Nên dùng</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Học lệnh Linux trên Windows</td><td>WSL2</td><td>mở là có, hỏng thì cài lại một bản</td></tr>
<tr><td>Chạy PostgreSQL, Redis để làm đồ án</td><td>container</td><td>lên nhanh, xoá sạch, cả nhóm giống nhau</td></tr>
<tr><td>Đóng gói ứng dụng để đưa lên máy chủ</td><td>container</td><td>mang theo thư viện, không mang nhân</td></tr>
<tr><td>Học khởi động, phân vùng, tường lửa, nâng nhân</td><td>máy ảo</td><td>phá thoải mái, có ảnh chụp để quay lại</td></tr>
<tr><td>Thử phần mềm không tin tưởng</td><td>máy ảo, tắt chia sẻ thư mục và clipboard</td><td>có nhân riêng nên ngăn cách dày hơn</td></tr>
<tr><td>Cần toàn bộ sức GPU, đo hiệu năng thật</td><td>máy thật</td><td>không có tầng nào ở giữa</td></tr>
<tr><td>Chạy Windows trên Mac chip Apple</td><td>máy ảo với Windows bản ARM</td><td>Mac chip Apple không có Boot Camp</td></tr>
</tbody></table>
<h3>An toàn: tường dày hay mỏng</h3>
<p>Container ngăn cách bằng <strong>quy định của nhân</strong>. Máy ảo ngăn cách bằng <strong>phần cứng cộng hypervisor</strong>. Nhân có lỗi nghiêm trọng thì kẻ trong container có thể thoát ra; với máy ảo, chúng phải vượt thêm một lớp nữa. Không có tường nào tuyệt đối, nhưng độ dày khác nhau.</p>
<div class="callout danger">
<p><strong>Hai cách tự tay phá tường của container:</strong> chạy với <code>--privileged</code>, và gắn <code>/var/run/docker.sock</code> vào trong. Cách đầu gỡ gần hết giới hạn; cách sau trao cho container quyền ra lệnh cho Docker, tức là gần như quyền <code>root</code> trên máy chủ. Thấy một trong hai trong hướng dẫn chép trên mạng, hay trong lệnh AI đề xuất, hãy dừng lại hỏi có thật sự cần không.</p>
</div>
<div class="callout warn">
<p><strong>Chip khác nhau thì nhân và chương trình cũng khác.</strong> Mac chip Apple là ARM (<code>arm64</code>), phần lớn máy chủ là <code>x86_64</code>. Image dựng cho một bên không chạy thẳng ở bên kia; Docker có thể giả lập nhưng chậm. Lỗi quen thuộc là <code>exec format error</code>. Kiểm bằng <code>uname -m</code> ở cả hai đầu.</p>
</div>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Thường <strong>xếp chồng cả ba</strong>: máy thật của nhà cung cấp → máy ảo bạn thuê → container ứng dụng. Khi có sự cố, câu đầu tiên là "ở tầng nào".</li>
  <li>Khách hàng khác nhau thường được tách bằng máy ảo; các dịch vụ của cùng một công ty thì tách bằng container.</li>
  <li>Kiểm thử tự động (CI) chạy trong container hoặc máy ảo mới tinh mỗi lần, để kết quả không phụ thuộc máy ai.</li>
  <li>Agent AI được phép chạy lệnh thì nên được nhốt: container cho việc thường, máy ảo khi nó chạy mã lạ. Nhốt không thay cho việc đọc lệnh trước khi duyệt.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Container khác máy ảo thế nào?"<br><em>Mẫu:</em> "Máy ảo có nhân riêng trên phần cứng ảo. Container là tiến trình của máy chủ, dùng chung nhân, được tách bằng namespace và giới hạn bằng cgroup. Vì thế container lên nhanh và nhẹ, còn máy ảo ngăn cách dày hơn."<br><em>Đào sâu:</em> "Vậy trong container <code>uname -r</code> in gì?"</li>
  <li><strong>Trung bình:</strong> "Vì sao Docker trên Mac cần máy ảo?"<br><em>Mẫu:</em> "Container Linux cần nhân Linux, macOS không có, nên Docker Desktop chạy một máy ảo Linux."<br><em>Đào sâu:</em> "Điều đó ảnh hưởng gì tới tốc độ đọc tệp chia sẻ?"</li>
  <li><strong>Khó:</strong> "Ứng dụng trong container bị giết đột ngột, log không có lỗi. Em nghĩ tới gì?"<br><em>Mẫu:</em> "Em nghi vượt giới hạn bộ nhớ của cgroup, nhân dùng OOM killer. Mã thoát 137 là manh mối, em xem <code>docker inspect</code> mục <code>OOMKilled</code> và nhật ký nhân của máy chủ."<br><em>Đào sâu:</em> "Vì sao trong container lệnh <code>free</code> vẫn báo còn nhiều RAM?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th><th>Ở đâu</th></tr></thead><tbody>
<tr><td>Biết đang ở máy ảo hay container</td><td><code>systemd-detect-virt</code></td><td>Linux có systemd</td></tr>
<tr><td>Chỉ hỏi về container</td><td><code>systemd-detect-virt --container</code></td><td>Linux có systemd</td></tr>
<tr><td>Xem phiên bản nhân</td><td><code>uname -r</code></td><td>mọi nơi</td></tr>
<tr><td>Xem loại chip</td><td><code>uname -m</code></td><td>mọi nơi</td></tr>
<tr><td>Nhận ra WSL</td><td><code>grep -i microsoft /proc/version</code></td><td>Linux</td></tr>
<tr><td>Nhận ra Docker, Podman</td><td><code>ls /.dockerenv /run/.containerenv</code></td><td>trong container</td></tr>
<tr><td>CPU có hỗ trợ ảo hoá không</td><td><code>lscpu | grep Virtualization</code></td><td>Linux chip Intel, AMD</td></tr>
<tr><td>Mac này có phải máy ảo không</td><td><code>sysctl kern.hv_vmm_present</code></td><td>macOS</td></tr>
</tbody></table>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một terminal. Nếu có thêm Docker, WSL2, hay một VPS thì càng hay, không có cũng làm được.</p>
<ol>
  <li>Tạo <code>o-dau.sh</code> trong <code>~/thu-linux</code> bằng đoạn lệnh ở trên và chạy. Trên zsh, bật <code>setopt interactivecomments</code> trước khi dán.</li>
  <li>Chạy cùng script ở mỗi môi trường bạn có. Với mỗi nơi ghi ba thứ: nó in gì, nhân là của ai, ai tắt được nó.</li>
  <li>Chạy lại phép đo <code>dd</code> ở đầu bài. Đổi <code>bs=1</code> thành <code>bs=10</code> và <code>count=200000</code>. Đoán thời gian <strong>trước</strong> khi chạy, rồi so.</li>
  <li>Nếu có Docker: chạy hai lệnh ở phần "Bạn tự kiểm", so <code>uname -r</code> bên trong với bên ngoài. Trên Mac hai số khác nhau, trên máy Linux thật thì giống. Viết một câu giải thích.</li>
</ol>
<p><strong>Đạt khi:</strong> với mỗi môi trường, bạn trả lời được "nhân ở đây là của ai" mà không nhìn bài, và phép đo ở bước 3 nhanh hơn <code>bs=1</code> khoảng mười lần.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Bạn chạy một container <code>ubuntu</code> và một container <code>alpine</code> trên cùng máy chủ Linux. <code>uname -r</code> in gì?<br>A. Phiên bản nhân của Ubuntu ở cái đầu, của Alpine ở cái sau<br>B. Báo lỗi ở cả hai, vì container không được hỏi về nhân<br>C. Phiên bản nhân của máy chủ, ở cả hai<br>D. Phiên bản Docker đã tạo ra từng container</li>
  <li>Một chương trình chạy bằng <code>sudo</code>. Mã của nó chạy ở mức quyền nào của CPU?<br>A. Ring 3, như mọi chương trình khác<br>B. Ring 0, vì root được chạm thẳng vào phần cứng<br>C. Ring 0 khi ghi tệp và Ring 3 trong thời gian còn lại<br>D. Tuỳ tệp đó thuộc về root hay thuộc về bạn</li>
  <li><code>systemd-detect-virt</code> in <code>none</code> và mã thoát là 1. Bạn kết luận gì?<br>A. Lệnh bị lỗi, cần chạy lại bằng <code>sudo</code><br>B. Máy này không chạy được máy ảo<br>C. Bạn đang trong một container có image quá nhỏ, không có systemd<br>D. Nó không thấy ảo hoá nào; đây có vẻ là máy thật</li>
  <li>Vì sao Docker Desktop trên Mac phải bật một máy ảo?<br>A. Để container chạy nhanh hơn so với trên Linux<br>B. Container Linux cần một nhân Linux để dùng chung<br>C. Vì macOS không cho một chương trình tự mở cổng mạng<br>D. Vì mỗi container cần nhân riêng, và máy ảo cấp cho mỗi cái một nhân</li>
  <li>Bạn phải chạy một chương trình từ nguồn không tin tưởng. Lựa chọn nào ngăn cách dày nhất?<br>A. Container chạy với <code>--privileged</code>, để nó không phải xin thêm gì từ máy chủ<br>B. Container có gắn <code>/var/run/docker.sock</code>, để Docker canh chừng nó<br>C. Một tài khoản người dùng khác trên chính máy bạn<br>D. Máy ảo đã tắt chia sẻ thư mục</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ring 0 / Ring 3</span><span class="v">mức quyền của CPU: nhân ở 0, chương trình thường ở 3</span></div>
  <div class="kv"><span class="k">System call</span><span class="v">lời gọi từ chương trình vào nhân để xin làm việc cần quyền</span></div>
  <div class="kv"><span class="k">Hypervisor</span><span class="v">phần mềm đứng dưới các nhân khách, chia phần cứng cho máy ảo</span></div>
  <div class="kv"><span class="k">Máy ảo</span><span class="v">máy giả có nhân và ổ đĩa riêng</span></div>
  <div class="kv"><span class="k">Container</span><span class="v">tiến trình bị tách bằng namespace và giới hạn bằng cgroup, dùng chung nhân</span></div>
  <div class="kv"><span class="k">WSL2</span><span class="v">máy ảo Linux nhẹ do Windows quản lý</span></div>
  <div class="kv"><span class="k">Namespace</span><span class="v">quyết định tiến trình thấy gì</span></div>
  <div class="kv"><span class="k">cgroup</span><span class="v">quyết định tiến trình được dùng bao nhiêu</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Image mang theo tệp chứ không mang nhân. Thứ khác nhau giữa hai container là <code>/etc/os-release</code> và trình quản lý gói.</li>
  <li><strong>A.</strong> Khi ghi tệp, nhân làm hộ ở Ring 0; mã của chính chương trình vẫn ở Ring 3. Là root chỉ làm nhân trả lời khác đi.</li>
  <li><strong>D.</strong> Ở đây mã khác 0 chỉ có nghĩa là không. Máy có làm chủ được máy ảo hay không là câu hỏi khác: xem <code>/dev/kvm</code> hoặc <code>lscpu</code>.</li>
  <li><strong>B.</strong> Một máy ảo có một nhân Linux, và mọi container dùng chung nhân đó. Không container nào có nhân riêng.</li>
  <li><strong>D.</strong> Máy ảo có nhân riêng nên lỗi nhân bên trong không chạm thẳng tới nhân của bạn. Hai lựa chọn đầu là gỡ tường chứ không phải xây tường.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn hỏi: <strong>nhân ở đây là của ai?</strong> Máy ảo có nhân riêng; container dùng nhân của máy chủ.</li>
  <li>CPU ngăn chương trình thường với nhân; muốn qua phải dùng system call. <code>root</code> vẫn là chương trình thường.</li>
  <li>Docker trên Mac và Windows chạy container trong một máy ảo Linux. WSL2 cũng là máy ảo.</li>
  <li><code>systemd-detect-virt</code> trả lời nhanh nhất; trong container nhỏ thì xem <code>/.dockerenv</code> và <code>/proc/version</code>.</li>
  <li>Phần mềm lạ thì cho vào máy ảo. Tránh <code>--privileged</code> và <code>docker.sock</code>.</li>
</ul>
<p>Muốn điều khiển nhiều máy thật và máy ảo từ một bàn phím, đọc tiếp <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-9-mot-ban-phim-nhieu-may">Bài 19.9</a>.</p>
<a class="link-card" href="https://man7.org/linux/man-pages/man1/systemd-detect-virt.1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">systemd-detect-virt(1)</span><span class="lc-sub">bảng đầy đủ các tên mà lệnh nhận ra, kể cả ghi chú về WSL</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/wsl/compare-versions" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: so sánh WSL 1 và WSL 2</span><span class="lc-sub">vì sao WSL2 có nhân Linux thật và chạy trong máy ảo nhẹ</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man7/namespaces.7.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧊</span>
  <span class="lc-body"><span class="lc-title">namespaces(7)</span><span class="lc-sub">danh sách các loại namespace, nền móng của container</span></span>
</a>
</div>
`,
};
