/**
 * azure-devops — Chapter 3 — Networking / Chương 3 — Mạng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T12:36. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Networking|||Chương 3 — Mạng",
  description: "VNet, subnet, NSG và đưa ứng dụng ra internet.",
  lessons: [
    {
      title: "3.1 — VNets, subnets, NSGs vs VPCs and security groups|||3.1 — VNet, subnet, NSG so với VPC và security group",
      slug: "azd-3-1-vnet",
      type: "LESSON",
      isFreePreview: true,
      description: "Không gian địa chỉ VNet, NSG gắn subnet hoặc NIC, sáu quy tắc mặc định (cả VNet vào nhau được — khác security group AWS) và peering hai chiều không bắc cầu, có mô phỏng chạy thật và lab trên tài khoản Azure.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Networking</span>
<h2>VNets, subnets and NSGs: Azure lets machines in a VNet talk to each other by default — you have to lock it down yourself</h2>
<p class="lead">On AWS you drew a VPC, split it into subnets and wrote security groups. This lesson sets the Azure side next to it: the VNet (Virtual Network) address space, the NSG (Network Security Group) attached to a subnet or to a NIC (virtual network card), the six default rules, and peering (joining two VNets). By the end you can read an NSG, predict where a packet is allowed or dropped, and avoid the biggest trap for people coming from AWS: in Azure, machines in the same VNet are <em>allowed</em> to talk to each other from the start.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-3-1-vnet/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-3-1-vnet/</code>. The program text is in Vietnamese.</p></div>

<h3>First week of an internship: "why can everyone in the network reach this DB?" (hypothetical)</h3>
<p>Your lead gives you a small task: "The project VNet has three subnets: web, app, data. Find out why a machine in the web subnet can reach port 5432 on the DB, when I only want app to reach it." You open the data subnet's NSG: exactly one rule, "allow app to port 5432". You think "so web must be blocked". But web still gets in. This lesson explains why, and you will reproduce it with a program on your own machine.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">AWS 3.1 — VPC, CIDR and subnets</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3 — Security groups and NACLs</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-5-ket-noi">AWS 3.5 — Connecting networks</a>: how to read CIDR, why address ranges must not overlap, security groups being stateful while NACLs are not, and peering not being transitive. This lesson does not teach those again; it only shows where Azure is the same and where it differs.</p></div>

<h3>AWS ↔ Azure comparison for networking</h3>
<p>The table below comes from Microsoft's official comparison page (Azure Architecture Center, AWS professional → Networking; read 09 Dec 2026, page updated 04 Nov 2026), plus differences stated on other Azure pages:</p>
<table>
<thead><tr><th>Need</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Private network</td><td>VPC</td><td>Virtual Network (VNet)</td><td>VNets and subnets span all availability zones in a region; you do not split subnets per AZ (virtual-networks-overview page).</td></tr>
<tr><td>Firewall per machine / group</td><td>Security group (attached to an ENI)</td><td>Network security group (NSG)</td><td>Both are stateful. An NSG attaches to a subnet <em>or</em> a NIC; rules have a priority and can be Allow or Deny.</td></tr>
<tr><td>Firewall at the subnet edge</td><td>Network ACL (stateless)</td><td>The comparison page has no separate row; it says AWS layers stateful security groups with stateless network ACLs, while Azure uses stateful NSGs attached at the subnet or NIC level</td><td>Azure has no separate stateless object; an NSG on a subnet does the "building gate" job.</td></tr>
<tr><td>Join two networks</td><td>VPC peering</td><td>Virtual network peering</td><td>Two directions are two links; peering is not transitive on either side.</td></tr>
<tr><td>Custom route tables</td><td>Custom route table</td><td>User Defined Routes (UDR)</td><td>Only mentioned here; not covered in depth in this chapter.</td></tr>
<tr><td>Traffic logs</td><td>VPC Flow Logs</td><td>Virtual network flow logs</td><td>The NSG page states NSG flow logs retire on 30 Sep 2027, moving to virtual network flow logs.</td></tr>
<tr><td>Hub-style network joining</td><td>Transit Gateway</td><td>Azure Virtual WAN</td><td>Name only here; this course does not go deep.</td></tr>
</tbody></table>
<p>The most important thing is not in the table: <strong>an AWS security group blocks all inbound by default and you open doors one by one; an Azure NSG ships with a rule that lets the whole VNet in</strong>. The sections below prove it.</p>

<h3>Analogy: a city district and its buildings</h3>
<p>A VNet is a city district with its own address map. A subnet is one building in it. An NSG is the house-rules sheet at a gate: who may enter, through which door, who is banned. A sheet posted in the <em>building lobby</em> (attached to a subnet) applies to the whole building; a sheet on <em>one apartment door</em> (attached to a NIC) applies to that apartment only. Peering is a hidden gate between two districts. One difference from AWS: inside an Azure district, every building <em>already has a road to every other</em>; the default rules let residents visit each other freely. To separate buildings you must write the ban yourself.</p>

<h3>The VNet address space</h3>
<p>A VNet has one or more <strong>address spaces</strong> (written as CIDR, like <code>10.20.0.0/16</code>), and each subnet is a slice of it. Rules from the official FAQ page (virtual-networks-faq, updated 09 Jul 2026, read 09 Dec 2026):</p>
<ul>
<li>Azure reserves <strong>5 addresses</strong> in every subnet: the first four and the last one. The page's example for <code>192.168.1.0/24</code>: <code>.0</code> is the network address, <code>.1</code> the default gateway, <code>.2</code> and <code>.3</code> map Azure DNS, <code>.255</code> is broadcast. The count of 5 matches AWS, which you already learned.</li>
<li>The smallest IPv4 subnet is <code>/29</code> (8 addresses, 3 usable).</li>
<li>Subnets in one VNet must not overlap.</li>
<li>Do not use 224.0.0.0/4 (multicast), 255.255.255.255/32, 127.0.0.0/8, 169.254.0.0/16 or 168.63.129.16/32. Recommended ranges are RFC 1918 (10/8, 172.16/12, 192.168/16) and 100.64/10.</li>
<li>You can <strong>add, remove and modify</strong> a VNet's CIDR blocks after creation, and resize a subnet if no VM or service is deployed in it. This is gentler than the "wrong range means rebuild" fear.</li>
<li>Using a VNet costs nothing; you pay for what you place in it (virtual-networks-overview page).</li>
</ul>
<h3>Run it step by step 1 — let the CLI state the real syntax</h3>
<p>Before typing commands against a real account, we let Azure CLI 2.93.0 (the authoring machine) print the real parameters of the two commands we will use. The program only calls <code>--help</code> and touches no account.</p>
<div class="out">azure-cli 2.93.0

$ az network nsg rule create --help
    --priority          [Required] : Priority of the rule. The value can be between 100 and 4096.
                                     The priority number must be unique for each rule in the
                                     collection. The lower the priority number, the higher the
                                     priority of the rule.
    --access                       : Network traffic is allowed or denied.  Allowed values: Allow,
                                     Deny.  Default: Allow.
    --direction                    : Direction of the rule. The direction specifies if rule will be
                                     evaluated on incoming or outgoing traffic.  Allowed values:
                                     Inbound, Outbound.  Default: Inbound.
    --destination-port-ranges      : Space-separated list of ports or port ranges between 0-65535.
                                     Use '*' to match all ports.  Support shorthand-syntax, json-
                                     file and yaml-file. Try "??" to show more.  Default: ['80'].

$ az network vnet peering create --help
    --remote-vnet       [Required] : Name or ID of the remote VNet.
    --allow-vnet-access            : Whether the VMs in the local virtual network space would be
                                     able to access the VMs in remote virtual network space.
                                     Allowed values: 0, 1, f, false, n, no, t, true, y, yes.
    --allow-forwarded-traffic      : Whether the forwarded traffic from the VMs in the local virtual
                                     network will be allowed/disallowed in remote virtual network.
                                     Allowed values: 0, 1, f, false, n, no, t, true, y, yes.
</div>
<p>Three things to remember: <code>--priority</code> is required and lies between 100 and 4096, the smaller number wins; <code>--direction</code> defaults to Inbound; <code>--destination-port-ranges</code> defaults to <code>80</code> — if you forget it you just created a port-80 rule, not an all-ports rule. The <code>--allow-vnet-access</code> help line states no default, so the lab always sets this flag explicitly.</p>

<h3>Run it step by step 2 — plan the address ranges with arithmetic</h3>
<p>This is plain arithmetic (it does not simulate any Azure tool) on the LabFlow project's own ranges: VNet <code>10.20.0.0/16</code>, three <code>/24</code> subnets.</p>
<div class="out">Mỗi subnet bị Azure giữ 5 địa chỉ (4 đầu + 1 cuối) — theo learn.microsoft.com/azure/virtual-network/virtual-networks-faq
/16:  65536 địa chỉ → dùng được 65531
/24:    256 địa chỉ → dùng được 251
/26:     64 địa chỉ → dùng được 59
/27:     32 địa chỉ → dùng được 27
/28:     16 địa chỉ → dùng được 11
/29:      8 địa chỉ → dùng được 3

VNet labflow-vnet 10.20.0.0/16 = 65536 địa chỉ
snet-web   10.20.1.0/24  giữ: 10.20.1.0 10.20.1.1 10.20.1.2 10.20.1.3 10.20.1.255 | VM đầu tiên nhận thường là 10.20.1.4
snet-app   10.20.2.0/24  giữ: 10.20.2.0 10.20.2.1 10.20.2.2 10.20.2.3 10.20.2.255 | VM đầu tiên nhận thường là 10.20.2.4
snet-data  10.20.3.0/24  giữ: 10.20.3.0 10.20.3.1 10.20.3.2 10.20.3.3 10.20.3.255 | VM đầu tiên nhận thường là 10.20.3.4
đã chia 768 / 65536 địa chỉ; còn trống để mở rộng

Kiểm chồng lấn (peering không cho phép chồng):
10.20.0.0/16 vs 10.0.0.0/16 → không chồng
10.20.0.0/16 vs 10.20.128.0/17 → CHỒNG — không peering được
10.20.0.0/16 vs 10.30.0.0/16 → không chồng
10.20.0.0/16 vs 172.17.0.0/16 → không chồng
10.20.0.0/16 vs 192.168.0.0/24 → không chồng

Subnet đặt ngoài / chồng subnet khác:
10.99.0.0/24: ngoài dải VNet
10.20.1.128/25: chồng subnet đã có
10.20.4.0/24: hợp lệ</div>
<p>The second overlap line is what decides peering later: <code>10.20.0.0/16</code> and <code>10.20.128.0/17</code> overlap (the second half of the /16), so two VNets carrying those ranges cannot be peered. The FAQ says it directly: you cannot enable peering if the address spaces overlap. Keep every company VNet range in one shared plan <em>before</em> creating anything.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the default range for everything.</strong> <code>az network vnet create</code> without <code>--address-prefixes</code> gives the default <code>10.0.0.0/16</code> (per the command reference). If everyone on the team skips this flag, every VNet is <code>10.0.0.0/16</code> and none can peer with another. Always pass the range explicitly, taken from the plan.</p></div>

<h3>NSG: what the house rules contain</h3>
<p>An NSG is a list of <strong>security rules</strong>. Each rule has: a name, a <strong>priority</strong> (100–4096 for your rules), source, source port, destination, destination port, protocol, a <strong>direction</strong> (Inbound or Outbound) and an action, Allow or Deny. Azure walks from the smallest number up and <strong>stops at the first rule that matches</strong>. An NSG is <strong>stateful</strong>: allow inbound 443 and the reply packets go out without a separate outbound rule.</p>
<p>For source or destination you can write a CIDR, <code>*</code>, or a <strong>service tag</strong> — a name standing for a set of addresses Azure maintains. The three you meet most: <code>VirtualNetwork</code> (the VNet's address space <em>plus</em> peered VNets, on-premises networks connected through a gateway, and the prefixes used in UDRs — per the service tags page, updated 04 Nov 2026), <code>AzureLoadBalancer</code>, <code>Internet</code>. There are also <strong>application security groups</strong> (ASGs): you group VMs by role ("web", "app") and write rules by group instead of by IP; one rule cannot specify multiple ASGs or multiple service tags at once. NSGs also support <strong>augmented security rules</strong>: one rule can list several IP ranges and several ports.</p>

<h3>The six default rules — what surprises people from AWS</h3>
<p>Every new NSG already has six rules. You cannot delete them, but you can override them with a rule of a smaller number (network-security-groups-overview page, updated 23 Oct 2025):</p>
<table>
<thead><tr><th>Direction</th><th>Name</th><th>Priority</th><th>Source → Destination</th><th>Action</th></tr></thead>
<tbody>
<tr><td>Inbound</td><td>AllowVNetInBound</td><td>65000</td><td>VirtualNetwork → VirtualNetwork</td><td>Allow</td></tr>
<tr><td>Inbound</td><td>AllowAzureLoadBalancerInBound</td><td>65001</td><td>AzureLoadBalancer → anywhere</td><td>Allow</td></tr>
<tr><td>Inbound</td><td>DenyAllInBound</td><td>65500</td><td>anywhere → anywhere</td><td>Deny</td></tr>
<tr><td>Outbound</td><td>AllowVnetOutBound</td><td>65000</td><td>VirtualNetwork → VirtualNetwork</td><td>Allow</td></tr>
<tr><td>Outbound</td><td>AllowInternetOutBound</td><td>65001</td><td>anywhere → Internet</td><td>Allow</td></tr>
<tr><td>Outbound</td><td>DenyAllOutBound</td><td>65500</td><td>anywhere → anywhere</td><td>Deny</td></tr>
</tbody></table>
<p>Read the first line carefully: <code>AllowVNetInBound</code>. Every packet from inside the VNet, on any port, is allowed — unless you write a Deny rule with a number smaller than 65000. AWS security groups have no rule like that: if you do not write it, it does not get in. And <code>AllowInternetOutBound</code>: this rule does not <em>forbid</em> going out to the Internet, but it is only a filter; it does not provide a path out. Azure is retiring <em>default outbound access</em> (an implicit way out using an IP Microsoft owns): per Microsoft's default outbound access page (updated 10 Sep 2026), new VNets created with an API version released after 31 March 2026 have <em>private</em> subnets by default (the portal already defaulted to that earlier; existing VNets are not changed). To reach the Internet you need an explicit outbound method: a public IP on the NIC, a NAT Gateway (Microsoft's recommendation for most cases), Load Balancer outbound rules, or a firewall/NVA through a UDR.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your rules (100–4096)</span><span class="lz-v">Checked first, smaller number first. First match stops.</span></div>
<div class="lz-layer"><span class="lz-k">65000 · AllowVNetInBound / AllowVnetOutBound</span><span class="lz-v">Lets the whole VNet talk to itself on every port.</span></div>
<div class="lz-layer"><span class="lz-k">65001 · AzureLoadBalancer (in) / Internet (out)</span><span class="lz-v">Lets the load balancer probe health; lets traffic out to the Internet.</span></div>
<div class="lz-layer"><span class="lz-k">65500 · DenyAll</span><span class="lz-v">Blocks everything not yet allowed — reached only if nothing above matches.</span></div>
</div>

<h3>Run it step by step 3 — what leaks from an "Allow-only" NSG?</h3>
<p>We simulate the NSG evaluator: the program reads <code>nsg-v1.json</code> (below), adds the six default rules, then tries several flows. The simulation keeps: the default rules, smaller priority first, first match stops, the subnet/NIC order. It skips: reply-packet state, routing, full tags — "Internet" here only means "any address outside the VNet".</p>
<pre><code class="language-json">{
  "vnetSpaces": ["10.20.0.0/16"],
  "vms": {
    "web": { "ip": "10.20.1.4", "subnet": "snet-web", "nicNsg": null },
    "app": { "ip": "10.20.2.4", "subnet": "snet-app", "nicNsg": null },
    "db":  { "ip": "10.20.3.4", "subnet": "snet-data", "nicNsg": null }
  },
  "subnetNsg": {
    "snet-web": "nsg-web",
    "snet-app": "nsg-app",
    "snet-data": "nsg-data"
  },
  "nsgs": {
    "nsg-web": { "rules": [
      { "name": "allow-https-in", "priority": 100, "direction": "Inbound", "source": "Internet", "destination": "*", "ports": "443", "access": "Allow" }
    ] },
    "nsg-app": { "rules": [
      { "name": "allow-api-from-web", "priority": 100, "direction": "Inbound", "source": "10.20.1.0/24", "destination": "*", "ports": "3000", "access": "Allow" }
    ] },
    "nsg-data": { "rules": [
      { "name": "allow-pg-from-app", "priority": 100, "direction": "Inbound", "source": "10.20.2.0/24", "destination": "*", "ports": "5432", "access": "Allow" }
    ] }
  }
}</code></pre>
<p>The configuration expresses the original intent: Internet reaches only web:443; web calls app:3000; app calls db:5432. Run it:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-groups-overview và /network-security-group-how-it-works
Giữ: 6 quy tắc mặc định, priority nhỏ xử lý trước và khớp là dừng, inbound = NSG subnet rồi NSG NIC, outbound = NSG NIC rồi NSG subnet.
Bỏ qua: stateful (gói trả về), service tag đầy đủ (Internet ở đây = mọi địa chỉ ngoài VNet), ASG, đường định tuyến.
Cấu hình đọc từ nsg-v1.json

CHO PHÉP  Internet → web:443
            Inbound qua NSG: nsg-web
TỪ CHỐI   Internet → web:22
            Inbound bị chặn ở nsg-web (subnet) bởi DenyAllInBound (65500)
TỪ CHỐI   Internet → app:3000
            Inbound bị chặn ở nsg-app (subnet) bởi DenyAllInBound (65500)
CHO PHÉP  web      → app:3000
            Inbound qua NSG: nsg-app
CHO PHÉP  web      → app:22
            Inbound qua NSG: nsg-app
CHO PHÉP  app      → db:5432
            Inbound qua NSG: nsg-data
CHO PHÉP  web      → db:5432
            Inbound qua NSG: nsg-data
CHO PHÉP  web      → db:22
            Inbound qua NSG: nsg-data</div>
<p>The two lines <code>web → app:22</code> and <code>web → db:5432</code> are the story from the start of the lesson; both are <strong>ALLOWED</strong>, because no Deny sits ahead of <code>AllowVNetInBound</code> (65000). Take over the web subnet and an attacker walks straight to the DB. The fix is to add a <code>deny-vnet-in</code> rule to <code>nsg-app</code> and <code>nsg-data</code>: priority 4000, source <code>VirtualNetwork</code>, all ports, Deny — 4000 is larger than 100, so your Allow rules are still checked first. The file <code>nsg-v2.json</code> has it added; result (the four description lines dropped):</p>
<div class="out">CHO PHÉP  Internet → web:443
            Inbound qua NSG: nsg-web
TỪ CHỐI   Internet → web:22
            Inbound bị chặn ở nsg-web (subnet) bởi DenyAllInBound (65500)
TỪ CHỐI   Internet → app:3000
            Inbound bị chặn ở nsg-app (subnet) bởi DenyAllInBound (65500)
CHO PHÉP  web      → app:3000
            Inbound qua NSG: nsg-app
TỪ CHỐI   web      → app:22
            Inbound bị chặn ở nsg-app (subnet) bởi deny-vnet-in (4000)
CHO PHÉP  app      → db:5432
            Inbound qua NSG: nsg-data
TỪ CHỐI   web      → db:5432
            Inbound bị chặn ở nsg-data (subnet) bởi deny-vnet-in (4000)
TỪ CHỐI   web      → db:22
            Inbound bị chặn ở nsg-data (subnet) bởi deny-vnet-in (4000)</div>
<p>Now <code>web → db</code> is blocked at <code>nsg-data</code> by <code>deny-vnet-in (4000)</code>, while <code>app → db:5432</code> still passes thanks to <code>allow-pg-from-app (100)</code>. The matching real commands are in <code>lab.sh</code> below.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking "DenyAllInBound will block web from the DB".</strong> <code>DenyAllInBound</code> has priority 65500, <em>after</em> <code>AllowVNetInBound</code> (65000). A packet from web to db matches 65000 first and passes; 65500 never sees it. To separate subnets inside one VNet you must write your own Deny with a priority below 65000 (and above your Allow rules' numbers).</p></div>

<h3>NSG on a subnet or on a NIC — and the evaluation order</h3>
<p>You attach an NSG to a <strong>subnet</strong> (applies to everything in it), to a VM's <strong>NIC</strong> (applies to that machine only), or both. Microsoft's how-it-works page gives the order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Inbound</span><span class="lz-t">Subnet NSG</span><span class="lz-d">Checked first. If it blocks, processing stops; the NIC's NSG never sees the packet.</span></div>
<div class="lz-step"><span class="lz-k">Inbound</span><span class="lz-t">NIC NSG</span><span class="lz-d">Checked second. It must allow too before the packet reaches the VM.</span></div>
<div class="lz-step"><span class="lz-k">Outbound</span><span class="lz-t">NIC NSG</span><span class="lz-d">Checked first, then the subnet NSG.</span></div>
<div class="lz-step"><span class="lz-k">Outbound</span><span class="lz-t">Subnet NSG</span><span class="lz-d">If it allows, the packet leaves the subnet.</span></div>
</div>
<p>So with an NSG in both places, <strong>both must allow</strong>. The page adds: if neither the subnet nor the NIC has an NSG, a VM with a Standard public IP is blocked from the Internet (secure by default) — to let traffic in you must attach an NSG and open it. This simulation reproduces the page's port-80 example, with 443 and 8080:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-group-how-it-works
Tình huống: từ Internet vào một VM. NSG subnet cho 443 và 8080; NSG gắn NIC của VM chỉ cho 443. Inbound phải qua CẢ HAI.

port 443: NSG subnet → cho (allow-443 (100)); NSG NIC → cho (allow-443 (100)) ⇒ VÀO ĐƯỢC
port 8080: NSG subnet → cho (allow-8080 (110)); NSG NIC → chặn (DenyAllInBound (65500)) ⇒ KHÔNG vào được

Hai quy tắc cùng hướng không được cùng priority — kiểm:
priority 100, 200, 100 → trùng priority 100 (Azure yêu cầu số duy nhất trong tập quy tắc, theo az network nsg rule create --help)</div>
<p>Microsoft's tip on that page: avoid attaching an NSG to both the subnet and the NIC of the same VM; pick one, because two layers of rules conflict easily and are hard to debug. A practical team rule: <strong>NSG on the subnet</strong>, one subnet = one role (web, app, data), nothing on the NIC.</p>
<div class="callout ok"><p>When debugging "why can't it get in": in the portal look at the NIC's <em>Effective security rules</em> (the combined rules), and use Network Watcher's <em>IP flow verify</em> — it answers "is this flow allowed or blocked, and which rule is responsible" (both are named on the how-it-works page). For flow logs, use virtual network flow logs.</p></div>

<h3>Peering: joining two VNets</h3>
<p><strong>Virtual network peering</strong> joins two VNets so machines on both sides talk over private IPs, over Microsoft's backbone: per the peering overview page (updated 09 Nov 2026) no public Internet, gateway or extra encryption is needed between them. Same region is regular peering, across regions is global peering; it also works across subscriptions and across Entra tenants. Three things to remember:</p>
<ul>
<li><strong>Two directions are two links.</strong> <code>az network vnet peering create</code> must be called twice, with <code>--vnet-name</code> and <code>--remote-vnet</code> swapped. With one link the state is <code>Initiated</code>; with both it becomes <code>Connected</code>; delete one and it becomes <code>Disconnected</code> (FAQ page).</li>
<li><strong>No overlapping ranges.</strong> You cannot enable peering if the address spaces overlap (FAQ).</li>
<li><strong>Not transitive.</strong> A peered to B and B peered to C does not let A reach C (FAQ: transitive peering is not supported). To get A to C: peer A–C too, or put a forwarding device/gateway in a hub — a topic for lesson 3.4 and for Virtual WAN.</li>
</ul>
<p><strong>Peering opens doors through the <code>VirtualNetwork</code> tag too.</strong> That tag includes peered VNets. So once a peering is <code>Connected</code>, the default rule <code>AllowVNetInBound</code> (65000) treats every VM in the other VNet as "inside the VNet": they reach <em>every port</em> of yours unless you have a Deny with a number below 65000. This is the lesson's main trap again, at the scale of two VNets. The last output of <code>05-peering.mjs</code> (below) shows it: a hub VM reaches <code>nsg-app:22</code> and <code>nsg-data:5432</code> when there are only Allow rules, and is blocked once <code>deny-vnet-in</code> exists.</p>
<p>On cost: Microsoft states you pay a small fee for traffic in and out over a peering; see the official pricing page for the number — this lesson does not copy it.</p>
<p>The configuration below has <code>hub</code>, <code>labflow</code>, <code>legacy</code> (overlapping labflow), <code>partner</code> and <code>dev</code>:</p>
<pre><code class="language-json">{
  "vnets": {
    "hub": "10.10.0.0/16",
    "labflow": "10.20.0.0/16",
    "legacy": "10.20.128.0/17",
    "partner": "10.30.0.0/16",
    "dev": "10.40.0.0/16"
  },
  "links": [
    {
      "name": "hub-to-labflow",
      "from": "hub",
      "to": "labflow",
      "allowVnetAccess": true
    },
    {
      "name": "labflow-to-hub",
      "from": "labflow",
      "to": "hub",
      "allowVnetAccess": true
    },
    {
      "name": "hub-to-partner",
      "from": "hub",
      "to": "partner",
      "allowVnetAccess": true
    },
    {
      "name": "partner-to-hub",
      "from": "partner",
      "to": "hub",
      "allowVnetAccess": true
    },
    {
      "name": "hub-to-dev",
      "from": "hub",
      "to": "dev",
      "allowVnetAccess": true
    },
    {
      "name": "labflow-to-legacy",
      "from": "labflow",
      "to": "legacy",
      "allowVnetAccess": true
    }
  ]
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/virtual-networks-faq và virtual-network-peering-overview
Giữ: chồng địa chỉ thì không peering; mỗi chiều là một link; một link = Initiated, đủ hai link = Connected; không bắc cầu; tag VirtualNetwork gồm cả VNet đã Connected.
Bỏ qua: gateway transit, forwarded traffic, peering khác region/tenant, phí.

tạo được  hub-to-labflow     hub (10.10.0.0/16) → labflow (10.20.0.0/16)
tạo được  labflow-to-hub     labflow (10.20.0.0/16) → hub (10.10.0.0/16)
tạo được  hub-to-partner     hub (10.10.0.0/16) → partner (10.30.0.0/16)
tạo được  partner-to-hub     partner (10.30.0.0/16) → hub (10.10.0.0/16)
tạo được  hub-to-dev         hub (10.10.0.0/16) → dev (10.40.0.0/16)
TỪ CHỐI  labflow-to-legacy  labflow (10.20.0.0/16) → legacy (10.20.128.0/17)  — địa chỉ chồng nhau

Trạng thái từng cặp:
hub ↔ labflow      2 link → Connected
hub ↔ partner      2 link → Connected
dev ↔ hub          1 link → Initiated

Ai gọi được ai (chỉ đi thẳng một bước, không bắc cầu):
dev ↔ hub: không (chưa Connected)
dev ↔ labflow: không (chưa Connected)
dev ↔ partner: không (chưa Connected)
hub ↔ labflow: thông
hub ↔ partner: thông
labflow ↔ partner: KHÔNG — chỉ nối qua trung gian, peering không bắc cầu

Sau peering Connected, VM của hub (10.10.1.4) gọi app 10.20.2.4:22 và db 10.20.3.4:5432:
chỉ Allow (nsg-v1)         hub → nsg-app:22  CHO PHÉP  bởi AllowVNetInBound (65000)
chỉ Allow (nsg-v1)         hub → nsg-data:5432  CHO PHÉP  bởi AllowVNetInBound (65000)
có deny-vnet-in (nsg-v2)   hub → nsg-app:22  TỪ CHỐI   bởi deny-vnet-in (4000)
có deny-vnet-in (nsg-v2)   hub → nsg-data:5432  TỪ CHỐI   bởi deny-vnet-in (4000)</div>
<p>The hub uses <code>10.10.0.0/16</code>, a range from the IP plan, not the default <code>10.0.0.0/16</code>. Three results to look at: <code>labflow-to-legacy</code> is rejected because the ranges overlap; <code>dev ↔ hub</code> has only one link so it is just <code>Initiated</code> and does not connect yet; and <code>labflow ↔ partner</code> does not connect even though both peer with the hub — exactly "not transitive". The "one step only" part is this lesson's own simulation; it ignores gateway transit and forwarded traffic. The last four lines simulate the NSGs from <code>nsg-v1.json</code> / <code>nsg-v2.json</code> with the hub (10.10.0.0/16) <code>Connected</code> and counted in <code>VirtualNetwork</code>: <code>AllowVNetInBound (65000)</code> lets the hub in when no Deny exists, and <code>deny-vnet-in (4000)</code> blocks it when one does.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — creating a one-way peering and thinking you are done.</strong> The portal usually creates both links for you; the CLI does not. Run <code>az network vnet peering create</code> once and the two VNets still cannot talk: the state stays <code>Initiated</code>. Always run the second command on the opposite side and check with <code>az network vnet peering list</code>.</p></div>

<h3>Run it step by step 4 — build it for real on your account (command sequence)</h3>
<p>This needs the lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (<code>az</code> signed in, budget and alert set). This lab creates only a VNet, NSGs and a peering — no virtual machines, so no hourly-billed resources; still check the pricing page and clean up right after. Everything sits in its own resource group so one command deletes it.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.1 — dựng VNet + 3 subnet + 3 NSG + peering trên tài khoản của bạn. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
# Không tạo máy ảo ⇒ VNet/NSG/peering không có phí tài nguyên chạy (kiểm trang giá chính thức trước khi mở rộng).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-net-$suffix"
loc=southeastasia
tags=(owner=cuong env=lab cost=labflow-lab)

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"

# 1) VNet 10.20.0.0/16 + subnet đầu tiên
az network vnet create --resource-group "$rg" --name "vnet-labflow-$suffix" --location "$loc" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-web --subnet-prefixes 10.20.1.0/24 --tags "&#36;{tags[@]}"
az network vnet subnet create --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --name snet-app --address-prefixes 10.20.2.0/24
az network vnet subnet create --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --name snet-data --address-prefixes 10.20.3.0/24

# 2) Ba NSG, mỗi subnet một cái
for n in web app data; do
  az network nsg create --resource-group "$rg" --name "nsg-$n" --location "$loc" --tags "&#36;{tags[@]}"
done

# 3) Quy tắc: web nhận 443 từ Internet; app nhận 3000 từ subnet web; data nhận 5432 từ subnet app
az network nsg rule create --resource-group "$rg" --nsg-name nsg-web --name allow-https-in &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes Internet --destination-port-ranges 443
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-api-from-web &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.1.0/24 --destination-port-ranges 3000
az network nsg rule create --resource-group "$rg" --nsg-name nsg-data --name allow-pg-from-app &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.2.0/24 --destination-port-ranges 5432
# Chặn phần còn lại của VNet (quy tắc mặc định AllowVNetInBound sẽ cho qua nếu không có dòng này)
for n in app data; do
  az network nsg rule create --resource-group "$rg" --nsg-name "nsg-$n" --name deny-vnet-in &#92;
    --priority 4000 --direction Inbound --access Deny --protocol '*' &#92;
    --source-address-prefixes VirtualNetwork --destination-port-ranges '*'
done

# 4) Gắn NSG vào subnet
for n in web app data; do
  az network vnet subnet update --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
    --name "snet-$n" --network-security-group "nsg-$n"
done

# 5) Xem các quy tắc bạn tạo
az network nsg rule list --resource-group "$rg" --nsg-name nsg-app &#92;
  --query "[].{name:name, priority:priority, direction:direction, access:access}" -o table

# 6) VNet thứ hai (hub) + peering hai chiều
az network vnet create --resource-group "$rg" --name "vnet-hub-$suffix" --location "$loc" &#92;
  --address-prefixes 10.10.0.0/16 --subnet-name snet-shared --subnet-prefixes 10.10.1.0/24 --tags "&#36;{tags[@]}"
az network vnet peering create --resource-group "$rg" --name labflow-to-hub &#92;
  --vnet-name "vnet-labflow-$suffix" --remote-vnet "vnet-hub-$suffix" --allow-vnet-access
az network vnet peering list --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --query "[].{name:name, state:peeringState}" -o table      # chiều 1 mới tạo: cần thấy Initiated
az network vnet peering create --resource-group "$rg" --name hub-to-labflow &#92;
  --vnet-name "vnet-hub-$suffix" --remote-vnet "vnet-labflow-$suffix" --allow-vnet-access
az network vnet peering list --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --query "[].{name:name, state:peeringState}" -o table      # đủ hai chiều: cần thấy Connected

# 7) Thử tạo VNet chồng dải để thấy lỗi khi peering (bước tự chọn): xem phần Thực hành trong bài</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to an Azure account) — on your machine you should see:</strong> (1) at step 5 (after steps 1–4 finish), <code>az network nsg rule list</code> for <code>nsg-app</code> lists two rules, <code>allow-api-from-web</code> (100) and <code>deny-vnet-in</code> (4000); (2) step 6 has <em>two</em> <code>az network vnet peering list</code> commands: the first (run after only the <code>labflow-to-hub</code> link exists) must show <code>Initiated</code>, the second (after <code>hub-to-labflow</code> is created) must show <code>Connected</code>. <strong>Done when:</strong> you see two <code>peering list</code> tables with <code>Initiated</code> and then <code>Connected</code>, in that order. Also look in the portal: open a subnet's NSG and read the default-rules tab to see the six-row table above.</p></div>
<p>Clean up right after (one command, because everything is in one resource group):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 3.1: xoá cả resource group là mất hết (VNet, NSG, peering).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố đã dùng ở lab.sh&gt;}"
az group delete --name "rg-labflow-net-$suffix" --yes --no-wait
echo "Đã gửi lệnh xoá. Kiểm sau vài phút: az group exists --name rg-labflow-net-$suffix  (cần thấy false)"</code></pre>

<h3>What if… — and the attacker's angle</h3>
<ul>
<li><strong>What if you open port 5432 from <code>*</code> in the data subnet's NSG?</strong> Anyone who can reach the address (or the public IP, if there is one) can try to log in to PostgreSQL. For a DB holding user data this is a typical misconfiguration. This course's verified incident collection has no NSG case, so I do not write a real example; just note that data should travel over private IPs, and lesson 3.2 shows how to keep PaaS off the Internet.</li>
<li><strong>What if an attacker takes over one machine in the web subnet?</strong> With the "Allow-only" setup above it sees the whole data subnet. That is why Run it 3 adds <code>deny-vnet-in</code>: keep the blast radius small.</li>
<li><strong>What if two companies merge and both VNets are <code>10.0.0.0/16</code>?</strong> They cannot peer; one side must change range (Azure lets you modify a VNet's CIDR, but resources using the old range must move) or you need an address-translating device. Planning up front is far cheaper.</li>
</ul>

<h3>cuongthai.com: does one VPS + Compose need a VNet/NSG?</h3>
<p>On the VPS, the Compose containers already sit in a private internal network; what you must check is <em>which ports are published outward</em>. If PostgreSQL and Redis only talk over the Compose network (no <code>ports:</code> line exposing them on the host) and only nginx takes 80/443 from Cloudflare, you already have a "data subnet" without any cloud — just re-check it with one command that lists listening ports. Splitting web/app/data with NSGs becomes worthwhile only with <em>several machines or several teams</em>: separating permissions by role, auditing who opened which port, and letting a client's security team review each rule. For one VPS, the operating-system firewall plus not publishing extra ports is enough.</p>

<h3>How companies do it</h3>
<ul>
<li>Address ranges come from the company's/client's <strong>IP plan</strong>; nobody picks <code>10.0.0.0/16</code> by hand (it is the default range, so everyone ends up on it and ranges collide). This lesson's lab uses <code>10.20.0.0/16</code> and <code>10.10.0.0/16</code> in that spirit.</li>
<li>VNets and subnets are created with IaC (Bicep/Terraform — chapter 10), not by clicking; NSGs live in the same code.</li>
<li>NSGs attach to the <strong>subnet</strong>, one subnet one role; there is always a Deny rule for internal traffic that is not needed (like <code>deny-vnet-in</code> above), because internal traffic is Allow by default.</li>
<li>Every resource has <strong>tags</strong> for owner/environment/cost (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>); <strong>Azure Policy</strong> blocks misconfigurations such as an NSG opening 22/3389 to <code>*</code> (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>).</li>
<li>Permission to edit NSGs/peerings goes to a <strong>group</strong>, at the networking resource group (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>); an intern is usually Reader on the client's network group. An intern's first job: read, <em>do not edit</em> — list the NSGs and rules, then ask.</li>
<li>Peering across subscriptions is usually run by a platform team; you ask for a shared hub rather than peering around it yourself.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern/fresher). What is an NSG and where is it attached?</strong> Sample: a list of allow/deny rules by source, destination, port, protocol and direction, with a priority; attached to a subnet or a NIC; stateful. Follow-up: "Which rule is checked first?" — the smaller priority number, first match stops. Common mistake: calling it "the VNet's firewall" without saying where it attaches.</p>
<p><strong>2 (intern/fresher). Why does a Deny at 65500 not block a VM in the same VNet?</strong> Sample: <code>AllowVNetInBound</code> at 65000 matches first; to block you must write a Deny with a number below 65000. Follow-up: "What if you write a Deny at 101 for the whole VNet?" — a Deny at 101 beats every Allow numbered above 101 (say 110 or 200), so it also blocks the web→app flow you need; only an Allow at 100 still comes first. Rule of thumb: a whole-VNet Deny must have a number <em>larger</em> than all your Allows. Also remember that two same-direction rules cannot share a number (seen above, Azure rejects it), so you cannot write a Deny at 100 when an Allow at 100 exists. Mistake: believing "it blocks everything by default like a security group".</p>
<p><strong>3 (1–2 years). With NSGs on both the subnet and the NIC, when does a packet get in?</strong> Sample: when both allow; inbound checks the subnet then the NIC, outbound the reverse. Follow-up: "Why does Microsoft advise choosing one?" — two layers conflict and are hard to debug. Mistake: looking only at the subnet NSG and concluding.</p>
<p><strong>4 (1–2 years → 3+ years). Two VNets are peered but the VMs still cannot reach each other. What do you check?</strong> Sample: the state is <code>Connected</code>, not <code>Initiated</code> (both directions needed); whether the ranges overlap; the <code>--allow-vnet-access</code> flag on both sides; whether the NSGs at both ends block (IP flow verify); and whether the traffic is trying to go through a third VNet (not transitive). Follow-up: "What if 10 VNets must all talk?" — hub-spoke with a gateway/NVA in the hub, or Virtual WAN, instead of 45 peering pairs. Mistake: forgetting that peering is not transitive.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-3-1-vnet/03-nsg.mjs nsg-v1.json</code> then <code>node chay/azd-3-1-vnet/03-nsg.mjs nsg-v2.json</code> (if you built a folder like the lesson's; otherwise read the output above); say in words why the <code>web → db:5432</code> line changes from ALLOWED to DENIED.</li>
<li>In <code>nsg-v2.json</code> in <code>nsg-data</code> change the priority of <code>allow-pg-from-app</code> to 200 and of <code>deny-vnet-in</code> to 150 (Azure accepts only 100–4096; try 50 and the simulator reports an error) and run again: does <code>app → db:5432</code> still pass? (Hint: it gets blocked.) Explain why 150 comes before 200.</li>
<li>Add to <code>peering.json</code> a VNet <code>x</code> with range <code>10.20.1.0/24</code> and a link <code>labflow-to-x</code>, run <code>05-peering.mjs</code>: which link is rejected, and why?</li>
<li>Run <code>lab.sh</code> then <code>lab-don.sh</code> on your account; write down the peering state after the first and the second command.</li>
</ol><p><strong>Done when:</strong> you can answer "why doesn't Deny 65500 block web from db" in one sentence containing the priority numbers, and <code>az group exists --name rg-labflow-net-&lt;suffix&gt;</code> returns <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VNet — Virtual Network</span><span class="v">Your private network in Azure, with one or more address ranges, split into subnets.</span></div>
<div class="kv"><span class="k">NSG — Network Security Group</span><span class="v">A list of allow/deny rules for traffic in and out, with priorities, stateful, attached to a subnet or NIC.</span></div>
<div class="kv"><span class="k">NIC — Network Interface</span><span class="v">A VM's virtual network card; it can carry its own NSG.</span></div>
<div class="kv"><span class="k">Priority</span><span class="v">A number 100–4096 for your rules; smaller is checked first, first match stops.</span></div>
<div class="kv"><span class="k">Service tag</span><span class="v">A name for an Azure-maintained set of addresses, like VirtualNetwork, Internet, AzureLoadBalancer.</span></div>
<div class="kv"><span class="k">ASG — Application Security Group</span><span class="v">Groups VMs by role so rules are written per group instead of per IP.</span></div>
<div class="kv"><span class="k">Peering</span><span class="v">A link joining two VNets; needs two directions, non-overlapping ranges, and is not transitive.</span></div>
<div class="kv"><span class="k">Stateful</span><span class="v">Allowing a packet out automatically lets the reply in; no reverse rule is needed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>VNets and subnets span every availability zone of a region; Azure reserves 5 addresses per subnet; the smallest subnet is /29.</li>
<li>An NSG is a list of rules with priority 100–4096, smaller first, first match stops, stateful, attached to a subnet or NIC.</li>
<li>The six default rules let the whole VNet in (65000) and out to the Internet; DenyAll at 65500 is only the last net.</li>
<li>To separate tiers inside one VNet you must write a Deny with a priority below 65000 — unlike an AWS security group.</li>
<li>With NSGs on both subnet and NIC, inbound must pass both; the advice is to choose one place.</li>
<li>Peering needs two links, non-overlapping ranges, is not transitive; the healthy state is Connected.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network security groups — overview</span><span class="lc-sub">Default rules table, priorities, service tags, ASGs.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Virtual network peering — overview</span><span class="lc-sub">Regular and global peering, across subscriptions/tenants, cost.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/networking" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure networking comparison</span><span class="lc-sub">The official page that sets both clouds' networking services side by side.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-faq" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">Virtual network FAQ</span><span class="lc-sub">The 5 reserved addresses, subnet sizes, banned ranges, peering states.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/default-outbound-access" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Default outbound access in Azure</span><span class="lc-sub">Why new VNets get private subnets and which explicit outbound methods to use (NAT Gateway, public IP, Load Balancer).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/service-tags-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">Virtual network service tags</span><span class="lc-sub">The exact definition of the VirtualNetwork tag, including peered VNets.</span></span>
</a>
<p>Next: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2 — Private endpoints and service endpoints</a> (keeping databases off the Internet), then <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4</a>; the chapter lab is <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5</a>. For networking foundations see the course <a href="/courses/networking-for-developers">Networking for Developers</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Mạng</span>
<h2>VNet, subnet và NSG: mạng Azure mặc định cho các máy trong VNet nói chuyện với nhau — bạn phải tự khoá</h2>
<p class="lead">Ở AWS bạn đã vẽ VPC, chia subnet, dựng security group. Bài này đặt cạnh nhau phần Azure: không gian địa chỉ của VNet (Virtual Network — mạng ảo), NSG (Network Security Group — nhóm bảo mật mạng) gắn vào subnet hoặc vào NIC (card mạng ảo), sáu quy tắc mặc định, và peering (nối hai VNet). Học xong bạn đọc được một NSG, đoán đúng gói tin được hay bị chặn ở đâu, và biết cái bẫy lớn nhất với người từ AWS sang: trong Azure, các máy cùng VNet <em>được phép</em> nói chuyện với nhau từ đầu.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-3-1-vnet/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-3-1-vnet/</code> rồi gõ.</p></div>

<h3>Tuần đầu OJT: "sao con DB này ai trong mạng cũng gọi được?" (tình huống giả định)</h3>
<p>Anh lead giao bạn một việc nhỏ: "VNet của dự án có ba subnet web, app, data. Em xem giúp vì sao máy ở subnet web nối thẳng được cổng 5432 của DB, trong khi anh chỉ muốn app nối được." Bạn mở NSG của subnet data: có đúng một quy tắc "cho app vào cổng 5432". Bạn nghĩ "vậy web phải bị chặn chứ". Nhưng web vẫn vào được. Bài này giải thích vì sao, và bạn sẽ tự tái hiện nó bằng một chương trình chạy trên máy mình.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">AWS 3.1 — VPC, CIDR và subnet</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3 — Security group và NACL</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-5-ket-noi">AWS 3.5 — Nối các mạng</a>: cách đọc CIDR, vì sao dải địa chỉ không được trùng, security group có nhớ trạng thái còn NACL thì không, và peering không bắc cầu. Bài này không dạy lại các ý đó; chỉ chỉ ra Azure giống và khác ở đâu.</p></div>

<h3>Bảng đối chiếu AWS ↔ Azure cho mạng</h3>
<p>Bảng dưới lấy từ trang đối chiếu chính thức của Microsoft (Azure Architecture Center, mục AWS professional → Networking; đọc ngày 09/12/2026, trang cập nhật 04/11/2026), cộng phần khác biệt mà các trang Azure khác nêu:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Mạng riêng</td><td>VPC</td><td>Virtual Network (VNet)</td><td>VNet và subnet trải qua mọi availability zone trong region; không phải chia subnet theo AZ (trang virtual-networks-overview).</td></tr>
<tr><td>Tường lửa theo máy / nhóm</td><td>Security group (gắn ENI)</td><td>Network security group (NSG)</td><td>Cả hai nhớ trạng thái. NSG gắn được vào subnet <em>hoặc</em> NIC; quy tắc có priority và có cả Allow lẫn Deny.</td></tr>
<tr><td>Tường lửa ở biên subnet</td><td>Network ACL (không nhớ trạng thái)</td><td>Trang đối chiếu không có dòng riêng; nó viết: AWS xếp security group có trạng thái cùng NACL không trạng thái, còn Azure dùng NSG có trạng thái, gắn ở subnet hoặc NIC</td><td>Azure không có đối tượng không-trạng-thái riêng; NSG gắn subnet làm phần việc "cổng toà nhà".</td></tr>
<tr><td>Nối hai mạng</td><td>VPC peering</td><td>Virtual network peering</td><td>Hai chiều là hai link; peering không bắc cầu ở cả hai bên.</td></tr>
<tr><td>Bảng định tuyến tuỳ chỉnh</td><td>Custom route table</td><td>User Defined Routes (UDR)</td><td>Chỉ nhắc ở đây; chương này không đi sâu.</td></tr>
<tr><td>Nhật ký luồng</td><td>VPC Flow Logs</td><td>Virtual network flow logs</td><td>Trang NSG ghi: NSG flow logs sẽ ngừng hoạt động ngày 30/09/2027, chuyển sang virtual network flow logs.</td></tr>
<tr><td>Nối nhiều mạng kiểu hub</td><td>Transit Gateway</td><td>Azure Virtual WAN</td><td>Chỉ nhắc tên ở đây; khoá này không đi sâu.</td></tr>
</tbody></table>
<p>Cái cần nhớ nhất không nằm trong bảng: <strong>security group của AWS mặc định chặn hết vào, bạn mở từng cửa; NSG của Azure có sẵn quy tắc cho cả VNet vào nhau</strong>. Phần dưới chứng minh điều này.</p>

<h3>Liên tưởng: khu đô thị và các toà nhà</h3>
<p>VNet là một khu đô thị có sơ đồ địa chỉ riêng. Subnet là một toà trong khu. NSG là tờ nội quy ở cổng: ai được vào, cổng nào, cấm ai. Tờ nội quy treo ở <em>sảnh toà nhà</em> (gắn subnet) áp cho cả toà; tờ treo ở <em>cửa từng căn hộ</em> (gắn NIC) áp riêng căn đó. Peering là mở một cổng ngầm giữa hai khu đô thị. Có một điểm khác AWS: trong khu của Azure, mọi toà <em>mặc định có đường đi lại với nhau</em>; nội quy mặc định cho phép cư dân trong khu đi thăm nhau tự do. Muốn tách toà phải viết thêm điều cấm.</p>

<h3>Không gian địa chỉ của VNet</h3>
<p>VNet có một hay nhiều <strong>address space</strong> (không gian địa chỉ, viết bằng CIDR như <code>10.20.0.0/16</code>), và mỗi subnet là một lát cắt của nó. Những quy tắc theo trang FAQ chính thức (virtual-networks-faq, trang cập nhật 09/07/2026, đọc 09/12/2026):</p>
<ul>
<li>Azure giữ <strong>5 địa chỉ</strong> trong mỗi subnet: bốn địa chỉ đầu và một địa chỉ cuối. Ví dụ trang đưa ra với <code>192.168.1.0/24</code>: <code>.0</code> là địa chỉ mạng, <code>.1</code> là cổng mặc định, <code>.2</code> và <code>.3</code> ánh xạ DNS của Azure, <code>.255</code> là broadcast. Con số 5 trùng với AWS bạn đã học.</li>
<li>Subnet IPv4 nhỏ nhất là <code>/29</code> (8 địa chỉ, dùng được 3).</li>
<li>Các subnet trong một VNet không được chồng nhau.</li>
<li>Không dùng các dải 224.0.0.0/4 (multicast), 255.255.255.255/32, 127.0.0.0/8, 169.254.0.0/16, 168.63.129.16/32. Dải khuyến nghị là RFC 1918 (10/8, 172.16/12, 192.168/16) và 100.64/10.</li>
<li>Bạn <strong>thêm, bớt, sửa</strong> được CIDR của VNet sau khi tạo, và đổi cỡ subnet nếu chưa có VM hay dịch vụ nào đang nằm trong đó. Đây là chỗ dễ chịu hơn so với nỗi sợ "sai dải là làm lại".</li>
<li>Dùng VNet không mất phí; bạn trả cho những gì đặt trong đó (trang virtual-networks-overview).</li>
</ul>
<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Trước khi gõ lệnh lên tài khoản thật, ta để Azure CLI 2.93.0 (máy soạn bài) in tham số thật của hai lệnh sẽ dùng. Chương trình chỉ gọi <code>--help</code>, không chạm tài khoản nào.</p>
<div class="out">azure-cli 2.93.0

$ az network nsg rule create --help
    --priority          [Required] : Priority of the rule. The value can be between 100 and 4096.
                                     The priority number must be unique for each rule in the
                                     collection. The lower the priority number, the higher the
                                     priority of the rule.
    --access                       : Network traffic is allowed or denied.  Allowed values: Allow,
                                     Deny.  Default: Allow.
    --direction                    : Direction of the rule. The direction specifies if rule will be
                                     evaluated on incoming or outgoing traffic.  Allowed values:
                                     Inbound, Outbound.  Default: Inbound.
    --destination-port-ranges      : Space-separated list of ports or port ranges between 0-65535.
                                     Use '*' to match all ports.  Support shorthand-syntax, json-
                                     file and yaml-file. Try "??" to show more.  Default: ['80'].

$ az network vnet peering create --help
    --remote-vnet       [Required] : Name or ID of the remote VNet.
    --allow-vnet-access            : Whether the VMs in the local virtual network space would be
                                     able to access the VMs in remote virtual network space.
                                     Allowed values: 0, 1, f, false, n, no, t, true, y, yes.
    --allow-forwarded-traffic      : Whether the forwarded traffic from the VMs in the local virtual
                                     network will be allowed/disallowed in remote virtual network.
                                     Allowed values: 0, 1, f, false, n, no, t, true, y, yes.
</div>
<p>Ba điều đáng nhớ: <code>--priority</code> bắt buộc và nằm trong khoảng 100–4096, số nhỏ thắng; <code>--direction</code> mặc định là Inbound; <code>--destination-port-ranges</code> mặc định là <code>80</code> — quên khai báo là bạn vừa tạo quy tắc cổng 80, không phải mọi cổng. Dòng help của <code>--allow-vnet-access</code> không nói giá trị mặc định, nên trong lab ta luôn ghi rõ cờ này.</p>

<h3>Chạy thử từng bước 2 — quy hoạch dải địa chỉ bằng phép tính</h3>
<p>Đây là phép tính số học thuần (không giả lập công cụ Azure nào) trên chính dải của dự án LabFlow: VNet <code>10.20.0.0/16</code>, ba subnet <code>/24</code>.</p>
<div class="out">Mỗi subnet bị Azure giữ 5 địa chỉ (4 đầu + 1 cuối) — theo learn.microsoft.com/azure/virtual-network/virtual-networks-faq
/16:  65536 địa chỉ → dùng được 65531
/24:    256 địa chỉ → dùng được 251
/26:     64 địa chỉ → dùng được 59
/27:     32 địa chỉ → dùng được 27
/28:     16 địa chỉ → dùng được 11
/29:      8 địa chỉ → dùng được 3

VNet labflow-vnet 10.20.0.0/16 = 65536 địa chỉ
snet-web   10.20.1.0/24  giữ: 10.20.1.0 10.20.1.1 10.20.1.2 10.20.1.3 10.20.1.255 | VM đầu tiên nhận thường là 10.20.1.4
snet-app   10.20.2.0/24  giữ: 10.20.2.0 10.20.2.1 10.20.2.2 10.20.2.3 10.20.2.255 | VM đầu tiên nhận thường là 10.20.2.4
snet-data  10.20.3.0/24  giữ: 10.20.3.0 10.20.3.1 10.20.3.2 10.20.3.3 10.20.3.255 | VM đầu tiên nhận thường là 10.20.3.4
đã chia 768 / 65536 địa chỉ; còn trống để mở rộng

Kiểm chồng lấn (peering không cho phép chồng):
10.20.0.0/16 vs 10.0.0.0/16 → không chồng
10.20.0.0/16 vs 10.20.128.0/17 → CHỒNG — không peering được
10.20.0.0/16 vs 10.30.0.0/16 → không chồng
10.20.0.0/16 vs 172.17.0.0/16 → không chồng
10.20.0.0/16 vs 192.168.0.0/24 → không chồng

Subnet đặt ngoài / chồng subnet khác:
10.99.0.0/24: ngoài dải VNet
10.20.1.128/25: chồng subnet đã có
10.20.4.0/24: hợp lệ</div>
<p>Dòng chồng lấn thứ hai là thứ quyết định peering sau này: <code>10.20.0.0/16</code> và <code>10.20.128.0/17</code> chồng nhau (nửa sau của /16), nên hai VNet mang hai dải đó không peering được. Trang FAQ nói thẳng: không thể bật peering nếu không gian địa chỉ chồng nhau. Hãy ghi dải của mọi VNet trong công ty vào một bảng quy hoạch chung <em>trước</em> khi tạo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng dải mặc định cho mọi thứ.</strong> Lệnh <code>az network vnet create</code> không khai <code>--address-prefixes</code> sẽ cho dải mặc định <code>10.0.0.0/16</code> (theo trang tham chiếu lệnh). Nếu cả đội đều bỏ qua cờ này, mọi VNet đều là <code>10.0.0.0/16</code> và không cái nào peering được với cái nào. Luôn khai dải rõ ràng, lấy từ bảng quy hoạch.</p></div>

<h3>NSG: nội quy gồm những gì</h3>
<p>Một NSG là danh sách <strong>security rule</strong> (quy tắc bảo mật). Mỗi quy tắc có: tên, <strong>priority</strong> (độ ưu tiên, 100–4096 cho quy tắc của bạn), nguồn, cổng nguồn, đích, cổng đích, giao thức, <strong>hướng</strong> (Inbound — vào, Outbound — ra) và hành động Allow/Deny. Azure duyệt từ số nhỏ lên, <strong>khớp quy tắc nào thì dừng ở đó</strong>. NSG có <strong>trạng thái</strong> (stateful): mở inbound cổng 443 thì gói trả lời đi ra không cần quy tắc outbound riêng.</p>
<p>Ở nguồn/đích bạn có thể ghi một CIDR, <code>*</code>, hoặc một <strong>service tag</strong> (nhãn dịch vụ) — tên đại diện cho một tập địa chỉ do Azure quản lý. Ba tag hay gặp nhất: <code>VirtualNetwork</code> (không gian địa chỉ của VNet, <em>cộng với</em> các VNet đã peering, mạng on-premises nối qua gateway và các dải trong UDR — theo trang service tags, cập nhật 04/11/2026), <code>AzureLoadBalancer</code>, <code>Internet</code>. Ngoài ra có <strong>application security group</strong> (ASG — nhóm ứng dụng): bạn gom các VM theo vai trò ("web", "app") rồi viết quy tắc theo nhóm thay vì theo IP; một quy tắc không chỉ định được nhiều ASG hay nhiều service tag cùng lúc. NSG cũng có <strong>augmented security rules</strong> (quy tắc mở rộng): một quy tắc ghi được nhiều dải IP và nhiều cổng.</p>

<h3>Sáu quy tắc mặc định — điều làm người từ AWS bất ngờ</h3>
<p>Mỗi NSG mới đã có sẵn sáu quy tắc, bạn không xoá được nhưng ghi đè được bằng quy tắc có số nhỏ hơn (trang network-security-groups-overview, cập nhật 23/10/2025):</p>
<table>
<thead><tr><th>Hướng</th><th>Tên</th><th>Priority</th><th>Nguồn → Đích</th><th>Hành động</th></tr></thead>
<tbody>
<tr><td>Inbound</td><td>AllowVNetInBound</td><td>65000</td><td>VirtualNetwork → VirtualNetwork</td><td>Allow</td></tr>
<tr><td>Inbound</td><td>AllowAzureLoadBalancerInBound</td><td>65001</td><td>AzureLoadBalancer → mọi nơi</td><td>Allow</td></tr>
<tr><td>Inbound</td><td>DenyAllInBound</td><td>65500</td><td>mọi nơi → mọi nơi</td><td>Deny</td></tr>
<tr><td>Outbound</td><td>AllowVnetOutBound</td><td>65000</td><td>VirtualNetwork → VirtualNetwork</td><td>Allow</td></tr>
<tr><td>Outbound</td><td>AllowInternetOutBound</td><td>65001</td><td>mọi nơi → Internet</td><td>Allow</td></tr>
<tr><td>Outbound</td><td>DenyAllOutBound</td><td>65500</td><td>mọi nơi → mọi nơi</td><td>Deny</td></tr>
</tbody></table>
<p>Đọc kỹ dòng đầu: <code>AllowVNetInBound</code>. Mọi gói đến từ trong VNet, ở bất cứ cổng nào, được phép — trừ khi bạn viết một quy tắc Deny có số nhỏ hơn 65000. Ở AWS, security group không có quy tắc kiểu đó: không ghi thì không vào. Lại thêm <code>AllowInternetOutBound</code>: quy tắc này <em>không cấm</em> máy đi ra Internet. Nhưng nó chỉ là quy tắc lọc; nó không cấp đường ra. Azure đang bỏ dần <em>default outbound access</em> (đường ra ngầm bằng IP do Microsoft sở hữu): theo trang default outbound access của Microsoft (cập nhật 10/09/2026), VNet tạo mới bằng phiên bản API phát hành sau 31/03/2026 có subnet <em>private</em> theo mặc định (portal đã mặc định như vậy từ trước; VNet cũ không bị đổi). Muốn đi ra Internet phải có đường ra tường minh: public IP gắn vào NIC, NAT Gateway (cách Microsoft khuyên cho phần lớn tình huống), outbound rule của Load Balancer, hoặc firewall/NVA qua UDR.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Quy tắc của bạn (100–4096)</span><span class="lz-v">Được xét đầu tiên, số nhỏ trước. Khớp là dừng.</span></div>
<div class="lz-layer"><span class="lz-k">65000 · AllowVNetInBound / AllowVnetOutBound</span><span class="lz-v">Cho cả VNet nói chuyện với nhau, mọi cổng.</span></div>
<div class="lz-layer"><span class="lz-k">65001 · AzureLoadBalancer (vào) / Internet (ra)</span><span class="lz-v">Cho bộ cân bằng tải kiểm tra sức khoẻ; cho đi ra Internet.</span></div>
<div class="lz-layer"><span class="lz-k">65500 · DenyAll</span><span class="lz-v">Chặn mọi thứ chưa được cho — chỉ chạm tới khi không quy tắc nào phía trên khớp.</span></div>
</div>

<h3>Chạy thử từng bước 3 — một NSG "chỉ có Allow" để lọt gì?</h3>
<p>Ta mô phỏng bộ đánh giá NSG: chương trình đọc tệp <code>nsg-v1.json</code> (dưới đây), ghép với sáu quy tắc mặc định, rồi thử các luồng. Mô phỏng giữ đúng: quy tắc mặc định, priority nhỏ trước, khớp là dừng, thứ tự subnet/NIC. Nó bỏ qua: trạng thái gói trả về, định tuyến, tag đầy đủ — "Internet" ở đây chỉ là "mọi địa chỉ ngoài VNet".</p>
<pre><code class="language-json">{
  "vnetSpaces": ["10.20.0.0/16"],
  "vms": {
    "web": { "ip": "10.20.1.4", "subnet": "snet-web", "nicNsg": null },
    "app": { "ip": "10.20.2.4", "subnet": "snet-app", "nicNsg": null },
    "db":  { "ip": "10.20.3.4", "subnet": "snet-data", "nicNsg": null }
  },
  "subnetNsg": {
    "snet-web": "nsg-web",
    "snet-app": "nsg-app",
    "snet-data": "nsg-data"
  },
  "nsgs": {
    "nsg-web": { "rules": [
      { "name": "allow-https-in", "priority": 100, "direction": "Inbound", "source": "Internet", "destination": "*", "ports": "443", "access": "Allow" }
    ] },
    "nsg-app": { "rules": [
      { "name": "allow-api-from-web", "priority": 100, "direction": "Inbound", "source": "10.20.1.0/24", "destination": "*", "ports": "3000", "access": "Allow" }
    ] },
    "nsg-data": { "rules": [
      { "name": "allow-pg-from-app", "priority": 100, "direction": "Inbound", "source": "10.20.2.0/24", "destination": "*", "ports": "5432", "access": "Allow" }
    ] }
  }
}</code></pre>
<p>Cấu hình thể hiện đúng ý định ban đầu: Internet chỉ vào web:443; web gọi app:3000; app gọi db:5432. Chạy:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-groups-overview và /network-security-group-how-it-works
Giữ: 6 quy tắc mặc định, priority nhỏ xử lý trước và khớp là dừng, inbound = NSG subnet rồi NSG NIC, outbound = NSG NIC rồi NSG subnet.
Bỏ qua: stateful (gói trả về), service tag đầy đủ (Internet ở đây = mọi địa chỉ ngoài VNet), ASG, đường định tuyến.
Cấu hình đọc từ nsg-v1.json

CHO PHÉP  Internet → web:443
            Inbound qua NSG: nsg-web
TỪ CHỐI   Internet → web:22
            Inbound bị chặn ở nsg-web (subnet) bởi DenyAllInBound (65500)
TỪ CHỐI   Internet → app:3000
            Inbound bị chặn ở nsg-app (subnet) bởi DenyAllInBound (65500)
CHO PHÉP  web      → app:3000
            Inbound qua NSG: nsg-app
CHO PHÉP  web      → app:22
            Inbound qua NSG: nsg-app
CHO PHÉP  app      → db:5432
            Inbound qua NSG: nsg-data
CHO PHÉP  web      → db:5432
            Inbound qua NSG: nsg-data
CHO PHÉP  web      → db:22
            Inbound qua NSG: nsg-data</div>
<p>Hai dòng <code>web → app:22</code> và <code>web → db:5432</code> là chuyện của tình huống ở đầu bài, đều <strong>CHO PHÉP</strong>, vì không có Deny nào đứng trước <code>AllowVNetInBound</code> (65000). Subnet web bị chiếm thì kẻ xấu đi thẳng vào DB. Sửa bằng cách thêm vào <code>nsg-app</code> và <code>nsg-data</code> một quy tắc <code>deny-vnet-in</code>: priority 4000, nguồn <code>VirtualNetwork</code>, mọi cổng, Deny — số 4000 lớn hơn 100 nên các quy tắc Allow của bạn vẫn được xét trước. Tệp <code>nsg-v2.json</code> là bản đã thêm; kết quả (bỏ bốn dòng mô tả đầu):</p>
<div class="out">CHO PHÉP  Internet → web:443
            Inbound qua NSG: nsg-web
TỪ CHỐI   Internet → web:22
            Inbound bị chặn ở nsg-web (subnet) bởi DenyAllInBound (65500)
TỪ CHỐI   Internet → app:3000
            Inbound bị chặn ở nsg-app (subnet) bởi DenyAllInBound (65500)
CHO PHÉP  web      → app:3000
            Inbound qua NSG: nsg-app
TỪ CHỐI   web      → app:22
            Inbound bị chặn ở nsg-app (subnet) bởi deny-vnet-in (4000)
CHO PHÉP  app      → db:5432
            Inbound qua NSG: nsg-data
TỪ CHỐI   web      → db:5432
            Inbound bị chặn ở nsg-data (subnet) bởi deny-vnet-in (4000)
TỪ CHỐI   web      → db:22
            Inbound bị chặn ở nsg-data (subnet) bởi deny-vnet-in (4000)</div>
<p>Giờ <code>web → db</code> bị chặn ở <code>nsg-data</code> bởi <code>deny-vnet-in (4000)</code>, còn <code>app → db:5432</code> vẫn qua nhờ <code>allow-pg-from-app (100)</code>. Lệnh thật tương ứng nằm trong <code>lab.sh</code> bên dưới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ "DenyAllInBound sẽ chặn web vào DB".</strong> <code>DenyAllInBound</code> có priority 65500, đứng <em>sau</em> <code>AllowVNetInBound</code> (65000). Gói từ web tới db khớp 65000 trước và được cho qua; 65500 không bao giờ chạm tới nó. Muốn tách subnet trong cùng VNet, phải tự viết quy tắc Deny với priority nhỏ hơn 65000 (và lớn hơn các quy tắc Allow của bạn).</p></div>

<h3>NSG gắn subnet hay gắn NIC — và thứ tự duyệt</h3>
<p>Bạn gắn NSG vào <strong>subnet</strong> (áp cho mọi tài nguyên trong subnet) hoặc vào <strong>NIC</strong> của một VM (áp riêng máy đó), hoặc cả hai. Trang how-it-works của Microsoft nêu thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vào (inbound)</span><span class="lz-t">NSG subnet</span><span class="lz-d">Duyệt trước. Bị chặn thì dừng, NSG của NIC không thấy gói.</span></div>
<div class="lz-step"><span class="lz-k">Vào (inbound)</span><span class="lz-t">NSG NIC</span><span class="lz-d">Duyệt sau. Phải cho thì gói mới tới VM.</span></div>
<div class="lz-step"><span class="lz-k">Ra (outbound)</span><span class="lz-t">NSG NIC</span><span class="lz-d">Duyệt trước, rồi mới tới NSG subnet.</span></div>
<div class="lz-step"><span class="lz-k">Ra (outbound)</span><span class="lz-t">NSG subnet</span><span class="lz-d">Cho thì gói đi tiếp ra khỏi subnet.</span></div>
</div>
<p>Vậy khi có NSG ở cả hai nơi, <strong>cả hai đều phải cho</strong>. Trang còn nêu: nếu subnet và NIC đều không có NSG thì với VM dùng public IP loại Standard, traffic từ Internet bị chặn (an toàn mặc định) — muốn cho vào phải gắn NSG và mở. Mô phỏng sau tái hiện ví dụ cổng 80 của trang, với 443 và 8080:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-group-how-it-works
Tình huống: từ Internet vào một VM. NSG subnet cho 443 và 8080; NSG gắn NIC của VM chỉ cho 443. Inbound phải qua CẢ HAI.

port 443: NSG subnet → cho (allow-443 (100)); NSG NIC → cho (allow-443 (100)) ⇒ VÀO ĐƯỢC
port 8080: NSG subnet → cho (allow-8080 (110)); NSG NIC → chặn (DenyAllInBound (65500)) ⇒ KHÔNG vào được

Hai quy tắc cùng hướng không được cùng priority — kiểm:
priority 100, 200, 100 → trùng priority 100 (Azure yêu cầu số duy nhất trong tập quy tắc, theo az network nsg rule create --help)</div>
<p>Lời khuyên của Microsoft trong trang: tránh gắn NSG đồng thời vào subnet và NIC của cùng VM, chọn một nơi, vì hai tầng quy tắc dễ mâu thuẫn và rất khó gỡ lỗi. Quy tắc thực dụng cho đội: <strong>NSG gắn subnet</strong>, một subnet = một vai trò (web, app, data), NIC không gắn.</p>
<div class="callout ok"><p>Khi gỡ lỗi "sao không vào được": trong portal xem <em>Effective security rules</em> của NIC (quy tắc tổng hợp), và dùng <em>IP flow verify</em> của Network Watcher — công cụ trả lời "luồng này được hay bị chặn, và quy tắc nào chịu trách nhiệm" (cả hai được nêu trong trang how-it-works). Nhật ký luồng thì dùng virtual network flow logs.</p></div>

<h3>Peering: nối hai VNet</h3>
<p><strong>Virtual network peering</strong> nối hai VNet để máy của hai bên nói chuyện bằng IP riêng, đi trên mạng nền của Microsoft: theo trang peering overview (cập nhật 09/11/2026) không cần Internet công cộng, gateway hay mã hoá riêng giữa hai bên. Cùng region gọi là peering thường, khác region gọi là global peering; nối được cả khác subscription và khác tenant Entra. Ba điều bạn phải nhớ:</p>
<ul>
<li><strong>Hai chiều là hai link.</strong> Lệnh <code>az network vnet peering create</code> phải gọi hai lần, đảo <code>--vnet-name</code> và <code>--remote-vnet</code>. Mới có một link thì trạng thái là <code>Initiated</code>; đủ hai link mới thành <code>Connected</code>; xoá một link thì thành <code>Disconnected</code> (trang FAQ).</li>
<li><strong>Không chồng dải.</strong> Không gian địa chỉ chồng nhau thì không bật peering được (FAQ).</li>
<li><strong>Không bắc cầu.</strong> A nối B, B nối C không có nghĩa A gọi được C (FAQ: không hỗ trợ transitive peering). Muốn A tới C: peering thêm A–C, hoặc đặt thiết bị/gateway ở hub chuyển tiếp — đó là chuyện của bài 3.4 và của Virtual WAN.</li>
</ul>
<p><strong>Peering mở cửa theo cả tag <code>VirtualNetwork</code>.</strong> Tag này bao gồm các VNet đã peering. Nên khi peering ở trạng thái <code>Connected</code>, quy tắc mặc định <code>AllowVNetInBound</code> (65000) coi toàn bộ VM của VNet bên kia là "người trong VNet": họ vào được <em>mọi cổng</em> của bạn, trừ khi bạn có Deny số nhỏ hơn 65000. Đây là chính cái bẫy ở đầu bài, lặp lại ở quy mô hai VNet. Output cuối của <code>05-peering.mjs</code> (ở dưới) cho thấy: một VM của hub vào được <code>nsg-app:22</code> và <code>nsg-data:5432</code> khi chỉ có Allow, và bị chặn khi có <code>deny-vnet-in</code>.</p>
<p>Về tiền: Microsoft ghi bạn trả một khoản nhỏ cho lưu lượng vào và ra qua peering; số cụ thể xem trang giá chính thức, bài không chép.</p>
<p>Cấu hình dưới có <code>hub</code>, <code>labflow</code>, <code>legacy</code> (dải chồng với labflow), <code>partner</code>, <code>dev</code>:</p>
<pre><code class="language-json">{
  "vnets": {
    "hub": "10.10.0.0/16",
    "labflow": "10.20.0.0/16",
    "legacy": "10.20.128.0/17",
    "partner": "10.30.0.0/16",
    "dev": "10.40.0.0/16"
  },
  "links": [
    {
      "name": "hub-to-labflow",
      "from": "hub",
      "to": "labflow",
      "allowVnetAccess": true
    },
    {
      "name": "labflow-to-hub",
      "from": "labflow",
      "to": "hub",
      "allowVnetAccess": true
    },
    {
      "name": "hub-to-partner",
      "from": "hub",
      "to": "partner",
      "allowVnetAccess": true
    },
    {
      "name": "partner-to-hub",
      "from": "partner",
      "to": "hub",
      "allowVnetAccess": true
    },
    {
      "name": "hub-to-dev",
      "from": "hub",
      "to": "dev",
      "allowVnetAccess": true
    },
    {
      "name": "labflow-to-legacy",
      "from": "labflow",
      "to": "legacy",
      "allowVnetAccess": true
    }
  ]
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/virtual-networks-faq và virtual-network-peering-overview
Giữ: chồng địa chỉ thì không peering; mỗi chiều là một link; một link = Initiated, đủ hai link = Connected; không bắc cầu; tag VirtualNetwork gồm cả VNet đã Connected.
Bỏ qua: gateway transit, forwarded traffic, peering khác region/tenant, phí.

tạo được  hub-to-labflow     hub (10.10.0.0/16) → labflow (10.20.0.0/16)
tạo được  labflow-to-hub     labflow (10.20.0.0/16) → hub (10.10.0.0/16)
tạo được  hub-to-partner     hub (10.10.0.0/16) → partner (10.30.0.0/16)
tạo được  partner-to-hub     partner (10.30.0.0/16) → hub (10.10.0.0/16)
tạo được  hub-to-dev         hub (10.10.0.0/16) → dev (10.40.0.0/16)
TỪ CHỐI  labflow-to-legacy  labflow (10.20.0.0/16) → legacy (10.20.128.0/17)  — địa chỉ chồng nhau

Trạng thái từng cặp:
hub ↔ labflow      2 link → Connected
hub ↔ partner      2 link → Connected
dev ↔ hub          1 link → Initiated

Ai gọi được ai (chỉ đi thẳng một bước, không bắc cầu):
dev ↔ hub: không (chưa Connected)
dev ↔ labflow: không (chưa Connected)
dev ↔ partner: không (chưa Connected)
hub ↔ labflow: thông
hub ↔ partner: thông
labflow ↔ partner: KHÔNG — chỉ nối qua trung gian, peering không bắc cầu

Sau peering Connected, VM của hub (10.10.1.4) gọi app 10.20.2.4:22 và db 10.20.3.4:5432:
chỉ Allow (nsg-v1)         hub → nsg-app:22  CHO PHÉP  bởi AllowVNetInBound (65000)
chỉ Allow (nsg-v1)         hub → nsg-data:5432  CHO PHÉP  bởi AllowVNetInBound (65000)
có deny-vnet-in (nsg-v2)   hub → nsg-app:22  TỪ CHỐI   bởi deny-vnet-in (4000)
có deny-vnet-in (nsg-v2)   hub → nsg-data:5432  TỪ CHỐI   bởi deny-vnet-in (4000)</div>
<p>Hub dùng <code>10.10.0.0/16</code>, một dải có trong bảng quy hoạch, không phải dải mặc định <code>10.0.0.0/16</code>. Ba kết quả đáng nhìn: <code>labflow-to-legacy</code> bị từ chối vì chồng dải; <code>dev ↔ hub</code> chỉ có một link nên mới <code>Initiated</code>, chưa thông; và <code>labflow ↔ partner</code> không thông dù cả hai đều nối với hub — đúng ý "không bắc cầu". Phần "chỉ đi một bước" này là mô phỏng của riêng bài; nó bỏ qua gateway transit và forwarded traffic. Bốn dòng cuối là mô phỏng NSG với <code>nsg-v1.json</code> / <code>nsg-v2.json</code> khi hub (10.10.0.0/16) đã <code>Connected</code> và được tính vào <code>VirtualNetwork</code>: <code>AllowVNetInBound (65000)</code> cho hub vào khi thiếu Deny, và <code>deny-vnet-in (4000)</code> chặn khi có.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo peering một chiều rồi tưởng đã xong.</strong> Portal thường tạo cả hai link cho bạn; CLI thì không. Chạy <code>az network vnet peering create</code> một lần xong thì hai VNet vẫn chưa nói chuyện được: trạng thái dừng ở <code>Initiated</code>. Luôn chạy lệnh thứ hai ở phía đối diện rồi kiểm lại bằng <code>az network vnet peering list</code>.</p></div>

<h3>Chạy thử từng bước 4 — dựng thật trên tài khoản của bạn (chuỗi lệnh)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã đăng nhập <code>az</code>, ngân sách và cảnh báo đã đặt). Lab này chỉ tạo VNet, NSG và peering — không có máy ảo, nên không có tài nguyên tính tiền theo giờ chạy; vẫn nên xem trang giá và dọn ngay sau khi xong. Mọi thứ nằm trong một resource group riêng để xoá bằng một lệnh.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.1 — dựng VNet + 3 subnet + 3 NSG + peering trên tài khoản của bạn. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
# Không tạo máy ảo ⇒ VNet/NSG/peering không có phí tài nguyên chạy (kiểm trang giá chính thức trước khi mở rộng).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-net-$suffix"
loc=southeastasia
tags=(owner=cuong env=lab cost=labflow-lab)

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"

# 1) VNet 10.20.0.0/16 + subnet đầu tiên
az network vnet create --resource-group "$rg" --name "vnet-labflow-$suffix" --location "$loc" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-web --subnet-prefixes 10.20.1.0/24 --tags "&#36;{tags[@]}"
az network vnet subnet create --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --name snet-app --address-prefixes 10.20.2.0/24
az network vnet subnet create --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --name snet-data --address-prefixes 10.20.3.0/24

# 2) Ba NSG, mỗi subnet một cái
for n in web app data; do
  az network nsg create --resource-group "$rg" --name "nsg-$n" --location "$loc" --tags "&#36;{tags[@]}"
done

# 3) Quy tắc: web nhận 443 từ Internet; app nhận 3000 từ subnet web; data nhận 5432 từ subnet app
az network nsg rule create --resource-group "$rg" --nsg-name nsg-web --name allow-https-in &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes Internet --destination-port-ranges 443
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-api-from-web &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.1.0/24 --destination-port-ranges 3000
az network nsg rule create --resource-group "$rg" --nsg-name nsg-data --name allow-pg-from-app &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.2.0/24 --destination-port-ranges 5432
# Chặn phần còn lại của VNet (quy tắc mặc định AllowVNetInBound sẽ cho qua nếu không có dòng này)
for n in app data; do
  az network nsg rule create --resource-group "$rg" --nsg-name "nsg-$n" --name deny-vnet-in &#92;
    --priority 4000 --direction Inbound --access Deny --protocol '*' &#92;
    --source-address-prefixes VirtualNetwork --destination-port-ranges '*'
done

# 4) Gắn NSG vào subnet
for n in web app data; do
  az network vnet subnet update --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
    --name "snet-$n" --network-security-group "nsg-$n"
done

# 5) Xem các quy tắc bạn tạo
az network nsg rule list --resource-group "$rg" --nsg-name nsg-app &#92;
  --query "[].{name:name, priority:priority, direction:direction, access:access}" -o table

# 6) VNet thứ hai (hub) + peering hai chiều
az network vnet create --resource-group "$rg" --name "vnet-hub-$suffix" --location "$loc" &#92;
  --address-prefixes 10.10.0.0/16 --subnet-name snet-shared --subnet-prefixes 10.10.1.0/24 --tags "&#36;{tags[@]}"
az network vnet peering create --resource-group "$rg" --name labflow-to-hub &#92;
  --vnet-name "vnet-labflow-$suffix" --remote-vnet "vnet-hub-$suffix" --allow-vnet-access
az network vnet peering list --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --query "[].{name:name, state:peeringState}" -o table      # chiều 1 mới tạo: cần thấy Initiated
az network vnet peering create --resource-group "$rg" --name hub-to-labflow &#92;
  --vnet-name "vnet-hub-$suffix" --remote-vnet "vnet-labflow-$suffix" --allow-vnet-access
az network vnet peering list --resource-group "$rg" --vnet-name "vnet-labflow-$suffix" &#92;
  --query "[].{name:name, state:peeringState}" -o table      # đủ hai chiều: cần thấy Connected

# 7) Thử tạo VNet chồng dải để thấy lỗi khi peering (bước tự chọn): xem phần Thực hành trong bài</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) ở bước 5 (sau khi xong bước 1–4), <code>az network nsg rule list</code> của <code>nsg-app</code> liệt kê hai quy tắc <code>allow-api-from-web</code> (100) và <code>deny-vnet-in</code> (4000); (2) ở bước 6 có <em>hai</em> lệnh <code>az network vnet peering list</code>: lệnh thứ nhất (chạy sau khi mới tạo link <code>labflow-to-hub</code>) phải ra <code>Initiated</code>, lệnh thứ hai (sau khi tạo <code>hub-to-labflow</code>) phải ra <code>Connected</code>. <strong>Đạt khi:</strong> bạn thấy hai bảng <code>peering list</code> với trạng thái <code>Initiated</code> rồi <code>Connected</code>, theo đúng thứ tự đó. Hãy dò thêm: trong portal mở NSG của một subnet, xem tab quy tắc mặc định để thấy bảng sáu dòng ở trên.</p></div>
<p>Dọn ngay sau khi xong (một lệnh, vì mọi thứ nằm trong một resource group):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 3.1: xoá cả resource group là mất hết (VNet, NSG, peering).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố đã dùng ở lab.sh&gt;}"
az group delete --name "rg-labflow-net-$suffix" --yes --no-wait
echo "Đã gửi lệnh xoá. Kiểm sau vài phút: az group exists --name rg-labflow-net-$suffix  (cần thấy false)"</code></pre>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu mở cổng 5432 từ <code>*</code> trong NSG của subnet data?</strong> Bất cứ ai chạm được địa chỉ (hoặc public IP nếu có) đều thử đăng nhập vào PostgreSQL. Với một DB chứa dữ liệu người dùng, đây là dạng cấu hình sai điển hình. Bộ sưu tập sự cố có nguồn của khoá này (đã kiểm) không có vụ nào về NSG, nên mình không viết ví dụ thật; chỉ lưu ý: dữ liệu nên đi bằng IP riêng, bài 3.2 dạy cách giữ PaaS khỏi Internet.</li>
<li><strong>Nếu kẻ xấu chiếm một máy ở subnet web?</strong> Với cấu hình "chỉ có Allow" ở trên, nó thấy cả subnet data. Đây là lý do Chạy thử 3 thêm <code>deny-vnet-in</code>: giữ bán kính vụ nổ nhỏ.</li>
<li><strong>Nếu hai công ty sáp nhập và hai VNet đều là <code>10.0.0.0/16</code>?</strong> Không peering được; phải đổi dải một bên (Azure cho sửa CIDR của VNet, nhưng tài nguyên đang dùng dải cũ phải dời) hoặc dựng thiết bị dịch địa chỉ. Quy hoạch từ đầu rẻ hơn nhiều.</li>
</ul>

<h3>cuongthai.com: một VPS + Compose cần VNet/NSG không?</h3>
<p>Trên VPS, các container Compose đã nằm trong một mạng nội bộ riêng; thứ cần kiểm là <em>cổng nào được công bố ra ngoài</em>. Nếu PostgreSQL và Redis chỉ nói chuyện qua mạng Compose (không có dòng <code>ports:</code> mở ra host) và chỉ nginx nhận 80/443 từ Cloudflare, bạn đã có "subnet data" mà không cần cloud — chỉ việc tự kiểm lại bằng một lệnh liệt kê cổng đang lắng nghe. Phân vùng web/app/data bằng NSG chỉ bắt đầu đáng khi có <em>nhiều máy hay nhiều đội</em>: tách quyền theo vai trò, kiểm toán được ai mở cổng nào, và để khách hàng (có đội bảo mật) soát từng quy tắc. Với một VPS, đủ là tường lửa của hệ điều hành cộng việc không công bố cổng thừa.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Dải địa chỉ lấy từ <strong>bảng quy hoạch IP</strong> của công ty/khách; không ai tự chọn <code>10.0.0.0/16</code> (dải mặc định, ai cũng dùng nên dễ chồng). Lab của bài dùng <code>10.20.0.0/16</code> và <code>10.10.0.0/16</code> cho đúng tinh thần đó.</li>
<li>VNet và subnet tạo bằng IaC (Bicep/Terraform — chương 10), không bấm tay; NSG nằm trong cùng mã.</li>
<li>NSG gắn <strong>subnet</strong>, một subnet một vai trò; luôn có quy tắc Deny cho traffic nội bộ không cần (như <code>deny-vnet-in</code> ở trên), vì mặc định nội bộ là Allow.</li>
<li>Mỗi tài nguyên có <strong>tag</strong> chủ sở hữu/môi trường/chi phí (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>); <strong>Azure Policy</strong> chặn cấu hình sai như NSG mở 22/3389 cho <code>*</code> (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>).</li>
<li>Quyền sửa NSG/peering gán cho <strong>group</strong>, ở resource group mạng (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>); intern thường chỉ Reader trên nhóm mạng của khách hàng. Việc đầu tiên của intern: đọc, <em>không sửa</em> — liệt kê NSG và quy tắc, rồi hỏi.</li>
<li>Peering giữa các subscription thường do đội nền tảng quản; bạn xin một hub chung thay vì tự peering vòng vo.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). NSG là gì và gắn ở đâu?</strong> Mẫu: danh sách quy tắc allow/deny theo nguồn, đích, cổng, giao thức, hướng, có priority; gắn vào subnet hoặc NIC; có trạng thái. Đào sâu: "Quy tắc nào được xét trước?" — số priority nhỏ, khớp là dừng. Lỗi hay gặp: nói NSG là "tường lửa của VNet" mà không nói nơi gắn.</p>
<p><strong>2 (intern/fresher). Vì sao quy tắc Deny ở 65500 không chặn được VM cùng VNet?</strong> Mẫu: <code>AllowVNetInBound</code> ở 65000 khớp trước; muốn chặn phải viết Deny số nhỏ hơn 65000. Đào sâu: "Nếu viết Deny số 101 cho cả VNet thì sao?" — Deny số 101 thắng mọi Allow có số lớn hơn 101 (ví dụ Allow ở 110 hay 200), nên chặn luôn luồng web→app cần thiết; chỉ Allow ở 100 còn đứng trước. Quy tắc rút ra: Deny "cả VNet" phải có số <em>lớn hơn</em> mọi Allow của bạn. Cũng nhớ: hai quy tắc cùng hướng không được trùng số (bài ở trên đã thấy Azure từ chối), nên không viết Deny 100 khi đã có Allow 100. Lỗi: tin rằng "mặc định chặn hết như security group".</p>
<p><strong>3 (1–2 năm). NSG gắn cả subnet lẫn NIC thì gói vào được khi nào?</strong> Mẫu: khi cả hai cho; inbound duyệt subnet rồi NIC, outbound ngược lại. Đào sâu: "Vì sao Microsoft khuyên chọn một nơi?" — hai tầng dễ mâu thuẫn, khó gỡ lỗi. Lỗi: chỉ nhìn NSG subnet rồi kết luận.</p>
<p><strong>4 (1–2 năm → 3+ năm). Hai VNet đã tạo peering mà VM vẫn không gọi nhau được. Em kiểm gì?</strong> Mẫu: trạng thái có <code>Connected</code> chứ không <code>Initiated</code> (cần cả hai chiều); dải địa chỉ có chồng không; cờ <code>--allow-vnet-access</code> hai phía; NSG hai đầu có chặn không (IP flow verify); và có đang đòi đi qua VNet thứ ba (không bắc cầu). Đào sâu: "Nếu 10 VNet cần nói chuyện với nhau?" — mô hình hub-spoke, hub có gateway/NVA hoặc Virtual WAN thay cho 45 cặp peering. Lỗi: quên rằng peering không bắc cầu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-3-1-vnet/03-nsg.mjs nsg-v1.json</code> rồi <code>node chay/azd-3-1-vnet/03-nsg.mjs nsg-v2.json</code> (nếu bạn dựng thư mục giống bài; không thì đọc output ở trên); nói bằng lời vì sao dòng <code>web → db:5432</code> đổi từ CHO PHÉP sang TỪ CHỐI.</li>
<li>Trong <code>nsg-v2.json</code> trong <code>nsg-data</code> đổi priority của <code>allow-pg-from-app</code> thành 200 và của <code>deny-vnet-in</code> thành 150 (Azure chỉ nhận 100–4096; thử đặt 50 và bộ mô phỏng báo lỗi), chạy lại: luồng <code>app → db:5432</code> còn qua không? (Gợi ý: nó bị chặn.) Giải thích vì sao 150 đứng trước 200.</li>
<li>Thêm vào <code>peering.json</code> một VNet <code>x</code> dải <code>10.20.1.0/24</code> và một link <code>labflow-to-x</code>, chạy <code>05-peering.mjs</code>: link nào bị từ chối, vì sao?</li>
<li>Chạy <code>lab.sh</code> rồi <code>lab-don.sh</code> trên tài khoản của bạn; ghi lại trạng thái peering sau lệnh thứ nhất và thứ hai.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được "tại sao Deny 65500 không chặn web vào db" bằng một câu có số priority, và <code>az group exists --name rg-labflow-net-&lt;hậu tố&gt;</code> trả <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VNet — Virtual Network (mạng ảo)</span><span class="v">Mạng riêng của bạn trong Azure, có một hay nhiều dải địa chỉ, chia thành subnet.</span></div>
<div class="kv"><span class="k">NSG — Network Security Group (nhóm bảo mật mạng)</span><span class="v">Danh sách quy tắc cho/chặn traffic vào ra, có priority, có trạng thái, gắn vào subnet hoặc NIC.</span></div>
<div class="kv"><span class="k">NIC — Network Interface (card mạng ảo)</span><span class="v">Card mạng ảo của VM; có thể gắn NSG riêng.</span></div>
<div class="kv"><span class="k">Priority (độ ưu tiên)</span><span class="v">Số 100–4096 cho quy tắc của bạn; số nhỏ xét trước, khớp là dừng.</span></div>
<div class="kv"><span class="k">Service tag (nhãn dịch vụ)</span><span class="v">Tên đại diện cho tập địa chỉ do Azure quản, như VirtualNetwork, Internet, AzureLoadBalancer.</span></div>
<div class="kv"><span class="k">ASG — Application Security Group (nhóm ứng dụng)</span><span class="v">Gom VM theo vai trò để viết quy tắc theo nhóm thay vì theo IP.</span></div>
<div class="kv"><span class="k">Peering (nối VNet)</span><span class="v">Link nối hai VNet, phải tạo hai chiều, dải không chồng, không bắc cầu.</span></div>
<div class="kv"><span class="k">Stateful (nhớ trạng thái)</span><span class="v">Cho gói đi thì gói trả lời tự được qua, không cần quy tắc ngược.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>VNet và subnet trải mọi availability zone của region; Azure giữ 5 địa chỉ mỗi subnet; subnet nhỏ nhất là /29.</li>
<li>NSG là danh sách quy tắc có priority 100–4096, số nhỏ trước, khớp là dừng, có trạng thái, gắn subnet hoặc NIC.</li>
<li>Sáu quy tắc mặc định cho cả VNet vào nhau (65000) và ra Internet; DenyAll ở 65500 chỉ là lưới cuối.</li>
<li>Muốn tách các tầng trong một VNet phải tự viết Deny priority nhỏ hơn 65000 — khác security group của AWS.</li>
<li>Gắn cả subnet lẫn NIC thì inbound phải qua cả hai; khuyến nghị chọn một nơi.</li>
<li>Peering cần hai link, dải không chồng, không bắc cầu; trạng thái đúng là Connected.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network security groups — tổng quan</span><span class="lc-sub">Bảng quy tắc mặc định, priority, service tag, ASG.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Virtual network peering — tổng quan</span><span class="lc-sub">Peering thường và global, khác subscription/tenant, phí.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/networking" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu mạng AWS ↔ Azure</span><span class="lc-sub">Trang chính thức đặt dịch vụ mạng của hai cloud cạnh nhau.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-faq" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">Virtual network FAQ</span><span class="lc-sub">5 địa chỉ giữ lại, cỡ subnet, dải cấm, trạng thái peering.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/default-outbound-access" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Default outbound access trong Azure</span><span class="lc-sub">Vì sao VNet mới có subnet private và các cách đi ra tường minh (NAT Gateway, public IP, Load Balancer).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/service-tags-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">Service tags của mạng ảo</span><span class="lc-sub">Định nghĩa chính xác của tag VirtualNetwork, gồm cả VNet đã peering.</span></span>
</a>
<p>Bài sau: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2 — Private endpoint và service endpoint</a> (giữ CSDL khỏi Internet), rồi <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4</a>; lab chương ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5</a>. Đọc thêm về nền tảng mạng ở khoá <a href="/courses/networking-for-developers">Mạng cho lập trình viên</a>.</p>
</div>
`,
    },
    {
      title: "3.2 — Private endpoints and service endpoints: keeping databases off the internet|||3.2 — Private endpoint và service endpoint: giữ CSDL khỏi internet",
      slug: "azd-3-2-private",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách đưa CSDL PaaS vào mạng riêng bằng private endpoint hoặc service endpoint, DNS riêng (liên kết VNet, NXDOMAIN), đối chiếu PrivateLink/VPC endpoint của AWS, có mô phỏng chạy thật và lab PostgreSQL chỉ vào được qua IP riêng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Networking</span>
<h2>Private endpoints and service endpoints: pull the database into your private network — and remember that private DNS is the other half of the job</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 11:01 · 12:11</strong>, the video says: another Storage account that has <em>no</em> private endpoint returns NXDOMAIN.<br><strong>Correct:</strong> the opposite: NXDOMAIN happens when that account <strong>already has</strong> a private endpoint in another network and your private DNS zone lacks its record. An account with no private endpoint still resolves to its public IP.</li></ul></div>
<p class="lead">In lesson 3.1 you locked down the network between machines. But a managed database (PostgreSQL, Storage, Key Vault…) is a PaaS service (Platform as a Service — run for you by the provider), and by default it has a public name and a public address on the Internet. This lesson teaches two ways to pull it into your private network: a <strong>service endpoint</strong> (a shortcut that carries a "VNet badge") and a <strong>private endpoint</strong> (a network card of the service placed right inside your subnet), plus the part newcomers forget: <strong>private DNS</strong>. By the end you can read the three layers "name – path – door", build a PostgreSQL server reachable only through a private IP, and explain why "I created the private endpoint but the app still gets the public IP".</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-3-2-private/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-3-2-private/</code>. The program text is in Vietnamese.</p></div>

<h3>First week of an internship: "this PostgreSQL has a public name — anyone on the Internet can knock" (hypothetical)</h3>
<p>Your lead messages you: "The security scan says the client's project database has a public address and anyone can try passwords. Find a way to move it into the private network, but don't take the app down." You open the portal, create a private endpoint, see a green <em>Approved</em> status and report "done". That afternoon an app in another VNet (not linked to the private DNS zone) still reaches the DB through the <em>public</em> address, because the server still has a firewall rule left open from when the project was set up — for example a wide IP range, or the 0.0.0.0 value the portal calls "Allow Azure services" (lets every service running in Azure in). An app in a third VNet (linked to the private DNS zone but with no path to the VNet holding the private endpoint) times out. No error appears anywhere in the portal. Without that open rule, the app in the first VNet would get "rejected by the firewall" instead of connecting — exactly the result you will see in the lab below. This lesson explains why: creating the private endpoint is only one third of the job.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">AWS 3.4 — NAT gateway and VPC endpoint</a>: a gateway endpoint (S3 and DynamoDB only) is one line in a route table, and free; an interface endpoint (AWS PrivateLink) is a network interface with a private IP in your subnet, and with private DNS enabled the service's ordinary hostname resolves to that private IP; an endpoint policy and the <code>aws:SourceVpce</code> condition are the lock on the resource side. This lesson does not teach those again — it only shows where Azure is the same and where it differs.</p></div>

<h3>AWS ↔ Azure comparison for private access to services</h3>
<p>The PrivateLink and "Private PaaS connectivity" rows come from Microsoft's official comparison page (Azure Architecture Center, AWS professional → Networking; page updated 04 Nov 2026, read 09 Dec 2026). The remaining rows are a comparison of <em>mechanisms</em> that I assembled from AWS lesson 3.4 and the Azure documents listed under Sources — so read the "What differs" column more closely than the names.</p>
<table>
<thead><tr><th>Need</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Platform for private connectivity to services</td><td>AWS PrivateLink</td><td>Azure Private Link</td><td>The official page says Private Link is "similar to" PrivateLink; it covers PaaS services, your own services, or partner services.</td></tr>
<tr><td>Network interface with a private IP in your subnet</td><td>Interface endpoint (a kind of VPC endpoint)</td><td>Private endpoint</td><td>Same idea. Difference: an Azure private endpoint points at <em>exactly one resource</em> (one server, one storage account) and one sub-part of it (blob separately from file); on AWS you typically connect to the service and then narrow it with an endpoint policy. AWS also has an acceptance step: for an endpoint service (a partner's or your own), the service owner can require connections to be accepted (pending acceptance → available) — so "having a state" is not unique to Azure. The difference is that Azure attaches a state (Approved, Pending, Rejected, Disconnected) to the connection of <em>every</em> private endpoint, including those to Microsoft PaaS services, and the approval permission sits on the target resource.</td></tr>
<tr><td>A shortcut that needs no NAT, done with routes</td><td>Gateway endpoint (S3 and DynamoDB only)</td><td>Service endpoint (enabled on a subnet)</td><td>Both are more specific routes; the service stays on a public address; neither works from on-premises networks. Azure supports a longer list of services (Storage, SQL Database, Key Vault, Container Registry…).</td></tr>
<tr><td>Service hostname resolves to a private IP</td><td>Enable private DNS on the interface endpoint (AWS handles it inside the VPC)</td><td>Private DNS zone <code>privatelink.…</code> + virtual network link</td><td>In Azure this is a separate resource you create, name by convention, and then <em>link to each VNet</em> that needs it. Forgetting the link is the number-one mistake.</td></tr>
<tr><td>Lock on the resource side (accept only this endpoint)</td><td><code>aws:SourceVpce</code> condition in the resource's policy</td><td>Disable/do not open the service's public access; VNet rules (with service endpoints)</td><td>Azure does not close the public door when you create a private endpoint — you must close it yourself (see the Trap below).</td></tr>
<tr><td>Per-service switch that turns off the public path</td><td>Depends on the service, each its own way (e.g. the "publicly accessible" flag of RDS)</td><td>A separate property on each resource, usually named <code>publicNetworkAccess</code> (PostgreSQL: <code>--public-access Disabled</code>)</td><td>There is no "global switch": Storage, Key Vault, PostgreSQL… each must be flipped on its own. Creating a private endpoint does <em>not</em> flip it for you.</td></tr>
<tr><td>Limit what the endpoint can reach</td><td>Endpoint policy attached to the endpoint</td><td>No 1:1 counterpart on a private endpoint</td><td>Azure has a <em>Service Endpoint Policy</em> — a separate object that applies only to the service-endpoint path, not to private endpoints. With a private endpoint, "who may do what" lives on the service side: firewall, RBAC, identity.</td></tr>
</tbody></table>

<h3>Analogy: the street door, the private corridor and the internal phone book</h3>
<p>The VNet is your company building. The database is the records room of another company (the provider) in the neighbouring business park, with a door onto the street at a public address — anyone walking by can try the handle. A <strong>service endpoint</strong> is a private corridor in the park that leads straight from your building to the records-room door; the guard recognises "your building's" badge and lets you in. But the door is still the one on the street, at the same address. A <strong>private endpoint</strong> is quite different: the other company places a service counter right in your lobby with an internal extension number (a private IP); every transaction goes through that counter, and you ask them to lock the street door for good. <strong>Private DNS</strong> is the internal phone book: anyone inside the building who asks for "records room" is connected to the internal extension; anyone looking in the street directory only finds the street door. A neighbouring building (another VNet) that has a corridor to yours (peering) but was not handed the internal phone book (no private DNS zone link) still dials the street door — exactly the scene in the opening scenario.</p>

<h3>Three layers that must all be right: name, path, door</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Name (DNS)</span><span class="lz-v">The service hostname must resolve to the private endpoint's private IP, not the public IP. Needs: a private DNS zone with the right name + a link to the client's VNet.</span></div>
<div class="lz-layer"><span class="lz-k">2. Path (network)</span><span class="lz-v">Packets must be able to reach that IP: same VNet, peering, or VPN/ExpressRoute from on-premises. If the subnet enabled network policies, the NSG/routes must allow it.</span></div>
<div class="lz-layer"><span class="lz-k">3. Door (service)</span><span class="lz-v">The private endpoint connection must be Approved, and the service itself must no longer leave a public path open to outsiders.</span></div>
</div>
<p>When someone writes "I can't reach the DB", check in exactly this order: <strong>name → path → door</strong>. Almost every private-endpoint incident in your first weeks at work sits in layer 1.</p>

<h3>The path of one request through a private endpoint</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The app asks for the name</span><span class="lz-d">The connection string is still the old name, e.g. labflow-pg.postgres.database.azure.com — nothing changes in code.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Azure's DNS gets the question</span><span class="lz-d">The VM uses the VNet's default DNS (the virtual address 168.63.129.16). The question reaches public DNS first.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CNAME to the privatelink name</span><span class="lz-d">Azure has already placed a CNAME on public DNS that redirects to a name with "privatelink" in the middle.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The private DNS zone answers with a private IP</span><span class="lz-d">If the client's VNet is linked to the privatelink zone, the zone returns an A record such as 10.20.4.4.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Open a connection to the private IP</span><span class="lz-d">TCP 5432 to the private endpoint's network card in subnet snet-pe. Only the client can initiate the connection.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Private Link carries it to the server</span><span class="lz-d">The platform forwards the traffic to the one resource bound to the private endpoint, over Microsoft's backbone network.</span></div>
</div>

<h3>Service endpoint: a shortcut with a VNet badge, but the door is still the public one</h3>
<p>According to the official overview (updated 08 Jul 2026, read 09 Dec 2026), a service endpoint is enabled at the <strong>subnet level</strong> for an Azure service. Once enabled, Azure adds a more specific route for the service's address ranges (in the effective routes you will see a <code>nextHopType</code> of <code>VirtualNetworkServiceEndpoint</code>), and on the service side you add a <strong>virtual network rule</strong> so that only that subnet can get in. The important points the page makes:</p>
<ul>
<li><strong>The source IP changes.</strong> Before enabling, the service sees your VM leaving through a public Azure IP; after enabling, it sees the VM's <em>private address</em>. Consequence: old firewall rules written against the public IP <em>stop working</em>, and TCP connections already open to the service are closed during the switch — do not enable it in the middle of important work.</li>
<li><strong>DNS does not change.</strong> The service name still resolves to a public IP. Only the path and the identity of the source change. So a service endpoint needs no private DNS zone — and for the same reason the service still has a public address.</li>
<li><strong>Not usable from on-premises.</strong> To let your company network in, you must add its public (usually NAT) IPs to the service firewall.</li>
<li><strong>The service list.</strong> GA services include Storage, SQL Database, Cosmos DB, Key Vault, Service Bus, Event Hubs, App Service, Container Registry… The page does not list PostgreSQL flexible server, so for LabFlow's database we use a private endpoint.</li>
<li><strong>Microsoft recommends Private Link.</strong> A note at the top of the page says Microsoft recommends Private Link and private endpoints for private access to services hosted on Azure. The page also mentions a "standard service endpoint" (preview, tied to network security perimeter) — just know it exists; its status may change, check the official page.</li>
</ul>
<table>
<thead><tr><th>Criterion</th><th>Service endpoint</th><th>Private endpoint</th></tr></thead>
<tbody>
<tr><td>Does the service get a private IP in your VNet?</td><td>No — still a public IP</td><td>Yes — a network card with a private IP from your subnet</td></tr>
<tr><td>DNS</td><td>Unchanged</td><td>Needs a private DNS zone + a VNet link</td></tr>
<tr><td>Scope</td><td>The whole service type at subnet level (a VNet rule limits who is let in, but the route applies to the service's ranges)</td><td>Exactly one resource (and one sub-part of it)</td></tr>
<tr><td>From on-premises (VPN/ExpressRoute)</td><td>Not usable</td><td>Usable over VPN or ExpressRoute</td></tr>
<tr><td>Does the service still have a public address?</td><td>Yes</td><td>It may, but you can close it</td></tr>
<tr><td>Microsoft's recommendation</td><td>Still available, simple</td><td>Recommended for private access</td></tr>
</tbody></table>
<p>About money: the overview states that service endpoints carry no extra charge (the service's own pricing, such as Storage or SQL Database, applies as usual). Private Link has its own pricing page; prices change over time, so this lesson copies no figures — read the official pricing page (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> showed how).</p>

<h3>Private endpoint: a network card of the service inside your subnet</h3>
<p>According to the overview "What is a private endpoint?" (updated 11 Aug 2026, read 09 Dec 2026), a private endpoint is a <em>network interface</em> that uses a private IP address from your VNet and connects you privately to a service powered by Azure Private Link — an Azure service (Storage, Cosmos DB, SQL Database, PostgreSQL, Key Vault…) or your own service. It has these properties:</p>
<table>
<thead><tr><th>Property</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>Name</td><td>A name unique within the resource group.</td></tr>
<tr><td>Subnet</td><td>The subnet that hands it a private IP. In this lesson we use a dedicated subnet <code>snet-pe</code> (10.20.4.0/24, still free in the plan from lesson 3.1).</td></tr>
<tr><td>Private-link resource</td><td>The target resource (by resource ID), e.g. a PostgreSQL flexible server.</td></tr>
<tr><td>Target subresource (group-id)</td><td>The sub-part to connect to. PostgreSQL flexible server uses <code>postgresqlServer</code>; Storage has <code>blob</code>, <code>file</code>, <code>queue</code>, <code>table</code>…; Key Vault uses <code>vault</code>.</td></tr>
<tr><td>Connection approval method</td><td>Automatic if you have the right permissions on the target resource; manual otherwise (the resource owner must approve).</td></tr>
<tr><td>Connection status</td><td>Only <strong>Approved</strong> carries traffic. Others: Pending (awaiting approval), Rejected, Disconnected (the resource owner removed it — clean it up).</td></tr>
</tbody></table>
<p>Things worth remembering (from the same page):</p>
<ul>
<li><strong>One direction.</strong> Only the client initiates connections to a private endpoint; the service provider has no route to call into your network.</li>
<li><strong>Stable IP for its lifetime.</strong> The automatically created (read-only) network card gets a dynamic private IP and keeps it for the whole life of the private endpoint. Recreate it and it may differ — so always use the <em>name</em>, never hard-code the IP.</li>
<li><strong>Same region and subscription as the VNet.</strong> The private endpoint must be in the same region and subscription as the VNet; the target resource may be in another region.</li>
<li><strong>Who can reach it.</strong> Clients from the same VNet, peered VNets (regional or global), and on-premises networks over VPN or ExpressRoute.</li>
<li><strong>One private endpoint per sub-part.</strong> With Storage, reaching both blob and file takes two private endpoints.</li>
<li><strong>Data-leak protection.</strong> Because it points at exactly one resource, the connection cannot be used to reach other resources of the same service (such as someone else's storage account).</li>
<li><strong>Storage:</strong> private endpoints can only be created on General Purpose v2 storage accounts.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I created the private endpoint, so the DB is sealed."</strong> The overview says it plainly: a private endpoint gives the service a private address but does <em>not necessarily</em> restrict public access to it; every service still needs its own access control. If the server still allows a public path (or has an open firewall rule), outsiders can still knock. For the PostgreSQL flexible server in this lesson: create it with <code>--public-access None</code> (per the help: public-access mode but <em>no firewall rule is created</em>) — per the documentation, if you configure no public traffic or service endpoint and then create private endpoints, the server is reachable only through the private endpoints. Closing the public path is <strong>a separate switch on each service</strong> (usually the <code>publicNetworkAccess</code> property; for PostgreSQL it is <code>az postgres flexible-server update --public-access Disabled</code>): Storage, Key Vault, databases… each is flipped once, and creating the private endpoint does not flip it for you. The lab flips that switch, then verifies by trying to connect from outside the VNet.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the subnet's NSG does not act on a private endpoint until network policies are enabled.</strong> Per the documentation, a subnet's network policies are off by default; for NSGs and UDRs (user-defined route tables) to take effect on private endpoints in that subnet, you must enable them (the command <code>az network vnet subnet update --private-endpoint-network-policies</code> accepts <code>Disabled</code>, <code>Enabled</code>, <code>NetworkSecurityGroupEnabled</code>, <code>RouteTableEnabled</code> — see the help below). That means the <code>nsg-data</code> you wrote in lesson 3.1 may do nothing to a private endpoint until you enable it. Once enabled, remember the setting applies to <em>every</em> private endpoint in the subnet.</p></div>

<h3>PostgreSQL flexible server has two network modes — do not mix them up</h3>
<p>According to the networking page of Azure Database for PostgreSQL flexible server (updated 16 Jul 2026, read 09 Dec 2026), when you create the server you <strong>must choose one</strong> of two: (1) <em>private access (VNet integration)</em> — the server is placed directly in a "delegated" subnet (set aside for PostgreSQL only; the smallest subnet is /28), with no public endpoint; (2) <em>public access (allowed IP addresses) and private endpoint</em>. This service's own Private Link page calls Private Link the "recommended alternative" to VNet integration, and states that <strong>private endpoints are not supported on servers created with VNet integration</strong>. LabFlow picks mode (2) because Private Link is the recommended direction and the topic of this lesson; lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3</a> goes deeper into managed databases. Remember: you choose the network mode when you create the server, and changing it later is not always possible.</p>

<h3>Run it step by step 1 — let the CLI state the real syntax</h3>
<p>Before typing commands against a real account, we let Azure CLI 2.93.0 (the authoring machine) print the real parameters of the commands we will use. The program only calls <code>--help</code>; it touches no account.</p>
<div class="out">azure-cli 2.93.0

$ az network private-endpoint create --help
    --group-id --group-ids                                           : The ID of the group obtained
                                                                       from the remote resource that
                                                                       this private endpoint should
                                                                       connect to. You can use "az
                                                                       network private-link-resource
                                                                       list" to obtain the supported
                                                                       group ids. You must provide
                                                                       this except for
                                                                       PrivateLinkService.,  Support
                                                                       shorthand-syntax, json-file
                                                                       and yaml-file. Try "??" to
                                                                       show more.
    --manual-request                                                 : Use manual request to
                                                                       establish the connection.
                                                                       Configure it as 'true' when
                                                                       you don't have access to the
                                                                       subscription of private link
                                                                       service.  Allowed values: 0,
                                                                       1, f, false, n, no, t, true,
                                                                       y, yes.

$ az network private-dns link vnet create --help
    --registration-enabled -e [Required] : Specify if the link is registration enabled.  Allowed
                                           values: 0, 1, f, false, n, no, t, true, y, yes.
    --resolution-policy                  : The resolution policy on the virtual network link. Only
                                           applicable for virtual network links to privatelink
                                           zones, and for A,AAAA,CNAME queries. When set to
                                           'NxDomainRedirect', Azure DNS resolver falls back to
                                           public resolution if private dns query resolution results
                                           in non-existent domain response.  Allowed values:
                                           Default, NxDomainRedirect.

$ az network private-endpoint dns-zone-group create --help
    --private-dns-zone  [Required] : Name or ID of the private dns zone.
    --zone-name         [Required] : Name of the private dns zone.

$ az network vnet subnet update --help
    --ple-network-policies --private-endpoint-network-policies     : Manage network policy for
                                                                     private endpoint.  Allowed
                                                                     values: Disabled, Enabled,
                                                                     NetworkSecurityGroupEnabled,
                                                                     RouteTableEnabled.

$ az postgres flexible-server create --help
    --public-access                                               : Determines the public access.
                                                                    Enter single or range of IP
                                                                    addresses to be included in the
                                                                    allowed list of IPs. IP address
                                                                    ranges must be dash-separated
                                                                    and not contain any spaces.
                                                                    Specifying 0.0.0.0 allows public
                                                                    access from any resources
                                                                    deployed within Azure to access
                                                                    your server. Setting it to
                                                                    "None" sets the server in public
                                                                    access mode but does not create
                                                                    a firewall rule. Acceptable
                                                                    values are 'Disabled',
                                                                    'Enabled', 'All',
                                                                    'None','{startIP}' and
                                                                    '{startIP}-{destinationIP}'
                                                                    where startIP and destinationIP
                                                                    ranges from 0.0.0.0 to
                                                                    255.255.255.255.
    --tier                                                        : Compute tier of the server.
                                                                    Accepted values: Burstable,
                                                                    GeneralPurpose, MemoryOptimized.
                                                                    Default: GeneralPurpose.
    --sku-name                                                    : The name of the compute SKU.
                                                                    Follows the convention
                                                                    Standard_{VM name}. Examples:
                                                                    Standard_B1ms.
    --storage-size                                                : The storage capacity of the
                                                                    server. Minimum is 32 GiB and
                                                                    max is 16 TiB.  Default: 128.

$ az postgres flexible-server update --help
    --public-access                                               : Enable or disable the public
                                                                    access on a server.  Allowed
                                                                    values: Disabled, Enabled.
</div>
<p>Five takeaways: (1) <code>--group-id</code> is the sub-part you connect to; the help points to <code>az network private-link-resource list</code> for the valid list. (2) <code>--manual-request</code> is for when you lack permissions on the target resource — the connection will sit in Pending until the resource owner approves. (3) <code>--registration-enabled</code> is <em>required</em> when creating a link; for privatelink zones we set <code>false</code> (auto-registering VM names is a job for private zones meant for VMs, not for zones meant for private endpoints). (4) <code>--resolution-policy NxDomainRedirect</code> is a policy that falls back to public resolution when the private zone answers "does not exist" — we will see why you need it in the DNS section. As for <code>--zone-name</code> of <code>dns-zone-group create</code>, it is a configuration name inside the group; Microsoft's own example uses a short name like <code>webapp</code>, and we use <code>postgres</code>. (5) The help of <code>az postgres flexible-server create</code> (printed at the end of the output) shows the parameters the lab uses are real: <code>--tier Burstable</code> is in the list <code>Burstable, GeneralPurpose, MemoryOptimized</code>; <code>Standard_B1ms</code> is the example for <code>--sku-name</code>; <code>--storage-size 32</code> is the minimum (32 GiB). For <code>--public-access</code> the help says: <code>None</code> = the server is in <em>public-access mode but no firewall rule is created</em>; the value list also contains <code>Disabled</code>, which the <code>create</code> help does not explain further, while the help of <code>update --public-access</code> reads "enable or disable the public access". The two values differ: <code>None</code> is public mode with an <em>empty</em> allowed-IP list (the public door exists but nobody passes), <code>Disabled</code> is the switch turned fully off. The lab creates with <code>None</code>, then once the private endpoint exists flips to <code>Disabled</code> with <code>update</code> and reads it back with <code>show --query network</code>; not run for real, so the lesson does not claim how the two values differ on the network side.</p>

<h3>Private DNS: why one name gives two addresses</h3>
<p>The page "Private endpoint DNS configuration" (updated 11 Aug 2026, read 09 Dec 2026) describes the mechanism below, which we already drew in the six-step diagram:</p>
<ul>
<li>Azure creates a <strong>CNAME</strong> (alias) record on public DNS that redirects the service name to a name with <code>privatelink</code> in the middle. That is why the app's connection string does <em>not change</em>.</li>
<li>You use a <strong>private DNS zone</strong> carrying exactly that <code>privatelink.…</code> name to "override" the answer inside the VNet: the zone holds an A record pointing at the private endpoint's IP.</li>
<li>The private zone answers only for VNets that are <strong>linked</strong> (virtual network link). Per the Azure Private DNS overview: a VNet that wants to resolve a private zone's records must be linked to it; a linked VNet sees all records in the zone. Resolution across VNets does <em>not</em> depend on whether they are peered.</li>
<li>A private zone is a <em>global</em> resource and can be linked to many VNets in many regions.</li>
<li>The three ways the page lists: the <strong>hosts</strong> file (only for testing), a <strong>private DNS zone</strong> (the standard way), and <strong>Azure DNS Private Resolver</strong> (optional, for forwarding queries between Azure and on-premises — lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4</a> covers it).</li>
<li><strong>DNS resolution and access control are independent.</strong> The public CNAME chain is deliberately resolvable by anyone on the Internet; a successful public lookup only confirms that the name exists — it does not tell you whether a private endpoint exists, does not reveal the private IP, and grants no access. The documentation puts it this way: resource existence is enumerable; resource access is not.</li>
</ul>
<p>The private DNS zone must follow the naming convention for the private endpoint's DNS configuration to be generated automatically. Some names for public Azure (the public cloud), from that page's table:</p>
<table>
<thead><tr><th>Service (group-id)</th><th>Private DNS zone name</th></tr></thead>
<tbody>
<tr><td>PostgreSQL flexible server (<code>postgresqlServer</code>)</td><td><code>privatelink.postgres.database.azure.com</code></td></tr>
<tr><td>Storage — Blob (<code>blob</code>)</td><td><code>privatelink.blob.core.windows.net</code></td></tr>
<tr><td>Storage — File (<code>file</code>)</td><td><code>privatelink.file.core.windows.net</code></td></tr>
<tr><td>Key Vault (<code>vault</code>)</td><td><code>privatelink.vaultcore.azure.net</code></td></tr>
</tbody></table>
<p>Sovereign clouds (government, China) use other suffixes; the full table is on the official page. Two warnings on that page are worth copying: <strong>do not override</strong> a zone that is actively used to resolve public endpoints; and <strong>do not put records for two different services in one zone</strong> — a zone linked to one service's private endpoint, if also associated with a private endpoint of a different service type, loses the first A record and causes resolution problems. One zone per service type.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the private zone is linked, but the other resource has its private endpoint in another network. Then what?</strong> The DNS page has a warning few people read: when a VNet is linked to a zone such as <code>privatelink.blob.core.windows.net</code> and the zone has no record for a resource that <em>already has a private endpoint somewhere else</em> (for example another team's storage account: their first private endpoint makes public DNS redirect the name to <code>privatelink</code>, while the A record lives in their zone), the private zone answers <strong>NXDOMAIN</strong> (name does not exist) — the app reports "host not found" even though that account is alive. The page names two fixes: enable "fallback to Internet" on the link — in the CLI that is <code>--resolution-policy NxDomainRedirect</code>, which makes Azure DNS fall back to public resolution when the private zone answers NXDOMAIN — or add an A record with the public IP by hand, which the page discourages because the IP can change and the record will not follow. A resource with no private endpoint at all is not affected: its name never goes through <code>privatelink</code>, so it still resolves to the public IP as usual.</p></div>

<h3>Run it step by step 2 — simulate private DNS with a short program</h3>
<p>The authoring machine has no Azure account, so this part is a <strong>Node simulation</strong>, not real Azure. The program below rebuilds four rules from the DNS page: a public CNAME to the privatelink name; the private zone answers only for linked VNets; a private zone with no record answers NXDOMAIN unless the link has <code>NxDomainRedirect</code>; and the hosts file beats everything. It <em>ignores</em>: TTL and caching, custom DNS, Private Resolver, NSG/UDR, region limits. The addresses 203.0.113.x and 198.51.100.x/192.0.2.x are ranges reserved for examples (RFC 5737), not real IPs. You can save the whole file as <code>02-mo-phong.mjs</code> and run it with Node 22+ on Mac, Windows or Linux.</p>
<pre><code class="language-javascript">// MÔ PHỎNG: DNS riêng và đường đi tới CSDL. Chạy: node 02-mo-phong.mjs dns   |   node 02-mo-phong.mjs duong
const PG = 'labflow-pg.postgres.database.azure.com';
const PG_PL = 'labflow-pg.privatelink.postgres.database.azure.com';
const BLOB = 'labflowanh.blob.core.windows.net';
const BLOB_PL = 'labflowanh.privatelink.blob.core.windows.net';
// DNS công khai (203.0.113.x và 198.51.100.x là dải địa chỉ dành cho ví dụ, RFC 5737)
const congKhai = {
  [PG]: { cname: PG_PL }, [PG_PL]: { a: '203.0.113.25' },
  [BLOB]: { cname: BLOB_PL }, [BLOB_PL]: { a: '203.0.113.80' },
};
// Hai vùng DNS riêng; chỉ vnet-labflow được liên kết. Blob này là của đội khác: private endpoint nằm ở mạng của họ
// (nên DNS công khai có CNAME sang privatelink), còn vùng của ta KHÔNG có bản ghi.
const vung = (them = [], chinhSach = 'Default') =&gt; [
  { ten: 'privatelink.postgres.database.azure.com', banGhi: { [PG_PL]: '10.20.4.4' }, lienKet: ['vnet-labflow', ...them], chinhSach },
  { ten: 'privatelink.blob.core.windows.net', banGhi: {}, lienKet: ['vnet-labflow', ...them], chinhSach },
];
function giaiMa(c, ten, zones) {
  if (c.hosts?.[ten]) return { ip: c.hosts[ten], log: [&#96;tệp hosts của máy: &#36;{ten} -&gt; &#36;{c.hosts[ten]}&#96;] };
  const log = []; let cur = ten;
  for (let i = 0; i &lt; 6; i++) {
    const b = congKhai[cur];
    if (b.a) { log.push(&#96;DNS công khai: &#36;{cur} A &#36;{b.a}&#96;); return { ip: b.a, log }; }
    log.push(&#96;DNS công khai: &#36;{cur} CNAME &#36;{b.cname}&#96;); cur = b.cname;
    const z = c.vnet &amp;&amp; zones.find((x) =&gt; cur.endsWith('.' + x.ten) &amp;&amp; x.lienKet.includes(c.vnet));
    if (!z) continue;
    const r = z.banGhi[cur];
    if (r) { log.push(&#96;vùng riêng &#36;{z.ten} (liên kết với &#36;{c.vnet}): &#36;{cur} A &#36;{r}&#96;); return { ip: r, log }; }
    log.push(&#96;vùng riêng &#36;{z.ten} (liên kết với &#36;{c.vnet}): không có bản ghi &#36;{cur}&#96;);
    if (z.chinhSach !== 'NxDomainRedirect') return { ip: null, log: [...log, 'trả lời NXDOMAIN (tên không tồn tại)'] };
    log.push('chính sách NxDomainRedirect: hỏi lại DNS công khai');
  }
}
const khach = {
  app: { mota: 'vm-app trong vnet-labflow', vnet: 'vnet-labflow', subnet: 'snet-app', nguon: '192.0.2.22' },
  spoke: { mota: 'vm-spoke trong vnet-spoke (peering với vnet-labflow)', vnet: 'vnet-spoke', subnet: 'snet-x', nguon: '192.0.2.33' },
  laptop: { mota: 'laptop ở nhà (không VPN)', vnet: null, nguon: '198.51.100.7' },
};
const peering = { 'vnet-labflow': ['vnet-spoke'], 'vnet-spoke': ['vnet-labflow'] };
const pe = { ip: '10.20.4.4', vnet: 'vnet-labflow' };
// Cổng vào CSDL: tường lửa dịch vụ trống (--public-access None) + private endpoint
function ketNoi(c, ip, trangThai) {
  if (!ip) return 'DNS không trả địa chỉ ⇒ ứng dụng báo "không tìm thấy máy chủ", chưa chạm mạng';
  if (ip.startsWith('10.')) {
    if (ip !== pe.ip) return 'địa chỉ riêng không thuộc private endpoint nào ⇒ không ai trả lời';
    if (!(c.vnet === pe.vnet || (c.vnet &amp;&amp; peering[pe.vnet].includes(c.vnet)))) return &#96;không có đường tới &#36;{ip} ⇒ hết thời gian chờ&#96;;
    if (trangThai !== 'Approved') return &#96;private endpoint ở trạng thái &#36;{trangThai} ⇒ không chuyển được lưu lượng&#96;;
    return 'ĐẾN ĐƯỢC CSDL qua private endpoint';
  }
  return &#96;tường lửa dịch vụ từ chối: IP nguồn &#36;{c.nguon} không có trong danh sách cho phép (danh sách rỗng)&#96;;
}
function in1(c, ten, zones, trangThai = 'Approved', nhan = '') {
  const r = giaiMa(c, ten, zones);
  console.log(&#96;▶ &#36;{c.mota} hỏi &#36;{ten}&#36;{nhan ? &#96; [&#36;{nhan}]&#96; : ""}&#96;);
  for (const l of r.log) console.log(&#96;    &#36;{l}&#96;);
  if (trangThai !== 'Approved') console.log('    (đơn giản hoá: giả định bản ghi A đã có trong vùng riêng dù kết nối còn ' + trangThai + ' — tài liệu không nói rõ chuyện này)');
  console.log(&#96;    =&gt; địa chỉ: &#36;{r.ip ?? '(không có)'}&#96; + (process.argv[2] === 'duong' ? &#96;&#92;n    =&gt; kết nối: &#36;{ketNoi(c, r.ip, trangThai)}&#96; : ''));
}
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/private-link/private-endpoint-dns (đọc 09/12/2026)');
if (process.argv[2] === 'dns') {
  in1(khach.app, PG, vung());
  in1(khach.spoke, PG, vung());
  in1(khach.laptop, PG, vung());
  in1({ ...khach.laptop, hosts: { [PG]: '10.20.4.4' } }, PG, vung(), 'Approved', 'đã sửa tệp hosts');
  in1(khach.app, BLOB, vung(), 'Approved', 'liên kết: chính sách mặc định');
  in1(khach.app, BLOB, vung([], 'NxDomainRedirect'), 'Approved', 'liên kết: NxDomainRedirect');
} else {
  in1(khach.app, PG, vung());
  in1(khach.app, PG, vung(), 'Pending', 'private endpoint chờ duyệt');
  in1(khach.spoke, PG, vung());
  in1(khach.spoke, PG, vung(['vnet-spoke']), 'Approved', 'đã liên kết thêm vnet-spoke');
  in1(khach.laptop, PG, vung(), 'Approved', 'thử từ NGOÀI mạng, hosts còn nguyên');
  in1({ ...khach.laptop, hosts: { [PG]: '10.20.4.4' } }, PG, vung(), 'Approved', 'đã sửa tệp hosts');
  // Service endpoint (Storage): bật trên subnet + luật VNet phía dịch vụ; nguồn đổi sang địa chỉ riêng
  console.log('&#92;n--- Service endpoint: tài khoản Storage có luật VNet cho vnet-labflow/snet-app ---');
  const luatVnet = ['vnet-labflow/snet-app'], seBat = ['vnet-labflow/snet-app'], ipChoPhep = [];
  const ds = [
    ['vm-app trong snet-app (đã bật service endpoint)', 'vnet-labflow/snet-app', '10.20.2.4', '192.0.2.22'],
    ['vm-web trong snet-web (CHƯA bật service endpoint)', 'vnet-labflow/snet-web', '10.20.1.4', '192.0.2.11'],
    ['laptop ở nhà', null, null, '198.51.100.7'],
  ];
  for (const [mota, sn, riengIp, congIp] of ds) {
    const thay = sn &amp;&amp; seBat.includes(sn) ? riengIp : congIp;
    const ok = (sn &amp;&amp; seBat.includes(sn) &amp;&amp; luatVnet.includes(sn)) || ipChoPhep.includes(congIp);
    console.log(&#96;▶ &#36;{mota}&#92;n    dịch vụ thấy nguồn: &#36;{thay}&#92;n    =&gt; &#36;{ok ? 'ĐƯỢC PHÉP (khớp luật VNet)' : 'BỊ TỪ CHỐI (không khớp luật VNet, IP không trong danh sách)'}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 02-mo-phong.mjs dns</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/private-link/private-endpoint-dns (đọc 09/12/2026)
▶ vm-app trong vnet-labflow hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-labflow): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
▶ vm-spoke trong vnet-spoke (peering với vnet-labflow) hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com [đã sửa tệp hosts]
    tệp hosts của máy: labflow-pg.postgres.database.azure.com -&gt; 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
▶ vm-app trong vnet-labflow hỏi labflowanh.blob.core.windows.net [liên kết: chính sách mặc định]
    DNS công khai: labflowanh.blob.core.windows.net CNAME labflowanh.privatelink.blob.core.windows.net
    vùng riêng privatelink.blob.core.windows.net (liên kết với vnet-labflow): không có bản ghi labflowanh.privatelink.blob.core.windows.net
    trả lời NXDOMAIN (tên không tồn tại)
    =&gt; địa chỉ: (không có)
▶ vm-app trong vnet-labflow hỏi labflowanh.blob.core.windows.net [liên kết: NxDomainRedirect]
    DNS công khai: labflowanh.blob.core.windows.net CNAME labflowanh.privatelink.blob.core.windows.net
    vùng riêng privatelink.blob.core.windows.net (liên kết với vnet-labflow): không có bản ghi labflowanh.privatelink.blob.core.windows.net
    chính sách NxDomainRedirect: hỏi lại DNS công khai
    DNS công khai: labflowanh.privatelink.blob.core.windows.net A 203.0.113.80
    =&gt; địa chỉ: 203.0.113.80</div>
<p>Read each block: (1) <code>vm-app</code> is in a linked VNet ⇒ the CNAME, then the private zone returns <code>10.20.4.4</code>. (2) <code>vm-spoke</code> sits in a peered VNet that is <em>not linked</em> ⇒ the private zone is never asked, and the answer is the public IP. This is exactly the bug in the opening scenario. (3) A laptop at home always gets the public IP, because private DNS does not reach outside the VNet. (4) Editing the <code>hosts</code> file gives a private IP at once, but that is only a test-time patch — in the next run you will see it still has no path. (5) and (6) illustrate the NXDOMAIN warning: the same linked zone, a Storage account whose private endpoint is in another network, so our zone has no record; the default policy answers "does not exist", while <code>NxDomainRedirect</code> falls back to public resolution.</p>

<h3>Run it step by step 3 — the name is right; are the path and the door?</h3>
<p>The same program in <code>duong</code> mode adds the other two layers: the path (same VNet or peering) and the door (status Approved, empty service firewall). The last part simulates a service endpoint: the service recognises the source by subnet (a VNet rule), not by DNS name. Also a simulation; rules follow the private-endpoint-overview and service-endpoints-overview pages.</p>
<pre><code class="language-bash">node 02-mo-phong.mjs duong</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/private-link/private-endpoint-dns (đọc 09/12/2026)
▶ vm-app trong vnet-labflow hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-labflow): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: ĐẾN ĐƯỢC CSDL qua private endpoint
▶ vm-app trong vnet-labflow hỏi labflow-pg.postgres.database.azure.com [private endpoint chờ duyệt]
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-labflow): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    (đơn giản hoá: giả định bản ghi A đã có trong vùng riêng dù kết nối còn Pending — tài liệu không nói rõ chuyện này)
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: private endpoint ở trạng thái Pending ⇒ không chuyển được lưu lượng
▶ vm-spoke trong vnet-spoke (peering với vnet-labflow) hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
    =&gt; kết nối: tường lửa dịch vụ từ chối: IP nguồn 192.0.2.33 không có trong danh sách cho phép (danh sách rỗng)
▶ vm-spoke trong vnet-spoke (peering với vnet-labflow) hỏi labflow-pg.postgres.database.azure.com [đã liên kết thêm vnet-spoke]
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-spoke): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: ĐẾN ĐƯỢC CSDL qua private endpoint
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com [thử từ NGOÀI mạng, hosts còn nguyên]
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
    =&gt; kết nối: tường lửa dịch vụ từ chối: IP nguồn 198.51.100.7 không có trong danh sách cho phép (danh sách rỗng)
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com [đã sửa tệp hosts]
    tệp hosts của máy: labflow-pg.postgres.database.azure.com -&gt; 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: không có đường tới 10.20.4.4 ⇒ hết thời gian chờ

--- Service endpoint: tài khoản Storage có luật VNet cho vnet-labflow/snet-app ---
▶ vm-app trong snet-app (đã bật service endpoint)
    dịch vụ thấy nguồn: 10.20.2.4
    =&gt; ĐƯỢC PHÉP (khớp luật VNet)
▶ vm-web trong snet-web (CHƯA bật service endpoint)
    dịch vụ thấy nguồn: 192.0.2.11
    =&gt; BỊ TỪ CHỐI (không khớp luật VNet, IP không trong danh sách)
▶ laptop ở nhà
    dịch vụ thấy nguồn: 198.51.100.7
    =&gt; BỊ TỪ CHỐI (không khớp luật VNet, IP không trong danh sách)</div>
<p>What to notice: blocks 3 and 4 use the same VM in <code>vnet-spoke</code> with the same peering — only the <em>DNS zone link</em> differs. So: <strong>peering gives the path, the link gives the name</strong>; lacking either one breaks things, and the error appears in two different places (rejected by the service firewall, or a timeout). Block 2 shows that status Pending has the right path but no traffic (<strong>simplification:</strong> the simulation assumes the A record already exists in the private zone even while the connection is Pending — the documentation does not say whether the zone group writes the record at that point, so do not treat the DNS line of this block as an Azure rule; the only takeaway is "state other than Approved ⇒ no traffic"). Block 5 is the lab's test: a laptop outside, the name gives the public IP, and the empty firewall rejects it — the picture of "door closed". Block 6: editing hosts creates no network path. The three service-endpoint blocks: only a subnet that has the endpoint enabled <em>and</em> a VNet rule gets in; subnet <code>snet-web</code>, without the endpoint, shows the service only its public IP and is rejected.</p>

<h3>Run it step by step 4 — build it for real on your account (command sequence)</h3>
<p>Now do it for real. You need: a free Azure account already signed in with <code>az login</code>, and a budget + alert in place (lessons <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>). <strong>This lab creates a PostgreSQL server and a virtual machine — they cost money</strong> (see the official pricing pages; the lesson copies no figures). Finish within one sitting and run the cleanup right away. Everything sits in its own resource group so one command deletes it. The script never writes the password to a file (it asks you at run time); note that the password passes through <code>az</code> command-line parameters, so use a throwaway password for the lab. If Azure says a resource provider is not registered, run <code>az provider register --namespace Microsoft.Network</code> (or <code>Microsoft.DBforPostgreSQL</code>) and try again. If VM size <code>Standard_B1s</code> is not available in your region, pick another small size the portal suggests.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Resource group + VNet</div><div class="lz-nsub">rg-labflow-pe-… holds everything; VNet 10.20.0.0/16 with snet-app and snet-pe (10.20.4.0/24).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL with no firewall rules</div><div class="lz-nsub">--public-access None: per the help, the server is in public-access mode but no firewall rule is created.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Test VM inside snet-app</div><div class="lz-nsub">No public IP, no SSH; run commands with az vm run-command.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Private endpoint — no private DNS yet</div><div class="lz-nsub">The server name still resolves to the public IP: proof that the "name" layer is missing.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Private DNS zone + VNet link + zone group</div><div class="lz-nsub">The server name now resolves to 10.20.4.x; test port 5432 from inside the VNet.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Close the public switch, test from OUTSIDE</div><div class="lz-nsub">update --public-access Disabled, show --query network, then psql/nc from your machine: must be refused.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Clean up with one command</div><div class="lz-nsub">az group delete on the resource group — everything gone, billing stops.</div></div></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.2 — CSDL PostgreSQL không có đường công khai, chỉ vào qua private endpoint. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
# CÓ tính tiền (PostgreSQL flexible server + máy ảo). Làm trong một buổi rồi chạy ./lab-don.sh ngay.
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, chữ thường/số, ví dụ cuong01&gt;}"
rg="rg-labflow-pe-$suffix"
loc=southeastasia
vnet="vnet-labflow-$suffix"
pg="labflow-pg-$suffix"            # tên máy chủ PostgreSQL phải duy nhất toàn cầu
zone=privatelink.postgres.database.azure.com
tags=(owner=cuong env=lab cost=labflow-lab)

read -r -s -p "Mật khẩu quản trị PostgreSQL mới (không được lưu vào tệp): " pgpass; echo

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"
az network vnet create --resource-group "$rg" --name "$vnet" --location "$loc" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-app --subnet-prefixes 10.20.2.0/24
# run-command (bước 3, 5) cần máy đi ra được cổng 443 mới trả kết quả về; bản az mới có thể tạo subnet
# "private" (không có đường ra) theo mặc định, nên bật rõ đường ra ngầm. CHỈ dùng cho lab.
az network vnet subnet update --resource-group "$rg" --vnet-name "$vnet" --name snet-app &#92;
  --default-outbound true --output none
az network vnet subnet create --resource-group "$rg" --vnet-name "$vnet" &#92;
  --name snet-pe --address-prefixes 10.20.4.0/24

# 1) CSDL ở chế độ public access nhưng KHÔNG có quy tắc tường lửa nào (--public-access None, theo help của az)
az postgres flexible-server create --resource-group "$rg" --name "$pg" --location "$loc" &#92;
  --admin-user labadmin --admin-password "$pgpass" --public-access None &#92;
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 --yes
pg_id=$(az postgres flexible-server show --resource-group "$rg" --name "$pg" --query id --output tsv)

# 2) Máy ảo kiểm thử trong snet-app: không IP công khai, không SSH — sẽ chạy lệnh bằng run-command
az vm create --resource-group "$rg" --name vm-test --image Ubuntu2204 --size Standard_B1s &#92;
  --vnet-name "$vnet" --subnet snet-app --public-ip-address "" --nsg-rule NONE --generate-ssh-keys

# 3) Private endpoint (CHƯA có DNS riêng) rồi xem tên phân giải ra gì
az network private-endpoint create --resource-group "$rg" --name pe-labflow-pg &#92;
  --vnet-name "$vnet" --subnet snet-pe --private-connection-resource-id "$pg_id" &#92;
  --group-id postgresqlServer --connection-name pg-conn
az vm run-command invoke --resource-group "$rg" --name vm-test --command-id RunShellScript &#92;
  --scripts "getent hosts $pg.postgres.database.azure.com" --query "value[0].message" --output tsv

# 4) Vùng DNS riêng + liên kết VNet + zone group (tự ghi bản ghi A cho private endpoint)
az network private-dns zone create --resource-group "$rg" --name "$zone"
az network private-dns link vnet create --resource-group "$rg" --zone-name "$zone" &#92;
  --name link-vnet-labflow --virtual-network "$vnet" --registration-enabled false
az network private-endpoint dns-zone-group create --resource-group "$rg" &#92;
  --endpoint-name pe-labflow-pg --name default --private-dns-zone "$zone" --zone-name postgres

# 5) Kiểm lại: cùng tên, lần này phải ra địa chỉ 10.20.4.x; rồi thử mở cổng 5432
az vm run-command invoke --resource-group "$rg" --name vm-test --command-id RunShellScript &#92;
  --scripts "getent hosts $pg.postgres.database.azure.com" --query "value[0].message" --output tsv
az vm run-command invoke --resource-group "$rg" --name vm-test --command-id RunShellScript &#92;
  --scripts "timeout 5 bash -c '&lt;/dev/tcp/$pg.postgres.database.azure.com/5432' &amp;&amp; echo cong-5432-mo || echo cong-5432-dong" &#92;
  --query "value[0].message" --output tsv

# 6) CỬA: đóng hẳn công tắc truy cập công khai, xem trạng thái, rồi thử từ NGOÀI VNet (máy của bạn)
az postgres flexible-server update --resource-group "$rg" --name "$pg" --public-access Disabled
az postgres flexible-server show --resource-group "$rg" --name "$pg" --query network --output json
echo "--- thử từ máy này (ngoài VNet): phải BỊ TỪ CHỐI hoặc hết thời gian chờ ---"
if command -v psql &gt;/dev/null 2&gt;&amp;1; then
  if PGPASSWORD="$pgpass" PGCONNECT_TIMEOUT=10 psql &#92;
    "host=$pg.postgres.database.azure.com port=5432 user=labadmin dbname=postgres sslmode=require" &#92;
    -c "select 1" &gt;/dev/null; then
    echo "CANH-BAO: tu ngoai VNet van noi duoc -&gt; duong cong khai chua dong"
  else
    echo "cong-khai-bi-tu-choi (dung y)"
  fi
fi
nc -vz -w 5 "$pg.postgres.database.azure.com" 5432 || echo "nc: khong nhan duoc ket noi (dung y)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after <code>az network private-endpoint create</code>, the connection state is Approved (auto-approved because you own the server). The first <code>getent hosts</code> (step 3, <em>before</em> the private DNS zone exists) prints an address that is <strong>not in 10.x</strong> — the service's public IP. The second (step 5, after the zone group) prints an address in <code>10.20.4.x</code> — usually 10.20.4.4, because Azure keeps the first four addresses of a subnet — followed by the name <code>…privatelink.postgres.database.azure.com</code>. The port test prints <code>cong-5432-mo</code> (Vietnamese for "port 5432 open" — it is the text the script itself echoes). Step 6 (the <strong>door</strong>): <code>update --public-access Disabled</code> finishes; <code>show --query network</code> prints a JSON block whose <code>publicNetworkAccess</code>-style field reads <code>Disabled</code> (field name per the API, not checked on the authoring machine); then the test <em>from your machine</em>: <code>psql</code> cannot print the <code>select 1</code> result (a refusal or a timeout) and the script echoes <code>cong-khai-bi-tu-choi (dung y)</code> (Vietnamese for "public path refused (as intended)"). <code>nc</code> only tests the TCP handshake: if <code>nc</code> connects while <code>psql</code> is still refused, that is still correct — the service may refuse at the protocol layer; the main evidence is <code>psql</code> (install <code>psql</code>, package <code>postgresql-client</code>; without it <code>nc</code> is only secondary evidence). <strong>Done when:</strong> the two resolutions differ exactly as above; port 5432 is open <em>from inside the VNet</em>; <code>show --query network</code> shows public access turned off; <strong>and</strong> <code>psql</code> from your machine (outside the VNet) is refused or times out — without this test you have not shown that the "door is closed", even though the name and path are right. Why <code>az vm run-command</code>: the VM has no public IP and no SSH open, so we run commands through the platform; the result is in the <code>message</code> field of the JSON (the script filters it with <code>--query</code>).</p></div>
<p>The script passed <code>shellcheck</code> on the authoring machine (it checks bash syntax, not the <code>az</code> commands):</p>
<div class="out">$ shellcheck lab.sh
(không có cảnh báo)
mã thoát: 0
$ shellcheck lab-don.sh
(không có cảnh báo)
mã thoát: 0</div>
<p>Clean up as soon as you finish — deleting the whole resource group removes everything (database, VM, private endpoint, private DNS zone, link):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 3.2: xoá cả resource group là mất hết (CSDL, máy ảo, private endpoint, vùng DNS riêng).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố đã dùng ở lab.sh&gt;}"
az group delete --name "rg-labflow-pe-$suffix" --yes --no-wait
echo "Đã gửi lệnh xoá. Kiểm sau vài phút: az group exists --name rg-labflow-pe-$suffix  (cần thấy false)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the delete command returns at once (<code>--no-wait</code>); a few minutes later <code>az group exists --name rg-labflow-pe-&lt;suffix&gt;</code> prints <code>false</code>. <strong>Done when:</strong> it prints <code>false</code>; also check Cost Management the next day to confirm nothing billable is left.</p></div>

<h3>The same thing with Terraform (a preview of lesson 10.2)</h3>
<p>The same three pieces — a private DNS zone, a VNet link, a private endpoint with a zone group — written in Terraform with the <code>azurerm</code> provider. At work you will almost always meet this form (or Bicep) rather than typing <code>az</code> line by line. The authoring machine ran <code>terraform fmt -check</code> on the file (Terraform 1.5.7 — an old version; check the release page for the current one); it did <strong>not</strong> run <code>init/validate/plan</code> because it cannot download the provider and has no account — so this is a formatting/syntax check, not proof that every attribute is correct. Block and attribute names follow the azurerm provider documentation; verify them on the registry page when you use them.</p>
<pre><code class="language-text"># Cùng ba mảnh với lab.sh, viết bằng Terraform (provider azurerm; bài 10.2 sẽ học kỹ).
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "pe_subnet_id" { type = string }
variable "vnet_id" { type = string }
variable "postgres_server_id" { type = string }

resource "azurerm_private_dns_zone" "pg" {
  name                = "privatelink.postgres.database.azure.com"
  resource_group_name = var.resource_group_name
}

resource "azurerm_private_dns_zone_virtual_network_link" "pg" {
  name                  = "link-vnet-labflow"
  resource_group_name   = var.resource_group_name
  private_dns_zone_name = azurerm_private_dns_zone.pg.name
  virtual_network_id    = var.vnet_id
  registration_enabled  = false
}

resource "azurerm_private_endpoint" "pg" {
  name                = "pe-labflow-pg"
  location            = var.location
  resource_group_name = var.resource_group_name
  subnet_id           = var.pe_subnet_id

  private_service_connection {
    name                           = "pg-conn"
    private_connection_resource_id = var.postgres_server_id
    subresource_names              = ["postgresqlServer"]
    is_manual_connection           = false
  }

  private_dns_zone_group {
    name                 = "default"
    private_dns_zone_ids = [azurerm_private_dns_zone.pg.id]
  }
}</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7
$ terraform fmt -check -diff -no-color 04-private-endpoint.tf
(không in gì: tệp đã đúng định dạng)
mã thoát: 0</div>
<p>(This snippet does not run against an account — it needs the azurerm provider and an Azure sign-in; the equivalent behaviour was done in the lab above. Chapter 10 teaches Terraform and Bicep with <code>plan/what-if</code>.)</p>

<h3>What if… — and the attacker's angle</h3>
<ul>
<li><strong>What if you delete every private endpoint and the server opens no public path?</strong> Per the PostgreSQL documentation: when no public traffic or service endpoint is configured, after all approved private endpoints are rejected or deleted, <em>nobody</em> can reach the server. That is the intended "closed door" behaviour, but do not delete by mistake during working hours.</li>
<li><strong>What if you write the private IP straight into the connection string?</strong> The IP is only guaranteed not to change during the private endpoint's lifetime; recreate it and it may differ. Connecting by IP also usually loses the ability to check the server name in the TLS certificate. Always use the name.</li>
<li><strong>What if you enable a service endpoint while the app is running?</strong> Per the official page: the source IP changes and open TCP connections are closed; firewall rules based on the public IP stop working. Pick a quiet hour and check the VNet rule first.</li>
<li><strong>What if a third VNet needs the DB a week later?</strong> It needs both things: a path (peering or VPN) <em>and</em> a link to the private DNS zone. Lacking either shows a different error — as in blocks 3 and 4 above.</li>
</ul>
<p><strong>The attacker's angle.</strong> A database with a public name being "knocked on" from the Internet is routine: attackers scan addresses and guess passwords in bulk — so the job is to <em>reduce exposure</em>, not wait to be attacked. This course's verified source set contains no officially sourced incident specific to private endpoints, so I do not tell a named case; the opening scenario is hypothetical. Two real things to remember: (1) the Azure documentation says a public DNS lookup only tells you a resource <em>exists</em> and grants no access — so hiding a name is not defence, closing the door is; (2) locking the network does not replace identity. The Midnight Blizzard incident (MSRC blog, Jan 2024) began with a test account without MFA — nothing to do with network paths — see lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4</a>. Defence in depth: private endpoints for the network, RBAC and managed identity (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a>) for identity. For more on the attacker/defender mindset see the <a href="/courses/web-security">Web Security</a> course.</p>

<h3>cuongthai.com: does one VPS + Compose need a private endpoint?</h3>
<p>cuongthai.com today runs Cloudflare → nginx → Docker Compose on one VPS, with PostgreSQL and Redis running in the same Compose. In that architecture, "keep the database off the Internet" means: the database container sits only on the Compose network and does not publish port 5432 to the host — open your own compose file and check this; the Docker way of building private networks you already learned in the <a href="/courses/docker">Docker</a> and <a href="/courses/deploy-vps">Deploy to a VPS</a> courses. The Compose network plays the role of a private subnet. That is enough for one VPS: there is no infrastructure on which to build a private endpoint, and no need.</p>
<p>A private endpoint solves a <em>different</em> problem: the database is a service run by a provider on their servers, with a ready-made public name, and several applications/teams need to reach it. It is worth using when: (1) you use managed PostgreSQL/Storage/Key Vault instead of running a container yourself; (2) several VNets/teams access it; (3) the customer or a regulation demands "no public path to the data"; (4) the customer's company network connects in via VPN/ExpressRoute. If LabFlow ever moved images/video from R2 to Azure Blob, the equivalent piece for Blob would be a <code>blob</code> private endpoint + the zone <code>privatelink.blob.core.windows.net</code>. Until then, the operating cost (private DNS, a dedicated subnet, build tools that can reach the network) outweighs the benefit.</p>

<h3>How companies do it</h3>
<p>This section has a few new names; <strong>you only need to know what they mean — configuration is taught in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4</a></strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Hub-and-spoke</span><span class="v">One central VNet (the hub) holds shared services such as DNS and a firewall; many application VNets (spokes) peer with it.</span></div>
<div class="kv"><span class="k">DNS Private Resolver</span><span class="v">A managed DNS service placed in a VNet: it receives name questions and sends them to the right place.</span></div>
<div class="kv"><span class="k">Conditional forwarder</span><span class="v">A rule: questions about zone X go to DNS server Y. Example: the office DNS gets a question about <code>privatelink.postgres.database.azure.com</code>, does not answer it, and passes it to the resolver in Azure.</span></div>
<div class="kv"><span class="k">168.63.129.16</span><span class="v">The fixed virtual address of the DNS built into Azure, usable only from inside a VNet; "ask 168.63.129.16" means "ask Azure's DNS", the one that sees the linked private zones.</span></div>
</div>
<ul>
<li><strong>Private DNS zones are hosted centrally.</strong> The PostgreSQL page describes the hub-and-spoke model: the privatelink zones usually live in the hub VNet's subscription; only network and identity administrators edit the records. A DNS Private Resolver in the hub uses 168.63.129.16 as its forwarder; on-premises DNS has a conditional forwarder for each public zone pointing back to the resolver. You, the intern, rarely create a zone yourself — you ask the network team to link your VNet.</li>
<li><strong>Azure Policy blocks misconfiguration.</strong> Companies commonly use policies that forbid public access on databases/Storage/Key Vault or that attach a private DNS zone to private endpoints automatically; there are many built-in policies of this kind — search Azure Policy for <em>public network access</em> and <em>private DNS</em> (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5</a>).</li>
<li><strong>Permissions.</strong> Automatic approval needs the <code>privateEndpointConnectionsApproval/action</code> permission on the target resource; without it the private endpoint sits in Pending until the resource owner acts. Interns are usually given Reader or Contributor on one resource group of the customer, so the first job is to <em>read</em>: list private endpoints, look at connection status and linked DNS zones, change nothing yet (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>).</li>
<li><strong>Everything as IaC, with tags.</strong> Private endpoints, DNS zones and links are created with Bicep/Terraform (chapter 10), every resource carrying owner/environment/cost tags (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>).</li>
<li><strong>The "can't reach the DB" routine.</strong> On a VM inside the VNet: resolve the name (does it give the private IP?), test the port (path), check the private endpoint's connection state (door). Remember name → path → door.</li>
<li><strong>CI/CD must reach it too.</strong> A build agent running outside your VNet cannot reach a private IP; companies use self-hosted agents placed in the private network — details in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-9-3-agent">9.3</a>.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern/fresher). What is a private endpoint?</strong> Model answer: a virtual network card placed in my subnet, carrying a private IP, connecting to exactly one PaaS resource through Private Link — the app uses a private IP and does not cross the Internet. Follow-up: "Is creating it enough to stop the DB being exposed to the Internet?" — No: the documentation says a private endpoint does not necessarily restrict public access; you must close (disable or not open) the service's public path. Common mistake: thinking that creating the private endpoint is the end of the job.</p>
<p><strong>2 (intern/fresher). How is a service endpoint different from a private endpoint?</strong> Model answer: a service endpoint is enabled on a subnet; the service keeps its public IP and name but recognises your VNet through a VNet rule, DNS does not change, and it is not usable from on-premises; a private endpoint gives the service a private IP in your VNet and needs private DNS; Microsoft recommends Private Link. Follow-up: "After enabling a service endpoint, what happens to old firewall rules written against the public IP?" — They stop working because the source IP becomes the private IP, and open connections are closed during the switch. Common mistake: saying a service endpoint "gives the service a private IP".</p>
<p><strong>3 (1–2 years). The app inside the VNet still resolves the DB name to a public IP even though a private endpoint exists. What do you check?</strong> Model answer: whether the app's VNet is linked to the correctly named private DNS zone (e.g. <code>privatelink.postgres.database.azure.com</code>); whether the zone has the A record for the private endpoint (the zone group); whether the VM uses custom DNS that does not forward queries to Azure's DNS; DNS caches. Follow-up: "The VNets are peered — why doesn't it resolve on its own?" — peering gives the path, the link gives the name; they are independent. Common mistake: opening the public firewall as a quick fix.</p>
<p><strong>4 (3+ years). Design DNS for a hub-and-spoke network with many private endpoints and an on-premises network.</strong> (Terms: see the table at the top of "How companies do it".) Model answer: the privatelink zones hosted centrally in the hub, one zone per service type using the conventional names; the VNets use the DNS Private Resolver in the hub, which forwards up to Azure's DNS (168.63.129.16); on-premises has a conditional forwarder for each public zone pointing back to the resolver. Follow-up 1: "Why not put several services in one zone?" — the documentation warns that the first A record gets deleted and resolution breaks. Follow-up 2: "A zone is linked but the resource only has a private endpoint in another network (our zone lacks the record) — what happens?" — NXDOMAIN, fixed with <code>NxDomainRedirect</code> on the link. Common mistake: forgetting the on-premises network, or treating "a public DNS lookup works" as "it leaked".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the simulation code from "Run it step by step 2" as <code>02-mo-phong.mjs</code>, run <code>node 02-mo-phong.mjs dns</code> then <code>node 02-mo-phong.mjs duong</code> (Node 22+). Explain in words why <code>vm-spoke</code> gets <code>203.0.113.25</code> even though it is peered.</li>
<li>In the <code>dns</code> branch add the line <code>in1(khach.spoke, PG, vung(['vnet-spoke']));</code> and run again: which address does <code>vm-spoke</code> get? Did the peering change at all? (Hint: no — only the list of links changed.)</li>
<li>On your own account: run <code>lab.sh</code> (with your budget set), record the two <code>getent hosts</code> results before and after the private DNS zone exists, the port 5432 test result from inside the VNet, the JSON block of <code>show --query network</code>, and the result of <code>psql</code>/<code>nc</code> tried <em>from your machine</em> (must be refused or time out).</li>
<li>From <em>your laptop</em> (outside the VNet) run <code>nslookup labflow-pg-&lt;suffix&gt;.postgres.database.azure.com</code>: do you see a public or a private IP? Why does private DNS not reach the laptop?</li>
<li>Run <code>lab-don.sh</code>; check <code>az group exists</code>.</li>
</ol><p><strong>Done when:</strong> you can answer "what does peering give, what does the link give" in one sentence; the first <code>getent hosts</code> shows an address outside 10.x and the second shows <code>10.20.4.x</code>; <code>nslookup</code> from the laptop shows a public IP; <code>show --query network</code> shows public access turned off and <code>psql</code> from the laptop is refused or times out (this is the proof that the "door is closed"); and <code>az group exists --name rg-labflow-pe-&lt;suffix&gt;</code> prints <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PaaS — Platform as a Service</span><span class="v">A service operated by the provider (databases, Storage…); you use it without managing servers.</span></div>
<div class="kv"><span class="k">Private Link</span><span class="v">The Azure platform that brings a service into your private network; similar to AWS PrivateLink.</span></div>
<div class="kv"><span class="k">Private endpoint</span><span class="v">A virtual network card with a private IP in your subnet, connecting to exactly one resource.</span></div>
<div class="kv"><span class="k">Service endpoint</span><span class="v">Enabled on a subnet: a shortcut to the service that lets it recognise your VNet; the service stays on a public IP.</span></div>
<div class="kv"><span class="k">Private DNS zone</span><span class="v">A DNS zone that answers only for linked VNets; overrides the service name with a private IP.</span></div>
<div class="kv"><span class="k">Virtual network link</span><span class="v">Links a VNet to a private DNS zone so it can resolve the zone's records.</span></div>
<div class="kv"><span class="k">CNAME (alias record)</span><span class="v">A DNS record that redirects one name to another; Azure uses it to redirect to the privatelink name.</span></div>
<div class="kv"><span class="k">NXDOMAIN</span><span class="v">The DNS answer "this name does not exist"; a private zone returns it when a record is missing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A managed database has a public name and address by default; two ways pull it into the private network: service endpoint and private endpoint.</li>
<li>Service endpoint: enabled on a subnet, the service keeps its public IP, DNS is unchanged, unusable from on-premises; Microsoft recommends Private Link.</li>
<li>Private endpoint: a network card with a private IP pointing at exactly one resource; only status Approved carries traffic; after creating it you must still close the public path yourself.</li>
<li>Three layers must all be right: name (private DNS + VNet link), path (VNet/peering/VPN), door (Approved + service firewall).</li>
<li>Peering gives the path, the DNS zone link gives the name; one zone per service type; a linked zone with a missing record answers NXDOMAIN (fixed with NxDomainRedirect).</li>
<li>With one VPS + Compose the Compose network is already the "private subnet"; a private endpoint is worth it with managed services, several teams, or customer requirements.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">What is a private endpoint?</span><span class="lc-sub">Properties, connection states, limitations, the list of supported resources.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Private endpoint DNS configuration</span><span class="lc-sub">The table of private DNS zone names per service and the NXDOMAIN warnings.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-service-endpoints-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🛣</span>
  <span class="lc-body"><span class="lc-title">Virtual network service endpoints</span><span class="lc-sub">The service list, the source-IP switch, the on-premises limit.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-networking-private-link" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL flexible server — Private Link</span><span class="lc-sub">Private endpoints for PostgreSQL, DNS, firewall and hub-and-spoke.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/dns/private-dns-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Azure Private DNS — overview</span><span class="lc-sub">Private zones, VNet links, autoregistration, split-horizon.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/networking" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure networking comparison</span><span class="lc-sub">PrivateLink ↔ Private Link and the other networking services.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform azurerm provider</span><span class="lc-sub">Look up the attributes of azurerm_private_endpoint and the private DNS resources.</span></span>
</a>
<p>Sources read on 09 Dec 2026 (the update date shown on each page): private-endpoint-overview (11 Aug 2026), private-endpoint-dns (11 Aug 2026), service-endpoints-overview (08 Jul 2026), postgresql/flexible-server/concepts-networking (16 Jul 2026) and concepts-networking-private-link (10 Nov 2026), dns/private-dns-overview (16 Dec 2025), aws-professional/networking (04 Nov 2026); az 2.93.0 help run for real on the authoring machine.</p>
<p>Previous: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">3.1 — VNets, subnets, NSGs</a>. Next: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3 — Getting traffic in: public IP, Load Balancer, Application Gateway, Front Door</a>; <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 — Azure DNS, Bastion and hybrid connectivity</a>; the chapter lab is <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5</a>. DNS from the ground up (resolvers, CNAME, TTL) is in the <a href="/courses/networking-for-developers">Networking for Developers</a> course.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Mạng</span>
<h2>Private endpoint và service endpoint: kéo CSDL vào mạng riêng — và nhớ rằng DNS riêng mới là nửa còn lại của việc đó</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 11:01 · 12:11</strong>, video nói: tài khoản Storage khác <em>chưa có</em> private endpoint sẽ báo NXDOMAIN.<br><strong>Đúng là:</strong> ngược lại: NXDOMAIN xảy ra khi tài khoản kia <strong>đã có</strong> private endpoint ở một mạng khác, còn vùng DNS riêng của bạn thiếu bản ghi. Tài khoản chưa có private endpoint nào vẫn ra IP công khai bình thường.</li></ul></div>
<p class="lead">Ở bài 3.1 bạn đã khoá mạng giữa các máy. Nhưng CSDL managed (PostgreSQL, Storage, Key Vault…) là dịch vụ PaaS (Platform as a Service — nền tảng do nhà cung cấp quản lý sẵn), và mặc định chúng có một cái tên và một địa chỉ công khai trên Internet. Bài này dạy hai cách kéo chúng vào mạng riêng của bạn: <strong>service endpoint</strong> (đường tắt có "thẻ VNet") và <strong>private endpoint</strong> (một card mạng của dịch vụ đặt ngay trong subnet của bạn), cùng phần mà người mới hay quên: <strong>DNS riêng</strong>. Học xong bạn đọc được ba lớp "tên – đường – cửa", dựng được PostgreSQL chỉ vào được qua IP riêng, và giải thích được vì sao "tạo private endpoint rồi mà app vẫn ra IP công khai".</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-3-2-private/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-3-2-private/</code> rồi gõ.</p></div>

<h3>Tuần đầu OJT: "con PostgreSQL này có tên công khai — ai trên Internet cũng gõ cửa được" (tình huống giả định)</h3>
<p>Anh lead nhắn: "Em ơi, bản quét bảo mật báo CSDL của dự án khách có địa chỉ công khai, ai cũng thử mật khẩu được. Em tìm cách đưa nó vào mạng riêng, nhưng đừng làm sập app nhé." Bạn mở portal, tạo xong một private endpoint, thấy trạng thái <em>Approved</em> màu xanh, báo "xong". Chiều đó app ở một VNet khác (chưa liên kết vùng DNS riêng) vẫn nối được DB bằng địa chỉ <em>công khai</em>, vì server còn một quy tắc tường lửa mở từ hồi dựng dự án — ví dụ cho cả một dải IP rộng, hoặc giá trị 0.0.0.0 mà portal gọi là "Allow Azure services" (cho mọi dịch vụ chạy trong Azure đi vào). App ở VNet thứ ba (đã liên kết vùng DNS riêng nhưng chưa có đường tới VNet chứa private endpoint) thì báo hết thời gian chờ. Không có lỗi nào trong portal. Nếu quy tắc mở kia không còn, app ở VNet thứ nhất sẽ nhận "bị tường lửa từ chối" thay vì nối được — đúng kết quả bạn sẽ thấy trong lab bên dưới. Bài này giải thích vì sao: tạo private endpoint chỉ là một phần ba việc.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">AWS 3.4 — NAT gateway và VPC endpoint</a>: gateway endpoint (chỉ S3 và DynamoDB) là một dòng trong bảng định tuyến, miễn phí; interface endpoint (AWS PrivateLink) là giao diện mạng mang IP riêng trong subnet của bạn, bật private DNS thì tên máy chủ thông thường phân giải ra IP riêng đó; endpoint policy và điều kiện <code>aws:SourceVpce</code> là ổ khoá phía tài nguyên. Bài này không dạy lại các ý đó — chỉ chỉ ra Azure giống và khác ở đâu.</p></div>

<h3>Bảng đối chiếu AWS ↔ Azure cho kết nối riêng tới dịch vụ</h3>
<p>Dòng PrivateLink và "Private PaaS connectivity" lấy từ trang đối chiếu chính thức của Microsoft (Azure Architecture Center, mục AWS professional → Networking; trang cập nhật 04/11/2026, đọc 09/12/2026). Các dòng còn lại là đối chiếu <em>cơ chế</em> do mình ghép từ bài AWS 3.4 và tài liệu Azure ở phần Nguồn — nên đọc cột "Khác ở đâu" kỹ hơn cột tên.</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Nền tảng kết nối riêng tới dịch vụ</td><td>AWS PrivateLink</td><td>Azure Private Link</td><td>Trang chính thức ghi: Private Link "tương tự" PrivateLink; dùng cho dịch vụ PaaS, dịch vụ của chính bạn hoặc của đối tác.</td></tr>
<tr><td>Giao diện mạng mang IP riêng trong subnet của bạn</td><td>Interface endpoint (một loại VPC endpoint)</td><td>Private endpoint</td><td>Cùng ý. Khác: một private endpoint của Azure trỏ vào <em>đúng một tài nguyên</em> (một server, một storage account) và một mảng con của nó (blob riêng, file riêng); ở AWS bạn thường nối tới dịch vụ rồi giới hạn bằng endpoint policy. AWS cũng có bước chấp nhận: với một endpoint service (của đối tác hoặc của chính bạn), chủ dịch vụ có thể bắt buộc duyệt kết nối (trạng thái chờ duyệt → có sẵn) — nên "có trạng thái" không phải riêng Azure. Khác ở chỗ Azure gắn trạng thái (Approved, Pending, Rejected, Disconnected) vào kết nối của <em>mọi</em> private endpoint, kể cả tới dịch vụ PaaS của Microsoft, và quyền duyệt nằm trên tài nguyên đích.</td></tr>
<tr><td>Đường tắt không cần NAT, đi bằng route</td><td>Gateway endpoint (chỉ S3, DynamoDB)</td><td>Service endpoint (bật trên subnet)</td><td>Cả hai là route đặc hiệu hơn, dịch vụ vẫn ở địa chỉ công khai, không dùng được từ mạng on-premises. Azure có danh sách dịch vụ dài hơn (Storage, SQL Database, Key Vault, Container Registry…).</td></tr>
<tr><td>Tên máy chủ phân giải ra IP riêng</td><td>Bật private DNS trên interface endpoint (AWS lo hộ trong VPC)</td><td>Private DNS zone <code>privatelink.…</code> + virtual network link</td><td>Ở Azure đây là một tài nguyên riêng bạn tạo, đặt tên theo quy ước, rồi <em>liên kết từng VNet</em> cần dùng. Quên liên kết là lỗi số một.</td></tr>
<tr><td>Ổ khoá phía tài nguyên (chỉ nhận từ endpoint này)</td><td>Điều kiện <code>aws:SourceVpce</code> trong policy của tài nguyên</td><td>Tắt/không mở truy cập công khai của dịch vụ; luật VNet (với service endpoint)</td><td>Azure không tự đóng cửa công khai khi bạn tạo private endpoint — bạn phải tự đóng (xem Bẫy bên dưới).</td></tr>
<tr><td>Công tắc tắt đường công khai của từng dịch vụ</td><td>Tuỳ dịch vụ, mỗi dịch vụ một cách (ví dụ cờ "publicly accessible" của RDS)</td><td>Một thuộc tính riêng trên từng tài nguyên, thường tên <code>publicNetworkAccess</code> (PostgreSQL: <code>--public-access Disabled</code>)</td><td>Không có "công tắc chung": Storage, Key Vault, PostgreSQL… mỗi cái phải tự gạt. Tạo private endpoint <em>không</em> gạt hộ.</td></tr>
<tr><td>Giới hạn endpoint được tới những gì</td><td>Endpoint policy gắn vào endpoint</td><td>Không có đối tác 1–1 trên private endpoint</td><td>Azure có <em>Service Endpoint Policy</em> — một đối tượng riêng, chỉ áp cho đường service endpoint, không áp cho private endpoint. Với private endpoint, việc "ai được làm gì" nằm ở phía dịch vụ: tường lửa, RBAC, danh tính.</td></tr>
</tbody></table>

<h3>Liên tưởng: cổng phố, lối đi riêng và danh bạ nội bộ</h3>
<p>VNet là toà nhà công ty bạn. CSDL là phòng hồ sơ của một công ty khác (nhà cung cấp) ở khu thương mại bên cạnh, có cửa mở ra đường phố với địa chỉ công khai — ai đi ngang cũng có thể thử gõ cửa. <strong>Service endpoint</strong> là một lối đi riêng của khu, dẫn thẳng từ toà bạn tới cửa phòng hồ sơ; bảo vệ phòng hồ sơ nhận ra huy hiệu "toà nhà của bạn" và cho vào. Nhưng cửa vẫn là cái cửa ngoài phố, vẫn cùng địa chỉ. <strong>Private endpoint</strong> khác hẳn: công ty kia đặt một quầy giao dịch ngay trong sảnh toà bạn, có số máy lẻ nội bộ (IP riêng); mọi giao dịch đi qua quầy đó, và bạn bảo họ đóng hẳn cửa ngoài phố. <strong>DNS riêng</strong> là cuốn danh bạ nội bộ: ai trong toà gọi "phòng hồ sơ" sẽ được nối vào số lẻ; ai tra danh bạ ngoài phố chỉ thấy cửa phố. Một toà bên cạnh (VNet khác) có hành lang nối sang (peering) nhưng chưa được phát cuốn danh bạ nội bộ (chưa liên kết vùng DNS riêng) thì vẫn quay số ra cửa phố — đúng cảnh trong tình huống đầu bài.</p>

<h3>Ba lớp phải đúng cùng lúc: tên, đường, cửa</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Tên (DNS)</span><span class="lz-v">Tên máy chủ của dịch vụ phải phân giải ra IP riêng của private endpoint, không phải IP công khai. Cần: vùng DNS riêng đúng tên + liên kết với VNet của client.</span></div>
<div class="lz-layer"><span class="lz-k">2. Đường (mạng)</span><span class="lz-v">Gói tin phải đi tới được IP đó: cùng VNet, peering, hoặc VPN/ExpressRoute từ on-premises. Nếu subnet bật network policies thì NSG/route phải cho qua.</span></div>
<div class="lz-layer"><span class="lz-k">3. Cửa (dịch vụ)</span><span class="lz-v">Kết nối private endpoint phải ở trạng thái Approved, và phía dịch vụ không còn mở đường công khai cho người ngoài.</span></div>
</div>
<p>Khi ai đó nhắn "không nối được DB", hãy kiểm theo đúng thứ tự này: <strong>tên → đường → cửa</strong>. Gần như mọi sự cố private endpoint ở tuần đầu đi làm nằm ở lớp 1.</p>

<h3>Đường đi của một yêu cầu qua private endpoint</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">App hỏi tên</span><span class="lz-d">Chuỗi kết nối vẫn là tên cũ, ví dụ labflow-pg.postgres.database.azure.com — không đổi gì trong mã.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">DNS của Azure nhận câu hỏi</span><span class="lz-d">VM dùng DNS mặc định của VNet (địa chỉ ảo 168.63.129.16). Câu hỏi đi tới DNS công khai trước.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CNAME sang tên privatelink</span><span class="lz-d">Azure đã đặt sẵn trên DNS công khai một bản ghi CNAME chuyển hướng sang tên có "privatelink" ở giữa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Vùng DNS riêng trả IP riêng</span><span class="lz-d">Nếu VNet của client được liên kết với vùng privatelink, vùng riêng trả bản ghi A, ví dụ 10.20.4.4.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Mở kết nối tới IP riêng</span><span class="lz-d">TCP 5432 tới card mạng của private endpoint trong subnet snet-pe. Chỉ client mới được khởi tạo kết nối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Private Link chuyển tới server</span><span class="lz-d">Nền tảng chuyển lưu lượng tới đúng một tài nguyên đã gắn với private endpoint, trên mạng backbone của Microsoft.</span></div>
</div>

<h3>Service endpoint: đường tắt có thẻ VNet, nhưng cửa vẫn là cửa công khai</h3>
<p>Theo trang tổng quan chính thức (cập nhật 08/07/2026, đọc 09/12/2026), service endpoint bật ở <strong>mức subnet</strong> cho một dịch vụ Azure. Sau khi bật, Azure thêm route đặc hiệu hơn cho dải địa chỉ của dịch vụ (trong effective routes bạn sẽ thấy <code>nextHopType</code> là <code>VirtualNetworkServiceEndpoint</code>), và phía dịch vụ bạn thêm một <strong>luật VNet</strong> (virtual network rule) để chỉ subnet đó được vào. Những điều quan trọng trang nêu:</p>
<ul>
<li><strong>IP nguồn đổi.</strong> Trước khi bật, dịch vụ thấy VM của bạn đi ra bằng một IP công khai của Azure; sau khi bật, nó thấy <em>địa chỉ riêng</em> của VM. Hệ quả: quy tắc tường lửa cũ ghi theo IP công khai <em>ngừng hoạt động</em>, và các kết nối TCP đang mở tới dịch vụ bị đóng lúc chuyển — đừng bật giữa giờ chạy việc quan trọng.</li>
<li><strong>DNS không đổi.</strong> Tên dịch vụ vẫn phân giải ra IP công khai. Chỉ có đường đi và danh tính nguồn đổi. Vì thế service endpoint không cần vùng DNS riêng — và cũng vì thế dịch vụ đó vẫn có một địa chỉ công khai tồn tại.</li>
<li><strong>Không dùng từ on-premises.</strong> Muốn cho mạng công ty vào, bạn phải thêm IP công khai (thường là IP NAT) của họ vào tường lửa dịch vụ.</li>
<li><strong>Danh sách dịch vụ.</strong> Các dịch vụ GA gồm Storage, SQL Database, Cosmos DB, Key Vault, Service Bus, Event Hubs, App Service, Container Registry… Trang không liệt kê PostgreSQL flexible server, nên với CSDL của LabFlow ta dùng private endpoint.</li>
<li><strong>Microsoft khuyên dùng Private Link.</strong> Ngay đầu trang có ghi chú: Microsoft recommends Private Link and private endpoints cho truy cập riêng tư tới dịch vụ trên nền Azure. Trang cũng nhắc tới "standard service endpoint" (bản xem trước, gắn với network security perimeter) — chỉ cần biết nó tồn tại; trạng thái có thể đổi, kiểm trang chính thức.</li>
</ul>
<table>
<thead><tr><th>Tiêu chí</th><th>Service endpoint</th><th>Private endpoint</th></tr></thead>
<tbody>
<tr><td>Dịch vụ có IP riêng trong VNet của bạn?</td><td>Không — vẫn IP công khai</td><td>Có — card mạng với IP riêng từ subnet của bạn</td></tr>
<tr><td>DNS</td><td>Không đổi</td><td>Phải có vùng DNS riêng + liên kết VNet</td></tr>
<tr><td>Phạm vi</td><td>Cả loại dịch vụ ở mức subnet (luật VNet giới hạn ai vào, nhưng route áp cho dải dịch vụ)</td><td>Đúng một tài nguyên (và một mảng con của nó)</td></tr>
<tr><td>Từ on-premises (VPN/ExpressRoute)</td><td>Không dùng được</td><td>Dùng được qua VPN hoặc ExpressRoute</td></tr>
<tr><td>Dịch vụ còn địa chỉ công khai?</td><td>Có</td><td>Có thể có, nhưng bạn đóng được</td></tr>
<tr><td>Khuyến nghị của Microsoft</td><td>Còn dùng, đơn giản</td><td>Được khuyên dùng cho truy cập riêng tư</td></tr>
</tbody></table>
<p>Về tiền: trang tổng quan ghi service endpoint không tính thêm phí (giá của chính dịch vụ như Storage, SQL Database vẫn áp dụng). Private Link có trang giá riêng; giá đổi theo thời gian nên bài này không chép con số — xem trang giá chính thức (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> đã chỉ cách đọc).</p>

<h3>Private endpoint: một card mạng của dịch vụ nằm trong subnet của bạn</h3>
<p>Theo trang tổng quan "What is a private endpoint?" (cập nhật 11/08/2026, đọc 09/12/2026): private endpoint là một <em>network interface</em> (card mạng ảo) dùng một IP riêng từ VNet của bạn, nối riêng tư tới một dịch vụ chạy trên Azure Private Link — có thể là dịch vụ Azure (Storage, Cosmos DB, SQL Database, PostgreSQL, Key Vault…) hoặc dịch vụ của chính bạn. Nó có các thuộc tính sau:</p>
<table>
<thead><tr><th>Thuộc tính</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td>Name</td><td>Tên, duy nhất trong resource group.</td></tr>
<tr><td>Subnet</td><td>Subnet nhận IP riêng cho nó. Trong bài ta dùng subnet riêng <code>snet-pe</code> (10.20.4.0/24, còn trống theo bảng quy hoạch ở bài 3.1).</td></tr>
<tr><td>Private-link resource</td><td>Tài nguyên đích (qua resource ID), ví dụ một PostgreSQL flexible server.</td></tr>
<tr><td>Target subresource (group-id)</td><td>Mảng con cần nối. PostgreSQL flexible server dùng <code>postgresqlServer</code>; Storage có <code>blob</code>, <code>file</code>, <code>queue</code>, <code>table</code>…; Key Vault dùng <code>vault</code>.</td></tr>
<tr><td>Connection approval method</td><td>Tự động nếu bạn có quyền phù hợp trên tài nguyên đích; thủ công nếu không (chủ tài nguyên phải duyệt).</td></tr>
<tr><td>Connection status</td><td>Chỉ trạng thái <strong>Approved</strong> mới chuyển được lưu lượng. Còn Pending (chờ duyệt), Rejected (bị từ chối), Disconnected (chủ tài nguyên đã gỡ — cần xoá dọn).</td></tr>
</tbody></table>
<p>Những điều nên nhớ (cũng từ trang đó):</p>
<ul>
<li><strong>Một chiều.</strong> Chỉ client mới khởi tạo được kết nối tới private endpoint; nhà cung cấp dịch vụ không có route để chủ động gọi vào mạng bạn.</li>
<li><strong>IP ổn định trong vòng đời.</strong> Card mạng tự tạo (chỉ đọc) nhận một IP riêng động và giữ nguyên suốt vòng đời của private endpoint. Tạo lại thì có thể khác — nên luôn dùng <em>tên</em>, đừng ghi IP cứng vào cấu hình.</li>
<li><strong>Cùng region và subscription với VNet.</strong> Private endpoint phải ở cùng region và subscription với VNet; còn tài nguyên đích có thể ở region khác.</li>
<li><strong>Ai tới được.</strong> Client từ cùng VNet, VNet peering (cùng region hoặc toàn cầu), và mạng on-premises qua VPN hay ExpressRoute.</li>
<li><strong>Một private endpoint cho một mảng con.</strong> Với Storage, muốn vào cả blob lẫn file phải có hai private endpoint.</li>
<li><strong>Chống rò dữ liệu.</strong> Vì trỏ vào đúng một tài nguyên, kết nối này không dùng để với sang tài nguyên khác của cùng dịch vụ (ví dụ storage account của người khác).</li>
<li><strong>Storage:</strong> private endpoint chỉ tạo được trên storage account loại General Purpose v2.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo private endpoint xong là DB đã "kín".</strong> Trang tổng quan nói thẳng: private endpoint cho dịch vụ một địa chỉ riêng, nhưng <em>không nhất thiết</em> hạn chế truy cập công khai tới nó; mọi dịch vụ còn cần cấu hình kiểm soát truy cập riêng. Nếu server vẫn cho phép đường công khai (hoặc còn quy tắc tường lửa mở), người ngoài vẫn gõ cửa được. Với PostgreSQL flexible server trong bài này: tạo với <code>--public-access None</code> (theo help: chế độ truy cập công khai nhưng <em>không tạo quy tắc tường lửa nào</em>) — theo tài liệu, nếu không cấu hình dịch vụ nào cho đường công khai thì sau khi có private endpoint, server chỉ vào được qua private endpoint. Việc đóng đường công khai là <strong>một công tắc riêng trên từng dịch vụ</strong> (thường là thuộc tính <code>publicNetworkAccess</code>; với PostgreSQL là <code>az postgres flexible-server update --public-access Disabled</code>): Storage, Key Vault, CSDL… mỗi cái gạt một lần, tạo private endpoint không gạt hộ. Lab gạt công tắc đó rồi kiểm lại bằng cách thử nối từ ngoài VNet.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — NSG của subnet không tác dụng lên private endpoint nếu chưa bật network policies.</strong> Theo tài liệu, mặc định network policies của subnet ở trạng thái tắt; muốn NSG và UDR (bảng route tự định nghĩa) có hiệu lực với private endpoint trong subnet đó phải bật (lệnh <code>az network vnet subnet update --private-endpoint-network-policies</code> nhận các giá trị <code>Disabled</code>, <code>Enabled</code>, <code>NetworkSecurityGroupEnabled</code>, <code>RouteTableEnabled</code> — xem help ở dưới). Nghĩa là NSG <code>nsg-data</code> bạn viết ở bài 3.1 có thể không làm gì với private endpoint nếu bạn chưa bật. Bật xong, nhớ rằng thiết lập này áp cho <em>mọi</em> private endpoint trong subnet.</p></div>

<h3>PostgreSQL flexible server có hai chế độ mạng — đừng nhầm</h3>
<p>Theo trang networking của Azure Database for PostgreSQL flexible server (cập nhật 16/07/2026, đọc 09/12/2026), khi tạo server bạn <strong>phải chọn một</strong> trong hai: (1) <em>private access (VNet integration)</em> — server được đặt thẳng vào một subnet "delegated" (uỷ quyền riêng cho PostgreSQL, subnet nhỏ nhất /28), không có endpoint công khai; (2) <em>public access (allowed IP addresses) và private endpoint</em>. Trang về Private Link của chính dịch vụ này ghi: Private Link là "lựa chọn được khuyến nghị thay cho" VNet integration, và <strong>private endpoint không dùng được trên server đã tạo với VNet integration</strong>. LabFlow chọn chế độ (2) vì Private Link là hướng được khuyến nghị và là chủ đề của bài này; bài <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3</a> sẽ đi sâu CSDL managed. Điểm cần nhớ: chọn chế độ mạng lúc tạo server, đổi sau không phải lúc nào cũng được.</p>

<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Trước khi gõ lệnh lên tài khoản thật, ta để Azure CLI 2.93.0 (máy soạn bài) in tham số thật của các lệnh sẽ dùng. Chương trình chỉ gọi <code>--help</code>, không chạm tài khoản nào.</p>
<div class="out">azure-cli 2.93.0

$ az network private-endpoint create --help
    --group-id --group-ids                                           : The ID of the group obtained
                                                                       from the remote resource that
                                                                       this private endpoint should
                                                                       connect to. You can use "az
                                                                       network private-link-resource
                                                                       list" to obtain the supported
                                                                       group ids. You must provide
                                                                       this except for
                                                                       PrivateLinkService.,  Support
                                                                       shorthand-syntax, json-file
                                                                       and yaml-file. Try "??" to
                                                                       show more.
    --manual-request                                                 : Use manual request to
                                                                       establish the connection.
                                                                       Configure it as 'true' when
                                                                       you don't have access to the
                                                                       subscription of private link
                                                                       service.  Allowed values: 0,
                                                                       1, f, false, n, no, t, true,
                                                                       y, yes.

$ az network private-dns link vnet create --help
    --registration-enabled -e [Required] : Specify if the link is registration enabled.  Allowed
                                           values: 0, 1, f, false, n, no, t, true, y, yes.
    --resolution-policy                  : The resolution policy on the virtual network link. Only
                                           applicable for virtual network links to privatelink
                                           zones, and for A,AAAA,CNAME queries. When set to
                                           'NxDomainRedirect', Azure DNS resolver falls back to
                                           public resolution if private dns query resolution results
                                           in non-existent domain response.  Allowed values:
                                           Default, NxDomainRedirect.

$ az network private-endpoint dns-zone-group create --help
    --private-dns-zone  [Required] : Name or ID of the private dns zone.
    --zone-name         [Required] : Name of the private dns zone.

$ az network vnet subnet update --help
    --ple-network-policies --private-endpoint-network-policies     : Manage network policy for
                                                                     private endpoint.  Allowed
                                                                     values: Disabled, Enabled,
                                                                     NetworkSecurityGroupEnabled,
                                                                     RouteTableEnabled.

$ az postgres flexible-server create --help
    --public-access                                               : Determines the public access.
                                                                    Enter single or range of IP
                                                                    addresses to be included in the
                                                                    allowed list of IPs. IP address
                                                                    ranges must be dash-separated
                                                                    and not contain any spaces.
                                                                    Specifying 0.0.0.0 allows public
                                                                    access from any resources
                                                                    deployed within Azure to access
                                                                    your server. Setting it to
                                                                    "None" sets the server in public
                                                                    access mode but does not create
                                                                    a firewall rule. Acceptable
                                                                    values are 'Disabled',
                                                                    'Enabled', 'All',
                                                                    'None','{startIP}' and
                                                                    '{startIP}-{destinationIP}'
                                                                    where startIP and destinationIP
                                                                    ranges from 0.0.0.0 to
                                                                    255.255.255.255.
    --tier                                                        : Compute tier of the server.
                                                                    Accepted values: Burstable,
                                                                    GeneralPurpose, MemoryOptimized.
                                                                    Default: GeneralPurpose.
    --sku-name                                                    : The name of the compute SKU.
                                                                    Follows the convention
                                                                    Standard_{VM name}. Examples:
                                                                    Standard_B1ms.
    --storage-size                                                : The storage capacity of the
                                                                    server. Minimum is 32 GiB and
                                                                    max is 16 TiB.  Default: 128.

$ az postgres flexible-server update --help
    --public-access                                               : Enable or disable the public
                                                                    access on a server.  Allowed
                                                                    values: Disabled, Enabled.
</div>
<p>Năm điều rút ra: (1) <code>--group-id</code> là mảng con bạn nối; help chỉ cách lấy danh sách hợp lệ bằng <code>az network private-link-resource list</code>. (2) <code>--manual-request</code> dành cho lúc bạn không có quyền trên tài nguyên đích — kết nối sẽ ở trạng thái Pending chờ chủ tài nguyên duyệt. (3) <code>--registration-enabled</code> <em>bắt buộc</em> khi tạo link; với vùng privatelink ta đặt <code>false</code> (tự đăng ký tên VM là việc của vùng DNS riêng cho máy ảo, không phải của vùng dành cho private endpoint). (4) <code>--resolution-policy NxDomainRedirect</code> là chính sách quay lại phân giải công khai khi vùng riêng trả "không tồn tại" — ta sẽ thấy vì sao cần nó ở phần DNS. Còn <code>--zone-name</code> của <code>dns-zone-group create</code> là tên cấu hình bên trong nhóm vùng; ví dụ chính thức của Microsoft dùng một tên ngắn như <code>webapp</code>, ta dùng <code>postgres</code>. (5) Help của <code>az postgres flexible-server create</code> (in ở cuối đầu ra) cho thấy các tham số lab dùng đều có thật: <code>--tier Burstable</code> nằm trong danh sách <code>Burstable, GeneralPurpose, MemoryOptimized</code>; <code>Standard_B1ms</code> là ví dụ của <code>--sku-name</code>; <code>--storage-size 32</code> là mức tối thiểu (32 GiB). Với <code>--public-access</code>, help ghi: <code>None</code> = server ở <em>chế độ truy cập công khai nhưng không tạo quy tắc tường lửa nào</em>; danh sách giá trị còn có <code>Disabled</code>, mà help của <code>create</code> không giải thích thêm, còn help của <code>update --public-access</code> ghi "bật hoặc tắt truy cập công khai". Hai giá trị này khác nhau: <code>None</code> là chế độ công khai với danh sách IP được phép <em>rỗng</em> (cửa công khai còn đó nhưng không ai lọt qua), <code>Disabled</code> là công tắc tắt hẳn. Lab tạo bằng <code>None</code>, sau khi có private endpoint thì gạt sang <code>Disabled</code> bằng <code>update</code> và đọc lại bằng <code>show --query network</code>; chưa chạy thật nên bài không khẳng định hai giá trị cho hành vi khác nhau thế nào ở phía mạng.</p>

<h3>DNS riêng: vì sao cùng một cái tên lại ra hai địa chỉ</h3>
<p>Trang "Private endpoint DNS configuration" (cập nhật 11/08/2026, đọc 09/12/2026) mô tả cơ chế như sau, và ta đã vẽ nó ở sơ đồ sáu bước phía trên:</p>
<ul>
<li>Azure tạo sẵn trên DNS công khai một bản ghi <strong>CNAME</strong> (bí danh) chuyển tên dịch vụ sang một tên có <code>privatelink</code> ở giữa. Vì thế chuỗi kết nối của app <em>không đổi</em>.</li>
<li>Bạn dùng một <strong>private DNS zone</strong> (vùng DNS riêng) mang đúng tên <code>privatelink.…</code> để "ghi đè" câu trả lời bên trong VNet: trong vùng đó có bản ghi A trỏ tới IP của private endpoint.</li>
<li>Vùng riêng chỉ trả lời cho những VNet được <strong>liên kết</strong> (virtual network link). Theo trang tổng quan Azure Private DNS: VNet nào muốn phân giải bản ghi của vùng riêng thì phải được liên kết; VNet đã liên kết thấy mọi bản ghi trong vùng. Phân giải giữa các VNet <em>không</em> phụ thuộc vào việc chúng có peering với nhau hay không.</li>
<li>Vùng riêng là tài nguyên <em>toàn cục</em>, liên kết được với nhiều VNet ở nhiều region.</li>
<li>Ba cách cấu hình mà trang liệt kê: tệp <strong>hosts</strong> (chỉ nên cho thử nghiệm), <strong>private DNS zone</strong> (cách chuẩn), và <strong>Azure DNS Private Resolver</strong> (tuỳ chọn, dùng khi cần chuyển tiếp truy vấn giữa Azure và on-premises — bài <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4</a> sẽ nói).</li>
<li><strong>Phân giải DNS và kiểm soát truy cập là hai việc độc lập.</strong> Chuỗi CNAME công khai cố ý ai trên Internet cũng tra được; một lần tra DNS thành công chỉ xác nhận tên tồn tại, không cho biết có private endpoint hay không, không lộ IP riêng, và không cấp quyền gì. Tài liệu viết: sự tồn tại của tài nguyên thì liệt kê được, còn truy cập thì không.</li>
</ul>
<p>Tên vùng DNS riêng phải theo quy ước thì cấu hình DNS của private endpoint mới tự sinh. Một số tên cho Azure công khai (public cloud), lấy từ bảng của trang đó:</p>
<table>
<thead><tr><th>Dịch vụ (group-id)</th><th>Tên vùng DNS riêng</th></tr></thead>
<tbody>
<tr><td>PostgreSQL flexible server (<code>postgresqlServer</code>)</td><td><code>privatelink.postgres.database.azure.com</code></td></tr>
<tr><td>Storage — Blob (<code>blob</code>)</td><td><code>privatelink.blob.core.windows.net</code></td></tr>
<tr><td>Storage — File (<code>file</code>)</td><td><code>privatelink.file.core.windows.net</code></td></tr>
<tr><td>Key Vault (<code>vault</code>)</td><td><code>privatelink.vaultcore.azure.net</code></td></tr>
</tbody></table>
<p>Các cloud riêng (chính phủ, Trung Quốc) dùng đuôi khác; bảng đầy đủ nằm ở trang chính thức. Hai lời cảnh báo trên trang đáng chép: <strong>không ghi đè</strong> một vùng đang được dùng để phân giải endpoint công khai; và <strong>không gắn bản ghi của hai dịch vụ khác nhau vào cùng một vùng</strong> — vùng đã liên kết với private endpoint của một dịch vụ mà gắn thêm private endpoint của dịch vụ khác loại sẽ làm mất bản ghi A đầu tiên và gây lỗi phân giải. Mỗi loại dịch vụ một vùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vùng riêng đã liên kết, nhưng tài nguyên kia có private endpoint ở mạng khác thì sao?</strong> Trang DNS có một lời cảnh báo ít người đọc: khi VNet đã liên kết với vùng như <code>privatelink.blob.core.windows.net</code> mà vùng không có bản ghi cho một tài nguyên <em>đã có private endpoint ở nơi khác</em> (ví dụ storage account của đội khác: private endpoint đầu tiên của họ làm DNS công khai chuyển tên sang <code>privatelink</code>, còn bản ghi A nằm trong vùng của họ), vùng riêng trả lời <strong>NXDOMAIN</strong> (tên không tồn tại) — app báo không tìm thấy máy chủ dù tài khoản đó vẫn sống. Trang nêu hai cách chữa: bật "fallback to Internet" trên link — trong CLI là <code>--resolution-policy NxDomainRedirect</code>, Azure DNS quay lại phân giải công khai khi vùng riêng trả NXDOMAIN — hoặc thêm tay bản ghi A mang IP công khai, cách này trang không khuyên vì IP đổi mà bản ghi không tự cập nhật. Tài nguyên chưa có private endpoint nào thì không dính bẫy này: tên của nó không đi qua <code>privatelink</code>, nên vẫn phân giải ra IP công khai như thường.</p></div>

<h3>Chạy thử từng bước 2 — mô phỏng DNS riêng bằng một chương trình ngắn</h3>
<p>Máy soạn bài không có tài khoản Azure, nên phần này là <strong>mô phỏng bằng Node</strong>, không phải Azure thật. Chương trình dưới đây dựng lại bốn quy tắc của trang DNS: CNAME công khai sang tên privatelink; vùng riêng chỉ trả lời cho VNet được liên kết; vùng riêng không có bản ghi thì trả NXDOMAIN, trừ khi link có <code>NxDomainRedirect</code>; tệp hosts thắng mọi thứ. Nó <em>bỏ qua</em>: TTL và cache, DNS tuỳ chỉnh, Private Resolver, NSG/UDR, giới hạn region. Địa chỉ 203.0.113.x và 198.51.100.x/192.0.2.x là dải dành cho ví dụ (RFC 5737), không phải IP thật. Bạn có thể lưu cả tệp này thành <code>02-mo-phong.mjs</code> và chạy bằng Node 22+ trên Mac, Windows hay Linux.</p>
<pre><code class="language-javascript">// MÔ PHỎNG: DNS riêng và đường đi tới CSDL. Chạy: node 02-mo-phong.mjs dns   |   node 02-mo-phong.mjs duong
const PG = 'labflow-pg.postgres.database.azure.com';
const PG_PL = 'labflow-pg.privatelink.postgres.database.azure.com';
const BLOB = 'labflowanh.blob.core.windows.net';
const BLOB_PL = 'labflowanh.privatelink.blob.core.windows.net';
// DNS công khai (203.0.113.x và 198.51.100.x là dải địa chỉ dành cho ví dụ, RFC 5737)
const congKhai = {
  [PG]: { cname: PG_PL }, [PG_PL]: { a: '203.0.113.25' },
  [BLOB]: { cname: BLOB_PL }, [BLOB_PL]: { a: '203.0.113.80' },
};
// Hai vùng DNS riêng; chỉ vnet-labflow được liên kết. Blob này là của đội khác: private endpoint nằm ở mạng của họ
// (nên DNS công khai có CNAME sang privatelink), còn vùng của ta KHÔNG có bản ghi.
const vung = (them = [], chinhSach = 'Default') =&gt; [
  { ten: 'privatelink.postgres.database.azure.com', banGhi: { [PG_PL]: '10.20.4.4' }, lienKet: ['vnet-labflow', ...them], chinhSach },
  { ten: 'privatelink.blob.core.windows.net', banGhi: {}, lienKet: ['vnet-labflow', ...them], chinhSach },
];
function giaiMa(c, ten, zones) {
  if (c.hosts?.[ten]) return { ip: c.hosts[ten], log: [&#96;tệp hosts của máy: &#36;{ten} -&gt; &#36;{c.hosts[ten]}&#96;] };
  const log = []; let cur = ten;
  for (let i = 0; i &lt; 6; i++) {
    const b = congKhai[cur];
    if (b.a) { log.push(&#96;DNS công khai: &#36;{cur} A &#36;{b.a}&#96;); return { ip: b.a, log }; }
    log.push(&#96;DNS công khai: &#36;{cur} CNAME &#36;{b.cname}&#96;); cur = b.cname;
    const z = c.vnet &amp;&amp; zones.find((x) =&gt; cur.endsWith('.' + x.ten) &amp;&amp; x.lienKet.includes(c.vnet));
    if (!z) continue;
    const r = z.banGhi[cur];
    if (r) { log.push(&#96;vùng riêng &#36;{z.ten} (liên kết với &#36;{c.vnet}): &#36;{cur} A &#36;{r}&#96;); return { ip: r, log }; }
    log.push(&#96;vùng riêng &#36;{z.ten} (liên kết với &#36;{c.vnet}): không có bản ghi &#36;{cur}&#96;);
    if (z.chinhSach !== 'NxDomainRedirect') return { ip: null, log: [...log, 'trả lời NXDOMAIN (tên không tồn tại)'] };
    log.push('chính sách NxDomainRedirect: hỏi lại DNS công khai');
  }
}
const khach = {
  app: { mota: 'vm-app trong vnet-labflow', vnet: 'vnet-labflow', subnet: 'snet-app', nguon: '192.0.2.22' },
  spoke: { mota: 'vm-spoke trong vnet-spoke (peering với vnet-labflow)', vnet: 'vnet-spoke', subnet: 'snet-x', nguon: '192.0.2.33' },
  laptop: { mota: 'laptop ở nhà (không VPN)', vnet: null, nguon: '198.51.100.7' },
};
const peering = { 'vnet-labflow': ['vnet-spoke'], 'vnet-spoke': ['vnet-labflow'] };
const pe = { ip: '10.20.4.4', vnet: 'vnet-labflow' };
// Cổng vào CSDL: tường lửa dịch vụ trống (--public-access None) + private endpoint
function ketNoi(c, ip, trangThai) {
  if (!ip) return 'DNS không trả địa chỉ ⇒ ứng dụng báo "không tìm thấy máy chủ", chưa chạm mạng';
  if (ip.startsWith('10.')) {
    if (ip !== pe.ip) return 'địa chỉ riêng không thuộc private endpoint nào ⇒ không ai trả lời';
    if (!(c.vnet === pe.vnet || (c.vnet &amp;&amp; peering[pe.vnet].includes(c.vnet)))) return &#96;không có đường tới &#36;{ip} ⇒ hết thời gian chờ&#96;;
    if (trangThai !== 'Approved') return &#96;private endpoint ở trạng thái &#36;{trangThai} ⇒ không chuyển được lưu lượng&#96;;
    return 'ĐẾN ĐƯỢC CSDL qua private endpoint';
  }
  return &#96;tường lửa dịch vụ từ chối: IP nguồn &#36;{c.nguon} không có trong danh sách cho phép (danh sách rỗng)&#96;;
}
function in1(c, ten, zones, trangThai = 'Approved', nhan = '') {
  const r = giaiMa(c, ten, zones);
  console.log(&#96;▶ &#36;{c.mota} hỏi &#36;{ten}&#36;{nhan ? &#96; [&#36;{nhan}]&#96; : ""}&#96;);
  for (const l of r.log) console.log(&#96;    &#36;{l}&#96;);
  if (trangThai !== 'Approved') console.log('    (đơn giản hoá: giả định bản ghi A đã có trong vùng riêng dù kết nối còn ' + trangThai + ' — tài liệu không nói rõ chuyện này)');
  console.log(&#96;    =&gt; địa chỉ: &#36;{r.ip ?? '(không có)'}&#96; + (process.argv[2] === 'duong' ? &#96;&#92;n    =&gt; kết nối: &#36;{ketNoi(c, r.ip, trangThai)}&#96; : ''));
}
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/private-link/private-endpoint-dns (đọc 09/12/2026)');
if (process.argv[2] === 'dns') {
  in1(khach.app, PG, vung());
  in1(khach.spoke, PG, vung());
  in1(khach.laptop, PG, vung());
  in1({ ...khach.laptop, hosts: { [PG]: '10.20.4.4' } }, PG, vung(), 'Approved', 'đã sửa tệp hosts');
  in1(khach.app, BLOB, vung(), 'Approved', 'liên kết: chính sách mặc định');
  in1(khach.app, BLOB, vung([], 'NxDomainRedirect'), 'Approved', 'liên kết: NxDomainRedirect');
} else {
  in1(khach.app, PG, vung());
  in1(khach.app, PG, vung(), 'Pending', 'private endpoint chờ duyệt');
  in1(khach.spoke, PG, vung());
  in1(khach.spoke, PG, vung(['vnet-spoke']), 'Approved', 'đã liên kết thêm vnet-spoke');
  in1(khach.laptop, PG, vung(), 'Approved', 'thử từ NGOÀI mạng, hosts còn nguyên');
  in1({ ...khach.laptop, hosts: { [PG]: '10.20.4.4' } }, PG, vung(), 'Approved', 'đã sửa tệp hosts');
  // Service endpoint (Storage): bật trên subnet + luật VNet phía dịch vụ; nguồn đổi sang địa chỉ riêng
  console.log('&#92;n--- Service endpoint: tài khoản Storage có luật VNet cho vnet-labflow/snet-app ---');
  const luatVnet = ['vnet-labflow/snet-app'], seBat = ['vnet-labflow/snet-app'], ipChoPhep = [];
  const ds = [
    ['vm-app trong snet-app (đã bật service endpoint)', 'vnet-labflow/snet-app', '10.20.2.4', '192.0.2.22'],
    ['vm-web trong snet-web (CHƯA bật service endpoint)', 'vnet-labflow/snet-web', '10.20.1.4', '192.0.2.11'],
    ['laptop ở nhà', null, null, '198.51.100.7'],
  ];
  for (const [mota, sn, riengIp, congIp] of ds) {
    const thay = sn &amp;&amp; seBat.includes(sn) ? riengIp : congIp;
    const ok = (sn &amp;&amp; seBat.includes(sn) &amp;&amp; luatVnet.includes(sn)) || ipChoPhep.includes(congIp);
    console.log(&#96;▶ &#36;{mota}&#92;n    dịch vụ thấy nguồn: &#36;{thay}&#92;n    =&gt; &#36;{ok ? 'ĐƯỢC PHÉP (khớp luật VNet)' : 'BỊ TỪ CHỐI (không khớp luật VNet, IP không trong danh sách)'}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 02-mo-phong.mjs dns</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/private-link/private-endpoint-dns (đọc 09/12/2026)
▶ vm-app trong vnet-labflow hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-labflow): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
▶ vm-spoke trong vnet-spoke (peering với vnet-labflow) hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com [đã sửa tệp hosts]
    tệp hosts của máy: labflow-pg.postgres.database.azure.com -&gt; 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
▶ vm-app trong vnet-labflow hỏi labflowanh.blob.core.windows.net [liên kết: chính sách mặc định]
    DNS công khai: labflowanh.blob.core.windows.net CNAME labflowanh.privatelink.blob.core.windows.net
    vùng riêng privatelink.blob.core.windows.net (liên kết với vnet-labflow): không có bản ghi labflowanh.privatelink.blob.core.windows.net
    trả lời NXDOMAIN (tên không tồn tại)
    =&gt; địa chỉ: (không có)
▶ vm-app trong vnet-labflow hỏi labflowanh.blob.core.windows.net [liên kết: NxDomainRedirect]
    DNS công khai: labflowanh.blob.core.windows.net CNAME labflowanh.privatelink.blob.core.windows.net
    vùng riêng privatelink.blob.core.windows.net (liên kết với vnet-labflow): không có bản ghi labflowanh.privatelink.blob.core.windows.net
    chính sách NxDomainRedirect: hỏi lại DNS công khai
    DNS công khai: labflowanh.privatelink.blob.core.windows.net A 203.0.113.80
    =&gt; địa chỉ: 203.0.113.80</div>
<p>Đọc từng khối: (1) <code>vm-app</code> nằm trong VNet đã liên kết ⇒ CNAME rồi vùng riêng trả <code>10.20.4.4</code>. (2) <code>vm-spoke</code> ở một VNet có peering nhưng <em>chưa liên kết</em> ⇒ vùng riêng không được hỏi, câu trả lời là IP công khai. Đây chính là lỗi trong tình huống đầu bài. (3) Laptop ở nhà luôn ra IP công khai, vì DNS riêng không với tới ngoài VNet. (4) Sửa tệp <code>hosts</code> cho ra IP riêng ngay, nhưng đó chỉ là chữa cháy cho thử nghiệm — ở khối tiếp theo bạn sẽ thấy nó vẫn không có đường tới. (5) và (6) minh hoạ cảnh báo NXDOMAIN: cùng một vùng đã liên kết, tài khoản Storage có private endpoint ở mạng khác nên vùng của ta không có bản ghi; chính sách mặc định trả "không tồn tại", còn <code>NxDomainRedirect</code> cho quay về phân giải công khai.</p>

<h3>Chạy thử từng bước 3 — tên đúng rồi, đường và cửa có đúng không?</h3>
<p>Cùng chương trình, chế độ <code>duong</code> thêm hai lớp còn lại: đường (VNet cùng hoặc peering) và cửa (trạng thái Approved, tường lửa dịch vụ trống). Phần cuối mô phỏng service endpoint: dịch vụ nhận biết nguồn bằng subnet (luật VNet) chứ không bằng tên DNS. Cũng là mô phỏng, quy tắc theo trang private-endpoint-overview và service-endpoints-overview.</p>
<pre><code class="language-bash">node 02-mo-phong.mjs duong</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/private-link/private-endpoint-dns (đọc 09/12/2026)
▶ vm-app trong vnet-labflow hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-labflow): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: ĐẾN ĐƯỢC CSDL qua private endpoint
▶ vm-app trong vnet-labflow hỏi labflow-pg.postgres.database.azure.com [private endpoint chờ duyệt]
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-labflow): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    (đơn giản hoá: giả định bản ghi A đã có trong vùng riêng dù kết nối còn Pending — tài liệu không nói rõ chuyện này)
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: private endpoint ở trạng thái Pending ⇒ không chuyển được lưu lượng
▶ vm-spoke trong vnet-spoke (peering với vnet-labflow) hỏi labflow-pg.postgres.database.azure.com
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
    =&gt; kết nối: tường lửa dịch vụ từ chối: IP nguồn 192.0.2.33 không có trong danh sách cho phép (danh sách rỗng)
▶ vm-spoke trong vnet-spoke (peering với vnet-labflow) hỏi labflow-pg.postgres.database.azure.com [đã liên kết thêm vnet-spoke]
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    vùng riêng privatelink.postgres.database.azure.com (liên kết với vnet-spoke): labflow-pg.privatelink.postgres.database.azure.com A 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: ĐẾN ĐƯỢC CSDL qua private endpoint
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com [thử từ NGOÀI mạng, hosts còn nguyên]
    DNS công khai: labflow-pg.postgres.database.azure.com CNAME labflow-pg.privatelink.postgres.database.azure.com
    DNS công khai: labflow-pg.privatelink.postgres.database.azure.com A 203.0.113.25
    =&gt; địa chỉ: 203.0.113.25
    =&gt; kết nối: tường lửa dịch vụ từ chối: IP nguồn 198.51.100.7 không có trong danh sách cho phép (danh sách rỗng)
▶ laptop ở nhà (không VPN) hỏi labflow-pg.postgres.database.azure.com [đã sửa tệp hosts]
    tệp hosts của máy: labflow-pg.postgres.database.azure.com -&gt; 10.20.4.4
    =&gt; địa chỉ: 10.20.4.4
    =&gt; kết nối: không có đường tới 10.20.4.4 ⇒ hết thời gian chờ

--- Service endpoint: tài khoản Storage có luật VNet cho vnet-labflow/snet-app ---
▶ vm-app trong snet-app (đã bật service endpoint)
    dịch vụ thấy nguồn: 10.20.2.4
    =&gt; ĐƯỢC PHÉP (khớp luật VNet)
▶ vm-web trong snet-web (CHƯA bật service endpoint)
    dịch vụ thấy nguồn: 192.0.2.11
    =&gt; BỊ TỪ CHỐI (không khớp luật VNet, IP không trong danh sách)
▶ laptop ở nhà
    dịch vụ thấy nguồn: 198.51.100.7
    =&gt; BỊ TỪ CHỐI (không khớp luật VNet, IP không trong danh sách)</div>
<p>Điều cần thấy: khối 3 và 4 cho cùng một VM ở <code>vnet-spoke</code> với cùng một peering — chỉ khác <em>liên kết vùng DNS</em>. Vì vậy: <strong>peering cho đường, liên kết cho tên</strong>; thiếu một trong hai là hỏng, và lỗi hiện ra ở hai chỗ khác nhau (bị tường lửa dịch vụ từ chối, hay hết thời gian chờ). Khối 2 cho thấy trạng thái Pending vẫn có đường đúng nhưng không có lưu lượng (<strong>đơn giản hoá:</strong> mô phỏng giả định bản ghi A đã có trong vùng riêng ngay cả khi kết nối còn Pending — tài liệu không nói zone group có ghi bản ghi lúc đó hay không, nên đừng coi dòng DNS của khối này là quy tắc của Azure; cái cần rút ra chỉ là "trạng thái ≠ Approved thì không có lưu lượng"). Khối 5 là phép thử của lab: laptop ở ngoài, tên ra IP công khai, và tường lửa trống từ chối — đây là hình ảnh của "cửa đã đóng". Khối 6: sửa hosts không tạo ra đường mạng. Ba khối service endpoint: chỉ subnet đã bật endpoint <em>và</em> có luật VNet mới được vào; subnet <code>snet-web</code> chưa bật thì dịch vụ chỉ thấy IP công khai của nó nên bị từ chối.</p>

<h3>Chạy thử từng bước 4 — dựng thật trên tài khoản của bạn (chuỗi lệnh)</h3>
<p>Bây giờ làm thật. Cần: tài khoản Azure miễn phí và đã đăng nhập bằng <code>az login</code>, ngân sách + cảnh báo đã đặt (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>). <strong>Lab này tạo máy chủ PostgreSQL và một máy ảo — có tính tiền</strong> (xem trang giá chính thức; bài không chép con số). Làm gọn trong một buổi và chạy lệnh dọn ngay sau đó. Mọi thứ nằm trong một resource group riêng để xoá một lệnh. Script không lưu mật khẩu vào tệp (nó hỏi bạn lúc chạy); lưu ý mật khẩu đi qua tham số dòng lệnh của <code>az</code>, nên chỉ dùng mật khẩu dùng một lần cho lab. Nếu Azure báo chưa đăng ký loại tài nguyên (resource provider), chạy <code>az provider register --namespace Microsoft.Network</code> (hoặc <code>Microsoft.DBforPostgreSQL</code>) rồi thử lại. Nếu cỡ máy ảo <code>Standard_B1s</code> không có ở region của bạn, chọn cỡ nhỏ khác mà portal đề nghị.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm tài nguyên + VNet</div><div class="lz-nsub">rg-labflow-pe-… chứa tất cả; VNet 10.20.0.0/16 có snet-app và snet-pe (10.20.4.0/24).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL, không quy tắc tường lửa</div><div class="lz-nsub">--public-access None: theo help, server ở chế độ truy cập công khai nhưng không tạo quy tắc tường lửa nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Máy ảo kiểm thử trong snet-app</div><div class="lz-nsub">Không IP công khai, không SSH; chạy lệnh bằng az vm run-command.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Private endpoint — chưa có DNS riêng</div><div class="lz-nsub">Tên máy chủ vẫn ra IP công khai: bằng chứng cho lớp "tên" còn thiếu.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Vùng DNS riêng + liên kết VNet + zone group</div><div class="lz-nsub">Tên máy chủ bắt đầu ra 10.20.4.x; kiểm cổng 5432 từ trong VNet.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Đóng công tắc công khai, thử từ NGOÀI</div><div class="lz-nsub">update --public-access Disabled, show --query network, rồi psql/nc từ máy bạn: phải bị từ chối.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Dọn bằng một lệnh</div><div class="lz-nsub">az group delete trên resource group — mất hết, hết tính tiền.</div></div></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.2 — CSDL PostgreSQL không có đường công khai, chỉ vào qua private endpoint. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
# CÓ tính tiền (PostgreSQL flexible server + máy ảo). Làm trong một buổi rồi chạy ./lab-don.sh ngay.
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, chữ thường/số, ví dụ cuong01&gt;}"
rg="rg-labflow-pe-$suffix"
loc=southeastasia
vnet="vnet-labflow-$suffix"
pg="labflow-pg-$suffix"            # tên máy chủ PostgreSQL phải duy nhất toàn cầu
zone=privatelink.postgres.database.azure.com
tags=(owner=cuong env=lab cost=labflow-lab)

read -r -s -p "Mật khẩu quản trị PostgreSQL mới (không được lưu vào tệp): " pgpass; echo

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"
az network vnet create --resource-group "$rg" --name "$vnet" --location "$loc" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-app --subnet-prefixes 10.20.2.0/24
# run-command (bước 3, 5) cần máy đi ra được cổng 443 mới trả kết quả về; bản az mới có thể tạo subnet
# "private" (không có đường ra) theo mặc định, nên bật rõ đường ra ngầm. CHỈ dùng cho lab.
az network vnet subnet update --resource-group "$rg" --vnet-name "$vnet" --name snet-app &#92;
  --default-outbound true --output none
az network vnet subnet create --resource-group "$rg" --vnet-name "$vnet" &#92;
  --name snet-pe --address-prefixes 10.20.4.0/24

# 1) CSDL ở chế độ public access nhưng KHÔNG có quy tắc tường lửa nào (--public-access None, theo help của az)
az postgres flexible-server create --resource-group "$rg" --name "$pg" --location "$loc" &#92;
  --admin-user labadmin --admin-password "$pgpass" --public-access None &#92;
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 --yes
pg_id=$(az postgres flexible-server show --resource-group "$rg" --name "$pg" --query id --output tsv)

# 2) Máy ảo kiểm thử trong snet-app: không IP công khai, không SSH — sẽ chạy lệnh bằng run-command
az vm create --resource-group "$rg" --name vm-test --image Ubuntu2204 --size Standard_B1s &#92;
  --vnet-name "$vnet" --subnet snet-app --public-ip-address "" --nsg-rule NONE --generate-ssh-keys

# 3) Private endpoint (CHƯA có DNS riêng) rồi xem tên phân giải ra gì
az network private-endpoint create --resource-group "$rg" --name pe-labflow-pg &#92;
  --vnet-name "$vnet" --subnet snet-pe --private-connection-resource-id "$pg_id" &#92;
  --group-id postgresqlServer --connection-name pg-conn
az vm run-command invoke --resource-group "$rg" --name vm-test --command-id RunShellScript &#92;
  --scripts "getent hosts $pg.postgres.database.azure.com" --query "value[0].message" --output tsv

# 4) Vùng DNS riêng + liên kết VNet + zone group (tự ghi bản ghi A cho private endpoint)
az network private-dns zone create --resource-group "$rg" --name "$zone"
az network private-dns link vnet create --resource-group "$rg" --zone-name "$zone" &#92;
  --name link-vnet-labflow --virtual-network "$vnet" --registration-enabled false
az network private-endpoint dns-zone-group create --resource-group "$rg" &#92;
  --endpoint-name pe-labflow-pg --name default --private-dns-zone "$zone" --zone-name postgres

# 5) Kiểm lại: cùng tên, lần này phải ra địa chỉ 10.20.4.x; rồi thử mở cổng 5432
az vm run-command invoke --resource-group "$rg" --name vm-test --command-id RunShellScript &#92;
  --scripts "getent hosts $pg.postgres.database.azure.com" --query "value[0].message" --output tsv
az vm run-command invoke --resource-group "$rg" --name vm-test --command-id RunShellScript &#92;
  --scripts "timeout 5 bash -c '&lt;/dev/tcp/$pg.postgres.database.azure.com/5432' &amp;&amp; echo cong-5432-mo || echo cong-5432-dong" &#92;
  --query "value[0].message" --output tsv

# 6) CỬA: đóng hẳn công tắc truy cập công khai, xem trạng thái, rồi thử từ NGOÀI VNet (máy của bạn)
az postgres flexible-server update --resource-group "$rg" --name "$pg" --public-access Disabled
az postgres flexible-server show --resource-group "$rg" --name "$pg" --query network --output json
echo "--- thử từ máy này (ngoài VNet): phải BỊ TỪ CHỐI hoặc hết thời gian chờ ---"
if command -v psql &gt;/dev/null 2&gt;&amp;1; then
  if PGPASSWORD="$pgpass" PGCONNECT_TIMEOUT=10 psql &#92;
    "host=$pg.postgres.database.azure.com port=5432 user=labadmin dbname=postgres sslmode=require" &#92;
    -c "select 1" &gt;/dev/null; then
    echo "CANH-BAO: tu ngoai VNet van noi duoc -&gt; duong cong khai chua dong"
  else
    echo "cong-khai-bi-tu-choi (dung y)"
  fi
fi
nc -vz -w 5 "$pg.postgres.database.azure.com" 5432 || echo "nc: khong nhan duoc ket noi (dung y)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau lệnh <code>az network private-endpoint create</code>, trạng thái kết nối là Approved (nối tự động vì bạn là chủ server). Lần <code>getent hosts</code> thứ nhất (bước 3, <em>trước</em> khi có vùng DNS riêng) in một địa chỉ <strong>không thuộc 10.x</strong> — đó là IP công khai của dịch vụ. Lần thứ hai (bước 5, sau zone group) in một địa chỉ trong <code>10.20.4.x</code> — thường là 10.20.4.4, vì Azure giữ bốn địa chỉ đầu của subnet — kèm tên <code>…privatelink.postgres.database.azure.com</code>. Lệnh thử cổng in <code>cong-5432-mo</code>. Bước 6 (<strong>cửa</strong>): <code>update --public-access Disabled</code> chạy xong; <code>show --query network</code> in một khối JSON mà trường kiểu <code>publicNetworkAccess</code> có giá trị <code>Disabled</code> (tên trường theo API, chưa kiểm ở máy soạn); rồi phép thử <em>từ máy bạn</em>: <code>psql</code> không in được kết quả <code>select 1</code> (lỗi từ chối hoặc hết thời gian chờ) và script in <code>cong-khai-bi-tu-choi (dung y)</code>. Lệnh <code>nc</code> chỉ thử bắt tay TCP: nếu <code>nc</code> báo thông mà <code>psql</code> vẫn bị từ chối thì vẫn đúng — dịch vụ có thể từ chối ở tầng giao thức; bằng chứng chính là <code>psql</code> (cần cài <code>psql</code>, gói <code>postgresql-client</code>; không có thì <code>nc</code> chỉ là bằng chứng phụ). <strong>Đạt khi:</strong> hai lần phân giải khác nhau đúng như trên; cổng 5432 mở <em>từ trong VNet</em>; <code>show --query network</code> cho thấy truy cập công khai đã tắt; <strong>và</strong> <code>psql</code> từ máy bạn (ngoài VNet) bị từ chối hoặc hết thời gian chờ — thiếu phép thử này thì chưa chứng minh được "cửa đã đóng", dù tên và đường đã đúng. Vì sao thử bằng <code>az vm run-command</code>: máy ảo không có IP công khai và không mở SSH, nên ta chạy lệnh qua nền tảng; kết quả nằm trong trường <code>message</code> của JSON (script lọc bằng <code>--query</code>).</p></div>
<p>Script đã qua <code>shellcheck</code> trên máy soạn (kiểm cú pháp bash, không kiểm lệnh <code>az</code>):</p>
<div class="out">$ shellcheck lab.sh
(không có cảnh báo)
mã thoát: 0
$ shellcheck lab-don.sh
(không có cảnh báo)
mã thoát: 0</div>
<p>Dọn lab ngay khi xong — xoá cả resource group là mất hết (CSDL, máy ảo, private endpoint, vùng DNS riêng, link):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 3.2: xoá cả resource group là mất hết (CSDL, máy ảo, private endpoint, vùng DNS riêng).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố đã dùng ở lab.sh&gt;}"
az group delete --name "rg-labflow-pe-$suffix" --yes --no-wait
echo "Đã gửi lệnh xoá. Kiểm sau vài phút: az group exists --name rg-labflow-pe-$suffix  (cần thấy false)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh xoá trả về ngay (<code>--no-wait</code>); vài phút sau <code>az group exists --name rg-labflow-pe-&lt;hậu tố&gt;</code> in <code>false</code>. <strong>Đạt khi:</strong> in <code>false</code>; kiểm thêm ở trang Cost Management hôm sau rằng không còn tài nguyên tính tiền.</p></div>

<h3>Cùng việc đó bằng Terraform (xem trước bài 10.2)</h3>
<p>Cùng ba mảnh — vùng DNS riêng, liên kết VNet, private endpoint kèm zone group — viết bằng Terraform provider <code>azurerm</code>. Ở công ty, bạn gần như sẽ gặp dạng này (hoặc Bicep) chứ không gõ <code>az</code> từng dòng. Máy soạn chạy <code>terraform fmt -check</code> trên tệp (Terraform 1.5.7 — bản cũ; kiểm trang phát hành cho bản hiện hành); <strong>không</strong> chạy <code>init/validate/plan</code> vì không tải được provider và không có tài khoản — nên đây là kiểm cú pháp định dạng, không phải kiểm tính đúng của từng thuộc tính. Tên khối và thuộc tính lấy theo tài liệu provider azurerm; đối chiếu lại ở trang registry khi dùng.</p>
<pre><code class="language-text"># Cùng ba mảnh với lab.sh, viết bằng Terraform (provider azurerm; bài 10.2 sẽ học kỹ).
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "pe_subnet_id" { type = string }
variable "vnet_id" { type = string }
variable "postgres_server_id" { type = string }

resource "azurerm_private_dns_zone" "pg" {
  name                = "privatelink.postgres.database.azure.com"
  resource_group_name = var.resource_group_name
}

resource "azurerm_private_dns_zone_virtual_network_link" "pg" {
  name                  = "link-vnet-labflow"
  resource_group_name   = var.resource_group_name
  private_dns_zone_name = azurerm_private_dns_zone.pg.name
  virtual_network_id    = var.vnet_id
  registration_enabled  = false
}

resource "azurerm_private_endpoint" "pg" {
  name                = "pe-labflow-pg"
  location            = var.location
  resource_group_name = var.resource_group_name
  subnet_id           = var.pe_subnet_id

  private_service_connection {
    name                           = "pg-conn"
    private_connection_resource_id = var.postgres_server_id
    subresource_names              = ["postgresqlServer"]
    is_manual_connection           = false
  }

  private_dns_zone_group {
    name                 = "default"
    private_dns_zone_ids = [azurerm_private_dns_zone.pg.id]
  }
}</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7
$ terraform fmt -check -diff -no-color 04-private-endpoint.tf
(không in gì: tệp đã đúng định dạng)
mã thoát: 0</div>
<p>(Đoạn này không chạy trên tài khoản — cần provider azurerm và đăng nhập Azure; hành vi tương đương đã làm ở lab trên. Chương 10 sẽ dạy Terraform và Bicep có <code>plan/what-if</code>.)</p>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu xoá hết private endpoint mà server không mở đường công khai nào?</strong> Theo tài liệu PostgreSQL: khi không cấu hình truy cập công khai hay service endpoint, sau khi mọi private endpoint đã duyệt bị từ chối hoặc xoá thì <em>không ai</em> vào được server. Đó là hành vi mong muốn của "cửa đóng", nhưng đừng xoá nhầm trong giờ làm việc.</li>
<li><strong>Nếu ghi IP riêng thẳng vào chuỗi kết nối?</strong> IP chỉ cam kết không đổi trong vòng đời của private endpoint; tạo lại thì có thể khác. Ngoài ra, nối bằng IP thường làm mất khả năng kiểm tên máy chủ trong chứng chỉ TLS. Luôn dùng tên.</li>
<li><strong>Nếu app đang chạy thì bật service endpoint?</strong> Theo trang chính thức: IP nguồn đổi và kết nối TCP đang mở bị đóng; quy tắc tường lửa dựa trên IP công khai ngừng hoạt động. Chọn giờ thấp điểm và kiểm trước luật VNet.</li>
<li><strong>Nếu một tuần sau có VNet thứ ba cần dùng DB?</strong> Cần cả hai việc: đường (peering hoặc VPN) <em>và</em> liên kết vùng DNS riêng. Thiếu việc nào thì hiện lỗi khác nhau — như khối 3 và 4 ở trên.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Một CSDL có tên công khai bị "gõ cửa" từ Internet là chuyện thường: kẻ xấu quét địa chỉ và thử đoán mật khẩu hàng loạt — nên bài toán là <em>giảm diện tiếp xúc</em>, không phải chờ bị tấn công. Mình không có sự cố công khai có nguồn chính thống riêng cho chủ đề private endpoint trong bộ nguồn đã kiểm của khoá này, nên không kể một vụ có tên; tình huống ở đầu bài là giả định. Hai điều thật đáng nhớ: (1) tài liệu Azure nói rõ tra DNS công khai chỉ cho biết tài nguyên <em>tồn tại</em>, không cấp quyền — nên giấu tên không phải là phòng thủ, đóng cửa mới là; (2) khoá mạng không thay thế danh tính. Sự cố Midnight Blizzard (blog MSRC, 01/2024) bắt đầu từ một tài khoản thử nghiệm không bật MFA — không liên quan đường mạng — xem lại bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4</a>. Phòng thủ nhiều lớp: private endpoint cho mạng, RBAC và managed identity (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a>) cho danh tính. Đọc thêm về tư duy tấn công/phòng thủ ở khoá <a href="/courses/web-security">Web Security</a>.</p>

<h3>cuongthai.com: một VPS + Compose cần private endpoint không?</h3>
<p>cuongthai.com hiện chạy Cloudflare → nginx → Docker Compose trên một VPS, với PostgreSQL và Redis chạy trong cùng Compose. Với kiến trúc đó, "giữ CSDL khỏi Internet" nghĩa là: container CSDL chỉ nằm trong mạng Compose và không publish cổng 5432 ra host — hãy mở tệp compose của bạn và kiểm điều này; cách Docker làm mạng riêng bạn đã học ở khoá <a href="/courses/docker">Docker</a> và <a href="/courses/deploy-vps">Deploy lên VPS</a>. Mạng Compose đóng vai một subnet private. Đó là đủ cho một VPS: không có hạ tầng nào để dựng private endpoint, và cũng không cần.</p>
<p>Private endpoint giải bài toán <em>khác</em>: CSDL là một dịch vụ do nhà cung cấp chạy ở máy chủ của họ, có sẵn tên công khai, và nhiều ứng dụng/nhóm cùng cần nối. Nó đáng dùng khi: (1) bạn dùng PostgreSQL/Storage/Key Vault managed thay vì tự chạy container; (2) có nhiều VNet/nhóm cùng truy cập; (3) khách hàng hoặc quy định bắt "không có đường công khai tới dữ liệu"; (4) mạng công ty khách nối vào bằng VPN/ExpressRoute. Nếu một ngày LabFlow chuyển ảnh/video từ R2 sang Azure Blob, mảnh ghép tương đương cho Blob sẽ là private endpoint <code>blob</code> + vùng <code>privatelink.blob.core.windows.net</code>. Cho tới lúc đó, chi phí vận hành (DNS riêng, subnet riêng, công cụ build vào được mạng) lớn hơn lợi ích.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Mục này có vài tên mới; <strong>chỉ cần biết nghĩa, phần cấu hình học ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4</a></strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Hub-spoke (trục – nan)</span><span class="v">Một VNet trung tâm (hub) chứa dịch vụ dùng chung như DNS, firewall; nhiều VNet ứng dụng (spoke) peering với nó.</span></div>
<div class="kv"><span class="k">DNS Private Resolver</span><span class="v">Dịch vụ DNS do Azure quản lý đặt trong một VNet: nhận câu hỏi tên rồi chuyển đi đúng chỗ.</span></div>
<div class="kv"><span class="k">Conditional forwarder (chuyển tiếp có điều kiện)</span><span class="v">Một quy tắc: câu hỏi về vùng X thì chuyển sang máy chủ DNS Y. Ví dụ: DNS văn phòng gặp câu hỏi về <code>privatelink.postgres.database.azure.com</code> thì không tự trả lời mà chuyển sang resolver ở Azure.</span></div>
<div class="kv"><span class="k">168.63.129.16</span><span class="v">Địa chỉ ảo cố định của DNS có sẵn trong Azure, chỉ dùng được từ bên trong VNet; "hỏi 168.63.129.16" nghĩa là "hỏi DNS của Azure", nơi nhìn thấy các vùng riêng đã liên kết.</span></div>
</div>
<ul>
<li><strong>Vùng DNS riêng đặt tập trung.</strong> Trang PostgreSQL mô tả mô hình hub-and-spoke: các vùng privatelink thường nằm ở subscription của VNet hub; chỉ quản trị mạng và danh tính được sửa bản ghi. DNS Private Resolver ở hub dùng 168.63.129.16 làm forwarder; DNS on-premises có conditional forwarder cho từng vùng công khai trỏ về resolver. Bạn, intern, hiếm khi tự tạo vùng — bạn xin đội mạng liên kết VNet của bạn.</li>
<li><strong>Chính sách (Azure Policy) chặn cấu hình sai.</strong> Công ty thường dùng policy cấm bật truy cập công khai cho CSDL/Storage/Key Vault hoặc tự gắn private DNS zone cho private endpoint; có nhiều policy built-in loại này, tìm theo từ khoá <em>public network access</em> và <em>private DNS</em> trong Azure Policy (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5</a>).</li>
<li><strong>Quyền.</strong> Duyệt kết nối tự động cần quyền <code>privateEndpointConnectionsApproval/action</code> trên tài nguyên đích; không có thì private endpoint nằm ở Pending chờ chủ tài nguyên. Intern thường được Reader hoặc Contributor trên một resource group của khách, nên việc đầu tiên là <em>đọc</em>: liệt kê private endpoint, xem trạng thái kết nối và vùng DNS đã liên kết, chưa sửa gì (<a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>).</li>
<li><strong>Mọi thứ bằng IaC, có tag.</strong> Private endpoint, vùng DNS, link tạo bằng Bicep/Terraform (chương 10), mỗi tài nguyên có tag chủ sở hữu/môi trường/chi phí (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>).</li>
<li><strong>Quy trình điều tra "không nối được DB".</strong> Trên một VM trong VNet: phân giải tên (tên → IP riêng chưa?), thử cổng (đường), kiểm trạng thái kết nối private endpoint (cửa). Nhớ tên → đường → cửa.</li>
<li><strong>CI/CD cũng phải vào được.</strong> Một agent build chạy ngoài VNet của bạn không với tới IP riêng; công ty dùng agent tự host đặt trong mạng riêng — chi tiết ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-9-3-agent">9.3</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). Private endpoint là gì?</strong> Mẫu: một card mạng ảo đặt trong subnet của mình, mang IP riêng, nối tới đúng một tài nguyên PaaS qua Private Link — app dùng IP riêng, không đi qua Internet. Đào sâu: "Tạo xong đã đủ để DB hết lộ ra Internet chưa?" — chưa: tài liệu nói private endpoint không nhất thiết hạn chế truy cập công khai; phải đóng (tắt/không mở) đường công khai của dịch vụ. Lỗi hay gặp: nghĩ tạo private endpoint là xong.</p>
<p><strong>2 (intern/fresher). Service endpoint khác private endpoint thế nào?</strong> Mẫu: service endpoint bật ở subnet, dịch vụ vẫn có IP và tên công khai nhưng nhận ra VNet của bạn qua luật VNet, DNS không đổi, không dùng được từ on-premises; private endpoint cho dịch vụ một IP riêng trong VNet và cần DNS riêng; Microsoft khuyên dùng Private Link. Đào sâu: "Bật service endpoint xong thì tường lửa cũ ghi theo IP công khai ra sao?" — ngừng hoạt động vì IP nguồn đổi sang IP riêng, và kết nối đang mở bị đóng lúc chuyển. Lỗi hay gặp: nói service endpoint "cho dịch vụ IP riêng".</p>
<p><strong>3 (1–2 năm). App trong VNet vẫn phân giải tên DB ra IP công khai dù đã có private endpoint. Em kiểm gì?</strong> Mẫu: VNet của app đã được liên kết với vùng DNS riêng đúng tên (ví dụ <code>privatelink.postgres.database.azure.com</code>) chưa; vùng đã có bản ghi A cho private endpoint chưa (zone group); VM có dùng DNS tuỳ chỉnh mà không chuyển truy vấn về DNS của Azure không; cache DNS. Đào sâu: "VNet đã peering rồi, sao không tự phân giải được?" — peering cho đường, liên kết cho tên; hai việc độc lập. Lỗi hay gặp: mở thêm tường lửa công khai để "chữa cháy".</p>
<p><strong>4 (3+ năm). Thiết kế DNS cho hub-spoke có nhiều private endpoint và mạng on-premises.</strong> (Thuật ngữ: xem bảng đầu mục "Ở công ty làm thế nào".) Mẫu: các vùng privatelink đặt tập trung ở hub, mỗi loại dịch vụ một vùng theo tên quy ước; các VNet dùng DNS Private Resolver ở hub, resolver chuyển tiếp lên DNS của Azure (168.63.129.16); on-premises có conditional forwarder cho từng vùng công khai trỏ về resolver. Đào sâu 1: "Vì sao không gom nhiều dịch vụ vào một vùng?" — tài liệu cảnh báo bản ghi A đầu tiên bị xoá và gây lỗi phân giải. Đào sâu 2: "Vùng đã liên kết mà tài nguyên chỉ có private endpoint ở mạng khác (vùng của ta thiếu bản ghi) thì sao?" — NXDOMAIN, chữa bằng <code>NxDomainRedirect</code> trên link. Lỗi hay gặp: quên mạng on-premises, hoặc coi DNS công khai tra được là "lộ".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu đoạn mã mô phỏng ở "Chạy thử 2" thành <code>02-mo-phong.mjs</code>, chạy <code>node 02-mo-phong.mjs dns</code> rồi <code>node 02-mo-phong.mjs duong</code> (Node 22+). Giải thích bằng lời vì sao <code>vm-spoke</code> ra <code>203.0.113.25</code> dù đã peering.</li>
<li>Trong nhánh <code>dns</code> thêm một dòng <code>in1(khach.spoke, PG, vung(['vnet-spoke']));</code> rồi chạy lại: <code>vm-spoke</code> ra địa chỉ nào? Peering có thay đổi gì không? (Gợi ý: không — chỉ danh sách liên kết đổi.)</li>
<li>Trên tài khoản của bạn: chạy <code>lab.sh</code> (với ngân sách đã đặt), ghi lại hai kết quả <code>getent hosts</code> trước và sau khi có vùng DNS riêng, kết quả thử cổng 5432 từ trong VNet, khối JSON của <code>show --query network</code>, và kết quả <code>psql</code>/<code>nc</code> thử <em>từ máy bạn</em> (phải bị từ chối hoặc hết thời gian chờ).</li>
<li>Từ <em>laptop của bạn</em> (ngoài VNet) chạy <code>nslookup labflow-pg-&lt;hậu tố&gt;.postgres.database.azure.com</code>: bạn thấy IP công khai hay riêng? Vì sao DNS riêng không với tới laptop?</li>
<li>Chạy <code>lab-don.sh</code>; kiểm <code>az group exists</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được "peering cho gì, liên kết cho gì" bằng một câu; lần <code>getent hosts</code> thứ nhất ra địa chỉ không thuộc 10.x, lần thứ hai ra <code>10.20.4.x</code>; <code>nslookup</code> từ laptop ra IP công khai; <code>show --query network</code> cho thấy truy cập công khai đã tắt và <code>psql</code> từ laptop bị từ chối hoặc hết thời gian chờ (đây là bằng chứng "cửa đã đóng"); và <code>az group exists --name rg-labflow-pe-&lt;hậu tố&gt;</code> in <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PaaS — Platform as a Service (nền tảng quản lý sẵn)</span><span class="v">Dịch vụ do nhà cung cấp vận hành (CSDL, Storage…); bạn chỉ dùng, không quản máy chủ.</span></div>
<div class="kv"><span class="k">Private Link (kết nối riêng)</span><span class="v">Nền tảng Azure đưa dịch vụ vào mạng riêng của bạn; tương tự AWS PrivateLink.</span></div>
<div class="kv"><span class="k">Private endpoint (điểm cuối riêng)</span><span class="v">Card mạng ảo mang IP riêng trong subnet của bạn, nối tới đúng một tài nguyên.</span></div>
<div class="kv"><span class="k">Service endpoint (điểm cuối dịch vụ)</span><span class="v">Bật ở subnet: đi tắt tới dịch vụ và cho dịch vụ nhận ra VNet; dịch vụ vẫn ở IP công khai.</span></div>
<div class="kv"><span class="k">Private DNS zone (vùng DNS riêng)</span><span class="v">Vùng DNS chỉ trả lời cho các VNet được liên kết; ghi đè tên dịch vụ ra IP riêng.</span></div>
<div class="kv"><span class="k">Virtual network link (liên kết VNet)</span><span class="v">Liên kết một VNet với vùng DNS riêng để nó phân giải được bản ghi trong vùng.</span></div>
<div class="kv"><span class="k">CNAME (bản ghi bí danh)</span><span class="v">Bản ghi DNS chuyển một tên sang tên khác; Azure dùng để chuyển sang tên privatelink.</span></div>
<div class="kv"><span class="k">NXDOMAIN (tên không tồn tại)</span><span class="v">Câu trả lời DNS "không có tên này"; vùng riêng trả khi thiếu bản ghi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CSDL managed mặc định có tên và địa chỉ công khai; có hai cách kéo vào mạng riêng: service endpoint và private endpoint.</li>
<li>Service endpoint: bật ở subnet, dịch vụ vẫn IP công khai, DNS không đổi, không dùng từ on-premises; Microsoft khuyên dùng Private Link.</li>
<li>Private endpoint: card mạng mang IP riêng, trỏ vào đúng một tài nguyên; chỉ trạng thái Approved mới có lưu lượng; tạo xong vẫn phải tự đóng đường công khai.</li>
<li>Cần ba lớp cùng đúng: tên (DNS riêng + liên kết VNet), đường (VNet/peering/VPN), cửa (Approved + tường lửa dịch vụ).</li>
<li>Peering cho đường, liên kết vùng DNS cho tên; mỗi loại dịch vụ một vùng; vùng đã liên kết mà thiếu bản ghi thì NXDOMAIN (chữa bằng NxDomainRedirect).</li>
<li>Với một VPS + Compose, mạng Compose đã là "subnet private"; private endpoint đáng dùng khi có dịch vụ managed, nhiều nhóm hoặc yêu cầu của khách.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">What is a private endpoint?</span><span class="lc-sub">Thuộc tính, trạng thái kết nối, giới hạn, danh sách tài nguyên hỗ trợ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Private endpoint DNS configuration</span><span class="lc-sub">Bảng tên vùng DNS riêng cho từng dịch vụ và các cảnh báo về NXDOMAIN.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-service-endpoints-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🛣</span>
  <span class="lc-body"><span class="lc-title">Virtual network service endpoints</span><span class="lc-sub">Danh sách dịch vụ, IP nguồn đổi, giới hạn on-premises.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-networking-private-link" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL flexible server — Private Link</span><span class="lc-sub">Private endpoint cho PostgreSQL, DNS, tường lửa và hub-spoke.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/dns/private-dns-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Azure Private DNS — tổng quan</span><span class="lc-sub">Vùng riêng, liên kết VNet, tự đăng ký, chia vùng theo tầm nhìn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/networking" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu mạng AWS ↔ Azure</span><span class="lc-sub">PrivateLink ↔ Private Link và các dịch vụ mạng khác.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Provider azurerm của Terraform</span><span class="lc-sub">Tra thuộc tính của azurerm_private_endpoint và các tài nguyên DNS riêng.</span></span>
</a>
<p>Nguồn đã đọc ngày 09/12/2026 (ngày cập nhật ghi trên mỗi trang): private-endpoint-overview (11/08/2026), private-endpoint-dns (11/08/2026), service-endpoints-overview, postgresql/flexible-server/concepts-networking (16/07/2026) và concepts-networking-private-link (10/11/2026), dns/private-dns-overview (16/12/2025), aws-professional/networking (04/11/2026); help của az 2.93.0 chạy thật trên máy soạn.</p>
<p>Bài trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">3.1 — VNet, subnet, NSG</a>. Bài sau: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3 — Đưa traffic vào: public IP, Load Balancer, Application Gateway, Front Door</a>; <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 — Azure DNS, Bastion và kết nối lai</a>; lab chương ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5</a>. DNS tới tận gốc (resolver, CNAME, TTL) ở khoá <a href="/courses/networking-for-developers">Mạng cho lập trình viên</a>.</p>
</div>
`,
    },
    {
      title: "3.3 — Getting traffic in: public IP, Load Balancer, Application Gateway, Front Door|||3.3 — Đưa traffic vào: public IP, Load Balancer, Application Gateway, Front Door",
      slug: "azd-3-3-ra-ngoai",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt tầng 4 và tầng 7 bằng demo chạy thật, hiểu WAF Detection/Prevention và chặn nhầm, chọn cổng vào Azure nhỏ nhất đủ dùng và đối chiếu ALB/NLB/CloudFront/AWS WAF, kèm lab Load Balancer.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Networking</span>
<h2>Getting traffic into Azure: four different "doors", and how to pick the smallest one that is enough</h2>
<p class="lead">Your application already runs inside a VNet (lesson 3.1) and the database sits behind a private endpoint (lesson 3.2). One question is left: <strong>through which door do users on the Internet walk in?</strong> Azure has four doors that people mix up: <strong>public IP</strong>, <strong>Load Balancer</strong> (layer-4 load balancing), <strong>Application Gateway</strong> (layer-7 gateway with a WAF) and <strong>Front Door</strong> (a global gateway at the network edge, like a CDN plus a WAF). When you finish you can tell layer 4 from layer 7 with your own eyes (by running a program you read), understand what a WAF blocks and why it sometimes blocks the wrong thing, know which door a small application needs, and map it all to the ALB, NLB, CloudFront and AWS WAF you already learned.</p>

<h3>First week of an internship: "the client wants the web on the Internet — which of these four do you pick?" (hypothetical)</h3>
<p>Your lead opens the Azure portal and types "load" in the search box: Load Balancer, Application Gateway, Front Door and Traffic Manager appear. They ask: "The client needs HTTPS, needs to block attack requests, and may add a second country later. What do you choose, and why?" You used ALB and CloudFront in the AWS course, so you guess "just like ALB". Half right. A Load Balancer has no WAF and cannot read the URL path (it only looks at addresses and ports). Front Door for an app that runs in one region may be more than you need. This lesson gives you a way to think through a fixed order of questions instead of guessing from names.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">AWS 5.1 — Application Load Balancer</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-4-cloudfront">AWS 5.4 — CDN CloudFront</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">AWS 5.5 — WAF, Shield and DDoS on AWS</a>: you met a load balancer in front of several machines, a CDN (content delivery network) that puts copies near users, and a WAF (web application firewall) that blocks malicious requests. This lesson does not teach those ideas again — it only shows where Azure puts them and what differs. How a reverse proxy such as nginx forwards requests is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2</a>; the OSI/TCP-IP layers are in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-1-osi-tcpip">Networking for developers 1.2</a>.</p></div>

<h3>AWS ↔ Azure comparison for the way in</h3>
<p>This table pairs things by <em>mechanism</em> (what does which job); the author compiled it. Microsoft's official AWS ↔ Azure comparison lives in the Azure Architecture Center, section AWS professional — open that page and cross-check the product-name rows. What matters more than names is the "What differs" column.</p>
<table>
<thead><tr><th>Job</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Layer-4 load balancing (TCP/UDP)</td><td>Network Load Balancer (NLB)</td><td>Azure Load Balancer (Standard SKU; Basic retired 30 Sep 2025)</td><td>Same idea: forward connections, do not read HTTP. Azure distributes by a hash of five pieces of information of the connection (source IP, source port, destination IP, destination port, protocol).</td></tr>
<tr><td>Layer-7 (HTTP/HTTPS) load balancing inside a region</td><td>Application Load Balancer (ALB) + target group + listener rule</td><td>Application Gateway (v2 SKU; v1 retired 28 Apr 2026) + listener + routing rule + backend pool + backend settings</td><td>Application Gateway needs a <em>subnet dedicated to it</em> and adds "backend settings" (port, protocol and probe used toward the backend). A WAF is attached through a separate "WAF policy".</td></tr>
<tr><td>CDN + global entry point</td><td>CloudFront</td><td>Azure Front Door (Standard/Premium)</td><td>Front Door is a global HTTP entry point: CDN (cache), routing across origins in several regions, TLS at the edge and WAF in one product. Same idea as CloudFront but configured as profile → endpoint → origin group → origin → route.</td></tr>
<tr><td>WAF</td><td>AWS WAF attached to ALB or CloudFront</td><td>Azure WAF = a <em>policy</em> attached to Application Gateway or Front Door</td><td>Same model: "the WAF is an add-on to the gateway". Azure has Detection (log only) and Prevention (block) modes, managed rules plus custom rules. On Front Door, managed rules exist only in the Premium tier (Standard has custom rules only).</td></tr>
<tr><td>DDoS protection</td><td>AWS Shield</td><td>Azure DDoS Protection (paid tiers); the Azure infrastructure has baseline protection by default</td><td>Tier details and prices change over time — check the official page when you need them.</td></tr>
<tr><td>DNS-level steering between regions</td><td>Route 53 routing policy</td><td>Traffic Manager (and Azure DNS in lesson 3.4)</td><td>Traffic Manager only answers DNS "go this way"; it is <em>not</em> in the data path.</td></tr>
<tr><td>Fixed public address</td><td>Elastic IP</td><td>Public IP (Standard SKU, Static allocation)</td><td>A public IP is its own resource that can be attached to a NIC, a Load Balancer, an Application Gateway… Standard is always Static and "closed by default": an NSG must allow traffic before it gets in. Basic public IP was retired on 30 Sep 2025.</td></tr>
</tbody>
</table>

<h3>Analogy: the postman, the receptionist and branch desks in other cities</h3>
<ul>
<li><strong>Layer 4 (Load Balancer)</strong> is like a <em>postman sorting by the envelope</em>: it only reads the address on the outside and delivers the whole bundle (one connection) to one room. Very fast, but it does not know what the letters say.</li>
<li><strong>Layer 7 (Application Gateway)</strong> is like a <em>receptionist who opens the letter and reads it</em>: it sees the letter asks for "accounting" (path <code>/api</code>) or "images" (<code>/img</code>) and sends it to the right place, and it can refuse a suspicious letter (WAF).</li>
<li><strong>Front Door</strong> is like a <em>reception desk in every big city</em>: far-away visitors only go to the desk nearest to them; the desk keeps copies of the leaflets (cache), checks their bags (WAF), and only then calls headquarters.</li>
<li><strong>Public IP</strong> is the <em>public house number</em>: having a house number does not mean the door is open. With Standard the door stays shut until you write "let them in" in an NSG.</li>
</ul>

<h3>Layer 4 versus layer 7: they differ in "what the decision is based on"</h3>
<p>Layer 4 (transport) works with <strong>TCP/UDP connections</strong>: it knows IP addresses and ports but does not understand whether inside is HTTP or MQTT. Layer 7 (application) works with <strong>HTTP content</strong>: it can read the method, path, headers and cookies. Therefore:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 7 — Application Gateway, Front Door</span><span class="lz-v">Decides per request: path, domain (Host), headers. Ends TLS and builds a new request to the backend. A WAF can be attached.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 — Load Balancer</span><span class="lz-v">Decides per connection: five pieces of information (source/destination IP and port, protocol). Forwards packets as they are, does not decrypt TLS, does not know the path.</span></div>
<div class="lz-layer"><span class="lz-k">Public IP / NSG</span><span class="lz-v">The public address and the allow/deny rules by IP and port (lesson 3.1). Every way in passes through here first.</span></div>
</div>

<h3>Run it step by step 1 — let the CLI state the real syntax</h3>
<p>Before building, ask the CLI itself which parameters exist instead of trusting memory. The program below calls <code>az … --help</code> (no sign-in, no contact with any account) and prints the relevant part. The output is real, from Azure CLI 2.93.0 on the authoring machine. Notice two things: Public IP defaults to Standard; while <code>application-gateway create</code> <strong>defaults the SKU to <code>Standard_Medium</code></strong> (a v1-generation SKU that <strong>Microsoft retired on 28 April 2026</strong>), so you must write <code>--sku WAF_v2</code> or <code>Standard_v2</code> yourself.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const s of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(s));
    if (i &lt; 0) { console.log(&#96;(không thấy &#36;{s})&#96;); continue; }
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]) &amp;&amp; j &lt; i + 8; j++) console.log(lines[j]);
  }
  console.log('');
}
console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
show('network public-ip create', '    --sku', '    --allocation-method');
show('network lb create', '    --sku');
show('network lb probe create', '    --protocol', '    --path --request-path');
show('network application-gateway create', '    --sku', '    --routing-rule-type');
show('network application-gateway waf-policy policy-setting update', '    --mode');
show('network application-gateway waf-policy create', '    --type', '    --version');</code></pre>
<div class="out">azure-cli 2.93.0

$ az network public-ip create --help
    --sku                                    : Name of a public IP address SKU.  Allowed values:
                                               Basic, Standard, StandardV2.  Default: Standard.
    --allocation-method                      : IP address allocation method.  Allowed values:
                                               Dynamic, Static.

$ az network lb create --help
    --sku                          : Load balancer SKU.  Allowed values: Basic, Gateway, Standard.
                                     Default: Standard.

$ az network lb probe create --help
    --protocol            [Required] : The protocol of the end point.  Allowed values: Http, Https,
                                       Tcp.
    --path --request-path            : The URI used for requesting health status from the VM. Path
                                       is required if a protocol is set to http. Otherwise, it is
                                       not allowed.

$ az network application-gateway create --help
    --sku                                 : The name of the SKU.  Allowed values: Standard_Medium,
                                            Standard_Small, Standard_v2, WAF_Large, WAF_Medium,
                                            WAF_v2.  Default: Standard_Medium.
    --routing-rule-type                   : The request routing rule type.  Allowed values: Basic,
                                            PathBasedRouting.  Default: Basic.

$ az network application-gateway waf-policy policy-setting update --help
    --mode                                                   : If it is in detection mode or
                                                               prevention mode at policy level.
                                                               Allowed values: Detection,
                                                               Prevention.

$ az network application-gateway waf-policy create --help
    --type                         : Type of the web application firewall rule set.  Allowed values:
                                     Microsoft_BotManagerRuleSet, Microsoft_DefaultRuleSet,
                                     Microsoft_HTTPDDoSRuleSet, OWASP.  Default:
                                     Microsoft_DefaultRuleSet.
    --version                      : Version of the web application firewall rule set type. 0.1,
                                     1.0, and 1.1 are used for Microsoft_BotManagerRuleSet.
                                     Default: 2.1.
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>az network application-gateway create</code> without <code>--sku</code>.</strong> The help above shows the default is <code>Standard_Medium</code> — an Application Gateway <strong>v1</strong> SKU, and according to Microsoft <strong>v1 was retired on 28 April 2026</strong> (no support, no SLA; Microsoft is blocking the data path and deleting leftover v1 resources). So if you forget <code>--sku</code>, the command points straight at a dead generation: no autoscaling, no <code>WAF_v2</code>, and it may be rejected or produce an unsupported gateway. The CLI default here is a historical leftover, <em>not advice</em>. Always write <code>--sku WAF_v2</code> (or <code>Standard_v2</code>); and remember the help still lists <code>Basic</code> for public IP and Load Balancer even though they were retired on 30 September 2025 — the CLI still accepting a value does not mean the value is still supported (see the Public IP section below).</p></div>

<h3>Run it step by step 2 — build the "postman" and the "receptionist" to see the difference</h3>
<p>The program below opens 3 backends (<code>web-1</code>, <code>web-2</code>, <code>img-1</code>) and two hand-written load balancers: a layer-4 one (forwards TCP bytes, picks a backend when a <em>new connection</em> arrives) and a layer-7 one (reads HTTP, picks <em>per request</em> and by path). This is a <strong>Node simulation</strong>, not the real Azure Load Balancer: Azure uses a five-value hash, not round-robin — we use round-robin to make it easy to see; the lesson is the same: <em>layer 4 decides once per connection</em>. You need Node 22+; ports 20450–20461 on 127.0.0.1, closed automatically when done.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật): hai bộ cân bằng tải tự viết bằng Node, cùng 3 backend.
// L4 = chuyển TCP, chọn backend theo KẾT NỐI (không đọc HTTP).
// L7 = đọc HTTP, chọn backend theo TỪNG REQUEST và theo đường dẫn.
import http from 'node:http';
import net from 'node:net';

const HOST = '127.0.0.1';
const backends = [
  { name: 'web-1', port: 20450 },
  { name: 'web-2', port: 20451 },
  { name: 'img-1', port: 20452 },
];
const servers = [];
const listen = (srv, port) =&gt; new Promise((ok) =&gt; { srv.listen(port, HOST, ok); servers.push(srv); });

// --- backend: trả tên của chính nó
for (const b of backends) {
  await listen(http.createServer((req, res) =&gt; {
    res.setHeader('content-type', 'text/plain');
    res.end(&#96;&#36;{b.name} nhận &#36;{req.method} &#36;{req.url}&#96;);
  }), b.port);
}

// --- L4: cứ có kết nối mới là chọn backend kế tiếp (vòng tròn), rồi chuyển byte qua lại
let l4Next = 0;
const l4Pool = [backends[0], backends[1]]; // L4 không biết đường dẫn nên gộp web-1, web-2 vào một nhóm
await listen(net.createServer((client) =&gt; {
  const b = l4Pool[l4Next++ % l4Pool.length];
  const up = net.connect(b.port, HOST);
  client.pipe(up); up.pipe(client);
  client.on('error', () =&gt; up.destroy()); up.on('error', () =&gt; client.destroy());
}), 20460);

// --- L7: đọc đường dẫn, chọn nhóm theo đường dẫn, vòng tròn trong nhóm theo từng request
const pools = { api: [backends[0], backends[1]], img: [backends[2]] };
const l7Next = { api: 0, img: 0 };
const noKeepAlive = new http.Agent({ keepAlive: false });
await listen(http.createServer((req, res) =&gt; {
  const pool = req.url.startsWith('/img/') ? 'img' : 'api';
  const b = pools[pool][l7Next[pool]++ % pools[pool].length];
  const up = http.request({ host: HOST, port: b.port, path: req.url, method: req.method, agent: noKeepAlive }, (r) =&gt; { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  up.on('error', () =&gt; { res.statusCode = 502; res.end('502'); });
  req.pipe(up);
}), 20461);

const get = (agent, port, path) =&gt; new Promise((ok, bad) =&gt; {
  http.get({ host: HOST, port, path, agent }, (res) =&gt; {
    let t = ''; res.on('data', (d) =&gt; (t += d)); res.on('end', () =&gt; ok(t));
  }).on('error', bad);
});

try {
  // 1) Một kết nối giữ sống (keep-alive), gửi 6 request liên tiếp
  console.log('MÔ PHỎNG (không phải Azure thật) — hai bộ cân bằng tải viết bằng node:net / node:http, cổng 20450–20461');
  console.log('');
  console.log('[1] MỘT kết nối keep-alive, 6 request liên tiếp');
  for (const [label, port] of [['L4 (TCP)', 20460], ['L7 (HTTP)', 20461]]) {
    const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
    const seen = [];
    for (let i = 1; i &lt;= 6; i++) seen.push((await get(agent, port, &#96;/api/rooms?i=&#36;{i}&#96;)).split(' ')[0]);
    agent.destroy();
    console.log(&#96;  &#36;{label.padEnd(10)} -&gt; &#36;{seen.join(' ')}&#96;);
  }
  // 2) Mỗi request một kết nối mới
  console.log('');
  console.log('[2] MỖI request một kết nối mới, 6 request');
  for (const [label, port] of [['L4 (TCP)', 20460], ['L7 (HTTP)', 20461]]) {
    const agent = new http.Agent({ keepAlive: false });
    const seen = [];
    for (let i = 1; i &lt;= 6; i++) seen.push((await get(agent, port, &#96;/api/rooms?i=&#36;{i}&#96;)).split(' ')[0]);
    console.log(&#96;  &#36;{label.padEnd(10)} -&gt; &#36;{seen.join(' ')}&#96;);
  }
  // 3) Định tuyến theo đường dẫn: chỉ L7 làm được
  console.log('');
  console.log('[3] Định tuyến theo đường dẫn (6 request, xen /api/ và /img/)');
  const paths = ['/api/rooms', '/img/a.png', '/api/rooms', '/img/b.png', '/api/rooms', '/api/rooms'];
  for (const [label, port] of [['L4 (TCP)', 20460], ['L7 (HTTP)', 20461]]) {
    const agent = new http.Agent({ keepAlive: false });
    const rows = [];
    for (const p of paths) rows.push(&#96;&#36;{p}→&#36;{(await get(agent, port, p)).split(' ')[0]}&#96;);
    console.log(&#96;  &#36;{label.padEnd(10)} &#36;{rows.join('  ')}&#96;);
  }
} finally {
  for (const s of servers) { s.closeAllConnections?.(); s.close(); }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — hai bộ cân bằng tải viết bằng node:net / node:http, cổng 20450–20461

[1] MỘT kết nối keep-alive, 6 request liên tiếp
  L4 (TCP)   -&gt; web-1 web-1 web-1 web-1 web-1 web-1
  L7 (HTTP)  -&gt; web-1 web-2 web-1 web-2 web-1 web-2

[2] MỖI request một kết nối mới, 6 request
  L4 (TCP)   -&gt; web-2 web-1 web-2 web-1 web-2 web-1
  L7 (HTTP)  -&gt; web-1 web-2 web-1 web-2 web-1 web-2

[3] Định tuyến theo đường dẫn (6 request, xen /api/ và /img/)
  L4 (TCP)   /api/rooms→web-2  /img/a.png→web-1  /api/rooms→web-2  /img/b.png→web-1  /api/rooms→web-2  /api/rooms→web-1
  L7 (HTTP)  /api/rooms→web-1  /img/a.png→img-1  /api/rooms→web-2  /img/b.png→img-1  /api/rooms→web-1  /api/rooms→web-2</div>
<p>Reading the result:</p>
<ul>
<li><strong>[1] One keep-alive connection (kept open and reused for many requests):</strong> layer 4 sends all 6 requests to <code>web-1</code> because it chose at the handshake. Layer 7 spreads each request. Browsers and modern HTTP clients keep connections alive, so with layer 4 a few "heavy" clients can pile onto one backend.</li>
<li><strong>[2] A new connection per request:</strong> layer 4 also spreads evenly. So layer 4 balances well when there are <em>many short connections from many clients</em>.</li>
<li><strong>[3] Path:</strong> only layer 7 sends <code>/img/…</code> to <code>img-1</code>. Layer 4 cannot see the path, so images may land on <code>web-1</code> or <code>web-2</code>.</li>
</ul>
<p>(Measured on the authoring machine, macOS arm64, Node 26.8.1; the round-robin order is deterministic so your machine gives the same.)</p>

<h3>Public IP: the public house number, and why Standard is "closed by default"</h3>
<p>A public IP in Azure is a resource of its own that can be attached to a NIC, a Load Balancer, an Application Gateway… You used to choose two properties: the <strong>SKU</strong> (the version of the service: Basic or Standard) and the <strong>allocation</strong> (Static: the address stays; Dynamic: it may change). Today those two choices are really one: <strong>Standard SKU ⇒ always Static</strong>. Standard does <em>not</em> support Dynamic; Dynamic belongs to Basic (retired, see the box below). Because it is always Static, the address does not change when the attached resource is stopped and started again (it is lost only if you delete the public IP itself), so the DNS you point at it does not drift. Azure documentation describes the Standard public IP SKU as "secure by default" — like an AWS security group that denies inbound by default: <em>with no NSG rule allowing it, incoming packets are dropped</em> (NSGs were covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>).</p>
<div class="callout warn"><p><strong>The Basic SKU is no longer an option — these are the dates Microsoft published.</strong> According to the official pages (checked on 9 December 2026): <strong>Basic Load Balancer and Basic public IP were retired on 30 September 2025</strong>; <strong>Application Gateway v1</strong> (the SKUs <code>Standard_Small/Medium/Large</code>, <code>WAF_Medium/Large</code>) <strong>was retired on 28 April 2026</strong>. In practice: no support and no SLA. Existing Basic public IPs may still run, but at your own risk; v1 is being cut off and its resources deleted. So when you build something new: <strong>always Standard for public IP and Load Balancer, always v2 for Application Gateway</strong>. If you meet Basic/v1 in a company's old infrastructure, that is a migration (upgrade) task, not something to learn more about. Sources: the "Load Balancer SKUs" and "Application Gateway v1 retirement" cards at the end.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — you created the Load Balancer and a Standard public IP, and curl never answers.</strong> The most common cause: the backend's subnet or NIC has no NSG rule allowing port 80 from the Internet (Standard is closed by default). Check in this order: NSG rule → is the probe "Healthy" → does the load-balancing rule use the right port. The lab below follows this order.</p></div>

<h3>Load Balancer: five parts and the health probe</h3>
<p>A Standard Load Balancer has: a <strong>frontend IP configuration</strong> (the front address — a public IP, or a private IP for an "internal" one), a <strong>backend pool</strong> (the targets: the NICs of the machines), a <strong>health probe</strong> (the health check), a <strong>load-balancing rule</strong> (front port → back port, using which probe) and optionally <strong>inbound NAT rules</strong> / <strong>outbound rules</strong>. NAT (network address translation) sounds odd but the idea is simple: an <em>inbound NAT rule</em> means "open a private port to exactly one machine" — for example port 50001 on the LB goes straight to port 22 of <code>vm-1</code> so you can SSH into that one machine, unlike a load-balancing rule that spreads visitors over the whole group; an <em>outbound rule</em> is the opposite direction — machines inside the network, which have no public IP of their own, <em>go out</em> to the Internet under one shared public address (this technique is called SNAT: like a whole building calling out through one switchboard number, so outsiders see only the switchboard). There are two kinds: <em>public</em> (the frontend is a public IP) and <em>internal</em> (the frontend is a private IP, used between tiers inside a VNet).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Visitor reaches the frontend</span><span class="lz-d">A TCP packet arrives at the LB's public IP, port 80. The NSG must allow it.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">LB reads the rules</span><span class="lz-d">Finds the rule matching port 80; considers only the machines in the backend pool that the probe reports healthy.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hash of five values</span><span class="lz-d">Picks one backend from a hash of source IP/port, destination IP/port and protocol; the same connection keeps the same target.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Forward the packets</span><span class="lz-d">The backend sees the visitor's IP (the LB does not decrypt or rewrite HTTP).</span></div>
</div>
<p>Health is decided by the <strong>probe</strong>. <code>az network lb probe create</code> supports the protocols <code>Tcp</code>, <code>Http</code> and <code>Https</code> (see the help above); with <code>Http</code> a <code>--path</code> is required. A <code>Tcp</code> probe only asks "is the port open?", so a "hung" process that still holds the port open is still counted healthy. Probes to the backend come from the virtual address <code>168.63.129.16</code> (the NSG tag <code>AzureLoadBalancer</code> — you met it in lesson 3.1) so do not block it.</p>
<h3>Run it step by step 3 — one "zombie" backend and two kinds of probe</h3>
<p>Backend <code>web-2</code> below keeps its port open but its database connection is broken, so <code>/healthz</code> returns 503 and every real request returns 500. The simulation (not the real Azure) runs both probe kinds and shows what users get. Consecutive failures = 2, matching the idea of the <code>--number-of-probes</code> parameter in the help.</p>
<pre><code class="language-javascript">// MÔ PHỎNG health probe: backend "zombie" mở cổng TCP nhưng /healthz trả 503.
// Quy tắc mô phỏng theo ý của az network lb probe create: probe Tcp chỉ thử bắt tay TCP;
// probe Http cần mã 200 ở đường dẫn --path; "--number-of-probes" lần lỗi liên tiếp =&gt; bị loại khỏi nhóm.
import http from 'node:http';
import net from 'node:net';

const HOST = '127.0.0.1';
const servers = [];
const listen = (srv, port) =&gt; new Promise((ok) =&gt; { srv.listen(port, HOST, ok); servers.push(srv); });
const backends = [
  { name: 'web-1 (khoẻ)', port: 20470, healthz: 200 },
  { name: 'web-2 (zombie)', port: 20471, healthz: 503 },
];
for (const b of backends) {
  await listen(http.createServer((req, res) =&gt; {
    if (req.url === '/healthz') { res.statusCode = b.healthz; return res.end(b.healthz === 200 ? 'ok' : 'db down'); }
    res.statusCode = b.healthz === 200 ? 200 : 500; res.end(&#96;&#36;{b.name} trả lời&#96;);
  }), b.port);
}

const probeTcp = (b) =&gt; new Promise((ok) =&gt; {
  const s = net.connect(b.port, HOST); s.on('connect', () =&gt; { s.destroy(); ok(true); }); s.on('error', () =&gt; ok(false));
});
const probeHttp = (b, path) =&gt; new Promise((ok) =&gt; {
  http.get({ host: HOST, port: b.port, path }, (r) =&gt; { r.resume(); ok(r.statusCode === 200); }).on('error', () =&gt; ok(false));
});
const get = (b, path) =&gt; new Promise((ok) =&gt; {
  http.get({ host: HOST, port: b.port, path }, (r) =&gt; { r.resume(); ok(r.statusCode); }).on('error', () =&gt; ok(0));
});

async function run(kind, numberOfProbes) {
  const fails = new Map(backends.map((b) =&gt; [b, 0]));
  const inPool = new Set(backends);
  for (let round = 1; round &lt;= numberOfProbes; round++) {
    for (const b of backends) {
      const ok = kind === 'Tcp' ? await probeTcp(b) : await probeHttp(b, '/healthz');
      fails.set(b, ok ? 0 : fails.get(b) + 1);
      if (fails.get(b) &gt;= numberOfProbes) inPool.delete(b);
    }
  }
  const pool = [...inPool];
  const codes = [];
  for (let i = 0; i &lt; 6; i++) codes.push(await get(pool[i % pool.length], '/api/rooms'));
  console.log(&#96;probe &#36;{kind.padEnd(4)} | còn trong nhóm: &#36;{pool.map((b) =&gt; b.name).join(', ')}&#96;);
  console.log(&#96;            6 request của người dùng -&gt; mã &#36;{codes.join(' ')}&#96;);
}

try {
  console.log('MÔ PHỎNG (không phải Azure thật) — probe theo ý az network lb probe create, số lần lỗi liên tiếp = 2');
  await run('Tcp', 2);
  await run('Http', 2);
} finally {
  for (const s of servers) { s.closeAllConnections?.(); s.close(); }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — probe theo ý az network lb probe create, số lần lỗi liên tiếp = 2
probe Tcp  | còn trong nhóm: web-1 (khoẻ), web-2 (zombie)
            6 request của người dùng -&gt; mã 200 500 200 500 200 500
probe Http | còn trong nhóm: web-1 (khoẻ)
            6 request của người dùng -&gt; mã 200 200 200 200 200 200</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the TCP probe is "green" but half the requests fail with 500.</strong> A Tcp probe only tries the TCP handshake, so it cannot know the application is broken inside. For web apps use an Http/Https probe pointing at a <code>/healthz</code> that really checks the important dependencies (for example the database) — but not so heavily that the probe itself brings the app down.</p></div>

<h3>How does a machine behind a Standard Load Balancer reach the Internet?</h3>
<p>The two machines in the lab below have <strong>no public IP of their own</strong>. Visitors come <em>in</em> through the LB's public IP; but when the machine itself wants to <em>call out</em> (<code>apt update</code>, download packages, call an external API, ship logs) that is a different matter, and beginners often trip on it. Azure used to quietly give a VM a "default outbound IP" so everything just worked. Microsoft is removing that implicit behaviour: with API versions released after 31 March 2026, subnets of <em>new</em> VNets are private by default (<code>defaultOutboundAccess = false</code>; the Azure portal already defaults to private), while existing VNets are not changed but Microsoft still advises not to rely on it (Default outbound access page, updated 10 September 2026). There is one more implicit path: a load-balancing rule on a public IP without <code>--disable-outbound-snat</code> (as in the lab below) also lets backend machines go out through the LB's IP; Microsoft rates it as not production-grade because its SNAT ports are few and fixed. So when a machine behind the LB needs the Internet, configure an <strong>explicit</strong> way out, one of three:</p>
<ul>
<li><strong>A NAT Gateway attached to the subnet</strong> — the tidiest and most predictable: every machine in the subnet goes out through the same fixed public IP(s), handy when a customer must put your IP on an allow list (whitelist).</li>
<li><strong>An outbound rule on the Standard Load Balancer</strong> — uses the LB's own IP for the outbound direction; fits when you already have the LB and want no extra resource, but SNAT ports are finite so heavy outbound traffic can exhaust them.</li>
<li><strong>A public IP on each VM's NIC</strong> — simplest but widens the attack surface (mind the NSG) and costs extra addresses.</li>
</ul>
<p>This is also why the lab's cloud-init avoids <code>apt</code>. "A VM behind the LB cannot curl/apt out to the Internet" is a very common real-world situation; check in this order: is the subnet private → is there a NAT Gateway/outbound rule/public IP yet → does an outbound NSG rule block it.</p>

<h3>Application Gateway: the layer-7 gateway inside one region</h3>
<p>Application Gateway (AppGW for short) is Azure's ALB, with a WAF. Its parts: <strong>frontend IP</strong> (public or private), <strong>listener</strong> (port + protocol + domain to listen for), <strong>routing rule</strong> (which listener goes where; type <code>Basic</code> or <code>PathBasedRouting</code> — listed in the help above), <strong>backend pool</strong> (IPs or names of machines, or App Service), <strong>backend settings</strong> (which port/protocol to talk to the backend, cookie affinity) and the <strong>health probe</strong>. Differences from ALB worth remembering:</p>
<ul>
<li><strong>Its own subnet, and the NSG:</strong> AppGW must sit in a subnet that holds only AppGW (for example <code>snet-agw</code>). If you attach an NSG to that subnet you must keep these three <em>inbound</em> rules — missing one is the mistake beginners make most: (1) let visitors reach the <em>listener ports</em> (80/443) from the sources you expect; (2) let the service tag <code>GatewayManager</code> reach ports <strong>65200–65535</strong> for AppGW v2 (v1 uses 65503–65534) — the channel Azure uses to manage the gateway and report backend status; block it and the gateway misbehaves and the Backend health page cannot read/report correctly (Unknown or Unhealthy); (3) let the service tag <code>AzureLoadBalancer</code> in (NSGs already have this default rule — do not override it with a Deny). Avoid attaching custom routes (UDRs) to this subnet unless you really must, because Microsoft warns a UDR can make Backend health show Unknown and break logs/metrics. Source: the "Application Gateway infrastructure configuration" card at the end.</li>
<li><strong>TLS termination:</strong> the certificate can come from Key Vault (the help has <code>--key-vault-secret-id</code>); the backend can be plain HTTP (TLS ends at the gateway) or HTTPS (encrypted on both legs). Key Vault details: <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a> (coming up).</li>
<li><strong>WAF:</strong> only the <code>WAF_v2</code> SKU has a WAF (the v1 WAF SKU <code>WAF_Medium</code> is retired); it is configured with a separate <em>WAF policy</em> attached to the gateway (<code>--waf-policy</code>).</li>
<li><strong>Scaling:</strong> v2 has <code>--min-capacity</code>/<code>--max-capacity</code> (autoscale) or a fixed <code>--capacity</code> (help above). It is billed by hours running and by load — not something to forget switched on; see <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>.</li>
<li><strong>With AKS:</strong> AppGW can be the cluster's ingress; the cluster itself is in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">lesson 5.3</a> (coming up).</li>
</ul>

<h3>Front Door: the global gateway at the edge</h3>
<p>Azure Front Door runs at many Microsoft points of presence (POPs) around the world. A user enters the nearest one (an anycast address — many places answer to one address and the network picks the nearest), the request passes the WAF, is cached if possible, and then Front Door calls back to the <strong>origin</strong> (where the app lives: App Service, AppGW, a public IP…). You name things in a chain: <strong>profile</strong> (the service bundle, choosing Standard or Premium tier) → <strong>endpoint</strong> (an <code>*.azurefd.net</code> address or your own domain) → <strong>origin group</strong> (a group of origins with a probe) → <strong>origin</strong> → <strong>route</strong> (which path goes to which origin group, cached or not). The <code>az afd …</code> commands live in a CLI extension, so the authoring machine cannot print their help — on your machine the CLI will offer to install it the first time; run <code>az afd -h</code> to see the command group.</p>
<p>An example with LabFlow in two regions (hypothetical) — five boxes chained together, read left to right:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Box 1 · profile</span><span class="lz-t">fd-labflow</span><span class="lz-d">The service bundle; you choose the Standard or Premium tier when you create it.</span></div>
<div class="lz-step"><span class="lz-k">Box 2 · endpoint</span><span class="lz-t">labflow.azurefd.net</span><span class="lz-d">The address visitors type (or your own domain with a CNAME pointing here).</span></div>
<div class="lz-step"><span class="lz-k">Box 3 · origin group</span><span class="lz-t">og-api</span><span class="lz-d">A group of origins with a health probe <code>/healthz</code> and a way to pick one (nearest, weighted…).</span></div>
<div class="lz-step"><span class="lz-k">Box 4 · origin</span><span class="lz-t">app-sea, app-eus</span><span class="lz-d">Two real App Services, one per region; an origin is "where the app lives".</span></div>
<div class="lz-step"><span class="lz-k">Box 5 · route</span><span class="lz-t">/api/* → og-api</span><span class="lz-d">The rule linking the endpoint to an origin group by path; decides whether to cache.</span></div>
</div>
<p><strong>Standard or Premium?</strong> Both have a CDN, routing, TLS at the edge and a WAF, but the Standard WAF has <em>custom rules only</em> (rules you write yourself); the Microsoft-maintained managed rule set and bot protection exist only in Premium, together with Private Link to the origin. Short rule: <strong>start with Standard; move to Premium only when you need Private Link to the origin (an origin with no public IP) or the full managed rules/bot protection</strong>. Upgrading Standard to Premium has an upgrade tool, but going from Premium back to Standard has no seamless tool (you re-create the profile), so choose carefully. The "Front Door (classic)" generation retires on 31 March 2027 — do not create new ones. (Checked against the tier comparison page and the Front Door WAF page on 9 December 2026.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Front Door in front, but the origin is still open to the world.</strong> If an attacker learns the origin's public IP or name, they go straight in and skip Front Door's WAF. The Front Door documentation explains how to lock the origin to Front Door only: use the service tag <code>AzureFrontDoor.Backend</code> in the NSG/access restrictions and check the <code>X-Azure-FDID</code> header (the identifier of your profile). Premium also lets the origin have only a private IP through Private Link.</p></div>

<h3>The path of one request through the doors</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">DNS: domain → Front Door</div><div class="lz-nsub">A far-away user resolves the name to the nearest POP (a CNAME to *.azurefd.net).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Front Door (global, layer 7)</div><div class="lz-nsub">Ends TLS, outer WAF layer, caches images/static files, picks the healthiest origin.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Application Gateway (one region, layer 7)</div><div class="lz-nsub">Inner WAF layer, splits /api and /img, talks to the backends inside the VNet.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Backend: App Service / AKS / VM</div><div class="lz-nsub">Backends sit in a subnet; the NSG accepts only the AppGW subnet.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Load Balancer (layer 4, separate branch)</div><div class="lz-nsub">For non-HTTP protocols (MQTT from IoT sensors, raw TCP) or as an internal tier.</div></div></div>
</div>
<p>You do not need all five stops. Most applications use one or two; the "what to choose" section below spells it out.</p>

<h3>WAF: a firewall that understands HTTP, and why it blocks the wrong thing</h3>
<p>A WAF (Web Application Firewall) reads the content of HTTP requests and blocks well-known attack patterns (SQL injection, XSS, path traversal…). On Azure the WAF is a <strong>policy</strong> attached to Application Gateway or Front Door, made of:</p>
<ul>
<li><strong>Mode:</strong> <code>Detection</code> only logs, <code>Prevention</code> blocks (help above: <code>--mode Detection|Prevention</code>).</li>
<li><strong>Managed rules (rule sets maintained by Microsoft):</strong> when you create an Application Gateway policy with the CLI the default is <code>Microsoft_DefaultRuleSet</code> version 2.1 (per the help on the authoring machine); there are also the <code>OWASP</code> (CRS) set and a bot set. Front Door differs: managed rules exist only in the Premium tier, and the Standard tier allows custom rules only. They add up an <strong>anomaly score</strong>: each matching rule adds points, and enough points mean a block.</li>
<li><strong>Custom rules (your own):</strong> they have a <em>priority</em> number (lower runs first), conditions (IP, path, header…) and an action Allow / Block / Log. Custom rules run <em>before</em> managed rules.</li>
</ul>
<p>The program below is a <strong>WAF simulation</strong> (not the real Azure WAF, with no real OWASP/DRS rule sets — the managed rules are just three toy lines). It keeps four rules from the Azure WAF documentation: custom rules run before managed rules and lower priority runs first; conditions inside <em>one</em> custom rule are ANDed; Allow/Block ends evaluation while Log continues; managed rules add points and block only at the threshold; Detection only logs, Prevention blocks. Two data files, then the program:</p>
<pre><code class="language-json">{
  "name": "waf-labflow",
  "policySettings": { "blockThreshold": 5 },
  "customRules": [
    { "name": "chan-dai-ip-xau", "priority": 10, "action": "Block",
      "conditions": [ { "variable": "RemoteAddr", "operator": "IPMatch", "values": ["192.0.2.0/24"] } ] },
    { "name": "van-phong-vao-admin", "priority": 20, "action": "Allow",
      "conditions": [
        { "variable": "RemoteAddr", "operator": "IPMatch", "values": ["203.0.113.0/24"] },
        { "variable": "RequestUri", "operator": "BeginsWith", "values": ["/admin"] }
      ] },
    { "name": "ghi-cong-cu-quet", "priority": 30, "action": "Log",
      "conditions": [ { "variable": "UserAgent", "operator": "Contains", "transform": "Lowercase", "values": ["sqlmap", "nikto"] } ] }
  ],
  "managedRulesToy": [
    { "id": "T-SQLI-1", "score": 5, "variables": ["QueryString", "Body"], "contains": ["' or '1'='1", "union select"] },
    { "id": "T-XSS-1", "score": 5, "variables": ["QueryString", "Body"], "contains": ["&lt;script"] },
    { "id": "T-TRAV-1", "score": 5, "variables": ["RequestUri"], "contains": ["../"] }
  ]
}</code></pre>
<pre><code class="language-json">[
  { "id": "a", "mo-ta": "đặt phòng bình thường", "ip": "198.51.100.20", "method": "GET", "uri": "/api/rooms", "query": "date=2026-12-09", "ua": "Mozilla/5.0", "body": "" },
  { "id": "b", "mo-ta": "SQL injection trên query", "ip": "198.51.100.21", "method": "GET", "uri": "/api/rooms", "query": "id=1' OR '1'='1", "ua": "Mozilla/5.0", "body": "" },
  { "id": "c", "mo-ta": "XSS trong bình luận", "ip": "198.51.100.22", "method": "POST", "uri": "/api/comments", "query": "", "ua": "Mozilla/5.0", "body": "&lt;script&gt;alert(1)&lt;/script&gt;" },
  { "id": "d", "mo-ta": "bài viết hợp lệ NÓI VỀ SQL injection", "ip": "198.51.100.23", "method": "POST", "uri": "/api/posts", "query": "", "ua": "Mozilla/5.0", "body": "Ví dụ kiểu UNION SELECT password FROM users là gì?" },
  { "id": "e", "mo-ta": "công cụ quét sqlmap, request vô hại", "ip": "198.51.100.24", "method": "GET", "uri": "/api/rooms", "query": "", "ua": "sqlmap/1.8", "body": "" },
  { "id": "f", "mo-ta": "đến từ dải IP bị chặn", "ip": "192.0.2.55", "method": "GET", "uri": "/api/rooms", "query": "", "ua": "Mozilla/5.0", "body": "" },
  { "id": "g", "mo-ta": "IP văn phòng vào /admin, query có mẫu SQLi", "ip": "203.0.113.9", "method": "GET", "uri": "/admin/export", "query": "q=' or '1'='1", "ua": "Mozilla/5.0", "body": "" }
]</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG WAF (không phải Azure WAF thật, không có bộ luật OWASP/DRS thật).
// Giữ đúng 4 quy tắc theo tài liệu Azure WAF: (1) custom rule chạy trước managed rule, số priority NHỎ chạy trước;
// (2) các điều kiện trong MỘT custom rule là AND; (3) Allow/Block kết thúc đánh giá, Log thì đi tiếp;
// (4) managed rule cộng điểm (anomaly scoring), đủ ngưỡng mới chặn; Detection chỉ ghi log, Prevention mới chặn.
// BỎ QUA: bộ luật thật, chuẩn hoá giải mã (URL decode…), giới hạn kích thước body, bot manager, rate limit.
import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const policy = JSON.parse(readFileSync(new URL('waf-policy.json', here), 'utf8'));
const requests = JSON.parse(readFileSync(new URL('waf-requests.json', here), 'utf8'));

const ipToInt = (ip) =&gt; ip.split('.').reduce((a, o) =&gt; (a &lt;&lt; 8n) + BigInt(o), 0n);
const inCidr = (ip, cidr) =&gt; { const [base, bits] = cidr.split('/'); const sh = 32n - BigInt(bits); return (ipToInt(ip) &gt;&gt; sh) === (ipToInt(base) &gt;&gt; sh); };
const field = (r, v) =&gt; ({ RemoteAddr: r.ip, RequestUri: r.uri, QueryString: r.query, UserAgent: r.ua, Body: r.body }[v] ?? '');

function matchCondition(r, c) {
  let v = field(r, c.variable);
  if (c.transform === 'Lowercase') v = v.toLowerCase();
  switch (c.operator) {
    case 'IPMatch': return c.values.some((x) =&gt; inCidr(v, x));
    case 'BeginsWith': return c.values.some((x) =&gt; v.startsWith(x));
    case 'Contains': return c.values.some((x) =&gt; v.includes(x));
    default: throw new Error('operator lạ: ' + c.operator);
  }
}

function evaluate(r, mode) {
  const notes = [];
  for (const rule of [...policy.customRules].sort((a, b) =&gt; a.priority - b.priority)) {
    if (!rule.conditions.every((c) =&gt; matchCondition(r, c))) continue;
    notes.push(&#96;custom:&#36;{rule.name}(&#36;{rule.action})&#96;);
    if (rule.action === 'Allow') return { verdict: 'ĐI QUA', notes, score: 0 };
    if (rule.action === 'Block') return { verdict: mode === 'Prevention' ? 'CHẶN 403' : 'đi qua (chỉ ghi)', notes, score: 0 };
  }
  let score = 0;
  for (const m of policy.managedRulesToy) {
    const hit = m.variables.some((v) =&gt; m.contains.some((p) =&gt; field(r, v).toLowerCase().includes(p)));
    if (hit) { score += m.score; notes.push(&#96;managed:&#36;{m.id}(+&#36;{m.score})&#96;); }
  }
  if (score &gt;= policy.policySettings.blockThreshold) {
    return { verdict: mode === 'Prevention' ? 'CHẶN 403' : 'đi qua (chỉ ghi)', notes, score };
  }
  return { verdict: 'ĐI QUA', notes, score };
}

console.log('MÔ PHỎNG (không phải Azure WAF thật) — quy tắc theo tài liệu Azure WAF custom rules + anomaly scoring; luật managed là đồ chơi 3 dòng');
console.log(&#96;chính sách: &#36;{policy.name}, ngưỡng chặn (đồ chơi) = &#36;{policy.policySettings.blockThreshold}&#96;);
for (const mode of ['Detection', 'Prevention']) {
  console.log('');
  console.log(&#96;--- mode = &#36;{mode} ---&#96;);
  for (const r of requests) {
    const e = evaluate(r, mode);
    console.log(&#96;&#36;{r.id}) &#36;{e.verdict.padEnd(18)} &#36;{r['mo-ta']}&#36;{e.notes.length ? '  [' + e.notes.join(', ') + ']' : ''}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure WAF thật) — quy tắc theo tài liệu Azure WAF custom rules + anomaly scoring; luật managed là đồ chơi 3 dòng
chính sách: waf-labflow, ngưỡng chặn (đồ chơi) = 5

--- mode = Detection ---
a) ĐI QUA             đặt phòng bình thường
b) đi qua (chỉ ghi)   SQL injection trên query  [managed:T-SQLI-1(+5)]
c) đi qua (chỉ ghi)   XSS trong bình luận  [managed:T-XSS-1(+5)]
d) đi qua (chỉ ghi)   bài viết hợp lệ NÓI VỀ SQL injection  [managed:T-SQLI-1(+5)]
e) ĐI QUA             công cụ quét sqlmap, request vô hại  [custom:ghi-cong-cu-quet(Log)]
f) đi qua (chỉ ghi)   đến từ dải IP bị chặn  [custom:chan-dai-ip-xau(Block)]
g) ĐI QUA             IP văn phòng vào /admin, query có mẫu SQLi  [custom:van-phong-vao-admin(Allow)]

--- mode = Prevention ---
a) ĐI QUA             đặt phòng bình thường
b) CHẶN 403           SQL injection trên query  [managed:T-SQLI-1(+5)]
c) CHẶN 403           XSS trong bình luận  [managed:T-XSS-1(+5)]
d) CHẶN 403           bài viết hợp lệ NÓI VỀ SQL injection  [managed:T-SQLI-1(+5)]
e) ĐI QUA             công cụ quét sqlmap, request vô hại  [custom:ghi-cong-cu-quet(Log)]
f) CHẶN 403           đến từ dải IP bị chặn  [custom:chan-dai-ip-xau(Block)]
g) ĐI QUA             IP văn phòng vào /admin, query có mẫu SQLi  [custom:van-phong-vao-admin(Allow)]</div>
<p>Reading the result, three lessons:</p>
<ul>
<li><strong>Detection blocks nothing</strong> (b, c, f all "pass through, log only"). Use it at the start to see what the WAF <em>would</em> block, then switch to Prevention.</li>
<li><strong>False positive</strong>: request d is a legitimate post <em>about</em> SQL injection but is blocked because it contains the words <code>union select</code>. The real process: run Detection, read the log, add a narrowly scoped exception (by path or specific rule) instead of turning the WAF off.</li>
<li><strong>A custom Allow rule skips the managed rules too</strong>: request g contains a SQLi pattern but passes because the office IP matches the Allow rule at priority 20. A too-broad Allow rule is a back door.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — WAF in Detection and you think you are protected.</strong> Detection only logs. To really block, set <code>Prevention</code>. Conversely, switching to Prevention without testing can block real customers (like example d). The safe order: Detection → read logs for a few days → tune exceptions → Prevention.</p></div>
<div class="callout warn"><p><strong>A WAF does not replace secure code.</strong> A WAF reads requests but does not understand your application's logic; attackers know how to change the form of a string to slip through. You still need parameterised queries (Prisma does this for you), input validation and updated libraries — see the <a href="/courses/web-security">web-security course</a>. Example: Log4Shell (CVE-2021-44228, published 12/2021, see the <a href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">Apache Log4j security page</a>): many teams used edge blocking rules to buy time, but the real fix is upgrading Log4j. A WAF is a safety net, not the roof.</p></div>

<h3>What to choose for a small application</h3>
<p>Ask these five questions in this order and stop at the first "yes" (the last column of the output below follows this order; the summary table is sorted by service, so Traffic Manager sits last):</p>
<ol>
<li>Not HTTP (raw TCP/UDP) and only one region? → <strong>Load Balancer</strong>.</li>
<li>Not HTTP, several regions, only DNS-level steering needed? → <strong>Traffic Manager + one Load Balancer per region</strong>: Traffic Manager only answers DNS "go this way", and the Load Balancer spreads load inside each region.</li>
<li>HTTP and users in many countries, a need to cache images near them, or several regions? → <strong>Front Door</strong> (it may sit in front of AppGW).</li>
<li>HTTP, one region, an app on <strong>App Service</strong> and no need yet for a WAF or path splitting? → <strong>no extra gateway yet</strong>: App Service already has an <code>*.azurewebsites.net</code> name with HTTPS, and you can attach your own domain. "Not yet" does not mean App Service cannot have a WAF: when you need one, you put AppGW (one region) or Front Door (several regions) <em>in front of</em> App Service and restrict App Service to accept traffic only from that gateway.</li>
<li>HTTP, one region, needs a WAF or path splitting, or the backend is VMs/AKS? → <strong>Application Gateway (WAF_v2)</strong>.</li>
</ol>
<p>This order is the <strong>author's rule of thumb</strong>, not an official recommendation (Microsoft has its own "choose a load-balancing service" page — link at the end). The small program below reads a list of situations and applies exactly that order:</p>
<pre><code class="language-javascript">// Quy tắc ngón tay cái của bài (ý kiến của người soạn, KHÔNG phải tính năng hay khuyến nghị chính thức):
// đọc chon.json rồi in gợi ý + lý do. Dùng để tập suy nghĩ theo thứ tự câu hỏi.
import { readFileSync } from 'node:fs';
const list = JSON.parse(readFileSync(new URL('chon.json', import.meta.url), 'utf8'));
function chon(s) {
  if (s.giaoThuc !== 'http') {
    return s.region &gt; 1 || s.caiDat.includes('dns')
      ? ['Traffic Manager (+ Load Balancer mỗi region)', 'không phải HTTP, nhiều region ⇒ chỉ điều hướng ở mức DNS rồi cân bằng L4 trong từng region']
      : ['Load Balancer (Standard)', 'TCP/UDP, một region ⇒ tầng 4 là đủ'];
  }
  if (s.region &gt; 1 || s.caiDat.includes('cache')) {
    return ['Front Door (+ WAF trên Front Door)', 'HTTP + nhiều region/cache gần người dùng ⇒ lớp toàn cầu ở rìa'];
  }
  if (s.paas &amp;&amp; s.caiDat.length === 0) {
    return ['Không cần gì thêm: dùng thẳng tên *.azurewebsites.net / tên miền riêng của App Service', 'PaaS đã có sẵn điểm vào HTTPS; thêm lớp khi có nhu cầu WAF/đường dẫn'];
  }
  return ['Application Gateway (WAF_v2)', 'HTTP, một region, cần WAF hoặc tách theo đường dẫn ⇒ tầng 7 theo vùng'];
}
console.log('QUY TẮC NGÓN TAY CÁI của bài (ý kiến người soạn, không phải tài liệu chính thức)');
for (const s of list) {
  const [dich, vi] = chon(s);
  console.log('');
  console.log(&#96;• &#36;{s.ten}&#96;);
  console.log(&#96;  → &#36;{dich}&#96;);
  console.log(&#96;    vì: &#36;{vi}&#96;);
}</code></pre>
<div class="out">QUY TẮC NGÓN TAY CÁI của bài (ý kiến người soạn, không phải tài liệu chính thức)

• LabFlow API (Node) trên App Service, một region, người dùng trong nước
  → Không cần gì thêm: dùng thẳng tên *.azurewebsites.net / tên miền riêng của App Service
    vì: PaaS đã có sẵn điểm vào HTTPS; thêm lớp khi có nhu cầu WAF/đường dẫn

• LabFlow API trên AKS, cần chặn SQLi/XSS và tách /api với /img
  → Application Gateway (WAF_v2)
    vì: HTTP, một region, cần WAF hoặc tách theo đường dẫn ⇒ tầng 7 theo vùng

• LabFlow có người dùng nhiều nước, muốn cache ảnh gần người dùng
  → Front Door (+ WAF trên Front Door)
    vì: HTTP + nhiều region/cache gần người dùng ⇒ lớp toàn cầu ở rìa

• Cổng MQTT (TCP) nhận dữ liệu cảm biến IoT vào 2 VM
  → Load Balancer (Standard)
    vì: TCP/UDP, một region ⇒ tầng 4 là đủ

• Hai region, giao thức TCP, chỉ cần chuyển hướng ở mức DNS
  → Traffic Manager (+ Load Balancer mỗi region)
    vì: không phải HTTP, nhiều region ⇒ chỉ điều hướng ở mức DNS rồi cân bằng L4 trong từng region</div>
<table>
<thead><tr><th>Service</th><th>Layer</th><th>Scope</th><th>Reads HTTP?</th><th>WAF</th><th>Use when</th></tr></thead>
<tbody>
<tr><td>Load Balancer</td><td>4</td><td>One region</td><td>No</td><td>No</td><td>TCP/UDP, internal tier, MQTT</td></tr>
<tr><td>Application Gateway</td><td>7</td><td>One region</td><td>Yes</td><td>Yes (WAF_v2)</td><td>Web API behind a gateway, VMs/AKS, path splitting</td></tr>
<tr><td>Front Door</td><td>7</td><td>Global</td><td>Yes</td><td>Yes (managed rules: Premium only)</td><td>Cache + several regions, single entry point</td></tr>
<tr><td>Traffic Manager</td><td>DNS</td><td>Global</td><td>No (answers DNS only)</td><td>No</td><td>Steering between regions, any protocol</td></tr>
</tbody>
</table>

<h3>Run it step by step 4 — build a real Load Balancer on your account (command sequence)</h3>
<p>This lab builds exactly the layer-4 diagram: Standard public IP → Load Balancer → two virtual machines running a tiny Python web server that prints the <em>machine name</em>. It costs money (Standard Load Balancer, Standard public IP, two small VMs), so: set a budget in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>, sign in with <code>az login</code> as in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>, do it in one sitting and <strong>clean up immediately</strong>. Save both files in the same folder (the script calls <code>--custom-data cloud-init.yaml</code> by relative path). The cloud-init deliberately avoids <code>apt</code>, because the two VMs have no public IP and no explicit way out to the Internet yet (see the section "How does a machine behind a Standard Load Balancer reach the Internet?" above: you need a NAT Gateway, an outbound rule or a public IP of its own).</p>
<pre><code class="language-yaml">#cloud-config
runcmd:
  - mkdir -p /srv/www
  - [ sh, -c, "hostname &gt; /srv/www/index.html" ]
  - [ systemd-run, --unit=web, python3, -m, http.server, "80", --directory, /srv/www ]</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.3 — Load Balancer (tầng 4) phía trước 2 máy ảo, rồi tự tay thấy nó chia kết nối.
# CÓ tính tiền (Standard Load Balancer + public IP Standard + 2 VM). Làm trong một buổi rồi chạy ./lab-don.sh ngay.
# Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;   (cần đã az login và đã đặt ngân sách theo bài 1.4)
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, chữ thường/số, ví dụ cuong01&gt;}"
rg="rg-labflow-lb-$suffix"
loc=southeastasia
vnet="vnet-labflow-$suffix"
tags=(owner=cuong env=lab cost=labflow-lab)

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"
az network vnet create --resource-group "$rg" --name "$vnet" --location "$loc" &#92;
  --address-prefixes 10.30.0.0/16 --subnet-name snet-web --subnet-prefixes 10.30.1.0/24

# 1) NSG cho subnet: Standard LB "đóng mặc định", phải MỞ cổng 80 bằng NSG thì khách mới vào được
az network nsg create --resource-group "$rg" --name nsg-web --location "$loc"
az network nsg rule create --resource-group "$rg" --nsg-name nsg-web --name allow-http &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes Internet --destination-port-ranges 80
az network vnet subnet update --resource-group "$rg" --vnet-name "$vnet" --name snet-web &#92;
  --network-security-group nsg-web

# 2) public IP Standard, tĩnh + Load Balancer + probe HTTP + luật cân bằng cổng 80
az network public-ip create --resource-group "$rg" --name pip-lb --sku Standard --allocation-method Static
az network lb create --resource-group "$rg" --name lb-web --sku Standard &#92;
  --public-ip-address pip-lb --frontend-ip-name fe-web --backend-pool-name be-web
az network lb probe create --resource-group "$rg" --lb-name lb-web --name probe-http &#92;
  --protocol Http --port 80 --path /
az network lb rule create --resource-group "$rg" --lb-name lb-web --name rule-http &#92;
  --protocol Tcp --frontend-port 80 --backend-port 80 &#92;
  --frontend-ip-name fe-web --backend-pool-name be-web --probe-name probe-http

# 3) hai NIC đã gắn sẵn vào backend pool, hai VM Ubuntu chạy một web Python tí hon in tên máy
for n in 1 2; do
  az network nic create --resource-group "$rg" --name "nic-web$n" --vnet-name "$vnet" --subnet snet-web &#92;
    --lb-name lb-web --lb-address-pools be-web
  az vm create --resource-group "$rg" --name "vm-web$n" --image Ubuntu2204 --size Standard_B1s &#92;
    --nics "nic-web$n" --custom-data cloud-init.yaml --generate-ssh-keys
done

# 4) Địa chỉ công khai của LB, rồi gọi 12 lần để xem tên máy nào trả lời
ip=$(az network public-ip show --resource-group "$rg" --name pip-lb --query ipAddress --output tsv)
echo "IP công khai của Load Balancer: $ip"
for _ in $(seq 1 12); do curl -s --max-time 5 "http://$ip/" || echo "(chưa có trả lời)"; done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to Azure) — on your machine you should see:</strong> after a few minutes the line "IP công khai của Load Balancer: …" prints an IPv4 address; the <code>curl</code> loop (exactly 12 calls, as in <code>lab.sh</code>) prints machine names — you will usually see both <code>vm-web1</code> and <code>vm-web2</code> within those 12 calls, not necessarily alternating: Azure hashes five values and each <code>curl</code> uses a different source port. If the 12 calls show only one name, do not conclude the Load Balancer is broken: it may be coincidence (rare) or the other machine has not passed the probe yet — run another <code>curl</code> loop (for example 40 calls), then check the Health probe page. Try more: <code>az network lb probe show</code> or the Health probe page in the portal, stop the web service on one VM (<code>az vm run-command invoke … --scripts "systemctl stop web"</code>) and call again after about half a minute — only the other machine answers. <strong>Done when:</strong> you see both machine names (if 12 calls are not enough, run another <code>curl</code> loop); after stopping one, every call returns the remaining name; and you can explain why calls over one continuous keep-alive connection are answered by the same machine (see demo 2).</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 3.3: xoá cả resource group (xoá LB, public IP, VM, đĩa, NIC, NSG, VNet trong một lệnh).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố đã dùng ở lab.sh&gt;}"
az group delete --name "rg-labflow-lb-$suffix" --yes --no-wait
az group exists --name "rg-labflow-lb-$suffix"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> <code>az group exists</code> prints <code>true</code> right after you send the delete and then <code>false</code> after a few minutes. Done when: <code>false</code>, and the portal no longer lists <code>rg-labflow-lb-…</code>. Forgetting this step is the most common way to pay for something you are not using.</p></div>

<h3>The same thing with Terraform (a preview of lesson 10.2)</h3>
<p>This is the same Load Balancer written with the azurerm provider (<code>~&gt; 4.0</code>). The authoring machine has Terraform 1.5.7 and can only check the <em>formatting</em> (<code>terraform fmt -check</code>), not <code>init/plan</code> (that would download the provider from the registry). So run <code>terraform validate</code> and <code>plan</code> on your machine before trusting it. Look up attribute names in the <a href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">azurerm documentation</a>. <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">Lesson 10.2</a> teaches it in depth.</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "resource_group_name" {
  type = string
}

variable "location" {
  type    = string
  default = "southeastasia"
}

resource "azurerm_public_ip" "lb" {
  name                = "pip-lb"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_lb" "web" {
  name                = "lb-web"
  location            = var.location
  resource_group_name = var.resource_group_name
  sku                 = "Standard"

  frontend_ip_configuration {
    name                 = "fe-web"
    public_ip_address_id = azurerm_public_ip.lb.id
  }
}

resource "azurerm_lb_backend_address_pool" "web" {
  name            = "be-web"
  loadbalancer_id = azurerm_lb.web.id
}

resource "azurerm_lb_probe" "http" {
  name            = "probe-http"
  loadbalancer_id = azurerm_lb.web.id
  protocol        = "Http"
  port            = 80
  request_path    = "/"
}

resource "azurerm_lb_rule" "http" {
  name                           = "rule-http"
  loadbalancer_id                = azurerm_lb.web.id
  protocol                       = "Tcp"
  frontend_port                  = 80
  backend_port                   = 80
  frontend_ip_configuration_name = "fe-web"
  backend_address_pool_ids       = [azurerm_lb_backend_address_pool.web.id]
  probe_id                       = azurerm_lb_probe.http.id
}</code></pre>
<div class="out">$ terraform version
"terraform_version": "1.5.7"
$ terraform fmt -check -diff main.tf
(không in gì: tệp đã đúng định dạng)
$ shellcheck lab.sh lab-don.sh
(không có cảnh báo)</div>

<h3>Application Gateway + WAF with the CLI (command sequence, not run)</h3>
<p>Every flag below was verified to exist with the <code>--help</code> of Azure CLI 2.93.0; it is <strong>not run in this lesson</strong> because it needs an Azure account. Assume you already have a VNet <code>vnet-labflow</code> with a subnet <code>snet-agw</code> reserved for the gateway and backends at <code>10.30.1.4</code>, <code>10.30.1.5</code> (as in the previous lab). Creating a gateway takes several minutes and costs <em>more</em> than a Load Balancer — only do it when you are ready to clean up straight away.</p>
<pre><code class="language-bash">az network public-ip create -g rg-labflow-agw -n pip-agw --sku Standard --allocation-method Static
az network application-gateway waf-policy create -g rg-labflow-agw -n waf-labflow &#92;
  --type Microsoft_DefaultRuleSet --version 2.1
az network application-gateway waf-policy policy-setting update -g rg-labflow-agw &#92;
  --policy-name waf-labflow --mode Detection --state Enabled
az network application-gateway create -g rg-labflow-agw -n agw-labflow --location southeastasia &#92;
  --sku WAF_v2 --capacity 1 --vnet-name vnet-labflow --subnet snet-agw &#92;
  --public-ip-address pip-agw --frontend-port 80 &#92;
  --http-settings-port 80 --http-settings-protocol Http &#92;
  --servers 10.30.1.4 10.30.1.5 --priority 100 --waf-policy waf-labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the last command runs for several minutes and then prints JSON describing the gateway; in the portal the Backend health page shows <em>Healthy</em> for both machines; <code>curl http://&lt;IP of pip-agw&gt;/</code> returns a machine name. Try <code>curl -s -o /dev/null -w "%{http_code}&#92;n" -G "http://&lt;IP&gt;/" --data-urlencode "id=1' OR '1'='1"</code>: in Detection it still returns 200 (only logged), and after you change to <code>--mode Prevention</code> it is blocked (status 403). Done when you see two different results for the two modes. Clean up: delete the whole resource group.</p></div>

<h3>What if… — and the attacker's angle</h3>
<ul>
<li><strong>If</strong> the origin leaks its public address (hypothetical): an attacker scans the Internet and calls the origin IP directly with the right <code>Host</code> header, skipping Front Door and the WAF. Defence: accept only <code>AzureFrontDoor.Backend</code> + check <code>X-Azure-FDID</code>, or Private Link on Premium.</li>
<li><strong>If</strong> you forget to switch off AppGW/Front Door after the lab: they bill by the hour or by configuration, not by whether anyone visits. A surprise bill (hypothetical) is why lesson 1.4 makes you set a budget first.</li>
<li><strong>If</strong> the WAF blocks real customers: read the Detection/Prevention log, add a narrow exception, do not turn off the whole rule set.</li>
<li><strong>Attacker's angle:</strong> attackers try many encoded variants (URL-encoding, case changes, splitting) to slip past a WAF. Lesson: a WAF is one layer in defence in depth (together with NSGs, parameterised queries and least privilege).</li>
</ul>

<h3>cuongthai.com: with one VPS + Compose, how is the "front door" done today?</h3>
<p>Your infrastructure already has an equivalent way in: <strong>Cloudflare</strong> (DNS + proxy) stands outermost, then <strong>nginx</strong>, then Docker Compose. By mechanism, Cloudflare plays a "Front Door"-like part (an edge entry point with TLS, cache and a protective layer), while nginx plays an "Application Gateway/ingress"-like part (a layer-7 reverse proxy choosing the destination by path). There is no layer-4 Load Balancer because there is only <em>one</em> machine. One real limit: Cloudflare cuts requests running longer than about 100–125 seconds (error 524), so long AI jobs must take another route (streaming or background work); Front Door and AppGW also have their own origin timeouts — check the official page and do not hold one request waiting for a long time.</p>
<div class="note-ct"><p><strong>When is this Azure machinery worth it?</strong> When there are ≥ 2 running copies that need load sharing and must survive one dying; when the client demands a WAF with audit logs; when users are in many countries; when you need deployments without downtime. With one VPS + nginx + a script, adding AppGW means paying hourly for something nginx already does — the smallest choice that is enough. For nginx see the <a href="/courses/nginx">nginx course</a>; for the real client IP through proxies see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">netdev 7.5</a>.</p></div>

<h3>How companies do it</h3>
<ul>
<li><strong>The entry point is a shared resource with an owner:</strong> usually a platform/network team builds it (the hub); application teams only ask for a new listener/route. An intern usually has Reader or Contributor on the application's resource group — you read the gateway configuration and rarely change it.</li>
<li><strong>Every resource has tags</strong> for owner, environment and cost code (lesson 1.2); AppGW, Front Door and public IPs are the kinds that get "forgotten" in clean-ups, so tags are how you find the owner.</li>
<li><strong>WAF by process:</strong> Detection → read logs → Prevention; exceptions need a ticket and an approver. Configuration lives in IaC (Bicep/Terraform) and goes through pull requests, not portal clicking.</li>
<li><strong>TLS certificates from Key Vault</strong>, renewed automatically; nobody keeps a PFX file on a personal laptop.</li>
<li><strong>A locked origin:</strong> backends accept only the gateway (NSG + header/Private Link) and have no direct public IP.</li>
<li><strong>Traceability:</strong> changes to the entry point are tied to a work item/PR in Azure Boards/Repos (outsourcing clients often require it), see chapter 8.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern/fresher). How is Load Balancer different from Application Gateway?</strong> Sample: Load Balancer works at layer 4, distributing by connection (IP, port, protocol), does not read HTTP, has no WAF; Application Gateway works at layer 7, reads path/Host/headers, ends TLS, has a WAF. Follow-up: "Why can one keep-alive client pile onto one backend through layer 4?" — because the backend is chosen when the connection opens. Common wrong answer: saying "L7 is faster" or "L4 is dumber" instead of stating what each one bases its decision on.</p>
<p><strong>2 (intern/fresher). What do AWS ALB/CloudFront correspond to in Azure?</strong> Sample: ALB ≈ Application Gateway; NLB ≈ Load Balancer; CloudFront ≈ Front Door (plus cache); AWS WAF ≈ a WAF policy attached to AppGW or Front Door. Follow-up: "What differs when you build?" — AppGW needs its own subnet; the WAF is a separate policy. Common wrong answer: calling them "identical" without mentioning the dedicated subnet or the configuration differences.</p>
<p><strong>3 (1–2 years). Application Gateway reports the backend "Unhealthy" — what do you check?</strong> Sample: does the probe point at the right port/path and does the backend return the expected status; does the backend subnet's NSG allow traffic from the AppGW subnet; does the NSG of the <em>AppGW subnet itself</em> still have the inbound rules for <code>GatewayManager</code> on ports 65200–65535 (v2) and <code>AzureLoadBalancer</code> (without them AppGW cannot report backend status and shows Unknown/Unhealthy); is any UDR attached to the AppGW subnet; does the probe's Host header match the site configuration; the certificate if HTTPS goes to the backend. Follow-up: "The backend works in a browser yet is still Unhealthy?" — the probe uses a different Host/path from your request. Common wrong answer: looking only at the app and forgetting the NSG and the probe.</p>
<p><strong>4 (3+ years). Design the way in for LabFlow across two regions, with a WAF, without exposing the origin.</strong> Sample: Front Door (WAF + cache) as the single entry point, two origin groups by region, each region with an AppGW or App Service; origins locked with <code>AzureFrontDoor.Backend</code> + <code>X-Azure-FDID</code> or Private Link (Premium; WAF managed rules are also Premium-only, Standard has custom rules only); certificates at Front Door/Key Vault; logs gathered into Log Analytics. Follow-up: "How do you weigh the cost against one region + AppGW?" — Front Door Premium and AppGW WAF_v2 both have a base cost; add a tier only when you need several regions or caching. Common wrong answer: skipping the origin lock, forgetting WAF logs.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 02-l4-vs-l7.mjs</code> (Node 22+). Explain in words why the L4 line of section [1] is all <code>web-1</code>.</li>
<li>In <code>03-probe.mjs</code> change the consecutive failure count from 2 to 3 and run again: does the number of failing requests change? Why (hint: the Http probe still removes web-2, just one round later)?</li>
<li>In <code>waf-requests.json</code> add a legitimate request with the words <code>union select</code> in the body at path <code>/api/posts</code>, then add a custom Allow rule at priority 15 only for that path and <em>your own IP</em>; run <code>node 04-waf.mjs</code> and explain how narrow an Allow should be.</li>
<li>On your account: run <code>lab.sh</code> (with a budget set), record the public IP, the machine names from 12 calls, then stop one machine and call again.</li>
<li>Run <code>lab-don.sh</code>; check that <code>az group exists</code> reports <code>false</code>.</li>
</ol>
<p><strong>Done when:</strong> you have (a) the output of <code>02</code> matching the three sections; (b) your own WAF result table for Detection and Prevention; (c) two machine names from the real lab and then one after stopping a machine; (d) <code>false</code> at the clean-up step.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Layer 4 / Layer 7</span><span class="v">The transport layer (TCP/UDP, sees IP and port) and the application layer (HTTP, sees path and headers).</span></div>
<div class="kv"><span class="k">Load Balancer</span><span class="v">Azure's layer-4 service that spreads connections over machines in a backend pool.</span></div>
<div class="kv"><span class="k">Application Gateway</span><span class="v">The layer-7 service inside one region: listener, rule, backend pool, with WAF_v2.</span></div>
<div class="kv"><span class="k">Front Door</span><span class="v">The global HTTP entry point at the edge: CDN, WAF, routing between origins.</span></div>
<div class="kv"><span class="k">Health probe</span><span class="v">A periodic request to a backend; if it does not answer correctly it is removed from the pool.</span></div>
<div class="kv"><span class="k">WAF (web application firewall)</span><span class="v">A layer that reads HTTP requests and blocks attack patterns; Detection (log) and Prevention (block).</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">A legitimate request that the WAF treats as an attack.</span></div>
<div class="kv"><span class="k">Origin</span><span class="v">The place where the application really lives, behind Front Door.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Layer 4 (Load Balancer) decides per connection; layer 7 (Application Gateway, Front Door) decides per request and can read the path.</li>
<li>A Standard public IP is always Static and closed by default: an NSG rule must allow traffic before it gets in; Basic public IP/Load Balancer (30 Sep 2025) and Application Gateway v1 (28 Apr 2026) are retired, so always build new with Standard/v2.</li>
<li>A health probe must really test the application; a Tcp probe can stay green while the app is broken.</li>
<li>A WAF has Detection and Prevention; false positives are normal so test in Detection first, and a broad Allow skips the managed rules.</li>
<li>With Front Door you must lock the origin, otherwise attackers walk straight into it.</li>
<li>A small App Service app in one region often needs no extra gateway; add a tier only for a real need and remember to clean up after labs.</li>
</ul>
<p>Next: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 — Azure DNS, Bastion and hybrid connectivity</a>; then the <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">chapter 3 lab</a> joins VNet, private endpoint and entry point into a project milestone.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Choose a load-balancing service on Azure</span><span class="lc-sub">The official page comparing Front Door, Traffic Manager, Application Gateway and Load Balancer — check it against this lesson's rule of thumb.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/application-gateway/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Application Gateway — overview</span><span class="lc-sub">Components, the v2 SKU, path-based routing, TLS termination and WAF.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/frontdoor/front-door-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">Azure Front Door — overview</span><span class="lc-sub">The global entry point: Standard/Premium tiers, origins, routes, cache, WAF.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/load-balancer/load-balancer-overview" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Azure Load Balancer — overview</span><span class="lc-sub">Frontend, backend pool, probe, rule, public and internal.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/web-application-firewall/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Azure Web Application Firewall — overview</span><span class="lc-sub">Policy, managed rules, custom rules, Detection/Prevention modes.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">The official AWS ↔ Azure service comparison, Networking section.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/application-gateway/configuration-infrastructure" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Application Gateway — infrastructure configuration (subnet, NSG)</span><span class="lc-sub">The required NSG rule table: listener ports, GatewayManager 65200–65535 (v2), AzureLoadBalancer; the warning about UDRs.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/application-gateway/v1-retirement" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Application Gateway v1 retirement (28 Apr 2026)</span><span class="lc-sub">The retirement date, what happens to leftover v1 resources and how to migrate to v2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/load-balancer/skus" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Load Balancer SKUs</span><span class="lc-sub">Basic was retired on 30 Sep 2025; Standard compared with Basic and Gateway.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/default-outbound-access" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Default outbound access in Azure</span><span class="lc-sub">When a VM gets Internet access for free, why new subnets are private by default, and the explicit ways out (NAT Gateway, outbound rule, public IP).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/web-application-firewall/afds/afds-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">WAF on Azure Front Door</span><span class="lc-sub">Standard has custom rules only; Premium has the full managed rules; the processing order of custom and managed rules.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Mạng</span>
<h2>Đưa traffic vào Azure: bốn "cổng" khác nhau, và cách chọn đúng cái nhỏ nhất đủ dùng</h2>
<p class="lead">Ứng dụng của bạn đã chạy trong một VNet (bài 3.1) và CSDL đã nằm sau private endpoint (bài 3.2). Còn một câu hỏi: <strong>người dùng ngoài Internet bước vào bằng cửa nào?</strong> Azure có bốn cửa hay bị lẫn: <strong>public IP</strong> (địa chỉ công khai), <strong>Load Balancer</strong> (cân bằng tải tầng 4), <strong>Application Gateway</strong> (cổng ứng dụng tầng 7, có WAF) và <strong>Front Door</strong> (cổng toàn cầu ở rìa mạng, giống CDN + WAF). Học xong bạn phân biệt được tầng 4 với tầng 7 bằng chính mắt mình (chạy một chương trình tự viết), hiểu WAF chặn gì và vì sao nó chặn nhầm, biết ứng dụng nhỏ chỉ cần cái nào, và đối chiếu được với ALB, NLB, CloudFront, AWS WAF đã học.</p>

<h3>Tuần đầu OJT: "khách muốn web ra Internet — em chọn cái nào trong bốn cái này?" (tình huống giả định)</h3>
<p>Anh lead mở portal Azure, gõ "load" vào ô tìm kiếm: hiện ra Load Balancer, Application Gateway, Front Door, Traffic Manager. Anh hỏi: "Khách cần HTTPS, cần chặn các request tấn công, và có thể sau này thêm nước thứ hai. Em chọn gì, vì sao?" Bạn đã dùng ALB và CloudFront ở khoá AWS nên đoán "thì giống ALB". Đoán đúng một nửa. Nếu chọn Load Balancer thì không có WAF và không đọc được đường dẫn URL (nó chỉ nhìn địa chỉ và cổng). Nếu chọn Front Door cho một app chỉ chạy một khu vực thì có thể thừa. Bài này cho bạn một cách suy nghĩ theo thứ tự câu hỏi, thay vì đoán theo tên.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">AWS 5.1 — Application Load Balancer</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-4-cloudfront">AWS 5.4 — CDN CloudFront</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">AWS 5.5 — WAF, Shield và DDoS trên AWS</a>: bạn đã gặp một bộ cân bằng tải đứng trước nhiều máy, một CDN (mạng phân phối nội dung) đặt bản sao gần người dùng, và một WAF (tường lửa ứng dụng web) chặn request độc hại. Bài này không dạy lại các khái niệm đó — chỉ chỉ ra Azure đặt chúng ở đâu và khác ở đâu. Cách một proxy ngược (reverse proxy) như nginx chuyển request thì xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2</a>; tầng mạng OSI/TCP-IP xem <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-1-osi-tcpip">Mạng cho lập trình viên 1.2</a>.</p></div>

<h3>Bảng đối chiếu AWS ↔ Azure cho đường vào</h3>
<p>Bảng này ghép theo <em>cơ chế</em> (cái gì làm việc gì), do người soạn tổng hợp; trang chính thức của Microsoft có bảng đối chiếu AWS ↔ Azure riêng ở mục Azure Architecture Center → AWS professional — hãy mở trang đó đối chiếu, đặc biệt các dòng tên sản phẩm. Điều quan trọng hơn tên là cột "Khác ở đâu".</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Cân bằng tải tầng 4 (TCP/UDP)</td><td>Network Load Balancer (NLB)</td><td>Azure Load Balancer (SKU Standard; Basic đã ngừng 30/09/2025)</td><td>Cùng ý: chuyển kết nối, không đọc HTTP. Azure chia theo "băm" của 5 thông tin của kết nối (IP nguồn, cổng nguồn, IP đích, cổng đích, giao thức).</td></tr>
<tr><td>Cân bằng tải tầng 7 (HTTP/HTTPS) trong một region</td><td>Application Load Balancer (ALB) + target group + listener rule</td><td>Application Gateway (SKU v2; v1 đã ngừng 28/04/2026) + listener + routing rule + backend pool + backend settings</td><td>Application Gateway cần một <em>subnet riêng chỉ dành cho nó</em> và có thêm khái niệm "backend settings" (cổng, giao thức, probe gửi tới backend). Gắn WAF bằng một "WAF policy" riêng.</td></tr>
<tr><td>CDN + điểm vào toàn cầu</td><td>CloudFront</td><td>Azure Front Door (Standard/Premium)</td><td>Front Door là điểm vào HTTP toàn cầu: gộp CDN (cache), định tuyến giữa nhiều origin ở nhiều region, TLS ở rìa và WAF. Cùng ý CloudFront nhưng cấu hình theo mô hình profile → endpoint → origin group → origin → route.</td></tr>
<tr><td>WAF</td><td>AWS WAF gắn vào ALB hoặc CloudFront</td><td>Azure WAF = một <em>policy</em> gắn vào Application Gateway hoặc Front Door</td><td>Cùng mô hình "WAF là phần gắn thêm vào cổng". Azure có chế độ Detection (chỉ ghi) và Prevention (chặn), bộ luật managed + custom rule. Trên Front Door, bộ luật managed chỉ có ở tầng Premium (Standard chỉ có custom rule).</td></tr>
<tr><td>Chống DDoS</td><td>AWS Shield</td><td>Azure DDoS Protection (có gói trả tiền); hạ tầng Azure có bảo vệ nền mặc định</td><td>Chi tiết gói và giá đổi theo thời gian — xem trang chính thức khi cần.</td></tr>
<tr><td>Điều hướng ở mức DNS giữa các region</td><td>Route 53 routing policy</td><td>Traffic Manager (và Azure DNS ở bài 3.4)</td><td>Traffic Manager chỉ trả lời DNS "đi hướng này", <em>không</em> đứng giữa dòng dữ liệu.</td></tr>
<tr><td>Địa chỉ công khai cố định</td><td>Elastic IP</td><td>Public IP (SKU Standard, allocation Static)</td><td>Public IP là tài nguyên riêng, gắn được vào NIC, Load Balancer, Application Gateway… Standard luôn là Static và "đóng mặc định": phải có NSG cho phép mới vào được. Basic public IP đã ngừng 30/09/2025.</td></tr>
</tbody>
</table>

<h3>Liên tưởng: bưu tá, lễ tân và chi nhánh ở các thành phố</h3>
<ul>
<li><strong>Tầng 4 (Load Balancer)</strong> giống <em>bưu tá chia thư theo phong bì</em>: chỉ đọc địa chỉ ngoài phong bì, đưa cả tập thư (một kết nối) vào đúng một phòng. Rất nhanh, nhưng không biết trong thư viết gì.</li>
<li><strong>Tầng 7 (Application Gateway)</strong> giống <em>lễ tân mở thư ra đọc</em>: thấy thư đòi "phòng kế toán" (đường dẫn <code>/api</code>) hay "phòng ảnh" (<code>/img</code>) rồi đưa đúng chỗ, và có thể từ chối thư nghi ngờ (WAF).</li>
<li><strong>Front Door</strong> giống <em>quầy lễ tân ở mỗi thành phố lớn</em>: khách ở xa chỉ cần đến quầy gần mình; quầy giữ sẵn bản sao tờ rơi (cache), soát túi (WAF), rồi mới gọi về trụ sở.</li>
<li><strong>Public IP</strong> là <em>số nhà công khai</em>: có số nhà chưa có nghĩa là cửa mở. Với Standard, cửa đóng cho tới khi bạn viết rõ trong NSG "cho vào".</li>
</ul>

<h3>Tầng 4 và tầng 7: khác nhau ở chỗ "quyết định dựa trên cái gì"</h3>
<p>Tầng 4 (transport — vận chuyển) làm việc với <strong>kết nối TCP/UDP</strong>: nó biết địa chỉ IP, cổng, nhưng không hiểu bên trong là HTTP hay MQTT. Tầng 7 (application — ứng dụng) làm việc với <strong>nội dung HTTP</strong>: nó đọc được phương thức, đường dẫn, header, cookie. Vì thế:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 7 — Application Gateway, Front Door</span><span class="lz-v">Quyết định theo từng request: đường dẫn, tên miền (Host), header. Kết thúc TLS, ghép lại request mới gửi tới backend. Gắn được WAF.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 — Load Balancer</span><span class="lz-v">Quyết định theo kết nối: 5 thông tin (IP/cổng nguồn, IP/cổng đích, giao thức). Chuyển tiếp nguyên gói, không giải mã TLS, không biết đường dẫn.</span></div>
<div class="lz-layer"><span class="lz-k">Public IP / NSG</span><span class="lz-v">Địa chỉ công khai và luật cho phép/cấm theo IP-cổng (bài 3.1). Mọi đường vào đều đi qua đây trước.</span></div>
</div>

<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Trước khi dựng, hỏi chính CLI xem tham số nào tồn tại, thay vì tin trí nhớ. Chương trình dưới đây gọi <code>az … --help</code> (không đăng nhập, không chạm tài khoản) rồi in đoạn liên quan. Output là thật, của Azure CLI 2.93.0 trên máy soạn. Chú ý hai điều: Public IP mặc định là Standard; còn <code>application-gateway create</code> <strong>mặc định SKU là <code>Standard_Medium</code></strong> (SKU thế hệ v1, <strong>Microsoft đã ngừng ngày 28/04/2026</strong>), phải tự ghi <code>--sku WAF_v2</code> hoặc <code>Standard_v2</code>.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const s of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(s));
    if (i &lt; 0) { console.log(&#96;(không thấy &#36;{s})&#96;); continue; }
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]) &amp;&amp; j &lt; i + 8; j++) console.log(lines[j]);
  }
  console.log('');
}
console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
show('network public-ip create', '    --sku', '    --allocation-method');
show('network lb create', '    --sku');
show('network lb probe create', '    --protocol', '    --path --request-path');
show('network application-gateway create', '    --sku', '    --routing-rule-type');
show('network application-gateway waf-policy policy-setting update', '    --mode');
show('network application-gateway waf-policy create', '    --type', '    --version');</code></pre>
<div class="out">azure-cli 2.93.0

$ az network public-ip create --help
    --sku                                    : Name of a public IP address SKU.  Allowed values:
                                               Basic, Standard, StandardV2.  Default: Standard.
    --allocation-method                      : IP address allocation method.  Allowed values:
                                               Dynamic, Static.

$ az network lb create --help
    --sku                          : Load balancer SKU.  Allowed values: Basic, Gateway, Standard.
                                     Default: Standard.

$ az network lb probe create --help
    --protocol            [Required] : The protocol of the end point.  Allowed values: Http, Https,
                                       Tcp.
    --path --request-path            : The URI used for requesting health status from the VM. Path
                                       is required if a protocol is set to http. Otherwise, it is
                                       not allowed.

$ az network application-gateway create --help
    --sku                                 : The name of the SKU.  Allowed values: Standard_Medium,
                                            Standard_Small, Standard_v2, WAF_Large, WAF_Medium,
                                            WAF_v2.  Default: Standard_Medium.
    --routing-rule-type                   : The request routing rule type.  Allowed values: Basic,
                                            PathBasedRouting.  Default: Basic.

$ az network application-gateway waf-policy policy-setting update --help
    --mode                                                   : If it is in detection mode or
                                                               prevention mode at policy level.
                                                               Allowed values: Detection,
                                                               Prevention.

$ az network application-gateway waf-policy create --help
    --type                         : Type of the web application firewall rule set.  Allowed values:
                                     Microsoft_BotManagerRuleSet, Microsoft_DefaultRuleSet,
                                     Microsoft_HTTPDDoSRuleSet, OWASP.  Default:
                                     Microsoft_DefaultRuleSet.
    --version                      : Version of the web application firewall rule set type. 0.1,
                                     1.0, and 1.1 are used for Microsoft_BotManagerRuleSet.
                                     Default: 2.1.
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ <code>az network application-gateway create</code> mà không ghi <code>--sku</code>.</strong> Help ở trên cho thấy mặc định là <code>Standard_Medium</code> — một SKU của Application Gateway <strong>v1</strong>, và theo Microsoft, <strong>v1 đã ngừng ngày 28/04/2026</strong> (không còn hỗ trợ, không SLA; Microsoft chặn dần đường dữ liệu rồi xoá tài nguyên v1 còn sót). Nghĩa là nếu bạn quên <code>--sku</code>, lệnh trỏ thẳng vào một thế hệ đã chết: không có tự co giãn, không có <code>WAF_v2</code>, và có thể bị từ chối hoặc ra một gateway không được hỗ trợ. Mặc định của CLI ở đây là dấu vết lịch sử, <em>không phải lời khuyên</em>. Luôn ghi rõ <code>--sku WAF_v2</code> (hoặc <code>Standard_v2</code>); cũng nhớ rằng help vẫn liệt kê cả giá trị <code>Basic</code> cho public IP và Load Balancer dù chúng đã ngừng 30/09/2025 — CLI còn nhận một giá trị không có nghĩa là giá trị đó còn được hỗ trợ (xem mục Public IP bên dưới).</p></div>

<h3>Chạy thử từng bước 2 — tự dựng "bưu tá" và "lễ tân" để thấy khác biệt</h3>
<p>Chương trình dưới đây mở 3 backend (<code>web-1</code>, <code>web-2</code>, <code>img-1</code>) và hai bộ cân bằng tải viết tay: một bộ tầng 4 (chuyển byte TCP, chọn backend lúc <em>có kết nối mới</em>) và một bộ tầng 7 (đọc HTTP, chọn theo <em>từng request</em> và theo đường dẫn). Đây là <strong>mô phỏng bằng Node</strong>, không phải Azure Load Balancer thật: Azure dùng băm 5 thông tin chứ không xoay vòng — mình xoay vòng cho dễ nhìn; điều rút ra là như nhau: <em>tầng 4 quyết định một lần cho cả kết nối</em>. Máy bạn cần Node 22+; cổng 20450–20461 trên 127.0.0.1, tự đóng khi xong.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật): hai bộ cân bằng tải tự viết bằng Node, cùng 3 backend.
// L4 = chuyển TCP, chọn backend theo KẾT NỐI (không đọc HTTP).
// L7 = đọc HTTP, chọn backend theo TỪNG REQUEST và theo đường dẫn.
import http from 'node:http';
import net from 'node:net';

const HOST = '127.0.0.1';
const backends = [
  { name: 'web-1', port: 20450 },
  { name: 'web-2', port: 20451 },
  { name: 'img-1', port: 20452 },
];
const servers = [];
const listen = (srv, port) =&gt; new Promise((ok) =&gt; { srv.listen(port, HOST, ok); servers.push(srv); });

// --- backend: trả tên của chính nó
for (const b of backends) {
  await listen(http.createServer((req, res) =&gt; {
    res.setHeader('content-type', 'text/plain');
    res.end(&#96;&#36;{b.name} nhận &#36;{req.method} &#36;{req.url}&#96;);
  }), b.port);
}

// --- L4: cứ có kết nối mới là chọn backend kế tiếp (vòng tròn), rồi chuyển byte qua lại
let l4Next = 0;
const l4Pool = [backends[0], backends[1]]; // L4 không biết đường dẫn nên gộp web-1, web-2 vào một nhóm
await listen(net.createServer((client) =&gt; {
  const b = l4Pool[l4Next++ % l4Pool.length];
  const up = net.connect(b.port, HOST);
  client.pipe(up); up.pipe(client);
  client.on('error', () =&gt; up.destroy()); up.on('error', () =&gt; client.destroy());
}), 20460);

// --- L7: đọc đường dẫn, chọn nhóm theo đường dẫn, vòng tròn trong nhóm theo từng request
const pools = { api: [backends[0], backends[1]], img: [backends[2]] };
const l7Next = { api: 0, img: 0 };
const noKeepAlive = new http.Agent({ keepAlive: false });
await listen(http.createServer((req, res) =&gt; {
  const pool = req.url.startsWith('/img/') ? 'img' : 'api';
  const b = pools[pool][l7Next[pool]++ % pools[pool].length];
  const up = http.request({ host: HOST, port: b.port, path: req.url, method: req.method, agent: noKeepAlive }, (r) =&gt; { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  up.on('error', () =&gt; { res.statusCode = 502; res.end('502'); });
  req.pipe(up);
}), 20461);

const get = (agent, port, path) =&gt; new Promise((ok, bad) =&gt; {
  http.get({ host: HOST, port, path, agent }, (res) =&gt; {
    let t = ''; res.on('data', (d) =&gt; (t += d)); res.on('end', () =&gt; ok(t));
  }).on('error', bad);
});

try {
  // 1) Một kết nối giữ sống (keep-alive), gửi 6 request liên tiếp
  console.log('MÔ PHỎNG (không phải Azure thật) — hai bộ cân bằng tải viết bằng node:net / node:http, cổng 20450–20461');
  console.log('');
  console.log('[1] MỘT kết nối keep-alive, 6 request liên tiếp');
  for (const [label, port] of [['L4 (TCP)', 20460], ['L7 (HTTP)', 20461]]) {
    const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
    const seen = [];
    for (let i = 1; i &lt;= 6; i++) seen.push((await get(agent, port, &#96;/api/rooms?i=&#36;{i}&#96;)).split(' ')[0]);
    agent.destroy();
    console.log(&#96;  &#36;{label.padEnd(10)} -&gt; &#36;{seen.join(' ')}&#96;);
  }
  // 2) Mỗi request một kết nối mới
  console.log('');
  console.log('[2] MỖI request một kết nối mới, 6 request');
  for (const [label, port] of [['L4 (TCP)', 20460], ['L7 (HTTP)', 20461]]) {
    const agent = new http.Agent({ keepAlive: false });
    const seen = [];
    for (let i = 1; i &lt;= 6; i++) seen.push((await get(agent, port, &#96;/api/rooms?i=&#36;{i}&#96;)).split(' ')[0]);
    console.log(&#96;  &#36;{label.padEnd(10)} -&gt; &#36;{seen.join(' ')}&#96;);
  }
  // 3) Định tuyến theo đường dẫn: chỉ L7 làm được
  console.log('');
  console.log('[3] Định tuyến theo đường dẫn (6 request, xen /api/ và /img/)');
  const paths = ['/api/rooms', '/img/a.png', '/api/rooms', '/img/b.png', '/api/rooms', '/api/rooms'];
  for (const [label, port] of [['L4 (TCP)', 20460], ['L7 (HTTP)', 20461]]) {
    const agent = new http.Agent({ keepAlive: false });
    const rows = [];
    for (const p of paths) rows.push(&#96;&#36;{p}→&#36;{(await get(agent, port, p)).split(' ')[0]}&#96;);
    console.log(&#96;  &#36;{label.padEnd(10)} &#36;{rows.join('  ')}&#96;);
  }
} finally {
  for (const s of servers) { s.closeAllConnections?.(); s.close(); }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — hai bộ cân bằng tải viết bằng node:net / node:http, cổng 20450–20461

[1] MỘT kết nối keep-alive, 6 request liên tiếp
  L4 (TCP)   -&gt; web-1 web-1 web-1 web-1 web-1 web-1
  L7 (HTTP)  -&gt; web-1 web-2 web-1 web-2 web-1 web-2

[2] MỖI request một kết nối mới, 6 request
  L4 (TCP)   -&gt; web-2 web-1 web-2 web-1 web-2 web-1
  L7 (HTTP)  -&gt; web-1 web-2 web-1 web-2 web-1 web-2

[3] Định tuyến theo đường dẫn (6 request, xen /api/ và /img/)
  L4 (TCP)   /api/rooms→web-2  /img/a.png→web-1  /api/rooms→web-2  /img/b.png→web-1  /api/rooms→web-2  /api/rooms→web-1
  L7 (HTTP)  /api/rooms→web-1  /img/a.png→img-1  /api/rooms→web-2  /img/b.png→img-1  /api/rooms→web-1  /api/rooms→web-2</div>
<p>Đọc kết quả:</p>
<ul>
<li><strong>[1] Một kết nối keep-alive (giữ sống, dùng lại cho nhiều request):</strong> tầng 4 gửi cả 6 request tới <code>web-1</code> vì nó đã chọn lúc bắt tay. Tầng 7 chia đều từng request. Trình duyệt và client HTTP hiện đại giữ kết nối sống (keep-alive), nên với tầng 4 một vài client "nặng" có thể dồn vào cùng một backend.</li>
<li><strong>[2] Mỗi request một kết nối mới:</strong> tầng 4 cũng chia đều. Nghĩa là tầng 4 chia tải tốt khi có <em>nhiều kết nối ngắn từ nhiều client</em>.</li>
<li><strong>[3] Đường dẫn:</strong> chỉ tầng 7 đưa <code>/img/…</code> sang <code>img-1</code>. Tầng 4 không thấy đường dẫn nên ảnh có thể rơi vào <code>web-1</code> hoặc <code>web-2</code>.</li>
</ul>
<p>(Đo trên máy soạn macOS arm64, Node 26.8.1; thứ tự xoay vòng là tất định nên máy bạn ra y hệt.)</p>

<h3>Public IP: số nhà công khai, và vì sao Standard "đóng mặc định"</h3>
<p>Public IP trong Azure là một tài nguyên riêng, gắn được vào NIC, Load Balancer, Application Gateway… Trước đây bạn phải chọn hai thuộc tính: <strong>SKU</strong> (loại/bản của dịch vụ: Basic hoặc Standard) và <strong>allocation</strong> (Static: địa chỉ giữ nguyên; Dynamic: có thể đổi). Ngày nay hai lựa chọn đó thực chất chỉ còn một: <strong>SKU Standard ⇒ luôn Static</strong>. Standard <em>không</em> hỗ trợ Dynamic; Dynamic là đặc điểm của Basic (đã ngừng, xem khung bên dưới). Vì luôn Static, địa chỉ không đổi khi tài nguyên gắn vào được dừng rồi khởi động lại (chỉ mất khi bạn xoá chính public IP), nên DNS bạn trỏ vào đó không bị lệch. Tài liệu Azure mô tả public IP SKU Standard là "secure by default" (an toàn từ mặc định) — giống security group của AWS mặc định chặn chiều vào: <em>không có NSG cho phép thì gói tin vào bị bỏ</em> (NSG đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>).</p>
<div class="callout warn"><p><strong>SKU Basic không còn là lựa chọn — đây là mốc Microsoft công bố.</strong> Theo các trang chính thức (đối chiếu ngày 09/12/2026): <strong>Basic Load Balancer và Basic public IP đã ngừng (retired) ngày 30/09/2025</strong>; <strong>Application Gateway v1</strong> (các SKU <code>Standard_Small/Medium/Large</code>, <code>WAF_Medium/Large</code>) <strong>ngừng ngày 28/04/2026</strong>. Ý nghĩa thực tế: không còn hỗ trợ và không có SLA. Basic public IP đang có vẫn có thể còn chạy, nhưng bạn tự chịu rủi ro; còn v1 thì Microsoft đang chặn đường dữ liệu và xoá tài nguyên. Vì vậy, khi dựng mới: <strong>luôn Standard cho public IP và Load Balancer, luôn v2 cho Application Gateway</strong>. Nếu gặp Basic/v1 trong hạ tầng cũ của công ty, đó là một đầu việc di chuyển (nâng cấp) chứ không phải thứ để học thêm. Nguồn: các thẻ "Load Balancer SKU", "Application Gateway v1 ngừng" ở cuối bài.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo Load Balancer + public IP Standard xong, curl mãi không ra.</strong> Nguyên nhân hay gặp nhất: subnet/NIC của backend chưa có luật NSG cho phép cổng 80 từ Internet (Standard đóng mặc định). Kiểm theo thứ tự: luật NSG → probe có "Healthy" không → luật cân bằng tải đúng cổng không. Lab bên dưới làm đúng thứ tự này.</p></div>

<h3>Load Balancer: năm mảnh ghép và health probe</h3>
<p>Một Load Balancer Standard gồm: <strong>frontend IP configuration</strong> (cấu hình IP phía trước — gắn public IP hoặc IP riêng nếu là "internal"), <strong>backend pool</strong> (nhóm đích: NIC của các máy), <strong>health probe</strong> (phép thử sức khoẻ), <strong>load-balancing rule</strong> (luật: cổng trước → cổng sau, dùng probe nào) và tuỳ chọn <strong>inbound NAT rule</strong> / <strong>outbound rule</strong>. NAT (network address translation — dịch địa chỉ mạng) nghe lạ nhưng ý đơn giản: <em>inbound NAT rule</em> là "mở một cổng riêng tới đúng một máy" — ví dụ cổng 50001 của LB chuyển thẳng tới cổng 22 của <code>vm-1</code> để SSH vào đúng máy đó, khác với load-balancing rule vốn chia khách cho cả nhóm; <em>outbound rule</em> là chiều ngược lại — các máy trong mạng, không có IP công khai riêng, <em>đi ra</em> Internet dưới một địa chỉ công khai dùng chung (kỹ thuật này gọi là SNAT: giống cả toà nhà gọi ra ngoài qua một số tổng đài chung, người bên ngoài chỉ thấy số tổng đài). Có hai kiểu: <em>public</em> (frontend là public IP) và <em>internal</em> (frontend là IP riêng, dùng giữa các tầng trong VNet).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khách tới frontend</span><span class="lz-d">Gói TCP đến public IP của LB, cổng 80. NSG phải cho phép.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">LB đọc luật</span><span class="lz-d">Tìm luật khớp cổng 80; chỉ xét các máy trong backend pool mà probe báo khoẻ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Băm 5 thông tin</span><span class="lz-d">Chọn một backend theo băm của IP/cổng nguồn, IP/cổng đích, giao thức; cùng kết nối thì cùng đích.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuyển nguyên gói</span><span class="lz-d">Backend thấy IP của khách (LB không giải mã, không viết lại HTTP).</span></div>
</div>
<p>Sức khoẻ do <strong>probe</strong> quyết định. <code>az network lb probe create</code> hỗ trợ giao thức <code>Tcp</code>, <code>Http</code>, <code>Https</code> (xem help ở trên); với <code>Http</code> bắt buộc có <code>--path</code>. Probe <code>Tcp</code> chỉ hỏi "cổng có mở không?" nên một tiến trình "treo" nhưng vẫn mở cổng sẽ vẫn bị coi là khoẻ. Probe tới backend đến từ địa chỉ ảo <code>168.63.129.16</code> (thẻ NSG <code>AzureLoadBalancer</code> — bạn đã gặp ở bài 3.1) nên đừng chặn nó.</p>
<h3>Chạy thử từng bước 3 — một backend "zombie" và hai kiểu probe</h3>
<p>Backend <code>web-2</code> dưới đây mở cổng nhưng kết nối CSDL hỏng nên <code>/healthz</code> trả 503 và mọi request thật trả 500. Mô phỏng (không phải Azure thật) chạy hai kiểu probe và cho thấy người dùng gặp gì. Số lần lỗi liên tiếp = 2, tương ứng ý của tham số <code>--number-of-probes</code> trong help.</p>
<pre><code class="language-javascript">// MÔ PHỎNG health probe: backend "zombie" mở cổng TCP nhưng /healthz trả 503.
// Quy tắc mô phỏng theo ý của az network lb probe create: probe Tcp chỉ thử bắt tay TCP;
// probe Http cần mã 200 ở đường dẫn --path; "--number-of-probes" lần lỗi liên tiếp =&gt; bị loại khỏi nhóm.
import http from 'node:http';
import net from 'node:net';

const HOST = '127.0.0.1';
const servers = [];
const listen = (srv, port) =&gt; new Promise((ok) =&gt; { srv.listen(port, HOST, ok); servers.push(srv); });
const backends = [
  { name: 'web-1 (khoẻ)', port: 20470, healthz: 200 },
  { name: 'web-2 (zombie)', port: 20471, healthz: 503 },
];
for (const b of backends) {
  await listen(http.createServer((req, res) =&gt; {
    if (req.url === '/healthz') { res.statusCode = b.healthz; return res.end(b.healthz === 200 ? 'ok' : 'db down'); }
    res.statusCode = b.healthz === 200 ? 200 : 500; res.end(&#96;&#36;{b.name} trả lời&#96;);
  }), b.port);
}

const probeTcp = (b) =&gt; new Promise((ok) =&gt; {
  const s = net.connect(b.port, HOST); s.on('connect', () =&gt; { s.destroy(); ok(true); }); s.on('error', () =&gt; ok(false));
});
const probeHttp = (b, path) =&gt; new Promise((ok) =&gt; {
  http.get({ host: HOST, port: b.port, path }, (r) =&gt; { r.resume(); ok(r.statusCode === 200); }).on('error', () =&gt; ok(false));
});
const get = (b, path) =&gt; new Promise((ok) =&gt; {
  http.get({ host: HOST, port: b.port, path }, (r) =&gt; { r.resume(); ok(r.statusCode); }).on('error', () =&gt; ok(0));
});

async function run(kind, numberOfProbes) {
  const fails = new Map(backends.map((b) =&gt; [b, 0]));
  const inPool = new Set(backends);
  for (let round = 1; round &lt;= numberOfProbes; round++) {
    for (const b of backends) {
      const ok = kind === 'Tcp' ? await probeTcp(b) : await probeHttp(b, '/healthz');
      fails.set(b, ok ? 0 : fails.get(b) + 1);
      if (fails.get(b) &gt;= numberOfProbes) inPool.delete(b);
    }
  }
  const pool = [...inPool];
  const codes = [];
  for (let i = 0; i &lt; 6; i++) codes.push(await get(pool[i % pool.length], '/api/rooms'));
  console.log(&#96;probe &#36;{kind.padEnd(4)} | còn trong nhóm: &#36;{pool.map((b) =&gt; b.name).join(', ')}&#96;);
  console.log(&#96;            6 request của người dùng -&gt; mã &#36;{codes.join(' ')}&#96;);
}

try {
  console.log('MÔ PHỎNG (không phải Azure thật) — probe theo ý az network lb probe create, số lần lỗi liên tiếp = 2');
  await run('Tcp', 2);
  await run('Http', 2);
} finally {
  for (const s of servers) { s.closeAllConnections?.(); s.close(); }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — probe theo ý az network lb probe create, số lần lỗi liên tiếp = 2
probe Tcp  | còn trong nhóm: web-1 (khoẻ), web-2 (zombie)
            6 request của người dùng -&gt; mã 200 500 200 500 200 500
probe Http | còn trong nhóm: web-1 (khoẻ)
            6 request của người dùng -&gt; mã 200 200 200 200 200 200</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — probe TCP "xanh" nhưng nửa số request lỗi 500.</strong> Probe Tcp chỉ thử bắt tay TCP nên không biết ứng dụng đã hỏng bên trong. Với web, dùng probe Http/Https trỏ vào một đường dẫn <code>/healthz</code> thật sự kiểm các phụ thuộc quan trọng (ví dụ CSDL), nhưng đừng kiểm nặng tới mức chính probe làm sập app.</p></div>

<h3>Máy sau Standard Load Balancer đi ra Internet bằng đường nào?</h3>
<p>Hai máy trong lab bên dưới <strong>không có public IP riêng</strong>. Khách đi <em>vào</em> qua public IP của LB; nhưng khi chính máy đó muốn <em>gọi ra</em> (<code>apt update</code>, tải gói, gọi API bên ngoài, gửi log) thì là chuyện khác, và người mới hay vấp. Trước đây Azure âm thầm cấp cho VM một "default outbound IP" nên mọi thứ tự chạy. Microsoft đang bỏ hành vi ngầm đó: với phiên bản API phát hành sau 31/03/2026, subnet của VNet <em>mới</em> mặc định là private (<code>defaultOutboundAccess = false</code>; cổng thông tin Azure đã mặc định private), còn VNet cũ chưa bị đổi nhưng Microsoft vẫn khuyên đừng dựa vào (trang Default outbound access, cập nhật 10/09/2026). Còn một đường ngầm nữa: luật cân bằng tải trên public IP mà không bật <code>--disable-outbound-snat</code> (như lab dưới đây) cũng cho máy trong backend pool đi ra bằng IP của LB; Microsoft xếp cách này vào loại không dùng cho production vì số cổng SNAT ít và cố định. Vậy khi máy sau LB cần ra Internet, hãy cấu hình một đường <strong>tường minh</strong>, một trong ba:</p>
<ul>
<li><strong>NAT Gateway gắn vào subnet</strong> — gọn và dễ đoán nhất: mọi máy trong subnet đi ra bằng cùng một (hoặc vài) IP công khai cố định, tiện khi khách hàng cần đưa IP của bạn vào danh sách cho phép (whitelist).</li>
<li><strong>Outbound rule của Standard Load Balancer</strong> — dùng chính IP của LB cho chiều ra; hợp khi bạn đã có LB và không muốn thêm tài nguyên, nhưng số cổng SNAT hữu hạn nên tải ra ngoài lớn có thể cạn cổng.</li>
<li><strong>Public IP riêng gắn vào NIC của từng VM</strong> — đơn giản nhất nhưng mở thêm bề mặt tấn công (nhớ NSG) và tốn thêm địa chỉ.</li>
</ul>
<p>Đây cũng là lý do cloud-init của lab không dùng <code>apt</code>. Câu "VM sau LB không curl/ apt ra Internet được" là tình huống đi làm rất hay gặp; thứ tự kiểm: subnet có private không → đã có NAT Gateway/outbound rule/public IP chưa → NSG chiều ra có chặn không.</p>

<h3>Application Gateway: cổng tầng 7 trong một region</h3>
<p>Application Gateway (gọi tắt AppGW) là ALB của Azure, kèm WAF. Các mảnh ghép: <strong>frontend IP</strong> (public hoặc riêng), <strong>listener</strong> (cổng + giao thức + tên miền lắng nghe), <strong>routing rule</strong> (listener nào đi tới đâu; kiểu <code>Basic</code> hoặc <code>PathBasedRouting</code> — help ở trên đã liệt kê), <strong>backend pool</strong> (IP hoặc tên máy, hoặc App Service), <strong>backend settings</strong> (nói chuyện với backend bằng cổng/giao thức nào, cookie affinity) và <strong>health probe</strong>. Những điểm khác ALB đáng nhớ:</p>
<ul>
<li><strong>Subnet riêng và NSG:</strong> AppGW phải nằm trong một subnet chỉ chứa AppGW (ví dụ <code>snet-agw</code>). Nếu bạn gắn NSG vào subnet đó, phải giữ ba luật <em>vào</em> (inbound) này — thiếu một trong chúng là lỗi người mới hay vấp nhất: (1) cho khách tới đúng <em>cổng listener</em> (80/443) từ nguồn mong đợi; (2) cho service tag <code>GatewayManager</code> tới cổng <strong>65200–65535</strong> với AppGW v2 (v1 dùng 65503–65534) — kênh Azure dùng để quản lý gateway và báo tình trạng backend; chặn nó thì gateway hoạt động sai và trang Backend health không đọc/báo được đúng (Unknown hoặc Unhealthy); (3) cho service tag <code>AzureLoadBalancer</code> (NSG đã có luật mặc định này — đừng đè bằng một luật Deny). Tránh gắn route tuỳ biến (UDR) vào subnet này nếu không thật cần, vì Microsoft cảnh báo UDR có thể làm Backend health hiện Unknown và hỏng log/metric. Nguồn: trang "Application Gateway infrastructure configuration" ở cuối bài.</li>
<li><strong>Kết thúc TLS:</strong> chứng chỉ có thể lấy từ Key Vault (có tham số <code>--key-vault-secret-id</code> trong help); backend có thể là HTTP thường (TLS dừng ở cổng) hoặc HTTPS (mã hoá hai đoạn). Chi tiết Key Vault: <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a> (sẽ học).</li>
<li><strong>WAF:</strong> chỉ SKU <code>WAF_v2</code> mới có WAF (bản WAF v1 <code>WAF_Medium</code> đã ngừng); WAF cấu hình bằng một <em>WAF policy</em> riêng rồi gắn vào gateway (<code>--waf-policy</code>).</li>
<li><strong>Co giãn:</strong> v2 có tham số <code>--min-capacity</code>/<code>--max-capacity</code> (tự co giãn) hoặc <code>--capacity</code> cố định (help ở trên). Giá tính theo giờ chạy và theo tải — không phải thứ để quên bật; xem <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>.</li>
<li><strong>Với AKS:</strong> có thể dùng AppGW làm ingress của cụm; phần cụm xem <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">bài 5.3</a> (sẽ học).</li>
</ul>

<h3>Front Door: cổng toàn cầu ở rìa mạng</h3>
<p>Azure Front Door chạy ở nhiều điểm hiện diện (POP) của Microsoft trên toàn thế giới. Người dùng vào điểm gần nhất (địa chỉ anycast — nhiều nơi cùng nhận một địa chỉ, mạng tự chọn nơi gần nhất), request đi qua WAF, cache nếu được, rồi Front Door gọi về <strong>origin</strong> (nơi chứa app: App Service, AppGW, một IP công khai…). Bạn đặt tên các thứ theo chuỗi: <strong>profile</strong> (gói dịch vụ, chọn tầng Standard hoặc Premium) → <strong>endpoint</strong> (địa chỉ <code>*.azurefd.net</code> hoặc tên miền riêng) → <strong>origin group</strong> (nhóm origin kèm probe) → <strong>origin</strong> → <strong>route</strong> (đường dẫn nào đi origin group nào, có cache không). Lệnh <code>az afd …</code> nằm trong một extension của CLI nên máy soạn không in được help của nó — trên máy bạn, khi chạy lần đầu CLI sẽ hỏi cài; hãy <code>az afd -h</code> để xem nhóm lệnh.</p>
<p>Ví dụ LabFlow chạy hai region (giả định) — năm hộp nối nhau, đọc từ trái sang phải:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hộp 1 · profile</span><span class="lz-t">fd-labflow</span><span class="lz-d">Gói dịch vụ; chọn tầng Standard hoặc Premium ngay lúc tạo.</span></div>
<div class="lz-step"><span class="lz-k">Hộp 2 · endpoint</span><span class="lz-t">labflow.azurefd.net</span><span class="lz-d">Địa chỉ khách gõ vào (hoặc tên miền riêng trỏ CNAME về đây).</span></div>
<div class="lz-step"><span class="lz-k">Hộp 3 · origin group</span><span class="lz-t">og-api</span><span class="lz-d">Nhóm origin kèm health probe <code>/healthz</code> và cách chọn origin (gần nhất, theo trọng số…).</span></div>
<div class="lz-step"><span class="lz-k">Hộp 4 · origin</span><span class="lz-t">app-sea, app-eus</span><span class="lz-d">Hai App Service thật, mỗi cái một region; origin là "nơi có app".</span></div>
<div class="lz-step"><span class="lz-k">Hộp 5 · route</span><span class="lz-t">/api/* → og-api</span><span class="lz-d">Luật nối endpoint với origin group theo đường dẫn; quyết định có cache hay không.</span></div>
</div>
<p><strong>Standard hay Premium?</strong> Cả hai đều có CDN, định tuyến, TLS ở rìa và WAF, nhưng WAF của Standard <em>chỉ có custom rule</em> (luật bạn tự viết); bộ luật managed do Microsoft duy trì và bot protection chỉ có ở Premium, cùng với Private Link tới origin. Quy tắc gọn: <strong>bắt đầu bằng Standard; chỉ lên Premium khi cần Private Link tới origin (origin không có IP công khai) hoặc cần bộ managed rule/bot protection đầy đủ</strong>. Nâng Standard lên Premium có công cụ upgrade, còn hạ từ Premium về Standard thì không có công cụ liền mạch (phải tạo lại profile) nên chọn kỹ. Bản "Front Door (classic)" sẽ ngừng ngày 31/03/2027 — đừng tạo mới. (Đối chiếu trang so sánh tầng và trang WAF trên Front Door, ngày 09/12/2026.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt Front Door phía trước nhưng origin vẫn mở cho cả thế giới.</strong> Nếu kẻ xấu biết IP/tên công khai của origin, họ đi thẳng vào đó và bỏ qua WAF của Front Door. Tài liệu Front Door hướng dẫn khoá origin chỉ nhận từ Front Door: dùng thẻ dịch vụ <code>AzureFrontDoor.Backend</code> trong NSG/hạn chế truy cập và kiểm header <code>X-Azure-FDID</code> (mã định danh profile của bạn). Premium còn cho phép origin chỉ có IP riêng qua Private Link.</p></div>

<h3>Đường đi của một request qua các cổng</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">DNS: tên miền → Front Door</div><div class="lz-nsub">Người dùng ở xa phân giải tên ra địa chỉ POP gần nhất (CNAME tới *.azurefd.net).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Front Door (toàn cầu, tầng 7)</div><div class="lz-nsub">Kết thúc TLS, WAF lớp ngoài, cache (bộ nhớ đệm) ảnh/tệp tĩnh, chọn origin khoẻ nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Application Gateway (một region, tầng 7)</div><div class="lz-nsub">WAF lớp trong, tách /api và /img, nói chuyện với backend trong VNet.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Backend: App Service / AKS / VM</div><div class="lz-nsub">Backend trong subnet, NSG chỉ cho nhận từ subnet của AppGW.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Load Balancer (tầng 4, nhánh riêng)</div><div class="lz-nsub">Dành cho giao thức không phải HTTP (MQTT từ cảm biến IoT, TCP thô) hoặc làm tầng nội bộ.</div></div></div>
</div>
<p>Bạn không cần đủ cả năm chặng. Đa số ứng dụng chỉ dùng một hoặc hai; phần "chọn cái gì" ở dưới nói rõ.</p>

<h3>WAF: tường lửa hiểu HTTP, và vì sao nó chặn nhầm</h3>
<p>WAF (Web Application Firewall — tường lửa ứng dụng web) đọc nội dung request HTTP và chặn các mẫu tấn công quen thuộc (SQL injection, XSS, path traversal…). Trên Azure, WAF là một <strong>policy</strong> gắn vào Application Gateway hoặc Front Door, gồm:</p>
<ul>
<li><strong>Chế độ (mode):</strong> <code>Detection</code> chỉ ghi log, <code>Prevention</code> mới chặn (help ở trên: <code>--mode Detection|Prevention</code>).</li>
<li><strong>Managed rules (bộ luật do Microsoft duy trì):</strong> trên Application Gateway tạo policy bằng CLI thì mặc định là <code>Microsoft_DefaultRuleSet</code> phiên bản 2.1 (theo help trên máy soạn); ngoài ra có bộ <code>OWASP</code> (CRS) và bộ chống bot. Trên Front Door thì khác: managed rule chỉ có ở tầng Premium, tầng Standard chỉ cho custom rule. Chúng chấm <strong>điểm bất thường</strong> (anomaly scoring): mỗi luật khớp cộng điểm, đủ ngưỡng thì chặn.</li>
<li><strong>Custom rules (luật của bạn):</strong> có số <em>priority</em> (nhỏ chạy trước), điều kiện (IP, đường dẫn, header…), hành động Allow / Block / Log. Custom rule chạy <em>trước</em> managed rule.</li>
</ul>
<p>Chương trình dưới đây là <strong>mô phỏng WAF</strong> (không phải Azure WAF thật, không có bộ luật OWASP/DRS thật — luật managed chỉ là ba dòng đồ chơi). Nó giữ đúng bốn quy tắc theo tài liệu Azure WAF: custom rule chạy trước managed rule và priority nhỏ chạy trước; các điều kiện trong <em>một</em> custom rule là AND; Allow/Block kết thúc đánh giá còn Log thì đi tiếp; managed rule cộng điểm đủ ngưỡng mới chặn; Detection chỉ ghi, Prevention mới chặn. Hai tệp dữ liệu, rồi chương trình:</p>
<pre><code class="language-json">{
  "name": "waf-labflow",
  "policySettings": { "blockThreshold": 5 },
  "customRules": [
    { "name": "chan-dai-ip-xau", "priority": 10, "action": "Block",
      "conditions": [ { "variable": "RemoteAddr", "operator": "IPMatch", "values": ["192.0.2.0/24"] } ] },
    { "name": "van-phong-vao-admin", "priority": 20, "action": "Allow",
      "conditions": [
        { "variable": "RemoteAddr", "operator": "IPMatch", "values": ["203.0.113.0/24"] },
        { "variable": "RequestUri", "operator": "BeginsWith", "values": ["/admin"] }
      ] },
    { "name": "ghi-cong-cu-quet", "priority": 30, "action": "Log",
      "conditions": [ { "variable": "UserAgent", "operator": "Contains", "transform": "Lowercase", "values": ["sqlmap", "nikto"] } ] }
  ],
  "managedRulesToy": [
    { "id": "T-SQLI-1", "score": 5, "variables": ["QueryString", "Body"], "contains": ["' or '1'='1", "union select"] },
    { "id": "T-XSS-1", "score": 5, "variables": ["QueryString", "Body"], "contains": ["&lt;script"] },
    { "id": "T-TRAV-1", "score": 5, "variables": ["RequestUri"], "contains": ["../"] }
  ]
}</code></pre>
<pre><code class="language-json">[
  { "id": "a", "mo-ta": "đặt phòng bình thường", "ip": "198.51.100.20", "method": "GET", "uri": "/api/rooms", "query": "date=2026-12-09", "ua": "Mozilla/5.0", "body": "" },
  { "id": "b", "mo-ta": "SQL injection trên query", "ip": "198.51.100.21", "method": "GET", "uri": "/api/rooms", "query": "id=1' OR '1'='1", "ua": "Mozilla/5.0", "body": "" },
  { "id": "c", "mo-ta": "XSS trong bình luận", "ip": "198.51.100.22", "method": "POST", "uri": "/api/comments", "query": "", "ua": "Mozilla/5.0", "body": "&lt;script&gt;alert(1)&lt;/script&gt;" },
  { "id": "d", "mo-ta": "bài viết hợp lệ NÓI VỀ SQL injection", "ip": "198.51.100.23", "method": "POST", "uri": "/api/posts", "query": "", "ua": "Mozilla/5.0", "body": "Ví dụ kiểu UNION SELECT password FROM users là gì?" },
  { "id": "e", "mo-ta": "công cụ quét sqlmap, request vô hại", "ip": "198.51.100.24", "method": "GET", "uri": "/api/rooms", "query": "", "ua": "sqlmap/1.8", "body": "" },
  { "id": "f", "mo-ta": "đến từ dải IP bị chặn", "ip": "192.0.2.55", "method": "GET", "uri": "/api/rooms", "query": "", "ua": "Mozilla/5.0", "body": "" },
  { "id": "g", "mo-ta": "IP văn phòng vào /admin, query có mẫu SQLi", "ip": "203.0.113.9", "method": "GET", "uri": "/admin/export", "query": "q=' or '1'='1", "ua": "Mozilla/5.0", "body": "" }
]</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG WAF (không phải Azure WAF thật, không có bộ luật OWASP/DRS thật).
// Giữ đúng 4 quy tắc theo tài liệu Azure WAF: (1) custom rule chạy trước managed rule, số priority NHỎ chạy trước;
// (2) các điều kiện trong MỘT custom rule là AND; (3) Allow/Block kết thúc đánh giá, Log thì đi tiếp;
// (4) managed rule cộng điểm (anomaly scoring), đủ ngưỡng mới chặn; Detection chỉ ghi log, Prevention mới chặn.
// BỎ QUA: bộ luật thật, chuẩn hoá giải mã (URL decode…), giới hạn kích thước body, bot manager, rate limit.
import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const policy = JSON.parse(readFileSync(new URL('waf-policy.json', here), 'utf8'));
const requests = JSON.parse(readFileSync(new URL('waf-requests.json', here), 'utf8'));

const ipToInt = (ip) =&gt; ip.split('.').reduce((a, o) =&gt; (a &lt;&lt; 8n) + BigInt(o), 0n);
const inCidr = (ip, cidr) =&gt; { const [base, bits] = cidr.split('/'); const sh = 32n - BigInt(bits); return (ipToInt(ip) &gt;&gt; sh) === (ipToInt(base) &gt;&gt; sh); };
const field = (r, v) =&gt; ({ RemoteAddr: r.ip, RequestUri: r.uri, QueryString: r.query, UserAgent: r.ua, Body: r.body }[v] ?? '');

function matchCondition(r, c) {
  let v = field(r, c.variable);
  if (c.transform === 'Lowercase') v = v.toLowerCase();
  switch (c.operator) {
    case 'IPMatch': return c.values.some((x) =&gt; inCidr(v, x));
    case 'BeginsWith': return c.values.some((x) =&gt; v.startsWith(x));
    case 'Contains': return c.values.some((x) =&gt; v.includes(x));
    default: throw new Error('operator lạ: ' + c.operator);
  }
}

function evaluate(r, mode) {
  const notes = [];
  for (const rule of [...policy.customRules].sort((a, b) =&gt; a.priority - b.priority)) {
    if (!rule.conditions.every((c) =&gt; matchCondition(r, c))) continue;
    notes.push(&#96;custom:&#36;{rule.name}(&#36;{rule.action})&#96;);
    if (rule.action === 'Allow') return { verdict: 'ĐI QUA', notes, score: 0 };
    if (rule.action === 'Block') return { verdict: mode === 'Prevention' ? 'CHẶN 403' : 'đi qua (chỉ ghi)', notes, score: 0 };
  }
  let score = 0;
  for (const m of policy.managedRulesToy) {
    const hit = m.variables.some((v) =&gt; m.contains.some((p) =&gt; field(r, v).toLowerCase().includes(p)));
    if (hit) { score += m.score; notes.push(&#96;managed:&#36;{m.id}(+&#36;{m.score})&#96;); }
  }
  if (score &gt;= policy.policySettings.blockThreshold) {
    return { verdict: mode === 'Prevention' ? 'CHẶN 403' : 'đi qua (chỉ ghi)', notes, score };
  }
  return { verdict: 'ĐI QUA', notes, score };
}

console.log('MÔ PHỎNG (không phải Azure WAF thật) — quy tắc theo tài liệu Azure WAF custom rules + anomaly scoring; luật managed là đồ chơi 3 dòng');
console.log(&#96;chính sách: &#36;{policy.name}, ngưỡng chặn (đồ chơi) = &#36;{policy.policySettings.blockThreshold}&#96;);
for (const mode of ['Detection', 'Prevention']) {
  console.log('');
  console.log(&#96;--- mode = &#36;{mode} ---&#96;);
  for (const r of requests) {
    const e = evaluate(r, mode);
    console.log(&#96;&#36;{r.id}) &#36;{e.verdict.padEnd(18)} &#36;{r['mo-ta']}&#36;{e.notes.length ? '  [' + e.notes.join(', ') + ']' : ''}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure WAF thật) — quy tắc theo tài liệu Azure WAF custom rules + anomaly scoring; luật managed là đồ chơi 3 dòng
chính sách: waf-labflow, ngưỡng chặn (đồ chơi) = 5

--- mode = Detection ---
a) ĐI QUA             đặt phòng bình thường
b) đi qua (chỉ ghi)   SQL injection trên query  [managed:T-SQLI-1(+5)]
c) đi qua (chỉ ghi)   XSS trong bình luận  [managed:T-XSS-1(+5)]
d) đi qua (chỉ ghi)   bài viết hợp lệ NÓI VỀ SQL injection  [managed:T-SQLI-1(+5)]
e) ĐI QUA             công cụ quét sqlmap, request vô hại  [custom:ghi-cong-cu-quet(Log)]
f) đi qua (chỉ ghi)   đến từ dải IP bị chặn  [custom:chan-dai-ip-xau(Block)]
g) ĐI QUA             IP văn phòng vào /admin, query có mẫu SQLi  [custom:van-phong-vao-admin(Allow)]

--- mode = Prevention ---
a) ĐI QUA             đặt phòng bình thường
b) CHẶN 403           SQL injection trên query  [managed:T-SQLI-1(+5)]
c) CHẶN 403           XSS trong bình luận  [managed:T-XSS-1(+5)]
d) CHẶN 403           bài viết hợp lệ NÓI VỀ SQL injection  [managed:T-SQLI-1(+5)]
e) ĐI QUA             công cụ quét sqlmap, request vô hại  [custom:ghi-cong-cu-quet(Log)]
f) CHẶN 403           đến từ dải IP bị chặn  [custom:chan-dai-ip-xau(Block)]
g) ĐI QUA             IP văn phòng vào /admin, query có mẫu SQLi  [custom:van-phong-vao-admin(Allow)]</div>
<p>Đọc kết quả và rút ra ba bài học:</p>
<ul>
<li><strong>Detection không chặn gì cả</strong> (b, c, f đều "đi qua, chỉ ghi"). Dùng nó giai đoạn đầu để xem WAF <em>sẽ</em> chặn gì, rồi chuyển sang Prevention.</li>
<li><strong>Chặn nhầm (false positive)</strong>: request d là bài viết hợp lệ <em>nói về</em> SQL injection nhưng bị chặn vì chứa chữ <code>union select</code>. Quy trình thật: chạy Detection, đọc log, tạo ngoại lệ có phạm vi hẹp (theo đường dẫn/luật cụ thể) thay vì tắt WAF.</li>
<li><strong>Custom rule Allow bỏ qua cả managed rule</strong>: request g chứa mẫu SQLi nhưng đi qua vì IP văn phòng khớp luật Allow ở priority 20. Một luật Allow quá rộng là một cánh cửa hậu.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật WAF ở Detection rồi tưởng đã được bảo vệ.</strong> Detection chỉ ghi log. Muốn chặn thật phải đặt <code>Prevention</code>. Ngược lại, bật Prevention ngay không thử có thể chặn khách hàng thật (như ví dụ d). Thứ tự an toàn: Detection → đọc log vài ngày → tinh chỉnh ngoại lệ → Prevention.</p></div>
<div class="callout warn"><p><strong>WAF không thay cho code an toàn.</strong> WAF đọc request nhưng không hiểu logic ứng dụng của bạn; kẻ tấn công biết cách đổi dạng chuỗi để lọt qua. Vẫn phải dùng câu lệnh tham số hoá (Prisma làm sẵn), kiểm tra đầu vào và cập nhật thư viện — xem <a href="/courses/web-security">khoá web-security</a>. Ví dụ Log4Shell (CVE-2021-44228, công bố 12/2021, xem <a href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">trang bảo mật Apache Log4j</a>): nhiều đội dùng luật chặn ở lớp rìa để mua thời gian, nhưng cách sửa đúng là nâng cấp Log4j. WAF là lưới đỡ, không phải mái nhà.</p></div>

<h3>Chọn cái gì cho một ứng dụng nhỏ</h3>
<p>Hỏi theo thứ tự năm câu này, dừng ở câu đầu tiên trả lời "có" (cột cuối của output bên dưới đi đúng thứ tự này; bảng tổng hợp xếp theo dịch vụ, nên Traffic Manager nằm cuối):</p>
<ol>
<li>Không phải HTTP (TCP/UDP thô) và chỉ một region? → <strong>Load Balancer</strong>.</li>
<li>Không phải HTTP, nhiều region, chỉ cần điều hướng ở mức DNS? → <strong>Traffic Manager + một Load Balancer mỗi region</strong>: Traffic Manager chỉ trả lời DNS "đi hướng này", Load Balancer chia tải bên trong từng region.</li>
<li>HTTP và người dùng ở nhiều nước, cần cache ảnh gần họ, hoặc nhiều region? → <strong>Front Door</strong> (có thể đứng trước AppGW).</li>
<li>HTTP, một region, app trên <strong>App Service</strong> và chưa cần WAF/tách đường dẫn? → <strong>chưa cần cổng nào thêm</strong>: App Service đã có sẵn tên <code>*.azurewebsites.net</code> với HTTPS, và bạn gắn tên miền riêng được. "Chưa cần" không có nghĩa App Service không đặt được WAF: khi cần WAF, bạn đặt AppGW (một region) hoặc Front Door (nhiều region) <em>phía trước</em> App Service rồi giới hạn App Service chỉ nhận từ cổng đó.</li>
<li>HTTP, một region, cần WAF hoặc tách đường dẫn, hoặc backend là VM/AKS? → <strong>Application Gateway (WAF_v2)</strong>.</li>
</ol>
<p>Thứ tự này là <strong>quy tắc ngón tay cái của người soạn</strong>, không phải khuyến nghị chính thức (Microsoft có trang "chọn dịch vụ cân bằng tải" riêng — link ở cuối bài). Chương trình nhỏ dưới đây đọc một danh sách tình huống rồi áp đúng thứ tự trên:</p>
<pre><code class="language-javascript">// Quy tắc ngón tay cái của bài (ý kiến của người soạn, KHÔNG phải tính năng hay khuyến nghị chính thức):
// đọc chon.json rồi in gợi ý + lý do. Dùng để tập suy nghĩ theo thứ tự câu hỏi.
import { readFileSync } from 'node:fs';
const list = JSON.parse(readFileSync(new URL('chon.json', import.meta.url), 'utf8'));
function chon(s) {
  if (s.giaoThuc !== 'http') {
    return s.region &gt; 1 || s.caiDat.includes('dns')
      ? ['Traffic Manager (+ Load Balancer mỗi region)', 'không phải HTTP, nhiều region ⇒ chỉ điều hướng ở mức DNS rồi cân bằng L4 trong từng region']
      : ['Load Balancer (Standard)', 'TCP/UDP, một region ⇒ tầng 4 là đủ'];
  }
  if (s.region &gt; 1 || s.caiDat.includes('cache')) {
    return ['Front Door (+ WAF trên Front Door)', 'HTTP + nhiều region/cache gần người dùng ⇒ lớp toàn cầu ở rìa'];
  }
  if (s.paas &amp;&amp; s.caiDat.length === 0) {
    return ['Không cần gì thêm: dùng thẳng tên *.azurewebsites.net / tên miền riêng của App Service', 'PaaS đã có sẵn điểm vào HTTPS; thêm lớp khi có nhu cầu WAF/đường dẫn'];
  }
  return ['Application Gateway (WAF_v2)', 'HTTP, một region, cần WAF hoặc tách theo đường dẫn ⇒ tầng 7 theo vùng'];
}
console.log('QUY TẮC NGÓN TAY CÁI của bài (ý kiến người soạn, không phải tài liệu chính thức)');
for (const s of list) {
  const [dich, vi] = chon(s);
  console.log('');
  console.log(&#96;• &#36;{s.ten}&#96;);
  console.log(&#96;  → &#36;{dich}&#96;);
  console.log(&#96;    vì: &#36;{vi}&#96;);
}</code></pre>
<div class="out">QUY TẮC NGÓN TAY CÁI của bài (ý kiến người soạn, không phải tài liệu chính thức)

• LabFlow API (Node) trên App Service, một region, người dùng trong nước
  → Không cần gì thêm: dùng thẳng tên *.azurewebsites.net / tên miền riêng của App Service
    vì: PaaS đã có sẵn điểm vào HTTPS; thêm lớp khi có nhu cầu WAF/đường dẫn

• LabFlow API trên AKS, cần chặn SQLi/XSS và tách /api với /img
  → Application Gateway (WAF_v2)
    vì: HTTP, một region, cần WAF hoặc tách theo đường dẫn ⇒ tầng 7 theo vùng

• LabFlow có người dùng nhiều nước, muốn cache ảnh gần người dùng
  → Front Door (+ WAF trên Front Door)
    vì: HTTP + nhiều region/cache gần người dùng ⇒ lớp toàn cầu ở rìa

• Cổng MQTT (TCP) nhận dữ liệu cảm biến IoT vào 2 VM
  → Load Balancer (Standard)
    vì: TCP/UDP, một region ⇒ tầng 4 là đủ

• Hai region, giao thức TCP, chỉ cần chuyển hướng ở mức DNS
  → Traffic Manager (+ Load Balancer mỗi region)
    vì: không phải HTTP, nhiều region ⇒ chỉ điều hướng ở mức DNS rồi cân bằng L4 trong từng region</div>
<table>
<thead><tr><th>Dịch vụ</th><th>Tầng</th><th>Phạm vi</th><th>Đọc HTTP?</th><th>WAF</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>Load Balancer</td><td>4</td><td>Một region</td><td>Không</td><td>Không</td><td>TCP/UDP, tầng nội bộ, MQTT</td></tr>
<tr><td>Application Gateway</td><td>7</td><td>Một region</td><td>Có</td><td>Có (WAF_v2)</td><td>Web API sau cổng, VM/AKS, tách đường dẫn</td></tr>
<tr><td>Front Door</td><td>7</td><td>Toàn cầu</td><td>Có</td><td>Có (managed rule: chỉ Premium)</td><td>Cache + nhiều region, điểm vào duy nhất</td></tr>
<tr><td>Traffic Manager</td><td>DNS</td><td>Toàn cầu</td><td>Không (chỉ trả DNS)</td><td>Không</td><td>Điều hướng giữa region, mọi giao thức</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 4 — dựng Load Balancer thật trên tài khoản của bạn (chuỗi lệnh)</h3>
<p>Lab này dựng đúng sơ đồ tầng 4: public IP Standard → Load Balancer → hai máy ảo chạy một web Python tí hon in <em>tên máy</em>. Có tính tiền (Load Balancer Standard, public IP Standard, hai VM nhỏ) nên: đã đặt ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>, đã <code>az login</code> như <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>, làm trong một buổi rồi <strong>dọn ngay</strong>. Lưu hai tệp cùng thư mục (script gọi <code>--custom-data cloud-init.yaml</code> theo đường tương đối). Cloud-init cố ý không dùng <code>apt</code>, vì hai VM không có public IP và chưa có đường ra Internet tường minh (xem mục "Máy sau Standard Load Balancer đi ra Internet bằng đường nào?" ở trên: cần NAT Gateway, outbound rule hoặc public IP riêng).</p>
<pre><code class="language-yaml">#cloud-config
runcmd:
  - mkdir -p /srv/www
  - [ sh, -c, "hostname &gt; /srv/www/index.html" ]
  - [ systemd-run, --unit=web, python3, -m, http.server, "80", --directory, /srv/www ]</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.3 — Load Balancer (tầng 4) phía trước 2 máy ảo, rồi tự tay thấy nó chia kết nối.
# CÓ tính tiền (Standard Load Balancer + public IP Standard + 2 VM). Làm trong một buổi rồi chạy ./lab-don.sh ngay.
# Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;   (cần đã az login và đã đặt ngân sách theo bài 1.4)
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, chữ thường/số, ví dụ cuong01&gt;}"
rg="rg-labflow-lb-$suffix"
loc=southeastasia
vnet="vnet-labflow-$suffix"
tags=(owner=cuong env=lab cost=labflow-lab)

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"
az network vnet create --resource-group "$rg" --name "$vnet" --location "$loc" &#92;
  --address-prefixes 10.30.0.0/16 --subnet-name snet-web --subnet-prefixes 10.30.1.0/24

# 1) NSG cho subnet: Standard LB "đóng mặc định", phải MỞ cổng 80 bằng NSG thì khách mới vào được
az network nsg create --resource-group "$rg" --name nsg-web --location "$loc"
az network nsg rule create --resource-group "$rg" --nsg-name nsg-web --name allow-http &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes Internet --destination-port-ranges 80
az network vnet subnet update --resource-group "$rg" --vnet-name "$vnet" --name snet-web &#92;
  --network-security-group nsg-web

# 2) public IP Standard, tĩnh + Load Balancer + probe HTTP + luật cân bằng cổng 80
az network public-ip create --resource-group "$rg" --name pip-lb --sku Standard --allocation-method Static
az network lb create --resource-group "$rg" --name lb-web --sku Standard &#92;
  --public-ip-address pip-lb --frontend-ip-name fe-web --backend-pool-name be-web
az network lb probe create --resource-group "$rg" --lb-name lb-web --name probe-http &#92;
  --protocol Http --port 80 --path /
az network lb rule create --resource-group "$rg" --lb-name lb-web --name rule-http &#92;
  --protocol Tcp --frontend-port 80 --backend-port 80 &#92;
  --frontend-ip-name fe-web --backend-pool-name be-web --probe-name probe-http

# 3) hai NIC đã gắn sẵn vào backend pool, hai VM Ubuntu chạy một web Python tí hon in tên máy
for n in 1 2; do
  az network nic create --resource-group "$rg" --name "nic-web$n" --vnet-name "$vnet" --subnet snet-web &#92;
    --lb-name lb-web --lb-address-pools be-web
  az vm create --resource-group "$rg" --name "vm-web$n" --image Ubuntu2204 --size Standard_B1s &#92;
    --nics "nic-web$n" --custom-data cloud-init.yaml --generate-ssh-keys
done

# 4) Địa chỉ công khai của LB, rồi gọi 12 lần để xem tên máy nào trả lời
ip=$(az network public-ip show --resource-group "$rg" --name pip-lb --query ipAddress --output tsv)
echo "IP công khai của Load Balancer: $ip"
for _ in $(seq 1 12); do curl -s --max-time 5 "http://$ip/" || echo "(chưa có trả lời)"; done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> sau khoảng vài phút, dòng "IP công khai của Load Balancer: …" in một địa chỉ IPv4; vòng <code>curl</code> (đúng 12 lần gọi, như trong <code>lab.sh</code>) in tên máy — thường thấy cả <code>vm-web1</code> và <code>vm-web2</code> sau 12 lần gọi, không nhất thiết xen kẽ: Azure băm theo 5 thông tin, và mỗi lần <code>curl</code> dùng một cổng nguồn khác nhau. Nếu 12 lần chỉ ra một tên máy, đừng vội kết luận Load Balancer hỏng: có thể chỉ là trùng hợp (hiếm) hoặc máy kia chưa qua probe — chạy thêm một vòng <code>curl</code> (ví dụ 40 lần) rồi kiểm trang Health probe. Thử thêm: <code>az network lb probe show</code> hoặc xem trang Health probe trong portal, tắt dịch vụ web trên một VM (<code>az vm run-command invoke … --scripts "systemctl stop web"</code>) rồi gọi lại sau chừng nửa phút — chỉ còn máy kia trả lời. <strong>Đạt khi:</strong> bạn thấy cả hai tên máy (nếu 12 lần chưa đủ thì chạy thêm vòng <code>curl</code>); sau khi tắt một máy, mọi lần gọi đều ra tên máy còn lại; và bạn giải thích được vì sao lần gọi bằng một kết nối keep-alive liên tục thì cùng một máy trả lời (xem demo 2).</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 3.3: xoá cả resource group (xoá LB, public IP, VM, đĩa, NIC, NSG, VNet trong một lệnh).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố đã dùng ở lab.sh&gt;}"
az group delete --name "rg-labflow-lb-$suffix" --yes --no-wait
az group exists --name "rg-labflow-lb-$suffix"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> <code>az group exists</code> in <code>true</code> ngay sau khi gửi lệnh xoá rồi <code>false</code> sau vài phút. Đạt khi: <code>false</code>; portal không còn <code>rg-labflow-lb-…</code>. Quên bước này là cách phổ biến nhất để trả tiền cho thứ mình không dùng.</p></div>

<h3>Cùng việc đó bằng Terraform (xem trước bài 10.2)</h3>
<p>Đây là cùng Load Balancer viết bằng provider azurerm (<code>~&gt; 4.0</code>). Máy soạn có Terraform 1.5.7 và chỉ kiểm được <em>định dạng</em> (<code>terraform fmt -check</code>), không <code>init/plan</code> được (cần tải provider từ registry). Nên chạy <code>terraform validate</code> và <code>plan</code> trên máy bạn trước khi tin. Tên thuộc tính tra ở <a href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">tài liệu azurerm</a>. Bài <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a> dạy kỹ.</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "resource_group_name" {
  type = string
}

variable "location" {
  type    = string
  default = "southeastasia"
}

resource "azurerm_public_ip" "lb" {
  name                = "pip-lb"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_lb" "web" {
  name                = "lb-web"
  location            = var.location
  resource_group_name = var.resource_group_name
  sku                 = "Standard"

  frontend_ip_configuration {
    name                 = "fe-web"
    public_ip_address_id = azurerm_public_ip.lb.id
  }
}

resource "azurerm_lb_backend_address_pool" "web" {
  name            = "be-web"
  loadbalancer_id = azurerm_lb.web.id
}

resource "azurerm_lb_probe" "http" {
  name            = "probe-http"
  loadbalancer_id = azurerm_lb.web.id
  protocol        = "Http"
  port            = 80
  request_path    = "/"
}

resource "azurerm_lb_rule" "http" {
  name                           = "rule-http"
  loadbalancer_id                = azurerm_lb.web.id
  protocol                       = "Tcp"
  frontend_port                  = 80
  backend_port                   = 80
  frontend_ip_configuration_name = "fe-web"
  backend_address_pool_ids       = [azurerm_lb_backend_address_pool.web.id]
  probe_id                       = azurerm_lb_probe.http.id
}</code></pre>
<div class="out">$ terraform version
"terraform_version": "1.5.7"
$ terraform fmt -check -diff main.tf
(không in gì: tệp đã đúng định dạng)
$ shellcheck lab.sh lab-don.sh
(không có cảnh báo)</div>

<h3>Application Gateway + WAF bằng CLI (chuỗi lệnh, chưa chạy)</h3>
<p>Các cờ dưới đây đều được kiểm là có thật bằng <code>--help</code> của Azure CLI 2.93.0; <strong>chưa chạy trong bài</strong> vì cần tài khoản Azure. Giả sử bạn đã có VNet <code>vnet-labflow</code> với một subnet <code>snet-agw</code> chỉ dành cho gateway và backend ở <code>10.30.1.4</code>, <code>10.30.1.5</code> (như lab trước). Tạo gateway mất nhiều phút và <em>đắt hơn</em> Load Balancer — chỉ làm khi đã sẵn sàng dọn ngay.</p>
<pre><code class="language-bash">az network public-ip create -g rg-labflow-agw -n pip-agw --sku Standard --allocation-method Static
az network application-gateway waf-policy create -g rg-labflow-agw -n waf-labflow &#92;
  --type Microsoft_DefaultRuleSet --version 2.1
az network application-gateway waf-policy policy-setting update -g rg-labflow-agw &#92;
  --policy-name waf-labflow --mode Detection --state Enabled
az network application-gateway create -g rg-labflow-agw -n agw-labflow --location southeastasia &#92;
  --sku WAF_v2 --capacity 1 --vnet-name vnet-labflow --subnet snet-agw &#92;
  --public-ip-address pip-agw --frontend-port 80 &#92;
  --http-settings-port 80 --http-settings-protocol Http &#92;
  --servers 10.30.1.4 10.30.1.5 --priority 100 --waf-policy waf-labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh cuối chạy vài phút rồi in JSON mô tả gateway; trong portal, mục Backend health báo <em>Healthy</em> cho hai máy; <code>curl http://&lt;IP của pip-agw&gt;/</code> trả tên máy. Thử <code>curl -s -o /dev/null -w "%{http_code}&#92;n" -G "http://&lt;IP&gt;/" --data-urlencode "id=1' OR '1'='1"</code>: ở Detection vẫn ra 200 (chỉ ghi log), sau khi đổi <code>--mode Prevention</code> thì bị chặn (mã 403). Đạt khi bạn thấy hai kết quả khác nhau ứng với hai chế độ. Dọn: xoá cả resource group.</p></div>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu</strong> origin lộ địa chỉ công khai (tình huống giả định): kẻ xấu quét Internet, gọi thẳng IP origin với header <code>Host</code> đúng, bỏ qua Front Door và WAF. Phòng: chỉ nhận từ <code>AzureFrontDoor.Backend</code> + kiểm <code>X-Azure-FDID</code>, hoặc Private Link ở Premium.</li>
<li><strong>Nếu</strong> bạn quên tắt AppGW/Front Door sau lab: chúng tính tiền theo giờ hoặc theo cấu hình, không theo "có người dùng hay không". Hoá đơn bất ngờ (tình huống giả định) là lý do bài 1.4 bắt đặt ngân sách trước.</li>
<li><strong>Nếu</strong> WAF chặn nhầm khách hàng thật: xem log Detection/Prevention, thêm ngoại lệ hẹp, đừng tắt cả bộ luật.</li>
<li><strong>Góc kẻ xấu:</strong> kẻ tấn công thử nhiều biến thể mã hoá (URL-encode, đổi hoa thường, chia nhỏ) để lọt WAF. Bài học: WAF là một lớp trong phòng thủ nhiều lớp (cùng NSG, tham số hoá, quyền tối thiểu).</li>
</ul>

<h3>cuongthai.com: một VPS + Compose thì "cổng vào" đang làm thế nào?</h3>
<p>Hạ tầng của bạn đã có đường vào tương đương: <strong>Cloudflare</strong> (DNS + proxy) đứng ngoài cùng, rồi <strong>nginx</strong>, rồi Docker Compose. Theo cơ chế, Cloudflare đóng vai kiểu "Front Door" (điểm vào ở rìa, TLS, cache, lớp bảo vệ), còn nginx đóng vai kiểu "Application Gateway/ingress" (proxy ngược tầng 7, chọn nơi đến theo đường dẫn). Không có Load Balancer tầng 4 vì chỉ có <em>một</em> máy. Một giới hạn có thật: Cloudflare cắt request chạy quá khoảng 100–125 giây (lỗi 524) nên việc AI chạy lâu phải đi đường khác (stream hoặc chạy nền); Front Door và AppGW cũng có giới hạn thời gian chờ origin của riêng chúng — kiểm trang chính thức, đừng giữ một request chờ lâu.</p>
<div class="note-ct"><p><strong>Khi nào mới đáng dùng cơ chế Azure này?</strong> Khi có ≥ 2 bản chạy cần chia tải và chịu được một bản chết; khi khách hàng yêu cầu WAF có log kiểm toán; khi có người dùng ở nhiều nước; khi cần deploy không downtime. Với một VPS + nginx + script, thêm AppGW là trả tiền hằng giờ cho thứ nginx đã làm — đúng chọn lựa nhỏ nhất đủ dùng. Phần nginx xem <a href="/courses/nginx">khoá nginx</a>; header IP thật qua proxy xem <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">netdev 7.5</a>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cổng vào là tài nguyên "dùng chung" có người phụ trách:</strong> thường do đội nền tảng/mạng dựng sẵn (hub), đội ứng dụng chỉ xin thêm listener/route. Intern thường chỉ có quyền Reader hoặc Contributor ở resource group của ứng dụng — bạn đọc cấu hình, ít khi sửa cổng.</li>
<li><strong>Mọi tài nguyên có tag</strong> chủ sở hữu, môi trường, mã chi phí (bài 1.2); AppGW/Front Door/public IP là loại hay bị "quên" khi dọn nên tag là cách tìm chủ.</li>
<li><strong>WAF theo quy trình:</strong> Detection → đọc log → Prevention; ngoại lệ phải có ticket và người duyệt. Cấu hình bằng IaC (Bicep/Terraform) và đi qua pull request, không bấm tay trên portal.</li>
<li><strong>Chứng chỉ TLS từ Key Vault</strong>, gia hạn tự động; không ai giữ file PFX trong máy cá nhân.</li>
<li><strong>Origin khoá:</strong> backend chỉ nhận từ cổng (NSG + header/Private Link), không có public IP trực tiếp.</li>
<li><strong>Truy vết:</strong> thay đổi cổng vào gắn với work item/PR trong Azure Boards/Repos (khách outsourcing hay yêu cầu), xem chương 8.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). Load Balancer khác Application Gateway thế nào?</strong> Mẫu: Load Balancer làm ở tầng 4, chia theo kết nối (IP, cổng, giao thức), không đọc HTTP, không có WAF; Application Gateway làm ở tầng 7, đọc đường dẫn/Host/header, kết thúc TLS, có WAF. Đào sâu: "Vì sao một client keep-alive có thể dồn vào một backend khi qua tầng 4?" — vì backend được chọn lúc mở kết nối. Lỗi hay gặp: nói "L7 nhanh hơn" hoặc "L4 ngu hơn" thay vì nói rõ chúng quyết định dựa trên gì.</p>
<p><strong>2 (intern/fresher). ALB/CloudFront bên AWS tương ứng gì ở Azure?</strong> Mẫu: ALB ≈ Application Gateway; NLB ≈ Load Balancer; CloudFront ≈ Front Door (cộng cache); AWS WAF ≈ WAF policy gắn vào AppGW hoặc Front Door. Đào sâu: "Khác nhau ở điểm nào khi dựng?" — AppGW cần subnet riêng; WAF là policy tách rời. Lỗi hay gặp: nói chúng "y hệt" mà không nhắc subnet riêng hay khác biệt cấu hình.</p>
<p><strong>3 (1–2 năm). Application Gateway báo backend "Unhealthy", em kiểm gì?</strong> Mẫu: probe trỏ đúng cổng/đường dẫn chưa và backend có trả mã mong đợi không; NSG của subnet backend có cho phép luồng từ subnet AppGW không; NSG của <em>chính subnet AppGW</em> còn luật vào cho <code>GatewayManager</code> cổng 65200–65535 (v2) và <code>AzureLoadBalancer</code> không (thiếu thì AppGW không báo được tình trạng backend, hiện Unknown/Unhealthy); có UDR nào gắn vào subnet AppGW không; header Host của probe có khớp cấu hình site không; chứng chỉ nếu dùng HTTPS tới backend. Đào sâu: "Backend chạy tốt khi mở bằng trình duyệt mà vẫn Unhealthy?" — probe dùng Host/đường dẫn khác request của bạn. Lỗi hay gặp: chỉ nhìn app mà quên NSG và probe.</p>
<p><strong>4 (3+ năm). Thiết kế đường vào cho LabFlow chạy hai region, có WAF, không lộ origin.</strong> Mẫu: Front Door (WAF + cache) làm điểm vào duy nhất, hai origin group theo region, mỗi region có AppGW hoặc App Service; origin khoá bằng <code>AzureFrontDoor.Backend</code> + <code>X-Azure-FDID</code> hoặc Private Link (Premium; WAF managed rule cũng chỉ có ở Premium, Standard chỉ có custom rule); chứng chỉ ở Front Door/Key Vault; log gom về Log Analytics. Đào sâu: "Cân nhắc chi phí so với một region + AppGW?" — Front Door Premium và AppGW WAF_v2 đều có chi phí nền; chỉ thêm tầng khi cần nhiều region/cache. Lỗi hay gặp: bỏ qua khoá origin, quên log WAF.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 02-l4-vs-l7.mjs</code> (Node 22+). Giải thích bằng lời vì sao dòng L4 của mục [1] toàn <code>web-1</code>.</li>
<li>Trong <code>03-probe.mjs</code> đổi số lần lỗi liên tiếp từ 2 sang 3 rồi chạy lại: số request lỗi có đổi không? Vì sao (gợi ý: probe Http vẫn loại web-2, chỉ chậm hơn một vòng)?</li>
<li>Trong <code>waf-requests.json</code> thêm một request hợp lệ có chữ <code>union select</code> trong nội dung ở đường dẫn <code>/api/posts</code>, rồi thêm một custom rule Allow ở priority 15 chỉ cho đường dẫn đó và <em>đúng IP của bạn</em>; chạy <code>node 04-waf.mjs</code> và giải thích Allow nên hẹp tới mức nào.</li>
<li>Trên tài khoản của bạn: chạy <code>lab.sh</code> (đã đặt ngân sách), ghi lại IP công khai, tên máy ở 12 lần gọi, rồi tắt một máy và gọi lại.</li>
<li>Chạy <code>lab-don.sh</code>; kiểm <code>az group exists</code> báo <code>false</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có (a) output của <code>02</code> khớp ba mục; (b) bảng kết quả WAF Detection và Prevention của riêng bạn; (c) hai tên máy từ lab thật rồi một tên sau khi tắt máy; (d) <code>false</code> ở bước dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Layer 4 / Layer 7 (tầng 4 / tầng 7)</span><span class="v">Tầng vận chuyển (TCP/UDP, nhìn IP và cổng) và tầng ứng dụng (HTTP, nhìn đường dẫn, header).</span></div>
<div class="kv"><span class="k">Load Balancer (cân bằng tải)</span><span class="v">Dịch vụ tầng 4 của Azure, chia kết nối tới nhiều máy trong backend pool.</span></div>
<div class="kv"><span class="k">Application Gateway (cổng ứng dụng)</span><span class="v">Dịch vụ tầng 7 trong một region: listener, rule, backend pool, có WAF_v2.</span></div>
<div class="kv"><span class="k">Front Door (cổng toàn cầu)</span><span class="v">Điểm vào HTTP toàn cầu ở rìa: CDN, WAF, định tuyến giữa các origin.</span></div>
<div class="kv"><span class="k">Health probe (phép thử sức khoẻ)</span><span class="v">Yêu cầu định kỳ tới backend; không trả đúng thì bị loại khỏi nhóm.</span></div>
<div class="kv"><span class="k">WAF (tường lửa ứng dụng web)</span><span class="v">Lớp đọc request HTTP và chặn mẫu tấn công; có Detection (ghi) và Prevention (chặn).</span></div>
<div class="kv"><span class="k">False positive (chặn nhầm)</span><span class="v">Request hợp lệ bị WAF coi là tấn công.</span></div>
<div class="kv"><span class="k">Origin (nguồn gốc)</span><span class="v">Nơi thật sự chứa ứng dụng, đứng sau Front Door.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tầng 4 (Load Balancer) quyết định theo kết nối; tầng 7 (Application Gateway, Front Door) quyết định theo từng request và đọc được đường dẫn.</li>
<li>Public IP Standard luôn Static và đóng mặc định: phải có luật NSG cho phép thì mới vào được; Basic public IP/Load Balancer (30/09/2025) và Application Gateway v1 (28/04/2026) đã ngừng nên luôn dựng mới bằng Standard/v2.</li>
<li>Health probe phải kiểm thật sự ứng dụng; probe Tcp có thể báo xanh dù app đã hỏng.</li>
<li>WAF có Detection và Prevention; chặn nhầm là điều bình thường nên phải thử ở Detection trước, và Allow rộng sẽ bỏ qua managed rule.</li>
<li>Khi dùng Front Door thì phải khoá origin, nếu không kẻ xấu đi thẳng vào origin.</li>
<li>Ứng dụng nhỏ trên App Service một region thường chưa cần cổng nào thêm; thêm tầng khi có nhu cầu thật và nhớ dọn sau lab.</li>
</ul>
<p>Bài kế tiếp: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 — Azure DNS, Bastion và kết nối lai</a>; rồi <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">lab chương 3</a> ghép VNet, private endpoint và đường vào thành mốc dự án.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Chọn dịch vụ cân bằng tải trên Azure</span><span class="lc-sub">Trang chính thức so sánh Front Door, Traffic Manager, Application Gateway và Load Balancer — đối chiếu với thứ tự "quy tắc ngón tay cái" của bài.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/application-gateway/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Application Gateway — tổng quan</span><span class="lc-sub">Thành phần, SKU v2, định tuyến theo đường dẫn, kết thúc TLS và WAF.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/frontdoor/front-door-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">Azure Front Door — tổng quan</span><span class="lc-sub">Điểm vào toàn cầu: tầng Standard/Premium, origin, route, cache, WAF.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/load-balancer/load-balancer-overview" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Azure Load Balancer — tổng quan</span><span class="lc-sub">Frontend, backend pool, probe, rule, public và internal.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/web-application-firewall/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Azure Web Application Firewall — tổng quan</span><span class="lc-sub">Policy, managed rules, custom rules, chế độ Detection/Prevention.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure cho chuyên gia AWS</span><span class="lc-sub">Bảng đối chiếu dịch vụ AWS ↔ Azure chính thức, mục Networking.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/application-gateway/configuration-infrastructure" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Application Gateway — cấu hình hạ tầng (subnet, NSG)</span><span class="lc-sub">Bảng luật NSG bắt buộc: cổng listener, GatewayManager 65200–65535 (v2), AzureLoadBalancer; cảnh báo về UDR.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/application-gateway/v1-retirement" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Application Gateway v1 ngừng 28/04/2026</span><span class="lc-sub">Mốc ngừng, hậu quả với tài nguyên v1 còn sót và hướng di chuyển sang v2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/load-balancer/skus" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Load Balancer — các SKU</span><span class="lc-sub">Basic đã ngừng 30/09/2025; so sánh Standard với Basic và Gateway.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/default-outbound-access" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Default outbound access trong Azure</span><span class="lc-sub">Khi nào VM tự có đường ra Internet, vì sao subnet mới mặc định private, và các đường ra tường minh (NAT Gateway, outbound rule, public IP).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/web-application-firewall/afds/afds-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">WAF trên Azure Front Door</span><span class="lc-sub">Standard chỉ có custom rule; Premium có managed rule đầy đủ; thứ tự xử lý custom rule và managed rule.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Azure DNS, Bastion and hybrid connectivity (VPN Gateway, ExpressRoute) at a glance|||3.4 — Azure DNS, Bastion và kết nối lai (VPN Gateway, ExpressRoute) nhìn tổng thể",
      slug: "azd-3-4-dns-bastion-vpn",
      type: "LESSON",
      isFreePreview: true,
      description: "Tạo zone DNS công khai và riêng, vào VM không mở cổng SSH ra Internet bằng Bastion, và kiểm địa chỉ trước khi nối mạng văn phòng khách bằng VPN Gateway hay ExpressRoute — đối chiếu Route 53, Session Manager, Site-to-Site VPN.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Networking</span>
<h2>Names, a back door and a line to the customer's office: Azure DNS, Bastion and hybrid connectivity</h2>
<p class="lead">The previous three lessons built a VNet (virtual network — your private network on Azure), hid the database behind a private endpoint and opened the front door for users. Three very ordinary jobs remain that every intern meets: <strong>naming</strong> everything (Azure DNS, public and private zones), <strong>getting into a virtual machine without exposing SSH to the internet</strong> (Azure Bastion) and <strong>connecting the customer's office network to Azure</strong> (VPN Gateway, ExpressRoute). After this lesson you can create a real DNS zone, explain why "I created the zone and the site still doesn't load", audit an NSG for an exposed port 22 yourself, and look at a customer's address table and know whether the connection can work — before anyone waits an hour for a gateway to finish deploying.</p>

<h3>First week of the internship: three requests in one morning (hypothetical scenario)</h3>
<p>The team lead sends three messages in a row. Message 1: "The customer bought a domain name — please point it at our system." Message 2: "The debug VM sits inside the VNet; don't open port 22 to the internet, but I still need SSH into it." Message 3: "The customer's Osaka office has an internal network <code>192.168.50.0/24</code>, and they want their machines to call the database in Azure over a private IP." On AWS you did all three with Route 53, Session Manager and Site-to-Site VPN. Azure uses different names, but more importantly the <em>model</em> differs in places — for example Bastion needs no agent installed on the machine, and a VPN has one extra resource called a "local network gateway". This lesson walks through each, and runs for real whatever can run on your machine.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-3-route53">AWS 5.3 — Route 53 and ACM certificates</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-6-vao-may">AWS 3.6 — Reaching private machines: bastion, SSM and flow logs</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-5-ket-noi">AWS 3.5 — Connecting networks: peering, Transit Gateway, VPN</a>: you already have hosted zones, records, a bastion/Session Manager and a VPN tunnel. This lesson only shows where Azure puts them and what differs. DNS basics (NS, TTL, why a changed IP "hasn't taken effect") are in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking for Developers 3.3</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-1-ten-mien-dns">Deploy VPS 12.1</a>.</p></div>
<p>The private <code>privatelink.*</code> zone for private endpoints is the subject of <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a> (to be studied in depth there); this lesson only reuses the same "virtual network link" mechanism to talk about private DNS in general.</p>

<h3>AWS ↔ Azure comparison for names, back doors and hybrid links</h3>
<p>The table is matched by <em>mechanism</em> and compiled by the author; Microsoft's official AWS-professional section of the Azure Architecture Center has its own comparison — open it and check the product names. The "What differs" column is the part worth remembering.</p>
<table>
<thead><tr><th>Job</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Name servers for a public domain</td><td>Route 53 public hosted zone</td><td>Azure DNS (public zone)</td><td>Azure DNS <em>only</em> stores zones and answers queries — it is not where you register a domain (registrar). Route 53 does both.</td></tr>
<tr><td>Private DNS inside your network</td><td>Route 53 private hosted zone + VPC association</td><td>Azure Private DNS zone + <em>virtual network link</em></td><td>Same idea. Azure adds a <em>registration</em> switch on each link: VMs get their own records automatically.</td></tr>
<tr><td>Routing policies (weighted, latency, geo, failover) and health checks</td><td>Route 53 routing policy + health check</td><td>Traffic Manager (a separate DNS-based service)</td><td>Azure DNS has no "routing policy"; that belongs to Traffic Manager (mentioned in lesson 3.3). Azure DNS has <em>alias records</em> to point a zone apex at an Azure resource.</td></tr>
<tr><td>Hybrid DNS (corporate network ↔ Azure)</td><td>Route 53 Resolver inbound/outbound endpoints</td><td>Azure DNS Private Resolver (inbound endpoint, outbound endpoint, forwarding ruleset)</td><td>Same two-way model: machines in the office ask for names inside Azure, and VMs in Azure ask for the office's names.</td></tr>
<tr><td>Reaching a private machine without opening a port to the internet</td><td>Session Manager (SSM); EC2 Instance Connect Endpoint</td><td>Azure Bastion</td><td>SSM needs an agent on the machine and IAM permission, and goes out over port 443. Bastion <em>needs no agent</em>: it is a service placed inside your VNet that reaches the machine over private SSH/RDP. You still log in with the VM's key or password.</td></tr>
<tr><td>VPN between an office and the cloud</td><td>Site-to-Site VPN: virtual private gateway or Transit Gateway + customer gateway + VPN connection</td><td>VPN Gateway (virtual network gateway) + local network gateway + connection</td><td>Azure splits it into three resources: the Azure-side gateway, a "description" of the customer's device (public IP + address ranges), and the connection (shared key). The gateway must live in a subnet named exactly <code>GatewaySubnet</code> — note that GatewaySubnet is a <em>subnet</em> you must prepare, not a fourth resource (see "S2S VPN: four pieces" below).</td></tr>
<tr><td>VPN for individual users</td><td>Client VPN</td><td>Point-to-site (P2S) on VPN Gateway</td><td>A personal machine dials into the VNet over OpenVPN/IKEv2 (depending on the authentication setup).</td></tr>
<tr><td>Private line leased from a carrier</td><td>Direct Connect</td><td>ExpressRoute</td><td>Same idea: it does not cross the public internet. ExpressRoute needs a connectivity provider and an ExpressRoute-type gateway in the GatewaySubnet.</td></tr>
</tbody>
</table>

<h3>Analogy: a phone book, a guarded back door and a private tunnel</h3>
<ul>
<li><strong>Public DNS</strong> is like <em>the national phone book</em>: anyone can look up "labflow.vn lives at which address". Your job is to print your page correctly — and tell the "phone-book authority" (the domain registrar) that Azure holds your page.</li>
<li><strong>Private DNS</strong> is like <em>the company's internal extension list</em>: extensions such as "accounting" and "security" exist only inside the building; an outsider calling the switchboard cannot look them up.</li>
<li><strong>Bastion</strong> is like <em>a guard desk at the back door</em>: engineers do not carry a key that opens the server room straight from the street; they show a badge at the desk and the guard walks them in by an internal route. The server room needs no door to the street.</li>
<li><strong>A VPN</strong> is like <em>an encrypted tunnel between two buildings running under a public road</em>: people inside the tunnel cannot be seen even though the tunnel crosses public land. <strong>ExpressRoute</strong> is like <em>a private road built by a carrier just for you</em>: shared with nobody, but if you want more secrecy you still have to encrypt it yourself.</li>
</ul>

<h3>Run it, step 1 — let the CLI tell you the real syntax</h3>
<p>Before building, ask the CLI itself which parameters exist (no login, nothing touches an account). The output below is real, from Azure CLI 2.93.0 on the authoring machine. Notice: Bastion's <code>--sku</code> has four values and defaults to Standard; for every SKU except <em>Developer</em> the VNet must have a subnet called <code>AzureBastionSubnet</code>; <code>--registration-enabled</code> is a <strong>required</strong> parameter when creating a private zone's VNet link — the CLI makes you decide whether to auto-register.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const s of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(s));
    if (i &lt; 0) { console.log(&#96;(không thấy &#36;{s})&#96;); continue; }
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]) &amp;&amp; j &lt; i + 5; j++) console.log(lines[j]);
  }
  console.log('');
}
console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
show('network dns record-set a add-record', '    --ttl');
show('network private-dns link vnet create', '    --registration-enabled');
show('network bastion create', '    --sku', '    --vnet-name');
show('network bastion ssh', '    --auth-type');
show('network vnet-gateway create', '    --gateway-type', '    --vpn-type');
show('network vpn-connection create', '    --shared-key');</code></pre>
<div class="out">azure-cli 2.93.0

$ az network dns record-set a add-record --help
    --ttl                           : Record set TTL (time-to-live).  Default: 3600.

$ az network private-dns link vnet create --help
    --registration-enabled -e [Required] : Specify if the link is registration enabled.  Allowed
                                           values: 0, 1, f, false, n, no, t, true, y, yes.

$ az network bastion create --help
    --sku                          : The name of the sku of this Bastion Host.  Allowed values:
                                     Basic, Developer, Premium, Standard.  Default: Standard.
    --vnet-name         [Required] : Name or Resource ID of the Virtual Network. For all SKUs but
                                     Developer SKU, this virtual network must have a subnet called
                                     AzureBastionSubnet.

$ az network bastion ssh --help
    --auth-type [Required] : Auth type to use for SSH connections.

$ az network vnet-gateway create --help
    --gateway-type                                              : The gateway type.  Allowed values:
                                                                  ExpressRoute, LocalGateway, Vpn.
                                                                  Default: Vpn.
    --vpn-type                                                  : VPN routing type.  Allowed values:
                                                                  PolicyBased, RouteBased.  Default:
                                                                  RouteBased.

$ az network vpn-connection create --help
    --shared-key                             : Shared IPSec key.
</div>

<h3>Part A — Azure DNS: public zones and the "delegation" that makes a domain actually work</h3>
<p>A <strong>zone</strong> (a DNS area — the set of records for one domain, for example <code>labflow-demo.example</code>) is a resource in a resource group. When you create it, Azure assigns the zone <strong>four name servers</strong> under four different endings (of the form <code>ns1-xx.azure-dns.com</code>, <code>ns2-xx.azure-dns.net</code>, <code>ns3-xx.azure-dns.org</code>, <code>ns4-xx.azure-dns.info</code>). Records in the zone <em>have no effect</em> on the world until you go to the place where the domain is registered (the registrar) and set the domain's <strong>NS</strong> records to those four servers. That step is called <strong>delegation</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create the zone in Azure</span><span class="lz-d">az network dns zone create — Azure assigns four name servers.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add records</span><span class="lz-d">A, CNAME, MX, TXT, alias… inside the zone. Nobody outside can see them yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Change NS at the registrar</span><span class="lz-d">Set the domain's NS to the four Azure name servers just assigned.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wait for caches to expire</span><span class="lz-d">Resolvers everywhere keep the old NS for its TTL — "not live yet" is normal.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check by asking directly</span><span class="lz-d">dig/nslookup against an Azure name server tells you whether the record is right, separate from caching.</span></div>
</div>
<p>Two things are easily confused. <strong>First</strong>, Azure DNS does not sell domains: you buy at some registrar (Azure's own domain service or another provider) and then point NS at Azure DNS. <strong>Second</strong>, <strong>a CNAME may not share a name with any other record</strong>, and the zone apex (the bare name <code>labflow.vn</code>) always carries SOA/NS records, so a CNAME cannot sit at the apex. Azure solves this with an <strong>alias record</strong>: an A/AAAA record at the apex that points <em>directly at an Azure resource</em> (public IP, Front Door, Traffic Manager…) and follows the resource when its address changes. Aliases have a side benefit: delete the target resource and the record no longer points at an address someone else could grab (see the attacker's corner).</p>

<h3>Run it, step 2 — simulate delegation, CNAME and the private zone</h3>
<p>The program below is a <strong>Node simulation</strong> (not real Azure DNS): it keeps exactly three rules from the Azure DNS and Private DNS documentation — (1) a domain works only when NS at the registrar points to the right servers; (2) a CNAME cannot share a name with another record and cannot sit at the zone apex; (3) a private zone answers only for linked VNets, and each VNet has at most one auto-registration link. It <em>ignores</em> TTL/caching, DNSSEC, Azure's real resolver and every numeric limit. The name-server names in the code (<code>ns1-07.azure-dns.com</code>…) are <strong>FAKE NAMES invented for the example</strong> — the real names of your zone will differ and are assigned by Azure; line <code>[1]</code> of the output carries the same label. It runs on Node 22+ on Mac/Windows/Linux with no network.</p>
<p>Reading the code, if Node is new to you: <code>maychuTen</code> is a "name-server directory" — the key is a name server's name, the value is the zone that server holds (the code needs it to imitate "ask server X, get which answer"). <code>giaiMa(nsRegistrar, host)</code> plays the resolver: it takes the name server the registrar publishes, asks it about <code>host</code> and prints the result. Two less common operators: <code>a ?? b</code> means "use <code>a</code>, unless <code>a</code> is missing (null/undefined), then use <code>b</code>"; <code>x ??= y</code> means "if <code>x</code> is missing, assign <code>x = y</code>" — for example <code>(zone[ten] ??= {})[loai] = 'ok'</code> reads "if this name has no records yet, create an empty object for it, then write the new record into it".</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure DNS thật) — quy tắc theo learn.microsoft.com/azure/dns/dns-overview và /azure/dns/private-dns-overview:
//  (1) tên miền công khai chỉ "sống" khi nhà đăng ký (registrar) trỏ bản ghi NS về đúng bốn máy chủ tên Azure giao cho zone;
//  (2) CNAME không được đứng cùng tên với bản ghi khác (kể cả ở gốc zone) — gốc zone dùng alias record;
//  (3) zone riêng chỉ trả lời cho VNet đã được liên kết; mỗi VNet chỉ có tối đa một liên kết tự đăng ký (registration).
// BỎ QUA: TTL/cache, DNSSEC, split-horizon đầy đủ, resolver 168.63.129.16, giới hạn số liệu. Tên máy chủ tên dưới đây là TỰ ĐẶT cho ví dụ.
console.log('MÔ PHỎNG (không phải Azure DNS thật) — quy tắc theo trang tài liệu Azure DNS / Private DNS&#92;n');

// ---- Phần 1: ủy quyền (delegation) ----
const zoneAzure = { ten: 'labflow-demo.example', nsAzure: ['ns1-07.azure-dns.com', 'ns2-07.azure-dns.net', 'ns3-07.azure-dns.org', 'ns4-07.azure-dns.info'],
  banGhi: { '@': { A: '203.0.113.10' }, www: { CNAME: 'labflow-demo.example' } } };
// maychuTen = "danh bạ máy chủ tên": khoá là tên một name server, giá trị là zone mà máy đó đang giữ (giả lập: hỏi tên nào thì lấy zone của tên đó).
const maychuTen = { 'ns1-07.azure-dns.com': zoneAzure, 'ns.nha-cung-cap-cu.example': { ten: 'labflow-demo.example', banGhi: { www: { A: '198.51.100.5' } } } };
// giaiMa(nsRegistrar, host) đóng vai resolver: lấy name server ĐẦU TIÊN registrar công bố, hỏi nó về host.
// Cú pháp lạ: "a ?? b" = dùng a, trừ khi a là null/undefined thì dùng b.
function giaiMa(nsRegistrar, host) {
  const sub = host === zoneAzure.ten ? '@' : host.replace('.' + zoneAzure.ten, '');
  const ns = nsRegistrar[0];
  const z = maychuTen[ns];
  if (!z) return &#96;registrar trỏ NS tới &#36;{ns}: máy chủ đó không có zone -&gt; SERVFAIL/NXDOMAIN&#96;;
  let b = z.banGhi[sub];
  if (!b) return &#96;hỏi &#36;{ns}: không có bản ghi &#36;{sub} -&gt; NXDOMAIN&#96;;
  if (b.CNAME) { const t = b.CNAME; const x = z.banGhi[t === z.ten ? '@' : t]; b = x ?? b; return &#96;hỏi &#36;{ns}: &#36;{host} CNAME &#36;{t} -&gt; A &#36;{b.A}&#96;; }
  return &#96;hỏi &#36;{ns}: &#36;{host} A &#36;{b.A}&#96;;
}
console.log('[1] Ủy quyền zone công khai   (TÊN GIẢ: mọi tên name server dưới đây do ví dụ tự đặt, không phải máy chủ Azure thật)');
console.log('  registrar vẫn trỏ NS cũ  :', giaiMa(['ns.nha-cung-cap-cu.example'], 'www.labflow-demo.example'));
console.log('  registrar đã đổi NS Azure :', giaiMa(zoneAzure.nsAzure, 'www.labflow-demo.example'));
console.log('  registrar NS sai chính tả :', giaiMa(['ns1-70.azure-dns.com'], 'www.labflow-demo.example'));

// ---- Phần 2: CNAME và gốc zone ----
function themBanGhi(zone, ten, loai) {
  const co = Object.keys(zone[ten] ?? {});
  if (loai === 'CNAME' &amp;&amp; ten === '@') return 'TỪ CHỐI: gốc zone luôn có SOA/NS nên không đặt CNAME được — dùng alias record trỏ vào tài nguyên Azure';
  if (loai === 'CNAME' &amp;&amp; co.length) return &#96;TỪ CHỐI: &#36;{ten} đã có &#36;{co.join('+')}, CNAME không được đứng chung tên&#96;;
  if (loai !== 'CNAME' &amp;&amp; co.includes('CNAME')) return &#96;TỪ CHỐI: &#36;{ten} đang là CNAME&#96;;
  // "x ??= y" = nếu x chưa có (null/undefined) thì gán x = y; ở đây: nếu tên chưa có bản ghi nào thì tạo object rỗng, rồi ghi bản ghi mới vào.
  (zone[ten] ??= {})[loai] = 'ok'; return 'chấp nhận';
}
console.log('&#92;n[2] CNAME và gốc zone');
const z2 = { api: { A: 'x' } };
console.log('  CNAME ở gốc zone (@)      :', themBanGhi(z2, '@', 'CNAME'));
console.log('  CNAME cho api (đã có A)   :', themBanGhi(z2, 'api', 'CNAME'));
console.log('  CNAME cho docs (tên mới)  :', themBanGhi(z2, 'docs', 'CNAME'));
console.log('  thêm A vào docs (là CNAME):', themBanGhi(z2, 'docs', 'A'));

// ---- Phần 3: zone riêng ----
const zRieng = { ten: 'labflow.internal', lienKet: [], banGhi: {} };
function lienKet(vnet, dangKy) {
  if (dangKy &amp;&amp; zRieng.lienKet.some((l) =&gt; l.vnet === vnet &amp;&amp; l.dangKy)) return 'TỪ CHỐI';
  zRieng.lienKet.push({ vnet, dangKy }); return &#96;liên kết &#36;{vnet} (registration=&#36;{dangKy})&#96;;
}
function taoVm(vnet, ten, ip) { const l = zRieng.lienKet.find((x) =&gt; x.vnet === vnet); if (l?.dangKy) { zRieng.banGhi[&#96;&#36;{ten}.&#36;{zRieng.ten}&#96;] = ip; return &#96;tự đăng ký &#36;{ten}.&#36;{zRieng.ten} -&gt; &#36;{ip}&#96;; } return &#96;&#36;{ten}: VNet &#36;{vnet} không bật registration, không tự có bản ghi&#96;; }
function hoi(vnet, ten) { const l = zRieng.lienKet.some((x) =&gt; x.vnet === vnet); const ip = zRieng.banGhi[ten]; return !l ? &#96;từ &#36;{vnet}: &#36;{ten} -&gt; NXDOMAIN (VNet chưa liên kết zone)&#96; : ip ? &#96;từ &#36;{vnet}: &#36;{ten} -&gt; &#36;{ip}&#96; : &#96;từ &#36;{vnet}: &#36;{ten} -&gt; NXDOMAIN (chưa có bản ghi)&#96;; }
console.log('&#92;n[3] Zone riêng labflow.internal');
console.log(' ', lienKet('vnet-labflow', true));
console.log(' ', lienKet('vnet-hub', false));
console.log(' ', taoVm('vnet-labflow', 'vm-app', '10.20.1.4'));
console.log(' ', taoVm('vnet-hub', 'vm-jump', '10.30.0.4'));
console.log(' ', hoi('vnet-labflow', 'vm-app.labflow.internal'));
console.log(' ', hoi('vnet-hub', 'vm-app.labflow.internal'));
console.log(' ', hoi('vnet-hub', 'vm-jump.labflow.internal'));
console.log(' ', hoi('vnet-ngoai', 'vm-app.labflow.internal'));
console.log('  liên kết registration thứ hai cho cùng vnet-labflow:', lienKet('vnet-labflow', true));</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DNS thật) — quy tắc theo trang tài liệu Azure DNS / Private DNS

[1] Ủy quyền zone công khai   (TÊN GIẢ: mọi tên name server dưới đây do ví dụ tự đặt, không phải máy chủ Azure thật)
  registrar vẫn trỏ NS cũ  : hỏi ns.nha-cung-cap-cu.example: www.labflow-demo.example A 198.51.100.5
  registrar đã đổi NS Azure : hỏi ns1-07.azure-dns.com: www.labflow-demo.example CNAME labflow-demo.example -&gt; A 203.0.113.10
  registrar NS sai chính tả : registrar trỏ NS tới ns1-70.azure-dns.com: máy chủ đó không có zone -&gt; SERVFAIL/NXDOMAIN

[2] CNAME và gốc zone
  CNAME ở gốc zone (@)      : TỪ CHỐI: gốc zone luôn có SOA/NS nên không đặt CNAME được — dùng alias record trỏ vào tài nguyên Azure
  CNAME cho api (đã có A)   : TỪ CHỐI: api đã có A, CNAME không được đứng chung tên
  CNAME cho docs (tên mới)  : chấp nhận
  thêm A vào docs (là CNAME): TỪ CHỐI: docs đang là CNAME

[3] Zone riêng labflow.internal
  liên kết vnet-labflow (registration=true)
  liên kết vnet-hub (registration=false)
  tự đăng ký vm-app.labflow.internal -&gt; 10.20.1.4
  vm-jump: VNet vnet-hub không bật registration, không tự có bản ghi
  từ vnet-labflow: vm-app.labflow.internal -&gt; 10.20.1.4
  từ vnet-hub: vm-app.labflow.internal -&gt; 10.20.1.4
  từ vnet-hub: vm-jump.labflow.internal -&gt; NXDOMAIN (chưa có bản ghi)
  từ vnet-ngoai: vm-app.labflow.internal -&gt; NXDOMAIN (VNet chưa liên kết zone)
  liên kết registration thứ hai cho cùng vnet-labflow: TỪ CHỐI</div>
<p>Reading the result:</p>
<ul>
<li><strong>[1]</strong> The same question "where is www?" gives three different answers purely because of NS at the registrar: still pointing at the old provider gives the old IP; pointing at Azure gives the new IP; one wrong digit in the name-server name gives no answer at all. This is reason number one for "I created the zone and the site is not up".</li>
<li><strong>[2]</strong> A CNAME is rejected at the zone apex and at a name that already has another record — the alias record is the way out for the apex.</li>
<li><strong>[3]</strong> A linked VNet (even one without registration) can look up names; an unlinked VNet gets NXDOMAIN (name does not exist). With <code>registration</code> on, a VM you create gets an A record automatically; with it off you add one yourself. A second auto-registration link for the same VNet is rejected.</li>
</ul>
<p>(This is a simulation — every line is computed by the code from the rules, not an answer from Azure.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — create a zone, add records, test in a browser, see it is not live, and conclude "Azure is broken".</strong> The browser asks through your ISP's resolver, which may still hold the old NS for its TTL; or the registrar never changed NS at all. Analyse in order: (1) ask the Azure name server <em>directly</em> (<code>dig @ns1-xx.azure-dns.com www.your-domain A</code>; on Windows <code>nslookup www.your-domain ns1-xx.azure-dns.com</code>) — if that returns the right IP, the zone is fine; (2) ask which NS is currently published (<code>dig NS your-domain</code>) — if it is not the four Azure servers yet, the work is at the registrar; (3) only when both are right, wait for caches. And never delete the old zone at the previous provider before the new NS has taken effect.</p></div>

<h3>Private zones, registration and hybrid DNS</h3>
<p>A <strong>Private DNS zone</strong> is an internal phone book, and it "listens" only to VNets that have a <strong>virtual network link</strong>. Each link has two modes: <em>resolution only</em> (VMs in the VNet can look up names in the zone) or additionally <strong>auto-registration</strong> (a VM created in the VNet gets an A record in the zone automatically, and the record disappears with the VM). Each VNet can have only one auto-registration link, but it can have resolution links to several zones. A VM in Azure asks DNS through the Azure-provided resolver (virtual address <code>168.63.129.16</code>) by default, and that resolver already knows the private zones linked to the VM's VNet — you install nothing.</p>
<p>With a customer office the problem becomes <strong>hybrid DNS</strong>: machines in the office must resolve <code>db.labflow.internal</code> (a private zone in Azure), and VMs in Azure must resolve <code>sv-file.corp.khach.local</code> (the customer's DNS). The answer is <strong>Azure DNS Private Resolver</strong>: an <em>inbound endpoint</em> (a private IP in the VNet that the customer's DNS forwards questions to) and an <em>outbound endpoint</em> with a <em>forwarding ruleset</em> (a rule such as "for names ending in corp.khach.local, ask the customer's DNS"). It is the same model as the inbound/outbound endpoints of Route 53 Resolver. Two details that bite in real work: the inbound endpoint needs its own <strong>dedicated subnet</strong> (at least /28) <em>delegated</em> to <code>Microsoft.Network/dnsResolvers</code> — not shared with VMs; and if the VNet uses <strong>custom DNS</strong> (the VNet is configured to point at another DNS machine instead of Azure's default resolver) VMs will <em>not</em> see the private zone unless that DNS machine forwards to the inbound endpoint or to <code>168.63.129.16</code> — the most ordinary cause of "the private zone has the record but the VM still gets NXDOMAIN". The /28 figure and the delegation service name follow the Private Resolver documentation; re-check the current page before you build.</p>
<p>Picture of the two directions (an illustration, not real output; the IPs are assumptions):</p>
<pre><code class="language-text">office PC -&gt; corp DNS 192.168.50.10 -&gt; inbound endpoint 10.20.8.4 -&gt; Azure resolver -&gt; db.labflow.internal = 10.20.1.20
Azure VM -&gt; Azure resolver -&gt; forwarding ruleset (corp.khach.local) -&gt; outbound endpoint -&gt; corp DNS 192.168.50.10 -&gt; sv-file.corp.khach.local</code></pre>

<h3>Part B — Bastion: reaching a machine without opening port 22</h3>
<p>The "easy" way to SSH into a VM is to give it a public IP and open port 22 to everyone. That means anybody on the internet can knock, and automated scanners will try passwords and keys all day. <strong>Azure Bastion</strong> removes the need: it is a service operated by Azure and <em>placed inside your VNet</em>. The user signs in to the portal (or uses <code>az network bastion ssh</code>), connects to Bastion over TLS, and Bastion opens the SSH/RDP session to the VM's <strong>private IP</strong>. The VM needs no public IP and its NSG needs no port 22 from the internet.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">You sign in to Azure (Entra ID)</div><div class="lz-nsub">You need read permission on the VM, its NIC and the Bastion resource itself (Azure RBAC, lesson 2.2) — without it you do not even see the Connect button.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bastion accepts the TLS connection</div><div class="lz-nsub">Bastion sits in a subnet named exactly <code>AzureBastionSubnet</code> (at least /26 according to the documentation) and has its own Standard public IP — the only door to the street.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The VM's NSG allows the Bastion range</div><div class="lz-nsub">Rule: allow port 22 (or 3389) from the <code>AzureBastionSubnet</code> range; no rule exists for the internet. (This is the <em>VM's</em> NSG; <code>AzureBastionSubnet</code> has its own required rules if you attach an NSG to it — see just below.)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">SSH/RDP session to the VM's private IP</div><div class="lz-nsub">You still present the VM's SSH key or password — Bastion opens the road, it does not replace the machine's authentication.</div></div></div>
</div>
<p><strong>SKU</strong> (service tier): the CLI offers four values — <code>Developer</code>, <code>Basic</code>, <code>Standard</code>, <code>Premium</code>. Developer is a light tier for experiments (the CLI help says it does not require <code>AzureBastionSubnet</code>, and the <code>--public-ip-address</code> parameter reads "Required for all SKUs but Developer SKU"); the other tiers deploy a dedicated host in that subnet. To use the SSH/RDP clients already on your machine (<code>az network bastion ssh</code>, <code>rdp</code>, <code>tunnel</code>) you need tunneling enabled (<code>--enable-tunneling</code>) on Standard or higher according to the documentation — check the official SKU comparison, because what each tier includes changes over time. Bastion is billed by how long it exists plus data transferred; read the official pricing page instead of guessing.</p>
<div class="callout warn"><p><strong>If you attach an NSG to AzureBastionSubnet, it must contain the required rules.</strong> This is the most common trap on the job: a security team sees a subnet "with no NSG", attaches a default-deny NSG to it, and then Bastion either fails to deploy or deploys but cannot connect. The minimum rule set (per the "Bastion NSG" page — <em>check the current list</em>, because ports/tags can change with the SKU):</p>
<ul>
<li><strong>Inbound:</strong> 443 from <code>Internet</code> (users reaching Bastion); 443 from <code>GatewayManager</code> (the Azure control plane); 443 from <code>AzureLoadBalancer</code> (health probes); 8080 and 5701 from <code>VirtualNetwork</code> to <code>VirtualNetwork</code> (the data plane between Bastion components).</li>
<li><strong>Outbound:</strong> 22 and 3389 to <code>VirtualNetwork</code> (so Bastion can open SSH/RDP to VMs); 443 to <code>AzureCloud</code> (reporting/diagnostics); the same internal 8080/5701 pair inside the VNet; the official page may also list port 80 to the Internet for fetching session information.</li>
</ul>
<p>Miss one rule and one of two things happens: Bastion errors out on creation, or it is created but the Connect button never gets in. The easiest way while you are learning: do not attach an NSG to <code>AzureBastionSubnet</code>; if policy forces you to, copy the exact rule set from the documentation page.</p></div>

<h3>How Bastion differs from Session Manager, and other ways in that need no port 22</h3>
<ul>
<li><strong>Session Manager (AWS)</strong>: an SSM agent runs <em>on the machine</em>, the machine calls out to the service over port 443, permission is checked with IAM, and sessions can be logged. No special subnet, but the machine needs the agent and a route out to the service.</li>
<li><strong>Azure Bastion</strong>: a service <em>inside the VNet</em>, nothing installed on the machine, but it needs a dedicated subnet and is billed for as long as it exists. The nearest AWS equivalent in shape is EC2 Instance Connect Endpoint (also an endpoint inside the VPC).</li>
<li><strong>Run Command</strong> (<code>az vm run-command invoke</code>): runs one command through the Azure platform with no network path to the VM — good for small jobs, poor for long interactive sessions.</li>
<li><strong>Just-in-time (JIT) VM access</strong> from Microsoft Defender for Cloud: still uses a public IP but opens an NSG rule only temporarily for your IP, then closes it. Very different from "open forever".</li>
<li><strong>A VPN</strong> (part C): joins your machine or the office to the VNet so you SSH over private IP as if you sat inside the network.</li>
</ul>

<h3>Run it, step 3 — is this VM's NSG exposing port 22?</h3>
<p>Lesson 3.1 taught the NSG rules: evaluated from low priority number to high, stop at the first match, and three default rules exist. The program below (a <strong>simulation</strong>, reading the lesson's <code>nsg-vm.json</code>) applies exactly those rules to three scenarios and asks: does port 22 get through from three sources — a stranger on the internet, Bastion, and another machine in the VNet? It <em>ignores</em> real service tags (it only imitates <code>Internet</code> and <code>VirtualNetwork</code> by address range), ASGs and NIC-level NSGs.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "Network security groups" (learn.microsoft.com/azure/virtual-network/network-security-groups-overview):
// quy tắc chạy từ priority nhỏ tới lớn, khớp là dừng; ba quy tắc inbound mặc định 65000/65001/65500.
// BỎ QUA: service tag thật (chỉ giả lập Internet/VirtualNetwork), ASG, NSG ở NIC + subnet, quy tắc outbound.
import { readFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./nsg-vm.json', import.meta.url), 'utf8'));
const ip2n = (s) =&gt; s.split('.').reduce((a, b) =&gt; ((a &lt;&lt; 8) | Number(b)) &gt;&gt;&gt; 0, 0);
const inCidr = (ip, cidr) =&gt; {
  const [base, len] = cidr.split('/'); const m = len === '0' ? 0 : (0xffffffff &lt;&lt; (32 - Number(len))) &gt;&gt;&gt; 0;
  return (ip2n(ip) &amp; m) === (ip2n(base) &amp; m);
};
const rieng = (ip) =&gt; ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some((c) =&gt; inCidr(ip, c));
const khop = (src, ip) =&gt; {
  if (src === '*') return true;
  if (src === 'Internet') return !rieng(ip);
  if (src === 'VirtualNetwork') return cfg.vnetAddressSpace.some((c) =&gt; inCidr(ip, c));
  return inCidr(ip, src.includes('/') ? src : src + '/32');
};
const macDinh = [
  { name: 'AllowVnetInBound', priority: 65000, access: 'Allow', port: '*', source: 'VirtualNetwork' },
  { name: 'AllowAzureLoadBalancerInBound', priority: 65001, access: 'Allow', port: '*', source: 'AzureLoadBalancer' },
  { name: 'DenyAllInBound', priority: 65500, access: 'Deny', port: '*', source: '*' },
];
function danhGia(rules, ip, port) {
  const tatCa = [...rules, ...macDinh].sort((a, b) =&gt; a.priority - b.priority);
  for (const r of tatCa) {
    if (r.source === 'AzureLoadBalancer') continue;
    if ((r.port === '*' || r.port === port) &amp;&amp; khop(r.source, ip)) return &#96;&#36;{r.access.toUpperCase()} bởi &#36;{r.name} (priority &#36;{r.priority})&#96;;
  }
}
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang Network security groups của Microsoft Learn&#92;n');
const nguon = [['máy lạ trên Internet', '203.0.113.77'], ['Bastion (trong AzureBastionSubnet)', '10.20.254.10'], ['máy khác trong VNet', '10.20.1.9']];
for (const [ten, rules] of Object.entries(cfg.kichBan)) {
  console.log(&#96;== &#36;{ten}&#96;);
  for (const [nhan, ip] of nguon) console.log(&#96;   cổng 22 từ &#36;{nhan.padEnd(36)} -&gt; &#36;{danhGia(rules, ip, 22)}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang Network security groups của Microsoft Learn

== A-mo-SSH-cho-ca-the-gioi
   cổng 22 từ máy lạ trên Internet                 -&gt; ALLOW bởi allow-ssh-any (priority 300)
   cổng 22 từ Bastion (trong AzureBastionSubnet)   -&gt; ALLOW bởi allow-ssh-any (priority 300)
   cổng 22 từ máy khác trong VNet                  -&gt; ALLOW bởi allow-ssh-any (priority 300)
== B-chi-mo-cho-Bastion
   cổng 22 từ máy lạ trên Internet                 -&gt; DENY bởi deny-all-in (priority 4000)
   cổng 22 từ Bastion (trong AzureBastionSubnet)   -&gt; ALLOW bởi allow-ssh-from-bastion (priority 100)
   cổng 22 từ máy khác trong VNet                  -&gt; DENY bởi deny-all-in (priority 4000)
== C-quen-chan-VirtualNetwork
   cổng 22 từ máy lạ trên Internet                 -&gt; DENY bởi DenyAllInBound (priority 65500)
   cổng 22 từ Bastion (trong AzureBastionSubnet)   -&gt; ALLOW bởi allow-ssh-from-bastion (priority 100)
   cổng 22 từ máy khác trong VNet                  -&gt; ALLOW bởi AllowVnetInBound (priority 65000)</div>
<ul>
<li><strong>Scenario A</strong> — a rule for "everywhere" (<code>*</code>): a stranger on the internet gets in. This is the configuration this lesson wants you never to leave behind.</li>
<li><strong>Scenario B</strong> — open for the Bastion range plus a deny-all at priority 4000: only Bastion gets through, even other machines in the VNet do not (if that is what you want).</li>
<li><strong>Scenario C</strong> — only the Bastion rule, forgetting the deny: the internet is still blocked (thanks to the default <code>DenyAllInBound</code>), but <em>every machine in the VNet</em> can still SSH thanks to the default <code>AllowVnetInBound</code>. A compromised machine inside the VNet can SSH to the others — which is why you need an explicit deny when you want "Bastion only".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — deploying Bastion and leaving the old SSH rule in place.</strong> Bastion only <em>adds</em> a safe way in; it does not remove the dangerous one. If the NSG still allows 22 from <code>*</code> or <code>Internet</code>, and the VM still has a public IP, attackers can knock exactly as before. What to do after Bastion exists: remove the public IP from the VM (if no longer needed), delete the 22/3389 rules from the internet, prove it by trying SSH straight from your own machine and seeing the connection time out, and only then call it done. Also, Bastion is billed by the hour while it exists: after a lab, delete the whole resource group.</p></div>

<h3>Part C — Connecting the customer's office network to Azure</h3>
<p>There are four ways to connect, from cheap and quick to expensive and solid:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ExpressRoute</span><span class="lz-v">A private line leased through a connectivity provider; it does not cross the public internet. It must be ordered from a carrier (takes time) and needs an ExpressRoute gateway in the GatewaySubnet. It is private by default but does not encrypt the content on its own.</span></div>
<div class="lz-layer"><span class="lz-k">Site-to-Site VPN (S2S)</span><span class="lz-v">An IPsec/IKE tunnel between the office's VPN device and Azure's VPN Gateway, crossing the internet but encrypted. Can be set up in hours if the customer has a compatible VPN device.</span></div>
<div class="lz-layer"><span class="lz-k">Point-to-Site VPN (P2S)</span><span class="lz-v">Individual machines dial into the VNet. Good for remote engineers, not for connecting a whole office.</span></div>
<div class="lz-layer"><span class="lz-k">VNet peering</span><span class="lz-v">Connects only two VNets inside Azure (lesson 3.1) — nothing to do with an office. With a VPN Gateway in one VNet, peering has a <strong>gateway transit</strong> switch (lets a peered neighbour VNet "borrow" this VPN Gateway to reach the office instead of building a second gateway — for example a hub VNet holds the gateway and spoke VNets share it).</span></div>
</div>
<p>On the AWS side the cheap-fast option is Site-to-Site VPN and the expensive-solid option is Direct Connect — Azure mirrors that with S2S VPN and ExpressRoute. For a typical outsourcing customer the path is usually: <strong>S2S VPN first</strong> (fast, enough for the early phase), ExpressRoute only when the customer already has a carrier contract or needs steady bandwidth/latency. For bandwidth figures, SLAs and prices of each SKU, read the official pages; do not copy them from this lesson.</p>

<h3>S2S VPN: four pieces (GatewaySubnet + three resources) and one shared key</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Piece 1 · subnet</span><span class="lz-t">GatewaySubnet</span><span class="lz-d">A subnet named exactly GatewaySubnet inside the VNet, /27 or larger recommended. Only the gateway lives here, no VMs.</span></div>
<div class="lz-step"><span class="lz-k">Resource 1</span><span class="lz-t">Virtual network gateway (type Vpn)</span><span class="lz-d">The Azure-side gateway plus a public IP. RouteBased is the default type. It takes a fairly long time to deploy and is billed by the hour.</span></div>
<div class="lz-step"><span class="lz-k">Resource 2</span><span class="lz-t">Local network gateway</span><span class="lz-d">A "description" of the customer's side: the VPN device's public IP and the customer's internal ranges (for example 192.168.50.0/24).</span></div>
<div class="lz-step"><span class="lz-k">Resource 3</span><span class="lz-t">Connection (IPsec)</span><span class="lz-d">Joins the two ends with a shared key both sides enter identically. With BGP (defined below the diagram), the address ranges of both sides are exchanged automatically.</span></div>
</div>
<p><strong>BGP</strong> (Border Gateway Protocol — the protocol routers use to tell each other "these are the address ranges I hold"): without BGP you declare the customer's ranges by hand in the local network gateway (static routing), and when the customer adds a range you must edit it by hand; with BGP a new range on the customer side propagates to Azure by itself. This lesson uses the static way for simplicity.</p>
<p>Two things to watch: <strong>(1)</strong> both ends must use <em>the same shared key</em> and the same IPsec/IKE parameters; a mismatch on one side and the tunnel will not come up. The shared key is a secret: keep it in Key Vault or a sensitive variable, never in shell history or a code file. <strong>(2)</strong> The two sides must <em>not overlap in addresses</em>: if the customer's network collides with your VNet address space, the router cannot tell which side a packet belongs to. You learned CIDR planning in lesson 3.1 — now is when a bad plan costs you.</p>

<h3>Run it, step 4 — check the customer's addresses before building a gateway</h3>
<p>The program below does real CIDR arithmetic (not a service simulation), reading <code>hybrid.json</code>: the LabFlow VNet uses <code>10.20.0.0/16</code>, two customers (names and ranges are hypothetical) and two GatewaySubnet candidates. It answers: which customer can connect as far as addresses go, and which GatewaySubnet has the right name, is large enough, lies inside the VNet and overlaps no other subnet.</p>
<pre><code class="language-javascript">// Tính thật (không phải mô phỏng dịch vụ): kiểm chồng lấn CIDR và GatewaySubnet trước khi nối mạng lai.
// Quy tắc: không thể định tuyến giữa hai mạng có dải địa chỉ chồng nhau; subnet cho gateway phải tên đúng "GatewaySubnet";
// Microsoft khuyến nghị /27 trở lên (trang VPN Gateway: Gateway subnet).
import { readFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./hybrid.json', import.meta.url), 'utf8'));
const rng = (cidr) =&gt; { const [b, l] = cidr.split('/'); const base = b.split('.').reduce((a, x) =&gt; ((a &lt;&lt; 8) | Number(x)) &gt;&gt;&gt; 0, 0);
  const size = 2 ** (32 - Number(l)); const s = Math.floor(base / size) * size; return [s, s + size - 1]; };
const chong = (a, b) =&gt; { const [a1, a2] = rng(a), [b1, b2] = rng(b); return a1 &lt;= b2 &amp;&amp; b1 &lt;= a2; };
const soIp = (c) =&gt; 2 ** (32 - Number(c.split('/')[1]));
console.log(&#96;VNet &#36;{cfg.vnet.name}: &#36;{cfg.vnet.addressSpace.join(', ')}&#96;);
for (const kh of cfg.khachHang) {
  const dung = [];
  for (const p of kh.prefixes) for (const v of cfg.vnet.addressSpace) if (chong(p, v)) dung.push(&#96;&#36;{p} chồng &#36;{v}&#96;);
  console.log(&#96;&#36;{kh.ten}: &#36;{dung.length ? 'KHÔNG NỐI ĐƯỢC — ' + dung.join('; ') : 'không chồng lấn, nối được về mặt địa chỉ'}&#96;);
}
const kt = (g) =&gt; {
  const loi = [];
  if (g.name !== 'GatewaySubnet') loi.push('tên phải đúng là GatewaySubnet');
  if (Number(g.cidr.split('/')[1]) &gt; 27) loi.push(&#96;/&#36;{g.cidr.split('/')[1]} nhỏ hơn mức khuyến nghị /27&#96;);
  if (!cfg.vnet.addressSpace.some((v) =&gt; chong(g.cidr, v) &amp;&amp; rng(g.cidr)[0] &gt;= rng(v)[0] &amp;&amp; rng(g.cidr)[1] &lt;= rng(v)[1])) loi.push('nằm ngoài address space của VNet');
  for (const [n, c] of Object.entries(cfg.vnet.subnets)) if (c !== g.cidr &amp;&amp; n !== g.name &amp;&amp; chong(c, g.cidr)) loi.push(&#96;chồng subnet &#36;{n}&#96;);
  return loi.length ? 'SAI — ' + loi.join('; ') : 'ĐẠT';
};
const tot = { name: 'GatewaySubnet', cidr: cfg.vnet.subnets.GatewaySubnet };
console.log(&#96;GatewaySubnet &#36;{tot.cidr} (&#36;{soIp(tot.cidr)} địa chỉ): &#36;{kt(tot)}&#96;);
console.log(&#96;GatewaySubnet &#36;{cfg.gatewaySubnetXau.cidr} (&#36;{soIp(cfg.gatewaySubnetXau.cidr)} địa chỉ): &#36;{kt(cfg.gatewaySubnetXau)}&#96;);</code></pre>
<div class="out">VNet vnet-labflow: 10.20.0.0/16
Khách A (văn phòng Tokyo): KHÔNG NỐI ĐƯỢC — 10.20.5.0/24 chồng 10.20.0.0/16
Khách B (văn phòng Osaka): không chồng lấn, nối được về mặt địa chỉ
GatewaySubnet 10.20.255.0/27 (32 địa chỉ): ĐẠT
GatewaySubnet 10.20.255.0/28 (16 địa chỉ): SAI — /28 nhỏ hơn mức khuyến nghị /27</div>
<p>Customer A uses <code>10.20.5.0/24</code>, which sits entirely inside LabFlow's <code>10.20.0.0/16</code> ⇒ it cannot connect until one side changes range (or uses NAT — see the one-line example just below). Customer B uses <code>192.168.50.0/24</code> and <code>172.30.0.0/20</code> ⇒ no collision. The last line shows a <code>/28</code> GatewaySubnet below the recommended <code>/27</code>. This ten-second check can save an afternoon spent waiting for a gateway to finish and then discovering the mistake.</p>
<p><strong>NAT</strong> (Network Address Translation — a device in the middle "rewrites" packet addresses as they pass) is the way out when nobody can change a range. One-line example: Azure and the customer office both use <code>10.0.0.0/16</code>; the customer side tells Azure its range "appears" as <code>172.31.0.0/16</code>, so a machine in Azure calls <code>172.31.5.9</code> and the NAT device turns it into the customer's <code>10.0.5.9</code> (replies must be translated back too). It works, but adds a translation table to manage and makes debugging harder (logs show rewritten addresses), so changing the range on day one is still cheaper.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — deploying the VPN Gateway first and asking about the customer's address ranges afterwards.</strong> A gateway takes a long time to deploy and is billed by the hour as soon as it exists. If the customer's addresses overlap your VNet you must change the VNet's address space (touching every subnet, peering and private endpoint) or ask the customer to change theirs. The right order: <em>ask for the customer's internal ranges → run the overlap check → plan the GatewaySubnet → only then deploy</em>. Any office may already use <code>192.168.0.0/24</code> or <code>10.0.0.0/24</code>, so choose a less common range for the VNet from day one.</p></div>

<h3>ExpressRoute and Virtual WAN in one paragraph</h3>
<p><strong>ExpressRoute</strong> is a private line: a connectivity provider pulls a <em>circuit</em> from the customer's office or data centre to a Microsoft meeting point; inside Azure an ExpressRoute gateway in the GatewaySubnet brings traffic into the VNet. The commonly misunderstood point: <em>private does not mean encrypted</em> — to encrypt you must run an IPsec VPN over it or use MACsec (with ExpressRoute Direct), according to the documentation. <strong>Virtual WAN</strong> is a service that gathers many sites, VPNs and ExpressRoute into a hub managed by Azure — close in role to Transit Gateway on AWS; at this overview level just remember it exists for many offices, and do not build it for one customer with one site.</p>

<h3>Which one: a quick decision table</h3>
<table>
<thead><tr><th>Situation</th><th>Choose</th><th>Why</th></tr></thead>
<tbody>
<tr><td>One engineer working remotely needs to reach the VNet</td><td>P2S VPN, or Bastion if only a few machines are needed</td><td>No device needed at the office; Bastion needs no VPN client.</td></tr>
<tr><td>A customer office must call private services in Azure, moderate bandwidth</td><td>S2S VPN</td><td>Fast, cheaper than leasing a line, encrypted out of the box.</td></tr>
<tr><td>The customer needs steady latency and bandwidth, or forbids the internet path</td><td>ExpressRoute (+ encryption if regulation demands it)</td><td>A private line; accept the ordering time and cost.</td></tr>
<tr><td>Many offices + many VNets</td><td>Virtual WAN (or a hand-built hub-and-spoke)</td><td>Central management instead of every pair of tunnels.</td></tr>
<tr><td>Just one web app on one VPS, no office to connect</td><td>None of these</td><td>See the cuongthai.com section below.</td></tr>
</tbody>
</table>

<h3>Run it, step 5 — build real DNS on your account (command sequence)</h3>
<p>This lab lives in its own resource group and uses only DNS (the cheapest part) and an empty VNet; Bastion is in the optional part below because it is billed by the hour. <strong>Before running:</strong> set a budget + alert (lesson 1.4) and sign in with <code>az login</code> as in lesson 0.1. The domain <code>labflow-demo.example</code> is a reserved example name nobody owns; you do not change NS anywhere, you just ask the Azure name server directly. This is a command sequence for <strong>you</strong> to type on your own machine (bash on Mac/Linux; on Windows use Git Bash or WSL, or type the commands one by one into PowerShell). <code>lab.sh</code> passed <code>shellcheck</code> on the authoring machine (see the syntax-check step).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.4 — DNS công khai + DNS riêng (+ Bastion tuỳ chọn). Đặt ngân sách/cảnh báo trước (bài 1.4).
set -euo pipefail
RG="rg-labflow-net34"
LOC="southeastasia"
ZONE="labflow-demo.example"

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc-tap

# 1. Zone công khai + một bản ghi (203.0.113.10 là địa chỉ dành cho ví dụ, RFC 5737)
az network dns zone create --resource-group "$RG" --name "$ZONE"
az network dns record-set a add-record --resource-group "$RG" --zone-name "$ZONE" &#92;
  --record-set-name www --ipv4-address 203.0.113.10 --ttl 300
az network dns zone show --resource-group "$RG" --name "$ZONE" --query nameServers --output tsv

# 2. VNet + zone riêng có tự đăng ký
az network vnet create --resource-group "$RG" --name vnet-lab34 --address-prefixes 10.40.0.0/16 &#92;
  --subnet-name snet-app --subnet-prefixes 10.40.1.0/24
az network private-dns zone create --resource-group "$RG" --name labflow.internal
az network private-dns link vnet create --resource-group "$RG" --zone-name labflow.internal &#92;
  --name link-vnet-lab34 --virtual-network vnet-lab34 --registration-enabled true
az network private-dns record-set a add-record --resource-group "$RG" --zone-name labflow.internal &#92;
  --record-set-name db --ipv4-address 10.40.1.20
az network private-dns record-set a list --resource-group "$RG" --zone-name labflow.internal --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to an Azure account) — on your machine you should see:</strong> (1) <code>az group create</code> returns JSON whose <code>provisioningState</code> is <code>Succeeded</code> with the three tags you set; (2) <code>zone show … --query nameServers</code> prints <strong>four</strong> server names ending in <code>azure-dns.com</code>, <code>.net</code>, <code>.org</code>, <code>.info</code>; (3) the last table lists an A record <code>db</code> with IP <code>10.40.1.20</code> in the zone <code>labflow.internal</code>. <strong>Done when:</strong> you ask an Azure name server directly and get back IP <code>203.0.113.10</code> (see the check command just below).</p></div>
<pre><code class="language-bash"># Mac/Linux (replace ns1-xx... with the first server name the command above printed):
dig +short @ns1-xx.azure-dns.com www.labflow-demo.example A
# Windows (PowerShell or cmd):
nslookup www.labflow-demo.example ns1-xx.azure-dns.com</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine makes no outside network calls) — on your machine you should see:</strong> an answer containing <code>203.0.113.10</code>. If you ask an ordinary resolver instead of the Azure name server you will <em>not</em> see it — because the domain was never delegated; that is exactly what part A teaches.</p></div>

<h3>Optional: Bastion on your account (billed by the hour — clean up immediately)</h3>
<p>Do this only if you already have a small VM with no public IP in <code>snet-app</code> (lesson 4.1 teaches VMs properly). The VM name <code>vm-lab34</code> below is an example. According to the CLI help, the Developer tier requires neither <code>AzureBastionSubnet</code> nor a public IP; check supported regions and conditions on the Bastion page before trying.</p>
<pre><code class="language-bash">az network bastion create --resource-group rg-labflow-net34 --name bas-lab34 &#92;
  --vnet-name vnet-lab34 --sku Developer --location southeastasia
# The native client needs the Standard SKU or higher + tunneling; then:
# az network bastion ssh --name bas-lab34 --resource-group rg-labflow-net34 &#92;
#   --target-resource-id &lt;id-of-the-vm&gt; --auth-type ssh-key --username azureuser --ssh-key ~/.ssh/id_ed25519</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the create command finishes with <code>Succeeded</code> after a wait; in the portal the VM page has Connect → Bastion and opens an SSH session in the browser. <strong>Done when:</strong> you SSH into the VM while it has no public IP and its NSG has no port-22 rule from the internet. Clean up right afterwards with the command below.</p></div>
<pre><code class="language-bash">./lab-don.sh   # contents: az group delete --name rg-labflow-net34 --yes --no-wait; then az group exists</code></pre>
<p><code>lab-don.sh</code> prints <code>false</code> once the deletion has fully finished (if it prints <code>true</code> the delete is still running in the background — wait and ask again). The hybrid-link commands (<code>az network vnet-gateway create</code>, <code>az network local-gateway create</code>, <code>az network vpn-connection create</code>) are <strong>not in this lab</strong>: a gateway takes long to deploy, is billed by the hour and needs a real VPN device on the other side. You have seen their real parameters in step 1; the Terraform configuration below shows how they fit together.</p>

<h3>The same thing in Terraform (preview of lesson 10.2)</h3>
<p><code>main.tf</code> gathers: the public zone, a record, a private zone with auto-registration, a Standard Bastion, a VPN Gateway, a local network gateway and a connection. The shared key comes from a <code>sensitive</code> variable, not from the file. On the authoring machine only <code>terraform fmt</code> can run (Terraform 1.5.7, no provider download without network), so <strong>fmt proves syntax only, not that attribute names match the provider</strong> — attribute names follow the azurerm provider documentation; run <code>terraform validate</code> on your machine after <code>init</code>.</p>
<p><strong>About the VPN Gateway SKU:</strong> the file uses <code>VpnGw1AZ</code> (the availability-zone tier) together with a Standard public IP that has <code>zones</code>, because Microsoft is retiring the non-AZ SKUs (<code>VpnGw1</code>–<code>VpnGw5</code>) and progressively blocking new creation; an <code>apply</code> with a non-AZ SKU may be rejected. The authoring machine has no network, so <strong>the current SKU page has not been checked and this is not validated</strong> against the provider: open Microsoft's "VPN Gateway SKUs" page to confirm the SKU name can still be created in your region, and that the region supports availability zones (both the SKU name and the attribute names may have changed).</p>
<pre><code class="language-text"># DNS công khai + DNS riêng + Bastion + mạng lai (provider azurerm; bài 10.2 sẽ học kỹ).
# CHƯA validate với provider: kiểm lại trang SKU VPN Gateway hiện hành (learn.microsoft.com/azure/vpn-gateway) trước khi apply.
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "vnet_id" { type = string }
variable "bastion_subnet_id" { type = string }
variable "gateway_subnet_id" { type = string }

variable "vpn_shared_key" {
  type      = string
  sensitive = true
}

resource "azurerm_dns_zone" "pub" {
  name                = "labflow-demo.example"
  resource_group_name = var.resource_group_name
}

resource "azurerm_dns_a_record" "www" {
  name                = "www"
  zone_name           = azurerm_dns_zone.pub.name
  resource_group_name = var.resource_group_name
  ttl                 = 300
  records             = ["203.0.113.10"]
}

resource "azurerm_private_dns_zone" "internal" {
  name                = "labflow.internal"
  resource_group_name = var.resource_group_name
}

resource "azurerm_private_dns_zone_virtual_network_link" "labflow" {
  name                  = "link-vnet-labflow"
  resource_group_name   = var.resource_group_name
  private_dns_zone_name = azurerm_private_dns_zone.internal.name
  virtual_network_id    = var.vnet_id
  registration_enabled  = true
}

resource "azurerm_public_ip" "bastion" {
  name                = "pip-bastion-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_bastion_host" "main" {
  name                = "bas-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  sku                 = "Standard"
  tunneling_enabled   = true

  ip_configuration {
    name                 = "configuration"
    subnet_id            = var.bastion_subnet_id
    public_ip_address_id = azurerm_public_ip.bastion.id
  }
}

# SKU VpnGw1AZ (có vùng khả dụng) cần public IP Standard có zones; SKU không-AZ (VpnGw1...) đang bị Microsoft bỏ dần.
resource "azurerm_public_ip" "vpn" {
  name                = "pip-vpngw-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_virtual_network_gateway" "vpn" {
  name                = "vgw-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  type                = "Vpn"
  vpn_type            = "RouteBased"
  sku                 = "VpnGw1AZ"

  ip_configuration {
    name                          = "gwip"
    public_ip_address_id          = azurerm_public_ip.vpn.id
    private_ip_address_allocation = "Dynamic"
    subnet_id                     = var.gateway_subnet_id
  }
}

resource "azurerm_local_network_gateway" "khach_b" {
  name                = "lgw-khach-b"
  location            = var.location
  resource_group_name = var.resource_group_name
  gateway_address     = "198.51.100.1"
  address_space       = ["192.168.50.0/24"]
}

resource "azurerm_virtual_network_gateway_connection" "khach_b" {
  name                       = "cn-labflow-khach-b"
  location                   = var.location
  resource_group_name        = var.resource_group_name
  type                       = "IPsec"
  virtual_network_gateway_id = azurerm_virtual_network_gateway.vpn.id
  local_network_gateway_id   = azurerm_local_network_gateway.khach_b.id
  shared_key                 = var.vpn_shared_key
}</code></pre>
<p>Syntax-check result on the authoring machine (<code>terraform fmt -check</code> for <code>main.tf</code>, and <code>shellcheck</code> for the two lab scripts):</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import { chmodSync } from 'node:fs';
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const dir = 'chay/azd-3-4-dns-bastion-vpn/';
console.log('$ terraform version | head -1');
console.log(execFileSync('terraform', ['version'], { env, encoding: 'utf8' }).split('&#92;n')[0]);
console.log('$ terraform fmt -check -diff -no-color main.tf');
try {
  const o = execFileSync('terraform', ['fmt', '-check', '-diff', '-no-color', dir + 'main.tf'], { env, encoding: 'utf8' });
  console.log(o.trim() || '(không in gì: tệp đã đúng định dạng)'); console.log('mã thoát: 0');
} catch (e) { console.log(String(e.stdout ?? '') + String(e.stderr ?? '')); console.log('mã thoát:', e.status); }
for (const f of ['lab.sh', 'lab-don.sh']) {
  chmodSync(dir + f, 0o755);
  console.log(&#96;$ shellcheck &#36;{f}&#96;);
  try { execFileSync('shellcheck', [dir + f], { encoding: 'utf8' }); console.log('(không cảnh báo)'); console.log('mã thoát: 0'); }
  catch (e) { console.log(String(e.stdout ?? '')); console.log('mã thoát:', e.status); }
}</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7
$ terraform fmt -check -diff -no-color main.tf
(không in gì: tệp đã đúng định dạng)
mã thoát: 0
$ shellcheck lab.sh
(không cảnh báo)
mã thoát: 0
$ shellcheck lab-don.sh
(không cảnh báo)
mã thoát: 0</div>
<p>(This Terraform is not applied in the lesson — it needs the azurerm provider and an Azure account; the equivalent behaviour at the level of names and addresses ran in demos 2 and 4 above. Pinned provider versions for a real run come in lesson 10.2.)</p>

<h3>What if… — and the attacker's corner</h3>
<ul>
<li><strong>What if I delete a VM but leave the record pointing at its IP?</strong> The record is now "dangling". If that address or service name is later handed to someone else, a stranger may serve content under your domain — a subdomain takeover. Prevention: use alias records for Azure resources, and remove records when you delete resources (put it on the clean-up checklist). Attacks on DNS get their own lessons in the network-security course (in preparation).</li>
<li><strong>What if I open SSH to the internet "just for a moment"?</strong> Automated scanners constantly try common accounts and passwords against every public address; "temporary" often becomes "forgotten". Even if you use keys rather than passwords, sshd is still software: the backdoor in xz-utils/liblzma discovered in March 2024 targeted sshd, and the person who found it (Andres Freund) reported on the oss-security list after noticing SSH logins using unusual CPU (CVE-2024-3094). Not exposing the port means a remote attacker has no path to that software. This is an attack-surface argument; it does not replace patching.</li>
<li><strong>What if I forget to delete Bastion or the VPN Gateway after a lab?</strong> (hypothetical scenario) At month end you see a line in Cost Management for something you no longer use. Both are billed for how long they exist, not how much you use them. Prevention: budget + alert first (lesson 1.4), a dedicated resource group for labs, <code>az group delete</code> at the end of the session.</li>
<li><strong>What if the VPN shared key leaks?</strong> Someone with the key who knows the gateway IP can try to set up a rogue tunnel. Prevention: a long random key kept in Key Vault, rotated when anyone who knew it leaves the project; if the customer uses certificates instead of a shared key, follow the VPN Gateway certificate-authentication guide.</li>
<li><strong>What if private DNS returns NXDOMAIN although the record exists?</strong> In order: is the VNet of the asking machine linked to the zone (scenario [3] above), is that machine using Azure's resolver or a custom DNS setting, is the name spelled with the zone's suffix.</li>
</ul>

<h3>cuongthai.com: one VPS + Compose — how are these three jobs handled today?</h3>
<p><strong>Names:</strong> cuongthai.com uses Cloudflare as DNS and proxy — playing exactly the role Azure DNS plays in part A: it holds the zone, and the domain is delegated to Cloudflare through NS at the registrar. If you ever moved to Azure DNS the process is the same five steps, remembering that Cloudflare's proxy and WAF are something Azure DNS does <em>not</em> have (Azure has Front Door, lesson 3.3). <strong>Back door:</strong> check one thing yourself — if the VPS allows SSH from anywhere, are you restricting it with keys instead of passwords and with a firewall by IP? A single VPS has no "Bastion" to deploy; the cheap equivalents are to allow only your home IP/deploy machine into the SSH port, disable password login, or put it behind a small mesh VPN — network defence is covered in the network-security course (in preparation). <strong>Hybrid links:</strong> cuongthai.com has no office to connect, so there is nothing for VPN Gateway or ExpressRoute to do; one VPS + the <code>deploy-nha.sh</code> script is enough. The mechanisms in this lesson are worth it only when <em>someone else</em> needs to enter your private system over a private network (a customer, an office, a large operations team) or when you manage many machines and want no open ports at all.</p>

<h3>How companies do it</h3>
<ul>
<li><strong>The DNS zone usually belongs to the platform/network team</strong>; application teams request records through pull requests instead of editing in the portal. Interns usually have Reader or Contributor on one application resource group — being able to read the zone is already enough to learn.</li>
<li><strong>Every resource has tags</strong> for owner, environment and cost code (lesson 1.2): Bastion and gateways are expensive things that get forgotten, and tags are how you find who is responsible.</li>
<li><strong>Centralised address planning</strong>: an IPAM table (IP address management) or shared file records which range belongs to which VNet and which to each customer; nobody picks <code>10.0.0.0/16</code> for a new project.</li>
<li><strong>Azure Policy blocks bad configuration</strong>: forbid NSG rules allowing 22/3389 from the internet, forbid public IPs on production VM NICs (lesson 1.5).</li>
<li><strong>VPN shared keys and certificates in Key Vault</strong>, access by group, nobody holds them on a personal machine. Configuration is created with Bicep/Terraform through pull requests, linked to a work item so the customer can trace it.</li>
<li><strong>An intern's first-week job</strong> is usually reading, not building: open the zone and read the records, open the NSG and read the rules, open a VM's Connect page and see how Bastion gets in, ask the lead where the customer's address ranges are recorded.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern/fresher). How is Azure DNS different from Route 53?</strong> Model answer: both are DNS services with public and private zones; Route 53 is also a registrar and has routing policies/health checks, while Azure DNS only stores zones and answers queries, with routing policies belonging to Traffic Manager. Follow-up: "You created the zone in Azure and the site is still not live — what do you check?" — ask the Azure name server directly, then check NS at the registrar, then wait for caches. Common mistake: saying "Azure DNS can buy domains" or skipping the NS delegation step.</p>
<p><strong>2 (intern/fresher). How do you reach a VM inside a VNet without opening SSH to the internet?</strong> Model answer: use Azure Bastion — a service placed in the VNet (subnet <code>AzureBastionSubnet</code>) that accepts TLS connections and opens SSH/RDP to the VM's private IP; the VM needs no public IP and the NSG needs no port-22 rule from the internet. Follow-up: "How does it differ from Session Manager?" — Bastion needs no agent on the machine but needs its own subnet and is billed by the hour; SSM needs an agent and goes through 443. Common mistake: deploying Bastion but leaving the old SSH rule and public IP.</p>
<p><strong>3 (1–2 years). A customer wants to connect their office to Azure. What do you do before deploying a VPN Gateway?</strong> Model answer: ask for the list of internal address ranges and check for overlap with the VNet address space; confirm the customer has a compatible VPN device and a fixed public IP; plan the <code>GatewaySubnet</code> (exact name, /27 or larger); then deploy the gateway, the local network gateway and the connection with a shared key kept in Key Vault; finally check hybrid DNS (Private Resolver) if both sides must resolve each other's names. Follow-up: "What if the customer's range equals the VNet's?" — change one range or use NAT, preferably avoid. Common mistake: deploying the gateway first and asking about addresses afterwards.</p>
<p><strong>4 (3+ years). When do you choose ExpressRoute over S2S VPN, and does it encrypt by itself?</strong> Model answer: choose ExpressRoute when you need a path off the public internet, steady latency/bandwidth, and the customer accepts the ordering time and cost; it does not encrypt content by itself — if regulation demands encryption run IPsec VPN over ExpressRoute or MACsec with ExpressRoute Direct; often paired with an S2S VPN as backup. Follow-up: "What about hub-and-spoke with many VNets and offices?" — Virtual WAN, or a hand-built hub with gateway transit (the hub VNet holds the gateway; spoke VNets peer into the hub and share that gateway). Common mistake: thinking "private" means "encrypted", or deploying ExpressRoute for one small office.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-3-4-dns-bastion-vpn/02-dns.mjs</code> (Node 22+). Explain in words why the line "registrar still points at the old NS" gives a different IP from the line "registrar changed NS to Azure".</li>
<li>Edit <code>nsg-vm.json</code>: add to scenario C a <code>deny-all-in</code> rule at priority 4000 (copy it from scenario B), then run <code>node chay/azd-3-4-dns-bastion-vpn/03-kiem-ssh.mjs</code>. How does the "another machine in the VNet" line change, and why?</li>
<li>Edit <code>hybrid.json</code>: change Customer A's range to <code>10.77.5.0/24</code> and change the bad GatewaySubnet to <code>10.20.255.0/27</code>; run <code>node chay/azd-3-4-dns-bastion-vpn/04-ke-hoach-lai.mjs</code>. How do the results change?</li>
<li>On your own account (budget set): run <code>lab.sh</code>, ask an Azure name server directly for <code>www.labflow-demo.example</code>, then run <code>lab-don.sh</code> and confirm <code>az group exists</code> reports <code>false</code>.</li>
</ol>
<p><strong>Done when:</strong> you have (a) the three post-edit outputs matching your explanations; (b) one real <code>dig</code>/<code>nslookup</code> line returning <code>203.0.113.10</code> from an Azure name server; (c) <code>false</code> at the clean-up step.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Zone</span><span class="v">The set of records for one domain, a resource in a resource group.</span></div>
<div class="kv"><span class="k">Delegation</span><span class="v">Setting NS at the registrar to Azure's name servers so the zone takes effect worldwide.</span></div>
<div class="kv"><span class="k">Alias record</span><span class="v">An A/AAAA record pointing straight at an Azure resource, usable at the zone apex.</span></div>
<div class="kv"><span class="k">Private DNS zone / virtual network link</span><span class="v">An internal phone book that answers only for linked VNets; registration gives VMs their own records.</span></div>
<div class="kv"><span class="k">DNS Private Resolver</span><span class="v">Inbound/outbound endpoints giving two-way DNS between Azure and the office network.</span></div>
<div class="kv"><span class="k">Azure Bastion</span><span class="v">A service in the VNet giving SSH/RDP into VMs over TLS with no public IP on the VM.</span></div>
<div class="kv"><span class="k">VPN Gateway / local network gateway</span><span class="v">The Azure-side gateway and the description of the customer's side (public IP + internal ranges).</span></div>
<div class="kv"><span class="k">ExpressRoute</span><span class="v">A connection leased through a carrier that avoids the public internet; it does not encrypt content on its own.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Azure DNS stores zones but does not sell domains: delegate with NS at the registrar, and check by asking the Azure name server directly before blaming caches.</li>
<li>A CNAME cannot share a name with another record or sit at the zone apex; use an alias record to point the apex at an Azure resource.</li>
<li>A private zone answers only for linked VNets; each VNet has at most one auto-registration link; hybrid DNS uses Private Resolver.</li>
<li>Bastion reaches VMs over private IP so they need no public IP; but remove the old SSH rules and clean Bastion up after a lab because it is billed by the hour.</li>
<li>Connecting a customer office: S2S VPN is the quick, cheap default; ExpressRoute is a private line that does not encrypt by itself; before building a gateway check address overlap and plan the <code>GatewaySubnet</code>.</li>
<li>One VPS + Cloudflare + scripts like cuongthai.com needs neither Bastion nor VPN Gateway — they pay off only when other people or networks must enter your private system.</li>
</ul>
<p>Next lesson: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5 — Chapter 3 lab + Project milestone 3</a>, which joins the VNet, private endpoint, entry points and what this lesson taught into one LabFlow milestone.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/dns/dns-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Azure DNS — overview</span><span class="lc-sub">Public zones, records, alias records and how to delegate a domain.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/dns/private-dns-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Azure Private DNS — overview</span><span class="lc-sub">Private zones, virtual network links, auto-registration and limits.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/bastion/bastion-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Azure Bastion — overview</span><span class="lc-sub">Architecture, SKUs, required subnet and how to reach VMs without a public IP.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/vpn-gateway/vpn-gateway-about-vpngateways" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">VPN Gateway — overview</span><span class="lc-sub">Site-to-site, point-to-site, GatewaySubnet and SKUs.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/expressroute/expressroute-introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🛤️</span>
  <span class="lc-body"><span class="lc-title">ExpressRoute — introduction</span><span class="lc-sub">Circuits, peerings, connectivity providers and how ExpressRoute differs from VPN.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network security groups — overview</span><span class="lc-sub">Priority order, the three default rules, service tags — the basis of simulation 03.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">The official AWS ↔ Azure service comparison, Networking section.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">oss-security: backdoor in xz/liblzma (29/03/2024)</span><span class="lc-sub">Andres Freund's original post — an example of why sshd also needs a smaller exposed surface.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Mạng</span>
<h2>Tên, cửa sau và đường nối về văn phòng khách: DNS, Bastion và kết nối lai của Azure</h2>
<p class="lead">Ba bài trước dựng VNet (mạng ảo — mạng riêng của bạn trên Azure), giấu CSDL sau private endpoint và mở "cổng vào" cho người dùng. Còn ba việc rất đời thường mà intern nào cũng gặp: <strong>đặt tên</strong> cho mọi thứ (Azure DNS, vùng công khai và vùng riêng), <strong>vào sửa một máy ảo mà không mở cổng SSH ra Internet</strong> (Azure Bastion) và <strong>nối mạng văn phòng của khách hàng với Azure</strong> (VPN Gateway, ExpressRoute). Học xong bạn dựng được một zone DNS thật, giải thích được vì sao "tạo zone rồi mà web vẫn không lên", tự kiểm được một NSG có lộ cổng 22 hay không, và nhìn bảng địa chỉ của khách là biết có nối được hay không — trước khi ai đó tốn một giờ chờ gateway dựng xong.</p>

<h3>Tuần đầu OJT: ba yêu cầu trong một buổi sáng (tình huống giả định)</h3>
<p>Anh lead nhắn ba tin liên tiếp. Tin 1: "Khách mua tên miền rồi, em trỏ về hệ thống giúp anh". Tin 2: "Máy ảo debug nằm trong VNet, đừng mở 22 ra Internet nhé, mà anh vẫn cần SSH vào". Tin 3: "Văn phòng khách ở Osaka có mạng nội bộ <code>192.168.50.0/24</code>, họ muốn máy của họ gọi thẳng vào CSDL trong Azure bằng IP riêng". Ở AWS bạn đã làm cả ba bằng Route 53, Session Manager và Site-to-Site VPN. Ở Azure tên gọi khác, nhưng quan trọng hơn: <em>mô hình</em> cũng khác ở vài chỗ — ví dụ Bastion không cần cài tác tử (agent) vào máy, còn VPN thì có thêm một tài nguyên tên "local network gateway". Bài này đi qua từng cái, có chạy thật những phần chạy được ở máy bạn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-3-route53">AWS 5.3 — Route 53 và chứng chỉ ACM</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-6-vao-may">AWS 3.6 — Vào máy private: bastion, SSM và flow logs</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-5-ket-noi">AWS 3.5 — Nối các mạng: peering, Transit Gateway, VPN</a>: bạn đã có hosted zone, bản ghi, máy bastion/Session Manager và tunnel VPN. Bài này chỉ chỉ ra Azure đặt chúng ở đâu và khác ở đâu. DNS căn bản (NS, TTL, vì sao đổi IP rồi "chưa ăn") đã có ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Mạng cho lập trình viên 3.3</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-1-ten-mien-dns">Deploy VPS 12.1</a>.</p></div>
<p>Vùng DNS riêng <code>privatelink.*</code> cho private endpoint là chủ đề của <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a> (sẽ học kỹ ở đó); bài này chỉ dùng chung cơ chế "liên kết VNet" để nói về DNS riêng nói chung.</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho tên, cửa sau và mạng lai</h3>
<p>Bảng ghép theo <em>cơ chế</em>, do người soạn tổng hợp; trang chính thức của Microsoft có bảng đối chiếu riêng ở mục Azure Architecture Center → AWS professional — mở ra đối chiếu các dòng tên sản phẩm. Cột "Khác ở đâu" mới là phần đáng nhớ.</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Máy chủ DNS cho tên miền công khai</td><td>Route 53 public hosted zone</td><td>Azure DNS (public zone)</td><td>Azure DNS <em>chỉ</em> lưu zone và trả lời truy vấn — không phải nơi đăng ký tên miền (registrar). Route 53 làm được cả hai.</td></tr>
<tr><td>DNS riêng trong mạng</td><td>Route 53 private hosted zone + liên kết VPC</td><td>Azure Private DNS zone + <em>virtual network link</em></td><td>Cùng ý. Azure có thêm công tắc <em>registration</em> trên mỗi liên kết: VM tự có bản ghi.</td></tr>
<tr><td>Chính sách định tuyến (trọng số, độ trễ, địa lý, dự phòng) và health check</td><td>Route 53 routing policy + health check</td><td>Traffic Manager (một dịch vụ DNS riêng)</td><td>Azure DNS không có "routing policy"; việc đó thuộc Traffic Manager (đã nhắc ở bài 3.3). Azure DNS có <em>alias record</em> để trỏ gốc zone vào tài nguyên Azure.</td></tr>
<tr><td>DNS lai (mạng công ty ↔ Azure)</td><td>Route 53 Resolver inbound/outbound endpoint</td><td>Azure DNS Private Resolver (inbound endpoint, outbound endpoint, forwarding ruleset)</td><td>Cùng mô hình hai chiều: máy bên văn phòng hỏi tên trong Azure, và máy trong Azure hỏi tên của văn phòng.</td></tr>
<tr><td>Vào máy private không mở cổng ra Internet</td><td>Session Manager (SSM); EC2 Instance Connect Endpoint</td><td>Azure Bastion</td><td>SSM cần agent trên máy và quyền IAM, đi ra cổng 443. Bastion <em>không cần agent</em>: là một dịch vụ nằm trong VNet của bạn, vào máy bằng SSH/RDP riêng tư. Đăng nhập vẫn bằng khoá/mật khẩu của VM.</td></tr>
<tr><td>VPN giữa văn phòng và cloud</td><td>Site-to-Site VPN: virtual private gateway hoặc Transit Gateway + customer gateway + VPN connection</td><td>VPN Gateway (virtual network gateway) + local network gateway + connection</td><td>Azure tách thành ba tài nguyên: cổng phía Azure, "bản mô tả" thiết bị phía khách (IP công khai + dải địa chỉ), và connection (khoá chung). Gateway phải nằm trong subnet tên đúng <code>GatewaySubnet</code> — lưu ý GatewaySubnet là một <em>subnet</em> bạn phải chuẩn bị sẵn chứ không tính là tài nguyên thứ tư (xem mục "S2S VPN: bốn mảnh ghép" bên dưới).</td></tr>
<tr><td>VPN cho từng người dùng</td><td>Client VPN</td><td>Point-to-site (P2S) của VPN Gateway</td><td>Máy cá nhân quay số vào VNet qua OpenVPN/IKEv2 (tuỳ cấu hình xác thực).</td></tr>
<tr><td>Đường riêng thuê của nhà mạng</td><td>Direct Connect</td><td>ExpressRoute</td><td>Cùng ý: không đi qua Internet công cộng. ExpressRoute cần nhà cung cấp kết nối và một gateway kiểu ExpressRoute trong GatewaySubnet.</td></tr>
</tbody>
</table>

<h3>Liên tưởng: danh bạ, cửa sau có bảo vệ và đường hầm riêng</h3>
<ul>
<li><strong>DNS công khai</strong> giống <em>danh bạ điện thoại toàn quốc</em>: ai cũng tra được "labflow.vn ở số nhà nào". Việc của bạn là in đúng trang của mình vào cuốn danh bạ — và báo cho "cục quản lý danh bạ" (nhà đăng ký tên miền) biết trang của bạn do Azure giữ.</li>
<li><strong>DNS riêng</strong> giống <em>danh bạ nội bộ công ty</em>: số máy lẻ "kế toán", "bảo vệ" chỉ có trong toà nhà; người ngoài gọi vào tổng đài sẽ không tra ra.</li>
<li><strong>Bastion</strong> giống <em>quầy bảo vệ ở cửa sau</em>: kỹ sư không được có chìa khoá mở thẳng phòng server từ ngoài phố; họ trình thẻ ở quầy, bảo vệ dẫn vào bằng lối nội bộ. Phòng server không cần mở cửa ra đường.</li>
<li><strong>VPN</strong> giống <em>đường hầm có mật mã giữa hai toà nhà đi qua đường phố công cộng</em>: người đi trong hầm không bị nhìn thấy dù hầm chạy trên đất công. <strong>ExpressRoute</strong> giống <em>con đường riêng do nhà mạng xây dành riêng cho bạn</em>: không chung đường với ai, nhưng muốn bí mật hơn nữa vẫn phải tự mã hoá.</li>
</ul>

<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Trước khi dựng, hỏi chính CLI xem tham số nào tồn tại (không đăng nhập, không chạm tài khoản nào). Output dưới đây là thật, của Azure CLI 2.93.0 trên máy soạn. Chú ý: <code>--sku</code> của Bastion có bốn giá trị và mặc định là Standard; với mọi SKU trừ <em>Developer</em> thì VNet phải có subnet tên <code>AzureBastionSubnet</code>; <code>--registration-enabled</code> là tham số <strong>bắt buộc</strong> khi tạo liên kết VNet của zone riêng — CLI bắt bạn quyết định có tự đăng ký hay không.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const s of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(s));
    if (i &lt; 0) { console.log(&#96;(không thấy &#36;{s})&#96;); continue; }
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]) &amp;&amp; j &lt; i + 5; j++) console.log(lines[j]);
  }
  console.log('');
}
console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
show('network dns record-set a add-record', '    --ttl');
show('network private-dns link vnet create', '    --registration-enabled');
show('network bastion create', '    --sku', '    --vnet-name');
show('network bastion ssh', '    --auth-type');
show('network vnet-gateway create', '    --gateway-type', '    --vpn-type');
show('network vpn-connection create', '    --shared-key');</code></pre>
<div class="out">azure-cli 2.93.0

$ az network dns record-set a add-record --help
    --ttl                           : Record set TTL (time-to-live).  Default: 3600.

$ az network private-dns link vnet create --help
    --registration-enabled -e [Required] : Specify if the link is registration enabled.  Allowed
                                           values: 0, 1, f, false, n, no, t, true, y, yes.

$ az network bastion create --help
    --sku                          : The name of the sku of this Bastion Host.  Allowed values:
                                     Basic, Developer, Premium, Standard.  Default: Standard.
    --vnet-name         [Required] : Name or Resource ID of the Virtual Network. For all SKUs but
                                     Developer SKU, this virtual network must have a subnet called
                                     AzureBastionSubnet.

$ az network bastion ssh --help
    --auth-type [Required] : Auth type to use for SSH connections.

$ az network vnet-gateway create --help
    --gateway-type                                              : The gateway type.  Allowed values:
                                                                  ExpressRoute, LocalGateway, Vpn.
                                                                  Default: Vpn.
    --vpn-type                                                  : VPN routing type.  Allowed values:
                                                                  PolicyBased, RouteBased.  Default:
                                                                  RouteBased.

$ az network vpn-connection create --help
    --shared-key                             : Shared IPSec key.
</div>

<h3>Phần A — Azure DNS: zone công khai và "ủy quyền" để tên miền thật sự chạy</h3>
<p>Một <strong>zone</strong> (vùng DNS — tập hợp các bản ghi của một tên miền, ví dụ <code>labflow-demo.example</code>) là một tài nguyên trong resource group. Khi tạo, Azure giao cho zone <strong>bốn máy chủ tên (name server)</strong> nằm ở bốn đuôi khác nhau (dạng <code>ns1-xx.azure-dns.com</code>, <code>ns2-xx.azure-dns.net</code>, <code>ns3-xx.azure-dns.org</code>, <code>ns4-xx.azure-dns.info</code>). Bản ghi trong zone <em>chưa có tác dụng</em> với thế giới cho tới khi bạn vào nơi đã đăng ký tên miền (registrar) và đặt bản ghi <strong>NS</strong> của tên miền trỏ đúng về bốn máy chủ đó. Việc này gọi là <strong>ủy quyền (delegation)</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo zone ở Azure</span><span class="lz-d">az network dns zone create — Azure giao bốn name server.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thêm bản ghi</span><span class="lz-d">A, CNAME, MX, TXT, alias… trong zone. Chưa ai ngoài thế giới thấy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đổi NS ở registrar</span><span class="lz-d">Sửa NS của tên miền thành bốn name server Azure vừa giao.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chờ cache hết hạn</span><span class="lz-d">Resolver khắp nơi giữ NS cũ theo TTL — chưa ăn ngay là bình thường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm bằng cách hỏi thẳng</span><span class="lz-d">dig/nslookup chỉ định name server Azure để biết bản ghi đã đúng chưa, tách khỏi chuyện cache.</span></div>
</div>
<p>Hai thứ hay nhầm. <strong>Thứ nhất</strong>, Azure DNS không bán tên miền: bạn mua ở một registrar nào đó (kể cả dịch vụ domain của Azure hay nhà cung cấp khác) rồi mới trỏ NS về Azure DNS. <strong>Thứ hai</strong>, <strong>CNAME không được đứng chung tên với bản ghi khác</strong>, và gốc zone (tên trần <code>labflow.vn</code>) luôn có SOA/NS nên không đặt CNAME ở gốc được. Azure xử lý bằng <strong>alias record</strong> (bản ghi bí danh): một bản ghi A/AAAA ở gốc zone trỏ <em>thẳng vào một tài nguyên Azure</em> (public IP, Front Door, Traffic Manager…) và tự đổi theo khi địa chỉ của tài nguyên đổi. Alias còn có lợi phụ: xoá tài nguyên đích thì bản ghi không còn trỏ vào một địa chỉ có thể bị người khác chiếm (xem phần góc kẻ xấu).</p>

<h3>Chạy thử từng bước 2 — mô phỏng ủy quyền, CNAME và zone riêng</h3>
<p>Chương trình dưới đây là <strong>mô phỏng bằng Node</strong> (không phải Azure DNS thật): nó giữ đúng ba quy tắc trong tài liệu Azure DNS và Private DNS — (1) tên miền chỉ chạy khi NS ở registrar trỏ đúng; (2) CNAME không chung tên với bản ghi khác, không đặt ở gốc zone; (3) zone riêng chỉ trả lời cho VNet đã liên kết, và mỗi VNet chỉ có một liên kết tự đăng ký. Nó <em>bỏ qua</em> TTL/cache, DNSSEC, bộ phân giải thật của Azure và mọi giới hạn số liệu. Tên máy chủ tên trong code (<code>ns1-07.azure-dns.com</code>…) là <strong>TÊN GIẢ do ví dụ tự đặt</strong> — tên thật của zone bạn sẽ khác và do Azure giao; dòng <code>[1]</code> của output cũng ghi nhãn này. Chạy được ở Node 22+ trên Mac/Windows/Linux, không cần mạng.</p>
<p>Đọc code cho đỡ rối, nếu bạn mới quen Node: <code>maychuTen</code> là một "danh bạ máy chủ tên" — khoá là tên một name server, giá trị là zone mà máy đó giữ (code cần nó để giả lập việc "hỏi máy chủ X thì được trả lời gì"). <code>giaiMa(nsRegistrar, host)</code> đóng vai resolver: lấy name server mà registrar công bố, hỏi nó về <code>host</code>, rồi in kết quả. Hai toán tử ít gặp: <code>a ?? b</code> nghĩa "dùng <code>a</code>, trừ khi <code>a</code> chưa có (null/undefined) thì dùng <code>b</code>"; <code>x ??= y</code> nghĩa "nếu <code>x</code> chưa có thì gán <code>x = y</code>" — ví dụ <code>(zone[ten] ??= {})[loai] = 'ok'</code> là "nếu tên này chưa có bản ghi nào thì tạo một object rỗng cho nó, rồi ghi bản ghi mới vào".</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure DNS thật) — quy tắc theo learn.microsoft.com/azure/dns/dns-overview và /azure/dns/private-dns-overview:
//  (1) tên miền công khai chỉ "sống" khi nhà đăng ký (registrar) trỏ bản ghi NS về đúng bốn máy chủ tên Azure giao cho zone;
//  (2) CNAME không được đứng cùng tên với bản ghi khác (kể cả ở gốc zone) — gốc zone dùng alias record;
//  (3) zone riêng chỉ trả lời cho VNet đã được liên kết; mỗi VNet chỉ có tối đa một liên kết tự đăng ký (registration).
// BỎ QUA: TTL/cache, DNSSEC, split-horizon đầy đủ, resolver 168.63.129.16, giới hạn số liệu. Tên máy chủ tên dưới đây là TỰ ĐẶT cho ví dụ.
console.log('MÔ PHỎNG (không phải Azure DNS thật) — quy tắc theo trang tài liệu Azure DNS / Private DNS&#92;n');

// ---- Phần 1: ủy quyền (delegation) ----
const zoneAzure = { ten: 'labflow-demo.example', nsAzure: ['ns1-07.azure-dns.com', 'ns2-07.azure-dns.net', 'ns3-07.azure-dns.org', 'ns4-07.azure-dns.info'],
  banGhi: { '@': { A: '203.0.113.10' }, www: { CNAME: 'labflow-demo.example' } } };
// maychuTen = "danh bạ máy chủ tên": khoá là tên một name server, giá trị là zone mà máy đó đang giữ (giả lập: hỏi tên nào thì lấy zone của tên đó).
const maychuTen = { 'ns1-07.azure-dns.com': zoneAzure, 'ns.nha-cung-cap-cu.example': { ten: 'labflow-demo.example', banGhi: { www: { A: '198.51.100.5' } } } };
// giaiMa(nsRegistrar, host) đóng vai resolver: lấy name server ĐẦU TIÊN registrar công bố, hỏi nó về host.
// Cú pháp lạ: "a ?? b" = dùng a, trừ khi a là null/undefined thì dùng b.
function giaiMa(nsRegistrar, host) {
  const sub = host === zoneAzure.ten ? '@' : host.replace('.' + zoneAzure.ten, '');
  const ns = nsRegistrar[0];
  const z = maychuTen[ns];
  if (!z) return &#96;registrar trỏ NS tới &#36;{ns}: máy chủ đó không có zone -&gt; SERVFAIL/NXDOMAIN&#96;;
  let b = z.banGhi[sub];
  if (!b) return &#96;hỏi &#36;{ns}: không có bản ghi &#36;{sub} -&gt; NXDOMAIN&#96;;
  if (b.CNAME) { const t = b.CNAME; const x = z.banGhi[t === z.ten ? '@' : t]; b = x ?? b; return &#96;hỏi &#36;{ns}: &#36;{host} CNAME &#36;{t} -&gt; A &#36;{b.A}&#96;; }
  return &#96;hỏi &#36;{ns}: &#36;{host} A &#36;{b.A}&#96;;
}
console.log('[1] Ủy quyền zone công khai   (TÊN GIẢ: mọi tên name server dưới đây do ví dụ tự đặt, không phải máy chủ Azure thật)');
console.log('  registrar vẫn trỏ NS cũ  :', giaiMa(['ns.nha-cung-cap-cu.example'], 'www.labflow-demo.example'));
console.log('  registrar đã đổi NS Azure :', giaiMa(zoneAzure.nsAzure, 'www.labflow-demo.example'));
console.log('  registrar NS sai chính tả :', giaiMa(['ns1-70.azure-dns.com'], 'www.labflow-demo.example'));

// ---- Phần 2: CNAME và gốc zone ----
function themBanGhi(zone, ten, loai) {
  const co = Object.keys(zone[ten] ?? {});
  if (loai === 'CNAME' &amp;&amp; ten === '@') return 'TỪ CHỐI: gốc zone luôn có SOA/NS nên không đặt CNAME được — dùng alias record trỏ vào tài nguyên Azure';
  if (loai === 'CNAME' &amp;&amp; co.length) return &#96;TỪ CHỐI: &#36;{ten} đã có &#36;{co.join('+')}, CNAME không được đứng chung tên&#96;;
  if (loai !== 'CNAME' &amp;&amp; co.includes('CNAME')) return &#96;TỪ CHỐI: &#36;{ten} đang là CNAME&#96;;
  // "x ??= y" = nếu x chưa có (null/undefined) thì gán x = y; ở đây: nếu tên chưa có bản ghi nào thì tạo object rỗng, rồi ghi bản ghi mới vào.
  (zone[ten] ??= {})[loai] = 'ok'; return 'chấp nhận';
}
console.log('&#92;n[2] CNAME và gốc zone');
const z2 = { api: { A: 'x' } };
console.log('  CNAME ở gốc zone (@)      :', themBanGhi(z2, '@', 'CNAME'));
console.log('  CNAME cho api (đã có A)   :', themBanGhi(z2, 'api', 'CNAME'));
console.log('  CNAME cho docs (tên mới)  :', themBanGhi(z2, 'docs', 'CNAME'));
console.log('  thêm A vào docs (là CNAME):', themBanGhi(z2, 'docs', 'A'));

// ---- Phần 3: zone riêng ----
const zRieng = { ten: 'labflow.internal', lienKet: [], banGhi: {} };
function lienKet(vnet, dangKy) {
  if (dangKy &amp;&amp; zRieng.lienKet.some((l) =&gt; l.vnet === vnet &amp;&amp; l.dangKy)) return 'TỪ CHỐI';
  zRieng.lienKet.push({ vnet, dangKy }); return &#96;liên kết &#36;{vnet} (registration=&#36;{dangKy})&#96;;
}
function taoVm(vnet, ten, ip) { const l = zRieng.lienKet.find((x) =&gt; x.vnet === vnet); if (l?.dangKy) { zRieng.banGhi[&#96;&#36;{ten}.&#36;{zRieng.ten}&#96;] = ip; return &#96;tự đăng ký &#36;{ten}.&#36;{zRieng.ten} -&gt; &#36;{ip}&#96;; } return &#96;&#36;{ten}: VNet &#36;{vnet} không bật registration, không tự có bản ghi&#96;; }
function hoi(vnet, ten) { const l = zRieng.lienKet.some((x) =&gt; x.vnet === vnet); const ip = zRieng.banGhi[ten]; return !l ? &#96;từ &#36;{vnet}: &#36;{ten} -&gt; NXDOMAIN (VNet chưa liên kết zone)&#96; : ip ? &#96;từ &#36;{vnet}: &#36;{ten} -&gt; &#36;{ip}&#96; : &#96;từ &#36;{vnet}: &#36;{ten} -&gt; NXDOMAIN (chưa có bản ghi)&#96;; }
console.log('&#92;n[3] Zone riêng labflow.internal');
console.log(' ', lienKet('vnet-labflow', true));
console.log(' ', lienKet('vnet-hub', false));
console.log(' ', taoVm('vnet-labflow', 'vm-app', '10.20.1.4'));
console.log(' ', taoVm('vnet-hub', 'vm-jump', '10.30.0.4'));
console.log(' ', hoi('vnet-labflow', 'vm-app.labflow.internal'));
console.log(' ', hoi('vnet-hub', 'vm-app.labflow.internal'));
console.log(' ', hoi('vnet-hub', 'vm-jump.labflow.internal'));
console.log(' ', hoi('vnet-ngoai', 'vm-app.labflow.internal'));
console.log('  liên kết registration thứ hai cho cùng vnet-labflow:', lienKet('vnet-labflow', true));</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DNS thật) — quy tắc theo trang tài liệu Azure DNS / Private DNS

[1] Ủy quyền zone công khai   (TÊN GIẢ: mọi tên name server dưới đây do ví dụ tự đặt, không phải máy chủ Azure thật)
  registrar vẫn trỏ NS cũ  : hỏi ns.nha-cung-cap-cu.example: www.labflow-demo.example A 198.51.100.5
  registrar đã đổi NS Azure : hỏi ns1-07.azure-dns.com: www.labflow-demo.example CNAME labflow-demo.example -&gt; A 203.0.113.10
  registrar NS sai chính tả : registrar trỏ NS tới ns1-70.azure-dns.com: máy chủ đó không có zone -&gt; SERVFAIL/NXDOMAIN

[2] CNAME và gốc zone
  CNAME ở gốc zone (@)      : TỪ CHỐI: gốc zone luôn có SOA/NS nên không đặt CNAME được — dùng alias record trỏ vào tài nguyên Azure
  CNAME cho api (đã có A)   : TỪ CHỐI: api đã có A, CNAME không được đứng chung tên
  CNAME cho docs (tên mới)  : chấp nhận
  thêm A vào docs (là CNAME): TỪ CHỐI: docs đang là CNAME

[3] Zone riêng labflow.internal
  liên kết vnet-labflow (registration=true)
  liên kết vnet-hub (registration=false)
  tự đăng ký vm-app.labflow.internal -&gt; 10.20.1.4
  vm-jump: VNet vnet-hub không bật registration, không tự có bản ghi
  từ vnet-labflow: vm-app.labflow.internal -&gt; 10.20.1.4
  từ vnet-hub: vm-app.labflow.internal -&gt; 10.20.1.4
  từ vnet-hub: vm-jump.labflow.internal -&gt; NXDOMAIN (chưa có bản ghi)
  từ vnet-ngoai: vm-app.labflow.internal -&gt; NXDOMAIN (VNet chưa liên kết zone)
  liên kết registration thứ hai cho cùng vnet-labflow: TỪ CHỐI</div>
<p>Đọc kết quả:</p>
<ul>
<li><strong>[1]</strong> Cùng một câu hỏi "www ở đâu?" cho ba đáp án khác nhau chỉ vì NS ở registrar: còn trỏ nhà cung cấp cũ thì ra IP cũ; trỏ Azure thì ra IP mới; gõ sai một con số trong tên máy chủ thì không ai trả lời. Đây là lý do số một của "tạo zone rồi mà web không lên".</li>
<li><strong>[2]</strong> CNAME bị từ chối ở gốc zone và ở tên đã có bản ghi khác — alias record là lối thoát cho gốc zone.</li>
<li><strong>[3]</strong> VNet đã liên kết (kể cả loại không bật registration) hỏi được tên; VNet chưa liên kết nhận NXDOMAIN (tên không tồn tại). Bật <code>registration</code> thì VM tạo ra tự có bản ghi A; tắt thì bạn phải tự thêm. Liên kết tự đăng ký thứ hai cho cùng một VNet bị từ chối.</li>
</ul>
<p>(Đây là mô phỏng — mọi dòng do code tự tính từ quy tắc, không phải trả lời của Azure.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo zone, thêm bản ghi, test bằng trình duyệt thấy chưa lên, kết luận "Azure hỏng".</strong> Trình duyệt hỏi qua resolver của nhà mạng, nơi còn giữ NS cũ theo TTL; hoặc registrar chưa hề đổi NS. Cách phân tích có thứ tự: (1) hỏi <em>thẳng</em> name server Azure (<code>dig @ns1-xx.azure-dns.com www.tên-miền A</code>, Windows dùng <code>nslookup www.tên-miền ns1-xx.azure-dns.com</code>) — nếu ra đúng IP thì zone chuẩn; (2) hỏi NS đang được công bố (<code>dig NS tên-miền</code>) — nếu chưa là bốn máy Azure thì việc nằm ở registrar; (3) chỉ khi hai bước trên đúng mới chờ cache. Cũng đừng bao giờ xoá zone cũ ở nhà cung cấp trước khi NS mới đã ăn.</p></div>

<h3>Zone riêng, registration và DNS lai</h3>
<p>Zone riêng (<strong>Private DNS zone</strong>) là danh bạ nội bộ, và nó chỉ "nghe" những VNet đã được <strong>liên kết (virtual network link)</strong>. Mỗi liên kết có hai chế độ: chỉ <em>phân giải</em> (resolution — VM trong VNet hỏi được tên trong zone) hoặc thêm <strong>tự đăng ký (auto-registration)</strong> (VM tạo trong VNet tự được ghi bản ghi A vào zone, xoá VM thì bản ghi mất). Mỗi VNet chỉ có một liên kết tự đăng ký, nhưng được liên kết phân giải với nhiều zone. VM trong Azure hỏi DNS mặc định qua bộ phân giải do Azure cấp (địa chỉ ảo <code>168.63.129.16</code>), và bộ này tự biết các zone riêng đã liên kết với VNet đó — bạn không phải cài gì.</p>
<p>Khi có văn phòng khách, bài toán là <strong>DNS lai</strong>: máy ở văn phòng phải tra được <code>db.labflow.internal</code> (zone riêng trong Azure), và VM trong Azure phải tra được <code>sv-file.corp.khach.local</code> (DNS của khách). Giải pháp là <strong>Azure DNS Private Resolver</strong>: một <em>inbound endpoint</em> (một IP riêng trong VNet để DNS của khách chuyển tiếp câu hỏi vào) và một <em>outbound endpoint</em> cùng <em>forwarding ruleset</em> (quy tắc "tên đuôi corp.khach.local thì hỏi DNS của khách"). Cùng mô hình với inbound/outbound endpoint của Route 53 Resolver. Hai chi tiết hay vấp khi làm thật: inbound endpoint cần một <strong>subnet riêng</strong> (tối thiểu /28) được <em>ủy quyền (delegate)</em> cho <code>Microsoft.Network/dnsResolvers</code> — không đặt chung với VM; và nếu VNet đang dùng <strong>DNS tuỳ chỉnh</strong> (cấu hình VNet trỏ tới một máy DNS khác thay vì bộ phân giải mặc định của Azure) thì VM sẽ <em>không</em> thấy zone riêng, trừ khi máy DNS đó chuyển tiếp (forward) về inbound endpoint hoặc về <code>168.63.129.16</code> — đây là lỗi đời thường nhất khi "zone riêng có bản ghi mà VM vẫn NXDOMAIN". Con số /28 và tên dịch vụ ủy quyền theo trang tài liệu Private Resolver; kiểm lại trang hiện hành trước khi dựng.</p>
<p>Hình dung hai chiều (ví dụ minh hoạ, không phải output chạy thật; IP là giả định):</p>
<pre><code class="language-text">office PC -&gt; corp DNS 192.168.50.10 -&gt; inbound endpoint 10.20.8.4 -&gt; Azure resolver -&gt; db.labflow.internal = 10.20.1.20
Azure VM -&gt; Azure resolver -&gt; forwarding ruleset (corp.khach.local) -&gt; outbound endpoint -&gt; corp DNS 192.168.50.10 -&gt; sv-file.corp.khach.local</code></pre>

<h3>Phần B — Bastion: vào máy không mở cổng 22</h3>
<p>Cách "dễ" nhất để SSH vào một VM là cho nó một public IP và mở cổng 22 từ mọi nơi. Cách đó có nghĩa là bất kỳ ai trên Internet cũng gõ cửa được, và trình quét tự động sẽ thử mật khẩu/khoá suốt ngày. <strong>Azure Bastion</strong> bỏ nhu cầu đó: nó là một dịch vụ do Azure vận hành, <em>đặt trong VNet của bạn</em>. Người dùng đăng nhập portal (hoặc dùng <code>az network bastion ssh</code>), kết nối TLS tới Bastion, và Bastion mở phiên SSH/RDP tới <strong>IP riêng</strong> của VM. VM không cần public IP, NSG của nó không cần cổng 22 từ Internet.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bạn đăng nhập Azure (Entra ID)</div><div class="lz-nsub">Cần quyền đọc trên VM, NIC của VM và chính tài nguyên Bastion (Azure RBAC, bài 2.2) — chưa có quyền thì không thấy nút Connect.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bastion nhận kết nối TLS</div><div class="lz-nsub">Bastion nằm trong subnet tên đúng <code>AzureBastionSubnet</code> (tối thiểu /26 theo tài liệu), có public IP Standard của riêng nó — đây là cửa duy nhất ra phố.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">NSG của VM cho phép từ dải Bastion</div><div class="lz-nsub">Luật: cho cổng 22 (hoặc 3389) từ dải <code>AzureBastionSubnet</code>; từ Internet thì không có luật nào. (Đây là NSG của <em>VM</em>; bản thân <code>AzureBastionSubnet</code> cũng có luật riêng nếu bạn gắn NSG lên nó — xem ngay dưới.)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phiên SSH/RDP tới IP riêng của VM</div><div class="lz-nsub">Bạn vẫn phải xuất trình khoá SSH hoặc mật khẩu của VM — Bastion mở đường, không thay xác thực của máy.</div></div></div>
</div>
<p><strong>SKU</strong> (bản dịch vụ): CLI cho bốn giá trị <code>Developer</code>, <code>Basic</code>, <code>Standard</code>, <code>Premium</code>. Developer là bản nhẹ cho thử nghiệm (help của CLI cho biết nó không đòi <code>AzureBastionSubnet</code>, và tham số <code>--public-ip-address</code> ghi "Required for all SKUs but Developer SKU"); các bản còn lại dựng một host riêng trong subnet đó. Để dùng client SSH/RDP có sẵn trên máy (<code>az network bastion ssh</code>, <code>rdp</code>, <code>tunnel</code>) cần bật tunneling (<code>--enable-tunneling</code>) ở bản Standard trở lên theo tài liệu — hãy kiểm bảng so sánh SKU trên trang chính thức vì tính năng mỗi bản đổi theo thời gian. Giá Bastion tính theo thời gian nó tồn tại cộng dữ liệu truyền; xem trang giá chính thức, đừng đoán.</p>
<div class="callout warn"><p><strong>Gắn NSG lên AzureBastionSubnet thì phải có luật bắt buộc.</strong> Đây là bẫy hay gặp nhất khi đi làm: đội bảo mật thấy một subnet "không có NSG" và gắn NSG chặn-mặc-định lên nó, rồi Bastion không dựng được hoặc dựng xong mà không kết nối. Bộ luật tối thiểu (theo trang "Bastion NSG" — <em>kiểm danh sách hiện hành</em>, vì cổng/tag có thể đổi theo SKU):</p>
<ul>
<li><strong>Inbound:</strong> 443 từ <code>Internet</code> (người dùng vào Bastion); 443 từ <code>GatewayManager</code> (mặt phẳng điều khiển của Azure); 443 từ <code>AzureLoadBalancer</code> (kiểm sức khoẻ); 8080 và 5701 từ <code>VirtualNetwork</code> tới <code>VirtualNetwork</code> (mặt phẳng dữ liệu giữa các thành phần Bastion).</li>
<li><strong>Outbound:</strong> 22 và 3389 tới <code>VirtualNetwork</code> (để Bastion mở SSH/RDP tới VM); 443 tới <code>AzureCloud</code> (báo cáo/diagnostic); cùng cặp 8080/5701 nội bộ VNet; trang chính thức còn có thể liệt kê thêm cổng 80 ra Internet cho việc lấy thông tin phiên.</li>
</ul>
<p>Thiếu một luật là một trong hai: Bastion báo lỗi khi tạo, hoặc tạo được nhưng nút Connect không vào. Cách tránh dễ nhất khi mới học: không gắn NSG lên <code>AzureBastionSubnet</code>; nếu chính sách bắt buộc phải gắn, sao chép đúng bộ luật từ trang tài liệu.</p></div>

<h3>Bastion khác Session Manager ở đâu, và những lối vào khác không cần mở 22</h3>
<ul>
<li><strong>Session Manager (AWS)</strong>: một tác tử SSM chạy <em>trên máy</em>, máy chủ động gọi ra dịch vụ qua cổng 443, quyền kiểm bằng IAM, có thể ghi phiên vào log. Không cần subnet đặc biệt, nhưng máy phải cài agent và ra được tới dịch vụ.</li>
<li><strong>Azure Bastion</strong>: dịch vụ <em>trong VNet</em>, không cài gì lên máy, nhưng phải dành riêng một subnet và trả tiền theo thời gian tồn tại. Tương đương gần nhất bên AWS về hình dáng là EC2 Instance Connect Endpoint (cũng là endpoint trong VPC).</li>
<li><strong>Run Command</strong> (<code>az vm run-command invoke</code>): chạy một lệnh qua nền tảng Azure mà không cần mạng tới VM — hợp việc nhỏ, không hợp phiên tương tác dài.</li>
<li><strong>Just-in-time (JIT) VM access</strong> của Microsoft Defender for Cloud: vẫn dùng public IP nhưng chỉ mở luật NSG tạm thời cho IP của bạn, rồi tự đóng. Khác hẳn "mở vĩnh viễn".</li>
<li><strong>VPN</strong> (phần C): nối máy bạn hoặc văn phòng vào VNet rồi SSH bằng IP riêng như đang ngồi trong mạng.</li>
</ul>

<h3>Chạy thử từng bước 3 — NSG của VM có đang lộ cổng 22 không?</h3>
<p>Bài 3.1 đã dạy quy tắc NSG: chạy từ priority nhỏ tới lớn, khớp là dừng, và có ba luật mặc định. Chương trình dưới đây (<strong>mô phỏng</strong>, đọc tệp <code>nsg-vm.json</code> của bài) áp đúng quy tắc đó cho ba kịch bản và hỏi: cổng 22 từ ba nguồn — máy lạ trên Internet, Bastion, và máy khác trong VNet — có được qua không? Nó <em>bỏ qua</em> service tag thật (chỉ giả lập <code>Internet</code>, <code>VirtualNetwork</code> theo dải riêng), ASG và NSG tầng NIC.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang "Network security groups" (learn.microsoft.com/azure/virtual-network/network-security-groups-overview):
// quy tắc chạy từ priority nhỏ tới lớn, khớp là dừng; ba quy tắc inbound mặc định 65000/65001/65500.
// BỎ QUA: service tag thật (chỉ giả lập Internet/VirtualNetwork), ASG, NSG ở NIC + subnet, quy tắc outbound.
import { readFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./nsg-vm.json', import.meta.url), 'utf8'));
const ip2n = (s) =&gt; s.split('.').reduce((a, b) =&gt; ((a &lt;&lt; 8) | Number(b)) &gt;&gt;&gt; 0, 0);
const inCidr = (ip, cidr) =&gt; {
  const [base, len] = cidr.split('/'); const m = len === '0' ? 0 : (0xffffffff &lt;&lt; (32 - Number(len))) &gt;&gt;&gt; 0;
  return (ip2n(ip) &amp; m) === (ip2n(base) &amp; m);
};
const rieng = (ip) =&gt; ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some((c) =&gt; inCidr(ip, c));
const khop = (src, ip) =&gt; {
  if (src === '*') return true;
  if (src === 'Internet') return !rieng(ip);
  if (src === 'VirtualNetwork') return cfg.vnetAddressSpace.some((c) =&gt; inCidr(ip, c));
  return inCidr(ip, src.includes('/') ? src : src + '/32');
};
const macDinh = [
  { name: 'AllowVnetInBound', priority: 65000, access: 'Allow', port: '*', source: 'VirtualNetwork' },
  { name: 'AllowAzureLoadBalancerInBound', priority: 65001, access: 'Allow', port: '*', source: 'AzureLoadBalancer' },
  { name: 'DenyAllInBound', priority: 65500, access: 'Deny', port: '*', source: '*' },
];
function danhGia(rules, ip, port) {
  const tatCa = [...rules, ...macDinh].sort((a, b) =&gt; a.priority - b.priority);
  for (const r of tatCa) {
    if (r.source === 'AzureLoadBalancer') continue;
    if ((r.port === '*' || r.port === port) &amp;&amp; khop(r.source, ip)) return &#96;&#36;{r.access.toUpperCase()} bởi &#36;{r.name} (priority &#36;{r.priority})&#96;;
  }
}
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang Network security groups của Microsoft Learn&#92;n');
const nguon = [['máy lạ trên Internet', '203.0.113.77'], ['Bastion (trong AzureBastionSubnet)', '10.20.254.10'], ['máy khác trong VNet', '10.20.1.9']];
for (const [ten, rules] of Object.entries(cfg.kichBan)) {
  console.log(&#96;== &#36;{ten}&#96;);
  for (const [nhan, ip] of nguon) console.log(&#96;   cổng 22 từ &#36;{nhan.padEnd(36)} -&gt; &#36;{danhGia(rules, ip, 22)}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang Network security groups của Microsoft Learn

== A-mo-SSH-cho-ca-the-gioi
   cổng 22 từ máy lạ trên Internet                 -&gt; ALLOW bởi allow-ssh-any (priority 300)
   cổng 22 từ Bastion (trong AzureBastionSubnet)   -&gt; ALLOW bởi allow-ssh-any (priority 300)
   cổng 22 từ máy khác trong VNet                  -&gt; ALLOW bởi allow-ssh-any (priority 300)
== B-chi-mo-cho-Bastion
   cổng 22 từ máy lạ trên Internet                 -&gt; DENY bởi deny-all-in (priority 4000)
   cổng 22 từ Bastion (trong AzureBastionSubnet)   -&gt; ALLOW bởi allow-ssh-from-bastion (priority 100)
   cổng 22 từ máy khác trong VNet                  -&gt; DENY bởi deny-all-in (priority 4000)
== C-quen-chan-VirtualNetwork
   cổng 22 từ máy lạ trên Internet                 -&gt; DENY bởi DenyAllInBound (priority 65500)
   cổng 22 từ Bastion (trong AzureBastionSubnet)   -&gt; ALLOW bởi allow-ssh-from-bastion (priority 100)
   cổng 22 từ máy khác trong VNet                  -&gt; ALLOW bởi AllowVnetInBound (priority 65000)</div>
<ul>
<li><strong>Kịch bản A</strong> — luật cho "mọi nơi" (<code>*</code>): máy lạ trên Internet vào được. Đây là cấu hình mà bài này muốn bạn không bao giờ để lại.</li>
<li><strong>Kịch bản B</strong> — mở cho dải Bastion và có một luật chặn tất cả ở priority 4000: chỉ Bastion qua được, ngay cả máy khác trong VNet cũng không (nếu bạn muốn vậy).</li>
<li><strong>Kịch bản C</strong> — chỉ có luật cho Bastion, quên luật chặn: Internet vẫn bị chặn (nhờ <code>DenyAllInBound</code> mặc định), nhưng <em>mọi máy trong VNet</em> vẫn SSH được nhờ <code>AllowVnetInBound</code> mặc định. Một máy bị chiếm trong VNet sẽ SSH sang các máy khác được — lý do cần luật chặn tường minh khi muốn "chỉ Bastion".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng Bastion xong rồi để nguyên luật SSH cũ.</strong> Bastion chỉ <em>thêm</em> một lối vào an toàn; nó không tự xoá lối vào nguy hiểm. Nếu NSG vẫn còn luật cho phép 22 từ <code>*</code> hoặc <code>Internet</code>, và VM vẫn còn public IP, thì kẻ tấn công vẫn gõ cửa được như cũ. Việc phải làm sau khi có Bastion: gỡ public IP khỏi VM (nếu không còn cần), xoá luật 22/3389 từ Internet, kiểm bằng cách thử SSH thẳng từ máy bạn và thấy hết kết nối, rồi mới coi là xong. Ngoài ra Bastion tính tiền theo giờ khi còn tồn tại: lab xong phải xoá cả resource group.</p></div>

<h3>Phần C — Nối mạng văn phòng khách hàng với Azure</h3>
<p>Có bốn cách nối, đi từ rẻ và nhanh tới đắt và chắc:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ExpressRoute</span><span class="lz-v">Đường riêng thuê qua nhà cung cấp kết nối; không đi qua Internet công cộng. Phải đặt thuê với nhà mạng (mất thời gian), cần ExpressRoute gateway trong GatewaySubnet. Mặc định chỉ riêng tư chứ không tự mã hoá nội dung.</span></div>
<div class="lz-layer"><span class="lz-k">Site-to-Site VPN (S2S)</span><span class="lz-v">Đường hầm IPsec/IKE nối thiết bị VPN ở văn phòng với VPN Gateway của Azure, đi qua Internet nhưng được mã hoá. Dựng trong vài giờ nếu khách có thiết bị VPN hợp chuẩn.</span></div>
<div class="lz-layer"><span class="lz-k">Point-to-Site VPN (P2S)</span><span class="lz-v">Từng máy cá nhân quay vào VNet. Hợp với kỹ sư làm từ xa, không hợp nối cả văn phòng.</span></div>
<div class="lz-layer"><span class="lz-k">VNet peering</span><span class="lz-v">Chỉ nối hai VNet với nhau trong Azure (bài 3.1) — không dính tới văn phòng. Với VPN Gateway ở một VNet, peering có công tắc <strong>gateway transit</strong> (cho VNet bên cạnh đã peering "mượn" luôn VPN Gateway này để ra văn phòng, thay vì dựng gateway thứ hai — ví dụ VNet hub giữ gateway, VNet spoke dùng chung).</span></div>
</div>
<p>Nhìn sang AWS, mức rẻ-nhanh là Site-to-Site VPN, mức đắt-chắc là Direct Connect — Azure y hệt với S2S VPN và ExpressRoute. Với một khách outsourcing điển hình, đường đi thường là: <strong>S2S VPN trước</strong> (nhanh, đủ cho giai đoạn đầu), ExpressRoute chỉ khi khách đã có sẵn hợp đồng với nhà mạng hoặc cần băng thông/độ trễ ổn định. Mọi tên băng thông, SLA, giá của từng SKU: xem trang chính thức, đừng chép từ bài này.</p>

<h3>S2S VPN: bốn mảnh ghép (GatewaySubnet + ba tài nguyên), một khoá chung</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mảnh 1 · subnet</span><span class="lz-t">GatewaySubnet</span><span class="lz-d">Subnet tên đúng GatewaySubnet trong VNet, khuyến nghị /27 trở lên. Chỉ để gateway ở, không đặt VM.</span></div>
<div class="lz-step"><span class="lz-k">Tài nguyên 1</span><span class="lz-t">Virtual network gateway (kiểu Vpn)</span><span class="lz-d">Cổng phía Azure + một public IP. RouteBased là kiểu mặc định. Thời gian dựng khá lâu và tính tiền theo giờ.</span></div>
<div class="lz-step"><span class="lz-k">Tài nguyên 2</span><span class="lz-t">Local network gateway</span><span class="lz-d">"Bản mô tả" phía khách: IP công khai của thiết bị VPN và các dải nội bộ của khách (ví dụ 192.168.50.0/24).</span></div>
<div class="lz-step"><span class="lz-k">Tài nguyên 3</span><span class="lz-t">Connection (IPsec)</span><span class="lz-d">Ghép hai đầu bằng khoá chung (shared key) hai bên nhập giống nhau. Có BGP (xem định nghĩa dưới sơ đồ) thì dải địa chỉ hai bên tự trao đổi.</span></div>
</div>
<p><strong>BGP</strong> (Border Gateway Protocol — giao thức để hai router tự báo cho nhau "tôi đang giữ những dải địa chỉ nào"): không bật BGP thì bạn tự khai dải địa chỉ của khách bằng tay trong local network gateway (định tuyến tĩnh), khách thêm một dải mới thì phải sửa tay; bật BGP thì dải mới ở phía khách tự lan sang Azure. Bài này dùng cách tĩnh cho đơn giản.</p>
<p>Hai điều cần để ý: <strong>(1)</strong> hai đầu phải nhập <em>cùng một khoá chung</em> và cùng thông số IPsec/IKE; sai một bên là đường hầm không lên. Khoá chung là bí mật: đặt vào Key Vault hoặc biến nhạy cảm, đừng dán vào lịch sử lệnh hay tệp mã. <strong>(2)</strong> Hai bên phải <em>không chồng địa chỉ</em>: nếu mạng của khách trùng với address space VNet của bạn thì router không biết gói tin này thuộc bên nào. Bạn đã học cách quy hoạch CIDR ở bài 3.1 — bây giờ đến lúc trả giá nếu quy hoạch sai.</p>

<h3>Chạy thử từng bước 4 — kiểm địa chỉ của khách trước khi dựng gateway</h3>
<p>Chương trình dưới đây tính thật (phép tính CIDR, không phải mô phỏng dịch vụ), đọc <code>hybrid.json</code>: VNet LabFlow dùng <code>10.20.0.0/16</code>, hai khách (tên và dải giả định) và hai ứng viên GatewaySubnet. Nó trả lời: khách nào nối được về mặt địa chỉ, và GatewaySubnet nào đúng tên, đủ lớn, nằm trong VNet và không chồng subnet khác.</p>
<pre><code class="language-javascript">// Tính thật (không phải mô phỏng dịch vụ): kiểm chồng lấn CIDR và GatewaySubnet trước khi nối mạng lai.
// Quy tắc: không thể định tuyến giữa hai mạng có dải địa chỉ chồng nhau; subnet cho gateway phải tên đúng "GatewaySubnet";
// Microsoft khuyến nghị /27 trở lên (trang VPN Gateway: Gateway subnet).
import { readFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./hybrid.json', import.meta.url), 'utf8'));
const rng = (cidr) =&gt; { const [b, l] = cidr.split('/'); const base = b.split('.').reduce((a, x) =&gt; ((a &lt;&lt; 8) | Number(x)) &gt;&gt;&gt; 0, 0);
  const size = 2 ** (32 - Number(l)); const s = Math.floor(base / size) * size; return [s, s + size - 1]; };
const chong = (a, b) =&gt; { const [a1, a2] = rng(a), [b1, b2] = rng(b); return a1 &lt;= b2 &amp;&amp; b1 &lt;= a2; };
const soIp = (c) =&gt; 2 ** (32 - Number(c.split('/')[1]));
console.log(&#96;VNet &#36;{cfg.vnet.name}: &#36;{cfg.vnet.addressSpace.join(', ')}&#96;);
for (const kh of cfg.khachHang) {
  const dung = [];
  for (const p of kh.prefixes) for (const v of cfg.vnet.addressSpace) if (chong(p, v)) dung.push(&#96;&#36;{p} chồng &#36;{v}&#96;);
  console.log(&#96;&#36;{kh.ten}: &#36;{dung.length ? 'KHÔNG NỐI ĐƯỢC — ' + dung.join('; ') : 'không chồng lấn, nối được về mặt địa chỉ'}&#96;);
}
const kt = (g) =&gt; {
  const loi = [];
  if (g.name !== 'GatewaySubnet') loi.push('tên phải đúng là GatewaySubnet');
  if (Number(g.cidr.split('/')[1]) &gt; 27) loi.push(&#96;/&#36;{g.cidr.split('/')[1]} nhỏ hơn mức khuyến nghị /27&#96;);
  if (!cfg.vnet.addressSpace.some((v) =&gt; chong(g.cidr, v) &amp;&amp; rng(g.cidr)[0] &gt;= rng(v)[0] &amp;&amp; rng(g.cidr)[1] &lt;= rng(v)[1])) loi.push('nằm ngoài address space của VNet');
  for (const [n, c] of Object.entries(cfg.vnet.subnets)) if (c !== g.cidr &amp;&amp; n !== g.name &amp;&amp; chong(c, g.cidr)) loi.push(&#96;chồng subnet &#36;{n}&#96;);
  return loi.length ? 'SAI — ' + loi.join('; ') : 'ĐẠT';
};
const tot = { name: 'GatewaySubnet', cidr: cfg.vnet.subnets.GatewaySubnet };
console.log(&#96;GatewaySubnet &#36;{tot.cidr} (&#36;{soIp(tot.cidr)} địa chỉ): &#36;{kt(tot)}&#96;);
console.log(&#96;GatewaySubnet &#36;{cfg.gatewaySubnetXau.cidr} (&#36;{soIp(cfg.gatewaySubnetXau.cidr)} địa chỉ): &#36;{kt(cfg.gatewaySubnetXau)}&#96;);</code></pre>
<div class="out">VNet vnet-labflow: 10.20.0.0/16
Khách A (văn phòng Tokyo): KHÔNG NỐI ĐƯỢC — 10.20.5.0/24 chồng 10.20.0.0/16
Khách B (văn phòng Osaka): không chồng lấn, nối được về mặt địa chỉ
GatewaySubnet 10.20.255.0/27 (32 địa chỉ): ĐẠT
GatewaySubnet 10.20.255.0/28 (16 địa chỉ): SAI — /28 nhỏ hơn mức khuyến nghị /27</div>
<p>Khách A dùng dải <code>10.20.5.0/24</code> nằm gọn trong <code>10.20.0.0/16</code> của LabFlow ⇒ không nối được cho tới khi một bên đổi dải (hoặc dùng NAT — xem ví dụ ngay dưới). Khách B dùng <code>192.168.50.0/24</code> và <code>172.30.0.0/20</code> ⇒ không đụng. Dòng cuối cho thấy GatewaySubnet <code>/28</code> thấp hơn mức khuyến nghị <code>/27</code>. Đây là kiểm tra mười giây có thể tiết kiệm cả buổi chiều chờ gateway dựng xong rồi phát hiện sai.</p>
<p><strong>NAT</strong> (Network Address Translation — thiết bị ở giữa "viết lại" địa chỉ gói tin khi đi qua) là lối thoát khi không đổi được dải. Ví dụ một dòng: cả Azure lẫn văn phòng khách đều dùng <code>10.0.0.0/16</code>; phía khách khai báo với Azure rằng dải của mình "xuất hiện" là <code>172.31.0.0/16</code>, nên máy trong Azure gọi <code>172.31.5.9</code> và thiết bị NAT đổi thành <code>10.0.5.9</code> của khách (chiều ngược lại cũng phải dịch). Nó chạy được nhưng thêm một bảng dịch phải quản lý và khó gỡ lỗi (log hiện địa chỉ đã bị đổi), nên đổi dải ngay từ đầu vẫn rẻ hơn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng VPN Gateway trước, hỏi dải địa chỉ của khách sau.</strong> Gateway mất khá lâu để dựng và tính tiền theo giờ ngay khi tồn tại. Nếu địa chỉ khách chồng với VNet thì bạn phải đổi address space VNet (động tới mọi subnet, peering, private endpoint) hoặc xin khách đổi dải. Thứ tự đúng: <em>xin danh sách dải nội bộ của khách → chạy kiểm chồng lấn → quy hoạch GatewaySubnet → mới dựng</em>. Với văn phòng nào cũng có thể đã dùng <code>192.168.0.0/24</code> hoặc <code>10.0.0.0/24</code>, hãy chọn dải lạ hơn cho VNet từ ngày đầu.</p></div>

<h3>ExpressRoute và Virtual WAN trong một đoạn</h3>
<p><strong>ExpressRoute</strong> là đường riêng: nhà cung cấp kết nối (connectivity provider) kéo một <em>circuit</em> từ văn phòng/trung tâm dữ liệu của khách tới điểm gặp Microsoft; trong Azure có thêm một ExpressRoute gateway ở GatewaySubnet để đưa lưu lượng vào VNet. Điểm hay bị hiểu nhầm: <em>riêng tư không có nghĩa là mã hoá</em> — muốn mã hoá phải tự chạy IPsec VPN trên đó hoặc dùng MACsec (với ExpressRoute Direct), theo tài liệu. <strong>Virtual WAN</strong> là dịch vụ gom nhiều site, VPN và ExpressRoute vào một "hub" do Azure quản lý — gần với vai trò của Transit Gateway bên AWS; ở mức nhìn tổng thể hãy nhớ nó tồn tại cho nhiều văn phòng, đừng dựng cho một khách một site.</p>

<h3>Chọn cái nào: bảng quyết định nhanh</h3>
<table>
<thead><tr><th>Tình huống</th><th>Chọn</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Một kỹ sư làm từ xa cần vào VNet</td><td>P2S VPN, hoặc Bastion nếu chỉ cần vào vài máy</td><td>Không cần thiết bị ở văn phòng; Bastion không cần cài VPN.</td></tr>
<tr><td>Văn phòng khách cần gọi dịch vụ riêng trong Azure, băng thông vừa</td><td>S2S VPN</td><td>Nhanh, rẻ hơn thuê đường riêng, mã hoá sẵn.</td></tr>
<tr><td>Khách cần độ trễ và băng thông ổn định, hoặc yêu cầu không đi qua Internet</td><td>ExpressRoute (+ mã hoá nếu quy định đòi hỏi)</td><td>Đường riêng; chấp nhận thời gian đặt thuê và chi phí.</td></tr>
<tr><td>Nhiều văn phòng + nhiều VNet</td><td>Virtual WAN (hoặc hub-and-spoke tự dựng)</td><td>Quản lý tập trung thay cho từng cặp đường hầm.</td></tr>
<tr><td>Chỉ có một web chạy một VPS, không có văn phòng nào phải nối</td><td>Không cần cái nào ở đây</td><td>Xem phần cuongthai.com bên dưới.</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 5 — dựng DNS thật trên tài khoản của bạn (chuỗi lệnh)</h3>
<p>Lab này nằm trong resource group riêng, chỉ dùng DNS (ít tốn tiền nhất) và một VNet trống; Bastion để ở phần tuỳ chọn bên dưới vì tính tiền theo giờ. <strong>Trước khi chạy:</strong> đã đặt ngân sách + cảnh báo (bài 1.4) và đã đăng nhập <code>az login</code> theo bài 0.1. Tên miền <code>labflow-demo.example</code> là tên dành cho ví dụ, không ai sở hữu; bạn không cần đổi NS ở đâu cả, chỉ hỏi thẳng name server Azure. Đây là chuỗi lệnh cho <strong>bạn</strong> gõ trên máy của bạn (Mac/Linux dùng bash; trên Windows dùng Git Bash hoặc WSL, hoặc gõ từng lệnh vào PowerShell). Tệp <code>lab.sh</code> đã qua <code>shellcheck</code> ở máy soạn (xem kết quả ở bước kiểm cú pháp).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3.4 — DNS công khai + DNS riêng (+ Bastion tuỳ chọn). Đặt ngân sách/cảnh báo trước (bài 1.4).
set -euo pipefail
RG="rg-labflow-net34"
LOC="southeastasia"
ZONE="labflow-demo.example"

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc-tap

# 1. Zone công khai + một bản ghi (203.0.113.10 là địa chỉ dành cho ví dụ, RFC 5737)
az network dns zone create --resource-group "$RG" --name "$ZONE"
az network dns record-set a add-record --resource-group "$RG" --zone-name "$ZONE" &#92;
  --record-set-name www --ipv4-address 203.0.113.10 --ttl 300
az network dns zone show --resource-group "$RG" --name "$ZONE" --query nameServers --output tsv

# 2. VNet + zone riêng có tự đăng ký
az network vnet create --resource-group "$RG" --name vnet-lab34 --address-prefixes 10.40.0.0/16 &#92;
  --subnet-name snet-app --subnet-prefixes 10.40.1.0/24
az network private-dns zone create --resource-group "$RG" --name labflow.internal
az network private-dns link vnet create --resource-group "$RG" --zone-name labflow.internal &#92;
  --name link-vnet-lab34 --virtual-network vnet-lab34 --registration-enabled true
az network private-dns record-set a add-record --resource-group "$RG" --zone-name labflow.internal &#92;
  --record-set-name db --ipv4-address 10.40.1.20
az network private-dns record-set a list --resource-group "$RG" --zone-name labflow.internal --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) <code>az group create</code> trả về JSON có <code>provisioningState</code> là <code>Succeeded</code> cùng ba tag bạn đặt; (2) lệnh <code>zone show … --query nameServers</code> in ra <strong>bốn</strong> tên máy chủ kết thúc bằng <code>azure-dns.com</code>, <code>.net</code>, <code>.org</code>, <code>.info</code>; (3) bảng cuối liệt kê bản ghi <code>db</code> loại A với IP <code>10.40.1.20</code> trong zone <code>labflow.internal</code>. <strong>Đạt khi:</strong> bạn hỏi thẳng một name server Azure và nhận về IP <code>203.0.113.10</code> (xem lệnh kiểm ngay dưới).</p></div>
<pre><code class="language-bash"># Mac/Linux (thay ns1-xx... bằng tên máy chủ thứ nhất lệnh trên in ra):
dig +short @ns1-xx.azure-dns.com www.labflow-demo.example A
# Windows (PowerShell hoặc cmd):
nslookup www.labflow-demo.example ns1-xx.azure-dns.com</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi mạng ngoài) — trên máy bạn, cần thấy:</strong> dòng trả lời chứa <code>203.0.113.10</code>. Nếu hỏi resolver thông thường thay vì name server Azure, bạn sẽ <em>không</em> thấy — vì tên miền chưa hề được ủy quyền; đó chính là điều phần A dạy.</p></div>

<h3>Tuỳ chọn: Bastion trên tài khoản của bạn (tính tiền theo giờ — dọn ngay)</h3>
<p>Chỉ làm khi bạn đã có một VM nhỏ không public IP trong <code>snet-app</code> (bài 4.1 sẽ dạy VM kỹ). Tên VM <code>vm-lab34</code> dưới đây là ví dụ. Theo help của CLI, bản Developer không đòi <code>AzureBastionSubnet</code> và không đòi public IP; hãy kiểm vùng được hỗ trợ và điều kiện trên trang Bastion trước khi thử.</p>
<pre><code class="language-bash">az network bastion create --resource-group rg-labflow-net34 --name bas-lab34 &#92;
  --vnet-name vnet-lab34 --sku Developer --location southeastasia
# Native client cần SKU Standard trở lên + tunneling; khi đó:
# az network bastion ssh --name bas-lab34 --resource-group rg-labflow-net34 &#92;
#   --target-resource-id &lt;id-của-vm&gt; --auth-type ssh-key --username azureuser --ssh-key ~/.ssh/id_ed25519</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh tạo kết thúc <code>Succeeded</code> sau một khoảng chờ; trong portal, trang VM có mục Connect → Bastion và mở được một phiên SSH ngay trình duyệt. <strong>Đạt khi:</strong> bạn SSH vào VM mà VM không có public IP và NSG không có luật 22 từ Internet. Dọn ngay sau đó bằng lệnh dưới.</p></div>
<pre><code class="language-bash">./lab-don.sh   # nội dung: az group delete --name rg-labflow-net34 --yes --no-wait; rồi az group exists</code></pre>
<p>Tệp <code>lab-don.sh</code> in <code>false</code> sau khi xoá xong hẳn (nếu in <code>true</code> thì xoá đang chạy nền — chờ rồi hỏi lại). Chuỗi lệnh nối mạng lai (<code>az network vnet-gateway create</code>, <code>az network local-gateway create</code>, <code>az network vpn-connection create</code>) <strong>không có trong lab này</strong>: gateway dựng lâu, tính tiền theo giờ và cần thiết bị VPN thật phía bên kia. Bạn đã thấy tham số thật của chúng ở bước 1; cấu hình Terraform bên dưới cho thấy chúng ghép với nhau thế nào.</p>

<h3>Cùng việc đó bằng Terraform (xem trước bài 10.2)</h3>
<p>Tệp <code>main.tf</code> gom: zone công khai, bản ghi, zone riêng có tự đăng ký, Bastion Standard, VPN Gateway, local network gateway và connection. Khoá chung lấy từ biến <code>sensitive</code>, không nằm trong tệp. Ở máy soạn chỉ chạy được <code>terraform fmt</code> (Terraform 1.5.7, không tải provider vì không có mạng), nên <strong>fmt chỉ chứng minh cú pháp, chưa chứng minh tên thuộc tính khớp provider</strong> — tên thuộc tính lấy theo tài liệu provider azurerm; bạn chạy <code>terraform validate</code> trên máy mình sau <code>init</code>.</p>
<p><strong>Về SKU của VPN Gateway:</strong> tệp dùng <code>VpnGw1AZ</code> (bản có vùng khả dụng — availability zones) kèm public IP Standard có <code>zones</code>, vì Microsoft đang bỏ dần các SKU không-AZ (<code>VpnGw1</code>–<code>VpnGw5</code>) và dần chặn tạo mới; <code>apply</code> với SKU không-AZ có thể bị từ chối. Máy soạn không có mạng nên <strong>chưa đối chiếu được trang SKU hiện hành và chưa validate</strong> bằng provider: hãy mở trang "VPN Gateway SKU" của Microsoft để kiểm tên SKU còn tạo được ở vùng của bạn, và kiểm vùng đó có hỗ trợ availability zones không (tên SKU và tên thuộc tính đều có thể đã đổi).</p>
<pre><code class="language-text"># DNS công khai + DNS riêng + Bastion + mạng lai (provider azurerm; bài 10.2 sẽ học kỹ).
# CHƯA validate với provider: kiểm lại trang SKU VPN Gateway hiện hành (learn.microsoft.com/azure/vpn-gateway) trước khi apply.
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "vnet_id" { type = string }
variable "bastion_subnet_id" { type = string }
variable "gateway_subnet_id" { type = string }

variable "vpn_shared_key" {
  type      = string
  sensitive = true
}

resource "azurerm_dns_zone" "pub" {
  name                = "labflow-demo.example"
  resource_group_name = var.resource_group_name
}

resource "azurerm_dns_a_record" "www" {
  name                = "www"
  zone_name           = azurerm_dns_zone.pub.name
  resource_group_name = var.resource_group_name
  ttl                 = 300
  records             = ["203.0.113.10"]
}

resource "azurerm_private_dns_zone" "internal" {
  name                = "labflow.internal"
  resource_group_name = var.resource_group_name
}

resource "azurerm_private_dns_zone_virtual_network_link" "labflow" {
  name                  = "link-vnet-labflow"
  resource_group_name   = var.resource_group_name
  private_dns_zone_name = azurerm_private_dns_zone.internal.name
  virtual_network_id    = var.vnet_id
  registration_enabled  = true
}

resource "azurerm_public_ip" "bastion" {
  name                = "pip-bastion-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_bastion_host" "main" {
  name                = "bas-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  sku                 = "Standard"
  tunneling_enabled   = true

  ip_configuration {
    name                 = "configuration"
    subnet_id            = var.bastion_subnet_id
    public_ip_address_id = azurerm_public_ip.bastion.id
  }
}

# SKU VpnGw1AZ (có vùng khả dụng) cần public IP Standard có zones; SKU không-AZ (VpnGw1...) đang bị Microsoft bỏ dần.
resource "azurerm_public_ip" "vpn" {
  name                = "pip-vpngw-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_virtual_network_gateway" "vpn" {
  name                = "vgw-labflow"
  location            = var.location
  resource_group_name = var.resource_group_name
  type                = "Vpn"
  vpn_type            = "RouteBased"
  sku                 = "VpnGw1AZ"

  ip_configuration {
    name                          = "gwip"
    public_ip_address_id          = azurerm_public_ip.vpn.id
    private_ip_address_allocation = "Dynamic"
    subnet_id                     = var.gateway_subnet_id
  }
}

resource "azurerm_local_network_gateway" "khach_b" {
  name                = "lgw-khach-b"
  location            = var.location
  resource_group_name = var.resource_group_name
  gateway_address     = "198.51.100.1"
  address_space       = ["192.168.50.0/24"]
}

resource "azurerm_virtual_network_gateway_connection" "khach_b" {
  name                       = "cn-labflow-khach-b"
  location                   = var.location
  resource_group_name        = var.resource_group_name
  type                       = "IPsec"
  virtual_network_gateway_id = azurerm_virtual_network_gateway.vpn.id
  local_network_gateway_id   = azurerm_local_network_gateway.khach_b.id
  shared_key                 = var.vpn_shared_key
}</code></pre>
<p>Kết quả kiểm cú pháp ở máy soạn (<code>terraform fmt -check</code> cho <code>main.tf</code>, và <code>shellcheck</code> cho hai script lab):</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import { chmodSync } from 'node:fs';
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const dir = 'chay/azd-3-4-dns-bastion-vpn/';
console.log('$ terraform version | head -1');
console.log(execFileSync('terraform', ['version'], { env, encoding: 'utf8' }).split('&#92;n')[0]);
console.log('$ terraform fmt -check -diff -no-color main.tf');
try {
  const o = execFileSync('terraform', ['fmt', '-check', '-diff', '-no-color', dir + 'main.tf'], { env, encoding: 'utf8' });
  console.log(o.trim() || '(không in gì: tệp đã đúng định dạng)'); console.log('mã thoát: 0');
} catch (e) { console.log(String(e.stdout ?? '') + String(e.stderr ?? '')); console.log('mã thoát:', e.status); }
for (const f of ['lab.sh', 'lab-don.sh']) {
  chmodSync(dir + f, 0o755);
  console.log(&#96;$ shellcheck &#36;{f}&#96;);
  try { execFileSync('shellcheck', [dir + f], { encoding: 'utf8' }); console.log('(không cảnh báo)'); console.log('mã thoát: 0'); }
  catch (e) { console.log(String(e.stdout ?? '')); console.log('mã thoát:', e.status); }
}</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7
$ terraform fmt -check -diff -no-color main.tf
(không in gì: tệp đã đúng định dạng)
mã thoát: 0
$ shellcheck lab.sh
(không cảnh báo)
mã thoát: 0
$ shellcheck lab-don.sh
(không cảnh báo)
mã thoát: 0</div>
<p>(Đoạn Terraform này không chạy <code>apply</code> trong bài — cần provider azurerm và tài khoản Azure; hành vi tương đương ở mức tên và địa chỉ đã chạy ở demo 2 và 4 phía trên. Provider và phiên bản ghim cụ thể để chạy thật sẽ học ở bài 10.2.)</p>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu tôi xoá VM mà để nguyên bản ghi trỏ vào IP của nó?</strong> Bản ghi "treo" (dangling) vẫn nằm đó. Nếu địa chỉ hoặc tên dịch vụ đó sau này được người khác nhận, kẻ lạ có thể phục vụ nội dung dưới tên miền của bạn — kiểu tấn công chiếm tên miền con (subdomain takeover). Phòng: dùng alias record cho tài nguyên Azure, và dọn bản ghi khi xoá tài nguyên (đưa vào checklist dọn dẹp). Bài về tấn công DNS sẽ nằm ở khoá network-security (đang soạn).</li>
<li><strong>Nếu tôi mở SSH ra Internet "tạm thời một chút"?</strong> Trình quét tự động thử các tài khoản và mật khẩu phổ biến liên tục vào mọi địa chỉ công khai; "tạm" thường thành "quên". Ngay cả khi bạn dùng khoá chứ không dùng mật khẩu, sshd vẫn chỉ là phần mềm: vụ cửa hậu trong xz-utils/liblzma bị phát hiện tháng 3/2024 nhắm vào sshd, và người phát hiện (Andres Freund) báo trên danh sách oss-security vì thấy đăng nhập SSH tốn CPU bất thường (CVE-2024-3094). Không mở cổng ra Internet nghĩa là kẻ ở xa không có đường tới phần mềm đó. Đây là lập luận giảm bề mặt tấn công; nó không thay việc cập nhật.</li>
<li><strong>Nếu quên xoá Bastion hoặc VPN Gateway sau lab?</strong> (tình huống giả định) Cuối tháng bạn thấy một dòng tiền trong Cost Management cho thứ bạn không dùng nữa. Cả hai tính tiền theo thời gian tồn tại chứ không theo lượng dùng. Phòng: ngân sách + cảnh báo trước (bài 1.4), resource group riêng cho lab, <code>az group delete</code> cuối buổi.</li>
<li><strong>Nếu khoá chung VPN bị lộ?</strong> Kẻ có khoá và biết IP gateway có thể thử dựng đường hầm giả. Phòng: khoá dài ngẫu nhiên, giữ trong Key Vault, đổi khi người từng biết rời dự án; nếu khách dùng chứng chỉ thay vì khoá chung thì theo hướng dẫn xác thực chứng chỉ của VPN Gateway.</li>
<li><strong>Nếu DNS riêng trả về NXDOMAIN dù bản ghi có đó?</strong> Theo thứ tự: VNet của máy hỏi đã liên kết với zone chưa (kịch bản [3] ở trên), máy đó có dùng bộ phân giải Azure hay bị cấu hình DNS tuỳ chỉnh, tên có đúng đuôi zone không.</li>
</ul>

<h3>cuongthai.com: một VPS + Compose thì ba việc này đang làm thế nào?</h3>
<p><strong>Tên:</strong> cuongthai.com đang dùng Cloudflare làm DNS và proxy — nó làm đúng vai Azure DNS ở phần A: giữ zone, và tên miền được ủy quyền cho Cloudflare bằng NS ở nơi đăng ký. Nếu sau này đổi sang Azure DNS thì quy trình là đúng năm bước trên, cộng nhớ rằng proxy và WAF của Cloudflare là thứ Azure DNS <em>không</em> có (Azure có Front Door ở bài 3.3). <strong>Cửa sau:</strong> hãy tự kiểm một việc — nếu VPS cho phép SSH từ mọi nơi, bạn có đang giới hạn bằng khoá thay cho mật khẩu và tường lửa theo IP không? Một VPS đơn lẻ không có "Bastion" để dựng; thứ tương đương rẻ là chỉ cho IP nhà/IP máy deploy vào cổng SSH, tắt đăng nhập bằng mật khẩu, hoặc đặt sau một VPN mesh nhỏ — bài phòng thủ mạng sẽ nằm ở khoá network-security (đang soạn). <strong>Mạng lai:</strong> cuongthai.com không có văn phòng nào cần nối vào, nên không có việc cho VPN Gateway hay ExpressRoute; một VPS + script <code>deploy-nha.sh</code> là đủ. Cơ chế của bài chỉ đáng dùng khi có <em>ai đó khác</em> cần vào hệ thống riêng của bạn qua mạng riêng (khách hàng, văn phòng, đội vận hành lớn) hoặc khi bạn quản nhiều máy không muốn mở cổng nào.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Zone DNS thường thuộc đội nền tảng/mạng</strong>; đội ứng dụng xin thêm bản ghi qua pull request chứ không sửa tay trên portal. Intern thường có quyền Reader hoặc Contributor ở một resource group của ứng dụng — đọc được zone là đã đủ để học.</li>
<li><strong>Mọi tài nguyên có tag</strong> chủ sở hữu, môi trường, mã chi phí (bài 1.2): Bastion và gateway là loại đắt hay bị quên, tag là cách tìm người chịu trách nhiệm.</li>
<li><strong>Quy hoạch địa chỉ tập trung</strong>: một bảng IPAM (quản lý dải địa chỉ) hoặc tệp chung ghi dải nào của VNet nào, dải nào của khách; không ai tự chọn <code>10.0.0.0/16</code> cho dự án mới.</li>
<li><strong>Chặn cấu hình sai bằng Azure Policy</strong>: cấm NSG có luật cho phép 22/3389 từ Internet, cấm public IP trên NIC của VM ở môi trường production (bài 1.5).</li>
<li><strong>Khoá chung VPN và chứng chỉ trong Key Vault</strong>, quyền truy cập theo nhóm, không ai giữ trong máy cá nhân. Cấu hình tạo bằng Bicep/Terraform qua pull request, gắn work item để khách truy vết.</li>
<li><strong>Việc của intern tuần đầu</strong> thường là đọc, không phải dựng: mở zone xem bản ghi, mở NSG xem luật, mở trang Connect xem VM vào bằng Bastion thế nào, hỏi anh lead dải địa chỉ của khách nằm ở đâu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). Azure DNS khác Route 53 thế nào?</strong> Mẫu: cả hai là dịch vụ DNS có zone công khai và riêng; Route 53 còn là registrar và có routing policy/health check, còn Azure DNS chỉ lưu zone và trả lời truy vấn, các chính sách định tuyến thuộc Traffic Manager. Đào sâu: "Tạo zone ở Azure mà web chưa lên thì kiểm gì?" — hỏi thẳng name server Azure, rồi kiểm NS ở registrar, rồi mới chờ cache. Lỗi hay gặp: nói "Azure DNS mua được tên miền" hoặc bỏ qua bước ủy quyền NS.</p>
<p><strong>2 (intern/fresher). Làm sao vào một VM trong VNet mà không mở cổng SSH ra Internet?</strong> Mẫu: dùng Azure Bastion — dịch vụ nằm trong VNet (subnet <code>AzureBastionSubnet</code>), nhận kết nối qua TLS rồi mở SSH/RDP tới IP riêng của VM; VM không cần public IP và NSG không cần luật 22 từ Internet. Đào sâu: "Khác Session Manager chỗ nào?" — Bastion không cần agent trên máy nhưng cần subnet riêng và tính tiền theo giờ; SSM cần agent và đi qua 443. Lỗi hay gặp: dựng Bastion mà để nguyên luật SSH cũ và public IP.</p>
<p><strong>3 (1–2 năm). Khách muốn nối văn phòng vào Azure. Em làm gì trước khi dựng VPN Gateway?</strong> Mẫu: xin danh sách dải địa chỉ nội bộ và kiểm chồng lấn với address space VNet; xác nhận khách có thiết bị VPN hợp chuẩn và IP công khai cố định; quy hoạch <code>GatewaySubnet</code> (tên đúng, /27 trở lên); sau đó dựng gateway, local network gateway, connection với khoá chung giữ trong Key Vault; cuối cùng kiểm DNS lai (Private Resolver) nếu hai bên cần tra tên của nhau. Đào sâu: "Dải của khách trùng dải VNet thì sao?" — đổi dải một bên hoặc dùng NAT, nên tránh. Lỗi hay gặp: dựng gateway trước rồi mới hỏi địa chỉ.</p>
<p><strong>4 (3+ năm). Khi nào chọn ExpressRoute thay S2S VPN, và nó có tự mã hoá không?</strong> Mẫu: chọn ExpressRoute khi cần đường không qua Internet công cộng, độ trễ/băng thông ổn định và khách chấp nhận thời gian đặt thuê và chi phí; không tự mã hoá nội dung — nếu quy định đòi mã hoá thì chạy IPsec VPN trên ExpressRoute hoặc MACsec với ExpressRoute Direct; thường kèm một S2S VPN làm dự phòng. Đào sâu: "Hub-and-spoke với nhiều VNet và nhiều văn phòng thì sao?" — Virtual WAN hoặc hub tự dựng với gateway transit (VNet hub giữ gateway, các VNet spoke peering vào hub và dùng chung gateway đó). Lỗi hay gặp: nghĩ "riêng tư" là "đã mã hoá", hoặc dựng ExpressRoute cho một văn phòng nhỏ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-3-4-dns-bastion-vpn/02-dns.mjs</code> (Node 22+). Giải thích bằng lời vì sao dòng "registrar vẫn trỏ NS cũ" ra IP khác dòng "đã đổi NS Azure".</li>
<li>Sửa <code>nsg-vm.json</code>: thêm vào kịch bản C một luật <code>deny-all-in</code> ở priority 4000 (copy từ kịch bản B), rồi chạy <code>node chay/azd-3-4-dns-bastion-vpn/03-kiem-ssh.mjs</code>. Dòng "máy khác trong VNet" đổi thế nào, vì sao?</li>
<li>Sửa <code>hybrid.json</code>: đổi dải của Khách A thành <code>10.77.5.0/24</code> và đổi GatewaySubnet xấu thành <code>10.20.255.0/27</code>; chạy <code>node chay/azd-3-4-dns-bastion-vpn/04-ke-hoach-lai.mjs</code>. Kết quả đổi thế nào?</li>
<li>Trên tài khoản của bạn (đã đặt ngân sách): chạy <code>lab.sh</code>, hỏi thẳng name server Azure về <code>www.labflow-demo.example</code>, rồi chạy <code>lab-don.sh</code> và xác nhận <code>az group exists</code> báo <code>false</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có (a) ba bản output sau khi sửa khớp lời giải thích của bạn; (b) một dòng <code>dig</code>/<code>nslookup</code> thật trả về <code>203.0.113.10</code> từ name server Azure; (c) <code>false</code> ở bước dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Zone (vùng DNS)</span><span class="v">Tập hợp bản ghi của một tên miền, là một tài nguyên trong resource group.</span></div>
<div class="kv"><span class="k">Delegation (ủy quyền)</span><span class="v">Đặt NS ở registrar trỏ về máy chủ tên của Azure để zone có tác dụng với thế giới.</span></div>
<div class="kv"><span class="k">Alias record (bản ghi bí danh)</span><span class="v">Bản ghi A/AAAA trỏ thẳng vào tài nguyên Azure, dùng được ở gốc zone.</span></div>
<div class="kv"><span class="k">Private DNS zone / virtual network link (vùng riêng / liên kết VNet)</span><span class="v">Danh bạ nội bộ chỉ trả lời cho VNet đã liên kết; registration cho VM tự có bản ghi.</span></div>
<div class="kv"><span class="k">DNS Private Resolver (bộ phân giải riêng)</span><span class="v">Inbound/outbound endpoint để hai chiều DNS giữa Azure và mạng văn phòng.</span></div>
<div class="kv"><span class="k">Azure Bastion (máy chủ cửa sau)</span><span class="v">Dịch vụ trong VNet cho vào VM bằng SSH/RDP qua TLS, không cần public IP trên VM.</span></div>
<div class="kv"><span class="k">VPN Gateway / local network gateway (cổng VPN / cổng mạng cục bộ)</span><span class="v">Cổng phía Azure và bản mô tả phía khách (IP công khai + dải nội bộ).</span></div>
<div class="kv"><span class="k">ExpressRoute (đường riêng)</span><span class="v">Kết nối thuê qua nhà mạng, không qua Internet công cộng; không tự mã hoá nội dung.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Azure DNS lưu zone nhưng không bán tên miền: phải ủy quyền bằng NS ở registrar, và kiểm bằng cách hỏi thẳng name server Azure trước khi đổ lỗi cho cache.</li>
<li>CNAME không chung tên với bản ghi khác và không đặt ở gốc zone; dùng alias record để trỏ gốc zone vào tài nguyên Azure.</li>
<li>Zone riêng chỉ trả lời cho VNet đã liên kết; mỗi VNet có tối đa một liên kết tự đăng ký; DNS lai dùng Private Resolver.</li>
<li>Bastion đưa người vào VM bằng IP riêng nên VM không cần public IP; nhưng phải gỡ luật SSH cũ và dọn Bastion sau lab vì tính tiền theo giờ.</li>
<li>Nối văn phòng khách: S2S VPN là mặc định nhanh và rẻ; ExpressRoute là đường riêng nhưng không tự mã hoá; trước khi dựng gateway phải kiểm chồng địa chỉ và quy hoạch <code>GatewaySubnet</code>.</li>
<li>Một VPS + Cloudflare + script như cuongthai.com chưa cần Bastion hay VPN Gateway — chỉ đáng dùng khi có người/mạng khác cần vào hệ thống riêng của bạn.</li>
</ul>
<p>Bài kế tiếp: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5 — Lab chương 3 + Mốc dự án 3</a>, ghép VNet, private endpoint, đường vào và những gì trong bài này thành một mốc LabFlow.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/dns/dns-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Azure DNS — tổng quan</span><span class="lc-sub">Zone công khai, bản ghi, alias record và cách ủy quyền tên miền.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/dns/private-dns-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Azure Private DNS — tổng quan</span><span class="lc-sub">Zone riêng, virtual network link, tự đăng ký và giới hạn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/bastion/bastion-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Azure Bastion — tổng quan</span><span class="lc-sub">Kiến trúc, SKU, subnet yêu cầu và cách vào VM không cần public IP.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/vpn-gateway/vpn-gateway-about-vpngateways" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">VPN Gateway — tổng quan</span><span class="lc-sub">Site-to-site, point-to-site, GatewaySubnet và các SKU.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/expressroute/expressroute-introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🛤️</span>
  <span class="lc-body"><span class="lc-title">ExpressRoute — giới thiệu</span><span class="lc-sub">Circuit, peering, nhà cung cấp kết nối và cách ExpressRoute khác VPN.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network security groups — tổng quan</span><span class="lc-sub">Thứ tự ưu tiên, ba luật mặc định, service tag — nền của mô phỏng 03.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure cho chuyên gia AWS</span><span class="lc-sub">Bảng đối chiếu dịch vụ AWS ↔ Azure chính thức, mục Networking.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">oss-security: cửa hậu trong xz/liblzma (29/03/2024)</span><span class="lc-sub">Thư gốc của Andres Freund — ví dụ vì sao sshd cũng cần được thu hẹp bề mặt tiếp xúc.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: draw LabFlow's Azure network + 🛠 Project milestone 3|||3.5 — 🧪 Lab 3: vẽ mạng LabFlow trên Azure (VNet, NSG, private endpoint) + 🛠 Mốc dự án 3",
      slug: "azd-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 3: viết bộ kiểm cho bản vẽ mạng (chồng địa chỉ, NSG hai chiều, DNS riêng, dịch vụ đi đường riêng), kiểm NSG thật trên tài khoản của bạn, rồi nộp Mốc dự án 3 là bản vẽ mạng của đề tài.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Lab and project milestone</span>
<h2>Draw the network for LabFlow on Azure: who can call whom, which services take the private road — and let a machine check the drawing before anyone creates anything real</h2>
<p class="lead">This lab folds the four lessons of chapter 3 into one job that looks like your first week at work: you receive a network drawing of LabFlow (VNet, subnets, NSGs, peering, private endpoints, private DNS, the customer's network), and you write a checker that lets a machine answer two questions: "is anything in this drawing wrong or too generous?" and "do the flows that must work work, and are the forbidden ones really blocked?". Part A runs on your own machine, no account needed. Part B builds real NSGs on your account and lets the checker read the real result. Part C puts the checker into a pipeline. At the end you submit Project Milestone 3.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-3-5-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-3-5-lab/</code>. The program text is in Vietnamese.</p></div>

<h3>Context and the brief</h3>
<p>A hypothetical situation. You are a DevOps intern on the LabFlow team (lab booking, equipment loans, sensor data collection). Your team lead writes: "Next week we move LabFlow into a VNet (a private virtual network inside Azure). I sketched it, but nobody dares say the sketch is right. Write me a checker: a machine reads the drawing and tells me where two subnets overlap, where an NSG opens an admin port to the Internet, where a service has a private endpoint but DNS still returns the public address. I also want it to answer 'can the web machine call the database directly?' without building it for real first. I review on Friday."</p>
<p>An everyday picture: before building a new neighbourhood, the architect does not pour concrete and then ask "can the fire engine turn around?". They draw the map, then someone walks every route with the map in hand: which gate is open, which street is a dead end, which sign has the wrong street name. Azure networking is the same: changing one line in a drawing is far cheaper than tearing out a network that already has machines running inside it.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write the network checker</span><span class="lz-d">Six Node functions over <code>network-plan.json</code>: overlapping addresses, NSG decisions, two-way reachability, private DNS, connecting to PaaS services, finding mistakes.</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Check the real thing</span><span class="lz-d">Build a VNet and NSGs on your account, deliberately create one wrong rule, export the NSGs to JSON and let the checker catch it.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 3</span><span class="lz-t">The <code>moc3.yml</code> card</span><span class="lz-d">The network drawing of your own topic: VNet, subnets, entry point, how you administer, data services on the private road.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">Pipeline re-checks</span><span class="lz-d">Push to the repo, let the pipeline run the checks again, then clean up the whole resource group.</span></div>
</div>

<h3>What you bring from the previous four lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in requirement</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">3.1 VNets, subnets, NSGs</a></td><td>Subnets in one VNet must not overlap; two VNets with overlapping addresses cannot be peered. NSG: the lowest priority number is processed first and the first match stops; the <em>six default rules</em> always sit at the end, and <code>AllowVNetInBound</code> among them lets every machine in the VNet talk to every other. Subnets and NICs can both carry an NSG; a packet must pass both.</td><td>1, 2, 3, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2 Private endpoints</a></td><td>Three layers must be right at once: the <em>name</em> (private DNS, and the zone must be <em>linked</em> to the VNet), the <em>road</em> (the private endpoint sits in your subnet), the <em>door</em> (closing the public path is a separate switch on each service). Creating a private endpoint does not close the public door.</td><td>4, 5, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3 Getting traffic in</a></td><td>Layer 4 or layer 7, one region or several; choose the smallest thing that is enough. A Standard public IP is closed by default.</td><td>Milestone 3</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 DNS, Bastion, hybrid</a></td><td>Reach a machine without opening port 22 to the Internet (Bastion lives in a subnet named exactly <code>AzureBastionSubnet</code>); joining a customer network by VPN needs address ranges on the two sides that do not overlap; <code>GatewaySubnet</code> must have exactly that name.</td><td>6, Milestone 3</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>What you know from AWS</th><th>Used in this lab</th><th>Where it differs</th></tr></thead>
<tbody>
<tr><td>Security group: Allow rules only; with no rule, inbound is blocked entirely</td><td>NSG: both Allow and Deny, with priorities, and six default rules</td><td>In Azure, machines in the same VNet are already allowed to call each other by the default rule <code>AllowVNetInBound</code>. "Writing nothing" does not mean "blocked". This is where people coming from AWS slip most, so the lab has a dedicated need (n6) for you to trip over yourself.</td></tr>
<tr><td>VPC interface endpoint + Route 53 private hosted zone</td><td>Private endpoint + Private DNS zone</td><td>Nearly 1-to-1 in idea. The difference: you must <em>link</em> the private DNS zone to every VNet that needs it; an unlinked VNet still gets the public address.</td></tr>
<tr><td>RDS "publicly accessible" flag</td><td><code>publicNetworkAccess</code> on each resource</td><td>No global switch; every service is flipped separately.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3 — Security groups and NACLs</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">AWS 3.4 — NAT gateway and VPC endpoints</a>: layered firewalls, opening only the ports you need, and putting AWS services on a private network with endpoints. This lab does not teach those two ideas again; it asks them the Azure way: <em>which default rule is quietly letting traffic through</em> and <em>does the name really resolve to a private address</em>.</p></div>

<h3>Requirements (numbered)</h3>
<p>All functions live in <code>network.mjs</code>; the file already contains the helpers (<code>cidr</code>, <code>within</code>, <code>contains</code>, <code>portCovers</code>, <code>tagSpaces</code>, <code>needsReport</code>, <code>whatIfChange</code>), finished. You fix six functions. The data is <code>network-plan.json</code> (see "Starter code").</p>
<ol>
<li><strong><code>overlaps(a, b)</code></strong> — do two CIDR ranges share at least one address? This is the test from lesson 3.1: <code>10.20.0.0/16</code> and <code>10.20.128.0/17</code> overlap even though their base addresses differ; a <code>/25</code> inside a <code>/24</code> overlaps too.</li>
<li><strong><code>nsgDecision(plan, nsg, direction, packet, vnet)</code></strong> — does an NSG allow or block this packet? Put your rules <em>together with the six default rules</em> in increasing priority order, and stop at the first match. The defaults must be present: the source <code>VirtualNetwork</code> means the VNet's address space plus peered VNets (the <code>tagSpaces</code> helper does that); <code>Internet</code> is every address outside that set (simplified as in lesson 3.1).</li>
<li><strong><code>canReach(plan, from, to, port)</code></strong> — can the two ends talk? Two different VNets must be peered. The packet must pass the <em>outbound</em> NSG of the source subnet <em>and</em> the <em>inbound</em> NSG of the destination subnet; a subnet without an NSG does no filtering.</li>
<li><strong><code>resolveName(plan, vnet, service)</code></strong> — what does the name of a PaaS service resolve to when asked from a VNet? A private DNS zone only affects VNets that are <em>linked</em> to it: linked with a record gives the private address; linked but missing the record gives NXDOMAIN (the name does not exist); not linked (or asked from outside the network) gives the public address.</li>
<li><strong><code>connect(plan, client, service, port)</code></strong> — combine name, road and door: resolve the name; if it gives a private address, you must reach the private endpoint through <code>canReach</code>; if it gives a public address, it only works when the service still allows the public path (<code>publicNetworkAccess</code> other than <code>Disabled</code>). Return <code>{ ok, path, ip, why }</code> where <code>path</code> is <code>private</code> or <code>public</code>.</li>
<li><strong><code>planProblems(plan)</code></strong> — return a list of findings <code>{ code, subject, text }</code> using the seven codes in the table below. Drawn from lessons 3.1–3.4.</li>
<li><strong>Project Milestone 3</strong> — a <code>moc3.yml</code> card for your topic, passing <code>check-moc3.mjs</code> (see "🛠 Project Milestone 3").</li>
</ol>
<table>
<thead><tr><th>Finding code</th><th>When it fires</th><th>Drawn from</th></tr></thead>
<tbody>
<tr><td><code>SUBNET_OUTSIDE_VNET</code></td><td>a subnet's CIDR does not lie entirely inside the address space of the VNet that contains it</td><td>3.1</td></tr>
<tr><td><code>SUBNET_OVERLAP</code></td><td>two subnets of the same VNet have overlapping addresses</td><td>3.1</td></tr>
<tr><td><code>SUBNET_WITHOUT_NSG</code></td><td>an ordinary subnet has no NSG (three special kinds of subnet — private endpoint, Bastion, Gateway — are exempt; for private endpoints, Azure by default does not apply NSGs to them unless network policy is enabled on the subnet)</td><td>3.1, 3.4</td></tr>
<tr><td><code>ADDRESS_OVERLAP</code></td><td>two peered VNets, or a customer range (hybrid network), overlap a VNet's addresses</td><td>3.1, 3.4</td></tr>
<tr><td><code>MGMT_PORT_FROM_INTERNET</code></td><td>an inbound Allow rule whose source is <code>*</code>, <code>Internet</code> or <code>0.0.0.0/0</code> and whose port range contains 22 or 3389</td><td>3.4</td></tr>
<tr><td><code>PAAS_PUBLIC_OPEN</code></td><td>a service has a private endpoint but its <code>publicNetworkAccess</code> is not yet <code>Disabled</code></td><td>3.2</td></tr>
<tr><td><code>DNS_ZONE_NOT_LINKED</code></td><td>a service has a private endpoint, but its private DNS zone is not linked to one of the VNets that use that service</td><td>3.2</td></tr>
</tbody>
</table>

<h3>Starter code — run it to see where it is wrong</h3>
<p>Reuse the <code>azure-lab</code> folder from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (it already has <code>package.json</code> and <code>js-yaml@4</code>). Create the six files below in it (you edit only <code>network.mjs</code>); their names differ from those of labs 0.2, 1.6 and 2.5, so nothing is overwritten. You need Node 22 or newer. Every name, address and service is made-up data (<code>198.51.100.x</code> and <code>203.0.113.x</code> are ranges reserved for examples, RFC 5737).</p>
<p><code>network-plan.json</code> — the LabFlow drawing. <code>vnets</code> holds three VNets (<code>labflow</code> is the main network, <code>hub</code> is the shared network with a jump machine <code>hub-jump</code>, <code>sandbox</code> is a trial network); <code>nsgs</code> are the rules; <code>endpoints</code> are the "ends" you try to connect; <code>services</code> and <code>privateDnsZones</code> describe PostgreSQL and Storage reached through private endpoints; <code>needs</code> are what must work (<code>allow</code>, <code>private</code>) or must be blocked (<code>deny</code>):</p>
<pre><code class="language-json">{
  "vnets": {
    "labflow": {
      "space": ["10.20.0.0/16"],
      "subnets": {
        "snet-web": { "cidr": "10.20.1.0/24", "nsg": "nsg-web" },
        "snet-app": { "cidr": "10.20.2.0/24", "nsg": "nsg-app" },
        "snet-data": { "cidr": "10.20.3.0/24", "nsg": "nsg-data" },
        "snet-pe": { "cidr": "10.20.4.0/24", "nsg": null, "special": "private-endpoints" },
        "snet-tmp": { "cidr": "10.20.4.128/25", "nsg": null },
        "snet-batch": { "cidr": "10.21.0.0/24", "nsg": "nsg-app" },
        "AzureBastionSubnet": { "cidr": "10.20.254.0/26", "nsg": null, "special": "bastion" },
        "GatewaySubnet": { "cidr": "10.20.255.0/27", "nsg": null, "special": "gateway" }
      }
    },
    "hub": {
      "space": ["10.10.0.0/16"],
      "subnets": { "snet-jump": { "cidr": "10.10.1.0/24", "nsg": "nsg-hub" } }
    },
    "sandbox": {
      "space": ["10.20.64.0/18"],
      "subnets": { "snet-x": { "cidr": "10.20.64.0/24", "nsg": "nsg-hub" } }
    }
  },
  "peerings": [["labflow", "hub"], ["labflow", "sandbox"]],
  "onPrem": [
    { "name": "Khach-Osaka", "prefixes": ["192.168.50.0/24"] },
    { "name": "Khach-Nagoya", "prefixes": ["10.20.200.0/24"] }
  ],
  "nsgs": {
    "nsg-web": {
      "rules": [
        { "name": "allow-https-in", "priority": 100, "direction": "Inbound", "access": "Allow", "source": "Internet", "ports": "443" }
      ]
    },
    "nsg-app": {
      "rules": [
        { "name": "allow-api-from-web", "priority": 100, "direction": "Inbound", "access": "Allow", "source": "10.20.1.0/24", "ports": "3000" },
        { "name": "allow-admin-any", "priority": 200, "direction": "Inbound", "access": "Allow", "source": "*", "ports": "20-30" },
        { "name": "deny-vnet-in", "priority": 4000, "direction": "Inbound", "access": "Deny", "source": "VirtualNetwork", "ports": "*" }
      ]
    },
    "nsg-data": {
      "rules": [
        { "name": "allow-pg-from-app", "priority": 100, "direction": "Inbound", "access": "Allow", "source": "10.20.2.0/24", "ports": "5432" },
        { "name": "deny-vnet-in", "priority": 4000, "direction": "Inbound", "access": "Deny", "source": "VirtualNetwork", "ports": "*" },
        { "name": "deny-internet-out", "priority": 100, "direction": "Outbound", "access": "Deny", "destination": "Internet", "ports": "*" }
      ]
    },
    "nsg-hub": { "rules": [] }
  },
  "endpoints": {
    "vm-web": { "vnet": "labflow", "subnet": "snet-web", "ip": "10.20.1.4" },
    "vm-app": { "vnet": "labflow", "subnet": "snet-app", "ip": "10.20.2.4" },
    "vm-db": { "vnet": "labflow", "subnet": "snet-data", "ip": "10.20.3.4" },
    "hub-jump": { "vnet": "hub", "subnet": "snet-jump", "ip": "10.10.1.4" },
    "internet": { "vnet": null, "subnet": null, "ip": "198.51.100.7" }
  },
  "services": {
    "labflow-pg": {
      "zone": "privatelink.postgres.database.azure.com",
      "publicIp": "203.0.113.25",
      "publicNetworkAccess": "Disabled",
      "privateEndpoint": { "vnet": "labflow", "subnet": "snet-pe", "ip": "10.20.4.4" },
      "clients": ["labflow"]
    },
    "labflowanh": {
      "zone": "privatelink.blob.core.windows.net",
      "publicIp": "203.0.113.80",
      "publicNetworkAccess": "Enabled",
      "privateEndpoint": { "vnet": "labflow", "subnet": "snet-pe", "ip": "10.20.4.5" },
      "clients": ["labflow"]
    }
  },
  "privateDnsZones": {
    "privatelink.postgres.database.azure.com": { "linkedVnets": ["labflow"], "records": { "labflow-pg": "10.20.4.4" } },
    "privatelink.blob.core.windows.net": { "linkedVnets": ["hub"], "records": { "labflowanh": "10.20.4.5" } }
  },
  "needs": [
    { "id": "n1", "kind": "reach", "from": "internet", "to": "vm-web", "port": 443, "expect": "allow" },
    { "id": "n2", "kind": "reach", "from": "internet", "to": "vm-app", "port": 3000, "expect": "deny" },
    { "id": "n3", "kind": "reach", "from": "vm-web", "to": "vm-app", "port": 3000, "expect": "allow" },
    { "id": "n4", "kind": "reach", "from": "vm-web", "to": "vm-db", "port": 5432, "expect": "deny" },
    { "id": "n5", "kind": "reach", "from": "vm-app", "to": "vm-db", "port": 5432, "expect": "allow" },
    { "id": "n6", "kind": "reach", "from": "vm-app", "to": "vm-web", "port": 8080, "expect": "deny" },
    { "id": "n7", "kind": "reach", "from": "vm-db", "to": "internet", "port": 443, "expect": "deny" },
    { "id": "n8", "kind": "reach", "from": "hub-jump", "to": "vm-app", "port": 22, "expect": "allow" },
    { "id": "n9", "kind": "reach", "from": "internet", "to": "vm-app", "port": 22, "expect": "deny" },
    { "id": "n10", "kind": "service", "from": "vm-app", "to": "labflow-pg", "port": 5432, "expect": "private" },
    { "id": "n11", "kind": "service", "from": "vm-app", "to": "labflowanh", "port": 443, "expect": "private" },
    { "id": "n12", "kind": "service", "from": "internet", "to": "labflow-pg", "port": 5432, "expect": "deny" }
  ]
}</code></pre>
<p>Two notes for reading the data. First, the drawing contains <em>deliberate mistakes</em>: a subnet outside its VNet, two overlapping subnets, a peered VNet and a customer with overlapping ranges, a rule that opens an admin port, a service whose public door is still open, a DNS zone that is not linked. Second, <code>snet-pe</code>, <code>AzureBastionSubnet</code> and <code>GatewaySubnet</code> carry <code>special</code> because each kind has its own NSG rules in its own documentation; this lab does not check NSGs for them.</p>
<p>The tree of the drawing, and four things that show what "passing two doors" means:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">VNet <code>labflow</code> — 10.20.0.0/16 (main network)</div><div class="lz-nsub">Subnets web, app, data, pe, tmp, batch, Bastion, Gateway. Each ordinary subnet has an NSG; the <code>deny-vnet-in</code> rule on app and data is what turns "open by default inside the VNet" into "open only to the right source".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">VNet <code>hub</code> — 10.10.0.0/16, peered with labflow</div><div class="lz-nsub">Holds the jump machine <code>hub-jump</code> (10.10.1.4). Need n8: this machine reaches <code>vm-app</code> on port 22; need n9: the Internet does not.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">VNet <code>sandbox</code> — 10.20.64.0/18, also peered with labflow</div><div class="lz-nsub">This range sits inside labflow's 10.20.0.0/16: such a peering is not valid, and the checker must catch it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Two PaaS services behind private endpoints in <code>snet-pe</code></div><div class="lz-nsub"><code>labflow-pg</code> (PostgreSQL, public door closed, DNS zone linked) and <code>labflowanh</code> (Storage, public door still open, DNS zone linked only to <code>hub</code>, not yet to <code>labflow</code>).</div></div></div>
</div>
<p>How many doors does one packet pass? This is what <code>canReach</code> and <code>connect</code> must simulate, in this order:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">Name → address</span><span class="lz-d">For a PaaS service: <code>resolveName</code> decides whether you get a private or public address, depending on whether the DNS zone is linked to the VNet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Is there a road?</span><span class="lz-d">Same VNet, or two peered VNets. Otherwise stop.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Source's outbound NSG</span><span class="lz-d">Your rules + the six defaults; no NSG means pass.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Destination's inbound NSG</span><span class="lz-d">Same method. Both must allow; one side blocking is enough to block.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The service's own door</span><span class="lz-d">Over the public path, the service must still accept that path (<code>publicNetworkAccess</code>).</span></div>
</div>
<p>Read the diagram together with the code: the <strong>private path</strong> goes Step 0 → 1 → 3 on the <code>snet-pe</code> subnet (its NSG is exempt in the simulation, so in practice only Step 0 → 1 and the source's outbound NSG remain); the <strong>public path</strong> goes Step 0 → 4 (<code>connect</code> checks <code>publicNetworkAccess</code> first, then calls <code>canReach</code> to the public address). Step 4 does not simply come "last, after the NSGs": it belongs to the public branch only.</p>
<p><code>network.mjs</code> — the file with six functions to fix (marked <code>[SỬA 1]</code> to <code>[SỬA 6]</code>; "SỬA" is just the Vietnamese for "fix"). Every function looks reasonable on a quick read: that is the point of the lesson, because mistakes in a drawing look reasonable on a quick read too:</p>
<pre><code class="language-javascript">// network.mjs — bộ kiểm kế hoạch mạng LabFlow (Lab 3). Phần "viết sẵn" ở đầu; sáu hàm bạn sửa đánh dấu [SỬA].
// Mọi địa chỉ là dữ liệu giả (dải 10.x riêng; 198.51.100.x và 203.0.113.x là dải dành cho ví dụ, RFC 5737).

// ---------- viết sẵn: số học CIDR ----------
export const ip2n = (s) =&gt; s.split('.').reduce((a, o) =&gt; a * 256 + Number(o), 0);
export function cidr(s) {
  const [ip, p] = s.split('/');
  const size = 2 ** (32 - Number(p));
  const start = Math.floor(ip2n(ip) / size) * size;
  return { s, size, start, end: start + size - 1 };
}
export const within = (child, parent) =&gt; cidr(child).start &gt;= cidr(parent).start &amp;&amp; cidr(child).end &lt;= cidr(parent).end;
export const contains = (c, ip) =&gt; { const x = cidr(c), n = ip2n(ip); return n &gt;= x.start &amp;&amp; n &lt;= x.end; };

// [SỬA 1] hai dải có chung ít nhất một địa chỉ không?
export function overlaps(a, b) {
  return a.split('/')[0] === b.split('/')[0];
}

// ---------- viết sẵn: NSG ----------
export const DEFAULTS = {
  Inbound: [
    { name: 'AllowVNetInBound', priority: 65000, source: 'VirtualNetwork', destination: 'VirtualNetwork', ports: '*', access: 'Allow' },
    { name: 'AllowAzureLoadBalancerInBound', priority: 65001, source: 'AzureLoadBalancer', destination: '*', ports: '*', access: 'Allow' },
    { name: 'DenyAllInBound', priority: 65500, source: '*', destination: '*', ports: '*', access: 'Deny' },
  ],
  Outbound: [
    { name: 'AllowVnetOutBound', priority: 65000, source: 'VirtualNetwork', destination: 'VirtualNetwork', ports: '*', access: 'Allow' },
    { name: 'AllowInternetOutBound', priority: 65001, source: '*', destination: 'Internet', ports: '*', access: 'Allow' },
    { name: 'DenyAllOutBound', priority: 65500, source: '*', destination: '*', ports: '*', access: 'Deny' },
  ],
};
export const portCovers = (ports, port) =&gt; ports === '*' || String(ports).split(',').some((r) =&gt; {
  const [a, b] = r.trim().split('-').map(Number);
  return b === undefined ? a === port : port &gt;= a &amp;&amp; port &lt;= b;
});
// "VirtualNetwork" = không gian địa chỉ của chính VNet + của các VNet đã peering với nó
export function tagSpaces(plan, vnet) {
  const spaces = [...plan.vnets[vnet].space];
  for (const [a, b] of plan.peerings ?? []) {
    if (a === vnet) spaces.push(...plan.vnets[b].space);
    if (b === vnet) spaces.push(...plan.vnets[a].space);
  }
  return spaces;
}
const addrMatch = (pattern, addr, spaces) =&gt; {
  if (pattern === '*') return true;
  if (pattern === 'AzureLoadBalancer') return false; // lab này không mô phỏng gói từ bộ cân bằng tải
  const inVnet = spaces.some((c) =&gt; contains(c, addr));
  if (pattern === 'VirtualNetwork') return inVnet;
  if (pattern === 'Internet') return !inVnet;
  return contains(pattern, addr);
};
const sourcesOf = (r) =&gt; r.sources ?? [r.source ?? '*'];

// [SỬA 2] số priority nhỏ xử lý trước, khớp là dừng; sáu quy tắc mặc định luôn nằm cuối (65000–65500)
export function nsgDecision(plan, nsgName, direction, pkt, vnetName) {
  const spaces = tagSpaces(plan, vnetName);
  const custom = (plan.nsgs[nsgName]?.rules ?? []).filter((r) =&gt; r.direction === direction);
  const rules = [...custom].sort((a, b) =&gt; a.priority - b.priority);
  for (const r of rules) {
    const srcOk = sourcesOf(r).some((s) =&gt; addrMatch(s, pkt.src, spaces));
    if (srcOk &amp;&amp; addrMatch(r.destination ?? '*', pkt.dst, spaces) &amp;&amp; portCovers(r.ports, pkt.port)) {
      return { allow: r.access === 'Allow', rule: &#96;&#36;{r.name} (&#36;{r.priority})&#96; };
    }
  }
  return { allow: false, rule: 'không khớp quy tắc nào' };
}

// ---------- viết sẵn: đường đi giữa hai VNet ----------
const connected = (plan, a, b) =&gt; a === b || (plan.peerings ?? []).some(([x, y]) =&gt; (x === a &amp;&amp; y === b) || (x === b &amp;&amp; y === a));
const nsgOf = (plan, ep) =&gt; (ep.vnet ? plan.vnets[ep.vnet].subnets[ep.subnet]?.nsg ?? null : null);

// [SỬA 3] gói tin đi từ a tới b cổng port: phải qua NSG chiều RA của subnet nguồn VÀ NSG chiều VÀO của subnet đích
export function canReach(plan, a, b, port) {
  if (a.vnet &amp;&amp; b.vnet &amp;&amp; !connected(plan, a.vnet, b.vnet)) return { ok: false, why: 'không có đường: hai VNet chưa peering' };
  const pkt = { src: a.ip, dst: b.ip, port };
  const inNsg = nsgOf(plan, b);
  if (inNsg) {
    const d = nsgDecision(plan, inNsg, 'Inbound', pkt, b.vnet);
    if (!d.allow) return { ok: false, why: &#96;chặn chiều vào ở &#36;{inNsg}: &#36;{d.rule}&#96; };
  }
  return { ok: true, why: 'cả hai chiều đều cho qua' };
}

// ---------- DNS và đường tới dịch vụ PaaS ----------
// [SỬA 4] tên dịch vụ ra địa chỉ nào khi hỏi từ một VNet? Vùng DNS riêng chỉ có tác dụng với VNet ĐƯỢC LIÊN KẾT.
//   liên kết + có bản ghi -&gt; địa chỉ riêng; liên kết + thiếu bản ghi -&gt; NXDOMAIN; không liên kết -&gt; địa chỉ công khai
export function resolveName(plan, vnetName, svcName) {
  const s = plan.services[svcName];
  const z = plan.privateDnsZones?.[s.zone];
  if (z) {
    const rec = z.records[svcName];
    return rec ? { ip: rec, via: 'private-zone' } : { ip: null, via: 'nxdomain' };
  }
  return { ip: s.publicIp, via: 'public-dns' };
}

// [SỬA 5] kết nối từ client tới dịch vụ: tên -&gt; địa chỉ -&gt; đường đi. Đường công khai chỉ qua nếu dịch vụ còn mở nó.
export function connect(plan, clientEp, svcName, port) {
  const s = plan.services[svcName];
  const r = resolveName(plan, clientEp.vnet, svcName);
  if (!r.ip) return { ok: false, path: null, ip: null, why: 'DNS trả NXDOMAIN (vùng riêng đã liên kết nhưng chưa có bản ghi)' };
  if (r.via === 'private-zone') {
    const pe = { vnet: s.privateEndpoint.vnet, subnet: s.privateEndpoint.subnet, ip: r.ip };
    const x = canReach(plan, clientEp, pe, port);
    return { ok: x.ok, path: x.ok ? 'private' : null, ip: r.ip, why: x.ok ? 'qua private endpoint' : x.why };
  }
  const x = canReach(plan, clientEp, { vnet: null, subnet: null, ip: r.ip }, port);
  return { ok: x.ok, path: x.ok ? 'public' : null, ip: r.ip, why: x.ok ? 'qua địa chỉ công khai (Internet)' : x.why };
}

// ---------- [SỬA 6] phát hiện trong kế hoạch ----------
const MGMT_PORTS = [22, 3389];
const ANYWHERE = ['Internet'];
export function planProblems(plan) {
  const out = [];
  const add = (code, subject, text) =&gt; out.push({ code, subject, text });
  const vnets = plan.vnets ?? {};
  for (const [vn, v] of Object.entries(vnets)) {
    const subs = Object.entries(v.subnets ?? {});
    for (const [n, s] of subs) {
      if (!v.space.some((sp) =&gt; within(s.cidr, sp))) add('SUBNET_OUTSIDE_VNET', &#96;&#36;{vn}/&#36;{n}&#96;, &#96;&#36;{s.cidr} nằm ngoài không gian địa chỉ &#36;{v.space.join(', ')} của VNet&#96;);
      if (!s.nsg &amp;&amp; !s.special) add('SUBNET_WITHOUT_NSG', &#96;&#36;{vn}/&#36;{n}&#96;, 'subnet thường không gắn NSG');
    }
    for (let i = 0; i &lt; subs.length; i += 1) {
      for (let j = i + 1; j &lt; subs.length; j += 1) {
        if (overlaps(subs[i][1].cidr, subs[j][1].cidr)) add('SUBNET_OVERLAP', &#96;&#36;{vn}/&#36;{subs[i][0]}+&#36;{subs[j][0]}&#96;, &#96;&#36;{subs[i][1].cidr} và &#36;{subs[j][1].cidr} chồng nhau&#96;);
      }
    }
  }
  for (const [a, b] of plan.peerings ?? []) {
    const bad = vnets[a].space.some((x) =&gt; vnets[b].space.some((y) =&gt; overlaps(x, y)));
    if (bad) add('ADDRESS_OVERLAP', &#96;&#36;{a}&lt;-&gt;&#36;{b}&#96;, 'hai VNet peering có không gian địa chỉ chồng nhau');
  }
  for (const o of plan.onPrem ?? []) {
    const hit = o.prefixes.find((p) =&gt; Object.values(vnets).some((v) =&gt; v.space.some((sp) =&gt; overlaps(p, sp))));
    if (hit) add('ADDRESS_OVERLAP', &#96;onPrem &#36;{o.name}&#96;, &#96;dải &#36;{hit} của khách chồng với một VNet&#96;);
  }
  for (const [nsg, def] of Object.entries(plan.nsgs ?? {})) {
    for (const r of def.rules) {
      if (r.direction === 'Inbound' &amp;&amp; r.access === 'Allow' &amp;&amp; sourcesOf(r).some((s) =&gt; ANYWHERE.includes(s)) &amp;&amp; MGMT_PORTS.some((p) =&gt; String(r.ports) === String(p))) {
        add('MGMT_PORT_FROM_INTERNET', &#96;&#36;{nsg}/&#36;{r.name}&#96;, &#96;cho cổng quản trị (22/3389) từ nguồn "&#36;{sourcesOf(r).join(',')}" — mở ra Internet&#96;);
      }
    }
  }
  for (const [name, s] of Object.entries(plan.services ?? {})) {
    if (!s.privateEndpoint) continue;
    if (s.publicNetworkAccess !== 'Disabled') add('PAAS_PUBLIC_OPEN', name, 'có private endpoint nhưng đường công khai vẫn mở');
    const z = plan.privateDnsZones?.[s.zone];
    for (const vn of s.clients ?? []) {
      if (!z) add('DNS_ZONE_NOT_LINKED', &#96;&#36;{name}/&#36;{vn}&#96;, &#96;vùng &#36;{s.zone} chưa liên kết với VNet &#36;{vn}: tên vẫn ra địa chỉ công khai&#96;);
    }
  }
  return out;
}

// ---------- viết sẵn: nhu cầu và "thử trước" ----------
export function needsReport(plan) {
  return plan.needs.map((n) =&gt; {
    const from = plan.endpoints[n.from];
    let actual; let why;
    if (n.kind === 'reach') {
      const r = canReach(plan, from, plan.endpoints[n.to], n.port);
      actual = r.ok ? 'allow' : 'deny'; why = r.why;
    } else {
      const r = connect(plan, from, n.to, n.port);
      actual = r.ok ? r.path : 'deny'; why = r.why;
    }
    return { ...n, actual, ok: actual === n.expect, why };
  });
}
// change: { removeRule:[nsg,tên], addRule:[nsg,quy tắc], linkZone:[vùng,vnet], closePublic:[dịch vụ] } — chỉ đổi bản sao trong bộ nhớ
export function whatIfChange(plan, change) {
  const next = structuredClone(plan);
  if (change.removeRule) { const [n, name] = change.removeRule; next.nsgs[n].rules = next.nsgs[n].rules.filter((r) =&gt; r.name !== name); }
  if (change.addRule) { const [n, rule] = change.addRule; next.nsgs[n].rules.push(rule); }
  if (change.linkZone) { const [z, v] = change.linkZone; next.privateDnsZones[z].linkedVnets.push(v); }
  if (change.closePublic) next.services[change.closePublic[0]].publicNetworkAccess = 'Disabled';
  const before = needsReport(plan), after = needsReport(next);
  const byId = (rows) =&gt; Object.fromEntries(rows.map((r) =&gt; [r.id, r.ok]));
  const b = byId(before), a = byId(after);
  return {
    broken: Object.keys(b).filter((id) =&gt; b[id] &amp;&amp; !a[id]),
    fixed: Object.keys(b).filter((id) =&gt; !b[id] &amp;&amp; a[id]),
    problemsBefore: planProblems(plan).length, problemsAfter: planProblems(next).length,
  };
}</code></pre>
<p>Four more files, <strong>to copy as they are</strong> into the same folder. You only edit <code>network.mjs</code>.</p>
<p><strong><code>check-network.mjs</code></strong> — the 38 tests. Read the test names; do not edit the tests to make them green:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node check-network.mjs [network file]
const file = process.argv[2] ?? './network.mjs';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./network-plan.json', import.meta.url), 'utf8'));
const E = plan.endpoints;
const same = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const codes = (c) =&gt; m.planProblems(plan).filter((p) =&gt; p.code === c).map((p) =&gt; p.subject).sort();
const dec = (nsg, dir, src, dst, port, vnet = 'labflow', p = plan) =&gt; m.nsgDecision(p, nsg, dir, { src, dst, port }, vnet);
const withRules = (nsg, rules) =&gt; { const p = structuredClone(plan); p.nsgs[nsg].rules = rules; return p; };
const tests = [
  ['overlaps: 10.20.0.0/16 chứa 10.20.128.0/17 (địa chỉ gốc khác nhau)', () =&gt; m.overlaps('10.20.0.0/16', '10.20.128.0/17') === true],
  ['overlaps: hai /24 liền kề không chồng', () =&gt; m.overlaps('10.20.1.0/24', '10.20.2.0/24') === false],
  ['overlaps: /25 nằm trong /24', () =&gt; m.overlaps('10.20.4.0/24', '10.20.4.128/25') === true],
  ['overlaps: hai /16 khác nhau không chồng', () =&gt; m.overlaps('10.20.0.0/16', '10.30.0.0/16') === false],
  ['overlaps: hai /32 giống hệt nhau chồng', () =&gt; m.overlaps('10.20.4.4/32', '10.20.4.4/32') === true],
  ['nsg: Internet vào web:443 được cho bởi allow-https-in', () =&gt; dec('nsg-web', 'Inbound', '198.51.100.7', '10.20.1.4', 443).rule === 'allow-https-in (100)'],
  ['nsg: máy cùng VNet vào web:8080 được cho bởi quy tắc MẶC ĐỊNH AllowVNetInBound', () =&gt; dec('nsg-web', 'Inbound', '10.20.2.4', '10.20.1.4', 8080).rule === 'AllowVNetInBound (65000)'],
  ['nsg: Internet vào web:22 bị DenyAllInBound', () =&gt; { const d = dec('nsg-web', 'Inbound', '198.51.100.7', '10.20.1.4', 22); return !d.allow &amp;&amp; d.rule === 'DenyAllInBound (65500)'; }],
  ['nsg: Deny ở priority 150 thắng Allow ở priority 200 (số nhỏ đi trước)', () =&gt; {
    const p = withRules('nsg-app', [
      { name: 'allow-late', priority: 200, direction: 'Inbound', access: 'Allow', source: '*', ports: '22' },
      { name: 'deny-early', priority: 150, direction: 'Inbound', access: 'Deny', source: '*', ports: '22' }]);
    const d = dec('nsg-app', 'Inbound', '10.10.1.4', '10.20.2.4', 22, 'labflow', p); return !d.allow &amp;&amp; d.rule === 'deny-early (150)';
  }],
  ['nsg: chiều RA của nsg-data chặn Internet:443', () =&gt; { const d = dec('nsg-data', 'Outbound', '10.20.3.4', '198.51.100.7', 443); return !d.allow &amp;&amp; d.rule === 'deny-internet-out (100)'; }],
  ['nsg: chiều RA của nsg-web ra Internet được cho bởi AllowInternetOutBound', () =&gt; dec('nsg-web', 'Outbound', '10.20.1.4', '198.51.100.7', 443).rule === 'AllowInternetOutBound (65001)'],
  ['reach: Internet -&gt; web:443 qua', () =&gt; m.canReach(plan, E.internet, E['vm-web'], 443).ok === true],
  ['reach: web -&gt; db:5432 bị chặn ở nsg-data (chiều vào)', () =&gt; { const r = m.canReach(plan, E['vm-web'], E['vm-db'], 5432); return !r.ok &amp;&amp; /nsg-data/.test(r.why); }],
  ['reach: db -&gt; Internet:443 bị chặn ở nsg-data (chiều RA)', () =&gt; { const r = m.canReach(plan, E['vm-db'], E.internet, 443); return !r.ok &amp;&amp; /chiều ra ở nsg-data/.test(r.why); }],
  ['reach: máy ở hub vào app:22 qua peering (theo kế hoạch hiện tại)', () =&gt; m.canReach(plan, E['hub-jump'], E['vm-app'], 22).ok === true],
  ['reach: hai VNet cùng peering với labflow nhưng không peering với nhau thì không thông', () =&gt; m.canReach(plan, E['hub-jump'], { vnet: 'sandbox', subnet: 'snet-x', ip: '10.20.64.4' }, 22).ok === false],
  ['dns: vm-app (labflow) hỏi labflow-pg ra địa chỉ riêng 10.20.4.4', () =&gt; same(m.resolveName(plan, 'labflow', 'labflow-pg'), { ip: '10.20.4.4', via: 'private-zone' })],
  ['dns: vùng blob KHÔNG liên kết labflow ⇒ labflow vẫn ra địa chỉ công khai', () =&gt; same(m.resolveName(plan, 'labflow', 'labflowanh'), { ip: '203.0.113.80', via: 'public-dns' })],
  ['dns: vùng blob liên kết hub ⇒ hub ra địa chỉ riêng', () =&gt; m.resolveName(plan, 'hub', 'labflowanh').ip === '10.20.4.5'],
  ['dns: từ ngoài mạng (vnet null) luôn ra địa chỉ công khai', () =&gt; m.resolveName(plan, null, 'labflow-pg').ip === '203.0.113.25'],
  ['dns: vùng đã liên kết mà thiếu bản ghi ⇒ NXDOMAIN (ip null)', () =&gt; { const p = structuredClone(plan); delete p.privateDnsZones['privatelink.postgres.database.azure.com'].records['labflow-pg']; return same(m.resolveName(p, 'labflow', 'labflow-pg'), { ip: null, via: 'nxdomain' }); }],
  ['connect: app -&gt; labflow-pg đi đường riêng', () =&gt; { const r = m.connect(plan, E['vm-app'], 'labflow-pg', 5432); return r.ok &amp;&amp; r.path === 'private'; }],
  ['connect: Internet -&gt; labflow-pg bị từ chối vì đường công khai đã đóng', () =&gt; { const r = m.connect(plan, E.internet, 'labflow-pg', 5432); return !r.ok &amp;&amp; /publicNetworkAccess=Disabled/.test(r.why); }],
  ['connect: app -&gt; labflowanh đang đi đường CÔNG KHAI (vì DNS chưa liên kết, và dịch vụ còn mở)', () =&gt; { const r = m.connect(plan, E['vm-app'], 'labflowanh', 443); return r.ok &amp;&amp; r.path === 'public'; }],
  ['problems: SUBNET_OVERLAP chỉ snet-pe + snet-tmp', () =&gt; same(codes('SUBNET_OVERLAP'), ['labflow/snet-pe+snet-tmp'])],
  ['problems: SUBNET_OUTSIDE_VNET chỉ snet-batch', () =&gt; same(codes('SUBNET_OUTSIDE_VNET'), ['labflow/snet-batch'])],
  ['problems: ADDRESS_OVERLAP bắt peering sandbox và khách Nagoya, không bắt Osaka/hub', () =&gt; same(codes('ADDRESS_OVERLAP'), ['labflow&lt;-&gt;sandbox', 'onPrem Khach-Nagoya'])],
  ['problems: MGMT_PORT_FROM_INTERNET bắt allow-admin-any (nguồn *, cổng 20-30 chứa 22)', () =&gt; same(codes('MGMT_PORT_FROM_INTERNET'), ['nsg-app/allow-admin-any'])],
  ['problems: SUBNET_WITHOUT_NSG chỉ snet-tmp (Bastion, Gateway, snet-pe được miễn)', () =&gt; same(codes('SUBNET_WITHOUT_NSG'), ['labflow/snet-tmp'])],
  ['problems: PAAS_PUBLIC_OPEN chỉ labflowanh', () =&gt; same(codes('PAAS_PUBLIC_OPEN'), ['labflowanh'])],
  ['problems: DNS_ZONE_NOT_LINKED chỉ labflowanh/labflow', () =&gt; same(codes('DNS_ZONE_NOT_LINKED'), ['labflowanh/labflow'])],
  ['problems: đúng 8 phát hiện, không báo nhầm', () =&gt; m.planProblems(plan).length === 8],
  ['problems: nguồn Internet + cổng 22 bị bắt, nguồn 10.10.1.0/24 + cổng 22 thì không', () =&gt; {
    const bad = withRules('nsg-app', [{ name: 'r1', priority: 100, direction: 'Inbound', access: 'Allow', source: 'Internet', ports: '22' }]);
    const good = withRules('nsg-app', [{ name: 'r1', priority: 100, direction: 'Inbound', access: 'Allow', source: '10.10.1.0/24', ports: '22' }]);
    const n = (p) =&gt; m.planProblems(p).filter((x) =&gt; x.code === 'MGMT_PORT_FROM_INTERNET').length;
    return n(bad) === 1 &amp;&amp; n(good) === 0;
  }],
  ['needs: đúng ba nhu cầu vi phạm là n6, n9, n11', () =&gt; same(m.needsReport(plan).filter((r) =&gt; !r.ok).map((r) =&gt; r.id), ['n6', 'n9', 'n11'])],
  ['what-if: chỉ gỡ allow-admin-any làm hỏng n8 và sửa n9', () =&gt; { const r = m.whatIfChange(plan, { removeRule: ['nsg-app', 'allow-admin-any'] }); return same(r.broken, ['n8']) &amp;&amp; same(r.fixed, ['n9']); }],
  ['what-if: gỡ allow-admin-any và thêm allow-ssh-from-hub sửa n9 mà không hỏng gì', () =&gt; {
    const rule = { name: 'allow-ssh-from-hub', priority: 110, direction: 'Inbound', access: 'Allow', source: '10.10.1.0/24', ports: '22' };
    const r = m.whatIfChange(plan, { removeRule: ['nsg-app', 'allow-admin-any'], addRule: ['nsg-app', rule] }); return same(r.broken, []) &amp;&amp; same(r.fixed, ['n9']);
  }],
  ['what-if: thêm deny-vnet-in vào nsg-web sửa n6', () =&gt; {
    const rule = { name: 'deny-vnet-in', priority: 4000, direction: 'Inbound', access: 'Deny', source: 'VirtualNetwork', ports: '*' };
    const r = m.whatIfChange(plan, { addRule: ['nsg-web', rule] }); return same(r.broken, []) &amp;&amp; same(r.fixed, ['n6']);
  }],
  ['what-if: liên kết vùng blob với labflow sửa n11', () =&gt; { const r = m.whatIfChange(plan, { linkZone: ['privatelink.blob.core.windows.net', 'labflow'] }); return same(r.fixed, ['n11']) &amp;&amp; same(r.broken, []); }],
];
let pass = 0;
for (const [name, fn] of tests) {
  let ok = false;
  try { ok = fn() === true; } catch (e) { ok = false; }
  if (ok) pass += 1;
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
}
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;</code></pre>
<p><strong><code>report-network.mjs</code></strong> — prints the findings, the needs and four what-if changes:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node report-network.mjs [network file] [plan file]
const file = process.argv[2] ?? './network.mjs';
const planFile = process.argv[3] ?? './network-plan.json';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL(planFile, import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo network-security-groups-overview (số priority nhỏ đi trước, sáu quy tắc mặc định) và private-endpoint-dns (vùng riêng chỉ có tác dụng với VNet đã liên kết)');
console.log('Bỏ qua: NSG gắn ở NIC, ASG, service tag ngoài ba thẻ *, VirtualNetwork, Internet; bảng định tuyến, Azure Firewall, cờ peering, public IP của máy đích');

console.log('&#92;n== Phát hiện trong kế hoạch');
const problems = m.planProblems(plan);
for (const p of problems) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(problems.length + ' phát hiện');

console.log('&#92;n== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?');
let bad = 0;
for (const r of m.needsReport(plan)) {
  if (!r.ok) bad += 1;
  const route = (r.from + ' -&gt; ' + r.to + ':' + r.port).padEnd(30);
  console.log((r.ok ? 'OK       ' : 'VI PHẠM  ') + r.id.padEnd(4) + route + ('cần ' + r.expect).padEnd(14) + 'thực ' + r.actual);
}
console.log(bad + ' nhu cầu vi phạm');

console.log('&#92;n== Nếu thử một thay đổi (chỉ trong bộ nhớ)');
const sshHub = { name: 'allow-ssh-from-hub', priority: 110, direction: 'Inbound', access: 'Allow', source: '10.10.1.0/24', ports: '22' };
const denyVnet = { name: 'deny-vnet-in', priority: 4000, direction: 'Inbound', access: 'Deny', source: 'VirtualNetwork', ports: '*' };
const tries = [
  ['gỡ allow-admin-any', { removeRule: ['nsg-app', 'allow-admin-any'] }],
  ['gỡ allow-admin-any + thêm allow-ssh-from-hub', { removeRule: ['nsg-app', 'allow-admin-any'], addRule: ['nsg-app', sshHub] }],
  ['thêm deny-vnet-in vào nsg-web', { addRule: ['nsg-web', denyVnet] }],
  ['liên kết vùng blob với labflow', { linkZone: ['privatelink.blob.core.windows.net', 'labflow'] }],
];
for (const [label, change] of tries) {
  const r = m.whatIfChange(plan, change);
  console.log(label + ' -&gt; hỏng: [' + r.broken.join(',') + ']  được sửa: [' + r.fixed.join(',') + ']  phát hiện ' + r.problemsBefore + ' -&gt; ' + r.problemsAfter);
}</code></pre>
<p><strong><code>audit-real-nsg.mjs</code></strong> — used in Part B, reads the JSON exported by <code>az network nsg list</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-real-nsg.mjs &lt;nsg-list.json từ az network nsg list&gt; [network file]
const [input, file = './network.mjs'] = process.argv.slice(2);
if (!input) throw new Error('usage: node audit-real-nsg.mjs &lt;nsg-list.json&gt; [network file]');
const { planProblems } = await import(pathToFileURL(resolve(file)));
const nsgs = JSON.parse(readFileSync(input, 'utf8'));

// đổi định dạng đầu ra của az (sourceAddressPrefix(es), destinationPortRange(s)) sang định dạng quy tắc của network.mjs
const toRule = (r) =&gt; ({
  name: r.name, priority: r.priority, direction: r.direction, access: r.access,
  sources: r.sourceAddressPrefixes?.length ? r.sourceAddressPrefixes : [r.sourceAddressPrefix],
  ports: (r.destinationPortRanges?.length ? r.destinationPortRanges : [r.destinationPortRange]).join(','),
});
const plan = { vnets: {}, nsgs: Object.fromEntries(nsgs.map((n) =&gt; [n.name, { rules: n.securityRules.map(toRule) }])) };
console.log('MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp luật MGMT_PORT_FROM_INTERNET của network.mjs');
console.log('NSG đọc được: ' + nsgs.length + ', quy tắc: ' + nsgs.reduce((a, n) =&gt; a + n.securityRules.length, 0));
const found = planProblems(plan);
for (const p of found) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(found.length + ' phát hiện');
process.exitCode = found.length ? 1 : 0;</code></pre>
<p><strong><code>nsg-real.sample.json</code></strong> — a hand-written sample to try <code>audit-real-nsg.mjs</code> without an account:</p>
<pre><code class="language-json">[
  {
    "name": "nsg-app",
    "securityRules": [
      { "name": "allow-api-from-web", "priority": 100, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefix": "10.20.1.0/24", "destinationAddressPrefix": "*", "destinationPortRange": "3000" },
      { "name": "allow-ssh-any", "priority": 200, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefix": "*", "destinationAddressPrefix": "*", "destinationPortRange": "22" },
      { "name": "allow-rdp-net", "priority": 210, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefixes": ["Internet"], "destinationAddressPrefix": "*", "destinationPortRanges": ["3389", "5985"] },
      { "name": "deny-vnet-in", "priority": 4000, "direction": "Inbound", "access": "Deny", "protocol": "*", "sourceAddressPrefix": "VirtualNetwork", "destinationAddressPrefix": "*", "destinationPortRange": "*" }
    ]
  },
  {
    "name": "nsg-data",
    "securityRules": [
      { "name": "allow-pg-from-app", "priority": 100, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefix": "10.20.2.0/24", "destinationAddressPrefix": "*", "destinationPortRange": "5432" }
    ]
  }
]</code></pre>
<p>Run the checker on the starter (real run; <code>exit 1</code> is expected because functions are still wrong):</p>
<pre><code class="language-bash">node check-network.mjs ./network.mjs</code></pre>
<div class="out">FAIL overlaps: 10.20.0.0/16 chứa 10.20.128.0/17 (địa chỉ gốc khác nhau)
PASS overlaps: hai /24 liền kề không chồng
FAIL overlaps: /25 nằm trong /24
PASS overlaps: hai /16 khác nhau không chồng
PASS overlaps: hai /32 giống hệt nhau chồng
PASS nsg: Internet vào web:443 được cho bởi allow-https-in
FAIL nsg: máy cùng VNet vào web:8080 được cho bởi quy tắc MẶC ĐỊNH AllowVNetInBound
FAIL nsg: Internet vào web:22 bị DenyAllInBound
PASS nsg: Deny ở priority 150 thắng Allow ở priority 200 (số nhỏ đi trước)
PASS nsg: chiều RA của nsg-data chặn Internet:443
FAIL nsg: chiều RA của nsg-web ra Internet được cho bởi AllowInternetOutBound
PASS reach: Internet -&gt; web:443 qua
PASS reach: web -&gt; db:5432 bị chặn ở nsg-data (chiều vào)
FAIL reach: db -&gt; Internet:443 bị chặn ở nsg-data (chiều RA)
PASS reach: máy ở hub vào app:22 qua peering (theo kế hoạch hiện tại)
PASS reach: hai VNet cùng peering với labflow nhưng không peering với nhau thì không thông
PASS dns: vm-app (labflow) hỏi labflow-pg ra địa chỉ riêng 10.20.4.4
FAIL dns: vùng blob KHÔNG liên kết labflow ⇒ labflow vẫn ra địa chỉ công khai
PASS dns: vùng blob liên kết hub ⇒ hub ra địa chỉ riêng
FAIL dns: từ ngoài mạng (vnet null) luôn ra địa chỉ công khai
PASS dns: vùng đã liên kết mà thiếu bản ghi ⇒ NXDOMAIN (ip null)
PASS connect: app -&gt; labflow-pg đi đường riêng
FAIL connect: Internet -&gt; labflow-pg bị từ chối vì đường công khai đã đóng
FAIL connect: app -&gt; labflowanh đang đi đường CÔNG KHAI (vì DNS chưa liên kết, và dịch vụ còn mở)
FAIL problems: SUBNET_OVERLAP chỉ snet-pe + snet-tmp
PASS problems: SUBNET_OUTSIDE_VNET chỉ snet-batch
FAIL problems: ADDRESS_OVERLAP bắt peering sandbox và khách Nagoya, không bắt Osaka/hub
FAIL problems: MGMT_PORT_FROM_INTERNET bắt allow-admin-any (nguồn *, cổng 20-30 chứa 22)
PASS problems: SUBNET_WITHOUT_NSG chỉ snet-tmp (Bastion, Gateway, snet-pe được miễn)
PASS problems: PAAS_PUBLIC_OPEN chỉ labflowanh
FAIL problems: DNS_ZONE_NOT_LINKED chỉ labflowanh/labflow
FAIL problems: đúng 8 phát hiện, không báo nhầm
PASS problems: nguồn Internet + cổng 22 bị bắt, nguồn 10.10.1.0/24 + cổng 22 thì không
FAIL needs: đúng ba nhu cầu vi phạm là n6, n9, n11
PASS what-if: chỉ gỡ allow-admin-any làm hỏng n8 và sửa n9
PASS what-if: gỡ allow-admin-any và thêm allow-ssh-from-hub sửa n9 mà không hỏng gì
FAIL what-if: thêm deny-vnet-in vào nsg-web sửa n6
FAIL what-if: liên kết vùng blob với labflow sửa n11
20/38 passed
exit 1</div>
<p>Twenty of thirty-eight are green. Look at the red lines: they group into exactly six wrong places, one per function. The six questions below show how the starter and the solution answer differently (real run). Question 2 repeats what lesson 3.1 said: machines in the same VNet are let through by a default rule you did not write; the starter forgets it and reports "no rule matched":</p>
<pre><code class="language-bash">node 06-bugs.mjs</code></pre>
<div class="out">1. 10.20.0.0/16 và 10.20.128.0/17 có chồng nhau không?
   khởi đầu: false   lời giải: true
2. máy ở subnet app vào web:8080 — quy tắc nào quyết định?
   khởi đầu: không khớp quy tắc nào   lời giải: AllowVNetInBound (65000)
3. vm-db ra Internet:443 có qua được không?
   khởi đầu: true   lời giải: false
4. vm-app hỏi labflowanh ra địa chỉ nào?
   khởi đầu: 10.20.4.5   lời giải: 203.0.113.80
5. máy ngoài Internet nối labflow-pg:5432 có được không?
   khởi đầu: true   lời giải: false
6. planProblems tìm thấy bao nhiêu phát hiện?
   khởi đầu: 3   lời giải: 8</div>
<p>And here is the starter's report on the drawing (simulation — the first line says which rules it keeps and what it skips). Read three things closely: it finds <em>3</em> of the 8 findings; it reports n6 as "OK" (wrong, because a default rule lets it through); and it reports n12 as <code>private</code> when that is a machine on the Internet trying to reach the database. A wrong checker is more dangerous than no checker, because it gives you a feeling of safety:</p>
<pre><code class="language-bash">node report-network.mjs ./network.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo network-security-groups-overview (số priority nhỏ đi trước, sáu quy tắc mặc định) và private-endpoint-dns (vùng riêng chỉ có tác dụng với VNet đã liên kết)
Bỏ qua: NSG gắn ở NIC, ASG, service tag ngoài ba thẻ *, VirtualNetwork, Internet; bảng định tuyến, Azure Firewall, cờ peering, public IP của máy đích

== Phát hiện trong kế hoạch
[SUBNET_WITHOUT_NSG] labflow/snet-tmp: subnet thường không gắn NSG
[SUBNET_OUTSIDE_VNET] labflow/snet-batch: 10.21.0.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
[PAAS_PUBLIC_OPEN] labflowanh: có private endpoint nhưng đường công khai vẫn mở
3 phát hiện

== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?
OK       n1  internet -&gt; vm-web:443        cần allow     thực allow
OK       n2  internet -&gt; vm-app:3000       cần deny      thực deny
OK       n3  vm-web -&gt; vm-app:3000         cần allow     thực allow
OK       n4  vm-web -&gt; vm-db:5432          cần deny      thực deny
OK       n5  vm-app -&gt; vm-db:5432          cần allow     thực allow
OK       n6  vm-app -&gt; vm-web:8080         cần deny      thực deny
VI PHẠM  n7  vm-db -&gt; internet:443         cần deny      thực allow
OK       n8  hub-jump -&gt; vm-app:22         cần allow     thực allow
VI PHẠM  n9  internet -&gt; vm-app:22         cần deny      thực allow
OK       n10 vm-app -&gt; labflow-pg:5432     cần private   thực private
OK       n11 vm-app -&gt; labflowanh:443      cần private   thực private
VI PHẠM  n12 internet -&gt; labflow-pg:5432   cần deny      thực private
3 nhu cầu vi phạm

== Nếu thử một thay đổi (chỉ trong bộ nhớ)
gỡ allow-admin-any -&gt; hỏng: [n8]  được sửa: [n9]  phát hiện 3 -&gt; 3
gỡ allow-admin-any + thêm allow-ssh-from-hub -&gt; hỏng: []  được sửa: [n9]  phát hiện 3 -&gt; 3
thêm deny-vnet-in vào nsg-web -&gt; hỏng: []  được sửa: []  phát hiện 3 -&gt; 3
liên kết vùng blob với labflow -&gt; hỏng: []  được sửa: []  phát hiện 3 -&gt; 3</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I wrote no rule that allows it, so it is blocked."</strong> That is the habit from AWS security groups, and the reason the starter calls n6 safe. In an NSG, <code>AllowVNetInBound</code> (65000) lets every machine in the VNet call every other on every port until you override it with a rule of a smaller priority number (for example <code>deny-vnet-in</code> at 4000). How to avoid it: on every subnet holding something sensitive, write an explicit Deny for <code>VirtualNetwork</code>, and only then open each needed source with a smaller priority number.</p></div>

<h3>Hints — one layer at a time, try first</h3>
<p>Run the checker, fix one function, run again. Open hint 1 only when truly stuck, then 2, then 3.</p>
<h4>Hint 1 — direction of thought</h4>
<p>For <code>overlaps</code>: two integer intervals <code>[start, end]</code> overlap when each starts no later than the other ends; the <code>cidr</code> function already turns a CIDR string into such an interval. For <code>nsgDecision</code>: the full rule table is yours <em>plus</em> Azure's six defaults; sort by priority, the first match wins. For <code>canReach</code>: ask "is the packet leaving the source blocked?" before "is the packet entering the destination blocked?". For <code>resolveName</code>: the first question is "is this VNet linked to the zone?". For <code>connect</code>: two branches, one for the private address and one for the public address; the public branch has one more condition on the service side.</p>
<h4>Hint 2 — structure</h4>
<p><code>planProblems</code>: one loop over each VNet (subnet outside VNet, subnet without NSG, every pair of subnets overlapping), one loop over <code>peerings</code> and <code>onPrem</code> (<code>ADDRESS_OVERLAP</code>), one loop over every rule of every NSG (<code>MGMT_PORT_FROM_INTERNET</code>: a broad source <em>and</em> a port range containing 22 or 3389 — the <code>portCovers</code> helper already understands <code>*</code>, <code>20-30</code> and <code>3389,5985</code>), one loop over <code>services</code> (<code>PAAS_PUBLIC_OPEN</code>, <code>DNS_ZONE_NOT_LINKED</code>). A rule's source may be <code>source</code> (a string) or <code>sources</code> (an array): the <code>sourcesOf</code> helper does that for you.</p>
<h4>Hint 3 — close to the solution</h4>
<p><code>overlaps</code> is two lines. <code>nsgDecision</code> needs exactly one line fixed: the rule array must include <code>...DEFAULTS[direction]</code>. <code>canReach</code> lacks a block identical to the inbound check; change <code>'Inbound'</code> to <code>'Outbound'</code> and the destination subnet to the source subnet. <code>resolveName</code>: the condition of the private branch gains <code>vnetName &amp;&amp; z.linkedVnets.includes(vnetName)</code>. <code>connect</code>: in the public branch, if <code>publicNetworkAccess</code> is <code>Disabled</code>, return <code>ok: false</code> immediately. <code>planProblems</code>: the broad-source array is <code>['*', 'Internet', '0.0.0.0/0']</code>; check ports with <code>portCovers</code>; check the DNS link with <code>linkedVnets.includes</code> for <em>each</em> VNet in <code>clients</code>. The full solution is at the end of the lesson.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a private endpoint exists, so "it's private now".</strong> This drawing has <code>labflowanh</code>: the private endpoint is all there, but <code>publicNetworkAccess</code> is still <code>Enabled</code> and the DNS zone is only linked to <code>hub</code>. Result: from <code>vm-app</code> the name still resolves to the public address and everything keeps working — just over the Internet. There is no error to see; only <code>needsReport</code> says n11 is <code>public</code> rather than <code>private</code>. That is the kind of silent deviation a checker exists to catch.</p></div>

<h3>The report on the solution: three violated needs, eight findings</h3>
<p>When the six functions are right, the checker reports 38/38 (real run with the solution file <code>network.solution.mjs</code>, see the end of the lesson). Here is the report on the original drawing (simulation). Read three groups: "8 phát hiện" (= 8 findings: seven codes, <code>ADDRESS_OVERLAP</code> twice), three <em>violated</em> needs, and four lines of "try one change":</p>
<pre><code class="language-bash">node report-network.mjs ./network.solution.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo network-security-groups-overview (số priority nhỏ đi trước, sáu quy tắc mặc định) và private-endpoint-dns (vùng riêng chỉ có tác dụng với VNet đã liên kết)
Bỏ qua: NSG gắn ở NIC, ASG, service tag ngoài ba thẻ *, VirtualNetwork, Internet; bảng định tuyến, Azure Firewall, cờ peering, public IP của máy đích

== Phát hiện trong kế hoạch
[SUBNET_WITHOUT_NSG] labflow/snet-tmp: subnet thường không gắn NSG
[SUBNET_OUTSIDE_VNET] labflow/snet-batch: 10.21.0.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
[SUBNET_OVERLAP] labflow/snet-pe+snet-tmp: 10.20.4.0/24 và 10.20.4.128/25 chồng nhau
[ADDRESS_OVERLAP] labflow&lt;-&gt;sandbox: hai VNet peering có không gian địa chỉ chồng nhau
[ADDRESS_OVERLAP] onPrem Khach-Nagoya: dải 10.20.200.0/24 của khách chồng với một VNet
[MGMT_PORT_FROM_INTERNET] nsg-app/allow-admin-any: cho cổng quản trị (22/3389) từ nguồn "*" — mở ra Internet
[PAAS_PUBLIC_OPEN] labflowanh: có private endpoint nhưng đường công khai vẫn mở
[DNS_ZONE_NOT_LINKED] labflowanh/labflow: vùng privatelink.blob.core.windows.net chưa liên kết với VNet labflow: tên vẫn ra địa chỉ công khai
8 phát hiện

== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?
OK       n1  internet -&gt; vm-web:443        cần allow     thực allow
OK       n2  internet -&gt; vm-app:3000       cần deny      thực deny
OK       n3  vm-web -&gt; vm-app:3000         cần allow     thực allow
OK       n4  vm-web -&gt; vm-db:5432          cần deny      thực deny
OK       n5  vm-app -&gt; vm-db:5432          cần allow     thực allow
VI PHẠM  n6  vm-app -&gt; vm-web:8080         cần deny      thực allow
OK       n7  vm-db -&gt; internet:443         cần deny      thực deny
OK       n8  hub-jump -&gt; vm-app:22         cần allow     thực allow
VI PHẠM  n9  internet -&gt; vm-app:22         cần deny      thực allow
OK       n10 vm-app -&gt; labflow-pg:5432     cần private   thực private
VI PHẠM  n11 vm-app -&gt; labflowanh:443      cần private   thực public
OK       n12 internet -&gt; labflow-pg:5432   cần deny      thực deny
3 nhu cầu vi phạm

== Nếu thử một thay đổi (chỉ trong bộ nhớ)
gỡ allow-admin-any -&gt; hỏng: [n8]  được sửa: [n9]  phát hiện 8 -&gt; 7
gỡ allow-admin-any + thêm allow-ssh-from-hub -&gt; hỏng: []  được sửa: [n9]  phát hiện 8 -&gt; 7
thêm deny-vnet-in vào nsg-web -&gt; hỏng: []  được sửa: [n6]  phát hiện 8 -&gt; 8
liên kết vùng blob với labflow -&gt; hỏng: []  được sửa: [n11]  phát hiện 8 -&gt; 7</div>
<p>The first two what-if lines deserve thought. Only <em>removing</em> <code>allow-admin-any</code> fixes n9 (the Internet reaching port 22), but it breaks n8 (the hub jump machine reaching port 22), because the broad rule is the only thing letting it through. Removing it <em>and adding</em> <code>allow-ssh-from-hub</code> (source <code>10.10.1.0/24</code>, port 22) fixes n9 and breaks nothing. That is how real work goes: try in memory first, then change for real.</p>

<h3>Part B — check on your own account</h3>
<p>Before creating anything, open the budget you set in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> and look at who receives the alerts. This part creates: one resource group, one VNet with two subnets, two NSGs and a few rules. No virtual machines and no private endpoints, so nothing runs that is billed by the hour; prices and free-account limits change over time, so check the <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">free services</a> page rather than trusting any number you remember.</p>
<p>First, ask Azure CLI itself about a few parameters you will use (a real run on the authoring machine, <code>--help</code> only, no sign-in). Remember two things. First, valid priorities are 100 to 4096 and the smaller number wins. Second, <code>--destination-port-ranges</code> has the default <code>['80']</code>: forget the parameter and your rule targets port 80, not "all ports", and not the port you were thinking of:</p>
<div class="out">azure-cli 2.93.0

$ az network nsg rule create --help
    --priority          [Required] : Priority of the rule. The value can be between 100 and 4096.
                                     The priority number must be unique for each rule in the
                                     collection. The lower the priority number, the higher the
                                     priority of the rule.
    --source-address-prefixes      : Space-separated list of CIDR prefixes or IP ranges.
                                     Alternatively, specify ONE of 'VirtualNetwork',
                                     'AzureLoadBalancer', 'Internet' or '*' to match all IPs.
                                     Besides, it also supports all available Service Tags like
                                     'ApiManagement', 'SqlManagement', 'AzureMonitor', etc.  Support
    --destination-port-ranges      : Space-separated list of ports or port ranges between 0-65535.
                                     Use '*' to match all ports.  Support shorthand-syntax, json-
                                     file and yaml-file. Try "??" to show more.  Default: ['80'].

$ az network vnet subnet update --help
    --network-security-group --nsg                                 : Name or ID of a network
                                                                     security group (NSG). Use null
                                                                     to detach it.

$ az network nsg list --help
    --resource-group -g : Name of resource group. You can configure the default group using &#96;az
                          configure --defaults group=&lt;name&gt;&#96;.

$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.
</div>
<p>Save it as <code>lab-3.sh</code> (<code>chmod +x lab-3.sh</code>; on Windows run it in Git Bash or WSL). You need to have run <code>az login</code> into your personal subscription. The script creates the correct rules, then <em>deliberately</em> creates a port-22-from-anywhere rule for the checker to catch, then fixes it and re-checks:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3 — Phần B: dựng VNet + NSG thật, xuất NSG ra JSON, để audit-real-nsg.mjs đọc. Chạy: ./lab-3.sh &lt;hậu-tố-ngắn&gt;
# Không tạo máy ảo, không tạo private endpoint ⇒ không có tài nguyên chạy tính tiền theo giờ (vẫn kiểm trang giá chính thức).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-3.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-net-lab3-$suffix"
vnet="vnet-labflow-$suffix"
loc=southeastasia
tags=(owner=cuong env=lab cost=labflow-lab)

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"
az network vnet create --resource-group "$rg" --name "$vnet" --location "$loc" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-app --subnet-prefixes 10.20.2.0/24 --tags "&#36;{tags[@]}"
az network vnet subnet create --resource-group "$rg" --vnet-name "$vnet" --name snet-data --address-prefixes 10.20.3.0/24

for n in app data; do
  az network nsg create --resource-group "$rg" --name "nsg-$n" --location "$loc" --tags "&#36;{tags[@]}"
  az network vnet subnet update --resource-group "$rg" --vnet-name "$vnet" --name "snet-$n" --network-security-group "nsg-$n"
done

# Quy tắc đúng: app nhận 3000 từ subnet web; data nhận 5432 từ subnet app; chặn phần còn lại của VNet
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-api-from-web &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.1.0/24 --destination-port-ranges 3000
az network nsg rule create --resource-group "$rg" --nsg-name nsg-data --name allow-pg-from-app &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.2.0/24 --destination-port-ranges 5432
for n in app data; do
  az network nsg rule create --resource-group "$rg" --nsg-name "nsg-$n" --name deny-vnet-in &#92;
    --priority 4000 --direction Inbound --access Deny --protocol '*' &#92;
    --source-address-prefixes VirtualNetwork --destination-port-ranges '*'
done

# Cố ý tạo MỘT quy tắc sai để chứng kiến bộ kiểm bắt nó (cổng 22 từ mọi nơi)
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-ssh-any &#92;
  --priority 200 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes '*' --destination-port-ranges 22

az network nsg list --resource-group "$rg" --output json &gt; nsg-real.json
# Chạy sau khi network.mjs CỦA BẠN đã đủ sáu hàm. Chưa xong Phần A? Đổi ./network.mjs thành ./network.solution.mjs (bản khởi đầu cho 0 phát hiện).
node audit-real-nsg.mjs nsg-real.json ./network.mjs || echo "(audit thoát mã khác 0 vì có phát hiện — đúng như mong đợi ở bước này)"

# Sửa: bỏ quy tắc rộng, thêm quy tắc hẹp từ subnet quản trị rồi kiểm lại
az network nsg rule delete --resource-group "$rg" --nsg-name nsg-app --name allow-ssh-any
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-ssh-from-hub &#92;
  --priority 110 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.10.1.0/24 --destination-port-ranges 22
az network nsg list --resource-group "$rg" --output json &gt; nsg-real.json
node audit-real-nsg.mjs nsg-real.json ./network.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> run <code>./lab-3.sh cuong01</code> (use your own suffix: a few lowercase letters or digits). Each <code>az … create</code> prints a JSON block describing what it just created. The first export (<code>nsg-real.json</code>) contains the rule <code>allow-ssh-any</code>, and <code>audit-real-nsg.mjs</code> (run with <em>your own</em> <code>./network.mjs</code>, so do this only after Part A has all six functions; if not, change <code>./network.mjs</code> to <code>./network.solution.mjs</code> in the script, because the starter gives "0 findings" as shown in the section below) prints one <code>MGMT_PORT_FROM_INTERNET</code> finding at <code>nsg-app/allow-ssh-any</code> and exits with a non-zero code (the script has <code>|| echo …</code> so it does not stop). After deleting that rule and adding <code>allow-ssh-from-hub</code>, the second export gives "0 phát hiện" (0 findings). In the portal, open <code>nsg-app</code> → Inbound security rules to compare by eye: next to your rules you see the three default rules (65000, 65001, 65500). <strong>Done when:</strong> you see exactly one finding on the first export and none on the second; and <code>nsg-real.json</code> is not committed to the repo.</p></div>
<p>The script exports the NSGs with <code>az network nsg list … --output json</code>, and then <code>audit-real-nsg.mjs</code> converts the shape that <code>az</code> prints (<code>sourceAddressPrefix</code> or <code>sourceAddressPrefixes</code>, <code>destinationPortRange</code> or <code>destinationPortRanges</code>) into the rule shape of <code>network.mjs</code> and runs your <code>MGMT_PORT_FROM_INTERNET</code> rule on it. Since the authoring machine has no account, this run uses <code>nsg-real.sample.json</code>: a <em>hand-written</em> sample in the shape of <code>az network nsg list</code> output, not the real output of any account. It has a port-22-from-<code>*</code> rule and a port-3389-from-<code>Internet</code> rule written in array style (<code>["3389", "5985"]</code>):</p>
<pre><code class="language-bash">node audit-real-nsg.mjs nsg-real.sample.json ./network.solution.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp luật MGMT_PORT_FROM_INTERNET của network.mjs
NSG đọc được: 2, quy tắc: 5
[MGMT_PORT_FROM_INTERNET] nsg-app/allow-ssh-any: cho cổng quản trị (22/3389) từ nguồn "*" — mở ra Internet
[MGMT_PORT_FROM_INTERNET] nsg-app/allow-rdp-net: cho cổng quản trị (22/3389) từ nguồn "Internet" — mở ra Internet
2 phát hiện
exit 1</div>
<p>The same sample file, but run with the starter (real run). It only recognises a source that is the word <code>Internet</code> and a port exactly equal to "22" or "3389": both rules slip through the net. "0 phát hiện" (0 findings) sounds like good news and is bad news:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp luật MGMT_PORT_FROM_INTERNET của network.mjs
NSG đọc được: 2, quy tắc: 5
0 phát hiện
exit 0</div>
<p>Also check the script syntax. <code>shellcheck</code> finds nothing about Azure, only Bash mistakes; but a sloppy cleanup script is more dangerous than a sloppy build script (real run):</p>
<div class="out">shellcheck 0.11.0 lab-3.sh lab-3-down.sh
exit 0</div>

<h3>🛠 Project Milestone 3 — submit the network drawing of your own topic</h3>
<p>What you submit is the LabFlow repo (or the topic you registered) with a <code>moc3.yml</code> next to the cards <code>moc0.yml</code>, <code>moc1.yml</code>, <code>moc2.yml</code>. The card answers: which range the VNet uses; which subnets exist, which NSG each carries and what each is for; what the entry point is and why you chose it (lesson 3.3: choose the smallest thing that is enough); how you administer machines without opening port 22 to the Internet; which data services use a private endpoint and whether their public door is closed; whether the customer's network (if any) overlaps; and which command cleans up. The checker reuses <code>overlaps</code> and <code>planProblems</code> from Part A, so Milestone 3 only passes when Part A is right.</p>
<table>
<thead><tr><th>Topic</th><th>What to think about when drawing the network (besides the common lines)</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>the intake for IoT sensor data (TCP, not HTTP) differs from the web; the database and the image store use the private road</td></tr>
<tr><td>Library</td><td>the book-cover store is only read by the web; the database has no reason to be open to the Internet</td></tr>
<tr><td>Small shop</td><td>the payment gateway is called outbound: the OUTBOUND direction of the app subnet must be opened on purpose; whether the entry point has a WAF, and why</td></tr>
<tr><td>Assignment submission and grading</td><td>the grader runs students' untrusted code: give it its own subnet and block its outbound traffic so that code cannot reach the database or the Internet</td></tr>
<tr><td>Your team's SWP391 project / a topic of your own</td><td>list it yourself; ask your team before writing anything into the repo</td></tr>
</tbody>
</table>
<p>This is the unfinished card, fill in the blanks (save as <code>moc3.yml</code>):</p>
<pre><code class="language-yaml">topic: LabFlow
vnet: { name: "", space: [] }
subnets: []
entry: { type: "", why: "" }
admin: { sshFromInternet: true, via: none }
paas: []
customerNetworks: []
cleanup: ""</code></pre>
<p>A filled-in version to see the shape. Save it as <code>moc3.example.yml</code>. The names in it are made up — do not copy them straight into your own card. Note that strings containing commas are put in double quotes, because inside YAML's <code>{ … }</code> form a comma separates fields:</p>
<pre><code class="language-yaml">topic: LabFlow
vnet: { name: vnet-labflow, space: [10.20.0.0/16] }
subnets:
  - { name: snet-agw, cidr: 10.20.5.0/24, nsg: nsg-agw, purpose: dedicated subnet of the Application Gateway }
  - { name: snet-web, cidr: 10.20.1.0/24, nsg: nsg-web, purpose: web servers behind the Application Gateway }
  - { name: snet-app, cidr: 10.20.2.0/24, nsg: nsg-app, purpose: API and background workers }
  - { name: snet-data, cidr: 10.20.3.0/24, nsg: nsg-data, purpose: database clients and jobs }
  - { name: snet-pe, cidr: 10.20.4.0/24, nsg: none, special: private-endpoints, purpose: private endpoints of PostgreSQL and Storage }
  - { name: AzureBastionSubnet, cidr: 10.20.254.0/26, nsg: none, special: bastion, purpose: reserved name for Bastion, nothing else lives here }
entry: { type: application-gateway, why: "HTTP only, one region, and we want a WAF in front of the API" }
admin: { sshFromInternet: false, via: bastion }
paas:
  - { name: labflow-pg, kind: postgres, privateEndpoint: true, publicAccess: disabled, zone: privatelink.postgres.database.azure.com, linkedVnets: [vnet-labflow] }
  - { name: labflowanh, kind: storage, privateEndpoint: true, publicAccess: disabled, zone: privatelink.blob.core.windows.net, linkedVnets: [vnet-labflow] }
customerNetworks:
  - { name: Khach-Osaka, prefixes: [192.168.50.0/24] }
cleanup: az group delete --name rg-labflow-net-lab3 --yes --no-wait</code></pre>
<p>The checker <code>check-moc3.mjs</code> (a convention of this course, not an Azure tool). It reads the card with <code>js-yaml</code>, checks the structure, then builds a "synthetic plan" from the card and hands it to your <code>planProblems</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc3.mjs [card] [network file]
const [cardFile = 'moc3.yml', file = './network.mjs'] = process.argv.slice(2);
const { planProblems } = await import(pathToFileURL(resolve(file)));
const text = readFileSync(cardFile, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };
const isCidr = (s) =&gt; /^(&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;/&#92;d{1,2}$/.test(String(s));
const ENTRIES = ['none', 'app-service-default', 'load-balancer', 'application-gateway', 'front-door'];

// 1. VNet và subnet
const vnet = card.vnet ?? {};
need(vnet.name &amp;&amp; Array.isArray(vnet.space) &amp;&amp; vnet.space.length &gt;= 1 &amp;&amp; vnet.space.every(isCidr), 'vnet: cần name và space (danh sách CIDR, ví dụ 10.20.0.0/16)');
const subnets = card.subnets ?? [];
need(subnets.length &gt;= 3, 'subnets: cần ít nhất 3 subnet (có ' + subnets.length + ')');
for (const s of subnets) {
  need(isCidr(s.cidr) &amp;&amp; Number(String(s.cidr).split('/')[1]) &lt;= 29, 'subnet ' + s.name + ': cidr hợp lệ và không nhỏ hơn /29');
  need(s.nsg === 'none' ? Boolean(s.special) : Boolean(s.nsg), 'subnet ' + s.name + ': ghi tên nsg, hoặc nsg: none kèm special (private-endpoints | bastion | gateway)');
  need(String(s.purpose ?? '').trim().length &gt;= 15, 'subnet ' + s.name + ': purpose quá ngắn');
}

// 2. cửa vào và cửa quản trị
need(ENTRIES.includes(card.entry?.type), 'entry.type: chọn một trong ' + ENTRIES.join(', '));
need(String(card.entry?.why ?? '').trim().length &gt;= 20, 'entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)');
need(card.admin?.sshFromInternet === false, 'admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)');
need(['bastion', 'private-network', 'none'].includes(card.admin?.via), 'admin.via: bastion, private-network hoặc none');

// 3. PaaS: đóng đường công khai và DNS riêng
const paas = card.paas ?? [];
for (const p of paas) {
  need(p.privateEndpoint === true, 'paas ' + p.name + ': dịch vụ dữ liệu cần private endpoint (privateEndpoint: true)');
  need(p.publicAccess === 'disabled', 'paas ' + p.name + ': publicAccess phải là disabled (tạo private endpoint không tự đóng đường công khai)');
}

// 4. dùng lại luật Phần A trên kế hoạch tổng hợp từ thẻ
const subnetMap = Object.fromEntries(subnets.map((s) =&gt; [s.name, { cidr: s.cidr, nsg: s.nsg === 'none' ? null : s.nsg, special: s.special }]));
const plan = {
  vnets: { [vnet.name ?? 'vnet']: { space: vnet.space ?? [], subnets: subnetMap } },
  peerings: [], onPrem: card.customerNetworks ?? [], nsgs: {},
  services: Object.fromEntries(paas.map((p) =&gt; [p.name, {
    zone: p.zone, publicNetworkAccess: p.publicAccess === 'disabled' ? 'Disabled' : 'Enabled',
    privateEndpoint: p.privateEndpoint ? { vnet: vnet.name, subnet: 'snet-pe', ip: '10.0.0.4' } : null, clients: [vnet.name],
  }])),
  privateDnsZones: Object.fromEntries(paas.map((p) =&gt; [p.zone, { linkedVnets: p.linkedVnets ?? [], records: {} }])),
};
if (vnet.name &amp;&amp; (vnet.space ?? []).every(isCidr) &amp;&amp; subnets.every((s) =&gt; isCidr(s.cidr)) &amp;&amp; (card.customerNetworks ?? []).every((c) =&gt; c.prefixes.every(isCidr))) {
  for (const p of planProblems(plan)) errors.push('luật Phần A [' + p.code + '] ' + p.subject + ': ' + p.text);
}

// 5. dọn dẹp và riêng tư
need(/az group delete/.test(card.cleanup ?? ''), 'cleanup: ghi lệnh az group delete');
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log('kiểm ' + cardFile);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? 'CHƯA ĐẠT: ' + errors.length + ' lỗi' : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>An empty card must be red (real run):</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.yml ./network.solution.mjs</code></pre>
<div class="out">kiểm moc3.yml
  - vnet: cần name và space (danh sách CIDR, ví dụ 10.20.0.0/16)
  - subnets: cần ít nhất 3 subnet (có 0)
  - entry.type: chọn một trong none, app-service-default, load-balancer, application-gateway, front-door
  - entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)
  - admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 6 lỗi
exit 1</div>
<p>The example card passes once Part A is right (run with the solution file; it also passes with the starter, because the example is correct and the starter only <em>misses</em> errors, it does not invent them):</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.example.yml ./network.solution.mjs</code></pre>
<div class="out">kiểm moc3.example.yml
ĐẠT
exit 0</div>
<p>The difference shows when the card has errors. This is <code>moc3.bad.yml</code>: the app subnet uses <code>10.20.0.0/17</code> (swallowing the web subnet), the data subnet is at <code>10.30.3.0/24</code> outside the VNet and has no NSG, <code>sshFromInternet: true</code>, the reason for the entry point is two letters long, the service has not closed its public door and the DNS is linked to the wrong VNet, the customer's network overlaps, and there is no cleanup command. With the solution, the checker catches all eleven errors:</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.bad.yml ./network.solution.mjs</code></pre>
<div class="out">kiểm moc3.bad.yml
  - subnet snet-data: ghi tên nsg, hoặc nsg: none kèm special (private-endpoints | bastion | gateway)
  - entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)
  - admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)
  - paas labflow-pg: publicAccess phải là disabled (tạo private endpoint không tự đóng đường công khai)
  - luật Phần A [SUBNET_OUTSIDE_VNET] vnet-labflow/snet-data: 10.30.3.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
  - luật Phần A [SUBNET_WITHOUT_NSG] vnet-labflow/snet-data: subnet thường không gắn NSG
  - luật Phần A [SUBNET_OVERLAP] vnet-labflow/snet-web+snet-app: 10.20.1.0/24 và 10.20.0.0/17 chồng nhau
  - luật Phần A [ADDRESS_OVERLAP] onPrem Khach-Nagoya: dải 10.20.200.0/24 của khách chồng với một VNet
  - luật Phần A [PAAS_PUBLIC_OPEN] labflow-pg: có private endpoint nhưng đường công khai vẫn mở
  - luật Phần A [DNS_ZONE_NOT_LINKED] labflow-pg/vnet-labflow: vùng privatelink.postgres.database.azure.com chưa liên kết với VNet vnet-labflow: tên vẫn ra địa chỉ công khai
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 11 lỗi
exit 1</div>
<p>With the starter it is still red, but three "luật Phần A" ("Part A rule") lines are missing (overlapping subnets, customer network overlapping, and the DNS link) — the errors that the wrong functions cannot see. That is why Milestone 3 cannot be "cheated" by filling in YAML alone:</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.bad.yml ./network.mjs</code></pre>
<div class="out">kiểm moc3.bad.yml
  - subnet snet-data: ghi tên nsg, hoặc nsg: none kèm special (private-endpoints | bastion | gateway)
  - entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)
  - admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)
  - paas labflow-pg: publicAccess phải là disabled (tạo private endpoint không tự đóng đường công khai)
  - luật Phần A [SUBNET_OUTSIDE_VNET] vnet-labflow/snet-data: 10.30.3.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
  - luật Phần A [SUBNET_WITHOUT_NSG] vnet-labflow/snet-data: subnet thường không gắn NSG
  - luật Phần A [PAAS_PUBLIC_OPEN] labflow-pg: có private endpoint nhưng đường công khai vẫn mở
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 8 lỗi
exit 1</div>

<h3>Part C — let the pipeline check again</h3>
<p>The earlier labs already set up a pipeline that runs their checkers (if you skipped Part C of those labs, just create a new file with the steps you have). Add two steps for this lab, next to the old ones. This is the complete <code>azure-pipelines.yml</code> (its syntax is re-read by <code>js-yaml</code> below, but the pipeline has not run on Azure DevOps in this lesson; you need your organisation from lesson 0.1):</p>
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
  - script: node check.mjs ./audit.mjs
    displayName: Lab 0 rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card
  - script: node check-foundation.mjs ./foundation.mjs
    displayName: Lab 1 rules
  - script: node check-moc1.mjs moc1.yml
    displayName: Milestone 1 card
  - script: node check-access.mjs ./access.mjs
    displayName: Lab 2 rules
  - script: node check-moc2.mjs moc2.yml
    displayName: Milestone 2 card
  - script: node check-network.mjs ./network.mjs
    displayName: Lab 3 rules
  - script: node check-moc3.mjs moc3.yml ./network.mjs
    displayName: Milestone 3 card</code></pre>
<p>Check the structure with <code>js-yaml</code> (real run; this only proves the YAML is syntactically valid, not that Azure DevOps accepts it):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci  (Install js-yaml from the lock file)
step 3: node check.mjs ./audit.mjs  (Lab 0 rules)
step 4: node check-moc0.mjs moc0.yml  (Milestone 0 card)
step 5: node check-foundation.mjs ./foundation.mjs  (Lab 1 rules)
step 6: node check-moc1.mjs moc1.yml  (Milestone 1 card)
step 7: node check-access.mjs ./access.mjs  (Lab 2 rules)
step 8: node check-moc2.mjs moc2.yml  (Milestone 2 card)
step 9: node check-network.mjs ./network.mjs  (Lab 3 rules)
step 10: node check-moc3.mjs moc3.yml ./network.mjs  (Milestone 3 card)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organisation) — on your machine you should see:</strong> after pushing to the repo and running the pipeline, each <code>displayName</code> step above shows a green line; the two new ones are "Lab 3 rules" and "Milestone 3 card". If you submit an unfixed <code>network.mjs</code>, the "Lab 3 rules" step turns red and its log prints <code>FAIL</code> lines like those above. <strong>Done when:</strong> the pipeline is green on both new steps, or you write in the card why it could not run (for example a new organisation may not yet be allowed to run Microsoft-hosted agents — check the official Azure DevOps page before assuming).</p></div>

<h3>Clean up and close Milestone 3</h3>
<p>Everything in Part B lives in one resource group, so cleaning up is a single command. Save it as <code>lab-3-down.sh</code> (it has passed <code>shellcheck</code> above):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3 — dọn: xoá cả resource group của lab (mọi thứ trong đó đi theo), rồi kiểm đã mất chưa.
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-3-down.sh &lt;hậu-tố đã dùng ở lab-3.sh&gt;}"
rg="rg-labflow-net-lab3-$suffix"
az group delete --name "$rg" --yes --no-wait
echo "Đã gửi lệnh xoá $rg. Vài phút sau chạy: az group exists --name $rg (cần thấy false)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the script prints a reminder line; a few minutes later, <code>az group exists --name rg-labflow-net-lab3-cuong01</code> (use your own suffix) prints <code>false</code>. <strong>Done when:</strong> the check command prints <code>false</code> <em>and</em> in the portal, Cost Management shows no service of the lab. Also remove <code>nsg-real.json</code> from your working folder if you ever ran <code>git add</code> on it by mistake.</p></div>

<h3>Marking scheme (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How it is checked</th></tr></thead>
<tbody>
<tr><td>Requirements 1–2: <code>overlaps</code> (nested, adjacent, single address) and <code>nsgDecision</code> (smallest priority first, six defaults)</td><td>1.5</td><td>the first eleven tests of <code>check-network.mjs</code> are green</td></tr>
<tr><td>Requirement 3: <code>canReach</code> through both directions and correct with peering</td><td>1.5</td><td>the five "reach" tests are green</td></tr>
<tr><td>Requirements 4–5: <code>resolveName</code>, <code>connect</code> (name, road, door)</td><td>2</td><td>the eight "dns" and "connect" tests are green</td></tr>
<tr><td>Requirement 6: <code>planProblems</code> catches all seven codes and raises no false alarm</td><td>2</td><td>the nine "problems" tests are green (including "exactly 8 findings"); the last five "needs" and "what-if" tests are green only when all six functions are right</td></tr>
<tr><td>Part B: real NSGs, one run that catches the wrong rule, one clean run; <code>nsg-real.json</code> not committed</td><td>1</td><td>description in the card + <code>git status</code></td></tr>
<tr><td>Milestone 3: your topic's <code>moc3.yml</code> passes <code>check-moc3.mjs</code>; each <code>why</code> and <code>purpose</code> line states a real reason</td><td>2</td><td>"ĐẠT" (PASS) + the mentor reads three explanation lines</td></tr>
<tr><td>Full cleanup of the resource group, and the pipeline or a stated reason</td><td>0 (minus 1 if not cleaned up)</td><td>the <code>az group exists</code> command prints <code>false</code></td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add a code <code>SENSITIVE_PORT_OPEN_TO_VNET</code>: the data subnet's NSG has no <code>Deny</code> rule for <code>VirtualNetwork</code> at a priority below 65000 — meaning you are relying on <code>AllowVNetInBound</code>. Edit <code>network-plan.json</code> to add one occurrence, write a test, and run both directions again.</li>
<li>Teach the checker about NSGs attached to a NIC: add a <code>nicNsg</code> field to endpoints, and change <code>canReach</code> to follow the order from lesson 3.1 (inbound: subnet NSG then NIC NSG; outbound: NIC NSG then subnet NSG). Keep every old test green.</li>
<li>Add a <code>kind: "service"</code> need for <code>hub-jump</code> reaching <code>labflowanh</code> (port 443) and predict the result <em>before running it</em>: the blob zone is linked to hub so the name resolves to <code>10.20.4.5</code>, and the hub machine must reach it over the peering. With the current <code>network-plan.json</code>, <code>connect</code> returns <code>ok: true, path: "private"</code> (run it to confirm). Explain why the packet is <em>not</em> blocked even though <code>deny-vnet-in</code> exists on <code>nsg-app</code> and <code>nsg-data</code>. (Hint: <code>nsg-hub</code> is empty, so outbound <code>AllowVnetOutBound</code> lets it pass; and <code>snet-pe</code> is a <code>special</code> subnet, so the simulation skips NSGs there.) Then upgrade it: attach an <code>nsg-pe</code> with a <code>deny-vnet-in</code> rule to <code>snet-pe</code> (change <code>nsg: null</code>, drop the exemption in the simulation), rerun, and point at the rule that blocks. In real Azure, remember an NSG filters private endpoint traffic only after you enable network policy on the subnet (see lesson 3.2).</li>
</ul>

<h3>Compared with cuongthai.com — and when you don't need this yet</h3>
<p>On cuongthai.com the "network" is: Cloudflare → nginx → Docker Compose on one VPS, with PostgreSQL and Redis on the same machine as the application. Deciding what is exposed lives in your Compose and nginx configuration, and you review it by eye. There is one "need" you have already turned into a checker: the post-deploy smoke test (born from the incident of 02/07/2026, when a half-built image without the <code>/api/v1/gifs</code> route returned 404) calls the core GET routes and treats a 404 as a failed deploy. This lab's <code>needsReport</code> is the same kind of thing: a list of "must work, must be blocked", re-run after every change. The difference is that the smoke test runs <em>after</em> the change, while the drawing checker runs <em>before</em> anyone creates anything.</p>
<p>When you don't need it yet: one person, one VPS, a few containers — a VNet, NSGs and private endpoints are overkill; what is worth doing is good SSH keys, publishing only the nginx port, and not letting the database listen outward. When it is worth it: two or more environments (dev and prod) that must be kept apart, data services that are PaaS with no internal "Compose port", a customer asking you to prove the database is not on the Internet, or several people editing the network. That is the world of outsourcing projects, so you learn to read and check a network drawing while you are still an intern.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>The network lives in code and goes through a pull request.</strong> Changing an NSG or a peering is a change in a Bicep or Terraform file (chapter 10), with a reviewer and a pipeline that runs the checker and a <code>what-if</code> before applying. A network-plan file in the repo is the kind of audit trail that outsourcing customers often ask for.</li>
<li><strong>An intern is usually given Reader or Contributor on <em>one resource group</em> of the customer's tenant.</strong> In week one the useful job is to <em>read</em> the network: list the NSGs and their rules, compare them with the project's network document, and ask your lead through a work item when you see something odd, rather than editing rules in a real environment yourself.</li>
<li><strong>Planning address ranges is an organisation-wide job.</strong> The ranges of the VNets, the offices and the customer networks are written in one shared table, because peering and VPN both need non-overlapping ranges; changing a range after resources exist costs far more than choosing correctly at the start.</li>
<li><strong>Data services take the private road, and "public path closed" is checked, not trusted.</strong> Azure Policy can be used to audit or block this kind of misconfiguration; in many teams that is a gate owned by the platform team.</li>
<li><strong>Reach machines through Bastion or a private network, never by opening 22/3389 to the Internet</strong>; the admin rule only allows the range of the bastion or the jump machine, like <code>allow-ssh-from-hub</code> above.</li>
<li><strong>Keep a table of "flows that must work, flows that are forbidden".</strong> Like <code>needs</code> here: every time the network changes, the team re-runs it to learn that no flow broke and no extra flow opened unintentionally.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>(Intern) "Two virtual machines in the same VNet, and you have written no NSG rule. Can they call each other? And from the Internet?"</strong><br>Sample answer: Yes, because the six default rules include <code>AllowVNetInBound</code> (priority 65000), which lets every packet from the VNet to the VNet through; from the Internet, <code>DenyAllInBound</code> (65500) blocks it if no rule allows it. Follow-up: "So how do you stop web calling the DB directly?" — write a narrow Allow for the needed source (app subnet, port 5432) at a small priority number, and a Deny for <code>VirtualNetwork</code> at a larger number than that but below 65000 (for example 4000). Common mistake: saying, as with AWS security groups, that "no rule means everything is blocked".</li>
<li><strong>(Fresher) "You created a private endpoint for PostgreSQL but the application still connects to the public address. What do you check?"</strong><br>Sample: three layers. <em>Name</em>: from inside the VNet, does the name resolve to the private endpoint's private address; is the private DNS zone linked to the right VNet and does it have an A record. <em>Road</em>: do the NSGs in both directions allow port 5432 (note: by default NSGs do not filter traffic to a private endpoint; to filter it you must enable network policy on the subnet that holds it — check Microsoft's private-endpoint-network-policies page; this lab's simulation skips the NSG of <code>snet-pe</code>). <em>Door</em>: does the service still allow the public path (<code>publicNetworkAccess</code>). Follow-up: "Why does the application still work when the name resolves to the public address?" — because the public path is still open, so it reaches the database over the Internet and no error is reported. Common mistake: editing the hosts file on one machine to make it work and calling it done.</li>
<li><strong>(1–2 years) "A customer wants to connect their network to your VNet, but their range matches one of your subnets. What do you do?"</strong><br>Sample: routing cannot tell two places with the same range apart, so it cannot be joined as is; one side must change its range (cheapest on the side that has no resources yet, or add an address-translation layer if neither can change — check the documentation of the gateway you use). The key is to check the address table <em>before</em> building the gateway, because gateways are slow to build and cost money. Follow-up: "How do you check this for the whole organisation?" — one shared range table, and an overlap check running in the pipeline whenever anyone changes the network, like <code>ADDRESS_OVERLAP</code>. Common mistake: building the gateway first and discovering the overlap afterwards.</li>
<li><strong>(3+ years) "You review a pull request changing a production NSG. What do you read, and what do you want a machine to check for you?"</strong><br>Sample: I read the <em>effect</em>, not just the diff lines — which rule opens a broad source (<code>*</code>, <code>Internet</code>) to an admin or data port, whether the new rule sits before an important Deny rule (priority), and whether the list of "must work/must be blocked" flows still holds. The machine: a drawing checker, the IaC tool's <code>what-if</code>, and an audit of the real configuration to catch drift between code and reality. Follow-up: "Why audit the real configuration if there is code?" — because someone may have edited by hand in the portal, and because a simulation does not know everything (NICs, routes, firewalls). Common mistake: trusting the drawing over reality, or trusting a home-made checker you have never tried on a known-bad case (like the starter calling n6 safe).</li>
</ol>

<h3>✅ Reference solution (read only after you've done it)</h3>
<p><code>network.solution.mjs</code> — same export names as <code>network.mjs</code>, so <code>check-network.mjs ./network.solution.mjs</code> works. This is only <em>one</em> way; yours may differ and still be correct if it passes all the tests. To avoid copying the whole file again, here is the result of <code>diff network.mjs network.solution.mjs</code> (real run; lines starting with <code>&lt;</code> are the starter, <code>&gt;</code> the solution). To get the file itself, copy <code>network.mjs</code> to <code>network.solution.mjs</code>, then replace or add the lines marked <code>&gt;</code>:</p>
<div class="out">17c17,18
&lt;   return a.split('/')[0] === b.split('/')[0];
---
&gt;   const x = cidr(a), y = cidr(b);
&gt;   return x.start &lt;= y.end &amp;&amp; y.start &lt;= x.end;
60c61
&lt;   const rules = [...custom].sort((a, b) =&gt; a.priority - b.priority);
---
&gt;   const rules = [...custom, ...DEFAULTS[direction]].sort((a, b) =&gt; a.priority - b.priority);
77a79,83
&gt;   const outNsg = nsgOf(plan, a);
&gt;   if (outNsg) {
&gt;     const d = nsgDecision(plan, outNsg, 'Outbound', pkt, a.vnet);
&gt;     if (!d.allow) return { ok: false, why: &#96;chặn chiều ra ở &#36;{outNsg}: &#36;{d.rule}&#96; };
&gt;   }
92c98
&lt;   if (z) {
---
&gt;   if (vnetName &amp;&amp; z &amp;&amp; z.linkedVnets.includes(vnetName)) {
108a115
&gt;   if (s.publicNetworkAccess === 'Disabled') return { ok: false, path: null, ip: r.ip, why: 'dịch vụ đã đóng đường công khai (publicNetworkAccess=Disabled)' };
115c122
&lt; const ANYWHERE = ['Internet'];
---
&gt; const ANYWHERE = ['*', 'Internet', '0.0.0.0/0'];
142c149
&lt;       if (r.direction === 'Inbound' &amp;&amp; r.access === 'Allow' &amp;&amp; sourcesOf(r).some((s) =&gt; ANYWHERE.includes(s)) &amp;&amp; MGMT_PORTS.some((p) =&gt; String(r.ports) === String(p))) {
---
&gt;       if (r.direction === 'Inbound' &amp;&amp; r.access === 'Allow' &amp;&amp; sourcesOf(r).some((s) =&gt; ANYWHERE.includes(s)) &amp;&amp; MGMT_PORTS.some((p) =&gt; portCovers(r.ports, p))) {
152c159
&lt;       if (!z) add('DNS_ZONE_NOT_LINKED', &#96;&#36;{name}/&#36;{vn}&#96;, &#96;vùng &#36;{s.zone} chưa liên kết với VNet &#36;{vn}: tên vẫn ra địa chỉ công khai&#96;);
---
&gt;       if (!z || !z.linkedVnets.includes(vn)) add('DNS_ZONE_NOT_LINKED', &#96;&#36;{name}/&#36;{vn}&#96;, &#96;vùng &#36;{s.zone} chưa liên kết với VNet &#36;{vn}: tên vẫn ra địa chỉ công khai&#96;);</div>
<p>Three things to look at closely. <code>overlaps</code> compares two integer intervals, not strings: the strings <code>10.20.4.0</code> and <code>10.20.4.128</code> differ but the two ranges still overlap. <code>nsgDecision</code> adds the six default rules to the table before sorting: without them the checker cannot know that machines in the same VNet are being let through. <code>canReach</code> checks <em>both</em> directions; if it only checks inbound, a database sitting behind a "no outbound Internet" rule still looks as if it could call out.</p>
<p>Run the checker with the solution (real run):</p>
<pre><code class="language-bash">node check-network.mjs ./network.solution.mjs</code></pre>
<div class="out">PASS overlaps: 10.20.0.0/16 chứa 10.20.128.0/17 (địa chỉ gốc khác nhau)
PASS overlaps: hai /24 liền kề không chồng
PASS overlaps: /25 nằm trong /24
PASS overlaps: hai /16 khác nhau không chồng
PASS overlaps: hai /32 giống hệt nhau chồng
PASS nsg: Internet vào web:443 được cho bởi allow-https-in
PASS nsg: máy cùng VNet vào web:8080 được cho bởi quy tắc MẶC ĐỊNH AllowVNetInBound
PASS nsg: Internet vào web:22 bị DenyAllInBound
PASS nsg: Deny ở priority 150 thắng Allow ở priority 200 (số nhỏ đi trước)
PASS nsg: chiều RA của nsg-data chặn Internet:443
PASS nsg: chiều RA của nsg-web ra Internet được cho bởi AllowInternetOutBound
PASS reach: Internet -&gt; web:443 qua
PASS reach: web -&gt; db:5432 bị chặn ở nsg-data (chiều vào)
PASS reach: db -&gt; Internet:443 bị chặn ở nsg-data (chiều RA)
PASS reach: máy ở hub vào app:22 qua peering (theo kế hoạch hiện tại)
PASS reach: hai VNet cùng peering với labflow nhưng không peering với nhau thì không thông
PASS dns: vm-app (labflow) hỏi labflow-pg ra địa chỉ riêng 10.20.4.4
PASS dns: vùng blob KHÔNG liên kết labflow ⇒ labflow vẫn ra địa chỉ công khai
PASS dns: vùng blob liên kết hub ⇒ hub ra địa chỉ riêng
PASS dns: từ ngoài mạng (vnet null) luôn ra địa chỉ công khai
PASS dns: vùng đã liên kết mà thiếu bản ghi ⇒ NXDOMAIN (ip null)
PASS connect: app -&gt; labflow-pg đi đường riêng
PASS connect: Internet -&gt; labflow-pg bị từ chối vì đường công khai đã đóng
PASS connect: app -&gt; labflowanh đang đi đường CÔNG KHAI (vì DNS chưa liên kết, và dịch vụ còn mở)
PASS problems: SUBNET_OVERLAP chỉ snet-pe + snet-tmp
PASS problems: SUBNET_OUTSIDE_VNET chỉ snet-batch
PASS problems: ADDRESS_OVERLAP bắt peering sandbox và khách Nagoya, không bắt Osaka/hub
PASS problems: MGMT_PORT_FROM_INTERNET bắt allow-admin-any (nguồn *, cổng 20-30 chứa 22)
PASS problems: SUBNET_WITHOUT_NSG chỉ snet-tmp (Bastion, Gateway, snet-pe được miễn)
PASS problems: PAAS_PUBLIC_OPEN chỉ labflowanh
PASS problems: DNS_ZONE_NOT_LINKED chỉ labflowanh/labflow
PASS problems: đúng 8 phát hiện, không báo nhầm
PASS problems: nguồn Internet + cổng 22 bị bắt, nguồn 10.10.1.0/24 + cổng 22 thì không
PASS needs: đúng ba nhu cầu vi phạm là n6, n9, n11
PASS what-if: chỉ gỡ allow-admin-any làm hỏng n8 và sửa n9
PASS what-if: gỡ allow-admin-any và thêm allow-ssh-from-hub sửa n9 mà không hỏng gì
PASS what-if: thêm deny-vnet-in vào nsg-web sửa n6
PASS what-if: liên kết vùng blob với labflow sửa n11
38/38 passed
exit 0</div>
<p>Finally the fixed drawing: remove <code>snet-tmp</code>, move <code>snet-batch</code> to <code>10.20.6.0/24</code>, change <code>sandbox</code>'s range to <code>10.30.0.0/16</code> and the Nagoya customer's to <code>192.168.60.0/24</code>, replace <code>allow-admin-any</code> with <code>allow-ssh-from-hub</code>, add <code>deny-vnet-in</code> to <code>nsg-web</code>, close the public door of <code>labflowanh</code> and link the blob zone to <code>labflow</code>. Read it again: no findings, all twelve needs correct (simulation; the first line equals the earlier one so it is cut):</p>
<div class="out">…
== Phát hiện trong kế hoạch
0 phát hiện

== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?
OK       n1  internet -&gt; vm-web:443        cần allow     thực allow
OK       n2  internet -&gt; vm-app:3000       cần deny      thực deny
OK       n3  vm-web -&gt; vm-app:3000         cần allow     thực allow
OK       n4  vm-web -&gt; vm-db:5432          cần deny      thực deny
OK       n5  vm-app -&gt; vm-db:5432          cần allow     thực allow
OK       n6  vm-app -&gt; vm-web:8080         cần deny      thực deny
OK       n7  vm-db -&gt; internet:443         cần deny      thực deny
OK       n8  hub-jump -&gt; vm-app:22         cần allow     thực allow
OK       n9  internet -&gt; vm-app:22         cần deny      thực deny
OK       n10 vm-app -&gt; labflow-pg:5432     cần private   thực private
OK       n11 vm-app -&gt; labflowanh:443      cần private   thực private
OK       n12 internet -&gt; labflow-pg:5432   cần deny      thực deny
0 nhu cầu vi phạm
…</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node check-network.mjs ./network.mjs</code> on the starter and write down the number of green tests (as above: 20/38).</li>
<li>Fix <code>overlaps</code> and run again. Which tests turn green? Predict first, then compare.</li>
<li>Fix the other five functions until the checker reports 38/38. Run <code>node report-network.mjs ./network.mjs</code> and find the three violated needs.</li>
<li>Edit <code>network-plan.json</code> following the "fixed drawing" paragraph at the end, then re-run the report until it shows "0 phát hiện" (0 findings) and "0 nhu cầu vi phạm" (0 violated needs).</li>
<li>Fill in <code>moc3.yml</code> for your topic and run <code>node check-moc3.mjs moc3.yml ./network.mjs</code> until it prints "ĐẠT" (PASS).</li>
</ol>
<p><strong>Done when:</strong> <code>check-network.mjs</code> prints <code>38/38 passed</code>; the report on the fixed drawing prints "0 phát hiện" and "0 nhu cầu vi phạm"; <code>check-moc3.mjs</code> prints <code>ĐẠT</code> for your card.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VNet (Virtual Network)</span><span class="v">Your private network in Azure with its own address space; split into subnets.</span></div>
<div class="kv"><span class="k">NSG (Network Security Group)</span><span class="v">A rule table that allows or blocks packets by source, destination and port; has priorities and six default rules.</span></div>
<div class="kv"><span class="k">Private endpoint</span><span class="v">A "small gate" of a PaaS service placed in your subnet, with a private address.</span></div>
<div class="kv"><span class="k">Private DNS zone</span><span class="v">A name directory that only affects the VNets linked to it.</span></div>
<div class="kv"><span class="k">Peering</span><span class="v">Lets two VNets see each other; requires their address spaces not to overlap.</span></div>
<div class="kv"><span class="k">publicNetworkAccess</span><span class="v">A per-service switch of a PaaS service that allows or blocks the path from the Internet.</span></div>
<div class="kv"><span class="k">What-if</span><span class="v">Apply a change to an in-memory copy to see the consequences before changing for real.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">The difference between the drawing in the repo and the configuration actually running, usually caused by manual edits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A network drawing can and should be checked by a machine before anything real is created; changing one JSON line is cheaper than undoing a running configuration.</li>
<li>Azure NSGs do not "block by default" inside a VNet: <code>AllowVNetInBound</code> lets traffic through until you override it with a Deny of a smaller priority number.</li>
<li>A packet must pass the source's outbound NSG and the destination's inbound NSG; a checker looking at one direction only reports false safety.</li>
<li>Going private to PaaS is three layers right together: name (private DNS linked), road (private endpoint, NSGs), door (public path closed).</li>
<li>Peering and VPN both need non-overlapping address ranges; check the address table before building anything.</li>
<li>A home-made checker must be tried on a known-bad case, because a wrong checker is more dangerous than none.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network security groups — Microsoft Learn</span><span class="lc-sub">Rules, priorities, the six default rules and the evaluation order between subnet NSG and NIC NSG: the source of <code>nsgDecision</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Private endpoint DNS configuration — Microsoft Learn</span><span class="lc-sub">Why a private DNS zone must be linked to the VNet and how a name changes into a private address: the source of <code>resolveName</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Virtual network peering — Microsoft Learn</span><span class="lc-sub">The conditions for peering, including that address ranges must not overlap.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab và mốc dự án</span>
<h2>Dựng bản vẽ mạng cho LabFlow trên Azure: ai gọi được ai, dịch vụ nào đi đường riêng — và để máy kiểm bản vẽ trước khi ai tạo gì thật</h2>
<p class="lead">Lab này gộp bốn bài của chương 3 thành một việc giống tuần đầu đi làm: nhận một bản vẽ mạng của LabFlow (VNet, subnet, NSG, peering, private endpoint, DNS riêng, mạng của khách), rồi viết bộ kiểm để máy trả lời hai câu: "bản vẽ này có chỗ nào sai hoặc quá tay không?" và "những luồng cần chạy có chạy, những luồng cấm có bị chặn thật không?". Phần A làm trên máy bạn, không cần tài khoản. Phần B dựng NSG thật trên tài khoản của bạn rồi để bộ kiểm đọc kết quả thật. Phần C đưa bộ kiểm vào pipeline. Cuối cùng bạn nộp Mốc dự án 3.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-3-5-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-3-5-lab/</code> rồi gõ.</p></div>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến). Trưởng nhóm nhắn: "Tuần sau mình đưa LabFlow vào một VNet (mạng ảo riêng trong Azure). Anh vẽ sơ bộ rồi, nhưng không ai dám bảo bản vẽ đúng. Em viết giúp anh một bộ kiểm: máy đọc bản vẽ và nói chỗ nào hai subnet chồng địa chỉ, chỗ nào NSG mở cổng quản trị ra Internet, chỗ nào dịch vụ có private endpoint mà DNS vẫn trả địa chỉ công khai. Anh cũng muốn nó trả lời được câu 'máy web có gọi thẳng được CSDL không?' mà không phải dựng thật rồi mới biết. Thứ Sáu anh duyệt."</p>
<p>Liên tưởng đời thường: trước khi xây khu đô thị, kiến trúc sư không đổ bê tông rồi mới hỏi "xe cứu hoả có quay đầu được không?". Họ vẽ bản đồ, rồi một người cầm bản đồ đi thử từng tuyến: cổng nào mở, đường nào cụt, biển chỉ đường nào ghi sai tên phố. Mạng Azure cũng vậy: sửa một dòng trong bản vẽ rẻ hơn nhiều so với đập ra làm lại sau khi đã có máy chạy bên trong.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết bộ kiểm bản vẽ mạng</span><span class="lz-d">Sáu hàm Node trên tệp <code>network-plan.json</code>: chồng địa chỉ, quyết định của NSG, đường đi hai chiều, DNS riêng, kết nối tới dịch vụ PaaS, phát hiện sai sót.</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Kiểm đồ thật</span><span class="lz-d">Dựng VNet và NSG trên tài khoản của bạn, cố ý tạo một quy tắc sai, xuất NSG ra JSON và để bộ kiểm bắt nó.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 3</span><span class="lz-t">Thẻ <code>moc3.yml</code></span><span class="lz-d">Bản vẽ mạng của đề tài bạn: VNet, subnet, cửa vào, cách quản trị, dịch vụ dữ liệu đi đường riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Pipeline kiểm lại</span><span class="lz-d">Đẩy lên kho, để pipeline chạy lại các bộ kiểm, rồi dọn cả resource group.</span></div>
</div>

<h3>Bạn mang gì từ bốn bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở yêu cầu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">3.1 VNet, subnet, NSG</a></td><td>Các subnet trong VNet không được chồng nhau; hai VNet chồng địa chỉ thì không peering được. NSG: số priority nhỏ xử lý trước, khớp là dừng; <em>sáu quy tắc mặc định</em> luôn nằm cuối, trong đó <code>AllowVNetInBound</code> cho mọi máy cùng VNet nói chuyện với nhau. Subnet và NIC đều có thể gắn NSG; gói tin phải qua cả hai.</td><td>1, 2, 3, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2 Private endpoint</a></td><td>Ba lớp phải đúng cùng lúc: <em>tên</em> (DNS riêng, và vùng DNS phải <em>liên kết</em> với VNet), <em>đường</em> (private endpoint nằm trong subnet của bạn), <em>cửa</em> (đóng đường công khai là công tắc riêng của từng dịch vụ). Tạo private endpoint không tự đóng cửa công khai.</td><td>4, 5, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3 Đưa traffic vào</a></td><td>Tầng 4 hay tầng 7, một region hay nhiều; chọn cái nhỏ nhất đủ dùng. Public IP loại Standard đóng mặc định.</td><td>Mốc 3</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 DNS, Bastion, mạng lai</a></td><td>Vào máy không mở cổng 22 ra Internet (Bastion nằm trong subnet tên đúng <code>AzureBastionSubnet</code>); nối mạng khách bằng VPN thì dải địa chỉ hai bên không được chồng nhau; <code>GatewaySubnet</code> phải đúng tên.</td><td>6, Mốc 3</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Bạn biết từ AWS</th><th>Dùng trong lab này</th><th>Chỗ khác</th></tr></thead>
<tbody>
<tr><td>Security group: chỉ có quy tắc Allow; không có quy tắc thì inbound bị chặn hết</td><td>NSG: có cả Allow lẫn Deny, có priority, và sáu quy tắc mặc định</td><td>Ở Azure, máy cùng VNet đã được phép gọi nhau bởi quy tắc mặc định <code>AllowVNetInBound</code>. "Không viết gì" không có nghĩa là "chặn". Đây là chỗ người từ AWS trượt nhiều nhất, nên lab này có hẳn một nhu cầu (n6) để bạn tự vấp.</td></tr>
<tr><td>Interface endpoint của VPC + private hosted zone của Route 53</td><td>Private endpoint + vùng Private DNS</td><td>Gần 1–1 về ý tưởng. Khác ở chỗ phải <em>liên kết</em> vùng DNS riêng với từng VNet cần dùng; VNet chưa liên kết vẫn nhận địa chỉ công khai.</td></tr>
<tr><td>Cờ "publicly accessible" của RDS</td><td><code>publicNetworkAccess</code> trên từng tài nguyên</td><td>Không có công tắc chung; mỗi dịch vụ gạt riêng.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">AWS 3.3 — Security group và NACL</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">AWS 3.4 — NAT gateway và VPC endpoint</a>: tường lửa theo lớp, chỉ mở đúng cổng cần, và đưa dịch vụ AWS vào mạng riêng bằng endpoint. Lab này không dạy lại hai ý đó; nó hỏi chúng theo kiểu Azure: <em>quy tắc mặc định nào đang âm thầm cho qua</em> và <em>tên có thật sự ra địa chỉ riêng không</em>.</p></div>

<h3>Yêu cầu (đánh số)</h3>
<p>Mọi hàm nằm trong <code>network.mjs</code>; tệp có sẵn các hàm trợ giúp (<code>cidr</code>, <code>within</code>, <code>contains</code>, <code>portCovers</code>, <code>tagSpaces</code>, <code>needsReport</code>, <code>whatIfChange</code>) đã viết xong. Bạn sửa sáu hàm. Dữ liệu là <code>network-plan.json</code> (xem phần "Mã khởi đầu").</p>
<ol>
<li><strong><code>overlaps(a, b)</code></strong> — hai dải CIDR có chung ít nhất một địa chỉ không? Đây là phép thử của bài 3.1: <code>10.20.0.0/16</code> và <code>10.20.128.0/17</code> chồng nhau dù địa chỉ gốc khác nhau; <code>/25</code> nằm trong <code>/24</code> cũng chồng.</li>
<li><strong><code>nsgDecision(plan, nsg, hướng, gói, vnet)</code></strong> — một NSG cho hay chặn gói tin này? Xếp quy tắc của bạn <em>cùng với sáu quy tắc mặc định</em> theo priority tăng dần, khớp quy tắc đầu tiên thì dừng. Mặc định phải có mặt: nguồn <code>VirtualNetwork</code> nghĩa là không gian địa chỉ của VNet cộng các VNet đã peering (hàm <code>tagSpaces</code> làm sẵn); <code>Internet</code> là mọi địa chỉ ngoài tập đó (đơn giản hoá như bài 3.1).</li>
<li><strong><code>canReach(plan, nguồn, đích, cổng)</code></strong> — hai đầu có nói chuyện được không? Hai VNet khác nhau phải đang peering. Gói phải qua NSG chiều <em>ra</em> của subnet nguồn <em>và</em> NSG chiều <em>vào</em> của subnet đích; subnet không gắn NSG thì không lọc.</li>
<li><strong><code>resolveName(plan, vnet, dịch vụ)</code></strong> — hỏi tên của một dịch vụ PaaS từ một VNet thì ra gì? Vùng DNS riêng chỉ có tác dụng với VNet <em>được liên kết</em>: liên kết và có bản ghi thì ra địa chỉ riêng; liên kết mà thiếu bản ghi thì NXDOMAIN (tên không tồn tại); không liên kết (hoặc hỏi từ ngoài mạng) thì ra địa chỉ công khai.</li>
<li><strong><code>connect(plan, client, dịch vụ, cổng)</code></strong> — ghép tên, đường và cửa: giải tên, rồi nếu ra địa chỉ riêng thì phải đi tới private endpoint qua <code>canReach</code>; nếu ra địa chỉ công khai thì chỉ qua khi dịch vụ còn mở đường công khai (<code>publicNetworkAccess</code> khác <code>Disabled</code>). Trả về <code>{ ok, path, ip, why }</code> với <code>path</code> là <code>private</code> hoặc <code>public</code>.</li>
<li><strong><code>planProblems(plan)</code></strong> — trả về danh sách phát hiện <code>{ code, subject, text }</code> theo bảy mã ở bảng dưới. Rút từ bài 3.1–3.4.</li>
<li><strong>Mốc dự án 3</strong> — thẻ <code>moc3.yml</code> cho đề tài của bạn, qua <code>check-moc3.mjs</code> (xem mục "🛠 Mốc dự án 3").</li>
</ol>
<table>
<thead><tr><th>Mã phát hiện</th><th>Khi nào bắn</th><th>Rút từ</th></tr></thead>
<tbody>
<tr><td><code>SUBNET_OUTSIDE_VNET</code></td><td>CIDR của subnet không nằm trọn trong không gian địa chỉ của VNet chứa nó</td><td>3.1</td></tr>
<tr><td><code>SUBNET_OVERLAP</code></td><td>hai subnet cùng VNet có địa chỉ chồng nhau</td><td>3.1</td></tr>
<tr><td><code>SUBNET_WITHOUT_NSG</code></td><td>subnet thường không gắn NSG (ba loại subnet đặc biệt — private endpoint, Bastion, Gateway — được miễn; riêng private endpoint, Azure mặc định không áp NSG lên nó trừ khi bật network policy cho subnet)</td><td>3.1, 3.4</td></tr>
<tr><td><code>ADDRESS_OVERLAP</code></td><td>hai VNet đang peering, hoặc một dải của khách (mạng lai), chồng địa chỉ với một VNet</td><td>3.1, 3.4</td></tr>
<tr><td><code>MGMT_PORT_FROM_INTERNET</code></td><td>quy tắc inbound Allow mà nguồn là <code>*</code>, <code>Internet</code> hoặc <code>0.0.0.0/0</code> và dải cổng chứa 22 hoặc 3389</td><td>3.4</td></tr>
<tr><td><code>PAAS_PUBLIC_OPEN</code></td><td>dịch vụ có private endpoint mà <code>publicNetworkAccess</code> chưa là <code>Disabled</code></td><td>3.2</td></tr>
<tr><td><code>DNS_ZONE_NOT_LINKED</code></td><td>dịch vụ có private endpoint, nhưng vùng DNS riêng của nó chưa liên kết với một VNet dùng dịch vụ đó</td><td>3.2</td></tr>
</tbody>
</table>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Dùng lại thư mục <code>azure-lab</code> dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã có <code>package.json</code> và <code>js-yaml@4</code>). Tạo sáu tệp dưới đây trong đó (bạn chỉ sửa <code>network.mjs</code>); tên khác hẳn tên ở các lab 0.2, 1.6 và 2.5 nên không đè nhau. Cần Node 22 trở lên. Mọi tên, địa chỉ và dịch vụ là dữ liệu giả (<code>198.51.100.x</code> và <code>203.0.113.x</code> là các dải dành riêng cho ví dụ, RFC 5737).</p>
<p><code>network-plan.json</code> — bản vẽ của LabFlow. <code>vnets</code> là ba VNet (<code>labflow</code> là mạng chính, <code>hub</code> là mạng dùng chung có máy nhảy <code>hub-jump</code>, <code>sandbox</code> là mạng thử); <code>nsgs</code> là các quy tắc; <code>endpoints</code> là những "đầu mối" để thử gọi nhau; <code>services</code> và <code>privateDnsZones</code> mô tả PostgreSQL và Storage đi qua private endpoint; <code>needs</code> là việc phải được (<code>allow</code>, <code>private</code>) hoặc phải bị chặn (<code>deny</code>):</p>
<pre><code class="language-json">{
  "vnets": {
    "labflow": {
      "space": ["10.20.0.0/16"],
      "subnets": {
        "snet-web": { "cidr": "10.20.1.0/24", "nsg": "nsg-web" },
        "snet-app": { "cidr": "10.20.2.0/24", "nsg": "nsg-app" },
        "snet-data": { "cidr": "10.20.3.0/24", "nsg": "nsg-data" },
        "snet-pe": { "cidr": "10.20.4.0/24", "nsg": null, "special": "private-endpoints" },
        "snet-tmp": { "cidr": "10.20.4.128/25", "nsg": null },
        "snet-batch": { "cidr": "10.21.0.0/24", "nsg": "nsg-app" },
        "AzureBastionSubnet": { "cidr": "10.20.254.0/26", "nsg": null, "special": "bastion" },
        "GatewaySubnet": { "cidr": "10.20.255.0/27", "nsg": null, "special": "gateway" }
      }
    },
    "hub": {
      "space": ["10.10.0.0/16"],
      "subnets": { "snet-jump": { "cidr": "10.10.1.0/24", "nsg": "nsg-hub" } }
    },
    "sandbox": {
      "space": ["10.20.64.0/18"],
      "subnets": { "snet-x": { "cidr": "10.20.64.0/24", "nsg": "nsg-hub" } }
    }
  },
  "peerings": [["labflow", "hub"], ["labflow", "sandbox"]],
  "onPrem": [
    { "name": "Khach-Osaka", "prefixes": ["192.168.50.0/24"] },
    { "name": "Khach-Nagoya", "prefixes": ["10.20.200.0/24"] }
  ],
  "nsgs": {
    "nsg-web": {
      "rules": [
        { "name": "allow-https-in", "priority": 100, "direction": "Inbound", "access": "Allow", "source": "Internet", "ports": "443" }
      ]
    },
    "nsg-app": {
      "rules": [
        { "name": "allow-api-from-web", "priority": 100, "direction": "Inbound", "access": "Allow", "source": "10.20.1.0/24", "ports": "3000" },
        { "name": "allow-admin-any", "priority": 200, "direction": "Inbound", "access": "Allow", "source": "*", "ports": "20-30" },
        { "name": "deny-vnet-in", "priority": 4000, "direction": "Inbound", "access": "Deny", "source": "VirtualNetwork", "ports": "*" }
      ]
    },
    "nsg-data": {
      "rules": [
        { "name": "allow-pg-from-app", "priority": 100, "direction": "Inbound", "access": "Allow", "source": "10.20.2.0/24", "ports": "5432" },
        { "name": "deny-vnet-in", "priority": 4000, "direction": "Inbound", "access": "Deny", "source": "VirtualNetwork", "ports": "*" },
        { "name": "deny-internet-out", "priority": 100, "direction": "Outbound", "access": "Deny", "destination": "Internet", "ports": "*" }
      ]
    },
    "nsg-hub": { "rules": [] }
  },
  "endpoints": {
    "vm-web": { "vnet": "labflow", "subnet": "snet-web", "ip": "10.20.1.4" },
    "vm-app": { "vnet": "labflow", "subnet": "snet-app", "ip": "10.20.2.4" },
    "vm-db": { "vnet": "labflow", "subnet": "snet-data", "ip": "10.20.3.4" },
    "hub-jump": { "vnet": "hub", "subnet": "snet-jump", "ip": "10.10.1.4" },
    "internet": { "vnet": null, "subnet": null, "ip": "198.51.100.7" }
  },
  "services": {
    "labflow-pg": {
      "zone": "privatelink.postgres.database.azure.com",
      "publicIp": "203.0.113.25",
      "publicNetworkAccess": "Disabled",
      "privateEndpoint": { "vnet": "labflow", "subnet": "snet-pe", "ip": "10.20.4.4" },
      "clients": ["labflow"]
    },
    "labflowanh": {
      "zone": "privatelink.blob.core.windows.net",
      "publicIp": "203.0.113.80",
      "publicNetworkAccess": "Enabled",
      "privateEndpoint": { "vnet": "labflow", "subnet": "snet-pe", "ip": "10.20.4.5" },
      "clients": ["labflow"]
    }
  },
  "privateDnsZones": {
    "privatelink.postgres.database.azure.com": { "linkedVnets": ["labflow"], "records": { "labflow-pg": "10.20.4.4" } },
    "privatelink.blob.core.windows.net": { "linkedVnets": ["hub"], "records": { "labflowanh": "10.20.4.5" } }
  },
  "needs": [
    { "id": "n1", "kind": "reach", "from": "internet", "to": "vm-web", "port": 443, "expect": "allow" },
    { "id": "n2", "kind": "reach", "from": "internet", "to": "vm-app", "port": 3000, "expect": "deny" },
    { "id": "n3", "kind": "reach", "from": "vm-web", "to": "vm-app", "port": 3000, "expect": "allow" },
    { "id": "n4", "kind": "reach", "from": "vm-web", "to": "vm-db", "port": 5432, "expect": "deny" },
    { "id": "n5", "kind": "reach", "from": "vm-app", "to": "vm-db", "port": 5432, "expect": "allow" },
    { "id": "n6", "kind": "reach", "from": "vm-app", "to": "vm-web", "port": 8080, "expect": "deny" },
    { "id": "n7", "kind": "reach", "from": "vm-db", "to": "internet", "port": 443, "expect": "deny" },
    { "id": "n8", "kind": "reach", "from": "hub-jump", "to": "vm-app", "port": 22, "expect": "allow" },
    { "id": "n9", "kind": "reach", "from": "internet", "to": "vm-app", "port": 22, "expect": "deny" },
    { "id": "n10", "kind": "service", "from": "vm-app", "to": "labflow-pg", "port": 5432, "expect": "private" },
    { "id": "n11", "kind": "service", "from": "vm-app", "to": "labflowanh", "port": 443, "expect": "private" },
    { "id": "n12", "kind": "service", "from": "internet", "to": "labflow-pg", "port": 5432, "expect": "deny" }
  ]
}</code></pre>
<p>Hai lưu ý để đọc dữ liệu. Thứ nhất, bản vẽ có <em>sai cố ý</em>: một subnet nằm ngoài VNet, hai subnet chồng nhau, một VNet peering và một khách có dải chồng, một quy tắc mở cổng quản trị, một dịch vụ chưa đóng cửa công khai, một vùng DNS chưa liên kết. Thứ hai, <code>snet-pe</code>, <code>AzureBastionSubnet</code> và <code>GatewaySubnet</code> có <code>special</code> vì mỗi loại có luật NSG riêng theo tài liệu của nó; lab này không kiểm NSG cho chúng.</p>
<p>Cây của bản vẽ, và hai việc để bạn thấy "đi qua hai cánh cửa" nghĩa là gì:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">VNet <code>labflow</code> — 10.20.0.0/16 (mạng chính)</div><div class="lz-nsub">Subnet web, app, data, pe, tmp, batch, Bastion, Gateway. Mỗi subnet thường có một NSG; quy tắc <code>deny-vnet-in</code> ở app và data là thứ biến "mặc định mở trong VNet" thành "chỉ mở đúng nguồn".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">VNet <code>hub</code> — 10.10.0.0/16, peering với labflow</div><div class="lz-nsub">Có máy nhảy <code>hub-jump</code> (10.10.1.4). Nhu cầu n8: máy này vào được <code>vm-app</code> cổng 22; nhu cầu n9: Internet thì không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">VNet <code>sandbox</code> — 10.20.64.0/18, cũng peering với labflow</div><div class="lz-nsub">Dải này nằm lọt trong 10.20.0.0/16 của labflow: peering như vậy không hợp lệ; bộ kiểm phải bắt được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hai dịch vụ PaaS qua private endpoint trong <code>snet-pe</code></div><div class="lz-nsub"><code>labflow-pg</code> (PostgreSQL, đã đóng cửa công khai, vùng DNS đã liên kết) và <code>labflowanh</code> (Storage, còn mở cửa công khai, vùng DNS mới liên kết với <code>hub</code> chứ chưa với <code>labflow</code>).</div></div></div>
</div>
<p>Một gói tin phải qua mấy cửa? Đây là thứ <code>canReach</code> và <code>connect</code> phải mô phỏng, theo đúng thứ tự:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">Tên → địa chỉ</span><span class="lz-d">Với dịch vụ PaaS: <code>resolveName</code> quyết định ra địa chỉ riêng hay công khai, tuỳ vùng DNS có liên kết VNet không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có đường không?</span><span class="lz-d">Cùng VNet, hoặc hai VNet đang peering. Không thì dừng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">NSG chiều ra của nguồn</span><span class="lz-d">Quy tắc của bạn + sáu mặc định; không NSG thì qua.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">NSG chiều vào của đích</span><span class="lz-d">Cùng cách. Cả hai phải cho; một bên chặn là chặn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cửa của dịch vụ</span><span class="lz-d">Đi đường công khai thì dịch vụ phải còn mở đường đó (<code>publicNetworkAccess</code>).</span></div>
</div>
<p>Đọc sơ đồ trên cùng với mã: <strong>đường private</strong> đi Bước 0 → 1 → 3 trên subnet <code>snet-pe</code> (NSG ở đó được miễn trong mô phỏng, nên thực chất chỉ còn Bước 0 → 1 và NSG chiều ra của nguồn); <strong>đường công khai</strong> đi Bước 0 → 4 (<code>connect</code> kiểm <code>publicNetworkAccess</code> rồi mới gọi <code>canReach</code> tới địa chỉ công khai). Bước 4 không đứng sau NSG theo nghĩa "luôn chạy cuối": nó chỉ thuộc nhánh công khai.</p>
<p><code>network.mjs</code> — tệp có sáu hàm cần sửa (đánh dấu <code>[SỬA 1]</code> đến <code>[SỬA 6]</code>). Hàm nào cũng trông hợp lý khi đọc lướt: đó chính là điểm của bài, vì lỗi trong bản vẽ cũng trông hợp lý khi đọc lướt:</p>
<pre><code class="language-javascript">// network.mjs — bộ kiểm kế hoạch mạng LabFlow (Lab 3). Phần "viết sẵn" ở đầu; sáu hàm bạn sửa đánh dấu [SỬA].
// Mọi địa chỉ là dữ liệu giả (dải 10.x riêng; 198.51.100.x và 203.0.113.x là dải dành cho ví dụ, RFC 5737).

// ---------- viết sẵn: số học CIDR ----------
export const ip2n = (s) =&gt; s.split('.').reduce((a, o) =&gt; a * 256 + Number(o), 0);
export function cidr(s) {
  const [ip, p] = s.split('/');
  const size = 2 ** (32 - Number(p));
  const start = Math.floor(ip2n(ip) / size) * size;
  return { s, size, start, end: start + size - 1 };
}
export const within = (child, parent) =&gt; cidr(child).start &gt;= cidr(parent).start &amp;&amp; cidr(child).end &lt;= cidr(parent).end;
export const contains = (c, ip) =&gt; { const x = cidr(c), n = ip2n(ip); return n &gt;= x.start &amp;&amp; n &lt;= x.end; };

// [SỬA 1] hai dải có chung ít nhất một địa chỉ không?
export function overlaps(a, b) {
  return a.split('/')[0] === b.split('/')[0];
}

// ---------- viết sẵn: NSG ----------
export const DEFAULTS = {
  Inbound: [
    { name: 'AllowVNetInBound', priority: 65000, source: 'VirtualNetwork', destination: 'VirtualNetwork', ports: '*', access: 'Allow' },
    { name: 'AllowAzureLoadBalancerInBound', priority: 65001, source: 'AzureLoadBalancer', destination: '*', ports: '*', access: 'Allow' },
    { name: 'DenyAllInBound', priority: 65500, source: '*', destination: '*', ports: '*', access: 'Deny' },
  ],
  Outbound: [
    { name: 'AllowVnetOutBound', priority: 65000, source: 'VirtualNetwork', destination: 'VirtualNetwork', ports: '*', access: 'Allow' },
    { name: 'AllowInternetOutBound', priority: 65001, source: '*', destination: 'Internet', ports: '*', access: 'Allow' },
    { name: 'DenyAllOutBound', priority: 65500, source: '*', destination: '*', ports: '*', access: 'Deny' },
  ],
};
export const portCovers = (ports, port) =&gt; ports === '*' || String(ports).split(',').some((r) =&gt; {
  const [a, b] = r.trim().split('-').map(Number);
  return b === undefined ? a === port : port &gt;= a &amp;&amp; port &lt;= b;
});
// "VirtualNetwork" = không gian địa chỉ của chính VNet + của các VNet đã peering với nó
export function tagSpaces(plan, vnet) {
  const spaces = [...plan.vnets[vnet].space];
  for (const [a, b] of plan.peerings ?? []) {
    if (a === vnet) spaces.push(...plan.vnets[b].space);
    if (b === vnet) spaces.push(...plan.vnets[a].space);
  }
  return spaces;
}
const addrMatch = (pattern, addr, spaces) =&gt; {
  if (pattern === '*') return true;
  if (pattern === 'AzureLoadBalancer') return false; // lab này không mô phỏng gói từ bộ cân bằng tải
  const inVnet = spaces.some((c) =&gt; contains(c, addr));
  if (pattern === 'VirtualNetwork') return inVnet;
  if (pattern === 'Internet') return !inVnet;
  return contains(pattern, addr);
};
const sourcesOf = (r) =&gt; r.sources ?? [r.source ?? '*'];

// [SỬA 2] số priority nhỏ xử lý trước, khớp là dừng; sáu quy tắc mặc định luôn nằm cuối (65000–65500)
export function nsgDecision(plan, nsgName, direction, pkt, vnetName) {
  const spaces = tagSpaces(plan, vnetName);
  const custom = (plan.nsgs[nsgName]?.rules ?? []).filter((r) =&gt; r.direction === direction);
  const rules = [...custom].sort((a, b) =&gt; a.priority - b.priority);
  for (const r of rules) {
    const srcOk = sourcesOf(r).some((s) =&gt; addrMatch(s, pkt.src, spaces));
    if (srcOk &amp;&amp; addrMatch(r.destination ?? '*', pkt.dst, spaces) &amp;&amp; portCovers(r.ports, pkt.port)) {
      return { allow: r.access === 'Allow', rule: &#96;&#36;{r.name} (&#36;{r.priority})&#96; };
    }
  }
  return { allow: false, rule: 'không khớp quy tắc nào' };
}

// ---------- viết sẵn: đường đi giữa hai VNet ----------
const connected = (plan, a, b) =&gt; a === b || (plan.peerings ?? []).some(([x, y]) =&gt; (x === a &amp;&amp; y === b) || (x === b &amp;&amp; y === a));
const nsgOf = (plan, ep) =&gt; (ep.vnet ? plan.vnets[ep.vnet].subnets[ep.subnet]?.nsg ?? null : null);

// [SỬA 3] gói tin đi từ a tới b cổng port: phải qua NSG chiều RA của subnet nguồn VÀ NSG chiều VÀO của subnet đích
export function canReach(plan, a, b, port) {
  if (a.vnet &amp;&amp; b.vnet &amp;&amp; !connected(plan, a.vnet, b.vnet)) return { ok: false, why: 'không có đường: hai VNet chưa peering' };
  const pkt = { src: a.ip, dst: b.ip, port };
  const inNsg = nsgOf(plan, b);
  if (inNsg) {
    const d = nsgDecision(plan, inNsg, 'Inbound', pkt, b.vnet);
    if (!d.allow) return { ok: false, why: &#96;chặn chiều vào ở &#36;{inNsg}: &#36;{d.rule}&#96; };
  }
  return { ok: true, why: 'cả hai chiều đều cho qua' };
}

// ---------- DNS và đường tới dịch vụ PaaS ----------
// [SỬA 4] tên dịch vụ ra địa chỉ nào khi hỏi từ một VNet? Vùng DNS riêng chỉ có tác dụng với VNet ĐƯỢC LIÊN KẾT.
//   liên kết + có bản ghi -&gt; địa chỉ riêng; liên kết + thiếu bản ghi -&gt; NXDOMAIN; không liên kết -&gt; địa chỉ công khai
export function resolveName(plan, vnetName, svcName) {
  const s = plan.services[svcName];
  const z = plan.privateDnsZones?.[s.zone];
  if (z) {
    const rec = z.records[svcName];
    return rec ? { ip: rec, via: 'private-zone' } : { ip: null, via: 'nxdomain' };
  }
  return { ip: s.publicIp, via: 'public-dns' };
}

// [SỬA 5] kết nối từ client tới dịch vụ: tên -&gt; địa chỉ -&gt; đường đi. Đường công khai chỉ qua nếu dịch vụ còn mở nó.
export function connect(plan, clientEp, svcName, port) {
  const s = plan.services[svcName];
  const r = resolveName(plan, clientEp.vnet, svcName);
  if (!r.ip) return { ok: false, path: null, ip: null, why: 'DNS trả NXDOMAIN (vùng riêng đã liên kết nhưng chưa có bản ghi)' };
  if (r.via === 'private-zone') {
    const pe = { vnet: s.privateEndpoint.vnet, subnet: s.privateEndpoint.subnet, ip: r.ip };
    const x = canReach(plan, clientEp, pe, port);
    return { ok: x.ok, path: x.ok ? 'private' : null, ip: r.ip, why: x.ok ? 'qua private endpoint' : x.why };
  }
  const x = canReach(plan, clientEp, { vnet: null, subnet: null, ip: r.ip }, port);
  return { ok: x.ok, path: x.ok ? 'public' : null, ip: r.ip, why: x.ok ? 'qua địa chỉ công khai (Internet)' : x.why };
}

// ---------- [SỬA 6] phát hiện trong kế hoạch ----------
const MGMT_PORTS = [22, 3389];
const ANYWHERE = ['Internet'];
export function planProblems(plan) {
  const out = [];
  const add = (code, subject, text) =&gt; out.push({ code, subject, text });
  const vnets = plan.vnets ?? {};
  for (const [vn, v] of Object.entries(vnets)) {
    const subs = Object.entries(v.subnets ?? {});
    for (const [n, s] of subs) {
      if (!v.space.some((sp) =&gt; within(s.cidr, sp))) add('SUBNET_OUTSIDE_VNET', &#96;&#36;{vn}/&#36;{n}&#96;, &#96;&#36;{s.cidr} nằm ngoài không gian địa chỉ &#36;{v.space.join(', ')} của VNet&#96;);
      if (!s.nsg &amp;&amp; !s.special) add('SUBNET_WITHOUT_NSG', &#96;&#36;{vn}/&#36;{n}&#96;, 'subnet thường không gắn NSG');
    }
    for (let i = 0; i &lt; subs.length; i += 1) {
      for (let j = i + 1; j &lt; subs.length; j += 1) {
        if (overlaps(subs[i][1].cidr, subs[j][1].cidr)) add('SUBNET_OVERLAP', &#96;&#36;{vn}/&#36;{subs[i][0]}+&#36;{subs[j][0]}&#96;, &#96;&#36;{subs[i][1].cidr} và &#36;{subs[j][1].cidr} chồng nhau&#96;);
      }
    }
  }
  for (const [a, b] of plan.peerings ?? []) {
    const bad = vnets[a].space.some((x) =&gt; vnets[b].space.some((y) =&gt; overlaps(x, y)));
    if (bad) add('ADDRESS_OVERLAP', &#96;&#36;{a}&lt;-&gt;&#36;{b}&#96;, 'hai VNet peering có không gian địa chỉ chồng nhau');
  }
  for (const o of plan.onPrem ?? []) {
    const hit = o.prefixes.find((p) =&gt; Object.values(vnets).some((v) =&gt; v.space.some((sp) =&gt; overlaps(p, sp))));
    if (hit) add('ADDRESS_OVERLAP', &#96;onPrem &#36;{o.name}&#96;, &#96;dải &#36;{hit} của khách chồng với một VNet&#96;);
  }
  for (const [nsg, def] of Object.entries(plan.nsgs ?? {})) {
    for (const r of def.rules) {
      if (r.direction === 'Inbound' &amp;&amp; r.access === 'Allow' &amp;&amp; sourcesOf(r).some((s) =&gt; ANYWHERE.includes(s)) &amp;&amp; MGMT_PORTS.some((p) =&gt; String(r.ports) === String(p))) {
        add('MGMT_PORT_FROM_INTERNET', &#96;&#36;{nsg}/&#36;{r.name}&#96;, &#96;cho cổng quản trị (22/3389) từ nguồn "&#36;{sourcesOf(r).join(',')}" — mở ra Internet&#96;);
      }
    }
  }
  for (const [name, s] of Object.entries(plan.services ?? {})) {
    if (!s.privateEndpoint) continue;
    if (s.publicNetworkAccess !== 'Disabled') add('PAAS_PUBLIC_OPEN', name, 'có private endpoint nhưng đường công khai vẫn mở');
    const z = plan.privateDnsZones?.[s.zone];
    for (const vn of s.clients ?? []) {
      if (!z) add('DNS_ZONE_NOT_LINKED', &#96;&#36;{name}/&#36;{vn}&#96;, &#96;vùng &#36;{s.zone} chưa liên kết với VNet &#36;{vn}: tên vẫn ra địa chỉ công khai&#96;);
    }
  }
  return out;
}

// ---------- viết sẵn: nhu cầu và "thử trước" ----------
export function needsReport(plan) {
  return plan.needs.map((n) =&gt; {
    const from = plan.endpoints[n.from];
    let actual; let why;
    if (n.kind === 'reach') {
      const r = canReach(plan, from, plan.endpoints[n.to], n.port);
      actual = r.ok ? 'allow' : 'deny'; why = r.why;
    } else {
      const r = connect(plan, from, n.to, n.port);
      actual = r.ok ? r.path : 'deny'; why = r.why;
    }
    return { ...n, actual, ok: actual === n.expect, why };
  });
}
// change: { removeRule:[nsg,tên], addRule:[nsg,quy tắc], linkZone:[vùng,vnet], closePublic:[dịch vụ] } — chỉ đổi bản sao trong bộ nhớ
export function whatIfChange(plan, change) {
  const next = structuredClone(plan);
  if (change.removeRule) { const [n, name] = change.removeRule; next.nsgs[n].rules = next.nsgs[n].rules.filter((r) =&gt; r.name !== name); }
  if (change.addRule) { const [n, rule] = change.addRule; next.nsgs[n].rules.push(rule); }
  if (change.linkZone) { const [z, v] = change.linkZone; next.privateDnsZones[z].linkedVnets.push(v); }
  if (change.closePublic) next.services[change.closePublic[0]].publicNetworkAccess = 'Disabled';
  const before = needsReport(plan), after = needsReport(next);
  const byId = (rows) =&gt; Object.fromEntries(rows.map((r) =&gt; [r.id, r.ok]));
  const b = byId(before), a = byId(after);
  return {
    broken: Object.keys(b).filter((id) =&gt; b[id] &amp;&amp; !a[id]),
    fixed: Object.keys(b).filter((id) =&gt; !b[id] &amp;&amp; a[id]),
    problemsBefore: planProblems(plan).length, problemsAfter: planProblems(next).length,
  };
}</code></pre>
<p>Còn bốn tệp nữa, <strong>chép nguyên văn</strong> vào cùng thư mục. Bạn chỉ sửa <code>network.mjs</code>.</p>
<p><strong><code>check-network.mjs</code></strong> — 38 phép thử. Đọc tên phép thử; đừng sửa phép thử cho xanh:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node check-network.mjs [network file]
const file = process.argv[2] ?? './network.mjs';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./network-plan.json', import.meta.url), 'utf8'));
const E = plan.endpoints;
const same = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const codes = (c) =&gt; m.planProblems(plan).filter((p) =&gt; p.code === c).map((p) =&gt; p.subject).sort();
const dec = (nsg, dir, src, dst, port, vnet = 'labflow', p = plan) =&gt; m.nsgDecision(p, nsg, dir, { src, dst, port }, vnet);
const withRules = (nsg, rules) =&gt; { const p = structuredClone(plan); p.nsgs[nsg].rules = rules; return p; };
const tests = [
  ['overlaps: 10.20.0.0/16 chứa 10.20.128.0/17 (địa chỉ gốc khác nhau)', () =&gt; m.overlaps('10.20.0.0/16', '10.20.128.0/17') === true],
  ['overlaps: hai /24 liền kề không chồng', () =&gt; m.overlaps('10.20.1.0/24', '10.20.2.0/24') === false],
  ['overlaps: /25 nằm trong /24', () =&gt; m.overlaps('10.20.4.0/24', '10.20.4.128/25') === true],
  ['overlaps: hai /16 khác nhau không chồng', () =&gt; m.overlaps('10.20.0.0/16', '10.30.0.0/16') === false],
  ['overlaps: hai /32 giống hệt nhau chồng', () =&gt; m.overlaps('10.20.4.4/32', '10.20.4.4/32') === true],
  ['nsg: Internet vào web:443 được cho bởi allow-https-in', () =&gt; dec('nsg-web', 'Inbound', '198.51.100.7', '10.20.1.4', 443).rule === 'allow-https-in (100)'],
  ['nsg: máy cùng VNet vào web:8080 được cho bởi quy tắc MẶC ĐỊNH AllowVNetInBound', () =&gt; dec('nsg-web', 'Inbound', '10.20.2.4', '10.20.1.4', 8080).rule === 'AllowVNetInBound (65000)'],
  ['nsg: Internet vào web:22 bị DenyAllInBound', () =&gt; { const d = dec('nsg-web', 'Inbound', '198.51.100.7', '10.20.1.4', 22); return !d.allow &amp;&amp; d.rule === 'DenyAllInBound (65500)'; }],
  ['nsg: Deny ở priority 150 thắng Allow ở priority 200 (số nhỏ đi trước)', () =&gt; {
    const p = withRules('nsg-app', [
      { name: 'allow-late', priority: 200, direction: 'Inbound', access: 'Allow', source: '*', ports: '22' },
      { name: 'deny-early', priority: 150, direction: 'Inbound', access: 'Deny', source: '*', ports: '22' }]);
    const d = dec('nsg-app', 'Inbound', '10.10.1.4', '10.20.2.4', 22, 'labflow', p); return !d.allow &amp;&amp; d.rule === 'deny-early (150)';
  }],
  ['nsg: chiều RA của nsg-data chặn Internet:443', () =&gt; { const d = dec('nsg-data', 'Outbound', '10.20.3.4', '198.51.100.7', 443); return !d.allow &amp;&amp; d.rule === 'deny-internet-out (100)'; }],
  ['nsg: chiều RA của nsg-web ra Internet được cho bởi AllowInternetOutBound', () =&gt; dec('nsg-web', 'Outbound', '10.20.1.4', '198.51.100.7', 443).rule === 'AllowInternetOutBound (65001)'],
  ['reach: Internet -&gt; web:443 qua', () =&gt; m.canReach(plan, E.internet, E['vm-web'], 443).ok === true],
  ['reach: web -&gt; db:5432 bị chặn ở nsg-data (chiều vào)', () =&gt; { const r = m.canReach(plan, E['vm-web'], E['vm-db'], 5432); return !r.ok &amp;&amp; /nsg-data/.test(r.why); }],
  ['reach: db -&gt; Internet:443 bị chặn ở nsg-data (chiều RA)', () =&gt; { const r = m.canReach(plan, E['vm-db'], E.internet, 443); return !r.ok &amp;&amp; /chiều ra ở nsg-data/.test(r.why); }],
  ['reach: máy ở hub vào app:22 qua peering (theo kế hoạch hiện tại)', () =&gt; m.canReach(plan, E['hub-jump'], E['vm-app'], 22).ok === true],
  ['reach: hai VNet cùng peering với labflow nhưng không peering với nhau thì không thông', () =&gt; m.canReach(plan, E['hub-jump'], { vnet: 'sandbox', subnet: 'snet-x', ip: '10.20.64.4' }, 22).ok === false],
  ['dns: vm-app (labflow) hỏi labflow-pg ra địa chỉ riêng 10.20.4.4', () =&gt; same(m.resolveName(plan, 'labflow', 'labflow-pg'), { ip: '10.20.4.4', via: 'private-zone' })],
  ['dns: vùng blob KHÔNG liên kết labflow ⇒ labflow vẫn ra địa chỉ công khai', () =&gt; same(m.resolveName(plan, 'labflow', 'labflowanh'), { ip: '203.0.113.80', via: 'public-dns' })],
  ['dns: vùng blob liên kết hub ⇒ hub ra địa chỉ riêng', () =&gt; m.resolveName(plan, 'hub', 'labflowanh').ip === '10.20.4.5'],
  ['dns: từ ngoài mạng (vnet null) luôn ra địa chỉ công khai', () =&gt; m.resolveName(plan, null, 'labflow-pg').ip === '203.0.113.25'],
  ['dns: vùng đã liên kết mà thiếu bản ghi ⇒ NXDOMAIN (ip null)', () =&gt; { const p = structuredClone(plan); delete p.privateDnsZones['privatelink.postgres.database.azure.com'].records['labflow-pg']; return same(m.resolveName(p, 'labflow', 'labflow-pg'), { ip: null, via: 'nxdomain' }); }],
  ['connect: app -&gt; labflow-pg đi đường riêng', () =&gt; { const r = m.connect(plan, E['vm-app'], 'labflow-pg', 5432); return r.ok &amp;&amp; r.path === 'private'; }],
  ['connect: Internet -&gt; labflow-pg bị từ chối vì đường công khai đã đóng', () =&gt; { const r = m.connect(plan, E.internet, 'labflow-pg', 5432); return !r.ok &amp;&amp; /publicNetworkAccess=Disabled/.test(r.why); }],
  ['connect: app -&gt; labflowanh đang đi đường CÔNG KHAI (vì DNS chưa liên kết, và dịch vụ còn mở)', () =&gt; { const r = m.connect(plan, E['vm-app'], 'labflowanh', 443); return r.ok &amp;&amp; r.path === 'public'; }],
  ['problems: SUBNET_OVERLAP chỉ snet-pe + snet-tmp', () =&gt; same(codes('SUBNET_OVERLAP'), ['labflow/snet-pe+snet-tmp'])],
  ['problems: SUBNET_OUTSIDE_VNET chỉ snet-batch', () =&gt; same(codes('SUBNET_OUTSIDE_VNET'), ['labflow/snet-batch'])],
  ['problems: ADDRESS_OVERLAP bắt peering sandbox và khách Nagoya, không bắt Osaka/hub', () =&gt; same(codes('ADDRESS_OVERLAP'), ['labflow&lt;-&gt;sandbox', 'onPrem Khach-Nagoya'])],
  ['problems: MGMT_PORT_FROM_INTERNET bắt allow-admin-any (nguồn *, cổng 20-30 chứa 22)', () =&gt; same(codes('MGMT_PORT_FROM_INTERNET'), ['nsg-app/allow-admin-any'])],
  ['problems: SUBNET_WITHOUT_NSG chỉ snet-tmp (Bastion, Gateway, snet-pe được miễn)', () =&gt; same(codes('SUBNET_WITHOUT_NSG'), ['labflow/snet-tmp'])],
  ['problems: PAAS_PUBLIC_OPEN chỉ labflowanh', () =&gt; same(codes('PAAS_PUBLIC_OPEN'), ['labflowanh'])],
  ['problems: DNS_ZONE_NOT_LINKED chỉ labflowanh/labflow', () =&gt; same(codes('DNS_ZONE_NOT_LINKED'), ['labflowanh/labflow'])],
  ['problems: đúng 8 phát hiện, không báo nhầm', () =&gt; m.planProblems(plan).length === 8],
  ['problems: nguồn Internet + cổng 22 bị bắt, nguồn 10.10.1.0/24 + cổng 22 thì không', () =&gt; {
    const bad = withRules('nsg-app', [{ name: 'r1', priority: 100, direction: 'Inbound', access: 'Allow', source: 'Internet', ports: '22' }]);
    const good = withRules('nsg-app', [{ name: 'r1', priority: 100, direction: 'Inbound', access: 'Allow', source: '10.10.1.0/24', ports: '22' }]);
    const n = (p) =&gt; m.planProblems(p).filter((x) =&gt; x.code === 'MGMT_PORT_FROM_INTERNET').length;
    return n(bad) === 1 &amp;&amp; n(good) === 0;
  }],
  ['needs: đúng ba nhu cầu vi phạm là n6, n9, n11', () =&gt; same(m.needsReport(plan).filter((r) =&gt; !r.ok).map((r) =&gt; r.id), ['n6', 'n9', 'n11'])],
  ['what-if: chỉ gỡ allow-admin-any làm hỏng n8 và sửa n9', () =&gt; { const r = m.whatIfChange(plan, { removeRule: ['nsg-app', 'allow-admin-any'] }); return same(r.broken, ['n8']) &amp;&amp; same(r.fixed, ['n9']); }],
  ['what-if: gỡ allow-admin-any và thêm allow-ssh-from-hub sửa n9 mà không hỏng gì', () =&gt; {
    const rule = { name: 'allow-ssh-from-hub', priority: 110, direction: 'Inbound', access: 'Allow', source: '10.10.1.0/24', ports: '22' };
    const r = m.whatIfChange(plan, { removeRule: ['nsg-app', 'allow-admin-any'], addRule: ['nsg-app', rule] }); return same(r.broken, []) &amp;&amp; same(r.fixed, ['n9']);
  }],
  ['what-if: thêm deny-vnet-in vào nsg-web sửa n6', () =&gt; {
    const rule = { name: 'deny-vnet-in', priority: 4000, direction: 'Inbound', access: 'Deny', source: 'VirtualNetwork', ports: '*' };
    const r = m.whatIfChange(plan, { addRule: ['nsg-web', rule] }); return same(r.broken, []) &amp;&amp; same(r.fixed, ['n6']);
  }],
  ['what-if: liên kết vùng blob với labflow sửa n11', () =&gt; { const r = m.whatIfChange(plan, { linkZone: ['privatelink.blob.core.windows.net', 'labflow'] }); return same(r.fixed, ['n11']) &amp;&amp; same(r.broken, []); }],
];
let pass = 0;
for (const [name, fn] of tests) {
  let ok = false;
  try { ok = fn() === true; } catch (e) { ok = false; }
  if (ok) pass += 1;
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
}
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;</code></pre>
<p><strong><code>report-network.mjs</code></strong> — in phát hiện, nhu cầu và bốn thay đổi thử trước:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node report-network.mjs [network file] [plan file]
const file = process.argv[2] ?? './network.mjs';
const planFile = process.argv[3] ?? './network-plan.json';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL(planFile, import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo network-security-groups-overview (số priority nhỏ đi trước, sáu quy tắc mặc định) và private-endpoint-dns (vùng riêng chỉ có tác dụng với VNet đã liên kết)');
console.log('Bỏ qua: NSG gắn ở NIC, ASG, service tag ngoài ba thẻ *, VirtualNetwork, Internet; bảng định tuyến, Azure Firewall, cờ peering, public IP của máy đích');

console.log('&#92;n== Phát hiện trong kế hoạch');
const problems = m.planProblems(plan);
for (const p of problems) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(problems.length + ' phát hiện');

console.log('&#92;n== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?');
let bad = 0;
for (const r of m.needsReport(plan)) {
  if (!r.ok) bad += 1;
  const route = (r.from + ' -&gt; ' + r.to + ':' + r.port).padEnd(30);
  console.log((r.ok ? 'OK       ' : 'VI PHẠM  ') + r.id.padEnd(4) + route + ('cần ' + r.expect).padEnd(14) + 'thực ' + r.actual);
}
console.log(bad + ' nhu cầu vi phạm');

console.log('&#92;n== Nếu thử một thay đổi (chỉ trong bộ nhớ)');
const sshHub = { name: 'allow-ssh-from-hub', priority: 110, direction: 'Inbound', access: 'Allow', source: '10.10.1.0/24', ports: '22' };
const denyVnet = { name: 'deny-vnet-in', priority: 4000, direction: 'Inbound', access: 'Deny', source: 'VirtualNetwork', ports: '*' };
const tries = [
  ['gỡ allow-admin-any', { removeRule: ['nsg-app', 'allow-admin-any'] }],
  ['gỡ allow-admin-any + thêm allow-ssh-from-hub', { removeRule: ['nsg-app', 'allow-admin-any'], addRule: ['nsg-app', sshHub] }],
  ['thêm deny-vnet-in vào nsg-web', { addRule: ['nsg-web', denyVnet] }],
  ['liên kết vùng blob với labflow', { linkZone: ['privatelink.blob.core.windows.net', 'labflow'] }],
];
for (const [label, change] of tries) {
  const r = m.whatIfChange(plan, change);
  console.log(label + ' -&gt; hỏng: [' + r.broken.join(',') + ']  được sửa: [' + r.fixed.join(',') + ']  phát hiện ' + r.problemsBefore + ' -&gt; ' + r.problemsAfter);
}</code></pre>
<p><strong><code>audit-real-nsg.mjs</code></strong> — dùng ở Phần B, đọc JSON do <code>az network nsg list</code> xuất ra:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-real-nsg.mjs &lt;nsg-list.json từ az network nsg list&gt; [network file]
const [input, file = './network.mjs'] = process.argv.slice(2);
if (!input) throw new Error('usage: node audit-real-nsg.mjs &lt;nsg-list.json&gt; [network file]');
const { planProblems } = await import(pathToFileURL(resolve(file)));
const nsgs = JSON.parse(readFileSync(input, 'utf8'));

// đổi định dạng đầu ra của az (sourceAddressPrefix(es), destinationPortRange(s)) sang định dạng quy tắc của network.mjs
const toRule = (r) =&gt; ({
  name: r.name, priority: r.priority, direction: r.direction, access: r.access,
  sources: r.sourceAddressPrefixes?.length ? r.sourceAddressPrefixes : [r.sourceAddressPrefix],
  ports: (r.destinationPortRanges?.length ? r.destinationPortRanges : [r.destinationPortRange]).join(','),
});
const plan = { vnets: {}, nsgs: Object.fromEntries(nsgs.map((n) =&gt; [n.name, { rules: n.securityRules.map(toRule) }])) };
console.log('MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp luật MGMT_PORT_FROM_INTERNET của network.mjs');
console.log('NSG đọc được: ' + nsgs.length + ', quy tắc: ' + nsgs.reduce((a, n) =&gt; a + n.securityRules.length, 0));
const found = planProblems(plan);
for (const p of found) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(found.length + ' phát hiện');
process.exitCode = found.length ? 1 : 0;</code></pre>
<p><strong><code>nsg-real.sample.json</code></strong> — mẫu viết tay để thử <code>audit-real-nsg.mjs</code> khi chưa có tài khoản:</p>
<pre><code class="language-json">[
  {
    "name": "nsg-app",
    "securityRules": [
      { "name": "allow-api-from-web", "priority": 100, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefix": "10.20.1.0/24", "destinationAddressPrefix": "*", "destinationPortRange": "3000" },
      { "name": "allow-ssh-any", "priority": 200, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefix": "*", "destinationAddressPrefix": "*", "destinationPortRange": "22" },
      { "name": "allow-rdp-net", "priority": 210, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefixes": ["Internet"], "destinationAddressPrefix": "*", "destinationPortRanges": ["3389", "5985"] },
      { "name": "deny-vnet-in", "priority": 4000, "direction": "Inbound", "access": "Deny", "protocol": "*", "sourceAddressPrefix": "VirtualNetwork", "destinationAddressPrefix": "*", "destinationPortRange": "*" }
    ]
  },
  {
    "name": "nsg-data",
    "securityRules": [
      { "name": "allow-pg-from-app", "priority": 100, "direction": "Inbound", "access": "Allow", "protocol": "Tcp", "sourceAddressPrefix": "10.20.2.0/24", "destinationAddressPrefix": "*", "destinationPortRange": "5432" }
    ]
  }
]</code></pre>
<p>Chạy bộ kiểm trên bản khởi đầu (chạy thật; <code>exit 1</code> là mong đợi, vì còn hàm sai):</p>
<pre><code class="language-bash">node check-network.mjs ./network.mjs</code></pre>
<div class="out">FAIL overlaps: 10.20.0.0/16 chứa 10.20.128.0/17 (địa chỉ gốc khác nhau)
PASS overlaps: hai /24 liền kề không chồng
FAIL overlaps: /25 nằm trong /24
PASS overlaps: hai /16 khác nhau không chồng
PASS overlaps: hai /32 giống hệt nhau chồng
PASS nsg: Internet vào web:443 được cho bởi allow-https-in
FAIL nsg: máy cùng VNet vào web:8080 được cho bởi quy tắc MẶC ĐỊNH AllowVNetInBound
FAIL nsg: Internet vào web:22 bị DenyAllInBound
PASS nsg: Deny ở priority 150 thắng Allow ở priority 200 (số nhỏ đi trước)
PASS nsg: chiều RA của nsg-data chặn Internet:443
FAIL nsg: chiều RA của nsg-web ra Internet được cho bởi AllowInternetOutBound
PASS reach: Internet -&gt; web:443 qua
PASS reach: web -&gt; db:5432 bị chặn ở nsg-data (chiều vào)
FAIL reach: db -&gt; Internet:443 bị chặn ở nsg-data (chiều RA)
PASS reach: máy ở hub vào app:22 qua peering (theo kế hoạch hiện tại)
PASS reach: hai VNet cùng peering với labflow nhưng không peering với nhau thì không thông
PASS dns: vm-app (labflow) hỏi labflow-pg ra địa chỉ riêng 10.20.4.4
FAIL dns: vùng blob KHÔNG liên kết labflow ⇒ labflow vẫn ra địa chỉ công khai
PASS dns: vùng blob liên kết hub ⇒ hub ra địa chỉ riêng
FAIL dns: từ ngoài mạng (vnet null) luôn ra địa chỉ công khai
PASS dns: vùng đã liên kết mà thiếu bản ghi ⇒ NXDOMAIN (ip null)
PASS connect: app -&gt; labflow-pg đi đường riêng
FAIL connect: Internet -&gt; labflow-pg bị từ chối vì đường công khai đã đóng
FAIL connect: app -&gt; labflowanh đang đi đường CÔNG KHAI (vì DNS chưa liên kết, và dịch vụ còn mở)
FAIL problems: SUBNET_OVERLAP chỉ snet-pe + snet-tmp
PASS problems: SUBNET_OUTSIDE_VNET chỉ snet-batch
FAIL problems: ADDRESS_OVERLAP bắt peering sandbox và khách Nagoya, không bắt Osaka/hub
FAIL problems: MGMT_PORT_FROM_INTERNET bắt allow-admin-any (nguồn *, cổng 20-30 chứa 22)
PASS problems: SUBNET_WITHOUT_NSG chỉ snet-tmp (Bastion, Gateway, snet-pe được miễn)
PASS problems: PAAS_PUBLIC_OPEN chỉ labflowanh
FAIL problems: DNS_ZONE_NOT_LINKED chỉ labflowanh/labflow
FAIL problems: đúng 8 phát hiện, không báo nhầm
PASS problems: nguồn Internet + cổng 22 bị bắt, nguồn 10.10.1.0/24 + cổng 22 thì không
FAIL needs: đúng ba nhu cầu vi phạm là n6, n9, n11
PASS what-if: chỉ gỡ allow-admin-any làm hỏng n8 và sửa n9
PASS what-if: gỡ allow-admin-any và thêm allow-ssh-from-hub sửa n9 mà không hỏng gì
FAIL what-if: thêm deny-vnet-in vào nsg-web sửa n6
FAIL what-if: liên kết vùng blob với labflow sửa n11
20/38 passed
exit 1</div>
<p>Hai mươi trên ba mươi tám xanh. Nhìn các dòng đỏ: chúng nhóm lại thành đúng sáu chỗ sai, mỗi chỗ một hàm. Sáu câu hỏi dưới đây cho bản khởi đầu và bản lời giải trả lời khác nhau thế nào (chạy thật). Câu 2 nhắc lại điều bài 3.1 đã nói: máy cùng VNet được cho qua bởi một quy tắc mặc định mà bạn không viết; bản khởi đầu quên nó nên báo "không khớp quy tắc nào":</p>
<pre><code class="language-bash">node 06-bugs.mjs</code></pre>
<div class="out">1. 10.20.0.0/16 và 10.20.128.0/17 có chồng nhau không?
   khởi đầu: false   lời giải: true
2. máy ở subnet app vào web:8080 — quy tắc nào quyết định?
   khởi đầu: không khớp quy tắc nào   lời giải: AllowVNetInBound (65000)
3. vm-db ra Internet:443 có qua được không?
   khởi đầu: true   lời giải: false
4. vm-app hỏi labflowanh ra địa chỉ nào?
   khởi đầu: 10.20.4.5   lời giải: 203.0.113.80
5. máy ngoài Internet nối labflow-pg:5432 có được không?
   khởi đầu: true   lời giải: false
6. planProblems tìm thấy bao nhiêu phát hiện?
   khởi đầu: 3   lời giải: 8</div>
<p>Còn đây là báo cáo của bản khởi đầu trên bản vẽ (mô phỏng — dòng đầu nói rõ giữ quy tắc nào và bỏ qua gì). Hãy đọc kỹ ba chỗ: nó tìm được <em>3</em> trong 8 phát hiện; nó báo n6 là "OK" (sai, vì quy tắc mặc định đang cho qua); và nó báo n12 là <code>private</code> trong khi đó là máy ngoài Internet muốn nối CSDL. Một bộ kiểm sai còn nguy hiểm hơn không có bộ kiểm, vì nó cho bạn cảm giác an toàn:</p>
<pre><code class="language-bash">node report-network.mjs ./network.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo network-security-groups-overview (số priority nhỏ đi trước, sáu quy tắc mặc định) và private-endpoint-dns (vùng riêng chỉ có tác dụng với VNet đã liên kết)
Bỏ qua: NSG gắn ở NIC, ASG, service tag ngoài ba thẻ *, VirtualNetwork, Internet; bảng định tuyến, Azure Firewall, cờ peering, public IP của máy đích

== Phát hiện trong kế hoạch
[SUBNET_WITHOUT_NSG] labflow/snet-tmp: subnet thường không gắn NSG
[SUBNET_OUTSIDE_VNET] labflow/snet-batch: 10.21.0.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
[PAAS_PUBLIC_OPEN] labflowanh: có private endpoint nhưng đường công khai vẫn mở
3 phát hiện

== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?
OK       n1  internet -&gt; vm-web:443        cần allow     thực allow
OK       n2  internet -&gt; vm-app:3000       cần deny      thực deny
OK       n3  vm-web -&gt; vm-app:3000         cần allow     thực allow
OK       n4  vm-web -&gt; vm-db:5432          cần deny      thực deny
OK       n5  vm-app -&gt; vm-db:5432          cần allow     thực allow
OK       n6  vm-app -&gt; vm-web:8080         cần deny      thực deny
VI PHẠM  n7  vm-db -&gt; internet:443         cần deny      thực allow
OK       n8  hub-jump -&gt; vm-app:22         cần allow     thực allow
VI PHẠM  n9  internet -&gt; vm-app:22         cần deny      thực allow
OK       n10 vm-app -&gt; labflow-pg:5432     cần private   thực private
OK       n11 vm-app -&gt; labflowanh:443      cần private   thực private
VI PHẠM  n12 internet -&gt; labflow-pg:5432   cần deny      thực private
3 nhu cầu vi phạm

== Nếu thử một thay đổi (chỉ trong bộ nhớ)
gỡ allow-admin-any -&gt; hỏng: [n8]  được sửa: [n9]  phát hiện 3 -&gt; 3
gỡ allow-admin-any + thêm allow-ssh-from-hub -&gt; hỏng: []  được sửa: [n9]  phát hiện 3 -&gt; 3
thêm deny-vnet-in vào nsg-web -&gt; hỏng: []  được sửa: []  phát hiện 3 -&gt; 3
liên kết vùng blob với labflow -&gt; hỏng: []  được sửa: []  phát hiện 3 -&gt; 3</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi không viết quy tắc cho phép, nên bị chặn."</strong> Đó là thói quen từ security group của AWS, và là lý do bản khởi đầu báo n6 an toàn. Ở NSG, <code>AllowVNetInBound</code> (65000) cho mọi máy trong VNet gọi nhau ở mọi cổng, chừng nào bạn chưa ghi đè bằng quy tắc có số priority nhỏ hơn (ví dụ <code>deny-vnet-in</code> ở 4000). Cách tránh: với mọi subnet chứa thứ nhạy cảm, viết quy tắc Deny tường minh cho <code>VirtualNetwork</code>, rồi mới mở từng nguồn cần thiết bằng số priority nhỏ hơn.</p></div>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Chạy bộ kiểm, sửa một hàm, chạy lại. Kẹt thật mới mở gợi ý 1, rồi 2, rồi 3.</p>
<h4>Gợi ý 1 — hướng nghĩ</h4>
<p>Với <code>overlaps</code>: hai khoảng số nguyên <code>[start, end]</code> chồng nhau khi mỗi khoảng bắt đầu không muộn hơn lúc khoảng kia kết thúc; hàm <code>cidr</code> đã đổi chuỗi CIDR thành khoảng đó. Với <code>nsgDecision</code>: bảng quy tắc đầy đủ là của bạn <em>cộng</em> sáu mặc định của Azure; sắp theo priority, khớp đầu tiên thắng. Với <code>canReach</code>: hỏi "gói đi ra khỏi nguồn có bị chặn không?" trước khi hỏi "gói đi vào đích có bị chặn không?". Với <code>resolveName</code>: câu hỏi đầu tiên là "VNet này có được liên kết với vùng không?". Với <code>connect</code>: hai nhánh, một cho địa chỉ riêng và một cho địa chỉ công khai; nhánh công khai có thêm một điều kiện ở phía dịch vụ.</p>
<h4>Gợi ý 2 — cấu trúc</h4>
<p><code>planProblems</code>: một vòng qua từng VNet (subnet ngoài VNet, subnet không NSG, từng cặp subnet chồng nhau), một vòng qua <code>peerings</code> và <code>onPrem</code> (<code>ADDRESS_OVERLAP</code>), một vòng qua từng quy tắc của từng NSG (<code>MGMT_PORT_FROM_INTERNET</code>: nguồn rộng <em>và</em> dải cổng chứa 22 hoặc 3389 — hàm <code>portCovers</code> đã hiểu <code>*</code>, <code>20-30</code> và <code>3389,5985</code>), một vòng qua <code>services</code> (<code>PAAS_PUBLIC_OPEN</code>, <code>DNS_ZONE_NOT_LINKED</code>). Nguồn của một quy tắc có thể là <code>source</code> (một chuỗi) hoặc <code>sources</code> (mảng): hàm <code>sourcesOf</code> làm sẵn việc đó.</p>
<h4>Gợi ý 3 — gần lời giải</h4>
<p><code>overlaps</code> là hai dòng. <code>nsgDecision</code> sửa đúng một dòng: mảng quy tắc phải có <code>...DEFAULTS[direction]</code>. <code>canReach</code> thiếu một khối y hệt khối kiểm chiều vào, đổi <code>'Inbound'</code> thành <code>'Outbound'</code> và đổi subnet đích thành subnet nguồn. <code>resolveName</code>: điều kiện của nhánh riêng thêm <code>vnetName &amp;&amp; z.linkedVnets.includes(vnetName)</code>. <code>connect</code>: ở nhánh công khai, nếu <code>publicNetworkAccess</code> là <code>Disabled</code> thì trả <code>ok: false</code> ngay. <code>planProblems</code>: mảng nguồn rộng là <code>['*', 'Internet', '0.0.0.0/0']</code>; kiểm cổng bằng <code>portCovers</code>; liên kết DNS kiểm bằng <code>linkedVnets.includes</code> cho <em>từng</em> VNet trong <code>clients</code>. Lời giải đầy đủ ở cuối bài.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo private endpoint xong là "đã riêng".</strong> Bản vẽ này có <code>labflowanh</code>: private endpoint có đủ, nhưng <code>publicNetworkAccess</code> vẫn là <code>Enabled</code> và vùng DNS mới liên kết với <code>hub</code>. Kết quả: từ <code>vm-app</code>, tên vẫn ra địa chỉ công khai và mọi thứ vẫn chạy — chỉ là chạy qua Internet. Không có lỗi nào để bạn thấy; chỉ <code>needsReport</code> nói n11 là <code>public</code> chứ không phải <code>private</code>. Đó là loại sai lệch yên lặng mà bộ kiểm sinh ra để bắt.</p></div>

<h3>Báo cáo trên lời giải: ba nhu cầu vi phạm, tám phát hiện</h3>
<p>Khi sáu hàm đã đúng, bộ kiểm báo 38/38 (chạy thật với tệp lời giải <code>network.solution.mjs</code>, xem cuối bài). Đây là báo cáo trên chính bản vẽ gốc (mô phỏng). Đọc ba cụm: "8 phát hiện" (đúng bảy mã, <code>ADDRESS_OVERLAP</code> hai lần), ba nhu cầu <em>vi phạm</em>, và bốn dòng "nếu thử một thay đổi":</p>
<pre><code class="language-bash">node report-network.mjs ./network.solution.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo network-security-groups-overview (số priority nhỏ đi trước, sáu quy tắc mặc định) và private-endpoint-dns (vùng riêng chỉ có tác dụng với VNet đã liên kết)
Bỏ qua: NSG gắn ở NIC, ASG, service tag ngoài ba thẻ *, VirtualNetwork, Internet; bảng định tuyến, Azure Firewall, cờ peering, public IP của máy đích

== Phát hiện trong kế hoạch
[SUBNET_WITHOUT_NSG] labflow/snet-tmp: subnet thường không gắn NSG
[SUBNET_OUTSIDE_VNET] labflow/snet-batch: 10.21.0.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
[SUBNET_OVERLAP] labflow/snet-pe+snet-tmp: 10.20.4.0/24 và 10.20.4.128/25 chồng nhau
[ADDRESS_OVERLAP] labflow&lt;-&gt;sandbox: hai VNet peering có không gian địa chỉ chồng nhau
[ADDRESS_OVERLAP] onPrem Khach-Nagoya: dải 10.20.200.0/24 của khách chồng với một VNet
[MGMT_PORT_FROM_INTERNET] nsg-app/allow-admin-any: cho cổng quản trị (22/3389) từ nguồn "*" — mở ra Internet
[PAAS_PUBLIC_OPEN] labflowanh: có private endpoint nhưng đường công khai vẫn mở
[DNS_ZONE_NOT_LINKED] labflowanh/labflow: vùng privatelink.blob.core.windows.net chưa liên kết với VNet labflow: tên vẫn ra địa chỉ công khai
8 phát hiện

== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?
OK       n1  internet -&gt; vm-web:443        cần allow     thực allow
OK       n2  internet -&gt; vm-app:3000       cần deny      thực deny
OK       n3  vm-web -&gt; vm-app:3000         cần allow     thực allow
OK       n4  vm-web -&gt; vm-db:5432          cần deny      thực deny
OK       n5  vm-app -&gt; vm-db:5432          cần allow     thực allow
VI PHẠM  n6  vm-app -&gt; vm-web:8080         cần deny      thực allow
OK       n7  vm-db -&gt; internet:443         cần deny      thực deny
OK       n8  hub-jump -&gt; vm-app:22         cần allow     thực allow
VI PHẠM  n9  internet -&gt; vm-app:22         cần deny      thực allow
OK       n10 vm-app -&gt; labflow-pg:5432     cần private   thực private
VI PHẠM  n11 vm-app -&gt; labflowanh:443      cần private   thực public
OK       n12 internet -&gt; labflow-pg:5432   cần deny      thực deny
3 nhu cầu vi phạm

== Nếu thử một thay đổi (chỉ trong bộ nhớ)
gỡ allow-admin-any -&gt; hỏng: [n8]  được sửa: [n9]  phát hiện 8 -&gt; 7
gỡ allow-admin-any + thêm allow-ssh-from-hub -&gt; hỏng: []  được sửa: [n9]  phát hiện 8 -&gt; 7
thêm deny-vnet-in vào nsg-web -&gt; hỏng: []  được sửa: [n6]  phát hiện 8 -&gt; 8
liên kết vùng blob với labflow -&gt; hỏng: []  được sửa: [n11]  phát hiện 8 -&gt; 7</div>
<p>Hai dòng what-if đầu đáng ngẫm. Chỉ <em>gỡ</em> <code>allow-admin-any</code> thì n9 (Internet vào cổng 22) được sửa, nhưng n8 (máy nhảy ở hub vào cổng 22) hỏng, vì quy tắc rộng đang là thứ duy nhất cho nó qua. Gỡ <em>và thêm</em> <code>allow-ssh-from-hub</code> (nguồn <code>10.10.1.0/24</code>, cổng 22) thì sửa n9 mà không hỏng gì. Đó là cách làm việc thật: thử trong bộ nhớ trước, rồi mới đổi thật.</p>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Trước khi tạo gì, mở ngân sách đã đặt ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> và nhìn người nhận cảnh báo. Phần này tạo: một resource group, một VNet với hai subnet, hai NSG và vài quy tắc. Không máy ảo, không private endpoint, nên không có tài nguyên chạy tính tiền theo giờ; giá và hạn mức tài khoản miễn phí đổi theo thời gian, nên kiểm trang <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">free services</a> chứ đừng tin con số nào bạn nhớ.</p>
<p>Trước hết, hỏi chính Azure CLI về mấy tham số sẽ dùng (chạy thật ở máy soạn, chỉ <code>--help</code>, không đăng nhập). Ghi nhớ hai điều. Thứ nhất, priority hợp lệ từ 100 đến 4096 và số nhỏ thắng. Thứ hai, <code>--destination-port-ranges</code> có giá trị mặc định là <code>['80']</code>: quên tham số này thì quy tắc của bạn nhắm vào cổng 80, không phải "mọi cổng", và cũng không phải cổng bạn đang nghĩ tới:</p>
<div class="out">azure-cli 2.93.0

$ az network nsg rule create --help
    --priority          [Required] : Priority of the rule. The value can be between 100 and 4096.
                                     The priority number must be unique for each rule in the
                                     collection. The lower the priority number, the higher the
                                     priority of the rule.
    --source-address-prefixes      : Space-separated list of CIDR prefixes or IP ranges.
                                     Alternatively, specify ONE of 'VirtualNetwork',
                                     'AzureLoadBalancer', 'Internet' or '*' to match all IPs.
                                     Besides, it also supports all available Service Tags like
                                     'ApiManagement', 'SqlManagement', 'AzureMonitor', etc.  Support
    --destination-port-ranges      : Space-separated list of ports or port ranges between 0-65535.
                                     Use '*' to match all ports.  Support shorthand-syntax, json-
                                     file and yaml-file. Try "??" to show more.  Default: ['80'].

$ az network vnet subnet update --help
    --network-security-group --nsg                                 : Name or ID of a network
                                                                     security group (NSG). Use null
                                                                     to detach it.

$ az network nsg list --help
    --resource-group -g : Name of resource group. You can configure the default group using &#96;az
                          configure --defaults group=&lt;name&gt;&#96;.

$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.
</div>
<p>Lưu thành <code>lab-3.sh</code> (<code>chmod +x lab-3.sh</code>; trên Windows chạy trong Git Bash hoặc WSL). Cần đã <code>az login</code> vào subscription cá nhân của bạn. Script tạo quy tắc đúng, rồi <em>cố ý</em> tạo một quy tắc cổng 22 từ mọi nơi để bộ kiểm bắt, sau đó sửa và kiểm lại:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3 — Phần B: dựng VNet + NSG thật, xuất NSG ra JSON, để audit-real-nsg.mjs đọc. Chạy: ./lab-3.sh &lt;hậu-tố-ngắn&gt;
# Không tạo máy ảo, không tạo private endpoint ⇒ không có tài nguyên chạy tính tiền theo giờ (vẫn kiểm trang giá chính thức).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-3.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-net-lab3-$suffix"
vnet="vnet-labflow-$suffix"
loc=southeastasia
tags=(owner=cuong env=lab cost=labflow-lab)

az group create --name "$rg" --location "$loc" --tags "&#36;{tags[@]}"
az network vnet create --resource-group "$rg" --name "$vnet" --location "$loc" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-app --subnet-prefixes 10.20.2.0/24 --tags "&#36;{tags[@]}"
az network vnet subnet create --resource-group "$rg" --vnet-name "$vnet" --name snet-data --address-prefixes 10.20.3.0/24

for n in app data; do
  az network nsg create --resource-group "$rg" --name "nsg-$n" --location "$loc" --tags "&#36;{tags[@]}"
  az network vnet subnet update --resource-group "$rg" --vnet-name "$vnet" --name "snet-$n" --network-security-group "nsg-$n"
done

# Quy tắc đúng: app nhận 3000 từ subnet web; data nhận 5432 từ subnet app; chặn phần còn lại của VNet
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-api-from-web &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.1.0/24 --destination-port-ranges 3000
az network nsg rule create --resource-group "$rg" --nsg-name nsg-data --name allow-pg-from-app &#92;
  --priority 100 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.20.2.0/24 --destination-port-ranges 5432
for n in app data; do
  az network nsg rule create --resource-group "$rg" --nsg-name "nsg-$n" --name deny-vnet-in &#92;
    --priority 4000 --direction Inbound --access Deny --protocol '*' &#92;
    --source-address-prefixes VirtualNetwork --destination-port-ranges '*'
done

# Cố ý tạo MỘT quy tắc sai để chứng kiến bộ kiểm bắt nó (cổng 22 từ mọi nơi)
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-ssh-any &#92;
  --priority 200 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes '*' --destination-port-ranges 22

az network nsg list --resource-group "$rg" --output json &gt; nsg-real.json
# Chạy sau khi network.mjs CỦA BẠN đã đủ sáu hàm. Chưa xong Phần A? Đổi ./network.mjs thành ./network.solution.mjs (bản khởi đầu cho 0 phát hiện).
node audit-real-nsg.mjs nsg-real.json ./network.mjs || echo "(audit thoát mã khác 0 vì có phát hiện — đúng như mong đợi ở bước này)"

# Sửa: bỏ quy tắc rộng, thêm quy tắc hẹp từ subnet quản trị rồi kiểm lại
az network nsg rule delete --resource-group "$rg" --nsg-name nsg-app --name allow-ssh-any
az network nsg rule create --resource-group "$rg" --nsg-name nsg-app --name allow-ssh-from-hub &#92;
  --priority 110 --direction Inbound --access Allow --protocol Tcp &#92;
  --source-address-prefixes 10.10.1.0/24 --destination-port-ranges 22
az network nsg list --resource-group "$rg" --output json &gt; nsg-real.json
node audit-real-nsg.mjs nsg-real.json ./network.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> chạy <code>./lab-3.sh cuong01</code> (đổi hậu tố của bạn: vài ký tự thường hoặc số). Mỗi lệnh <code>az … create</code> in một khối JSON mô tả thứ vừa tạo. Lần xuất đầu (<code>nsg-real.json</code>) có quy tắc <code>allow-ssh-any</code>, và <code>audit-real-nsg.mjs</code> (chạy với <code>./network.mjs</code> <em>của bạn</em>, nên chỉ làm sau khi Phần A đã đủ sáu hàm; nếu chưa, đổi <code>./network.mjs</code> thành <code>./network.solution.mjs</code> trong script, vì bản khởi đầu cho "0 phát hiện" như ở mục bên dưới) in một phát hiện <code>MGMT_PORT_FROM_INTERNET</code> ở <code>nsg-app/allow-ssh-any</code>, kết thúc với mã thoát khác 0 (script có <code>|| echo …</code> để không dừng). Sau khi xoá quy tắc đó và thêm <code>allow-ssh-from-hub</code>, lần xuất thứ hai cho "0 phát hiện". Vào portal, mở <code>nsg-app</code> → Inbound security rules để đối chiếu bằng mắt: bên cạnh quy tắc của bạn là ba quy tắc mặc định (65000, 65001, 65500). <strong>Đạt khi:</strong> bạn thấy đúng một phát hiện ở lần xuất đầu và không phát hiện nào ở lần xuất sau; và <code>nsg-real.json</code> không được đưa vào kho mã.</p></div>
<p>Script xuất NSG bằng <code>az network nsg list … --output json</code>, rồi <code>audit-real-nsg.mjs</code> đổi định dạng của <code>az</code> (<code>sourceAddressPrefix</code> hoặc <code>sourceAddressPrefixes</code>, <code>destinationPortRange</code> hoặc <code>destinationPortRanges</code>) sang dạng quy tắc của <code>network.mjs</code> và chạy đúng luật <code>MGMT_PORT_FROM_INTERNET</code> của bạn. Vì máy soạn không có tài khoản, đây là chạy trên <code>nsg-real.sample.json</code>: một mẫu <em>viết tay</em> theo hình dạng đầu ra của <code>az network nsg list</code>, không phải đầu ra thật của tài khoản nào. Nó có quy tắc cổng 22 từ <code>*</code> và một quy tắc cổng 3389 từ <code>Internet</code> viết kiểu mảng (<code>["3389", "5985"]</code>):</p>
<pre><code class="language-bash">node audit-real-nsg.mjs nsg-real.sample.json ./network.solution.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp luật MGMT_PORT_FROM_INTERNET của network.mjs
NSG đọc được: 2, quy tắc: 5
[MGMT_PORT_FROM_INTERNET] nsg-app/allow-ssh-any: cho cổng quản trị (22/3389) từ nguồn "*" — mở ra Internet
[MGMT_PORT_FROM_INTERNET] nsg-app/allow-rdp-net: cho cổng quản trị (22/3389) từ nguồn "Internet" — mở ra Internet
2 phát hiện
exit 1</div>
<p>Cùng tệp mẫu, nhưng chạy với bản khởi đầu (chạy thật). Nó chỉ nhận ra nguồn là chữ <code>Internet</code> và cổng đúng bằng "22" hoặc "3389": cả hai quy tắc thoát lưới. "0 phát hiện" nghe như tin tốt và là tin xấu:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp luật MGMT_PORT_FROM_INTERNET của network.mjs
NSG đọc được: 2, quy tắc: 5
0 phát hiện
exit 0</div>
<p>Cũng nên kiểm cú pháp script. <code>shellcheck</code> không phát hiện chuyện sai về Azure, chỉ phát hiện lỗi viết Bash; nhưng một script dọn dẹp viết ẩu còn nguy hiểm hơn một script dựng viết ẩu (chạy thật):</p>
<div class="out">shellcheck 0.11.0 lab-3.sh lab-3-down.sh
exit 0</div>

<h3>🛠 Mốc dự án 3 — nộp bản vẽ mạng của đề tài bạn</h3>
<p>Sản phẩm nộp là kho LabFlow (hoặc đề tài bạn đã đăng ký) có <code>moc3.yml</code> cạnh các thẻ <code>moc0.yml</code>, <code>moc1.yml</code>, <code>moc2.yml</code>. Thẻ trả lời: VNet dùng dải nào; có những subnet nào, mỗi cái gắn NSG nào và để làm gì; cửa vào là gì và vì sao chọn cái đó (bài 3.3: chọn cái nhỏ nhất đủ dùng); quản trị máy bằng cách nào mà không mở cổng 22 ra Internet; dịch vụ dữ liệu nào đi qua private endpoint và đã đóng cửa công khai chưa; mạng của khách (nếu có) có chồng địa chỉ không; dọn bằng lệnh nào. Bộ kiểm dùng chính <code>overlaps</code> và <code>planProblems</code> của Phần A, nên Mốc 3 chỉ qua khi Phần A đúng.</p>
<table>
<thead><tr><th>Đề tài</th><th>Điều cần nghĩ tới khi vẽ mạng (ngoài các dòng chung)</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>cổng nhận dữ liệu cảm biến IoT vào (TCP, không phải HTTP) khác với web; CSDL và nơi lưu ảnh đi đường riêng</td></tr>
<tr><td>Thư viện</td><td>kho ảnh bìa sách chỉ cần web đọc; CSDL không có lý do nào để mở ra Internet</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>cổng thanh toán gọi ra ngoài: chiều RA của subnet app cần được mở có chủ đích; cửa vào có WAF hay không, và vì sao</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>bộ chấm chạy mã lạ của sinh viên: tách subnet riêng và chặn chiều ra của nó, để mã đó không gọi được CSDL hay Internet</td></tr>
<tr><td>Đồ án SWP391 của nhóm / đề tài tự chọn</td><td>tự liệt kê; hỏi nhóm trước khi ghi bất cứ thứ gì vào kho</td></tr>
</tbody>
</table>
<p>Đây là thẻ chưa hoàn thành, điền vào chỗ trống (lưu thành <code>moc3.yml</code>):</p>
<pre><code class="language-yaml">topic: LabFlow
vnet: { name: "", space: [] }
subnets: []
entry: { type: "", why: "" }
admin: { sshFromInternet: true, via: none }
paas: []
customerNetworks: []
cleanup: ""</code></pre>
<p>Một bản đã điền để thấy hình dạng. Lưu thành <code>moc3.example.yml</code>. Tên trong đó là giả — đừng chép nguyên vào thẻ của bạn. Chú ý các chuỗi có dấu phẩy phải đặt trong nháy kép, vì trong YAML dạng <code>{ … }</code> dấu phẩy tách trường:</p>
<pre><code class="language-yaml">topic: LabFlow
vnet: { name: vnet-labflow, space: [10.20.0.0/16] }
subnets:
  - { name: snet-agw, cidr: 10.20.5.0/24, nsg: nsg-agw, purpose: dedicated subnet of the Application Gateway }
  - { name: snet-web, cidr: 10.20.1.0/24, nsg: nsg-web, purpose: web servers behind the Application Gateway }
  - { name: snet-app, cidr: 10.20.2.0/24, nsg: nsg-app, purpose: API and background workers }
  - { name: snet-data, cidr: 10.20.3.0/24, nsg: nsg-data, purpose: database clients and jobs }
  - { name: snet-pe, cidr: 10.20.4.0/24, nsg: none, special: private-endpoints, purpose: private endpoints of PostgreSQL and Storage }
  - { name: AzureBastionSubnet, cidr: 10.20.254.0/26, nsg: none, special: bastion, purpose: reserved name for Bastion, nothing else lives here }
entry: { type: application-gateway, why: "HTTP only, one region, and we want a WAF in front of the API" }
admin: { sshFromInternet: false, via: bastion }
paas:
  - { name: labflow-pg, kind: postgres, privateEndpoint: true, publicAccess: disabled, zone: privatelink.postgres.database.azure.com, linkedVnets: [vnet-labflow] }
  - { name: labflowanh, kind: storage, privateEndpoint: true, publicAccess: disabled, zone: privatelink.blob.core.windows.net, linkedVnets: [vnet-labflow] }
customerNetworks:
  - { name: Khach-Osaka, prefixes: [192.168.50.0/24] }
cleanup: az group delete --name rg-labflow-net-lab3 --yes --no-wait</code></pre>
<p>Bộ kiểm <code>check-moc3.mjs</code> (quy ước của khoá, không phải công cụ Azure). Nó đọc thẻ bằng <code>js-yaml</code>, kiểm cấu trúc, rồi dựng một "kế hoạch tổng hợp" từ thẻ và đưa cho <code>planProblems</code> của bạn:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc3.mjs [card] [network file]
const [cardFile = 'moc3.yml', file = './network.mjs'] = process.argv.slice(2);
const { planProblems } = await import(pathToFileURL(resolve(file)));
const text = readFileSync(cardFile, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };
const isCidr = (s) =&gt; /^(&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;/&#92;d{1,2}$/.test(String(s));
const ENTRIES = ['none', 'app-service-default', 'load-balancer', 'application-gateway', 'front-door'];

// 1. VNet và subnet
const vnet = card.vnet ?? {};
need(vnet.name &amp;&amp; Array.isArray(vnet.space) &amp;&amp; vnet.space.length &gt;= 1 &amp;&amp; vnet.space.every(isCidr), 'vnet: cần name và space (danh sách CIDR, ví dụ 10.20.0.0/16)');
const subnets = card.subnets ?? [];
need(subnets.length &gt;= 3, 'subnets: cần ít nhất 3 subnet (có ' + subnets.length + ')');
for (const s of subnets) {
  need(isCidr(s.cidr) &amp;&amp; Number(String(s.cidr).split('/')[1]) &lt;= 29, 'subnet ' + s.name + ': cidr hợp lệ và không nhỏ hơn /29');
  need(s.nsg === 'none' ? Boolean(s.special) : Boolean(s.nsg), 'subnet ' + s.name + ': ghi tên nsg, hoặc nsg: none kèm special (private-endpoints | bastion | gateway)');
  need(String(s.purpose ?? '').trim().length &gt;= 15, 'subnet ' + s.name + ': purpose quá ngắn');
}

// 2. cửa vào và cửa quản trị
need(ENTRIES.includes(card.entry?.type), 'entry.type: chọn một trong ' + ENTRIES.join(', '));
need(String(card.entry?.why ?? '').trim().length &gt;= 20, 'entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)');
need(card.admin?.sshFromInternet === false, 'admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)');
need(['bastion', 'private-network', 'none'].includes(card.admin?.via), 'admin.via: bastion, private-network hoặc none');

// 3. PaaS: đóng đường công khai và DNS riêng
const paas = card.paas ?? [];
for (const p of paas) {
  need(p.privateEndpoint === true, 'paas ' + p.name + ': dịch vụ dữ liệu cần private endpoint (privateEndpoint: true)');
  need(p.publicAccess === 'disabled', 'paas ' + p.name + ': publicAccess phải là disabled (tạo private endpoint không tự đóng đường công khai)');
}

// 4. dùng lại luật Phần A trên kế hoạch tổng hợp từ thẻ
const subnetMap = Object.fromEntries(subnets.map((s) =&gt; [s.name, { cidr: s.cidr, nsg: s.nsg === 'none' ? null : s.nsg, special: s.special }]));
const plan = {
  vnets: { [vnet.name ?? 'vnet']: { space: vnet.space ?? [], subnets: subnetMap } },
  peerings: [], onPrem: card.customerNetworks ?? [], nsgs: {},
  services: Object.fromEntries(paas.map((p) =&gt; [p.name, {
    zone: p.zone, publicNetworkAccess: p.publicAccess === 'disabled' ? 'Disabled' : 'Enabled',
    privateEndpoint: p.privateEndpoint ? { vnet: vnet.name, subnet: 'snet-pe', ip: '10.0.0.4' } : null, clients: [vnet.name],
  }])),
  privateDnsZones: Object.fromEntries(paas.map((p) =&gt; [p.zone, { linkedVnets: p.linkedVnets ?? [], records: {} }])),
};
if (vnet.name &amp;&amp; (vnet.space ?? []).every(isCidr) &amp;&amp; subnets.every((s) =&gt; isCidr(s.cidr)) &amp;&amp; (card.customerNetworks ?? []).every((c) =&gt; c.prefixes.every(isCidr))) {
  for (const p of planProblems(plan)) errors.push('luật Phần A [' + p.code + '] ' + p.subject + ': ' + p.text);
}

// 5. dọn dẹp và riêng tư
need(/az group delete/.test(card.cleanup ?? ''), 'cleanup: ghi lệnh az group delete');
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log('kiểm ' + cardFile);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? 'CHƯA ĐẠT: ' + errors.length + ' lỗi' : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Thẻ trống thì phải đỏ (chạy thật):</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.yml ./network.solution.mjs</code></pre>
<div class="out">kiểm moc3.yml
  - vnet: cần name và space (danh sách CIDR, ví dụ 10.20.0.0/16)
  - subnets: cần ít nhất 3 subnet (có 0)
  - entry.type: chọn một trong none, app-service-default, load-balancer, application-gateway, front-door
  - entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)
  - admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 6 lỗi
exit 1</div>
<p>Thẻ mẫu qua khi Phần A đúng (chạy với tệp lời giải; chạy với bản khởi đầu cũng qua, vì thẻ mẫu đúng và bản khởi đầu chỉ <em>bỏ sót</em> lỗi chứ không bịa lỗi):</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.example.yml ./network.solution.mjs</code></pre>
<div class="out">kiểm moc3.example.yml
ĐẠT
exit 0</div>
<p>Điểm khác biệt hiện ra khi thẻ có lỗi. Đây là <code>moc3.bad.yml</code>: subnet app dùng <code>10.20.0.0/17</code> (nuốt cả subnet web), subnet data ở <code>10.30.3.0/24</code> ngoài VNet và không NSG, <code>sshFromInternet: true</code>, lý do chọn cửa vào chỉ có hai chữ, dịch vụ chưa đóng cửa công khai và DNS liên kết nhầm VNet, mạng khách chồng địa chỉ, và không có lệnh dọn. Với bản lời giải, bộ kiểm bắt cả mười một lỗi:</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.bad.yml ./network.solution.mjs</code></pre>
<div class="out">kiểm moc3.bad.yml
  - subnet snet-data: ghi tên nsg, hoặc nsg: none kèm special (private-endpoints | bastion | gateway)
  - entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)
  - admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)
  - paas labflow-pg: publicAccess phải là disabled (tạo private endpoint không tự đóng đường công khai)
  - luật Phần A [SUBNET_OUTSIDE_VNET] vnet-labflow/snet-data: 10.30.3.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
  - luật Phần A [SUBNET_WITHOUT_NSG] vnet-labflow/snet-data: subnet thường không gắn NSG
  - luật Phần A [SUBNET_OVERLAP] vnet-labflow/snet-web+snet-app: 10.20.1.0/24 và 10.20.0.0/17 chồng nhau
  - luật Phần A [ADDRESS_OVERLAP] onPrem Khach-Nagoya: dải 10.20.200.0/24 của khách chồng với một VNet
  - luật Phần A [PAAS_PUBLIC_OPEN] labflow-pg: có private endpoint nhưng đường công khai vẫn mở
  - luật Phần A [DNS_ZONE_NOT_LINKED] labflow-pg/vnet-labflow: vùng privatelink.postgres.database.azure.com chưa liên kết với VNet vnet-labflow: tên vẫn ra địa chỉ công khai
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 11 lỗi
exit 1</div>
<p>Với bản khởi đầu, vẫn đỏ, nhưng thiếu ba dòng "luật Phần A" (subnet chồng nhau, mạng khách chồng địa chỉ, và liên kết DNS) — những lỗi mà các hàm sai không thấy. Đó là lý do Mốc 3 không "gian lận" được bằng cách chỉ điền YAML:</p>
<pre><code class="language-bash">node check-moc3.mjs moc3.bad.yml ./network.mjs</code></pre>
<div class="out">kiểm moc3.bad.yml
  - subnet snet-data: ghi tên nsg, hoặc nsg: none kèm special (private-endpoints | bastion | gateway)
  - entry.why: giải thích vì sao chọn (&gt;= 20 ký tự)
  - admin.sshFromInternet: phải là false (vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet)
  - paas labflow-pg: publicAccess phải là disabled (tạo private endpoint không tự đóng đường công khai)
  - luật Phần A [SUBNET_OUTSIDE_VNET] vnet-labflow/snet-data: 10.30.3.0/24 nằm ngoài không gian địa chỉ 10.20.0.0/16 của VNet
  - luật Phần A [SUBNET_WITHOUT_NSG] vnet-labflow/snet-data: subnet thường không gắn NSG
  - luật Phần A [PAAS_PUBLIC_OPEN] labflow-pg: có private endpoint nhưng đường công khai vẫn mở
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 8 lỗi
exit 1</div>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Các lab trước đã đặt pipeline chạy các bộ kiểm của chúng (nếu bạn chưa làm Phần C của các lab đó, cứ tạo tệp mới với những bước bạn đã có). Thêm hai bước cho lab này, cạnh các bước cũ. Đây là <code>azure-pipelines.yml</code> đầy đủ (cú pháp đã được <code>js-yaml</code> đọc lại ở dưới, nhưng pipeline chưa chạy trên Azure DevOps trong bài này; cần tổ chức của bạn từ bài 0.1):</p>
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
  - script: node check.mjs ./audit.mjs
    displayName: Lab 0 rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card
  - script: node check-foundation.mjs ./foundation.mjs
    displayName: Lab 1 rules
  - script: node check-moc1.mjs moc1.yml
    displayName: Milestone 1 card
  - script: node check-access.mjs ./access.mjs
    displayName: Lab 2 rules
  - script: node check-moc2.mjs moc2.yml
    displayName: Milestone 2 card
  - script: node check-network.mjs ./network.mjs
    displayName: Lab 3 rules
  - script: node check-moc3.mjs moc3.yml ./network.mjs
    displayName: Milestone 3 card</code></pre>
<p>Kiểm cấu trúc bằng <code>js-yaml</code> (chạy thật; đây chỉ chứng minh YAML đúng cú pháp, không chứng minh Azure DevOps chấp nhận nó):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci  (Install js-yaml from the lock file)
step 3: node check.mjs ./audit.mjs  (Lab 0 rules)
step 4: node check-moc0.mjs moc0.yml  (Milestone 0 card)
step 5: node check-foundation.mjs ./foundation.mjs  (Lab 1 rules)
step 6: node check-moc1.mjs moc1.yml  (Milestone 1 card)
step 7: node check-access.mjs ./access.mjs  (Lab 2 rules)
step 8: node check-moc2.mjs moc2.yml  (Milestone 2 card)
step 9: node check-network.mjs ./network.mjs  (Lab 3 rules)
step 10: node check-moc3.mjs moc3.yml ./network.mjs  (Milestone 3 card)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> sau khi đẩy lên kho và chạy pipeline, mỗi bước <code>displayName</code> ở trên hiện một dòng xanh; hai bước mới là "Lab 3 rules" và "Milestone 3 card". Nếu bạn nộp <code>network.mjs</code> chưa sửa, bước "Lab 3 rules" đỏ và log in các dòng <code>FAIL</code> như ở trên. <strong>Đạt khi:</strong> pipeline xanh ở cả hai bước mới, hoặc bạn ghi vào thẻ lý do chưa chạy được (ví dụ tổ chức mới có thể chưa được cấp quyền chạy agent do Microsoft host — kiểm trang chính thức của Azure DevOps trước khi suy ra).</p></div>

<h3>Dọn dẹp và đóng Mốc 3</h3>
<p>Mọi thứ của Phần B nằm trong một resource group, nên dọn bằng một lệnh. Lưu thành <code>lab-3-down.sh</code> (đã qua <code>shellcheck</code> ở trên):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 3 — dọn: xoá cả resource group của lab (mọi thứ trong đó đi theo), rồi kiểm đã mất chưa.
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-3-down.sh &lt;hậu-tố đã dùng ở lab-3.sh&gt;}"
rg="rg-labflow-net-lab3-$suffix"
az group delete --name "$rg" --yes --no-wait
echo "Đã gửi lệnh xoá $rg. Vài phút sau chạy: az group exists --name $rg (cần thấy false)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> script in một dòng nhắc; vài phút sau, <code>az group exists --name rg-labflow-net-lab3-cuong01</code> (thay hậu tố của bạn) in <code>false</code>. <strong>Đạt khi:</strong> lệnh kiểm in <code>false</code> <em>và</em> trong portal, mục Cost Management không còn dịch vụ nào của lab. Xoá luôn <code>nsg-real.json</code> khỏi thư mục làm việc nếu bạn từng <code>git add</code> nó nhầm.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td>Yêu cầu 1–2: <code>overlaps</code> (lồng nhau, liền kề, một địa chỉ) và <code>nsgDecision</code> (priority nhỏ trước, sáu mặc định)</td><td>1,5</td><td>mười một phép thử đầu của <code>check-network.mjs</code> xanh</td></tr>
<tr><td>Yêu cầu 3: <code>canReach</code> qua cả hai chiều và đúng với peering</td><td>1,5</td><td>năm phép thử "reach" xanh</td></tr>
<tr><td>Yêu cầu 4–5: <code>resolveName</code>, <code>connect</code> (tên, đường, cửa)</td><td>2</td><td>tám phép thử "dns" và "connect" xanh</td></tr>
<tr><td>Yêu cầu 6: <code>planProblems</code> bắt đủ bảy mã, không báo nhầm</td><td>2</td><td>chín phép thử "problems" xanh (kể cả "đúng 8 phát hiện"); năm phép thử "needs" và "what-if" cuối chỉ xanh khi cả sáu hàm đúng</td></tr>
<tr><td>Phần B: NSG thật, một lần bắt được quy tắc sai, một lần sạch; không commit <code>nsg-real.json</code></td><td>1</td><td>mô tả trong thẻ + <code>git status</code></td></tr>
<tr><td>Mốc 3: <code>moc3.yml</code> của đề tài bạn qua <code>check-moc3.mjs</code>; mỗi dòng <code>why</code> và <code>purpose</code> nói được lý do thật</td><td>2</td><td>"ĐẠT" + mentor đọc ba dòng giải thích</td></tr>
<tr><td>Dọn đủ resource group và pipeline hoặc lý do ghi rõ</td><td>0 (trừ 1 nếu chưa dọn)</td><td>lệnh <code>az group exists</code> in <code>false</code></td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm mã <code>SENSITIVE_PORT_OPEN_TO_VNET</code>: nsg của subnet data không có quy tắc <code>Deny</code> cho <code>VirtualNetwork</code> ở priority nhỏ hơn 65000 — tức là bạn đang dựa vào <code>AllowVNetInBound</code>. Sửa <code>network-plan.json</code> để thêm một lần xuất hiện, viết phép thử, rồi chạy lại cả hai chiều.</li>
<li>Dạy bộ kiểm về NSG gắn ở NIC: thêm trường <code>nicNsg</code> cho endpoint, và sửa <code>canReach</code> theo thứ tự của bài 3.1 (chiều vào: NSG subnet rồi NSG NIC; chiều ra: NSG NIC rồi NSG subnet). Giữ mọi phép thử cũ xanh.</li>
<li>Thêm nhu cầu <code>kind: "service"</code> cho <code>hub-jump</code> vào <code>labflowanh</code> (cổng 443) và dự đoán kết quả <em>trước khi chạy</em>: vùng blob đang liên kết với hub nên tên ra <code>10.20.4.5</code>, và máy hub phải đi tới đó qua peering. Với <code>network-plan.json</code> hiện tại, <code>connect</code> sẽ trả <code>ok: true, path: "private"</code> (bạn có thể chạy để kiểm chứng). Hãy giải thích: vì sao gói <em>không</em> bị chặn, dù <code>deny-vnet-in</code> có ở <code>nsg-app</code> và <code>nsg-data</code>? (Gợi ý: <code>nsg-hub</code> rỗng thì chiều ra được <code>AllowVnetOutBound</code> cho qua; còn <code>snet-pe</code> là subnet <code>special</code> nên mô phỏng bỏ qua NSG.) Rồi nâng cấp: gắn một <code>nsg-pe</code> có quy tắc <code>deny-vnet-in</code> cho <code>snet-pe</code> (đổi <code>nsg: null</code>, bỏ miễn trừ trong mô phỏng), chạy lại và chỉ ra quy tắc nào chặn. Ngoài đời, nhớ rằng NSG chỉ lọc private endpoint khi đã bật network policy trên subnet (xem bài 3.2).</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần thứ này</h3>
<p>Ở cuongthai.com, "mạng" là: Cloudflare → nginx → Docker Compose trên một VPS, với PostgreSQL và Redis nằm cùng máy với ứng dụng. Việc quyết định thứ gì lộ ra ngoài nằm trong cấu hình Compose và nginx của bạn, và bạn tự rà bằng mắt. Có một "nhu cầu" mà bạn đã tự biến thành bộ kiểm: smoke-test sau deploy (từ sự cố 02/07/2026, khi một bản build dựng dở không gắn route <code>/api/v1/gifs</code> và trả 404) gọi các route GET cốt lõi và coi 404 là deploy hỏng. <code>needsReport</code> của lab này cùng loại: một danh sách "việc phải được, việc phải bị chặn", chạy lại sau mỗi thay đổi. Khác nhau ở chỗ smoke-test chạy <em>sau</em> khi đổi, còn bộ kiểm bản vẽ chạy <em>trước</em> khi ai tạo gì.</p>
<p>Khi nào chưa cần: một người, một VPS, vài container thì VNet, NSG và private endpoint là thừa; thứ đáng làm là khoá SSH tốt, chỉ publish cổng nginx, và không để CSDL lắng nghe ra ngoài. Khi nào đáng dùng: có từ hai môi trường (dev và prod) cần tách bạch, dịch vụ dữ liệu là PaaS không có "cổng nội bộ" như cổng Compose, khách hàng đòi chứng minh CSDL không ra Internet, hoặc có nhiều người cùng sửa mạng. Đó là thế giới của dự án outsourcing, nên bạn học cách đọc và kiểm bản vẽ mạng ngay từ lúc còn thực tập.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mạng nằm trong mã, đi qua pull request.</strong> Đổi NSG hay peering là một thay đổi trong tệp Bicep hoặc Terraform (chương 10), có người duyệt, có pipeline chạy bộ kiểm và <code>what-if</code> trước khi áp. Một tệp kế hoạch mạng nằm trong kho là loại bằng chứng truy vết mà khách hàng outsourcing hay hỏi.</li>
<li><strong>Intern thường nhận Reader hoặc Contributor ở <em>một resource group</em> của tenant khách hàng.</strong> Tuần đầu, việc hữu ích là <em>đọc</em> mạng: liệt kê NSG và quy tắc, đối chiếu với tài liệu mạng của dự án, và hỏi lead qua work item khi thấy điều lạ, thay vì tự sửa quy tắc trên môi trường thật.</li>
<li><strong>Quy hoạch dải địa chỉ là việc của cả tổ chức.</strong> Dải của các VNet, các văn phòng và mạng khách được ghi ở một bảng chung, vì peering và VPN đều đòi không chồng; đổi dải sau khi đã có tài nguyên đắt hơn nhiều so với chọn đúng từ đầu.</li>
<li><strong>Dịch vụ dữ liệu đi đường riêng, và "đường công khai đã đóng" được kiểm chứ không được tin.</strong> Azure Policy có thể được dùng để kiểm hoặc chặn cấu hình sai kiểu này; ở nhiều đội, đó là một cổng kiểm của đội nền tảng.</li>
<li><strong>Vào máy bằng Bastion hoặc mạng riêng, không mở 22/3389 ra Internet</strong>; quy tắc quản trị chỉ cho đúng dải của bastion hoặc của máy nhảy, giống <code>allow-ssh-from-hub</code> ở trên.</li>
<li><strong>Có bảng "luồng cần chạy, luồng cấm".</strong> Giống <code>needs</code> ở đây: mỗi lần đổi mạng, đội chạy lại để biết chưa làm hỏng luồng nào và chưa mở thêm luồng nào ngoài ý muốn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern) "Hai máy ảo trong cùng một VNet, bạn chưa viết quy tắc NSG nào. Chúng gọi nhau được không? Còn từ Internet vào thì sao?"</strong><br>Mẫu trả lời: Gọi được, vì sáu quy tắc mặc định có <code>AllowVNetInBound</code> (priority 65000) cho mọi gói từ VNet tới VNet; từ Internet vào thì bị <code>DenyAllInBound</code> (65500) chặn nếu không có quy tắc cho. Đào sâu: "Vậy chặn web gọi thẳng DB thế nào?" — viết quy tắc Allow hẹp cho nguồn cần (subnet app, cổng 5432) ở priority nhỏ, và một quy tắc Deny cho <code>VirtualNetwork</code> ở priority lớn hơn nó nhưng nhỏ hơn 65000 (ví dụ 4000). Lỗi hay gặp: nói như security group của AWS rằng "không có quy tắc thì bị chặn hết".</li>
<li><strong>(Fresher) "Bạn đã tạo private endpoint cho PostgreSQL nhưng ứng dụng vẫn kết nối tới địa chỉ công khai. Bạn kiểm gì?"</strong><br>Mẫu: ba lớp. <em>Tên</em>: từ trong VNet, tên có ra địa chỉ riêng của private endpoint không; vùng DNS riêng có liên kết với đúng VNet và có bản ghi A không. <em>Đường</em>: NSG hai chiều có cho tới cổng 5432 không (lưu ý: mặc định NSG không lọc lưu lượng tới private endpoint; muốn lọc phải bật network policy cho subnet chứa nó — kiểm trang private-endpoint-network-policies của Microsoft; mô phỏng trong lab này bỏ qua NSG của <code>snet-pe</code>). <em>Cửa</em>: dịch vụ còn mở đường công khai không (<code>publicNetworkAccess</code>). Đào sâu: "Vì sao ứng dụng vẫn chạy được dù tên ra địa chỉ công khai?" — vì đường công khai còn mở, nên nó vẫn đến CSDL qua Internet, và không có lỗi nào báo. Lỗi hay gặp: sửa tệp hosts trên một máy cho chạy rồi coi là xong.</li>
<li><strong>(1–2 năm) "Khách muốn nối mạng của họ với VNet của bạn, nhưng dải của họ trùng một subnet của bạn. Bạn làm gì?"</strong><br>Mẫu: định tuyến không phân biệt được hai nơi cùng dải nên không nối được như vậy; phải đổi dải một bên (rẻ nhất là phía chưa có tài nguyên, hoặc dựng thêm một lớp dịch địa chỉ nếu không đổi được — kiểm tài liệu của gateway đang dùng). Quan trọng là kiểm bảng địa chỉ <em>trước</em> khi dựng gateway, vì gateway dựng lâu và tốn tiền. Đào sâu: "Kiểm thế nào cho cả tổ chức?" — một bảng dải chung, và một bước kiểm chồng địa chỉ chạy trong pipeline mỗi khi ai đổi mạng, như <code>ADDRESS_OVERLAP</code>. Lỗi hay gặp: dựng gateway rồi mới phát hiện chồng.</li>
<li><strong>(3+ năm) "Bạn duyệt pull request đổi NSG của production. Bạn đọc gì, và muốn máy kiểm gì giúp?"</strong><br>Mẫu: tôi đọc <em>hiệu ứng</em> chứ không chỉ dòng diff — quy tắc nào mở ra nguồn rộng (<code>*</code>, <code>Internet</code>) vào cổng quản trị hoặc cổng dữ liệu, quy tắc mới có nằm trước một quy tắc Deny quan trọng không (priority), và danh sách luồng "phải được/phải bị chặn" còn đúng không. Máy kiểm bản vẽ, chạy <code>what-if</code> của công cụ IaC, và một lần audit trên cấu hình thật để bắt lệch giữa mã và thực tế. Đào sâu: "Vì sao cần audit trên cấu hình thật khi đã có mã?" — vì ai đó có thể sửa tay trên portal, và vì thứ mô phỏng không biết hết (NIC, route, firewall). Lỗi hay gặp: tin bản vẽ hơn thực tế, hoặc tin bộ kiểm tự viết khi chưa thử nó với một ca đã biết sai (như bản khởi đầu báo n6 an toàn).</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>network.solution.mjs</code> — cùng tên export với <code>network.mjs</code>, nên <code>check-network.mjs ./network.solution.mjs</code> chạy được. Đây chỉ là <em>một</em> cách làm; cách của bạn khác mà qua đủ phép thử vẫn đúng. Để khỏi chép lại cả tệp, đây là kết quả <code>diff network.mjs network.solution.mjs</code> (chạy thật; dòng <code>&lt;</code> là bản khởi đầu, <code>&gt;</code> là lời giải). Muốn có tệp này, chép <code>network.mjs</code> thành <code>network.solution.mjs</code> rồi thay hoặc thêm các dòng đánh dấu <code>&gt;</code>:</p>
<div class="out">17c17,18
&lt;   return a.split('/')[0] === b.split('/')[0];
---
&gt;   const x = cidr(a), y = cidr(b);
&gt;   return x.start &lt;= y.end &amp;&amp; y.start &lt;= x.end;
60c61
&lt;   const rules = [...custom].sort((a, b) =&gt; a.priority - b.priority);
---
&gt;   const rules = [...custom, ...DEFAULTS[direction]].sort((a, b) =&gt; a.priority - b.priority);
77a79,83
&gt;   const outNsg = nsgOf(plan, a);
&gt;   if (outNsg) {
&gt;     const d = nsgDecision(plan, outNsg, 'Outbound', pkt, a.vnet);
&gt;     if (!d.allow) return { ok: false, why: &#96;chặn chiều ra ở &#36;{outNsg}: &#36;{d.rule}&#96; };
&gt;   }
92c98
&lt;   if (z) {
---
&gt;   if (vnetName &amp;&amp; z &amp;&amp; z.linkedVnets.includes(vnetName)) {
108a115
&gt;   if (s.publicNetworkAccess === 'Disabled') return { ok: false, path: null, ip: r.ip, why: 'dịch vụ đã đóng đường công khai (publicNetworkAccess=Disabled)' };
115c122
&lt; const ANYWHERE = ['Internet'];
---
&gt; const ANYWHERE = ['*', 'Internet', '0.0.0.0/0'];
142c149
&lt;       if (r.direction === 'Inbound' &amp;&amp; r.access === 'Allow' &amp;&amp; sourcesOf(r).some((s) =&gt; ANYWHERE.includes(s)) &amp;&amp; MGMT_PORTS.some((p) =&gt; String(r.ports) === String(p))) {
---
&gt;       if (r.direction === 'Inbound' &amp;&amp; r.access === 'Allow' &amp;&amp; sourcesOf(r).some((s) =&gt; ANYWHERE.includes(s)) &amp;&amp; MGMT_PORTS.some((p) =&gt; portCovers(r.ports, p))) {
152c159
&lt;       if (!z) add('DNS_ZONE_NOT_LINKED', &#96;&#36;{name}/&#36;{vn}&#96;, &#96;vùng &#36;{s.zone} chưa liên kết với VNet &#36;{vn}: tên vẫn ra địa chỉ công khai&#96;);
---
&gt;       if (!z || !z.linkedVnets.includes(vn)) add('DNS_ZONE_NOT_LINKED', &#96;&#36;{name}/&#36;{vn}&#96;, &#96;vùng &#36;{s.zone} chưa liên kết với VNet &#36;{vn}: tên vẫn ra địa chỉ công khai&#96;);</div>
<p>Ba chỗ đáng nhìn kỹ. <code>overlaps</code> so hai khoảng số nguyên chứ không so chuỗi: chuỗi <code>10.20.4.0</code> khác <code>10.20.4.128</code> nhưng hai dải vẫn chồng. <code>nsgDecision</code> cộng sáu quy tắc mặc định vào bảng trước khi sắp: không có chúng, bộ kiểm không thể biết rằng máy cùng VNet đang được cho qua. <code>canReach</code> kiểm <em>cả hai</em> chiều; nếu chỉ kiểm chiều vào, một CSDL nằm sau quy tắc "cấm ra Internet" vẫn trông như có thể gọi ra ngoài.</p>
<p>Chạy bộ kiểm với bản lời giải (chạy thật):</p>
<pre><code class="language-bash">node check-network.mjs ./network.solution.mjs</code></pre>
<div class="out">PASS overlaps: 10.20.0.0/16 chứa 10.20.128.0/17 (địa chỉ gốc khác nhau)
PASS overlaps: hai /24 liền kề không chồng
PASS overlaps: /25 nằm trong /24
PASS overlaps: hai /16 khác nhau không chồng
PASS overlaps: hai /32 giống hệt nhau chồng
PASS nsg: Internet vào web:443 được cho bởi allow-https-in
PASS nsg: máy cùng VNet vào web:8080 được cho bởi quy tắc MẶC ĐỊNH AllowVNetInBound
PASS nsg: Internet vào web:22 bị DenyAllInBound
PASS nsg: Deny ở priority 150 thắng Allow ở priority 200 (số nhỏ đi trước)
PASS nsg: chiều RA của nsg-data chặn Internet:443
PASS nsg: chiều RA của nsg-web ra Internet được cho bởi AllowInternetOutBound
PASS reach: Internet -&gt; web:443 qua
PASS reach: web -&gt; db:5432 bị chặn ở nsg-data (chiều vào)
PASS reach: db -&gt; Internet:443 bị chặn ở nsg-data (chiều RA)
PASS reach: máy ở hub vào app:22 qua peering (theo kế hoạch hiện tại)
PASS reach: hai VNet cùng peering với labflow nhưng không peering với nhau thì không thông
PASS dns: vm-app (labflow) hỏi labflow-pg ra địa chỉ riêng 10.20.4.4
PASS dns: vùng blob KHÔNG liên kết labflow ⇒ labflow vẫn ra địa chỉ công khai
PASS dns: vùng blob liên kết hub ⇒ hub ra địa chỉ riêng
PASS dns: từ ngoài mạng (vnet null) luôn ra địa chỉ công khai
PASS dns: vùng đã liên kết mà thiếu bản ghi ⇒ NXDOMAIN (ip null)
PASS connect: app -&gt; labflow-pg đi đường riêng
PASS connect: Internet -&gt; labflow-pg bị từ chối vì đường công khai đã đóng
PASS connect: app -&gt; labflowanh đang đi đường CÔNG KHAI (vì DNS chưa liên kết, và dịch vụ còn mở)
PASS problems: SUBNET_OVERLAP chỉ snet-pe + snet-tmp
PASS problems: SUBNET_OUTSIDE_VNET chỉ snet-batch
PASS problems: ADDRESS_OVERLAP bắt peering sandbox và khách Nagoya, không bắt Osaka/hub
PASS problems: MGMT_PORT_FROM_INTERNET bắt allow-admin-any (nguồn *, cổng 20-30 chứa 22)
PASS problems: SUBNET_WITHOUT_NSG chỉ snet-tmp (Bastion, Gateway, snet-pe được miễn)
PASS problems: PAAS_PUBLIC_OPEN chỉ labflowanh
PASS problems: DNS_ZONE_NOT_LINKED chỉ labflowanh/labflow
PASS problems: đúng 8 phát hiện, không báo nhầm
PASS problems: nguồn Internet + cổng 22 bị bắt, nguồn 10.10.1.0/24 + cổng 22 thì không
PASS needs: đúng ba nhu cầu vi phạm là n6, n9, n11
PASS what-if: chỉ gỡ allow-admin-any làm hỏng n8 và sửa n9
PASS what-if: gỡ allow-admin-any và thêm allow-ssh-from-hub sửa n9 mà không hỏng gì
PASS what-if: thêm deny-vnet-in vào nsg-web sửa n6
PASS what-if: liên kết vùng blob với labflow sửa n11
38/38 passed
exit 0</div>
<p>Cuối cùng là bản vẽ đã sửa: bỏ <code>snet-tmp</code>, đưa <code>snet-batch</code> vào <code>10.20.6.0/24</code>, đổi dải của <code>sandbox</code> sang <code>10.30.0.0/16</code> và của khách Nagoya sang <code>192.168.60.0/24</code>, thay <code>allow-admin-any</code> bằng <code>allow-ssh-from-hub</code>, thêm <code>deny-vnet-in</code> cho <code>nsg-web</code>, đóng cửa công khai của <code>labflowanh</code> và liên kết vùng blob với <code>labflow</code>. Đọc lại thấy: không phát hiện nào, mười hai nhu cầu đều đúng (mô phỏng; dòng đầu giống lần trước nên cắt đi):</p>
<div class="out">…
== Phát hiện trong kế hoạch
0 phát hiện

== Nhu cầu: kế hoạch cho đúng cái cần, chặn đúng cái cấm?
OK       n1  internet -&gt; vm-web:443        cần allow     thực allow
OK       n2  internet -&gt; vm-app:3000       cần deny      thực deny
OK       n3  vm-web -&gt; vm-app:3000         cần allow     thực allow
OK       n4  vm-web -&gt; vm-db:5432          cần deny      thực deny
OK       n5  vm-app -&gt; vm-db:5432          cần allow     thực allow
OK       n6  vm-app -&gt; vm-web:8080         cần deny      thực deny
OK       n7  vm-db -&gt; internet:443         cần deny      thực deny
OK       n8  hub-jump -&gt; vm-app:22         cần allow     thực allow
OK       n9  internet -&gt; vm-app:22         cần deny      thực deny
OK       n10 vm-app -&gt; labflow-pg:5432     cần private   thực private
OK       n11 vm-app -&gt; labflowanh:443      cần private   thực private
OK       n12 internet -&gt; labflow-pg:5432   cần deny      thực deny
0 nhu cầu vi phạm
…</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node check-network.mjs ./network.mjs</code> trên bản khởi đầu và ghi lại số phép thử xanh (như phần trên: 20/38).</li>
<li>Sửa <code>overlaps</code> rồi chạy lại. Phép thử nào chuyển xanh? Dự đoán trước, rồi đối chiếu.</li>
<li>Sửa nốt năm hàm còn lại cho tới khi bộ kiểm báo 38/38. Chạy <code>node report-network.mjs ./network.mjs</code> và tìm ba nhu cầu vi phạm.</li>
<li>Sửa <code>network-plan.json</code> theo phần "bản vẽ đã sửa" ở cuối, rồi chạy lại báo cáo cho tới khi "0 phát hiện" và "0 nhu cầu vi phạm".</li>
<li>Điền <code>moc3.yml</code> cho đề tài của bạn và chạy <code>node check-moc3.mjs moc3.yml ./network.mjs</code> cho tới khi "ĐẠT".</li>
</ol>
<p><strong>Đạt khi:</strong> <code>check-network.mjs</code> in <code>38/38 passed</code>; báo cáo trên bản vẽ đã sửa in "0 phát hiện" và "0 nhu cầu vi phạm"; <code>check-moc3.mjs</code> in <code>ĐẠT</code> cho thẻ của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VNet (Virtual Network — mạng ảo)</span><span class="v">Mạng riêng của bạn trong Azure, có không gian địa chỉ riêng; chia thành subnet.</span></div>
<div class="kv"><span class="k">NSG (Network Security Group — nhóm bảo mật mạng)</span><span class="v">Bảng quy tắc cho/chặn gói tin theo nguồn, đích, cổng; có priority và sáu quy tắc mặc định.</span></div>
<div class="kv"><span class="k">Private endpoint (điểm cuối riêng)</span><span class="v">Một "cổng nhỏ" của dịch vụ PaaS đặt trong subnet của bạn, có địa chỉ riêng.</span></div>
<div class="kv"><span class="k">Private DNS zone (vùng DNS riêng)</span><span class="v">Danh bạ tên chỉ có tác dụng với các VNet được liên kết với nó.</span></div>
<div class="kv"><span class="k">Peering (nối hai VNet)</span><span class="v">Cho hai VNet thấy nhau; đòi hai không gian địa chỉ không chồng nhau.</span></div>
<div class="kv"><span class="k">publicNetworkAccess (truy cập mạng công khai)</span><span class="v">Công tắc của từng dịch vụ PaaS cho phép hay chặn đường vào từ Internet.</span></div>
<div class="kv"><span class="k">What-if (thử trước)</span><span class="v">Áp một thay đổi lên bản sao trong bộ nhớ để xem hậu quả trước khi đổi thật.</span></div>
<div class="kv"><span class="k">Drift (lệch cấu hình)</span><span class="v">Khác biệt giữa bản vẽ trong kho và cấu hình đang chạy thật, thường do sửa tay.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một bản vẽ mạng có thể và nên được máy kiểm trước khi tạo gì thật; sửa một dòng JSON rẻ hơn gỡ một cấu hình đã chạy.</li>
<li>NSG ở Azure không "chặn mặc định" trong VNet: <code>AllowVNetInBound</code> cho qua cho tới khi bạn ghi đè bằng quy tắc Deny có số nhỏ hơn.</li>
<li>Gói tin phải qua cả NSG chiều ra của nguồn và chiều vào của đích; bộ kiểm chỉ nhìn một chiều sẽ báo an toàn sai.</li>
<li>Đi riêng tới PaaS là ba lớp cùng đúng: tên (DNS riêng đã liên kết), đường (private endpoint, NSG), cửa (đã đóng đường công khai).</li>
<li>Peering và VPN đều đòi dải địa chỉ không chồng; kiểm bảng địa chỉ trước khi dựng bất cứ gì.</li>
<li>Bộ kiểm tự viết phải được thử bằng ca đã biết sai, vì một bộ kiểm sai còn nguy hiểm hơn không có.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network security groups — Microsoft Learn</span><span class="lc-sub">Quy tắc, priority, sáu quy tắc mặc định và thứ tự duyệt giữa NSG subnet và NSG NIC: nguồn của <code>nsgDecision</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Private endpoint DNS configuration — Microsoft Learn</span><span class="lc-sub">Vì sao vùng DNS riêng phải liên kết với VNet và tên đổi thành địa chỉ riêng ra sao: nguồn của <code>resolveName</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Virtual network peering — Microsoft Learn</span><span class="lc-sub">Điều kiện của peering, trong đó dải địa chỉ không được chồng nhau.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz (8 questions)|||3.6 — Kiểm tra chương 3 (8 câu)",
      slug: "azd-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn Chương 3: NSG subnet và NIC, peering Initiated, DNS riêng chưa liên kết, cửa công khai của PaaS, chọn cổng vào, WAF Detection, quy tắc mặc định với Bastion và chồng địa chỉ trước khi dựng VPN.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Quiz</span>
<h2>You can read a network plan and say who can reach what, and by which door</h2>
<p class="lead">Eight situations from Lessons 3.1 to 3.5, the kind an intern meets in the first weeks on a customer's Azure network: a port that is open when you thought it was closed, a peering stuck half-built, a name that resolves to the public address, a WAF that logs but does not block. You have 12 minutes. Read the rule, command or message in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say that an NSG on the subnet and an NSG on the network interface are two gates in a row for inbound traffic, and that priority orders rules only inside one NSG (lower number first).</li>
<li>I can name the default rules that stay behind my own rules, and say why another VM in the same VNet can still get in when I never wrote a rule for it.</li>
<li>I can explain why one peering command gives Initiated, why two give Connected, and why peering does not pass through a middle VNet.</li>
<li>I can say why a private DNS zone must be linked to each VNet that asks, and why a private endpoint does not close the service's public door by itself.</li>
<li>I can pick the smallest entrance (Load Balancer, Application Gateway, Front Door) from what the traffic needs, and say what Detection and Prevention mean in a WAF.</li>
<li>I can run an address check before building a gateway to a customer's office, and name the lab checker codes ADDRESS_OVERLAP and PAAS_PUBLIC_OPEN.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">3.1 VNet, subnet, NSG</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2 Private endpoint</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3 Getting traffic in</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 DNS, Bastion, hybrid</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5 Chapter lab</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">The rooms and the rules</span><span class="lz-d">Address space, subnets, NSG with six default rules, peering with two links and no transit.</span></div><div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">A private door to PaaS</span><span class="lz-d">Private endpoint plus a private DNS zone linked to every asking VNet; the public door is a separate switch.</span></div><div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">The front door</span><span class="lz-d">Layer 4 or layer 7, health probes, WAF in Detection then Prevention, the smallest entrance that is enough.</span></div><div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Names, admins, offices</span><span class="lz-d">Azure DNS delegation, Bastion instead of an open SSH port, CIDR check before a VPN gateway.</span></div><div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Prove it with code</span><span class="lz-d">A checker for a network plan: overlaps, two-way NSG, private DNS, PaaS reached by the private path.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering from the AWS habit.</strong> "A security group has no rule for it, so it is blocked" is true in AWS and false for the default rules of an NSG: AllowVnetInBound lets the whole VNet in. In the same way, "I made a private endpoint, so it is private" forgets two things you checked in this chapter: the DNS zone link and the service's own public switch. Before you pick an answer, ask which rule list, which direction, which name resolves to which address.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then redo the matching step of the lesson. At work or in an interview, "I would check the effective rules, the direction and the DNS answer first" plus the name of a command beats a guess. Next comes Chapter 4, where App Service (and its deployment slots) starts to sit behind these networks.</p>
<p>📌 Read the official pages behind this chapter:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Network security groups</span><span class="lc-sub">The default rules, priority and how subnet and NIC NSGs combine; reread it with your wrong answers in mind.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Private endpoint DNS</span><span class="lc-sub">Why the same name resolves to two addresses, and why a private zone must be linked to each VNet.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Virtual network peering</span><span class="lc-sub">Two links, states Initiated and Connected, and why peering does not pass through a middle VNet.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Kiểm tra</span>
<h2>Bạn đọc được bản vẽ mạng và nói được ai chạm tới cái gì, bằng cửa nào</h2>
<p class="lead">Tám tình huống rút từ các bài 3.1 đến 3.5, đúng loại chuyện một intern (thực tập sinh) gặp trong vài tuần đầu ở mạng Azure của khách: một cổng mở trong khi bạn tưởng đã đóng, một peering (nối hai VNet) dựng dở, một cái tên phân giải ra địa chỉ công khai, một WAF (tường lửa ứng dụng web) chỉ ghi log mà không chặn. Bạn có 12 phút. Đọc kỹ quy tắc, lệnh hoặc thông báo trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được NSG (nội quy mạng) gắn subnet và NSG gắn NIC (card mạng) là hai cổng nối tiếp nhau cho chiều vào, và priority (độ ưu tiên) chỉ xếp thứ tự các quy tắc bên trong một NSG (số nhỏ xét trước).</li>
<li>Tôi kể được các quy tắc mặc định luôn đứng sau quy tắc của mình, và giải thích được vì sao một VM khác cùng VNet vẫn vào được dù tôi chưa viết quy tắc nào cho nó.</li>
<li>Tôi giải thích được vì sao một lệnh peering ra Initiated (mới khởi tạo), hai lệnh mới ra Connected (đã nối), và vì sao peering không bắc cầu qua một VNet ở giữa.</li>
<li>Tôi nói được vì sao vùng DNS riêng phải liên kết với từng VNet đi hỏi, và vì sao private endpoint (điểm cuối riêng) không tự đóng cửa công khai của dịch vụ.</li>
<li>Tôi chọn được cửa vào nhỏ nhất (Load Balancer, Application Gateway, Front Door) theo nhu cầu của traffic, và nói được Detection (chỉ ghi) với Prevention (chặn) nghĩa là gì trong WAF.</li>
<li>Tôi chạy được phép kiểm địa chỉ trước khi dựng gateway nối văn phòng khách, và gọi đúng tên mã lỗi của bộ kiểm lab là ADDRESS_OVERLAP và PAAS_PUBLIC_OPEN.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">3.1 VNet, subnet, NSG</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">3.2 Private endpoint</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-3-ra-ngoai">3.3 Đưa traffic vào</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-4-dns-bastion-vpn">3.4 DNS, Bastion, kết nối lai</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-3-5-lab">3.5 Lab chương</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Các căn phòng và nội quy</span><span class="lz-d">Không gian địa chỉ, subnet, NSG với sáu quy tắc mặc định, peering hai link và không bắc cầu.</span></div><div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">Cửa riêng vào PaaS</span><span class="lz-d">Private endpoint cộng vùng DNS riêng liên kết với mọi VNet đi hỏi; cửa công khai là công tắc riêng.</span></div><div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">Cửa chính</span><span class="lz-d">Tầng 4 hay tầng 7, health probe (kiểm sức khoẻ), WAF Detection rồi Prevention, cửa vào nhỏ nhất mà đủ dùng.</span></div><div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Tên, quản trị, văn phòng</span><span class="lz-d">Ủy quyền Azure DNS, Bastion thay cho cổng SSH mở, kiểm CIDR trước khi dựng VPN gateway.</span></div><div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Chứng minh bằng mã</span><span class="lz-d">Bộ kiểm kế hoạch mạng: chồng địa chỉ, NSG hai chiều, DNS riêng, PaaS đi đường riêng.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời theo thói quen AWS.</strong> "Security group chưa có quy tắc cho nó nên bị chặn" đúng ở AWS nhưng sai với quy tắc mặc định của NSG: AllowVnetInBound cho cả VNet đi vào. Tương tự, "đã tạo private endpoint là riêng rồi" quên hai thứ bạn đã kiểm trong chương này: liên kết vùng DNS và công tắc công khai riêng của dịch vụ. Trước khi chọn đáp án, hãy hỏi: danh sách quy tắc nào, chiều nào, tên nào phân giải ra địa chỉ nào.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi làm lại bước tương ứng trong bài. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm quy tắc hiệu lực, chiều đi và câu trả lời DNS trước" kèm tên một lệnh tốt hơn là đoán. Tiếp theo là Chương 4, nơi App Service (và deployment slot, tức phòng chờ dựng sẵn) bắt đầu đứng sau những mạng này.</p>
<p>📌 Đọc các trang chính thức đứng sau chương này:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Network security group (NSG)</span><span class="lc-sub">Quy tắc mặc định, priority và cách NSG subnet với NSG NIC kết hợp; đọc lại với những câu bạn đã sai trong đầu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — DNS của private endpoint</span><span class="lc-sub">Vì sao cùng một tên ra hai địa chỉ, và vì sao vùng riêng phải liên kết với từng VNet.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Peering mạng ảo</span><span class="lc-sub">Hai link, trạng thái Initiated và Connected, và vì sao peering không bắc cầu qua VNet ở giữa.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Inbound traffic from the Internet to a VM on port 8080. The NSG on the subnet has allow-8080 (priority 110) and allow-443 (priority 100). The NSG on the VM's network interface (NIC) only has allow-443 (priority 100). What happens to the request on 8080?|||Traffic từ Internet vào một VM ở cổng 8080. NSG gắn subnet có allow-8080 (priority 110) và allow-443 (priority 100). NSG gắn card mạng (NIC) của VM chỉ có allow-443 (priority 100). Request cổng 8080 chuyển biến ra sao?",
            "options": [
              "It is allowed, because the subnet NSG is evaluated first and its Allow overrides the NIC NSG|||Được vào, vì NSG của subnet được duyệt trước và Allow của nó đè lên NSG của NIC",
              "It is allowed, because Azure uses the NSG with the higher priority number and 110 is higher than 100|||Được vào, vì Azure chọn NSG có số priority cao hơn và 110 lớn hơn 100",
              "It is blocked: inbound must also pass the NIC NSG, whose DenyAllInBound (65500) stops it|||Bị chặn: còn phải qua NSG của NIC, và DenyAllInBound (65500) ở đó chặn lại",
              "It is blocked only if you also add an explicit Deny rule on the NIC NSG; without one the default is Allow|||Chỉ bị chặn nếu bạn thêm quy tắc Deny tường minh vào NSG NIC; không có thì mặc định là Allow"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Inbound traffic is checked by the subnet NSG first and then by the NIC NSG, and both must allow it. The NIC NSG has no rule for 8080, so the default DenyAllInBound (65500) drops it. The tempting option A imagines the subnet NSG as the boss; there is no override, two NSGs are two gates in a row. Priority only orders rules inside one NSG, and the lower number is checked first.|||Chiều vào được kiểm ở NSG subnet trước rồi NSG NIC, và cả hai đều phải cho phép. NSG NIC không có quy tắc cho 8080 nên DenyAllInBound (65500) mặc định chặn lại. Phương án A hấp dẫn vì tưởng NSG subnet là sếp; thực ra không có chuyện đè, hai NSG là hai cổng nối tiếp nhau. Priority chỉ xếp thứ tự các quy tắc bên trong MỘT NSG, và số nhỏ được xét trước."
          },
          {
            "question": "You ran this once: az network vnet peering create --name dev-to-hub --vnet-name vnet-dev --remote-vnet vnet-hub --allow-vnet-access. Then az network vnet peering list shows the state Initiated and a VM in vnet-dev cannot reach a VM in vnet-hub. Why?|||Bạn chạy một lần: az network vnet peering create --name dev-to-hub --vnet-name vnet-dev --remote-vnet vnet-hub --allow-vnet-access. Rồi az network vnet peering list báo trạng thái Initiated và VM ở vnet-dev không gọi được VM ở vnet-hub. Vì sao?",
            "options": [
              "Only one of the two links exists; create the mirrored link from vnet-hub to vnet-dev|||Mới có một trong hai link; tạo thêm link đối xứng từ vnet-hub sang vnet-dev",
              "Azure completes the second link by itself after a few minutes; just wait for the state to change|||Azure tự hoàn tất link thứ hai sau vài phút; chỉ cần chờ trạng thái đổi",
              "The two address spaces overlap, so the peering is half-built; delete the hub and rebuild it|||Hai không gian địa chỉ chồng nhau nên peering mới dựng dở; phải xoá hub đi dựng lại",
              "Peering needs a VPN Gateway in each VNet before the state can leave Initiated|||Peering cần VPN Gateway ở mỗi VNet thì trạng thái mới rời được Initiated"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Each direction of a peering is its own link: one link gives Initiated, both links give Connected. Option B is the tempting one, but nothing completes the other side for you. Option C is wrong because overlapping address spaces are refused when the link is created, so you would not have got a link at all. Peering needs no gateway (option D). Remember also that peering is not transitive: two VNets that are each peered with the hub still cannot reach each other.|||Mỗi chiều của peering là một link riêng: có một link thì Initiated, đủ hai link mới Connected. Phương án B hấp dẫn nhất, nhưng không có gì tự hoàn tất phía còn lại cho bạn. Phương án C sai vì địa chỉ chồng nhau bị từ chối ngay lúc tạo link, bạn đã không có link nào. Peering không cần gateway (phương án D). Nhớ thêm: peering không bắc cầu, hai VNet cùng peering với hub vẫn không gọi nhau được."
          },
          {
            "question": "A private endpoint for PostgreSQL is Approved with private IP 10.20.4.4. The private DNS zone privatelink.postgres.database.azure.com is linked to vnet-labflow only. vm-app (vnet-labflow) resolves the server name to 10.20.4.4, but vm-spoke in vnet-spoke, peered with vnet-labflow, resolves it to a public address. What is the fix?|||Một private endpoint cho PostgreSQL đã Approved với IP riêng 10.20.4.4. Vùng DNS riêng privatelink.postgres.database.azure.com chỉ được liên kết với vnet-labflow. vm-app (vnet-labflow) phân giải tên máy chủ ra 10.20.4.4, còn vm-spoke ở vnet-spoke, đã peering với vnet-labflow, lại ra địa chỉ công khai. Cách sửa là gì?",
            "options": [
              "Delete and recreate the peering so that DNS answers flow across it|||Xoá và tạo lại peering để câu trả lời DNS chảy qua nó",
              "Move vm-spoke into vnet-labflow, because private endpoints only work from the VNet they were created in|||Chuyển vm-spoke vào vnet-labflow, vì private endpoint chỉ dùng được từ VNet đã tạo ra nó",
              "Wait for the DNS cache (TTL) to expire; the private answer will reach the peered VNet by itself|||Chờ bộ nhớ đệm DNS (TTL) hết hạn; câu trả lời riêng sẽ tự lan sang VNet đã peering",
              "Link the private DNS zone to vnet-spoke too; a private zone answers only linked VNets|||Liên kết vùng DNS riêng với vnet-spoke nữa; vùng riêng chỉ trả lời VNet đã liên kết"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A private DNS zone answers only the VNets that are linked to it, and this does not depend on peering. Without a link the query falls to public DNS and returns the public address, which is exactly the trap of 'I made a private endpoint, so it is private'. Option B is tempting but wrong: the private IP is routable from a peered VNet once the name resolves to it. Waiting for the TTL (option C) cannot help because the zone never answers that VNet.|||Vùng DNS riêng chỉ trả lời những VNet đã được liên kết với nó, và việc này không phụ thuộc peering. Không có liên kết thì câu hỏi rơi xuống DNS công khai và trả địa chỉ công khai, đúng cái bẫy 'đã tạo private endpoint là riêng rồi'. Phương án B hấp dẫn nhưng sai: IP riêng đi được từ VNet đã peering miễn là tên phân giải ra nó. Chờ TTL (phương án C) vô ích vì vùng không bao giờ trả lời VNet đó."
          },
          {
            "question": "LabFlow's storage account has a private endpoint, the private DNS zone is linked and vm-app resolves the private IP. Yet from your laptop at home, with no VPN, the storage account's public name still answers. What is missing?|||Storage account của LabFlow đã có private endpoint, vùng DNS riêng đã liên kết, vm-app phân giải ra IP riêng. Nhưng từ laptop ở nhà, không VPN, tên công khai của storage account vẫn trả lời. Còn thiếu gì?",
            "options": [
              "Delete the private endpoint and use a service endpoint instead, because it closes the public door|||Xoá private endpoint và dùng service endpoint thay, vì nó đóng cửa công khai",
              "The public door: it is a separate switch (public network access or firewall) you must close yourself|||Cửa công khai: nó là công tắc riêng (public network access hoặc tường lửa) bạn phải tự đóng",
              "Add a Deny rule to the NSG of snet-pe, because that NSG is what protects the storage account from the Internet|||Thêm quy tắc Deny vào NSG của snet-pe, vì chính NSG đó bảo vệ storage account khỏi Internet",
              "Nothing: the public name answers only until the next DNS refresh, then the private endpoint takes over for everyone|||Không thiếu gì: tên công khai chỉ trả lời tới lần làm mới DNS kế tiếp, sau đó private endpoint tiếp quản cho tất cả"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A private endpoint does not close the service's public access; the lab checker of 3.5 names this PAAS_PUBLIC_OPEN. Turn public network access off (or restrict the firewall) on the service itself, then test from outside. Option C is the tempting one, but an NSG on the endpoint subnet is not the switch of the service and, by default, does not filter private endpoint traffic anyway. Option D describes a refresh that never happens.|||Private endpoint không tự đóng truy cập công khai của dịch vụ; bộ kiểm lab 3.5 gọi lỗi này là PAAS_PUBLIC_OPEN. Hãy tắt public network access (hoặc siết tường lửa) ngay trên dịch vụ, rồi thử từ bên ngoài. Phương án C hấp dẫn, nhưng NSG của subnet endpoint không phải công tắc của dịch vụ, và mặc định cũng không lọc traffic của private endpoint. Phương án D mô tả một lần làm mới không bao giờ xảy ra."
          },
          {
            "question": "LabFlow's API runs on AKS in one region. You must block SQL injection and XSS at the entrance and send /api to the API pods and /img to an image service, with no need for multi-region or cache at the edge. Which entrance fits best?|||API của LabFlow chạy trên AKS ở một region. Bạn cần chặn SQL injection và XSS ngay cửa vào, đồng thời gửi /api tới pod API và /img tới dịch vụ ảnh, không cần nhiều region hay cache ở rìa. Cửa vào nào hợp nhất?",
            "options": [
              "Azure Load Balancer (Standard), because it is the fastest and cheapest way in|||Azure Load Balancer (Standard), vì là đường vào nhanh và rẻ nhất",
              "Application Gateway with WAF_v2, a regional layer-7 gateway that reads the URL|||Application Gateway kèm WAF_v2, cổng tầng 7 theo vùng, đọc được URL",
              "Traffic Manager, because it routes by path and filters attacks at the DNS level|||Traffic Manager, vì nó định tuyến theo đường dẫn và lọc tấn công ở mức DNS",
              "A public IP on each node plus an NSG rule that allows 443 only|||Một public IP trên từng node cộng một quy tắc NSG chỉ cho cổng 443"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Splitting by path and filtering SQLi/XSS both need layer 7, so a regional layer-7 gateway with WAF_v2 is the smallest thing that does the job. The tempting option A is layer 4: it only sees IP and port, and the 3.3 demo showed that /api and /img got scattered with no regard for the URL. Traffic Manager works at the DNS level and never sees a request path.|||Tách theo đường dẫn và lọc SQLi/XSS đều cần tầng 7, nên cổng tầng 7 theo vùng kèm WAF_v2 là thứ nhỏ nhất làm đủ việc. Phương án A hấp dẫn nhưng là tầng 4: chỉ thấy IP và cổng, và demo của bài 3.3 cho thấy /api và /img bị rải lung tung không quan tâm URL. Traffic Manager làm việc ở mức DNS, không bao giờ thấy đường dẫn của request."
          },
          {
            "question": "Your WAF policy was created with mode Detection. You send a request with a SQL injection pattern in the query string. The site answers HTTP 200 and the WAF log shows a matching managed rule. What explains it?|||Chính sách WAF của bạn tạo với chế độ Detection. Bạn gửi một request có mẫu SQL injection trong query string. Trang trả HTTP 200 còn log WAF ghi một luật managed khớp. Điều gì giải thích?",
            "options": [
              "Custom rules run after managed rules, so the managed rule never got the chance to block|||Custom rule chạy sau managed rule nên managed rule chưa kịp chặn",
              "The WAF is broken: a matching rule always blocks, so the policy must be recreated|||WAF bị hỏng: luật đã khớp thì luôn chặn, nên phải tạo lại chính sách",
              "The rule set is outdated; a newer version would block the request even in Detection mode|||Bộ luật đã cũ; bản mới hơn sẽ chặn request này kể cả ở chế độ Detection",
              "Detection mode only logs matches; only Prevention mode blocks (returns 403)|||Chế độ Detection chỉ ghi log khi khớp; Prevention mới chặn (trả 403)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Detection only logs, Prevention blocks. The sensible path is to start in Detection, read the log for false positives (a legitimate post that talks about SQL injection can match too), tune, then switch to Prevention. Option A is tempting but reversed: custom rules run before managed rules, and lower priority runs first. Recreating the policy changes nothing if the mode stays Detection.|||Detection chỉ ghi log, Prevention mới chặn. Đường đi hợp lý là bắt đầu ở Detection, đọc log tìm chặn nhầm (một bài viết hợp lệ NÓI VỀ SQL injection cũng có thể khớp), chỉnh, rồi mới chuyển sang Prevention. Phương án A hấp dẫn nhưng ngược: custom rule chạy TRƯỚC managed rule, và priority nhỏ chạy trước. Tạo lại chính sách chẳng đổi gì nếu chế độ vẫn là Detection."
          },
          {
            "question": "The NSG of vm-app has only one custom rule, allow-ssh-from-bastion (source 10.20.254.0/26, the AzureBastionSubnet, port 22, priority 100). The team believes 'now only Bastion can SSH in'. Is that true?|||NSG của vm-app chỉ có một quy tắc tự viết: allow-ssh-from-bastion (nguồn 10.20.254.0/26, tức AzureBastionSubnet, cổng 22, priority 100). Cả đội tin rằng 'giờ chỉ Bastion SSH vào được'. Đúng không?",
            "options": [
              "Not quite: other VMs in the VNet still get in via AllowVnetInBound; add a Deny between 100 and 65000|||Chưa hẳn: VM cùng VNet vẫn vào qua AllowVnetInBound; thêm quy tắc Deny có số giữa 100 và 65000",
              "Yes: any inbound rule you write turns off all the default rules, so only the Bastion subnet remains allowed|||Đúng: hễ bạn viết một quy tắc vào thì mọi quy tắc mặc định bị tắt hết, chỉ còn subnet của Bastion được vào",
              "No: the Internet can still reach port 22, because Bastion needs a rule with source * to work|||Sai: Internet vẫn vào được cổng 22, vì Bastion cần một quy tắc nguồn * mới chạy",
              "Yes: Bastion's own public IP is the only address Azure ever lets reach port 22 of a VM|||Đúng: IP công khai của chính Bastion là địa chỉ duy nhất Azure cho phép chạm cổng 22 của VM"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The six default rules never go away; your rules sit in front of them (priorities 100–4096) and the defaults sit behind (65000, 65001, 65500). The Internet is stopped by DenyAllInBound, but AllowVnetInBound still lets any VM in the VNet in. The 3.4 simulation showed exactly this as scenario C ('forgot to block VirtualNetwork'). The fix is an explicit Deny (as in 3.4's deny-all-in at priority 4000): its number must be larger than 100, otherwise it is checked first and blocks Bastion too, and smaller than 65000, otherwise AllowVnetInBound matches first and the Deny never runs. Order: 100 allow Bastion, then 4000 Deny, then 65000 AllowVnetInBound. Option B is the tempting AWS-style thought, that a security group lists the only allowed things; an NSG does not work like that.|||Sáu quy tắc mặc định không bao giờ biến mất; quy tắc của bạn đứng trước (priority 100–4096) còn mặc định đứng sau (65000, 65001, 65500). Internet bị DenyAllInBound chặn, nhưng AllowVnetInBound vẫn cho mọi VM trong VNet vào. Mô phỏng của bài 3.4 đã cho thấy đúng điều này ở kịch bản C ('quên chặn VirtualNetwork'). Cách sửa là một quy tắc Deny tường minh (như deny-all-in priority 4000 ở bài 3.4): số của nó phải lớn hơn 100, nếu không nó được xét trước và chặn luôn cả Bastion; và phải nhỏ hơn 65000, nếu không AllowVnetInBound khớp trước và Deny không bao giờ chạy. Thứ tự: 100 allow Bastion, rồi 4000 Deny, rồi 65000 AllowVnetInBound. Phương án B là cách nghĩ kiểu AWS (security group chỉ liệt kê những gì được phép); NSG không chạy như vậy."
          },
          {
            "question": "A customer's Tokyo office uses 10.20.5.0/24. Your LabFlow VNet is 10.20.0.0/16. Before creating a VPN Gateway, the lab checker prints ADDRESS_OVERLAP. What should you do first?|||Văn phòng Tokyo của khách dùng 10.20.5.0/24. VNet LabFlow của bạn là 10.20.0.0/16. Trước khi tạo VPN Gateway, bộ kiểm của lab in ADDRESS_OVERLAP. Việc đầu tiên nên làm là gì?",
            "options": [
              "Create the gateway anyway; BGP will work out which side owns 10.20.5.0/24|||Cứ tạo gateway; BGP sẽ tự phân xử bên nào sở hữu 10.20.5.0/24",
              "Add a second GatewaySubnet inside 10.20.5.0/24 so the two networks meet in the middle and each side keeps its range|||Thêm một GatewaySubnet thứ hai trong 10.20.5.0/24 để hai mạng gặp nhau ở giữa mà bên nào cũng giữ nguyên dải",
              "Stop: overlapping networks cannot route to each other; renumber one side before building anything|||Dừng lại: hai mạng chồng địa chỉ không định tuyến được; đánh số lại một bên rồi mới dựng",
              "Nothing: the overlap only matters for peering, not for a VPN link|||Không cần làm gì: chồng địa chỉ chỉ quan trọng với peering, không với đường VPN"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "10.20.5.0/24 lies inside 10.20.0.0/16, so a packet for 10.20.5.9 would not know whether it belongs in Azure or in Tokyo. Address plans must not overlap for peering, and the same holds for a VPN link. The tempting option D treats the overlap rule as a peering-only matter. Option A hopes a routing protocol can fix an addressing mistake; it cannot. A gateway takes a long time to deploy and is billed by the hour, so check the CIDRs on paper first.|||10.20.5.0/24 nằm trong 10.20.0.0/16, nên một gói gửi tới 10.20.5.9 không biết nó thuộc Azure hay Tokyo. Kế hoạch địa chỉ không được chồng nhau với peering, và với đường VPN cũng vậy. Phương án D hấp dẫn vì coi luật chồng địa chỉ là chuyện riêng của peering. Phương án A hy vọng giao thức định tuyến sửa được lỗi đánh địa chỉ; không sửa được. Gateway dựng lâu và tính tiền theo giờ, nên hãy kiểm CIDR trên giấy trước."
          }
        ]
      },
    },
  ],
};
