/**
 * azure-devops — Chapter 4 — Compute: VMs and App Service / Chương 4 — Tính toán: VM và App Service
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T14:12. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — Compute: VMs and App Service|||Chương 4 — Tính toán: VM và App Service",
  description: "Từ máy ảo tới nền tảng chạy sẵn.",
  lessons: [
    {
      title: "4.1 — Virtual Machines: sizes, disks, SSH, cloud-init, stop vs deallocate|||4.1 — Virtual Machines: cỡ máy, đĩa, SSH, cloud-init, dừng vs giải phóng",
      slug: "azd-4-1-vm",
      type: "LESSON",
      isFreePreview: true,
      description: "Máy ảo Azure khác EC2 ở chỗ nào: dừng trong hệ điều hành vẫn tính tiền, đĩa managed, khoá SSH và tắt mật khẩu, cloud-init, kèm lab dựng một VM và dọn bằng một lệnh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Virtual Machines</span>
<h2>Azure VMs: shutting down inside the OS is still billed — you must "deallocate" to stop paying</h2>
<p class="lead">This lesson teaches the parts of the Virtual Machine (VM) that differ from EC2: which states are billed, what kinds of managed disks exist, how to log in with an SSH key and turn passwords off, and what cloud-init (the first-boot configuration tool) does. When you finish, you can build a safe Ubuntu VM in its own resource group, stop it the right way, and wipe everything with one command.</p>

<div class="callout ok"><p>↪ Learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-1-ec2">Cloud AWS 4.1 — Create and connect to EC2</a>: EC2 is a virtual machine rented by the second; you pick an instance type, an image (AMI), a key pair and a security group; the <em>stopped</em> state stops compute billing but EBS storage is still billed; terminate deletes for good. "Initialising with user data" is in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-2-user-data">4.2</a>, EBS volumes and snapshots in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">4.3</a>. This lesson does NOT repeat any of that — it only shows where Azure differs.</p></div>

<h3>First week of the internship: a message at 5 p.m. (hypothetical scenario)</h3>
<p>Suppose you are a DevOps intern in your first week on an Azure project. Your mentor writes: "Please shut down the test VM — the customer reads the invoice at the end of the month." You SSH in, type <code>sudo shutdown -h now</code>, the connection drops, you relax. At month end the compute charge for that VM still covers 24 hours a day. That is not your fault technically: on AWS, shutting down from inside moves EC2 to <em>stopped</em> and ends compute billing; on Azure it does <strong>not</strong>. This whole lesson is about not falling into that trap, and the neighbouring ones (leftover disks, port 22 open to the whole internet).</p>

<h3>AWS ↔ Azure comparison for virtual machines</h3>
<p>Microsoft publishes an official comparison on the <em>aws-professional</em> pages (link at the bottom). The part that matters here:</p>
<table>
<thead><tr><th>What you need</th><th>AWS (already learned)</th><th>Azure</th><th>What is different</th></tr></thead>
<tbody>
<tr><td>Virtual machine</td><td>EC2 instance</td><td>Virtual Machine</td><td>An Azure VM always lives in a resource group and usually drags along its own NIC, disks, IP and NSG (see the diagram below)</td></tr>
<tr><td>Machine type</td><td>instance type (m7g.large)</td><td>VM size (Standard_D2s_v5)</td><td>Names follow their own convention; vCPU quotas exist per region and per machine family</td></tr>
<tr><td>Machine image</td><td>AMI</td><td>image (an alias such as <code>Ubuntu2204</code>, or an image in Azure Compute Gallery)</td><td>The CLI has short "aliases" for popular images</td></tr>
<tr><td>Disk</td><td>EBS volume</td><td>managed disk</td><td>A disk is its own resource with a name, tags and its own snapshots</td></tr>
<tr><td>Temporary local storage</td><td>instance store</td><td>temporary disk</td><td>Same on both sides: EC2 instance store loses data on stop, terminate or hardware failure; the Azure temporary disk loses data on deallocate, resize or move to other hardware. Not a difference — treat both as scratch space</td></tr>
<tr><td>Getting in</td><td>key pair set at launch, a default user (ec2-user…)</td><td>public SSH key + a user name you choose (<code>--admin-username</code>)</td><td>No default user is pre-applied; you choose</td></tr>
<tr><td>First-boot setup</td><td>user data</td><td>custom data (usually cloud-init) and user data</td><td>Custom data runs once, at first boot</td></tr>
<tr><td>Firewall</td><td>security group</td><td>NSG — network security group</td><td>See <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>; <code>az vm create</code> may open port 22 by itself (see the trap below)</td></tr>
<tr><td>Stop to avoid compute billing</td><td>Stop</td><td><strong>Deallocate</strong></td><td><strong>The biggest difference.</strong> Stop on Azure is still billed for compute</td></tr>
<tr><td>Permissions for the app on the machine</td><td>instance profile</td><td>managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>)</td><td>Same idea: no keys inside the machine</td></tr>
<tr><td>Cheap, can be reclaimed</td><td>Spot</td><td>Spot VM (<code>--priority Spot</code>)</td><td>The eviction policy is <code>Deallocate</code> or <code>Delete</code></td></tr>
<tr><td>Many machines that scale</td><td>Auto Scaling group</td><td>VM Scale Sets (<a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">lesson 4.2</a>)</td><td>Next lesson</td></tr>
</tbody>
</table>

<h3>Analogy: renting a car — engine off versus returning it</h3>
<p>Picture renting a car from an agency. <strong>Engine off, parked in the lot</strong>: the car is still yours, nobody else can take it, so the agency keeps charging rent. That is the <em>Stopped</em> state in Azure (shut down from inside the OS, or <code>az vm stop</code>). <strong>Returning the car</strong>: the agency stops the rent, but your wallet in the glovebox (the disk) stays in storage and storage is still charged, and when you want a car again you wait until the agency has one free. That is <em>Stopped (deallocated)</em>. The little drawer on the car (the temporary disk) is emptied when you return it.</p>

<h3>A VM is not one resource, it is a bundle</h3>
<p>When you type <code>az vm create</code>, Azure creates several child resources in the resource group (the lifecycle unit you met in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>). Understand the bundle so you know what is still billed after you "delete the VM".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">the bin that holds everything — delete the bin and everything below goes</span></div>
<div class="lz-layer"><span class="lz-k">Virtual machine</span><span class="lz-v">the "compute" part: CPU + RAM by VM size; it has a power state</span></div>
<div class="lz-layer"><span class="lz-k">OS disk + data disk</span><span class="lz-v">managed disks — separate resources, billed by provisioned size even when the machine is off</span></div>
<div class="lz-layer"><span class="lz-k">NIC + public IP</span><span class="lz-v">network card and public address; a Standard IP may be billed separately</span></div>
<div class="lz-layer"><span class="lz-k">NSG + VNet/subnet</span><span class="lz-v">firewall and network; usually not billed separately (check the pricing page)</span></div>
</div>

<h3>Run it, step 1 — let the CLI say what Microsoft wrote inside the tool itself</h3>
<p>You do not need an Azure account for this step: <code>az … --help</code> only reads descriptions bundled in the tool. The program below prints the descriptions of the stop commands and a few key options of <code>az vm create</code> (a real run with Azure CLI 2.93.0 on the authoring machine; no login, no network).</p>
<pre><code class="language-javascript">// REAL run: az &lt;command&gt; --help (no login, no account access). Prints the description with wrapped lines joined.
import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const gop = (lines) =&gt; lines.map((l) =&gt; l.trim()).join(' ').replace(/&#92;s+/g, ' ').replace(/- /g, '-').trim();
function mota(cmd) { // dòng mô tả lệnh: sau "az &lt;cmd&gt; :" tới dòng trống/Arguments
  const L = az(...cmd.split(' '), '--help').split('&#92;n');
  const i = L.findIndex((l) =&gt; l.startsWith(&#96;    az &#36;{cmd} :&#96;)); const out = [];
  for (let j = i; j &lt; L.length &amp;&amp; L[j].trim() !== '' &amp;&amp; !/^Arguments/.test(L[j]); j++) out.push(L[j].replace(&#96;az &#36;{cmd} :&#96;, ''));
  return gop(out);
}
function tuyChon(cmd, flag, maxChar = 330) {
  const L = az(...cmd.split(' '), '--help').split('&#92;n');
  const i = L.findIndex((l) =&gt; l.startsWith(&#96;    &#36;{flag} &#96;) || l.startsWith(&#96;    &#36;{flag}&#92;t&#96;));
  if (i &lt; 0) return &#96;(không thấy &#36;{flag})&#96;;
  const out = [L[i].replace(/^&#92;s+&#92;S+(&#92;s+-&#92;w)?&#92;s*(--&#92;S+&#92;s+)*&#92;s*:/, '')];
  for (let j = i + 1; /^ {20,}/.test(L[j]); j++) out.push(L[j]);
  const s = gop(out); return s.length &gt; maxChar ? s.slice(0, maxChar) + ' …' : s;
}
console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
for (const c of ['vm stop', 'vm deallocate', 'vm start', 'vm auto-shutdown']) console.log(&#96;$ az &#36;{c} --help&#92;n  &#36;{mota(c)}&#92;n&#96;);
console.log('$ az vm create --help');
for (const f of ['--authentication-type', '--custom-data', '--nsg-rule', '--public-ip-sku', '--os-disk-delete-option', '--eviction-policy'])
  console.log(&#96;  &#36;{f}: &#36;{tuyChon('vm create', f)}&#96;);
console.log('&#92;n$ az disk create --help');
console.log(&#96;  --sku: &#36;{tuyChon('disk create', '--sku')}&#96;);</code></pre>
<div class="out">azure-cli 2.93.0

$ az vm stop --help
  Power off (stop) a running VM. The VM will continue to be billed. To avoid this, you can deallocate the VM through "az vm deallocate".

$ az vm deallocate --help
  Deallocate a VM so that computing resources are no longer allocated (charges no longer apply). The status will change from 'Stopped' to 'Stopped (Deallocated)'. For an end-to-end tutorial, see https://learn.microsoft.com/azure/virtual-machines/linux/capture-image.

$ az vm start --help
  Start a stopped VM.

$ az vm auto-shutdown --help
  Manage auto-shutdown for VM.

$ az vm create --help
  --authentication-type: Type of authentication to use with the VM. Defaults to password for Windows and SSH public key for Linux. "all" enables both ssh and password authentication. Allowed values: all, password, ssh.
  --custom-data: Custom init script file or text (cloud-init, cloud-config, etc..).
  --nsg-rule: NSG rule to create when creating a new NSG. Defaults to open ports for allowing RDP on Windows and allowing SSH on Linux. NONE represents no NSG rule. Allowed values: NONE, RDP, SSH.
  --public-ip-sku: Public IP SKU. The public IP is supported to be created on edge zone only when it is 'Standard'. Allowed values: Basic, Standard. Default: Standard.
  --os-disk-delete-option: Specify the behavior of the managed disk when the VM gets deleted i.e whether the managed disk is deleted or detached. Allowed values: Delete, Detach.
  --eviction-policy: The eviction policy for the Spot priority virtual machine. Default eviction policy is Deallocate for a Spot priority virtual machine. Allowed values: Deallocate, Delete.

$ az disk create --help
  --sku: Underlying storage SKU. Allowed values: PremiumV2_LRS, Premium_LRS, Premium_ZRS, StandardSSD_LRS, StandardSSD_ZRS, Standard_LRS, UltraSSD_LRS. Default: Premium_LRS.</div>
<p>Two lines to read closely: <code>az vm stop</code> states plainly "The VM will continue to be billed", while <code>az vm deallocate</code> says "charges no longer apply" and the status changes from <em>Stopped</em> to <em>Stopped (Deallocated)</em>. Two more: <code>--nsg-rule</code> opens SSH by default for Linux, and <code>--os-disk-delete-option</code> lets you choose to delete or keep the disk when the VM is deleted. Both come back below.</p>

<h3>Part A — Three states and the invoice</h3>
<p>An Azure VM has two layers of state. The <em>provisioning state</em> says whether creation succeeded. The <em>power state</em> says whether the machine is running, and this is the layer that decides the bill. The status codes you will see in <code>az vm get-instance-view</code> look like <code>PowerState/running</code>, <code>PowerState/stopped</code>, <code>PowerState/deallocated</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Running</span><span class="lz-t">Running</span><span class="lz-d">Compute + disks billed. <code>PowerState/running</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stopped</span><span class="lz-t">Off but hardware still held</span><span class="lz-d">Reached by <code>shutdown</code> inside the machine or <code>az vm stop</code>. Compute STILL billed. <code>PowerState/stopped</code>.</span></div>
<div class="lz-step"><span class="lz-k">Deallocated</span><span class="lz-t">Released</span><span class="lz-d">Reached only by <code>az vm deallocate</code> (or the Stop button in the portal). Compute billing ends; disks are still billed. <code>PowerState/deallocated</code>.</span></div>
<div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">Turn it back on</span><span class="lz-d">From Deallocated, Azure must allocate hardware again, so it is slower and there may be no free capacity for that size.</span></div>
</div>
<p>The program below is a <strong>simulation</strong> (not real Azure): it reads <code>lich-tuan.json</code> and counts the "compute billing hours" of one VM over 168 hours, following the page <em>States and billing status of Azure Virtual Machines</em>. It skips prices (they change by region, size and time), public IPs, snapshots and Spot. Three scenarios: left running all week; shut down with <code>shutdown</code> at 18:00 and started at 08:00 on weekdays; and deallocated instead of shut down. To re-run it, save the two blocks below as <code>lich-tuan.json</code> and <code>02-tinh-tien-theo-trang-thai.mjs</code> in the same folder, then <code>node 02-tinh-tien-theo-trang-thai.mjs</code> (Node 22+).</p>
<pre><code class="language-json">{
  "ghi_chu": "Một tuần 168 giờ, giờ 0 = thứ Hai 00:00. Ba cách 'tắt máy' sau 18:00 các ngày thứ Hai-thứ Sáu và bật lại 08:00 ngày kế tiếp (thứ Hai-thứ Sáu).",
  "kich_ban": [
    { "ten": "A. Để chạy cả tuần", "su_kien": [] },
    { "ten": "B. Tắt trong hệ điều hành (sudo shutdown -h now) hoặc az vm stop", "dung_bang": "os-shutdown" },
    { "ten": "C. Giải phóng (az vm deallocate)", "dung_bang": "deallocate" }
  ],
  "gio_tat": 18,
  "gio_bat": 8,
  "ngay_lam_viec": [0, 1, 2, 3, 4]
}</code></pre>
<pre><code class="language-javascript">// SIMULATION (not real Azure) — rules from the page "States and billing status of Azure Virtual Machines"
// (learn.microsoft.com/azure/virtual-machines/states-billing): a VM that is Running or Stopped (still allocated) is billed for compute;
// only Stopped (deallocated) stops compute billing. Managed disks are always billed by provisioned size, whatever the VM state.
// SKIPPED: prices (they change by region/size/time — see the official pricing page), public IPs, snapshots, Spot, re-allocation failures.
import { readFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./lich-tuan.json', import.meta.url), 'utf8'));

const TRANG_THAI = {
  running: { powerState: 'PowerState/running', tinhTienMay: true },
  stopped: { powerState: 'PowerState/stopped', tinhTienMay: true },       // "Stopped" — vẫn giữ phần cứng
  deallocated: { powerState: 'PowerState/deallocated', tinhTienMay: false }, // "Stopped (deallocated)"
};
// Hành động -&gt; trạng thái đến
const HANH_DONG = { start: 'running', 'os-shutdown': 'stopped', 'az-stop': 'stopped', deallocate: 'deallocated' };

function chayTuan(kichBan) {
  // Máy B/C đã ở trạng thái 'tắt' từ tối thứ Sáu tuần trước; máy A luôn chạy.
  let tt = kichBan.dung_bang ? HANH_DONG[kichBan.dung_bang] : 'running'; let gioMay = 0, gioDia = 0; const chuyen = [];
  for (let gio = 0; gio &lt; 168; gio++) {
    const ngay = Math.floor(gio / 24), hh = gio % 24;
    const lamViec = cfg.ngay_lam_viec.includes(ngay);
    if (kichBan.dung_bang) {
      if (lamViec &amp;&amp; hh === cfg.gio_tat &amp;&amp; tt === 'running') { tt = HANH_DONG[kichBan.dung_bang]; chuyen.push(&#96;gio &#36;{gio}: &#36;{kichBan.dung_bang} -&gt; &#36;{TRANG_THAI[tt].powerState}&#96;); }
      if (lamViec &amp;&amp; hh === cfg.gio_bat &amp;&amp; tt !== 'running') { tt = HANH_DONG.start; chuyen.push(&#96;gio &#36;{gio}: start -&gt; &#36;{TRANG_THAI[tt].powerState}&#96;); }
    }
    if (TRANG_THAI[tt].tinhTienMay) gioMay++;
    gioDia++;
  }
  return { gioMay, gioDia, chuyen };
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "States and billing status of Azure Virtual Machines"');
console.log('Quy ước: giờ tính tiền máy + giờ tính tiền đĩa trong 168 giờ (một tuần). Không có đơn giá nào ở đây.&#92;n');
const kq = [];
for (const kb of cfg.kich_ban) {
  const r = chayTuan(kb); kq.push({ ten: kb.ten, ...r });
  console.log(&#96;&#36;{kb.ten}&#96;);
  console.log(&#96;  giờ tính tiền máy: &#36;{r.gioMay}   giờ tính tiền đĩa: &#36;{r.gioDia}   số lần chuyển trạng thái: &#36;{r.chuyen.length}&#96;);
  if (r.chuyen.length) console.log(&#96;  ví dụ: &#36;{r.chuyen.slice(0, 2).join(' | ')}&#96;);
}
const a = kq[0].gioMay, b = kq[1].gioMay, c = kq[2].gioMay;
console.log(&#96;&#92;nB so với A: &#36;{b} / &#36;{a} giờ máy — tắt trong hệ điều hành KHÔNG làm hoá đơn tính toán giảm.&#96;);
console.log(&#96;C so với A: &#36;{c} / &#36;{a} giờ máy (tính lại: 5 ngày x 10 giờ = &#36;{5 * (cfg.gio_tat - cfg.gio_bat)}).&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "States and billing status of Azure Virtual Machines"
Quy ước: giờ tính tiền máy + giờ tính tiền đĩa trong 168 giờ (một tuần). Không có đơn giá nào ở đây.

A. Để chạy cả tuần
  giờ tính tiền máy: 168   giờ tính tiền đĩa: 168   số lần chuyển trạng thái: 0
B. Tắt trong hệ điều hành (sudo shutdown -h now) hoặc az vm stop
  giờ tính tiền máy: 168   giờ tính tiền đĩa: 168   số lần chuyển trạng thái: 10
  ví dụ: gio 8: start -&gt; PowerState/running | gio 18: os-shutdown -&gt; PowerState/stopped
C. Giải phóng (az vm deallocate)
  giờ tính tiền máy: 50   giờ tính tiền đĩa: 168   số lần chuyển trạng thái: 10
  ví dụ: gio 8: start -&gt; PowerState/running | gio 18: deallocate -&gt; PowerState/deallocated

B so với A: 168 / 168 giờ máy — tắt trong hệ điều hành KHÔNG làm hoá đơn tính toán giảm.
C so với A: 50 / 168 giờ máy (tính lại: 5 ngày x 10 giờ = 50).</div>
<p>Scenario B shuts the machine down carefully every evening and still costs the full 168 machine hours, exactly the same as leaving it on (scenario A). Scenario C comes to 50 hours (5 days × 10 hours — you can recompute it yourself). Disks are billed the full 168 hours in all three, because a disk does not know whether the machine is on.</p>
<p>Deallocating has a price too: (1) the <strong>temporary disk</strong> (a local drive on the physical host; only some sizes have one, and in the newer naming convention the letter <code>d</code> in the name signals it) loses its data; (2) an older-style <strong>dynamic IP address</strong> can change, while a Standard IP is static (the default of <code>az vm create</code> is Standard according to the help above, but verify with <code>az network public-ip show</code>); (3) when you <code>start</code> again, Azure must find free hardware for that exact size, so you may sometimes hit an out-of-capacity error in that region — then try another size or region.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "But I already shut it down".</strong> Shutting down from inside the OS (<code>shutdown</code>, <code>poweroff</code>) or <code>az vm stop</code> puts the VM in <em>Stopped</em>, which is still billed for compute. To stop the charge use <code>az vm deallocate</code>, then CHECK with <code>az vm get-instance-view</code>: you must see <code>PowerState/deallocated</code>, not <code>PowerState/stopped</code>. For dev/lab VMs also set <code>az vm auto-shutdown --time 1800</code> (UTC, format hhmm) as a safety net, and still verify the state after its first run.</p></div>

<h3>Part B — VM size: reading the name, choosing a family</h3>
<p>VM size names follow a convention. <code>Standard_D2s_v5</code> reads: family <strong>D</strong> (general purpose), <strong>2</strong> vCPUs, letter <strong>s</strong> (supports Premium SSD disks), generation <strong>v5</strong>. The small letters after the vCPU count are features: <code>a</code> AMD CPU, <code>d</code> has a local temporary disk, <code>p</code> ARM CPU… The program below is real string parsing (it calls no Azure) following the naming-convention page; the "close to EC2" column is only a hint about purpose, not the same configuration.</p>
<pre><code class="language-javascript">// String parsing (real, not a service simulation): reads Azure VM size names by the naming convention on
// learn.microsoft.com/azure/virtual-machines/vm-naming-conventions. Only the parts we are sure of are decoded; unknown ones print "?".
// The EC2 column is a ROUGH comparison of purpose, not an equivalent configuration.
const HO = { A: 'cơ bản (A)', B: 'bùng nổ — CPU nền thấp, dùng "tín dụng" khi cần (B)', D: 'đa dụng (D)', E: 'tối ưu bộ nhớ (E)', F: 'tối ưu CPU (F)', L: 'tối ưu lưu trữ (L)', N: 'GPU (N)', M: 'bộ nhớ rất lớn (M)', H: 'tính toán hiệu năng cao (H)' };
const EC2 = { B: 't (bùng nổ)', D: 'm (đa dụng)', E: 'r (nhiều RAM)', F: 'c (nhiều CPU)', L: 'i / d (ổ cục bộ)', N: 'g / p (GPU)' };
const TINH_NANG = { a: 'CPU AMD', b: 'hiệu năng đĩa khối cao', d: 'có ổ tạm cục bộ', i: 'cô lập', l: 'ít RAM', p: 'CPU ARM', s: 'hỗ trợ đĩa Premium SSD', t: 'RAM rất nhỏ' };
function doc(ten) {
  const m = ten.match(/^Standard_([A-Z]+)(&#92;d+)([a-z]*)(?:_(v&#92;d+))?$/);
  if (!m) return &#96;&#36;{ten}: (tên không theo mẫu đơn giản — đọc trang quy ước đặt tên)&#96;;
  const [, ho, vcpu, tn, ver] = m;
  const tnText = [...tn].map((c) =&gt; TINH_NANG[c] ?? &#96;?&#36;{c}&#96;).join(', ') || 'không có chữ tính năng';
  return &#96;&#36;{ten.padEnd(20)} họ &#36;{HO[ho[0]] ?? '?'} | &#36;{vcpu} vCPU | &#36;{tnText} | thế hệ &#36;{ver ?? '(tên không ghi số thế hệ)'} | gần với EC2 họ &#36;{EC2[ho[0]] ?? '?'}&#96;;
}
for (const t of ['Standard_B2s', 'Standard_D2s_v5', 'Standard_D4as_v5', 'Standard_D2pds_v5', 'Standard_E4ds_v5', 'Standard_F2s_v2']) console.log(doc(t));</code></pre>
<div class="out">Standard_B2s         họ bùng nổ — CPU nền thấp, dùng "tín dụng" khi cần (B) | 2 vCPU | hỗ trợ đĩa Premium SSD | thế hệ (tên không ghi số thế hệ) | gần với EC2 họ t (bùng nổ)
Standard_D2s_v5      họ đa dụng (D) | 2 vCPU | hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ m (đa dụng)
Standard_D4as_v5     họ đa dụng (D) | 4 vCPU | CPU AMD, hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ m (đa dụng)
Standard_D2pds_v5    họ đa dụng (D) | 2 vCPU | CPU ARM, có ổ tạm cục bộ, hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ m (đa dụng)
Standard_E4ds_v5     họ tối ưu bộ nhớ (E) | 4 vCPU | có ổ tạm cục bộ, hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ r (nhiều RAM)
Standard_F2s_v2      họ tối ưu CPU (F) | 2 vCPU | hỗ trợ đĩa Premium SSD | thế hệ v2 | gần với EC2 họ c (nhiều CPU)</div>
<p>The <strong>B</strong> family (burstable) is the closest to AWS <code>t</code>: low baseline CPU, banking "credits" while idle to run fast when needed; good for lab/dev machines, bad for a machine that is busy all the time. Exact names, vCPU/RAM and prices change by region and over time: do not memorise, ask your own subscription:</p>
<pre><code class="language-bash">az vm list-skus --location southeastasia --size Standard_B --output table
az vm list-usage --location southeastasia --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to Azure) — on your machine you should see:</strong> the first command prints a table of sizes starting with <code>Standard_B</code> with the region and a restrictions column if your subscription may not use a size; the second prints current usage against the vCPU quota per region and per machine family. <strong>Done when:</strong> you can pick one size that has no restriction and enough quota left. (Note: <code>az vm list-sizes</code> is marked deprecated in the CLI 2.93.0 help itself — use <code>list-skus</code>.) To change the size of an existing VM: <code>az vm resize</code>; it may restart the machine.</p></div>

<h3>Part C — Managed disks: three kinds of disk and one billing trap</h3>
<p>A Linux VM often has up to three kinds of disk. Unlike a separately attached EBS volume, on Azure even the OS disk is a managed disk — a resource with its own name, tags and snapshots.</p>
<table>
<thead><tr><th>Disk</th><th>What it is</th><th>Data kept after deallocate?</th></tr></thead>
<tbody>
<tr><td>OS disk</td><td>managed disk that holds the operating system</td><td>Kept</td></tr>
<tr><td>Data disk</td><td>a managed disk you attach for data (PostgreSQL, uploads…)</td><td>Kept</td></tr>
<tr><td>Temporary disk</td><td>local drive on the physical host, only on some sizes; for swap/cache</td><td><strong>Lost</strong> on deallocate, resize, hardware move</td></tr>
</tbody>
</table>
<p>The storage kind (SKU) of a disk is chosen with <code>--sku</code> (when creating a disk) or <code>--storage-sku</code> (when creating a VM). The allowed values come from the real help above: <code>Standard_LRS</code> (HDD), <code>StandardSSD_LRS</code>, <code>Premium_LRS</code> (premium SSD, the default of <code>az disk create</code>), <code>PremiumV2_LRS</code>, <code>UltraSSD_LRS</code>, and the <code>_ZRS</code> variants (replicated synchronously across availability zones — lesson 4.2). Performance and price of each are on the official disk pages; this lab uses <code>StandardSSD_LRS</code> to stay cheap.</p>
<p>One more option for machines that "keep no data": <code>--ephemeral-os-disk</code> puts the OS disk right on the host, with faster reimage, but the disk is gone when the machine is deallocated — good for stateless nodes (VMSS, lesson 4.2), bad for a PostgreSQL machine.</p>
<p>A snapshot (a point-in-time copy of a disk) is the basic backup: <code>az snapshot create --source disk-data</code>, and you restore by creating a NEW disk from the snapshot (<code>az disk create --source snap-data</code>) and attaching it. A snapshot is not yet a backup plan: Azure has Azure Backup to schedule and keep several copies, and more important, a backup you have never restored is not a backup. GitLab.com on 31/01/2017 is the painful example: data was deleted by mistake on the main database machine, and according to the <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">official postmortem</a> the usable snapshot was one an engineer had taken by hand about 6 hours earlier, because several other backup mechanisms did not work as everyone assumed; data between about 17:20 and 00:00 UTC was lost for good.</p>
<p>The program below is a <strong>simulation</strong> (not real Azure) of the second billing trap: after <code>az vm delete</code>, which resources remain? The rules come from the help above (<code>--os-disk-delete-option</code>, <code>--nic-delete-option</code>, <code>--data-disk-delete-option</code> take <code>Delete</code> or <code>Detach</code>) and from the API description of the <code>deleteOption</code> property: when you set nothing it corresponds to <code>Detach</code>, meaning keep. The simulation skips ephemeral disks, locks and prices; the resource names are readable samples — the real ones come from <code>az resource list</code>.</p>
<pre><code class="language-javascript">// SIMULATION (not real Azure) — rules from the deleteOption property of the Microsoft.Compute/virtualMachines API
// and from &#96;az vm create --help&#96; (os-disk-delete-option / nic-delete-option / data-disk-delete-option: Delete or Detach).
// Rule used: nothing set =&gt; Detach (disk/NIC/IP remain after the VM is deleted); Delete =&gt; removed with the VM.
// SKIPPED: temp disks, ephemeral OS disks (default Delete), locks, deletion order, prices. Names are SAMPLES — real ones: &#96;az resource list&#96;.
const taoRa = [ // &#96;az vm create&#96; tạo các tài nguyên này trong resource group
  { loai: 'VM', ten: 'vm-app', xoaCungVM: () =&gt; true },
  { loai: 'Đĩa OS', ten: 'vm-app_OsDisk', theo: 'os' },
  { loai: 'Đĩa dữ liệu', ten: 'disk-data', theo: 'data' },
  { loai: 'NIC', ten: 'vm-appVMNic', theo: 'nic' },
  { loai: 'IP công khai', ten: 'vm-appPublicIP', theo: 'ip' },
  { loai: 'NSG', ten: 'vm-appNSG', theo: null },
  { loai: 'VNet', ten: 'vm-appVNET', theo: null },
];
const GIA_TIEN = { 'Đĩa OS': 'tính tiền theo dung lượng đã cấp', 'Đĩa dữ liệu': 'tính tiền theo dung lượng đã cấp', 'IP công khai': 'IP Standard có thể tính tiền', NIC: 'thường không tính riêng', NSG: 'thường không tính riêng', VNet: 'thường không tính riêng' };
function xoaVM(tuyChon) {
  return taoRa.filter((r) =&gt; r.loai !== 'VM' &amp;&amp; !(r.theo &amp;&amp; (tuyChon[r.theo] ?? 'Detach') === 'Delete'));
}
const kichBan = [
  ['Mặc định (không đặt delete-option)', {}],
  ['Đặt Delete cho đĩa OS, đĩa dữ liệu, NIC, IP', { os: 'Delete', data: 'Delete', nic: 'Delete', ip: 'Delete' }],
];
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc deleteOption: không đặt = Detach; đặt Delete = xoá cùng VM');
for (const [ten, opt] of kichBan) {
  const con = xoaVM(opt);
  console.log(&#96;&#92;n&#36;{ten}: sau "az vm delete" còn &#36;{con.length} tài nguyên&#96;);
  for (const r of con) console.log(&#96;  - &#36;{r.loai.padEnd(12)} &#36;{r.ten.padEnd(16)} &#36;{GIA_TIEN[r.loai]}&#96;);
}
console.log('&#92;nXoá cả resource group thì mọi thứ trên biến mất: az group delete --name rg-labflow-vm41 --yes --no-wait');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc deleteOption: không đặt = Detach; đặt Delete = xoá cùng VM

Mặc định (không đặt delete-option): sau "az vm delete" còn 6 tài nguyên
  - Đĩa OS       vm-app_OsDisk    tính tiền theo dung lượng đã cấp
  - Đĩa dữ liệu  disk-data        tính tiền theo dung lượng đã cấp
  - NIC          vm-appVMNic      thường không tính riêng
  - IP công khai vm-appPublicIP   IP Standard có thể tính tiền
  - NSG          vm-appNSG        thường không tính riêng
  - VNet         vm-appVNET       thường không tính riêng

Đặt Delete cho đĩa OS, đĩa dữ liệu, NIC, IP: sau "az vm delete" còn 2 tài nguyên
  - NSG          vm-appNSG        thường không tính riêng
  - VNet         vm-appVNET       thường không tính riêng

Xoá cả resource group thì mọi thứ trên biến mất: az group delete --name rg-labflow-vm41 --yes --no-wait</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the VM and forgetting the disk and IP.</strong> Deleting only the VM usually leaves the disks, NIC and public IP behind: the disks are still billed by provisioned size and a Standard IP may be billed too. The right habit: every lab lives in <strong>its own resource group</strong> and is cleaned up with <code>az group delete</code> (delete the whole bin). At work, put <code>owner</code>/<code>env</code>/<code>cost</code> tags on disks too, so you can filter "disks attached to no machine" in Cost Management (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>).</p></div>

<h3>Part D — SSH keys and turning password login off</h3>
<p>How you get into a Linux VM on Azure: you choose the user name (<code>--admin-username</code>), give the <strong>public</strong> key at creation, and Azure writes it into that user's <code>~/.ssh/authorized_keys</code>. For Linux, the help above says the default authentication type is already an SSH key (<code>--authentication-type ssh</code>); only the value <code>all</code> turns passwords on as well. The private key never leaves your machine. Core SSH knowledge (config file, agent, tunnels) is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3 — SSH</a>; here only the Azure-specific part and the "turn off passwords" part.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Your machine</span><span class="lz-d"><code>ssh-keygen -t ed25519</code> makes the key pair; the private key stays home, with a passphrase.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">az vm create</span><span class="lz-d"><code>--ssh-key-values labflow_azure.pub</code> sends the public half; Azure writes it into authorized_keys.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">NSG</span><span class="lz-d">The firewall lets only your IP address reach port 22 (or opens nothing and you use Bastion — <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">lesson 3.4</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">sshd</span><span class="lz-d"><code>PasswordAuthentication no</code> in the machine's configuration: even the correct password is refused.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>az vm create</code> opens the SSH port by default.</strong> The real help above: <code>--nsg-rule</code> "Defaults to open ports for allowing … SSH on Linux". So if you leave it alone, the new NSG has a rule that lets traffic into port 22. A public address with port 22 open quickly receives automated login attempts from the internet. Use <code>--nsg-rule NONE</code> and then add a rule for your own IP, as in the lab below. To see what those attempts look like: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-3-auth-log">Log 8.3 — Reading auth.log</a>.</p></div>
<p>Turning passwords off sounds simple but has a trap in the order configuration is read. On Ubuntu, <code>sshd_config</code> has the line <code>Include /etc/ssh/sshd_config.d/*.conf</code>, and for each keyword sshd takes the <strong>first value it reads</strong>; the small files are read in alphabetical order. An Ubuntu image may ship a file <code>50-cloud-init.conf</code> that sets <code>PasswordAuthentication yes</code> when passwords are enabled. If you add a file named <code>99-…</code>, it loses. The program below runs REAL <code>ssh-keygen</code> and <code>sshd -T</code> (a mode that only prints the effective configuration, opens no port and accepts no connection) on a configuration tree built in a temporary folder on the authoring machine (macOS, OpenSSH 10.5p1 — sshd's "first wins" rule is the same on every system).</p>
<pre><code class="language-javascript">// REAL run on the authoring machine: ssh-keygen and &#96;sshd -T&#96; (prints the effective configuration, opens NO port, accepts NO connection).
// Builds a config tree like Ubuntu's: sshd_config has an Include line pointing at sshd_config.d/*.conf.
// Goal: see sshd's rule with your own eyes — for each keyword, the FIRST value read wins.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
const dir = &#96;&#36;{process.cwd()}/tmp/sshd-bai41/&#96;; // thư mục tạm NẰM TRONG thư mục bạn đang đứng, xoá cuối chương trình
rmSync(dir, { recursive: true, force: true }); mkdirSync(&#96;&#36;{dir}sshd_config.d&#96;, { recursive: true });
const run = (cmd, args) =&gt; execFileSync(cmd, args, { encoding: 'utf8' });
run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'labflow-azure', '-f', &#96;&#36;{dir}labflow_azure&#96;]);
console.log('$ ssh-keygen -lf labflow_azure.pub');
console.log(run('ssh-keygen', ['-lf', &#96;&#36;{dir}labflow_azure.pub&#96;]).replace(dir, '').trim().replace(/^(&#92;d+ SHA256:)&#92;S+/, '$1…(đã cắt)'));
console.log('khoá công khai bắt đầu bằng:', readFileSync(&#96;&#36;{dir}labflow_azure.pub&#96;, 'utf8').split(' ')[0], '| khoá riêng bắt đầu bằng:', readFileSync(&#96;&#36;{dir}labflow_azure&#96;, 'utf8').split('&#92;n')[0]);

run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', &#96;&#36;{dir}host_key&#96;]);
writeFileSync(&#96;&#36;{dir}sshd_config&#96;, &#96;HostKey &#36;{dir}host_key&#92;nInclude &#36;{dir}sshd_config.d/*.conf&#92;n&#96;);
const hieuLuc = () =&gt; {
  const o = run('/usr/sbin/sshd', ['-T', '-f', &#96;&#36;{dir}sshd_config&#96;]).split('&#92;n');
  return ['passwordauthentication', 'permitrootlogin', 'maxauthtries', 'pubkeyauthentication'].map((k) =&gt; o.find((l) =&gt; l.toLowerCase().startsWith(k + ' '))).join(' | ');
};
console.log('&#92;n[1] chỉ có mặc định của sshd:');
console.log('   ', hieuLuc());
writeFileSync(&#96;&#36;{dir}sshd_config.d/50-cloud-init.conf&#96;, 'PasswordAuthentication yes&#92;n');
console.log('[2] thêm 50-cloud-init.conf (PasswordAuthentication yes) — giống ảnh Ubuntu khi mật khẩu được bật:');
console.log('   ', hieuLuc());
writeFileSync(&#96;&#36;{dir}sshd_config.d/10-labflow.conf&#96;, 'PasswordAuthentication no&#92;nPermitRootLogin no&#92;nMaxAuthTries 3&#92;n');
console.log('[3] thêm 10-labflow.conf (đọc TRƯỚC vì tên đứng trước theo thứ tự chữ cái):');
console.log('   ', hieuLuc());
rmSync(&#96;&#36;{dir}sshd_config.d/10-labflow.conf&#96;);
writeFileSync(&#96;&#36;{dir}sshd_config.d/99-labflow.conf&#96;, 'PasswordAuthentication no&#92;n');
console.log('[4] sai: đặt tên 99-labflow.conf (đọc SAU 50-… nên thua):');
console.log('   ', hieuLuc());
rmSync(dir, { recursive: true, force: true });</code></pre>
<div class="out">$ ssh-keygen -lf labflow_azure.pub
256 SHA256:…(đã cắt) labflow-azure (ED25519)
khoá công khai bắt đầu bằng: ssh-ed25519 | khoá riêng bắt đầu bằng: -----BEGIN OPENSSH PRIVATE KEY-----

[1] chỉ có mặc định của sshd:
    PasswordAuthentication yes | PermitRootLogin prohibit-password | MaxAuthTries 6 | PubkeyAuthentication yes
[2] thêm 50-cloud-init.conf (PasswordAuthentication yes) — giống ảnh Ubuntu khi mật khẩu được bật:
    PasswordAuthentication yes | PermitRootLogin prohibit-password | MaxAuthTries 6 | PubkeyAuthentication yes
[3] thêm 10-labflow.conf (đọc TRƯỚC vì tên đứng trước theo thứ tự chữ cái):
    PasswordAuthentication no | PermitRootLogin no | MaxAuthTries 3 | PubkeyAuthentication yes
[4] sai: đặt tên 99-labflow.conf (đọc SAU 50-… nên thua):
    PasswordAuthentication yes | PermitRootLogin prohibit-password | MaxAuthTries 6 | PubkeyAuthentication yes</div>
<p>In step [4], the file <code>99-labflow.conf</code> sets <code>no</code> but the effective setting is still <code>yes</code>. That is why this lesson's cloud-init writes a file named <code>10-labflow.conf</code>. On a real VM the check is always <code>sudo sshd -T | grep -i passwordauthentication</code> — not reading a file and guessing.</p>
<p>Two other routes, named so you are not surprised at work: (1) SSH login with a Microsoft Entra ID account (needs an extension on the VM and a "Virtual Machine Administrator/User Login" style role — check the exact role name on the page "Sign in to a Linux VM with Microsoft Entra ID"); (2) lost the key or locked yourself out: <code>az vm user update</code> uses the VMAccessForLinux extension (stated in the help) to reset the SSH key, and <code>az vm run-command invoke</code> runs a script through the agent without SSH.</p>
<div class="callout warn"><p>About the key type: the lab uses <code>ed25519</code> because it is short and modern. If some older tool or image rejects it, replace it with <code>ssh-keygen -t rsa -b 4096</code> — check the page "Create and use an SSH key pair for Linux VMs in Azure" for the formats currently supported.</p></div>

<h3>Part E — cloud-init: the machine configures itself at first boot</h3>
<p>cloud-init is the standard tool in Linux cloud images (Ubuntu ships it) for first-boot work: create users, install packages, write files, run commands. Azure hands it its input through <strong>custom data</strong>: <code>az vm create --custom-data cloud-init.yaml</code>; the help says "Custom init script file or text (cloud-init, cloud-config, etc..)". If you studied AWS user data in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-2-user-data">lesson 4.2</a>: the same idea, but here the file starts with the line <code>#cloud-config</code> and describes the <em>desired result</em> (YAML) instead of a bash script. A file for LabFlow:</p>
<pre><code class="language-yaml">#cloud-config
# LabFlow VM: runs ONCE, on the first boot of the machine
package_update: true
packages:
  - nginx
  - unattended-upgrades
users:
  - default
  - name: deploy
    shell: /bin/bash
    lock_passwd: true
    ssh_authorized_keys:
      - ssh-ed25519 AAAA-REPLACE-WITH-YOUR-labflow_azure.pub labflow-azure
write_files:
  - path: /etc/ssh/sshd_config.d/10-labflow.conf
    permissions: '0644'
    content: |
      PasswordAuthentication no
      PermitRootLogin no
      MaxAuthTries 3
runcmd:
  - systemctl reload ssh
  - echo "labflow vm ok" &gt; /var/www/html/index.html
  - systemctl enable --now nginx</code></pre>
<p>The program below does two things. Part 1 is real: js-yaml reads the file, checks the first line, then gitleaks 8.30.1 scans for secrets (and scans a bad file with a fake token that is BUILT by string concatenation at run time, so the lesson only shows the masked form). Part 2 is a <strong>simulation</strong> (not real cloud-init): it places the keys into modules/stages according to Ubuntu's default configuration; you can check it yourself by opening <code>/etc/cloud/cloud.cfg</code> on the VM. It skips merging several sources, per-boot mode and module errors.</p>
<pre><code class="language-javascript">// Part 1 (REAL): js-yaml reads cloud-init.yaml + check the first line "#cloud-config" + secret scan with gitleaks 8.30.1.
// Part 2 (SIMULATION, not real cloud-init): puts each key into the module/stage of Ubuntu's DEFAULT configuration
// (/etc/cloud/cloud.cfg — check that file on your machine). SKIPPED: merging several sources, per-boot/per-once, module errors.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
const file = new URL('./cloud-init.yaml', import.meta.url);
const text = readFileSync(file, 'utf8');
console.log('— Phần 1 (thật): đọc và kiểm cloud-init.yaml —');
console.log('dòng đầu:', JSON.stringify(text.split('&#92;n')[0]), text.startsWith('#cloud-config') ? '(đúng)' : '(SAI: thiếu #cloud-config)');
const doc = yaml.load(text);
console.log('khoá cấp cao:', Object.keys(doc).join(', '));
console.log('số gói cần cài:', doc.packages.length, '| số lệnh runcmd:', doc.runcmd.length, '| người dùng:', doc.users.map((u) =&gt; (typeof u === 'string' ? u : u.name)).join(', '));

const TRUOC_SAU = { users: ['users-groups', 'init'], write_files: ['write-files', 'init'], package_update: ['package-update-upgrade-install', 'final'], packages: ['package-update-upgrade-install', 'final'], runcmd: ['scripts-user (thi hành runcmd)', 'final'] };
const thuTu = { init: 1, final: 2 };
console.log('&#92;n— Phần 2 (MÔ PHỎNG): thứ tự chạy các khoá, theo cloud.cfg mặc định của Ubuntu —');
Object.keys(doc).map((k) =&gt; ({ k, m: TRUOC_SAU[k] })).sort((a, b) =&gt; thuTu[a.m[1]] - thuTu[b.m[1]])
  .forEach((x, i) =&gt; console.log(&#96;&#36;{i + 1}. [&#36;{x.m[1]}] &#36;{x.k.padEnd(15)} -&gt; &#36;{x.m[0]}&#96;));

// Quét bí mật: custom data đọc được từ bên trong máy, nên không được chứa bí mật.
const tmp = &#96;&#36;{process.cwd()}/tmp/gl-cloudinit/&#96;; // thư mục tạm trong thư mục đang đứng, xoá cuối chương trình
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const gl = (dir) =&gt; spawnSync('gitleaks', ['dir', dir, '--no-banner', '--redact', '--log-level', 'error', '--report-format', 'json', '--report-path', '-'], { encoding: 'utf8' });
writeFileSync(&#96;&#36;{tmp}/cloud-init.yaml&#96;, text);
let r = gl(tmp);
console.log('&#92;n— gitleaks (thật) trên cloud-init.yaml của bài —');
console.log('mã thoát:', r.status, r.status === 0 ? '(không thấy bí mật)' : '(CÓ phát hiện)');
// Tệp xấu: chuỗi giả sinh LÚC CHẠY (ghép chuỗi), không nằm sẵn trong mã nguồn bài.
const gia = ['gh', 'p_'].join('') + 'aB3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dE3fG5'.slice(0, 36);
writeFileSync(&#96;&#36;{tmp}/xau.yaml&#96;, &#96;#cloud-config&#92;nruncmd:&#92;n  - git clone https://x-access-token:&#36;{gia}@github.com/org/repo.git&#92;n&#96;);
r = gl(tmp);
console.log('&#92;n— gitleaks (thật) trên một cloud-init có token giả dán thẳng vào lệnh —');
console.log('mã thoát:', r.status, r.status === 0 ? '(không thấy)' : '(CÓ phát hiện — đừng đưa bí mật vào custom data)');
for (const f of JSON.parse(r.stdout || '[]')) console.log(&#96;rule: &#36;{f.RuleID} | tệp: &#36;{f.File.split('/').pop()} | dòng &#36;{f.StartLine} | giá trị (đã che): &#36;{f.Secret}&#96;);
rmSync(tmp, { recursive: true, force: true });</code></pre>
<div class="out">— Phần 1 (thật): đọc và kiểm cloud-init.yaml —
dòng đầu: "#cloud-config" (đúng)
khoá cấp cao: package_update, packages, users, write_files, runcmd
số gói cần cài: 2 | số lệnh runcmd: 3 | người dùng: default, deploy

— Phần 2 (MÔ PHỎNG): thứ tự chạy các khoá, theo cloud.cfg mặc định của Ubuntu —
1. [init] users           -&gt; users-groups
2. [init] write_files     -&gt; write-files
3. [final] package_update  -&gt; package-update-upgrade-install
4. [final] packages        -&gt; package-update-upgrade-install
5. [final] runcmd          -&gt; scripts-user (thi hành runcmd)

— gitleaks (thật) trên cloud-init.yaml của bài —
mã thoát: 0 (không thấy bí mật)

— gitleaks (thật) trên một cloud-init có token giả dán thẳng vào lệnh —
mã thoát: 1 (CÓ phát hiện — đừng đưa bí mật vào custom data)
rule: github-pat | tệp: xau.yaml | dòng 3 | giá trị (đã che): REDACTED</div>
<p>What to remember about cloud-init on Azure:</p>
<ul>
<li><strong>It runs once.</strong> Editing <code>cloud-init.yaml</code> and rebooting does not re-apply the configuration; for a new configuration create a new VM (or use a configuration tool such as Ansible — the infrastructure-as-code course, to be studied in depth in <a href="/courses/infrastructure-as-code">that course</a>).</li>
<li><strong>It is not a place to hide secrets.</strong> Custom data stays on the machine and users on the machine can read it; the Azure documentation advises against putting secrets in it. For a database password use managed identity + Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>). Scanning with gitleaks before use is a good habit.</li>
<li><strong>Debugging.</strong> On the VM: <code>cloud-init status --long</code> and read <code>/var/log/cloud-init-output.log</code>. A YAML indentation error makes the whole configuration be ignored while the VM is still "created successfully".</li>
<li><strong>Two things have similar names.</strong> <code>--custom-data</code> is for cloud-init at provisioning; <code>--user-data</code> is separate data that lives for the machine's whole life and is readable through IMDS (the internal metadata service at <code>169.254.169.254</code>, which needs the header <code>Metadata:true</code>). Do not mix them up.</li>
</ul>

<h3>Run it, step 2 — build it for real on your Azure account (commands for you to type)</h3>
<p>This part is done on a real account. Prerequisites: a budget + alert exist (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>), you ran <code>az login</code>, and the current folder holds the <code>cloud-init.yaml</code> above (remember to replace the public-key line of the <code>deploy</code> user with the contents of <code>~/.ssh/labflow_azure.pub</code>, or delete the <code>deploy</code> block). The pieces below join (in order) into one <code>lab.sh</code> script; the authoring machine's copy passed shellcheck 0.11.0 (below). The first piece starts with <code>#!/usr/bin/env bash</code> and <code>set -euo pipefail</code>. The variables at the top:</p>
<pre><code class="language-bash">set -euo pipefail
RG="rg-labflow-vm41"
LOC="southeastasia"
VM="vm-labflow"
SIZE="Standard_B2s"            # see az vm list-skus in step 0; change it if your subscription cannot use this size
KEY="$HOME/.ssh/labflow_azure"</code></pre>
<p>Steps 1–2: a tagged resource group, a separate SSH key for the lab, a VM with no port opened.</p>
<pre><code class="language-bash">az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc-tap

# 1. A key just for this lab (type a passphrase when asked)
[ -f "$KEY" ] || ssh-keygen -t ed25519 -f "$KEY" -C labflow-azure

# 2. Create the VM: SSH key only, custom data = cloud-init, NO port opened by default
az vm create --resource-group "$RG" --name "$VM" --image Ubuntu2204 --size "$SIZE" &#92;
  --admin-username azureuser --authentication-type ssh --ssh-key-values "&#36;{KEY}.pub" &#92;
  --custom-data cloud-init.yaml --nsg nsg-labflow-vm --nsg-rule NONE --public-ip-sku Standard &#92;
  --tags owner=cuong env=lab</code></pre>
<p>Steps 3–4: open 22 and 80 only for your IP, then look at the address and state.</p>
<pre><code class="language-bash"># 3. Open 22 and 80 only for your current IP address
MYIP="$(curl -s https://api.ipify.org)"
az network nsg rule create --resource-group "$RG" --nsg-name nsg-labflow-vm --name allow-ssh-myip &#92;
  --priority 1000 --access Allow --protocol Tcp --direction Inbound &#92;
  --source-address-prefixes "&#36;{MYIP}/32" --destination-port-ranges 22
az network nsg rule create --resource-group "$RG" --nsg-name nsg-labflow-vm --name allow-http-myip &#92;
  --priority 1010 --access Allow --protocol Tcp --direction Inbound &#92;
  --source-address-prefixes "&#36;{MYIP}/32" --destination-port-ranges 80

# 4. Address + power state
az vm show --resource-group "$RG" --name "$VM" --show-details &#92;
  --query "{ip:publicIps, power:powerState}" --output table
IP="$(az vm show --resource-group "$RG" --name "$VM" --show-details --query publicIps --output tsv)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az vm create</code> returns a JSON block whose <code>powerState</code> is <code>VM running</code>, with a <code>publicIpAddress</code>; the table in step 4 has two columns, <code>Ip</code> and <code>Power</code> (<code>VM running</code>). After 1–2 minutes (cloud-init is still installing nginx), <code>curl http://&lt;IP&gt;</code> returns <code>labflow vm ok</code>. <code>ssh -i ~/.ssh/labflow_azure azureuser@&lt;IP&gt;</code> gets in; <code>ssh -o PubkeyAuthentication=no azureuser@&lt;IP&gt;</code> is refused (or never asks for a password). <strong>Done when:</strong> the web page returns the right words, SSH with the key works, with a password does not, and <code>sudo sshd -T | grep -i passwordauthentication</code> inside the machine prints <code>passwordauthentication no</code>.</p></div>
<p>Step 5 — the most important part of the lesson: compare the three states.</p>
<pre><code class="language-bash"># 5. "Power off" stop vs deallocate — compare the two states
power() { az vm get-instance-view --resource-group "$RG" --name "$VM" &#92;
  --query "instanceView.statuses[?starts_with(code,'PowerState/')].displayStatus" --output tsv; }
az vm stop --resource-group "$RG" --name "$VM"
echo "after az vm stop:       $(power)"
az vm deallocate --resource-group "$RG" --name "$VM"
echo "after az vm deallocate: $(power)"
az vm start --resource-group "$RG" --name "$VM"
echo "after az vm start:      $(power)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the three <code>echo</code> lines print <code>VM stopped</code>, <code>VM deallocated</code>, then <code>VM running</code> (these are the <code>displayStatus</code> values of the <code>PowerState/…</code> codes). <strong>Done when:</strong> you see with your own eyes that <code>VM stopped</code> differs from <code>VM deallocated</code>, and you can say which state still bills compute. In the portal the VM's Status line also differs between the two (<em>Stopped</em> vs <em>Stopped (deallocated)</em>).</p></div>
<p>Steps 6–7: a data disk, a snapshot, a restored disk, and a scheduled deallocation.</p>
<pre><code class="language-bash"># 6. Data disk: create, attach, snapshot, build a new disk from the snapshot
az disk create --resource-group "$RG" --name disk-data --size-gb 4 --sku StandardSSD_LRS
az vm disk attach --resource-group "$RG" --vm-name "$VM" --name disk-data
az snapshot create --resource-group "$RG" --name snap-data --source disk-data
az disk create --resource-group "$RG" --name disk-restored --source snap-data --sku StandardSSD_LRS

# 7. Schedule a daily shutdown at 18:00 UTC (simplest scheduling)
az vm auto-shutdown --resource-group "$RG" --name "$VM" --time 1800</code></pre>
<p><strong>Where to run this:</strong> SSH into the VM and run these commands <em>inside the VM</em> (not on your laptop); the disk was attached in step 6 of the lab.</p>
<p>Inside the VM the newly attached disk has no file system yet. Do it in this order and <strong>check the device name before <code>mkfs</code></strong> (the wrong device means wiping the wrong disk):</p>
<pre><code class="language-bash">lsblk -o NAME,SIZE,TYPE,MOUNTPOINT
sudo mkfs.ext4 /dev/sdc            # ONLY after lsblk shows the empty 4G disk
sudo mkdir -p /srv/data
sudo mount /dev/sdc /srv/data
sudo blkid /dev/sdc                # get the UUID to put in /etc/fstab with the nofail option</code></pre>
<p>To keep the mount across reboots, add one line to <code>/etc/fstab</code>, e.g. <code>UUID=&lt;uuid-from-blkid&gt; /srv/data ext4 defaults,nofail 0 2</code>. <strong>Why <code>nofail</code>:</strong> after a deallocate and start the VM boots before the data disk may be attached; without <code>nofail</code>, systemd waits for the missing mount and drops to emergency mode, so the VM looks up but SSH never comes. With <code>nofail</code> the boot continues and the mount is simply skipped. Test with <code>sudo mount -a</code> before you reboot.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure VM) — on your machine you should see:</strong> <code>lsblk</code> lists the OS disk (30G depending on the image), maybe a small temporary disk, and the 4G disk with no mount point; after <code>mount</code>, <code>df -h /srv/data</code> shows about 4G. The device name may differ from <code>/dev/sdc</code> depending on the size (newer sizes may use NVMe), so always read <code>lsblk</code>. <strong>Done when:</strong> you can write a file into <code>/srv/data</code>, and <code>az disk list --resource-group rg-labflow-vm41 --output table</code> lists <code>disk-data</code>, <code>disk-restored</code> and the OS disk.</p></div>
<p>Shellcheck (real run) for the two lab scripts:</p>
<div class="out">shellcheck lab.sh: không có cảnh báo
shellcheck lab-don.sh: không có cảnh báo
shellcheck version: version: 0.11.0</div>
<p><strong>Clean-up — mandatory at the end of the session</strong> (<code>lab-don.sh</code>): one command deletes the whole resource group, i.e. VM, disks, snapshot, IP, NSG and VNet.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Clean up lab 4.1: delete the whole resource group (VM, disks, snapshot, IP, NSG, VNet) with one command.
set -euo pipefail
az group delete --name rg-labflow-vm41 --yes --no-wait
az group exists --name rg-labflow-vm41</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group delete … --no-wait</code> returns immediately; a few minutes later <code>az group exists</code> prints <code>false</code>. <strong>Done when:</strong> <code>az group exists --name rg-labflow-vm41</code> prints <code>false</code> and Cost Management shows no resource of that group.</p></div>

<h3>What if… — and the attacker's corner</h3>
<ul>
<li><strong>What if start after deallocate reports no capacity?</strong> Azure must allocate hardware for that exact size again. Retry later, change the size (<code>az vm resize</code>) or change the availability zone; lesson 4.2 covers zone placement.</li>
<li><strong>What if you lose the SSH key?</strong> Use <code>az vm user update</code> to reset the public key (VMAccess extension), or <code>az vm run-command invoke</code>. No need to rebuild the machine.</li>
<li><strong>What if the machine fails to boot and you cannot SSH?</strong> Turn on boot diagnostics (the <code>az vm boot-diagnostics</code> command group) to read the boot log.</li>
<li><strong>Attacker's corner:</strong> a machine with a public IP + port 22 open + a weak password is a target of automated scans and login guessing; an SSH key + passwords off + an NSG limited by source + no open port at all (Bastion) removes nearly that whole family of attacks. A token placed in custom data can be read by anyone with a shell on the machine. And a defensive example: the xz/liblzma backdoor of 2024 targeted sshd and was noticed because SSH logins used unusual CPU — patching packages and watching sshd load are real jobs (<a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">oss-security post of 29/03/2024</a>).</li>
<li><strong>What if the end-of-month bill is unusually high? (hypothetical scenario)</strong> First move: Cost Analysis filtered by resource group and resource type; the three usual suspects of this lesson are a VM that is only Stopped, disks attached to no machine, and a leftover Standard public IP.</li>
</ul>

<h3>With cuongthai.com: one VPS + Compose — how is this done there, and when is it worth switching?</h3>
<p>cuongthai.com runs on one 6 GB VPS: Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis), with Docker images built on the home machine and the VPS only pulling them. What this lesson covers — choosing a machine size, SSH keys, first-boot setup, disk backups — is "by hand + scripts" there: the size is the VPS plan you rented (the 6 GB of RAM once ran out during builds, exit 137, which is why builds moved to the home machine); the SSH keys and <code>deploy-nha.sh</code> are yours to manage; secrets live in <code>/opt/…/.env</code> on the VPS. Two lessons carry straight over to Azure: (1) the build cache once swelled to 7.6 GB on the very disk that holds PostgreSQL, so on Azure we keep PostgreSQL on its <strong>own data disk</strong>, with its own snapshots, and caches/builds never touch it; (2) a monthly VPS has no notion of "deallocate", while an Azure VM shut down the wrong way still costs money. One VPS + scripts is still enough for cuongthai.com; an Azure VM is worth it when a customer requires Azure, when you must sit inside their VNet and identity (managed identity instead of <code>.env</code>), or when you need many machines (4.2).</p>

<h3>How companies do it</h3>
<ul>
<li><strong>Tags and policy:</strong> every VM, disk and IP carries owner/environment/cost tags; Azure Policy blocks bad configuration (there are built-in policies to limit VM sizes and regions and to forbid NICs with public IPs — check the current policy names on the built-in Azure Policy page), see <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>.</li>
<li><strong>No public IP on ordinary machines:</strong> enter through Bastion or the internal network; permissions go to groups, not to individuals.</li>
<li><strong>No keys inside the machine:</strong> managed identity + Key Vault.</li>
<li><strong>Dev/test machines:</strong> auto-shutdown and verifying the <em>deallocated</em> state; bigger environments use pre-built images (golden images) instead of installing by hand.</li>
<li><strong>Backups:</strong> Azure Backup or scheduled snapshots, plus regular restore drills.</li>
<li><strong>An intern's first week:</strong> you are usually given Reader or Contributor on ONE resource group in the customer's tenant; typical tasks: check VM state, stop/deallocate dev machines correctly, read a machine's cloud-init, hunt orphan resources. The built-in role "Virtual Machine Contributor" exists for managing VMs (check the exact permissions in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern) "What is the difference between stop and deallocate for an Azure VM?"</strong></p>
<p><em>Model answer:</em> Stop (including shutting down inside the OS) leaves the machine Stopped but keeps its hardware, so compute is still billed; deallocate returns the hardware to Azure so compute billing ends, disks are still billed, the temporary disk is lost, and start must allocate hardware again. <em>Follow-up:</em> "How do you tell which state a VM is in?" (<code>PowerState/…</code> in <code>az vm get-instance-view</code>). <em>Common mistake:</em> saying "stop means no charge", as with EC2.</p>
<p><strong>2. (Fresher) "How do you SSH into an Azure VM safely?"</strong></p>
<p><em>Model answer:</em> SSH keys only, <code>PasswordAuthentication</code> off, an NSG that allows only the needed IPs or no port 22 at all with Bastion, and check the effective configuration with <code>sshd -T</code>. <em>Follow-up:</em> "Why does adding a 99-… file in sshd_config.d have no effect?" (the first value wins, files are read alphabetically). <em>Common mistake:</em> forgetting that <code>az vm create</code> opens the SSH port by default.</p>
<p><strong>3. (1–2 years) "The VM is deleted but the bill still has disk charges — why, and what do you do?"</strong></p>
<p><em>Model answer:</em> Disks, NICs and IPs are separate resources; by default deleting the VM only detaches them. Use <code>--os-disk-delete-option Delete</code> at creation, or delete the whole resource group, and use tags + Cost Analysis to find disks attached to no machine. <em>Follow-up:</em> "Which policy helps?" (required tags, and orphan-resource checks with a script/Resource Graph). <em>Common mistake:</em> looking only at the VM list, not at the disk list.</p>
<p><strong>4. (3+ years) "Design a VM that runs PostgreSQL on Azure: disks and backups?"</strong></p>
<p><em>Model answer:</em> Data on its own data disk (never on the temporary disk), a SKU chosen for the IOPS needed and durability (ZRS if it must survive losing a zone), snapshots or Azure Backup on a schedule, restore drills, and consider a managed PostgreSQL service (chapter 6) instead of running it yourself. <em>Follow-up:</em> "Is a snapshot taken while the database is writing consistent?" (only equivalent to a sudden power loss unless you quiesce or use PostgreSQL's own backup). <em>Common mistake:</em> thinking a snapshot equals a backup — the GitLab.com 2017 case above.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run program 02 (the two files saved in Part A), then change <code>gio_tat</code> in <code>lich-tuan.json</code> to 20 and predict scenario C's machine hours first (calculate by hand), then run it to check.</li>
<li>Save the Part D code as <code>04-sshd-that.mjs</code> and run it (needs OpenSSH with <code>sshd</code>, e.g. macOS/Linux); rename <code>10-labflow.conf</code> to <code>60-labflow.conf</code> in the code and predict the effective configuration before running.</li>
<li>Do the lab in "Run it, step 2" on your own account (budget + alert first).</li>
<li>Capture the three state lines of step 5 and write one sentence for your mentor: "which VM still bills compute, and why".</li>
<li>Clean up with the clean-up commands above.</li>
</ol><p><strong>Done when:</strong> you saw <code>VM stopped</code> differ from <code>VM deallocated</code>, SSH with a password was refused, <code>az group exists</code> printed <code>false</code> after clean-up, and you can explain why the <code>99-…</code> file had no effect.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Virtual Machine</span><span class="v">A virtual computer rented from Azure, living in a resource group.</span></div>
<div class="kv"><span class="k">VM size</span><span class="v">The name of a CPU/RAM configuration, e.g. Standard_D2s_v5; it has a family, vCPU count, features and a generation.</span></div>
<div class="kv"><span class="k">Power state</span><span class="v">Running, Stopped, Deallocated — decides whether the machine is billed.</span></div>
<div class="kv"><span class="k">Deallocate</span><span class="v">Return the hardware to Azure to stop compute billing; disks are still billed.</span></div>
<div class="kv"><span class="k">Managed disk</span><span class="v">A disk managed by Azure, a separate resource with a SKU, snapshots and tags.</span></div>
<div class="kv"><span class="k">Temporary disk</span><span class="v">Local storage on the physical host; its data is lost on deallocate or resize.</span></div>
<div class="kv"><span class="k">Snapshot</span><span class="v">A point-in-time copy of a disk; you restore by creating a new disk from it.</span></div>
<div class="kv"><span class="k">cloud-init / custom data</span><span class="v">The first-boot configuration tool and the data Azure hands it; runs once, holds no secrets.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>On Azure, shutting down inside the OS or <code>az vm stop</code> is still billed for compute; only <code>az vm deallocate</code> stops it — and you verify with the power state.</li>
<li>Managed disks are separate resources, billed even when the machine is off, and they can remain after the VM is deleted; the temporary disk is lost on deallocate.</li>
<li>Get in with an SSH key, turn passwords off with a file whose name sorts first in <code>sshd_config.d</code>, and verify with <code>sshd -T</code>.</li>
<li><code>az vm create</code> opens the SSH port by default: use <code>--nsg-rule NONE</code> and open it for your own IP, or use Bastion.</li>
<li>cloud-init (custom data) runs once and holds no secrets; secrets travel through managed identity + Key Vault.</li>
<li>A lab lives in its own resource group and is cleaned with <code>az group delete</code>; one VPS + scripts is still enough for cuongthai.com until it needs Azure's identity, network or scale.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Azure Virtual Machines — official documentation</span><span class="lc-sub">Sizes, disks, states, cloud-init, SSH: look each one up here, and read the "States and billing" page for the invoice.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure service comparison (Microsoft)</span><span class="lc-sub">The official table: what EC2, EBS and user data map to on Azure.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — command reference</span><span class="lc-sub">Look up <code>az vm</code>, <code>az disk</code>, <code>az snapshot</code>; always read the <code>--help</code> of the version you run.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem of the 31/01/2017 database outage</span><span class="lc-sub">The lesson that backups must be restore-tested.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Virtual Machines (máy ảo)</span>
<h2>Máy ảo Azure: tắt trong hệ điều hành vẫn bị tính tiền, phải "giải phóng" mới ngừng</h2>
<p class="lead">Bài này dạy phần Virtual Machine (VM — máy ảo) của Azure KHÁC với EC2: trạng thái nào tính tiền, đĩa managed (đĩa do Azure quản lý) gồm những loại nào, vào máy bằng khoá SSH và tắt mật khẩu ra sao, và cloud-init (công cụ cấu hình lần khởi động đầu) làm gì. Học xong, bạn dựng được một VM Ubuntu an toàn trong resource group riêng, dừng đúng cách, và xoá sạch bằng một lệnh.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-1-ec2">Cloud AWS 4.1 — Tạo và kết nối EC2</a>: EC2 là máy ảo thuê theo giây; bạn chọn loại máy (instance type), ảnh (AMI), cặp khoá, security group; trạng thái <em>stopped</em> thôi tính tiền máy nhưng vẫn tính ổ EBS; terminate là xoá hẳn. Phần "khởi tạo bằng user data" nằm ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-2-user-data">4.2</a>, ổ EBS và snapshot ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">4.3</a>. Bài này KHÔNG dạy lại những thứ đó, chỉ chỉ ra chỗ Azure khác.</p></div>

<h3>Tuần đầu thực tập: một tin nhắn lúc 17 giờ (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps, tuần đầu ở một dự án chạy trên Azure. Anh mentor nhắn: "Em tắt giúp anh cái VM thử nghiệm đi, cuối tháng khách xem hoá đơn". Bạn SSH vào, gõ <code>sudo shutdown -h now</code>, thấy kết nối rớt, yên tâm. Cuối tháng, hoá đơn tính toán (compute) của VM đó vẫn đủ 24 giờ mỗi ngày. Đó không phải lỗi của bạn theo nghĩa kỹ thuật: ở AWS, tắt từ trong máy đưa EC2 về <em>stopped</em> và ngừng tính tiền máy; ở Azure thì <strong>không</strong>. Cả bài này xoay quanh việc không rơi vào bẫy đó, và các bẫy kề bên (đĩa còn lại, cổng 22 mở cho cả internet).</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho máy ảo</h3>
<p>Microsoft có bảng đối chiếu chính thức ở trang <em>aws-professional</em> (link ở cuối bài). Đây là phần liên quan tới bài này:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS (đã học)</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Máy ảo</td><td>EC2 instance</td><td>Virtual Machine</td><td>Một VM Azure luôn nằm trong một resource group và thường kéo theo NIC, đĩa, IP, NSG riêng (xem sơ đồ dưới)</td></tr>
<tr><td>Loại máy</td><td>instance type (m7g.large)</td><td>VM size (Standard_D2s_v5)</td><td>Tên có quy ước riêng; có hạn mức vCPU theo vùng và theo họ máy</td></tr>
<tr><td>Ảnh máy</td><td>AMI</td><td>image (alias như <code>Ubuntu2204</code>, hoặc ảnh trong Azure Compute Gallery)</td><td>CLI có "alias" ngắn cho ảnh phổ biến</td></tr>
<tr><td>Ổ đĩa</td><td>EBS volume</td><td>managed disk</td><td>Đĩa là tài nguyên riêng có tên, tag, snapshot riêng</td></tr>
<tr><td>Ổ cục bộ tạm</td><td>instance store</td><td>temporary disk (đĩa tạm)</td><td>Giống nhau ở cả hai bên: instance store của EC2 mất dữ liệu khi stop, terminate hoặc phần cứng lỗi; đĩa tạm Azure mất khi giải phóng, đổi cỡ hoặc di chuyển phần cứng. Đây không phải điểm khác biệt — coi cả hai là chỗ nháp</td></tr>
<tr><td>Vào máy</td><td>key pair gắn lúc tạo, user mặc định (ec2-user…)</td><td>khoá SSH công khai + tên người dùng bạn tự đặt (<code>--admin-username</code>)</td><td>Không có user mặc định áp sẵn; bạn chọn</td></tr>
<tr><td>Khởi tạo lần đầu</td><td>user data</td><td>custom data (thường là cloud-init) và user data</td><td>Custom data chạy một lần ở lần khởi động đầu</td></tr>
<tr><td>Tường lửa</td><td>security group</td><td>NSG — network security group (nhóm bảo mật mạng)</td><td>Xem <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>; <code>az vm create</code> có thể tự mở cổng 22 (xem bẫy bên dưới)</td></tr>
<tr><td>Dừng để khỏi tính tiền máy</td><td>Stop</td><td><strong>Deallocate</strong> (giải phóng)</td><td><strong>Khác lớn nhất.</strong> Stop ở Azure vẫn tính tiền máy</td></tr>
<tr><td>Quyền cho ứng dụng trên máy</td><td>instance profile</td><td>managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>)</td><td>Cùng ý: không để khoá trong máy</td></tr>
<tr><td>Giá rẻ, có thể bị thu hồi</td><td>Spot</td><td>Spot VM (<code>--priority Spot</code>)</td><td>Chính sách bị thu hồi chọn <code>Deallocate</code> hoặc <code>Delete</code></td></tr>
<tr><td>Nhiều máy tự co giãn</td><td>Auto Scaling group</td><td>VM Scale Sets (<a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">bài 4.2</a>)</td><td>Bài sau</td></tr>
</tbody>
</table>

<h3>Liên tưởng: thuê xe, tắt máy và trả xe</h3>
<p>Hình dung bạn thuê một chiếc xe ở hãng. <strong>Tắt máy đỗ trong bãi</strong>: xe vẫn là của bạn, không ai khác lấy được, nên hãng vẫn tính tiền thuê. Đó là trạng thái <em>Stopped</em> ở Azure (tắt từ trong hệ điều hành, hoặc <code>az vm stop</code>). <strong>Trả xe</strong> cho hãng: hãng ngừng tính tiền thuê, nhưng cái ví bạn để trong cốp (ổ đĩa) vẫn nằm ở kho và vẫn tính tiền kho, còn khi muốn thuê lại thì phải chờ hãng có xe trống. Đó là <em>Stopped (deallocated)</em>. Còn ngăn kéo tạm trên xe (ổ đĩa tạm) thì hãng dọn sạch khi bạn trả xe.</p>

<h3>Một VM không phải một tài nguyên, mà là một bó</h3>
<p>Khi bạn gõ <code>az vm create</code>, Azure tạo ra nhiều tài nguyên con trong resource group (nhóm tài nguyên, đơn vị vòng đời đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>). Hiểu bó này để biết cái gì còn tính tiền sau khi bạn "xoá VM".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">cái thùng chứa tất cả — xoá thùng là xoá hết bên dưới</span></div>
<div class="lz-layer"><span class="lz-k">Virtual machine</span><span class="lz-v">phần "tính toán": CPU + RAM theo VM size; có trạng thái nguồn (power state)</span></div>
<div class="lz-layer"><span class="lz-k">OS disk + data disk</span><span class="lz-v">managed disk — tài nguyên riêng, tính tiền theo dung lượng đã cấp, kể cả khi máy tắt</span></div>
<div class="lz-layer"><span class="lz-k">NIC + public IP</span><span class="lz-v">card mạng và địa chỉ công khai; IP kiểu Standard có thể tính tiền riêng</span></div>
<div class="lz-layer"><span class="lz-k">NSG + VNet/subnet</span><span class="lz-v">tường lửa và mạng; thường không tính tiền riêng (kiểm trang giá)</span></div>
</div>

<h3>Chạy thử từng bước 1 — để CLI tự nói điều Microsoft viết trong chính công cụ</h3>
<p>Bạn chưa cần tài khoản Azure cho bước này: <code>az … --help</code> chỉ đọc mô tả có sẵn trong công cụ. Chương trình dưới in mô tả của các lệnh dừng và vài tuỳ chọn quan trọng của <code>az vm create</code> (chạy thật với Azure CLI 2.93.0 trên máy soạn; không đăng nhập, không gọi mạng).</p>
<pre><code class="language-javascript">// Chạy THẬT: az &lt;lệnh&gt; --help (không đăng nhập, không chạm tài khoản). In đoạn mô tả đã nối dòng.
import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const gop = (lines) =&gt; lines.map((l) =&gt; l.trim()).join(' ').replace(/&#92;s+/g, ' ').replace(/- /g, '-').trim();
function mota(cmd) { // dòng mô tả lệnh: sau "az &lt;cmd&gt; :" tới dòng trống/Arguments
  const L = az(...cmd.split(' '), '--help').split('&#92;n');
  const i = L.findIndex((l) =&gt; l.startsWith(&#96;    az &#36;{cmd} :&#96;)); const out = [];
  for (let j = i; j &lt; L.length &amp;&amp; L[j].trim() !== '' &amp;&amp; !/^Arguments/.test(L[j]); j++) out.push(L[j].replace(&#96;az &#36;{cmd} :&#96;, ''));
  return gop(out);
}
function tuyChon(cmd, flag, maxChar = 330) {
  const L = az(...cmd.split(' '), '--help').split('&#92;n');
  const i = L.findIndex((l) =&gt; l.startsWith(&#96;    &#36;{flag} &#96;) || l.startsWith(&#96;    &#36;{flag}&#92;t&#96;));
  if (i &lt; 0) return &#96;(không thấy &#36;{flag})&#96;;
  const out = [L[i].replace(/^&#92;s+&#92;S+(&#92;s+-&#92;w)?&#92;s*(--&#92;S+&#92;s+)*&#92;s*:/, '')];
  for (let j = i + 1; /^ {20,}/.test(L[j]); j++) out.push(L[j]);
  const s = gop(out); return s.length &gt; maxChar ? s.slice(0, maxChar) + ' …' : s;
}
console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
for (const c of ['vm stop', 'vm deallocate', 'vm start', 'vm auto-shutdown']) console.log(&#96;$ az &#36;{c} --help&#92;n  &#36;{mota(c)}&#92;n&#96;);
console.log('$ az vm create --help');
for (const f of ['--authentication-type', '--custom-data', '--nsg-rule', '--public-ip-sku', '--os-disk-delete-option', '--eviction-policy'])
  console.log(&#96;  &#36;{f}: &#36;{tuyChon('vm create', f)}&#96;);
console.log('&#92;n$ az disk create --help');
console.log(&#96;  --sku: &#36;{tuyChon('disk create', '--sku')}&#96;);</code></pre>
<div class="out">azure-cli 2.93.0

$ az vm stop --help
  Power off (stop) a running VM. The VM will continue to be billed. To avoid this, you can deallocate the VM through "az vm deallocate".

$ az vm deallocate --help
  Deallocate a VM so that computing resources are no longer allocated (charges no longer apply). The status will change from 'Stopped' to 'Stopped (Deallocated)'. For an end-to-end tutorial, see https://learn.microsoft.com/azure/virtual-machines/linux/capture-image.

$ az vm start --help
  Start a stopped VM.

$ az vm auto-shutdown --help
  Manage auto-shutdown for VM.

$ az vm create --help
  --authentication-type: Type of authentication to use with the VM. Defaults to password for Windows and SSH public key for Linux. "all" enables both ssh and password authentication. Allowed values: all, password, ssh.
  --custom-data: Custom init script file or text (cloud-init, cloud-config, etc..).
  --nsg-rule: NSG rule to create when creating a new NSG. Defaults to open ports for allowing RDP on Windows and allowing SSH on Linux. NONE represents no NSG rule. Allowed values: NONE, RDP, SSH.
  --public-ip-sku: Public IP SKU. The public IP is supported to be created on edge zone only when it is 'Standard'. Allowed values: Basic, Standard. Default: Standard.
  --os-disk-delete-option: Specify the behavior of the managed disk when the VM gets deleted i.e whether the managed disk is deleted or detached. Allowed values: Delete, Detach.
  --eviction-policy: The eviction policy for the Spot priority virtual machine. Default eviction policy is Deallocate for a Spot priority virtual machine. Allowed values: Deallocate, Delete.

$ az disk create --help
  --sku: Underlying storage SKU. Allowed values: PremiumV2_LRS, Premium_LRS, Premium_ZRS, StandardSSD_LRS, StandardSSD_ZRS, Standard_LRS, UltraSSD_LRS. Default: Premium_LRS.</div>
<p>Hai dòng cần đọc kỹ: <code>az vm stop</code> ghi thẳng "The VM will continue to be billed" (máy vẫn bị tính tiền), còn <code>az vm deallocate</code> ghi "charges no longer apply" (hết tính tiền) và trạng thái đổi từ <em>Stopped</em> sang <em>Stopped (Deallocated)</em>. Hai dòng nữa: <code>--nsg-rule</code> mặc định mở cổng SSH cho Linux, và <code>--os-disk-delete-option</code> cho chọn xoá hay giữ đĩa khi xoá VM. Cả hai sẽ quay lại bên dưới.</p>

<h3>Phần A — Ba trạng thái và hoá đơn</h3>
<p>VM Azure có hai lớp trạng thái. <em>Provisioning state</em> (trạng thái triển khai) nói quá trình tạo thành công hay không. <em>Power state</em> (trạng thái nguồn) nói máy đang chạy hay không, và đây là lớp quyết định hoá đơn. Mã trạng thái bạn sẽ thấy trong <code>az vm get-instance-view</code> có dạng <code>PowerState/running</code>, <code>PowerState/stopped</code>, <code>PowerState/deallocated</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Running</span><span class="lz-t">Đang chạy</span><span class="lz-d">Tính tiền máy + đĩa. <code>PowerState/running</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stopped</span><span class="lz-t">Tắt nhưng còn giữ phần cứng</span><span class="lz-d">Vào bằng <code>shutdown</code> trong máy hoặc <code>az vm stop</code>. VẪN tính tiền máy. <code>PowerState/stopped</code>.</span></div>
<div class="lz-step"><span class="lz-k">Deallocated</span><span class="lz-t">Đã giải phóng</span><span class="lz-d">Chỉ vào bằng <code>az vm deallocate</code> (hoặc nút Stop trong portal). Hết tính tiền máy; đĩa vẫn tính. <code>PowerState/deallocated</code>.</span></div>
<div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">Bật lại</span><span class="lz-d">Từ Deallocated, Azure phải cấp lại phần cứng nên chậm hơn và có thể không còn chỗ trống cho cỡ máy đó.</span></div>
</div>
<p>Chương trình dưới là <strong>mô phỏng</strong> (không phải Azure thật): nó đọc <code>lich-tuan.json</code> và đếm "giờ tính tiền máy" của một VM trong 168 giờ, theo quy tắc ở trang tài liệu <em>States and billing status of Azure Virtual Machines</em>. Nó bỏ qua đơn giá (đổi theo vùng, cỡ, thời điểm), IP công khai, snapshot và Spot. Ba kịch bản: để chạy cả tuần; tắt 18 giờ bằng <code>shutdown</code> rồi bật 8 giờ sáng các ngày thường; và giải phóng thay vì tắt. Để chạy lại, lưu hai khối dưới đây thành <code>lich-tuan.json</code> và <code>02-tinh-tien-theo-trang-thai.mjs</code> trong cùng một thư mục rồi <code>node 02-tinh-tien-theo-trang-thai.mjs</code> (cần Node 22+).</p>
<pre><code class="language-json">{
  "ghi_chu": "Một tuần 168 giờ, giờ 0 = thứ Hai 00:00. Ba cách 'tắt máy' sau 18:00 các ngày thứ Hai-thứ Sáu và bật lại 08:00 ngày kế tiếp (thứ Hai-thứ Sáu).",
  "kich_ban": [
    { "ten": "A. Để chạy cả tuần", "su_kien": [] },
    { "ten": "B. Tắt trong hệ điều hành (sudo shutdown -h now) hoặc az vm stop", "dung_bang": "os-shutdown" },
    { "ten": "C. Giải phóng (az vm deallocate)", "dung_bang": "deallocate" }
  ],
  "gio_tat": 18,
  "gio_bat": 8,
  "ngay_lam_viec": [0, 1, 2, 3, 4]
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "States and billing status of Azure Virtual Machines"
// (learn.microsoft.com/azure/virtual-machines/states-billing): máy ở Running hoặc Stopped (còn cấp phát) thì TÍNH tiền tính toán;
// chỉ Stopped (deallocated) mới ngừng tính tiền tính toán. Đĩa managed luôn tính theo dung lượng đã cấp, dù máy ở trạng thái nào.
// BỎ QUA: giá tiền (đổi theo vùng/cỡ/thời điểm — xem trang giá chính thức), IP công khai, snapshot, Spot, lỗi cấp phát lại.
import { readFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./lich-tuan.json', import.meta.url), 'utf8'));

const TRANG_THAI = {
  running: { powerState: 'PowerState/running', tinhTienMay: true },
  stopped: { powerState: 'PowerState/stopped', tinhTienMay: true },       // "Stopped" — vẫn giữ phần cứng
  deallocated: { powerState: 'PowerState/deallocated', tinhTienMay: false }, // "Stopped (deallocated)"
};
// Hành động -&gt; trạng thái đến
const HANH_DONG = { start: 'running', 'os-shutdown': 'stopped', 'az-stop': 'stopped', deallocate: 'deallocated' };

function chayTuan(kichBan) {
  // Máy B/C đã ở trạng thái 'tắt' từ tối thứ Sáu tuần trước; máy A luôn chạy.
  let tt = kichBan.dung_bang ? HANH_DONG[kichBan.dung_bang] : 'running'; let gioMay = 0, gioDia = 0; const chuyen = [];
  for (let gio = 0; gio &lt; 168; gio++) {
    const ngay = Math.floor(gio / 24), hh = gio % 24;
    const lamViec = cfg.ngay_lam_viec.includes(ngay);
    if (kichBan.dung_bang) {
      if (lamViec &amp;&amp; hh === cfg.gio_tat &amp;&amp; tt === 'running') { tt = HANH_DONG[kichBan.dung_bang]; chuyen.push(&#96;gio &#36;{gio}: &#36;{kichBan.dung_bang} -&gt; &#36;{TRANG_THAI[tt].powerState}&#96;); }
      if (lamViec &amp;&amp; hh === cfg.gio_bat &amp;&amp; tt !== 'running') { tt = HANH_DONG.start; chuyen.push(&#96;gio &#36;{gio}: start -&gt; &#36;{TRANG_THAI[tt].powerState}&#96;); }
    }
    if (TRANG_THAI[tt].tinhTienMay) gioMay++;
    gioDia++;
  }
  return { gioMay, gioDia, chuyen };
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "States and billing status of Azure Virtual Machines"');
console.log('Quy ước: giờ tính tiền máy + giờ tính tiền đĩa trong 168 giờ (một tuần). Không có đơn giá nào ở đây.&#92;n');
const kq = [];
for (const kb of cfg.kich_ban) {
  const r = chayTuan(kb); kq.push({ ten: kb.ten, ...r });
  console.log(&#96;&#36;{kb.ten}&#96;);
  console.log(&#96;  giờ tính tiền máy: &#36;{r.gioMay}   giờ tính tiền đĩa: &#36;{r.gioDia}   số lần chuyển trạng thái: &#36;{r.chuyen.length}&#96;);
  if (r.chuyen.length) console.log(&#96;  ví dụ: &#36;{r.chuyen.slice(0, 2).join(' | ')}&#96;);
}
const a = kq[0].gioMay, b = kq[1].gioMay, c = kq[2].gioMay;
console.log(&#96;&#92;nB so với A: &#36;{b} / &#36;{a} giờ máy — tắt trong hệ điều hành KHÔNG làm hoá đơn tính toán giảm.&#96;);
console.log(&#96;C so với A: &#36;{c} / &#36;{a} giờ máy (tính lại: 5 ngày x 10 giờ = &#36;{5 * (cfg.gio_tat - cfg.gio_bat)}).&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "States and billing status of Azure Virtual Machines"
Quy ước: giờ tính tiền máy + giờ tính tiền đĩa trong 168 giờ (một tuần). Không có đơn giá nào ở đây.

A. Để chạy cả tuần
  giờ tính tiền máy: 168   giờ tính tiền đĩa: 168   số lần chuyển trạng thái: 0
B. Tắt trong hệ điều hành (sudo shutdown -h now) hoặc az vm stop
  giờ tính tiền máy: 168   giờ tính tiền đĩa: 168   số lần chuyển trạng thái: 10
  ví dụ: gio 8: start -&gt; PowerState/running | gio 18: os-shutdown -&gt; PowerState/stopped
C. Giải phóng (az vm deallocate)
  giờ tính tiền máy: 50   giờ tính tiền đĩa: 168   số lần chuyển trạng thái: 10
  ví dụ: gio 8: start -&gt; PowerState/running | gio 18: deallocate -&gt; PowerState/deallocated

B so với A: 168 / 168 giờ máy — tắt trong hệ điều hành KHÔNG làm hoá đơn tính toán giảm.
C so với A: 50 / 168 giờ máy (tính lại: 5 ngày x 10 giờ = 50).</div>
<p>Kịch bản B tắt máy mỗi tối cẩn thận mà vẫn tốn đủ 168 giờ máy, bằng đúng kịch bản A để nguyên. Kịch bản C còn 50 giờ (5 ngày × 10 giờ, bạn tự tính lại được). Đĩa tính đủ 168 giờ ở cả ba, vì đĩa không biết máy đang bật hay tắt.</p>
<p>Giải phóng cũng có giá: (1) <strong>ổ đĩa tạm</strong> (temporary disk, ổ cục bộ trên máy chủ vật lý; chỉ một số cỡ máy có, và theo quy ước đặt tên mới thì chữ <code>d</code> trong tên báo hiệu điều đó) mất dữ liệu; (2) <strong>địa chỉ IP động</strong> kiểu cũ có thể đổi, còn IP Standard là tĩnh (mặc định của <code>az vm create</code> theo help ở trên là Standard, nhưng hãy kiểm lại bằng <code>az network public-ip show</code>); (3) khi <code>start</code> lại, Azure phải tìm phần cứng trống cho đúng cỡ máy, nên đôi khi gặp lỗi không đủ chỗ ở vùng đó, lúc ấy thử cỡ khác hoặc vùng khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em đã tắt máy rồi mà".</strong> Tắt từ trong hệ điều hành (<code>shutdown</code>, <code>poweroff</code>) hoặc <code>az vm stop</code> đưa VM về <em>Stopped</em>, vẫn tính tiền máy. Muốn ngừng tính, dùng <code>az vm deallocate</code>, rồi KIỂM bằng <code>az vm get-instance-view</code>: phải thấy <code>PowerState/deallocated</code>, không phải <code>PowerState/stopped</code>. Với VM dev/lab, đặt luôn <code>az vm auto-shutdown --time 1800</code> (giờ UTC, định dạng hhmm) làm lưới an toàn, rồi vẫn kiểm trạng thái sau lần chạy đầu tiên.</p></div>

<h3>Phần B — Cỡ máy (VM size): đọc tên, chọn họ</h3>
<p>Tên cỡ máy có quy ước. <code>Standard_D2s_v5</code> đọc là: họ <strong>D</strong> (đa dụng), <strong>2</strong> vCPU, chữ <strong>s</strong> (hỗ trợ đĩa Premium SSD), thế hệ <strong>v5</strong>. Chữ nhỏ sau số vCPU là tính năng: <code>a</code> CPU AMD, <code>d</code> có ổ tạm cục bộ, <code>p</code> CPU ARM… Chương trình dưới là phép phân tích chuỗi thật (không gọi Azure) theo trang quy ước đặt tên; bảng "gần với EC2" chỉ là gợi ý về mục đích dùng, không phải cùng cấu hình.</p>
<pre><code class="language-javascript">// Phân tích chuỗi (thật, không mô phỏng dịch vụ): đọc tên cỡ máy Azure theo quy ước đặt tên trên
// learn.microsoft.com/azure/virtual-machines/vm-naming-conventions. Chỉ giải mã phần chắc chắn; phần không biết in "?".
// Bảng EC2 là đối chiếu GẦN ĐÚNG về mục đích dùng, không phải tương đương cấu hình.
const HO = { A: 'cơ bản (A)', B: 'bùng nổ — CPU nền thấp, dùng "tín dụng" khi cần (B)', D: 'đa dụng (D)', E: 'tối ưu bộ nhớ (E)', F: 'tối ưu CPU (F)', L: 'tối ưu lưu trữ (L)', N: 'GPU (N)', M: 'bộ nhớ rất lớn (M)', H: 'tính toán hiệu năng cao (H)' };
const EC2 = { B: 't (bùng nổ)', D: 'm (đa dụng)', E: 'r (nhiều RAM)', F: 'c (nhiều CPU)', L: 'i / d (ổ cục bộ)', N: 'g / p (GPU)' };
const TINH_NANG = { a: 'CPU AMD', b: 'hiệu năng đĩa khối cao', d: 'có ổ tạm cục bộ', i: 'cô lập', l: 'ít RAM', p: 'CPU ARM', s: 'hỗ trợ đĩa Premium SSD', t: 'RAM rất nhỏ' };
function doc(ten) {
  const m = ten.match(/^Standard_([A-Z]+)(&#92;d+)([a-z]*)(?:_(v&#92;d+))?$/);
  if (!m) return &#96;&#36;{ten}: (tên không theo mẫu đơn giản — đọc trang quy ước đặt tên)&#96;;
  const [, ho, vcpu, tn, ver] = m;
  const tnText = [...tn].map((c) =&gt; TINH_NANG[c] ?? &#96;?&#36;{c}&#96;).join(', ') || 'không có chữ tính năng';
  return &#96;&#36;{ten.padEnd(20)} họ &#36;{HO[ho[0]] ?? '?'} | &#36;{vcpu} vCPU | &#36;{tnText} | thế hệ &#36;{ver ?? '(tên không ghi số thế hệ)'} | gần với EC2 họ &#36;{EC2[ho[0]] ?? '?'}&#96;;
}
for (const t of ['Standard_B2s', 'Standard_D2s_v5', 'Standard_D4as_v5', 'Standard_D2pds_v5', 'Standard_E4ds_v5', 'Standard_F2s_v2']) console.log(doc(t));</code></pre>
<div class="out">Standard_B2s         họ bùng nổ — CPU nền thấp, dùng "tín dụng" khi cần (B) | 2 vCPU | hỗ trợ đĩa Premium SSD | thế hệ (tên không ghi số thế hệ) | gần với EC2 họ t (bùng nổ)
Standard_D2s_v5      họ đa dụng (D) | 2 vCPU | hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ m (đa dụng)
Standard_D4as_v5     họ đa dụng (D) | 4 vCPU | CPU AMD, hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ m (đa dụng)
Standard_D2pds_v5    họ đa dụng (D) | 2 vCPU | CPU ARM, có ổ tạm cục bộ, hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ m (đa dụng)
Standard_E4ds_v5     họ tối ưu bộ nhớ (E) | 4 vCPU | có ổ tạm cục bộ, hỗ trợ đĩa Premium SSD | thế hệ v5 | gần với EC2 họ r (nhiều RAM)
Standard_F2s_v2      họ tối ưu CPU (F) | 2 vCPU | hỗ trợ đĩa Premium SSD | thế hệ v2 | gần với EC2 họ c (nhiều CPU)</div>
<p>Họ <strong>B</strong> (burstable — "bùng nổ") là họ gần với <code>t</code> của AWS: CPU nền thấp, tích "tín dụng" lúc rảnh để chạy nhanh lúc cần; hợp máy lab/dev, không hợp máy bận liên tục. Tên chính xác, số vCPU/RAM và giá thay đổi theo vùng và thời gian: đừng học thuộc, hãy hỏi chính subscription của bạn:</p>
<pre><code class="language-bash">az vm list-skus --location southeastasia --size Standard_B --output table
az vm list-usage --location southeastasia --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> lệnh đầu in bảng các cỡ bắt đầu bằng <code>Standard_B</code> kèm vùng và cột hạn chế (restriction) nếu subscription của bạn không được dùng cỡ đó; lệnh sau in mức đã dùng so với hạn mức vCPU theo vùng và theo họ máy. <strong>Đạt khi:</strong> bạn chọn được một cỡ không bị hạn chế còn đủ hạn mức. (Ghi chú: <code>az vm list-sizes</code> đã bị đánh dấu ngừng dùng trong chính help của CLI 2.93.0 — dùng <code>list-skus</code>.) Đổi cỡ máy đang có: <code>az vm resize</code>; có thể làm máy khởi động lại.</p></div>

<h3>Phần C — Đĩa managed: ba loại đĩa và một cái bẫy hoá đơn</h3>
<p>Máy Linux thường có tới ba loại đĩa. Khác với EBS gắn rời, ở Azure đĩa OS cũng là managed disk, tức một tài nguyên có tên, tag và snapshot riêng.</p>
<table>
<thead><tr><th>Đĩa</th><th>Là gì</th><th>Dữ liệu còn khi giải phóng?</th></tr></thead>
<tbody>
<tr><td>OS disk (đĩa hệ điều hành)</td><td>managed disk chứa hệ điều hành</td><td>Còn</td></tr>
<tr><td>Data disk (đĩa dữ liệu)</td><td>managed disk bạn gắn thêm cho dữ liệu (PostgreSQL, tệp upload…)</td><td>Còn</td></tr>
<tr><td>Temporary disk (đĩa tạm)</td><td>ổ cục bộ trên máy chủ vật lý, chỉ một số cỡ máy có; dùng cho swap/cache</td><td><strong>Mất</strong> khi giải phóng, đổi cỡ, di chuyển phần cứng</td></tr>
</tbody>
</table>
<p>Kiểu lưu trữ (SKU) của đĩa chọn bằng <code>--sku</code> (khi tạo đĩa) hoặc <code>--storage-sku</code> (khi tạo VM). Giá trị cho phép lấy từ help thật ở trên: <code>Standard_LRS</code> (HDD), <code>StandardSSD_LRS</code>, <code>Premium_LRS</code> (SSD premium, mặc định của <code>az disk create</code>), <code>PremiumV2_LRS</code>, <code>UltraSSD_LRS</code>, và hai biến thể <code>_ZRS</code> (sao chép đồng bộ qua các availability zone — bài 4.2). Hiệu năng và giá từng loại ở trang đĩa chính thức; ở lab này dùng <code>StandardSSD_LRS</code> cho rẻ.</p>
<p>Còn một lựa chọn cho máy "không giữ dữ liệu": <code>--ephemeral-os-disk</code> đặt đĩa OS ngay trên máy chủ, reimage nhanh hơn, nhưng đĩa mất khi máy bị giải phóng — hợp node không giữ trạng thái (VMSS, bài 4.2), không hợp máy PostgreSQL.</p>
<p>Snapshot (ảnh chụp đĩa tại một thời điểm) là cách sao lưu cơ bản: <code>az snapshot create --source disk-data</code>, và phục hồi bằng cách tạo đĩa MỚI từ snapshot (<code>az disk create --source snap-data</code>) rồi gắn nó vào máy. Snapshot chưa phải kế hoạch sao lưu: Azure có dịch vụ Azure Backup để hẹn giờ và giữ nhiều bản, và quan trọng hơn, một bản sao lưu chưa từng diễn tập phục hồi thì chưa phải sao lưu. GitLab.com ngày 31/01/2017 là ví dụ đau: xoá nhầm dữ liệu trên máy CSDL chính, và theo <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem chính thức</a>, bản snapshot dùng được là bản một kỹ sư tạo tay khoảng 6 giờ trước, vì nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng; dữ liệu trong khoảng 17:20–00:00 UTC bị mất vĩnh viễn.</p>
<p>Chương trình dưới là <strong>mô phỏng</strong> (không phải Azure thật) cho bẫy hoá đơn thứ hai: sau <code>az vm delete</code>, tài nguyên nào còn lại? Quy tắc lấy từ help ở trên (<code>--os-disk-delete-option</code>, <code>--nic-delete-option</code>, <code>--data-disk-delete-option</code> nhận <code>Delete</code> hoặc <code>Detach</code>) và từ mô tả thuộc tính <code>deleteOption</code> của API: không đặt gì thì tương ứng <code>Detach</code>, tức giữ lại. Mô phỏng bỏ qua đĩa ephemeral, khoá (lock) và phí; tên tài nguyên chỉ là mẫu dễ đọc, thật thì xem bằng <code>az resource list</code>.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật) — quy tắc theo mô tả thuộc tính deleteOption của API Microsoft.Compute/virtualMachines
// và theo &#96;az vm create --help&#96; (os-disk-delete-option / nic-delete-option / data-disk-delete-option: Delete hoặc Detach).
// Quy tắc dùng: không đặt gì =&gt; Detach (đĩa/NIC/IP còn lại sau khi xoá VM); đặt Delete =&gt; xoá cùng VM.
// BỎ QUA: đĩa tạm, ephemeral OS disk (mặc định Delete), khoá (lock), thứ tự xoá, phí. Tên là MẪU để dễ đọc — thật thì xem &#96;az resource list&#96;.
const taoRa = [ // &#96;az vm create&#96; tạo các tài nguyên này trong resource group
  { loai: 'VM', ten: 'vm-app', xoaCungVM: () =&gt; true },
  { loai: 'Đĩa OS', ten: 'vm-app_OsDisk', theo: 'os' },
  { loai: 'Đĩa dữ liệu', ten: 'disk-data', theo: 'data' },
  { loai: 'NIC', ten: 'vm-appVMNic', theo: 'nic' },
  { loai: 'IP công khai', ten: 'vm-appPublicIP', theo: 'ip' },
  { loai: 'NSG', ten: 'vm-appNSG', theo: null },
  { loai: 'VNet', ten: 'vm-appVNET', theo: null },
];
const GIA_TIEN = { 'Đĩa OS': 'tính tiền theo dung lượng đã cấp', 'Đĩa dữ liệu': 'tính tiền theo dung lượng đã cấp', 'IP công khai': 'IP Standard có thể tính tiền', NIC: 'thường không tính riêng', NSG: 'thường không tính riêng', VNet: 'thường không tính riêng' };
function xoaVM(tuyChon) {
  return taoRa.filter((r) =&gt; r.loai !== 'VM' &amp;&amp; !(r.theo &amp;&amp; (tuyChon[r.theo] ?? 'Detach') === 'Delete'));
}
const kichBan = [
  ['Mặc định (không đặt delete-option)', {}],
  ['Đặt Delete cho đĩa OS, đĩa dữ liệu, NIC, IP', { os: 'Delete', data: 'Delete', nic: 'Delete', ip: 'Delete' }],
];
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc deleteOption: không đặt = Detach; đặt Delete = xoá cùng VM');
for (const [ten, opt] of kichBan) {
  const con = xoaVM(opt);
  console.log(&#96;&#92;n&#36;{ten}: sau "az vm delete" còn &#36;{con.length} tài nguyên&#96;);
  for (const r of con) console.log(&#96;  - &#36;{r.loai.padEnd(12)} &#36;{r.ten.padEnd(16)} &#36;{GIA_TIEN[r.loai]}&#96;);
}
console.log('&#92;nXoá cả resource group thì mọi thứ trên biến mất: az group delete --name rg-labflow-vm41 --yes --no-wait');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc deleteOption: không đặt = Detach; đặt Delete = xoá cùng VM

Mặc định (không đặt delete-option): sau "az vm delete" còn 6 tài nguyên
  - Đĩa OS       vm-app_OsDisk    tính tiền theo dung lượng đã cấp
  - Đĩa dữ liệu  disk-data        tính tiền theo dung lượng đã cấp
  - NIC          vm-appVMNic      thường không tính riêng
  - IP công khai vm-appPublicIP   IP Standard có thể tính tiền
  - NSG          vm-appNSG        thường không tính riêng
  - VNet         vm-appVNET       thường không tính riêng

Đặt Delete cho đĩa OS, đĩa dữ liệu, NIC, IP: sau "az vm delete" còn 2 tài nguyên
  - NSG          vm-appNSG        thường không tính riêng
  - VNet         vm-appVNET       thường không tính riêng

Xoá cả resource group thì mọi thứ trên biến mất: az group delete --name rg-labflow-vm41 --yes --no-wait</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá VM mà quên đĩa và IP.</strong> Xoá riêng VM thường để lại đĩa, NIC, public IP: đĩa vẫn tính tiền theo dung lượng đã cấp, IP Standard cũng có thể tính. Thói quen đúng: mọi lab nằm trong <strong>một resource group riêng</strong> và dọn bằng <code>az group delete</code> (xoá cả thùng). Ở công ty, đặt tag <code>owner</code>/<code>env</code>/<code>cost</code> cho cả đĩa, để lọc ra "đĩa không gắn máy nào" trong Cost Management (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>).</p></div>

<h3>Phần D — Khoá SSH và tắt đăng nhập bằng mật khẩu</h3>
<p>Quy trình vào VM Linux ở Azure: bạn tự đặt tên người dùng (<code>--admin-username</code>), đưa khoá <strong>công khai</strong> lúc tạo máy, Azure đặt nó vào <code>~/.ssh/authorized_keys</code> của người đó. Với Linux, help ở trên cho biết kiểu xác thực mặc định đã là khoá SSH (<code>--authentication-type ssh</code>); giá trị <code>all</code> mới bật cả mật khẩu. Khoá riêng không bao giờ rời máy bạn. Chi tiết SSH nền tảng (file config, agent, đường hầm) đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3 — SSH</a>; ở đây chỉ phần riêng của Azure và phần "tắt mật khẩu".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Máy bạn</span><span class="lz-d"><code>ssh-keygen -t ed25519</code> tạo cặp khoá; khoá riêng ở lại, có passphrase.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">az vm create</span><span class="lz-d"><code>--ssh-key-values labflow_azure.pub</code> gửi nửa công khai; Azure ghi vào authorized_keys.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">NSG</span><span class="lz-d">Tường lửa chỉ cho địa chỉ IP của bạn vào cổng 22 (hoặc không mở, dùng Bastion — <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">bài 3.4</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">sshd</span><span class="lz-d"><code>PasswordAuthentication no</code> trong cấu hình máy: có mật khẩu đúng cũng bị từ chối.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>az vm create</code> mặc định mở cổng SSH.</strong> Help thật ở trên: <code>--nsg-rule</code> "Defaults to open ports for allowing … SSH on Linux". Nghĩa là nếu bạn để nguyên, NSG mới sinh ra có luật cho phép vào cổng 22. Một địa chỉ công khai có cổng 22 mở sẽ nhanh chóng nhận các lần thử đăng nhập tự động từ internet. Dùng <code>--nsg-rule NONE</code> rồi tự thêm luật cho đúng IP của bạn, như lab bên dưới. Muốn xem những lần thử đó trông thế nào: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-3-auth-log">Log 8.3 — Đọc auth.log</a>.</p></div>
<p>Tắt mật khẩu nghe đơn giản nhưng có một cái bẫy thứ tự đọc cấu hình. Trên Ubuntu, <code>sshd_config</code> có dòng <code>Include /etc/ssh/sshd_config.d/*.conf</code>, và với mỗi từ khoá, sshd lấy <strong>giá trị đọc được đầu tiên</strong>; các tệp con được đọc theo thứ tự chữ cái. Ảnh Ubuntu có thể có sẵn tệp <code>50-cloud-init.conf</code> đặt <code>PasswordAuthentication yes</code> khi mật khẩu được bật. Nếu bạn thêm tệp tên <code>99-…</code>, nó bị thua. Chương trình dưới chạy THẬT <code>ssh-keygen</code> và <code>sshd -T</code> (chế độ chỉ in cấu hình hiệu lực, không mở cổng, không nhận kết nối) trên cây cấu hình dựng trong thư mục tạm của máy soạn (macOS, OpenSSH 10.5p1 — luật "đầu tiên thắng" của sshd giống nhau ở mọi hệ).</p>
<pre><code class="language-javascript">// Chạy THẬT trên máy soạn: ssh-keygen và &#96;sshd -T&#96; (chế độ in cấu hình hiệu lực, KHÔNG mở cổng, KHÔNG nhận kết nối).
// Dựng một cây cấu hình giống Ubuntu: sshd_config có dòng Include trỏ vào sshd_config.d/*.conf.
// Mục đích: thấy tận mắt quy tắc của sshd — với mỗi từ khoá, giá trị ĐẦU TIÊN đọc được là giá trị thắng.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
const dir = &#96;&#36;{process.cwd()}/tmp/sshd-bai41/&#96;; // thư mục tạm NẰM TRONG thư mục bạn đang đứng, xoá cuối chương trình
rmSync(dir, { recursive: true, force: true }); mkdirSync(&#96;&#36;{dir}sshd_config.d&#96;, { recursive: true });
const run = (cmd, args) =&gt; execFileSync(cmd, args, { encoding: 'utf8' });
run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'labflow-azure', '-f', &#96;&#36;{dir}labflow_azure&#96;]);
console.log('$ ssh-keygen -lf labflow_azure.pub');
console.log(run('ssh-keygen', ['-lf', &#96;&#36;{dir}labflow_azure.pub&#96;]).replace(dir, '').trim().replace(/^(&#92;d+ SHA256:)&#92;S+/, '$1…(đã cắt)'));
console.log('khoá công khai bắt đầu bằng:', readFileSync(&#96;&#36;{dir}labflow_azure.pub&#96;, 'utf8').split(' ')[0], '| khoá riêng bắt đầu bằng:', readFileSync(&#96;&#36;{dir}labflow_azure&#96;, 'utf8').split('&#92;n')[0]);

run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', &#96;&#36;{dir}host_key&#96;]);
writeFileSync(&#96;&#36;{dir}sshd_config&#96;, &#96;HostKey &#36;{dir}host_key&#92;nInclude &#36;{dir}sshd_config.d/*.conf&#92;n&#96;);
const hieuLuc = () =&gt; {
  const o = run('/usr/sbin/sshd', ['-T', '-f', &#96;&#36;{dir}sshd_config&#96;]).split('&#92;n');
  return ['passwordauthentication', 'permitrootlogin', 'maxauthtries', 'pubkeyauthentication'].map((k) =&gt; o.find((l) =&gt; l.toLowerCase().startsWith(k + ' '))).join(' | ');
};
console.log('&#92;n[1] chỉ có mặc định của sshd:');
console.log('   ', hieuLuc());
writeFileSync(&#96;&#36;{dir}sshd_config.d/50-cloud-init.conf&#96;, 'PasswordAuthentication yes&#92;n');
console.log('[2] thêm 50-cloud-init.conf (PasswordAuthentication yes) — giống ảnh Ubuntu khi mật khẩu được bật:');
console.log('   ', hieuLuc());
writeFileSync(&#96;&#36;{dir}sshd_config.d/10-labflow.conf&#96;, 'PasswordAuthentication no&#92;nPermitRootLogin no&#92;nMaxAuthTries 3&#92;n');
console.log('[3] thêm 10-labflow.conf (đọc TRƯỚC vì tên đứng trước theo thứ tự chữ cái):');
console.log('   ', hieuLuc());
rmSync(&#96;&#36;{dir}sshd_config.d/10-labflow.conf&#96;);
writeFileSync(&#96;&#36;{dir}sshd_config.d/99-labflow.conf&#96;, 'PasswordAuthentication no&#92;n');
console.log('[4] sai: đặt tên 99-labflow.conf (đọc SAU 50-… nên thua):');
console.log('   ', hieuLuc());
rmSync(dir, { recursive: true, force: true });</code></pre>
<div class="out">$ ssh-keygen -lf labflow_azure.pub
256 SHA256:…(đã cắt) labflow-azure (ED25519)
khoá công khai bắt đầu bằng: ssh-ed25519 | khoá riêng bắt đầu bằng: -----BEGIN OPENSSH PRIVATE KEY-----

[1] chỉ có mặc định của sshd:
    PasswordAuthentication yes | PermitRootLogin prohibit-password | MaxAuthTries 6 | PubkeyAuthentication yes
[2] thêm 50-cloud-init.conf (PasswordAuthentication yes) — giống ảnh Ubuntu khi mật khẩu được bật:
    PasswordAuthentication yes | PermitRootLogin prohibit-password | MaxAuthTries 6 | PubkeyAuthentication yes
[3] thêm 10-labflow.conf (đọc TRƯỚC vì tên đứng trước theo thứ tự chữ cái):
    PasswordAuthentication no | PermitRootLogin no | MaxAuthTries 3 | PubkeyAuthentication yes
[4] sai: đặt tên 99-labflow.conf (đọc SAU 50-… nên thua):
    PasswordAuthentication yes | PermitRootLogin prohibit-password | MaxAuthTries 6 | PubkeyAuthentication yes</div>
<p>Ở bước [4], tệp <code>99-labflow.conf</code> đặt <code>no</code> nhưng cấu hình hiệu lực vẫn là <code>yes</code>. Vì thế cloud-init của bài đặt tệp tên <code>10-labflow.conf</code>. Cách kiểm trên VM thật luôn là <code>sudo sshd -T | grep -i passwordauthentication</code>, không phải đọc tệp rồi đoán.</p>
<p>Hai lối khác, kể tên để bạn gặp ở công ty không bỡ ngỡ: (1) đăng nhập SSH bằng tài khoản Microsoft Entra ID (cần extension trên VM và gán role dạng "Virtual Machine Administrator/User Login" — kiểm tên role chính xác ở trang "Sign in to a Linux VM with Microsoft Entra ID"); (2) quên khoá hoặc đã khoá mình ngoài cửa: <code>az vm user update</code> dùng extension VMAccessForLinux (ghi trong help) để đặt lại khoá SSH, <code>az vm run-command invoke</code> chạy script qua agent mà không cần SSH.</p>
<div class="callout warn"><p>Về kiểu khoá: lab dùng <code>ed25519</code> vì ngắn và hiện đại. Nếu công cụ hoặc ảnh cũ nào đó từ chối, thay bằng <code>ssh-keygen -t rsa -b 4096</code> — kiểm trang "Create and use an SSH key pair for Linux VMs in Azure" để biết định dạng đang được hỗ trợ.</p></div>

<h3>Phần E — cloud-init: máy tự cấu hình ở lần khởi động đầu</h3>
<p>cloud-init là công cụ chuẩn trong ảnh Linux cho cloud (Ubuntu có sẵn) để làm việc ở lần khởi động đầu: tạo người dùng, cài gói, ghi tệp, chạy lệnh. Azure đưa nội dung cho nó qua <strong>custom data</strong> (dữ liệu tuỳ chỉnh): <code>az vm create --custom-data cloud-init.yaml</code>; help ghi "Custom init script file or text (cloud-init, cloud-config, etc..)". Nếu bạn đã học user data của AWS ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-2-user-data">bài 4.2</a>: cùng ý, nhưng ở đây tệp bắt đầu bằng dòng <code>#cloud-config</code> và mô tả <em>kết quả mong muốn</em> (YAML) thay vì một kịch bản bash. Một tệp cho LabFlow:</p>
<pre><code class="language-yaml">#cloud-config
# LabFlow VM: chạy MỘT LẦN ở lần khởi động đầu tiên của máy
package_update: true
packages:
  - nginx
  - unattended-upgrades
users:
  - default
  - name: deploy
    shell: /bin/bash
    lock_passwd: true
    ssh_authorized_keys:
      - ssh-ed25519 AAAA-REPLACE-WITH-YOUR-labflow_azure.pub labflow-azure
write_files:
  - path: /etc/ssh/sshd_config.d/10-labflow.conf
    permissions: '0644'
    content: |
      PasswordAuthentication no
      PermitRootLogin no
      MaxAuthTries 3
runcmd:
  - systemctl reload ssh
  - echo "labflow vm ok" &gt; /var/www/html/index.html
  - systemctl enable --now nginx</code></pre>
<p>Chương trình dưới làm hai việc. Phần 1 chạy thật: js-yaml đọc tệp, kiểm dòng đầu, rồi gitleaks 8.30.1 quét bí mật (và quét thêm một tệp xấu có token giả được GHÉP chuỗi lúc chạy, nên trong bài chỉ thấy dạng đã che). Phần 2 là <strong>mô phỏng</strong> (không phải cloud-init thật): xếp các khoá vào module/giai đoạn theo cấu hình mặc định của Ubuntu; bạn tự đối chiếu bằng cách mở <code>/etc/cloud/cloud.cfg</code> trên VM. Nó bỏ qua trộn nhiều nguồn, chế độ per-boot và lỗi module.</p>
<pre><code class="language-javascript">// Phần 1 (THẬT): js-yaml đọc cloud-init.yaml + kiểm dòng đầu "#cloud-config" + quét bí mật bằng gitleaks 8.30.1.
// Phần 2 (MÔ PHỎNG, không phải cloud-init thật): đặt từng khoá vào module/giai đoạn theo cấu hình MẶC ĐỊNH của Ubuntu
// (/etc/cloud/cloud.cfg — kiểm tệp đó trên máy bạn). BỎ QUA: merge nhiều nguồn, per-boot/per-once, lỗi mô-đun.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
const file = new URL('./cloud-init.yaml', import.meta.url);
const text = readFileSync(file, 'utf8');
console.log('— Phần 1 (thật): đọc và kiểm cloud-init.yaml —');
console.log('dòng đầu:', JSON.stringify(text.split('&#92;n')[0]), text.startsWith('#cloud-config') ? '(đúng)' : '(SAI: thiếu #cloud-config)');
const doc = yaml.load(text);
console.log('khoá cấp cao:', Object.keys(doc).join(', '));
console.log('số gói cần cài:', doc.packages.length, '| số lệnh runcmd:', doc.runcmd.length, '| người dùng:', doc.users.map((u) =&gt; (typeof u === 'string' ? u : u.name)).join(', '));

const TRUOC_SAU = { users: ['users-groups', 'init'], write_files: ['write-files', 'init'], package_update: ['package-update-upgrade-install', 'final'], packages: ['package-update-upgrade-install', 'final'], runcmd: ['scripts-user (thi hành runcmd)', 'final'] };
const thuTu = { init: 1, final: 2 };
console.log('&#92;n— Phần 2 (MÔ PHỎNG): thứ tự chạy các khoá, theo cloud.cfg mặc định của Ubuntu —');
Object.keys(doc).map((k) =&gt; ({ k, m: TRUOC_SAU[k] })).sort((a, b) =&gt; thuTu[a.m[1]] - thuTu[b.m[1]])
  .forEach((x, i) =&gt; console.log(&#96;&#36;{i + 1}. [&#36;{x.m[1]}] &#36;{x.k.padEnd(15)} -&gt; &#36;{x.m[0]}&#96;));

// Quét bí mật: custom data đọc được từ bên trong máy, nên không được chứa bí mật.
const tmp = &#96;&#36;{process.cwd()}/tmp/gl-cloudinit/&#96;; // thư mục tạm trong thư mục đang đứng, xoá cuối chương trình
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const gl = (dir) =&gt; spawnSync('gitleaks', ['dir', dir, '--no-banner', '--redact', '--log-level', 'error', '--report-format', 'json', '--report-path', '-'], { encoding: 'utf8' });
writeFileSync(&#96;&#36;{tmp}/cloud-init.yaml&#96;, text);
let r = gl(tmp);
console.log('&#92;n— gitleaks (thật) trên cloud-init.yaml của bài —');
console.log('mã thoát:', r.status, r.status === 0 ? '(không thấy bí mật)' : '(CÓ phát hiện)');
// Tệp xấu: chuỗi giả sinh LÚC CHẠY (ghép chuỗi), không nằm sẵn trong mã nguồn bài.
const gia = ['gh', 'p_'].join('') + 'aB3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dE3fG5'.slice(0, 36);
writeFileSync(&#96;&#36;{tmp}/xau.yaml&#96;, &#96;#cloud-config&#92;nruncmd:&#92;n  - git clone https://x-access-token:&#36;{gia}@github.com/org/repo.git&#92;n&#96;);
r = gl(tmp);
console.log('&#92;n— gitleaks (thật) trên một cloud-init có token giả dán thẳng vào lệnh —');
console.log('mã thoát:', r.status, r.status === 0 ? '(không thấy)' : '(CÓ phát hiện — đừng đưa bí mật vào custom data)');
for (const f of JSON.parse(r.stdout || '[]')) console.log(&#96;rule: &#36;{f.RuleID} | tệp: &#36;{f.File.split('/').pop()} | dòng &#36;{f.StartLine} | giá trị (đã che): &#36;{f.Secret}&#96;);
rmSync(tmp, { recursive: true, force: true });</code></pre>
<div class="out">— Phần 1 (thật): đọc và kiểm cloud-init.yaml —
dòng đầu: "#cloud-config" (đúng)
khoá cấp cao: package_update, packages, users, write_files, runcmd
số gói cần cài: 2 | số lệnh runcmd: 3 | người dùng: default, deploy

— Phần 2 (MÔ PHỎNG): thứ tự chạy các khoá, theo cloud.cfg mặc định của Ubuntu —
1. [init] users           -&gt; users-groups
2. [init] write_files     -&gt; write-files
3. [final] package_update  -&gt; package-update-upgrade-install
4. [final] packages        -&gt; package-update-upgrade-install
5. [final] runcmd          -&gt; scripts-user (thi hành runcmd)

— gitleaks (thật) trên cloud-init.yaml của bài —
mã thoát: 0 (không thấy bí mật)

— gitleaks (thật) trên một cloud-init có token giả dán thẳng vào lệnh —
mã thoát: 1 (CÓ phát hiện — đừng đưa bí mật vào custom data)
rule: github-pat | tệp: xau.yaml | dòng 3 | giá trị (đã che): REDACTED</div>
<p>Điều cần nhớ về cloud-init trên Azure:</p>
<ul>
<li><strong>Chạy một lần.</strong> Sửa <code>cloud-init.yaml</code> rồi khởi động lại VM không áp dụng lại cấu hình; muốn cấu hình mới thì tạo VM mới (hoặc dùng công cụ cấu hình như Ansible — khoá infrastructure-as-code, sẽ học kỹ ở <a href="/courses/infrastructure-as-code">khoá đó</a>).</li>
<li><strong>Không phải chỗ giấu bí mật.</strong> Custom data nằm lại trong máy và người dùng trên máy đọc được; tài liệu Azure khuyên không đặt bí mật vào đó. Cho mật khẩu CSDL, hãy dùng managed identity + Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>). Quét gitleaks trước khi dùng là thói quen tốt.</li>
<li><strong>Debug.</strong> Trên VM: <code>cloud-init status --long</code> và đọc <code>/var/log/cloud-init-output.log</code>. Lỗi YAML thụt lề làm cả cấu hình bị bỏ qua mà VM vẫn "tạo thành công".</li>
<li><strong>Có hai thứ tên giống nhau.</strong> <code>--custom-data</code> để cloud-init dùng lúc khởi tạo; <code>--user-data</code> là dữ liệu riêng, tồn tại suốt đời máy và đọc được qua IMDS (dịch vụ metadata nội bộ, địa chỉ <code>169.254.169.254</code>, cần header <code>Metadata:true</code>). Đừng nhầm.</li>
</ul>

<h3>Chạy thử từng bước 2 — dựng thật trên tài khoản Azure của bạn (lệnh để bạn gõ)</h3>
<p>Đây là phần làm trên tài khoản thật. Điều kiện: đã có ngân sách + cảnh báo (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>), đã <code>az login</code>, và thư mục hiện tại có <code>cloud-init.yaml</code> ở trên (nhớ thay dòng khoá công khai của người dùng <code>deploy</code> bằng nội dung <code>~/.ssh/labflow_azure.pub</code>, hoặc xoá khối <code>deploy</code> đi). Các đoạn dưới đây ghép lại (theo thứ tự) thành một script <code>lab.sh</code>; bản của máy soạn đã qua shellcheck 0.11.0 (bên dưới). Đoạn 1 mở đầu bằng <code>#!/usr/bin/env bash</code> và <code>set -euo pipefail</code>. Biến đầu script:</p>
<pre><code class="language-bash">set -euo pipefail
RG="rg-labflow-vm41"
LOC="southeastasia"
VM="vm-labflow"
SIZE="Standard_B2s"            # xem az vm list-skus ở bước 0; đổi nếu subscription của bạn không dùng được cỡ này
KEY="$HOME/.ssh/labflow_azure"</code></pre>
<p>Bước 1–2: nhóm tài nguyên có tag, khoá SSH riêng cho lab, tạo VM không mở cổng nào.</p>
<pre><code class="language-bash">az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc-tap

# 1. Khoá riêng của lab (nhập passphrase khi được hỏi)
[ -f "$KEY" ] || ssh-keygen -t ed25519 -f "$KEY" -C labflow-azure

# 2. Tạo VM: chỉ khoá SSH, custom data = cloud-init, KHÔNG mở cổng nào theo mặc định
az vm create --resource-group "$RG" --name "$VM" --image Ubuntu2204 --size "$SIZE" &#92;
  --admin-username azureuser --authentication-type ssh --ssh-key-values "&#36;{KEY}.pub" &#92;
  --custom-data cloud-init.yaml --nsg nsg-labflow-vm --nsg-rule NONE --public-ip-sku Standard &#92;
  --tags owner=cuong env=lab</code></pre>
<p>Bước 3–4: mở 22 và 80 chỉ cho IP của bạn, rồi xem địa chỉ và trạng thái.</p>
<pre><code class="language-bash"># 3. Mở 22 và 80 chỉ cho địa chỉ IP hiện tại của bạn
MYIP="$(curl -s https://api.ipify.org)"
az network nsg rule create --resource-group "$RG" --nsg-name nsg-labflow-vm --name allow-ssh-myip &#92;
  --priority 1000 --access Allow --protocol Tcp --direction Inbound &#92;
  --source-address-prefixes "&#36;{MYIP}/32" --destination-port-ranges 22
az network nsg rule create --resource-group "$RG" --nsg-name nsg-labflow-vm --name allow-http-myip &#92;
  --priority 1010 --access Allow --protocol Tcp --direction Inbound &#92;
  --source-address-prefixes "&#36;{MYIP}/32" --destination-port-ranges 80

# 4. Địa chỉ + trạng thái nguồn
az vm show --resource-group "$RG" --name "$VM" --show-details &#92;
  --query "{ip:publicIps, power:powerState}" --output table
IP="$(az vm show --resource-group "$RG" --name "$VM" --show-details --query publicIps --output tsv)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az vm create</code> trả một khối JSON có <code>powerState</code> là <code>VM running</code>, kèm <code>publicIpAddress</code>; bảng ở bước 4 có hai cột <code>Ip</code> và <code>Power</code> (<code>VM running</code>). Sau 1–2 phút (cloud-init còn cài nginx), <code>curl http://&lt;IP&gt;</code> trả <code>labflow vm ok</code>. <code>ssh -i ~/.ssh/labflow_azure azureuser@&lt;IP&gt;</code> vào được; còn <code>ssh -o PubkeyAuthentication=no azureuser@&lt;IP&gt;</code> bị từ chối (hoặc không được hỏi mật khẩu). <strong>Đạt khi:</strong> web trả đúng chữ, SSH bằng khoá vào được, bằng mật khẩu không vào được, và <code>sudo sshd -T | grep -i passwordauthentication</code> trong máy ra <code>passwordauthentication no</code>.</p></div>
<p>Bước 5 — phần quan trọng nhất của bài: so ba trạng thái.</p>
<pre><code class="language-bash"># 5. Dừng kiểu "tắt máy" vs giải phóng — so hai trạng thái
power() { az vm get-instance-view --resource-group "$RG" --name "$VM" &#92;
  --query "instanceView.statuses[?starts_with(code,'PowerState/')].displayStatus" --output tsv; }
az vm stop --resource-group "$RG" --name "$VM"
echo "sau az vm stop:       $(power)"
az vm deallocate --resource-group "$RG" --name "$VM"
echo "sau az vm deallocate: $(power)"
az vm start --resource-group "$RG" --name "$VM"
echo "sau az vm start:      $(power)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> ba dòng <code>echo</code> in lần lượt <code>VM stopped</code>, <code>VM deallocated</code>, rồi <code>VM running</code> (đó là <code>displayStatus</code> tương ứng các mã <code>PowerState/…</code>). <strong>Đạt khi:</strong> bạn thấy tận mắt <code>VM stopped</code> khác <code>VM deallocated</code>, và nói được trạng thái nào còn tính tiền máy. Trong portal, dòng Status của VM ở hai trạng thái đó cũng hiện khác nhau (<em>Stopped</em> vs <em>Stopped (deallocated)</em>).</p></div>
<p>Bước 6–7: đĩa dữ liệu, snapshot, đĩa phục hồi, và hẹn giờ tự giải phóng.</p>
<pre><code class="language-bash"># 6. Đĩa dữ liệu: tạo, gắn, snapshot, dựng đĩa mới từ snapshot
az disk create --resource-group "$RG" --name disk-data --size-gb 4 --sku StandardSSD_LRS
az vm disk attach --resource-group "$RG" --vm-name "$VM" --name disk-data
az snapshot create --resource-group "$RG" --name snap-data --source disk-data
az disk create --resource-group "$RG" --name disk-restored --source snap-data --sku StandardSSD_LRS

# 7. Hẹn giờ tự giải phóng 18:00 UTC mỗi ngày (cách hẹn giờ đơn giản nhất)
az vm auto-shutdown --resource-group "$RG" --name "$VM" --time 1800</code></pre>
<p><strong>Chạy ở đâu:</strong> SSH vào VM rồi chạy các lệnh này <em>trong VM</em> (không phải trên máy bạn); đĩa mới gắn ở bước 6 của lab.</p>
<p>Trong VM, đĩa mới gắn chưa có hệ tệp. Làm đúng thứ tự và <strong>kiểm tên thiết bị trước khi <code>mkfs</code></strong> (sai thiết bị là xoá nhầm đĩa):</p>
<pre><code class="language-bash">lsblk -o NAME,SIZE,TYPE,MOUNTPOINT
sudo mkfs.ext4 /dev/sdc            # CHỈ sau khi lsblk cho thấy đúng đĩa 4G trống
sudo mkdir -p /srv/data
sudo mount /dev/sdc /srv/data
sudo blkid /dev/sdc                # lấy UUID để ghi vào /etc/fstab với tuỳ chọn nofail</code></pre>
<p>Để giữ điểm gắn sau khi khởi động lại, thêm một dòng vào <code>/etc/fstab</code>, ví dụ <code>UUID=&lt;uuid-từ-blkid&gt; /srv/data ext4 defaults,nofail 0 2</code>. <strong>Vì sao cần <code>nofail</code>:</strong> sau khi giải phóng rồi start lại, VM có thể boot trước khi đĩa dữ liệu được gắn kịp; thiếu <code>nofail</code>, systemd chờ điểm gắn vắng mặt rồi rơi vào chế độ khẩn cấp (emergency mode), máy trông như đã chạy nhưng không SSH được. Có <code>nofail</code> thì boot vẫn tiếp tục, chỉ bỏ qua điểm gắn đó. Thử bằng <code>sudo mount -a</code> trước khi khởi động lại.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có VM Azure) — trên máy bạn, cần thấy:</strong> <code>lsblk</code> liệt kê đĩa OS (30G tuỳ ảnh), có thể một đĩa tạm nhỏ, và đĩa 4G chưa có điểm gắn; sau <code>mount</code>, <code>df -h /srv/data</code> cho thấy khoảng 4G. Tên thiết bị có thể khác <code>/dev/sdc</code> tuỳ cỡ máy (cỡ máy mới có thể dùng NVMe) nên luôn nhìn <code>lsblk</code>. <strong>Đạt khi:</strong> ghi được một tệp vào <code>/srv/data</code>, và <code>az disk list --resource-group rg-labflow-vm41 --output table</code> liệt kê <code>disk-data</code>, <code>disk-restored</code> cùng đĩa OS.</p></div>
<p>Shellcheck (chạy thật) cho hai script của lab:</p>
<div class="out">shellcheck lab.sh: không có cảnh báo
shellcheck lab-don.sh: không có cảnh báo
shellcheck version: version: 0.11.0</div>
<p><strong>Dọn dẹp — bắt buộc cuối buổi</strong> (<code>lab-don.sh</code>): một lệnh xoá cả resource group, tức VM, đĩa, snapshot, IP, NSG, VNet.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 4.1: xoá cả resource group (VM, đĩa, snapshot, IP, NSG, VNet) trong một lệnh.
set -euo pipefail
az group delete --name rg-labflow-vm41 --yes --no-wait
az group exists --name rg-labflow-vm41</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group delete … --no-wait</code> trả ngay; sau vài phút, <code>az group exists</code> in <code>false</code>. <strong>Đạt khi:</strong> <code>az group exists --name rg-labflow-vm41</code> ra <code>false</code> và Cost Management không còn tài nguyên nào của nhóm đó.</p></div>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu start sau khi giải phóng báo không còn chỗ?</strong> Azure phải cấp lại phần cứng cho đúng cỡ máy. Thử lại sau, đổi cỡ (<code>az vm resize</code>) hoặc đổi availability zone; bài 4.2 nói về đặt máy theo zone.</li>
<li><strong>Nếu mất khoá SSH?</strong> Dùng <code>az vm user update</code> để đặt lại khoá công khai (extension VMAccess), hoặc <code>az vm run-command invoke</code>. Không cần dựng lại máy.</li>
<li><strong>Nếu máy khởi động lỗi, không SSH được?</strong> Bật boot diagnostics (nhóm lệnh <code>az vm boot-diagnostics</code>) để xem log khởi động.</li>
<li><strong>Góc kẻ xấu:</strong> máy có IP công khai + cổng 22 mở + mật khẩu yếu là mục tiêu của các lần quét và thử đăng nhập tự động; khoá SSH + tắt mật khẩu + NSG giới hạn nguồn + không mở cổng nào (Bastion) loại bỏ gần hết cả loạt tấn công này. Custom data chứa token thì ai có shell trong máy đều đọc được. Và một ví dụ phía phòng thủ: backdoor xz/liblzma 2024 nhắm vào sshd, phát hiện nhờ đăng nhập SSH tốn CPU bất thường — cập nhật gói và theo dõi tải sshd là việc thật (<a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">thư oss-security 29/03/2024</a>).</li>
<li><strong>Nếu hoá đơn cuối tháng cao bất thường? (tình huống giả định)</strong> Việc đầu tiên: Cost Analysis lọc theo resource group và loại tài nguyên; ba thủ phạm quen thuộc của bài này là VM chỉ Stopped, đĩa không gắn máy nào, và public IP Standard còn lại.</li>
</ul>

<h3>Với cuongthai.com: một VPS + Compose — việc này làm thế nào, và khi nào mới cần?</h3>
<p>cuongthai.com chạy trên một VPS 6 GB: Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis), ảnh Docker build ở máy nhà rồi VPS chỉ kéo về. Những việc bài này nói — chọn cỡ máy, khoá SSH, cấu hình lần đầu, sao lưu đĩa — ở đó đang là "tay + script": cỡ máy là gói VPS đã thuê (RAM 6 GB từng hết khi build, exit 137, nên mới chuyển build về máy nhà); khoá SSH và <code>deploy-nha.sh</code> do bạn quản; bí mật nằm trong <code>/opt/…/.env</code> trên VPS. Hai bài học áp thẳng sang Azure: (1) cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL, nên trên Azure ta để PostgreSQL ở <strong>data disk riêng</strong>, có snapshot riêng, và cache/build không đụng vào nó; (2) VPS trả theo tháng thì không có khái niệm "giải phóng", còn VM Azure thì tắt sai cách vẫn tốn tiền. Một VPS + script vẫn đủ cho cuongthai.com; VM Azure đáng dùng khi khách hàng yêu cầu chạy trên Azure, cần nằm trong VNet và danh tính của họ (managed identity thay cho <code>.env</code>), hoặc cần mở rộng nhiều máy (4.2).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tag và policy:</strong> mọi VM, đĩa, IP có tag chủ sở hữu/môi trường/chi phí; Azure Policy chặn cấu hình sai (có policy dựng sẵn để giới hạn cỡ máy và vùng, và để cấm NIC có public IP — kiểm tên policy hiện hành ở trang Azure Policy built-in), xem <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>.</li>
<li><strong>Không public IP cho máy thường:</strong> vào bằng Bastion hoặc mạng nội bộ; quyền gán cho nhóm (group), không gán từng người.</li>
<li><strong>Không khoá trong máy:</strong> managed identity + Key Vault.</li>
<li><strong>Máy dev/test:</strong> auto-shutdown và kiểm trạng thái <em>deallocated</em>; môi trường lớn hơn dùng ảnh dựng sẵn (golden image) thay vì cài tay.</li>
<li><strong>Sao lưu:</strong> Azure Backup hoặc snapshot theo lịch, kèm diễn tập phục hồi định kỳ.</li>
<li><strong>Tuần đầu của intern:</strong> thường được cấp quyền Reader hoặc Contributor ở MỘT resource group trong tenant của khách; việc hay giao: xem trạng thái VM, dừng/giải phóng máy dev đúng cách, đọc cloud-init của máy, rà tài nguyên mồ côi. Role "Virtual Machine Contributor" có sẵn cho việc quản VM (kiểm quyền cụ thể ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "Stop và deallocate VM trong Azure khác nhau thế nào?"</strong></p>
<p><em>Trả lời mẫu:</em> Stop (kể cả tắt trong hệ điều hành) đưa máy về Stopped nhưng vẫn giữ phần cứng nên vẫn tính tiền máy; deallocate trả phần cứng lại cho Azure nên ngừng tính tiền máy, đĩa vẫn tính, ổ đĩa tạm mất, và start lại phải cấp phần cứng mới. <em>Đào sâu:</em> "Làm sao biết một VM đang ở trạng thái nào?" (<code>PowerState/…</code> trong <code>az vm get-instance-view</code>). <em>Lỗi hay gặp:</em> nói "stop là hết tiền" như EC2.</p>
<p><strong>2. (Fresher) "Bạn làm sao để SSH vào VM Azure an toàn?"</strong></p>
<p><em>Trả lời mẫu:</em> Chỉ khoá SSH, tắt <code>PasswordAuthentication</code>, NSG chỉ cho IP cần thiết hoặc không mở 22 mà dùng Bastion, và kiểm cấu hình hiệu lực bằng <code>sshd -T</code>. <em>Đào sâu:</em> "Tại sao thêm tệp 99-… trong sshd_config.d lại không có tác dụng?" (giá trị đầu tiên thắng, đọc theo thứ tự chữ cái). <em>Lỗi hay gặp:</em> quên rằng <code>az vm create</code> mặc định mở cổng SSH.</p>
<p><strong>3. (1–2 năm) "VM đã xoá mà hoá đơn vẫn còn tiền đĩa, vì sao và xử lý thế nào?"</strong></p>
<p><em>Trả lời mẫu:</em> Đĩa, NIC, IP là tài nguyên riêng; mặc định xoá VM chỉ gỡ ra (Detach). Dùng <code>--os-disk-delete-option Delete</code> khi tạo, hoặc xoá cả resource group, và dùng tag + Cost Analysis để tìm đĩa không gắn máy. <em>Đào sâu:</em> "Policy nào giúp?" (bắt buộc tag, kiểm tài nguyên mồ côi bằng script/Resource Graph). <em>Lỗi hay gặp:</em> chỉ nhìn danh sách VM, không nhìn danh sách đĩa.</p>
<p><strong>4. (3+ năm) "Thiết kế VM chạy PostgreSQL trên Azure: đĩa và sao lưu thế nào?"</strong></p>
<p><em>Trả lời mẫu:</em> Dữ liệu ở data disk riêng (không để ở đĩa tạm), chọn SKU theo IOPS cần và độ bền (ZRS nếu cần chịu mất một zone), snapshot hoặc Azure Backup theo lịch, diễn tập phục hồi, và cân nhắc dùng dịch vụ PostgreSQL có quản lý (chương 6) thay vì tự vận hành. <em>Đào sâu:</em> "Snapshot lúc DB đang ghi có nhất quán không?" (chỉ tương đương mất điện đột ngột trừ khi quiesce hoặc dùng sao lưu của chính PostgreSQL). <em>Lỗi hay gặp:</em> nghĩ có snapshot là có sao lưu — vụ GitLab.com 2017 ở trên.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại chương trình 02 (hai tệp đã lưu ở Phần A), rồi đổi <code>gio_tat</code> trong <code>lich-tuan.json</code> thành 20 và đoán trước số giờ máy của kịch bản C (tự tính), sau đó chạy để kiểm.</li>
<li>Lưu mã Phần D thành <code>04-sshd-that.mjs</code> và chạy (cần OpenSSH có <code>sshd</code>, ví dụ macOS/Linux); đổi tên tệp <code>10-labflow.conf</code> thành <code>60-labflow.conf</code> trong mã và dự đoán cấu hình hiệu lực trước khi chạy.</li>
<li>Làm lab ở "Chạy thử từng bước 2" trên tài khoản của bạn (có ngân sách + cảnh báo trước).</li>
<li>Chụp lại ba dòng trạng thái của bước 5 và ghi một câu cho mentor: "VM nào còn tính tiền máy và vì sao".</li>
<li>Dọn bằng đoạn lệnh dọn dẹp ở trên.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy tận mắt <code>VM stopped</code> khác <code>VM deallocated</code>, SSH bằng mật khẩu bị từ chối, <code>az group exists</code> ra <code>false</code> sau dọn, và giải thích được vì sao tệp <code>99-…</code> không có tác dụng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Virtual Machine (máy ảo)</span><span class="v">Máy tính ảo do Azure cho thuê, nằm trong một resource group.</span></div>
<div class="kv"><span class="k">VM size (cỡ máy)</span><span class="v">Tên cấu hình CPU/RAM, ví dụ Standard_D2s_v5; có họ, số vCPU, tính năng, thế hệ.</span></div>
<div class="kv"><span class="k">Power state (trạng thái nguồn)</span><span class="v">Running, Stopped, Deallocated — quyết định máy có tính tiền hay không.</span></div>
<div class="kv"><span class="k">Deallocate (giải phóng)</span><span class="v">Trả phần cứng về Azure để ngừng tính tiền máy; đĩa vẫn tính.</span></div>
<div class="kv"><span class="k">Managed disk (đĩa managed)</span><span class="v">Đĩa do Azure quản lý, là tài nguyên riêng có SKU, snapshot, tag.</span></div>
<div class="kv"><span class="k">Temporary disk (đĩa tạm)</span><span class="v">Ổ cục bộ trên máy chủ vật lý; mất dữ liệu khi giải phóng hoặc đổi cỡ.</span></div>
<div class="kv"><span class="k">Snapshot (ảnh chụp đĩa)</span><span class="v">Bản chụp một đĩa tại một thời điểm; phục hồi bằng tạo đĩa mới từ nó.</span></div>
<div class="kv"><span class="k">cloud-init / custom data</span><span class="v">Công cụ cấu hình lần khởi động đầu và dữ liệu Azure đưa cho nó; chạy một lần, không chứa bí mật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ở Azure, tắt trong hệ điều hành hoặc <code>az vm stop</code> vẫn tính tiền máy; chỉ <code>az vm deallocate</code> mới ngừng — và phải kiểm lại bằng trạng thái nguồn.</li>
<li>Đĩa managed là tài nguyên riêng, tính tiền kể cả khi máy tắt và có thể còn lại sau khi xoá VM; đĩa tạm thì mất khi giải phóng.</li>
<li>Vào máy bằng khoá SSH, tắt mật khẩu bằng tệp tên đứng đầu thứ tự trong <code>sshd_config.d</code>, và kiểm bằng <code>sshd -T</code>.</li>
<li><code>az vm create</code> mặc định mở cổng SSH: dùng <code>--nsg-rule NONE</code> rồi tự mở cho đúng IP, hoặc dùng Bastion.</li>
<li>cloud-init (custom data) chạy một lần, không chứa bí mật; bí mật đi qua managed identity + Key Vault.</li>
<li>Lab nằm trong resource group riêng và dọn bằng <code>az group delete</code>; một VPS + script vẫn đủ cho cuongthai.com cho tới khi cần danh tính, mạng hoặc quy mô của Azure.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Azure Virtual Machines — tài liệu chính thức</span><span class="lc-sub">Cỡ máy, đĩa, trạng thái, cloud-init, SSH: tra từng mục ở đây và đọc trang "States and billing" cho hoá đơn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu dịch vụ AWS ↔ Azure (Microsoft)</span><span class="lc-sub">Bảng chính thức: EC2, EBS, user data tương ứng gì ở Azure.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tài liệu lệnh</span><span class="lc-sub">Tra <code>az vm</code>, <code>az disk</code>, <code>az snapshot</code>; luôn đọc <code>--help</code> của phiên bản bạn đang dùng.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Bài học sao lưu phải được diễn tập phục hồi.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Availability and scale: availability zones, availability sets, VM Scale Sets|||4.2 — Sẵn sàng và mở rộng: availability zone, availability set, VM Scale Sets",
      slug: "azd-4-2-vmss",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách đặt máy ảo quyết định SLA, tự co giãn theo CPU/lịch, nâng cấp ảnh cuốn chiếu và đối chiếu Auto Scaling Group của AWS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Availability &amp; scale</span>
<h2>A single VM will have a bad day sooner or later: spread machines across zones and let a scale set add and remove them</h2>
<p class="lead">This lesson shows how Azure keeps an application alive when one machine, one rack or a whole data-center building fails: availability zones, availability sets, and VM Scale Sets with autoscale and rolling upgrades. By the end you can explain why an SLA percentage depends on how machines are placed, write autoscale rules driven by CPU and by schedule, and build a scale set spread over 3 zones in its own resource group and delete it with one command.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">Cloud AWS 5.2 — Auto Scaling group</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">0.3 — Global infrastructure (region, Availability Zone)</a>: an Auto Scaling group (ASG) keeps the number of EC2 machines between a min and a max according to rules, and an Availability Zone is a separate cluster of data centers inside a region. This lesson does NOT re-teach that; it shows only where Azure differs: the names, the two layers "fault domain / update domain", and the fact that scaling rules live in a separate resource (the autoscale setting), not inside the scale set.</p></div>
<p>The VM basics (sizes, disks, stop vs deallocate) are in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">lesson 4.1</a> of this course.</p>

<h3>First week of the internship: "the app has one machine — should I worry?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on a project running on Azure. Your mentor says: last week Azure sent a maintenance notice for one VM, the machine rebooted, the app was down for a few minutes during working hours, and the customer asked why. The task: "Look at how the machines are placed so it does not happen again." You must answer three questions: where is the machine (alone, or with friends)? What if a rack or a building fails? And when customers flood in, who adds machines? Those are the three parts of this lesson: <strong>placement</strong>, <strong>autoscale</strong>, <strong>upgrades without downtime</strong>.</p>

<h3>AWS ↔ Azure comparison for availability and scaling</h3>
<p>Microsoft's official table is on the <em>aws-professional</em> page (link at the end). The part relevant here:</p>
<table>
<thead><tr><th>Need</th><th>AWS (already learned)</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Separate data-center building in a region</td><td>Availability Zone</td><td>Availability zone</td><td>Same idea. Azure numbers them 1, 2, 3 and the docs say each supported region has three zones. The number is logical per subscription (check the docs if you must match zones across two subscriptions)</td></tr>
<tr><td>Avoid failing together inside one building</td><td>Spread-type placement group</td><td>Availability set with fault domains / update domains</td><td>Azure has two axes: fault domain (shared hardware failure) and update domain (maintenance in turns)</td></tr>
<tr><td>Self-scaling group of machines</td><td>Auto Scaling group</td><td>Virtual Machine Scale Set (VMSS)</td><td>The scale set owns "identical machines"; the <strong>scaling rules</strong> are a separate resource (<code>az monitor autoscale</code>)</td></tr>
<tr><td>Template for copies</td><td>Launch template</td><td>Scale set model</td><td>Change the model, then move old machines to it according to the "upgrade policy"</td></tr>
<tr><td>Load balancing</td><td>ALB / NLB</td><td>Azure Load Balancer (layer 4) or Application Gateway (layer 7)</td><td>Details in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">chapter 3</a>; the scale set attaches to the pool behind it</td></tr>
<tr><td>Replace old machines with a new image</td><td>Instance refresh</td><td>Rolling upgrade / automatic OS image upgrade</td><td>Needs a health signal to know whether the new machine is healthy</td></tr>
<tr><td>Schedule-based scaling</td><td>Scheduled action</td><td>Fixed-date or recurrence profile</td><td>One autoscale setting holds several profiles</td></tr>
</tbody>
</table>

<h3>Step-by-step 1 — let the CLI tell you the important parameters</h3>
<p>This step needs no Azure account: <code>az … --help</code> only reads the description built into the tool. The program below extracts a few options of <code>az vmss create</code>, <code>az vm availability-set create</code> and <code>az monitor autoscale rule create</code> (really run with Azure CLI 2.93.0 on the authoring machine; no sign-in, no network).</p>
<pre><code class="language-javascript">// Chạy THẬT: az ... --help (Azure CLI 2.93.0), không đăng nhập, không gọi mạng.
import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong' };
const help = (args) =&gt; execFileSync('az', [...args, '--help'], { env, encoding: 'utf8' });
const gom = (s) =&gt; s.replace(/&#92;s+/g, ' ').trim();
function tuyChon(text, ten, dai = 240) {
  const lines = text.split('&#92;n'); const i = lines.findIndex((l) =&gt; new RegExp(&#96;^&#92;&#92;s+&#36;{ten}(&#92;&#92;s|$)&#96;).test(l));
  if (i &lt; 0) return &#96;&#36;{ten}: (không thấy)&#96;;
  let blk = lines[i]; for (let j = i + 1; j &lt; lines.length &amp;&amp; /^&#92;s{30,}&#92;S/.test(lines[j]); j++) blk += ' ' + lines[j];
  return gom(blk).replace(/ See https.*$/, '').slice(0, dai);
}
const vmss = help(['vmss', 'create']);
console.log('== az vmss create');
for (const t of ['--zones', '--upgrade-policy-mode', '--instance-count']) console.log(tuyChon(vmss, t));
console.log(tuyChon(vmss, '--orchestration-mode', 600));
console.log(tuyChon(vmss, '--vm-sku'));
const aset = help(['vm', 'availability-set', 'create']);
console.log('== az vm availability-set create');
for (const t of ['--platform-fault-domain-count', '--platform-update-domain-count']) console.log(tuyChon(aset, t));
const rule = help(['monitor', 'autoscale', 'rule', 'create']);
console.log('== az monitor autoscale rule create');
for (const t of ['--cooldown', '--scale']) console.log(tuyChon(rule, t));
const ru = help(['vmss', 'rolling-upgrade']);
console.log('== az vmss rolling-upgrade');
console.log(gom(ru.split('&#92;n').filter((l) =&gt; /^&#92;s+(start|cancel|get-latest)&#92;s/.test(l) || /^&#92;s{10,}&#92;S/.test(l)).join(' ')).slice(0, 400));</code></pre>
<div class="out">== az vmss create
--zones -z : Space-separated list of availability zones into which to provision the resource.
--upgrade-policy-mode : Specify the mode of an upgrade to virtual machines in the scale set. Allowed values: Automatic, Manual, Rolling. Default: manual.
--instance-count : Number of VMs in the scale set. Default: 2.
--orchestration-mode : Choose how virtual machines are managed by the scale set. In Uniform mode, you define a virtual machine model and Azure will generate identical instances based on that model. In Flexible mode, you manually create and add a virtual machine of any configuration to the scale set or generate identical instances based on virtual machine model defined for the scale set. Allowed values: Flexible, Uniform. Default: Flexible.
--vm-sku : Size of VMs in the scale set. Default to "Standard_D2s_v5".
== az vm availability-set create
--platform-fault-domain-count : Fault Domain count. Default: 2.
--platform-update-domain-count : Update Domain count. If unspecified, the server will pick the most optimal number like 5.
== az monitor autoscale rule create
--cooldown : The number of minutes that must elapse before another scaling event can occur. Default: 5.
--scale [Required] : The direction and amount to scale.
== az vmss rolling-upgrade
cancel : Cancel the current virtual machine scale set rolling upgrade. get-latest : Get the status of the latest virtual machine scale set rolling upgrade. start : Start a rolling upgrade to move all virtual machine scale set instances to the latest available Platform Image OS version. Instances which are already running the latest available OS version are not affected.</div>
<p>Three things to remember from the real output: (1) <code>--orchestration-mode</code> has two values, <code>Flexible</code> and <code>Uniform</code>, default <code>Flexible</code>; (2) <code>--upgrade-policy-mode</code> has <code>Automatic</code>, <code>Manual</code>, <code>Rolling</code>, default <code>manual</code>; (3) an availability set has <code>--platform-fault-domain-count</code> with default 2. The default cooldown of an autoscale rule is 5 minutes.</p>

<h3>Analogy: an apartment complex with several buildings</h3>
<p>Picture an apartment complex (<strong>region</strong>) with three buildings (<strong>availability zones</strong>), each with its own power, water and network. Inside a building there are several floor electrical panels (<strong>fault domains</strong>: groups of machines sharing hardware such as power and switches). The management team does maintenance one group at a time, never cutting the whole building at once (<strong>update domains</strong>). If your shop has a single counter in one building, a power cut there closes the shop. If you open counters in all three buildings, losing one still leaves two. A <strong>scale set</strong> is a team of temporary staff: add people when busy, send them home when quiet, and everyone wears the same uniform (the same machine image).</p>

<h3>Where a machine lives: region → zone → fault domain → machine</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Region</span><span class="lz-v">a whole geographic area, e.g. Southeast Asia; a region-wide incident is rare but real</span></div>
<div class="lz-layer"><span class="lz-k">Availability zone 1 / 2 / 3</span><span class="lz-v">separate buildings with independent power, cooling, network — lose one, two remain</span></div>
<div class="lz-layer"><span class="lz-k">Fault domain</span><span class="lz-v">machines sharing hardware (power, switch) inside one building — they fail together</span></div>
<div class="lz-layer"><span class="lz-k">Update domain</span><span class="lz-v">machines Azure maintains at the same time; groups are maintained in turns</span></div>
<div class="lz-layer"><span class="lz-k">Virtual machine</span><span class="lz-v">where your app runs; the more spread out, the less often they die together</span></div>
</div>

<h3>Three ways to place machines and the SLA that comes with them</h3>
<p>An SLA (Service Level Agreement) is the number Microsoft promises, and that number <em>depends on how you place your machines</em>. The figures below come from the official scale set orchestration modes page and the availability page (read 09/12/2026):</p>
<table>
<thead><tr><th>Placement</th><th>SLA per the docs</th><th>What it means</th></tr></thead>
<tbody>
<tr><td>A single VM</td><td>the availability page gives no number; see the SLA for Virtual Machines page</td><td>No backup machine; maintenance or a machine fault means downtime</td></tr>
<tr><td>VMs in an availability set, or a Flexible scale set spread across fault domains</td><td>99.95%</td><td>Spread over several racks in one building</td></tr>
<tr><td>A Flexible scale set spread across several zones</td><td>99.99%</td><td>Spread over several buildings</td></tr>
</tbody>
</table>
<p>Convert to minutes to feel it: a 30-day month has 43,200 minutes. Part A below computes it directly, and adds two things the SLA document does not do for you: <strong>(a)</strong> combined probability when failures are independent, <strong>(b)</strong> how many machines remain when one zone is lost.</p>

<h3>Part A — From percentages to minutes, and why spreading pays</h3>
<p>The program below is a <strong>mathematical simulation</strong>, not a measurement of Azure. Part 1 converts SLA to minutes. Part 2 uses two <em>assumed</em> numbers (a VM is up 99.9%, a zone is up 99.95%; NOT an SLA) to compare four placements with probability formulas that assume independent failures. Part 3 asks: you need 4 machines to carry the load; if the most populated zone is lost, how many remain?</p>
<pre><code class="language-javascript">// MÔ PHỎNG toán học — không đo Azure thật. Số a, z là GIẢ ĐỊNH để minh hoạ, KHÔNG phải SLA.
const PHUT_THANG = 30 * 24 * 60; // tháng 30 ngày
const mat = (avail) =&gt; ((1 - avail) * PHUT_THANG);
const pct = (x) =&gt; (x * 100).toFixed(4) + '%';
console.log('MÔ PHỎNG (không phải Azure thật) — công thức xác suất, giả định các lỗi độc lập');
console.log('');
console.log('Phần 1 — phần trăm SLA đổi ra phút ngừng tối đa trong tháng 30 ngày (43200 phút)');
for (const s of [99.9, 99.95, 99.99]) console.log(&#96;SLA &#36;{s}% -&gt; được phép ngừng &#36;{mat(s / 100).toFixed(2)} phút/tháng&#96;);
console.log('');
const a = 0.999, z = 0.9995;
console.log(&#96;Phần 2 — giả định: một VM sống &#36;{pct(a)}, một vùng (zone) sống &#36;{pct(z)}&#96;);
const A1 = z * a;
const A2same = z * (1 - (1 - a) ** 2);
const A2zones = 1 - (1 - z * a) ** 2;
const A3zones = 1 - (1 - z * a) ** 3;
for (const [ten, v] of [['1 VM, 1 zone', A1], ['2 VM cùng 1 zone', A2same], ['2 VM ở 2 zone', A2zones], ['3 VM ở 3 zone', A3zones]])
  console.log(&#96;&#36;{ten.padEnd(18)} -&gt; &#36;{pct(v)}  (~&#36;{mat(v).toFixed(2)} phút/tháng)&#96;);
console.log('');
console.log('Phần 3 — cần 4 VM để chịu tải; một zone sập thì còn lại bao nhiêu?');
function conLai(n, zones) {
  const chia = Array.from({ length: zones }, (_, i) =&gt; Math.floor(n / zones) + (i &lt; n % zones ? 1 : 0));
  const xauNhat = Math.min(...chia.map((c) =&gt; n - c));
  return { chia, xauNhat };
}
const TOI_DA_ZONE = 3; // Azure chỉ có tối đa 3 zone mỗi vùng
for (const [n, zs] of [[4, 1], [4, 2], [4, 3], [6, 2], [6, 3]]) {
  if (zs &gt; TOI_DA_ZONE) { console.log(&#96;&#36;{n} VM chia &#36;{zs} zone -&gt; BỎ QUA: Azure chỉ có tối đa &#36;{TOI_DA_ZONE} zone mỗi vùng&#96;); continue; }
  const { chia, xauNhat } = conLai(n, zs);
  console.log(&#96;&#36;{n} VM chia &#36;{zs} zone [&#36;{chia.join(',')}] -&gt; mất zone đông nhất còn &#36;{xauNhat} VM &#36;{xauNhat &gt;= 4 ? 'ĐỦ' : 'THIẾU'} (cần 4)&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — công thức xác suất, giả định các lỗi độc lập

Phần 1 — phần trăm SLA đổi ra phút ngừng tối đa trong tháng 30 ngày (43200 phút)
SLA 99.9% -&gt; được phép ngừng 43.20 phút/tháng
SLA 99.95% -&gt; được phép ngừng 21.60 phút/tháng
SLA 99.99% -&gt; được phép ngừng 4.32 phút/tháng

Phần 2 — giả định: một VM sống 99.9000%, một vùng (zone) sống 99.9500%
1 VM, 1 zone       -&gt; 99.8500%  (~64.78 phút/tháng)
2 VM cùng 1 zone   -&gt; 99.9499%  (~21.64 phút/tháng)
2 VM ở 2 zone      -&gt; 99.9998%  (~0.10 phút/tháng)
3 VM ở 3 zone      -&gt; 100.0000%  (~0.00 phút/tháng)

Phần 3 — cần 4 VM để chịu tải; một zone sập thì còn lại bao nhiêu?
4 VM chia 1 zone [4] -&gt; mất zone đông nhất còn 0 VM THIẾU (cần 4)
4 VM chia 2 zone [2,2] -&gt; mất zone đông nhất còn 2 VM THIẾU (cần 4)
4 VM chia 3 zone [2,1,1] -&gt; mất zone đông nhất còn 2 VM THIẾU (cần 4)
6 VM chia 2 zone [3,3] -&gt; mất zone đông nhất còn 3 VM THIẾU (cần 4)
6 VM chia 3 zone [2,2,2] -&gt; mất zone đông nhất còn 4 VM ĐỦ (cần 4)</div>
<p>Reading the result: two VMs in the same zone are only slightly better than one because the zone is still a shared point of failure; two VMs in two zones improve a lot. But do not treat 99.9998% as a promise: the "independent" assumption ignores everything the two machines share (a bad release, a single database, a load balancer). Part 3 is the more practical lesson: <strong>an even split is not enough; compute "if one zone dies, is there still enough capacity?"</strong> Four machines over two zones leave two after a zone loss: not enough; six machines over three zones (2-2-2) leave four: enough. That is why teams often set the minimum machine count as a multiple of the number of zones, with headroom.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I spread it over three zones, so it is safe."</strong> Spreading only covers hardware/building failures. If all three machines write to ONE single-machine database, run the SAME bad release, or the whole region has a shared-service incident, the app still goes down. Zones are one layer of defense, not insurance against everything. How to avoid it: list the system's "shared points of failure" (DB, DNS, secrets, region) and write down which ones are not yet spread.</p></div>

<h3>Availability set: where it still fits</h3>
<p>An <strong>availability set</strong> is the older way to avoid failing together: you create a set and place VMs into it when creating the VM; Azure spreads the VMs over fault domains and update domains. In the CLI, <code>az vm availability-set create</code> has <code>--platform-fault-domain-count</code> (default 2, per the help above) and <code>--platform-update-domain-count</code> (if omitted, the server picks an optimal number such as 5). It spreads only inside ONE building, so it cannot protect against losing the whole building. Microsoft's availability page recommends combining a load balancer with availability zones and scale sets for the most resilience. When you meet an older project using an availability set, do not rush to tear it down: understand which failure it covers, then propose moving to zones where the region supports them.</p>

<h3>VM Scale Sets: a group of identical machines managed by Azure</h3>
<p>A <strong>VM Scale Set</strong> (VMSS) is a group of VMs created from one model (image, size, configuration) whose count you can change. At creation you pick an <strong>orchestration mode</strong>: per the real help above, <code>Uniform</code> generates identical machines from one model; <code>Flexible</code> lets you add machines of different configuration or generate machines from the model, and is the default. The docs state that Flexible is the recommended mode, and that the mode is chosen at creation and cannot be changed afterwards. So this lesson uses Flexible.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Client</span><span class="lz-t">Internet</span><span class="lz-d">calls one single public address</span></div>
<div class="lz-step"><span class="lz-k">Balancer</span><span class="lz-t">Load Balancer (Standard)</span><span class="lz-d">spreads requests across healthy machines in the pool</span></div>
<div class="lz-step"><span class="lz-k">Scale set</span><span class="lz-t">VMs in zone 1 · zone 2 · zone 3</span><span class="lz-d">identical machines; the count is set by autoscale</span></div>
<div class="lz-step"><span class="lz-k">Rules</span><span class="lz-t">Autoscale setting</span><span class="lz-d">reads CPU, sets the count between min and max</span></div>
</div>
<p>Consequence for your code: machines can be added or removed at any moment, so the app must <strong>keep no state inside the machine</strong>. For a Node.js developer: sessions live in Redis, not in process memory; uploaded images go to Blob/R2, not the machine disk; long jobs do not depend on one fixed process. If the app keeps state in the machine, adding machines only multiplies the bug.</p>

<h3>Autoscale: the rules live in a separate resource</h3>
<p>Autoscale in Azure is a resource (the <em>autoscale setting</em>) pointing at the scale set, made of <strong>profiles</strong>. Per the "Understand autoscale settings" doc (read 09/12/2026): there are three profile types — default (only one), fixed-date (runs once), and recurrence (ends when the next profile starts); the evaluation order is fixed-date, then recurrence, then default; a setting holds at most 20 profiles and a profile at most 10 rules. Each profile has a <code>minimum</code>, <code>maximum</code> and <code>default</code> machine count. The autoscale job runs every 30 to 60 seconds depending on the resource type.</p>
<p>How rules combine is where people slip: if several <em>scale-out</em> rules trigger, autoscale picks the highest capacity; but it only <em>scales in</em> when <strong>all</strong> scale-in rules trigger, and takes the result that removes the fewest machines. It leans toward safety: adding is easy, removing is hard. Cooldown is evaluated per rule.</p>
<p>Below is this lesson's rule configuration (the <code>autoscale.json</code> file is a simple format specific to this lesson, enough to simulate; it is not real ARM JSON):</p>
<pre><code class="language-json">{
  "name": "labflow-vmss-autoscale",
  "profiles": [
    {
      "name": "gio-hanh-chinh",
      "capacity": { "minimum": 2, "maximum": 6, "default": 2 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "metric": "Percentage CPU", "operator": "&gt;", "threshold": 70, "cooldownMin": 5 },
        { "id": "vao-cpu-thap", "direction": "in", "by": 1, "metric": "Percentage CPU", "operator": "&lt;", "threshold": 30, "cooldownMin": 5 }
      ]
    }
  ]
}</code></pre>
<p>The simulation reads that file and follows the documented rules: add when ANY scale-out rule is true, remove when ALL scale-in rules are true, respect cooldown and min/max, and <strong>check for "flapping"</strong>: before removing, estimate the CPU after removal; if that would trigger the scale-out rule again, skip the removal (as the "autoscale flapping" page describes: autoscale may skip the action or scale by less, and the check applies only to scale-in, not to scale-out). The simulation IGNORES: real metric sampling, machine boot time, and Azure's exact estimation.</p>
<pre><code class="language-javascript">  tai.forEach((tong, phut) =&gt; {
    const cpu = tong / vm; let qd = 'giữ';
    if (cho &gt; 0) { qd = &#96;chờ cooldown (&#36;{cho})&#96;; cho--; }
    else if (outR.some((r) =&gt; hit(r, cpu))) {
      const moi = Math.min(maximum, vm + outR[0].by);
      if (moi === vm) qd = 'đã chạm max'; else { qd = &#96;RA &#36;{vm}-&gt;&#36;{moi}&#96;; su.push(qd); vm = moi; cho = outR[0].cooldownMin; }
    } else if (inR.every((r) =&gt; hit(r, cpu))) {
      const moi = Math.max(minimum, vm - inR[0].by); const du = tong / moi;
      if (moi === vm) qd = 'đã chạm min';
      else if (flapCheck &amp;&amp; outR.some((r) =&gt; hit(r, du))) qd = &#96;bỏ qua rút (sau rút CPU ~&#36;{du.toFixed(0)} sẽ bật rule ra)&#96;;
      else { qd = &#96;VÀO &#36;{vm}-&gt;&#36;{moi}&#96;; su.push(qd); vm = moi; cho = inR[0].cooldownMin; }
    }</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — quy tắc theo learn.microsoft.com/azure/azure-monitor/autoscale/autoscale-understanding-settings và autoscale-flapping
== Kịch bản 1: ngưỡng rộng (ra &gt; 70, vào &lt; 30), cooldown 5 phút, tải đề bài (tổng "CPU-VM", không đo)
phút | CPU(tb) | VM | quyết định
   0 |      20 |  2 | đã chạm min
   1 |      40 |  2 | giữ
   2 |      85 |  3 | RA 2-&gt;3
   3 |      60 |  3 | chờ cooldown (5)
   4 |      59 |  3 | chờ cooldown (4)
   5 |      53 |  3 | chờ cooldown (3)
   6 |      50 |  3 | chờ cooldown (2)
   7 |      40 |  3 | chờ cooldown (1)
   8 |      33 |  3 | giữ
   9 |      23 |  2 | VÀO 3-&gt;2
  10 |      25 |  2 | chờ cooldown (5)
  11 |      20 |  2 | chờ cooldown (4)
  12 |      20 |  2 | chờ cooldown (3)
  13 |      20 |  2 | chờ cooldown (2)
  14 |      20 |  2 | chờ cooldown (1)
== Kịch bản 2: ngưỡng HẸP (ra &gt; 70, vào &lt; 68), tải không đổi, 40 phút
có kiểm flapping      : 1 lần đổi số máy; cuối cùng 3 VM
KHÔNG kiểm (so sánh)  : 7 lần đổi số máy; cuối cùng 3 VM</div>
<p>Scenario 1 shows a load spike: at minute 2 CPU exceeds 70 so one machine is added, then it waits for cooldown, and at minute 9 CPU falls below 30 so it goes back to 2. Scenario 2 teaches the <strong>gap between the two thresholds</strong>: scale-out at 70 and scale-in at 68 are too close; without the check the scale set changes size 7 times in 40 minutes under the same load, with the check only once. The docs also advise adequate margins between thresholds (their example: scale out at 600, scale in below 400). The numbers 7 and 1 are the output of the program on an invented load, not measurements.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the metric</span><span class="lz-d">average CPU over a time window (e.g. 5 minutes)</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Compare rules</span><span class="lz-d">scale out: any rule true; scale in: every rule true</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Flapping check</span><span class="lz-d">before scaling in, estimate whether scale-out would fire again</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Clamp min/max + cooldown</span><span class="lz-d">never above the cap, no constant changes</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Set the count</span><span class="lz-d">the scale set adds/removes machines; back to step 1</span></div>
</div>
<p><strong>By schedule</strong> (the outline says "CPU/schedule"): add a recurrence profile for peak hours, e.g. a higher <code>minimum</code> during working hours on weekdays so machines are ready before users arrive rather than after CPU rises. CPU is a <em>lagging</em> signal: a new machine needs time to boot, so schedules suit predictable load (office hours, course-registration week) and CPU suits surprises. The course <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Large-system operations 2.3</a> goes deep on signals, boot time and adding machines before an event.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>maximum</code>, or setting it too high.</strong> Autoscale does what you told it: if a wave of junk traffic (bots, an attack) keeps CPU high, the scale set adds machines up to the cap and the bill grows with it. Set <code>maximum</code> to a budget you can bear, turn on cost alerts from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>, and remember that attack defense belongs to another layer (to be learned in depth in the DDoS course), not to "adding machines forever". The cap must also be <em>realistic</em> against the subscription's vCPU quota (see "What if…?" below): a <code>maximum</code> above the quota means autoscale promises 20 machines on paper and stops earlier in practice.</p></div>

<h3>Rolling image upgrades: replace in batches, stop if the first batch is bad</h3>
<p>This section covers <strong>two things that are often merged into one</strong>. Separate them before reading on:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Upgrade policy — you change the model</div><div class="lz-nsub">You edit the scale set model (new image, new configuration). The <code>Automatic</code> / <code>Manual</code> / <code>Rolling</code> policy decides how old machines move to the new model. With <code>Rolling</code>, batch size and thresholds are yours to set in <code>rollingUpgradePolicy</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Automatic OS image upgrade — the publisher ships a new image</div><div class="lz-nsub">With this feature on, when the image publisher releases a new version the scale set is upgraded by itself; you do not edit the model. The specific numbers (batches ≤ 20%, wait 5 minutes, restore the old disk, stop when &gt; 20% are unhealthy) are the behaviour documented on this feature's page.</div></div></div>
</div>
<table>
<thead><tr><th></th><th>Upgrade policy (Rolling)</th><th>Automatic OS image upgrade</th></tr></thead>
<tbody>
<tr><td>Who starts the upgrade?</td><td>You, by changing the model (image, extension, configuration)</td><td>A new publisher image version appears (needs version <code>latest</code>)</td></tr>
<tr><td>Batch size, unhealthy threshold</td><td>You set them in <code>rollingUpgradePolicy</code>: <code>maxBatchInstancePercent</code> (batch size), <code>maxUnhealthyInstancePercent</code> (threshold for the whole scale set), <code>maxUnhealthyUpgradedInstancePercent</code> (threshold among upgraded machines), <code>pauseTimeBetweenBatches</code> (pause between batches)</td><td>Per the feature page: batches ≤ 20%, at least one machine; stops when &gt; 20% of upgraded machines are unhealthy</td></tr>
<tr><td>An upgraded machine is unhealthy</td><td>Depends on the policy you set; there is an option to roll failed machines back (<code>rollbackFailedInstancesOnPolicyBreach</code>, check the docs for your API version)</td><td>Waits up to 5 minutes, by default restores the previous OS disk</td></tr>
</tbody>
</table>
<p>So "20% batches, wait 5 minutes, restore the disk" is <strong>not</strong> the general behaviour of every <code>Rolling</code>; it is the behaviour of the automatic OS image upgrade feature. With <code>Rolling</code> when you change the model yourself, the numbers are yours to set (this lesson states no defaults because I did not verify the page; see <code>az vmss create --help</code> or the rolling upgrade docs). What both share: upgrade <em>in batches</em>, <em>check health</em>, <em>stop when over the threshold</em> — that is the idea in the simulation below.</p>
<h4>Idea 1 — Upgrade policy when you change the model</h4>
<p>When you change the scale set model (a new image, an OS patch), old machines must move to the new one. The <strong>upgrade policy</strong> has three modes per the docs: <code>Automatic</code> (may take down all machines at once; suited to dev/test), <code>Manual</code> (you choose when to upgrade which machine), <code>Rolling</code> (upgrades in batches; suited to production that must always keep some machines up). Rolling needs a way to know machines are healthy: for a Flexible scale set you must use the Application Health extension; for Uniform, the load balancer health probe or that extension. Example: a 10-machine scale set with <code>maxBatchInstancePercent</code> = 20 upgrades 2 machines per batch; with 50 it upgrades 5 per batch, faster but you lose more machines in the first batch if the image is bad.</p>
<h4>Idea 2 — Automatic OS image upgrade when the publisher ships a new image</h4>
<p>The "automatic OS image upgrade" doc lists the requirements and behaviour of <em>this feature only</em>: the image's version property must be <code>latest</code>; upgrades go in batches of no more than 20% of the scale set at a time (the smallest batch is one machine); it waits up to 5 minutes for the machine to become healthy and otherwise, by default, restores the previous OS disk; it stops if more than 20% of upgraded machines report unhealthy; before starting, no more than 20% of the whole scale set may already be unhealthy. That page marks this feature for Flexible scale sets as preview on the day I read it (09/12/2026): check the official release page before relying on it in production.</p>
<p>The program below is a <strong>simulation</strong> of the idea common to both: it reads <code>rolling.json</code> (10 machines, 20% batches ≈ <code>maxBatchInstancePercent</code>, 20% unhealthy threshold ≈ <code>maxUnhealthyUpgradedInstancePercent</code>; both 20% values are just this lesson's example, not defaults) and compares three situations. It IGNORES: the 5-minute wait, disk restore, zones, and the real health extension.</p>
<pre><code class="language-json">{
  "instances": 10,
  "batchPercent": 20,
  "maxUnhealthyUpgradedPercent": 20,
  "oldImage": "ubuntu-24.04-bản-cũ",
  "newImage": "ubuntu-24.04-bản-mới"
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — nâng theo lô + dừng khi quá ngưỡng không khoẻ (kiểu rollingUpgradePolicy; số 20% là ví dụ)
-- Rolling (lô 2/10), bản mới KHOẺ
lô 1: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 2: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 3: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 4: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 5: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
XONG: mọi máy đã ở bản mới
-- Rolling (lô 2/10), bản mới HỎNG
lô 1: nâng 2 máy -&gt; đang phục vụ 8/10; không khoẻ trong số đã nâng: 100%
DỪNG: 100% &gt; 20% -&gt; còn 8 máy chưa đụng tới, vẫn chạy bản cũ
-- Automatic (hạ cùng lúc), bản mới HỎNG
lô 1: nâng 10 máy -&gt; đang phục vụ 0/10; không khoẻ trong số đã nâng: 100%
DỪNG: 100% &gt; 20% -&gt; còn 0 máy chưa đụng tới, vẫn chạy bản cũ</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Batch 1</span><span class="lz-t">Upgrade 2 of 10</span><span class="lz-d">8 old machines keep serving; wait for the health check</span></div>
<div class="lz-step"><span class="lz-k">Check</span><span class="lz-t">New machines healthy?</span><span class="lz-d">healthy → next batch; unhealthy over the threshold → stop</span></div>
<div class="lz-step"><span class="lz-k">Batches 2–5</span><span class="lz-t">Repeat to the end</span><span class="lz-d">each batch is checked again</span></div>
</div>
<p>The last lines of the output are the lesson: with a bad image, <code>Rolling</code> stops after the first batch (8 old machines still serve), while the "take down all at once" mode (simulating the <code>Automatic</code> case the docs warn about) leaves none. This ties directly to deployment: see the cuongthai.com section below.</p>

<h3>Step-by-step 2 — lab on your own account (costs real money, clean up right away)</h3>
<div class="callout danger"><p><strong>Before you run:</strong> a budget and a cost alert exist (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>), the lab uses its own resource group, and you will run the cleanup command right after looking. A scale set is billed for the machines running; prices and free-account limits change over time — read the official pricing page, this lesson copies no numbers. Run block by block, not the whole file at once. You need Azure CLI signed in (<code>az login</code>) as in the <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lab setup lesson</a>.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 4.2 — run block by block, do NOT run the whole file at once. Signed in: az login
set -euo pipefail
RG="rg-labflow-vmss"
LOCATION="southeastasia"   # The region must have availability zones; check the Microsoft regions page and change if needed
# Dedicated resource group + owner/environment tags — one command deletes it at the end
az group create --name "$RG" --location "$LOCATION" --tags owner=cuong env=lab cost=hoc-tap
# Flexible scale set, 2 VMs spread across 3 zones, behind a Standard Load Balancer (created by az)
az vmss create --resource-group "$RG" --name vmss-labflow &#92;
  --orchestration-mode Flexible --image Ubuntu2204 &#92;
  --instance-count 2 --zones 1 2 3 --vm-sku Standard_B1s &#92;
  --admin-username azureuser --generate-ssh-keys &#92;
  --lb-sku Standard --tags owner=cuong env=lab cost=hoc-tap
# Which zone is each VM in?
az vm list --resource-group "$RG" --query "[].{name:name, zone:zones[0]}" --output table
# Autoscale rules: 2-4 VMs; add 1 VM when 5-minute average CPU &gt; 70, remove 1 when &lt; 30
az monitor autoscale create --resource-group "$RG" --name autoscale-labflow &#92;
  --resource vmss-labflow --resource-type Microsoft.Compute/virtualMachineScaleSets &#92;
  --min-count 2 --max-count 4 --count 2
az monitor autoscale rule create --resource-group "$RG" --autoscale-name autoscale-labflow &#92;
  --condition "Percentage CPU &gt; 70 avg 5m" --scale out 1
az monitor autoscale rule create --resource-group "$RG" --autoscale-name autoscale-labflow &#92;
  --condition "Percentage CPU &lt; 30 avg 5m" --scale in 1
# Pause autoscale first: otherwise idle CPU &lt; 30% lets the scale-in rule pull the count back to min (2) within minutes, undoing the manual change
az monitor autoscale update --resource-group "$RG" --name autoscale-labflow --enabled false
# Change the VM count by hand (set the desired count)
az vmss scale --resource-group "$RG" --name vmss-labflow --new-capacity 3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> (1) <code>az group create</code> returns JSON with <code>provisioningState: Succeeded</code>; (2) <code>az vmss create</code> runs for a few minutes then returns JSON describing the scale set; (3) the <code>az vm list</code> table has two rows with different values in the <code>zone</code> column (two of 1, 2, 3 — Azure picks them for you); (4) <code>az monitor autoscale create</code> and the two <code>rule create</code> commands return the setting JSON; (5) <code>az monitor autoscale update … --enabled false</code> returns JSON with <code>enabled: false</code>, and after <code>az vmss scale</code>, running <code>az vm list</code> again must show three machines; the new machine's zone is chosen by Azure. <strong>Done when:</strong> you see machines in at least two different zones and the count changes with the <code>scale</code> command. The lab sets <code>--vm-sku Standard_B1s</code> (1 vCPU per machine) on purpose: without it the CLI picks <code>Standard_D2s_v5</code> (2 vCPUs per machine), which costs more, and three machines need 6 vCPUs, easily over the quota of a free account. If <code>--image Ubuntu2204</code> or this size is unavailable in your region, read the error message, pick another size with the command from lesson 4.1 and put it in <code>--vm-sku</code>.</p></div>
<div class="callout warn"><p><strong>Why does the lab pause autoscale before the manual <code>scale</code>?</strong> The autoscale setting (min 2) is still on, and the lab machines are nearly idle so CPU is usually below 30%: the scale-in rule will pull the count back to 2 within a few minutes. If you run slowly you will see 2 machines and think the <code>scale</code> command is wrong, when the command was right and autoscale "corrected" it behind your back. Three options: pause autoscale as the lab does (safest), check right after the command, or set <code>--min-count 3</code> so the floor is at least the count you want. The same holds outside the lab: while autoscale is on, the rules decide the count, and a manual change lasts only until the next evaluation.</p></div>
<p>Clean up as soon as you finish (deletes the scale set, machines, disks, load balancer, IP, VNet and the autoscale rules):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# CLEAN UP: delete the whole resource group (VMs, disks, LB, IP, VNet, autoscale rules) with ONE command
az group delete --name "rg-labflow-vmss" --yes --no-wait
# verify: the command below should say the group no longer exists
az group exists --name "rg-labflow-vmss"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the delete command returns immediately (<code>--no-wait</code>), and a few minutes later <code>az group exists</code> prints <code>false</code>. <strong>Done when:</strong> it prints <code>false</code>; <code>true</code> means Azure is still deleting or the delete failed — wait and run it again.</p></div>
<p>Both scripts passed static checking with the real shellcheck (not run against Azure):</p>
<pre><code class="language-javascript">// Chạy THẬT: shellcheck trên các script lab của bài.
import { execFileSync, spawnSync } from 'node:child_process';
const v = execFileSync('shellcheck', ['--version'], { encoding: 'utf8' }).split('&#92;n').find((l) =&gt; l.startsWith('version:'));
console.log(&#96;shellcheck &#36;{v}&#96;);
for (const f of ['lab.sh', 'lab-don.sh']) {
  const r = spawnSync('shellcheck', [&#96;chay/azd-4-2-vmss/&#36;{f}&#96;], { encoding: 'utf8' });
  console.log(&#96;&#36;{f}: &#36;{r.status === 0 ? 'không cảnh báo' : 'CÓ cảnh báo&#92;n' + r.stdout}&#96;);
}</code></pre>
<div class="out">shellcheck version: 0.11.0
lab.sh: không cảnh báo
lab-don.sh: không cảnh báo</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — You changed the model but the old machines still run the old version.</strong> In <code>Manual</code> mode (the default of <code>az vmss create</code>, per the help above), changing the image or configuration applies only to new machines; old ones stay until you upgrade them (the <code>az vmss update</code> help points to <code>az vmss update-instances</code>). Result: "patched" on paper while half the machines are not. How to avoid it: choose the policy on purpose (Rolling for production with a real health signal) and check each machine's version after the change.</p></div>

<h3>For cuongthai.com (one VPS + Compose + scripts)</h3>
<p>cuongthai.com today runs on ONE VPS: no zones, no scale set, no autoscale. That is reasonable with small traffic, one operator and Cloudflare in front. The price is a single point of failure: if the VPS stops, the whole site stops, and every container swap has a gap. The 18/08/2026 incident is an example on the exact rolling theme: the backend image was built from the wrong Dockerfile, the build was green, the push was green, the swap was green, then the backend restarted endlessly and the API returned 502 for about seven minutes. With one machine, the "first batch" is the whole system, so no old machine carries the load. A scale set with a health probe would stop at the first batch and keep old machines serving (as in the simulation above); cuongthai.com currently compensates with a pre-push check and a post-deploy smoke test. When a scale set becomes worth it: when you must run two or more machines for an SLA, when load clearly rises and falls, or when a customer demands an uptime commitment. Before that, two VPSes behind a manual load balancer, or a platform with built-in rolling deploys (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 App Service</a>) is usually enough.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> you place two VMs in the same zone and the same fault domain? One shared hardware fault takes both down; you pay for two machines without the SLA improvement you expected.</li>
<li><strong>What if</strong> the app keeps sessions in process memory? The load balancer sends a request to another machine and the user is logged out; or a scale-in deletes the machine and the sessions vanish. Move sessions to Redis.</li>
<li><strong>What if</strong> a new machine takes 6 minutes to boot but load rises in 2 minutes? CPU-based rules cannot keep up; use a schedule profile or lower the scale-out threshold, and measure your image's real boot time.</li>
<li><strong>What if</strong> scale-out fails with an error like <code>QuotaExceeded</code> or "exceeding Total Regional Cores"? This is the most common reason autoscale "refuses to add machines". Each subscription has its own <strong>vCPU quota</strong> per region, and also per <em>VM family</em> (for example the D family, the E family), plus an overall cap for the region. Hypothetical example: you set <code>maximum</code> to 10 machines of 4 vCPU = 40 vCPU, but the quota left for that family in the region is 24 vCPU: the scale set stops at 6 machines even with CPU at 95%. What to do: check usage with <code>az vm list-usage --location &lt;region&gt;</code> (command name per Azure CLI, not run in this lesson), request a quota increase <em>before</em> the peak because approval is not instant, and alert when usage passes about 80% of quota.</li>
<li><strong>What if</strong> scale-in deletes exactly the machine that is doing important work? When removing machines, the <strong>scale-in policy</strong> decides which one goes. The real <code>az vmss create</code> help lists three values: <code>Default</code>, <code>NewestVM</code>, <code>OldestVM</code>. Per the docs, <code>Default</code> first keeps zones balanced (then fault domains) and only then picks within that group, so you cannot pick a specific machine yourself (check the scale-in policy page for details). If a machine runs a long job, or you are investigating an incident on it, use <strong>instance protection</strong>: <code>az vmss update … --instance-id &lt;id&gt; --protect-from-scale-in true</code> (the flag exists in the real help) so scale-in will not choose it. Remove the protection afterwards, otherwise a "protected" machine lives on and keeps costing money.</li>
<li><strong>What if</strong> the zones are no longer even? With 6 machines split 2-2-2 you add one to make 7: the new machine joins a zone and it becomes 3-2-2; losing the zone with 3 leaves 4, losing a zone with 2 leaves 5. So the <em>most populated</em> zone is the case to size for (exactly Part 3 above). The scale set tries to keep zones balanced when adding or removing; <code>--zone-balance</code> (real help: "force strictly even distribution") is stricter, at the price that adding a machine can fail when a zone has no room or is having an incident. Know the trade-off: strict balance is more even but can get stuck; loose balance adds machines more easily but may skew across zones.</li>
<li><strong>What if</strong> you <code>scale</code> by hand while autoscale is still on? The count can be pulled back to <code>minimum</code> (or pushed up by a rule) within minutes; see the callout in the lab section.</li>
<li><strong>What if</strong> the whole region has an incident? Zones cannot save you; you need multiple regions — an architecture topic covered in the cloud-architecture course (in preparation).</li>
</ul>

<h3>Incident corner: when "spreading machines" is not enough</h3>
<p>In February 2017 an S3 service incident in AWS's us-east-1 region affected many dependent services; AWS published an official description (link at the end). The lesson is not the technical detail but this: what failed was a SERVICE shared by the whole region, so systems that only spread machines across zones inside that region suffered too. Ask about your own system: if a region-wide shared service (storage, DNS, identity) stops, who is still running? That is when you think about multiple regions, and about rehearsing rather than only drawing diagrams.</p>
<p>Attacker's corner: autoscale turns "junk traffic" into "a bill" if there is no cap. Hypothetical: a bot floods the search page with heavy requests; CPU rises, the scale set adds machines up to <code>maximum</code>. If the cap is 40 machines, that month's bill is abnormally large, and the service still cannot cope if the bottleneck is the DB. Defense: a sensible cap, rate limiting in the layer in front (Front Door/WAF — <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">chapter 3</a>), daily cost alerts.</p>

<h3>How companies do it</h3>
<ul>
<li><strong>⚠ Quota before the peak</strong>: set <code>maximum</code> no higher than the vCPU quota left for the region/VM family, and check quota (<code>az vm list-usage</code>) several days <em>before</em> a peak (course registration, a sale). A quota increase takes time; a scale-out dying with <code>QuotaExceeded</code> at the busiest moment is a fully avoidable incident.</li>
<li><strong>Tags</strong>: scale sets, load balancers and disks carry owner/environment/cost tags to trace bills; after autoscale creates new machines, check with <code>az resource list</code> that the tags reached the machines (do not assume).</li>
<li><strong>Permissions</strong>: rights are assigned to a group at the resource group (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>); an intern usually gets only Reader or Contributor on one customer resource group. Changing machine counts in production normally goes through an approved pipeline, not by typing.</li>
<li><strong>Configuration as code</strong>: the scale set + autoscale are declared in Bicep/Terraform (chapter 10), not clicked together; threshold changes go through pull requests.</li>
<li><strong>Policy</strong>: Azure Policy can require tags, block expensive sizes or disallowed regions (check the current built-in policy names in the Azure portal).</li>
<li><strong>Monitoring</strong>: alerts when the scale set hits <code>maximum</code> or healthy machines drop below a threshold (chapter 7). Outsourcing customers often ask for "uptime" reports — you need real data.</li>
<li><strong>Traceability</strong>: link every model/image change to a work item and PR (chapter 8), because in an incident the first question is "who changed what, when".</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "How does an availability zone differ from an availability set?"</strong></p>
<p><em>Sample answer:</em> A zone is a separate data-center building inside a region, protecting against losing a building; an availability set spreads machines across fault domains and update domains inside one building, protecting against shared hardware failure and simultaneous maintenance. <em>Follow-up:</em> "How do the two SLAs differ?" (docs: 99.95% for spreading across fault domains, 99.99% for spreading across zones). <em>Common mistake:</em> claiming an availability set survives the loss of a whole building.</p>
<p><strong>2. (Intern/fresher) "How is a VM Scale Set like an AWS Auto Scaling group, and how is it different?"</strong></p>
<p><em>Sample answer:</em> Same idea: a group of identical machines that grows and shrinks; the difference is that in Azure the scaling rules are a separate autoscale setting resource, and there are two orchestration modes, Flexible and Uniform. <em>Follow-up:</em> "Why must the app be stateless?" (machines can be deleted at any time). <em>Common mistake:</em> thinking autoscale knows the app is broken; it only looks at the metrics you configured.</p>
<p><strong>3. (1–2 years) "A scale set keeps adding and removing machines — cause and fix?"</strong></p>
<p><em>Sample answer:</em> The scale-out and scale-in thresholds are too close (flapping): widen the gap, remove one machine at a time, use the same metric both ways, and remember Azure only defers scale-in, it does not check scale-out. <em>Follow-up:</em> "What is cooldown for?" (letting new machines take load before re-evaluating). <em>Common mistake:</em> only raising cooldown without fixing the thresholds.</p>
<p><strong>4. (3+ years) "Design an image upgrade for 40 production machines with no downtime."</strong></p>
<p><em>Sample answer:</em> Rolling upgrade with a real health extension/probe that reflects "the app is alive", small batches, stop when the unhealthy threshold is exceeded, the image built in a pipeline and tried in staging first, a way back to the old version, and a capacity check for losing a zone during the upgrade. <em>Follow-up:</em> "Is a probe that only checks the port open enough?" (no: check a health path that returns the right status once dependencies are ready). <em>Common mistake:</em> a probe so easy that broken machines still look "healthy".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run <code>02-sla-va-vung.mjs</code> after changing the Part 3 case array to <code>[8, 3]</code> and <code>[9, 3]</code> (the second number is the zone count); predict the machines remaining after a zone loss first, then run it to check. Remember: Azure has at most 3 zones per region, so do not try 4 zones — the program prints a "BỎ QUA" (skipped) line for that case.</li>
<li>Edit <code>autoscale.json</code>: change the scale-in threshold from 30 to 60 and re-run <code>03-autoscale.mjs</code>; explain why the scale-in at minute 9 changed.</li>
<li>Edit <code>rolling.json</code> to <code>"batchPercent": 50</code> and run <code>04-rolling-upgrade.mjs</code>; compare the machines serving after batch 1 with the 20% version.</li>
<li>Do the lab in "Step-by-step 2" on your own account (budget + alert first).</li>
<li>Clean up with <code>lab-don.sh</code> and check <code>az group exists</code>.</li>
</ol><p><strong>Done when:</strong> you predicted the result of the three edits before running (or can explain where you were wrong), saw machines in at least two zones, and <code>az group exists</code> prints <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Availability zone</span><span class="v">A data-center building separate in power, cooling and network inside a region.</span></div>
<div class="kv"><span class="k">Availability set</span><span class="v">A group of VMs spread over fault domains and update domains inside one building.</span></div>
<div class="kv"><span class="k">Fault domain</span><span class="v">Machines sharing hardware, which fail together.</span></div>
<div class="kv"><span class="k">Update domain</span><span class="v">Machines maintained at the same time; groups go in turns.</span></div>
<div class="kv"><span class="k">VM Scale Set</span><span class="v">A group of VMs created from one model, whose count can change.</span></div>
<div class="kv"><span class="k">Autoscale</span><span class="v">Rules that change the machine count by metric or schedule, in a separate resource.</span></div>
<div class="kv"><span class="k">Flapping</span><span class="v">Adding then removing machines repeatedly because two thresholds are too close.</span></div>
<div class="kv"><span class="k">Rolling upgrade</span><span class="v">Upgrading small batches, checking health, stopping if they fail.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>SLA depends on placement: a single VM, spread over fault domains (99.95%), spread over several zones (99.99%) — but shared points of failure (DB, release, regional service) stay outside the number.</li>
<li>Spreading must come with the check "if one zone dies is there still enough capacity?": six machines over three zones are enough, four over two are not.</li>
<li>Flexible scale sets are the recommended mode; autoscale rules are a separate resource with min/max/default, scaling out when ANY rule is true and in only when ALL are true.</li>
<li>Keep a gap between the two thresholds and set <code>maximum</code> by budget; use schedule profiles for predictable load.</li>
<li>Rolling upgrade goes in batches, needs a real health signal and stops over the unhealthy threshold; Automatic may take every machine down at once.</li>
<li>The lab uses its own resource group and is cleaned with <code>az group delete</code>; one VPS + scripts is still enough for cuongthai.com until it needs two or more machines.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-orchestration-modes" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Scale set orchestration modes (Microsoft Learn)</span><span class="lc-sub">Flexible vs Uniform vs availability set, with the SLA table by placement.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/autoscale/autoscale-understanding-settings" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Understand autoscale settings</span><span class="lc-sub">Profiles, rules, cooldown, min/max/default: the source of this lesson's simulation.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-automatic-upgrade" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Automatic OS image upgrade</span><span class="lc-sub">Requirements, 20% batches, health signal and restore behaviour.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure service comparison (Microsoft)</span><span class="lc-sub">The official table: what Auto Scaling group and Availability Zone map to in Azure.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS: description of the S3 incident in us-east-1</span><span class="lc-sub">An example of a region-wide service incident — why zone spreading is not everything.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Availability &amp; scale (sẵn sàng và mở rộng)</span>
<h2>Một máy ảo thì sớm muộn cũng có ngày ngừng: đặt máy rải qua zone và để scale set tự thêm bớt</h2>
<p class="lead">Bài này dạy cách Azure giữ ứng dụng sống khi một máy, một giá đỡ hoặc cả một toà nhà trung tâm dữ liệu gặp sự cố: availability zone (vùng sẵn sàng), availability set (bộ sẵn sàng), và VM Scale Sets (bộ máy ảo co giãn) với tự co giãn (autoscale) và nâng cấp cuốn chiếu (rolling upgrade). Học xong, bạn đọc được vì sao phần trăm SLA phụ thuộc cách đặt máy, viết được luật co giãn theo CPU và theo lịch, và dựng một scale set rải 3 zone trong resource group riêng rồi xoá bằng một lệnh.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">Cloud AWS 5.2 — Auto Scaling group</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">0.3 — Hạ tầng toàn cầu (region, Availability Zone)</a>: Auto Scaling group (ASG) giữ số máy EC2 trong khoảng min–max theo luật, Availability Zone là cụm trung tâm dữ liệu tách biệt trong một region. Bài này KHÔNG dạy lại khái niệm đó; chỉ chỉ ra chỗ Azure khác: tên gọi, hai lớp "fault domain/update domain", và việc luật co giãn nằm ở một tài nguyên riêng (autoscale setting) chứ không nằm trong scale set.</p></div>
<p>Nền về máy ảo (cỡ máy, đĩa, dừng và giải phóng) nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">bài 4.1</a> của khoá này.</p>

<h3>Tuần đầu thực tập: "app chỉ có một máy, em lo được không?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án chạy trên Azure. Mentor kể: tuần trước Azure gửi thông báo bảo trì cho một VM, máy khởi động lại, ứng dụng ngừng vài phút giữa giờ làm việc, khách hỏi tại sao. Mentor giao: "Em xem cách đặt máy để lần sau khỏi ngừng." Bạn cần trả lời được ba câu: máy đang nằm ở đâu (một mình hay có bạn)? Nếu một giá đỡ, một toà nhà hỏng thì sao? Và khi khách vào đông, ai thêm máy? Ba câu đó chính là ba phần của bài: <strong>cách đặt máy</strong>, <strong>tự co giãn</strong>, <strong>nâng cấp không ngừng</strong>.</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho sẵn sàng và co giãn</h3>
<p>Bảng chính thức của Microsoft nằm ở trang <em>aws-professional</em> (link cuối bài). Phần liên quan bài này:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS (đã học)</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Toà nhà trung tâm dữ liệu tách biệt trong một vùng</td><td>Availability Zone</td><td>Availability zone</td><td>Cùng ý. Azure đánh số 1, 2, 3 và tài liệu ghi mỗi vùng hỗ trợ có ba zone. Số zone là số logic theo subscription của bạn (kiểm trang tài liệu nếu cần ghép zone giữa hai subscription)</td></tr>
<tr><td>Tránh hỏng cùng lúc trong một toà</td><td>Placement group kiểu spread</td><td>Availability set với fault domain / update domain</td><td>Azure có hai trục: fault domain (hỏng phần cứng chung) và update domain (bảo trì lần lượt)</td></tr>
<tr><td>Nhóm máy tự co giãn</td><td>Auto Scaling group</td><td>Virtual Machine Scale Set (VMSS)</td><td>Scale set lo "nhóm máy giống nhau"; <strong>luật co giãn</strong> là tài nguyên riêng (<code>az monitor autoscale</code>)</td></tr>
<tr><td>Mẫu máy để sinh bản sao</td><td>Launch template</td><td>Scale set model (mô hình của scale set)</td><td>Đổi model rồi cho các máy cũ lên model mới theo "upgrade policy"</td></tr>
<tr><td>Cân tải</td><td>ALB / NLB</td><td>Azure Load Balancer (tầng 4) hoặc Application Gateway (tầng 7)</td><td>Chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">chương 3</a>; scale set gắn vào pool phía sau</td></tr>
<tr><td>Thay máy cũ bằng ảnh mới</td><td>Instance refresh</td><td>Rolling upgrade / automatic OS image upgrade</td><td>Cần "đầu dò sức khoẻ" để biết máy mới khoẻ chưa</td></tr>
<tr><td>Luật co giãn theo lịch</td><td>Scheduled action</td><td>Profile theo ngày cố định hoặc lặp lại (recurrence)</td><td>Một autoscale setting chứa nhiều profile</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 1 — để CLI tự kể các tham số quan trọng</h3>
<p>Bước này không cần tài khoản Azure: <code>az … --help</code> chỉ đọc mô tả có sẵn trong công cụ. Chương trình dưới trích vài tuỳ chọn của <code>az vmss create</code>, <code>az vm availability-set create</code> và <code>az monitor autoscale rule create</code> (chạy thật với Azure CLI 2.93.0 trên máy soạn; không đăng nhập, không gọi mạng).</p>
<pre><code class="language-javascript">// Chạy THẬT: az ... --help (Azure CLI 2.93.0), không đăng nhập, không gọi mạng.
import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong' };
const help = (args) =&gt; execFileSync('az', [...args, '--help'], { env, encoding: 'utf8' });
const gom = (s) =&gt; s.replace(/&#92;s+/g, ' ').trim();
function tuyChon(text, ten, dai = 240) {
  const lines = text.split('&#92;n'); const i = lines.findIndex((l) =&gt; new RegExp(&#96;^&#92;&#92;s+&#36;{ten}(&#92;&#92;s|$)&#96;).test(l));
  if (i &lt; 0) return &#96;&#36;{ten}: (không thấy)&#96;;
  let blk = lines[i]; for (let j = i + 1; j &lt; lines.length &amp;&amp; /^&#92;s{30,}&#92;S/.test(lines[j]); j++) blk += ' ' + lines[j];
  return gom(blk).replace(/ See https.*$/, '').slice(0, dai);
}
const vmss = help(['vmss', 'create']);
console.log('== az vmss create');
for (const t of ['--zones', '--upgrade-policy-mode', '--instance-count']) console.log(tuyChon(vmss, t));
console.log(tuyChon(vmss, '--orchestration-mode', 600));
console.log(tuyChon(vmss, '--vm-sku'));
const aset = help(['vm', 'availability-set', 'create']);
console.log('== az vm availability-set create');
for (const t of ['--platform-fault-domain-count', '--platform-update-domain-count']) console.log(tuyChon(aset, t));
const rule = help(['monitor', 'autoscale', 'rule', 'create']);
console.log('== az monitor autoscale rule create');
for (const t of ['--cooldown', '--scale']) console.log(tuyChon(rule, t));
const ru = help(['vmss', 'rolling-upgrade']);
console.log('== az vmss rolling-upgrade');
console.log(gom(ru.split('&#92;n').filter((l) =&gt; /^&#92;s+(start|cancel|get-latest)&#92;s/.test(l) || /^&#92;s{10,}&#92;S/.test(l)).join(' ')).slice(0, 400));</code></pre>
<div class="out">== az vmss create
--zones -z : Space-separated list of availability zones into which to provision the resource.
--upgrade-policy-mode : Specify the mode of an upgrade to virtual machines in the scale set. Allowed values: Automatic, Manual, Rolling. Default: manual.
--instance-count : Number of VMs in the scale set. Default: 2.
--orchestration-mode : Choose how virtual machines are managed by the scale set. In Uniform mode, you define a virtual machine model and Azure will generate identical instances based on that model. In Flexible mode, you manually create and add a virtual machine of any configuration to the scale set or generate identical instances based on virtual machine model defined for the scale set. Allowed values: Flexible, Uniform. Default: Flexible.
--vm-sku : Size of VMs in the scale set. Default to "Standard_D2s_v5".
== az vm availability-set create
--platform-fault-domain-count : Fault Domain count. Default: 2.
--platform-update-domain-count : Update Domain count. If unspecified, the server will pick the most optimal number like 5.
== az monitor autoscale rule create
--cooldown : The number of minutes that must elapse before another scaling event can occur. Default: 5.
--scale [Required] : The direction and amount to scale.
== az vmss rolling-upgrade
cancel : Cancel the current virtual machine scale set rolling upgrade. get-latest : Get the status of the latest virtual machine scale set rolling upgrade. start : Start a rolling upgrade to move all virtual machine scale set instances to the latest available Platform Image OS version. Instances which are already running the latest available OS version are not affected.</div>
<p>Ba điều đáng nhớ từ output thật: (1) <code>--orchestration-mode</code> có hai giá trị <code>Flexible</code> và <code>Uniform</code>, mặc định <code>Flexible</code>; (2) <code>--upgrade-policy-mode</code> có <code>Automatic</code>, <code>Manual</code>, <code>Rolling</code>, mặc định <code>manual</code>; (3) availability set có <code>--platform-fault-domain-count</code> mặc định 2. Số cooldown mặc định của rule tự co giãn là 5 phút.</p>

<h3>Liên tưởng: khu chung cư có nhiều toà</h3>
<p>Hình dung một khu chung cư (<strong>region</strong>) có ba toà nhà (<strong>availability zone</strong>), mỗi toà có điện, nước, mạng riêng. Trong mỗi toà có nhiều tủ điện tầng (<strong>fault domain</strong>: nhóm máy dùng chung phần cứng như nguồn, switch). Ban quản lý đi bảo trì từng nhóm một, không cắt cả toà cùng lúc (<strong>update domain</strong>). Nếu cả cửa hàng của bạn chỉ có một quầy trong một toà, mất điện toà đó là đóng cửa. Nếu bạn mở quầy ở cả ba toà, mất một toà vẫn còn hai quầy bán. Còn <strong>scale set</strong> là đội nhân viên thời vụ: thêm người khi đông, cho về khi vắng, và mọi người mặc cùng đồng phục (cùng ảnh máy).</p>

<h3>Máy nằm ở đâu: region → zone → fault domain → máy</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Region (vùng)</span><span class="lz-v">cả khu vực địa lý, ví dụ Southeast Asia; sự cố cả vùng hiếm nhưng có thật</span></div>
<div class="lz-layer"><span class="lz-k">Availability zone 1 / 2 / 3</span><span class="lz-v">các toà tách biệt về điện, làm mát, mạng — sập một toà, hai toà kia còn</span></div>
<div class="lz-layer"><span class="lz-k">Fault domain</span><span class="lz-v">nhóm máy dùng chung phần cứng (nguồn, switch) trong một toà — hỏng cùng nhau</span></div>
<div class="lz-layer"><span class="lz-k">Update domain</span><span class="lz-v">nhóm máy được Azure bảo trì cùng lúc; các nhóm bảo trì lần lượt</span></div>
<div class="lz-layer"><span class="lz-k">Máy ảo</span><span class="lz-v">chỗ ứng dụng của bạn chạy; đặt càng "rải" càng ít khi cùng chết</span></div>
</div>

<h3>Ba cách đặt máy và SLA đi kèm</h3>
<p>SLA (Service Level Agreement — cam kết mức dịch vụ) là con số Microsoft hứa, và con số đó <em>phụ thuộc cách bạn đặt máy</em>. Số liệu dưới đây lấy từ trang tài liệu chính thức về scale set orchestration modes và trang availability (đọc ngày 09/12/2026):</p>
<table>
<thead><tr><th>Cách đặt</th><th>SLA theo tài liệu</th><th>Hiểu thế nào</th></tr></thead>
<tbody>
<tr><td>Một VM đơn lẻ</td><td>trang availability không ghi số; xem trang SLA for Virtual Machines</td><td>Không có bạn dự phòng; bảo trì hoặc lỗi máy là ngừng</td></tr>
<tr><td>Các VM trong availability set, hoặc scale set Flexible rải qua fault domain</td><td>99,95%</td><td>Rải qua nhiều giá đỡ trong cùng một toà</td></tr>
<tr><td>Scale set Flexible rải qua nhiều zone</td><td>99,99%</td><td>Rải qua nhiều toà</td></tr>
</tbody>
</table>
<p>Đổi ra phút để cảm được: một tháng 30 ngày có 43.200 phút. Phần A bên dưới tính thẳng, và thêm hai điều tài liệu SLA không nói thay bạn: <strong>(a)</strong> xác suất ghép khi các phần hỏng độc lập, <strong>(b)</strong> số máy còn lại khi mất một zone.</p>

<h3>Phần A — Từ phần trăm ra phút, và vì sao "rải" đáng giá</h3>
<p>Chương trình dưới là <strong>mô phỏng toán học</strong>, không phải phép đo Azure. Phần 1 đổi SLA ra phút. Phần 2 dùng hai con số <em>giả định</em> (một VM sống 99,9%, một zone sống 99,95%; KHÔNG phải SLA) để so bốn cách đặt máy với công thức xác suất, giả định các lỗi độc lập. Phần 3 hỏi: cần 4 máy để chịu tải, nếu mất zone đông nhất còn bao nhiêu?</p>
<pre><code class="language-javascript">// MÔ PHỎNG toán học — không đo Azure thật. Số a, z là GIẢ ĐỊNH để minh hoạ, KHÔNG phải SLA.
const PHUT_THANG = 30 * 24 * 60; // tháng 30 ngày
const mat = (avail) =&gt; ((1 - avail) * PHUT_THANG);
const pct = (x) =&gt; (x * 100).toFixed(4) + '%';
console.log('MÔ PHỎNG (không phải Azure thật) — công thức xác suất, giả định các lỗi độc lập');
console.log('');
console.log('Phần 1 — phần trăm SLA đổi ra phút ngừng tối đa trong tháng 30 ngày (43200 phút)');
for (const s of [99.9, 99.95, 99.99]) console.log(&#96;SLA &#36;{s}% -&gt; được phép ngừng &#36;{mat(s / 100).toFixed(2)} phút/tháng&#96;);
console.log('');
const a = 0.999, z = 0.9995;
console.log(&#96;Phần 2 — giả định: một VM sống &#36;{pct(a)}, một vùng (zone) sống &#36;{pct(z)}&#96;);
const A1 = z * a;
const A2same = z * (1 - (1 - a) ** 2);
const A2zones = 1 - (1 - z * a) ** 2;
const A3zones = 1 - (1 - z * a) ** 3;
for (const [ten, v] of [['1 VM, 1 zone', A1], ['2 VM cùng 1 zone', A2same], ['2 VM ở 2 zone', A2zones], ['3 VM ở 3 zone', A3zones]])
  console.log(&#96;&#36;{ten.padEnd(18)} -&gt; &#36;{pct(v)}  (~&#36;{mat(v).toFixed(2)} phút/tháng)&#96;);
console.log('');
console.log('Phần 3 — cần 4 VM để chịu tải; một zone sập thì còn lại bao nhiêu?');
function conLai(n, zones) {
  const chia = Array.from({ length: zones }, (_, i) =&gt; Math.floor(n / zones) + (i &lt; n % zones ? 1 : 0));
  const xauNhat = Math.min(...chia.map((c) =&gt; n - c));
  return { chia, xauNhat };
}
const TOI_DA_ZONE = 3; // Azure chỉ có tối đa 3 zone mỗi vùng
for (const [n, zs] of [[4, 1], [4, 2], [4, 3], [6, 2], [6, 3]]) {
  if (zs &gt; TOI_DA_ZONE) { console.log(&#96;&#36;{n} VM chia &#36;{zs} zone -&gt; BỎ QUA: Azure chỉ có tối đa &#36;{TOI_DA_ZONE} zone mỗi vùng&#96;); continue; }
  const { chia, xauNhat } = conLai(n, zs);
  console.log(&#96;&#36;{n} VM chia &#36;{zs} zone [&#36;{chia.join(',')}] -&gt; mất zone đông nhất còn &#36;{xauNhat} VM &#36;{xauNhat &gt;= 4 ? 'ĐỦ' : 'THIẾU'} (cần 4)&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — công thức xác suất, giả định các lỗi độc lập

Phần 1 — phần trăm SLA đổi ra phút ngừng tối đa trong tháng 30 ngày (43200 phút)
SLA 99.9% -&gt; được phép ngừng 43.20 phút/tháng
SLA 99.95% -&gt; được phép ngừng 21.60 phút/tháng
SLA 99.99% -&gt; được phép ngừng 4.32 phút/tháng

Phần 2 — giả định: một VM sống 99.9000%, một vùng (zone) sống 99.9500%
1 VM, 1 zone       -&gt; 99.8500%  (~64.78 phút/tháng)
2 VM cùng 1 zone   -&gt; 99.9499%  (~21.64 phút/tháng)
2 VM ở 2 zone      -&gt; 99.9998%  (~0.10 phút/tháng)
3 VM ở 3 zone      -&gt; 100.0000%  (~0.00 phút/tháng)

Phần 3 — cần 4 VM để chịu tải; một zone sập thì còn lại bao nhiêu?
4 VM chia 1 zone [4] -&gt; mất zone đông nhất còn 0 VM THIẾU (cần 4)
4 VM chia 2 zone [2,2] -&gt; mất zone đông nhất còn 2 VM THIẾU (cần 4)
4 VM chia 3 zone [2,1,1] -&gt; mất zone đông nhất còn 2 VM THIẾU (cần 4)
6 VM chia 2 zone [3,3] -&gt; mất zone đông nhất còn 3 VM THIẾU (cần 4)
6 VM chia 3 zone [2,2,2] -&gt; mất zone đông nhất còn 4 VM ĐỦ (cần 4)</div>
<p>Đọc kết quả: hai VM cùng một zone chỉ nhỉnh hơn một VM vì zone vẫn là điểm chết chung; hai VM ở hai zone cải thiện mạnh. Nhưng đừng tin con số 99,9998% như cam kết: giả định "độc lập" đã bỏ qua những thứ chung của cả hai máy (một bản phát hành lỗi, một cơ sở dữ liệu duy nhất, một load balancer). Phần 3 là bài học thực tế hơn: <strong>chia đều chưa đủ, phải tính "mất một zone thì còn đủ tải không"</strong>. Bốn máy chia hai zone mất một zone còn hai máy, thiếu; sáu máy chia ba zone (2-2-2) mất một zone còn bốn, đủ. Đó là lý do công ty thường đặt số máy tối thiểu là bội số của số zone và dư một phần.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em đã rải ba zone rồi, an toàn rồi".</strong> Rải máy chỉ che lỗi phần cứng/toà nhà. Nếu cả ba máy cùng ghi vào MỘT cơ sở dữ liệu một máy, cùng chạy MỘT bản phát hành lỗi, hoặc cả vùng gặp sự cố dịch vụ chung, ứng dụng vẫn ngừng. Zone là một lớp phòng thủ, không phải bảo hiểm tất cả. Cách tránh: liệt kê "điểm chết chung" của hệ thống (DB, DNS, secret, region) và ghi rõ cái nào chưa được rải.</p></div>

<h3>Availability set: còn nằm đâu trong bức tranh</h3>
<p><strong>Availability set</strong> là cách cũ hơn để tránh hỏng chung: bạn tạo một bộ rồi đặt VM vào bộ lúc tạo VM; Azure rải các VM qua fault domain và update domain. Trong CLI, <code>az vm availability-set create</code> có <code>--platform-fault-domain-count</code> (mặc định 2, theo help ở trên) và <code>--platform-update-domain-count</code> (nếu bỏ trống, máy chủ chọn số tối ưu, ví dụ 5). Nó chỉ rải trong MỘT toà, nên không chống được mất cả toà. Trang availability của Microsoft khuyên kết hợp load balancer với availability zone và scale set để có độ bền cao nhất. Khi gặp dự án cũ dùng availability set, đừng vội đập đi: hiểu nó đang che lỗi nào, rồi đề xuất chuyển sang zone khi vùng có hỗ trợ.</p>

<h3>VM Scale Sets: nhóm máy giống nhau do Azure quản lý</h3>
<p>Một <strong>VM Scale Set</strong> (VMSS) là một nhóm VM tạo từ cùng một mô hình (ảnh, cỡ máy, cấu hình), có thể thêm bớt số lượng. Khi tạo bạn chọn <strong>orchestration mode</strong> (kiểu điều phối): theo help thật ở trên, <code>Uniform</code> sinh các máy giống hệt từ một model; <code>Flexible</code> cho thêm máy cấu hình khác hoặc sinh máy từ model, và là mặc định. Trang tài liệu ghi Flexible là kiểu được khuyến nghị, và kiểu điều phối được chọn lúc tạo, không đổi sau đó. Vì vậy bài dùng Flexible.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Khách</span><span class="lz-t">Internet</span><span class="lz-d">gọi vào một địa chỉ công khai duy nhất</span></div>
<div class="lz-step"><span class="lz-k">Cân tải</span><span class="lz-t">Load Balancer (Standard)</span><span class="lz-d">chia request cho máy khoẻ trong pool</span></div>
<div class="lz-step"><span class="lz-k">Scale set</span><span class="lz-t">VM zone 1 · zone 2 · zone 3</span><span class="lz-d">các máy giống nhau; số máy do autoscale đặt</span></div>
<div class="lz-step"><span class="lz-k">Luật</span><span class="lz-t">Autoscale setting</span><span class="lz-d">đọc CPU, đặt lại số máy trong khoảng min–max</span></div>
</div>
<p>Hệ quả cho code của bạn: máy có thể bị thêm hoặc xoá bất cứ lúc nào, nên ứng dụng phải <strong>không giữ trạng thái trong máy</strong>. Với Cường (Node.js): session nằm trong Redis chứ không nằm trong bộ nhớ tiến trình, ảnh tải lên đi vào Blob/R2 chứ không ghi vào đĩa máy, tác vụ chạy lâu không phụ thuộc một tiến trình cố định. Nếu ứng dụng giữ trạng thái trong máy, thêm máy chỉ nhân bản lỗi.</p>

<h3>Tự co giãn: luật nằm ở một tài nguyên riêng</h3>
<p>Autoscale (tự co giãn) ở Azure là một tài nguyên (<em>autoscale setting</em>) trỏ vào scale set, gồm các <strong>profile</strong> (hồ sơ). Theo tài liệu "Understand autoscale settings" (đọc 09/12/2026): có ba loại profile — mặc định (chỉ một), ngày cố định (chạy một lần), và lặp lại (recurrence, đến lúc profile kế tiếp bắt đầu); thứ tự xét là ngày cố định, rồi lặp lại, rồi mặc định; mỗi setting có tối đa 20 profile, mỗi profile tối đa 10 rule. Mỗi profile có <code>minimum</code>, <code>maximum</code>, <code>default</code> (số máy). Tác vụ co giãn chạy mỗi 30–60 giây tuỳ loại tài nguyên.</p>
<p>Cách các rule kết hợp là chỗ dễ nhầm: nếu nhiều rule <em>thêm máy</em> cùng kích hoạt, autoscale chọn mức công suất cao nhất; nhưng chỉ <em>bớt máy</em> khi <strong>tất cả</strong> rule bớt máy cùng kích hoạt, và chọn kết quả bớt ít nhất. Thiên về an toàn: thêm dễ, bớt khó. Cooldown được tính riêng cho từng rule.</p>
<p>Dưới đây là cấu hình luật của bài (tệp <code>autoscale.json</code> là định dạng đơn giản của riêng bài này, đủ để mô phỏng; không phải JSON thật của ARM):</p>
<pre><code class="language-json">{
  "name": "labflow-vmss-autoscale",
  "profiles": [
    {
      "name": "gio-hanh-chinh",
      "capacity": { "minimum": 2, "maximum": 6, "default": 2 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "metric": "Percentage CPU", "operator": "&gt;", "threshold": 70, "cooldownMin": 5 },
        { "id": "vao-cpu-thap", "direction": "in", "by": 1, "metric": "Percentage CPU", "operator": "&lt;", "threshold": 30, "cooldownMin": 5 }
      ]
    }
  ]
}</code></pre>
<p>Chương trình mô phỏng đọc tệp trên và chạy theo quy tắc trong tài liệu: thêm khi BẤT KỲ rule thêm nào đúng, bớt khi TẤT CẢ rule bớt đúng, tôn trọng cooldown và min/max, và <strong>kiểm "flapping"</strong>: trước khi bớt, ước lượng CPU sau khi bớt; nếu sẽ lại kích hoạt rule thêm thì bỏ qua lần bớt đó (đúng như trang "autoscale flapping": tài liệu nói autoscale có thể bỏ qua hành động hoặc bớt ít hơn, và chỉ kiểm cho việc bớt, không kiểm cho việc thêm). Mô phỏng này BỎ QUA: lấy mẫu số liệu thật, thời gian khởi động máy, và ước lượng chính xác của Azure.</p>
<pre><code class="language-javascript">  tai.forEach((tong, phut) =&gt; {
    const cpu = tong / vm; let qd = 'giữ';
    if (cho &gt; 0) { qd = &#96;chờ cooldown (&#36;{cho})&#96;; cho--; }
    else if (outR.some((r) =&gt; hit(r, cpu))) {
      const moi = Math.min(maximum, vm + outR[0].by);
      if (moi === vm) qd = 'đã chạm max'; else { qd = &#96;RA &#36;{vm}-&gt;&#36;{moi}&#96;; su.push(qd); vm = moi; cho = outR[0].cooldownMin; }
    } else if (inR.every((r) =&gt; hit(r, cpu))) {
      const moi = Math.max(minimum, vm - inR[0].by); const du = tong / moi;
      if (moi === vm) qd = 'đã chạm min';
      else if (flapCheck &amp;&amp; outR.some((r) =&gt; hit(r, du))) qd = &#96;bỏ qua rút (sau rút CPU ~&#36;{du.toFixed(0)} sẽ bật rule ra)&#96;;
      else { qd = &#96;VÀO &#36;{vm}-&gt;&#36;{moi}&#96;; su.push(qd); vm = moi; cho = inR[0].cooldownMin; }
    }</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — quy tắc theo learn.microsoft.com/azure/azure-monitor/autoscale/autoscale-understanding-settings và autoscale-flapping
== Kịch bản 1: ngưỡng rộng (ra &gt; 70, vào &lt; 30), cooldown 5 phút, tải đề bài (tổng "CPU-VM", không đo)
phút | CPU(tb) | VM | quyết định
   0 |      20 |  2 | đã chạm min
   1 |      40 |  2 | giữ
   2 |      85 |  3 | RA 2-&gt;3
   3 |      60 |  3 | chờ cooldown (5)
   4 |      59 |  3 | chờ cooldown (4)
   5 |      53 |  3 | chờ cooldown (3)
   6 |      50 |  3 | chờ cooldown (2)
   7 |      40 |  3 | chờ cooldown (1)
   8 |      33 |  3 | giữ
   9 |      23 |  2 | VÀO 3-&gt;2
  10 |      25 |  2 | chờ cooldown (5)
  11 |      20 |  2 | chờ cooldown (4)
  12 |      20 |  2 | chờ cooldown (3)
  13 |      20 |  2 | chờ cooldown (2)
  14 |      20 |  2 | chờ cooldown (1)
== Kịch bản 2: ngưỡng HẸP (ra &gt; 70, vào &lt; 68), tải không đổi, 40 phút
có kiểm flapping      : 1 lần đổi số máy; cuối cùng 3 VM
KHÔNG kiểm (so sánh)  : 7 lần đổi số máy; cuối cùng 3 VM</div>
<p>Kịch bản 1 cho thấy một đợt tải tăng: phút 2 CPU vượt 70 nên thêm 1 máy, rồi chờ cooldown, và phút 9 CPU rơi dưới 30 nên bớt về 2. Kịch bản 2 là bài học về <strong>khoảng cách giữa hai ngưỡng</strong>: ngưỡng thêm 70 và ngưỡng bớt 68 sát nhau; không kiểm thì scale set đổi số máy 7 lần trong 40 phút với cùng một tải, có kiểm chỉ đổi 1 lần. Tài liệu cũng khuyên giữ khoảng cách đủ rộng giữa các ngưỡng (ví dụ của họ: thêm ở 600, bớt dưới 400). Con số 7 và 1 là kết quả của chương trình trên tải đề bài, không phải đo thật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc số liệu</span><span class="lz-d">CPU trung bình qua cửa sổ thời gian (ví dụ 5 phút)</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">So rule</span><span class="lz-d">thêm: bất kỳ rule đúng; bớt: mọi rule đúng</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kiểm flapping</span><span class="lz-d">trước khi bớt, ước lượng có bật lại rule thêm không</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kẹp min/max + cooldown</span><span class="lz-d">không vượt trần, không đổi liên tục</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Đặt số máy</span><span class="lz-d">scale set thêm/xoá máy; rồi quay lại bước 1</span></div>
</div>
<p><strong>Theo lịch</strong> (đề cương nêu "theo CPU/lịch"): thêm một profile lặp lại (recurrence) cho giờ cao điểm, ví dụ đặt <code>minimum</code> cao hơn trong giờ hành chính các ngày trong tuần để máy có sẵn trước khi người dùng vào, thay vì chờ CPU tăng rồi mới thêm. CPU là tín hiệu <em>trễ</em>: máy mới cần thời gian khởi động, nên lịch hợp với tải đoán trước được (giờ làm việc, kỳ đăng ký môn), CPU hợp với tải bất ngờ. Khoá <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Vận hành hệ thống lớn 2.3</a> bàn sâu về tín hiệu, thời gian khởi động và tăng máy trước sự kiện.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên đặt trần <code>maximum</code> hoặc để trần quá cao.</strong> Autoscale làm đúng điều bạn bảo: nếu một đợt truy cập rác (bot, tấn công) đẩy CPU cao liên tục, scale set sẽ thêm máy tới trần và hoá đơn tăng theo. Đặt <code>maximum</code> theo ngân sách bạn chịu được, bật cảnh báo chi phí ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>, và nhớ rằng phòng chống tấn công làm ở lớp khác (sẽ học kỹ ở khoá chống DDoS), không bằng cách "thêm máy mãi". Trần cũng phải <em>thực tế</em> với quota vCPU của subscription (xem "Nếu… thì sao?" bên dưới): đặt <code>maximum</code> cao hơn quota thì trên giấy co giãn tới 20 máy nhưng thực tế dừng sớm.</p></div>

<h3>Nâng cấp ảnh cuốn chiếu: thay từng lô, dừng khi lô đầu hỏng</h3>
<p>Mục này có <strong>hai thứ hay bị gộp làm một</strong>. Tách ra trước khi đọc tiếp:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Upgrade policy (chính sách nâng cấp) — bạn đổi model</div><div class="lz-nsub">Bạn sửa model của scale set (ảnh mới, cấu hình mới). Policy <code>Automatic</code> / <code>Manual</code> / <code>Rolling</code> quyết định máy cũ lên model mới thế nào. Với <code>Rolling</code>, cỡ lô và ngưỡng do bạn đặt trong <code>rollingUpgradePolicy</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Automatic OS image upgrade (tự nâng ảnh hệ điều hành) — Microsoft ra ảnh mới</div><div class="lz-nsub">Bật tính năng này thì nhà phát hành ảnh ra bản mới là scale set tự được nâng, bạn không sửa model. Các con số cụ thể (lô ≤ 20%, chờ 5 phút, khôi phục đĩa cũ, dừng khi &gt; 20% không khoẻ) là hành vi ghi trong trang của tính năng này.</div></div></div>
</div>
<table>
<thead><tr><th></th><th>Upgrade policy (Rolling)</th><th>Automatic OS image upgrade</th></tr></thead>
<tbody>
<tr><td>Ai khởi động việc nâng?</td><td>Bạn, bằng cách đổi model (ảnh, extension, cấu hình)</td><td>Bản ảnh mới của nhà phát hành xuất hiện (cần version <code>latest</code>)</td></tr>
<tr><td>Cỡ lô, ngưỡng không khoẻ</td><td>Bạn đặt trong <code>rollingUpgradePolicy</code>: <code>maxBatchInstancePercent</code> (cỡ lô), <code>maxUnhealthyInstancePercent</code> (ngưỡng không khoẻ của cả scale set), <code>maxUnhealthyUpgradedInstancePercent</code> (ngưỡng trong số máy đã nâng), <code>pauseTimeBetweenBatches</code> (nghỉ giữa các lô)</td><td>Theo trang tính năng: lô ≤ 20%, tối thiểu một máy; dừng khi &gt; 20% máy đã nâng không khoẻ</td></tr>
<tr><td>Máy nâng xong mà không khoẻ</td><td>Tuỳ policy bạn đặt; có tuỳ chọn khôi phục các máy lỗi (<code>rollbackFailedInstancesOnPolicyBreach</code>, kiểm tài liệu bản API đang dùng)</td><td>Chờ tối đa 5 phút, mặc định khôi phục đĩa hệ điều hành cũ</td></tr>
</tbody>
</table>
<p>Tức là: "lô 20%, chờ 5 phút, khôi phục đĩa" <strong>không phải</strong> hành vi chung của mọi <code>Rolling</code>; đó là hành vi của tính năng tự nâng ảnh OS. Với <code>Rolling</code> khi bạn tự đổi model, các con số do bạn đặt (bài này không nêu giá trị mặc định vì chưa kiểm trang; xem <code>az vmss create --help</code> hoặc tài liệu rolling upgrade). Điểm chung của cả hai: nâng <em>theo lô</em>, <em>kiểm sức khoẻ</em>, <em>dừng khi quá ngưỡng</em> — đó là ý tưởng mô phỏng bên dưới.</p>
<h4>Ý 1 — Upgrade policy khi bạn đổi model</h4>
<p>Khi bạn đổi model của scale set (ảnh mới, bản vá hệ điều hành), các máy cũ phải lên bản mới. <strong>Upgrade policy</strong> có ba chế độ theo tài liệu: <code>Automatic</code> (có thể hạ tất cả máy cùng lúc; hợp môi trường dev/test), <code>Manual</code> (bạn chọn lúc nào nâng máy nào), <code>Rolling</code> (nâng theo lô; hợp production cần luôn giữ một số máy chạy). Rolling đòi có cách biết máy khoẻ: với scale set Flexible, phải dùng Application Health extension; với Uniform, dùng health probe của load balancer hoặc extension đó. Ví dụ: scale set 10 máy, bạn đặt <code>maxBatchInstancePercent</code> = 20 thì mỗi lô 2 máy; đặt 50 thì mỗi lô 5 máy, nhanh hơn nhưng khi ảnh hỏng thì mất nhiều máy hơn trong lô đầu.</p>
<h4>Ý 2 — Automatic OS image upgrade khi nhà phát hành ra ảnh mới</h4>
<p>Tài liệu "automatic OS image upgrade" ghi các điều kiện và hành vi của <em>riêng tính năng này</em>: thuộc tính phiên bản của ảnh phải là <code>latest</code>; nâng theo lô không quá 20% scale set cùng lúc (lô nhỏ nhất là một máy); chờ tối đa 5 phút để máy khoẻ lại, nếu không thì mặc định khôi phục đĩa hệ điều hành cũ; dừng nếu hơn 20% máy đã nâng báo không khoẻ; trước khi bắt đầu, tối đa 20% máy trong cả scale set được phép đang không khoẻ. Trang này ghi tính năng đó cho scale set Flexible đang ở dạng xem trước (preview) tại ngày đọc 09/12/2026: kiểm lại trang phát hành chính thức trước khi dựa vào nó trong production.</p>
<p>Chương trình dưới là <strong>mô phỏng</strong> ý chung của cả hai ý trên: đọc <code>rolling.json</code> (10 máy, lô 20% ≈ <code>maxBatchInstancePercent</code>, ngưỡng không khoẻ 20% ≈ <code>maxUnhealthyUpgradedInstancePercent</code>; hai số 20% chỉ là ví dụ của bài, không phải mặc định) và so ba tình huống. Nó BỎ QUA: thời gian chờ 5 phút, khôi phục đĩa, zone, và health extension thật.</p>
<pre><code class="language-json">{
  "instances": 10,
  "batchPercent": 20,
  "maxUnhealthyUpgradedPercent": 20,
  "oldImage": "ubuntu-24.04-bản-cũ",
  "newImage": "ubuntu-24.04-bản-mới"
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — nâng theo lô + dừng khi quá ngưỡng không khoẻ (kiểu rollingUpgradePolicy; số 20% là ví dụ)
-- Rolling (lô 2/10), bản mới KHOẺ
lô 1: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 2: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 3: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 4: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
lô 5: nâng 2 máy -&gt; đang phục vụ 10/10; không khoẻ trong số đã nâng: 0%
XONG: mọi máy đã ở bản mới
-- Rolling (lô 2/10), bản mới HỎNG
lô 1: nâng 2 máy -&gt; đang phục vụ 8/10; không khoẻ trong số đã nâng: 100%
DỪNG: 100% &gt; 20% -&gt; còn 8 máy chưa đụng tới, vẫn chạy bản cũ
-- Automatic (hạ cùng lúc), bản mới HỎNG
lô 1: nâng 10 máy -&gt; đang phục vụ 0/10; không khoẻ trong số đã nâng: 100%
DỪNG: 100% &gt; 20% -&gt; còn 0 máy chưa đụng tới, vẫn chạy bản cũ</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lô 1</span><span class="lz-t">Nâng 2/10 máy</span><span class="lz-d">8 máy cũ vẫn phục vụ; chờ kiểm sức khoẻ</span></div>
<div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">Máy mới khoẻ?</span><span class="lz-d">khoẻ → lô tiếp; không khoẻ quá ngưỡng → dừng</span></div>
<div class="lz-step"><span class="lz-k">Lô 2…5</span><span class="lz-t">Lặp tới hết</span><span class="lz-d">mỗi lô lại kiểm</span></div>
</div>
<p>Dòng cuối của output là bài học: với ảnh hỏng, <code>Rolling</code> dừng sau lô đầu (còn 8 máy cũ phục vụ), còn kiểu "hạ cùng lúc" (mô phỏng đúng cảnh <code>Automatic</code> hạ tất cả như tài liệu cảnh báo) không còn máy nào. Điều này liên quan trực tiếp tới việc deploy: xem phần cuongthai.com bên dưới.</p>

<h3>Chạy thử từng bước 2 — lab trên tài khoản của bạn (tốn tiền thật, dọn ngay)</h3>
<div class="callout danger"><p><strong>Trước khi chạy:</strong> đã có ngân sách + cảnh báo chi phí (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>), lab dùng resource group riêng, và bạn sẽ chạy lệnh dọn ngay sau khi xem xong. Scale set tính tiền theo số máy đang chạy; giá và hạn mức tài khoản miễn phí đổi theo thời gian — xem trang giá chính thức, bài không chép con số. Chạy từng khối, không chạy cả tệp một lần. Bạn cần Azure CLI đã đăng nhập (<code>az login</code>) như ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài dựng lab</a>.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 4.2 — chạy từng khối, KHÔNG chạy cả tệp một lần. Đã đăng nhập: az login
set -euo pipefail
RG="rg-labflow-vmss"
LOCATION="southeastasia"   # Vùng phải có availability zone; kiểm trang danh sách vùng của Microsoft rồi đổi nếu cần
# Resource group riêng + tag chủ sở hữu/môi trường — xoá một lệnh ở cuối
az group create --name "$RG" --location "$LOCATION" --tags owner=cuong env=lab cost=hoc-tap
# Scale set Flexible, 2 máy rải qua 3 zone, đứng sau Standard Load Balancer (az tạo kèm)
az vmss create --resource-group "$RG" --name vmss-labflow &#92;
  --orchestration-mode Flexible --image Ubuntu2204 &#92;
  --instance-count 2 --zones 1 2 3 --vm-sku Standard_B1s &#92;
  --admin-username azureuser --generate-ssh-keys &#92;
  --lb-sku Standard --tags owner=cuong env=lab cost=hoc-tap
# Mỗi máy nằm zone nào?
az vm list --resource-group "$RG" --query "[].{name:name, zone:zones[0]}" --output table
# Luật tự co giãn: 2–4 máy; ra thêm 1 máy khi CPU trung bình 5 phút &gt; 70, vào bớt 1 khi &lt; 30
az monitor autoscale create --resource-group "$RG" --name autoscale-labflow &#92;
  --resource vmss-labflow --resource-type Microsoft.Compute/virtualMachineScaleSets &#92;
  --min-count 2 --max-count 4 --count 2
az monitor autoscale rule create --resource-group "$RG" --autoscale-name autoscale-labflow &#92;
  --condition "Percentage CPU &gt; 70 avg 5m" --scale out 1
az monitor autoscale rule create --resource-group "$RG" --autoscale-name autoscale-labflow &#92;
  --condition "Percentage CPU &lt; 30 avg 5m" --scale in 1
# Tạm tắt autoscale: nếu không, CPU nhàn rỗi &lt; 30% sẽ làm rule bớt máy kéo số máy về min (2) sau vài phút, phá kết quả lệnh tay
az monitor autoscale update --resource-group "$RG" --name autoscale-labflow --enabled false
# Tự tay đổi số máy (đặt lại số máy mong muốn)
az vmss scale --resource-group "$RG" --name vmss-labflow --new-capacity 3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) <code>az group create</code> trả JSON có <code>provisioningState: Succeeded</code>; (2) <code>az vmss create</code> chạy vài phút rồi trả JSON mô tả scale set; (3) bảng <code>az vm list</code> có hai dòng và cột <code>zone</code> khác nhau (hai trong số 1, 2, 3 — Azure chọn zone cho bạn); (4) <code>az monitor autoscale create</code> và hai lệnh <code>rule create</code> trả JSON của setting; (5) <code>az monitor autoscale update … --enabled false</code> trả JSON có <code>enabled: false</code>, và sau <code>az vmss scale</code>, chạy lại <code>az vm list</code> phải thấy ba máy; zone của máy mới do Azure chọn. <strong>Đạt khi:</strong> bạn thấy máy ở ít nhất hai zone khác nhau và số máy đổi theo lệnh <code>scale</code>. Lab ghi rõ <code>--vm-sku Standard_B1s</code> (1 vCPU mỗi máy): bỏ cờ này thì CLI lấy <code>Standard_D2s_v5</code> (2 vCPU mỗi máy), đắt hơn và ba máy cần 6 vCPU, dễ vượt hạn mức của tài khoản miễn phí. Nếu <code>--image Ubuntu2204</code> hoặc cỡ máy này không có ở vùng của bạn, đọc thông báo lỗi, chọn cỡ khác bằng lệnh ở bài 4.1 rồi thay vào <code>--vm-sku</code>.</p></div>
<div class="callout warn"><p><strong>Vì sao lab tắt autoscale trước khi <code>scale</code> tay?</strong> Autoscale setting (min 2) vẫn đang bật, mà máy lab gần như nhàn rỗi nên CPU thường dưới 30%: rule bớt máy sẽ kéo số máy về lại 2 sau vài phút. Bạn chạy chậm sẽ thấy 2 máy và tưởng lệnh <code>scale</code> sai, trong khi lệnh đúng và autoscale đã "sửa lại" sau lưng bạn. Có ba cách: tạm tắt autoscale như trong lab (cách an toàn nhất), kiểm ngay sau lệnh, hoặc đặt <code>--min-count 3</code> để sàn cao hơn số máy bạn muốn. Ngoài lab cũng vậy: khi autoscale bật, số máy do luật quyết, đổi tay chỉ có tác dụng cho tới lần đánh giá kế tiếp.</p></div>
<p>Dọn dẹp ngay khi xong (xoá cả scale set, máy, đĩa, load balancer, IP, VNet và luật co giãn):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# DỌN: xoá cả resource group (VM, đĩa, LB, IP, VNet, luật co giãn) bằng MỘT lệnh
az group delete --name "rg-labflow-vmss" --yes --no-wait
# kiểm: lệnh dưới phải báo group không còn
az group exists --name "rg-labflow-vmss"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh xoá trả về ngay (<code>--no-wait</code>), vài phút sau <code>az group exists</code> in <code>false</code>. <strong>Đạt khi:</strong> in <code>false</code>; còn <code>true</code> nghĩa là Azure còn đang xoá hoặc xoá lỗi — chờ rồi chạy lại.</p></div>
<p>Hai script đã qua kiểm tra tĩnh bằng shellcheck thật (chưa chạy với Azure):</p>
<pre><code class="language-javascript">// Chạy THẬT: shellcheck trên các script lab của bài.
import { execFileSync, spawnSync } from 'node:child_process';
const v = execFileSync('shellcheck', ['--version'], { encoding: 'utf8' }).split('&#92;n').find((l) =&gt; l.startsWith('version:'));
console.log(&#96;shellcheck &#36;{v}&#96;);
for (const f of ['lab.sh', 'lab-don.sh']) {
  const r = spawnSync('shellcheck', [&#96;chay/azd-4-2-vmss/&#36;{f}&#96;], { encoding: 'utf8' });
  console.log(&#96;&#36;{f}: &#36;{r.status === 0 ? 'không cảnh báo' : 'CÓ cảnh báo&#92;n' + r.stdout}&#96;);
}</code></pre>
<div class="out">shellcheck version: 0.11.0
lab.sh: không cảnh báo
lab-don.sh: không cảnh báo</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đổi model xong, máy cũ vẫn chạy bản cũ.</strong> Ở chế độ <code>Manual</code> (mặc định của <code>az vmss create</code>, theo help ở trên), đổi ảnh hoặc cấu hình chỉ áp cho máy mới; máy cũ giữ nguyên cho tới khi bạn nâng chúng (help của <code>az vmss update</code> nhắc dùng <code>az vmss update-instances</code>). Kết quả: "đã vá" trên giấy mà một nửa máy chưa vá. Cách tránh: chọn chính sách có chủ đích (Rolling cho production có đầu dò sức khoẻ), kiểm lại phiên bản từng máy sau khi đổi.</p></div>

<h3>Với cuongthai.com (một VPS + Compose + script) thì sao</h3>
<p>cuongthai.com hôm nay chạy trên MỘT VPS: không zone, không scale set, không autoscale. Điều này hợp lý khi lưu lượng nhỏ, một người vận hành, và có Cloudflare phía trước. Cái giá là điểm chết duy nhất: VPS ngừng thì cả web ngừng, và mỗi lần tráo container có một khoảng hở. Sự cố 18/08/2026 là ví dụ đúng chủ đề rolling: ảnh backend dựng nhầm Dockerfile, build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút. Với một máy, "lô đầu" chính là toàn bộ hệ thống nên không có máy cũ nào đỡ. Một scale set có đầu dò sức khoẻ sẽ dừng ở lô đầu và vẫn còn máy cũ phục vụ (đúng như mô phỏng ở trên); cuongthai.com hiện bù bằng chốt kiểm trước khi đẩy và smoke-test sau deploy. Khi nào mới đáng dùng scale set: khi cần chạy từ hai máy trở lên vì SLA, khi tải lên xuống rõ rệt, hoặc khi khách hàng đòi cam kết thời gian hoạt động. Trước đó, hai VPS sau một load balancer thủ công hoặc một nền tảng có sẵn deploy cuốn chiếu (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 App Service</a>) thường đủ.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> bạn đặt hai VM nhưng cùng một zone và một fault domain? Một lỗi phần cứng chung hạ cả hai; bạn trả tiền hai máy mà SLA không tốt hơn mức bạn mong.</li>
<li><strong>Nếu</strong> ứng dụng lưu session trong bộ nhớ tiến trình? Load balancer chuyển request sang máy khác, người dùng bị đăng xuất; hoặc khi scale-in xoá máy, session biến mất. Đưa session ra Redis.</li>
<li><strong>Nếu</strong> máy mới mất 6 phút để khởi động còn tải tăng trong 2 phút? CPU không kịp; dùng profile theo lịch hoặc hạ ngưỡng thêm máy, và đo thời gian khởi động thật của ảnh bạn.</li>
<li><strong>Nếu</strong> scale-out thất bại với lỗi kiểu <code>QuotaExceeded</code> hoặc "vượt Total Regional Cores"? Đây là nguyên nhân phổ biến nhất khi autoscale "không chịu thêm máy". Mỗi subscription có <strong>quota vCPU</strong> riêng theo từng vùng, và còn theo từng <em>họ máy</em> (ví dụ họ D, họ E) cộng thêm một trần tổng cho vùng. Ví dụ giả định: bạn đặt <code>maximum</code> 10 máy cỡ 4 vCPU = 40 vCPU, nhưng quota họ máy đó trong vùng còn 24 vCPU: scale set dừng ở 6 máy dù CPU vẫn 95%. Cách làm: xem mức dùng bằng <code>az vm list-usage --location &lt;vùng&gt;</code> (tên lệnh theo Azure CLI, không chạy trong bài), xin tăng quota <em>trước</em> kỳ cao điểm vì duyệt không tức thì, và đặt cảnh báo khi dùng quá khoảng 80% quota.</li>
<li><strong>Nếu</strong> scale-in xoá đúng máy đang xử lý việc quan trọng? Khi bớt máy, <strong>scale-in policy</strong> quyết định máy nào bị xoá. Theo help của <code>az vmss create</code> có ba giá trị: <code>Default</code>, <code>NewestVM</code>, <code>OldestVM</code>. Theo tài liệu, <code>Default</code> ưu tiên giữ cân bằng giữa các zone (rồi fault domain) rồi mới chọn máy trong nhóm đó, nên bạn không tự chọn được máy cụ thể (kiểm trang scale-in policy để biết chi tiết). Nếu có máy đang chạy tác vụ dài, hoặc máy bạn đang điều tra sự cố, dùng <strong>instance protection</strong>: <code>az vmss update … --instance-id &lt;id&gt; --protect-from-scale-in true</code> (cờ có trong help thật) để máy đó không bị scale-in chọn. Bảo vệ xong nhớ gỡ, kẻo máy "được bảo vệ" tồn tại mãi và tốn tiền.</li>
<li><strong>Nếu</strong> các zone không còn đều nhau? Với 6 máy chia 2-2-2 bạn thêm một máy lên 7, máy mới vào một zone và thành 3-2-2; nếu mất zone có 3 máy còn 4, mất zone có 2 máy còn 5. Tức là mất zone <em>đông nhất</em> mới là trường hợp tính tải (đúng Phần 3 ở trên). Scale set cố cân bằng zone khi thêm bớt máy; <code>--zone-balance</code> (help thật: "ép chia đều tuyệt đối") chặt hơn, đổi lại thêm máy có thể thất bại khi một zone hết chỗ hoặc đang sự cố. Hiểu đánh đổi: cân bằng chặt thì đều hơn nhưng dễ kẹt; cân bằng lỏng thì thêm máy dễ hơn nhưng có thể lệch zone.</li>
<li><strong>Nếu</strong> bạn <code>scale</code> tay khi autoscale vẫn bật? Số máy có thể bị kéo về <code>minimum</code> (hoặc lên theo rule) sau vài phút; xem callout trong phần lab.</li>
<li><strong>Nếu</strong> cả region có sự cố? Zone không cứu được; cần triển khai nhiều region — chủ đề kiến trúc, bàn ở khoá cloud-architecture (đang soạn).</li>
</ul>

<h3>Góc sự cố: khi "rải máy" vẫn không đủ</h3>
<p>Tháng 02/2017 một sự cố dịch vụ S3 ở vùng us-east-1 của AWS làm nhiều dịch vụ phụ thuộc bị ảnh hưởng; AWS công bố bản mô tả sự cố chính thức (link cuối bài). Bài học không nằm ở chi tiết kỹ thuật mà ở chỗ: thứ chung bị sập là một DỊCH VỤ của cả vùng, và các hệ thống chỉ rải máy qua zone trong vùng đó vẫn cùng chịu. Hãy tự hỏi với hệ thống của bạn: nếu một dịch vụ chung của vùng (lưu trữ, DNS, danh tính) ngừng, ai còn chạy? Đó là lúc nghĩ tới nhiều region, và tới việc diễn tập thay vì chỉ vẽ sơ đồ.</p>
<p>Góc kẻ xấu: autoscale biến "lưu lượng rác" thành "hoá đơn" nếu không có trần. Tình huống giả định: một bot gửi hàng loạt request nặng vào trang tìm kiếm; CPU tăng, scale set thêm máy tới trần <code>maximum</code>. Nếu trần là 40 máy, hoá đơn tháng đó lớn bất thường mà dịch vụ vẫn không sống nổi nếu nghẽn nằm ở DB. Phòng: trần hợp lý, rate limit ở lớp trước (Front Door/WAF — <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">chương 3</a>), cảnh báo chi phí theo ngày.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>⚠ Quota trước kỳ cao điểm</strong>: đặt <code>maximum</code> không vượt quota vCPU còn lại của vùng/họ máy, và kiểm quota (<code>az vm list-usage</code>) vài ngày <em>trước</em> kỳ cao điểm (mở đăng ký môn, đợt khuyến mãi). Xin tăng quota mất thời gian; scale-out chết vì <code>QuotaExceeded</code> đúng lúc đông nhất là sự cố hoàn toàn tránh được.</li>
<li><strong>Tag</strong>: scale set, load balancer, đĩa đều có tag chủ sở hữu/môi trường/chi phí để dò hoá đơn; sau khi autoscale sinh máy mới, kiểm bằng <code>az resource list</code> xem tag có xuống máy không (đừng giả định).</li>
<li><strong>Quyền</strong>: quyền gán cho group ở resource group (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>); intern thường chỉ được Reader hoặc Contributor ở một resource group của khách. Đổi số máy trên production thường phải qua pipeline có duyệt, không gõ tay.</li>
<li><strong>Cấu hình là mã</strong>: scale set + autoscale được khai báo trong Bicep/Terraform (chương 10), không tạo bằng chuột; thay đổi ngưỡng đi qua pull request.</li>
<li><strong>Policy</strong>: Azure Policy có thể bắt buộc tag, chặn cỡ máy đắt hoặc vùng không được phép (kiểm tên policy dựng sẵn hiện hành trong cổng Azure).</li>
<li><strong>Giám sát</strong>: cảnh báo khi scale set chạm <code>maximum</code> hoặc số máy khoẻ dưới ngưỡng (chương 7). Khách outsourcing hay hỏi báo cáo "thời gian hoạt động" — cần số liệu thật.</li>
<li><strong>Truy vết</strong>: mỗi lần đổi model/ảnh gắn work item và PR (chương 8), vì khi sự cố câu hỏi đầu tiên là "ai đổi gì lúc nào".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Availability zone khác availability set thế nào?"</strong></p>
<p><em>Trả lời mẫu:</em> Zone là các toà trung tâm dữ liệu tách biệt trong một vùng, tránh mất cả toà; availability set rải máy qua fault domain và update domain trong cùng một toà, tránh hỏng phần cứng chung và bảo trì cùng lúc. <em>Đào sâu:</em> "SLA hai cách khác nhau thế nào?" (tài liệu: 99,95% cho rải fault domain, 99,99% cho rải nhiều zone). <em>Lỗi hay gặp:</em> nói availability set chống được mất cả toà nhà.</p>
<p><strong>2. (Intern/fresher) "VM Scale Set giống Auto Scaling group ở AWS chỗ nào, khác chỗ nào?"</strong></p>
<p><em>Trả lời mẫu:</em> Cùng ý nhóm máy giống nhau tự thêm bớt; khác là luật co giãn ở Azure là tài nguyên autoscale setting riêng, và có hai kiểu điều phối Flexible/Uniform. <em>Đào sâu:</em> "Vì sao ứng dụng phải stateless?" (máy bị xoá bất kỳ lúc nào). <em>Lỗi hay gặp:</em> nghĩ autoscale tự biết ứng dụng hỏng; nó chỉ nhìn số liệu bạn cấu hình.</p>
<p><strong>3. (1–2 năm) "Scale set cứ thêm rồi bớt liên tục, nguyên nhân và cách sửa?"</strong></p>
<p><em>Trả lời mẫu:</em> Hai ngưỡng thêm/bớt quá sát (flapping): tăng khoảng cách ngưỡng, bớt một máy mỗi lần, dùng cùng một chỉ số cho cả hai chiều, và nhớ Azure chỉ trì hoãn việc bớt chứ không kiểm việc thêm. <em>Đào sâu:</em> "Cooldown để làm gì?" (cho máy mới kịp chịu tải trước khi đánh giá lại). <em>Lỗi hay gặp:</em> chỉ tăng cooldown mà không chỉnh ngưỡng.</p>
<p><strong>4. (3+ năm) "Thiết kế nâng cấp ảnh cho 40 máy production mà không ngừng dịch vụ."</strong></p>
<p><em>Trả lời mẫu:</em> Rolling upgrade với health extension/probe thật phản ánh "ứng dụng sống", lô nhỏ, dừng khi quá ngưỡng không khoẻ, ảnh dựng trong pipeline và thử ở môi trường staging trước, có đường quay lại bản cũ, và xét thêm capacity khi mất một zone giữa lúc nâng cấp. <em>Đào sâu:</em> "Đầu dò chỉ kiểm cổng mở có đủ không?" (không: nên kiểm đường dẫn sức khoẻ trả đúng mã sau khi phụ thuộc sẵn sàng). <em>Lỗi hay gặp:</em> đầu dò quá dễ nên máy hỏng vẫn "khoẻ".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại <code>02-sla-va-vung.mjs</code> sau khi đổi mảng trường hợp ở Phần 3 thành <code>[8, 3]</code> và <code>[9, 3]</code> (số thứ hai là số zone); tự đoán trước máy còn lại khi mất một zone, rồi chạy để kiểm. Nhớ: Azure chỉ có tối đa 3 zone mỗi vùng, nên đừng thử 4 zone — chương trình sẽ in dòng "BỎ QUA" cho trường hợp đó.</li>
<li>Sửa <code>autoscale.json</code>: đổi ngưỡng bớt từ 30 thành 60 và chạy lại <code>03-autoscale.mjs</code>; giải thích vì sao lần bớt ở phút 9 đổi.</li>
<li>Sửa <code>rolling.json</code> thành <code>"batchPercent": 50</code> và chạy <code>04-rolling-upgrade.mjs</code>; so số máy đang phục vụ ở lô 1 với bản 20%.</li>
<li>Làm lab ở "Chạy thử từng bước 2" trên tài khoản của bạn (ngân sách + cảnh báo trước).</li>
<li>Dọn bằng <code>lab-don.sh</code> và kiểm <code>az group exists</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn dự đoán đúng kết quả ba lần sửa trước khi chạy (hoặc giải thích được chỗ sai), thấy máy ở ít nhất hai zone, và <code>az group exists</code> in <code>false</code> sau dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Availability zone (vùng sẵn sàng)</span><span class="v">Toà trung tâm dữ liệu tách biệt về điện, làm mát, mạng trong một region.</span></div>
<div class="kv"><span class="k">Availability set (bộ sẵn sàng)</span><span class="v">Nhóm VM được rải qua fault domain và update domain trong cùng một toà.</span></div>
<div class="kv"><span class="k">Fault domain (miền lỗi)</span><span class="v">Nhóm máy dùng chung phần cứng, hỏng cùng nhau.</span></div>
<div class="kv"><span class="k">Update domain (miền cập nhật)</span><span class="v">Nhóm máy được bảo trì cùng lúc; các nhóm đi lần lượt.</span></div>
<div class="kv"><span class="k">VM Scale Set (bộ máy ảo co giãn)</span><span class="v">Nhóm VM tạo từ cùng một mô hình, thêm bớt số lượng được.</span></div>
<div class="kv"><span class="k">Autoscale (tự co giãn)</span><span class="v">Luật đổi số máy theo số liệu hoặc lịch, nằm ở tài nguyên riêng.</span></div>
<div class="kv"><span class="k">Flapping (dao động thêm–bớt)</span><span class="v">Thêm rồi bớt liên tục vì hai ngưỡng quá sát nhau.</span></div>
<div class="kv"><span class="k">Rolling upgrade (nâng cấp cuốn chiếu)</span><span class="v">Nâng từng lô nhỏ, kiểm sức khoẻ, dừng nếu hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>SLA phụ thuộc cách đặt máy: một VM đơn lẻ, rải fault domain (99,95%), rải nhiều zone (99,99%) — nhưng điểm chết chung (DB, release, dịch vụ vùng) vẫn nằm ngoài con số.</li>
<li>Rải máy phải kèm phép tính "mất một zone còn đủ tải không": sáu máy ba zone đủ, bốn máy hai zone thì không.</li>
<li>Scale set Flexible là kiểu khuyến nghị; luật autoscale là tài nguyên riêng với min/max/default, thêm khi BẤT KỲ rule đúng, bớt khi TẤT CẢ đúng.</li>
<li>Giữ khoảng cách giữa hai ngưỡng và đặt <code>maximum</code> theo ngân sách; dùng profile theo lịch cho tải đoán trước được.</li>
<li>Rolling upgrade nâng theo lô, cần đầu dò sức khoẻ thật, dừng khi quá ngưỡng không khoẻ; Automatic có thể hạ tất cả cùng lúc.</li>
<li>Lab dùng resource group riêng và dọn bằng <code>az group delete</code>; một VPS + script vẫn đủ cho cuongthai.com tới khi cần từ hai máy trở lên.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-orchestration-modes" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Scale set orchestration modes (Microsoft Learn)</span><span class="lc-sub">So Flexible với Uniform và availability set, kèm bảng SLA theo cách rải máy.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/autoscale/autoscale-understanding-settings" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Understand autoscale settings</span><span class="lc-sub">Profile, rule, cooldown, min/max/default: nguồn của mô phỏng ở bài này.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-automatic-upgrade" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Automatic OS image upgrade</span><span class="lc-sub">Điều kiện, lô 20%, đầu dò sức khoẻ và hành vi khôi phục.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu dịch vụ AWS ↔ Azure (Microsoft)</span><span class="lc-sub">Bảng chính thức: Auto Scaling group, Availability Zone tương ứng gì ở Azure.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS: bản mô tả sự cố S3 tại us-east-1</span><span class="lc-sub">Ví dụ sự cố một dịch vụ cả vùng — vì sao rải zone chưa phải mọi thứ.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — App Service: deploy Node and Spring Boot without managing servers|||4.3 — App Service: deploy Node và Spring Boot không quản lý server",
      slug: "azd-4-3-app-service",
      type: "LESSON",
      isFreePreview: true,
      description: "App Service plan so với web app, cấu hình bằng app settings, deployment slot và swap, health check và log stream; lab dựng, swap, rollback rồi xoá một lệnh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · App Service (managed web hosting)</span>
<h2>App Service: ship Node or Spring Boot code and let Azure run the machines, the OS and the load balancer</h2>
<p class="lead">This lesson answers one question: how do you deploy a web app without renting a VM, patching an OS, or building your own nginx? You will tell an <strong>App Service plan</strong> (the shared server package, where the bill lands) from a <strong>web app</strong> (your application), configure it with <strong>app settings</strong> (environment variables the platform injects), deploy without downtime with a <strong>deployment slot</strong> and a <strong>swap</strong>, and read the <strong>log stream</strong> when the app dies. By the end you can build a Node web app with a staging slot, swap it, roll it back, and delete everything with one command.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-4-3-app-service/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-4-3-app-service/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">Cloud AWS 7.4 — Choosing: EC2 vs ECS vs EKS vs App Runner</a>: you compared the ways to run an application on AWS, from managing machines yourself (EC2) to a platform that runs it for you (App Runner). App Service sits on the "runs it for you" side of that scale. This lesson does not repeat how to pick a compute type; it teaches only what App Service names and operates differently: the plan separate from the app, slots, and app settings.</p></div>
<p>Virtual machine basics are in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">lesson 4.1</a>, scaling in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">lesson 4.2</a>. Today is the next step: drop the machine altogether.</p>

<h3>First week of the internship: "can you deploy the new build to staging and push it to prod?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a customer on Azure. Your mentor gives you Contributor on <em>one</em> resource group and writes: "There is a Node web app called labflow-api on App Service. Deploy the new build into the staging slot, check it, then swap to production. Do not touch the plan; many other apps share it." You need four things at once: what a plan is and why you must not touch it, what a slot is, what a swap does to configuration, and where to look when the app dies. Those are the four parts of this lesson.</p>

<h3>AWS ↔ Azure map for running web apps</h3>
<p>Microsoft's official table is on the <em>aws-professional</em> page (link at the end). The part that matters here:</p>
<table>
<thead><tr><th>Job</th><th>AWS (already learned)</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Run a web app without managing machines</td><td>Elastic Beanstalk, App Runner</td><td>App Service</td><td>Same idea: "upload code or an image, the platform does the rest". Azure's own twist: the <strong>plan</strong> is a separate resource and many apps share the plan's machines</td></tr>
<tr><td>Environment variables of the app</td><td>Beanstalk environment configuration, App Runner variables</td><td>App settings</td><td>Entered on the web app resource; the platform injects them as environment variables; they can be marked "slot-sticky"</td></tr>
<tr><td>A prebuilt copy to switch to quickly</td><td>Beanstalk CNAME swap between two environments</td><td>Deployment slot + swap</td><td>A slot lives INSIDE one web app and shares the plan; swap exchanges content and routing</td></tr>
<tr><td>Fetch secrets from a vault</td><td>Secrets Manager (lesson 6.3)</td><td>Key Vault reference in app settings</td><td>The app does not call the vault API; the platform fills the value into the variable (details in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>)</td></tr>
<tr><td>Read logs</td><td>CloudWatch Logs (lesson 10.1)</td><td>Log stream, Azure Monitor / Log Analytics</td><td>Log stream is only a live window, not long-term storage</td></tr>
<tr><td>Health check to drop a bad machine</td><td>Target group health check (ALB)</td><td>App Service health check</td><td>You need at least two instances for it to remove anything (see Health check below)</td></tr>
</tbody>
</table>

<h3>Analogy: a serviced apartment and a waiting room</h3>
<p><strong>App Service</strong> is a serviced apartment: you only bring your belongings (code); power, water, cleaning and building maintenance are the landlord's (Azure's) job. The <strong>App Service plan</strong> is the lease on one floor: how many rooms (machines), how big each room is (machine size), and the bill goes to the floor. A <strong>web app</strong> is each tenant on that floor; tenants on the same floor share the floor's utilities. A <strong>deployment slot</strong> is a waiting room furnished in advance: you set it up, check it, then <em>swap the room numbers</em> so guests walk into a room that is already ready. The old number moves to the waiting room, so going back means swapping the numbers once more.</p>

<h3>Plan and web app: two resources, two jobs</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Subscription (contract, bill)</span><span class="lz-v">your Azure bill; budget and alerts are set here (lesson 1.4)</span></div>
<div class="lz-layer"><span class="lz-k">Resource group (project box)</span><span class="lz-v">holds the plan and the web app; delete the box, delete everything (lesson 1.2)</span></div>
<div class="lz-layer"><span class="lz-k">App Service plan</span><span class="lz-v">operating system, region, instance count, instance size, pricing tier — WHERE THE MONEY IS COUNTED</span></div>
<div class="lz-layer"><span class="lz-k">Web app (many apps may share one plan)</span><span class="lz-v">your code, app settings, hostname, slots — apps in the same plan share the VM instances</span></div>
<div class="lz-layer"><span class="lz-k">Deployment slot (production, staging, …)</span><span class="lz-v">each slot is a live app with its own hostname; slots share the plan</span></div>
</div>
<p>According to the "App Service plans" page (read 09 Dec 2026), a plan defines the operating system (Windows or Linux), the region, the number of VM instances, the VM instance size and the pricing tier. Apps in one plan run on the same VM instances and <strong>scale together</strong>. From Basic upward, you are charged per VM instance of the plan, not per app. The two lowest tiers differ: Free is not charged, while <strong>Shared is billed by CPU time (CPU minutes), not by VM instance</strong>, and has a quota of 240 CPU minutes per day (Free: 60 minutes). Practical consequence: <strong>deleting the web app may not stop the bill, because the plan still holds machines</strong>. To stop it for good, delete the plan or the whole resource group.</p>

<h3>Choosing a tier: a table read from Azure's limits page</h3>
<p>Prices change, so this lesson copies no amounts (see the official pricing page at the end). The <em>capabilities</em> per tier, per "Azure App Service limits" (updated 29 Sep 2026, read 09 Dec 2026); re-check when you read, because Microsoft may change them:</p>
<table>
<thead><tr><th>Feature</th><th>Free</th><th>Shared</th><th>Basic</th><th>Standard</th><th>Premium</th><th>Isolated</th></tr></thead>
<tbody>
<tr><td>Runs Linux</td><td>yes</td><td>no (blank cell on the page)</td><td>yes</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>Max instances (scale out)</td><td>1 shared</td><td>1 shared</td><td>3</td><td>10</td><td>20 (v1); 30 (v2, v3, v4)</td><td>100</td></tr>
<tr><td>Staging slots per app</td><td>no</td><td>no</td><td>no</td><td>5</td><td>20</td><td>20</td></tr>
<tr><td>Autoscale</td><td>no</td><td>no</td><td>no</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>Always On (keep the app loaded)</td><td>no</td><td>no</td><td>yes</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>CPU quota</td><td>60 min/day</td><td>240 min/day</td><td colspan="4">unlimited, pay at standard rates</td></tr>
</tbody>
</table>
<p>Three takeaways: (1) Free and Shared run on machines shared with other people's apps and have CPU quotas (Shared is billed by CPU time, not by VM instance), so they are for trying things only; (2) <strong>slots need the Standard tier or higher</strong>, so today's lab uses Standard (S1) and must be cleaned up right away; (3) Basic has Always On but no slots and no autoscale.</p>

<h3>Run it step by step 1 — let the CLI describe its own options</h3>
<p>This step needs no Azure account: <code>az … --help</code> only reads descriptions bundled in the tool. The program below extracts options of the eight commands used in the lab (run for real with Azure CLI 2.93.0 on the authoring machine; no login, no network).</p>
<pre><code class="language-javascript">// Chạy THẬT: az ... --help (Azure CLI 2.93.0), không đăng nhập, không gọi mạng.
import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong' };
const help = (args) =&gt; execFileSync('az', [...args, '--help'], { env, encoding: 'utf8' });
const gom = (s) =&gt; s.replace(/&#92;s+/g, ' ').trim();
function tuyChon(text, ten, dai = 230) {
  const lines = text.split('&#92;n');
  const i = lines.findIndex((l) =&gt; new RegExp(&#96;^&#92;&#92;s{4}&#36;{ten}(&#92;&#92;s|$)&#96;).test(l));
  if (i &lt; 0) return &#96;&#36;{ten}: (không thấy)&#96;;
  let blk = lines[i];
  for (let j = i + 1; j &lt; lines.length &amp;&amp; /^&#92;s{20,}&#92;S/.test(lines[j]); j++) blk += ' ' + lines[j];
  return gom(blk).slice(0, dai);
}
const nhom = [
  [['appservice', 'plan', 'create'], ['--sku', '--is-linux', '--number-of-workers']],
  [['webapp', 'create'], ['--runtime', '--plan']],
  [['webapp', 'config', 'appsettings', 'set'], ['--settings', '--slot-settings']],
  [['webapp', 'deployment', 'slot', 'create'], ['--slot', '--configuration-source']],
  [['webapp', 'deployment', 'slot', 'swap'], ['--action', '--target-slot']],
  [['webapp', 'log', 'config'], ['--application-logging', '--docker-container-logging', '--level']],
  [['webapp', 'log', 'tail'], ['--provider']],
  [['webapp', 'deploy'], ['--type', '--src-path']],
];
for (const [cmd, opts] of nhom) {
  console.log('== az ' + cmd.join(' '));
  const t = help(cmd);
  for (const o of opts) console.log(tuyChon(t, o));
}</code></pre>
<div class="out">== az appservice plan create
--sku : The pricing tiers, e.g., F1(Free), D1(Shared), B1(Basic Small), B2(Basic Medium), B3(Basic Large), S1(Standard Small), P1V2(Premium V2 Small), P2V2(Premium V2 Medium), P3V2(Premium V2 Large), P0V3(Premium V3 Extra Small), 
--is-linux : Host web app on Linux worker. Defaults to true unless --hyper-v or --is-managed-instance is specified. Use "--is-linux false" to create a Windows plan. Allowed values: false, true.
--number-of-workers : Number of workers to be allocated. Default: 1.
== az webapp create
--runtime -r : Canonicalized web runtime in the format of Framework:Version, e.g. "PYTHON:3.14".Use &#96;az webapp list-runtimes&#96; for available list.
--plan -p [Required] : Name or resource id of the app service plan. Use 'appservice plan create' to get one.
== az webapp config appsettings set
--settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. See https://go.microsoft.com/fwlink/?linkid=2219923 for more information on file format and editing app settings in bulk.
--slot-settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. Given setting are added to the configuration and marked as Deployment slot setting by default.
== az webapp deployment slot create
--slot -s [Required] : The name of the slot.
--configuration-source : Source slot to clone configurations from. Use web app's name to refer to the production slot.
== az webapp deployment slot swap
--action : Swap types. use 'preview' to apply target slot's settings on the source slot first; use 'swap' to complete it; use 'reset' to reset the swap. Allowed values: preview, reset, swap. Default: swap.
--target-slot : Target slot to swap, default to 'production'.
== az webapp log config
--application-logging : Configure application logging. Allowed values: azureblobstorage, filesystem, off.
--docker-container-logging : Configure gathering STDOUT and STDERR output from container. Allowed values: filesystem, off.
--level : Logging level. Allowed values: error, information, verbose, warning.
== az webapp log tail
--provider : By default all live traces configured by &#96;az webapp log config&#96; will be shown, but you can scope to certain providers/folders, e.g. 'application', 'http', etc. For details, check out https://github.com/projectkudu/kud
== az webapp deploy
--type : Used to override the type of artifact being deployed. Allowed values: ear, jar, lib, startup, static, war, zip.
--src-path : Path of the artifact to be deployed. Ex: "myapp.zip" or "/myworkspace/apps/myapp.war".</div>
<p>Worth remembering from the real output: (1) <code>--is-linux</code> defaults to <code>true</code> in this CLI version; for a Windows plan write <code>--is-linux false</code>; (2) <code>--slot-settings</code> on <code>appsettings set</code> both sets the value and marks it "slot-sticky"; (3) <code>slot swap</code> has <code>--action</code> with three values <code>preview</code>, <code>reset</code>, <code>swap</code>, default <code>swap</code>, and <code>--target-slot</code> defaults to <code>production</code>; (4) <code>webapp deploy</code> accepts <code>--type</code> including <code>jar</code>, <code>war</code>, <code>zip</code>… and <code>--src-path</code>.</p>

<h3>Node on App Service: three things the app must know</h3>
<p>According to "Configure a Node.js app" (read 09 Dec 2026): (1) App Service sets the environment variable <code>PORT</code> in the Node container and forwards requests to that port, so the app must listen on <code>process.env.PORT</code>, not a hard-coded port; (2) if the folder contains one of <code>bin/www</code>, <code>server.js</code>, <code>app.js</code>, <code>index.js</code>, <code>hostingstart.js</code>, <code>process.json</code> or <code>ecosystem.config.js</code>, the container can run it with PM2, but <strong>with Node versions after Node 14 LTS the container no longer starts PM2 by itself</strong>: to use PM2 you set the start command <code>pm2 start server.js --no-daemon</code>; otherwise the app runs through the <code>start</code> script in <code>package.json</code> (which is why the lab needs that script); the page labels <code>npm start</code> "development use only"; (3) you set your own start command with <code>az webapp config set --startup-file</code>. To pick the Node version use <code>--runtime</code> in the form <code>NODE:version</code> (the page's example is <code>NODE:26</code>); list what exists with <code>az webapp list-runtimes --os linux</code> after you log in.</p>
<p>This is the minimal lab app, <code>app/server.js</code>. It listens on <code>PORT</code>, exposes <code>/health</code>, and writes each request as one JSON line to stdout (exactly what Log stream will show):</p>
<pre><code class="language-javascript">// LabFlow API tối giản cho App Service (Node trên Linux): nghe cổng ở PORT, ghi log ra stdout.
const http = require('node:http');

const VERSION = process.env.APP_VERSION || '1';
const port = Number(process.env.PORT || 3000);

const server = http.createServer((req, res) =&gt; {
  const started = Date.now();
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('ok');
  } else if (req.url !== '/') {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  } else {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ app: 'labflow-api', version: VERSION, appEnv: process.env.APP_ENV || 'unset' }));
  }
  console.log(JSON.stringify({ level: 'info', msg: 'request', method: req.method, path: req.url, status: res.statusCode, ms: Date.now() - started }));
});

server.listen(port, () =&gt; console.log(JSON.stringify({ level: 'info', msg: 'listening', port, version: VERSION })));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>

<h3>Configuration with app settings: environment variables the platform enters for you</h3>
<p>The page "Configure an App Service app" (read 09 Dec 2026) says: app settings are variables passed to your code as <strong>environment variables</strong>; they are always <strong>encrypted at rest</strong>; and <strong>adding, removing or editing app settings restarts the app</strong>. Run it to see it. The program below plays the platform: it injects variables and runs <code>labflow-node.mjs</code> (listening on port 20450), then "edits a setting" by running the process again with a new variable. Note: this is <code>labflow-node.mjs</code>, a separate program for this section that also prints <code>dbHost</code> and <code>roomBooking</code>; it is <strong>different</strong> from the lab's <code>app/server.js</code> above (which prints <code>version</code> and <code>appEnv</code>), so the two outputs are not expected to match. It is not the real App Service; it only demonstrates "environment variables + restart".</p>
<pre><code class="language-javascript">// CHẠY THẬT: app đọc app settings như biến môi trường; đổi setting = khởi động lại tiến trình.
// Đây KHÔNG phải App Service; ta tự đóng vai nền tảng: truyền env rồi chạy app (cổng 20450).
import { spawn } from 'node:child_process';

const app = new URL('./labflow-node.mjs', import.meta.url).pathname;
async function chay(ten, settings) {
  const child = spawn(process.execPath, [app], { env: { PATH: process.env.PATH, ...settings }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok) =&gt; child.stdout.once('data', (d) =&gt; { process.stdout.write(&#96;[&#36;{ten}] &#36;{d}&#96;); ok(); }));
  const r = await fetch(&#96;http://127.0.0.1:&#36;{settings.PORT}/&#96;);
  console.log(&#96;[&#36;{ten}] GET / -&gt; &#36;{r.status} &#36;{await r.text()}&#96;);
  child.kill('SIGTERM');
  await new Promise((ok) =&gt; child.once('exit', ok));
}
const goc = { PORT: '20450', APP_ENV: 'staging', DATABASE_URL: 'postgres://labflow:gia-lap@staging-db.example.internal/labflow' };
await chay('lần 1', goc);
console.log('--- sửa một app setting (FEATURE_ROOM_BOOKING=on) =&gt; nền tảng khởi động lại app ---');
await chay('lần 2', { ...goc, FEATURE_ROOM_BOOKING: 'on' });

// MÔ PHỎNG quy tắc đổi tên (trang configure-common): trên Linux, dấu hai chấm (:) -&gt; __ ; dấu chấm (.) -&gt; _
const doiTen = (k) =&gt; k.replaceAll(':', '__').replaceAll('.', '_');
console.log('--- MÔ PHỎNG (không phải App Service thật) — quy tắc theo trang configure-common ---');
for (const k of ['ApplicationInsights:InstrumentationKey', 'Logging:LogLevel:Default', 'feature.room-booking']) console.log(&#96;&#36;{k}  -&gt;  &#36;{doiTen(k)}&#96;);</code></pre>
<div class="out">[lần 1] labflow-node nghe ở 127.0.0.1:20450
[lần 1] GET / -&gt; 200 {"app":"labflow-api","appEnv":"staging","dbHost":"staging-db.example.internal","roomBooking":"off"}
--- sửa một app setting (FEATURE_ROOM_BOOKING=on) =&gt; nền tảng khởi động lại app ---
[lần 2] labflow-node nghe ở 127.0.0.1:20450
[lần 2] GET / -&gt; 200 {"app":"labflow-api","appEnv":"staging","dbHost":"staging-db.example.internal","roomBooking":"on"}
--- MÔ PHỎNG (không phải App Service thật) — quy tắc theo trang configure-common ---
ApplicationInsights:InstrumentationKey  -&gt;  ApplicationInsights__InstrumentationKey
Logging:LogLevel:Default  -&gt;  Logging__LogLevel__Default
feature.room-booking  -&gt;  feature_room-booking</div>
<p>The last three lines are a <strong>simulation</strong> of the naming rule on the configure-common page: for Linux apps a colon <code>:</code> becomes a double underscore <code>__</code> and a period <code>.</code> becomes a single underscore <code>_</code>. It ignores everything else (for example, names may contain only letters, digits, periods and underscores). In Node you rarely hit this because names like <code>DATABASE_URL</code> are already valid.</p>

<h4>Connection strings have their own prefixes</h4>
<p>Besides app settings there are <em>connection strings</em>. The page lists environment-variable prefixes by type, for example <code>POSTGRESQLCONNSTR_</code> for PostgreSQL, <code>MYSQLCONNSTR_</code> for MySQL, <code>SQLAZURECONNSTR_</code> for Azure SQL, <code>REDISCACHECONNSTR_</code> for Redis, <code>CUSTOMCONNSTR_</code> for any type; the page's example is a MySQL string named <code>connectionstring1</code> that becomes the variable <code>MYSQLCONNSTR_connectionString1</code>. For Node/Spring apps you usually need only one app setting named <code>DATABASE_URL</code>, so do not add complexity you do not need.</p>

<h4>Secrets should not sit in plain app settings</h4>
<p>App settings are encrypted at rest, but anyone who can read the web app's configuration sees the values. A better way is a <strong>Key Vault reference</strong>: you set the value of the setting to <code>@Microsoft.KeyVault(VaultName=vault-name;SecretName=secret-name)</code> (or the <code>SecretUri=…</code> form), and the platform uses the app's managed identity to fetch the value and put it in the environment variable. Per the "Key Vault references" page (read 09 Dec 2026): it uses the system-assigned identity by default; a vault in RBAC mode needs the role <code>Key Vault Secrets User</code> for that identity; if the reference <strong>cannot be resolved</strong>, the app receives <em>the reference string itself</em> instead of the value and may fail in odd ways; without a pinned version the app picks up a new version within 24 hours. Managed identity is in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>, Key Vault in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — app settings that are not slot-sticky travel with the code on swap.</strong> By default an app setting is the kind that <em>moves with the content</em>: after a swap, the production slot receives the source slot's value. If staging's <code>DATABASE_URL</code> is not marked sticky, production may point at the staging database after the swap. Avoid it: every setting that differs between environments (database, <code>APP_ENV</code>, third-party keys) must be set with <code>--slot-settings</code> or the "Deployment slot setting" box in the portal, and checked after the very first swap.</p></div>

<h3>Spring Boot on App Service: a JAR with an embedded server</h3>
<p>For Java SE, the "Configure a Java app" page (read 09 Dec 2026) says App Service can run a JAR that contains an embedded server such as Spring Boot. When you deploy with <code>az webapp deploy</code> (OneDeploy), the JAR is renamed <code>app.jar</code> and placed in <code>/home/site/wwwroot</code>. JVM options go in the app setting <code>JAVA_OPTS</code>; by default the JVM max heap is 70% of the plan's memory. Spring Boot already reads environment variables, so you <strong>do not change code</strong>: the app setting <code>DATABASE_URL</code> is read by the <code>application.properties</code> below through placeholder syntax.</p>
<pre><code class="language-text"># application.properties của LabFlow Spring Boot (chạy trên App Service Linux, Java SE)
server.port=&#36;{PORT:8080}
management.endpoints.web.exposure.include=health
spring.datasource.url=&#36;{DATABASE_URL}</code></pre>
<p>The line <code>server.port=&#36;{PORT:8080}</code> means "listen on the port in the variable PORT, otherwise 8080". Microsoft's Java page does not say which port a Java SE app must listen on; only the quickstart gives a note for Quarkus: <code>%prod.quarkus.http.port=&#36;{PORT}</code>. So the safe way is: deploy, open Log stream, read the Spring startup line that prints the port, and compare. That doubles as a real log-stream exercise.</p>
<pre><code class="language-bash"># Spring Boot: build the JAR, then deploy as type jar (needs a Java SE plan + web app already created; get the runtime from az webapp list-runtimes)
./mvnw -q clean package -DskipTests
az webapp deploy --resource-group rg-labflow-appsvc --name "$APP" --src-path target/labflow-0.0.1-SNAPSHOT.jar --type jar
az webapp config appsettings set --resource-group rg-labflow-appsvc --name "$APP" --settings JAVA_OPTS="-Xmx512m" DATABASE_URL="jdbc:postgresql://…"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account, no Maven and no Spring project of yours) — on your machine you should see:</strong> <code>az webapp deploy</code> finishing without an error; in Log stream the Spring Boot startup line with the port it listens on; opening the app hostname returns a page or the API's JSON. <strong>Done when:</strong> you can point at the log line that states the port and <code>GET /actuator/health</code> returns 200 (needs the <code>spring-boot-starter-actuator</code> dependency). The JAR name above is an example; use the name in your own <code>target/</code> folder.</p></div>

<h3>Deployment slot: a waiting room with its own hostname</h3>
<p>Per "Set up staging environments" (updated 25 Nov 2026, read 09 Dec 2026): a slot is a <strong>live app with its own hostname</strong>; content and configuration can be swapped between two slots, including the production slot. Slots need the Standard, Premium or Isolated tier, and the page says "there's no extra charge for using deployment slots" (slots share the plan's VMs, so they consume the plan's resources). A new slot has <strong>no content</strong> even if you clone settings from another slot; you must deploy into it. A slot's default hostname <em>typically</em> looks like <code>site-name-slot-name.azurewebsites.net</code>, but recently created apps often get a unique regional suffix, in the form <code>site-name-&lt;hash&gt;.&lt;region&gt;-01.azurewebsites.net</code>. Do not guess: get the exact name with <code>az webapp deployment slot list --query "[].defaultHostName"</code> (the lab uses exactly this command).</p>

<h3>What a swap does, step by step</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Apply the target's settings to the source</span><span class="lz-d">Production's slot-sticky settings are applied to staging's instances; staging restarts.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Wait for the restart</span><span class="lz-d">If any instance fails, the swap stops and reverts all changes to the source slot.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Warm-up</span><span class="lz-d">The warm-up path is requested; a status code outside the allowed list stops the swap.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Switch routing</span><span class="lz-d">The two slots trade places. The target slot stays online while the source is prepared, so users see no interruption.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The source slot receives the old app</span><span class="lz-d">The old app now sits in staging with staging's settings and restarts. To roll back: swap again.</span></div>
</div>
<p>The page describes six steps (with an extra step for local cache if you enable it); the diagram merges them into 5 steps to be easier to remember, and <strong>the simulation in "Run it step by step 2" uses exactly the same 5 numbers</strong> (steps 1 and 2 of the diagram share one "step 1-2" line because they are one restart). The key point: the source slot <strong>restarts with production's configuration</strong> before it receives traffic, so warm-up tests the real configuration. The variable <code>WEBSITE_SWAP_WARMUP_PING_PATH</code> sets the path to request (default <code>/</code>) and <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code> lists the accepted HTTP codes (for example <code>200,202</code>); by default every code is valid. Two concepts before you read the code: <strong>sticky</strong> settings stay with the slot <em>name</em> on a swap, for example <code>APP_ENV</code> and <code>DB_URL</code>; <strong>free</strong> settings are not sticky and travel with the <em>code</em> to the other slot, for example <code>FLAG_NEW_UI</code>. The code below is the <strong>core excerpt</strong> of <code>03-slot-swap.mjs</code>; it cannot run on its own because the helpers <code>startApp</code> (starts a real server for one instance) and <code>dong</code> (closes a server) are left out. The full code is in <code>03-slot-swap.mjs</code> next to the lesson, and it produced the output further down.</p>
<pre><code class="language-javascript">// Một "instance" = một tiến trình app (cổng riêng). TÊN slot ("production"/"staging") trỏ tới một instance qua bảng định tuyến.
class Inst {
  constructor(port, version, sticky, free) { Object.assign(this, { port, version, sticky, free }); }
  env() { return { ...this.free, ...this.sticky }; }   // sticky = cài đặt "dính slot", free = cài đặt đi theo nội dung khi swap
  async restart() { if (this.srv) { this.srv.closeAllConnections(); await dong(this.srv); } this.srv = await startApp(this.port, this.version, this.env()); }
}
const A = new Inst(20451, 'v1', { APP_ENV: 'production', DB_URL: 'postgres://prod-db/labflow' }, { FLAG_NEW_UI: 'off' });
const B = new Inst(20452, 'v2', { APP_ENV: 'staging', DB_URL: 'postgres://staging-db/labflow' }, { FLAG_NEW_UI: 'on' });
const route = { production: A, staging: B };

const front = http.createServer(async (req, res) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{route[req.headers['x-slot']].port}/&#96;);
  res.writeHead(r.status); res.end(await r.text());
});
await new Promise((r) =&gt; front.listen(20450, '127.0.0.1', r));
const goi = async (slot) =&gt; { const r = await fetch('http://127.0.0.1:20450/', { headers: { 'x-slot': slot } }); return &#96;&#36;{r.status} &#36;{await r.text()}&#96;; };
const xem = async (nhan) =&gt; { console.log(&#96;# &#36;{nhan}&#96;); for (const s of ['production', 'staging']) console.log(&#96;  &#36;{s.padEnd(10)} -&gt; &#36;{await goi(s)}&#96;); };

async function swap(nguon, dich, { warmPath = '/', okStatuses = [200, 202] } = {}) {
  const S = route[nguon], D = route[dich], stickyNguon = S.sticky;
  console.log(&#96;swap &#36;{nguon} -&gt; &#36;{dich}: bước 1-2 — áp cài đặt dính của slot "&#36;{dich}" lên instance của "&#36;{nguon}", khởi động lại, chờ xong&#96;);
  S.sticky = D.sticky; await S.restart();
  const r = await fetch(&#96;http://127.0.0.1:&#36;{S.port}&#36;{warmPath}&#96;);
  console.log(&#96;bước 3 — warm-up GET &#36;{warmPath} trên instance mới -&gt; &#36;{r.status}&#96;);
  if (!okStatuses.includes(r.status)) {
    S.sticky = stickyNguon; await S.restart();
    console.log(&#96;warm-up hỏng =&gt; DỪNG swap, trả cài đặt cũ cho "&#36;{nguon}"; slot "&#36;{dich}" không bị đụng tới&#96;);
    return false;
  }
  route[nguon] = D; route[dich] = S;                  // bước 4: đổi định tuyến
  console.log('bước 4 — đã đổi định tuyến');
  D.sticky = stickyNguon; await D.restart();           // bước 5: instance cũ của đích nay đứng dưới tên "nguon": áp cài đặt dính của tên đó
  console.log('bước 5 — instance cũ nhận cài đặt dính của slot nó vừa về, khởi động lại');
  return true;</code></pre>

<h3>What travels with the swap and what stays</h3>
<table>
<thead><tr><th>Travels with the content (swapped)</th><th>Stays with the slot (not swapped)</th></tr></thead>
<tbody>
<tr><td>Node/Java/… version, 32/64-bit, WebSockets</td><td>Custom domain names, non-public certificates and TLS/SSL settings</td></tr>
<tr><td>App settings and connection strings (except what you marked slot-sticky)</td><td>Scale settings, WebJobs schedulers</td></tr>
<tr><td>Handler mappings, public certificates, WebJobs content</td><td>Managed identities</td></tr>
<tr><td>Hybrid connections, service endpoints, Azure CDN, path mappings</td><td>Virtual network integration, publishing endpoints</td></tr>
<tr><td>Mounted storage accounts</td><td>Protocol settings (Https Only, TLS version), IP restrictions, Always On, diagnostic log settings, CORS (these can be switched with <code>WEBSITE_OVERRIDE_PRESERVE_DEFAULT_STICKY_SLOT_SETTINGS</code>, but only as a whole group, not one by one)</td></tr>
</tbody>
</table>
<p>A consequence to remember: <strong>managed identity does not travel with a swap</strong>. Each slot has its own identity, so the permission to read Key Vault must be granted to the identity of <em>both</em> slots (or use one user-assigned identity attached to both). Forget this and the new slot's Key Vault reference "cannot be resolved" as described above. The table comes from the staging slots page (25 Nov 2026).</p>

<h3>Run it step by step 2 — simulate a swap, a failed warm-up and a rollback</h3>
<p>The program below is a <strong>SIMULATION</strong>, not App Service. It builds two "instances" as real <code>node:http</code> servers (ports 20451 and 20452), a router on port 20450, and follows the documented order: apply the target's sticky settings to the source, restart, warm up, and only then switch routing. It <strong>skips</strong> multiple instances, local cache, authentication and the real time limits (the page says it waits 90 seconds and tries up to 5 times). Scenario: (a) swap v2 into production; (b) roll back by swapping again; (c) v3 needs a newer database schema than production has, so warm-up returns 500 and the swap stops. The schema numbers and "v3 needs schema 3" are made up by this lesson for illustration, not measured on Azure.</p>
<div class="out"># ban đầu: production chạy v1, staging chạy v2
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v2 | APP_ENV=staging | DB=staging-db | flag=on
swap staging -&gt; production: bước 1-2 — áp cài đặt dính của slot "production" lên instance của "staging", khởi động lại, chờ xong
bước 3 — warm-up GET / trên instance mới -&gt; 200
bước 4 — đã đổi định tuyến
bước 5 — instance cũ nhận cài đặt dính của slot nó vừa về, khởi động lại
# sau swap: v2 ở production (APP_ENV, DB giữ theo slot; flag đi theo code), v1 nằm ở staging
  production -&gt; 200 LabFlow v2 | APP_ENV=production | DB=prod-db | flag=on
  staging    -&gt; 200 LabFlow v1 | APP_ENV=staging | DB=staging-db | flag=off
--- rollback: swap lại đúng hai slot ngay (trang: "swapping the same two slots immediately") ---
swap staging -&gt; production: bước 1-2 — áp cài đặt dính của slot "production" lên instance của "staging", khởi động lại, chờ xong
bước 3 — warm-up GET / trên instance mới -&gt; 200
bước 4 — đã đổi định tuyến
bước 5 — instance cũ nhận cài đặt dính của slot nó vừa về, khởi động lại
# sau swap lần 2: v1 về production, v2 về staging (như ban đầu)
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v2 | APP_ENV=staging | DB=staging-db | flag=on
--- đưa v3 (cần schema 3) vào staging, rồi swap ---
# trước swap
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v3 | APP_ENV=staging | DB=staging-db | flag=on
swap staging -&gt; production: bước 1-2 — áp cài đặt dính của slot "production" lên instance của "staging", khởi động lại, chờ xong
bước 3 — warm-up GET / trên instance mới -&gt; 500
warm-up hỏng =&gt; DỪNG swap, trả cài đặt cũ cho "staging"; slot "production" không bị đụng tới
# sau lần swap bị dừng: production nguyên vẹn
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v3 | APP_ENV=staging | DB=staging-db | flag=on</div>
<p>Read it piece by piece: after the first swap, production runs v2 but still has <code>APP_ENV=production</code> and <code>DB=prod-db</code> (those two settings are sticky), while <code>flag=on</code> travelled with the code. The second swap puts everything back: that is the rollback. In the last part the warm-up step gets 500 because v3 demands schema 3 while prod-db is at schema 2, so <strong>production does not change at all</strong>. Note: the simulation is configured to accept only 200 and 202. On the real App Service every status code is accepted by default, so a 500 <strong>still swaps</strong>; to be stopped as shown here you must set <code>WEBSITE_SWAP_WARMUP_PING_PATH=/health</code> and <code>WEBSITE_SWAP_WARMUP_PING_STATUSES=200,202</code>. The staging slot taking on production's configuration before it receives traffic is exactly why a swap catches configuration errors that a test on staging cannot.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — a swap changes code, not data.</strong> Rolling back by swap restores the old code at once, but if the new build already ran a migration that dropped or renamed a column, the old build may crash on the new schema. The documentation says nothing about schemas; this is general practice: change schemas in an "expand then contract" way (add the column first, drop the old one in a later release) so both code versions run on the same schema. A slot is also no substitute for backups: the lesson of GitLab.com on 31 Jan 2017 (official postmortem) is that a backup is only worth something once you have rehearsed restoring it.</p></div>

<h4>Swap with preview, traffic %, auto swap</h4>
<p><strong>Swap with preview</strong> (<code>--action preview</code>) stops after step 1: the source slot already runs with production's configuration so you can test it; finish with <code>--action swap</code>, cancel with <code>--action reset</code> (exactly the three values in the real output above). It is not available if site authentication is enabled in one of the two slots. <strong>Traffic %</strong> sends a share of random requests to a slot (<code>az webapp traffic-routing set --distribution staging=15</code>); users are pinned to a slot by the cookie <code>x-ms-routing-name</code> for about an hour. And <strong>auto swap</strong>: the page states it is <em>not supported</em> for web apps on Linux and Web App for Containers, so for Node/Spring on Linux you swap with a command or a pipeline step.</p>

<h3>Deploying into a slot from a pipeline (azure-pipelines.yml)</h3>
<p>At a company nobody types <code>az webapp deploy</code> by hand: a pipeline does it. The skeleton below uses the <code>AzureWebApp@1</code> task with <code>deployToSlotOrASE: true</code> and <code>slotName: staging</code> to put the new build into the slot, then the <code>AzureAppServiceManage@0</code> task with <code>Action: 'Swap Slots'</code> to swap. <code>azureSubscription</code> is the name of a <strong>service connection</strong> (the connection that lets the pipeline act on Azure, taught in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a>). A <code>deployment</code> job is tied to an environment so that approval can be required before it runs (<a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">lesson 9.5</a>); the basic pipeline rhythm is in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">lesson 9.2</a>.</p>
<pre><code class="language-yaml"># azure-pipelines.yml (trimmed) — deploy into the staging slot, then swap into production
trigger: [main]
pool: { vmImage: ubuntu-latest }
variables:
  azureSubscription: sc-labflow-azure     # the NAME of the service connection (lesson 9.4), not a key
  appName: labflow-api-cuong01
  rg: rg-labflow-appsvc
stages:
- stage: Build                            # package the code as the artifact "drop" for the next stage
  jobs:
  - job: package
    steps:
    - script: cd app &amp;&amp; zip -r "$(Build.ArtifactStagingDirectory)/app.zip" .
    - publish: $(Build.ArtifactStagingDirectory)/app.zip
      artifact: drop
- stage: Deploy
  jobs:
  - deployment: deploy                    # a deployment job tied to an environment (can require approval, lesson 9.5)
    environment: labflow-prod
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebApp@1
            displayName: Deploy into the staging slot
            inputs:
              azureSubscription: $(azureSubscription)
              appType: webAppLinux
              appName: $(appName)
              deployToSlotOrASE: true
              resourceGroupName: $(rg)
              slotName: staging
              package: $(Pipeline.Workspace)/drop/app.zip
          # ... run a smoke test against the staging slot hostname here ...
          - task: AzureAppServiceManage@0
            displayName: Swap staging into production
            inputs:
              azureSubscription: $(azureSubscription)
              Action: 'Swap Slots'
              WebAppName: $(appName)
              ResourceGroupName: $(rg)
              SourceSlot: staging
              SwapWithProduction: true</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account, no Azure DevOps organization and no service connection) — on your machine you should see:</strong> a green deploy step, a smoke test against the staging slot hostname returning 200, a green swap step, then the production hostname returning the new <code>version</code>. <strong>Done when:</strong> the web app's Activity log shows one swap operation performed by the service connection. The input names (<code>Action</code>, <code>SourceSlot</code>, <code>SwapWithProduction</code>…) come from Microsoft's task reference page; re-check them against the task version you use.</p></div>

<h3>Health check: drop a bad instance from the load balancer</h3>
<p>A health check is a path you choose (for example <code>/health</code>); there is no default path. Per the "Health check" page (updated 25 Nov 2026, read 09 Dec 2026): App Service requests that path on every instance each minute; 200–299 counts as healthy (a 302 redirect is not followed); after 10 consecutive failures (the default; change with <code>WEBSITE_HEALTHCHECK_MAXPINGFAILURES</code>, from 2 to 10) the instance is removed from the load balancer; if it stays unhealthy for an hour it is replaced with a new instance (at most one instance per hour). The important part: <strong>if the app has exactly one instance, the load balancer does not remove it</strong>; the page recommends at least two instances. Changing the health check configuration restarts the app. The simulation below replays those rules (not real App Service; it skips the daily replacement cap and <code>WEBSITE_HEALTHCHECK_MAXUNHEALTHYWORKERPERCENT</code>).</p>
<div class="out">== A: 2 instance, MAXPINGFAILURES=10; instance #1 bắt đầu trả 500 từ phút 3 ==
phút 12: instance #1 bị LOẠI khỏi load balancer (10 lần hỏng liên tiếp)
phút 62: instance #1 hỏng đủ 60 phút =&gt; bị THAY bằng instance mới
== B: 2 instance, MAXPINGFAILURES=2; instance #1 bắt đầu trả 500 từ phút 3 ==
phút 4: instance #1 bị LOẠI khỏi load balancer (2 lần hỏng liên tiếp)
phút 62: instance #1 hỏng đủ 60 phút =&gt; bị THAY bằng instance mới
== C: 1 instance, MAXPINGFAILURES=10; instance #1 bắt đầu trả 500 từ phút 3 ==
hết phút 62: instance #1 vẫn TRONG load balancer dù 60 lần hỏng liên tiếp (chỉ một instance nên không bị loại)</div>
<p>In scenario C you see that with one instance, even 60 failures in a row leave the instance inside the load balancer. To enable it in the portal: Monitoring → Health check → Enable, then enter the path. On the CLI the site-config property is called <code>healthCheckPath</code>; you can try setting it via <code>az webapp config set --generic-configurations</code> and verify with <code>az webapp config show</code>, but this lesson does not assert that syntax because the health check page gives no CLI command.</p>

<h3>Log stream: see what the app is saying</h3>
<p>Per "Enable diagnostics logging" (read 09 Dec 2026): on App Service, <em>application logs</em> and <em>deployment logs</em> exist on both Windows and Linux; web server logs, detailed error messages and failed request tracing are Windows only. Log stream shows what the app writes to the console plus <code>.txt</code>, <code>.log</code> and <code>.htm</code> files in <code>/home/LogFiles</code>. Open it in the portal: Monitoring → Log stream. For Linux/containers, set Application logging = File System under App Service logs. The program below runs the real <code>app/server.js</code>, captures its stdout, and filters it with jq: that is the kind of line you will see.</p>
<div class="out">== stdout của app (đây là thứ Log stream sẽ hiện) ==
{"level":"info","msg":"listening","port":20450,"version":"2"}
{"level":"info","msg":"request","method":"GET","path":"/","status":200,"ms":2}
{"level":"info","msg":"request","method":"GET","path":"/health","status":200,"ms":0}
{"level":"info","msg":"request","method":"GET","path":"/khong-co","status":404,"ms":1}
== lọc bằng jq: chỉ các dòng có status &gt;= 400 (jq 1.7.1 thật) ==
{"level":"info","msg":"request","method":"GET","path":"/khong-co","status":404,"ms":1}</div>
<p>Four notes. (1) The CLI has <code>az webapp log tail</code>, but the page warns it "might not work with web apps hosted in a Linux-based App Service plan"; prefer Log stream in the portal (and if you use it in a script, always wrap it in <code>timeout</code>, because the command does not stop by itself). (2) The documentation says filesystem logging in the Windows section "turns itself off in 12 hours"; the Linux section does not mention it, so do not assume, verify when you use it. (3) Log stream is only a live window; for long-term storage use diagnostic settings to send logs to a storage account, Event Hubs or a Log Analytics workspace (the page adds that a diagnostic setting adds app settings and restarts the app; lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> teaches KQL queries). (4) For easy filtering write one JSON object per line like the app above, the habit taught in the <a href="/courses/log-tu-a-den-z">Logs from A to Z course</a>.</p>

<h3>Run it step by step 3 — a lab on your own account (costs real money, clean up at once)</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (account, budget and alert set, Azure CLI logged in). Create a folder <code>labflow-appsvc/</code> with an <code>app/</code> folder holding the two files <code>server.js</code> and <code>package.json</code> as above (<code>package.json</code> only needs <code>name</code>, <code>version</code> and a <code>start</code> script of <code>node server.js</code>). On Windows the <code>zip</code> command may be missing; use Git Bash or PowerShell's <code>Compress-Archive</code>, and keep <code>server.js</code> at the root of the zip. Before running, use <code>az webapp list-runtimes --os linux</code> to pick a Node runtime that is still supported.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 4.3 — App Service: plan, web app, app settings, slot, swap, log (COSTS REAL MONEY while the plan runs — clean up with lab-don.sh).
# Needs: az login done, budget + alert set in lesson 0.1. Run in the folder that contains app/ (server.js, package.json).
set -euo pipefail

RG="rg-labflow-appsvc"
LOC="&#36;{LOC:-southeastasia}"        # a region you are allowed to use; check the Azure regions page
PLAN="plan-labflow"
SUFFIX="&#36;{SUFFIX:?set SUFFIX to a short lowercase string of yours, e.g. SUFFIX=cuong01}"
APP="labflow-api-&#36;{SUFFIX}"          # the web app name must be globally UNIQUE
RUNTIME="&#36;{RUNTIME:?set RUNTIME from the output of az webapp list-runtimes --os linux, form NODE:&lt;version&gt;}"

# 1) A dedicated resource group with owner/environment/cost tags
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) A Linux App Service plan, Standard tier (S1) because deployment slots need Standard or higher
az appservice plan create --resource-group "$RG" --name "$PLAN" --sku S1 --is-linux

# 3) The Node web app
az webapp create --resource-group "$RG" --plan "$PLAN" --name "$APP" --runtime "$RUNTIME"

# 4) App settings: APP_ENV is a slot-sticky setting; APP_VERSION travels with the content on swap
az webapp config appsettings set --resource-group "$RG" --name "$APP" --slot-settings APP_ENV=production
az webapp config appsettings set --resource-group "$RG" --name "$APP" --settings APP_VERSION=1

# 5) Package and deploy v1 (server.js at the zip root, no wrapping folder)
(cd app &amp;&amp; zip -r ../app.zip . -x '*.DS_Store')
az webapp deploy --resource-group "$RG" --name "$APP" --src-path app.zip --type zip

# 6) Turn on application logs + stdout to the file system, then watch the log
az webapp log config --resource-group "$RG" --name "$APP" --application-logging filesystem --docker-container-logging filesystem --level information
HOST="$(az webapp show --resource-group "$RG" --name "$APP" --query defaultHostName --output tsv)"
curl -s "https://&#36;{HOST}/"
echo
# log tail streams continuously and NEVER exits on its own =&gt; wrap it in a 20-second timeout, otherwise the script hangs and never reaches steps 7-8
# (macOS: brew install coreutils for gtimeout; pressing Ctrl+C here would kill the whole script)
TO="$(command -v timeout || command -v gtimeout || true)"
if [ -n "$TO" ]; then
  "$TO" 20 az webapp log tail --resource-group "$RG" --name "$APP" || echo "log tail stopped (20 s elapsed or error; it may not work on a Linux plan): use portal &gt; Monitoring &gt; Log stream"
else
  echo "no timeout/gtimeout found: skipping log tail; open portal &gt; Monitoring &gt; Log stream to watch the log"
fi

# 7) Staging slot: clone config from production, give the slot its own APP_ENV, deploy v2 into staging
az webapp deployment slot create --resource-group "$RG" --name "$APP" --slot staging --configuration-source "$APP"
az webapp config appsettings set --resource-group "$RG" --name "$APP" --slot staging --slot-settings APP_ENV=staging
az webapp config appsettings set --resource-group "$RG" --name "$APP" --slot staging --settings APP_VERSION=2
az webapp deploy --resource-group "$RG" --name "$APP" --slot staging --src-path app.zip --type zip
STG_HOST="$(az webapp deployment slot list --resource-group "$RG" --name "$APP" --query "[0].defaultHostName" --output tsv)"
curl -s "https://&#36;{STG_HOST}/"
echo

# 8) Swap staging -&gt; production, then check; to roll back, run the same swap again
az webapp deployment slot swap --resource-group "$RG" --name "$APP" --slot staging --target-slot production
curl -s "https://&#36;{HOST}/"
echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> (1) <code>az group create</code> returns JSON whose <code>provisioningState</code> is <code>Succeeded</code>; (2) after step 5, <code>curl</code> returns the JSON <code>{"app":"labflow-api","version":"1","appEnv":"production"}</code> (the first call may take tens of seconds while the app starts); (3) in step 7 the slot hostname returns <code>"version":"2"</code> and <code>"appEnv":"staging"</code>; (4) after the swap the production hostname returns <code>"version":"2"</code> but <code>"appEnv"</code> is still <code>production</code> (a slot-sticky setting); (5) running the same swap again puts production back to <code>"version":"1"</code>. <strong>Done when:</strong> you have observed all five and can write down the pair (value before swap, value after swap) for <code>version</code> and <code>appEnv</code>. If a command says the name already exists, change <code>SUFFIX</code>.</p></div>
<p>A note on step 6: <code>az webapp log tail</code> streams continuously and <strong>never exits on its own</strong>, so the script wraps it in <code>timeout 20</code> (macOS: <code>brew install coreutils</code> for <code>gtimeout</code>; with neither, the step is skipped). Without the wrapper, under <code>set -euo pipefail</code> the script would hang there and never reach the slot and swap steps; <code>|| echo</code> catches errors, not hangs. Do not press Ctrl+C while tail runs, because the interrupt kills the whole script too. To watch the log longer, open Log stream in the portal in another tab.</p>
<p>Clean up as soon as you finish, because a Standard plan is billed for as long as it exists:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Clean up lab 4.3: delete the whole resource group (takes the plan, web app and slot with it)
set -euo pipefail
az group delete --name "rg-labflow-appsvc" --yes --no-wait
echo "Delete request sent. Check: az group exists --name rg-labflow-appsvc  (false when done)"</code></pre>
<p>Both scripts passed a real <code>shellcheck</code> on the authoring machine (it cannot run real <code>az</code> commands, only check bash syntax):</p>
<div class="out">shellcheck lab.sh
  ok (không cảnh báo)
shellcheck lab-don.sh
  ok (không cảnh báo)
shellcheck lab.en.sh
  ok (không cảnh báo)
shellcheck lab-don.en.sh
  ok (không cảnh báo)
version: 0.11.0</div>

<h3>What about cuongthai.com (one VPS + Compose + a script)?</h3>
<p>cuongthai.com today deploys with <code>deploy-nha.sh</code>: build the image on the home machine, the VPS pulls the image and swaps the container; secrets live in a <code>.env</code> file on the VPS. Compared with App Service: "swapping the container" corresponds to one swap, but you watch the post-swap check yourself (cuongthai.com's smoke test is the manual version of warm-up); the <code>.env</code> on the VPS corresponds to app settings (the platform keeps them, encrypts them at rest, and RBAC limits who can read them); <code>docker logs</code> corresponds to Log stream. Yet a single VPS is still <strong>enough and cheaper</strong> when one person operates it, load is low, and a few seconds of interruption during the swap is acceptable. Move to App Service only when you need: several people deploying without anyone getting SSH access to a machine, a customer who requires Azure, or slots + health check you do not want to script yourself. On 18 Aug 2026 the backend image was built from the wrong Dockerfile (an Alpine base with a glibc Prisma engine) and the API returned 502 for about seven minutes even though the build was green. With App Service, a warm-up or health check that calls <code>/health</code> before real traffic is exactly the gate for this class of failure (provided the app has that route and returns 200 only when it truly works).</p>

<h3>What else: three things you will meet on the job</h3>
<p>This lesson does not teach these three in depth; it only tells you they exist and where to learn them.</p>
<ul>
<li><strong>Custom domain and HTTPS.</strong> By default the app only has a <code>*.azurewebsites.net</code> hostname. To use your company's domain you add a custom domain (a DNS record pointing at the app; DNS is in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">lesson 3.4</a>) and then bind a certificate: App Service offers a <em>managed certificate</em> (issued and auto-renewed by the platform, with conditions). Then turn on <strong>Https Only</strong> so every HTTP request is redirected to HTTPS. The "stays with the slot" table above shows that custom domain and TLS settings belong to the slot and do not travel with a swap.</li>
<li><strong>VNet integration and private endpoint.</strong> Two different directions: <em>VNet integration</em> lets the app go <strong>out</strong> into a virtual network, for example to call a database that has only a private IP; a <em>private endpoint</em> lets clients come <strong>in</strong> to the app over a private IP instead of the internet. Concepts and how to choose are in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3</a>.</li>
<li><strong>Scale out and autoscale.</strong> Raise the plan's instance count (scale out) or set rules that add and remove instances automatically (autoscale, Standard and above per the table); apps in the plan scale together. It is the same thinking as <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">lesson 4.2</a> (VM Scale Sets), except you adjust the plan, not the machines.</li>
</ul>

<h3>What if…?</h3>
<ul>
<li><strong>What if I scale the plan up?</strong> Every app in the plan scales together and is affected together (plan page). An intern should not change a shared plan without asking.</li>
<li><strong>What if I see the bug only after the swap?</strong> Swap the same two slots again at once (the page: "swapping the same two slots immediately"). If the bug is in the data, a swap cannot save you; see the trap above.</li>
<li><strong>What if the staging slot keeps running and I forget it?</strong> Slots share the plan's VMs, so they use its resources and sit inside the plan's bill. Delete the slot with <code>az webapp deployment slot delete</code> when you are done.</li>
<li><strong>What if I pick the Free tier to try slots?</strong> It is impossible: slots need Standard or higher per the table above.</li>
<li><strong>What if the app keeps restarting after I edit app settings?</strong> That is documented behavior: every edit is a restart. Group several settings into one command <code>--settings A=1 B=2</code> instead of many single commands.</li>
</ul>

<h3>Incident corner: the "forgot to delete the plan" bill (hypothetical)</h3>
<p>Suppose you create a Standard plan to try slots, delete the web app in the portal, and go to sleep. The plan is still there, and per the plan page dedicated tiers are charged per VM instance of the plan, so the meter keeps running. That is why this lesson tells you to create a dedicated resource group, tag it <code>env=lab</code>, and delete it with <code>az group delete</code>. The company-scale defense: a budget + alerts per subscription (lesson 1.4) and Azure Policy that demands tags (lesson 1.5).</p>

<h3>How it works at a company</h3>
<ul>
<li>Plan and web app sit in a resource group per environment, tagged with owner, environment and cost center; permissions are granted to groups (Entra ID groups), not to individuals. Interns usually hold only Reader or Contributor on one resource group.</li>
<li>Production uses several instances with health check enabled; sensitive app settings are Key Vault references, not plain values; settings that differ between environments are marked slot-sticky.</li>
<li>The pipeline deploys into the staging slot, runs automated checks, then swaps after an approval step (an environment with approvals, see <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">lesson 9.5</a>); deployment uses a service connection with workload identity federation, storing no keys.</li>
<li>Outsourcing customers often demand traceability: each swap is tied to a work item/PR and has a history in the Activity log.</li>
<li>Logs go to a Log Analytics workspace through diagnostic settings; Log stream is only for on-the-spot debugging.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/fresher) How does an App Service plan differ from a web app?</strong> Model answer: the plan is the server package (operating system, region, instance count and size, pricing tier) and is where money is counted; the web app is the application running on the plan; apps in one plan share VMs and scale together. Follow-up: "Does deleting the web app stop the bill?" — Not necessarily; while the plan still has machines it is still billed (dedicated tiers). Common mistake: saying a plan "belongs to" one app.</p>
<p><strong>2. (Intern/fresher) Where does App Service read application configuration from?</strong> Model answer: from app settings, injected into the process as environment variables, encrypted at rest; editing a setting restarts the app. Follow-up: "What about secrets?" — use a Key Vault reference through managed identity. Common mistake: committing a <code>.env</code> file or leaving passwords in code.</p>
<p><strong>3. (1–2 years) How do you deploy with no downtime on App Service, and how do you roll back?</strong> Model answer: deploy into the staging slot, warm up with production's configuration, then swap; rollback is swapping again; use a health check and at least two instances. Follow-up: "Which settings stay with the slot and which travel?" — app settings travel unless marked sticky; custom domain, scale and managed identity stay. Common mistake: forgetting to mark <code>DATABASE_URL</code> sticky, or forgetting that a swap does not undo a migration.</p>
<p><strong>4. (3+ years) When do you choose App Service, and when Container Apps or AKS?</strong> Model answer: App Service fits a simple web app/API that needs slots, health check and little operations work; for orchestrating many services, complex networking or deep customization consider AKS (<a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">lesson 5.2</a>); <strong>Container Apps</strong> fits when you need scale-to-zero (no requests, no running instance) or event-driven microservices without managing a Kubernetes cluster yourself; Functions suit short event-driven code; both are in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">lesson 4.4</a>. Follow-up: "What are the risks of many apps in one plan?" — one app hogging CPU drags the others; scaling is plan-wide; split plans by importance. Common mistake: choosing technology by fashion without naming the trade-offs.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-4-3-app-service/01-az-help.mjs</code> (if you have Azure CLI) or <code>az webapp deployment slot swap --help</code> and copy down the three values of <code>--action</code>.</li>
<li>Create an <code>app/</code> folder with the <code>server.js</code> above, run <code>PORT=3000 APP_ENV=dev node app/server.js</code> (Windows PowerShell: set variables with <code>$env:PORT</code>), then <code>curl localhost:3000/</code> and <code>/health</code>; change <code>APP_ENV</code> and run again to see "edit a setting = restart".</li>
<li>Paper scenario: list 6 LabFlow app settings (for example <code>DATABASE_URL</code>, <code>APP_ENV</code>, <code>JWT_SECRET</code>, <code>FEATURE_ROOM_BOOKING</code>…) and mark which must be slot-sticky and which should be Key Vault references.</li>
<li>Do the lab above (if you have set a budget), record the before/after pair around the swap, then run <code>lab-don.sh</code> and check that <code>az group exists</code> returns <code>false</code>.</li>
</ol><p><strong>Done when:</strong> you can explain in words why <code>appEnv</code> does not change after the swap while <code>version</code> does, and you have a table of 6 classified settings.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">App Service plan</span><span class="v">the set of compute resources: operating system, region, instance count and size, pricing tier; where money is counted.</span></div>
<div class="kv"><span class="k">Web app</span><span class="v">your application running on a plan.</span></div>
<div class="kv"><span class="k">App settings</span><span class="v">environment variables the platform injects; encrypted at rest; editing them restarts the app.</span></div>
<div class="kv"><span class="k">Deployment slot</span><span class="v">a live app with its own hostname inside the same web app, sharing the plan.</span></div>
<div class="kv"><span class="k">Swap</span><span class="v">exchange content and routing between two slots after the source slot has warmed up.</span></div>
<div class="kv"><span class="k">Sticky / slot setting</span><span class="v">a setting that stays with the slot on swap instead of travelling with the code.</span></div>
<div class="kv"><span class="k">Health check</span><span class="v">a path requested periodically to drop unhealthy instances from the load balancer.</span></div>
<div class="kv"><span class="k">Log stream</span><span class="v">a live window onto logs as they flow; not long-term storage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The plan is the server package and where money is counted; a web app is just an application running on the plan, and apps share VMs.</li>
<li>App settings are environment variables the platform injects, encrypted at rest; editing restarts the app; secrets should be Key Vault references.</li>
<li>Slots need the Standard tier or higher; a swap applies production's configuration to the source slot, warms up, and only then switches routing.</li>
<li>Settings that differ between environments must be slot-sticky; managed identity, custom domain and scale stay with the slot.</li>
<li>Rollback is swapping again, but a swap does not undo data; a health check removes a bad instance only when there are at least two instances.</li>
<li>Log stream is for on-the-spot debugging; for the long term use diagnostic settings into Log Analytics. Every lab ends with <code>az group delete</code>.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure App Service documentation</span><span class="lc-sub">Root page: Node/Java quickstarts, plans, configuration, deployment, slots, logs.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Set up staging environments in App Service</span><span class="lc-sub">Swap steps, what is and is not swapped, swap with preview, traffic routing.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/configure-common" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Configure an App Service app</span><span class="lc-sub">App settings, connection strings, naming rules and slot-sticky settings.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/troubleshoot-diagnostic-logs" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Enable diagnostics logging</span><span class="lc-sub">Log types per operating system, Log stream and sending logs to Azure Monitor.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/monitor-instances-health-check" target="_blank" rel="noopener">
  <span class="lc-ico">❤️</span>
  <span class="lc-body"><span class="lc-title">Health check</span><span class="lc-sub">How App Service pings, removes and replaces unhealthy instances.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — postmortem of the 31 Jan 2017 database outage</span><span class="lc-sub">Why a backup you have never restored cannot be trusted.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · App Service (dịch vụ chạy web có sẵn)</span>
<h2>App Service: đưa mã Node hoặc Spring Boot lên, còn máy, hệ điều hành và load balancer để Azure lo</h2>
<p class="lead">Bài này trả lời một câu: làm sao deploy một web app mà không phải thuê máy ảo, vá hệ điều hành hay tự dựng nginx? Bạn sẽ phân biệt <strong>App Service plan</strong> (gói máy chủ chung, nơi tính tiền) với <strong>web app</strong> (ứng dụng của bạn), cấu hình bằng <strong>app settings</strong> (biến môi trường do nền tảng nhập hộ), deploy không ngừng bằng <strong>deployment slot</strong> rồi <strong>swap</strong> (hoán đổi), và đọc <strong>log stream</strong> (dòng log chảy trực tiếp) khi app chết. Học xong, bạn dựng được một web app Node có slot staging, swap, rollback, rồi xoá sạch bằng một lệnh.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-4-3-app-service/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-4-3-app-service/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">Cloud AWS 7.4 — Chọn: EC2 vs ECS vs EKS vs App Runner</a>: bạn đã so các cách chạy ứng dụng trên AWS, từ tự quản máy (EC2) tới nền tảng chạy hộ (App Runner). App Service nằm ở phía "chạy hộ" của thang đó. Bài này không dạy lại việc chọn kiểu tính toán; nó chỉ dạy những chỗ App Service có tên gọi và cách vận hành riêng: plan tách khỏi app, slot, và app settings.</p></div>
<p>Nền về máy ảo nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">bài 4.1</a>, nền về co giãn ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">bài 4.2</a>. Hôm nay là bước tiếp theo: bỏ luôn cả máy.</p>

<h3>Tuần đầu thực tập: "deploy bản mới lên staging rồi đẩy lên prod, em làm được không?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing cho một khách hàng dùng Azure. Mentor cấp cho bạn quyền Contributor trên <em>một</em> resource group, rồi nhắn: "Có web app Node tên labflow-api, chạy trên App Service. Em deploy bản mới vào slot staging, kiểm xong thì swap lên production. Đừng đụng vào plan, nhiều app khác dùng chung." Bạn cần hiểu ngay bốn thứ: plan là gì mà không được đụng, slot là gì, swap làm gì với cấu hình, và nếu app chết thì xem log ở đâu. Đó chính là bốn phần của bài.</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho chạy ứng dụng web</h3>
<p>Bảng chính thức của Microsoft nằm ở trang <em>aws-professional</em> (link cuối bài). Phần liên quan bài này:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS (đã học)</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Chạy web app, không quản máy</td><td>Elastic Beanstalk, App Runner</td><td>App Service</td><td>Cùng ý "đưa mã/ảnh lên, nền tảng lo phần còn lại". Điểm riêng của Azure: <strong>plan</strong> là tài nguyên tách rời, nhiều app dùng chung máy của plan</td></tr>
<tr><td>Biến môi trường của app</td><td>Cấu hình môi trường Beanstalk, biến của App Runner</td><td>App settings</td><td>Nhập ở tài nguyên web app; nền tảng đưa vào tiến trình như biến môi trường; có cờ "dính slot"</td></tr>
<tr><td>Bản dựng sẵn để đổi nhanh</td><td>Beanstalk swap CNAME giữa hai môi trường</td><td>Deployment slot + swap</td><td>Slot nằm TRONG một web app, dùng chung plan; swap hoán đổi nội dung và định tuyến</td></tr>
<tr><td>Lấy bí mật từ két</td><td>Secrets Manager (đã học 6.3)</td><td>Key Vault reference trong app settings</td><td>App không gọi API két; nền tảng tự điền giá trị vào biến (chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>)</td></tr>
<tr><td>Xem log</td><td>CloudWatch Logs (đã học 10.1)</td><td>Log stream, Azure Monitor / Log Analytics</td><td>Log stream chỉ là cửa sổ xem trực tiếp, không phải nơi lưu lâu dài</td></tr>
<tr><td>Kiểm sức khoẻ để loại máy hỏng</td><td>Health check của target group (ALB)</td><td>Health check của App Service</td><td>Cần ít nhất hai instance mới có tác dụng loại (xem phần Health check)</td></tr>
</tbody>
</table>

<h3>Liên tưởng: căn hộ dịch vụ và phòng chờ</h3>
<p><strong>App Service</strong> giống căn hộ dịch vụ: bạn chỉ mang đồ đạc (mã) đến ở; điện, nước, dọn dẹp, bảo trì toà nhà là việc của chủ nhà (Azure). <strong>App Service plan</strong> là hợp đồng thuê một tầng: tầng có mấy phòng (số máy), phòng to hay nhỏ (cỡ máy), và hoá đơn gửi theo tầng. <strong>Web app</strong> là mỗi hộ ở trong tầng đó; nhiều hộ cùng tầng dùng chung điện nước của tầng. <strong>Deployment slot</strong> là một phòng chờ dựng sẵn đồ đạc: bạn bày biện xong phòng chờ, kiểm tra, rồi <em>đổi biển số phòng</em> cho khách bước vào phòng đã sẵn sàng. Biển số cũ được treo sang phòng chờ, nên muốn quay lại chỉ cần đổi biển lần nữa.</p>

<h3>Plan và web app: hai tài nguyên, hai việc</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Subscription (hợp đồng, hoá đơn)</span><span class="lz-v">hoá đơn Azure của bạn; ngân sách và cảnh báo đặt ở đây (bài 1.4)</span></div>
<div class="lz-layer"><span class="lz-k">Resource group (thùng đồ dự án)</span><span class="lz-v">chứa plan và web app; xoá thùng là xoá hết (bài 1.2)</span></div>
<div class="lz-layer"><span class="lz-k">App Service plan</span><span class="lz-v">hệ điều hành, vùng, số instance, cỡ instance, pricing tier — CHỖ TÍNH TIỀN</span></div>
<div class="lz-layer"><span class="lz-k">Web app (nhiều app có thể chung một plan)</span><span class="lz-v">mã của bạn, app settings, hostname, slot — các app cùng plan dùng chung các VM instance</span></div>
<div class="lz-layer"><span class="lz-k">Deployment slot (production, staging, …)</span><span class="lz-v">mỗi slot là một app sống có hostname riêng; slot dùng chung plan</span></div>
</div>
<p>Theo trang "App Service plans" (đọc ngày 09/12/2026), plan xác định: hệ điều hành (Windows hoặc Linux), vùng (region), số VM instance, cỡ VM instance và pricing tier (bậc giá). Các app cùng plan chạy trên cùng các VM instance và <strong>co giãn cùng nhau</strong>. Từ bậc Basic trở lên, tiền tính theo từng VM instance của plan, không tính theo từng app. Hai bậc đầu khác hẳn: Free không tính tiền, còn <strong>Shared tính theo thời gian CPU (CPU minutes), không theo VM instance</strong>, và có hạn mức 240 phút CPU mỗi ngày (Free: 60 phút). Hệ quả thực tế: <strong>xoá web app chưa chắc dừng tiền, vì plan vẫn còn máy</strong>. Muốn dừng hẳn, xoá plan hoặc cả resource group.</p>

<h3>Chọn bậc giá: bảng đọc từ trang giới hạn của Azure</h3>
<p>Giá thay đổi nên bài không chép số tiền (xem trang giá chính thức ở cuối bài). Còn <em>khả năng</em> của từng bậc thì tài liệu "Azure App Service limits" (cập nhật 29/09/2026, đọc ngày 09/12/2026) ghi như sau; nhớ kiểm lại khi bạn đọc vì Microsoft có thể đổi:</p>
<table>
<thead><tr><th>Tính năng</th><th>Free</th><th>Shared</th><th>Basic</th><th>Standard</th><th>Premium</th><th>Isolated</th></tr></thead>
<tbody>
<tr><td>Chạy Linux</td><td>có</td><td>không (ô trống trên trang)</td><td>có</td><td>có</td><td>có</td><td>có</td></tr>
<tr><td>Số instance tối đa (scale out)</td><td>1 dùng chung</td><td>1 dùng chung</td><td>3</td><td>10</td><td>20 (v1); 30 (v2, v3, v4)</td><td>100</td></tr>
<tr><td>Staging slot mỗi app</td><td>không</td><td>không</td><td>không</td><td>5</td><td>20</td><td>20</td></tr>
<tr><td>Autoscale</td><td>không</td><td>không</td><td>không</td><td>có</td><td>có</td><td>có</td></tr>
<tr><td>Always On (giữ app luôn nạp)</td><td>không</td><td>không</td><td>có</td><td>có</td><td>có</td><td>có</td></tr>
<tr><td>Hạn mức CPU</td><td>60 phút/ngày</td><td>240 phút/ngày</td><td colspan="4">không giới hạn, trả theo giá chuẩn</td></tr>
</tbody>
</table>
<p>Ba điều rút ra: (1) Free và Shared chạy chung máy với app của người khác và có hạn mức CPU (Shared tính theo thời gian CPU chứ không theo VM instance), chỉ để thử; (2) <strong>slot cần bậc Standard trở lên</strong>, nên lab hôm nay dùng Standard (S1) và phải dọn ngay; (3) Basic có Always On nhưng không có slot và không autoscale.</p>

<h3>Chạy thử từng bước 1 — để CLI tự kể các tham số</h3>
<p>Bước này không cần tài khoản Azure: <code>az … --help</code> chỉ đọc mô tả có sẵn trong công cụ. Chương trình dưới trích tuỳ chọn của tám lệnh sẽ dùng ở lab (chạy thật với Azure CLI 2.93.0 trên máy soạn; không đăng nhập, không gọi mạng).</p>
<pre><code class="language-javascript">// Chạy THẬT: az ... --help (Azure CLI 2.93.0), không đăng nhập, không gọi mạng.
import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong' };
const help = (args) =&gt; execFileSync('az', [...args, '--help'], { env, encoding: 'utf8' });
const gom = (s) =&gt; s.replace(/&#92;s+/g, ' ').trim();
function tuyChon(text, ten, dai = 230) {
  const lines = text.split('&#92;n');
  const i = lines.findIndex((l) =&gt; new RegExp(&#96;^&#92;&#92;s{4}&#36;{ten}(&#92;&#92;s|$)&#96;).test(l));
  if (i &lt; 0) return &#96;&#36;{ten}: (không thấy)&#96;;
  let blk = lines[i];
  for (let j = i + 1; j &lt; lines.length &amp;&amp; /^&#92;s{20,}&#92;S/.test(lines[j]); j++) blk += ' ' + lines[j];
  return gom(blk).slice(0, dai);
}
const nhom = [
  [['appservice', 'plan', 'create'], ['--sku', '--is-linux', '--number-of-workers']],
  [['webapp', 'create'], ['--runtime', '--plan']],
  [['webapp', 'config', 'appsettings', 'set'], ['--settings', '--slot-settings']],
  [['webapp', 'deployment', 'slot', 'create'], ['--slot', '--configuration-source']],
  [['webapp', 'deployment', 'slot', 'swap'], ['--action', '--target-slot']],
  [['webapp', 'log', 'config'], ['--application-logging', '--docker-container-logging', '--level']],
  [['webapp', 'log', 'tail'], ['--provider']],
  [['webapp', 'deploy'], ['--type', '--src-path']],
];
for (const [cmd, opts] of nhom) {
  console.log('== az ' + cmd.join(' '));
  const t = help(cmd);
  for (const o of opts) console.log(tuyChon(t, o));
}</code></pre>
<div class="out">== az appservice plan create
--sku : The pricing tiers, e.g., F1(Free), D1(Shared), B1(Basic Small), B2(Basic Medium), B3(Basic Large), S1(Standard Small), P1V2(Premium V2 Small), P2V2(Premium V2 Medium), P3V2(Premium V2 Large), P0V3(Premium V3 Extra Small), 
--is-linux : Host web app on Linux worker. Defaults to true unless --hyper-v or --is-managed-instance is specified. Use "--is-linux false" to create a Windows plan. Allowed values: false, true.
--number-of-workers : Number of workers to be allocated. Default: 1.
== az webapp create
--runtime -r : Canonicalized web runtime in the format of Framework:Version, e.g. "PYTHON:3.14".Use &#96;az webapp list-runtimes&#96; for available list.
--plan -p [Required] : Name or resource id of the app service plan. Use 'appservice plan create' to get one.
== az webapp config appsettings set
--settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. See https://go.microsoft.com/fwlink/?linkid=2219923 for more information on file format and editing app settings in bulk.
--slot-settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. Given setting are added to the configuration and marked as Deployment slot setting by default.
== az webapp deployment slot create
--slot -s [Required] : The name of the slot.
--configuration-source : Source slot to clone configurations from. Use web app's name to refer to the production slot.
== az webapp deployment slot swap
--action : Swap types. use 'preview' to apply target slot's settings on the source slot first; use 'swap' to complete it; use 'reset' to reset the swap. Allowed values: preview, reset, swap. Default: swap.
--target-slot : Target slot to swap, default to 'production'.
== az webapp log config
--application-logging : Configure application logging. Allowed values: azureblobstorage, filesystem, off.
--docker-container-logging : Configure gathering STDOUT and STDERR output from container. Allowed values: filesystem, off.
--level : Logging level. Allowed values: error, information, verbose, warning.
== az webapp log tail
--provider : By default all live traces configured by &#96;az webapp log config&#96; will be shown, but you can scope to certain providers/folders, e.g. 'application', 'http', etc. For details, check out https://github.com/projectkudu/kud
== az webapp deploy
--type : Used to override the type of artifact being deployed. Allowed values: ear, jar, lib, startup, static, war, zip.
--src-path : Path of the artifact to be deployed. Ex: "myapp.zip" or "/myworkspace/apps/myapp.war".</div>
<p>Điểm đáng nhớ từ output thật: (1) <code>--is-linux</code> mặc định <code>true</code> ở bản CLI này, muốn plan Windows phải ghi <code>--is-linux false</code>; (2) <code>--slot-settings</code> của <code>appsettings set</code> vừa đặt giá trị vừa đánh dấu "dính slot"; (3) <code>slot swap</code> có <code>--action</code> với ba giá trị <code>preview</code>, <code>reset</code>, <code>swap</code>, mặc định <code>swap</code>, và <code>--target-slot</code> mặc định <code>production</code>; (4) <code>webapp deploy</code> nhận <code>--type</code> gồm <code>jar</code>, <code>war</code>, <code>zip</code>… và <code>--src-path</code>.</p>

<h3>Node trên App Service: ba điều app phải biết</h3>
<p>Theo trang "Configure a Node.js app" (đọc 09/12/2026): (1) App Service đặt biến môi trường <code>PORT</code> trong container Node và chuyển request tới đúng cổng đó, nên app phải nghe <code>process.env.PORT</code> thay vì cổng cứng; (2) nếu thư mục có một trong các tệp <code>bin/www</code>, <code>server.js</code>, <code>app.js</code>, <code>index.js</code>, <code>hostingstart.js</code>, <code>process.json</code> hay <code>ecosystem.config.js</code> thì container có thể dùng PM2 để chạy, nhưng <strong>với các bản Node sau Node 14 LTS container không còn tự khởi động bằng PM2</strong>: muốn dùng PM2 phải đặt lệnh khởi động <code>pm2 start server.js --no-daemon</code>, còn không thì app chạy bằng script <code>start</code> trong <code>package.json</code> (vì vậy lab cần script này); trang xếp <code>npm start</code> vào loại "chỉ dùng cho phát triển" (development use only); (3) lệnh khởi động tự đặt bằng <code>az webapp config set --startup-file</code>. Chọn phiên bản Node thì dùng <code>--runtime</code> theo dạng <code>NODE:số-phiên-bản</code> (trang ví dụ <code>NODE:26</code>); danh sách hiện có xem bằng <code>az webapp list-runtimes --os linux</code> sau khi đăng nhập.</p>
<p>Đây là app tối giản cho lab, <code>app/server.js</code>. Nó nghe <code>PORT</code>, có <code>/health</code>, và ghi mỗi request thành một dòng JSON ra stdout (đúng thứ Log stream sẽ hiện):</p>
<pre><code class="language-javascript">// LabFlow API tối giản cho App Service (Node trên Linux): nghe cổng ở PORT, ghi log ra stdout.
const http = require('node:http');

const VERSION = process.env.APP_VERSION || '1';
const port = Number(process.env.PORT || 3000);

const server = http.createServer((req, res) =&gt; {
  const started = Date.now();
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('ok');
  } else if (req.url !== '/') {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  } else {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ app: 'labflow-api', version: VERSION, appEnv: process.env.APP_ENV || 'unset' }));
  }
  console.log(JSON.stringify({ level: 'info', msg: 'request', method: req.method, path: req.url, status: res.statusCode, ms: Date.now() - started }));
});

server.listen(port, () =&gt; console.log(JSON.stringify({ level: 'info', msg: 'listening', port, version: VERSION })));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>

<h3>Cấu hình bằng app settings: biến môi trường do nền tảng nhập hộ</h3>
<p>Trang "Configure an App Service app" (đọc 09/12/2026) nói: app settings là biến được truyền cho mã của bạn dưới dạng <strong>biến môi trường</strong>; chúng luôn được <strong>mã hoá khi lưu</strong> (encrypted at rest); và <strong>thêm, xoá hay sửa app settings làm app khởi động lại</strong>. Chạy thử để thấy tận mắt. Chương trình dưới tự đóng vai nền tảng: nó nhập các biến vào rồi chạy <code>labflow-node.mjs</code> (nghe cổng 20450), sau đó "sửa một setting" bằng cách chạy lại tiến trình với biến mới. Lưu ý: đây là <code>labflow-node.mjs</code>, bản riêng của phần này, in thêm <code>dbHost</code> và <code>roomBooking</code>; nó <strong>khác</strong> <code>app/server.js</code> của lab ở trên (cái đó in <code>version</code> và <code>appEnv</code>), nên output hai chỗ không giống nhau là bình thường. Nó không phải App Service thật; chỉ minh hoạ cơ chế "biến môi trường + khởi động lại".</p>
<pre><code class="language-javascript">// CHẠY THẬT: app đọc app settings như biến môi trường; đổi setting = khởi động lại tiến trình.
// Đây KHÔNG phải App Service; ta tự đóng vai nền tảng: truyền env rồi chạy app (cổng 20450).
import { spawn } from 'node:child_process';

const app = new URL('./labflow-node.mjs', import.meta.url).pathname;
async function chay(ten, settings) {
  const child = spawn(process.execPath, [app], { env: { PATH: process.env.PATH, ...settings }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok) =&gt; child.stdout.once('data', (d) =&gt; { process.stdout.write(&#96;[&#36;{ten}] &#36;{d}&#96;); ok(); }));
  const r = await fetch(&#96;http://127.0.0.1:&#36;{settings.PORT}/&#96;);
  console.log(&#96;[&#36;{ten}] GET / -&gt; &#36;{r.status} &#36;{await r.text()}&#96;);
  child.kill('SIGTERM');
  await new Promise((ok) =&gt; child.once('exit', ok));
}
const goc = { PORT: '20450', APP_ENV: 'staging', DATABASE_URL: 'postgres://labflow:gia-lap@staging-db.example.internal/labflow' };
await chay('lần 1', goc);
console.log('--- sửa một app setting (FEATURE_ROOM_BOOKING=on) =&gt; nền tảng khởi động lại app ---');
await chay('lần 2', { ...goc, FEATURE_ROOM_BOOKING: 'on' });

// MÔ PHỎNG quy tắc đổi tên (trang configure-common): trên Linux, dấu hai chấm (:) -&gt; __ ; dấu chấm (.) -&gt; _
const doiTen = (k) =&gt; k.replaceAll(':', '__').replaceAll('.', '_');
console.log('--- MÔ PHỎNG (không phải App Service thật) — quy tắc theo trang configure-common ---');
for (const k of ['ApplicationInsights:InstrumentationKey', 'Logging:LogLevel:Default', 'feature.room-booking']) console.log(&#96;&#36;{k}  -&gt;  &#36;{doiTen(k)}&#96;);</code></pre>
<div class="out">[lần 1] labflow-node nghe ở 127.0.0.1:20450
[lần 1] GET / -&gt; 200 {"app":"labflow-api","appEnv":"staging","dbHost":"staging-db.example.internal","roomBooking":"off"}
--- sửa một app setting (FEATURE_ROOM_BOOKING=on) =&gt; nền tảng khởi động lại app ---
[lần 2] labflow-node nghe ở 127.0.0.1:20450
[lần 2] GET / -&gt; 200 {"app":"labflow-api","appEnv":"staging","dbHost":"staging-db.example.internal","roomBooking":"on"}
--- MÔ PHỎNG (không phải App Service thật) — quy tắc theo trang configure-common ---
ApplicationInsights:InstrumentationKey  -&gt;  ApplicationInsights__InstrumentationKey
Logging:LogLevel:Default  -&gt;  Logging__LogLevel__Default
feature.room-booking  -&gt;  feature_room-booking</div>
<p>Ba dòng cuối là <strong>mô phỏng</strong> quy tắc đặt tên của trang configure-common: với app Linux, dấu hai chấm <code>:</code> đổi thành hai gạch dưới <code>__</code> và dấu chấm <code>.</code> đổi thành một gạch dưới <code>_</code>. Nó bỏ qua mọi thứ khác (ví dụ tên chỉ được gồm chữ, số, dấu chấm và gạch dưới). Với Node bạn ít gặp, vì tên như <code>DATABASE_URL</code> sẵn là hợp lệ.</p>

<h4>Connection string có tiền tố riêng</h4>
<p>Ngoài app settings còn có <em>connection strings</em> (chuỗi kết nối). Trang liệt kê tiền tố biến môi trường theo loại, ví dụ <code>POSTGRESQLCONNSTR_</code> cho PostgreSQL, <code>MYSQLCONNSTR_</code> cho MySQL, <code>SQLAZURECONNSTR_</code> cho Azure SQL, <code>REDISCACHECONNSTR_</code> cho Redis, <code>CUSTOMCONNSTR_</code> cho loại tuỳ ý; trang lấy ví dụ chuỗi MySQL tên <code>connectionstring1</code> sẽ thành biến <code>MYSQLCONNSTR_connectionString1</code>. Với app Node/Spring bạn thường chỉ cần một app setting tên <code>DATABASE_URL</code>, nên đừng thêm phức tạp nếu không cần.</p>

<h4>Bí mật không nên nằm trong app settings dạng chữ thường</h4>
<p>App settings được mã hoá khi lưu, nhưng ai có quyền đọc cấu hình web app là thấy giá trị. Cách tốt hơn là <strong>Key Vault reference</strong> (tham chiếu Key Vault): bạn đặt giá trị của setting thành <code>@Microsoft.KeyVault(VaultName=tên-két;SecretName=tên-bí-mật)</code> (hoặc dạng <code>SecretUri=…</code>), nền tảng dùng managed identity của app để lấy giá trị và đưa vào biến môi trường. Theo trang "Key Vault references" (đọc 09/12/2026): mặc định dùng system-assigned identity; két dùng RBAC thì identity cần role <code>Key Vault Secrets User</code>; nếu tham chiếu <strong>không giải được</strong>, app nhận <em>chính chuỗi tham chiếu</em> thay cho giá trị và có thể lỗi lạ; không ghim phiên bản thì app tự nhận bản mới trong vòng 24 giờ. Managed identity xem ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>, Key Vault ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — app settings không "dính slot" thì chạy theo code khi swap.</strong> Mặc định app settings là loại <em>đi theo nội dung</em>: swap xong, slot production nhận luôn giá trị của slot nguồn. Nếu <code>DATABASE_URL</code> của staging không đánh dấu dính slot, sau swap production có thể trỏ vào CSDL staging. Cách tránh: mọi setting khác nhau giữa môi trường (CSDL, <code>APP_ENV</code>, khoá dịch vụ ngoài) phải đặt bằng <code>--slot-settings</code> hoặc ô "Deployment slot setting" trên portal, rồi kiểm sau lần swap đầu tiên.</p></div>

<h3>Spring Boot trên App Service: JAR có sẵn máy chủ nhúng</h3>
<p>Với Java SE, trang "Configure a Java app" (đọc 09/12/2026) nói App Service chạy được tệp JAR chứa máy chủ nhúng như Spring Boot. Khi deploy bằng <code>az webapp deploy</code> (OneDeploy), JAR được đổi tên thành <code>app.jar</code> và đặt ở <code>/home/site/wwwroot</code>. Thông số JVM đặt bằng app setting <code>JAVA_OPTS</code>; mặc định heap tối đa của JVM là 70% bộ nhớ của plan. Spring Boot đọc biến môi trường sẵn nên bạn <strong>không sửa mã</strong>: app setting <code>DATABASE_URL</code> được <code>application.properties</code> dưới đây đọc qua cú pháp placeholder.</p>
<pre><code class="language-text"># application.properties của LabFlow Spring Boot (chạy trên App Service Linux, Java SE)
server.port=&#36;{PORT:8080}
management.endpoints.web.exposure.include=health
spring.datasource.url=&#36;{DATABASE_URL}</code></pre>
<p>Dòng <code>server.port=&#36;{PORT:8080}</code> nghĩa là "nghe cổng trong biến PORT, nếu không có thì 8080". Trang Java của Microsoft không nói rõ Java SE cần nghe cổng nào; chỉ trang quickstart ghi cho Quarkus: <code>%prod.quarkus.http.port=&#36;{PORT}</code>. Vì vậy cách chắc chắn: deploy, mở Log stream, xem dòng khởi động của Spring in ra cổng nào, rồi đối chiếu. Đây cũng là bài tập dùng log stream thật.</p>
<pre><code class="language-bash"># Spring Boot: build JAR rồi deploy kiểu jar (cần plan + web app Java SE đã tạo; runtime lấy từ az webapp list-runtimes)
./mvnw -q clean package -DskipTests
az webapp deploy --resource-group rg-labflow-appsvc --name "$APP" --src-path target/labflow-0.0.1-SNAPSHOT.jar --type jar
az webapp config appsettings set --resource-group rg-labflow-appsvc --name "$APP" --settings JAVA_OPTS="-Xmx512m" DATABASE_URL="jdbc:postgresql://…"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, Maven và dự án Spring của bạn) — trên máy bạn, cần thấy:</strong> lệnh <code>az webapp deploy</code> kết thúc không lỗi; trong Log stream xuất hiện dòng khởi động của Spring Boot với cổng nó nghe; mở hostname của app trả về trang hoặc JSON của API. <strong>Đạt khi:</strong> bạn trỏ ra được dòng log ghi cổng và <code>GET /actuator/health</code> trả 200 (cần phụ thuộc <code>spring-boot-starter-actuator</code>). Tên tệp JAR trên là ví dụ, thay bằng tên trong thư mục <code>target/</code> của bạn.</p></div>

<h3>Deployment slot: phòng chờ có hostname riêng</h3>
<p>Theo trang "Set up staging environments" (cập nhật 25/11/2026, đọc 09/12/2026): slot là một <strong>app sống có hostname riêng</strong>; nội dung và cấu hình có thể hoán đổi giữa hai slot, kể cả slot production. Slot cần plan bậc Standard, Premium hoặc Isolated, và trang ghi "không tính thêm phí cho việc dùng slot" (slot dùng chung VM của plan nên nó chiếm tài nguyên của plan). Slot mới <strong>không có nội dung</strong> dù bạn nhân cấu hình từ slot khác; bạn phải deploy vào nó. Hostname mặc định của slot <em>thường</em> có dạng <code>tên-site-tên-slot.azurewebsites.net</code>, nhưng app tạo gần đây hay có hậu tố duy nhất theo vùng, dạng <code>tên-site-&lt;hash&gt;.&lt;vùng&gt;-01.azurewebsites.net</code>. Đừng đoán: lấy tên chính xác bằng <code>az webapp deployment slot list --query "[].defaultHostName"</code> (lab dùng đúng lệnh này).</p>

<h3>Swap làm gì, theo từng bước</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Áp cài đặt của đích lên nguồn</span><span class="lz-d">Cài đặt "dính slot" của production được áp lên các instance của staging; staging khởi động lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ khởi động xong</span><span class="lz-d">Nếu có instance lỗi, swap dừng và trả mọi thay đổi về slot nguồn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Warm-up (khởi động ấm)</span><span class="lz-d">Gọi vào đường dẫn khởi động ấm; mã trả về ngoài danh sách cho phép thì dừng swap.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi định tuyến</span><span class="lz-d">Hai slot đổi chỗ. Slot đích vẫn online suốt thời gian chuẩn bị, nên người dùng không thấy gián đoạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Slot nguồn nhận app cũ</span><span class="lz-d">App cũ nằm ở staging với cài đặt của staging, khởi động lại. Muốn rollback: swap lại.</span></div>
</div>
<p>Trang mô tả sáu bước (có thêm bước khởi tạo local cache nếu bạn bật nó); sơ đồ gộp lại thành 5 bước cho dễ nhớ, và <strong>mô phỏng ở phần "Chạy thử từng bước 2" đánh số khớp đúng 5 bước này</strong> (bước 1 và 2 của sơ đồ nằm chung một dòng "bước 1-2" vì cùng là một lần khởi động lại). Điểm mấu chốt: slot nguồn <strong>khởi động lại với cấu hình của production</strong> trước khi nhận traffic, nghĩa là warm-up thử đúng cấu hình thật. Biến <code>WEBSITE_SWAP_WARMUP_PING_PATH</code> đặt đường dẫn gọi (mặc định <code>/</code>) và <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code> liệt kê mã HTTP chấp nhận (ví dụ <code>200,202</code>); mặc định mọi mã đều hợp lệ. Trước khi đọc mã, hai khái niệm: <strong>sticky</strong> (cài đặt "dính slot") là cài đặt ở lại với <em>tên slot</em> khi swap, ví dụ <code>APP_ENV</code> và <code>DB_URL</code>; <strong>free</strong> là cài đặt không dính, đi theo <em>code</em> sang slot mới, ví dụ <code>FLAG_NEW_UI</code>. Đoạn mã dưới là <strong>phần lõi trích ra</strong> từ <code>03-slot-swap.mjs</code>, không chạy riêng được vì thiếu hàm phụ <code>startApp</code> (dựng server thật cho một instance) và <code>dong</code> (đóng server); mã đầy đủ nằm trong tệp <code>03-slot-swap.mjs</code> cạnh bài, và là thứ tạo ra output ở phần sau.</p>
<pre><code class="language-javascript">// Một "instance" = một tiến trình app (cổng riêng). TÊN slot ("production"/"staging") trỏ tới một instance qua bảng định tuyến.
class Inst {
  constructor(port, version, sticky, free) { Object.assign(this, { port, version, sticky, free }); }
  env() { return { ...this.free, ...this.sticky }; }   // sticky = cài đặt "dính slot", free = cài đặt đi theo nội dung khi swap
  async restart() { if (this.srv) { this.srv.closeAllConnections(); await dong(this.srv); } this.srv = await startApp(this.port, this.version, this.env()); }
}
const A = new Inst(20451, 'v1', { APP_ENV: 'production', DB_URL: 'postgres://prod-db/labflow' }, { FLAG_NEW_UI: 'off' });
const B = new Inst(20452, 'v2', { APP_ENV: 'staging', DB_URL: 'postgres://staging-db/labflow' }, { FLAG_NEW_UI: 'on' });
const route = { production: A, staging: B };

const front = http.createServer(async (req, res) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{route[req.headers['x-slot']].port}/&#96;);
  res.writeHead(r.status); res.end(await r.text());
});
await new Promise((r) =&gt; front.listen(20450, '127.0.0.1', r));
const goi = async (slot) =&gt; { const r = await fetch('http://127.0.0.1:20450/', { headers: { 'x-slot': slot } }); return &#96;&#36;{r.status} &#36;{await r.text()}&#96;; };
const xem = async (nhan) =&gt; { console.log(&#96;# &#36;{nhan}&#96;); for (const s of ['production', 'staging']) console.log(&#96;  &#36;{s.padEnd(10)} -&gt; &#36;{await goi(s)}&#96;); };

async function swap(nguon, dich, { warmPath = '/', okStatuses = [200, 202] } = {}) {
  const S = route[nguon], D = route[dich], stickyNguon = S.sticky;
  console.log(&#96;swap &#36;{nguon} -&gt; &#36;{dich}: bước 1-2 — áp cài đặt dính của slot "&#36;{dich}" lên instance của "&#36;{nguon}", khởi động lại, chờ xong&#96;);
  S.sticky = D.sticky; await S.restart();
  const r = await fetch(&#96;http://127.0.0.1:&#36;{S.port}&#36;{warmPath}&#96;);
  console.log(&#96;bước 3 — warm-up GET &#36;{warmPath} trên instance mới -&gt; &#36;{r.status}&#96;);
  if (!okStatuses.includes(r.status)) {
    S.sticky = stickyNguon; await S.restart();
    console.log(&#96;warm-up hỏng =&gt; DỪNG swap, trả cài đặt cũ cho "&#36;{nguon}"; slot "&#36;{dich}" không bị đụng tới&#96;);
    return false;
  }
  route[nguon] = D; route[dich] = S;                  // bước 4: đổi định tuyến
  console.log('bước 4 — đã đổi định tuyến');
  D.sticky = stickyNguon; await D.restart();           // bước 5: instance cũ của đích nay đứng dưới tên "nguon": áp cài đặt dính của tên đó
  console.log('bước 5 — instance cũ nhận cài đặt dính của slot nó vừa về, khởi động lại');
  return true;</code></pre>

<h3>Cái gì đi theo khi swap, cái gì ở lại</h3>
<table>
<thead><tr><th>Đi theo nội dung (được swap)</th><th>Ở lại với slot (không swap)</th></tr></thead>
<tbody>
<tr><td>Phiên bản Node/Java/…, 32/64-bit, WebSockets</td><td>Custom domain name, chứng chỉ không công khai và cài đặt TLS/SSL</td></tr>
<tr><td>App settings và connection strings (trừ cái bạn đánh dấu dính slot)</td><td>Scale settings, WebJobs schedulers</td></tr>
<tr><td>Handler mappings, public certificates, WebJobs content</td><td>Managed identities</td></tr>
<tr><td>Hybrid connections, service endpoints, Azure CDN, path mappings</td><td>Virtual network integration, publishing endpoints</td></tr>
<tr><td>Mounted storage accounts</td><td>Protocol (Https Only, TLS version), IP restrictions, Always On, diagnostic log settings, CORS (các mục này đổi được bằng <code>WEBSITE_OVERRIDE_PRESERVE_DEFAULT_STICKY_SLOT_SETTINGS</code>, nhưng chỉ cả nhóm, không chọn từng cái)</td></tr>
</tbody>
</table>
<p>Hệ quả cần nhớ: <strong>managed identity không đi theo swap</strong>. Mỗi slot có identity riêng, nên quyền đọc Key Vault phải được cấp cho identity của <em>cả hai</em> slot (hoặc dùng một user-assigned identity gắn cho cả hai). Quên điều này thì Key Vault reference của slot mới sẽ "không giải được" như đã nói ở trên. Bảng trên lấy từ trang staging slots (25/11/2026).</p>

<h3>Chạy thử từng bước 2 — mô phỏng swap, warm-up hỏng và rollback</h3>
<p>Chương trình dưới là <strong>MÔ PHỎNG</strong>, không phải App Service. Nó dựng hai "instance" là server <code>node:http</code> thật (cổng 20451 và 20452), một bộ định tuyến ở cổng 20450, và áp đúng thứ tự của trang tài liệu: áp cài đặt dính của đích lên nguồn, khởi động lại, warm-up, rồi mới đổi định tuyến. Nó <strong>bỏ qua</strong> nhiều instance, local cache, xác thực và thời gian chờ thật (trang ghi chờ 90 giây, thử tối đa 5 lần). Kịch bản: (a) swap v2 lên production; (b) rollback bằng swap lại; (c) v3 cần schema CSDL mới hơn schema của production nên warm-up trả 500 và swap bị dừng. Schema và "v3 cần schema 3" là số tự đặt của bài để minh hoạ, không phải đo từ Azure.</p>
<div class="out"># ban đầu: production chạy v1, staging chạy v2
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v2 | APP_ENV=staging | DB=staging-db | flag=on
swap staging -&gt; production: bước 1-2 — áp cài đặt dính của slot "production" lên instance của "staging", khởi động lại, chờ xong
bước 3 — warm-up GET / trên instance mới -&gt; 200
bước 4 — đã đổi định tuyến
bước 5 — instance cũ nhận cài đặt dính của slot nó vừa về, khởi động lại
# sau swap: v2 ở production (APP_ENV, DB giữ theo slot; flag đi theo code), v1 nằm ở staging
  production -&gt; 200 LabFlow v2 | APP_ENV=production | DB=prod-db | flag=on
  staging    -&gt; 200 LabFlow v1 | APP_ENV=staging | DB=staging-db | flag=off
--- rollback: swap lại đúng hai slot ngay (trang: "swapping the same two slots immediately") ---
swap staging -&gt; production: bước 1-2 — áp cài đặt dính của slot "production" lên instance của "staging", khởi động lại, chờ xong
bước 3 — warm-up GET / trên instance mới -&gt; 200
bước 4 — đã đổi định tuyến
bước 5 — instance cũ nhận cài đặt dính của slot nó vừa về, khởi động lại
# sau swap lần 2: v1 về production, v2 về staging (như ban đầu)
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v2 | APP_ENV=staging | DB=staging-db | flag=on
--- đưa v3 (cần schema 3) vào staging, rồi swap ---
# trước swap
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v3 | APP_ENV=staging | DB=staging-db | flag=on
swap staging -&gt; production: bước 1-2 — áp cài đặt dính của slot "production" lên instance của "staging", khởi động lại, chờ xong
bước 3 — warm-up GET / trên instance mới -&gt; 500
warm-up hỏng =&gt; DỪNG swap, trả cài đặt cũ cho "staging"; slot "production" không bị đụng tới
# sau lần swap bị dừng: production nguyên vẹn
  production -&gt; 200 LabFlow v1 | APP_ENV=production | DB=prod-db | flag=off
  staging    -&gt; 200 LabFlow v3 | APP_ENV=staging | DB=staging-db | flag=on</div>
<p>Đọc từng đoạn: sau swap đầu tiên, production chạy v2 nhưng vẫn <code>APP_ENV=production</code> và <code>DB=prod-db</code> (hai setting đó dính slot), còn <code>flag=on</code> đi theo code. Swap lần hai đưa mọi thứ về như cũ: đó là rollback. Ở lần cuối, bước warm-up nhận 500 vì v3 đòi schema 3 mà prod-db mới ở schema 2, nên <strong>production không hề đổi</strong>. Lưu ý: mô phỏng đặt sẵn danh sách mã chấp nhận là 200 và 202. Trên App Service thật, mặc định mọi mã đều hợp lệ nên trả 500 <strong>vẫn swap</strong>; muốn được chặn như ở đây, bạn phải đặt <code>WEBSITE_SWAP_WARMUP_PING_PATH=/health</code> và <code>WEBSITE_SWAP_WARMUP_PING_STATUSES=200,202</code>. Slot staging "ăn" cấu hình production trước khi nhận traffic chính là lý do swap bắt được lỗi cấu hình mà test ở staging không bắt được.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — swap đổi code chứ không đổi dữ liệu.</strong> Rollback bằng swap trả lại bản code cũ ngay, nhưng nếu bản mới đã chạy migration xoá hoặc đổi tên cột, bản cũ có thể chết với schema mới. Trang tài liệu không nói gì về schema; đây là kinh nghiệm chung: đổi schema theo kiểu "mở rộng rồi thu hẹp" (thêm cột trước, bỏ cột ở lần phát hành sau) để cả hai phiên bản code chạy được trên cùng schema. Slot cũng không thay cho sao lưu: bài học của GitLab.com ngày 31/01/2017 (postmortem chính thức) là sao lưu chỉ có giá trị khi đã diễn tập phục hồi.</p></div>

<h4>Swap with preview, traffic %, auto swap</h4>
<p><strong>Swap with preview</strong> (<code>--action preview</code>) dừng sau bước 1: slot nguồn đã chạy với cấu hình production để bạn kiểm tra; hoàn tất bằng <code>--action swap</code>, huỷ bằng <code>--action reset</code> (đúng ba giá trị trong output thật phía trên). Không dùng được nếu xác thực của site bật ở một trong hai slot. <strong>Traffic %</strong> cho phép chuyển một phần request ngẫu nhiên sang slot (<code>az webapp traffic-routing set --distribution staging=15</code>); người dùng bị ghim vào slot qua cookie <code>x-ms-routing-name</code> khoảng một giờ. Còn <strong>auto swap</strong>: trang ghi rõ là <em>không hỗ trợ</em> cho web app trên Linux và Web App for Containers, nên với Node/Spring trên Linux bạn swap bằng lệnh hoặc bằng bước pipeline.</p>

<h3>Deploy vào slot bằng pipeline (azure-pipelines.yml)</h3>
<p>Ở công ty không ai gõ <code>az webapp deploy</code> bằng tay: pipeline làm việc đó. Khung dưới đây dùng task <code>AzureWebApp@1</code> với <code>deployToSlotOrASE: true</code> và <code>slotName: staging</code> để đưa bản mới vào slot, rồi task <code>AzureAppServiceManage@0</code> với <code>Action: 'Swap Slots'</code> để swap. <code>azureSubscription</code> là tên <strong>service connection</strong> (kết nối cho phép pipeline hành động trên Azure, học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a>). Job kiểu <code>deployment</code> gắn với một environment để có thể bắt phê duyệt trước khi chạy (<a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">bài 9.5</a>); nhịp pipeline cơ bản ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">bài 9.2</a>.</p>
<pre><code class="language-yaml"># azure-pipelines.yml (rút gọn) — deploy vào slot staging rồi swap lên production
trigger: [main]
pool: { vmImage: ubuntu-latest }
variables:
  azureSubscription: sc-labflow-azure     # TÊN service connection (bài 9.4), không phải khoá
  appName: labflow-api-cuong01
  rg: rg-labflow-appsvc
stages:
- stage: Build                            # đóng gói mã thành artifact "drop" cho stage sau
  jobs:
  - job: package
    steps:
    - script: cd app &amp;&amp; zip -r "$(Build.ArtifactStagingDirectory)/app.zip" .
    - publish: $(Build.ArtifactStagingDirectory)/app.zip
      artifact: drop
- stage: Deploy
  jobs:
  - deployment: deploy                    # job kiểu deployment gắn với environment (có thể bắt duyệt, bài 9.5)
    environment: labflow-prod
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebApp@1
            displayName: Deploy vào slot staging
            inputs:
              azureSubscription: $(azureSubscription)
              appType: webAppLinux
              appName: $(appName)
              deployToSlotOrASE: true
              resourceGroupName: $(rg)
              slotName: staging
              package: $(Pipeline.Workspace)/drop/app.zip
          # ... ở đây chạy smoke-test vào hostname của slot staging ...
          - task: AzureAppServiceManage@0
            displayName: Swap staging lên production
            inputs:
              azureSubscription: $(azureSubscription)
              Action: 'Swap Slots'
              WebAppName: $(appName)
              ResourceGroupName: $(rg)
              SourceSlot: staging
              SwapWithProduction: true</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, Azure DevOps organization và service connection) — trên máy bạn, cần thấy:</strong> bước deploy xanh, smoke-test vào hostname của slot staging trả 200, bước swap xanh, rồi hostname production trả đúng <code>version</code> mới. <strong>Đạt khi:</strong> lịch sử Activity log của web app có một thao tác swap do service connection thực hiện. Tên input (<code>Action</code>, <code>SourceSlot</code>, <code>SwapWithProduction</code>…) lấy từ trang tham chiếu task của Microsoft; kiểm lại đúng phiên bản task khi bạn dùng.</p></div>

<h3>Health check: loại instance hỏng khỏi load balancer</h3>
<p>Health check (kiểm tra sức khoẻ) là một đường dẫn bạn chọn (ví dụ <code>/health</code>); không có đường mặc định. Theo trang "Health check" (cập nhật 25/11/2026, đọc 09/12/2026): App Service gọi đường dẫn đó trên mọi instance mỗi phút; mã 200–299 là khoẻ (chuyển hướng 302 không được theo); không khoẻ sau 10 lần liên tiếp (mặc định, đổi bằng <code>WEBSITE_HEALTHCHECK_MAXPINGFAILURES</code> từ 2 đến 10) thì instance bị loại khỏi load balancer; nếu vẫn hỏng một giờ thì bị thay bằng instance mới (tối đa một instance mỗi giờ). Điều quan trọng: <strong>app có đúng một instance thì load balancer không loại nó</strong>; trang khuyên có ít nhất hai instance. Đổi cấu hình health check làm app khởi động lại. Mô phỏng dưới đây chạy lại đúng các quy tắc đó (không phải App Service thật; bỏ qua giới hạn thay trong ngày và <code>WEBSITE_HEALTHCHECK_MAXUNHEALTHYWORKERPERCENT</code>).</p>
<div class="out">== A: 2 instance, MAXPINGFAILURES=10; instance #1 bắt đầu trả 500 từ phút 3 ==
phút 12: instance #1 bị LOẠI khỏi load balancer (10 lần hỏng liên tiếp)
phút 62: instance #1 hỏng đủ 60 phút =&gt; bị THAY bằng instance mới
== B: 2 instance, MAXPINGFAILURES=2; instance #1 bắt đầu trả 500 từ phút 3 ==
phút 4: instance #1 bị LOẠI khỏi load balancer (2 lần hỏng liên tiếp)
phút 62: instance #1 hỏng đủ 60 phút =&gt; bị THAY bằng instance mới
== C: 1 instance, MAXPINGFAILURES=10; instance #1 bắt đầu trả 500 từ phút 3 ==
hết phút 62: instance #1 vẫn TRONG load balancer dù 60 lần hỏng liên tiếp (chỉ một instance nên không bị loại)</div>
<p>Bạn thấy ở kịch bản C: với một instance, dù 60 lần hỏng liền nhau instance vẫn đứng trong load balancer. Cách bật bằng portal: Monitoring → Health check → Enable, nhập đường dẫn. Trên CLI, thuộc tính site config tên <code>healthCheckPath</code>; bạn có thể thử đặt qua <code>az webapp config set --generic-configurations</code> rồi tự kiểm bằng <code>az webapp config show</code>, nhưng bài này không khẳng định cú pháp đó vì trang health check không đưa lệnh CLI.</p>

<h3>Log stream: xem app đang nói gì</h3>
<p>Theo trang "Enable diagnostics logging" (đọc 09/12/2026): trên App Service, loại log <em>application logs</em> và <em>deployment logs</em> có ở cả Windows và Linux; còn web server logs, detailed error messages và failed request tracing chỉ có ở Windows. Log stream phát những gì app ghi ra console cùng các tệp <code>.txt</code>, <code>.log</code>, <code>.htm</code> trong <code>/home/LogFiles</code>. Mở bằng portal: Monitoring → Log stream. Với Linux/container, bật Application logging = File System ở mục App Service logs. Chương trình dưới chạy <code>app/server.js</code> thật, bắt stdout, rồi lọc bằng jq: đây là dạng dòng bạn sẽ thấy.</p>
<div class="out">== stdout của app (đây là thứ Log stream sẽ hiện) ==
{"level":"info","msg":"listening","port":20450,"version":"2"}
{"level":"info","msg":"request","method":"GET","path":"/","status":200,"ms":2}
{"level":"info","msg":"request","method":"GET","path":"/health","status":200,"ms":0}
{"level":"info","msg":"request","method":"GET","path":"/khong-co","status":404,"ms":1}
== lọc bằng jq: chỉ các dòng có status &gt;= 400 (jq 1.7.1 thật) ==
{"level":"info","msg":"request","method":"GET","path":"/khong-co","status":404,"ms":1}</div>
<p>Lưu ý bốn điều. (1) CLI có <code>az webapp log tail</code> nhưng trang cảnh báo lệnh này "có thể không chạy với web app trên plan Linux"; hãy ưu tiên Log stream trên portal (và nếu dùng trong script thì luôn bọc bằng <code>timeout</code>, vì lệnh này không tự dừng). (2) Tài liệu nói bật filesystem logging ở mục Windows "tự tắt sau 12 giờ"; mục Linux không nhắc, nên đừng giả định, hãy kiểm khi dùng. (3) Log stream chỉ là cửa sổ xem trực tiếp; lưu lâu dài thì dùng diagnostic settings gửi sang storage account, Event Hubs hoặc Log Analytics workspace (trang nói thêm diagnostic setting sẽ thêm app settings và làm app khởi động lại; bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> dạy truy vấn KQL). (4) Muốn log dễ lọc thì ghi mỗi dòng một đối tượng JSON như app trên, đúng thói quen trong <a href="/courses/log-tu-a-den-z">khoá Log từ A đến Z</a>.</p>

<h3>Chạy thử từng bước 3 — lab trên tài khoản của bạn (tốn tiền thật, dọn ngay)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (tài khoản, ngân sách và cảnh báo đã đặt, Azure CLI đã đăng nhập). Tạo thư mục <code>labflow-appsvc/</code>, trong đó thư mục <code>app/</code> chứa hai tệp <code>server.js</code> và <code>package.json</code> như trên (<code>package.json</code> chỉ cần <code>name</code>, <code>version</code> và script <code>start</code> là <code>node server.js</code>). Trên Windows, lệnh <code>zip</code> có thể không sẵn; dùng Git Bash hoặc thay bằng <code>Compress-Archive</code> của PowerShell, nhớ để <code>server.js</code> ở gốc tệp zip. Trước khi chạy: <code>az webapp list-runtimes --os linux</code> để chọn runtime Node còn được hỗ trợ.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 4.3 — App Service: plan, web app, app settings, slot, swap, log (TỐN TIỀN THẬT khi plan chạy — dọn bằng lab-don.sh).
# Cần: đã đăng nhập (az login) và đã đặt ngân sách + cảnh báo ở bài 0.1. Chạy trong thư mục chứa app/ (server.js, package.json).
set -euo pipefail

RG="rg-labflow-appsvc"
LOC="&#36;{LOC:-southeastasia}"        # vùng bạn được phép dùng; kiểm trang vùng của Azure
PLAN="plan-labflow"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là chuỗi chữ thường ngắn của bạn, ví dụ SUFFIX=cuong01}"
APP="labflow-api-&#36;{SUFFIX}"          # tên web app phải DUY NHẤT toàn cầu
RUNTIME="&#36;{RUNTIME:?đặt RUNTIME từ kết quả az webapp list-runtimes --os linux, dạng NODE:&lt;phiên bản&gt;}"

# 1) Resource group riêng, có tag chủ sở hữu/môi trường/chi phí
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) App Service plan Linux, tầng Standard (S1) vì deployment slot cần Standard trở lên
az appservice plan create --resource-group "$RG" --name "$PLAN" --sku S1 --is-linux

# 3) Web app Node
az webapp create --resource-group "$RG" --plan "$PLAN" --name "$APP" --runtime "$RUNTIME"

# 4) App settings: APP_ENV là cài đặt DÍNH slot; APP_VERSION đi theo nội dung khi swap
az webapp config appsettings set --resource-group "$RG" --name "$APP" --slot-settings APP_ENV=production
az webapp config appsettings set --resource-group "$RG" --name "$APP" --settings APP_VERSION=1

# 5) Đóng gói và deploy bản v1 (zip có server.js ở gốc, không bọc thêm thư mục)
(cd app &amp;&amp; zip -r ../app.zip . -x '*.DS_Store')
az webapp deploy --resource-group "$RG" --name "$APP" --src-path app.zip --type zip

# 6) Bật log ứng dụng + stdout ra hệ thống tệp, rồi xem log
az webapp log config --resource-group "$RG" --name "$APP" --application-logging filesystem --docker-container-logging filesystem --level information
HOST="$(az webapp show --resource-group "$RG" --name "$APP" --query defaultHostName --output tsv)"
curl -s "https://&#36;{HOST}/"
echo
# log tail truyền log liên tục và KHÔNG tự thoát =&gt; bọc timeout 20 giây, nếu không script treo và không bao giờ tới bước 7-8
# (macOS: brew install coreutils để có gtimeout; Ctrl+C trong lúc này sẽ giết cả script)
TO="$(command -v timeout || command -v gtimeout || true)"
if [ -n "$TO" ]; then
  "$TO" 20 az webapp log tail --resource-group "$RG" --name "$APP" || echo "log tail dừng (hết 20 giây hoặc lỗi; trên plan Linux có thể không chạy): dùng portal &gt; Monitoring &gt; Log stream"
else
  echo "không có timeout/gtimeout: bỏ qua log tail; mở portal &gt; Monitoring &gt; Log stream để xem log"
fi

# 7) Slot staging: nhân cấu hình từ production, đặt APP_ENV riêng cho slot, deploy v2 vào staging
az webapp deployment slot create --resource-group "$RG" --name "$APP" --slot staging --configuration-source "$APP"
az webapp config appsettings set --resource-group "$RG" --name "$APP" --slot staging --slot-settings APP_ENV=staging
az webapp config appsettings set --resource-group "$RG" --name "$APP" --slot staging --settings APP_VERSION=2
az webapp deploy --resource-group "$RG" --name "$APP" --slot staging --src-path app.zip --type zip
STG_HOST="$(az webapp deployment slot list --resource-group "$RG" --name "$APP" --query "[0].defaultHostName" --output tsv)"
curl -s "https://&#36;{STG_HOST}/"
echo

# 8) Swap staging -&gt; production, rồi kiểm; muốn rollback thì chạy lại đúng lệnh swap
az webapp deployment slot swap --resource-group "$RG" --name "$APP" --slot staging --target-slot production
curl -s "https://&#36;{HOST}/"
echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) <code>az group create</code> trả JSON có <code>provisioningState</code> là <code>Succeeded</code>; (2) sau bước 5, <code>curl</code> trả JSON <code>{"app":"labflow-api","version":"1","appEnv":"production"}</code> (có thể lần đầu chậm vài chục giây vì app đang khởi động); (3) ở bước 7, hostname slot trả <code>"version":"2"</code> và <code>"appEnv":"staging"</code>; (4) sau swap, hostname production trả <code>"version":"2"</code> nhưng <code>"appEnv"</code> vẫn là <code>production</code> (setting dính slot); (5) chạy lại đúng lệnh swap thì production quay về <code>"version":"1"</code>. <strong>Đạt khi:</strong> bạn tự quan sát đủ năm điều trên và ghi lại được cặp (giá trị trước swap, giá trị sau swap) của <code>version</code> và <code>appEnv</code>. Lệnh nào báo lỗi tên đã tồn tại thì đổi <code>SUFFIX</code>.</p></div>
<p>Lưu ý bước 6: <code>az webapp log tail</code> truyền log liên tục và <strong>không tự thoát</strong>, nên script bọc nó trong <code>timeout 20</code> (macOS: <code>brew install coreutils</code> để có <code>gtimeout</code>; không có cả hai thì bước này bị bỏ qua). Nếu không bọc, với <code>set -euo pipefail</code> script sẽ treo ở đó và không bao giờ tới bước slot và swap; <code>|| echo</code> chỉ bắt lỗi, không bắt được treo. Đừng bấm Ctrl+C trong lúc tail chạy, vì tín hiệu ngắt cũng giết cả script. Muốn xem log lâu hơn thì mở Log stream trên portal ở tab khác.</p>
<p>Dọn lab ngay khi xong, vì plan Standard tính tiền theo thời gian tồn tại:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 4.3: xoá nguyên resource group (kéo theo plan, web app, slot)
set -euo pipefail
az group delete --name "rg-labflow-appsvc" --yes --no-wait
echo "Đã gửi lệnh xoá. Kiểm: az group exists --name rg-labflow-appsvc  (false khi xong)"</code></pre>
<p>Hai script đã qua <code>shellcheck</code> thật trên máy soạn (không chạy được lệnh <code>az</code> thật, chỉ kiểm cú pháp bash):</p>
<div class="out">shellcheck lab.sh
  ok (không cảnh báo)
shellcheck lab-don.sh
  ok (không cảnh báo)
shellcheck lab.en.sh
  ok (không cảnh báo)
shellcheck lab-don.en.sh
  ok (không cảnh báo)
version: 0.11.0</div>

<h3>Với cuongthai.com (một VPS + Compose + script) thì sao</h3>
<p>cuongthai.com hôm nay deploy bằng <code>deploy-nha.sh</code>: build ảnh ở máy nhà, VPS kéo ảnh về rồi tráo container; bí mật nằm ở tệp <code>.env</code> trên VPS. Đối chiếu với App Service: "tráo container" tương ứng một lần swap, nhưng bạn tự canh việc kiểm sau khi tráo (smoke-test của cuongthai.com là bản thủ công của warm-up); <code>.env</code> trên VPS tương ứng app settings (nền tảng giữ, mã hoá khi lưu, có RBAC chặn người đọc); <code>docker logs</code> tương ứng Log stream. Nhưng VPS một máy vẫn <strong>đủ và rẻ hơn</strong> khi một người vận hành, tải thấp, chấp nhận gián đoạn vài giây lúc tráo. Chỉ nên chuyển sang App Service khi bạn cần: nhiều người cùng deploy mà không ai được SSH vào máy, khách hàng yêu cầu Azure, hoặc cần slot + health check mà không muốn tự viết. Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile (nền Alpine mà engine Prisma bản glibc) làm API chết 502 khoảng bảy phút dù build xanh. Với App Service, warm-up hoặc health check gọi <code>/health</code> trước khi nhận traffic chính là chốt chặn loại này (nếu app có route đó và trả 200 chỉ khi chạy thật).</p>

<h3>Còn gì nữa: ba thứ bạn sẽ gặp khi đi làm</h3>
<p>Bài này không dạy sâu ba chủ đề dưới đây; nó chỉ cho bạn biết chúng tồn tại và nằm ở đâu.</p>
<ul>
<li><strong>Custom domain và HTTPS.</strong> Mặc định app chỉ có hostname <code>*.azurewebsites.net</code>. Muốn dùng tên miền của công ty, bạn thêm custom domain (bản ghi DNS trỏ về app, DNS xem ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">bài 3.4</a>) rồi gắn chứng chỉ: App Service có <em>managed certificate</em> (chứng chỉ do nền tảng cấp và tự gia hạn, có điều kiện sử dụng). Sau đó bật <strong>Https Only</strong> để mọi request HTTP bị chuyển sang HTTPS. Bảng "ở lại slot" ở trên cho thấy custom domain và cài đặt TLS thuộc về slot, không đi theo swap.</li>
<li><strong>VNet integration và private endpoint.</strong> Hai chiều khác nhau: <em>VNet integration</em> cho phép app đi <strong>ra</strong> mạng ảo, ví dụ để gọi CSDL chỉ có IP private; <em>private endpoint</em> cho phép client đi <strong>vào</strong> app qua IP private thay vì internet. Khái niệm và cách chọn ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3</a>.</li>
<li><strong>Scale out và autoscale.</strong> Tăng số instance của plan (scale out) hoặc đặt luật tự tăng giảm (autoscale, từ bậc Standard theo bảng trên); app trong plan co giãn cùng nhau. Cùng tư duy với <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">bài 4.2</a> (VM Scale Sets), chỉ khác là bạn chỉnh plan chứ không chỉnh máy.</li>
</ul>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu tôi scale plan lên?</strong> Mọi app trong plan co giãn cùng nhau và chịu tác động cùng nhau (trang plan). Intern không nên đổi plan dùng chung khi chưa hỏi.</li>
<li><strong>Nếu swap xong mới thấy lỗi?</strong> Swap lại đúng hai slot ngay (trang: "swapping the same two slots immediately"). Nếu lỗi nằm ở dữ liệu thì swap không cứu được, xem bẫy phía trên.</li>
<li><strong>Nếu slot staging đang chạy và tôi quên?</strong> Slot dùng chung VM của plan nên chiếm tài nguyên và nằm trong hoá đơn của plan. Xoá slot bằng <code>az webapp deployment slot delete</code> khi hết dùng.</li>
<li><strong>Nếu tôi chọn bậc Free để thử slot?</strong> Không được: slot cần Standard trở lên theo bảng ở trên.</li>
<li><strong>Nếu app khởi động lại liên tục sau khi sửa app setting?</strong> Đó là hành vi theo tài liệu: mỗi lần sửa là một lần khởi động lại. Gom nhiều setting vào một lệnh <code>--settings A=1 B=2</code> thay vì nhiều lệnh lẻ.</li>
</ul>

<h3>Góc sự cố: hoá đơn "quên xoá plan" (tình huống giả định)</h3>
<p>Giả sử bạn tạo plan Standard để thử slot, xoá web app trên portal rồi đi ngủ. Plan vẫn còn, và theo trang plan, bậc dedicated tính tiền theo VM instance của plan nên đồng hồ vẫn chạy. Đây là lý do bài dặn tạo resource group riêng, đặt tag <code>env=lab</code>, và xoá bằng <code>az group delete</code>. Cách phòng ở quy mô công ty: ngân sách + cảnh báo theo subscription (bài 1.4) và Azure Policy bắt tag (bài 1.5).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Plan và web app nằm trong resource group riêng theo môi trường, có tag chủ sở hữu, môi trường, trung tâm chi phí; quyền gán cho nhóm (Entra ID group), không gán từng người. Intern thường chỉ có Reader hoặc Contributor ở một resource group.</li>
<li>Production dùng nhiều instance và health check bật; app settings nhạy cảm là Key Vault reference, không phải giá trị chữ thường; setting khác nhau giữa môi trường đặt là "dính slot".</li>
<li>Pipeline deploy vào slot staging, chạy kiểm tự động, rồi swap sau một bước duyệt (environment có approval, xem <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">bài 9.5</a>); deploy bằng service connection dùng workload identity federation, không lưu khoá.</li>
<li>Khách hàng outsourcing thường đòi truy vết: mỗi lần swap gắn với work item/PR và có lịch sử trong Activity log.</li>
<li>Log đi về Log Analytics workspace qua diagnostic settings; Log stream chỉ dùng khi gỡ lỗi tại chỗ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) App Service plan khác web app thế nào?</strong> Trả lời mẫu: plan là gói máy chủ (hệ điều hành, vùng, số và cỡ instance, bậc giá) và là nơi tính tiền; web app là ứng dụng chạy trên plan; nhiều app cùng plan dùng chung VM và co giãn cùng nhau. Đào sâu: "Xoá web app có dừng tiền không?" — Không nhất thiết, plan còn máy thì còn tính tiền (bậc dedicated). Lỗi hay gặp: nói plan "thuộc về" một app.</p>
<p><strong>2. (Intern/fresher) App Service đọc cấu hình ứng dụng từ đâu?</strong> Mẫu: từ app settings, được đưa vào tiến trình như biến môi trường, mã hoá khi lưu; sửa setting làm app khởi động lại. Đào sâu: "Bí mật thì sao?" — dùng Key Vault reference qua managed identity. Lỗi hay gặp: commit tệp <code>.env</code> hoặc để mật khẩu trong mã.</p>
<p><strong>3. (1–2 năm) Deploy không downtime trên App Service thế nào, và rollback ra sao?</strong> Mẫu: deploy vào slot staging, warm-up bằng cấu hình của production, rồi swap; rollback là swap lại; dùng health check và ít nhất hai instance. Đào sâu: "Setting nào ở lại slot, setting nào đi theo?" — app settings đi theo trừ loại dính slot; custom domain, scale, managed identity ở lại. Lỗi hay gặp: quên đánh dấu <code>DATABASE_URL</code> dính slot, hoặc quên swap không hoàn tác migration.</p>
<p><strong>4. (3+ năm) Khi nào chọn App Service, khi nào Container Apps hoặc AKS?</strong> Mẫu: App Service hợp một web app/API đơn giản cần slot, health check, ít vận hành; cần điều phối nhiều dịch vụ, mạng phức tạp hay tuỳ biến sâu thì cân nhắc AKS (<a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">bài 5.2</a>); <strong>Container Apps</strong> hợp khi cần scale-to-zero (không có request thì không tốn instance) hoặc microservice chạy theo sự kiện mà không muốn tự quản cụm Kubernetes; Functions cho đoạn mã ngắn theo sự kiện; cả hai ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">bài 4.4</a>. Đào sâu: "Nhiều app chung plan có rủi ro gì?" — một app ngốn CPU kéo các app khác; scale cả plan; chia plan theo mức quan trọng. Lỗi hay gặp: chọn công nghệ theo mốt mà không nêu đánh đổi.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-4-3-app-service/01-az-help.mjs</code> (nếu đã có Azure CLI) hoặc <code>az webapp deployment slot swap --help</code> và chép lại ba giá trị của <code>--action</code>.</li>
<li>Tạo thư mục <code>app/</code> với <code>server.js</code> trên, chạy <code>PORT=3000 APP_ENV=dev node app/server.js</code> (Windows PowerShell: đặt biến bằng <code>$env:PORT</code>), rồi <code>curl localhost:3000/</code> và <code>/health</code>; đổi <code>APP_ENV</code> và chạy lại để thấy "sửa setting = khởi động lại".</li>
<li>Kịch bản giấy: liệt kê 6 app settings của LabFlow (ví dụ <code>DATABASE_URL</code>, <code>APP_ENV</code>, <code>JWT_SECRET</code>, <code>FEATURE_ROOM_BOOKING</code>…) và đánh dấu cái nào phải "dính slot", cái nào nên là Key Vault reference.</li>
<li>Làm lab ở trên (nếu bạn đã đặt ngân sách), ghi cặp giá trị trước/sau swap, rồi chạy <code>lab-don.sh</code> và kiểm <code>az group exists</code> trả <code>false</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn trình bày được bằng lời tại sao <code>appEnv</code> không đổi sau swap còn <code>version</code> thì đổi, và có bảng 6 setting đã phân loại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">App Service plan (gói máy chủ)</span><span class="v">tập tài nguyên tính toán: hệ điều hành, vùng, số và cỡ instance, bậc giá; nơi tính tiền.</span></div>
<div class="kv"><span class="k">Web app (ứng dụng web)</span><span class="v">ứng dụng của bạn chạy trên một plan.</span></div>
<div class="kv"><span class="k">App settings (cài đặt ứng dụng)</span><span class="v">biến môi trường do nền tảng nhập; mã hoá khi lưu; sửa thì app khởi động lại.</span></div>
<div class="kv"><span class="k">Deployment slot (phòng chờ triển khai)</span><span class="v">app sống có hostname riêng trong cùng web app, dùng chung plan.</span></div>
<div class="kv"><span class="k">Swap (hoán đổi)</span><span class="v">đổi nội dung và định tuyến giữa hai slot sau khi slot nguồn khởi động ấm.</span></div>
<div class="kv"><span class="k">Sticky / slot setting (cài đặt dính slot)</span><span class="v">setting ở lại slot khi swap, không đi theo code.</span></div>
<div class="kv"><span class="k">Health check (kiểm tra sức khoẻ)</span><span class="v">đường dẫn được gọi định kỳ để loại instance hỏng khỏi load balancer.</span></div>
<div class="kv"><span class="k">Log stream (dòng log trực tiếp)</span><span class="v">cửa sổ xem log đang chảy; không phải nơi lưu lâu dài.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Plan là gói máy chủ và là chỗ tính tiền; web app chỉ là ứng dụng chạy trên plan, nhiều app chung VM.</li>
<li>App settings là biến môi trường do nền tảng nhập, mã hoá khi lưu; sửa là khởi động lại; bí mật nên là Key Vault reference.</li>
<li>Slot cần bậc Standard trở lên; swap áp cấu hình production lên slot nguồn, warm-up, rồi mới đổi định tuyến.</li>
<li>Setting khác nhau giữa môi trường phải "dính slot"; managed identity, custom domain và scale ở lại slot.</li>
<li>Rollback là swap lại, nhưng swap không hoàn tác dữ liệu; health check cần từ hai instance mới loại được instance hỏng.</li>
<li>Log stream để gỡ lỗi tại chỗ; lưu lâu dài thì diagnostic settings sang Log Analytics. Lab nào cũng kết thúc bằng <code>az group delete</code>.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Azure App Service</span><span class="lc-sub">Trang gốc: quickstart Node/Java, plan, cấu hình, deploy, slot, log.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Set up staging environments in App Service</span><span class="lc-sub">Các bước swap, danh sách cái được swap/không, swap with preview, traffic routing.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/configure-common" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Configure an App Service app</span><span class="lc-sub">App settings, connection strings, quy tắc đặt tên và setting dính slot.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/troubleshoot-diagnostic-logs" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Enable diagnostics logging</span><span class="lc-sub">Các loại log theo hệ điều hành, Log stream và gửi log sang Azure Monitor.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/monitor-instances-health-check" target="_blank" rel="noopener">
  <span class="lc-ico">❤️</span>
  <span class="lc-body"><span class="lc-title">Health check</span><span class="lc-sub">Cách App Service ping, loại và thay instance hỏng.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Vì sao sao lưu chưa diễn tập phục hồi thì chưa tin được.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Azure Functions and Container Apps: when serverless fits|||4.4 — Azure Functions và Container Apps: khi nào serverless hợp",
      slug: "azd-4-4-functions",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba trigger HTTP/timer/queue của Azure Functions, Container Apps cho container không cần cụm, đối chiếu Lambda/App Runner và khởi động nguội có số đo; lab dựng rồi xoá một lệnh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Serverless (run functions and containers without babysitting machines)</span>
<h2>Azure Functions and Container Apps: write a function or ship a container, and let Azure handle the machines, the scaling and even switching them off when nobody is using them</h2>
<p class="lead">This lesson answers one question: when is it worth leaving the App Service plan for <strong>serverless</strong> (running code without renting and watching fixed machines)? You will write the three kinds of <strong>trigger</strong> (what makes code run: HTTP, timer, queue) in <strong>Azure Functions</strong>, understand <strong>Container Apps</strong> (running containers without building a cluster yourself), compare both with the Lambda and App Runner you already know, and <em>see</em> a <strong>cold start</strong> (the first call waits for a machine to start) in a real measurement. By the end you can create a function app and a container app with a scaling cap, then delete everything with one command.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-4-4-functions/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-4-4-functions/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-1-lambda">Cloud AWS 8.1 — A Lambda function in Node.js</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">8.4 — When serverless does (not) fit</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">9.1 — SQS queues</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-3-fargate">7.3 — Running an API on Fargate</a>: you already know a function runs on an event, is billed per run, has a cold start, and how to weigh functions against containers. This lesson does not repeat those ideas; it shows only where Azure names and operates things differently: three triggers inside the Functions framework, the Flex Consumption hosting plan, and Container Apps with KEDA-style scale rules. <strong>KEDA</strong> is an open-source, event-driven autoscaler that runs inside Container Apps: it reads a queue length or a request count and then adds or removes replicas (running copies of the container); the Container Apps section below gives you one concrete command.</p></div>
<p>Background on virtual machines is in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">lesson 4.1</a>, on web apps in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">lesson 4.3</a>. The next lesson, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">4.5</a>, covers Azure Container Instances (one container, billed per second).</p>

<h3>First week of the internship: "the sensor messages broke yesterday, can you look?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a client on Azure. Your mentor gives you Contributor on <em>one</em> resource group and writes: "There is a function app that takes sensor readings from a queue and reminds people about lab bookings every morning. One message keeps failing. Find where it ended up, and tell me why this thing costs nothing at night when nobody uses it." To answer you need four things: what a trigger is, where a bad message goes after how many tries, which hosting plan is in use, and what "costs nothing" really means. That is today's lesson.</p>

<h3>AWS ↔ Azure map for serverless</h3>
<p>Microsoft's official table is on the <em>aws-professional</em> page (link at the end). That index page (read on 09/12/2026) has a row AWS App Runner ↔ Web App for Containers (part of App Service); the other services live on category sub-pages (compute, messaging). The "Azure" column below is a <strong>teaching</strong> map so you can orient fast, not a copy of any row of the official table:</p>
<table>
<thead><tr><th>Job to do</th><th>AWS (already learned)</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Run a function on an event</td><td>Lambda</td><td>Azure Functions</td><td>A function app is a "box" holding many functions, each with exactly <strong>one trigger</strong>; hosting is chosen per plan (Flex Consumption, Premium, …)</td></tr>
<tr><td>HTTP endpoint for a function</td><td>API Gateway + Lambda</td><td>HTTP trigger</td><td>The endpoint lives inside the function app; you need no separate gateway service just to get a URL</td></tr>
<tr><td>Run on a schedule</td><td>EventBridge rule/scheduler calling Lambda</td><td>Timer trigger</td><td>The schedule is written in the function code (six-field NCRONTAB), default time zone UTC</td></tr>
<tr><td>Queue that triggers a function</td><td>SQS + Lambda, dead-letter queue</td><td>Queue Storage trigger (or Service Bus), poison queue</td><td>A failing message moves to a queue with the fixed name <code>&lt;queue-name&gt;-poison</code> after 5 tries</td></tr>
<tr><td>Reduce cold starts</td><td>Provisioned concurrency</td><td>Always ready instances (Flex), prewarmed (Premium)</td><td>You pay extra to always have a warm instance</td></tr>
<tr><td>Run a container, no cluster to manage</td><td>App Runner, ECS Fargate</td><td>Container Apps</td><td>Scales by KEDA rules, can go to zero; does not expose the Kubernetes API</td></tr>
<tr><td>Run finite work, then stop</td><td>Fargate task, Lambda</td><td>Container Apps jobs (or ACI, lesson 4.5)</td><td>Jobs start manually, on a schedule or on an event</td></tr>
</tbody>
</table>

<h3>Analogy: the doorbell attendant and the restaurant that rents out kitchens</h3>
<p><strong>Azure Functions</strong> is like an attendant on duty for bells: three kinds of bell (a guest knocking = HTTP, an alarm clock = timer, a letter in the mailbox = queue). Whichever bell rings, they do that bell's job, then sit down and wait. <strong>Container Apps</strong> is like a restaurant that rents out kitchens: you bring the recipe (the container image), the restaurant handles power and gas, opens more kitchens when it is busy and switches them all off when it is quiet. A <strong>cold start</strong> is the moment all kitchens are off and the first guest waits for one to heat up. To spare that guest, you pay to keep one kitchen warm.</p>

<h3>Three kinds of trigger, one picture</h3>
<p>A <strong>function app</strong> is a deployment unit containing several functions. According to the "triggers and bindings" page (updated 22/10/2026, read 09/12/2026): a trigger defines how a function is invoked, and <strong>a function must have exactly one trigger</strong>. A <strong>binding</strong> is a declarative way to connect the function to another resource (input or output), and it is optional.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Event</span><span class="lz-t">HTTP / timer / message</span><span class="lz-d">someone calls a URL, the clock strikes, or a message sits in a queue</span></div>
<div class="lz-step"><span class="lz-k">Host</span><span class="lz-t">The Functions host receives the event</span><span class="lz-d">runs on an instance the platform provides; for timer and queue the host polls the source itself</span></div>
<div class="lz-step"><span class="lz-k">Function</span><span class="lz-t">Your handler runs</span><span class="lz-d">gets the request/timer/message and a context for logging</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">HTTP reply, or done/failed</span><span class="lz-d">for a queue trigger a failure means the message goes back to the queue to be retried</span></div>
</div>
<p>Here are LabFlow's three functions in one file, in the Node v4 programming model (the Node reference page, updated 09/11/2026: v4 is the model for new projects). The pure logic (<code>parseReading</code>, <code>bookingsToRemind</code>) lives in a separate file that knows nothing about Azure, so plain Node can test it:</p>
<pre><code class="language-javascript">import { app } from '@azure/functions';
import { parseReading, bookingsToRemind } from '../logic.js';

// 1) HTTP trigger: GET /api/health
app.http('health', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'health',
  handler: async (request, context) =&gt; {
    context.log('health check');
    return { status: 200, jsonBody: { ok: true, app: 'labflow-functions' } };
  },
});

// 2) Timer trigger: 01:30 UTC moi ngay (= 08:30 gio Viet Nam, UTC+7)
app.timer('remindBookings', {
  schedule: '0 30 1 * * *',
  handler: async (timer, context) =&gt; {
    const today = new Date().toISOString().slice(0, 10);
    const ids = bookingsToRemind([], today);
    context.log('reminders for', today, ids.length);
  },
});

// 3) Queue trigger: moi tin nhan trong queue iot-readings
app.storageQueue('processReading', {
  queueName: 'iot-readings',
  connection: 'AzureWebJobsStorage',
  handler: async (queueItem, context) =&gt; {
    const reading = parseReading(queueItem);
    context.log('reading', reading.deviceId, reading.tempC, reading.alert ? 'ALERT' : 'ok');
  },
});</code></pre>
<p>Look at three spots. <code>authLevel: 'anonymous'</code> means no key is needed to call it (the HTTP section below covers the risk). <code>schedule</code> has six fields. <code>connection: 'AzureWebJobsStorage'</code> is the <em>name of an app setting</em> holding the Storage connection information, not the connection string itself.</p>
<p>Besides these three, on the job you will meet three more all the time. This lesson goes deep only on the first three (HTTP, timer, Queue Storage); for the three below you already have the shared frame (one trigger per function, the host receives the event), and the retry and connection details live on each trigger's own page (the trigger list comes from the "triggers and bindings" page, read 09/12/2026):</p>
<table>
<thead><tr><th>Trigger</th><th>When the function runs</th><th>What to remember</th></tr></thead>
<tbody>
<tr><td><strong>Blob Storage</strong></td><td>a new or changed file (blob) in a Storage container</td><td>fits processing uploaded files (images, CSV); how new blobs are detected differs by hosting plan, so check the blob trigger page before choosing</td></tr>
<tr><td><strong>Service Bus</strong></td><td>a message in a queue, or in a topic subscription</td><td>like Queue Storage, but a message that exceeds the maximum delivery count goes to the <strong>dead-letter queue</strong>, a built-in sub-queue of that queue/topic (unlike the <code>…-poison</code> queue of Queue Storage)</td></tr>
<tr><td><strong>Event Grid</strong></td><td>an Azure service emits an event (for example a new blob, a resource changed)</td><td>the event is <strong>pushed</strong> to the function, not polled by the host as with timer and queue</td></tr>
</tbody>
</table>

<h3>Run it step by step 1 — let the Azure CLI describe its own options</h3>
<p>The <code>--help</code> command runs locally and needs no sign-in, so you can type it right now (install the Azure CLI as in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>). The block below is REAL output on the authoring machine (Azure CLI 2.93.0):</p>
<pre><code class="language-bash">az functionapp create --help
az containerapp create --help</code></pre>
<div class="out">== az functionapp create
--flexconsumption-location -f : Geographic location where function app will be hosted. Use &#96;az functionapp list- flexconsumption-locations&#96; to view available locations.
--runtime : The functions runtime stack. Use "az functionapp list-runtimes" to check supported runtimes and versions.
--runtime-version : The version of the functions runtime stack. The functions runtime stack. Use "az functionapp list-runtimes" to check supported runtimes and versions.
--maximum-instance-count : The maximum number of instances.
--instance-memory : The instance memory size in MB. See https://aka.ms/flex-instance-sizes for more information on the supported values.
== az containerapp create
--min-replicas : The minimum number of replicas.
--max-replicas : The maximum number of replicas.
--scale-rule-type --srt : The type of the scale rule. Default: http. For more information please visit https:// learn.microsoft.com/a zure/container- apps/scale-app#scale- triggers.
--ingress : The ingress type. Allowed values: external, internal.
--registry-identity : A Managed Identity to authenticate with the registry server instead of username/password. Use a resource ID or 'system' for user- defined and system- defined identities, respecti
== az containerapp env create
--location -l : Location of resource. Examples: eastus2, northeurope.</div>
<p>Two things to read from it: Flex Consumption has <code>--flexconsumption-location</code> and <code>--maximum-instance-count</code> (the cap that stops a bill from ballooning); Container Apps has <code>--min-replicas</code> and <code>--max-replicas</code>. You will use all four in the lab.</p>

<h3>Run it step by step 2 — simulate a host running the real labflow.js</h3>
<p>The authoring machine has no real Azure Functions host, so the demo below is a <strong>simulation</strong>: a thin layer written for this lesson stands in for <code>@azure/functions</code> (it only records the three calls to <code>app.http</code>, <code>app.timer</code>, <code>app.storageQueue</code>), then runs the handlers of <em>the file above</em> by the rules of the queue-trigger and timer pages. The simulation keeps: at most 5 tries and then the poison queue, and NCRONTAB run times computed in UTC. It skips: real storage, the visibility timeout, the polling wait, and the rule that only one instance runs a timer.</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/02-host-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Functions host thật) — quy tắc theo trang queue trigger + timer của Microsoft Learn
hàm đã đăng ký từ labflow.js:
  http  health          GET /api/health
  timer remindBookings  schedule "0 30 1 * * *"
  queue processReading  queue "iot-readings" (connection setting: AzureWebJobsStorage)

-- HTTP trigger --
    [health] health check
  trả về: {"status":200,"jsonBody":{"ok":true,"app":"labflow-functions"}}

-- Queue trigger: 3 tin, 1 tin hỏng --
    [processReading] reading esp32-lab-01 27.5 ok
  tin 1: xong ở lần thử 1
  tin 2: lần thử 1 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 2 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 3 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 4 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 5 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: hết 5 lần -&gt; chuyển sang iot-readings-poison
    [processReading] reading esp32-lab-02 41.2 ALERT
  tin 3: xong ở lần thử 1
  queue iot-readings-poison hiện có 1 tin: ["khong-phai-json"]

-- Timer trigger: NCRONTAB "{giây} {phút} {giờ} {ngày} {tháng} {thứ}" --
  lịch "0 30 1 * * *" -&gt; giờ chạy kế tiếp tính từ 10/12/2026 (UTC mặc định):
  2026-12-10T01:30:00.000Z  = 08:30 giờ Việt Nam (UTC+7)
  2026-12-11T01:30:00.000Z  = 08:30 giờ Việt Nam (UTC+7)
  2026-12-12T01:30:00.000Z  = 08:30 giờ Việt Nam (UTC+7)
  chạy handler 1 lần:
    [remindBookings] reminders for 2026-12-09 0</div>
<p>Look at the "tin 2" lines (message 2): the message <code>khong-phai-json</code> makes the function throw at <code>JSON.parse</code> five times in a row before being pushed to <code>iot-readings-poison</code>, while the two good messages around it run normally. That is why the practice task at the end makes you open the poison queue.</p>

<h3>Timer: three easy mistakes</h3>
<p>According to the timer-trigger page (updated 27/08/2026): schedules use <strong>NCRONTAB</strong> with six fields <code>{second} {minute} {hour} {day} {month} {day-of-week}</code>, one more than familiar cron, a seconds field at the front. For example <code>0 */5 * * * *</code> is second 0 of every 5th minute.</p>
<ul>
<li><strong>The default time zone is UTC.</strong> To remind at 08:30 Vietnam time (UTC+7) write hour 1, minute 30, exactly as in the demo above. The <code>WEBSITE_TIME_ZONE</code> setting changes the zone, but the page states it is not supported on Linux Flex Consumption or Linux Consumption.</li>
<li><strong>Only one instance runs the timer</strong> even when the function app scales to many (the page: "only a single instance of a timer-triggered function is run across all instances"). This is exactly what you must build yourself when you run cron on several machines (see <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Background Jobs 4.1 — Cron on many machines</a>).</li>
<li><strong>A timer does not retry when the function fails</strong> (the page: "doesn't retry after a function fails"). If the reminder function fails at 08:30, nobody calls it again until the next scheduled time.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on <code>runOnStartup</code> "for easy testing".</strong> The option <code>runOnStartup: true</code> makes the function run every time the runtime starts. The timer page says "Use with caution" and that it should hardly ever be on in production. Every time a new instance starts (scaling, deploy, cold start) the reminder function runs one more time and can send duplicate notifications. How to avoid it: test by invoking by hand and keep <code>runOnStartup</code> off.</p></div>

<h3>Queue: retries, poison messages and "at least once"</h3>
<p>With the Queue Storage trigger (page updated 18/09/2026): if the function fails, the message is retried, at most 5 times including the first; after the fifth failure the runtime adds the message to a queue named <code>&lt;original-queue-name&gt;-poison</code> (a "poison message" is the one that keeps breaking the function). The host polls with random exponential back-off: when a message is found it waits 100 ms, when none is found it lengthens the wait up to a default of 1 minute (<code>maxPollingInterval</code> in <code>host.json</code>). By default a batch fetches 16 messages.</p>
<p>The takeaway is close to SQS: <strong>at-least-once</strong> delivery, so a message may be processed twice. The function must be <strong>idempotent</strong> (running the same message again does no harm): for example, write a reading as "insert, or skip if this message id exists", never blindly add up. The technique is taught in <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Background Jobs 3.2 — Writing idempotent jobs</a>, and dead messages in <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2 — Poison messages</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — nobody watches the poison queue.</strong> A bad message sits quietly in <code>…-poison</code> and tells no one. A week later someone notices missing data. How to avoid it: alert on the poison queue length (the Monitor lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a>), and name an owner who looks at it every day.</p></div>

<h3>HTTP: the time limit and the call key</h3>
<p>The hosting-options page (updated 17/11/2026) states: <strong>230 seconds is the maximum time an HTTP-triggered function has to respond</strong>, whatever the plan. For cuongthai.com this feels familiar: Cloudflare cuts requests over roughly 100–125 seconds (error 524), so long AI jobs must take another route. Azure's lesson is identical: accept the request, put the work on a queue, return a job id at once, and let a queue function do the rest.</p>
<p>About who may call: <code>authLevel: 'anonymous'</code> means anyone with the URL. The value <code>'function'</code> requires the function's key. A key is only a thin fence; something sturdier is to put Front Door/WAF in front or to check identity with Entra ID (identity is chapter 2).</p>

<h3>Choosing a hosting plan for Functions</h3>
<p>A function app runs on a <strong>hosting plan</strong>. The table below is read from the <em>functions-scale</em> page (updated 17/11/2026, read 09/12/2026); the "Private endpoint (inbound)" column comes from the "Networking features" section of that same page (the "Private endpoints (inbound)" row). Microsoft changes it, so check again when you read:</p>
<table>
<thead><tr><th>Plan</th><th>Cold start</th><th>Default / max timeout</th><th>Virtual network (outbound)</th><th>Private endpoint (inbound)</th><th>Billing (in words)</th></tr></thead>
<tbody>
<tr><td><strong>Flex Consumption</strong></td><td>Improved even at zero; has always ready instances</td><td>30 min / unbounded</td><td>Yes</td><td>Yes</td><td>Executions + instance memory while running functions + always-ready part if enabled</td></tr>
<tr><td><strong>Premium</strong></td><td>Always a warm instance (prewarmed/always ready)</td><td>30 min / unbounded</td><td>Yes</td><td>Yes</td><td>By core-seconds and memory, at least one instance always warm</td></tr>
<tr><td><strong>Dedicated</strong> (App Service plan)</td><td>Host runs continuously, "isn't really an issue"</td><td>30 min / unbounded (needs Always On)</td><td>Yes</td><td>Yes</td><td>Like other App Service resources (lesson 4.3)</td></tr>
<tr><td><strong>Container Apps</strong> (functions hosted in a container)</td><td>Depends on minimum replicas; at zero the first call is slower</td><td>30 min / unbounded</td><td>Yes</td><td>No</td><td>By Container Apps plan type</td></tr>
<tr><td><strong>Consumption</strong> (legacy)</td><td>Yes, because it scales to zero</td><td>5 min / 10 min</td><td>No</td><td>No</td><td>Executions, execution time, memory</td></tr>
</tbody>
</table>
<p>The page advises: for new serverless function apps use <strong>Flex Consumption</strong>. The Linux Consumption option "is retiring on 30 September 2028" and gets no new features or language versions; Windows Consumption is not currently affected. A few Flex constraints (flex-consumption-plan page, updated 19/11/2026): Linux only, <strong>one app per plan</strong>, <strong>no deployment slots</strong> (unlike App Service in lesson 4.3), a default maximum of 100 instances (adjustable from 1 to 1,000), always ready defaults to 0. The maximum instance count is the cap you should set low in the lab.</p>

<h3>Cold start: the first call pays for "going to zero"</h3>
<p>The event-driven scaling page (updated 25/11/2026) describes it: if a function app is idle for a few minutes, the platform may scale instances down to zero; the next request gets extra latency while an instance starts, and that latency is called a cold start. Mitigation per plan: Flex uses <em>always ready instances</em> (configurable per function group), Premium keeps at least one instance, Dedicated uses <em>Always On</em>, Consumption has none.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Idle, down to 0 instances</span><span class="lz-d">no machine runs for your app, and idle waiting is not billed</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The first request arrives</span><span class="lz-d">the platform provides an instance, loads the code/image, starts the runtime</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Your code initialises</span><span class="lz-d">loads libraries, opens connections, builds lookup tables — the part you control</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The first request is answered</span><span class="lz-d">later requests hit a warm instance and are clearly faster</span></div>
</div>
<p>So you can <em>see</em> the gap, here is a REAL but small measurement: start a fresh Node process with a moderately heavy initialisation (loading js-yaml, building a table of 20,000 keys), time the first request (counted from the moment the process starts), then time five more. This is the cold start of <strong>one Node process on the authoring machine</strong>, without Azure's own part (providing an instance and loading the code; not measurable here), so Azure's numbers will be larger; what to notice is the shape: the first call is dozens of times slower.</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/03-cold-start.mjs</code></pre>
<div class="out">lần 1: yêu cầu ĐẦU (tiến trình nguội) 100 ms | 5 yêu cầu sau (ấm) nhanh nhất 2.3 ms, chậm nhất 3.7 ms
lần 2: yêu cầu ĐẦU (tiến trình nguội) 92 ms | 5 yêu cầu sau (ấm) nhanh nhất 2.3 ms, chậm nhất 3.5 ms
lần 3: yêu cầu ĐẦU (tiến trình nguội) 92 ms | 5 yêu cầu sau (ấm) nhanh nhất 2.5 ms, chậm nhất 3.4 ms
đo trên máy soạn (macOS arm64, Node v26.8.1) — một lần chạy, máy bạn sẽ khác</div>
<p>The initialisation of <em>your code</em> (step 3) is the only part you can improve at no extra cost: load libraries lazily (when needed), do not build big lookup tables at module level, ship a small bundle. The rest you either accept or pay to keep an instance warm.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — scale-to-zero Functions on a path where users wait on every second.</strong> A login API whose first call each morning takes several seconds makes the first user suffer. Background work (processing sensor messages, reminders) tolerates a few seconds; a user-facing HTTP path should either get always ready/min replicas, or go to App Service (lesson 4.3).</p></div>

<h3>Container Apps: containers without a cluster</h3>
<p>The Container Apps overview (updated 07/07/2026): a serverless platform for running containerised applications without managing the infrastructure underneath; suited to APIs, background jobs, event-driven processing and microservices. The comparison page (18/02/2026) says it runs on Kubernetes (KEDA being the part that handles scaling) but <strong>gives no access to the Kubernetes API</strong>; if you need the Kubernetes API use AKS (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2</a>, course <a href="/courses/kubernetes">kubernetes</a>). Four concepts to remember:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Container Apps environment</span><span class="lz-v">a secure boundary around many apps/jobs; by default every app in it sends logs to one Log Analytics workspace</span></div>
<div class="lz-layer"><span class="lz-k">Container app</span><span class="lz-v">your application: image, environment variables, ingress (HTTP/TCP entry), scale rules</span></div>
<div class="lz-layer"><span class="lz-k">Revision (immutable deployment version)</span><span class="lz-v">changing the image or scale rules creates a new revision; default mode "single": the new revision takes traffic once its replicas run</span></div>
<div class="lz-layer"><span class="lz-k">Replica (running copy)</span><span class="lz-v">one running copy of the container; the number changes with scale rules, down to zero</span></div>
</div>
<p><strong>Scaling.</strong> According to the scale-app page (updated 20/05/2026): the minimum number of replicas defaults to 0 and the maximum to 10 (configurable up to 1,000). Three rule types: <strong>HTTP</strong> (by concurrent requests, default 10), <strong>TCP</strong> (by concurrent connections) and <strong>custom</strong> (any KEDA scaler: Storage queue, Service Bus, Event Hubs, Kafka, Redis…). The polling interval is 30 seconds; the cool-down before going to zero is 300 seconds. Important: an app that scales on CPU or memory <strong>cannot scale to zero</strong>. And if you do not enable ingress you must set a scale rule or <code>minReplicas</code> of 1 or more, otherwise nothing triggers the app.</p>
<p>The command to create a queue-driven app, in the syntax of the scale-app page (I could not run this kind here because the authoring machine has no Azure account):</p>
<pre><code class="language-bash">az containerapp create --name ca-worker --resource-group rg-labflow-fn-lab &#92;
  --environment cae-labflow-lab --image &lt;ACR&gt;.azurecr.io/labflow-worker:1.0 &#92;
  --registry-server &lt;ACR&gt;.azurecr.io --registry-identity &lt;USER_ASSIGNED_IDENTITY_ID&gt; &#92;
  --user-assigned &lt;USER_ASSIGNED_IDENTITY_ID&gt; &#92;
  --min-replicas 0 --max-replicas 5 &#92;
  --scale-rule-name azure-queue --scale-rule-type azure-queue &#92;
  --scale-rule-metadata "accountName=&lt;STORAGE&gt;" "queueName=iot-readings" "queueLength=5" &#92;
  --scale-rule-identity &lt;USER_ASSIGNED_IDENTITY_ID&gt;</code></pre>
<p>Read this command as: <strong>a queue rule = KEDA counts the messages in <code>iot-readings</code>; for every 5 messages per replica (<code>queueLength=5</code>) it adds a replica</strong>, up to 5 (<code>--max-replicas 5</code>), and when the queue has been empty long enough it goes to zero. Example: 3 messages still need just 1 replica, 20 messages need 4 replicas (the formula on the page: <code>ceil(messages / queueLength)</code>). The identity in the command needs permission to read the queue (for example Storage Queue Data Reader) and AcrPull on the registry. This is exactly the "Container Apps with a queue rule" in the decision table and in interview question 3 below.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the command finishes with JSON describing the app; right after, <code>az containerapp replica list</code> (check the command name with <code>--help</code>) shows 0 replicas when the queue is empty, and grows (up to 5) when you drop a few dozen messages into the queue. <strong>Done when:</strong> an empty queue means no replica runs, a full queue means replicas exist.</p></div>
<p>Below is a <strong>simulation</strong> that reads it in the simplest way (desired replicas = load divided by the threshold, rounded up, clamped between min and max; scaling down only after 300 seconds continuously). Rounding up is the formula on the scale-app page; what the simulation skips is stepped scale-up (1, 4, 8, 16…), image-pull and replica start-up time, so it shows the shape, not KEDA's actual run:</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/04-scale-sim.mjs</code></pre>
<div class="out">== A. HTTP, min=0 (mặc định) (min 0, max 10, ngưỡng 10/replica)
  t=  0s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t= 30s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t= 60s tải= 35 -&gt; replicas=4
  t= 90s tải= 80 -&gt; replicas=8
  t=120s tải=150 -&gt; replicas=10
…
  t=390s tải=  0 -&gt; replicas=10
  t=420s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t=450s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
…
== B. HTTP, min=1 (luôn ấm) (min 1, max 10, ngưỡng 10/replica)
  t=  0s tải=  0 -&gt; replicas=1
…
  t=390s tải=  0 -&gt; replicas=10
  t=420s tải=  0 -&gt; replicas=1
…
== C. Queue, queueLength=5, max=4 (min 0, max 4, ngưỡng 5/replica)
  t=  0s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t= 30s tải= 12 -&gt; replicas=3
  t= 60s tải= 30 -&gt; replicas=4
  t= 90s tải= 30 -&gt; replicas=4
  t=120s tải=  8 -&gt; replicas=4
…
  t=360s tải=  0 -&gt; replicas=4
  t=390s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)</div>
<p>Two things show at once: (1) with the same load, <code>min=0</code> gives a "down to zero, then up again" cycle while <code>min=1</code> always keeps a warm replica; (2) it takes about 5 minutes of zero load before it scales down. Every warm replica costs money: the billing page (updated 25/03/2026) says a replica is billed at the <em>active</em> rate, and may drop to a cheaper <em>idle</em> rate only when the app has min replicas above 0 and almost no activity; <strong>at zero replicas no resource-consumption charge applies</strong>. The page also lists a monthly free grant per subscription (the first 180,000 vCPU-seconds, 360,000 GiB-seconds and 2 million HTTP requests; read 09/12/2026, re-check the page before trusting it). For prices see the official pricing page.</p>

<h3>Package LabFlow as a container and put it on Container Apps</h3>
<p>A tiny Node server and a Dockerfile to build the image. Note two habits: the port comes from <code>PORT</code> and the server listens on <code>0.0.0.0</code>; and it catches <code>SIGTERM</code> (the "please stop" signal) to close gracefully, because replicas are shut down when load drops (check the container lifecycle page before relying on timing details). Node images were taught in the <a href="/courses/docker">docker</a> course.</p>
<pre><code class="language-javascript">import http from 'node:http';

const port = Number(process.env.PORT ?? 8080);
const started = Date.now();

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, upMs: Date.now() - started }));
    return;
  }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('LabFlow on Container Apps&#92;n');
});

server.listen(port, '0.0.0.0', () =&gt; console.log(&#96;listening on &#36;{port}&#96;));

// Replica bi tat khi vang tai: dong nhe nhang de khong cat ngang request dang xu ly
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
COPY server.js ./
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
USER node
CMD ["node", "server.js"]</code></pre>
<p>Run the real <code>server.js</code> (the same code that goes into the image) on port 20451, call two paths, then send <code>SIGTERM</code>:</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/06-ca-app-run.mjs</code></pre>
<div class="out">server nói: listening on 20451
GET / -&gt; 200 LabFlow on Container Apps
GET /health -&gt; 200 {"ok":true,"upMs":&lt;ms&gt;}
sau SIGTERM: {"code":0,"sig":null}</div>
<p>Docker is not run in this lesson, so building and pushing the image is a command for you to type. Pushing to Azure Container Registry follows <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a>; to let Container Apps pull the image with a managed identity (no password, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>) follow the "managed identity image pull" page (updated 08/10/2025):</p>
<pre><code class="language-bash">az containerapp create --name ca-labflow --resource-group rg-labflow-fn-lab &#92;
  --environment cae-labflow-lab &#92;
  --user-assigned &lt;IDENTITY_ID&gt; --registry-identity &lt;IDENTITY_ID&gt; &#92;
  --registry-server &lt;ACR&gt;.azurecr.io --image &lt;ACR&gt;.azurecr.io/labflow:1.0 &#92;
  --ingress external --target-port 8080 --min-replicas 0 --max-replicas 3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and Docker is not used) — on your machine you should see:</strong> the command returns the app's JSON; the identity needs the <code>AcrPull</code> role on the registry (the page says the CLI assigns it when used the documented way; verify with <code>az role assignment list</code>). Calling <code>https://&lt;fqdn&gt;/health</code> returns <code>{"ok":true,…}</code>. <strong>Done when:</strong> the app has an FQDN and <code>/health</code> returns 200.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>--target-port</code> differs from the port the app listens on.</strong> Ingress forwards requests to the port you declared; if the app listens on 8080 but you declared 80, the container still "runs" but every request fails. How to avoid it: one <code>PORT</code> variable set in the Dockerfile, declare <code>--target-port</code> equal to it, and call <code>/health</code> right after creating.</p></div>

<h3>Container Apps jobs: finite work, then stop</h3>
<p>The jobs page (updated 16/09/2026): a job is a task that runs for a finite time and then stops. Three trigger types: <strong>Manual</strong> (start by hand with <code>az containerapp job start</code>), <strong>Schedule</strong> (cron, evaluated in UTC) and <strong>Event</strong> (for example a message in a queue). Jobs support no ingress, Dapr or HTTP/TCP scale rules. So when a job and when a Functions timer? A timer function fits short work written in a few lines; a job fits work that needs a full container image (tools, system libraries) or that runs long. A one-off throwaway container: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">lesson 4.5</a>.</p>

<h3>Which one: a decision table</h3>
<p>Microsoft's comparison of container/compute options (updated 18/02/2026) says: App Service is optimised for web applications; ACI is a lower-level building block (no scaling, load balancing or certificates); AKS is for Kubernetes API access; Functions is FaaS (function as a service: run single functions on events) for event-driven applications. Packed into a table for LabFlow's situations:</p>
<table>
<thead><tr><th>LabFlow job</th><th>Pick</th><th>Short reason</th></tr></thead>
<tbody>
<tr><td>Remind about lab bookings every morning, a few lines of code</td><td>Functions timer</td><td>the schedule is in the code, one instance runs it, no machine to watch</td></tr>
<tr><td>Take sensor readings in bursts, busy then quiet</td><td>Functions queue trigger or Container Apps with a queue rule (the <code>ca-worker</code> command above)</td><td>pay per work; zero when quiet</td></tr>
<tr><td>The main API, must always answer fast</td><td>App Service (lesson 4.3) or Container Apps with min replicas ≥ 1</td><td>do not make users carry the cold start</td></tr>
<tr><td>A service that is already a container, many small parts</td><td>Container Apps</td><td>no cluster to build; scales by rules</td></tr>
<tr><td>Need Helm, CRDs, fine control of Kubernetes</td><td>AKS (lesson 5.2)</td><td>Container Apps does not expose the Kubernetes API</td></tr>
<tr><td>Run a throwaway container for a few minutes</td><td>ACI (lesson 4.5)</td><td>a simple building block</td></tr>
</tbody>
</table>

<h3>Try the functions on your own machine before deploying: <code>func start</code>, Azurite and <code>local.settings.json</code></h3>
<p>The simulation above only teaches the rules; on the job you run the <strong>real Functions host</strong> on your machine. Three pieces: (1) <strong>Azure Functions Core Tools</strong> provides <code>func start</code>, which serves your functions at <code>http://localhost:7071</code>; (2) <strong>Azurite</strong>, a local Azure Storage emulator, gives queue and timer triggers somewhere to keep their state without touching a real Storage account; (3) a <code>local.settings.json</code> file in the app folder declares the app settings for local runs, where <code>AzureWebJobsStorage</code> is the name that <code>connection: 'AzureWebJobsStorage'</code> above points to.</p>
<pre><code class="language-json">{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "node"
  }
}</code></pre>
<pre><code class="language-bash"># terminal 1: emulate Storage locally (Azurite)
npx azurite --silent --location .azurite

# terminal 2: run the functions locally
cd chay/azd-4-4-functions/lab-app
npm install
func start
# then, in terminal 3:
curl http://localhost:7071/api/health</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure Functions Core Tools or Azurite installed) — on your machine you should see:</strong> <code>func start</code> prints the function list (<code>health</code>, <code>tick</code>) with the address <code>http://localhost:7071/api/health</code>, and <code>curl</code> returns JSON containing <code>"ok":true</code>. <strong>Done when:</strong> you can call the function locally without having created any Azure resource.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — committing <code>local.settings.json</code> to the repo.</strong> This file exists to hold your connection strings and keys for local runs; with Azurite it is just <code>UseDevelopmentStorage=true</code>, but sooner or later someone pastes a real Storage connection string into it. How to avoid: add <code>local.settings.json</code> to <code>.gitignore</code> from day one, commit a sample without secret values (for example <code>local.settings.example.json</code>), and on Azure set the values in app settings, not in a file.</p></div>

<h3>Run it step by step 3 — a lab on your own account (costs real money, clean up at once)</h3>
<p>Do it after <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (budget and alerts set, <code>az login</code> done, a subscription selected) and install <strong>Azure Functions Core Tools</strong> (the <code>func</code> command; follow Microsoft's official page for your OS). The two lab functions are in the <code>lab-app</code> folder (<code>health.js</code>, <code>tick.js</code>, <code>package.json</code>, <code>host.json</code>) and are a cut-down version of <code>labflow.js</code> above. Set <code>LOC</code> to a region from <code>az functionapp list-flexconsumption-locations</code>. The script passed a real <code>shellcheck</code> run (no warnings); the <code>az</code> commands could not be run on the authoring machine.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 4.4 - Azure Functions (Flex Consumption) + Container Apps. COSTS REAL MONEY if you forget the cleanup.
set -euo pipefail

: "&#36;{LOC:?set LOC to a region from: az functionapp list-flexconsumption-locations -o table}"
RG="rg-labflow-fn-lab"
SUFFIX="$(date +%s | tail -c 6)"
SA="stlabflowfn&#36;{SUFFIX}"
FUNC="func-labflow-&#36;{SUFFIX}"
ENV="cae-labflow-lab"
APP="ca-labflow-hello"

# 1. Own resource group (delete it = delete everything)
az group create --name "$RG" --location "$LOC" --tags owner=lab env=lab cost=lab

# 2. Storage account (the function host keeps its state here)
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" --sku Standard_LRS

# 3. Function app on the Flex Consumption plan, capped at 10 instances
az functionapp create --resource-group "$RG" --name "$FUNC" &#92;
  --storage-account "$SA" --flexconsumption-location "$LOC" &#92;
  --runtime node --runtime-version 22 --maximum-instance-count 10

# 4. Deploy the lab-app (needs Azure Functions Core Tools: func)
( cd lab-app &amp;&amp; npm install &amp;&amp; func azure functionapp publish "$FUNC" )

# 5. Call the HTTP trigger twice and time both calls
HOST="$(az functionapp show --resource-group "$RG" --name "$FUNC" --query properties.defaultHostName --output tsv)"
for i in 1 2; do
  curl -s -o /dev/null -w "call &#36;{i}: HTTP %{http_code} in %{time_total}s&#92;n" "https://&#36;{HOST}/api/health"
done

# 6. Container Apps: environment + one app from a public sample image
az extension add --name containerapp --upgrade
az provider register --namespace Microsoft.App
az provider register --namespace Microsoft.OperationalInsights
az containerapp env create --name "$ENV" --resource-group "$RG" --location "$LOC"
az containerapp create --name "$APP" --resource-group "$RG" --environment "$ENV" &#92;
  --image mcr.microsoft.com/k8se/quickstart:latest &#92;
  --ingress external --target-port 80 &#92;
  --min-replicas 0 --max-replicas 3

FQDN="$(az containerapp show --name "$APP" --resource-group "$RG" --query properties.configuration.ingress.fqdn --output tsv)"
for i in 1 2; do
  curl -s -o /dev/null -w "container call &#36;{i}: HTTP %{http_code} in %{time_total}s&#92;n" "https://&#36;{FQDN}"
done

# 7. Keep one replica warm and compare (this one costs more while it runs)
az containerapp update --name "$APP" --resource-group "$RG" --min-replicas 1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account, Azure Functions Core Tools or Docker) — on your machine you should see:</strong> after step 3, <code>az functionapp create</code> ends with JSON describing the function app (no numbers copied here because each account differs). After step 5, both lines <code>call 1</code>, <code>call 2</code> show <code>HTTP 200</code>; call 1 is usually slower than call 2 if the app had just gone to zero (measure on your own machine, results differ each time). After step 6, <code>FQDN</code> is not empty and the two <code>container call</code> lines are also HTTP 200. <strong>Done when:</strong> both apps return 200 and you can compare the first call with the later one.</p></div>
<p>Clean up <strong>right away</strong> when done; one command deletes the whole resource group (function app, storage, environment, container app):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cleanup: one command removes the function app, storage account, environment and container app.
set -euo pipefail
az group delete --name "rg-labflow-fn-lab" --yes --no-wait
az group exists --name "rg-labflow-fn-lab"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> <code>az group exists</code> prints <code>true</code> right after the delete is sent (deletion runs in the background because of <code>--no-wait</code>); a few minutes later it prints <code>false</code>. <strong>Done when:</strong> <code>false</code>. Step 7 (<code>--min-replicas 1</code>) keeps one replica warm and so costs the most if you forget to clean up.</p></div>

<h3>What about cuongthai.com (one VPS + Compose + a script)?</h3>
<p>cuongthai.com already has two "scheduled" jobs of exactly the timer-function kind: a sweeper that runs every 60 seconds to check expired leases of agents in CT Work, and a weekly VPS disk clean-up run by a GitHub Actions cron. They run on infrastructure that already exists, so they add no extra charge, and for work that needs PostgreSQL or Redis, sitting near the data is also an advantage. When is it worth moving? (1) When load is really lumpy: work surges then disappears; a 6 GB VPS must keep room for the peak while serverless pays per work. (2) When a background job often takes the main container down (like the build that ran out of RAM, exit 137): putting it somewhere separate stops it dragging the web with it. (3) When a client requires running on Azure. With one person, even load and everything on one machine, a VPS plus a script is enough, and you avoid two unpredictable things: cold starts and usage-based bills.</p>

<h3>What else: three things you will meet on the job</h3>
<ul>
<li><strong>Secrets and identity.</strong> Functions/containers should not hold connection strings with keys: use a managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>) and Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>). How an identity-based connection is declared differs per trigger type; check that trigger's page.</li>
<li><strong>Monitoring.</strong> Both write logs to Azure Monitor/Log Analytics (<a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">lesson 7.1</a>); a Container Apps environment sends logs to one shared workspace by default.</li>
<li><strong>Deploy.</strong> Functions use <code>func azure functionapp publish</code> or a pipeline; Container Apps creates a new revision on each image change. Pipelines and secret-free service connections are in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a>.</li>
</ul>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> one queue message always fails? After 5 tries it moves to <code>…-poison</code>; other messages keep running. Whether the bug is in the function or in the data: read the message in the poison queue, then fix the code or drop the message.</li>
<li><strong>What if</strong> the function app scales to 20 instances, does the timer run 20 times? No, only one instance runs each scheduled tick.</li>
<li><strong>What if</strong> a Container App has <code>min=0</code> and gets no request all night? Replicas go to zero, no resource charge; the first request in the morning pays the cold start.</li>
<li><strong>What if</strong> an HTTP function runs longer than 230 seconds? The client gets an error even though the function may still run; move the work onto a queue.</li>
<li><strong>What if</strong> you need slots as in App Service on Flex Consumption? There are none (the page says slots are not yet supported); use Container Apps revisions or step-by-step pipeline rollout.</li>
</ul>

<h3>Incident corner and attacker corner (hypothetical)</h3>
<p><strong>The bill from repeated failures.</strong> Suppose a client turned on <code>runOnStartup</code>, the reminder function sends email, and the function app has a very high instance cap. On every deploy or scale event the function runs again and duplicate emails reach real customers. At the same time a bug makes a whole batch of queue messages fail: each message is tried 5 times, and each try is a billed execution. How to prevent it: the <code>--maximum-instance-count</code> cap, a budget with alerts (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>), idempotent functions, a poison-queue alert.</p>
<p><strong>The attacker's view.</strong> An <code>anonymous</code> HTTP endpoint where each call costs money (calling an LLM, sending email) is a natural target: the attacker only has to call it in bulk to push the bill up. People usually call this "denial of wallet" (draining the wallet instead of crashing the machine). Prevention: function keys or Entra ID identity, rate limits at Front Door/WAF, an instance cap, a budget with alerts; cuongthai.com itself has a per-person daily token cap and a daily money cap for the same reason.</p>

<h3>How it works at a company</h3>
<ul>
<li>Every resource (function app, storage, environment, container app) lives in a resource group with tags for owner, environment and cost; the subscription has a budget and alerts.</li>
<li>Permissions go to groups, not to individuals: interns usually get Reader or Contributor on one resource group and do not touch the subscription.</li>
<li>Functions/containers use a managed identity to read queues, Key Vault and ACR; there are no key-bearing connection strings in app settings.</li>
<li>Azure Policy blocks bad configuration (for example requiring tags, restricting regions); a YAML pipeline in the repo deploys, and the production environment needs approval.</li>
<li>Work items on Boards link to commits/PRs to trace changes to a function; alerts watch the poison queue length and the function's error count.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (intern/fresher) What is a trigger in Azure Functions? Name three kinds.</strong> Model answer: a trigger is what makes a function run, each function has exactly one; the three common kinds are HTTP (someone calls a URL), timer (an NCRONTAB schedule) and queue (a message in a queue). Follow-up: "What if a timer runs on many instances?" — only one instance runs it. Common mistake: forgetting the default zone is UTC, or thinking a timer retries by itself.</p>
<p><strong>2. (intern/fresher) What is a cold start and how do you reduce it?</strong> Model answer: the first call after the app went to zero waits while the platform provides an instance and loads the code; reduce it with always ready (Flex), prewarmed (Premium), min replicas (Container Apps) and a lighter initialisation in your code. Follow-up: "Why not always set min=1?" — every warm replica costs money. Common mistake: saying "Azure has cold starts, AWS does not".</p>
<p><strong>3. (1–2 years) LabFlow has a main API, a reminder function and a sensor worker. Choose hosting for each.</strong> Model answer: main API on App Service or Container Apps with min ≥ 1 so it does not bear cold starts; reminders on a Functions timer; the worker on a Functions queue trigger or Container Apps with a queue rule. Follow-up: "When do you move the worker from Functions to Container Apps?" — when you need a container image with your own system libraries, or long run times. Common mistake: choosing one service for everything.</p>
<p><strong>4. (3+ years) A queue trigger delivers at least once; how do you protect the system when a message is processed twice and when the poison queue swells?</strong> Model answer: idempotent function (key by message id), the retry limit of 5 then poison, an alert on poison length, a process to replay messages after the bug is fixed, an instance cap so a bug does not become a bill. Follow-up: "How do private endpoints differ for Flex and for Container Apps?" — read on 09/12/2026, the "Private endpoints (inbound)" row in the Networking features section of the functions-scale page lists Flex Consumption as yes and Container Apps as no (the same as the "Private endpoint (inbound)" column in the hosting table above). That row only compares Functions features: a workload-profiles Container Apps <em>environment</em> itself can have a private endpoint for inbound HTTP traffic (<a href="https://learn.microsoft.com/en-us/azure/container-apps/how-to-use-private-endpoint" target="_blank" rel="noopener">its own page</a>), so do not say "Container Apps has no private endpoints". Microsoft changes this often, so re-check the page before designing. Common mistake: treating at-least-once as exactly-once.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-4-4-functions/02-host-sim.mjs</code> on your machine (you need a working folder laid out like the lesson; see lesson 0.1). Change <code>schedule</code> in <code>app/src/functions/labflow.js</code> to 09:30 Vietnam time and run it again.</li>
<li>Add a second bad message to the <code>queue</code> array (<code>{"deviceId":"x"}</code>) and see whether it goes to the poison queue.</li>
<li>Run <code>node chay/azd-4-4-functions/03-cold-start.mjs</code> twice; note your own first-request and warm-request times.</li>
<li>Do the lab (<code>lab.sh</code>) on your account if you already have a budget and alerts; <strong>always</strong> run <code>lab-don.sh</code> at the end of the session.</li>
</ol><p><strong>Done when:</strong> (a) you predicted correctly that 09:30 Vietnam time is 02:30 UTC and the simulation output matches; (b) the new bad message appears on the poison line; (c) <code>az group exists</code> returns <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Trigger</span><span class="v">what makes a function run; exactly one per function</span></div>
<div class="kv"><span class="k">Binding</span><span class="v">a declaration connecting the function to an input/output resource; optional</span></div>
<div class="kv"><span class="k">NCRONTAB</span><span class="v">a six-field schedule expression with seconds; default UTC</span></div>
<div class="kv"><span class="k">Poison queue</span><span class="v">where a message goes after 5 failed tries, named <code>&lt;queue&gt;-poison</code></span></div>
<div class="kv"><span class="k">Cold start</span><span class="v">the first-call latency after going to zero instances</span></div>
<div class="kv"><span class="k">Always ready instances</span><span class="v">Flex instances kept warm, for extra cost</span></div>
<div class="kv"><span class="k">Replica / Revision</span><span class="v">one running container / one immutable version of the app</span></div>
<div class="kv"><span class="k">KEDA scale rule</span><span class="v">a rule that adds or removes replicas by HTTP, TCP or an event source</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Functions: three triggers HTTP, timer, queue; one trigger per function; a timer uses UTC and only one instance runs it.</li>
<li>A queue delivers at least once, tries at most 5 times, then moves to <code>…-poison</code>; functions must be idempotent and someone must watch the poison queue.</li>
<li>The plan to pick for new work is Flex Consumption: it can scale to zero, has always ready, has an instance cap, but has no slots.</li>
<li>Cold start is the price of going to zero; reduce it with warm instances (paid) or a lighter initialisation.</li>
<li>Container Apps runs containers without a cluster, scales by KEDA rules, can go to zero, and does not expose the Kubernetes API.</li>
<li>With one VPS and an even load, scripts and Compose are still enough; serverless pays off when load is lumpy or a client runs on Azure.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-functions/functions-scale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Functions hosting options</span><span class="lc-sub">The hosting plan table: timeouts, cold start, virtual network, how billing works.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-timer" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">Timer trigger for Azure Functions</span><span class="lc-sub">NCRONTAB, time zones, runOnStartup and why only one instance runs.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-storage-queue-trigger" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Queue Storage trigger</span><span class="lc-sub">Retries, the poison queue, polling and batch size.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-apps/scale-app" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Scale in Azure Container Apps</span><span class="lc-sub">HTTP/TCP/custom rules, min/max replicas and cool-down.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-apps/compare-options" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Compare Azure container options</span><span class="lc-sub">Container Apps, App Service, ACI, AKS and Functions side by side.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure services (official)</span><span class="lc-sub">Microsoft's index table for people who already know AWS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Serverless (chạy hàm và container không canh máy)</span>
<h2>Azure Functions và Container Apps: viết một hàm hoặc đóng một container, để Azure lo máy, co giãn và cả việc tắt máy khi không ai dùng</h2>
<p class="lead">Bài này trả lời một câu: khi nào đáng bỏ cả App Service plan để chuyển sang <strong>serverless</strong> (chạy mã mà không thuê và canh máy cố định)? Bạn sẽ viết ba kiểu <strong>trigger</strong> (cò kích hoạt: HTTP, hẹn giờ, hàng đợi) của <strong>Azure Functions</strong>, hiểu <strong>Container Apps</strong> (chạy container mà không cần tự dựng cụm), đối chiếu với Lambda và App Runner đã học, và nhìn thấy <strong>khởi động nguội</strong> (cold start: lần gọi đầu phải chờ máy bật) bằng số đo. Học xong, bạn dựng được một function app và một container app có trần co giãn, rồi xoá sạch bằng một lệnh.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-4-4-functions/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-4-4-functions/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-1-lambda">Cloud AWS 8.1 — Hàm Lambda bằng Node.js</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">8.4 — Khi nào serverless (không) hợp</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">9.1 — Hàng đợi SQS</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-3-fargate">7.3 — Chạy API trên Fargate</a>: bạn đã biết một hàm chạy khi có sự kiện, trả tiền theo lần chạy, có khởi động nguội, và biết cân giữa hàm với container. Bài này không dạy lại các ý đó; nó chỉ chỉ ra Azure đặt tên và vận hành khác ở đâu: ba trigger nằm ngay trong khung Functions, gói hosting Flex Consumption, và Container Apps với quy tắc co giãn kiểu KEDA. <strong>KEDA</strong> là bộ co giãn mã nguồn mở dựa trên sự kiện, chạy trong Container Apps: nó đọc độ dài queue hay số request rồi tăng/giảm số replica (bản chạy của container); phần Container Apps bên dưới sẽ cho bạn một lệnh cụ thể.</p></div>
<p>Nền về máy ảo ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">bài 4.1</a>, về web app ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">bài 4.3</a>. Bài kế tiếp, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">4.5</a>, nói về Azure Container Instances (chạy một container, tính theo giây).</p>

<h3>Tuần đầu thực tập: "hôm qua tin nhắn cảm biến chạy hỏng, em xem giúp anh" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing cho một khách hàng dùng Azure. Mentor cấp quyền Contributor trên <em>một</em> resource group và nhắn: "Có function app nhận số đo cảm biến từ hàng đợi, mỗi sáng nhắc lịch phòng lab. Sáng nay thấy một tin cứ lỗi hoài. Em xem nó nằm đâu, và nói anh nghe vì sao function này không tốn tiền khi đêm không ai dùng." Muốn trả lời, bạn cần bốn thứ: trigger là gì, tin hỏng đi về đâu sau mấy lần thử, gói hosting nào đang chạy, và "không tốn tiền" thật ra nghĩa là gì. Đó là bài hôm nay.</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho serverless</h3>
<p>Bảng chính thức của Microsoft nằm ở trang <em>aws-professional</em> (link cuối bài). Trang chỉ mục đó (đọc ngày 09/12/2026) có dòng AWS App Runner ↔ Web App for Containers (thuộc App Service); các dịch vụ còn lại ở trang con theo loại (tính toán, nhắn tin). Cột "Azure" dưới đây là cách <strong>dạy</strong> để bạn định vị nhanh, không phải bản sao dòng nào của bảng chính thức:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS (đã học)</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Chạy một hàm khi có sự kiện</td><td>Lambda</td><td>Azure Functions</td><td>Function app là "hộp" chứa nhiều hàm, mỗi hàm đúng <strong>một trigger</strong>; hosting chọn theo gói (Flex Consumption, Premium, …)</td></tr>
<tr><td>Endpoint HTTP cho hàm</td><td>API Gateway + Lambda</td><td>HTTP trigger</td><td>Endpoint nằm ngay trong function app, không cần dịch vụ cổng riêng để có URL</td></tr>
<tr><td>Chạy theo lịch</td><td>EventBridge rule/scheduler gọi Lambda</td><td>Timer trigger</td><td>Lịch viết ngay trong mã hàm (NCRONTAB sáu trường), mặc định giờ UTC</td></tr>
<tr><td>Hàng đợi kích hoạt hàm</td><td>SQS + Lambda, dead-letter queue</td><td>Queue Storage trigger (hoặc Service Bus), poison queue</td><td>Tin lỗi tự sang queue tên cố định <code>&lt;tên-queue&gt;-poison</code> sau 5 lần thử</td></tr>
<tr><td>Giảm khởi động nguội</td><td>Provisioned concurrency</td><td>Always ready instances (Flex), prewarmed (Premium)</td><td>Trả thêm tiền để luôn có instance ấm</td></tr>
<tr><td>Chạy container, không quản cụm</td><td>App Runner, ECS Fargate</td><td>Container Apps</td><td>Co giãn theo luật KEDA, về 0 được; không cho chạm Kubernetes API</td></tr>
<tr><td>Chạy việc hữu hạn rồi dừng</td><td>Fargate task, Lambda</td><td>Container Apps jobs (hoặc ACI, bài 4.5)</td><td>Job kích hoạt tay, theo lịch hoặc theo sự kiện</td></tr>
</tbody>
</table>

<h3>Liên tưởng: nhân viên trực chuông và nhà hàng thuê bếp</h3>
<p><strong>Azure Functions</strong> giống nhân viên trực chuông: có ba loại chuông (khách gõ cửa = HTTP, đồng hồ báo thức = timer, thư bỏ vào hòm = queue). Chuông nào reo thì làm đúng việc của chuông đó, xong thì ngồi chờ. <strong>Container Apps</strong> giống nhà hàng cho thuê bếp: bạn mang công thức (ảnh container) đến, nhà hàng lo điện, ga, thêm bếp khi đông khách, tắt hết bếp khi vắng. <strong>Khởi động nguội</strong> là lúc bếp đã tắt hết, vị khách đầu tiên phải chờ bật bếp. Muốn khách đầu khỏi chờ, bạn trả tiền giữ một bếp luôn ấm.</p>

<h3>Ba kiểu trigger, một bức tranh</h3>
<p>Một <strong>function app</strong> là một đơn vị triển khai gồm nhiều hàm. Theo trang "triggers and bindings" (cập nhật 22/10/2026, đọc 09/12/2026): trigger xác định hàm được gọi thế nào, và <strong>một hàm phải có đúng một trigger</strong>. <strong>Binding</strong> (ràng buộc dữ liệu) là cách khai báo nối hàm với tài nguyên khác (đầu vào/đầu ra), và là tuỳ chọn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Sự kiện</span><span class="lz-t">HTTP / hẹn giờ / tin nhắn</span><span class="lz-d">người gọi URL, đồng hồ điểm giờ, hoặc một tin nằm trong queue</span></div>
<div class="lz-step"><span class="lz-k">Host</span><span class="lz-t">Functions host nhận sự kiện</span><span class="lz-d">chạy trên instance do nền tảng cấp; với timer và queue, host tự hỏi (poll) nguồn</span></div>
<div class="lz-step"><span class="lz-k">Hàm</span><span class="lz-t">handler của bạn chạy</span><span class="lz-d">nhận request/timer/tin nhắn và một context để ghi log</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">trả HTTP, hoặc xong/lỗi</span><span class="lz-d">lỗi ở queue trigger nghĩa là tin quay lại queue để thử lại</span></div>
</div>
<p>Đây là ba hàm của LabFlow gói trong một tệp, theo mô hình lập trình Node v4 (trang tham chiếu Node, cập nhật 09/11/2026: v4 là mô hình dành cho dự án mới). Logic thuần (<code>parseReading</code>, <code>bookingsToRemind</code>) nằm tệp riêng, không biết gì về Azure nên test bằng Node thường:</p>
<pre><code class="language-javascript">import { app } from '@azure/functions';
import { parseReading, bookingsToRemind } from '../logic.js';

// 1) HTTP trigger: GET /api/health
app.http('health', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'health',
  handler: async (request, context) =&gt; {
    context.log('health check');
    return { status: 200, jsonBody: { ok: true, app: 'labflow-functions' } };
  },
});

// 2) Timer trigger: 01:30 UTC moi ngay (= 08:30 gio Viet Nam, UTC+7)
app.timer('remindBookings', {
  schedule: '0 30 1 * * *',
  handler: async (timer, context) =&gt; {
    const today = new Date().toISOString().slice(0, 10);
    const ids = bookingsToRemind([], today);
    context.log('reminders for', today, ids.length);
  },
});

// 3) Queue trigger: moi tin nhan trong queue iot-readings
app.storageQueue('processReading', {
  queueName: 'iot-readings',
  connection: 'AzureWebJobsStorage',
  handler: async (queueItem, context) =&gt; {
    const reading = parseReading(queueItem);
    context.log('reading', reading.deviceId, reading.tempC, reading.alert ? 'ALERT' : 'ok');
  },
});</code></pre>
<p>Ba chỗ cần nhìn kỹ. <code>authLevel: 'anonymous'</code> nghĩa là không cần khoá để gọi (phần HTTP bên dưới nói rủi ro). <code>schedule</code> có sáu trường. <code>connection: 'AzureWebJobsStorage'</code> là <em>tên của một app setting</em> chứa thông tin kết nối tới Storage, chứ không phải chuỗi kết nối.</p>
<p>Ngoài ba loại trên, đi làm bạn còn gặp thường xuyên ba loại sau. Bài này chỉ làm sâu ba loại đầu (HTTP, timer, Queue Storage); với ba loại dưới, bạn đã có khung chung (một hàm đúng một trigger, host lo việc nhận sự kiện), còn chi tiết thử lại và cấu hình kết nối nằm ở trang riêng của từng trigger (danh sách loại trigger lấy từ trang "triggers and bindings", đọc 09/12/2026):</p>
<table>
<thead><tr><th>Trigger</th><th>Hàm chạy khi nào</th><th>Điều cần nhớ</th></tr></thead>
<tbody>
<tr><td><strong>Blob Storage</strong></td><td>có tệp (blob) mới hoặc đổi trong một container của Storage</td><td>hợp việc xử lý tệp tải lên (ảnh, CSV); cách phát hiện blob mới khác nhau theo gói hosting, kiểm trang blob trigger trước khi chọn</td></tr>
<tr><td><strong>Service Bus</strong></td><td>có tin trong queue, hoặc trong một subscription của topic</td><td>giống Queue Storage nhưng tin lỗi quá số lần giao tối đa thì vào <strong>dead-letter queue</strong>, một hàng con có sẵn của chính queue/topic đó (khác queue <code>…-poison</code> của Queue Storage)</td></tr>
<tr><td><strong>Event Grid</strong></td><td>một dịch vụ Azure phát sự kiện (ví dụ vừa có blob mới, tài nguyên vừa đổi)</td><td>sự kiện được <strong>đẩy</strong> tới hàm, không phải hàm đi hỏi (poll) như timer và queue</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 1 — để Azure CLI tự kể các tham số</h3>
<p>Lệnh <code>--help</code> chạy cục bộ, không cần đăng nhập, nên bạn gõ lại được ngay (cần cài Azure CLI theo <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>). Đoạn dưới là output THẬT trên máy soạn (Azure CLI 2.93.0):</p>
<pre><code class="language-bash">az functionapp create --help
az containerapp create --help</code></pre>
<div class="out">== az functionapp create
--flexconsumption-location -f : Geographic location where function app will be hosted. Use &#96;az functionapp list- flexconsumption-locations&#96; to view available locations.
--runtime : The functions runtime stack. Use "az functionapp list-runtimes" to check supported runtimes and versions.
--runtime-version : The version of the functions runtime stack. The functions runtime stack. Use "az functionapp list-runtimes" to check supported runtimes and versions.
--maximum-instance-count : The maximum number of instances.
--instance-memory : The instance memory size in MB. See https://aka.ms/flex-instance-sizes for more information on the supported values.
== az containerapp create
--min-replicas : The minimum number of replicas.
--max-replicas : The maximum number of replicas.
--scale-rule-type --srt : The type of the scale rule. Default: http. For more information please visit https:// learn.microsoft.com/a zure/container- apps/scale-app#scale- triggers.
--ingress : The ingress type. Allowed values: external, internal.
--registry-identity : A Managed Identity to authenticate with the registry server instead of username/password. Use a resource ID or 'system' for user- defined and system- defined identities, respecti
== az containerapp env create
--location -l : Location of resource. Examples: eastus2, northeurope.</div>
<p>Hai điều đọc ra từ đây: Flex Consumption có tham số <code>--flexconsumption-location</code> và <code>--maximum-instance-count</code> (cái trần chống hoá đơn phình); Container Apps có <code>--min-replicas</code> và <code>--max-replicas</code>. Bạn sẽ dùng cả bốn trong lab.</p>

<h3>Chạy thử từng bước 2 — mô phỏng host chạy chính tệp labflow.js</h3>
<p>Máy soạn không có Azure Functions host thật, nên demo dưới đây là <strong>mô phỏng</strong>: một lớp mỏng tự viết đóng vai <code>@azure/functions</code> (chỉ ghi lại ba lần gọi <code>app.http</code>, <code>app.timer</code>, <code>app.storageQueue</code>), rồi chạy handler của <em>chính tệp ở trên</em> theo quy tắc của trang queue trigger và timer. Mô phỏng giữ: thử tối đa 5 lần rồi sang queue poison, giờ chạy của lịch NCRONTAB tính theo UTC. Mô phỏng bỏ qua: lưu trữ thật, thời gian ẩn tin (visibility timeout), khoảng chờ khi poll, và việc chỉ một instance chạy timer.</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/02-host-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Functions host thật) — quy tắc theo trang queue trigger + timer của Microsoft Learn
hàm đã đăng ký từ labflow.js:
  http  health          GET /api/health
  timer remindBookings  schedule "0 30 1 * * *"
  queue processReading  queue "iot-readings" (connection setting: AzureWebJobsStorage)

-- HTTP trigger --
    [health] health check
  trả về: {"status":200,"jsonBody":{"ok":true,"app":"labflow-functions"}}

-- Queue trigger: 3 tin, 1 tin hỏng --
    [processReading] reading esp32-lab-01 27.5 ok
  tin 1: xong ở lần thử 1
  tin 2: lần thử 1 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 2 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 3 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 4 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: lần thử 5 lỗi (SyntaxError) -&gt; trả lại queue
  tin 2: hết 5 lần -&gt; chuyển sang iot-readings-poison
    [processReading] reading esp32-lab-02 41.2 ALERT
  tin 3: xong ở lần thử 1
  queue iot-readings-poison hiện có 1 tin: ["khong-phai-json"]

-- Timer trigger: NCRONTAB "{giây} {phút} {giờ} {ngày} {tháng} {thứ}" --
  lịch "0 30 1 * * *" -&gt; giờ chạy kế tiếp tính từ 10/12/2026 (UTC mặc định):
  2026-12-10T01:30:00.000Z  = 08:30 giờ Việt Nam (UTC+7)
  2026-12-11T01:30:00.000Z  = 08:30 giờ Việt Nam (UTC+7)
  2026-12-12T01:30:00.000Z  = 08:30 giờ Việt Nam (UTC+7)
  chạy handler 1 lần:
    [remindBookings] reminders for 2026-12-09 0</div>
<p>Nhìn dòng "tin 2": tin <code>khong-phai-json</code> làm hàm ném lỗi ở <code>JSON.parse</code> năm lần liền rồi mới bị đẩy sang <code>iot-readings-poison</code>, trong khi hai tin tốt xung quanh vẫn chạy bình thường. Đó là lý do bài tập cuối bài bắt bạn mở queue poison.</p>

<h3>Timer: ba điều dễ sai</h3>
<p>Theo trang timer trigger (cập nhật 27/08/2026): lịch viết theo <strong>NCRONTAB</strong> với sáu trường <code>{giây} {phút} {giờ} {ngày} {tháng} {thứ}</code>, nhiều hơn cron quen thuộc một trường giây ở đầu. Ví dụ <code>0 */5 * * * *</code> là giây 0 của mỗi 5 phút.</p>
<ul>
<li><strong>Giờ mặc định là UTC.</strong> Muốn nhắc lúc 08:30 giờ Việt Nam (UTC+7) thì viết giờ 1, phút 30, đúng như demo trên. Biến <code>WEBSITE_TIME_ZONE</code> đổi múi giờ, nhưng trang ghi rõ nó không được hỗ trợ trên Linux Flex Consumption và Linux Consumption.</li>
<li><strong>Chỉ một instance chạy timer</strong> dù function app co ra nhiều instance (trang ghi: "only a single instance of a timer-triggered function is run across all instances"). Đây chính là thứ bạn phải tự dựng khi chạy cron trên nhiều máy (xem <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Background Jobs 4.1 — Cron khi chạy nhiều máy</a>).</li>
<li><strong>Timer không tự thử lại khi hàm lỗi</strong> (trang: "doesn't retry after a function fails"). Hàm nhắc lịch lỗi lúc 08:30 thì không ai gọi lại cho tới lần hẹn kế tiếp.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>runOnStartup</code> cho "tiện test".</strong> Tuỳ chọn <code>runOnStartup: true</code> làm hàm chạy mỗi khi runtime khởi động. Trang timer ghi "Use with caution" và nói nó hầu như không nên bật ở production. Mỗi lần instance mới bật (co giãn, deploy, khởi động nguội) hàm nhắc lịch sẽ chạy thêm một lượt và có thể gửi thông báo trùng. Cách tránh: test bằng cách gọi tay, giữ <code>runOnStartup</code> tắt.</p></div>

<h3>Queue: thử lại, thông điệp độc và "ít nhất một lần"</h3>
<p>Với Queue Storage trigger (trang cập nhật 18/09/2026): nếu hàm thất bại, tin được thử lại, tối đa 5 lần kể cả lần đầu; sau lần thứ năm hỏng, runtime thêm tin vào queue tên <code>&lt;tên-queue-gốc&gt;-poison</code> ("poison message" = thông điệp độc, cái tin làm hàm hỏng mãi). Host poll theo kiểu lùi dần ngẫu nhiên: khi có tin thì chờ 100 ms, khi hết tin thì tăng dần khoảng chờ tới mặc định 1 phút (<code>maxPollingInterval</code> trong <code>host.json</code>). Mặc định mỗi lô lấy 16 tin.</p>
<p>Điều rút ra gần giống SQS: giao <strong>ít nhất một lần</strong> (at-least-once), nên một tin có thể bị xử lý hai lần. Hàm phải <strong>idempotent</strong> (chạy lại cùng tin không gây hại): ví dụ ghi số đo bằng "chèn hoặc bỏ qua nếu đã có mã tin", đừng cộng dồn mù quáng. Cách viết đã dạy ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Background Jobs 3.2 — Viết job idempotent</a>, cách xử lý tin chết ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2 — Thông điệp độc</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — không ai canh queue poison.</strong> Tin hỏng nằm im trong <code>…-poison</code>, không báo gì. Một tuần sau dữ liệu thiếu mới có người để ý. Cách tránh: đặt cảnh báo theo độ dài queue poison (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> về Monitor), và có người sở hữu việc xem nó mỗi ngày.</p></div>

<h3>HTTP: giới hạn thời gian và khoá gọi</h3>
<p>Trang chọn gói hosting (cập nhật 17/11/2026) ghi: <strong>230 giây là thời gian tối đa một HTTP trigger có để trả lời</strong>, bất kể gói. Với cuongthai.com đây là một cảm giác quen: Cloudflare cắt request quá khoảng 100–125 giây (lỗi 524), nên việc AI chạy lâu phải đi đường khác. Ở Azure bài học y hệt: nhận request, đưa việc vào queue, trả về ngay một mã công việc, để hàm queue làm tiếp.</p>
<p>Về quyền gọi, <code>authLevel: 'anonymous'</code> là ai có URL cũng gọi được. Giá trị <code>'function'</code> bắt gửi kèm khoá của hàm. Khoá chỉ là lớp rào mỏng; thứ chắc hơn là đặt Front Door/WAF phía trước hoặc kiểm danh tính bằng Entra ID (khoá danh tính ở chương 2).</p>

<h3>Chọn gói hosting cho Functions</h3>
<p>Một function app chạy trên một <strong>hosting plan</strong> (gói hosting). Bảng dưới đọc từ trang <em>functions-scale</em> (cập nhật 17/11/2026, đọc ngày 09/12/2026); cột "Private endpoint (vào)" lấy từ mục "Networking features" của chính trang đó (hàng "Private endpoints (inbound)"). Microsoft đổi nên bạn kiểm lại khi đọc:</p>
<table>
<thead><tr><th>Gói</th><th>Khởi động nguội</th><th>Timeout mặc định / tối đa</th><th>Virtual network (ra ngoài)</th><th>Private endpoint (vào)</th><th>Tính tiền (nói bằng lời)</th></tr></thead>
<tbody>
<tr><td><strong>Flex Consumption</strong></td><td>Cải thiện kể cả khi về 0; có always ready instances</td><td>30 phút / không giới hạn</td><td>Có</td><td>Có</td><td>Số lần chạy + bộ nhớ instance lúc đang chạy hàm + phần always ready nếu bật</td></tr>
<tr><td><strong>Premium</strong></td><td>Luôn có instance ấm (prewarmed/always ready)</td><td>30 phút / không giới hạn</td><td>Có</td><td>Có</td><td>Theo core-giây và bộ nhớ, ít nhất một instance luôn ấm</td></tr>
<tr><td><strong>Dedicated</strong> (App Service plan)</td><td>Host chạy liên tục, "không thực sự là vấn đề"</td><td>30 phút / không giới hạn (cần Always On)</td><td>Có</td><td>Có</td><td>Như tài nguyên App Service khác (bài 4.3)</td></tr>
<tr><td><strong>Container Apps</strong> (host hàm trong container)</td><td>Tuỳ số replica tối thiểu; về 0 thì lần đầu chậm</td><td>30 phút / không giới hạn</td><td>Có</td><td>Không</td><td>Theo kiểu gói Container Apps</td></tr>
<tr><td><strong>Consumption</strong> (cũ)</td><td>Có, vì co về 0</td><td>5 phút / 10 phút</td><td>Không</td><td>Không</td><td>Số lần chạy, thời gian chạy, bộ nhớ</td></tr>
</tbody>
</table>
<p>Trang khuyên: với function app serverless mới, dùng <strong>Flex Consumption</strong>. Gói Consumption trên Linux "sẽ ngừng ngày 30 tháng 9 năm 2028" và không thêm tính năng hay phiên bản ngôn ngữ mới; Consumption trên Windows hiện chưa bị ảnh hưởng. Vài ràng buộc của Flex (trang flex-consumption-plan, cập nhật 19/11/2026): chỉ Linux, <strong>một app mỗi plan</strong>, <strong>không có deployment slot</strong> (khác App Service ở bài 4.3), số instance tối đa mặc định 100 (chỉnh từ 1 tới 1.000), always ready mặc định là 0. Số instance tối đa là cái trần bạn nên đặt thấp trong lab.</p>

<h3>Khởi động nguội: lần gọi đầu trả giá cho việc "về 0"</h3>
<p>Trang event-driven scaling (cập nhật 25/11/2026) mô tả: nếu function app rảnh vài phút, nền tảng có thể co số instance về 0; yêu cầu kế tiếp chịu thêm độ trễ để bật instance, và độ trễ đó gọi là cold start. Cách giảm theo từng gói: Flex dùng <em>always ready instances</em> (cấu hình theo từng nhóm hàm), Premium luôn giữ tối thiểu một instance, Dedicated dùng <em>Always On</em>, Consumption thì không có cách nào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Rảnh, về 0 instance</span><span class="lz-d">không có máy nào chạy cho app của bạn, và cũng không tính tiền thời gian chờ</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Yêu cầu đầu đến</span><span class="lz-d">nền tảng cấp instance, nạp mã/ảnh, khởi động runtime</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Mã của bạn khởi tạo</span><span class="lz-d">nạp thư viện, mở kết nối, dựng bảng tra — phần bạn kiểm soát được</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trả lời yêu cầu đầu</span><span class="lz-d">các yêu cầu sau gặp instance ấm, nhanh hơn rõ rệt</span></div>
</div>
<p>Để bạn <em>thấy</em> mức chênh, đây là phép đo THẬT nhưng nhỏ: bật một tiến trình Node mới có bước khởi tạo nặng vừa phải (nạp js-yaml, dựng bảng 20.000 khoá), đo yêu cầu đầu tiên (tính từ lúc bật tiến trình), rồi đo năm yêu cầu sau. Đây là khởi động nguội của <strong>một tiến trình Node trên máy soạn</strong>, chưa gồm phần Azure cấp instance và nạp mã (không đo được ở đây), nên số của Azure sẽ lớn hơn; điều cần thấy là hình dạng: lần đầu chậm gấp hàng chục lần.</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/03-cold-start.mjs</code></pre>
<div class="out">lần 1: yêu cầu ĐẦU (tiến trình nguội) 100 ms | 5 yêu cầu sau (ấm) nhanh nhất 2.3 ms, chậm nhất 3.7 ms
lần 2: yêu cầu ĐẦU (tiến trình nguội) 92 ms | 5 yêu cầu sau (ấm) nhanh nhất 2.3 ms, chậm nhất 3.5 ms
lần 3: yêu cầu ĐẦU (tiến trình nguội) 92 ms | 5 yêu cầu sau (ấm) nhanh nhất 2.5 ms, chậm nhất 3.4 ms
đo trên máy soạn (macOS arm64, Node v26.8.1) — một lần chạy, máy bạn sẽ khác</div>
<p>Phần khởi tạo của <em>mã bạn</em> (bước 3) là phần duy nhất bạn sửa được mà không tốn thêm tiền: nạp thư viện lười (khi cần), đừng dựng bảng tra lớn ở mức module, gói mã nhỏ. Phần còn lại hoặc chấp nhận, hoặc trả tiền để giữ instance ấm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng Functions về 0 cho đường người dùng chờ từng giây.</strong> Một API đăng nhập mà lần gọi đầu mỗi sáng chậm vài giây thì người dùng đầu tiên chịu trận. Việc nền (xử lý tin cảm biến, nhắc lịch) chịu được vài giây chậm; đường HTTP người dùng chờ thì hoặc đặt always ready/min replicas, hoặc chọn App Service (bài 4.3).</p></div>

<h3>Container Apps: container không cần cụm</h3>
<p>Trang tổng quan Container Apps (cập nhật 07/07/2026): đây là nền tảng serverless để chạy ứng dụng đóng container mà không quản hạ tầng bên dưới; hợp với API, việc nền, xử lý theo sự kiện, vi dịch vụ. Trang so sánh (18/02/2026) nói nó chạy trên Kubernetes (KEDA là phần lo co giãn) nhưng <strong>không cho truy cập Kubernetes API</strong>; cần chạm Kubernetes API thì dùng AKS (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2</a>, khoá <a href="/courses/kubernetes">kubernetes</a>). Bốn khái niệm cần nhớ:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Container Apps environment</span><span class="lz-v">ranh giới bảo mật chung quanh nhiều app/job; mặc định mọi app trong đó gửi log về một Log Analytics workspace</span></div>
<div class="lz-layer"><span class="lz-k">Container app</span><span class="lz-v">ứng dụng của bạn: ảnh, biến môi trường, ingress (cổng vào HTTP/TCP), luật co giãn</span></div>
<div class="lz-layer"><span class="lz-k">Revision (bản triển khai bất biến)</span><span class="lz-v">đổi ảnh hay luật co giãn là tạo revision mới; mặc định chế độ "single": revision mới nhận lưu lượng khi replica đã chạy</span></div>
<div class="lz-layer"><span class="lz-k">Replica (bản chạy)</span><span class="lz-v">một bản container đang chạy; số replica thay đổi theo luật co giãn, kể cả về 0</span></div>
</div>
<p><strong>Co giãn.</strong> Theo trang scale-app (cập nhật 20/05/2026): số replica tối thiểu mặc định 0, tối đa mặc định 10 (cấu hình được tới 1.000). Ba loại luật: <strong>HTTP</strong> (theo số request đồng thời, mặc định 10), <strong>TCP</strong> (theo số kết nối đồng thời) và <strong>custom</strong> (mọi scaler của KEDA: hàng đợi Storage, Service Bus, Event Hubs, Kafka, Redis…). Chu kỳ kiểm tra 30 giây; thời gian chờ trước khi về 0 là 300 giây. Quan trọng: app co theo CPU hoặc bộ nhớ thì <strong>không về 0 được</strong>. Và nếu không bật ingress, phải đặt luật co giãn hoặc <code>minReplicas</code> từ 1 trở lên, nếu không app không có gì để kích hoạt.</p>
<p>Lệnh tạo app theo hàng đợi, đúng cú pháp trang scale-app (loại này tôi chưa chạy được vì máy soạn không có tài khoản Azure):</p>
<pre><code class="language-bash">az containerapp create --name ca-worker --resource-group rg-labflow-fn-lab &#92;
  --environment cae-labflow-lab --image &lt;ACR&gt;.azurecr.io/labflow-worker:1.0 &#92;
  --registry-server &lt;ACR&gt;.azurecr.io --registry-identity &lt;USER_ASSIGNED_IDENTITY_ID&gt; &#92;
  --user-assigned &lt;USER_ASSIGNED_IDENTITY_ID&gt; &#92;
  --min-replicas 0 --max-replicas 5 &#92;
  --scale-rule-name azure-queue --scale-rule-type azure-queue &#92;
  --scale-rule-metadata "accountName=&lt;STORAGE&gt;" "queueName=iot-readings" "queueLength=5" &#92;
  --scale-rule-identity &lt;USER_ASSIGNED_IDENTITY_ID&gt;</code></pre>
<p>Đọc lệnh này như sau: <strong>luật queue = KEDA đếm tin trong <code>iot-readings</code>; đủ 5 tin cho mỗi replica (<code>queueLength=5</code>) thì thêm replica</strong>, tối đa 5 (<code>--max-replicas 5</code>), và queue rỗng đủ lâu thì về 0. Ví dụ: 3 tin vẫn chỉ cần 1 replica, 20 tin thì cần 4 replica (công thức trên trang: <code>ceil(số tin / queueLength)</code>). Identity trong lệnh phải có quyền đọc queue (ví dụ Storage Queue Data Reader) và AcrPull trên registry. Đây chính là "Container Apps với luật queue" ở bảng quyết định và câu phỏng vấn 3 bên dưới.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh kết thúc với JSON mô tả app; ngay sau đó <code>az containerapp replica list</code> (kiểm tên lệnh bằng <code>--help</code>) cho thấy 0 replica khi queue rỗng, và tăng lên (tối đa 5) khi bạn bỏ vài chục tin vào queue. <strong>Đạt khi:</strong> queue rỗng thì không replica nào chạy, queue đầy thì có replica.</p></div>
<p>Dưới đây là <strong>mô phỏng</strong> hiểu theo cách đơn giản nhất (số replica mong muốn bằng tải chia ngưỡng, làm tròn lên, kẹp giữa min và max; giảm xuống chỉ sau 300 giây liên tục). Công thức làm tròn lên là đúng theo trang scale-app; phần mô phỏng bỏ qua là việc tăng theo bậc (1, 4, 8, 16…), thời gian kéo ảnh và khởi động replica, nên đây là hình dạng chứ không phải bản chạy của KEDA:</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/04-scale-sim.mjs</code></pre>
<div class="out">== A. HTTP, min=0 (mặc định) (min 0, max 10, ngưỡng 10/replica)
  t=  0s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t= 30s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t= 60s tải= 35 -&gt; replicas=4
  t= 90s tải= 80 -&gt; replicas=8
  t=120s tải=150 -&gt; replicas=10
…
  t=390s tải=  0 -&gt; replicas=10
  t=420s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t=450s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
…
== B. HTTP, min=1 (luôn ấm) (min 1, max 10, ngưỡng 10/replica)
  t=  0s tải=  0 -&gt; replicas=1
…
  t=390s tải=  0 -&gt; replicas=10
  t=420s tải=  0 -&gt; replicas=1
…
== C. Queue, queueLength=5, max=4 (min 0, max 4, ngưỡng 5/replica)
  t=  0s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)
  t= 30s tải= 12 -&gt; replicas=3
  t= 60s tải= 30 -&gt; replicas=4
  t= 90s tải= 30 -&gt; replicas=4
  t=120s tải=  8 -&gt; replicas=4
…
  t=360s tải=  0 -&gt; replicas=4
  t=390s tải=  0 -&gt; replicas=0  (về 0: không tính tiền tài nguyên)</div>
<p>Hai điều thấy ngay: (1) cùng tải, <code>min=0</code> cho ra chu kỳ "về 0, rồi lên lại" còn <code>min=1</code> luôn có một replica ấm; (2) mất khoảng 5 phút tải bằng 0 mới được co xuống. Mỗi replica ấm là tiền: trang billing (cập nhật 25/03/2026) nói replica tính ở mức <em>active</em> (đang dùng), có thể xuống mức <em>idle</em> (rảnh) giá thấp hơn chỉ khi app có min replicas lớn hơn 0 và rất ít hoạt động; <strong>về 0 replica thì không tính phí tài nguyên</strong>. Trang cũng ghi mỗi tháng lịch cho mỗi subscription có phần miễn phí (180.000 vCPU-giây, 360.000 GiB-giây, 2 triệu request HTTP đầu tiên; đọc ngày 09/12/2026, kiểm lại trang trước khi tin). Con số giá thì xem trang giá chính thức.</p>

<h3>Đóng container LabFlow và đưa lên Container Apps</h3>
<p>Một server Node nhỏ và Dockerfile để đóng ảnh. Chú ý hai thói quen: cổng đọc từ <code>PORT</code> và lắng nghe <code>0.0.0.0</code>; và bắt <code>SIGTERM</code> (tín hiệu "xin dừng") để đóng êm, vì replica bị tắt khi vắng tải (kiểm trang vòng đời container trước khi dựa vào chi tiết thời gian chờ). Ảnh Node đã học ở khoá <a href="/courses/docker">docker</a>.</p>
<pre><code class="language-javascript">import http from 'node:http';

const port = Number(process.env.PORT ?? 8080);
const started = Date.now();

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, upMs: Date.now() - started }));
    return;
  }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('LabFlow on Container Apps&#92;n');
});

server.listen(port, '0.0.0.0', () =&gt; console.log(&#96;listening on &#36;{port}&#96;));

// Replica bi tat khi vang tai: dong nhe nhang de khong cat ngang request dang xu ly
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
COPY server.js ./
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
USER node
CMD ["node", "server.js"]</code></pre>
<p>Chạy thật chính tệp <code>server.js</code> (cùng mã sẽ nằm trong ảnh) trên cổng 20451, gọi hai đường, rồi gửi <code>SIGTERM</code>:</p>
<pre><code class="language-bash">node chay/azd-4-4-functions/06-ca-app-run.mjs</code></pre>
<div class="out">server nói: listening on 20451
GET / -&gt; 200 LabFlow on Container Apps
GET /health -&gt; 200 {"ok":true,"upMs":&lt;ms&gt;}
sau SIGTERM: {"code":0,"sig":null}</div>
<p>Docker không chạy trong bài, nên bước đóng và đẩy ảnh là lệnh cho bạn gõ. Đẩy vào Azure Container Registry thì theo <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a>; cho Container Apps kéo ảnh bằng managed identity (không mật khẩu, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>) theo trang "managed identity image pull" (cập nhật 08/10/2025):</p>
<pre><code class="language-bash">az containerapp create --name ca-labflow --resource-group rg-labflow-fn-lab &#92;
  --environment cae-labflow-lab &#92;
  --user-assigned &lt;IDENTITY_ID&gt; --registry-identity &lt;IDENTITY_ID&gt; &#92;
  --registry-server &lt;ACR&gt;.azurecr.io --image &lt;ACR&gt;.azurecr.io/labflow:1.0 &#92;
  --ingress external --target-port 8080 --min-replicas 0 --max-replicas 3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure và không dùng Docker) — trên máy bạn, cần thấy:</strong> lệnh trả JSON của app; identity phải có quyền <code>AcrPull</code> trên registry (trang ghi CLI tự gán khi bạn dùng đúng cách; kiểm bằng <code>az role assignment list</code>). Gọi <code>https://&lt;fqdn&gt;/health</code> trả <code>{"ok":true,…}</code>. <strong>Đạt khi:</strong> app có FQDN và <code>/health</code> trả 200.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>--target-port</code> khác cổng app đang nghe.</strong> Ingress chuyển request vào cổng bạn khai; nếu app nghe 8080 mà khai 80, container vẫn "chạy" nhưng mọi request thất bại. Cách tránh: một biến <code>PORT</code> duy nhất đặt trong Dockerfile, khai <code>--target-port</code> đúng bằng nó, rồi gọi <code>/health</code> ngay sau khi tạo.</p></div>

<h3>Container Apps jobs: việc hữu hạn rồi dừng</h3>
<p>Trang jobs (cập nhật 16/09/2026): job là tác vụ chạy trong thời gian hữu hạn rồi dừng. Ba loại kích hoạt: <strong>Manual</strong> (gọi tay, lệnh <code>az containerapp job start</code>), <strong>Schedule</strong> (cron, tính theo UTC) và <strong>Event</strong> (ví dụ có tin trong queue). Job không hỗ trợ ingress, Dapr hay luật HTTP/TCP. Vậy khi nào job, khi nào Functions timer? Timer function hợp việc ngắn viết bằng vài dòng; job hợp việc cần ảnh container đầy đủ (công cụ, thư viện hệ thống) hoặc chạy lâu. Container tạm một lần: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">bài 4.5</a>.</p>

<h3>Chọn cái nào: bảng quyết định</h3>
<p>Trang so sánh các lựa chọn container/compute của Microsoft (cập nhật 18/02/2026) dặn: App Service tối ưu cho ứng dụng web; ACI là khối xây dựng mức thấp (không có co giãn, cân tải, chứng chỉ); AKS cho truy cập Kubernetes API; Functions là FaaS (function as a service: chạy từng hàm theo sự kiện) cho ứng dụng hướng sự kiện. Gói lại thành bảng cho tình huống của LabFlow:</p>
<table>
<thead><tr><th>Việc của LabFlow</th><th>Chọn</th><th>Lý do ngắn</th></tr></thead>
<tbody>
<tr><td>Nhắc lịch phòng lab mỗi sáng, vài dòng mã</td><td>Functions timer</td><td>lịch nằm trong mã, một instance chạy, không canh máy</td></tr>
<tr><td>Nhận số đo cảm biến theo đợt, lúc dồn lúc vắng</td><td>Functions queue trigger hoặc Container Apps với luật queue (lệnh <code>ca-worker</code> ở trên)</td><td>trả tiền theo việc; về 0 lúc vắng</td></tr>
<tr><td>API chính, cần luôn phản hồi nhanh</td><td>App Service (bài 4.3) hoặc Container Apps với min replicas ≥ 1</td><td>không để người dùng gánh khởi động nguội</td></tr>
<tr><td>Dịch vụ đã là container, nhiều thành phần nhỏ</td><td>Container Apps</td><td>không tự dựng cụm; co giãn theo luật</td></tr>
<tr><td>Cần Helm, CRD, điều khiển chi tiết Kubernetes</td><td>AKS (bài 5.2)</td><td>Container Apps không mở Kubernetes API</td></tr>
<tr><td>Chạy thử một container vài phút</td><td>ACI (bài 4.5)</td><td>khối xây dựng đơn giản</td></tr>
</tbody>
</table>

<h3>Thử hàm ngay trên máy trước khi deploy: <code>func start</code>, Azurite và <code>local.settings.json</code></h3>
<p>Demo mô phỏng ở trên chỉ để học quy tắc; khi đi làm bạn chạy <strong>host Functions thật</strong> ngay trên máy. Ba mảnh ghép: (1) <strong>Azure Functions Core Tools</strong> cho lệnh <code>func start</code>, chạy hàm ở <code>http://localhost:7071</code>; (2) <strong>Azurite</strong>, bộ giả lập Azure Storage chạy cục bộ, để trigger queue/timer có chỗ lưu trạng thái mà không đụng tài khoản Storage thật; (3) tệp <code>local.settings.json</code> trong thư mục app, khai báo các app setting khi chạy cục bộ, trong đó <code>AzureWebJobsStorage</code> là tên mà cả <code>connection: 'AzureWebJobsStorage'</code> ở trên trỏ tới.</p>
<pre><code class="language-json">{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "node"
  }
}</code></pre>
<pre><code class="language-bash"># terminal 1: giả lập Storage cục bộ (Azurite)
npx azurite --silent --location .azurite

# terminal 2: chạy hàm cục bộ
cd chay/azd-4-4-functions/lab-app
npm install
func start
# rồi ở terminal 3:
curl http://localhost:7071/api/health</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn chưa cài Azure Functions Core Tools và Azurite) — trên máy bạn, cần thấy:</strong> <code>func start</code> in danh sách hàm (<code>health</code>, <code>tick</code>) cùng địa chỉ <code>http://localhost:7071/api/health</code>, và <code>curl</code> trả JSON có <code>"ok":true</code>. <strong>Đạt khi:</strong> bạn gọi được hàm cục bộ mà chưa tạo bất kỳ tài nguyên Azure nào.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — commit <code>local.settings.json</code> lên repo.</strong> Tệp này sinh ra để chứa chuỗi kết nối và khoá của bạn khi chạy cục bộ; với Azurite thì chỉ là <code>UseDevelopmentStorage=true</code>, nhưng sớm muộn có người dán chuỗi kết nối Storage thật vào. Cách tránh: thêm <code>local.settings.json</code> vào <code>.gitignore</code> ngay từ đầu, commit một bản mẫu không có giá trị bí mật (ví dụ <code>local.settings.example.json</code>), và trên Azure đặt giá trị ở app settings, không ở tệp.</p></div>

<h3>Chạy thử từng bước 3 — lab trên tài khoản của bạn (tốn tiền thật, dọn ngay)</h3>
<p>Làm sau <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã có ngân sách và cảnh báo, <code>az login</code>, đã chọn subscription) và cài <strong>Azure Functions Core Tools</strong> (lệnh <code>func</code>; theo trang chính thức của Microsoft cho hệ điều hành bạn). Mã hai hàm của lab nằm ở thư mục <code>lab-app</code> (<code>health.js</code>, <code>tick.js</code>, <code>package.json</code>, <code>host.json</code>) và là bản rút gọn của <code>labflow.js</code> ở trên. Đặt <code>LOC</code> bằng một vùng trong danh sách <code>az functionapp list-flexconsumption-locations</code>. Script đã qua <code>shellcheck</code> thật (không cảnh báo); các lệnh <code>az</code> thì chưa chạy được ở máy soạn.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 4.4 - Azure Functions (Flex Consumption) + Container Apps. COSTS REAL MONEY if you forget the cleanup.
set -euo pipefail

: "&#36;{LOC:?set LOC to a region from: az functionapp list-flexconsumption-locations -o table}"
RG="rg-labflow-fn-lab"
SUFFIX="$(date +%s | tail -c 6)"
SA="stlabflowfn&#36;{SUFFIX}"
FUNC="func-labflow-&#36;{SUFFIX}"
ENV="cae-labflow-lab"
APP="ca-labflow-hello"

# 1. Own resource group (delete it = delete everything)
az group create --name "$RG" --location "$LOC" --tags owner=lab env=lab cost=lab

# 2. Storage account (the function host keeps its state here)
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" --sku Standard_LRS

# 3. Function app on the Flex Consumption plan, capped at 10 instances
az functionapp create --resource-group "$RG" --name "$FUNC" &#92;
  --storage-account "$SA" --flexconsumption-location "$LOC" &#92;
  --runtime node --runtime-version 22 --maximum-instance-count 10

# 4. Deploy the lab-app (needs Azure Functions Core Tools: func)
( cd lab-app &amp;&amp; npm install &amp;&amp; func azure functionapp publish "$FUNC" )

# 5. Call the HTTP trigger twice and time both calls
HOST="$(az functionapp show --resource-group "$RG" --name "$FUNC" --query properties.defaultHostName --output tsv)"
for i in 1 2; do
  curl -s -o /dev/null -w "call &#36;{i}: HTTP %{http_code} in %{time_total}s&#92;n" "https://&#36;{HOST}/api/health"
done

# 6. Container Apps: environment + one app from a public sample image
az extension add --name containerapp --upgrade
az provider register --namespace Microsoft.App
az provider register --namespace Microsoft.OperationalInsights
az containerapp env create --name "$ENV" --resource-group "$RG" --location "$LOC"
az containerapp create --name "$APP" --resource-group "$RG" --environment "$ENV" &#92;
  --image mcr.microsoft.com/k8se/quickstart:latest &#92;
  --ingress external --target-port 80 &#92;
  --min-replicas 0 --max-replicas 3

FQDN="$(az containerapp show --name "$APP" --resource-group "$RG" --query properties.configuration.ingress.fqdn --output tsv)"
for i in 1 2; do
  curl -s -o /dev/null -w "container call &#36;{i}: HTTP %{http_code} in %{time_total}s&#92;n" "https://&#36;{FQDN}"
done

# 7. Keep one replica warm and compare (this one costs more while it runs)
az containerapp update --name "$APP" --resource-group "$RG" --min-replicas 1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, Azure Functions Core Tools và Docker) — trên máy bạn, cần thấy:</strong> sau bước 3, <code>az functionapp create</code> kết thúc bằng JSON mô tả function app (không chép số liệu ở đây vì mỗi tài khoản một khác). Sau bước 5, hai dòng <code>call 1</code>, <code>call 2</code> đều <code>HTTP 200</code>; lần 1 thường chậm hơn lần 2 nếu app vừa về 0 (đo thật trên máy bạn, kết quả mỗi lần một khác). Sau bước 6, <code>FQDN</code> không rỗng và hai dòng <code>container call</code> cũng HTTP 200. <strong>Đạt khi:</strong> cả hai app trả 200 và bạn so được lần gọi đầu với lần gọi sau.</p></div>
<p>Dọn <strong>ngay</strong> khi xong, một lệnh xoá cả resource group (function app, storage, environment, container app):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cleanup: one command removes the function app, storage account, environment and container app.
set -euo pipefail
az group delete --name "rg-labflow-fn-lab" --yes --no-wait
az group exists --name "rg-labflow-fn-lab"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> <code>az group exists</code> in <code>true</code> ngay sau khi gửi lệnh xoá (xoá chạy nền với <code>--no-wait</code>); vài phút sau chạy lại thì in <code>false</code>. <strong>Đạt khi:</strong> <code>false</code>. Bước 7 (<code>--min-replicas 1</code>) giữ một replica ấm nên là bước tốn tiền nhất nếu bạn quên dọn.</p></div>

<h3>Với cuongthai.com (một VPS + Compose + script) thì sao</h3>
<p>cuongthai.com đã có hai việc "theo lịch" đúng kiểu timer function: bộ quét chạy mỗi 60 giây kiểm lease hết hạn của agent trong CT Work, và việc dọn đĩa VPS chạy hằng tuần bằng GitHub Actions cron. Chúng chạy trên hạ tầng sẵn có nên không phát sinh khoản nào thêm, và với việc cần PostgreSQL hay Redis thì nằm gần dữ liệu cũng là lợi thế. Lúc nào mới đáng chuyển? (1) Khi tải thật sự dồn cục: việc rộ lên rồi vắng, VPS 6 GB phải giữ chỗ cho đỉnh còn serverless trả theo việc. (2) Khi một việc nền hay làm sập container chính (như lần build hết RAM, exit 137): tách nó ra một nơi riêng sẽ không kéo web theo. (3) Khi dự án có khách hàng yêu cầu chạy trên Azure. Còn một người, tải đều, mọi thứ ở một máy thì VPS cộng script là đủ, và bớt hẳn một nguồn khó đoán là khởi động nguội cùng hoá đơn theo lượng dùng.</p>

<h3>Còn gì nữa: ba thứ bạn sẽ gặp khi đi làm</h3>
<ul>
<li><strong>Bí mật và danh tính.</strong> Function/container không nên cầm chuỗi kết nối có khoá: dùng managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>) và Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>). Cách khai báo kết nối kiểu danh tính cho từng trigger khác nhau theo loại, kiểm trang của trigger đó.</li>
<li><strong>Giám sát.</strong> Cả hai ghi log về Azure Monitor/Log Analytics (<a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">bài 7.1</a>); Container Apps environment mặc định gửi log về một workspace chung.</li>
<li><strong>Deploy.</strong> Functions dùng <code>func azure functionapp publish</code> hoặc pipeline; Container Apps tạo revision mới mỗi lần đổi ảnh. Pipeline và service connection không bí mật ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a>.</li>
</ul>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> một tin queue luôn gây lỗi? Sau 5 lần thử nó sang <code>…-poison</code>; các tin khác vẫn chạy. Lỗi nằm ở hàm hay dữ liệu: đọc tin trong poison queue rồi sửa mã hoặc bỏ tin.</li>
<li><strong>Nếu</strong> function app co ra 20 instance, timer chạy 20 lần? Không, chỉ một instance chạy mỗi lần hẹn.</li>
<li><strong>Nếu</strong> Container Apps để <code>min=0</code> mà không có request nào cả đêm? Replica về 0, không tính phí tài nguyên; yêu cầu đầu sáng chịu khởi động nguội.</li>
<li><strong>Nếu</strong> hàm HTTP chạy hơn 230 giây? Client nhận lỗi dù hàm có thể còn chạy; đưa việc vào queue.</li>
<li><strong>Nếu</strong> bạn cần slot như App Service trên Flex Consumption? Không có (trang ghi slot chưa hỗ trợ); dùng revision của Container Apps hoặc triển khai theo từng bước bằng pipeline.</li>
</ul>

<h3>Góc sự cố và góc kẻ xấu (tình huống giả định)</h3>
<p><strong>Hoá đơn do lặp lỗi.</strong> Giả sử khách hàng bật <code>runOnStartup</code>, hàm nhắc lịch gửi email, và function app đặt trần instance rất cao. Mỗi lần deploy hoặc co giãn, hàm chạy lại, email trùng gửi tới khách thật. Cùng lúc một bug làm cả lô tin queue lỗi: mỗi tin bị thử 5 lần, mỗi lần là một lần thực thi tính tiền. Cách phòng: trần <code>--maximum-instance-count</code>, ngân sách và cảnh báo (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>), hàm idempotent, cảnh báo poison queue.</p>
<p><strong>Góc kẻ xấu.</strong> Một endpoint HTTP <code>anonymous</code> mà mỗi lần gọi tốn tiền (gọi LLM, gửi email) là mục tiêu tự nhiên: kẻ xấu chỉ cần gọi dồn để đẩy hoá đơn lên. Cách làm này người ta quen gọi là "denial of wallet" (làm cạn ví thay vì làm sập máy). Phòng: khoá hàm hoặc danh tính Entra ID, giới hạn tần suất ở Front Door/WAF, trần instance, ngân sách có cảnh báo; chính cuongthai.com cũng có trần token theo người/ngày và trần tiền theo ngày cho lý do này.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mọi tài nguyên (function app, storage, environment, container app) nằm trong resource group có tag chủ sở hữu, môi trường, chi phí; subscription có ngân sách và cảnh báo.</li>
<li>Quyền gán cho nhóm, không gán từng người: intern thường được Reader hoặc Contributor trên một resource group, không đụng subscription.</li>
<li>Function/container dùng managed identity để đọc queue, Key Vault, ACR; không có chuỗi kết nối có khoá trong app settings.</li>
<li>Azure Policy chặn cấu hình sai (ví dụ yêu cầu tag, hạn chế vùng); pipeline YAML trong repo triển khai, environment production có duyệt.</li>
<li>Work item trên Boards gắn với commit/PR để truy vết thay đổi hàm; cảnh báo theo độ dài poison queue và số lỗi của hàm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) Trigger trong Azure Functions là gì? Kể ba loại.</strong> Mẫu: trigger là thứ khiến hàm chạy, mỗi hàm đúng một trigger; ba loại hay gặp là HTTP (có người gọi URL), timer (lịch NCRONTAB) và queue (có tin trong hàng đợi). Đào sâu: "Timer chạy trên nhiều instance thì sao?" — chỉ một instance chạy. Lỗi hay gặp: quên giờ mặc định là UTC, hoặc nghĩ timer tự thử lại.</p>
<p><strong>2. (intern/fresher) Khởi động nguội là gì, giảm thế nào?</strong> Mẫu: lần gọi đầu sau khi app về 0 phải chờ nền tảng cấp instance và nạp mã; giảm bằng always ready (Flex), prewarmed (Premium), min replicas (Container Apps) và làm nhẹ bước khởi tạo của mã. Đào sâu: "Vì sao không luôn đặt min=1?" — mỗi replica ấm tốn tiền. Lỗi hay gặp: nói "Azure có cold start, AWS thì không".</p>
<p><strong>3. (1–2 năm) LabFlow có API chính, hàm nhắc lịch và worker xử lý cảm biến. Chọn hosting cho từng cái.</strong> Mẫu: API chính ở App Service hoặc Container Apps min ≥ 1 để không chịu khởi động nguội; nhắc lịch ở Functions timer; worker ở Functions queue trigger hoặc Container Apps với luật queue. Đào sâu: "Khi nào chuyển worker từ Functions sang Container Apps?" — khi cần ảnh container với thư viện hệ thống riêng, hoặc thời gian chạy dài. Lỗi hay gặp: chọn một dịch vụ cho mọi thứ.</p>
<p><strong>4. (3+ năm) Queue trigger giao ít nhất một lần; bạn bảo vệ hệ thống thế nào khi một tin bị xử lý hai lần, và khi poison queue phình lên?</strong> Mẫu: hàm idempotent (khoá theo mã tin), giới hạn thử lại 5 lần rồi sang poison, cảnh báo độ dài poison, quy trình xử lý lại tin sau khi sửa lỗi, trần instance để lỗi không biến thành hoá đơn. Đào sâu: "Private endpoint cho Flex và cho Container Apps khác gì?" — đọc ngày 09/12/2026, hàng "Private endpoints (inbound)" của mục Networking features trên trang functions-scale ghi Flex Consumption có, Container Apps không có (cũng là cột "Private endpoint (vào)" trong bảng gói hosting ở trên). Hàng đó chỉ so tính năng của Functions: bản thân <em>môi trường</em> Container Apps loại workload profiles vẫn gắn được private endpoint cho traffic HTTP vào (<a href="https://learn.microsoft.com/en-us/azure/container-apps/how-to-use-private-endpoint" target="_blank" rel="noopener">trang riêng</a>), nên đừng nói "Container Apps không có private endpoint". Microsoft hay đổi, nên kiểm lại trang trước khi thiết kế. Lỗi hay gặp: coi at-least-once là exactly-once.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-4-4-functions/02-host-sim.mjs</code> ở máy bạn (cần thư mục làm việc dựng giống bài; xem bài 0.1). Đổi <code>schedule</code> trong <code>app/src/functions/labflow.js</code> thành 09:30 giờ Việt Nam rồi chạy lại.</li>
<li>Đưa vào mảng <code>queue</code> thêm một tin hỏng thứ hai (<code>{"deviceId":"x"}</code>) và xem nó có sang poison queue không.</li>
<li>Chạy <code>node chay/azd-4-4-functions/03-cold-start.mjs</code> hai lần; ghi số đo yêu cầu đầu và yêu cầu ấm của bạn.</li>
<li>Làm lab (<code>lab.sh</code>) trên tài khoản của bạn nếu đã có ngân sách và cảnh báo; <strong>luôn</strong> chạy <code>lab-don.sh</code> cuối buổi.</li>
</ol><p><strong>Đạt khi:</strong> (a) bạn đoán đúng giờ UTC của lịch 09:30 giờ Việt Nam là 02:30 và output của mô phỏng khớp; (b) tin hỏng mới xuất hiện trong dòng poison; (c) <code>az group exists</code> trả <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Trigger (cò kích hoạt)</span><span class="v">thứ làm một hàm chạy; mỗi hàm đúng một</span></div>
<div class="kv"><span class="k">Binding (ràng buộc dữ liệu)</span><span class="v">khai báo nối hàm với tài nguyên vào/ra; tuỳ chọn</span></div>
<div class="kv"><span class="k">NCRONTAB</span><span class="v">biểu thức lịch sáu trường có thêm giây; mặc định UTC</span></div>
<div class="kv"><span class="k">Poison queue (hàng đợi tin độc)</span><span class="v">nơi tin lỗi sau 5 lần thử, tên <code>&lt;queue&gt;-poison</code></span></div>
<div class="kv"><span class="k">Cold start (khởi động nguội)</span><span class="v">độ trễ lần gọi đầu sau khi về 0 instance</span></div>
<div class="kv"><span class="k">Always ready instances (instance luôn sẵn)</span><span class="v">instance Flex giữ ấm, trả thêm tiền</span></div>
<div class="kv"><span class="k">Replica / Revision (bản chạy / bản triển khai)</span><span class="v">một container đang chạy / một phiên bản bất biến của app</span></div>
<div class="kv"><span class="k">KEDA scale rule (luật co giãn)</span><span class="v">luật tăng giảm replica theo HTTP, TCP hoặc nguồn sự kiện</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Functions: ba trigger HTTP, timer, queue; mỗi hàm một trigger; timer giờ UTC và chỉ một instance chạy.</li>
<li>Queue giao ít nhất một lần, thử tối đa 5 lần rồi sang <code>…-poison</code>; hàm phải idempotent và có người canh poison queue.</li>
<li>Gói mới nên dùng là Flex Consumption: về 0 được, có always ready, có trần instance, nhưng không có slot.</li>
<li>Khởi động nguội là giá của việc về 0; giảm bằng instance ấm (trả tiền) hoặc làm nhẹ khởi tạo.</li>
<li>Container Apps chạy container không cần cụm, co giãn theo luật KEDA, về 0 được, không mở Kubernetes API.</li>
<li>Với một VPS tải đều, script và Compose vẫn đủ; serverless đáng khi tải dồn cục hoặc khách hàng chạy trên Azure.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-functions/functions-scale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Functions hosting options</span><span class="lc-sub">Bảng gói hosting: timeout, khởi động nguội, virtual network, cách tính tiền.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-timer" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">Timer trigger cho Azure Functions</span><span class="lc-sub">NCRONTAB, múi giờ, runOnStartup và chuyện một instance chạy.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-storage-queue-trigger" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Queue Storage trigger</span><span class="lc-sub">Thử lại, poison queue, poll và kích thước lô.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-apps/scale-app" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Scale trong Azure Container Apps</span><span class="lc-sub">Luật HTTP/TCP/custom, min/max replicas và cooldown.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-apps/compare-options" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">So sánh các lựa chọn container trên Azure</span><span class="lc-sub">Container Apps, App Service, ACI, AKS và Functions đặt cạnh nhau.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Dịch vụ AWS ↔ Azure (chính thức)</span><span class="lc-sub">Bảng đối chiếu chỉ mục của Microsoft cho người đã biết AWS.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — Azure Container Instances: one container, no cluster, billed per second|||4.5 — Azure Container Instances: một container, không cụm, tính tiền theo giây",
      slug: "azd-4-5-aci",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy một container trên Azure không cần cụm: container group, restart policy cho việc chạy một lần, tính tiền theo giây, và khi nào ACI, Container Apps hay AKS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Containers without a cluster (ACI)</span>
<h2>Azure Container Instances: run ONE container with no cluster, no machine to watch, and pay only for each second it lives</h2>
<p class="lead">This lesson answers one question: when you only need to run a single container (a short job, an experiment, an internal tool), is there a way on Azure with the least ceremony? Yes: <strong>Azure Container Instances</strong> (<strong>ACI</strong> for short: containers run on demand). You will understand the <strong>container group</strong>, pick a <strong>restart policy</strong> for run-once work, see per-second billing through your own arithmetic, and tell apart when to use ACI, Container Apps or AKS. By the end you can create and delete a container group with one cleanup command.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-4-5-aci/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-4-5-aci/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-2-ecs-khai-niem">Cloud AWS 7.2 — ECS concepts</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-3-fargate">7.3 — Running an API on Fargate</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">7.4 — Choosing EC2 vs ECS vs EKS vs App Runner</a>: you already know what "run containers without managing machines" means, and you have weighed AWS's ways of running containers. This lesson does not re-teach that; it only shows that Azure has a service <em>lighter</em> than Fargate in ceremony (no cluster, no task definition), how it is named and limited, and why for the same reason it is <em>not</em> suited to long-running APIs.</p></div>
<p>The previous lesson, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4</a>, taught Container Apps and Container Apps jobs; this one sits next to it without repeating it. Web app background is in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a>, virtual machines in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1</a>.</p>

<h3>First week of the internship: "run this sensor-aggregation job once for me, but don't build anything big" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a customer on Azure. Your mentor gives you Contributor on <em>one</em> resource group and asks: "There is a Node script that aggregates sensor readings, already packed into a container image. I need to run it <em>once</em> on the customer's new data to see the result. Don't build AKS, don't build a web app, delete it when done." You need no cluster, no load balancer, no scaling. You need: a place to run an image, read its log, then vanish. That is exactly what ACI is for. Your job is to know three things: choose the right restart policy, work out how many seconds it costs, and remember to delete it.</p>

<h3>AWS ↔ Azure map for containers</h3>
<p>The official page <em>AWS to Azure services comparison – compute</em> lists AWS Fargate as corresponding to "Azure Container Instances, Azure Container Apps". The other rows below are this lesson's <strong>teaching mapping</strong> (matched by role), not a copy of an official table.</p>
<table><thead><tr><th>Job to do</th><th>AWS (already learned)</th><th>Azure (this lesson)</th><th>What differs</th></tr></thead><tbody>
<tr><td>Run a container with no machine to manage</td><td>ECS Fargate</td><td>ACI</td><td>ACI has no "cluster" object to build first</td></tr>
<tr><td>Describe "what to run, how much CPU"</td><td>Task definition</td><td>Container group (declared by command, YAML, ARM or Bicep)</td><td>The declaration and the running instance are the same resource</td></tr>
<tr><td>Run a task once and stop</td><td>RunTask</td><td>Container group with restart policy <code>Never</code>/<code>OnFailure</code></td><td>No "service that keeps N tasks alive"</td></tr>
<tr><td>Image registry</td><td>ECR</td><td>ACR (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1</a>)</td><td>Pulling by managed identity: it must be <em>user-assigned</em></td></tr>
<tr><td>Permissions for the workload</td><td>Task role</td><td>Managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>)</td><td>Enabling/changing identity restarts the group</td></tr>
<tr><td>Private network</td><td>awsvpc + security group</td><td>Subnet "delegated" to ACI (<a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>)</td><td>That subnet holds only container groups</td></tr>
</tbody></table>

<h3>Analogy: a meeting room rented by the hour</h3>
<p>Think of three ways to have a place to meet. <strong>ACI</strong> is a meeting room rented by the hour: you walk in, finish the meeting, hand back the room, and pay only for the time you sat there. Nobody asks you about air conditioning or security. <strong>Container Apps</strong> is a serviced office with a receptionist: someone greets visitors (ingress) and adds chairs when it gets crowded (scaling). <strong>AKS</strong> is renting the whole building: the most freedom, but you need an operations team. A meeting room by the hour is fine for a 90-second meeting; using it as the company headquarters is the wrong place.</p>

<h3>Container group: the real unit of ACI</h3>
<p>In ACI you do not create a lone "container"; you create a <strong>container group</strong>. The official page describes it as a collection of containers scheduled on the <em>same host machine</em>, sharing lifecycle, resources, network and volumes. Containers in the group reach each other through <code>localhost</code>. It resembles a "pod" in Kubernetes (you will meet it in the <a href="/courses/kubernetes">kubernetes</a> course): <em>a pod is a group of containers running on one machine and sharing a network</em>. The Container Apps comparison page also calls ACI "a single pod of Hyper-V isolated containers on demand"; Hyper-V is Microsoft's virtualization technology, with stronger isolation than ordinary containers, so you only need to know your group does not share a kernel with other customers.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Container group</span><span class="lz-v">an Azure resource in a resource group; has a name, region, restart policy, IP address</span></div>
<div class="lz-layer"><span class="lz-k">Web container + helper container (sidecar)</span><span class="lz-v">share the group's CPU/memory; talk over localhost</span></div>
<div class="lz-layer"><span class="lz-k">Shared volumes</span><span class="lz-v">Azure Files, emptyDir, secret, git repo (multiple containers and volumes are Linux-only)</span></div>
<div class="lz-layer"><span class="lz-k">Network</span><span class="lz-v">public IP + DNS label, or a private IP in a delegated subnet</span></div>
</div>
<p>A few figures from the official limits page (read 09/12/2026; re-check because they change): at most 60 containers per group, 20 volumes per group, 5 ports per IP; images no larger than 15 GB; x64 images only (no ARM64). The container-groups page also advises giving a group at least 1 CPU and 1 GB of memory.</p>

<h3>Life of a short job, and the restart policy</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pull the image</span><span class="lz-d">Billing starts when the first container's image pull starts.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run</span><span class="lz-d">State Running; read the log with <code>az container logs</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The process exits</span><span class="lz-d">Exit code 0 means done; non-zero means error.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The policy decides</span><span class="lz-d">Run again, or move to Terminated.</span></div>
</div>
<p>The restart policy has three values exactly as on the official page: <code>Always</code> (the default; always restart), <code>Never</code> (do not restart when the process exits successfully, code 0), <code>OnFailure</code> (restart only when it exits with a non-zero code). When ACI stops a container whose policy is <code>Never</code> or <code>OnFailure</code>, its state is <strong>Terminated</strong>. Two things to remember: (1) <code>Never</code> only guarantees "no restart on exit code 0"; for non-zero codes the page says the platform <em>may still</em> restart it. (2) As in Docker, exit code 137 usually means killed for running out of memory (the troubleshooting page lists 137 as SIGKILL; see <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to change the restart policy for run-once work.</strong> The default is <code>Always</code>. A job that finishes and exits is started again by ACI, exits again, starts again: a restart loop (the troubleshooting docs call it a container that "continually exits and restarts"), and you pay for every round. For a job use <code>OnFailure</code> (retry on error) or <code>Never</code> (run exactly once); for a service that runs forever keep <code>Always</code> and make sure the process does not exit by itself.</p></div>

<h3>Per-second billing: work it out, don't copy prices</h3>
<p>The pricing and FAQ pages say: ACI bills by the second, by the group's vCPU and memory (plus a Windows surcharge). The clock runs from when the first container's image pull begins until the group is <em>stopped</em>; once the whole group is stopped, metering stops. By the Azure CLI help, <code>az container stop</code> means "compute resources will be deallocated and billing will stop". <strong>This lesson does not copy unit prices</strong> because prices change; read the official pricing page and multiply. Two units to define right now: <strong>1 vCPU running for 1 second = 1 vCPU-second</strong>; <strong>1 GiB of memory held for 1 second = 1 GiB-second</strong>. Example: a 1.5 vCPU group running 90 seconds = 1.5 × 90 = <strong>135 vCPU-seconds</strong>; if it holds 2 GiB that is 2 × 90 = 180 GiB-seconds. In "Run it 4" below, a simulation computes exactly these two numbers, which matter more than the price.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "stop" is not "delete", and an Always group never stops by itself.</strong> A group running with <code>Always</code> runs day after day and bills day after day. Stopping only ends vCPU/memory billing; attached resources (Azure Files, Log Analytics…) are billed separately, so to be clean use <code>az container delete</code> or delete the resource group. In this lesson's lab one <code>az group delete</code> cleans everything (recall <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a> on budgets and alerts).</p></div>

<h3>Run it step by step 1 — let the Azure CLI describe its own options</h3>
<p>Every <code>az</code> command below is real; because the authoring machine is not signed in to Azure, only <code>--help</code> runs (it does not touch an account). You can retype it on your machine; results may differ slightly with your Azure CLI version. Point <code>AZURE_CONFIG_DIR</code> at an empty folder if you do not want to touch an existing sign-in.</p>
<pre><code class="language-bash">node chay/azd-4-5-aci/01-az-help.mjs</code></pre>
<div class="out">== az container create
--restart-policy : Restart policy for all containers within the container group. Allowed values: Always, Never, OnFailure.
--cpu : The required number of CPU cores of the containers, accurate to one decimal place.
--memory : The required memory of the containers in GB, accurate to one decimal place.
--dns-name-label : The dns name label for container group with public IP.
--ports : A list of ports to open. Space-separated list of ports. Default: [80].
--acr-identity : The identity with access to the container registry.
--assign-identity : Space-separated list of assigned identities. Assigned identities are either user assigned identities (resource IDs) and / or the system assigned identity ('[system]'). Se
--secure-environment-variables : A list of secure environment variable for the container. Space-separated values in 'key=value' format.
--command-line : The command line to run when the container is started, e.g. '/bin/bash -c myscript.sh'.
== az container stop
Stops all containers in a container group. Compute resources will be deallocated and billing will stop.
== az container restart
Restarts all containers in a container group in place. If container image has updates, new image will be downloaded.</div>
<p>Measured on the authoring machine (macOS arm64, Azure CLI 2.93.0); yours will differ a little. Three important things are visible: <code>--restart-policy</code> takes <code>Always, Never, OnFailure</code>; <code>--secure-environment-variables</code> exists separately (do not put passwords in <code>--environment-variables</code>); <code>--acr-identity</code> goes with <code>--assign-identity</code> to pull images without a password.</p>

<h3>Run it step by step 2 — a real short job, and its exit code</h3>
<p>This is the job LabFlow uses throughout: aggregate sensor readings per lab room, then exit. The code really ran on the authoring machine with Node; the Dockerfile is only printed because the authoring machine does not use Docker.</p>
<pre><code class="language-javascript">// A short LabFlow task: average the raw sensor readings per lab room, then EXIT.
// Exit 0 = done; exit 1 = bad data found (this is what ACI looks at to decide whether to rerun).
const mode = process.env.JOB_MODE ?? 'ok';
const raw = [
  { room: 'lab-A', temp: 24.5 }, { room: 'lab-A', temp: 25.5 },
  { room: 'lab-B', temp: 27.0 }, { room: 'lab-B', temp: mode === 'bad' ? Number.NaN : 29.0 },
];
const sum = new Map();
for (const r of raw) {
  if (!Number.isFinite(r.temp)) { console.error(&#96;LOI: số đo hỏng ở &#36;{r.room}&#96;); process.exit(1); }
  const s = sum.get(r.room) ?? { n: 0, t: 0 };
  s.n += 1; s.t += r.temp; sum.set(r.room, s);
}
for (const [room, s] of sum) console.log(&#96;&#36;{room}: &#36;{s.n} số đo, trung bình &#36;{(s.t / s.n).toFixed(1)}&#96;);
console.log('xong, thoát 0');</code></pre>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY job.mjs .
USER node
CMD ["node", "job.mjs"]</code></pre>
<pre><code class="language-bash">node chay/azd-4-5-aci/02-job-chay.mjs</code></pre>
<div class="out">--- JOB_MODE=ok ---
lab-A: 2 số đo, trung bình 25.0
lab-B: 2 số đo, trung bình 28.0
xong, thoát 0
mã thoát = 0
--- JOB_MODE=bad ---
LOI: số đo hỏng ở lab-B
mã thoát = 1</div>
<p>This is what ACI looks at: the <strong>exit code</strong>. The first run exits 0 (done); in the second the data is bad, so the program deliberately exits 1 so the platform knows "not done". A job that silently swallows the error and exits 0 will never be retried. (This is the container's code; it is identical once packed into the image. Packing the image and pushing it to ACR is in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a>.)</p>

<h3>Run it step by step 3 — simulate three policies on two real exit codes</h3>
<p>The program below is a <strong>simulation</strong>: it runs the real job to get the exit code, then applies the restart-policy rules from the official page. It ignores the wait between restarts and the fact that the platform sometimes restarts even with <code>Never</code>.</p>
<pre><code class="language-bash">node chay/azd-4-5-aci/03-restart-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải ACI thật) — quy tắc theo trang container-instances-restart-policy
Always    | job ok  -&gt; thoát 0 | còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)
Always    | job bad -&gt; thoát 1 | còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)
OnFailure | job ok  -&gt; thoát 0 | Terminated, không chạy lại
OnFailure | job bad -&gt; thoát 1 | còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)
Never     | job ok  -&gt; thoát 0 | Terminated, không chạy lại
Never     | job bad -&gt; thoát 1 | Terminated, không chạy lại</div>
<p>The first and fourth rows are the ones to look at: with <code>Always</code>, even a successful job is repeated; with <code>OnFailure</code>, only a failed job is retried. That is why the aggregation job should use <code>OnFailure</code>.</p>
<div class="callout warn"><p>Do not misread the output lines that say "still restarts, simulated 4 times, then stopped for brevity": in reality ACI restarts forever and does not stop at 4. The 4 is only the simulation program's cap so that it does not loop endlessly.</p></div>

<h3>Run it step by step 4 — a two-container group in YAML, and the vCPU-second arithmetic</h3>
<p>When you need several containers in one group (Linux only) or several volumes, you declare them in YAML and run <code>az container create --resource-group … --file …</code>. The sample follows the multi-container YAML page (<code>apiVersion: 2019-12-01</code>; the schema reference page lists newer versions too, check when using it for real). The <code>aci-tutorial-sidecar</code> image is the one from the documentation's own example; if it cannot be pulled, drop the second container.</p>
<pre><code class="language-yaml">apiVersion: 2019-12-01
location: southeastasia
name: labflow-pair
type: Microsoft.ContainerInstance/containerGroups
properties:
  osType: Linux
  restartPolicy: Always
  containers:
    - name: web
      properties:
        image: mcr.microsoft.com/azuredocs/aci-helloworld:latest
        resources:
          requests:
            cpu: 1.0
            memoryInGb: 1.5
        ports:
          - port: 80
        environmentVariables:
          - name: LAB_ENV
            value: demo
          - name: SENSOR_API_KEY
            secureValue: gia-tri-demo-khong-that
    - name: sidecar
      properties:
        image: mcr.microsoft.com/azuredocs/aci-tutorial-sidecar
        resources:
          requests:
            cpu: 0.5
            memoryInGb: 0.5
  ipAddress:
    type: Public
    ports:
      - protocol: tcp
        port: 80</code></pre>
<p>Note <code>secureValue</code> instead of <code>value</code> for sensitive values: the docs say variables with secure values are "not visible in your container's properties". The checker below is a <strong>simulation</strong>: it reads exactly the YAML above with js-yaml and applies a few rules from the docs (60 containers, restartPolicy values, only Linux for multiple containers, total ≥ 1 CPU and 1 GB, secret-sounding variable names must use <code>secureValue</code>). It is <em>not</em> a substitute for real ARM and knows nothing about regional quotas or prices.</p>
<pre><code class="language-bash">node chay/azd-4-5-aci/04-kiem-nhom.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải ACI thật) — quy tắc theo trang tài liệu container groups / restart policy / quota
khoá cấp cao: apiVersion, location, name, type, properties
container: 2 | tổng CPU 1.5 | tổng bộ nhớ 2 GiB | restartPolicy Always
không thấy vi phạm quy tắc đã mô phỏng
một lần chạy 90 s: 135 vCPU-giây, 180 GiB-giây (nhân với đơn giá trên trang giá để ra tiền)
chạy liên tục 30 ngày: 3888000 vCPU-giây, 5184000 GiB-giây
tỉ lệ 30 ngày / một lần chạy: 28800 lần</div>
<p>The last number is a plain division: a 90-second job (this lesson's assumption) versus a group running 30 days non-stop differ by 28,800 times in vCPU-seconds. You multiply each figure by the unit price on the official pricing page; you do not need the price to see why "always on" and "per job" are two different billing worlds.</p>

<h3>Network, secrets and identity: three places ACI differs from Compose on a VPS</h3>
<ul>
<li><strong>Public address.</strong> The <code>--dns-name-label</code> option gives a name like <code>label.region.azurecontainer.io</code>; the label must be unique in the region (5–63 characters per the troubleshooting page). The overview warns: when the group restarts, its IP <em>may change</em>. Do not point company DNS at that IP.</li>
<li><strong>Private network.</strong> Deploy into a subnet <em>delegated</em> to ACI (that is, reserved for ACI alone) (recall <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>); the page recommends a subnet of /24 or larger, and that subnet holds only container groups. To reach the internet from a group in a private network you must go through a NAT gateway (a gateway that lets containers in a private network reach the internet without their own public IP).</li>
<li><strong>Secrets.</strong> Use <code>secureValue</code> / <code>--secure-environment-variables</code>, or read from Key Vault with a managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>). Pulling an image from ACR by managed identity must use a <em>user-assigned</em> identity (the page says system-assigned is not supported for image pull), with the <code>AcrPull</code> role.</li>
<li><strong>Data.</strong> A container's disk is temporary. Azure Files (Linux only, running as root, mounted over CIFS, a network file-sharing protocol) keeps data after the group is gone; <code>emptyDir</code> (up to 50 GB) survives a container crash but is lost when you stop the group.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — updating a running group is not a "rolling update".</strong> Redeploying with a changed property restarts every container in the group in place, and many properties (OS type, CPU/memory, restart policy, zone) cannot be changed: you must delete and recreate. Enabling a managed identity also restarts the group. ACI has no slots or revisions like App Service/Container Apps; do not use it for APIs that need zero-downtime deploys.</p></div>

<h3>What ACI does not do (and why it is simple)</h3>
<p>The Container Apps comparison page says plainly that concepts like scale, load balancing and certificates "aren't provided" with ACI containers; the FAQ also says "scaling isn't available". That means no replica count, no scaling rules, no automatic HTTPS, no "deploy a new version and shift traffic". Also no ARM64, and a list of reserved ports (22, 3389…). If you want those things: go to Container Apps (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4</a>) or AKS (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2</a>). One detail you meet with AKS: <em>virtual nodes</em> let Kubernetes push pods out to run on ACI to "burst" extra capacity; the official page currently describes the newer version as <em>Virtual Nodes v2 (preview)</em> and Linux-only, so if a customer mentions it, check the release page at that time.</p>

<h3>Which one: ACI, Container Apps, AKS, App Service or a VM</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A short job, a quick trial, an internal tool → ACI</div><div class="lz-nsub">No ingress, scaling or revisions needed. Delete when done. Pay per second.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A container that runs forever, with HTTPS, scaling, new versions → Container Apps</div><div class="lz-nsub">Still no cluster; has revisions, scaling rules, scheduled jobs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Many services, need the Kubernetes API, a team that can operate it → AKS</div><div class="lz-nsub">The most freedom, the most responsibility (lesson 5.2 and the kubernetes course).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Just an ordinary web app → App Service</div><div class="lz-nsub">Slots, log stream, ready-made configuration (lesson 4.3).</div></div></div>
</div>
<table><thead><tr><th>Criterion</th><th>ACI</th><th>Container Apps</th><th>AKS</th></tr></thead><tbody>
<tr><td>One-off job / experiment</td><td>Very good fit</td><td>Fits (jobs)</td><td>Too much ceremony</td></tr>
<tr><td>Long-running API with many users</td><td>Poor fit (no scaling, IP can change)</td><td>Fits</td><td>Fits</td></tr>
<tr><td>Need new versions without interruption</td><td>None</td><td>Revisions</td><td>Rolling update</td></tr>
<tr><td>Need the Kubernetes API</td><td>No</td><td>Not exposed</td><td>Yes</td></tr>
<tr><td>Operations effort</td><td>Very little</td><td>Little</td><td>A lot</td></tr>
</tbody></table>

<h3>Comparing with ECS Fargate running a task, in detail</h3>
<p>You have run Fargate behind an ALB in the AWS course. If you only need to "run a task once", ECS <code>RunTask</code> needs a task definition (a separate step, registered beforehand), a cluster to run in (you can use the auto-created <code>default</code> cluster) and, on Fargate, awsvpc network settings (subnets and security groups). ACI folds all of it into one command that creates a container group: no separate task definition to register, no cluster to pick. In return, Fargate has an ecosystem (a service that keeps N tasks alive, ALB integration) that ACI lacks; if you need those on Azure you look to Container Apps. The value of this comparison is not "which is better" but: <em>every ceremony removed is a capability removed with it</em>.</p>

<h3>Debugging a container group (what an intern hits on day one)</h3>
<p>If the group is created but you see no result, go in this order. These are the usual Azure CLI commands; the lesson did not run them (the authoring machine is not signed in to Azure).</p>
<table><thead><tr><th>What to look at</th><th>Command</th><th>Use when</th></tr></thead><tbody>
<tr><td>Container events</td><td><code>az container show -g RG -n NAME --query "containers[0].instanceView.events"</code></td><td>First step: shows image pull, create, start, failure, exit code</td></tr>
<tr><td>Live log</td><td><code>az container logs -g RG -n NAME --follow</code></td><td>Follow the log live, like <code>docker logs -f</code></td></tr>
<tr><td>Attach to output</td><td><code>az container attach -g RG -n NAME</code></td><td>See both events and the container's standard output</td></tr>
<tr><td>Get inside</td><td><code>az container exec -g RG -n NAME --exec-command /bin/sh</code></td><td>Needs a container that still has a running process (the troubleshooting page says exec does not work when no process keeps the container alive)</td></tr>
</tbody></table>
<p>The two most common failures:</p>
<ul>
<li><strong>Image pull error.</strong> In <code>events</code> you see <code>Failed to pull image …</code> then <code>Back-off pulling image</code>. The troubleshooting page says: check the image exists in the registry and the image name (and tag) is typed correctly, then delete the group and redeploy. If the image is in ACR and you use a managed identity, check the identity has the <code>AcrPull</code> role on the registry (the managed-identity page names this role).</li>
<li><strong>Container exits at once with code 137.</strong> The troubleshooting page lists 137 as SIGKILL, typically because the container exceeded its memory limit. Fix: raise <code>--memory</code> and recreate (memory cannot be changed on a running group); see also <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>.</li>
</ul>

<h3>Lab on your own account (small cost, clean up at once)</h3>
<p>You need the lab set up in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (account, budget, alert, <code>az login</code>). Every command below touches real Azure, so the lesson does not run them.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB (type 2: runs on YOUR Azure account; may cost a little - did you set the budget in lesson 1.4?)
set -euo pipefail
RG="rg-labflow-aci-lab"
LOC="&#36;{LOC:-southeastasia}"            # change it if ACI is not available in this region for your subscription
LABEL="aci-labflow-&#36;{RANDOM}"          # the dns-name-label must be unique within the region

az group create --name "$RG" --location "$LOC" --tags owner=intern env=lab cost=aci-lab

# 1) One web container with a public address (ACI fits a quick trial)
az container create --resource-group "$RG" --name hello &#92;
  --image mcr.microsoft.com/azuredocs/aci-helloworld &#92;
  --dns-name-label "$LABEL" --ports 80 --os-type Linux --cpu 1 --memory 1.5
az container show --resource-group "$RG" --name hello &#92;
  --query "{fqdn:ipAddress.fqdn,state:instanceView.state}" --output table

# 2) A run-once task: restart-policy OnFailure, then read the log
az container create --resource-group "$RG" --name dem-chu &#92;
  --image mcr.microsoft.com/azuredocs/aci-wordcount:latest &#92;
  --os-type Linux --cpu 1 --memory 1.5 &#92;
  --environment-variables NumWords=3 MinLength=5 --restart-policy OnFailure
az container show --resource-group "$RG" --name dem-chu &#92;
  --query "containers[0].instanceView.currentState.state" --output tsv
az container logs --resource-group "$RG" --name dem-chu

# 3) Stop it, check the state (billing for compute stops when the group is stopped)
az container stop --resource-group "$RG" --name hello
az container show --resource-group "$RG" --name hello --query "instanceView.state" --output tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to Azure) — on your machine you should see:</strong> after command 1, <code>az container show</code> prints an FQDN like <code>aci-labflow-xxxx.southeastasia.azurecontainer.io</code> and state <code>Running</code>; opening the FQDN in a browser shows the hello-world image's welcome page. After command 2, the state of <code>dem-chu</code> becomes <code>Terminated</code> (you may need to wait tens of seconds and rerun the show command) and <code>az container logs</code> prints a list of words and counts (per the docs example, the three most common words). After <code>az container stop</code>, the state of <code>hello</code> is no longer <code>Running</code>. <strong>Done when:</strong> you see all three and understand why <code>dem-chu</code> is not restarted forever.</p></div>
<p>Clean up as soon as you finish:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cleanup: one command deletes the whole lab resource group (every container group inside).
set -euo pipefail
az group delete --name "rg-labflow-aci-lab" --yes --no-wait
az group exists --name "rg-labflow-aci-lab"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> the delete command returns at once (<code>--no-wait</code>); <code>az group exists</code> prints <code>true</code> briefly, then <code>false</code> once deletion finishes. <strong>Done when:</strong> <code>az group exists --name rg-labflow-aci-lab</code> prints <code>false</code>.</p></div>

<h3>What about cuongthai.com (one VPS + Compose + a script)?</h3>
<p>Today cuongthai.com builds images on a home machine, pushes to a registry, and the VPS pulls and swaps containers with <code>deploy-nha.sh</code>. For one 6 GB VPS with a steady small load you do not need ACI for the site; what is done by hand there (a disk-cleanup job on a weekly GitHub Actions cron) is the kind of work ACI or Container Apps jobs could take if you wanted it to run in the cloud without keeping a machine. ACI is worth it only when you need <em>one isolated run</em>, for example trying a heavy tool or a trial migration without touching the VPS that serves users.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if your job runs longer than planned?</strong> The pages I read state no time limit like a serverless function's (re-check the overview when using it for real); assume it runs until the process exits and you pay until then: set your own time limit in code (for example the <code>setTimeout</code> + <code>process.exit</code> snippet below) or set a reminder to clean up.</li>
<li><strong>What if you need the job every night?</strong> The pages I read mention no built-in schedule for ACI; use Container Apps jobs (4.4), or a scheduled pipeline that calls <code>az container create</code> (concrete example below).</li>
<li><strong>What if the image is in a private registry?</strong> Provide registry credentials or (better) <code>--acr-identity</code> with a user-assigned identity. The managed-identity pull page (<code>using-azure-container-registry-mi</code>, read 09/12/2026) lists "a premium SKU Azure container registry" among that guide's own prerequisites, and separately covers registries restricted by a private endpoint for groups in a VNet. The page does not say whether Basic/Standard can use this method, so this lesson does not claim either way: before choosing, test with a real registry or re-read that page.</li>
<li><strong>What if the logs vanish?</strong> The limits page says logs have a limited size and <code>az container logs</code> only reads while the group exists; to keep them longer send them to Log Analytics (the <code>--log-analytics-workspace</code> option, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">lesson 7.1</a>).</li>
</ul>
<p>A concrete example of the two points above: a pipeline with a <code>schedule</code> creates the group with <code>--restart-policy Never</code> and then deletes it; the job code exits by itself on timeout.</p>
<pre><code class="language-yaml"># azure-pipelines.yml (illustration, NOT run in the lesson)
schedules:
- cron: "0 18 * * *"          # 18:00 UTC every night
  displayName: job-dem
  branches:
    include: [ main ]
  always: true                # run even with no new commit
steps:
- task: AzureCLI@2
  inputs:
    azureSubscription: sc-labflow   # service connection
    scriptType: bash
    scriptLocation: inlineScript
    inlineScript: |
      az container create -g rg-labflow-aci-lab -n job-dem &#92;
        --image acrlabflow.azurecr.io/job:1 --restart-policy Never --os-type Linux --cpu 1 --memory 1.5 &#92;
        --assign-identity "$UAMI_ID" --acr-identity "$UAMI_ID"
      # ... wait for state Terminated, read az container logs ...
      az container delete -g rg-labflow-aci-lab -n job-dem --yes</code></pre>
<pre><code class="language-javascript">// in the job code: exit on timeout so the group does not run (and bill) forever
const GIOI_HAN_MS = 10 * 60 * 1000;
setTimeout(() => { console.error('over 10 minutes, exiting'); process.exit(2); }, GIOI_HAN_MS).unref();</code></pre>

<h3>Incident corner and attacker corner</h3>
<p><strong>The bill from forgetting (hypothetical).</strong> Suppose you try a container with <code>Always</code> on a Friday and go on holiday. Nothing stops by itself, so the group runs all weekend. Prevention: set a budget and alert as in lesson 1.4, tag with <code>owner</code>/<code>env</code> so others know whose it is, and keep a dedicated resource group for labs so one command deletes it.</p>
<p><strong>Attacker corner.</strong> A container with a public IP and open ports is a routine scan target; environment variables holding secrets are a prized target. A real incident on the same theme: in 2021 Codecov announced that its Bash Uploader script had been modified to send CI environment variables out, so customers had to rotate every CI secret (the official notice is linked below). The lesson applied to ACI: keep as few secrets in environment variables as possible, use <code>secureValue</code> or a managed identity, and never download unknown scripts into CI or a container.</p>

<h3>How it works at a company</h3>
<ul>
<li>Container groups live in a resource group with tags for owner, environment and cost; the subscription has a budget and alerts.</li>
<li>Permissions are granted to groups, not individuals: an intern usually has Reader/Contributor on one resource group, and is <em>not</em> allowed to create ACI elsewhere.</li>
<li>Images are pulled from ACR with a user-assigned managed identity; no registry password in the YAML.</li>
<li>Azure Policy blocks misconfiguration (required tags, allowed regions); a pipeline YAML in the repo creates the container group via <code>az container create</code> or Bicep, and the production environment needs approval.</li>
<li>Work items on Boards are linked to commits/PRs for traceability: who ran which job, why, on which data.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (intern/fresher) What is ACI, and how does it differ from App Service?</strong> Sample: ACI runs a container group directly, with no machine or cluster, billed per second; App Service is a platform for web apps with slots, log stream and configuration. Follow-up: "Why not run the main API on ACI?" — no scaling, no zero-downtime new versions, the IP may change on restart. Common mistake: calling ACI "a small VM".</p>
<p><strong>2. (intern/fresher) Which restart policy for a run-once job?</strong> Sample: <code>OnFailure</code> or <code>Never</code>; <code>Always</code> is the default and restarts even after success. Follow-up: "Does <code>Never</code> guarantee it never restarts?" — only when it exits with code 0; with a non-zero code the platform may still restart it. Common mistake: not knowing the default is Always.</p>
<p><strong>3. (1–2 years) Choose between ACI, Container Apps and AKS for: a one-off migration job, the LabFlow API, a multi-team platform.</strong> Sample: trial migration → ACI (or a Container Apps job if you need a schedule); API → Container Apps (or App Service); a multi-team platform needing the Kubernetes API → AKS. Follow-up: "When are Container Apps jobs better than ACI for a job?" — when you need a schedule, configured retries, or the same environment as the app. Common mistake: choosing AKS for everything.</p>
<p><strong>4. (3+ years) How do you run a job on ACI with no long-lived secret in the pipeline?</strong> Sample: the pipeline uses a service connection with workload identity federation to run <code>az container create</code>; the image is pulled with a user-assigned managed identity holding <code>AcrPull</code>; the job's secrets come from Key Vault via the identity, not the YAML; logs go to Log Analytics; a dedicated resource group and a cleanup rule. Follow-up: "Why not system-assigned for image pull?" — the docs say ACI does not support that for image pull. Common mistake: embedding the registry password in the YAML.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-4-5-aci/02-job-chay.mjs</code> and <code>03-restart-sim.mjs</code> on your machine (you need a working folder set up like the lesson; see lesson 0.1). Change <code>JOB_MODE</code> or add a third room to the <code>raw</code> array in <code>app/job.mjs</code> and rerun.</li>
<li>Change <code>restartPolicy</code> in <code>04-nhom.yaml</code> to <code>Sometimes</code> and run <code>04-kiem-nhom.mjs</code>; change the <code>secureValue</code> of <code>SENSOR_API_KEY</code> to <code>value</code> and see what the checker reports.</li>
<li>Work it out by hand: a 3-minute job with 2 vCPU and 4 GiB is how many vCPU-seconds and GiB-seconds; read the pricing page and convert to money.</li>
<li>Do the lab (<code>lab.sh</code>) if you already have a budget and alert; <strong>always</strong> run <code>lab-don.sh</code> at the end of the session.</li>
</ol><p><strong>Done when:</strong> (a) the checker reports an error in exactly the two cases of step 2; (b) you answer 3 minutes × 2 vCPU = 360 vCPU-seconds and 3 minutes × 4 GiB = 720 GiB-seconds; (c) <code>az group exists</code> prints <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ACI (Azure Container Instances)</span><span class="v">a service that runs containers on demand, no cluster, billed per second</span></div>
<div class="kv"><span class="k">Container group</span><span class="v">one or more containers on the same host sharing lifecycle, network and volumes</span></div>
<div class="kv"><span class="k">Restart policy</span><span class="v">Always, Never or OnFailure; decides whether to rerun when the process exits</span></div>
<div class="kv"><span class="k">Terminated</span><span class="v">the state of a Never/OnFailure container after it finishes</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">the number a process returns: 0 is success, non-zero is an error</span></div>
<div class="kv"><span class="k">secureValue</span><span class="v">an environment variable not shown in the container's properties</span></div>
<div class="kv"><span class="k">Delegated subnet</span><span class="v">a subnet reserved for ACI, holding only container groups</span></div>
<div class="kv"><span class="k">Sidecar</span><span class="v">a helper container in the same group supporting the main one</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>ACI runs a container group with no cluster or machine to manage, billed per second from image pull until the group stops.</li>
<li>The default restart policy is Always: for run-once work change it to OnFailure or Never, and make the program exit with the right code.</li>
<li>ACI has no scaling, no zero-downtime new versions, and the IP may change: do not use it for long-running APIs.</li>
<li>Use secureValue or Key Vault for secrets; pull ACR images with a user-assigned managed identity holding AcrPull.</li>
<li>Choose: short job → ACI; always-on container with scaling → Container Apps; need Kubernetes → AKS.</li>
<li>Always use a dedicated resource group for labs and clean up with one command; read prices on the official pricing page, never guess.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-instances/container-instances-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Container Instances — overview</span><span class="lc-sub">Features, limits, networking, managed identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-instances/container-instances-restart-policy" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Restart policy for run-once tasks</span><span class="lc-sub">Always, Never, OnFailure and the Terminated state.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-apps/compare-options" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Comparing container options</span><span class="lc-sub">ACI, Container Apps, AKS, App Service: when to use which.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/compute" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure: compute comparison</span><span class="lc-sub">Fargate maps to ACI and Container Apps.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">A lesson about secrets in CI environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Container không cần cụm (ACI)</span>
<h2>Azure Container Instances: chạy MỘT container mà không dựng cụm, không canh máy, và chỉ trả tiền theo từng giây nó sống</h2>
<p class="lead">Bài này trả lời một câu: khi bạn chỉ cần chạy một container (một việc ngắn, một thử nghiệm, một công cụ nội bộ), có cách nào ít thủ tục nhất trên Azure không? Có: <strong>Azure Container Instances</strong> (viết tắt <strong>ACI</strong>, tạm dịch: các "thể hiện container" chạy theo yêu cầu). Bạn sẽ hiểu <strong>container group</strong> (nhóm container), chọn <strong>restart policy</strong> (chính sách chạy lại) cho việc chạy một lần, thấy cách tính tiền theo giây bằng phép tính của chính bạn, và phân biệt khi nào dùng ACI, Container Apps hay AKS. Học xong, bạn dựng và xoá được một container group bằng một lệnh dọn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-4-5-aci/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-4-5-aci/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-2-ecs-khai-niem">Cloud AWS 7.2 — Khái niệm ECS</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-3-fargate">7.3 — Chạy API trên Fargate</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">7.4 — Chọn EC2 vs ECS vs EKS vs App Runner</a>: bạn đã biết "chạy container mà không quản lý máy" là gì, và đã cân nhắc giữa các cách chạy container của AWS. Bài này không dạy lại ý đó; nó chỉ chỉ ra Azure có một dịch vụ <em>nhỏ hơn</em> Fargate về thủ tục (không cụm, không task definition), nó đặt tên và giới hạn ra sao, và vì sao cũng vì thế mà nó <em>không</em> hợp cho API chạy lâu dài.</p></div>
<p>Bài trước, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4</a>, đã dạy Container Apps và Container Apps jobs; bài này đứng cạnh nó, không lặp lại. Nền về web app ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a>, về máy ảo ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1</a>.</p>

<h3>Tuần đầu thực tập: "chạy giúp anh job gom số đo này một lần, nhưng đừng dựng cái gì to" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing cho một khách hàng dùng Azure. Mentor cấp quyền Contributor trên <em>một</em> resource group và nhờ: "Có một script Node gom số đo cảm biến, đã đóng thành ảnh container. Anh cần chạy nó <em>một lần</em> với dữ liệu mới của khách để xem kết quả. Đừng dựng AKS, đừng dựng web app, xong thì xoá." Bạn không cần cụm, không cần load balancer, không cần co giãn. Bạn cần: một nơi chạy ảnh, xem log, rồi biến mất. Đó chính xác là chỗ ACI sinh ra để dùng. Việc của bạn là biết ba điều: chọn đúng restart policy, tính được nó tốn bao nhiêu giây, và nhớ xoá.</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho container</h3>
<p>Trang chính thức <em>AWS to Azure services comparison – compute</em> ghi: AWS Fargate tương ứng "Azure Container Instances, Azure Container Apps". Các hàng còn lại dưới đây là <strong>cách dạy của bài</strong> (ghép theo vai trò), không phải bản sao một bảng chính thức.</p>
<table><thead><tr><th>Việc cần làm</th><th>AWS (đã học)</th><th>Azure (bài này)</th><th>Khác ở đâu</th></tr></thead><tbody>
<tr><td>Chạy một container không quản lý máy</td><td>ECS Fargate</td><td>ACI</td><td>ACI không có đối tượng "cluster" để dựng trước</td></tr>
<tr><td>Mô tả "chạy cái gì, bao nhiêu CPU"</td><td>Task definition</td><td>Container group (khai bằng lệnh, YAML, ARM hoặc Bicep)</td><td>Khai báo và bản chạy là cùng một tài nguyên</td></tr>
<tr><td>Chạy một việc rồi thôi</td><td>RunTask</td><td>Container group với restart policy <code>Never</code>/<code>OnFailure</code></td><td>Không có "dịch vụ giữ đủ số task"</td></tr>
<tr><td>Kho ảnh</td><td>ECR</td><td>ACR (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1</a>)</td><td>Kéo ảnh bằng managed identity: phải là <em>user-assigned</em></td></tr>
<tr><td>Quyền của máy</td><td>Task role</td><td>Managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>)</td><td>Bật/đổi identity làm nhóm restart</td></tr>
<tr><td>Mạng riêng</td><td>awsvpc + security group</td><td>Subnet được "delegate" cho ACI (<a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>)</td><td>Subnet đó chỉ chứa container group</td></tr>
</tbody></table>

<h3>Liên tưởng: phòng họp thuê theo giờ</h3>
<p>Hãy nghĩ ba cách có chỗ họp. <strong>ACI</strong> là phòng họp thuê theo giờ: bạn vào, họp xong, trả phòng, chỉ trả tiền cho thời gian ngồi. Không ai hỏi bạn về điều hoà hay bảo vệ. <strong>Container Apps</strong> là văn phòng dịch vụ có lễ tân: có người đón khách (ingress), tự thêm ghế khi đông (co giãn). <strong>AKS</strong> là thuê cả toà nhà: tự do nhất, nhưng bạn phải có đội vận hành. Chọn phòng họp thuê theo giờ để làm một buổi họp 90 giây cũng được; nhưng dùng nó làm trụ sở công ty thì sai chỗ.</p>

<h3>Container group: đơn vị thật của ACI</h3>
<p>Trong ACI bạn không tạo "một container" riêng lẻ; bạn tạo một <strong>container group</strong>. Trang chính thức mô tả nó là một tập các container được xếp lịch trên <em>cùng một máy chủ</em>, dùng chung vòng đời, tài nguyên, mạng và volume. Các container trong nhóm gọi nhau qua <code>localhost</code>. Giống một "pod" trong Kubernetes (bạn sẽ gặp ở khoá <a href="/courses/kubernetes">kubernetes</a>): <em>pod là nhóm container cùng chạy chung một máy và chia nhau mạng</em>. Trang so sánh của Container Apps cũng gọi ACI là "một pod gồm các container cô lập bằng Hyper-V theo yêu cầu"; Hyper-V là công nghệ ảo hoá của Microsoft, cô lập mạnh hơn container thường, bạn chỉ cần biết nhóm của bạn không dùng chung nhân với khách hàng khác.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Container group</span><span class="lz-v">tài nguyên Azure nằm trong resource group; có tên, vùng, restart policy, địa chỉ IP</span></div>
<div class="lz-layer"><span class="lz-k">Container web + container phụ (sidecar)</span><span class="lz-v">chia nhau CPU/bộ nhớ của nhóm; nói chuyện qua localhost</span></div>
<div class="lz-layer"><span class="lz-k">Volume dùng chung</span><span class="lz-v">Azure Files, emptyDir, secret, git repo (nhiều container và volume chỉ có trên Linux)</span></div>
<div class="lz-layer"><span class="lz-k">Mạng</span><span class="lz-v">IP công khai + nhãn DNS, hoặc IP riêng trong subnet được delegate</span></div>
</div>
<p>Một vài con số có trên trang giới hạn chính thức (đọc ngày 09/12/2026, kiểm lại vì đổi theo thời gian): tối đa 60 container mỗi nhóm, 20 volume mỗi nhóm, 5 cổng trên một IP; ảnh không quá 15 GB; chỉ ảnh x64 (không ARM64). Trang tài liệu nhóm container còn dặn: cấp cho nhóm tối thiểu 1 CPU và 1 GB bộ nhớ.</p>

<h3>Vòng đời một việc ngắn, và restart policy</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kéo ảnh</span><span class="lz-d">Tiền bắt đầu tính từ lúc bắt đầu kéo ảnh container đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy</span><span class="lz-d">Trạng thái Running; log xem được bằng <code>az container logs</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tiến trình thoát</span><span class="lz-d">Mã thoát 0 là xong; khác 0 là lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chính sách quyết định</span><span class="lz-d">Chạy lại hay chuyển sang Terminated.</span></div>
</div>
<p>Chính sách chạy lại có ba giá trị đúng theo trang chính thức: <code>Always</code> (mặc định; luôn chạy lại), <code>Never</code> (không chạy lại khi tiến trình thoát thành công, mã 0), <code>OnFailure</code> (chỉ chạy lại khi thoát với mã khác 0). Khi ACI dừng một container có policy <code>Never</code> hoặc <code>OnFailure</code>, trạng thái là <strong>Terminated</strong>. Hai điều cần nhớ: (1) <code>Never</code> chỉ bảo đảm "không chạy lại khi thoát mã 0"; với mã khác 0, trang ghi nền tảng <em>vẫn có thể</em> khởi động lại. (2) Giống Docker, mã thoát 137 thường nghĩa là bị giết vì hết bộ nhớ (trang troubleshooting ghi 137 là SIGKILL; xem lại <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên đổi restart policy cho việc chạy một lần.</strong> Mặc định là <code>Always</code>. Một job tính xong rồi thoát sẽ bị ACI chạy lại, rồi lại thoát, rồi lại chạy: vòng lặp chạy lại liên tục (tài liệu troubleshooting gọi là container "continually exits and restarts"), và bạn trả tiền cho từng vòng. Với job, đặt <code>OnFailure</code> (thử lại khi lỗi) hoặc <code>Never</code> (chạy đúng một lần); với dịch vụ chạy mãi, giữ <code>Always</code> và đảm bảo tiến trình không tự thoát.</p></div>

<h3>Tính tiền theo giây: tự tính, không chép giá</h3>
<p>Trang giá và trang FAQ ghi: ACI tính tiền theo giây, theo vCPU và bộ nhớ của nhóm (cộng phụ phí cho Windows). Đồng hồ chạy từ lúc bắt đầu kéo ảnh container đầu tiên cho tới lúc nhóm <em>dừng</em>; "dừng cả nhóm" thì ngừng tính. Lệnh <code>az container stop</code> theo help của Azure CLI là "tài nguyên tính toán được giải phóng và ngừng tính tiền". <strong>Bài này không chép đơn giá</strong> vì giá đổi; bạn đọc trang giá chính thức rồi nhân. Hai đơn vị cần định nghĩa ngay: <strong>1 vCPU chạy 1 giây = 1 vCPU-giây</strong>; <strong>1 GiB bộ nhớ giữ 1 giây = 1 GiB-giây</strong>. Ví dụ: nhóm 1,5 vCPU chạy 90 giây = 1,5 × 90 = <strong>135 vCPU-giây</strong>; nếu nó giữ 2 GiB thì là 2 × 90 = 180 GiB-giây. Ở phần "Chạy thử 4" bên dưới, một chương trình mô phỏng tính đúng hai con số này, quan trọng hơn giá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "dừng" khác "xoá", và nhóm Always không tự dừng.</strong> Nhóm đang chạy với <code>Always</code> chạy mãi ngày này qua ngày khác và tính tiền mãi. Dừng chỉ ngừng tính tiền vCPU/bộ nhớ; tài nguyên đi kèm (Azure Files, Log Analytics…) vẫn tính riêng, nên muốn sạch thì <code>az container delete</code> hoặc xoá resource group. Trong lab của bài, chỉ một lệnh <code>az group delete</code> là sạch (nhắc lại <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a> về ngân sách và cảnh báo).</p></div>

<h3>Chạy thử từng bước 1 — để Azure CLI tự kể các tham số</h3>
<p>Mọi lệnh <code>az</code> dưới đây thật; vì máy soạn không đăng nhập Azure nên chỉ chạy <code>--help</code> (không chạm tài khoản). Bạn gõ lại trên máy mình cũng được, kết quả có thể khác chút tuỳ phiên bản Azure CLI. Đặt <code>AZURE_CONFIG_DIR</code> trỏ vào thư mục rỗng nếu bạn không muốn đụng phiên đăng nhập hiện có.</p>
<pre><code class="language-bash">node chay/azd-4-5-aci/01-az-help.mjs</code></pre>
<div class="out">== az container create
--restart-policy : Restart policy for all containers within the container group. Allowed values: Always, Never, OnFailure.
--cpu : The required number of CPU cores of the containers, accurate to one decimal place.
--memory : The required memory of the containers in GB, accurate to one decimal place.
--dns-name-label : The dns name label for container group with public IP.
--ports : A list of ports to open. Space-separated list of ports. Default: [80].
--acr-identity : The identity with access to the container registry.
--assign-identity : Space-separated list of assigned identities. Assigned identities are either user assigned identities (resource IDs) and / or the system assigned identity ('[system]'). Se
--secure-environment-variables : A list of secure environment variable for the container. Space-separated values in 'key=value' format.
--command-line : The command line to run when the container is started, e.g. '/bin/bash -c myscript.sh'.
== az container stop
Stops all containers in a container group. Compute resources will be deallocated and billing will stop.
== az container restart
Restarts all containers in a container group in place. If container image has updates, new image will be downloaded.</div>
<p>Đo trên máy soạn (macOS arm64, Azure CLI 2.93.0); máy bạn sẽ khác một chút. Ở trên đã thấy ba thứ quan trọng: <code>--restart-policy</code> nhận <code>Always, Never, OnFailure</code>; <code>--secure-environment-variables</code> có riêng (đừng nhét mật khẩu vào <code>--environment-variables</code>); <code>--acr-identity</code> đi cùng <code>--assign-identity</code> để kéo ảnh không mật khẩu.</p>

<h3>Chạy thử từng bước 2 — một việc ngắn thật, xem mã thoát</h3>
<p>Đây là việc LabFlow dùng xuyên bài: gom số đo cảm biến theo phòng lab rồi thoát. Mã chạy thật trên máy soạn bằng Node; Dockerfile chỉ in ra vì máy soạn không dùng Docker.</p>
<pre><code class="language-javascript">// Việc ngắn của LabFlow: gom số đo cảm biến thô thành trung bình theo phòng lab, rồi THOÁT.
// Thoát 0 = xong; thoát 1 = có dữ liệu hỏng (để ACI quyết định có chạy lại không).
const mode = process.env.JOB_MODE ?? 'ok';
const raw = [
  { room: 'lab-A', temp: 24.5 }, { room: 'lab-A', temp: 25.5 },
  { room: 'lab-B', temp: 27.0 }, { room: 'lab-B', temp: mode === 'bad' ? Number.NaN : 29.0 },
];
const sum = new Map();
for (const r of raw) {
  if (!Number.isFinite(r.temp)) { console.error(&#96;LOI: số đo hỏng ở &#36;{r.room}&#96;); process.exit(1); }
  const s = sum.get(r.room) ?? { n: 0, t: 0 };
  s.n += 1; s.t += r.temp; sum.set(r.room, s);
}
for (const [room, s] of sum) console.log(&#96;&#36;{room}: &#36;{s.n} số đo, trung bình &#36;{(s.t / s.n).toFixed(1)}&#96;);
console.log('xong, thoát 0');</code></pre>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY job.mjs .
USER node
CMD ["node", "job.mjs"]</code></pre>
<pre><code class="language-bash">node chay/azd-4-5-aci/02-job-chay.mjs</code></pre>
<div class="out">--- JOB_MODE=ok ---
lab-A: 2 số đo, trung bình 25.0
lab-B: 2 số đo, trung bình 28.0
xong, thoát 0
mã thoát = 0
--- JOB_MODE=bad ---
LOI: số đo hỏng ở lab-B
mã thoát = 1</div>
<p>Đây là thứ ACI nhìn vào: <strong>mã thoát</strong>. Lần đầu thoát 0 (xong); lần hai, dữ liệu hỏng nên chương trình chủ động thoát 1 để nền tảng biết "chưa xong". Một job im lặng nuốt lỗi rồi thoát 0 sẽ không bao giờ được thử lại. (Đây là mã cho container; nó giống hệt lúc đóng vào ảnh. Bước đóng ảnh và đẩy lên ACR bạn làm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a>.)</p>

<h3>Chạy thử từng bước 3 — mô phỏng ba chính sách trên hai mã thoát thật</h3>
<p>Chương trình dưới là <strong>mô phỏng</strong>: nó chạy job thật để lấy mã thoát, rồi áp quy tắc restart policy của trang chính thức. Nó bỏ qua thời gian chờ giữa các lần chạy lại và việc nền tảng đôi khi vẫn khởi động lại dù đặt <code>Never</code>.</p>
<pre><code class="language-bash">node chay/azd-4-5-aci/03-restart-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải ACI thật) — quy tắc theo trang container-instances-restart-policy
Always    | job ok  -&gt; thoát 0 | còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)
Always    | job bad -&gt; thoát 1 | còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)
OnFailure | job ok  -&gt; thoát 0 | Terminated, không chạy lại
OnFailure | job bad -&gt; thoát 1 | còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)
Never     | job ok  -&gt; thoát 0 | Terminated, không chạy lại
Never     | job bad -&gt; thoát 1 | Terminated, không chạy lại</div>
<p>Hàng đầu và hàng thứ tư là hai chỗ đáng nhìn: với <code>Always</code>, cả việc thành công cũng bị lặp; với <code>OnFailure</code>, chỉ việc lỗi mới được thử lại. Đó là lý do job gom số đo nên dùng <code>OnFailure</code>.</p>
<div class="callout warn"><p>Đừng đọc nhầm dòng "còn chạy lại (đã mô phỏng 4 lần rồi dừng cho gọn)": thật ra ACI chạy lại mãi mãi, không dừng ở 4 lần. Con số 4 chỉ là giới hạn của chương trình mô phỏng để nó không chạy vô hạn.</p></div>

<h3>Chạy thử từng bước 4 — một nhóm hai container bằng YAML, và phép tính vCPU-giây</h3>
<p>Khi cần nhiều container trong một nhóm (chỉ Linux) hoặc nhiều volume, bạn khai bằng YAML rồi <code>az container create --resource-group … --file …</code>. Mẫu dưới theo cấu trúc trang multi-container YAML (<code>apiVersion: 2019-12-01</code>; trang tham chiếu lược đồ liệt kê cả các phiên bản mới hơn, kiểm khi dùng thật). Ảnh <code>aci-tutorial-sidecar</code> là ảnh của chính ví dụ trong tài liệu; nếu không kéo được thì bỏ container thứ hai.</p>
<pre><code class="language-yaml">apiVersion: 2019-12-01
location: southeastasia
name: labflow-pair
type: Microsoft.ContainerInstance/containerGroups
properties:
  osType: Linux
  restartPolicy: Always
  containers:
    - name: web
      properties:
        image: mcr.microsoft.com/azuredocs/aci-helloworld:latest
        resources:
          requests:
            cpu: 1.0
            memoryInGb: 1.5
        ports:
          - port: 80
        environmentVariables:
          - name: LAB_ENV
            value: demo
          - name: SENSOR_API_KEY
            secureValue: gia-tri-demo-khong-that
    - name: sidecar
      properties:
        image: mcr.microsoft.com/azuredocs/aci-tutorial-sidecar
        resources:
          requests:
            cpu: 0.5
            memoryInGb: 0.5
  ipAddress:
    type: Public
    ports:
      - protocol: tcp
        port: 80</code></pre>
<p>Lưu ý <code>secureValue</code> thay cho <code>value</code> với giá trị nhạy cảm: trang tài liệu ghi biến có giá trị an toàn "không hiện trong thuộc tính của container". Bộ kiểm dưới đây là <strong>mô phỏng</strong>: nó đọc đúng tệp YAML trên bằng js-yaml và áp vài quy tắc từ trang tài liệu (60 container, giá trị restartPolicy, Linux mới nhiều container, tổng ≥ 1 CPU và 1 GB, tên biến nghe như bí mật phải dùng <code>secureValue</code>). Nó <em>không</em> thay thế ARM thật và không biết hạn mức vùng hay giá.</p>
<pre><code class="language-bash">node chay/azd-4-5-aci/04-kiem-nhom.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải ACI thật) — quy tắc theo trang tài liệu container groups / restart policy / quota
khoá cấp cao: apiVersion, location, name, type, properties
container: 2 | tổng CPU 1.5 | tổng bộ nhớ 2 GiB | restartPolicy Always
không thấy vi phạm quy tắc đã mô phỏng
một lần chạy 90 s: 135 vCPU-giây, 180 GiB-giây (nhân với đơn giá trên trang giá để ra tiền)
chạy liên tục 30 ngày: 3888000 vCPU-giây, 5184000 GiB-giây
tỉ lệ 30 ngày / một lần chạy: 28800 lần</div>
<p>Con số cuối là phép chia thẳng: một việc 90 giây (giả định của bài) so với một nhóm chạy liên tục 30 ngày chênh nhau 28.800 lần về vCPU-giây. Bạn nhân từng con số với đơn giá trên trang giá chính thức; không cần biết giá để thấy vì sao "chạy liên tục" và "chạy theo việc" là hai thế giới tính tiền khác nhau.</p>

<h3>Mạng, bí mật và danh tính: ba chỗ ACI khác Compose trên VPS</h3>
<ul>
<li><strong>Địa chỉ công khai.</strong> Tuỳ chọn <code>--dns-name-label</code> cho bạn tên dạng <code>nhãn.vùng.azurecontainer.io</code>; nhãn phải duy nhất trong vùng (5–63 ký tự theo trang troubleshooting). Trang tổng quan cảnh báo: khi nhóm khởi động lại, IP của nhóm <em>có thể đổi</em>. Đừng trỏ DNS công ty vào IP đó.</li>
<li><strong>Mạng riêng.</strong> Triển khai vào một subnet đã <em>delegate</em> (tức dành riêng subnet đó cho ACI) (nhắc lại <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>); trang ghi nên dùng subnet từ /24, và subnet đó chỉ chứa container group. Muốn ra internet từ nhóm trong mạng riêng thì phải qua NAT gateway (cổng để container trong mạng riêng đi ra internet mà không có IP công khai riêng).</li>
<li><strong>Bí mật.</strong> Dùng <code>secureValue</code> / <code>--secure-environment-variables</code>, hoặc đọc từ Key Vault bằng managed identity (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>). Kéo ảnh từ ACR bằng managed identity phải là <em>user-assigned</em> (trang ghi system-assigned không được hỗ trợ cho việc kéo ảnh), gán vai trò <code>AcrPull</code>.</li>
<li><strong>Dữ liệu.</strong> Đĩa của container là tạm. Azure Files (chỉ Linux, chạy root, gắn qua CIFS, một giao thức chia sẻ tệp qua mạng) giữ dữ liệu sau khi nhóm biến mất; <code>emptyDir</code> (tối đa 50 GB) sống sót khi container crash nhưng mất khi bạn dừng nhóm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cập nhật một nhóm đang chạy không phải "cập nhật cuốn chiếu".</strong> Triển khai lại với một thuộc tính đổi sẽ khởi động lại tại chỗ mọi container trong nhóm, và nhiều thuộc tính (loại hệ điều hành, CPU/bộ nhớ, restart policy, zone) không đổi được: phải xoá rồi tạo lại. Bật managed identity cũng làm nhóm restart. ACI không có slot hay revision như App Service/Container Apps; đừng dùng nó cho API cần deploy không downtime.</p></div>

<h3>ACI không làm gì cả (và đó là lý do nó đơn giản)</h3>
<p>Trang so sánh của Container Apps viết thẳng: các khái niệm như co giãn, cân bằng tải và chứng chỉ "không có" với container ACI; FAQ cũng ghi "scaling isn't available". Nghĩa là không có số replica, không có luật co giãn, không có HTTPS tự động, không có "triển khai bản mới rồi chuyển lưu lượng". Cũng không có ARM64, và có danh sách cổng bị giữ (22, 3389…). Muốn những thứ đó: sang Container Apps (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4</a>) hoặc AKS (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2</a>). Một chi tiết hay gặp ở AKS: <em>virtual nodes</em> cho phép Kubernetes đẩy pod ra chạy trên ACI để "bùng" thêm sức; trang chính thức hiện ghi phiên bản mới là <em>Virtual Nodes v2 (preview)</em> và chỉ Linux, nên nếu khách hàng nhắc tới thì kiểm trang phát hành lúc đó.</p>

<h3>Chọn cái nào: ACI, Container Apps, AKS, App Service hay VM</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một việc ngắn, thử nhanh, công cụ nội bộ → ACI</div><div class="lz-nsub">Không cần ingress, co giãn, revision. Xong là xoá. Trả theo giây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Container chạy mãi, có HTTPS, co giãn, bản mới → Container Apps</div><div class="lz-nsub">Vẫn không cần cụm; có revision, luật co giãn, jobs theo lịch.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều dịch vụ, cần API Kubernetes, đội biết vận hành → AKS</div><div class="lz-nsub">Tự do nhất, trách nhiệm nhiều nhất (bài 5.2 và khoá kubernetes).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ là một web app chuẩn → App Service</div><div class="lz-nsub">Slot, log stream, cấu hình sẵn (bài 4.3).</div></div></div>
</div>
<table><thead><tr><th>Tiêu chí</th><th>ACI</th><th>Container Apps</th><th>AKS</th></tr></thead><tbody>
<tr><td>Việc một lần / thử nghiệm</td><td>Rất hợp</td><td>Hợp (jobs)</td><td>Thừa thủ tục</td></tr>
<tr><td>API chạy lâu có nhiều người dùng</td><td>Không hợp (không co giãn, IP đổi)</td><td>Hợp</td><td>Hợp</td></tr>
<tr><td>Cần bản mới không gián đoạn</td><td>Không có</td><td>Revision</td><td>Rolling update</td></tr>
<tr><td>Cần API Kubernetes</td><td>Không</td><td>Không mở ra</td><td>Có</td></tr>
<tr><td>Công sức vận hành</td><td>Rất ít</td><td>Ít</td><td>Nhiều</td></tr>
</tbody></table>

<h3>Đối chiếu ECS Fargate chạy task, cho kỹ</h3>
<p>Bạn đã chạy Fargate sau ALB ở khoá AWS. Nếu chỉ cần "chạy task một lần", <code>RunTask</code> của ECS cần một task definition (bước riêng, đăng ký trước), chỉ định một cluster (có thể dùng cluster <code>default</code> tự tạo) và, với Fargate, cấu hình mạng kiểu awsvpc (subnet và security group). ACI gộp tất cả vào một lệnh tạo container group: bạn không đăng ký task definition riêng, không có cluster để chọn. Đổi lại, Fargate có hệ sinh thái dịch vụ (service giữ đủ số task, tích hợp ALB) mà ACI không có; nếu cần các thứ đó trên Azure bạn nhìn sang Container Apps. Giá trị của bảng này không phải "cái nào tốt hơn" mà là: <em>mỗi thủ tục bỏ đi là một khả năng bỏ đi theo</em>.</p>

<h3>Gỡ lỗi một container group (việc intern gặp ngay lần đầu)</h3>
<p>Nhóm tạo xong mà không thấy kết quả thì đi theo thứ tự này. Các lệnh dưới đây là cách dùng thông thường của Azure CLI; bài chưa chạy chúng (máy soạn không đăng nhập Azure).</p>
<table><thead><tr><th>Việc cần xem</th><th>Lệnh</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td>Sự kiện của container</td><td><code>az container show -g RG -n TEN --query "containers[0].instanceView.events"</code></td><td>Bước đầu tiên: thấy kéo ảnh, tạo, khởi động, lỗi, mã thoát</td></tr>
<tr><td>Log đang chạy</td><td><code>az container logs -g RG -n TEN --follow</code></td><td>Theo dõi log trực tiếp, như <code>docker logs -f</code></td></tr>
<tr><td>Gắn vào đầu ra</td><td><code>az container attach -g RG -n TEN</code></td><td>Xem cả sự kiện lẫn đầu ra chuẩn của container</td></tr>
<tr><td>Vào trong container</td><td><code>az container exec -g RG -n TEN --exec-command /bin/sh</code></td><td>Cần container còn tiến trình đang chạy (trang troubleshooting ghi exec không dùng được khi container không còn tiến trình giữ nó sống)</td></tr>
</tbody></table>
<p>Hai lỗi hay gặp nhất:</p>
<ul>
<li><strong>Lỗi kéo ảnh.</strong> Trong <code>events</code> thấy <code>Failed to pull image …</code> rồi <code>Back-off pulling image</code>. Trang troubleshooting dặn: kiểm ảnh có trong registry và gõ đúng tên ảnh (và thẻ tag), rồi xoá nhóm và triển khai lại. Nếu ảnh ở ACR dùng managed identity, kiểm identity đã được gán vai trò <code>AcrPull</code> trên registry (trang managed identity ghi đúng vai trò này).</li>
<li><strong>Container thoát ngay với mã 137.</strong> Trang troubleshooting ghi mã 137 là SIGKILL, thường do container vượt giới hạn bộ nhớ. Cách xử lý: tăng <code>--memory</code> rồi tạo lại (bộ nhớ không đổi được trên nhóm đang chạy), và xem lại <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>.</li>
</ul>

<h3>Lab trên tài khoản của bạn (tốn tiền nhỏ, dọn ngay)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (tài khoản, ngân sách, cảnh báo, <code>az login</code>). Mọi lệnh dưới đây chạm Azure thật nên bài không chạy chúng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB (loại 2: chạy trên tài khoản Azure của BẠN; có thể tốn tiền nhỏ — đã đặt ngân sách ở bài 1.4 chưa?)
set -euo pipefail
RG="rg-labflow-aci-lab"
LOC="&#36;{LOC:-southeastasia}"            # đổi nếu vùng này không có ACI cho subscription của bạn
LABEL="aci-labflow-&#36;{RANDOM}"          # dns-name-label phải duy nhất trong vùng

az group create --name "$RG" --location "$LOC" --tags owner=intern env=lab cost=aci-lab

# 1) Một container web có địa chỉ công khai (bảng quyết định: ACI hợp việc thử nhanh)
az container create --resource-group "$RG" --name hello &#92;
  --image mcr.microsoft.com/azuredocs/aci-helloworld &#92;
  --dns-name-label "$LABEL" --ports 80 --os-type Linux --cpu 1 --memory 1.5
az container show --resource-group "$RG" --name hello &#92;
  --query "{fqdn:ipAddress.fqdn,state:instanceView.state}" --output table

# 2) Việc chạy một lần: restart-policy OnFailure, rồi đọc log
az container create --resource-group "$RG" --name dem-chu &#92;
  --image mcr.microsoft.com/azuredocs/aci-wordcount:latest &#92;
  --os-type Linux --cpu 1 --memory 1.5 &#92;
  --environment-variables NumWords=3 MinLength=5 --restart-policy OnFailure
az container show --resource-group "$RG" --name dem-chu &#92;
  --query "containers[0].instanceView.currentState.state" --output tsv
az container logs --resource-group "$RG" --name dem-chu

# 3) Dừng để thấy trạng thái, rồi xem lại thời điểm tính tiền dừng
az container stop --resource-group "$RG" --name hello
az container show --resource-group "$RG" --name hello --query "instanceView.state" --output tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> sau lệnh 1, <code>az container show</code> in ra một FQDN dạng <code>aci-labflow-xxxx.southeastasia.azurecontainer.io</code> và trạng thái <code>Running</code>; mở FQDN bằng trình duyệt thấy trang chào của ảnh hello world. Sau lệnh 2, trạng thái của <code>dem-chu</code> chuyển sang <code>Terminated</code> (có thể phải chờ vài chục giây rồi chạy lại lệnh show) và <code>az container logs</code> in một danh sách từ và số lần xuất hiện (theo trang tài liệu, ví dụ ra ba từ phổ biến nhất). Sau <code>az container stop</code>, trạng thái của <code>hello</code> không còn <code>Running</code>. <strong>Đạt khi:</strong> bạn thấy cả ba điều trên và hiểu vì sao <code>dem-chu</code> không bị chạy lại mãi.</p></div>
<p>Dọn ngay khi xong:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: một lệnh xoá cả resource group của lab (mọi container group bên trong).
set -euo pipefail
az group delete --name "rg-labflow-aci-lab" --yes --no-wait
az group exists --name "rg-labflow-aci-lab"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> lệnh xoá trả ngay (<code>--no-wait</code>); <code>az group exists</code> in <code>true</code> trong chốc lát rồi <code>false</code> sau khi xoá xong. <strong>Đạt khi:</strong> <code>az group exists --name rg-labflow-aci-lab</code> in <code>false</code>.</p></div>

<h3>Còn cuongthai.com (một VPS + Compose + một script) thì sao?</h3>
<p>Hiện cuongthai.com build ảnh ở máy nhà, đẩy lên registry, VPS kéo về và tráo container bằng <code>deploy-nha.sh</code>. Với một VPS 6 GB chạy đều tải nhỏ, bạn không cần ACI cho site; cái đang làm tay ở đó (job dọn đĩa chạy theo lịch bằng GitHub Actions cron) là loại việc ACI hay Container Apps jobs có thể nhận nếu bạn muốn chạy ở cloud mà không giữ máy. ACI chỉ đáng khi bạn cần <em>một lần chạy cô lập</em>, ví dụ chạy thử một công cụ nặng hay một migration thử mà không muốn đụng VPS đang phục vụ người dùng.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu job của bạn chạy hơn dự kiến?</strong> Các trang tôi đọc không nêu giới hạn thời gian chạy kiểu hàm serverless (kiểm lại trang tổng quan khi dùng thật); hãy coi như nó chạy tới khi tiến trình thoát và bạn trả tiền tới lúc đó: tự đặt giới hạn thời gian ở mã (ví dụ đoạn <code>setTimeout</code> + <code>process.exit</code> bên dưới) hoặc nhắc lịch dọn.</li>
<li><strong>Nếu cần chạy job mỗi đêm?</strong> Các trang đã đọc không nêu lịch chạy tích hợp cho ACI; dùng Container Apps jobs (4.4), hoặc một pipeline có lịch gọi <code>az container create</code> (ví dụ cụ thể bên dưới).</li>
<li><strong>Nếu ảnh nằm ở registry riêng?</strong> Khai thông tin đăng nhập registry hoặc (tốt hơn) <code>--acr-identity</code> với user-assigned identity. Trang hướng dẫn kéo ảnh bằng managed identity (<code>using-azure-container-registry-mi</code>, đọc 09/12/2026) liệt kê "ACR bậc Premium" trong phần điều kiện đầu tiên của chính hướng dẫn đó, và nói riêng về trường hợp registry bị giới hạn bằng private endpoint cho nhóm trong VNet. Trang không nói rõ Basic/Standard có dùng được cách này hay không, nên bài không khẳng định: trước khi chọn, thử bằng một registry thật hoặc xem lại trang đó.</li>
<li><strong>Nếu log biến mất?</strong> Trang giới hạn ghi log có kích thước hạn chế và lệnh <code>az container logs</code> chỉ đọc được khi nhóm còn tồn tại; muốn giữ lâu hãy gửi sang Log Analytics (tuỳ chọn <code>--log-analytics-workspace</code>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">bài 7.1</a>).</li>
</ul>
<p>Ví dụ cụ thể cho hai ý trên: pipeline có <code>schedule</code> tạo nhóm với <code>--restart-policy Never</code> rồi xoá nó; còn mã job tự thoát khi quá thời gian.</p>
<pre><code class="language-yaml"># azure-pipelines.yml (đoạn minh hoạ, CHƯA chạy trong bài)
schedules:
- cron: "0 18 * * *"          # 18:00 UTC mỗi đêm
  displayName: job-dem
  branches:
    include: [ main ]
  always: true                # chạy cả khi không có commit mới
steps:
- task: AzureCLI@2
  inputs:
    azureSubscription: sc-labflow   # service connection (bài 2.x)
    scriptType: bash
    scriptLocation: inlineScript
    inlineScript: |
      az container create -g rg-labflow-aci-lab -n job-dem &#92;
        --image acrlabflow.azurecr.io/job:1 --restart-policy Never --os-type Linux --cpu 1 --memory 1.5 &#92;
        --assign-identity "$UAMI_ID" --acr-identity "$UAMI_ID"
      # ... chờ trạng thái Terminated, đọc az container logs ...
      az container delete -g rg-labflow-aci-lab -n job-dem --yes</code></pre>
<pre><code class="language-javascript">// trong mã job: tự thoát khi quá thời gian, để nhóm không chạy (và tính tiền) mãi
const GIOI_HAN_MS = 10 * 60 * 1000;
setTimeout(() => { console.error('quá 10 phút, tự thoát'); process.exit(2); }, GIOI_HAN_MS).unref();</code></pre>

<h3>Góc sự cố và góc kẻ xấu</h3>
<p><strong>Hoá đơn do quên (tình huống giả định).</strong> Giả sử bạn thử một container với <code>Always</code> vào thứ sáu và đi nghỉ. Không có gì tự dừng, nhóm chạy cả cuối tuần. Cách phòng: đặt ngân sách và cảnh báo ở bài 1.4, gắn tag <code>owner</code>/<code>env</code> để người khác biết tài nguyên của ai, và đặt resource group riêng cho lab để xoá một lệnh.</p>
<p><strong>Góc kẻ xấu.</strong> Container có IP công khai và cổng mở là mục tiêu quét thường xuyên; biến môi trường chứa bí mật là mục tiêu quý. Sự cố có thật cùng chủ đề: Codecov công bố năm 2021 rằng script Bash Uploader của họ bị sửa để gửi biến môi trường của CI ra ngoài, nên khách hàng phải xoay toàn bộ bí mật CI (trang thông báo chính thức bên dưới). Bài học áp vào ACI: ít bí mật nằm ở biến môi trường nhất có thể, dùng <code>secureValue</code> hoặc managed identity, và không tải script lạ về chạy trong CI/container.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Container group nằm trong resource group có tag chủ sở hữu, môi trường, chi phí; subscription có ngân sách và cảnh báo.</li>
<li>Quyền gán cho nhóm, không gán từng người: intern thường có Reader/Contributor trên một resource group, và <em>không</em> được tạo ACI ngoài đó.</li>
<li>Ảnh kéo từ ACR bằng user-assigned managed identity; không có mật khẩu registry trong YAML.</li>
<li>Azure Policy chặn cấu hình sai (bắt buộc tag, hạn chế vùng); pipeline YAML trong repo tạo container group qua <code>az container create</code> hoặc Bicep, environment production có duyệt.</li>
<li>Work item trên Boards gắn với commit/PR để truy vết: ai chạy job nào, vì sao, trên dữ liệu nào.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) ACI là gì, khác App Service chỗ nào?</strong> Mẫu: ACI chạy trực tiếp một container group, không cần máy hay cụm, tính tiền theo giây; App Service là nền tảng cho web app có slot, log stream, cấu hình. Đào sâu: "Vì sao không dùng ACI chạy API chính?" — không co giãn, không bản mới không gián đoạn, IP có thể đổi khi restart. Lỗi hay gặp: nói "ACI là VM nhỏ".</p>
<p><strong>2. (intern/fresher) Restart policy nào cho job chạy một lần?</strong> Mẫu: <code>OnFailure</code> hoặc <code>Never</code>; <code>Always</code> là mặc định và sẽ chạy lại cả khi thành công. Đào sâu: "<code>Never</code> có đảm bảo không bao giờ chạy lại không?" — chỉ đảm bảo khi thoát mã 0; với mã khác 0 nền tảng vẫn có thể khởi động lại. Lỗi hay gặp: không biết mặc định là Always.</p>
<p><strong>3. (1–2 năm) Chọn giữa ACI, Container Apps và AKS cho: job migration một lần, API LabFlow, nền tảng nhiều đội.</strong> Mẫu: migration thử → ACI (hoặc Container Apps job nếu cần lịch); API → Container Apps (hoặc App Service); nền tảng nhiều đội cần API Kubernetes → AKS. Đào sâu: "Khi nào Container Apps jobs tốt hơn ACI cho job?" — khi cần lịch, thử lại theo cấu hình, hoặc trong cùng environment với app. Lỗi hay gặp: chọn AKS cho mọi thứ.</p>
<p><strong>4. (3+ năm) Làm sao chạy job trên ACI mà không có bí mật sống lâu trong pipeline?</strong> Mẫu: pipeline dùng service connection workload identity federation để chạy <code>az container create</code>; ảnh kéo bằng user-assigned managed identity với <code>AcrPull</code>; bí mật của job lấy từ Key Vault bằng identity chứ không đặt trong YAML; log gửi sang Log Analytics; resource group riêng và quy tắc dọn. Đào sâu: "Vì sao không dùng system-assigned để kéo ảnh?" — tài liệu ghi ACI không hỗ trợ cách đó cho image pull. Lỗi hay gặp: nhúng mật khẩu registry vào YAML.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-4-5-aci/02-job-chay.mjs</code> và <code>03-restart-sim.mjs</code> ở máy bạn (cần thư mục làm việc dựng giống bài; xem bài 0.1). Đổi <code>JOB_MODE</code> hoặc thêm một phòng thứ ba vào mảng <code>raw</code> trong <code>app/job.mjs</code> và chạy lại.</li>
<li>Đổi <code>restartPolicy</code> trong <code>04-nhom.yaml</code> thành <code>Sometimes</code> rồi chạy <code>04-kiem-nhom.mjs</code>; đổi <code>secureValue</code> của <code>SENSOR_API_KEY</code> thành <code>value</code> và xem bộ kiểm báo gì.</li>
<li>Tính tay: một việc 3 phút với 2 vCPU và 4 GiB là bao nhiêu vCPU-giây và GiB-giây; đọc trang giá và đổi ra tiền.</li>
<li>Làm lab (<code>lab.sh</code>) nếu đã có ngân sách và cảnh báo; <strong>luôn</strong> chạy <code>lab-don.sh</code> cuối buổi.</li>
</ol><p><strong>Đạt khi:</strong> (a) bộ kiểm báo lỗi đúng hai trường hợp ở bước 2; (b) bạn trả lời được 3 phút × 2 vCPU = 360 vCPU-giây và 3 phút × 4 GiB = 720 GiB-giây; (c) <code>az group exists</code> trả <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ACI (Azure Container Instances)</span><span class="v">dịch vụ chạy container theo yêu cầu, không cụm, tính tiền theo giây</span></div>
<div class="kv"><span class="k">Container group (nhóm container)</span><span class="v">một hoặc nhiều container chạy cùng máy, chung vòng đời, mạng, volume</span></div>
<div class="kv"><span class="k">Restart policy (chính sách chạy lại)</span><span class="v">Always, Never hoặc OnFailure; quyết định có chạy lại khi tiến trình thoát</span></div>
<div class="kv"><span class="k">Terminated (đã dừng hẳn)</span><span class="v">trạng thái của container Never/OnFailure sau khi kết thúc</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">số tiến trình trả về: 0 là xong, khác 0 là lỗi</span></div>
<div class="kv"><span class="k">secureValue (giá trị an toàn)</span><span class="v">biến môi trường không hiện trong thuộc tính của container</span></div>
<div class="kv"><span class="k">Delegated subnet (subnet được uỷ quyền)</span><span class="v">subnet dành riêng cho ACI, chỉ chứa container group</span></div>
<div class="kv"><span class="k">Sidecar (container phụ)</span><span class="v">container đi kèm trong cùng nhóm, hỗ trợ container chính</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>ACI chạy một container group, không cần cụm hay máy, tính tiền theo giây từ lúc kéo ảnh tới lúc nhóm dừng.</li>
<li>Restart policy mặc định là Always: với việc chạy một lần phải đổi sang OnFailure hoặc Never, và chương trình phải thoát với mã đúng.</li>
<li>ACI không co giãn, không bản mới không gián đoạn, IP có thể đổi: không dùng cho API chạy lâu.</li>
<li>Bí mật dùng secureValue hoặc Key Vault; kéo ảnh ACR bằng user-assigned managed identity với AcrPull.</li>
<li>Chọn: việc ngắn → ACI; container chạy mãi có co giãn → Container Apps; cần Kubernetes → AKS.</li>
<li>Luôn dùng resource group riêng cho lab và dọn bằng một lệnh; đọc giá trên trang giá chính thức, không đoán.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-instances/container-instances-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Container Instances — tổng quan</span><span class="lc-sub">Tính năng, giới hạn, mạng, managed identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-instances/container-instances-restart-policy" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Restart policy cho việc chạy một lần</span><span class="lc-sub">Always, Never, OnFailure và trạng thái Terminated.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-apps/compare-options" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">So sánh các lựa chọn chạy container</span><span class="lc-sub">ACI, Container Apps, AKS, App Service: khi nào cái nào.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/compute" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">AWS sang Azure: so sánh tính toán</span><span class="lc-sub">Fargate tương ứng ACI và Container Apps.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo bảo mật</span><span class="lc-sub">Bài học về bí mật trong biến môi trường CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — 🧪 Lab 4: check LabFlow's compute plan + 🛠 Project milestone 4|||4.6 — 🧪 Lab 4: kiểm kế hoạch chạy ứng dụng LabFlow (VM, App Service, ACI) + 🛠 Mốc dự án 4",
      slug: "azd-4-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 4: viết năm hàm kiểm kế hoạch tính toán (VM còn tính tiền, ngưỡng co giãn, slot và cài đặt dính slot, chọn chỗ chạy, restart policy), kiểm trạng thái thật trên tài khoản của bạn, rồi nộp Mốc dự án 4 là bản đồ thành phần nào chạy ở đâu của đề tài.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Lab and Project Milestone 4</span>
<h2>Lab 4: let a machine read LabFlow's compute plan and catch the mistakes before you pay for them</h2>
<p class="lead">This lab folds the five lessons of chapter 4 (virtual machines, scaling, App Service, Functions and Container Apps, ACI) into one job that feels like a first week at work: you receive a plan for "where LabFlow runs on Azure", and you write five checking functions so a machine can point at the wasted money, the fragile settings and the wrong choices of host. Part A runs on your machine and needs no account. Part B builds a small version on your own account and lets the checker read the real state. At the end you hand in Project Milestone 4: a map of "which component runs where, and why" for your own topic.</p>

<h3>Context and the brief</h3>
<p>A hypothetical situation. You are a DevOps intern in the LabFlow team (lab booking, equipment lending, sensor readings). After two weeks of experiments the team has a <code>compute-plan.json</code> describing everything that runs: three virtual machines, three autoscale groups, two web apps, three container groups and six "workloads". Your team lead writes: "Tomorrow I meet the client. I would not dare to say this plan is fine. Write me a checker: a machine that reads the plan and says where we pay for something that is not running, where a setting bites itself, and where we picked the wrong service. I review it this afternoon."</p>
<p>An everyday picture: before a company rents an office, the building manager walks the floor with a list. "This room has the lights off but we rent it for the whole month." "That room has an air-conditioner on an automatic switch with the wrong thresholds, so it keeps switching on and off." "This job only needs a meeting room for an hour, yet we signed a one-year contract." Writing the checker means playing that manager with the list, but sending a machine to walk instead.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write five checking functions</span><span class="lz-d">The file <code>compute.mjs</code>: billing by VM state, autoscale thresholds, slots and settings, choice of host, restart policy.</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Check the real thing</span><span class="lz-d">Build a plan, a web app, a slot and one ACI job on your own account, deliberately set one setting wrongly, export the state to JSON and let <code>audit-live.mjs</code> catch it.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 4</span><span class="lz-t">The card <code>moc4.yml</code></span><span class="lz-d">A map of "which component runs where, and why" for your topic, checked by <code>check-moc4.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">Let the pipeline check again</span><span class="lz-d">Push to a repo, let Azure Pipelines rerun both checkers, then delete the whole resource group.</span></div>
</div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-7-lab-4">Cloud AWS — 4.7 Chapter 4 lab + interview questions</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">7.4 Choosing: EC2 vs ECS vs EKS vs App Runner</a>: you have already folded a compute chapter into a lab and faced the question "EC2, ECS, EKS or App Runner?". Today's question is the same with other names: virtual machine, App Service, Functions/Container Apps, ACI. This lesson does not re-teach VMs or containers; it only makes you apply the Azure-specific rules from chapter 4.</p></div>

<h3>What you bring from the previous five lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in requirement</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1 Virtual Machines</a></td><td>Shutting down <em>inside the operating system</em>, or with <code>az vm stop</code>, only moves the machine to <em>Stopped</em> (hardware still held, compute still billed). Only <code>az vm deallocate</code> (<em>Stopped (deallocated)</em>) stops the compute charge; disks keep being billed.</td><td>1, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">4.2 Availability and scale</a></td><td>Scaling rules live in a separate autoscale resource with min/max/default. If the scale-out and scale-in thresholds are too close, the system goes up and down repeatedly (flapping).</td><td>2, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 App Service</a></td><td>Slots need a Standard plan or above. Settings that differ between environments must be "slot settings" (<code>--slot-settings</code>), otherwise they travel with the content on swap. Health check removes a failing instance from the load balancer.</td><td>3, 6, Part B</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4 Functions and Container Apps</a></td><td>Timer/queue triggers fit short event-driven work; Container Apps host long-running containers without a cluster; if you need the Kubernetes API, use AKS.</td><td>4, Milestone 4</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">4.5 Container Instances</a></td><td>ACI fits short jobs and quick trials. Restart policy <code>Always</code> (default), <code>Never</code>, <code>OnFailure</code>: a finite job set to <code>Always</code> runs again as soon as it finishes.</td><td>4, 5, Part B</td></tr>
</tbody>
</table>
<p>The whole chapter in one line per service (following the official AWS ↔ Azure service comparison on Microsoft Learn; the match is "close", not "identical"):</p>
<table>
<thead><tr><th>What you need</th><th>AWS (already learned)</th><th>Azure (chapter 4)</th><th>The difference worth remembering</th></tr></thead>
<tbody>
<tr><td>A virtual machine</td><td>EC2</td><td>Virtual Machines</td><td>Stopping inside the OS still bills compute; you must <em>deallocate</em></td></tr>
<tr><td>A self-scaling group of machines</td><td>Auto Scaling group</td><td>VM Scale Sets + autoscale</td><td>The rules live in a separate autoscale resource</td></tr>
<tr><td>Run a web app without managing machines</td><td>Elastic Beanstalk</td><td>App Service</td><td>The plan is what is billed; slots share the plan's VMs</td></tr>
<tr><td>A function run by an event</td><td>Lambda</td><td>Azure Functions</td><td>The hosting plan decides the cold start</td></tr>
<tr><td>Containers without a cluster</td><td>ECS on Fargate</td><td>Container Apps (long-lived) / ACI (short jobs)</td><td>ACI folds "task definition + cluster" into one command</td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully so you do not mix them up)</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Run for real on the authoring machine</span><span class="lz-v">Every <em>output</em> block in this lesson: the Node checkers (<code>check-compute.mjs</code>, <code>audit-live.mjs</code>, <code>check-moc4.mjs</code>), <code>az … --help</code> of Azure CLI 2.93.0, <code>js-yaml</code>, <code>shellcheck</code>. The authoring machine is not signed in to Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Simulated rules</span><span class="lz-v">The functions you write are <em>the lab's own rules</em>, drawn from lessons 4.1–4.5, not real Azure: Azure does not force health checks or tags, and the flapping formula below is the lab's estimate, not Azure's internal algorithm.</span></div>
  <div class="lz-layer"><span class="lz-k">Commands for you to type</span><span class="lz-v">Every <code>az …</code> command that touches an account (Part B). The lesson does not invent their results; after each block of commands a "Not run in this lesson — on your machine you should see" note describes them in words.</span></div>
</div>
<div class="note-ct">The two folders <code>live.sample-truoc/</code> and <code>live.sample-sau/</code> are <em>hand-written</em> data in exactly the shape that the <code>--query</code> commands of Part B will produce; the program that reads them is real, but the data itself was not taken from any Azure account.</div>

<h3>Requirements (numbered)</h3>
<ol>
<li><strong><code>billsCompute(power)</code></strong>: return <code>true</code> if the VM's power state still bills compute. The three inputs are the strings that <code>az vm list --show-details</code> returns in the <code>powerState</code> field: <code>VM running</code>, <code>VM stopped</code>, <code>VM deallocated</code>.</li>
<li><strong><code>autoscaleProblems(setting)</code></strong>: report <code>MIN_GT_MAX</code>, <code>DEFAULT_OUT_OF_RANGE</code>, <code>NO_SCALE_IN</code>, <code>NO_SCALE_OUT</code> and <code>FLAP_RISK</code> (after removing machines at the smallest size, the projected metric exceeds the scale-out threshold).</li>
<li><strong><code>slotProblems(app)</code></strong>: report <code>SLOT_NEEDS_STANDARD</code>, <code>SETTING_WILL_TRAVEL</code> (a setting that differs per environment but is not a slot setting) and <code>NO_HEALTH_CHECK</code> (production without a health check path).</li>
<li><strong><code>acceptableHosts(traits)</code></strong>: from the traits of a workload, return the list of acceptable hosts; an empty list means "no rule yet, a human decides", never a guess.</li>
<li><strong><code>jobProblems(job)</code></strong>: report <code>RESTART_LOOP</code> (a finite job whose restart policy is <code>Always</code>) and <code>NEVER_RESTARTS</code> (a long-running service set to <code>Never</code>).</li>
<li><strong>Read the report and fix the plan</strong>: run <code>report-compute.mjs</code>, rank the 13 findings by priority (money lost every hour first, then what breaks on swap/scale), and edit <code>compute-plan.json</code> into a clean version.</li>
</ol>

<h3>The remaining files of the lab (copy them verbatim into your working folder)</h3>
<p>This lesson is self-contained: every checker file is right below. You need Node 22 or newer. The card checker reads YAML, so run <code>npm init -y</code> and then <code>npm install js-yaml@4</code> once in the working folder (the other two checkers need no package). Those two commands create <code>package.json</code> and <code>package-lock.json</code>: <strong>commit both</strong> with the code, because the Part C pipeline runs <code>npm ci</code>, which only works when <code>package-lock.json</code> exists (without it, step 2 of the pipeline goes red immediately). The authoring machine used <code>js-yaml</code> 4.2.0.</p>
<p><strong>1. <code>compute-plan.json</code></strong> — LabFlow's plan (fake data, no real IDs). Note the fields <code>perEnv</code> ("this value differs between production and staging") and <code>slot</code> ("already marked as a slot setting"):</p>
<pre><code class="language-json">{
  "name": "labflow-compute",
  "note": "Dữ liệu giả của bài 4.6 — mô tả chỗ chạy của LabFlow trên Azure sau chương 4. Không có ID thật.",
  "resourceGroups": {
    "rg-labflow-web": { "tags": { "owner": "cuong", "env": "prod", "cost": "labflow" } },
    "rg-labflow-batch": { "tags": { "owner": "cuong", "env": "lab" } },
    "rg-labflow-legacy": { "tags": {} }
  },
  "vms": [
    { "name": "vm-ops-cron", "rg": "rg-labflow-legacy", "power": "VM stopped" },
    { "name": "vm-test-old", "rg": "rg-labflow-legacy", "power": "VM deallocated" },
    { "name": "vm-agent-usb", "rg": "rg-labflow-batch", "power": "VM running" }
  ],
  "autoscale": [
    {
      "name": "vmss-web",
      "capacity": { "minimum": 2, "maximum": 6, "default": 2 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "operator": "&gt;", "threshold": 70 },
        { "id": "vao-cpu-thap", "direction": "in", "by": 1, "operator": "&lt;", "threshold": 30 }
      ]
    },
    {
      "name": "vmss-batch",
      "capacity": { "minimum": 2, "maximum": 8, "default": 1 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "operator": "&gt;", "threshold": 70 },
        { "id": "vao-cpu-gan", "direction": "in", "by": 1, "operator": "&lt;", "threshold": 60 }
      ]
    },
    {
      "name": "vmss-nobrake",
      "capacity": { "minimum": 2, "maximum": 4, "default": 2 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "operator": "&gt;", "threshold": 75 }
      ]
    }
  ],
  "webapps": [
    {
      "name": "app-labflow-api",
      "rg": "rg-labflow-web",
      "sku": "B1",
      "env": "production",
      "slots": ["staging"],
      "healthCheckPath": null,
      "settings": {
        "APP_ENV": { "perEnv": true, "slot": false },
        "DATABASE_URL": { "perEnv": true, "slot": false },
        "FLAG_NEW_UI": { "perEnv": false, "slot": false }
      }
    },
    {
      "name": "app-labflow-docs",
      "rg": "rg-labflow-web",
      "sku": "P1V3",
      "env": "production",
      "slots": ["staging"],
      "healthCheckPath": "/healthz",
      "settings": {
        "APP_ENV": { "perEnv": true, "slot": true },
        "FLAG_NEW_UI": { "perEnv": false, "slot": false }
      }
    }
  ],
  "jobs": [
    { "name": "import-sensors", "rg": "rg-labflow-batch", "finite": true, "restartPolicy": "Always" },
    { "name": "report-weekly", "rg": "rg-labflow-batch", "finite": true, "restartPolicy": "Never" },
    { "name": "dashboard", "rg": "rg-labflow-batch", "finite": false, "restartPolicy": "Always" }
  ],
  "workloads": [
    { "name": "api", "traits": { "webApp": true, "longRunning": true }, "host": "app-service" },
    { "name": "reminder", "traits": { "trigger": "timer" }, "host": "vm" },
    { "name": "sensor-ingest", "traits": { "trigger": "queue", "bursty": true }, "host": "functions" },
    { "name": "csv-import", "traits": { "finite": true, "container": true }, "host": "aci" },
    { "name": "ar-viewer", "traits": { "needsOsAccess": true }, "host": "vm" },
    { "name": "gateway-mesh", "traits": { "needsK8sApi": true, "container": true, "longRunning": true }, "host": "container-apps" }
  ]
}</code></pre>
<p><strong>2. <code>check-compute.mjs</code></strong> — the test suite. Each line is a question about a fact; read the test name before you change a function:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node check-compute.mjs [file với các hàm của bạn]   (mặc định ./compute.mjs)
const file = process.argv[2] ?? './compute.mjs';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./compute-plan.json', import.meta.url), 'utf8'));
const same = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const codes = (c) =&gt; m.planProblems(plan).filter((p) =&gt; p.code === c).map((p) =&gt; p.subject).sort();
const sc = (over) =&gt; ({ name: 'x', capacity: { minimum: 2, maximum: 6, default: 2 }, rules: [
  { id: 'o', direction: 'out', by: 1, operator: '&gt;', threshold: 70 }, { id: 'i', direction: 'in', by: 1, operator: '&lt;', threshold: 30 }], ...over });
const has = (list, code) =&gt; list.some((p) =&gt; p.code === code);
const tests = [
  ['billsCompute: VM running tính tiền máy', () =&gt; m.billsCompute('VM running') === true],
  ['billsCompute: VM stopped (tắt trong hệ điều hành) VẪN tính tiền máy', () =&gt; m.billsCompute('VM stopped') === true],
  ['billsCompute: VM deallocated thì không tính tiền máy', () =&gt; m.billsCompute('VM deallocated') === false],
  ['autoscale: vmss-web (ngưỡng 70/30, min 2) không có phát hiện nào', () =&gt; m.autoscaleProblems(plan.autoscale[0]).length === 0],
  ['autoscale: default 1 nhỏ hơn minimum 2 ⇒ DEFAULT_OUT_OF_RANGE', () =&gt; has(m.autoscaleProblems(plan.autoscale[1]), 'DEFAULT_OUT_OF_RANGE')],
  ['autoscale: ngưỡng vào 60 (sau khi bớt máy: 60 x 3 / 2 = 90 &gt; 70) ⇒ FLAP_RISK', () =&gt; has(m.autoscaleProblems(plan.autoscale[1]), 'FLAP_RISK')],
  ['autoscale: ngưỡng vào 30 không bị báo FLAP_RISK (30 x 3 / 2 = 45 &lt; 70)', () =&gt; !has(m.autoscaleProblems(plan.autoscale[0]), 'FLAP_RISK')],
  ['autoscale: ngưỡng vào 50 (50 x 3 / 2 = 75 &gt; 70) ⇒ FLAP_RISK', () =&gt; has(m.autoscaleProblems(sc({ rules: [{ id: 'o', direction: 'out', by: 1, operator: '&gt;', threshold: 70 }, { id: 'i', direction: 'in', by: 1, operator: '&lt;', threshold: 50 }] })), 'FLAP_RISK')],
  ['autoscale: chỉ có luật RA ⇒ NO_SCALE_IN', () =&gt; has(m.autoscaleProblems(plan.autoscale[2]), 'NO_SCALE_IN')],
  ['autoscale: minimum 5 &gt; maximum 3 ⇒ MIN_GT_MAX', () =&gt; has(m.autoscaleProblems(sc({ capacity: { minimum: 5, maximum: 3, default: 5 } })), 'MIN_GT_MAX')],
  ['slot: B1 có slot ⇒ SLOT_NEEDS_STANDARD', () =&gt; has(m.slotProblems(plan.webapps[0]), 'SLOT_NEEDS_STANDARD')],
  ['slot: P1V3 (Premium) có slot thì được', () =&gt; !has(m.slotProblems(plan.webapps[1]), 'SLOT_NEEDS_STANDARD')],
  ['slot: S1 có slot thì được', () =&gt; !has(m.slotProblems({ ...plan.webapps[1], sku: 'S1' }), 'SLOT_NEEDS_STANDARD')],
  ['slot: F1 có slot ⇒ SLOT_NEEDS_STANDARD', () =&gt; has(m.slotProblems({ ...plan.webapps[1], sku: 'F1' }), 'SLOT_NEEDS_STANDARD')],
  ['slot: APP_ENV và DATABASE_URL khác nhau theo môi trường mà không dính slot ⇒ SETTING_WILL_TRAVEL', () =&gt; same(m.slotProblems(plan.webapps[0]).filter((p) =&gt; p.code === 'SETTING_WILL_TRAVEL').map((p) =&gt; p.subject).sort(), ['app-labflow-api/APP_ENV', 'app-labflow-api/DATABASE_URL'])],
  ['slot: FLAG_NEW_UI đi theo mã nên KHÔNG dính slot là đúng', () =&gt; !m.slotProblems(plan.webapps[0]).some((p) =&gt; p.subject.endsWith('FLAG_NEW_UI'))],
  ['slot: production không có healthCheckPath ⇒ NO_HEALTH_CHECK', () =&gt; has(m.slotProblems(plan.webapps[0]), 'NO_HEALTH_CHECK')],
  ['slot: app-labflow-docs sạch (không phát hiện nào)', () =&gt; m.slotProblems(plan.webapps[1]).length === 0],
  ['host: web app Node thường ⇒ chỉ app-service', () =&gt; same(m.acceptableHosts({ webApp: true, longRunning: true }), ['app-service'])],
  ['host: việc theo giờ (timer) không container ⇒ functions hoặc container-apps', () =&gt; same(m.acceptableHosts({ trigger: 'timer' }), ['functions', 'container-apps'])],
  ['host: hàng đợi, dồn rồi vắng ⇒ functions hoặc container-apps', () =&gt; m.acceptableHosts({ trigger: 'queue', bursty: true }).includes('functions')],
  ['host: việc hữu hạn trong container ⇒ aci hoặc container-apps', () =&gt; same(m.acceptableHosts({ finite: true, container: true }), ['aci', 'container-apps'])],
  ['host: cần cài driver vào hệ điều hành ⇒ vm', () =&gt; same(m.acceptableHosts({ needsOsAccess: true }), ['vm'])],
  ['host: cần API Kubernetes ⇒ aks (dù là container chạy mãi)', () =&gt; same(m.acceptableHosts({ needsK8sApi: true, container: true, longRunning: true }), ['aks'])],
  ['host: container chạy mãi, không cần Kubernetes ⇒ container-apps', () =&gt; same(m.acceptableHosts({ container: true, longRunning: true }), ['container-apps'])],
  ['host: không đủ thông tin ⇒ [] (để người quyết, không đoán)', () =&gt; same(m.acceptableHosts({}), [])],
  ['job: việc hữu hạn + Always ⇒ RESTART_LOOP', () =&gt; has(m.jobProblems(plan.jobs[0]), 'RESTART_LOOP')],
  ['job: việc hữu hạn + Never là đúng', () =&gt; m.jobProblems(plan.jobs[1]).length === 0],
  ['job: dịch vụ chạy mãi + Never ⇒ NEVER_RESTARTS', () =&gt; has(m.jobProblems({ name: 'x', finite: false, restartPolicy: 'Never' }), 'NEVER_RESTARTS')],
  ['job: dịch vụ chạy mãi + Always là đúng', () =&gt; m.jobProblems(plan.jobs[2]).length === 0],
  ['plan: TAG_MISSING chỉ rg-labflow-batch (thiếu cost) và rg-labflow-legacy (thiếu cả ba)', () =&gt; same(codes('TAG_MISSING'), ['rg-labflow-batch', 'rg-labflow-legacy'])],
  ['plan: STOPPED_STILL_BILLED chỉ vm-ops-cron', () =&gt; same(codes('STOPPED_STILL_BILLED'), ['vm-ops-cron'])],
  ['plan: HOST_MISMATCH chỉ reminder và gateway-mesh', () =&gt; same(codes('HOST_MISMATCH'), ['gateway-mesh', 'reminder'])],
  ['plan: đúng 13 phát hiện, không báo nhầm', () =&gt; m.planProblems(plan).length === 13],
];
let pass = 0;
for (const [name, fn] of tests) {
  let ok = false; let why = '';
  try { ok = Boolean(fn()); } catch (e) { why = &#96; (lỗi: &#36;{e.message})&#96;; }
  if (ok) pass++;
  console.log(&#96;&#36;{ok ? 'ĐẠT' : 'SAI'}  &#36;{name}&#36;{why}&#96;);
}
console.log(&#96;&#36;{pass}/&#36;{tests.length} phép thử đạt&#96;);
process.exit(pass === tests.length ? 0 : 1);</code></pre>
<p><strong>3. <code>report-compute.mjs</code></strong> — prints every finding of a plan (argument 1: the file with your functions; argument 2: the plan file, default <code>compute-plan.json</code>):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// usage: node report-compute.mjs [file hàm] [file kế hoạch] — in mọi phát hiện của kế hoạch (mặc định compute-plan.json)
const file = process.argv[2] ?? './compute.mjs';
const planFile = process.argv[3] ?? './compute-plan.json';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL(planFile, import.meta.url), 'utf8'));
const list = m.planProblems(plan);
console.log(&#96;kế hoạch &#36;{plan.name}: &#36;{list.length} phát hiện&#96;);
for (const p of list) console.log(&#96;  [&#36;{p.code}] &#36;{p.subject}&#36;{p.detail ? ' — ' + p.detail : ''}&#96;);
const by = {};
for (const p of list) by[p.code] = (by[p.code] ?? 0) + 1;
console.log('tổng theo mã: ' + (Object.entries(by).sort().map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ') || '(không có)'));</code></pre>
<p><strong>4. <code>audit-live.mjs</code></strong> — reads the seven JSON files of Part B and reuses your functions:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-live.mjs &lt;thư mục live&gt; [file hàm]  — đọc các tệp JSON do lab-4.sh xuất (mỗi tệp là kết quả một câu --query)
const [dir = 'live', file = './compute.mjs'] = process.argv.slice(2);
const m = await import(pathToFileURL(resolve(file)));
const rd = (f) =&gt; JSON.parse(readFileSync(resolve(dir, f), 'utf8'));
const PER_ENV = (process.env.PER_ENV ?? 'APP_ENV,DATABASE_URL').split(','); // tên cài đặt bạn biết là khác nhau giữa production và staging

const rg = rd('rg.json'), plan = rd('plan.json'), slots = rd('slots.json'), settings = rd('settings.json'), health = rd('health.json'), job = rd('job.json'), vms = rd('vms.json');
const app = {
  name: 'web-app', sku: plan.sku, env: 'production', slots: Array.from({ length: slots }, (_, i) =&gt; &#96;slot&#36;{i + 1}&#96;),
  healthCheckPath: health.healthCheckPath,
  settings: Object.fromEntries(settings.map((s) =&gt; [s.name, { perEnv: PER_ENV.includes(s.name), slot: s.slotSetting === true }])),
};
const found = [];
const missing = m.TAG_KEYS.filter((k) =&gt; !(rg.tags ?? {})[k]);
if (missing.length) found.push({ code: 'TAG_MISSING', subject: rg.name, detail: missing.join(',') });
for (const v of vms) if (v.power === 'VM stopped') found.push({ code: 'STOPPED_STILL_BILLED', subject: v.name });
found.push(...m.slotProblems(app));
found.push(...m.jobProblems({ name: 'aci-job', finite: true, restartPolicy: job.restartPolicy }));
console.log(&#96;audit &#36;{dir}: plan &#36;{plan.sku}, &#36;{slots} slot, &#36;{settings.length} app setting, &#36;{vms.length} VM trong subscription&#96;);
for (const p of found) console.log(&#96;  [&#36;{p.code}] &#36;{p.subject}&#36;{p.detail ? ' — ' + p.detail : ''}&#96;);
console.log(found.length ? &#96;&#36;{found.length} phát hiện&#96; : 'sạch: không phát hiện nào');
process.exit(found.length ? 1 : 0);</code></pre>
<p><strong>5. <code>check-moc4.mjs</code></strong> — checks the Milestone 4 card (needs <code>js-yaml</code>), plus the empty card <code>moc4.yml</code> for you to fill in:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc4.mjs [thẻ] [file hàm]   (mặc định moc4.yml và ./compute.mjs)
const [cardFile = 'moc4.yml', file = './compute.mjs'] = process.argv.slice(2);
const { acceptableHosts, TAG_KEYS } = await import(pathToFileURL(resolve(file)));
const card = yaml.load(readFileSync(cardFile, 'utf8'));
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

need(String(card.topic ?? '').trim().length &gt;= 3, 'topic: ghi tên đề tài của bạn');
const rg = String(card.resourceGroup ?? '');
need(/^rg-[a-z0-9-]+$/.test(rg), 'resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh');
for (const k of TAG_KEYS) need(String((card.tags ?? {})[k] ?? '').trim() !== '', &#96;tags: thiếu "&#36;{k}" (cần đủ &#36;{TAG_KEYS.join(', ')})&#96;);
const comps = card.components ?? [];
need(comps.length &gt;= 3, &#96;components: cần ít nhất 3 thành phần (có &#36;{comps.length})&#96;);
const seen = new Set();
for (const c of comps) {
  need(c.name &amp;&amp; !seen.has(c.name), &#96;thành phần "&#36;{c.name ?? '?'}": thiếu tên hoặc trùng tên&#96;);
  seen.add(c.name);
  const ok = acceptableHosts(c.traits ?? {});
  need(ok.length &gt; 0, &#96;thành phần &#36;{c.name}: traits chưa đủ để chọn chỗ chạy — thêm webApp/trigger/finite/container/needsOsAccess/needsK8sApi&#96;);
  need(ok.length === 0 || ok.includes(c.host), &#96;thành phần &#36;{c.name}: host "&#36;{c.host}" không hợp traits (chấp nhận &#36;{ok.join(' | ')})&#96;);
  need(String(c.why ?? '').trim().length &gt;= 20, &#96;thành phần &#36;{c.name}: why quá ngắn (&gt;= 20 ký tự)&#96;);
}
need(new Set(comps.map((c) =&gt; c.host)).size &gt;= 2, 'components: dùng ít nhất 2 loại chỗ chạy khác nhau (nếu mọi thứ giống nhau, ghi vào README vì sao)');
need(/az group delete/.test(card.cleanup ?? '') &amp;&amp; rg !== '' &amp;&amp; String(card.cleanup).includes(rg), 'cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn');
console.log(&#96;kiểm &#36;{cardFile}&#96;);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT: thẻ Mốc 4 hợp lệ');
process.exit(errors.length ? 1 : 0);</code></pre>
<pre><code class="language-yaml">topic: ""
resourceGroup: ""
tags: {}
components: []
cleanup: ""</code></pre>

<h3>Starter code — run it to see where it is wrong</h3>
<p>This is <code>compute.mjs</code>. The <code>planProblems</code> part at the bottom is already written and gathers the results of the five functions. The five functions marked <code>[SỬA]</code> (Vietnamese for "fix") are wrong on purpose; each is wrong in a familiar way. Create a working folder (for example <code>lab4/</code>) and copy the files of the previous section into it, including this <code>compute.mjs</code>.</p>
<pre><code class="language-javascript">// compute.mjs — bộ kiểm kế hoạch chạy ứng dụng LabFlow (Lab 4). Năm hàm bạn sửa đánh dấu [SỬA]; phần còn lại viết sẵn.
// Mọi quy tắc là quy tắc CỦA LAB (rút từ bài 4.1–4.5), không phải Azure thật — mỗi hàm ghi trang tài liệu nó dựa vào.

export const TAG_KEYS = ['owner', 'env', 'cost'];

// [SỬA 1] trang "States and billing status of Azure Virtual Machines": Running và Stopped (còn cấp phát) đều tính tiền máy; chỉ Deallocated thì không.
export function billsCompute(power) {
  return power === 'VM running';
}

// [SỬA 2] trang autoscale-flapping: sau khi rút máy, số đo dự kiến không được vượt ngưỡng RA, nếu không sẽ lên xuống liên tục.
export function autoscaleProblems(s) {
  const out = [];
  const { minimum, maximum, default: def } = s.capacity;
  if (minimum &gt; maximum) out.push({ code: 'MIN_GT_MAX', subject: s.name });
  const outRules = s.rules.filter((r) =&gt; r.direction === 'out');
  const inRules = s.rules.filter((r) =&gt; r.direction === 'in');
  if (inRules.length === 0) out.push({ code: 'NO_SCALE_IN', subject: s.name });
  if (outRules.length === 0) out.push({ code: 'NO_SCALE_OUT', subject: s.name });
  const lowestOut = Math.min(...outRules.map((r) =&gt; r.threshold));
  for (const r of inRules) {
    if (outRules.length &gt; 0 &amp;&amp; r.threshold &gt;= lowestOut) out.push({ code: 'FLAP_RISK', subject: &#96;&#36;{s.name}/&#36;{r.id}&#96; });
  }
  return out;
}

// [SỬA 3] slot cần plan Standard trở lên; cài đặt khác nhau giữa môi trường phải "dính slot"; production nên có health check.
export const supportsSlots = (sku) =&gt; /^S[123]$/i.test(sku);
export function slotProblems(app) {
  const out = [];
  if ((app.slots ?? []).length &gt; 0 &amp;&amp; !supportsSlots(app.sku)) out.push({ code: 'SLOT_NEEDS_STANDARD', subject: app.name });
  for (const [k, v] of Object.entries(app.settings ?? {})) {
    if (!v.perEnv &amp;&amp; v.slot) out.push({ code: 'SETTING_WILL_TRAVEL', subject: &#96;&#36;{app.name}/&#36;{k}&#96; });
  }
  if (app.env === 'production' &amp;&amp; !app.healthCheckPath) out.push({ code: 'NO_HEALTH_CHECK', subject: app.name });
  return out;
}

// [SỬA 4] bảng chọn chỗ chạy của bài 4.3–4.5; trả về DANH SÁCH chỗ chấp nhận được ([] = chưa có luật, cần người quyết).
export function acceptableHosts(t) {
  if (t.needsOsAccess) return ['vm'];
  if (t.container) return ['aci'];
  return ['vm'];
}

// [SỬA 5] trang container-instances-restart-policy: việc hữu hạn mà để Always thì xong lại chạy lại mãi; việc chạy mãi mà để Never thì chết là nằm im.
export function jobProblems(j) {
  const out = [];
  if (j.finite &amp;&amp; j.restartPolicy === 'Never') out.push({ code: 'RESTART_LOOP', subject: j.name });
  return out;
}

// ---------- viết sẵn: gom mọi phát hiện của một kế hoạch ----------
export function planProblems(plan) {
  const out = [];
  for (const [rg, v] of Object.entries(plan.resourceGroups)) {
    const missing = TAG_KEYS.filter((k) =&gt; !(v.tags ?? {})[k]);
    if (missing.length) out.push({ code: 'TAG_MISSING', subject: rg, detail: missing.join(',') });
  }
  for (const vm of plan.vms) if (vm.power === 'VM stopped') out.push({ code: 'STOPPED_STILL_BILLED', subject: vm.name });
  for (const s of plan.autoscale) out.push(...autoscaleProblems(s));
  for (const a of plan.webapps) out.push(...slotProblems(a));
  for (const j of plan.jobs) out.push(...jobProblems(j));
  for (const w of plan.workloads) {
    const ok = acceptableHosts(w.traits);
    if (!ok.includes(w.host)) out.push({ code: 'HOST_MISMATCH', subject: w.name, detail: &#96;đang &#36;{w.host}, chấp nhận &#36;{ok.join('|') || '(chưa có luật)'}&#96; });
  }
  return out;
}</code></pre>
<p>Run the checker on the starter (<code>node check-compute.mjs ./compute.mjs</code>). The authoring machine ran it for real; the result:</p>
<div class="out">ĐẠT  billsCompute: VM running tính tiền máy
SAI  billsCompute: VM stopped (tắt trong hệ điều hành) VẪN tính tiền máy
ĐẠT  billsCompute: VM deallocated thì không tính tiền máy
ĐẠT  autoscale: vmss-web (ngưỡng 70/30, min 2) không có phát hiện nào
SAI  autoscale: default 1 nhỏ hơn minimum 2 ⇒ DEFAULT_OUT_OF_RANGE
SAI  autoscale: ngưỡng vào 60 (sau khi bớt máy: 60 x 3 / 2 = 90 &gt; 70) ⇒ FLAP_RISK
ĐẠT  autoscale: ngưỡng vào 30 không bị báo FLAP_RISK (30 x 3 / 2 = 45 &lt; 70)
SAI  autoscale: ngưỡng vào 50 (50 x 3 / 2 = 75 &gt; 70) ⇒ FLAP_RISK
ĐẠT  autoscale: chỉ có luật RA ⇒ NO_SCALE_IN
ĐẠT  autoscale: minimum 5 &gt; maximum 3 ⇒ MIN_GT_MAX
ĐẠT  slot: B1 có slot ⇒ SLOT_NEEDS_STANDARD
SAI  slot: P1V3 (Premium) có slot thì được
ĐẠT  slot: S1 có slot thì được
ĐẠT  slot: F1 có slot ⇒ SLOT_NEEDS_STANDARD
SAI  slot: APP_ENV và DATABASE_URL khác nhau theo môi trường mà không dính slot ⇒ SETTING_WILL_TRAVEL
ĐẠT  slot: FLAG_NEW_UI đi theo mã nên KHÔNG dính slot là đúng
ĐẠT  slot: production không có healthCheckPath ⇒ NO_HEALTH_CHECK
SAI  slot: app-labflow-docs sạch (không phát hiện nào)
SAI  host: web app Node thường ⇒ chỉ app-service
SAI  host: việc theo giờ (timer) không container ⇒ functions hoặc container-apps
SAI  host: hàng đợi, dồn rồi vắng ⇒ functions hoặc container-apps
SAI  host: việc hữu hạn trong container ⇒ aci hoặc container-apps
ĐẠT  host: cần cài driver vào hệ điều hành ⇒ vm
SAI  host: cần API Kubernetes ⇒ aks (dù là container chạy mãi)
SAI  host: container chạy mãi, không cần Kubernetes ⇒ container-apps
SAI  host: không đủ thông tin ⇒ [] (để người quyết, không đoán)
SAI  job: việc hữu hạn + Always ⇒ RESTART_LOOP
SAI  job: việc hữu hạn + Never là đúng
SAI  job: dịch vụ chạy mãi + Never ⇒ NEVER_RESTARTS
ĐẠT  job: dịch vụ chạy mãi + Always là đúng
ĐẠT  plan: TAG_MISSING chỉ rg-labflow-batch (thiếu cost) và rg-labflow-legacy (thiếu cả ba)
ĐẠT  plan: STOPPED_STILL_BILLED chỉ vm-ops-cron
SAI  plan: HOST_MISMATCH chỉ reminder và gateway-mesh
SAI  plan: đúng 13 phát hiện, không báo nhầm
15/34 phép thử đạt
exit 1</div>
<p>Nineteen of thirty-four tests fail. Look at the <em>kind</em> of mistake, not only the count: <code>billsCompute</code> treats "stopped" as free (exactly the billing trap of lesson 4.1); <code>acceptableHosts</code> answers "VM" for everything; <code>jobProblems</code> flags a job that is actually <em>right</em>.</p>

<h3>Hints — one layer at a time, try first</h3>
<p>Open tier 1 when stuck, then 2, then 3. Each tier is closer to the solution.</p>
<table>
<thead><tr><th>Function</th><th>Tier 1 — a direction</th><th>Tier 2 — the rule/formula</th><th>Tier 3 — almost the solution</th></tr></thead>
<tbody>
<tr><td><code>billsCompute</code></td><td>There are <em>three</em> states but only <em>one</em> state stops the compute charge. Re-read the <code>az vm stop --help</code> result below.</td><td>If the machine still "holds" the hardware, it still bills.</td><td>Return <code>true</code> for <code>VM running</code> and <code>VM stopped</code>; <code>false</code> for <code>VM deallocated</code>.</td></tr>
<tr><td><code>autoscaleProblems</code></td><td>Ask: after <em>removing</em> one machine, what percentage does the old load show on fewer machines?</td><td>The total load stays the same: projected metric after removal = scale-in threshold × (n + by) / n, where n is <code>minimum</code>. Compare with the lowest scale-out threshold.</td><td>If that number is greater than the lowest scale-out threshold, report <code>FLAP_RISK</code>. Do not forget to check that <code>default</code> lies in [min, max].</td></tr>
<tr><td><code>slotProblems</code></td><td>Which pricing tiers have slots? Re-read the limits table in lesson 4.3: Standard, Premium, Isolated.</td><td>Use one regular expression for S1–S3, the P family (P1V3, P0V3…) and the I family.</td><td>Report when <code>perEnv</code> is <code>true</code> and <code>slot</code> is <code>false</code> (do not invert it).</td></tr>
<tr><td><code>acceptableHosts</code></td><td>Order the rules "hard conditions first": needs the operating system, needs Kubernetes, then how it is triggered.</td><td>Timer/queue trigger → Functions (Container Apps if it is already a container); finite work in a container → ACI or Container Apps; web app → App Service.</td><td>If no rule matches, return <code>[]</code>.</td></tr>
<tr><td><code>jobProblems</code></td><td>A finite job is one that "runs and is done". Which policy makes it run again forever?</td><td>Lesson 4.5: <code>Always</code> restarts whenever the process exits, even on success.</td><td>Finite + <code>Always</code> ⇒ <code>RESTART_LOOP</code>; long-running + <code>Never</code> ⇒ <code>NEVER_RESTARTS</code>.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the test to make it green instead of fixing the function.</strong> When a test is red, it is tempting to open <code>check-compute.mjs</code> and change the expected number. Read the test name as a question about <em>fact</em> ("does VM stopped still bill compute?"); if you are not sure of the answer, run <code>az vm stop --help</code> and read the second line before touching the test. The checker is the assignment, not the thing to edit.</p></div>

<h3>Let the CLI say what the checker relies on, for real</h3>
<p>This step needs no Azure account: <code>az … --help</code> only reads descriptions that ship inside the tool. The authoring machine ran it with Azure CLI 2.93.0 (and an empty configuration folder, not signed in) and extracted the relevant lines. Your machine may print slightly different text if your CLI version differs.</p>
<pre><code class="language-bash">az vm stop --help
az vm deallocate --help
az vm list --help            # look for --show-details
az webapp config appsettings set --help   # look for --slot-settings
az container create --help   # look for --restart-policy
az group delete --help       # look for --no-wait and --yes</code></pre>
<div class="out">== az vm list
--show-details -d : Show public ip address, FQDN, and power states. command will run slow.
== az webapp config appsettings set
--settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. See https://go.microsoft.com/fwlink/?linkid=2219923 for more information on file format and editing app s
--slot-settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. Given setting are added to the configuration and marked as Deployment slot setting by default.
== az container create
--restart-policy : Restart policy for all containers within the container group. Allowed values: Always, Never, OnFailure.
== az group delete
--no-wait : Do not wait for the long-running operation to finish.
--yes -y : Do not prompt for confirmation.
== az vm stop
Command az vm stop : Power off (stop) a running VM. The VM will continue to be billed. To avoid this, you can deallocate the VM through "az vm
== az vm deallocate
Command az vm deallocate : Deallocate a VM so that computing resources are no longer allocated (charges no longer apply). The status will change from 'Stopped' to 'Stopped (Deallocated)'.</div>
<p>Read three places carefully: <code>az vm stop</code> says plainly "The VM will continue to be billed" (the basis of function 1); <code>--slot-settings</code> says "marked as Deployment slot setting" (the basis of function 3); <code>--restart-policy</code> has three values <code>Always</code>, <code>Never</code>, <code>OnFailure</code> (the basis of function 5).</p>

<h3>The report on the solution: thirteen findings, ten codes</h3>
<p>After fixing the five functions (the solution is at the end of the lesson), run <code>node report-compute.mjs ./compute.mjs</code>. The result below is from <code>compute.solution.mjs</code> run for real on the authoring machine; yours must come out <em>exactly</em> like this:</p>
<div class="out">kế hoạch labflow-compute: 13 phát hiện
  [TAG_MISSING] rg-labflow-batch — cost
  [TAG_MISSING] rg-labflow-legacy — owner,env,cost
  [STOPPED_STILL_BILLED] vm-ops-cron
  [DEFAULT_OUT_OF_RANGE] vmss-batch
  [FLAP_RISK] vmss-batch/vao-cpu-gan
  [NO_SCALE_IN] vmss-nobrake
  [SLOT_NEEDS_STANDARD] app-labflow-api
  [SETTING_WILL_TRAVEL] app-labflow-api/APP_ENV
  [SETTING_WILL_TRAVEL] app-labflow-api/DATABASE_URL
  [NO_HEALTH_CHECK] app-labflow-api
  [RESTART_LOOP] import-sensors
  [HOST_MISMATCH] reminder — đang vm, chấp nhận functions|container-apps
  [HOST_MISMATCH] gateway-mesh — đang container-apps, chấp nhận aks
tổng theo mã: DEFAULT_OUT_OF_RANGE=1 FLAP_RISK=1 HOST_MISMATCH=2 NO_HEALTH_CHECK=1 NO_SCALE_IN=1 RESTART_LOOP=1 SETTING_WILL_TRAVEL=2 SLOT_NEEDS_STANDARD=1 STOPPED_STILL_BILLED=1 TAG_MISSING=2</div>
<p>The unfixed starter reports a very different list: it misses a lot and also raises four false alarms about things that are fine (<code>api</code>, <code>sensor-ingest</code>, <code>report-weekly</code>, <code>app-labflow-docs</code>). Run for real on the authoring machine:</p>
<div class="out">kế hoạch labflow-compute: 11 phát hiện
  [TAG_MISSING] rg-labflow-batch — cost
  [TAG_MISSING] rg-labflow-legacy — owner,env,cost
  [STOPPED_STILL_BILLED] vm-ops-cron
  [NO_SCALE_IN] vmss-nobrake
  [SLOT_NEEDS_STANDARD] app-labflow-api
  [NO_HEALTH_CHECK] app-labflow-api
  [SLOT_NEEDS_STANDARD] app-labflow-docs
  [RESTART_LOOP] report-weekly
  [HOST_MISMATCH] api — đang app-service, chấp nhận vm
  [HOST_MISMATCH] sensor-ingest — đang functions, chấp nhận vm
  [HOST_MISMATCH] gateway-mesh — đang container-apps, chấp nhận aci
tổng theo mã: HOST_MISMATCH=3 NO_HEALTH_CHECK=1 NO_SCALE_IN=1 RESTART_LOOP=1 SLOT_NEEDS_STANDARD=2 STOPPED_STILL_BILLED=1 TAG_MISSING=2</div>
<p>Use the table below to see which lesson each code belongs to and what to do (read in priority order):</p>
<table>
<thead><tr><th>Code</th><th>Where in the plan</th><th>Why it matters</th><th>The fix</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td><code>STOPPED_STILL_BILLED</code></td><td>vm-ops-cron</td><td>Shut down in the OS, still billed for compute every hour</td><td><code>az vm deallocate</code></td><td>4.1</td></tr>
<tr><td><code>RESTART_LOOP</code></td><td>import-sensors</td><td>A one-off import that restarts forever, burning per-second billing and writing duplicate data</td><td>Change to <code>OnFailure</code> or <code>Never</code></td><td>4.5</td></tr>
<tr><td><code>SLOT_NEEDS_STANDARD</code></td><td>app-labflow-api</td><td>A B1 plan has no slots: the swap plan cannot be carried out</td><td>Move to Standard (S1) or drop the slot from the plan</td><td>4.3</td></tr>
<tr><td><code>SETTING_WILL_TRAVEL</code> ×2</td><td>APP_ENV, DATABASE_URL</td><td>After a swap, production may hold staging's connection string</td><td><code>--slot-settings</code></td><td>4.3</td></tr>
<tr><td><code>FLAP_RISK</code>, <code>DEFAULT_OUT_OF_RANGE</code>, <code>NO_SCALE_IN</code></td><td>vmss-batch, vmss-nobrake</td><td>Goes up and down repeatedly; default outside the range; only knows how to add machines, never remove</td><td>Lower the scale-in threshold, fix the default, add a scale-in rule</td><td>4.2</td></tr>
<tr><td><code>HOST_MISMATCH</code> ×2</td><td>reminder, gateway-mesh</td><td>An hourly job on a VM that runs all day; needs the Kubernetes API but picked Container Apps</td><td>Functions timer; AKS (lesson 5.2)</td><td>4.4, 4.5</td></tr>
<tr><td><code>NO_HEALTH_CHECK</code>, <code>TAG_MISSING</code> ×2</td><td>app-labflow-api, two resource groups</td><td>A failing instance still receives requests (health check can only remove an instance when the plan has ≥ 2 instances); nobody knows who pays</td><td>Set <code>healthCheckPath</code>; add owner/env/cost tags</td><td>4.3, 1.5</td></tr>
</tbody>
</table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The meter is running</div><div class="lz-nsub">STOPPED_STILL_BILLED, RESTART_LOOP: money lost every hour, fix first.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Breaks when you change versions</div><div class="lz-nsub">SLOT_NEEDS_STANDARD, SETTING_WILL_TRAVEL: only shows on swap, which is exactly when nobody wants to see it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Breaks when load changes</div><div class="lz-nsub">FLAP_RISK, NO_SCALE_IN, DEFAULT_OUT_OF_RANGE: only shows when users arrive.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Wrong host, missing labels</div><div class="lz-nsub">HOST_MISMATCH, NO_HEALTH_CHECK, TAG_MISSING: nothing explodes now, but it costs money and effort later.</div></div></div>
</div>

<h3>Part B — check on your own account</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: account, budget and alert already set, <code>az login</code> done, the right subscription selected. A Standard plan is billed for as long as it exists, so do it in one sitting and clean up right away (see the cleanup section below). Prices change by region and over time: read the official pricing page, the lesson does not copy numbers.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Build</span><span class="lz-d">Resource group (with tags), plan S1, web app, staging slot, one ACI job set to <code>Never</code>.</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Set it wrong on purpose</span><span class="lz-d"><code>APP_ENV</code> goes into <code>--settings</code> (not a slot setting) and no health check yet.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Export</span><span class="lz-d">Seven <code>--query</code> commands write seven JSON files into a <code>live/</code> folder.</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Catch and fix</span><span class="lz-d"><code>audit-live.mjs</code> prints findings; fix them with <code>--slot-settings</code> and a health check; run again until clean.</span></div>
</div>
<p>The lab script (<code>lab-4.sh</code>, passed through <code>shellcheck</code>; the result is in the cleanup section). Set <code>SUFFIX</code> (a short lowercase string of your own) and <code>RUNTIME</code> (taken from <code>az webapp list-runtimes --os linux</code>) before running:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 4 — Phần B: dựng một bản nhỏ của LabFlow trên tài khoản Azure của BẠN, rồi để audit-live.mjs đọc trạng thái thật.
# TỐN TIỀN THẬT khi plan Standard còn chạy — dọn bằng lab-4-down.sh. Cần: az login, đã đặt ngân sách + cảnh báo (bài 0.1).
# Chạy bằng bash (macOS/Linux, hoặc WSL/Git Bash trên Windows) trong thư mục chứa audit-live.mjs và compute.mjs.
set -euo pipefail

RG="rg-labflow-lab4"
LOC="&#36;{LOC:-southeastasia}"            # vùng bạn được phép dùng
PLAN="plan-labflow-lab4"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là chuỗi chữ thường ngắn của bạn, ví dụ SUFFIX=cuong01}"
APP="labflow-lab4-&#36;{SUFFIX}"           # tên web app phải DUY NHẤT toàn cầu
RUNTIME="&#36;{RUNTIME:?đặt RUNTIME từ kết quả az webapp list-runtimes --os linux, dạng NODE:&lt;phiên bản&gt;}"
JOB="job-lab4"

# 1) Resource group riêng, đủ ba tag
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) Plan Standard S1 (slot cần Standard trở lên) + web app + slot staging
az appservice plan create --resource-group "$RG" --name "$PLAN" --sku S1 --is-linux
az webapp create --resource-group "$RG" --plan "$PLAN" --name "$APP" --runtime "$RUNTIME"
az webapp deployment slot create --resource-group "$RG" --name "$APP" --slot staging --configuration-source "$APP"

# 3) CỐ Ý đặt sai trước: APP_ENV vào --settings (không dính slot) để audit bắt được
az webapp config appsettings set --resource-group "$RG" --name "$APP" --settings APP_ENV=production

# 4) Một việc hữu hạn trên ACI, restart-policy Never
az container create --resource-group "$RG" --name "$JOB" &#92;
  --image mcr.microsoft.com/azuredocs/aci-wordcount:latest &#92;
  --os-type Linux --cpu 1 --memory 1.5 &#92;
  --environment-variables NumWords=3 MinLength=5 --restart-policy Never

# 5) Xuất trạng thái THẬT ra thư mục live/ (mỗi tệp là kết quả của một câu --query)
mkdir -p live
az group show --name "$RG" --query "{name:name,tags:tags}" --output json &gt; live/rg.json
az appservice plan show --resource-group "$RG" --name "$PLAN" --query "{sku:sku.name}" --output json &gt; live/plan.json
az webapp deployment slot list --resource-group "$RG" --name "$APP" --query "length(@)" --output json &gt; live/slots.json
az webapp config appsettings list --resource-group "$RG" --name "$APP" --query "[].{name:name,slotSetting:slotSetting}" --output json &gt; live/settings.json
az webapp config show --resource-group "$RG" --name "$APP" --query "{healthCheckPath:healthCheckPath}" --output json &gt; live/health.json
az container show --resource-group "$RG" --name "$JOB" --query "{restartPolicy:restartPolicy}" --output json &gt; live/job.json
az vm list --show-details --query "[].{name:name,rg:resourceGroup,power:powerState}" --output json &gt; live/vms.json

# 6) Audit
node audit-live.mjs live ./compute.mjs</code></pre>
<div class="callout warn"><p><strong>If you hit a quota or region error.</strong> Azure for Students and free-trial accounts are often limited to certain regions, or have a quota of zero for Linux S1 plans, so <code>az appservice plan create</code> may fail with a quota/region error halfway through, after the resource group was already created in step 1. Do this in order: (1) run <code>bash lab-4-down.sh</code> (the script is in the Cleanup section below) to remove the half-built resource group (it skips if the group does not exist); (2) try another region your account is allowed to use, for example <code>LOC=eastasia bash lab-4.sh</code> (wait until <code>az group exists --name rg-labflow-lab4</code> prints <code>false</code> first; on Azure for Students the allowed regions are in the portal under Policy → Assignments → "Allowed resource deployment regions" → Parameters; <code>az account list-locations</code> does not show that limit); (3) or request a quota increase on the Quotas page in the portal; (4) if it still fails, <strong>skip Part B</strong> and write the reason into the README (the error message, the regions you tried). The rubric allows "say clearly why you did not do it", so a reasoned skip is not marked wrong; you can still practise the audit on the sample data right below.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> each <code>az … create</code> prints a JSON block describing the resource just created; creating the plan, web app and slot may run for a while. The <code>live/</code> folder holds seven small JSON files: <code>slots.json</code> contains a single number (the slot count, here <code>1</code>), <code>settings.json</code> is an array of <code>name</code>/<code>slotSetting</code> pairs, and right now <code>APP_ENV</code> has <code>slotSetting</code> set to <code>false</code> because we set it with <code>--settings</code> on purpose. <code>health.json</code> has <code>healthCheckPath</code> as <code>null</code> if you have not set it. The last line of the script (<code>node audit-live.mjs</code>) prints at least two findings: <code>SETTING_WILL_TRAVEL</code> for <code>APP_ENV</code> and <code>NO_HEALTH_CHECK</code>. <strong>Done when:</strong> you see both codes coming from the data of your own account. <strong>Limit to know:</strong> Part B only checks that the <em>settings are present</em> (<code>healthCheckPath</code> is set, <code>slotSetting</code> is right), not that they <em>take effect</em>: the S1 plan here has 1 instance, and App Service only removes an unhealthy instance when the plan has 2 or more instances, so the health check here removes nothing. For a real effect the plan needs ≥ 2 instances (<code>az appservice plan update --number-of-workers 2</code>, which costs more).</p></div>
<p>Before you build anything you can still watch the program run: two hand-written sample folders show the "before" and "after" of the fix. This is <code>audit-live.mjs</code> run for real on the authoring machine over that sample data (remember: the data is hand-written, the program is real). Before the fix:</p>
<div class="out">audit live.sample-truoc: plan S1, 1 slot, 2 app setting, 2 VM trong subscription
  [STOPPED_STILL_BILLED] vm-cu-quen-tat
  [SETTING_WILL_TRAVEL] web-app/APP_ENV
  [NO_HEALTH_CHECK] web-app
3 phát hiện
exit 1</div>
<p>Fix the two things on your own account:</p>
<pre><code class="language-bash">APP="labflow-lab4-&lt;your SUFFIX&gt;"   # same name as in lab-4.sh
az webapp config appsettings set --resource-group rg-labflow-lab4 --name "$APP" --slot-settings APP_ENV=production
az webapp config set --resource-group rg-labflow-lab4 --name "$APP" --generic-configurations healthCheckPath=/healthz
# export the two files again, then audit again
az webapp config appsettings list --resource-group rg-labflow-lab4 --name "$APP" --query "[].{name:name,slotSetting:slotSetting}" --output json &gt; live/settings.json
az webapp config show --resource-group rg-labflow-lab4 --name "$APP" --query "{healthCheckPath:healthCheckPath}" --output json &gt; live/health.json
node audit-live.mjs live ./compute.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after the first command, <code>settings.json</code> has <code>APP_ENV</code> with <code>slotSetting</code> set to <code>true</code>. The second command sets the site-config property <code>healthCheckPath</code> through <code>--generic-configurations</code> (property name as in lesson 4.3; if your CLI refuses it, set it in the portal under the web app's Health check page and rerun the <code>az webapp config show</code> command). <strong>Done when:</strong> the last audit line prints "sạch: không phát hiện nào" (Vietnamese for "clean: no findings"; if <code>STOPPED_STILL_BILLED</code> remains, that is a real VM in your subscription sitting in the Stopped state: a genuine finding, so <code>az vm deallocate</code> it). The hand-written "after" sample looks like this:</p></div>
<div class="out">audit live.sample-sau: plan S1, 1 slot, 2 app setting, 1 VM trong subscription
sạch: không phát hiện nào
exit 0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the audit only catches settings you <em>declared</em> as per-environment.</strong> <code>audit-live.mjs</code> reads a list of names from the <code>PER_ENV</code> environment variable (default <code>APP_ENV,DATABASE_URL</code>). It does not know that your <code>PAYMENT_API_KEY</code> differs between production and staging unless you say so. A "clean" result with an incomplete list is a false clean. How to avoid it: every time you add a setting, ask "does this value differ in staging?"; if yes, add the name to <code>PER_ENV</code> and set it with <code>--slot-settings</code> from the start.</p></div>

<h3>🛠 Project Milestone 4 — hand in the "which component runs where" map for your topic</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 (a self-chosen topic follows the same requirements; if one does not fit, write in the README which part of your topic practises that skill instead). The table below says, for each suggested topic, the usual components and a sensible host. It is a <em>suggestion</em>, not the answer: your topic may differ.</p>
<table>
<thead><tr><th>Topic</th><th>Components and suggested hosts</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>Booking API → App Service with a slot; a lab-room reminder every morning → Functions timer; importing the equipment list from a CSV once → ACI; sensor readings that arrive in bursts and lulls → Functions queue</td></tr>
<tr><td>Library API</td><td>Borrow/return API → App Service; due-date reminders as a scheduled job → Functions timer; importing the opening catalogue → ACI</td></tr>
<tr><td>Small online shop</td><td>Web and API → App Service; order processing from a queue → Functions queue; weekly revenue report → a timer means Functions; run once or by hand means ACI (<code>finite: true, container: true</code>)</td></tr>
<tr><td>Assignment submission and grading</td><td>Submission API → App Service; grading in a container that reads from a queue → Container Apps; recomputing the whole class's marks once → ACI</td></tr>
<tr><td>Your team's SWP391 project</td><td>Spring Boot (JAR) → App Service; anything else your team adds: state which kind it is (web, scheduled, queue, one-off)</td></tr>
<tr><td>Self-chosen</td><td>List at least three components; for each, say how it is triggered (a caller, the clock, a message in a queue, run once) and whether it runs forever or stops when done</td></tr>
</tbody>
</table>
<p><strong>A note on filling in <code>traits</code>:</strong> ACI has no scheduler of its own, so <code>trigger: timer</code> with <code>host: aci</code> makes <code>check-moc4</code> report that the host does not fit the traits. A job with a schedule (timer) → Functions; a job that runs once or when you press go → ACI with <code>finite: true, container: true</code> (no <code>trigger</code>). To run ACI on a schedule something else has to call it (for example a timer Function running <code>az container start</code>), and then that scheduling component is the timer.</p>
<p><strong>Requirements of the milestone:</strong></p>
<ol>
<li>A <code>moc4.yml</code> card for your topic: topic name; resource group name (shaped <code>rg-…</code>); the three tags <code>owner</code>, <code>env</code>, <code>cost</code>; at least 3 components, each with <code>name</code>, <code>traits</code>, <code>host</code>, <code>why</code> (≥ 20 characters); the <code>az group delete</code> cleanup command.</li>
<li>At least 2 different kinds of host in the card. If everything of yours runs on App Service, write in the README why (that can be the right answer, but it must be an answer with a reason).</li>
<li><code>check-moc4.mjs</code> prints "ĐẠT" (Vietnamese for "passed"). The authoring machine ran it for real on a sample card (topic "School library", deliberately different from LabFlow):</li>
</ol>
<pre><code class="language-yaml">topic: Thư viện trường (mượn trả, nhắc hạn)
resourceGroup: rg-thuvien-lab4
tags: { owner: cuong, env: lab, cost: hoc }
components:
  - name: api
    traits: { webApp: true, longRunning: true }
    host: app-service
    why: API Node chạy mãi cần phản hồi ngay, cần slot staging để thử bản mới trước khi đổi
  - name: nhac-han
    traits: { trigger: timer }
    host: functions
    why: mỗi sáng gửi nhắc hạn trả sách, vài chục dòng mã, không đáng giữ một máy chạy cả ngày
  - name: nhap-sach-csv
    traits: { finite: true, container: true }
    host: aci
    why: nhập một tệp CSV đầu kỳ rồi dừng, trả tiền theo giây, xong thì xoá
cleanup: az group delete --name rg-thuvien-lab4 --yes --no-wait</code></pre>
<div class="out">kiểm moc4.example.yml
ĐẠT: thẻ Mốc 4 hợp lệ
exit 0</div>
<p>An empty card (like the <code>moc4.yml</code> you receive) is caught everywhere:</p>
<div class="out">kiểm moc4.yml
  - topic: ghi tên đề tài của bạn
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "owner" (cần đủ owner, env, cost)
  - tags: thiếu "env" (cần đủ owner, env, cost)
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - components: cần ít nhất 3 thành phần (có 0)
  - components: dùng ít nhất 2 loại chỗ chạy khác nhau (nếu mọi thứ giống nhau, ghi vào README vì sao)
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 8 lỗi
exit 1</div>
<p>And here is a sloppy card: a web app deliberately placed on <code>vm</code>, the reason "vì quen" (Vietnamese for "out of habit"), two components with the same name, no <code>cost</code> tag, a resource group name that breaks the pattern:</p>
<div class="out">kiểm moc4.bad.yml
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - components: cần ít nhất 3 thành phần (có 2)
  - thành phần web: host "vm" không hợp traits (chấp nhận app-service)
  - thành phần web: why quá ngắn (&gt;= 20 ký tự)
  - thành phần "web": thiếu tên hoặc trùng tên
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 7 lỗi
exit 1</div>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>node check-compute.mjs ./compute.mjs</code> prints <code>34/34 phép thử đạt</code> (exit 0)</li><li><code>node check-moc4.mjs moc4.yml ./compute.mjs</code> prints "ĐẠT: thẻ Mốc 4 hợp lệ"</li><li>You can explain why each component sits where it sits, and say when you would move it elsewhere</li></ul></div>
<p><strong>📤 Submit:</strong> the repository link and the commit/tag of this milestone (the repo contains both <code>package.json</code> and <code>package-lock.json</code>, so the pipeline's <code>npm ci</code> can run); a screenshot of the two result lines above; (if you did Part B) a screenshot of the <code>audit-live.mjs</code> result from your own account, with every subscription name/ID removed. Paste the link into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>Part C — let the pipeline check again</h3>
<p>If you have not done Part C of the earlier labs, simply create a new file with the steps you do have. Add two steps for this lab. This is <code>azure-pipelines.yml</code> (its syntax was read back by <code>js-yaml</code> below; the pipeline has not run on Azure DevOps in this lesson, you need the organization from lesson 0.1):</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

steps:
  - task: UseNode@1
    inputs:
      version: '22.x'
  - script: npm ci
    displayName: Install js-yaml from the lock file
  - script: node check-compute.mjs ./compute.mjs
    displayName: Lab 4 rules
  - script: node check-moc4.mjs moc4.yml ./compute.mjs
    displayName: Milestone 4 card</code></pre>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci  (Install js-yaml from the lock file)
step 3: node check-compute.mjs ./compute.mjs  (Lab 4 rules)
step 4: node check-moc4.mjs moc4.yml ./compute.mjs  (Milestone 4 card)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> after you push to the repo and run the pipeline, every <code>displayName</code> step above shows a green line; the two new steps are "Lab 4 rules" and "Milestone 4 card". If you submit an unfixed <code>compute.mjs</code>, the "Lab 4 rules" step goes red and the log prints lines starting with <code>SAI</code> (Vietnamese for "wrong"). <strong>Done when:</strong> the repo contains both <code>package.json</code> and <code>package-lock.json</code> (the <code>npm ci</code> step needs them), the pipeline is green on both steps, or you write the reason it could not run into the card (for example a new organization may not yet have been granted permission to run Microsoft-hosted agents: check the official Azure DevOps page before concluding). Lesson 9.2 teaches pipeline syntax in more depth.</p></div>

<h3>Clean up and close Milestone 4</h3>
<p>Everything in Part B lives in one resource group, so one command cleans it up. Save it as <code>lab-4-down.sh</code> (both scripts passed <code>shellcheck</code>; the result was run for real):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn Lab 4: một lệnh xoá cả resource group (plan, web app, slot, container group bên trong).
# Cũng dùng được để dọn phần dựng dở khi lab-4.sh lỗi quota/vùng giữa chừng; nhóm chưa có thì bỏ qua.
set -euo pipefail
RG="rg-labflow-lab4"
if [ "$(az group exists --name "$RG")" = "true" ]; then
  az group delete --name "$RG" --yes --no-wait
else
  echo "Không có resource group $RG, không cần dọn."
fi
az group exists --name "$RG"</code></pre>
<div class="out">shellcheck 0.11.0 lab-4.sh lab-4-down.sh
exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the delete command returns at once (<code>--no-wait</code>), and a few minutes later <code>az group exists --name rg-labflow-lab4</code> prints <code>false</code>. <strong>Done when:</strong> the check prints <code>false</code> <em>and</em> in the portal, Cost Management lists no service from the lab; <code>live/</code> is not in a folder you are about to <code>git add</code>.</p></div>

<h3>Marking scheme (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How it is marked</th></tr></thead>
<tbody>
<tr><td><code>billsCompute</code> and <code>jobProblems</code> correct (their tests pass)</td><td>1</td><td>Run <code>check-compute.mjs</code></td></tr>
<tr><td><code>autoscaleProblems</code> correct, and you can recompute one <code>FLAP_RISK</code> example by hand</td><td>2</td><td>Tests pass + you write the calculation (60 × 3 ÷ 2) in the README</td></tr>
<tr><td><code>slotProblems</code> correct, with no false alarm on FLAG_NEW_UI</td><td>1.5</td><td>Tests pass</td></tr>
<tr><td><code>acceptableHosts</code> returns <code>[]</code> when no rule applies (no guessing)</td><td>1.5</td><td>Tests pass</td></tr>
<tr><td>Exactly 13 findings on the original plan; your fixed plan has 0 findings and you can explain the order of the fixes</td><td>1</td><td><code>report-compute.mjs</code> on your plan</td></tr>
<tr><td>Part B: you saw <code>SETTING_WILL_TRAVEL</code> and fixed it until clean, and cleaned up the resource group (or say clearly why you did not do it)</td><td>1</td><td>Before/after audit screenshots + <code>az group exists</code> printing <code>false</code></td></tr>
<tr><td>Milestone 4: the card passes <code>check-moc4.mjs</code>, and each <code>why</code> gives a concrete reason from your topic (not a generic one)</td><td>2</td><td>Read the card</td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Add a new code.</strong> Write <code>FUNCTION_TOO_LONG</code>: a Functions workload with a <code>durationSeconds</code> in its <code>traits</code> that is longer than the limit of the hosting plan you chose (read the limit on the official page of that plan, not from memory). Put the source and the date you read it in a comment.</li>
<li><strong>Run the checker on a real subscription, read-only.</strong> Write a script that runs <code>az vm list --show-details</code> and <code>az group list</code> on a subscription where you only have the <em>Reader</em> role (for example a class subscription, if your lecturer allows it), exports JSON and reuses <code>billsCompute</code> + <code>TAG_KEYS</code>. This is a real intern job in the second week.</li>
<li><strong>Simulate a week's cost.</strong> Reuse the idea of lesson 4.1 (168 hours per week): add on/off hours for each VM to the plan and compute "hours billed for compute". Use no unit prices; compare hours only.</li>
<li><strong>Policy instead of reminders.</strong> Read lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Governance</a> and write (no need to run it) an Azure Policy idea that makes <code>TAG_MISSING</code> impossible from the start instead of detecting it afterwards.</li>
</ul>

<h3>Compared with cuongthai.com — and when you do not need this yet</h3>
<p>cuongthai.com today runs on one VPS: Docker Compose holds the web, the API, PostgreSQL and Redis; images are built on the home machine, the VPS pulls and swaps them; <code>deploy-nha.sh</code> is the only deploy door after two incidents where self-starting deploy processes raced each other (03/07 and 06/07/2026). There is no "a stopped VM still bills" in the Azure sense, no slot, no autoscale, and <em>only one</em> post-deploy check: a smoke test that calls the core GET routes and treats any 404 as a failed deploy (added after the incident of 02/07/2026). That is the "one person, one machine" version of <code>NO_HEALTH_CHECK</code>.</p>
<p>The checker in this lab resembles another real incident of cuongthai.com: on 18/08/2026 the wrong Dockerfile was built, the build was green, the push was green, the swap was green, and then the API died with 502 for about seven minutes. The lesson recorded then: "a green build does not mean the image runs". In the same way, <em>a green plan does not mean the infrastructure works</em>: a <code>compute-plan.json</code> that obeys the rules while Azure runs something wrong still happens. That is why Part B exists: it checks real state, not only the drawing.</p>
<p>When do you not yet need slots, autoscale or Functions? When one person deploys, the load fits one machine, and a few seconds of interruption while swapping images is acceptable: one VPS plus a script is still enough, and far simpler. They become worth it when (a) several people deploy and you need a guard rail, (b) the client demands traceability, approval before production and version changes without interruption, (c) the load rises and falls clearly enough that paying for use beats keeping a machine on all day. Being able to say this in an interview shows you pick tools by the problem, not by fashion.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Tags are mandatory, not a reminder.</strong> Every resource group has owner/env/cost; many companies use Azure Policy to block creating resources without tags (lesson 1.5). <code>TAG_MISSING</code> here is the "read the report" version of that.</li>
<li><strong>Interns usually get only Reader or Contributor on one resource group</strong> of the client's subscription. With Reader, <code>az vm list --show-details</code> still works: you can fully do "scan for stopped VMs" without touching anything.</li>
<li><strong>Switching machines off during working hours</strong> is a job for a schedule (automation, or a scheduled pipeline), and it is always <code>deallocate</code>. A dev machine left on 24/7 is a familiar source of "surprise bills" when the budget has no alert.</li>
<li><strong>Change versions through a slot, with approval.</strong> The pipeline deploys to the staging slot, runs the tests, and a person approves before the swap (lesson 9.5). Settings that differ per environment always stick to the slot; a missing one is something code review must catch.</li>
<li><strong>Outsourcing clients often ask for traceability:</strong> which work item, which commit, which version is in production. An infrastructure check in the pipeline is part of that answer (lesson 8.3).</li>
<li><strong>One cleanup command for a lab.</strong> The habit "everything experimental in its own resource group with the tag <code>env=lab</code>" allows deletion in one command and tells everyone else it is throwaway.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "If you shut a VM down with <code>sudo poweroff</code>, does the billing stop?"</strong></p>
<ul>
<li><em>Model answer:</em> Not yet. The machine goes to Stopped but still holds its hardware, so compute is still billed; to stop the compute charge you must deallocate (<code>az vm deallocate</code>). Managed disks keep being billed by size whatever the machine state.</li>
<li><em>Follow-up:</em> "Then why does Azure not deallocate automatically when the OS shuts down?" Stopped keeps the hardware already allocated, so starting again is quick and certain to find room; deallocate returns the hardware, so starting again needs a fresh allocation (which can be slow, or fail for lack of capacity in that region).</li>
<li><em>Common mistake:</em> saying "off means no cost" (true for a laptop, false for a VM), or forgetting that disks still bill.</li>
</ul>
<p><strong>2. (Fresher) "What is a deployment slot for, and which settings should stick to it?"</strong></p>
<ul>
<li><em>Model answer:</em> A slot is a copy of the app with its own hostname to try things before moving them into production; a swap exchanges routing after a warm-up. Settings that differ between environments (connection strings, <code>APP_ENV</code>) must be marked as slot settings so they stay in the slot; settings that travel with the code (feature flags) are not.</li>
<li><em>Follow-up:</em> "What if you forget to mark one?" After a swap production may hold staging's value; roll back by swapping the same two slots again.</li>
<li><em>Common mistake:</em> thinking a swap "copies files"; thinking a Basic plan has slots.</li>
</ul>
<p><strong>3. (1–2 years) "There are three jobs: the main API, a one-off CSV import, and a queue worker that sees bursts and lulls. What do you choose for each, and why?"</strong></p>
<ul>
<li><em>Model answer:</em> The main API → App Service (or Container Apps if it is already a container and needs scaling, with min replicas ≥ 1 to avoid cold starts). The one-off job → ACI (or a Container Apps job), restart policy <code>Never</code>/<code>OnFailure</code>. The queue worker → Functions queue trigger or Container Apps with a queue-based scaling rule.</li>
<li><em>Follow-up:</em> "Why not leave the CSV job on <code>Always</code>?" It would run again as soon as it ends, writing duplicates and burning per-second billing.</li>
<li><em>Common mistake:</em> "VM for everything, out of habit"; not asking "runs forever, or stops when done?".</li>
</ul>
<p><strong>4. (3+ years) "What is autoscale flapping and how do you design thresholds to avoid it?"</strong></p>
<ul>
<li><em>Model answer:</em> Going up and down repeatedly because the scale-in threshold is too close to the scale-out threshold: removing a machine pushes the projected metric above the scale-out threshold, so the system adds a machine again. Design: a wide enough gap between the thresholds, estimate the metric after removal (total load unchanged), a long enough cooldown, and always have a scale-in rule; verify with a load test.</li>
<li><em>Follow-up:</em> "How do you check such a configuration automatically in a pipeline?" A static check of the configuration file (like <code>FLAP_RISK</code> in the lab) in the pull request, plus what-if/plan of Bicep or Terraform from chapter 10, plus a real load test on staging.</li>
<li><em>Common mistake:</em> treating the lab's formula as Azure's algorithm (it is an estimate; Azure has its own flapping check), or ignoring the cooldown.</li>
</ul>

<h3>✅ Reference solution (read only after you've done it)</h3>
<p>This is <code>diff compute.mjs compute.solution.mjs</code> run for real on the authoring machine: lines starting with <code>&lt;</code> are the starter, <code>&gt;</code> the solution. Only the five functions differ (plus the first line of the file):</p>
<div class="out">1c1
&lt; // compute.mjs — bộ kiểm kế hoạch chạy ứng dụng LabFlow (Lab 4). Năm hàm bạn sửa đánh dấu [SỬA]; phần còn lại viết sẵn.
---
&gt; // compute.solution.mjs — LỜI GIẢI của Lab 4. Năm hàm [SỬA] đã sửa; phần còn lại giống compute.mjs.
8c8
&lt;   return power === 'VM running';
---
&gt;   return power === 'VM running' || power === 'VM stopped';
15a16
&gt;   if (def &lt; minimum || def &gt; maximum) out.push({ code: 'DEFAULT_OUT_OF_RANGE', subject: s.name });
22c23,25
&lt;     if (outRules.length &gt; 0 &amp;&amp; r.threshold &gt;= lowestOut) out.push({ code: 'FLAP_RISK', subject: &#96;&#36;{s.name}/&#36;{r.id}&#96; });
---
&gt;     const n = Math.max(1, minimum);
&gt;     const projected = (r.threshold * (n + r.by)) / n; // tải tổng giữ nguyên, bớt &#96;by&#96; máy ở mức nhỏ nhất
&gt;     if (outRules.length &gt; 0 &amp;&amp; projected &gt; lowestOut) out.push({ code: 'FLAP_RISK', subject: &#96;&#36;{s.name}/&#36;{r.id}&#96; });
28c31
&lt; export const supportsSlots = (sku) =&gt; /^S[123]$/i.test(sku);
---
&gt; export const supportsSlots = (sku) =&gt; /^(S[123]|P&#92;d+(m)?v&#92;d|I&#92;d+(m)?v&#92;d)$/i.test(sku);
33c36
&lt;     if (!v.perEnv &amp;&amp; v.slot) out.push({ code: 'SETTING_WILL_TRAVEL', subject: &#96;&#36;{app.name}/&#36;{k}&#96; });
---
&gt;     if (v.perEnv &amp;&amp; !v.slot) out.push({ code: 'SETTING_WILL_TRAVEL', subject: &#96;&#36;{app.name}/&#36;{k}&#96; });
42,43c45,50
&lt;   if (t.container) return ['aci'];
&lt;   return ['vm'];
---
&gt;   if (t.needsK8sApi) return ['aks'];
&gt;   if (t.trigger === 'timer' || t.trigger === 'queue') return t.container ? ['container-apps'] : ['functions', 'container-apps'];
&gt;   if (t.finite &amp;&amp; t.container) return ['aci', 'container-apps'];
&gt;   if (t.webApp) return t.container ? ['app-service', 'container-apps'] : ['app-service'];
&gt;   if (t.container &amp;&amp; t.longRunning) return ['container-apps'];
&gt;   return [];
49c56,57
&lt;   if (j.finite &amp;&amp; j.restartPolicy === 'Never') out.push({ code: 'RESTART_LOOP', subject: j.name });
---
&gt;   if (j.finite &amp;&amp; j.restartPolicy === 'Always') out.push({ code: 'RESTART_LOOP', subject: j.name });
&gt;   if (!j.finite &amp;&amp; j.restartPolicy === 'Never') out.push({ code: 'NEVER_RESTARTS', subject: j.name });</div>
<p>Points worth remembering: (1) <code>acceptableHosts</code> checks the "hard conditions" (operating system, Kubernetes) <em>before</em> looking at how the work is triggered, otherwise an application that needs a driver would be sent to Functions just because it has a timer; (2) <code>FLAP_RISK</code> uses the <em>lowest</em> scale-out threshold, because whichever rule fires first is the one that causes the flapping; (3) the function returns an empty list when it does not know, and <code>planProblems</code> turns "do not know" into a finding instead of staying silent.</p>
<p>The plan after the fixes (<code>11-fix-plan.mjs</code> applies 13 edits and writes <code>compute-plan.fixed.json</code>); run for real on the authoring machine:</p>
<div class="out">trước: 13 phát hiện; sau khi sửa: 0</div>
<div class="out">kế hoạch labflow-compute: 0 phát hiện
tổng theo mã: (không có)</div>
<p>Each finding maps to one edit: add the missing tags, <code>power</code> becomes <code>VM deallocated</code>, <code>default</code> goes back to 2, the scale-in threshold 60 goes back to 30, add a scale-in rule to <code>vmss-nobrake</code>, plan B1 moves to S1 with a health check, two settings become slot settings, <code>import-sensors</code> becomes <code>OnFailure</code>, <code>reminder</code> moves to Functions, <code>gateway-mesh</code> moves to AKS. Note the last decision: moving <code>gateway-mesh</code> to AKS is a decision <em>for a human</em> (does it really need the Kubernetes API?); the checker only says "if you need the Kubernetes API, Container Apps is not enough". If that service mesh does not really need the Kubernetes API, fix its <code>traits</code>, not its <code>host</code>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node check-compute.mjs ./compute.mjs</code> and note how many tests pass before you change anything.</li>
<li>Fix <code>billsCompute</code> and <code>jobProblems</code> (the two shortest functions) and run again: the passing count must go up.</li>
<li>Fix the other three; stop when you see <code>34/34 phép thử đạt</code>. Run <code>node report-compute.mjs ./compute.mjs</code> and compare with the 13 findings above.</li>
<li>Open <code>moc4.yml</code>, fill the card for your topic (3 components), and run <code>node check-moc4.mjs moc4.yml ./compute.mjs</code> until it says "ĐẠT".</li>
</ol><p><strong>Done when:</strong> <code>check-compute.mjs</code> prints <code>34/34 phép thử đạt</code> and <code>check-moc4.mjs</code> prints "ĐẠT: thẻ Mốc 4 hợp lệ".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">deallocate</span><span class="v">The VM state that stops the compute charge; unlike Stopped, it releases the hardware.</span></div>
<div class="kv"><span class="k">flapping</span><span class="v">Autoscale repeatedly adding and removing machines because the scale-out and scale-in thresholds are too close.</span></div>
<div class="kv"><span class="k">deployment slot</span><span class="v">A copy of the app with its own hostname inside the same web app; a swap exchanges it with production.</span></div>
<div class="kv"><span class="k">slot setting</span><span class="v">A setting that stays in the slot during a swap; used for values that differ between environments.</span></div>
<div class="kv"><span class="k">restart policy</span><span class="v">Tells ACI whether to run a container again when it exits: Always, Never, OnFailure.</span></div>
<div class="kv"><span class="k">health check</span><span class="v">A path the platform calls regularly; an instance that fails is removed from the load balancer, but only when the plan has 2 or more instances (with a single instance there is nothing to shift traffic to).</span></div>
<div class="kv"><span class="k">traits</span><span class="v">The flags in the Milestone 4 card (webApp, trigger, finite, container…) used to choose a host.</span></div>
<div class="kv"><span class="k">tag</span><span class="v">A key-value pair attached to a resource; the lab uses owner, env, cost.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Shutting a VM down inside the operating system does not stop the compute charge; only <em>deallocate</em> does, and disks keep being billed.</li>
<li>Version-change and scaling setups break where few people look: settings not stuck to a slot, scale-out/scale-in thresholds too close, a missing scale-in rule.</li>
<li>Choosing a host starts from two questions: "what triggers it?" and "does it run forever or stop when done?"; hard conditions (operating system, Kubernetes API) beat preference.</li>
<li>A checker is only as right as its rules: say which rules are Azure's and which are the lab's, and check real state, not only the drawing.</li>
<li>Keep every experiment in its own tagged resource group and clean up with one <code>az group delete</code>.</li>
<li>One VPS plus a script is still enough for one person with moderate load; this chapter's mechanisms pay off with several people, a client who demands traceability, or load that clearly rises and falls.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Virtual Machines — official documentation</span><span class="lc-sub">Power states, billing and how to stop/deallocate: the basis of <code>billsCompute</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure App Service — official documentation</span><span class="lc-sub">Plans, slots, slot settings, health check: the basis of <code>slotProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — command reference</span><span class="lc-sub">Look up <code>az vm</code>, <code>az webapp</code>, <code>az container</code>, <code>az group</code> and how to use <code>--query</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">AWS and Azure service comparison</span><span class="lc-sub">The official mapping table behind the table at the top of this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Lab và Mốc dự án 4</span>
<h2>Lab 4: để máy đọc kế hoạch chạy ứng dụng của LabFlow và bắt những chỗ sai trước khi bạn trả tiền</h2>
<p class="lead">Lab này gộp năm bài của chương 4 (máy ảo, co giãn, App Service, Functions và Container Apps, ACI) thành một việc giống tuần đầu đi làm: nhận một bản kế hoạch "LabFlow chạy ở đâu trên Azure", viết năm hàm kiểm để máy chỉ ra những chỗ tốn tiền oan, chỗ dễ hỏng, chỗ chọn nhầm nơi chạy. Phần A làm trên máy bạn, không cần tài khoản. Phần B dựng một bản nhỏ trên tài khoản của bạn rồi để bộ kiểm đọc trạng thái thật. Cuối cùng bạn nộp Mốc dự án 4: bản đồ "thành phần nào chạy ở đâu, vì sao" cho đề tài của bạn.</p>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu số đo cảm biến). Sau hai tuần thử nghiệm, nhóm có một thư mục <code>compute-plan.json</code> mô tả mọi thứ đang chạy: ba máy ảo, ba nhóm tự co giãn, hai web app, ba container group và sáu "khối việc". Trưởng nhóm nhắn: "Mai anh họp với khách. Anh không dám nói kế hoạch này ổn. Em viết giúp anh một bộ kiểm: máy đọc kế hoạch và nói chỗ nào đang trả tiền cho thứ không chạy, chỗ nào cấu hình tự cắn mình, chỗ nào chọn nhầm dịch vụ. Chiều anh duyệt."</p>
<p>Liên tưởng đời thường: trước khi một công ty thuê văn phòng, người quản lý toà nhà đi một vòng với bản danh sách. "Phòng này tắt đèn nhưng vẫn thuê nguyên tháng." "Phòng kia lắp máy lạnh tự bật tắt mà ngưỡng đặt sai, cứ bật rồi tắt liên tục." "Việc này chỉ cần mượn phòng họp một giờ mà đang ký hợp đồng cả năm." Bạn viết bộ kiểm là đóng vai người cầm danh sách đó, nhưng để máy đi thay.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết năm hàm kiểm</span><span class="lz-d">Tệp <code>compute.mjs</code>: tính tiền theo trạng thái VM, ngưỡng co giãn, slot và cài đặt, chọn chỗ chạy, chính sách khởi động lại.</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Kiểm đồ thật</span><span class="lz-d">Dựng plan, web app, slot và một việc ACI trên tài khoản của bạn, cố ý đặt sai một cài đặt, xuất trạng thái ra JSON rồi để <code>audit-live.mjs</code> bắt.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 4</span><span class="lz-t">Thẻ <code>moc4.yml</code></span><span class="lz-d">Bản đồ "thành phần nào chạy ở đâu, vì sao" cho đề tài của bạn, qua <code>check-moc4.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Pipeline kiểm lại</span><span class="lz-d">Đẩy lên kho, để Azure Pipelines chạy lại hai bộ kiểm, rồi xoá cả resource group.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-7-lab-4">Cloud AWS — 4.7 Lab chương 4 + câu hỏi phỏng vấn</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">7.4 Chọn: EC2 vs ECS vs EKS vs App Runner</a>: bạn đã từng gom một chương tính toán thành lab và đã đứng trước câu hỏi "chạy ở EC2, ECS, EKS hay App Runner". Câu hỏi hôm nay y hệt, chỉ đổi tên dịch vụ: máy ảo, App Service, Functions/Container Apps, ACI. Bài không dạy lại khái niệm máy ảo hay container; nó chỉ bắt bạn dùng các quy tắc riêng của Azure đã học ở chương 4.</p></div>

<h3>Bạn mang gì từ năm bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở yêu cầu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1 Virtual Machines</a></td><td>Tắt máy <em>trong hệ điều hành</em> hoặc bằng <code>az vm stop</code> chỉ đưa máy về trạng thái <em>Stopped</em> (vẫn giữ phần cứng, vẫn tính tiền máy). Chỉ <code>az vm deallocate</code> (<em>Stopped (deallocated)</em>) mới ngừng tính tiền máy; đĩa vẫn tính.</td><td>1, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">4.2 Sẵn sàng và mở rộng</a></td><td>Luật co giãn nằm ở tài nguyên autoscale riêng, có min/max/default. Ngưỡng RA và VÀO quá sát nhau thì hệ thống lên xuống liên tục (flapping).</td><td>2, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 App Service</a></td><td>Slot cần plan Standard trở lên. Cài đặt khác nhau giữa môi trường phải "dính slot" (<code>--slot-settings</code>), nếu không nó đi theo nội dung khi swap. Health check loại instance hỏng khỏi bộ cân bằng tải.</td><td>3, 6, Phần B</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4 Functions và Container Apps</a></td><td>Trigger timer/queue hợp việc ngắn theo sự kiện; Container Apps cho container chạy mãi không cần cụm; cần API Kubernetes thì AKS.</td><td>4, Mốc 4</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">4.5 Container Instances</a></td><td>ACI hợp việc ngắn, thử nhanh. Restart policy <code>Always</code> (mặc định), <code>Never</code>, <code>OnFailure</code>: việc hữu hạn để <code>Always</code> thì xong lại chạy lại mãi.</td><td>4, 5, Phần B</td></tr>
</tbody>
</table>
<p>Bảng đối chiếu cả chương trong một dòng mỗi dịch vụ (theo bảng so sánh dịch vụ chính thức AWS ↔ Azure trên Microsoft Learn; ghép "gần giống" chứ không "giống hệt"):</p>
<table>
<thead><tr><th>Việc bạn cần</th><th>AWS (bạn đã học)</th><th>Azure (chương 4)</th><th>Chỗ khác đáng nhớ</th></tr></thead>
<tbody>
<tr><td>Máy ảo</td><td>EC2</td><td>Virtual Machines</td><td>Dừng trong OS vẫn tính tiền máy; phải <em>deallocate</em></td></tr>
<tr><td>Nhóm máy tự co giãn</td><td>Auto Scaling group</td><td>VM Scale Sets + autoscale</td><td>Luật nằm ở tài nguyên autoscale riêng</td></tr>
<tr><td>Chạy web app không quản máy</td><td>Elastic Beanstalk</td><td>App Service</td><td>Plan là thứ tính tiền; slot dùng chung VM của plan</td></tr>
<tr><td>Hàm chạy theo sự kiện</td><td>Lambda</td><td>Azure Functions</td><td>Gói hosting quyết định khởi động nguội</td></tr>
<tr><td>Container không cụm</td><td>ECS trên Fargate</td><td>Container Apps (lâu dài) / ACI (việc ngắn)</td><td>ACI gộp "định nghĩa task + cluster" vào một lệnh</td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chạy thật ở máy soạn</span><span class="lz-v">Mọi khối <em>output</em> trong bài này: bộ kiểm Node (<code>check-compute.mjs</code>, <code>audit-live.mjs</code>, <code>check-moc4.mjs</code>), <code>az … --help</code> của Azure CLI 2.93.0, <code>js-yaml</code>, <code>shellcheck</code>. Máy soạn không đăng nhập Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Mô phỏng quy tắc</span><span class="lz-v">Các hàm bạn viết là <em>quy tắc của lab</em> rút từ bài 4.1–4.5, không phải Azure thật: Azure không bắt buộc health check hay tag, và công thức flapping ở dưới là ước lượng của lab, không phải thuật toán nội bộ của Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Lệnh cho bạn gõ</span><span class="lz-v">Mọi lệnh <code>az …</code> chạm tài khoản (Phần B). Bài không bịa kết quả của chúng; sau mỗi khối lệnh có đoạn "Chưa chạy trong bài — trên máy bạn, cần thấy" tả bằng lời.</span></div>
</div>
<div class="note-ct">Hai thư mục <code>live.sample-truoc/</code> và <code>live.sample-sau/</code> là dữ liệu <em>soạn tay</em> theo đúng hình dạng mà các câu <code>--query</code> của Phần B sẽ cho ra; chương trình đọc chúng là thật, nhưng bản thân dữ liệu không phải trích từ một tài khoản Azure nào.</div>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><strong><code>billsCompute(power)</code></strong>: trả <code>true</code> nếu trạng thái nguồn của VM còn tính tiền máy. Ba giá trị đầu vào là chuỗi mà <code>az vm list --show-details</code> trả ở trường <code>powerState</code>: <code>VM running</code>, <code>VM stopped</code>, <code>VM deallocated</code>.</li>
<li><strong><code>autoscaleProblems(setting)</code></strong>: báo <code>MIN_GT_MAX</code>, <code>DEFAULT_OUT_OF_RANGE</code>, <code>NO_SCALE_IN</code>, <code>NO_SCALE_OUT</code> và <code>FLAP_RISK</code> (sau khi bớt máy ở mức nhỏ nhất, số đo dự kiến vượt ngưỡng RA).</li>
<li><strong><code>slotProblems(app)</code></strong>: báo <code>SLOT_NEEDS_STANDARD</code>, <code>SETTING_WILL_TRAVEL</code> (cài đặt khác theo môi trường mà không dính slot) và <code>NO_HEALTH_CHECK</code> (production không có đường health check).</li>
<li><strong><code>acceptableHosts(traits)</code></strong>: từ đặc điểm của một khối việc trả danh sách chỗ chạy chấp nhận được; danh sách rỗng nghĩa là "chưa có luật, để người quyết", không được đoán.</li>
<li><strong><code>jobProblems(job)</code></strong>: báo <code>RESTART_LOOP</code> (việc hữu hạn mà restart policy là <code>Always</code>) và <code>NEVER_RESTARTS</code> (dịch vụ chạy mãi mà để <code>Never</code>).</li>
<li><strong>Đọc báo cáo và sửa kế hoạch</strong>: chạy <code>report-compute.mjs</code>, xếp 13 phát hiện theo mức ưu tiên (tiền mất mỗi giờ trước, rồi đến thứ làm hỏng khi swap/scale), sửa <code>compute-plan.json</code> thành bản sạch.</li>
</ol>

<h3>Các tệp còn lại của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p>Bài này tự đủ: mọi tệp bộ kiểm đều nằm ngay dưới đây. Cần Node 22 trở lên. Bộ kiểm thẻ đọc YAML nên chạy một lần <code>npm init -y</code> rồi <code>npm install js-yaml@4</code> trong thư mục làm việc (hai bộ kiểm còn lại không cần gói nào). Hai lệnh đó tạo ra <code>package.json</code> và <code>package-lock.json</code>: <strong>commit cả hai</strong> cùng mã, vì pipeline ở Phần C chạy <code>npm ci</code> và lệnh này chỉ chạy khi có <code>package-lock.json</code> (thiếu thì bước 2 của pipeline đỏ ngay). Máy soạn của bài dùng <code>js-yaml</code> 4.2.0.</p>
<p><strong>1. <code>compute-plan.json</code></strong> — kế hoạch của LabFlow (dữ liệu giả, không có ID thật). Chú ý trường <code>perEnv</code> ("giá trị này khác nhau giữa production và staging") và <code>slot</code> ("đã đánh dấu dính slot"):</p>
<pre><code class="language-json">{
  "name": "labflow-compute",
  "note": "Dữ liệu giả của bài 4.6 — mô tả chỗ chạy của LabFlow trên Azure sau chương 4. Không có ID thật.",
  "resourceGroups": {
    "rg-labflow-web": { "tags": { "owner": "cuong", "env": "prod", "cost": "labflow" } },
    "rg-labflow-batch": { "tags": { "owner": "cuong", "env": "lab" } },
    "rg-labflow-legacy": { "tags": {} }
  },
  "vms": [
    { "name": "vm-ops-cron", "rg": "rg-labflow-legacy", "power": "VM stopped" },
    { "name": "vm-test-old", "rg": "rg-labflow-legacy", "power": "VM deallocated" },
    { "name": "vm-agent-usb", "rg": "rg-labflow-batch", "power": "VM running" }
  ],
  "autoscale": [
    {
      "name": "vmss-web",
      "capacity": { "minimum": 2, "maximum": 6, "default": 2 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "operator": "&gt;", "threshold": 70 },
        { "id": "vao-cpu-thap", "direction": "in", "by": 1, "operator": "&lt;", "threshold": 30 }
      ]
    },
    {
      "name": "vmss-batch",
      "capacity": { "minimum": 2, "maximum": 8, "default": 1 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "operator": "&gt;", "threshold": 70 },
        { "id": "vao-cpu-gan", "direction": "in", "by": 1, "operator": "&lt;", "threshold": 60 }
      ]
    },
    {
      "name": "vmss-nobrake",
      "capacity": { "minimum": 2, "maximum": 4, "default": 2 },
      "rules": [
        { "id": "ra-cpu-cao", "direction": "out", "by": 1, "operator": "&gt;", "threshold": 75 }
      ]
    }
  ],
  "webapps": [
    {
      "name": "app-labflow-api",
      "rg": "rg-labflow-web",
      "sku": "B1",
      "env": "production",
      "slots": ["staging"],
      "healthCheckPath": null,
      "settings": {
        "APP_ENV": { "perEnv": true, "slot": false },
        "DATABASE_URL": { "perEnv": true, "slot": false },
        "FLAG_NEW_UI": { "perEnv": false, "slot": false }
      }
    },
    {
      "name": "app-labflow-docs",
      "rg": "rg-labflow-web",
      "sku": "P1V3",
      "env": "production",
      "slots": ["staging"],
      "healthCheckPath": "/healthz",
      "settings": {
        "APP_ENV": { "perEnv": true, "slot": true },
        "FLAG_NEW_UI": { "perEnv": false, "slot": false }
      }
    }
  ],
  "jobs": [
    { "name": "import-sensors", "rg": "rg-labflow-batch", "finite": true, "restartPolicy": "Always" },
    { "name": "report-weekly", "rg": "rg-labflow-batch", "finite": true, "restartPolicy": "Never" },
    { "name": "dashboard", "rg": "rg-labflow-batch", "finite": false, "restartPolicy": "Always" }
  ],
  "workloads": [
    { "name": "api", "traits": { "webApp": true, "longRunning": true }, "host": "app-service" },
    { "name": "reminder", "traits": { "trigger": "timer" }, "host": "vm" },
    { "name": "sensor-ingest", "traits": { "trigger": "queue", "bursty": true }, "host": "functions" },
    { "name": "csv-import", "traits": { "finite": true, "container": true }, "host": "aci" },
    { "name": "ar-viewer", "traits": { "needsOsAccess": true }, "host": "vm" },
    { "name": "gateway-mesh", "traits": { "needsK8sApi": true, "container": true, "longRunning": true }, "host": "container-apps" }
  ]
}</code></pre>
<p><strong>2. <code>check-compute.mjs</code></strong> — bộ phép thử. Mỗi dòng là một câu hỏi về sự thật; đọc tên phép thử trước khi sửa hàm:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node check-compute.mjs [file với các hàm của bạn]   (mặc định ./compute.mjs)
const file = process.argv[2] ?? './compute.mjs';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./compute-plan.json', import.meta.url), 'utf8'));
const same = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const codes = (c) =&gt; m.planProblems(plan).filter((p) =&gt; p.code === c).map((p) =&gt; p.subject).sort();
const sc = (over) =&gt; ({ name: 'x', capacity: { minimum: 2, maximum: 6, default: 2 }, rules: [
  { id: 'o', direction: 'out', by: 1, operator: '&gt;', threshold: 70 }, { id: 'i', direction: 'in', by: 1, operator: '&lt;', threshold: 30 }], ...over });
const has = (list, code) =&gt; list.some((p) =&gt; p.code === code);
const tests = [
  ['billsCompute: VM running tính tiền máy', () =&gt; m.billsCompute('VM running') === true],
  ['billsCompute: VM stopped (tắt trong hệ điều hành) VẪN tính tiền máy', () =&gt; m.billsCompute('VM stopped') === true],
  ['billsCompute: VM deallocated thì không tính tiền máy', () =&gt; m.billsCompute('VM deallocated') === false],
  ['autoscale: vmss-web (ngưỡng 70/30, min 2) không có phát hiện nào', () =&gt; m.autoscaleProblems(plan.autoscale[0]).length === 0],
  ['autoscale: default 1 nhỏ hơn minimum 2 ⇒ DEFAULT_OUT_OF_RANGE', () =&gt; has(m.autoscaleProblems(plan.autoscale[1]), 'DEFAULT_OUT_OF_RANGE')],
  ['autoscale: ngưỡng vào 60 (sau khi bớt máy: 60 x 3 / 2 = 90 &gt; 70) ⇒ FLAP_RISK', () =&gt; has(m.autoscaleProblems(plan.autoscale[1]), 'FLAP_RISK')],
  ['autoscale: ngưỡng vào 30 không bị báo FLAP_RISK (30 x 3 / 2 = 45 &lt; 70)', () =&gt; !has(m.autoscaleProblems(plan.autoscale[0]), 'FLAP_RISK')],
  ['autoscale: ngưỡng vào 50 (50 x 3 / 2 = 75 &gt; 70) ⇒ FLAP_RISK', () =&gt; has(m.autoscaleProblems(sc({ rules: [{ id: 'o', direction: 'out', by: 1, operator: '&gt;', threshold: 70 }, { id: 'i', direction: 'in', by: 1, operator: '&lt;', threshold: 50 }] })), 'FLAP_RISK')],
  ['autoscale: chỉ có luật RA ⇒ NO_SCALE_IN', () =&gt; has(m.autoscaleProblems(plan.autoscale[2]), 'NO_SCALE_IN')],
  ['autoscale: minimum 5 &gt; maximum 3 ⇒ MIN_GT_MAX', () =&gt; has(m.autoscaleProblems(sc({ capacity: { minimum: 5, maximum: 3, default: 5 } })), 'MIN_GT_MAX')],
  ['slot: B1 có slot ⇒ SLOT_NEEDS_STANDARD', () =&gt; has(m.slotProblems(plan.webapps[0]), 'SLOT_NEEDS_STANDARD')],
  ['slot: P1V3 (Premium) có slot thì được', () =&gt; !has(m.slotProblems(plan.webapps[1]), 'SLOT_NEEDS_STANDARD')],
  ['slot: S1 có slot thì được', () =&gt; !has(m.slotProblems({ ...plan.webapps[1], sku: 'S1' }), 'SLOT_NEEDS_STANDARD')],
  ['slot: F1 có slot ⇒ SLOT_NEEDS_STANDARD', () =&gt; has(m.slotProblems({ ...plan.webapps[1], sku: 'F1' }), 'SLOT_NEEDS_STANDARD')],
  ['slot: APP_ENV và DATABASE_URL khác nhau theo môi trường mà không dính slot ⇒ SETTING_WILL_TRAVEL', () =&gt; same(m.slotProblems(plan.webapps[0]).filter((p) =&gt; p.code === 'SETTING_WILL_TRAVEL').map((p) =&gt; p.subject).sort(), ['app-labflow-api/APP_ENV', 'app-labflow-api/DATABASE_URL'])],
  ['slot: FLAG_NEW_UI đi theo mã nên KHÔNG dính slot là đúng', () =&gt; !m.slotProblems(plan.webapps[0]).some((p) =&gt; p.subject.endsWith('FLAG_NEW_UI'))],
  ['slot: production không có healthCheckPath ⇒ NO_HEALTH_CHECK', () =&gt; has(m.slotProblems(plan.webapps[0]), 'NO_HEALTH_CHECK')],
  ['slot: app-labflow-docs sạch (không phát hiện nào)', () =&gt; m.slotProblems(plan.webapps[1]).length === 0],
  ['host: web app Node thường ⇒ chỉ app-service', () =&gt; same(m.acceptableHosts({ webApp: true, longRunning: true }), ['app-service'])],
  ['host: việc theo giờ (timer) không container ⇒ functions hoặc container-apps', () =&gt; same(m.acceptableHosts({ trigger: 'timer' }), ['functions', 'container-apps'])],
  ['host: hàng đợi, dồn rồi vắng ⇒ functions hoặc container-apps', () =&gt; m.acceptableHosts({ trigger: 'queue', bursty: true }).includes('functions')],
  ['host: việc hữu hạn trong container ⇒ aci hoặc container-apps', () =&gt; same(m.acceptableHosts({ finite: true, container: true }), ['aci', 'container-apps'])],
  ['host: cần cài driver vào hệ điều hành ⇒ vm', () =&gt; same(m.acceptableHosts({ needsOsAccess: true }), ['vm'])],
  ['host: cần API Kubernetes ⇒ aks (dù là container chạy mãi)', () =&gt; same(m.acceptableHosts({ needsK8sApi: true, container: true, longRunning: true }), ['aks'])],
  ['host: container chạy mãi, không cần Kubernetes ⇒ container-apps', () =&gt; same(m.acceptableHosts({ container: true, longRunning: true }), ['container-apps'])],
  ['host: không đủ thông tin ⇒ [] (để người quyết, không đoán)', () =&gt; same(m.acceptableHosts({}), [])],
  ['job: việc hữu hạn + Always ⇒ RESTART_LOOP', () =&gt; has(m.jobProblems(plan.jobs[0]), 'RESTART_LOOP')],
  ['job: việc hữu hạn + Never là đúng', () =&gt; m.jobProblems(plan.jobs[1]).length === 0],
  ['job: dịch vụ chạy mãi + Never ⇒ NEVER_RESTARTS', () =&gt; has(m.jobProblems({ name: 'x', finite: false, restartPolicy: 'Never' }), 'NEVER_RESTARTS')],
  ['job: dịch vụ chạy mãi + Always là đúng', () =&gt; m.jobProblems(plan.jobs[2]).length === 0],
  ['plan: TAG_MISSING chỉ rg-labflow-batch (thiếu cost) và rg-labflow-legacy (thiếu cả ba)', () =&gt; same(codes('TAG_MISSING'), ['rg-labflow-batch', 'rg-labflow-legacy'])],
  ['plan: STOPPED_STILL_BILLED chỉ vm-ops-cron', () =&gt; same(codes('STOPPED_STILL_BILLED'), ['vm-ops-cron'])],
  ['plan: HOST_MISMATCH chỉ reminder và gateway-mesh', () =&gt; same(codes('HOST_MISMATCH'), ['gateway-mesh', 'reminder'])],
  ['plan: đúng 13 phát hiện, không báo nhầm', () =&gt; m.planProblems(plan).length === 13],
];
let pass = 0;
for (const [name, fn] of tests) {
  let ok = false; let why = '';
  try { ok = Boolean(fn()); } catch (e) { why = &#96; (lỗi: &#36;{e.message})&#96;; }
  if (ok) pass++;
  console.log(&#96;&#36;{ok ? 'ĐẠT' : 'SAI'}  &#36;{name}&#36;{why}&#96;);
}
console.log(&#96;&#36;{pass}/&#36;{tests.length} phép thử đạt&#96;);
process.exit(pass === tests.length ? 0 : 1);</code></pre>
<p><strong>3. <code>report-compute.mjs</code></strong> — in mọi phát hiện của một kế hoạch (tham số 1: tệp hàm; tham số 2: tệp kế hoạch, mặc định <code>compute-plan.json</code>):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// usage: node report-compute.mjs [file hàm] [file kế hoạch] — in mọi phát hiện của kế hoạch (mặc định compute-plan.json)
const file = process.argv[2] ?? './compute.mjs';
const planFile = process.argv[3] ?? './compute-plan.json';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL(planFile, import.meta.url), 'utf8'));
const list = m.planProblems(plan);
console.log(&#96;kế hoạch &#36;{plan.name}: &#36;{list.length} phát hiện&#96;);
for (const p of list) console.log(&#96;  [&#36;{p.code}] &#36;{p.subject}&#36;{p.detail ? ' — ' + p.detail : ''}&#96;);
const by = {};
for (const p of list) by[p.code] = (by[p.code] ?? 0) + 1;
console.log('tổng theo mã: ' + (Object.entries(by).sort().map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ') || '(không có)'));</code></pre>
<p><strong>4. <code>audit-live.mjs</code></strong> — đọc bảy tệp JSON của Phần B và dùng lại hàm của bạn:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-live.mjs &lt;thư mục live&gt; [file hàm]  — đọc các tệp JSON do lab-4.sh xuất (mỗi tệp là kết quả một câu --query)
const [dir = 'live', file = './compute.mjs'] = process.argv.slice(2);
const m = await import(pathToFileURL(resolve(file)));
const rd = (f) =&gt; JSON.parse(readFileSync(resolve(dir, f), 'utf8'));
const PER_ENV = (process.env.PER_ENV ?? 'APP_ENV,DATABASE_URL').split(','); // tên cài đặt bạn biết là khác nhau giữa production và staging

const rg = rd('rg.json'), plan = rd('plan.json'), slots = rd('slots.json'), settings = rd('settings.json'), health = rd('health.json'), job = rd('job.json'), vms = rd('vms.json');
const app = {
  name: 'web-app', sku: plan.sku, env: 'production', slots: Array.from({ length: slots }, (_, i) =&gt; &#96;slot&#36;{i + 1}&#96;),
  healthCheckPath: health.healthCheckPath,
  settings: Object.fromEntries(settings.map((s) =&gt; [s.name, { perEnv: PER_ENV.includes(s.name), slot: s.slotSetting === true }])),
};
const found = [];
const missing = m.TAG_KEYS.filter((k) =&gt; !(rg.tags ?? {})[k]);
if (missing.length) found.push({ code: 'TAG_MISSING', subject: rg.name, detail: missing.join(',') });
for (const v of vms) if (v.power === 'VM stopped') found.push({ code: 'STOPPED_STILL_BILLED', subject: v.name });
found.push(...m.slotProblems(app));
found.push(...m.jobProblems({ name: 'aci-job', finite: true, restartPolicy: job.restartPolicy }));
console.log(&#96;audit &#36;{dir}: plan &#36;{plan.sku}, &#36;{slots} slot, &#36;{settings.length} app setting, &#36;{vms.length} VM trong subscription&#96;);
for (const p of found) console.log(&#96;  [&#36;{p.code}] &#36;{p.subject}&#36;{p.detail ? ' — ' + p.detail : ''}&#96;);
console.log(found.length ? &#96;&#36;{found.length} phát hiện&#96; : 'sạch: không phát hiện nào');
process.exit(found.length ? 1 : 0);</code></pre>
<p><strong>5. <code>check-moc4.mjs</code></strong> — kiểm thẻ Mốc 4 (cần <code>js-yaml</code>), và thẻ trống <code>moc4.yml</code> để bạn điền:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc4.mjs [thẻ] [file hàm]   (mặc định moc4.yml và ./compute.mjs)
const [cardFile = 'moc4.yml', file = './compute.mjs'] = process.argv.slice(2);
const { acceptableHosts, TAG_KEYS } = await import(pathToFileURL(resolve(file)));
const card = yaml.load(readFileSync(cardFile, 'utf8'));
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

need(String(card.topic ?? '').trim().length &gt;= 3, 'topic: ghi tên đề tài của bạn');
const rg = String(card.resourceGroup ?? '');
need(/^rg-[a-z0-9-]+$/.test(rg), 'resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh');
for (const k of TAG_KEYS) need(String((card.tags ?? {})[k] ?? '').trim() !== '', &#96;tags: thiếu "&#36;{k}" (cần đủ &#36;{TAG_KEYS.join(', ')})&#96;);
const comps = card.components ?? [];
need(comps.length &gt;= 3, &#96;components: cần ít nhất 3 thành phần (có &#36;{comps.length})&#96;);
const seen = new Set();
for (const c of comps) {
  need(c.name &amp;&amp; !seen.has(c.name), &#96;thành phần "&#36;{c.name ?? '?'}": thiếu tên hoặc trùng tên&#96;);
  seen.add(c.name);
  const ok = acceptableHosts(c.traits ?? {});
  need(ok.length &gt; 0, &#96;thành phần &#36;{c.name}: traits chưa đủ để chọn chỗ chạy — thêm webApp/trigger/finite/container/needsOsAccess/needsK8sApi&#96;);
  need(ok.length === 0 || ok.includes(c.host), &#96;thành phần &#36;{c.name}: host "&#36;{c.host}" không hợp traits (chấp nhận &#36;{ok.join(' | ')})&#96;);
  need(String(c.why ?? '').trim().length &gt;= 20, &#96;thành phần &#36;{c.name}: why quá ngắn (&gt;= 20 ký tự)&#96;);
}
need(new Set(comps.map((c) =&gt; c.host)).size &gt;= 2, 'components: dùng ít nhất 2 loại chỗ chạy khác nhau (nếu mọi thứ giống nhau, ghi vào README vì sao)');
need(/az group delete/.test(card.cleanup ?? '') &amp;&amp; rg !== '' &amp;&amp; String(card.cleanup).includes(rg), 'cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn');
console.log(&#96;kiểm &#36;{cardFile}&#96;);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT: thẻ Mốc 4 hợp lệ');
process.exit(errors.length ? 1 : 0);</code></pre>
<pre><code class="language-yaml">topic: ""
resourceGroup: ""
tags: {}
components: []
cleanup: ""</code></pre>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Đây là <code>compute.mjs</code>. Phần <code>planProblems</code> ở cuối viết sẵn, gom kết quả của năm hàm. Năm hàm đánh dấu <code>[SỬA]</code> cố ý sai; mỗi hàm sai một kiểu quen thuộc. Tạo một thư mục làm việc (ví dụ <code>lab4/</code>) và chép vào đó các tệp ở mục kế tiếp, kể cả <code>compute.mjs</code> này.</p>
<pre><code class="language-javascript">// compute.mjs — bộ kiểm kế hoạch chạy ứng dụng LabFlow (Lab 4). Năm hàm bạn sửa đánh dấu [SỬA]; phần còn lại viết sẵn.
// Mọi quy tắc là quy tắc CỦA LAB (rút từ bài 4.1–4.5), không phải Azure thật — mỗi hàm ghi trang tài liệu nó dựa vào.

export const TAG_KEYS = ['owner', 'env', 'cost'];

// [SỬA 1] trang "States and billing status of Azure Virtual Machines": Running và Stopped (còn cấp phát) đều tính tiền máy; chỉ Deallocated thì không.
export function billsCompute(power) {
  return power === 'VM running';
}

// [SỬA 2] trang autoscale-flapping: sau khi rút máy, số đo dự kiến không được vượt ngưỡng RA, nếu không sẽ lên xuống liên tục.
export function autoscaleProblems(s) {
  const out = [];
  const { minimum, maximum, default: def } = s.capacity;
  if (minimum &gt; maximum) out.push({ code: 'MIN_GT_MAX', subject: s.name });
  const outRules = s.rules.filter((r) =&gt; r.direction === 'out');
  const inRules = s.rules.filter((r) =&gt; r.direction === 'in');
  if (inRules.length === 0) out.push({ code: 'NO_SCALE_IN', subject: s.name });
  if (outRules.length === 0) out.push({ code: 'NO_SCALE_OUT', subject: s.name });
  const lowestOut = Math.min(...outRules.map((r) =&gt; r.threshold));
  for (const r of inRules) {
    if (outRules.length &gt; 0 &amp;&amp; r.threshold &gt;= lowestOut) out.push({ code: 'FLAP_RISK', subject: &#96;&#36;{s.name}/&#36;{r.id}&#96; });
  }
  return out;
}

// [SỬA 3] slot cần plan Standard trở lên; cài đặt khác nhau giữa môi trường phải "dính slot"; production nên có health check.
export const supportsSlots = (sku) =&gt; /^S[123]$/i.test(sku);
export function slotProblems(app) {
  const out = [];
  if ((app.slots ?? []).length &gt; 0 &amp;&amp; !supportsSlots(app.sku)) out.push({ code: 'SLOT_NEEDS_STANDARD', subject: app.name });
  for (const [k, v] of Object.entries(app.settings ?? {})) {
    if (!v.perEnv &amp;&amp; v.slot) out.push({ code: 'SETTING_WILL_TRAVEL', subject: &#96;&#36;{app.name}/&#36;{k}&#96; });
  }
  if (app.env === 'production' &amp;&amp; !app.healthCheckPath) out.push({ code: 'NO_HEALTH_CHECK', subject: app.name });
  return out;
}

// [SỬA 4] bảng chọn chỗ chạy của bài 4.3–4.5; trả về DANH SÁCH chỗ chấp nhận được ([] = chưa có luật, cần người quyết).
export function acceptableHosts(t) {
  if (t.needsOsAccess) return ['vm'];
  if (t.container) return ['aci'];
  return ['vm'];
}

// [SỬA 5] trang container-instances-restart-policy: việc hữu hạn mà để Always thì xong lại chạy lại mãi; việc chạy mãi mà để Never thì chết là nằm im.
export function jobProblems(j) {
  const out = [];
  if (j.finite &amp;&amp; j.restartPolicy === 'Never') out.push({ code: 'RESTART_LOOP', subject: j.name });
  return out;
}

// ---------- viết sẵn: gom mọi phát hiện của một kế hoạch ----------
export function planProblems(plan) {
  const out = [];
  for (const [rg, v] of Object.entries(plan.resourceGroups)) {
    const missing = TAG_KEYS.filter((k) =&gt; !(v.tags ?? {})[k]);
    if (missing.length) out.push({ code: 'TAG_MISSING', subject: rg, detail: missing.join(',') });
  }
  for (const vm of plan.vms) if (vm.power === 'VM stopped') out.push({ code: 'STOPPED_STILL_BILLED', subject: vm.name });
  for (const s of plan.autoscale) out.push(...autoscaleProblems(s));
  for (const a of plan.webapps) out.push(...slotProblems(a));
  for (const j of plan.jobs) out.push(...jobProblems(j));
  for (const w of plan.workloads) {
    const ok = acceptableHosts(w.traits);
    if (!ok.includes(w.host)) out.push({ code: 'HOST_MISMATCH', subject: w.name, detail: &#96;đang &#36;{w.host}, chấp nhận &#36;{ok.join('|') || '(chưa có luật)'}&#96; });
  }
  return out;
}</code></pre>
<p>Chạy bộ kiểm trên bản khởi đầu (<code>node check-compute.mjs ./compute.mjs</code>). Máy soạn chạy thật, kết quả:</p>
<div class="out">ĐẠT  billsCompute: VM running tính tiền máy
SAI  billsCompute: VM stopped (tắt trong hệ điều hành) VẪN tính tiền máy
ĐẠT  billsCompute: VM deallocated thì không tính tiền máy
ĐẠT  autoscale: vmss-web (ngưỡng 70/30, min 2) không có phát hiện nào
SAI  autoscale: default 1 nhỏ hơn minimum 2 ⇒ DEFAULT_OUT_OF_RANGE
SAI  autoscale: ngưỡng vào 60 (sau khi bớt máy: 60 x 3 / 2 = 90 &gt; 70) ⇒ FLAP_RISK
ĐẠT  autoscale: ngưỡng vào 30 không bị báo FLAP_RISK (30 x 3 / 2 = 45 &lt; 70)
SAI  autoscale: ngưỡng vào 50 (50 x 3 / 2 = 75 &gt; 70) ⇒ FLAP_RISK
ĐẠT  autoscale: chỉ có luật RA ⇒ NO_SCALE_IN
ĐẠT  autoscale: minimum 5 &gt; maximum 3 ⇒ MIN_GT_MAX
ĐẠT  slot: B1 có slot ⇒ SLOT_NEEDS_STANDARD
SAI  slot: P1V3 (Premium) có slot thì được
ĐẠT  slot: S1 có slot thì được
ĐẠT  slot: F1 có slot ⇒ SLOT_NEEDS_STANDARD
SAI  slot: APP_ENV và DATABASE_URL khác nhau theo môi trường mà không dính slot ⇒ SETTING_WILL_TRAVEL
ĐẠT  slot: FLAG_NEW_UI đi theo mã nên KHÔNG dính slot là đúng
ĐẠT  slot: production không có healthCheckPath ⇒ NO_HEALTH_CHECK
SAI  slot: app-labflow-docs sạch (không phát hiện nào)
SAI  host: web app Node thường ⇒ chỉ app-service
SAI  host: việc theo giờ (timer) không container ⇒ functions hoặc container-apps
SAI  host: hàng đợi, dồn rồi vắng ⇒ functions hoặc container-apps
SAI  host: việc hữu hạn trong container ⇒ aci hoặc container-apps
ĐẠT  host: cần cài driver vào hệ điều hành ⇒ vm
SAI  host: cần API Kubernetes ⇒ aks (dù là container chạy mãi)
SAI  host: container chạy mãi, không cần Kubernetes ⇒ container-apps
SAI  host: không đủ thông tin ⇒ [] (để người quyết, không đoán)
SAI  job: việc hữu hạn + Always ⇒ RESTART_LOOP
SAI  job: việc hữu hạn + Never là đúng
SAI  job: dịch vụ chạy mãi + Never ⇒ NEVER_RESTARTS
ĐẠT  job: dịch vụ chạy mãi + Always là đúng
ĐẠT  plan: TAG_MISSING chỉ rg-labflow-batch (thiếu cost) và rg-labflow-legacy (thiếu cả ba)
ĐẠT  plan: STOPPED_STILL_BILLED chỉ vm-ops-cron
SAI  plan: HOST_MISMATCH chỉ reminder và gateway-mesh
SAI  plan: đúng 13 phát hiện, không báo nhầm
15/34 phép thử đạt
exit 1</div>
<p>Mười chín phép thử sai trên ba mươi bốn. Hãy nhìn <em>kiểu</em> sai chứ đừng chỉ đếm: <code>billsCompute</code> coi "stopped" là miễn phí (đúng cái bẫy hoá đơn bài 4.1); <code>acceptableHosts</code> trả "VM" cho mọi thứ; <code>jobProblems</code> bắt nhầm đúng việc đang <em>đúng</em>.</p>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Mở bậc 1 khi kẹt, rồi bậc 2, rồi bậc 3. Mỗi bậc gần lời giải hơn.</p>
<table>
<thead><tr><th>Hàm</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công thức/quy tắc</th><th>Bậc 3 — gần lời giải</th></tr></thead>
<tbody>
<tr><td><code>billsCompute</code></td><td>Có <em>ba</em> trạng thái, nhưng chỉ <em>một</em> trạng thái là hết tiền máy. Nhìn lại kết quả <code>az vm stop --help</code> ở dưới.</td><td>Máy còn "giữ chỗ" phần cứng thì còn tính tiền.</td><td>Trả <code>true</code> cho <code>VM running</code> và <code>VM stopped</code>; <code>false</code> cho <code>VM deallocated</code>.</td></tr>
<tr><td><code>autoscaleProblems</code></td><td>Hỏi: sau khi <em>bớt</em> một máy, tải cũ chia cho ít máy hơn sẽ thành bao nhiêu phần trăm?</td><td>Tải tổng giữ nguyên: số đo sau khi bớt = ngưỡng VÀO × (n + by) / n, với n là <code>minimum</code>. So với ngưỡng RA thấp nhất.</td><td>Nếu số đó lớn hơn ngưỡng RA thấp nhất thì báo <code>FLAP_RISK</code>. Đừng quên kiểm <code>default</code> nằm trong [min, max].</td></tr>
<tr><td><code>slotProblems</code></td><td>Tên bậc giá nào có slot? Đọc lại bảng giới hạn ở bài 4.3: Standard, Premium, Isolated.</td><td>Dùng một biểu thức chính quy cho S1–S3, họ P (P1V3, P0V3…), họ I.</td><td>Báo khi <code>perEnv</code> là <code>true</code> mà <code>slot</code> là <code>false</code> (đừng đảo ngược).</td></tr>
<tr><td><code>acceptableHosts</code></td><td>Xếp luật theo thứ tự "điều kiện cứng trước": cần hệ điều hành, cần Kubernetes, rồi đến cách được kích hoạt.</td><td>Trigger timer/queue → Functions (nếu đã là container thì Container Apps); việc hữu hạn trong container → ACI hoặc Container Apps; web app → App Service.</td><td>Không khớp luật nào thì trả <code>[]</code>.</td></tr>
<tr><td><code>jobProblems</code></td><td>Việc hữu hạn là việc "chạy xong thì thôi". Policy nào làm nó chạy lại mãi?</td><td>Bài 4.5: <code>Always</code> chạy lại mọi khi tiến trình thoát, kể cả thoát thành công.</td><td>Hữu hạn + <code>Always</code> ⇒ <code>RESTART_LOOP</code>; chạy mãi + <code>Never</code> ⇒ <code>NEVER_RESTARTS</code>.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa phép thử cho xanh thay vì sửa hàm.</strong> Khi một phép thử đỏ, rất dễ mở <code>check-compute.mjs</code> sửa con số kỳ vọng. Hãy đọc tên phép thử như một câu hỏi về <em>sự thật</em> ("VM stopped còn tính tiền máy không?"); nếu bạn không chắc câu trả lời, chạy <code>az vm stop --help</code> và đọc dòng thứ hai trước khi chạm vào phép thử. Bộ kiểm là đề bài, không phải đối tượng để sửa.</p></div>

<h3>Chạy thật để CLI tự nói những điều bộ kiểm dựa vào</h3>
<p>Bước này không cần tài khoản Azure: <code>az … --help</code> chỉ đọc mô tả có sẵn trong công cụ. Máy soạn chạy với Azure CLI 2.93.0 (và một thư mục cấu hình rỗng, không đăng nhập), rút các dòng liên quan. Máy bạn có thể ra chữ hơi khác nếu CLI của bạn khác phiên bản.</p>
<pre><code class="language-bash">az vm stop --help
az vm deallocate --help
az vm list --help            # tìm --show-details
az webapp config appsettings set --help   # tìm --slot-settings
az container create --help   # tìm --restart-policy
az group delete --help       # tìm --no-wait và --yes</code></pre>
<div class="out">== az vm list
--show-details -d : Show public ip address, FQDN, and power states. command will run slow.
== az webapp config appsettings set
--settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. See https://go.microsoft.com/fwlink/?linkid=2219923 for more information on file format and editing app s
--slot-settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. Given setting are added to the configuration and marked as Deployment slot setting by default.
== az container create
--restart-policy : Restart policy for all containers within the container group. Allowed values: Always, Never, OnFailure.
== az group delete
--no-wait : Do not wait for the long-running operation to finish.
--yes -y : Do not prompt for confirmation.
== az vm stop
Command az vm stop : Power off (stop) a running VM. The VM will continue to be billed. To avoid this, you can deallocate the VM through "az vm
== az vm deallocate
Command az vm deallocate : Deallocate a VM so that computing resources are no longer allocated (charges no longer apply). The status will change from 'Stopped' to 'Stopped (Deallocated)'.</div>
<p>Đọc kỹ ba chỗ: <code>az vm stop</code> ghi thẳng "The VM will continue to be billed" (đây là cơ sở của hàm số 1); <code>--slot-settings</code> ghi "marked as Deployment slot setting" (cơ sở của hàm số 3); <code>--restart-policy</code> có ba giá trị <code>Always</code>, <code>Never</code>, <code>OnFailure</code> (cơ sở của hàm số 5).</p>

<h3>Báo cáo trên lời giải: mười ba phát hiện, mười mã</h3>
<p>Sau khi sửa năm hàm (lời giải ở cuối bài), chạy <code>node report-compute.mjs ./compute.mjs</code>. Kết quả dưới đây là của <code>compute.solution.mjs</code> chạy thật ở máy soạn; bản của bạn phải ra <em>đúng như vậy</em>:</p>
<div class="out">kế hoạch labflow-compute: 13 phát hiện
  [TAG_MISSING] rg-labflow-batch — cost
  [TAG_MISSING] rg-labflow-legacy — owner,env,cost
  [STOPPED_STILL_BILLED] vm-ops-cron
  [DEFAULT_OUT_OF_RANGE] vmss-batch
  [FLAP_RISK] vmss-batch/vao-cpu-gan
  [NO_SCALE_IN] vmss-nobrake
  [SLOT_NEEDS_STANDARD] app-labflow-api
  [SETTING_WILL_TRAVEL] app-labflow-api/APP_ENV
  [SETTING_WILL_TRAVEL] app-labflow-api/DATABASE_URL
  [NO_HEALTH_CHECK] app-labflow-api
  [RESTART_LOOP] import-sensors
  [HOST_MISMATCH] reminder — đang vm, chấp nhận functions|container-apps
  [HOST_MISMATCH] gateway-mesh — đang container-apps, chấp nhận aks
tổng theo mã: DEFAULT_OUT_OF_RANGE=1 FLAP_RISK=1 HOST_MISMATCH=2 NO_HEALTH_CHECK=1 NO_SCALE_IN=1 RESTART_LOOP=1 SETTING_WILL_TRAVEL=2 SLOT_NEEDS_STANDARD=1 STOPPED_STILL_BILLED=1 TAG_MISSING=2</div>
<p>Còn bản khởi đầu, chưa sửa gì, báo một danh sách khác hẳn: nó bỏ sót nhiều thứ và còn báo nhầm bốn thứ đang đúng (<code>api</code>, <code>sensor-ingest</code>, <code>report-weekly</code>, <code>app-labflow-docs</code>). Máy soạn chạy thật:</p>
<div class="out">kế hoạch labflow-compute: 11 phát hiện
  [TAG_MISSING] rg-labflow-batch — cost
  [TAG_MISSING] rg-labflow-legacy — owner,env,cost
  [STOPPED_STILL_BILLED] vm-ops-cron
  [NO_SCALE_IN] vmss-nobrake
  [SLOT_NEEDS_STANDARD] app-labflow-api
  [NO_HEALTH_CHECK] app-labflow-api
  [SLOT_NEEDS_STANDARD] app-labflow-docs
  [RESTART_LOOP] report-weekly
  [HOST_MISMATCH] api — đang app-service, chấp nhận vm
  [HOST_MISMATCH] sensor-ingest — đang functions, chấp nhận vm
  [HOST_MISMATCH] gateway-mesh — đang container-apps, chấp nhận aci
tổng theo mã: HOST_MISMATCH=3 NO_HEALTH_CHECK=1 NO_SCALE_IN=1 RESTART_LOOP=1 SLOT_NEEDS_STANDARD=2 STOPPED_STILL_BILLED=1 TAG_MISSING=2</div>
<p>Nhìn bảng dưới để biết mỗi mã ứng với bài nào và hành động gì (đọc theo thứ tự ưu tiên):</p>
<table>
<thead><tr><th>Mã</th><th>Thứ ở kế hoạch</th><th>Vì sao đáng lo</th><th>Cách sửa</th><th>Bài</th></tr></thead>
<tbody>
<tr><td><code>STOPPED_STILL_BILLED</code></td><td>vm-ops-cron</td><td>Tắt trong OS, vẫn tính tiền máy mỗi giờ</td><td><code>az vm deallocate</code></td><td>4.1</td></tr>
<tr><td><code>RESTART_LOOP</code></td><td>import-sensors</td><td>Việc nhập một lần chạy lại mãi, đốt tiền theo giây và ghi trùng dữ liệu</td><td>Đổi sang <code>OnFailure</code> hoặc <code>Never</code></td><td>4.5</td></tr>
<tr><td><code>SLOT_NEEDS_STANDARD</code></td><td>app-labflow-api</td><td>Plan B1 không có slot: kế hoạch swap không thực hiện được</td><td>Lên Standard (S1) hoặc bỏ slot khỏi kế hoạch</td><td>4.3</td></tr>
<tr><td><code>SETTING_WILL_TRAVEL</code> ×2</td><td>APP_ENV, DATABASE_URL</td><td>Sau swap, production có thể cầm chuỗi kết nối của staging</td><td><code>--slot-settings</code></td><td>4.3</td></tr>
<tr><td><code>FLAP_RISK</code>, <code>DEFAULT_OUT_OF_RANGE</code>, <code>NO_SCALE_IN</code></td><td>vmss-batch, vmss-nobrake</td><td>Lên xuống liên tục; mặc định ngoài khoảng; chỉ biết thêm máy, không biết bớt</td><td>Hạ ngưỡng VÀO, sửa default, thêm luật VÀO</td><td>4.2</td></tr>
<tr><td><code>HOST_MISMATCH</code> ×2</td><td>reminder, gateway-mesh</td><td>Việc theo giờ trên VM chạy cả ngày; cần API Kubernetes mà chọn Container Apps</td><td>Functions timer; AKS (bài 5.2)</td><td>4.4, 4.5</td></tr>
<tr><td><code>NO_HEALTH_CHECK</code>, <code>TAG_MISSING</code> ×2</td><td>app-labflow-api, hai resource group</td><td>Instance hỏng vẫn nhận request (health check chỉ loại được instance khi plan có ≥ 2 instance); không biết ai trả tiền</td><td>Đặt <code>healthCheckPath</code>; thêm tag owner/env/cost</td><td>4.3, 1.5</td></tr>
</tbody>
</table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đồng hồ đang chạy</div><div class="lz-nsub">STOPPED_STILL_BILLED, RESTART_LOOP: tiền mất từng giờ, sửa trước tiên.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng lúc đổi bản</div><div class="lz-nsub">SLOT_NEEDS_STANDARD, SETTING_WILL_TRAVEL: chỉ lộ ra khi swap, tức là đúng lúc không ai muốn thấy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng lúc tải thay đổi</div><div class="lz-nsub">FLAP_RISK, NO_SCALE_IN, DEFAULT_OUT_OF_RANGE: chỉ lộ ra khi người dùng tới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chọn nhầm chỗ, thiếu nhãn</div><div class="lz-nsub">HOST_MISMATCH, NO_HEALTH_CHECK, TAG_MISSING: không nổ ngay nhưng tốn tiền và tốn công về sau.</div></div></div>
</div>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: tài khoản, ngân sách và cảnh báo đã đặt, <code>az login</code> xong, đã chọn đúng subscription. Plan Standard tính tiền theo thời gian tồn tại, nên làm một mạch rồi dọn ngay (mục dọn dẹp ở dưới). Giá thay đổi theo vùng và thời điểm: xem trang giá chính thức, bài không chép con số.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Dựng</span><span class="lz-d">Resource group (đủ tag), plan S1, web app, slot staging, một việc ACI <code>Never</code>.</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Cố ý đặt sai</span><span class="lz-d"><code>APP_ENV</code> vào <code>--settings</code> (không dính slot) và chưa đặt health check.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Xuất</span><span class="lz-d">Bảy câu <code>--query</code> ghi bảy tệp JSON vào thư mục <code>live/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Bắt và sửa</span><span class="lz-d"><code>audit-live.mjs</code> in phát hiện; sửa bằng <code>--slot-settings</code> và health check; chạy lại tới khi sạch.</span></div>
</div>
<p>Script của lab (<code>lab-4.sh</code>, đã qua <code>shellcheck</code>, kết quả ở mục dọn dẹp). Đặt <code>SUFFIX</code> (chuỗi chữ thường ngắn của bạn) và <code>RUNTIME</code> (lấy từ <code>az webapp list-runtimes --os linux</code>) trước khi chạy:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 4 — Phần B: dựng một bản nhỏ của LabFlow trên tài khoản Azure của BẠN, rồi để audit-live.mjs đọc trạng thái thật.
# TỐN TIỀN THẬT khi plan Standard còn chạy — dọn bằng lab-4-down.sh. Cần: az login, đã đặt ngân sách + cảnh báo (bài 0.1).
# Chạy bằng bash (macOS/Linux, hoặc WSL/Git Bash trên Windows) trong thư mục chứa audit-live.mjs và compute.mjs.
set -euo pipefail

RG="rg-labflow-lab4"
LOC="&#36;{LOC:-southeastasia}"            # vùng bạn được phép dùng
PLAN="plan-labflow-lab4"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là chuỗi chữ thường ngắn của bạn, ví dụ SUFFIX=cuong01}"
APP="labflow-lab4-&#36;{SUFFIX}"           # tên web app phải DUY NHẤT toàn cầu
RUNTIME="&#36;{RUNTIME:?đặt RUNTIME từ kết quả az webapp list-runtimes --os linux, dạng NODE:&lt;phiên bản&gt;}"
JOB="job-lab4"

# 1) Resource group riêng, đủ ba tag
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) Plan Standard S1 (slot cần Standard trở lên) + web app + slot staging
az appservice plan create --resource-group "$RG" --name "$PLAN" --sku S1 --is-linux
az webapp create --resource-group "$RG" --plan "$PLAN" --name "$APP" --runtime "$RUNTIME"
az webapp deployment slot create --resource-group "$RG" --name "$APP" --slot staging --configuration-source "$APP"

# 3) CỐ Ý đặt sai trước: APP_ENV vào --settings (không dính slot) để audit bắt được
az webapp config appsettings set --resource-group "$RG" --name "$APP" --settings APP_ENV=production

# 4) Một việc hữu hạn trên ACI, restart-policy Never
az container create --resource-group "$RG" --name "$JOB" &#92;
  --image mcr.microsoft.com/azuredocs/aci-wordcount:latest &#92;
  --os-type Linux --cpu 1 --memory 1.5 &#92;
  --environment-variables NumWords=3 MinLength=5 --restart-policy Never

# 5) Xuất trạng thái THẬT ra thư mục live/ (mỗi tệp là kết quả của một câu --query)
mkdir -p live
az group show --name "$RG" --query "{name:name,tags:tags}" --output json &gt; live/rg.json
az appservice plan show --resource-group "$RG" --name "$PLAN" --query "{sku:sku.name}" --output json &gt; live/plan.json
az webapp deployment slot list --resource-group "$RG" --name "$APP" --query "length(@)" --output json &gt; live/slots.json
az webapp config appsettings list --resource-group "$RG" --name "$APP" --query "[].{name:name,slotSetting:slotSetting}" --output json &gt; live/settings.json
az webapp config show --resource-group "$RG" --name "$APP" --query "{healthCheckPath:healthCheckPath}" --output json &gt; live/health.json
az container show --resource-group "$RG" --name "$JOB" --query "{restartPolicy:restartPolicy}" --output json &gt; live/job.json
az vm list --show-details --query "[].{name:name,rg:resourceGroup,power:powerState}" --output json &gt; live/vms.json

# 6) Audit
node audit-live.mjs live ./compute.mjs</code></pre>
<div class="callout warn"><p><strong>Nếu gặp lỗi quota hoặc region.</strong> Tài khoản Azure for Students hoặc dùng thử miễn phí thường bị giới hạn vùng, hoặc hạn mức (quota) plan S1 Linux bằng 0, nên <code>az appservice plan create</code> có thể báo lỗi quota/region giữa chừng, lúc resource group đã được tạo ở bước 1. Làm theo thứ tự: (1) chạy <code>bash lab-4-down.sh</code> (script nằm ở mục Dọn dẹp bên dưới) để xoá resource group dở (nó bỏ qua nếu nhóm chưa có); (2) thử vùng khác mà tài khoản của bạn được phép, ví dụ <code>LOC=eastasia bash lab-4.sh</code> (đợi <code>az group exists --name rg-labflow-lab4</code> in <code>false</code> đã; với Azure for Students, vùng được phép nằm trên portal ở Policy → Assignments → "Allowed resource deployment regions" → Parameters; <code>az account list-locations</code> không cho thấy giới hạn này); (3) hoặc xin tăng quota ở trang Quotas trên portal; (4) nếu vẫn không được thì <strong>bỏ Phần B</strong> và ghi vào README lý do (thông báo lỗi, vùng đã thử). Bảng chấm cho phép "nói rõ vì sao chưa làm", nên bỏ có lý do không mất điểm vì sai; phần luyện audit vẫn làm được với dữ liệu mẫu ở ngay dưới.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> mỗi lệnh <code>az … create</code> trả một khối JSON mô tả tài nguyên vừa tạo; lệnh tạo plan, web app và slot có thể chạy một lúc. Thư mục <code>live/</code> có bảy tệp JSON nhỏ: <code>slots.json</code> chứa đúng một con số (số slot, ở đây là <code>1</code>), <code>settings.json</code> là một mảng các cặp <code>name</code>/<code>slotSetting</code> và lúc này <code>APP_ENV</code> có <code>slotSetting</code> là <code>false</code> vì ta cố ý đặt bằng <code>--settings</code>. <code>health.json</code> có <code>healthCheckPath</code> là <code>null</code> nếu bạn chưa đặt. Dòng cuối script (<code>node audit-live.mjs</code>) in ít nhất hai phát hiện: <code>SETTING_WILL_TRAVEL</code> cho <code>APP_ENV</code> và <code>NO_HEALTH_CHECK</code>. <strong>Đạt khi:</strong> bạn nhìn thấy cả hai mã đó từ dữ liệu của chính tài khoản mình. <strong>Lưu ý giới hạn:</strong> Phần B chỉ kiểm <em>cài đặt có mặt</em> (<code>healthCheckPath</code> đã đặt, <code>slotSetting</code> đã đúng), không kiểm <em>tác dụng</em>: plan S1 ở đây chỉ có 1 instance, và App Service chỉ loại instance không khoẻ khi plan có từ 2 instance trở lên, nên health check ở đây chưa loại được gì. Muốn có tác dụng thật, plan cần ≥ 2 instance (<code>az appservice plan update --number-of-workers 2</code>, tốn thêm tiền).</p></div>
<p>Trong lúc chưa dựng, bạn vẫn thấy được chương trình chạy: hai thư mục mẫu soạn tay cho thấy "trước" và "sau" của bước sửa. Đây là <code>audit-live.mjs</code> chạy thật ở máy soạn trên dữ liệu mẫu (nhớ: dữ liệu là soạn tay, chương trình là thật). Trước khi sửa:</p>
<div class="out">audit live.sample-truoc: plan S1, 1 slot, 2 app setting, 2 VM trong subscription
  [STOPPED_STILL_BILLED] vm-cu-quen-tat
  [SETTING_WILL_TRAVEL] web-app/APP_ENV
  [NO_HEALTH_CHECK] web-app
3 phát hiện
exit 1</div>
<p>Sửa hai chỗ trên tài khoản của bạn:</p>
<pre><code class="language-bash">APP="labflow-lab4-&lt;SUFFIX của bạn&gt;"   # đúng tên đã dùng trong lab-4.sh
az webapp config appsettings set --resource-group rg-labflow-lab4 --name "$APP" --slot-settings APP_ENV=production
az webapp config set --resource-group rg-labflow-lab4 --name "$APP" --generic-configurations healthCheckPath=/healthz
# xuất lại hai tệp rồi audit lại
az webapp config appsettings list --resource-group rg-labflow-lab4 --name "$APP" --query "[].{name:name,slotSetting:slotSetting}" --output json &gt; live/settings.json
az webapp config show --resource-group rg-labflow-lab4 --name "$APP" --query "{healthCheckPath:healthCheckPath}" --output json &gt; live/health.json
node audit-live.mjs live ./compute.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau lệnh đầu, <code>settings.json</code> có <code>APP_ENV</code> với <code>slotSetting</code> là <code>true</code>. Lệnh thứ hai đặt thuộc tính site config <code>healthCheckPath</code> bằng tham số <code>--generic-configurations</code> (tên thuộc tính theo bài 4.3; nếu CLI của bạn từ chối, đặt bằng portal ở mục Health check của web app rồi chạy lại lệnh <code>az webapp config show</code>). <strong>Đạt khi:</strong> dòng audit cuối in "sạch: không phát hiện nào" (nếu còn <code>STOPPED_STILL_BILLED</code>, đó là một VM thật trong subscription của bạn đang ở trạng thái Stopped: đó chính là phát hiện thật, hãy <code>az vm deallocate</code> nó). Dữ liệu mẫu "sau" trông như sau:</p></div>
<div class="out">audit live.sample-sau: plan S1, 1 slot, 2 app setting, 1 VM trong subscription
sạch: không phát hiện nào
exit 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — audit chỉ bắt những cài đặt bạn <em>khai</em> là khác theo môi trường.</strong> <code>audit-live.mjs</code> đọc danh sách tên từ biến môi trường <code>PER_ENV</code> (mặc định <code>APP_ENV,DATABASE_URL</code>). Nó không biết <code>PAYMENT_API_KEY</code> của bạn khác nhau giữa production và staging nếu bạn không nói. Kết quả "sạch" khi thiếu danh sách là sạch giả. Cách tránh: mỗi khi thêm một cài đặt, hỏi "giá trị này ở staging có khác production không?"; nếu có, thêm tên vào <code>PER_ENV</code> và đặt bằng <code>--slot-settings</code> ngay lúc tạo.</p></div>

<h3>🛠 Mốc dự án 4 — nộp bản đồ "thành phần nào chạy ở đâu" của đề tài bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế). Bảng dưới cho biết, với từng đề tài gợi ý, các thành phần thường gặp và chỗ chạy hợp lý. Đây là <em>gợi ý</em>, không phải đáp án: đề tài của bạn có thể khác.</p>
<table>
<thead><tr><th>Đề tài</th><th>Thành phần và chỗ chạy gợi ý</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>API đặt phòng → App Service có slot; nhắc lịch phòng mỗi sáng → Functions timer; nhập danh sách thiết bị từ CSV một lần → ACI; nhận số đo cảm biến lúc dồn lúc vắng → Functions queue</td></tr>
<tr><td>API thư viện</td><td>API mượn trả → App Service; nhắc hạn trả bằng việc chạy theo lịch → Functions timer; nhập danh mục đầu kỳ → ACI</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Web và API → App Service; xử lý đơn từ hàng đợi → Functions queue; báo cáo doanh thu tuần → timer thì Functions; hoặc chạy một lần/thủ công thì ACI (<code>finite: true, container: true</code>)</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>API nộp bài → App Service; chấm bài trong container nhận từ hàng đợi → Container Apps; tính lại điểm cả lớp một lần → ACI</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Spring Boot (JAR) → App Service; mọi thứ nhóm tự thêm: ghi rõ thuộc loại nào (web, theo giờ, hàng đợi, một lần)</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê ít nhất ba thành phần; mỗi thành phần ghi cách nó được kích hoạt (người gọi, giờ, tin trong hàng đợi, chạy một lần) và nó có chạy mãi hay xong là dừng</td></tr>
</tbody>
</table>
<p><strong>Lưu ý khi điền <code>traits</code>:</strong> ACI không có bộ hẹn giờ riêng, nên <code>trigger: timer</code> với <code>host: aci</code> sẽ bị <code>check-moc4</code> báo "không hợp traits". Việc có giờ chạy (timer) → Functions; việc chạy một lần hoặc do bạn bấm chạy → ACI với <code>finite: true, container: true</code> (không ghi <code>trigger</code>). Muốn ACI chạy theo lịch thì phải có thứ khác gọi nó (ví dụ một Functions timer chạy <code>az container start</code>), và khi đó thành phần "đặt lịch" mới là timer.</p>
<p><strong>Yêu cầu của mốc:</strong></p>
<ol>
<li>Một thẻ <code>moc4.yml</code> cho đề tài của bạn: tên đề tài; tên resource group (dạng <code>rg-…</code>); ba tag <code>owner</code>, <code>env</code>, <code>cost</code>; ít nhất 3 thành phần, mỗi thành phần có <code>name</code>, <code>traits</code>, <code>host</code>, <code>why</code> (≥ 20 ký tự); lệnh dọn <code>az group delete</code>.</li>
<li>Ít nhất 2 loại chỗ chạy khác nhau trong thẻ. Nếu mọi thứ của bạn đều chạy trên App Service, ghi vào README vì sao (đó có thể là câu trả lời đúng; nhưng phải là câu trả lời có lý do).</li>
<li><code>check-moc4.mjs</code> in dòng "ĐẠT". Máy soạn chạy thật trên thẻ mẫu (đề tài "Thư viện trường", cố ý khác LabFlow):</li>
</ol>
<pre><code class="language-yaml">topic: Thư viện trường (mượn trả, nhắc hạn)
resourceGroup: rg-thuvien-lab4
tags: { owner: cuong, env: lab, cost: hoc }
components:
  - name: api
    traits: { webApp: true, longRunning: true }
    host: app-service
    why: API Node chạy mãi cần phản hồi ngay, cần slot staging để thử bản mới trước khi đổi
  - name: nhac-han
    traits: { trigger: timer }
    host: functions
    why: mỗi sáng gửi nhắc hạn trả sách, vài chục dòng mã, không đáng giữ một máy chạy cả ngày
  - name: nhap-sach-csv
    traits: { finite: true, container: true }
    host: aci
    why: nhập một tệp CSV đầu kỳ rồi dừng, trả tiền theo giây, xong thì xoá
cleanup: az group delete --name rg-thuvien-lab4 --yes --no-wait</code></pre>
<div class="out">kiểm moc4.example.yml
ĐẠT: thẻ Mốc 4 hợp lệ
exit 0</div>
<p>Thẻ để trống (như bản <code>moc4.yml</code> bạn sẽ nhận) bị bắt ở mọi chỗ:</p>
<div class="out">kiểm moc4.yml
  - topic: ghi tên đề tài của bạn
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "owner" (cần đủ owner, env, cost)
  - tags: thiếu "env" (cần đủ owner, env, cost)
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - components: cần ít nhất 3 thành phần (có 0)
  - components: dùng ít nhất 2 loại chỗ chạy khác nhau (nếu mọi thứ giống nhau, ghi vào README vì sao)
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 8 lỗi
exit 1</div>
<p>Còn đây là một thẻ viết ẩu: cố ý đặt web app lên <code>vm</code>, lý do "vì quen", hai thành phần trùng tên, thiếu tag <code>cost</code>, tên resource group không theo mẫu:</p>
<div class="out">kiểm moc4.bad.yml
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - components: cần ít nhất 3 thành phần (có 2)
  - thành phần web: host "vm" không hợp traits (chấp nhận app-service)
  - thành phần web: why quá ngắn (&gt;= 20 ký tự)
  - thành phần "web": thiếu tên hoặc trùng tên
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 7 lỗi
exit 1</div>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>node check-compute.mjs ./compute.mjs</code> in <code>34/34 phép thử đạt</code> (exit 0)</li><li><code>node check-moc4.mjs moc4.yml ./compute.mjs</code> in "ĐẠT: thẻ Mốc 4 hợp lệ"</li><li>Bạn giải thích được vì sao mỗi thành phần ở chỗ nó đang ở, và nói được khi nào bạn sẽ chuyển nó sang chỗ khác</li></ul></div>
<p><strong>📤 Nộp:</strong> link kho và commit/tag của mốc này (kho có cả <code>package.json</code> và <code>package-lock.json</code>, để <code>npm ci</code> của pipeline chạy được); ảnh chụp hai dòng kết quả ở trên; (nếu làm Phần B) ảnh chụp kết quả <code>audit-live.mjs</code> từ chính tài khoản của bạn, đã xoá mọi tên subscription/ID. Dán link vào ô nộp bài bên dưới, tích các mục "Đạt khi" rồi đánh dấu hoàn thành mốc.</p>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Nếu chưa làm Phần C của các lab trước, cứ tạo tệp mới với các bước bạn đã có. Thêm hai bước cho lab này. Đây là <code>azure-pipelines.yml</code> (cú pháp đã được <code>js-yaml</code> đọc lại ở dưới; pipeline chưa chạy trên Azure DevOps trong bài này, cần tổ chức của bạn từ bài 0.1):</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

steps:
  - task: UseNode@1
    inputs:
      version: '22.x'
  - script: npm ci
    displayName: Install js-yaml from the lock file
  - script: node check-compute.mjs ./compute.mjs
    displayName: Lab 4 rules
  - script: node check-moc4.mjs moc4.yml ./compute.mjs
    displayName: Milestone 4 card</code></pre>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci  (Install js-yaml from the lock file)
step 3: node check-compute.mjs ./compute.mjs  (Lab 4 rules)
step 4: node check-moc4.mjs moc4.yml ./compute.mjs  (Milestone 4 card)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> sau khi đẩy lên kho và chạy pipeline, mỗi bước <code>displayName</code> ở trên hiện một dòng xanh; hai bước mới là "Lab 4 rules" và "Milestone 4 card". Nếu bạn nộp <code>compute.mjs</code> chưa sửa, bước "Lab 4 rules" đỏ và log in các dòng <code>SAI</code>. <strong>Đạt khi:</strong> kho có cả <code>package.json</code> và <code>package-lock.json</code> (bước <code>npm ci</code> cần chúng), pipeline xanh ở cả hai bước, hoặc bạn ghi vào thẻ lý do chưa chạy được (ví dụ tổ chức mới chưa được cấp quyền chạy agent do Microsoft host: kiểm trang chính thức của Azure DevOps trước khi suy ra). Bài 9.2 sẽ dạy cú pháp pipeline kỹ hơn.</p></div>

<h3>Dọn dẹp và đóng Mốc 4</h3>
<p>Mọi thứ của Phần B nằm trong một resource group, nên dọn bằng một lệnh. Lưu thành <code>lab-4-down.sh</code> (hai script đã qua <code>shellcheck</code>, kết quả chạy thật):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn Lab 4: một lệnh xoá cả resource group (plan, web app, slot, container group bên trong).
# Cũng dùng được để dọn phần dựng dở khi lab-4.sh lỗi quota/vùng giữa chừng; nhóm chưa có thì bỏ qua.
set -euo pipefail
RG="rg-labflow-lab4"
if [ "$(az group exists --name "$RG")" = "true" ]; then
  az group delete --name "$RG" --yes --no-wait
else
  echo "Không có resource group $RG, không cần dọn."
fi
az group exists --name "$RG"</code></pre>
<div class="out">shellcheck 0.11.0 lab-4.sh lab-4-down.sh
exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh xoá trả về ngay (<code>--no-wait</code>), vài phút sau <code>az group exists --name rg-labflow-lab4</code> in <code>false</code>. <strong>Đạt khi:</strong> lệnh kiểm in <code>false</code> <em>và</em> trong portal, mục Cost Management không còn dịch vụ nào của lab; <code>live/</code> không còn nằm trong thư mục sắp <code>git add</code>.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead>
<tbody>
<tr><td><code>billsCompute</code> và <code>jobProblems</code> đúng (các phép thử tương ứng đạt)</td><td>1</td><td>Chạy <code>check-compute.mjs</code></td></tr>
<tr><td><code>autoscaleProblems</code> đúng, bạn tự tính lại được một ví dụ <code>FLAP_RISK</code> bằng tay</td><td>2</td><td>Phép thử đạt + bạn viết phép tính (60 × 3 ÷ 2) trong README</td></tr>
<tr><td><code>slotProblems</code> đúng, không báo nhầm FLAG_NEW_UI</td><td>1,5</td><td>Phép thử đạt</td></tr>
<tr><td><code>acceptableHosts</code> trả <code>[]</code> khi chưa có luật (không đoán)</td><td>1,5</td><td>Phép thử đạt</td></tr>
<tr><td>Đúng 13 phát hiện trên kế hoạch gốc; kế hoạch sửa còn 0 phát hiện và bạn giải thích được thứ tự sửa</td><td>1</td><td><code>report-compute.mjs</code> trên kế hoạch của bạn</td></tr>
<tr><td>Phần B: thấy <code>SETTING_WILL_TRAVEL</code> rồi sửa tới khi sạch, đã dọn resource group (hoặc nói rõ vì sao chưa làm)</td><td>1</td><td>Ảnh chụp audit trước/sau + <code>az group exists</code> in <code>false</code></td></tr>
<tr><td>Mốc 4: thẻ qua <code>check-moc4.mjs</code>, mỗi <code>why</code> nêu một lý do cụ thể của đề tài (không chung chung)</td><td>2</td><td>Đọc thẻ</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Thêm một mã mới.</strong> Viết <code>FUNCTION_TOO_LONG</code>: việc Functions có <code>durationSeconds</code> trong <code>traits</code> mà dài hơn giới hạn của gói hosting bạn chọn (đọc giới hạn trên trang chính thức của gói, đừng dùng số trong đầu). Ghi nguồn và ngày đọc vào comment.</li>
<li><strong>Chạy bộ kiểm trên subscription thật chỉ đọc.</strong> Viết một script chạy <code>az vm list --show-details</code> và <code>az group list</code> trên một subscription bạn <em>chỉ có quyền Reader</em> (ví dụ của lớp, nếu giảng viên cho phép), xuất JSON và dùng lại <code>billsCompute</code> + <code>TAG_KEYS</code>. Đây là việc thật của intern tuần thứ hai.</li>
<li><strong>Mô phỏng chi phí tuần.</strong> Dùng lại ý bài 4.1 (168 giờ/tuần): thêm vào kế hoạch giờ tắt/bật cho từng VM và tính "số giờ máy tính tiền". Không dùng đơn giá; chỉ so sánh giờ.</li>
<li><strong>Policy thay lời nhắc.</strong> Đọc bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Quản trị</a> và viết (chưa cần chạy) một ý tưởng Azure Policy khiến <code>TAG_MISSING</code> không xảy ra được ngay từ đầu, thay vì phát hiện sau.</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần thứ này</h3>
<p>cuongthai.com hôm nay chạy trên một VPS: Docker Compose giữ web, API, PostgreSQL và Redis; ảnh build ở máy nhà, VPS kéo về rồi tráo; <code>deploy-nha.sh</code> là cửa deploy duy nhất sau hai lần các quy trình deploy tự chạy đua nhau (03/07 và 06/07/2026). Ở đó không có chuyện "VM tắt vẫn tính tiền" theo cách của Azure, không có slot, không có autoscale, và <em>chỉ có một</em> bộ kiểm sau deploy: smoke-test gọi các route GET cốt lõi, route nào 404 thì coi deploy hỏng (thêm sau sự cố 02/07/2026). Đó là bản "một người, một máy" của <code>NO_HEALTH_CHECK</code>.</p>
<p>Bộ kiểm trong lab này giống một sự cố thật khác của cuongthai.com: ngày 18/08/2026 dựng nhầm Dockerfile, build xanh, đẩy xanh, tráo xanh, rồi API chết 502 khoảng bảy phút. Bài học ghi lại lúc đó: "build xanh không có nghĩa là ảnh chạy được". Tương tự, <em>kế hoạch xanh không có nghĩa là hạ tầng chạy được</em>: <code>compute-plan.json</code> đúng quy tắc mà Azure đang chạy sai vẫn xảy ra. Lý do phần B có mặt: nó kiểm trạng thái thật, không chỉ bản vẽ.</p>
<p>Khi nào chưa cần slot, autoscale hay Functions? Khi một người deploy, tải vừa với một máy, và chịu được vài giây gián đoạn lúc tráo ảnh: một VPS + script vẫn đủ, và đơn giản hơn nhiều. Chúng đáng giá khi (a) nhiều người cùng deploy và cần chốt chặn, (b) khách yêu cầu truy vết, duyệt trước production và đổi bản không gián đoạn, (c) tải lên xuống đủ rõ để trả tiền theo mức dùng thay vì giữ máy chạy cả ngày. Nói được điều này trong phỏng vấn cho thấy bạn chọn công cụ theo vấn đề chứ không theo mốt.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tag là bắt buộc, không phải lời nhắc.</strong> Mọi resource group có owner/env/cost; nhiều công ty dùng Azure Policy để chặn tạo tài nguyên thiếu tag (bài 1.5). <code>TAG_MISSING</code> ở đây là bản "đọc báo cáo" của việc đó.</li>
<li><strong>Intern thường chỉ có Reader hoặc Contributor ở một resource group</strong> của subscription khách. Với quyền Reader, <code>az vm list --show-details</code> vẫn chạy: bạn hoàn toàn làm được "quét VM stopped" mà không động vào gì.</li>
<li><strong>Tắt máy theo giờ làm việc</strong> là việc của lịch (automation, hoặc pipeline đặt lịch), và luôn là <code>deallocate</code>. Máy dev để chạy 24/7 là một nguồn "hoá đơn bất ngờ" quen thuộc khi ngân sách chưa có cảnh báo.</li>
<li><strong>Đổi bản qua slot, kèm duyệt.</strong> Pipeline deploy vào slot staging, chạy kiểm thử, rồi một người duyệt trước khi swap (bài 9.5). Cài đặt khác theo môi trường luôn dính slot; thiếu là việc review phải bắt.</li>
<li><strong>Khách outsourcing hay hỏi truy vết:</strong> việc nào, commit nào, bản nào đang ở production. Bộ kiểm hạ tầng trong pipeline là một phần của câu trả lời đó (bài 8.3).</li>
<li><strong>Một lệnh dọn cho lab.</strong> Thói quen "mọi thứ thử nghiệm trong một resource group riêng có tag <code>env=lab</code>" cho phép xoá bằng một lệnh và cho phép người khác biết nó là đồ thử.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Em tắt VM bằng <code>sudo poweroff</code> rồi thì có hết tính tiền không?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Chưa. Máy chuyển sang Stopped nhưng vẫn giữ phần cứng nên vẫn tính tiền máy; muốn ngừng tính tiền máy phải deallocate (<code>az vm deallocate</code>). Đĩa managed thì vẫn tính theo dung lượng dù máy ở trạng thái nào.</li>
<li><em>Đào sâu:</em> "Vậy sao Azure không tự deallocate khi OS tắt?" Stopped giữ phần cứng đã cấp nên bật lại nhanh và chắc có chỗ; deallocate trả phần cứng, nên bật lại phải cấp phát lại (có thể chậm, hoặc gặp lỗi thiếu năng lực ở vùng đó).</li>
<li><em>Lỗi hay gặp:</em> nói "tắt là hết tiền" (đúng với laptop, sai với VM), hoặc quên rằng đĩa vẫn tính tiền.</li>
</ul>
<p><strong>2. (Fresher) "Deployment slot dùng để làm gì và cài đặt nào nên dính slot?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Slot là bản ứng dụng có hostname riêng để thử trước khi đổi vào production; swap đổi định tuyến sau khi khởi động ấm. Cài đặt khác nhau giữa môi trường (chuỗi kết nối, <code>APP_ENV</code>) phải đánh dấu slot setting để ở lại slot; cài đặt đi theo mã (cờ tính năng) thì không.</li>
<li><em>Đào sâu:</em> "Nếu quên đánh dấu thì sao?" Sau swap, production có thể cầm giá trị của staging; rollback bằng swap lại đúng hai slot.</li>
<li><em>Lỗi hay gặp:</em> nghĩ swap "copy file"; nghĩ plan Basic có slot.</li>
</ul>
<p><strong>3. (1–2 năm) "Có ba việc: API chính, job nhập CSV một lần, worker nhận hàng đợi dồn lúc vắng lúc. Em chọn gì cho từng việc, vì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> API chính → App Service (hoặc Container Apps nếu đã là container và cần co giãn, min replicas ≥ 1 để tránh khởi động nguội). Job một lần → ACI (hoặc Container Apps job), restart policy <code>Never</code>/<code>OnFailure</code>. Worker hàng đợi → Functions queue trigger hoặc Container Apps với luật co giãn theo hàng đợi.</li>
<li><em>Đào sâu:</em> "Vì sao không để job CSV ở <code>Always</code>?" Xong lại chạy lại mãi, ghi trùng và đốt tiền theo giây.</li>
<li><em>Lỗi hay gặp:</em> "cái gì cũng VM cho quen"; không hỏi "chạy mãi hay xong là dừng".</li>
</ul>
<p><strong>4. (3+ năm) "Autoscale flapping là gì và em thiết kế ngưỡng thế nào để tránh?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Lên rồi xuống liên tục vì ngưỡng VÀO quá gần ngưỡng RA: bớt một máy làm số đo dự kiến vượt ngưỡng RA, hệ thống lại thêm máy. Thiết kế: khoảng cách đủ rộng giữa hai ngưỡng, ước lượng số đo sau khi bớt (tải tổng không đổi), cooldown đủ dài, và luôn có luật VÀO; kiểm bằng thử tải.</li>
<li><em>Đào sâu:</em> "Em kiểm cấu hình này tự động trong pipeline thế nào?" Một bước kiểm tĩnh trên tệp cấu hình (như <code>FLAP_RISK</code> ở lab) trong PR, cộng what-if/plan của Bicep hoặc Terraform ở chương 10, cộng thử tải thật ở staging.</li>
<li><em>Lỗi hay gặp:</em> coi công thức của lab là thuật toán của Azure (nó là ước lượng; Azure có kiểm flapping riêng), hoặc bỏ qua cooldown.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là <code>diff compute.mjs compute.solution.mjs</code> chạy thật ở máy soạn: dòng bắt đầu bằng <code>&lt;</code> là bản khởi đầu, <code>&gt;</code> là lời giải. Chỉ năm hàm khác nhau (cùng dòng đầu tệp):</p>
<div class="out">1c1
&lt; // compute.mjs — bộ kiểm kế hoạch chạy ứng dụng LabFlow (Lab 4). Năm hàm bạn sửa đánh dấu [SỬA]; phần còn lại viết sẵn.
---
&gt; // compute.solution.mjs — LỜI GIẢI của Lab 4. Năm hàm [SỬA] đã sửa; phần còn lại giống compute.mjs.
8c8
&lt;   return power === 'VM running';
---
&gt;   return power === 'VM running' || power === 'VM stopped';
15a16
&gt;   if (def &lt; minimum || def &gt; maximum) out.push({ code: 'DEFAULT_OUT_OF_RANGE', subject: s.name });
22c23,25
&lt;     if (outRules.length &gt; 0 &amp;&amp; r.threshold &gt;= lowestOut) out.push({ code: 'FLAP_RISK', subject: &#96;&#36;{s.name}/&#36;{r.id}&#96; });
---
&gt;     const n = Math.max(1, minimum);
&gt;     const projected = (r.threshold * (n + r.by)) / n; // tải tổng giữ nguyên, bớt &#96;by&#96; máy ở mức nhỏ nhất
&gt;     if (outRules.length &gt; 0 &amp;&amp; projected &gt; lowestOut) out.push({ code: 'FLAP_RISK', subject: &#96;&#36;{s.name}/&#36;{r.id}&#96; });
28c31
&lt; export const supportsSlots = (sku) =&gt; /^S[123]$/i.test(sku);
---
&gt; export const supportsSlots = (sku) =&gt; /^(S[123]|P&#92;d+(m)?v&#92;d|I&#92;d+(m)?v&#92;d)$/i.test(sku);
33c36
&lt;     if (!v.perEnv &amp;&amp; v.slot) out.push({ code: 'SETTING_WILL_TRAVEL', subject: &#96;&#36;{app.name}/&#36;{k}&#96; });
---
&gt;     if (v.perEnv &amp;&amp; !v.slot) out.push({ code: 'SETTING_WILL_TRAVEL', subject: &#96;&#36;{app.name}/&#36;{k}&#96; });
42,43c45,50
&lt;   if (t.container) return ['aci'];
&lt;   return ['vm'];
---
&gt;   if (t.needsK8sApi) return ['aks'];
&gt;   if (t.trigger === 'timer' || t.trigger === 'queue') return t.container ? ['container-apps'] : ['functions', 'container-apps'];
&gt;   if (t.finite &amp;&amp; t.container) return ['aci', 'container-apps'];
&gt;   if (t.webApp) return t.container ? ['app-service', 'container-apps'] : ['app-service'];
&gt;   if (t.container &amp;&amp; t.longRunning) return ['container-apps'];
&gt;   return [];
49c56,57
&lt;   if (j.finite &amp;&amp; j.restartPolicy === 'Never') out.push({ code: 'RESTART_LOOP', subject: j.name });
---
&gt;   if (j.finite &amp;&amp; j.restartPolicy === 'Always') out.push({ code: 'RESTART_LOOP', subject: j.name });
&gt;   if (!j.finite &amp;&amp; j.restartPolicy === 'Never') out.push({ code: 'NEVER_RESTARTS', subject: j.name });</div>
<p>Điểm đáng nhớ: (1) <code>acceptableHosts</code> kiểm "điều kiện cứng" (hệ điều hành, Kubernetes) <em>trước</em> khi nhìn cách được kích hoạt, nếu không một ứng dụng cần driver sẽ bị xếp vào Functions chỉ vì có timer; (2) <code>FLAP_RISK</code> dùng ngưỡng RA <em>thấp nhất</em>, vì luật nào bắn trước thì luật đó gây flapping; (3) hàm trả danh sách rỗng khi không biết, và <code>planProblems</code> biến "không biết" thành phát hiện chứ không im lặng.</p>
<p>Kế hoạch sau khi sửa (<code>11-fix-plan.mjs</code> sửa 13 chỗ rồi ghi <code>compute-plan.fixed.json</code>); máy soạn chạy thật:</p>
<div class="out">trước: 13 phát hiện; sau khi sửa: 0</div>
<div class="out">kế hoạch labflow-compute: 0 phát hiện
tổng theo mã: (không có)</div>
<p>Mỗi phát hiện ứng một dòng sửa: bổ sung tag, <code>power</code> thành <code>VM deallocated</code>, <code>default</code> về 2, ngưỡng VÀO 60 về 30, thêm luật VÀO cho <code>vmss-nobrake</code>, plan B1 lên S1 kèm health check, hai cài đặt thành slot setting, <code>import-sensors</code> thành <code>OnFailure</code>, <code>reminder</code> sang Functions, <code>gateway-mesh</code> sang AKS. Lưu ý quyết định cuối: <code>gateway-mesh</code> chuyển sang AKS là quyết định <em>của người</em> (nó thật sự cần API Kubernetes?), bộ kiểm chỉ nói "nếu cần API Kubernetes thì Container Apps không đủ". Nếu lưới dịch vụ ấy không thật sự cần API Kubernetes, sửa <code>traits</code> chứ đừng sửa <code>host</code>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node check-compute.mjs ./compute.mjs</code> và ghi lại số phép thử đạt trước khi sửa gì.</li>
<li>Sửa <code>billsCompute</code> và <code>jobProblems</code> (hai hàm ngắn nhất), chạy lại: số phép thử đạt phải tăng.</li>
<li>Sửa nốt ba hàm; dừng khi thấy <code>34/34 phép thử đạt</code>. Chạy <code>node report-compute.mjs ./compute.mjs</code> và đối chiếu với 13 phát hiện ở trên.</li>
<li>Mở <code>moc4.yml</code>, điền thẻ cho đề tài của bạn (3 thành phần), chạy <code>node check-moc4.mjs moc4.yml ./compute.mjs</code> tới khi "ĐẠT".</li>
</ol><p><strong>Đạt khi:</strong> <code>check-compute.mjs</code> in <code>34/34 phép thử đạt</code> và <code>check-moc4.mjs</code> in "ĐẠT: thẻ Mốc 4 hợp lệ".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">deallocate (giải phóng phần cứng)</span><span class="v">Trạng thái VM ngừng tính tiền máy; khác với Stopped, vẫn giữ phần cứng và vẫn tính tiền.</span></div>
<div class="kv"><span class="k">flapping (lên xuống liên tục)</span><span class="v">Co giãn tự động lặp thêm rồi bớt máy vì ngưỡng RA và VÀO quá sát nhau.</span></div>
<div class="kv"><span class="k">deployment slot (slot triển khai)</span><span class="v">Bản app có hostname riêng trong cùng web app; swap đổi chỗ với production.</span></div>
<div class="kv"><span class="k">slot setting (cài đặt dính slot)</span><span class="v">Cài đặt ở lại slot khi swap; dùng cho giá trị khác nhau giữa môi trường.</span></div>
<div class="kv"><span class="k">restart policy (chính sách khởi động lại)</span><span class="v">Quy định ACI chạy lại container khi nó thoát: Always, Never, OnFailure.</span></div>
<div class="kv"><span class="k">health check (kiểm tra sức khoẻ)</span><span class="v">Đường mà nền tảng gọi định kỳ; instance trả lỗi bị loại khỏi bộ cân bằng tải, nhưng chỉ khi plan có từ 2 instance trở lên (chỉ có một thì không còn instance nào để chuyển sang).</span></div>
<div class="kv"><span class="k">traits (đặc điểm khối việc)</span><span class="v">Các cờ trong thẻ Mốc 4 (webApp, trigger, finite, container…) dùng để chọn chỗ chạy.</span></div>
<div class="kv"><span class="k">tag (nhãn tài nguyên)</span><span class="v">Cặp khoá-giá trị gắn lên tài nguyên; ở lab dùng owner, env, cost.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tắt VM trong hệ điều hành chưa ngừng tính tiền máy; chỉ <em>deallocate</em> mới ngừng, và đĩa vẫn tính.</li>
<li>Hạ tầng đổi bản và co giãn hỏng ở chỗ ít ai nhìn: cài đặt không dính slot, ngưỡng RA/VÀO sát nhau, thiếu luật VÀO.</li>
<li>Chọn chỗ chạy bắt đầu từ hai câu: "được kích hoạt bởi gì?" và "chạy mãi hay xong là dừng?"; điều kiện cứng (hệ điều hành, API Kubernetes) thắng mọi sở thích.</li>
<li>Bộ kiểm chỉ đúng khi quy tắc của nó đúng: ghi rõ đâu là quy tắc của Azure, đâu là quy tắc của lab, và kiểm cả trạng thái thật chứ không chỉ bản vẽ.</li>
<li>Mọi thứ thử nghiệm trong một resource group riêng có tag, dọn bằng một lệnh <code>az group delete</code>.</li>
<li>Một VPS + script vẫn đủ cho một người, tải vừa; cơ chế của chương này đáng giá khi có nhiều người, khách yêu cầu truy vết, hoặc tải lên xuống rõ.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Virtual Machines — tài liệu chính thức</span><span class="lc-sub">Trạng thái nguồn, tính tiền và cách dừng/deallocate: nền của hàm <code>billsCompute</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure App Service — tài liệu chính thức</span><span class="lc-sub">Plan, slot, cài đặt dính slot, health check: nền của <code>slotProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tham chiếu lệnh</span><span class="lc-sub">Tra <code>az vm</code>, <code>az webapp</code>, <code>az container</code>, <code>az group</code> và cách dùng <code>--query</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">So sánh dịch vụ AWS và Azure</span><span class="lc-sub">Bảng đối chiếu chính thức dùng cho bảng ở đầu bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.7 — Chapter 4 quiz (8 questions)|||4.7 — Kiểm tra chương 4 (8 câu)",
      slug: "azd-4-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 4: trạng thái và tiền máy ảo, sshd, autoscale (ngưỡng bớt máy vô tác dụng), slot và cài đặt dính, managed identity theo slot, timer UTC, restart policy ACI và chọn chỗ chạy container.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.7 · Quiz</span>
<h2>Before you pay for compute on Azure, you can say what runs where, what it costs while idle and what breaks when you swap</h2>
<p class="lead">Eight situations from the six lessons of Chapter 4 (virtual machines, scale sets, App Service, Functions and Container Apps, Container Instances, and the lab). You have 12 minutes. Read the command or the setting in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which VM states still bill the compute and which command releases the hardware.</li>
<li>I can read an sshd_config.d drop-in order and check the effective value with sshd -T.</li>
<li>I can tell, by doing the arithmetic, when a scale-in threshold is too close to the scale-out one: Azure then skips the scale-in (the group gets stuck), and a tool without that check would flap.</li>
<li>I can say what travels with a swap (app settings, code) and what stays with the slot (managed identity).</li>
<li>I can read a timer expression in UTC and convert it to Vietnam time.</li>
<li>I can pick a restart policy for a finite job, and choose between ACI, Container Apps, AKS and a VM.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1 Virtual Machines</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">4.2 Availability and scale</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 App Service</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4 Functions and Container Apps</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">4.5 Container Instances</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-6-lab">4.6 Lab 4</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">One VM is a bundle</span><span class="lz-d">Stopped still bills the compute; only deallocated releases it. Disks, keys and cloud-init belong to the bundle.</span></div><div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Spread and scale</span><span class="lz-d">Zones and scale sets; the scale-in threshold needs a gap below the scale-out one: Azure skips a scale-in whose estimate would trigger scale-out (the group gets stuck), a naive tool flaps.</span></div><div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">App Service and slots</span><span class="lz-d">Settings travel with the swap unless sticky; each slot has its own managed identity.</span></div><div class="lz-step"><span class="lz-k">4.4–4.5</span><span class="lz-t">Serverless and containers</span><span class="lz-d">Timer in UTC, queue retries and poison queue, restart policy, per-second billing.</span></div><div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Audit before paying</span><span class="lz-d">A checker reads the compute plan and flags idle cost, flapping, missing slots and wrong hosts.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the name of a state or a setting.</strong> "Stopped", "scale in", "sticky", "restart on failure" all sound like they do one obvious thing. Before you answer, write down what the system really does with the number or the flag in front of you (does the billing stop, what is the load after one VM leaves, which settings are marked) and check the real state with a command instead of trusting the word.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then rerun the matching simulation or command of that lesson. At work or in an interview, saying "I would check the effective state first" and naming the command is a better answer than a guess.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — App Service documentation</span><span class="lc-sub">Plans, slots, app settings and health checks, the official source for questions 4 and 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Virtual Machines documentation</span><span class="lc-sub">States and billing, sizes, disks and scale sets, the official source for questions 1 to 3.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — AWS to Azure services comparison</span><span class="lc-sub">The official map between AWS and Azure services, useful for the host choice in question 8.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.7 · Kiểm tra</span>
<h2>Trước khi trả tiền cho tính toán trên Azure, bạn nói được cái gì chạy ở đâu, đứng yên tốn gì và swap thì hỏng chỗ nào</h2>
<p class="lead">Tám tình huống rút từ sáu bài của Chương 4 (máy ảo, scale set, App Service, Functions và Container Apps, Container Instances, và lab). Bạn có 12 phút. Đọc kỹ lệnh hoặc cấu hình trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được trạng thái nào của máy ảo vẫn tính tiền tính toán và lệnh nào trả phần cứng.</li>
<li>Tôi đọc được thứ tự các tệp trong sshd_config.d và kiểm được giá trị đang có hiệu lực bằng sshd -T.</li>
<li>Tôi tự tính được khi nào ngưỡng bớt máy quá sát ngưỡng thêm máy của autoscale (tự co giãn): Azure sẽ bỏ qua lần bớt (nhóm kẹt không co lại), còn công cụ không có bước kiểm đó thì dao động.</li>
<li>Tôi nói được cái gì đi theo swap (đổi chỗ slot: app settings, mã) và cái gì ở lại với slot (managed identity, danh tính gắn vào tài nguyên).</li>
<li>Tôi đọc được biểu thức timer theo UTC và đổi sang giờ Việt Nam.</li>
<li>Tôi chọn được restart policy (chính sách chạy lại) cho việc hữu hạn, và chọn giữa ACI, Container Apps, AKS và máy ảo.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1 Máy ảo</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">4.2 Sẵn sàng và mở rộng</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 App Service</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-4-functions">4.4 Functions và Container Apps</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">4.5 Container Instances</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-4-6-lab">4.6 Lab 4</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Một máy ảo là một bó</span><span class="lz-d">Stopped (đã dừng) vẫn tính tiền máy; chỉ deallocated (đã giải phóng) mới trả phần cứng. Đĩa, khoá và cloud-init thuộc cái bó đó.</span></div><div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Rải và co giãn</span><span class="lz-d">Zone (vùng sẵn sàng) và scale set; ngưỡng bớt máy phải thấp hơn ngưỡng thêm máy đủ xa: Azure bỏ qua lần bớt mà ước lượng sẽ bật lại luật thêm (nhóm kẹt không co lại), công cụ ngây thơ thì dao động.</span></div><div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">App Service và slot</span><span class="lz-d">Cài đặt đi theo swap trừ khi đánh dấu dính slot; mỗi slot có managed identity riêng.</span></div><div class="lz-step"><span class="lz-k">4.4–4.5</span><span class="lz-t">Serverless và container</span><span class="lz-d">Timer tính theo UTC, queue (hàng đợi) thử lại và poison queue (hàng đợi tin hỏng), restart policy, tính tiền theo giây.</span></div><div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Kiểm trước khi trả tiền</span><span class="lz-d">Bộ kiểm đọc kế hoạch tính toán và báo tiền chạy không, dao động, thiếu slot, chọn sai chỗ chạy.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào tên của một trạng thái hay một cài đặt.</strong> "Stopped", "scale in" (bớt máy), "sticky" (dính slot), "restart on failure" (chạy lại khi lỗi) đều nghe như chỉ làm một việc hiển nhiên. Trước khi chọn, hãy viết ra hệ thống thật sự làm gì với con số hay cờ đang có trước mặt (tiền có dừng không, bớt một máy thì tải còn bao nhiêu, cài đặt nào đã được đánh dấu), rồi kiểm trạng thái thật bằng lệnh thay vì tin vào chữ.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi chạy lại mô phỏng hoặc lệnh tương ứng của bài đó. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm trạng thái đang có hiệu lực trước" kèm đúng tên lệnh tốt hơn là đoán.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu App Service</span><span class="lc-sub">Plan, slot, app settings và health check, nguồn chính thức cho câu 4 và 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Virtual Machines</span><span class="lc-sub">Trạng thái và tính tiền, cỡ máy, đĩa và scale set, nguồn chính thức cho câu 1 đến 3.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Đối chiếu dịch vụ AWS và Azure</span><span class="lc-sub">Bản đồ chính thức giữa dịch vụ AWS và Azure, hữu ích cho việc chọn chỗ chạy ở câu 8.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate runs sudo shutdown -h now inside the Ubuntu VM vm-labflow-01 and says \"done, it costs nothing now\". You run az vm get-instance-view and see the status VM stopped (PowerState/stopped). What is true?|||Một đồng đội chạy sudo shutdown -h now bên trong máy Ubuntu vm-labflow-01 rồi nói \"xong, giờ nó không tốn tiền\". Bạn chạy az vm get-instance-view và thấy trạng thái VM stopped (PowerState/stopped). Điều nào đúng?",
            "options": [
              "Compute billing has stopped because the operating system is off; only the disks are still charged|||Tiền tính toán đã dừng vì hệ điều hành đã tắt hẳn; từ giờ chỉ còn tính tiền đĩa",
              "Compute billing stops only after you remove the public IP address from the VM|||Tiền tính toán chỉ dừng sau khi bạn gỡ địa chỉ IP công khai khỏi máy",
              "Compute billing continues until az vm deallocate; the disks are still charged after that|||Tiền tính toán vẫn chạy tới khi az vm deallocate; sau đó đĩa vẫn bị tính",
              "Only az vm delete stops compute billing, because deallocate just pauses the VM|||Chỉ az vm delete mới dừng tiền tính toán, vì deallocate chỉ tạm dừng máy"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Stopped (from inside the OS or with az vm stop) keeps the hardware reserved for you, so the VM size is still billed; only Deallocated releases it. The disks are billed in both cases, so option A is the tempting mistake: it gets the OS right but the billing state wrong. Deleting is not required to stop compute billing.|||Stopped (tắt trong hệ điều hành hoặc bằng az vm stop) vẫn giữ phần cứng cho bạn, nên cỡ máy vẫn bị tính tiền; chỉ Deallocated mới trả phần cứng. Đĩa bị tính ở cả hai trạng thái. Vì vậy phương án A là cái bẫy: đúng về hệ điều hành nhưng sai về trạng thái tính tiền. Không cần xoá máy mới dừng được tiền tính toán."
          },
          {
            "question": "Cloud-init on the VM writes /etc/ssh/sshd_config.d/50-cloud-init.conf with PasswordAuthentication yes. You add 99-labflow.conf with PasswordAuthentication no and reload sshd, yet sudo sshd -T | grep -i passwordauthentication still prints passwordauthentication yes. Why, and what is the fix?|||Cloud-init ghi /etc/ssh/sshd_config.d/50-cloud-init.conf với PasswordAuthentication yes. Bạn thêm 99-labflow.conf với PasswordAuthentication no rồi reload sshd, nhưng sudo sshd -T | grep -i passwordauthentication vẫn in passwordauthentication yes. Vì sao, và sửa thế nào?",
            "options": [
              "sshd keeps the first value read, in alphabetical order, so 50- wins; rename yours to 10-labflow.conf|||sshd giữ giá trị đọc đầu tiên theo thứ tự chữ cái nên 50- thắng; đổi tên tệp thành 10-labflow.conf",
              "sshd reads these files only at boot, so the change appears after a full reboot of the VM|||sshd chỉ đọc các tệp này lúc khởi động nên thay đổi chỉ có hiệu lực sau khi khởi động lại cả máy",
              "Azure resets the setting to yes whenever a VM has a public IP, so it cannot be changed|||Azure đặt lại thành yes mỗi khi máy có IP công khai nên không đổi được",
              "The last value wins, so 99- should have worked; the output must be a cache from before the sshd reload|||Giá trị đọc sau cùng thắng nên 99- lẽ ra phải chạy; kết quả in ra chắc là bộ nhớ đệm từ trước lần reload"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "For most sshd options the first value read wins, and the drop-in files are read in alphabetical order, so 50-cloud-init.conf beats 99-labflow.conf. The demo of lesson 4.1 shows exactly this: the 99- file loses, the 10- file wins. Option D is the habit from many other config files (last wins), which is wrong for sshd. Always check the effective value with sshd -T, not the file you edited.|||Với hầu hết tuỳ chọn sshd, giá trị đọc đầu tiên thắng, và các tệp trong thư mục .d được đọc theo thứ tự chữ cái, nên 50-cloud-init.conf thắng 99-labflow.conf. Demo của bài 4.1 cho đúng kết quả này: tệp 99- thua, tệp 10- thắng. Phương án D là thói quen từ nhiều tệp cấu hình khác (giá trị sau cùng thắng), nhưng sshd thì không vậy. Luôn kiểm giá trị đang có hiệu lực bằng sshd -T, đừng tin vào tệp bạn vừa sửa."
          },
          {
            "question": "A scale set vmss-batch (Azure Monitor autoscale) has 3 VMs now, minimum 2, maximum 8. Rules: scale out by 1 when average CPU is above 70 percent; scale in by 1 when average CPU is below 60 percent. The load stays steady at about 59 percent average on 3 VMs. What does Azure do, and what is the right fix?|||Scale set vmss-batch (autoscale của Azure Monitor) đang có 3 máy, tối thiểu 2, tối đa 8. Luật: thêm 1 máy khi CPU trung bình trên 70 phần trăm; bớt 1 máy khi CPU trung bình dưới 60 phần trăm. Tải giữ đều khoảng 59 phần trăm trên 3 máy. Azure làm gì, và sửa thế nào?",
            "options": [
              "It scales in to 2 VMs, the same load shows about 88 percent, so it scales out again and the group flaps; shorten the cooldown to 1 minute|||Nó bớt còn 2 máy, cùng tải hiện khoảng 88 phần trăm nên lại thêm máy và nhóm dao động; rút cooldown xuống 1 phút",
              "It scales in to 2 VMs and stays there at about 59 percent, because the rule said below 60; no fix is needed|||Nó bớt còn 2 máy và đứng yên ở khoảng 59 phần trăm, vì luật nói dưới 60; không cần sửa gì",
              "Delete the scale-in rule so the group only grows and the scale-in estimate never blocks anything|||Xoá luật bớt máy để nhóm chỉ lớn lên và bước ước lượng khi bớt máy không còn chặn gì",
              "It estimates 88.5 percent on 2 VMs, above 70, so it skips the scale-in; set that threshold at 46 or lower|||Nó ước lượng 2 máy sẽ ở 88,5 phần trăm, trên 70, nên bỏ qua lần bớt; đặt ngưỡng bớt từ 46 trở xuống"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Azure Monitor autoscale checks for flapping before it scales in: it estimates the metric after removing one VM, 59 x 3 / 2 = 88.5 percent, sees that this is above the scale-out rule at 70, and skips the scale-in. So the group does not oscillate; it stays stuck at 3 VMs and never shrinks to 2, and the threshold of 60 is a dead rule, so you keep paying for a VM you do not need. The ceiling for a scale-in threshold that can ever act is 70 x 2 / 3, about 46.7 percent, so use 46 or lower; 30 is safe (30 x 3 / 2 = 45). The tempting answer A describes the naive rule used by the simulations in labs 4.2 and 4.6, which only count the arithmetic; it would be true for a tool or a self-written script without this estimate, but not for Azure autoscale, and a shorter cooldown would not fix it anyway. B ignores that the same total load lands on fewer VMs, and C removes the ability to shrink at all.|||Autoscale của Azure Monitor kiểm flapping trước khi bớt máy: nó ước lượng số đo sau khi bớt một máy, 59 x 3 / 2 = 88,5 phần trăm, thấy cao hơn luật thêm máy ở 70 và bỏ qua lần bớt đó. Vì vậy nhóm không dao động; nó kẹt ở 3 máy, không bao giờ co về 2, và ngưỡng 60 là luật vô tác dụng nên bạn vẫn trả tiền cho một máy không cần. Trần của ngưỡng bớt máy còn có tác dụng là 70 x 2 / 3, khoảng 46,7 phần trăm, nên dùng 46 trở xuống; 30 là an toàn (30 x 3 / 2 = 45). Đáp án A hấp dẫn nhất mô tả luật 'ngây thơ' mà mô phỏng ở lab 4.2 và 4.6 chỉ tính số học; nó đúng với công cụ hay script tự viết không có bước ước lượng này, nhưng không đúng với autoscale của Azure, và rút cooldown cũng không sửa được. B quên rằng cùng tổng tải sẽ dồn lên ít máy hơn, còn C bỏ luôn khả năng co lại."
          },
          {
            "question": "A pipeline sets DATABASE_URL (the staging database) and FEATURE_NEW_UI=on on the staging slot with az webapp config appsettings set --slot staging --settings ..., without --slot-settings. After a swap of staging into production, which database does production use?|||Một pipeline đặt DATABASE_URL (CSDL staging) và FEATURE_NEW_UI=on trên slot staging bằng az webapp config appsettings set --slot staging --settings ..., không có --slot-settings. Sau khi swap staging vào production, production dùng CSDL nào?",
            "options": [
              "The production database, because App Service never swaps app settings with the code|||CSDL production, vì App Service không bao giờ swap app settings cùng mã",
              "The staging database: unmarked settings travel with the app; mark DATABASE_URL as a slot setting|||CSDL staging: cài đặt không đánh dấu đi theo ứng dụng; hãy đặt DATABASE_URL là slot setting",
              "The swap is refused, because the two slots have different values for the same setting|||Swap bị từ chối, vì hai slot có giá trị khác nhau cho cùng một cài đặt",
              "The production database, because only FEATURE_NEW_UI travels and every URL setting always stays in its slot|||CSDL production, vì chỉ FEATURE_NEW_UI đi theo còn mọi cài đặt có dạng URL thì luôn ở lại slot của nó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "App settings and connection strings swap with the content unless you mark them as slot (sticky) settings, for example with --slot-settings. Without the mark, DATABASE_URL moves to production with the new code and production now reads staging data. App Service has no rule about the name or the shape of a value; only the mark decides. The swap is not refused because of different values.|||App settings và connection string được swap cùng nội dung, trừ khi bạn đánh dấu là slot setting (dính slot), ví dụ bằng --slot-settings. Không đánh dấu thì DATABASE_URL đi sang production cùng mã mới và production đọc dữ liệu staging. App Service không có luật theo tên hay hình dạng giá trị; chỉ dấu đánh dấu quyết định. Swap không bị từ chối chỉ vì hai slot có giá trị khác nhau."
          },
          {
            "question": "Production reads a secret with a Key Vault reference and works. After you create the slot staging and deploy, the app in staging gets the raw text @Microsoft.KeyVault(...) instead of the secret. Production's system-assigned managed identity has the role Key Vault Secrets User on the vault. What is the cause?|||Production đọc bí mật bằng Key Vault reference và chạy tốt. Sau khi tạo slot staging và deploy, app trong staging nhận nguyên chuỗi @Microsoft.KeyVault(...) thay vì bí mật. Managed identity (gán bởi hệ thống) của production có vai trò Key Vault Secrets User trên vault. Nguyên nhân là gì?",
            "options": [
              "Key Vault references are not supported in slots, so you must copy the secret value into the app setting by hand|||Key Vault reference không được hỗ trợ trong slot, nên phải chép giá trị bí mật vào cài đặt",
              "Each slot has its own managed identity; grant Key Vault Secrets User to the staging slot's identity|||Mỗi slot có managed identity riêng; hãy cấp Key Vault Secrets User cho identity của slot staging",
              "The staging slot inherits the identity of production, so the vault firewall must be blocking it|||Slot staging thừa hưởng sẵn identity của production, nên chắc chắn là tường lửa của vault đang chặn nó",
              "Production needs the Owner role on the vault before staging can resolve references|||Production cần vai trò Owner trên vault thì staging mới giải được tham chiếu"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Managed identities belong to a slot and stay with it during a swap, so the new slot needs its own role assignment (or a shared user-assigned identity). A reference that cannot be resolved reaches the app as plain text, which is what you see. Copying the secret into the setting defeats the point of the vault, and the staging slot does not inherit production's identity.|||Managed identity thuộc về từng slot và ở lại với slot khi swap, nên slot mới cần được gán vai trò riêng (hoặc dùng chung một user-assigned identity). Tham chiếu không giải được sẽ đến tay app dưới dạng chữ thường, đúng như bạn thấy. Chép bí mật vào cài đặt là bỏ mất mục đích của vault, và slot staging không thừa hưởng identity của production."
          },
          {
            "question": "An Azure Functions timer must send booking reminders at 08:30 Vietnam time (UTC+7) every day. A teammate writes the schedule \"0 30 8 * * *\" and changes nothing else. When does it run, by default?|||Một timer của Azure Functions phải gửi nhắc lịch lúc 08:30 giờ Việt Nam (UTC+7) mỗi ngày. Đồng đội viết lịch \"0 30 8 * * *\" và không đổi gì khác. Mặc định nó chạy lúc nào?",
            "options": [
              "At 08:30 Vietnam time, because Azure uses the time zone of the region the function app is in|||Lúc 08:30 giờ Việt Nam, vì Azure dùng múi giờ của vùng đặt function app",
              "At 01:30 Vietnam time, because the schedule is converted from the developer's laptop time zone|||Lúc 01:30 giờ Việt Nam, vì lịch được đổi từ múi giờ máy tính của lập trình viên",
              "At 08:30 Vietnam time only if the app was deployed from a computer with a Vietnam time zone|||Lúc 08:30 giờ Việt Nam chỉ khi app được deploy từ máy có múi giờ Việt Nam",
              "At 15:30 Vietnam time, because the expression is read in UTC; write \"0 30 1 * * *\" instead|||Lúc 15:30 giờ Việt Nam, vì biểu thức đọc theo UTC; hãy viết \"0 30 1 * * *\""
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The timer expression has six fields (second, minute, hour, day, month, weekday) and is read in UTC by default. 08:30 UTC is 15:30 in Vietnam (UTC+7), and 01:30 UTC is 08:30 in Vietnam. A time zone setting exists only on some hosting plans, so the portable habit is to write UTC and put the conversion in a comment. Neither the region nor the laptop time zone is used.|||Biểu thức timer có sáu trường (giây, phút, giờ, ngày, tháng, thứ) và mặc định được đọc theo UTC. 08:30 UTC là 15:30 ở Việt Nam (UTC+7), còn 01:30 UTC là 08:30 ở Việt Nam. Cài đặt múi giờ chỉ có trên một số gói hosting, nên thói quen an toàn là viết UTC và ghi phép đổi trong comment. Không dùng múi giờ của vùng hay của máy tính cá nhân."
          },
          {
            "question": "A container job report-weekly computes a report, exits with code 0 on success and code 1 on failure. You want Azure Container Instances to retry it when it fails and to stop when it succeeds. Which restart policy fits?|||Container job report-weekly tính một báo cáo, thoát mã 0 khi thành công và mã 1 khi lỗi. Bạn muốn Azure Container Instances chạy lại khi nó lỗi và dừng khi nó thành công. Chính sách restart nào hợp?",
            "options": [
              "OnFailure|||OnFailure",
              "Always, and rely on exit code 0 to stop it|||Always, và trông vào mã thoát 0 để nó dừng",
              "Never|||Never",
              "Always, because a finished container group is deleted by Azure anyway|||Always, vì nhóm container đã chạy xong thì Azure tự xoá"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "OnFailure restarts on a non-zero exit and stops (Terminated) on exit 0, which is exactly the request. Always restarts even after exit 0, so a finished job loops (the RESTART_LOOP code of the lab in 4.6) and keeps costing money by the second. Never never retries, so one failure ends the job. Azure does not delete a container group by itself.|||OnFailure chạy lại khi mã thoát khác 0 và dừng (Terminated) khi thoát 0, đúng như yêu cầu. Always chạy lại cả sau khi thoát 0, nên việc đã xong vẫn lặp (mã RESTART_LOOP của lab 4.6) và tiếp tục tốn tiền theo giây. Never không bao giờ thử lại nên một lần lỗi là hết việc. Azure không tự xoá nhóm container."
          },
          {
            "question": "LabFlow's gateway is one container that must run all day, get more replicas when requests spike, and nobody needs the Kubernetes API or wants to manage servers. Which host fits best?|||Gateway của LabFlow là một container phải chạy suốt ngày, thêm bản sao khi lượng yêu cầu tăng vọt, không ai cần API của Kubernetes và cũng không muốn quản lý server. Chỗ chạy nào hợp nhất?",
            "options": [
              "Azure Container Instances, because it is the simplest way to run one container and it adds replicas by itself|||Azure Container Instances, vì đó là cách đơn giản nhất để chạy một container và nó tự thêm bản sao",
              "A virtual machine with Docker installed, because it gives full control|||Một máy ảo cài Docker, vì nó cho toàn quyền kiểm soát",
              "Azure Container Apps, because it runs containers without a cluster and can scale replicas|||Azure Container Apps, vì nó chạy container không cần cụm và co giãn được số bản sao",
              "AKS, because every container that runs all day belongs in Kubernetes|||AKS, vì container nào chạy suốt ngày cũng nên ở trong Kubernetes"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Container Apps fits an always-on container that needs to scale and does not need Kubernetes itself. ACI is for one container or a short job and does not scale the group by itself, so it is the tempting wrong answer. A VM gives control you did not ask for, and AKS is for when you need the Kubernetes API. The lab 4.6 rule is the same: container running forever and no Kubernetes needed points to Container Apps.|||Container Apps hợp với container chạy liên tục, cần co giãn và không cần chính Kubernetes. ACI dành cho một container hoặc việc ngắn và không tự co giãn nhóm, nên là đáp án sai hấp dẫn nhất. Máy ảo cho quyền kiểm soát mà bạn không đòi hỏi, còn AKS dành cho khi bạn cần API Kubernetes. Luật của lab 4.6 cũng vậy: container chạy mãi và không cần Kubernetes thì chọn Container Apps."
          }
        ]
      },
    },
  ],
};
