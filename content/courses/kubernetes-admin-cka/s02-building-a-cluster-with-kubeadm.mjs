/**
 * kubernetes-admin-cka — Chapter 2 — Building a cluster with kubeadm / Chương 2 — Dựng cụm bằng kubeadm
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T18:36. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Building a cluster with kubeadm|||Chương 2 — Dựng cụm bằng kubeadm",
  description: "Từ ba máy trắng tới một cụm chạy được.",
  lessons: [
    {
      title: "2.1 — Preparing nodes: swap, kernel modules, sysctl, containerd and the cgroup driver|||2.1 — Chuẩn bị node: swap, module nhân, sysctl, containerd và cgroup driver",
      slug: "cka-2-1-chuan-bi-node",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuẩn bị node trước kubeadm init: tắt swap (và chế độ swap có kiểm soát), nạp overlay/br_netfilter, đặt ip_forward, cấu hình containerd với SystemdCgroup khớp kubelet, cài kubeadm/kubelet/kubectl từ kho chính thức và ghim phiên bản — kèm mô phỏng kiểm node, tập lệnh chuẩn bị và tác vụ luyện.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Preparing nodes</span>
<h2>A blank Linux machine is not yet a node: four jobs to finish before you type kubeadm init</h2>
<p class="lead">Chapter 1 opened the cluster from the inside; this chapter builds one from three blank machines. The first job is not <code>kubeadm init</code> but <strong>preparing the node</strong>: switch off <strong>swap</strong> (disk space used as spare memory) or allow it on purpose, load <strong>kernel modules</strong> and set <strong>sysctl</strong> (kernel parameters), configure <strong>containerd</strong> with the systemd <strong>cgroup driver</strong>, then install kubeadm/kubelet/kubectl from the official repository and <strong>pin the version</strong>. After this lesson you can prepare a node in minutes, read why a kubelet refuses to run, and check each condition with a command.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-2-1-chuan-bi-node/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-2-1-chuan-bi-node/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">Linux 14.3 — Disks and filesystems</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy VPS 8.3 — Swap: what it buys and what it costs</a>: swap is disk pretending to be memory; with swap a process that runs out of RAM merely gets <em>slow</em> instead of being killed, but each touch of a page pushed out to disk is a very large stall. And in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>: cgroups are how the kernel limits CPU/RAM for groups of processes; systemd manages them (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a>).</p></div>
<p>An everyday picture: you rent three empty rooms to open a hotel. Before handing a floor to its manager (the kubelet) and the executive office (the control plane), you inspect: is the power on, are the pipes connected, do two departments read the same rulebook? This lesson is the <strong>inspection report</strong> for each node. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> opened the kubelet and containerd; this one covers <em>which operating-system settings make those two run correctly</em>. The next step is <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2 — kubeadm init and join</a>.</p>
<p>Lab: you need the three VMs from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (cp1, w1, w2). Every command <em>on the VMs</em> below is something <strong>you type</strong>; the authoring machine is macOS with no kubeadm/kubelet/containerd, so it only runs the <strong>simulations</strong> and file checks.</p>
<h3>2. Four jobs, in order</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">Swap</span><span class="lz-d">By default the kubelet does not start if the node still has swap. Turn swap off (also after a reboot) — or allow it on purpose through configuration.</span></div>
  <div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">Kernel modules + sysctl</span><span class="lz-d">Load <code>overlay</code> and <code>br_netfilter</code>; set <code>net.ipv4.ip_forward=1</code> (and the two bridge parameters). It must <em>survive</em> a reboot.</span></div>
  <div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">containerd + cgroup driver</span><span class="lz-d">Create <code>config.toml</code>, set <code>SystemdCgroup = true</code>; the kubelet also uses <code>cgroupDriver: systemd</code>. Both sides must match.</span></div>
  <div class="lz-step"><span class="lz-k">Job 4</span><span class="lz-t">Install and pin</span><span class="lz-d">Add the <code>pkgs.k8s.io</code> repository for the right minor version, install kubelet/kubeadm/kubectl, run <code>apt-mark hold</code>.</span></div>
</div>
<p>The table below is a quick checklist — one command per line that you run on the node to see whether it passes:</p>
<table><thead><tr><th>Condition</th><th>Command on the node</th><th>Passes when</th></tr></thead><tbody>
<tr><td>No swap</td><td><code>swapon --show</code>; <code>systemctl list-units --type swap</code></td><td>the first prints nothing; the second prints <code>0 loaded units listed.</code></td></tr>
<tr><td>Modules loaded</td><td><code>lsmod | grep -E "overlay|br_netfilter"</code></td><td>both names appear</td></tr>
<tr><td>IPv4 forwarding</td><td><code>sysctl net.ipv4.ip_forward</code></td><td>= 1</td></tr>
<tr><td>containerd uses systemd</td><td><code>grep SystemdCgroup /etc/containerd/config.toml</code></td><td>= true</td></tr>
<tr><td>kubelet, same driver</td><td><code>grep cgroupDriver /var/lib/kubelet/config.yaml</code></td><td>systemd (exists after init/join)</td></tr>
<tr><td>Packages pinned</td><td><code>apt-mark showhold</code></td><td>lists kubeadm kubectl kubelet</td></tr>
<tr><td>Unique hostname, MAC, product_uuid on every node</td><td><code>hostname</code>; <code>ip link</code>; <code>sudo cat /sys/class/dmi/id/product_uuid</code></td><td>all three values DIFFER on every node. Cloned VMs (Vagrant/UTM clones) often share them — then <code>kubeadm join</code> fails in confusing ways</td></tr>
<tr><td>Required ports open</td><td><code>sudo ufw status</code> (or the provider firewall); after init, from another node: <code>nc -zv &lt;cp1-IP&gt; 6443</code></td><td>not blocked: control plane 6443 (apiserver), 2379–2380 (etcd), 10250 (kubelet), 10257, 10259; workers 10250, 10256 and NodePort 30000–32767</td></tr>
</tbody></table>
<h3>3. Swap: why the kubelet refuses, and the new swap mode</h3>
<p><strong>What the documentation says:</strong> the kubeadm install page states that the kubelet's default behaviour is to <strong>fail to start</strong> if it detects swap on the node; so swap must be disabled or the kubelet configured to tolerate it. Kubernetes' swap-management page lists two values of <code>memorySwap.swapBehavior</code>: <code>NoSwap</code> (the default: Pods do not use swap) and <code>LimitedSwap</code> (workloads may use swap).</p>
<p><strong>Why</strong> (this is an interpretation, not a quote): the scheduler places Pods on a node by the <em>memory they request</em> (<code>requests</code>) — like a room-assigner trusting the bed count on the slip. If the node quietly stretches memory onto disk, the number on the slip says nothing any more: a Pod over its limit is not killed cleanly, it just slows down, which is unpredictable and hard to debug. Switching swap off keeps behaviour simple: run out of RAM and you are killed (OOM — out of memory) with a readable cause. You saw the price of "only slow" in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy 8.3</a> — on a cluster where many Pods share a node, that slowness spreads to the neighbours.</p>
<p><strong>Making swap-off permanent</strong> takes two steps, and forgetting the second is the classic mistake:</p>
<pre><code class="language-bash">sudo swapoff -a                                  # off right now
sudo sed -ri '/&#92;sswap&#92;s/ s/^([^#])/#&#92;1/' /etc/fstab   # comment out the swap line in fstab
swapon --show                                    # prints nothing = off
systemctl list-units --type swap                 # any separate .swap unit?</code></pre>
<p>With only <code>swapoff -a</code>, the swap returns after a reboot (the <code>/etc/fstab</code> line is still there) and the kubelet refuses again. Some installs also create swap through a separate systemd <em>unit</em> — the last command above shows that. The Ubuntu VMs from lesson 0.1 may have no swap to begin with; that is a good result, but still <em>run the check</em> instead of assuming.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — switching swap off without fixing fstab.</strong> The node works until the next reboot (kernel update, power cut). Then the kubelet does not start and the node turns NotReady at 2 a.m. Always edit <code>/etc/fstab</code> and re-check <code>swapon --show</code> after a test <code>reboot</code>.</p></div>
<h4>The new swap mode: off by default, on by choice</h4>
<p>Kubernetes' "provision swap memory" tutorial (requires a Kubernetes server at version 1.33 or later) shows how to enable it: create a swap file, then in <code>KubeletConfiguration</code> set <code>failSwapOn: false</code> and <code>memorySwap.swapBehavior: LimitedSwap</code>, and restart the kubelet. With <code>LimitedSwap</code>, according to the swap-management page: three conditions must all hold before a container gets swap: (1) the Pod is in the Burstable QoS class (BestEffort and Guaranteed get none); (2) the Pod does <strong>not</strong> have a high, node-critical priority (the page says high-priority Pods may not use swap, so their memory always stays in RAM); (3) the container has not opted out by setting its memory request equal to its limit. One more condition sits in the kernel: the kubelet's controlled swap relies on <strong>cgroup v2</strong> (the kubelet has the runtime set <code>memory.swap.max</code>) — check with <code>stat -fc %T /sys/fs/cgroup/</code> printing <code>cgroup2fs</code>; on cgroup v1 do not count on this feature. In which Kubernetes version the feature became beta or stable <strong>is not stated on that page</strong> (it points to KEP-2400) — so this lesson does not guess; check the official release pages when you study.</p>
<p>The simulation below reads the real <code>pods-swap.yaml</code> file (four Pods) and applies that rule. It <strong>ignores</strong> three things: how much swap each container gets; the node-critical priority condition (none of the four sample Pods has a high priority); and the cgroup v2 condition (it assumes the node runs cgroup v2). It only answers "allowed or not" from the QoS class and request/limit:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang swap-memory-management
Bỏ qua: dung lượng swap mỗi container; Pod priority cao/node-critical (không được dùng swap, các Pod mẫu đều không có); giả định cgroup v2.

swapBehavior = NoSwap
  tre-be          QoS=BestEffort → KHÔNG dùng swap
  api-co-dinh     QoS=Guaranteed → KHÔNG dùng swap
  worker-gian     QoS=Burstable  → KHÔNG dùng swap
  batch-tuy-chon  QoS=Burstable  → KHÔNG dùng swap

swapBehavior = LimitedSwap
  tre-be          QoS=BestEffort → KHÔNG dùng swap
  api-co-dinh     QoS=Guaranteed → KHÔNG dùng swap
  worker-gian     QoS=Burstable  → ĐƯỢC dùng swap
  batch-tuy-chon  QoS=Burstable  → KHÔNG dùng swap</div>
<p>Alongside it, <code>kubelet-config-swap.yaml</code> is a sample configuration that turns swap on in a controlled way:</p>
<pre><code class="language-yaml">apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
failSwapOn: false
memorySwap:
  swapBehavior: LimitedSwap</code></pre>
<div class="callout ok"><p><strong>Compared with cuongthai.com:</strong> on the 6 GB VPS, swap is a <em>deliberate choice</em> (Deploy 8.3): better slow than PostgreSQL killed. On a Kubernetes node the default is the opposite, because there are <em>many Pods</em> and the scheduler needs memory numbers it can trust. Both choices are right — for two different contexts.</p></div>
<h3>4. Kernel modules and sysctl: so packets take the right road</h3>
<p>A <strong>kernel module</strong> is a piece of code loaded into the Linux kernel on demand, like adding a pipe to a building. Two modules in the classic install guide: <code>overlay</code> (the layered filesystem — the base of container images, which you met in the Docker course; containerd uses it as its default <em>snapshotter</em> to assemble a container's filesystem from image layers, so without the module pulling/running images tends to fail) and <code>br_netfilter</code> (so iptables rules can see packets crossing a network <em>bridge</em>). Pods on the same node are usually wired together through a bridge; if iptables cannot see those packets, Service/NetworkPolicy rules may be skipped. How strict this is depends on the CNI (network plugin, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>) — but loading both up front is the safe habit.</p>
<p><strong>sysctl</strong> is the kernel's panel of knobs. Three knobs: <code>net.bridge.bridge-nf-call-iptables</code> and <code>net.bridge.bridge-nf-call-ip6tables</code> (let iptables see bridge traffic) and <code>net.ipv4.ip_forward</code> — lets the node <strong>forward</strong> IPv4 packets between network interfaces. A node is a small router: a packet from a Pod must leave through the node's network card; by default Linux does not do that. Kubernetes' runtime page gives the persistent recipe for <code>ip_forward</code> (a file in <code>/etc/sysctl.d/</code>, then <code>sysctl --system</code>, then check the value is 1).</p>
<pre><code class="language-bash"># load now, and again on every boot
printf 'overlay&#92;nbr_netfilter&#92;n' | sudo tee /etc/modules-load.d/k8s.conf
sudo modprobe overlay
sudo modprobe br_netfilter

sudo tee /etc/sysctl.d/k8s.conf &lt;&lt;EOF
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF
sudo sysctl --system

lsmod | grep -E "overlay|br_netfilter"
sysctl net.bridge.bridge-nf-call-iptables net.ipv4.ip_forward</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> one line with <code>overlay</code> and one with <code>br_netfilter</code> from <code>lsmod</code>; two lines from <code>sysctl</code>, both <code>= 1</code>. <strong>Done when:</strong> after <code>sudo reboot</code> the last two checks still give the same result — proof the configuration is persistent, not just loaded by hand.</p></div><div class="pitfall co-tieu-de"><p><strong>Trap — only <code>modprobe</code>, no <code>/etc/modules-load.d/</code>.</strong> Everything works until a reboot; the module does not load again, and baffling Pod-network errors appear. Same for <code>sysctl -w</code> (temporary only): always write a file in <code>/etc/sysctl.d/</code>.</p></div>
<h3>5. containerd and the cgroup driver: two parties that must read the same rulebook</h3>
<p>A short reminder: a <strong>cgroup</strong> is the kernel mechanism that limits resources (CPU/RAM) for a group of processes — the base of the <code>resources.limits</code> you write in a Pod. Who <em>creates and arranges</em> the cgroups? There are two "drivers" (managers): <code>cgroupfs</code> (the runtime writes straight into the cgroup tree) and <code>systemd</code> (asks systemd, which already owns the cgroup tree on modern Linux, to do it). Kubernetes' runtime page says: when systemd is the init (the first program on the machine), cgroupfs is <strong>not recommended</strong>; use the systemd driver (recommended with cgroup v2); and <strong>the kubelet and the container runtime must use the same driver, configured the same way</strong>. A standalone kubelet defaults to <code>cgroupfs</code>, but <code>kubeadm</code> (since 1.22) writes <code>cgroupDriver: systemd</code> into <code>/var/lib/kubelet/config.yaml</code> when you do not set it — so the kubelet side is usually already right. The side that really drifts is <strong>containerd</strong>: <code>containerd config default</code> gives <code>SystemdCgroup = false</code>, and you must change it yourself.</p>
<div class="callout warn"><p><strong>Newer versions: the kubelet asks the runtime.</strong> With containerd 2.x (what <code>apt</code> installs on an updated Ubuntu 24.04 today), the kubelet asks containerd which driver it uses (the CRI call <code>RuntimeConfig</code>) and follows the answer; the <code>cgroupDriver</code> line in <code>config.yaml</code> is then ignored. The two sides can no longer disagree, so what you must get right is <code>SystemdCgroup = true</code> in containerd. The mismatch described in this lesson (node w4 in section 7, Task 2) happens with containerd 1.x, which cannot answer that call; the Kubernetes docs announce that kubelet support for this old case will be dropped, so use containerd 2.x for a new cluster.</p></div>
<p>The picture: the building already has an infrastructure manager (systemd) who keeps the ledger of electricity and water. If the kubelet/containerd open a private ledger too (cgroupfs), two ledgers for one resource drift apart — especially when resources are tight. The cure: everyone writes into <em>one</em> ledger, systemd's.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v"><code>cgroupDriver: systemd</code> in KubeletConfiguration (kubeadm writes it to <code>/var/lib/kubelet/config.yaml</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">containerd</span><span class="lz-v"><code>SystemdCgroup = true</code> in <code>/etc/containerd/config.toml</code></span></div>
  <div class="lz-layer"><span class="lz-k">systemd (init)</span><span class="lz-v">owner of the cgroup tree: creates a slice/scope for every container</span></div>
  <div class="lz-layer"><span class="lz-k">Linux kernel</span><span class="lz-v">cgroup v2 — check with <code>stat -fc %T /sys/fs/cgroup/</code>, result <code>cgroup2fs</code></span></div>
</div>
<p>Configuring containerd: generate the default file and edit one line. With containerd 1.x the line sits in <code>[plugins."io.containerd.grpc.v1.cri".containerd.runtimes.runc.options]</code> (see the lesson's <code>containerd-tot.toml</code>). With containerd 2.x, Kubernetes' runtime page shows the section <code>[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runc.options]</code> with <code>SystemdCgroup = true</code>. The two naming styles differ — so <strong>open the file and look at your version</strong> (<code>containerd --version</code>) rather than pasting blindly.</p>
<pre><code class="language-bash">sudo apt-get update &amp;&amp; sudo apt-get install -y containerd
containerd --version
sudo mkdir -p /etc/containerd
containerd config default | sudo tee /etc/containerd/config.toml &gt; /dev/null
sudo sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
grep -n SystemdCgroup /etc/containerd/config.toml
sudo systemctl restart containerd
systemctl is-active containerd
stat -fc %T /sys/fs/cgroup/            # cgroup2fs = cgroup v2

# crictl: tool that talks to the runtime through CRI (lesson 2.2 and chapter 5 use it)
sudo tee /etc/crictl.yaml &lt;&lt;EOF
runtime-endpoint: unix:///run/containerd/containerd.sock
EOF
sudo crictl info | head -20
grep -n sandbox /etc/containerd/config.toml    # see the configured pause image</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>containerd --version</code> prints a version; <code>grep -n</code> prints one line <code>SystemdCgroup = true</code> (if it prints <code>false</code>, <code>sed</code> did not match — edit the file by hand); <code>is-active</code> prints <code>active</code>; <code>stat</code> prints <code>cgroup2fs</code> on a modern Ubuntu. <code>crictl info</code> prints JSON with <code>"RuntimeReady"</code> and <code>"status": true</code> (without <code>/etc/crictl.yaml</code>, crictl tries a few default sockets and warns). <strong>Done when:</strong> all five signs hold at once.</p></div><div class="pitfall co-tieu-de"><p><strong>Trap — editing <code>config.toml</code> but forgetting to restart containerd.</strong> The file is right, the service still runs on the old configuration in memory. After editing always run <code>systemctl restart containerd</code> and check <code>is-active</code>.</p></div>
<p>One small detail: the sandbox image (also called pause) — a tiny container that holds the network space of a Pod. The runtime page shows <code>registry.k8s.io/pause:3.10</code> in the runtime configuration. You do not need to change it; just know the line exists in <code>config.toml</code> so it does not confuse you when reading. Note: the Ubuntu package's <code>containerd config default</code> often writes an older tag (commonly <code>pause:3.8</code>), unlike the <code>pause:3.10</code> above. kubeadm may warn that the sandbox image differs; the cluster still runs, and if you want the warning gone, edit the <code>sandbox_image</code>/<code>sandbox</code> line to match what kubeadm expects (or accept it and note it in your lab log).</p>
<h3>6. Installing kubeadm, kubelet, kubectl from the official repository — and pinning the version</h3>
<p>Kubernetes is not in Ubuntu's default repositories at the version you need. The kubeadm install page says there is <strong>a dedicated package repository for each minor version</strong> at <code>pkgs.k8s.io</code>. A nice consequence: if the repository points at <code>v1.37</code>, <code>apt upgrade</code> only fetches 1.37.x patch releases and does <em>not</em> jump to 1.38 by itself. To move up a minor you change the repository URL (the job of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). At writing time (read on 09/12/2026) the releases page listed <strong>1.37</strong> as the latest stable and 1.37, 1.36, 1.35 as the three supported branches — <strong>re-check the releases page when you study</strong>, because this changes over time.</p>
<p>The three packages: <code>kubeadm</code> (builds and upgrades the cluster), <code>kubelet</code> (the node agent — lesson 1.5), <code>kubectl</code> (the command line to talk to the cluster). <strong>Pinning</strong> with <code>apt-mark hold</code> stops a routine <code>apt upgrade</code> from accidentally replacing the kubelet on a running node — an unplanned kubelet upgrade can leave the node out of step with the apiserver. According to the install page, after installation the kubelet <em>restarts every few seconds</em>, waiting for kubeadm to tell it what to do — that is normal, not an error yet. Consequence for lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>: held packages must be released with <code>apt-mark unhold</code> before an upgrade, or installed with <code>--allow-change-held-packages</code> — that is by design, not a fault.</p>
<pre><code class="language-bash">K8S_MINOR="v1.37"      # change according to the releases page when you study
sudo mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL "https://pkgs.k8s.io/core:/stable:/&#36;{K8S_MINOR}/deb/Release.key" | sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo "deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/&#36;{K8S_MINOR}/deb/ /" | sudo tee /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update
sudo apt-get install -y kubelet kubeadm kubectl
sudo apt-mark hold kubelet kubeadm kubectl
sudo systemctl enable --now kubelet
kubeadm version -o short
apt-mark showhold</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubeadm version -o short</code> prints a version like <code>v1.37.x</code>; <code>apt-mark showhold</code> lists <code>kubeadm</code>, <code>kubectl</code>, <code>kubelet</code>; <code>systemctl status kubelet</code> shows <code>activating (auto-restart)</code> — normal before init. <strong>Done when:</strong> the three packages share one minor and all three are on the hold list.</p></div>
<p>Pinning only means something if <em>the versions are valid together</em>. By the version-skew policy: the kubelet must <strong>not be newer</strong> than kube-apiserver and may be older by at most <strong>3</strong> minor versions; kubectl may differ by at most 1 minor (older or newer) from the apiserver. That is the topic of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>; here you only need the rule to check a freshly installed node. The simulation below reads <code>phien-ban.yaml</code> (numbers invented by the lesson) and applies exactly those two rules; it <strong>ignores</strong> kube-proxy, the kubeadm–kubelet relation and HA clusters with several apiservers:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo version-skew-policy
apiserver 1.37.4 (minor 37); kho gói apt đang trỏ v1.37
  cp1  kubelet 1.37.4  ĐẠT: cùng minor | kubectl 1.37.4 ĐẠT | khớp kho
  w1   kubelet 1.36.9  ĐẠT: kubelet cũ hơn 1 minor | kubectl 1.37.4 ĐẠT | kho apt khác minor — apt không tự đưa lên được
  w2   kubelet 1.38.0  LỖI: kubelet mới hơn apiserver 1 minor | kubectl 1.37.4 ĐẠT | kho apt khác minor — apt không tự đưa lên được
  w3   kubelet 1.33.2  LỖI: kubelet cũ hơn apiserver 4 minor (tối đa 3) | kubectl 1.35.0 LỖI: kubectl lệch 2 minor (tối đa 1) | kho apt khác minor — apt không tự đưa lên được
  w4   kubelet 1.37.4  ĐẠT: cùng minor | kubectl 1.39.0 LỖI: kubectl lệch 2 minor (tối đa 1) | khớp kho</div>
<h3>7. Run it step by step</h3>
<p><strong>Step A — simulate the "inspection report" (runs on your machine, Node 22+).</strong> The program <code>01-kiem-node.mjs</code> reads <code>nodes.yaml</code> (five nodes the lesson invented, NOT real machines), the <code>containerd-*.toml</code> and <code>kubelet-config-*.yaml</code> files, then checks five conditions. It <strong>ignores</strong> everything that needs a real machine: it does not read <code>/proc</code> and does not call systemd.</p>
<pre><code class="language-bash">node chay/cka-2-1-chuan-bi-node/01-kiem-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/container-runtimes/ và .../kubeadm/install-kubeadm/
Bỏ qua: không đọc máy thật, không có kubelet/containerd thật; dữ liệu node lấy từ nodes.yaml do bài tự đặt.

== node cp1 ==
  ĐẠT  swap           không có swap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  ĐẠT  cgroup driver  containerd=systemd kubelet=systemd

== node w1 ==
  LỖI  swap           swap đang bật, kubelet sẽ KHÔNG khởi động
  ĐẠT  overlay        module overlay
  LỖI  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  ĐẠT  cgroup driver  containerd=systemd kubelet=systemd

== node w2 ==
  ĐẠT  swap           không có swap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  LỖI  ip_forward     net.ipv4.ip_forward=0
  LỖI  cgroup driver  containerd=cgroupfs kubelet=cgroupfs → khớp nhau nhưng init là systemd nên docs khuyên dùng systemd

== node w3 ==
  ĐẠT  swap           swap bật nhưng failSwapOn=false, swapBehavior=LimitedSwap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  ĐẠT  cgroup driver  containerd=systemd kubelet=systemd

== node w4 ==
  ĐẠT  swap           không có swap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  LỖI  cgroup driver  containerd=systemd kubelet=cgroupfs → LỆCH nhau

tổng điểm lỗi: 5</div>
<p>Reading the result: cp1 is clean; w1 trips twice (swap on, bridge-nf-call-iptables is 0); w2 lacks IPv4 forwarding and uses cgroupfs on both sides — the two agree but go against the recommendation; w3 turns swap on deliberately so it passes; w4 is the classic fault: containerd uses systemd while the kubelet uses cgroupfs — they <strong>disagree</strong>.</p>
<p><strong>Step B — check the lesson's files.</strong> <code>04-doc-tep.mjs</code> re-reads every YAML file with js-yaml and runs <code>bash -n</code> (syntax check only) on <code>chuan-bi-node.sh</code> — the script that bundles the four jobs you will run on the VMs:</p>
<div class="out">kubeadm-config.yaml: kubeadm.k8s.io/v1beta4 InitConfiguration
kubeadm-config.yaml: kubeadm.k8s.io/v1beta4 ClusterConfiguration
kubeadm-config.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
pods-swap.yaml: v1 Pod/tre-be
pods-swap.yaml: v1 Pod/api-co-dinh
pods-swap.yaml: v1 Pod/worker-gian
pods-swap.yaml: v1 Pod/batch-tuy-chon
kubelet-config-tot.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
kubelet-config-swap.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
kubelet-config-hong.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
bash -n chuan-bi-node.sh: cú pháp hợp lệ (script chưa được chạy)
số dòng lệnh sudo trong script: 20</div>
<p>The script was <em>not run</em> on the authoring machine (macOS has no apt/containerd). <strong>Step C — run it for real on your VMs:</strong> copy <code>chuan-bi-node.sh</code> to cp1, w1, w2 and run it; then use the checklist from section 2. Run the script <strong>once</strong> per node: it has <code>set -e</code>, so any failing command stops it, and re-running overwrites <code>config.toml</code> and the two <code>k8s.conf</code> files with the script's defaults (<code>gpg --dearmor</code> already has <code>--yes</code>, so it no longer hangs asking to overwrite the keyring). To redo a single step, type that step's commands instead of re-running the whole script.</p>
<pre><code class="language-bash">multipass transfer chay/cka-2-1-chuan-bi-node/chuan-bi-node.sh cp1:
multipass exec cp1 -- bash chuan-bi-node.sh
multipass exec cp1 -- swapon --show
multipass exec cp1 -- sysctl net.ipv4.ip_forward
multipass exec cp1 -- apt-mark showhold</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the script runs to the end without stopping midway (it has <code>set -e</code>, so any failing command stops right there); <code>swapon --show</code> prints nothing; <code>ip_forward = 1</code>; <code>apt-mark showhold</code> lists three packages. With Vagrant or UTM, replace <code>multipass</code> with the way you enter that machine — the commands inside are the same. <strong>Done when:</strong> all three machines pass all eight lines of the checklist.</p></div>
<div class="callout danger"><p>The target of this course is the <strong>lab cluster</strong>. Do not run this script on the VPS that runs cuongthai.com: it turns swap off and changes the machine's network settings.</p></div>
<h3>8. Four ways it breaks — and things that really happened</h3>
<table><thead><tr><th>Symptom</th><th>Usual cause</th><th>How to find and fix</th></tr></thead><tbody>
<tr><td>kubelet keeps restarting AFTER init/join</td><td>swap is on; or kubelet and containerd disagree on the cgroup driver</td><td><code>journalctl -u kubelet -n 50 --no-pager</code>; <code>swapon --show</code>; compare <code>cgroupDriver</code> with <code>SystemdCgroup</code></td></tr>
<tr><td>Node is Ready but Pods cannot reach Services after a reboot</td><td>modules or sysctl loaded by hand, not persistent</td><td><code>lsmod</code>, <code>sysctl</code>; write to <code>/etc/modules-load.d</code> and <code>/etc/sysctl.d</code></td></tr>
<tr><td>After <code>apt upgrade</code> the kubelet version differs from the apiserver</td><td>packages were not pinned</td><td><code>apt-mark hold</code>; check <code>kubelet --version</code> and the skew rule</td></tr>
<tr><td>Node cannot fetch Kubernetes packages</td><td>repository points at the wrong minor, or the GPG key is missing</td><td><code>cat /etc/apt/sources.list.d/kubernetes.list</code>; check the <code>v1.xx</code> path</td></tr>
</tbody></table>
<p><strong>Something that really happened.</strong> On 08/03/2023 Datadog had a major outage; according to the k8s.af catalogue, an automatic <em>systemd</em> update affected routes managed by Cilium on the nodes. The lesson at this level: <strong>the operating system under the node changes too</strong>, and automatic updates on cluster nodes must be coordinated like a real change — exactly why we pin the Kubernetes packages and (in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">lesson 3.4</a>) patch nodes on a plan. The catalogue: <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>
<p><strong>Something of your own.</strong> On 18/08/2026 on cuongthai.com, the backend image was built from the wrong Dockerfile, so build, push and the cut-over (switching traffic to the new image) were all green while the API returned 502 for about seven minutes — the lesson "green does not mean it runs". For a Kubernetes node, the checklist in section 2 plays the role of a <em>check before pushing</em>: kubeadm also runs preflight checks at init, but do not wait until then to find out.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>--ignore-preflight-errors</code> to "get past it".</strong> The flag is real and sometimes reasonable, but if you use it to ignore a swap or cgroup error, the fault returns as a much more puzzling NotReady node. Fix the root first; skip a check only when you know exactly why that is safe.</p></div>
<h3>9. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com is a VPS with Docker Compose. "Preparing the node" there means: install Docker once, perhaps create swap (Deploy 8.3), open ports in the firewall; there is no kubelet so no "swap must be off" rule, and no two parties that must match on the cgroup driver (Docker handles it). Each rebuild of the VPS is done by hand or from notes.</p>
<p>When is this lesson's work worth doing? When you have <strong>many machines that must be identical</strong> and a company that hosts its own cluster. Then what matters is not typing commands but <strong>never letting two nodes drift apart</strong>: the script in Git, or (the infrastructure-as-code course will teach) Ansible / prebuilt images. For one VPS, operations notes plus a script are enough; with a managed cluster (EKS/GKE/AKS) the provider handles most of these steps for the control plane — but worker node groups you manage still have their own versions and configuration.</p>
<h3>10. How companies do this</h3>
<p>On a self-hosted Kubernetes project (banks, enterprise customers), a DevOps intern in the first week usually does <strong>not</strong> build a new cluster — you are asked to read the runbook and do small real tasks connected to this lesson:</p>
<ul>
<li><strong>Nodes are "cattle", not "pets":</strong> prepare a node from one fixed build (a base image or an Ansible playbook kept in Git), not by hand over ssh on each one. When a node is needed, create it from that build.</li>
<li><strong>Versions have an owner:</strong> someone decides which minor, written in the kubeadm configuration file in Git (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">lesson 2.4</a>); the apt repository points at the right minor; packages are held. Upgrades follow a schedule (each minor gets patches for about a year).</li>
<li><strong>Change requests:</strong> changing sysctl, raising the minor, patching the kernel all go through a change ticket; automatic updates on nodes are off or coordinated.</li>
<li><strong>NotReady runbook:</strong> step one is always <code>systemctl status kubelet containerd</code> and <code>journalctl -u kubelet</code> — that is where the swap/cgroup reason shows.</li>
<li><strong>Compare against a baseline:</strong> a check script runs periodically to detect nodes drifting from the standard.</li>
</ul>
<p>With a managed cluster, the provider's node groups usually come with these conditions already set; the team's job is to choose the node version and upgrade nodes on schedule.</p>
<h3>11. Exam-style tasks (practice tasks — not real exam questions)</h3>
<p>Two tasks written by this course to train reflexes; they are not real exam questions. Do them on the three VMs from lesson 0.1; time yourself.</p>
<p><strong>Task 1 (suggested 8 minutes).</strong> On <code>w1</code>: make sure no swap remains (also after a reboot), load <code>br_netfilter</code> persistently, and set <code>net.ipv4.ip_forward = 1</code> persistently. Prove it with three check commands. <em>Note:</em> the files use their own name <code>k8s-extra.conf</code> so they do NOT overwrite the <code>k8s.conf</code> that <code>chuan-bi-node.sh</code> already created on w1 (<code>tee</code> without <code>-a</code> would erase <code>overlay</code> and the two <code>bridge-nf-call-*</code> parameters); if w1 has not run the script yet, any name works.</p>
<pre><code class="language-bash">ssh w1
sudo swapoff -a
sudo grep swap /etc/fstab               # see the swap line
sudo sed -ri '/&#92;sswap&#92;s/ s/^([^#])/#&#92;1/' /etc/fstab
echo br_netfilter | sudo tee /etc/modules-load.d/k8s-extra.conf
sudo modprobe br_netfilter
echo 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/k8s-extra.conf
sudo sysctl --system
swapon --show; lsmod | grep br_netfilter; sysctl net.ipv4.ip_forward</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>swapon --show</code> prints nothing; <code>lsmod</code> has a <code>br_netfilter</code> line; <code>sysctl</code> prints <code>= 1</code>. <strong>Done when:</strong> after <code>sudo reboot</code> all three still hold.</p></div>
<p><strong>Task 2 (suggested 8 minutes).</strong> On a node, <code>journalctl -u kubelet</code> says the kubelet is not running. You suspect containerd and the kubelet disagree on the cgroup driver. Find each side's value and fix it so both use systemd.</p>
<pre><code class="language-bash">sudo grep -n SystemdCgroup /etc/containerd/config.toml
sudo grep -n cgroupDriver /var/lib/kubelet/config.yaml
# fix the wrong side: containerd -> SystemdCgroup = true ; kubelet -> cgroupDriver: systemd
sudo systemctl restart containerd
sudo systemctl restart kubelet
systemctl is-active kubelet containerd</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the two <code>grep</code> commands print each side's value; after fixing and restarting, <code>is-active</code> prints two lines <code>active</code>. <strong>Done when:</strong> you can say in one sentence "which side was off" and both services are <code>active</code>.</p></div>
<div class="callout warn"><p>Editing <code>/var/lib/kubelet/config.yaml</code> by hand is only a quick fix: kubeadm rewrites that file during <code>kubeadm upgrade</code>. The durable way is to set <code>cgroupDriver: systemd</code> in the <code>KubeletConfiguration</code> part of the kubeadm configuration file (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) so every init/join/upgrade generates it correctly.</p></div>
<h3>12. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "Why must swap be off on a Kubernetes node?"</strong></p>
<ul>
<li><em>Model answer:</em> by default the kubelet does not start if the node still has swap; the scheduler relies on the memory a Pod requests, and swap makes that number unreliable because a Pod over its limit only slows down instead of being killed cleanly. It must be off in <code>fstab</code> too, to survive a reboot.</li>
<li><em>Follow-up:</em> "Can swap be allowed?" — Yes: <code>failSwapOn: false</code> and <code>memorySwap.swapBehavior: LimitedSwap</code> in KubeletConfiguration, on recent Kubernetes (the official tutorial says from 1.33).</li>
<li><em>Common mistake:</em> saying only "swap is slow" without knowing the kubelet refuses to run; or forgetting fstab.</li>
</ul>
<p><strong>Question 2 (intern/fresher) — "Which two kernel modules and one sysctl do you set before installing kubeadm?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>overlay</code> and <code>br_netfilter</code>; sysctl <code>net.ipv4.ip_forward = 1</code> (and the two bridge-nf-call parameters). So iptables sees bridged packets and the node forwards packets between interfaces.</li>
<li><em>Follow-up:</em> "How do you know it survives a reboot?" — write to <code>/etc/modules-load.d</code> and <code>/etc/sysctl.d</code>, then reboot and re-check.</li>
<li><em>Common mistake:</em> only <code>modprobe</code>/<code>sysctl -w</code>.</li>
</ul>
<p><strong>Question 3 (1–2 years) — "What if the kubelet and containerd disagree on the cgroup driver? How do you check?"</strong></p>
<ul>
<li><em>Model answer:</em> the documentation says both must use the same driver and recommends systemd when init is systemd. I compare <code>SystemdCgroup</code> in <code>config.toml</code> with <code>cgroupDriver</code> in <code>/var/lib/kubelet/config.yaml</code>, read <code>journalctl -u kubelet</code>, fix the wrong side and restart.</li>
<li><em>Follow-up:</em> "Why not leave the default?" — kubeadm already sets systemd for the kubelet, but containerd defaults to <code>SystemdCgroup = false</code> so you must change it; only a standalone kubelet (outside kubeadm) defaults to cgroupfs.</li>
<li><em>Common mistake:</em> editing the file without restarting containerd.</li>
</ul>
<p><strong>Question 4 (3+ years) — "How do you keep dozens of nodes from drifting apart in configuration and version?"</strong></p>
<ul>
<li><em>Model answer:</em> nodes built from one source (an image/playbook in Git), the apt repository pointing at the right minor, packages held, upgrades on a schedule via change requests; a periodic baseline script compares this lesson's conditions on every node and alerts on drift; the version-skew rule is checked automatically.</li>
<li><em>Follow-up:</em> "What if an automatic kernel patch reboots a node at peak hours?" — turn off automatic updates, use a maintenance window and drain first (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>).</li>
<li><em>Common mistake:</em> "ssh into each node and fix it" — not durable, not auditable.</li>
</ul>
<h3>13. Related knowledge — where to go next</h3>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">2.2 — kubeadm init and join</span><span class="lc-sub">The next step: run init on cp1 once all three nodes pass the checklist.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">1.5 — kubelet, CRI and static pods</span><span class="lc-sub">A second look at the kubelet and containerd as two systemd services.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/infrastructure-as-code" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Infrastructure as Code: Terraform & Ansible</span><span class="lc-sub">Turn the node-preparation script into a repeatable playbook (course in progress).</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux & Bash</span><span class="lc-sub">systemd, cgroups, sysctl and fstab at the root of it all.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-2-1-chuan-bi-node/01-kiem-node.mjs</code>; edit <code>nodes.yaml</code> so w1, w2 and w4 pass everything (change values, not code) and run it again.</li>
<li>Edit <code>phien-ban.yaml</code> so w2 and w3 are valid (hint: pick a kubelet version inside the allowed range), then re-run <code>03-phien-ban.mjs</code>.</li>
<li>On cp1, run <code>chuan-bi-node.sh</code> and walk through the checklist in section 2.</li>
<li>Reboot cp1 (<code>sudo reboot</code>) and run the checklist again; note in your lab log what still holds.</li>
</ol><p><strong>Done when:</strong> the simulation prints "tổng điểm lỗi: 0" (five nodes), and after the reboot cp1 still has no swap, both modules, <code>ip_forward = 1</code>, <code>SystemdCgroup = true</code> and three packages on hold.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">swap</span><span class="v">Disk pretending to be RAM; the kubelet refuses to run by default if swap remains.</span></div>
  <div class="kv"><span class="k">kernel module</span><span class="v">Code loaded into the Linux kernel; here overlay and br_netfilter.</span></div>
  <div class="kv"><span class="k">sysctl</span><span class="v">The kernel's panel of knobs; <code>net.ipv4.ip_forward</code> lets a node forward packets.</span></div>
  <div class="kv"><span class="k">cgroup driver</span><span class="v">Who builds the cgroup tree: cgroupfs or systemd; kubelet and runtime must match.</span></div>
  <div class="kv"><span class="k">containerd</span><span class="v">The container runtime the kubelet calls through CRI; configured in <code>/etc/containerd/config.toml</code>.</span></div>
  <div class="kv"><span class="k">LimitedSwap</span><span class="v">A swapBehavior value letting workloads use swap within limits.</span></div>
  <div class="kv"><span class="k">apt-mark hold</span><span class="v">Stops apt from upgrading the chosen packages.</span></div>
  <div class="kv"><span class="k">preflight checks</span><span class="v">The checks kubeadm runs before init/join.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The kubelet does not start by default when the node still has swap; turning swap off must include <code>/etc/fstab</code>.</li>
<li>Controlled swap: <code>failSwapOn: false</code> + <code>LimitedSwap</code>; only Burstable Pods without a high priority, containers not setting request = limit, on cgroup v2.</li>
<li>Load <code>overlay</code>, <code>br_netfilter</code> and set <code>ip_forward = 1</code> through files in <code>/etc/modules-load.d</code> and <code>/etc/sysctl.d</code> so they persist.</li>
<li>containerd <code>SystemdCgroup = true</code> and kubelet <code>cgroupDriver: systemd</code> — both sides must match.</li>
<li>Each minor version has its own <code>pkgs.k8s.io</code> repository; install the three packages, then <code>apt-mark hold</code>.</li>
<li>Check each condition with a command and test a reboot — never trust hand-made settings.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/container-runtimes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Container runtimes (kubernetes.io)</span><span class="lc-sub">IPv4 forwarding, cgroup driver, containerd configuration — the lesson's source page.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Installing kubeadm (kubernetes.io)</span><span class="lc-sub">Machine requirements, the pkgs.k8s.io repository, apt-mark hold.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/swap-memory-management/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Swap memory management (kubernetes.io)</span><span class="lc-sub">NoSwap, LimitedSwap and the QoS-class rule.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/cluster-management/provision-swap-memory/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Provision swap memory (kubernetes.io)</span><span class="lc-sub">Step by step: enable controlled swap on a node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version skew policy</span><span class="lc-sub">Which component may differ from which, by how many minor versions.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including Datadog 2023.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Chuẩn bị node</span>
<h2>Một máy Linux trắng chưa phải là node: bốn việc phải xong trước khi gõ kubeadm init</h2>
<p class="lead">Chương 1 mở cụm từ bên trong; chương này dựng cụm từ ba máy trắng. Việc đầu tiên không phải <code>kubeadm init</code> mà là <strong>chuẩn bị node</strong>: tắt (hoặc cho phép có kiểm soát) <strong>swap</strong> (vùng đĩa dùng làm bộ nhớ phụ), nạp <strong>module nhân</strong> (mô-đun mở rộng của nhân Linux) và đặt <strong>sysctl</strong> (tham số nhân), cấu hình <strong>containerd</strong> với <strong>cgroup driver</strong> (bộ quản lý cgroup) là systemd, rồi cài kubeadm/kubelet/kubectl từ kho chính thức và <strong>ghim phiên bản</strong>. Học xong bạn chuẩn bị được một node trong vài phút, đọc được vì sao kubelet không chịu chạy, và biết kiểm từng điều kiện bằng lệnh.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-2-1-chuan-bi-node/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-2-1-chuan-bi-node/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">Linux 14.3 — Đĩa và hệ thống file</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy VPS 8.3 — Swap: mua được gì và trả giá gì</a>: swap là đĩa giả làm bộ nhớ; có swap thì tiến trình hết RAM chỉ <em>chậm</em> thay vì bị giết, nhưng mỗi lần chạm vào trang đã bị đẩy ra đĩa là một cú chậm rất lớn. Và ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>: cgroup là cơ chế nhân dùng để giới hạn CPU/RAM theo nhóm tiến trình; systemd quản lý chúng (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a>).</p></div>
<p>Ví dụ đời thường: bạn thuê ba phòng trống để mở khách sạn. Trước khi giao phòng cho quản lý tầng (kubelet) và ban điều hành (control plane), bạn phải kiểm phòng: có điện chưa, có đường ống nước chưa, hai bộ phận quản lý có cùng đọc một bản nội quy không. Bài này là <strong>biên bản kiểm phòng</strong> cho mỗi node. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> đã mở kubelet và containerd; bài này nói <em>cấu hình nào của hệ điều hành làm hai thứ đó chạy đúng</em>. Bước kế tiếp là <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2 — kubeadm init và join</a>.</p>
<p>Lab: bạn cần ba máy ảo từ bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (cp1, w1, w2). Mọi lệnh <em>trên máy ảo</em> dưới đây là việc <strong>bạn gõ</strong>; máy soạn bài là macOS không có kubeadm/kubelet/containerd nên chỉ chạy phần <strong>mô phỏng</strong> và kiểm tệp.</p>
<h3>2. Bốn việc, theo đúng thứ tự</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Swap</span><span class="lz-d">Kubelet mặc định không khởi động nếu node còn swap. Tắt swap (kể cả sau khi khởi động lại) — hoặc bật có chủ đích bằng cấu hình.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Module nhân + sysctl</span><span class="lz-d">Nạp <code>overlay</code> và <code>br_netfilter</code>; đặt <code>net.ipv4.ip_forward=1</code> (và hai tham số bridge). Phải <em>bền</em> sau khi khởi động lại.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">containerd + cgroup driver</span><span class="lz-d">Tạo <code>config.toml</code>, đặt <code>SystemdCgroup = true</code>; kubelet cũng dùng <code>cgroupDriver: systemd</code>. Hai bên phải khớp nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 4</span><span class="lz-t">Cài gói và ghim</span><span class="lz-d">Thêm kho <code>pkgs.k8s.io</code> đúng bản minor, cài kubelet/kubeadm/kubectl, <code>apt-mark hold</code>.</span></div>
</div>
<p>Bảng dưới là phiếu kiểm nhanh — mỗi dòng một lệnh bạn chạy trên node để biết đã đạt chưa:</p>
<table><thead><tr><th>Điều kiện</th><th>Lệnh kiểm trên node</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Không còn swap</td><td><code>swapon --show</code>; <code>systemctl list-units --type swap</code></td><td>lệnh đầu không in dòng nào; lệnh sau in <code>0 loaded units listed.</code></td></tr>
<tr><td>Module đã nạp</td><td><code>lsmod | grep -E "overlay|br_netfilter"</code></td><td>thấy cả hai tên</td></tr>
<tr><td>Chuyển tiếp IPv4</td><td><code>sysctl net.ipv4.ip_forward</code></td><td>= 1</td></tr>
<tr><td>containerd dùng systemd</td><td><code>grep SystemdCgroup /etc/containerd/config.toml</code></td><td>= true</td></tr>
<tr><td>kubelet cùng driver</td><td><code>grep cgroupDriver /var/lib/kubelet/config.yaml</code></td><td>systemd (có sau init/join)</td></tr>
<tr><td>Gói đã ghim</td><td><code>apt-mark showhold</code></td><td>liệt kê kubeadm kubectl kubelet</td></tr>
<tr><td>Hostname, MAC, product_uuid khác nhau giữa các node</td><td><code>hostname</code>; <code>ip link</code>; <code>sudo cat /sys/class/dmi/id/product_uuid</code></td><td>cả ba giá trị KHÁC nhau trên mỗi node. VM nhân bản (Vagrant/UTM clone) hay trùng — trùng thì <code>kubeadm join</code> lỗi khó hiểu</td></tr>
<tr><td>Cổng cần mở</td><td><code>sudo ufw status</code> (hoặc tường lửa của nhà cung cấp); sau init, từ node khác: <code>nc -zv &lt;IP-cp1&gt; 6443</code></td><td>không bị chặn: control plane 6443 (apiserver), 2379–2380 (etcd), 10250 (kubelet), 10257, 10259; worker 10250, 10256 và NodePort 30000–32767</td></tr>
</tbody></table>
<h3>3. Swap: vì sao kubelet từ chối, và chế độ swap mới</h3>
<p><strong>Sự thật theo tài liệu:</strong> trang cài kubeadm viết rằng hành vi mặc định của kubelet là <strong>không khởi động</strong> nếu phát hiện swap trên node; nghĩa là swap phải được tắt hoặc kubelet được cấu hình để chấp nhận nó. Trang quản lý swap của Kubernetes ghi hai giá trị <code>memorySwap.swapBehavior</code>: <code>NoSwap</code> (mặc định: Pod không dùng swap) và <code>LimitedSwap</code> (workload được dùng swap).</p>
<p><strong>Vì sao</strong> (đây là cách hiểu, không phải câu trích): bộ lập lịch xếp Pod vào node dựa trên <em>lượng bộ nhớ yêu cầu</em> (<code>requests</code>) — như người xếp phòng tin vào số giường ghi trên phiếu. Nếu node âm thầm "co giãn" bộ nhớ ra đĩa thì con số trên phiếu không còn nói lên điều gì: Pod vượt giới hạn không bị giết dứt khoát mà chỉ chậm dần, rất khó đoán và khó gỡ lỗi. Tắt swap giữ cho hành vi đơn giản: hết RAM là bị giết (OOM — hết bộ nhớ), và bạn đọc được nguyên nhân. Bạn đã thấy cái giá của "chỉ chậm" ở bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy 8.3</a> — ở cụm nhiều Pod chung node, cái chậm đó lan sang hàng xóm.</p>
<p><strong>Tắt swap cho bền</strong> cần hai bước, và quên bước hai là lỗi kinh điển:</p>
<pre><code class="language-bash">sudo swapoff -a                                  # tắt ngay bây giờ
sudo sed -ri '/&#92;sswap&#92;s/ s/^([^#])/#&#92;1/' /etc/fstab   # chú thích dòng swap trong fstab
swapon --show                                    # không in gì = đã tắt
systemctl list-units --type swap                 # có unit .swap riêng không?</code></pre>
<p>Chỉ <code>swapoff -a</code> thì khởi động lại là swap bật lại (vì <code>/etc/fstab</code> còn dòng đó) và kubelet lại từ chối. Một số bản cài còn tạo swap bằng <em>unit</em> riêng của systemd — lệnh cuối dòng trên giúp bạn thấy. Máy ảo Ubuntu bạn tạo ở bài 0.1 có thể sẵn không có swap; đó là kết quả tốt, nhưng vẫn phải <em>chạy lệnh kiểm</em> chứ không đoán.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tắt swap nhưng không sửa fstab.</strong> Node chạy tốt đến lần khởi động lại sau cùng (cập nhật nhân, mất điện). Sau đó kubelet không lên, node thành NotReady lúc 2 giờ sáng. Luôn sửa <code>/etc/fstab</code> và kiểm lại bằng <code>swapon --show</code> sau một lần <code>reboot</code> thử.</p></div>
<h4>Chế độ swap mới: tắt mặc định, bật có chủ đích</h4>
<p>Bài hướng dẫn "provision swap memory" của Kubernetes (cần máy chủ Kubernetes bản 1.33 trở lên) cho cách bật: tạo tệp swap, rồi trong <code>KubeletConfiguration</code> đặt <code>failSwapOn: false</code> và <code>memorySwap.swapBehavior: LimitedSwap</code>, sau đó khởi động lại kubelet. Với <code>LimitedSwap</code>, theo trang quản lý swap: ba điều kiện cùng phải đúng thì mới có swap: (1) Pod thuộc lớp QoS Burstable (BestEffort và Guaranteed không dùng swap); (2) Pod <strong>không</strong> có priority cao kiểu node-critical (trang ghi: Pod ưu tiên cao không được dùng swap để bộ nhớ của chúng luôn nằm trong RAM); (3) container không tự từ chối bằng cách đặt memory request bằng limit. Thêm một điều kiện về nhân: swap có kiểm soát của kubelet dựa trên <strong>cgroup v2</strong> (kubelet nhờ runtime đặt <code>memory.swap.max</code>) — kiểm bằng <code>stat -fc %T /sys/fs/cgroup/</code> ra <code>cgroup2fs</code>; trên cgroup v1 đừng trông vào tính năng này. Bản nào của Kubernetes chuyển tính năng sang beta/ổn định thì <strong>trang đó không ghi</strong> (nó dẫn sang KEP-2400) — nên bài này không đoán; kiểm trang phát hành chính thức khi bạn học.</p>
<p>Mô phỏng dưới đây đọc chính tệp <code>pods-swap.yaml</code> (bốn Pod) và áp quy tắc trên. Nó <strong>bỏ qua</strong> ba thứ: dung lượng swap mỗi container; điều kiện priority node-critical (bốn Pod mẫu đều không có priority cao); điều kiện cgroup v2 (giả định node dùng cgroup v2). Nó chỉ trả lời "được hay không" theo lớp QoS và request/limit:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang swap-memory-management
Bỏ qua: dung lượng swap mỗi container; Pod priority cao/node-critical (không được dùng swap, các Pod mẫu đều không có); giả định cgroup v2.

swapBehavior = NoSwap
  tre-be          QoS=BestEffort → KHÔNG dùng swap
  api-co-dinh     QoS=Guaranteed → KHÔNG dùng swap
  worker-gian     QoS=Burstable  → KHÔNG dùng swap
  batch-tuy-chon  QoS=Burstable  → KHÔNG dùng swap

swapBehavior = LimitedSwap
  tre-be          QoS=BestEffort → KHÔNG dùng swap
  api-co-dinh     QoS=Guaranteed → KHÔNG dùng swap
  worker-gian     QoS=Burstable  → ĐƯỢC dùng swap
  batch-tuy-chon  QoS=Burstable  → KHÔNG dùng swap</div>
<p>Cùng lúc, tệp <code>kubelet-config-swap.yaml</code> là mẫu cấu hình bật swap có kiểm soát:</p>
<pre><code class="language-yaml">apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
failSwapOn: false
memorySwap:
  swapBehavior: LimitedSwap</code></pre>
<div class="callout ok"><p><strong>Đối chiếu cuongthai.com:</strong> trên VPS 6 GB, swap là <em>lựa chọn có chủ đích</em> (bài Deploy 8.3): thà chậm còn hơn PostgreSQL bị giết. Trên node Kubernetes lựa chọn mặc định ngược lại, vì có <em>nhiều Pod</em> và bộ lập lịch cần con số bộ nhớ tin được. Hai lựa chọn đều đúng — cho hai bối cảnh khác nhau.</p></div>
<h3>4. Module nhân và sysctl: để gói tin đi đúng đường</h3>
<p><strong>Module nhân</strong> là mảnh mã nạp thêm vào nhân Linux khi cần, như lắp thêm ống dẫn vào toà nhà. Hai module trong hướng dẫn cài đặt cổ điển: <code>overlay</code> (hệ thống tệp chồng lớp — nền của ảnh container, bạn đã gặp ở khoá Docker; containerd dùng nó làm <em>snapshotter</em> mặc định để dựng hệ tệp của container từ các lớp ảnh, nên thiếu module thì kéo/chạy ảnh dễ hỏng) và <code>br_netfilter</code> (cho các quy tắc iptables nhìn thấy gói tin đi qua cầu nối mạng <em>bridge</em>). Pod cùng node thường nối với nhau qua một bridge; nếu iptables không thấy gói tin này, quy tắc của Service/NetworkPolicy có thể bị bỏ qua. Tuỳ CNI (plugin mạng, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>) mà yêu cầu này nặng nhẹ khác nhau — nhưng nạp sẵn là cách an toàn và là thói quen chuẩn.</p>
<p><strong>sysctl</strong> là bảng núm xoay của nhân. Ba núm: <code>net.bridge.bridge-nf-call-iptables</code> và <code>net.bridge.bridge-nf-call-ip6tables</code> (cho iptables nhìn gói tin của bridge) và <code>net.ipv4.ip_forward</code> — cho phép node <strong>chuyển tiếp</strong> gói IPv4 giữa các giao diện mạng. Node là bộ định tuyến thu nhỏ: gói tin từ Pod phải đi ra card mạng của node; mặc định Linux không làm vậy. Tài liệu runtime của Kubernetes viết lệnh bền như sau cho <code>ip_forward</code> (tệp trong <code>/etc/sysctl.d/</code>, rồi <code>sysctl --system</code>, rồi kiểm giá trị bằng 1).</p>
<pre><code class="language-bash"># nạp ngay, và nạp lại mỗi lần boot
printf 'overlay&#92;nbr_netfilter&#92;n' | sudo tee /etc/modules-load.d/k8s.conf
sudo modprobe overlay
sudo modprobe br_netfilter

sudo tee /etc/sysctl.d/k8s.conf &lt;&lt;EOF
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF
sudo sysctl --system

lsmod | grep -E "overlay|br_netfilter"
sysctl net.bridge.bridge-nf-call-iptables net.ipv4.ip_forward</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>lsmod</code> liệt kê một dòng có <code>overlay</code> và một dòng có <code>br_netfilter</code>; <code>sysctl</code> in hai dòng, đều <code>= 1</code>. <strong>Đạt khi:</strong> sau <code>sudo reboot</code> hai lệnh kiểm cuối vẫn cho đúng kết quả đó — chứng tỏ cấu hình bền, không chỉ nạp tay.</p></div><div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ <code>modprobe</code>, không ghi <code>/etc/modules-load.d/</code>.</strong> Mọi thứ chạy tốt tới lần khởi động lại; module không tự nạp lại, và các lỗi mạng Pod rất khó hiểu xuất hiện. Cũng vậy với <code>sysctl -w</code> (chỉ có hiệu lực tạm thời): luôn ghi tệp trong <code>/etc/sysctl.d/</code>.</p></div>
<h3>5. containerd và cgroup driver: hai người phải đọc cùng một bản nội quy</h3>
<p>Nhắc ngắn: <strong>cgroup</strong> là cơ chế của nhân để giới hạn tài nguyên (CPU/RAM) theo nhóm tiến trình — nền của <code>resources.limits</code> mà bạn viết ở Pod. Ai <em>tạo và sắp xếp</em> các cgroup? Có hai "driver" (bộ quản lý): <code>cgroupfs</code> (runtime tự ghi thẳng vào cây cgroup) và <code>systemd</code> (nhờ systemd, vốn đã là chủ của cây cgroup trên các bản Linux hiện đại, làm giúp). Trang runtime của Kubernetes viết: khi systemd là init (chương trình chạy đầu tiên trên máy) thì cgroupfs <strong>không được khuyên dùng</strong>; nên dùng driver systemd (khuyên đi cùng cgroup v2); và <strong>kubelet cùng container runtime phải dùng cùng một driver, cấu hình giống nhau</strong>. Kubelet chạy riêng mặc định là <code>cgroupfs</code>, nhưng <code>kubeadm</code> (từ 1.22) tự ghi <code>cgroupDriver: systemd</code> vào <code>/var/lib/kubelet/config.yaml</code> khi bạn không khai báo — nên phía kubelet thường đã đúng. Chỗ hay lệch thật là <strong>containerd</strong>: <code>containerd config default</code> cho <code>SystemdCgroup = false</code>, bạn phải tự đổi.</p>
<div class="callout warn"><p><strong>Bản mới: kubelet tự hỏi runtime.</strong> Với containerd 2.x (bản <code>apt</code> cài trên Ubuntu 24.04 đã cập nhật hiện nay), kubelet hỏi containerd đang dùng driver nào (lời gọi CRI <code>RuntimeConfig</code>) rồi làm theo câu trả lời; dòng <code>cgroupDriver</code> trong <code>config.yaml</code> khi đó bị bỏ qua. Hai bên không còn lệch nhau được nữa, nên chỗ bạn phải đặt đúng là <code>SystemdCgroup = true</code> của containerd. Kiểu lệch mô tả trong bài (node w4 ở mục 7, Tác vụ 2) xảy ra với containerd 1.x, bản không trả lời được lời gọi đó; tài liệu Kubernetes báo trước kubelet sẽ bỏ hỗ trợ trường hợp cũ này, nên cụm mới hãy dùng containerd 2.x.</p></div>
<p>Hình ảnh: toà nhà đã có một quản lý hạ tầng (systemd) giữ sổ phân phối điện nước. Nếu kubelet/containerd cũng tự mở một cuốn sổ riêng (cgroupfs), hai cuốn sổ cùng quản một tài nguyên dễ lệch nhau — nhất là khi tài nguyên căng. Cách tránh: mọi người cùng ghi vào <em>một</em> cuốn sổ của systemd.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v"><code>cgroupDriver: systemd</code> trong KubeletConfiguration (kubeadm sẽ ghi vào <code>/var/lib/kubelet/config.yaml</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">containerd</span><span class="lz-v"><code>SystemdCgroup = true</code> trong <code>/etc/containerd/config.toml</code></span></div>
  <div class="lz-layer"><span class="lz-k">systemd (init)</span><span class="lz-v">chủ của cây cgroup: tạo slice/scope cho từng container</span></div>
  <div class="lz-layer"><span class="lz-k">nhân Linux</span><span class="lz-v">cgroup v2 — kiểm bằng <code>stat -fc %T /sys/fs/cgroup/</code>, kết quả <code>cgroup2fs</code></span></div>
</div>
<p>Cấu hình containerd: tạo tệp mặc định rồi sửa một dòng. Với containerd 1.x, dòng nằm trong mục <code>[plugins."io.containerd.grpc.v1.cri".containerd.runtimes.runc.options]</code> (xem tệp <code>containerd-tot.toml</code> của bài). Với containerd 2.x, trang runtime của Kubernetes ghi mục <code>[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runc.options]</code> với <code>SystemdCgroup = true</code>. Hai kiểu tên khác nhau — nên <strong>mở tệp ra xem bản của bạn</strong> (<code>containerd --version</code>) thay vì dán mù.</p>
<pre><code class="language-bash">sudo apt-get update &amp;&amp; sudo apt-get install -y containerd
containerd --version
sudo mkdir -p /etc/containerd
containerd config default | sudo tee /etc/containerd/config.toml &gt; /dev/null
sudo sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
grep -n SystemdCgroup /etc/containerd/config.toml
sudo systemctl restart containerd
systemctl is-active containerd
stat -fc %T /sys/fs/cgroup/            # cgroup2fs = cgroup v2

# crictl: công cụ hỏi runtime qua CRI (bài 2.2, chương 5 sẽ dùng)
sudo tee /etc/crictl.yaml &lt;&lt;EOF
runtime-endpoint: unix:///run/containerd/containerd.sock
EOF
sudo crictl info | head -20
grep -n sandbox /etc/containerd/config.toml    # xem ảnh pause đang cấu hình</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>containerd --version</code> in số phiên bản; <code>grep -n</code> in một dòng <code>SystemdCgroup = true</code> (nếu in <code>false</code> thì <code>sed</code> chưa khớp — mở tệp sửa tay); <code>is-active</code> in <code>active</code>; <code>stat</code> in <code>cgroup2fs</code> trên bản Ubuntu hiện đại. <code>crictl info</code> in JSON có <code>"RuntimeReady"</code> với <code>"status": true</code> (không có <code>/etc/crictl.yaml</code> thì crictl thử vài socket mặc định và cảnh báo). <strong>Đạt khi:</strong> năm dấu hiệu đó đúng đồng thời.</p></div><div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa <code>config.toml</code> nhưng quên restart containerd.</strong> Tệp đúng, dịch vụ vẫn chạy theo cấu hình cũ trong bộ nhớ. Sau khi sửa luôn <code>systemctl restart containerd</code> rồi kiểm <code>is-active</code>.</p></div>
<p>Một chi tiết nhỏ: ảnh sandbox (tên khác: pause) — container nhỏ giữ không gian mạng cho Pod. Trang runtime ghi hiện hành là <code>registry.k8s.io/pause:3.10</code> trong cấu hình runtime. Bạn không cần đổi nó, chỉ cần biết dòng đó có mặt trong <code>config.toml</code> để khỏi bối rối khi đọc. Lưu ý: <code>containerd config default</code> của gói Ubuntu thường ghi tag cũ hơn (hay là <code>pause:3.8</code>), khác <code>pause:3.10</code> ở trên. Kubeadm có thể cảnh báo ảnh sandbox lệch; cụm vẫn chạy, và nếu muốn hết cảnh báo thì sửa dòng <code>sandbox_image</code>/<code>sandbox</code> cho khớp bản kubeadm mong đợi (hoặc chấp nhận và ghi vào sổ lab).</p>
<h3>6. Cài kubeadm, kubelet, kubectl từ kho chính thức — và ghim phiên bản</h3>
<p>Kubernetes không nằm trong kho mặc định của Ubuntu theo đúng phiên bản bạn cần. Trang cài đặt kubeadm viết rằng có <strong>một kho gói riêng cho mỗi bản minor</strong> tại <code>pkgs.k8s.io</code>. Điều này có hệ quả hay: nếu kho trỏ <code>v1.37</code> thì <code>apt upgrade</code> chỉ lấy được các bản vá 1.37.x, <em>không tự</em> nhảy sang 1.38. Muốn nâng minor phải đổi URL kho (việc của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). Lúc soạn (đọc ngày 09/12/2026) trang phát hành ghi bản stable mới nhất là <strong>1.37</strong> và ba nhánh được hỗ trợ là 1.37, 1.36, 1.35 — <strong>kiểm lại trang releases khi bạn học</strong>, vì số này đổi theo thời gian.</p>
<p>Ba gói và việc của chúng: <code>kubeadm</code> (công cụ dựng/nâng cấp cụm), <code>kubelet</code> (tác nhân trên node — bài 1.5), <code>kubectl</code> (dòng lệnh để nói với cụm). <strong>Ghim</strong> bằng <code>apt-mark hold</code>: chặn <code>apt upgrade</code> thường lệ vô tình thay phiên bản kubelet trên một node đang chạy — một cú nâng kubelet ngoài kế hoạch có thể làm node lệch phiên bản so với apiserver. Theo trang cài đặt, sau cài thì kubelet <em>khởi động lại mỗi vài giây</em>, chờ kubeadm cho biết phải làm gì — đó là bình thường, chưa phải lỗi. Hệ quả cho bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>: gói đã hold nên khi nâng bản bạn phải <code>apt-mark unhold</code> trước, hoặc cài kèm <code>--allow-change-held-packages</code> — đó là thiết kế, không phải lỗi.</p>
<pre><code class="language-bash">K8S_MINOR="v1.37"      # đổi theo trang phát hành lúc bạn học
sudo mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL "https://pkgs.k8s.io/core:/stable:/&#36;{K8S_MINOR}/deb/Release.key" | sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo "deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/&#36;{K8S_MINOR}/deb/ /" | sudo tee /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update
sudo apt-get install -y kubelet kubeadm kubectl
sudo apt-mark hold kubelet kubeadm kubectl
sudo systemctl enable --now kubelet
kubeadm version -o short
apt-mark showhold</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubeadm version -o short</code> in một số phiên bản dạng <code>v1.37.x</code>; <code>apt-mark showhold</code> liệt kê <code>kubeadm</code>, <code>kubectl</code>, <code>kubelet</code>; <code>systemctl status kubelet</code> cho thấy <code>activating (auto-restart)</code> — bình thường trước khi init. <strong>Đạt khi:</strong> ba gói cùng minor và cả ba nằm trong danh sách hold.</p></div>
<p>Ghim chỉ có ý nghĩa nếu <em>các phiên bản hợp lệ với nhau</em>. Theo chính sách lệch phiên bản (trang version-skew): kubelet <strong>không được mới hơn</strong> kube-apiserver và được cũ hơn tối đa <strong>3</strong> bản minor; kubectl lệch tối đa 1 minor (cũ hoặc mới) so với apiserver. Đây là chủ đề của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>; ở đây chỉ cần quy tắc để kiểm node vừa cài. Mô phỏng dưới đọc tệp <code>phien-ban.yaml</code> (số do bài tự đặt) và áp đúng hai quy tắc đó; nó <strong>bỏ qua</strong> kube-proxy, quan hệ kubeadm–kubelet và cụm HA nhiều apiserver:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo version-skew-policy
apiserver 1.37.4 (minor 37); kho gói apt đang trỏ v1.37
  cp1  kubelet 1.37.4  ĐẠT: cùng minor | kubectl 1.37.4 ĐẠT | khớp kho
  w1   kubelet 1.36.9  ĐẠT: kubelet cũ hơn 1 minor | kubectl 1.37.4 ĐẠT | kho apt khác minor — apt không tự đưa lên được
  w2   kubelet 1.38.0  LỖI: kubelet mới hơn apiserver 1 minor | kubectl 1.37.4 ĐẠT | kho apt khác minor — apt không tự đưa lên được
  w3   kubelet 1.33.2  LỖI: kubelet cũ hơn apiserver 4 minor (tối đa 3) | kubectl 1.35.0 LỖI: kubectl lệch 2 minor (tối đa 1) | kho apt khác minor — apt không tự đưa lên được
  w4   kubelet 1.37.4  ĐẠT: cùng minor | kubectl 1.39.0 LỖI: kubectl lệch 2 minor (tối đa 1) | khớp kho</div>
<h3>7. Chạy thử từng bước</h3>
<p><strong>Bước A — mô phỏng "biên bản kiểm phòng" (chạy được trên máy bạn, cần Node 22+).</strong> Chương trình <code>01-kiem-node.mjs</code> đọc <code>nodes.yaml</code> (năm node bài tự đặt, KHÔNG phải máy thật), các tệp <code>containerd-*.toml</code> và <code>kubelet-config-*.yaml</code>, rồi kiểm năm điều kiện. Nó <strong>bỏ qua</strong> mọi thứ cần máy thật: không đọc <code>/proc</code>, không gọi systemd.</p>
<pre><code class="language-bash">node chay/cka-2-1-chuan-bi-node/01-kiem-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/container-runtimes/ và .../kubeadm/install-kubeadm/
Bỏ qua: không đọc máy thật, không có kubelet/containerd thật; dữ liệu node lấy từ nodes.yaml do bài tự đặt.

== node cp1 ==
  ĐẠT  swap           không có swap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  ĐẠT  cgroup driver  containerd=systemd kubelet=systemd

== node w1 ==
  LỖI  swap           swap đang bật, kubelet sẽ KHÔNG khởi động
  ĐẠT  overlay        module overlay
  LỖI  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  ĐẠT  cgroup driver  containerd=systemd kubelet=systemd

== node w2 ==
  ĐẠT  swap           không có swap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  LỖI  ip_forward     net.ipv4.ip_forward=0
  LỖI  cgroup driver  containerd=cgroupfs kubelet=cgroupfs → khớp nhau nhưng init là systemd nên docs khuyên dùng systemd

== node w3 ==
  ĐẠT  swap           swap bật nhưng failSwapOn=false, swapBehavior=LimitedSwap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  ĐẠT  cgroup driver  containerd=systemd kubelet=systemd

== node w4 ==
  ĐẠT  swap           không có swap
  ĐẠT  overlay        module overlay
  ĐẠT  br_netfilter   module + net.bridge.bridge-nf-call-iptables=1
  ĐẠT  ip_forward     net.ipv4.ip_forward=1
  LỖI  cgroup driver  containerd=systemd kubelet=cgroupfs → LỆCH nhau

tổng điểm lỗi: 5</div>
<p>Đọc kết quả: cp1 sạch; w1 vấp hai chỗ (swap bật, bridge-nf-call-iptables bằng 0); w2 thiếu chuyển tiếp IPv4 và dùng cgroupfs ở cả hai phía — hai bên khớp nhau nhưng không theo khuyến nghị; w3 bật swap có chủ đích nên vẫn đạt; w4 là lỗi kinh điển: containerd dùng systemd còn kubelet dùng cgroupfs — <strong>lệch nhau</strong>.</p>
<p><strong>Bước B — kiểm tệp của bài.</strong> <code>04-doc-tep.mjs</code> đọc lại mọi tệp YAML bằng js-yaml và chạy <code>bash -n</code> (chỉ kiểm cú pháp) trên <code>chuan-bi-node.sh</code> — tập lệnh gộp bốn việc mà bạn sẽ chạy trên máy ảo:</p>
<div class="out">kubeadm-config.yaml: kubeadm.k8s.io/v1beta4 InitConfiguration
kubeadm-config.yaml: kubeadm.k8s.io/v1beta4 ClusterConfiguration
kubeadm-config.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
pods-swap.yaml: v1 Pod/tre-be
pods-swap.yaml: v1 Pod/api-co-dinh
pods-swap.yaml: v1 Pod/worker-gian
pods-swap.yaml: v1 Pod/batch-tuy-chon
kubelet-config-tot.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
kubelet-config-swap.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
kubelet-config-hong.yaml: kubelet.config.k8s.io/v1beta1 KubeletConfiguration
bash -n chuan-bi-node.sh: cú pháp hợp lệ (script chưa được chạy)
số dòng lệnh sudo trong script: 20</div>
<p>Tập lệnh <em>chưa được chạy</em> ở máy soạn (macOS không có apt/containerd). <strong>Bước C — chạy thật trên máy ảo của bạn:</strong> chép <code>chuan-bi-node.sh</code> vào cp1, w1, w2 rồi chạy; sau đó dùng phiếu kiểm ở mục 2. Mỗi node chạy script <strong>một lần</strong>: script có <code>set -e</code> nên lệnh nào lỗi là dừng, và chạy lại sẽ ghi đè <code>config.toml</code> và hai tệp <code>k8s.conf</code> về mặc định của script (riêng <code>gpg --dearmor</code> đã có <code>--yes</code> nên không treo hỏi ghi đè keyring). Muốn sửa riêng một bước thì gõ lệnh của bước đó, đừng chạy lại cả script.</p>
<pre><code class="language-bash">multipass transfer chay/cka-2-1-chuan-bi-node/chuan-bi-node.sh cp1:
multipass exec cp1 -- bash chuan-bi-node.sh
multipass exec cp1 -- swapon --show
multipass exec cp1 -- sysctl net.ipv4.ip_forward
multipass exec cp1 -- apt-mark showhold</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> script chạy hết không dừng giữa chừng (nó có <code>set -e</code>, lỗi nào dừng ngay ở lệnh đó); <code>swapon --show</code> không in gì; <code>ip_forward = 1</code>; <code>apt-mark showhold</code> liệt kê ba gói. Dùng Vagrant hay UTM thì thay <code>multipass</code> bằng cách vào máy tương ứng — nội dung lệnh bên trong giống nhau. <strong>Đạt khi:</strong> cả ba máy qua đủ tám dòng của phiếu kiểm.</p></div>
<div class="callout danger"><p>Mục tiêu của khoá là <strong>cụm lab</strong>. Đừng chạy tập lệnh này trên VPS đang chạy cuongthai.com: nó tắt swap và thay cấu hình mạng của máy.</p></div>
<h3>8. Hỏng theo bốn cách — và những chuyện có thật</h3>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân thường gặp</th><th>Cách tìm và sửa</th></tr></thead><tbody>
<tr><td>kubelet liên tục khởi động lại SAU khi đã init/join</td><td>swap bật; hoặc kubelet và containerd lệch cgroup driver</td><td><code>journalctl -u kubelet -n 50 --no-pager</code>; <code>swapon --show</code>; so <code>cgroupDriver</code> với <code>SystemdCgroup</code></td></tr>
<tr><td>Node đã Ready nhưng Pod không gọi được Service sau khi khởi động lại</td><td>module hoặc sysctl chỉ nạp tay, không bền</td><td><code>lsmod</code>, <code>sysctl</code>; ghi vào <code>/etc/modules-load.d</code> và <code>/etc/sysctl.d</code></td></tr>
<tr><td>Sau <code>apt upgrade</code> kubelet khác phiên bản apiserver</td><td>không ghim gói</td><td><code>apt-mark hold</code>; kiểm <code>kubelet --version</code> và quy tắc lệch phiên bản</td></tr>
<tr><td>Node không kéo được gói Kubernetes</td><td>kho trỏ nhầm minor hoặc thiếu khoá GPG</td><td><code>cat /etc/apt/sources.list.d/kubernetes.list</code>; kiểm đường dẫn <code>v1.xx</code></td></tr>
</tbody></table>
<p><strong>Chuyện có thật.</strong> Ngày 08/03/2023 Datadog gặp sự cố lớn; theo danh mục k8s.af, một bản vá <em>systemd</em> tự động đã ảnh hưởng tới các route do Cilium quản lý trên node. Bài học ở tầm bài này: <strong>chính hệ điều hành bên dưới node cũng thay đổi</strong>, và cập nhật tự động trên node cụm phải được điều phối như một thay đổi thật — đúng lý do ta ghim gói Kubernetes và (ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">bài 3.4</a>) vá node có kế hoạch. Danh mục tổng hợp: <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>
<p><strong>Chuyện của chính bạn.</strong> Ngày 18/08/2026 trên cuongthai.com, ảnh backend dựng nhầm Dockerfile nên build xanh, đẩy xanh, tráo bản (đổi sang ảnh mới) xanh mà API chết 502 khoảng bảy phút — bài học "xanh không có nghĩa là chạy được". Ở node Kubernetes, phiếu kiểm mục 2 đóng vai <em>chốt kiểm trước khi đẩy</em>: kubeadm cũng chạy các kiểm tra trước (preflight) khi init, nhưng đừng đợi tới lúc đó mới biết.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>--ignore-preflight-errors</code> để "cho qua".</strong> Cờ này có thật và có lúc hợp lý, nhưng nếu bạn dùng nó để lờ đi lỗi swap hay lỗi cgroup thì lỗi quay lại dưới dạng node NotReady khó hiểu hơn nhiều. Sửa gốc trước; bỏ qua kiểm tra chỉ khi bạn hiểu chính xác vì sao an toàn.</p></div>
<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com là một VPS với Docker Compose. "Chuẩn bị node" ở đó là: cài Docker một lần, có thể tạo swap (bài Deploy 8.3), mở cổng bằng tường lửa; không có kubelet nên không có luật "phải tắt swap", không có hai bên phải khớp cgroup driver (Docker tự lo). Mỗi lần dựng lại VPS là một lần làm tay hoặc theo ghi chú.</p>
<p>Khi nào đáng làm đúng bài này? Khi bạn có <strong>nhiều máy cần giống hệt nhau</strong> và một công ty tự host cụm. Khi đó điều quan trọng không phải gõ lệnh mà là <strong>không để hai node lệch nhau</strong>: tập lệnh trong Git, hoặc (khoá infrastructure-as-code sẽ dạy) Ansible/image dựng sẵn. Với một VPS, ghi chú vận hành + script vẫn đủ; còn dùng cụm managed (EKS/GKE/AKS) thì đa số bước trong bài do nhà cung cấp lo cho control plane — nhưng node nhóm worker tự quản vẫn có phiên bản và cấu hình của riêng nó.</p>
<h3>10. Ở công ty làm thế nào</h3>
<p>Ở dự án tự host Kubernetes (ngân hàng, khách hàng doanh nghiệp), intern DevOps tuần đầu thường <strong>không</strong> dựng cụm mới — bạn được giao đọc runbook và làm những việc nhỏ có thật liên quan bài này:</p>
<ul>
<li><strong>Node là "gia súc", không phải "thú cưng":</strong> chuẩn bị node bằng một bản dựng cố định (image mẫu hoặc playbook Ansible nằm trong Git), không ssh vào gõ tay từng cái. Khi cần node mới thì tạo từ bản đó.</li>
<li><strong>Phiên bản có chủ:</strong> ai quyết định minor nào, ghi trong tệp cấu hình kubeadm trong Git (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">bài 2.4</a>); kho gói apt trỏ đúng minor; gói ghim. Nâng cấp theo lịch (mỗi minor được vá khoảng một năm).</li>
<li><strong>Change request:</strong> đổi sysctl, nâng minor, vá nhân đều qua phiếu thay đổi; cập nhật tự động trên node bị tắt hoặc điều phối.</li>
<li><strong>Runbook node NotReady:</strong> bước đầu luôn là <code>systemctl status kubelet containerd</code> và <code>journalctl -u kubelet</code> — ở đó mới thấy lý do swap/cgroup.</li>
<li><strong>Đối chiếu:</strong> script kiểm "baseline" chạy định kỳ để phát hiện node trôi cấu hình.</li>
</ul>
<p>Với cụm managed, nhóm node của nhà cung cấp thường đã cấu hình sẵn các điều kiện này; việc của đội là chọn phiên bản node và nâng cấp node theo lịch.</p>
<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ do khoá tự soạn để luyện phản xạ; chúng không phải đề thật. Làm trên ba máy ảo của bài 0.1; tự bấm giờ.</p>
<p><strong>Tác vụ 1 (gợi ý 8 phút).</strong> Trên <code>w1</code>: bảo đảm không còn swap (kể cả sau khởi động lại), nạp bền <code>br_netfilter</code>, và đặt <code>net.ipv4.ip_forward = 1</code> bền. Chứng minh bằng ba lệnh kiểm. <em>Lưu ý:</em> dùng tên tệp riêng <code>k8s-extra.conf</code> để KHÔNG ghi đè <code>k8s.conf</code> mà <code>chuan-bi-node.sh</code> đã tạo trên w1 (<code>tee</code> không có <code>-a</code> sẽ xoá <code>overlay</code> và hai tham số <code>bridge-nf-call-*</code>); nếu w1 chưa chạy script thì tên nào cũng được.</p>
<pre><code class="language-bash">ssh w1
sudo swapoff -a
sudo grep swap /etc/fstab               # xem dòng swap
sudo sed -ri '/&#92;sswap&#92;s/ s/^([^#])/#&#92;1/' /etc/fstab
echo br_netfilter | sudo tee /etc/modules-load.d/k8s-extra.conf
sudo modprobe br_netfilter
echo 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/k8s-extra.conf
sudo sysctl --system
swapon --show; lsmod | grep br_netfilter; sysctl net.ipv4.ip_forward</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>swapon --show</code> không in gì; <code>lsmod</code> có dòng <code>br_netfilter</code>; <code>sysctl</code> in <code>= 1</code>. <strong>Đạt khi:</strong> sau <code>sudo reboot</code> cả ba vẫn đúng.</p></div>
<p><strong>Tác vụ 2 (gợi ý 8 phút).</strong> Trên một node, <code>journalctl -u kubelet</code> báo kubelet không chạy. Bạn nghi containerd và kubelet lệch cgroup driver. Tìm giá trị hai bên và sửa để cùng dùng systemd.</p>
<pre><code class="language-bash">sudo grep -n SystemdCgroup /etc/containerd/config.toml
sudo grep -n cgroupDriver /var/lib/kubelet/config.yaml
# sửa phía sai: containerd -> SystemdCgroup = true ; kubelet -> cgroupDriver: systemd
sudo systemctl restart containerd
sudo systemctl restart kubelet
systemctl is-active kubelet containerd</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> hai lệnh <code>grep</code> in giá trị mỗi phía; sau khi sửa và restart, <code>is-active</code> in hai dòng <code>active</code>. <strong>Đạt khi:</strong> bạn nói được một câu "bên nào lệch" và cả hai dịch vụ <code>active</code>.</p></div>
<div class="callout warn"><p>Sửa tay <code>/var/lib/kubelet/config.yaml</code> chỉ là cách chữa nhanh: tệp này bị kubeadm ghi lại khi <code>kubeadm upgrade</code>. Cách bền là đặt <code>cgroupDriver: systemd</code> trong phần <code>KubeletConfiguration</code> của tệp cấu hình kubeadm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) để mọi lần init/join/upgrade đều sinh đúng.</p></div>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Vì sao phải tắt swap trên node Kubernetes?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> mặc định kubelet không khởi động nếu node còn swap; bộ lập lịch dựa vào lượng bộ nhớ Pod yêu cầu, swap làm con số đó kém tin cậy vì Pod vượt giới hạn chỉ chậm chứ không bị giết dứt khoát. Phải tắt cả ở <code>fstab</code> để bền.</li>
<li><em>Đào sâu:</em> "Có cách nào cho phép swap không?" — Có: <code>failSwapOn: false</code> và <code>memorySwap.swapBehavior: LimitedSwap</code> trong KubeletConfiguration, trên Kubernetes bản mới (hướng dẫn chính thức ghi từ 1.33).</li>
<li><em>Lỗi hay gặp:</em> chỉ nói "swap chậm" mà không biết kubelet từ chối chạy; hoặc quên sửa fstab.</li>
</ul>
<p><strong>Câu 2 (intern/fresher) — "Hai module nhân và một sysctl bạn đặt trước khi cài kubeadm là gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>overlay</code> và <code>br_netfilter</code>; sysctl <code>net.ipv4.ip_forward = 1</code> (và hai tham số bridge-nf-call). Để iptables thấy gói tin qua bridge và node chuyển tiếp gói giữa các giao diện.</li>
<li><em>Đào sâu:</em> "Làm sao biết cấu hình còn sau reboot?" — ghi vào <code>/etc/modules-load.d</code> và <code>/etc/sysctl.d</code>, rồi thử reboot và kiểm lại.</li>
<li><em>Lỗi hay gặp:</em> chỉ <code>modprobe</code>/<code>sysctl -w</code>.</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "kubelet và containerd lệch cgroup driver thì sao? Bạn kiểm thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> tài liệu nói hai bên phải dùng cùng driver và khuyên systemd khi init là systemd. Tôi so <code>SystemdCgroup</code> trong <code>config.toml</code> với <code>cgroupDriver</code> trong <code>/var/lib/kubelet/config.yaml</code>, xem <code>journalctl -u kubelet</code>, sửa phía sai rồi restart.</li>
<li><em>Đào sâu:</em> "Vì sao không để mặc định?" — kubeadm đã đặt systemd cho kubelet, nhưng containerd mặc định <code>SystemdCgroup = false</code> nên phải tự đổi; kubelet chạy riêng (không qua kubeadm) mới mặc định cgroupfs.</li>
<li><em>Lỗi hay gặp:</em> sửa tệp mà không restart containerd.</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Bạn quản lý hàng chục node cho khỏi lệch nhau và lệch phiên bản thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> node dựng từ một nguồn (image/playbook trong Git), kho apt trỏ đúng minor, gói ghim, nâng cấp theo lịch qua change request; script baseline định kỳ so các điều kiện trong bài với từng node và cảnh báo khi lệch; quy tắc lệch phiên bản kiểm tự động.</li>
<li><em>Đào sâu:</em> "Nếu vá nhân tự động làm node khởi động lại giữa giờ cao điểm?" — tắt cập nhật tự động, dùng cửa sổ bảo trì và drain trước (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>).</li>
<li><em>Lỗi hay gặp:</em> nói "ssh vào từng node sửa" — không bền, không kiểm toán được.</li>
</ul>
<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">2.2 — kubeadm init và join</span><span class="lc-sub">Bước kế tiếp: chạy init trên cp1 sau khi cả ba node qua phiếu kiểm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">1.5 — kubelet, CRI và static pod</span><span class="lc-sub">Nhìn lại kubelet và containerd như hai dịch vụ systemd.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/infrastructure-as-code" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Infrastructure as Code: Terraform & Ansible</span><span class="lc-sub">Biến tập lệnh chuẩn bị node thành playbook lặp lại được (khoá đang soạn).</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux & Bash</span><span class="lc-sub">systemd, cgroup, sysctl và fstab ở gốc rễ.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-2-1-chuan-bi-node/01-kiem-node.mjs</code>; sửa <code>nodes.yaml</code> để w1, w2 và w4 qua hết (đổi giá trị, không sửa mã) rồi chạy lại.</li>
<li>Sửa <code>phien-ban.yaml</code> để w2 và w3 hợp lệ (gợi ý: chọn phiên bản kubelet trong khoảng cho phép), chạy <code>03-phien-ban.mjs</code> lại.</li>
<li>Trên cp1, chạy <code>chuan-bi-node.sh</code> rồi đi qua phiếu kiểm ở mục 2.</li>
<li>Khởi động lại cp1 (<code>sudo reboot</code>) và chạy lại phiếu kiểm; ghi vào sổ lab điều gì còn đúng.</li>
</ol><p><strong>Đạt khi:</strong> mô phỏng in "tổng điểm lỗi: 0" (năm node), và sau khi reboot cp1 vẫn không swap, đủ hai module, <code>ip_forward = 1</code>, <code>SystemdCgroup = true</code> và ba gói đang hold.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">swap (vùng đĩa dùng làm bộ nhớ phụ)</span><span class="v">Đĩa giả làm RAM; kubelet mặc định không chạy nếu còn swap.</span></div>
  <div class="kv"><span class="k">kernel module (mô-đun nhân)</span><span class="v">Mảnh mã nạp thêm vào nhân Linux; ở đây là overlay và br_netfilter.</span></div>
  <div class="kv"><span class="k">sysctl (tham số nhân)</span><span class="v">Bảng núm xoay của nhân; <code>net.ipv4.ip_forward</code> cho node chuyển tiếp gói.</span></div>
  <div class="kv"><span class="k">cgroup driver (bộ quản lý cgroup)</span><span class="v">Ai tạo cây cgroup: cgroupfs hoặc systemd; kubelet và runtime phải trùng nhau.</span></div>
  <div class="kv"><span class="k">containerd</span><span class="v">Runtime chạy container mà kubelet gọi qua CRI; cấu hình ở <code>/etc/containerd/config.toml</code>.</span></div>
  <div class="kv"><span class="k">LimitedSwap</span><span class="v">Giá trị swapBehavior cho workload dùng swap có giới hạn.</span></div>
  <div class="kv"><span class="k">apt-mark hold (ghim gói)</span><span class="v">Chặn apt tự nâng gói đã chọn.</span></div>
  <div class="kv"><span class="k">preflight (kiểm tra trước)</span><span class="v">Các phép kiểm kubeadm chạy trước khi init/join.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Kubelet mặc định không khởi động khi node còn swap; tắt swap phải gồm cả <code>/etc/fstab</code>.</li>
<li>Swap có kiểm soát: <code>failSwapOn: false</code> + <code>LimitedSwap</code>; chỉ Pod Burstable, không priority cao, container không đặt request = limit, trên cgroup v2.</li>
<li>Nạp <code>overlay</code>, <code>br_netfilter</code> và đặt <code>ip_forward = 1</code> qua tệp trong <code>/etc/modules-load.d</code> và <code>/etc/sysctl.d</code> để bền.</li>
<li>containerd <code>SystemdCgroup = true</code> và kubelet <code>cgroupDriver: systemd</code> — hai bên phải khớp.</li>
<li>Mỗi bản minor có một kho <code>pkgs.k8s.io</code> riêng; cài ba gói rồi <code>apt-mark hold</code>.</li>
<li>Kiểm từng điều kiện bằng lệnh và thử reboot — đừng tin cấu hình tay.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/container-runtimes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Container runtimes (kubernetes.io)</span><span class="lc-sub">Chuyển tiếp IPv4, cgroup driver, cấu hình containerd — trang nguồn của bài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Installing kubeadm (kubernetes.io)</span><span class="lc-sub">Yêu cầu máy, kho gói pkgs.k8s.io, apt-mark hold.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/swap-memory-management/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Swap memory management (kubernetes.io)</span><span class="lc-sub">NoSwap, LimitedSwap và quy tắc theo lớp QoS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/cluster-management/provision-swap-memory/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Provision swap memory (kubernetes.io)</span><span class="lc-sub">Từng bước bật swap có kiểm soát trên node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version skew policy</span><span class="lc-sub">Thành phần nào được lệch thành phần nào bao nhiêu bản minor.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, có cả vụ Datadog 2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — kubeadm init and join: tokens, the discovery hash, and what init actually writes|||2.2 — kubeadm init và join: token, mã băm discovery, và init thật sự ghi những gì",
      slug: "cka-2-2-kubeadm-init",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở kubeadm init (14 phase, tệp ghi vào /etc/kubernetes), cơ chế token + discovery hash của kubeadm join, tạo lại lệnh join khi token hết hạn, lỗi init thường gặp và kubeadm reset — có demo openssl/kubectl/mô phỏng chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · kubeadm init and join</span>
<h2>kubeadm init is not magic: 14 phases write files you can read, and a token plus a hash let other nodes trust the cluster</h2>
<p class="lead">The nodes are prepared (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>); now it is time to type <code>kubeadm init</code>. This lesson opens it up: which <strong>phase</strong> does what, which files it <em>really writes</em> into <code>/etc/kubernetes</code>, why <code>kubeadm join</code> demands both a <strong>token</strong> (a temporary string for entering the cluster) and a <strong>discovery hash</strong> (a fingerprint so the worker can verify it is talking to the right cluster), how to rebuild the join command when the token expires, and what <code>kubeadm reset</code> cleans and leaves behind when init dies half way. After it you can build a control plane plus two workers, recompute the hash with openssl, and fix "join won't go through".</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-2-2-kubeadm-init/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-2-2-kubeadm-init/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: a cluster is a control plane (kube-apiserver, etcd, scheduler, controller-manager) plus nodes running the kubelet. And in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1 — What TLS guarantees</a>: a certificate is signed by a CA (certificate authority), and a client trusts it only if it trusts that CA. In this course: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> showed the control plane runs itself as static pods, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> prepared the node.</p></div>
<p>An everyday picture: you rented three empty rooms and inspected them (lesson 2.1). Today you <strong>open the building</strong>: set up the executive office, make the access badges, then hand out <em>invitations</em> to the other two floors. An invitation holds two things: a <em>temporary password</em> (the token) and a <em>photo of the building's seal</em> (the CA hash) so a new employee knows they arrived at the real building, not a fake one.</p>
<p>Lab: the three VMs from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (cp1, w1, w2) that passed lesson 2.1. The authoring machine (macOS) has no kubeadm/kubelet, so: commands on the VMs are things <strong>you type</strong>; what runs for real here is <strong>openssl</strong>, the <strong>kubectl client</strong> and a few <strong>simulations</strong> reading this lesson's own files. Lesson 2.3 installs a CNI so nodes stop being NotReady; lesson 2.4 gathers flags into a config file; lesson 2.5 builds a highly available control plane.</p>
<h3>2. The picture of one init — six jobs, fourteen phases</h3>
<p>The <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/" target="_blank" rel="noopener">kubeadm init</a> page lists the phases in the order they run; for v1.37 (page read on 9 December 2026) that is <strong>14 phases</strong>, where <code>upload-certs</code> is optional and the last one is <code>show-join-command</code> (it prints the join command). Older versions may have fewer (for example <code>wait-control-plane</code> is a separate phase only in recent enough versions), so the real count is about 13–14 depending on the version: confirm with <code>kubeadm init --help</code> or <code>kubeadm init phase --help</code> on your machine. Grouped, they do six jobs:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">Inspect the room — preflight</span><span class="lz-d">Are ports 6443/10250 free, is swap off, does the runtime answer, is the target directory empty. A failure here is the <em>cheapest</em>: nothing written yet.</span></div>
  <div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">Make the badges — certs, kubeconfig</span><span class="lz-d">Generate the CA and certificates, then the kubeconfig files (admin, super-admin, kubelet, controller-manager, scheduler) on this machine's disk.</span></div>
  <div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">Hire the staff — etcd, control-plane, kubelet-start</span><span class="lz-d">Write the static pod manifests, then start the kubelet; the kubelet reads the manifest directory and brings up etcd + apiserver + scheduler + controller-manager by itself.</span></div>
  <div class="lz-step"><span class="lz-k">Job 4</span><span class="lz-t">Wait — wait-control-plane</span><span class="lz-d">kubeadm waits until the control plane answers. Stuck here = the executive office will not come up (see section 9).</span></div>
  <div class="lz-step"><span class="lz-k">Job 5</span><span class="lz-t">Write into the cluster — upload-config, mark-control-plane, bootstrap-token</span><span class="lz-d">Now the apiserver is alive, so kubeadm can create objects: configuration ConfigMaps, labels + a taint on the node, and a token for other nodes.</span></div>
  <div class="lz-step"><span class="lz-k">Job 6</span><span class="lz-t">Fit the utilities — kubelet-finalize, addon, show-join-command</span><span class="lz-d">Turn on client-certificate rotation for the kubelet; install CoreDNS and kube-proxy; finally print the <code>kubeadm join</code> command on screen (this phase writes nothing).</span></div>
</div>
<p>The key point to remember: <strong>the first phases only write files on this machine's disk</strong>; kubeadm is not talking to the cluster yet because the cluster does not exist. Only from <code>upload-config</code> on do objects live in etcd. The program below reads this lesson's <code>phases.yaml</code> and prints that order.</p>
<p>This is a <strong>simulation</strong> (it keeps the phase order from the kubeadm init page; it skips everything kubeadm really does, and each phase's file list is only a representative part):</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/03-phases.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/ và .../kubeadm-reset/
Bỏ qua: không chạy kubeadm; danh sách tệp mỗi phase là phần tiêu biểu (không đủ từng tệp); không có etcd/kubelet thật.

== 1. 14 phase theo thứ tự (phase tuỳ chọn đánh dấu *) ==
 1. preflight            ghi máy:  0 | ghi cụm: 0 | kiểm tra trước khi triển khai (cổng, swap, runtime, thư mục phải trống)
 2. certs                ghi máy:  4 | ghi cụm: 0 | sinh CA và chứng chỉ của cụm
 3. kubeconfig           ghi máy:  5 | ghi cụm: 0 | sinh kubeconfig cho admin, super-admin, kubelet, controller-manager, scheduler
 4. etcd                 ghi máy:  1 | ghi cụm: 0 | sinh manifest static pod cho etcd cục bộ
 5. control-plane        ghi máy:  3 | ghi cụm: 0 | sinh manifest static pod cho apiserver, controller-manager, scheduler
 6. kubelet-start        ghi máy:  2 | ghi cụm: 0 | ghi cấu hình kubelet và khởi động lại kubelet
 7. wait-control-plane   ghi máy:  0 | ghi cụm: 0 | chờ control plane (static pod) lên và trả lời
 8. upload-config        ghi máy:  0 | ghi cụm: 2 | đưa cấu hình kubeadm và kubelet lên ConfigMap
 9. upload-certs*        ghi máy:  0 | ghi cụm: 1 | tải chứng chỉ control plane lên Secret kubeadm-certs (CHỈ khi có --upload-certs)
10. mark-control-plane   ghi máy:  0 | ghi cụm: 1 | gắn nhãn và taint cho node control plane để workload thường không chạy ở đó
11. bootstrap-token      ghi máy:  0 | ghi cụm: 2 | sinh bootstrap token để node khác join
12. kubelet-finalize     ghi máy:  0 | ghi cụm: 0 | cập nhật cấu hình kubelet sau TLS bootstrap (bật xoay chứng chỉ client)
13. addon                ghi máy:  0 | ghi cụm: 1 | cài add-on bắt buộc — CoreDNS và kube-proxy
14. show-join-command    ghi máy:  0 | ghi cụm: 0 | in lệnh kubeadm join (token + hash) ở cuối output; không ghi gì</div>
<p>Reading the output: the "ghi máy" (written on the machine) column is concentrated in the first phases (certs → kubelet-start); "ghi cụm" (written into the cluster) only starts at <code>upload-config</code>. The <code>upload-certs</code> phase has a * because it runs only when you pass <code>--upload-certs</code> (used for a second control-plane node, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>).</p>
<h3>3. Running one phase, trying without applying, and skipping phases</h3>
<p>Because each phase is a sub-command you can run it alone: <code>kubeadm init phase certs all</code>, <code>kubeadm init phase kubeconfig all</code>, <code>kubeadm init phase control-plane all</code>, <code>kubeadm init phase mark-control-plane --node-name …</code>… The docs page has examples for many phases (preflight, kubelet-start, etcd local, control-plane, upload-config, mark-control-plane, bootstrap-token, kubelet-finalize). Three flags to remember (per the kubeadm init page):</p>
<table><thead><tr><th>Flag</th><th>Effect</th><th>Use when</th></tr></thead><tbody>
<tr><td><code>--dry-run</code></td><td>Applies nothing, only prints what would be done</td><td>previewing before touching a real machine</td></tr>
<tr><td><code>--skip-phases</code></td><td>Skips the listed phases (take the names from the list in section 2; check the kubeadm init page for your exact version for the feature state)</td><td>doing one phase another way, e.g. skip <code>addon/kube-proxy</code> to let a CNI replace kube-proxy (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>)</td></tr>
<tr><td><code>--upload-certs</code></td><td>Uploads control-plane certificates to the <code>kubeadm-certs</code> Secret</td><td>adding a second control-plane node (section 7)</td></tr>
</tbody></table>
<pre><code class="language-bash"># preview, writes nothing
sudo kubeadm init --dry-run --pod-network-cidr=10.244.0.0/16
# run only the certificates phase (e.g. to see what it writes into /etc/kubernetes/pki)
sudo kubeadm init phase certs all</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no kubeadm) — on your cp1 you should see:</strong> <code>--dry-run</code> prints the steps and files it would create but <code>/etc/kubernetes</code> gets no new files; <code>init phase certs all</code> really writes into <code>/etc/kubernetes/pki</code>. <strong>Done when:</strong> after the dry run, <code>ls /etc/kubernetes/manifests</code> is still empty; after <code>certs all</code>, <code>pki/</code> contains <code>ca.crt</code>, <code>apiserver.crt</code>, <code>sa.key</code>. If you try <code>certs all</code>, remember <code>sudo kubeadm reset</code> (section 9) before the real init.</p></div>
<div class="callout ok"><p>In the exam and when debugging, single phases are rescue tools: if the control plane lost its certificates, re-run just <code>certs</code> or <code>kubeconfig</code> instead of rebuilding the cluster (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</p></div>
<h3>4. What init really writes: /etc/kubernetes and /var/lib/kubelet</h3>
<p>After init, everything you need to understand about the cluster sits on cp1's disk. The map (paths per the <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a> page and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests/</span><span class="lz-v">Four static pod manifests: <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>. The kubelet watches this directory. Edit one line here = the kubelet rebuilds that component.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki/</span><span class="lz-v">The cluster CA (<code>ca.crt</code>/<code>ca.key</code>), the apiserver certificate, <code>apiserver-kubelet-client</code>, the front-proxy CA + certificate, the <code>etcd/</code> directory (etcd's own CA, server, peer, healthcheck-client), <code>apiserver-etcd-client</code>, and the <code>sa.key</code>/<code>sa.pub</code> pair that signs ServiceAccount tokens. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> goes deep.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/*.conf</span><span class="lz-v">kubeconfig files: <code>admin.conf</code>, <code>super-admin.conf</code>, <code>kubelet.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>. Each embeds the apiserver address + the client certificate of one "identity".</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/kubelet/</span><span class="lz-v"><code>config.yaml</code> (KubeletConfiguration), <code>kubeadm-flags.env</code>, and <code>pki/</code> where the kubelet rotates its own client certificate.</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/etcd/</span><span class="lz-v">The etcd data — the "original ledger". Backed up in chapter 4.</span></div>
</div>
<p>Two kubeconfigs are easy to confuse. <strong>Version note:</strong> <code>super-admin.conf</code> and the <code>kubeadm:cluster-admins</code> group exist only from kubeadm 1.29 on; older clusters (before 1.29) have only <code>admin.conf</code> whose certificate belongs to <code>system:masters</code> — so on an old cluster <code>admin.conf</code> <em>already</em> bypasses RBAC, and an exam or an old cluster using that style is normal. Per the kubeadm cluster-creation page: <code>admin.conf</code> holds a certificate with <code>O = kubeadm:cluster-admins</code>, <code>CN = kubernetes-admin</code> — that group is bound to the <code>cluster-admin</code> ClusterRole, so it still goes through RBAC (authorization). <code>super-admin.conf</code> holds a certificate with <code>O = system:masters</code>, <code>CN = kubernetes-super-admin</code>; the <code>system:masters</code> group is a "break-glass" key that <strong>bypasses the authorization layer</strong>. So <code>super-admin.conf</code> is for rescue only (say you deleted the admin RoleBinding), not for daily use and never copied to a laptop. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a> covers the emergency door.</p>
<p>Picture: <code>admin.conf</code> is the building manager's badge (the magnetic doors still check permissions), <code>super-admin.conf</code> is the master key kept in the safe — every use needs a written record.</p>
<p>Run this on cp1 to <em>see</em> it (after init):</p>
<pre><code class="language-bash">sudo ls -R /etc/kubernetes | head -40
sudo openssl x509 -noout -subject -enddate -in /etc/kubernetes/pki/ca.crt
sudo openssl x509 -noout -subject -enddate -in /etc/kubernetes/pki/apiserver.crt
sudo openssl x509 -noout -ext subjectAltName -in /etc/kubernetes/pki/apiserver.crt
sudo grep -E "advertise-address|client-ca-file|etcd-servers|service-cluster-ip-range|authorization-mode" /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>ca.crt</code> expires in about 10 years, <code>apiserver.crt</code> in only about 1 year (per the kubeadm certificate-management page: certificates kubeadm generates for components expire after 1 year, the CA defaults to 10 years). The apiserver's <code>subjectAltName</code> lists the names/IPs the certificate accepts — including <code>kubernetes</code>, <code>kubernetes.default.svc</code>, the first ClusterIP of the Service range and the machine IP. <strong>Done when:</strong> you can point each grep line to a flag in the manifest and say why that flag needs the matching certificate/path.</p></div>
<h3>5. Join is trust in two directions: the token lets the cluster trust the node, the hash lets the node trust the cluster</h3>
<p>A new worker types <code>kubeadm join 10.0.0.11:6443 --token … --discovery-token-ca-cert-hash sha256:…</code>. The <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">kubeadm join</a> page splits this into two halves: <strong>discovery</strong> (so the node trusts the control plane) and <strong>TLS bootstrap</strong> (so the control plane trusts the node). The two halves need two different things:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The node fetches cluster-info</span><span class="lz-d">The node downloads the <code>cluster-info</code> ConfigMap in the <code>kube-public</code> namespace — public by default. It holds a minimal kubeconfig: the apiserver address + the CA certificate.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify the signature with the token</span><span class="lz-d">cluster-info is signed with the token itself: the signature uses the token as its key, so anyone who does not know the token cannot sign it again. A man in the middle therefore cannot change the content unnoticed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Verify the CA with the hash</span><span class="lz-d">The node computes the SHA-256 of the CA public key found in cluster-info and compares it with <code>--discovery-token-ca-cert-hash</code>. Different ⇒ stop. This is the "right building" check.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">TLS bootstrap</span><span class="lz-d">The node uses the token as initial proof to send a CSR (certificate signing request); by default the control plane auto-approves bootstrap-node CSRs. The kubelet gets its own client certificate and no longer needs the token.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The node joins</span><span class="lz-d">The kubelet registers the Node with the apiserver. The token may expire while the node stays happily in the cluster.</span></div>
</div>
<p>Why both? Like the first time you <code>ssh</code> into a VPS: the machine asks "is this fingerprint right?" — if you blindly type <code>yes</code>, an impostor in the middle gets through. The discovery hash is the fingerprint of the cluster CA, handed to you beforehand over a channel you trust. The <code>--discovery-token-unsafe-skip-ca-verification</code> flag equals typing <code>yes</code> without looking: the docs say plainly it weakens the security model because other nodes could impersonate the control plane.</p>
<div class="callout ok"><p>What exactly is the hash? Per the join page: <code>sha256:</code> + the SHA-256 (hex) of the CA certificate's <strong>Subject Public Key Info (SPKI)</strong> — it hashes the <em>public key</em>, not the whole certificate. A nice consequence: renewing the CA certificate with the <em>same key</em> keeps the hash; building a new CA (as after <code>reset</code> + a new <code>init</code>) changes it.</p></div>
<p>Run for real: openssl builds a CA like kubeadm's <code>ca.crt</code> in <code>tmp/</code>, computes the hash with the exact openssl pipeline from the docs, then Node recomputes it.</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/01-hash.mjs</code></pre>
<div class="out">== 1. CA vừa dựng (giống /etc/kubernetes/pki/ca.crt: tự ký, CN=kubernetes) ==
subject=CN=kubernetes
issuer=CN=kubernetes
notBefore=Dec  9 16:42:52 2026 GMT
notAfter=Dec  6 16:42:52 2036 GMT

== 2. Mã băm discovery — đường ống openssl của tài liệu kubeadm join ==
sha256:b29ed9c744db768633a0177699024e3658127b2d787eb31d0c79d837d06128e3

== 3. Cùng giá trị, tính bằng Node (băm khoá CÔNG KHAI dạng SPKI DER, không băm cả chứng chỉ) ==
sha256:b29ed9c744db768633a0177699024e3658127b2d787eb31d0c79d837d06128e3
openssl == node ? true

== 4. Băm CẢ CHỨNG CHỈ thì ra giá trị KHÁC (đừng nhầm với mã băm discovery) ==
sha256:05009e3e5329c0aa4505639cb2150bf012674c15ad9fd0b894de14c43c57a16b
bằng mã băm discovery? false

== 5. Dựng LẠI CA (như sau kubeadm reset rồi kubeadm init lại): hash đổi ==
sha256:ef14745762d42b43057aee02b42ed8da53ce151cb2beeabacda532d9ff8308d1
worker còn giữ hash cũ, so với CA mới: KHÔNG KHỚP → join sẽ bị từ chối

== 6. Cùng một khoá, cấp lại chứng chỉ mới (gia hạn CA): hash KHÔNG đổi ==
sha256:b29ed9c744db768633a0177699024e3658127b2d787eb31d0c79d837d06128e3
bằng hash cũ? true  (chứng chỉ khác số seri, khoá công khai y nguyên)
cùng chứng chỉ? false</div>
<p>Three visible facts: (1) openssl and Node give the <em>same</em> hash; (2) hashing the whole certificate gives a different value — a common mix-up; (3) building the CA a second time changes the hash, while re-issuing a certificate with the same key keeps it. On a real cp1 the docs' command is:</p>
<pre><code class="language-bash">openssl x509 -pubkey -in /etc/kubernetes/pki/ca.crt | openssl rsa -pubin -outform der 2&gt;/dev/null | openssl dgst -sha256 -hex | sed 's/^.* //'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> a 64-character hex string. Prefix it with <code>sha256:</code> and you have what goes into <code>--discovery-token-ca-cert-hash</code>. <strong>Done when:</strong> it matches the hash printed at the end of <code>kubeadm init</code> (or by <code>kubeadm token create --print-join-command</code>). Note: the <code>openssl rsa</code> command is right only for an RSA CA key — kubeadm's default; a CA with another key type needs a different hashing command.</p></div>
<h3>6. What a token is inside — a Secret in kube-system</h3>
<p>A token looks like <code>[a-z0-9]{6}.[a-z0-9]{16}</code>: the first six characters are the <strong>token ID</strong> (public, for lookup), the last sixteen are the <strong>token secret</strong> (confidential). Per the <a href="https://kubernetes.io/docs/reference/access-authn-authz/bootstrap-tokens/" target="_blank" rel="noopener">Bootstrap tokens</a> page, each token is a <strong>Secret</strong> of type <code>bootstrap.kubernetes.io/token</code> named <code>bootstrap-token-&lt;token-id&gt;</code> in the <code>kube-system</code> namespace, with the fields <code>token-id</code>, <code>token-secret</code>, <code>expiration</code> (RFC 3339; expired tokens are rejected for authentication), <code>usage-bootstrap-authentication</code> (usable as a bearer token to log in to the apiserver), <code>usage-bootstrap-signing</code> (usable to sign cluster-info) and <code>auth-extra-groups</code> (extra groups, which must start with <code>system:bootstrappers:</code>). <code>kubeadm init</code> creates the first token with a default TTL (time to live) of <strong>24 hours</strong>.</p>
<p>Run for real: generate a correctly formatted token, then let the <strong>kubectl client</strong> (<code>--dry-run=client</code>, no cluster needed) build exactly that Secret, read it back with js-yaml and decode the base64. The token in the output is a random illustration, it belongs to no cluster.</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/02-token.mjs</code></pre>
<div class="out">== 1. Token vừa sinh ==
so6txl.qil03b6rmxq68u3f
hợp lệ     so6txl.qil03b6rmxq68u3f
KHÔNG hợp lệ  ABCDEF.0123456789abcdef
KHÔNG hợp lệ  abcdef.0123456789abcde
KHÔNG hợp lệ  abcdef-0123456789abcdef

== 2. Secret trong kube-system do kubectl client sinh (dry-run, không cần cụm) ==
apiVersion: v1
data:
  auth-extra-groups: c3lzdGVtOmJvb3RzdHJhcHBlcnM6a3ViZWFkbTpkZWZhdWx0LW5vZGUtdG9rZW4=
  description: VGhlIGRlZmF1bHQgYm9vdHN0cmFwIHRva2VuIGdlbmVyYXRlZCBieSAna3ViZWFkbSBpbml0Jy4=
  expiration: MjAyNi0xMi0xMFQxNjowMDowMC4wMDBa
  token-id: c282dHhs
  token-secret: cWlsMDNiNnJteHE2OHUzZg==
  usage-bootstrap-authentication: dHJ1ZQ==
  usage-bootstrap-signing: dHJ1ZQ==
kind: Secret
metadata:
  name: bootstrap-token-so6txl
  namespace: kube-system
type: bootstrap.kubernetes.io/token

== 3. Đọc lại bằng js-yaml, giải base64 ==
kind=Secret name=bootstrap-token-so6txl namespace=kube-system type=bootstrap.kubernetes.io/token
auth-extra-groups            system:bootstrappers:kubeadm:default-node-token
description                  The default bootstrap token generated by 'kubeadm init'.
expiration                   2026-12-10T16:00:00.000Z
token-id                     so6txl
token-secret                 qil03b6rmxq68u3f
usage-bootstrap-authentication true
usage-bootstrap-signing      true

tên Secret = "bootstrap-token-" + token-id? true</div>
<p>Two lessons from the output: (1) an UPPERCASE token, a missing/extra character or a dash instead of the dot breaks the format — kubeadm rejects it at once; (2) <strong>a Secret is only base64, not encryption</strong>: anyone allowed to read Secrets in <code>kube-system</code> can read the token-secret. (By default Secrets sit unencrypted in etcd — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.) So a token is a <em>temporary key</em>: short TTL, never pasted into a shared chat.</p>
<h4>How cluster-info is signed — and why a man in the middle cannot change it</h4>
<p>When <code>usage-bootstrap-signing</code> is on, the bootstrap tokens page says the kubeconfig inside <code>cluster-info</code> is signed and the signature is stored under the key <code>jws-kubeconfig-&lt;token-id&gt;</code>; the signature uses the token itself as its key, so anyone who does not know the token cannot sign it again, while a client that knows the token can verify it. The simulation below reads <code>cluster.yaml</code> (a sample token store and CA) and <code>cases-join.yaml</code> (seven join attempts), uses a real keyed signature from Node but <strong>its byte-level format is not kubeadm's</strong>, and its result messages are this lesson's labels, not kubeadm's wording:</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/04-join-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/ và .../access-authn-authz/bootstrap-tokens/
Bỏ qua: không có mạng, không có CSR/TLS bootstrap thật; thông báo kết quả là nhãn của bài, KHÔNG phải câu chữ kubeadm in ra.

[worker join đúng]
  lệnh: join abcdef.0123456789abcdef --hash ĐÚNG
  → CHẤP NHẬN — token hợp lệ, CA khớp → tiếp tục TLS bootstrap (xin chứng chỉ cho kubelet)

[token hết hạn sau 24 giờ]
  lệnh: join qwerty.fedcba9876543210 --hash ĐÚNG
  → TỪ CHỐI — token hết hạn lúc 2026-12-09T08:00:00Z

[hash của cụm cũ (init lại sau reset)]
  lệnh: join abcdef.0123456789abcdef --hash SAI
  → TỪ CHỐI — mã băm CA không khớp (có thể đang nói chuyện nhầm máy)

[quên cả hash lẫn cờ unsafe]
  lệnh: join abcdef.0123456789abcdef
  → TỪ CHỐI — phải có --discovery-token-ca-cert-hash hoặc --discovery-token-unsafe-skip-ca-verification

[dùng unsafe-skip]
  lệnh: join abcdef.0123456789abcdef  --unsafe-skip
  → CHẤP NHẬN nhưng KHÔNG xác minh CA (unsafe) — máy lạ giả control plane cũng qua được

[gõ sai secret của token]
  lệnh: join abcdef.0123456789abcdee --hash ĐÚNG
  → TỪ CHỐI — token-secret sai (chữ ký cluster-info không xác minh được)

[token đã bị xoá khỏi cụm]
  lệnh: join zzzzzz.0123456789abcdef --hash ĐÚNG
  → TỪ CHỐI — token không có trong cụm (đã bị xoá hoặc chưa từng có)

khớp kỳ vọng của bài: 7/7

== Sửa kubeconfig trong cluster-info thì chữ ký vỡ ==
gốc: true
kẻ xấu đổi server sang máy khác: false
kẻ xấu KHÔNG có token-secret nên không ký lại được: chữ ký cũ không khớp nội dung mới</div>
<p>Read it case by case: expired → rejected; hash of the old cluster → rejected (exactly "reset + init again, forgot to update the hash in the join script"); neither hash nor the unsafe flag → rejected; the unsafe flag → you get in but lose the second layer of protection. The last part shows that editing the content of cluster-info (swapping the apiserver address for another machine) breaks the signature — whoever does not know the token secret cannot re-sign it.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using <code>--discovery-token-unsafe-skip-ca-verification</code> "to be quick".</strong> Every script works, until someone puts a stray machine on the same network and impersonates the control plane. The cost of the right hash is one openssl command run once on cp1 — store the hash in your documentation/pipeline variables, do not skip it.</p></div>
<h3>7. An expired token: rebuild the join command (and add a second control plane)</h3>
<p>On day two you add a worker but the old token is over 24 hours old — join is rejected (exactly the "expired token" case above). No need to init again; you only need <strong>a new token</strong> from cp1. The familiar commands, per the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-token/" target="_blank" rel="noopener">kubeadm token</a> page:</p>
<pre><code class="language-bash"># on cp1: list existing tokens (TTL and EXPIRES columns)
sudo kubeadm token list
# create a new token and print the FULL join command (CA hash included)
sudo kubeadm token create --print-join-command
# a token living 2 hours instead of 24
sudo kubeadm token create --ttl 2h --print-join-command
# only recompute the hash (you forgot to note it)
openssl x509 -pubkey -in /etc/kubernetes/pki/ca.crt | openssl rsa -pubin -outform der 2&gt;/dev/null | openssl dgst -sha256 -hex | sed 's/^.* //'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>token list</code> shows tokens with their expiry; <code>token create --print-join-command</code> prints one line starting with <code>kubeadm join &lt;IP-cp1&gt;:6443 --token … --discovery-token-ca-cert-hash sha256:…</code>. <strong>Done when:</strong> you paste that line on w2 (with <code>sudo</code>) and <code>kubectl get nodes</code> on cp1 shows the extra node w2. The <code>--ttl 0</code> flag makes a token never expire (the token page says so) — do not use it outside a lab.</p></div>
<p><strong>Adding a second control plane</strong> needs one more thing: the control-plane keys (CA, <code>sa.key</code>…) must reach the new machine. kubeadm's way: run <code>kubeadm init --upload-certs</code> or later <code>kubeadm init phase upload-certs --upload-certs</code>; the certificates are uploaded to the <code>kubeadm-certs</code> Secret (the decryption key is a 32-byte <strong>certificate key</strong>, generated by <code>kubeadm certs certificate-key</code>) and that Secret <strong>expires by itself after 2 hours</strong> per the kubeadm init page. The new machine joins with <code>--control-plane --certificate-key …</code>. Full detail in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Believing "once the token expires, nodes already joined get kicked out".</strong> No. A token is only for <em>entering</em>. After TLS bootstrap the kubelet uses its own client certificate (and rotates it, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>). Do not "renew the token" to rescue a running node — what is broken is a certificate or the kubelet, not the token.</p></div>
<h3>8. Run it step by step: build cp1 + w1 + w2</h3>
<p>Prerequisite: three VMs that passed lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> (swap off, containerd with systemd, kubeadm packages pinned). Take a <strong>snapshot</strong> (a saved state of the VM) of all three before you start — if something breaks, going back is faster than cleaning by hand. Replace <code>&lt;IP-cp1&gt;</code> with cp1's real IP.</p>
<h4>Step A — on cp1: init</h4>
<pre><code class="language-bash">sudo kubeadm config images pull
sudo kubeadm init --apiserver-advertise-address=&lt;IP-cp1&gt; --pod-network-cidr=10.244.0.0/16</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>images pull</code> fetches the control-plane images first (so a slow network does not stall the wait step). <code>init</code> goes through the phases of section 2, prints warnings/notes and ends with a success message plus two instruction blocks: how to copy <code>admin.conf</code> and a <code>kubeadm join …</code> line with token + hash. <strong>Done when:</strong> you have copied that <code>kubeadm join</code> line into your notes. The <code>--pod-network-cidr</code> flag must match the range the CNI of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> will use; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> moves these flags into a config file.</p></div>
<p><strong>Two more flags you will meet.</strong> (1) <code>--control-plane-endpoint=&lt;stable-DNS-or-IP&gt;:6443</code> sets one shared address that every node uses to find the control plane (usually a DNS name or the IP of a load balancer). A one-control-plane lab does not need it; but if the first init does not set it, adding a second control plane later is very hard, so set it from the start when you plan HA (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>). (2) <code>--ignore-preflight-errors=&lt;name,name&gt;</code> lets init continue despite exactly those preflight errors; labs and exams use it when a VM is short of resources, for example <code>--ignore-preflight-errors=NumCPU,Mem</code>. Skip only errors you understand, never use <code>all</code>, and do not use it on a real environment.</p>
<h4>Step B — on cp1: make kubectl work (per the cluster-creation page)</h4>
<pre><code class="language-bash">mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes
kubectl -n kube-system get pods
kubectl -n kube-public get configmap cluster-info
kubectl -n kube-system get secrets | grep bootstrap-token</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>get nodes</code> shows only cp1 with STATUS <code>NotReady</code> — as expected: the cluster-creation page says you must install a CNI network add-on, and CoreDNS does not start before a network exists. In <code>kube-system</code> there are pods for etcd, apiserver, controller-manager, scheduler, kube-proxy in Running and two CoreDNS pods <code>Pending</code>. About the pod names: the four control-plane pods are static pods, so they carry the node name as suffix (<code>etcd-cp1</code>, <code>kube-apiserver-cp1</code>, <code>kube-controller-manager-cp1</code>, <code>kube-scheduler-cp1</code>); kube-proxy is a DaemonSet and CoreDNS a Deployment, so they carry a random suffix (for example <code>kube-proxy-x7k2p</code>, <code>coredns-xxxxxxxxxx-abcde</code>). <code>cluster-info</code> exists in <code>kube-public</code>, and there is a Secret named <code>bootstrap-token-…</code>. <strong>Done when:</strong> you can explain why NotReady/Pending is <em>normal</em> right now (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>).</p></div>
<h4>Step C — on w1 and w2: join</h4>
<pre><code class="language-bash">sudo kubeadm join &lt;IP-cp1&gt;:6443 --token &lt;token&gt; --discovery-token-ca-cert-hash sha256:&lt;hash&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> kubeadm prints the preflight, discovery and TLS-bootstrap steps, then says the node has joined and suggests running <code>kubectl get nodes</code> on the control plane. <strong>Done when:</strong> on cp1, <code>kubectl get nodes</code> lists all three nodes (w1, w2 stay <code>NotReady</code> until a CNI exists, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). If join hangs or errors, go to section 9.</p></div>
<h4>Step D — look back at what init left behind</h4>
<pre><code class="language-bash">sudo crictl ps
sudo journalctl -u kubelet --no-pager | tail -20
kubectl -n kube-system get configmap kubeadm-config kubelet-config
kubectl describe node cp1 | grep -E "Taints|Labels" -A2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>crictl ps</code> (needs the endpoint configured, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>) shows containers for etcd, kube-apiserver, kube-controller-manager, kube-scheduler. Both ConfigMaps exist — the result of the <code>upload-config</code> phase. Node cp1 has a label of the form <code>node-role.kubernetes.io/control-plane</code> and a taint with the same key and effect <code>NoSchedule</code> (the result of <code>mark-control-plane</code>). <strong>Done when:</strong> you can tie each thing you just saw to the name of a phase in section 2.</p></div>
<h3>9. Common init/join failures — and kubeadm reset</h3>
<p>Rule: <strong>read which phase the error happened in</strong>, then use the "which phase writes what" model from sections 2–4. The table gathers the most common cases; the "check" column holds commands you run, not output that was run:</p>
<table><thead><tr><th>Symptom</th><th>Phase / step</th><th>Usual cause</th><th>Check and fix</th></tr></thead><tbody>
<tr><td>Preflight reports an error and stops</td><td>preflight</td><td>swap still on, the runtime does not answer, port 6443/10250 already taken, the directory still holds files from an earlier init</td><td>read the error line; <code>swapon --show</code>, <code>systemctl status containerd</code>, <code>ss -ltnp | grep -E "6443|10250"</code>; redo lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> or run <code>kubeadm reset</code></td></tr>
<tr><td>Preflight: <code>[ERROR NumCPU]</code> or <code>[ERROR Mem]</code> (a VM with fewer than 2 CPUs or less than about 1700 MB RAM)</td><td>preflight</td><td>a control plane needs at least 2 CPUs and about 1700 MB RAM; lab VMs are often given 1 CPU/1 GB</td><td>the right way: raise the VM CPU/RAM and run again. The quick way in a lab/exam: add <code>--ignore-preflight-errors=NumCPU,Mem</code> (skips only those two errors); on a too-weak machine etcd/apiserver may still be slow or get killed</td></tr>
<tr><td>Stuck at <code>[apiclient] Created API client, waiting for the control plane to become ready</code>, then times out</td><td>wait-control-plane</td><td>the kubelet cannot bring up the static pods: cgroup driver mismatch, image cannot be pulled, wrong manifest/certificate, wrong advertise IP</td><td><code>sudo crictl ps -a</code>; <code>sudo crictl logs &lt;apiserver-id&gt;</code>; <code>sudo journalctl -u kubelet --no-pager | tail -50</code>; fix, then <code>kubeadm reset</code> and init again</td></tr>
<tr><td><code>kubectl</code>: <code>x509: certificate signed by unknown authority</code></td><td>after init</td><td><code>~/.kube/config</code> still belongs to the OLD cluster (before reset/re-init): the CA changed</td><td>troubleshooting page: back up <code>$HOME/.kube</code>, recreate it and copy <code>/etc/kubernetes/admin.conf</code> as in step B</td></tr>
<tr><td><code>join</code> is rejected / cluster-info cannot be trusted</td><td>join: discovery</td><td>token expired or mistyped; hash of an old CA; clocks far apart</td><td><code>kubeadm token list</code> on cp1; recompute the hash (section 5); compare <code>date</code> on both machines</td></tr>
<tr><td><code>join</code> cannot reach the control plane</td><td>join: discovery</td><td>firewall/security group blocks 6443; wrong IP</td><td>from the worker: <code>nc -zv &lt;IP-cp1&gt; 6443</code>; open ports per the table in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a></td></tr>
<tr><td>after <code>join</code> the node stays <code>NotReady</code></td><td>after join</td><td>no CNI yet (normal) or a kubelet error</td><td>if no CNI yet: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>; if installed: <code>journalctl -u kubelet</code> on that node</td></tr>
<tr><td><code>reset</code> hangs after <code>[reset] Removing kubernetes-managed containers</code></td><td>reset</td><td>the runtime does not respond (per the troubleshooting page)</td><td>restart the container runtime, then run <code>kubeadm reset</code> again</td></tr>
</tbody></table>
<p>This list draws on the <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">Troubleshooting kubeadm</a> page (the code-formatted messages in column 1 are verbatim from the page) plus common causes inferred from the phase model; the page does not list every error.</p>
<h4>kubeadm reset — what it does, what it does NOT do</h4>
<p>Per the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-reset/" target="_blank" rel="noopener">kubeadm reset</a> page, it does a "best effort revert" of what <code>init</code>/<code>join</code> changed on <em>this machine</em>: it deletes the local files they created and, for a control plane, removes the stacked etcd member. But it does <strong>not</strong> clean: the iptables/nftables/IPVS rules made by kube-proxy, the CNI configuration directory <code>/etc/cni/net.d</code>, or <code>$HOME/.kube</code>; with an external etcd it does not delete data. The program below reads <code>phases.yaml</code> + <code>host-state.yaml</code> and shows what stays on the machine if init dies at phase X and what reset cleans (<strong>simulation</strong>: it keeps the rules of the kubeadm-init and kubeadm-reset pages and skips real kubeadm):</p>
<div class="out">== 2. Chết ở đâu thì để lại gì ==

== init chết ở phase "certs" ==
phase đã xong: preflight
tệp còn trên máy: 0
static pod control plane đã được sinh: chưa
chạy lại kubeadm init ngay: được, máy còn sạch

== init chết ở phase "wait-control-plane" ==
phase đã xong: preflight, certs, kubeconfig, etcd, control-plane, kubelet-start
tệp còn trên máy: 15 — vd /var/lib/kubelet/config.yaml, /var/lib/kubelet/kubeadm-flags.env
static pod control plane đã được sinh: CÓ (kubelet sẽ cố chạy chúng)
chạy lại kubeadm init ngay: preflight sẽ chặn vì tệp/thư mục đã có → cần kubeadm reset

== init chết ở phase "bootstrap-token" ==
phase đã xong: preflight, certs, kubeconfig, etcd, control-plane, kubelet-start, wait-control-plane, upload-config, mark-control-plane
tệp còn trên máy: 15 — vd /var/lib/kubelet/config.yaml, /var/lib/kubelet/kubeadm-flags.env
static pod control plane đã được sinh: CÓ (kubelet sẽ cố chạy chúng)
chạy lại kubeadm init ngay: preflight sẽ chặn vì tệp/thư mục đã có → cần kubeadm reset

== 3. kubeadm reset dọn gì, bỏ lại gì ==
dọn:
  - /etc/kubernetes/pki
  - /etc/kubernetes/manifests
  - /etc/kubernetes/*.conf
  - /var/lib/kubelet
  - /var/lib/etcd
KHÔNG dọn (bạn phải tự dọn nếu cần):
  - /etc/cni/net.d
  - luật iptables/nftables/IPVS do kube-proxy tạo
  - $HOME/.kube/config</div>
<p>The reset routine in the lab (on a worker or cp1):</p>
<pre><code class="language-bash">sudo kubeadm reset
sudo rm -rf /etc/cni/net.d
rm -rf $HOME/.kube
# leftover iptables rules: in a lab the cleanest way is to reboot the VM (or go back to the snapshot)
sudo reboot</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubeadm reset</code> asks for confirmation (unless <code>--force</code>), prints the cleanup steps and reminds you it does not clean CNI configuration, iptables and kubeconfig. <strong>Done when:</strong> after reset + reboot, <code>/etc/kubernetes/manifests</code> is empty, <code>sudo ss -ltnp | grep -E "6443|2379"</code> shows nothing, and <code>kubeadm init</code> is no longer blocked by preflight. The reset page also shows how to clear kube-proxy rules with <code>kube-proxy --cleanup</code> — in the lab we simply reboot.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking a second init (without reset) generates a new CA — or resetting + re-initialising but keeping the old join command and kubeconfig.</strong> If you run <code>kubeadm init</code> a second time <em>without reset</em>, preflight blocks it at once (the <code>manifests</code> directory, <code>/var/lib/etcd</code>, ports 6443/10250 already exist), so no new CA can be generated yet. Only after <code>kubeadm reset</code> and a fresh init do you get a NEW CA ⇒ a new hash (see the section 5 output): any worker still holding the old join command is rejected, and the old <code>~/.kube/config</code> reports x509. After rebuilding the cluster, get a NEW join command with <code>kubeadm token create --print-join-command</code> and copy <code>admin.conf</code> again.</p></div>
<h3>10. Four ways it breaks — and things that really happened</h3>
<table><thead><tr><th>How it breaks</th><th>What you see</th><th>Prevention</th></tr></thead><tbody>
<tr><td>Token expired</td><td>A join a week later is rejected</td><td>Create a new token when needed; keep the procedure for getting the join command in the runbook, not the token</td></tr>
<tr><td>Hash of an old CA</td><td>A pre-built join script is rejected after the cluster was rebuilt</td><td>The script reads the hash from cp1 each time instead of hard-coding it</td></tr>
<tr><td>Initialising again</td><td>Without reset: preflight blocks. Reset then init again: new CA ⇒ new hash, kubectl reports x509 from the old kubeconfig</td><td>Reset + clean CNI/.kube; after the new init copy admin.conf and get a new join command; use VM snapshots</td></tr>
<tr><td>"init is green" but the cluster is not usable yet</td><td>A success message, yet the node is NotReady and CoreDNS Pending</td><td>Add a post-init check (nodes Ready, CoreDNS Running) before calling it done</td></tr>
</tbody></table>
<p><strong>Real story 1 — the control-plane label renamed (Reddit, 14 March 2023).</strong> The <code>mark-control-plane</code> phase is the one that puts the label and taint on the control-plane node. According to the k8s.af catalogue, Reddit's "Pi-Day" incident happened when they upgraded a cluster 1.23 → 1.24: the label <code>node-role.kubernetes.io/master</code> no longer existed, and a Calico configuration relying on it selected the wrong nodes. The lesson here: the labels/taints init writes are an <em>implicit contract</em> your add-ons may rely on — read the release notes before upgrading (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). For the incident details read the original through the k8s.af link-card at the end.</p>
<p><strong>Real story 2 — "a green build" does not mean it runs (cuongthai.com, 18 August 2026).</strong> The backend image was built from the wrong Dockerfile: build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. Same lesson as <code>kubeadm init</code>: a tool's success message only says "the steps ran", not "the system is usable". For a cluster the gate is nodes Ready, CoreDNS Running and a test pod that runs — which is the job of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> and the chapter 2 lab.</p>
<p><strong>The attacker's corner — a token is a key to the cluster.</strong> Whoever holds a live token can log in to the apiserver as <code>system:bootstrap:&lt;token-id&gt;</code> in the group <code>system:bootstrappers</code> (bootstrap tokens page) and ask for a node certificate. Combined with <code>--discovery-token-unsafe-skip-ca-verification</code>, an impostor control plane can even capture that very token when you join. Prevention: short TTL (hours, not <code>--ttl 0</code>), never paste a token into chat/tickets, always use the hash, delete the token when done (<code>kubeadm token delete &lt;id&gt;</code>).</p>
<h3>11. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com is one VPS + Docker Compose + the <code>deploy-nha.sh</code> script: there is no "cluster", so no <code>init</code> and no <code>join</code>. But three ideas of this lesson have counterparts in how you already operate:</p>
<table><thead><tr><th>In this lesson</th><th>Equivalent at cuongthai.com</th><th>What differs</th></tr></thead><tbody>
<tr><td><code>kubeadm init</code> — one command builds the control plane, writing clear files</td><td><code>deploy-nha.sh</code> builds/swaps containers from one command in a fixed order</td><td>Your script runs on ONE machine; init builds something that must survive losing a machine (multiple control planes, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>)</td></tr>
<tr><td>Token + hash so a new node trusts the cluster</td><td>The SSH fingerprint the first time you enter the VPS; the secrets in the <code>.env</code> on the VPS</td><td>Your secrets sit in a file on one machine; a cluster token has a TTL, expires by itself, can be recreated</td></tr>
<tr><td><code>kubeadm reset</code> — back to a clean state</td><td>Starting over by recreating containers (<code>docker compose</code>) or rebuilding the VPS</td><td>Reset does not clean everything (CNI, iptables, .kube) — like Docker volumes left behind after removing a container</td></tr>
</tbody></table>
<p><strong>When is a real <code>kubeadm init</code> worth it?</strong> When you need several machines sharing one orchestration layer and the team has people able to upgrade, back up etcd and renew certificates (chapters 3–5). One VPS + Compose + a script is still enough for a web with a small team; when you want a cluster without caring for the control plane use a managed service (EKS/GKE/AKS: the provider does the <code>init</code> for you). Knowing what <code>init</code> does still helps: you can read why a managed or on-premises cluster "does not come up".</p>
<h3>12. How companies do this</h3>
<p>In the first week on a project with a self-hosted cluster (a bank, telecom, enterprise client) a DevOps intern rarely gets to <code>init</code> a real cluster — but is asked to <em>add a worker</em>, <em>fetch the join command</em>, or <em>read why a new node will not join</em>. The usual practice:</p>
<ul>
<li><strong>Configuration in Git</strong>: the init/join flags live in a kubeadm config file (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), nobody types long commands by hand; changes go through a change request.</li>
<li><strong>Automated machine setup</strong> with Ansible/Terraform/cloud-init (the infrastructure-as-code course covers this); join runs as a playbook step, the hash read from cp1 or a secrets store.</li>
<li><strong>Short-lived tokens</strong>, created on demand, never kept in documents; the control-plane certificate key is shorter still (2 hours).</li>
<li><strong>A runbook</strong> for "new node will not join": check token, hash, port 6443, system time, <code>journalctl -u kubelet</code>; and "cluster-admin only for a few people" — <code>super-admin.conf</code> stored where access is logged.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs the control plane and <code>init</code>; the team still owns add-ons, node upgrades, quotas, scheduling. Knowing init helps you see why a new node always needs a "bootstrap" step to trust the cluster and be trusted by it.</li>
</ul>
<h3>13. Exam-style tasks (practice tasks — not real exam questions)</h3>
<p>These are practice tasks written for the cluster-administration scope; real exam questions are not disclosed. Do them on your lab cluster, with a timer.</p>
<p><strong>Task A (6 minutes).</strong> The cluster has cp1, w1, w2 running. A new machine <code>w3</code> is ready (it passed lesson 2.1) but the original token has expired. Get w3 into the cluster.</p>
<pre><code class="language-bash"># on cp1
sudo kubeadm token list
sudo kubeadm token create --print-join-command
# copy the printed line and run it on w3 with sudo
# check on cp1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the printed join line carries a new <code>--token</code> and <code>--discovery-token-ca-cert-hash sha256:…</code>; after the join <code>get nodes</code> lists w3. <strong>Done when:</strong> w3 appears (NotReady is normal if no CNI yet).</p></div>
<p><strong>Task B (8 minutes).</strong> Using only <code>openssl</code> and <code>kubeadm token</code>: print the cluster CA hash, create a token living 2 hours, then assemble the full join command by hand. Afterwards delete the token you created.</p>
<pre><code class="language-bash">HASH=$(openssl x509 -pubkey -in /etc/kubernetes/pki/ca.crt | openssl rsa -pubin -outform der 2&gt;/dev/null | openssl dgst -sha256 -hex | sed 's/^.* //')
TOKEN=$(sudo kubeadm token create --ttl 2h)
echo "kubeadm join &lt;IP-cp1&gt;:6443 --token $TOKEN --discovery-token-ca-cert-hash sha256:$HASH"
sudo kubeadm token list
sudo kubeadm token delete "$TOKEN"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the <code>echo</code> line prints all three parts; <code>token list</code> shows the new token with about 2 hours left; after <code>delete</code> it disappears from the list. <strong>Done when:</strong> your computed hash equals the hash printed at the end of the cluster's <code>kubeadm init</code>.</p></div>
<p><strong>Task C (10 minutes).</strong> On w2 (already joined), run <code>kubeadm reset</code> to take it out of the worker state, clean exactly what reset does not clean, then let w2 join again with a new token. On cp1, delete the old Node object first.</p>
<pre><code class="language-bash"># on cp1
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data
kubectl delete node w2
# on w2
sudo kubeadm reset
sudo rm -rf /etc/cni/net.d
sudo reboot
# on cp1: get a fresh join command, run it on w2
sudo kubeadm token create --print-join-command</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after <code>drain</code> the pods of w2 are moved to other nodes (DaemonSets are skipped); <code>delete node</code> removes the Node from the list; after the new join w2 appears again. <strong>Done when:</strong> <code>kubectl get nodes</code> lists w2 and <code>/etc/kubernetes/manifests</code> on w2 is still empty (a worker has no control-plane static pods).</p></div>
<h3>14. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "<code>kubeadm join</code> needs a token and a discovery hash; what is each for?"</strong></p>
<ul>
<li><em>Model answer:</em> the token lets an unknown node take part in discovery and ask for a certificate (the control plane trusts the node); the hash is the SHA-256 of the CA public key so the node checks it is the right cluster before trusting it (the node trusts the control plane).</li>
<li><em>Follow-up:</em> "What if you drop the hash?" — you must add the unsafe-skip flag, and then an impostor control plane can get through.</li>
<li><em>Common mistake:</em> saying the hash is "of the token" or "of the certificate"; it is of the CA public key (SPKI).</li>
</ul>
<p><strong>Question 2 (intern/fresher) — "The token expired; how do you add a new worker?"</strong></p>
<ul>
<li><em>Model answer:</em> on the control plane run <code>kubeadm token create --print-join-command</code> and paste the printed line on the worker.</li>
<li><em>Follow-up:</em> "How long does a token live by default and why not make it permanent?" — 24 hours; a token is a key to the cluster, a permanent one makes a leak a lasting risk.</li>
<li><em>Common mistake:</em> running <code>kubeadm init</code> again to "get a new token" — breaking a running cluster.</li>
</ul>
<p><strong>Question 3 (1–2 years) — "<code>kubeadm init</code> hangs at the wait-for-control-plane step. What do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> the manifests are already written, so the kubelet is responsible for bringing up the static pods; I check <code>crictl ps -a</code> and <code>crictl logs</code> of the apiserver/etcd container, and <code>journalctl -u kubelet</code>; common causes are a cgroup-driver mismatch, an image that cannot be pulled, a wrong advertise IP. Fix, then <code>reset</code> + init again.</li>
<li><em>Follow-up:</em> "Why not kubectl?" — the apiserver is not up so kubectl cannot answer; you go down to the runtime layer.</li>
<li><em>Common mistake:</em> running init again at once without reset, getting blocked by preflight and not understanding why.</li>
</ul>
<p><strong>Question 4 (3+ years) — "How do you automate joining dozens of nodes and still stay safe?"</strong></p>
<ul>
<li><em>Model answer:</em> kubeadm configuration in Git; the pipeline gets the hash from the control plane (or a secrets store), creates a short-TTL token each time, joins, then deletes the token; no unsafe-skip and no <code>--ttl 0</code>; the control-plane certificate key is generated only when needed and expires after 2 hours; after the join a node-Ready check runs.</li>
<li><em>Follow-up:</em> "Who may read Secrets in kube-system?" — restrict with RBAC; Secrets are only base64 so encrypt at rest (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>)</li>
<li><em>Common mistake:</em> storing the token in the repo or in a shared pipeline variable for months.</li>
</ul>
<h3>15. Related knowledge — where to go next</h3>
<ul>
<li>Nodes still NotReady: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> installs a CNI.</li>
<li>Gather init/join flags into a config file kept in Git: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>.</li>
<li>Two or more control planes, <code>--upload-certs</code>: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
<li>The certificates you just saw expire after 1 year: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
<li>Control plane broken after editing a manifest: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li>Outside this course: automating machine setup with the course <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (in preparation — covered in depth there).</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your machine run <code>node chay/cka-2-2-kubeadm-init/01-hash.mjs</code> (needs openssl) and find the line "bằng hash cũ?" — explain in words why it is <code>true</code>.</li>
<li>Run <code>02-token.mjs</code> twice: different tokens, same format. Change one character of a token to uppercase and predict the result of the format check.</li>
<li>Open <code>cases-join.yaml</code>, add a case "right token, right hash but cp1 was re-initialised" (the hash of the new CA) and run <code>04-join-sim.mjs</code> to see where it is rejected.</li>
<li>On the three VMs (after a snapshot): do steps A–D of section 8, then Task A of section 13.</li>
<li>Break it on purpose: <code>kubeadm reset</code> on w1, then join with the OLD hash after you deliberately re-init cp1 — write down the error you see.</li>
</ol>
<p><strong>Done when:</strong> you have three nodes in <code>kubectl get nodes</code>, you computed the CA hash with openssl matching the one from init, and you can explain why an old join command stops working after the cluster is rebuilt.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">phase</span><span class="v">A sub-step of <code>kubeadm init</code>/<code>join</code>, runnable alone with <code>kubeadm init phase …</code>.</span></div>
  <div class="kv"><span class="k">bootstrap token</span><span class="v">A string <code>[a-z0-9]{6}.[a-z0-9]{16}</code> stored as a Secret in kube-system, default TTL 24 hours.</span></div>
  <div class="kv"><span class="k">discovery hash</span><span class="v"><code>sha256:</code> + the SHA-256 of the cluster CA public key (SPKI), letting a node verify the right cluster.</span></div>
  <div class="kv"><span class="k">cluster-info</span><span class="v">A public ConfigMap in kube-public holding a minimal kubeconfig, signed with the token.</span></div>
  <div class="kv"><span class="k">TLS bootstrap</span><span class="v">The second half of join: the node uses the token to ask for its own client certificate via a CSR.</span></div>
  <div class="kv"><span class="k">super-admin.conf</span><span class="v">A system:masters kubeconfig that bypasses authorization — for rescue only.</span></div>
  <div class="kv"><span class="k">kubeadm reset</span><span class="v">Reverts what init/join wrote on this machine; does not clean CNI, iptables, .kube.</span></div>
  <div class="kv"><span class="k">certificate key</span><span class="v">A 32-byte key decrypting the kubeadm-certs Secret when adding a control plane; the Secret expires after 2 hours.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li><code>kubeadm init</code> runs 14 phases (per the kubeadm init page for v1.37; older versions may show 13): the first only write files on this machine, from <code>upload-config</code> on it writes objects into the cluster.</li>
<li>What init leaves: <code>manifests/</code> (4 static pods), <code>pki/</code>, the <code>*.conf</code> files and <code>/var/lib/kubelet</code>; <code>super-admin.conf</code> bypasses authorization.</li>
<li>Join is two-way trust: the token (control plane trusts the node) + the CA hash (the node trusts the control plane).</li>
<li>The hash is the SHA-256 of the CA public key — a new CA changes it; do not use unsafe-skip.</li>
<li>A token lives 24 hours; when it expires use <code>kubeadm token create --print-join-command</code> — never re-init.</li>
<li><code>kubeadm reset</code> does not clean CNI, iptables, .kube — clean by hand or reboot, then get a NEW join command.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm init (kubernetes.io)</span><span class="lc-sub">The phase list, the --dry-run, --skip-phases and --upload-certs flags.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm join (kubernetes.io)</span><span class="lc-sub">Discovery, TLS bootstrap, the CA hash and the unsafe-skip flag.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-token/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm token (kubernetes.io)</span><span class="lc-sub">Token format, TTL, --print-join-command.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-reset/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm reset (kubernetes.io)</span><span class="lc-sub">What reset cleans and what it does not.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/bootstrap-tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bootstrap tokens (kubernetes.io)</span><span class="lc-sub">The bootstrap-token Secret and signing of cluster-info.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm (kubernetes.io)</span><span class="lc-sub">The cluster-building flow, admin.conf, super-admin.conf.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting kubeadm (kubernetes.io)</span><span class="lc-sub">Common errors when running init/join/reset.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including Reddit Pi-Day 2023.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · kubeadm init và join</span>
<h2>kubeadm init không phải phép màu: 14 phase ghi ra những tệp bạn đọc được, và một cái token cùng một mã băm để node khác tin cụm</h2>
<p class="lead">Node đã chuẩn bị xong (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>); giờ là lúc gõ <code>kubeadm init</code>. Bài này mở nó ra: <strong>phase</strong> (giai đoạn) nào làm gì, nó <em>thật sự ghi</em> tệp nào vào <code>/etc/kubernetes</code>, vì sao <code>kubeadm join</code> đòi cả một <strong>token</strong> (chuỗi tạm để vào cụm) lẫn một <strong>discovery hash</strong> (mã băm để worker kiểm tra đúng cụm), token hết hạn thì tạo lại lệnh join thế nào, và khi init chết giữa chừng thì <code>kubeadm reset</code> dọn được gì, bỏ lại gì. Học xong bạn dựng được control plane + hai worker, tự tính lại mã băm bằng openssl, và sửa được lỗi "join không vào".</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-2-2-kubeadm-init/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-2-2-kubeadm-init/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: cụm gồm control plane (kube-apiserver, etcd, scheduler, controller-manager) và các node chạy kubelet. Và ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Mạng 6.1 — TLS bảo đảm điều gì</a>: chứng chỉ do một CA (tổ chức cấp chứng chỉ) ký, và máy khách chỉ tin chứng chỉ khi tin CA đó. Trong khoá này: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> nói control plane tự chạy bằng static pod, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> chuẩn bị node.</p></div>
<p>Liên tưởng: bạn đã thuê ba căn phòng trống và kiểm xong (bài 2.1). Hôm nay bạn <strong>khai trương toà nhà</strong>: lập ban điều hành, làm thẻ ra vào, rồi phát <em>giấy mời</em> cho hai tầng còn lại. Giấy mời gồm hai thứ: <em>mật khẩu tạm</em> (token) và <em>ảnh con dấu của toà nhà</em> (mã băm CA) để nhân viên mới biết mình đến đúng toà nhà thật chứ không phải toà giả mạo.</p>
<p>Lab: ba máy ảo từ bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (cp1, w1, w2) đã qua bài 2.1. Máy soạn bài (macOS) không có kubeadm/kubelet nên: lệnh trên máy ảo là việc <strong>bạn gõ</strong>; phần chạy thật ở đây là <strong>openssl</strong>, <strong>kubectl client</strong> và vài <strong>mô phỏng</strong> đọc chính tệp của bài. Bài 2.3 sẽ cài CNI để node hết NotReady; bài 2.4 sẽ gom cờ vào tệp cấu hình; bài 2.5 làm control plane sẵn sàng cao.</p>
<h3>2. Bức tranh một lần init — sáu việc, mười bốn phase</h3>
<p>Trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/" target="_blank" rel="noopener">kubeadm init</a> liệt kê các phase theo đúng thứ tự chạy; ở bản v1.37 (trang đọc 09/12/2026) là <strong>14 phase</strong>, trong đó <code>upload-certs</code> là tuỳ chọn và phase cuối là <code>show-join-command</code> (in lệnh join). Bản cũ hơn có thể ít hơn (ví dụ <code>wait-control-plane</code> mới là phase riêng ở bản đủ mới), nên con số thật là khoảng 13–14 tuỳ bản: chốt bằng <code>kubeadm init --help</code> hoặc <code>kubeadm init phase --help</code> trên máy bạn. Gom lại, chúng làm sáu việc:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Kiểm phòng — preflight</span><span class="lz-d">Cổng 6443/10250 có rảnh không, swap đã tắt chưa, runtime có trả lời không, thư mục đích có trống không. Lỗi ở đây là lỗi <em>rẻ nhất</em>: chưa ghi gì.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Làm thẻ — certs, kubeconfig</span><span class="lz-d">Sinh CA và chứng chỉ, rồi các tệp kubeconfig (admin, super-admin, kubelet, controller-manager, scheduler) trên đĩa của máy này.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">Thuê nhân viên — etcd, control-plane, kubelet-start</span><span class="lz-d">Ghi manifest static pod rồi khởi động kubelet; kubelet đọc thư mục manifest và tự dựng etcd + apiserver + scheduler + controller-manager.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 4</span><span class="lz-t">Chờ — wait-control-plane</span><span class="lz-d">kubeadm đứng đợi tới khi control plane trả lời. Treo ở đây = ban điều hành không lên được (xem mục 9).</span></div>
  <div class="lz-step"><span class="lz-k">Việc 5</span><span class="lz-t">Ghi sổ vào cụm — upload-config, mark-control-plane, bootstrap-token</span><span class="lz-d">Từ đây apiserver đã sống nên kubeadm mới ghi được đối tượng: ConfigMap cấu hình, nhãn + taint cho node, và token cho node khác.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 6</span><span class="lz-t">Lắp tiện ích — kubelet-finalize, addon, show-join-command</span><span class="lz-d">Bật xoay chứng chỉ client của kubelet; cài CoreDNS và kube-proxy; cuối cùng in lệnh <code>kubeadm join</code> ra màn hình (phase này không ghi gì).</span></div>
</div>
<p>Điểm mấu chốt để nhớ: <strong>phase 1–6 chỉ ghi tệp trên đĩa máy này</strong>; kubeadm chưa nói chuyện với cụm vì cụm chưa tồn tại. Chỉ từ phase 8 trở đi mới có đối tượng nằm trong etcd. Chương trình dưới đọc <code>phases.yaml</code> của bài và in thứ tự đó.</p>
<p>Đây là <strong>mô phỏng</strong> (giữ đúng thứ tự phase theo trang kubeadm init; bỏ qua mọi hành vi thật của kubeadm, và danh sách tệp mỗi phase chỉ là phần tiêu biểu):</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/03-phases.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/ và .../kubeadm-reset/
Bỏ qua: không chạy kubeadm; danh sách tệp mỗi phase là phần tiêu biểu (không đủ từng tệp); không có etcd/kubelet thật.

== 1. 14 phase theo thứ tự (phase tuỳ chọn đánh dấu *) ==
 1. preflight            ghi máy:  0 | ghi cụm: 0 | kiểm tra trước khi triển khai (cổng, swap, runtime, thư mục phải trống)
 2. certs                ghi máy:  4 | ghi cụm: 0 | sinh CA và chứng chỉ của cụm
 3. kubeconfig           ghi máy:  5 | ghi cụm: 0 | sinh kubeconfig cho admin, super-admin, kubelet, controller-manager, scheduler
 4. etcd                 ghi máy:  1 | ghi cụm: 0 | sinh manifest static pod cho etcd cục bộ
 5. control-plane        ghi máy:  3 | ghi cụm: 0 | sinh manifest static pod cho apiserver, controller-manager, scheduler
 6. kubelet-start        ghi máy:  2 | ghi cụm: 0 | ghi cấu hình kubelet và khởi động lại kubelet
 7. wait-control-plane   ghi máy:  0 | ghi cụm: 0 | chờ control plane (static pod) lên và trả lời
 8. upload-config        ghi máy:  0 | ghi cụm: 2 | đưa cấu hình kubeadm và kubelet lên ConfigMap
 9. upload-certs*        ghi máy:  0 | ghi cụm: 1 | tải chứng chỉ control plane lên Secret kubeadm-certs (CHỈ khi có --upload-certs)
10. mark-control-plane   ghi máy:  0 | ghi cụm: 1 | gắn nhãn và taint cho node control plane để workload thường không chạy ở đó
11. bootstrap-token      ghi máy:  0 | ghi cụm: 2 | sinh bootstrap token để node khác join
12. kubelet-finalize     ghi máy:  0 | ghi cụm: 0 | cập nhật cấu hình kubelet sau TLS bootstrap (bật xoay chứng chỉ client)
13. addon                ghi máy:  0 | ghi cụm: 1 | cài add-on bắt buộc — CoreDNS và kube-proxy
14. show-join-command    ghi máy:  0 | ghi cụm: 0 | in lệnh kubeadm join (token + hash) ở cuối output; không ghi gì</div>
<p>Đọc output: cột "ghi máy" dồn hết ở bốn phase đầu (certs → kubelet-start); cột "ghi cụm" chỉ có từ <code>upload-config</code>. Phase <code>upload-certs</code> có dấu * vì chỉ chạy khi bạn truyền <code>--upload-certs</code> (dùng cho control plane thứ hai, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>).</p>
<h3>3. Chạy từng phase, thử không áp dụng, và bỏ qua phase</h3>
<p>Vì mỗi phase là một lệnh con, bạn có thể chạy riêng nó: <code>kubeadm init phase certs all</code>, <code>kubeadm init phase kubeconfig all</code>, <code>kubeadm init phase control-plane all</code>, <code>kubeadm init phase mark-control-plane --node-name …</code>… Trang tài liệu có ví dụ cho nhiều phase (preflight, kubelet-start, etcd local, control-plane, upload-config, mark-control-plane, bootstrap-token, kubelet-finalize). Ba cờ nên nhớ (theo trang kubeadm init):</p>
<table><thead><tr><th>Cờ</th><th>Tác dụng</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>--dry-run</code></td><td>Không áp dụng gì, chỉ in ra điều sẽ làm</td><td>xem trước trước khi đụng vào một máy thật</td></tr>
<tr><td><code>--skip-phases</code></td><td>Bỏ qua các phase liệt kê (tên phase lấy từ danh sách ở mục 2; trạng thái tính năng xem trang kubeadm init đúng phiên bản của bạn)</td><td>tự làm một phase bằng cách khác, vd bỏ <code>addon/kube-proxy</code> để dùng CNI thay kube-proxy (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>)</td></tr>
<tr><td><code>--upload-certs</code></td><td>Đưa chứng chỉ control plane lên Secret <code>kubeadm-certs</code></td><td>thêm control plane thứ hai (mục 7)</td></tr>
</tbody></table>
<pre><code class="language-bash"># xem trước, không ghi gì
sudo kubeadm init --dry-run --pod-network-cidr=10.244.0.0/16
# chỉ làm riêng phase chứng chỉ (vd để xem nó ghi gì vào /etc/kubernetes/pki)
sudo kubeadm init phase certs all</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có kubeadm) — trên cp1 của bạn, cần thấy:</strong> <code>--dry-run</code> in ra các bước và tệp sẽ tạo nhưng thư mục <code>/etc/kubernetes</code> vẫn chưa có tệp mới; <code>init phase certs all</code> thì ghi thật vào <code>/etc/kubernetes/pki</code>. <strong>Đạt khi:</strong> sau dry-run, <code>ls /etc/kubernetes/manifests</code> còn trống; sau <code>certs all</code>, trong <code>pki/</code> có <code>ca.crt</code>, <code>apiserver.crt</code>, <code>sa.key</code>. Nếu thử <code>certs all</code> thì sau đó nhớ <code>sudo kubeadm reset</code> (mục 9) trước khi init thật.</p></div>
<div class="callout ok"><p>Trong kỳ thi và khi gỡ lỗi, phase riêng là công cụ cứu hộ: control plane mất chứng chỉ thì chạy lại đúng <code>certs</code> hay <code>kubeconfig</code> chứ không dựng lại cả cụm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</p></div>
<h3>4. init thật sự ghi gì: /etc/kubernetes và /var/lib/kubelet</h3>
<p>Sau init, mọi thứ bạn cần hiểu về cụm nằm trên đĩa của cp1. Bản đồ (đường dẫn theo trang <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a> và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests/</span><span class="lz-v">Bốn manifest static pod: <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>. Kubelet ngó thư mục này. Sửa một dòng ở đây = kubelet tự dựng lại thành phần đó.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki/</span><span class="lz-v">CA của cụm (<code>ca.crt</code>/<code>ca.key</code>), chứng chỉ apiserver, <code>apiserver-kubelet-client</code>, CA + chứng chỉ front-proxy, thư mục <code>etcd/</code> (CA riêng của etcd, server, peer, healthcheck-client), <code>apiserver-etcd-client</code>, cặp khoá <code>sa.key</code>/<code>sa.pub</code> ký token ServiceAccount. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> đi sâu.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/*.conf</span><span class="lz-v">kubeconfig: <code>admin.conf</code>, <code>super-admin.conf</code>, <code>kubelet.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>. Mỗi tệp nhúng địa chỉ apiserver + chứng chỉ client của một "danh tính".</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/kubelet/</span><span class="lz-v"><code>config.yaml</code> (KubeletConfiguration), <code>kubeadm-flags.env</code>, và <code>pki/</code> nơi kubelet tự xoay chứng chỉ client.</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/etcd/</span><span class="lz-v">Dữ liệu etcd — "sổ cái gốc". Sao lưu ở chương 4.</span></div>
</div>
<p>Hai kubeconfig dễ nhầm. <strong>Lưu ý phiên bản:</strong> <code>super-admin.conf</code> và nhóm <code>kubeadm:cluster-admins</code> chỉ có từ kubeadm 1.29 trở lên; cụm cũ (trước 1.29) chỉ có <code>admin.conf</code> với chứng chỉ thuộc <code>system:masters</code> — tức <code>admin.conf</code> của cụm cũ <em>đã</em> bỏ qua RBAC, nên đề thi hoặc cụm cũ dùng kiểu đó là bình thường. Theo trang tạo cụm kubeadm: <code>admin.conf</code> chứa chứng chỉ có <code>O = kubeadm:cluster-admins</code>, <code>CN = kubernetes-admin</code> — nhóm này được gắn vào ClusterRole <code>cluster-admin</code>, tức vẫn đi qua RBAC (phân quyền). Còn <code>super-admin.conf</code> chứa chứng chỉ <code>O = system:masters</code>, <code>CN = kubernetes-super-admin</code>; nhóm <code>system:masters</code> là "chìa khoá phá kính": <strong>bỏ qua lớp phân quyền</strong>. Vì thế <code>super-admin.conf</code> chỉ để cứu hộ (ví dụ lỡ xoá RoleBinding của admin), không phải để dùng hằng ngày và không được copy sang laptop. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a> nói lối vào khẩn cấp.</p>
<p>Liên tưởng: <code>admin.conf</code> là thẻ của quản lý toà nhà (vẫn bị cửa từ kiểm quyền), <code>super-admin.conf</code> là chìa vạn năng cất trong két — dùng một lần là phải có biên bản.</p>
<p>Chạy trên cp1 để <em>nhìn thấy</em> (sau init):</p>
<pre><code class="language-bash">sudo ls -R /etc/kubernetes | head -40
sudo openssl x509 -noout -subject -enddate -in /etc/kubernetes/pki/ca.crt
sudo openssl x509 -noout -subject -enddate -in /etc/kubernetes/pki/apiserver.crt
sudo openssl x509 -noout -ext subjectAltName -in /etc/kubernetes/pki/apiserver.crt
sudo grep -E "advertise-address|client-ca-file|etcd-servers|service-cluster-ip-range|authorization-mode" /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>ca.crt</code> có hạn khoảng 10 năm, <code>apiserver.crt</code> chỉ khoảng 1 năm (theo trang quản lý chứng chỉ kubeadm: chứng chỉ kubeadm sinh cho thành phần hết hạn sau 1 năm, CA mặc định 10 năm). <code>subjectAltName</code> của apiserver liệt kê tên/IP mà chứng chỉ chấp nhận — gồm <code>kubernetes</code>, <code>kubernetes.default.svc</code>, IP ClusterIP đầu tiên của dải Service và IP máy. <strong>Đạt khi:</strong> bạn trỏ được từng dòng grep tới một cờ trong manifest và nói được vì sao cờ đó cần chứng chỉ/đường dẫn tương ứng.</p></div>
<h3>5. Join là hai chiều tin nhau: token cho cụm tin node, mã băm cho node tin cụm</h3>
<p>Một worker mới gõ <code>kubeadm join 10.0.0.11:6443 --token … --discovery-token-ca-cert-hash sha256:…</code>. Trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">kubeadm join</a> chia việc này làm hai nửa: <strong>discovery</strong> (khám phá — để node tin control plane) và <strong>TLS bootstrap</strong> (để control plane tin node). Hai nửa cần hai thứ khác nhau:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Node lấy cluster-info</span><span class="lz-d">Node tải ConfigMap <code>cluster-info</code> trong namespace <code>kube-public</code> — ConfigMap này được công khai mặc định. Nó chứa kubeconfig tối thiểu: địa chỉ apiserver + chứng chỉ CA.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm chữ ký bằng token</span><span class="lz-d">cluster-info được ký bằng chính token: chữ ký dùng token làm khoá, ai không biết token thì không ký lại được. Nên người đứng giữa không sửa được nội dung mà không bị lộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm CA bằng mã băm</span><span class="lz-d">Node tính SHA-256 của khoá công khai của CA trong cluster-info và so với <code>--discovery-token-ca-cert-hash</code>. Khác ⇒ dừng. Đây là chốt "đúng toà nhà".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">TLS bootstrap</span><span class="lz-d">Node dùng token làm chứng cứ ban đầu để gửi CSR (yêu cầu cấp chứng chỉ); mặc định control plane tự duyệt CSR của node bootstrap. Kubelet nhận chứng chỉ client riêng và từ đó không cần token nữa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Node vào cụm</span><span class="lz-d">Kubelet đăng ký Node với apiserver. Token có thể hết hạn mà node vẫn ở yên trong cụm.</span></div>
</div>
<p>Vì sao cần cả mã băm? Giống lần đầu bạn <code>ssh</code> vào VPS: máy hỏi "fingerprint này đúng không?" — nếu gõ <code>yes</code> bừa, kẻ giả mạo đứng giữa vẫn qua được. Mã băm discovery chính là fingerprint của CA cụm, đưa trước qua kênh bạn tin. Cờ <code>--discovery-token-unsafe-skip-ca-verification</code> tương đương gõ <code>yes</code> không nhìn: trang tài liệu ghi rõ nó làm yếu mô hình bảo mật vì node khác có thể giả danh control plane.</p>
<div class="callout ok"><p>Mã băm là gì chính xác? Theo trang join: <code>sha256:</code> + SHA-256 (viết hex) của <strong>Subject Public Key Info (SPKI)</strong> của chứng chỉ CA — tức băm <em>khoá công khai</em>, không băm cả chứng chỉ. Hệ quả hay: gia hạn chứng chỉ CA bằng <em>cùng khoá</em> thì hash không đổi; còn dựng CA mới (như sau <code>reset</code> + <code>init</code> lại) thì hash đổi.</p></div>
<p>Chạy thật: openssl dựng một CA giống <code>ca.crt</code> của kubeadm trong <code>tmp/</code>, tính hash bằng đúng đường ống openssl của tài liệu, rồi tính lại bằng Node.</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/01-hash.mjs</code></pre>
<div class="out">== 1. CA vừa dựng (giống /etc/kubernetes/pki/ca.crt: tự ký, CN=kubernetes) ==
subject=CN=kubernetes
issuer=CN=kubernetes
notBefore=Dec  9 16:42:52 2026 GMT
notAfter=Dec  6 16:42:52 2036 GMT

== 2. Mã băm discovery — đường ống openssl của tài liệu kubeadm join ==
sha256:b29ed9c744db768633a0177699024e3658127b2d787eb31d0c79d837d06128e3

== 3. Cùng giá trị, tính bằng Node (băm khoá CÔNG KHAI dạng SPKI DER, không băm cả chứng chỉ) ==
sha256:b29ed9c744db768633a0177699024e3658127b2d787eb31d0c79d837d06128e3
openssl == node ? true

== 4. Băm CẢ CHỨNG CHỈ thì ra giá trị KHÁC (đừng nhầm với mã băm discovery) ==
sha256:05009e3e5329c0aa4505639cb2150bf012674c15ad9fd0b894de14c43c57a16b
bằng mã băm discovery? false

== 5. Dựng LẠI CA (như sau kubeadm reset rồi kubeadm init lại): hash đổi ==
sha256:ef14745762d42b43057aee02b42ed8da53ce151cb2beeabacda532d9ff8308d1
worker còn giữ hash cũ, so với CA mới: KHÔNG KHỚP → join sẽ bị từ chối

== 6. Cùng một khoá, cấp lại chứng chỉ mới (gia hạn CA): hash KHÔNG đổi ==
sha256:b29ed9c744db768633a0177699024e3658127b2d787eb31d0c79d837d06128e3
bằng hash cũ? true  (chứng chỉ khác số seri, khoá công khai y nguyên)
cùng chứng chỉ? false</div>
<p>Ba điều thấy được: (1) openssl và Node ra <em>cùng</em> hash; (2) băm cả chứng chỉ ra giá trị khác — người ta hay nhầm chỗ này; (3) dựng CA lần hai là hash đổi, còn cấp lại chứng chỉ bằng cùng khoá thì hash giữ nguyên. Trên cp1 thật, lệnh tính hash của tài liệu là:</p>
<pre><code class="language-bash">openssl x509 -pubkey -in /etc/kubernetes/pki/ca.crt | openssl rsa -pubin -outform der 2&gt;/dev/null | openssl dgst -sha256 -hex | sed 's/^.* //'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> một chuỗi 64 ký tự hex. Thêm tiền tố <code>sha256:</code> là có thứ để dán vào <code>--discovery-token-ca-cert-hash</code>. <strong>Đạt khi:</strong> khớp với hash in ở cuối output của <code>kubeadm init</code> (hoặc của <code>kubeadm token create --print-join-command</code>). Lưu ý: lệnh <code>openssl rsa</code> chỉ đúng cho CA khoá RSA — mặc định của kubeadm; CA khoá loại khác cần cách băm khác.</p></div>
<h3>6. Token là gì bên trong — một Secret trong kube-system</h3>
<p>Token có dạng <code>[a-z0-9]{6}.[a-z0-9]{16}</code>: sáu ký tự đầu là <strong>token ID</strong> (công khai, để tra), mười sáu ký tự sau là <strong>token secret</strong> (bí mật). Theo trang <a href="https://kubernetes.io/docs/reference/access-authn-authz/bootstrap-tokens/" target="_blank" rel="noopener">Bootstrap tokens</a>, mỗi token là một <strong>Secret</strong> loại <code>bootstrap.kubernetes.io/token</code> tên <code>bootstrap-token-&lt;token-id&gt;</code> trong namespace <code>kube-system</code>, với các trường <code>token-id</code>, <code>token-secret</code>, <code>expiration</code> (RFC 3339; token hết hạn bị từ chối khi xác thực), <code>usage-bootstrap-authentication</code> (dùng làm bearer token đăng nhập apiserver), <code>usage-bootstrap-signing</code> (dùng ký cluster-info) và <code>auth-extra-groups</code> (nhóm thêm, phải bắt đầu bằng <code>system:bootstrappers:</code>). <code>kubeadm init</code> tạo token đầu tiên với TTL (thời gian sống) mặc định <strong>24 giờ</strong>.</p>
<p>Chạy thật: sinh một token đúng định dạng, rồi nhờ <strong>kubectl client</strong> (<code>--dry-run=client</code>, không cần cụm) dựng đúng Secret đó, đọc lại bằng js-yaml và giải base64. Token trong output là token ngẫu nhiên dùng để minh hoạ, không thuộc cụm nào.</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/02-token.mjs</code></pre>
<div class="out">== 1. Token vừa sinh ==
so6txl.qil03b6rmxq68u3f
hợp lệ     so6txl.qil03b6rmxq68u3f
KHÔNG hợp lệ  ABCDEF.0123456789abcdef
KHÔNG hợp lệ  abcdef.0123456789abcde
KHÔNG hợp lệ  abcdef-0123456789abcdef

== 2. Secret trong kube-system do kubectl client sinh (dry-run, không cần cụm) ==
apiVersion: v1
data:
  auth-extra-groups: c3lzdGVtOmJvb3RzdHJhcHBlcnM6a3ViZWFkbTpkZWZhdWx0LW5vZGUtdG9rZW4=
  description: VGhlIGRlZmF1bHQgYm9vdHN0cmFwIHRva2VuIGdlbmVyYXRlZCBieSAna3ViZWFkbSBpbml0Jy4=
  expiration: MjAyNi0xMi0xMFQxNjowMDowMC4wMDBa
  token-id: c282dHhs
  token-secret: cWlsMDNiNnJteHE2OHUzZg==
  usage-bootstrap-authentication: dHJ1ZQ==
  usage-bootstrap-signing: dHJ1ZQ==
kind: Secret
metadata:
  name: bootstrap-token-so6txl
  namespace: kube-system
type: bootstrap.kubernetes.io/token

== 3. Đọc lại bằng js-yaml, giải base64 ==
kind=Secret name=bootstrap-token-so6txl namespace=kube-system type=bootstrap.kubernetes.io/token
auth-extra-groups            system:bootstrappers:kubeadm:default-node-token
description                  The default bootstrap token generated by 'kubeadm init'.
expiration                   2026-12-10T16:00:00.000Z
token-id                     so6txl
token-secret                 qil03b6rmxq68u3f
usage-bootstrap-authentication true
usage-bootstrap-signing      true

tên Secret = "bootstrap-token-" + token-id? true</div>
<p>Hai bài học từ output: (1) token chữ HOA, thiếu/thừa ký tự hay đổi dấu chấm thành gạch ngang đều sai định dạng — kubeadm từ chối ngay; (2) <strong>Secret chỉ là base64, không phải mã hoá</strong>: ai có quyền đọc Secret trong <code>kube-system</code> là đọc được token-secret. (Mặc định Secret nằm trong etcd không mã hoá — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.) Vì vậy token là <em>chìa tạm</em>: TTL ngắn, đừng dán lên kênh chat chung.</p>
<h4>cluster-info được ký thế nào — và vì sao kẻ đứng giữa không đổi được</h4>
<p>Khi <code>usage-bootstrap-signing</code> bật, trang bootstrap tokens nói kubeconfig trong <code>cluster-info</code> được ký và chữ ký lưu ở khoá <code>jws-kubeconfig-&lt;token-id&gt;</code>; chữ ký dùng chính token làm khoá, ai không biết token thì không ký lại được, còn client biết token thì kiểm được. Chương trình mô phỏng dưới đọc <code>cluster.yaml</code> (một kho token và CA mẫu) và <code>cases-join.yaml</code> (bảy lần join), dùng phép ký có khoá thật của Node nhưng <strong>định dạng từng byte không phải của kubeadm</strong>, và thông báo kết quả là nhãn của bài chứ không phải câu chữ kubeadm in:</p>
<pre><code class="language-bash">node chay/cka-2-2-kubeadm-init/04-join-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/ và .../access-authn-authz/bootstrap-tokens/
Bỏ qua: không có mạng, không có CSR/TLS bootstrap thật; thông báo kết quả là nhãn của bài, KHÔNG phải câu chữ kubeadm in ra.

[worker join đúng]
  lệnh: join abcdef.0123456789abcdef --hash ĐÚNG
  → CHẤP NHẬN — token hợp lệ, CA khớp → tiếp tục TLS bootstrap (xin chứng chỉ cho kubelet)

[token hết hạn sau 24 giờ]
  lệnh: join qwerty.fedcba9876543210 --hash ĐÚNG
  → TỪ CHỐI — token hết hạn lúc 2026-12-09T08:00:00Z

[hash của cụm cũ (init lại sau reset)]
  lệnh: join abcdef.0123456789abcdef --hash SAI
  → TỪ CHỐI — mã băm CA không khớp (có thể đang nói chuyện nhầm máy)

[quên cả hash lẫn cờ unsafe]
  lệnh: join abcdef.0123456789abcdef
  → TỪ CHỐI — phải có --discovery-token-ca-cert-hash hoặc --discovery-token-unsafe-skip-ca-verification

[dùng unsafe-skip]
  lệnh: join abcdef.0123456789abcdef  --unsafe-skip
  → CHẤP NHẬN nhưng KHÔNG xác minh CA (unsafe) — máy lạ giả control plane cũng qua được

[gõ sai secret của token]
  lệnh: join abcdef.0123456789abcdee --hash ĐÚNG
  → TỪ CHỐI — token-secret sai (chữ ký cluster-info không xác minh được)

[token đã bị xoá khỏi cụm]
  lệnh: join zzzzzz.0123456789abcdef --hash ĐÚNG
  → TỪ CHỐI — token không có trong cụm (đã bị xoá hoặc chưa từng có)

khớp kỳ vọng của bài: 7/7

== Sửa kubeconfig trong cluster-info thì chữ ký vỡ ==
gốc: true
kẻ xấu đổi server sang máy khác: false
kẻ xấu KHÔNG có token-secret nên không ký lại được: chữ ký cũ không khớp nội dung mới</div>
<p>Đọc output theo từng ca: hết hạn → từ chối; hash của cụm cũ → từ chối (đúng tình huống "đã reset + init lại, quên đổi hash trong script join"); thiếu cả hash lẫn cờ unsafe → từ chối; có cờ unsafe → vào được nhưng bạn mất lớp bảo vệ thứ hai. Phần cuối cho thấy sửa nội dung cluster-info (đổi địa chỉ apiserver sang máy khác) làm chữ ký vỡ — kẻ không biết token-secret không ký lại được.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>--discovery-token-unsafe-skip-ca-verification</code> cho "nhanh".</strong> Script nào cũng chạy được, đến ngày ai đó đưa một máy lạ vào cùng mạng và giả control plane. Cái giá của việc lấy hash đúng là một lệnh openssl chạy một lần trên cp1 — hãy lưu hash vào tài liệu/biến của pipeline, đừng bỏ.</p></div>
<h3>7. Token hết hạn: tạo lại lệnh join (và thêm control plane thứ hai)</h3>
<p>Ngày thứ hai bạn thêm worker mà token cũ đã quá 24 giờ — join bị từ chối (đúng ca "token hết hạn" ở trên). Không cần init lại; chỉ cần <strong>một token mới</strong> từ cp1. Lệnh quen thuộc, theo trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-token/" target="_blank" rel="noopener">kubeadm token</a>:</p>
<pre><code class="language-bash"># trên cp1: xem token hiện có (cột TTL và EXPIRES)
sudo kubeadm token list
# tạo token mới và in LUÔN lệnh join đầy đủ (đã kèm hash CA)
sudo kubeadm token create --print-join-command
# muốn token sống 2 giờ thay vì 24 giờ
sudo kubeadm token create --ttl 2h --print-join-command
# chỉ muốn tính lại hash (quên ghi)
openssl x509 -pubkey -in /etc/kubernetes/pki/ca.crt | openssl rsa -pubin -outform der 2&gt;/dev/null | openssl dgst -sha256 -hex | sed 's/^.* //'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>token list</code> hiện các token cùng thời hạn; <code>token create --print-join-command</code> in một dòng bắt đầu bằng <code>kubeadm join &lt;IP-cp1&gt;:6443 --token … --discovery-token-ca-cert-hash sha256:…</code>. <strong>Đạt khi:</strong> dán dòng đó vào w2 (có <code>sudo</code>) và <code>kubectl get nodes</code> trên cp1 thấy thêm node w2. Cờ <code>--ttl 0</code> làm token không bao giờ hết hạn (trang token ghi vậy) — đừng dùng ngoài lab.</p></div>
<p><strong>Thêm control plane thứ hai</strong> cần thêm một thứ: các khoá của control plane (CA, <code>sa.key</code>…) phải tới được máy mới. Cách của kubeadm: chạy <code>kubeadm init --upload-certs</code> hoặc về sau <code>kubeadm init phase upload-certs --upload-certs</code>; chứng chỉ được đưa lên Secret <code>kubeadm-certs</code> (khoá giải mã là một <strong>certificate key</strong> 32 byte, sinh bằng <code>kubeadm certs certificate-key</code>) và Secret này <strong>tự hết hạn sau 2 giờ</strong> theo trang kubeadm init. Máy mới join bằng <code>--control-plane --certificate-key …</code>. Đầy đủ ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cho rằng "token hết hạn thì node đã join cũng bị đá ra".</strong> Không. Token chỉ dùng để <em>vào</em> cụm. Sau TLS bootstrap kubelet dùng chứng chỉ client riêng (và tự xoay, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>). Đừng "gia hạn token" để cứu một node đang chạy — thứ hỏng là chứng chỉ hoặc kubelet, không phải token.</p></div>
<h3>8. Chạy thử từng bước: dựng cp1 + w1 + w2</h3>
<p>Điều kiện: ba máy ảo đã qua bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> (swap tắt, containerd systemd, gói kubeadm đã ghim). Chụp <strong>snapshot</strong> (ảnh chụp trạng thái máy ảo) của cả ba máy trước khi bắt đầu — nếu hỏng, quay về snapshot nhanh hơn dọn tay. Thay <code>&lt;IP-cp1&gt;</code> bằng IP thật của cp1.</p>
<h4>Bước A — trên cp1: init</h4>
<pre><code class="language-bash">sudo kubeadm config images pull
sudo kubeadm init --apiserver-advertise-address=&lt;IP-cp1&gt; --pod-network-cidr=10.244.0.0/16</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>images pull</code> kéo các ảnh control plane về trước (đỡ treo ở bước chờ vì mạng chậm). <code>init</code> chạy qua các phase của mục 2, in cảnh báo/ghi chú và kết thúc bằng thông báo thành công cùng hai khối hướng dẫn: cách copy <code>admin.conf</code> và một dòng <code>kubeadm join …</code> kèm token + hash. <strong>Đạt khi:</strong> bạn chép được dòng <code>kubeadm join</code> đó ra ghi chú. Cờ <code>--pod-network-cidr</code> phải khớp dải mà CNI ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> sẽ dùng; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> chuyển các cờ này vào tệp cấu hình.</p></div>
<p><strong>Hai cờ hay gặp thêm.</strong> (1) <code>--control-plane-endpoint=&lt;DNS-hoặc-IP-ổn-định&gt;:6443</code> đặt một địa chỉ chung mà mọi node dùng để tìm control plane (thường là tên DNS hoặc IP của bộ cân bằng tải). Lab một control plane không cần; nhưng nếu lần init đầu không đặt cờ này thì sau rất khó thêm control plane thứ hai, nên hãy đặt ngay từ đầu khi bạn định làm HA (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>). (2) <code>--ignore-preflight-errors=&lt;tên,tên&gt;</code> cho init đi tiếp dù preflight báo đúng những lỗi đó; lab và đề thi hay dùng khi máy ảo thiếu tài nguyên, ví dụ <code>--ignore-preflight-errors=NumCPU,Mem</code>. Chỉ bỏ qua lỗi bạn hiểu rõ, đừng dùng <code>all</code> và đừng dùng cho môi trường thật.</p>
<h4>Bước B — trên cp1: để kubectl dùng được (theo trang tạo cụm)</h4>
<pre><code class="language-bash">mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes
kubectl -n kube-system get pods
kubectl -n kube-public get configmap cluster-info
kubectl -n kube-system get secrets | grep bootstrap-token</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>get nodes</code> chỉ thấy cp1, STATUS <code>NotReady</code> — đúng như dự kiến: trang tạo cụm nói phải cài add-on mạng CNI, và CoreDNS không khởi động trước khi có mạng. Trong <code>kube-system</code> có pod của etcd, apiserver, controller-manager, scheduler, kube-proxy ở trạng thái Running, còn hai pod CoreDNS đang <code>Pending</code>. Về tên pod: bốn pod control plane là static pod nên có hậu tố là tên node (<code>etcd-cp1</code>, <code>kube-apiserver-cp1</code>, <code>kube-controller-manager-cp1</code>, <code>kube-scheduler-cp1</code>); kube-proxy là DaemonSet và CoreDNS là Deployment nên có hậu tố ngẫu nhiên (ví dụ <code>kube-proxy-x7k2p</code>, <code>coredns-xxxxxxxxxx-abcde</code>). <code>cluster-info</code> tồn tại trong <code>kube-public</code>, và có một Secret tên <code>bootstrap-token-…</code>. <strong>Đạt khi:</strong> bạn giải thích được vì sao NotReady/Pending là <em>bình thường</em> lúc này (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>).</p></div>
<h4>Bước C — trên w1 và w2: join</h4>
<pre><code class="language-bash">sudo kubeadm join &lt;IP-cp1&gt;:6443 --token &lt;token&gt; --discovery-token-ca-cert-hash sha256:&lt;hash&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> kubeadm in các bước preflight, discovery, TLS bootstrap rồi thông báo node đã join và gợi ý chạy <code>kubectl get nodes</code> trên control plane. <strong>Đạt khi:</strong> trên cp1, <code>kubectl get nodes</code> liệt kê cả ba node (w1, w2 còn <code>NotReady</code> tới khi có CNI, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). Nếu join treo hoặc báo lỗi, chuyển sang mục 9.</p></div>
<h4>Bước D — nhìn lại những gì init để lại</h4>
<pre><code class="language-bash">sudo crictl ps
sudo journalctl -u kubelet --no-pager | tail -20
kubectl -n kube-system get configmap kubeadm-config kubelet-config
kubectl describe node cp1 | grep -E "Taints|Labels" -A2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>crictl ps</code> (cần cấu hình endpoint, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>) thấy container etcd, kube-apiserver, kube-controller-manager, kube-scheduler. Hai ConfigMap tồn tại — đó là kết quả phase <code>upload-config</code>. Node cp1 có một nhãn dạng <code>node-role.kubernetes.io/control-plane</code> và một taint cùng tên khoá với hiệu ứng <code>NoSchedule</code> (kết quả phase <code>mark-control-plane</code>). <strong>Đạt khi:</strong> bạn nối được từng thứ vừa thấy với tên một phase ở mục 2.</p></div>
<h3>9. Lỗi init/join hay gặp — và kubeadm reset</h3>
<p>Nguyên tắc: <strong>đọc xem lỗi xảy ra ở phase nào</strong> rồi dùng mô hình "phase nào ghi gì" ở mục 2–4. Bảng dưới gom các tình huống hay gặp nhất; cột "kiểm" là lệnh bạn chạy, không phải output đã chạy:</p>
<table><thead><tr><th>Triệu chứng</th><th>Phase / bước</th><th>Nguyên nhân thường gặp</th><th>Kiểm và sửa</th></tr></thead><tbody>
<tr><td>Preflight báo lỗi và dừng</td><td>preflight</td><td>swap còn bật, runtime không trả lời, cổng 6443/10250 đã bị chiếm, thư mục đã có tệp của lần init trước</td><td>đọc dòng lỗi; <code>swapon --show</code>, <code>systemctl status containerd</code>, <code>ss -ltnp | grep -E "6443|10250"</code>; làm lại bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> hoặc <code>kubeadm reset</code></td></tr>
<tr><td>Preflight: <code>[ERROR NumCPU]</code> hoặc <code>[ERROR Mem]</code> (máy ảo dưới 2 CPU hoặc dưới khoảng 1700 MB RAM)</td><td>preflight</td><td>control plane cần tối thiểu 2 CPU và khoảng 1700 MB RAM; máy ảo lab hay cấp 1 CPU/1 GB</td><td>cách đúng: tăng CPU/RAM của máy ảo rồi chạy lại. Cách nhanh trong lab/đề thi: thêm <code>--ignore-preflight-errors=NumCPU,Mem</code> (chỉ bỏ đúng hai lỗi đó); máy quá yếu thì etcd/apiserver vẫn có thể chậm hoặc bị kill</td></tr>
<tr><td>Treo ở dòng <code>[apiclient] Created API client, waiting for the control plane to become ready</code> rồi hết thời gian</td><td>wait-control-plane</td><td>kubelet không dựng được static pod: cgroup driver lệch, không kéo được ảnh, manifest/chứng chỉ sai, IP quảng bá sai</td><td><code>sudo crictl ps -a</code>; <code>sudo crictl logs &lt;id-apiserver&gt;</code>; <code>sudo journalctl -u kubelet --no-pager | tail -50</code>; sửa rồi <code>kubeadm reset</code> và init lại</td></tr>
<tr><td><code>kubectl</code>: <code>x509: certificate signed by unknown authority</code></td><td>sau init</td><td><code>~/.kube/config</code> còn của cụm CŨ (trước reset/init lại): CA đã đổi</td><td>trang troubleshooting: sao lưu <code>$HOME/.kube</code>, tạo lại và copy <code>/etc/kubernetes/admin.conf</code> như bước B</td></tr>
<tr><td><code>join</code> bị từ chối / không tin được cluster-info</td><td>join: discovery</td><td>token hết hạn hoặc gõ sai; hash của CA cũ; đồng hồ lệch quá nhiều</td><td><code>kubeadm token list</code> trên cp1; tính lại hash (mục 5); kiểm giờ <code>date</code> hai máy</td></tr>
<tr><td><code>join</code> không tới được control plane</td><td>join: discovery</td><td>tường lửa/nhóm bảo mật chặn 6443; sai IP</td><td>từ worker: <code>nc -zv &lt;IP-cp1&gt; 6443</code>; mở cổng theo bảng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a></td></tr>
<tr><td><code>join</code> xong, node cứ <code>NotReady</code></td><td>sau join</td><td>chưa cài CNI (bình thường) hoặc kubelet lỗi</td><td>nếu chưa CNI: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>; nếu đã cài: <code>journalctl -u kubelet</code> trên node đó</td></tr>
<tr><td><code>reset</code> treo sau <code>[reset] Removing kubernetes-managed containers</code></td><td>reset</td><td>runtime không phản hồi (theo trang troubleshooting)</td><td>khởi động lại container runtime rồi chạy lại <code>kubeadm reset</code></td></tr>
</tbody></table>
<p>Danh sách này lấy từ trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">Troubleshooting kubeadm</a> (các thông báo in nghiêng-mã ở cột 1 là nguyên văn theo trang) cộng với các nguyên nhân phổ biến suy ra từ mô hình phase; trang không liệt kê mọi lỗi.</p>
<h4>kubeadm reset — làm gì, KHÔNG làm gì</h4>
<p>Theo trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-reset/" target="_blank" rel="noopener">kubeadm reset</a>, nó "cố gắng hết sức hoàn tác" những thay đổi mà <code>init</code>/<code>join</code> đã làm trên <em>máy này</em>: xoá các tệp cục bộ do chúng tạo, và với control plane thì gỡ thành viên etcd chung node. Nhưng nó <strong>không</strong> dọn: luật iptables/nftables/IPVS do kube-proxy tạo, thư mục cấu hình CNI <code>/etc/cni/net.d</code>, và <code>$HOME/.kube</code>; với etcd ngoài cụm nó không xoá dữ liệu. Chương trình dưới đọc <code>phases.yaml</code> + <code>host-state.yaml</code> rồi cho biết nếu init chết ở phase X thì máy còn gì và reset dọn gì (<strong>mô phỏng</strong>: giữ quy tắc của hai trang kubeadm-init và kubeadm-reset, bỏ qua kubeadm thật):</p>
<div class="out">== 2. Chết ở đâu thì để lại gì ==

== init chết ở phase "certs" ==
phase đã xong: preflight
tệp còn trên máy: 0
static pod control plane đã được sinh: chưa
chạy lại kubeadm init ngay: được, máy còn sạch

== init chết ở phase "wait-control-plane" ==
phase đã xong: preflight, certs, kubeconfig, etcd, control-plane, kubelet-start
tệp còn trên máy: 15 — vd /var/lib/kubelet/config.yaml, /var/lib/kubelet/kubeadm-flags.env
static pod control plane đã được sinh: CÓ (kubelet sẽ cố chạy chúng)
chạy lại kubeadm init ngay: preflight sẽ chặn vì tệp/thư mục đã có → cần kubeadm reset

== init chết ở phase "bootstrap-token" ==
phase đã xong: preflight, certs, kubeconfig, etcd, control-plane, kubelet-start, wait-control-plane, upload-config, mark-control-plane
tệp còn trên máy: 15 — vd /var/lib/kubelet/config.yaml, /var/lib/kubelet/kubeadm-flags.env
static pod control plane đã được sinh: CÓ (kubelet sẽ cố chạy chúng)
chạy lại kubeadm init ngay: preflight sẽ chặn vì tệp/thư mục đã có → cần kubeadm reset

== 3. kubeadm reset dọn gì, bỏ lại gì ==
dọn:
  - /etc/kubernetes/pki
  - /etc/kubernetes/manifests
  - /etc/kubernetes/*.conf
  - /var/lib/kubelet
  - /var/lib/etcd
KHÔNG dọn (bạn phải tự dọn nếu cần):
  - /etc/cni/net.d
  - luật iptables/nftables/IPVS do kube-proxy tạo
  - $HOME/.kube/config</div>
<p>Quy trình reset trong lab (trên worker hoặc cp1):</p>
<pre><code class="language-bash">sudo kubeadm reset
sudo rm -rf /etc/cni/net.d
rm -rf $HOME/.kube
# luật iptables còn lại: cách sạch nhất trong lab là khởi động lại máy ảo (hoặc quay về snapshot)
sudo reboot</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubeadm reset</code> hỏi xác nhận (trừ khi <code>--force</code>), in các bước dọn và nhắc rằng nó không dọn cấu hình CNI, iptables và kubeconfig. <strong>Đạt khi:</strong> sau reset + reboot, <code>/etc/kubernetes/manifests</code> trống, <code>sudo ss -ltnp | grep -E "6443|2379"</code> không còn gì, và <code>kubeadm init</code> chạy lại không bị preflight chặn. Trang reset còn chỉ cách dọn luật kube-proxy bằng <code>kube-proxy --cleanup</code> — trong lab ta khởi động lại cho gọn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng init lần hai (chưa reset) sẽ sinh CA mới — hoặc reset + init lại mà vẫn dùng lệnh join và kubeconfig cũ.</strong> Nếu <em>chưa reset</em> mà chạy <code>kubeadm init</code> lần hai thì preflight chặn ngay (thư mục <code>manifests</code>, <code>/var/lib/etcd</code>, cổng 6443/10250 đã có), nên chưa thể sinh CA mới. Chỉ khi <code>kubeadm reset</code> rồi init lại mới có CA MỚI ⇒ hash mới (xem output mục 5): worker còn lệnh join cũ bị từ chối, và <code>~/.kube/config</code> cũ báo x509. Sau khi dựng lại cụm, lấy lệnh join MỚI bằng <code>kubeadm token create --print-join-command</code> và copy lại <code>admin.conf</code>.</p></div>
<h3>10. Hỏng theo bốn cách — và những chuyện có thật</h3>
<table><thead><tr><th>Cách hỏng</th><th>Biểu hiện</th><th>Phòng</th></tr></thead><tbody>
<tr><td>Token hết hạn</td><td>Join tuần sau bị từ chối</td><td>Tạo token mới khi cần; lưu quy trình lấy lệnh join trong runbook, không lưu token</td></tr>
<tr><td>Hash của CA cũ</td><td>Script join dựng sẵn bị từ chối sau khi cụm được dựng lại</td><td>Script đọc hash từ cp1 mỗi lần thay vì hard-code</td></tr>
<tr><td>Init lại</td><td>Chưa reset: preflight chặn. Reset rồi init lại: CA mới ⇒ hash mới, kubectl báo x509 vì kubeconfig cũ</td><td>Reset + dọn CNI/.kube; sau init lại thì copy admin.conf và lấy lệnh join mới; dùng snapshot máy ảo</td></tr>
<tr><td>"init xanh" nhưng cụm chưa dùng được</td><td>Thông báo thành công, mà node NotReady, CoreDNS Pending</td><td>Có bước kiểm sau init (nodes Ready, CoreDNS Running) trước khi gọi là xong</td></tr>
</tbody></table>
<p><strong>Chuyện có thật 1 — nhãn control-plane đổi tên (Reddit, 14/03/2023).</strong> Phase <code>mark-control-plane</code> chính là phase gắn nhãn và taint cho node control plane. Theo danh mục k8s.af, sự cố "Pi-Day" của Reddit xảy ra khi họ nâng cụm 1.23 → 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn nữa, và cấu hình Calico dựa vào nhãn ấy chọn nhầm. Bài học cho bài này: nhãn/taint mà init ghi là <em>hợp đồng ngầm</em> mà add-on của bạn có thể đang dựa vào — đọc ghi chú phát hành trước khi nâng cấp (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). Chi tiết sự cố: đọc bài gốc qua link-card k8s.af ở cuối bài.</p>
<p><strong>Chuyện có thật 2 — "build xanh" không có nghĩa là chạy được (cuongthai.com, 18/08/2026).</strong> Ảnh backend dựng bằng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Cùng bài học với <code>kubeadm init</code>: thông báo thành công của công cụ chỉ nói "các bước đã chạy", không nói "hệ thống dùng được". Với cụm, chốt kiểm là <code>kubectl get nodes</code> Ready, CoreDNS Running và một pod thử chạy được — đó là việc bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> và Lab chương 2 làm tiếp.</p>
<p><strong>Góc kẻ xấu — token là chìa vào cụm.</strong> Ai cầm token còn hạn có thể đăng nhập apiserver với danh tính <code>system:bootstrap:&lt;token-id&gt;</code> trong nhóm <code>system:bootstrappers</code> (trang bootstrap tokens) và xin chứng chỉ node. Nếu kèm <code>--discovery-token-unsafe-skip-ca-verification</code> thì kẻ giả control plane còn lấy được chính token đó khi bạn join. Phòng: TTL ngắn (giờ, không phải <code>--ttl 0</code>), không dán token vào chat/ticket, luôn dùng hash, xoá token khi xong (<code>kubeadm token delete &lt;id&gt;</code>).</p>
<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com là một VPS + Docker Compose + script <code>deploy-nha.sh</code>: không có "cụm", nên không có <code>init</code> và không có <code>join</code>. Nhưng ba ý của bài có bản tương đương ngay trong cách bạn vận hành:</p>
<table><thead><tr><th>Trong bài</th><th>Ở cuongthai.com tương đương</th><th>Khác ở đâu</th></tr></thead><tbody>
<tr><td><code>kubeadm init</code> — dựng control plane bằng một lệnh, ghi tệp rõ ràng</td><td><code>deploy-nha.sh</code> dựng/tráo container từ một lệnh, trình tự cố định</td><td>Script của bạn chạy trên MỘT máy; init dựng thứ phải sống sót khi mất máy (nhiều control plane, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>)</td></tr>
<tr><td>Token + hash để node lạ tin cụm</td><td>Dấu vân tay SSH lần đầu vào VPS; bí mật trong <code>.env</code> trên VPS</td><td>Bí mật của bạn nằm trong một tệp trên một máy; token của cụm có TTL, tự hết hạn, tạo lại được</td></tr>
<tr><td><code>kubeadm reset</code> — quay về trạng thái sạch</td><td>Bắt đầu lại bằng cách tạo lại container (<code>docker compose</code>) hoặc dựng lại VPS</td><td>Reset không dọn hết (CNI, iptables, .kube) — giống volume Docker còn sót sau khi xoá container</td></tr>
</tbody></table>
<p><strong>Khi nào mới đáng tự <code>kubeadm init</code>?</strong> Khi bạn cần nhiều máy cùng chạy chung một lớp điều phối và đội có người đủ sức nâng cấp, sao lưu etcd, gia hạn chứng chỉ (chương 3–5). Một VPS + Compose + script vẫn đủ cho một web có một nhóm nhỏ; còn khi cần cụm mà không muốn lo control plane thì dùng dịch vụ managed (EKS/GKE/AKS: nhà cung cấp lo <code>init</code> thay bạn). Biết <code>init</code> làm gì vẫn có ích: bạn đọc được vì sao một cụm managed hay on-premises "không lên".</p>
<h3>12. Ở công ty làm thế nào</h3>
<p>Intern DevOps tuần đầu ở dự án có cụm tự host (ngân hàng, viễn thông, khách doanh nghiệp) hiếm khi được <code>init</code> một cụm thật — nhưng sẽ được yêu cầu <em>thêm một worker</em>, <em>lấy lệnh join</em>, hoặc <em>đọc vì sao node mới không vào</em>. Cách làm quen thuộc:</p>
<ul>
<li><strong>Cấu hình trong Git</strong>: cờ init/join nằm trong tệp cấu hình kubeadm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), không ai gõ lệnh dài bằng tay; thay đổi qua change request.</li>
<li><strong>Tự động dựng máy</strong> bằng Ansible/Terraform/cloud-init (khoá infrastructure-as-code sẽ học kỹ ở đó); join chạy như một bước của playbook, hash đọc từ cp1 hoặc kho bí mật.</li>
<li><strong>Token ngắn hạn</strong>, tạo theo yêu cầu, không lưu trong tài liệu; certificate key của control plane còn ngắn hơn (2 giờ).</li>
<li><strong>Runbook</strong> cho "node mới không join": kiểm token, hash, cổng 6443, giờ hệ thống, <code>journalctl -u kubelet</code>; và "quyền cluster-admin chỉ vài người" — <code>super-admin.conf</code> cất ở nơi có ghi nhận truy cập.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): nhà cung cấp lo control plane và <code>init</code>; đội vẫn lo add-on, nâng cấp node, quota, lập lịch. Biết init giúp bạn hiểu vì sao một node mới luôn cần một bước "bootstrap" để tin cụm và được cụm tin.</li>
</ul>
<h3>13. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Đây là bài tập luyện tự soạn theo phạm vi quản trị cụm; đề thi thật không được lộ. Làm trên cụm lab của bạn, bấm giờ.</p>
<p><strong>Tác vụ A (6 phút).</strong> Cụm có cp1, w1, w2 đang chạy. Một máy mới <code>w3</code> sẵn sàng (đã qua bài 2.1) nhưng token ban đầu đã hết hạn. Đưa w3 vào cụm.</p>
<pre><code class="language-bash"># trên cp1
sudo kubeadm token list
sudo kubeadm token create --print-join-command
# copy dòng in ra, chạy trên w3 với sudo
# kiểm trên cp1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> dòng join in ra có <code>--token</code> mới và <code>--discovery-token-ca-cert-hash sha256:…</code>; sau join, <code>get nodes</code> liệt kê w3. <strong>Đạt khi:</strong> w3 xuất hiện (NotReady là bình thường nếu chưa CNI).</p></div>
<p><strong>Tác vụ B (8 phút).</strong> Chỉ dùng <code>openssl</code> và <code>kubeadm token</code>: in hash CA của cụm, tạo token sống 2 giờ, rồi ghép tay lệnh join đầy đủ. Sau đó xoá token vừa tạo.</p>
<pre><code class="language-bash">HASH=$(openssl x509 -pubkey -in /etc/kubernetes/pki/ca.crt | openssl rsa -pubin -outform der 2&gt;/dev/null | openssl dgst -sha256 -hex | sed 's/^.* //')
TOKEN=$(sudo kubeadm token create --ttl 2h)
echo "kubeadm join &lt;IP-cp1&gt;:6443 --token $TOKEN --discovery-token-ca-cert-hash sha256:$HASH"
sudo kubeadm token list
sudo kubeadm token delete "$TOKEN"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> dòng <code>echo</code> in đủ ba phần; <code>token list</code> cho thấy token mới với thời hạn khoảng 2 giờ; sau <code>delete</code>, token biến mất khỏi danh sách. <strong>Đạt khi:</strong> hash bạn tính khớp hash in ở cuối <code>kubeadm init</code> của cụm.</p></div>
<p><strong>Tác vụ C (10 phút).</strong> Trên w2 (đã join), chạy <code>kubeadm reset</code> để đưa nó ra khỏi trạng thái worker, dọn đúng những gì reset không dọn, rồi cho w2 join lại bằng một token mới. Trên cp1, xoá đối tượng Node cũ trước.</p>
<pre><code class="language-bash"># trên cp1
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data
kubectl delete node w2
# trên w2
sudo kubeadm reset
sudo rm -rf /etc/cni/net.d
sudo reboot
# trên cp1: lấy lệnh join mới, chạy trên w2
sudo kubeadm token create --print-join-command</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> sau <code>drain</code> các pod của w2 được mời sang node khác (DaemonSet bị bỏ qua); <code>delete node</code> xoá Node khỏi danh sách; sau join lại, w2 xuất hiện lại. <strong>Đạt khi:</strong> <code>kubectl get nodes</code> có w2 và <code>/etc/kubernetes/manifests</code> trên w2 vẫn trống (worker không có static pod control plane).</p></div>
<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Lệnh <code>kubeadm join</code> cần token và discovery hash; mỗi thứ để làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> token cho phép node lạ <em>vào</em> bước khám phá và xin chứng chỉ (control plane tin node); hash là SHA-256 khoá công khai của CA để node kiểm đúng cụm trước khi tin (node tin control plane).</li>
<li><em>Đào sâu:</em> "Bỏ hash thì sao?" — phải thêm cờ unsafe-skip, và khi đó kẻ giả control plane có thể qua mặt.</li>
<li><em>Lỗi hay gặp:</em> nói hash là "hash của token" hoặc "của chứng chỉ"; đúng là của khoá công khai (SPKI) của CA.</li>
</ul>
<p><strong>Câu 2 (intern/fresher) — "Token đã hết hạn, bạn thêm worker mới thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> trên control plane chạy <code>kubeadm token create --print-join-command</code>, dán dòng in ra vào worker.</li>
<li><em>Đào sâu:</em> "Token mặc định sống bao lâu và vì sao không đặt vĩnh viễn?" — 24 giờ; token là chìa vào cụm, vĩnh viễn thì rò rỉ là rủi ro kéo dài.</li>
<li><em>Lỗi hay gặp:</em> chạy lại <code>kubeadm init</code> để "lấy token mới" — làm hỏng cụm đang chạy.</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "<code>kubeadm init</code> treo ở bước chờ control plane. Bạn làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> manifest đã được ghi, nên kubelet có nhiệm vụ dựng static pod; tôi xem <code>crictl ps -a</code> và <code>crictl logs</code> của container apiserver/etcd, và <code>journalctl -u kubelet</code>; nguyên nhân hay gặp là cgroup driver lệch, ảnh không kéo được, IP quảng bá sai. Sửa rồi <code>reset</code> + init lại.</li>
<li><em>Đào sâu:</em> "Sao không dùng kubectl?" — apiserver chưa lên nên kubectl không trả lời; phải xuống tầng runtime.</li>
<li><em>Lỗi hay gặp:</em> chạy init lại ngay mà không reset, bị preflight chặn rồi không hiểu vì sao.</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Bạn tự động hoá join cho hàng chục node mà vẫn an toàn thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> cấu hình kubeadm trong Git; pipeline lấy hash từ control plane (hoặc kho bí mật), tạo token TTL ngắn mỗi lần, join, rồi xoá token; không dùng unsafe-skip hay <code>--ttl 0</code>; certificate key của control plane chỉ sinh khi cần và tự hết hạn sau 2 giờ; sau join có bước kiểm node Ready.</li>
<li><em>Đào sâu:</em> "Ai được đọc Secret trong kube-system?" — hạn chế bằng RBAC; Secret chỉ là base64 nên cần mã hoá khi lưu (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>)</li>
<li><em>Lỗi hay gặp:</em> lưu token vào repo hoặc biến môi trường pipeline dùng chung nhiều tháng.</li>
</ul>
<h3>15. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Node vẫn NotReady: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> cài CNI.</li>
<li>Gom cờ init/join thành tệp cấu hình đưa vào Git: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>.</li>
<li>Hai control plane trở lên, <code>--upload-certs</code>: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
<li>Các chứng chỉ vừa thấy hết hạn sau 1 năm: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
<li>Control plane hỏng sau khi sửa manifest: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li>Bên ngoài khoá này: tự động dựng máy với khoá <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (đang soạn — sẽ học kỹ ở đó).</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên máy bạn, ở thư mục gốc của làn bài, chạy <code>node chay/cka-2-2-kubeadm-init/01-hash.mjs</code> (cần openssl) và tìm dòng "bằng hash cũ?" — giải thích bằng lời vì sao <code>true</code>.</li>
<li>Chạy <code>02-token.mjs</code> hai lần: token khác nhau nhưng định dạng giống nhau. Đổi một ký tự trong token thành chữ hoa và đoán kết quả của phép kiểm định dạng.</li>
<li>Mở <code>cases-join.yaml</code>, thêm một ca "token đúng, hash đúng nhưng cp1 đã init lại" (hash của CA mới) và chạy <code>04-join-sim.mjs</code> để xem nó bị từ chối ở đâu.</li>
<li>Trên ba máy ảo (sau snapshot): làm Bước A–D của mục 8, rồi Tác vụ A ở mục 13.</li>
<li>Phá có chủ ý: <code>kubeadm reset</code> trên w1, join lại bằng hash CŨ sau khi bạn cố tình init lại cp1 — ghi lại lỗi bạn thấy.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có ba node trong <code>kubectl get nodes</code>, tính được hash CA bằng openssl khớp với hash của init, và giải thích được vì sao lệnh join cũ không dùng được sau khi cụm được dựng lại.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">phase (giai đoạn)</span><span class="v">Một bước con của <code>kubeadm init</code>/<code>join</code>, chạy riêng được bằng <code>kubeadm init phase …</code>.</span></div>
  <div class="kv"><span class="k">bootstrap token (token khởi tạo)</span><span class="v">Chuỗi <code>[a-z0-9]{6}.[a-z0-9]{16}</code>, lưu thành Secret trong kube-system, TTL mặc định 24 giờ.</span></div>
  <div class="kv"><span class="k">discovery hash (mã băm discovery)</span><span class="v"><code>sha256:</code> + SHA-256 của khoá công khai (SPKI) của CA cụm, để node kiểm đúng cụm.</span></div>
  <div class="kv"><span class="k">cluster-info</span><span class="v">ConfigMap công khai trong kube-public chứa kubeconfig tối thiểu, được ký bằng token.</span></div>
  <div class="kv"><span class="k">TLS bootstrap</span><span class="v">Nửa sau của join: node dùng token để xin chứng chỉ client riêng qua CSR.</span></div>
  <div class="kv"><span class="k">super-admin.conf</span><span class="v">kubeconfig nhóm system:masters, bỏ qua phân quyền — chỉ để cứu hộ.</span></div>
  <div class="kv"><span class="k">kubeadm reset</span><span class="v">Hoàn tác phần init/join đã ghi trên máy này; không dọn CNI, iptables, .kube.</span></div>
  <div class="kv"><span class="k">certificate key (khoá chứng chỉ)</span><span class="v">Khoá 32 byte giải mã Secret kubeadm-certs khi thêm control plane; Secret hết hạn sau 2 giờ.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li><code>kubeadm init</code> chạy 14 phase (theo trang kubeadm init v1.37; bản cũ có thể 13): các phase đầu chỉ ghi tệp lên đĩa máy này, từ <code>upload-config</code> mới ghi đối tượng vào cụm.</li>
<li>Dấu vết của init: <code>manifests/</code> (4 static pod), <code>pki/</code>, các <code>*.conf</code> và <code>/var/lib/kubelet</code>; <code>super-admin.conf</code> bỏ qua phân quyền.</li>
<li>Join tin nhau hai chiều: token (control plane tin node) + hash CA (node tin control plane).</li>
<li>Hash là SHA-256 của khoá công khai CA — dựng CA mới thì hash đổi, đừng dùng unsafe-skip.</li>
<li>Token sống 24 giờ; hết hạn thì <code>kubeadm token create --print-join-command</code> — không init lại.</li>
<li><code>kubeadm reset</code> không dọn CNI, iptables, .kube — dọn tay hoặc khởi động lại, rồi lấy lệnh join MỚI.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm init (kubernetes.io)</span><span class="lc-sub">Danh sách phase, cờ --dry-run, --skip-phases, --upload-certs.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm join (kubernetes.io)</span><span class="lc-sub">Discovery, TLS bootstrap, mã băm CA và cờ unsafe-skip.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-token/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm token (kubernetes.io)</span><span class="lc-sub">Định dạng token, TTL, --print-join-command.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-reset/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm reset (kubernetes.io)</span><span class="lc-sub">Reset dọn gì, không dọn gì.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/bootstrap-tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bootstrap tokens (kubernetes.io)</span><span class="lc-sub">Secret bootstrap-token và việc ký cluster-info.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm (kubernetes.io)</span><span class="lc-sub">Quy trình dựng cụm, admin.conf, super-admin.conf.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting kubeadm (kubernetes.io)</span><span class="lc-sub">Các lỗi thường gặp khi init/join/reset.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, có vụ Reddit Pi-Day 2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Installing a CNI plugin: why nodes stay NotReady until you do|||2.3 — Cài plugin CNI: vì sao node cứ NotReady tới khi bạn cài",
      slug: "cka-2-3-cni-dau-tien",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải thích vì sao node NotReady và CoreDNS Pending sau kubeadm init, dải Pod CIDR phải khớp giữa kubeadm và CNI, cài Calico hoặc Cilium và kiểm pod-to-pod qua hai node — có mô phỏng và demo sed/kubectl/js-yaml chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · The CNI plugin</span>
<h2>NotReady after kubeadm init is not a bug: the cluster has no network for pods yet, and the pod IP range must match on both sides</h2>
<p class="lead">You just built the control plane and joined two workers (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>), ran <code>kubectl get nodes</code> and saw all three nodes <strong>NotReady</strong> while CoreDNS sits <strong>Pending</strong>. This lesson explains why that is normal, why the <strong>CNI</strong> (Container Network Interface) is the missing piece, why the <strong>Pod CIDR</strong> (the range of IP addresses reserved for pods) must <em>match</em> between kubeadm and the plugin, how to install Calico or Cilium, and how to check that a pod can talk to a pod on another node. After it you can bring three nodes to <strong>Ready</strong>, read the reason when they are not, and spot an IP range that is mismatched or overlapping.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-2-3-cni-dau-tien/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-2-3-cni-dau-tien/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: a cluster has a control plane and nodes; in kube-system there is a <em>CNI plugin</em> (a network extension: gives pods IPs and links the nodes) and CoreDNS (internal DNS). In that course the kind cluster already had networking; this time you built the cluster yourself, so <strong>you</strong> must install the network part — kubeadm deliberately does not do it for you.</p></div>
<p>An everyday picture: in lesson 2.2 you opened the building, the executive office is seated, the other two floors got their badges. But <strong>no pipes connect the rooms yet</strong>: a new employee (pod) has no extension number and cannot call anyone. The floor manager (kubelet) looks around, sees no pipes, and reports "this floor is not ready for guests" — that is NotReady. The CNI is that set of pipes.</p>
<p>This lesson sits exactly between building a cluster (chapter 2) and cluster networking (chapter 6): here you <strong>install and verify</strong> the pod network; how the Kubernetes network model and the CNI specification work in more depth is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>; choosing and operating Calico/Cilium/Flannel is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>; CoreDNS is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>. A method for debugging NotReady nodes is in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>. Lab: the three VMs cp1, w1, w2 (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>) already init-ed and joined. The authoring machine (macOS) has no cluster, so: commands on the VMs are things <strong>you type</strong>; what runs for real here is the <strong>kubectl client</strong>, <strong>sed</strong>, <strong>js-yaml</strong> and a few <strong>simulations</strong> reading this lesson's own files.</p>
<h3>2. Why NotReady: the chain from the runtime to a taint to CoreDNS</h3>
<p>The <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a> page says it bluntly: you <strong>must</strong> deploy a CNI-based Pod network add-on so pods can talk to each other, and <em>"CoreDNS will not start up before a network is installed"</em>. Calico's quickstart warns the same: after you build the cluster, nodes stay NotReady until you configure networking — do not wait for them to become Ready. The cause-and-effect chain goes like this:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The runtime has no CNI configuration</span><span class="lz-d">containerd looks for network configuration files in <code>/etc/cni/net.d</code> (by default) — the directory is empty because nobody installed a CNI.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The kubelet reports the network is not ready</span><span class="lz-d">The runtime answers "network not ready", so the kubelet sets the node's <code>Ready=False</code> condition. The wording you often see in <code>kubectl describe node</code> is "container runtime network not ready … cni plugin not initialized" (exact text changes between versions).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The node controller adds a taint</span><span class="lz-d">When Ready=False, the node controller adds the <code>node.kubernetes.io/not-ready</code> taint (per the Taints and Tolerations page). In reality the node controller adds both an <code>effect: NoSchedule</code> and an <code>effect: NoExecute</code> version (NoExecute also evicts running pods that do not tolerate it); CoreDNS is Pending because of the <code>NoSchedule</code> one — the simulation below prints only that one.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The scheduler filters the node out</span><span class="lz-d">Ordinary pods do not tolerate this taint, so every node is filtered out — CoreDNS lands here and stays <strong>Pending</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Install the CNI → the loop reverses</span><span class="lz-d">The CNI DaemonSet runs on the node's own network (hostNetwork) and tolerates broadly, so it can still start; it writes the CNI configuration file → the runtime is ready → the node is Ready → the taint disappears → CoreDNS is scheduled and runs.</span></div>
</div>
<p>An easy misunderstanding: <strong>the control plane keeps running</strong> even when nodes are NotReady, because its static pods (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>) use the host's own network (hostNetwork) and need no CNI; so does kube-proxy. That is why <code>kubectl</code> still answers normally — NotReady does not mean "the cluster is dead", it means "no ordinary pod can be accepted yet".</p>
<p>The program below is a <strong>simulation</strong>: it reads <code>node-stages.yaml</code> and applies the taint/toleration rule to CoreDNS across three stages (just after init, after join, after the CNI). It keeps the rule "a pod that does not tolerate a taint is filtered out" and <em>skips</em> the real scheduler/kubelet; the CoreDNS toleration list in the file is this lesson's own data — you check the real one with the command in section 8.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/03-notready-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: "Creating a cluster with kubeadm" (CoreDNS không chạy trước khi có mạng pod), "Taints and Tolerations" (taint node.kubernetes.io/not-ready do node controller gắn khi Ready=False; pod không dung thứ thì bị lọc khỏi node) và "Network Plugins" (runtime nạp cấu hình CNI từ /etc/cni/net.d)
BỎ QUA: kube-scheduler thật, kubelet thật, chấm điểm node, thời gian chờ giữa các bước.

--- Giai đoạn 1: vừa xong kubeadm init (chỉ có cp1)
   node cp1: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node-role.kubernetes.io/control-plane:NoSchedule, node.kubernetes.io/not-ready:NoSchedule
   pod static của control plane (hostNetwork, không qua scheduler): Running
   kube-proxy (DaemonSet, hostNetwork): Running
   DaemonSet của CNI: chưa có (chưa ai cài)
   coredns-1: Pending — lọc TaintToleration loại cả 1 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule
   coredns-2: Pending — lọc TaintToleration loại cả 1 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule

--- Giai đoạn 2: đã join w1 và w2
   node cp1: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node-role.kubernetes.io/control-plane:NoSchedule, node.kubernetes.io/not-ready:NoSchedule
   node w1: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node.kubernetes.io/not-ready:NoSchedule
   node w2: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node.kubernetes.io/not-ready:NoSchedule
   pod static của control plane (hostNetwork, không qua scheduler): Running
   kube-proxy (DaemonSet, hostNetwork): Running
   DaemonSet của CNI: chưa có (chưa ai cài)
   coredns-1: Pending — lọc TaintToleration loại cả 3 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule
   coredns-2: Pending — lọc TaintToleration loại cả 3 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule

--- Giai đoạn 3: đã kubectl create tài liệu CNI — DaemonSet của CNI lên từng node và ghi tệp cấu hình
   node cp1: Ready=True; taint: node-role.kubernetes.io/control-plane:NoSchedule
   node w1: Ready=True; taint: (không)
   node w2: Ready=True; taint: (không)
   pod static của control plane (hostNetwork, không qua scheduler): Running
   kube-proxy (DaemonSet, hostNetwork): Running
   DaemonSet của CNI (hostNetwork, dung thứ mọi taint): lên được trên 3 node → ghi tệp cấu hình CNI
   coredns-1: Running (xếp được lên cp1, w1, w2; sandbox xin IP từ CNI thành công)
   coredns-2: Running (xếp được lên cp1, w1, w2; sandbox xin IP từ CNI thành công)</div>
<p>Reading the output: in stages 1 and 2 the only thing separating "Pending" from "Running" is one <code>not-ready</code> taint line; in stage 3, once the CNI is ready, that taint disappears and CoreDNS can be scheduled. The <code>control-plane</code> taint is not the culprit: CoreDNS tolerates it (in this lesson's data), so even cp1 accepts CoreDNS once it is Ready.</p>
<h3>3. What a CNI really is: a program that gets called, not a service</h3>
<p>CNI is a <strong>specification</strong> (a written convention): when a pod needs networking, the <strong>runtime</strong> (containerd) runs an <em>executable</em> found in <code>/opt/cni/bin</code>, passes the command in <strong>environment variables</strong> (<code>CNI_COMMAND</code> is <code>ADD</code> to attach, <code>DEL</code> to detach, <code>CHECK</code> to verify; plus <code>CNI_CONTAINERID</code>, <code>CNI_NETNS</code>, <code>CNI_IFNAME</code>, <code>CNI_ARGS</code>…), passes the <strong>JSON configuration on stdin</strong>, and reads the JSON result from <strong>stdout</strong> (IP address, gateway, routes). Per the <a href="https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" target="_blank" rel="noopener">Network Plugins</a> page, the configuration lives in <code>/etc/cni/net.d</code> and the executables in <code>/opt/cni/bin</code> by default; since Kubernetes 1.24 the kubelet no longer manages CNI — that is the container runtime's job. Each time a pod is created (or deleted), the rough chain is:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">the kubelet asks the runtime to build the pod's "sandbox"</div><div class="lz-nsub">The sandbox is the network namespace shared by all containers of the pod — through the CRI (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">the runtime reads the CNI configuration file</div><div class="lz-nsub">It picks a file in <code>/etc/cni/net.d</code>. Per containerd's configuration docs, by default it loads only <strong>one</strong> file (<code>max_conf_num = 1</code>), ordered by name — which is why many CNIs name theirs with a leading number like <code>10-…</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">the runtime calls the plugin with <code>CNI_COMMAND=ADD</code></div><div class="lz-nsub">The plugin creates a virtual network card pair (veth) linking the pod's netns to the node, asks <em>IPAM</em> (IP Address Management — the address allocator) for an IP, then prints the JSON result.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">the pod has an IP</div><div class="lz-nsub">The kubelet writes the IP into the pod status. When the pod is deleted the runtime calls <code>DEL</code> → the IP is returned.</div></div></div>
</div>
<p>After the install (section 7) you can see the CNI's result yourself on the node: <code>ls /etc/cni/net.d</code> now shows a configuration file such as <code>10-calico.conflist</code> (the directory was empty before), and <code>ls /opt/cni/bin</code> lists the plugin programs (for example <code>calico</code>, <code>calico-ipam</code>, plus <code>loopback</code>…). File names and the program list depend on the CNI and version — check on your own machine.</p>
<p>The next program is a <strong>simulation of that contract</strong> with a toy plugin (<code>toy-cni-plugin.mjs</code>). The plugin process really runs through <code>child_process</code> and follows the environment-variable + stdin + stdout protocol, but it <em>creates no veth, touches no network namespace, routes nothing</em> — it only hands out IPs from <code>10.244.1.0/24</code>. Notice three things: IPs are handed out in order, the IP of <code>sandbox-bbb</code> is reused after <code>DEL</code>, and a missing environment variable makes the plugin return a JSON error with a non-zero exit code.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/04-cni-contract.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — giữ hợp đồng theo đặc tả CNI: lệnh trong biến CNI_COMMAND, cấu hình JSON qua stdin, kết quả JSON qua stdout; runtime nạp tệp cấu hình theo thứ tự tên trong thư mục conf
BỎ QUA: không tạo veth/bridge, không đụng network namespace, không định tuyến, không kiểm tra phiên bản đặc tả.
thư mục cấu hình giả = chay/cka-2-3-cni-dau-tien; tệp *.conflist tìm thấy (theo thứ tự tên): 10-toy.conflist; nạp tệp đầu = 10-toy.conflist

$ CNI_COMMAND=VERSION  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","supportedVersions":["0.4.0","1.0.0"]}

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-aaa  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-aaa"}],"ips":[{"address":"10.244.1.2/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-bbb  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-bbb"}],"ips":[{"address":"10.244.1.3/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-ccc  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-ccc"}],"ips":[{"address":"10.244.1.4/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=DEL CNI_CONTAINERID=sandbox-bbb  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout=(trống)

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-ddd  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-ddd"}],"ips":[{"address":"10.244.1.3/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=ADD  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=1 stdout={"cniVersion":"1.0.0","code":100,"msg":"toy-bridge: thiếu CNI_CONTAINERID"}

$ CNI_COMMAND=CHECKX CNI_CONTAINERID=sandbox-aaa  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=1 stdout={"cniVersion":"1.0.0","code":100,"msg":"toy-bridge: lệnh CNI_COMMAND không hỗ trợ: CHECKX"}</div>
<p>Real plugins (Calico, Cilium…) do far more — but the surface towards the runtime is identical: the command comes in through the environment, the result goes out as JSON. That is also why you can swap the CNI without changing the kubelet or containerd.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — two CNIs at once, or a leftover CNI file.</strong> a cluster should have only <strong>one</strong> pod network (the kubeadm cluster page: "install only one Pod network per cluster"). A machine that ran another CNI, or just ran <code>kubeadm reset</code> (reset does <em>not</em> clean <code>/etc/cni/net.d</code> — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>), may still hold an old file; because the runtime loads files in name order, an older file sorted first can win. Before installing a new CNI: <code>ls /etc/cni/net.d</code> and leave only what you intend to use.</p></div>
<h3>4. The Pod CIDR must match: three address ranges that must not overlap</h3>
<p>A cluster has three different "address zones", and many first-time network bugs come from them overlapping or disagreeing:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">The hosts' network (nodes)</span><span class="lz-v">The real addresses of cp1/w1/w2 in the lab, e.g. <code>192.168.56.0/24</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>). Outside Kubernetes' control.</span></div>
  <div class="lz-layer"><span class="lz-k">The Service range (<code>serviceSubnet</code>)</span><span class="lz-v">Virtual addresses for Service ClusterIPs, kubeadm default <code>10.96.0.0/12</code>. Attached to no network card; kube-proxy turns it into forwarding rules (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">The Pod range (<code>podSubnet</code>)</span><span class="lz-v">Where every pod gets its IP — e.g. the lab's <code>10.244.0.0/16</code>. Cut into smaller ranges per node.</span></div>
</div>
<p><strong>Match what with what?</strong> When <code>kubeadm init</code> receives <code>--pod-network-cidr</code> or <code>networking.podSubnet</code> in the config file (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> covers that file), kubeadm passes the range to the kube-controller-manager as the cluster range; the controller splits it into sub-ranges per node — by default one <code>/24</code> per node for IPv4 (the <code>--node-cidr-mask-size</code> option on the <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" target="_blank" rel="noopener">kube-controller-manager</a> page). You can see the result on each node at <code>.spec.podCIDR</code>. The CNI side has its own setting for its IP range: Calico calls it an <strong>IP pool</strong> (<code>cidr</code> in the <code>Installation</code> resource), Cilium (default <em>cluster-pool</em> mode) calls it <code>clusterPoolIPv4PodCIDRList</code> with <code>clusterPoolIPv4MaskSize</code> (Cilium's IPAM page). The kubeadm cluster page is explicit: if the CNI's preferred range collides with your networks, choose another range and use the <strong>same value</strong> in <code>--pod-network-cidr</code> <em>and</em> in the plugin's YAML — and "your Pod network must not overlap with any of the host networks".</p>
<div class="callout ok"><p>With Calico, by default the installer (operator) uses Calico's own IPAM and hands out IPs in blocks from the IP pool (the sample file has <code>blockSize: 26</code>), so the controller-manager's one-<code>/24</code>-per-node is not the main way IPs are allocated. Matching the ranges is still the safe rule: it keeps every component of the cluster in agreement about "what the pod range is" and avoids collisions later. How Cilium/Calico allocate IPs in detail is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>.</p></div>
<p>The program below is a <strong>simulation</strong> that checks those three rules on five scenarios: A reads <em>two real files of this lesson</em> (<code>kubeadm-config.yaml</code> and <code>calico-installation.yaml</code>), B–E come from <code>scenarios.yaml</code>. It only does address arithmetic; it knows nothing about how a real CNI allocates IPs.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/01-cidr-check.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io "Creating a cluster with kubeadm" (dải pod phải đồng nhất giữa --pod-network-cidr và YAML của CNI, không đè mạng máy chủ) và kube-controller-manager (--node-cidr-mask-size mặc định 24 cho IPv4)
BỎ QUA: cách mỗi CNI thật sự cấp IP, định tuyến, bất kỳ gói tin nào.
…
== Tình huống A: Khớp — kubeadm và Calico cùng 10.244.0.0/16 (đọc từ hai tệp thật của bài)
   kubeadm podSubnet = 10.244.0.0/16 | dải của CNI = 10.244.0.0/16 | mask mỗi node = /24
   node cp1 → podCIDR 10.244.0.0/24
   node w1  → podCIDR 10.244.1.0/24
   node w2  → podCIDR 10.244.2.0/24
   dải 10.244.0.0/16 chia được 256 dải /24 (tối đa 256 node); mỗi node 256 địa chỉ (chưa trừ địa chỉ mạng/quảng bá)
   ✓ khớp và không đè
…
== Tình huống B: Quên sửa — kubeadm 10.244.0.0/16 nhưng Calico còn dải mặc định của tài liệu
   kubeadm podSubnet = 10.244.0.0/16 | dải của CNI = 192.168.0.0/16 | mask mỗi node = /24
   node cp1 → podCIDR 10.244.0.0/24
   node w1  → podCIDR 10.244.1.0/24
   node w2  → podCIDR 10.244.2.0/24
   dải 10.244.0.0/16 chia được 256 dải /24 (tối đa 256 node); mỗi node 256 địa chỉ (chưa trừ địa chỉ mạng/quảng bá)
   ✗ LỆCH: kubeadm cấp dải con cho node từ 10.244.0.0/16, CNI lại lấy IP từ 192.168.0.0/16
   ✗ ĐÈ mạng máy chủ "host-only của VirtualBox/UTM" 192.168.56.0/24
   ✗ ĐÈ mạng máy chủ "mạng mặc định của Multipass (macOS)" 192.168.64.0/24
…
== Tình huống C: Hai bên khớp nhau nhưng cùng đè lên mạng của máy ảo
   kubeadm podSubnet = 192.168.0.0/16 | dải của CNI = 192.168.0.0/16 | mask mỗi node = /24
…
   ✗ ĐÈ mạng máy chủ "host-only của VirtualBox/UTM" 192.168.56.0/24
   ✗ ĐÈ mạng máy chủ "mạng mặc định của Multipass (macOS)" 192.168.64.0/24
…
== Tình huống D: Dải pod đè lên dải Service
…
   ✗ ĐÈ dải Service 10.96.0.0/12</div>
<p>Reading the output: scenario A matches, and 256 <code>/24</code> ranges are enough for up to 256 nodes; B is mismatched (kubeadm cuts from <code>10.244.0.0/16</code> but the CNI hands out IPs from <code>192.168.0.0/16</code>) and also overlaps both VM networks; C matches yet <em>overlaps the hosts' network</em> — dangerous because a node would think <code>192.168.56.x</code> is a pod. To see every scenario, re-run the command: <code>01-cidr-check.txt</code> holds them all.</p>
<pre><code class="language-bash"># on cp1 — did kubeadm hand the pod range to the controller-manager?
sudo grep -E "cluster-cidr|allocate-node-cidrs|node-cidr-mask-size" /etc/kubernetes/manifests/kube-controller-manager.yaml
# the sub-range of each node (the PODCIDR column)
kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR
# the kubeadm configuration stored in the cluster
kubectl -n kube-system get configmap kubeadm-config -o yaml | grep -A4 networking</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> a line <code>--cluster-cidr=10.244.0.0/16</code> plus <code>--allocate-node-cidrs=true</code> in the controller-manager manifest (if you set <code>podSubnet</code>); the nodes table has three rows and the PODCIDR column shows three different <code>/24</code> ranges inside <code>10.244.0.0/16</code> (if a node has no range the column is empty — see the trap below). <strong>Done when:</strong> the three sub-ranges do not collide and all sit inside <code>podSubnet</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the default range in the CNI docs overlaps your network.</strong> Calico's sample <code>custom-resources.yaml</code> (version 3.33.1, read on 9 December 2026) sets <code>cidr: 192.168.0.0/16</code>. That range collides with both the <code>192.168.56.0/24</code> and <code>192.168.64.0/24</code> networks of the lab VMs — copying the file as-is and running <code>kubectl create</code> manufactures scenario B/C above. Always open the file and change <code>cidr</code> to match kubeadm's <code>podSubnet</code> <em>before</em> installing. If a node has no <code>.spec.podCIDR</code> (empty PODCIDR column) then kubeadm was run without <code>podSubnet</code>: some CNIs still work with their own IPAM, some do not — setting <code>podSubnet</code> from the start (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) is far cheaper than fixing it later.</p></div>
<h3>5. Installing Calico with the operator: three commands and one place to edit</h3>
<p>Calico is a CNI (and NetworkPolicy enforcer) from Tigera. The <a href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">Calico quickstart</a> page (read on 9 December 2026, version <strong>v3.33.1</strong>) installs with an <strong>operator</strong> (a program inside the cluster that installs and maintains Calico, reading its configuration from an <code>Installation</code> resource): create the CRDs, create the operator, then create the configuration resource. The version number and URLs change over time — when you do this, <em>open that page</em> for the URL of your version. The more stable structure is three steps:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Calico CRDs</span><span class="lz-d">The page lists two URLs depending on the Kubernetes version: <code>v3_projectcalico_org.yaml</code> for clusters 1.36 and later, <code>v3_projectcalico_org-v1beta1.yaml</code> for 1.34 or 1.35. Picking the wrong file is a beginner's first install error.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The Tigera operator</span><span class="lz-d"><code>tigera-operator.yaml</code> creates the <code>tigera-operator</code> namespace and a Deployment running the operator.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">custom-resources.yaml (FIX <code>cidr</code> FIRST)</span><span class="lz-d">Creates the <code>Installation</code> resource: the operator reads it and builds <code>calico-node</code>, <code>calico-kube-controllers</code>… in the <code>calico-system</code> namespace.</span></div>
</div>
<p>Calico's sample file (saved verbatim as <code>calico-custom-resources-v3.33.1.yaml</code>; four documents: <code>Installation</code>, <code>APIServer</code>, <code>Goldmane</code>, <code>Whisker</code> — older versions may have fewer) means only the first document matters here. This lesson's part is in <code>calico-installation.yaml</code>, with <code>cidr</code> changed to match the lab:</p>
<pre><code class="language-yaml"># Phần Installation của custom-resources.yaml (Calico v3.33.1), đã đổi cidr cho khớp podSubnet của kubeadm
apiVersion: operator.tigera.io/v1
kind: Installation
metadata:
  name: default
spec:
  calicoNetwork:
    ipPools:
      - name: default-ipv4-ippool
        blockSize: 26
        cidr: 10.244.0.0/16
        encapsulation: VXLANCrossSubnet
        natOutgoing: Enabled
        nodeSelector: all()</code></pre>
<p>Fields worth reading (per the <a href="https://docs.tigera.io/calico/latest/reference/installation/api" target="_blank" rel="noopener">Installation API</a> page): <code>ipPools[].cidr</code> — the IP range for pods, which must match <code>podSubnet</code>; <code>blockSize</code> — the size of the allocation block per node; <code>encapsulation</code> — how packets are carried between nodes (values include <code>IPIP</code>, <code>VXLAN</code>, <code>IPIPCrossSubnet</code>, <code>VXLANCrossSubnet</code>, <code>None</code>); <code>natOutgoing</code> — translating pod addresses when leaving the cluster; <code>nodeSelector</code> — which nodes the pool applies to. The next program <strong>really runs</strong>: the kubectl client generates a manifest (with <code>--dry-run=client</code>, since the authoring machine has no cluster) and js-yaml re-reads this lesson's YAML files, to be sure none has bad indentation:</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/02-manifests.mjs</code></pre>
<div class="out"># kubectl create deployment net-probe --image=busybox:1.36 --replicas=2 --dry-run=client -o yaml -- sleep 3600
…
# đọc lại các tệp YAML của bài bằng js-yaml
kubeadm-config.yaml: kubeadm.k8s.io/v1beta4 ClusterConfiguration
calico-installation.yaml: operator.tigera.io/v1 Installation/default
test-pods.yaml: v1 Pod/net-a
test-pods.yaml: v1 Pod/net-b
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 Installation/default
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 APIServer/default
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 Goldmane/default
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 Whisker/default</div>
<p>Now the commands for your cp1. An exam-style tip: download the file and use <code>sed</code> to fix the <em>cidr</em> instead of opening an editor — the program below runs exactly that <code>sed</code> command for real on the sample file, then checks the result with js-yaml:</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/06-exam-fix.mjs</code></pre>
<div class="out">kubeadm podSubnet           : 10.244.0.0/16
cidr trong tài liệu gốc     : 192.168.0.0/16
cidr sau khi sed            : 10.244.0.0/16
số tài liệu YAML còn nguyên : 4 (Installation, APIServer, Goldmane, Whisker)
KẾT QUẢ: ĐẠT — cidr của CNI đã trùng podSubnet</div>
<pre><code class="language-bash"># 1) CRDs — pick the right file for your Kubernetes version (see the quickstart page). Example for a 1.36+ cluster:
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/v3_projectcalico_org.yaml
# 2) the operator
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/tigera-operator.yaml
# 3) download the configuration file, FIX the cidr to match podSubnet, then create
curl -O https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/custom-resources.yaml
sed -i 's#192.168.0.0/16#10.244.0.0/16#' custom-resources.yaml
grep -n cidr custom-resources.yaml
kubectl create -f custom-resources.yaml
# 4) watch until every component shows AVAILABLE=True
watch kubectl get tigerastatus
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> step 3 prints the line <code>cidr: 10.244.0.0/16</code> before you create; <code>kubectl get tigerastatus</code> has rows (e.g. <code>calico</code>, <code>ippools</code>…) turning <code>AVAILABLE=True</code> after a few minutes; the <code>calico-system</code> namespace has a <code>calico-node</code> pod Running on every node; <code>kubectl get nodes</code> moves from NotReady to <strong>Ready</strong> for all three nodes. <strong>Done when:</strong> three nodes Ready and both CoreDNS pods Running (section 7). If a node stays NotReady after a few minutes, look at <code>kubectl -n calico-system get pods</code> and <code>kubectl -n tigera-operator logs deploy/tigera-operator</code>, then the error table in section 9.</p></div>
<h3>6. Cilium is the alternative — and why you install only ONE</h3>
<p>Cilium is a CNI built on <strong>eBPF</strong> (small programs running inside the Linux kernel to handle packets). Cilium's install page (read on 9 December 2026) says: it needs a <strong>Linux kernel ≥ 5.10</strong>, installs with <code>cilium-cli</code> (<code>cilium install --version 1.20.5</code> at the time of reading), verifies with <code>cilium status --wait</code>, and tests networking with <code>cilium connectivity test</code>. The pod range is set through IPAM options such as <code>ipam.operator.clusterPoolIPv4PodCIDRList</code>; and <code>ipam.operator.clusterPoolIPv4MaskSize</code> tunes the size of the range handed to each node (Cilium's cluster-pool IPAM page). Here is how to do it in the lab (commands run on cp1, kubeconfig already in place):</p>
<pre><code class="language-bash"># check the kernel — Cilium needs &gt;= 5.10
uname -r
# use kubeadm's pod range (if cilium install rejects --set, run cilium install --help: the docs page shows --helm-set in one example)
cilium install --version 1.20.5 --set ipam.operator.clusterPoolIPv4PodCIDRList=10.244.0.0/16
cilium status --wait
cilium connectivity test</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>cilium status --wait</code> waits, then reports the components (agent, operator) as OK/ready; <code>kubectl get nodes</code> shows all three nodes Ready; <code>cilium connectivity test</code> runs many probes and ends by reporting success (it creates its own namespace and test pods, and takes a few minutes). <strong>Done when:</strong> three nodes Ready, CoreDNS Running, the connectivity test reports no failure.</p></div>
<table><thead><tr><th>Criterion</th><th>Calico (operator)</th><th>Cilium (cilium-cli)</th></tr></thead><tbody>
<tr><td>Pod range configured in</td><td><code>ipPools[].cidr</code> in the <code>Installation</code> resource</td><td><code>ipam.operator.clusterPoolIPv4PodCIDRList</code> (default cluster-pool mode)</td></tr>
<tr><td>Verification tool</td><td><code>kubectl get tigerastatus</code></td><td><code>cilium status --wait</code>, <code>cilium connectivity test</code></td></tr>
<tr><td>Notable requirement (per the install page)</td><td>pick the CRD file by Kubernetes version</td><td>Linux kernel ≥ 5.10</td></tr>
<tr><td>Enforces NetworkPolicy</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Component namespace</td><td><code>calico-system</code>, <code>tigera-operator</code></td><td>usually <code>kube-system</code> (check with <code>kubectl get pods -A</code>)</td></tr>
</tbody></table>
<p><strong>NetworkPolicy note:</strong> Calico and Cilium both enforce NetworkPolicy; <strong>Flannel does not</strong> — a Flannel-only cluster accepts NetworkPolicy objects but blocks nothing. CKA and interviews love this question; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a> covers it in depth. So "how far do we need NetworkPolicy" is a real CNI selection criterion.</p>
<p>This lesson takes Calico as the main path because it has fewer kernel conditions; both plugins reach the lesson's goal. The important rule: <strong>one CNI per cluster</strong> (the kubeadm cluster page). To try Cilium after Calico, do not install on top — rebuild the lab cluster (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> shows how) or <code>kubeadm reset</code> and clean <code>/etc/cni/net.d</code>. Swapping the CNI on a running cluster is dangerous — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a> explains why it is almost never a good idea.</p>
<div class="callout ok"><p>Cilium can even replace kube-proxy: at init time you skip the phase that installs kube-proxy with the flag <code>kubeadm init --skip-phases=addon/kube-proxy</code> (the phase is mentioned in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) — <strong>not done in this lesson</strong>; that is the topic of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>, so do not turn it on while learning.</p></div>
<h3>7. The right order: CNI → node Ready → CoreDNS Running</h3>
<p>After installing, do not look at a single column. Check three layers in order: <strong>(1)</strong> the CNI pods are Running; <strong>(2)</strong> the nodes turn Ready; <strong>(3)</strong> CoreDNS (two replicas by default by kubeadm's design — you see the real number on your cluster) turns Running and gets IPs inside the pod range. A pause of tens of seconds between layers is normal — CoreDNS is scheduled only <em>after</em> the not-ready taint is gone (section 2).</p>
<pre><code class="language-bash"># layer 1 — the CNI pods (Calico: calico-system; Cilium: kube-system)
kubectl get pods -A -o wide
# layer 1b — on each node: did the CNI write its config and install its programs (ssh into cp1, w1, w2)
ls /etc/cni/net.d
ls /opt/cni/bin
# layer 2 — the nodes
kubectl get nodes
kubectl describe node w1 | grep -A8 Conditions
# layer 3 — CoreDNS (label k8s-app=kube-dns)
kubectl -n kube-system get pods -l k8s-app=kube-dns -o wide
# compare CoreDNS's real tolerations with the simulation data of section 2
kubectl -n kube-system get deploy coredns -o yaml | grep -A8 tolerations</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>get pods -A</code>: the CNI pods Running on each node (one pod per node if it is a DaemonSet); the NODE and IP columns have values. Layer 1b (on the node): <code>ls /etc/cni/net.d</code> shows a config file (like <code>10-calico.conflist</code>), <code>ls /opt/cni/bin</code> lists the plugin programs. <code>get nodes</code>: STATUS <strong>Ready</strong> for cp1, w1, w2. <code>describe node</code>: the <code>Ready</code> condition is True and the line "cni plugin not initialized" is gone. CoreDNS: pods show <code>READY 1/1</code>, STATUS Running, IPs inside <code>10.244.0.0/16</code>. If you saw CoreDNS Pending earlier, its <code>kubectl describe pod</code> shows a <code>FailedScheduling</code> event mentioning a taint — that is the signature of section 2. <strong>Done when:</strong> all three layers are green in the order above.</p></div>
<p>If CoreDNS still will not start although the nodes are Ready, do not rush to fix CoreDNS: the problem is almost certainly in the pod network (section 9). How CoreDNS works (Corefile, <code>forward</code>, <code>cache</code>) is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>.</p>
<h3>8. Checking pod-to-pod across two nodes: try it, then understand the path</h3>
<p>The Kubernetes network model (the <a href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">Cluster Networking</a> page) demands: every pod has its own IP and can talk to every other pod, even on another node. "Node Ready" does not prove that — only a test does. This lesson's <code>test-pods.yaml</code> builds two busybox pods pinned with the <code>kubernetes.io/hostname</code> label to two different workers (w1 and w2), so packets must <em>cross the network between nodes</em> instead of staying inside one machine:</p>
<pre><code class="language-yaml"># Hai pod ghim lên hai worker khác nhau để thử pod-to-pod qua hai node
apiVersion: v1
kind: Pod
metadata:
  name: net-a
  labels:
    app: net-test
spec:
  nodeSelector:
    kubernetes.io/hostname: w1
  containers:
    - name: busybox
      image: busybox:1.36
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: net-b
  labels:
    app: net-test
spec:
  nodeSelector:
    kubernetes.io/hostname: w2
  containers:
    - name: busybox
      image: busybox:1.36
      command: ["sleep", "3600"]</code></pre>
<pre><code class="language-bash">kubectl apply -f test-pods.yaml
kubectl get pods -o wide
# take net-b's IP, then ping it from net-a (different node)
B_IP=$(kubectl get pod net-b -o jsonpath='{.status.podIP}')
echo "$B_IP"
kubectl exec net-a -- ping -c 3 "$B_IP"
# and the other direction
A_IP=$(kubectl get pod net-a -o jsonpath='{.status.podIP}')
kubectl exec net-b -- ping -c 3 "$A_IP"
# clean up
kubectl delete -f test-pods.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>get pods -o wide</code>: net-a and net-b both <code>READY 1/1</code>, STATUS Running; the NODE column shows w1 and w2 (different); the IP column shows two addresses inside <code>podSubnet</code> — if the CNI uses per-node blocks, pods on the same node sit near each other and pods on different nodes belong to two different blocks. The ping prints a summary line like "3 packets transmitted, 3 packets received, 0% packet loss". <strong>Done when:</strong> no packet loss in both directions. If stuck in Pending or ContainerCreating: <code>kubectl describe pod net-a</code> and read the Events (section 9).</p></div>
<p>What happened between the two pings? Follow the packet. The program below is a <strong>simulation</strong> of the path over <em>this lesson's simplified routing table</em> (<code>paths.yaml</code> — not the output of <code>ip route</code>): each node knows "which range is local, which range goes to which node"; the <code>VXLANCrossSubnet</code> mode wraps in VXLAN only when two nodes sit in different subnets. It skips ARP, MTU, conntrack, iptables/eBPF and NetworkPolicy.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/05-path-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải mạng thật) — mô hình mạng Kubernetes (kubernetes.io "Cluster Networking"): mỗi pod có IP riêng, pod nói chuyện được với mọi pod khác trên mọi node; tên giá trị VXLANCrossSubnet theo docs.tigera.io (Installation API); ý nghĩa dùng trong mô phỏng — chỉ bọc VXLAN khi gói đi qua ranh giới subnet của node, cùng subnet thì định tuyến thẳng — là cách hiểu thông dụng của chế độ này
BỎ QUA: ARP, MTU, conntrack, iptables/eBPF, NetworkPolicy; bảng định tuyến dưới đây là bảng của bài, KHÔNG phải đầu ra của lệnh ip route.
…
== 2. hai node cùng subnet (net-a → net-b)
   net-a (10.244.1.2 @ w1) → net-b (10.244.2.2 @ w2)
   node w1: route 10.244.2.0/24 → next hop node w2 (192.168.56.12); cùng subnet node: có; chế độ VXLANCrossSubnet → định tuyến thẳng, không bọc
   ✓ node w2: 10.244.2.0/24 là LOCAL → chuyển qua veth tới net-b
…
== 3. hai node khác subnet (net-a → net-c): VXLANCrossSubnet mới bọc
   net-a (10.244.1.2 @ w1) → net-c (10.244.3.2 @ w3)
   node w1: route 10.244.3.0/24 → next hop node w3 (192.168.99.13); cùng subnet node: không; chế độ VXLANCrossSubnet → BỌC VXLAN
   ✓ node w3: 10.244.3.0/24 là LOCAL → chuyển qua veth tới net-c
…
== 4. node w3 không có route về dải của w2 (net-c → net-b): thiếu route
   net-c (10.244.3.2 @ w3) → net-b (10.244.2.2 @ w2)
   ✗ node w3: không có route nào khớp 10.244.2.2 → gói đi theo route mặc định ra mạng ngoài, KHÔNG tới pod
…
== 5. IP đích nằm ngoài mọi dải podCIDR của cụm (ví dụ CNI cấp IP từ dải khác kubeadm)
   net-a (10.244.1.2 @ w1) → net-x (192.168.5.7 @ w1)
   ✗ node w1: không có route nào khớp 192.168.5.7 → gói đi theo route mặc định ra mạng ngoài, KHÔNG tới pod</div>
<p>Reading the output: two nodes in the same subnet route directly, with no wrapping; in different subnets the packet is wrapped in VXLAN (the packet is "boxed" to cross the router between the two subnets — so the effective MTU shrinks, details in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>); and when a node <strong>lacks a route</strong> or the destination IP lies outside every cluster range, the packet never reaches the pod — that is the shape of the "mismatched range" bug of section 4. If you want ARP and veth at a low level, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-5-mang">OS 12.5 — Container networking by hand: veth, bridge, NAT</a> builds a small container network by hand.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hop 1</span><span class="lz-t">net-a sends to net-b's IP</span><span class="lz-d">The packet leaves the pod's virtual card <code>eth0</code>, through the veth pair to node w1.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 2</span><span class="lz-t">w1 looks up its route table</span><span class="lz-d">net-b's range belongs to node w2 → the next hop is node w2's address (wrapped in VXLAN if in another subnet).</span></div>
  <div class="lz-step"><span class="lz-k">Hop 3</span><span class="lz-t">w2 receives</span><span class="lz-d">That range is local on w2 → forwarded through the veth into pod net-b.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 4</span><span class="lz-t">net-b replies</span><span class="lz-d">It goes back the same way; if a NetworkPolicy blocks it, the packet is dropped here (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> and the kubernetes course).</span></div>
</div>
<h3>9. How it breaks — and two real stories</h3>
<p>A "symptom → first suspect → check command" table for a freshly built pod network. Each row is something covered above; read <code>describe</code> and the logs <em>before</em> guessing:</p>
<table><thead><tr><th>Symptom</th><th>First suspect</th><th>Check command</th></tr></thead><tbody>
<tr><td>Node NotReady, no CNI pods</td><td>No CNI installed yet (normal after init)</td><td><code>kubectl get pods -A</code>; <code>ls /etc/cni/net.d</code> on the node</td></tr>
<tr><td>CNI pod will not start / CrashLoopBackOff</td><td>Missing kernel/sysctl conditions (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>), CRD of the wrong version, overlapping range</td><td><code>kubectl -n calico-system describe pod …</code>; <code>kubectl logs …</code></td></tr>
<tr><td>CoreDNS Pending</td><td>The node still has the not-ready taint — no CNI yet</td><td><code>kubectl -n kube-system describe pod -l k8s-app=kube-dns</code> (Events section)</td></tr>
<tr><td>Pod stuck in ContainerCreating</td><td>CNI ADD failed while building the sandbox</td><td>The pod's Events; on the node: <code>sudo journalctl -u containerd</code> and <code>sudo crictl pods</code></td></tr>
<tr><td>Pods run but cannot ping across nodes</td><td>Mismatched/overlapping range; missing route; a firewall between the VMs drops wrapped packets (VXLAN uses UDP 4789 between nodes, IPIP uses IP protocol 4, Calico BGP uses TCP 179 — check your CNI's documentation; with <code>VXLANCrossSubnet</code> only traffic crossing to another subnet is wrapped)</td><td>compare <code>podSubnet</code> with the IP pool (section 4); <code>kubectl get nodes -o wide</code></td></tr>
<tr><td>Pods cannot reach the Internet</td><td>Outbound NAT (<code>natOutgoing</code>) or <code>ip_forward</code> is off</td><td>revisit lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> (sysctl); <code>cat /proc/sys/net/ipv4/ip_forward</code> on the node</td></tr>
<tr><td>Installing another CNI after kubeadm reset fails</td><td>An old file in <code>/etc/cni/net.d</code> wins</td><td><code>ls /etc/cni/net.d</code>, delete the old CNI's file, restart containerd</td></tr>
</tbody></table>
<p>Two real stories to remember that cluster networking is where things snap when something changes (only stated at the level that was published; details on k8s.af):</p>
<ul>
<li><strong>Reddit, "Pi-Day", 14 March 2023</strong> — the incident happened while upgrading a cluster from Kubernetes 1.23 to 1.24: the <code>node-role.kubernetes.io/master</code> label no longer existed, and Calico configuration that relied on that label picked the wrong nodes. Lesson: CNI configuration often depends on node labels/selectors; before upgrading you must read the release notes for renamed labels (chapter 3 does exactly that).</li>
<li><strong>Datadog, 8 March 2023</strong> — a systemd patch affected routes managed by Cilium on nodes. Lesson: the pod network depends on both the operating system and the CNI; even "just a security patch" of node system packages must be tried on a staging cluster first.</li>
</ul>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real Kubernetes incidents, including the two above.</span></span>
</a>
<p>Neither story was caused by a wrong CNI install on day one — they sit in the lifecycle afterwards. For this lesson the takeaway: the CNI is tightly coupled to the Kubernetes version, the node labels and the operating system, so it must be recorded (version, configuration files in Git) like any other component — which is this chapter's project milestone.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming reset left a clean machine.</strong> After <code>kubeadm reset</code>, files in <code>/etc/cni/net.d</code>, old veth/bridge devices and iptables rules remain (reset does not clean them — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>). Installing a new CNI on a "reset" machine without cleaning is a recipe for odd bugs: pods taking IPs from an old range, or two CNIs fighting. How to avoid it: clean <code>/etc/cni/net.d</code> and restart containerd (or the whole machine) before running init again.</p></div>
<h3>10. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<div class="note-ct"><p>cuongthai.com runs Cloudflare → nginx → Docker Compose on <strong>one VPS</strong> (Next.js frontend, Express backend, PostgreSQL, Redis). The network there is Docker's <strong>bridge network</strong>: Compose creates one network, each container gets an IP in it and they call each other by service name — all inside <em>one machine</em>, so there is no "packet crossing to another node", no need for a CNI, no need to match CIDR ranges between two components. How Docker's default bridge works is in <a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1 — Networking, and why the default bridge is the wrong one</a>.</p></div>
<p>A CNI pays off when you have <strong>two or more nodes</strong> and want every pod to call every other directly by its own IP without NAT — exactly what the Cluster Networking page sets as the goal. One VPS + Compose is cheaper and enough, as long as one machine can carry the load and swapping containers with a script is fast and acceptable enough for the users.</p>
<p>There is one parallel worth keeping with cuongthai.com's real incident of 18 August 2026 (an image built with the wrong Dockerfile, every step green, but the backend restarted forever and the API was down with 502 for about seven minutes): <strong>"the command finished" does not mean "the system works"</strong>. <code>kubectl create -f custom-resources.yaml</code> printing <em>created</em> does not prove the nodes are Ready or that pods on two nodes can ping each other — that is why sections 7 and 8 are two separate verification layers, just like cuongthai.com's "a green build is not enough" gate.</p>
<h3>11. How companies do this</h3>
<ul>
<li><strong>Choose the CNI once, and write it down.</strong> On a self-hosted cluster at a bank or enterprise customer, the CNI (and its version) is chosen by requirements: do we need NetworkPolicy, which Linux kernel does the customer run, do we need encryption between nodes. The decision goes into the design document and <em>the configuration file sits in Git</em> next to <code>kubeadm-config.yaml</code>.</li>
<li><strong>IP ranges are allocated by plan.</strong> The customer's network team usually owns the address table; the pod/Service ranges must be approved so they do not overlap internal networks or another cluster's (especially if clusters must later be connected). Changing the range after go-live is very painful.</li>
<li><strong>Changes go through a change request.</strong> Touching the CNI on a running cluster can cut the network of the whole cluster — so it goes through a change request, is tried on a staging cluster first, and has a schedule and someone on call.</li>
<li><strong>What will a DevOps intern meet in the first week on a project?</strong> Usually a staging cluster with "some node is NotReady" or "pods cannot reach the Internet" plus a runbook: read <code>describe node</code>, check the CNI pods, check the files in <code>/etc/cni/net.d</code>, compare the ranges. Knowing the chain of section 2 and the table of section 9 is enough to do that part well.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs the control plane and the CNI usually comes pre-wired in the provider's own way (check each service's page), but the team is still responsible for address ranges, network add-ons and upgrades; the <code>aws-devops-pro</code> course will cover EKS in depth (in preparation).</li>
</ul>
<h3>12. Exam-style tasks (practice tasks — not real exam questions)</h3>
<p>Two self-written tasks in CKA style: a short prompt, a suggested time, solved with commands. Try them yourself <em>before</em> reading the solution.</p>
<div class="callout warn"><p><strong>Task A (suggested 8 minutes).</strong> A kubeadm cluster has <code>podSubnet: 10.244.0.0/16</code>; all three nodes are NotReady and CoreDNS is Pending. The file <code>/home/candidate/custom-resources.yaml</code> is Calico's Installation file with <code>cidr: 192.168.0.0/16</code>. Fix it to match the cluster, install it, then prove all three nodes are Ready.</p></div>
<pre><code class="language-bash"># 1) read the cluster's real podSubnet (do not guess)
sudo grep -E "cluster-cidr" /etc/kubernetes/manifests/kube-controller-manager.yaml
# 2) fix the cidr and double-check
sed -i 's#192.168.0.0/16#10.244.0.0/16#' /home/candidate/custom-resources.yaml
grep -n cidr /home/candidate/custom-resources.yaml
# 3) install (the Calico CRDs and operator are assumed present from the task)
kubectl create -f /home/candidate/custom-resources.yaml
# 4) prove it
kubectl get nodes
kubectl -n kube-system get pods -l k8s-app=kube-dns</code></pre>
<div class="callout ok"><p><strong>Marking:</strong> three nodes Ready and CoreDNS Running. Common mistakes: editing the <em>Service</em> range instead of the pod range; skipping step 1 and guessing <code>podSubnet</code>; not re-checking with <code>grep</code>. The real run on the authoring machine of exactly this <code>sed</code> step is the <code>06-exam-fix.mjs</code> demo in section 5.</p></div>
<div class="callout warn"><p><strong>Task B (suggested 5 minutes).</strong> Write to <code>/tmp/podcidr.txt</code> one line <code>node-name pod-range</code> for all three nodes, and to <code>/tmp/ip-net-b.txt</code> the IP of pod <code>net-b</code>.</p></div>
<pre><code class="language-bash">kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name} {.spec.podCIDR}{"&#92;n"}{end}' &gt; /tmp/podcidr.txt
kubectl get pod net-b -o jsonpath='{.status.podIP}' &gt; /tmp/ip-net-b.txt
cat /tmp/podcidr.txt /tmp/ip-net-b.txt</code></pre>
<div class="callout ok"><p><strong>Marking:</strong> the first file has three lines of two columns each; the IP in the second file lies in the <code>podCIDR</code> of the node that runs net-b (w2). Use <code>jsonpath</code> instead of copying by hand to avoid typos.</p></div>
<h3>13. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher).</strong> <em>"You just ran kubeadm init; kubectl get nodes shows NotReady and CoreDNS is Pending. What do you do?"</em></p>
<ul>
<li><strong>Model answer:</strong> "I run <code>kubectl describe node</code> to read the reason — usually the container runtime network is not ready because no CNI is installed. That is normal after init. I choose a CNI such as Calico, edit its <code>cidr</code> to match kubeadm's <code>podSubnet</code>, install it, then check the nodes turn Ready and CoreDNS Running."</li>
<li><strong>Follow-up:</strong> "Why does the control plane run while CoreDNS is Pending?" → the static pods and kube-proxy use hostNetwork so they need no CNI; CoreDNS is an ordinary pod that does not tolerate the not-ready taint, so the scheduler rejects it.</li>
<li><strong>Common mistake:</strong> jumping in to fix CoreDNS or restart the kubelet; or running <code>kubeadm reset</code> and starting over when only the CNI is missing.</li>
</ul>
<p><strong>Question 2 (fresher → 1–2 years).</strong> <em>"What does it mean that the Pod CIDR must 'match', and what happens if it does not?"</em></p>
<ul>
<li><strong>Model answer:</strong> "The pod range kubeadm receives (<code>--pod-network-cidr</code>/<code>podSubnet</code>) and the IP pool in the CNI's configuration must be the same. If they differ, cluster components understand 'the pod range' differently, pods may get IPs outside the range the cluster expects, and packets do not arrive. The range also must not overlap the hosts' network or the Service range."</li>
<li><strong>Follow-up:</strong> "The cluster is already running — can you change <code>podSubnet</code>?" → there is no safe one-liner; it needs a plan and a maintenance window, so people choose the right range from the start (many teams build a new cluster instead of changing it in place).</li>
<li><strong>Common mistake:</strong> remembering only "the docs' default range" without checking that it overlaps your own network; confusing the pod range with the Service range.</li>
</ul>
<p><strong>Question 3 (1–2 years).</strong> <em>"Two pods on different nodes cannot ping each other although the nodes are Ready. In what order do you check?"</em></p>
<ul>
<li><strong>Model answer:</strong> "First confirm pods on the same node can ping (rule out a pod problem). Then see which ranges the two pod IPs belong to and whether the node's <code>podCIDR</code>/IP pool match. Check the CNI pods on both nodes are Running and their logs have no errors. Last, check the path between the two machines: a firewall/security group blocking the CNI's encapsulation, and MTU."</li>
<li><strong>Follow-up:</strong> "Why does same-node work but cross-node not?" → on the same node packets go through the veth and local bridge/route and never leave the machine; only across nodes do you need a route or encapsulation over the network between machines — where a missing route, a firewall or MTU shows up.</li>
<li><strong>Common mistake:</strong> guessing and restarting pods/nodes instead of reading the Events, the CNI logs and the route table.</li>
</ul>
<p><strong>Question 4 (3+ years).</strong> <em>"A self-hosted cluster for a bank: Calico or Cilium, and what are the risks when upgrading the CNI?"</em></p>
<ul>
<li><strong>Model answer:</strong> "Choose by requirements, not trend: is the customer's Linux kernel enough for eBPF, how far do we need NetworkPolicy, what operating experience does the team have, is commercial support needed. Once chosen, record it in the design document, pin the version, keep the configuration in Git. CNI upgrades go through a change request and a staging cluster, because the CNI is coupled to the Kubernetes version, the node labels and the operating system."</li>
<li><strong>Follow-up:</strong> "What about swapping the CNI on a running cluster?" → almost never advisable: every pod must be recreated because IPs and network configuration change; in practice you build a new cluster and move the workloads.</li>
<li><strong>Common mistake:</strong> treating the CNI as "install once and forget" with no upgrade plan; not mentioning stories like Reddit 2023 where an upgrade changed a node label.</li>
</ul>
<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>The network model, the CNI specification in detail and kube-proxy modes: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>. Choosing/operating Calico, Cilium, Flannel: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>. CoreDNS: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>. Services/EndpointSlices from the admin side: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>.</li>
<li>Moving the <code>--pod-network-cidr</code> flag into a configuration file kept in Git: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>. A highly available control plane: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
<li>Debugging with a method: NotReady nodes (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>) and broken networking (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>).</li>
<li>Foundations to read: <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Firewalls, and where a packet really stops</a> (iptables/nft and NAT — what kube-proxy and many CNIs rely on), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-3-ethernet-arp">Networking 1.4 — Ethernet, MAC and ARP</a> (how a frame finds the next device).</li>
<li>Career paths: the <a href="/roadmap/devops">DevOps roadmap</a> and the <a href="/roadmap/kubernetes">Kubernetes roadmap</a>. The application side — Services, Ingress, NetworkPolicy — will be studied in depth in the <a href="/courses/kubernetes">Kubernetes</a> course (in preparation).</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your machine: run <code>node chay/cka-2-3-cni-dau-tien/01-cidr-check.mjs</code>. Open <code>scenarios.yaml</code>, add a scenario <code>F</code> whose <code>kubeadmPodSubnet</code> and <code>cniPool</code> are the range you plan to use for the real lab (and fix <code>hostNetworks</code> to your VMs' real network), and re-run until it prints "khớp và không đè" (matched and not overlapping).</li>
<li>On cp1: <code>ls /etc/cni/net.d</code> (record the result — it is empty if no CNI yet), then install Calico (section 5) with the fixed <code>cidr</code>; watch <code>kubectl get nodes -w</code> until all three are Ready.</li>
<li>Check the three layers of section 7, then apply <code>test-pods.yaml</code> and ping both directions between net-a and net-b (section 8). Record their two IPs and nodes.</li>
<li>Put <code>kubeadm-config.yaml</code> and <code>calico-installation.yaml</code> (with the fixed cidr) into the Git repository of your "self-administered LabFlow cluster" project and commit — this is part of the chapter 2 project milestone.</li>
</ol><p><strong>Done when:</strong> <code>kubectl get nodes</code> shows three Ready nodes, both CoreDNS pods are Running, ping between net-a (w1) and net-b (w2) loses no packets in both directions, and <code>git log --oneline</code> shows a commit containing the two configuration files.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CNI — Container Network Interface</span><span class="v">The specification by which the runtime calls a plugin to network a pod: command in environment variables, JSON config on stdin, JSON result on stdout.</span></div>
  <div class="kv"><span class="k">Pod CIDR / podSubnet</span><span class="v">The address range all pods take their IPs from; it must be the same in kubeadm and the CNI and must not overlap the hosts' network or the Service range.</span></div>
  <div class="kv"><span class="k">IPAM — IP Address Management</span><span class="v">The part of a CNI that decides which pod gets which IP, usually in blocks from an IP pool.</span></div>
  <div class="kv"><span class="k">hostNetwork</span><span class="v">A pod running on the node's own network so it needs no CNI — like the control plane's static pods and kube-proxy.</span></div>
  <div class="kv"><span class="k">The not-ready taint</span><span class="v">The <code>node.kubernetes.io/not-ready</code> taint added when Ready=False; a pod that does not tolerate it is not scheduled onto that node.</span></div>
  <div class="kv"><span class="k">Sandbox</span><span class="v">The shared network namespace of all containers in a pod; the CNI ADD attaches networking to it.</span></div>
  <div class="kv"><span class="k">VXLAN</span><span class="v">A way to "box" pod packets to carry them across the network between nodes; <code>VXLANCrossSubnet</code> wraps only across a subnet boundary.</span></div>
  <div class="kv"><span class="k">Operator</span><span class="v">A program in the cluster that reads a configuration resource (like Calico's <code>Installation</code>) and builds the matching components.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>After <code>kubeadm init</code>, NotReady nodes and a Pending CoreDNS are normal: the runtime has no CNI configuration so the kubelet reports Ready=False, and the not-ready taint makes CoreDNS get rejected.</li>
<li>A CNI is a program the runtime calls (command in the environment, config on stdin, JSON result) — not a service; its configuration is in <code>/etc/cni/net.d</code> and its executables in <code>/opt/cni/bin</code>.</li>
<li>The pod range must match between kubeadm's <code>podSubnet</code> and the CNI's IP pool and must not overlap the hosts' network or the Service range; the default range in a CNI's docs often does not suit your lab.</li>
<li>Calico installs in three steps (CRDs, operator, custom-resources with the <code>cidr</code> fixed); Cilium with <code>cilium install</code> and needs a kernel ≥ 5.10; one CNI per cluster.</li>
<li>Verify in three layers: CNI pods Running → nodes Ready → CoreDNS Running; then prove it with a pod-to-pod ping between two workers.</li>
<li>The CNI is tightly coupled to the Kubernetes version, node labels and the operating system (Reddit and Datadog, 2023) — record the version and keep the configuration in Git.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm (kubernetes.io)</span><span class="lc-sub">The "Installing a Pod network add-on" section: CNI, CoreDNS and non-overlapping ranges.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Plugins (kubernetes.io)</span><span class="lc-sub">The CNI config/binary directories and why the kubelet no longer manages CNI since 1.24.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking (kubernetes.io)</span><span class="lc-sub">The network model: one IP per pod, every pod can reach every pod.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Calico quickstart (docs.tigera.io)</span><span class="lc-sub">The steps to install Calico with the operator, by Kubernetes version.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/reference/installation/api" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Calico Installation API</span><span class="lc-sub">The ipPools, encapsulation, blockSize… fields of the Installation resource.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations (kubernetes.io)</span><span class="lc-sub">The not-ready taint and how pods tolerate taints.</span></span>
</a>
<a class="link-card" href="https://coredns.io/manual/toc/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CoreDNS manual (coredns.io)</span><span class="lc-sub">Read before the CoreDNS lesson: the Corefile and plugins.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Plugin CNI</span>
<h2>Node NotReady sau kubeadm init không phải lỗi: cụm chưa có mạng cho pod, và dải IP của pod phải khớp ở cả hai phía</h2>
<p class="lead">Bạn vừa dựng xong control plane và join hai worker (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>), gõ <code>kubectl get nodes</code> và thấy cả ba node <strong>NotReady</strong>, còn CoreDNS thì <strong>Pending</strong>. Bài này giải thích vì sao đó là chuyện bình thường, <strong>CNI</strong> (Container Network Interface — giao diện mạng cho container) là mảnh còn thiếu, dải <strong>Pod CIDR</strong> (khoảng địa chỉ IP dành cho pod) phải <em>khớp</em> giữa kubeadm và plugin, cài Calico hoặc Cilium thế nào, và kiểm tra pod nói chuyện được với pod ở node khác ra sao. Học xong bạn đưa được ba node về <strong>Ready</strong>, đọc được lý do khi chúng chưa Ready, và tự phát hiện dải IP bị lệch hay bị đè.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-2-3-cni-dau-tien/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-2-3-cni-dau-tien/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: cụm có control plane và các node; trong kube-system có <em>CNI plugin</em> (phần mở rộng mạng: cấp IP cho Pod và nối các node) cùng CoreDNS (DNS nội bộ). Ở khoá đó cụm kind đã có sẵn mạng; lần này bạn tự dựng cụm nên <strong>chính bạn</strong> phải cài phần mạng — kubeadm cố tình không cài hộ.</p></div>
<p>Liên tưởng: bài 2.2 bạn đã khai trương toà nhà, ban điều hành đã ngồi vào ghế, hai tầng còn lại đã nhận thẻ. Nhưng <strong>chưa có ống dẫn nào nối các phòng với nhau</strong>: nhân viên (pod) mới đến chưa có số máy lẻ, chưa gọi được ai. Quản lý toà nhà (kubelet) nhìn quanh, thấy không có ống dẫn, nên báo "tầng này chưa sẵn sàng đón khách" — đó là NotReady. CNI chính là bộ ống dẫn đó.</p>
<p>Bài này nằm đúng chỗ nối giữa dựng cụm (chương 2) và mạng cụm (chương 6): ở đây bạn <strong>cài được và kiểm được</strong> mạng pod; cách mô hình mạng Kubernetes và đặc tả CNI hoạt động sâu hơn thì ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>; chọn và vận hành Calico/Cilium/Flannel ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>; CoreDNS ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>. Gỡ lỗi node NotReady theo phương pháp có ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>. Lab: ba máy ảo cp1, w1, w2 (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>) đã init và join xong. Máy soạn bài (macOS) không có cụm nên: lệnh trên máy ảo là việc <strong>bạn gõ</strong>; phần chạy thật ở đây là <strong>kubectl client</strong>, <strong>sed</strong>, <strong>js-yaml</strong> và vài <strong>mô phỏng</strong> đọc chính tệp của bài.</p>
<h3>2. Vì sao NotReady: chuỗi từ runtime tới taint tới CoreDNS</h3>
<p>Trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a> nói thẳng: bạn <strong>phải</strong> cài một Pod network add-on dựa trên CNI để pod nói chuyện được với nhau, và <em>"CoreDNS sẽ không khởi động trước khi có mạng"</em>. Trang nhanh của Calico cũng dặn: sau khi dựng cụm, các node ở trạng thái NotReady cho tới khi bạn cấu hình mạng — đừng đợi chúng Ready. Chuỗi nhân quả đi như sau:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Runtime không có cấu hình CNI</span><span class="lz-d">containerd tìm tệp cấu hình mạng trong <code>/etc/cni/net.d</code> (mặc định) — thư mục còn trống vì chưa ai cài CNI.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">kubelet báo mạng chưa sẵn sàng</span><span class="lz-d">Runtime trả lời "mạng chưa sẵn sàng" nên kubelet đặt điều kiện <code>Ready=False</code> của node. Chữ thường thấy trong <code>kubectl describe node</code> là "container runtime network not ready … cni plugin not initialized" (chữ chính xác đổi theo phiên bản).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Node controller gắn taint</span><span class="lz-d">Khi Ready=False, node controller gắn taint <code>node.kubernetes.io/not-ready</code> (theo trang Taints and Tolerations). Thực tế node controller gắn cả bản <code>NoSchedule</code> lẫn bản <code>NoExecute</code> (bản NoExecute còn đuổi pod không dung thứ đang chạy); CoreDNS Pending là do bản <code>NoSchedule</code> — mô phỏng bên dưới chỉ in bản này.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Scheduler loại node đó</span><span class="lz-d">Pod bình thường không dung thứ (tolerate) taint này nên bị lọc khỏi mọi node — CoreDNS rơi vào đây và đứng <strong>Pending</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Cài CNI → vòng ngược lại</span><span class="lz-d">DaemonSet của CNI chạy bằng mạng của chính node (hostNetwork) và dung thứ rộng nên vẫn lên được; nó ghi tệp cấu hình CNI → runtime sẵn sàng → node Ready → taint biến mất → CoreDNS được xếp và chạy.</span></div>
</div>
<p>Điều dễ hiểu nhầm: <strong>control plane vẫn chạy</strong> dù node NotReady, vì các static pod của nó (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>) dùng mạng của chính máy chủ (hostNetwork) chứ không cần CNI; kube-proxy cũng vậy. Vì thế <code>kubectl</code> vẫn trả lời bình thường — NotReady không có nghĩa "cụm chết", mà là "chưa nhận được pod bình thường nào".</p>
<p>Chương trình dưới đây là <strong>mô phỏng</strong>: nó đọc <code>node-stages.yaml</code> và áp quy tắc taint/toleration lên CoreDNS qua ba giai đoạn (vừa init, đã join, đã cài CNI). Nó giữ đúng quy tắc "không dung thứ taint thì bị lọc" và <em>bỏ qua</em> scheduler/kubelet thật; danh sách toleration của CoreDNS trong tệp là dữ liệu của bài — bạn kiểm bản thật bằng lệnh ở mục 8.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/03-notready-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: "Creating a cluster with kubeadm" (CoreDNS không chạy trước khi có mạng pod), "Taints and Tolerations" (taint node.kubernetes.io/not-ready do node controller gắn khi Ready=False; pod không dung thứ thì bị lọc khỏi node) và "Network Plugins" (runtime nạp cấu hình CNI từ /etc/cni/net.d)
BỎ QUA: kube-scheduler thật, kubelet thật, chấm điểm node, thời gian chờ giữa các bước.

--- Giai đoạn 1: vừa xong kubeadm init (chỉ có cp1)
   node cp1: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node-role.kubernetes.io/control-plane:NoSchedule, node.kubernetes.io/not-ready:NoSchedule
   pod static của control plane (hostNetwork, không qua scheduler): Running
   kube-proxy (DaemonSet, hostNetwork): Running
   DaemonSet của CNI: chưa có (chưa ai cài)
   coredns-1: Pending — lọc TaintToleration loại cả 1 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule
   coredns-2: Pending — lọc TaintToleration loại cả 1 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule

--- Giai đoạn 2: đã join w1 và w2
   node cp1: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node-role.kubernetes.io/control-plane:NoSchedule, node.kubernetes.io/not-ready:NoSchedule
   node w1: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node.kubernetes.io/not-ready:NoSchedule
   node w2: Ready=False (lý do: mạng của runtime chưa sẵn sàng — chưa có tệp cấu hình CNI trong /etc/cni/net.d); taint: node.kubernetes.io/not-ready:NoSchedule
   pod static của control plane (hostNetwork, không qua scheduler): Running
   kube-proxy (DaemonSet, hostNetwork): Running
   DaemonSet của CNI: chưa có (chưa ai cài)
   coredns-1: Pending — lọc TaintToleration loại cả 3 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule
   coredns-2: Pending — lọc TaintToleration loại cả 3 node; taint không dung thứ: node.kubernetes.io/not-ready:NoSchedule

--- Giai đoạn 3: đã kubectl create tài liệu CNI — DaemonSet của CNI lên từng node và ghi tệp cấu hình
   node cp1: Ready=True; taint: node-role.kubernetes.io/control-plane:NoSchedule
   node w1: Ready=True; taint: (không)
   node w2: Ready=True; taint: (không)
   pod static của control plane (hostNetwork, không qua scheduler): Running
   kube-proxy (DaemonSet, hostNetwork): Running
   DaemonSet của CNI (hostNetwork, dung thứ mọi taint): lên được trên 3 node → ghi tệp cấu hình CNI
   coredns-1: Running (xếp được lên cp1, w1, w2; sandbox xin IP từ CNI thành công)
   coredns-2: Running (xếp được lên cp1, w1, w2; sandbox xin IP từ CNI thành công)</div>
<p>Đọc output: ở giai đoạn 1 và 2 điều duy nhất khác nhau giữa "Pending" và "Running" là một dòng taint <code>not-ready</code>; sang giai đoạn 3, khi CNI sẵn sàng, taint đó biến mất và CoreDNS xếp được. Taint <code>control-plane</code> không phải thủ phạm: CoreDNS dung thứ nó (trong dữ liệu của bài), nên ngay cả cp1 cũng nhận được CoreDNS khi đã Ready.</p>
<h3>3. CNI thật ra là gì: một chương trình được gọi, không phải một dịch vụ</h3>
<p>CNI là một <strong>đặc tả</strong> (specification — bản quy ước viết sẵn): khi cần gắn mạng cho một pod, <strong>runtime</strong> (containerd) chạy một <em>chương trình thực thi</em> trong <code>/opt/cni/bin</code>, đưa cho nó lệnh qua <strong>biến môi trường</strong> (<code>CNI_COMMAND</code> là <code>ADD</code> để gắn, <code>DEL</code> để gỡ, <code>CHECK</code> để kiểm tra; cùng <code>CNI_CONTAINERID</code>, <code>CNI_NETNS</code>, <code>CNI_IFNAME</code>, <code>CNI_ARGS</code>…), đưa <strong>cấu hình JSON qua stdin</strong>, và đọc kết quả JSON từ <strong>stdout</strong> (địa chỉ IP, gateway, route). Theo trang <a href="https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" target="_blank" rel="noopener">Network Plugins</a>, cấu hình nằm ở <code>/etc/cni/net.d</code> và tệp thực thi ở <code>/opt/cni/bin</code> theo mặc định; từ Kubernetes 1.24 kubelet không còn quản lý CNI — việc đó thuộc về container runtime. Mỗi lần có pod mới (hoặc pod bị xoá), chuỗi sơ lược là:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubelet bảo runtime dựng "sandbox" cho pod</div><div class="lz-nsub">Sandbox (hộp cát của pod) là network namespace dùng chung cho mọi container trong pod — thông qua CRI (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">runtime đọc tệp cấu hình CNI</div><div class="lz-nsub">Chọn tệp trong <code>/etc/cni/net.d</code>. Theo tài liệu cấu hình containerd, mặc định chỉ nạp <strong>một</strong> tệp (<code>max_conf_num = 1</code>), xếp theo tên — vì thế nhiều CNI đặt tên bắt đầu bằng số như <code>10-…</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">runtime gọi plugin với <code>CNI_COMMAND=ADD</code></div><div class="lz-nsub">Plugin tạo cặp card mạng ảo (veth) nối netns của pod với node, xin một IP từ <em>IPAM</em> (bộ cấp phát địa chỉ — IP Address Management) rồi in kết quả JSON.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">pod có IP</div><div class="lz-nsub">kubelet ghi IP vào trạng thái pod. Pod bị xoá → runtime gọi <code>DEL</code> → IP được trả lại.</div></div></div>
</div>
<p>Sau khi cài xong (mục 7) bạn tự nhìn thấy kết quả của CNI ngay trên node: <code>ls /etc/cni/net.d</code> sẽ xuất hiện tệp cấu hình kiểu <code>10-calico.conflist</code> (trước khi cài thì thư mục trống), và <code>ls /opt/cni/bin</code> có các chương trình plugin (ví dụ <code>calico</code>, <code>calico-ipam</code>, cùng <code>loopback</code>…). Tên tệp và danh sách chương trình tuỳ CNI và phiên bản — kiểm theo thực tế trên máy của bạn.</p>
<p>Chương trình sau là <strong>mô phỏng hợp đồng đó</strong> bằng một plugin đồ chơi (<code>toy-cni-plugin.mjs</code>). Tiến trình plugin được chạy thật qua <code>child_process</code> và đúng giao thức biến-môi-trường + stdin + stdout, nhưng nó <em>không tạo veth, không đụng network namespace, không định tuyến</em> — nó chỉ cấp IP từ <code>10.244.1.0/24</code>. Chú ý ba điều: IP được cấp tuần tự, IP của <code>sandbox-bbb</code> được dùng lại sau <code>DEL</code>, và thiếu biến môi trường thì plugin trả lỗi JSON với mã khác 0.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/04-cni-contract.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — giữ hợp đồng theo đặc tả CNI: lệnh trong biến CNI_COMMAND, cấu hình JSON qua stdin, kết quả JSON qua stdout; runtime nạp tệp cấu hình theo thứ tự tên trong thư mục conf
BỎ QUA: không tạo veth/bridge, không đụng network namespace, không định tuyến, không kiểm tra phiên bản đặc tả.
thư mục cấu hình giả = chay/cka-2-3-cni-dau-tien; tệp *.conflist tìm thấy (theo thứ tự tên): 10-toy.conflist; nạp tệp đầu = 10-toy.conflist

$ CNI_COMMAND=VERSION  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","supportedVersions":["0.4.0","1.0.0"]}

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-aaa  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-aaa"}],"ips":[{"address":"10.244.1.2/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-bbb  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-bbb"}],"ips":[{"address":"10.244.1.3/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-ccc  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-ccc"}],"ips":[{"address":"10.244.1.4/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=DEL CNI_CONTAINERID=sandbox-bbb  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout=(trống)

$ CNI_COMMAND=ADD CNI_CONTAINERID=sandbox-ddd  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=0 stdout={"cniVersion":"1.0.0","interfaces":[{"name":"eth0","sandbox":"/var/run/netns/sandbox-ddd"}],"ips":[{"address":"10.244.1.3/24","gateway":"10.244.1.1","interface":0}]}

$ CNI_COMMAND=ADD  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=1 stdout={"cniVersion":"1.0.0","code":100,"msg":"toy-bridge: thiếu CNI_CONTAINERID"}

$ CNI_COMMAND=CHECKX CNI_CONTAINERID=sandbox-aaa  (stdin: type=toy-bridge, ipam.subnet=10.244.1.0/24)
  exit=1 stdout={"cniVersion":"1.0.0","code":100,"msg":"toy-bridge: lệnh CNI_COMMAND không hỗ trợ: CHECKX"}</div>
<p>Plugin thật (Calico, Cilium…) làm nhiều hơn rất nhiều — nhưng bề mặt với runtime vẫn y hệt: lệnh vào qua môi trường, kết quả ra qua JSON. Đó cũng là lý do bạn có thể thay CNI mà không đổi kubelet hay containerd.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai CNI cùng tồn tại, hoặc tệp CNI cũ còn sót.</strong> Cụm chỉ nên có <strong>một</strong> mạng pod (trang tạo cụm kubeadm: "install only one Pod network per cluster"). Máy từng chạy CNI khác, hoặc vừa <code>kubeadm reset</code> (reset <em>không</em> dọn <code>/etc/cni/net.d</code> — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>), có thể còn tệp cũ; vì runtime nạp tệp theo thứ tự tên nên tệp cũ đứng trước có thể thắng. Trước khi cài CNI mới: <code>ls /etc/cni/net.d</code> và chỉ để lại thứ bạn định dùng.</p></div>
<h3>4. Pod CIDR phải khớp: ba dải địa chỉ, không được đè nhau</h3>
<p>Trong cụm có ba "vùng địa chỉ" khác nhau, và nhiều lỗi mạng đầu đời xuất phát từ việc chúng chồng lên nhau hoặc không thống nhất:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mạng của máy chủ (node)</span><span class="lz-v">Địa chỉ thật của cp1/w1/w2 trong lab, ví dụ <code>192.168.56.0/24</code> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>). Nằm ngoài sự kiểm soát của Kubernetes.</span></div>
  <div class="lz-layer"><span class="lz-k">Dải Service (<code>serviceSubnet</code>)</span><span class="lz-v">Địa chỉ ảo cho ClusterIP của Service, kubeadm mặc định <code>10.96.0.0/12</code>. Không gắn vào card mạng nào; kube-proxy biến nó thành luật chuyển tiếp (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Dải Pod (<code>podSubnet</code>)</span><span class="lz-v">Nơi mọi pod lấy IP — ví dụ <code>10.244.0.0/16</code> của lab. Được cắt thành dải nhỏ cho từng node.</span></div>
</div>
<p><strong>Khớp ở đâu với đâu?</strong> Khi <code>kubeadm init</code> nhận <code>--pod-network-cidr</code> hoặc <code>networking.podSubnet</code> trong tệp cấu hình (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> nói kỹ tệp này), kubeadm truyền dải đó cho kube-controller-manager làm dải của cụm; bộ điều khiển chia nó thành các dải con cho từng node — mặc định mỗi node một dải <code>/24</code> với IPv4 (tuỳ chọn <code>--node-cidr-mask-size</code> trên trang <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" target="_blank" rel="noopener">kube-controller-manager</a>). Bạn xem được kết quả trên mỗi node tại <code>.spec.podCIDR</code>. Phía CNI cũng có cấu hình riêng về dải IP của nó: Calico gọi là <strong>IP pool</strong> (<code>cidr</code> trong tài nguyên <code>Installation</code>), Cilium (chế độ <em>cluster-pool</em> mặc định) gọi là <code>clusterPoolIPv4PodCIDRList</code> kèm <code>clusterPoolIPv4MaskSize</code> (trang IPAM của Cilium). Trang tạo cụm kubeadm chỉ dẫn rõ: nếu dải ưa thích của CNI đụng mạng của bạn, hãy chọn dải khác và dùng <strong>cùng giá trị</strong> ở <code>--pod-network-cidr</code> <em>và</em> trong YAML của plugin — và "Pod network không được đè lên bất kỳ mạng máy chủ nào".</p>
<div class="callout ok"><p>Với Calico, mặc định bộ cài (operator) dùng IPAM riêng của Calico và cấp IP theo khối từ IP pool (khối <code>blockSize: 26</code> trong tệp mẫu), nên dải <code>/24</code>-mỗi-node của controller-manager không phải là cơ chế chính cấp IP. Khớp dải vẫn là quy tắc an toàn: nó giữ mọi thành phần của cụm thống nhất về "dải pod là gì" và tránh đụng nhau về sau. Cách Cilium/Calico cấp IP chi tiết ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>.</p></div>
<p>Chương trình dưới đây là <strong>mô phỏng</strong> kiểm ba quy tắc trên trên năm tình huống: A đọc <em>hai tệp thật của bài</em> (<code>kubeadm-config.yaml</code> và <code>calico-installation.yaml</code>), B–E lấy từ <code>scenarios.yaml</code>. Nó chỉ tính toán địa chỉ; không biết CNI thật cấp IP thế nào.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/01-cidr-check.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io "Creating a cluster with kubeadm" (dải pod phải đồng nhất giữa --pod-network-cidr và YAML của CNI, không đè mạng máy chủ) và kube-controller-manager (--node-cidr-mask-size mặc định 24 cho IPv4)
BỎ QUA: cách mỗi CNI thật sự cấp IP, định tuyến, bất kỳ gói tin nào.
…
== Tình huống A: Khớp — kubeadm và Calico cùng 10.244.0.0/16 (đọc từ hai tệp thật của bài)
   kubeadm podSubnet = 10.244.0.0/16 | dải của CNI = 10.244.0.0/16 | mask mỗi node = /24
   node cp1 → podCIDR 10.244.0.0/24
   node w1  → podCIDR 10.244.1.0/24
   node w2  → podCIDR 10.244.2.0/24
   dải 10.244.0.0/16 chia được 256 dải /24 (tối đa 256 node); mỗi node 256 địa chỉ (chưa trừ địa chỉ mạng/quảng bá)
   ✓ khớp và không đè
…
== Tình huống B: Quên sửa — kubeadm 10.244.0.0/16 nhưng Calico còn dải mặc định của tài liệu
   kubeadm podSubnet = 10.244.0.0/16 | dải của CNI = 192.168.0.0/16 | mask mỗi node = /24
   node cp1 → podCIDR 10.244.0.0/24
   node w1  → podCIDR 10.244.1.0/24
   node w2  → podCIDR 10.244.2.0/24
   dải 10.244.0.0/16 chia được 256 dải /24 (tối đa 256 node); mỗi node 256 địa chỉ (chưa trừ địa chỉ mạng/quảng bá)
   ✗ LỆCH: kubeadm cấp dải con cho node từ 10.244.0.0/16, CNI lại lấy IP từ 192.168.0.0/16
   ✗ ĐÈ mạng máy chủ "host-only của VirtualBox/UTM" 192.168.56.0/24
   ✗ ĐÈ mạng máy chủ "mạng mặc định của Multipass (macOS)" 192.168.64.0/24
…
== Tình huống C: Hai bên khớp nhau nhưng cùng đè lên mạng của máy ảo
   kubeadm podSubnet = 192.168.0.0/16 | dải của CNI = 192.168.0.0/16 | mask mỗi node = /24
…
   ✗ ĐÈ mạng máy chủ "host-only của VirtualBox/UTM" 192.168.56.0/24
   ✗ ĐÈ mạng máy chủ "mạng mặc định của Multipass (macOS)" 192.168.64.0/24
…
== Tình huống D: Dải pod đè lên dải Service
…
   ✗ ĐÈ dải Service 10.96.0.0/12</div>
<p>Đọc output: tình huống A khớp và 256 dải <code>/24</code> đủ cho tối đa 256 node; B lệch (kubeadm cắt từ <code>10.244.0.0/16</code> nhưng CNI cấp IP từ <code>192.168.0.0/16</code>) và còn đè cả hai mạng của máy ảo; C khớp nhưng vẫn <em>đè mạng của máy chủ</em> — nguy hiểm vì node tưởng <code>192.168.56.x</code> là một pod. Muốn xem mọi tình huống, chạy lại lệnh trên: tệp <code>01-cidr-check.txt</code> chứa đủ.</p>
<pre><code class="language-bash"># trên cp1 — kubeadm đã truyền dải pod cho controller-manager chưa?
sudo grep -E "cluster-cidr|allocate-node-cidrs|node-cidr-mask-size" /etc/kubernetes/manifests/kube-controller-manager.yaml
# dải con của từng node (cột PODCIDR)
kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR
# cấu hình kubeadm đã lưu trong cụm
kubectl -n kube-system get configmap kubeadm-config -o yaml | grep -A4 networking</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> dòng <code>--cluster-cidr=10.244.0.0/16</code> cùng <code>--allocate-node-cidrs=true</code> trong manifest controller-manager (nếu đã đặt <code>podSubnet</code>); bảng nodes có ba hàng, cột PODCIDR là ba dải <code>/24</code> khác nhau nằm trong <code>10.244.0.0/16</code> (nếu node chưa có dải thì cột để trống — xem bẫy dưới). <strong>Đạt khi:</strong> ba dải con không trùng nhau và đều nằm trong <code>podSubnet</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dải mặc định trong tài liệu CNI đè lên mạng của bạn.</strong> Tệp mẫu <code>custom-resources.yaml</code> của Calico (phiên bản 3.33.1, đọc 09/12/2026) đặt <code>cidr: 192.168.0.0/16</code>. Dải này trùng cả mạng <code>192.168.56.0/24</code> lẫn <code>192.168.64.0/24</code> của máy ảo trong lab — chỉ chép nguyên tệp rồi <code>kubectl create</code> là tự tạo ra tình huống B/C ở trên. Luôn mở tệp, đổi <code>cidr</code> cho khớp <code>podSubnet</code> của kubeadm <em>trước</em> khi cài. Nếu node không có <code>.spec.podCIDR</code> (cột PODCIDR trống) thì kubeadm đã init mà không đặt <code>podSubnet</code>: một số CNI vẫn chạy bằng IPAM riêng, một số thì không — đặt <code>podSubnet</code> ngay từ đầu (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) rẻ hơn nhiều so với sửa sau.</p></div>
<h3>5. Cài Calico bằng operator: ba lệnh và một chỗ phải sửa</h3>
<p>Calico là một CNI (và bộ thực thi NetworkPolicy) của Tigera. Trang <a href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">Calico quickstart</a> (đọc 09/12/2026, bản <strong>v3.33.1</strong>) cài bằng <strong>operator</strong> (chương trình trong cụm tự cài và duy trì Calico, đọc cấu hình từ tài nguyên <code>Installation</code>): tạo các CRD, tạo operator, rồi tạo tài nguyên cấu hình. Số phiên bản và URL đổi theo thời gian — lúc bạn làm, <em>mở trang đó</em> lấy URL đúng bản. Cấu trúc ổn định hơn là ba bước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">CRD của Calico</span><span class="lz-d">Trang ghi hai URL theo phiên bản Kubernetes: <code>v3_projectcalico_org.yaml</code> cho cụm 1.36 trở lên, <code>v3_projectcalico_org-v1beta1.yaml</code> cho 1.34 hoặc 1.35. Chọn sai file là lỗi cài đầu tiên của người mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tigera operator</span><span class="lz-d"><code>tigera-operator.yaml</code> tạo namespace <code>tigera-operator</code> và một Deployment chạy operator.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">custom-resources.yaml (SỬA <code>cidr</code> TRƯỚC)</span><span class="lz-d">Tạo tài nguyên <code>Installation</code>: operator đọc nó rồi dựng <code>calico-node</code>, <code>calico-kube-controllers</code>… trong namespace <code>calico-system</code>.</span></div>
</div>
<p>Tệp mẫu của Calico (đã lưu nguyên văn trong <code>calico-custom-resources-v3.33.1.yaml</code>; bốn tài liệu: <code>Installation</code>, <code>APIServer</code>, <code>Goldmane</code>, <code>Whisker</code> — bản cũ hơn có thể ít hơn) nên chỉ cần quan tâm tài liệu đầu. Phần của bài đặt trong <code>calico-installation.yaml</code>, đã đổi <code>cidr</code> cho khớp lab:</p>
<pre><code class="language-yaml"># Phần Installation của custom-resources.yaml (Calico v3.33.1), đã đổi cidr cho khớp podSubnet của kubeadm
apiVersion: operator.tigera.io/v1
kind: Installation
metadata:
  name: default
spec:
  calicoNetwork:
    ipPools:
      - name: default-ipv4-ippool
        blockSize: 26
        cidr: 10.244.0.0/16
        encapsulation: VXLANCrossSubnet
        natOutgoing: Enabled
        nodeSelector: all()</code></pre>
<p>Các trường đáng đọc (theo trang <a href="https://docs.tigera.io/calico/latest/reference/installation/api" target="_blank" rel="noopener">Installation API</a>): <code>ipPools[].cidr</code> — dải IP cho pod, phải khớp <code>podSubnet</code>; <code>blockSize</code> — kích thước khối cấp phát cho mỗi node; <code>encapsulation</code> — cách chở gói giữa node (các giá trị có <code>IPIP</code>, <code>VXLAN</code>, <code>IPIPCrossSubnet</code>, <code>VXLANCrossSubnet</code>, <code>None</code>); <code>natOutgoing</code> — dịch địa chỉ pod khi ra ngoài cụm; <code>nodeSelector</code> — pool dùng cho node nào. Chương trình sau là <strong>chạy thật</strong>: kubectl client sinh một manifest (bằng <code>--dry-run=client</code>, vì máy soạn không có cụm) và js-yaml đọc lại các tệp YAML của bài, để chắc rằng không tệp nào thụt lề sai:</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/02-manifests.mjs</code></pre>
<div class="out"># kubectl create deployment net-probe --image=busybox:1.36 --replicas=2 --dry-run=client -o yaml -- sleep 3600
…
# đọc lại các tệp YAML của bài bằng js-yaml
kubeadm-config.yaml: kubeadm.k8s.io/v1beta4 ClusterConfiguration
calico-installation.yaml: operator.tigera.io/v1 Installation/default
test-pods.yaml: v1 Pod/net-a
test-pods.yaml: v1 Pod/net-b
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 Installation/default
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 APIServer/default
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 Goldmane/default
calico-custom-resources-v3.33.1.yaml: operator.tigera.io/v1 Whisker/default</div>
<p>Giờ lệnh cho cp1 của bạn. Mẹo kiểu thi: tải tệp về rồi dùng <code>sed</code> sửa <em>cidr</em> thay vì mở trình soạn thảo — chương trình dưới đây chạy đúng lệnh <code>sed</code> đó thật trên tệp mẫu rồi dùng js-yaml kiểm kết quả:</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/06-exam-fix.mjs</code></pre>
<div class="out">kubeadm podSubnet           : 10.244.0.0/16
cidr trong tài liệu gốc     : 192.168.0.0/16
cidr sau khi sed            : 10.244.0.0/16
số tài liệu YAML còn nguyên : 4 (Installation, APIServer, Goldmane, Whisker)
KẾT QUẢ: ĐẠT — cidr của CNI đã trùng podSubnet</div>
<pre><code class="language-bash"># 1) CRD — chọn đúng tệp theo phiên bản Kubernetes của cụm (xem trang quickstart). Ví dụ cụm 1.36+:
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/v3_projectcalico_org.yaml
# 2) operator
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/tigera-operator.yaml
# 3) tải tệp cấu hình, SỬA cidr cho khớp podSubnet, rồi tạo
curl -O https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/custom-resources.yaml
sed -i 's#192.168.0.0/16#10.244.0.0/16#' custom-resources.yaml
grep -n cidr custom-resources.yaml
kubectl create -f custom-resources.yaml
# 4) theo dõi tới khi mọi thành phần AVAILABLE=True
watch kubectl get tigerastatus
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> bước 3 in ra đúng dòng <code>cidr: 10.244.0.0/16</code> trước khi tạo; <code>kubectl get tigerastatus</code> có các hàng (ví dụ <code>calico</code>, <code>ippools</code>…) chuyển sang <code>AVAILABLE=True</code> sau vài phút; namespace <code>calico-system</code> có pod <code>calico-node</code> mỗi node ở trạng thái Running; <code>kubectl get nodes</code> chuyển từ NotReady sang <strong>Ready</strong> cho cả ba node. <strong>Đạt khi:</strong> ba node Ready và hai pod CoreDNS Running (mục 7). Nếu node vẫn NotReady sau vài phút, xem <code>kubectl -n calico-system get pods</code> và <code>kubectl -n tigera-operator logs deploy/tigera-operator</code> rồi bảng lỗi ở mục 9.</p></div>
<h3>6. Cilium là lựa chọn thay thế — và vì sao chỉ chọn MỘT</h3>
<p>Cilium là CNI dựa trên <strong>eBPF</strong> (chạy chương trình nhỏ ngay trong nhân Linux để xử lý gói tin). Trang cài đặt Cilium (đọc 09/12/2026) ghi: cần <strong>nhân Linux ≥ 5.10</strong>, cài bằng <code>cilium-cli</code> (<code>cilium install --version 1.20.5</code> ở thời điểm đọc), kiểm tra bằng <code>cilium status --wait</code>, thử mạng bằng <code>cilium connectivity test</code>. Dải pod đặt qua tuỳ chọn IPAM, ví dụ <code>ipam.operator.clusterPoolIPv4PodCIDRList</code>; còn <code>ipam.operator.clusterPoolIPv4MaskSize</code> chỉnh độ lớn dải cấp cho từng node (trang IPAM cluster-pool của Cilium). Dưới đây là cách làm trên lab (lệnh chạy trên cp1, kubeconfig đã sẵn):</p>
<pre><code class="language-bash"># kiểm nhân — Cilium cần &gt;= 5.10
uname -r
# dùng đúng dải pod của kubeadm (nếu cilium install báo không nhận --set, chạy cilium install --help: trang tài liệu có chỗ ghi --helm-set)
cilium install --version 1.20.5 --set ipam.operator.clusterPoolIPv4PodCIDRList=10.244.0.0/16
cilium status --wait
cilium connectivity test</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>cilium status --wait</code> đợi rồi báo các thành phần (agent, operator) ở trạng thái OK/ready; <code>kubectl get nodes</code> cả ba node Ready; <code>cilium connectivity test</code> chạy nhiều bài thử và kết thúc báo thành công (lệnh này tạo namespace và pod thử riêng, mất vài phút). <strong>Đạt khi:</strong> ba node Ready, CoreDNS Running, connectivity test không báo lỗi.</p></div>
<table><thead><tr><th>Tiêu chí</th><th>Calico (operator)</th><th>Cilium (cilium-cli)</th></tr></thead><tbody>
<tr><td>Dải pod cấu hình ở</td><td><code>ipPools[].cidr</code> trong tài nguyên <code>Installation</code></td><td><code>ipam.operator.clusterPoolIPv4PodCIDRList</code> (chế độ cluster-pool mặc định)</td></tr>
<tr><td>Công cụ kiểm</td><td><code>kubectl get tigerastatus</code></td><td><code>cilium status --wait</code>, <code>cilium connectivity test</code></td></tr>
<tr><td>Yêu cầu nổi bật (theo trang cài)</td><td>chọn CRD theo phiên bản Kubernetes</td><td>nhân Linux ≥ 5.10</td></tr>
<tr><td>Thực thi NetworkPolicy</td><td>Có</td><td>Có</td></tr>
<tr><td>Namespace thành phần</td><td><code>calico-system</code>, <code>tigera-operator</code></td><td>thường <code>kube-system</code> (kiểm bằng <code>kubectl get pods -A</code>)</td></tr>
</tbody></table>
<p><strong>Lưu ý NetworkPolicy:</strong> Calico và Cilium đều thực thi NetworkPolicy; <strong>Flannel thì không</strong> — cụm chỉ có Flannel vẫn nhận object NetworkPolicy nhưng không chặn gì. Đây là điều CKA và phỏng vấn hay hỏi; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a> dạy kỹ. Vì vậy câu "cần NetworkPolicy tới mức nào" là một tiêu chí chọn CNI thật sự.</p>
<p>Bài này chọn Calico làm đường chính vì ít điều kiện nhân hơn; hai plugin đều đạt mục tiêu của bài. Ghi nhớ quan trọng: <strong>mỗi cụm chỉ cài một</strong> CNI (trang tạo cụm kubeadm). Muốn thử Cilium sau khi đã cài Calico, đừng cài chồng — dựng lại cụm lab (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> có cách tạo lại) hoặc <code>kubeadm reset</code> rồi dọn <code>/etc/cni/net.d</code>. Đổi CNI trên cụm đang chạy là việc nguy hiểm — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a> giải thích vì sao gần như không nên.</p>
<div class="callout ok"><p>Cilium còn có thể thay luôn kube-proxy: lúc init phải bỏ phase cài kube-proxy bằng cờ <code>kubeadm init --skip-phases=addon/kube-proxy</code> (phase nhắc ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) — <strong>chưa làm ở bài này</strong>; đó là chủ đề bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>, đừng bật khi mới học.</p></div>
<h3>7. Thứ tự đúng: CNI → node Ready → CoreDNS Running</h3>
<p>Sau khi cài, đừng chỉ nhìn một cột. Hãy kiểm theo thứ tự ba lớp: <strong>(1)</strong> pod của CNI Running; <strong>(2)</strong> node chuyển Ready; <strong>(3)</strong> CoreDNS (hai bản mặc định theo thiết kế của kubeadm — bạn thấy số thật trên cụm của mình) chuyển Running và có IP thuộc dải pod. Khoảng nghỉ vài chục giây giữa các lớp là bình thường — CoreDNS chỉ được xếp <em>sau</em> khi taint not-ready biến mất (mục 2).</p>
<pre><code class="language-bash"># lớp 1 — pod của CNI (Calico: calico-system; Cilium: kube-system)
kubectl get pods -A -o wide
# lớp 1b — trên từng node: CNI đã ghi tệp cấu hình và cài chương trình chưa (chạy ssh vào cp1, w1, w2)
ls /etc/cni/net.d
ls /opt/cni/bin
# lớp 2 — node
kubectl get nodes
kubectl describe node w1 | grep -A8 Conditions
# lớp 3 — CoreDNS (nhãn k8s-app=kube-dns)
kubectl -n kube-system get pods -l k8s-app=kube-dns -o wide
# đối chiếu toleration thật của CoreDNS với dữ liệu mô phỏng ở mục 2
kubectl -n kube-system get deploy coredns -o yaml | grep -A8 tolerations</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>get pods -A</code>: pod của CNI ở Running trên từng node (một pod mỗi node nếu là DaemonSet); cột NODE và IP có giá trị. Lớp 1b (trên node): <code>ls /etc/cni/net.d</code> có tệp cấu hình (kiểu <code>10-calico.conflist</code>), <code>ls /opt/cni/bin</code> có các chương trình plugin. <code>get nodes</code>: STATUS <strong>Ready</strong> cho cp1, w1, w2. <code>describe node</code>: điều kiện <code>Ready</code> là True và không còn dòng "cni plugin not initialized". CoreDNS: các pod có <code>READY 1/1</code>, STATUS Running, IP nằm trong <code>10.244.0.0/16</code>. Nếu từng thấy CoreDNS Pending trước đó, <code>kubectl describe pod</code> của nó có sự kiện <code>FailedScheduling</code> nhắc taint — đó là chữ ký của mục 2. <strong>Đạt khi:</strong> cả ba lớp xanh và đúng thứ tự trên.</p></div>
<p>Nếu CoreDNS vẫn không lên mặc dù node đã Ready, đừng vội sửa CoreDNS: gần như chắc chắn vấn đề nằm ở mạng pod (mục 9). Cách CoreDNS hoạt động (Corefile, <code>forward</code>, <code>cache</code>) ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>.</p>
<h3>8. Kiểm pod-to-pod qua hai node: thử, rồi hiểu đường đi</h3>
<p>Mô hình mạng Kubernetes (trang <a href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">Cluster Networking</a>) đòi: mỗi pod có IP riêng và pod nói chuyện được với mọi pod khác, kể cả ở node khác. "Node Ready" chưa chứng minh điều đó — chỉ có thử mới chứng minh. Tệp <code>test-pods.yaml</code> của bài dựng hai pod busybox ghim bằng nhãn <code>kubernetes.io/hostname</code> lên hai worker khác nhau (w1 và w2), để chắc chắn gói tin phải <em>đi qua mạng giữa các node</em> chứ không chỉ quanh quẩn trong một máy:</p>
<pre><code class="language-yaml"># Hai pod ghim lên hai worker khác nhau để thử pod-to-pod qua hai node
apiVersion: v1
kind: Pod
metadata:
  name: net-a
  labels:
    app: net-test
spec:
  nodeSelector:
    kubernetes.io/hostname: w1
  containers:
    - name: busybox
      image: busybox:1.36
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: net-b
  labels:
    app: net-test
spec:
  nodeSelector:
    kubernetes.io/hostname: w2
  containers:
    - name: busybox
      image: busybox:1.36
      command: ["sleep", "3600"]</code></pre>
<pre><code class="language-bash">kubectl apply -f test-pods.yaml
kubectl get pods -o wide
# lấy IP của net-b rồi ping từ net-a (khác node)
B_IP=$(kubectl get pod net-b -o jsonpath='{.status.podIP}')
echo "$B_IP"
kubectl exec net-a -- ping -c 3 "$B_IP"
# và chiều ngược lại
A_IP=$(kubectl get pod net-a -o jsonpath='{.status.podIP}')
kubectl exec net-b -- ping -c 3 "$A_IP"
# dọn
kubectl delete -f test-pods.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>get pods -o wide</code>: net-a và net-b cùng <code>READY 1/1</code>, STATUS Running; cột NODE là w1 và w2 (khác nhau); cột IP là hai địa chỉ nằm trong <code>podSubnet</code> — nếu CNI dùng khối theo node thì cùng node sẽ gần nhau, khác node thì thuộc hai khối khác nhau. Lệnh ping in dòng thống kê kiểu "3 packets transmitted, 3 packets received, 0% packet loss". <strong>Đạt khi:</strong> cả hai chiều không mất gói. Nếu Pending hoặc ContainerCreating mãi: <code>kubectl describe pod net-a</code> đọc phần Events (mục 9).</p></div>
<p>Điều gì đã xảy ra giữa hai ping? Hãy theo gói tin. Chương trình dưới đây là <strong>mô phỏng</strong> đường đi trên <em>bảng định tuyến đơn giản hoá của bài</em> (<code>paths.yaml</code> — không phải đầu ra của lệnh <code>ip route</code>): mỗi node biết "dải nào ở local, dải nào gửi tới node nào"; chế độ <code>VXLANCrossSubnet</code> chỉ bọc VXLAN khi hai node ở hai subnet khác nhau. Nó bỏ qua ARP, MTU, conntrack, iptables/eBPF và NetworkPolicy.</p>
<pre><code class="language-bash">node chay/cka-2-3-cni-dau-tien/05-path-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải mạng thật) — mô hình mạng Kubernetes (kubernetes.io "Cluster Networking"): mỗi pod có IP riêng, pod nói chuyện được với mọi pod khác trên mọi node; tên giá trị VXLANCrossSubnet theo docs.tigera.io (Installation API); ý nghĩa dùng trong mô phỏng — chỉ bọc VXLAN khi gói đi qua ranh giới subnet của node, cùng subnet thì định tuyến thẳng — là cách hiểu thông dụng của chế độ này
BỎ QUA: ARP, MTU, conntrack, iptables/eBPF, NetworkPolicy; bảng định tuyến dưới đây là bảng của bài, KHÔNG phải đầu ra của lệnh ip route.
…
== 2. hai node cùng subnet (net-a → net-b)
   net-a (10.244.1.2 @ w1) → net-b (10.244.2.2 @ w2)
   node w1: route 10.244.2.0/24 → next hop node w2 (192.168.56.12); cùng subnet node: có; chế độ VXLANCrossSubnet → định tuyến thẳng, không bọc
   ✓ node w2: 10.244.2.0/24 là LOCAL → chuyển qua veth tới net-b
…
== 3. hai node khác subnet (net-a → net-c): VXLANCrossSubnet mới bọc
   net-a (10.244.1.2 @ w1) → net-c (10.244.3.2 @ w3)
   node w1: route 10.244.3.0/24 → next hop node w3 (192.168.99.13); cùng subnet node: không; chế độ VXLANCrossSubnet → BỌC VXLAN
   ✓ node w3: 10.244.3.0/24 là LOCAL → chuyển qua veth tới net-c
…
== 4. node w3 không có route về dải của w2 (net-c → net-b): thiếu route
   net-c (10.244.3.2 @ w3) → net-b (10.244.2.2 @ w2)
   ✗ node w3: không có route nào khớp 10.244.2.2 → gói đi theo route mặc định ra mạng ngoài, KHÔNG tới pod
…
== 5. IP đích nằm ngoài mọi dải podCIDR của cụm (ví dụ CNI cấp IP từ dải khác kubeadm)
   net-a (10.244.1.2 @ w1) → net-x (192.168.5.7 @ w1)
   ✗ node w1: không có route nào khớp 192.168.5.7 → gói đi theo route mặc định ra mạng ngoài, KHÔNG tới pod</div>
<p>Đọc output: hai node cùng subnet thì định tuyến thẳng, không bọc; khác subnet thì bọc VXLAN (gói được "đóng hộp" để vượt qua router giữa hai subnet — nên MTU hiệu dụng nhỏ đi, chi tiết ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>); và khi một node <strong>thiếu route</strong> hay IP đích nằm ngoài mọi dải của cụm, gói không bao giờ tới pod — đó là hình dạng của lỗi "dải lệch" ở mục 4. Nếu bạn muốn đọc ARP và veth cấp thấp, bài <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-5-mang">OS 12.5 — Mạng container bằng tay: veth, bridge, NAT</a> dựng bằng tay một mạng container nhỏ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hop 1</span><span class="lz-t">net-a gửi tới IP của net-b</span><span class="lz-d">Gói đi ra khỏi card ảo <code>eth0</code> của pod, qua cặp veth tới node w1.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 2</span><span class="lz-t">w1 tra bảng route</span><span class="lz-d">Dải của net-b thuộc node w2 → next hop là địa chỉ node w2 (bọc VXLAN nếu khác subnet).</span></div>
  <div class="lz-step"><span class="lz-k">Hop 3</span><span class="lz-t">w2 nhận</span><span class="lz-d">Dải đó là local trên w2 → chuyển qua veth vào pod net-b.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 4</span><span class="lz-t">net-b trả lời</span><span class="lz-d">Đi ngược chiều với đúng cách đó; nếu NetworkPolicy chặn thì gói bị bỏ ở đây (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> và khoá kubernetes).</span></div>
</div>
<h3>9. Hỏng theo những cách nào — và hai chuyện có thật</h3>
<p>Bảng "triệu chứng → nghi ngờ → lệnh kiểm" cho mạng pod mới dựng. Mỗi dòng là một chỗ đã nêu ở trên; hãy đọc <code>describe</code> và log <em>trước</em> khi đoán:</p>
<table><thead><tr><th>Triệu chứng</th><th>Nghi ngờ đầu tiên</th><th>Lệnh kiểm</th></tr></thead><tbody>
<tr><td>Node NotReady, không có pod CNI</td><td>Chưa cài CNI (bình thường sau init)</td><td><code>kubectl get pods -A</code>; <code>ls /etc/cni/net.d</code> trên node</td></tr>
<tr><td>Pod CNI không lên / CrashLoopBackOff</td><td>Thiếu điều kiện nhân/sysctl (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>), CRD sai phiên bản, dải đè</td><td><code>kubectl -n calico-system describe pod …</code>; <code>kubectl logs …</code></td></tr>
<tr><td>CoreDNS Pending</td><td>Node còn taint not-ready — chưa có CNI</td><td><code>kubectl -n kube-system describe pod -l k8s-app=kube-dns</code> (mục Events)</td></tr>
<tr><td>Pod kẹt ContainerCreating</td><td>CNI ADD thất bại khi dựng sandbox</td><td>Events của pod; trên node: <code>sudo journalctl -u containerd</code> và <code>sudo crictl pods</code></td></tr>
<tr><td>Pod chạy nhưng khác node không ping được</td><td>Dải lệch/đè; thiếu route; tường lửa giữa các máy ảo chặn gói bọc (VXLAN dùng UDP 4789 giữa các node, IPIP dùng giao thức IP số 4, Calico BGP dùng TCP 179 — kiểm theo tài liệu CNI của bạn; với <code>VXLANCrossSubnet</code> chỉ gói qua subnet khác mới bị bọc)</td><td>đối chiếu <code>podSubnet</code> với IP pool (mục 4); <code>kubectl get nodes -o wide</code></td></tr>
<tr><td>Pod không ra được Internet</td><td>NAT ra ngoài (<code>natOutgoing</code>) hoặc <code>ip_forward</code> tắt</td><td>xem lại bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> (sysctl); <code>cat /proc/sys/net/ipv4/ip_forward</code> trên node</td></tr>
<tr><td>Sau kubeadm reset cài CNI khác lại lỗi</td><td>Tệp cũ trong <code>/etc/cni/net.d</code> thắng</td><td><code>ls /etc/cni/net.d</code>, xoá tệp của CNI cũ rồi khởi động lại containerd</td></tr>
</tbody></table>
<p>Hai chuyện có thật để nhớ rằng mạng cụm là chỗ hay gãy khi có thay đổi (chỉ ghi đúng mức đã được công bố; chi tiết ở trang k8s.af):</p>
<ul>
<li><strong>Reddit, "Pi-Day", 14/03/2023</strong> — sự cố xảy ra khi nâng cụm từ Kubernetes 1.23 lên 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn, và cấu hình Calico dựa vào nhãn đó đã chọn nhầm node. Bài học: cấu hình CNI thường dựa vào nhãn/selector của node; trước khi nâng cấp phải đọc ghi chú phát hành xem nhãn nào đổi tên (chương 3 sẽ làm việc này).</li>
<li><strong>Datadog, 08/03/2023</strong> — một bản vá systemd ảnh hưởng tới các route do Cilium quản lý trên node. Bài học: mạng pod phụ thuộc cả vào hệ điều hành lẫn CNI; nâng cấp gói hệ thống trên node (cả "chỉ là vá bảo mật") cũng phải được thử trên cụm nháp trước.</li>
</ul>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật về Kubernetes, có các vụ nói trên.</span></span>
</a>
<p>Cả hai vụ đều <em>không</em> do người cài CNI sai ở ngày đầu — chúng nằm ở vòng đời sau đó. Với bài này, điều rút ra là: CNI là thành phần "ghim chặt" với phiên bản Kubernetes, nhãn node và hệ điều hành, nên cần được ghi lại (phiên bản, tệp cấu hình trong Git) như mọi thành phần khác — đó là mốc dự án của chương này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — reset rồi nghĩ là sạch.</strong> Sau <code>kubeadm reset</code>, tệp trong <code>/etc/cni/net.d</code>, cặp veth/bridge cũ và luật iptables vẫn còn (reset không dọn chúng — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>). Cài một CNI mới lên một máy "đã reset" mà không dọn là công thức cho những lỗi kỳ lạ: pod lấy IP từ dải cũ, hoặc hai CNI tranh nhau. Cách tránh: dọn <code>/etc/cni/net.d</code>, khởi động lại containerd (hoặc cả máy) trước khi init lại.</p></div>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<div class="note-ct"><p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên <strong>một VPS</strong> (frontend Next.js, backend Express, PostgreSQL, Redis). Mạng ở đây là <strong>mạng bridge của Docker</strong>: Compose tạo một mạng, mỗi container có IP trong mạng đó và gọi nhau bằng tên dịch vụ — tất cả nằm trong <em>một máy</em>, nên không có chuyện "gói tin đi qua node khác", không cần CNI, không cần khớp dải CIDR giữa hai thành phần. Cách Docker làm bridge mặc định có ở <a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1 — Mạng, và vì sao bridge mặc định là cái sai</a>.</p></div>
<p>CNI đáng giá khi bạn có <strong>từ hai node trở lên</strong> và muốn mọi pod gọi nhau trực tiếp bằng IP riêng không cần NAT — đúng điều trang Cluster Networking đặt ra. Một VPS + Compose thì rẻ hơn và đủ dùng, chừng nào một máy còn chịu nổi tải và việc tráo container bằng script còn đủ nhanh, đủ chấp nhận được với người dùng.</p>
<p>Có một điểm tương đồng đáng nhớ với sự cố thật của cuongthai.com ngày 18/08/2026 (build ảnh bằng nhầm Dockerfile, mọi bước xanh nhưng backend khởi động lại vô tận, API chết 502 khoảng bảy phút): <strong>"lệnh chạy xong" không có nghĩa "hệ thống chạy được"</strong>. <code>kubectl create -f custom-resources.yaml</code> báo <em>created</em> không chứng minh node Ready hay pod ở hai node ping được nhau — đó là lý do mục 7 và 8 là hai lớp kiểm chứng riêng, giống chốt kiểm "build xanh chưa đủ" của cuongthai.com.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chọn CNI một lần, ghi lại.</strong> Với cụm tự host ở ngân hàng hay khách hàng doanh nghiệp, CNI (và phiên bản) được chọn theo yêu cầu: có cần NetworkPolicy không, nhân Linux của khách là bản nào, có cần mã hoá lưu lượng giữa node không. Quyết định này đi vào tài liệu thiết kế và <em>tệp cấu hình đặt trong Git</em> cùng <code>kubeadm-config.yaml</code>.</li>
<li><strong>Dải IP được cấp phát có kế hoạch.</strong> Đội mạng của khách thường giữ bảng địa chỉ; dải pod/Service phải được họ duyệt để không đè mạng nội bộ hay mạng của cụm khác (nhất là khi các cụm sau này cần nối với nhau). Đổi dải sau khi chạy là việc rất đau.</li>
<li><strong>Thay đổi qua change request.</strong> Động vào CNI trên cụm đang chạy có thể làm đứt mạng toàn cụm — nên qua change request, thử trên cụm nháp trước, có lịch và người trực.</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp gì?</strong> Thường là được giao cụm nháp "node nào đó NotReady" hay "pod không ra Internet" kèm một runbook: đọc <code>describe node</code>, kiểm pod CNI, kiểm tệp trong <code>/etc/cni/net.d</code>, đối chiếu dải. Biết đọc theo chuỗi ở mục 2 và bảng ở mục 9 là đủ để làm tốt phần đó.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): control plane do nhà cung cấp lo và CNI thường đã gắn sẵn theo cách của nhà cung cấp (kiểm trang của từng dịch vụ), nhưng đội vẫn chịu trách nhiệm về dải địa chỉ, add-on mạng và nâng cấp; bài của khoá <code>aws-devops-pro</code> sẽ học kỹ phần EKS (đang soạn).</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ tự soạn theo phong cách CKA: đề ngắn, có thời gian gợi ý, làm bằng lệnh. Thử tự làm <em>trước</em> khi đọc lời giải.</p>
<div class="callout warn"><p><strong>Tác vụ A (gợi ý 8 phút).</strong> Cụm kubeadm có <code>podSubnet: 10.244.0.0/16</code>; cả ba node đang NotReady và CoreDNS Pending. Tệp <code>/home/candidate/custom-resources.yaml</code> là tệp Installation của Calico với <code>cidr: 192.168.0.0/16</code>. Hãy sửa cho khớp cụm, cài, rồi chứng minh cả ba node Ready.</p></div>
<pre><code class="language-bash"># 1) đọc podSubnet thật của cụm (không đoán)
sudo grep -E "cluster-cidr" /etc/kubernetes/manifests/kube-controller-manager.yaml
# 2) sửa cidr rồi kiểm lại
sed -i 's#192.168.0.0/16#10.244.0.0/16#' /home/candidate/custom-resources.yaml
grep -n cidr /home/candidate/custom-resources.yaml
# 3) cài (CRD và operator của Calico giả định đã có từ đề)
kubectl create -f /home/candidate/custom-resources.yaml
# 4) chứng minh
kubectl get nodes
kubectl -n kube-system get pods -l k8s-app=kube-dns</code></pre>
<div class="callout ok"><p><strong>Chấm:</strong> ba node Ready và CoreDNS Running. Sai hay gặp: sửa nhầm dải của <em>Service</em> thay vì dải pod; quên bước 1 nên đoán sai <code>podSubnet</code>; không kiểm lại bằng <code>grep</code>. Phần chạy thật ở máy soạn của đúng thao tác <code>sed</code> này là demo <code>06-exam-fix.mjs</code> ở mục 5.</p></div>
<div class="callout warn"><p><strong>Tác vụ B (gợi ý 5 phút).</strong> Ghi vào <code>/tmp/podcidr.txt</code> mỗi dòng <code>tên-node dải-pod</code> cho cả ba node, và vào <code>/tmp/ip-net-b.txt</code> IP của pod <code>net-b</code>.</p></div>
<pre><code class="language-bash">kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name} {.spec.podCIDR}{"&#92;n"}{end}' &gt; /tmp/podcidr.txt
kubectl get pod net-b -o jsonpath='{.status.podIP}' &gt; /tmp/ip-net-b.txt
cat /tmp/podcidr.txt /tmp/ip-net-b.txt</code></pre>
<div class="callout ok"><p><strong>Chấm:</strong> tệp thứ nhất có ba dòng, mỗi dòng hai cột; IP trong tệp thứ hai nằm trong dải <code>podCIDR</code> của đúng node chạy net-b (w2). Dùng <code>jsonpath</code> thay vì copy tay để tránh sai chữ.</p></div>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher).</strong> <em>"Vừa kubeadm init xong, kubectl get nodes báo NotReady và CoreDNS Pending. Bạn làm gì?"</em></p>
<ul>
<li><strong>Trả lời mẫu:</strong> "Em xem <code>kubectl describe node</code> để đọc lý do — thường là mạng container runtime chưa sẵn sàng vì chưa cài CNI. Đây là bình thường sau init. Em chọn một CNI như Calico, sửa dải <code>cidr</code> cho khớp <code>podSubnet</code> của kubeadm rồi cài, sau đó kiểm node chuyển Ready và CoreDNS Running."</li>
<li><strong>Đào sâu:</strong> "Vì sao control plane vẫn chạy mà CoreDNS lại Pending?" → static pod và kube-proxy dùng hostNetwork nên không cần CNI; CoreDNS là pod bình thường, không dung thứ taint not-ready nên bị scheduler loại.</li>
<li><strong>Lỗi hay gặp:</strong> nhảy vào sửa CoreDNS hoặc khởi động lại kubelet; hoặc <code>kubeadm reset</code> làm lại từ đầu trong khi chỉ thiếu CNI.</li>
</ul>
<p><strong>Câu 2 (fresher → 1–2 năm).</strong> <em>"Pod CIDR 'khớp' nghĩa là gì, và lệch thì có chuyện gì?"</em></p>
<ul>
<li><strong>Trả lời mẫu:</strong> "Dải pod kubeadm nhận (<code>--pod-network-cidr</code>/<code>podSubnet</code>) và dải IP pool trong cấu hình của CNI phải là một. Nếu lệch, các thành phần của cụm hiểu 'dải pod' khác nhau, pod có thể nhận IP ngoài dải cụm trông đợi và gói không tới được. Dải còn không được đè mạng của máy chủ hay dải Service."</li>
<li><strong>Đào sâu:</strong> "Cụm đã chạy rồi, đổi <code>podSubnet</code> được không?" → không có thao tác một dòng an toàn; cần kế hoạch và cửa sổ bảo trì, nên người ta chọn dải đúng ngay từ đầu (nhiều đội chọn dựng cụm mới thay vì sửa tại chỗ).</li>
<li><strong>Lỗi hay gặp:</strong> chỉ nhớ "dải mặc định của tài liệu" mà không kiểm nó có đè mạng của mình; nhầm dải pod với dải Service.</li>
</ul>
<p><strong>Câu 3 (1–2 năm).</strong> <em>"Hai pod khác node không ping được nhau dù node Ready. Bạn kiểm theo thứ tự nào?"</em></p>
<ul>
<li><strong>Trả lời mẫu:</strong> "Trước hết xác nhận pod cùng node ping được (loại trừ lỗi pod). Rồi xem IP hai pod nằm trong dải nào, node có <code>podCIDR</code>/IP pool khớp không. Xem pod CNI trên hai node có Running và log có lỗi không. Cuối cùng kiểm đường giữa hai máy: tường lửa/nhóm bảo mật có chặn kiểu đóng gói của CNI, và MTU."</li>
<li><strong>Đào sâu:</strong> "Vì sao cùng node ping được còn khác node thì không?" → cùng node gói đi qua veth và bridge/route cục bộ, không rời máy; khác node mới cần route hoặc đóng gói qua mạng giữa các máy — nơi thiếu route, tường lửa hoặc MTU lộ ra.</li>
<li><strong>Lỗi hay gặp:</strong> đoán rồi khởi động lại pod/node thay vì đọc Events, log CNI và bảng định tuyến.</li>
</ul>
<p><strong>Câu 4 (3+ năm).</strong> <em>"Cụm tự host cho ngân hàng, bạn chọn Calico hay Cilium, và rủi ro khi nâng cấp CNI?"</em></p>
<ul>
<li><strong>Trả lời mẫu:</strong> "Chọn theo yêu cầu chứ không theo xu hướng: nhân Linux của khách có đủ cho eBPF không, cần NetworkPolicy tới mức nào, đội có kinh nghiệm vận hành gì, có hỗ trợ thương mại không. Chọn xong ghi vào tài liệu thiết kế, ghim phiên bản, đặt cấu hình trong Git. Nâng cấp CNI đi qua change request, thử trên cụm nháp, vì CNI gắn với phiên bản Kubernetes, nhãn node và hệ điều hành."</li>
<li><strong>Đào sâu:</strong> "Đổi CNI trên cụm đang chạy thì sao?" → gần như không nên: mọi pod phải được tạo lại vì IP và cấu hình mạng đổi; thực tế thường dựng cụm mới rồi chuyển workload.</li>
<li><strong>Lỗi hay gặp:</strong> coi CNI như "cài một lần rồi quên", không có kế hoạch nâng cấp; không nhắc các vụ như Reddit 2023 khi nâng cấp làm đổi nhãn node.</li>
</ul>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Mô hình mạng, đặc tả CNI chi tiết và các chế độ kube-proxy: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>. Chọn/vận hành Calico, Cilium, Flannel: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>. CoreDNS: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>. Service/EndpointSlice từ phía quản trị: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>.</li>
<li>Gom cờ <code>--pod-network-cidr</code> vào tệp cấu hình và lưu vào Git: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>. Control plane sẵn sàng cao: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
<li>Gỡ lỗi theo phương pháp: node NotReady (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>) và mạng hỏng (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>).</li>
<li>Đọc thêm nền tảng: <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Tường lửa, và gói tin thật ra dừng ở đâu</a> (iptables/nft và NAT — thứ kube-proxy và nhiều CNI dựa vào), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-3-ethernet-arp">Mạng 1.4 — Ethernet, MAC và ARP</a> (frame tìm thiết bị kế tiếp thế nào).</li>
<li>Lộ trình nghề: <a href="/roadmap/devops">lộ trình DevOps</a> và <a href="/roadmap/kubernetes">lộ trình Kubernetes</a>. Phần Service, Ingress, NetworkPolicy cho ứng dụng sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn).</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên máy bạn: chạy <code>node chay/cka-2-3-cni-dau-tien/01-cidr-check.mjs</code>. Mở <code>scenarios.yaml</code>, thêm tình huống <code>F</code> với <code>kubeadmPodSubnet</code> và <code>cniPool</code> là dải bạn định dùng cho lab thật (và sửa <code>hostNetworks</code> cho đúng mạng máy ảo của bạn), chạy lại cho tới khi ra "khớp và không đè".</li>
<li>Trên cp1: <code>ls /etc/cni/net.d</code> (ghi lại kết quả — chưa có CNI thì trống), rồi cài Calico (mục 5) với <code>cidr</code> đã sửa; theo dõi <code>kubectl get nodes -w</code> tới khi cả ba Ready.</li>
<li>Kiểm ba lớp ở mục 7, sau đó chạy <code>test-pods.yaml</code> và ping hai chiều giữa net-a và net-b (mục 8). Ghi lại hai IP và node của chúng.</li>
<li>Ghi hai tệp <code>kubeadm-config.yaml</code> và <code>calico-installation.yaml</code> (bản đã sửa cidr) vào kho Git của dự án "Cụm LabFlow tự quản trị" và commit — đây là một phần của mốc dự án chương 2.</li>
</ol><p><strong>Đạt khi:</strong> <code>kubectl get nodes</code> báo ba node Ready, hai pod CoreDNS Running, ping giữa net-a (w1) và net-b (w2) không mất gói ở cả hai chiều, và <code>git log --oneline</code> có commit chứa hai tệp cấu hình.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CNI — Container Network Interface (giao diện mạng container)</span><span class="v">Đặc tả để runtime gọi một plugin cấp mạng cho pod: lệnh qua biến môi trường, cấu hình JSON qua stdin, kết quả JSON qua stdout.</span></div>
  <div class="kv"><span class="k">Pod CIDR / podSubnet (dải IP của pod)</span><span class="v">Khoảng địa chỉ mọi pod lấy IP; phải đồng nhất giữa kubeadm và CNI, và không đè mạng máy chủ hay dải Service.</span></div>
  <div class="kv"><span class="k">IPAM — IP Address Management (cấp phát địa chỉ IP)</span><span class="v">Phần của CNI quyết định pod nào nhận IP nào, thường theo khối từ một IP pool.</span></div>
  <div class="kv"><span class="k">hostNetwork (dùng mạng của máy chủ)</span><span class="v">Pod chạy trên mạng của node nên không cần CNI — như static pod của control plane và kube-proxy.</span></div>
  <div class="kv"><span class="k">Taint not-ready (nhãn "chưa sẵn sàng" trên node)</span><span class="v">Taint <code>node.kubernetes.io/not-ready</code> gắn khi Ready=False; pod không dung thứ thì không được xếp lên node đó.</span></div>
  <div class="kv"><span class="k">Sandbox (hộp cát của pod)</span><span class="v">Network namespace dùng chung của mọi container trong pod; CNI ADD gắn mạng vào nó.</span></div>
  <div class="kv"><span class="k">VXLAN (đóng gói gói tin qua mạng khác)</span><span class="v">Cách "đóng hộp" gói tin pod để chở qua mạng giữa các node; <code>VXLANCrossSubnet</code> chỉ bọc khi qua ranh giới subnet.</span></div>
  <div class="kv"><span class="k">Operator (chương trình tự cài và duy trì)</span><span class="v">Chương trình trong cụm đọc một tài nguyên cấu hình (như <code>Installation</code> của Calico) rồi dựng các thành phần tương ứng.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Sau <code>kubeadm init</code> node NotReady và CoreDNS Pending là bình thường: runtime chưa có cấu hình CNI nên kubelet báo Ready=False, taint not-ready khiến CoreDNS bị loại.</li>
<li>CNI là chương trình được runtime gọi (lệnh qua biến môi trường, cấu hình qua stdin, kết quả JSON) — không phải một dịch vụ; cấu hình ở <code>/etc/cni/net.d</code>, tệp thực thi ở <code>/opt/cni/bin</code>.</li>
<li>Dải pod phải khớp giữa <code>podSubnet</code> của kubeadm và IP pool của CNI, và không đè mạng máy chủ hay dải Service; dải mặc định trong tài liệu CNI thường không hợp lab của bạn.</li>
<li>Calico cài bằng ba bước (CRD, operator, custom-resources đã sửa <code>cidr</code>); Cilium bằng <code>cilium install</code> và cần nhân ≥ 5.10; mỗi cụm chỉ một CNI.</li>
<li>Kiểm theo ba lớp: pod CNI Running → node Ready → CoreDNS Running; rồi chứng minh bằng ping pod-to-pod giữa hai worker.</li>
<li>CNI gắn chặt với phiên bản Kubernetes, nhãn node và hệ điều hành (Reddit và Datadog 2023) — ghi lại phiên bản và đặt cấu hình trong Git.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm (kubernetes.io)</span><span class="lc-sub">Mục "Installing a Pod network add-on": CNI, CoreDNS và dải không đè.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Plugins (kubernetes.io)</span><span class="lc-sub">Thư mục cấu hình/nhị phân CNI và việc kubelet không còn quản lý CNI từ 1.24.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking (kubernetes.io)</span><span class="lc-sub">Mô hình mạng: mỗi pod một IP, pod nói chuyện được với mọi pod.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Calico quickstart (docs.tigera.io)</span><span class="lc-sub">Các bước cài Calico bằng operator, theo từng phiên bản Kubernetes.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/reference/installation/api" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Calico Installation API</span><span class="lc-sub">Các trường ipPools, encapsulation, blockSize… của tài nguyên Installation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations (kubernetes.io)</span><span class="lc-sub">Taint not-ready và cách pod dung thứ taint.</span></span>
</a>
<a class="link-card" href="https://coredns.io/manual/toc/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CoreDNS manual (coredns.io)</span><span class="lc-sub">Đọc trước khi sang bài CoreDNS: Corefile và plugin.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — kubeadm configuration files: ClusterConfiguration, InitConfiguration, KubeletConfiguration|||2.4 — Tệp cấu hình kubeadm: ClusterConfiguration, InitConfiguration, KubeletConfiguration",
      slug: "cka-2-4-kubeadm-config",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom cờ kubeadm thành một tệp cấu hình v1beta4 (Init, Cluster, Kubelet), đặt vào Git không lộ bí mật, đọc bản sao trong ConfigMap kubeadm-config, và đổi cấu hình khi cụm đã chạy đúng thứ tự — có kubectl, openssl và mô phỏng chạy thật trên chính tệp của bài.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.4 — kubeadm config files: Cluster, Init and Kubelet configuration|||2.4 — Tệp cấu hình kubeadm: ClusterConfiguration, InitConfiguration, KubeletConfiguration
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · kubeadm configuration files</span>
<h2>Do not build a cluster with a long string of flags: write a file, check it, keep it in Git, and know where the running cluster keeps its copy</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 17:48</strong>, the video says: run <code>kubeadm upgrade diff</code> with the cluster config file to preview.<br><strong>Correct:</strong> that command fails on a ClusterConfiguration file. Edit the <code>kubeadm-config</code> ConfigMap first, then run <code>sudo kubeadm upgrade diff</code> with no file.</li></ul></div>
<p class="lead">In lessons 2.1–2.3 you built the cluster with commands and a few flags. This lesson gathers every one of those choices into <strong>one kubeadm configuration file</strong> made of three kinds of documents: <code>InitConfiguration</code>, <code>ClusterConfiguration</code> and <code>KubeletConfiguration</code>. You will learn what each kind decides, where kubeadm keeps a copy of them in the cluster (the <strong>ConfigMaps</strong> in <code>kube-system</code>), how to put the file in Git without leaking secrets, and — the most important thing in real work — how to change a value <em>after the cluster is running</em> in the right order, because editing a ConfigMap alone changes nothing yet.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-2-4-kubeadm-config/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-2-4-kubeadm-config/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: the control plane is kube-apiserver, etcd, the scheduler and the controller-manager, and those components run inside the cluster in the <code>kube-system</code> namespace. In the earlier lessons of this course you saw kubeadm build them as static pods (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) and glimpsed a minimal configuration file (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>) — this lesson explains that file in full.</p></div>
<p>An everyday picture: building the house by <strong>telling each worker out loud</strong> gives something different every time and nobody remembers what was said yesterday. Building from <strong>one written order form</strong> is different: the form is filed (Git), anyone can read it again, and a second person can build the very same house. kubeadm also <strong>pins a copy of the form in the lobby</strong> (the ConfigMaps) so that at the next repair or upgrade a new worker can read which form the house was built from.</p>
<p>Scope: <strong>kubeadm's configuration</strong> — the file, its copy in the cluster, and changing configuration once the cluster runs. It does not re-teach init/join steps (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) or pod networking (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>); <code>controlPlaneEndpoint</code> and several control planes are left to lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>; upgrading with kubeadm is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; certificates are chapter 5. Lab: the three VMs cp1, w1, w2 (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>). The authoring machine (macOS) has no cluster and no kubeadm: commands on the VMs are things <strong>you type</strong>; what runs for real here is the <strong>kubectl client</strong>, <strong>openssl</strong>, <strong>js-yaml</strong> and a few <strong>simulations</strong> reading this lesson's own files.</p>
<h3>2. One file instead of long flags: several YAML documents, one kind each</h3>
<p>The page <a href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">kubeadm Configuration (v1beta4)</a> says plainly: the preferred way to configure kubeadm is to pass <strong>one YAML file</strong> with the <code>--config</code> option; only the most common choices also exist as flags. One file can hold <strong>several configuration kinds</strong>, separated by three dashes <code>---</code>. Each kind is a YAML document with its own <code>apiVersion</code> and <code>kind</code>:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">InitConfiguration (the init-only settings)</span><span class="v">For <code>kubeadm init</code>: things tied to <strong>this machine, this run</strong> — bootstrap tokens, the address the API server advertises, the node name, the CRI socket, taints. It is never uploaded to the cluster.</span></div>
  <div class="kv"><span class="k">ClusterConfiguration (cluster-wide settings)</span><span class="v">Things that belong to <strong>the whole cluster</strong>: Kubernetes version, network ranges, etcd, flags for the apiserver/controller-manager/scheduler, certificate directory, image registry. It is uploaded to the <code>kubeadm-config</code> ConfigMap.</span></div>
  <div class="kv"><span class="k">KubeletConfiguration (kubelet settings)</span><span class="v">Shared settings for <strong>every kubelet</strong> in the cluster (apiVersion <code>kubelet.config.k8s.io/v1beta1</code>). It is written to <code>/var/lib/kubelet/config.yaml</code> and uploaded to the <code>kubelet-config</code> ConfigMap.</span></div>
  <div class="kv"><span class="k">KubeProxyConfiguration (kube-proxy settings)</span><span class="v">The same for kube-proxy (apiVersion <code>kubeproxy.config.k8s.io/v1alpha1</code>); this lesson only mentions it.</span></div>
  <div class="kv"><span class="k">JoinConfiguration (the join-only settings)</span><span class="v">For <code>kubeadm join --config</code>: how a node finds and trusts the cluster (<code>discovery</code>), the node name, and whether it also becomes a control plane.</span></div>
  <div class="kv"><span class="k">ResetConfiguration, UpgradeConfiguration</span><span class="v">For <code>kubeadm reset</code> and <code>kubeadm upgrade</code> with <code>--config</code>; per the v1beta4 page they are supported since 1.31.</span></div>
</div>
<p>For <code>kubeadm init</code> the kinds in use are <code>InitConfiguration</code>, <code>ClusterConfiguration</code>, <code>KubeProxyConfiguration</code> and <code>KubeletConfiguration</code>, and <strong>only one of the first two is mandatory</strong>; any kind you leave out gets default values. If you include a kind that does not belong to that action (for example a <code>JoinConfiguration</code> in an init file) kubeadm ignores it and prints a warning. One safety detail worth remembering: you may override most defaults, <em>except a small group tied to security</em> — for example you cannot turn off the apiserver's Node and RBAC authorization. The flow of one file:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You write the file</span><span class="lz-d">One file, several YAML documents separated by <code>---</code>; anything left out gets kubeadm's default. The file lives in Git (section 7).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">kubeadm init --config</span><span class="lz-d">kubeadm reads each document by <code>apiVersion</code>/<code>kind</code>. Command-line flags cover only a small part of the choices; the kubeadm init page warns that mixing <code>--config</code> with other flags "may not be allowed" — pick one way.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Written to the machine</span><span class="lz-d">From ClusterConfiguration kubeadm generates the static pods in <code>/etc/kubernetes/manifests</code> and the certificates in <code>/etc/kubernetes/pki</code>; from KubeletConfiguration it generates <code>/var/lib/kubelet/config.yaml</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">A copy goes up to the cluster</span><span class="lz-d">The <code>upload-config</code> phase puts the ClusterConfiguration and the kubelet configuration into ConfigMaps in <code>kube-system</code> so that <code>join</code>, <code>reset</code> and <code>upgrade</code> can read them later (section 8).</span></div>
</div>
<h3>3. The three main documents: which belong to this machine, which to the whole cluster</h3>
<p>The three kinds you meet every day differ in one question: <strong>how long does this value live and where?</strong> Understanding that is understanding why changing configuration after the build (section 9) has a different path for each kind.</p>
<table><thead><tr><th>Document</th><th>Answers the question</th><th>Typical fields (per the v1beta4 page)</th><th>Uploaded to the cluster?</th></tr></thead><tbody>
<tr><td><code>InitConfiguration</code></td><td>Which machine is running <code>init</code> and how does it register?</td><td><code>nodeRegistration</code> (<code>name</code>, <code>criSocket</code>, <code>taints</code>, <code>kubeletExtraArgs</code>, <code>ignorePreflightErrors</code>), <code>localAPIEndpoint</code> (<code>advertiseAddress</code>, <code>bindPort</code>), <code>bootstrapTokens</code>, <code>certificateKey</code>, <code>skipPhases</code>, <code>patches</code>, <code>timeouts</code>, <code>dryRun</code></td><td>No. The v1beta4 page: these fields are used only the first time <code>kubeadm init</code> runs and are <em>not</em> uploaded to the <code>kubeadm-config</code> ConfigMap; tokens in particular because they are sensitive.</td></tr>
<tr><td><code>ClusterConfiguration</code></td><td>What does this cluster look like?</td><td><code>kubernetesVersion</code>, <code>clusterName</code>, <code>controlPlaneEndpoint</code>, <code>networking</code>, <code>etcd</code>, <code>apiServer</code>/<code>controllerManager</code>/<code>scheduler</code> (<code>extraArgs</code>, <code>extraVolumes</code>, <code>extraEnvs</code>, <code>certSANs</code>), <code>dns</code>, <code>proxy</code>, <code>certificatesDir</code>, <code>imageRepository</code>, <code>featureGates</code>, <code>encryptionAlgorithm</code>, <code>certificateValidityPeriod</code>, <code>caCertificateValidityPeriod</code></td><td>Yes — the <code>kubeadm-config</code> ConfigMap, key <code>ClusterConfiguration</code>.</td></tr>
<tr><td><code>KubeletConfiguration</code></td><td>How is every kubelet configured in common?</td><td>Hundreds of kubelet fields — for example <code>cgroupDriver</code>, <code>clusterDNS</code>, <code>staticPodPath</code>, <code>maxPods</code>, <code>containerLogMaxSize</code></td><td>Yes — the <code>kubelet-config</code> ConfigMap, key <code>kubelet</code>.</td></tr>
</tbody></table>
<p>One point that is often misread: <code>nodeRegistration.name</code> is not just a label — per the v1beta4 page it is the name of the Node object <em>and</em> is used as the CommonName in the kubelet's client certificate (by default it is the hostname). Renaming a machine after the build has consequences; it is not a relabel. Another detail that often saves you when building a one-node learning cluster: if <code>nodeRegistration.taints</code> is unset kubeadm adds the control-plane taint on its own; to let the control plane run ordinary pods set <code>taints: []</code> (an empty list).</p>
<p><strong>The kubelet</strong> has one more layer: the <em>shared</em> configuration (KubeletConfiguration, uploaded to a ConfigMap) and the <em>per-machine</em> configuration (<code>nodeRegistration.kubeletExtraArgs</code> or a patch of type <code>kubeletconfiguration</code>) — because machines differ in operating system, disk and network. Per the kubelet-integration page, kubeadm writes per-machine flags to <code>/var/lib/kubelet/kubeadm-flags.env</code>, and flags take priority over the configuration file.</p>
<div class="callout warn"><p><strong>Careful:</strong> <code>InitConfiguration</code> is the only kind that can hold <strong>secrets</strong> (<code>bootstrapTokens</code>, <code>certificateKey</code>). That is why this lesson's sample file does not set those two fields (kubeadm generates the token itself; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) — see section 7.</p></div>
<h3>4. The LabFlow cluster file, read line by line</h3>
<p>This is the lesson's file (<code>chay/cka-2-4-kubeadm-config/cluster-config.yaml</code>), three documents for the course's three VMs cp1, w1, w2. The address <code>10.0.0.11</code> is cp1's address in the sample lab — replace it with your own VM's address.</p>
<pre><code class="language-yaml"># kubeadm configuration file for the LabFlow cluster (lesson 2.4). One file, three YAML documents, separated by ---.
# Do NOT put a real token or certificateKey in this file: it will live in Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
# controlPlaneEndpoint: "cp.labflow.lab:6443"   # set it from the start if you may want HA later — see lesson 2.5
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
certificatesDir: /etc/kubernetes/pki
certificateValidityPeriod: 8760h
caCertificateValidityPeriod: 87600h
etcd:
  local:
    dataDir: /var/lib/etcd
apiServer:
  certSANs:
    - 10.0.0.11
    - cp1
    - cp1.labflow.lab
  extraArgs:
    - name: event-ttl
      value: 2h
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
containerLogMaxSize: 20Mi
containerLogMaxFiles: 5</code></pre>
<ul>
<li><strong><code>advertiseAddress</code>, <code>bindPort</code></strong> — the address and port the apiserver on this node advertises. By default kubeadm auto-detects the IP of the default network interface; when it guesses wrong (a VM with several network cards is a common case) set it here.</li>
<li><strong><code>nodeRegistration.name</code>, <code>criSocket</code></strong> — the node name and the containerd socket (matching lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>). The socket is annotated on the Node object for later reuse.</li>
<li><strong><code>clusterName</code></strong> — the cluster name; it goes into the kubeconfig files kubeadm generates and into the controller-manager's <code>--cluster-name</code> flag. The default is <code>kubernetes</code>.</li>
<li><strong><code>kubernetesVersion</code></strong> — <em>pin</em> the version. The patch number <code>v1.37.4</code> is just an example consistent with lesson 2.1; take the real number from the official release page when you build. If you do not pin it kubeadm chooses its own default way, and two builds a few weeks apart can end up on two different versions.</li>
<li><strong><code>networking</code></strong> — <code>podSubnet</code> must match the CNI's pod range (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>); <code>serviceSubnet</code> defaults to <code>10.96.0.0/12</code>, <code>dnsDomain</code> to <code>cluster.local</code>. The two ranges must not overlap each other or the hosts' network.</li>
<li><strong><code>certificatesDir</code>, <code>certificateValidityPeriod</code>, <code>caCertificateValidityPeriod</code></strong> — the certificate directory and lifetimes; the two lifetimes written here are exactly the <em>defaults</em> (8760 hours = 1 year for ordinary certificates; 87600 hours = 10 years for the CA). Writing them out lets a later reader see that "one year" is deliberate (section 9, the openssl demo).</li>
<li><strong><code>etcd.local.dataDir</code></strong> — the data directory of the locally run etcd (default <code>/var/lib/etcd</code>); this spot matters when restoring in chapter 4. To use an external etcd use <code>etcd.external</code>; the two kinds exclude each other (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>).</li>
<li><strong><code>apiServer.certSANs</code></strong> — names and IPs <em>added</em> to the apiserver's certificate so that <code>kubectl</code> calling by another name than the default ones does not hit an x509 error.</li>
<li><strong><code>apiServer.extraArgs</code></strong> — extra or overriding flags for kube-apiserver, each a <code>name</code>/<code>value</code> pair (the flag name without leading dashes). <code>event-ttl</code> is a real kube-apiserver flag (how long Events are kept; the default per the reference page is 1h0m0s); it is set to 2 hours here only to have an example — not a recommendation.</li>
<li><strong><code>cgroupDriver: systemd</code></strong> — a kubelet field that must match containerd's <code>SystemdCgroup = true</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>). The <em>kubelet's</em> own default (KubeletConfiguration reference) is <code>cgroupfs</code>, but since kubeadm 1.22, if you leave the field unset <em>kubeadm</em> fills in <code>systemd</code> in the KubeletConfiguration itself; <code>cgroupfs</code> is only the default when the kubelet runs without kubeadm. Still write it out, so the Git file matches containerd and does not depend on implicit behaviour.</li>
<li><strong><code>containerLogMaxSize</code>, <code>containerLogMaxFiles</code></strong> — the maximum size of one container log file before rotation (default <code>10Mi</code>) and how many files are kept. This is the kind of value you will really want to tune on a real server: container logs eat the node's disk (compare section 12).</li>
</ul>
<p>If you built the cluster with flags in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> (<code>--apiserver-advertise-address</code>, <code>--pod-network-cidr</code>), this is how to move each common <code>kubeadm init</code> flag into the file. All the flags are on the kubeadm init page; the matching fields are per the v1beta4 page:</p>
<table><thead><tr><th>kubeadm init flag</th><th>Field in the file</th><th>Lives in document</th></tr></thead><tbody>
<tr><td><code>--apiserver-advertise-address</code>, <code>--apiserver-bind-port</code></td><td><code>localAPIEndpoint.advertiseAddress</code>, <code>.bindPort</code></td><td>InitConfiguration</td></tr>
<tr><td><code>--node-name</code>, <code>--cri-socket</code></td><td><code>nodeRegistration.name</code>, <code>.criSocket</code></td><td>InitConfiguration</td></tr>
<tr><td><code>--kubernetes-version</code></td><td><code>kubernetesVersion</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--pod-network-cidr</code>, <code>--service-cidr</code>, <code>--service-dns-domain</code></td><td><code>networking.podSubnet</code>, <code>.serviceSubnet</code>, <code>.dnsDomain</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--control-plane-endpoint</code>, <code>--apiserver-cert-extra-sans</code></td><td><code>controlPlaneEndpoint</code>, <code>apiServer.certSANs</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--image-repository</code>, <code>--cert-dir</code></td><td><code>imageRepository</code>, <code>certificatesDir</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--skip-phases</code>, <code>--patches</code></td><td><code>skipPhases</code>, <code>patches.directory</code></td><td>InitConfiguration</td></tr>
</tbody></table>
<p>The table shows at once why flags are not enough: there are flags for <code>--apiserver-cert-extra-sans</code> and <code>--pod-network-cidr</code>, but the apiserver's <code>extraArgs</code>, the kubelet's <code>containerLogMaxSize</code>, certificate lifetimes or <code>etcd.local.dataDir</code> can only be set with a file. And each time you change your mind, a long command in the shell history is not a record.</p>
<h3>5. Check the file before running: a wrong file means a build that breaks halfway</h3>
<p>Building a cluster takes minutes and can break halfway (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>). Checking the file first is much cheaper. kubeadm ships tools for this (per the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">kubeadm config</a> page): <code>kubeadm config validate</code> reads the file and reports errors — unknown API fields, unknown versions, invalid values — with a <strong>non-zero exit status</strong> when there are errors; <code>kubeadm config print init-defaults</code> prints the default configuration so you can <em>see the right field names</em> instead of guessing; <code>kubeadm config images list --config</code> lists the images that will be needed.</p>
<pre><code class="language-bash"># on cp1 (or any machine with kubeadm): print the defaults to see the field names
kubeadm config print init-defaults &gt; defaults.yaml
kubeadm config print init-defaults --component-configs KubeletConfiguration,KubeProxyConfiguration | less

# check your file: no errors means exit status 0
kubeadm config validate --config cluster-config.yaml
echo "exit=$?"

# list the images that will be needed, per the file
kubeadm config images list --config cluster-config.yaml

# try init without applying changes (the --dry-run option of kubeadm init)
sudo kubeadm init --config cluster-config.yaml --dry-run</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>print init-defaults</code> prints a YAML file with <code>InitConfiguration</code> and <code>ClusterConfiguration</code> with every field filled in; the token in it is the placeholder string <code>abcdef.0123456789abcdef</code> (not a real token, per the kubeadm config page). <code>validate</code> on the lesson's file: prints no error and <code>exit=0</code>; try again on a corrupted copy (change <code>podSubnet</code> to <code>podSubnett</code>) and there is an unknown-field error and a non-zero <code>exit</code>. <code>images list</code> prints the control-plane, etcd, CoreDNS and pause images for the exact version you pinned. <code>--dry-run</code> walks through the steps but changes nothing on the machine. <strong>Done when:</strong> <code>validate</code> returns 0 on the good file and non-zero on a file you broke on purpose.</p></div>
<p>The authoring machine has no kubeadm, so the "runs for real" part here is a <strong>simulated checker</strong> written for this lesson (<code>lint.mjs</code>) that reads the lesson's own YAML files. It keeps the rules readable on the v1beta4 page and the kubeadm config page: is the document kind valid, is the <code>apiVersion</code> <code>v1beta4</code>, unknown fields, <code>extraArgs</code> must be a list, <code>serviceSubnet</code> must not overlap <code>podSubnet</code>, <code>etcd.local</code> and <code>etcd.external</code> exclude each other. It <em>skips</em> most detailed value checks and everything kubeadm checks at run time — so the real <code>kubeadm config validate</code> is the referee. The second file deliberately makes eight mistakes that people really make:</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/01-lint.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — quy tắc theo kubeadm Configuration v1beta4 và trang "kubeadm config" (validate);
bỏ qua: kiểm giá trị chi tiết, kiểm mạng máy chủ, mọi thứ kubeadm kiểm lúc chạy thật.

# chay/cka-2-4-kubeadm-config/cluster-config.yaml
[1] InitConfiguration (kubeadm.k8s.io/v1beta4)
[2] ClusterConfiguration (kubeadm.k8s.io/v1beta4)
[3] KubeletConfiguration (kubelet.config.k8s.io/v1beta1)
=&gt; 3 tài liệu, 0 lỗi, 0 cảnh báo — qua kiểm tra (mã thoát 0)

# chay/cka-2-4-kubeadm-config/cluster-config-hong.yaml
[1] InitConfiguration (kubeadm.k8s.io/v1beta3)
    LỖI apiVersion: kubeadm.k8s.io/v1beta3 — kubeadm hiện hành chỉ đọc kubeadm.k8s.io/v1beta4 (tệp cũ: chạy kubeadm config migrate)
    LỖI nodeRegistration.criSockets: trường không có trong API (unknown field)
    CẢNH BÁO nodeRegistration.taints: tên taint cũ node-role.kubernetes.io/master — bản mới dùng node-role.kubernetes.io/control-plane (kiểm ghi chú phát hành)
[2] ClusterConfiguration (kubeadm.k8s.io/v1beta4)
    LỖI networking.dnsDomian: trường không có trong API (unknown field)
    LỖI apiServer.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3
    LỖI apiServer.certSANs: phải là danh sách (mỗi SAN một dòng), không phải một chuỗi
    LỖI networking: serviceSubnet 10.244.0.0/16 đè podSubnet 10.244.0.0/16
    LỖI etcd: local và external loại trừ nhau — chỉ được chọn một
[3] KubeletConfiguration (kubelet.config.k8s.io/v1beta1)
    LỖI cgroupdriver: trường không có trong API (unknown field)
=&gt; 3 tài liệu, 8 lỗi, 1 cảnh báo — sẽ BỊ TỪ CHỐI (mã thoát khác 0)

tệp tốt: 0 lỗi · tệp hỏng: 8 lỗi</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green validate does not mean the cluster will build.</strong> <code>kubeadm config validate</code> only checks the <em>shape</em> of the file. It does not know whether your <code>podSubnet</code> overlaps the hosts' network, whether <code>advertiseAddress</code> is the machine's real IP, whether the installed CNI uses the right range, or whether containerd matches <code>cgroupDriver</code>. Treat it as a syntax check, then still run <code>--dry-run</code>, build on a staging cluster, and verify layer by layer as in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>.</p></div>
<h3>6. v1beta4: extraArgs changes shape, and old files must be migrated</h3>
<p>This lesson uses <code>apiVersion: kubeadm.k8s.io/v1beta4</code>. Per the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">kubeadm config</a> page, the current kubeadm on that page only <strong>reads v1beta4</strong> (and only writes v1beta4). You will meet old files in projects: a <code>v1beta3</code> file copied from an old blog or from a cluster built years ago. The change that bites most, per the v1beta4 page: the <strong>string→string maps</strong> of <code>extraArgs</code> (for apiServer, controllerManager, scheduler, etcd.local and <code>nodeRegistration.kubeletExtraArgs</code>) are replaced by a <strong>list of structured arguments</strong> — each item is a <code>name</code>/<code>value</code> pair, and <em>both are strings</em>. So <code>value: "30"</code> needs the quotes, while <code>value: 30</code> is a number — the wrong type.</p>
<p>Other changes worth knowing (also per that page): added <code>timeouts</code> (<code>controlPlaneComponentHealthCheck</code>, <code>kubeletHealthCheck</code>, <code>kubernetesAPICall</code>, <code>etcdAPICall</code>, <code>tlsBootstrap</code>, <code>discovery</code>, <code>upgradeManifests</code>), <code>certificateValidityPeriod</code> and <code>caCertificateValidityPeriod</code>, <code>encryptionAlgorithm</code> (<code>RSA-2048</code> by default; also <code>RSA-3072</code>, <code>RSA-4096</code>, <code>ECDSA-P256</code> and <code>ECDSA-P384</code>), <code>dns.disabled</code>, <code>proxy.disabled</code>, <code>extraEnvs</code>, and two new kinds <code>ResetConfiguration</code> and <code>UpgradeConfiguration</code>. The command to convert is <code>kubeadm config migrate</code>: it reads the old file, converts, validates and prints the new file <em>locally, without touching the cluster</em>.</p>
<p>The program below is a <strong>partial simulation</strong> of that: it does only the <code>extraArgs</code> rule (map → list) on <code>cu-v1beta3.yaml</code> and then lets the checker look again. It skips every other change; the real kubeadm handles them all.</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/02-migrate.mjs</code></pre>
<div class="out">--- trước khi đổi: bộ kiểm nói gì về tệp cũ
LỖI apiVersion: kubeadm.k8s.io/v1beta3 — kubeadm hiện hành chỉ đọc kubeadm.k8s.io/v1beta4 (tệp cũ: chạy kubeadm config migrate)
LỖI apiServer.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3
LỖI controllerManager.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3
LỖI etcd.local.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3

--- sau khi đổi (đây là nội dung tệp v1beta4 tương đương)
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
kubernetesVersion: v1.37.4
networking:
  podSubnet: 10.244.0.0/16
apiServer:
  extraArgs:
    - name: event-ttl
      value: 2h
    - name: audit-log-maxage
      value: '30'
controllerManager:
  extraArgs:
    - name: node-cidr-mask-size
      value: '24'
etcd:
  local:
    extraArgs:
      - name: auto-compaction-retention
        value: '1'

--- bộ kiểm với tệp mới: 0 vấn đề</div>
<pre><code class="language-bash"># REAL command on cp1: convert the old file to v1beta4 (read old, write new)
kubeadm config migrate --old-config cu-v1beta3.yaml --new-config cluster-config.yaml
kubeadm config validate --config cluster-config.yaml
echo "exit=$?"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the new file has <code>apiVersion: kubeadm.k8s.io/v1beta4</code> and every <code>extraArgs</code> is now a list <code>- name: … / value: …</code>; it is usually longer than the old file because kubeadm fills in default values (unlike the simulation above, which only changes the shape of <code>extraArgs</code>). <code>validate</code> returns <code>exit=0</code>. <strong>Done when:</strong> you can point out three differences between the old and the new file with <code>diff</code>.</p></div>
<h3>7. Keeping the file in Git: what goes in, what never does</h3>
<p>A configuration file is only worth something when other people (and you, six months from now) can find it again. That is Git's job: every change has a reviewer, a reason written in the commit, and can be undone. A small repository for the LabFlow cluster could look like this:</p>
<pre><code class="language-text">labflow-cluster/
├─ README.md                  # what this cluster is, how it is built/upgraded, who reviews
├─ kubeadm/
│  ├─ cluster-config.yaml     # Init + Cluster + Kubelet, NO secrets
│  ├─ join-worker.yaml        # sample JoinConfiguration, token left empty
│  └─ patches/                # kube-apiserver0+merge.yaml, … (section 9)
├─ cni/
│  └─ calico-installation.yaml  # lesson 2.3
├─ ci/
│  └─ check-config.sh         # kubeadm config validate + compare with the cluster
└─ .gitignore                 # *.key  admin.conf  *.local.yaml  *.snap</code></pre>
<ul>
<li><strong>Goes in Git:</strong> <code>cluster-config.yaml</code> (with every secret removed), the CNI configuration file, the <code>patches/</code> directory, a README recording the pinned version and the reason for each <code>extraArgs</code> flag, the check script.</li>
<li><strong>Never goes in Git:</strong> the <code>bootstrapTokens</code> and <code>certificateKey</code> of InitConfiguration; <code>/etc/kubernetes/admin.conf</code> and every kubeconfig (they hold client keys); every <code>*.key</code> file in <code>/etc/kubernetes/pki</code>; etcd snapshots (they contain every Secret of the cluster — chapter 4).</li>
<li><strong>Workflow:</strong> change the file by pull request → a second person reads the <code>diff</code> → run the check script → only then apply to the cluster (section 9) → record the commit that was applied. Tag by cluster version so you know "which cluster this file built".</li>
</ul>
<p>The thinking is familiar if you have managed application configuration: lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy 4.1 — Configuration lives outside the artifact</a> is about separating configuration from code, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy 4.4 — A secret that slipped into git history is an EXPOSED secret</a> explains why a secret that was committed cannot be saved by deleting the commit afterwards — it must be rotated. For kubeadm that means: a leaked token → <code>kubeadm token delete</code> and make a new one; a leaked <code>certificateKey</code> → treat the certificates in the uploaded Secret as exposed.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "deleting the commit fixes it".</strong> A token or <code>certificateKey</code> that reached Git history is exposed even if you later delete the line or force-rewrite history — copies sit on other people's machines and in the code host's caches. How to avoid it: keep secrets out of the file (let kubeadm generate the token), add a secret scan to CI, and if it slips, <em>rotate</em> the secret instead of just hiding it.</p></div>
<p>One more thing Git can do: <strong>watch for drift</strong>. Because the cluster keeps a copy of the configuration (next section), a scheduled script can fetch the running copy and compare it with the file in Git, to catch someone hand-editing the ConfigMap without a pull request. The program below is a <strong>simulation</strong> of that comparison: it reads the ClusterConfiguration in the lesson's Git file and a "fetched from the cluster" copy that is <em>sample data written for the lesson</em> (not a real cluster; in it someone changed <code>event-ttl</code> and a SAN is missing). It only does a key-value comparison; it does <em>not</em> know which values kubeadm filled in as defaults, so the "CHỈ-CỤM" (cluster-only) lines need a human to look.</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/07-lech-git-cum.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — so tệp trong Git với bản "lấy từ cụm" (dữ liệu mẫu của bài, không phải cụm thật).

THIẾU    apiServer.certSANs{cp1.labflow.lab}: Git=có  cụm=(không có)   &lt;- Git có mà cụm không có
ĐỔI      apiServer.extraArgs[event-ttl]: Git=2h  cụm=4h   &lt;- LỆCH, ai đó sửa ConfigMap mà không qua Git
CHỈ-CỤM  imageRepository=registry.k8s.io   (có thể là giá trị mặc định kubeadm điền — cần người xem)

tổng: 2 chỗ cần xử lý, 1 chỗ chỉ có ở cụm; mã thoát 1</div>
<h3>8. The copy in the cluster: the three ConfigMaps kubeadm keeps</h3>
<p>Once <code>kubeadm init</code> has finished, the configuration is no longer only in your file. Per the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">kubeadm config</a> page, kubeadm uploads the ClusterConfiguration to the cluster in the ConfigMap <code>kubeadm-config</code> in the <code>kube-system</code> namespace, and that configuration is read again when you run <code>kubeadm join</code>, <code>kubeadm reset</code> and <code>kubeadm upgrade</code>. There are two more ConfigMaps like it (key names per the <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">Reconfiguring a kubeadm cluster</a> page):</p>
<table><thead><tr><th>ConfigMap (in kube-system)</th><th>Key holding the content</th><th>Is the configuration of</th><th>Who reads it again</th></tr></thead><tbody>
<tr><td><code>kubeadm-config</code></td><td><code>ClusterConfiguration</code></td><td>The whole cluster (version, network, control-plane flags…)</td><td><code>kubeadm join</code>, <code>reset</code>, <code>upgrade</code></td></tr>
<tr><td><code>kubelet-config</code></td><td><code>kubelet</code></td><td>Every kubelet</td><td><code>kubeadm join</code> (downloads it to <code>/var/lib/kubelet/config.yaml</code>), <code>kubeadm upgrade node</code></td></tr>
<tr><td><code>kube-proxy</code></td><td><code>config.conf</code></td><td>kube-proxy (a DaemonSet)</td><td>The kube-proxy Pods</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Git (the intent)</span><span class="lz-v">The reviewed <code>cluster-config.yaml</code> — where you <strong>want</strong> the cluster to look.</span></div>
  <div class="lz-layer"><span class="lz-k">ConfigMaps in the cluster (what kubeadm re-reads)</span><span class="lz-v"><code>kubeadm-config</code>, <code>kubelet-config</code>, <code>kube-proxy</code> — where kubeadm <strong>believes</strong> the cluster was built, at join/upgrade time.</span></div>
  <div class="lz-layer"><span class="lz-k">Files on the node (what is in effect)</span><span class="lz-v"><code>/etc/kubernetes/manifests</code>, <code>/etc/kubernetes/pki</code>, <code>/var/lib/kubelet/config.yaml</code> — what the components <strong>actually read</strong> when they start.</span></div>
  <div class="lz-layer"><span class="lz-k">The running processes</span><span class="lz-v">kube-apiserver, kubelet… with the flags and certificates loaded at startup — what you <strong>see</strong> while the cluster runs.</span></div>
</div>
<p>These four layers <em>can drift apart</em> — and most of the unpleasantness of administering a kubeadm cluster lives in that drift (section 9). Read the copy sitting in the cluster with the commands below (the first one comes from the Certificate Management with kubeadm page); this is also how to <strong>recover the file</strong> when the original is lost:</p>
<pre><code class="language-bash"># the ClusterConfiguration currently in the cluster
kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}" &gt; live-cluster.yaml

# the shared KubeletConfiguration, and the kube-proxy configuration
kubectl get cm kubelet-config -n kube-system -o=jsonpath="{.data.kubelet}" &gt; live-kubelet.yaml
kubectl get cm kube-proxy -n kube-system -o=jsonpath="{.data.config&#92;.conf}" &gt; live-kube-proxy.yaml

# compare with the file in Git
diff -u kubeadm/cluster-config.yaml live-cluster.yaml | less</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the three <code>live-*.yaml</code> files are non-empty; <code>live-cluster.yaml</code> starts with <code>apiVersion: kubeadm.k8s.io/v1beta4</code> and <code>kind: ClusterConfiguration</code> and contains the <code>networking.podSubnet</code> you used in lesson 2.3; <code>live-kubelet.yaml</code> has <code>kind: KubeletConfiguration</code>. The <code>diff</code> against the Git file will show many differing lines simply because kubeadm filled in default values and because the Init/Kubelet documents are kept separately — that is normal noise, not an error. <strong>Done when:</strong> you can find the <code>podSubnet</code> line in <code>live-cluster.yaml</code> and say why you do not see <code>advertiseAddress</code> there.</p></div>
<p>Two things to take from the ConfigMaps, visible with the real <code>kubectl</code> (it runs without a cluster because it uses <code>--dry-run=client</code>). First, the content in the ConfigMap is <strong>one string</strong>, not nested YAML — so nobody checks it when you edit. Second, which document of the file goes where. This is the ConfigMap built from the ClusterConfiguration part of the lesson's file (shape per the Reconfiguring page; the real kubeadm also fills in default values):</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/03-configmap.mjs</code></pre>
<div class="out">Phần 1 — kubectl THẬT (client, không cần cụm) dựng ConfigMap từ tài liệu ClusterConfiguration của tệp
(hình dạng theo trang "Reconfiguring a kubeadm cluster": ConfigMap kubeadm-config, kube-system, khoá data.ClusterConfiguration;
 kubeadm thật còn điền thêm giá trị mặc định — ở đây chỉ là phần trong tệp của bài)
apiVersion: v1
data:
  ClusterConfiguration: |
    apiVersion: kubeadm.k8s.io/v1beta4
    kind: ClusterConfiguration
    clusterName: labflow
    kubernetesVersion: v1.37.4
    networking:
      serviceSubnet: 10.96.0.0/12
      podSubnet: 10.244.0.0/16
      dnsDomain: cluster.local
    certificatesDir: /etc/kubernetes/pki
    certificateValidityPeriod: 8760h
    caCertificateValidityPeriod: 87600h
    etcd:
      local:
        dataDir: /var/lib/etcd
    apiServer:
      certSANs:
        - 10.0.0.11
        - cp1
        - cp1.labflow.lab
      extraArgs:
        - name: event-ttl
          value: 2h
kind: ConfigMap
metadata:
  name: kubeadm-config
  namespace: kube-system</div>
<div class="out">Phần 2 — đọc lại: data.ClusterConfiguration là MỘT CHUỖI, không phải YAML lồng
kiểu của data.ClusterConfiguration: string, dài 476 ký tự
đọc chuỗi đó như YAML -&gt; kind=ClusterConfiguration, podSubnet=10.244.0.0/16</div>
<div class="out">Phần 3 — ba ConfigMap kubeadm giữ, và tài liệu nào của tệp đi vào đâu
InitConfiguration        -&gt; (không upload — chỉ dùng lúc init, có thể chứa bí mật)
ClusterConfiguration     -&gt; ConfigMap kubeadm-config / ClusterConfiguration
KubeletConfiguration     -&gt; ConfigMap kubelet-config / kubelet
KubeProxyConfiguration   -&gt; ConfigMap kube-proxy / config.conf (tệp của bài không có tài liệu này)</div>
<p>The last part of the program tries exactly the trap the documentation warns about ("component configuration in ConfigMaps is stored as unstructured data … no validation is performed upon updating"). Two kinds of wrong hand edit: a shifted indent (the string is no longer readable YAML) and a mistyped field name (the YAML is still readable). <code>kubectl</code> builds the ConfigMap normally both times, because to it this is just a string; the error only shows when something that <em>understands</em> the configuration (here the simulated checker) reads the string — and in real life it shows at the next <code>kubeadm upgrade</code>.</p>
<div class="out">Phần 4 — hai kiểu sửa tay sai rồi nhét lại: kubectl vẫn dựng ConfigMap bình thường, vì nội dung chỉ là chuỗi
A. thụt lề sai (YAML không còn đọc được)
  kubectl: dựng được ConfigMap kubeadm-config (29 dòng) — không kiểm nội dung chuỗi
  js-yaml không đọc nổi chuỗi: bad indentation of a mapping entry (dòng 8, cột 12)
B. gõ nhầm tên trường (YAML vẫn đọc được)
  kubectl: dựng được ConfigMap kubeadm-config (29 dòng) — không kiểm nội dung chuỗi
  bộ kiểm MÔ PHỎNG: LỖI networking.podSubnett: trường không có trong API (unknown field)</div>
<p>What if the ConfigMap is deleted or damaged? <code>join</code> and <code>upgrade</code> will not be able to read the configuration. kubeadm has a phase to upload it again: the <code>kubeadm init</code> phase list includes <code>upload-config</code> with two parts, <code>kubeadm</code> (the ClusterConfiguration) and <code>kubelet</code> (the kubelet configuration) — running that phase again with the right file writes the ConfigMap back. Try it on a staging cluster first.</p>
<p>The concrete command, run on a control-plane node (the file is the copy in Git):</p>
<pre><code class="language-bash">sudo kubeadm init phase upload-config all --config kubeadm/cluster-config.yaml

# only one part:
sudo kubeadm init phase upload-config kubeadm  --config kubeadm/cluster-config.yaml   # ConfigMap kubeadm-config (ClusterConfiguration)
sudo kubeadm init phase upload-config kubelet  --config kubeadm/cluster-config.yaml   # ConfigMap kubelet-config (KubeletConfiguration)</code></pre>
<p>Notes: the file must contain both the <code>ClusterConfiguration</code> and the <code>KubeletConfiguration</code> documents (a missing part is written with defaults, not with what you intended); and because the command <em>overwrites</em> the existing ConfigMap, try it on a staging cluster first and only then on the real one.</p>
<h3>9. Changing configuration once the cluster runs: two steps, and the second is easy to forget</h3>
<p>This is the hardest part of the lesson, and it is what administrators really do. The <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">Reconfiguring a kubeadm cluster</a> page opens with a blunt sentence: kubeadm has <strong>no automated way</strong> to reconfigure components it already deployed; you must hand-edit objects in the cluster and files on disk. The procedure always has two steps: <strong>(1) edit the source in the cluster</strong> (the ConfigMap), then <strong>(2) push the change to each node</strong>, because — per that page — after the ConfigMap is saved the components running on the nodes <em>may not update automatically</em>.</p>
<p>An everyday picture: changing the building's house rules. Pinning the new rules in the lobby (editing the ConfigMap) changes nobody's behaviour; you must go floor by floor to tell each floor manager (down to the node) and ask them to redo their work by the new rules (restart the component). Do it one floor at a time so the building never closes entirely.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Change the file in Git, get it reviewed</div><div class="lz-nsub">Every change starts as a pull request (section 7). The ConfigMap is only where it is applied, not where it is decided.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Back up <code>/etc/kubernetes/</code> on the node you are about to touch</div><div class="lz-nsub">The Reconfiguring page says to back this directory up before changing flags, volumes or SANs of the control plane.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Edit the source in the cluster</div><div class="lz-nsub"><code>kubectl edit cm -n kube-system kubeadm-config</code> (ClusterConfiguration) or <code>kubelet-config</code>, <code>kube-proxy</code>. There is no content check — a typo is a typo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Push it down to <strong>one</strong> node</div><div class="lz-nsub">Control plane: <code>kubeadm init phase control-plane …</code> regenerates the manifest; the kubelet sees the file change and restarts the static pod by itself. Kubelet: <code>kubeadm upgrade node phase kubelet-config</code> then <code>systemctl restart kubelet</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Check that node is healthy before the next</div><div class="lz-nsub">The control-plane pod is Running, <code>kubectl get nodes</code> shows Ready. If it broke, stop at once — the other nodes are still untouched.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Record it: the Git commit matches the ConfigMap</div><div class="lz-nsub">In the end Git, the ConfigMap and the files on the node must say the same thing.</div></div></div>
</div>
<p>Per that page, changes under <code>apiServer</code>, <code>controllerManager</code>, <code>scheduler</code> and <code>etcd</code> in the ClusterConfiguration must be reflected in the files in <code>/etc/kubernetes/manifests</code> on the control-plane node: <code>extraArgs</code> need the container's flag list edited; <code>extraVolumes</code> need the mounts edited; <code>*SANs</code> need <em>new certificates</em> written with the new SANs. The commands that regenerate manifests and certificates take <code>--config</code>, a file whose content must match the edited ClusterConfiguration. The output below is the same content, generated as a "runbook" for four sample change requests — this is a <strong>simulation</strong>: the program reads <code>nguon-cau-hinh.yaml</code> (a table the lesson wrote from the Reconfiguring and Certificate Management pages) and <code>thay-doi.yaml</code>, only <em>prints</em> steps, runs no command, and knows nothing about your cluster.</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/04-runbook.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — sổ tay sinh từ trang "Reconfiguring a kubeadm cluster" và "Certificate Management with kubeadm";
bỏ qua: không chạy lệnh nào, không biết trạng thái cụm của bạn. Mọi lệnh bên dưới do BẠN gõ trên cụm của mình.

=== Yêu cầu 1: apiserver: đổi event-ttl từ 2h sang 4h (apiServer.extraArgs)
Cấu hình này sống ở: ConfigMap kube-system/kubeadm-config, khoá data.ClusterConfiguration; trên node: /etc/kubernetes/manifests (static pod)
  1. sao lưu thư mục /etc/kubernetes/
  2. sửa nguồn trong cụm: kubectl edit cm -n kube-system kubeadm-config
  3. đưa thay đổi xuống node: kubeadm init phase control-plane &lt;apiserver|controller-manager|scheduler&gt; --config &lt;tệp&gt;   (etcd cục bộ: kubeadm init phase etcd local --config &lt;tệp&gt;) — tệp phải khớp ClusterConfiguration vừa sửa
  4. rồi: kubelet thấy tệp trong manifests đổi nên tự khởi động lại static pod
  5. phạm vi: từng node một, để cụm không gián đoạn
  Qua nâng cấp: ClusterConfiguration trong ConfigMap là nguồn chính; khác biệt riêng từng node chỉ giữ được bằng patches (--patches &lt;thư mục&gt;)

=== Yêu cầu 2: apiserver: thêm tên cp1.labflow.lab vào chứng chỉ (apiServer.certSANs)
Cấu hình này sống ở: ConfigMap kube-system/kubeadm-config, khoá data.ClusterConfiguration; trên node: /etc/kubernetes/pki
  1. sao lưu thư mục /etc/kubernetes/
  2. sửa nguồn trong cụm: kubectl edit cm -n kube-system kubeadm-config
  3. đưa thay đổi xuống node: dời cặp apiserver.crt/apiserver.key cũ ra chỗ khác (kubeadm không ghi đè tệp đã có), rồi: kubeadm init phase certs apiserver --config &lt;tệp&gt;  — tệp phải khớp ClusterConfiguration vừa sửa
  4. rồi: khởi động lại static pod (dời tệp manifest ra khỏi /etc/kubernetes/manifests, đợi, rồi dời về): chứng chỉ chỉ được nạp lúc thành phần khởi động
  5. phạm vi: từng node một
  Qua nâng cấp: kubeadm certs renew lấy SAN từ chứng chỉ đang có, KHÔNG đọc ConfigMap — gia hạn không thêm SAN mới

=== Yêu cầu 3: kubelet: containerLogMaxSize từ 20Mi lên 50Mi
Cấu hình này sống ở: ConfigMap kube-system/kubelet-config, khoá data.kubelet; trên node: /var/lib/kubelet/config.yaml (và cờ riêng node ở /var/lib/kubelet/kubeadm-flags.env)
  1. sửa nguồn trong cụm: kubectl edit cm -n kube-system kubelet-config
  2. đưa thay đổi xuống node: kubeadm upgrade node phase kubelet-config   rồi   systemctl restart kubelet
  3. rồi: kubelet đọc lại tệp khi khởi động lại
  4. phạm vi: từng node một, để workload kịp được xếp lại
  Qua nâng cấp: kubeadm upgrade tải lại từ ConfigMap và GHI ĐÈ /var/lib/kubelet/config.yaml — cấu hình riêng node phải đặt bằng cờ trong kubeadm-flags.env hoặc sửa lại sau nâng cấp

=== Yêu cầu 4: CoreDNS: đổi cấu hình Deployment coredns
Cấu hình này sống ở: Deployment coredns và Service kube-dns trong kube-system; trên node: (không có tệp trên node)
  1. sửa nguồn trong cụm: kubectl edit deployment -n kube-system coredns   (và/hoặc kubectl edit service -n kube-system kube-dns)
  2. đưa thay đổi xuống node: kubectl rollout restart deployment -n kube-system coredns
  3. rồi: Deployment tạo lại pod CoreDNS
  4. phạm vi: không áp dụng
  Qua nâng cấp: kubeadm không cho cấu hình CoreDNS lúc dựng và nâng cấp — kubeadm upgrade apply sẽ làm MẤT chỉnh sửa, phải áp lại

=== Thư mục patches/ (đọc tên tệp theo quy tắc target[suffix][+patchtype].extension)
kube-apiserver+strategic.yaml: target=kube-apiserver, suffix="", patchtype=strategic, extension=yaml; sửa: [{"name":"kube-apiserver","requests":{"cpu":"300m"}}]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the ConfigMap is the whole job.</strong> <code>kubectl edit cm -n kube-system kubeadm-config</code> saves fine and the cluster still runs with the old flags: the running apiserver was generated from the old manifest on disk. It only changes when you regenerate the manifest with <code>kubeadm init phase control-plane …</code>. Worse: the ConfigMap now says one thing and the manifest another, and the next <code>kubeadm upgrade</code> will generate manifests from the ConfigMap — a "change" suddenly appears exactly at upgrade time. How to avoid it: always do both steps, then compare with <code>kubectl -n kube-system get pod kube-apiserver-cp1 -o yaml</code> or read the manifest on the node.</p></div>
<h3>9.1 Changing one apiserver flag, one node at a time</h3>
<p>The most realistic example: change <code>event-ttl</code>. Do the two steps right, on <strong>cp1</strong> (the LabFlow cluster has a single control plane, so the apiserver will blink for a moment — in the HA cluster of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> you go node by node and the cluster keeps answering):</p>
<pre><code class="language-bash"># 0) back up before touching the control plane, and snapshot the current manifest to compare against
sudo cp -a /etc/kubernetes /root/k8s-backup-before-event-ttl
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/apiserver-truoc.yaml

# 1) Git first: change the value of event-ttl in kubeadm/cluster-config.yaml, open a PR, get it approved, pull it to cp1. From here the --config file carries the NEW value
grep -A1 "event-ttl" kubeadm/cluster-config.yaml

# 2) edit the ConfigMap to match that very file (open the ConfigMap, set event-ttl like the Git file, save)
kubectl edit cm -n kube-system kubeadm-config

# 3) compare before touching the manifests: kubeadm works out the manifests from the ConfigMap you just edited and shows how they differ from the ones on disk
sudo kubeadm upgrade diff

# 4) regenerate the apiserver manifest from THE Git file itself
sudo kubeadm init phase control-plane apiserver --config kubeadm/cluster-config.yaml

# 5) check: the manifest changed in exactly one place, and the pod runs again
sudo diff /root/apiserver-truoc.yaml /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep -A1 "event-ttl" /etc/kubernetes/manifests/kube-apiserver.yaml
kubectl -n kube-system get pods -l component=kube-apiserver

# 6) check the new flag is in the RUNNING process, not only in the file
kubectl -n kube-system get pod kube-apiserver-cp1 -o yaml | grep "event-ttl"
sudo crictl inspect $(sudo crictl ps --name kube-apiserver -q) | grep "event-ttl"</code></pre>
<p>Three things to remember about the block above. <strong>One:</strong> the order Git → ConfigMap → manifest is deliberate — if you forget to change the Git file, step 4 generates the manifest with the old value, and step 5 only looks "green" because <code>grep</code> finds an <code>event-ttl</code> line (the old value is still a line!). So read the <em>value</em>, do not just look for the flag name. <strong>Two:</strong> <code>kubeadm upgrade diff</code> prints the difference between the existing static-pod manifests and the manifests kubeadm would write from the <code>kubeadm-config</code> ConfigMap in the cluster — that is why it comes after the ConfigMap edit; it only <em>looks</em>, it changes nothing. Do not pass it <code>--config cluster-config.yaml</code>: that flag expects a file of kind <code>UpgradeConfiguration</code> and rejects this one. If you would rather not use it, a <code>diff</code> of the before/after manifest as in step 5 gives a similar picture once applied. <strong>Three:</strong> a changed manifest does not prove a changed process — the mirror pod in the API (<code>kubectl get pod -o yaml</code>) and <code>crictl inspect</code> (read straight from the container runtime) show the flags of the container that is really running; both must show the new value.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the manifest <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> has a <code>--event-ttl=…</code> line with the new value; the kubelet recreates the static pod by itself so <code>kubectl</code> loses its connection for a while (maybe tens of seconds) and then answers again; the pod <code>kube-apiserver-cp1</code> shows READY <code>1/1</code>, STATUS <code>Running</code>, and a short AGE (just recreated). If <code>kubectl</code> stays silent for long, look at <code>sudo crictl ps -a</code> and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> — that is when the backup of step 0 earns its keep. <strong>Done when:</strong> the new flag is in the manifest <em>and</em> the apiserver pod was recreated (short AGE).</p></div>
<h3>9.2 Adding a SAN to the apiserver certificate — and why renewal cannot do it</h3>
<p>A common situation: a customer wants to reach the cluster through a new DNS name and <code>kubectl</code> reports an x509 error because that name is not in the certificate. You edit <code>certSANs</code> (the ConfigMap and the Git file) — but the certificate on disk has not changed. Two facts in the documentation trip people up: (a) <strong>kubeadm does not overwrite</strong> a certificate + key pair that already exists (the Certificate Management page: "If a given certificate and private key pair exists … kubeadm does not overwrite them"; the phase pages also say that if both files already exist kubeadm skips the generation step); (b) <code>kubeadm certs renew</code> takes the attributes — CommonName, Organization, <strong>SAN</strong> — from <em>the existing certificate itself</em> and does <em>not</em> rely on the ConfigMap. So renewal only extends the lifetime; it does not add a new name.</p>
<p>The demo below uses <strong>real openssl</strong> (not kubeadm) to show exactly this: it reads <code>certSANs</code> and the two lifetime fields from the lesson's own configuration file, builds a stand-in CA named <code>kubernetes</code> and two apiserver certificates — the old one lacking <code>cp1.labflow.lab</code>, the new one having it — and then asks openssl "does this name match the certificate?". It ends with a simulated expiry alarm with a 30-day threshold the lesson picked itself. The dates depend on the run day (measured on the authoring machine on 10 Dec 2026, OpenSSL 4.1.0 — yours will differ).</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/05-han-chung-chi.mjs</code></pre>
<div class="out">tệp cấu hình: certificateValidityPeriod=8760h -&gt; 365 ngày; caCertificateValidityPeriod=87600h -&gt; 3650 ngày
(openssl là công cụ THẬT; nhưng đây KHÔNG phải kubeadm — chỉ dựng thứ tương tự để đọc hạn và SAN)
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

--- CA
  subject=CN=kubernetes
  notAfter=Dec  6 17:38:13 2036 GMT
--- apiserver (cũ, chưa có tên mới)
  subject=CN=kube-apiserver
  notAfter=Dec  9 17:38:13 2027 GMT
  X509v3 Subject Alternative Name:
  IP Address:10.0.0.11, DNS:cp1
--- apiserver (mới)
  subject=CN=kube-apiserver
  notAfter=Dec  9 17:38:13 2027 GMT
  X509v3 Subject Alternative Name:
  IP Address:10.0.0.11, DNS:cp1, DNS:cp1.labflow.lab

Kiểm tên máy bằng openssl x509 -checkhost cp1.labflow.lab:
  apiserver-cu: Certificate may not verify: error hostname mismatch | Hostname cp1.labflow.lab does NOT match certificate
  apiserver-moi: Hostname cp1.labflow.lab does match certificate

Bộ cảnh báo hạn (mô phỏng cách viết cảnh báo của một đội; ngưỡng 30 ngày là do bài tự đặt):
  sau   0 ngày kể từ hôm chạy: apiserver-moi còn 364 ngày -&gt; ổn
  sau 200 ngày kể từ hôm chạy: apiserver-moi còn 164 ngày -&gt; ổn
  sau 340 ngày kể từ hôm chạy: apiserver-moi còn 24 ngày -&gt; CẢNH BÁO: sắp hết hạn
  CA: còn 3649 ngày (so với 3650 ngày lúc cấp)</div>
<pre><code class="language-bash"># on cp1, AFTER certSANs was edited in the ConfigMap and the Git file
sudo cp -a /etc/kubernetes /root/k8s-backup-before-san
sudo mkdir -p /root/old-certs
sudo mv /etc/kubernetes/pki/apiserver.crt /etc/kubernetes/pki/apiserver.key /root/old-certs/

# regenerate the apiserver certificate (kubeadm signs it with the CA already in pki)
sudo kubeadm init phase certs apiserver --config kubeadm/cluster-config.yaml

# a certificate is only loaded at start: move the manifest out, wait longer than fileCheckFrequency (20 s), move it back
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /root/
sleep 30
sudo mv /root/kube-apiserver.yaml /etc/kubernetes/manifests/

# check: the new name is in the SAN
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the last command prints an <code>X509v3 Subject Alternative Name</code> entry that includes <code>cp1.labflow.lab</code> in the DNS list along with the default names kubeadm adds itself; during the thirty seconds between the two <code>mv</code> commands <code>kubectl</code> cannot answer (a one-control-plane cluster); afterwards <code>kubectl get nodes</code> works again. If you skip the <code>mv</code> of the old certificate, <code>kubeadm init phase certs apiserver</code> will not replace it (kubeadm keeps the existing files) and the SAN does not change. <strong>Done when:</strong> <code>cp1.labflow.lab</code> appears in the SAN <em>and</em> <code>kubectl get nodes</code> works again.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "renewing the certificate will add the new name".</strong> <code>kubeadm certs renew apiserver</code> changes the lifetime, not the SAN: it reads the SANs from the old certificate, not from the ConfigMap (the Certificate Management page). To add a name you must move the old certificate away and run <code>kubeadm init phase certs apiserver --config …</code>, then restart the pod. How to avoid it: set a full <code>certSANs</code> at the very first init (the cluster's stable DNS name, the load balancer's IP — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>), and write in the README which names the certificate holds.</p></div>
<h3>9.3 Changing the kubelet's configuration, and one node's own configuration</h3>
<p>Kubelet configuration has two layers (section 3). To change the <em>shared</em> layer: edit the <code>kubelet-config</code> ConfigMap, then on <strong>each node</strong> run <code>kubeadm upgrade node phase kubelet-config</code> — this downloads the ConfigMap and overwrites <code>/var/lib/kubelet/config.yaml</code> — and then restart the kubelet service. The Reconfiguring page says to go one node at a time "to allow workloads to be rescheduled properly". To change the <em>per-node</em> layer: put flags in <code>/var/lib/kubelet/kubeadm-flags.env</code> (kubeadm writes dynamic flags there, for example <code>--container-runtime-endpoint</code>, and <code>--node-labels</code> if you set any; the cgroup driver is <em>no longer</em> there — since 1.22 it lives in the KubeletConfiguration) or use <code>nodeRegistration.kubeletExtraArgs</code>/a <code>kubeletconfiguration</code> patch at join time.</p>
<pre><code class="language-bash"># on cp1: edit the shared kubelet configuration (change containerLogMaxSize to 50Mi)
kubectl edit cm -n kube-system kubelet-config

# on w1 (then w2, then cp1): download, restart the kubelet, check locally
sudo kubeadm upgrade node phase kubelet-config
sudo systemctl restart kubelet
sudo grep containerLogMaxSize /var/lib/kubelet/config.yaml
systemctl is-active kubelet

# on cp1 (w1 and w2 have no admin kubeconfig — kubectl there fails with connection refused to localhost:8080): see whether the node is Ready again
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>grep</code> prints <code>containerLogMaxSize: 50Mi</code> from that node's own <code>/var/lib/kubelet/config.yaml</code>; <code>systemctl is-active kubelet</code> prints <code>active</code>; <code>kubectl get nodes</code> — typed <strong>on cp1</strong> — still shows all three nodes with STATUS <code>Ready</code> after the kubelet restarts (it may take a few seconds to return to Ready). Finish w1 and check before moving to w2. <strong>Done when:</strong> all three nodes have the new value in <code>/var/lib/kubelet/config.yaml</code> and are still Ready.</p></div>
<h3>9.4 What survives <code>kubeadm upgrade</code>, and what a patch is</h3>
<p>Hand-tuning after the build is a debt: the next upgrade (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>) may overwrite it. The Reconfiguring page spells out each place:</p>
<ul>
<li><strong>Control plane:</strong> the main source is the ClusterConfiguration in the ConfigMap; to <em>extend</em> a manifest per node without changing the cluster-wide configuration, use <strong>patches</strong>. The patch files must stay on the control-plane node and you must pass <code>--patches &lt;directory&gt;</code> (or <code>patches.directory</code> in <code>UpgradeConfiguration</code>) again at every upgrade, or the customisation disappears.</li>
<li><strong>Kubelet:</strong> <code>kubeadm upgrade</code> downloads the ConfigMap again and <strong>overwrites</strong> <code>/var/lib/kubelet/config.yaml</code>; node-specific settings must be set by flags in <code>kubeadm-flags.env</code> or re-applied after the upgrade followed by a kubelet restart.</li>
<li><strong>CoreDNS:</strong> kubeadm does not allow CoreDNS configuration at build and upgrade time, so <code>kubeadm upgrade apply</code> loses your edits to the CoreDNS Deployment/Service — you must re-apply them.</li>
<li><strong>The Node object:</strong> labels, taints and the CRI socket kubeadm wrote may be overwritten; to keep yours, prepare a <code>kubectl patch no &lt;node&gt; --patch-file &lt;file&gt;</code> to re-apply.</li>
</ul>
<p>A patch is a small file applied to a manifest before kubeadm writes it to disk. The file name follows the rule <code>target[suffix][+patchtype].extension</code>: <code>target</code> is one of <code>kube-apiserver</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>, <code>etcd</code>, <code>kubeletconfiguration</code>, <code>corednsdeployment</code>; <code>patchtype</code> is <code>strategic</code> (the default), <code>merge</code> or <code>json</code>; the extension is <code>json</code> or <code>yaml</code>. The lesson's sample file and the way its name is read (the end of the section 9 output above) show:</p>
<pre><code class="language-yaml"># A patch for this node only, applied to the kube-apiserver manifest before kubeadm writes it to disk
spec:
  containers:
    - name: kube-apiserver
      resources:
        requests:
          cpu: 300m</code></pre>
<h3>10. Run it step by step on three virtual machines</h3>
<p>You need the three VMs cp1, w1, w2 from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>. There are two paths, depending on where your cluster is. <strong>Path A</strong> (the cluster was built with flags in lessons 2.2–2.3): do not rebuild, just "bring the cluster into Git". <strong>Path B</strong> (blank machines, or you ran <code>kubeadm reset</code> as in the failures section of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>): rebuild <em>from the file</em>.</p>
<p><strong>Path A — bring the running cluster into Git</strong> (use the commands in section 8 to fetch the three ConfigMaps, then):</p>
<pre><code class="language-bash"># on your machine (or cp1): make the small repo, put the files in, commit
mkdir -p labflow-cluster/kubeadm &amp;&amp; cd labflow-cluster &amp;&amp; git init
cp ~/cluster-config.yaml kubeadm/cluster-config.yaml        # the version you wrote from live-*.yaml, section 4
printf '*.key&#92;nadmin.conf&#92;n*.local.yaml&#92;n*.snap&#92;n' &gt; .gitignore
kubeadm config validate --config kubeadm/cluster-config.yaml &amp;&amp; echo "validate OK"
git add . &amp;&amp; git commit -m "kubeadm: cluster-config.yaml of the LabFlow cluster (v1.37.4)"
git log --oneline</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>validate OK</code> is printed (meaning <code>validate</code> returned 0) and <code>git log --oneline</code> has exactly one commit; <code>git status</code> is clean. If <code>validate</code> reports an error, read the line (an unknown field name or a version) and fix the file — that is exactly what the file needs in order to rebuild the cluster. <strong>Done when:</strong> one commit holds <code>cluster-config.yaml</code> with no token, <code>certificateKey</code> or <code>*.key</code> file.</p></div>
<p><strong>Path B — rebuild from the file</strong> (on cp1; w1 and w2 join as in lesson 2.2, the CNI as in lesson 2.3):</p>
<pre><code class="language-bash">sudo kubeadm init --config kubeadm/cluster-config.yaml
mkdir -p $HOME/.kube &amp;&amp; sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config &amp;&amp; sudo chown $(id -u):$(id -g) $HOME/.kube/config

# the three ConfigMaps are there
kubectl -n kube-system get cm kubeadm-config kubelet-config kube-proxy

# where did the values in the file go? check each place
kubectl -n kube-system get cm kubeadm-config -o=jsonpath="{.data.ClusterConfiguration}" | grep -E "clusterName|podSubnet|event-ttl" -A1
sudo grep -- "--event-ttl" /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep -E "cgroupDriver|containerLogMaxSize" /var/lib/kubelet/config.yaml
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubeadm init</code> ends with a message that the control plane was initialized successfully plus a <code>kubeadm join</code> command; the three ConfigMaps <code>kubeadm-config</code>, <code>kubelet-config</code>, <code>kube-proxy</code> all exist (the DATA column is non-zero). The <code>grep</code> commands show <code>clusterName: labflow</code> and <code>podSubnet: 10.244.0.0/16</code> in the ConfigMap; <code>--event-ttl=2h</code> in the apiserver manifest; <code>cgroupDriver: systemd</code> and <code>containerLogMaxSize: 20Mi</code> in <code>/var/lib/kubelet/config.yaml</code>; <code>cp1.labflow.lab</code> in the SAN. <code>kubeadm certs check-expiration</code> lists the certificates with expiry dates about a year from today (the CA about ten years). The nodes stay <code>NotReady</code> until you install the CNI (lesson 2.3). <strong>Done when:</strong> all four places (ConfigMap, manifest, kubelet, SAN) reflect the values in the Git file.</p></div>
<h3>11. Four ways it breaks — and things that really happened</h3>
<p>A "symptom → first suspect → check command" table for the configuration file alone. Read the error message before guessing.</p>
<table><thead><tr><th>Symptom</th><th>First suspect</th><th>Check command</th></tr></thead><tbody>
<tr><td><code>kubeadm init --config</code> reports an unknown field or an unknown version</td><td>An old file (<code>v1beta3</code>) or a mistyped field name</td><td><code>kubeadm config validate --config …</code>; <code>kubeadm config migrate</code></td></tr>
<tr><td>A flag in the file seems to be ignored</td><td>Mixing <code>--config</code> with other flags (the kubeadm init page: may not be allowed), or the flag is in the wrong document (for example a kubelet flag inside ClusterConfiguration)</td><td>Use only the file; compare with the table in section 4</td></tr>
<tr><td>You edited the ConfigMap, the cluster still runs the old flag</td><td>Not pushed to the node yet (step 2 of section 9)</td><td><code>sudo grep … /etc/kubernetes/manifests/…yaml</code> on the node</td></tr>
<tr><td><code>kubectl</code> reports an x509 error when called by a new name</td><td>The name is not in the SAN; renewal does not add SANs</td><td><code>openssl x509 -in …/apiserver.crt -noout -ext subjectAltName</code></td></tr>
<tr><td>After an upgrade, your kubelet/CoreDNS tuning is gone</td><td><code>kubeadm upgrade</code> overwrote it (section 9.4)</td><td>Keep the tuning in Git/patches/<code>kubeadm-flags.env</code>; re-apply</td></tr>
<tr><td><code>kubeadm upgrade</code> or <code>join</code> fails reading the configuration</td><td>The ConfigMap was hand-edited wrongly (the string is no longer readable)</td><td><code>kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}"</code>; fix from Git then the <code>upload-config</code> phase</td></tr>
</tbody></table>
<p>Two real stories that show the configuration file and the cluster's lifecycle are tied together (stated only at the level that was published; details on k8s.af):</p>
<ul>
<li><strong>Reddit, "Pi-Day", 14 March 2023</strong> — an incident while upgrading a cluster from Kubernetes 1.23 to 1.24: the label <code>node-role.kubernetes.io/master</code> was gone, and a Calico configuration depending on that label picked the wrong nodes. The lesson applied here: <em>label and taint names hard-coded in a configuration file are where upgrades break</em> — the file in Git must be re-read at every version change (this lesson's checker even warns about the old taint name <code>node-role.kubernetes.io/master</code> in <code>nodeRegistration.taints</code> of the broken file in section 5). Chapter 3 will do that review.</li>
<li><strong>Cluster certificates expiring after one year</strong> — the classic story of self-run kubeadm clusters: the client certificates kubeadm generates last one year (<code>certificateValidityPeriod: 8760h</code> is exactly that default number), and when they expire <code>kubectl</code> reports an x509 error. Upgrading with kubeadm renews them, but a cluster that is not upgraded within a year runs into it. I name no company because there is no official published source to cite; how to prevent it: an expiry alarm like the section 9.2 demo, and read lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
</ul>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real Kubernetes incidents, including the Reddit one above.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the ConfigMap as the "source of truth".</strong> The ConfigMap is what kubeadm re-reads, but nobody reviews it, it has no history, and its content is not checked. If Git and the ConfigMap drift apart with nobody watching, you do not know which is right — and the upgrade will choose for you (the ConfigMap). How to avoid it: one single source of intent, Git; every change flows from Git to the ConfigMap to the node, with a drift-watching script as in section 7.</p></div>
<h3>12. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<div class="note-ct"><p>cuongthai.com runs on <strong>one VPS</strong> with Docker Compose; images are built on the home machine and the VPS pulls them, deployed with the <code>deploy-nha.sh</code> script, secrets live in <code>.env</code> on the VPS. There is no kubeadm and no <code>ClusterConfiguration</code> — but there is <strong>the same split</strong> this lesson teaches: what is shared by the service (the Compose definition, the script) lives in the source code and goes through Git; what is specific to the machine, and the secrets (<code>.env</code>), stay on the machine, outside Git. That is exactly the boundary between the <code>ClusterConfiguration</code> file in Git and the token-bearing <code>InitConfiguration</code> in section 3.</p></div>
<p>Two real cuongthai.com incidents show up here in another shape. <strong>23 Sep 2026:</strong> the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of exactly the commit that was deployed, so 26 not-yet-deployed commits reached GitHub; the fix was to pin the commit hash at the start. With kubeadm that is the reason to <strong>pin <code>kubernetesVersion</code></strong> and record the commit of the file that was applied: "what is running" and "what you think is running" must point to the same version. <strong>18 Aug 2026:</strong> every build step was green but the backend image could not run (the API was down with 502 for about seven minutes) — the lesson "a green build does not mean the image runs" matches "a green <code>kubeadm config validate</code> does not mean the cluster builds" (the trap in section 5). The same date also had a deploy die midway with <code>no space left on device</code> (the VPS disk was down to 1.8 GB): on a Kubernetes node, container logs eat disk according to the kubelet's configuration, so <code>containerLogMaxSize</code> and <code>containerLogMaxFiles</code> are values worth setting explicitly from the start.</p>
<p><strong>When is this mechanism worth it?</strong> When you really have a kubeadm cluster — many nodes, several people administering it, or the need to rebuild the cluster identically. One VPS + Compose + a script stays enough as long as one machine can carry the load and there is one operator. The principles (configuration in Git, secrets outside Git, check before applying, a single source of truth) apply even before you have a cluster.</p>
<h3>13. How companies do this</h3>
<ul>
<li><strong>One configuration directory in Git per cluster</strong> (usually per environment: staging, production), with an owner. Changes go through a pull request and a <em>change request</em> — a bank's or enterprise customer's cluster rarely lets anyone change the control plane without a ticket, a schedule and someone on call.</li>
<li><strong>Automatic checks</strong> in the pipeline (Jenkins, GitLab CI, Azure DevOps or GitHub Actions — depending on the customer): <code>kubeadm config validate</code>, a secret scan, and a periodic comparison of the running configuration against Git (drift watching as in section 7).</li>
<li><strong>Upgrades on a calendar</strong> — each minor version is patched for about a year, so the configuration file is reviewed and <code>kubernetesVersion</code> is raised on a plan (chapter 3), along with checking patches, label/taint names and the kubelet settings that get overwritten.</li>
<li><strong>Permissions:</strong> only a few people hold <code>cluster-admin</code> and SSH access to the control plane; everyone else sees the configuration through Git. There is a recorded emergency way in (chapter 5).</li>
<li><strong>What will a DevOps intern meet in the first week on a project?</strong> Usually they are given something to <em>read</em>: open the cluster-configuration repo, compare it with <code>kubectl get cm kubeadm-config</code>, point out the drift, or make a small change on a staging cluster (add a SAN, change a kubelet flag) following an existing runbook. Knowing the two-step path of section 9 and how to recover the file from the cluster is enough to do that part well.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs the control plane, so you do not edit the apiserver manifest or the <code>kubeadm-config</code> ConfigMap as here; control-plane settings go through the provider's API/tools (often with Terraform — the <code>infrastructure-as-code</code> course, in preparation). But the node group's kubelet settings, add-ons and upgrades are still the team's job; EKS will be covered in depth in the <code>aws-devops-pro</code> course (in preparation).</li>
</ul>
<h3>14. Exam-style tasks (practice tasks — not real exam questions)</h3>
<p>Two tasks written in the CKA style: a short brief, a suggested time, solved with commands. Try them <em>before</em> reading the solution. (The current CKA curriculum mentions building and managing clusters with kubeadm; this is hands-on practice, not a guess at the exam.)</p>
<div class="callout warn"><p><strong>Task A (suggested 10 minutes).</strong> The file <code>/root/kubeadm-old.yaml</code> is a <code>v1beta3</code> configuration. (1) Convert it to v1beta4 into <code>/root/kubeadm-new.yaml</code>; (2) add <code>cp1.labflow.lab</code> to <code>apiServer.certSANs</code>; (3) prove the new file is valid. Keep <code>event-ttl</code>, <code>podSubnet</code> and <code>kubernetesVersion</code> unchanged.</p></div>
<pre><code class="language-bash"># 1) convert the version
kubeadm config migrate --old-config /root/kubeadm-old.yaml --new-config /root/kubeadm-new.yaml
# 2) add the SAN: open the file, add two lines under apiServer, save
vim /root/kubeadm-new.yaml
#   apiServer:
#     certSANs:
#       - cp1.labflow.lab
# 3) prove it
kubeadm config validate --config /root/kubeadm-new.yaml; echo "exit=$?"
grep -A2 certSANs /root/kubeadm-new.yaml
grep -A1 "event-ttl" /root/kubeadm-new.yaml</code></pre>
<div class="callout ok"><p><strong>Marking:</strong> <code>validate</code> returns <code>exit=0</code>, the file has <code>certSANs</code> with <code>cp1.labflow.lab</code>, <code>event-ttl</code> is still <code>2h</code>. Common mistakes: typing <code>value: 2h</code> as a number, putting <code>certSANs</code> outside <code>apiServer</code>, or losing <code>podSubnet</code> while hand-editing. The lesson's simulated grader (<code>06-cham-de.mjs</code>) applies exactly those five requirements to the file you hand in — below is the result for the old file with nothing done and for the sample solution <code>de-loi-giai.yaml</code>:</p></div>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/06-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm của bài, quy tắc kiểm do bài tự đặt theo đề luyện bên dưới.

# chay/cka-2-4-kubeadm-config/cu-v1beta3.yaml
  TRƯỢT 1. mọi tài liệu đúng v1beta4 và không lỗi bộ kiểm — 4 lỗi, đầu tiên: apiVersion
  TRƯỢT 2. apiServer.certSANs có cp1.labflow.lab
  TRƯỢT 3. event-ttl vẫn là 2h (không mất khi chuyển)
  ĐẠT  4. podSubnet vẫn là 10.244.0.0/16
  ĐẠT  5. kubernetesVersion vẫn là v1.37.4
  =&gt; 2/5 yêu cầu

# chay/cka-2-4-kubeadm-config/de-loi-giai.yaml
  ĐẠT  1. mọi tài liệu đúng v1beta4 và không lỗi bộ kiểm
  ĐẠT  2. apiServer.certSANs có cp1.labflow.lab
  ĐẠT  3. event-ttl vẫn là 2h (không mất khi chuyển)
  ĐẠT  4. podSubnet vẫn là 10.244.0.0/16
  ĐẠT  5. kubernetesVersion vẫn là v1.37.4
  =&gt; 5/5 yêu cầu</div>
<div class="callout warn"><p><strong>Task B (suggested 6 minutes).</strong> Save the cluster's <em>running</em> ClusterConfiguration to <code>/tmp/cc.yaml</code>. Then change <code>containerLogMaxSize</code> to <code>50Mi</code> for the kubelet of <strong>w1</strong> and prove it took effect.</p></div>
<pre><code class="language-bash">kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}" &gt; /tmp/cc.yaml
kubectl edit cm -n kube-system kubelet-config        # set containerLogMaxSize: 50Mi
# on w1
sudo kubeadm upgrade node phase kubelet-config
sudo systemctl restart kubelet
sudo grep containerLogMaxSize /var/lib/kubelet/config.yaml
# on cp1
kubectl get nodes</code></pre>
<div class="callout ok"><p><strong>Marking:</strong> <code>/tmp/cc.yaml</code> is non-empty and has <code>kind: ClusterConfiguration</code>; w1 has <code>containerLogMaxSize: 50Mi</code> in its own file and is still <code>Ready</code>. Common mistakes: editing only the ConfigMap without running <code>kubeadm upgrade node phase kubelet-config</code> on w1 (the trap of section 9); editing the <code>kubeadm-config</code> ConfigMap instead of <code>kubelet-config</code>; forgetting to restart the kubelet.</p></div>
<h3>15. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "What kinds does the <code>kubeadm init</code> configuration file hold? Why use a file instead of flags?"</strong></p>
<ul>
<li><strong>Model answer:</strong> one YAML file passed with <code>--config</code>, holding several documents separated by <code>---</code>: <code>InitConfiguration</code> (per machine and per init: address, node name, token), <code>ClusterConfiguration</code> (cluster-wide: version, network, etcd, control-plane flags), <code>KubeletConfiguration</code> (shared by every kubelet). Use a file because flags cover only a small share of the choices, while a file can go into Git, be reviewed and rebuild an identical cluster.</li>
<li><strong>Follow-up: "Which kind is not uploaded to the cluster, and why?"</strong> — <code>InitConfiguration</code>: it is used once at init and holds sensitive information such as tokens.</li>
<li><strong>Common mistake:</strong> saying "kubeadm has just one config.yaml", or mixing flags with <code>--config</code> without knowing it may be refused.</li>
</ul>
<p><strong>Question 2 (fresher) — "Where does a running kubeadm cluster keep its configuration? How do you get the file back if it is lost?"</strong></p>
<ul>
<li><strong>Model answer:</strong> three ConfigMaps in <code>kube-system</code>: <code>kubeadm-config</code> (key <code>ClusterConfiguration</code>), <code>kubelet-config</code> (key <code>kubelet</code>), <code>kube-proxy</code> (key <code>config.conf</code>). Get it back with <code>kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}"</code>.</li>
<li><strong>Follow-up: "Is it identical to the original file?"</strong> — close, but kubeadm has filled in default values and <code>InitConfiguration</code> is missing; it does not replace the file in Git.</li>
<li><strong>Common mistake:</strong> saying the configuration is in <code>/etc/kubernetes/admin.conf</code> (that is the admin's kubeconfig, not the cluster configuration).</li>
</ul>
<p><strong>Question 3 (1–2 years) — "A customer wants to reach the cluster by a new DNS name and <code>kubectl</code> reports an x509 error. What do you do?"</strong></p>
<ul>
<li><strong>Model answer:</strong> add the name to <code>apiServer.certSANs</code> (Git, then the ConfigMap), back up <code>/etc/kubernetes</code>, move the old <code>apiserver.crt/.key</code> away, run <code>kubeadm init phase certs apiserver --config …</code>, restart the apiserver pod (move the manifest out and back), check the SAN with openssl; one control plane at a time if HA.</li>
<li><strong>Follow-up: "Why not run <code>kubeadm certs renew</code>?"</strong> — renew takes the SANs from the existing certificate and does not read the ConfigMap, so it adds no name; and kubeadm does not overwrite an existing certificate pair.</li>
<li><strong>Common mistake:</strong> editing only the ConfigMap and calling it done; forgetting to restart the pod so the old certificate is still loaded.</li>
</ul>
<p><strong>Question 4 (3+ years) — "How do you keep a cluster's configuration consistent over years and many people, including across upgrades?"</strong></p>
<ul>
<li><strong>Model answer:</strong> Git is the single source of intent, changes go through PR/change request; a check script (<code>kubeadm config validate</code>, a secret scan) in CI; periodic drift watching between Git and the ConfigMap; per-node differences go into patches or <code>kubeadm-flags.env</code> instead of hand edits; and since <code>kubeadm upgrade</code> overwrites kubelet configuration, CoreDNS and possibly the Node object, keep a checklist of what to re-apply after every upgrade.</li>
<li><strong>Follow-up: "What happens if the ConfigMap is hand-edited wrongly, and how do you recover?"</strong> — nothing checks it on save; the error shows at <code>join</code>/<code>upgrade</code>; recover from Git then the <code>upload-config</code> phase, trying it on a staging cluster first.</li>
<li><strong>Common mistake:</strong> treating the ConfigMap as the source of truth with no Git; or the reverse, trusting Git and never comparing with the cluster.</li>
</ul>
<h3>16. Related knowledge — where to go next</h3>
<ul>
<li><strong>In this course:</strong> lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> (<code>controlPlaneEndpoint</code> and several control planes — where <code>certSANs</code> and each node's kubelet configuration both matter); lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> (<code>kubeadm upgrade</code> reads the ConfigMap, overwrites kubelet configuration, is run again with <code>--patches</code>); lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> (the certificate tree and <code>kubeadm certs check-expiration/renew</code>); lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> (the etcd snapshot — it holds every Secret, the reason it never goes into a commit); lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> (the kubelet, <code>staticPodPath</code>); lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a> (CoreDNS — edits lost across <code>kubeadm upgrade apply</code>).</li>
<li><strong>Other courses already available:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy 4.1 — Configuration lives outside the artifact</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy 4.4 — A secret that slipped into git history</a>; the <a href="/courses/git">Git</a> course for reviewing changes by pull request; the <a href="/courses/github-actions">GitHub Actions</a> course for running the check script in CI.</li>
<li><strong>To be learned in depth in:</strong> the <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> course (building machines and clusters with Terraform/Ansible, putting the kubeadm configuration file into an automated flow — in preparation); the <a href="/courses/distributed-systems">distributed-systems</a> course (Raft/etcd in depth — in preparation); the <code>aws-devops-pro</code> course (EKS, where you no longer configure the control plane — in preparation).</li>
<li><strong>Roadmaps:</strong> <a href="/roadmap/kubernetes">Kubernetes</a> and <a href="/roadmap/devops">DevOps</a>.</li>
</ul>
<p>Next in the chapter: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>, then the chapter 2 lab (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">2.6</a>) — where putting the configuration file and the CNI file into Git is part of "Project milestone 2".</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your machine: run <code>node chay/cka-2-4-kubeadm-config/01-lint.mjs</code>. Open <code>cluster-config-hong.yaml</code> and fix each error by the reported line until all three documents have <em>no errors</em>; run it again and note the "lỗi" (errors) count of the corrected broken file.</li>
<li>On cp1: fetch the three ConfigMaps (section 8) into three <code>live-*.yaml</code> files; write a <code>cluster-config.yaml</code> for your cluster (change <code>advertiseAddress</code> to cp1's real IP), run <code>kubeadm config validate</code>.</li>
<li>Put the file into a Git repository as in section 7 (with a <code>.gitignore</code>), commit; then make exactly one change by section 9.3 (change <code>containerLogMaxSize</code> on all three nodes, one node at a time) and fix the Git file to match with a second commit.</li>
<li>Optional: run <code>node chay/cka-2-4-kubeadm-config/07-lech-git-cum.mjs</code>, then write a different <code>live</code> copy yourself and see where the comparison finds drift.</li>
</ol><p><strong>Done when:</strong> <code>git log --oneline</code> shows two commits; <code>grep containerLogMaxSize /var/lib/kubelet/config.yaml</code> returns the new value on all three nodes; <code>kubectl get nodes</code> shows all three <code>Ready</code>; and <code>01-lint.mjs</code> reports 0 errors for the file you fixed.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Configuration file</span><span class="v">A YAML file passed with <code>--config</code>, made of several documents separated by <code>---</code>.</span></div>
  <div class="kv"><span class="k">InitConfiguration</span><span class="v">Information tied to the machine and the <code>kubeadm init</code> run: tokens, address, node name; not uploaded to the cluster.</span></div>
  <div class="kv"><span class="k">ClusterConfiguration</span><span class="v">Version, network, etcd, control-plane flags, SANs, image registry; stored in the <code>kubeadm-config</code> ConfigMap.</span></div>
  <div class="kv"><span class="k">KubeletConfiguration</span><span class="v">The shared configuration of every kubelet; written to <code>/var/lib/kubelet/config.yaml</code>, stored in the <code>kubelet-config</code> ConfigMap.</span></div>
  <div class="kv"><span class="k">extraArgs</span><span class="v">A list of <code>name</code>/<code>value</code> pairs (v1beta4) to add or override flags of a control-plane component.</span></div>
  <div class="kv"><span class="k">SAN — Subject Alternative Name</span><span class="v">The DNS/IP names a certificate may stand for; with a name missing, a client reports an x509 error.</span></div>
  <div class="kv"><span class="k">patches</span><span class="v">Small files named <code>target[suffix][+patchtype].extension</code> applied to a manifest before it is written to disk; they must be passed again when upgrading.</span></div>
  <div class="kv"><span class="k">Drift</span><span class="v">When Git, the ConfigMap and the files on the node say different things.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Configure kubeadm with one multi-document YAML file via <code>--config</code>; flags cover only a small part — use a file to store it in Git, review it and rebuild an identical cluster.</li>
<li>Three main kinds: InitConfiguration (per machine/init, not uploaded, may hold secrets), ClusterConfiguration (cluster-wide, the <code>kubeadm-config</code> ConfigMap), KubeletConfiguration (every kubelet, the <code>kubelet-config</code> ConfigMap).</li>
<li>v1beta4 turns <code>extraArgs</code> into a list of <code>name</code>/<code>value</code> (both strings); old files need <code>kubeadm config migrate</code>; <code>kubeadm config validate</code> checks shape but does not know whether the cluster will build.</li>
<li>Git holds the file (no token, no key) and watches for drift against the ConfigMap; the ConfigMap is a string nobody checks — a wrong hand edit only shows at <code>join</code>/<code>upgrade</code>.</li>
<li>Changing configuration on a running cluster is two steps: edit the source in the cluster <em>and</em> push it down to each node (regenerate manifests, reload the kubelet configuration, restart) — one node at a time, after backing up <code>/etc/kubernetes</code>.</li>
<li>Renewing a certificate does not add a SAN and kubeadm does not overwrite an existing certificate; <code>kubeadm upgrade</code> overwrites kubelet configuration and CoreDNS edits, so tuning must live in Git, patches or <code>kubeadm-flags.env</code>.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm Configuration (v1beta4) (kubernetes.io)</span><span class="lc-sub">The reference for every kind and field: Init, Cluster, Join, Reset, Upgrade, timeouts, patches.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm config (kubernetes.io)</span><span class="lc-sub">print init-defaults, migrate, validate, images list and the kubeadm-config ConfigMap.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Reconfiguring a kubeadm cluster (kubernetes.io)</span><span class="lc-sub">The procedure of editing the ConfigMap then pushing to nodes, and what is overwritten at upgrade.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/control-plane-flags/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Customizing components with the kubeadm API</span><span class="lc-sub">extraArgs, extraVolumes and patches for the control plane and the kubelet.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/kubelet-integration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Configuring each kubelet in your cluster using kubeadm</span><span class="lc-sub">config.yaml, kubeadm-flags.env and per-node kubelet configuration.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Certificate lifetimes, kubeadm certs renew and why SANs come from the existing certificate.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubelet Configuration (v1beta1)</span><span class="lc-sub">The list of KubeletConfiguration fields with their defaults.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real Kubernetes incidents, including the 2023 Reddit one.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Tệp cấu hình kubeadm</span>
<h2>Đừng dựng cụm bằng một chuỗi cờ dài: viết ra một tệp, kiểm nó, cất nó vào Git, và biết cụm đã chạy giữ bản của tệp ở đâu</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 17:48</strong>, video nói: chạy <code>kubeadm upgrade diff</code> với tệp cấu hình cụm để xem trước.<br><strong>Đúng là:</strong> lệnh đó báo lỗi với tệp ClusterConfiguration. Hãy sửa ConfigMap <code>kubeadm-config</code> trước, rồi chạy <code>sudo kubeadm upgrade diff</code> không kèm tệp.</li></ul></div>
<p class="lead">Ở các bài 2.1–2.3 bạn đã dựng cụm bằng lệnh và vài cờ. Bài này gom mọi lựa chọn đó vào <strong>một tệp cấu hình kubeadm</strong> (<strong>configuration file</strong> — tệp khai báo cách dựng cụm) gồm ba loại tài liệu <code>InitConfiguration</code>, <code>ClusterConfiguration</code>, <code>KubeletConfiguration</code>. Bạn sẽ biết mỗi loại quyết định điều gì, kubeadm cất bản sao của chúng ở đâu trong cụm (các <strong>ConfigMap</strong> trong <code>kube-system</code>), cách đặt tệp vào Git mà không làm lộ bí mật, và — quan trọng nhất ngoài đời — <em>khi cụm đã chạy</em> thì đổi một giá trị thế nào cho đúng thứ tự, vì sửa ConfigMap thôi chưa làm gì cả.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-2-4-kubeadm-config/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-2-4-kubeadm-config/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: control plane gồm kube-apiserver, etcd, scheduler và controller-manager, và các thành phần đó chạy bên trong cụm trong namespace <code>kube-system</code>. Ở các bài trước của khoá này bạn đã thấy kubeadm dựng chúng thành static pod (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) và đã nhìn qua một tệp cấu hình tối thiểu (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>) — bài này giải thích đầy đủ tệp đó.</p></div>
<p>Liên tưởng: dựng toà nhà bằng <strong>nói miệng với từng thợ</strong> thì mỗi lần một khác, không ai nhớ hôm qua đã dặn gì. Dựng bằng <strong>một tờ đơn đặt hàng</strong> thì khác: đơn lưu vào hồ sơ (Git), ai cũng đọc lại được, người thứ hai cũng dựng được toà nhà y hệt. Và kubeadm còn <strong>dán một bản sao đơn ở sảnh</strong> (các ConfigMap) để lần sửa chữa hay nâng cấp sau, thợ mới đến cũng đọc được toà nhà đã dựng theo đơn nào.</p>
<p>Phạm vi bài: <strong>cấu hình của kubeadm</strong> — tệp, bản sao trong cụm, và đổi cấu hình khi cụm đã chạy. Không dạy lại các bước init/join (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>), mạng pod (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>); <code>controlPlaneEndpoint</code> và nhiều control plane để bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>; nâng cấp bằng kubeadm ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; chứng chỉ ở chương 5. Lab: ba máy ảo cp1, w1, w2 (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>). Máy soạn bài (macOS) không có cụm và không có kubeadm: lệnh trên máy ảo là việc <strong>bạn gõ</strong>; phần chạy thật ở đây là <strong>kubectl client</strong>, <strong>openssl</strong>, <strong>js-yaml</strong> và vài <strong>mô phỏng</strong> đọc chính tệp của bài.</p>
<h3>2. Một tệp thay cho cờ dài: nhiều tài liệu YAML, mỗi tài liệu một loại</h3>
<p>Trang <a href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">kubeadm Configuration (v1beta4)</a> nói rõ: cách nên dùng để cấu hình kubeadm là truyền <strong>một tệp YAML</strong> bằng cờ <code>--config</code>; chỉ những lựa chọn thông dụng nhất mới có cờ riêng. Một tệp có thể chứa <strong>nhiều loại cấu hình</strong>, ngăn nhau bằng ba gạch <code>---</code>. Mỗi loại là một tài liệu YAML có <code>apiVersion</code> và <code>kind</code> riêng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">InitConfiguration (cấu hình cho riêng lần init)</span><span class="v">Cho <code>kubeadm init</code>: thứ gắn với <strong>máy này, lần này</strong> — token khởi tạo, địa chỉ apiserver quảng bá, tên node, socket CRI, taint. Không được tải lên cụm.</span></div>
  <div class="kv"><span class="k">ClusterConfiguration (cấu hình cả cụm)</span><span class="v">Thứ thuộc về <strong>cả cụm</strong>: phiên bản Kubernetes, dải mạng, etcd, cờ cho apiserver/controller-manager/scheduler, thư mục chứng chỉ, kho ảnh. Được tải lên ConfigMap <code>kubeadm-config</code>.</span></div>
  <div class="kv"><span class="k">KubeletConfiguration (cấu hình kubelet)</span><span class="v">Cấu hình chung cho <strong>mọi kubelet</strong> trong cụm (apiVersion <code>kubelet.config.k8s.io/v1beta1</code>). Được ghi vào <code>/var/lib/kubelet/config.yaml</code> và tải lên ConfigMap <code>kubelet-config</code>.</span></div>
  <div class="kv"><span class="k">KubeProxyConfiguration (cấu hình kube-proxy)</span><span class="v">Tương tự cho kube-proxy (apiVersion <code>kubeproxy.config.k8s.io/v1alpha1</code>); bài này chỉ nhắc, không đi sâu.</span></div>
  <div class="kv"><span class="k">JoinConfiguration (cấu hình cho riêng lần join)</span><span class="v">Cho <code>kubeadm join --config</code>: cách node tìm và tin cụm (<code>discovery</code>), tên node, và có thêm control plane hay không.</span></div>
  <div class="kv"><span class="k">ResetConfiguration, UpgradeConfiguration</span><span class="v">Cho <code>kubeadm reset</code> và <code>kubeadm upgrade</code> với <code>--config</code>; theo trang v1beta4 được hỗ trợ từ bản 1.31.</span></div>
</div>
<p>Với <code>kubeadm init</code>, các loại được dùng là <code>InitConfiguration</code>, <code>ClusterConfiguration</code>, <code>KubeProxyConfiguration</code>, <code>KubeletConfiguration</code>, và <strong>chỉ cần một trong hai</strong> (<code>InitConfiguration</code> hoặc <code>ClusterConfiguration</code>); thiếu loại nào thì kubeadm dùng giá trị mặc định. Nếu bạn đưa vào loại không dành cho hành động đó (ví dụ <code>JoinConfiguration</code> trong tệp init) kubeadm bỏ qua và in cảnh báo. Một chi tiết an toàn đáng nhớ: bạn được ghi đè hầu hết giá trị mặc định, <em>trừ một nhóm nhỏ liên quan bảo mật</em> — ví dụ không tắt được chế độ phân quyền Node và RBAC của apiserver. Dòng chảy của một tệp:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn viết tệp</span><span class="lz-d">Một tệp, nhiều tài liệu YAML ngăn bằng <code>---</code>; chỗ nào bỏ trống kubeadm dùng mặc định. Tệp nằm trong Git (mục 7).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">kubeadm init --config</span><span class="lz-d">kubeadm đọc từng tài liệu theo <code>apiVersion</code>/<code>kind</code>. Cờ dòng lệnh chỉ cho một phần nhỏ lựa chọn; trang kubeadm init cảnh báo rằng trộn <code>--config</code> với cờ khác "có thể không được phép" — chọn một cách.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi xuống máy</span><span class="lz-d">Từ ClusterConfiguration kubeadm sinh các static pod trong <code>/etc/kubernetes/manifests</code> và chứng chỉ trong <code>/etc/kubernetes/pki</code>; từ KubeletConfiguration sinh <code>/var/lib/kubelet/config.yaml</code> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tải bản sao lên cụm</span><span class="lz-d">Phase <code>upload-config</code> đưa ClusterConfiguration và cấu hình kubelet vào ConfigMap trong <code>kube-system</code> để <code>join</code>, <code>reset</code> và <code>upgrade</code> đọc lại sau này (mục 8).</span></div>
</div>
<h3>3. Ba tài liệu chính: cái nào của máy này, cái nào của cả cụm</h3>
<p>Ba loại bạn gặp hằng ngày khác nhau ở một câu hỏi: <strong>giá trị này sống bao lâu và ở đâu?</strong> Hiểu điều này là hiểu vì sao đổi cấu hình sau khi dựng (mục 9) lại có đường đi khác nhau cho từng loại.</p>
<table><thead><tr><th>Tài liệu</th><th>Trả lời câu hỏi</th><th>Trường tiêu biểu (theo trang v1beta4)</th><th>Được tải lên cụm?</th></tr></thead><tbody>
<tr><td><code>InitConfiguration</code></td><td>Máy đang chạy <code>init</code> là máy nào, đăng ký vào cụm thế nào?</td><td><code>nodeRegistration</code> (<code>name</code>, <code>criSocket</code>, <code>taints</code>, <code>kubeletExtraArgs</code>, <code>ignorePreflightErrors</code>), <code>localAPIEndpoint</code> (<code>advertiseAddress</code>, <code>bindPort</code>), <code>bootstrapTokens</code>, <code>certificateKey</code>, <code>skipPhases</code>, <code>patches</code>, <code>timeouts</code>, <code>dryRun</code></td><td>Không. Trang v1beta4: thông tin này chỉ dùng lần đầu <code>kubeadm init</code> chạy và <em>không</em> được tải lên ConfigMap <code>kubeadm-config</code>; token còn vì tính nhạy cảm.</td></tr>
<tr><td><code>ClusterConfiguration</code></td><td>Cụm này trông thế nào?</td><td><code>kubernetesVersion</code>, <code>clusterName</code>, <code>controlPlaneEndpoint</code>, <code>networking</code>, <code>etcd</code>, <code>apiServer</code>/<code>controllerManager</code>/<code>scheduler</code> (<code>extraArgs</code>, <code>extraVolumes</code>, <code>extraEnvs</code>, <code>certSANs</code>), <code>dns</code>, <code>proxy</code>, <code>certificatesDir</code>, <code>imageRepository</code>, <code>featureGates</code>, <code>encryptionAlgorithm</code>, <code>certificateValidityPeriod</code>, <code>caCertificateValidityPeriod</code></td><td>Có — ConfigMap <code>kubeadm-config</code>, khoá <code>ClusterConfiguration</code>.</td></tr>
<tr><td><code>KubeletConfiguration</code></td><td>Mọi kubelet được cấu hình chung ra sao?</td><td>Hàng trăm trường của kubelet — ví dụ <code>cgroupDriver</code>, <code>clusterDNS</code>, <code>staticPodPath</code>, <code>maxPods</code>, <code>containerLogMaxSize</code></td><td>Có — ConfigMap <code>kubelet-config</code>, khoá <code>kubelet</code>.</td></tr>
</tbody></table>
<p>Một điểm hay bị hiểu sai: <code>nodeRegistration.name</code> không chỉ là nhãn — theo trang v1beta4 nó là tên đối tượng Node <em>và</em> được dùng làm CommonName trong chứng chỉ client của kubelet (mặc định lấy tên máy). Đổi tên máy sau khi dựng là một việc có hệ quả, không phải đổi nhãn. Một chi tiết khác hay cứu bạn khi dựng cụm một node để học: <code>nodeRegistration.taints</code> nếu không đặt thì kubeadm tự gắn taint control-plane; muốn control plane chạy được pod thường thì đặt <code>taints: []</code> (danh sách rỗng).</p>
<p>Với <strong>kubelet</strong> có thêm một lớp: cấu hình <em>chung</em> (KubeletConfiguration, tải lên ConfigMap) và cấu hình <em>riêng từng máy</em> (<code>nodeRegistration.kubeletExtraArgs</code> hoặc patch loại <code>kubeletconfiguration</code>) — vì các máy khác nhau về hệ điều hành, đĩa, mạng. Theo trang kubelet-integration, kubeadm ghi cờ riêng-máy vào <code>/var/lib/kubelet/kubeadm-flags.env</code> và cờ có ưu tiên cao hơn tệp cấu hình.</p>
<div class="callout warn"><p><strong>Cẩn thận:</strong> <code>InitConfiguration</code> là loại duy nhất có thể chứa <strong>bí mật</strong> (<code>bootstrapTokens</code>, <code>certificateKey</code>). Đó là lý do tệp mẫu của bài không đặt hai trường này (kubeadm tự sinh token; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) — xem mục 7.</p></div>
<h3>4. Tệp của cụm LabFlow, đọc từng dòng</h3>
<p>Đây là tệp của bài (<code>chay/cka-2-4-kubeadm-config/cluster-config.yaml</code>), ba tài liệu cho ba máy ảo cp1, w1, w2 của khoá. Địa chỉ <code>10.0.0.11</code> là địa chỉ của cp1 trong lab mẫu — thay bằng địa chỉ máy ảo của bạn.</p>
<pre><code class="language-yaml"># Tệp cấu hình kubeadm của cụm LabFlow (bài 2.4). Một tệp, ba tài liệu YAML, ngăn bằng ---.
# KHÔNG đặt token hay certificateKey thật vào tệp này: tệp sẽ nằm trong Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
# controlPlaneEndpoint: "cp.labflow.lab:6443"   # đặt từ đầu nếu sau này muốn HA — xem bài 2.5
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
certificatesDir: /etc/kubernetes/pki
certificateValidityPeriod: 8760h
caCertificateValidityPeriod: 87600h
etcd:
  local:
    dataDir: /var/lib/etcd
apiServer:
  certSANs:
    - 10.0.0.11
    - cp1
    - cp1.labflow.lab
  extraArgs:
    - name: event-ttl
      value: 2h
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
containerLogMaxSize: 20Mi
containerLogMaxFiles: 5</code></pre>
<ul>
<li><strong><code>advertiseAddress</code>, <code>bindPort</code></strong> — địa chỉ và cổng mà apiserver trên node này quảng bá. Mặc định kubeadm tự dò IP của giao diện mạng mặc định; khi dò sai (máy ảo có nhiều card mạng là trường hợp hay gặp) thì đặt tay ở đây.</li>
<li><strong><code>nodeRegistration.name</code>, <code>criSocket</code></strong> — tên node và socket của containerd (khớp bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>). Socket được ghi chú vào đối tượng Node để dùng lại.</li>
<li><strong><code>clusterName</code></strong> — tên cụm; đi vào các tệp kubeconfig kubeadm sinh và vào cờ <code>--cluster-name</code> của controller-manager. Mặc định <code>kubernetes</code>.</li>
<li><strong><code>kubernetesVersion</code></strong> — <em>ghim</em> phiên bản. Số vá <code>v1.37.4</code> chỉ là ví dụ nhất quán với bài 2.1; số thật lấy ở trang phát hành chính thức lúc bạn dựng. Không ghim thì kubeadm chọn theo cách mặc định của nó, và hai lần dựng cách nhau vài tuần có thể ra hai phiên bản khác nhau.</li>
<li><strong><code>networking</code></strong> — <code>podSubnet</code> phải khớp dải pod của CNI (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>); <code>serviceSubnet</code> mặc định <code>10.96.0.0/12</code>, <code>dnsDomain</code> mặc định <code>cluster.local</code>. Hai dải không được đè nhau hay đè mạng máy chủ.</li>
<li><strong><code>certificatesDir</code>, <code>certificateValidityPeriod</code>, <code>caCertificateValidityPeriod</code></strong> — thư mục chứng chỉ và thời hạn; hai giá trị thời hạn viết ra chính là <em>mặc định</em> (8760 giờ = 1 năm cho chứng chỉ thường; 87600 giờ = 10 năm cho CA). Viết rõ ra để người đọc sau biết "một năm" là có chủ ý (mục 9, demo openssl).</li>
<li><strong><code>etcd.local.dataDir</code></strong> — thư mục dữ liệu etcd chạy cục bộ (mặc định <code>/var/lib/etcd</code>); chỗ này sẽ quan trọng khi khôi phục ở chương 4. Muốn dùng etcd bên ngoài thì dùng <code>etcd.external</code>; hai kiểu loại trừ nhau (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>).</li>
<li><strong><code>apiServer.certSANs</code></strong> — tên và IP <em>thêm</em> vào chứng chỉ của apiserver, để <code>kubectl</code> gọi bằng tên khác ngoài các tên mặc định không báo lỗi x509.</li>
<li><strong><code>apiServer.extraArgs</code></strong> — cờ thêm/ghi đè cho kube-apiserver, mỗi cờ là một cặp <code>name</code>/<code>value</code> (tên cờ bỏ gạch đầu). <code>event-ttl</code> là cờ có thật của kube-apiserver (thời gian giữ Event; mặc định theo trang tham chiếu là 1h0m0s); ở đây đặt 2 giờ chỉ để có ví dụ — không phải khuyến nghị.</li>
<li><strong><code>cgroupDriver: systemd</code></strong> — trường của kubelet, phải khớp <code>SystemdCgroup = true</code> của containerd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>). Mặc định của <em>kubelet</em> (trang tham chiếu KubeletConfiguration) là <code>cgroupfs</code>, nhưng từ kubeadm 1.22, nếu bạn không đặt trường này thì <em>kubeadm</em> tự điền <code>systemd</code> vào KubeletConfiguration; <code>cgroupfs</code> chỉ còn là mặc định khi kubelet chạy không qua kubeadm. Vẫn nên ghi rõ để tệp Git khớp với containerd và không phụ thuộc hành vi ngầm.</li>
<li><strong><code>containerLogMaxSize</code>, <code>containerLogMaxFiles</code></strong> — kích thước tối đa của một tệp log container trước khi xoay vòng (mặc định <code>10Mi</code>) và số tệp giữ lại. Đây là loại giá trị bạn thật sự sẽ muốn chỉnh trên máy chủ thật: log container ăn đĩa của node (đối chiếu mục 12).</li>
</ul>
<p>Nếu bạn đã dựng cụm bằng cờ ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> (<code>--apiserver-advertise-address</code>, <code>--pod-network-cidr</code>), đây là cách chuyển từng cờ phổ biến của <code>kubeadm init</code> sang tệp. Các cờ đều có trong trang kubeadm init; trường tương ứng theo trang v1beta4:</p>
<table><thead><tr><th>Cờ của kubeadm init</th><th>Trường trong tệp</th><th>Nằm ở tài liệu</th></tr></thead><tbody>
<tr><td><code>--apiserver-advertise-address</code>, <code>--apiserver-bind-port</code></td><td><code>localAPIEndpoint.advertiseAddress</code>, <code>.bindPort</code></td><td>InitConfiguration</td></tr>
<tr><td><code>--node-name</code>, <code>--cri-socket</code></td><td><code>nodeRegistration.name</code>, <code>.criSocket</code></td><td>InitConfiguration</td></tr>
<tr><td><code>--kubernetes-version</code></td><td><code>kubernetesVersion</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--pod-network-cidr</code>, <code>--service-cidr</code>, <code>--service-dns-domain</code></td><td><code>networking.podSubnet</code>, <code>.serviceSubnet</code>, <code>.dnsDomain</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--control-plane-endpoint</code>, <code>--apiserver-cert-extra-sans</code></td><td><code>controlPlaneEndpoint</code>, <code>apiServer.certSANs</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--image-repository</code>, <code>--cert-dir</code></td><td><code>imageRepository</code>, <code>certificatesDir</code></td><td>ClusterConfiguration</td></tr>
<tr><td><code>--skip-phases</code>, <code>--patches</code></td><td><code>skipPhases</code>, <code>patches.directory</code></td><td>InitConfiguration</td></tr>
</tbody></table>
<p>Nhìn bảng thấy ngay vì sao cờ không đủ: cờ <code>--apiserver-cert-extra-sans</code> và <code>--pod-network-cidr</code> có, còn <code>extraArgs</code> của apiserver, <code>containerLogMaxSize</code> của kubelet, thời hạn chứng chỉ hay <code>etcd.local.dataDir</code> thì chỉ đặt được bằng tệp. Và mỗi lần bạn đổi ý, một dòng lệnh dài trong lịch sử shell không phải là hồ sơ.</p>
<h3>5. Kiểm tệp trước khi chạy: tệp sai thì cụm dựng hỏng nửa chừng</h3>
<p>Dựng cụm tốn vài phút và có thể hỏng nửa chừng (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>). Rẻ hơn nhiều nếu kiểm tệp trước. kubeadm có sẵn công cụ cho việc này (theo trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">kubeadm config</a>): <code>kubeadm config validate</code> đọc tệp và báo lỗi — trường lạ trong API, phiên bản không biết, giá trị không hợp lệ — với <strong>mã thoát khác 0</strong> khi có lỗi; <code>kubeadm config print init-defaults</code> in ra cấu hình mặc định để bạn <em>xem tên trường đúng</em> thay vì đoán; <code>kubeadm config images list --config</code> liệt kê ảnh sẽ cần.</p>
<pre><code class="language-bash"># trên cp1 (hoặc bất kỳ máy nào có kubeadm): in cấu hình mặc định để xem tên trường
kubeadm config print init-defaults &gt; defaults.yaml
kubeadm config print init-defaults --component-configs KubeletConfiguration,KubeProxyConfiguration | less

# kiểm tệp của bạn: không lỗi thì mã thoát 0
kubeadm config validate --config cluster-config.yaml
echo "exit=$?"

# liệt kê ảnh sẽ cần, theo đúng tệp
kubeadm config images list --config cluster-config.yaml

# chạy thử init mà không áp dụng thay đổi (tuỳ chọn --dry-run của kubeadm init)
sudo kubeadm init --config cluster-config.yaml --dry-run</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>print init-defaults</code> in ra một tệp YAML có <code>InitConfiguration</code> và <code>ClusterConfiguration</code> với mọi trường đã có giá trị; token trong đó là chuỗi giữ chỗ <code>abcdef.0123456789abcdef</code> (không phải token thật, theo trang kubeadm config). <code>validate</code> trên tệp bài: không in lỗi nào và <code>exit=0</code>; thử lại trên bản đã sửa hỏng (đổi <code>podSubnet</code> thành <code>podSubnett</code>) thì có lỗi về trường lạ và <code>exit</code> khác 0. <code>images list</code> in danh sách ảnh control plane, etcd, CoreDNS, pause của đúng phiên bản bạn ghim. <code>--dry-run</code> đi qua các bước nhưng không thay đổi máy. <strong>Đạt khi:</strong> <code>validate</code> trả 0 trên tệp tốt và khác 0 trên tệp bạn cố tình làm sai.</p></div>
<p>Máy soạn bài không có kubeadm, nên phần "chạy thật" ở đây là một <strong>bộ kiểm mô phỏng</strong> do bài viết (<code>lint.mjs</code>) đọc chính tệp YAML của bài. Nó giữ các quy tắc đọc được trên trang v1beta4 và trang kubeadm config: loại tài liệu có hợp lệ không, <code>apiVersion</code> có phải <code>v1beta4</code> không, trường lạ (unknown field), <code>extraArgs</code> phải là danh sách, <code>serviceSubnet</code> không đè <code>podSubnet</code>, <code>etcd.local</code> và <code>etcd.external</code> loại trừ nhau. Nó <em>bỏ qua</em> hầu hết kiểm tra giá trị chi tiết và mọi thứ kubeadm kiểm lúc chạy — nên <code>kubeadm config validate</code> thật mới là trọng tài. Tệp thứ hai cố tình mắc tám lỗi người ta hay mắc thật:</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/01-lint.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — quy tắc theo kubeadm Configuration v1beta4 và trang "kubeadm config" (validate);
bỏ qua: kiểm giá trị chi tiết, kiểm mạng máy chủ, mọi thứ kubeadm kiểm lúc chạy thật.

# chay/cka-2-4-kubeadm-config/cluster-config.yaml
[1] InitConfiguration (kubeadm.k8s.io/v1beta4)
[2] ClusterConfiguration (kubeadm.k8s.io/v1beta4)
[3] KubeletConfiguration (kubelet.config.k8s.io/v1beta1)
=&gt; 3 tài liệu, 0 lỗi, 0 cảnh báo — qua kiểm tra (mã thoát 0)

# chay/cka-2-4-kubeadm-config/cluster-config-hong.yaml
[1] InitConfiguration (kubeadm.k8s.io/v1beta3)
    LỖI apiVersion: kubeadm.k8s.io/v1beta3 — kubeadm hiện hành chỉ đọc kubeadm.k8s.io/v1beta4 (tệp cũ: chạy kubeadm config migrate)
    LỖI nodeRegistration.criSockets: trường không có trong API (unknown field)
    CẢNH BÁO nodeRegistration.taints: tên taint cũ node-role.kubernetes.io/master — bản mới dùng node-role.kubernetes.io/control-plane (kiểm ghi chú phát hành)
[2] ClusterConfiguration (kubeadm.k8s.io/v1beta4)
    LỖI networking.dnsDomian: trường không có trong API (unknown field)
    LỖI apiServer.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3
    LỖI apiServer.certSANs: phải là danh sách (mỗi SAN một dòng), không phải một chuỗi
    LỖI networking: serviceSubnet 10.244.0.0/16 đè podSubnet 10.244.0.0/16
    LỖI etcd: local và external loại trừ nhau — chỉ được chọn một
[3] KubeletConfiguration (kubelet.config.k8s.io/v1beta1)
    LỖI cgroupdriver: trường không có trong API (unknown field)
=&gt; 3 tài liệu, 8 lỗi, 1 cảnh báo — sẽ BỊ TỪ CHỐI (mã thoát khác 0)

tệp tốt: 0 lỗi · tệp hỏng: 8 lỗi</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — validate xanh không có nghĩa cụm dựng được.</strong> <code>kubeadm config validate</code> chỉ kiểm <em>hình dạng</em> của tệp. Nó không biết dải <code>podSubnet</code> của bạn có đè mạng của máy chủ hay không, <code>advertiseAddress</code> có phải IP thật của máy, CNI đã cài có dùng đúng dải, hay containerd có khớp <code>cgroupDriver</code>. Hãy coi nó như bước kiểm cú pháp, rồi vẫn chạy <code>--dry-run</code>, dựng trên cụm nháp, và kiểm từng lớp như bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>.</p></div>
<h3>6. v1beta4: extraArgs đổi hình, và tệp cũ phải được chuyển</h3>
<p>Bài này dùng <code>apiVersion: kubeadm.k8s.io/v1beta4</code>. Theo trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">kubeadm config</a>, kubeadm bản hiện hành trên trang chỉ <strong>đọc v1beta4</strong> (và chỉ ghi ra v1beta4). Bạn sẽ gặp tệp cũ ở dự án: một tệp <code>v1beta3</code> được chép từ blog cũ hay từ cụm dựng nhiều năm trước. Thay đổi gây lỗi nhiều nhất, theo trang v1beta4: các <strong>bản đồ chuỗi→chuỗi</strong> của <code>extraArgs</code> (cho apiServer, controllerManager, scheduler, etcd.local và <code>nodeRegistration.kubeletExtraArgs</code>) được thay bằng <strong>danh sách tham số có cấu trúc</strong> — mỗi phần tử là cặp <code>name</code>/<code>value</code>, và <em>cả hai đều là chuỗi</em>. Nên <code>value: "30"</code> phải có dấu nháy, còn <code>value: 30</code> là một số — sai kiểu.</p>
<p>Các thay đổi khác đáng biết (cũng theo trang đó): thêm <code>timeouts</code> (<code>controlPlaneComponentHealthCheck</code>, <code>kubeletHealthCheck</code>, <code>kubernetesAPICall</code>, <code>etcdAPICall</code>, <code>tlsBootstrap</code>, <code>discovery</code>, <code>upgradeManifests</code>), <code>certificateValidityPeriod</code> và <code>caCertificateValidityPeriod</code>, <code>encryptionAlgorithm</code> (<code>RSA-2048</code> mặc định; còn <code>RSA-3072</code>, <code>RSA-4096</code>, <code>ECDSA-P256</code> và <code>ECDSA-P384</code>), <code>dns.disabled</code>, <code>proxy.disabled</code>, <code>extraEnvs</code>, và hai loại mới <code>ResetConfiguration</code>, <code>UpgradeConfiguration</code>. Lệnh chuyển là <code>kubeadm config migrate</code>: nó đọc tệp cũ, chuyển, kiểm và in ra tệp mới <em>tại chỗ, không chạm tới cụm</em>.</p>
<p>Chương trình dưới đây là <strong>mô phỏng một phần</strong> của việc đó: nó chỉ làm đúng quy tắc <code>extraArgs</code> (bản đồ → danh sách) lên tệp <code>cu-v1beta3.yaml</code> rồi cho bộ kiểm soi lại. Nó bỏ qua mọi thay đổi khác; kubeadm thật xử lý hết.</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/02-migrate.mjs</code></pre>
<div class="out">--- trước khi đổi: bộ kiểm nói gì về tệp cũ
LỖI apiVersion: kubeadm.k8s.io/v1beta3 — kubeadm hiện hành chỉ đọc kubeadm.k8s.io/v1beta4 (tệp cũ: chạy kubeadm config migrate)
LỖI apiServer.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3
LỖI controllerManager.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3
LỖI etcd.local.extraArgs: phải là DANH SÁCH các cặp {name, value} (v1beta4); dạng bản đồ tên: giá trị là của v1beta3

--- sau khi đổi (đây là nội dung tệp v1beta4 tương đương)
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
kubernetesVersion: v1.37.4
networking:
  podSubnet: 10.244.0.0/16
apiServer:
  extraArgs:
    - name: event-ttl
      value: 2h
    - name: audit-log-maxage
      value: '30'
controllerManager:
  extraArgs:
    - name: node-cidr-mask-size
      value: '24'
etcd:
  local:
    extraArgs:
      - name: auto-compaction-retention
        value: '1'

--- bộ kiểm với tệp mới: 0 vấn đề</div>
<pre><code class="language-bash"># lệnh THẬT trên cp1: chuyển tệp cũ sang v1beta4 (đọc cũ, ghi mới)
kubeadm config migrate --old-config cu-v1beta3.yaml --new-config cluster-config.yaml
kubeadm config validate --config cluster-config.yaml
echo "exit=$?"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> tệp mới có <code>apiVersion: kubeadm.k8s.io/v1beta4</code> và mọi <code>extraArgs</code> đã thành danh sách <code>- name: … / value: …</code>; thường dài hơn tệp cũ vì kubeadm điền các giá trị mặc định (cái này khác với mô phỏng ở trên, vốn chỉ đổi dạng <code>extraArgs</code>). <code>validate</code> trả <code>exit=0</code>. <strong>Đạt khi:</strong> bạn tự chỉ ra được ba chỗ khác nhau giữa tệp cũ và tệp mới bằng <code>diff</code>.</p></div>
<h3>7. Lưu tệp vào Git: cái gì vào, cái gì không bao giờ vào</h3>
<p>Một tệp cấu hình chỉ có giá trị khi người khác (và bạn của sáu tháng sau) tìm lại được nó. Đó là việc của Git: mỗi thay đổi có người duyệt, có lý do ghi trong commit, và hoàn tác được. Một kho nhỏ cho cụm LabFlow có thể trông như sau:</p>
<pre><code class="language-text">labflow-cluster/
├─ README.md                  # cụm này là gì, dựng/nâng cấp thế nào, ai duyệt
├─ kubeadm/
│  ├─ cluster-config.yaml     # Init + Cluster + Kubelet, KHÔNG có bí mật
│  ├─ join-worker.yaml        # JoinConfiguration mẫu, token để trống
│  └─ patches/                # kube-apiserver0+merge.yaml, … (mục 9)
├─ cni/
│  └─ calico-installation.yaml  # bài 2.3
├─ ci/
│  └─ check-config.sh         # kubeadm config validate + so với cụm
└─ .gitignore                 # *.key  admin.conf  *.local.yaml  *.snap</code></pre>
<ul>
<li><strong>Vào Git:</strong> <code>cluster-config.yaml</code> (đã bỏ mọi bí mật), tệp cấu hình CNI, thư mục <code>patches/</code>, README ghi phiên bản đã ghim và lý do từng cờ <code>extraArgs</code>, kịch bản kiểm.</li>
<li><strong>Không bao giờ vào Git:</strong> <code>bootstrapTokens</code> và <code>certificateKey</code> của InitConfiguration; <code>/etc/kubernetes/admin.conf</code> và mọi kubeconfig (chứa khoá client); mọi tệp <code>*.key</code> trong <code>/etc/kubernetes/pki</code>; bản chụp etcd (chứa mọi Secret của cụm — chương 4).</li>
<li><strong>Quy trình:</strong> sửa tệp bằng pull request → người thứ hai đọc <code>diff</code> → chạy kịch bản kiểm → mới áp lên cụm (mục 9) → ghi mã commit đã áp. Gắn tag theo phiên bản cụm để biết "tệp này dựng ra cụm nào".</li>
</ul>
<p>Cách nghĩ này quen thuộc nếu bạn đã quản lý cấu hình ứng dụng: bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy 4.1 — Cấu hình sống ngoài tạo tác</a> nói về việc tách cấu hình khỏi mã, và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy 4.4 — Bí mật lỡ vào lịch sử git là bí mật ĐÃ LỘ</a> giải thích vì sao một bí mật đã commit rồi thì xoá commit sau cũng không cứu được — phải xoay (đổi) bí mật. Với kubeadm điều đó nghĩa là: lộ token thì <code>kubeadm token delete</code> và tạo token mới; lộ <code>certificateKey</code> thì coi các chứng chỉ trong Secret tải lên là đã lộ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xoá commit là xong".</strong> Token hay <code>certificateKey</code> đã vào lịch sử Git là đã lộ, kể cả khi sau đó bạn xoá dòng đó hoặc ép ghi đè lịch sử — bản sao nằm trên máy người khác và trong bộ nhớ đệm của dịch vụ lưu mã. Cách tránh: không đặt bí mật vào tệp (để kubeadm tự sinh token), thêm kiểm tra bí mật vào CI, và nếu lỡ thì <em>xoay</em> bí mật thay vì chỉ che nó.</p></div>
<p>Một việc nữa mà Git làm được: <strong>canh lệch</strong>. Vì cụm có bản sao cấu hình (mục tiếp theo), một kịch bản chạy theo lịch có thể lấy bản đang chạy và so với tệp trong Git để bắt người sửa tay ConfigMap mà không qua pull request. Chương trình dưới là <strong>mô phỏng</strong> việc so đó: nó đọc ClusterConfiguration trong tệp Git của bài và một bản "lấy từ cụm" là <em>dữ liệu mẫu do bài viết</em> (không phải cụm thật; trong đó có một người đã đổi <code>event-ttl</code> và thiếu một SAN). Nó chỉ làm phép so khoá-giá-trị; nó <em>không</em> biết giá trị nào kubeadm tự điền mặc định, nên các dòng "CHỈ-CỤM" cần người xem.</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/07-lech-git-cum.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — so tệp trong Git với bản "lấy từ cụm" (dữ liệu mẫu của bài, không phải cụm thật).

THIẾU    apiServer.certSANs{cp1.labflow.lab}: Git=có  cụm=(không có)   &lt;- Git có mà cụm không có
ĐỔI      apiServer.extraArgs[event-ttl]: Git=2h  cụm=4h   &lt;- LỆCH, ai đó sửa ConfigMap mà không qua Git
CHỈ-CỤM  imageRepository=registry.k8s.io   (có thể là giá trị mặc định kubeadm điền — cần người xem)

tổng: 2 chỗ cần xử lý, 1 chỗ chỉ có ở cụm; mã thoát 1</div>
<h3>8. Bản sao trong cụm: ba ConfigMap kubeadm giữ</h3>
<p>Khi <code>kubeadm init</code> chạy xong, các cấu hình không còn chỉ nằm trong tệp của bạn. Theo trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">kubeadm config</a>, kubeadm tải ClusterConfiguration lên cụm trong ConfigMap <code>kubeadm-config</code> ở namespace <code>kube-system</code>, và cấu hình đó được đọc lại khi bạn chạy <code>kubeadm join</code>, <code>kubeadm reset</code> và <code>kubeadm upgrade</code>. Tương tự có hai ConfigMap nữa (tên khoá theo trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">Reconfiguring a kubeadm cluster</a>):</p>
<table><thead><tr><th>ConfigMap (trong kube-system)</th><th>Khoá chứa nội dung</th><th>Là cấu hình của</th><th>Ai đọc lại</th></tr></thead><tbody>
<tr><td><code>kubeadm-config</code></td><td><code>ClusterConfiguration</code></td><td>Cả cụm (phiên bản, mạng, cờ control plane…)</td><td><code>kubeadm join</code>, <code>reset</code>, <code>upgrade</code></td></tr>
<tr><td><code>kubelet-config</code></td><td><code>kubelet</code></td><td>Mọi kubelet</td><td><code>kubeadm join</code> (tải về <code>/var/lib/kubelet/config.yaml</code>), <code>kubeadm upgrade node</code></td></tr>
<tr><td><code>kube-proxy</code></td><td><code>config.conf</code></td><td>kube-proxy (DaemonSet)</td><td>Các Pod kube-proxy</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Git (ý định)</span><span class="lz-v">Tệp <code>cluster-config.yaml</code> có người duyệt — nơi bạn <strong>muốn</strong> cụm trông thế nào.</span></div>
  <div class="lz-layer"><span class="lz-k">ConfigMap trong cụm (bản kubeadm đọc lại)</span><span class="lz-v"><code>kubeadm-config</code>, <code>kubelet-config</code>, <code>kube-proxy</code> — nơi kubeadm <strong>tin</strong> cụm đã được dựng thế nào, khi join/upgrade.</span></div>
  <div class="lz-layer"><span class="lz-k">Tệp trên node (cái đang có hiệu lực)</span><span class="lz-v"><code>/etc/kubernetes/manifests</code>, <code>/etc/kubernetes/pki</code>, <code>/var/lib/kubelet/config.yaml</code> — nơi các thành phần <strong>thật sự đọc</strong> khi khởi động.</span></div>
  <div class="lz-layer"><span class="lz-k">Tiến trình đang chạy</span><span class="lz-v">kube-apiserver, kubelet… với cờ và chứng chỉ nạp lúc khởi động — thứ bạn <strong>thấy</strong> khi cụm chạy.</span></div>
</div>
<p>Bốn tầng này <em>có thể lệch nhau</em> — và phần lớn chuyện khó chịu khi quản trị cụm kubeadm nằm ở chỗ lệch đó (mục 9). Đọc bản đang nằm trong cụm bằng lệnh sau (câu lệnh đầu lấy từ trang Certificate Management with kubeadm); đây cũng là cách <strong>lấy lại tệp</strong> khi tệp gốc thất lạc:</p>
<pre><code class="language-bash"># ClusterConfiguration đang nằm trong cụm
kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}" &gt; live-cluster.yaml

# KubeletConfiguration chung, và cấu hình kube-proxy
kubectl get cm kubelet-config -n kube-system -o=jsonpath="{.data.kubelet}" &gt; live-kubelet.yaml
kubectl get cm kube-proxy -n kube-system -o=jsonpath="{.data.config&#92;.conf}" &gt; live-kube-proxy.yaml

# so với tệp trong Git
diff -u kubeadm/cluster-config.yaml live-cluster.yaml | less</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> ba tệp <code>live-*.yaml</code> khác rỗng; <code>live-cluster.yaml</code> bắt đầu bằng <code>apiVersion: kubeadm.k8s.io/v1beta4</code> và <code>kind: ClusterConfiguration</code> và chứa <code>networking.podSubnet</code> bạn đã dùng ở bài 2.3; <code>live-kubelet.yaml</code> có <code>kind: KubeletConfiguration</code>. <code>diff</code> với tệp Git sẽ có nhiều dòng khác chỉ vì kubeadm điền giá trị mặc định và vì các tài liệu Init/Kubelet nằm riêng — đó là nhiễu bình thường, không phải lỗi. <strong>Đạt khi:</strong> bạn tìm được dòng <code>podSubnet</code> trong <code>live-cluster.yaml</code> và nói được vì sao không thấy <code>advertiseAddress</code> ở đó.</p></div>
<p>Hai điều rút ra từ ConfigMap, thấy được bằng <code>kubectl</code> thật (chạy được không cần cụm vì dùng <code>--dry-run=client</code>). Thứ nhất, nội dung nằm trong ConfigMap là <strong>một chuỗi</strong>, không phải YAML lồng — nên không ai kiểm nó khi bạn sửa. Thứ hai, tài liệu nào của tệp đi vào đâu. Đây là ConfigMap dựng từ phần ClusterConfiguration của tệp bài (hình dạng theo trang Reconfiguring; kubeadm thật còn điền thêm giá trị mặc định):</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/03-configmap.mjs</code></pre>
<div class="out">Phần 1 — kubectl THẬT (client, không cần cụm) dựng ConfigMap từ tài liệu ClusterConfiguration của tệp
(hình dạng theo trang "Reconfiguring a kubeadm cluster": ConfigMap kubeadm-config, kube-system, khoá data.ClusterConfiguration;
 kubeadm thật còn điền thêm giá trị mặc định — ở đây chỉ là phần trong tệp của bài)
apiVersion: v1
data:
  ClusterConfiguration: |
    apiVersion: kubeadm.k8s.io/v1beta4
    kind: ClusterConfiguration
    clusterName: labflow
    kubernetesVersion: v1.37.4
    networking:
      serviceSubnet: 10.96.0.0/12
      podSubnet: 10.244.0.0/16
      dnsDomain: cluster.local
    certificatesDir: /etc/kubernetes/pki
    certificateValidityPeriod: 8760h
    caCertificateValidityPeriod: 87600h
    etcd:
      local:
        dataDir: /var/lib/etcd
    apiServer:
      certSANs:
        - 10.0.0.11
        - cp1
        - cp1.labflow.lab
      extraArgs:
        - name: event-ttl
          value: 2h
kind: ConfigMap
metadata:
  name: kubeadm-config
  namespace: kube-system</div>
<div class="out">Phần 2 — đọc lại: data.ClusterConfiguration là MỘT CHUỖI, không phải YAML lồng
kiểu của data.ClusterConfiguration: string, dài 476 ký tự
đọc chuỗi đó như YAML -&gt; kind=ClusterConfiguration, podSubnet=10.244.0.0/16</div>
<div class="out">Phần 3 — ba ConfigMap kubeadm giữ, và tài liệu nào của tệp đi vào đâu
InitConfiguration        -&gt; (không upload — chỉ dùng lúc init, có thể chứa bí mật)
ClusterConfiguration     -&gt; ConfigMap kubeadm-config / ClusterConfiguration
KubeletConfiguration     -&gt; ConfigMap kubelet-config / kubelet
KubeProxyConfiguration   -&gt; ConfigMap kube-proxy / config.conf (tệp của bài không có tài liệu này)</div>
<p>Phần cuối của chương trình thử đúng cái bẫy tài liệu đã cảnh báo ("component configuration in ConfigMaps is stored as unstructured data … no validation is performed upon updating"). Hai kiểu sửa tay sai: thụt lề lệch (chuỗi không còn là YAML đọc được) và gõ nhầm tên trường (YAML vẫn đọc được). <code>kubectl</code> dựng ConfigMap bình thường cả hai lần, vì với nó đó chỉ là một chuỗi; chỉ khi một thứ <em>hiểu</em> cấu hình (ở đây là bộ kiểm mô phỏng) đọc chuỗi thì lỗi mới lộ — còn ngoài đời, lỗi lộ ra ở lần <code>kubeadm upgrade</code> kế tiếp.</p>
<div class="out">Phần 4 — hai kiểu sửa tay sai rồi nhét lại: kubectl vẫn dựng ConfigMap bình thường, vì nội dung chỉ là chuỗi
A. thụt lề sai (YAML không còn đọc được)
  kubectl: dựng được ConfigMap kubeadm-config (29 dòng) — không kiểm nội dung chuỗi
  js-yaml không đọc nổi chuỗi: bad indentation of a mapping entry (dòng 8, cột 12)
B. gõ nhầm tên trường (YAML vẫn đọc được)
  kubectl: dựng được ConfigMap kubeadm-config (29 dòng) — không kiểm nội dung chuỗi
  bộ kiểm MÔ PHỎNG: LỖI networking.podSubnett: trường không có trong API (unknown field)</div>
<p>Nếu ConfigMap bị xoá hoặc hỏng thì sao? <code>join</code> và <code>upgrade</code> sẽ không đọc được cấu hình. kubeadm có phase để tải lại: danh sách phase của <code>kubeadm init</code> có <code>upload-config</code> với hai phần <code>kubeadm</code> (ClusterConfiguration) và <code>kubelet</code> (cấu hình kubelet) — chạy lại phase đó với tệp đúng sẽ ghi lại ConfigMap. Chạy trên cụm nháp trước.</p>
<p>Lệnh cụ thể, chạy trên control plane (tệp là bản trong Git):</p>
<pre><code class="language-bash">sudo kubeadm init phase upload-config all --config kubeadm/cluster-config.yaml

# chỉ một phần:
sudo kubeadm init phase upload-config kubeadm  --config kubeadm/cluster-config.yaml   # ConfigMap kubeadm-config (ClusterConfiguration)
sudo kubeadm init phase upload-config kubelet  --config kubeadm/cluster-config.yaml   # ConfigMap kubelet-config (KubeletConfiguration)</code></pre>
<p>Lưu ý: tệp phải gồm đủ tài liệu <code>ClusterConfiguration</code> và <code>KubeletConfiguration</code> (phần nào thiếu thì ConfigMap tương ứng ghi theo mặc định, không theo ý bạn); và vì lệnh <em>ghi đè</em> ConfigMap đang có, hãy thử trên cụm nháp trước rồi mới làm trên cụm thật.</p>
<h3>9. Đổi cấu hình khi cụm đã chạy: hai bước, và bước thứ hai hay bị quên</h3>
<p>Đây là phần khó nhất của bài, và là việc quản trị viên làm thật. Trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">Reconfiguring a kubeadm cluster</a> mở đầu bằng một câu thẳng: kubeadm <strong>không có cách tự động</strong> để cấu hình lại các thành phần đã dựng; bạn phải sửa tay các đối tượng trong cụm và các tệp trên đĩa. Quy trình luôn gồm hai bước: <strong>(1) sửa nguồn trong cụm</strong> (ConfigMap), rồi <strong>(2) đưa thay đổi xuống từng node</strong>, vì — theo trang đó — lưu ConfigMap xong, các thành phần đang chạy trên node <em>có thể không tự cập nhật</em>.</p>
<p>Liên tưởng: đổi nội quy toà nhà. Dán nội quy mới ở sảnh (sửa ConfigMap) chưa làm ai đổi hành vi; phải đi từng tầng thông báo cho quản lý tầng (xuống node) và mời họ làm lại việc theo nội quy mới (khởi động lại thành phần). Làm từng tầng một để toà nhà không đóng cửa cả toà.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sửa tệp trong Git, được duyệt</div><div class="lz-nsub">Mọi thay đổi bắt đầu từ pull request (mục 7). ConfigMap chỉ là nơi áp dụng, không phải nơi quyết định.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu <code>/etc/kubernetes/</code> trên node sắp động vào</div><div class="lz-nsub">Trang Reconfiguring dặn sao lưu thư mục này trước khi đổi cờ, volume hay SAN của control plane.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa nguồn trong cụm</div><div class="lz-nsub"><code>kubectl edit cm -n kube-system kubeadm-config</code> (ClusterConfiguration) hoặc <code>kubelet-config</code>, <code>kube-proxy</code>. Không có kiểm tra nội dung — gõ sai là sai.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đưa xuống <strong>một</strong> node</div><div class="lz-nsub">Control plane: <code>kubeadm init phase control-plane …</code> sinh lại manifest; kubelet thấy tệp đổi và tự khởi động lại static pod. Kubelet: <code>kubeadm upgrade node phase kubelet-config</code> rồi <code>systemctl restart kubelet</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm node đó khoẻ rồi mới sang node kế</div><div class="lz-nsub">Pod control plane Running, <code>kubectl get nodes</code> Ready. Hỏng thì dừng ngay — còn các node chưa động vào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ghi lại: commit Git khớp ConfigMap</div><div class="lz-nsub">Sau cùng Git, ConfigMap và tệp trên node phải nói cùng một điều.</div></div></div>
</div>
<p>Theo trang đó, các thay đổi trong <code>apiServer</code>, <code>controllerManager</code>, <code>scheduler</code>, <code>etcd</code> của ClusterConfiguration phải được phản ánh vào các tệp trong <code>/etc/kubernetes/manifests</code> trên node control plane: <code>extraArgs</code> cần sửa danh sách cờ của container; <code>extraVolumes</code> cần sửa phần mount; <code>*SANs</code> cần ghi <em>chứng chỉ mới</em> với SAN mới. Lệnh sinh lại manifest và chứng chỉ nhận <code>--config</code> là một tệp mà nội dung phải khớp ClusterConfiguration đã sửa. Bảng dưới là cùng nội dung ấy, nhưng được sinh thành "sổ tay" cho bốn yêu cầu thay đổi mẫu — đây là <strong>mô phỏng</strong>: chương trình đọc <code>nguon-cau-hinh.yaml</code> (bảng do bài chép ý từ hai trang Reconfiguring và Certificate Management) và <code>thay-doi.yaml</code>, chỉ <em>in</em> bước, không chạy lệnh nào, không biết cụm của bạn.</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/04-runbook.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — sổ tay sinh từ trang "Reconfiguring a kubeadm cluster" và "Certificate Management with kubeadm";
bỏ qua: không chạy lệnh nào, không biết trạng thái cụm của bạn. Mọi lệnh bên dưới do BẠN gõ trên cụm của mình.

=== Yêu cầu 1: apiserver: đổi event-ttl từ 2h sang 4h (apiServer.extraArgs)
Cấu hình này sống ở: ConfigMap kube-system/kubeadm-config, khoá data.ClusterConfiguration; trên node: /etc/kubernetes/manifests (static pod)
  1. sao lưu thư mục /etc/kubernetes/
  2. sửa nguồn trong cụm: kubectl edit cm -n kube-system kubeadm-config
  3. đưa thay đổi xuống node: kubeadm init phase control-plane &lt;apiserver|controller-manager|scheduler&gt; --config &lt;tệp&gt;   (etcd cục bộ: kubeadm init phase etcd local --config &lt;tệp&gt;) — tệp phải khớp ClusterConfiguration vừa sửa
  4. rồi: kubelet thấy tệp trong manifests đổi nên tự khởi động lại static pod
  5. phạm vi: từng node một, để cụm không gián đoạn
  Qua nâng cấp: ClusterConfiguration trong ConfigMap là nguồn chính; khác biệt riêng từng node chỉ giữ được bằng patches (--patches &lt;thư mục&gt;)

=== Yêu cầu 2: apiserver: thêm tên cp1.labflow.lab vào chứng chỉ (apiServer.certSANs)
Cấu hình này sống ở: ConfigMap kube-system/kubeadm-config, khoá data.ClusterConfiguration; trên node: /etc/kubernetes/pki
  1. sao lưu thư mục /etc/kubernetes/
  2. sửa nguồn trong cụm: kubectl edit cm -n kube-system kubeadm-config
  3. đưa thay đổi xuống node: dời cặp apiserver.crt/apiserver.key cũ ra chỗ khác (kubeadm không ghi đè tệp đã có), rồi: kubeadm init phase certs apiserver --config &lt;tệp&gt;  — tệp phải khớp ClusterConfiguration vừa sửa
  4. rồi: khởi động lại static pod (dời tệp manifest ra khỏi /etc/kubernetes/manifests, đợi, rồi dời về): chứng chỉ chỉ được nạp lúc thành phần khởi động
  5. phạm vi: từng node một
  Qua nâng cấp: kubeadm certs renew lấy SAN từ chứng chỉ đang có, KHÔNG đọc ConfigMap — gia hạn không thêm SAN mới

=== Yêu cầu 3: kubelet: containerLogMaxSize từ 20Mi lên 50Mi
Cấu hình này sống ở: ConfigMap kube-system/kubelet-config, khoá data.kubelet; trên node: /var/lib/kubelet/config.yaml (và cờ riêng node ở /var/lib/kubelet/kubeadm-flags.env)
  1. sửa nguồn trong cụm: kubectl edit cm -n kube-system kubelet-config
  2. đưa thay đổi xuống node: kubeadm upgrade node phase kubelet-config   rồi   systemctl restart kubelet
  3. rồi: kubelet đọc lại tệp khi khởi động lại
  4. phạm vi: từng node một, để workload kịp được xếp lại
  Qua nâng cấp: kubeadm upgrade tải lại từ ConfigMap và GHI ĐÈ /var/lib/kubelet/config.yaml — cấu hình riêng node phải đặt bằng cờ trong kubeadm-flags.env hoặc sửa lại sau nâng cấp

=== Yêu cầu 4: CoreDNS: đổi cấu hình Deployment coredns
Cấu hình này sống ở: Deployment coredns và Service kube-dns trong kube-system; trên node: (không có tệp trên node)
  1. sửa nguồn trong cụm: kubectl edit deployment -n kube-system coredns   (và/hoặc kubectl edit service -n kube-system kube-dns)
  2. đưa thay đổi xuống node: kubectl rollout restart deployment -n kube-system coredns
  3. rồi: Deployment tạo lại pod CoreDNS
  4. phạm vi: không áp dụng
  Qua nâng cấp: kubeadm không cho cấu hình CoreDNS lúc dựng và nâng cấp — kubeadm upgrade apply sẽ làm MẤT chỉnh sửa, phải áp lại

=== Thư mục patches/ (đọc tên tệp theo quy tắc target[suffix][+patchtype].extension)
kube-apiserver+strategic.yaml: target=kube-apiserver, suffix="", patchtype=strategic, extension=yaml; sửa: [{"name":"kube-apiserver","requests":{"cpu":"300m"}}]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa ConfigMap xong là xong.</strong> <code>kubectl edit cm -n kube-system kubeadm-config</code> lưu thành công, cụm vẫn chạy bằng cờ cũ: apiserver đang chạy được sinh từ manifest cũ trên đĩa. Nó chỉ đổi khi bạn sinh lại manifest bằng <code>kubeadm init phase control-plane …</code>. Tệ hơn: ConfigMap giờ nói một đằng, manifest nói một đằng, và lần <code>kubeadm upgrade</code> sau sẽ sinh manifest từ ConfigMap — "đổi" bất ngờ xuất hiện vào đúng lúc nâng cấp. Cách tránh: luôn làm đủ hai bước, rồi so lại bằng <code>kubectl -n kube-system get pod kube-apiserver-cp1 -o yaml</code> hay đọc manifest trên node.</p></div>
<h3>9.1 Đổi một cờ của apiserver, từng node một</h3>
<p>Ví dụ thật nhất: đổi <code>event-ttl</code>. Làm đúng hai bước, trên <strong>cp1</strong> (cụm LabFlow chỉ có một control plane, nên apiserver sẽ chập chờn một lúc — trong cụm HA ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> bạn làm từng node và cụm vẫn trả lời):</p>
<pre><code class="language-bash"># 0) sao lưu trước khi động vào control plane, và chụp manifest hiện tại để so sánh
sudo cp -a /etc/kubernetes /root/k8s-backup-before-event-ttl
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/apiserver-truoc.yaml

# 1) Git trước: đổi value của event-ttl trong kubeadm/cluster-config.yaml, mở PR, được duyệt, kéo về cp1. Từ đây tệp --config mang giá trị MỚI
grep -A1 "event-ttl" kubeadm/cluster-config.yaml

# 2) sửa ConfigMap cho khớp đúng tệp đó (mở ConfigMap, đặt event-ttl giống tệp Git, lưu)
kubectl edit cm -n kube-system kubeadm-config

# 3) đối chiếu trước khi đụng vào manifest: kubeadm tính manifest từ ConfigMap vừa sửa và cho xem khác gì so với manifest trên đĩa
sudo kubeadm upgrade diff

# 4) sinh lại manifest apiserver từ CHÍNH tệp Git
sudo kubeadm init phase control-plane apiserver --config kubeadm/cluster-config.yaml

# 5) kiểm: manifest đã đổi đúng một chỗ, pod chạy lại
sudo diff /root/apiserver-truoc.yaml /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep -A1 "event-ttl" /etc/kubernetes/manifests/kube-apiserver.yaml
kubectl -n kube-system get pods -l component=kube-apiserver

# 6) kiểm cờ mới nằm trong TIẾN TRÌNH đang chạy, không chỉ trong tệp
kubectl -n kube-system get pod kube-apiserver-cp1 -o yaml | grep "event-ttl"
sudo crictl inspect $(sudo crictl ps --name kube-apiserver -q) | grep "event-ttl"</code></pre>
<p>Ba điều đáng nhớ ở khối trên. <strong>Một:</strong> thứ tự Git → ConfigMap → manifest là cố ý — nếu bạn quên sửa tệp Git thì bước 4 sinh manifest ra giá trị cũ, và bước 5 chỉ "xanh" nhờ <code>grep</code> thấy một dòng <code>event-ttl</code> (giá trị cũ vẫn là một dòng!). Nên hãy đọc <em>giá trị</em>, đừng chỉ tìm tên cờ. <strong>Hai:</strong> <code>kubeadm upgrade diff</code> in chênh lệch giữa manifest static pod hiện có và manifest kubeadm sẽ ghi theo ConfigMap <code>kubeadm-config</code> trong cụm — vì vậy nó đứng sau bước sửa ConfigMap; nó chỉ <em>xem</em>, không sửa gì. Đừng truyền <code>--config cluster-config.yaml</code> cho nó: cờ này đòi tệp loại <code>UpgradeConfiguration</code> và từ chối tệp này. Nếu không muốn dùng, <code>diff</code> hai tệp manifest trước/sau như ở bước 5 cũng cho kết quả tương tự, sau khi đã áp. <strong>Ba:</strong> manifest đổi chưa chắc tiến trình đã đổi — pod mirror trong API (<code>kubectl get pod -o yaml</code>) và <code>crictl inspect</code> (đọc trực tiếp từ container runtime) cho thấy cờ trong container thật đang chạy; cả hai phải có giá trị mới.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> manifest <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> có dòng <code>--event-ttl=…</code> với giá trị mới; kubelet tự tạo lại static pod nên <code>kubectl</code> mất kết nối một lúc (có thể vài chục giây) rồi trả lời lại; pod <code>kube-apiserver-cp1</code> có READY <code>1/1</code>, STATUS <code>Running</code>, và cột AGE ngắn (vừa được tạo lại). Nếu <code>kubectl</code> không trả lời lâu, xem <code>sudo crictl ps -a</code> và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> — đó là lúc bản sao lưu ở bước 0 có ích. <strong>Đạt khi:</strong> cờ mới có trong manifest <em>và</em> pod apiserver đã được tạo lại (AGE ngắn).</p></div>
<h3>9.2 Thêm một SAN vào chứng chỉ apiserver — và vì sao gia hạn không làm được việc này</h3>
<p>Tình huống hay gặp: khách đòi gọi cụm bằng một tên DNS mới, <code>kubectl</code> báo lỗi x509 vì tên đó không có trong chứng chỉ. Bạn sửa <code>certSANs</code> (ConfigMap và tệp Git) — nhưng chứng chỉ trên đĩa thì chưa đổi. Hai sự thật trong tài liệu làm bạn dễ vấp: (a) <strong>kubeadm không ghi đè</strong> cặp chứng chỉ + khoá đã có (trang Certificate Management: "If a given certificate and private key pair exists … kubeadm does not overwrite them"; trang các phase cũng nói nếu cả hai tệp đã tồn tại, kubeadm bỏ qua bước sinh); (b) <code>kubeadm certs renew</code> lấy thuộc tính — CommonName, Organization, <strong>SAN</strong> — từ <em>chính chứng chỉ đang có</em> và <em>không</em> dựa vào ConfigMap. Nghĩa là gia hạn chỉ kéo dài hạn, không thêm tên mới.</p>
<p>Demo dưới dùng <strong>openssl thật</strong> (không phải kubeadm) để thấy đúng hiện tượng: nó đọc <code>certSANs</code> và hai trường thời hạn từ chính tệp cấu hình, dựng một CA giả lập tên <code>kubernetes</code> và hai chứng chỉ apiserver — bản cũ thiếu <code>cp1.labflow.lab</code>, bản mới có — rồi hỏi openssl "tên này có khớp chứng chỉ không". Cuối cùng là một bộ cảnh báo hạn mô phỏng, với ngưỡng 30 ngày do bài tự đặt. Ngày hạn phụ thuộc ngày chạy (đo trên máy soạn ngày 10/12/2026, OpenSSL 4.1.0 — máy bạn sẽ khác).</p>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/05-han-chung-chi.mjs</code></pre>
<div class="out">tệp cấu hình: certificateValidityPeriod=8760h -&gt; 365 ngày; caCertificateValidityPeriod=87600h -&gt; 3650 ngày
(openssl là công cụ THẬT; nhưng đây KHÔNG phải kubeadm — chỉ dựng thứ tương tự để đọc hạn và SAN)
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

--- CA
  subject=CN=kubernetes
  notAfter=Dec  6 17:38:13 2036 GMT
--- apiserver (cũ, chưa có tên mới)
  subject=CN=kube-apiserver
  notAfter=Dec  9 17:38:13 2027 GMT
  X509v3 Subject Alternative Name:
  IP Address:10.0.0.11, DNS:cp1
--- apiserver (mới)
  subject=CN=kube-apiserver
  notAfter=Dec  9 17:38:13 2027 GMT
  X509v3 Subject Alternative Name:
  IP Address:10.0.0.11, DNS:cp1, DNS:cp1.labflow.lab

Kiểm tên máy bằng openssl x509 -checkhost cp1.labflow.lab:
  apiserver-cu: Certificate may not verify: error hostname mismatch | Hostname cp1.labflow.lab does NOT match certificate
  apiserver-moi: Hostname cp1.labflow.lab does match certificate

Bộ cảnh báo hạn (mô phỏng cách viết cảnh báo của một đội; ngưỡng 30 ngày là do bài tự đặt):
  sau   0 ngày kể từ hôm chạy: apiserver-moi còn 364 ngày -&gt; ổn
  sau 200 ngày kể từ hôm chạy: apiserver-moi còn 164 ngày -&gt; ổn
  sau 340 ngày kể từ hôm chạy: apiserver-moi còn 24 ngày -&gt; CẢNH BÁO: sắp hết hạn
  CA: còn 3649 ngày (so với 3650 ngày lúc cấp)</div>
<pre><code class="language-bash"># trên cp1, SAU KHI đã sửa certSANs ở ConfigMap và tệp Git
sudo cp -a /etc/kubernetes /root/k8s-backup-before-san
sudo mkdir -p /root/old-certs
sudo mv /etc/kubernetes/pki/apiserver.crt /etc/kubernetes/pki/apiserver.key /root/old-certs/

# sinh lại chứng chỉ apiserver (kubeadm ký bằng CA đang có trong pki)
sudo kubeadm init phase certs apiserver --config kubeadm/cluster-config.yaml

# chứng chỉ chỉ nạp lúc khởi động: dời manifest ra, chờ hơn fileCheckFrequency (20 giây), dời về
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /root/
sleep 30
sudo mv /root/kube-apiserver.yaml /etc/kubernetes/manifests/

# kiểm: tên mới có trong SAN
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> lệnh cuối in mục <code>X509v3 Subject Alternative Name</code> có <code>cp1.labflow.lab</code> trong danh sách DNS cùng các tên mặc định kubeadm tự thêm; trong ba mươi giây giữa hai lệnh <code>mv</code>, <code>kubectl</code> không trả lời được (cụm một control plane); sau đó <code>kubectl get nodes</code> chạy lại. Nếu bạn bỏ bước <code>mv</code> chứng chỉ cũ, <code>kubeadm init phase certs apiserver</code> sẽ không thay chứng chỉ (kubeadm giữ tệp đã có) và SAN không đổi. <strong>Đạt khi:</strong> <code>cp1.labflow.lab</code> xuất hiện trong SAN <em>và</em> <code>kubectl get nodes</code> chạy lại được.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "gia hạn chứng chỉ sẽ thêm tên mới".</strong> <code>kubeadm certs renew apiserver</code> đổi hạn, không đổi SAN: nó đọc SAN từ chứng chỉ cũ, không đọc ConfigMap (trang Certificate Management). Muốn thêm tên bạn phải dời chứng chỉ cũ đi và chạy <code>kubeadm init phase certs apiserver --config …</code>, rồi khởi động lại pod. Cách tránh: đặt đủ <code>certSANs</code> ngay từ lần init đầu tiên (tên DNS ổn định của cụm, IP của load balancer — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>), và ghi vào README tên nào đang có trong chứng chỉ.</p></div>
<h3>9.3 Đổi cấu hình kubelet, và đổi cấu hình riêng một node</h3>
<p>Cấu hình kubelet có hai tầng (mục 3). Đổi tầng <em>chung</em>: sửa ConfigMap <code>kubelet-config</code>, rồi trên <strong>từng node</strong> chạy <code>kubeadm upgrade node phase kubelet-config</code> — lệnh này tải ConfigMap về và ghi đè <code>/var/lib/kubelet/config.yaml</code> — rồi khởi động lại dịch vụ kubelet. Trang Reconfiguring dặn làm từng node một "để workload kịp được xếp lại". Đổi tầng <em>riêng node</em>: đặt cờ trong <code>/var/lib/kubelet/kubeadm-flags.env</code> (kubeadm ghi các cờ động vào đó, ví dụ <code>--container-runtime-endpoint</code>, và <code>--node-labels</code> nếu bạn có đặt; cgroup driver thì <em>không</em> còn ở đây — từ 1.22 nó nằm trong KubeletConfiguration) hoặc dùng <code>nodeRegistration.kubeletExtraArgs</code>/patch <code>kubeletconfiguration</code> lúc join.</p>
<pre><code class="language-bash"># trên cp1: sửa cấu hình kubelet chung (đổi containerLogMaxSize thành 50Mi)
kubectl edit cm -n kube-system kubelet-config

# trên w1 (rồi lần lượt w2, cp1): tải về, khởi động lại kubelet, kiểm tại chỗ
sudo kubeadm upgrade node phase kubelet-config
sudo systemctl restart kubelet
sudo grep containerLogMaxSize /var/lib/kubelet/config.yaml
systemctl is-active kubelet

# trên cp1 (w1 và w2 không có kubeconfig admin — gõ kubectl ở đó sẽ báo connection refused tới localhost:8080): xem node đã Ready lại chưa
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>grep</code> in <code>containerLogMaxSize: 50Mi</code> từ <code>/var/lib/kubelet/config.yaml</code> của chính node đó; <code>systemctl is-active kubelet</code> in <code>active</code>; <code>kubectl get nodes</code> — gõ <strong>trên cp1</strong> — vẫn cho cả ba node STATUS <code>Ready</code> sau khi kubelet khởi động lại (có thể mất vài giây để về Ready). Làm xong w1 và kiểm rồi mới sang w2. <strong>Đạt khi:</strong> cả ba node có giá trị mới trong <code>/var/lib/kubelet/config.yaml</code> và vẫn Ready.</p></div>
<h3>9.4 Cái gì sống sót qua <code>kubeadm upgrade</code>, và patch là gì</h3>
<p>Chỉnh tay sau khi dựng là món nợ: lần nâng cấp kế tiếp (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>) có thể ghi đè chúng. Trang Reconfiguring ghi rõ từng chỗ:</p>
<ul>
<li><strong>Control plane:</strong> nguồn chính là ClusterConfiguration trong ConfigMap; muốn <em>mở rộng</em> manifest theo từng node mà không đổi cấu hình cả cụm, dùng <strong>patches</strong>. Các tệp patch phải nằm lại trên node control plane và bạn phải đưa lại <code>--patches &lt;thư mục&gt;</code> (hoặc <code>patches.directory</code> trong <code>UpgradeConfiguration</code>) mỗi lần nâng cấp, nếu không tuỳ chỉnh biến mất.</li>
<li><strong>Kubelet:</strong> <code>kubeadm upgrade</code> tải lại ConfigMap và <strong>ghi đè</strong> <code>/var/lib/kubelet/config.yaml</code>; cấu hình riêng node phải đặt bằng cờ trong <code>kubeadm-flags.env</code> hoặc sửa lại sau nâng cấp rồi khởi động lại kubelet.</li>
<li><strong>CoreDNS:</strong> kubeadm không cho cấu hình CoreDNS lúc dựng và nâng cấp, nên <code>kubeadm upgrade apply</code> làm mất chỉnh sửa Deployment/Service CoreDNS — phải áp lại.</li>
<li><strong>Đối tượng Node:</strong> nhãn, taint, socket CRI kubeadm đã ghi có thể bị ghi đè; muốn giữ, chuẩn bị một <code>kubectl patch no &lt;node&gt; --patch-file &lt;tệp&gt;</code> để áp lại.</li>
</ul>
<p>Một patch là một tệp nhỏ áp lên manifest trước khi kubeadm ghi ra đĩa. Tên tệp theo quy tắc <code>target[suffix][+patchtype].extension</code>: <code>target</code> là một trong <code>kube-apiserver</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>, <code>etcd</code>, <code>kubeletconfiguration</code>, <code>corednsdeployment</code>; <code>patchtype</code> là <code>strategic</code> (mặc định), <code>merge</code> hoặc <code>json</code>; đuôi <code>json</code> hay <code>yaml</code>. Tệp mẫu của bài và cách đọc tên (cuối đầu ra ở mục 9 phía trên) cho thấy:</p>
<pre><code class="language-yaml"># Patch riêng cho node này, áp lên manifest kube-apiserver trước khi kubeadm ghi nó ra đĩa
spec:
  containers:
    - name: kube-apiserver
      resources:
        requests:
          cpu: 300m</code></pre>
<h3>10. Chạy thử từng bước trên ba máy ảo</h3>
<p>Cần ba máy ảo cp1, w1, w2 ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>. Có hai đường, tuỳ cụm của bạn đang ở đâu. <strong>Đường A</strong> (cụm đã dựng bằng cờ ở các bài 2.2–2.3): không dựng lại, chỉ "đưa cụm vào Git". <strong>Đường B</strong> (máy trắng hoặc bạn đã <code>kubeadm reset</code> theo mục lỗi của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>): dựng lại <em>từ tệp</em>.</p>
<p><strong>Đường A — đưa cụm đang chạy vào Git</strong> (dùng các lệnh ở mục 8 để lấy ba ConfigMap, rồi):</p>
<pre><code class="language-bash"># trên máy bạn (hoặc cp1): dựng kho nhỏ, đặt tệp vào, commit
mkdir -p labflow-cluster/kubeadm &amp;&amp; cd labflow-cluster &amp;&amp; git init
cp ~/cluster-config.yaml kubeadm/cluster-config.yaml        # bản bạn viết từ live-*.yaml, mục 4
printf '*.key&#92;nadmin.conf&#92;n*.local.yaml&#92;n*.snap&#92;n' &gt; .gitignore
kubeadm config validate --config kubeadm/cluster-config.yaml &amp;&amp; echo "validate OK"
git add . &amp;&amp; git commit -m "kubeadm: cluster-config.yaml of the LabFlow cluster (v1.37.4)"
git log --oneline</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>validate OK</code> được in (nghĩa là <code>validate</code> trả mã 0) và <code>git log --oneline</code> có đúng một commit; <code>git status</code> sạch. Nếu <code>validate</code> báo lỗi, đọc dòng lỗi (tên trường lạ hoặc phiên bản) rồi sửa tệp — đó chính là điều tệp cần để dựng lại cụm được. <strong>Đạt khi:</strong> một commit chứa <code>cluster-config.yaml</code> không có token, <code>certificateKey</code> hay tệp <code>*.key</code>.</p></div>
<p><strong>Đường B — dựng lại từ tệp</strong> (trên cp1; w1 và w2 join như bài 2.2, CNI như bài 2.3):</p>
<pre><code class="language-bash">sudo kubeadm init --config kubeadm/cluster-config.yaml
mkdir -p $HOME/.kube &amp;&amp; sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config &amp;&amp; sudo chown $(id -u):$(id -g) $HOME/.kube/config

# ba ConfigMap có mặt
kubectl -n kube-system get cm kubeadm-config kubelet-config kube-proxy

# giá trị trong tệp đã đi vào đâu? kiểm từng chỗ
kubectl -n kube-system get cm kubeadm-config -o=jsonpath="{.data.ClusterConfiguration}" | grep -E "clusterName|podSubnet|event-ttl" -A1
sudo grep -- "--event-ttl" /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep -E "cgroupDriver|containerLogMaxSize" /var/lib/kubelet/config.yaml
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubeadm init</code> kết thúc bằng thông báo control plane đã khởi tạo thành công kèm lệnh <code>kubeadm join</code>; ba ConfigMap <code>kubeadm-config</code>, <code>kubelet-config</code>, <code>kube-proxy</code> đều có (cột DATA khác 0). Các lệnh <code>grep</code> cho thấy <code>clusterName: labflow</code> và <code>podSubnet: 10.244.0.0/16</code> trong ConfigMap; <code>--event-ttl=2h</code> trong manifest apiserver; <code>cgroupDriver: systemd</code> và <code>containerLogMaxSize: 20Mi</code> trong <code>/var/lib/kubelet/config.yaml</code>; <code>cp1.labflow.lab</code> trong SAN. <code>kubeadm certs check-expiration</code> liệt kê các chứng chỉ với ngày hết hạn khoảng một năm kể từ hôm nay (CA khoảng mười năm). Cụm vẫn <code>NotReady</code> tới khi bạn cài CNI (bài 2.3). <strong>Đạt khi:</strong> bốn chỗ (ConfigMap, manifest, kubelet, SAN) đều phản ánh đúng giá trị trong tệp Git.</p></div>
<h3>11. Hỏng theo bốn cách — và những chuyện có thật</h3>
<p>Bảng "triệu chứng → nghi ngờ đầu tiên → lệnh kiểm" cho riêng tệp cấu hình. Đọc thông báo lỗi trước khi đoán.</p>
<table><thead><tr><th>Triệu chứng</th><th>Nghi ngờ đầu tiên</th><th>Lệnh kiểm</th></tr></thead><tbody>
<tr><td><code>kubeadm init --config</code> báo lỗi trường lạ hoặc phiên bản không biết</td><td>Tệp cũ (<code>v1beta3</code>) hoặc gõ sai tên trường</td><td><code>kubeadm config validate --config …</code>; <code>kubeadm config migrate</code></td></tr>
<tr><td>Cờ trong tệp có vẻ bị bỏ qua</td><td>Trộn <code>--config</code> với cờ khác (trang kubeadm init: có thể không được phép), hoặc cờ bị đặt ở sai tài liệu (ví dụ cờ kubelet nằm trong ClusterConfiguration)</td><td>Chỉ dùng tệp; đối chiếu bảng mục 4</td></tr>
<tr><td>Sửa ConfigMap xong, cụm vẫn chạy cờ cũ</td><td>Chưa đưa xuống node (bước 2 của mục 9)</td><td><code>sudo grep … /etc/kubernetes/manifests/…yaml</code> trên node</td></tr>
<tr><td><code>kubectl</code> báo lỗi x509 khi gọi bằng tên mới</td><td>Tên không có trong SAN; gia hạn không thêm SAN</td><td><code>openssl x509 -in …/apiserver.crt -noout -ext subjectAltName</code></td></tr>
<tr><td>Sau nâng cấp, chỉnh kubelet/CoreDNS biến mất</td><td><code>kubeadm upgrade</code> ghi đè (mục 9.4)</td><td>Giữ chỉnh sửa trong Git/patch/<code>kubeadm-flags.env</code>; áp lại</td></tr>
<tr><td><code>kubeadm upgrade</code> hoặc <code>join</code> lỗi khi đọc cấu hình</td><td>ConfigMap bị sửa tay sai (chuỗi không còn đọc được)</td><td><code>kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}"</code>; sửa từ Git rồi phase <code>upload-config</code></td></tr>
</tbody></table>
<p>Hai chuyện có thật cho thấy tệp cấu hình và vòng đời của cụm gắn với nhau (chỉ ghi đúng mức đã công bố; chi tiết ở trang k8s.af):</p>
<ul>
<li><strong>Reddit, "Pi-Day", 14/03/2023</strong> — sự cố khi nâng cụm từ Kubernetes 1.23 lên 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn, và cấu hình Calico dựa vào nhãn đó chọn nhầm node. Bài học áp vào bài này: <em>tên nhãn và taint nằm cứng trong tệp cấu hình là chỗ dễ gãy khi nâng cấp</em> — tệp trong Git phải được rà lại mỗi lần đổi phiên bản (bộ kiểm của bài còn cảnh báo taint tên cũ <code>node-role.kubernetes.io/master</code> trong <code>nodeRegistration.taints</code> của tệp hỏng ở mục 5). Chương 3 sẽ làm việc rà này.</li>
<li><strong>Chứng chỉ cụm hết hạn sau một năm</strong> — chuyện kinh điển của cụm kubeadm tự quản trị: chứng chỉ client do kubeadm sinh có thời hạn một năm (<code>certificateValidityPeriod: 8760h</code> chính là con số mặc định đó), và khi hết hạn thì <code>kubectl</code> báo lỗi x509. Nâng cấp bằng kubeadm gia hạn chúng, nhưng cụm không nâng cấp trong một năm sẽ chạm vào. Tôi không nêu tên công ty nào vì không có nguồn công bố chính thống để dẫn; cách phòng: cảnh báo hạn như demo mục 9.2, và đọc bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
</ul>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật về Kubernetes, có vụ Reddit nói trên.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng ConfigMap là "nguồn sự thật".</strong> ConfigMap là bản kubeadm đọc lại, nhưng không ai duyệt nó, không có lịch sử, và không kiểm nội dung. Nếu Git và ConfigMap lệch nhau mà không ai canh, bạn không biết cái nào đúng — và lần nâng cấp sẽ chọn giùm bạn (ConfigMap). Cách tránh: một nguồn ý định duy nhất là Git, mọi thay đổi đi từ Git xuống ConfigMap rồi xuống node, kèm kịch bản canh lệch như mục 7.</p></div>
<h3>12. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<div class="note-ct"><p>cuongthai.com chạy trên <strong>một VPS</strong> bằng Docker Compose; ảnh build ở máy nhà rồi VPS kéo về, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm ở <code>.env</code> trên VPS. Không có kubeadm, không có <code>ClusterConfiguration</code> — nhưng có <strong>cùng một cách chia</strong> mà bài này dạy: cái chung của dịch vụ (định nghĩa Compose, script) nằm trong mã nguồn và đi qua Git; cái riêng của máy và bí mật (<code>.env</code>) ở lại máy, ngoài Git. Đó chính là ranh giới giữa tệp <code>ClusterConfiguration</code> trong Git và <code>InitConfiguration</code> chứa token ở mục 3.</p></div>
<p>Hai sự cố thật của cuongthai.com hiện ra ở đây dưới hình dạng khác. <strong>23/09/2026:</strong> script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit ngay lúc bắt đầu. Với kubeadm đó là lý do <strong>ghim <code>kubernetesVersion</code></strong> và ghi lại commit của tệp đã áp: "cái đang chạy" và "cái bạn nghĩ đang chạy" phải trỏ cùng một phiên bản. <strong>18/08/2026:</strong> mọi bước build xanh nhưng ảnh backend chạy không nổi (API chết 502 khoảng bảy phút) — bài học "build xanh không có nghĩa là ảnh chạy được" tương ứng với "<code>kubeadm config validate</code> xanh không có nghĩa cụm dựng được" (bẫy ở mục 5). Cùng ngày đó còn có một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS còn 1,8 GB): trên node Kubernetes, log container ăn đĩa theo cấu hình kubelet, nên <code>containerLogMaxSize</code> và <code>containerLogMaxFiles</code> là loại giá trị đáng đặt rõ ngay từ đầu.</p>
<p><strong>Khi nào đáng dùng cơ chế này?</strong> Khi bạn thật sự có cụm kubeadm — nhiều node, nhiều người cùng quản trị, hoặc cần dựng lại cụm giống hệt. Một VPS + Compose + script vẫn đủ chừng nào một máy còn chịu nổi và người vận hành chỉ có một. Nguyên tắc (cấu hình trong Git, bí mật ngoài Git, kiểm trước khi áp, một nguồn sự thật) thì áp dụng ngay cả khi chưa có cụm.</p>
<h3>13. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mỗi cụm một thư mục cấu hình trong Git</strong> (thường theo môi trường: staging, production), có chủ sở hữu. Thay đổi đi qua pull request và <em>change request</em> (phiếu xin thay đổi) — cụm của ngân hàng hay khách doanh nghiệp hiếm khi cho ai sửa control plane không qua phiếu, có lịch và người trực.</li>
<li><strong>Kiểm tự động</strong> trong pipeline (Jenkins, GitLab CI, Azure DevOps hay GitHub Actions — tuỳ khách): <code>kubeadm config validate</code>, kiểm bí mật, và định kỳ so cấu hình đang chạy với Git (canh lệch như mục 7).</li>
<li><strong>Nâng cấp theo lịch</strong> — mỗi bản minor được vá khoảng một năm, nên tệp cấu hình được rà và nâng <code>kubernetesVersion</code> theo kế hoạch (chương 3), kèm kiểm patch, tên nhãn/taint và cấu hình kubelet bị ghi đè.</li>
<li><strong>Quyền hạn:</strong> chỉ vài người có <code>cluster-admin</code> và quyền SSH vào control plane; người khác thấy cấu hình qua Git. Có lối vào khẩn cấp được ghi lại (chương 5).</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp gì?</strong> Thường là được giao <em>đọc</em>: mở repo cấu hình cụm, đối chiếu với <code>kubectl get cm kubeadm-config</code>, chỉ ra chỗ lệch, hoặc làm một thay đổi nhỏ trên cụm nháp (thêm SAN, đổi một cờ kubelet) theo runbook có sẵn. Biết đường đi hai bước ở mục 9 và biết lấy lại tệp từ cụm là đủ để làm tốt phần đó.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): control plane do nhà cung cấp chạy, nên bạn không sửa manifest apiserver hay ConfigMap <code>kubeadm-config</code> như ở đây; cấu hình control plane đặt qua API/công cụ của nhà cung cấp (thường bằng Terraform — khoá <code>infrastructure-as-code</code>, đang soạn). Nhưng cấu hình kubelet của node group, add-on và nâng cấp vẫn là việc của đội; EKS sẽ học kỹ ở khoá <code>aws-devops-pro</code> (đang soạn).</li>
</ul>
<h3>14. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ tự soạn theo phong cách CKA: đề ngắn, có thời gian gợi ý, làm bằng lệnh. Thử tự làm <em>trước</em> khi đọc lời giải. (Đề cương CKA hiện hành nói tới dựng và quản lý cụm bằng kubeadm; bài này là luyện tay chứ không đoán đề.)</p>
<div class="callout warn"><p><strong>Tác vụ A (gợi ý 10 phút).</strong> Tệp <code>/root/kubeadm-old.yaml</code> là cấu hình <code>v1beta3</code>. Hãy: (1) chuyển nó sang v1beta4 vào <code>/root/kubeadm-new.yaml</code>; (2) thêm <code>cp1.labflow.lab</code> vào <code>apiServer.certSANs</code>; (3) chứng minh tệp mới hợp lệ. Giữ nguyên <code>event-ttl</code>, <code>podSubnet</code> và <code>kubernetesVersion</code>.</p></div>
<pre><code class="language-bash"># 1) chuyển phiên bản
kubeadm config migrate --old-config /root/kubeadm-old.yaml --new-config /root/kubeadm-new.yaml
# 2) thêm SAN: mở tệp, dưới apiServer thêm hai dòng rồi lưu
vim /root/kubeadm-new.yaml
#   apiServer:
#     certSANs:
#       - cp1.labflow.lab
# 3) chứng minh
kubeadm config validate --config /root/kubeadm-new.yaml; echo "exit=$?"
grep -A2 certSANs /root/kubeadm-new.yaml
grep -A1 "event-ttl" /root/kubeadm-new.yaml</code></pre>
<div class="callout ok"><p><strong>Chấm:</strong> <code>validate</code> trả <code>exit=0</code>, tệp có <code>certSANs</code> với <code>cp1.labflow.lab</code>, <code>event-ttl</code> vẫn <code>2h</code>. Sai hay gặp: gõ <code>value: 2h</code> thành số, đặt <code>certSANs</code> ngoài <code>apiServer</code>, hoặc làm mất <code>podSubnet</code> khi sửa tay. Bộ chấm mô phỏng của bài (<code>06-cham-de.mjs</code>) áp đúng năm yêu cầu đó lên tệp bạn nộp — dưới đây là kết quả cho tệp cũ chưa làm gì và cho tệp lời giải mẫu <code>de-loi-giai.yaml</code>:</p></div>
<pre><code class="language-bash">node chay/cka-2-4-kubeadm-config/06-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm của bài, quy tắc kiểm do bài tự đặt theo đề luyện bên dưới.

# chay/cka-2-4-kubeadm-config/cu-v1beta3.yaml
  TRƯỢT 1. mọi tài liệu đúng v1beta4 và không lỗi bộ kiểm — 4 lỗi, đầu tiên: apiVersion
  TRƯỢT 2. apiServer.certSANs có cp1.labflow.lab
  TRƯỢT 3. event-ttl vẫn là 2h (không mất khi chuyển)
  ĐẠT  4. podSubnet vẫn là 10.244.0.0/16
  ĐẠT  5. kubernetesVersion vẫn là v1.37.4
  =&gt; 2/5 yêu cầu

# chay/cka-2-4-kubeadm-config/de-loi-giai.yaml
  ĐẠT  1. mọi tài liệu đúng v1beta4 và không lỗi bộ kiểm
  ĐẠT  2. apiServer.certSANs có cp1.labflow.lab
  ĐẠT  3. event-ttl vẫn là 2h (không mất khi chuyển)
  ĐẠT  4. podSubnet vẫn là 10.244.0.0/16
  ĐẠT  5. kubernetesVersion vẫn là v1.37.4
  =&gt; 5/5 yêu cầu</div>
<div class="callout warn"><p><strong>Tác vụ B (gợi ý 6 phút).</strong> Lưu ClusterConfiguration <em>đang chạy</em> của cụm vào <code>/tmp/cc.yaml</code>. Rồi đổi <code>containerLogMaxSize</code> thành <code>50Mi</code> cho kubelet của <strong>w1</strong> và chứng minh nó có hiệu lực.</p></div>
<pre><code class="language-bash">kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}" &gt; /tmp/cc.yaml
kubectl edit cm -n kube-system kubelet-config        # đổi containerLogMaxSize: 50Mi
# trên w1
sudo kubeadm upgrade node phase kubelet-config
sudo systemctl restart kubelet
sudo grep containerLogMaxSize /var/lib/kubelet/config.yaml
# trên cp1
kubectl get nodes</code></pre>
<div class="callout ok"><p><strong>Chấm:</strong> <code>/tmp/cc.yaml</code> không rỗng và có <code>kind: ClusterConfiguration</code>; w1 có <code>containerLogMaxSize: 50Mi</code> trong tệp của nó và vẫn <code>Ready</code>. Sai hay gặp: chỉ sửa ConfigMap mà không chạy <code>kubeadm upgrade node phase kubelet-config</code> trên w1 (bẫy mục 9); sửa nhầm ConfigMap <code>kubeadm-config</code> thay vì <code>kubelet-config</code>; quên khởi động lại kubelet.</p></div>
<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Tệp cấu hình của <code>kubeadm init</code> gồm những loại gì? Vì sao dùng tệp thay vì cờ?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> một tệp YAML truyền bằng <code>--config</code>, chứa nhiều tài liệu ngăn bằng <code>---</code>: <code>InitConfiguration</code> (riêng máy và lần init: địa chỉ, tên node, token), <code>ClusterConfiguration</code> (cả cụm: phiên bản, mạng, etcd, cờ control plane), <code>KubeletConfiguration</code> (chung cho mọi kubelet). Dùng tệp vì cờ chỉ phủ phần nhỏ lựa chọn, còn tệp đưa vào Git được, duyệt được, dựng lại giống hệt được.</li>
<li><strong>Đào sâu: "Loại nào không được tải lên cụm, vì sao?"</strong> — <code>InitConfiguration</code>: dùng một lần lúc init và chứa thông tin nhạy cảm như token.</li>
<li><strong>Lỗi hay gặp:</strong> nói "kubeadm chỉ có một tệp config.yaml" hoặc trộn cờ với <code>--config</code> mà không biết có thể bị từ chối.</li>
</ul>
<p><strong>Câu 2 (fresher) — "Cụm kubeadm đang chạy lưu cấu hình ở đâu? Làm sao lấy lại tệp nếu mất?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> ba ConfigMap trong <code>kube-system</code>: <code>kubeadm-config</code> (khoá <code>ClusterConfiguration</code>), <code>kubelet-config</code> (khoá <code>kubelet</code>), <code>kube-proxy</code> (khoá <code>config.conf</code>). Lấy lại bằng <code>kubectl get cm kubeadm-config -n kube-system -o=jsonpath="{.data.ClusterConfiguration}"</code>.</li>
<li><strong>Đào sâu: "Lấy lại có giống tệp gốc không?"</strong> — gần, nhưng kubeadm đã điền thêm giá trị mặc định và thiếu <code>InitConfiguration</code>; không thay được tệp trong Git.</li>
<li><strong>Lỗi hay gặp:</strong> nói cấu hình nằm trong <code>/etc/kubernetes/admin.conf</code> (đó là kubeconfig của admin, không phải cấu hình cụm).</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "Khách đòi truy cập cụm bằng một tên DNS mới và <code>kubectl</code> báo lỗi x509. Bạn làm gì?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> thêm tên vào <code>apiServer.certSANs</code> (Git rồi ConfigMap), sao lưu <code>/etc/kubernetes</code>, dời <code>apiserver.crt/.key</code> cũ đi, chạy <code>kubeadm init phase certs apiserver --config …</code>, khởi động lại pod apiserver (dời manifest ra rồi về), kiểm SAN bằng openssl; làm từng control plane một nếu HA.</li>
<li><strong>Đào sâu: "Vì sao không chạy <code>kubeadm certs renew</code>?"</strong> — renew lấy SAN từ chứng chỉ đang có, không đọc ConfigMap, nên không thêm tên; và kubeadm không ghi đè cặp chứng chỉ đã có.</li>
<li><strong>Lỗi hay gặp:</strong> chỉ sửa ConfigMap rồi báo xong; quên khởi động lại pod nên chứng chỉ cũ vẫn đang được nạp.</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Làm sao giữ cấu hình cụm nhất quán qua nhiều năm và nhiều người, kể cả qua nâng cấp?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Git là nguồn ý định duy nhất, thay đổi qua PR/change request; kịch bản kiểm (<code>kubeadm config validate</code>, quét bí mật) trong CI; canh lệch định kỳ giữa Git và ConfigMap; khác biệt riêng node đưa vào patches hoặc <code>kubeadm-flags.env</code> chứ không sửa tay; và vì <code>kubeadm upgrade</code> ghi đè cấu hình kubelet, CoreDNS và có thể Node object, có checklist áp lại sau mỗi nâng cấp.</li>
<li><strong>Đào sâu: "Nếu ConfigMap bị sửa tay sai thì điều gì xảy ra, phục hồi thế nào?"</strong> — không có kiểm tra khi lưu; lỗi lộ ở <code>join</code>/<code>upgrade</code>; phục hồi từ Git rồi phase <code>upload-config</code>, thử ở cụm nháp.</li>
<li><strong>Lỗi hay gặp:</strong> coi ConfigMap là nguồn sự thật mà không có Git; hoặc ngược lại, coi Git là đúng mà không bao giờ so với cụm.</li>
</ul>
<h3>16. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><strong>Trong khoá này:</strong> bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> (<code>controlPlaneEndpoint</code> và nhiều control plane — chỗ mà <code>certSANs</code> và cấu hình kubelet của từng node đều quan trọng); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> (<code>kubeadm upgrade</code> đọc ConfigMap, ghi đè cấu hình kubelet, chạy lại với <code>--patches</code>); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> (cây chứng chỉ và <code>kubeadm certs check-expiration/renew</code>); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> (bản chụp etcd — nơi chứa mọi Secret, lý do không bao giờ commit nó); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> (kubelet, <code>staticPodPath</code>); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a> (CoreDNS — chỉnh sửa bị mất qua <code>kubeadm upgrade apply</code>).</li>
<li><strong>Khoá khác đã có:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy 4.1 — Cấu hình sống ngoài tạo tác</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy 4.4 — Bí mật lỡ vào lịch sử git</a>; khoá <a href="/courses/git">Git</a> cho việc duyệt thay đổi bằng pull request; khoá <a href="/courses/github-actions">GitHub Actions</a> cho việc chạy kịch bản kiểm trong CI.</li>
<li><strong>Sẽ học kỹ ở:</strong> khoá <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (dựng máy và cụm bằng Terraform/Ansible, đặt tệp cấu hình kubeadm vào quy trình tự động — đang soạn); khoá <a href="/courses/distributed-systems">distributed-systems</a> (Raft/etcd sâu — đang soạn); khoá <code>aws-devops-pro</code> (EKS, nơi control plane không còn do bạn cấu hình — đang soạn).</li>
<li><strong>Lộ trình:</strong> <a href="/roadmap/kubernetes">Kubernetes</a> và <a href="/roadmap/devops">DevOps</a>.</li>
</ul>
<p>Bước kế tiếp trong chương: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>, rồi lab chương 2 (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">2.6</a>) — nơi tệp cấu hình và tệp CNI vào Git là một phần của "Mốc dự án 2".</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên máy bạn: chạy <code>node chay/cka-2-4-kubeadm-config/01-lint.mjs</code>. Mở <code>cluster-config-hong.yaml</code>, sửa từng lỗi theo dòng báo cho tới khi cả ba tài liệu <em>không còn lỗi</em>; chạy lại và ghi con số "lỗi" của tệp hỏng sau khi sửa.</li>
<li>Trên cp1: lấy ba ConfigMap (mục 8) vào ba tệp <code>live-*.yaml</code>; viết <code>cluster-config.yaml</code> cho cụm của bạn (đổi <code>advertiseAddress</code> thành IP thật của cp1), chạy <code>kubeadm config validate</code>.</li>
<li>Đưa tệp vào kho Git theo mục 7 (có <code>.gitignore</code>), commit; rồi làm đúng một thay đổi theo mục 9.3 (đổi <code>containerLogMaxSize</code> trên cả ba node, từng node một) và sửa tệp Git cho khớp bằng commit thứ hai.</li>
<li>Tuỳ chọn: chạy <code>node chay/cka-2-4-kubeadm-config/07-lech-git-cum.mjs</code>, rồi tự viết một bản <code>live</code> khác và xem bộ so tìm ra lệch ở đâu.</li>
</ol><p><strong>Đạt khi:</strong> <code>git log --oneline</code> có hai commit; <code>grep containerLogMaxSize /var/lib/kubelet/config.yaml</code> trả giá trị mới trên cả ba node; <code>kubectl get nodes</code> cả ba <code>Ready</code>; và <code>01-lint.mjs</code> báo 0 lỗi cho tệp bạn đã sửa.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Configuration file (tệp cấu hình)</span><span class="v">Một tệp YAML truyền bằng <code>--config</code>, gồm nhiều tài liệu ngăn bằng <code>---</code>.</span></div>
  <div class="kv"><span class="k">InitConfiguration (cấu hình riêng lần init)</span><span class="v">Thông tin gắn với máy và lần <code>kubeadm init</code>: token, địa chỉ, tên node; không tải lên cụm.</span></div>
  <div class="kv"><span class="k">ClusterConfiguration (cấu hình cả cụm)</span><span class="v">Phiên bản, mạng, etcd, cờ control plane, SAN, kho ảnh; lưu trong ConfigMap <code>kubeadm-config</code>.</span></div>
  <div class="kv"><span class="k">KubeletConfiguration (cấu hình kubelet)</span><span class="v">Cấu hình chung của mọi kubelet; ghi vào <code>/var/lib/kubelet/config.yaml</code>, lưu ở ConfigMap <code>kubelet-config</code>.</span></div>
  <div class="kv"><span class="k">extraArgs (cờ thêm)</span><span class="v">Danh sách cặp <code>name</code>/<code>value</code> (v1beta4) để thêm hoặc ghi đè cờ của thành phần control plane.</span></div>
  <div class="kv"><span class="k">SAN — Subject Alternative Name (tên thay thế trong chứng chỉ)</span><span class="v">Các tên DNS/IP mà chứng chỉ được phép đại diện; thiếu tên thì client báo lỗi x509.</span></div>
  <div class="kv"><span class="k">patches (bản vá cho manifest)</span><span class="v">Tệp nhỏ theo tên <code>target[suffix][+patchtype].extension</code> áp lên manifest trước khi ghi ra đĩa; phải đưa lại khi nâng cấp.</span></div>
  <div class="kv"><span class="k">Drift (lệch cấu hình)</span><span class="v">Khi Git, ConfigMap và tệp trên node nói những điều khác nhau.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Cấu hình kubeadm bằng một tệp YAML <code>--config</code> nhiều tài liệu; cờ chỉ phủ phần nhỏ — dùng tệp để lưu Git, duyệt và dựng lại giống hệt.</li>
<li>Ba loại chính: InitConfiguration (riêng máy/lần init, không tải lên cụm, có thể chứa bí mật), ClusterConfiguration (cả cụm, ConfigMap <code>kubeadm-config</code>), KubeletConfiguration (mọi kubelet, ConfigMap <code>kubelet-config</code>).</li>
<li>v1beta4 đổi <code>extraArgs</code> thành danh sách <code>name</code>/<code>value</code> (cả hai là chuỗi); tệp cũ phải <code>kubeadm config migrate</code>; <code>kubeadm config validate</code> kiểm hình dạng nhưng không biết cụm có dựng được không.</li>
<li>Git có tệp (không token, không khoá) và canh lệch với ConfigMap; ConfigMap là chuỗi không ai kiểm — sửa tay sai chỉ lộ ra ở <code>join</code>/<code>upgrade</code>.</li>
<li>Đổi cấu hình khi cụm đã chạy là hai bước: sửa nguồn trong cụm <em>và</em> đưa xuống từng node (sinh lại manifest, tải lại cấu hình kubelet, khởi động lại) — từng node một, sau khi sao lưu <code>/etc/kubernetes</code>.</li>
<li>Gia hạn chứng chỉ không thêm SAN và kubeadm không ghi đè chứng chỉ có sẵn; <code>kubeadm upgrade</code> ghi đè cấu hình kubelet và chỉnh sửa CoreDNS, nên chỉnh sửa phải sống trong Git, patches hoặc <code>kubeadm-flags.env</code>.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm Configuration (v1beta4) (kubernetes.io)</span><span class="lc-sub">Tham chiếu mọi loại và trường: Init, Cluster, Join, Reset, Upgrade, timeouts, patches.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-config/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm config (kubernetes.io)</span><span class="lc-sub">print init-defaults, migrate, validate, images list và ConfigMap kubeadm-config.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Reconfiguring a kubeadm cluster (kubernetes.io)</span><span class="lc-sub">Quy trình sửa ConfigMap rồi đưa xuống node, và cái gì bị ghi đè khi nâng cấp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/control-plane-flags/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Customizing components with the kubeadm API</span><span class="lc-sub">extraArgs, extraVolumes và patches cho control plane và kubelet.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/kubelet-integration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Configuring each kubelet in your cluster using kubeadm</span><span class="lc-sub">config.yaml, kubeadm-flags.env và cấu hình kubelet riêng từng node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn chứng chỉ, kubeadm certs renew và chuyện SAN lấy từ chứng chỉ có sẵn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubelet Configuration (v1beta1)</span><span class="lc-sub">Danh sách trường KubeletConfiguration cùng giá trị mặc định.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật về Kubernetes, gồm vụ Reddit 2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Highly available control plane: stacked vs external etcd and the control-plane endpoint|||2.5 — Control plane sẵn sàng cao: etcd chung node vs etcd tách riêng, và control-plane endpoint",
      slug: "cka-2-5-ha-control-plane",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng control plane sẵn sàng cao bằng kubeadm: đặt control-plane-endpoint từ đầu, load balancer trước nhiều apiserver, thêm control plane bằng --control-plane, và đánh đổi giữa etcd chung node với etcd tách riêng — có bộ kiểm, vét cạn quorum, load balancer thu nhỏ và openssl chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.5 — HA control plane: stacked vs external etcd, and the control-plane endpoint|||2.5 — Control plane sẵn sàng cao: etcd chung node vs tách riêng, và control-plane endpoint
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · High availability</span>
<h2>A cluster that survives losing one control plane node: set the shared endpoint at the very first init, then add machines in the right order</h2>
<p class="lead">In lesson 2.2 you built a cluster with <strong>one</strong> control plane (the cluster's management layer). When that machine dies the whole cluster goes blind. This lesson turns it into <strong>three</strong> control planes behind a <strong>load balancer</strong> (a gatekeeper that spreads the work), with <code>--control-plane-endpoint</code> set from day one, and then compares two ways to place etcd: <strong>stacked</strong> (etcd runs on the control plane machines) and <strong>external</strong> (etcd has machines of its own). You will run a linter, a real miniature load balancer, an exhaustive "which machines died, is the cluster alive" calculation, and get a command sequence to build it on your own three VMs.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-2-5-ha-control-plane/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-2-5-ha-control-plane/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: the control plane is kube-apiserver (the single front desk), etcd (the master ledger), the scheduler (the room allocator) and the controller-manager (the floor supervisors). In this course you have seen each component (chapter 1), etcd quorum (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>), and kubeadm init/join with tokens and the discovery hash (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>); lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> put every choice into one config file.</p></div>
<p>This lesson does not repeat those. It answers four questions everyone who builds a real cluster meets: (1) <strong>why</strong> the shared address of the control plane must be decided <em>before</em> the first init; (2) what a load balancer in front of several apiservers does and how it checks health; (3) what kubeadm does when you add a second and third control plane with <code>--control-plane</code>, and where people trip; (4) etcd stacked or external — what you buy, what you pay. Commands that need a real cluster are only printed for you to type on your VMs; everything else ran on the authoring machine and the output is copied from that run.</p>
<h3>2. Why one control plane is not enough — and what "blind" means</h3>
<p>Analogy: a building with <strong>one</strong> front desk and one ledger safe. Guests already in their rooms stay in them. But when the desk closes nobody can check in, report a broken light, or change room owners — and if the safe burns with no copy, the building loses its records. On a single-control-plane kubeadm cluster that means (qualitative, from the architecture — not measured):</p>
<table><thead><tr><th>When the only control plane dies</th><th>What happens</th></tr></thead><tbody>
<tr><td>Pods already running on workers</td><td>Usually keep running — the kubelet (floor manager) keeps containers alive; but nobody supervises them any more</td></tr>
<tr><td><code>kubectl</code>, deploy pipelines, CI</td><td>Broken: the apiserver is the only door</td></tr>
<tr><td>Pod crashes, node dies</td><td>Nobody replaces them: the controller-manager (floor supervisor) is not running</td></tr>
<tr><td>New pods, scaling, rolling updates</td><td>Cannot be placed: the scheduler is down and the apiserver accepts nothing</td></tr>
<tr><td>etcd data (if the disk dies and there is no copy)</td><td>The whole cluster state may be lost — the kubeadm page says a single-control-plane cluster "may lose data and may need to be recreated from scratch"</td></tr>
</tbody></table>
<p>Source note: the last row quotes the "Limitations" section of <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a>. That page names two mitigations: regular etcd backups (chapter 4 of this course) and multiple control planes — which is this lesson.</p>
<p>Why can you duplicate the control plane without chaos? Because <strong>kube-apiserver is stateless</strong>: all data lives in etcd, so three identical apiservers can run and whichever receives a request reads and writes the same ledger. The <strong>scheduler</strong> and <strong>controller-manager</strong> allow only one active copy at a time: the others run but wait, and if the active one disappears another takes over (<em>leader election</em> — picking the one who holds the pen — based on a Lease object in <code>kube-system</code>). etcd is the voting council: lesson 1.3 showed that 3 members tolerate losing 1.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Callers</span><span class="lz-v">your kubectl · the kubelet on every node · CI/CD · each control plane's controller-manager and scheduler</span></div>
<div class="lz-layer"><span class="lz-k">Load balancer — cp.labflow.lab:6443</span><span class="lz-v">ONE name, ONE port; forwards TCP to healthy apiservers</span></div>
<div class="lz-layer"><span class="lz-k">cp1 · cp2 · cp3</span><span class="lz-v">each machine: kube-apiserver + scheduler + controller-manager (only one copy of the last two is active)</span></div>
<div class="lz-layer"><span class="lz-k">etcd — a 3-member council</span><span class="lz-v">stacked: on cp1–cp3 themselves · external: on three separate machines</span></div>
</div>
<h3>3. <code>--control-plane-endpoint</code>: decide the shared address BEFORE the cluster exists</h3>
<p>This flag (in a config file, the <code>controlPlaneEndpoint</code> field of <code>ClusterConfiguration</code>) declares a <strong>stable address for the whole control plane</strong>: an IP or a DNS name, optionally with a port. According to the kubeadm v1beta4 reference, in a cluster with several control planes it must be the address of the load balancer in front of them; if unset, kubeadm uses the first machine's <code>advertiseAddress</code> + <code>bindPort</code>. Do not confuse it with <code>--apiserver-advertise-address</code> (the <code>localAPIEndpoint</code> field in <code>InitConfiguration</code>): that is the address of <em>one</em> apiserver; the endpoint is the address of <em>the whole herd</em>.</p>
<div class="callout ok"><p><strong>Why "from the start"?</strong> The page <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a> says it plainly: <em>turning a single-control-plane cluster created without <code>--control-plane-endpoint</code> into a highly available one is not supported by kubeadm</em>. The practical reason: this address is "learned" by clients at build time — your kubeconfig and the kubelet on every node point at it — and its name has to be inside the apiserver certificate. If everything already points at cp1's IP, everything must be redone. The cheapest habit: even with one control plane today, pick a name (for example <code>cp.labflow.lab</code>) pointing at cp1; when a load balancer appears, repoint the DNS record at it — exactly what the kubeadm page suggests ("Later you can modify cluster-endpoint to point to the address of your load-balancer").</p></div>
<p>The lesson's sample file (<code>ha-stacked.yaml</code>) differs from the 2.4 file by one line: <code>controlPlaneEndpoint: "cp.labflow.lab:6443"</code>, plus a <code>certSANs</code> list that names it and the IPs. Below, the lesson's linter runs on four files: two correct HA files, one "quick build" file with no endpoint, and one hasty file with seven mistakes:</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/01-kiem-cau-hinh-ha.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm) — bộ kiểm của bài; quy tắc theo trang kubeadm "Creating Highly Available Clusters" và kubeadm-config v1beta4.

# ha-stacked.yaml  (InitConfiguration + ClusterConfiguration + KubeletConfiguration)
  ĐẠT  R1  controlPlaneEndpoint = cp.labflow.lab:6443
  ĐẠT  R2  endpoint "cp.labflow.lab" khác địa chỉ của control plane đầu (10.0.0.11) — có chỗ để đặt load balancer
  ĐẠT  R2b endpoint có cổng 6443
  ĐẠT  R2c certSANs có cp.labflow.lab
  ĐẠT  R3  etcd chung node (local, dataDir /var/lib/etcd)
  ĐẠT  R5  tệp không chứa certificateKey
  ĐẠT  R6  podSubnet 10.244.0.0/16
  =&gt; không lỗi

# ha-external.yaml  (InitConfiguration + ClusterConfiguration)
  ĐẠT  R1  controlPlaneEndpoint = cp.labflow.lab:6443
  ĐẠT  R2  endpoint "cp.labflow.lab" khác địa chỉ của control plane đầu (10.0.0.11) — có chỗ để đặt load balancer
  ĐẠT  R2b endpoint có cổng 6443
  ĐẠT  R2c certSANs có cp.labflow.lab
  ĐẠT  R3a 3 endpoint etcd (lẻ, ≥ 3)
  ĐẠT  R3b mọi endpoint etcd dùng https://
  ĐẠT  R3c đủ caFile/certFile/keyFile
  ĐẠT  R5  tệp không chứa certificateKey
  ĐẠT  R6  podSubnet 10.244.0.0/16
  =&gt; không lỗi

# mot-cp.yaml  (InitConfiguration + ClusterConfiguration)
  LỖI  R1  KHÔNG có controlPlaneEndpoint — kubeadm không hỗ trợ nâng cụm này lên HA về sau
  ĐẠT  R3  etcd chung node (local, dataDir /var/lib/etcd)
  ĐẠT  R5  tệp không chứa certificateKey
  ĐẠT  R6  podSubnet 10.244.0.0/16
  =&gt; 1 điểm cần sửa

# ha-hong.yaml  (InitConfiguration + ClusterConfiguration)
  ĐẠT  R1  controlPlaneEndpoint = 10.0.0.11:6443
  LỖI  R2  endpoint "10.0.0.11" TRÙNG địa chỉ của chính cp1 — mọi client đi thẳng cp1, không có load balancer nào đứng giữa
  ĐẠT  R2b endpoint có cổng 6443
  LỖI  R3  etcd có cả local lẫn external — chỉ chọn MỘT
  LỖI  R3a 2 endpoint etcd — cần số lẻ ≥ 3 (trang HA: "three or more", số lẻ cho quorum tối ưu)
  LỖI  R3b endpoint không phải https: http://10.0.0.21:2379
  LỖI  R3c thiếu keyFile
  LỖI  R5  tệp chứa certificateKey (64 ký tự hex) — khoá giải mã chứng chỉ cụm, KHÔNG được vào Git
  LỖI  R6  chưa có podSubnet (một số CNI cần — bài 2.3)
  =&gt; 7 điểm cần sửa</div>
<p>This linter is a <strong>simulation</strong> (not kubeadm): it keeps the rules written on <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">Creating Highly Available Clusters with kubeadm</a> and the <a href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">kubeadm v1beta4</a> reference (an endpoint, an odd number ≥ 3 of external etcd endpoints, all three certificate files, <code>certificateKey</code> being a 32-byte hex string). Rules R2 (endpoint equals cp1's IP) and R6 (podSubnet) are this lesson's own; it simulates <em>no</em> networking, real certificates or etcd.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Putting cp1's own IP in <code>controlPlaneEndpoint</code>, or leaving it empty "to go fast".</strong> Both look fine today (errors R1 and R2 above). The day you want three control planes, kubeadm will not upgrade the old cluster to HA, and every kubeconfig already embeds cp1's address. Set a <em>name</em> and point it at cp1 from day one.</p></div>
<h3>3.1 The endpoint name must be inside the apiserver certificate</h3>
<p>When kubectl calls <code>https://cp.labflow.lab:6443</code> it checks that the name <code>cp.labflow.lab</code> is in the <strong>SAN</strong> list (Subject Alternative Name — the names a certificate may speak for) of the apiserver certificate. If it is not, you get an x509 error even though the CA is right. The test below uses <strong>real openssl</strong> with two <em>simulated</em> certificates (not made by kubeadm): A has only per-machine names, B adds the endpoint name. SAN handling inside a cluster is in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> (section 9.2) and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>.</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/04-san-endpoint.mjs</code></pre>
<div class="out">openssl THẬT (chứng chỉ giả lập để minh hoạ, không phải do kubeadm sinh)

# A-khong-endpoint.crt — các SAN:
    DNS:cp1, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1, IP Address:10.0.0.11
  kiểm tên cp.labflow.lab  → KHÔNG KHỚP  (error 62 at 0 depth lookup: hostname mismatch)
  kiểm tên cp1             → KHỚP  (A-khong-endpoint.crt: OK)

# B-co-endpoint.crt — các SAN:
    DNS:cp1, DNS:cp.labflow.lab, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1, IP Address:10.0.0.11, IP Address:10.0.0.10
  kiểm tên cp.labflow.lab  → KHỚP  (B-co-endpoint.crt: OK)
  kiểm tên cp1             → KHỚP  (B-co-endpoint.crt: OK)</div>
<p>Reading the output: certificate A is valid for the name <code>cp1</code> but fails with <code>hostname mismatch</code> for the endpoint name — the very error you get if you forget the endpoint in <code>certSANs</code>. Certificate B matches both. (You read a real cluster certificate with <code>openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code> — printed in section 7.)</p>
<h3>4. A load balancer in front of several apiservers</h3>
<p>The kubeadm page describes the kind you need: a <strong>TCP-forwarding load balancer</strong> (it does not decrypt TLS — the apiserver still presents the certificate), spreading requests across every healthy control plane and <strong>checking health with a TCP connection</strong> to the apiserver port (default 6443). Its address must always match <code>controlPlaneEndpoint</code>; in cloud environments the page recommends a DNS name rather than a bare IP. The first test per the page: add cp1 to the load balancer, then run <code>nc -zv -w 2 &lt;LB-IP&gt; 6443</code>. <em>Connection refused</em> is expected (the apiserver is not up yet); a <em>timeout</em> means the load balancer cannot reach the control plane — fix the network before init.</p>
<p>The HAProxy configuration below is adapted from the example in the kubeadm repo (<a href="https://github.com/kubernetes/kubeadm/blob/main/docs/ha-considerations.md" target="_blank" rel="noopener">ha-considerations.md</a>); it health-checks with <code>GET /healthz</code> rather than just an open port, so an apiserver that is alive but whose local etcd is sick is taken out of rotation (the apiserver's <code>/healthz</code> includes an etcd check — you confirm it in section 7).</p>
<pre><code class="language-text"># /etc/haproxy/haproxy.cfg — adapted from the example in the kubernetes/kubeadm repo (docs/ha-considerations.md). Not run in the lesson.
global
    log stdout format raw local0
    daemon

defaults
    mode                    tcp
    log                     global
    option                  tcplog
    timeout connect         5s
    timeout client          35s
    timeout server          35s
    timeout check           10s

frontend apiserver
    bind *:6443
    mode tcp
    default_backend apiserverbackend

backend apiserverbackend
    mode tcp
    balance roundrobin
    option httpchk
    http-check connect ssl
    http-check send meth GET uri /healthz
    http-check expect status 200
    server cp1 10.0.0.11:6443 check verify none
    server cp2 10.0.0.12:6443 check verify none
    server cp3 10.0.0.13:6443 check verify none</code></pre>
<p>(This configuration is not run in this lesson — the authoring machine has no HAProxy. The balancing + health-check idea ran for real in the demo right below.)</p>
<p>The demo below is <strong>real on 127.0.0.1</strong> but a toy: a TCP load balancer written with <code>node:net</code> (TCP check every 100 ms, round-robin) in front of three "fake apiservers" built with <code>node:http</code>. It keeps the "forward TCP to healthy control planes" idea and skips TLS, authentication, virtual IPs, and the fact that the load balancer itself needs redundancy. The numbers are one run on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ in ordering, since round-robin may start at a different node.</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/03-lb-that.mjs</code></pre>
<div class="out">THẬT trên 127.0.0.1 (máy soạn) nhưng là LB TCP tự viết + 3 server http giả, không phải kube-apiserver/HAProxy.
1) cả ba control plane sống — 9 yêu cầu qua LB (cổng 21000):
   cp1×3  cp2×3  cp3×3
2) cp2 tắt — LB đã thôi chuyển tới cp2 (9 yêu cầu):
   cp3×5  cp1×4
   cùng lúc, client trỏ THẲNG cp2 (cổng 21002, không qua LB): LỖI(ECONNREFUSED)
3) cp1 cũng tắt — chỉ còn cp3 (6 yêu cầu):
   cp3×6
4) cả ba tắt — (3 yêu cầu):
   LỖI(ECONNRESET)×3</div>
<p>Three takeaways: (1) with cp2 stopped, a client going through the load balancer <em>sees no error</em> — it just talks to cp1 and cp3; (2) a client pointed <em>directly</em> at cp2 gets <code>ECONNREFUSED</code> — that is a cluster without a shared endpoint; (3) with all three down the load balancer cannot help (step 4): it only forwards, it does not create control planes.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Client calls cp.labflow.lab:6443</span><span class="lz-d">DNS returns the load balancer's address (or its virtual IP)</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The LB picks a healthy control plane</span><span class="lz-d">healthy = a TCP connection (or <code>/healthz</code>) to port 6443 succeeds</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">TCP is forwarded untouched</span><span class="lz-d">TLS ends at the apiserver, so the certificate must carry the endpoint name</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The apiserver reads/writes etcd</span><span class="lz-d">stacked: the local etcd on the same machine · external: one of three etcd endpoints</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">A machine fails, the LB drops it</span><span class="lz-d">after a few failed checks; clients change nothing</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A load balancer with only ONE machine.</strong> You just moved the single point of failure from cp1 to the load balancer: if it dies nobody can reach <code>cp.labflow.lab</code> even with three healthy control planes. The <a href="https://github.com/kubernetes/kubeadm/blob/main/docs/ha-considerations.md" target="_blank" rel="noopener">ha-considerations</a> page describes the usual answer: several machines running the load balancer share one <strong>virtual IP</strong> (keepalived + HAProxy, or kube-vip; the machines must be in the same subnet), and in a cloud you use the provider's own load balancer.</p></div>
<h3>5. Two etcd models: stacked and external</h3>
<p>Both models have three apiservers behind a load balancer; they differ in <strong>where etcd lives</strong>. According to <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/ha-topology/" target="_blank" rel="noopener">Options for Highly Available Topology</a>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stacked — etcd stacked on the control plane</div><div class="lz-nsub">Each control plane node runs the apiserver, scheduler, controller-manager <em>and</em> a local etcd member; a node's apiserver talks to that same node's etcd. Simpler, fewer machines; it is kubeadm's <strong>default</strong> (<code>init</code> and <code>join --control-plane</code> create the etcd member automatically). The risk is "failed coupling": one dead node loses both a control plane and an etcd member; the page advises at least three nodes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">External — etcd on its own machines</div><div class="lz-nsub">etcd runs on separate hosts; every control plane's apiserver talks to each etcd member over https addresses. Losing a control plane or an etcd member hurts redundancy less, but you need <strong>twice the machines</strong>: at least three control planes + three etcd.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What they share</div><div class="lz-nsub">Both need an odd member count for quorum, both need etcd backups (chapter 4), and both need a load balancer in front of the apiservers.</div></div></div>
</div>
<p>The exhaustive check below does not replace the docs; it lets you <em>see</em> what the page says. For each layout, the program walks <strong>every</strong> set of machines that could be dead (6 machines ⇒ 64 sets) and asks: is at least one apiserver alive and does etcd still have quorum? This is a <strong>computational simulation</strong> (quorum = ⌊n/2⌋+1 per etcd.io/docs/v3.5/faq; the load balancer is assumed never to fail; no real etcd or apiserver):</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/02-topology.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes/etcd thật) — quorum etcd = floor(n/2)+1 (etcd.io/docs/v3.5/faq/); cụm sống khi ≥ 1 apiserver sống và etcd còn quorum; load balancer coi là không hỏng.

Số tập máy chết (k máy) mà cụm VẪN phục vụ được / tổng số tập:
- stacked 1 cp (1 máy):
    chết 0: 1/1  chết 1: 0/1
- stacked 2 cp (2 máy):
    chết 0: 1/1  chết 1: 0/2  chết 2: 0/1
- stacked 3 cp (3 máy):
    chết 0: 1/1  chết 1: 3/3  chết 2: 0/3  chết 3: 0/1
- stacked 5 cp (5 máy):
    chết 0: 1/1  chết 1: 5/5  chết 2: 10/10  chết 3: 0/10  chết 4: 0/5  chết 5: 0/1
- external 3 cp + 3 etcd (6 máy):
    chết 0: 1/1  chết 1: 6/6  chết 2: 12/15  chết 3: 9/20  chết 4: 0/15  chết 5: 0/6  chết 6: 0/1

Xác suất cụm KHÔNG phục vụ được trong một khoảng thời gian, GIẢ ĐỊNH mỗi máy hỏng độc lập với p = 0.01 (giả định để tính, không phải số đo):
  stacked 1 cp                1 máy  1.000e-2
  stacked 2 cp                2 máy  1.990e-2
  stacked 3 cp                3 máy  2.980e-4
  stacked 5 cp                5 máy  9.851e-6
  external 3 cp + 3 etcd      6 máy  2.990e-4

Trường hợp hai máy chết (ví dụ cùng một giá đỡ hoặc cùng một đợt cập nhật), stacked 3 cp so với external 3+3:
  stacked 3 cp: 3/3 cặp làm cụm tê liệt — cp1+cp2, cp1+cp3, cp2+cp3
  external 3 cp + 3 etcd: 3/15 cặp làm cụm tê liệt — etcd1+etcd2, etcd1+etcd3, etcd2+etcd3

Cặp bẫy "2 control plane cho chắc":
  stacked 2 cp: chết 1 máy → 0/2 tập còn sống (quorum của 2 thành viên là 2)</div>
<p>How to read it: the line <code>chết 2: 0/3</code> under "stacked 3 cp" means <em>of the 3 ways two machines can be dead together, all 3 take the cluster down</em> (the label "chết" is the program's Vietnamese word for "dead"). Four things worth remembering — and you can redo the calculation by editing <code>p</code> in the file:</p>
<ul>
<li><strong>Two control planes are worse than one</strong> (outage probability 1.990e-2 versus 1.000e-2): the quorum of 2 members is 2, so losing <em>any</em> machine breaks it, and you have more machines to lose. "Two to be safe" is a common misconception.</li>
<li><strong>Three stacked tolerate losing 1; five stacked tolerate losing 2</strong> (the <code>chết 2: 10/10</code> line) — and the outage probability falls by about 30 times versus three machines, <em>assuming machines fail independently</em> (an assumption for calculation, not a measurement).</li>
<li><strong>External 3+3 is the same order as stacked 3</strong> (2.990e-4 versus 2.980e-4): you pay twice the machines while "raw" availability barely changes, because the number of machines that can fail also doubles. Do not buy external just for "more nines".</li>
<li><strong>What external buys is isolation</strong>: two machines dead at once takes down 3/3 pairs in stacked but only 3/15 pairs in external (and only when both are etcd machines). etcd gets its own disk, upgrading or restarting an apiserver never touches etcd, another team can own etcd — that is the real reason.</li>
</ul>
<table><thead><tr><th>Criterion</th><th>Stacked (kubeadm default)</th><th>External</th></tr></thead><tbody>
<tr><td>Minimum machines (per the HA page)</td><td>3 (control plane + etcd together)</td><td>3 control planes + 3 etcd = 6</td></tr>
<tr><td>Building it</td><td><code>kubeadm init</code> then <code>join --control-plane</code>; etcd is added automatically</td><td>Build the etcd cluster first (kubeadm + kubelet as service manager on the etcd hosts), copy the etcd CA and the client certificate pair to the first control plane, then init with <code>etcd.external</code></td></tr>
<tr><td>Certificates to move</td><td>Cluster CA, sa.key/sa.pub, front-proxy CA, etcd CA (with the etcd CA key)</td><td>Same, except for etcd only <code>ca.crt</code> + <code>apiserver-etcd-client.crt/.key</code> (the etcd CA key is not copied)</td></tr>
<tr><td>Disk and load</td><td>etcd, apiserver, scheduler, controller-manager compete for CPU/disk on one machine</td><td>etcd gets its own machine/disk; control planes are lighter</td></tr>
<tr><td>Upgrades</td><td><code>kubeadm upgrade</code> walks through each control plane, etcd comes along</td><td>the etcd cluster has its own lifecycle — its own procedure, its own owner</td></tr>
<tr><td>Weakness</td><td>failed coupling: one dead machine = both roles lost</td><td>twice the infrastructure, extra PKI and extra things to monitor</td></tr>
</tbody></table>
<p>The external-model config — line by line: <code>etcd.external.endpoints</code> are three https addresses (odd, ≥ 3); <code>caFile</code>, <code>certFile</code>, <code>keyFile</code> are the client certificate pair the apiserver uses to talk to etcd (the three files named on the etcd page: <code>ca.crt</code>, <code>apiserver-etcd-client.crt</code>, <code>apiserver-etcd-client.key</code>). Build order: etcd first, init second.</p>
<pre><code class="language-yaml"># LabFlow HA cluster, external etcd — lesson 2.5. The three etcd machines are built BEFORE init.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
etcd:
  external:
    endpoints:
      - https://10.0.0.21:2379
      - https://10.0.0.22:2379
      - https://10.0.0.23:2379
    caFile: /etc/kubernetes/pki/etcd/ca.crt
    certFile: /etc/kubernetes/pki/apiserver-etcd-client.crt
    keyFile: /etc/kubernetes/pki/apiserver-etcd-client.key
apiServer:
  certSANs:
    - cp.labflow.lab
    - 10.0.0.10</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the 3 etcd machines</span><span class="lz-d">kubeadm + kubelet as service manager; create the etcd CA and per-member certificates (the page "Set up a highly available etcd cluster")</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Copy 3 files to cp1</span><span class="lz-d"><code>etcd/ca.crt</code>, <code>apiserver-etcd-client.crt</code>, <code>apiserver-etcd-client.key</code> into <code>/etc/kubernetes/pki</code></span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">init with <code>etcd.external</code></span><span class="lz-d"><code>kubeadm init --config ha-external.yaml --upload-certs</code></span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">join cp2, cp3</span><span class="lz-d">same <code>--control-plane --certificate-key</code> command as stacked, one machine at a time</span></div>
</div>
<p>Sources for the steps: <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">Creating Highly Available Clusters with kubeadm</a> and <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/setup-ha-etcd-with-kubeadm/" target="_blank" rel="noopener">Set up a highly available etcd cluster with kubeadm</a>. The authoring machine has no etcd or kubeadm, so both command sequences are printed, not run.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — An even etcd count, or "2 control planes to be safe".</strong> 4 members need 3 alive for quorum — it still tolerates only 1 loss, like 3, at the price of an extra machine (see the table above: stacked 2 cp is <code>0/2</code> when 1 dies). The HA page also says an odd count helps leader selection when a machine or zone fails. To tolerate more, go from 3 to 5.</p></div>
<h3>6. Adding a control plane with <code>--control-plane</code>: what kubeadm does, and where people trip</h3>
<p>A worker needs only a token and the CA hash (lesson 2.2). A new control plane needs one more thing: it must hold the cluster's <strong>shared keys</strong>. Two ways per the HA page: (a) upload them to the cluster at init with <code>--upload-certs</code>, and the new machine downloads them with <code>--certificate-key</code>; (b) copy them by hand with <code>scp</code>.</p>
<table><thead><tr><th>Shared by every control plane (must be copied/downloaded)</th><th>Per machine (kubeadm generates at join)</th></tr></thead><tbody>
<tr><td><code>ca.crt</code>, <code>ca.key</code> — the cluster CA</td><td>the apiserver certificate (SANs include that machine's IP/name)</td></tr>
<tr><td><code>sa.key</code>, <code>sa.pub</code> — the key pair that signs ServiceAccount tokens</td><td>the kubelet client certificate, the scheduler and controller-manager kubeconfigs</td></tr>
<tr><td><code>front-proxy-ca.crt</code>, <code>front-proxy-ca.key</code></td><td>etcd server/peer certificates (for stacked)</td></tr>
<tr><td><code>etcd/ca.crt</code> (+ <code>etcd/ca.key</code> if stacked)</td><td>that machine's static pod manifests</td></tr>
</tbody></table>
<p>The left column is the list of files the HA page tells you to copy by hand (and warns: <em>copy only those</em>; copying the per-machine certificates by mistake can make the join fail for lack of SANs). The right column follows "kubeadm will take care of generating the rest of the certificates with the required SANs".</p>
<pre><code class="language-bash"># on cp1: init and upload the shared certificates (Secret kubeadm-certs, expires by itself after 2 hours)
sudo kubeadm init --config ha-stacked.yaml --upload-certs

# new machine (cp2, cp3) — the join line printed by init carries two extra parts
sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; &#92;
  --discovery-token-ca-cert-hash sha256:&lt;hash&gt; &#92;
  --control-plane --certificate-key &lt;64-hex-char-key&gt;

# after 2 hours: re-upload the certificates (run on an existing control plane) and make a new token
sudo kubeadm init phase upload-certs --upload-certs
sudo kubeadm token create --print-join-command</code></pre>
<p>When you run <code>kubeadm join … --control-plane</code>, per the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">kubeadm join</a> page the command goes through these phases (numbered so you can follow the log on the new machine):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">preflight</div><div class="lz-nsub">checks the machine (as in lesson 2.1)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-prepare/download-certs</div><div class="lz-nsub">downloads the shared certificates from the <code>kubeadm-certs</code> Secret and decrypts them with <code>--certificate-key</code></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-prepare/certs · kubeconfig · control-plane</div><div class="lz-nsub">generates per-machine certificates (right SANs), kubeconfigs, and the three static pod manifests for apiserver, controller-manager, scheduler</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet-start</div><div class="lz-nsub">writes the kubelet settings, obtains its certificate, (re)starts the kubelet</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-join/etcd</div><div class="lz-nsub">for stacked: adds a new etcd member to the running etcd cluster</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">kubelet-wait-bootstrap</div><div class="lz-nsub">waits for the kubelet to finish bootstrapping itself</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-join/mark-control-plane</div><div class="lz-nsub">marks the node as a control plane (label and taint)</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">wait-control-plane</div><div class="lz-nsub">waits for the control plane components to run</div></div></div>
</div>
<p>The phase is named <code>control-plane-join/etcd</code> (in the same <code>control-plane-join</code> group as <code>mark-control-plane</code>); no phase is called "etcd-join". The list and its order change between kubeadm versions, so <strong>do not trust the table above blindly — check on your own machine</strong>: run <code>kubeadm join phase --help</code> to see the phases of the installed version, and <code>kubeadm join phase control-plane-join --help</code> for the sub-phases.</p>
<p>Three operating rules taken straight from the HA page: (1) <strong>join control planes one at a time</strong>, and only after the previous one has finished; (2) the <code>kubeadm-certs</code> Secret and its decryption key <strong>expire after two hours</strong> — after that, run <code>kubeadm init phase upload-certs --upload-certs</code> again (it prints a new key); (3) because nodes are initialized in sequence, the CoreDNS Pods tend to all land on the first control plane — after at least one new node has joined, run <code>kubectl -n kube-system rollout restart deployment coredns</code> to spread them. And one easily forgotten constraint: <code>kubeadm init</code> <strong>does not allow mixing</strong> <code>--config</code> with <code>--certificate-key</code>; if you use a config file, put <code>certificateKey</code> in the file.</p>
<p>The simulation below reads <code>ke-hoach-join.yaml</code> (seven scenarios) and says whether the join command would work. It keeps exactly three rules: <code>--control-plane</code> creates a new control plane; the Secret + key expire after 2 hours; the default token lives 24 hours — and skips networking, preflight, disk, versions. <strong>It is not kubeadm output.</strong></p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/05-join-plan.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm) — quy tắc theo trang kubeadm "Creating Highly Available Clusters" và "kubeadm join".
Giả định tệp ke-hoach-join.yaml: Secret kubeadm-certs sống 2h, token sống 24h, endpoint cp.labflow.lab:6443.

Các phase của "kubeadm join" khi có --control-plane (theo trang kubeadm join):
  preflight
  control-plane-prepare/download-certs
  control-plane-prepare/certs
  control-plane-prepare/kubeconfig
  control-plane-prepare/control-plane
  kubelet-start
  control-plane-join/etcd
  kubelet-wait-bootstrap
  control-plane-join/mark-control-plane
  wait-control-plane

Khi KHÔNG có --control-plane, các phase control-plane-prepare/* và control-plane-join/* (gồm control-plane-join/etcd) bị bỏ — chỉ còn (theo mô hình của bài, rút gọn): preflight → kubelet-start → kubelet-wait-bootstrap
Danh sách và thứ tự phase thay đổi theo phiên bản kubeadm — đối chiếu trên máy của bạn bằng: kubeadm join phase --help

- cp2 vào sau 40 phút, đủ cờ: chạy được
- cp3 vào sau 3 giờ, vẫn dùng khoá cũ: CẦN SỬA
    · đã 3h &gt; 2h: Secret kubeadm-certs và khoá giải mã đã hết hạn ⇒ chạy lại "kubeadm init phase upload-certs --upload-certs" trên một control plane
- cp3 vào sau 3 giờ, đã upload-certs lại: chạy được
- quên --control-plane (máy thành worker): CẦN SỬA
    · thiếu --control-plane ⇒ máy này sẽ trở thành WORKER, không phải control plane
- join thẳng vào cp1 thay vì endpoint: CẦN SỬA
    · đích join 10.0.0.11:6443 không phải endpoint cp.labflow.lab:6443 ⇒ lệnh join phụ thuộc cp1 còn sống; trang HA dùng địa chỉ của load balancer trong lệnh join
- control plane thiếu --certificate-key: CẦN SỬA
    · thiếu --certificate-key (và chưa chép tay chứng chỉ) ⇒ không có CA/khoá chung để dựng control plane
- token đã quá 24 giờ: CẦN SỬA
    · token đã quá 24h ⇒ "kubeadm token create --print-join-command"</div>
<p>The line to notice: forgetting <code>--control-plane</code> does not raise an error — the machine joins smoothly <em>as a worker</em> and you think you now have a second control plane. The only check is to look again: <code>kubectl get nodes</code> must show the <code>control-plane</code> role for that machine, and <code>kubectl -n kube-system get pods</code> must show <code>etcd-</code> and <code>kube-apiserver-</code> pods named after it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Pasting the <code>kubeadm join</code> line and the <code>certificateKey</code> into chat, tickets or Git.</strong> The HA page says it directly: the certificate key "gives access to cluster sensitive data, keep it secret". Anyone holding the decryption key who can read the <code>kubeadm-certs</code> Secret within those two hours can obtain the cluster CA key — and from there sign certificates for any identity. The Secret deletes itself after two hours, but do not leak it during that window, and never put it in a file that lives in Git (rule R5 of the linter in section 3 catches exactly this: <code>ha-hong.yaml</code>).</p></div>
<h3>7. Step by step on your own VMs</h3>
<p>You need: the VMs from lesson 0.1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">cka-0-1-lab</a>) — reuse <code>cp1</code>, reset <code>w1</code> and <code>w2</code> to a clean state and turn them into <code>cp2</code> and <code>cp3</code>; add one small machine <code>lb</code> to run the load balancer. A control plane needs 2 CPUs and at least 2 GB of RAM per the <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">Installing kubeadm</a> page; if your machine has the RAM, recreate w1/w2 with 3 GB for comfort. Every block below is <strong>a command for you to type</strong>, with no invented output.</p>
<p><strong>Step A — the load balancer and the endpoint name.</strong></p>
<pre><code class="language-bash"># from your host (Multipass): create a small lb machine
multipass launch 24.04 --name lb --cpus 1 --memory 1G --disk 5G
multipass list                       # note the IPs of lb, cp1, w1, w2
multipass shell lb
# inside the lb machine:
sudo apt-get update &amp;&amp; sudo apt-get install -y haproxy
# paste the lesson's haproxy.cfg (replace 10.0.0.11-13 with the real IPs of cp1, w1, w2) into /etc/haproxy/haproxy.cfg
sudo systemctl restart haproxy &amp;&amp; systemctl status haproxy --no-pager

# on EVERY machine (cp1, w1, w2, lb): point the endpoint name at lb
# Multipass machines rebuild /etc/hosts from a template at every boot, so add the line to the template too
echo "&lt;lb-IP&gt; cp.labflow.lab" | sudo tee -a /etc/hosts /etc/cloud/templates/hosts.debian.tmpl
# first test per the kubeadm page (cp1 runs no apiserver yet: HAProxy still accepts the TCP connection then closes it, so nc reports succeeded)
nc -zv -w 2 cp.labflow.lab 6443</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>systemctl status haproxy</code> reports <code>active (running)</code>; <code>nc -zv</code> reports <em>succeeded</em>/<em>open</em> (HAProxy is bound to <code>*:6443</code>, so it still accepts the TCP connection, then closes it because no apiserver sits behind it yet). Three different results: <em>succeeded</em> = HAProxy is listening; <em>Connection refused</em> = nothing listens on that port (HAProxy not running, or wrong port); <em>timeout</em> = wrong IP or a firewall drop. <strong>Done when:</strong> you see <em>succeeded</em> and can explain why <em>refused</em> and <em>timeout</em> are different faults.</p></div>
<p><strong>Step B — clean the machines, init cp1 with the HA file.</strong> Use <code>kubeadm reset</code> as in lesson 2.2 on cp1, w1, w2 (follow the reminders at the end of reset about CNI and iptables). Edit <code>advertiseAddress</code> in <code>ha-stacked.yaml</code> to cp1's real IP, and add the real IPs to <code>certSANs</code>.</p>
<pre><code class="language-yaml"># LabFlow HA cluster, stacked etcd — lesson 2.5. cp1 runs init with this file.
# Never put a real certificateKey in this file: it lives in Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
etcd:
  local:
    dataDir: /var/lib/etcd
apiServer:
  certSANs:
    - cp.labflow.lab
    - 10.0.0.10
    - 10.0.0.11
    - 10.0.0.12
    - 10.0.0.13
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd</code></pre>
<pre><code class="language-bash"># on cp1
kubeadm config validate --config ha-stacked.yaml &amp;&amp; echo "config is valid"
sudo kubeadm init --config ha-stacked.yaml --upload-certs | tee init.log
mkdir -p $HOME/.kube &amp;&amp; sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config &amp;&amp; sudo chown $(id -u):$(id -g) $HOME/.kube/config
# install the CNI exactly as in lesson 2.3 (podSubnet 10.244.0.0/16), then:
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>init.log</code> ends with two groups of join commands: one with <code>--control-plane --certificate-key …</code> (for control planes) and one without (for workers); it also warns that the key expires after two hours. <code>kubectl get nodes</code> shows <code>cp1</code> with the <code>control-plane</code> role (Ready once the CNI runs). <strong>Done when:</strong> you can find the join line with <code>--certificate-key</code> in <code>init.log</code> and have copied it somewhere safe (not Git).</p></div>
<p><strong>Step C — add cp2 and then cp3, one machine at a time.</strong></p>
<pre><code class="language-bash"># on cp2 (wait until it is completely done before cp3). Paste the exact join line with --control-plane from init.log:
sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; &#92;
  --discovery-token-ca-cert-hash sha256:&lt;hash&gt; &#92;
  --control-plane --certificate-key &lt;key&gt;

# on cp1: watch
kubectl get nodes
kubectl -n kube-system get pods -o wide | grep -E 'etcd|kube-apiserver'

# after cp2 has joined: spread CoreDNS
kubectl -n kube-system rollout restart deployment coredns</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the <code>join</code> log runs through the phases in section 6 (including <code>control-plane-join/etcd</code>); afterwards <code>kubectl get nodes</code> lists <code>cp2</code> with the <code>control-plane</code> role, and the pod list gains <code>etcd-cp2</code> and <code>kube-apiserver-cp2</code> (names follow your hostnames) in <code>Running</code> state. Repeat for cp3 — at the end there are three <code>etcd-</code> pods and three <code>kube-apiserver-</code> pods. <strong>Done when:</strong> all three nodes have the <code>control-plane</code> role and all are <code>Ready</code>. If join fails with a certificate-related error after more than two hours, run <code>kubeadm init phase upload-certs --upload-certs</code> on cp1 (section 6).</p></div>
<p><strong>Step D — see the HA: three etcd members, the leaders, the endpoint name in certificates and kubeconfigs.</strong></p>
<pre><code class="language-bash"># the three etcd members (run inside cp1's etcd pod; certificate paths as in lesson 1.3)
kubectl -n kube-system exec etcd-cp1 -- etcdctl &#92;
  --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  member list -w table

# who currently holds the pen for the scheduler and controller-manager (filter to those two Leases)
kubectl -n kube-system get lease kube-scheduler kube-controller-manager
# the full list also shows the apiserver-&lt;hash&gt; Leases, one per apiserver
kubectl -n kube-system get lease

# which member is the leader, who is healthy (same --endpoints/--cacert/--cert/--key flags as above)
# etcdctl endpoint health --cluster -w table
# etcdctl endpoint status --cluster -w table     # IS LEADER column

# is the endpoint name in the apiserver certificate? which kubeconfig points where?
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName
sudo grep -H "server:" /etc/kubernetes/*.conf

# health of one apiserver (the path HAProxy checks); prints each check, including etcd
curl -sk "https://127.0.0.1:6443/healthz?verbose"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>member list</code> prints a three-row table with every status column <code>started</code>, one row per cp name; <code>get lease kube-scheduler kube-controller-manager</code> has exactly those two rows (the unfiltered <code>get lease</code> also lists the <code>apiserver-…</code> Leases, one per apiserver), whose HOLDER column names one control plane (one holder per row); the SAN list includes <code>cp.labflow.lab</code>; <code>grep</code> shows which of <code>admin.conf</code> and <code>kubelet.conf</code> (on your machine) point at <code>https://cp.labflow.lab:6443</code> — read it carefully for which file points at the endpoint and which at a local address, do not guess; <code>healthz?verbose</code> prints the list of checks, including one about etcd, ending with <code>healthz check passed</code>. <strong>Done when:</strong> you can answer three questions with evidence on screen — how many etcd members there are; which cp holds the scheduler lease; whether the endpoint is in the SAN list.</p></div>
<p><strong>Step E — break it: stop one, then two control planes.</strong> Run these from your host, with <code>kubectl</code> running on cp1.</p>
<pre><code class="language-bash">multipass stop cp2
kubectl get nodes                     # on cp1: try right away, then again after a minute
multipass stop cp3
kubectl get nodes                     # on cp1: does it work?
multipass start cp2 cp3
kubectl get nodes                     # wait until all three are Ready</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> right after stopping cp2: <code>kubectl get nodes</code> still answers (through the load balancer, the apiservers on cp1 and cp3 are alive); cp2 turns <code>NotReady</code> after a while. After you also stop cp3, etcd has one of three members — quorum is lost (lesson 1.3) — so <code>kubectl</code> hangs and then reports a timeout or an unresponsive etcd; <strong>this is the correct result, not an installation fault</strong>. Start the two machines again and the cluster recovers by itself. <strong>Done when:</strong> you can explain with the quorum rule why one machine down is fine and two machines down is paralysis.</p></div>
<h3>8. Five ways it breaks — and things that really happened</h3>
<table><thead><tr><th>Failure</th><th>Symptom</th><th>Prevention</th></tr></thead><tbody>
<tr><td>A single-machine load balancer dies</td><td><code>kubectl</code> and every kubelet lose connectivity at once, though all three control planes are healthy</td><td>A redundant LB with a virtual IP (keepalived/kube-vip) or the provider's LB; monitor the LB too</td></tr>
<tr><td>An even etcd member count or only 2 control planes</td><td>losing one machine loses quorum (see the exhaustive table)</td><td>always 3 or 5; verify with <code>member list</code></td></tr>
<tr><td>Forgetting <code>--control-plane</code>, or the key expiring after 2 hours</td><td>the machine joins as a worker; or join fails downloading certificates</td><td>re-read node roles and <code>etcd-</code> pods after every join; run <code>upload-certs</code> again</td></tr>
<tr><td>All three control planes receive the same bad change</td><td>HA does not help: the fault spreads to all three machines</td><td>change one control plane at a time, check in between (chapter 3); canary</td></tr>
<tr><td>Deleting data by mistake</td><td>the three etcd members replicate the delete immediately</td><td>HA is not a backup — scheduled etcd snapshots (chapter 4)</td></tr>
</tbody></table>
<p><strong>Real incidents (only as far as the sources allow).</strong> Two incidents listed on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af (Kubernetes Failure Stories)</a> show the limit of HA: <em>Reddit, "Pi-Day", 14 March 2023</em> — during an upgrade from 1.23 to 1.24 the label <code>node-role.kubernetes.io/master</code> was gone and a Calico configuration selected the wrong nodes; <em>Datadog, 8 March 2023</em> — a systemd patch affected routes managed by Cilium. Both were <em>simultaneous</em> changes, not one machine failing at random; three control planes do not protect against a fault in something all three receive. The practical lesson: HA defends against <em>independent</em> failures; for shared changes you defend by changing one machine at a time, checking in between, and keeping an off-cluster backup. Read each incident at its source; this lesson adds nothing the sources do not say.</p>
<p><strong>The attacker's corner.</strong> (1) <code>certificateKey</code> + read access to the <code>kubeadm-certs</code> Secret = the cluster CA key (section 6, trap). (2) The external model adds one more valuable thing to steal: the pair <code>apiserver-etcd-client.crt/.key</code>. Whoever holds it and can reach etcd's port 2379 reads every Secret <em>straight from the ledger</em> — because by default Secrets sit in etcd as <strong>plaintext</strong> (base64 is only encoding, not encryption), unless you enable an <code>EncryptionConfiguration</code> so etcd stores ciphertext; enabling it reduces this risk (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>), bypassing the apiserver's authorization and audit log. Defence: keep that key only on the control planes, file mode 600, firewall port 2379 to the control planes only, and never copy it to a personal machine (chapter 5 goes deeper on PKI).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Believing HA replaces backups.</strong> Three etcd copies are three copies of <em>the same ledger</em>: delete a namespace by mistake and all three forget it together. Recovery needs a snapshot taken earlier and stored outside the cluster — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> takes it, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> restores it.</p></div>
<div class="callout ok"><p><strong>"What if…?"</strong> What if DNS returns the three control planes' IPs directly (no load balancer)? DNS only hands out a list; it does not know which machine is alive, and whether a client tries another address when one is dead depends on the client. The endpoint name should point at something that <em>knows</em> health (a load balancer) — see also <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-4-anycast-geodns">Anycast, GeoDNS and load balancing with DNS</a>. What if you start from a single-control-plane cluster whose <code>controlPlaneEndpoint</code> already names a DNS record pointing at cp1? Repoint the record at the load balancer, then join more machines — that is why you set the name from day one.</p></div>
<h3>8.1 Replacing a failed control plane (or removing one)</h3>
<p>A common real-world job, and a common interview question: one of three control planes is gone for good (disk failure, VM deleted). The cluster keeps running because 2 of 3 etcd members remain, but etcd <strong>still remembers</strong> the dead machine as a member. Two cases, two ways to remove it:</p>
<table><thead><tr><th>Situation</th><th>How to remove it</th></tr></thead><tbody>
<tr><td>The machine is alive, you just want it out</td><td><code>kubeadm reset</code> on that machine — in a stacked cluster it <strong>removes its own etcd member</strong> (phase <code>remove-etcd-member</code>) — then <code>kubectl delete node &lt;name&gt;</code> from another control plane</td></tr>
<tr><td>The machine is dead, no command can run on it</td><td>From a surviving control plane: <code>etcdctl member list</code> to get the ID, then <code>etcdctl member remove &lt;ID&gt;</code>; then <code>kubectl delete node &lt;name&gt;</code></td></tr>
</tbody></table>
<p>Why remove it <em>before</em> joining the replacement? Because the "ghost" member is still counted. Three members with one dead and two alive is still a quorum (2 of 3 needed). If you join the replacement without removing the ghost, the cluster has <strong>four</strong> members and quorum becomes 3 of 4: only three machines are alive, a bare quorum, and losing one more machine ends it. Worse, if the etcd join step half-fails, you get one more never-started member that is also counted. The rule: <strong>remove the ghost → only then join the replacement</strong>. Note that if two of three are dead you have lost quorum and <code>member remove</code> will not work either — then take the snapshot-restore road (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</p>
<pre><code class="language-bash"># on a surviving control plane (e.g. cp1); commands for you to type — the lesson does not run them, no invented output
# 1) find the dead member's ID, and see which members are healthy / who leads
kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key member list -w table
# (add endpoint status --cluster -w table with the same flags to see the IS LEADER column)

# 2) remove the ghost member (replace &lt;ID&gt; with the ID in the first column of member list)
kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key member remove &lt;ID&gt;

# 3) delete the old node object
kubectl delete node cp3

# 4) make a fresh key + token, then join the replacement (same name or new) with exactly the command from section 6
sudo kubeadm init phase upload-certs --upload-certs
sudo kubeadm token create --print-join-command
# on the replacement: kubeadm join cp.labflow.lab:6443 --token … --discovery-token-ca-cert-hash … --control-plane --certificate-key …</code></pre>
<div class="callout ok"><p><strong>Done when</strong> (self-check on your VMs, after step E): <code>member list</code> shows only the members that are alive, <code>kubectl get nodes</code> has no ghost node, and after the replacement joins, <code>member list</code> again has three <code>started</code> rows.</p></div>
<h3>9. For cuongthai.com: how it is done today, and when this is worth it</h3>
<p>cuongthai.com is Cloudflare → nginx → Docker Compose on <strong>one</strong> 6 GB VPS. In this lesson's terms it is a "cluster" with <strong>one</strong> machine doing every role and no shared endpoint — the VPS dies, the site dies. That is accepted today and compensated differently: images are built on the home machine and kept in a registry so they can be rebuilt anywhere; the <code>deploy-nha.sh</code> script redeploys in a fixed order; secrets live in <code>.env</code> on the VPS; images and video live on R2. Recovery time is measured in "get a new machine and run the script", not seconds.</p>
<p>A back-of-the-envelope estimate (assumption: the minimums on the <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">Installing kubeadm</a> page — 2 GB RAM per machine, 2 CPUs for control planes; recompute it yourself): three control planes need at least 3 × 2 GB = 6 GB of RAM — <em>exactly the RAM of the whole VPS</em>, before Next.js, Express, PostgreSQL or Redis run. Remember that a build on the VPS was once killed by the OS (exit 137) for lack of RAM: stacking control planes onto that machine only trades one way to die for another. A <em>small equivalent mechanism</em> that suits cuongthai.com better: two machines behind one gate (nginx with two upstreams) for the stateless part, and PostgreSQL with a backup whose restore is rehearsed — the same "several copies behind one address + off-site backup" idea, at the application layer.</p>
<p>Remember too that HA does not catch configuration mistakes: on 18/08/2026 the backend image was built with the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine) — build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. Had there been three backend replicas, all three would have run the same bad image and died together. The same holds for a cluster: three control planes do not save you from a wrong configuration that reached all three (section 8). <strong>When it is worth it:</strong> when you owe a client an uptime commitment, when several teams share the cluster, when upgrades must not interrupt service; with one operator, one VPS and recovery measured in hours, Compose + backups + a script is reasonable. If a company needs a cluster without caring for the control plane, a managed service (EKS/GKE/AKS) runs the HA control plane — you still own upgrades, add-ons and quotas (see <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">0.3 — Global infrastructure: region, Availability Zone, edge location</a> for availability zones).</p>
<h3>10. How companies do it</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, enterprise customers, telecom internals — said qualitatively): usually three control planes spread across zones/racks, the load balancer being a device or service from the infrastructure team (or keepalived + HAProxy run by the operations team). The kubeadm config (with <code>controlPlaneEndpoint</code>) lives in Git (lesson 2.4), without a <code>certificateKey</code>.</li>
<li><strong>The etcd model is written into the design document</strong> and changing it is a project, not a small task; many teams pick stacked for mid-size clusters, external when a team already owns etcd or disk isolation is required.</li>
<li><strong>Scheduled upgrades</strong> (each minor release is patched for about a year): one control plane at a time, then workers, with a change request and a maintenance window (chapter 3). <strong>Automatic etcd backups off the cluster and rehearsed restores</strong> (chapter 4); <strong>alerts</strong> when quorum is lost, when an etcd member drops, when certificates near expiry on <em>each</em> control plane (chapter 5).</li>
<li><strong>Access:</strong> only a few people hold <code>cluster-admin</code> and SSH into control planes; there is a recorded break-glass path. The <code>certificateKey</code> is generated when needed, used at once, never stored.</li>
<li><strong>Runbook</strong> for "a control plane is not responding": check the LB and <code>/healthz</code>, check the etcd members, check the disk, then decide to repair or replace the machine (chapter 10).</li>
<li><strong>What does a DevOps intern meet in the first week of a project?</strong> Usually a <em>reading</em> task: find the cluster's control plane endpoint (<code>kubectl config view</code> or read the kubeconfig), count the nodes with the control-plane role, look at <code>member list</code>, and compare with the design document; or, following a runbook, stop one control plane on a staging cluster and confirm <code>kubectl</code> still works. Knowing "endpoint name → load balancer → three apiservers → etcd quorum" is enough to do that well.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs several control plane replicas and looks after etcd; you have no <code>/etc/kubernetes</code> and no <code>kubeadm join --control-plane</code>. The team still owns version upgrades, add-ons, quotas, scheduling, networking (EKS is covered in depth in the <code>aws-devops-pro</code> course, in preparation).</li>
</ul>
<h3>11. Exam-style tasks (practice — not real exam questions)</h3>
<p>Two self-written tasks in the CKA style: a short prompt, a suggested time, solved with commands. Try them <em>before</em> reading the solution. (The current CKA curriculum includes highly available control planes; this is hands-on practice, not exam guessing.)</p>
<div class="callout warn"><p><strong>Task A (suggested 8 minutes).</strong> The file <code>/root/de-nop.yaml</code> is a kubeadm configuration for an HA cluster but has mistakes. Fix it so that: (1) <code>controlPlaneEndpoint</code> is <code>cp.labflow.lab:6443</code>; (2) the external etcd has all three https endpoints <code>10.0.0.21–23</code>; (3) <code>podSubnet</code> and the three certificate fields stay unchanged; (4) you prove the file is valid.</p></div>
<pre><code class="language-bash">vim /root/de-nop.yaml
#   controlPlaneEndpoint: "cp.labflow.lab:6443"
#   etcd.external.endpoints: add - https://10.0.0.23:2379
kubeadm config validate --config /root/de-nop.yaml; echo "exit=$?"
grep -n "controlPlaneEndpoint" /root/de-nop.yaml
grep -c "https://10.0.0" /root/de-nop.yaml</code></pre>
<div class="callout ok"><p><strong>Marking:</strong> <code>validate</code> returns <code>exit=0</code>; the new <code>controlPlaneEndpoint</code> line is present; <code>grep -c</code> returns 3 (three etcd endpoints). Common mistakes: leaving the endpoint as cp1's IP, adding an <code>http://</code> endpoint, editing <code>podSubnet</code> by accident. The lesson's simulated grader (<code>06-cham-de.mjs</code>) applies five requirements to the wrong submission and to the model solution:</p></div>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/06-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm của bài; quy tắc kiểm do bài tự đặt theo đề luyện bên dưới.

# chay/cka-2-5-ha-control-plane/de-nop-sai.yaml
  TRƯỢT 1. controlPlaneEndpoint là cp.labflow.lab:6443
  TRƯỢT 2. endpoint không trùng địa chỉ cp1 (R2)
  TRƯỢT 3. etcd external có 3 endpoint https (R3a, R3b)
  ĐẠT  4. đủ caFile/certFile/keyFile (R3c)
  ĐẠT  5. podSubnet vẫn 10.244.0.0/16
  =&gt; 2/5 yêu cầu

# chay/cka-2-5-ha-control-plane/de-loi-giai.yaml
  ĐẠT  1. controlPlaneEndpoint là cp.labflow.lab:6443
  ĐẠT  2. endpoint không trùng địa chỉ cp1 (R2)
  ĐẠT  3. etcd external có 3 endpoint https (R3a, R3b)
  ĐẠT  4. đủ caFile/certFile/keyFile (R3c)
  ĐẠT  5. podSubnet vẫn 10.244.0.0/16
  =&gt; 5/5 yêu cầu</div>
<div class="callout warn"><p><strong>Task B (suggested 8 minutes).</strong> The HA cluster has been running since yesterday (more than two hours). Add the machine <code>cp3</code> as the third control plane. Use kubeadm commands only; do not copy certificates by hand.</p></div>
<pre><code class="language-bash"># on a running control plane (cp1)
sudo kubeadm init phase upload-certs --upload-certs        # prints a NEW certificate key
sudo kubeadm token create --print-join-command             # new token + hash

# on cp3: combine the two results
sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; &#92;
  --discovery-token-ca-cert-hash sha256:&lt;hash&gt; &#92;
  --control-plane --certificate-key &lt;new-key&gt;

# check on cp1
kubectl get nodes
kubectl -n kube-system get pods | grep cp3</code></pre>
<div class="callout ok"><p><strong>Marking:</strong> <code>cp3</code> has the <code>control-plane</code> role and is <code>Ready</code>; the pods <code>etcd-cp3</code> and <code>kube-apiserver-cp3</code> exist. Common mistakes: reusing the old key (expired), dropping <code>--control-plane</code> (the machine becomes a worker — the section 6 simulation calls out exactly this), joining straight to cp1's IP instead of the endpoint.</p></div>
<h3>12. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "With three control planes, which one do clients talk to? Why set <code>--control-plane-endpoint</code>?"</strong></p>
<ul>
<li><strong>Model answer:</strong> clients talk to one <em>shared address</em> — usually a DNS name pointing at a TCP load balancer in front of the three kube-apiservers; the load balancer checks health and forwards to a live one. <code>--control-plane-endpoint</code> tells kubeadm that address, so kubeconfigs and kubelets learn the shared address rather than one machine's IP; the name must also be in the apiserver certificate's SANs.</li>
<li><strong>Follow-up: "Why from init time?"</strong> — kubeadm does not support upgrading a single-control-plane cluster built without an endpoint to HA; every client already embeds the old address.</li>
<li><strong>Common mistake:</strong> answering "clients talk to the first control plane", or confusing the endpoint with <code>--apiserver-advertise-address</code>.</li>
</ul>
<p><strong>Question 2 (fresher) — "In a 3-control-plane cluster with stacked etcd, two nodes die. What happens?"</strong></p>
<ul>
<li><strong>Model answer:</strong> etcd has 1 of 3 members, below quorum (2), so it cannot elect a leader or accept writes; the remaining kube-apiserver is alive but cannot serve writes, and <code>kubectl</code> hangs or times out. Pods already running on workers usually keep running. Starting one machine again restores quorum and the cluster recovers.</li>
<li><strong>Follow-up: "And with 5 nodes?"</strong> — it tolerates losing 2 (quorum 3).</li>
<li><strong>Common mistake:</strong> saying "one apiserver is left so it works as usual" — forgetting the apiserver needs etcd.</li>
</ul>
<p><strong>Question 3 (1–2 years) — "Stacked or external etcd? What would you pick for a customer's cluster?"</strong></p>
<ul>
<li><strong>Model answer:</strong> stacked by default: fewer machines, kubeadm manages etcd, enough for most clusters; three nodes minimum. Pick external when etcd must be isolated (its own disk, its own team, apiserver restarts must not touch etcd) and you accept twice the machines plus the PKI to move (the etcd CA and the client certificate pair). Note external does <em>not</em> raise "raw" availability much — what it brings is isolation.</li>
<li><strong>Follow-up: "Can you change after choosing?"</strong> — it is a risky migration project (snapshots, a recovery plan), not a small task; decide at design time.</li>
<li><strong>Common mistake:</strong> saying "external is always better because there are more machines".</li>
</ul>
<p><strong>Question 4 (3+ years) — "Design the control plane for a bank cluster across two data centres — what do you worry about?"</strong></p>
<ul>
<li><strong>Model answer:</strong> an odd etcd member count, spread across three failure domains (with two data centres, losing the side that holds the majority loses quorum — so you need a third domain or a witness); network latency between members affects write speed; a redundant load balancer; etcd backups off-site with rehearsed restores; upgrading one control plane at a time with checks in between; alerts on quorum and certificates; controlled access to etcd keys and certificates.</li>
<li><strong>Follow-up: "Two data centres, three members: how do you place them?"</strong> — with a 1/2 split, losing the side with two members loses quorum; so the design must accept that or add a third domain.</li>
<li><strong>Common mistake:</strong> answering with a list of tools and never mentioning quorum, failure domains and recovery.</li>
</ul>
<h3>13. Related knowledge — where to go next</h3>
<ul>
<li><strong>Lesson 2.6 (chapter 2 lab)</strong>: rebuild the HA cluster from the files in Git and submit the project milestone — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">2.6</a>.</li>
<li><strong>Chapter 3</strong> — HA changes how you upgrade: the kube-apiservers in an HA cluster may differ by at most one minor version, and you upgrade one control plane at a time (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</li>
<li><strong>Chapter 4</strong> — etcd snapshots and restore, rehearsals (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</li>
<li><strong>Chapter 5</strong> — each control plane has its own certificates; renewal must be done on each machine (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
<li><strong>Lesson 10.3</strong> — debugging when a control plane is broken: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li><strong>Other courses</strong>: Raft and leader election in depth in <a href="/courses/distributed-systems">distributed-systems</a> (in preparation); building five machines from code in <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (in preparation); alerts and metrics in <a href="/courses/observability-monitoring">observability-monitoring</a>; incident handling in <a href="/courses/incident-response">incident-response</a> (in preparation).</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your machine: run <code>node chay/cka-2-5-ha-control-plane/01-kiem-cau-hinh-ha.mjs</code>; open <code>ha-hong.yaml</code> and fix each mistake the linter reports until the file has none; run it again and note the remaining "points to fix" count.</li>
<li>Run <code>02-topology.mjs</code>, change <code>p</code> to <code>0.05</code> and add the case <code>['stacked', 7]</code> to <code>cases</code>; record the outage probability for 3, 5, 7 machines and note: is going from 5 to 7 still worth it?</li>
<li>On your three VMs: follow the sequence in section 7 (steps A–E). Capture (or paste) the output of <code>member list</code> and <code>get lease</code>.</li>
<li>Optional: run <code>05-join-plan.mjs</code>, add two scenarios of your own to <code>ke-hoach-join.yaml</code> and see what the simulation says.</li>
</ol><p><strong>Done when:</strong> <code>01-…</code> reports 0 points to fix for the file you repaired; you can explain with numbers from the output of <code>02-…</code> why stacked 2 cp is worse than 1 cp; and on your cluster <code>kubectl get nodes</code> shows three Ready control-plane nodes, <code>member list</code> has three rows, and <code>kubectl</code> still works with one control plane stopped.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">High availability — HA</span><span class="v">The cluster keeps serving when part of the machines fail; here: several control planes + etcd with quorum + a shared endpoint.</span></div>
  <div class="kv"><span class="k">Control plane endpoint</span><span class="v">The IP or DNS name (with port) every client uses; in HA it is the load balancer's address.</span></div>
  <div class="kv"><span class="k">Load balancer</span><span class="v">A machine/service that spreads connections over healthy apiservers; in front of apiservers, the TCP-forwarding kind is used.</span></div>
  <div class="kv"><span class="k">Stacked etcd</span><span class="v">Each control plane node also runs an etcd member; kubeadm's default.</span></div>
  <div class="kv"><span class="k">External etcd</span><span class="v">etcd runs on its own machines; control planes connect via https endpoints and a client certificate pair.</span></div>
  <div class="kv"><span class="k">Quorum</span><span class="v">The number of etcd members that must be alive to write: ⌊n/2⌋+1 — 3 members need 2, 5 need 3.</span></div>
  <div class="kv"><span class="k">certificate key</span><span class="v">A hex string (a 32-byte AES key) that decrypts the shared certificates uploaded by <code>--upload-certs</code>; expires after 2 hours; must stay secret.</span></div>
  <div class="kv"><span class="k">Failed coupling</span><span class="v">The stacked risk: one dead machine loses both the control plane role and an etcd member role.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A lone control plane is a single point of failure: when it dies the cluster can change nothing; three control planes + etcd with quorum + a shared endpoint is kubeadm's way.</li>
<li><code>--control-plane-endpoint</code> (<code>controlPlaneEndpoint</code>) must be set at the very first init, should be a DNS name, and that name must be in the apiserver certificate's SANs; kubeadm does not support upgrading a cluster built without it to HA.</li>
<li>The load balancer forwards TCP and health-checks (port 6443 or <code>/healthz</code>) to healthy apiservers; it needs redundancy itself (a virtual IP or the cloud's LB).</li>
<li>Add control planes with <code>kubeadm join … --control-plane --certificate-key …</code>: one machine at a time; the key and the <code>kubeadm-certs</code> Secret expire after 2 hours; keep the key secret; forgetting <code>--control-plane</code> makes the machine a worker with no error.</li>
<li>Stacked (default, minimum 3 machines) is simple but coupled; external (minimum 3+3 machines) buys isolation, not "more nines"; the etcd member count is always odd — two control planes are worse than one.</li>
<li>HA defends against independent failures, not shared changes or accidental deletes: you still need one-at-a-time upgrades and etcd backups off the cluster.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available Clusters with kubeadm</span><span class="lc-sub">The lesson's main page: load balancer, init --upload-certs, join --control-plane, manual certificate copying.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/ha-topology/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Options for Highly Available Topology</span><span class="lc-sub">Stacked vs external: pros, cons, minimum machine counts.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/setup-ha-etcd-with-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Set up a highly available etcd cluster with kubeadm</span><span class="lc-sub">Build three dedicated etcd machines and copy three certificate files to the control plane.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">kubeadm join (reference)</span><span class="lc-sub">The join phases, the <code>--control-plane</code> and <code>--certificate-key</code> flags.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubeadm/blob/main/docs/ha-considerations.md" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">kubeadm: HA considerations (keepalived, HAProxy, kube-vip)</span><span class="lc-sub">Community-maintained examples for a redundant load balancer.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including Reddit "Pi-Day" (14 March 2023) and Datadog (8 March 2023).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Control plane sẵn sàng cao</span>
<h2>Một cụm không chết khi một control plane chết: đặt cổng chung ngay từ lệnh init đầu tiên, rồi thêm máy theo đúng thứ tự</h2>
<p class="lead">Ở bài 2.2 bạn dựng cụm với <strong>một</strong> control plane (<strong>control plane</strong> — ban điều hành của cụm). Máy đó hỏng là cả cụm "mù". Bài này biến nó thành <strong>ba</strong> control plane đứng sau một <strong>load balancer</strong> (bộ cân bằng tải — người gác cổng chia việc), với cờ <code>--control-plane-endpoint</code> đặt từ đầu, rồi so sánh hai kiểu bố trí etcd: <strong>stacked</strong> (etcd chung node — etcd nằm ngay trên các máy control plane) và <strong>external</strong> (etcd tách riêng — etcd có máy riêng). Bạn sẽ tự chạy bộ kiểm, một load balancer thu nhỏ thật, một phép vét cạn "máy nào chết thì cụm còn sống", và có chuỗi lệnh để dựng trên ba máy ảo của mình.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-2-5-ha-control-plane/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-2-5-ha-control-plane/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: control plane gồm kube-apiserver (quầy lễ tân duy nhất), etcd (sổ cái gốc), scheduler (người xếp phòng) và controller-manager (các tổ trưởng đi tuần). Ở khoá này bạn đã thấy từng thành phần (chương 1), quorum của etcd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>), và kubeadm init/join cùng token, mã băm discovery (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> đưa mọi lựa chọn vào một tệp cấu hình.</p></div>
<p>Bài này không dạy lại các thứ đó. Nó trả lời bốn câu hỏi mà mọi người dựng cụm thật đều gặp: (1) <strong>vì sao</strong> phải quyết định địa chỉ chung của control plane <em>trước</em> lệnh init đầu tiên; (2) load balancer đứng trước nhiều apiserver làm việc gì và kiểm sức khoẻ ra sao; (3) thêm control plane thứ hai, thứ ba bằng <code>--control-plane</code> thì kubeadm làm những bước nào và chỗ nào hay vấp; (4) etcd chung node hay tách riêng — mua gì, trả giá gì. Lệnh nào cần cụm thật thì chỉ in cho bạn gõ trên máy ảo; phần còn lại chạy thật ở máy soạn và có output chép từ lần chạy đó.</p>
<h3>2. Vì sao một control plane là chưa đủ — và cụm "mù" nghĩa là gì</h3>
<p>Liên tưởng: toà nhà chỉ có <strong>một</strong> quầy lễ tân và một két sổ cái. Khách đã ở trong phòng thì vẫn ở được. Nhưng quầy đóng cửa thì không ai đăng ký phòng mới, không ai báo hỏng đèn, không ai đổi chủ phòng — và nếu két sổ cái cháy mà không có bản sao thì toà nhà mất cả hồ sơ. Trên cụm kubeadm một control plane điều đó có nghĩa như sau (mô tả định tính theo kiến trúc, không phải số đo):</p>
<table><thead><tr><th>Khi control plane duy nhất chết</th><th>Điều gì xảy ra</th></tr></thead><tbody>
<tr><td>Pod đang chạy trên worker</td><td>Thường vẫn chạy — kubelet (quản lý tầng) giữ container sống; nhưng không ai còn coi sóc chúng</td></tr>
<tr><td><code>kubectl</code>, pipeline deploy, CI</td><td>Hỏng: apiserver là cửa duy nhất</td></tr>
<tr><td>Pod chết, node chết</td><td>Không ai thay thế: controller-manager (tổ trưởng) không chạy</td></tr>
<tr><td>Pod mới, scale, rolling update</td><td>Không xếp được: scheduler không chạy và apiserver không nhận yêu cầu</td></tr>
<tr><td>Dữ liệu etcd (nếu đĩa hỏng, chưa có bản sao)</td><td>Có thể mất hết trạng thái cụm — trang kubeadm ghi: cụm một control plane "may lose data and may need to be recreated from scratch"</td></tr>
</tbody></table>
<p>Ghi chú nguồn: câu cuối trích mục "Limitations" của trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a>. Trang đó nêu hai cách giảm rủi ro: sao lưu etcd định kỳ (chương 4 của khoá) và dùng nhiều control plane — chính là bài này.</p>
<p>Vì sao nhân đôi được control plane mà không rối? Vì <strong>kube-apiserver không giữ trạng thái</strong>: mọi dữ liệu nằm ở etcd, nên bạn chạy được ba apiserver giống hệt nhau, ai nhận request cũng đọc ghi cùng một sổ cái. Còn <strong>scheduler</strong> và <strong>controller-manager</strong> thì chỉ cho một bản làm việc tại một thời điểm: các bản còn lại chạy nhưng đứng chờ, và nếu bản đang làm biến mất thì một bản khác nhận việc (cơ chế <em>leader election</em> — bầu người cầm trịch — dựa trên đối tượng Lease trong <code>kube-system</code>). Etcd thì là hội đồng biểu quyết: bài 1.3 đã cho thấy 3 thành viên chịu mất 1.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Người gọi</span><span class="lz-v">kubectl của bạn · kubelet trên mọi node · CI/CD · controller-manager và scheduler của từng control plane</span></div>
<div class="lz-layer"><span class="lz-k">Load balancer — cp.labflow.lab:6443</span><span class="lz-v">MỘT tên, MỘT cổng; chuyển TCP tới apiserver còn khoẻ</span></div>
<div class="lz-layer"><span class="lz-k">cp1 · cp2 · cp3</span><span class="lz-v">mỗi máy: kube-apiserver + scheduler + controller-manager (chỉ một bản của hai thứ sau làm việc)</span></div>
<div class="lz-layer"><span class="lz-k">etcd — hội đồng 3 thành viên</span><span class="lz-v">stacked: nằm trên chính cp1–cp3 · external: nằm trên ba máy riêng</span></div>
</div>
<h3>3. <code>--control-plane-endpoint</code>: quyết định địa chỉ chung TRƯỚC khi có cụm</h3>
<p>Cờ này (trong tệp cấu hình là trường <code>controlPlaneEndpoint</code> của <code>ClusterConfiguration</code>) khai một <strong>địa chỉ ổn định cho cả control plane</strong>: một IP hoặc một tên DNS, có thể kèm cổng. Theo tài liệu kubeadm v1beta4, trong cụm có nhiều control plane thì trường này phải là địa chỉ của load balancer đứng trước chúng; nếu không đặt, kubeadm dùng <code>advertiseAddress</code> + <code>bindPort</code> của máy đầu tiên. Đừng nhầm với <code>--apiserver-advertise-address</code> (trường <code>localAPIEndpoint</code> trong <code>InitConfiguration</code>): cái này là địa chỉ <em>của riêng một</em> apiserver; còn endpoint là địa chỉ <em>của cả đàn</em>.</p>
<div class="callout ok"><p><strong>Vì sao "từ đầu"?</strong> Trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a> viết rõ: <em>biến một cụm một control plane đã tạo mà không có <code>--control-plane-endpoint</code> thành cụm HA là điều kubeadm không hỗ trợ</em>. Lý do thực tế: địa chỉ này được các client "học" lúc dựng — kubeconfig của bạn, của kubelet trên mọi node trỏ vào nó — và tên của nó phải nằm trong chứng chỉ của apiserver. Đã trỏ vào IP của cp1 thì mọi thứ phải làm lại. Cách rẻ nhất: ngay cả khi hôm nay chỉ có một control plane, hãy đặt tên (ví dụ <code>cp.labflow.lab</code>) trỏ về cp1; hôm nào có load balancer thì đổi bản ghi DNS sang nó — đúng như trang kubeadm gợi ý ("Later you can modify cluster-endpoint to point to the address of your load-balancer").</p></div>
<p>Tệp mẫu của bài (<code>ha-stacked.yaml</code>) có đúng một dòng khác với tệp bài 2.4: <code>controlPlaneEndpoint: "cp.labflow.lab:6443"</code>, cộng danh sách <code>certSANs</code> ghi rõ tên đó và các IP. Dưới đây là bộ kiểm của bài chạy trên bốn tệp: hai tệp HA đúng, một tệp "dựng cho nhanh" không có endpoint, và một tệp viết vội có bảy lỗi:</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/01-kiem-cau-hinh-ha.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm) — bộ kiểm của bài; quy tắc theo trang kubeadm "Creating Highly Available Clusters" và kubeadm-config v1beta4.

# ha-stacked.yaml  (InitConfiguration + ClusterConfiguration + KubeletConfiguration)
  ĐẠT  R1  controlPlaneEndpoint = cp.labflow.lab:6443
  ĐẠT  R2  endpoint "cp.labflow.lab" khác địa chỉ của control plane đầu (10.0.0.11) — có chỗ để đặt load balancer
  ĐẠT  R2b endpoint có cổng 6443
  ĐẠT  R2c certSANs có cp.labflow.lab
  ĐẠT  R3  etcd chung node (local, dataDir /var/lib/etcd)
  ĐẠT  R5  tệp không chứa certificateKey
  ĐẠT  R6  podSubnet 10.244.0.0/16
  =&gt; không lỗi

# ha-external.yaml  (InitConfiguration + ClusterConfiguration)
  ĐẠT  R1  controlPlaneEndpoint = cp.labflow.lab:6443
  ĐẠT  R2  endpoint "cp.labflow.lab" khác địa chỉ của control plane đầu (10.0.0.11) — có chỗ để đặt load balancer
  ĐẠT  R2b endpoint có cổng 6443
  ĐẠT  R2c certSANs có cp.labflow.lab
  ĐẠT  R3a 3 endpoint etcd (lẻ, ≥ 3)
  ĐẠT  R3b mọi endpoint etcd dùng https://
  ĐẠT  R3c đủ caFile/certFile/keyFile
  ĐẠT  R5  tệp không chứa certificateKey
  ĐẠT  R6  podSubnet 10.244.0.0/16
  =&gt; không lỗi

# mot-cp.yaml  (InitConfiguration + ClusterConfiguration)
  LỖI  R1  KHÔNG có controlPlaneEndpoint — kubeadm không hỗ trợ nâng cụm này lên HA về sau
  ĐẠT  R3  etcd chung node (local, dataDir /var/lib/etcd)
  ĐẠT  R5  tệp không chứa certificateKey
  ĐẠT  R6  podSubnet 10.244.0.0/16
  =&gt; 1 điểm cần sửa

# ha-hong.yaml  (InitConfiguration + ClusterConfiguration)
  ĐẠT  R1  controlPlaneEndpoint = 10.0.0.11:6443
  LỖI  R2  endpoint "10.0.0.11" TRÙNG địa chỉ của chính cp1 — mọi client đi thẳng cp1, không có load balancer nào đứng giữa
  ĐẠT  R2b endpoint có cổng 6443
  LỖI  R3  etcd có cả local lẫn external — chỉ chọn MỘT
  LỖI  R3a 2 endpoint etcd — cần số lẻ ≥ 3 (trang HA: "three or more", số lẻ cho quorum tối ưu)
  LỖI  R3b endpoint không phải https: http://10.0.0.21:2379
  LỖI  R3c thiếu keyFile
  LỖI  R5  tệp chứa certificateKey (64 ký tự hex) — khoá giải mã chứng chỉ cụm, KHÔNG được vào Git
  LỖI  R6  chưa có podSubnet (một số CNI cần — bài 2.3)
  =&gt; 7 điểm cần sửa</div>
<p>Bộ kiểm này là <strong>mô phỏng</strong> (không phải kubeadm): nó giữ các quy tắc ghi trong trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">Creating Highly Available Clusters with kubeadm</a> và tham chiếu <a href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">kubeadm v1beta4</a> (endpoint, số lẻ ≥ 3 endpoint etcd ngoài, đủ ba tệp chứng chỉ, khoá <code>certificateKey</code> là chuỗi hex 32 byte). Hai quy tắc R2 (endpoint trùng IP của cp1) và R6 (podSubnet) là quy tắc của riêng bài; nó <em>không</em> mô phỏng mạng, chứng chỉ thật hay etcd.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>controlPlaneEndpoint</code> bằng IP của chính cp1, hoặc bỏ trống "cho nhanh".</strong> Cả hai đều trông chạy được hôm nay (lỗi R1 và R2 ở trên). Ngày bạn muốn ba control plane, kubeadm không nâng cụm cũ lên HA, và mọi kubeconfig đã nhúng địa chỉ cp1. Hãy đặt <em>tên</em> và trỏ nó về cp1 từ ngày đầu.</p></div>
<h3>3.1 Tên endpoint phải nằm trong chứng chỉ của apiserver</h3>
<p>Khi kubectl gọi <code>https://cp.labflow.lab:6443</code>, nó kiểm tên <code>cp.labflow.lab</code> có trong danh sách <strong>SAN</strong> (Subject Alternative Name — các tên mà chứng chỉ được phép đại diện) của chứng chỉ apiserver hay không. Không có thì báo lỗi x509, dù CA đúng. Phép thử dưới đây dùng <strong>openssl thật</strong> với hai chứng chỉ <em>giả lập</em> (không phải do kubeadm sinh): A chỉ có tên từng máy, B có thêm tên endpoint. Chi tiết SAN trong cụm ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> (mục 9.2) và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>.</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/04-san-endpoint.mjs</code></pre>
<div class="out">openssl THẬT (chứng chỉ giả lập để minh hoạ, không phải do kubeadm sinh)

# A-khong-endpoint.crt — các SAN:
    DNS:cp1, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1, IP Address:10.0.0.11
  kiểm tên cp.labflow.lab  → KHÔNG KHỚP  (error 62 at 0 depth lookup: hostname mismatch)
  kiểm tên cp1             → KHỚP  (A-khong-endpoint.crt: OK)

# B-co-endpoint.crt — các SAN:
    DNS:cp1, DNS:cp.labflow.lab, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1, IP Address:10.0.0.11, IP Address:10.0.0.10
  kiểm tên cp.labflow.lab  → KHỚP  (B-co-endpoint.crt: OK)
  kiểm tên cp1             → KHỚP  (B-co-endpoint.crt: OK)</div>
<p>Đọc output: chứng chỉ A hợp lệ với tên <code>cp1</code> nhưng bị <code>hostname mismatch</code> với tên endpoint — đây chính là dạng lỗi bạn sẽ thấy nếu quên tên endpoint trong <code>certSANs</code>. Chứng chỉ B khớp cả hai. (Chứng chỉ thật của cụm đọc bằng <code>openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code> — lệnh in ở mục 7.)</p>
<h3>4. Load balancer đứng trước nhiều apiserver</h3>
<p>Trang kubeadm mô tả đúng loại cần dùng: <strong>load balancer chuyển tiếp TCP</strong> (không giải mã TLS — chứng chỉ vẫn do apiserver trình), chia request cho mọi control plane khoẻ, và <strong>kiểm sức khoẻ bằng kết nối TCP</strong> tới cổng apiserver (mặc định 6443). Địa chỉ của nó phải luôn khớp <code>controlPlaneEndpoint</code>; trong môi trường cloud trang khuyên dùng tên DNS chứ không dùng IP trực tiếp. Kiểm thử đầu tiên theo trang: thêm cp1 vào load balancer rồi chạy <code>nc -zv -w 2 &lt;IP-LB&gt; 6443</code>. <em>Connection refused</em> là bình thường (apiserver chưa chạy); <em>timeout</em> nghĩa là load balancer không tới được control plane — sửa mạng trước khi init.</p>
<p>Cấu hình HAProxy dưới đây chỉnh từ ví dụ trong repo kubeadm (<a href="https://github.com/kubernetes/kubeadm/blob/main/docs/ha-considerations.md" target="_blank" rel="noopener">ha-considerations.md</a>); nó kiểm sức khoẻ bằng <code>GET /healthz</code> thay vì chỉ mở cổng, nên một apiserver còn sống nhưng etcd cục bộ hỏng sẽ bị đưa ra khỏi vòng (đường <code>/healthz</code> của apiserver bao gồm kiểm tra etcd — bạn tự xác nhận ở mục 7).</p>
<pre><code class="language-text"># /etc/haproxy/haproxy.cfg — adapted from the example in the kubernetes/kubeadm repo (docs/ha-considerations.md). Not run in the lesson.
global
    log stdout format raw local0
    daemon

defaults
    mode                    tcp
    log                     global
    option                  tcplog
    timeout connect         5s
    timeout client          35s
    timeout server          35s
    timeout check           10s

frontend apiserver
    bind *:6443
    mode tcp
    default_backend apiserverbackend

backend apiserverbackend
    mode tcp
    balance roundrobin
    option httpchk
    http-check connect ssl
    http-check send meth GET uri /healthz
    http-check expect status 200
    server cp1 10.0.0.11:6443 check verify none
    server cp2 10.0.0.12:6443 check verify none
    server cp3 10.0.0.13:6443 check verify none</code></pre>
<p>(Cấu hình này không chạy trong bài — máy soạn không có HAProxy. Ý tưởng cân bằng + kiểm sức khoẻ đã chạy thật ở demo ngay dưới.)</p>
<p>Demo dưới đây là <strong>chạy thật trên 127.0.0.1</strong> nhưng là đồ chơi: một load balancer TCP tự viết bằng <code>node:net</code> (kiểm TCP mỗi 100 ms, chia vòng tròn) đứng trước ba "apiserver giả" bằng <code>node:http</code>. Nó giữ đúng ý "chuyển TCP tới control plane khoẻ" và bỏ qua TLS, xác thực, địa chỉ ảo, và việc load balancer cũng cần dự phòng. Số liệu là một lần chạy trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về thứ tự, vì sự chia vòng tròn có thể bắt đầu từ node khác.</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/03-lb-that.mjs</code></pre>
<div class="out">THẬT trên 127.0.0.1 (máy soạn) nhưng là LB TCP tự viết + 3 server http giả, không phải kube-apiserver/HAProxy.
1) cả ba control plane sống — 9 yêu cầu qua LB (cổng 21000):
   cp1×3  cp2×3  cp3×3
2) cp2 tắt — LB đã thôi chuyển tới cp2 (9 yêu cầu):
   cp3×5  cp1×4
   cùng lúc, client trỏ THẲNG cp2 (cổng 21002, không qua LB): LỖI(ECONNREFUSED)
3) cp1 cũng tắt — chỉ còn cp3 (6 yêu cầu):
   cp3×6
4) cả ba tắt — (3 yêu cầu):
   LỖI(ECONNRESET)×3</div>
<p>Ba điều rút ra: (1) tắt cp2, client đi qua load balancer <em>không thấy lỗi</em> — nó chỉ còn nói chuyện với cp1 và cp3; (2) client trỏ <em>thẳng</em> cp2 thì lỗi <code>ECONNREFUSED</code> — đó là cụm không có endpoint chung; (3) cả ba tắt thì load balancer cũng không cứu được (bước 4): nó chỉ chuyển, không sinh ra control plane.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Client gọi cp.labflow.lab:6443</span><span class="lz-d">DNS trả địa chỉ của load balancer (hoặc IP ảo của nó)</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">LB chọn một control plane khoẻ</span><span class="lz-d">khoẻ = kết nối TCP (hoặc <code>/healthz</code>) tới cổng 6443 thành công</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">TCP được chuyển nguyên vẹn</span><span class="lz-d">TLS kết thúc ở apiserver, nên chứng chỉ phải có tên endpoint</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Apiserver đọc/ghi etcd</span><span class="lz-d">stacked: etcd cục bộ trên cùng máy · external: một trong ba endpoint etcd</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Máy hỏng, LB bỏ nó khỏi vòng</span><span class="lz-d">sau vài lần kiểm thất bại; client không phải đổi gì</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Load balancer chỉ có MỘT máy.</strong> Bạn vừa đẩy điểm lỗi đơn từ cp1 sang load balancer: nó chết thì <code>cp.labflow.lab</code> không ai tới được, dù ba control plane khoẻ. Trang <a href="https://github.com/kubernetes/kubeadm/blob/main/docs/ha-considerations.md" target="_blank" rel="noopener">ha-considerations</a> mô tả cách làm thường dùng: nhiều máy chạy load balancer cùng giữ một <strong>địa chỉ IP ảo</strong> (keepalived + HAProxy, hoặc kube-vip; các máy phải cùng một subnet), còn ở cloud thì dùng load balancer có sẵn của nhà cung cấp.</p></div>
<h3>5. Hai mô hình etcd: chung node (stacked) và tách riêng (external)</h3>
<p>Cả hai mô hình đều có ba apiserver sau load balancer; khác nhau ở chỗ <strong>etcd nằm ở đâu</strong>. Theo trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/ha-topology/" target="_blank" rel="noopener">Options for Highly Available Topology</a>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stacked — etcd chồng lên control plane</div><div class="lz-nsub">Mỗi node control plane chạy apiserver, scheduler, controller-manager <em>và</em> một thành viên etcd cục bộ; apiserver của node nào nói chuyện với etcd của chính node đó. Đơn giản hơn, ít máy hơn; đây là kiểu <strong>mặc định</strong> của kubeadm (<code>init</code> và <code>join --control-plane</code> tự tạo thành viên etcd). Rủi ro "failed coupling": một node chết là mất cả một control plane lẫn một thành viên etcd; trang khuyên chạy tối thiểu ba node.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">External — etcd tách riêng</div><div class="lz-nsub">etcd chạy trên các máy riêng; apiserver của mọi control plane nói chuyện với từng thành viên etcd qua địa chỉ https. Mất một control plane hoặc một thành viên etcd ảnh hưởng ít hơn tới độ dự phòng, nhưng cần <strong>gấp đôi số máy</strong>: tối thiểu ba control plane + ba etcd.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Điểm chung</div><div class="lz-nsub">Cả hai cần số máy lẻ cho quorum, cả hai cần sao lưu etcd (chương 4), và cả hai cần một load balancer đứng trước apiserver.</div></div></div>
</div>
<p>Phép vét cạn dưới đây không thay trang tài liệu; nó giúp bạn <em>thấy</em> điều trang nói. Với mỗi cách bố trí, chương trình duyệt <strong>mọi</strong> tập máy có thể chết (ví dụ 6 máy ⇒ 64 tập) và hỏi: còn ít nhất một apiserver sống và etcd còn quorum không? Đây là <strong>mô phỏng tính toán</strong> (quy tắc quorum = ⌊n/2⌋+1 theo etcd.io/docs/v3.5/faq; load balancer coi như không hỏng; không có etcd hay apiserver thật):</p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/02-topology.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes/etcd thật) — quorum etcd = floor(n/2)+1 (etcd.io/docs/v3.5/faq/); cụm sống khi ≥ 1 apiserver sống và etcd còn quorum; load balancer coi là không hỏng.

Số tập máy chết (k máy) mà cụm VẪN phục vụ được / tổng số tập:
- stacked 1 cp (1 máy):
    chết 0: 1/1  chết 1: 0/1
- stacked 2 cp (2 máy):
    chết 0: 1/1  chết 1: 0/2  chết 2: 0/1
- stacked 3 cp (3 máy):
    chết 0: 1/1  chết 1: 3/3  chết 2: 0/3  chết 3: 0/1
- stacked 5 cp (5 máy):
    chết 0: 1/1  chết 1: 5/5  chết 2: 10/10  chết 3: 0/10  chết 4: 0/5  chết 5: 0/1
- external 3 cp + 3 etcd (6 máy):
    chết 0: 1/1  chết 1: 6/6  chết 2: 12/15  chết 3: 9/20  chết 4: 0/15  chết 5: 0/6  chết 6: 0/1

Xác suất cụm KHÔNG phục vụ được trong một khoảng thời gian, GIẢ ĐỊNH mỗi máy hỏng độc lập với p = 0.01 (giả định để tính, không phải số đo):
  stacked 1 cp                1 máy  1.000e-2
  stacked 2 cp                2 máy  1.990e-2
  stacked 3 cp                3 máy  2.980e-4
  stacked 5 cp                5 máy  9.851e-6
  external 3 cp + 3 etcd      6 máy  2.990e-4

Trường hợp hai máy chết (ví dụ cùng một giá đỡ hoặc cùng một đợt cập nhật), stacked 3 cp so với external 3+3:
  stacked 3 cp: 3/3 cặp làm cụm tê liệt — cp1+cp2, cp1+cp3, cp2+cp3
  external 3 cp + 3 etcd: 3/15 cặp làm cụm tê liệt — etcd1+etcd2, etcd1+etcd3, etcd2+etcd3

Cặp bẫy "2 control plane cho chắc":
  stacked 2 cp: chết 1 máy → 0/2 tập còn sống (quorum của 2 thành viên là 2)</div>
<p>Cách đọc: dòng <code>chết 2: 0/3</code> ở "stacked 3 cp" nghĩa là <em>trong 3 cách để hai máy cùng chết, cả 3 đều làm cụm tê liệt</em>. Bốn điều đáng nhớ — và phép tính dưới đây bạn tự lặp lại được bằng cách sửa <code>p</code> trong tệp:</p>
<ul>
<li><strong>Hai control plane tệ hơn một</strong> (xác suất tê liệt 1,990e-2 so với 1,000e-2): quorum của 2 thành viên là 2, nên mất <em>bất kỳ</em> máy nào là hỏng, và bạn có nhiều máy để hỏng hơn. "Hai cho chắc" là một ngộ nhận phổ biến.</li>
<li><strong>Ba stacked chịu mất 1; năm stacked chịu mất 2</strong> (dòng <code>chết 2: 10/10</code>) — và xác suất tê liệt giảm cỡ 30 lần so với ba máy, <em>với giả định các máy hỏng độc lập</em> (giả định để tính, không phải số đo).</li>
<li><strong>External 3+3 cùng cỡ với stacked 3</strong> (2,990e-4 so với 2,980e-4): bạn trả gấp đôi số máy mà độ khả dụng "thô" gần như không đổi, vì số máy có thể hỏng cũng gấp đôi. Đừng mua external chỉ để "nhiều chín hơn".</li>
<li><strong>Cái external mua được là sự cô lập</strong>: hai máy chết cùng lúc làm tê liệt cả 3/3 cặp ở stacked, nhưng chỉ 3/15 cặp ở external (và chỉ khi cả hai là máy etcd). Etcd có đĩa riêng, nâng cấp/khởi động lại apiserver không chạm vào etcd, đội khác có thể quản etcd — đó là lý do thật.</li>
</ul>
<table><thead><tr><th>Tiêu chí</th><th>Stacked (mặc định kubeadm)</th><th>External</th></tr></thead><tbody>
<tr><td>Số máy tối thiểu (theo trang HA)</td><td>3 (control plane + etcd chung)</td><td>3 control plane + 3 etcd = 6</td></tr>
<tr><td>Dựng</td><td><code>kubeadm init</code> rồi <code>join --control-plane</code>; etcd tự thêm</td><td>Dựng cụm etcd trước (kubeadm + kubelet làm service manager trên máy etcd), chép CA etcd và cặp chứng chỉ client sang control plane đầu, rồi init với <code>etcd.external</code></td></tr>
<tr><td>Chứng chỉ phải chuyển</td><td>CA cụm, sa.key/sa.pub, front-proxy CA, CA etcd (kèm khoá CA etcd)</td><td>như trái, nhưng CA etcd chỉ cần <code>ca.crt</code> + <code>apiserver-etcd-client.crt/.key</code> (không chép khoá CA etcd)</td></tr>
<tr><td>Đĩa và tải</td><td>etcd, apiserver, scheduler, controller-manager tranh CPU/đĩa trên cùng máy</td><td>etcd có máy/đĩa riêng; control plane nhẹ hơn</td></tr>
<tr><td>Nâng cấp</td><td><code>kubeadm upgrade</code> đi qua từng control plane, etcd đi cùng</td><td>cụm etcd có vòng đời riêng — quy trình riêng, người phụ trách riêng</td></tr>
<tr><td>Điểm yếu</td><td>failed coupling: một máy chết = mất cả hai vai</td><td>gấp đôi hạ tầng, thêm PKI và thêm thứ phải giám sát</td></tr>
</tbody></table>
<p>Tệp cấu hình của mô hình external — đọc từng dòng: <code>etcd.external.endpoints</code> là ba địa chỉ https (số lẻ, ≥ 3); ba trường <code>caFile</code>, <code>certFile</code>, <code>keyFile</code> là cặp chứng chỉ client mà apiserver dùng để nói chuyện với etcd (ba tệp mà trang etcd nêu: <code>ca.crt</code>, <code>apiserver-etcd-client.crt</code>, <code>apiserver-etcd-client.key</code>). Thứ tự dựng: etcd trước, init sau.</p>
<pre><code class="language-yaml"># LabFlow HA cluster, external etcd — lesson 2.5. The three etcd machines are built BEFORE init.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
etcd:
  external:
    endpoints:
      - https://10.0.0.21:2379
      - https://10.0.0.22:2379
      - https://10.0.0.23:2379
    caFile: /etc/kubernetes/pki/etcd/ca.crt
    certFile: /etc/kubernetes/pki/apiserver-etcd-client.crt
    keyFile: /etc/kubernetes/pki/apiserver-etcd-client.key
apiServer:
  certSANs:
    - cp.labflow.lab
    - 10.0.0.10</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng 3 máy etcd</span><span class="lz-d">kubeadm + kubelet làm service manager; sinh CA etcd và chứng chỉ từng thành viên (trang "Set up a highly available etcd cluster")</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chép 3 tệp sang cp1</span><span class="lz-d"><code>etcd/ca.crt</code>, <code>apiserver-etcd-client.crt</code>, <code>apiserver-etcd-client.key</code> vào <code>/etc/kubernetes/pki</code></span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">init với <code>etcd.external</code></span><span class="lz-d"><code>kubeadm init --config ha-external.yaml --upload-certs</code></span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">join cp2, cp3</span><span class="lz-d">cùng lệnh <code>--control-plane --certificate-key</code> như stacked, từng máy một</span></div>
</div>
<p>Nguồn các bước: <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">Creating Highly Available Clusters with kubeadm</a> và <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/setup-ha-etcd-with-kubeadm/" target="_blank" rel="noopener">Set up a highly available etcd cluster with kubeadm</a>. Máy soạn không có etcd/kubeadm nên cả hai chuỗi lệnh chỉ được in, không chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Số etcd chẵn, hoặc "2 control plane cho chắc".</strong> 4 thành viên cần 3 sống mới có quorum — vẫn chỉ chịu mất 1, giống 3, mà tốn thêm một máy (vét cạn ở bảng trên: stacked 2 cp là <code>0/2</code> khi chết 1). Trang HA cũng ghi: số lẻ giúp bầu leader khi máy hoặc vùng hỏng. Muốn chịu thêm hỏng hóc thì đi từ 3 lên 5.</p></div>
<h3>6. Thêm control plane bằng <code>--control-plane</code>: kubeadm làm gì, và chỗ hay vấp</h3>
<p>Với worker bạn chỉ cần token và mã băm CA (bài 2.2). Với một control plane mới còn thiếu một thứ: nó phải cầm <strong>các khoá chung</strong> của cụm. Hai cách theo trang HA: (a) đưa chúng lên cụm lúc init bằng <code>--upload-certs</code>, rồi máy mới tải về bằng <code>--certificate-key</code>; (b) tự chép tay qua <code>scp</code>.</p>
<table><thead><tr><th>Chung cho mọi control plane (phải chép/tải)</th><th>Riêng từng máy (kubeadm tự sinh khi join)</th></tr></thead><tbody>
<tr><td><code>ca.crt</code>, <code>ca.key</code> — CA của cụm</td><td>chứng chỉ apiserver (SAN có IP/tên của máy đó)</td></tr>
<tr><td><code>sa.key</code>, <code>sa.pub</code> — cặp khoá ký token ServiceAccount</td><td>chứng chỉ client của kubelet, kubeconfig của scheduler, controller-manager</td></tr>
<tr><td><code>front-proxy-ca.crt</code>, <code>front-proxy-ca.key</code></td><td>chứng chỉ server/peer của etcd (với stacked)</td></tr>
<tr><td><code>etcd/ca.crt</code> (+ <code>etcd/ca.key</code> nếu stacked)</td><td>các manifest static pod của máy đó</td></tr>
</tbody></table>
<p>Danh sách cột trái là danh sách tệp mà trang HA bảo chép tay (và cảnh báo: <em>chỉ chép đúng những tệp đó</em>; chép nhầm cả chứng chỉ riêng có thể làm join hỏng vì thiếu SAN). Cột phải theo mô tả "kubeadm sẽ sinh phần còn lại với SAN cần thiết".</p>
<pre><code class="language-bash"># trên cp1: init và đưa chứng chỉ chung lên cụm (Secret kubeadm-certs, tự hết hạn sau 2 giờ)
sudo kubeadm init --config ha-stacked.yaml --upload-certs

# máy mới (cp2, cp3) — dòng join do init in ra có thêm hai phần
sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; &#92;
  --discovery-token-ca-cert-hash sha256:&lt;hash&gt; &#92;
  --control-plane --certificate-key &lt;khoá-64-ký-tự-hex&gt;

# quá 2 giờ: tải lại chứng chỉ (chạy trên một control plane đã có) và tạo token mới
sudo kubeadm init phase upload-certs --upload-certs
sudo kubeadm token create --print-join-command</code></pre>
<p>Khi chạy <code>kubeadm join … --control-plane</code>, theo trang <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">kubeadm join</a> lệnh đi qua các phase sau (đánh số để bạn lần theo log trên máy mới):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">preflight</div><div class="lz-nsub">kiểm điều kiện của máy (như bài 2.1)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-prepare/download-certs</div><div class="lz-nsub">tải các chứng chỉ chung từ Secret <code>kubeadm-certs</code> và giải mã bằng <code>--certificate-key</code></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-prepare/certs · kubeconfig · control-plane</div><div class="lz-nsub">sinh chứng chỉ riêng máy (SAN đúng), kubeconfig, và ba manifest static pod của apiserver, controller-manager, scheduler</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet-start</div><div class="lz-nsub">ghi cấu hình kubelet, xin chứng chỉ, (khởi động lại) kubelet</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-join/etcd</div><div class="lz-nsub">với stacked: thêm một thành viên etcd mới vào cụm etcd đang chạy</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">kubelet-wait-bootstrap</div><div class="lz-nsub">đợi kubelet tự đăng ký hoàn tất</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">control-plane-join/mark-control-plane</div><div class="lz-nsub">đánh dấu node là control plane (nhãn và taint)</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">wait-control-plane</div><div class="lz-nsub">đợi các thành phần control plane chạy</div></div></div>
</div>
<p>Tên phase là <code>control-plane-join/etcd</code> (cùng nhóm <code>control-plane-join</code> với <code>mark-control-plane</code>), không có phase nào tên "etcd-join". Danh sách và thứ tự này thay đổi theo phiên bản kubeadm, nên <strong>đừng tin bảng trên một cách mù quáng — tự kiểm trên máy của bạn</strong>: chạy <code>kubeadm join phase --help</code> để xem danh sách phase của phiên bản đang cài, và <code>kubeadm join phase control-plane-join --help</code> để xem các phase con.</p>
<p>Ba quy tắc vận hành lấy thẳng từ trang HA: (1) <strong>join từng control plane một</strong> và chỉ khi cái trước đã xong; (2) Secret <code>kubeadm-certs</code> cùng khoá giải mã <strong>hết hạn sau hai giờ</strong> — quá hạn thì chạy lại <code>kubeadm init phase upload-certs --upload-certs</code> (lệnh in khoá mới); (3) vì các node được khởi tạo lần lượt, các Pod CoreDNS thường đổ dồn vào control plane đầu — sau khi có ít nhất một node mới hãy chạy <code>kubectl -n kube-system rollout restart deployment coredns</code> để chúng dàn đều. Và một ràng buộc dễ quên: <code>kubeadm init</code> <strong>không cho trộn</strong> <code>--config</code> với <code>--certificate-key</code>; nếu dùng tệp cấu hình, đặt <code>certificateKey</code> trong tệp.</p>
<p>Mô phỏng dưới đây đọc <code>ke-hoach-join.yaml</code> (bảy tình huống) và nói lệnh join có chạy được không. Nó giữ đúng ba quy tắc: <code>--control-plane</code> tạo control plane mới; Secret + khoá hết hạn sau 2 giờ; token mặc định sống 24 giờ — và bỏ qua mạng, preflight, đĩa, phiên bản. <strong>Không phải output của kubeadm.</strong></p>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/05-join-plan.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm) — quy tắc theo trang kubeadm "Creating Highly Available Clusters" và "kubeadm join".
Giả định tệp ke-hoach-join.yaml: Secret kubeadm-certs sống 2h, token sống 24h, endpoint cp.labflow.lab:6443.

Các phase của "kubeadm join" khi có --control-plane (theo trang kubeadm join):
  preflight
  control-plane-prepare/download-certs
  control-plane-prepare/certs
  control-plane-prepare/kubeconfig
  control-plane-prepare/control-plane
  kubelet-start
  control-plane-join/etcd
  kubelet-wait-bootstrap
  control-plane-join/mark-control-plane
  wait-control-plane

Khi KHÔNG có --control-plane, các phase control-plane-prepare/* và control-plane-join/* (gồm control-plane-join/etcd) bị bỏ — chỉ còn (theo mô hình của bài, rút gọn): preflight → kubelet-start → kubelet-wait-bootstrap
Danh sách và thứ tự phase thay đổi theo phiên bản kubeadm — đối chiếu trên máy của bạn bằng: kubeadm join phase --help

- cp2 vào sau 40 phút, đủ cờ: chạy được
- cp3 vào sau 3 giờ, vẫn dùng khoá cũ: CẦN SỬA
    · đã 3h &gt; 2h: Secret kubeadm-certs và khoá giải mã đã hết hạn ⇒ chạy lại "kubeadm init phase upload-certs --upload-certs" trên một control plane
- cp3 vào sau 3 giờ, đã upload-certs lại: chạy được
- quên --control-plane (máy thành worker): CẦN SỬA
    · thiếu --control-plane ⇒ máy này sẽ trở thành WORKER, không phải control plane
- join thẳng vào cp1 thay vì endpoint: CẦN SỬA
    · đích join 10.0.0.11:6443 không phải endpoint cp.labflow.lab:6443 ⇒ lệnh join phụ thuộc cp1 còn sống; trang HA dùng địa chỉ của load balancer trong lệnh join
- control plane thiếu --certificate-key: CẦN SỬA
    · thiếu --certificate-key (và chưa chép tay chứng chỉ) ⇒ không có CA/khoá chung để dựng control plane
- token đã quá 24 giờ: CẦN SỬA
    · token đã quá 24h ⇒ "kubeadm token create --print-join-command"</div>
<p>Dòng đáng chú ý: "quên <code>--control-plane</code>" không báo lỗi — máy vào cụm êm ru <em>như một worker</em>, và bạn tưởng đã có control plane thứ hai. Cách kiểm duy nhất là nhìn lại: <code>kubectl get nodes</code> phải có vai <code>control-plane</code> cho máy đó và <code>kubectl -n kube-system get pods</code> phải có pod <code>etcd-</code>, <code>kube-apiserver-</code> mang tên máy đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dán dòng <code>kubeadm join</code> và <code>certificateKey</code> vào chat, ticket hay Git.</strong> Trang HA ghi rõ: khoá chứng chỉ "gives access to cluster sensitive data, keep it secret". Ai có khoá giải mã và đọc được Secret <code>kubeadm-certs</code> trong hai giờ đó có thể lấy khoá CA của cụm — từ đó tự ký chứng chỉ cho bất kỳ danh tính nào. Hết hai giờ Secret tự xoá, nhưng đừng để lộ trong khoảng đó, và đừng đưa vào tệp nằm trong Git (R5 của bộ kiểm ở mục 3 bắt đúng lỗi này: <code>ha-hong.yaml</code>).</p></div>
<h3>7. Chạy thử từng bước trên máy ảo của bạn</h3>
<p>Cần: các máy ảo của bài 0.1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">cka-0-1-lab</a>) — dùng lại <code>cp1</code>, đưa <code>w1</code>, <code>w2</code> về trạng thái sạch rồi biến thành <code>cp2</code>, <code>cp3</code>; thêm một máy nhỏ <code>lb</code> chạy load balancer. Control plane cần 2 CPU và ít nhất 2 GB RAM theo trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">Installing kubeadm</a>; nếu máy bạn đủ RAM, tạo lại w1/w2 với 3 GB cho thoải mái. Mọi khối bên dưới là <strong>lệnh cho bạn gõ</strong>, không có output giả.</p>
<p><strong>Bước A — load balancer và tên endpoint.</strong></p>
<pre><code class="language-bash"># từ máy chủ của bạn (Multipass): tạo máy lb nhỏ
multipass launch 24.04 --name lb --cpus 1 --memory 1G --disk 5G
multipass list                       # ghi lại IP của lb, cp1, w1, w2
multipass shell lb
# trong máy lb:
sudo apt-get update &amp;&amp; sudo apt-get install -y haproxy
# dán nội dung haproxy.cfg của bài (thay 10.0.0.11–13 bằng IP thật của cp1, w1, w2) vào /etc/haproxy/haproxy.cfg
sudo systemctl restart haproxy &amp;&amp; systemctl status haproxy --no-pager

# trên MỌI máy (cp1, w1, w2, lb): cho tên endpoint trỏ vào lb
# máy Multipass dựng lại /etc/hosts từ tệp mẫu mỗi lần khởi động, nên ghi thêm dòng này vào cả tệp mẫu
echo "&lt;IP-của-lb&gt; cp.labflow.lab" | sudo tee -a /etc/hosts /etc/cloud/templates/hosts.debian.tmpl
# kiểm thử đầu tiên theo trang kubeadm (cp1 chưa chạy apiserver: HAProxy vẫn nhận kết nối TCP rồi đóng ngay, nên nc báo succeeded)
nc -zv -w 2 cp.labflow.lab 6443</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>systemctl status haproxy</code> báo <code>active (running)</code>; <code>nc -zv</code> báo <em>succeeded</em>/<em>open</em> (HAProxy đang bind <code>*:6443</code> nên vẫn nhận kết nối TCP, rồi đóng vì phía sau chưa có apiserver nào). Ba kết quả khác nhau: <em>succeeded</em> = HAProxy đang nghe; <em>Connection refused</em> = không có gì nghe ở cổng đó (HAProxy chưa chạy hoặc sai cổng); <em>timeout</em> = sai IP hoặc tường lửa chặn. <strong>Đạt khi:</strong> thấy <em>succeeded</em> và giải thích được vì sao <em>refused</em> và <em>timeout</em> là hai lỗi khác nhau.</p></div>
<p><strong>Bước B — đưa máy về sạch, init cp1 với tệp HA.</strong> Dùng <code>kubeadm reset</code> như bài 2.2 trên cp1, w1, w2 (làm theo các dòng nhắc cuối lệnh reset về CNI và iptables). Sửa <code>advertiseAddress</code> trong <code>ha-stacked.yaml</code> thành IP thật của cp1, và thêm IP thật vào <code>certSANs</code>.</p>
<pre><code class="language-yaml"># LabFlow HA cluster, stacked etcd — lesson 2.5. cp1 runs init with this file.
# Never put a real certificateKey in this file: it lives in Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
etcd:
  local:
    dataDir: /var/lib/etcd
apiServer:
  certSANs:
    - cp.labflow.lab
    - 10.0.0.10
    - 10.0.0.11
    - 10.0.0.12
    - 10.0.0.13
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd</code></pre>
<pre><code class="language-bash"># trên cp1
kubeadm config validate --config ha-stacked.yaml &amp;&amp; echo "tệp hợp lệ"
sudo kubeadm init --config ha-stacked.yaml --upload-certs | tee init.log
mkdir -p $HOME/.kube &amp;&amp; sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config &amp;&amp; sudo chown $(id -u):$(id -g) $HOME/.kube/config
# cài CNI đúng như bài 2.3 (podSubnet 10.244.0.0/16), rồi:
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>init.log</code> kết thúc bằng hai nhóm lệnh join: một nhóm có <code>--control-plane --certificate-key …</code> (cho control plane) và một nhóm không có (cho worker); có dòng nhắc khoá sẽ bị xoá sau hai giờ. <code>kubectl get nodes</code> hiện <code>cp1</code> với vai <code>control-plane</code> (Ready sau khi CNI chạy). <strong>Đạt khi:</strong> bạn tìm thấy dòng join có <code>--certificate-key</code> trong <code>init.log</code> và đã chép nó ra nơi an toàn (không phải Git).</p></div>
<p><strong>Bước C — thêm cp2 rồi cp3, từng máy một.</strong></p>
<pre><code class="language-bash"># trên cp2 (đợi xong hẳn rồi mới làm cp3). Dán đúng dòng join có --control-plane từ init.log:
sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; &#92;
  --discovery-token-ca-cert-hash sha256:&lt;hash&gt; &#92;
  --control-plane --certificate-key &lt;khoá&gt;

# trên cp1: theo dõi
kubectl get nodes
kubectl -n kube-system get pods -o wide | grep -E 'etcd|kube-apiserver'

# sau khi cp2 vào: dàn đều CoreDNS
kubectl -n kube-system rollout restart deployment coredns</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> log của <code>join</code> chạy qua các phase ở mục 6 (có <code>control-plane-join/etcd</code>); sau đó <code>kubectl get nodes</code> có <code>cp2</code> với vai <code>control-plane</code>, và danh sách pod có thêm <code>etcd-cp2</code> và <code>kube-apiserver-cp2</code> (tên theo hostname của bạn) ở trạng thái <code>Running</code>. Lặp lại cho cp3 — cuối cùng có ba pod <code>etcd-</code> và ba pod <code>kube-apiserver-</code>. <strong>Đạt khi:</strong> đủ ba node có vai <code>control-plane</code> và cả ba <code>Ready</code>. Nếu lệnh join báo lỗi liên quan chứng chỉ sau hơn hai giờ, chạy <code>kubeadm init phase upload-certs --upload-certs</code> trên cp1 (mục 6).</p></div>
<p><strong>Bước D — nhìn thấy HA: ba thành viên etcd, người cầm trịch, tên endpoint trong chứng chỉ và kubeconfig.</strong></p>
<pre><code class="language-bash"># ba thành viên etcd (chạy trong pod etcd của cp1; đường dẫn chứng chỉ như bài 1.3)
kubectl -n kube-system exec etcd-cp1 -- etcdctl &#92;
  --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  member list -w table

# ai đang là "người cầm trịch" của scheduler và controller-manager (lọc đúng hai Lease)
kubectl -n kube-system get lease kube-scheduler kube-controller-manager
# xem cả danh sách: thêm các Lease apiserver-&lt;hash&gt;, mỗi apiserver một cái
kubectl -n kube-system get lease

# thành viên nào là leader, ai khoẻ (cùng cờ --endpoints/--cacert/--cert/--key như trên)
# etcdctl endpoint health --cluster -w table
# etcdctl endpoint status --cluster -w table     # cột IS LEADER

# tên endpoint có trong chứng chỉ apiserver không? kubeconfig nào trỏ vào đâu?
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName
sudo grep -H "server:" /etc/kubernetes/*.conf

# sức khoẻ của một apiserver (đường mà HAProxy kiểm); in rõ từng mục, trong đó có etcd
curl -sk "https://127.0.0.1:6443/healthz?verbose"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>member list</code> in bảng ba hàng, cột trạng thái đều <code>started</code>, mỗi hàng một tên cp; <code>get lease kube-scheduler kube-controller-manager</code> có đúng hai dòng đó (còn <code>get lease</code> không lọc liệt kê thêm các Lease <code>apiserver-…</code>, mỗi apiserver một cái), cột HOLDER ghi tên một control plane (mỗi dòng chỉ một người giữ); danh sách SAN có <code>cp.labflow.lab</code>; <code>grep</code> cho thấy <code>admin.conf</code> và <code>kubelet.conf</code> (trên máy bạn) trỏ vào <code>https://cp.labflow.lab:6443</code> — hãy đọc kỹ xem file nào trỏ endpoint, file nào trỏ địa chỉ cục bộ, đừng đoán; <code>healthz?verbose</code> in danh sách kiểm tra, có dòng về etcd, kết thúc <code>healthz check passed</code>. <strong>Đạt khi:</strong> bạn trả lời được ba câu bằng bằng chứng trên màn hình — có mấy thành viên etcd; cp nào đang giữ lease của scheduler; endpoint có trong SAN hay không.</p></div>
<p><strong>Bước E — phá thử: tắt một, rồi hai control plane.</strong> Chạy từ máy chủ của bạn, còn <code>kubectl</code> chạy trên cp1.</p>
<pre><code class="language-bash">multipass stop cp2
kubectl get nodes                     # trên cp1: thử ngay, rồi thử lại sau một phút
multipass stop cp3
kubectl get nodes                     # trên cp1: có chạy không?
multipass start cp2 cp3
kubectl get nodes                     # đợi cho tới khi cả ba Ready</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> khi mới tắt cp2: <code>kubectl get nodes</code> vẫn trả lời (qua load balancer, apiserver của cp1 và cp3 còn sống); cp2 sẽ chuyển <code>NotReady</code> sau một lúc. Khi tắt thêm cp3 thì etcd còn một trong ba thành viên — mất quorum (bài 1.3) — nên <code>kubectl</code> treo rồi báo lỗi hết thời gian hoặc etcd không phản hồi; <strong>đây là kết quả đúng, không phải lỗi cài đặt</strong>. Bật lại hai máy thì cụm tự hồi phục. <strong>Đạt khi:</strong> bạn mô tả được vì sao một máy tắt thì sống, hai máy tắt thì tê liệt, bằng quy tắc quorum.</p></div>
<h3>8. Hỏng theo năm cách — và những chuyện có thật</h3>
<table><thead><tr><th>Cách hỏng</th><th>Dấu hiệu</th><th>Cách phòng</th></tr></thead><tbody>
<tr><td>Load balancer chỉ một máy chết</td><td><code>kubectl</code> và mọi kubelet cùng mất kết nối, dù ba control plane khoẻ</td><td>LB dự phòng với IP ảo (keepalived/kube-vip) hoặc LB của nhà cung cấp; giám sát cả LB</td></tr>
<tr><td>Số thành viên etcd chẵn hoặc chỉ 2 control plane</td><td>mất một máy là mất quorum (xem bảng vét cạn)</td><td>luôn 3 hoặc 5; kiểm bằng <code>member list</code></td></tr>
<tr><td>Quên <code>--control-plane</code>, hoặc khoá hết hạn 2 giờ</td><td>máy vào như worker; hoặc join báo lỗi tải chứng chỉ</td><td>đọc lại vai node và pod <code>etcd-</code> sau mỗi join; <code>upload-certs</code> lại</td></tr>
<tr><td>Cả ba control plane nhận cùng một thay đổi xấu</td><td>HA không cứu: lỗi lan đủ ba máy</td><td>đổi từng control plane một, kiểm giữa chừng (chương 3); canary</td></tr>
<tr><td>Xoá nhầm dữ liệu</td><td>ba thành viên etcd nhân bản lệnh xoá ngay</td><td>HA không phải sao lưu — snapshot etcd định kỳ (chương 4)</td></tr>
</tbody></table>
<p><strong>Sự cố thật liên quan (đúng mức nguồn cho phép).</strong> Hai sự cố được ghi trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af (Kubernetes Failure Stories)</a> cho thấy giới hạn của HA: <em>Reddit, "Pi-Day" 14/03/2023</em> — khi nâng cụm từ 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn và cấu hình Calico chọn nhầm; <em>Datadog, 08/03/2023</em> — một bản vá systemd ảnh hưởng tới route do Cilium quản lý. Cả hai là thay đổi <em>đồng loạt</em> chứ không phải một máy hỏng ngẫu nhiên; ba control plane không chống được lỗi nằm ở thứ mà cả ba cùng nhận. Bài học thực dụng: HA chống hỏng <em>độc lập</em>; còn thay đổi chung thì chống bằng làm từng máy một, kiểm giữa chừng, và có bản sao lưu ngoài cụm. Chi tiết từng sự cố hãy đọc ở nguồn gốc, bài này không tóm tắt thêm điều nguồn không nói.</p>
<p><strong>Góc kẻ xấu.</strong> (1) <code>certificateKey</code> + quyền đọc Secret <code>kubeadm-certs</code> = khoá CA của cụm (mục 6, bẫy). (2) Mô hình external có thêm một thứ đáng giá để đánh cắp: cặp <code>apiserver-etcd-client.crt/.key</code>. Ai có nó và tới được cổng 2379 của etcd thì đọc được mọi Secret <em>thẳng từ sổ cái</em> — vì mặc định Secret nằm trong etcd ở dạng <strong>plaintext</strong> (chỉ mã hoá base64 để đóng gói, không phải mã hoá bảo mật), trừ khi bạn bật <code>EncryptionConfiguration</code> để etcd lưu bản mã hoá; bật nó làm giảm rủi ro này (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>), không đi qua phân quyền hay audit log của apiserver. Phòng: giữ khoá đó trên đúng các control plane, quyền tệp 600, tường lửa cổng 2379 chỉ cho control plane, và đừng chép nó vào máy cá nhân (chương 5 đi sâu về PKI).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng HA thay được sao lưu.</strong> Ba bản etcd là ba bản của <em>cùng một sổ cái</em>: xoá nhầm một namespace thì ba nơi cùng quên. Khôi phục cần snapshot lấy trước đó ngoài cụm — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> lấy, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> khôi phục.</p></div>
<div class="callout ok"><p><strong>"Nếu… thì sao?"</strong> Nếu để DNS trả thẳng ba IP của ba control plane (không load balancer)? DNS chỉ đưa danh sách; nó không biết máy nào còn sống, và client có thử địa chỉ khác khi một địa chỉ chết hay không là tuỳ client. Tên endpoint nên trỏ vào thứ <em>biết</em> sức khoẻ (load balancer) — xem thêm <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-4-anycast-geodns">Anycast, GeoDNS và cân bằng tải bằng DNS</a>. Nếu nâng từ cụm một control plane đã có <code>controlPlaneEndpoint</code> trỏ vào cp1? Đổi bản ghi DNS sang load balancer, rồi join thêm máy — đó là lý do đặt tên từ đầu.</p></div>
<h3>8.1 Thay máy control plane hỏng (hoặc gỡ một control plane)</h3>
<p>Việc đi làm hay gặp, và phỏng vấn hay hỏi: một trong ba control plane chết hẳn (đĩa hỏng, máy bị xoá). Cụm vẫn chạy vì còn 2/3 thành viên etcd, nhưng etcd <strong>vẫn nhớ</strong> thành viên đã chết là một thành viên của cụm. Hai trường hợp, hai cách gỡ:</p>
<table><thead><tr><th>Tình huống</th><th>Cách gỡ</th></tr></thead><tbody>
<tr><td>Máy còn sống, chỉ muốn đưa ra khỏi cụm</td><td><code>kubeadm reset</code> trên chính máy đó — ở cụm stacked nó <strong>tự gỡ thành viên etcd</strong> của máy (phase <code>remove-etcd-member</code>) — rồi <code>kubectl delete node &lt;tên&gt;</code> từ một control plane khác</td></tr>
<tr><td>Máy đã chết, không chạy được lệnh nào trên nó</td><td>Từ control plane còn sống: <code>etcdctl member list</code> lấy ID, rồi <code>etcdctl member remove &lt;ID&gt;</code>; sau đó <code>kubectl delete node &lt;tên&gt;</code></td></tr>
</tbody></table>
<p>Vì sao phải gỡ <em>trước khi</em> join máy thay? Vì thành viên "ma" vẫn được đếm. Ba thành viên (một chết) còn hai sống = đủ quorum (cần 2/3). Nếu join máy thay mà chưa gỡ ma, cụm có <strong>bốn</strong> thành viên, quorum thành 3/4: chỉ còn ba máy sống, đủ vừa khít, và mất thêm một máy nữa là hết quorum. Tệ hơn, nếu bước join etcd dở dang, bạn có thêm một thành viên chưa khởi động cũng bị đếm. Quy tắc: <strong>gỡ ma → rồi mới join máy thay</strong>. Nhớ rằng nếu hai trong ba chết thì mất quorum, <code>member remove</code> cũng không chạy — khi đó đi đường khôi phục từ snapshot (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</p>
<pre><code class="language-bash"># trên một control plane còn sống (ví dụ cp1); chỉ lệnh để bạn gõ, bài không chạy và không có output bịa
# 1) tìm ID của thành viên đã chết, và xem thành viên nào khoẻ / ai là leader
kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key member list -w table
# (thêm endpoint status --cluster -w table ở cùng cờ để xem cột IS LEADER)

# 2) gỡ thành viên ma (thay &lt;ID&gt; bằng ID ở cột đầu của member list)
kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key member remove &lt;ID&gt;

# 3) xoá object node cũ
kubectl delete node cp3

# 4) tạo khoá + token mới, rồi join máy thay (cùng tên hoặc tên khác) bằng đúng lệnh ở mục 6
sudo kubeadm init phase upload-certs --upload-certs
sudo kubeadm token create --print-join-command
# trên máy thay: kubeadm join cp.labflow.lab:6443 --token … --discovery-token-ca-cert-hash … --control-plane --certificate-key …</code></pre>
<div class="callout ok"><p><strong>Đạt khi</strong> (tự kiểm trên máy ảo, sau bước E): <code>member list</code> chỉ còn đúng số thành viên đang sống, <code>kubectl get nodes</code> không còn node ma, và sau khi join thay, <code>member list</code> lại có ba hàng <code>started</code>.</p></div>
<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com là Cloudflare → nginx → Docker Compose trên <strong>một</strong> VPS 6 GB RAM. Nói theo bài này: đó là một "cụm" có <strong>một</strong> máy làm mọi vai và không có endpoint chung — VPS chết thì web chết. Hiện nay điều đó được chấp nhận và bù bằng cách khác: ảnh build ở máy nhà và lưu ở registry nên dựng lại được; script <code>deploy-nha.sh</code> dựng lại theo trình tự cố định; bí mật nằm ở <code>.env</code> trên VPS; ảnh và video ở R2. Thời gian khôi phục tính bằng "thuê/lấy máy mới và chạy script", không phải bằng giây.</p>
<p>Phép tính ước lượng (giả định: mức tối thiểu của trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">Installing kubeadm</a> — 2 GB RAM mỗi máy, 2 CPU cho control plane; bạn tự tính lại): ba control plane cần ít nhất 3 × 2 GB = 6 GB RAM — <em>đúng bằng RAM của cả VPS</em>, trước khi chạy Next.js, Express, PostgreSQL hay Redis. Đáng nhớ lần build trên VPS từng bị hệ điều hành giết (exit 137) vì hết RAM: nhồi thêm control plane lên máy đó chỉ đổi một kiểu chết lấy kiểu khác. Còn <em>cơ chế tương đương nhỏ</em> hợp với cuongthai.com hơn là: hai máy sau cùng một cổng (nginx với hai upstream) cho phần không giữ trạng thái, và PostgreSQL có bản sao lưu được diễn tập khôi phục — cùng ý "nhiều bản sau một địa chỉ + sao lưu ngoài" nhưng ở tầng ứng dụng.</p>
<p>Cũng nhớ rằng HA không bắt được lỗi cấu hình: ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) — build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Nếu lúc đó có ba bản sao backend, cả ba cùng một ảnh sai và cùng chết. Tương tự với cụm: ba control plane không cứu được một cấu hình sai đã lan ra cả ba (mục 8). <strong>Khi nào đáng:</strong> khi có cam kết thời gian hoạt động với khách, khi nhiều đội dùng chung cụm, khi phải nâng cấp mà không được gián đoạn; còn một người vận hành, một VPS, chấp nhận khôi phục theo giờ thì Compose + sao lưu + script là hợp lý. Nếu công ty cần cụm mà không muốn lo control plane, dịch vụ managed (EKS/GKE/AKS) lo phần control plane HA — bạn vẫn lo nâng cấp, add-on và quota (xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">0.3 — Hạ tầng toàn cầu: region, Availability Zone, edge location</a> về vùng sẵn sàng).</p>
<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, khách doanh nghiệp, nội bộ viễn thông — nói định tính): thường ba control plane trải trên các vùng/giá đỡ khác nhau, load balancer là thiết bị hoặc dịch vụ có sẵn của nhà hạ tầng (hoặc keepalived + HAProxy do đội vận hành giữ). Tệp cấu hình kubeadm (có <code>controlPlaneEndpoint</code>) nằm trong Git (bài 2.4), không kèm <code>certificateKey</code>.</li>
<li><strong>Mô hình etcd được ghi vào tài liệu thiết kế</strong> và đổi nó là một dự án, không phải thao tác lặt vặt; nhiều đội chọn stacked cho cụm vừa, external khi đã có đội phụ trách etcd hoặc yêu cầu cô lập đĩa.</li>
<li><strong>Nâng cấp theo lịch</strong> (mỗi bản minor được vá khoảng một năm): từng control plane một, rồi worker, có change request và cửa sổ bảo trì (chương 3). <strong>Sao lưu etcd tự động ra ngoài cụm và diễn tập khôi phục định kỳ</strong> (chương 4); <strong>cảnh báo</strong> khi mất quorum, khi một thành viên etcd rớt, khi chứng chỉ sắp hết hạn trên <em>từng</em> control plane (chương 5).</li>
<li><strong>Quyền:</strong> chỉ vài người có <code>cluster-admin</code> và SSH vào control plane; lối vào khẩn cấp được ghi lại. Khoá <code>certificateKey</code> sinh lúc cần, dùng ngay, không lưu.</li>
<li><strong>Runbook</strong> cho "một control plane không phản hồi": kiểm LB và <code>/healthz</code>, kiểm etcd member, kiểm đĩa, rồi quyết định sửa hay thay máy (chương 10).</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp gì?</strong> Thường là được giao <em>đọc</em>: tìm control plane endpoint của cụm (<code>kubectl config view</code> hoặc đọc kubeconfig), đếm node có vai control plane, xem <code>member list</code>, và đối chiếu với tài liệu thiết kế; hoặc theo runbook, tắt thử một control plane ở cụm nháp và xác nhận <code>kubectl</code> vẫn chạy. Biết "tên endpoint → load balancer → ba apiserver → etcd quorum" là đủ để làm tốt phần đó.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): nhà cung cấp chạy control plane nhiều bản và lo etcd; bạn không có <code>/etc/kubernetes</code> hay <code>kubeadm join --control-plane</code>. Việc còn lại của đội: nâng cấp phiên bản, add-on, quota, lập lịch, mạng (EKS học kỹ ở khoá <code>aws-devops-pro</code>, đang soạn).</li>
</ul>
<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ tự soạn theo phong cách CKA: đề ngắn, có thời gian gợi ý, làm bằng lệnh. Tự làm <em>trước</em> khi đọc lời giải. (Đề cương CKA hiện hành có mục control plane sẵn sàng cao; bài này luyện tay chứ không đoán đề.)</p>
<div class="callout warn"><p><strong>Tác vụ A (gợi ý 8 phút).</strong> Tệp <code>/root/de-nop.yaml</code> là cấu hình kubeadm cho cụm HA nhưng có lỗi. Sửa để: (1) <code>controlPlaneEndpoint</code> là <code>cp.labflow.lab:6443</code>; (2) etcd ngoài có đủ ba endpoint https <code>10.0.0.21–23</code>; (3) giữ nguyên <code>podSubnet</code> và ba trường chứng chỉ; (4) chứng minh tệp hợp lệ.</p></div>
<pre><code class="language-bash">vim /root/de-nop.yaml
#   controlPlaneEndpoint: "cp.labflow.lab:6443"
#   etcd.external.endpoints: thêm - https://10.0.0.23:2379
kubeadm config validate --config /root/de-nop.yaml; echo "exit=$?"
grep -n "controlPlaneEndpoint" /root/de-nop.yaml
grep -c "https://10.0.0" /root/de-nop.yaml</code></pre>
<div class="callout ok"><p><strong>Chấm:</strong> <code>validate</code> trả <code>exit=0</code>; có đúng dòng <code>controlPlaneEndpoint</code> mới; <code>grep -c</code> trả 3 (ba endpoint etcd). Sai hay gặp: để endpoint là IP của cp1, thêm endpoint kiểu <code>http://</code>, sửa <code>podSubnet</code> khi gõ. Bộ chấm mô phỏng của bài (<code>06-cham-de.mjs</code>) áp năm yêu cầu lên tệp nộp sai và tệp lời giải mẫu:</p></div>
<pre><code class="language-bash">node chay/cka-2-5-ha-control-plane/06-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm của bài; quy tắc kiểm do bài tự đặt theo đề luyện bên dưới.

# chay/cka-2-5-ha-control-plane/de-nop-sai.yaml
  TRƯỢT 1. controlPlaneEndpoint là cp.labflow.lab:6443
  TRƯỢT 2. endpoint không trùng địa chỉ cp1 (R2)
  TRƯỢT 3. etcd external có 3 endpoint https (R3a, R3b)
  ĐẠT  4. đủ caFile/certFile/keyFile (R3c)
  ĐẠT  5. podSubnet vẫn 10.244.0.0/16
  =&gt; 2/5 yêu cầu

# chay/cka-2-5-ha-control-plane/de-loi-giai.yaml
  ĐẠT  1. controlPlaneEndpoint là cp.labflow.lab:6443
  ĐẠT  2. endpoint không trùng địa chỉ cp1 (R2)
  ĐẠT  3. etcd external có 3 endpoint https (R3a, R3b)
  ĐẠT  4. đủ caFile/certFile/keyFile (R3c)
  ĐẠT  5. podSubnet vẫn 10.244.0.0/16
  =&gt; 5/5 yêu cầu</div>
<div class="callout warn"><p><strong>Tác vụ B (gợi ý 8 phút).</strong> Cụm HA đã chạy từ hôm qua (hơn hai giờ). Thêm máy <code>cp3</code> làm control plane thứ ba. Chỉ được dùng lệnh kubeadm; không sao chép chứng chỉ bằng tay.</p></div>
<pre><code class="language-bash"># trên một control plane đang chạy (cp1)
sudo kubeadm init phase upload-certs --upload-certs        # in certificate key MỚI
sudo kubeadm token create --print-join-command             # token mới + hash

# trên cp3: ghép hai kết quả
sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; &#92;
  --discovery-token-ca-cert-hash sha256:&lt;hash&gt; &#92;
  --control-plane --certificate-key &lt;key-mới&gt;

# kiểm trên cp1
kubectl get nodes
kubectl -n kube-system get pods | grep cp3</code></pre>
<div class="callout ok"><p><strong>Chấm:</strong> <code>cp3</code> có vai <code>control-plane</code> và <code>Ready</code>; có pod <code>etcd-cp3</code> và <code>kube-apiserver-cp3</code>. Sai hay gặp: dùng lại khoá cũ (hết hạn), bỏ <code>--control-plane</code> (máy thành worker — mô phỏng ở mục 6 gọi đúng lỗi này), join thẳng vào IP cp1 thay vì endpoint.</p></div>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Cụm có ba control plane thì client nói chuyện với cái nào? Vì sao phải đặt <code>--control-plane-endpoint</code>?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> client nói chuyện với một <em>địa chỉ chung</em> — thường là tên DNS trỏ vào load balancer TCP đứng trước ba kube-apiserver; load balancer kiểm sức khoẻ và chuyển tới cái còn sống. <code>--control-plane-endpoint</code> khai địa chỉ đó cho kubeadm, nên kubeconfig và kubelet học địa chỉ chung chứ không phải IP một máy; tên cũng phải nằm trong SAN của chứng chỉ apiserver.</li>
<li><strong>Đào sâu: "Vì sao phải đặt từ lúc init?"</strong> — kubeadm không hỗ trợ nâng cụm một control plane dựng không có endpoint lên HA; mọi client đã nhúng địa chỉ cũ.</li>
<li><strong>Lỗi hay gặp:</strong> trả lời "client nói chuyện với control plane đầu tiên" hoặc nhầm endpoint với <code>--apiserver-advertise-address</code>.</li>
</ul>
<p><strong>Câu 2 (fresher) — "Cụm 3 control plane etcd chung node, hai node chết thì sao?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> etcd còn 1/3 thành viên, dưới quorum (2), nên không bầu được leader và không ghi được; kube-apiserver còn sống nhưng không phục vụ được ghi, <code>kubectl</code> treo hay báo hết thời gian. Pod đang chạy trên worker thường vẫn chạy. Bật lại một máy là có quorum và cụm hồi phục.</li>
<li><strong>Đào sâu: "5 node thì sao?"</strong> — chịu mất 2 (quorum 3).</li>
<li><strong>Lỗi hay gặp:</strong> nói "còn một apiserver nên vẫn chạy bình thường" — quên rằng apiserver cần etcd.</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "Stacked hay external etcd? Anh/chị chọn gì cho cụm của khách?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> mặc định stacked: ít máy, kubeadm lo etcd, đủ cho phần lớn cụm; tối thiểu ba node. Chọn external khi cần cô lập etcd (đĩa riêng, đội riêng, không muốn khởi động lại apiserver ảnh hưởng etcd) và chấp nhận gấp đôi máy cùng PKI phải chuyển (CA etcd và cặp chứng chỉ client). Lưu ý external <em>không</em> làm độ khả dụng "thô" tăng đáng kể — cái nó mang lại là cô lập.</li>
<li><strong>Đào sâu: "Chọn rồi, đổi sau được không?"</strong> — là một dự án di chuyển có rủi ro (cần snapshot, kế hoạch khôi phục), không phải thao tác nhỏ; nên quyết từ thiết kế.</li>
<li><strong>Lỗi hay gặp:</strong> nói "external luôn tốt hơn vì nhiều máy hơn".</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Thiết kế control plane cho một cụm ngân hàng, hai trung tâm dữ liệu — anh/chị lo những gì?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> số lẻ thành viên etcd, trải qua ba miền lỗi (hai trung tâm dữ liệu thì mất một bên là mất quorum nếu bên đó giữ đa số — nên cần miền thứ ba hoặc nhân chứng); độ trễ mạng giữa các thành viên ảnh hưởng tốc độ ghi; load balancer có dự phòng; sao lưu etcd ra ngoài và diễn tập khôi phục; nâng cấp từng control plane có kiểm giữa chừng; cảnh báo quorum và chứng chỉ; quyền truy cập và khoá etcd được kiểm soát.</li>
<li><strong>Đào sâu: "Hai trung tâm dữ liệu, ba thành viên: đặt thế nào?"</strong> — hai bên một và hai thì mất bên có hai thành viên là mất quorum; nghĩa là cần thiết kế thừa nhận điều đó hoặc thêm miền thứ ba.</li>
<li><strong>Lỗi hay gặp:</strong> trả lời bằng danh sách công cụ mà không nói quorum, miền lỗi và khôi phục.</li>
</ul>
<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><strong>Bài 2.6 (lab chương 2)</strong>: dựng lại cụm HA bằng tệp trong Git và nộp mốc dự án — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">2.6</a>.</li>
<li><strong>Chương 3</strong> — HA đổi cách nâng cấp: các kube-apiserver lệch nhau tối đa một bản minor trong cụm HA, nâng từng control plane một (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</li>
<li><strong>Chương 4</strong> — snapshot và khôi phục etcd, diễn tập (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</li>
<li><strong>Chương 5</strong> — mỗi control plane có chứng chỉ riêng; gia hạn phải làm trên từng máy (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
<li><strong>Bài 10.3</strong> — gỡ lỗi khi một control plane hỏng: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li><strong>Khoá khác</strong>: Raft và bầu leader sâu hơn ở <a href="/courses/distributed-systems">distributed-systems</a> (đang soạn); dựng 5 máy bằng mã ở <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (đang soạn); cảnh báo và đồng hồ đo ở <a href="/courses/observability-monitoring">observability-monitoring</a>; xử lý sự cố ở <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên máy bạn: chạy <code>node chay/cka-2-5-ha-control-plane/01-kiem-cau-hinh-ha.mjs</code>; mở <code>ha-hong.yaml</code> và sửa từng lỗi theo dòng báo cho tới khi tệp không còn lỗi; chạy lại và ghi con số "điểm cần sửa" còn lại.</li>
<li>Chạy <code>02-topology.mjs</code>, đổi <code>p</code> thành <code>0.05</code> và thêm trường hợp <code>['stacked', 7]</code> vào <code>cases</code>; ghi lại xác suất tê liệt của 3, 5, 7 máy và tự nhận xét: tăng từ 5 lên 7 còn đáng không?</li>
<li>Trên ba máy ảo: làm đúng chuỗi ở mục 7 (bước A–E). Chụp (hoặc dán) kết quả <code>member list</code> và <code>get lease</code>.</li>
<li>Tuỳ chọn: chạy <code>05-join-plan.mjs</code>, thêm hai tình huống của riêng bạn vào <code>ke-hoach-join.yaml</code> và xem bộ mô phỏng nói gì.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-…</code> báo 0 điểm cần sửa cho tệp bạn đã sửa; bạn nêu được vì sao stacked 2 cp tệ hơn 1 cp bằng số trong output của <code>02-…</code>; và trên cụm của bạn <code>kubectl get nodes</code> hiện ba node control-plane Ready, <code>member list</code> có ba hàng, và <code>kubectl</code> vẫn chạy khi tắt một control plane.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">High availability — HA (sẵn sàng cao)</span><span class="v">Cụm vẫn phục vụ khi một phần máy hỏng; ở đây: nhiều control plane + etcd có quorum + endpoint chung.</span></div>
  <div class="kv"><span class="k">Control plane endpoint (địa chỉ chung của control plane)</span><span class="v">IP hoặc tên DNS (kèm cổng) mà mọi client dùng; với HA là địa chỉ của load balancer.</span></div>
  <div class="kv"><span class="k">Load balancer (bộ cân bằng tải)</span><span class="v">Máy/dịch vụ chia kết nối tới các apiserver còn khoẻ; trước apiserver dùng loại chuyển tiếp TCP.</span></div>
  <div class="kv"><span class="k">Stacked etcd (etcd chung node)</span><span class="v">Mỗi node control plane chạy thêm một thành viên etcd; mặc định của kubeadm.</span></div>
  <div class="kv"><span class="k">External etcd (etcd tách riêng)</span><span class="v">etcd chạy trên máy riêng; control plane nối bằng endpoint https và cặp chứng chỉ client.</span></div>
  <div class="kv"><span class="k">Quorum (đa số tối thiểu)</span><span class="v">Số thành viên etcd phải sống để ghi được: ⌊n/2⌋+1 — 3 thành viên cần 2, 5 cần 3.</span></div>
  <div class="kv"><span class="k">certificate key (khoá chứng chỉ)</span><span class="v">Chuỗi hex (khoá AES 32 byte) giải mã chứng chỉ chung do <code>--upload-certs</code> đưa lên; hết hạn sau 2 giờ; phải giữ bí mật.</span></div>
  <div class="kv"><span class="k">Failed coupling (ghép chung nên hỏng chung)</span><span class="v">Rủi ro của stacked: một máy chết mất cả vai control plane lẫn vai thành viên etcd.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Control plane duy nhất là điểm lỗi đơn: nó chết thì cụm không thay đổi được gì; ba control plane + etcd có quorum + một endpoint chung là cách của kubeadm.</li>
<li><code>--control-plane-endpoint</code> (<code>controlPlaneEndpoint</code>) phải đặt từ lệnh init đầu tiên, nên là tên DNS, tên đó phải có trong SAN của chứng chỉ apiserver; kubeadm không hỗ trợ nâng cụm dựng không có nó lên HA.</li>
<li>Load balancer chuyển TCP và kiểm sức khoẻ (cổng 6443 hoặc <code>/healthz</code>) tới apiserver khoẻ; bản thân nó cũng cần dự phòng (IP ảo hoặc LB của cloud).</li>
<li>Thêm control plane bằng <code>kubeadm join … --control-plane --certificate-key …</code>: từng máy một; khoá và Secret <code>kubeadm-certs</code> hết hạn sau 2 giờ; khoá phải giữ bí mật; quên <code>--control-plane</code> thì máy thành worker mà không báo lỗi.</li>
<li>Stacked (mặc định, tối thiểu 3 máy) đơn giản nhưng ghép chung; external (tối thiểu 3+3 máy) mua sự cô lập, không mua "nhiều chín hơn"; số thành viên etcd luôn lẻ — hai control plane tệ hơn một.</li>
<li>HA chống hỏng độc lập, không chống thay đổi chung hay xoá nhầm: vẫn cần nâng cấp từng máy và sao lưu etcd ra ngoài cụm.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available Clusters with kubeadm</span><span class="lc-sub">Trang gốc của bài: load balancer, init --upload-certs, join --control-plane, chép chứng chỉ tay.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/ha-topology/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Options for Highly Available Topology</span><span class="lc-sub">Stacked và external: ưu, nhược, số máy tối thiểu.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/setup-ha-etcd-with-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Set up a highly available etcd cluster with kubeadm</span><span class="lc-sub">Dựng ba máy etcd riêng và chép ba tệp chứng chỉ sang control plane.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">kubeadm join (reference)</span><span class="lc-sub">Các phase của join, cờ <code>--control-plane</code> và <code>--certificate-key</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubeadm/blob/main/docs/ha-considerations.md" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">kubeadm: HA considerations (keepalived, HAProxy, kube-vip)</span><span class="lc-sub">Ví dụ cấu hình load balancer dự phòng do cộng đồng kubeadm duy trì.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, gồm Reddit "Pi-Day" 14/03/2023 và Datadog 08/03/2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: Cross-check the cluster build dossier + 🛠 Project milestone 2|||2.6 — 🧪 Lab 2: Kiểm chéo hồ sơ dựng cụm + 🛠 Mốc dự án 2",
      slug: "cka-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 2: chạy bộ kiểm chéo 13 quy tắc trên hồ sơ dựng cụm kubeadm, tìm 13 lỗi trong bản hỏng, sắp lại sổ tay dựng cụm bằng máy trạng thái, dùng openssl và kubectl thật để thấy tên phụ thiếu trong SAN (alias của load balancer) bị từ chối ra sao, còn endpoint thì kubeadm tự thêm, rồi dựng cụm ba node thật với tệp cấu hình trong Git — Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Lab + Project milestone 2</span>
<h2>Building the LabFlow cluster from a dossier kept in Git: cross-check all five lessons of chapter 2 before typing kubeadm init, then hand in project milestone 2</h2>
<p class="lead">The five lessons of chapter 2 taught the pieces one at a time: preparing nodes, <code>init</code> and <code>join</code>, the CNI, the configuration file, and a highly available control plane. This lab puts the pieces together. You will run a cross-checker (13 checks) over a "cluster-build dossier", find 13 faults in a broken copy, re-order a build runbook that has the wrong sequence, use real openssl to see how an apiserver certificate that lacks the endpoint name gets rejected — and then build a real kubeadm cluster on your three virtual machines with the configuration file kept in Git. That is project milestone 2 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-2-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-2-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in chapter 2: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">lesson 2.1</a> (swap, kernel modules, sysctl, containerd and the cgroup driver), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">lesson 2.2</a> (init, join, tokens, the discovery hash), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">lesson 2.3</a> (why nodes stay NotReady until a CNI exists, the pod range), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">lesson 2.4</a> (the v1beta4 configuration file) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">lesson 2.5</a> (controlPlaneEndpoint and HA). The application foundation — Pods, Deployments, the cluster architecture — is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>. This lab does NOT teach them again: it uses all five at once, and every check names the lesson it belongs to — where you stumble, go back to exactly that lesson.</p></div>
<h3>1. The brief: a ticket in your first internship week</h3>
<p class="note-ct">An illustrative scenario (not a real event): the mentor on a customer project that self-hosts Kubernetes gives a DevOps intern a ticket — "Build a three-node lab cluster with kubeadm for the team. I do not want to see you type commands on a machine and forget them: everything must be files in Git so someone else can rebuild it. Before you run <code>kubeadm init</code>, send me a check of the dossier. When it is built, hand in evidence: three nodes Ready, CoreDNS running, the kubeconfig pointing at the endpoint, and the tag moc-2." This is typical first-week work: build on a staging environment, have someone review the dossier, and evidence beats the promise "I finished it".</p>
<p>You will do eight jobs. Each revises part of chapter 2:</p>
<table><thead><tr><th>Lesson</th><th>What you learned</th><th>Check in this lab</th></tr></thead><tbody>
<tr><td>2.1</td><td>swap off; <code>overlay</code> + <code>br_netfilter</code>; two sysctls; containerd and kubelet on the same cgroup driver; version skew</td><td><code>01</code> R01–R05; <code>04</code> M2</td></tr>
<tr><td>2.2</td><td>init/join; tokens live 24 hours; secrets stay out of Git; criSocket matches the runtime</td><td><code>01</code> R06, R07, R13; <code>02</code> (the whole runbook)</td></tr>
<tr><td>2.3</td><td>no CNI means NotReady nodes and Pending CoreDNS; pod range must not overlap and must match the CNI</td><td><code>01</code> R09, R10; <code>02</code> step cni; <code>04</code> M3, M4</td></tr>
<tr><td>2.4</td><td>v1beta4; extraArgs is a list; certificate SANs; <code>kubeadm config validate</code></td><td><code>01</code> R08, R12; <code>03</code>; <code>04</code> M9</td></tr>
<tr><td>2.5</td><td>controlPlaneEndpoint is a dedicated name, the kubeconfig points at it</td><td><code>01</code> R11; <code>03</code>; <code>04</code> M5, M6</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the good dossier</span><span class="lz-d"><code>01</code> on <code>tot/</code>: 23 checks, 0 faults</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the faults</span><span class="lz-d"><code>01</code> on <code>hong/</code>: find all 13</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Order the build</span><span class="lz-d"><code>02</code>: a state machine runs the good and the broken runbook</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Certificates and kubeconfig</span><span class="lz-d"><code>03</code>: real openssl + kubectl</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Build for real</span><span class="lz-d">three VMs: validate → init → CNI → join</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Measure, grade, hand in</span><span class="lz-d"><code>04</code> grades the dossier you measured; tag <code>moc-2</code></span></div>
</div>
<div class="callout ok"><p><strong>Requirements to run the code in this lesson:</strong> Node 22 or later, <code>openssl</code> and <code>kubectl</code> on your PATH (the client part is enough — the <code>kubectl config</code> commands here never talk to a cluster), and the <code>js-yaml</code> package (<code>npm install js-yaml@4</code> in your working folder). The code is written with the lesson repository's paths <code>chay/cka-2-6-lab/…</code>; on your machine keep the same structure (or change the paths) inside a folder <code>labflow-cluster/moc2</code>. Output shown was produced on the authoring machine (macOS arm64, Node 26.8.1, kubectl v1.34.1, openssl 4.1.0, on 10 December 2026) — your machine will differ in dates and key material but the shape is the same. Section 8 runs on your three virtual machines (<code>cp1</code>, <code>w1</code>, <code>w2</code> — see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>).</p></div>
<h3>✅ Required tasks</h3>
<ol>
<li>Save <code>lib.mjs</code> and <code>01-kiem-ho-so.mjs</code>. In your README write 3–4 lines: what each check R01–R13 protects and which lesson of chapter 2 it belongs to.</li>
<li>Run <code>01</code> on <code>hong/</code> (output in section 4). For EACH ✗ line write one sentence "the symptom I would see on the cluster" and one sentence "where I fix it". Only then compare with the solution at the end.</li>
<li>Run <code>02-runbook-sim.mjs</code> on <code>runbook-hong.yaml</code>: name the FOUR root causes among the six ✗ lines and fix the file into <code>runbook-cua-toi.yaml</code> until it reports 0 faults.</li>
<li>Run <code>03-pki-san.mjs</code>; explain in your own words why the certificate built from <code>hong/</code> gives "hostname mismatch" for the alias <code>api.labflow.lab</code> yet still matches the endpoint address and <code>kubernetes.default.svc</code> (hint: which names does kubeadm add by itself, and which not?).</li>
<li>Build the real cluster on the three virtual machines (section 8) from your own <code>kubeadm.yaml</code>; every configuration file lives in Git, with no token and no <code>certificateKey</code>.</li>
<li>Fill in <code>ho-so-moc2.yaml</code> from real measurements and run <code>04-cham-moc2.mjs</code> until it scores 10/10.</li>
<li>Do the two CKA-style tasks in section 10 within the suggested time.</li></ol>
<h3>2. What a build dossier is, and why cross-check</h3>
<p>A <strong>build dossier</strong> here is three files side by side in Git: <code>nodes.yaml</code> (a snapshot of the three machines: swap, modules, sysctl, versions), <code>kubeadm.yaml</code> (the kubeadm configuration, lesson 2.4) and <code>calico-installation.yaml</code> (the CNI configuration, lesson 2.3). Each file can be "valid" on its own — correct YAML, readable by kubeadm — and still be broken when combined: Calico hands out pod addresses from one range while kubeadm declared another; containerd uses <code>cgroupfs</code> while the kubelet uses <code>systemd</code>. A <strong>cross-check</strong> puts the sheets side by side and asks "do the places where they must agree actually agree?". Analogy: the building's management holds three blueprints — electrical, plumbing, rooms. Each is beautiful alone, but if a pipe runs through the spot where the room plan puts the electrical cabinet, someone has to knock down a wall after it is built.</p>
<p>The <code>nodes.yaml</code> below is a <em>snapshot invented by this lesson</em> (not read from a real machine); on your machine each field comes from one command in section 8. This is the first node (the others have the same shape). Notice the <code>clientNames</code> field: the <em>extra</em> name (the DNS alias of a public load balancer) that clients will call — kubeadm cannot know this name, so it must be in <code>certSANs</code> (rule R12 below, and section 6):</p>
<pre><code class="language-yaml"># Ảnh chụp ba node của cụm LabFlow — do bài TỰ ĐẶT để mô phỏng (không đọc từ máy thật).
# Trên máy của bạn, mỗi trường lấy bằng một lệnh (xem mục 7 của bài).
apiserverVersion: 1.37.4
nodeNetwork: 10.0.0.0/24
# Tên KHÁC mà client sẽ gọi apiserver (alias DNS của load balancer công khai). kubeadm không tự biết tên này nên nó phải nằm trong certSANs.
clientNames: [api.labflow.lab]
nodes:
  - name: cp1
    role: control-plane
    ip: 10.0.0.11
    swapOn: false
    modules: [overlay, br_netfilter]
    sysctl: { net.ipv4.ip_forward: 1, net.bridge.bridge-nf-call-iptables: 1 }
    containerd: { SystemdCgroup: true, runtimeSocket: "unix:///run/containerd/containerd.sock" }
    versions: { kubelet: 1.37.4, kubeadm: 1.37.4, kubectl: 1.37.4 }</code></pre>
<p>And the kubeadm configuration for milestone 2: ONE control plane, but with <code>controlPlaneEndpoint</code> set from day one (lesson 2.5 explains why it must happen now and not later). Notice the three places the checks will compare: <code>podSubnet</code>, <code>controlPlaneEndpoint</code> and <code>certSANs</code>.</p>
<pre><code class="language-yaml"># Tệp cấu hình kubeadm của cụm LabFlow cho Mốc 2: MỘT control plane, nhưng đã đặt controlPlaneEndpoint từ đầu (bài 2.5).
# KHÔNG đặt token hay certificateKey vào tệp này: tệp nằm trong Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
etcd:
  local:
    dataDir: /var/lib/etcd
apiServer:
  certSANs:
    - cp.labflow.lab
    - cp1
    - 10.0.0.11
    - api.labflow.lab   # alias của load balancer công khai: kubeadm không tự thêm tên này
  extraArgs:
    - name: event-ttl
      value: 2h
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd</code></pre>
<p>The Calico part of the same dossier — its <code>cidr</code> must equal the <code>podSubnet</code> above:</p>
<pre><code class="language-yaml">apiVersion: operator.tigera.io/v1
kind: Installation
metadata:
  name: default
spec:
  calicoNetwork:
    ipPools:
      - name: default-ipv4-ippool
        blockSize: 26
        cidr: 10.244.0.0/16
        encapsulation: VXLANCrossSubnet</code></pre>
<h3>3. Starter code 1 — 01-kiem-ho-so.mjs: thirteen cross-checks</h3>
<p><code>lib.mjs</code> reads the three files with js-yaml and runs 13 rules; <code>01-kiem-ho-so.mjs</code> prints the result. Here are three representative rules — each is a comparison between two places (read <code>cd === kubeletDriver</code>, <code>cidrs.includes(pod)</code> and <code>host !== adv</code> closely):</p>
<pre><code class="language-javascript">  const kubeletDriver = kc.cgroupDriver ?? 'systemd'; // giả định của bài khi tệp không ghi rõ (tệp mẫu luôn ghi rõ)
  …
    const cd = n.containerd.SystemdCgroup ? 'systemd' : 'cgroupfs';
    add('R04', '2.1', cd === kubeletDriver, cd === kubeletDriver ? &#96;&#36;{n.name}: containerd và kubelet cùng dùng &#36;{cd}&#96; : &#96;&#36;{n.name}: containerd dùng &#36;{cd} nhưng kubelet dùng &#36;{kubeletDriver} — hai bên đọc hai bản nội quy&#96;);
  …
  const cidrs = (calico.spec?.calicoNetwork?.ipPools ?? []).map((p) =&gt; p.cidr);
  add('R10', '2.3', cidrs.includes(pod), cidrs.includes(pod) ? &#96;Calico cidr &#36;{pod} khớp podSubnet&#96; : &#96;Calico cidr &#36;{cidrs.join(', ')} khác podSubnet &#36;{pod} — pod nhận địa chỉ ngoài dải mà kubeadm đã khai&#96;);
  …
  const ep = cc.controlPlaneEndpoint, host = hostOf(ep), adv = init.localAPIEndpoint?.advertiseAddress;
  const ipNode = nodes.nodes.some((n) =&gt; n.ip === host);
  add('R11', '2.5', !!ep &amp;&amp; host !== adv &amp;&amp; !ipNode, !ep ? 'chưa có controlPlaneEndpoint — kubeadm không hỗ trợ nâng cụm này lên HA về sau' : (host === adv || ipNode) ? &#96;endpoint &#36;{ep} là địa chỉ của chính một node — không có chỗ đặt load balancer&#96; : &#96;endpoint &#36;{ep} là một tên riêng, không phải IP của node nào&#96;);</code></pre>
<p>Rule <code>R12</code> (SAN) has two halves, and both are <strong>this lesson's own rules</strong>, not kubeadm checks. The <em>real</em> half: every <em>extra</em> name clients will call (a DNS alias, a VIP, a load balancer's public IP — listed in <code>clientNames</code>) must be in <code>certSANs</code>, because kubeadm cannot know them; if missing, a client calling that name hits an x509 mismatch. The <em>defensive</em> half: the lesson asks you to write the <code>controlPlaneEndpoint</code> host and the <code>advertiseAddress</code> into <code>certSANs</code> so the dossier describes itself, even though kubeadm always adds those two (and the node name) to the certificate itself — missing these two names does <strong>not</strong> make a real kubeadm hit a mismatch. The other rules follow the documentation pages named in the first line of the output. Run it on the good dossier:</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/01-kiem-ho-so.mjs chay/cka-2-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/container-runtimes/ , kubernetes.io/releases/version-skew-policy/ , kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/ . R12 là quy tắc của bài.
Bỏ qua: không đọc máy thật (nodes.yaml là ảnh chụp bài tự đặt), không chạy kubeadm preflight, không kiểm mạng giữa node.
Thư mục: chay/cka-2-6-lab/tot
  đọc được: InitConfiguration (kubeadm.k8s.io/v1beta4)
  đọc được: ClusterConfiguration (kubeadm.k8s.io/v1beta4)
  đọc được: KubeletConfiguration (kubelet.config.k8s.io/v1beta1)
  đọc được: Installation default (operator.tigera.io/v1)
  đọc được: nodes.yaml với 3 node (cp1, w1, w2)

✓ R01 [bài 2.1] cp1: swap tắt
✓ R02 [bài 2.1] cp1: đủ overlay + br_netfilter
✓ R03 [bài 2.1] cp1: sysctl ip_forward và bridge-nf-call-iptables = 1
✓ R04 [bài 2.1] cp1: containerd và kubelet cùng dùng systemd
✓ R05 [bài 2.1] cp1: kubelet 1.37.4, kubectl 1.37.4 trong giới hạn lệch phiên bản với apiserver 1.37.4
✓ R01 [bài 2.1] w1: swap tắt
✓ R02 [bài 2.1] w1: đủ overlay + br_netfilter
✓ R03 [bài 2.1] w1: sysctl ip_forward và bridge-nf-call-iptables = 1
✓ R04 [bài 2.1] w1: containerd và kubelet cùng dùng systemd
✓ R05 [bài 2.1] w1: kubelet 1.37.4, kubectl 1.37.4 trong giới hạn lệch phiên bản với apiserver 1.37.4
✓ R01 [bài 2.1] w2: swap tắt
✓ R02 [bài 2.1] w2: đủ overlay + br_netfilter
✓ R03 [bài 2.1] w2: sysctl ip_forward và bridge-nf-call-iptables = 1
✓ R04 [bài 2.1] w2: containerd và kubelet cùng dùng systemd
✓ R05 [bài 2.1] w2: kubelet 1.37.4, kubectl 1.36.9 trong giới hạn lệch phiên bản với apiserver 1.37.4
✓ R06 [bài 2.2] criSocket unix:///run/containerd/containerd.sock khớp runtime trên cp1
✓ R07 [bài 2.2] tệp không chứa token hay certificateKey
✓ R08 [bài 2.4] apiVersion v1beta4 và extraArgs đúng dạng danh sách
✓ R09 [bài 2.3] podSubnet 10.244.0.0/16, serviceSubnet 10.96.0.0/12, mạng node 10.0.0.0/24 không đè nhau
✓ R10 [bài 2.3] Calico cidr 10.244.0.0/16 khớp podSubnet
✓ R11 [bài 2.5] endpoint cp.labflow.lab:6443 là một tên riêng, không phải IP của node nào
✓ R12 [bài 2.4] certSANs có mọi tên phụ client sẽ gọi, và ghi rõ endpoint + địa chỉ advertise
✓ R13 [bài 2.2] tên node cp1 và kubernetesVersion v1.37.4 khớp hồ sơ

Tổng kết: 23 phép kiểm, 0 lỗi</div>
<p>Remember this is a <strong>simulation</strong>: it keeps the rules named in the first line and <em>ignores</em> real machines, the network between nodes, disks and clocks. 23 ticks mean the dossier is consistent, not that the cluster will build (section 12 spells this out). The table lists the 13 rules and what they protect — read the last column as "if I skip it, what will I see":</p>
<table><thead><tr><th>Rule</th><th>Lesson</th><th>Compares</th><th>If skipped, you will see</th></tr></thead><tbody>
<tr><td>R01</td><td>2.1</td><td>node swap ↔ the default <code>failSwapOn</code></td><td>the kubelet refuses to start; the node never joins</td></tr>
<tr><td>R02</td><td>2.1</td><td>node kernel modules ↔ what cluster networking needs</td><td>missing <code>br_netfilter</code>: bridged packets skip iptables, Services misbehave</td></tr>
<tr><td>R03</td><td>2.1</td><td>node sysctls ↔ required value 1</td><td><code>ip_forward=0</code>: kubeadm preflight refuses; pods cannot route between networks</td></tr>
<tr><td>R04</td><td>2.1</td><td>containerd (<code>SystemdCgroup</code>) ↔ kubelet (<code>cgroupDriver</code>)</td><td>the two manage cgroups in different ways; flaky pods, kubelet and containerd disagree</td></tr>
<tr><td>R05</td><td>2.1</td><td>kubelet/kubectl versions ↔ apiserver</td><td>kubelet newer than the apiserver or more than 3 minors older: outside the supported policy</td></tr>
<tr><td>R06</td><td>2.2</td><td><code>criSocket</code> in the config ↔ the runtime's real socket</td><td>init/join cannot reach the runtime; fails at preflight</td></tr>
<tr><td>R07</td><td>2.2</td><td>file contents ↔ the rule "secrets stay out of Git"</td><td>a token or <code>certificateKey</code> sits in Git history forever</td></tr>
<tr><td>R08</td><td>2.4</td><td>shape of <code>extraArgs</code> ↔ the v1beta4 schema</td><td>kubeadm rejects the file (or reads it wrongly) — a v1beta3-style syntax error</td></tr>
<tr><td>R09</td><td>2.3</td><td>podSubnet ↔ serviceSubnet ↔ node network</td><td>overlapping ranges: wrong routing, pod-to-Service or pod-to-node traffic goes astray</td></tr>
<tr><td>R10</td><td>2.3</td><td>podSubnet (kubeadm) ↔ Calico cidr</td><td>kubeadm hands nodes one range while Calico assigns addresses from another</td></tr>
<tr><td>R11</td><td>2.5</td><td>endpoint ↔ the address of one node itself</td><td>a load balancer cannot be added later; the kubeconfig is glued to one machine</td></tr>
<tr><td>R12</td><td>2.4</td><td>certSANs ↔ the <em>extra</em> names clients will call (LB alias/VIP/public IP), plus endpoint and advertise written out</td><td>a missing extra name: x509 hostname/IP mismatch when a client calls that name (section 6). A missing endpoint/advertise only breaks this lesson's defensive rule — kubeadm still adds those two itself</td></tr>
<tr><td>R13</td><td>2.2</td><td>node name + kubernetesVersion ↔ the machine dossier</td><td>control-plane images of a different version than the installed kubelet; node name not as planned</td></tr>
</tbody></table>
<h3>4. Fault-finding exercise: the thirteen faults of hong/</h3>
<p>The <code>hong/</code> folder has the same three files, but each rule is violated exactly once. Run the checker; the ✓ lines are trimmed below for brevity (replaced by a <code>…</code> line). <strong>Do not open the solution yet</strong>: for each ✗ write "what I would see" and "where I fix it" first.</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/01-kiem-ho-so.mjs chay/cka-2-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/container-runtimes/ , kubernetes.io/releases/version-skew-policy/ , kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/ . R12 là quy tắc của bài.
Bỏ qua: không đọc máy thật (nodes.yaml là ảnh chụp bài tự đặt), không chạy kubeadm preflight, không kiểm mạng giữa node.
Thư mục: chay/cka-2-6-lab/hong
…

…
✗ R01 [bài 2.1] w1: swap đang bật, failSwapOn mặc định true → kubelet từ chối chạy
…
✗ R04 [bài 2.1] w1: containerd dùng cgroupfs nhưng kubelet dùng systemd — hai bên đọc hai bản nội quy
…
✗ R02 [bài 2.1] w2: thiếu module nhân br_netfilter
✗ R03 [bài 2.1] w2: sysctl net.ipv4.ip_forward=0 (cần 1)
…
✗ R05 [bài 2.1] w2: kubelet 1.38.0 MỚI hơn apiserver 1.37.4
✗ R06 [bài 2.2] criSocket unix:///var/run/cri-dockerd.sock khác socket containerd thật trên cp1 (unix:///run/containerd/containerd.sock)
✗ R07 [bài 2.2] tệp chứa certificateKey — bí mật, không được vào Git
✗ R08 [bài 2.4] extraArgs của apiServer đang là bản đồ tên: giá trị (kiểu v1beta3); v1beta4 cần danh sách {name, value}
✗ R09 [bài 2.3] podSubnet 10.0.0.0/16 đè mạng node 10.0.0.0/24
✗ R10 [bài 2.3] Calico cidr 192.168.0.0/16 khác podSubnet 10.0.0.0/16 — pod nhận địa chỉ ngoài dải mà kubeadm đã khai
✗ R11 [bài 2.5] endpoint 10.0.0.11:6443 là địa chỉ của chính một node — không có chỗ đặt load balancer
✗ R12 [bài 2.4] certSANs thiếu api.labflow.lab — tên client sẽ gọi mà kubeadm KHÔNG tự thêm (lỗi x509 mismatch thật); chưa ghi 10.0.0.11 (quy tắc phòng thủ của bài; kubeadm vẫn tự thêm nên riêng điều này không gây mismatch)
✗ R13 [bài 2.2] kubernetesVersion v1.36.9 khác phiên bản apiserver dự định v1.37.4

Tổng kết: 23 phép kiểm, 13 lỗi — các quy tắc lỗi: R01 R04 R02 R03 R05 R06 R07 R08 R09 R10 R11 R12 R13</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — One ✗ line is not the whole problem.</strong> R09 (podSubnet overlaps the node network) and R10 (Calico cidr differs from podSubnet) look like one "wrong pod range" error but are two faults in two places: fix one and forget the other and the checker stays red. Likewise R11 and R12: switching the endpoint to a dedicated name makes kubeadm put that name in the certificate itself, but if the load balancer also has another alias or public IP that clients call, kubeadm cannot know that extra name — without it in certSANs, a client calling it still hits an x509 mismatch. After each fix re-run the whole checker, not just the line you touched.</p></div>
<h3>5. Starter code 2 — 02-runbook-sim.mjs: the build order is a state machine</h3>
<p>A consistent dossier is only half of it. The other half is <strong>order</strong>: which step must finish before which. Below is the ten-step runbook for the LabFlow cluster written as YAML. Each step has a time <code>at</code>, a node <code>on</code> and an action <code>do</code>; the <code>get-nodes</code> and <code>get-coredns</code> steps are checkpoints — they declare what you <em>expect to see</em> (<code>expect</code>).</p>
<pre><code class="language-yaml"># Sổ tay dựng cụm LabFlow (Mốc 2): thứ tự các bước và những gì phải thấy ở các điểm kiểm. Bài tự đặt.
tokenTtl: 24h
steps:
  - { at: 0m,  on: all, do: prep,       note: "chạy chuan-bi-node.sh trên cp1, w1, w2" }
  - { at: 5m,  on: cp1, do: init,       note: "kubeadm init --config kubeadm.yaml" }
  - { at: 8m,  on: cp1, do: kubeconfig, note: "mkdir -p $HOME/.kube &amp;&amp; sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config" }
  - { at: 9m,  on: cp1, do: get-nodes,  expect: { cp1: NotReady }, note: "chưa có CNI: node phải NotReady" }
  - { at: 10m, on: cp1, do: cni,        note: "cài Calico bằng operator (bài 2.3)" }
  - { at: 12m, on: w1,  do: join,       note: "kubeadm join cp.labflow.lab:6443 --token … --discovery-token-ca-cert-hash sha256:…" }
  - { at: 13m, on: w2,  do: join,       note: "như w1" }
  - { at: 15m, on: cp1, do: get-nodes,  expect: { cp1: Ready, w1: Ready, w2: Ready }, note: "đủ ba node Ready" }
  - { at: 16m, on: cp1, do: get-coredns, expect: Running, note: "CoreDNS chạy được khi đã có mạng pod" }
  - { at: 20m, on: cp1, do: git,        note: "git add kubeadm.yaml calico-installation.yaml &amp;&amp; git tag moc-2" }</code></pre>
<p><code>02-runbook-sim.mjs</code> runs the runbook through a small state machine: it knows whether the cluster is initialised, whether kubectl has a kubeconfig, whether a CNI is installed, when the token was created, which nodes are prepared. The rules come from lessons 2.2 and 2.3 (a token lives 24 hours by default; nodes stay NotReady and CoreDNS Pending until a CNI exists) and the page <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a>. It <em>ignores</em> the wait for image pulls and pod start-up (it treats "CNI installed" as "node Ready at once") and every network error.</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/02-runbook-sim.mjs chay/cka-2-6-lab/runbook-tot.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubeadm-join (token mặc định sống 24 giờ).
Bỏ qua: thời gian chờ kéo ảnh và khởi động pod (mô phỏng coi CNI xong là node Ready ngay), mạng giữa node, mọi lỗi ngẫu nhiên.
Sổ tay: chay/cka-2-6-lab/runbook-tot.yaml
✓ bước 1 [ 0m] all prep        chuẩn bị xong cp1, w1, w2
✓ bước 2 [ 5m] cp1 init        init xong, token đầu tiên tạo lúc 5m
✓ bước 3 [ 8m] cp1 kubeconfig  kubectl đã có kubeconfig
✓ bước 4 [ 9m] cp1 get-nodes   thấy cp1=NotReady
✓ bước 5 [10m] cp1 cni         CNI đã cài, mạng pod có
✓ bước 6 [12m] w1  join        w1 đã join (token còn hạn)
✓ bước 7 [13m] w2  join        w2 đã join (token còn hạn)
✓ bước 8 [15m] cp1 get-nodes   thấy cp1=Ready, w1=Ready, w2=Ready
✓ bước 9 [16m] cp1 get-coredns CoreDNS Running
✓ bước 10 [20m] cp1 git         ghi vào Git (mô phỏng không kiểm nội dung tệp)

Tổng kết: 10 bước, 0 lỗi</div>
<p>Notice step 4: right after <code>init</code> and <strong>before</strong> the CNI, the runbook <em>expects</em> <code>cp1=NotReady</code>. Many newcomers panic at NotReady and run <code>kubeadm reset</code>; here it is the correct result (lesson 2.3). Now the broken runbook, with four root causes (and a few consequences):</p>
<pre><code class="language-yaml"># Sổ tay HỎNG — bốn lỗi gốc (và vài lỗi kéo theo). Bài tự đặt.
tokenTtl: 24h
steps:
  - { at: 0m,  on: cp1, do: prep,       note: "chuẩn bị cp1" }
  - { at: 1m,  on: w1,  do: prep,       note: "chuẩn bị w1 (quên w2)" }
  - { at: 5m,  on: cp1, do: init,       note: "kubeadm init --config kubeadm.yaml" }
  - { at: 6m,  on: cp1, do: cni,        note: "cài Calico ngay (chưa sao chép admin.conf)" }
  - { at: 8m,  on: cp1, do: kubeconfig, note: "sao chép admin.conf" }
  - { at: 9m,  on: cp1, do: get-nodes,  expect: { cp1: Ready }, note: "mong node Ready" }
  - { at: 10m, on: cp1, do: init,       note: "chạy lại init vì tưởng hỏng" }
  - { at: 11m, on: w2,  do: join,       note: "w2 vào cụm" }
  - { at: 26h, on: w1,  do: join,       note: "hôm sau mới cho w1 vào, vẫn dùng token cũ" }
  - { at: 26h, on: cp1, do: get-coredns, expect: Running, note: "kiểm CoreDNS" }</code></pre>
<pre><code class="language-bash">node chay/cka-2-6-lab/02-runbook-sim.mjs chay/cka-2-6-lab/runbook-hong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubeadm-join (token mặc định sống 24 giờ).
Bỏ qua: thời gian chờ kéo ảnh và khởi động pod (mô phỏng coi CNI xong là node Ready ngay), mạng giữa node, mọi lỗi ngẫu nhiên.
Sổ tay: chay/cka-2-6-lab/runbook-hong.yaml
…
✗ bước 4 [ 6m] cp1 cni         kubectl chưa có kubeconfig — lệnh cài CNI sẽ không nói chuyện được với apiserver
…
✗ bước 6 [ 9m] cp1 get-nodes   mong cp1=Ready nhưng thấy cp1=NotReady (chưa có CNI)
✗ bước 7 [10m] cp1 init        preflight báo thư mục /etc/kubernetes/manifests đã có tệp — init lần hai cần kubeadm reset trước
✗ bước 8 [11m] w2  join        w2 chưa chuẩn bị — kubelet sẽ không chạy được
✗ bước 9 [26h] w1  join        token tạo lúc 5m, giờ là 26h: quá hạn 24h — chạy kubeadm token create --print-join-command
✗ bước 10 [26h] cp1 get-coredns mong Running nhưng thấy Pending (CoreDNS chờ mạng pod)

Tổng kết: 10 bước, 6 lỗi</div>
<p>Six ✗ lines but only <strong>four</strong> root causes; the other two are consequences. This is an important debugging skill: <em>find the first red line in time, fix it, run again</em> — many later red lines disappear on their own. Your task 3: name the four root causes, fix the file into <code>runbook-cua-toi.yaml</code> and re-run until 0 faults. (The "find the root cause first" method is taught in the course <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">debugging with a method, lesson 1.1</a>.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">prep on EVERY node</span><span class="lz-d">swap, modules, sysctl, containerd, kubeadm/kubelet — lesson 2.1</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">init on cp1</span><span class="lz-d">once; a second time needs kubeadm reset — lesson 2.2</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">copy admin.conf</span><span class="lz-d">so kubectl can talk to the cluster</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">install the CNI</span><span class="lz-d">cidr matches podSubnet — lesson 2.3</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">join workers</span><span class="lz-d">token within 24 hours, node already prepared</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">check: Ready + CoreDNS</span><span class="lz-d">three nodes Ready, CoreDNS Running</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Joining before or after the CNI both work — but the kubeconfig must exist before the CNI.</strong> With kubeadm a worker may <code>join</code> before the CNI is installed (it stays NotReady until the CNI arrives); what you cannot reverse is: <code>init</code> before everything, copying <code>admin.conf</code> before any <code>kubectl</code> command (including the one that installs the CNI), and <code>prep</code> on a node before it <code>join</code>s.</p></div>
<h3>6. Starter code 3 — 03-pki-san.mjs: real openssl and real kubectl</h3>
<p>The "real" half of R12 says: an <em>extra</em> name that clients call must be in <code>certSANs</code>. Now see what happens when it is missing. First, an easily misunderstood point: <strong>kubeadm itself puts into the apiserver certificate</strong> the host of <code>controlPlaneEndpoint</code>, <code>advertiseAddress</code>, the node name, the <code>kubernetes.default.svc*</code> names and the first IP of <code>serviceSubnet</code>; <code>certSANs</code> is only for <em>additional</em> names. A real mismatch happens when a client calls a name DIFFERENT from <code>controlPlaneEndpoint</code> — for example the DNS alias <code>api.labflow.lab</code> of a public load balancer — and that name is not in <code>certSANs</code>. <code>03-pki-san.mjs</code> builds a self-signed CA (kubeadm defaults: the CA lives 10 years, leaf certificates 1 year — lesson 2.4), <em>simulates</em> the names kubeadm adds by itself, adds the file's <code>certSANs</code>, signs two <em>simulated</em> apiserver certificates — one from <code>tot/kubeadm.yaml</code>, one from <code>hong/kubeadm.yaml</code> — and then asks <code>openssl verify</code> the questions a real client would ask: the endpoint, the advertise address, the in-cluster name and the public alias. Finally it builds a kubeconfig with <code>kubectl config</code> (no cluster needed) and compares it with <code>controlPlaneEndpoint</code>. The two key parts of the code:</p>
<pre><code class="language-javascript">const tuThem = (dir) =&gt; {
  const d = docsTu(dir), cc = d.find((x) =&gt; x?.kind === 'ClusterConfiguration'), init = d.find((x) =&gt; x?.kind === 'InitConfiguration');
  const host = cc.controlPlaneEndpoint.replace(/:&#92;d+$/, '');
  return [...new Set([init.nodeRegistration.name, host, init.localAPIEndpoint.advertiseAddress, 'kubernetes', 'kubernetes.default.svc', '10.96.0.1'])];
};
  …
const THU = (dir) =&gt; {
  const host = tuThem(dir)[1];
  const l = [[host, 'endpoint của tệp này (kubeadm tự thêm)']];
  if (host !== '10.0.0.11') l.push(['10.0.0.11', 'địa chỉ advertise của cp1 (kubeadm tự thêm)']);
  l.push(['kubernetes.default.svc', 'tên trong cụm (pod gọi; kubeadm tự thêm)'], ['api.labflow.lab', 'alias DNS của load balancer công khai (CHỈ có nếu bạn ghi vào certSANs)']);
  return l;
};
  …
  for (const [ten, mota] of THU(dir)) {
    const co = isIP(ten) ? 'verify_ip' : 'verify_hostname';
    const r = sh('openssl', ['verify', '-CAfile', W + '/ca.crt', '-' + co, ten, crt]);
    const dong = r.out.split('&#92;n').filter((l) =&gt; /depth lookup|: OK/.test(l)).pop();
    console.log(&#96;  kiểm &#36;{ten.padEnd(23)} &#36;{r.ok ? '✓ KHỚP  ' : '✗ KHÔNG KHỚP'}  (&#36;{dong}) — &#36;{mota}&#96;);</code></pre>
<pre><code class="language-bash">node chay/cka-2-6-lab/03-pki-san.mjs</code></pre>
<div class="out">openssl và kubectl THẬT chạy trên máy soạn. Chứng chỉ do bài tự dựng để minh hoạ — KHÔNG phải chứng chỉ do kubeadm sinh. Phần "kubeadm tự thêm" bên dưới là mô phỏng theo cách kubeadm luôn đưa endpoint, địa chỉ advertise và tên node vào SAN (kubeadm thật còn thêm vài tên khác).
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)
Client Version: v1.34.1

# CA tự ký
subject=CN=kubernetes
issuer=CN=kubernetes

# chứng chỉ apiserver theo tot/kubeadm.yaml
  kubeadm tự thêm (mô phỏng): cp1, cp.labflow.lab, 10.0.0.11, kubernetes, kubernetes.default.svc, 10.96.0.1
  từ certSANs của tệp:        cp.labflow.lab, cp1, 10.0.0.11, api.labflow.lab
  SAN trong chứng chỉ: DNS:cp1, DNS:cp.labflow.lab, IP Address:10.0.0.11, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1, DNS:api.labflow.lab
  kiểm cp.labflow.lab          ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — endpoint của tệp này (kubeadm tự thêm)
  kiểm 10.0.0.11               ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — địa chỉ advertise của cp1 (kubeadm tự thêm)
  kiểm kubernetes.default.svc  ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — tên trong cụm (pod gọi; kubeadm tự thêm)
  kiểm api.labflow.lab         ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — alias DNS của load balancer công khai (CHỈ có nếu bạn ghi vào certSANs)

# chứng chỉ apiserver theo hong/kubeadm.yaml
  kubeadm tự thêm (mô phỏng): cp1, 10.0.0.11, kubernetes, kubernetes.default.svc, 10.96.0.1
  từ certSANs của tệp:        cp1
  SAN trong chứng chỉ: DNS:cp1, IP Address:10.0.0.11, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1
  kiểm 10.0.0.11               ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-hong.crt: OK) — endpoint của tệp này (kubeadm tự thêm)
  kiểm kubernetes.default.svc  ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-hong.crt: OK) — tên trong cụm (pod gọi; kubeadm tự thêm)
  kiểm api.labflow.lab         ✗ KHÔNG KHỚP  (error 62 at 0 depth lookup: hostname mismatch) — alias DNS của load balancer công khai (CHỈ có nếu bạn ghi vào certSANs)

# hạn chứng chỉ apiserver vừa ký (-days 365 ≈ certificateValidityPeriod 8760h)
  hết hạn: Dec  9 18:28:55 2027 GMT — còn khoảng 365 ngày tính từ lúc chạy
  apiserver-tot  -checkend 30 ngày → ✓ còn hạn quá 30 ngày
  sap-het-han    -checkend 30 ngày → ✗ CẢNH BÁO: Certificate will expire

# kubeconfig dựng bằng kubectl config (không cần cụm)
  context hiện tại: kubernetes-admin@labflow
  server: https://cp.labflow.lab:6443
  server khớp controlPlaneEndpoint (cp.labflow.lab:6443): ✓</div>
<p>Read the output in three layers. (1) <strong>The first two lines of each certificate show where every name comes from</strong>: the "kubeadm adds by itself" names (endpoint, advertise, node name, <code>kubernetes.default.svc</code>) are in both; the extra name <code>api.labflow.lab</code> is only in the good one because only the good file writes it into <code>certSANs</code>. Note the broken one: its endpoint is <code>10.0.0.11</code>, so it still matches even though <code>certSANs</code> is almost empty — kubeadm took care of it. (2) Only the extra name is refused: <code>openssl</code> reports <code>hostname mismatch</code> (error 62) — for an extra IP it would be <code>IP address mismatch</code> (error 64). The CA is right, the signature is right, but <em>the name the client calls is not in the certificate</em>; a real <code>kubectl</code> would report the matching x509 error when the kubeconfig <code>server:</code> uses that name. (3) <code>-checkend</code> is the cheapest way to write a "certificate expires within N days" alarm: in chapter 5 you will do that for the cluster's real certificates (<code>kubeadm certs check-expiration</code>). The last part shows that <code>kubectl config</code> builds a kubeconfig whose <code>server</code> is the endpoint name — which is what you check in milestone 2.</p>
<div class="callout ok"><p>The certificates in the demo are <strong>simulated</strong>, built by this lesson for illustration; the "kubeadm adds by itself" part simulates only the main names; real kubeadm generates more certificates (etcd PKI, front-proxy…) and adds a few more names to the apiserver SAN. The real PKI tree and how to read each certificate is in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">lesson 5.1</a>; documentation page: <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a>.</p></div>
<h3>7. Starter code 4 — the milestone 2 dossier and the grader 04-cham-moc2.mjs</h3>
<p>The file you hand in is a YAML <code>ho-so-moc2.yaml</code> recording what you <em>measured</em> on the real cluster. The grader does not sit on your cluster: it checks that the dossier is <strong>consistent</strong> (with the configuration files in your repo) and <strong>plausible</strong> (certificate lifetimes cannot exceed the defaults). The sample below is invented by this lesson — illustrative numbers that you replace with your own:</p>
<pre><code class="language-yaml"># Hồ sơ Mốc 2 — MẪU do bài tự đặt (số liệu minh hoạ, không đo từ máy thật). Bạn thay bằng số đo trên cụm CỦA BẠN.
deTai: a
cluster:
  kubernetesVersion: v1.37.4
  controlPlaneEndpoint: cp.labflow.lab:6443
kubeconfigServer: https://cp.labflow.lab:6443
nodes:
  - { name: cp1, role: control-plane, kubeletVersion: v1.37.4, ready: true }
  - { name: w1, role: worker, kubeletVersion: v1.37.4, ready: true }
  - { name: w2, role: worker, kubeletVersion: v1.37.4, ready: true }
cni: { name: calico, podSubnet: 10.244.0.0/16, ipPoolCidr: 10.244.0.0/16 }
corednsRunning: 2
certs: { apiserverResidual: 364d, caResidual: 9y }
validated: true
tokenRegenerated: true
git:
  tag: moc-2
  files: [kubeadm.yaml, calico-installation.yaml, chuan-bi-node.sh, nodes.yaml, ho-so-moc2.yaml, docs/kiem-ho-so.txt, docs/runbook-notready.md, README.md]
  secretsInGit: false</code></pre>
<pre><code class="language-bash">node chay/cka-2-6-lab/04-cham-moc2.mjs chay/cka-2-6-lab/ho-so-moc2-mau.yaml chay/cka-2-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — bộ chấm do bài tự đặt; quy tắc theo kubernetes.io/releases/version-skew-policy/ và các bài 2.1–2.5.
Bỏ qua: không kiểm số bạn khai có thật hay không (chỉ kiểm nhất quán và hợp lý); thời hạn chứng chỉ chỉ được kiểm là có thể xảy ra với giá trị mặc định (chứng chỉ con ≤ 365 ngày, CA ≤ 10 năm).
Hồ sơ: chay/cka-2-6-lab/ho-so-moc2-mau.yaml   thư mục cấu hình: chay/cka-2-6-lab/tot
✓ M1 (1/1 điểm) ba node, một control plane, tất cả Ready
✓ M2 (1/1 điểm) mọi kubelet nằm trong giới hạn so với apiserver v1.37.4
✓ M3 (1/1 điểm) podSubnet 10.244.0.0/16 khớp kubeadm.yaml, calico-installation.yaml và hồ sơ
✓ M4 (1/1 điểm) CoreDNS có 2 pod Running
✓ M5 (2/2 điểm) controlPlaneEndpoint cp.labflow.lab:6443 là tên riêng và khớp kubeadm.yaml
✓ M6 (1/1 điểm) kubeconfig trỏ vào endpoint
✓ M7 (1/1 điểm) RESIDUAL TIME hợp lý: apiserver 364d, CA 9y
✓ M8 (1/1 điểm) Git: tag moc-2, đủ tệp cấu hình, không có bí mật
✓ M9 (1/1 điểm) đã chạy kubeadm config validate và tạo lại lệnh join

Điểm: 10/10</div>
<p>And the faulty version (<code>ho-so-moc2-loi.yaml</code>: the endpoint is an IP, Calico on a different range, a kubelet newer than the apiserver, the wrong tag, a secret in the repo…):</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/04-cham-moc2.mjs chay/cka-2-6-lab/ho-so-moc2-loi.yaml chay/cka-2-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — bộ chấm do bài tự đặt; quy tắc theo kubernetes.io/releases/version-skew-policy/ và các bài 2.1–2.5.
Bỏ qua: không kiểm số bạn khai có thật hay không (chỉ kiểm nhất quán và hợp lý); thời hạn chứng chỉ chỉ được kiểm là có thể xảy ra với giá trị mặc định (chứng chỉ con ≤ 365 ngày, CA ≤ 10 năm).
Hồ sơ: chay/cka-2-6-lab/ho-so-moc2-loi.yaml   thư mục cấu hình: chay/cka-2-6-lab/tot
✓ M1 (1/1 điểm) ba node, một control plane, tất cả Ready
✗ M2 (0/1 điểm) kubelet ngoài giới hạn lệch phiên bản so với apiserver v1.37.4: w2 v1.38.0
✗ M3 (0/1 điểm) podSubnet kubeadm 10.244.0.0/16, hồ sơ 10.244.0.0/16, Calico trong repo 10.244.0.0/16, Calico bạn đo 192.168.0.0/16 — phải trùng nhau
✗ M4 (0/1 điểm) CoreDNS chưa có pod nào Running (thường vì chưa có CNI hoặc CNI lỗi)
✗ M5 (0/2 điểm) controlPlaneEndpoint hồ sơ "10.0.0.11:6443" (kubeadm.yaml: "cp.labflow.lab:6443") — phải trùng và là TÊN, không phải IP
✗ M6 (0/1 điểm) kubeconfig trỏ https://10.0.0.11:6443 thay vì https://cp.labflow.lab:6443 — mất lợi ích của endpoint khi thêm control plane
✗ M7 (0/1 điểm) số hạn chứng chỉ không thể có theo mặc định: apiserver 400d (cần dạng NNNd ≤ 365d), CA 9y (cần dạng Ny ≤ 10y)
✗ M8 (0/1 điểm) Git: tag phải là moc-2 (hồ sơ ghi v1); thiếu tệp calico-installation.yaml, chuan-bi-node.sh, nodes.yaml, ho-so-moc2.yaml, docs/kiem-ho-so.txt, docs/runbook-notready.md; có bí mật trong repo
✗ M9 (0/1 điểm) chưa làm: kubeadm config validate, kubeadm token create --print-join-command

Điểm: 1/10</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — The grader checks the dossier, not the cluster — do not fill in numbers to look good.</strong> 04 cannot know whether a number you declared is real; it only knows whether the numbers <em>contradict each other</em>. A reviewer (mentor, interviewer) will ask which command produced each field — so the README must record that command. A 10/10 dossier that cannot be reproduced is worse than an honest 7/10.</p></div>
<h3>8. On your three virtual machines: build the cluster and measure the dossier (commands for the learner — not run on the authoring machine)</h3>
<p>The authoring machine has no kubeadm, kubelet, containerd or cluster, so every command in this section is <strong>only printed</strong> for you to type on <code>cp1</code>, <code>w1</code>, <code>w2</code> (built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>). There is no fake output here: after each block comes a "you should see" box described in words, and a <strong>Done when</strong> criterion. The address <code>10.0.0.11</code> is cp1's address in the sample — replace it with your machine's, and remember to change <code>advertiseAddress</code>, <code>certSANs</code>, <code>clientNames</code> and <code>nodeNetwork</code> in the dossier as well.</p>
<h4>A. Prepare the three machines and measure the four condition groups of lesson 2.1</h4>
<pre><code class="language-bash"># Trên CẢ BA máy. Thay 10.0.0.11 bằng IP cp1 của bạn: tên endpoint phải phân giải được ở mọi node
# Ghi cả vào khuôn của cloud-init: Multipass dựng lại /etc/hosts mỗi lần khởi động. / cloud-init rebuilds /etc/hosts at boot.
echo "10.0.0.11 cp.labflow.lab" | sudo tee -a /etc/hosts /etc/cloud/templates/hosts.debian.tmpl
# Script chuẩn bị node của bài 2.1 (chạy lần hai vẫn an toàn nhưng ghi đè config containerd)
bash chuan-bi-node.sh
# Đo — mỗi lệnh cho ra một trường của nodes.yaml
swapon --show
lsmod | grep -E 'overlay|br_netfilter'
sysctl net.ipv4.ip_forward net.bridge.bridge-nf-call-iptables
sudo containerd config dump | grep SystemdCgroup
kubeadm version -o short
kubelet --version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>swapon --show</code> prints nothing (swap is off); <code>lsmod</code> prints two lines, one for <code>overlay</code> and one for <code>br_netfilter</code>; <code>sysctl</code> prints two lines, both equal to <code>1</code>; <code>containerd config dump</code> contains <code>SystemdCgroup = true</code>; the two version commands show the same minor release (for example both 1.37). <strong>Done when:</strong> you fill in <code>nodes.yaml</code> from exactly these measurements and <code>01-kiem-ho-so.mjs</code> shows no ✗ for R01–R05 on all three nodes.</p></div>
<h4>B. Check the config file, dry-run, then init on cp1</h4>
<pre><code class="language-bash"># Trước hết kiểm hồ sơ bằng bộ kiểm chéo (máy nào cũng chạy được, không cần cụm)
node chay/cka-2-6-lab/01-kiem-ho-so.mjs labflow-cluster/moc2
# Rồi kiểm bằng chính kubeadm
kubeadm config validate --config kubeadm.yaml; echo "exit=$?"
sudo kubeadm init --config kubeadm.yaml --dry-run
sudo kubeadm init --config kubeadm.yaml | tee init.log
# Cho kubectl của bạn dùng kubeconfig của cụm
mkdir -p $HOME/.kube
sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>validate</code> prints no errors and <code>exit=0</code>; <code>--dry-run</code> prints the steps it would take without writing files to <code>/etc/kubernetes</code>; the real <code>init</code> ends with a line saying the control plane initialised successfully and prints the <code>kubeadm join</code> command; <code>kubectl get nodes</code> shows one <code>cp1</code> line with STATUS <code>NotReady</code> — which is <strong>correct</strong> because there is no CNI yet (lesson 2.3). <strong>Done when:</strong> <code>init</code> exits with code 0 and <code>kubectl get nodes</code> works without <code>sudo</code>. The file <code>init.log</code> contains a token: add it to <code>.gitignore</code> and do not commit it (lesson 2.2 and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a>).</p></div>
<h4>C. Install the CNI (Calico via the operator) and watch the node turn Ready</h4>
<pre><code class="language-bash"># Hai lệnh đầu y hệt mục 5 của bài 2.3 (kiểm phiên bản Calico trên trang quickstart lúc bạn làm)
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/v3_projectcalico_org.yaml
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/tigera-operator.yaml
# Phần Installation nằm trong repo của bạn, cidr đã bằng podSubnet
kubectl create -f calico-installation.yaml
watch kubectl get tigerastatus
kubectl get nodes
kubectl -n kube-system get pods -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>tigerastatus</code> has a <code>calico</code> row whose AVAILABLE column turns <code>True</code> after a few minutes; <code>kubectl get nodes</code> shows <code>cp1</code> with STATUS <code>Ready</code>; the <code>coredns</code> pods move from <code>Pending</code> to <code>Running</code> (kubeadm runs two replicas by default). <strong>Done when:</strong> cp1 is Ready and at least one CoreDNS pod is Running. If the node stays NotReady: re-run <code>01-kiem-ho-so.mjs</code> — R10 and R09 are the two prime suspects.</p></div>
<h4>D. Let w1 and w2 join</h4>
<pre><code class="language-bash"># Trên cp1: tạo lại lệnh join (token từ lúc init chỉ sống 24 giờ — bài 2.2)
sudo kubeadm token create --print-join-command
# Trên w1 rồi w2: dán đúng lệnh vừa in, thêm sudo ở đầu. Dạng của nó:
#   sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; --discovery-token-ca-cert-hash sha256:&lt;mã băm&gt;
# Trên cp1: xem cả ba
kubectl get nodes -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>join</code> ends with a message that the node joined the cluster; <code>kubectl get nodes -o wide</code> has three rows <code>cp1</code>, <code>w1</code>, <code>w2</code>, all with STATUS <code>Ready</code> after a short wait (the ROLES column of <code>w1</code> and <code>w2</code> is <code>&lt;none&gt;</code> — workers carry no role label by default). Your <code>join</code> line uses <code>cp.labflow.lab:6443</code>, not cp1's IP. <strong>Done when:</strong> three nodes are Ready.</p></div>
<h4>E. Measure each field of ho-so-moc2.yaml</h4>
<pre><code class="language-bash"># Trên cp1 — mỗi lệnh cho ra một trường của hồ sơ
kubectl get nodes -o custom-columns=NAME:.metadata.name,KUBELET:.status.nodeInfo.kubeletVersion,PODCIDR:.spec.podCIDR
kubectl -n kube-system get configmap kubeadm-config -o yaml | grep -E "kubernetesVersion|controlPlaneEndpoint|podSubnet"
kubectl get installation default -o jsonpath='{.spec.calicoNetwork.ipPools[*].cidr}'; echo
kubectl -n kube-system get pods -l k8s-app=kube-dns
sudo kubeadm certs check-expiration
kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}'; echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the first table lists the three nodes with their kubelet version and their own pod range (<code>PODCIDR</code>) lying inside your <code>podSubnet</code>; the <code>grep</code> prints three lines from the ClusterConfiguration stored in the cluster (lesson 2.4 section 8); the <code>installation</code> command prints Calico's <code>cidr</code>, which must equal <code>podSubnet</code>; <code>kubeadm certs check-expiration</code> prints a table with the columns <code>CERTIFICATE</code>, <code>EXPIRES</code>, <code>RESIDUAL TIME</code>: client certificates have about a year left (form <code>NNNd</code>), the CA rows nearly ten years (form <code>Ny</code>); the last line prints <code>https://cp.labflow.lab:6443</code>. <strong>Done when:</strong> every field of <code>ho-so-moc2.yaml</code> has a command that produced it and <code>04-cham-moc2.mjs</code> reports no contradiction.</p></div>
<h4>F. Put it in Git and tag moc-2</h4>
<pre><code class="language-bash">cd ~/labflow-cluster/moc2
cp ~/kubeadm.yaml ~/calico-installation.yaml .
printf 'init.log&#92;n*.key&#92;n*.crt&#92;n' &gt;&gt; .gitignore
mkdir -p docs
node ../../chay/cka-2-6-lab/01-kiem-ho-so.mjs . &gt; docs/kiem-ho-so.txt
# write docs/runbook-notready.md (8–12 lines, your own words) before git add
git add kubeadm.yaml calico-installation.yaml chuan-bi-node.sh nodes.yaml ho-so-moc2.yaml docs README.md .gitignore
git commit -m "Moc 2: cum kubeadm ba node, Calico, cau hinh trong Git"
git tag moc-2
git grep -nE "^[[:space:]-]*(certificateKey|bootstrapTokens|token):" || echo "khong co bi mat"
git ls-files</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>git status</code> is clean after the commit; <code>git tag</code> lists <code>moc-2</code>; <code>git grep</code> prints the line <code>khong co bi mat</code> (it found nothing); <code>git ls-files</code> lists <code>kubeadm.yaml</code>, <code>calico-installation.yaml</code>, <code>chuan-bi-node.sh</code>, <code>nodes.yaml</code>, <code>ho-so-moc2.yaml</code>, <code>docs/kiem-ho-so.txt</code>, <code>docs/runbook-notready.md</code> and <code>README.md</code> — exactly the milestone's required files (check M8 of grader 04 verifies this list). <strong>Done when:</strong> the <code>moc-2</code> tag exists, all those files are in it, and <code>kubeadm.yaml</code> in the commit contains no <code>certificateKey</code> or <code>bootstrapTokens</code>.</p></div>
<h4>G. Break a node and fix it — and the way back when everything is broken</h4>
<pre><code class="language-bash"># On w2: stop the container runtime
sudo systemctl stop containerd
# On cp1, in its own window: watch STATUS change live (Ctrl+C to quit)
kubectl get nodes -w
# On cp1, in another window: see the reason
kubectl describe node w2 | grep -A12 "Conditions:"
# Fix
# (on w2)  sudo systemctl start containerd
# The way back for a badly broken node — only on the node you want to rebuild:
#   sudo kubeadm reset -f
#   sudo rm -rf /etc/cni/net.d
# then join again with the new command from step D</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> in the <code>kubectl get nodes -w</code> window the <code>w2</code> row switches its STATUS to <code>NotReady</code> — watch that window instead of "waiting a while" and assuming the command failed. The moment of the change was not measured on the authoring machine; two marks to estimate it: <code>node-monitor-grace-period</code> defaults to 50 seconds (how long kube-controller-manager waits for news from the kubelet before treating the node as no longer reporting), but here the kubelet is still running and reports <code>Ready=False</code> by itself when the runtime is down, so NotReady can appear <em>earlier</em> than 50 seconds. The <code>Conditions</code> part of <code>kubectl describe node</code> shows the <code>Ready</code> condition in a bad state with a message about the runtime; after <code>start containerd</code> the node returns to <code>Ready</code>. The <code>kubeadm reset</code> documentation says it does <em>not</em> clean the CNI configuration folder <code>/etc/cni/net.d</code> or the iptables/nftables/IPVS rules, so you clean them yourself when needed. <strong>Done when:</strong> you bring <code>w2</code> from NotReady back to Ready with one command and can say why it was NotReady.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A "green" dossier does not guarantee your machines can build.</strong> 01 only compares the sheets of paper with each other. It does not know whether the VM firewall blocks port 6443, whether the two clocks drift, whether <code>/etc/hosts</code> has the <code>cp.labflow.lab</code> line yet, or whether the disk has room. When <code>init</code> or <code>join</code> fails despite 0 ✗, do not suspect the checker first — read kubeadm's error from its first line.</p></div>
<h3>9. 💡 Hints — three levels, open them one at a time</h3>
<p><strong>Level 1 — a direction.</strong></p>
<ul><li>Each rule R01–R13 is violated exactly once in <code>hong/</code>. Go by lesson group: R01–R05 live in <code>nodes.yaml</code>; R06–R08 and R11–R13 live in <code>kubeadm.yaml</code>; R09 and R10 need two files side by side.</li>
<li>For the runbook: go top to bottom and find the <em>first</em> ✗ line in time. Fix it and re-run — do not fix all six at once.</li></ul>
<p><strong>Level 2 — groups of faults.</strong></p>
<ul><li>Address ranges: R09 (pods overlap the node network) and R10 (Calico ≠ kubeadm) — two files, two places to fix.</li>
<li>Names and addresses: R11 (the endpoint is a node's IP) and R12 (an extra name missing from certSANs — kubeadm adds the endpoint itself, but not a load balancer's alias). R06 and R13 are mismatches between the configuration and the real machine/version.</li>
<li>Secrets and file shape: R07 (nothing should be committed) and R08 (the v1beta4 shape: each argument is a <code>name</code>/<code>value</code> pair).</li>
<li>Runbook: one node was never <code>prep</code>ped, one <code>init</code> is extra, one <code>cni</code> runs before kubectl has a kubeconfig, and one token is left past 24 hours.</li></ul>
<p><strong>Level 3 — close to the solution.</strong> For each rule, put the two sheets side by side: R04 compares <code>SystemdCgroup</code> of <code>w1</code> with <code>cgroupDriver</code> of the KubeletConfiguration; R05 compares the <code>kubelet</code> of <code>w2</code> with <code>apiserverVersion</code>; R10 compares Calico's <code>cidr</code> with <code>podSubnet</code>. <code>06-diff.sh</code> (in the solution section) gives you a real diff between the good and broken copies once you have tried. For the runbook the four root causes are (1) w2 never <code>prep</code>ped, (2) <code>cni</code> placed before <code>kubeconfig</code>, (3) <code>init</code> run twice, (4) <code>join</code> of w1 after 26 hours with the old token.</p>
<h3>10. CKA-style tasks (practice exercises — not real exam questions)</h3>
<p>Two self-written tasks in the style of the CKA: short brief, suggested time, done with commands. The CKA exam is a two-hour hands-on command-line test (see the <a href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">Linux Foundation CKA page</a>), so the habit "read the brief carefully, do it, then prove it with one command" matters more than memorising. Do them <em>before</em> reading the solution.</p>
<div class="callout warn"><p><strong>Task A (suggested 10 minutes).</strong> The file <code>de-nop-sai.yaml</code> is a kubeadm configuration a teammate submitted for a cluster using Calico (<code>cidr 10.244.0.0/16</code>) and containerd with <code>SystemdCgroup = true</code>. Fix it so that: (1) ClusterConfiguration uses <code>kubeadm.k8s.io/v1beta4</code>; (2) <code>controlPlaneEndpoint</code> is <code>cp.labflow.lab:6443</code> and is listed in <code>certSANs</code> (kubeadm would add it anyway; the brief asks to write it out per the lab's defensive convention); (3) <code>podSubnet</code> matches Calico; (4) the file no longer contains <code>certificateKey</code>; (5) the kubelet cgroup driver is <code>systemd</code>; (6) prove the file is valid with one command.</p></div>
<pre><code class="language-bash">cp de-nop-sai.yaml de-cua-toi.yaml
vim de-cua-toi.yaml
#   ClusterConfiguration: apiVersion: kubeadm.k8s.io/v1beta4
#   thêm  controlPlaneEndpoint: "cp.labflow.lab:6443"  và  - cp.labflow.lab  vào certSANs
#   podSubnet: 10.244.0.0/16
#   xoá dòng certificateKey; KubeletConfiguration: cgroupDriver: systemd
kubeadm config validate --config de-cua-toi.yaml; echo "exit=$?"
grep -c certificateKey de-cua-toi.yaml
grep -nE "apiVersion|controlPlaneEndpoint|podSubnet|cgroupDriver" de-cua-toi.yaml</code></pre>
<p><strong>Grading:</strong> <code>validate</code> prints <code>exit=0</code>; <code>grep -c</code> prints <code>0</code>; the other four lines show the values the brief asked for. Common mistakes: fixing the <code>apiVersion</code> of ClusterConfiguration but leaving old-style <code>extraArgs</code>; adding the endpoint but forgetting <code>certSANs</code>; changing Calico's <code>podSubnet</code> instead of kubeadm's when the brief names Calico as the reference. The lesson's simulated grader applies the five requirements to the faulty submission and to the model solution (<em>a simulation</em>, not kubeadm, and the brief is self-written):</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/05-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm do bài tự đặt theo đề luyện ở mục 10.
Quy ước của đề: Calico dùng cidr 10.244.0.0/16 (tot/calico-installation.yaml); containerd trên node dùng SystemdCgroup = true.

# chay/cka-2-6-lab/de-nop-sai.yaml
  TRƯỢT 1. ClusterConfiguration dùng kubeadm.k8s.io/v1beta4
  TRƯỢT 2. controlPlaneEndpoint = cp.labflow.lab:6443 và có trong certSANs
  TRƯỢT 3. podSubnet khớp cidr của Calico
  TRƯỢT 4. tệp không còn certificateKey
  TRƯỢT 5. cgroupDriver của kubelet = systemd
  =&gt; 0/5 yêu cầu

# chay/cka-2-6-lab/de-loi-giai.yaml
  ĐẠT  1. ClusterConfiguration dùng kubeadm.k8s.io/v1beta4
  ĐẠT  2. controlPlaneEndpoint = cp.labflow.lab:6443 và có trong certSANs
  ĐẠT  3. podSubnet khớp cidr của Calico
  ĐẠT  4. tệp không còn certificateKey
  ĐẠT  5. cgroupDriver của kubelet = systemd
  =&gt; 5/5 yêu cầu</div>
<div class="callout warn"><p><strong>Task B (suggested 10 minutes, on the three virtual machines).</strong> A worker node reports <code>NotReady</code> (use step G of section 8, or ask a teammate to break it without telling you how). You may not run <code>kubeadm reset</code>. Within three read-only commands find the cause; fix it; prove the node is Ready; write one sentence on why it was NotReady.</p></div>
<pre><code class="language-bash">kubectl get nodes
kubectl describe node w2 | grep -A12 "Conditions:"
ssh w2
systemctl is-active containerd kubelet
sudo journalctl -u kubelet -n 30 --no-pager
ls /etc/cni/net.d
swapon --show</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>systemctl is-active</code> prints two lines; the one that is not <code>active</code> points at the culprit. If both are <code>active</code>, the kubelet's <code>journalctl</code> and the <code>/etc/cni/net.d</code> folder tell you whether the kubelet complains about the CNI or about its configuration. Use the decision table below to pick the repair command. <strong>Done when:</strong> after your repair command <code>kubectl get nodes</code> shows the node <code>Ready</code> and your sentence names the broken component.</p></div>
<table><thead><tr><th>You see</th><th>It means</th><th>Repair command (on that node)</th></tr></thead><tbody>
<tr><td><code>containerd</code> not <code>active</code></td><td>the kubelet has no runtime to talk to</td><td><code>sudo systemctl start containerd</code> (if it will not start: <code>journalctl -u containerd</code>)</td></tr>
<tr><td><code>kubelet</code> not <code>active</code></td><td>the kubelet process stopped or died at start-up</td><td>read <code>journalctl -u kubelet</code>; fix the cause (swap, cgroup driver, config file) then <code>sudo systemctl restart kubelet</code></td></tr>
<tr><td>both active, <code>/etc/cni/net.d</code> empty</td><td>the CNI has not written its configuration on this node</td><td>look at that node's CNI pod: <code>kubectl -n calico-system get pods -o wide</code></td></tr>
<tr><td>both active, a CNI config exists</td><td>the problem is elsewhere (network to the apiserver, certificates…)</td><td>move on to the chapter 10 debugging tree</td></tr>
</tbody></table>
<h3>11. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How it is graded</th></tr></thead><tbody>
<tr><td>Fault-finding in <code>hong/</code></td><td>3</td><td>13 ✗ lines, each with a correct "symptom" and "where to fix": 11–13 correct = 3 points, 8–10 = 2, 5–7 = 1</td></tr>
<tr><td>Build runbook</td><td>2</td><td>the 4 root causes named correctly (1 point) and <code>runbook-cua-toi.yaml</code> runs with 0 faults (1 point)</td></tr>
<tr><td>SAN explanation</td><td>1</td><td>explains correctly why a missing extra name makes <code>openssl verify</code>/<code>kubectl</code> refuse even though the CA is right, and why the endpoint/advertise still match (kubeadm adds them)</td></tr>
<tr><td>Real build on three VMs</td><td>2</td><td>three nodes Ready, CoreDNS Running, <code>kubeconfig</code> pointing at the endpoint; each piece of evidence comes with its command</td></tr>
<tr><td>Two CKA-style tasks</td><td>1</td><td>A: <code>validate</code> exit=0 and 5/5; B: names the broken component and fixes it in 10 minutes</td></tr>
<tr><td>README</td><td>1</td><td>records the command for every dossier field; no token/<code>certificateKey</code> in the repo</td></tr>
</tbody></table>
<h3>12. What a static check catches, what it cannot — and the real incidents</h3>
<p>Checker 01 is a "static check": it reads files and compares, running nothing. It is cheap and can run before you touch a machine, but it has clear limits:</p>
<table><thead><tr><th>Caught (done in this lesson)</th><th>NOT caught (only visible when run for real)</th></tr></thead><tbody>
<tr><td>overlapping or mismatched address ranges between kubeadm and the CNI</td><td>a firewall or security group blocking port 6443 between nodes</td></tr>
<tr><td>an endpoint that is one node's IP; certSANs missing an extra name (load balancer alias/VIP)</td><td>real <code>/etc/hosts</code> or DNS not yet resolving <code>cp.labflow.lab</code></td></tr>
<tr><td>mismatched cgroup drivers, version skew, missing modules/sysctls in the snapshot</td><td>a stale <code>nodes.yaml</code> snapshot versus the real machine; clocks drifting apart</td></tr>
<tr><td>a token or <code>certificateKey</code> in a file about to enter Git</td><td>a blocked registry so images cannot be pulled; a full disk; a too-old kernel</td></tr>
<tr><td>the order of steps (init, kubeconfig, CNI, join, token lifetime)</td><td>a component installed correctly that still cannot start for a reason outside the dossier</td></tr>
</tbody></table>
<p><strong>Real incidents, only as far as the sources allow.</strong> Two incidents in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af (Kubernetes Failure Stories)</a> catalogue show the kind of fault a cross-check aims at — each component valid alone, broken when combined: <em>Reddit, "Pi-Day", 14 March 2023</em> — when a cluster was upgraded from 1.23 to 1.24 the label <code>node-role.kubernetes.io/master</code> disappeared, so a Calico configuration selected the wrong nodes; and <em>Datadog, 8 March 2023</em> — a systemd patch affected routes managed by Cilium. This lesson did not re-read the original reports, so it states only that much; read the original pages on k8s.af. The general lesson for you: <em>faults like to sit at the joints between the operating system, the CNI and the Kubernetes version</em>, so a build dossier should record the versions and configuration of all three, and every upgrade must re-check the joints (chapter 3).</p>
<p><strong>The story of cuongthai.com itself (18 August 2026).</strong> A backend image was built from the wrong Dockerfile (an Alpine/musl base but the glibc build of the Prisma engine): the build was green, the push was green, the swap was green, and then the backend restarted endlessly and the API returned 502 for about seven minutes. The lesson recorded then — "a green build does not mean the image runs" — is exactly what you just saw with the dossier: <strong>every static step can be green and still produce something that does not run</strong>. The cure at cuongthai.com was adding a real-run gate before pushing; for the LabFlow cluster that gate is three <code>Ready</code> nodes plus CoreDNS <code>Running</code> (section 8, steps C–D), not the 0 ✗ of the checker.</p>
<div class="callout warn"><p><strong>What if…?</strong> (1) <em>What if you edit <code>kubeadm.yaml</code> in Git after the cluster is running?</em> The cluster does not change: the file in Git is only an intention; what the real cluster stores lives in the ConfigMaps in <code>kube-system</code> and in the static pod manifests. Changing a running cluster's configuration is two steps (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> section 9). (2) <em>What if you committed a token or a <code>certificateKey</code>?</em> Treat it as leaked — deleting it from the file is not enough because Git history keeps it: revoke the token with <code>kubeadm token delete</code>, and the <code>certificateKey</code> only lives two hours (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>), but clean the history as in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a>.</p></div>
<h3>13. With cuongthai.com: one VPS, one Compose file, one script — and when a cluster is worth building</h3>
<p>cuongthai.com has no cluster: Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS. Yet every job in this lab has a hand-made counterpart there: <code>docker-compose.yml</code> plus the <code>deploy-nha.sh</code> script is the <strong>build dossier</strong> (the equivalent of <code>kubeadm.yaml</code>); the post-deploy gate (the smoke test that rejects a route returning 404) is the <strong>checkpoint</strong> (the equivalent of <code>get-nodes</code> + <code>get-coredns</code>); secrets living in <code>.env</code> on the VPS and not in Git is exactly rule R07. What a cluster adds is <em>several machines working as one</em>: scheduling, self-replacement, node-by-node upgrades.</p>
<p><strong>When is one VPS plus a script still enough?</strong> When one machine carries the load, one person operates it, and "stopping for seven minutes to swap" is acceptable — exactly cuongthai.com's situation today. The page <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">Installing kubeadm</a> asks for 2 GB of RAM or more per machine and 2 CPUs or more for control-plane machines; three machines at that minimum already add up to 6 GB — the whole VPS — with no room left for the application. <strong>When is a cluster worth building (or renting)?</strong> When many services and several teams must share resources, when one machine dying must not take a service down, or when the customer demands it (self-hosted clusters in banks and telecoms). If you only need "containers with scheduling" without caring for the control plane, a managed cluster (EKS/GKE/AKS) runs the control plane for you — you still own upgrades, add-ons and quotas. This lab does not advise moving cuongthai.com to Kubernetes; it lets you understand <em>what the thing you do by hand is called</em> in a multi-machine world.</p>
<h3>14. How companies do it</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, enterprise customers, telecom infrastructure — stated qualitatively): the kubeadm configuration lives in Git, changes go through reviewed pull requests, and anything that touches the control plane goes through a <em>change request</em> with a maintenance window. The dossier is usually accompanied by automatic checks in CI — "checker 01" in its real form (checking the configuration file, versions, address ranges) before anyone is allowed to run a command.</li>
<li><strong>Build in a staging environment first</strong>, identical to production (same OS, same version, same CNI), then rehearse; etcd backups taken automatically off the cluster and <strong>restore drills run regularly</strong> (chapter 4); alerts when certificates near expiry (chapter 5); upgrades on a calendar because each minor release is patched for only about a year (chapter 3).</li>
<li><strong>Access:</strong> only a few people hold <code>cluster-admin</code> and SSH to the control plane; an emergency way in is recorded. Tokens and the <code>certificateKey</code> are generated when needed, used at once, never stored.</li>
<li><strong>The runbook</strong> for "node NotReady" is the tree in task B: <code>systemctl is-active</code> → <code>journalctl</code> → the CNI folder → only then network/certificates.</li>
<li><strong>What will a DevOps intern meet in the first week on a project?</strong> Usually being asked to <em>read and rebuild in staging</em>: rebuild the lab cluster from the files in Git, check three nodes Ready, write down the commands used; that way the mentor sees you understand <em>why</em>, not only that you can type commands. You will rarely touch production in the first week.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> you do not run <code>kubeadm init</code> or keep <code>/etc/kubernetes</code>; the provider runs the control plane. The rest of the team's work — version upgrades, add-ons, quotas, scheduling, networking — still needs exactly the understanding this lab trains (EKS is covered in depth in the course <code>aws-devops-pro</code>, still being written).</li>
</ul>
<h3>15. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "A node has just joined and is still NotReady. What do you do first?"</strong></p>
<ul><li><strong>Model answer:</strong> read the reason in <code>kubectl describe node</code>, the Conditions part; the classic cause is that the cluster has no CNI yet so the kubelet reports the network as not ready. Check the <code>/etc/cni/net.d</code> folder on the node and whether the CNI pod on that node is running; install or fix the CNI. Pending CoreDNS has the same cause.</li>
<li><strong>Follow-up: "Why is CoreDNS Pending while kube-proxy runs?"</strong> — CoreDNS is an ordinary pod that needs the pod network; kube-proxy runs on the node's own network so it does not need a CNI.</li>
<li><strong>Common mistake:</strong> running <code>kubeadm reset</code> at once, or restarting the kubelet again and again without reading the message.</li></ul>
<p><strong>Question 2 (fresher) — "Why set <code>controlPlaneEndpoint</code> even when the cluster has only one control plane?"</strong></p>
<ul><li><strong>Model answer:</strong> it is the shared address that kubeconfigs and kubelets remember; if you build with one machine's IP you cannot add a load balancer later — kubeadm does not support upgrading a single-control-plane cluster created without an endpoint to HA. As for the certificate: kubeadm itself puts the endpoint's host into the apiserver SAN, so this name needs no special care; only if the load balancer has another alias or IP that clients call must you add it to <code>certSANs</code>.</li>
<li><strong>Follow-up: "What does a name buy you over an IP?"</strong> — replacing the machines behind it only needs a DNS record (or load balancer configuration) change, not a new kubeconfig for everyone.</li>
<li><strong>Common mistake:</strong> confusing it with <code>advertiseAddress</code> (the address the node announces).</li></ul>
<p><strong>Question 3 (1–2 years) — "You inherit someone else's kubeadm cluster. How do you find out what parameters it was built with?"</strong></p>
<ul><li><strong>Model answer:</strong> first ask for the file in Git; if there is none, read the ClusterConfiguration the cluster stores in the <code>kubeadm-config</code> ConfigMap in <code>kube-system</code>, read the static pod manifests in <code>/etc/kubernetes/manifests</code> and the kubelet configuration on the node; <code>kubeadm certs check-expiration</code> gives certificate lifetimes. Then compare with the design document.</li>
<li><strong>Follow-up: "What is NOT in that ConfigMap?"</strong> — the per-node part such as <code>InitConfiguration</code> (the advertise address, the registered node name), and every secret; see lesson 2.4 section 8.</li>
<li><strong>Common mistake:</strong> trusting the file in Git as truth without comparing it with the running cluster.</li></ul>
<p><strong>Question 4 (3+ years) — "Design the cluster build process for a bank customer: who does it, what is checked first, what evidence is handed over?"</strong></p>
<ul><li><strong>Model answer:</strong> the dossier in Git, changed through reviewed pull requests with automatic checks (configuration file, versions, address ranges, no secrets); build in a staging environment identical to production and rehearse; a change request for production; after the build take the first etcd snapshot, record certificate lifetimes, record the command behind each piece of evidence (nodes Ready, CoreDNS, endpoint); hand over the NotReady runbook and the upgrade calendar.</li>
<li><strong>Follow-up: "What can a static check not catch?"</strong> — the real network/firewall, clocks, DNS, disks, registries; hence the need for a real-run step and checkpoints after the build.</li>
<li><strong>Common mistake:</strong> having only a one-off script, with no stored dossier and no restore drill.</li></ul>
<h3>16. 🚀 Extra challenge</h3>
<ol>
<li>Add a rule <strong>R14</strong> to <code>lib.mjs</code>: if the port in <code>controlPlaneEndpoint</code> differs from <code>bindPort</code>, print a warning "a load balancer must translate the port" (preparation for lesson 2.5). Write a test dossier that triggers it.</li>
<li>Extend <code>02-runbook-sim.mjs</code> to understand a <code>join-cp</code> step (adding a second control plane, lesson 2.5): the certificate key lives only two hours, so that step more than two hours after <code>init</code> must be refused unless a new <code>upload-certs</code> step exists. Add two scenarios to a test runbook.</li>
<li>Write a CI workflow (GitHub Actions) that runs <code>01-kiem-ho-so.mjs</code> on every pull request touching the dossier folder and goes red on any ✗ — a real "dossier checker". Workflow basics are in the course <a href="/courses/github-actions">github-actions</a>.</li>
<li>Write (and run on your cluster) a command that compares <code>kubeadm.yaml</code> in Git with the ClusterConfiguration in the <code>kubeadm-config</code> ConfigMap; hint: fetch the ConfigMap with <code>-o jsonpath</code> then <code>diff</code> against the ClusterConfiguration part of your file.</li></ol>
<h3>🛠 Project milestone 2 — a three-node kubeadm cluster, the CNI and configuration files in Git</h3>
<p>This milestone applies to the topic you registered in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (already used for milestone 0, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">0.2</a>, and milestone 1, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">1.6</a>). Milestone 0 proved the three machines qualify, milestone 1 proved you understand what the control plane runs; milestone 2 proves you can <em>rebuild</em> the cluster from files in Git. A free-choice topic follows the common requirements and adds 2–3 sentences: who this cluster serves.</p>
<h4>✅ Required deliverables of the milestone</h4>
<ol><li>A folder <code>labflow-cluster/moc2/</code> in Git containing: <code>kubeadm.yaml</code> (three documents: Init, Cluster, Kubelet; with <code>controlPlaneEndpoint</code> set to a dedicated name), <code>calico-installation.yaml</code> (cidr matching podSubnet), <code>chuan-bi-node.sh</code> (from lesson 2.1), <code>nodes.yaml</code>, <code>ho-so-moc2.yaml</code> (real measurements), <code>docs/kiem-ho-so.txt</code> (the output of <code>01-kiem-ho-so.mjs</code> on your dossier), <code>README.md</code>, and a <code>.gitignore</code> that excludes <code>init.log</code>.</li>
<li><code>node 01-kiem-ho-so.mjs .</code> prints <code>0 lỗi</code>; <code>kubeadm config validate --config kubeadm.yaml</code> exits with code 0.</li>
<li>The README lists the <em>command</em> behind each field of <code>ho-so-moc2.yaml</code> and one sentence explaining every ! or ✗ you met while building (including faults you caused yourself and fixed).</li>
<li><code>node 04-cham-moc2.mjs ho-so-moc2.yaml .</code> prints <code>Điểm: 10/10</code>.</li>
<li>A page <code>docs/runbook-notready.md</code> (8–12 lines, your own words): the "node NotReady" tree of task B, with one time you really broke and fixed a node in step G.</li>
<li>The <code>deTai</code> field in the README holds the topic code (a–e) and one line from the table below.</li></ol>
<h4>⭐ Advanced (optional)</h4>
<ul><li>Add a fourth virtual machine as a second control plane following lesson 2.5 (<code>join --control-plane</code>) and record what <code>kubectl get nodes</code> does when you shut cp1 down — only then read chapter 3 to see why a two-member etcd is no safer than one.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 project</td><td>A "one-page A4 for the team": how to get the kubeconfig, the endpoint name, and what to look at first when a teammate's <code>kubectl</code> fails (drawn from the NotReady tree)</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>A 5-line change-request template for editing <code>kubeadm.yaml</code> (who approves, what is checked, the way back) and why the <code>certificateKey</code> never enters Git</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>Name the CNI you chose (Calico) and one sentence: why the pod range must match before you think about NetworkPolicy in chapter 8</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI work</td><td>Mark <code>w2</code> as the "simulated GPU machine" in <code>nodes.yaml</code> (add a note field) and state what you will do in chapter 7 (taints/affinity)</td></tr>
<tr><td>(e) Free choice</td><td>2–3 sentences: whom this cluster serves and what each later milestone will prove</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-ho-so.mjs</code> on your dossier prints <code>0 lỗi</code> and <code>kubeadm config validate</code> exits with code 0.</li><li>Three nodes <code>Ready</code>, CoreDNS <code>Running</code>, and the <code>kubeconfig</code> has <code>server</code> equal to <code>https://&lt;endpoint name&gt;:6443</code>.</li><li><code>04-cham-moc2.mjs</code> prints <code>Điểm: 10/10</code> and the README records the command for every field.</li><li>The repo has the tag <code>moc-2</code> and the <code>git grep</code> of step F prints <code>khong co bi mat</code>.</li></ul></div>
<h4>📤 Hand-in</h4><ul><li>repo link + tag <code>moc-2</code></li><li>the file <code>docs/kiem-ho-so.txt</code> and the last line of <code>04-cham-moc2.mjs</code></li></ul><p>Paste the repo link (and tag) into the submission box below this lesson, tick the "Done when" items, then mark the milestone done.</p>
<h3>✅ Model solution (read only after you have tried)</h3>
<p>A real diff between the good and the broken copies, from <code>06-diff.sh</code> (lines with <code>&lt;</code> are the good copy, lines with <code>&gt;</code> the broken one; comment lines ignored):</p>
<pre><code class="language-bash">bash chay/cka-2-6-lab/06-diff.sh</code></pre>
<div class="out">== kubeadm.yaml
2a3
&gt; certificateKey: "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff"
8c9
&lt;   criSocket: unix:///run/containerd/containerd.sock
---
&gt;   criSocket: unix:///var/run/cri-dockerd.sock
13,14c14,15
&lt; kubernetesVersion: v1.37.4
&lt; controlPlaneEndpoint: "cp.labflow.lab:6443"
---
&gt; kubernetesVersion: v1.36.9
&gt; controlPlaneEndpoint: "10.0.0.11:6443"
17c18
&lt;   podSubnet: 10.244.0.0/16
---
&gt;   podSubnet: 10.0.0.0/16
24d24
&lt;     - cp.labflow.lab
26,27d25
&lt;     - 10.0.0.11
&lt;     - api.labflow.lab   # alias của load balancer công khai: kubeadm không tự thêm tên này
29,30c27
&lt;     - name: event-ttl
&lt;       value: 2h
---
&gt;     event-ttl: 2h
== calico-installation.yaml
10c10
&lt;         cidr: 10.244.0.0/16
---
&gt;         cidr: 192.168.0.0/16
== nodes.yaml
16c16
&lt;     swapOn: false
---
&gt;     swapOn: true
19c19
&lt;     containerd: { SystemdCgroup: true, runtimeSocket: "unix:///run/containerd/containerd.sock" }
---
&gt;     containerd: { SystemdCgroup: false, runtimeSocket: "unix:///run/containerd/containerd.sock" }
25,26c25,26
&lt;     modules: [overlay, br_netfilter]
&lt;     sysctl: { net.ipv4.ip_forward: 1, net.bridge.bridge-nf-call-iptables: 1 }
---
&gt;     modules: [overlay]
&gt;     sysctl: { net.ipv4.ip_forward: 0, net.bridge.bridge-nf-call-iptables: 1 }
28c28
&lt;     versions: { kubelet: 1.37.4, kubeadm: 1.37.4, kubectl: 1.36.9 }
---
&gt;     versions: { kubelet: 1.38.0, kubeadm: 1.37.4, kubectl: 1.37.4 }</div>
<p>The thirteen faults, their symptoms and where to fix them:</p>
<table><thead><tr><th>Rule</th><th>Fault</th><th>Symptom you would see</th><th>Where to fix</th></tr></thead><tbody>
<tr><td>R01</td><td>w1 has swap on</td><td>the kubelet on w1 refuses to start; the node never joins</td><td>turn swap off on w1 and in <code>/etc/fstab</code> (lesson 2.1)</td></tr>
<tr><td>R04</td><td>w1: containerd <code>SystemdCgroup=false</code> while the kubelet uses systemd</td><td>the two manage cgroups differently; flaky pods</td><td><code>SystemdCgroup = true</code> in <code>/etc/containerd/config.toml</code>, restart containerd</td></tr>
<tr><td>R02</td><td>w2 lacks <code>br_netfilter</code></td><td>bridged packets skip iptables; Services misbehave</td><td>load the module, persist it in <code>/etc/modules-load.d/</code></td></tr>
<tr><td>R03</td><td>w2 <code>ip_forward=0</code></td><td>preflight refuses; pods cannot route</td><td>set <code>net.ipv4.ip_forward = 1</code> in <code>/etc/sysctl.d/</code> then <code>sysctl --system</code></td></tr>
<tr><td>R05</td><td>w2: kubelet 1.38.0 newer than apiserver 1.37.4</td><td>outside the version skew policy; behaviour not guaranteed</td><td>install a kubelet equal to or older than the apiserver (at most 3 minors older)</td></tr>
<tr><td>R06</td><td><code>criSocket</code> points at cri-dockerd</td><td>init cannot reach the runtime because that socket does not exist</td><td>change back to <code>unix:///run/containerd/containerd.sock</code></td></tr>
<tr><td>R07</td><td>a <code>certificateKey</code> in the file</td><td>the key sits in Git history forever</td><td>remove it from the file; generate the key when needed and never store it</td></tr>
<tr><td>R08</td><td><code>extraArgs</code> as a map</td><td>kubeadm rejects or misreads it (v1beta3 style)</td><td>write a list <code>- name: event-ttl</code> / <code>value: 2h</code> (lesson 2.4)</td></tr>
<tr><td>R09</td><td><code>podSubnet 10.0.0.0/16</code> overlaps the node network <code>10.0.0.0/24</code></td><td>wrong routing between pods and nodes</td><td>change <code>podSubnet</code> to a non-overlapping range (for example <code>10.244.0.0/16</code>)</td></tr>
<tr><td>R10</td><td>Calico <code>cidr 192.168.0.0/16</code> ≠ podSubnet</td><td>kubeadm hands this range to nodes, Calico assigns from another</td><td>set <code>cidr</code> in <code>calico-installation.yaml</code> to the podSubnet</td></tr>
<tr><td>R11</td><td>the endpoint is <code>10.0.0.11:6443</code></td><td>the kubeconfig is glued to one machine; no load balancer can be added later</td><td>use a dedicated name <code>cp.labflow.lab:6443</code> and map it (hosts/DNS)</td></tr>
<tr><td>R12</td><td><code>certSANs</code> lacks <code>api.labflow.lab</code> (the load balancer alias — a name clients call that kubeadm does not add itself) and does not write out <code>10.0.0.11</code></td><td>x509 hostname mismatch when a client calls <code>api.labflow.lab</code> (see the output of section 6); the missing <code>10.0.0.11</code> only breaks this lesson's defensive rule</td><td>add <code>api.labflow.lab</code> to <code>certSANs</code>; also write out the endpoint and <code>10.0.0.11</code> so the dossier describes itself</td></tr>
<tr><td>R13</td><td><code>kubernetesVersion v1.36.9</code> ≠ the planned apiserver version <code>1.37.4</code></td><td>control-plane images of a version other than planned</td><td>set <code>kubernetesVersion: v1.37.4</code></td></tr>
</tbody></table>
<p><strong>The broken runbook — four root causes:</strong> (1) <code>w2</code> was never <code>prep</code>ped (step 8 reports ✗); (2) <code>cni</code> stands before <code>kubeconfig</code> (step 4); (3) <code>init</code> ran a second time (step 7); (4) <code>join</code> of w1 after 26 hours with the old token (step 9). The two remaining ✗ lines (steps 6 and 10) are consequences of fault (2): the CNI was never installed so the node is not Ready and CoreDNS is Pending. The corrected runbook (<code>runbook-loi-giai.yaml</code>) runs with 0 faults:</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/02-runbook-sim.mjs chay/cka-2-6-lab/runbook-loi-giai.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubeadm-join (token mặc định sống 24 giờ).
Bỏ qua: thời gian chờ kéo ảnh và khởi động pod (mô phỏng coi CNI xong là node Ready ngay), mạng giữa node, mọi lỗi ngẫu nhiên.
Sổ tay: chay/cka-2-6-lab/runbook-loi-giai.yaml
✓ bước 1 [ 0m] all prep        chuẩn bị xong cp1, w1, w2
✓ bước 2 [ 5m] cp1 init        init xong, token đầu tiên tạo lúc 5m
✓ bước 3 [ 8m] cp1 kubeconfig  kubectl đã có kubeconfig
✓ bước 4 [ 9m] cp1 get-nodes   thấy cp1=NotReady
✓ bước 5 [10m] cp1 cni         CNI đã cài, mạng pod có
✓ bước 6 [11m] w2  join        w2 đã join (token còn hạn)
✓ bước 7 [12m] w1  join        w1 đã join (token còn hạn)
✓ bước 8 [15m] cp1 get-nodes   thấy cp1=Ready, w1=Ready, w2=Ready
✓ bước 9 [16m] cp1 get-coredns CoreDNS Running

Tổng kết: 9 bước, 0 lỗi</div>
<p><strong>The SAN explanation (task 4), a model:</strong> a certificate proves "this machine is the one named X". The client checks two things: whether the signature comes from a CA it trusts, and whether the name it called is in the SAN. The certificate from <code>hong/</code> is signed by the right CA but its SAN lacks <code>api.labflow.lab</code> (the load balancer's alias — kubeadm cannot know this name so it does not add it, and the <code>certSANs</code> of <code>hong/</code> does not list it either), so <code>openssl verify -verify_hostname</code> reports <code>hostname mismatch</code>. The endpoint <code>10.0.0.11</code> and <code>kubernetes.default.svc</code> still match because kubeadm adds them to the SAN itself. R12 is therefore the lesson's defensive rule: it also catches what kubeadm would handle on its own, but a real mismatch comes only from an extra name. <strong>Task A, solution:</strong> the file <code>de-loi-giai.yaml</code> (read with js-yaml by <code>05</code>, scoring 5/5):</p>
<pre><code class="language-yaml"># Lời giải đề luyện của bài 2.6 (bài tự soạn).
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
apiServer:
  certSANs:
    - cp.labflow.lab
    - cp1
    - 10.0.0.11
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd</code></pre>
<p><strong>Task B, model solution:</strong> if you used step G — <code>systemctl is-active containerd kubelet</code> shows <code>containerd</code> as <code>inactive</code>; <code>sudo systemctl start containerd</code> then wait; <code>kubectl get nodes</code> shows <code>w2 Ready</code>. One sentence of explanation: "the kubelet had no container runtime to talk to, so it reported the node as not ready". If the culprit was something else (swap, cgroup driver, CNI), the decision table in section 10 gives the matching command.</p>
<h3>17. Related knowledge — where to go next</h3>
<ul>
<li><strong>Lesson 2.7</strong> — the chapter 2 quiz (8 questions): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-7-quiz">2.7</a>.</li>
<li><strong>Chapter 3</strong> — upgrading the cluster you just built: version skew and release cadence (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>), step-by-step upgrade (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</li>
<li><strong>Chapter 4</strong> — etcd snapshots and restore on this very cluster (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</li>
<li><strong>Chapter 5</strong> — the real PKI of the cluster and certificate renewal (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
<li><strong>Chapter 10</strong> — the debugging tree for a broken control plane (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>); <strong>chapter 13</strong> — rebuild everything as the end-of-course project (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>).</li>
<li><strong>Other courses:</strong> secrets in Git in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a>; building machines from code in <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (still being written); debugging with a method in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">debug-co-phuong-phap 1.1</a>.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your machine: run <code>node chay/cka-2-6-lab/01-kiem-ho-so.mjs chay/cka-2-6-lab/hong</code>; edit each file of your copy of <code>hong/</code> following the reported lines until the summary says <code>0 lỗi</code>. Record the order you fixed things in and which rule forced you to fix two places.</li>
<li>Run <code>02-runbook-sim.mjs</code> on <code>runbook-hong.yaml</code>; create <code>runbook-cua-toi.yaml</code> fixing all four root causes and run it again.</li>
<li>Run <code>03-pki-san.mjs</code>; edit the <code>certSANs</code> list of <code>hong/kubeadm.yaml</code> (add <code>api.labflow.lab</code>) and run again: which lines flip from ✗ to ✓?</li>
<li>On the three virtual machines: do chain A–F of section 8 with your own <code>kubeadm.yaml</code>, fill in <code>ho-so-moc2.yaml</code> from real measurements, run <code>04-cham-moc2.mjs</code>.</li></ol>
<p><strong>Done when:</strong> your repaired copy of <code>hong/</code> reports <code>0 lỗi</code>; <code>runbook-cua-toi.yaml</code> reports <code>0 lỗi</code>; <code>04-cham-moc2.mjs</code> prints <code>Điểm: 10/10</code> for the dossier measured on your cluster.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cross-check</span><span class="v">putting two files side by side and checking the places where they must agree, even though each file is valid on its own</span></div>
  <div class="kv"><span class="k">Build dossier</span><span class="v">the set of files in Git describing the machines, the kubeadm configuration and the CNI so someone else can rebuild the cluster</span></div>
  <div class="kv"><span class="k">Runbook</span><span class="v">an ordered list of steps with "what you expect to see" checkpoints after the main ones</span></div>
  <div class="kv"><span class="k">controlPlaneEndpoint</span><span class="v">the name:port every client uses to call the apiserver, set at init time</span></div>
  <div class="kv"><span class="k">SAN (Subject Alternative Name)</span><span class="v">the list of names/IPs inside a certificate; the name a client calls must be in it</span></div>
  <div class="kv"><span class="k">Static check</span><span class="v">checking by reading and comparing files, without running the real system</span></div>
  <div class="kv"><span class="k">Checkpoint</span><span class="v">a real-run step that confirms a result, for example nodes Ready and CoreDNS Running</span></div>
  <div class="kv"><span class="k">Root cause</span><span class="v">the first fault in time; later faults are usually only consequences</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Valid files one by one are not enough: a build dossier breaks at the <em>joints</em> — the pod range, the cgroup driver, the endpoint and SAN, the versions.</li>
<li>The build order is a state machine: prep → init → kubeconfig → CNI → join, and a token lives only 24 hours.</li>
<li>A NotReady node right after init is the correct result; the root cause is the first red line in time, later lines are usually only consequences.</li>
<li>kubeadm itself puts the endpoint, the advertise address and the node name into the SAN; an extra name (a load balancer alias/VIP) missing from <code>certSANs</code> makes clients that call it refuse even with the right CA; <code>openssl verify</code> shows it before you build the cluster.</li>
<li>A green static check does not replace a real run: the final evidence is three nodes Ready, CoreDNS Running and a kubeconfig pointing at the endpoint.</li>
<li>Milestone 2: configuration files in Git (no secrets), a three-node cluster you can rebuild, a measured dossier and the tag <code>moc-2</code>.</li></ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">The official page on init, join, the CNI and the limits of a single-control-plane cluster — the base of the whole lab.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm Configuration (v1beta4)</span><span class="lc-sub">Every field of InitConfiguration and ClusterConfiguration; look here when the checker reports a file-shape error.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The skew limits between kubelet, kubectl and apiserver — the basis of R05.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The list of cluster certificates and their SANs — read it together with section 6.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Calico quickstart</span><span class="lc-sub">How to install Calico with the operator, where the cidr must match podSubnet.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including Reddit "Pi-Day" (14 March 2023) and Datadog (8 March 2023).</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official exam page: hands-on on the command line, 2 hours.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Lab + Mốc dự án 2</span>
<h2>Dựng cụm LabFlow từ hồ sơ nằm trong Git: kiểm chéo cả năm bài của chương 2 trước khi gõ kubeadm init, rồi nộp Mốc dự án 2</h2>
<p class="lead">Năm bài của chương 2 dạy từng mảnh: chuẩn bị node, <code>init</code> và <code>join</code>, CNI, tệp cấu hình, control plane sẵn sàng cao. Bài lab này ghép các mảnh lại. Bạn sẽ chạy một bộ kiểm chéo (13 phép kiểm) trên "hồ sơ dựng cụm", tìm 13 lỗi trong bản hỏng, sắp lại một sổ tay dựng cụm sai thứ tự, dùng openssl thật để thấy một chứng chỉ apiserver thiếu tên endpoint bị từ chối ra sao — rồi dựng cụm kubeadm thật trên ba máy ảo của bạn, với tệp cấu hình nằm trong Git. Đó là Mốc dự án 2 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-2-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-2-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 2: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">bài 2.1</a> (swap, module nhân, sysctl, containerd và cgroup driver), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">bài 2.2</a> (init, join, token, mã băm discovery), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">bài 2.3</a> (vì sao NotReady tới khi có CNI, dải pod), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">bài 2.4</a> (tệp cấu hình v1beta4) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">bài 2.5</a> (controlPlaneEndpoint và HA). Nền ứng dụng — Pod, Deployment, kiến trúc cụm — ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>. Bài này KHÔNG giảng lại: nó dùng cả năm cùng lúc, và mỗi phép kiểm ghi rõ thuộc bài nào — chỗ nào bạn lúng túng thì quay lại đúng bài đó.</p></div>
<h3>1. Đề bài: tuần đầu thực tập, một ticket</h3>
<p class="note-ct">Tình huống minh hoạ (không phải sự việc có thật): mentor ở một dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps — "Dựng cụm lab ba node bằng kubeadm cho đội. Anh không muốn thấy em gõ lệnh trên máy rồi quên: mọi thứ phải là tệp trong Git để người khác dựng lại được. Trước khi chạy <code>kubeadm init</code>, em nộp anh bản kiểm hồ sơ. Dựng xong, em nộp bằng chứng: ba node Ready, CoreDNS chạy, kubeconfig trỏ vào endpoint, và tag moc-2." Đây là kiểu việc thật của tuần đầu: được dựng trên môi trường nháp, có người soát hồ sơ, và bằng chứng quý hơn lời hứa "em làm xong rồi".</p>
<p>Bạn làm tám việc. Mỗi việc ôn một phần của chương 2:</p>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm trong lab này</th></tr></thead><tbody>
<tr><td>2.1</td><td>swap tắt; <code>overlay</code> + <code>br_netfilter</code>; hai sysctl; containerd và kubelet cùng cgroup driver; lệch phiên bản</td><td><code>01</code> R01–R05; <code>04</code> M2</td></tr>
<tr><td>2.2</td><td>init/join; token sống 24 giờ; bí mật không vào Git; criSocket đúng runtime</td><td><code>01</code> R06, R07, R13; <code>02</code> (cả sổ tay)</td></tr>
<tr><td>2.3</td><td>chưa có CNI thì node NotReady, CoreDNS Pending; dải pod không đè và khớp CNI</td><td><code>01</code> R09, R10; <code>02</code> bước cni; <code>04</code> M3, M4</td></tr>
<tr><td>2.4</td><td>v1beta4; extraArgs là danh sách; SAN của chứng chỉ; <code>kubeadm config validate</code></td><td><code>01</code> R08, R12; <code>03</code>; <code>04</code> M9</td></tr>
<tr><td>2.5</td><td>controlPlaneEndpoint là tên riêng, kubeconfig trỏ vào đó</td><td><code>01</code> R11; <code>03</code>; <code>04</code> M5, M6</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc hồ sơ tốt</span><span class="lz-d"><code>01</code> chạy trên <code>tot/</code>: 23 phép kiểm, 0 lỗi</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm lỗi hồ sơ hỏng</span><span class="lz-d"><code>01</code> trên <code>hong/</code>: tìm đủ 13 lỗi</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sắp thứ tự dựng</span><span class="lz-d"><code>02</code>: máy trạng thái chạy sổ tay tốt và sổ tay hỏng</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chứng chỉ và kubeconfig</span><span class="lz-d"><code>03</code>: openssl + kubectl thật</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Dựng thật</span><span class="lz-d">ba máy ảo: validate → init → CNI → join</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đo, chấm, nộp</span><span class="lz-d"><code>04</code> chấm hồ sơ bạn đo; tag <code>moc-2</code></span></div>
</div>
<div class="callout ok"><p><strong>Điều kiện để chạy mã trong bài:</strong> Node 22 trở lên, <code>openssl</code> và <code>kubectl</code> có trong PATH (chỉ cần phần client — các lệnh <code>kubectl config</code> của bài không nói chuyện với cụm), và gói <code>js-yaml</code> (<code>npm install js-yaml@4</code> trong thư mục làm việc). Mã trong bài viết theo đường dẫn <code>chay/cka-2-6-lab/…</code> của kho bài; ở máy bạn hãy lưu cùng cấu trúc (hoặc đổi đường dẫn) trong thư mục <code>labflow-cluster/moc2</code>. Output in trong bài chạy trên máy soạn (macOS arm64, Node 26.8.1, kubectl v1.34.1, openssl 4.1.0, ngày 10/12/2026) — máy bạn sẽ khác ngày giờ và số khóa, nhưng cùng dạng. Mục 8 chạy trên ba máy ảo của bạn (<code>cp1</code>, <code>w1</code>, <code>w2</code> — xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>).</p></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Lưu <code>lib.mjs</code> và <code>01-kiem-ho-so.mjs</code>. Tự viết (3–4 dòng) vào README: mỗi phép kiểm R01–R13 bảo vệ điều gì, thuộc bài nào của chương 2.</li>
<li>Chạy <code>01</code> trên <code>hong/</code> (output ở mục 4). Với MỖI dòng ✗, viết một câu "triệu chứng tôi sẽ thấy trên cụm" và một câu "tôi sửa ở đâu". Sau đó mới đối chiếu lời giải cuối bài.</li>
<li>Chạy <code>02-runbook-sim.mjs</code> trên <code>runbook-hong.yaml</code>: chỉ ra BỐN lỗi gốc trong sáu dòng ✗ và sửa tệp thành <code>runbook-cua-toi.yaml</code> cho tới khi 0 lỗi.</li>
<li>Chạy <code>03-pki-san.mjs</code>; giải thích bằng lời của bạn vì sao chứng chỉ của <code>hong/</code> bị "hostname mismatch" với alias <code>api.labflow.lab</code> nhưng vẫn khớp địa chỉ endpoint và <code>kubernetes.default.svc</code> (gợi ý: tên nào kubeadm tự thêm, tên nào không?).</li>
<li>Dựng cụm thật trên ba máy ảo (mục 8) bằng <code>kubeadm.yaml</code> của chính bạn; mọi tệp cấu hình nằm trong Git, không có token hay <code>certificateKey</code>.</li>
<li>Điền <code>ho-so-moc2.yaml</code> từ số đo thật và chạy <code>04-cham-moc2.mjs</code> cho tới khi được 10/10.</li>
<li>Làm hai tác vụ kiểu CKA ở mục 10 trong thời gian gợi ý.</li></ol>
<h3>2. Hồ sơ dựng cụm là gì, và vì sao kiểm chéo</h3>
<p><strong>Hồ sơ dựng cụm</strong> (build dossier) ở đây là ba tệp nằm cạnh nhau trong Git: <code>nodes.yaml</code> (ảnh chụp trạng thái ba máy: swap, module, sysctl, phiên bản), <code>kubeadm.yaml</code> (cấu hình kubeadm, bài 2.4) và <code>calico-installation.yaml</code> (cấu hình CNI, bài 2.3). Mỗi tệp tự nó có thể "hợp lệ" — YAML đúng, kubeadm đọc được — mà ghép lại vẫn hỏng: Calico cấp địa chỉ pod từ dải này còn kubeadm khai dải kia; containerd dùng <code>cgroupfs</code> còn kubelet dùng <code>systemd</code>. <strong>Kiểm chéo</strong> (cross-check) là đặt các tờ giấy cạnh nhau và hỏi "chỗ hẹn nhau có khớp không?". Liên tưởng: ban điều hành toà nhà có ba người cùng giữ ba bản vẽ — bản vẽ điện, bản vẽ ống nước, bản vẽ phòng. Từng bản đều đẹp, nhưng nếu đường ống đi xuyên qua chỗ bản vẽ phòng đặt tủ điện thì phải đập tường sau khi đã xây.</p>
<p>Tệp <code>nodes.yaml</code> dưới đây là <em>ảnh chụp do bài tự đặt</em> (không đọc từ máy thật); trên máy của bạn mỗi trường lấy bằng một lệnh ở mục 8. Đây là node đầu (các node khác cùng dạng). Để ý trường <code>clientNames</code>: tên <em>phụ</em> (alias DNS của load balancer công khai) mà client sẽ gọi — kubeadm không tự biết tên này, nên nó phải có trong <code>certSANs</code> (quy tắc R12 bên dưới, và mục 6):</p>
<pre><code class="language-yaml"># Ảnh chụp ba node của cụm LabFlow — do bài TỰ ĐẶT để mô phỏng (không đọc từ máy thật).
# Trên máy của bạn, mỗi trường lấy bằng một lệnh (xem mục 7 của bài).
apiserverVersion: 1.37.4
nodeNetwork: 10.0.0.0/24
# Tên KHÁC mà client sẽ gọi apiserver (alias DNS của load balancer công khai). kubeadm không tự biết tên này nên nó phải nằm trong certSANs.
clientNames: [api.labflow.lab]
nodes:
  - name: cp1
    role: control-plane
    ip: 10.0.0.11
    swapOn: false
    modules: [overlay, br_netfilter]
    sysctl: { net.ipv4.ip_forward: 1, net.bridge.bridge-nf-call-iptables: 1 }
    containerd: { SystemdCgroup: true, runtimeSocket: "unix:///run/containerd/containerd.sock" }
    versions: { kubelet: 1.37.4, kubeadm: 1.37.4, kubectl: 1.37.4 }</code></pre>
<p>Và tệp cấu hình kubeadm của Mốc 2: MỘT control plane, nhưng đã đặt <code>controlPlaneEndpoint</code> từ đầu (bài 2.5 giải thích vì sao phải làm lúc này chứ không phải sau). Để ý ba chỗ mà các phép kiểm sẽ so sánh: <code>podSubnet</code>, <code>controlPlaneEndpoint</code> và <code>certSANs</code>.</p>
<pre><code class="language-yaml"># Tệp cấu hình kubeadm của cụm LabFlow cho Mốc 2: MỘT control plane, nhưng đã đặt controlPlaneEndpoint từ đầu (bài 2.5).
# KHÔNG đặt token hay certificateKey vào tệp này: tệp nằm trong Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
etcd:
  local:
    dataDir: /var/lib/etcd
apiServer:
  certSANs:
    - cp.labflow.lab
    - cp1
    - 10.0.0.11
    - api.labflow.lab   # alias của load balancer công khai: kubeadm không tự thêm tên này
  extraArgs:
    - name: event-ttl
      value: 2h
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd</code></pre>
<p>Phần Calico trong cùng hồ sơ — <code>cidr</code> phải bằng <code>podSubnet</code> ở trên:</p>
<pre><code class="language-yaml">apiVersion: operator.tigera.io/v1
kind: Installation
metadata:
  name: default
spec:
  calicoNetwork:
    ipPools:
      - name: default-ipv4-ippool
        blockSize: 26
        cidr: 10.244.0.0/16
        encapsulation: VXLANCrossSubnet</code></pre>
<h3>3. Mã khởi đầu 1 — 01-kiem-ho-so.mjs: mười ba phép kiểm chéo</h3>
<p><code>lib.mjs</code> đọc ba tệp bằng js-yaml rồi chạy 13 quy tắc; <code>01-kiem-ho-so.mjs</code> in kết quả. Đây là ba quy tắc tiêu biểu — mỗi quy tắc là một so sánh giữa hai nơi (đọc kỹ chỗ <code>cd === kubeletDriver</code>, <code>cidrs.includes(pod)</code>, và <code>host !== adv</code>):</p>
<pre><code class="language-javascript">  const kubeletDriver = kc.cgroupDriver ?? 'systemd'; // giả định của bài khi tệp không ghi rõ (tệp mẫu luôn ghi rõ)
  …
    const cd = n.containerd.SystemdCgroup ? 'systemd' : 'cgroupfs';
    add('R04', '2.1', cd === kubeletDriver, cd === kubeletDriver ? &#96;&#36;{n.name}: containerd và kubelet cùng dùng &#36;{cd}&#96; : &#96;&#36;{n.name}: containerd dùng &#36;{cd} nhưng kubelet dùng &#36;{kubeletDriver} — hai bên đọc hai bản nội quy&#96;);
  …
  const cidrs = (calico.spec?.calicoNetwork?.ipPools ?? []).map((p) =&gt; p.cidr);
  add('R10', '2.3', cidrs.includes(pod), cidrs.includes(pod) ? &#96;Calico cidr &#36;{pod} khớp podSubnet&#96; : &#96;Calico cidr &#36;{cidrs.join(', ')} khác podSubnet &#36;{pod} — pod nhận địa chỉ ngoài dải mà kubeadm đã khai&#96;);
  …
  const ep = cc.controlPlaneEndpoint, host = hostOf(ep), adv = init.localAPIEndpoint?.advertiseAddress;
  const ipNode = nodes.nodes.some((n) =&gt; n.ip === host);
  add('R11', '2.5', !!ep &amp;&amp; host !== adv &amp;&amp; !ipNode, !ep ? 'chưa có controlPlaneEndpoint — kubeadm không hỗ trợ nâng cụm này lên HA về sau' : (host === adv || ipNode) ? &#96;endpoint &#36;{ep} là địa chỉ của chính một node — không có chỗ đặt load balancer&#96; : &#96;endpoint &#36;{ep} là một tên riêng, không phải IP của node nào&#96;);</code></pre>
<p>Quy tắc <code>R12</code> (SAN) có hai nửa, và cả hai đều là <strong>quy tắc của bài</strong>, không phải kiểm tra của kubeadm. Nửa <em>thật</em>: mọi tên <em>phụ</em> mà client sẽ gọi (alias DNS, VIP, IP công khai của load balancer — ghi ở <code>clientNames</code>) phải có trong <code>certSANs</code>, vì kubeadm không tự biết chúng; thiếu thì client gọi bằng tên đó sẽ gặp x509 mismatch. Nửa <em>phòng thủ</em>: bài bắt ghi rõ host của <code>controlPlaneEndpoint</code> và địa chỉ <code>advertiseAddress</code> vào <code>certSANs</code> cho hồ sơ tự mô tả, dù kubeadm luôn tự đưa hai thứ đó (cùng tên node) vào chứng chỉ — thiếu hai tên này <strong>không</strong> làm kubeadm thật lỗi mismatch. Các quy tắc còn lại dựa trên trang tài liệu ghi ở dòng đầu của output. Chạy trên hồ sơ tốt:</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/01-kiem-ho-so.mjs chay/cka-2-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/container-runtimes/ , kubernetes.io/releases/version-skew-policy/ , kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/ . R12 là quy tắc của bài.
Bỏ qua: không đọc máy thật (nodes.yaml là ảnh chụp bài tự đặt), không chạy kubeadm preflight, không kiểm mạng giữa node.
Thư mục: chay/cka-2-6-lab/tot
  đọc được: InitConfiguration (kubeadm.k8s.io/v1beta4)
  đọc được: ClusterConfiguration (kubeadm.k8s.io/v1beta4)
  đọc được: KubeletConfiguration (kubelet.config.k8s.io/v1beta1)
  đọc được: Installation default (operator.tigera.io/v1)
  đọc được: nodes.yaml với 3 node (cp1, w1, w2)

✓ R01 [bài 2.1] cp1: swap tắt
✓ R02 [bài 2.1] cp1: đủ overlay + br_netfilter
✓ R03 [bài 2.1] cp1: sysctl ip_forward và bridge-nf-call-iptables = 1
✓ R04 [bài 2.1] cp1: containerd và kubelet cùng dùng systemd
✓ R05 [bài 2.1] cp1: kubelet 1.37.4, kubectl 1.37.4 trong giới hạn lệch phiên bản với apiserver 1.37.4
✓ R01 [bài 2.1] w1: swap tắt
✓ R02 [bài 2.1] w1: đủ overlay + br_netfilter
✓ R03 [bài 2.1] w1: sysctl ip_forward và bridge-nf-call-iptables = 1
✓ R04 [bài 2.1] w1: containerd và kubelet cùng dùng systemd
✓ R05 [bài 2.1] w1: kubelet 1.37.4, kubectl 1.37.4 trong giới hạn lệch phiên bản với apiserver 1.37.4
✓ R01 [bài 2.1] w2: swap tắt
✓ R02 [bài 2.1] w2: đủ overlay + br_netfilter
✓ R03 [bài 2.1] w2: sysctl ip_forward và bridge-nf-call-iptables = 1
✓ R04 [bài 2.1] w2: containerd và kubelet cùng dùng systemd
✓ R05 [bài 2.1] w2: kubelet 1.37.4, kubectl 1.36.9 trong giới hạn lệch phiên bản với apiserver 1.37.4
✓ R06 [bài 2.2] criSocket unix:///run/containerd/containerd.sock khớp runtime trên cp1
✓ R07 [bài 2.2] tệp không chứa token hay certificateKey
✓ R08 [bài 2.4] apiVersion v1beta4 và extraArgs đúng dạng danh sách
✓ R09 [bài 2.3] podSubnet 10.244.0.0/16, serviceSubnet 10.96.0.0/12, mạng node 10.0.0.0/24 không đè nhau
✓ R10 [bài 2.3] Calico cidr 10.244.0.0/16 khớp podSubnet
✓ R11 [bài 2.5] endpoint cp.labflow.lab:6443 là một tên riêng, không phải IP của node nào
✓ R12 [bài 2.4] certSANs có mọi tên phụ client sẽ gọi, và ghi rõ endpoint + địa chỉ advertise
✓ R13 [bài 2.2] tên node cp1 và kubernetesVersion v1.37.4 khớp hồ sơ

Tổng kết: 23 phép kiểm, 0 lỗi</div>
<p>Nhớ đây là <strong>mô phỏng</strong>: nó giữ các quy tắc ghi ở dòng đầu và <em>bỏ qua</em> máy thật, mạng giữa node, đĩa, đồng hồ. 23 dấu ✓ nghĩa là hồ sơ nhất quán, không có nghĩa là cụm sẽ dựng được (mục 12 nói rõ chỗ này). Bảng dưới là 13 quy tắc cùng việc chúng bảo vệ — đọc cột cuối như danh sách "nếu bỏ qua, tôi sẽ thấy gì":</p>
<table><thead><tr><th>Quy tắc</th><th>Bài</th><th>So sánh giữa</th><th>Nếu bỏ qua, bạn sẽ thấy</th></tr></thead><tbody>
<tr><td>R01</td><td>2.1</td><td>swap của node ↔ <code>failSwapOn</code> mặc định</td><td>kubelet từ chối khởi động; node không vào cụm</td></tr>
<tr><td>R02</td><td>2.1</td><td>module nhân của node ↔ nhu cầu của mạng cụm</td><td>thiếu <code>br_netfilter</code>: gói tin qua cầu không đi qua iptables, Service hoạt động sai</td></tr>
<tr><td>R03</td><td>2.1</td><td>sysctl của node ↔ giá trị cần là 1</td><td><code>ip_forward=0</code>: kubeadm preflight từ chối; pod không định tuyến được giữa các mạng</td></tr>
<tr><td>R04</td><td>2.1</td><td>containerd (<code>SystemdCgroup</code>) ↔ kubelet (<code>cgroupDriver</code>)</td><td>hai bên quản cgroup theo hai cách; pod chập chờn, kubelet và containerd lệch nhau</td></tr>
<tr><td>R05</td><td>2.1</td><td>phiên bản kubelet/kubectl ↔ apiserver</td><td>kubelet mới hơn apiserver hoặc cũ quá 3 minor: ngoài chính sách được hỗ trợ</td></tr>
<tr><td>R06</td><td>2.2</td><td><code>criSocket</code> trong cấu hình ↔ socket thật của runtime</td><td>init/join không nối được runtime; lỗi ngay ở preflight</td></tr>
<tr><td>R07</td><td>2.2</td><td>nội dung tệp ↔ quy tắc "bí mật không vào Git"</td><td>token hoặc <code>certificateKey</code> nằm vĩnh viễn trong lịch sử Git</td></tr>
<tr><td>R08</td><td>2.4</td><td>dạng trường <code>extraArgs</code> ↔ schema v1beta4</td><td>kubeadm từ chối tệp (hoặc đọc sai) — lỗi cú pháp kiểu v1beta3</td></tr>
<tr><td>R09</td><td>2.3</td><td>podSubnet ↔ serviceSubnet ↔ mạng node</td><td>dải đè nhau: định tuyến nhầm, pod tới Service hay node đi sai đường</td></tr>
<tr><td>R10</td><td>2.3</td><td>podSubnet (kubeadm) ↔ cidr của Calico</td><td>kubeadm chia dải này cho node, Calico cấp địa chỉ từ dải khác</td></tr>
<tr><td>R11</td><td>2.5</td><td>endpoint ↔ địa chỉ của chính một node</td><td>sau này không đặt được load balancer; kubeconfig dính vào một máy</td></tr>
<tr><td>R12</td><td>2.4</td><td>certSANs ↔ tên <em>phụ</em> client sẽ gọi (alias/VIP/IP công khai của LB), cộng endpoint và advertise ghi rõ</td><td>tên phụ thiếu: x509 hostname/IP mismatch khi client gọi bằng tên đó (mục 6). Endpoint/advertise thiếu chỉ vi phạm quy tắc phòng thủ của bài — kubeadm vẫn tự thêm hai tên đó</td></tr>
<tr><td>R13</td><td>2.2</td><td>tên node + kubernetesVersion ↔ hồ sơ máy</td><td>kéo ảnh control plane khác phiên bản kubelet đã cài; tên node không như dự kiến</td></tr>
</tbody></table>
<h3>4. Bài tập đọc lỗi: mười ba lỗi của hồ sơ hong/</h3>
<p>Thư mục <code>hong/</code> có cùng ba tệp nhưng mỗi quy tắc bị vi phạm đúng một lần. Chạy bộ kiểm; bên dưới đã rút các dòng ✓ cho gọn (thay bằng dòng <code>…</code>). <strong>Đừng mở lời giải ngay</strong>: với mỗi ✗, tự viết "tôi sẽ thấy gì" và "sửa ở đâu" trước.</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/01-kiem-ho-so.mjs chay/cka-2-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/container-runtimes/ , kubernetes.io/releases/version-skew-policy/ , kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/ . R12 là quy tắc của bài.
Bỏ qua: không đọc máy thật (nodes.yaml là ảnh chụp bài tự đặt), không chạy kubeadm preflight, không kiểm mạng giữa node.
Thư mục: chay/cka-2-6-lab/hong
…

…
✗ R01 [bài 2.1] w1: swap đang bật, failSwapOn mặc định true → kubelet từ chối chạy
…
✗ R04 [bài 2.1] w1: containerd dùng cgroupfs nhưng kubelet dùng systemd — hai bên đọc hai bản nội quy
…
✗ R02 [bài 2.1] w2: thiếu module nhân br_netfilter
✗ R03 [bài 2.1] w2: sysctl net.ipv4.ip_forward=0 (cần 1)
…
✗ R05 [bài 2.1] w2: kubelet 1.38.0 MỚI hơn apiserver 1.37.4
✗ R06 [bài 2.2] criSocket unix:///var/run/cri-dockerd.sock khác socket containerd thật trên cp1 (unix:///run/containerd/containerd.sock)
✗ R07 [bài 2.2] tệp chứa certificateKey — bí mật, không được vào Git
✗ R08 [bài 2.4] extraArgs của apiServer đang là bản đồ tên: giá trị (kiểu v1beta3); v1beta4 cần danh sách {name, value}
✗ R09 [bài 2.3] podSubnet 10.0.0.0/16 đè mạng node 10.0.0.0/24
✗ R10 [bài 2.3] Calico cidr 192.168.0.0/16 khác podSubnet 10.0.0.0/16 — pod nhận địa chỉ ngoài dải mà kubeadm đã khai
✗ R11 [bài 2.5] endpoint 10.0.0.11:6443 là địa chỉ của chính một node — không có chỗ đặt load balancer
✗ R12 [bài 2.4] certSANs thiếu api.labflow.lab — tên client sẽ gọi mà kubeadm KHÔNG tự thêm (lỗi x509 mismatch thật); chưa ghi 10.0.0.11 (quy tắc phòng thủ của bài; kubeadm vẫn tự thêm nên riêng điều này không gây mismatch)
✗ R13 [bài 2.2] kubernetesVersion v1.36.9 khác phiên bản apiserver dự định v1.37.4

Tổng kết: 23 phép kiểm, 13 lỗi — các quy tắc lỗi: R01 R04 R02 R03 R05 R06 R07 R08 R09 R10 R11 R12 R13</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Một dòng ✗ không phải là cả vấn đề.</strong> R09 (podSubnet đè mạng node) và R10 (Calico cidr khác podSubnet) trông như một lỗi "sai dải pod" nhưng là hai lỗi ở hai nơi: sửa một nơi mà quên nơi kia thì bộ kiểm vẫn đỏ. Tương tự R11 và R12: đổi endpoint sang tên riêng thì kubeadm tự đưa tên đó vào chứng chỉ, nhưng nếu load balancer còn có một alias hay IP công khai khác mà client gọi, tên phụ ấy kubeadm không biết — không có trong certSANs thì client gọi bằng nó vẫn gặp x509 mismatch. Mỗi lần sửa, chạy lại cả bộ kiểm chứ đừng chỉ nhìn dòng vừa sửa.</p></div>
<h3>5. Mã khởi đầu 2 — 02-runbook-sim.mjs: thứ tự dựng cụm là một máy trạng thái</h3>
<p>Hồ sơ nhất quán mới là một nửa. Nửa kia là <strong>thứ tự</strong>: bước nào phải xong trước bước nào. Đây là sổ tay (runbook) mười bước của cụm LabFlow, viết thành YAML. Mỗi bước có thời điểm <code>at</code>, node <code>on</code>, việc <code>do</code>; các bước <code>get-nodes</code> và <code>get-coredns</code> là điểm kiểm — chúng khai điều bạn <em>mong thấy</em> (<code>expect</code>).</p>
<pre><code class="language-yaml"># Sổ tay dựng cụm LabFlow (Mốc 2): thứ tự các bước và những gì phải thấy ở các điểm kiểm. Bài tự đặt.
tokenTtl: 24h
steps:
  - { at: 0m,  on: all, do: prep,       note: "chạy chuan-bi-node.sh trên cp1, w1, w2" }
  - { at: 5m,  on: cp1, do: init,       note: "kubeadm init --config kubeadm.yaml" }
  - { at: 8m,  on: cp1, do: kubeconfig, note: "mkdir -p $HOME/.kube &amp;&amp; sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config" }
  - { at: 9m,  on: cp1, do: get-nodes,  expect: { cp1: NotReady }, note: "chưa có CNI: node phải NotReady" }
  - { at: 10m, on: cp1, do: cni,        note: "cài Calico bằng operator (bài 2.3)" }
  - { at: 12m, on: w1,  do: join,       note: "kubeadm join cp.labflow.lab:6443 --token … --discovery-token-ca-cert-hash sha256:…" }
  - { at: 13m, on: w2,  do: join,       note: "như w1" }
  - { at: 15m, on: cp1, do: get-nodes,  expect: { cp1: Ready, w1: Ready, w2: Ready }, note: "đủ ba node Ready" }
  - { at: 16m, on: cp1, do: get-coredns, expect: Running, note: "CoreDNS chạy được khi đã có mạng pod" }
  - { at: 20m, on: cp1, do: git,        note: "git add kubeadm.yaml calico-installation.yaml &amp;&amp; git tag moc-2" }</code></pre>
<p><code>02-runbook-sim.mjs</code> chạy sổ tay qua một máy trạng thái nhỏ: biết cụm đã init chưa, kubectl đã có kubeconfig chưa, CNI đã cài chưa, token tạo lúc nào, node nào đã chuẩn bị. Quy tắc lấy từ bài 2.2 và 2.3 (token mặc định sống 24 giờ; node NotReady và CoreDNS Pending tới khi có CNI) và trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">Creating a cluster with kubeadm</a>. Nó <em>bỏ qua</em> thời gian chờ kéo ảnh và khởi động pod (coi CNI xong là node Ready ngay) và mọi lỗi mạng.</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/02-runbook-sim.mjs chay/cka-2-6-lab/runbook-tot.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubeadm-join (token mặc định sống 24 giờ).
Bỏ qua: thời gian chờ kéo ảnh và khởi động pod (mô phỏng coi CNI xong là node Ready ngay), mạng giữa node, mọi lỗi ngẫu nhiên.
Sổ tay: chay/cka-2-6-lab/runbook-tot.yaml
✓ bước 1 [ 0m] all prep        chuẩn bị xong cp1, w1, w2
✓ bước 2 [ 5m] cp1 init        init xong, token đầu tiên tạo lúc 5m
✓ bước 3 [ 8m] cp1 kubeconfig  kubectl đã có kubeconfig
✓ bước 4 [ 9m] cp1 get-nodes   thấy cp1=NotReady
✓ bước 5 [10m] cp1 cni         CNI đã cài, mạng pod có
✓ bước 6 [12m] w1  join        w1 đã join (token còn hạn)
✓ bước 7 [13m] w2  join        w2 đã join (token còn hạn)
✓ bước 8 [15m] cp1 get-nodes   thấy cp1=Ready, w1=Ready, w2=Ready
✓ bước 9 [16m] cp1 get-coredns CoreDNS Running
✓ bước 10 [20m] cp1 git         ghi vào Git (mô phỏng không kiểm nội dung tệp)

Tổng kết: 10 bước, 0 lỗi</div>
<p>Để ý bước 4: ngay sau <code>init</code> và <strong>trước</strong> CNI, sổ tay <em>mong</em> <code>cp1=NotReady</code>. Nhiều người mới thấy NotReady là hoảng và chạy <code>kubeadm reset</code>; ở đây nó là kết quả đúng (bài 2.3). Bây giờ là sổ tay hỏng, với bốn lỗi gốc (và vài lỗi kéo theo):</p>
<pre><code class="language-yaml"># Sổ tay HỎNG — bốn lỗi gốc (và vài lỗi kéo theo). Bài tự đặt.
tokenTtl: 24h
steps:
  - { at: 0m,  on: cp1, do: prep,       note: "chuẩn bị cp1" }
  - { at: 1m,  on: w1,  do: prep,       note: "chuẩn bị w1 (quên w2)" }
  - { at: 5m,  on: cp1, do: init,       note: "kubeadm init --config kubeadm.yaml" }
  - { at: 6m,  on: cp1, do: cni,        note: "cài Calico ngay (chưa sao chép admin.conf)" }
  - { at: 8m,  on: cp1, do: kubeconfig, note: "sao chép admin.conf" }
  - { at: 9m,  on: cp1, do: get-nodes,  expect: { cp1: Ready }, note: "mong node Ready" }
  - { at: 10m, on: cp1, do: init,       note: "chạy lại init vì tưởng hỏng" }
  - { at: 11m, on: w2,  do: join,       note: "w2 vào cụm" }
  - { at: 26h, on: w1,  do: join,       note: "hôm sau mới cho w1 vào, vẫn dùng token cũ" }
  - { at: 26h, on: cp1, do: get-coredns, expect: Running, note: "kiểm CoreDNS" }</code></pre>
<pre><code class="language-bash">node chay/cka-2-6-lab/02-runbook-sim.mjs chay/cka-2-6-lab/runbook-hong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubeadm-join (token mặc định sống 24 giờ).
Bỏ qua: thời gian chờ kéo ảnh và khởi động pod (mô phỏng coi CNI xong là node Ready ngay), mạng giữa node, mọi lỗi ngẫu nhiên.
Sổ tay: chay/cka-2-6-lab/runbook-hong.yaml
…
✗ bước 4 [ 6m] cp1 cni         kubectl chưa có kubeconfig — lệnh cài CNI sẽ không nói chuyện được với apiserver
…
✗ bước 6 [ 9m] cp1 get-nodes   mong cp1=Ready nhưng thấy cp1=NotReady (chưa có CNI)
✗ bước 7 [10m] cp1 init        preflight báo thư mục /etc/kubernetes/manifests đã có tệp — init lần hai cần kubeadm reset trước
✗ bước 8 [11m] w2  join        w2 chưa chuẩn bị — kubelet sẽ không chạy được
✗ bước 9 [26h] w1  join        token tạo lúc 5m, giờ là 26h: quá hạn 24h — chạy kubeadm token create --print-join-command
✗ bước 10 [26h] cp1 get-coredns mong Running nhưng thấy Pending (CoreDNS chờ mạng pod)

Tổng kết: 10 bước, 6 lỗi</div>
<p>Sáu dòng ✗ nhưng chỉ <strong>bốn</strong> lỗi gốc; hai dòng còn lại là hậu quả. Đây là kỹ năng gỡ lỗi quan trọng: <em>tìm dòng đỏ đầu tiên theo thời gian, sửa nó, chạy lại</em> — nhiều dòng đỏ phía sau tự hết. Bài tập 3 của bạn: chỉ ra bốn lỗi gốc, sửa thành <code>runbook-cua-toi.yaml</code>, chạy lại tới 0 lỗi. (Phương pháp "tìm nguyên nhân gốc trước" nằm ở khoá <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">gỡ lỗi có phương pháp, bài 1.1</a>.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">prep trên MỌI node</span><span class="lz-d">swap, module, sysctl, containerd, kubeadm/kubelet — bài 2.1</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">init trên cp1</span><span class="lz-d">một lần; lần hai cần kubeadm reset — bài 2.2</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">sao chép admin.conf</span><span class="lz-d">để kubectl nói chuyện được với cụm</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">cài CNI</span><span class="lz-d">cidr khớp podSubnet — bài 2.3</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">join worker</span><span class="lz-d">token còn hạn 24 giờ, node đã prep</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">kiểm: Ready + CoreDNS</span><span class="lz-d">ba node Ready, CoreDNS Running</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Join trước hay sau CNI đều được — nhưng kubeconfig phải có trước CNI.</strong> Với kubeadm, worker có thể <code>join</code> trước khi CNI được cài (nó sẽ NotReady cho tới khi CNI có mặt); thứ KHÔNG đảo được là: <code>init</code> trước mọi thứ, sao chép <code>admin.conf</code> trước mọi lệnh <code>kubectl</code> (kể cả lệnh cài CNI), và <code>prep</code> trên node trước khi nó <code>join</code>.</p></div>
<h3>6. Mã khởi đầu 3 — 03-pki-san.mjs: openssl thật và kubectl thật</h3>
<p>Nửa "thật" của R12 nói: tên <em>phụ</em> mà client gọi phải nằm trong <code>certSANs</code>. Bây giờ chứng kiến điều gì xảy ra khi thiếu. Trước hết một điểm dễ hiểu sai: <strong>kubeadm tự đưa vào chứng chỉ apiserver</strong> host của <code>controlPlaneEndpoint</code>, <code>advertiseAddress</code>, tên node, các tên <code>kubernetes.default.svc*</code> và IP đầu của <code>serviceSubnet</code>; <code>certSANs</code> chỉ để thêm các tên <em>bổ sung</em>. Lỗi mismatch thật xảy ra khi client gọi một tên KHÁC với <code>controlPlaneEndpoint</code> — ví dụ alias DNS <code>api.labflow.lab</code> của load balancer công khai — mà tên đó không có trong <code>certSANs</code>. <code>03-pki-san.mjs</code> dựng một CA tự ký (kubeadm mặc định cho CA sống 10 năm, chứng chỉ con 1 năm — bài 2.4), <em>mô phỏng</em> các tên kubeadm tự thêm, cộng với <code>certSANs</code> của tệp, để ký hai chứng chỉ apiserver <em>giả lập</em> — một theo <code>tot/kubeadm.yaml</code>, một theo <code>hong/kubeadm.yaml</code> — rồi hỏi <code>openssl verify</code> những câu mà client thật sẽ hỏi: endpoint, địa chỉ advertise, tên trong cụm và alias công khai. Cuối cùng nó dựng kubeconfig bằng <code>kubectl config</code> (không cần cụm) và so với <code>controlPlaneEndpoint</code>. Hai đoạn chính của mã:</p>
<pre><code class="language-javascript">const tuThem = (dir) =&gt; {
  const d = docsTu(dir), cc = d.find((x) =&gt; x?.kind === 'ClusterConfiguration'), init = d.find((x) =&gt; x?.kind === 'InitConfiguration');
  const host = cc.controlPlaneEndpoint.replace(/:&#92;d+$/, '');
  return [...new Set([init.nodeRegistration.name, host, init.localAPIEndpoint.advertiseAddress, 'kubernetes', 'kubernetes.default.svc', '10.96.0.1'])];
};
  …
const THU = (dir) =&gt; {
  const host = tuThem(dir)[1];
  const l = [[host, 'endpoint của tệp này (kubeadm tự thêm)']];
  if (host !== '10.0.0.11') l.push(['10.0.0.11', 'địa chỉ advertise của cp1 (kubeadm tự thêm)']);
  l.push(['kubernetes.default.svc', 'tên trong cụm (pod gọi; kubeadm tự thêm)'], ['api.labflow.lab', 'alias DNS của load balancer công khai (CHỈ có nếu bạn ghi vào certSANs)']);
  return l;
};
  …
  for (const [ten, mota] of THU(dir)) {
    const co = isIP(ten) ? 'verify_ip' : 'verify_hostname';
    const r = sh('openssl', ['verify', '-CAfile', W + '/ca.crt', '-' + co, ten, crt]);
    const dong = r.out.split('&#92;n').filter((l) =&gt; /depth lookup|: OK/.test(l)).pop();
    console.log(&#96;  kiểm &#36;{ten.padEnd(23)} &#36;{r.ok ? '✓ KHỚP  ' : '✗ KHÔNG KHỚP'}  (&#36;{dong}) — &#36;{mota}&#96;);</code></pre>
<pre><code class="language-bash">node chay/cka-2-6-lab/03-pki-san.mjs</code></pre>
<div class="out">openssl và kubectl THẬT chạy trên máy soạn. Chứng chỉ do bài tự dựng để minh hoạ — KHÔNG phải chứng chỉ do kubeadm sinh. Phần "kubeadm tự thêm" bên dưới là mô phỏng theo cách kubeadm luôn đưa endpoint, địa chỉ advertise và tên node vào SAN (kubeadm thật còn thêm vài tên khác).
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)
Client Version: v1.34.1

# CA tự ký
subject=CN=kubernetes
issuer=CN=kubernetes

# chứng chỉ apiserver theo tot/kubeadm.yaml
  kubeadm tự thêm (mô phỏng): cp1, cp.labflow.lab, 10.0.0.11, kubernetes, kubernetes.default.svc, 10.96.0.1
  từ certSANs của tệp:        cp.labflow.lab, cp1, 10.0.0.11, api.labflow.lab
  SAN trong chứng chỉ: DNS:cp1, DNS:cp.labflow.lab, IP Address:10.0.0.11, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1, DNS:api.labflow.lab
  kiểm cp.labflow.lab          ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — endpoint của tệp này (kubeadm tự thêm)
  kiểm 10.0.0.11               ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — địa chỉ advertise của cp1 (kubeadm tự thêm)
  kiểm kubernetes.default.svc  ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — tên trong cụm (pod gọi; kubeadm tự thêm)
  kiểm api.labflow.lab         ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-tot.crt: OK) — alias DNS của load balancer công khai (CHỈ có nếu bạn ghi vào certSANs)

# chứng chỉ apiserver theo hong/kubeadm.yaml
  kubeadm tự thêm (mô phỏng): cp1, 10.0.0.11, kubernetes, kubernetes.default.svc, 10.96.0.1
  từ certSANs của tệp:        cp1
  SAN trong chứng chỉ: DNS:cp1, IP Address:10.0.0.11, DNS:kubernetes, DNS:kubernetes.default.svc, IP Address:10.96.0.1
  kiểm 10.0.0.11               ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-hong.crt: OK) — endpoint của tệp này (kubeadm tự thêm)
  kiểm kubernetes.default.svc  ✓ KHỚP    (tmp/cka-2-6-lab/apiserver-hong.crt: OK) — tên trong cụm (pod gọi; kubeadm tự thêm)
  kiểm api.labflow.lab         ✗ KHÔNG KHỚP  (error 62 at 0 depth lookup: hostname mismatch) — alias DNS của load balancer công khai (CHỈ có nếu bạn ghi vào certSANs)

# hạn chứng chỉ apiserver vừa ký (-days 365 ≈ certificateValidityPeriod 8760h)
  hết hạn: Dec  9 18:28:55 2027 GMT — còn khoảng 365 ngày tính từ lúc chạy
  apiserver-tot  -checkend 30 ngày → ✓ còn hạn quá 30 ngày
  sap-het-han    -checkend 30 ngày → ✗ CẢNH BÁO: Certificate will expire

# kubeconfig dựng bằng kubectl config (không cần cụm)
  context hiện tại: kubernetes-admin@labflow
  server: https://cp.labflow.lab:6443
  server khớp controlPlaneEndpoint (cp.labflow.lab:6443): ✓</div>
<p>Đọc output theo ba lớp. (1) <strong>Hai dòng đầu của mỗi chứng chỉ cho thấy nguồn của từng tên</strong>: các tên "kubeadm tự thêm" (endpoint, advertise, tên node, <code>kubernetes.default.svc</code>) có ở cả hai bản; tên phụ <code>api.labflow.lab</code> chỉ có ở bản tốt vì chỉ bản tốt ghi nó vào <code>certSANs</code>. Chú ý bản hỏng: endpoint là <code>10.0.0.11</code> nên vẫn khớp dù <code>certSANs</code> gần như trống — kubeadm đã tự lo. (2) Chỉ tên phụ bị từ chối: <code>openssl</code> báo <code>hostname mismatch</code> (lỗi 62) — với một IP phụ thì là <code>IP address mismatch</code> (lỗi 64). CA vẫn đúng, chữ ký vẫn đúng, nhưng <em>tên client gọi không có trong chứng chỉ</em>; <code>kubectl</code> thật sẽ báo lỗi x509 tương ứng khi <code>server:</code> trong kubeconfig dùng tên đó. (3) <code>-checkend</code> là cách rẻ nhất để viết cảnh báo "chứng chỉ sắp hết hạn trong N ngày": ở chương 5 bạn sẽ làm việc đó cho chứng chỉ thật của cụm (<code>kubeadm certs check-expiration</code>). Phần cuối cho thấy <code>kubectl config</code> dựng được kubeconfig mà <code>server</code> là tên endpoint — đó là thứ bạn kiểm ở Mốc 2.</p>
<div class="callout ok"><p>Các chứng chỉ trong demo là <strong>giả lập</strong> do bài tự dựng để minh hoạ; phần "kubeadm tự thêm" chỉ mô phỏng các tên chính; kubeadm thật sinh nhiều chứng chỉ hơn (PKI của etcd, front-proxy…) và còn thêm vài tên khác vào SAN của apiserver. Cây PKI thật và cách đọc từng chứng chỉ nằm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">bài 5.1</a>; trang tài liệu: <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a>.</p></div>
<h3>7. Mã khởi đầu 4 — hồ sơ Mốc 2 và bộ chấm 04-cham-moc2.mjs</h3>
<p>Hồ sơ bạn nộp là một tệp YAML <code>ho-so-moc2.yaml</code> ghi những gì bạn <em>đo được</em> trên cụm thật. Bộ chấm không đứng trên cụm của bạn: nó kiểm hồ sơ có <strong>nhất quán</strong> (với tệp cấu hình trong repo của bạn) và <strong>hợp lý</strong> (số hạn chứng chỉ không thể vượt mặc định). Bản mẫu do bài tự đặt — số minh hoạ, bạn thay bằng số của mình:</p>
<pre><code class="language-yaml"># Hồ sơ Mốc 2 — MẪU do bài tự đặt (số liệu minh hoạ, không đo từ máy thật). Bạn thay bằng số đo trên cụm CỦA BẠN.
deTai: a
cluster:
  kubernetesVersion: v1.37.4
  controlPlaneEndpoint: cp.labflow.lab:6443
kubeconfigServer: https://cp.labflow.lab:6443
nodes:
  - { name: cp1, role: control-plane, kubeletVersion: v1.37.4, ready: true }
  - { name: w1, role: worker, kubeletVersion: v1.37.4, ready: true }
  - { name: w2, role: worker, kubeletVersion: v1.37.4, ready: true }
cni: { name: calico, podSubnet: 10.244.0.0/16, ipPoolCidr: 10.244.0.0/16 }
corednsRunning: 2
certs: { apiserverResidual: 364d, caResidual: 9y }
validated: true
tokenRegenerated: true
git:
  tag: moc-2
  files: [kubeadm.yaml, calico-installation.yaml, chuan-bi-node.sh, nodes.yaml, ho-so-moc2.yaml, docs/kiem-ho-so.txt, docs/runbook-notready.md, README.md]
  secretsInGit: false</code></pre>
<pre><code class="language-bash">node chay/cka-2-6-lab/04-cham-moc2.mjs chay/cka-2-6-lab/ho-so-moc2-mau.yaml chay/cka-2-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — bộ chấm do bài tự đặt; quy tắc theo kubernetes.io/releases/version-skew-policy/ và các bài 2.1–2.5.
Bỏ qua: không kiểm số bạn khai có thật hay không (chỉ kiểm nhất quán và hợp lý); thời hạn chứng chỉ chỉ được kiểm là có thể xảy ra với giá trị mặc định (chứng chỉ con ≤ 365 ngày, CA ≤ 10 năm).
Hồ sơ: chay/cka-2-6-lab/ho-so-moc2-mau.yaml   thư mục cấu hình: chay/cka-2-6-lab/tot
✓ M1 (1/1 điểm) ba node, một control plane, tất cả Ready
✓ M2 (1/1 điểm) mọi kubelet nằm trong giới hạn so với apiserver v1.37.4
✓ M3 (1/1 điểm) podSubnet 10.244.0.0/16 khớp kubeadm.yaml, calico-installation.yaml và hồ sơ
✓ M4 (1/1 điểm) CoreDNS có 2 pod Running
✓ M5 (2/2 điểm) controlPlaneEndpoint cp.labflow.lab:6443 là tên riêng và khớp kubeadm.yaml
✓ M6 (1/1 điểm) kubeconfig trỏ vào endpoint
✓ M7 (1/1 điểm) RESIDUAL TIME hợp lý: apiserver 364d, CA 9y
✓ M8 (1/1 điểm) Git: tag moc-2, đủ tệp cấu hình, không có bí mật
✓ M9 (1/1 điểm) đã chạy kubeadm config validate và tạo lại lệnh join

Điểm: 10/10</div>
<p>Và bản có lỗi (<code>ho-so-moc2-loi.yaml</code>: endpoint là IP, Calico lệch dải, kubelet mới hơn apiserver, tag sai, có bí mật trong repo…):</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/04-cham-moc2.mjs chay/cka-2-6-lab/ho-so-moc2-loi.yaml chay/cka-2-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — bộ chấm do bài tự đặt; quy tắc theo kubernetes.io/releases/version-skew-policy/ và các bài 2.1–2.5.
Bỏ qua: không kiểm số bạn khai có thật hay không (chỉ kiểm nhất quán và hợp lý); thời hạn chứng chỉ chỉ được kiểm là có thể xảy ra với giá trị mặc định (chứng chỉ con ≤ 365 ngày, CA ≤ 10 năm).
Hồ sơ: chay/cka-2-6-lab/ho-so-moc2-loi.yaml   thư mục cấu hình: chay/cka-2-6-lab/tot
✓ M1 (1/1 điểm) ba node, một control plane, tất cả Ready
✗ M2 (0/1 điểm) kubelet ngoài giới hạn lệch phiên bản so với apiserver v1.37.4: w2 v1.38.0
✗ M3 (0/1 điểm) podSubnet kubeadm 10.244.0.0/16, hồ sơ 10.244.0.0/16, Calico trong repo 10.244.0.0/16, Calico bạn đo 192.168.0.0/16 — phải trùng nhau
✗ M4 (0/1 điểm) CoreDNS chưa có pod nào Running (thường vì chưa có CNI hoặc CNI lỗi)
✗ M5 (0/2 điểm) controlPlaneEndpoint hồ sơ "10.0.0.11:6443" (kubeadm.yaml: "cp.labflow.lab:6443") — phải trùng và là TÊN, không phải IP
✗ M6 (0/1 điểm) kubeconfig trỏ https://10.0.0.11:6443 thay vì https://cp.labflow.lab:6443 — mất lợi ích của endpoint khi thêm control plane
✗ M7 (0/1 điểm) số hạn chứng chỉ không thể có theo mặc định: apiserver 400d (cần dạng NNNd ≤ 365d), CA 9y (cần dạng Ny ≤ 10y)
✗ M8 (0/1 điểm) Git: tag phải là moc-2 (hồ sơ ghi v1); thiếu tệp calico-installation.yaml, chuan-bi-node.sh, nodes.yaml, ho-so-moc2.yaml, docs/kiem-ho-so.txt, docs/runbook-notready.md; có bí mật trong repo
✗ M9 (0/1 điểm) chưa làm: kubeadm config validate, kubeadm token create --print-join-command

Điểm: 1/10</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bộ chấm kiểm hồ sơ, không kiểm cụm — đừng điền số cho "đẹp".</strong> 04 không biết số bạn khai có thật hay không; nó chỉ biết các số có <em>mâu thuẫn nhau</em> hay không. Người soát (mentor, phỏng vấn viên) sẽ hỏi lệnh đã cho ra từng trường — vì thế README phải ghi lệnh đó. Một hồ sơ 10/10 mà không lặp lại được còn tệ hơn một hồ sơ 7/10 trung thực.</p></div>
<h3>8. Trên ba máy ảo của bạn: dựng cụm và đo hồ sơ (lệnh cho người học — loại không chạy ở máy soạn)</h3>
<p>Máy soạn bài không có kubeadm, kubelet, containerd hay cụm nào, nên mọi lệnh trong mục này <strong>chỉ được in ra</strong> cho bạn gõ trên <code>cp1</code>, <code>w1</code>, <code>w2</code> (dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>). Không có output giả ở đây: sau mỗi khối là một hộp "cần thấy" mô tả bằng lời, và tiêu chí <strong>Đạt khi</strong>. Địa chỉ <code>10.0.0.11</code> là địa chỉ cp1 của bài mẫu — thay bằng địa chỉ máy bạn, và nhớ sửa luôn <code>advertiseAddress</code>, <code>certSANs</code>, <code>clientNames</code> và <code>nodeNetwork</code> trong hồ sơ.</p>
<h4>A. Chuẩn bị ba máy và đo bốn nhóm điều kiện của bài 2.1</h4>
<pre><code class="language-bash"># Trên CẢ BA máy. Thay 10.0.0.11 bằng IP cp1 của bạn: tên endpoint phải phân giải được ở mọi node
# Ghi cả vào khuôn của cloud-init: Multipass dựng lại /etc/hosts mỗi lần khởi động. / cloud-init rebuilds /etc/hosts at boot.
echo "10.0.0.11 cp.labflow.lab" | sudo tee -a /etc/hosts /etc/cloud/templates/hosts.debian.tmpl
# Script chuẩn bị node của bài 2.1 (chạy lần hai vẫn an toàn nhưng ghi đè config containerd)
bash chuan-bi-node.sh
# Đo — mỗi lệnh cho ra một trường của nodes.yaml
swapon --show
lsmod | grep -E 'overlay|br_netfilter'
sysctl net.ipv4.ip_forward net.bridge.bridge-nf-call-iptables
sudo containerd config dump | grep SystemdCgroup
kubeadm version -o short
kubelet --version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>swapon --show</code> không in dòng nào (swap tắt); <code>lsmod</code> in hai dòng, một cho <code>overlay</code> và một cho <code>br_netfilter</code>; <code>sysctl</code> in hai dòng, cả hai bằng <code>1</code>; <code>containerd config dump</code> có <code>SystemdCgroup = true</code>; hai lệnh phiên bản cho cùng một bản minor (ví dụ cùng 1.37). <strong>Đạt khi:</strong> bạn điền <code>nodes.yaml</code> theo đúng các số đo này và <code>01-kiem-ho-so.mjs</code> không còn ✗ ở R01–R05 cho cả ba node.</p></div>
<h4>B. Kiểm tệp cấu hình, thử khô, rồi init trên cp1</h4>
<pre><code class="language-bash"># Trước hết kiểm hồ sơ bằng bộ kiểm chéo (máy nào cũng chạy được, không cần cụm)
node chay/cka-2-6-lab/01-kiem-ho-so.mjs labflow-cluster/moc2
# Rồi kiểm bằng chính kubeadm
kubeadm config validate --config kubeadm.yaml; echo "exit=$?"
sudo kubeadm init --config kubeadm.yaml --dry-run
sudo kubeadm init --config kubeadm.yaml | tee init.log
# Cho kubectl của bạn dùng kubeconfig của cụm
mkdir -p $HOME/.kube
sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>validate</code> không in lỗi và in <code>exit=0</code>; <code>--dry-run</code> in các bước sẽ làm mà không ghi tệp vào <code>/etc/kubernetes</code>; <code>init</code> thật kết thúc bằng dòng chúc mừng control plane đã khởi tạo và in lệnh <code>kubeadm join</code>; <code>kubectl get nodes</code> in một dòng <code>cp1</code> với STATUS <code>NotReady</code> — <strong>đúng</strong> vì chưa có CNI (bài 2.3). <strong>Đạt khi:</strong> <code>init</code> thoát mã 0 và <code>kubectl get nodes</code> chạy được không cần <code>sudo</code>. Tệp <code>init.log</code> chứa token: thêm nó vào <code>.gitignore</code>, đừng commit (bài 2.2 và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a>).</p></div>
<h4>C. Cài CNI (Calico bằng operator) và xem node chuyển Ready</h4>
<pre><code class="language-bash"># Hai lệnh đầu y hệt mục 5 của bài 2.3 (kiểm phiên bản Calico trên trang quickstart lúc bạn làm)
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/v3_projectcalico_org.yaml
kubectl create -f https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/tigera-operator.yaml
# Phần Installation nằm trong repo của bạn, cidr đã bằng podSubnet
kubectl create -f calico-installation.yaml
watch kubectl get tigerastatus
kubectl get nodes
kubectl -n kube-system get pods -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>tigerastatus</code> có hàng <code>calico</code> với cột AVAILABLE chuyển sang <code>True</code> sau vài phút; <code>kubectl get nodes</code> cho <code>cp1</code> STATUS <code>Ready</code>; các pod <code>coredns</code> chuyển từ <code>Pending</code> sang <code>Running</code> (kubeadm mặc định chạy hai bản). <strong>Đạt khi:</strong> cp1 Ready và ít nhất một pod CoreDNS Running. Nếu node vẫn NotReady: chạy lại <code>01-kiem-ho-so.mjs</code> — R10 và R09 là hai nghi phạm số một.</p></div>
<h4>D. Cho w1 và w2 vào cụm</h4>
<pre><code class="language-bash"># Trên cp1: tạo lại lệnh join (token từ lúc init chỉ sống 24 giờ — bài 2.2)
sudo kubeadm token create --print-join-command
# Trên w1 rồi w2: dán đúng lệnh vừa in, thêm sudo ở đầu. Dạng của nó:
#   sudo kubeadm join cp.labflow.lab:6443 --token &lt;token&gt; --discovery-token-ca-cert-hash sha256:&lt;mã băm&gt;
# Trên cp1: xem cả ba
kubectl get nodes -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>join</code> kết thúc bằng thông báo node đã tham gia cụm; <code>kubectl get nodes -o wide</code> có ba hàng <code>cp1</code>, <code>w1</code>, <code>w2</code>, cả ba STATUS <code>Ready</code> sau một lúc (cột ROLES của <code>w1</code> và <code>w2</code> là <code>&lt;none&gt;</code> — worker không có nhãn vai theo mặc định). Dòng <code>join</code> của bạn dùng <code>cp.labflow.lab:6443</code> chứ không dùng IP của cp1. <strong>Đạt khi:</strong> ba node Ready.</p></div>
<h4>E. Đo từng trường của ho-so-moc2.yaml</h4>
<pre><code class="language-bash"># Trên cp1 — mỗi lệnh cho ra một trường của hồ sơ
kubectl get nodes -o custom-columns=NAME:.metadata.name,KUBELET:.status.nodeInfo.kubeletVersion,PODCIDR:.spec.podCIDR
kubectl -n kube-system get configmap kubeadm-config -o yaml | grep -E "kubernetesVersion|controlPlaneEndpoint|podSubnet"
kubectl get installation default -o jsonpath='{.spec.calicoNetwork.ipPools[*].cidr}'; echo
kubectl -n kube-system get pods -l k8s-app=kube-dns
sudo kubeadm certs check-expiration
kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}'; echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> bảng đầu liệt kê ba node với phiên bản kubelet và dải pod riêng (<code>PODCIDR</code>) nằm trong <code>podSubnet</code> của bạn; lệnh <code>grep</code> in ba dòng từ ClusterConfiguration lưu trong cụm (bài 2.4 mục 8); lệnh <code>installation</code> in <code>cidr</code> của Calico và nó phải bằng <code>podSubnet</code>; <code>kubeadm certs check-expiration</code> in bảng có các cột <code>CERTIFICATE</code>, <code>EXPIRES</code>, <code>RESIDUAL TIME</code>: chứng chỉ client còn khoảng một năm (dạng <code>NNNd</code>), các dòng CA còn gần mười năm (dạng <code>Ny</code>); dòng cuối in <code>https://cp.labflow.lab:6443</code>. <strong>Đạt khi:</strong> mọi trường của <code>ho-so-moc2.yaml</code> có một lệnh sinh ra nó và <code>04-cham-moc2.mjs</code> không báo mâu thuẫn.</p></div>
<h4>F. Đưa vào Git và đặt tag moc-2</h4>
<pre><code class="language-bash">cd ~/labflow-cluster/moc2
cp ~/kubeadm.yaml ~/calico-installation.yaml .
printf 'init.log&#92;n*.key&#92;n*.crt&#92;n' &gt;&gt; .gitignore
mkdir -p docs
node ../../chay/cka-2-6-lab/01-kiem-ho-so.mjs . &gt; docs/kiem-ho-so.txt
# viết docs/runbook-notready.md (8–12 dòng, lời của bạn) rồi mới git add
git add kubeadm.yaml calico-installation.yaml chuan-bi-node.sh nodes.yaml ho-so-moc2.yaml docs README.md .gitignore
git commit -m "Moc 2: cum kubeadm ba node, Calico, cau hinh trong Git"
git tag moc-2
git grep -nE "^[[:space:]-]*(certificateKey|bootstrapTokens|token):" || echo "khong co bi mat"
git ls-files</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>git status</code> sạch sau commit; <code>git tag</code> liệt kê <code>moc-2</code>; lệnh <code>git grep</code> in dòng <code>khong co bi mat</code> (không tìm thấy gì); <code>git ls-files</code> liệt kê đủ <code>kubeadm.yaml</code>, <code>calico-installation.yaml</code>, <code>chuan-bi-node.sh</code>, <code>nodes.yaml</code>, <code>ho-so-moc2.yaml</code>, <code>docs/kiem-ho-so.txt</code>, <code>docs/runbook-notready.md</code>, <code>README.md</code> — đúng danh sách tệp bắt buộc của mốc (M8 của bộ chấm 04 kiểm danh sách này). <strong>Đạt khi:</strong> thẻ <code>moc-2</code> tồn tại, đủ các tệp trên, và <code>kubeadm.yaml</code> trong commit không có <code>certificateKey</code> hay <code>bootstrapTokens</code>.</p></div>
<h4>G. Phá một node rồi sửa — và đường lùi khi mọi thứ hỏng</h4>
<pre><code class="language-bash"># Trên w2: dừng container runtime
sudo systemctl stop containerd
# Trên cp1, một cửa sổ riêng: theo dõi STATUS đổi theo thời gian thực (Ctrl+C để thoát)
kubectl get nodes -w
# Trên cp1, cửa sổ khác: xem lý do
kubectl describe node w2 | grep -A12 "Conditions:"
# Sửa
# (trên w2)  sudo systemctl start containerd
# Đường lùi cho một node hỏng nặng — chỉ làm trên node bạn muốn dựng lại:
#   sudo kubeadm reset -f
#   sudo rm -rf /etc/cni/net.d
# rồi join lại bằng lệnh mới từ bước D</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> trong cửa sổ <code>kubectl get nodes -w</code>, dòng <code>w2</code> chuyển STATUS sang <code>NotReady</code> — cứ nhìn cửa sổ này thay vì "đợi một lúc" rồi tưởng lệnh hỏng. Thời điểm đổi chưa được đo trên máy soạn; hai mốc để ước lượng: <code>node-monitor-grace-period</code> mặc định là 50 giây (thời gian kube-controller-manager chờ tin của kubelet trước khi coi node không còn báo cáo), nhưng ở bài này kubelet vẫn chạy và tự báo <code>Ready=False</code> khi runtime down, nên NotReady có thể hiện <em>sớm hơn</em> 50 giây. Phần <code>Conditions</code> của <code>kubectl describe node</code> có điều kiện <code>Ready</code> ở trạng thái không tốt, kèm thông điệp liên quan tới runtime; sau khi <code>start containerd</code> node trở lại <code>Ready</code>. Trang tài liệu của <code>kubeadm reset</code> nói lệnh này <em>không</em> dọn thư mục cấu hình CNI <code>/etc/cni/net.d</code> hay các quy tắc iptables/nftables/IPVS, nên bạn tự dọn khi cần. <strong>Đạt khi:</strong> bạn tự tay đưa <code>w2</code> từ NotReady về Ready bằng một lệnh và nói được vì sao nó NotReady.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hồ sơ "xanh" không bảo đảm máy bạn dựng được.</strong> 01 chỉ so các tờ giấy với nhau. Nó không biết tường lửa của máy ảo có chặn cổng 6443 không, đồng hồ hai máy có lệch không, <code>/etc/hosts</code> có dòng <code>cp.labflow.lab</code> chưa, đĩa còn chỗ không. Khi <code>init</code> hay <code>join</code> lỗi dù 0 ✗, đừng nghi bộ kiểm trước — đọc thông báo lỗi của kubeadm từ dòng đầu tiên.</p></div>
<h3>9. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p><strong>Bậc 1 — hướng nghĩ.</strong></p>
<ul><li>Mỗi quy tắc R01–R13 bị vi phạm đúng một lần trong <code>hong/</code>. Đi theo nhóm bài: R01–R05 nằm ở <code>nodes.yaml</code>; R06–R08, R11–R13 nằm ở <code>kubeadm.yaml</code>; R09, R10 cần nhìn hai tệp cùng lúc.</li>
<li>Với sổ tay: đi từ trên xuống, tìm dòng ✗ <em>đầu tiên</em> theo thời gian. Sửa nó rồi chạy lại — đừng sửa cả sáu cùng lúc.</li></ul>
<p><strong>Bậc 2 — nhóm lỗi.</strong></p>
<ul><li>Dải địa chỉ: R09 (pod đè mạng node) và R10 (Calico ≠ kubeadm) — hai tệp, hai chỗ sửa.</li>
<li>Tên và địa chỉ: R11 (endpoint là IP của node) và R12 (tên phụ thiếu trong certSANs — kubeadm tự thêm endpoint, nhưng không tự thêm alias của load balancer). R06 và R13 là lệch giữa cấu hình và máy thật/phiên bản.</li>
<li>Bí mật và dạng tệp: R07 (không có gì phải commit) và R08 (dạng v1beta4: mỗi tham số là một cặp <code>name</code>/<code>value</code>).</li>
<li>Sổ tay: có một node chưa <code>prep</code>, một lệnh <code>init</code> thừa, một lệnh <code>cni</code> chạy khi kubectl chưa có kubeconfig, và một token để quá 24 giờ.</li></ul>
<p><strong>Bậc 3 — gần lời giải.</strong> Với từng quy tắc, đặt hai tờ giấy cạnh nhau: R04 so <code>SystemdCgroup</code> của <code>w1</code> với <code>cgroupDriver</code> của KubeletConfiguration; R05 so <code>kubelet</code> của <code>w2</code> với <code>apiserverVersion</code>; R10 so <code>cidr</code> của Calico với <code>podSubnet</code>. <code>06-diff.sh</code> (mục lời giải) cho bạn diff thật giữa bản tốt và bản hỏng khi bạn đã thử xong. Với sổ tay: bốn lỗi gốc là (1) w2 chưa <code>prep</code>, (2) <code>cni</code> đứng trước <code>kubeconfig</code>, (3) <code>init</code> chạy hai lần, (4) <code>join</code> w1 sau 26 giờ với token cũ.</p>
<h3>10. Tác vụ kiểu CKA (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ tự soạn theo phong cách CKA: đề ngắn, có thời gian gợi ý, làm bằng lệnh. Kỳ thi CKA là bài thực hành trên dòng lệnh kéo dài 2 giờ (trang <a href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">CKA của Linux Foundation</a>), nên thói quen "đọc kỹ đề, làm, rồi chứng minh bằng một lệnh" quan trọng hơn thuộc lòng. Hãy tự làm <em>trước</em> khi đọc lời giải.</p>
<div class="callout warn"><p><strong>Tác vụ A (gợi ý 10 phút).</strong> Tệp <code>de-nop-sai.yaml</code> là cấu hình kubeadm một đồng đội nộp cho cụm dùng Calico (<code>cidr 10.244.0.0/16</code>) và containerd có <code>SystemdCgroup = true</code>. Sửa để: (1) ClusterConfiguration dùng <code>kubeadm.k8s.io/v1beta4</code>; (2) <code>controlPlaneEndpoint</code> là <code>cp.labflow.lab:6443</code> và có trong <code>certSANs</code> (kubeadm vẫn tự thêm tên này; đề bắt ghi rõ theo quy ước phòng thủ của lab); (3) <code>podSubnet</code> khớp Calico; (4) tệp không còn <code>certificateKey</code>; (5) cgroup driver của kubelet là <code>systemd</code>; (6) chứng minh tệp hợp lệ bằng một lệnh.</p></div>
<pre><code class="language-bash">cp de-nop-sai.yaml de-cua-toi.yaml
vim de-cua-toi.yaml
#   ClusterConfiguration: apiVersion: kubeadm.k8s.io/v1beta4
#   thêm  controlPlaneEndpoint: "cp.labflow.lab:6443"  và  - cp.labflow.lab  vào certSANs
#   podSubnet: 10.244.0.0/16
#   xoá dòng certificateKey; KubeletConfiguration: cgroupDriver: systemd
kubeadm config validate --config de-cua-toi.yaml; echo "exit=$?"
grep -c certificateKey de-cua-toi.yaml
grep -nE "apiVersion|controlPlaneEndpoint|podSubnet|cgroupDriver" de-cua-toi.yaml</code></pre>
<p><strong>Chấm:</strong> <code>validate</code> in <code>exit=0</code>; <code>grep -c</code> in <code>0</code>; bốn dòng còn lại đúng giá trị đề yêu cầu. Sai hay gặp: sửa <code>apiVersion</code> của ClusterConfiguration mà để <code>extraArgs</code> kiểu cũ; thêm endpoint nhưng quên <code>certSANs</code>; sửa nhầm <code>podSubnet</code> của Calico thay vì của kubeadm trong khi đề chỉ rõ Calico là chuẩn. Bộ chấm mô phỏng của bài áp năm yêu cầu lên tệp nộp sai và tệp lời giải mẫu (<em>mô phỏng</em>, không phải kubeadm, và đề do bài tự soạn):</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/05-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm do bài tự đặt theo đề luyện ở mục 10.
Quy ước của đề: Calico dùng cidr 10.244.0.0/16 (tot/calico-installation.yaml); containerd trên node dùng SystemdCgroup = true.

# chay/cka-2-6-lab/de-nop-sai.yaml
  TRƯỢT 1. ClusterConfiguration dùng kubeadm.k8s.io/v1beta4
  TRƯỢT 2. controlPlaneEndpoint = cp.labflow.lab:6443 và có trong certSANs
  TRƯỢT 3. podSubnet khớp cidr của Calico
  TRƯỢT 4. tệp không còn certificateKey
  TRƯỢT 5. cgroupDriver của kubelet = systemd
  =&gt; 0/5 yêu cầu

# chay/cka-2-6-lab/de-loi-giai.yaml
  ĐẠT  1. ClusterConfiguration dùng kubeadm.k8s.io/v1beta4
  ĐẠT  2. controlPlaneEndpoint = cp.labflow.lab:6443 và có trong certSANs
  ĐẠT  3. podSubnet khớp cidr của Calico
  ĐẠT  4. tệp không còn certificateKey
  ĐẠT  5. cgroupDriver của kubelet = systemd
  =&gt; 5/5 yêu cầu</div>
<div class="callout warn"><p><strong>Tác vụ B (gợi ý 10 phút, làm trên ba máy ảo).</strong> Một node worker báo <code>NotReady</code> (dùng chính bước G ở mục 8, hoặc nhờ bạn cùng nhóm phá giúp mà không cho biết cách). Không được <code>kubeadm reset</code>. Trong ba lệnh đọc, tìm ra nguyên nhân; sửa; chứng minh node Ready; ghi một câu vì sao nó từng NotReady.</p></div>
<pre><code class="language-bash">kubectl get nodes
kubectl describe node w2 | grep -A12 "Conditions:"
ssh w2
systemctl is-active containerd kubelet
sudo journalctl -u kubelet -n 30 --no-pager
ls /etc/cni/net.d
swapon --show</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>systemctl is-active</code> in hai dòng; dòng nào không phải <code>active</code> chỉ ra thủ phạm. Nếu cả hai <code>active</code>, <code>journalctl</code> của kubelet và thư mục <code>/etc/cni/net.d</code> cho biết kubelet đang than phiền về CNI hay về cấu hình. Dùng bảng quyết định dưới đây để chọn lệnh sửa. <strong>Đạt khi:</strong> sau lệnh sửa của bạn, <code>kubectl get nodes</code> cho node <code>Ready</code>, và câu giải thích nêu đúng thành phần hỏng.</p></div>
<table><thead><tr><th>Bạn thấy</th><th>Nghĩa là</th><th>Lệnh sửa (trên node đó)</th></tr></thead><tbody>
<tr><td><code>containerd</code> không <code>active</code></td><td>kubelet không có runtime để nói chuyện</td><td><code>sudo systemctl start containerd</code> (nếu không lên: <code>journalctl -u containerd</code>)</td></tr>
<tr><td><code>kubelet</code> không <code>active</code></td><td>tiến trình kubelet đã dừng hoặc chết khi khởi động</td><td>đọc <code>journalctl -u kubelet</code>; sửa nguyên nhân (swap, cgroup driver, tệp cấu hình) rồi <code>sudo systemctl restart kubelet</code></td></tr>
<tr><td>cả hai active, <code>/etc/cni/net.d</code> trống</td><td>CNI chưa ghi cấu hình trên node này</td><td>xem pod CNI của node đó: <code>kubectl -n calico-system get pods -o wide</code></td></tr>
<tr><td>cả hai active, có cấu hình CNI</td><td>vấn đề ở chỗ khác (mạng tới apiserver, chứng chỉ…)</td><td>chuyển sang cây gỡ lỗi chương 10</td></tr>
</tbody></table>
<h3>11. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead><tbody>
<tr><td>Đọc lỗi hồ sơ <code>hong/</code></td><td>3</td><td>13 dòng ✗, mỗi dòng có "triệu chứng" và "chỗ sửa" đúng: 11–13 dòng đúng = 3 điểm, 8–10 = 2, 5–7 = 1</td></tr>
<tr><td>Sổ tay dựng cụm</td><td>2</td><td>nêu đúng 4 lỗi gốc (1 điểm) và <code>runbook-cua-toi.yaml</code> chạy 0 lỗi (1 điểm)</td></tr>
<tr><td>Giải thích SAN</td><td>1</td><td>giải thích đúng vì sao tên phụ thiếu trong chứng chỉ thì <code>openssl verify</code>/<code>kubectl</code> từ chối dù CA đúng, và vì sao endpoint/advertise vẫn khớp (kubeadm tự thêm)</td></tr>
<tr><td>Dựng thật trên ba máy ảo</td><td>2</td><td>ba node Ready, CoreDNS Running, <code>kubeconfig</code> trỏ endpoint; mỗi bằng chứng kèm lệnh</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>A: <code>validate</code> exit=0 và 5/5; B: nêu đúng thành phần hỏng, sửa trong 10 phút</td></tr>
<tr><td>README</td><td>1</td><td>ghi lệnh cho từng trường của hồ sơ; không có token/<code>certificateKey</code> trong repo</td></tr>
</tbody></table>
<h3>12. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<p>Bộ kiểm 01 là loại "kiểm tĩnh": đọc tệp, so sánh, không chạy gì. Nó rẻ và chạy được trước khi đụng vào máy, nhưng có ranh giới rõ ràng:</p>
<table><thead><tr><th>Bắt được (đã làm ở bài này)</th><th>KHÔNG bắt được (chỉ thấy khi chạy thật)</th></tr></thead><tbody>
<tr><td>dải địa chỉ đè nhau hoặc lệch giữa kubeadm và CNI</td><td>tường lửa hoặc nhóm bảo mật chặn cổng 6443 giữa các node</td></tr>
<tr><td>endpoint là IP của một node; certSANs thiếu tên phụ (alias/VIP của load balancer)</td><td><code>/etc/hosts</code> hoặc DNS thật chưa phân giải <code>cp.labflow.lab</code></td></tr>
<tr><td>cgroup driver lệch, phiên bản lệch, thiếu module/sysctl trong ảnh chụp</td><td>ảnh chụp <code>nodes.yaml</code> cũ so với máy thật; đồng hồ hai máy lệch nhau</td></tr>
<tr><td>token hay <code>certificateKey</code> nằm trong tệp sẽ vào Git</td><td>registry bị chặn nên không kéo được ảnh; đĩa đầy; kernel quá cũ</td></tr>
<tr><td>thứ tự bước (init, kubeconfig, CNI, join, hạn token)</td><td>một thành phần cài đúng nhưng không khởi động được vì lý do ngoài hồ sơ</td></tr>
</tbody></table>
<p><strong>Sự cố có thật, đúng mức nguồn cho phép.</strong> Hai sự cố trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af (Kubernetes Failure Stories)</a> cho thấy kiểu lỗi mà "kiểm chéo" nhắm tới — mỗi thành phần đều hợp lệ khi đứng riêng, hỏng khi ghép: <em>Reddit, "Pi-Day", 14/03/2023</em> — khi nâng cụm từ 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nên một cấu hình Calico chọn nhầm; và <em>Datadog, 08/03/2023</em> — một bản vá của systemd ảnh hưởng tới route do Cilium quản lý. Bài này không đọc lại báo cáo gốc nên chỉ nêu đúng mức đó; hãy đọc chính trang gốc trên k8s.af. Bài học chung cho bạn: <em>lỗi hay nằm ở chỗ nối giữa hệ điều hành, CNI và phiên bản Kubernetes</em>, nên hồ sơ dựng cụm cần ghi rõ phiên bản và cấu hình của cả ba, và mọi lần nâng cấp phải kiểm lại chỗ nối (chương 3).</p>
<p><strong>Chuyện của chính cuongthai.com (18/08/2026).</strong> Một ảnh backend được dựng bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Bài học ghi lại lúc đó — "build xanh không có nghĩa là ảnh chạy được" — là đúng thứ bạn vừa thấy với hồ sơ: <strong>mọi bước tĩnh xanh vẫn có thể cho ra thứ không chạy</strong>. Cách chữa ở cuongthai.com là thêm một chốt kiểm chạy thật trước khi đẩy; ở cụm LabFlow chốt đó là ba node <code>Ready</code> cùng CoreDNS <code>Running</code> (mục 8 bước C–D), không phải 0 ✗ của bộ kiểm.</p>
<div class="callout warn"><p><strong>Nếu… thì sao?</strong> (1) <em>Nếu bạn sửa <code>kubeadm.yaml</code> trong Git sau khi cụm đã chạy?</em> Cụm không đổi: tệp trong Git chỉ là ý định; thứ cụm thật lưu nằm ở các ConfigMap trong <code>kube-system</code> và manifest static pod. Đổi cấu hình cụm đang chạy là hai bước (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> mục 9). (2) <em>Nếu lỡ commit token hay <code>certificateKey</code>?</em> Coi như đã lộ — xoá khỏi tệp là chưa đủ vì lịch sử Git còn nguyên: huỷ token bằng <code>kubeadm token delete</code>, và với <code>certificateKey</code> thì khoá chỉ sống hai giờ (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>), nhưng hãy làm sạch lịch sử theo <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a>.</p></div>
<h3>13. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dựng cụm</h3>
<p>cuongthai.com không có cụm: Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM. Nhưng mọi việc của lab này đều có bản "tay nghề" ở đó: <code>docker-compose.yml</code> cộng script <code>deploy-nha.sh</code> là <strong>hồ sơ dựng</strong> (tương đương <code>kubeadm.yaml</code>); cửa kiểm sau deploy (smoke-test chặn route trả 404) là <strong>điểm kiểm</strong> (tương đương <code>get-nodes</code> + <code>get-coredns</code>); bí mật nằm ở <code>.env</code> trên VPS chứ không vào Git là chính quy tắc R07. Điều cụm thêm vào là <em>nhiều máy làm việc như một</em>: lập lịch, tự thay thế, nâng cấp từng node một.</p>
<p><strong>Khi nào một VPS + script vẫn đủ?</strong> Khi một máy chịu nổi tải, một người vận hành, và "dừng bảy phút để tráo" chấp nhận được — đúng hoàn cảnh hiện tại của cuongthai.com. Trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/" target="_blank" rel="noopener">Installing kubeadm</a> yêu cầu từ 2 GB RAM mỗi máy và từ 2 CPU cho máy control plane; ba máy tối thiểu như vậy đã là 6 GB — bằng cả VPS — mà chưa chừa chỗ cho ứng dụng. <strong>Khi nào đáng dựng (hoặc thuê) cụm?</strong> Khi có nhiều dịch vụ và nhiều đội cần chia tài nguyên, khi một máy chết không được phép làm sập dịch vụ, hoặc khi khách hàng bắt buộc (cụm tự host ở ngân hàng, viễn thông). Còn nếu chỉ cần "chạy container có lập lịch" mà không muốn lo control plane, cụm managed (EKS/GKE/AKS) lo phần control plane cho bạn — bạn vẫn lo nâng cấp, add-on, quota. Lab này không khuyên bạn chuyển cuongthai.com sang Kubernetes; nó cho bạn hiểu <em>thứ bạn đang làm tay có tên gọi gì</em> ở thế giới nhiều máy.</p>
<h3>14. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, khách doanh nghiệp, hạ tầng viễn thông — nói định tính): tệp cấu hình kubeadm nằm trong Git, sửa qua pull request có người soát, và thay đổi động tới control plane đi qua <em>change request</em> với cửa sổ bảo trì. Hồ sơ dựng thường kèm kiểm tự động trong CI — chính là "bộ kiểm 01" ở dạng thật (kiểm tệp cấu hình, phiên bản, dải địa chỉ) trước khi ai đó được chạy lệnh.</li>
<li><strong>Dựng ở môi trường nháp trước</strong>, giống hệt production (cùng hệ điều hành, cùng phiên bản, cùng CNI), rồi diễn tập; sao lưu etcd tự động ra ngoài cụm và <strong>diễn tập khôi phục định kỳ</strong> (chương 4); cảnh báo khi chứng chỉ sắp hết hạn (chương 5); nâng cấp theo lịch vì mỗi bản minor chỉ được vá khoảng một năm (chương 3).</li>
<li><strong>Quyền:</strong> chỉ vài người có <code>cluster-admin</code> và SSH vào control plane; lối vào khẩn cấp được ghi lại. Token và <code>certificateKey</code> sinh lúc cần, dùng ngay, không lưu.</li>
<li><strong>Runbook</strong> cho "node NotReady" chính là cây ở tác vụ B: <code>systemctl is-active</code> → <code>journalctl</code> → thư mục CNI → rồi mới đến mạng/chứng chỉ.</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp gì?</strong> Thường là được giao <em>đọc và dựng ở môi trường nháp</em>: dựng lại cụm lab từ tệp trong Git, kiểm ba node Ready, ghi lại các lệnh đã dùng; nhờ vậy mentor thấy bạn hiểu <em>vì sao</em> chứ không chỉ gõ được lệnh. Bạn sẽ ít khi được chạm production trong tuần đầu.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> bạn không chạy <code>kubeadm init</code> hay giữ <code>/etc/kubernetes</code>; nhà cung cấp lo control plane. Phần còn lại của đội — nâng cấp phiên bản, add-on, quota, lập lịch, mạng — vẫn cần đúng sự hiểu mà lab này luyện (EKS học kỹ ở khoá <code>aws-devops-pro</code>, đang soạn).</li>
</ul>
<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Node mới join xong vẫn NotReady. Anh/chị làm gì đầu tiên?"</strong></p>
<ul><li><strong>Trả lời mẫu:</strong> xem lý do ở <code>kubectl describe node</code>, phần Conditions; nguyên nhân kinh điển là cụm chưa có CNI nên kubelet báo mạng chưa sẵn sàng. Kiểm thư mục <code>/etc/cni/net.d</code> trên node và pod của CNI chạy trên node đó chưa; cài hoặc sửa CNI. CoreDNS Pending cùng nguyên nhân.</li>
<li><strong>Đào sâu: "Vì sao CoreDNS Pending còn kube-proxy thì chạy?"</strong> — CoreDNS là pod thường cần mạng pod; kube-proxy chạy bằng mạng của chính node nên không cần CNI.</li>
<li><strong>Lỗi hay gặp:</strong> chạy <code>kubeadm reset</code> ngay, hoặc khởi động lại kubelet liên tục mà không đọc thông báo.</li></ul>
<p><strong>Câu 2 (fresher) — "Vì sao phải đặt <code>controlPlaneEndpoint</code> ngay cả khi cụm mới có một control plane?"</strong></p>
<ul><li><strong>Trả lời mẫu:</strong> đó là địa chỉ chung mà kubeconfig và kubelet nhớ; nếu dựng bằng IP của một máy thì sau này không thêm được load balancer — kubeadm không hỗ trợ nâng cụm một control plane tạo không có endpoint lên HA. Về chứng chỉ: kubeadm tự đưa host của endpoint vào SAN của apiserver nên không cần lo riêng cho tên này; chỉ khi load balancer còn có alias hay IP khác mà client gọi thì mới phải thêm vào <code>certSANs</code>.</li>
<li><strong>Đào sâu: "Tên thay vì IP thì lợi gì?"</strong> — đổi máy phía sau chỉ cần đổi bản ghi DNS (hoặc cấu hình load balancer), không đổi kubeconfig của mọi người.</li>
<li><strong>Lỗi hay gặp:</strong> nhầm với <code>advertiseAddress</code> (địa chỉ node tự quảng bá).</li></ul>
<p><strong>Câu 3 (1–2 năm) — "Anh/chị nhận một cụm kubeadm của người khác. Làm sao biết nó được dựng với tham số gì?"</strong></p>
<ul><li><strong>Trả lời mẫu:</strong> trước hết hỏi tệp trong Git; không có thì đọc ClusterConfiguration cụm đang lưu trong ConfigMap <code>kubeadm-config</code> ở <code>kube-system</code>, đọc manifest static pod trong <code>/etc/kubernetes/manifests</code> và cấu hình kubelet trên node; <code>kubeadm certs check-expiration</code> cho hạn chứng chỉ. Sau đó đối chiếu với tài liệu thiết kế.</li>
<li><strong>Đào sâu: "Cái gì KHÔNG nằm trong ConfigMap đó?"</strong> — phần riêng một node như <code>InitConfiguration</code> (địa chỉ advertise, tên node đăng ký), và mọi bí mật; xem bài 2.4 mục 8.</li>
<li><strong>Lỗi hay gặp:</strong> tin tệp trong Git là sự thật mà không đối chiếu với cụm đang chạy.</li></ul>
<p><strong>Câu 4 (3+ năm) — "Thiết kế quy trình dựng cụm cho khách ngân hàng: ai làm, kiểm gì trước, bàn giao bằng chứng gì?"</strong></p>
<ul><li><strong>Trả lời mẫu:</strong> hồ sơ trong Git, đổi qua pull request có người soát và kiểm tự động (tệp cấu hình, phiên bản, dải địa chỉ, không bí mật); dựng ở môi trường nháp giống production, diễn tập; change request cho production; sau khi dựng chụp snapshot etcd đầu tiên, ghi hạn chứng chỉ, ghi lệnh sinh từng bằng chứng (node Ready, CoreDNS, endpoint); bàn giao runbook node NotReady và lịch nâng cấp.</li>
<li><strong>Đào sâu: "Cái gì kiểm tĩnh không bắt được?"</strong> — mạng/tường lửa thật, đồng hồ, DNS, đĩa, registry; nên cần bước chạy thật và điểm kiểm sau dựng.</li>
<li><strong>Lỗi hay gặp:</strong> chỉ có script chạy một lần, không có hồ sơ lưu lại, không có diễn tập khôi phục.</li></ul>
<h3>16. 🚀 Thử thách thêm</h3>
<ol>
<li>Thêm quy tắc <strong>R14</strong> vào <code>lib.mjs</code>: nếu cổng trong <code>controlPlaneEndpoint</code> khác <code>bindPort</code>, in cảnh báo "cần load balancer chuyển cổng" (chuẩn bị cho bài 2.5). Viết một tệp hồ sơ thử bắt được quy tắc đó.</li>
<li>Mở rộng <code>02-runbook-sim.mjs</code> để hiểu bước <code>join-cp</code> (thêm control plane thứ hai, bài 2.5): khoá chứng chỉ chỉ sống hai giờ, nên bước đó sau lúc <code>init</code> quá hai giờ phải bị từ chối trừ khi có bước <code>upload-certs</code> mới. Thêm hai tình huống vào sổ tay thử.</li>
<li>Viết một workflow CI (GitHub Actions) chạy <code>01-kiem-ho-so.mjs</code> trên mỗi pull request vào thư mục hồ sơ, đỏ khi có ✗ — làm "bộ kiểm hồ sơ" thật. Cơ bản về workflow ở khoá <a href="/courses/github-actions">github-actions</a>.</li>
<li>Viết (và chạy trên cụm của bạn) lệnh so sánh <code>kubeadm.yaml</code> trong Git với ClusterConfiguration trong ConfigMap <code>kubeadm-config</code>; gợi ý: lấy ConfigMap bằng <code>-o jsonpath</code> rồi <code>diff</code> với phần ClusterConfiguration của tệp.</li></ol>
<h3>🛠 Mốc dự án 2 — cụm kubeadm ba node, CNI và tệp cấu hình trong Git</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (và đã dùng ở mốc 0, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">0.2</a>, và mốc 1, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">1.6</a>). Mốc 0 chứng minh ba máy đủ điều kiện, mốc 1 chứng minh bạn hiểu control plane đang chạy gì; mốc 2 chứng minh bạn <em>dựng lại được</em> cụm từ tệp trong Git. Đề tài tự chọn làm theo đúng các yêu cầu chung và thêm 2–3 câu: cụm này phục vụ ai.</p>
<h4>✅ Yêu cầu bắt buộc của mốc</h4>
<ol><li>Thư mục <code>labflow-cluster/moc2/</code> trong Git gồm: <code>kubeadm.yaml</code> (ba tài liệu: Init, Cluster, Kubelet; có <code>controlPlaneEndpoint</code> là tên riêng), <code>calico-installation.yaml</code> (cidr khớp podSubnet), <code>chuan-bi-node.sh</code> (từ bài 2.1), <code>nodes.yaml</code>, <code>ho-so-moc2.yaml</code> (số đo thật), <code>docs/kiem-ho-so.txt</code> (output của <code>01-kiem-ho-so.mjs</code> trên hồ sơ của bạn), <code>README.md</code>, và <code>.gitignore</code> loại <code>init.log</code>.</li>
<li><code>node 01-kiem-ho-so.mjs .</code> in <code>0 lỗi</code>; <code>kubeadm config validate --config kubeadm.yaml</code> thoát mã 0.</li>
<li>README liệt kê <em>lệnh</em> đã cho ra từng trường của <code>ho-so-moc2.yaml</code> và một câu giải thích cho mỗi ! hay ✗ bạn gặp trong lúc dựng (kể cả lỗi bạn tự gây và đã sửa).</li>
<li><code>node 04-cham-moc2.mjs ho-so-moc2.yaml .</code> in <code>Điểm: 10/10</code>.</li>
<li>Một trang <code>docs/runbook-notready.md</code> (8–12 dòng, lời của bạn): cây "node NotReady" của tác vụ B, kèm một lần bạn đã phá rồi sửa thật ở bước G.</li>
<li>Trường <code>deTai</code> trong README ghi mã đề tài (a–e) và một dòng theo bảng dưới.</li></ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Thêm một máy ảo thứ tư làm control plane thứ hai theo bài 2.5 (<code>join --control-plane</code>) và ghi lại điều xảy ra với <code>kubectl get nodes</code> khi bạn tắt cp1 — rồi mới đọc chương 3 để hiểu vì sao etcd hai thành viên không an toàn hơn một.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Một "tờ A4 cho nhóm": cách lấy kubeconfig, tên endpoint, và khi <code>kubectl</code> của đồng đội báo lỗi thì xem gì trước (rút từ cây NotReady)</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Một mẫu change request 5 dòng để sửa <code>kubeadm.yaml</code> (ai duyệt, kiểm gì, đường lùi) và ghi vì sao <code>certificateKey</code> không bao giờ vào Git</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Ghi CNI bạn chọn (Calico) và một câu: vì sao dải pod phải khớp trước khi nghĩ tới NetworkPolicy ở chương 8</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Chọn <code>w2</code> làm "máy GPU giả lập" trong <code>nodes.yaml</code> (thêm trường ghi chú) và nêu việc sẽ làm ở chương 7 (taint/affinity)</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: cụm này phục vụ ai, và mỗi mốc tiếp theo sẽ chứng minh thêm điều gì</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-ho-so.mjs</code> trên hồ sơ của bạn in <code>0 lỗi</code> và <code>kubeadm config validate</code> thoát mã 0.</li><li>Ba node <code>Ready</code>, CoreDNS <code>Running</code>, <code>kubeconfig</code> có <code>server</code> là <code>https://&lt;tên endpoint&gt;:6443</code>.</li><li><code>04-cham-moc2.mjs</code> in <code>Điểm: 10/10</code> và README ghi lệnh cho từng trường.</li><li>Repo có tag <code>moc-2</code> và lệnh <code>git grep</code> ở bước F in <code>khong co bi mat</code>.</li></ul></div>
<h4>📤 Nộp bài</h4><ul><li>link repo + tag <code>moc-2</code></li><li>tệp <code>docs/kiem-ho-so.txt</code> và dòng cuối của <code>04-cham-moc2.mjs</code></li></ul><p>Dán link repo (và tag) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Diff thật giữa bản tốt và bản hỏng, bằng <code>06-diff.sh</code> (dòng <code>&lt;</code> là bản tốt, dòng <code>&gt;</code> là bản hỏng; bỏ qua các dòng chú thích):</p>
<pre><code class="language-bash">bash chay/cka-2-6-lab/06-diff.sh</code></pre>
<div class="out">== kubeadm.yaml
2a3
&gt; certificateKey: "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff"
8c9
&lt;   criSocket: unix:///run/containerd/containerd.sock
---
&gt;   criSocket: unix:///var/run/cri-dockerd.sock
13,14c14,15
&lt; kubernetesVersion: v1.37.4
&lt; controlPlaneEndpoint: "cp.labflow.lab:6443"
---
&gt; kubernetesVersion: v1.36.9
&gt; controlPlaneEndpoint: "10.0.0.11:6443"
17c18
&lt;   podSubnet: 10.244.0.0/16
---
&gt;   podSubnet: 10.0.0.0/16
24d24
&lt;     - cp.labflow.lab
26,27d25
&lt;     - 10.0.0.11
&lt;     - api.labflow.lab   # alias của load balancer công khai: kubeadm không tự thêm tên này
29,30c27
&lt;     - name: event-ttl
&lt;       value: 2h
---
&gt;     event-ttl: 2h
== calico-installation.yaml
10c10
&lt;         cidr: 10.244.0.0/16
---
&gt;         cidr: 192.168.0.0/16
== nodes.yaml
16c16
&lt;     swapOn: false
---
&gt;     swapOn: true
19c19
&lt;     containerd: { SystemdCgroup: true, runtimeSocket: "unix:///run/containerd/containerd.sock" }
---
&gt;     containerd: { SystemdCgroup: false, runtimeSocket: "unix:///run/containerd/containerd.sock" }
25,26c25,26
&lt;     modules: [overlay, br_netfilter]
&lt;     sysctl: { net.ipv4.ip_forward: 1, net.bridge.bridge-nf-call-iptables: 1 }
---
&gt;     modules: [overlay]
&gt;     sysctl: { net.ipv4.ip_forward: 0, net.bridge.bridge-nf-call-iptables: 1 }
28c28
&lt;     versions: { kubelet: 1.37.4, kubeadm: 1.37.4, kubectl: 1.36.9 }
---
&gt;     versions: { kubelet: 1.38.0, kubeadm: 1.37.4, kubectl: 1.37.4 }</div>
<p>Mười ba lỗi, triệu chứng và chỗ sửa:</p>
<table><thead><tr><th>Quy tắc</th><th>Lỗi</th><th>Triệu chứng bạn sẽ thấy</th><th>Sửa ở đâu</th></tr></thead><tbody>
<tr><td>R01</td><td>w1 bật swap</td><td>kubelet trên w1 từ chối khởi động; node không vào cụm</td><td>tắt swap trên w1 và trong <code>/etc/fstab</code> (bài 2.1)</td></tr>
<tr><td>R04</td><td>w1: containerd <code>SystemdCgroup=false</code> trong khi kubelet dùng systemd</td><td>hai bên quản cgroup khác nhau; pod chập chờn</td><td><code>SystemdCgroup = true</code> trong <code>/etc/containerd/config.toml</code>, restart containerd</td></tr>
<tr><td>R02</td><td>w2 thiếu <code>br_netfilter</code></td><td>gói tin qua cầu không đi qua iptables; Service hoạt động sai</td><td>nạp module, ghi vào <code>/etc/modules-load.d/</code></td></tr>
<tr><td>R03</td><td>w2 <code>ip_forward=0</code></td><td>preflight từ chối; pod không định tuyến</td><td>ghi <code>net.ipv4.ip_forward = 1</code> trong <code>/etc/sysctl.d/</code> rồi <code>sysctl --system</code></td></tr>
<tr><td>R05</td><td>w2: kubelet 1.38.0 mới hơn apiserver 1.37.4</td><td>ngoài chính sách lệch phiên bản; hành vi không được bảo đảm</td><td>cài kubelet cùng hoặc cũ hơn apiserver (tối đa 3 minor cũ hơn)</td></tr>
<tr><td>R06</td><td><code>criSocket</code> trỏ cri-dockerd</td><td>init không nối được runtime vì socket không tồn tại</td><td>đổi về <code>unix:///run/containerd/containerd.sock</code></td></tr>
<tr><td>R07</td><td>có <code>certificateKey</code> trong tệp</td><td>khoá nằm trong lịch sử Git vĩnh viễn</td><td>xoá khỏi tệp; sinh khoá lúc cần bằng lệnh, không lưu</td></tr>
<tr><td>R08</td><td><code>extraArgs</code> dạng bản đồ</td><td>kubeadm từ chối hoặc đọc sai (kiểu v1beta3)</td><td>viết thành danh sách <code>- name: event-ttl</code> / <code>value: 2h</code> (bài 2.4)</td></tr>
<tr><td>R09</td><td><code>podSubnet 10.0.0.0/16</code> đè mạng node <code>10.0.0.0/24</code></td><td>định tuyến nhầm giữa pod và node</td><td>đổi <code>podSubnet</code> sang dải không đè (ví dụ <code>10.244.0.0/16</code>)</td></tr>
<tr><td>R10</td><td>Calico <code>cidr 192.168.0.0/16</code> ≠ podSubnet</td><td>kubeadm chia dải này cho node, Calico cấp từ dải khác</td><td>sửa <code>cidr</code> trong <code>calico-installation.yaml</code> bằng podSubnet</td></tr>
<tr><td>R11</td><td>endpoint là <code>10.0.0.11:6443</code></td><td>kubeconfig dính vào một máy; không thêm được load balancer về sau</td><td>đặt tên riêng <code>cp.labflow.lab:6443</code> và ánh xạ nó (hosts/DNS)</td></tr>
<tr><td>R12</td><td><code>certSANs</code> thiếu <code>api.labflow.lab</code> (alias của load balancer, tên client gọi mà kubeadm không tự thêm) và chưa ghi <code>10.0.0.11</code></td><td>x509 hostname mismatch khi client gọi <code>api.labflow.lab</code> (xem output mục 6); việc thiếu <code>10.0.0.11</code> chỉ vi phạm quy tắc phòng thủ của bài</td><td>thêm <code>api.labflow.lab</code> vào <code>certSANs</code>; ghi thêm endpoint và <code>10.0.0.11</code> cho hồ sơ tự mô tả</td></tr>
<tr><td>R13</td><td><code>kubernetesVersion v1.36.9</code> ≠ phiên bản apiserver dự định <code>1.37.4</code></td><td>kéo ảnh control plane khác phiên bản kế hoạch</td><td>đặt <code>kubernetesVersion: v1.37.4</code></td></tr>
</tbody></table>
<p><strong>Sổ tay hỏng — bốn lỗi gốc:</strong> (1) <code>w2</code> chưa <code>prep</code> (bước 8 báo ✗); (2) <code>cni</code> đứng trước <code>kubeconfig</code> (bước 4); (3) <code>init</code> chạy lần hai (bước 7); (4) <code>join</code> w1 sau 26 giờ với token cũ (bước 9). Hai dòng ✗ còn lại (bước 6 và 10) là hậu quả của lỗi (2): CNI chưa cài nên node chưa Ready và CoreDNS Pending. Bản sửa (<code>runbook-loi-giai.yaml</code>) chạy 0 lỗi:</p>
<pre><code class="language-bash">node chay/cka-2-6-lab/02-runbook-sim.mjs chay/cka-2-6-lab/runbook-loi-giai.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm, không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubeadm-join (token mặc định sống 24 giờ).
Bỏ qua: thời gian chờ kéo ảnh và khởi động pod (mô phỏng coi CNI xong là node Ready ngay), mạng giữa node, mọi lỗi ngẫu nhiên.
Sổ tay: chay/cka-2-6-lab/runbook-loi-giai.yaml
✓ bước 1 [ 0m] all prep        chuẩn bị xong cp1, w1, w2
✓ bước 2 [ 5m] cp1 init        init xong, token đầu tiên tạo lúc 5m
✓ bước 3 [ 8m] cp1 kubeconfig  kubectl đã có kubeconfig
✓ bước 4 [ 9m] cp1 get-nodes   thấy cp1=NotReady
✓ bước 5 [10m] cp1 cni         CNI đã cài, mạng pod có
✓ bước 6 [11m] w2  join        w2 đã join (token còn hạn)
✓ bước 7 [12m] w1  join        w1 đã join (token còn hạn)
✓ bước 8 [15m] cp1 get-nodes   thấy cp1=Ready, w1=Ready, w2=Ready
✓ bước 9 [16m] cp1 get-coredns CoreDNS Running

Tổng kết: 9 bước, 0 lỗi</div>
<p><strong>Giải thích SAN (bài tập 4), mẫu:</strong> chứng chỉ chứng minh "máy này là máy có tên X". Client kiểm hai thứ: chữ ký có do CA mình tin không, và tên mình gọi có nằm trong SAN không. Chứng chỉ của <code>hong/</code> được ký bởi đúng CA nhưng SAN không có <code>api.labflow.lab</code> (alias của load balancer — kubeadm không biết tên này nên không tự thêm, và <code>certSANs</code> của <code>hong/</code> cũng không ghi), nên <code>openssl verify -verify_hostname</code> báo <code>hostname mismatch</code>. Endpoint <code>10.0.0.11</code> và <code>kubernetes.default.svc</code> vẫn khớp vì kubeadm tự đưa chúng vào SAN. R12 vì thế là quy tắc phòng thủ của bài: nó bắt cả phần kubeadm vốn tự lo, nhưng lỗi mismatch thật chỉ đến từ tên phụ. <strong>Tác vụ A, lời giải:</strong> tệp <code>de-loi-giai.yaml</code> (đã đọc bằng js-yaml ở <code>05</code>, được 5/5):</p>
<pre><code class="language-yaml"># Lời giải đề luyện của bài 2.6 (bài tự soạn).
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
controlPlaneEndpoint: "cp.labflow.lab:6443"
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
apiServer:
  certSANs:
    - cp.labflow.lab
    - cp1
    - 10.0.0.11
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd</code></pre>
<p><strong>Tác vụ B, lời giải mẫu:</strong> nếu bạn dùng bước G — <code>systemctl is-active containerd kubelet</code> cho <code>containerd</code> là <code>inactive</code>; <code>sudo systemctl start containerd</code> rồi đợi; <code>kubectl get nodes</code> cho <code>w2 Ready</code>. Một câu giải thích: "kubelet không có container runtime để nói chuyện nên báo node không sẵn sàng". Nếu thủ phạm khác (swap, cgroup driver, CNI), bảng quyết định ở mục 10 cho lệnh tương ứng.</p>
<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><strong>Bài 2.7</strong> — kiểm tra chương 2 (8 câu): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-7-quiz">2.7</a>.</li>
<li><strong>Chương 3</strong> — nâng cấp cụm vừa dựng: lệch phiên bản và nhịp phát hành (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>), nâng cấp từng bước (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</li>
<li><strong>Chương 4</strong> — snapshot etcd và khôi phục của chính cụm này (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</li>
<li><strong>Chương 5</strong> — PKI thật của cụm và gia hạn chứng chỉ (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
<li><strong>Chương 10</strong> — cây gỡ lỗi khi control plane hỏng (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>); <strong>chương 13</strong> — dựng lại toàn bộ như dự án cuối khoá (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>).</li>
<li><strong>Khoá khác:</strong> bí mật trong Git ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a>; dựng máy bằng mã ở <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (đang soạn); gỡ lỗi có phương pháp ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">debug-co-phuong-phap 1.1</a>.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên máy bạn: chạy <code>node chay/cka-2-6-lab/01-kiem-ho-so.mjs chay/cka-2-6-lab/hong</code>; sửa từng tệp của bản sao <code>hong/</code> theo dòng báo cho tới khi tổng kết ghi <code>0 lỗi</code>. Ghi lại thứ tự bạn sửa và quy tắc nào buộc bạn sửa hai chỗ.</li>
<li>Chạy <code>02-runbook-sim.mjs</code> trên <code>runbook-hong.yaml</code>; tạo <code>runbook-cua-toi.yaml</code> sửa đủ bốn lỗi gốc rồi chạy lại.</li>
<li>Chạy <code>03-pki-san.mjs</code>; sửa danh sách <code>certSANs</code> của <code>hong/kubeadm.yaml</code> (thêm <code>api.labflow.lab</code>) và chạy lại: dòng nào đổi từ ✗ sang ✓?</li>
<li>Trên ba máy ảo: làm chuỗi A–F của mục 8 bằng <code>kubeadm.yaml</code> của bạn, điền <code>ho-so-moc2.yaml</code> từ số đo thật, chạy <code>04-cham-moc2.mjs</code>.</li></ol>
<p><strong>Đạt khi:</strong> bản sao <code>hong/</code> đã sửa cho <code>0 lỗi</code>; <code>runbook-cua-toi.yaml</code> cho <code>0 lỗi</code>; <code>04-cham-moc2.mjs</code> in <code>Điểm: 10/10</code> cho hồ sơ đo trên cụm của bạn.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cross-check (kiểm chéo)</span><span class="v">đặt hai tệp cạnh nhau và kiểm chỗ chúng phải khớp nhau, dù từng tệp riêng lẻ vẫn hợp lệ</span></div>
  <div class="kv"><span class="k">Build dossier (hồ sơ dựng cụm)</span><span class="v">bộ tệp trong Git mô tả máy, cấu hình kubeadm và CNI để người khác dựng lại cụm</span></div>
  <div class="kv"><span class="k">Runbook (sổ tay vận hành)</span><span class="v">danh sách bước theo thứ tự, kèm điểm kiểm "mong thấy gì" sau những bước chính</span></div>
  <div class="kv"><span class="k">controlPlaneEndpoint (địa chỉ chung của control plane)</span><span class="v">tên:cổng mà mọi client dùng để gọi apiserver, đặt từ lúc init</span></div>
  <div class="kv"><span class="k">SAN (Subject Alternative Name — các tên chứng chỉ được phép đại diện)</span><span class="v">danh sách tên/IP trong chứng chỉ; client gọi tên nào phải có trong đó</span></div>
  <div class="kv"><span class="k">Static check (kiểm tĩnh)</span><span class="v">kiểm bằng cách đọc và so sánh tệp, không chạy hệ thống thật</span></div>
  <div class="kv"><span class="k">Checkpoint (điểm kiểm)</span><span class="v">bước chạy thật xác nhận kết quả, ví dụ node Ready và CoreDNS Running</span></div>
  <div class="kv"><span class="k">Root cause (nguyên nhân gốc)</span><span class="v">lỗi đầu tiên theo thời gian; các lỗi sau thường chỉ là hậu quả</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Từng tệp hợp lệ chưa đủ: hồ sơ dựng cụm hỏng ở <em>chỗ nối</em> — dải pod, cgroup driver, endpoint và SAN, phiên bản.</li>
<li>Thứ tự dựng là một máy trạng thái: prep → init → kubeconfig → CNI → join, và token chỉ sống 24 giờ.</li>
<li>Node NotReady ngay sau init là kết quả đúng; lỗi gốc là dòng đỏ đầu tiên theo thời gian, các dòng sau thường chỉ là hậu quả.</li>
<li>kubeadm tự đưa endpoint, địa chỉ advertise và tên node vào SAN; một tên phụ (alias/VIP của load balancer) thiếu trong <code>certSANs</code> thì client gọi bằng tên đó bị từ chối dù CA đúng; <code>openssl verify</code> cho thấy điều đó trước khi bạn dựng cụm.</li>
<li>Kiểm tĩnh xanh không thay được chạy thật: bằng chứng cuối cùng là ba node Ready, CoreDNS Running và kubeconfig trỏ vào endpoint.</li>
<li>Mốc 2: tệp cấu hình trong Git (không bí mật), cụm ba node dựng lại được, hồ sơ đo thật và tag <code>moc-2</code>.</li></ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Trang chính thức về init, join, CNI và các giới hạn của cụm một control plane — nền của cả lab.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">kubeadm Configuration (v1beta4)</span><span class="lc-sub">Mọi trường của InitConfiguration, ClusterConfiguration; tra khi bộ kiểm báo lỗi dạng tệp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Giới hạn lệch phiên bản giữa kubelet, kubectl và apiserver — căn cứ của R05.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ của cụm và SAN — đọc cùng mục 6.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Calico quickstart</span><span class="lc-sub">Cách cài Calico bằng operator, nơi cidr phải khớp podSubnet.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, gồm Reddit "Pi-Day" (14/03/2023) và Datadog (08/03/2023).</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang chính thức của kỳ thi: thực hành trên dòng lệnh, 2 giờ.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz (8 questions)|||2.7 — Kiểm tra Chương 2 (8 câu)",
      slug: "cka-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 2: swap và fstab, token và mã băm của kubeadm join, node NotReady trước khi có CNI, ConfigMap kubeadm-config và SAN của chứng chỉ, quorum của hai control plane, quên --control-plane.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Quiz</span>
<h2>Check what stuck: eight questions on building a cluster with kubeadm</h2>
<p class="lead">Eight scenario questions that follow chapter 2 in order: preparing nodes (2.1), tokens and the discovery hash of kubeadm join (2.2), why nodes stay NotReady before a CNI (2.3), kubeadm configuration files and certificates (2.4) and the highly available control plane (2.5). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 1 (a node that works until the first reboot, because swap came back from /etc/fstab) and question 7 (two control planes are less tolerant than one). The questions need no cluster; only the practice at the bottom does (the three machines of lab 2.6).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why swapoff -a alone is not enough and what I check after a reboot.</li>
<li>I can say what to do when the join token is older than 24 hours, and why it does not affect nodes that already joined.</li>
<li>I can explain what the discovery hash is made of and why a new CA (reset, then init) changes it.</li>
<li>I can explain why a fresh cluster shows NotReady nodes and Pending CoreDNS, and the order in which they turn healthy once a CNI is installed.</li>
<li>I can say why editing the kubeadm-config ConfigMap or the certSANs list does not change a running apiserver or its certificate.</li>
<li>I can compute how many control planes and etcd members a cluster can lose and still write, and spot a join that silently made a worker.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the config says it, so the cluster does it".</strong> Three of the eight questions share one root: the thing you edited (the swap setting in the running kernel, the ConfigMap, the certSANs list) is not the thing that runs (the fstab line, the manifest file, the certificate already on disk). After every change, look at the running thing. Re-read sections 3 of lesson 2.1 and 9 of lesson 2.4 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Prepare the node</span><span class="lz-d">Swap off for good, kernel modules and sysctl, containerd and kubelet on the same cgroup driver.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">init and join</span><span class="lz-d">14 phases, files written under /etc/kubernetes, token for the cluster to trust the node, hash for the node to trust the cluster.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Give pods a network</span><span class="lz-d">Install one CNI with a pod CIDR matching podSubnet: CNI pods, then Ready nodes, then CoreDNS.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Write it down</span><span class="lz-d">One kubeadm config file in Git, the ConfigMap copy in the cluster, and the two steps of a change.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">No single point</span><span class="lz-d">Control-plane endpoint from day one, a load balancer, three control planes, an odd number of etcd members.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">The lab</span><span class="lz-d">Cross-check the build dossier, then build the three-node cluster for project milestone 2.</span></div>
</div>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs on one VPS with Docker Compose. There is no join token to expire, no CA hash to mismatch and no etcd quorum: a bad deploy is a container that does not start, and the 18/08/2026 incident (a wrong Dockerfile made the API return 502 for about seven minutes) was handled afterwards by adding a check before pushing an image (a green build does not mean the image runs), not by rebuilding a whole cluster. After this quiz you can say what would change that: many teams, many services, or a customer who hosts its own cluster. Write three lines in your own words on the day you would change your mind.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"The join token has expired. What do you do?" (question 2) Run kubeadm token create --print-join-command on a control plane and use the new line; nodes that already joined are not affected, and you never skip the CA hash check.</li>
<li>"You added a name to certSANs and renewed, but kubectl still fails with an x509 name error. Why?" (question 6) Renew only extends validity and copies the SANs of the existing certificate; you must move the old apiserver certificate and key away, regenerate it from the config, and restart the pod.</li>
<li>"Why are two control planes not better than one?" (question 7) etcd needs a majority of members, which is 2 of 2, so losing either machine stops all writes; use three (tolerates one loss) or five (tolerates two).</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Keep the join line in the runbook as a recipe, not as a saved string: always create a fresh token when a node is added, because the saved one is already dead.</li>
<li>Put every name you will ever use (load balancer DNS, the VIP, the short name) into certSANs at the very first init, so you never have to regenerate the apiserver certificate on a live cluster.</li>
<li>Build three control planes behind one controlPlaneEndpoint from day one; a two-machine "safety" cluster has lower fault tolerance than a single machine.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example the quorum exhaustive table of lesson 2.5 or the join simulation of lesson 2.2).</li>
<li>On the three machines of lesson 2.6, run swapon --show, sudo kubeadm token list on the control plane, and kubectl get nodes, and say, without looking at the lessons, what each output proves.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 3, 5 and 7 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bootstrap token</span><span class="v">A short-lived secret (24 hours by default) that lets a new node ask the cluster to trust it.</span></div>
<div class="kv"><span class="k">Discovery hash</span><span class="v">The SHA-256 of the CA public key, which lets a node check it talks to the right cluster.</span></div>
<div class="kv"><span class="k">CNI</span><span class="v">The pod-network plugin; without it nodes stay NotReady and CoreDNS stays Pending.</span></div>
<div class="kv"><span class="k">certSANs</span><span class="v">The extra names put into the apiserver certificate; renewing does not add new ones.</span></div>
<div class="kv"><span class="k">Stacked etcd</span><span class="v">etcd running on the control-plane machines themselves; needs an odd number of members.</span></div>
<div class="kv"><span class="k">controlPlaneEndpoint</span><span class="v">The stable name (and load balancer) every kubeconfig points to; set at the first init.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Turn swap off in /etc/fstab too, and prove it with a test reboot.</li>
<li>A token lives 24 hours; make a new join line on a control plane, never skip the CA check.</li>
<li>A new CA means a new hash and new kubeconfigs.</li>
<li>NotReady nodes and Pending CoreDNS before a CNI are normal; install one CNI that matches podSubnet.</li>
<li>Editing the ConfigMap or certSANs is step one; regenerate the manifest or certificate on each node is step two.</li>
<li>Two etcd members cannot lose either; use three or five, and check that a join really made a control plane.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available Clusters with kubeadm</span><span class="lc-sub">The official page behind questions 7 and 8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">The official page on renewing certificates, behind question 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 2.2 kubeadm init and join</span><span class="lc-sub">Tokens, the discovery hash and kubeadm reset behind questions 2 and 3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về dựng cụm bằng kubeadm</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 2: chuẩn bị node (2.1), token và mã băm discovery của kubeadm join (2.2), vì sao node NotReady trước khi có CNI (2.3), tệp cấu hình và chứng chỉ của kubeadm (2.4) và control plane sẵn sàng cao (2.5). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 1 (node chạy tốt cho tới lần khởi động lại đầu tiên, vì swap quay lại từ /etc/fstab) và câu 7 (hai control plane chịu lỗi kém hơn một). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần (ba máy của lab 2.6).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao chỉ swapoff -a là chưa đủ và tôi kiểm gì sau khi khởi động lại.</li>
<li>Tôi nói được phải làm gì khi token join quá 24 giờ, và vì sao nó không ảnh hưởng node đã join.</li>
<li>Tôi giải thích được mã băm discovery làm từ gì và vì sao CA mới (reset rồi init) làm nó đổi.</li>
<li>Tôi giải thích được vì sao cụm mới có node NotReady và CoreDNS Pending, và thứ tự chúng khoẻ lại khi cài CNI.</li>
<li>Tôi nói được vì sao sửa ConfigMap kubeadm-config hay danh sách certSANs không đổi được apiserver đang chạy hay chứng chỉ của nó.</li>
<li>Tôi tính được cụm mất bao nhiêu control plane và thành viên etcd mà vẫn ghi được, và nhận ra một lần join lặng lẽ tạo ra worker.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cấu hình đã ghi vậy thì cụm sẽ làm vậy".</strong> Ba trong tám câu cùng một gốc: thứ bạn sửa (cài đặt swap trong nhân đang chạy, ConfigMap, danh sách certSANs) không phải thứ thật sự chạy (dòng fstab, tệp manifest, chứng chỉ đã nằm trên đĩa). Sau mỗi thay đổi, hãy nhìn vào thứ đang chạy. Nếu bất ngờ, đọc lại mục 3 của bài 2.1 và mục 9 của bài 2.4.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Chuẩn bị node</span><span class="lz-d">Tắt swap bền vững, module nhân và sysctl, containerd và kubelet cùng một cgroup driver.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">init và join</span><span class="lz-d">14 phase, tệp ghi dưới /etc/kubernetes, token để cụm tin node, mã băm để node tin cụm.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Cho pod một mạng</span><span class="lz-d">Cài một CNI có dải pod khớp podSubnet: pod CNI, rồi node Ready, rồi CoreDNS.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Viết ra giấy</span><span class="lz-d">Một tệp cấu hình kubeadm trong Git, bản sao ConfigMap trong cụm, và hai bước của một thay đổi.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Không còn điểm lỗi đơn</span><span class="lz-d">Control-plane endpoint từ ngày đầu, load balancer, ba control plane, số thành viên etcd lẻ.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Lab</span><span class="lz-d">Kiểm chéo hồ sơ dựng cụm rồi dựng cụm ba node cho Mốc dự án 2.</span></div>
</div>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose. Không có token join nào để hết hạn, không có mã băm CA nào để lệch, không có quorum etcd: deploy hỏng là một container không khởi động, và sự cố 18/08/2026 (dựng nhầm Dockerfile làm API trả 502 khoảng bảy phút) về sau được xử lý bằng cách thêm một chốt kiểm trước khi đẩy ảnh (build xanh không có nghĩa là ảnh chạy được), chứ không phải dựng lại cả cụm. Sau bài kiểm tra này bạn nói được điều gì sẽ làm tình hình đổi khác: nhiều đội, nhiều dịch vụ, hoặc một khách hàng tự host cụm. Hãy viết ba dòng bằng lời của bạn về ngày bạn sẽ đổi ý.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Token join hết hạn thì làm gì?" (câu 2) Trên một control plane chạy kubeadm token create --print-join-command rồi dùng dòng mới; các node đã join không bị ảnh hưởng, và không bao giờ bỏ bước kiểm mã băm CA.</li>
<li>"Bạn thêm một tên vào certSANs rồi renew mà kubectl vẫn lỗi x509 về tên. Vì sao?" (câu 6) Renew chỉ kéo dài hạn và chép lại SAN của chứng chỉ đang có; phải dời chứng chỉ và khoá apiserver cũ đi, sinh lại từ tệp cấu hình, rồi khởi động lại pod.</li>
<li>"Vì sao hai control plane không tốt hơn một?" (câu 7) etcd cần đa số thành viên, tức 2 trên 2, nên mất máy nào cũng dừng mọi thao tác ghi; dùng ba (chịu mất một) hoặc năm (chịu mất hai).</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Giữ dòng join trong runbook như một công thức chứ không phải một chuỗi đã lưu: mỗi lần thêm node luôn tạo token mới, vì chuỗi đã lưu thường đã chết.</li>
<li>Đặt đủ mọi tên sẽ dùng (DNS của load balancer, VIP, tên ngắn) vào certSANs ngay lần init đầu tiên, để không bao giờ phải sinh lại chứng chỉ apiserver trên cụm đang chạy.</li>
<li>Dựng ba control plane sau một controlPlaneEndpoint ngay từ ngày đầu; cụm hai máy "cho chắc" chịu lỗi kém hơn một máy.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó (ví dụ bảng vét cạn quorum của bài 2.5 hay mô phỏng join của bài 2.2).</li>
<li>Trên ba máy của bài 2.6, chạy swapon --show, sudo kubeadm token list trên control plane, và kubectl get nodes, rồi nói, không nhìn bài, mỗi kết quả chứng minh điều gì.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 3, 5 và 7 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bootstrap token (token khởi tạo)</span><span class="v">Bí mật sống ngắn (mặc định 24 giờ) cho phép node mới nhờ cụm tin nó.</span></div>
<div class="kv"><span class="k">Discovery hash (mã băm discovery)</span><span class="v">SHA-256 của khoá công khai CA, giúp node kiểm tra mình đang nói chuyện với đúng cụm.</span></div>
<div class="kv"><span class="k">CNI (giao diện mạng container)</span><span class="v">Plugin mạng pod; thiếu nó thì node NotReady và CoreDNS Pending.</span></div>
<div class="kv"><span class="k">certSANs (các tên phụ trong chứng chỉ)</span><span class="v">Các tên bổ sung đưa vào chứng chỉ apiserver; gia hạn không thêm tên mới.</span></div>
<div class="kv"><span class="k">Stacked etcd (etcd chung node)</span><span class="v">etcd chạy ngay trên các máy control plane; cần số thành viên lẻ.</span></div>
<div class="kv"><span class="k">controlPlaneEndpoint (địa chỉ chung của control plane)</span><span class="v">Tên ổn định (và load balancer) mà mọi kubeconfig trỏ tới; đặt ở lần init đầu tiên.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Tắt swap cả trong /etc/fstab, và chứng minh bằng một lần khởi động lại thử.</li>
<li>Token sống 24 giờ; tạo dòng join mới trên control plane, đừng bao giờ bỏ kiểm CA.</li>
<li>CA mới nghĩa là mã băm mới và kubeconfig mới.</li>
<li>Node NotReady và CoreDNS Pending trước khi có CNI là bình thường; cài một CNI khớp podSubnet.</li>
<li>Sửa ConfigMap hay certSANs là bước một; sinh lại manifest hoặc chứng chỉ trên từng node là bước hai.</li>
<li>Hai thành viên etcd không chịu mất được máy nào; dùng ba hoặc năm, và kiểm xem một lần join có thật sự tạo control plane không.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available Clusters with kubeadm</span><span class="lc-sub">Trang chính thức đằng sau câu 7 và 8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Trang chính thức về gia hạn chứng chỉ, đứng sau câu 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 2.2 kubeadm init và join</span><span class="lc-sub">Token, mã băm discovery và kubeadm reset đứng sau câu 2 và 3.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Worker w1 joined fine last week, and on that day you ran only sudo swapoff -a. After a kernel update and reboot, w1 shows NotReady and journalctl -u kubelet says kubelet refuses to start because swap is on. What is the correct fix?|||Tuần trước worker w1 join bình thường, và hôm đó bạn chỉ chạy sudo swapoff -a. Sau khi cập nhật nhân và khởi động lại, w1 thành NotReady và journalctl -u kubelet báo kubelet từ chối chạy vì swap đang bật. Cách sửa đúng là gì?",
            "options": [
              "Reinstall containerd, because the runtime lost its configuration at reboot|||Cài lại containerd, vì runtime mất cấu hình lúc khởi động lại",
              "Run kubeadm reset and join again with a new token|||Chạy kubeadm reset rồi join lại bằng token mới",
              "Comment out the swap line in /etc/fstab, run swapoff -a, and prove it with a test reboot|||Chú thích dòng swap trong /etc/fstab, chạy swapoff -a, rồi chứng minh bằng một lần khởi động lại",
              "Set failSwapOn: false on every node, because the default is only a suggestion and swap does no harm|||Đặt failSwapOn: false trên mọi node, vì mặc định chỉ là gợi ý và swap không gây hại gì cho kubelet"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. swapoff -a only turns swap off until the next boot; the line in /etc/fstab turns it on again, and by default kubelet refuses to start with swap on. Fix the source (fstab), then prove it with a test reboot. D is the tempting one: failSwapOn: false does exist, but it is the opt-in for controlled swap (LimitedSwap, with extra conditions), not a way to silence this error. A and B change nothing about the cause. See lesson 2.1.|||VI: C đúng. swapoff -a chỉ tắt swap tới lần khởi động kế; dòng trong /etc/fstab bật lại nó, và mặc định kubelet từ chối chạy khi swap bật. Sửa tận gốc (fstab) rồi chứng minh bằng một lần khởi động lại thử. D hấp dẫn nhất: failSwapOn: false có thật, nhưng đó là cách chủ động bật swap có kiểm soát (LimitedSwap, kèm điều kiện), không phải cách làm câm lỗi này. A và B không đụng tới nguyên nhân. Xem bài 2.1."
          },
          {
            "question": "Three days after kubeadm init you add a new worker with the join line you saved on the first day. It is rejected, and the cluster has not been touched since. What do you do?|||Ba ngày sau kubeadm init, bạn thêm một worker mới bằng dòng join lưu từ ngày đầu. Nó bị từ chối, và cụm không bị đụng tới từ đó. Bạn làm gì?",
            "options": [
              "Run kubeadm token create --print-join-command on a control plane and use the new line|||Chạy kubeadm token create --print-join-command trên một control plane rồi dùng dòng mới",
              "Run kubeadm init again on cp1 to get a fresh token|||Chạy lại kubeadm init trên cp1 để lấy token mới",
              "Add --discovery-token-unsafe-skip-ca-verification to the old line; it also ignores token expiry|||Thêm --discovery-token-unsafe-skip-ca-verification vào dòng cũ; cờ này cũng bỏ qua hạn của token",
              "Wait: the token renews itself the next time a node tries to join|||Đợi: token tự gia hạn lần kế có node thử join"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A bootstrap token lives 24 hours by default; after that you create a new one (and print the whole join line, hash included) on a control plane. Workers that already joined use their own client certificates, so the expiry does not touch them. B is the tempting one: init again is blocked by preflight on a used machine, and a reset would wipe the cluster to fix a one-line problem. C is wrong: that flag removes the check of the CA hash, not the token expiry, and it weakens the trust model. D is wrong: tokens do not renew. See lesson 2.2.|||VI: A đúng. Bootstrap token mặc định sống 24 giờ; sau đó bạn tạo token mới (và in cả dòng join, có mã băm) trên một control plane. Worker đã join dùng chứng chỉ client riêng nên hạn token không đụng tới chúng. B hấp dẫn nhất: init lần hai bị preflight chặn trên máy đã dùng, còn reset thì xoá cả cụm chỉ để sửa một vấn đề một dòng. C sai: cờ đó bỏ kiểm mã băm CA chứ không bỏ hạn của token, và làm yếu mô hình tin cậy. D sai: token không tự gia hạn. Xem bài 2.2."
          },
          {
            "question": "In a lab someone ran kubeadm reset on cp1 and then kubeadm init again. A worker still holds the old join line (valid token, old hash) and is rejected with a CA hash mismatch. Why, and what is the right move?|||Trong lab có người chạy kubeadm reset trên cp1 rồi kubeadm init lại. Một worker vẫn giữ dòng join cũ (token còn hạn, mã băm cũ) và bị từ chối vì mã băm CA không khớp. Vì sao, và nước đi đúng là gì?",
            "options": [
              "The hash is the SHA-256 of the certificate file and its dates, so a longer --ttl on the token fixes it|||Mã băm là SHA-256 của tệp chứng chỉ cùng ngày tháng của nó, nên đặt --ttl của token dài hơn là xong",
              "The hash is a checksum of the whole kubeadm config; copy the old config file back and join again|||Mã băm là checksum của cả tệp cấu hình kubeadm; chép lại tệp cấu hình cũ rồi join lại",
              "Add --discovery-token-unsafe-skip-ca-verification, which the docs recommend for labs|||Thêm --discovery-token-unsafe-skip-ca-verification, thứ tài liệu khuyên dùng cho lab",
              "init after reset made a new CA, so the hash changed; take a new join line from cp1|||init sau reset tạo CA mới nên mã băm đã đổi; lấy dòng join mới từ cp1 vừa init"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The discovery hash is sha256 of the public key of the cluster CA. Reset plus init creates a brand new CA, so every old hash (and every old kubeconfig) is for a cluster that no longer exists. The worker correctly refuses to trust it. C is the tempting one because it makes the error vanish, but it turns off exactly the check that stopped you talking to a different cluster. A and B describe things the hash is not. See lesson 2.2.|||VI: D đúng. Mã băm discovery là sha256 của khoá công khai của CA cụm. Reset rồi init tạo ra CA hoàn toàn mới, nên mọi mã băm cũ (và mọi kubeconfig cũ) thuộc về một cụm không còn tồn tại. Worker từ chối là đúng. C hấp dẫn nhất vì làm lỗi biến mất, nhưng nó tắt đúng phép kiểm đã chặn bạn nói chuyện với nhầm cụm. A và B mô tả thứ mà mã băm KHÔNG phải là. Xem bài 2.2."
          },
          {
            "question": "Right after kubeadm init and two joins, kubectl get nodes shows three nodes NotReady and the CoreDNS pods Pending. No CNI has been installed yet. What is going on?|||Ngay sau kubeadm init và hai lần join, kubectl get nodes cho thấy ba node NotReady và các pod CoreDNS Pending. Chưa cài CNI nào. Chuyện gì đang xảy ra?",
            "options": [
              "Three kubelets are broken: restart kubelet on every node, and if NotReady persists run kubeadm reset and start over|||Ba kubelet hỏng: khởi động lại kubelet trên mọi node, nếu vẫn NotReady thì kubeadm reset và làm lại từ đầu",
              "Expected: with no CNI the pod network is not ready; install one whose pod range matches podSubnet|||Bình thường: chưa có CNI thì mạng pod chưa sẵn sàng; cài một CNI có dải pod khớp podSubnet",
              "CoreDNS is faulty: delete its Deployment so it is recreated, then the nodes will turn Ready|||CoreDNS lỗi: xoá Deployment của nó để tạo lại, node sẽ thành Ready",
              "The tokens expired: create new tokens and join all nodes again|||Token đã hết hạn: tạo token mới và join lại mọi node"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. NotReady plus Pending CoreDNS is the normal state before a CNI: the runtime has no CNI configuration, kubelet reports Ready=False, the node controller adds the not-ready taint, and CoreDNS, which does not tolerate it, stays Pending. Check in this order: CNI pods Running, then nodes Ready, then CoreDNS Running. A is the tempting one: it treats a missing ingredient as a breakage and reset destroys a healthy cluster. C removes nothing that blocks the pod, and D confuses join with the Ready state (a joined node already shows up in the list). See lesson 2.3.|||VI: B đúng. NotReady cộng CoreDNS Pending là trạng thái bình thường trước khi có CNI: runtime chưa có cấu hình CNI, kubelet báo Ready=False, node controller gắn taint not-ready, và CoreDNS không chịu được taint đó nên Pending. Kiểm theo thứ tự: pod CNI Running, rồi node Ready, rồi CoreDNS Running. A hấp dẫn nhất: coi thiếu một thành phần là hỏng, còn reset thì phá một cụm đang khoẻ. C không gỡ thứ gì đang chặn pod, D lẫn join với trạng thái Ready (node đã join thì đã có trong danh sách). Xem bài 2.3."
          },
          {
            "question": "You change an apiserver flag with kubectl edit cm -n kube-system kubeadm-config. The save succeeds, but an hour later the running kube-apiserver pod still has the old flag. Why, and what completes the change?|||Bạn đổi một cờ apiserver bằng kubectl edit cm -n kube-system kubeadm-config. Lưu thành công, nhưng một giờ sau pod kube-apiserver đang chạy vẫn mang cờ cũ. Vì sao, và việc gì hoàn tất thay đổi?",
            "options": [
              "kubelet re-reads the ConfigMap only once every 24 hours; wait, or restart the kubelet service on all the workers|||kubelet chỉ đọc lại ConfigMap mỗi 24 giờ một lần; hãy đợi, hoặc khởi động lại kubelet trên mọi worker",
              "The mirror Pod must be deleted with kubectl so the API recreates it from the ConfigMap|||Phải xoá mirror Pod bằng kubectl để API tạo lại nó từ ConfigMap",
              "The pod comes from a manifest file on disk; regenerate it on each control plane with kubeadm init phase|||Pod sinh từ tệp manifest trên đĩa; sinh lại tệp đó trên từng control plane bằng kubeadm init phase",
              "Nothing: ConfigMap edits apply on their own, and the old flag is a display cache|||Không cần gì: sửa ConfigMap tự áp dụng, cờ cũ chỉ là bộ nhớ đệm hiển thị"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The ConfigMap is a copy kubeadm reads later; the running apiserver is a static Pod defined by a file in /etc/kubernetes/manifests. Regenerate that file (kubelet sees the change and restarts the Pod), node by node, and keep Git, the ConfigMap and the files on nodes saying the same thing; otherwise the next kubeadm upgrade rebuilds the manifest from the ConfigMap and the change appears (or disappears) as a surprise. B is the tempting one: deleting a mirror Pod never changes the file behind it (lesson 1.5). See lesson 2.4.|||VI: C đúng. ConfigMap là bản sao kubeadm đọc về sau; apiserver đang chạy là static pod do một tệp trong /etc/kubernetes/manifests quyết định. Sinh lại tệp đó (kubelet thấy tệp đổi và khởi động lại Pod), từng node một, và giữ Git, ConfigMap và tệp trên node nói cùng một điều; nếu không, lần kubeadm upgrade sau sẽ dựng lại manifest từ ConfigMap và thay đổi hiện ra (hoặc mất đi) bất ngờ. B hấp dẫn nhất: xoá mirror Pod không bao giờ đổi tệp đứng sau nó (bài 1.5). Xem bài 2.4."
          },
          {
            "question": "You add api.labflow.example to certSANs in the kubeadm config, run kubeadm certs renew apiserver, restart the apiserver pod, and kubectl against that name still fails with an x509 name error. Why?|||Bạn thêm api.labflow.example vào certSANs trong cấu hình kubeadm, chạy kubeadm certs renew apiserver, khởi động lại pod apiserver, và kubectl gọi bằng tên đó vẫn lỗi x509 về tên. Vì sao?",
            "options": [
              "Renew copies the SANs of the old certificate; move it away and regenerate with kubeadm init phase certs|||Renew chép lại SAN của chứng chỉ cũ; dời nó đi rồi sinh lại bằng kubeadm init phase certs",
              "The CA is too old to sign new names: regenerate the cluster CA, which also gives every client a valid hash|||CA đã quá cũ để ký tên mới: sinh lại CA của cụm, việc này cũng cho mọi client một mã băm hợp lệ",
              "SANs are read from /etc/hosts of the client, so add the name there|||SAN được đọc từ /etc/hosts của máy client, nên thêm tên vào đó",
              "x509 name errors only come from an expired token; create a new token|||Lỗi tên x509 chỉ do token hết hạn; tạo token mới"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. kubeadm certs renew copies CommonName, Organization and SANs from the certificate it renews and ignores the ConfigMap, and kubeadm never overwrites a certificate that already exists, so the new name needs a freshly generated certificate. The best fix is earlier: put every stable name and load balancer IP in certSANs at the first init (lesson 2.5 does the same for the control-plane endpoint). B is the tempting one: the CA is not the problem, and a new CA would invalidate every kubeconfig. C and D confuse the client trust check with unrelated things. See lesson 2.4.|||VI: A đúng. kubeadm certs renew chép CommonName, Organization và SAN từ chính chứng chỉ nó gia hạn và bỏ qua ConfigMap, còn kubeadm không bao giờ ghi đè chứng chỉ đã có, nên tên mới cần một chứng chỉ sinh mới. Cách tốt nhất là làm sớm hơn: đặt mọi tên ổn định và IP của load balancer vào certSANs ngay lần init đầu (bài 2.5 làm đúng như vậy với control-plane endpoint). B hấp dẫn nhất: CA không phải vấn đề, và CA mới làm mọi kubeconfig mất hiệu lực. C và D lẫn phép kiểm tin cậy của client với những thứ không liên quan. Xem bài 2.4."
          },
          {
            "question": "A team builds a stacked etcd cluster on two control planes \"for safety\". One control plane loses power. What happens?|||Một đội dựng cụm etcd chung node (stacked) trên hai control plane \"cho chắc\". Một control plane mất điện. Chuyện gì xảy ra?",
            "options": [
              "The survivor keeps a majority because it was the first member, so the cluster works as before|||Máy còn lại vẫn giữ đa số vì nó là thành viên đầu tiên, nên cụm chạy như cũ",
              "The cluster keeps working but slower, because the load balancer sends all traffic to the survivor|||Cụm vẫn chạy nhưng chậm hơn, vì load balancer dồn mọi lưu lượng vào control plane còn lại cho tới lúc sửa",
              "etcd elects a third member automatically from a worker node|||etcd tự bầu thành viên thứ ba từ một worker",
              "One of two is not a majority, so writes fail until it returns; here two are worse than one|||Một trên hai không phải đa số nên mọi lần ghi hỏng tới khi máy kia trở lại; hai còn tệ hơn một"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Quorum is floor(n/2)+1, which is 2 for two members, so losing either one stops writes; two machines add a second thing that can fail without adding any tolerance, which is why the number of etcd members should be odd (3 tolerates one loss, 5 tolerates two). A is the tempting one: Raft has no \"first member\" privilege, only majorities. B and C invent behaviours: a load balancer cannot create quorum, and etcd never adds a member by itself. See lesson 2.5 and the quorum table in lesson 1.3.|||VI: D đúng. Quorum là ⌊n/2⌋+1, tức 2 với hai thành viên, nên mất bất kỳ máy nào cũng dừng ghi; thêm máy thứ hai chỉ thêm một thứ có thể hỏng mà không thêm khả năng chịu lỗi, vì vậy số thành viên etcd nên lẻ (3 chịu mất một, 5 chịu mất hai). A hấp dẫn nhất: Raft không có đặc quyền \"thành viên đầu tiên\", chỉ có đa số. B và C bịa ra hành vi: load balancer không tạo ra được quorum, và etcd không tự thêm thành viên. Xem bài 2.5 và bảng quorum ở bài 1.3."
          },
          {
            "question": "You join cp2 with kubeadm join cp.labflow.lab:6443 --token … --discovery-token-ca-cert-hash … but forget --control-plane --certificate-key. The command prints success. What do you find?|||Bạn join cp2 bằng kubeadm join cp.labflow.lab:6443 --token … --discovery-token-ca-cert-hash … nhưng quên --control-plane --certificate-key. Lệnh in ra thành công. Bạn thấy gì?",
            "options": [
              "kubeadm recognises the machine name cp2 and installs the control plane anyway, fetching the keys by itself|||kubeadm nhận ra tên máy cp2 và vẫn cài control plane, tự lấy các khoá cần thiết từ cụm đang chạy",
              "It joined as a plain worker with no error: no control-plane role and no etcd pod for it|||Nó vào cụm như worker thường, không báo lỗi: không có vai control-plane, không có pod etcd",
              "The join fails at preflight because the control-plane endpoint is already in use|||Join thất bại ở preflight vì control-plane endpoint đã được dùng",
              "The machine becomes a read-only replica of the apiserver|||Máy thành một bản sao chỉ-đọc của apiserver"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Without --control-plane the join is a perfectly valid worker join, so nothing fails. The only check is to look: kubectl get nodes should show the control-plane role for the machine, and kube-system should have etcd- and kube-apiserver- pods named after it. D is the tempting one because it sounds like HA, but Kubernetes has no read-only apiserver replica role. A and C describe checks kubeadm does not make. Remember that the certificate key and the Secret behind it expire after 2 hours and must be kept secret. See lesson 2.5.|||VI: B đúng. Thiếu --control-plane thì join chỉ là một lần join worker hoàn toàn hợp lệ, nên không gì thất bại. Cách duy nhất là nhìn lại: kubectl get nodes phải có vai control-plane cho máy đó, và kube-system phải có pod etcd- và kube-apiserver- mang tên nó. D hấp dẫn nhất vì nghe giống HA, nhưng Kubernetes không có vai bản sao apiserver chỉ-đọc. A và C mô tả những phép kiểm kubeadm không làm. Nhớ rằng khoá chứng chỉ và Secret đứng sau nó hết hạn sau 2 giờ và phải giữ bí mật. Xem bài 2.5."
          }
        ]
      },
    },
  ],
};
