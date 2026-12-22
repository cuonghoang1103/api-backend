/**
 * kubernetes-admin-cka — Chapter 6 — Cluster networking / Chương 6 — Mạng của cụm
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T11:30. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Cluster networking|||Chương 6 — Mạng của cụm",
  description: "Pod nói chuyện được với nhau là nhờ ai.",
  lessons: [
    {
      title: "6.1 — The Kubernetes network model, the CNI specification and kube-proxy modes|||6.1 — Mô hình mạng Kubernetes, đặc tả CNI và các chế độ kube-proxy",
      slug: "cka-6-1-mo-hinh-mang",
      type: "LESSON",
      isFreePreview: true,
      description: "Mỗi pod có IP riêng và không NAT giữa pod: CNI gắn mạng cho pod theo đặc tả, kube-proxy biến địa chỉ ảo của Service thành luật iptables/IPVS/nftables, và cách xem luật thật trên node.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Cluster networking</span>
<h2>One address per pod, no NAT between pods — and how CNI and kube-proxy turn that promise into rules in the Linux kernel</h2>
<p class="lead">This lesson answers: how does a pod talk to another pod, who hands out pod addresses, and what are the few lines of rules on a node behind a Service's virtual address. After it you can read the <code>iptables</code> rules of a Service, tell which mode kube-proxy runs, and verify the network model with commands on your own VMs.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-6-1-mo-hinh-mang/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-6-1-mo-hinh-mang/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Firewalls, and where a packet really stops</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">Networking for developers 2.3 — NAT, private ranges and Docker networking</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-5-mang">OS 12.5 — Container networking by hand: veth, bridge, NAT</a>: firewall/NAT rules live in the kernel (netfilter), a packet walks through chains of rules in order, and NAT rewrites the source or destination address and remembers it so the reply is translated back. This lesson does not reteach that — it only shows where Kubernetes uses those same rules. On the Kubernetes side: <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Start here</a> introduced the cluster, and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">lesson 2.3</a> had you install the first CNI so nodes stop being NotReady.</p></div>
<h3>1. An analogy: a building where every room has its own number, plus an internal switchboard</h3>
<p>Think of the cluster as an office building. <strong>Each pod is a room with its own number</strong> (an IP address) — no number repeats anywhere in the building. Someone in one room calls another room directly by number, with no receptionist translating. That is Kubernetes' <strong>network model</strong>. The <strong>plumbing</strong> that connects rooms is <strong>CNI</strong> (Container Network Interface): whenever a new room is built, the plumber (the CNI plugin) is called in to lay the wire and assign the number. A <strong>Service</strong> is an internal <em>switchboard</em> number ("dial 40 for the API team"): 40 belongs to no room, but on every floor an employee (<strong>kube-proxy</strong>) keeps a notebook saying "40 currently forwards to these rooms" and transfers the call.</p>
<h3>2. The four promises of the network model — and the three kinds of address you will meet</h3>
<p>According to the kubernetes.io page <a href="https://kubernetes.io/docs/concepts/services-networking/" target="_blank" rel="noopener">Services, Load Balancing, and Networking</a>, the network model requires:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Own IP per pod</span><span class="v">Every pod gets one cluster-wide unique IP address; all containers in a pod share one network namespace, so they reach each other over localhost.</span></div>
  <div class="kv"><span class="k">Pod ↔ pod, no NAT</span><span class="v">Every pod can reach every other pod, same node or different node, directly — with no proxy and no address translation (NAT).</span></div>
  <div class="kv"><span class="k">Node agents ↔ pods on the node</span><span class="v">System daemons of a node (such as the kubelet) can reach every pod on that same node.</span></div>
  <div class="kv"><span class="k">Service = stable virtual address</span><span class="v">Pods come and go and their IPs keep changing; a Service gives a fixed address in front of a group of pods.</span></div>
</div>
<p>The same page also states something worth remembering: <em>on Windows, the "no NAT" rule does not apply to host-network pods</em>. On Linux, a pod with <code>hostNetwork: true</code> simply uses the node's address — an exception you must recognise when reading a pod list. In this lesson that pod is <code>agent-w1</code> in <code>cluster.yaml</code>; the "LƯU Ý" (note) line at the top of the demo output below says it is exempt from the "pod inside its node's block" check because it uses the node IP.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Node address</span><span class="lz-v">Belongs to the VM/server, e.g. 192.168.56.11 — given by your network (Multipass/VPC…)</span></div>
  <div class="lz-layer"><span class="lz-k">Pod address</span><span class="lz-v">From <code>podSubnet</code> (kubeadm) — each node gets a sub-block, e.g. 10.244.1.0/24 for w1; assigned by the CNI</span></div>
  <div class="lz-layer"><span class="lz-k">Service address (ClusterIP)</span><span class="lz-v">From <code>serviceSubnet</code> — a virtual address attached to NO network card; it exists only as kube-proxy rules</span></div>
</div>
<p><strong>Who hands each node its pod block?</strong> When you run <code>kubeadm init</code> you set <code>podSubnet</code>; kubeadm turns it into kube-controller-manager's <code>--cluster-cidr</code> flag, together with <code>--allocate-node-cidrs=true</code>. That controller carves one sub-block per node out of the range, sized by <code>--node-cidr-mask-size</code> (default /24 for IPv4), and writes it into the Node's <code>.spec.podCIDR</code>. But <strong>a CNI is not required to use that block</strong>: Calico by default has its own IPAM (IPPools, split into smaller blocks) and Cilium has its own IPAM mode, so real pod IPs may not fall inside <code>.spec.podCIDR</code>. So the PODCIDR column in sections 6 and 10 only reflects real pod IPs when your CNI uses the Node's <code>podCIDR</code>; otherwise check <code>kubectl get pods -o wide</code> and the CNI's IPAM configuration.</p>
<p>These three ranges <strong>must not overlap</strong> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> had you check that). The next program is a <strong>simulation</strong> that reads <code>cluster.yaml</code> — the three-machine LabFlow cluster of this lesson — and checks the model's invariants on five "broken" clusters. It keeps the real rules: unique pod IP, pod inside its node's block, node blocks not overlapping, podCIDR not overlapping serviceCIDR, and the receiver must see the true source pod IP. It <em>skips</em> real packets, the CNI and routing.</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/01-mo-hinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — các bất biến theo trang "Cluster Networking"/"Services, Load Balancing, and Networking" (kubernetes.io): mỗi pod một IP duy nhất toàn cụm; pod nói chuyện thẳng với mọi pod, không qua NAT.
BỎ QUA: không có gói tin thật, không có CNI, không có định tuyến giữa node.
LƯU Ý: agent-w1 (hostNetwork: true) dùng IP của node w1 (192.168.56.11) nên được miễn kiểm "pod nằm trong dải pod của node"; chỉ bị kiểm IP trùng và IP phải bằng IP node.

== cụm đúng: hợp lệ

== hai pod cùng IP: VI PHẠM
   ✗ IP trùng: api-1 và api-0 cùng 10.244.1.5

== pod ngoài dải của node: VI PHẠM
   ✗ api-0 (10.244.2.9) nằm ngoài dải pod của node w1 (10.244.1.0/24)

== dải pod của hai node đè nhau: VI PHẠM
   ✗ api-1 (10.244.2.7) nằm ngoài dải pod của node w2 (10.244.1.128/25)
   ✗ dải pod của w1 và w2 đè nhau

== podCIDR đè serviceCIDR: VI PHẠM
   ✗ podCIDR 10.100.0.0/16 đè serviceCIDR 10.96.0.0/12

== có SNAT giữa pod (masquerade nhầm): VI PHẠM
   ✗ luồng web-0 → api-1: bên nhận thấy nguồn là IP node 192.168.56.11 thay vì IP pod — có NAT giữa pod</div>
<p>Look closely: the "two node blocks overlap" error drags a "pod outside its block" error with it; and the last one — <em>SNAT between pods</em> — is the quietest: everything still connects, but the receiving app only sees the node's IP. Consequence: logs lose track of which pod called, and every NetworkPolicy rule based on the source pod's IP/labels stops being correct.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Pods reaching the internet is also un-NATed".</strong> Wrong. The "no NAT" promise is about pod ↔ pod inside the cluster. Traffic leaving the cluster is usually source-rewritten to the node IP (masquerade) because the outside network has no route to the pod range — that is normal. The real trap is NAT <em>between pods</em>, or between a pod and a node of the same cluster.</p></div>
<h3>3. CNI: a program that gets called — and the plugin-chain convention</h3>
<p>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> showed that the runtime executes a program in <code>/opt/cni/bin</code>, passing the command in the environment variable <code>CNI_COMMAND</code> (ADD/DEL/CHECK/VERSION…), the JSON config on stdin, and reading a JSON result from stdout. This lesson continues with the part of the specification (<a href="https://github.com/containernetworking/cni" target="_blank" rel="noopener">repo containernetworking/cni, file SPEC.md</a>) that 2.3 left out: the <strong>plugin chain</strong>. A config file in <code>/etc/cni/net.d</code> may be a <em>conflist</em> — a <code>plugins</code> list run one after another. On ADD: the first plugin creates the interface and assigns the IP; each later plugin receives <code>prevResult</code> (the previous plugin's result) and must pass it through or modify it — for instance a port-mapping plugin adds DNAT rules. On DEL: they run in <strong>reverse order</strong>. According to SPEC.md as read while writing, the spec is at version 1.1.0 and defines the commands <code>ADD</code>, <code>DEL</code>, <code>CHECK</code>, <code>STATUS</code>, <code>GC</code> and <code>VERSION</code>; a plugin exits 0 on success and non-zero with an error JSON on failure.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubelet → runtime (CRI)</span><span class="lz-d">The kubelet asks for the pod sandbox (the shared network space) to be created.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">runtime reads the conflist</span><span class="lz-d">Picks a file in <code>/etc/cni/net.d</code> (2.3: by default only one file is loaded).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">ADD plugin 1 (bridge/veth + IPAM)</span><span class="lz-d">Creates the veth pair, assigns the IP — prints a JSON result.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">ADD plugin 2… (portmap, bandwidth…)</span><span class="lz-d">Receives <code>prevResult</code>, does its own job, passes it on.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The pod has an IP</span><span class="lz-d">The kubelet records the IP in the pod status; on pod deletion DEL runs in reverse order.</span></div>
</div>
<p>Below is a <strong>simulation</strong> of a "runtime" calling a chain of two toy plugins from <code>10-labflow-chuoi.conflist</code>. The plugin processes really run via <code>child_process</code> and follow the env-vars + stdin + stdout protocol, but they <em>create no veth, touch no network namespace, and edit no iptables</em>. Notice: IPs are handed out in order, DEL runs <code>portmap-toy</code> before <code>bridge-toy</code>, the old IP is reused, and the two error cases return JSON with a non-zero exit code.</p>
<pre><code class="language-json">{
  "cniVersion": "1.1.0",
  "name": "labflow-toy",
  "plugins": [
    { "type": "bridge-toy", "subnet": "10.244.1.0/24" },
    { "type": "portmap-toy", "capabilities": { "portMappings": true } }
  ]
}</code></pre>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/03-cni-chuoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy ước theo đặc tả CNI (github.com/containernetworking/cni, SPEC.md): lệnh trong CNI_COMMAND, cấu hình JSON qua stdin, kết quả JSON qua stdout; chuỗi plugin: ADD theo thứ tự, DEL ngược thứ tự, plugin sau nhận prevResult.
BỎ QUA: không tạo veth/bridge thật, không network namespace, không iptables.

== 0. VERSION (runtime hỏi plugin hỗ trợ bản nào)
   {"cniVersion":"1.1.0","supportedVersions":["0.4.0","1.0.0","1.1.0"]}

== 1. pod đầu: ADD cả chuỗi (có ánh xạ cổng host 8080 → 3000)
   ADD bridge-toy → mã 0
   [portmap-toy] (đồ chơi) sẽ thêm luật DNAT: hostPort 8080/tcp → 10.244.1.2:3000
   ADD portmap-toy → mã 0
   kết quả cuối: ip=10.244.1.2/24 gw=10.244.1.1 route=[{"dst":"0.0.0.0/0","gw":"10.244.1.1"}]

== 2. pod thứ hai
   ADD bridge-toy → mã 0
   [portmap-toy] (đồ chơi) sẽ thêm luật DNAT: không có ánh xạ
   ADD portmap-toy → mã 0
   kết quả cuối: ip=10.244.1.3/24

== 3. xoá pod đầu: DEL theo thứ tự NGƯỢC, rồi pod mới tái dùng IP
   DEL portmap-toy → mã 0
   DEL bridge-toy → mã 0
   ADD bridge-toy → mã 0
   [portmap-toy] (đồ chơi) sẽ thêm luật DNAT: không có ánh xạ
   ADD portmap-toy → mã 0
   pod mới nhận: ip=10.244.1.2/24

== 4. lỗi: chạy plugin nối chuỗi mà không có prevResult
   mã thoát 1, stdout: {"cniVersion":"1.1.0","code":101,"msg":"plugin nối chuỗi cần prevResult từ plugin đứng trước"}

== 5. lỗi: thiếu biến CNI_NETNS
   mã thoát 1, stdout: {"cniVersion":"1.1.0","code":101,"msg":"thiếu biến môi trường CNI_NETNS"}</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "CNI also provides Services and load balancing".</strong> No. The CNI only handles <em>the pod having a network interface, an IP, and a route to other pods</em>. The Service address and backend choice belong to kube-proxy (or to a CNI such as Cilium if it replaces kube-proxy entirely — the topic of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>). If the CNI is installed and Services still do not work, look at kube-proxy.</p></div>
<h3>4. A Service is a virtual address: no network card carries it</h3>
<p>You have created Services many times. What nobody said: <strong>a ClusterIP sits on no network interface</strong>. No machine "owns" 10.96.40.10; the address only means something because every node has a rule saying "a packet to 10.96.40.10 port 80 gets its destination rewritten to one pod". That is why, in iptables mode, pinging a ClusterIP <em>usually</em> gets no answer — the rule only matches the Service's protocol and port, so an ICMP packet is neither rewritten nor accepted by any interface (IPVS mode differs: it binds Service IPs to a dummy interface <code>kube-ipvs0</code>, so ping may be answered). You can try it yourself right after this section. The command below is type 1 (really run): the <code>kubectl</code> client generates a Service without a cluster, then js-yaml reads it back.</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/02-kubectl-service.mjs</code></pre>
<div class="out">$ kubectl create service clusterip labflow-api --tcp=80:3000 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}

đọc lại bằng js-yaml: Service/labflow-api type=ClusterIP port=80 targetPort=3000 selector={"app":"labflow-api"}
lưu ý: bản sinh ra KHÔNG có clusterIP — địa chỉ ảo do kube-apiserver cấp từ serviceCIDR khi Service được tạo thật.</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A web pod sends a packet to 10.96.40.10:80</div><div class="lz-nsub">It only knows the "Service address", not which pod is behind it (the name <code>labflow-api</code> was turned into this IP by CoreDNS — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The packet enters the node's netfilter</div><div class="lz-nsub">In the <code>nat</code> table, the KUBE-SERVICES chain (built by kube-proxy) matches "destination = Service IP + port".</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pick a backend, rewrite the destination (DNAT)</div><div class="lz-nsub">The rule jumps into the Service's chain and then an endpoint chain, where <code>DNAT</code> rewrites the destination to a pod IP, e.g. 10.244.2.7:3000. The kernel remembers the pair (conntrack).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Routed like any normal packet to the pod IP</div><div class="lz-nsub">From here it is the CNI's job: the node knows the way to the other node's pod block (6.2 covers overlay versus direct routing).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The reply is translated back</div><div class="lz-nsub">Thanks to conntrack the reply's source is rewritten from the pod IP back to the Service IP — the web pod believes it talked to 10.96.40.10 the whole time.</div></div></div>
</div>
<p>Looking at that path you can see why the work is split in two: <strong>the CNI owns step 4</strong> (pod ↔ pod), <strong>kube-proxy owns steps 2–3</strong> (virtual address → pod). Whatever breaks, debug it where it breaks — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> follows this exact path when a Service has no endpoints.</p>
<pre><code class="language-bash"># Try it yourself (needs a real cluster and the labflow-api Service of section 6): from a POD, not from a node
CIP=$(kubectl get svc labflow-api -o jsonpath='{.spec.clusterIP}')
kubectl run probe --rm -it --restart=Never --image=busybox:1.36 -- sh -c "ping -c1 -W2 $CIP; wget -qO- -T3 http://$CIP:80 | head -n 3"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>ping</code> usually reports 100% packet loss (iptables mode), while <code>wget</code> (or <code>curl</code> if the image has it) to <code>http://$CIP:80</code> returns the nginx page. Same address, ping dead but HTTP alive — the proof that a ClusterIP is just a rule matching protocol + port. If your cluster runs IPVS, ping may be answered. <strong>Done when:</strong> you have seen the two different results for one ClusterIP with your own eyes.</p></div>
<h3>5. kube-proxy: three modes — iptables, IPVS, nftables</h3>
<p><strong>kube-proxy</strong> runs on every node (kubeadm installs it as a DaemonSet in <code>kube-system</code> — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>). It watches Services and <strong>EndpointSlices</strong> (the list of pod IPs behind a Service; each endpoint carries a Ready status, and kube-proxy only uses the Ready ones) from the kube-apiserver and writes rules into the kernel. On Linux there are three modes, chosen with the <code>mode</code> field of <code>KubeProxyConfiguration</code> (or the <code>--proxy-mode</code> flag). According to the <a href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">Virtual IPs and Service Proxies</a> page (I read the whole page on 10 December 2026; it is written for Kubernetes 1.37): the default is <code>iptables</code>, and the page only says in general terms that "a future version" will change the default to <code>nftables</code> — no version number, so do not treat it as a firm schedule. The page itself advises setting <code>mode</code> explicitly so an upgrade does not change the backend unexpectedly. The version milestones below are as of the page read on 10 December 2026; reopen the page to check before planning an upgrade.</p>
<table><thead><tr><th>Mode</th><th>How it works</th><th>What to remember (per the Virtual IPs page)</th></tr></thead><tbody>
<tr><td><code>iptables</code></td><td>iptables rule chains; one rule per endpoint, backend chosen at random.</td><td>The default. Chains are walked sequentially, so many Services means many rules (the count below shows it).</td></tr>
<tr><td><code>ipvs</code></td><td>Uses IPVS (an in-kernel load balancer with a hash-table lookup).</td><td><strong>Deprecated since Kubernetes 1.35</strong>; the page (read 10 Dec 2026) says it will be disabled by default from 1.40 (re-enable with the <code>KubeProxyIPVS</code> feature gate) and removed entirely in 1.43. Do not pick it for a new cluster.</td></tr>
<tr><td><code>nftables</code></td><td>nftables rules (the kernel's successor to iptables).</td><td>Linux only, needs <strong>kernel 5.13 or later</strong>. The page says it installs no workaround for the pre-6.1 kernel conntrack bug that iptables mode installs.</td></tr>
</tbody></table>
<p>The next program is a <strong>simulation</strong>: it reads <em>the very file</em> <code>services.yaml</code> (two Services with endpoints, one without, and one endpoint <code>ready: false</code>) and prints rules in the <em>shape</em> of all three modes, then picks a backend 9000 times. It keeps the true rules: only Ready endpoints are used; iptables picks at random with cascading probabilities (1/3, then 1/2, then the rest); a Service with no endpoints is rejected (REJECT). It <em>skips</em>: the real chain names (kube-proxy uses <code>KUBE-SVC-…</code> chains with a hash suffix — the lesson shortens them to readable names), KUBE-MARK-MASQ, NodePort, affinity, IPv6. The nftables part is only a sketch of the "map + random pick" idea, <em>not</em> the output of <code>nft list</code>. The pick counts are one run with a fixed seed.</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/04-luat-proxy.mjs</code></pre>
<div class="out">đọc: Service/labflow-api
đọc: EndpointSlice/labflow-api-abcde
đọc: Service/labflow-web
đọc: EndpointSlice/labflow-web-fghij
đọc: Service/labflow-cache

MÔ PHỎNG (không phải kube-proxy thật) — hình dạng luật theo trang "Virtual IPs and Service Proxies" (kubernetes.io): iptables chọn backend ngẫu nhiên, DNAT sang pod; chỉ endpoint Ready được dùng; Service không có endpoint thì bị từ chối.
BỎ QUA: tên chain thật (KUBE-SVC-&lt;băm&gt;), KUBE-NODEPORTS, SNAT/masquerade đầy đủ, affinity, conntrack, IPv6. Tên trong bài được rút gọn.

===== (a) dạng iptables (bảng nat, rút gọn) =====
*nat
-A KUBE-SERVICES -d 10.96.40.10/32 -p tcp --dport 80 -j KUBE-SVC-LABFLOW-API
-A KUBE-SVC-LABFLOW-API -m statistic --mode random --probability 0.33333 -j KUBE-SEP-LABFLOW-API-1
-A KUBE-SEP-LABFLOW-API-1 -j DNAT --to-destination 10.244.1.5:3000
-A KUBE-SVC-LABFLOW-API -m statistic --mode random --probability 0.50000 -j KUBE-SEP-LABFLOW-API-2
-A KUBE-SEP-LABFLOW-API-2 -j DNAT --to-destination 10.244.2.7:3000
-A KUBE-SVC-LABFLOW-API -j KUBE-SEP-LABFLOW-API-3
-A KUBE-SEP-LABFLOW-API-3 -j DNAT --to-destination 10.244.2.8:3000
-A KUBE-SERVICES -d 10.96.40.11/32 -p tcp --dport 80 -j KUBE-SVC-LABFLOW-WEB
-A KUBE-SVC-LABFLOW-WEB -m statistic --mode random --probability 0.50000 -j KUBE-SEP-LABFLOW-WEB-4
-A KUBE-SEP-LABFLOW-WEB-4 -j DNAT --to-destination 10.244.1.6:8080
-A KUBE-SVC-LABFLOW-WEB -j KUBE-SEP-LABFLOW-WEB-5
-A KUBE-SEP-LABFLOW-WEB-5 -j DNAT --to-destination 10.244.2.9:8080
*filter
-A KUBE-SERVICES -d 10.96.40.12/32 -p tcp --dport 6379 -j REJECT   # labflow-cache: không có endpoint sẵn sàng

===== (b) dạng IPVS (giống đầu ra ipvsadm -Ln, rút gọn) =====
TCP  10.96.40.10:80 rr
  -&gt; 10.244.1.5:3000  Masq  1
  -&gt; 10.244.2.7:3000  Masq  1
  -&gt; 10.244.2.8:3000  Masq  1
TCP  10.96.40.11:80 rr
  -&gt; 10.244.1.6:8080  Masq  1
  -&gt; 10.244.2.9:8080  Masq  1

===== (c) dạng nftables (sơ đồ rút gọn, KHÔNG phải đầu ra nft list) =====
table ip kube-proxy {
  chain services { ip daddr . meta l4proto . th dport vmap @service-ips }
  chain svc-labflow-api { numgen random mod 3 vmap { 0 : dnat to 10.244.1.5:3000, 1 : dnat to 10.244.2.7:3000, 2 : dnat to 10.244.2.8:3000 } }
  chain svc-labflow-web { numgen random mod 2 vmap { 0 : dnat to 10.244.1.6:8080, 1 : dnat to 10.244.2.9:8080 } }
  # labflow-cache: không có endpoint → reject
}

===== mô phỏng chọn backend: 9000 kết nối tới labflow-api (hạt giống cố định, một lần chạy) =====
iptables (xác suất nối tầng): {"10.244.1.5:3000":3052,"10.244.2.7:3000":2932,"10.244.2.8:3000":3016}
ipvs rr (lần lượt):           {"10.244.1.5:3000":3000,"10.244.2.7:3000":3000,"10.244.2.8:3000":3000}
nftables (numgen random):     {"10.244.1.5:3000":3009,"10.244.2.7:3000":3001,"10.244.2.8:3000":2990}
endpoint 10.244.1.9 (Ready=false) không xuất hiện ở bất kỳ chế độ nào; labflow-cache (không có EndpointSlice) → REJECT.</div>
<p>Two things to notice. One: the first rule's probability is 0.33333, not 0.5 — a later rule only "sees" a packet when the earlier one did not catch it, so splitting evenly across three means 1/3, then 1/2, then the rest. Do not read the second rule's "0.5" as half of the total: it is half of <em>what is left</em>. Add the three shares: pod 1 gets 1/3; pod 2 gets (2/3 × 1/2) = 1/3; pod 3 gets (2/3 × 1/2 × 1) = 1/3 — equal. Two: the not-Ready endpoint <code>10.244.1.9</code> is still in the EndpointSlice (with <code>ready: false</code>) but entirely absent from the rules — this is why the <em>readiness probe</em> decides whether a pod receives traffic. Now count how large the sequential-rule model gets when a cluster has many Services:</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/05-chi-phi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đo hiệu năng thật) — mô hình của bài: mỗi Service có 1 luật khớp ở KUBE-SERVICES + (1 luật chọn + 1 luật DNAT) cho mỗi endpoint. Chuỗi luật iptables được duyệt TUẦN TỰ; IPVS tra bảng băm, nftables tra map.
BỎ QUA: thời gian thật, cache, tối ưu của kernel, chi phí nạp lại luật (đó mới là chỗ đau thật — hãy đo trên cụm của bạn).

Số Service | luật iptables (E=3 endpoint/Service) | phép so khớp tới Service CUỐI (iptables) | IPVS/nftables
        10 |                                   70 |                                       10 | 1 lần tra
       100 |                                  700 |                                      100 | 1 lần tra
      1000 |                                 7000 |                                     1000 | 1 lần tra
      5000 |                                35000 |                                     5000 | 1 lần tra

Ghi chú: số dòng luật là số đếm từ công thức của mô hình trên; còn thời gian thật phụ thuộc kernel, CPU và cách kube-proxy nạp luật.</div>
<div class="callout warn"><p>This is the lesson's <strong>counting model</strong>, not a performance measurement. What it shows is the <em>shape</em> of the cost: the number of rules grows linearly with Services × endpoints. Real time (especially the cost of <em>reloading rules</em> every time an endpoint changes) depends on kernel and CPU — if your cluster has thousands of Services, measure on it; trust no number in this lesson.</p></div>
<p><strong>One more group of rules the simulation skips: masquerade.</strong> kube-proxy reads <code>clusterCIDR</code> (the <code>--cluster-cidr</code> flag, or the <code>clusterCIDR</code> field in the ConfigMap) to tell traffic from pods inside the cluster apart from traffic coming in from outside. A packet to a ClusterIP whose source is <em>not</em> in <code>clusterCIDR</code> is marked via the <code>KUBE-MARK-MASQ</code> chain so its source is rewritten (SNAT) to the node IP, which makes the reply come back to the very node that did the DNAT. Set <code>clusterCIDR</code> wrongly and the SNAT is wrong: in-cluster pods are treated as "outside" and lose their source IP (breaking NetworkPolicy and logs), or outside traffic is not source-rewritten and replies go astray. That is why section 10 has you check that <code>clusterCIDR</code> matches <code>podSubnet</code>. NodePort uses the same mechanism — see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">lesson 6.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Picking IPVS for a new cluster "because it sounds faster".</strong> According to the Virtual IPs page (read 10 Dec 2026), <code>ipvs</code> mode is deprecated since 1.35, due to be disabled by default in 1.40 and removed in 1.43 — recheck on the page before you commit. A new self-managed cluster should stay on <code>iptables</code> (the default) or consider <code>nftables</code> if the kernel is new enough, and set <code>mode</code> explicitly — then put these milestones into the upgrade plan (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>).</p></div>
<h3>6. Step by step: look at the real rules on your own node</h3>
<p>This part is type 2: commands for you to type on the three VMs built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>. Start with which mode kube-proxy runs, then the traces the CNI left on the node.</p>
<pre><code class="language-bash"># 1) kube-proxy mode: the ConfigMap kubeadm created
kubectl -n kube-system get ds kube-proxy
kubectl -n kube-system get cm kube-proxy -o yaml | grep -E "mode:|clusterCIDR"
# On a node (SSH into w1): kube-proxy's metrics port
curl -s localhost:10249/proxyMode; echo
# 2) What the CNI left behind
ls /etc/cni/net.d /opt/cni/bin
ip -br addr
ip route
# 3) The pod CIDR each node received
kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the first line of <code>get ds kube-proxy</code> shows DESIRED = CURRENT = READY = 3 (one pod per node). The ConfigMap filter shows <code>mode:</code> — on a default kubeadm cluster usually an empty string, meaning iptables — and a <code>clusterCIDR</code> equal to the <code>podSubnet</code> you set in 2.2. <code>curl …/proxyMode</code> prints the running mode name (for example <code>iptables</code>); port 10249 listens on localhost only by default so it must run on the node itself, and it can be changed via <code>metricsBindAddress</code> — if there is no output, read <code>mode:</code> in the ConfigMap (empty = iptables) or the kube-proxy log (<code>kubectl -n kube-system logs &lt;kube-proxy pod&gt; | grep -i proxier</code> shows a line like "Using iptables Proxier"). <code>ls</code> shows a config file like <code>10-….conflist</code> in <code>/etc/cni/net.d</code> and the plugin programs in <code>/opt/cni/bin</code> (names depend on the CNI you installed). <code>ip -br addr</code> shows the CNI's interface and the pods' veth ends (names depend on the CNI). The PODCIDR column shows one sub-block of <code>podSubnet</code> per node. The PODCIDR column reflects real pod IPs only if the CNI uses the Node's <code>podCIDR</code> (see section 2). <strong>Done when:</strong> you can state the kube-proxy mode and each node's pod block.</p></div>
<p>Next: create a real Service and find its rules in the kernel. Use the <code>nginx:1.27</code> image as a stand-in for LabFlow's API.</p>
<pre><code class="language-bash">kubectl create deployment labflow-api --image=nginx:1.27 --replicas=3
kubectl expose deployment labflow-api --port=80 --target-port=80
kubectl get endpointslices -l kubernetes.io/service-name=labflow-api
CIP=$(kubectl get svc labflow-api -o jsonpath='{.spec.clusterIP}')
echo "$CIP"
# SSH into a node, then (iptables mode):
sudo iptables-save -t nat | grep "$CIP"
sudo iptables-save -t nat | grep -E "KUBE-SVC-" | head -n 20
# if the cluster runs nftables:
sudo nft list ruleset | grep -n "$CIP" | head</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>get endpointslices</code> lists one EndpointSlice whose ENDPOINTS are three pod IPs inside the pod block. <code>iptables-save … | grep "$CIP"</code> prints at least one line <code>-A KUBE-SERVICES -d &lt;ClusterIP&gt;/32 -p tcp … --dport 80 … -j KUBE-SVC-…</code>; following that <code>KUBE-SVC-…</code> chain you see three <code>KUBE-SEP-…</code> chains, the first rule with <code>--probability 0.33333…</code>, the middle near 0.5 and the last with no probability; each SEP chain holds a <code>DNAT --to-destination &lt;pod IP&gt;:80</code> rule. KUBE-SVC/KUBE-SEP names contain a hash so they differ per cluster — only the shape matters. (With nftables the rule lines look different but still contain the ClusterIP and the three pod IPs.) <strong>Done when:</strong> you can match every DNAT target IP to an IP in the EndpointSlice. Then run <code>kubectl scale deployment labflow-api --replicas=2</code>, wait a few seconds and repeat: the Service's SEP chain count must drop accordingly.</p></div>
<h3>7. How it breaks — and two real stories</h3>
<table><thead><tr><th>Symptom</th><th>Suspect first</th><th>Where to look</th></tr></thead><tbody>
<tr><td>A new pod stuck in <code>ContainerCreating</code>, events mention sandbox/network</td><td>CNI: missing config file or a failing plugin</td><td><code>/etc/cni/net.d</code>, <code>/opt/cni/bin</code>, <code>journalctl -u containerd</code></td></tr>
<tr><td>Pods on the same node reach each other, across nodes they do not</td><td>The path between nodes: routing/overlay/firewall between nodes</td><td>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>; <code>ip route</code> on both nodes</td></tr>
<tr><td>Calling a pod by IP works, calling the Service ClusterIP hangs</td><td>kube-proxy not running or stale rules</td><td><code>kubectl -n kube-system get pods -l k8s-app=kube-proxy</code>, the nat rules</td></tr>
<tr><td>The ClusterIP works, the Service name fails</td><td>DNS</td><td>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>A Service has a ClusterIP but is refused instantly</td><td>No Ready endpoints (REJECT)</td><td>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a></td></tr>
</tbody></table>
<p>Two real stories, told only to the extent a source exists (k8s.af — the catalogue of Kubernetes failure stories). <strong>Reddit, Pi-Day, 14 March 2023:</strong> when upgrading a cluster from 1.23 to 1.24, the label <code>node-role.kubernetes.io/master</code> no longer existed. Calico's <em>route reflectors</em> (the nodes that act as route-exchange hubs) were selected by exactly that label, so after the upgrade no node was selected as a route reflector and the cluster network broke. Lesson: <em>an upgrade can rename something your network configuration depends on</em>; read the release notes before upgrading (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>). <strong>Datadog, 8 March 2023:</strong> <code>systemd-networkd</code> deleted routes managed by Cilium, breaking networking on part of the nodes. Lesson: pod networking depends on the <em>operating system's</em> network configuration — an OS patch/upgrade must come with a pod-network check, not just "the machine still boots".</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Read the original postmortems (Reddit, Datadog…) to see how cluster networking really fails.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Trap — Stopping kube-proxy "just to test" and forgetting it.</strong> In iptables mode the rules already loaded stay in the kernel when it stops — existing Services keep working, so nothing looks wrong. But new or changed endpoints are <em>not</em> updated: the next rollout leaves the Service pointing at dead pod IPs. It breaks late and far from where you made the change — confirm kube-proxy is running after any change in kube-system.</p></div>
<h3>8. For cuongthai.com: how this is done today, and when it is worth it</h3>
<p>cuongthai.com runs Docker Compose on one VPS, no cluster. Its "network model" is far simpler: containers sit on a Docker bridge network and call each other by service name; nginx is the only door in from Cloudflare. Docker also writes iptables/NAT rules for published ports (you saw this in <a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5</a>) — that is the relative of the DNAT kube-proxy does for a Service. The difference: on one machine a single rule book is enough; Kubernetes must do it <em>consistently across dozens of nodes</em> and update it whenever pods change. As long as cuongthai.com is one VPS you need neither a CNI nor kube-proxy; they pay off when many machines need one flat pod network, like the customer self-hosted clusters you may meet on your OJT.</p>
<h3>9. How companies do this</h3>
<ul>
<li><strong>Address ranges are planned in advance</strong>: podSubnet and serviceSubnet are written in the kubeadm config file kept in Git and checked against the company network so they do not overlap the VPN/internal networks — changing them after the cluster runs is almost impossible.</li>
<li><strong>Choosing the CNI and the kube-proxy mode is an architecture decision</strong>, with the reason recorded; changes go through a change request like any change to the control plane.</li>
<li><strong>Network checks after every upgrade and every OS patch round</strong>: a small suite (pod ↔ pod across nodes, calling a Service, DNS resolution) runs automatically — exactly the lesson of the two incidents in section 7.</li>
<li><strong>A "Service does not respond" runbook</strong> goes in order: is the pod Ready? → does the EndpointSlice have IPs? → is kube-proxy running? → are the rules on the node? → the CNI.</li>
<li><strong>Managed clusters (EKS/GKE/AKS)</strong>: the provider runs the control plane, but choosing the CNI, managing address ranges, kube-proxy or its replacement is still your team's job; pod addresses may come straight from the cloud network — then running out of addresses is a real incident.</li>
</ul>
<h3>10. Exam-style task (practice task — not a real exam question)</h3>
<p><strong>Task (suggested 8 minutes):</strong> On the LabFlow cluster, write the running kube-proxy mode to <code>/tmp/proxy-mode.txt</code>, write each node's pod block to <code>/tmp/pod-cidrs.txt</code> (one <code>node-name block</code> per line), and check whether kube-proxy's <code>clusterCIDR</code> matches the <code>podSubnet</code>. The program below is a <strong>simulation</strong> of the config-reading step on the file <code>kube-proxy-configmap.yaml</code> (the shape of the ConfigMap kubeadm creates, not kubectl output).</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/06-de-thi.mjs</code></pre>
<div class="out">MÔ PHỎNG — đọc tệp kube-proxy-configmap.yaml của bài (dữ liệu giả lập hình dạng ConfigMap kubeadm), không phải cụm thật.
kind=KubeProxyConfiguration apiVersion=kubeproxy.config.k8s.io/v1alpha1
mode="" → chế độ hiệu lực: iptables (mode rỗng = mặc định trên Linux)
clusterCIDR=10.244.0.0/16 so với podSubnet kubeadm=10.244.0.0/16: KHỚP
nếu đổi mode thành "ipvs": chế độ này đã bị đánh dấu deprecated (xem trang Virtual IPs) — không chọn cho cụm mới
nếu đổi mode thành "nftables": cần kernel 5.13 trở lên theo trang Virtual IPs; sau khi sửa phải khởi động lại pod kube-proxy</div>
<p>The solution, as commands on the cluster:</p>
<pre><code class="language-bash"># mode: from the metrics port on a node (an empty mode in the ConfigMap = iptables)
ssh w1 'curl -s localhost:10249/proxyMode' &gt; /tmp/proxy-mode.txt
kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR --no-headers &gt; /tmp/pod-cidrs.txt
kubectl -n kube-system get cm kube-proxy -o yaml | grep clusterCIDR
cat /tmp/proxy-mode.txt /tmp/pod-cidrs.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>/tmp/proxy-mode.txt</code> holds one word (for example <code>iptables</code>); <code>/tmp/pod-cidrs.txt</code> has exactly three lines, each a node name and a sub-block of <code>podSubnet</code>; the <code>clusterCIDR</code> line shows the same range as the <code>podSubnet</code> you set at <code>kubeadm init</code>. If the <code>curl</code> on w1 prints nothing (the metrics port was changed via <code>metricsBindAddress</code>), take the mode from <code>mode:</code> in the ConfigMap (empty = iptables) or from the kube-proxy log ("Using iptables Proxier"). <strong>Done when:</strong> both files have the right content and you can explain why an empty <code>mode</code> means iptables.</p></div>
<h3>11. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "How do two pods on different nodes talk? Is there NAT?"</strong><br>Sample: each pod has its own IP from its node's pod block; the CNI handles the path between nodes so a pod calls the other pod's IP directly, no NAT. <em>Dig deeper:</em> and to the internet? — usually masqueraded to the node IP. <em>Common mistake:</em> saying "everything in Kubernetes is NATed" or confusing a Service with a pod.</li>
<li><strong>(Intern/fresher) "What is a ClusterIP? Can you ping it?"</strong><br>Sample: a stable virtual address on no network card, just kube-proxy rules rewriting the destination to a pod; in iptables mode it usually does not answer ping because the rule only matches the Service's protocol+port. <em>Dig deeper:</em> in which table do the rules live? — nat (and filter for the reject case). <em>Mistake:</em> thinking a ClusterIP is a real machine/proxy.</li>
<li><strong>(1–2 years) "If kube-proxy dies, does the Service go down?"</strong><br>Sample: already-loaded rules stay in the kernel so existing Services keep working (iptables mode), but new or changed endpoints are not updated, and the next rollout will point at dead pods. <em>Dig deeper:</em> why a DaemonSet? — every node needs its own copy. <em>Mistake:</em> answering "it dies immediately" or "no problem".</li>
<li><strong>(3+ years) "iptables, IPVS, nftables: which for a new cluster, and why?"</strong><br>Sample: iptables is the stable default; IPVS has been deprecated since 1.35 (per the page read 10 Dec 2026) so it is out; nftables is the candidate replacement if the kernel is ≥ 5.13 and rehearsed — the page promises no date for changing the default; record the decision and try it on a staging cluster. <em>Dig deeper:</em> the main cost with many Services? — reloading rules each time endpoints change; and Cilium can replace kube-proxy entirely (6.2). <em>Mistake:</em> choosing on "I heard it is faster" without measuring.</li>
</ol>
<h3>12. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">Lesson 6.2</a> — choosing and operating a CNI (Calico, Cilium, Flannel); overlay versus direct routing; Cilium replacing kube-proxy.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">Lesson 6.3</a> — CoreDNS: how a Service name becomes a ClusterIP.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">Lesson 6.4</a> — Services from the admin side: EndpointSlices, NodePort, externalTrafficPolicy.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">Chapter 6 lab</a> and the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">chapter 6 quiz</a> — checking each layer of the cluster network.</li>
<li>On the Linux side: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux 14.4 — nftables</a>.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On the LabFlow cluster, run the commands in section 6 and write down: the kube-proxy mode, the pod blocks of the three nodes, the ClusterIP of <code>labflow-api</code>.</li>
<li>Create a 3-replica Deployment + Service, find the <code>KUBE-SERVICES</code> rule for the ClusterIP and the three <code>KUBE-SEP-…</code> chains; match the DNAT target IPs with <code>kubectl get endpointslices</code>.</li>
<li>Scale down to 2 (<code>kubectl scale … --replicas=2</code>), wait a few seconds, look the rules up again: one SEP chain disappears.</li>
<li>Run <code>node chay/cka-6-1-mo-hinh-mang/01-mo-hinh.mjs</code>, edit <code>cluster.yaml</code> to create a new error of your own (e.g. a node IP inside podCIDR) and see whether the simulation catches it.</li>
</ol><p><strong>Done when:</strong> you can show three DNAT IPs matching the three EndpointSlice IPs, and with two replicas exactly two SEP chains remain for that Service.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Network model</span><span class="v">The conventions: one IP per pod, pod ↔ pod without NAT, node agents ↔ pods on the node.</span></div>
  <div class="kv"><span class="k">CNI (Container Network Interface)</span><span class="v">The spec the runtime uses to call plugins that wire a pod: ADD/DEL/CHECK/VERSION…</span></div>
  <div class="kv"><span class="k">conflist (CNI config list)</span><span class="v">A JSON file listing plugins run in sequence; ADD in order, DEL in reverse.</span></div>
  <div class="kv"><span class="k">prevResult</span><span class="v">The JSON result of the previous plugin, handed to the next one.</span></div>
  <div class="kv"><span class="k">ClusterIP (a Service's virtual IP)</span><span class="v">An address on no network card; it exists only as kube-proxy rules.</span></div>
  <div class="kv"><span class="k">EndpointSlice</span><span class="v">The list of pod IPs behind a Service, with a Ready status.</span></div>
  <div class="kv"><span class="k">DNAT (destination NAT)</span><span class="v">A kernel rule rewriting the destination IP:port to the chosen pod; conntrack remembers it to translate the reply back.</span></div>
  <div class="kv"><span class="k">kube-proxy mode</span><span class="v">iptables (default), ipvs (deprecated since 1.35 per the page read 10 Dec 2026), nftables.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Network model: one unique IP per pod, pod ↔ pod without NAT; leaving the cluster is usually masqueraded.</li>
<li>The three address ranges (node, pod, Service) must not overlap; NAT between pods is a quiet fault because everything still connects.</li>
<li>The CNI is a program the runtime calls per the spec; plugin chain: ADD in order, DEL reversed, passing prevResult.</li>
<li>A ClusterIP is a virtual address — just kube-proxy's nat rules rewriting the destination to a Ready pod; the CNI owns the pod ↔ pod path, kube-proxy owns the virtual address.</li>
<li>kube-proxy: iptables (default), IPVS (per the page read 10 Dec 2026: deprecated since 1.35, due to be removed in 1.43 — recheck before planning), nftables (needs kernel ≥ 5.13); set <code>mode</code> explicitly.</li>
<li>Debug layer by layer: pod Ready → EndpointSlice → kube-proxy → rules on the node → CNI.</li>
</ul>
<h3>📌 Sources</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Services, Load Balancing, and Networking — the network model</span><span class="lc-sub">The source page stating the Kubernetes network model rules.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies</span><span class="lc-sub">The three kube-proxy modes, IPVS deprecation, the nftables kernel requirement.</span></span>
</a>
<a class="link-card" href="https://github.com/containernetworking/cni" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">containernetworking/cni — the CNI specification (SPEC.md)</span><span class="lc-sub">SPEC.md defines the commands, environment variables, results and plugin chaining.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking (kubernetes.io)</span><span class="lc-sub">The cluster-admin page on networking, leading to how CNIs implement the model.</span></span>
</a></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Mạng của cụm</span>
<h2>Mỗi pod một địa chỉ, không NAT giữa pod — và cách CNI cùng kube-proxy biến lời hứa đó thành luật trong nhân Linux</h2>
<p class="lead">Bài này trả lời: pod nói chuyện với pod khác thế nào, ai cấp địa chỉ cho pod, và địa chỉ ảo của Service thật ra là mấy dòng luật nào nằm trên node. Học xong bạn đọc được luật <code>iptables</code> của một Service, biết kube-proxy đang chạy chế độ nào, và kiểm được mô hình mạng bằng lệnh trên máy ảo của mình.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-6-1-mo-hinh-mang/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-6-1-mo-hinh-mang/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Tường lửa, và gói tin thật ra dừng ở đâu</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">Mạng cho dev 2.3 — NAT, dải IP riêng và mạng Docker</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-5-mang">OS 12.5 — Mạng container bằng tay: veth, bridge, NAT</a>: luật tường lửa/NAT nằm trong nhân (netfilter), một gói tin đi qua các chuỗi luật theo thứ tự, và NAT sửa địa chỉ nguồn hoặc đích rồi nhớ lại để gói trả về được dịch ngược. Bài này không dạy lại điều đó — chỉ chỉ ra Kubernetes dùng chính các luật ấy ở chỗ nào. Phía Kubernetes: <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Bắt đầu tại đây</a> đã giới thiệu cụm, và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">bài 2.3</a> đã cho bạn cài CNI đầu tiên để node hết NotReady.</p></div>
<h3>1. Liên tưởng: toà nhà có số phòng riêng và tổng đài nội bộ</h3>
<p>Hãy nghĩ cụm là một toà nhà văn phòng. <strong>Mỗi pod là một phòng có số riêng</strong> (địa chỉ IP) — số phòng không trùng với phòng nào trong toà. Ai ở phòng này gọi thẳng sang phòng kia chỉ bằng số phòng, không qua lễ tân dịch số. Đó là <strong>mô hình mạng</strong> (network model) của Kubernetes. <strong>Hệ thống ống dẫn</strong> nối các phòng chính là <strong>CNI</strong> (Container Network Interface — giao diện mạng cho container): mỗi khi dựng một phòng mới thì thợ ống nước (plugin CNI) được gọi tới lắp đường dây và cấp số. Còn <strong>Service</strong> là số <em>tổng đài</em> (ví dụ "bấm 40 để gọi bộ phận API"): số 40 không gắn với phòng nào, nhưng ở mỗi tầng có một nhân viên (<strong>kube-proxy</strong>) giữ cuốn sổ ghi "số 40 hiện chuyển tới phòng nào" và tự chuyển máy.</p>
<h3>2. Bốn lời hứa của mô hình mạng — và ba loại địa chỉ bạn sẽ gặp</h3>
<p>Theo trang <a href="https://kubernetes.io/docs/concepts/services-networking/" target="_blank" rel="noopener">Services, Load Balancing, and Networking</a> của kubernetes.io, mô hình mạng đòi hỏi:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Mỗi pod có IP riêng (own IP)</span><span class="v">Mỗi pod có một địa chỉ IP duy nhất trong toàn cụm; mọi container trong pod dùng chung một network namespace (không gian mạng) nên gọi nhau bằng localhost.</span></div>
  <div class="kv"><span class="k">Pod ↔ pod, không NAT</span><span class="v">Mọi pod nói chuyện được với mọi pod khác, cùng node hay khác node, trực tiếp — không qua proxy và không qua dịch địa chỉ (NAT).</span></div>
  <div class="kv"><span class="k">Tác tử trên node ↔ pod trên node</span><span class="v">Tiến trình hệ thống của node (như kubelet) nói chuyện được với mọi pod trên chính node đó.</span></div>
  <div class="kv"><span class="k">Service = địa chỉ ảo ổn định</span><span class="v">Pod sinh ra rồi mất, IP đổi liên tục; Service cho một địa chỉ cố định đứng trước một nhóm pod.</span></div>
</div>
<p>Trang đó cũng nói rõ điều đáng nhớ: <em>trên Windows, quy tắc "không NAT" không áp dụng cho pod dùng mạng của máy chủ (host-network pod)</em>. Còn trên Linux, một pod đặt <code>hostNetwork: true</code> dùng luôn địa chỉ của node — nó là ngoại lệ bạn phải biết khi đọc danh sách pod. Trong bài, pod như vậy là <code>agent-w1</code> trong <code>cluster.yaml</code>; dòng "LƯU Ý" ở đầu output chạy thử bên dưới nói rõ nó được miễn kiểm "pod nằm trong dải pod của node" vì dùng IP node.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Địa chỉ node</span><span class="lz-v">Của máy ảo/máy chủ, ví dụ 192.168.56.11 — do mạng của bạn cấp (Multipass/VPC…)</span></div>
  <div class="lz-layer"><span class="lz-k">Địa chỉ pod</span><span class="lz-v">Từ <code>podSubnet</code> (kubeadm) — mỗi node nhận một khối con, ví dụ 10.244.1.0/24 cho w1; do CNI cấp</span></div>
  <div class="lz-layer"><span class="lz-k">Địa chỉ Service (ClusterIP)</span><span class="lz-v">Từ <code>serviceSubnet</code> — địa chỉ ảo, KHÔNG gắn vào card mạng nào; chỉ tồn tại dưới dạng luật kube-proxy</span></div>
</div>
<p><strong>Ai chia khối pod cho từng node?</strong> Khi <code>kubeadm init</code> bạn đặt <code>podSubnet</code>; kubeadm chuyển nó thành cờ <code>--cluster-cidr</code> của kube-controller-manager, cùng <code>--allocate-node-cidrs=true</code>. Bộ điều khiển này cắt từ dải đó mỗi node một khối con, kích thước theo <code>--node-cidr-mask-size</code> (mặc định /24 cho IPv4), rồi ghi vào <code>.spec.podCIDR</code> của Node. Nhưng <strong>CNI không bắt buộc dùng khối đó</strong>: Calico mặc định có IPAM riêng (IPPool, chia theo khối nhỏ hơn) và Cilium có chế độ IPAM riêng, nên IP pod thật có thể không nằm trong <code>.spec.podCIDR</code>. Vì vậy cột PODCIDR ở mục 6 và mục 10 chỉ phản ánh đúng IP pod khi CNI của bạn dùng <code>podCIDR</code> của Node; nếu không, hãy kiểm <code>kubectl get pods -o wide</code> và cấu hình IPAM của CNI.</p>
<p>Ba dải này <strong>không được đè nhau</strong> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> đã bắt bạn kiểm). Chương trình sau là <strong>mô phỏng</strong> đọc <code>cluster.yaml</code> — mô tả cụm LabFlow ba máy của bài — và kiểm các bất biến của mô hình trên năm cụm "hỏng". Nó giữ đúng quy tắc: IP pod duy nhất, pod nằm trong khối của node, khối các node không đè nhau, podCIDR không đè serviceCIDR, và bên nhận phải thấy đúng IP pod nguồn. Nó <em>bỏ qua</em> gói tin thật, CNI và định tuyến.</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/01-mo-hinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — các bất biến theo trang "Cluster Networking"/"Services, Load Balancing, and Networking" (kubernetes.io): mỗi pod một IP duy nhất toàn cụm; pod nói chuyện thẳng với mọi pod, không qua NAT.
BỎ QUA: không có gói tin thật, không có CNI, không có định tuyến giữa node.
LƯU Ý: agent-w1 (hostNetwork: true) dùng IP của node w1 (192.168.56.11) nên được miễn kiểm "pod nằm trong dải pod của node"; chỉ bị kiểm IP trùng và IP phải bằng IP node.

== cụm đúng: hợp lệ

== hai pod cùng IP: VI PHẠM
   ✗ IP trùng: api-1 và api-0 cùng 10.244.1.5

== pod ngoài dải của node: VI PHẠM
   ✗ api-0 (10.244.2.9) nằm ngoài dải pod của node w1 (10.244.1.0/24)

== dải pod của hai node đè nhau: VI PHẠM
   ✗ api-1 (10.244.2.7) nằm ngoài dải pod của node w2 (10.244.1.128/25)
   ✗ dải pod của w1 và w2 đè nhau

== podCIDR đè serviceCIDR: VI PHẠM
   ✗ podCIDR 10.100.0.0/16 đè serviceCIDR 10.96.0.0/12

== có SNAT giữa pod (masquerade nhầm): VI PHẠM
   ✗ luồng web-0 → api-1: bên nhận thấy nguồn là IP node 192.168.56.11 thay vì IP pod — có NAT giữa pod</div>
<p>Điều đáng nhìn: lỗi "dải pod hai node đè nhau" kéo theo cả lỗi pod nằm ngoài dải; còn lỗi cuối — <em>có SNAT giữa pod</em> — là lỗi âm thầm nhất: mọi thứ vẫn thông, nhưng ứng dụng bên nhận chỉ thấy IP của node. Hậu quả: log mất dấu pod nào gọi, và mọi luật NetworkPolicy dựa trên IP/nhãn pod nguồn ngừng đúng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Pod ra internet cũng không NAT".</strong> Sai. Lời hứa "không NAT" chỉ nói về pod ↔ pod trong cụm. Gói đi ra ngoài cụm thường bị đổi nguồn thành IP node (masquerade) vì mạng bên ngoài không biết đường tới dải pod — điều này bình thường. Bẫy thật là NAT <em>giữa pod</em> hoặc giữa pod và node cùng cụm.</p></div>
<h3>3. CNI: một chương trình được gọi — và quy ước chuỗi plugin</h3>
<p>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> đã cho bạn thấy: runtime chạy một chương trình trong <code>/opt/cni/bin</code>, truyền lệnh qua biến môi trường <code>CNI_COMMAND</code> (ADD/DEL/CHECK/VERSION…), cấu hình JSON qua stdin và đọc kết quả JSON từ stdout. Bài này đi tiếp phần đặc tả (<a href="https://github.com/containernetworking/cni" target="_blank" rel="noopener">repo containernetworking/cni, tệp SPEC.md</a>) mà 2.3 chưa nói: <strong>chuỗi plugin</strong>. Tệp cấu hình ở <code>/etc/cni/net.d</code> có thể là một <em>conflist</em> — danh sách <code>plugins</code> chạy lần lượt. Khi ADD: plugin đầu tạo giao diện và cấp IP; mỗi plugin sau nhận <code>prevResult</code> (kết quả của plugin trước) và phải chuyển tiếp hoặc sửa nó — ví dụ plugin ánh xạ cổng thêm luật DNAT. Khi DEL: chạy <strong>ngược thứ tự</strong>. Theo SPEC.md đọc lúc soạn, đặc tả hiện ở phiên bản 1.1.0 và định nghĩa các lệnh <code>ADD</code>, <code>DEL</code>, <code>CHECK</code>, <code>STATUS</code>, <code>GC</code>, <code>VERSION</code>; plugin thoát mã 0 khi thành công, khác 0 kèm JSON lỗi khi thất bại.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubelet → runtime (CRI)</span><span class="lz-d">kubelet yêu cầu dựng sandbox (không gian mạng chung) của pod.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">runtime đọc conflist</span><span class="lz-d">Chọn tệp trong <code>/etc/cni/net.d</code> (2.3 đã nói: mặc định chỉ nạp một tệp).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ADD plugin 1 (bridge/veth + IPAM)</span><span class="lz-d">Tạo cặp veth, cấp IP — in ra kết quả JSON.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">ADD plugin 2… (portmap, bandwidth…)</span><span class="lz-d">Nhận <code>prevResult</code>, thêm việc của mình, chuyển tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Pod có IP</span><span class="lz-d">kubelet ghi IP vào trạng thái pod; khi pod xoá, DEL chạy ngược thứ tự.</span></div>
</div>
<p>Dưới đây là <strong>mô phỏng</strong> một "runtime" gọi chuỗi hai plugin đồ chơi trong <code>10-labflow-chuoi.conflist</code>. Tiến trình plugin chạy thật bằng <code>child_process</code> và đúng giao thức biến-môi-trường + stdin + stdout, nhưng nó <em>không tạo veth, không đụng network namespace, không sửa iptables</em>. Chú ý: IP được cấp tuần tự, DEL chạy <code>portmap-toy</code> trước <code>bridge-toy</code>, IP cũ được tái dùng, và hai trường hợp lỗi trả JSON với mã thoát khác 0.</p>
<pre><code class="language-json">{
  "cniVersion": "1.1.0",
  "name": "labflow-toy",
  "plugins": [
    { "type": "bridge-toy", "subnet": "10.244.1.0/24" },
    { "type": "portmap-toy", "capabilities": { "portMappings": true } }
  ]
}</code></pre>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/03-cni-chuoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy ước theo đặc tả CNI (github.com/containernetworking/cni, SPEC.md): lệnh trong CNI_COMMAND, cấu hình JSON qua stdin, kết quả JSON qua stdout; chuỗi plugin: ADD theo thứ tự, DEL ngược thứ tự, plugin sau nhận prevResult.
BỎ QUA: không tạo veth/bridge thật, không network namespace, không iptables.

== 0. VERSION (runtime hỏi plugin hỗ trợ bản nào)
   {"cniVersion":"1.1.0","supportedVersions":["0.4.0","1.0.0","1.1.0"]}

== 1. pod đầu: ADD cả chuỗi (có ánh xạ cổng host 8080 → 3000)
   ADD bridge-toy → mã 0
   [portmap-toy] (đồ chơi) sẽ thêm luật DNAT: hostPort 8080/tcp → 10.244.1.2:3000
   ADD portmap-toy → mã 0
   kết quả cuối: ip=10.244.1.2/24 gw=10.244.1.1 route=[{"dst":"0.0.0.0/0","gw":"10.244.1.1"}]

== 2. pod thứ hai
   ADD bridge-toy → mã 0
   [portmap-toy] (đồ chơi) sẽ thêm luật DNAT: không có ánh xạ
   ADD portmap-toy → mã 0
   kết quả cuối: ip=10.244.1.3/24

== 3. xoá pod đầu: DEL theo thứ tự NGƯỢC, rồi pod mới tái dùng IP
   DEL portmap-toy → mã 0
   DEL bridge-toy → mã 0
   ADD bridge-toy → mã 0
   [portmap-toy] (đồ chơi) sẽ thêm luật DNAT: không có ánh xạ
   ADD portmap-toy → mã 0
   pod mới nhận: ip=10.244.1.2/24

== 4. lỗi: chạy plugin nối chuỗi mà không có prevResult
   mã thoát 1, stdout: {"cniVersion":"1.1.0","code":101,"msg":"plugin nối chuỗi cần prevResult từ plugin đứng trước"}

== 5. lỗi: thiếu biến CNI_NETNS
   mã thoát 1, stdout: {"cniVersion":"1.1.0","code":101,"msg":"thiếu biến môi trường CNI_NETNS"}</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "CNI cấp luôn Service và load-balance".</strong> Không. CNI chỉ lo phần <em>pod có giao diện mạng, có IP, có đường tới pod khác</em>. Địa chỉ Service và chọn backend là việc của kube-proxy (hoặc của một CNI như Cilium nếu nó thay hẳn kube-proxy — chủ đề bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>). Cài CNI xong mà Service vẫn không thông thì nhìn sang kube-proxy.</p></div>
<h3>4. Service là địa chỉ ảo: không card mạng nào mang nó</h3>
<p>Bạn đã tạo Service nhiều lần. Điều chưa ai nói: <strong>ClusterIP không nằm trên giao diện mạng nào</strong>. Không có máy nào "sở hữu" 10.96.40.10; địa chỉ đó chỉ có nghĩa vì trên mỗi node có luật nói "gói gửi tới 10.96.40.10 cổng 80 thì đổi đích sang một pod". Vì thế trong chế độ iptables, ping thẳng vào ClusterIP <em>thường</em> không có ai trả lời — luật chỉ khớp đúng giao thức và cổng của Service nên gói ICMP không bị đổi đích, mà cũng không card nào nhận (chế độ IPVS thì khác: nó gắn các IP Service vào một giao diện giả <code>kube-ipvs0</code> nên ping có thể được trả lời). Bạn tự thử ngay bên dưới mục này. Lệnh dưới là loại 1 (chạy thật): <code>kubectl</code> bản client sinh một Service mà không cần cụm, rồi js-yaml đọc lại.</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/02-kubectl-service.mjs</code></pre>
<div class="out">$ kubectl create service clusterip labflow-api --tcp=80:3000 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}

đọc lại bằng js-yaml: Service/labflow-api type=ClusterIP port=80 targetPort=3000 selector={"app":"labflow-api"}
lưu ý: bản sinh ra KHÔNG có clusterIP — địa chỉ ảo do kube-apiserver cấp từ serviceCIDR khi Service được tạo thật.</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pod web gửi gói tới 10.96.40.10:80</div><div class="lz-nsub">Nó chỉ biết "địa chỉ Service", không biết pod nào đứng sau (tên <code>labflow-api</code> đã được CoreDNS đổi thành IP này — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gói đi vào netfilter của node</div><div class="lz-nsub">Trong bảng <code>nat</code>, chuỗi KUBE-SERVICES (kube-proxy dựng) khớp "đích = IP Service + cổng".</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn một backend, đổi đích (DNAT)</div><div class="lz-nsub">Luật nhảy vào chuỗi của Service rồi vào chuỗi của một endpoint, nơi <code>DNAT</code> đổi đích thành IP pod, ví dụ 10.244.2.7:3000. Nhân ghi nhớ cặp này (conntrack).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Định tuyến như gói bình thường tới IP pod</div><div class="lz-nsub">Từ đây là việc của CNI: node biết đường tới khối pod của node kia (6.2 sẽ nói overlay hay định tuyến thẳng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gói trả về được dịch ngược</div><div class="lz-nsub">Nhờ conntrack, nguồn của gói trả lời được đổi từ IP pod về IP Service — pod web tưởng nó nói với 10.96.40.10 từ đầu tới cuối.</div></div></div>
</div>
<p>Nhìn đường đi trên bạn sẽ thấy ngay vì sao hai việc tách đôi: <strong>CNI lo bước 4</strong> (pod ↔ pod), <strong>kube-proxy lo bước 2–3</strong> (địa chỉ ảo → pod). Hỏng ở đâu thì gỡ ở đó — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> sẽ đi theo đúng đường này khi Service không có endpoint.</p>
<pre><code class="language-bash"># Tự thử (cần cụm thật và Service labflow-api ở mục 6): từ MỘT POD, không phải từ node
CIP=$(kubectl get svc labflow-api -o jsonpath='{.spec.clusterIP}')
kubectl run probe --rm -it --restart=Never --image=busybox:1.36 -- sh -c "ping -c1 -W2 $CIP; wget -qO- -T3 http://$CIP:80 | head -n 3"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> <code>ping</code> thường báo 100% packet loss (iptables mode), còn <code>wget</code> (hoặc <code>curl</code> nếu ảnh có) tới <code>http://$CIP:80</code> trả về trang nginx. Cùng một địa chỉ, ping chết mà HTTP sống — đó là bằng chứng ClusterIP chỉ là luật khớp giao thức + cổng. Nếu cụm bạn chạy IPVS, ping có thể trả lời. <strong>Đạt khi:</strong> bạn thấy tận mắt hai kết quả khác nhau cho cùng một ClusterIP.</p></div>
<h3>5. kube-proxy: ba chế độ — iptables, IPVS, nftables</h3>
<p><strong>kube-proxy</strong> chạy trên mọi node (kubeadm cài nó thành DaemonSet trong <code>kube-system</code> — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>). Nó theo dõi Service và <strong>EndpointSlice</strong> (danh sách IP pod đứng sau Service; mỗi endpoint mang một trạng thái Ready, và kube-proxy chỉ dùng endpoint Ready) từ kube-apiserver, rồi viết luật vào nhân. Trên Linux có ba chế độ, chọn bằng trường <code>mode</code> trong <code>KubeProxyConfiguration</code> (hoặc cờ <code>--proxy-mode</code>). Theo trang <a href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">Virtual IPs and Service Proxies</a> (tôi đọc nguyên trang ngày 10/12/2026, trang ghi cho Kubernetes 1.37): mặc định là <code>iptables</code>, và trang chỉ nói chung chung rằng "một phiên bản tương lai" sẽ đổi mặc định sang <code>nftables</code> — không có số phiên bản, nên đừng coi đó là lịch chắc chắn. Chính trang khuyên đặt <code>mode</code> tường minh để nâng cấp không đổi backend ngoài ý muốn. Các mốc phiên bản dưới đây là theo trang đọc ngày 10/12/2026; hãy mở lại trang kiểm trước khi lập kế hoạch nâng cấp.</p>
<table><thead><tr><th>Chế độ</th><th>Cách làm</th><th>Điều cần nhớ (theo trang Virtual IPs)</th></tr></thead><tbody>
<tr><td><code>iptables</code></td><td>Chuỗi luật iptables; mỗi endpoint một luật, chọn backend ngẫu nhiên.</td><td>Mặc định. Chuỗi luật được duyệt tuần tự nên nhiều Service thì nhiều luật (phép đếm bên dưới đếm thử).</td></tr>
<tr><td><code>ipvs</code></td><td>Dùng IPVS (bộ cân bằng tải trong nhân, tra bảng băm).</td><td><strong>Đã deprecated từ Kubernetes 1.35</strong>; trang (đọc 10/12/2026) ghi sẽ tắt mặc định từ 1.40 (bật lại bằng feature gate <code>KubeProxyIPVS</code>) và gỡ hẳn ở 1.43. Cụm mới đừng chọn.</td></tr>
<tr><td><code>nftables</code></td><td>Luật nftables (kế nhiệm iptables trong nhân).</td><td>Chỉ Linux, cần <strong>kernel 5.13 trở lên</strong>. Trang nói nó không cài sẵn cách chữa lỗi conntrack cho kernel trước 6.1 như iptables mode.</td></tr>
</tbody></table>
<p>Chương trình sau là <strong>mô phỏng</strong>: đọc <em>chính tệp</em> <code>services.yaml</code> (hai Service có endpoint, một Service không có, một endpoint <code>ready: false</code>) và in luật theo <em>hình dạng</em> của cả ba chế độ, rồi thử chọn backend 9000 lần. Nó giữ đúng: chỉ endpoint Ready được dùng; iptables chọn ngẫu nhiên bằng xác suất nối tầng (1/3, rồi 1/2, rồi phần còn lại); Service không có endpoint bị từ chối (REJECT). Nó <em>bỏ qua</em>: tên chuỗi thật (kube-proxy dùng chuỗi dạng <code>KUBE-SVC-…</code> kèm mã băm — bài rút gọn thành tên đọc được), KUBE-MARK-MASQ, NodePort, affinity, IPv6. Phần nftables chỉ là sơ đồ minh hoạ ý tưởng "map + chọn ngẫu nhiên", <em>không phải</em> đầu ra của <code>nft list</code>. Số lần chọn là một lần chạy với hạt giống cố định.</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/04-luat-proxy.mjs</code></pre>
<div class="out">đọc: Service/labflow-api
đọc: EndpointSlice/labflow-api-abcde
đọc: Service/labflow-web
đọc: EndpointSlice/labflow-web-fghij
đọc: Service/labflow-cache

MÔ PHỎNG (không phải kube-proxy thật) — hình dạng luật theo trang "Virtual IPs and Service Proxies" (kubernetes.io): iptables chọn backend ngẫu nhiên, DNAT sang pod; chỉ endpoint Ready được dùng; Service không có endpoint thì bị từ chối.
BỎ QUA: tên chain thật (KUBE-SVC-&lt;băm&gt;), KUBE-NODEPORTS, SNAT/masquerade đầy đủ, affinity, conntrack, IPv6. Tên trong bài được rút gọn.

===== (a) dạng iptables (bảng nat, rút gọn) =====
*nat
-A KUBE-SERVICES -d 10.96.40.10/32 -p tcp --dport 80 -j KUBE-SVC-LABFLOW-API
-A KUBE-SVC-LABFLOW-API -m statistic --mode random --probability 0.33333 -j KUBE-SEP-LABFLOW-API-1
-A KUBE-SEP-LABFLOW-API-1 -j DNAT --to-destination 10.244.1.5:3000
-A KUBE-SVC-LABFLOW-API -m statistic --mode random --probability 0.50000 -j KUBE-SEP-LABFLOW-API-2
-A KUBE-SEP-LABFLOW-API-2 -j DNAT --to-destination 10.244.2.7:3000
-A KUBE-SVC-LABFLOW-API -j KUBE-SEP-LABFLOW-API-3
-A KUBE-SEP-LABFLOW-API-3 -j DNAT --to-destination 10.244.2.8:3000
-A KUBE-SERVICES -d 10.96.40.11/32 -p tcp --dport 80 -j KUBE-SVC-LABFLOW-WEB
-A KUBE-SVC-LABFLOW-WEB -m statistic --mode random --probability 0.50000 -j KUBE-SEP-LABFLOW-WEB-4
-A KUBE-SEP-LABFLOW-WEB-4 -j DNAT --to-destination 10.244.1.6:8080
-A KUBE-SVC-LABFLOW-WEB -j KUBE-SEP-LABFLOW-WEB-5
-A KUBE-SEP-LABFLOW-WEB-5 -j DNAT --to-destination 10.244.2.9:8080
*filter
-A KUBE-SERVICES -d 10.96.40.12/32 -p tcp --dport 6379 -j REJECT   # labflow-cache: không có endpoint sẵn sàng

===== (b) dạng IPVS (giống đầu ra ipvsadm -Ln, rút gọn) =====
TCP  10.96.40.10:80 rr
  -&gt; 10.244.1.5:3000  Masq  1
  -&gt; 10.244.2.7:3000  Masq  1
  -&gt; 10.244.2.8:3000  Masq  1
TCP  10.96.40.11:80 rr
  -&gt; 10.244.1.6:8080  Masq  1
  -&gt; 10.244.2.9:8080  Masq  1

===== (c) dạng nftables (sơ đồ rút gọn, KHÔNG phải đầu ra nft list) =====
table ip kube-proxy {
  chain services { ip daddr . meta l4proto . th dport vmap @service-ips }
  chain svc-labflow-api { numgen random mod 3 vmap { 0 : dnat to 10.244.1.5:3000, 1 : dnat to 10.244.2.7:3000, 2 : dnat to 10.244.2.8:3000 } }
  chain svc-labflow-web { numgen random mod 2 vmap { 0 : dnat to 10.244.1.6:8080, 1 : dnat to 10.244.2.9:8080 } }
  # labflow-cache: không có endpoint → reject
}

===== mô phỏng chọn backend: 9000 kết nối tới labflow-api (hạt giống cố định, một lần chạy) =====
iptables (xác suất nối tầng): {"10.244.1.5:3000":3052,"10.244.2.7:3000":2932,"10.244.2.8:3000":3016}
ipvs rr (lần lượt):           {"10.244.1.5:3000":3000,"10.244.2.7:3000":3000,"10.244.2.8:3000":3000}
nftables (numgen random):     {"10.244.1.5:3000":3009,"10.244.2.7:3000":3001,"10.244.2.8:3000":2990}
endpoint 10.244.1.9 (Ready=false) không xuất hiện ở bất kỳ chế độ nào; labflow-cache (không có EndpointSlice) → REJECT.</div>
<p>Hai điểm để ý. Một: xác suất của luật đầu là 0.33333 chứ không phải 0.5 — vì luật sau chỉ "thấy" gói khi luật trước không bắt, nên chia đều ba phần phải đi 1/3 rồi 1/2 rồi phần còn lại. Đừng đọc "0.5 của luật thứ hai" là một nửa tổng: đó là một nửa của <em>phần còn lại</em>. Cộng ba phần ra: pod 1 nhận 1/3; pod 2 nhận (2/3 × 1/2) = 1/3; pod 3 nhận (2/3 × 1/2 × 1) = 1/3 — đều nhau. Hai: endpoint <code>10.244.1.9</code> chưa Ready vẫn nằm trong EndpointSlice (với <code>ready: false</code>) nhưng hoàn toàn vắng mặt trong luật — đây là lý do <em>readiness probe</em> quyết định pod có nhận lưu lượng hay không. Giờ đếm xem mô hình luật tuần tự lớn thế nào khi cụm có nhiều Service:</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/05-chi-phi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đo hiệu năng thật) — mô hình của bài: mỗi Service có 1 luật khớp ở KUBE-SERVICES + (1 luật chọn + 1 luật DNAT) cho mỗi endpoint. Chuỗi luật iptables được duyệt TUẦN TỰ; IPVS tra bảng băm, nftables tra map.
BỎ QUA: thời gian thật, cache, tối ưu của kernel, chi phí nạp lại luật (đó mới là chỗ đau thật — hãy đo trên cụm của bạn).

Số Service | luật iptables (E=3 endpoint/Service) | phép so khớp tới Service CUỐI (iptables) | IPVS/nftables
        10 |                                   70 |                                       10 | 1 lần tra
       100 |                                  700 |                                      100 | 1 lần tra
      1000 |                                 7000 |                                     1000 | 1 lần tra
      5000 |                                35000 |                                     5000 | 1 lần tra

Ghi chú: số dòng luật là số đếm từ công thức của mô hình trên; còn thời gian thật phụ thuộc kernel, CPU và cách kube-proxy nạp luật.</div>
<div class="callout warn"><p>Đây là <strong>mô hình đếm</strong> của bài, không phải đo hiệu năng. Điều nó chỉ ra là <em>hình dạng</em> của chi phí: số luật tăng tuyến tính theo Service × endpoint. Thời gian thật (nhất là chi phí <em>nạp lại luật</em> mỗi lần endpoint đổi) phụ thuộc kernel và CPU — nếu cụm của bạn có hàng nghìn Service thì hãy đo trên chính nó, đừng tin con số nào trong bài.</p></div>
<p><strong>Còn một nhóm luật nữa mà mô phỏng bỏ qua: masquerade.</strong> kube-proxy đọc <code>clusterCIDR</code> (cờ <code>--cluster-cidr</code>, hoặc trường <code>clusterCIDR</code> trong ConfigMap) để phân biệt lưu lượng từ pod trong cụm với lưu lượng từ ngoài vào. Gói tới một ClusterIP mà nguồn <em>không</em> thuộc <code>clusterCIDR</code> sẽ bị đánh dấu bằng chuỗi <code>KUBE-MARK-MASQ</code> để đổi nguồn (SNAT) thành IP node, nhờ vậy gói trả về quay lại đúng node đã DNAT. Đặt sai <code>clusterCIDR</code> thì SNAT sai: pod trong cụm bị coi là "từ ngoài" và mất IP nguồn (hỏng NetworkPolicy, log), hoặc lưu lượng từ ngoài không được đổi nguồn nên phản hồi đi lạc đường. Đây là lý do mục 10 bắt bạn kiểm <code>clusterCIDR</code> khớp <code>podSubnet</code>. Phần NodePort dùng cùng cơ chế — xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">bài 6.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn IPVS cho cụm mới "vì nghe nhanh hơn".</strong> Theo trang Virtual IPs (đọc 10/12/2026), chế độ <code>ipvs</code> đã bị đánh dấu deprecated từ 1.35, dự kiến tắt mặc định ở 1.40 và gỡ ở 1.43 — hãy kiểm lại trên trang trước khi chốt. Cụm tự quản trị mới nên ở <code>iptables</code> (mặc định) hoặc cân nhắc <code>nftables</code> nếu kernel đủ mới, và đặt <code>mode</code> tường minh — rồi ghi các mốc này vào kế hoạch nâng cấp (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a>).</p></div>
<h3>6. Chạy thử từng bước: xem luật thật trên node của bạn</h3>
<p>Phần này là loại 2: lệnh cho bạn gõ trên ba máy ảo dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>. Bắt đầu từ kube-proxy đang chạy chế độ nào, rồi tới dấu vết của CNI trên node.</p>
<pre><code class="language-bash"># 1) Chế độ của kube-proxy: ConfigMap do kubeadm tạo
kubectl -n kube-system get ds kube-proxy
kubectl -n kube-system get cm kube-proxy -o yaml | grep -E "mode:|clusterCIDR"
# Trên một node (SSH vào w1): cổng chỉ số của kube-proxy
curl -s localhost:10249/proxyMode; echo
# 2) Dấu vết của CNI
ls /etc/cni/net.d /opt/cni/bin
ip -br addr
ip route
# 3) Pod CIDR mỗi node nhận
kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> dòng đầu <code>get ds kube-proxy</code> có DESIRED = CURRENT = READY = 3 (một pod mỗi node). Dòng lọc ConfigMap cho thấy <code>mode:</code> — trên cụm kubeadm mặc định thường để chuỗi rỗng, nghĩa là iptables — và <code>clusterCIDR</code> trùng <code>podSubnet</code> bạn đã đặt ở 2.2. <code>curl …/proxyMode</code> in tên chế độ đang chạy (ví dụ <code>iptables</code>); cổng 10249 mặc định chỉ nghe localhost nên phải chạy trên chính node, và có thể bị đổi bằng <code>metricsBindAddress</code> — nếu không có đầu ra, đọc <code>mode:</code> trong ConfigMap (rỗng = iptables) hoặc log kube-proxy (<code>kubectl -n kube-system logs &lt;pod kube-proxy&gt; | grep -i proxier</code> sẽ có dòng kiểu "Using iptables Proxier"). <code>ls</code> hiện tệp cấu hình kiểu <code>10-….conflist</code> trong <code>/etc/cni/net.d</code> và các chương trình plugin trong <code>/opt/cni/bin</code> (tên tuỳ CNI bạn cài). <code>ip -br addr</code> cho thấy giao diện của CNI và các cặp veth của pod (tên tuỳ CNI). Cột PODCIDR mỗi node một khối con của <code>podSubnet</code>. Cột PODCIDR chỉ phản ánh IP pod thật nếu CNI dùng <code>podCIDR</code> của Node (xem mục 2). <strong>Đạt khi:</strong> bạn nói đúng chế độ kube-proxy và khối pod của từng node.</p></div>
<p>Tiếp theo: tạo một Service thật rồi tìm đúng các luật của nó trong nhân. Dùng ảnh <code>nginx:1.27</code> làm pod thay thế cho API của LabFlow.</p>
<pre><code class="language-bash">kubectl create deployment labflow-api --image=nginx:1.27 --replicas=3
kubectl expose deployment labflow-api --port=80 --target-port=80
kubectl get endpointslices -l kubernetes.io/service-name=labflow-api
CIP=$(kubectl get svc labflow-api -o jsonpath='{.spec.clusterIP}')
echo "$CIP"
# SSH vào một node, rồi (chế độ iptables):
sudo iptables-save -t nat | grep "$CIP"
sudo iptables-save -t nat | grep -E "KUBE-SVC-" | head -n 20
# nếu cụm chạy nftables:
sudo nft list ruleset | grep -n "$CIP" | head</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> <code>get endpointslices</code> liệt kê một EndpointSlice có ENDPOINTS là ba địa chỉ IP pod thuộc khối pod. <code>iptables-save … | grep "$CIP"</code> in ít nhất một dòng <code>-A KUBE-SERVICES -d &lt;ClusterIP&gt;/32 -p tcp … --dport 80 … -j KUBE-SVC-…</code>; theo chuỗi <code>KUBE-SVC-…</code> đó bạn thấy ba chuỗi <code>KUBE-SEP-…</code>, luật đầu có <code>--probability 0.33333…</code>, luật giữa gần 0.5 và luật cuối không có xác suất; mỗi chuỗi SEP có một luật <code>DNAT --to-destination &lt;IP pod&gt;:80</code>. Chuỗi KUBE-SVC/KUBE-SEP có mã băm nên tên mỗi cụm khác nhau — chỉ cần thấy đúng dạng này. (Với nftables dòng luật khác dạng nhưng cũng chứa ClusterIP và ba IP pod.) <strong>Đạt khi:</strong> bạn khớp từng IP đích DNAT với một IP trong EndpointSlice. Rồi chạy <code>kubectl scale deployment labflow-api --replicas=2</code>, đợi vài giây và chạy lại: số chuỗi SEP của Service phải giảm tương ứng.</p></div>
<h3>7. Hỏng theo những cách nào — và hai chuyện có thật</h3>
<table><thead><tr><th>Triệu chứng</th><th>Nghi ngờ trước</th><th>Nhìn ở đâu</th></tr></thead><tbody>
<tr><td>Pod mới kẹt <code>ContainerCreating</code>, sự kiện nói về sandbox/mạng</td><td>CNI: không có tệp cấu hình hoặc plugin lỗi</td><td><code>/etc/cni/net.d</code>, <code>/opt/cni/bin</code>, <code>journalctl -u containerd</code></td></tr>
<tr><td>Pod cùng node gọi được nhau, khác node thì không</td><td>Đường giữa node: định tuyến/overlay/tường lửa giữa node</td><td>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>; <code>ip route</code> trên hai node</td></tr>
<tr><td>Gọi pod bằng IP thông, gọi Service bằng ClusterIP thì treo</td><td>kube-proxy không chạy hoặc luật cũ</td><td><code>kubectl -n kube-system get pods -l k8s-app=kube-proxy</code>, luật nat</td></tr>
<tr><td>Gọi ClusterIP thông, gọi tên Service thì lỗi</td><td>DNS</td><td>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>Service có ClusterIP nhưng bị từ chối ngay</td><td>Không có endpoint Ready (REJECT)</td><td>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a></td></tr>
</tbody></table>
<p>Hai chuyện thật, kể đúng mức đã có nguồn (k8s.af — danh mục sự cố Kubernetes). <strong>Reddit, ngày Pi-Day 14/03/2023:</strong> khi nâng cụm từ 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nữa. Các <em>route reflector</em> của Calico (node làm đầu mối trao đổi route) được chọn bằng đúng nhãn ấy, nên sau nâng cấp không còn node nào được chọn làm route reflector và mạng cụm gãy theo. Bài học: <em>nâng cấp có thể đổi tên thứ mà cấu hình mạng đang dựa vào</em>; đọc ghi chú phát hành trước khi nâng (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>). <strong>Datadog, 08/03/2023:</strong> <code>systemd-networkd</code> xoá các route do Cilium quản lý, làm mạng của một phần node hỏng. Bài học: mạng pod phụ thuộc cấu hình mạng của <em>hệ điều hành</em> — bản vá/nâng cấp hệ điều hành phải đi cùng kiểm tra mạng pod, không chỉ kiểm tra "máy còn lên".</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Đọc nguyên văn các postmortem (Reddit, Datadog…) để thấy mạng cụm hỏng ra sao ngoài đời.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dừng kube-proxy "để thử" rồi quên.</strong> Theo cách kube-proxy hoạt động ở chế độ iptables, luật đã nạp vẫn nằm trong nhân khi nó dừng — Service cũ vẫn chạy trơn tru, nên lỗi không lộ ngay. Nhưng endpoint mới/đổi sẽ <em>không</em> được cập nhật: đợt rollout kế tiếp sẽ làm Service trỏ vào IP pod đã chết. Hỏng chậm và ở xa chỗ bạn đã sửa — hãy xác nhận kube-proxy chạy sau mọi lần động vào kube-system.</p></div>
<h3>8. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, không có cụm. "Mô hình mạng" của nó đơn giản hơn nhiều: các container nằm trên một mạng bridge của Docker, gọi nhau bằng tên dịch vụ; nginx là cửa duy nhất vào từ Cloudflare. Docker cũng viết luật iptables/NAT cho cổng được publish (bạn đã thấy ở <a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5</a>) — đó chính là họ hàng của DNAT mà kube-proxy làm cho Service. Khác biệt: ở một máy, một sổ luật là đủ; Kubernetes phải làm điều đó <em>nhất quán trên hàng chục node</em> và cập nhật mỗi khi pod đổi. Chừng nào cuongthai.com còn một VPS, bạn không cần CNI hay kube-proxy; chúng đáng giá khi có nhiều máy cần chung một mạng pod phẳng, như các cụm khách hàng tự host mà bạn có thể gặp khi OJT.</p>
<h3>9. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Dải địa chỉ được quy hoạch trước</strong>: podSubnet và serviceSubnet được ghi trong tệp cấu hình kubeadm đặt trong Git, đối chiếu với mạng công ty để không đè VPN/mạng nội bộ — đổi sau khi cụm chạy gần như không làm được.</li>
<li><strong>Chọn CNI và chế độ kube-proxy là quyết định kiến trúc</strong>, có ghi lại lý do; thay đổi qua change request như mọi thay đổi vào control plane.</li>
<li><strong>Kiểm mạng sau mỗi lần nâng cấp và mỗi đợt vá hệ điều hành</strong>: một bộ kiểm nhỏ (pod ↔ pod khác node, gọi Service, phân giải DNS) chạy tự động — đúng bài học của hai sự cố ở mục 7.</li>
<li><strong>Runbook "Service không thông"</strong> đi theo thứ tự: pod Ready? → EndpointSlice có IP? → kube-proxy chạy? → luật có trên node? → CNI.</li>
<li><strong>Cụm managed (EKS/GKE/AKS)</strong>: nhà cung cấp lo control plane, nhưng chọn CNI, quản dải địa chỉ, kube-proxy hay thay thế vẫn là việc của đội bạn; địa chỉ pod có thể lấy thẳng từ mạng của đám mây — khi đó dải mạng cạn là sự cố thật.</li>
</ul>
<h3>10. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Đề (gợi ý 8 phút):</strong> Trên cụm LabFlow, ghi vào <code>/tmp/proxy-mode.txt</code> chế độ kube-proxy đang chạy, ghi vào <code>/tmp/pod-cidrs.txt</code> khối pod của từng node (mỗi dòng <code>tên-node khối</code>), và kiểm <code>clusterCIDR</code> của kube-proxy có khớp <code>podSubnet</code> không. Chương trình dưới đây là <strong>mô phỏng</strong> bước đọc cấu hình trên tệp <code>kube-proxy-configmap.yaml</code> (hình dạng ConfigMap kubeadm tạo, không phải đầu ra kubectl).</p>
<pre><code class="language-bash">node chay/cka-6-1-mo-hinh-mang/06-de-thi.mjs</code></pre>
<div class="out">MÔ PHỎNG — đọc tệp kube-proxy-configmap.yaml của bài (dữ liệu giả lập hình dạng ConfigMap kubeadm), không phải cụm thật.
kind=KubeProxyConfiguration apiVersion=kubeproxy.config.k8s.io/v1alpha1
mode="" → chế độ hiệu lực: iptables (mode rỗng = mặc định trên Linux)
clusterCIDR=10.244.0.0/16 so với podSubnet kubeadm=10.244.0.0/16: KHỚP
nếu đổi mode thành "ipvs": chế độ này đã bị đánh dấu deprecated (xem trang Virtual IPs) — không chọn cho cụm mới
nếu đổi mode thành "nftables": cần kernel 5.13 trở lên theo trang Virtual IPs; sau khi sửa phải khởi động lại pod kube-proxy</div>
<p>Lời giải, lệnh trên cụm:</p>
<pre><code class="language-bash"># chế độ: lấy từ cổng chỉ số trên một node (mode rỗng trong ConfigMap = iptables)
ssh w1 'curl -s localhost:10249/proxyMode' &gt; /tmp/proxy-mode.txt
kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR --no-headers &gt; /tmp/pod-cidrs.txt
kubectl -n kube-system get cm kube-proxy -o yaml | grep clusterCIDR
cat /tmp/proxy-mode.txt /tmp/pod-cidrs.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> <code>/tmp/proxy-mode.txt</code> chứa một từ (ví dụ <code>iptables</code>); <code>/tmp/pod-cidrs.txt</code> có đúng ba dòng, mỗi dòng tên node và một khối con của <code>podSubnet</code>; dòng <code>clusterCIDR</code> in cùng dải với <code>podSubnet</code> bạn đặt khi <code>kubeadm init</code>. Nếu lệnh <code>curl</code> trên w1 không in gì (cổng chỉ số bị đổi bằng <code>metricsBindAddress</code>), ghi chế độ từ <code>mode:</code> trong ConfigMap (rỗng = iptables) hoặc từ log kube-proxy ("Using iptables Proxier"). <strong>Đạt khi:</strong> cả hai tệp có nội dung đúng và bạn giải thích được vì sao <code>mode</code> rỗng nghĩa là iptables.</p></div>
<h3>11. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "Hai pod ở hai node khác nhau nói chuyện thế nào? Có NAT không?"</strong><br>Mẫu: mỗi pod có IP riêng từ khối pod của node; CNI lo đường đi giữa các node nên pod gọi thẳng IP pod kia, không NAT. <em>Đào sâu:</em> vậy ra internet thì sao? — thường masquerade thành IP node. <em>Lỗi hay gặp:</em> nói "mọi thứ trong Kubernetes đều NAT" hoặc lẫn Service với pod.</li>
<li><strong>(Intern/fresher) "ClusterIP là gì? Ping được không?"</strong><br>Mẫu: địa chỉ ảo ổn định, không gắn vào card mạng nào, chỉ là luật kube-proxy đổi đích sang pod; chế độ iptables thường không trả lời ping vì luật chỉ khớp giao thức+cổng của Service. <em>Đào sâu:</em> luật nằm ở bảng nào? — nat (và filter cho trường hợp từ chối). <em>Lỗi:</em> tưởng ClusterIP là một máy/proxy thật.</li>
<li><strong>(1–2 năm) "kube-proxy chết thì Service có sập không?"</strong><br>Mẫu: luật đã nạp vẫn nằm trong nhân nên Service cũ vẫn chạy (chế độ iptables), nhưng endpoint mới hay đổi không được cập nhật, rollout tiếp theo sẽ trỏ vào pod chết. <em>Đào sâu:</em> vì sao DaemonSet? — mỗi node cần bản của nó. <em>Lỗi:</em> trả lời "sập ngay" hoặc "không sao".</li>
<li><strong>(3+ năm) "iptables, IPVS, nftables: chọn cái nào cho cụm mới, vì sao?"</strong><br>Mẫu: iptables là mặc định, ổn định; IPVS đã deprecated từ 1.35 (theo trang đọc 10/12/2026) nên loại; nftables là ứng viên thay thế nếu kernel ≥ 5.13 và đã diễn tập — trang chưa hứa mốc đổi mặc định; quyết định ghi lại và thử trên cụm dàn dựng. <em>Đào sâu:</em> chi phí chính khi nhiều Service? — nạp lại luật mỗi lần endpoint đổi; và Cilium có thể thay kube-proxy hẳn (6.2). <em>Lỗi:</em> chọn theo "nghe nói nhanh hơn" không đo.</li>
</ol>
<h3>12. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">Bài 6.2</a> — chọn và vận hành CNI (Calico, Cilium, Flannel); overlay hay định tuyến thẳng; Cilium thay kube-proxy.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">Bài 6.3</a> — CoreDNS: tên Service thành ClusterIP thế nào.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">Bài 6.4</a> — Service nhìn từ phía quản trị: EndpointSlice, NodePort, externalTrafficPolicy.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">Lab chương 6</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">bài kiểm tra chương 6</a> — kiểm từng tầng mạng cụm.</li>
<li>Phía Linux: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux 14.4 — nftables</a>.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm LabFlow, chạy các lệnh ở mục 6 và ghi ra giấy: chế độ kube-proxy, khối pod của ba node, ClusterIP của <code>labflow-api</code>.</li>
<li>Tạo Deployment 3 bản + Service, tìm luật <code>KUBE-SERVICES</code> của ClusterIP và ba chuỗi <code>KUBE-SEP-…</code>; đối chiếu IP đích DNAT với <code>kubectl get endpointslices</code>.</li>
<li>Thu còn 2 bản (<code>kubectl scale … --replicas=2</code>), đợi vài giây, tìm lại luật: một chuỗi SEP biến mất.</li>
<li>Chạy <code>node chay/cka-6-1-mo-hinh-mang/01-mo-hinh.mjs</code>, sửa <code>cluster.yaml</code> để tự tạo một lỗi mới (ví dụ IP node nằm trong podCIDR) và xem mô phỏng bắt được không.</li>
</ol><p><strong>Đạt khi:</strong> bạn chỉ ra được ba IP DNAT khớp ba IP EndpointSlice, và khi còn hai bản thì còn đúng hai chuỗi SEP cho Service đó.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Network model (mô hình mạng)</span><span class="v">Bộ quy ước: mỗi pod một IP, pod ↔ pod không NAT, tác tử node ↔ pod trên node.</span></div>
  <div class="kv"><span class="k">CNI (giao diện mạng cho container)</span><span class="v">Đặc tả để runtime gọi plugin gắn mạng cho pod: ADD/DEL/CHECK/VERSION…</span></div>
  <div class="kv"><span class="k">conflist (danh sách cấu hình CNI)</span><span class="v">Tệp JSON liệt kê plugin chạy nối tiếp; ADD theo thứ tự, DEL ngược.</span></div>
  <div class="kv"><span class="k">prevResult (kết quả plugin trước)</span><span class="v">Kết quả JSON của plugin đứng trước, chuyển cho plugin sau.</span></div>
  <div class="kv"><span class="k">ClusterIP (IP ảo của Service)</span><span class="v">Địa chỉ không gắn card mạng nào; chỉ tồn tại dưới dạng luật kube-proxy.</span></div>
  <div class="kv"><span class="k">EndpointSlice (lát danh sách endpoint)</span><span class="v">Danh sách IP pod đứng sau Service, kèm trạng thái Ready.</span></div>
  <div class="kv"><span class="k">DNAT (đổi địa chỉ đích)</span><span class="v">Luật nhân đổi IP:cổng đích sang pod được chọn; conntrack nhớ để dịch ngược gói trả.</span></div>
  <div class="kv"><span class="k">kube-proxy mode (chế độ kube-proxy)</span><span class="v">iptables (mặc định), ipvs (deprecated từ 1.35 theo trang đọc 10/12/2026), nftables.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Mô hình mạng: mỗi pod một IP duy nhất, pod ↔ pod không NAT; ra ngoài cụm thì thường masquerade.</li>
<li>Ba dải địa chỉ (node, pod, Service) không được đè nhau; NAT giữa pod là lỗi âm thầm vì mọi thứ vẫn thông.</li>
<li>CNI là chương trình được runtime gọi theo đặc tả; chuỗi plugin: ADD theo thứ tự, DEL ngược, truyền prevResult.</li>
<li>ClusterIP là địa chỉ ảo — chỉ là luật nat của kube-proxy đổi đích sang một pod Ready; CNI lo đường pod ↔ pod, kube-proxy lo địa chỉ ảo.</li>
<li>kube-proxy: iptables (mặc định), IPVS (theo trang đọc 10/12/2026: deprecated từ 1.35, dự kiến gỡ ở 1.43 — kiểm lại trước khi lập kế hoạch), nftables (cần kernel ≥ 5.13); đặt <code>mode</code> tường minh.</li>
<li>Gỡ lỗi theo tầng: pod Ready → EndpointSlice → kube-proxy → luật trên node → CNI.</li>
</ul>
<h3>📌 Nguồn học</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Services, Load Balancing, and Networking — mô hình mạng</span><span class="lc-sub">Trang gốc nêu các quy tắc mô hình mạng Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies</span><span class="lc-sub">Ba chế độ kube-proxy, deprecation của IPVS, yêu cầu kernel của nftables.</span></span>
</a>
<a class="link-card" href="https://github.com/containernetworking/cni" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">containernetworking/cni — đặc tả CNI (SPEC.md)</span><span class="lc-sub">Tệp SPEC.md định nghĩa lệnh, biến môi trường, kết quả và chuỗi plugin.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking (kubernetes.io)</span><span class="lc-sub">Trang quản trị về mạng cụm, nối sang cách các CNI hiện thực mô hình.</span></span>
</a></div>
</div>
`,
    },
    {
      title: "6.2 — Choosing and operating a CNI: Calico, Cilium (eBPF), Flannel|||6.2 — Chọn và vận hành CNI: Calico, Cilium (eBPF), Flannel",
      slug: "cka-6-2-calico-cilium",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn và vận hành CNI: bọc gói hay định tuyến thẳng, vì sao NetworkPolicy chỉ chạy khi CNI thực thi, Cilium thay kube-proxy, và vì sao đổi CNI trên cụm đang chạy gần như không nên.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Cluster networking</span>
<h2>Choosing a CNI like choosing plumbing: wrap packets or route them directly, who enforces NetworkPolicy, Cilium replacing kube-proxy — and why swapping the CNI mid-flight is almost never a good idea</h2>
<p class="lead">This lesson answers: should your cluster run Flannel, Calico or Cilium, and how do you operate them. After it you can tell encapsulation (overlay) from direct routing, explain why a NetworkPolicy can be accepted and still block nothing, build a Cilium configuration without kube-proxy, and explain why changing the CNI on a running cluster has to be planned like a migration.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-6-2-calico-cilium/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-6-2-calico-cilium/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">lesson 2.3</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a>: nodes stay NotReady until a CNI exists; kubeadm's <code>podSubnet</code> must match the range in the CNI configuration; a CNI is a program the runtime calls per the spec (ADD/DEL/CHECK), while a Service's virtual address is kube-proxy's rules. This lesson does not reteach that — it goes on to "which CNI to install, which path mode to configure, and how to change it once the cluster has users". On the application side: <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Start here</a>. How to write a NetworkPolicy at the application level belongs to the kubernetes course (lesson in progress); this lesson covers only the admin part: which CNI enforces it.</p></div>
<h3>1. An analogy: mail between two buildings — an envelope inside an envelope, or a post office that knows the street</h3>
<p>Recall: each pod is a room with its own number and the CNI is the plumbing. Now two rooms sit in two different buildings (two nodes) and the city post office (the underlying network — switches, routers, the cloud's virtual network) <em>knows building addresses, not room numbers</em>. There are two ways to send a letter.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Encapsulation (overlay)</span><span class="v">Put the letter inside a <strong>larger envelope</strong> addressed to the destination building. The post office reads only the outer envelope, the destination building opens it. Works on any network, at the cost of a heavier envelope.</span></div>
  <div class="kv"><span class="k">Native / direct routing</span><span class="v">Keep the room number on the letter and <strong>teach the post office</strong> "this room number belongs to that building" (routing table, BGP, or buildings in one neighbourhood that already know each other). Light and fast, but the post office must cooperate.</span></div>
</div>
<p>The second story of the lesson: the post office also has a <em>guard at each room's door</em> — that is NetworkPolicy. Who stands at the door is the CNI's job, not Kubernetes'. The third: the <em>internal switchboard</em> (Service) can be kept by per-floor staff (kube-proxy) or by the smart plumbing itself (Cilium). The fourth: replacing the whole plumbing while people live in the building.</p>
<h3>2. Three CNIs, four jobs: positioning before comparing</h3>
<p>A CNI can do up to four jobs, and each product does a different subset. The table below only contains what was checked against each project's official documentation while writing (read dates are in the lesson notes); anything version-dependent says "check the release page".</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Job 1 — connect pod ↔ pod</span><span class="lz-v">Create the pod interface, assign the IP (IPAM), carry the packet to the destination node: encapsulation or direct routing. <em>Every CNI does this.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Job 2 — enforce NetworkPolicy</span><span class="lz-v">Read NetworkPolicy objects from the API and really block/allow flows. <em>Not every CNI does this.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Job 3 — replace kube-proxy</span><span class="lz-v">Translate ClusterIP/NodePort to pods at the CNI layer. <em>Cilium can; Flannel cannot.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Job 4 — extras</span><span class="lz-v">BGP with the physical network, encryption between nodes, flow observability, layer-7 policy… <em>Depends on the product.</em></span></div>
</div>
<table><thead><tr><th></th><th>Flannel</th><th>Calico</th><th>Cilium</th></tr></thead><tbody>
<tr><td>Positioning</td><td>Layer-3 connectivity between nodes only; README: "focused on networking"</td><td>Networking + policy; many path types (including BGP)</td><td>Networking + policy + (optionally) kube-proxy replacement, eBPF in the kernel</td></tr>
<tr><td>Path between nodes</td><td>Backends <code>vxlan</code> (recommended), <code>host-gw</code>, <code>wireguard</code></td><td>Encapsulation <code>VXLAN</code>, <code>IPIP</code>, two CrossSubnet variants, or <code>None</code> + BGP</td><td><code>routingMode: tunnel</code> (VXLAN or Geneve; the default when nothing is set) or <code>native</code></td></tr>
<tr><td>Enforces NetworkPolicy</td><td><strong>Not</strong> by itself; add via the Helm <code>netpol.enabled</code> option or another project</td><td>Yes</td><td>Yes (the standard NetworkPolicy and its own CRDs for layers 3–7)</td></tr>
<tr><td>Replaces kube-proxy</td><td>No</td><td>Its own eBPF mode — not covered here</td><td>Yes (<code>kubeProxyReplacement</code>)</td></tr>
<tr><td>Fits when</td><td>Small learning/dev cluster, "it just has to work" (README: K3s uses Flannel by default)</td><td>You need policy + want BGP with an on-prem network</td><td>You need deep policy, observability, no kube-proxy; you accept newer kernel requirements</td></tr>
</tbody></table>
<p>This is "positioning", not a scoreboard: all three projects change fast. Before choosing for a real cluster, read the release page and the kernel-requirements page of the exact version you plan to install — lesson 2.3 noted that Cilium needs a minimum kernel, and that minimum changes by version.</p>
<h3>3. Encapsulation or direct routing: how a pod packet crosses the real wire</h3>
<p>All three CNIs solve the same problem: the underlying network does not know the pod range. <strong>Encapsulation</strong> (overlay) hides the pod packet inside another packet carrying node addresses. According to Calico's <a href="https://docs.tigera.io/calico/latest/networking/determine-best-networking" target="_blank" rel="noopener">Determine best networking option</a> page: the two common encapsulation protocols are VXLAN and IP-in-IP; the advantage is fewer dependencies on the underlying network (VXLAN runs on almost any network), the disadvantages are slightly more CPU, header bytes that shrink the maximum inner packet, and pod IPs that are not routable outside the cluster.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pod A sends</span><span class="lz-d">Packet: source = pod A IP, destination = pod B IP (on another node).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Node 1 wraps</span><span class="lz-d">Adds a new outer header: source = node 1 IP, destination = node 2 IP (VXLAN: a UDP packet, port 8472 per Flannel/Cilium).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Underlay carries</span><span class="lz-d">Switches/routers look only at node addresses — they need not know the pod range.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Node 2 unwraps</span><span class="lz-d">Strips the outer header and delivers the original packet to pod B.</span></div>
</div>
<p><strong>Direct routing</strong> drops the wrapper: the pod packet travels as-is on the wire, so the underlying network must know a path to the pod range. According to Cilium's Routing page there are two ways: (1) a router in the network knows the way to every pod (the cloud-integration style), or (2) each node has routes to the pods of all other nodes — if all nodes share one L2 network, enable <code>autoDirectNodeRoutes</code>; otherwise run an extra component such as a BGP daemon. Flannel's <code>host-gw</code> backend does exactly (2): per Flannel's backend documentation it "requires direct layer 2 connectivity between hosts" and typically cannot be used in cloud environments. Calico has BGP built in, so <code>None</code> + BGP is its familiar direct-routing path; for cluster routes specifically, Calico documents that Felix programs routes for VXLAN pools while BGP distributes them for IP-in-IP and unencapsulated pools.</p>
<p>Calico also has a mode between the extremes: <strong>CrossSubnet</strong> — per its page, within one subnet packets are not encapsulated (performance like a non-overlay network) and only packets crossing a subnet boundary are wrapped. Calico recommends this mode to cut encapsulation overhead. Flannel has a similar option for VXLAN: <code>DirectRouting</code> — "enable direct routes when the hosts are on the same subnet". The program below is a <strong>simulation</strong> that reads <code>cum.yaml</code> (three nodes, where w2 is <em>assumed</em> to sit in another subnet) and shows how each mode treats each node pair. It keeps the rules just cited (from three documentation pages) and <em>skips</em> real packets, real BGP and CPU cost.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/01-duong-di.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy tắc theo: Calico "Configure overlay networking" + "Determine best networking option" (docs.tigera.io), Cilium "Routing" (docs.cilium.io), Flannel "backends.md" (GitHub flannel-io).
BỎ QUA: gói tin thật, BGP thật, bảng route thật, chi phí CPU. Overhead 50 byte của VXLAN lấy theo trang Routing của Cilium; 0 khi không bọc.
đọc cum.yaml: 3 node, nodeMtu=1500, 7 chế độ

…
## Calico encapsulation: VXLANCrossSubnet
  cp1↔w1   cùng subnet  KHÔNG bọc — cùng subnet, đi thẳng
  cp1↔w2   khác subnet  BỌC — qua ranh giới subnet
  w1↔w2    khác subnet  BỌC — qua ranh giới subnet
  MTU pod trên đường bị bọc: 1450 (= 1500 − 50)
…
## Cilium routingMode: native + autoDirectNodeRoutes
  cp1↔w1   cùng subnet  KHÔNG bọc — route trực tiếp qua L2
  cp1↔w2   khác subnet  LỖI — khác subnet: router giữa hai subnet không biết dải pod
  w1↔w2    khác subnet  LỖI — khác subnet: router giữa hai subnet không biết dải pod
  MTU pod trên đường bị bọc: 1500 (= 1500 − 0)   ← cụm này KHÔNG dùng được chế độ này nguyên trạng
…
Tự tính lại (giả định node dùng jumbo frame MTU 9000, overhead VXLAN 50 byte):
  payload 1450/1500 byte hữu ích mỗi gói → tiêu hao 3.33% dung lượng gói
  payload 8950/9000 byte hữu ích mỗi gói → tiêu hao 0.56% dung lượng gói</div>
<p>Three takeaways from the output. <strong>(1)</strong> The two direct-routing-over-L2 modes (Cilium <code>native</code> + <code>autoDirectNodeRoutes</code>, Flannel <code>host-gw</code>) report an ERROR for node pairs in different subnets: the router between the subnets does not know the pod range. That is exactly why CrossSubnet exists. <strong>(2)</strong> Every VXLAN-wrapping mode loses 50 bytes per packet (the figure from Cilium's Routing page), so the pod MTU shrinks by 50. <strong>(3)</strong> The 3.33% and 0.56% at the end are a self-check calculation: 50/1500 and 50/9000 — valid only under the stated assumption "50-byte overhead, node MTU 1500 or 9000"; you can redo it on paper. Cilium also says this drawback "can be largely mitigated by jumbo frames".</p>
<p>Before opening the firewall/security group, know which port or protocol your CNI uses between nodes — each CNI differs, and <strong>opening the wrong port is a very common mistake</strong>:</p>
<table><thead><tr><th>CNI / mode</th><th>Port or protocol to open between nodes</th></tr></thead><tbody>
<tr><td>Flannel VXLAN</td><td>UDP 8472 (Linux default per the backend docs)</td></tr>
<tr><td>Cilium VXLAN</td><td>UDP 8472</td></tr>
<tr><td>Cilium Geneve</td><td>UDP 6081</td></tr>
<tr><td>Calico VXLAN</td><td>UDP 4789 (not 8472)</td></tr>
<tr><td>Calico IPIP</td><td>IP protocol 4 (IP-in-IP) — not a UDP/TCP port; the security group must allow "protocol 4"</td></tr>
<tr><td>Calico BGP (direct routing/IPIP)</td><td>TCP 179</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "An overlay runs anywhere, no need to think".</strong> Running on any underlay does not mean no conditions. The firewall/security group between nodes must let the wrapped packets through (see the table just above: Flannel/Cilium VXLAN UDP 8472, Cilium Geneve UDP 6081, Calico VXLAN UDP 4789, Calico IPIP is IP protocol 4, Calico BGP TCP 179). And MTU: the pod MTU must be lower than the node MTU by exactly the wrapper header, otherwise large packets get fragmented or dropped — the classic symptom is "ping across nodes works, downloading a big file hangs". How to avoid it: open the port/protocol of the CNI you actually run between nodes (do not copy 8472 if the cluster runs Calico), and check <code>ip link</code> to see that the pod/vxlan interface MTU is lower than the node interface MTU.</p></div>
<h3>4. Run it step by step: see which path your CNI actually uses</h3>
<p>On your three-VM LabFlow cluster (built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>), the first step of any CNI operation is to <strong>read what it is configured to do</strong>, not guess. Run on cp1 and then on a worker:</p>
<pre><code class="language-bash"># 1) Which CNI is it? The config the runtime is using
ls /etc/cni/net.d/
# 2) Which range and which node is each pod on
kubectl get pods -A -o wide
# 3) Is there an encapsulation interface? (name depends on the CNI — look for type vxlan; IPIP shows as type ipip)
ip -d link show type vxlan
ip -d link show type ipip
# 4) Where do routes to other nodes' pod ranges go?
ip route
# 5) Calico (operator install from lesson 2.3): the pool's encapsulation
kubectl get installation default -o jsonpath='{.spec.calicoNetwork.ipPools[*].encapsulation}'
# 6) Cilium: routing and tunnel mode in its ConfigMap
kubectl -n kube-system get cm cilium-config -o yaml | grep -E 'routing-mode|tunnel'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> step 1 shows a CNI config file (<code>.conflist</code> or <code>.conf</code> suffix) — the runtime uses only the first one in alphabetical order (lesson 2.3 said so). Step 3: if your CNI wraps with VXLAN there is an interface of type <code>vxlan</code> (the name depends on the CNI: Flannel usually has <code>flannel.1</code> because the VNI defaults to 1 on Linux per the backend docs; Calico VXLAN creates <code>vxlan.calico</code>; Cilium creates <code>cilium_vxlan</code> — or <code>cilium_geneve</code> with Geneve; Calico IPIP creates <code>tunl0</code>, of type <code>ipip</code>, so it shows in the <code>type ipip</code> command. <strong>Different names are normal — do not hunt for the literal <code>flannel.1</code>, look for an interface with <code>type vxlan</code></strong>); with direct routing the command may print nothing. Step 4: with encapsulation, routes to other nodes' pod ranges point at the wrapper interface; with direct routing they point through the other node's own IP. Step 5 prints one of <code>VXLAN</code>, <code>IPIP</code>, <code>VXLANCrossSubnet</code>, <code>IPIPCrossSubnet</code>, <code>None</code> (the values from the Installation API page recorded in lesson 2.3). <strong>Done when:</strong> you can write one sentence "my cluster uses CNI … in mode … and the pod packet between w1 and w2 …".</p></div>
<h3>5. NetworkPolicy only works when the CNI supports it: the API accepting it does not mean a guard is posted</h3>
<p><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">Lesson 6.1</a> said the default network model is "every pod can talk to every pod". NetworkPolicy narrows that down — but here is what every administrator must know: <strong>kube-apiserver only stores a NetworkPolicy object in etcd; no Kubernetes component blocks packets by itself</strong>. The <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">Network Policies</a> page says it outright: policies are implemented by the network plugin; to use them you must run a networking solution that supports NetworkPolicy; and <em>"Creating a NetworkPolicy resource without a controller that implements it will have no effect"</em>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You <code>kubectl apply</code></span><span class="lz-d">The NetworkPolicy passes authentication → authorization → admission and lands in etcd. The API says "created" — always.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Who reads it?</span><span class="lz-d">A CNI controller/agent (Calico, Cilium, or the netpol component added to Flannel) watches NetworkPolicy objects.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rules in the kernel</span><span class="lz-d">The agent on each node turns the policy into rules for the pods on that node.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Packet blocked / allowed</span><span class="lz-d">If nobody exists at step 2 — packets pass as if no policy existed.</span></div>
</div>
<p>This lesson uses three policies in the <code>labflow</code> namespace (file <code>netpol.yaml</code>): <code>default-deny-ingress</code> (selects every pod, no ingress rule ⇒ blocks all incoming flows), <code>allow-web-to-api</code> (lets pods labelled <code>app: web</code> reach <code>api</code> on port 3000) and <code>allow-api-to-db</code> (lets <code>api</code> reach <code>db</code> on port 5432). First a small real run: the <code>kubectl</code> client generates three Deployments, and we check that the pod labels kubectl attaches (<code>app: &lt;name&gt;</code>) match the <code>podSelector</code>s in the file — the "mismatched label" is the quietest and most common mistake when writing policies.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/05-nhan-pod.mjs</code></pre>
<div class="out">$ kubectl create namespace labflow --dry-run=client -o yaml
đọc lại: Namespace/labflow

$ kubectl create deployment web --image=nginx:1.27 -n labflow --dry-run=client -o yaml
đọc lại: Deployment/web nhãn pod = {"app":"web"}
…
Đối chiếu nhãn trong netpol.yaml với nhãn pod mà kubectl sinh ra:
  default-deny-ingress: podSelector={} → chọn MỌI pod trong namespace
  allow-web-to-api: podSelector={"matchLabels":{"app":"api"}} → chọn api
     từ {"app":"web"} → web
  allow-api-to-db: podSelector={"matchLabels":{"app":"db"}} → chọn db
     từ {"app":"api"} → api</div>
<p>Next is a <strong>simulation</strong>: the same policy file, four "clusters" that differ only in whether an enforcer exists. It keeps the rules of the Network Policies page: a pod selected by at least one policy with <code>Ingress</code> is isolated for incoming traffic; only flows matching an allow rule pass; policies add up; with no controller nothing is blocked. It <em>skips</em> egress, <code>namespaceSelector</code>, <code>ipBlock</code>, port ranges and the real network.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/02-netpol.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/: pod bị chọn bởi ít nhất một chính sách có policyTypes Ingress thì "bị cô lập" chiều vào; chỉ luồng khớp một luật allow nào đó mới qua (các chính sách cộng dồn); không có controller thực thi thì tài nguyên NetworkPolicy KHÔNG có tác dụng.
BỎ QUA: chiều ra (Egress), namespaceSelector, ipBlock, cổng dải, endPort, SCTP, mạng thật.
…
## Flannel (flanneld, không bật netpol)
  web  → api:3000 QUA   web gọi api (được phép) — không có controller thực thi → chính sách bị bỏ qua
  debug→ api:3000 QUA   pod lạ gọi api (phải bị chặn) — không có controller thực thi → chính sách bị bỏ qua
  api  → db:5432  QUA   api gọi db (được phép) — không có controller thực thi → chính sách bị bỏ qua
  web  → db:5432  QUA   web gọi thẳng db (phải bị chặn) — không có controller thực thi → chính sách bị bỏ qua
  api  → db:22    QUA   api gọi db sai cổng (phải bị chặn) — không có controller thực thi → chính sách bị bỏ qua
…
## Calico
  web  → api:3000 QUA   web gọi api (được phép) — khớp luật của allow-web-to-api
  debug→ api:3000 CHẶN  pod lạ gọi api (phải bị chặn) — bị cô lập (chọn bởi: default-deny-ingress, allow-web-to-api); không luật allow nào khớp
  api  → db:5432  QUA   api gọi db (được phép) — khớp luật của allow-api-to-db
  web  → db:5432  CHẶN  web gọi thẳng db (phải bị chặn) — bị cô lập (chọn bởi: default-deny-ingress, allow-api-to-db); không luật allow nào khớp
  api  → db:22    CHẶN  api gọi db sai cổng (phải bị chặn) — bị cô lập (chọn bởi: default-deny-ingress, allow-api-to-db); không luật allow nào khớp</div>
<p>Look at the first block: on plain Flannel <em>all five flows PASS</em>, including the "web calls db directly" flow the policy wants to forbid — and <code>kubectl get networkpolicy</code> still lists three respectable-looking policies. That is <strong>false security</strong>: no error, no warning. Flannel now has a way to add an enforcer: its README says <code>flanneld</code> does not enforce policies by itself, but Flannel's Helm chart has a <code>netpol.enabled</code> option that deploys the Kubernetes SIGs controller (<code>kube-network-policies</code>), or you let Flannel handle connectivity and let Calico/Cilium handle policy (Calico has an "install for flannel" guide; Cilium has CNI chaining mode). Either way the policies must be <em>verified by a real test</em>, not by "I applied it".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I applied default-deny so the namespace is safe".</strong> "Applied" only proves the API accepted it. To know whether it really blocks you must test: from a pod that is NOT allowed, call the target pod and see the timeout. Do this check right after installing the CNI and after every CNI upgrade, before trusting any "namespace is isolated" report. Also remember: the default-deny above blocks only INCOMING traffic; blocking outgoing requires a separate <code>Egress</code> declaration.</p></div>
<p>Try it on your cluster — you need the policies applied and a CNI that enforces them (Calico or Cilium). The commands create a small <code>api</code> listening on port 3000, then two client pods: <code>web</code> (label matches the rule) and <code>debug</code> (an unknown label):</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl -n labflow create deployment api --image=node:22-alpine --port=3000 -- node -e "require('http').createServer((q,r)=&gt;r.end('api ok')).listen(3000)"
kubectl -n labflow expose deployment api --port=3000
kubectl -n labflow rollout status deployment/api
kubectl apply -f chay/cka-6-2-calico-cilium/netpol.yaml
# an allowed client: label app=web
kubectl -n labflow run web --image=busybox:1.36 --labels=app=web --restart=Never --rm -it -- wget -qO- -T 3 http://api:3000
# an unknown client: label app=debug
kubectl -n labflow run debug --image=busybox:1.36 --labels=app=debug --restart=Never --rm -it -- wget -qO- -T 3 http://api:3000</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the <code>web</code> run prints <code>api ok</code>; the <code>debug</code> run times out after 3 seconds (<code>wget</code> reports timed out) and the command exits non-zero. If both print <code>api ok</code>, either your CNI does not enforce NetworkPolicy or the labels are off — go back to the label check above. On plain Flannel both print <code>api ok</code> — exactly like the simulation. <strong>Done when:</strong> <code>web</code> sees <code>api ok</code> and <code>debug</code> does not; deleting only <code>default-deny-ingress</code> changes nothing for <code>debug</code> (<code>allow-web-to-api</code> also selects the <code>api</code> pod, so it stays isolated); after deleting <code>allow-web-to-api</code> as well, <code>debug</code> sees <code>api ok</code> again.</p></div>
<h3>6. Cilium replacing kube-proxy: remove one DaemonSet, change how you read failures</h3>
<p><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">Lesson 6.1</a> showed kube-proxy turning a ClusterIP into <code>iptables</code> rules. Cilium can do that job with <strong>eBPF</strong> programs (small pieces of code running inside the Linux kernel, verified safe before loading; see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">OS — eBPF in practice</a>) instead of netfilter rule chains: per Cilium's documentation, this mode handles Services of type ClusterIP, NodePort, LoadBalancer and <code>externalIPs</code>, plus <code>hostPort</code>. It has two paths. A connection that starts from a pod inside the cluster towards a Service has its backend chosen at <code>connect()</code> time (the socket-LB feature), so the packets already leave carrying the backend IP. Traffic coming in from outside through a NodePort, LoadBalancer or <code>externalIPs</code> is still address-translated (DNAT) on every packet, using eBPF at the tc/XDP layer instead of iptables. For the administrator the practical change is: <strong>no kube-proxy DaemonSet, no <code>KUBE-SERVICES</code> chain</strong>, and Service debugging with <code>cilium-dbg service list</code> instead of <code>iptables-save</code>.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Drop kube-proxy at <code>kubeadm init</code></div><div class="lz-nsub">In <code>InitConfiguration</code> write <code>skipPhases: [addon/kube-proxy]</code> (or <code>kubeadm init --skip-phases=addon/kube-proxy</code>). With <code>kubeadm.k8s.io/v1beta4</code> there is also <code>ClusterConfiguration.proxy.disabled: true</code> — the kubeadm-config page says skipping the addon phase sets these fields to true.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tell Cilium where kube-apiserver is</div><div class="lz-nsub"><code>k8sServiceHost</code> + <code>k8sServicePort</code> (kubeadm default 6443): with no kube-proxy the <code>kubernetes</code> ClusterIP is translated by nobody yet, so the Cilium agent cannot use it to reach the API.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Turn replacement on</div><div class="lz-nsub"><code>kubeProxyReplacement: true</code>. Per the docs, this value makes the agent <em>bail out if the kernel lacks support</em> rather than silently run worse; the chart default is false, which only load-balances ClusterIP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Verify</div><div class="lz-nsub"><code>cilium-dbg status | grep KubeProxyReplacement</code> must print <code>True</code>; test one ClusterIP Service and one NodePort.</div></div></div>
</div>
<p>Two files in the lesson: <code>kubeadm-init-cilium.yaml</code> (<code>skipPhases</code> + pod/service ranges) and <code>cilium-values.yaml</code> (Helm values: replace kube-proxy, native routing over L2). The next program is a <strong>simulation</strong> that reads those two files and checks consistency on six variants. It keeps the rules of Cilium's "Kubernetes Without kube-proxy" and "Routing" pages plus the kubeadm-config page; the "pool must not overlap the Service range" rule is this course's rule (from lesson 2.3), not Cilium's. It <em>skips</em> the Linux kernel, BPF and a real cluster.</p>
<pre><code class="language-yaml"># Giá trị Helm cho Cilium: thay kube-proxy, định tuyến native trên cùng một mạng L2.
kubeProxyReplacement: true
k8sServiceHost: 192.168.56.10
k8sServicePort: 6443
routingMode: native
ipv4NativeRoutingCIDR: 10.244.0.0/16
autoDirectNodeRoutes: true
ipam:
  mode: cluster-pool
  operator:
    clusterPoolIPv4PodCIDRList:
      - 10.244.0.0/16
    clusterPoolIPv4MaskSize: 24</code></pre>
<pre><code class="language-yaml"># kubeadm init cho cụm LabFlow khi sẽ dùng Cilium thay kube-proxy (kubeadm.k8s.io/v1beta4).
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 192.168.56.10
  bindPort: 6443
skipPhases:
  - addon/kube-proxy
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
kubernetesVersion: v1.37.4
networking:
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12</code></pre>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs</code></pre>
<div class="out">đọc: InitConfiguration (kubeadm.k8s.io/v1beta4)
đọc: ClusterConfiguration (kubeadm.k8s.io/v1beta4)
đọc: cilium-values.yaml

MÔ PHỎNG (không phải Cilium/kubeadm thật) — quy tắc theo docs.cilium.io "Kubernetes Without kube-proxy" và "Routing", và trang kubeadm-config v1beta4: bỏ kube-proxy thì Cilium phải biết địa chỉ thật của kube-apiserver (k8sServiceHost/k8sServicePort); routingMode native cần ipv4NativeRoutingCIDR; mỗi node cần biết route tới pod node khác (autoDirectNodeRoutes trên mạng L2, hoặc BGP).
BỎ QUA: nhân Linux/BPF, trạng thái cụm thật, giá trị mặc định ngầm của chart. Quy tắc "dải pool không đè dải Service" là quy tắc của khoá (xem 2.3), không phải của trang Cilium.

## A. cấu hình đúng (tệp của bài)
  không có phát hiện

## B. quên k8sServiceHost
  LỖI  kubeProxyReplacement=true mà thiếu k8sServiceHost/k8sServicePort — không có kube-proxy thì ClusterIP của kube-apiserver không ai dịch, agent không gọi được API

## C. native nhưng quên ipv4NativeRoutingCIDR
  LỖI  routingMode=native thiếu ipv4NativeRoutingCIDR

## D. không bỏ kube-proxy, cụm đang chạy
  CẢNH BÁO  kube-proxy vẫn chạy cùng Cilium: hai bên có bảng NAT riêng, kết nối đang chạy sẽ đứt khi chuyển

## E. bỏ kube-proxy nhưng kubeProxyReplacement=false
  LỖI  đã bỏ kube-proxy nhưng kubeProxyReplacement không bật — chart mặc định chỉ cân bằng tải ClusterIP trong cụm, NodePort/LoadBalancer không ai lo

## F. pool đè serviceSubnet
  LỖI  dải pod 10.100.0.0/16 đè serviceSubnet 10.96.0.0/12
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Removing kube-proxy from a running cluster before Cilium is ready.</strong> Cilium's documentation warns: deleting kube-proxy breaks existing Service connections and stops Service traffic until the replacement runs; letting both mechanisms coexist also breaks running connections because the two NAT tables do not know each other. How to avoid it: ideally decide at <code>kubeadm init</code> time (a new cluster carries no traffic); on a running cluster, follow the documented order — install Cilium with <code>kubeProxyReplacement=true</code> first, then delete the DaemonSet — and do it in a maintenance window. Remember to delete the <code>kube-proxy</code> ConfigMap too (the docs say so that kubeadm does not reinstall kube-proxy during an upgrade — chapter 3).</p></div>
<pre><code class="language-bash"># Running cluster: per Cilium's "Kubernetes Without kube-proxy" page (only after Cilium is installed with kubeProxyReplacement=true)
kubectl -n kube-system delete ds kube-proxy
kubectl -n kube-system delete cm kube-proxy
# On EACH node, as root: drop the leftover KUBE-* rules
iptables-save | grep -v KUBE | iptables-restore
# Verify
kubectl -n kube-system exec ds/cilium -- cilium-dbg status | grep KubeProxyReplacement
kubectl -n kube-system exec ds/cilium -- cilium-dbg service list</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the first line prints <code>KubeProxyReplacement:   True</code> with a list of network devices; <code>cilium-dbg service list</code> lists Services (including the ClusterIP of <code>kubernetes</code>) with pod IPs as backends; <code>kubectl -n kube-system get ds</code> no longer shows <code>kube-proxy</code>. <strong>Done when:</strong> a pod can call a Service's ClusterIP and a NodePort of the second node.</p></div>
<h3>7. Changing the CNI on a running cluster: why you almost never should</h3>
<p>Installing a new CNI on an empty cluster is easy (lesson 2.3). Changing the CNI when pods already run is a different thing, for three reasons Cilium's migration documentation states plainly. <strong>(1) A pod carries the network of the CNI that built it.</strong> A pod's network configuration shares the lifecycle of its sandbox; switching <code>/etc/cni/net.d</code> to the new CNI leaves old pods in the old network and only new pods get the new one — to finish, <em>every pod</em> must be recreated. <strong>(2) Two islands.</strong> The naive way — change the config of every node and restart nodes one by one — turns migrated and unmigrated nodes into two islands that cannot talk, "pods randomly unable to reach one another until the migration is complete". <strong>(3) Policy and addresses.</strong> NetworkPolicy enforced by the old CNI disappears or is enforced differently; IP ranges and overlay ports must not collide.</p>
<p>Cilium has a path for when you must do it: <strong>hybrid mode with two overlays side by side</strong>, migrating node by node (cordon, drain, migrate, reboot — you already know drain from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>). The conditions per the docs: a separate new pod range, <code>cluster-pool</code> IPAM, an overlay with a different protocol or a different port, and an old CNI that uses the Linux routing stack (such as Flannel, Calico, AWS-CNI). The docs also say plainly what has <em>not been tested</em>: BGP routing, changing IP families, and a cluster that already has another NetworkPolicy provider; during the migration Cilium's policy enforcement must be off (<code>policyEnforcementMode: never</code>) lest packets from unmigrated pods are wrongly dropped; and the warning: <em>"strongly recommended to perform a trial migration on a test or lab cluster"</em>. The next program is a <strong>simulation</strong> that reads <code>doi-cni.yaml</code> (a 28-pod cluster over three nodes — the pod counts are the lesson's assumption): (a) count the pod pairs that lose connectivity at each step, (b) check five plans against the requirements above. It <em>skips</em> real routes, hostNetwork pods, open connections and every mid-flight incident.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/04-doi-cni.mjs</code></pre>
<div class="out">đọc doi-cni.yaml: hiện tại Flannel 10.244.0.0/16, 3 node, 5 kế hoạch

MÔ PHỎNG (không phải Cilium/Flannel thật) — theo docs.cilium.io "Migrating a cluster to Cilium": đổi cả cụm một lượt rồi khởi động lại từng node tạo hai "hòn đảo" không thông nhau; chế độ lai (hai lớp phủ với dải IP và cổng riêng) giữ cho pod cũ và mới nói chuyện được trong lúc chuyển.
BỎ QUA: route thật, thời gian chuyển từng node, pod hostNetwork, kết nối đang mở, sự cố giữa chừng. Số pod/node là giả định của bài: đây là cụm giả định khác LabFlow (ba worker w1=12, w2=9, w3=7 pod; LabFlow thật là cp1/w1/w2) — tự sửa doi-cni.yaml để tính lại.

== (a) pod mất liên lạc theo từng bước (tổng 28 pod, đếm cặp có hướng) ==
bước                       | ngây thơ | hai lớp phủ
chưa chuyển node nào       |        0 |           0
đã chuyển tới w1           |      384 |           0
đã chuyển tới w2           |      294 |           0
đã chuyển tới w3           |        0 |           0

== (b) kiểm kế hoạch theo yêu cầu của tài liệu ==
1. đúng theo tài liệu Cilium (dải mới, cổng mới, cluster-pool)
  ĐẠT — khớp mọi yêu cầu mô phỏng kiểm
2. dùng lại dải cũ
  KHÔNG ĐẠT — dải pod mới trùng dải của CNI cũ — cần dải RIÊNG
3. cùng VXLAN, cùng cổng 8472
  KHÔNG ĐẠT — lớp phủ trùng giao thức VÀ cổng với CNI cũ — cần khác giao thức hoặc khác cổng
4. IPAM kubernetes thay vì cluster-pool
  KHÔNG ĐẠT — tài liệu yêu cầu IPAM cluster-pool (và khuyên dùng vì đảm bảo mạnh nhất không đụng IP)
5. bật policy ngay trong lúc đổi
  KHÔNG ĐẠT — phải tắt thực thi chính sách trong lúc chuyển (policyEnforcementMode: never) — nếu không gói từ pod chưa chuyển có thể bị chặn nhầm</div>
<p>Read part (a). This is a <em>hypothetical cluster, different from LabFlow</em>: three workers w1, w2, w3 holding 12, 9 and 7 pods (28 in total; your real LabFlow is cp1/w1/w2 with other pod counts). After migrating w1 (12 pods), 12×16 + 16×12 = 384 directed pairs cannot talk (each migrated pod loses contact with the 16 unmigrated pods, both directions); after w2 the migrated pods number 12+9 = 21 with 7 left: 21×7 + 7×21 = 294; only when everything is moved does it return to 0. The hybrid method keeps 0 at every step because pods on both sides still have a path to each other (given separate ranges and ports — part (b)). But that "0" is a result of the <em>model</em>, not a promise: open connections, hostNetwork pods and the order pods are recreated can still cause disruption — which is why the docs insist on a trial run on a lab cluster first.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Install Cilium as "secondary"</span><span class="lz-d">New pod range, new overlay port, builds the CNI for no pod yet, policy off.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Node by node</span><span class="lz-d">Cordon → drain → enable Cilium for that node → reboot → uncordon.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Remove the old CNI</span><span class="lz-d">When every node has moved: delete the old CNI's DaemonSet and config.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Clean up + enable policy</span><span class="lz-d">Optionally reboot nodes again for clean routes; re-enable policy enforcement and rerun the blocking test.</span></div>
</div>
<p>In practice, operations teams usually ask the opposite question: <em>is there any way NOT to change?</em> Three directions are usually cheaper — (1) choose the right CNI on the day of <code>kubeadm init</code> and keep the config file in Git, (2) for a small change, adjust the <em>configuration</em> within the same CNI (but Calico also warns that switching the encapsulation mode can disrupt in-progress connections), (3) if the cluster is still small and workloads are declared in manifests, build a new cluster with the desired CNI and move the workloads. This is a common way of thinking, not a Kubernetes rule; but it explains why customers' clusters so often stay "stuck" with the CNI they chose on day one. On managed clusters (EKS/GKE/AKS) the CNI is usually pre-chosen by the provider with its own upgrade/switch path — read the provider's documentation before planning a change.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Reusing the old CNI's pod range or VXLAN port for the new CNI.</strong> The simulation above catches both (plans 2 and 3): an overlapping range makes the two CNIs hand the same IP to two pods; the same overlay protocol and port mixes the packets of the two networks. Cilium's docs require a separate new range and an overlay with a different protocol or port (for example VXLAN on port 8473 while the old one uses 8472). Doing it wrong often shows no error at install time — only pods that "randomly cannot reach each other" a few minutes later.</p></div>
<h3>8. How to choose a CNI: four questions before talking features</h3>
<p>Do not start with "which CNI is the strongest". Start with four questions about <em>your cluster</em>:</p>
<table><thead><tr><th>Question</th><th>If the answer is…</th><th>Leans toward</th></tr></thead><tbody>
<tr><td>1. Do you need real NetworkPolicy?</td><td>Yes (a cluster shared by many teams, compliance demands)</td><td>Calico or Cilium. Plain Flannel does not — or add a separate enforcer (section 5).</td></tr>
<tr><td>2. Does the underlay know the pod range, and may you change it?</td><td>No / unsure / a multi-subnet cloud</td><td>Overlay or CrossSubnet (all three offer a wrapping mode). Direct routing only when routers/BGP/one L2 are ready.</td></tr>
<tr><td>3. Are the node Linux kernels recent and uniform?</td><td>Old kernels or a mix of versions</td><td>Avoid eBPF/kube-proxy replacement; choose modes with fewer kernel needs. Check the requirements page of the exact version.</td></tr>
<tr><td>4. Who debugs at 2 a.m., and which tools do they know?</td><td>A team used to iptables/BGP, or someone who knows eBPF</td><td>Choose what the team can read: a tool you cannot read is an operational risk.</td></tr>
</tbody></table>
<p>For this course's labs: the three-VM kubeadm cluster of chapter 2 uses Calico (lesson 2.3), while this lesson lets you try Cilium as an alternative <em>on a different cluster</em> — because a cluster has only one CNI (lesson 2.3). If your machine is strong enough, build a second cluster for Cilium or use a kind cluster without the default CNI; do not try to swap the CNI on the main LabFlow cluster before taking a backup (chapter 4).</p>
<h3>9. How it breaks — and two true stories</h3>
<table><thead><tr><th>Symptom</th><th>Common cause</th><th>Check with</th></tr></thead><tbody>
<tr><td>Same-node pods reach each other, cross-node does not</td><td>A firewall blocks the overlay UDP port; or native routing lacks routes; or the pod range overlaps another range</td><td><code>ip route</code> on both nodes; try <code>ping</code> to a pod IP; check security group/nftables for the port/protocol of the CNI in use (table in section 3: UDP 8472, UDP 4789, UDP 6081, IP protocol 4, TCP 179)</td></tr>
<tr><td>Ping works, a large download hangs</td><td>The pod MTU is larger than the usable MTU after wrapping</td><td><code>ip link</code> comparing the pod/vxlan interface MTU with the node interface</td></tr>
<tr><td>A NetworkPolicy applied and blocks nothing</td><td>The CNI does not enforce NetworkPolicy; or the selector labels are off</td><td>Section 5: the <code>web</code> vs <code>debug</code> test; compare labels with <code>kubectl get pods --show-labels</code></td></tr>
<tr><td>Services unreachable after dropping kube-proxy</td><td><code>kubeProxyReplacement</code> forgotten, or the agent does not know the real API address</td><td><code>cilium-dbg status</code>; check <code>k8sServiceHost</code>/<code>k8sServicePort</code></td></tr>
<tr><td>A new node stays NotReady after join</td><td>The CNI DaemonSet pod cannot run on that node (image, permissions, kernel)</td><td>First check the CNI status: Calico — <code>kubectl get tigerastatus</code> and <code>kubectl -n calico-system get pods -o wide</code>; Cilium — <code>cilium status</code> (or <code>kubectl -n kube-system exec ds/cilium -- cilium-dbg status</code>); Flannel — <code>kubectl -n kube-flannel get pods -o wide</code>. Then <code>kubectl describe</code> the CNI pod on that node</td></tr>
<tr><td>Right after a cluster/OS upgrade pod networking breaks on part of the nodes</td><td>CNI config depends on a label/version that changed; or an OS network service clashes with the CNI's routes</td><td>The two true stories below</td></tr>
</tbody></table>
<p><strong>Reddit, "Pi-Day" 14 March 2023:</strong> when upgrading from Kubernetes 1.23 to 1.24, the <code>node-role.kubernetes.io/master</code> label was gone, and a Calico configuration relying on that label selected wrongly, leading to a cluster network incident. Lesson: CNI configuration is not "install once and forget"; it reads labels, versions and CIDRs of the cluster, so every upgrade plan needs a <em>network check</em> step (chapter 3) and the release notes of both Kubernetes and the CNI. <strong>Datadog, 8 March 2023:</strong> a systemd patch unintentionally affected the routes managed by Cilium (involving <code>systemd-networkd</code>), breaking the network on the affected nodes. Lesson: pod networking depends on the <em>operating system's</em> network configuration too — an OS patch must come with a pod-network check. Both stories are in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue (link at the end); the lesson takes only the "cause and lesson" level and infers no further details.</p>
<h3>10. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com runs Docker Compose on <em>one</em> VPS: no second node, so no "packet crossing a wire between two nodes", no overlay, no CNI. The equivalent lives in Docker's bridge network (you met it in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-5-mang">OS 12.5</a>). And "NetworkPolicy"? If you wanted PostgreSQL reachable only by the backend, on Compose that is one line of config — put the two services on a private network and <em>do not publish</em> port 5432 to the host — plus the VPS firewall (nftables, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux 14.4</a>). No enforcer needed.</p>
<p>When does it become worth it? When you have <strong>many nodes and many teams sharing them</strong>: then "who may call whom" can no longer be kept in your head or in one Compose file; you need a declarative, testable policy applied on every node — and a CNI that enforces it. There is a parallel with cuongthai.com's real incident of 18/08/2026 (a backend image built with the wrong Dockerfile: green build, green push, green swap, then the API returned 502 for about seven minutes): <em>"a green build does not mean the image runs"</em> ↔ <em>"applied does not mean blocked"</em>. In both cases you only gain confidence from a real test right after the change.</p>
<h3>11. How companies do it</h3>
<ul>
<li><strong>The CNI is chosen at design time and recorded in docs and Git.</strong> The kubeadm config and the CNI's Helm/Installation values live in the platform's Git repo; changes go through review and change request — nobody edits by hand on a node.</li>
<li><strong>Pin versions and test on staging.</strong> Upgrading the CNI is a separate job with a rollback plan; always read its release notes together with the Kubernetes version about to be upgraded (the Reddit lesson in section 9).</li>
<li><strong>Network policy as a standard.</strong> Every new namespace is born with default-deny and a few sample policies; a connectivity test (like section 5) runs after every CNI/policy change to prove that it really blocks. Self-hosted clusters for banks/telecoms are typically required to isolate networks between environments and to produce audit evidence.</li>
<li><strong>Infrastructure requirements live in the network ticket.</strong> The overlay UDP port, MTU, non-overlapping pod/service/node ranges, BGP with physical routers (if any) — the network team and the platform team agree before building.</li>
<li><strong>Standardised kernel and OS.</strong> With eBPF/kube-proxy replacement, the node image fixes one tested kernel line; OS patches come with a pod-network check (the Datadog lesson).</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and usually pre-selects a CNI; your team still owns whether NetworkPolicy is really enforced, network add-ons, and the upgrade plan.</li>
<li><strong>Week-one DevOps intern:</strong> usually <em>read-only</em>: <code>kubectl -n kube-system get pods</code> to learn which CNI, <code>kubectl get networkpolicy -A</code> to see the project's policies, and ask "who is allowed to change the CNI". Nobody hands an intern the right to swap the CNI of a customer's cluster.</li>
</ul>
<h3>12. Exam-style tasks (practice drills — not real exam questions)</h3>
<p><strong>Task A — suggested 8 minutes.</strong> The <code>labflow</code> namespace already has the three policies from <code>netpol.yaml</code>, yet the <code>debug</code> pod can still call <code>api</code> on port 3000. Identify the running CNI, prove the cause, and state a fix that keeps the CNI if it is Flannel.</p>
<pre><code class="language-bash"># 1. Which CNI is running?
ls /etc/cni/net.d/
kubectl get ds -A | grep -i -E 'flannel|calico|cilium'
# (extra) the encapsulation interface: flannel.1 / vxlan.calico / cilium_vxlan — different names are normal
ip -d link show type vxlan
# 2. Are the policies real and do the labels match?
kubectl -n labflow get networkpolicy
kubectl -n labflow get pods --show-labels
# 3. Prove it: the stray pod still gets in
kubectl -n labflow run debug --image=busybox:1.36 --labels=app=debug --restart=Never --rm -it -- wget -qO- -T 3 http://api:3000
# 4. If it is Flannel (Flannel README): reinstall via Helm with the netpol enforcer
helm repo add flannel https://flannel-io.github.io/flannel/
helm upgrade flannel flannel/flannel --namespace kube-flannel --set podCidr="10.244.0.0/16" --set netpol.enabled=true</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> step 1 shows a DaemonSet like <code>kube-flannel-ds</code> and no Calico/Cilium (the encapsulation interface, if any, is <code>flannel.1</code>; on Calico it is <code>vxlan.calico</code>, on Cilium <code>cilium_vxlan</code> — different names are normal, just look for <code>type vxlan</code>); step 2 lists all three policies and the <code>api</code> pod carries <code>app=api</code> (labels match — so the fault is NOT in the labels); step 3 prints <code>api ok</code>. After step 4 (wait for the controller pod to run), rerunning step 3 must time out. If you installed Flannel from the manifest instead of Helm, <code>helm upgrade</code> does not apply — do this on a Helm-installed cluster and never run two Flannels at once. The DaemonSet/namespace names depend on how you installed; the <code>netpol.enabled</code> flag follows Flannel's README — if Helm does not know the value, read <code>helm show values flannel/flannel</code>. <strong>Done when:</strong> you can state "labels right, policy right, enforcer missing" and step 3 times out after the fix.</p></div>
<p><strong>Task B — suggested 6 minutes.</strong> A teammate sends a <code>cilium-values.yaml</code> with <code>kubeProxyReplacement: true</code> but accidentally deleted the <code>k8sServiceHost</code> and <code>k8sServicePort</code> lines. The cluster was initialised with <code>skipPhases: [addon/kube-proxy]</code>. Fix the file and recheck with the section 6 simulation. (A self-written drill; real exam questions are not leaked.)</p>
<pre><code class="language-bash">cd chay/cka-6-2-calico-cilium
# 1. Break a copy: drop the two lines
cp cilium-values.yaml cilium-values.yaml.bak
grep -v -E 'k8sServiceHost|k8sServicePort' cilium-values.yaml.bak &gt; cilium-values.yaml
cd ../..
node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs | sed -n 8,10p
# 2. Fix: restore the two lines, cp1's kube-apiserver address per kubeadm-init-cilium.yaml
cp chay/cka-6-2-calico-cilium/cilium-values.yaml.bak chay/cka-6-2-calico-cilium/cilium-values.yaml
node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs | sed -n 8,10p</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the first run prints <code>## A. cấu hình đúng (tệp của bài)</code> followed by a line <code>LỖI  kubeProxyReplacement=true mà thiếu k8sServiceHost/k8sServicePort…</code> (because the file is now broken); the second run prints <code>không có phát hiện</code> again. Delete <code>cilium-values.yaml.bak</code> when done. On a real cluster add a <code>helm upgrade</code> with the fixed file and check <code>cilium-dbg status | grep KubeProxyReplacement</code>. <strong>Done when:</strong> the two runs differ exactly as above.</p></div>
<h3>13. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "I created a NetworkPolicy that blocks all incoming traffic, yet pods still reach each other. Why?"</strong><br>
<em>Model answer:</em> A NetworkPolicy is only an API object; the CNI does the blocking. If the CNI does not support it (plain Flannel for example) the object is accepted but has no effect. Check which CNI runs and try a call from a pod that is not allowed. If the CNI does support it and nothing is blocked, check that the podSelector labels match.<br>
<em>Follow-up:</em> "How do you know which CNI the cluster uses?" (look at <code>/etc/cni/net.d</code> and the DaemonSets in kube-system).<br>
<em>Common mistake:</em> saying "Kubernetes blocks it itself" or "the controller-manager handles it".</li>
<li><strong>(1–2 years) "How do overlay and direct routing differ, and which do you choose?"</strong><br>
<em>Model answer:</em> An overlay wraps the pod packet in a packet carrying node addresses (VXLAN/IP-in-IP), so it runs on any underlay, at the cost of extra header bytes (VXLAN 50 bytes per Cilium's docs) and the need to open a UDP port and adjust MTU. Direct routing is faster and leaner but the underlay must know the way to the pod range (one L2, BGP, or a cloud-integrated router). CrossSubnet is the hybrid: wrap only across subnet boundaries.<br>
<em>Follow-up:</em> "What is the symptom of a wrong MTU?" (ping works, a large download hangs).<br>
<em>Common mistake:</em> "overlay is always slow, direct routing is always better" — ignoring the underlay's conditions.</li>
<li><strong>(2–3 years) "What does Cilium replacing kube-proxy mean, and what are the risks on a running cluster?"</strong><br>
<em>Model answer:</em> Cilium uses eBPF to handle ClusterIP/NodePort/LoadBalancer inside the kernel, so the kube-proxy DaemonSet is not needed. Configuration: <code>kubeProxyReplacement=true</code> with <code>k8sServiceHost/Port</code> (because no kube-proxy translates the API's ClusterIP). Risks: deleting kube-proxy breaks existing Service connections and stops Service traffic until the replacement runs; coexistence also breaks connections; a recent enough kernel is needed. Do it in a maintenance window, in order: install Cilium first, then delete kube-proxy and its ConfigMap.<br>
<em>Follow-up:</em> "Why delete the kube-proxy ConfigMap too?" (so kubeadm does not reinstall it on upgrade).<br>
<em>Common mistake:</em> deleting kube-proxy first and installing Cilium afterwards.</li>
<li><strong>(3+ years) "A customer wants to move a production cluster from Flannel to Cilium. How do you do it?"</strong><br>
<em>Model answer:</em> First ask why and whether it can be avoided (reconfigure within the same CNI, or build a new cluster and move the workloads). If it is mandatory: use Cilium's hybrid mode — a new pod range, a different overlay port, cluster-pool IPAM, policy off during the move; migrate node by node (cordon, drain, migrate, reboot); rehearse first on a lab cluster that mirrors production; have a maintenance window, a rollback plan and a connectivity test before/after; then remove the old CNI and re-enable policy.<br>
<em>Follow-up:</em> "What breaks if you change the config of the whole cluster and restart nodes gradually?" (two islands that cannot talk).<br>
<em>Common mistake:</em> treating a CNI swap like a normal upgrade, with no mention of pods that must be recreated and of NetworkPolicy.</li>
</ol>
<h3>14. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">Lesson 6.3</a> — CoreDNS: how a Service name becomes a ClusterIP; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">lesson 6.4</a> — Services from the admin side: EndpointSlices and kube-proxy rules (and how to read them when a CNI replaces kube-proxy).</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">Chapter 6 lab</a> and the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">chapter 6 quiz</a> — checking each layer of the cluster network.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">Lesson 3.3</a> — drain/cordon, the basis of node-by-node CNI migration; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a> — version skew during upgrades.</li>
<li>Underlay: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-5-bgp-internet">Networking for developers 2.5 — AS and BGP</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">OS — eBPF in practice</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux 14.4 — nftables</a>.</li>
<li>To be studied in depth in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (the real-isolation NetworkPolicy lesson, in progress): egress blocking, per-namespace isolation, layer-7 policy.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On the LabFlow cluster, run the six commands of section 4 and write one sentence: which CNI, which mode, and whether the pod packet between w1 and w2 is wrapped.</li>
<li>Run <code>node chay/cka-6-2-calico-cilium/01-duong-di.mjs</code>. Open <code>cum.yaml</code>, change w2's <code>subnet</code> to <code>192.168.56.0/24</code> (and <code>ip</code> to <code>192.168.56.12</code>), rerun: what do <code>native</code> and <code>host-gw</code> report now? Explain why in your own words.</li>
<li>On a cluster whose CNI enforces policy (Calico or Cilium), run the <code>web</code> / <code>debug</code> test of section 5. Then delete <code>default-deny-ingress</code>, retry <code>debug</code> (still blocked — why?), delete <code>allow-web-to-api</code> too and retry once more.</li>
<li>Run <code>node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs</code>. Edit <code>cilium-values.yaml</code> to create another error yourself (for example set <code>routingMode</code> to <code>tunnel</code> and delete <code>ipv4NativeRoutingCIDR</code>) and see what the simulation says; then restore the file.</li>
</ol><p><strong>Done when:</strong> in step 3 <code>web</code> sees <code>api ok</code> and <code>debug</code> times out — and you can explain why the same test on plain Flannel shows <code>api ok</code> to both.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Overlay / encapsulation</span><span class="v">Hiding the pod packet inside another packet carrying node addresses (VXLAN, IP-in-IP) to run on a network that does not know the pod range.</span></div>
  <div class="kv"><span class="k">Native / direct routing</span><span class="v">The pod packet travels as-is on the wire; the underlay must know the way to the pod range (L2, BGP, a router).</span></div>
  <div class="kv"><span class="k">CrossSubnet</span><span class="v">A hybrid mode: no wrapping inside a subnet, wrapping across subnet boundaries.</span></div>
  <div class="kv"><span class="k">MTU (maximum transmission unit)</span><span class="v">The largest packet an interface carries; wrapping costs header bytes so the pod MTU must be lower.</span></div>
  <div class="kv"><span class="k">NetworkPolicy</span><span class="v">A resource declaring who may call whom; it only has an effect when the CNI enforces it.</span></div>
  <div class="kv"><span class="k">eBPF</span><span class="v">Code verified as safe and loaded into the Linux kernel; Cilium uses it to process packets and Services.</span></div>
  <div class="kv"><span class="k">kubeProxyReplacement</span><span class="v">A Cilium option: handles ClusterIP/NodePort/LoadBalancer itself, no kube-proxy DaemonSet needed.</span></div>
  <div class="kv"><span class="k">Hybrid migration</span><span class="v">Running two CNIs side by side with separate IP ranges and overlay ports, moving node by node.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A CNI does up to four jobs — connecting pods, enforcing NetworkPolicy, (possibly) replacing kube-proxy, extras — and Flannel, Calico, Cilium differ on jobs 2, 3 and 4.</li>
<li>Encapsulation runs on any underlay but costs header bytes (VXLAN 50 bytes per Cilium's docs), needs a UDP port and MTU tuning; direct routing is leaner but the underlay must know the pod range; CrossSubnet wraps only across subnet boundaries.</li>
<li>A NetworkPolicy is just an API object; with no CNI enforcing it, "applied" blocks nothing — always verify with a real test.</li>
<li>Cilium replaces kube-proxy with eBPF: skip the kube-proxy phase at <code>kubeadm init</code>, set <code>kubeProxyReplacement</code> with <code>k8sServiceHost/Port</code>; on a running cluster follow the exact order and do it in a maintenance window.</li>
<li>Changing the CNI on a running cluster is almost a migration: old pods keep the old network, a naive switch creates two islands; hybrid mode needs a separate range and port, policy off during the move, and a lab rehearsal first.</li>
<li>In companies: choose the CNI at design time, pin versions, ship default-deny with a connectivity test, and check networking after every cluster or OS upgrade.</li>
</ul>
<h3>📌 Sources</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Policies (kubernetes.io)</span><span class="lc-sub">The source page: policies are enforced by the network plugin; without a controller they have no effect.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Network Plugins (kubernetes.io)</span><span class="lc-sub">The role of network plugins and CNI in the kubelet/runtime.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/networking/determine-best-networking" target="_blank" rel="noopener">
  <span class="lc-ico">🐯</span>
  <span class="lc-body"><span class="lc-title">Calico — Determine best networking option</span><span class="lc-sub">Compares overlay, CrossSubnet, BGP and the routability of pod IPs.</span></span>
</a>
<a class="link-card" href="https://github.com/flannel-io/flannel" target="_blank" rel="noopener">
  <span class="lc-ico">🧶</span>
  <span class="lc-body"><span class="lc-title">Flannel (GitHub)</span><span class="lc-sub">README and backend docs: vxlan, host-gw, wireguard and the netpol option.</span></span>
</a>
<a class="link-card" href="https://github.com/cilium/cilium" target="_blank" rel="noopener">
  <span class="lc-ico">🐝</span>
  <span class="lc-body"><span class="lc-title">Cilium (GitHub)</span><span class="lc-sub">Source and the pointer to docs.cilium.io: routing, kube-proxy replacement, migration.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including the Reddit and Datadog stories of 2023.</span></span>
</a></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Mạng của cụm</span>
<h2>Chọn CNI như chọn đường ống: bọc gói hay định tuyến thẳng, ai thực thi NetworkPolicy, Cilium thay kube-proxy — và vì sao đổi CNI giữa chừng gần như không nên</h2>
<p class="lead">Bài này trả lời: cụm của bạn nên dùng Flannel, Calico hay Cilium, và vận hành chúng thế nào. Học xong bạn phân biệt được chế độ bọc gói (overlay) với định tuyến thẳng, biết vì sao một NetworkPolicy có thể được chấp nhận mà không chặn gì, dựng được cấu hình Cilium không cần kube-proxy, và giải thích được vì sao đổi CNI trên cụm đang chạy là việc phải lập kế hoạch như một cuộc di cư.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-6-2-calico-cilium/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-6-2-calico-cilium/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">bài 2.3</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a>: node NotReady cho tới khi có CNI; dải <code>podSubnet</code> của kubeadm phải khớp dải trong cấu hình CNI; CNI là chương trình được runtime gọi theo đặc tả (ADD/DEL/CHECK), còn địa chỉ ảo của Service là luật của kube-proxy. Bài này không dạy lại — nó đi tiếp vào câu hỏi "cài CNI nào, cấu hình kiểu đường đi nào, và sửa nó khi cụm đã có người dùng". Phía ứng dụng: <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Bắt đầu tại đây</a>. NetworkPolicy viết thế nào ở tầng ứng dụng thuộc khoá kubernetes (bài đang soạn); bài này chỉ nói phần quản trị: CNI nào thực thi nó.</p></div>
<h3>1. Liên tưởng: gửi thư giữa hai toà nhà — phong bì lồng phong bì, hay bưu điện thuộc đường</h3>
<p>Nhớ lại: mỗi pod là một phòng có số riêng, CNI là hệ thống ống dẫn. Giờ hai phòng nằm ở hai toà nhà khác nhau (hai node) và bưu điện thành phố (mạng bên dưới — switch, router, mạng ảo của cloud) <em>chỉ biết địa chỉ toà nhà, không biết số phòng</em>. Có hai cách gửi thư.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Bọc gói (encapsulation / overlay)</span><span class="v">Bỏ thư vào <strong>phong bì lớn</strong> ghi địa chỉ toà nhà đích. Bưu điện chỉ đọc phong bì lớn, toà nhà đích mở ra lấy thư nhỏ. Chạy được trên mọi mạng, đổi lại phong bì nặng hơn.</span></div>
  <div class="kv"><span class="k">Định tuyến thẳng (native routing / direct routing)</span><span class="v">Dán nguyên số phòng lên thư và <strong>dạy bưu điện</strong> "số phòng này thuộc toà nào" (bảng route, BGP, hoặc các toà cùng một khu nên tự biết nhau). Thư nhẹ và nhanh, nhưng bưu điện phải hợp tác.</span></div>
</div>
<p>Chuyện thứ hai của bài: bưu điện còn có <em>bảo vệ cửa từng phòng</em> — đó là NetworkPolicy. Ai đứng gác cửa là việc của CNI, không phải của Kubernetes. Chuyện thứ ba: <em>tổng đài nội bộ</em> (Service) có thể do nhân viên từng tầng (kube-proxy) giữ sổ, hoặc do chính hệ thống ống dẫn thông minh (Cilium) làm luôn. Chuyện thứ tư: đổi cả hệ thống ống dẫn khi toà nhà đang có người ở.</p>
<h3>2. Ba CNI, bốn việc: định vị trước khi so sánh</h3>
<p>Một CNI có thể làm tới bốn việc, và mỗi sản phẩm làm một số việc khác nhau. Bảng sau chỉ ghi những điều tôi đã đối chiếu với tài liệu chính thức của từng dự án lúc soạn (ngày đọc trong ghi chú bài); điều gì phụ thuộc phiên bản thì nói "kiểm trang phát hành".</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Việc 1 — nối pod ↔ pod</span><span class="lz-v">Tạo giao diện mạng cho pod, cấp IP (IPAM), đưa gói tới node đích: bọc gói hoặc định tuyến thẳng. <em>Mọi CNI đều làm.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Việc 2 — thực thi NetworkPolicy</span><span class="lz-v">Đọc tài nguyên NetworkPolicy từ API và chặn/mở luồng thật. <em>Không phải CNI nào cũng làm.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Việc 3 — thay kube-proxy</span><span class="lz-v">Dịch ClusterIP/NodePort sang pod ở tầng CNI. <em>Cilium làm được; Flannel thì không.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Việc 4 — phần mở rộng</span><span class="lz-v">BGP với mạng vật lý, mã hoá giữa node, quan sát luồng, chính sách tầng 7… <em>Tuỳ sản phẩm.</em></span></div>
</div>
<table><thead><tr><th></th><th>Flannel</th><th>Calico</th><th>Cilium</th></tr></thead><tbody>
<tr><td>Định vị</td><td>Chỉ lo kết nối tầng 3 giữa node; README: "focused on networking"</td><td>Mạng + chính sách; nhiều kiểu đường đi (có BGP)</td><td>Mạng + chính sách + (tuỳ chọn) thay kube-proxy, dùng eBPF trong nhân</td></tr>
<tr><td>Đường đi giữa node</td><td>Backend <code>vxlan</code> (khuyến nghị), <code>host-gw</code>, <code>wireguard</code></td><td>Encapsulation <code>VXLAN</code>, <code>IPIP</code>, hai bản CrossSubnet, hoặc <code>None</code> + BGP</td><td><code>routingMode: tunnel</code> (VXLAN hoặc Geneve, mặc định khi không cấu hình) hoặc <code>native</code></td></tr>
<tr><td>Thực thi NetworkPolicy</td><td><strong>Không</strong> tự thực thi; thêm bằng Helm <code>netpol.enabled</code> hoặc dự án khác</td><td>Có</td><td>Có (cả NetworkPolicy chuẩn và CRD riêng cho tầng 3–7)</td></tr>
<tr><td>Thay kube-proxy</td><td>Không</td><td>Chế độ eBPF riêng — bài không đi sâu</td><td>Có (<code>kubeProxyReplacement</code>)</td></tr>
<tr><td>Hợp khi</td><td>Cụm học/dev nhỏ, cần "chạy được là đủ" (README: K3s dùng Flannel mặc định)</td><td>Cần chính sách + muốn nói BGP với mạng on-prem</td><td>Cần chính sách sâu, quan sát, bỏ kube-proxy; chịu yêu cầu nhân mới</td></tr>
</tbody></table>
<p>Đây là mức "định vị", không phải bảng điểm: ba dự án đều đổi nhanh. Trước khi chọn cho cụm thật, đọc trang phát hành và trang yêu cầu nhân (kernel) của chính phiên bản bạn định cài — bài 2.3 đã ghi Cilium cần nhân từ một mức tối thiểu, và mức đó đổi theo phiên bản.</p>
<h3>3. Bọc gói hay định tuyến thẳng: gói pod đi qua dây thật như thế nào</h3>
<p>Cả ba CNI đều giải cùng một bài toán: mạng bên dưới không biết dải pod. <strong>Bọc gói</strong> (overlay) giải bằng cách giấu gói pod vào trong một gói khác mang địa chỉ node. Theo trang <a href="https://docs.tigera.io/calico/latest/networking/determine-best-networking" target="_blank" rel="noopener">Determine best networking option</a> của Calico: hai giao thức bọc phổ biến là VXLAN và IP-in-IP; ưu điểm là ít phụ thuộc mạng bên dưới (VXLAN chạy trên gần như mọi mạng), nhược điểm là tốn thêm chút CPU, phần đầu gói chiếm chỗ nên gói pod tối đa nhỏ hơn, và IP pod không đi được ra ngoài cụm.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod A gửi</span><span class="lz-d">Gói: nguồn = IP pod A, đích = IP pod B (nằm trên node khác).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Node 1 bọc</span><span class="lz-d">Thêm đầu gói mới: nguồn = IP node 1, đích = IP node 2 (VXLAN: gói UDP, cổng 8472 theo Flannel/Cilium).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Mạng nền chuyển</span><span class="lz-d">Switch/router chỉ nhìn địa chỉ node — không cần biết dải pod.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Node 2 mở</span><span class="lz-d">Gỡ đầu gói ngoài, đưa gói gốc vào đúng pod B.</span></div>
</div>
<p><strong>Định tuyến thẳng</strong> bỏ lớp bọc: gói pod đi nguyên trên dây, nên mạng nền phải biết đường tới dải pod. Theo trang Routing của Cilium, có hai cách: (1) một router trong mạng biết đường tới mọi pod (kiểu tích hợp cloud), hoặc (2) mỗi node có route tới pod của mọi node khác — nếu mọi node cùng một mạng L2 thì bật <code>autoDirectNodeRoutes</code>, còn không thì phải chạy thêm thành phần như BGP daemon. Flannel có backend <code>host-gw</code> làm đúng việc (2): theo tài liệu backend của Flannel nó "yêu cầu kết nối tầng 2 trực tiếp giữa các máy" và thường không dùng được trên cloud. Calico thì có sẵn cả BGP, nên chế độ <code>None</code> + BGP là con đường "định tuyến thẳng" quen thuộc của nó; riêng cluster routes, Calico tài liệu hoá rằng Felix tự lập route cho pool VXLAN còn BGP phân phối cho pool IP-in-IP và pool không bọc.</p>
<p>Calico còn có chế độ nằm giữa hai thái cực: <strong>CrossSubnet</strong> — theo trang của họ, trong cùng một subnet gói không bị bọc (hiệu năng như không có overlay), chỉ khi gói băng qua ranh giới subnet mới bọc. Calico còn khuyến nghị dùng chế độ này để giảm chi phí bọc. Flannel có tuỳ chọn tương tự cho VXLAN: <code>DirectRouting</code> — "bật route trực tiếp khi các máy cùng subnet". Chương trình dưới đây là <strong>mô phỏng</strong> đọc <code>cum.yaml</code> (ba node, trong đó w2 được <em>giả định</em> ở subnet khác) và cho thấy từng chế độ đối xử với từng cặp node ra sao. Nó giữ đúng các quy tắc vừa nêu (từ ba trang tài liệu) và <em>bỏ qua</em> gói tin thật, BGP thật và chi phí CPU.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/01-duong-di.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy tắc theo: Calico "Configure overlay networking" + "Determine best networking option" (docs.tigera.io), Cilium "Routing" (docs.cilium.io), Flannel "backends.md" (GitHub flannel-io).
BỎ QUA: gói tin thật, BGP thật, bảng route thật, chi phí CPU. Overhead 50 byte của VXLAN lấy theo trang Routing của Cilium; 0 khi không bọc.
đọc cum.yaml: 3 node, nodeMtu=1500, 7 chế độ

…
## Calico encapsulation: VXLANCrossSubnet
  cp1↔w1   cùng subnet  KHÔNG bọc — cùng subnet, đi thẳng
  cp1↔w2   khác subnet  BỌC — qua ranh giới subnet
  w1↔w2    khác subnet  BỌC — qua ranh giới subnet
  MTU pod trên đường bị bọc: 1450 (= 1500 − 50)
…
## Cilium routingMode: native + autoDirectNodeRoutes
  cp1↔w1   cùng subnet  KHÔNG bọc — route trực tiếp qua L2
  cp1↔w2   khác subnet  LỖI — khác subnet: router giữa hai subnet không biết dải pod
  w1↔w2    khác subnet  LỖI — khác subnet: router giữa hai subnet không biết dải pod
  MTU pod trên đường bị bọc: 1500 (= 1500 − 0)   ← cụm này KHÔNG dùng được chế độ này nguyên trạng
…
Tự tính lại (giả định node dùng jumbo frame MTU 9000, overhead VXLAN 50 byte):
  payload 1450/1500 byte hữu ích mỗi gói → tiêu hao 3.33% dung lượng gói
  payload 8950/9000 byte hữu ích mỗi gói → tiêu hao 0.56% dung lượng gói</div>
<p>Ba điều rút ra từ output. <strong>(1)</strong> Hai chế độ định tuyến thẳng qua L2 (<code>native</code> + <code>autoDirectNodeRoutes</code> của Cilium, <code>host-gw</code> của Flannel) báo LỖI cho cặp node khác subnet: router giữa hai subnet không biết dải pod. Đó chính là lý do CrossSubnet tồn tại. <strong>(2)</strong> Mọi chế độ bọc VXLAN đều mất 50 byte mỗi gói (số của trang Routing của Cilium), nên MTU của pod nhỏ đi 50. <strong>(3)</strong> Con số 3,33% và 0,56% ở cuối là phép tính tự kiểm: 50/1500 và 50/9000 — chỉ đúng khi bạn đặt đúng giả định "overhead 50 byte, MTU node 1500 hoặc 9000"; tự tính lại được trên giấy. Cilium cũng nói nhược điểm này "có thể giảm đáng kể bằng jumbo frame".</p>
<p>Trước khi mở firewall/security group, hãy biết CNI của bạn dùng cổng hay giao thức nào giữa các node — mỗi CNI một khác, và <strong>mở sai cổng là lỗi rất hay gặp</strong>:</p>
<table><thead><tr><th>CNI / chế độ</th><th>Cổng hoặc giao thức cần mở giữa các node</th></tr></thead><tbody>
<tr><td>Flannel VXLAN</td><td>UDP 8472 (mặc định Linux theo tài liệu backend)</td></tr>
<tr><td>Cilium VXLAN</td><td>UDP 8472</td></tr>
<tr><td>Cilium Geneve</td><td>UDP 6081</td></tr>
<tr><td>Calico VXLAN</td><td>UDP 4789 (không phải 8472)</td></tr>
<tr><td>Calico IPIP</td><td>IP protocol 4 (IP-in-IP) — không phải cổng UDP/TCP; security group phải cho "protocol 4"</td></tr>
<tr><td>Calico BGP (định tuyến thẳng/IPIP)</td><td>TCP 179</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Overlay thì chạy ở đâu cũng được, khỏi nghĩ".</strong> Chạy được trên mọi mạng nền không có nghĩa là không có điều kiện. Firewall/security group giữa các node phải cho gói bọc đi qua (xem bảng ngay trên: Flannel/Cilium VXLAN UDP 8472, Cilium Geneve UDP 6081, Calico VXLAN UDP 4789, Calico IPIP là IP protocol 4, Calico BGP TCP 179). Và MTU: pod mặc định phải nhỏ hơn MTU node đúng phần đầu gói bọc, nếu không gói lớn dễ bị phân mảnh hoặc rơi — triệu chứng kinh điển là "ping qua node khác được, tải một tệp lớn thì treo". Cách tránh: mở đúng cổng/giao thức của CNI bạn đang dùng giữa các node (đừng chép cổng 8472 nếu cụm chạy Calico), và kiểm <code>ip link</code> xem MTU của giao diện pod/vxlan có thấp hơn MTU giao diện node.</p></div>
<h3>4. Chạy thử từng bước: xem CNI của bạn đang đi đường nào</h3>
<p>Trên cụm LabFlow ba máy ảo của bạn (dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>), bước đầu của mọi việc vận hành CNI là <strong>đọc xem nó đang cấu hình gì</strong>, không đoán. Chạy trên cp1 rồi trên một worker:</p>
<pre><code class="language-bash"># 1) Ai là CNI? Tệp cấu hình đang được runtime dùng
ls /etc/cni/net.d/
# 2) Pod đang nằm dải nào, trên node nào
kubectl get pods -A -o wide
# 3) Có giao diện bọc gói không? (tên tuỳ CNI — tìm giao diện có type vxlan; IPIP thì type ipip)
ip -d link show type vxlan
ip -d link show type ipip
# 4) Route tới dải pod của node khác đi qua đâu?
ip route
# 5) Calico (cài bằng operator ở bài 2.3): kiểu bọc của pool
kubectl get installation default -o jsonpath='{.spec.calicoNetwork.ipPools[*].encapsulation}'
# 6) Cilium: chế độ định tuyến và bọc gói trong ConfigMap của nó
kubectl -n kube-system get cm cilium-config -o yaml | grep -E 'routing-mode|tunnel'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> bước 1 thấy một tệp cấu hình CNI (đuôi <code>.conflist</code> hoặc <code>.conf</code>) — runtime chỉ dùng tệp đứng đầu theo thứ tự chữ cái (bài 2.3 đã nói). Bước 3: nếu CNI của bạn đang bọc VXLAN thì có một giao diện loại <code>vxlan</code> (tên tuỳ CNI: Flannel thường là <code>flannel.1</code> vì VNI mặc định là 1 trên Linux theo tài liệu backend; Calico VXLAN tạo <code>vxlan.calico</code>; Cilium tạo <code>cilium_vxlan</code> — hoặc <code>cilium_geneve</code> nếu dùng Geneve; Calico IPIP tạo <code>tunl0</code>, loại <code>ipip</code> nên hiện ở lệnh <code>type ipip</code>. <strong>Tên khác nhau là bình thường — đừng tìm đúng chữ <code>flannel.1</code>, hãy tìm giao diện có <code>type vxlan</code></strong>); nếu định tuyến thẳng thì lệnh có thể không in gì. Bước 4: với bọc gói, route tới dải pod của node khác trỏ vào giao diện bọc; với định tuyến thẳng, route trỏ qua IP của chính node kia. Bước 5 in một trong <code>VXLAN</code>, <code>IPIP</code>, <code>VXLANCrossSubnet</code>, <code>IPIPCrossSubnet</code>, <code>None</code> (giá trị theo trang Installation API đã ghi ở bài 2.3). <strong>Đạt khi:</strong> bạn viết ra một câu "cụm của tôi dùng CNI … ở chế độ … và gói pod giữa w1 và w2 …".</p></div>
<h3>5. NetworkPolicy chỉ chạy khi CNI hỗ trợ: API nhận không có nghĩa là có người gác</h3>
<p><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">Bài 6.1</a> đã nói mô hình mạng mặc định là "mọi pod nói chuyện với mọi pod". NetworkPolicy là cách thu hẹp lại — nhưng đây là điều mọi quản trị viên phải thuộc: <strong>kube-apiserver chỉ lưu tài nguyên NetworkPolicy vào etcd; không thành phần nào của Kubernetes tự chặn gói</strong>. Trang <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">Network Policies</a> ghi thẳng: chính sách được thực thi bởi network plugin; muốn dùng thì phải chạy giải pháp mạng hỗ trợ NetworkPolicy; và <em>"Creating a NetworkPolicy resource without a controller that implements it will have no effect"</em> — tạo tài nguyên mà không có controller thực thi thì không có tác dụng gì.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn <code>kubectl apply</code></span><span class="lz-d">NetworkPolicy qua xác thực → phân quyền → admission, vào etcd. API trả "created" — luôn luôn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ai đọc nó?</span><span class="lz-d">Một controller/tác tử của CNI (Calico, Cilium, hoặc thành phần netpol thêm vào Flannel) theo dõi (watch) NetworkPolicy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lập luật trong nhân</span><span class="lz-d">Tác tử trên mỗi node biến chính sách thành luật cho pod trên node đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gói bị chặn / cho qua</span><span class="lz-d">Nếu bước 2 không có ai — gói đi qua như chưa có chính sách nào.</span></div>
</div>
<p>Bài này dùng ba chính sách của namespace <code>labflow</code> (tệp <code>netpol.yaml</code>): <code>default-deny-ingress</code> (chọn mọi pod, không có luật vào nào ⇒ chặn mọi luồng vào), <code>allow-web-to-api</code> (cho pod nhãn <code>app: web</code> vào <code>api</code> cổng 3000) và <code>allow-api-to-db</code> (cho <code>api</code> vào <code>db</code> cổng 5432). Trước tiên một chạy thật nhỏ: <code>kubectl</code> client sinh ba Deployment, và ta kiểm nhãn pod mà kubectl gắn (<code>app: &lt;tên&gt;</code>) có khớp <code>podSelector</code> trong tệp không — bước "nhãn lệch" là lỗi âm thầm hay gặp nhất khi viết chính sách.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/05-nhan-pod.mjs</code></pre>
<div class="out">$ kubectl create namespace labflow --dry-run=client -o yaml
đọc lại: Namespace/labflow

$ kubectl create deployment web --image=nginx:1.27 -n labflow --dry-run=client -o yaml
đọc lại: Deployment/web nhãn pod = {"app":"web"}
…
Đối chiếu nhãn trong netpol.yaml với nhãn pod mà kubectl sinh ra:
  default-deny-ingress: podSelector={} → chọn MỌI pod trong namespace
  allow-web-to-api: podSelector={"matchLabels":{"app":"api"}} → chọn api
     từ {"app":"web"} → web
  allow-api-to-db: podSelector={"matchLabels":{"app":"db"}} → chọn db
     từ {"app":"api"} → api</div>
<p>Tiếp theo là <strong>mô phỏng</strong>: cùng một tệp chính sách, bốn "cụm" khác nhau chỉ ở chỗ có bộ thực thi hay không. Nó giữ đúng quy tắc của trang Network Policies: pod bị chọn bởi ít nhất một chính sách có <code>Ingress</code> thì bị cô lập chiều vào; chỉ luồng khớp một luật allow mới qua; các chính sách cộng dồn; không có controller thì không gì bị chặn. Nó <em>bỏ qua</em> chiều ra, <code>namespaceSelector</code>, <code>ipBlock</code>, cổng dải và mạng thật.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/02-netpol.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/: pod bị chọn bởi ít nhất một chính sách có policyTypes Ingress thì "bị cô lập" chiều vào; chỉ luồng khớp một luật allow nào đó mới qua (các chính sách cộng dồn); không có controller thực thi thì tài nguyên NetworkPolicy KHÔNG có tác dụng.
BỎ QUA: chiều ra (Egress), namespaceSelector, ipBlock, cổng dải, endPort, SCTP, mạng thật.
…
## Flannel (flanneld, không bật netpol)
  web  → api:3000 QUA   web gọi api (được phép) — không có controller thực thi → chính sách bị bỏ qua
  debug→ api:3000 QUA   pod lạ gọi api (phải bị chặn) — không có controller thực thi → chính sách bị bỏ qua
  api  → db:5432  QUA   api gọi db (được phép) — không có controller thực thi → chính sách bị bỏ qua
  web  → db:5432  QUA   web gọi thẳng db (phải bị chặn) — không có controller thực thi → chính sách bị bỏ qua
  api  → db:22    QUA   api gọi db sai cổng (phải bị chặn) — không có controller thực thi → chính sách bị bỏ qua
…
## Calico
  web  → api:3000 QUA   web gọi api (được phép) — khớp luật của allow-web-to-api
  debug→ api:3000 CHẶN  pod lạ gọi api (phải bị chặn) — bị cô lập (chọn bởi: default-deny-ingress, allow-web-to-api); không luật allow nào khớp
  api  → db:5432  QUA   api gọi db (được phép) — khớp luật của allow-api-to-db
  web  → db:5432  CHẶN  web gọi thẳng db (phải bị chặn) — bị cô lập (chọn bởi: default-deny-ingress, allow-api-to-db); không luật allow nào khớp
  api  → db:22    CHẶN  api gọi db sai cổng (phải bị chặn) — bị cô lập (chọn bởi: default-deny-ingress, allow-api-to-db); không luật allow nào khớp</div>
<p>Nhìn khối đầu: trên Flannel thuần, <em>cả năm luồng đều QUA</em>, kể cả luồng "web gọi thẳng db" mà chính sách muốn cấm — và <code>kubectl get networkpolicy</code> vẫn liệt kê đủ ba chính sách trông rất đàng hoàng. Đó là <strong>cảm giác an toàn giả</strong>: không có lỗi, không có cảnh báo. Flannel hiện có đường thêm bộ thực thi: README của họ nói <code>flanneld</code> không tự thực thi chính sách, nhưng Helm chart của Flannel có tuỳ chọn <code>netpol.enabled</code> triển khai thêm controller của Kubernetes SIGs (<code>kube-network-policies</code>), hoặc dùng Flannel lo kết nối và để Calico/Cilium lo chính sách (Calico có hướng dẫn "install for flannel"; Cilium có chế độ CNI chaining). Cách nào thì chính sách cũng phải được <em>kiểm bằng thử thật</em>, không phải bằng việc "đã apply".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi đã apply default-deny nên namespace an toàn rồi".</strong> "Đã apply" chỉ chứng minh API nhận. Muốn biết có chặn thật không phải thử: từ một pod KHÔNG được phép gọi vào pod đích và thấy hết thời gian chờ. Làm bài kiểm này ngay sau khi cài CNI và sau mỗi lần nâng cấp CNI, trước khi tin vào bất kỳ báo cáo "namespace đã cô lập" nào. Nhớ thêm: default-deny ở trên chỉ chặn chiều VÀO; muốn chặn chiều ra phải khai báo <code>Egress</code> riêng.</p></div>
<p>Thử trên cụm của bạn — cần chính sách đã áp và CNI đã biết thực thi (Calico hoặc Cilium). Lệnh tạo một <code>api</code> nhỏ nghe cổng 3000, rồi hai pod khách: <code>web</code> (nhãn khớp luật) và <code>debug</code> (nhãn lạ):</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl -n labflow create deployment api --image=node:22-alpine --port=3000 -- node -e "require('http').createServer((q,r)=&gt;r.end('api ok')).listen(3000)"
kubectl -n labflow expose deployment api --port=3000
kubectl -n labflow rollout status deployment/api
kubectl apply -f chay/cka-6-2-calico-cilium/netpol.yaml
# pod khách hợp lệ: nhãn app=web
kubectl -n labflow run web --image=busybox:1.36 --labels=app=web --restart=Never --rm -it -- wget -qO- -T 3 http://api:3000
# pod lạ: nhãn app=debug
kubectl -n labflow run debug --image=busybox:1.36 --labels=app=debug --restart=Never --rm -it -- wget -qO- -T 3 http://api:3000</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> dòng <code>web</code> in <code>api ok</code>; dòng <code>debug</code> hết thời gian chờ 3 giây (<code>wget</code> báo timed out) và lệnh thoát với mã khác 0. Nếu cả hai đều in <code>api ok</code>, hoặc CNI của bạn không thực thi NetworkPolicy, hoặc nhãn lệch — quay lại bước đối chiếu nhãn ở trên. Trên Flannel thuần, cả hai đều in <code>api ok</code> — đúng như mô phỏng. <strong>Đạt khi:</strong> <code>web</code> thấy <code>api ok</code> còn <code>debug</code> không thấy; xoá riêng <code>default-deny-ingress</code> thì <code>debug</code> vẫn bị chặn (<code>allow-web-to-api</code> cũng chọn pod <code>api</code> nên pod vẫn bị cô lập); xoá thêm <code>allow-web-to-api</code> thì <code>debug</code> mới thấy lại <code>api ok</code>.</p></div>
<h3>6. Cilium thay kube-proxy: bỏ một DaemonSet, đổi cách đọc lỗi</h3>
<p><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">Bài 6.1</a> cho bạn xem kube-proxy biến ClusterIP thành luật <code>iptables</code>. Cilium có thể làm việc đó bằng chương trình <strong>eBPF</strong> (đoạn mã nhỏ chạy trong nhân Linux, được kiểm an toàn trước khi nạp; xem <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">OS — eBPF thực chiến</a>) thay vì chuỗi luật netfilter: theo tài liệu của Cilium, chế độ này xử lý Service loại ClusterIP, NodePort, LoadBalancer và <code>externalIPs</code>, và cả <code>hostPort</code>. Nó có hai đường đi. Kết nối xuất phát từ pod trong cụm tới Service được chọn backend ngay lúc <code>connect()</code> (tính năng socket-LB), nên gói gửi ra đã mang sẵn IP backend. Còn lưu lượng từ ngoài vào qua NodePort, LoadBalancer hay <code>externalIPs</code> vẫn được dịch địa chỉ (DNAT) trên từng gói, bằng eBPF ở tầng tc/XDP thay cho iptables. Với người quản trị, thay đổi thực tế là: <strong>không còn DaemonSet kube-proxy, không còn chuỗi <code>KUBE-SERVICES</code></strong>, và gỡ lỗi Service bằng <code>cilium-dbg service list</code> thay vì <code>iptables-save</code>.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bỏ kube-proxy ngay lúc <code>kubeadm init</code></div><div class="lz-nsub">Trong <code>InitConfiguration</code> ghi <code>skipPhases: [addon/kube-proxy]</code> (hoặc <code>kubeadm init --skip-phases=addon/kube-proxy</code>). Với <code>kubeadm.k8s.io/v1beta4</code> còn có <code>ClusterConfiguration.proxy.disabled: true</code> — trang kubeadm-config nói bỏ qua phase addon sẽ đặt các trường này thành true.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nói cho Cilium biết kube-apiserver ở đâu</div><div class="lz-nsub"><code>k8sServiceHost</code> + <code>k8sServicePort</code> (kubeadm mặc định 6443): không có kube-proxy thì ClusterIP <code>kubernetes</code> chưa ai dịch, nên agent Cilium không thể dùng nó để gọi API.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bật thay thế</div><div class="lz-nsub"><code>kubeProxyReplacement: true</code>. Theo tài liệu, giá trị này làm agent <em>thoát lỗi nếu nhân thiếu tính năng</em> thay vì lặng lẽ chạy kém; mặc định của chart là false, chỉ cân bằng tải ClusterIP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm</div><div class="lz-nsub"><code>cilium-dbg status | grep KubeProxyReplacement</code> phải in <code>True</code>; thử một Service ClusterIP và một NodePort.</div></div></div>
</div>
<p>Hai tệp của bài: <code>kubeadm-init-cilium.yaml</code> (<code>skipPhases</code> + dải pod/service) và <code>cilium-values.yaml</code> (giá trị Helm: thay kube-proxy, định tuyến native trên L2). Chương trình sau là <strong>mô phỏng</strong> đọc chính hai tệp đó và kiểm sự nhất quán trên sáu biến thể. Nó giữ các quy tắc của trang "Kubernetes Without kube-proxy" và "Routing" của Cilium cùng trang kubeadm-config; riêng quy tắc "dải pool không đè dải Service" là quy tắc của khoá (từ bài 2.3), không phải của Cilium. Nó <em>bỏ qua</em> nhân Linux, BPF và cụm thật.</p>
<pre><code class="language-yaml"># Giá trị Helm cho Cilium: thay kube-proxy, định tuyến native trên cùng một mạng L2.
kubeProxyReplacement: true
k8sServiceHost: 192.168.56.10
k8sServicePort: 6443
routingMode: native
ipv4NativeRoutingCIDR: 10.244.0.0/16
autoDirectNodeRoutes: true
ipam:
  mode: cluster-pool
  operator:
    clusterPoolIPv4PodCIDRList:
      - 10.244.0.0/16
    clusterPoolIPv4MaskSize: 24</code></pre>
<pre><code class="language-yaml"># kubeadm init cho cụm LabFlow khi sẽ dùng Cilium thay kube-proxy (kubeadm.k8s.io/v1beta4).
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 192.168.56.10
  bindPort: 6443
skipPhases:
  - addon/kube-proxy
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
kubernetesVersion: v1.37.4
networking:
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12</code></pre>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs</code></pre>
<div class="out">đọc: InitConfiguration (kubeadm.k8s.io/v1beta4)
đọc: ClusterConfiguration (kubeadm.k8s.io/v1beta4)
đọc: cilium-values.yaml

MÔ PHỎNG (không phải Cilium/kubeadm thật) — quy tắc theo docs.cilium.io "Kubernetes Without kube-proxy" và "Routing", và trang kubeadm-config v1beta4: bỏ kube-proxy thì Cilium phải biết địa chỉ thật của kube-apiserver (k8sServiceHost/k8sServicePort); routingMode native cần ipv4NativeRoutingCIDR; mỗi node cần biết route tới pod node khác (autoDirectNodeRoutes trên mạng L2, hoặc BGP).
BỎ QUA: nhân Linux/BPF, trạng thái cụm thật, giá trị mặc định ngầm của chart. Quy tắc "dải pool không đè dải Service" là quy tắc của khoá (xem 2.3), không phải của trang Cilium.

## A. cấu hình đúng (tệp của bài)
  không có phát hiện

## B. quên k8sServiceHost
  LỖI  kubeProxyReplacement=true mà thiếu k8sServiceHost/k8sServicePort — không có kube-proxy thì ClusterIP của kube-apiserver không ai dịch, agent không gọi được API

## C. native nhưng quên ipv4NativeRoutingCIDR
  LỖI  routingMode=native thiếu ipv4NativeRoutingCIDR

## D. không bỏ kube-proxy, cụm đang chạy
  CẢNH BÁO  kube-proxy vẫn chạy cùng Cilium: hai bên có bảng NAT riêng, kết nối đang chạy sẽ đứt khi chuyển

## E. bỏ kube-proxy nhưng kubeProxyReplacement=false
  LỖI  đã bỏ kube-proxy nhưng kubeProxyReplacement không bật — chart mặc định chỉ cân bằng tải ClusterIP trong cụm, NodePort/LoadBalancer không ai lo

## F. pool đè serviceSubnet
  LỖI  dải pod 10.100.0.0/16 đè serviceSubnet 10.96.0.0/12
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gỡ kube-proxy khỏi cụm đang chạy trước khi Cilium sẵn sàng.</strong> Tài liệu Cilium cảnh báo: xoá kube-proxy sẽ làm đứt các kết nối Service hiện có và dừng mọi lưu lượng Service cho tới khi bản thay thế chạy; để hai cơ chế cùng tồn tại cũng làm kết nối đang chạy đứt vì hai bảng NAT không biết nhau. Cách tránh: tốt nhất quyết định ngay lúc <code>kubeadm init</code> (cụm mới chưa có lưu lượng); với cụm đang chạy, làm theo thứ tự tài liệu — cài Cilium với <code>kubeProxyReplacement=true</code> rồi mới xoá DaemonSet — và làm trong cửa sổ bảo trì. Nhớ xoá cả ConfigMap <code>kube-proxy</code> (tài liệu nêu: để kubeadm không tự cài lại kube-proxy khi nâng cấp — chương 3).</p></div>
<pre><code class="language-bash"># Cụm đang chạy: theo trang "Kubernetes Without kube-proxy" của Cilium (chỉ làm sau khi Cilium đã cài với kubeProxyReplacement=true)
kubectl -n kube-system delete ds kube-proxy
kubectl -n kube-system delete cm kube-proxy
# Trên TỪNG node, quyền root: bỏ luật KUBE-* còn sót
iptables-save | grep -v KUBE | iptables-restore
# Kiểm
kubectl -n kube-system exec ds/cilium -- cilium-dbg status | grep KubeProxyReplacement
kubectl -n kube-system exec ds/cilium -- cilium-dbg service list</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> dòng đầu in <code>KubeProxyReplacement:   True</code> kèm danh sách giao diện mạng; <code>cilium-dbg service list</code> liệt kê các Service (có cả ClusterIP của <code>kubernetes</code>) với backend là IP pod; <code>kubectl -n kube-system get ds</code> không còn <code>kube-proxy</code>. <strong>Đạt khi:</strong> một pod gọi được ClusterIP của một Service và một NodePort của node thứ hai.</p></div>
<h3>7. Đổi CNI trên cụm đang chạy: vì sao gần như không nên</h3>
<p>Cài một CNI mới lên cụm trống thì dễ (bài 2.3). Đổi CNI khi đã có pod chạy thì khác hẳn, vì ba lý do mà tài liệu Cilium về di cư (migration) nêu thẳng. <strong>(1) Pod mang mạng của CNI đã dựng nó.</strong> Vòng đời cấu hình mạng của pod gắn với vòng đời sandbox; đổi <code>/etc/cni/net.d</code> sang CNI mới thì pod cũ vẫn nằm trong mạng cũ, chỉ pod mới dựng theo mạng mới — muốn hoàn tất, <em>mọi pod</em> phải được tạo lại. <strong>(2) Hai hòn đảo.</strong> Cách ngây thơ — đổi cấu hình mọi node rồi khởi động lại dần từng node — khiến node đã chuyển và chưa chuyển thành hai hòn đảo không nói chuyện được, "pod ngẫu nhiên không gọi được nhau cho tới khi xong". <strong>(3) Chính sách và địa chỉ.</strong> NetworkPolicy do CNI cũ thực thi biến mất hoặc bị thực thi khác đi; dải IP và cổng lớp phủ phải không đụng nhau.</p>
<p>Cilium có đường đi cho trường hợp bắt buộc phải làm: <strong>chế độ lai với hai lớp phủ song song</strong>, chuyển từng node (cordon, drain, chuyển, khởi động lại — bạn đã biết drain ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a>). Các điều kiện theo tài liệu: một dải pod mới tách biệt, IPAM <code>cluster-pool</code>, lớp phủ khác giao thức hoặc khác cổng, và CNI cũ dùng ngăn xếp định tuyến Linux (như Flannel, Calico, AWS-CNI). Tài liệu cũng nói rõ những gì <em>chưa được kiểm thử</em>: định tuyến BGP, đổi họ IP, và cụm đang có nhà cung cấp NetworkPolicy khác; trong lúc chuyển phải tắt thực thi chính sách của Cilium (<code>policyEnforcementMode: never</code>) kẻo gói từ pod chưa chuyển bị chặn nhầm; và cảnh báo: <em>"strongly recommended to perform a trial migration on a test or lab cluster"</em>. Chương trình sau là <strong>mô phỏng</strong> đọc <code>doi-cni.yaml</code> (cụm 28 pod ở ba node — số pod là giả định của bài): (a) đếm số cặp pod mất liên lạc ở mỗi bước, (b) kiểm năm kế hoạch theo các yêu cầu trên. Nó <em>bỏ qua</em> route thật, pod hostNetwork, kết nối đang mở và mọi sự cố giữa chừng.</p>
<pre><code class="language-bash">node chay/cka-6-2-calico-cilium/04-doi-cni.mjs</code></pre>
<div class="out">đọc doi-cni.yaml: hiện tại Flannel 10.244.0.0/16, 3 node, 5 kế hoạch

MÔ PHỎNG (không phải Cilium/Flannel thật) — theo docs.cilium.io "Migrating a cluster to Cilium": đổi cả cụm một lượt rồi khởi động lại từng node tạo hai "hòn đảo" không thông nhau; chế độ lai (hai lớp phủ với dải IP và cổng riêng) giữ cho pod cũ và mới nói chuyện được trong lúc chuyển.
BỎ QUA: route thật, thời gian chuyển từng node, pod hostNetwork, kết nối đang mở, sự cố giữa chừng. Số pod/node là giả định của bài: đây là cụm giả định khác LabFlow (ba worker w1=12, w2=9, w3=7 pod; LabFlow thật là cp1/w1/w2) — tự sửa doi-cni.yaml để tính lại.

== (a) pod mất liên lạc theo từng bước (tổng 28 pod, đếm cặp có hướng) ==
bước                       | ngây thơ | hai lớp phủ
chưa chuyển node nào       |        0 |           0
đã chuyển tới w1           |      384 |           0
đã chuyển tới w2           |      294 |           0
đã chuyển tới w3           |        0 |           0

== (b) kiểm kế hoạch theo yêu cầu của tài liệu ==
1. đúng theo tài liệu Cilium (dải mới, cổng mới, cluster-pool)
  ĐẠT — khớp mọi yêu cầu mô phỏng kiểm
2. dùng lại dải cũ
  KHÔNG ĐẠT — dải pod mới trùng dải của CNI cũ — cần dải RIÊNG
3. cùng VXLAN, cùng cổng 8472
  KHÔNG ĐẠT — lớp phủ trùng giao thức VÀ cổng với CNI cũ — cần khác giao thức hoặc khác cổng
4. IPAM kubernetes thay vì cluster-pool
  KHÔNG ĐẠT — tài liệu yêu cầu IPAM cluster-pool (và khuyên dùng vì đảm bảo mạnh nhất không đụng IP)
5. bật policy ngay trong lúc đổi
  KHÔNG ĐẠT — phải tắt thực thi chính sách trong lúc chuyển (policyEnforcementMode: never) — nếu không gói từ pod chưa chuyển có thể bị chặn nhầm</div>
<p>Đọc phần (a). Đây là một cụm <em>giả định khác cụm LabFlow</em>: ba worker w1, w2, w3 với 12, 9 và 7 pod (tổng 28; LabFlow thật của bạn là cp1/w1/w2, số pod khác). Sau khi chuyển w1 (12 pod), có 12×16 + 16×12 = 384 cặp có hướng không nói chuyện được (mỗi pod đã chuyển mất liên lạc với 16 pod chưa chuyển, hai chiều); sau w2 đã chuyển 12+9 = 21 pod, còn 7 pod chưa chuyển: 21×7 + 7×21 = 294; chỉ khi chuyển hết mới về 0. Cách lai giữ 0 ở mọi bước vì pod hai bên vẫn có đường sang nhau (với điều kiện dải và cổng riêng — phần (b)). Nhưng "0" này là kết quả của <em>mô hình</em>, không phải lời hứa: kết nối đang mở, pod hostNetwork và thứ tự tạo lại pod vẫn có thể gây gián đoạn — đó là lý do tài liệu bắt thử trước ở cụm lab.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cài Cilium "thứ cấp"</span><span class="lz-d">Dải pod mới, cổng lớp phủ mới, không dựng CNI cho pod nào, tắt chính sách.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Từng node</span><span class="lz-d">Cordon → drain → bật Cilium cho node đó → khởi động lại → uncordon.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gỡ CNI cũ</span><span class="lz-d">Khi mọi node đã chuyển: xoá DaemonSet và cấu hình của CNI cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn + bật chính sách</span><span class="lz-d">Khởi động lại node lần nữa nếu muốn sạch route; bật lại thực thi chính sách và chạy lại bài thử chặn.</span></div>
</div>
<p>Trong thực tế, đội vận hành thường đặt câu hỏi ngược lại: <em>có cách nào để KHÔNG phải đổi?</em> Ba hướng thường rẻ hơn — (1) chọn đúng CNI từ ngày <code>kubeadm init</code> và ghi vào tệp cấu hình trong Git, (2) với thay đổi nhỏ, sửa <em>cấu hình</em> trong cùng CNI (nhưng Calico cũng cảnh báo: đổi chế độ bọc có thể làm gián đoạn kết nối đang chạy), (3) nếu cụm còn nhỏ và workload khai báo bằng manifest, dựng cụm mới với CNI mong muốn rồi chuyển workload sang. Đây là cách nghĩ phổ biến chứ không phải một quy tắc của Kubernetes; nhưng nó giải thích vì sao cụm của khách hàng hay "mắc kẹt" với CNI họ chọn ngày đầu. Với cụm managed (EKS/GKE/AKS) thì CNI thường do nhà cung cấp chọn sẵn và có đường nâng cấp/chuyển riêng — đọc tài liệu của nhà cung cấp trước khi định đổi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng lại dải pod hoặc cổng VXLAN của CNI cũ cho CNI mới.</strong> Mô phỏng ở trên bắt cả hai (kế hoạch 2 và 3): dải trùng thì hai CNI cấp cùng một IP cho hai pod; cùng giao thức và cổng lớp phủ thì gói của hai mạng lẫn vào nhau. Tài liệu Cilium yêu cầu dải mới tách biệt và lớp phủ khác giao thức hoặc khác cổng (ví dụ VXLAN cổng 8473 trong khi cũ dùng 8472). Làm sai thường không báo lỗi lúc cài — chỉ có pod "ngẫu nhiên không gọi được nhau" vài phút sau.</p></div>
<h3>8. Chọn CNI thế nào: bốn câu hỏi trước khi bàn tính năng</h3>
<p>Đừng bắt đầu bằng "CNI nào mạnh nhất". Bắt đầu bằng bốn câu hỏi về <em>cụm của bạn</em>:</p>
<table><thead><tr><th>Câu hỏi</th><th>Nếu câu trả lời là…</th><th>Hướng nghiêng về</th></tr></thead><tbody>
<tr><td>1. Có cần NetworkPolicy thật không?</td><td>Có (cụm dùng chung nhiều đội, yêu cầu tuân thủ)</td><td>Calico hoặc Cilium. Flannel thuần thì không — hoặc thêm bộ thực thi riêng (mục 5).</td></tr>
<tr><td>2. Mạng nền có biết dải pod được không, và bạn có quyền chỉnh nó không?</td><td>Không / không chắc / cloud nhiều subnet</td><td>Overlay hoặc CrossSubnet (cả ba đều có kiểu bọc). Định tuyến thẳng chỉ khi router/BGP/cùng L2 đã sẵn sàng.</td></tr>
<tr><td>3. Nhân Linux của node có đủ mới và đồng nhất không?</td><td>Nhân cũ hoặc nhiều bản lẫn lộn</td><td>Tránh eBPF/thay kube-proxy; chọn chế độ ít phụ thuộc nhân. Xem trang yêu cầu của đúng phiên bản.</td></tr>
<tr><td>4. Ai gỡ lỗi lúc 2 giờ sáng, và họ biết công cụ nào?</td><td>Đội đã quen iptables/BGP, hoặc đã có người biết eBPF</td><td>Chọn thứ đội đọc được: công cụ bạn không đọc nổi là rủi ro vận hành.</td></tr>
</tbody></table>
<p>Với bài thực hành của khoá này: cụm kubeadm ba máy ảo ở chương 2 dùng Calico (bài 2.3), còn bài này cho bạn thử Cilium thay thế <em>trên cụm khác</em> — vì chỉ một CNI cho mỗi cụm (bài 2.3). Nếu máy của bạn đủ khoẻ, dựng cụm thứ hai để thử Cilium hoặc dùng kind không có CNI mặc định; đừng thử đổi CNI trên cụm LabFlow chính nếu chưa sao lưu (chương 4).</p>
<h3>9. Hỏng theo những cách nào — và hai chuyện có thật</h3>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân thường gặp</th><th>Kiểm bằng</th></tr></thead><tbody>
<tr><td>Pod cùng node gọi nhau được, khác node không</td><td>Firewall chặn cổng UDP của lớp phủ; hoặc native routing thiếu route; hoặc dải pod đè dải khác</td><td><code>ip route</code> trên hai node; thử <code>ping</code> IP pod; kiểm security group/nftables cho cổng/giao thức của CNI đang dùng (bảng ở mục 3: UDP 8472, UDP 4789, UDP 6081, IP protocol 4, TCP 179)</td></tr>
<tr><td>Ping được, tải tệp lớn thì treo</td><td>MTU của pod lớn hơn MTU khả dụng sau khi bọc</td><td><code>ip link</code> so MTU giao diện pod/vxlan với giao diện node</td></tr>
<tr><td>NetworkPolicy apply xong không chặn gì</td><td>CNI không thực thi NetworkPolicy; hoặc nhãn selector lệch</td><td>Mục 5: bài thử <code>web</code> và <code>debug</code>; đối chiếu nhãn bằng <code>kubectl get pods --show-labels</code></td></tr>
<tr><td>Service không tới được sau khi bỏ kube-proxy</td><td>Quên <code>kubeProxyReplacement</code>, hoặc agent không biết địa chỉ thật của API</td><td><code>cilium-dbg status</code>; kiểm <code>k8sServiceHost</code>/<code>k8sServicePort</code></td></tr>
<tr><td>Node mới join mãi NotReady</td><td>Pod DaemonSet của CNI chưa chạy được trên node đó (ảnh, quyền, nhân)</td><td>Trước hết kiểm trạng thái CNI: Calico — <code>kubectl get tigerastatus</code> và <code>kubectl -n calico-system get pods -o wide</code>; Cilium — <code>cilium status</code> (hoặc <code>kubectl -n kube-system exec ds/cilium -- cilium-dbg status</code>); Flannel — <code>kubectl -n kube-flannel get pods -o wide</code>. Rồi <code>kubectl describe</code> pod CNI trên node đó</td></tr>
<tr><td>Vừa nâng cấp cụm/hệ điều hành thì mạng pod hỏng một phần node</td><td>Cấu hình CNI phụ thuộc nhãn/phiên bản mới; hoặc dịch vụ mạng của hệ điều hành đụng route của CNI</td><td>Hai chuyện có thật bên dưới</td></tr>
</tbody></table>
<p><strong>Reddit, "Pi-Day" 14/03/2023:</strong> khi nâng cụm từ Kubernetes 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nữa, và cấu hình Calico dựa vào nhãn đó đã chọn nhầm, dẫn tới sự cố mạng cụm. Bài học: cấu hình CNI không phải "cài một lần rồi quên"; nó đọc nhãn, phiên bản, CIDR của cụm, nên mỗi lần nâng cấp phải có bước <em>kiểm mạng</em> trong kế hoạch (chương 3) và đọc release notes của cả Kubernetes lẫn CNI. <strong>Datadog, 08/03/2023:</strong> một bản vá của systemd ngoài ý muốn ảnh hưởng tới các route do Cilium quản lý (liên quan <code>systemd-networkd</code>), làm mạng ở các node bị ảnh hưởng hỏng. Bài học: mạng pod phụ thuộc cả cấu hình mạng của <em>hệ điều hành</em> — bản vá hệ điều hành phải đi kèm kiểm tra mạng pod. Hai chuyện đều có trên danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (xem link ở cuối bài); bài chỉ lấy đúng mức "nguyên nhân và bài học", không suy diễn thêm chi tiết.</p>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Docker Compose trên <em>một</em> VPS: không có node thứ hai nên không có "gói đi qua dây giữa hai node", không cần lớp phủ, không cần CNI. Việc tương đương nằm ở mạng bridge của Docker (bạn đã gặp ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-5-mang">OS 12.5</a>). Còn "NetworkPolicy" thì sao? Nếu bạn muốn PostgreSQL chỉ backend gọi được, trên Compose đó là một dòng cấu hình — đặt hai dịch vụ vào cùng một mạng riêng và <em>không publish</em> cổng 5432 ra máy chủ — cộng tường lửa của VPS (nftables, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux 14.4</a>). Không cần bộ thực thi nào.</p>
<p>Khi nào mới đáng? Khi bạn có <strong>nhiều node và nhiều đội dùng chung</strong>: lúc đó "ai được gọi ai" không thể nhớ trong đầu hay chép ở một tệp Compose; cần một chính sách khai báo, kiểm được, áp ở mọi node — và cần CNI thực thi nó. Có một điểm tương đồng với sự cố thật của cuongthai.com ngày 18/08/2026 (ảnh backend dựng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng bảy phút): <em>"build xanh không có nghĩa là ảnh chạy được"</em> ↔ <em>"đã apply không có nghĩa là đã chặn"</em>. Cả hai đều chỉ được an tâm bằng một phép thử chạy thật ngay sau thay đổi.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>CNI được chọn ở giai đoạn thiết kế, ghi vào tài liệu và Git.</strong> Tệp cấu hình kubeadm, giá trị Helm/Installation của CNI nằm trong kho Git của nền tảng; thay đổi qua review và change request — không ai sửa tay trên node.</li>
<li><strong>Ghim phiên bản và thử ở môi trường staging.</strong> Nâng CNI là một việc riêng, có kế hoạch quay lại; luôn đọc release notes cùng với bản Kubernetes sắp nâng (bài học Reddit ở mục 9).</li>
<li><strong>Chính sách mạng theo chuẩn.</strong> Mỗi namespace mới sinh ra kèm default-deny và vài chính sách mẫu; một bài thử kết nối (giống mục 5) chạy sau mỗi thay đổi CNI/chính sách để chứng minh nó chặn thật. Cụm tự host cho ngân hàng/viễn thông thường bị yêu cầu cô lập mạng giữa các môi trường và có bằng chứng kiểm toán.</li>
<li><strong>Yêu cầu hạ tầng nằm trong phiếu mạng.</strong> Cổng UDP của lớp phủ, MTU, dải pod/service/node không đè nhau, BGP với router vật lý (nếu có) — đội mạng và đội nền tảng thống nhất trước khi dựng.</li>
<li><strong>Nhân và hệ điều hành chuẩn hoá.</strong> Nếu dùng eBPF/thay kube-proxy, ảnh node thống nhất một dòng nhân đã kiểm; bản vá hệ điều hành đi kèm kiểm tra mạng pod (bài học Datadog).</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và thường chọn sẵn một CNI; đội của bạn vẫn lo NetworkPolicy có thực sự được thực thi không, add-on mạng, và kế hoạch nâng cấp.</li>
<li><strong>Intern DevOps tuần đầu:</strong> thường chỉ <em>đọc</em>: <code>kubectl -n kube-system get pods</code> để biết CNI nào, <code>kubectl get networkpolicy -A</code> để xem chính sách của dự án, và hỏi "ai được phép sửa CNI". Không ai trao cho thực tập sinh quyền đổi CNI của cụm khách hàng.</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ A — gợi ý 8 phút.</strong> Namespace <code>labflow</code> đã có ba chính sách trong <code>netpol.yaml</code>, nhưng pod <code>debug</code> vẫn gọi được <code>api</code> trên cổng 3000. Xác định CNI đang chạy, chứng minh nguyên nhân, và nêu cách sửa không đổi CNI nếu CNI là Flannel.</p>
<pre><code class="language-bash"># 1. CNI nào đang chạy?
ls /etc/cni/net.d/
kubectl get ds -A | grep -i -E 'flannel|calico|cilium'
# (phụ) giao diện bọc gói: flannel.1 / vxlan.calico / cilium_vxlan — tên khác nhau là bình thường
ip -d link show type vxlan
# 2. Chính sách có thật và nhãn khớp?
kubectl -n labflow get networkpolicy
kubectl -n labflow get pods --show-labels
# 3. Chứng minh: pod lạ vẫn vào được
kubectl -n labflow run debug --image=busybox:1.36 --labels=app=debug --restart=Never --rm -it -- wget -qO- -T 3 http://api:3000
# 4. Nếu là Flannel (README Flannel): cài lại bằng Helm với bộ thực thi netpol
helm repo add flannel https://flannel-io.github.io/flannel/
helm upgrade flannel flannel/flannel --namespace kube-flannel --set podCidr="10.244.0.0/16" --set netpol.enabled=true</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> bước 1 cho biết một DaemonSet như <code>kube-flannel-ds</code> và không có Calico/Cilium (giao diện bọc gói, nếu có, tên <code>flannel.1</code>; trên Calico là <code>vxlan.calico</code>, trên Cilium là <code>cilium_vxlan</code> — tên khác nhau là bình thường, cứ tìm <code>type vxlan</code>); bước 2 liệt kê đủ ba chính sách và pod <code>api</code> có nhãn <code>app=api</code> (nhãn khớp — nghĩa là lỗi KHÔNG ở nhãn); bước 3 in <code>api ok</code>. Sau bước 4 (đợi pod của controller chạy), chạy lại bước 3 phải hết thời gian chờ. Nếu bạn đã cài Flannel bằng manifest thay vì Helm thì lệnh <code>helm upgrade</code> không áp dụng — làm bài này trên cụm cài bằng Helm, đừng để hai bản Flannel cùng chạy. Tên DaemonSet/namespace tuỳ cách bạn cài; cờ <code>netpol.enabled</code> theo README của Flannel — nếu Helm báo không biết giá trị, đọc <code>helm show values flannel/flannel</code>. <strong>Đạt khi:</strong> bạn chỉ ra được "nhãn đúng, chính sách đúng, thiếu bộ thực thi" và bước 3 hết hạn sau khi sửa.</p></div>
<p><strong>Tác vụ B — gợi ý 6 phút.</strong> Người đồng đội gửi <code>cilium-values.yaml</code> với <code>kubeProxyReplacement: true</code> nhưng xoá nhầm hai dòng <code>k8sServiceHost</code> và <code>k8sServicePort</code>. Cụm đã <code>kubeadm init</code> với <code>skipPhases: [addon/kube-proxy]</code>. Sửa tệp rồi kiểm lại bằng mô phỏng ở mục 6. (Đây là bài luyện tự soạn; đề thi thật không lộ.)</p>
<pre><code class="language-bash">cd chay/cka-6-2-calico-cilium
# 1. Làm hỏng bản sao: bỏ hai dòng
cp cilium-values.yaml cilium-values.yaml.bak
grep -v -E 'k8sServiceHost|k8sServicePort' cilium-values.yaml.bak &gt; cilium-values.yaml
cd ../..
node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs | sed -n 8,10p
# 2. Sửa: trả lại hai dòng, địa chỉ kube-apiserver của cp1 theo kubeadm-init-cilium.yaml
cp chay/cka-6-2-calico-cilium/cilium-values.yaml.bak chay/cka-6-2-calico-cilium/cilium-values.yaml
node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs | sed -n 8,10p</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm của bạn, cần thấy:</strong> lần chạy đầu in <code>## A. cấu hình đúng (tệp của bài)</code> kèm một dòng <code>LỖI  kubeProxyReplacement=true mà thiếu k8sServiceHost/k8sServicePort…</code> (vì tệp đã hỏng); lần sau in lại <code>không có phát hiện</code>. Xoá <code>cilium-values.yaml.bak</code> khi xong. Trên cụm thật, thêm bước <code>helm upgrade</code> với tệp đã sửa và kiểm <code>cilium-dbg status | grep KubeProxyReplacement</code>. <strong>Đạt khi:</strong> hai lần chạy cho kết quả khác nhau đúng như trên.</p></div>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "Tôi tạo NetworkPolicy chặn mọi luồng vào mà pod vẫn gọi được nhau. Vì sao?"</strong><br>
<em>Trả lời mẫu:</em> NetworkPolicy chỉ là tài nguyên lưu trong API; việc chặn gói do CNI thực thi. Nếu CNI không hỗ trợ (ví dụ Flannel thuần) thì tài nguyên được nhận nhưng không có tác dụng. Kiểm bằng cách xem CNI đang chạy và thử gọi từ pod không được phép. Nếu CNI hỗ trợ mà vẫn không chặn, kiểm nhãn podSelector có khớp không.<br>
<em>Đào sâu:</em> "Làm sao biết cụm đang dùng CNI nào?" (xem <code>/etc/cni/net.d</code> và DaemonSet trong kube-system).<br>
<em>Lỗi hay gặp:</em> nói "Kubernetes tự chặn" hoặc "chắc controller-manager lo".</li>
<li><strong>(1–2 năm) "Overlay và định tuyến thẳng khác nhau thế nào, chọn cái nào?"</strong><br>
<em>Trả lời mẫu:</em> Overlay bọc gói pod trong gói mang địa chỉ node (VXLAN/IP-in-IP) nên chạy trên mọi mạng nền, đổi lại tốn thêm phần đầu gói (VXLAN 50 byte theo tài liệu Cilium) và cần mở cổng UDP, chỉnh MTU. Định tuyến thẳng nhanh và gọn hơn nhưng mạng nền phải biết đường tới dải pod (cùng L2, BGP, hoặc router tích hợp cloud). CrossSubnet là lai: chỉ bọc khi qua ranh giới subnet.<br>
<em>Đào sâu:</em> "Triệu chứng khi MTU sai?" (ping được, tải lớn treo).<br>
<em>Lỗi hay gặp:</em> "overlay luôn chậm, định tuyến thẳng luôn tốt hơn" — bỏ qua điều kiện của mạng nền.</li>
<li><strong>(2–3 năm) "Cilium thay kube-proxy nghĩa là gì và rủi ro khi làm trên cụm đang chạy?"</strong><br>
<em>Trả lời mẫu:</em> Cilium dùng eBPF xử lý ClusterIP/NodePort/LoadBalancer ngay trong nhân nên không cần DaemonSet kube-proxy. Cấu hình: <code>kubeProxyReplacement=true</code> cùng <code>k8sServiceHost/Port</code> (vì không có kube-proxy dịch ClusterIP của API). Rủi ro: xoá kube-proxy làm đứt kết nối Service hiện có và dừng traffic Service tới khi bản thay thế chạy; hai cơ chế cùng tồn tại cũng gây đứt kết nối; cần nhân đủ mới. Làm trong cửa sổ bảo trì, thứ tự: cài Cilium trước rồi mới xoá kube-proxy và ConfigMap.<br>
<em>Đào sâu:</em> "Vì sao phải xoá cả ConfigMap kube-proxy?" (để kubeadm không cài lại khi nâng cấp).<br>
<em>Lỗi hay gặp:</em> xoá kube-proxy trước, rồi mới cài Cilium.</li>
<li><strong>(3+ năm) "Khách muốn chuyển cụm production từ Flannel sang Cilium. Bạn làm thế nào?"</strong><br>
<em>Trả lời mẫu:</em> Trước hết hỏi lý do và xem có cách tránh không (cấu hình lại trong cùng CNI, hoặc dựng cụm mới chuyển workload). Nếu bắt buộc: dùng chế độ lai của Cilium — dải pod mới, cổng lớp phủ khác, IPAM cluster-pool, tắt chính sách trong lúc chuyển; chuyển từng node (cordon, drain, chuyển, khởi động lại); thử trước trên cụm lab giống production; có cửa sổ bảo trì, kế hoạch quay lại và bài thử kết nối trước/sau; rồi gỡ CNI cũ và bật lại chính sách.<br>
<em>Đào sâu:</em> "Điều gì hỏng nếu đổi cấu hình cả cụm rồi khởi động lại dần?" (hai hòn đảo không nói chuyện được).<br>
<em>Lỗi hay gặp:</em> coi đổi CNI như nâng cấp bình thường, không nói tới pod phải tạo lại và NetworkPolicy.</li>
</ol>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">Bài 6.3</a> — CoreDNS: tên Service thành ClusterIP thế nào; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">bài 6.4</a> — Service từ phía quản trị: EndpointSlice và luật kube-proxy (khi CNI thay kube-proxy, đọc luật thế nào).</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">Lab chương 6</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">bài kiểm tra chương 6</a> — kiểm từng tầng mạng cụm.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">Bài 3.3</a> — drain/cordon, nền của việc chuyển CNI từng node; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a> — lệch phiên bản khi nâng cấp.</li>
<li>Mạng nền: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-5-bgp-internet">Mạng cho dev 2.5 — AS và BGP</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">OS — eBPF thực chiến</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux 14.4 — nftables</a>.</li>
<li>Sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (bài NetworkPolicy cô lập thật, đang soạn): chặn chiều ra, cô lập theo namespace, chính sách tầng 7.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm LabFlow, chạy sáu lệnh ở mục 4 và viết ra một câu: CNI nào, chế độ nào, gói pod giữa w1 và w2 có được bọc không.</li>
<li>Chạy <code>node chay/cka-6-2-calico-cilium/01-duong-di.mjs</code>. Mở <code>cum.yaml</code>, sửa <code>subnet</code> của w2 thành <code>192.168.56.0/24</code> (và <code>ip</code> thành <code>192.168.56.12</code>), chạy lại: chế độ <code>native</code> và <code>host-gw</code> giờ báo gì? Tự giải thích vì sao.</li>
<li>Trên cụm có CNI biết thực thi chính sách (Calico hoặc Cilium), làm bài thử <code>web</code> / <code>debug</code> ở mục 5. Sau đó xoá <code>default-deny-ingress</code>, thử lại <code>debug</code> (vẫn bị chặn — vì sao?), xoá tiếp <code>allow-web-to-api</code> rồi thử lần nữa.</li>
<li>Chạy <code>node chay/cka-6-2-calico-cilium/03-cilium-kpr.mjs</code>. Sửa <code>cilium-values.yaml</code> để tự tạo thêm một lỗi (ví dụ đổi <code>routingMode</code> thành <code>tunnel</code> và xoá <code>ipv4NativeRoutingCIDR</code>) và xem mô phỏng nói gì; rồi trả tệp về nguyên trạng.</li>
</ol><p><strong>Đạt khi:</strong> bước 3 cho <code>web</code> thấy <code>api ok</code> còn <code>debug</code> hết thời gian chờ — và bạn nói được vì sao cùng bài thử đó trên Flannel thuần thì cả hai đều thấy <code>api ok</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Overlay / encapsulation (mạng phủ / bọc gói)</span><span class="v">Giấu gói pod trong gói khác mang địa chỉ node (VXLAN, IP-in-IP) để chạy trên mạng không biết dải pod.</span></div>
  <div class="kv"><span class="k">Native / direct routing (định tuyến thẳng)</span><span class="v">Gói pod đi nguyên trên dây; mạng nền phải biết đường tới dải pod (L2, BGP, router).</span></div>
  <div class="kv"><span class="k">CrossSubnet (chỉ bọc khi qua subnet)</span><span class="v">Chế độ lai: cùng subnet thì không bọc, qua ranh giới subnet thì bọc.</span></div>
  <div class="kv"><span class="k">MTU (kích thước gói tối đa)</span><span class="v">Gói lớn nhất đi qua một giao diện; bọc gói tốn thêm đầu gói nên MTU của pod phải nhỏ hơn.</span></div>
  <div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">Tài nguyên khai báo ai được gọi ai; chỉ có tác dụng khi CNI thực thi nó.</span></div>
  <div class="kv"><span class="k">eBPF (chương trình nhỏ chạy trong nhân)</span><span class="v">Đoạn mã được kiểm an toàn rồi nạp vào nhân Linux; Cilium dùng nó để xử lý gói và Service.</span></div>
  <div class="kv"><span class="k">kubeProxyReplacement (thay kube-proxy)</span><span class="v">Tuỳ chọn của Cilium: tự xử lý ClusterIP/NodePort/LoadBalancer, không cần DaemonSet kube-proxy.</span></div>
  <div class="kv"><span class="k">Hybrid migration (di cư lai)</span><span class="v">Chạy hai CNI song song với dải IP và cổng lớp phủ riêng, chuyển từng node.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Một CNI làm tới bốn việc — nối pod, thực thi NetworkPolicy, (có thể) thay kube-proxy, tính năng mở rộng — và Flannel, Calico, Cilium khác nhau ở việc 2, 3, 4.</li>
<li>Bọc gói chạy trên mọi mạng nền nhưng tốn đầu gói (VXLAN 50 byte theo tài liệu Cilium), cần mở cổng UDP và chỉnh MTU; định tuyến thẳng gọn hơn nhưng mạng nền phải biết dải pod; CrossSubnet chỉ bọc khi qua ranh giới subnet.</li>
<li>NetworkPolicy chỉ là tài nguyên trong API; không có CNI thực thi thì "apply xong" không chặn gì — luôn kiểm bằng phép thử thật.</li>
<li>Cilium thay kube-proxy bằng eBPF: bỏ phase kube-proxy ở <code>kubeadm init</code>, đặt <code>kubeProxyReplacement</code> cùng <code>k8sServiceHost/Port</code>; trên cụm đang chạy phải theo đúng thứ tự và làm trong cửa sổ bảo trì.</li>
<li>Đổi CNI trên cụm đang chạy gần như là một cuộc di cư: pod cũ giữ mạng cũ, đổi ngây thơ tạo hai hòn đảo; chế độ lai cần dải và cổng riêng, tắt chính sách trong lúc chuyển, và thử ở cụm lab trước.</li>
<li>Ở công ty: chọn CNI từ thiết kế, ghim phiên bản, default-deny kèm bài thử kết nối, và kiểm mạng sau mỗi nâng cấp cụm hoặc hệ điều hành.</li>
</ul>
<h3>📌 Nguồn học</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Policies (kubernetes.io)</span><span class="lc-sub">Trang gốc: chính sách do network plugin thực thi, không có controller thì không có tác dụng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Network Plugins (kubernetes.io)</span><span class="lc-sub">Vai trò của plugin mạng và CNI trong kubelet/runtime.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/networking/determine-best-networking" target="_blank" rel="noopener">
  <span class="lc-ico">🐯</span>
  <span class="lc-body"><span class="lc-title">Calico — Determine best networking option</span><span class="lc-sub">So sánh overlay, CrossSubnet, BGP và khả năng định tuyến của IP pod.</span></span>
</a>
<a class="link-card" href="https://github.com/flannel-io/flannel" target="_blank" rel="noopener">
  <span class="lc-ico">🧶</span>
  <span class="lc-body"><span class="lc-title">Flannel (GitHub)</span><span class="lc-sub">README và tài liệu backend: vxlan, host-gw, wireguard và tuỳ chọn netpol.</span></span>
</a>
<a class="link-card" href="https://github.com/cilium/cilium" target="_blank" rel="noopener">
  <span class="lc-ico">🐝</span>
  <span class="lc-body"><span class="lc-title">Cilium (GitHub)</span><span class="lc-sub">Mã nguồn và đường dẫn tới tài liệu docs.cilium.io: routing, kube-proxy replacement, migration.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, gồm các chuyện Reddit và Datadog năm 2023.</span></span>
</a></div>
</div>
`,
    },
    {
      title: "6.3 — CoreDNS: the Corefile, stub domains and debugging cluster DNS|||6.3 — CoreDNS: Corefile, stub domain và gỡ lỗi DNS trong cụm",
      slug: "cka-6-3-coredns",
      type: "LESSON",
      isFreePreview: true,
      description: "CoreDNS trong cụm kubeadm: đọc Corefile từng dòng, thêm stub domain an toàn, dựng pod dnsutils để thử, hiểu vì sao ndots:5 sinh truy vấn thừa và gỡ lỗi DNS theo từng chặng (loop với systemd-resolved, NetworkPolicy chặn cổng 53).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Cluster networking</span>
<h2>CoreDNS is the cluster's internal phone book: reading the Corefile, adding a stub domain, and debugging when a pod "cannot find the name"</h2>
<p class="lead">This lesson answers: when a pod types <code>api</code> or <code>db.data</code>, who turns that name into an address, where does the configuration live, and how do you fix it when it breaks. After it you can read every line of a Corefile, add a company-internal domain to the cluster without breaking the rest, build a dnsutils pod to test with, explain why <code>ndots:5</code> makes an outside name get asked five times, and follow a debugging tree from the pod to CoreDNS to the node's DNS.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-6-3-coredns/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-6-3-coredns/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking for Developers 3.3 — TTL, caching and why DNS changes are slow</a>: every DNS answer carries a TTL, a cache may keep it only until the TTL runs out, and the TTL is a promise to everyone who has already asked. This lesson reuses exactly that idea when reading the <code>cache 30</code> line of the Corefile (it is only a <em>ceiling</em> on TTL, never an extension) and when explaining "a wrong name is remembered too". From <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a>: a Service's virtual address is kube-proxy's rules — CoreDNS is reached through such a Service too (<code>kube-dns</code>). How to name and call a Service at application level belongs to the kubernetes course (lesson in progress); section 2 recaps just enough, and this lesson goes into the admin side: how CoreDNS runs, what the Corefile holds, how to change it safely.</p></div>
<h3>1. An analogy: the building's internal switchboard — and its habit of adding suffixes</h3>
<p>Recall: the cluster is a building and each pod is a room. Residents call each other by <em>name</em>, not room number, because rooms keep moving (pods die, respawn, IPs change). <strong>CoreDNS is the internal switchboard</strong>: a resident picks up and says "get me <em>api</em>", the switchboard looks it up and reads out the room number. The residents' book is kept up to date through the <strong>kube-apiserver</strong> (CoreDNS watches Services through the API); for a number <em>outside</em> the building the switchboard transfers the call to the city exchange (the node's DNS, or the company's DNS).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">The switchboard (CoreDNS)</span><span class="v">A DNS program running as Pods in <code>kube-system</code>; it has "modules" (plugins) for each job.</span></div>
  <div class="kv"><span class="k">The switchboard's instruction sheet (Corefile)</span><span class="v">The configuration file: where to listen, which names it answers itself, where unknown names go, how long answers are remembered.</span></div>
  <div class="kv"><span class="k">The habit of adding suffixes (search path + ndots)</span><span class="v">You say "api" and your machine tries "api on the labflow floor", "api in the svc wing"… before it tries plain "api". Helpful for calls inside the cluster, wasteful for calls outside.</span></div>
  <div class="kv"><span class="k">Outside numbers (forward / stub domain)</span><span class="v">Names not belonging to the cluster are passed on; one suffix (e.g. <code>corp.labflow.example</code>) can go to the company's own switchboard.</span></div>
</div>
<h3>2. A quick recap: how a Service gets its DNS name</h3>
<p>Every Service gets DNS records in the form <code>&lt;service-name&gt;.&lt;namespace&gt;.svc.&lt;cluster-domain&gt;</code>; the cluster domain defaults to <code>cluster.local</code> (set by <code>clusterDomain</code> in the kubelet configuration). The table below lists exactly the record kinds the "DNS for Services and Pods" page lists; anything outside that page is an implementation detail that may change without notice.</p>
<table><thead><tr><th>Object</th><th>Name asked</th><th>What CoreDNS returns</th></tr></thead><tbody>
<tr><td>Normal Service (ClusterIP)</td><td><code>api.labflow.svc.cluster.local</code></td><td>One A (or AAAA) record = the Service's ClusterIP</td></tr>
<tr><td>Headless Service (<code>clusterIP: None</code>)</td><td><code>redis.data.svc.cluster.local</code></td><td>Several A records = the IP of <em>each selected pod</em>; the client picks or round-robins</td></tr>
<tr><td>Named port (SRV)</td><td><code>_pg._tcp.db.data.svc.cluster.local</code></td><td>Port number + domain name; for headless, one answer per pod</td></tr>
<tr><td>ExternalName Service</td><td><code>ngoai.labflow.svc.cluster.local</code></td><td>A CNAME pointing to an outside name (e.g. <code>storage.labflow.example</code>)</td></tr>
<tr><td>Pod (plugin-dependent)</td><td><code>10-244-1-7.labflow.pod.cluster.local</code></td><td>The pod's IP written with dashes; available thanks to <code>pods insecure</code> in the Corefile (section 4)</td></tr>
</tbody></table>
<p>The most important rule for whoever debugs: <strong>a name without a namespace is understood only in the namespace of the asking pod</strong>. A pod in <code>test</code> asking for <code>data</code> will not see the <code>data</code> Service in <code>prod</code>; asking for <code>data.prod</code> will (the documentation page uses exactly this example). To be learned in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">kubernetes 3.2 — DNS in the cluster</a> (lesson in progress): the application side — naming Services, cross-namespace calls, environment-variable alternatives.</p>
<p>The manifests below were really generated by <code>kubectl</code> (the authoring machine has the kubectl client v1.34.1, no cluster) and read back with js-yaml (the output keeps its Vietnamese labels exactly as the program printed it — it is a real run: "đọc lại bằng js-yaml" = read back with js-yaml, "khoá" = key, "số dòng" = line count, "không ghi" = not set). Two details worth noticing: a headless Service differs only by <code>clusterIP: None</code>, and kubectl names the port <code>6379-6379</code> by itself — that name is what would appear in an SRV record, so any Service that needs SRV should get a meaningful port name.</p>
<div class="out">$ kubectl create service clusterip redis -n data --clusterip=None --tcp=6379:6379 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: redis
  name: redis
  namespace: data
spec:
  clusterIP: None
  ports:
  - name: 6379-6379
    port: 6379
    protocol: TCP
    targetPort: 6379
  selector:
    app: redis
  type: ClusterIP
status:
  loadBalancer: {}</div>
<div class="out">đọc lại bằng js-yaml:
  ConfigMap/coredns ns=kube-system khoá=Corefile số dòng Corefile=24
  Pod/dnsutils ns=default image=registry.k8s.io/e2e-test-images/agnhost:2.39
  Service/api ns=labflow type=ClusterIP clusterIP=(không ghi) externalName=-
  Service/redis ns=data type=ClusterIP clusterIP=None externalName=-
  Service/ngoai ns=labflow type=ExternalName clusterIP=(không ghi) externalName=storage.labflow.example</div>
<h3>3. Where CoreDNS sits in a kubeadm cluster</h3>
<p>Five pieces fit together, and debugging means checking each in order. Remember: CoreDNS is <em>not</em> a control-plane component like the kube-apiserver; it is an add-on running as ordinary Pods, which is why lesson 1.1 put it in the "ordinary Pods managed by the control plane" layer.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Your pod</span><span class="lz-v"><code>/etc/resolv.conf</code> written by the <strong>kubelet</strong> at pod creation: <code>nameserver</code> = the kube-dns Service address, <code>search</code> by namespace, <code>options ndots:5</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">kubelet (<code>clusterDNS</code>, <code>clusterDomain</code>)</span><span class="lz-v">In the KubeletConfiguration: tells every pod "the phone book is at this address, the cluster domain is <code>cluster.local</code>".</span></div>
  <div class="lz-layer"><span class="lz-k">Service <code>kube-dns</code> (kube-system)</span><span class="lz-v">The stable virtual address of CoreDNS. The name "kube-dns" is kept for compatibility with the older DNS add-on; the pod label is also <code>k8s-app=kube-dns</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Deployment <code>coredns</code> (kube-system)</span><span class="lz-v">The real CoreDNS Pods (kubeadm usually creates two so one can be lost). They run with <code>dnsPolicy: Default</code> so they use the node's DNS as upstream.</span></div>
  <div class="lz-layer"><span class="lz-k">ConfigMap <code>coredns</code> + ClusterRole <code>system:coredns</code></span><span class="lz-v">The ConfigMap holds the <code>Corefile</code> key (the configuration). The ClusterRole lets CoreDNS <em>list/watch</em> Services, EndpointSlices, Pods, Namespaces — without it, Service names cannot be resolved.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pod calls <code>api</code></span><span class="lz-d">libc reads <code>/etc/resolv.conf</code>, appends suffixes from <code>search</code>, sends UDP to the <code>nameserver</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Reaches the kube-dns Service</span><span class="lz-d">The packet goes to kube-dns's ClusterIP; kube-proxy's rules (lesson 6.1) turn it into the IP of one CoreDNS Pod.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The Corefile picks a block</span><span class="lz-d">CoreDNS picks the server block whose zone (the name suffix the block is responsible for, explained in section 4) is the longest match for the asked name.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4a</span><span class="lz-t">Name inside the cluster</span><span class="lz-d">The <code>kubernetes</code> plugin answers from the Service/EndpointSlice data it watches through the API.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4b</span><span class="lz-t">Name outside the cluster</span><span class="lz-d">The <code>forward</code> plugin passes it to the upstream (the node's DNS, or the stub domain's own DNS); <code>cache</code> remembers the answer.</span></div>
</div>
<p>A pod's four <code>dnsPolicy</code> values decide whether the pod uses this phone book (per the "DNS for Services and Pods" page). Note: <strong>the default is <code>ClusterFirst</code>, not <code>Default</code></strong> — the name "Default" means "use the node's DNS", and the documentation page itself stresses that it is not the default value.</p>
<table><thead><tr><th><code>dnsPolicy</code></th><th>Meaning</th><th>Use when</th></tr></thead><tbody>
<tr><td><code>ClusterFirst</code> (default)</td><td>Names in the cluster domain → CoreDNS; other names → the node's upstream</td><td>Most application pods</td></tr>
<tr><td><code>Default</code></td><td>Inherit the node's DNS, knows no Service names</td><td>Infrastructure pods that must act like the node (CoreDNS uses this)</td></tr>
<tr><td><code>ClusterFirstWithHostNet</code></td><td>Like ClusterFirst but for pods with <code>hostNetwork: true</code> (otherwise a hostNetwork pod falls back to Default behaviour)</td><td>Agents on the node's network that still need Service names</td></tr>
<tr><td><code>None</code></td><td>Ignore everything, you declare it in <code>dnsConfig</code></td><td>Special cases</td></tr>
</tbody></table>
<pre><code class="language-bash"># Five pieces of cluster DNS — run on a kubeadm cluster (control plane or any machine with a kubeconfig)
kubectl -n kube-system get deploy,pods -l k8s-app=kube-dns -o wide
kubectl -n kube-system get svc kube-dns
kubectl -n kube-system get endpointslice -l kubernetes.io/service-name=kube-dns
kubectl -n kube-system get configmap coredns -o yaml
kubectl describe clusterrole system:coredns
# on the node: what does the kubelet tell pods? (kubeadm's path)
grep -E 'clusterDNS|clusterDomain|resolvConf' -A1 /var/lib/kubelet/config.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> the first command lists the <code>coredns</code> Deployment (usually READY 2/2) and the <code>coredns-…</code> Pods as <code>Running</code>, READY <code>1/1</code>; <code>get svc</code> shows a Service named <code>kube-dns</code> of type ClusterIP with ports <code>53/UDP,53/TCP</code> (and <code>9153/TCP</code> if metrics are exposed); <code>get endpointslice</code> shows a line whose ENDPOINTS are the CoreDNS Pod IPs, port 53; <code>get configmap</code> has the <code>Corefile</code> key as in section 4; <code>describe clusterrole</code> lists <code>list watch</code> permissions for services, endpoints, pods, namespaces, endpointslices. The <code>grep</code> on the node prints <code>clusterDNS</code> as an address inside the Service range (kubeadm takes the 10th address of the range, usually <code>10.96.0.10</code> by default) and <code>clusterDomain: cluster.local</code>. <strong>Done when:</strong> the address in <code>clusterDNS</code> equals the CLUSTER-IP of the <code>kube-dns</code> Service, and the EndpointSlice has at least one address.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing up "the cluster's DNS" with "the node's DNS".</strong> A ClusterFirst pod asks CoreDNS first; CoreDNS in turn asks the node's DNS. An "outside names do not resolve" error can sit in the second hop (the node's upstream) while the kube-dns Service is perfectly healthy. Always ask: is the failure on the pod→CoreDNS hop or the CoreDNS→upstream hop?</p></div>
<h3>4. The Corefile, line by line</h3>
<p>This is the default Corefile that the "Customizing DNS Service" page prints (your kubeadm version may differ in a few details depending on the CoreDNS version — always read the real ConfigMap with <code>kubectl -n kube-system get cm coredns -o yaml</code> rather than trusting memory). Ten lines, ten jobs. One word used throughout: a <strong>zone</strong> is a name suffix that one server block is responsible for — <code>.</code> is the root zone (every name), <code>cluster.local</code> is the cluster's zone, <code>corp.labflow.example</code> is the customer's zone. The block whose zone is the longest match for the asked name receives that name.</p>
<pre><code class="language-text">.:53 {
    errors
    health {
        lameduck 5s
    }
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
        pods insecure
        fallthrough in-addr.arpa ip6.arpa
        ttl 30
    }
    prometheus :9153
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}</code></pre>
<table><thead><tr><th>Line</th><th>What it does (per the documentation)</th></tr></thead><tbody>
<tr><td><code>.:53 { … }</code></td><td>A <strong>server block</strong>: zone <code>.</code> (every name), port 53. Every plugin inside applies to the names this block receives.</td></tr>
<tr><td><code>errors</code></td><td>Logs errors to stdout — where <code>kubectl logs</code> reads them.</td></tr>
<tr><td><code>health { lameduck 5s }</code></td><td>Reports health at <code>http://localhost:8080/health</code>; on shutdown it turns "unhealthy" and waits 5 seconds before exiting.</td></tr>
<tr><td><code>ready</code></td><td>Port 8181 returns 200 when every plugin that can signal readiness is ready — typically the address the Pod's readiness probe calls.</td></tr>
<tr><td><code>kubernetes cluster.local in-addr.arpa ip6.arpa { … }</code></td><td>Answers the <strong>cluster's</strong> names from Services and Pods; adds <strong>reverse lookups</strong> (PTR: asking "what name is address <code>10.96.40.11</code>?" arrives at CoreDNS under the <code>in-addr.arpa</code> zone, where an IPv4 address is written backwards as <code>11.40.96.10.in-addr.arpa</code>; <code>ip6.arpa</code> is the IPv6 version). <code>pods insecure</code> enables the legacy Pod records; <code>ttl 30</code> sets the answer TTL to 30 seconds (the plugin default is 5); <code>fallthrough in-addr.arpa ip6.arpa</code> means a reverse lookup that finds nothing lets the next plugin try instead of returning NXDOMAIN at once.</td></tr>
<tr><td><code>prometheus :9153</code></td><td>Prometheus-format metrics on port 9153 (<code>/metrics</code>) — the source for DNS dashboards.</td></tr>
<tr><td><code>forward . /etc/resolv.conf</code></td><td>Names that do <strong>not</strong> belong to the cluster → passed to the <code>nameserver</code> lines of that file <em>inside the CoreDNS Pod</em> (the kubelet writes that file from the node's DNS — see section 8).</td></tr>
<tr><td><code>cache 30</code></td><td>Remembers answers for at most 30 seconds. That number is only a <strong>ceiling</strong>: a record with TTL 10 s is still remembered 10 s; the cache never extends it.</td></tr>
<tr><td><code>loop</code></td><td>Sends a test query to itself at startup; if it sees a forwarding loop it <strong>stops the process</strong> (section 8).</td></tr>
<tr><td><code>reload</code></td><td>Periodically re-reads the Corefile; on change it reloads without interruption. By default it checks every 30 s with up to 15 s of random offset between replicas — but the ConfigMap needs time to reach the Pod, and the Kubernetes page advises waiting up to two minutes.</td></tr>
<tr><td><code>loadbalance</code></td><td>Shuffles the order of A/AAAA/MX records in the answer (round robin).</td></tr>
</tbody></table>
<p>Three Corefile rules that newcomers often misunderstand, all from CoreDNS's "Configuration" page:</p>
<ol>
<li><strong>Line order is not execution order.</strong> Plugins run in a fixed list decided when CoreDNS is compiled, not in the order you write them. You decide <em>which</em> plugins exist, not whether one runs before another.</li>
<li><strong>The server block is chosen by the longest matching zone.</strong> With a <code>.:53</code> block and a <code>corp.labflow.example:53</code> block: the name <code>vault.corp.labflow.example</code> goes to the second, every other name to the first. Each block has its <em>own</em> plugin set — the second block does not get <code>kubernetes</code>, <code>loop</code>… unless you write them in.</li>
<li><strong>A missing brace breaks the whole file.</strong> The parser does not guess: forgetting <code>}</code> or <code>{</code> can make a plugin name be read as a zone name (the manual has an example with <code>health</code>). That is why section 5 insists on reading the log after an edit.</li>
</ol>
<p>A real run (a simulation) on the lesson's own two Corefile files — a minimal reader written for the lesson, only so you can see the "block → plugin" structure and the longest-zone rule, not CoreDNS. Note the line <code>11.40.96.10.in-addr.arpa</code>: it is the reverse question "what name is address <code>10.96.40.11</code>?" (the four numbers reversed, then <code>.in-addr.arpa</code>) and it falls in the <code>kubernetes</code> plugin's zone. The output stays in Vietnamese because it is exactly what the program printed — "khối" = block, "vùng" = zone, "tên → khối trả lời" = name → answering block, "tự trả lời từ API" = answers by itself from the API, "tra ngược" = reverse lookup, "MÔ PHỎNG" = simulation, "BỎ QUA" = skipped (what the simulation does not do):</p>
<div class="out">MÔ PHỎNG (không phải CoreDNS thật) — quy tắc theo coredns.io/manual/configuration (khối server, vùng) và trang Customizing DNS Service (kubernetes.io).
BỎ QUA: không chạy plugin nào, không có gói DNS; chỉ đọc cấu trúc tệp. Bộ đọc là bản tối giản của bài, không phải bộ đọc của CoreDNS.

## Corefile.mac-dinh  (18 dòng, 1 khối server)
  khối [.:53]: errors health ready kubernetes prometheus forward cache loop reload loadbalance
    kubernetes → vùng cluster.local in-addr.arpa ip6.arpa; khối con: pods insecure | fallthrough in-addr.arpa ip6.arpa | ttl 30
    forward → . /etc/resolv.conf
    cache → TTL tối đa 30 giây
  tên → khối trả lời:
    api.labflow.svc.cluster.local      → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    11.40.96.10.in-addr.arpa           → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    www.labflow.example                → khối [.] (forward tới . /etc/resolv.conf)
    vault.corp.labflow.example         → khối [.] (forward tới . /etc/resolv.conf)

## Corefile.sau-khi-sua  (24 dòng, 2 khối server)
  khối [.:53]: log errors health ready kubernetes prometheus forward cache loop reload loadbalance
    kubernetes → vùng cluster.local in-addr.arpa ip6.arpa; khối con: pods insecure | fallthrough in-addr.arpa ip6.arpa | ttl 30
    forward → . /etc/resolv.conf
    cache → TTL tối đa 30 giây
  khối [corp.labflow.example:53]: errors cache forward
    forward → . 192.0.2.53
    cache → TTL tối đa 30 giây
  tên → khối trả lời:
    api.labflow.svc.cluster.local      → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    11.40.96.10.in-addr.arpa           → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    www.labflow.example                → khối [.] (forward tới . /etc/resolv.conf)
    vault.corp.labflow.example         → khối [corp.labflow.example] (forward tới . 192.0.2.53)
</div>
<h3>5. Adding a stub domain and changing the upstream — safely</h3>
<p>A <strong>stub domain</strong> is the old name from the kube-dns era: "for this suffix, ask that DNS server". In CoreDNS it is just <em>one more server block</em> with <code>forward</code>. Scenario: the customer's company has an internal DNS at <code>192.0.2.53</code> (an example address from the documentation range) responsible for the domain <code>corp.labflow.example</code>, and a LabFlow pod must call <code>vault.corp.labflow.example</code>. We add one block, plus <code>log</code> so each query is visible while testing (for debugging only — the documentation says logging every query on a busy server costs performance):</p>
<pre><code class="language-text"># What is added to Corefile.mac-dinh → Corefile.sau-khi-sua
.:53 {
    log                      # NEW — only while debugging
    errors
    ...(the old lines stay unchanged)...
}
corp.labflow.example:53 {    # NEW — the stub-domain block
    errors
    cache 30
    forward . 192.0.2.53
}</code></pre>
<p>The safe change has six steps. The key point: <em>reload</em> reports an error in the log and keeps the old configuration running (per the reload plugin page), whereas <em>restarting</em> a Pod with a broken Corefile means the new Pod does not come up — so let reload try first, read the log, and only then (if you need speed) <code>rollout restart</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Edit in Git</span><span class="lz-d">The Corefile is a file in the platform's config repository, changed through review — not edited "quietly" on the cluster.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Apply to the ConfigMap</span><span class="lz-d"><code>kubectl -n kube-system edit configmap coredns</code> (the documentation) or <code>apply</code> the file from Git.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read reload's log</span><span class="lz-d">Wait for the reload line; if the Corefile is broken the log reports the error and the old version keeps running.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Test with dnsutils</span><span class="lz-d">Do old names still resolve? Does the new name reach the right upstream? (section 6)</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Only if needed</span><span class="lz-d"><code>kubectl -n kube-system rollout restart deployment coredns</code> to force an immediate load.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Remove <code>log</code></span><span class="lz-d">Clean up the debugging line, apply again, and record the change in Git/the change request.</span></div>
</div>
<pre><code class="language-bash"># Generate the ConfigMap from the Corefile in Git (the real run is shown below)
kubectl create configmap coredns -n kube-system --from-file=Corefile=Corefile.sau-khi-sua --dry-run=client -o yaml &gt; coredns-configmap.yaml
# On your cluster: apply it, then read the log to see whether reload succeeded or failed
kubectl apply -f coredns-configmap.yaml
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20 -f
# Only when you need an immediate load (kubeadm-reconfigure lists this command)
kubectl rollout restart deployment -n kube-system coredns</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> <code>kubectl apply</code> on a ConfigMap that kubeadm created may print a warning about the missing <code>last-applied-configuration</code> annotation (harmless, kubectl patches it) and then say <code>configmap/coredns configured</code>. After a while (possibly a few minutes) the CoreDNS Pods' logs show informational lines about reloading, for example <code>plugin/reload: Running configuration …</code> then <code>Reloading complete</code> (the Kubernetes debugging page shows exactly those two lines); if the Corefile is wrong you see an error line instead, and the Pods keep running the old configuration. With <code>log</code> enabled, each query adds one line with the name, query type and a return code such as <code>NOERROR</code>. <strong>Done when:</strong> you see the reload line <em>without an error</em> on both CoreDNS Pods, and <code>kubectl -n kube-system get cm coredns -o yaml</code> contains the <code>corp.labflow.example:53</code> block.</p></div>
<div class="out">$ kubectl create configmap coredns -n kube-system --from-file=Corefile=chay/cka-6-3-coredns/Corefile.sau-khi-sua --dry-run=client -o yaml
apiVersion: v1
data:
  Corefile: |
    .:53 {
        log
        errors
        health {
            lameduck 5s
        }
        ready
        kubernetes cluster.local in-addr.arpa ip6.arpa {
            pods insecure
            fallthrough in-addr.arpa ip6.arpa
            ttl 30
        }
        prometheus :9153
        forward . /etc/resolv.conf
        cache 30
        loop
        reload
        loadbalance
    }
    corp.labflow.example:53 {
        errors
        cache 30
        forward . 192.0.2.53
    }
kind: ConfigMap</div>
<p>The authoring machine has no CoreDNS, so the "where does a name go" part is tested with a <strong>mini CoreDNS</strong> written for the lesson: it reads the real <code>Corefile.sau-khi-sua</code> (which block, where <code>forward</code> goes, the <code>cache</code> ceiling) and <code>cum-dns.yaml</code> (the Service list), then listens on real UDP at <code>127.0.0.1:21000</code>; two fake "upstream DNS servers" sit at <code>21001</code> (the company DNS) and <code>21002</code> (the node's DNS). Node's resolver (<code>node:dns</code> <code>Resolver</code>) sends real queries. The UDP packets are real; everything inside the "CoreDNS" is a simulation — it has no AAAA, does not remember NXDOMAIN, has no CNAME/SRV. The first two output lines say exactly that (the output stays in Vietnamese because it is a real run: "THẬT" = real, "BỎ QUA" = skipped/not simulated, "không có cache âm" = no negative cache).</p>
<div class="out">THẬT: gói UDP thật tới 127.0.0.1:21000 (CoreDNS mini), :21001 (DNS công ty, giả), :21002 (DNS của node, giả). Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về thời gian, số gói thì giống.
BỎ QUA: không phải CoreDNS thật — chỉ có A (không AAAA), không cache âm (NXDOMAIN không được nhớ), không CNAME/SRV/PTR, không giới hạn tốc độ. Cấu hình forward/cache/khối server đọc từ Corefile.sau-khi-sua.</div>
<p>Reading the <code>vault.corp.labflow.example</code> row: the name enters the stub block so it reaches the <strong>company DNS</strong> once (last column), not the node's DNS. The cache part at the end of the table is read in section 7. Two takeaways here: (1) <code>forward</code> in the stub block does not affect other names — <code>storage.labflow.example</code> still goes to the node's DNS; (2) the company DNS returns TTL 300, but <code>cache 30</code> makes CoreDNS remember only 30 seconds — the TTL visible in the pod counts down 30 → 29.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking a ConfigMap edit is permanent.</strong> On upgrade, kubeadm does not treat your Corefile as the only source of truth: <code>kubeadm upgrade apply</code> applies the new CoreDNS manifests and runs a Corefile migration step (the <code>coredns/corefile-migration</code> library). Migration usually keeps your customisations, but <strong>kubeadm does not guarantee to keep them unchanged</strong>: the Corefile may be altered, or the upgrade may be blocked by a pre-upgrade check (<code>CoreDNSMigration</code>, <code>CoreDNSUnsupportedPlugins</code>) when it contains a plugin the migration does not support. The kubeadm-reconfigure page states plainly that edits you made by hand to the CoreDNS Deployment/Service are lost and must be reapplied after <code>upgrade apply</code>. How to avoid it: keep the Corefile in Git; after every upgrade always compare the <code>coredns</code> ConfigMap with Git, reapply if different, then test the stub domain again (add this step to the upgrade runbook).</p></div>
<h3>6. A dnsutils pod to test with — something to ask questions, not to run applications</h3>
<p>Debugging DNS by guessing from the application is slow. The fast way: a Pod that only <em>asks</em>. The Kubernetes debugging page uses the <code>agnhost</code> image (the project's own test image) with the sample file <code>dnsutils.yaml</code> — below is exactly that file (already read back by js-yaml in the demo above). It lives in the <code>default</code> namespace, so to test <code>labflow</code> names you must ask <code>api.labflow</code>, not <code>api</code> (the same namespace rule as section 2).</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: dnsutils
  namespace: default
spec:
  containers:
  - name: dnsutils
    image: registry.k8s.io/e2e-test-images/agnhost:2.39
    imagePullPolicy: IfNotPresent
  restartPolicy: Always</code></pre>
<pre><code class="language-bash">kubectl apply -f dnsutils.yaml
kubectl get pods dnsutils
# 1. Is the pod configured correctly?
kubectl exec -i -t dnsutils -- cat /etc/resolv.conf
# 2. The cluster's own name
kubectl exec -i -t dnsutils -- nslookup kubernetes.default
# 3. A Service in another namespace (remember the namespace)
kubectl exec -i -t dnsutils -- nslookup api.labflow
# 4. A name outside the cluster → the node's upstream
kubectl exec -i -t dnsutils -- nslookup storage.labflow.example
# 5. The stub domain's name (only after section 5)
kubectl exec -i -t dnsutils -- nslookup vault.corp.labflow.example</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> <code>get pods</code> shows <code>dnsutils</code> READY <code>1/1</code>, STATUS <code>Running</code>. <code>cat /etc/resolv.conf</code> prints three lines: <code>search default.svc.cluster.local svc.cluster.local cluster.local</code> (plus the node's search suffixes, if any), a <code>nameserver</code> equal to the address in <code>clusterDNS</code> (the documentation page uses <code>10.0.0.10</code> as an example), and <code>options ndots:5</code>. <code>nslookup kubernetes.default</code> prints <code>Server:</code> as that nameserver address and a <code>Name: kubernetes.default</code> with an <code>Address</code> — the ClusterIP of the <code>kubernetes</code> Service (the first address of the Service range). <code>nslookup api.labflow</code> gives the ClusterIP of the <code>api</code> Service if it exists (if you have not created that Service, "not found" is the correct result — create a test Service first). An outside name gives a real address if the node's DNS knows it. For the stub domain, if <code>log</code> is on, CoreDNS's log shows an extra query line for that name. <strong>Done when:</strong> the first two commands (resolv.conf, kubernetes.default) behave as described — that is the precondition for concluding "cluster DNS is healthy" before hunting in the application.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Testing DNS from your own machine instead of from inside a pod.</strong> Typing <code>nslookup api.labflow.svc.cluster.local</code> on your laptop fails because the laptop does not use the cluster's CoreDNS. The only meaningful test is one <em>from inside a pod</em> (<code>kubectl exec</code>), in the right namespace, with the right <code>dnsPolicy</code>. A <code>hostNetwork</code> pod or <code>dnsPolicy: Default</code> gives different results from an ordinary pod.</p></div>
<h3>7. ndots and extra queries: why an outside name is asked five times</h3>
<p>Look again at a pod's <code>/etc/resolv.conf</code>: the <code>search</code> line lists the suffixes to try, and <code>options ndots:5</code> sets a threshold. The resolver rule (man <code>resolv.conf</code>): if the name you typed has <strong>fewer than 5 dots</strong>, it tries appending each <code>search</code> suffix in turn <em>first</em> and tries the original name only <em>last</em>; with 5 dots or more it tries the original first. A name ending in a dot (<code>example.com.</code>) is absolute — tried exactly once. The number 5 was chosen so that internal names like <code>api.labflow.svc</code> can have suffixes appended; the price is that outside names such as <code>storage.labflow.example</code> (only 2 dots) go through the suffixes first.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Try 1</span><span class="lz-t"><code>storage.labflow.example.labflow.svc.cluster.local.</code></span><span class="lz-d">First suffix: CoreDNS sees it belongs to <code>cluster.local</code>, checks the Service list → NXDOMAIN.</span></div>
  <div class="lz-step"><span class="lz-k">Try 2</span><span class="lz-t"><code>storage.labflow.example.svc.cluster.local.</code></span><span class="lz-d">Second suffix: NXDOMAIN again, by CoreDNS itself.</span></div>
  <div class="lz-step"><span class="lz-k">Try 3</span><span class="lz-t"><code>storage.labflow.example.cluster.local.</code></span><span class="lz-d">Third suffix: NXDOMAIN.</span></div>
  <div class="lz-step"><span class="lz-k">Try 4</span><span class="lz-t"><code>storage.labflow.example.lab.internal.</code></span><span class="lz-d">The node's suffix (here <code>lab.internal</code>): not in the cluster so it is <code>forward</code>ed upstream → NXDOMAIN — costing the node's DNS too.</span></div>
  <div class="lz-step"><span class="lz-k">Try 5</span><span class="lz-t"><code>storage.labflow.example.</code></span><span class="lz-d">Only now the real name is tried: an address comes back.</span></div>
</div>
<p>Real numbers. <em>Note: the program output blocks below are kept in Vietnamese exactly as the programs printed them — they are real run results and are identical in both language blocks. Column glossary: "tên bạn gõ / tên gõ" = the name typed, "cấu hình" = configuration, "tên thử" = names tried, "→DNS node / →DNS công ty" = went on to the node's / company DNS, "kết quả" = result, "chấm cuối" = trailing dot, "số dấu chấm" = number of dots, "lần 1 / lần 2" = first / second ask, "trúng cache" = cache hit. Other words: "MÔ PHỎNG" = simulation, "BỎ QUA" = skipped/not covered, "tên gõ" = name typed, "CoreDNS nhận" = packets CoreDNS received, "NXDOMAIN nội bộ" = NXDOMAIN answered by CoreDNS itself, "lượt" = attempt.</em> First the "kubelet simulation": it reads <code>cum-dns.yaml</code>, <code>kubelet-config.yaml</code> and <code>pod-ndots2.yaml</code>, writes the <code>resolv.conf</code> of three kinds of pod and counts how many names are tried until the right one is found:</p>
<div class="out">MÔ PHỎNG (không phải kubelet thật) — quy tắc theo kubernetes.io "DNS for Services and Pods" (dnsPolicy, dnsConfig) và resolv.conf(5) (search, ndots).
BỎ QUA: không tạo pod, không có DNS thật; chỉ tính chuỗi tên mà libc sẽ thử. Thật ra libc thường hỏi cả A lẫn AAAA cho mỗi tên (nhân đôi số gói) — bảng dưới đếm TÊN, chưa nhân đôi.
đọc kubelet-config.yaml: clusterDNS=10.96.0.10 clusterDomain=cluster.local; đọc pod-ndots2.yaml: dnsConfig.options=[{"name":"ndots","value":"2"}]
…
## pod mặc định (dnsPolicy ClusterFirst) trong namespace labflow
nameserver 10.96.0.10
search labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal
options ndots:5

## pod api-ndots2 (dnsConfig đặt ndots=2)
nameserver 10.96.0.10
search labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal
options ndots:2

## pod dnsPolicy: Default — không có DNS của cụm, dùng resolv.conf của node
nameserver 198.51.100.2
search lab.internal
Số tên resolver thử cho tới khi gặp tên đúng (kể cả tên đúng). Tên ngoài cụm phải đi qua các đuôi cluster/node rồi mới tới tên thật:
tên bạn gõ                      số dấu chấm      ndots 5   ndots 2
api                             0                1         1
db.data                         1                2         2
db.data.svc                     2                3         4
api.labflow.svc.cluster.local   4                5         1
api.labflow.svc.cluster.local.  4 (+ chấm cuối)  1         1
storage.labflow.example         2                5         1</div>
<p>Then the real run: the same names go through real UDP packets to the mini CoreDNS. The "CoreDNS nhận" column is how many packets CoreDNS really received; "NXDOMAIN nội bộ" is how many times CoreDNS itself had to answer "does not exist" to a surplus attempt; the last two columns are how many times it had to ask on to the node's DNS / the company DNS. This is <em>one run</em> measured on the authoring machine (macOS arm64, Node 26.8.1); the packet counts follow from the rule so your machine will match, the timing will not.</p>
<div class="out">tên gõ                         cấu hình            tên thử  CoreDNS nhận  NXDOMAIN nội bộ  →DNS node  →DNS công ty  kết quả
api                            ndots 5             1        1             0                0          0             10.96.40.11 (từ api.labflow.svc.cluster.local.)
api.labflow.svc.cluster.local  ndots 5             5        5             3                1          0             10.96.40.11 (từ api.labflow.svc.cluster.local.)
api.labflow.svc.cluster.local. ndots 5, chấm cuối  1        1             0                0          0             10.96.40.11 (từ api.labflow.svc.cluster.local.)
db.data                        ndots 5             2        2             1                0          0             10.96.40.12 (từ db.data.svc.cluster.local.)
storage.labflow.example        ndots 5             5        5             3                2          0             203.0.113.20 (từ storage.labflow.example.)
storage.labflow.example.       ndots 5, chấm cuối  1        1             0                1          0             203.0.113.20 (từ storage.labflow.example.)
vault.corp.labflow.example     ndots 5             5        5             3                1          1             10.20.0.5 (từ vault.corp.labflow.example.)
storage.labflow.example        ndots 1             1        1             0                1          0             203.0.113.20 (từ storage.labflow.example.)
db.data                        ndots 1             3        3             1                1          0             10.96.40.12 (từ db.data.svc.cluster.local.)

Cache của plugin cache (trần 30 giây theo Corefile): hỏi cùng một tên hai lần, cách nhau 1,2 giây
  lần 1: 10.20.0.5 ttl=30   lần 2: 10.20.0.5 ttl=29
  CoreDNS nhận 2, trúng cache 1, gửi lên DNS công ty 1 lần (DNS công ty đặt TTL 300; cache 30 chỉ là TRẦN)</div>
<ul>
<li><strong>A short outside name is punished hardest:</strong> <code>storage.labflow.example</code> takes 5 attempts, 3 of which only hear "does not exist" from CoreDNS and 1 of which bothers the node's DNS. Add a trailing dot and it is 1 attempt.</li>
<li><strong>A full name is <em>not</em> exempt:</strong> <code>api.labflow.svc.cluster.local</code> has only 4 dots &lt; 5 so suffixes are still appended first — five attempts for a same-namespace Service where plain <code>api</code> needs one. Writing the full name in configuration does <em>not</em> make it faster unless it has a trailing dot.</li>
<li><strong>Lowering ndots is not free:</strong> with <code>ndots:1</code> the outside name takes 1 attempt, but <code>db.data</code> (1 dot, ≥ 1) is tried as an absolute name <em>first</em> — one more trip to the node's upstream before the right suffix (3 attempts instead of 2). The simulation table above shows the same effect with <code>db.data.svc</code> at ndots 2 (4 attempts instead of 3).</li>
<li><strong>The real number is larger:</strong> each name is usually asked for both A and AAAA (a calculation exercise in the Practice section). With that assumption, one resolution of <code>storage.labflow.example</code> is 5 × 2 = 10 packets instead of 2.</li>
</ul>
<table><thead><tr><th>Fix</th><th>What to do</th><th>In return</th></tr></thead><tbody>
<tr><td>A trailing dot for outside names</td><td>Configure the host as <code>storage.labflow.example.</code> where it is only used to open a TCP connection</td><td>Some clients/servers treat <code>host.</code> differently from <code>host</code> when comparing the Host header or an HTTPS certificate — test before rolling out</td></tr>
<tr><td>Lower <code>ndots</code> for pods that call many outside names</td><td>In the pod: <code>dnsConfig.options</code> <code>ndots</code> = 2 (see <code>pod-ndots2.yaml</code> below)</td><td>A name like <code>svc.namespace.svc</code> can cost one more attempt; set it only after measuring</td></tr>
<tr><td>Fewer calls</td><td>Reuse connections (keep-alive, pools) instead of opening a new one per request. For Node.js students: every <code>fetch</code>/<code>http.get</code> that opens a new connection triggers a new DNS resolution (Node's <code>dns.lookup</code> does not cache by itself), so use <code>new http.Agent({ keepAlive: true })</code> so later requests reuse an existing connection</td><td>The application must change; when a name changes IP, old connections must be closed periodically</td></tr>
<tr><td>NodeLocal DNSCache</td><td>A DaemonSet that caches DNS on each node: pods ask the same-node cache, only cache misses go up to CoreDNS; avoids DNAT and connection tracking for DNS queries</td><td>One more component to operate, upgrade, monitor (the NodeLocal DNSCache page)</td></tr>
</tbody></table>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: api-ndots2
  namespace: labflow
spec:
  dnsPolicy: ClusterFirst
  dnsConfig:
    options:
      - name: ndots
        value: "2"
  containers:
    - name: api
      image: node:22-alpine
      command: ["node", "-e", "setTimeout(()=&gt;{}, 3600000)"]</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> after creating this Pod, <code>kubectl -n labflow exec api-ndots2 -- cat /etc/resolv.conf</code> prints <code>options ndots:2</code> (per the <code>dnsConfig</code> example on the "DNS for Services and Pods" page, the <code>ndots</code> option is overridden while the <code>nameserver</code> and <code>search</code> lines stay as the ClusterFirst policy made them). <strong>Done when:</strong> pod <code>api-ndots2</code> has <code>ndots:2</code> while an ordinary pod still has <code>ndots:5</code>.</p></div>
<p>The last part of the real-run output above is the cache: the same name asked twice 1.2 seconds apart; the second hits the cache so it does not go up to the company DNS again, and the TTL drops 30 → 29. This is exactly the "TTL counting down in a cache" phenomenon from Networking for Developers 3.3 — except now <em>you</em> are the one who sets the ceiling.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Dismissing surplus queries as a small slowdown.</strong> Every surplus attempt is a UDP packet to the kube-dns Service, through kube-proxy's rules, to a CoreDNS Pod. When many pods call many outside names (third-party APIs, R2, SMTP) without keeping connections, CoreDNS and the node's connection-tracking table take the load first. A frequent symptom: DNS latency rising unevenly, a few requests becoming very slow when a packet is dropped (the NodeLocal DNSCache page mentions long timeouts when UDP packets are dropped). <em>Measure</em> the query count with CoreDNS metrics before tuning ndots; if the numbers show CoreDNS really is overloaded, the remedies in order (more replicas, requests/limits, the autoscaler, only then NodeLocal) are in section 11, and the conntrack "5 seconds" kind of incident is in section 9C.</p></div>
<h3>8. The debugging tree: from "the pod cannot find the name" to the cause</h3>
<p>The golden rule: follow the <em>path of the query</em> (section 3), check each hop, stop at the first broken one. Do not jump to the Corefile before you are sure the pod can reach CoreDNS.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read what the error says</div><div class="lz-nsub"><code>NXDOMAIN</code> = "no such name"; timed out / "no servers could be reached" = cannot reach a server; <code>SERVFAIL</code> = CoreDNS reached but cannot answer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>cat /etc/resolv.conf</code> in the pod</div><div class="lz-nsub">Is the nameserver the kube-dns address? Is the search list right for the namespace? What is ndots? Does the pod have an unusual <code>dnsPolicy</code> (Default, hostNetwork)?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>nslookup kubernetes.default</code> from dnsutils</div><div class="lz-nsub">A name that surely exists. Failing here = a problem of cluster DNS, not of your Service.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Are the CoreDNS pods running</div><div class="lz-nsub"><code>get pods -l k8s-app=kube-dns</code>, then <code>logs</code>: CrashLoopBackOff, Corefile errors, permission errors.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Does the kube-dns Service have endpoints</div><div class="lz-nsub"><code>get endpointslice -l kubernetes.io/service-name=kube-dns</code>. Empty = the Service selects no Pod (see lesson 6.4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Do UDP/TCP 53 packets arrive</div><div class="lz-nsub">A NetworkPolicy blocking egress? CNI/kube-proxy broken on that node? Try from a pod on another node.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Name inside the cluster: right Service/namespace</div><div class="lz-nsub">Does the Service exist, in the right namespace, with the right name; does ClusterRole <code>system:coredns</code> still have its permissions (missing ⇒ SERVFAIL).</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Name outside the cluster: the upstream</div><div class="lz-nsub">Does CoreDNS's upstream (per <code>forward</code>) answer; is there a loop; can the stub domain reach its target server.</div></div></div>
</div>
<table><thead><tr><th>Symptom</th><th>Think of first</th><th>Check with</th></tr></thead><tbody>
<tr><td>EVERY name times out</td><td>The pod cannot reach kube-dns: a NetworkPolicy blocking egress, CNI, an empty EndpointSlice, dead CoreDNS Pods</td><td><code>get endpointslice</code>, <code>get pods -n kube-system</code>, test from a pod on another node</td></tr>
<tr><td><code>api</code> NXDOMAIN but <code>api.labflow</code> works</td><td>Different namespace — a bare name is understood only in the pod's namespace</td><td><code>cat /etc/resolv.conf</code>, <code>get svc -A</code></td></tr>
<tr><td>Cluster names work, outside names fail</td><td>The <code>forward</code> hop: the node's DNS, a loop, a firewall to the upstream</td><td>CoreDNS log, <code>/etc/resolv.conf</code> inside the CoreDNS Pod</td></tr>
<tr><td>SERVFAIL for a cluster name</td><td>CoreDNS lacks list/watch permissions (ClusterRole), or cannot talk to the API</td><td><code>describe clusterrole system:coredns</code>, CoreDNS log</td></tr>
<tr><td>CoreDNS CrashLoopBackOff, log has <code>Loop … detected</code></td><td>A forwarding loop: the upstream is loopback (<code>127.0.0.53</code> of systemd-resolved)</td><td>Section 9A</td></tr>
<tr><td>Just added default-deny egress, every pod lost DNS</td><td>The policy also blocks UDP/TCP 53 to kube-dns</td><td>Section 9B</td></tr>
<tr><td>Edited the ConfigMap, nothing changed</td><td>Reload interval not reached, Corefile broken (the log says so, old version still runs), or changed by <code>kubeadm upgrade</code> (kubeadm does not guarantee to keep your Corefile as it is)</td><td>CoreDNS <code>logs</code>, compare the ConfigMap with Git</td></tr>
<tr><td>DNS slow and erratic</td><td>Surplus queries from ndots, A+AAAA, dropped UDP packets; CoreDNS overloaded</td><td>Sections 7 and 9C, CoreDNS metrics (port 9153); fixing overload: section 11</td></tr>
</tbody></table>
<h3>9. Three classic cases — two rebuilt with simulations, one a publicly documented incident</h3>
<p>All three cases below are publicly documented: 9A and 9B in the official documentation (the loop plugin page, the "Debugging DNS Resolution" page, the Network Policies page); 9C is an incident with a public Kubernetes project issue that the NodeLocal DNSCache page mentions. This lesson deliberately names <strong>no</strong> company that had a DNS incident and gives no damage figures, because no first-party source was checked — it states only what those pages say.</p>
<p><strong>9A. CoreDNS forwards to itself.</strong> On many Linux distributions (Ubuntu is the example in the documentation), <code>systemd-resolved</code> puts <code>nameserver 127.0.0.53</code> into the node's <code>/etc/resolv.conf</code>. The kubelet hands that file to Pods with <code>dnsPolicy: Default</code> — <em>including the CoreDNS Pods</em>. CoreDNS reads it as the upstream list for <code>forward . /etc/resolv.conf</code>, but <code>127.0.0.53</code> inside the Pod's network is... itself. The <code>loop</code> plugin detects it (it sends a test query to itself and sees it come back) and <strong>stops the process</strong>; Kubernetes restarts it; repeat — the Pod sits in CrashLoopBackOff. Note: kubeadm detects <code>systemd-resolved</code> and adjusts the kubelet accordingly (the documentation page says so), so this case is common on hand-built clusters or after someone changed a node's configuration. You can revisit the stub-resolver idea in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-1-giao-dien-cong-dns">Linux 9.1 — Networking from the shell: interfaces, ports and DNS</a> and systemd services in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1 — systemd</a>.</p>
<p>The simulation below reads <code>Corefile.mac-dinh</code>, two sample node <code>resolv.conf</code> files and <code>kubelet-config.yaml</code>, then applies the rule of the loop plugin page. It does <strong>not</strong> run CoreDNS and does not send a test query — it only checks whether the upstream contains a loopback address (the output stays in Vietnamese because it is exactly what the program printed — "tệp" = file, "KẾT QUẢ" = result, "vòng lặp" = loop, "phát hiện" = detects, "thoát" = exits, "không có loopback" = no loopback, "chạy bình thường" = runs normally, "sửa gốc" = root fix):</p>
<div class="out">MÔ PHỎNG (không phải CoreDNS/kubelet thật) — quy tắc theo trang plugin loop (coredns.io) và "Debugging DNS Resolution → Known issues" (kubernetes.io): địa chỉ loopback (127.0.0.1, ::1, 127.0.0.53) trong danh sách thượng nguồn ⇒ vòng lặp ⇒ CoreDNS thoát ⇒ CrashLoopBackOff.
BỎ QUA: không gửi truy vấn thử HINFO như plugin thật; chỉ kiểm địa chỉ trong tệp. Giả định kubelet cho pod (dnsPolicy Default, kể cả CoreDNS) đúng tệp resolv.conf mà cấu hình chỉ tới.

Corefile: forward . /etc/resolv.conf  ⇒ thượng nguồn = các dòng nameserver trong /etc/resolv.conf BÊN TRONG pod CoreDNS

A. kubelet đưa thẳng /etc/resolv.conf của node (Ubuntu + systemd-resolved)
  tệp node-resolv-systemd.conf: nameserver 127.0.0.53
  KẾT QUẢ: 127.0.0.53 là địa chỉ loopback ⇒ CoreDNS forward về chính nó ⇒ plugin loop phát hiện, CoreDNS thoát ⇒ pod CrashLoopBackOff

B. kubelet trỏ resolvConf tới tệp "thật" (/run/systemd/resolve/resolv.conf)
  tệp node-resolv-that.conf: nameserver 198.51.100.2
  KẾT QUẢ: không có loopback ⇒ không vòng lặp, CoreDNS chạy bình thường

đọc kubelet-config.yaml: resolvConf=/run/systemd/resolve/resolv.conf  (đây là trường để sửa gốc; sửa Corefile thành "forward . 8.8.8.8" chỉ cứu CoreDNS, các pod dnsPolicy Default khác vẫn hỏng — theo trang loop)</div>
<pre><code class="language-bash"># Symptom: the CoreDNS Pods restart over and over
kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system logs &lt;coredns-pod-name&gt; --previous
# On the node: which file is being handed to pods?
ls -l /etc/resolv.conf
cat /etc/resolv.conf
cat /run/systemd/resolve/resolv.conf
grep resolvConf /var/lib/kubelet/config.yaml
# Root fix: point the kubelet at the "real" file, restart the kubelet, recreate the CoreDNS Pods
sudo systemctl restart kubelet
kubectl -n kube-system delete pod -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> <code>logs --previous</code> of the Pod that just died has a line containing <code>plugin/loop</code> and <code>Loop (...) detected for zone "."</code> with a pointer to the plugin's troubleshooting page (the loop plugin page prints this kind of line). <code>ls -l /etc/resolv.conf</code> is usually a link to <code>../run/systemd/resolve/stub-resolv.conf</code> on Ubuntu with <code>systemd-resolved</code>, with content including <code>nameserver 127.0.0.53</code>; the file <code>/run/systemd/resolve/resolv.conf</code> lists the real DNS server addresses. After setting <code>resolvConf</code> in <code>/var/lib/kubelet/config.yaml</code> (kubeadm's path) and restarting the kubelet, the new CoreDNS Pods (recreated by the Deployment) must be <code>Running</code>, <code>1/1</code>, and <code>RESTARTS</code> stops rising. Note: a Pod's resolv.conf is written when the Pod is created, so you must <em>recreate</em> the CoreDNS Pods for it to take effect. <strong>Done when:</strong> both CoreDNS Pods stay <code>Running</code> for more than a few minutes and <code>nslookup storage.labflow.example</code> from dnsutils returns an address (or a genuine NXDOMAIN from the upstream, not a timeout).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Fixing" it by changing the Corefile to <code>forward . 8.8.8.8</code> or removing the <code>loop</code> plugin.</strong> The loop plugin page is explicit: editing the Corefile only rescues CoreDNS while the kubelet keeps handing the broken resolv.conf to every other <code>dnsPolicy: Default</code> Pod. Removing <code>loop</code> is worse: a real loop will eat the node's CPU/memory until it dies. The root fix is the kubelet's <code>resolvConf</code>.</p></div>
<p><strong>9B. A policy that blocks egress swallows DNS too.</strong> Lesson 6.2 said: a NetworkPolicy only has an effect when the CNI enforces it. Suppose your CNI does, and you set <code>default-deny-egress</code> for the <code>labflow</code> namespace to "lock the exit door". From now on pods cannot even call kube-dns: Service names, outside names, all time out — yet if another policy allows calling a specific pod, <em>calling that pod's IP directly</em> still works, which makes the fault look like a DNS fault. The way out is a separate policy allowing UDP and TCP port 53 to the kube-dns Pods. Two labels are easy to get wrong: the CoreDNS Pod label is <code>k8s-app: kube-dns</code> (not <code>app: coredns</code>), and the Namespace label <code>kubernetes.io/metadata.name</code> is set automatically by the API server.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-egress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes:
    - Egress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: labflow
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53</code></pre>
<div class="callout warn"><p><strong>Two things to remember about <code>allow-dns</code>.</strong> (1) <strong>It opens DNS only.</strong> <code>default-deny-egress</code> blocks <em>every</em> outgoing flow of the pods in the namespace — including to the kube-apiserver (for any pod that calls the cluster's API) and to other pods/Services. After adding <code>allow-dns</code> names resolve, but the real connections are still blocked; every remaining flow (to the API server, to <code>db</code>, to the Internet) needs its own policy. A confusing symptom: <code>nslookup</code> works but <code>curl</code> still hangs — the fault has moved from DNS to network policy. (2) <strong>Why TCP 53 and not only UDP.</strong> DNS uses UDP for most queries, but when an answer is larger than the UDP limit (traditionally 512 bytes; the debugging page mentions 512 bytes when discussing Alpine) the server marks it "truncated" and the client asks again over TCP. If only UDP 53 is open, large answers (many records, the SRV records of a headless Service with many pods…) fail at random — exactly the kind of failure that is hard to see. That is why the manifest has both ports.</p></div>
<p>The simulation reads <code>netpol-dns.yaml</code> and <code>netpol-sai.yaml</code> (the wrong-label version) and judges "can a pod <code>app=api</code> call UDP 53 to the kube-dns Pods" by the rules of the Network Policies page. It has no real CNI, so it only answers "right or wrong about labels and ports" (the output stays in Vietnamese because it is exactly what the program printed — "cho phép" = allowed, "CHẶN" = blocked, "không policy nào chọn pod này ⇒ mọi luồng ra được phép" = no policy selects this pod ⇒ all egress is allowed, "chỉ default-deny-egress" = only default-deny-egress, "sai nhãn" = wrong label, "ghi chú" = note):</p>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy tắc theo kubernetes.io "Network Policies": pod được chọn bởi policy có Egress thì mọi luồng ra bị chặn trừ khi một rule cho phép; trong một phần tử "to", namespaceSelector và podSelector là AND; các policy cộng dồn (union).
BỎ QUA: không có CNI thực thi (xem bài 6.2), không có ipBlock, không có kết nối thật; chỉ đánh giá nhãn + cổng.

đọc: NetworkPolicy/default-deny-egress ns=labflow
đọc: NetworkPolicy/allow-dns ns=labflow
đọc: NetworkPolicy/allow-dns-sai-nhan ns=labflow

pod app=api (labflow) → kube-dns UDP 53:
  0. không có policy nào                                          cho phép (không policy nào chọn pod này ⇒ mọi luồng ra được phép)
  1. chỉ default-deny-egress                                      CHẶN (có policy chọn pod, không rule nào khớp UDP 53 tới pod kube-dns)
  2. default-deny-egress + allow-dns                              cho phép (rule của allow-dns)
  3. default-deny-egress + allow-dns-sai-nhan (nhãn app=coredns)  CHẶN (có policy chọn pod, không rule nào khớp UDP 53 tới pod kube-dns)

ghi chú: nhãn pod CoreDNS là k8s-app=kube-dns (kubernetes.io, trang Debugging DNS Resolution); nhãn namespace kubernetes.io/metadata.name do kube-apiserver tự gắn.</div>
<pre><code class="language-bash">kubectl apply -f netpol-dns.yaml
# Before/after test: ask from a pod in the labflow namespace
kubectl -n labflow run dns-test --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --restart=Never --command -- sleep 3600
kubectl -n labflow exec dns-test -- nslookup kubernetes.default
kubectl -n labflow delete pod dns-test</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> with only <code>default-deny-egress</code> (and a policy-enforcing CNI), the <code>nslookup</code> command does not return the name but reports a timeout / no reachable server. After <code>allow-dns</code> is applied it returns <code>kubernetes.default</code> with the <code>kubernetes</code> Service's address. If you use a CNI that does not enforce NetworkPolicy (plain Flannel, see lesson 6.2), <em>both</em> cases work — that does not mean the policy is correct. The <code>dns-test</code> pod runs <code>sleep</code> so it stays <code>Running</code> long enough for you to <code>exec</code>. <strong>Done when:</strong> you see "no DNS" without <code>allow-dns</code> and "DNS works" with it, on a CNI that enforces policy.</p></div>
<p>Three more "known issues" from the debugging page (read its Known issues part) are worth remembering because they break DNS while the Corefile is perfectly right: (1) glibc uses at most 3 <code>nameserver</code> lines and Kubernetes needs one, so a node that already has 3 DNS servers loses some; (2) Alpine base images of version 3.17 and earlier may resolve wrongly because they lack falling back to TCP for answers larger than 512 bytes — move to Alpine 3.18 or later; (3) the <code>search</code> list is limited to 32 suffixes and 2048 characters in total, beyond which a Pod may get stuck. For you as a Node developer: if the backend's Docker image is based on <code>node:22-alpine</code>, make sure the Alpine version underneath is recent enough.</p>
<p><strong>9C. DNS that is occasionally slow by almost exactly 5 seconds (DNAT and conntrack).</strong> Unlike 9A and 9B, nobody misconfigured anything here: it comes from how UDP packets reach the kube-dns Service. kube-dns's ClusterIP is a virtual address — kube-proxy's rules (lesson 6.1) rewrite the destination to the IP of one CoreDNS Pod with DNAT, and the Linux kernel records every flow in the connection-tracking table (conntrack). The "Using NodeLocal DNSCache" page says that skipping DNAT and conntrack "helps reduce <em>conntrack races</em>" and avoids UDP DNS entries filling the conntrack table, and it links to a public Kubernetes project issue: <code>kubernetes/kubernetes#56903</code>, titled "DNS intermittent delays of 5s". The 5 seconds matches the resolver default (man <code>resolv.conf</code>: <code>timeout</code> defaults to 5 seconds): when a query packet is dropped, the client waits out the timeout before asking again. Also per the NodeLocal page, when UDP packets are dropped DNS timeouts usually stretch up to 30 seconds (3 retries + 10 s timeout). The typical symptom: most queries are fast, a few requests are slow by almost exactly 5 seconds, and the CoreDNS log shows no error (the packet is dropped on the node, before reaching CoreDNS). This lesson names no company that hit it and gives no damage figures — it states only what the issue and the NodeLocal page say.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The pod sends UDP to the ClusterIP</span><span class="lz-d">The resolver sends the query to kube-dns's virtual address (port 53/UDP).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">DNAT + conntrack</span><span class="lz-d">kube-proxy rewrites the destination to one CoreDNS Pod's IP; the kernel records the flow in the conntrack table.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">A packet is dropped (a race)</span><span class="lz-d">Under some race conditions a packet is not recorded/forwarded correctly — the detailed mechanism is in issue #56903.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The client waits out the timeout</span><span class="lz-d">The resolver waits for the full <code>timeout</code> (default 5 seconds) before asking again: users see a request that is slow by exactly one step.</span></div>
</div>
<p>Prevention, per the NodeLocal DNSCache page and section 7 — do the cheap steps first, the expensive ones last:</p>
<ol>
<li><strong>Cut the surplus queries</strong> (section 7): a trailing dot for outside names, a measured lower <code>ndots</code>, kept connections. Fewer packets through DNAT means fewer chances to hit the race — and no new component.</li>
<li><strong>Upgrade UDP to TCP.</strong> The NodeLocal page says: connections from the local caching agent to CoreDNS can be upgraded to TCP; TCP conntrack entries are removed when the connection closes whereas UDP entries must time out (the <code>nf_conntrack_udp_timeout</code> default is 30 seconds), and upgrading to TCP reduces tail latency caused by dropped UDP packets. The trade-off: extra connection-setup cost.</li>
<li><strong>NodeLocal DNSCache</strong>: a DaemonSet caching on each node; pods ask the same-node cache so queries do <em>not</em> go through DNAT/conntrack to CoreDNS. The trade-off: one more component to operate, upgrade and monitor (section 11).</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> you cannot reproduce this case with one command — it depends on load and the node's kernel. How to recognise it: from the dnsutils pod loop <code>time nslookup kubernetes.default</code> a few hundred times (a <code>for</code> loop) and count the runs that are slow by almost exactly 5 seconds; the same test after cutting surplus queries or enabling NodeLocal DNSCache should show fewer slow runs. <strong>Done when:</strong> you can explain why the 5-second figure appears (the resolver timeout), why the CoreDNS log is empty (the packet never arrived), and name the three preventions in cheap → expensive order.</p></div>
<h3>10. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com runs Docker Compose on <em>one</em> VPS. There, "finding each other by name" already exists in its simplest form: the backend calls PostgreSQL and Redis by their service names on the Compose network; there are no namespaces, no <code>svc.cluster.local</code> suffix, no <code>ndots</code> to tune, no Corefile to edit. The public name <code>cuongthai.com</code> lives in Cloudflare's DNS — the subject of <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking for Developers 3.3</a>. A Kubernetes cluster adds a layer between the two: an <em>internal phone book</em> that you operate yourself, and that can break in its own ways.</p>
<p>When is it worth it? When <strong>many namespaces and many teams share a cluster</strong>, or when pods must call names of a customer's own DNS system (a stub domain). With one VPS and a few containers, Compose service names are enough — do not stand up a cluster just to have CoreDNS. One parallel with cuongthai.com's real incident of 18/08/2026 (the backend image built with the wrong Dockerfile: build green, push green, swap green, then the API died with 502 for about seven minutes — the lesson "a green build does not mean the image runs"): <em>"an applied ConfigMap does not mean DNS works correctly"</em>. Both are only reassured by a real test straight after the change — here <code>nslookup</code> from dnsutils, there the post-deploy smoke test.</p>
<h3>11. How companies do it</h3>
<ul>
<li><strong>The Corefile lives in Git and nobody edits it by hand on the cluster.</strong> Changes go through review and a change request, along with a "DNS check" (a name inside the cluster, an outside name, each stub domain) run after every apply.</li>
<li><strong>Cluster upgrades include a "compare with Git, then test DNS" step.</strong> During <code>kubeadm upgrade apply</code>, kubeadm runs a Corefile migration (the <code>coredns/corefile-migration</code> library): it usually keeps customisations but <em>does not guarantee</em> to — the Corefile may be altered, or the upgrade may be blocked by a pre-upgrade check (<code>CoreDNSMigration</code>, <code>CoreDNSUnsupportedPlugins</code>) if it uses an unsupported plugin; and hand edits to the CoreDNS Deployment/Service are, per the kubeadm-reconfigure page, lost. So the upgrade runbook (lesson 3.2) says: before upgrading, check that your Corefile uses only common plugins; after upgrading always compare the <code>coredns</code> ConfigMap (and the Deployment's replicas/resources) with Git, reapply if different, then run the DNS check.</li>
<li><strong>Alerts on CoreDNS's own metrics.</strong> CoreDNS exposes metrics on port 9153; operators collect them with Prometheus (the observability-monitoring course) and alert when the number of ready Pods drops, when the SERVFAIL rate rises, when query latency rises.</li>
<li><strong>Running CoreDNS at scale: measure first, replicate first, NodeLocal last.</strong> (1) <em>Measure</em>: metrics on port 9153 (query count, latency, SERVFAIL) plus the CoreDNS Pods' CPU/memory. (2) <em>Add replicas</em>: the <code>coredns</code> Deployment (kubeadm usually sets 2) — or use <code>dns-autoscaler</code> (cluster-proportional-autoscaler, the "Autoscale the DNS Service in a Cluster" page), which computes <code>replicas = max(ceil(cores ÷ coresPerReplica), ceil(nodes ÷ nodesPerReplica))</code> with the sample <code>coresPerReplica 256</code>, <code>nodesPerReplica 16</code>, <code>min 1</code>; this autoscaler is usually not there by default — check with <code>kubectl -n kube-system get deploy</code>. (3) <em>Set <code>resources.requests</code> and <code>limits</code></em> on the CoreDNS container so the scheduler reserves room and the Pod is not squeezed by the node (take values from measurements, there is no standard number; too tight a memory limit can cause OOMKill when the cache fills). (4) <em>Only after</em> those three steps, if surplus queries or dropped UDP packets (section 9C) remain, consider NodeLocal DNSCache — because it is one more component to operate. As with any hand edit to a Deployment: keep it in Git, since kubeadm may not keep it unchanged across an upgrade.</li>
<li><strong>A stub domain is a network requirement, not just configuration.</strong> For pods to ask the customer's DNS, the network team must open UDP/TCP 53 from the nodes to that server and agree on an IP address (use an IP for simplicity and predictability: the Kubernetes page says fully qualified names are not supported for stub domains when translating a kube-dns configuration, while the newer forward plugin README allows hostnames but resolves them only at startup). Self-hosted clusters for banks or telcos often have this requirement.</li>
<li><strong>Write access to <code>kube-system</code> is very limited.</strong> One wrong line in the <code>coredns</code> ConfigMap can leave the whole cluster without names; only a few people have the permission, and emergency changes have their own recorded entrance.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and usually installs CoreDNS as an add-on; how you customise the Corefile depends on the provider (read their documentation — this lesson does not claim any way). What stays with your team: the DNS check, a NetworkPolicy allowing port 53, the applications' ndots, a stub domain if needed.</li>
<li><strong>Intern DevOps, first week:</strong> you will almost surely meet "a pod cannot call a service". The right move is to <em>read and ask</em>: <code>kubectl exec</code> into a test pod, read <code>/etc/resolv.conf</code>, <code>nslookup</code> the full name, check the namespace — then report back. Nobody gives an intern the right to edit the <code>coredns</code> ConfigMap of a customer's cluster.</li>
</ul>
<h3>12. Exam-style tasks (practice drills — not real exam questions)</h3>
<p>The current CKA curriculum (v1.37) lists CoreDNS under Services &amp; Networking, 20% together with the other networking topics; the three tasks below are self-written practice drills in the exam's short style, with a suggested time and a command-based solution. They are not leaked exam questions and make no claim that they will "surely be on the exam".</p>
<p><strong>Task A — suggested 7 minutes.</strong> A teammate drafted <code>Corefile.hong</code> to add the stub domain <code>corp.labflow.example</code> → <code>192.0.2.53</code> but it has errors. Find and fix them all, then (on a cluster) apply it to CoreDNS and verify.</p>
<pre><code class="language-bash">cd chay/cka-6-3-coredns
# 1. The lesson's checker (a simulation) lists the errors
node 06-de-thi.mjs Corefile.hong
# 2. Fix on a copy and recheck, repeat until clean
cp Corefile.hong Corefile.cua-toi
node 06-de-thi.mjs Corefile.cua-toi
# 3. On the cluster: apply, wait for reload, test
kubectl create configmap coredns -n kube-system --from-file=Corefile=Corefile.cua-toi --dry-run=client -o yaml | kubectl apply -f -
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=5
kubectl exec -i -t dnsutils -- nslookup vault.corp.labflow.example</code></pre>
<p>What the checker finds in <code>Corefile.hong</code> (a real run, three errors and one recommendation — remember this is <em>the lesson's toy</em>, not a tool you will have in the exam). The output stays in Vietnamese because it is what the program printed: "LỖI" = error, "khuyến nghị" = recommendation, "KHÔNG có dấu } đóng" = has NO closing }, "thiếu cluster.local" = missing cluster.local, "gõ nhầm" = typo, "khác địa chỉ … mà bạn truyền cho bộ kiểm" = differs from the address you passed to the checker, "không có plugin loop" = has no loop plugin:</p>
<div class="out">  1. LỖI: khối server bắt đầu ở dòng 14 (corp.labflow.example:53) KHÔNG có dấu } đóng
  2. LỖI: plugin kubernetes ghi vùng "cluster.locl in-addr.arpa ip6.arpa" — thiếu cluster.local (gõ nhầm? clusterDomain của kubelet là cluster.local)
  3. LỖI: khối corp.labflow.example forward tới 192.0.2.35, khác địa chỉ 192.0.2.53 mà bạn truyền cho bộ kiểm (trên đề thật, địa chỉ này nằm trong đề bài — đọc kỹ từng chữ số)
  khuyến nghị 1: khối "." không có plugin loop — Corefile vẫn hợp lệ, chỉ mất lưới an toàn phát hiện vòng lặp chuyển tiếp (bản mặc định có loop)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> the first check prints three errors and one recommendation as above; after fixing the three errors (add <code>}</code> to the stub-domain block, change <code>cluster.locl</code> to <code>cluster.local</code>, change <code>192.0.2.35</code> to <code>192.0.2.53</code>) the checker has only the <code>loop</code> recommendation left — add <code>loop</code> to the <code>.</code> block to return to the default file, and it then prints "không phát hiện lỗi nào theo các quy tắc trên" (no errors found by the rules above). On the cluster: <code>apply</code> says <code>configured</code> (possibly with an annotation warning), the CoreDNS log has a reload line without error, and <code>nslookup vault.corp.labflow.example</code> returns an address only if a server at <code>192.0.2.53</code> really exists and is reachable (it is an example address from the documentation range — on a lab cluster, replace it with a real DNS server of your own, or accept "cannot reach the server" as evidence that the stub block received the name). <strong>Done when:</strong> the checker is clean and the reload log has no error.</p></div>
<div class="callout warn"><p><strong>The checker is only a toy of this lesson.</strong> A missing <code>loop</code> does not make the Corefile wrong — CoreDNS still runs, it only loses the safety net that detects forwarding loops, which is why the lesson calls it a <em>recommendation</em>. The address <code>192.0.2.53</code> that the checker "requires" is just a parameter you pass in; in a real exam the address and domain are in the task text and you must compare them yourself. And in a real exam no checker will tell you "missing loop" or "missing }": the only way to know the Corefile is wrong is to <strong>read the log yourself</strong> — <code>kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20</code> after applying, looking for a successful reload line or an error line (on an error the old version keeps running), then <code>nslookup</code> from dnsutils to prove it. Reading the ConfigMap by eye (<code>get cm coredns -o yaml</code>) is part of that too.</p></div>
<p><strong>Task B — suggested 8 minutes.</strong> The <code>labflow</code> namespace just got <code>default-deny-egress</code>; every pod there reports it cannot resolve names. Allow DNS without opening anything else, then prove it.</p>
<pre><code class="language-bash"># 1. Confirm the real labels of the kube-dns Pods and the kube-system Namespace
kubectl -n kube-system get pods -l k8s-app=kube-dns --show-labels
kubectl get ns kube-system --show-labels
# 2. Apply the policy allowing UDP/TCP 53 to the kube-dns Pods
kubectl apply -f netpol-dns.yaml
# 3. Prove it from a pod in labflow (recreate the test pod as in section 9B)
kubectl -n labflow run dns-test --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --restart=Never --command -- sleep 3600
kubectl -n labflow exec dns-test -- nslookup kubernetes.default</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> step 1 shows the CoreDNS Pods labelled <code>k8s-app=kube-dns</code> and the <code>kube-system</code> Namespace labelled <code>kubernetes.io/metadata.name=kube-system</code> — exactly the two labels <code>allow-dns</code> selects. Step 3 (with the <code>dns-test</code> pod created as in section 9B) changes from "timed out" to returning an address. <strong>Done when:</strong> one change (the <code>allow-dns</code> policy) flips the result, and you can say why the Corefile needed no edit.</p></div>
<p><strong>Task C — suggested 6 minutes.</strong> Both CoreDNS Pods are in <code>CrashLoopBackOff</code> after a node's operating system was reinstalled. Find the root cause and fix it without touching the Corefile.</p>
<pre><code class="language-bash">kubectl -n kube-system logs &lt;coredns-pod-name&gt; --previous | grep -i loop
cat /etc/resolv.conf
grep resolvConf /var/lib/kubelet/config.yaml
# fix: set resolvConf: /run/systemd/resolve/resolv.conf in /var/lib/kubelet/config.yaml
sudo systemctl restart kubelet
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system get pods -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster/VMs you should see:</strong> the first line prints a <code>plugin/loop … Loop … detected</code> line; <code>/etc/resolv.conf</code> has <code>nameserver 127.0.0.53</code>; after the fix and recreating the Pods, both new Pods reach <code>Running</code> <code>1/1</code>. The simulation in section 9A reached the same conclusion from sample files. <strong>Done when:</strong> the <code>RESTARTS</code> of both new Pods stays constant after a few minutes.</p></div>
<h3>13. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "My pod cannot call <code>db</code> but <code>db.data</code> works. Why?"</strong><br>
<em>Sample answer:</em> A name without a namespace is understood only in the pod's own namespace, thanks to the <code>search</code> line in <code>/etc/resolv.conf</code> that the kubelet writes (<code>&lt;namespace&gt;.svc.cluster.local</code> comes first). The Service <code>db</code> lives in the <code>data</code> namespace so you must ask <code>db.data</code>. To check: <code>kubectl exec</code> into the pod, <code>cat /etc/resolv.conf</code>, then <code>nslookup</code> both names.<br>
<em>Dig deeper:</em> "Who writes resolv.conf, and what is the nameserver address in it?" (the kubelet writes it at pod creation; the nameserver is the ClusterIP of the <code>kube-dns</code> Service, taken from <code>clusterDNS</code>).<br>
<em>Common mistake:</em> saying "Kubernetes DNS is global so short names work in every namespace".</li>
<li><strong>(1–2 years) "What does <code>ndots:5</code> mean and what does it cause?"</strong><br>
<em>Sample answer:</em> A name with fewer than 5 dots is tried with each <code>search</code> suffix appended first, the original name last. Internal names like <code>api.labflow.svc</code> become callable thanks to this, but an outside name like <code>api.example.com</code> (2 dots) goes through several suffixes before the real name — many surplus NXDOMAIN queries hitting CoreDNS, often doubled because both A and AAAA are asked. Ways to reduce: a trailing dot, lowering <code>ndots</code> in the pod's <code>dnsConfig</code> (with a trade-off), keeping connections open, or NodeLocal DNSCache.<br>
<em>Dig deeper:</em> "Why is writing <code>api.labflow.svc.cluster.local</code> in full still tried with suffixes?" (only 4 dots &lt; 5).<br>
<em>Common mistake:</em> saying "just set ndots to 0" — ignoring that internal <code>svc.namespace</code> names then no longer get suffixes.</li>
<li><strong>(2–3 years) "The CoreDNS Pods are in CrashLoopBackOff and the log says <code>Loop detected</code>. What do you do?"</strong><br>
<em>Sample answer:</em> <code>forward . /etc/resolv.conf</code> is reading a file with a loopback address (usually systemd-resolved's <code>127.0.0.53</code>), so CoreDNS forwards to itself; the <code>loop</code> plugin stops the process. Root fix: set the kubelet's <code>resolvConf</code> to the "real" file (<code>/run/systemd/resolve/resolv.conf</code> with systemd-resolved), restart the kubelet, then recreate the CoreDNS Pods.<br>
<em>Dig deeper:</em> "Why is just changing the Corefile to <code>forward . 8.8.8.8</code> not enough?" (other <code>dnsPolicy: Default</code> pods still receive the broken resolv.conf).<br>
<em>Common mistake:</em> removing the <code>loop</code> plugin to "stop the crash" — it hides the error and a real loop would eat node resources.</li>
<li><strong>(3+ years) "A customer has their own internal DNS for <code>corp.example</code> and pods must call those names. How do you design it?"</strong><br>
<em>Sample answer:</em> Add a server block for that zone in the Corefile with <code>forward</code> to (at least two) IP addresses of the customer's DNS, plus <code>cache</code> and <code>errors</code>; the Corefile lives in Git and is applied through a change request; agree with the network team on the UDP/TCP 53 path from the nodes; test with a dnsutils pod and set alerts on CoreDNS metrics; put "compare the ConfigMap with Git and reapply if different" in the upgrade runbook because kubeadm does not guarantee to keep the Corefile unchanged. The zone affects only names under that suffix and does not touch <code>cluster.local</code>.<br>
<em>Dig deeper:</em> "What if the customer's DNS is slow or down?" (only names under that suffix suffer; the cache reduces load; monitor latency and errors; consider NodeLocal DNSCache).<br>
<em>Common mistake:</em> editing the ConfigMap by hand on production without Git, and not comparing with Git and retesting after a cluster upgrade.</li>
</ol>
<h3>14. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">Lesson 6.4</a> — Services from the admin side: when the <code>kube-dns</code> EndpointSlice is empty, cluster DNS is dead, and that is the next lesson; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">lesson 6.2</a> — CNI and NetworkPolicy (section 9B); <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a> — kube-proxy delivering packets to the CoreDNS Pods.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">Lesson 3.2</a> — kubeadm upgrade, and how a customised Corefile can be altered or the upgrade blocked by the migration (always compare with Git after an upgrade); <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">lesson 1.5</a> — the kubelet writing a pod's resolv.conf; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">Chapter 6 lab</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">chapter 6 quiz</a>.</li>
<li>Underlying networking: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-1-phan-giai">Networking for Developers 3.1 — stub, recursive resolver, authoritative</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">lesson 3.3 — TTL and caching</a>; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging Methodically 6.1 — which layer is wrong: DNS, TLS, proxy, application</a>; <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs A–Z 13.2 — reading Kubernetes logs</a>.</li>
<li>To be learned in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">kubernetes 3.2 — DNS in the cluster</a> (lesson in progress) on the application side, and in the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course (collecting CoreDNS metrics with Prometheus).</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your cluster, create the <code>dnsutils</code> pod (section 6) and run the five tests. Write down: does the <code>nameserver</code> in the pod's resolv.conf equal the CLUSTER-IP of the <code>kube-dns</code> Service?</li>
<li>Run <code>node chay/cka-6-3-coredns/03-resolv-conf.mjs</code>. Open <code>cum-dns.yaml</code>, add two more suffixes to <code>nodeSearch</code> (for example <code>corp.example</code> and <code>dc1.corp.example</code>) and run again: how many attempts does an outside name take with <code>ndots</code> 5? Restore the file afterwards.</li>
<li>Calculate yourself (state your assumptions): if the backend opens 100 <em>new</em> connections per second to <code>storage.labflow.example</code> and each name is asked for both A and AAAA, how many packets per second does CoreDNS receive with <code>ndots</code> 5, and how many with a trailing dot? (hint: 100 × attempts × 2.)</li>
<li>Run <code>node chay/cka-6-3-coredns/06-de-thi.mjs Corefile.hong</code> then fix a copy until the checker is clean (task A). Run <code>node chay/cka-6-3-coredns/02-mini-dns.mjs</code> and find the column telling which names were asked up to the company DNS.</li>
</ol><p><strong>Done when:</strong> you can answer three questions with numbers from your own runs: (a) why <code>api.labflow.svc.cluster.local</code> without a trailing dot still takes 5 attempts, (b) the number from step 3, (c) which names the <code>corp.labflow.example</code> block sends to the company DNS.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CoreDNS (the cluster's DNS server)</span><span class="v">A DNS program running as Pods in <code>kube-system</code>, answering Service/Pod names and forwarding outside names.</span></div>
  <div class="kv"><span class="k">Corefile (CoreDNS configuration file)</span><span class="v">Made of server blocks; each block has a zone, a port and a plugin list; stored in the <code>coredns</code> ConfigMap.</span></div>
  <div class="kv"><span class="k">Plugin (module)</span><span class="v">One functional unit of CoreDNS such as <code>kubernetes</code>, <code>forward</code>, <code>cache</code>, <code>loop</code>; execution order is fixed at compile time.</span></div>
  <div class="kv"><span class="k">Stub domain</span><span class="v">A separate server block forwarding one name suffix (e.g. <code>corp.labflow.example</code>) to another DNS server.</span></div>
  <div class="kv"><span class="k">search path + ndots</span><span class="v">A resolv.conf setting: a name with fewer than <em>ndots</em> dots is tried with each suffix appended first.</span></div>
  <div class="kv"><span class="k">dnsPolicy / dnsConfig (a pod's DNS policy / configuration)</span><span class="v">Chooses whether a pod uses the cluster's or the node's DNS, and overrides <code>ndots</code>, suffixes, servers.</span></div>
  <div class="kv"><span class="k">NXDOMAIN / SERVFAIL</span><span class="v">Two different return codes: the name does not exist, versus CoreDNS or its upstream hit an error.</span></div>
  <div class="kv"><span class="k">NodeLocal DNSCache</span><span class="v">A DaemonSet providing a cache close to pods, reducing CoreDNS load and avoiding DNAT/connection tracking for DNS queries.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>CoreDNS is an add-on running as ordinary Pods: the kubelet writes a <code>nameserver</code> pointing to the <code>kube-dns</code> Service, the Corefile lives in the <code>coredns</code> ConfigMap, and a Service name looks like <code>&lt;svc&gt;.&lt;ns&gt;.svc.cluster.local</code>.</li>
<li>A Corefile is server blocks; the block is chosen by the longest matching zone, plugins run in a fixed order rather than line order; <code>cache 30</code> is only a TTL ceiling.</li>
<li>Adding a stub domain = adding a server block with <code>forward</code>; change it through Git, read the reload log (on an error the old version keeps running), test with dnsutils, and after <code>kubeadm upgrade</code> always compare the ConfigMap with Git (it may be altered or the upgrade blocked by the migration; kubeadm does not guarantee to keep it).</li>
<li><code>ndots:5</code> makes names with fewer than 5 dots get suffixes first: an outside name costs several surplus NXDOMAIN attempts, a 4-dot full name too; fix with a trailing dot, a measured lower ndots, kept connections, NodeLocal DNSCache.</li>
<li>Debugging follows the query path: what the error says → resolv.conf → <code>kubernetes.default</code> → CoreDNS Pods → EndpointSlice → NetworkPolicy/CNI → permissions → upstream.</li>
<li>Three classic cases: a forwarding loop with <code>127.0.0.53</code> (fix the kubelet's <code>resolvConf</code>), default-deny egress blocking port 53 (open UDP/TCP 53 to <code>k8s-app=kube-dns</code>, other flows separately), and DNS that is slow by exactly 5 seconds because of DNAT/conntrack (cut surplus queries, TCP, NodeLocal). An overloaded CoreDNS: measure, add replicas, set requests/limits, only then NodeLocal.</li>
</ul>
<h3>📌 Sources</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Customizing DNS Service (kubernetes.io)</span><span class="lc-sub">The default Corefile, each plugin explained, and the stub-domain and custom-upstream examples.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution (kubernetes.io)</span><span class="lc-sub">The dnsutils Pod, the checking steps, the log plugin, CoreDNS permissions and the known-issues list.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">DNS for Services and Pods (kubernetes.io)</span><span class="lc-sub">Record kinds, the search path, dnsPolicy and dnsConfig.</span></span>
</a>
<a class="link-card" href="https://coredns.io/manual/toc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">CoreDNS manual</span><span class="lc-sub">How to read a Corefile, server blocks and the official plugin list.</span></span>
</a>
<a class="link-card" href="https://coredns.io/plugins/loop/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">CoreDNS — loop plugin</span><span class="lc-sub">Why CoreDNS stops itself when it forwards to itself and how to fix it on Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">NodeLocal DNSCache (kubernetes.io)</span><span class="lc-sub">DNS caching on each node: motivation (avoiding DNAT and conntrack, the 5-second issue), architecture and trade-offs.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Reconfiguring a kubeadm cluster (kubernetes.io)</span><span class="lc-sub">The "Applying CoreDNS configuration changes" part: edit, restart; hand edits to the CoreDNS Deployment/Service are lost after upgrade apply and must be reapplied.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents to read about how clusters fail.</span></span>
</a></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Mạng của cụm</span>
<h2>CoreDNS là danh bạ nội bộ của cụm: đọc Corefile, thêm stub domain, và gỡ lỗi khi pod "không tìm thấy tên"</h2>
<p class="lead">Bài này trả lời: khi một pod gõ <code>api</code> hay <code>db.data</code>, ai dịch tên đó thành địa chỉ, cấu hình nằm ở đâu, và sửa thế nào khi nó hỏng. Học xong bạn đọc được từng dòng Corefile, thêm được một tên miền nội bộ của công ty vào cụm mà không phá phần còn lại, dựng được pod dnsutils để thử, giải thích được vì sao <code>ndots:5</code> khiến một tên ngoài cụm bị hỏi năm lần, và đi theo một cây gỡ lỗi từ pod tới CoreDNS tới DNS của node.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-6-3-coredns/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-6-3-coredns/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Mạng cho dev 3.3 — TTL, cache và vì sao đổi DNS lại chậm</a>: mỗi câu trả lời DNS kèm một TTL, cache chỉ được giữ nó tới khi TTL hết, và TTL là lời hứa với mọi nơi đã hỏi. Bài này dùng đúng ý đó khi đọc dòng <code>cache 30</code> của Corefile (nó chỉ là <em>trần</em> TTL, không kéo dài thêm) và khi nói "tên sai vẫn bị nhớ". Từ <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a>: địa chỉ ảo của Service là luật kube-proxy — CoreDNS cũng được gọi qua một Service như thế (<code>kube-dns</code>). Cách đặt tên và gọi Service ở tầng ứng dụng thuộc khoá kubernetes (bài đang soạn); mục 2 nhắc ngắn đủ dùng, còn bài này đi vào phía quản trị: CoreDNS chạy thế nào, Corefile chứa gì, sửa sao cho an toàn.</p></div>
<h3>1. Liên tưởng: tổng đài nội bộ của toà nhà — và thói quen tự thêm đuôi</h3>
<p>Nhớ lại: cụm là một toà nhà, mỗi pod là một phòng. Cư dân gọi nhau bằng <em>tên</em> chứ không nhớ số phòng, vì phòng đổi chỗ liên tục (pod chết, sinh lại, IP đổi). <strong>CoreDNS là tổng đài nội bộ</strong>: cư dân nhấc máy nói "cho tôi <em>api</em>", tổng đài tra sổ và đọc số phòng. Sổ cư dân do <strong>kube-apiserver</strong> cập nhật (CoreDNS theo dõi Service qua API); với số điện thoại ở <em>ngoài</em> toà nhà, tổng đài chuyển máy sang tổng đài thành phố (DNS của node, hoặc DNS của công ty).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tổng đài (CoreDNS)</span><span class="v">Một chương trình DNS chạy thành Pod trong <code>kube-system</code>; có "mô-đun" (plugin) cho từng việc.</span></div>
  <div class="kv"><span class="k">Quyển hướng dẫn của tổng đài (Corefile)</span><span class="v">Tệp cấu hình nói: nghe ở đâu, tên nào do ai trả lời, tên lạ chuyển đi đâu, nhớ câu trả lời bao lâu.</span></div>
  <div class="kv"><span class="k">Thói quen tự thêm đuôi (search path + ndots)</span><span class="v">Bạn nói "api", máy của bạn tự thử "api của tầng labflow", "api của khu svc"… trước khi chịu thử "api" trần. Có ích khi gọi trong cụm, tốn lượt khi gọi ra ngoài.</span></div>
  <div class="kv"><span class="k">Số bên ngoài (forward / stub domain)</span><span class="v">Tên không thuộc cụm thì chuyển tiếp; riêng một đuôi (vd <code>corp.labflow.example</code>) có thể chuyển tới tổng đài riêng của công ty.</span></div>
</div>
<h3>2. Nhắc nhanh: Service có tên DNS thế nào</h3>
<p>Mỗi Service sinh ra bản ghi DNS theo khuôn <code>&lt;tên-service&gt;.&lt;namespace&gt;.svc.&lt;miền-cụm&gt;</code>, miền cụm mặc định là <code>cluster.local</code> (đặt bằng <code>clusterDomain</code> trong cấu hình kubelet). Bảng dưới là đúng những kiểu bản ghi trang "DNS for Services and Pods" liệt kê; kiểu nào ngoài trang đó là chi tiết triển khai, có thể đổi mà không báo trước.</p>
<table><thead><tr><th>Đối tượng</th><th>Tên hỏi</th><th>CoreDNS trả về</th></tr></thead><tbody>
<tr><td>Service thường (ClusterIP)</td><td><code>api.labflow.svc.cluster.local</code></td><td>Một bản ghi A (hoặc AAAA) = ClusterIP của Service</td></tr>
<tr><td>Service headless (<code>clusterIP: None</code>)</td><td><code>redis.data.svc.cluster.local</code></td><td>Nhiều bản ghi A = IP của <em>từng pod</em> được chọn; client tự chọn hoặc xoay vòng</td></tr>
<tr><td>Cổng có tên (SRV)</td><td><code>_pg._tcp.db.data.svc.cluster.local</code></td><td>Số cổng + tên miền; với headless, một câu trả lời cho mỗi pod</td></tr>
<tr><td>Service kiểu ExternalName</td><td><code>ngoai.labflow.svc.cluster.local</code></td><td>Một CNAME trỏ sang tên bên ngoài (vd <code>storage.labflow.example</code>)</td></tr>
<tr><td>Pod (tuỳ plugin)</td><td><code>10-244-1-7.labflow.pod.cluster.local</code></td><td>IP của pod, viết bằng gạch ngang; có được là nhờ <code>pods insecure</code> trong Corefile (mục 4)</td></tr>
</tbody></table>
<p>Quy tắc quan trọng nhất cho người đi gỡ lỗi: <strong>tên không có namespace chỉ được hiểu trong namespace của pod đang hỏi</strong>. Pod trong <code>test</code> hỏi <code>data</code> sẽ không thấy Service <code>data</code> ở namespace <code>prod</code>; hỏi <code>data.prod</code> thì thấy (trang tài liệu nêu đúng ví dụ này). Sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">kubernetes 3.2 — DNS trong cụm</a> (bài đang soạn): phía ứng dụng — đặt tên Service, gọi chéo namespace, biến môi trường thay thế.</p>
<p>Các manifest dưới đây do <code>kubectl</code> sinh ra thật (máy soạn có kubectl client v1.34.1, không có cụm) rồi js-yaml đọc lại (output giữ nguyên tiếng Việt như chương trình in — đó là kết quả chạy thật). Hai chi tiết đáng chú ý: Service headless chỉ khác ở <code>clusterIP: None</code>, và kubectl tự đặt tên cổng là <code>6379-6379</code> — tên đó mới là thứ xuất hiện trong bản ghi SRV, nên Service nào cần SRV thì nên đặt tên cổng có nghĩa.</p>
<div class="out">$ kubectl create service clusterip redis -n data --clusterip=None --tcp=6379:6379 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: redis
  name: redis
  namespace: data
spec:
  clusterIP: None
  ports:
  - name: 6379-6379
    port: 6379
    protocol: TCP
    targetPort: 6379
  selector:
    app: redis
  type: ClusterIP
status:
  loadBalancer: {}</div>
<div class="out">đọc lại bằng js-yaml:
  ConfigMap/coredns ns=kube-system khoá=Corefile số dòng Corefile=24
  Pod/dnsutils ns=default image=registry.k8s.io/e2e-test-images/agnhost:2.39
  Service/api ns=labflow type=ClusterIP clusterIP=(không ghi) externalName=-
  Service/redis ns=data type=ClusterIP clusterIP=None externalName=-
  Service/ngoai ns=labflow type=ExternalName clusterIP=(không ghi) externalName=storage.labflow.example</div>
<h3>3. CoreDNS nằm ở đâu trong cụm kubeadm</h3>
<p>Có <strong>năm mảnh</strong> ghép lại, và gỡ lỗi nghĩa là kiểm từng mảnh theo thứ tự. Nhớ: CoreDNS <em>không</em> phải thành phần control plane như kube-apiserver; nó là một add-on chạy thành Pod thường, nên bài 1.1 đặt nó vào tầng "Pod thường do control plane quản".</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pod của bạn</span><span class="lz-v"><code>/etc/resolv.conf</code> do <strong>kubelet</strong> ghi lúc tạo pod: <code>nameserver</code> = địa chỉ Service kube-dns, <code>search</code> theo namespace, <code>options ndots:5</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">kubelet (<code>clusterDNS</code>, <code>clusterDomain</code>)</span><span class="lz-v">Trong KubeletConfiguration: nói với mọi pod "danh bạ nằm ở địa chỉ này, miền cụm là <code>cluster.local</code>".</span></div>
  <div class="lz-layer"><span class="lz-k">Service <code>kube-dns</code> (kube-system)</span><span class="lz-v">Địa chỉ ảo ổn định của CoreDNS. Tên "kube-dns" được giữ cho tương thích với DNS đời cũ; nhãn pod cũng là <code>k8s-app=kube-dns</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Deployment <code>coredns</code> (kube-system)</span><span class="lz-v">Các Pod CoreDNS thật (kubeadm thường tạo hai bản để chịu mất một). Chạy với <code>dnsPolicy: Default</code> nên dùng DNS của node làm thượng nguồn.</span></div>
  <div class="lz-layer"><span class="lz-k">ConfigMap <code>coredns</code> + ClusterRole <code>system:coredns</code></span><span class="lz-v">ConfigMap chứa khoá <code>Corefile</code> (cấu hình). ClusterRole cho phép CoreDNS <em>list/watch</em> Service, EndpointSlice, Pod, Namespace — thiếu quyền này thì không tra được tên Service.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod gọi <code>api</code></span><span class="lz-d">libc đọc <code>/etc/resolv.conf</code>, ghép đuôi theo <code>search</code>, gửi UDP tới <code>nameserver</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tới Service kube-dns</span><span class="lz-d">Gói đi tới ClusterIP của kube-dns; luật kube-proxy (bài 6.1) đổi nó thành IP của một Pod CoreDNS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Corefile chọn khối</span><span class="lz-d">CoreDNS chọn khối server có vùng (zone — đuôi tên mà khối phụ trách, giải thích ở mục 4) khớp dài nhất với tên hỏi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4a</span><span class="lz-t">Tên trong cụm</span><span class="lz-d">Plugin <code>kubernetes</code> trả lời từ dữ liệu Service/EndpointSlice nó theo dõi qua API.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4b</span><span class="lz-t">Tên ngoài cụm</span><span class="lz-d">Plugin <code>forward</code> chuyển tới thượng nguồn (DNS node, hoặc DNS riêng của stub domain); <code>cache</code> nhớ câu trả lời.</span></div>
</div>
<p>Bốn <code>dnsPolicy</code> của pod quyết định pod có dùng danh bạ này không (theo trang "DNS for Services and Pods"). Đặc biệt: <strong>mặc định là <code>ClusterFirst</code>, không phải <code>Default</code></strong> — tên "Default" nghĩa là "dùng DNS của node", và chính trang tài liệu cũng nhấn rằng nó không phải giá trị mặc định.</p>
<table><thead><tr><th><code>dnsPolicy</code></th><th>Ý nghĩa</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>ClusterFirst</code> (mặc định)</td><td>Tên trong miền cụm → CoreDNS; tên khác → thượng nguồn của node</td><td>Hầu hết pod ứng dụng</td></tr>
<tr><td><code>Default</code></td><td>Kế thừa DNS của node, không biết tên Service</td><td>Pod hạ tầng cần giống node (CoreDNS dùng kiểu này)</td></tr>
<tr><td><code>ClusterFirstWithHostNet</code></td><td>Như ClusterFirst nhưng cho pod có <code>hostNetwork: true</code> (nếu không, pod hostNetwork rơi về kiểu Default)</td><td>Agent chạy mạng của node mà vẫn cần tên Service</td></tr>
<tr><td><code>None</code></td><td>Bỏ hết, bạn tự khai báo trong <code>dnsConfig</code></td><td>Trường hợp đặc biệt</td></tr>
</tbody></table>
<pre><code class="language-bash"># Năm mảnh của DNS cụm — chạy trên cụm kubeadm (control plane hoặc máy có kubeconfig)
kubectl -n kube-system get deploy,pods -l k8s-app=kube-dns -o wide
kubectl -n kube-system get svc kube-dns
kubectl -n kube-system get endpointslice -l kubernetes.io/service-name=kube-dns
kubectl -n kube-system get configmap coredns -o yaml
kubectl describe clusterrole system:coredns
# trên node: kubelet nói gì cho pod? (đường dẫn của kubeadm)
grep -E 'clusterDNS|clusterDomain|resolvConf' -A1 /var/lib/kubelet/config.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> lệnh đầu liệt kê Deployment <code>coredns</code> (thường READY 2/2) và các Pod <code>coredns-…</code> ở trạng thái <code>Running</code>, READY <code>1/1</code>; <code>get svc</code> cho một Service tên <code>kube-dns</code> kiểu ClusterIP với cổng <code>53/UDP,53/TCP</code> (và <code>9153/TCP</code> nếu có metrics); <code>get endpointslice</code> cho một dòng có ENDPOINTS là IP của các Pod CoreDNS, cổng 53; <code>get configmap</code> có khoá <code>Corefile</code> giống mục 4; <code>describe clusterrole</code> liệt kê quyền <code>list watch</code> cho services, endpoints, pods, namespaces, endpointslices. Lệnh <code>grep</code> trên node in <code>clusterDNS</code> là một địa chỉ trong dải Service (kubeadm lấy địa chỉ thứ 10 của dải, mặc định thường là <code>10.96.0.10</code>) và <code>clusterDomain: cluster.local</code>. <strong>Đạt khi:</strong> địa chỉ ở <code>clusterDNS</code> trùng CLUSTER-IP của Service <code>kube-dns</code>, và EndpointSlice có ít nhất một địa chỉ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ nhầm "DNS của cụm" với "DNS của node".</strong> Pod ClusterFirst hỏi CoreDNS trước; còn chính CoreDNS lại hỏi DNS của node. Một lỗi "không phân giải được tên ngoài" có thể nằm ở mảnh thứ hai (thượng nguồn của node) dù Service kube-dns hoàn toàn khoẻ. Luôn tự hỏi: lỗi ở chặng pod→CoreDNS hay chặng CoreDNS→thượng nguồn?</p></div>
<h3>4. Corefile từng dòng</h3>
<p>Đây là Corefile mặc định mà trang "Customizing DNS Service" in ra (bản kubeadm của bạn có thể khác vài chi tiết theo phiên bản CoreDNS — luôn đọc ConfigMap thật bằng <code>kubectl -n kube-system get cm coredns -o yaml</code> chứ đừng tin trí nhớ). Mười dòng, mười việc. Một từ dùng xuyên suốt: <strong>zone (vùng)</strong> là một đuôi tên mà một khối server chịu trách nhiệm — <code>.</code> là vùng gốc (mọi tên), <code>cluster.local</code> là vùng của cụm, <code>corp.labflow.example</code> là vùng của khách hàng. Khối nào có vùng khớp tên hỏi dài nhất thì nhận tên đó.</p>
<pre><code class="language-text">.:53 {
    errors
    health {
        lameduck 5s
    }
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
        pods insecure
        fallthrough in-addr.arpa ip6.arpa
        ttl 30
    }
    prometheus :9153
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}</code></pre>
<table><thead><tr><th>Dòng</th><th>Việc nó làm (theo tài liệu)</th></tr></thead><tbody>
<tr><td><code>.:53 { … }</code></td><td>Một <strong>khối server</strong>: vùng <code>.</code> (mọi tên), cổng 53. Mọi plugin bên trong áp cho các tên khối này nhận.</td></tr>
<tr><td><code>errors</code></td><td>Ghi lỗi ra stdout — nơi <code>kubectl logs</code> đọc được.</td></tr>
<tr><td><code>health { lameduck 5s }</code></td><td>Báo sức khoẻ ở <code>http://localhost:8080/health</code>; khi tắt, chuyển sang "không khoẻ" và đợi 5 giây rồi mới thoát.</td></tr>
<tr><td><code>ready</code></td><td>Cổng 8181 trả 200 khi mọi plugin biết báo sẵn sàng đã sẵn sàng — thường là địa chỉ mà readiness probe của Pod gọi.</td></tr>
<tr><td><code>kubernetes cluster.local in-addr.arpa ip6.arpa { … }</code></td><td>Trả lời tên của <strong>cụm</strong> từ Service và Pod; thêm <strong>tra ngược</strong> (reverse lookup/PTR: hỏi "địa chỉ <code>10.96.40.11</code> là tên gì" thì CoreDNS nhận câu hỏi dưới vùng <code>in-addr.arpa</code>, trong đó địa chỉ IPv4 được viết ngược thành <code>11.40.96.10.in-addr.arpa</code>; <code>ip6.arpa</code> là phiên bản cho IPv6). <code>pods insecure</code> bật bản ghi Pod kiểu cũ; <code>ttl 30</code> đặt TTL câu trả lời là 30 giây (mặc định của plugin là 5); <code>fallthrough in-addr.arpa ip6.arpa</code> nghĩa là tra ngược không thấy thì cho plugin kế tiếp thử thay vì trả NXDOMAIN ngay.</td></tr>
<tr><td><code>prometheus :9153</code></td><td>Số đo dạng Prometheus ở cổng 9153 (<code>/metrics</code>) — nguồn cho bảng theo dõi DNS.</td></tr>
<tr><td><code>forward . /etc/resolv.conf</code></td><td>Tên <strong>không</strong> thuộc cụm → chuyển tới các <code>nameserver</code> ghi trong tệp đó <em>bên trong Pod CoreDNS</em> (tệp ấy do kubelet ghi theo DNS của node — xem mục 8).</td></tr>
<tr><td><code>cache 30</code></td><td>Nhớ câu trả lời, tối đa 30 giây. Số này chỉ là <strong>trần</strong>: bản ghi TTL 10 giây vẫn chỉ nhớ 10 giây; cache không kéo dài thêm.</td></tr>
<tr><td><code>loop</code></td><td>Gửi một truy vấn thử tới chính mình lúc khởi động; thấy vòng lặp chuyển tiếp thì <strong>dừng tiến trình</strong> (mục 8).</td></tr>
<tr><td><code>reload</code></td><td>Định kỳ đọc lại Corefile; đổi thì nạp lại không gián đoạn. Mặc định kiểm mỗi 30 giây, lệch ngẫu nhiên tới 15 giây giữa các bản — nhưng ConfigMap cần thời gian tới được Pod, tài liệu Kubernetes khuyên chờ tới hai phút.</td></tr>
<tr><td><code>loadbalance</code></td><td>Xáo trộn thứ tự các bản ghi A/AAAA/MX trong câu trả lời (xoay vòng).</td></tr>
</tbody></table>
<p>Ba luật của Corefile mà người mới hay hiểu sai, tất cả từ trang "Configuration" của CoreDNS:</p>
<ol>
<li><strong>Thứ tự dòng không phải thứ tự chạy.</strong> Plugin chạy theo một danh sách cố định lúc CoreDNS được biên dịch, không theo thứ tự bạn viết. Bạn chỉ quyết định <em>có</em> plugin nào, không quyết định nó chạy trước hay sau plugin khác.</li>
<li><strong>Khối server được chọn theo vùng khớp dài nhất.</strong> Có khối <code>.:53</code> và khối <code>corp.labflow.example:53</code>: tên <code>vault.corp.labflow.example</code> vào khối thứ hai, mọi tên khác vào khối thứ nhất. Mỗi khối có bộ plugin <em>riêng</em> — khối thứ hai không tự có <code>kubernetes</code>, <code>loop</code>… trừ khi bạn ghi vào.</li>
<li><strong>Thiếu một dấu ngoặc là hỏng cả tệp.</strong> Bộ đọc không đoán ý: quên <code>}</code> hoặc <code>{</code> có thể khiến một tên plugin bị hiểu thành tên vùng (manual có ví dụ với <code>health</code>). Đó là lý do mục 5 bắt buộc đọc log sau khi sửa.</li>
</ol>
<p>Chạy thật (mô phỏng) trên chính hai tệp Corefile của bài — bộ đọc tối giản do bài viết, chỉ để bạn thấy cấu trúc "khối → plugin" và quy tắc vùng dài nhất, không phải CoreDNS. Chú ý dòng <code>11.40.96.10.in-addr.arpa</code>: đó là câu hỏi ngược "địa chỉ <code>10.96.40.11</code> là tên gì" (bốn số đảo thứ tự, thêm <code>.in-addr.arpa</code>) và nó thuộc vùng của plugin <code>kubernetes</code>. Output giữ nguyên như chương trình in:</p>
<div class="out">MÔ PHỎNG (không phải CoreDNS thật) — quy tắc theo coredns.io/manual/configuration (khối server, vùng) và trang Customizing DNS Service (kubernetes.io).
BỎ QUA: không chạy plugin nào, không có gói DNS; chỉ đọc cấu trúc tệp. Bộ đọc là bản tối giản của bài, không phải bộ đọc của CoreDNS.

## Corefile.mac-dinh  (18 dòng, 1 khối server)
  khối [.:53]: errors health ready kubernetes prometheus forward cache loop reload loadbalance
    kubernetes → vùng cluster.local in-addr.arpa ip6.arpa; khối con: pods insecure | fallthrough in-addr.arpa ip6.arpa | ttl 30
    forward → . /etc/resolv.conf
    cache → TTL tối đa 30 giây
  tên → khối trả lời:
    api.labflow.svc.cluster.local      → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    11.40.96.10.in-addr.arpa           → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    www.labflow.example                → khối [.] (forward tới . /etc/resolv.conf)
    vault.corp.labflow.example         → khối [.] (forward tới . /etc/resolv.conf)

## Corefile.sau-khi-sua  (24 dòng, 2 khối server)
  khối [.:53]: log errors health ready kubernetes prometheus forward cache loop reload loadbalance
    kubernetes → vùng cluster.local in-addr.arpa ip6.arpa; khối con: pods insecure | fallthrough in-addr.arpa ip6.arpa | ttl 30
    forward → . /etc/resolv.conf
    cache → TTL tối đa 30 giây
  khối [corp.labflow.example:53]: errors cache forward
    forward → . 192.0.2.53
    cache → TTL tối đa 30 giây
  tên → khối trả lời:
    api.labflow.svc.cluster.local      → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    11.40.96.10.in-addr.arpa           → khối [.] (plugin kubernetes tự trả lời từ API; tra ngược cũng thuộc vùng của nó)
    www.labflow.example                → khối [.] (forward tới . /etc/resolv.conf)
    vault.corp.labflow.example         → khối [corp.labflow.example] (forward tới . 192.0.2.53)
</div>
<h3>5. Thêm stub domain và đổi thượng nguồn — an toàn</h3>
<p><strong>Stub domain</strong> (miền con trỏ) là tên gọi cũ từ thời kube-dns: "đuôi tên này, hãy hỏi máy chủ DNS kia". Trong CoreDNS nó chỉ là <em>một khối server nữa</em> với <code>forward</code>. Tình huống: công ty khách hàng có DNS nội bộ ở <code>192.0.2.53</code> (địa chỉ ví dụ theo dải tài liệu) phụ trách miền <code>corp.labflow.example</code>, và pod LabFlow cần gọi <code>vault.corp.labflow.example</code>. Ta thêm một khối, và thêm <code>log</code> để thấy từng truy vấn khi thử (chỉ để gỡ lỗi — tài liệu nói ghi mọi truy vấn trên máy chủ bận sẽ làm chậm):</p>
<pre><code class="language-text"># Phần thêm vào Corefile.mac-dinh → Corefile.sau-khi-sua
.:53 {
    log                      # MỚI — chỉ khi gỡ lỗi
    errors
    ...(các dòng cũ giữ nguyên)...
}
corp.labflow.example:53 {    # MỚI — khối stub domain
    errors
    cache 30
    forward . 192.0.2.53
}</code></pre>
<p>Quy trình đổi cho an toàn gồm sáu bước. Điểm mấu chốt: <em>reload</em> báo lỗi vào log và giữ cấu hình cũ chạy (theo trang plugin reload), còn <em>khởi động lại</em> một Pod với Corefile hỏng thì Pod mới không lên — nên luôn để reload thử trước, đọc log, rồi mới (nếu cần nhanh) <code>rollout restart</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sửa trong Git</span><span class="lz-d">Corefile là tệp trong kho cấu hình của nền tảng, đổi qua review — không sửa "lén" trên cụm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Áp vào ConfigMap</span><span class="lz-d"><code>kubectl -n kube-system edit configmap coredns</code> (tài liệu) hoặc <code>apply</code> tệp từ Git.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc log của reload</span><span class="lz-d">Chờ dòng báo nạp lại; nếu Corefile lỗi, log báo lỗi và bản cũ vẫn chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thử bằng dnsutils</span><span class="lz-d">Tên cũ vẫn phân giải? tên mới ra đúng thượng nguồn? (mục 6)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chỉ khi cần</span><span class="lz-d"><code>kubectl -n kube-system rollout restart deployment coredns</code> để ép nạp ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Gỡ <code>log</code></span><span class="lz-d">Dọn dòng gỡ lỗi, áp lại, và ghi thay đổi vào Git/change request.</span></div>
</div>
<pre><code class="language-bash"># Sinh ConfigMap từ tệp Corefile trong Git (đây là lệnh đã chạy thật ở bên dưới)
kubectl create configmap coredns -n kube-system --from-file=Corefile=Corefile.sau-khi-sua --dry-run=client -o yaml &gt; coredns-configmap.yaml
# Trên cụm của bạn: áp vào, rồi xem log để biết reload thành công hay lỗi
kubectl apply -f coredns-configmap.yaml
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20 -f
# Chỉ khi cần ép nạp ngay (kubeadm-reconfigure ghi lệnh này)
kubectl rollout restart deployment -n kube-system coredns</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> <code>kubectl apply</code> trên ConfigMap do kubeadm tạo có thể in cảnh báo thiếu annotation <code>last-applied-configuration</code> (vô hại, kubectl tự vá) rồi báo <code>configmap/coredns configured</code>. Log của các Pod CoreDNS, sau một lúc (có thể tới vài phút), có các dòng thông tin về nạp lại cấu hình, ví dụ <code>plugin/reload: Running configuration …</code> rồi <code>Reloading complete</code> (trang gỡ lỗi của Kubernetes cho ví dụ đúng hai dòng này); nếu Corefile sai, thay vào đó là dòng lỗi, và các Pod vẫn chạy cấu hình cũ. Với <code>log</code> đã bật, mỗi truy vấn thêm một dòng có tên, kiểu truy vấn và mã trả về như <code>NOERROR</code>. <strong>Đạt khi:</strong> bạn thấy dòng nạp lại <em>không kèm lỗi</em> ở cả hai Pod CoreDNS, và <code>kubectl -n kube-system get cm coredns -o yaml</code> có khối <code>corp.labflow.example:53</code>.</p></div>
<div class="out">$ kubectl create configmap coredns -n kube-system --from-file=Corefile=chay/cka-6-3-coredns/Corefile.sau-khi-sua --dry-run=client -o yaml
apiVersion: v1
data:
  Corefile: |
    .:53 {
        log
        errors
        health {
            lameduck 5s
        }
        ready
        kubernetes cluster.local in-addr.arpa ip6.arpa {
            pods insecure
            fallthrough in-addr.arpa ip6.arpa
            ttl 30
        }
        prometheus :9153
        forward . /etc/resolv.conf
        cache 30
        loop
        reload
        loadbalance
    }
    corp.labflow.example:53 {
        errors
        cache 30
        forward . 192.0.2.53
    }
kind: ConfigMap</div>
<p>Máy soạn không có CoreDNS, nên phần "tên đi đâu" được thử bằng một <strong>CoreDNS mini</strong> do bài viết: nó đọc chính <code>Corefile.sau-khi-sua</code> (khối nào, <code>forward</code> tới đâu, <code>cache</code> trần bao nhiêu) và <code>cum-dns.yaml</code> (danh sách Service), rồi nghe UDP thật trên <code>127.0.0.1:21000</code>; hai "DNS thượng nguồn" giả ở <code>21001</code> (DNS công ty) và <code>21002</code> (DNS của node). Resolver của Node (<code>node:dns</code> <code>Resolver</code>) gửi truy vấn thật. Gói UDP là thật; mọi thứ bên trong "CoreDNS" là mô phỏng — nó không có AAAA, không nhớ NXDOMAIN, không có CNAME/SRV. Hai dòng đầu output nói đúng điều đó (output giữ nguyên tiếng Việt vì là kết quả chạy thật).</p>
<div class="out">THẬT: gói UDP thật tới 127.0.0.1:21000 (CoreDNS mini), :21001 (DNS công ty, giả), :21002 (DNS của node, giả). Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về thời gian, số gói thì giống.
BỎ QUA: không phải CoreDNS thật — chỉ có A (không AAAA), không cache âm (NXDOMAIN không được nhớ), không CNAME/SRV/PTR, không giới hạn tốc độ. Cấu hình forward/cache/khối server đọc từ Corefile.sau-khi-sua.</div>
<p>Đọc kết quả hàng <code>vault.corp.labflow.example</code>: tên đi vào khối stub nên tới <strong>DNS công ty</strong> một lần (cột cuối), không phải DNS của node. Đọc phần cache ở cuối bảng ở mục 7. Hai điều rút ra ở đây: (1) <code>forward</code> trong khối stub không ảnh hưởng tên khác — <code>storage.labflow.example</code> vẫn đi DNS của node; (2) DNS công ty trả TTL 300, nhưng <code>cache 30</code> khiến CoreDNS chỉ nhớ 30 giây — TTL thấy được trong pod giảm dần 30 → 29.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa ConfigMap xong cứ tưởng là vĩnh viễn.</strong> Khi nâng cấp, kubeadm không coi Corefile của bạn là nguồn gốc duy nhất: <code>kubeadm upgrade apply</code> áp lại manifest CoreDNS mới và chạy bước migration Corefile (thư viện <code>coredns/corefile-migration</code>). Migration thường giữ phần tuỳ biến, nhưng <strong>kubeadm không bảo đảm giữ nguyên</strong>: Corefile có thể bị đổi, hoặc nâng cấp bị chặn do kiểm tra trước khi nâng cấp (<code>CoreDNSMigration</code>, <code>CoreDNSUnsupportedPlugins</code>) khi có plugin nó không hỗ trợ. Trang kubeadm-reconfigure thì ghi rõ rằng các thay đổi bạn sửa tay trên Deployment/Service của CoreDNS sẽ mất và phải áp lại sau <code>upgrade apply</code>. Cách tránh: giữ Corefile trong Git; sau mỗi lần nâng cấp luôn so ConfigMap <code>coredns</code> với Git, áp lại nếu khác rồi thử lại stub domain (thêm bước này vào runbook nâng cấp).</p></div>
<h3>6. Pod dnsutils để thử — một thứ để hỏi, không phải để chạy ứng dụng</h3>
<p>Gỡ lỗi DNS bằng cách đoán từ ứng dụng rất chậm. Cách nhanh: một Pod chỉ để <em>hỏi</em>. Trang gỡ lỗi của Kubernetes dùng ảnh <code>agnhost</code> (ảnh kiểm thử của chính dự án) với tệp mẫu <code>dnsutils.yaml</code> — dưới đây là đúng tệp đó (đã được js-yaml đọc lại ở demo trên). Nó nằm trong namespace <code>default</code>, nên để thử tên của <code>labflow</code> bạn phải hỏi <code>api.labflow</code>, không phải <code>api</code> (cùng quy tắc namespace ở mục 2).</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: dnsutils
  namespace: default
spec:
  containers:
  - name: dnsutils
    image: registry.k8s.io/e2e-test-images/agnhost:2.39
    imagePullPolicy: IfNotPresent
  restartPolicy: Always</code></pre>
<pre><code class="language-bash">kubectl apply -f dnsutils.yaml
kubectl get pods dnsutils
# 1. Pod được cấu hình đúng chưa?
kubectl exec -i -t dnsutils -- cat /etc/resolv.conf
# 2. Tên của chính cụm
kubectl exec -i -t dnsutils -- nslookup kubernetes.default
# 3. Tên Service ở namespace khác (nhớ ghi namespace)
kubectl exec -i -t dnsutils -- nslookup api.labflow
# 4. Tên ngoài cụm → thượng nguồn của node
kubectl exec -i -t dnsutils -- nslookup storage.labflow.example
# 5. Tên của stub domain (chỉ sau mục 5)
kubectl exec -i -t dnsutils -- nslookup vault.corp.labflow.example</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> <code>get pods</code> cho <code>dnsutils</code> READY <code>1/1</code>, STATUS <code>Running</code>. <code>cat /etc/resolv.conf</code> in ba dòng: <code>search default.svc.cluster.local svc.cluster.local cluster.local</code> (kèm đuôi tìm kiếm của node, nếu có), <code>nameserver</code> là địa chỉ ở <code>clusterDNS</code> (trang tài liệu ví dụ <code>10.0.0.10</code>), <code>options ndots:5</code>. <code>nslookup kubernetes.default</code> in <code>Server:</code> là địa chỉ nameserver đó và một <code>Name: kubernetes.default</code> kèm <code>Address</code> — ClusterIP của Service <code>kubernetes</code> (địa chỉ đầu tiên của dải Service). <code>nslookup api.labflow</code> cho ClusterIP của Service <code>api</code> nếu nó tồn tại (nếu bạn chưa tạo Service đó, kết quả đúng là không tìm thấy — hãy tạo một Service thử trước). Tên ngoài cụm ra địa chỉ thật nếu DNS của node biết nó. Với stub domain, nếu <code>log</code> đang bật, log của CoreDNS có thêm dòng truy vấn cho tên đó. <strong>Đạt khi:</strong> hai lệnh đầu (resolv.conf, kubernetes.default) đúng như mô tả — đó là điều kiện cần để kết luận "DNS cụm khoẻ" trước khi đi tìm lỗi ở ứng dụng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thử DNS từ máy của bạn thay vì từ trong pod.</strong> <code>nslookup api.labflow.svc.cluster.local</code> gõ trên laptop sẽ thất bại vì laptop không dùng CoreDNS của cụm. Phép thử có giá trị duy nhất là phép thử <em>từ trong một pod</em> (<code>kubectl exec</code>), đúng namespace, đúng <code>dnsPolicy</code>. Pod <code>hostNetwork</code> hay <code>dnsPolicy: Default</code> sẽ cho kết quả khác pod thường.</p></div>
<h3>7. ndots và truy vấn thừa: vì sao một tên ngoài bị hỏi năm lần</h3>
<p>Nhìn lại <code>/etc/resolv.conf</code> của pod: dòng <code>search</code> liệt kê các "đuôi" để thử, dòng <code>options ndots:5</code> đặt một ngưỡng. Quy tắc của resolver (man <code>resolv.conf</code>): nếu tên bạn gõ có <strong>ít hơn 5 dấu chấm</strong> thì thử ghép lần lượt từng đuôi trong <code>search</code> <em>trước</em>, và chỉ thử tên nguyên bản <em>sau cùng</em>; nếu có từ 5 dấu chấm trở lên thì thử nguyên bản trước. Tên kết thúc bằng một dấu chấm (<code>example.com.</code>) là tuyệt đối — thử đúng một lần. Số 5 được chọn để tên nội bộ kiểu <code>api.labflow.svc</code> ghép đuôi được; cái giá là tên ngoài như <code>storage.labflow.example</code> (chỉ 2 chấm) phải đi qua các đuôi trước.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử 1</span><span class="lz-t"><code>storage.labflow.example.labflow.svc.cluster.local.</code></span><span class="lz-d">Đuôi đầu: CoreDNS thấy thuộc <code>cluster.local</code>, tra danh sách Service → NXDOMAIN.</span></div>
  <div class="lz-step"><span class="lz-k">Thử 2</span><span class="lz-t"><code>storage.labflow.example.svc.cluster.local.</code></span><span class="lz-d">Đuôi thứ hai: lại NXDOMAIN do chính CoreDNS.</span></div>
  <div class="lz-step"><span class="lz-k">Thử 3</span><span class="lz-t"><code>storage.labflow.example.cluster.local.</code></span><span class="lz-d">Đuôi thứ ba: NXDOMAIN.</span></div>
  <div class="lz-step"><span class="lz-k">Thử 4</span><span class="lz-t"><code>storage.labflow.example.lab.internal.</code></span><span class="lz-d">Đuôi của node (ở đây <code>lab.internal</code>): không thuộc cụm nên bị <code>forward</code> lên thượng nguồn → NXDOMAIN — tốn cả DNS của node.</span></div>
  <div class="lz-step"><span class="lz-k">Thử 5</span><span class="lz-t"><code>storage.labflow.example.</code></span><span class="lz-d">Cuối cùng mới thử tên thật: được địa chỉ.</span></div>
</div>
<p>Số liệu thật (output giữ nguyên như chương trình in). Đầu tiên, phần "mô phỏng kubelet": đọc <code>cum-dns.yaml</code>, <code>kubelet-config.yaml</code> và <code>pod-ndots2.yaml</code>, ghi ra <code>resolv.conf</code> của ba kiểu pod và đếm bao nhiêu tên được thử cho tới khi gặp tên đúng:</p>
<div class="out">MÔ PHỎNG (không phải kubelet thật) — quy tắc theo kubernetes.io "DNS for Services and Pods" (dnsPolicy, dnsConfig) và resolv.conf(5) (search, ndots).
BỎ QUA: không tạo pod, không có DNS thật; chỉ tính chuỗi tên mà libc sẽ thử. Thật ra libc thường hỏi cả A lẫn AAAA cho mỗi tên (nhân đôi số gói) — bảng dưới đếm TÊN, chưa nhân đôi.
đọc kubelet-config.yaml: clusterDNS=10.96.0.10 clusterDomain=cluster.local; đọc pod-ndots2.yaml: dnsConfig.options=[{"name":"ndots","value":"2"}]
…
## pod mặc định (dnsPolicy ClusterFirst) trong namespace labflow
nameserver 10.96.0.10
search labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal
options ndots:5

## pod api-ndots2 (dnsConfig đặt ndots=2)
nameserver 10.96.0.10
search labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal
options ndots:2

## pod dnsPolicy: Default — không có DNS của cụm, dùng resolv.conf của node
nameserver 198.51.100.2
search lab.internal
Số tên resolver thử cho tới khi gặp tên đúng (kể cả tên đúng). Tên ngoài cụm phải đi qua các đuôi cluster/node rồi mới tới tên thật:
tên bạn gõ                      số dấu chấm      ndots 5   ndots 2
api                             0                1         1
db.data                         1                2         2
db.data.svc                     2                3         4
api.labflow.svc.cluster.local   4                5         1
api.labflow.svc.cluster.local.  4 (+ chấm cuối)  1         1
storage.labflow.example         2                5         1</div>
<p>Rồi phần chạy thật: cùng các tên đó đi qua gói UDP thật tới CoreDNS mini. Cột "CoreDNS nhận" là số gói CoreDNS thực sự nhận được; cột NXDOMAIN nội bộ là số lần chính CoreDNS phải trả lời "không có" cho một tên thử thừa; hai cột sau là số lần phải hỏi tiếp lên DNS của node / DNS công ty. Đây là <em>một lần chạy</em> đo trên máy soạn (macOS arm64, Node 26.8.1); số gói là kết quả của quy tắc nên máy bạn sẽ giống, còn thời gian thì không.</p>
<div class="out">tên gõ                         cấu hình            tên thử  CoreDNS nhận  NXDOMAIN nội bộ  →DNS node  →DNS công ty  kết quả
api                            ndots 5             1        1             0                0          0             10.96.40.11 (từ api.labflow.svc.cluster.local.)
api.labflow.svc.cluster.local  ndots 5             5        5             3                1          0             10.96.40.11 (từ api.labflow.svc.cluster.local.)
api.labflow.svc.cluster.local. ndots 5, chấm cuối  1        1             0                0          0             10.96.40.11 (từ api.labflow.svc.cluster.local.)
db.data                        ndots 5             2        2             1                0          0             10.96.40.12 (từ db.data.svc.cluster.local.)
storage.labflow.example        ndots 5             5        5             3                2          0             203.0.113.20 (từ storage.labflow.example.)
storage.labflow.example.       ndots 5, chấm cuối  1        1             0                1          0             203.0.113.20 (từ storage.labflow.example.)
vault.corp.labflow.example     ndots 5             5        5             3                1          1             10.20.0.5 (từ vault.corp.labflow.example.)
storage.labflow.example        ndots 1             1        1             0                1          0             203.0.113.20 (từ storage.labflow.example.)
db.data                        ndots 1             3        3             1                1          0             10.96.40.12 (từ db.data.svc.cluster.local.)

Cache của plugin cache (trần 30 giây theo Corefile): hỏi cùng một tên hai lần, cách nhau 1,2 giây
  lần 1: 10.20.0.5 ttl=30   lần 2: 10.20.0.5 ttl=29
  CoreDNS nhận 2, trúng cache 1, gửi lên DNS công ty 1 lần (DNS công ty đặt TTL 300; cache 30 chỉ là TRẦN)</div>
<ul>
<li><strong>Tên ngoài cụm ngắn gọn bị phạt nặng nhất:</strong> <code>storage.labflow.example</code> mất 5 lượt, trong đó 3 lượt chỉ để nghe "không có" từ CoreDNS và 1 lượt làm phiền DNS của node. Thêm một dấu chấm cuối thì còn 1 lượt.</li>
<li><strong>Tên đầy đủ <em>không</em> miễn trừ:</strong> <code>api.labflow.svc.cluster.local</code> chỉ có 4 dấu chấm &lt; 5 nên vẫn bị ghép đuôi trước — năm lượt cho một Service cùng namespace mà <code>api</code> trần chỉ cần một. Viết tên đầy đủ trong cấu hình <em>không</em> làm nó nhanh hơn trừ khi có dấu chấm cuối.</li>
<li><strong>Hạ ndots không miễn phí:</strong> với <code>ndots:1</code> tên ngoài chỉ còn 1 lượt, nhưng <code>db.data</code> (1 dấu chấm, ≥ 1) bị thử như tên tuyệt đối <em>trước</em> — thêm một lượt lên thượng nguồn của node rồi mới tới đuôi đúng (3 lượt thay vì 2). Bảng mô phỏng ở trên cho thấy cùng hiện tượng với <code>db.data.svc</code> khi ndots là 2 (4 lượt thay vì 3).</li>
<li><strong>Con số thật còn lớn hơn:</strong> mỗi tên thường được hỏi cả A lẫn AAAA (bài tập tính ở mục Thực hành). Với giả định đó, một lần phân giải <code>storage.labflow.example</code> là 5 × 2 = 10 gói thay vì 2.</li>
</ul>
<table><thead><tr><th>Cách chữa</th><th>Làm gì</th><th>Đổi lại</th></tr></thead><tbody>
<tr><td>Dấu chấm cuối cho tên ngoài cụm</td><td>Cấu hình host dạng <code>storage.labflow.example.</code> ở nơi chỉ dùng để nối TCP</td><td>Một số client/máy chủ coi <code>host.</code> khác <code>host</code> khi so Host header hay chứng chỉ HTTPS — thử trước khi áp rộng</td></tr>
<tr><td>Hạ <code>ndots</code> cho pod cần gọi nhiều tên ngoài</td><td>Trong pod: <code>dnsConfig.options</code> <code>ndots</code> = 2 (xem <code>pod-ndots2.yaml</code> bên dưới)</td><td>Tên <code>svc.namespace.svc</code> có thể thêm một lượt; chỉ đặt khi đã đo</td></tr>
<tr><td>Giảm số lần gọi</td><td>Dùng lại kết nối (keep-alive, pool) thay vì mở mới mỗi request. Với sinh viên Node.js: mỗi <code>fetch</code>/<code>http.get</code> mở kết nối mới sẽ gây một lượt phân giải DNS mới (<code>dns.lookup</code> của Node không tự cache), nên dùng <code>new http.Agent({ keepAlive: true })</code> để các request sau dùng lại kết nối đã có</td><td>Phải sửa ứng dụng; tên đổi IP thì kết nối cũ cần được đóng định kỳ</td></tr>
<tr><td>NodeLocal DNSCache</td><td>DaemonSet cache DNS trên từng node: pod hỏi bản cache cùng node, chỉ cache-miss mới lên CoreDNS; tránh DNAT và theo dõi kết nối cho truy vấn DNS</td><td>Thêm một thành phần phải vận hành, nâng cấp, giám sát (trang NodeLocal DNSCache)</td></tr>
</tbody></table>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: api-ndots2
  namespace: labflow
spec:
  dnsPolicy: ClusterFirst
  dnsConfig:
    options:
      - name: ndots
        value: "2"
  containers:
    - name: api
      image: node:22-alpine
      command: ["node", "-e", "setTimeout(()=&gt;{}, 3600000)"]</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> sau khi tạo Pod này, <code>kubectl -n labflow exec api-ndots2 -- cat /etc/resolv.conf</code> in dòng <code>options ndots:2</code> (theo ví dụ <code>dnsConfig</code> của trang "DNS for Services and Pods", mục <code>ndots</code> được ghi đè trong khi các dòng <code>nameserver</code> và <code>search</code> do chính sách ClusterFirst giữ nguyên). <strong>Đạt khi:</strong> pod <code>api-ndots2</code> có <code>ndots:2</code> còn pod thường vẫn <code>ndots:5</code>.</p></div>
<p>Phần cuối của bảng chạy thật ở trên là cache: hỏi cùng một tên hai lần cách nhau 1,2 giây, lần hai trúng cache nên không lên DNS công ty nữa và TTL giảm 30 → 29. Đây chính là hiện tượng "TTL đếm ngược trong cache" của bài Mạng cho dev 3.3 — chỉ khác là bây giờ <em>bạn</em> là người đặt trần.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghĩ truy vấn thừa chỉ làm chậm một chút nên bỏ qua.</strong> Mỗi lượt thừa là một gói UDP tới Service kube-dns, qua luật kube-proxy, tới Pod CoreDNS. Khi nhiều pod gọi nhiều tên ngoài (API bên thứ ba, R2, SMTP) mà không giữ kết nối, CoreDNS và bảng theo dõi kết nối của node là nơi chịu tải trước. Triệu chứng hay gặp: độ trễ DNS tăng không đều, vài request chậm hẳn khi gói bị rơi (trang NodeLocal DNSCache nhắc tới timeout lâu khi gói UDP rơi). Hãy <em>đo</em> số truy vấn bằng metrics của CoreDNS trước khi chỉnh ndots; nếu số đo cho thấy CoreDNS thật sự quá tải, cách chữa theo thứ tự (thêm replica, đặt requests/limits, autoscaler, rồi mới NodeLocal) nằm ở mục 11, còn kiểu sự cố "5 giây" do conntrack nằm ở mục 9C.</p></div>
<h3>8. Cây gỡ lỗi: từ "pod không tìm thấy tên" tới nguyên nhân</h3>
<p>Quy tắc vàng: đi theo <em>đường đi của truy vấn</em> (mục 3), kiểm từng chặng, dừng ở chặng đầu tiên hỏng. Đừng nhảy tới Corefile khi chưa chắc pod tới được CoreDNS.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn lỗi nói gì</div><div class="lz-nsub"><code>NXDOMAIN</code> = "không có tên này"; quá thời gian / "no servers could be reached" = không tới được máy chủ; <code>SERVFAIL</code> = CoreDNS tới được nhưng không trả lời nổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>cat /etc/resolv.conf</code> trong pod</div><div class="lz-nsub">nameserver có đúng địa chỉ kube-dns? search có đúng namespace? ndots bao nhiêu? Pod có <code>dnsPolicy</code> lạ (Default, hostNetwork) không?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>nslookup kubernetes.default</code> từ dnsutils</div><div class="lz-nsub">Tên chắc chắn tồn tại. Hỏng ở đây = vấn đề của DNS cụm, không phải của Service của bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pod CoreDNS có chạy không</div><div class="lz-nsub"><code>get pods -l k8s-app=kube-dns</code>, rồi <code>logs</code>: CrashLoopBackOff, lỗi Corefile, lỗi quyền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Service kube-dns có endpoint không</div><div class="lz-nsub"><code>get endpointslice -l kubernetes.io/service-name=kube-dns</code>. Rỗng = Service không chọn được Pod nào (xem bài 6.4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Gói UDP/TCP 53 có tới được không</div><div class="lz-nsub">NetworkPolicy chặn chiều ra? CNI/kube-proxy hỏng ở node đó? Thử từ pod ở node khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Tên trong cụm: Service/namespace đúng chưa</div><div class="lz-nsub">Service tồn tại, đúng namespace, đúng tên; ClusterRole <code>system:coredns</code> còn đủ quyền (thiếu ⇒ SERVFAIL).</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Tên ngoài cụm: thượng nguồn</div><div class="lz-nsub">Thượng nguồn của CoreDNS (theo <code>forward</code>) có trả lời không; có vòng lặp không; stub domain có tới được máy chủ đích không.</div></div></div>
</div>
<table><thead><tr><th>Triệu chứng</th><th>Nghĩ tới trước</th><th>Kiểm bằng</th></tr></thead><tbody>
<tr><td>MỌI tên đều quá thời gian</td><td>Pod không tới được kube-dns: NetworkPolicy chặn chiều ra, CNI, EndpointSlice rỗng, Pod CoreDNS chết</td><td><code>get endpointslice</code>, <code>get pods -n kube-system</code>, thử từ pod node khác</td></tr>
<tr><td><code>api</code> NXDOMAIN nhưng <code>api.labflow</code> ra</td><td>Khác namespace — tên trần chỉ hiểu trong namespace của pod</td><td><code>cat /etc/resolv.conf</code>, <code>get svc -A</code></td></tr>
<tr><td>Tên trong cụm ra, tên ngoài lỗi</td><td>Chặng <code>forward</code>: DNS của node, vòng lặp, tường lửa tới thượng nguồn</td><td>Log CoreDNS, <code>/etc/resolv.conf</code> trong Pod CoreDNS</td></tr>
<tr><td>SERVFAIL cho tên trong cụm</td><td>CoreDNS thiếu quyền list/watch (ClusterRole), hoặc không nói chuyện được với API</td><td><code>describe clusterrole system:coredns</code>, log CoreDNS</td></tr>
<tr><td>CoreDNS CrashLoopBackOff, log có <code>Loop … detected</code></td><td>Vòng lặp chuyển tiếp: thượng nguồn là loopback (<code>127.0.0.53</code> của systemd-resolved)</td><td>Mục 9A</td></tr>
<tr><td>Mới thêm default-deny egress, mọi pod mất DNS</td><td>Chính sách chặn luôn UDP/TCP 53 tới kube-dns</td><td>Mục 9B</td></tr>
<tr><td>Sửa ConfigMap mà không thấy tác dụng</td><td>Chưa tới hạn reload, Corefile lỗi (log báo, bản cũ vẫn chạy), hoặc đã bị đổi sau <code>kubeadm upgrade</code> (kubeadm không bảo đảm giữ nguyên Corefile của bạn)</td><td><code>logs</code> CoreDNS, so ConfigMap với Git</td></tr>
<tr><td>DNS chậm thất thường</td><td>Truy vấn thừa do ndots, A+AAAA, gói UDP rơi; CoreDNS quá tải</td><td>Mục 7 và 9C, metrics CoreDNS (cổng 9153); chữa quá tải: mục 11</td></tr>
</tbody></table>
<h3>9. Ba ca kinh điển — hai ca dựng lại bằng mô phỏng, một ca là sự cố có tài liệu công khai</h3>
<p>Ba ca dưới đây đều có trong tài liệu công khai: 9A và 9B trong tài liệu chính thức (trang plugin loop, trang "Debugging DNS Resolution", trang Network Policies); 9C là sự cố có issue công khai của dự án Kubernetes và được trang NodeLocal DNSCache nhắc tới. Bài này <strong>không</strong> kể tên công ty nào gặp sự cố DNS và không đưa số liệu thiệt hại, vì chưa kiểm được nguồn chính thống — chỉ nêu đúng những gì các trang đó ghi.</p>
<p><strong>9A. CoreDNS tự chuyển tiếp về chính nó.</strong> Trên nhiều bản Linux (Ubuntu là ví dụ trong tài liệu), <code>systemd-resolved</code> đặt <code>nameserver 127.0.0.53</code> vào <code>/etc/resolv.conf</code> của node. Kubelet đưa tệp đó cho Pod có <code>dnsPolicy: Default</code> — <em>kể cả Pod CoreDNS</em>. CoreDNS đọc nó làm danh sách thượng nguồn cho <code>forward . /etc/resolv.conf</code>, mà <code>127.0.0.53</code> trong mạng của Pod chính là... chính nó. Plugin <code>loop</code> phát hiện (gửi truy vấn thử tới chính mình, thấy quay lại) và <strong>dừng tiến trình</strong>; Kubernetes khởi động lại; lặp lại — Pod ở trạng thái CrashLoopBackOff. Lưu ý: kubeadm tự phát hiện <code>systemd-resolved</code> và chỉnh kubelet cho đúng (trang tài liệu nói vậy), nên ca này hay gặp trên cụm dựng tay hoặc sau khi ai đó đổi cấu hình node. Bạn có thể xem lại khái niệm stub resolver ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-1-giao-dien-cong-dns">Linux 9.1 — Mạng nhìn từ shell: giao diện, cổng và DNS</a> và dịch vụ systemd ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1 — systemd</a>.</p>
<p>Mô phỏng dưới đọc <code>Corefile.mac-dinh</code>, hai tệp <code>resolv.conf</code> mẫu của node và <code>kubelet-config.yaml</code>, rồi áp đúng quy tắc của trang plugin loop. Nó <strong>không</strong> chạy CoreDNS và không gửi truy vấn thử — chỉ kiểm có địa chỉ loopback trong thượng nguồn không (output giữ nguyên như chương trình in):</p>
<div class="out">MÔ PHỎNG (không phải CoreDNS/kubelet thật) — quy tắc theo trang plugin loop (coredns.io) và "Debugging DNS Resolution → Known issues" (kubernetes.io): địa chỉ loopback (127.0.0.1, ::1, 127.0.0.53) trong danh sách thượng nguồn ⇒ vòng lặp ⇒ CoreDNS thoát ⇒ CrashLoopBackOff.
BỎ QUA: không gửi truy vấn thử HINFO như plugin thật; chỉ kiểm địa chỉ trong tệp. Giả định kubelet cho pod (dnsPolicy Default, kể cả CoreDNS) đúng tệp resolv.conf mà cấu hình chỉ tới.

Corefile: forward . /etc/resolv.conf  ⇒ thượng nguồn = các dòng nameserver trong /etc/resolv.conf BÊN TRONG pod CoreDNS

A. kubelet đưa thẳng /etc/resolv.conf của node (Ubuntu + systemd-resolved)
  tệp node-resolv-systemd.conf: nameserver 127.0.0.53
  KẾT QUẢ: 127.0.0.53 là địa chỉ loopback ⇒ CoreDNS forward về chính nó ⇒ plugin loop phát hiện, CoreDNS thoát ⇒ pod CrashLoopBackOff

B. kubelet trỏ resolvConf tới tệp "thật" (/run/systemd/resolve/resolv.conf)
  tệp node-resolv-that.conf: nameserver 198.51.100.2
  KẾT QUẢ: không có loopback ⇒ không vòng lặp, CoreDNS chạy bình thường

đọc kubelet-config.yaml: resolvConf=/run/systemd/resolve/resolv.conf  (đây là trường để sửa gốc; sửa Corefile thành "forward . 8.8.8.8" chỉ cứu CoreDNS, các pod dnsPolicy Default khác vẫn hỏng — theo trang loop)</div>
<pre><code class="language-bash"># Triệu chứng: Pod CoreDNS khởi động lại liên tục
kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system logs &lt;tên-pod-coredns&gt; --previous
# Trên node: tệp nào đang được đưa cho pod?
ls -l /etc/resolv.conf
cat /etc/resolv.conf
cat /run/systemd/resolve/resolv.conf
grep resolvConf /var/lib/kubelet/config.yaml
# Sửa gốc: trỏ kubelet tới tệp "thật", khởi động lại kubelet, tạo lại Pod CoreDNS
sudo systemctl restart kubelet
kubectl -n kube-system delete pod -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> <code>logs --previous</code> của Pod vừa chết có dòng chứa <code>plugin/loop</code> và <code>Loop (...) detected for zone "."</code> kèm đường dẫn tới trang troubleshooting của plugin (trang plugin loop in đúng kiểu dòng này). <code>ls -l /etc/resolv.conf</code> thường là liên kết tới <code>../run/systemd/resolve/stub-resolv.conf</code> trên Ubuntu có <code>systemd-resolved</code>, nội dung có <code>nameserver 127.0.0.53</code>; còn tệp trong <code>/run/systemd/resolve/resolv.conf</code> liệt kê địa chỉ máy chủ DNS thật. Sau khi đặt <code>resolvConf</code> trong <code>/var/lib/kubelet/config.yaml</code> (đây là đường dẫn của kubeadm) và khởi động lại kubelet, các Pod CoreDNS mới (Deployment tạo lại) phải ở <code>Running</code>, <code>1/1</code>, và <code>RESTARTS</code> ngừng tăng. Lưu ý: tệp resolv.conf của một Pod được ghi lúc Pod được tạo, nên phải <em>tạo lại</em> Pod CoreDNS mới có tác dụng. <strong>Đạt khi:</strong> hai Pod CoreDNS <code>Running</code> liên tục quá vài phút và <code>nslookup storage.labflow.example</code> từ dnsutils trả địa chỉ (hoặc NXDOMAIN thật từ thượng nguồn, không phải timeout).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Chữa" bằng cách sửa Corefile thành <code>forward . 8.8.8.8</code> hoặc gỡ plugin <code>loop</code>.</strong> Trang plugin loop nói rõ: sửa Corefile chỉ cứu CoreDNS, còn kubelet vẫn đưa resolv.conf hỏng cho mọi Pod <code>dnsPolicy: Default</code> khác. Gỡ <code>loop</code> còn tệ hơn: vòng lặp thật sẽ ngốn CPU/bộ nhớ của node tới khi chết. Sửa gốc là <code>resolvConf</code> của kubelet.</p></div>
<p><strong>9B. Chính sách chặn chiều ra nuốt luôn DNS.</strong> Bài 6.2 đã nói: NetworkPolicy chỉ có tác dụng khi CNI thực thi nó. Giả sử CNI của bạn thực thi, và bạn đặt <code>default-deny-egress</code> cho namespace <code>labflow</code> để "khoá cửa ra". Từ giờ pod không gọi nổi cả kube-dns: tên Service, tên ngoài, đều quá thời gian — nhưng nếu bạn có thêm một chính sách cho phép gọi một pod cụ thể, <em>gọi thẳng IP</em> tới pod đó vẫn chạy, làm lỗi trông như lỗi DNS. Lối ra là một chính sách riêng cho phép UDP và TCP cổng 53 tới Pod kube-dns. Hai nhãn dễ sai: nhãn Pod CoreDNS là <code>k8s-app: kube-dns</code> (không phải <code>app: coredns</code>), và nhãn Namespace <code>kubernetes.io/metadata.name</code> được API server tự gắn.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-egress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes:
    - Egress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: labflow
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53</code></pre>
<div class="callout warn"><p><strong>Hai điều cần nhớ về <code>allow-dns</code>.</strong> (1) <strong>Nó chỉ mở DNS.</strong> <code>default-deny-egress</code> chặn <em>mọi</em> luồng ra của pod trong namespace — kể cả tới kube-apiserver (pod nào cần gọi API của cụm) và tới các pod/Service khác. Sau khi thêm <code>allow-dns</code>, tên đã phân giải được nhưng kết nối thật vẫn bị chặn; mỗi luồng còn lại (tới API server, tới <code>db</code>, tới Internet) phải được mở bằng một chính sách riêng. Triệu chứng dễ lẫn: <code>nslookup</code> chạy nhưng <code>curl</code> vẫn treo — lỗi đã chuyển từ DNS sang chính sách mạng. (2) <strong>Vì sao có cổng TCP 53 chứ không chỉ UDP.</strong> DNS dùng UDP cho phần lớn truy vấn, nhưng khi câu trả lời lớn hơn giới hạn UDP (truyền thống 512 byte; trang gỡ lỗi nhắc 512 byte khi nói về Alpine) thì máy chủ đánh dấu "bị cắt" và client hỏi lại bằng TCP. Chỉ mở UDP 53 thì các câu trả lời lớn (nhiều bản ghi, SRV của headless Service đông pod…) sẽ lỗi ngẫu nhiên — đúng loại lỗi khó thấy. Đó là lý do manifest có cả hai cổng.</p></div>
<p>Mô phỏng đọc <code>netpol-dns.yaml</code> và <code>netpol-sai.yaml</code> (bản dùng nhãn sai) rồi tự đánh giá "pod <code>app=api</code> có gọi được UDP 53 tới Pod kube-dns không" theo quy tắc của trang Network Policies. Nó không có CNI thật nên chỉ trả lời "đúng hay sai về nhãn và cổng" (output giữ nguyên như chương trình in):</p>
<div class="out">MÔ PHỎNG (không phải CNI thật) — quy tắc theo kubernetes.io "Network Policies": pod được chọn bởi policy có Egress thì mọi luồng ra bị chặn trừ khi một rule cho phép; trong một phần tử "to", namespaceSelector và podSelector là AND; các policy cộng dồn (union).
BỎ QUA: không có CNI thực thi (xem bài 6.2), không có ipBlock, không có kết nối thật; chỉ đánh giá nhãn + cổng.

đọc: NetworkPolicy/default-deny-egress ns=labflow
đọc: NetworkPolicy/allow-dns ns=labflow
đọc: NetworkPolicy/allow-dns-sai-nhan ns=labflow

pod app=api (labflow) → kube-dns UDP 53:
  0. không có policy nào                                          cho phép (không policy nào chọn pod này ⇒ mọi luồng ra được phép)
  1. chỉ default-deny-egress                                      CHẶN (có policy chọn pod, không rule nào khớp UDP 53 tới pod kube-dns)
  2. default-deny-egress + allow-dns                              cho phép (rule của allow-dns)
  3. default-deny-egress + allow-dns-sai-nhan (nhãn app=coredns)  CHẶN (có policy chọn pod, không rule nào khớp UDP 53 tới pod kube-dns)

ghi chú: nhãn pod CoreDNS là k8s-app=kube-dns (kubernetes.io, trang Debugging DNS Resolution); nhãn namespace kubernetes.io/metadata.name do kube-apiserver tự gắn.</div>
<pre><code class="language-bash">kubectl apply -f netpol-dns.yaml
# Phép thử trước/sau: hỏi từ một pod trong namespace labflow
kubectl -n labflow run dns-test --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --restart=Never --command -- sleep 3600
kubectl -n labflow exec dns-test -- nslookup kubernetes.default
kubectl -n labflow delete pod dns-test</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> khi chỉ có <code>default-deny-egress</code> (và CNI thực thi chính sách), lệnh <code>nslookup</code> không trả tên mà báo hết thời gian chờ / không tới được máy chủ. Sau khi <code>allow-dns</code> được áp, lệnh trả <code>kubernetes.default</code> với địa chỉ Service <code>kubernetes</code>. Nếu bạn dùng CNI không thực thi NetworkPolicy (Flannel thuần, xem bài 6.2) thì <em>cả hai</em> trường hợp đều chạy — điều đó không có nghĩa chính sách đúng. Pod <code>dns-test</code> chạy lệnh <code>sleep</code> nên giữ trạng thái <code>Running</code> đủ để bạn <code>exec</code>. <strong>Đạt khi:</strong> bạn thấy "không có DNS" khi thiếu <code>allow-dns</code> và "có DNS" khi có nó, trên CNI có thực thi chính sách.</p></div>
<p>Ba "vấn đề đã biết" nữa của trang gỡ lỗi (đọc đúng phần Known issues) đáng nhớ vì chúng làm DNS hỏng mà Corefile hoàn toàn đúng: (1) glibc chỉ dùng tối đa 3 dòng <code>nameserver</code> và Kubernetes cần một dòng, nên node đã có 3 DNS sẽ bị mất bớt; (2) ảnh nền Alpine phiên bản 3.17 trở về trước có thể phân giải sai vì thiếu cơ chế chuyển sang TCP cho câu trả lời lớn hơn 512 byte — nâng lên Alpine 3.18 trở lên; (3) danh sách <code>search</code> tối đa 32 đuôi và tổng độ dài 2048 ký tự, vượt thì Pod có thể kẹt. Với Cường dùng Node: nếu ảnh Docker của backend dựa trên <code>node:22-alpine</code>, hãy chắc phiên bản Alpine bên dưới đủ mới.</p>
<p><strong>9C. DNS thỉnh thoảng chậm đúng khoảng 5 giây (DNAT và conntrack).</strong> Khác 9A và 9B, ca này không do ai cấu hình sai: nó đến từ cách gói UDP tới được Service kube-dns. ClusterIP của kube-dns là địa chỉ ảo — luật kube-proxy (bài 6.1) đổi đích sang IP của một Pod CoreDNS bằng DNAT, và nhân Linux ghi mỗi luồng vào bảng theo dõi kết nối (conntrack). Trang "Using NodeLocal DNSCache" nói rằng bỏ qua DNAT và conntrack "giúp giảm <em>conntrack races</em>" và tránh để các mục UDP của DNS làm đầy bảng conntrack, và dẫn tới một issue công khai của dự án Kubernetes: <code>kubernetes/kubernetes#56903</code>, tiêu đề "DNS intermittent delays of 5s". Con số 5 giây khớp với mặc định của resolver (man <code>resolv.conf</code>: <code>timeout</code> mặc định 5 giây): một gói truy vấn bị rơi thì client chờ hết timeout rồi mới hỏi lại. Cũng theo trang NodeLocal, khi gói UDP rơi, timeout DNS thường kéo dài tới 30 giây (3 lần thử + 10 giây timeout). Triệu chứng điển hình: đa số truy vấn nhanh, thỉnh thoảng vài request chậm gần đúng 5 giây mà log CoreDNS không có lỗi nào (gói bị rơi ở node, chưa tới CoreDNS). Bài này không kể công ty nào gặp nó và không đưa số liệu thiệt hại — chỉ nêu những gì issue và trang NodeLocal ghi.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod gửi UDP tới ClusterIP</span><span class="lz-d">Resolver gửi truy vấn tới địa chỉ ảo của kube-dns (cổng 53/UDP).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">DNAT + conntrack</span><span class="lz-d">kube-proxy đổi đích sang IP một Pod CoreDNS; nhân ghi luồng vào bảng conntrack.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gói bị rơi (race)</span><span class="lz-d">Trong một số điều kiện cạnh tranh, một gói không được ghi/chuyển đúng — cơ chế chi tiết nằm trong issue #56903.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Client chờ timeout</span><span class="lz-d">Resolver đợi hết <code>timeout</code> (mặc định 5 giây) rồi mới hỏi lại: người dùng thấy request chậm đúng một nấc.</span></div>
</div>
<p>Cách phòng, theo trang NodeLocal DNSCache và mục 7 — nên làm theo thứ tự rẻ trước, đắt sau:</p>
<ol>
<li><strong>Giảm số truy vấn thừa</strong> (mục 7): dấu chấm cuối cho tên ngoài cụm, hạ <code>ndots</code> có đo, giữ kết nối. Ít gói đi qua DNAT thì ít cơ hội gặp race hơn — và không phải thêm thành phần nào.</li>
<li><strong>Nâng UDP lên TCP.</strong> Trang NodeLocal ghi: kết nối từ agent cache cục bộ tới CoreDNS có thể nâng lên TCP; mục conntrack của TCP bị xoá khi đóng kết nối, còn UDP phải chờ timeout (mặc định <code>nf_conntrack_udp_timeout</code> là 30 giây), và nâng lên TCP giảm độ trễ đuôi do gói UDP rơi. Đổi lại: thêm chi phí mở kết nối.</li>
<li><strong>NodeLocal DNSCache</strong>: DaemonSet cache trên từng node, pod hỏi bản cache cùng node nên truy vấn <em>không</em> qua DNAT/conntrack tới CoreDNS. Đổi lại: một thành phần nữa phải vận hành, nâng cấp, giám sát (mục 11).</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> bạn không tái hiện được ca này bằng một lệnh — nó phụ thuộc tải và nhân của node. Cách nhận ra: từ pod dnsutils chạy lặp <code>time nslookup kubernetes.default</code> vài trăm lần (vòng <code>for</code>) và đếm các lần chậm gần đúng 5 giây; cùng phép thử sau khi giảm truy vấn thừa hoặc bật NodeLocal DNSCache phải cho ít lần chậm hơn. <strong>Đạt khi:</strong> bạn giải thích được vì sao con số 5 giây xuất hiện (timeout của resolver), vì sao log CoreDNS trống (gói chưa tới), và nêu được ba cách phòng theo thứ tự rẻ → đắt.</p></div>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Docker Compose trên <em>một</em> VPS. Ở đó "tìm nhau theo tên" đã có sẵn dưới dạng đơn giản nhất: backend gọi PostgreSQL và Redis bằng tên dịch vụ trong mạng Compose; không có namespace, không có đuôi <code>svc.cluster.local</code>, không có <code>ndots</code> để chỉnh, không có Corefile để sửa. Tên công khai <code>cuongthai.com</code> nằm ở DNS của Cloudflare — việc của bài <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Mạng cho dev 3.3</a>. Cụm Kubernetes thêm một tầng giữa hai thứ đó: <em>danh bạ nội bộ</em> mà bạn tự vận hành, và nó có thể hỏng theo cách riêng của nó.</p>
<p>Khi nào mới đáng? Khi có <strong>nhiều namespace và nhiều đội dùng chung một cụm</strong>, hoặc khi pod phải gọi tên của một hệ thống DNS riêng của khách hàng (stub domain). Với một VPS và vài container, tên dịch vụ của Compose là đủ — đừng dựng cụm chỉ vì muốn có CoreDNS. Có một điểm tương đồng với sự cố thật ngày 18/08/2026 của cuongthai.com (ảnh backend dựng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng bảy phút — bài học "build xanh không có nghĩa là ảnh chạy được"): <em>"ConfigMap đã áp không có nghĩa là DNS đã chạy đúng"</em>. Cả hai chỉ yên tâm được bằng một phép thử chạy thật ngay sau thay đổi — ở đây là <code>nslookup</code> từ dnsutils, ở đó là smoke-test sau deploy.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Corefile nằm trong Git, không ai sửa tay trên cụm.</strong> Thay đổi đi qua review và change request; kèm một "phép thử DNS" (tên trong cụm, tên ngoài, từng stub domain) chạy sau mỗi lần áp.</li>
<li><strong>Nâng cấp cụm có bước "so với Git rồi thử DNS".</strong> Khi <code>kubeadm upgrade apply</code>, kubeadm chạy migration Corefile (thư viện <code>coredns/corefile-migration</code>): thường giữ phần tuỳ biến, nhưng <em>không bảo đảm</em> — Corefile có thể bị đổi, hoặc nâng cấp bị chặn do kiểm tra trước khi nâng cấp (<code>CoreDNSMigration</code>, <code>CoreDNSUnsupportedPlugins</code>) nếu có plugin không được hỗ trợ; còn sửa tay trên Deployment/Service của CoreDNS thì trang kubeadm-reconfigure ghi là sẽ mất. Vì vậy runbook nâng cấp (bài 3.2) ghi rõ: trước khi nâng cấp, kiểm Corefile của bạn chỉ dùng plugin phổ biến; sau khi nâng cấp luôn so ConfigMap <code>coredns</code> (và replica/resources của Deployment) với Git, áp lại nếu khác, rồi chạy phép thử DNS.</li>
<li><strong>Cảnh báo trên số đo của CoreDNS.</strong> CoreDNS mở metrics ở cổng 9153; đội vận hành gom bằng Prometheus (khoá observability-monitoring) và cảnh báo khi số Pod sẵn sàng giảm, khi tỉ lệ SERVFAIL tăng, khi độ trễ truy vấn tăng.</li>
<li><strong>Vận hành CoreDNS ở quy mô: đo trước, nhân bản trước, NodeLocal sau cùng.</strong> (1) <em>Đo</em>: metrics cổng 9153 (số truy vấn, độ trễ, SERVFAIL) cùng CPU/bộ nhớ của Pod CoreDNS. (2) <em>Tăng replica</em>: Deployment <code>coredns</code> (kubeadm thường đặt 2) — hoặc dùng <code>dns-autoscaler</code> (cluster-proportional-autoscaler, trang "Autoscale the DNS Service in a Cluster"), tính <code>replicas = max(ceil(cores ÷ coresPerReplica), ceil(nodes ÷ nodesPerReplica))</code> với mẫu <code>coresPerReplica 256</code>, <code>nodesPerReplica 16</code>, <code>min 1</code>; autoscaler này thường không có sẵn, kiểm bằng <code>kubectl -n kube-system get deploy</code>. (3) <em>Đặt <code>resources.requests</code> và <code>limits</code></em> cho container CoreDNS để scheduler dành chỗ và Pod không bị node đè (giá trị lấy từ số đo, không có con số chuẩn; limit bộ nhớ quá chặt có thể gây OOMKill khi cache đầy). (4) <em>Chỉ khi</em> đã làm đủ ba bước mà vẫn còn truy vấn thừa hoặc gói UDP rơi (mục 9C) mới tính NodeLocal DNSCache — vì nó là một thành phần nữa phải vận hành. Lưu ý như mọi sửa tay trên Deployment: để trong Git, vì kubeadm có thể không giữ nguyên sau nâng cấp.</li>
<li><strong>Stub domain là một yêu cầu mạng, không chỉ là cấu hình.</strong> Muốn pod hỏi được DNS của khách hàng, đội mạng phải mở đường UDP/TCP 53 từ node tới máy chủ đó và thống nhất địa chỉ IP (dùng IP cho đơn giản và dễ đoán: trang Kubernetes ghi tên miền đầy đủ không được hỗ trợ cho stub domain khi dịch từ cấu hình kube-dns, còn README plugin forward mới hơn cho phép tên máy nhưng chỉ phân giải lúc khởi động). Cụm tự host cho ngân hàng hoặc viễn thông thường có yêu cầu này.</li>
<li><strong>Quyền sửa <code>kube-system</code> rất hạn chế.</strong> Một dòng sai trong ConfigMap <code>coredns</code> có thể làm cả cụm mất tên; chỉ vài người có quyền, thay đổi khẩn cấp có cửa riêng được ghi lại.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và thường cài sẵn CoreDNS như một add-on; cách tuỳ biến Corefile phụ thuộc từng nhà cung cấp (đọc tài liệu của họ — bài này không khẳng định cách nào). Việc của đội bạn vẫn còn: phép thử DNS, NetworkPolicy cho phép cổng 53, ndots của ứng dụng, stub domain nếu cần.</li>
<li><strong>Intern DevOps tuần đầu:</strong> gần như chắc chắn gặp "pod không gọi được service". Việc đúng là <em>đọc và hỏi</em>: <code>kubectl exec</code> vào một pod thử, đọc <code>/etc/resolv.conf</code>, <code>nslookup</code> tên đầy đủ, kiểm namespace — rồi báo lại. Không ai giao cho thực tập sinh quyền sửa ConfigMap <code>coredns</code> của cụm khách hàng.</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Đề cương CKA hiện hành (v1.37) có mục Services &amp; Networking nhắc tới CoreDNS, chiếm 20% cùng các chủ đề mạng khác; ba tác vụ dưới là bài luyện tự soạn theo kiểu đề ngắn, thời gian gợi ý, lời giải bằng lệnh. Không phải đề thi bị lộ và không khẳng định "chắc chắn có trong đề".</p>
<p><strong>Tác vụ A — gợi ý 7 phút.</strong> Đồng đội đã soạn nháp <code>Corefile.hong</code> để thêm stub domain <code>corp.labflow.example</code> → <code>192.0.2.53</code> nhưng nó có lỗi. Tìm và sửa hết lỗi, rồi (trên cụm) áp vào CoreDNS và kiểm chứng.</p>
<pre><code class="language-bash">cd chay/cka-6-3-coredns
# 1. Bộ kiểm của bài (mô phỏng) liệt kê lỗi
node 06-de-thi.mjs Corefile.hong
# 2. Sửa trên bản sao rồi kiểm lại, lặp tới khi hết lỗi
cp Corefile.hong Corefile.cua-toi
node 06-de-thi.mjs Corefile.cua-toi
# 3. Trên cụm: áp, chờ reload, thử
kubectl create configmap coredns -n kube-system --from-file=Corefile=Corefile.cua-toi --dry-run=client -o yaml | kubectl apply -f -
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=5
kubectl exec -i -t dnsutils -- nslookup vault.corp.labflow.example</code></pre>
<p>Bộ kiểm tìm thấy ở <code>Corefile.hong</code> (chạy thật, ba lỗi và một khuyến nghị — nhớ đây là <em>đồ chơi của bài</em>, không phải công cụ có trên đề thi):</p>
<div class="out">  1. LỖI: khối server bắt đầu ở dòng 14 (corp.labflow.example:53) KHÔNG có dấu } đóng
  2. LỖI: plugin kubernetes ghi vùng "cluster.locl in-addr.arpa ip6.arpa" — thiếu cluster.local (gõ nhầm? clusterDomain của kubelet là cluster.local)
  3. LỖI: khối corp.labflow.example forward tới 192.0.2.35, khác địa chỉ 192.0.2.53 mà bạn truyền cho bộ kiểm (trên đề thật, địa chỉ này nằm trong đề bài — đọc kỹ từng chữ số)
  khuyến nghị 1: khối "." không có plugin loop — Corefile vẫn hợp lệ, chỉ mất lưới an toàn phát hiện vòng lặp chuyển tiếp (bản mặc định có loop)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> lần kiểm đầu in ba lỗi và một khuyến nghị như trên; sau khi sửa ba lỗi (thêm <code>}</code> cho khối stub domain, sửa <code>cluster.locl</code> thành <code>cluster.local</code>, đổi <code>192.0.2.35</code> thành <code>192.0.2.53</code>) thì bộ kiểm chỉ còn khuyến nghị về <code>loop</code> — thêm <code>loop</code> vào khối <code>.</code> để về đúng bản mặc định, rồi nó in "không phát hiện lỗi nào theo các quy tắc trên". Trên cụm: <code>apply</code> báo <code>configured</code> (có thể kèm cảnh báo annotation), log CoreDNS có dòng nạp lại không lỗi, và <code>nslookup vault.corp.labflow.example</code> chỉ trả về địa chỉ nếu máy chủ <code>192.0.2.53</code> thực sự tồn tại và tới được (đây là địa chỉ ví dụ trong dải tài liệu — trên cụm lab, thay bằng một máy chủ DNS thật của bạn, hoặc chấp nhận kết quả "không tới được máy chủ" như bằng chứng khối stub đã nhận tên). <strong>Đạt khi:</strong> bộ kiểm báo sạch và log reload không có lỗi.</p></div>
<div class="callout warn"><p><strong>Checker chỉ là đồ chơi của bài.</strong> Thiếu <code>loop</code> không làm Corefile sai — CoreDNS vẫn chạy, chỉ mất lưới an toàn phát hiện vòng lặp, nên bài gọi nó là <em>khuyến nghị</em>. Địa chỉ <code>192.0.2.53</code> bộ kiểm "yêu cầu" chỉ là tham số bạn truyền vào; trên đề thật địa chỉ và tên miền nằm trong đề bài, bạn phải tự đối chiếu. Và trên đề thật không có checker nào nói "thiếu loop" hay "thiếu dấu }": cách duy nhất để biết Corefile sai là <strong>tự đọc log</strong> — <code>kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20</code> sau khi áp, tìm dòng báo nạp lại thành công hay dòng lỗi (khi lỗi, bản cũ vẫn chạy), rồi <code>nslookup</code> từ dnsutils để chứng minh. Đọc ConfigMap bằng mắt (<code>get cm coredns -o yaml</code>) cũng là một phần của việc đó.</p></div>
<p><strong>Tác vụ B — gợi ý 8 phút.</strong> Namespace <code>labflow</code> vừa được đặt <code>default-deny-egress</code>; mọi pod ở đó báo không phân giải được tên. Cho phép DNS mà không mở thêm gì khác, rồi chứng minh.</p>
<pre><code class="language-bash"># 1. Xác nhận nhãn thật của Pod kube-dns và Namespace kube-system
kubectl -n kube-system get pods -l k8s-app=kube-dns --show-labels
kubectl get ns kube-system --show-labels
# 2. Áp chính sách cho phép UDP/TCP 53 tới Pod kube-dns
kubectl apply -f netpol-dns.yaml
# 3. Chứng minh từ một pod trong labflow (tạo lại pod thử như mục 9B)
kubectl -n labflow run dns-test --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --restart=Never --command -- sleep 3600
kubectl -n labflow exec dns-test -- nslookup kubernetes.default</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> bước 1 cho thấy Pod CoreDNS có nhãn <code>k8s-app=kube-dns</code> và Namespace <code>kube-system</code> có nhãn <code>kubernetes.io/metadata.name=kube-system</code> — chính là hai nhãn <code>allow-dns</code> chọn. Bước 3 (với pod <code>dns-test</code> tạo như mục 9B) từ "hết thời gian chờ" chuyển sang trả địa chỉ. <strong>Đạt khi:</strong> chỉ một thay đổi (policy <code>allow-dns</code>) làm kết quả đổi, và bạn nói được vì sao không cần sửa Corefile.</p></div>
<p><strong>Tác vụ C — gợi ý 6 phút.</strong> Hai Pod CoreDNS ở <code>CrashLoopBackOff</code> sau khi node được cài lại hệ điều hành. Tìm nguyên nhân gốc và sửa không đụng Corefile.</p>
<pre><code class="language-bash">kubectl -n kube-system logs &lt;tên-pod-coredns&gt; --previous | grep -i loop
cat /etc/resolv.conf
grep resolvConf /var/lib/kubelet/config.yaml
# sửa: đặt resolvConf: /run/systemd/resolve/resolv.conf trong /var/lib/kubelet/config.yaml
sudo systemctl restart kubelet
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system get pods -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm/máy ảo của bạn, cần thấy:</strong> dòng đầu in một dòng <code>plugin/loop … Loop … detected</code>; <code>/etc/resolv.conf</code> có <code>nameserver 127.0.0.53</code>; sau khi sửa và tạo lại Pod, hai Pod mới lên <code>Running</code> <code>1/1</code>. Mô phỏng ở mục 9A đã cho cùng kết luận từ các tệp mẫu. <strong>Đạt khi:</strong> <code>RESTARTS</code> của hai Pod mới giữ nguyên sau vài phút.</p></div>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "Pod của tôi gọi <code>db</code> không được, nhưng gọi <code>db.data</code> thì được. Vì sao?"</strong><br>
<em>Trả lời mẫu:</em> Tên không có namespace chỉ được hiểu trong namespace của chính pod, nhờ dòng <code>search</code> trong <code>/etc/resolv.conf</code> do kubelet ghi (<code>&lt;namespace&gt;.svc.cluster.local</code> đứng đầu). Service <code>db</code> nằm ở namespace <code>data</code> nên phải hỏi <code>db.data</code>. Cách kiểm: <code>kubectl exec</code> vào pod, <code>cat /etc/resolv.conf</code>, rồi <code>nslookup</code> cả hai tên.<br>
<em>Đào sâu:</em> "Ai ghi resolv.conf, và địa chỉ nameserver trong đó là gì?" (kubelet ghi lúc tạo pod; nameserver là ClusterIP của Service <code>kube-dns</code>, lấy từ <code>clusterDNS</code>).<br>
<em>Lỗi hay gặp:</em> nói "DNS của Kubernetes là toàn cục nên tên ngắn chạy ở mọi namespace".</li>
<li><strong>(1–2 năm) "<code>ndots:5</code> nghĩa là gì và gây hậu quả gì?"</strong><br>
<em>Trả lời mẫu:</em> Tên có ít hơn 5 dấu chấm được thử ghép lần lượt các đuôi trong <code>search</code> trước, tên nguyên bản thử sau cùng. Tên nội bộ kiểu <code>api.labflow.svc</code> nhờ vậy gọi được, nhưng tên ngoài như <code>api.example.com</code> (2 dấu chấm) bị thử qua nhiều đuôi trước khi tới tên thật — nhiều truy vấn NXDOMAIN thừa tới CoreDNS, thường nhân đôi vì hỏi cả A lẫn AAAA. Cách giảm: dấu chấm cuối, hạ <code>ndots</code> trong <code>dnsConfig</code> của pod (có đánh đổi), giữ kết nối, hoặc NodeLocal DNSCache.<br>
<em>Đào sâu:</em> "Vì sao viết hẳn <code>api.labflow.svc.cluster.local</code> vẫn bị thử đuôi?" (chỉ 4 dấu chấm &lt; 5).<br>
<em>Lỗi hay gặp:</em> nói "đặt ndots về 0 là xong" — bỏ qua việc tên nội bộ <code>svc.namespace</code> sẽ không ghép đuôi nữa.</li>
<li><strong>(2–3 năm) "Pod CoreDNS CrashLoopBackOff, log có <code>Loop detected</code>. Làm gì?"</strong><br>
<em>Trả lời mẫu:</em> <code>forward . /etc/resolv.conf</code> đang đọc tệp có địa chỉ loopback (thường <code>127.0.0.53</code> của systemd-resolved), nên CoreDNS chuyển tiếp về chính nó; plugin <code>loop</code> dừng tiến trình. Sửa gốc: đặt <code>resolvConf</code> của kubelet trỏ tới tệp "thật" (<code>/run/systemd/resolve/resolv.conf</code> với systemd-resolved), khởi động lại kubelet, rồi tạo lại Pod CoreDNS.<br>
<em>Đào sâu:</em> "Sao chỉ đổi Corefile thành <code>forward . 8.8.8.8</code> chưa đủ?" (các pod <code>dnsPolicy: Default</code> khác vẫn nhận resolv.conf hỏng).<br>
<em>Lỗi hay gặp:</em> gỡ plugin <code>loop</code> để "hết crash" — che lỗi, vòng lặp thật sẽ ăn tài nguyên node.</li>
<li><strong>(3+ năm) "Khách hàng có DNS nội bộ riêng cho <code>corp.example</code>, pod cần gọi các tên đó. Bạn thiết kế thế nào?"</strong><br>
<em>Trả lời mẫu:</em> Thêm một khối server cho vùng đó trong Corefile với <code>forward</code> tới (ít nhất hai) địa chỉ IP của DNS khách hàng, kèm <code>cache</code> và <code>errors</code>; Corefile nằm trong Git, áp qua change request; thống nhất với đội mạng về đường UDP/TCP 53 từ node; thử bằng pod dnsutils và đặt cảnh báo trên metrics CoreDNS; ghi vào runbook nâng cấp bước so ConfigMap với Git và áp lại nếu khác, vì kubeadm không bảo đảm giữ nguyên Corefile. Vùng này chỉ ảnh hưởng tên thuộc đuôi đó, không động tới <code>cluster.local</code>.<br>
<em>Đào sâu:</em> "DNS khách hàng chậm hoặc chết thì sao?" (chỉ tên đuôi đó bị ảnh hưởng; cache giảm tải; theo dõi độ trễ và lỗi; cân nhắc NodeLocal DNSCache).<br>
<em>Lỗi hay gặp:</em> sửa tay ConfigMap trên production không qua Git, và không so lại với Git, không thử lại sau nâng cấp cụm.</li>
</ol>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">Bài 6.4</a> — Service nhìn từ phía quản trị: khi EndpointSlice của <code>kube-dns</code> rỗng thì DNS cụm chết, và đó là bài học kế tiếp; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">bài 6.2</a> — CNI và NetworkPolicy (mục 9B); <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a> — kube-proxy đưa gói tới Pod CoreDNS.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">Bài 3.2</a> — kubeadm upgrade, và việc Corefile tuỳ chỉnh có thể bị đổi hoặc nâng cấp bị chặn do migration (luôn so với Git sau nâng cấp); <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">bài 1.5</a> — kubelet ghi resolv.conf cho pod; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">Lab chương 6</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">bài kiểm tra chương 6</a>.</li>
<li>Mạng nền: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-1-phan-giai">Mạng cho dev 3.1 — stub, recursive resolver, authoritative</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">bài 3.3 — TTL và cache</a>; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi có phương pháp 6.1 — tầng nào sai: DNS, TLS, proxy, ứng dụng</a>; <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log từ A đến Z 13.2 — đọc log Kubernetes</a>.</li>
<li>Sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">kubernetes 3.2 — DNS trong cụm</a> (bài đang soạn) phía ứng dụng, và khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (gom metrics CoreDNS bằng Prometheus).</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm của bạn, tạo pod <code>dnsutils</code> (mục 6) và chạy năm phép thử. Viết ra: <code>nameserver</code> trong resolv.conf của pod có trùng CLUSTER-IP của Service <code>kube-dns</code> không?</li>
<li>Chạy <code>node chay/cka-6-3-coredns/03-resolv-conf.mjs</code>. Mở <code>cum-dns.yaml</code>, thêm hai đuôi nữa vào <code>nodeSearch</code> (ví dụ <code>corp.example</code> và <code>dc1.corp.example</code>) rồi chạy lại: tên ngoài cụm mất bao nhiêu lượt với <code>ndots</code> 5? Hoàn nguyên tệp khi xong.</li>
<li>Tự tính (ghi rõ giả định): nếu backend mở 100 kết nối <em>mới</em> mỗi giây tới <code>storage.labflow.example</code> và mỗi tên được hỏi cả A lẫn AAAA, CoreDNS nhận bao nhiêu gói mỗi giây khi <code>ndots</code> 5, và bao nhiêu khi có dấu chấm cuối? (gợi ý: 100 × số tên thử × 2.)</li>
<li>Chạy <code>node chay/cka-6-3-coredns/06-de-thi.mjs Corefile.hong</code> rồi sửa bản sao cho tới khi bộ kiểm sạch (tác vụ A). Chạy <code>node chay/cka-6-3-coredns/02-mini-dns.mjs</code> và tìm cột cho biết tên nào bị hỏi lên DNS công ty.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được ba câu bằng số liệu của chính các lần chạy: (a) vì sao <code>api.labflow.svc.cluster.local</code> không có dấu chấm cuối vẫn cần 5 lượt, (b) con số ở bước 3, (c) khối <code>corp.labflow.example</code> khiến những tên nào đi tới DNS công ty.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CoreDNS (máy chủ DNS của cụm)</span><span class="v">Chương trình DNS chạy thành Pod trong <code>kube-system</code>, trả tên Service/Pod và chuyển tiếp tên ngoài.</span></div>
  <div class="kv"><span class="k">Corefile (tệp cấu hình CoreDNS)</span><span class="v">Gồm các khối server; mỗi khối có vùng, cổng và danh sách plugin; lưu trong ConfigMap <code>coredns</code>.</span></div>
  <div class="kv"><span class="k">Plugin (mô-đun)</span><span class="v">Một khối chức năng của CoreDNS như <code>kubernetes</code>, <code>forward</code>, <code>cache</code>, <code>loop</code>; thứ tự chạy cố định lúc biên dịch.</span></div>
  <div class="kv"><span class="k">Stub domain (miền con trỏ)</span><span class="v">Một khối server riêng chuyển tiếp một đuôi tên (vd <code>corp.labflow.example</code>) tới máy chủ DNS khác.</span></div>
  <div class="kv"><span class="k">search path + ndots (đuôi tìm kiếm + ngưỡng chấm)</span><span class="v">Cấu hình resolv.conf: tên ít hơn <em>ndots</em> dấu chấm được thử ghép từng đuôi trước.</span></div>
  <div class="kv"><span class="k">dnsPolicy / dnsConfig (chính sách / cấu hình DNS của pod)</span><span class="v">Chọn pod dùng DNS cụm hay của node, và ghi đè <code>ndots</code>, đuôi, máy chủ.</span></div>
  <div class="kv"><span class="k">NXDOMAIN / SERVFAIL (không có tên / máy chủ không trả lời nổi)</span><span class="v">Hai mã trả về khác nhau: tên không tồn tại, và CoreDNS hay thượng nguồn gặp lỗi.</span></div>
  <div class="kv"><span class="k">NodeLocal DNSCache (cache DNS trên từng node)</span><span class="v">DaemonSet làm bản cache gần pod, giảm tải cho CoreDNS và tránh DNAT/theo dõi kết nối cho truy vấn DNS.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>CoreDNS là add-on chạy thành Pod thường: kubelet ghi <code>nameserver</code> trỏ Service <code>kube-dns</code>, Corefile nằm trong ConfigMap <code>coredns</code>, và tên Service có dạng <code>&lt;svc&gt;.&lt;ns&gt;.svc.cluster.local</code>.</li>
<li>Corefile là các khối server; khối được chọn theo vùng khớp dài nhất, plugin chạy theo thứ tự cố định chứ không theo thứ tự dòng; <code>cache 30</code> chỉ là trần TTL.</li>
<li>Thêm stub domain = thêm một khối server với <code>forward</code>; đổi qua Git, đọc log reload (lỗi thì bản cũ vẫn chạy), thử bằng dnsutils, và sau <code>kubeadm upgrade</code> luôn so ConfigMap với Git (có thể bị đổi hoặc nâng cấp bị chặn do migration; kubeadm không bảo đảm giữ nguyên).</li>
<li><code>ndots:5</code> khiến tên ít hơn 5 dấu chấm bị ghép đuôi trước: tên ngoài cụm tốn nhiều lượt NXDOMAIN thừa, tên đầy đủ 4 chấm vẫn bị; chữa bằng dấu chấm cuối, hạ ndots có đo, giữ kết nối, NodeLocal DNSCache.</li>
<li>Gỡ lỗi đi theo đường truy vấn: lỗi nói gì → resolv.conf → <code>kubernetes.default</code> → Pod CoreDNS → EndpointSlice → NetworkPolicy/CNI → quyền → thượng nguồn.</li>
<li>Ba ca kinh điển: vòng lặp forward với <code>127.0.0.53</code> (sửa <code>resolvConf</code> của kubelet), default-deny egress chặn cổng 53 (mở UDP/TCP 53 tới <code>k8s-app=kube-dns</code>, các luồng khác mở riêng), và DNS chậm đúng 5 giây do DNAT/conntrack (giảm truy vấn thừa, TCP, NodeLocal). CoreDNS quá tải: đo, thêm replica, đặt requests/limits rồi mới NodeLocal.</li>
</ul>
<h3>📌 Nguồn học</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Customizing DNS Service (kubernetes.io)</span><span class="lc-sub">Corefile mặc định, giải thích từng plugin, ví dụ stub domain và upstream riêng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution (kubernetes.io)</span><span class="lc-sub">Pod dnsutils, các bước kiểm, plugin log, quyền của CoreDNS và danh sách vấn đề đã biết.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">DNS for Services and Pods (kubernetes.io)</span><span class="lc-sub">Các kiểu bản ghi, search path, dnsPolicy và dnsConfig.</span></span>
</a>
<a class="link-card" href="https://coredns.io/manual/toc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">CoreDNS manual</span><span class="lc-sub">Cách đọc Corefile, khối server và danh sách plugin chính thức.</span></span>
</a>
<a class="link-card" href="https://coredns.io/plugins/loop/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">CoreDNS — loop plugin</span><span class="lc-sub">Vì sao CoreDNS tự dừng khi chuyển tiếp về chính nó và cách chữa trên Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">NodeLocal DNSCache (kubernetes.io)</span><span class="lc-sub">Cache DNS trên từng node: động lực (tránh DNAT và conntrack, issue 5 giây), kiến trúc và đánh đổi.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Reconfiguring a kubeadm cluster (kubernetes.io)</span><span class="lc-sub">Phần "Applying CoreDNS configuration changes": sửa, khởi động lại; sửa tay Deployment/Service CoreDNS sẽ mất sau upgrade apply và phải áp lại.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật để đọc thêm về cách cụm hỏng.</span></span>
</a></div>
</div>
`,
    },
    {
      title: "6.4 — Services from the admin side: EndpointSlices, kube-proxy rules and why a Service has no endpoints|||6.4 — Service nhìn từ phía quản trị: EndpointSlice, luật kube-proxy và vì sao Service không có endpoint",
      slug: "cka-6-4-service-endpoint",
      type: "LESSON",
      isFreePreview: true,
      description: "Service nhìn từ phía quản trị: đọc EndpointSlice và ba điều kiện ready/serving/terminating, tìm vì sao Service không có endpoint (nhãn lệch, pod chưa Ready, sai namespace/cổng), theo một gói tin từ ClusterIP tới pod qua luật kube-proxy, và chọn externalTrafficPolicy cho NodePort.",
      // tiêu đề Gemini đề xuất (chưa dùng): 6.4 — Services for admins: EndpointSlices, kube-proxy, why no endpoints|||6.4 — Service cho quản trị: EndpointSlice, kube-proxy, vì sao không có endpoint
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Cluster networking</span>
<h2>A Service is only a promise — "I forward the call to whoever is on duty": the EndpointSlice is the duty list, and here is how to find out why that list is empty</h2>
<p class="lead">This lesson answers a question every administrator meets in the first week: "The Service has a proper address, the Pods are <em>Running</em>, so why does <code>curl</code> still fail?" After it you can read an EndpointSlice (the list of endpoints a Service points to), name the real cause of a Service with no endpoints in a few commands (label mismatch, Pod not Ready, wrong namespace, wrong port), follow one packet from a ClusterIP to a Pod through kube-proxy's rules, and pick the right <code>externalTrafficPolicy</code> for a NodePort Service.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-6-4-service-endpoint/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-6-4-service-endpoint/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">kubernetes 0.2 — The cluster architecture in one picture</a>: a cluster has a control plane and nodes; a Service gives a group of Pods one stable address and picks Pods by <em>label</em>. How to write a Service at application level will be covered properly in lesson 3.1 of the kubernetes course (in progress), so this lesson recalls only what you need. From <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a>: a ClusterIP is a virtual address and kube-proxy turns it into iptables/IPVS/nftables rules — those three modes are <strong>not re-taught here</strong>. From <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">lesson 6.3</a>: a Service's name is turned into the ClusterIP by CoreDNS. This lesson lives in the part <em>between</em> those two: the ClusterIP knows which Pods to reach thanks to the EndpointSlice, and when that list is empty everything in front of it can be correct and still fail.</p></div>
<h3>1. An analogy: a department's switchboard number, and the list of people currently at their desks</h3>
<p>Recall this course's building: every Pod is a room, and rooms keep moving. <strong>A Service is a department's switchboard number</strong> ("Sales: dial 100"): the number does not change when staff move desks. But a switchboard number is useful only when <strong>someone is on duty</strong> to forward the call to. The list of people on duty is the <strong>EndpointSlice</strong>. The person who updates that list is a "floor supervisor" inside kube-controller-manager (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>); the person who reads the list and edits the <em>call-forwarding table</em> on each floor is <strong>kube-proxy</strong> (one per node).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Selector (label query)</span><span class="v">The sentence "forward the call to everyone wearing a badge with exactly this line" — a Service picks Pods by label, not by name. One wrong character and nobody is picked.</span></div>
  <div class="kv"><span class="k">Ready</span><span class="v">The person is at the desk and can pick up. A Pod that is Running but not Ready is like someone who has entered the building but not yet reached the desk: has a badge, takes no calls.</span></div>
  <div class="kv"><span class="k">EndpointSlice</span><span class="v">The duty list, one line per IP:port with a flag "can pick up / away from desk". By default one slice holds at most 100 lines.</span></div>
  <div class="kv"><span class="k">kube-proxy</span><span class="v">The person who edits the call-forwarding table on each floor (node). It does not sit in the middle of the call; it only edits the table, and the kernel forwards the call.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pods + Service</span><span class="lz-d">You declare a Service (with a selector) and Pods carrying labels. Nobody writes the endpoint list by hand.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">EndpointSlice controller</span><span class="lz-d">Runs inside kube-controller-manager: watches Services and Pods, writes EndpointSlices through kube-apiserver into etcd.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kube-proxy on every node</span><span class="lz-d">Watches EndpointSlices; each change edits the nat rules on its own node.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Kernel forwards the packet</span><span class="lz-d">A packet to ClusterIP:port gets its destination rewritten (DNAT) to the IP of one Pod on the list.</span></div>
</div>
<h3>2. EndpointSlice: reading each field, and the three conditions of an endpoint</h3>
<p>The controller creates an EndpointSlice automatically for <em>every Service that has a selector</em>. A slice groups endpoints with the same address family, protocol, port and Service. The file below (<code>endpointslice-mau.yaml</code>, shaped after the EndpointSlices documentation page and filled with <code>labflow-api</code> data) shows the important fields. You will rarely write one by hand — but you must be able to read one.</p>
<pre><code class="language-yaml"># Dạng EndpointSlice theo trang EndpointSlices (kubernetes.io), điền dữ liệu của labflow-api. Tên thật có hậu tố ngẫu nhiên.
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: labflow-api-abcde
  namespace: labflow
  labels:
    kubernetes.io/service-name: labflow-api
    endpointslice.kubernetes.io/managed-by: endpointslice-controller.k8s.io
addressType: IPv4
ports:
  - name: http
    protocol: TCP
    port: 3000
endpoints:
  - addresses: ["10.244.1.5"]
    conditions: { ready: true, serving: true, terminating: false }
    nodeName: w1
    targetRef: { kind: Pod, name: labflow-api-1, namespace: labflow }
  - addresses: ["10.244.2.8"]
    conditions: { ready: false, serving: false, terminating: false }
    nodeName: w2
    targetRef: { kind: Pod, name: labflow-api-3, namespace: labflow }</code></pre>
<table><thead><tr><th>Field</th><th>Meaning</th><th>Why an administrator cares</th></tr></thead><tbody>
<tr><td><code>kubernetes.io/service-name</code> (label)</td><td>Which Service this slice belongs to</td><td>Search command: <code>kubectl get endpointslices -l kubernetes.io/service-name=labflow-api</code></td></tr>
<tr><td><code>managed-by</code> (label)</td><td>Who manages the slice; the default controller writes <code>endpointslice-controller.k8s.io</code></td><td>Slices managed by other tools (service meshes…) carry another value — do not hand-edit</td></tr>
<tr><td><code>addressType</code></td><td>IPv4 or IPv6</td><td>A dual-family Service has at least two slices</td></tr>
<tr><td><code>ports</code></td><td>The <em>Pod's</em> port (targetPort resolved to a number)</td><td>A mistake here = connections to a port the app does not listen on</td></tr>
<tr><td><code>endpoints[].addresses</code></td><td>The Pod's IP</td><td>Compare with <code>kubectl get pod -o wide</code></td></tr>
<tr><td><code>endpoints[].conditions</code></td><td><code>ready</code>, <code>serving</code>, <code>terminating</code></td><td>Decides whether kube-proxy uses this endpoint (table below)</td></tr>
<tr><td><code>nodeName</code></td><td>Which node the Pod runs on</td><td>Needed for <code>externalTrafficPolicy: Local</code> (section 5)</td></tr>
</tbody></table>
<p>The three conditions (per the EndpointSlices page; <code>serving</code> and <code>terminating</code> have been stable since Kubernetes 1.26):</p>
<table><thead><tr><th>Condition</th><th>Meaning</th><th>When it is true</th></tr></thead><tbody>
<tr><td><code>serving</code></td><td>The endpoint can currently answer</td><td>For a Pod: the Pod's Ready condition is True</td></tr>
<tr><td><code>terminating</code></td><td>The endpoint is being removed</td><td>The Pod just received a delete request (it has a <code>deletionTimestamp</code>) — usually before the containers exit</td></tr>
<tr><td><code>ready</code></td><td>Shortcut for "serving and not terminating"</td><td>Always true when the Service sets <code>publishNotReadyAddresses: true</code></td></tr>
</tbody></table>
<p>The usage rule, from the same page: kube-proxy <strong>normally ignores terminating endpoints</strong>, but if <em>every</em> remaining endpoint is both serving and terminating it still sends traffic there — so a rolling update does not drop traffic. The simulation below is a reduced version of the controller: it reads <code>cum.yaml</code> (10 sample Pods) and <code>services.yaml</code> (5 Services) and computes EndpointSlices by exactly those rules. Look closely at <code>labflow-api</code>: five Pods share the label, yet only three endpoints are used.</p>
<pre><code class="language-bash"># simulation reading the lesson's sample YAML (runs on your machine, Node 22+)
node chay/cka-6-4-service-endpoint/01-endpointslice.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang EndpointSlices (kubernetes.io/docs/concepts/services-networking/endpoint-slices/)
BỎ QUA: tách slice theo 100 endpoint, IPv6, topology hints, thời gian trễ của bộ điều khiển. Dữ liệu pod là mẫu viết tay trong cum.yaml.

Service labflow/labflow-api  clusterIP=10.96.40.10  selector={"app":"labflow-api"}
  cổng 80 → targetPort 3000  (5 endpoint trong slice)
    10.244.1.5:3000  node=w1  pod=labflow-api-1  ready=true serving=true terminating=false
    10.244.2.7:3000  node=w2  pod=labflow-api-2  ready=true serving=true terminating=false
    10.244.2.8:3000  node=w2  pod=labflow-api-3  ready=false serving=false terminating=false
    10.244.1.9:3000  node=w1  pod=labflow-api-4  ready=false serving=true terminating=true
    10.244.1.13:3000  node=w1  pod=labflow-api-5  ready=true serving=true terminating=false
  → kube-proxy sẽ dùng: 10.244.1.5:3000, 10.244.2.7:3000, 10.244.1.13:3000

Service labflow/labflow-web  clusterIP=10.96.40.11  selector={"app":"labflow-web"}
  cổng 80 → targetPort 8080  (0 endpoint trong slice)
    ENDPOINTS: &lt;none&gt;
  → kube-proxy sẽ dùng: (không endpoint nào — Service này không nhận được kết nối)

Service labflow/labflow-cache  clusterIP=10.96.40.12  selector={"app":"labflow-cache"}
  cổng 6379 → targetPort 6379  (1 endpoint trong slice)
    10.244.2.10:6379  node=w2  pod=labflow-cache-1  ready=false serving=false terminating=false
  → kube-proxy sẽ dùng: (không endpoint nào — Service này không nhận được kết nối)

Service labflow/labflow-report  clusterIP=10.96.40.13  selector={"app":"labflow-report"}
  cổng 80 → targetPort 4000  (0 endpoint trong slice)
    ENDPOINTS: &lt;none&gt;
  → kube-proxy sẽ dùng: (không endpoint nào — Service này không nhận được kết nối)

Service labflow/labflow-admin  clusterIP=10.96.40.14  selector={"app":"labflow-admin"}
  cổng 80 → targetPort 8080  (1 endpoint trong slice)
    10.244.1.12:8080  node=w1  pod=labflow-admin-1  ready=true serving=true terminating=false
  → kube-proxy sẽ dùng: 10.244.1.12:8080
</div>
<div class="callout ok"><p>Reading the result: <code>labflow-api-3</code> has <code>serving=false</code> (Pod not Ready) so <code>ready=false</code>; <code>labflow-api-4</code> has <code>serving=true</code> but <code>terminating=true</code> (being deleted) so it is also <code>ready=false</code>. Both <strong>stay in the slice</strong> — the slice is an honest record of the Pods, and the conditions decide whether each is used. <code>labflow-web</code>, by contrast, has a completely empty slice: no Pod was selected. Two different failures, two different cures — parts 3 and 4 take them one by one.</p></div>
<div class="callout warn"><p><strong>The old API — do not use it for new work:</strong> <code>Endpoints</code> (plural, no "Slice") is the previous-generation API. Per the documentation it has been <em>deprecated</em> since Kubernetes 1.33: no dual-stack support, missing information for newer features such as <code>trafficDistribution</code>, and it truncates the list when it gets too long (about 1000 endpoints). When an old exercise tells you to run <code>kubectl get endpoints</code>, switch to <code>kubectl get endpointslices</code>.</p></div>
<div class="callout ok"><p><strong>Two Service variants — they change how the slice is used.</strong></p><ul>
<li><strong>Headless Service</strong> (<code>clusterIP: None</code>): there is no ClusterIP, so <em>no kube-proxy rule</em> exists for it and there is no DNAT step. The EndpointSlice is still created as usual, but here the slice is used <em>directly</em>: CoreDNS reads the slice and returns the IPs of the Ready Pods straight in the DNS answer, and the client picks one IP itself. Common with StatefulSets, where each Pod needs its own DNS name (<code>pod-0.service-name.ns.svc</code>). Not-Ready Pods are left out of the answer unless the Service sets <code>publishNotReadyAddresses: true</code>. Recognise it by the CLUSTER-IP column showing <code>None</code> in <code>kubectl get svc</code>.</li>
<li><strong><code>sessionAffinity: ClientIP</code></strong> (the default is <code>None</code>): kube-proxy remembers "source IP → backend", so connections from the same IP within <code>sessionAffinityConfig.clientIP.timeoutSeconds</code> (default 10800 seconds, i.e. 3 hours) go to the same Pod; the "choose a backend" step of section 4 is replaced by a lookup of that record. Consequence: load can skew, and if a load balancer/NAT sits between the clients and kube-proxy, all clients may look like one IP and pile onto one Pod.</li>
</ul></div>
<h3>3. Why a Service has no endpoints: a question tree, top to bottom</h3>
<p>Do not guess. There is exactly one order of questions, from nearest the Service to farthest, and each answer takes <strong>one command</strong>. This is the official "Debug Services" page, reduced to the "does the Service have endpoints" part.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">See the whole picture with one command</div><div class="lz-nsub"><code>kubectl -n NS describe svc X</code> shows at once the <code>Selector:</code>, <code>Port</code>/<code>TargetPort</code>, <code>Endpoints:</code> (empty or IP:port) and <code>Events:</code>. It is the fastest command in the exam room: empty <code>Endpoints:</code> ⇒ continue with the steps below; IPs present but still broken ⇒ compare <code>TargetPort</code> with the app's port (part 3.3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the Service have a selector?</div><div class="lz-nsub">Empty selector ⇒ the controller creates no slice (the Service manages endpoints itself, used for services outside the cluster). Command: <code>kubectl get svc X -o jsonpath='{.spec.selector}'</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Which Pods does the selector match?</div><div class="lz-nsub">Take exactly that key=value pair and look for Pods in the SAME namespace: <code>kubectl get pods -l key=value</code>. Zero matches ⇒ part 3.1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Are the matching Pods Ready?</div><div class="lz-nsub">The READY column of <code>kubectl get pods</code>, or the conditions in <code>describe pod</code>. Not Ready ⇒ part 3.2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What does the slice say?</div><div class="lz-nsub"><code>kubectl get endpointslices -l kubernetes.io/service-name=X</code>: is the ENDPOINTS column <code>&lt;none&gt;</code> or does it show IP:port? IPs present but still broken ⇒ part 3.3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Only now kube-proxy and the network</div><div class="lz-nsub">Only when the slice is right is it worth opening the rules on the node (section 4) or suspecting the CNI/NetworkPolicy (lesson 6.2).</div></div></div>
</div>
<p><strong>An exam shortcut — <code>kubectl expose</code>.</strong> Instead of typing the selector yourself (and mistyping it), let kubectl take the selector from the Deployment itself: <code>kubectl -n labflow expose deploy labflow-api --name=labflow-api --port=80 --target-port=3000</code> (add <code>--type=NodePort</code> if needed; add <code>--dry-run=client -o yaml</code> to only get the YAML skeleton). <code>--port</code> is the Service's port, <code>--target-port</code> is the container's port; the Service's selector is copied from the Deployment's <code>spec.selector</code>, so it is <em>sure to match</em> the Pods it manages. The command must read the Deployment from the cluster, so the authoring machine (no cluster) has not run it; try it in section 6.</p>
<h3>3.1 Selector does not match the labels: the most common error, in four shapes</h3>
<p>A Service's selector is a map of labels. A Pod is selected when <strong>every</strong> key=value pair in the selector is present exactly on the Pod, and the Pod is in the <strong>same namespace</strong> as the Service. That yields four shapes of error: (a) a typo in the value; (b) the right value under a different <em>key</em> — classic when an app moves to a Helm chart that uses the standard label <code>app.kubernetes.io/name</code> while the old Service still selects <code>app</code>; (c) Pods in another namespace; (d) the label set on the Deployment's <code>metadata</code> instead of <code>spec.template.metadata</code> — the Pods it creates never carry that label. The simulation <code>02-chan-doan.mjs</code> runs the question tree on 5 sample Services:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/02-chan-doan.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Debug Services" (kubernetes.io/docs/tasks/debug/debug-application/debug-service/) và trang EndpointSlices
BỎ QUA: mọi thứ ngoài nhãn/namespace/điều kiện Ready (DNS, kube-proxy, mạng, ứng dụng). Cây này chỉ trả lời phần "Service có endpoint không".

[labflow/labflow-api]
  1. selector khớp 5 pod: OK
  2. 3/5 endpoint ready: OK
  3. targetPort trùng containerPort khai báo: OK

[labflow/labflow-web]
  1. selector {"app":"labflow-web"} khớp 0 pod trong namespace labflow  ← DỪNG Ở ĐÂY
     gợi ý: pod labflow-web-1, labflow-web-2 mang cùng GIÁ TRỊ nhưng khác KHÓA nhãn: {"app.kubernetes.io/name":"labflow-web"}

[labflow/labflow-cache]
  1. selector khớp 1 pod: OK
  2. nhưng 0/1 endpoint ready  ← DỪNG Ở ĐÂY
     labflow-cache-1: serving=false (pod chưa Ready: xem readiness probe, &#96;kubectl describe pod&#96;)

[labflow/labflow-report]
  1. selector {"app":"labflow-report"} khớp 0 pod trong namespace labflow  ← DỪNG Ở ĐÂY
     gợi ý: có 1 pod khớp nhãn nhưng ở namespace staging (Service chỉ chọn pod CÙNG namespace)

[labflow/labflow-admin]
  1. selector khớp 1 pod: OK
  2. 1/1 endpoint ready: OK
  3. CẢNH BÁO: targetPort 8080 không nằm trong containerPort của pod (3000). containerPort chỉ là thông tin; slice vẫn có endpoint, kết nối sẽ tới cổng 8080 — ứng dụng có nghe ở đó không?
</div>
<p>Three "selectors" get confused with each other, and only <em>one</em> of the three may be edited freely: <code>Deployment.spec.selector</code> (chooses the ReplicaSets/Pods the Deployment manages; <strong>immutable</strong> after creation), the labels in <code>spec.template.metadata.labels</code> (labels stamped on new Pods; must contain the Deployment's selector) and <code>Service.spec.selector</code> (chooses Pods to receive traffic; changeable any time). kubectl generates the standard shape for you — run for real with the kubectl client (no cluster needed), then read back with js-yaml:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/06-kubectl-sinh.mjs</code></pre>
<div class="out">kubectl client: Client Version: v1.34.1
$ kubectl create deployment labflow-api --image=nginx:1.27 --replicas=3 --port=3000 -n labflow --dry-run=client -o yaml  &gt; deploy.generated.yaml
$ kubectl create service clusterip labflow-api --tcp=80:3000 -n labflow --dry-run=client -o yaml  &gt; svc-clusterip.generated.yaml
$ kubectl create service nodeport labflow-api --tcp=80:3000 --node-port=30080 -n labflow --dry-run=client -o yaml  &gt; svc-nodeport.generated.yaml

--- Service sinh ra (ClusterIP), phần spec ---
spec:
  ports:
    - name: 80-3000
      port: 80
      protocol: TCP
      targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP

--- Nhãn trong pod template của Deployment ---
app: labflow-api

selector của Service khớp nhãn pod template? true

Sau khi đổi nhãn pod sang chuẩn app.kubernetes.io/name (như khi chuyển sang Helm chart) mà QUÊN sửa Service:
selector của Service {"app":"labflow-api"} khớp nhãn pod {"app.kubernetes.io/name":"labflow-api"}? false

Các tệp YAML đã đọc lại được:
  deploy.generated.yaml: Deployment/labflow-api
  svc-clusterip.generated.yaml: Service/labflow-api
  svc-nodeport.generated.yaml: Service/labflow-api</div>
<div class="callout ok"><p>The kubectl version printed on the first line belongs to the <em>authoring machine</em> (client v1.34.1); yours may differ. The files <code>deploy.generated.yaml</code>, <code>svc-clusterip.generated.yaml</code> and <code>svc-nodeport.generated.yaml</code> sit in <code>chay/cka-6-4-service-endpoint/</code> for you to open.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — labelling Pods by hand "to make it work", then forgetting.</strong> <code>kubectl label pod …</code> makes endpoints appear at once, so it looks fixed. But Pods created by a Deployment are replaced at the next update by new Pods built from the <em>template</em> — without your hand-added label, and the Service goes empty exactly during a deploy. Fix it at the source: either <code>Service.spec.selector</code> or the labels in the Pod template (accepting that Pods get recreated).</p></div>
<p>When you cure it by editing the Service's selector there is a small trap in how you "patch": kubectl patch merges maps by default rather than replacing the whole map. The simulation <code>07-de-thi.mjs</code> applies the JSON Merge Patch rule (RFC 7386, a <code>null</code> value means delete the key) to the broken Service; it also doubles as the checker for the exam-style task in section 10:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/07-de-thi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang EndpointSlices; phần merge patch theo RFC 7386 (JSON Merge Patch)
BỎ QUA: bộ điều khiển Deployment/ReplicaSet thật (pod sinh ra ở đây được giả định Ready), thời gian chờ. Pod suy ra từ Deployment trong de-thi/.

Trước khi sửa: selector {"app":"labflow-api"} → 0 endpoint
Sau khi sửa  : selector {"app.kubernetes.io/name":"labflow-api"} → 3 endpoint

vá chỉ THÊM khóa mới  → selector {"app":"labflow-api","app.kubernetes.io/name":"labflow-api"} → 0 endpoint  (khóa cũ app=labflow-api vẫn còn, không pod nào có)
vá có app: null       → selector {"app.kubernetes.io/name":"labflow-api"} → 3 endpoint

THẬT (kubectl client, --local): kubectl set selector … app.kubernetes.io/name=labflow-api → selector {"app.kubernetes.io/name":"labflow-api"} → 3 endpoint  (khóa cũ app đã bị ghi đè)</div>
<p>Practical conclusion — <strong>one main way</strong>: to <em>change</em> the selector (not just add to it), use <code>kubectl patch</code> with the old key set to <code>null</code>: <code>kubectl -n labflow patch svc labflow-api -p '{"spec":{"selector":{"app":null,"app.kubernetes.io/name":"labflow-api"}}}'</code> — this is also the solution in sections 6 and 10, and the last lines of <code>07-de-thi.mjs</code> above show that forgetting the <code>null</code> still leaves 0 endpoints. Two other ways if you prefer: edit the YAML in Git and <code>kubectl apply</code>; or <code>kubectl set selector</code> (an alternative — the command overwrites the old selector, and the final "THẬT" line of <code>07-de-thi.mjs</code> runs it with the kubectl client v1.34.1 and <code>--local</code> and sees it accept the prefixed key <code>app.kubernetes.io/name</code>; but it has not been checked on a real cluster, so the lesson picks <code>patch</code>).</p>
<h3>3.2 A Pod that is Running but not Ready: being in the building does not mean picking up the phone</h3>
<p>A Pod can be <em>Running</em> (the container has started) yet <strong>not Ready</strong>. Readiness is decided by the <strong>readiness probe</strong> (kubelet asks the app "can you take work yet?") and it is entirely different from the <em>liveness probe</em> (asks "are you still alive?"; a wrong answer makes the container restart). Not Ready ⇒ <code>serving=false</code> ⇒ removed from the rules. This is the mechanism working, not a bug: a Node app that is running migrations, warming a cache or <em>has lost its PostgreSQL connection</em> should not receive customers.</p>
<p>The demo below uses a <strong>real Node server</strong> (<code>node:http</code>, port 21040, closes itself) whose <code>/healthz</code> is always 200 and whose <code>/readyz</code> returns 503 for the first 4 requests, then 200. A simulated kubelet prober (<code>failureThreshold: 3</code>: three failures in a row before declaring not Ready) flips a Pod's Ready condition, and the simulated EndpointSlice reacts. The HTTP part is real; the kubelet and the slice are simulated; "PostgreSQL died" is a flag inside the program.</p>
<pre><code class="language-javascript">// the part of the demo server worth reading: /readyz is NOT /healthz
if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
if (req.url === '/readyz') {
  state.requests++;
  const warming = state.requests &lt;= 4;   // running migrations / warming the cache
  const ok = !warming &amp;&amp; state.dbUp;     // the critical dependency (PostgreSQL) must be alive
  res.writeHead(ok ? 200 : 503); return res.end(warming ? 'warming-up' : state.dbUp ? 'ready' : 'db-down');
}</code></pre>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/05-readyz.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Configure Liveness, Readiness and Startup Probes" và trang EndpointSlices; server HTTP là THẬT, kubelet và EndpointSlice là MÔ PHỎNG
BỎ QUA: kubelet thật (chu kỳ periodSeconds, timeoutSeconds, initialDelaySeconds), độ trễ truyền tin tới bộ điều khiển. Thăm dò theo SỐ LẦN (không theo giờ) để output ổn định; failureThreshold=3, successThreshold=1. Một lần chạy.

khởi đầu: slice: 10.244.1.20:3000 ready=false | kube-proxy dùng 0 endpoint
probe # 1: GET /readyz → 503 warming-up
probe # 2: GET /readyz → 503 warming-up
probe # 3: GET /readyz → 503 warming-up
probe # 4: GET /readyz → 503 warming-up
probe # 5: GET /readyz → 200 ready → Pod chuyển Ready=True
           slice: 10.244.1.20:3000 ready=true | kube-proxy dùng 1 endpoint
probe # 6: GET /readyz → 200 ready
probe # 7: GET /readyz → 200 ready
  &gt;&gt;&gt; (đổi cờ) PostgreSQL "chết": /readyz sẽ trả 503
probe # 8: GET /readyz → 503 db-down (hỏng lần 1/3, vẫn Ready)
probe # 9: GET /readyz → 503 db-down (hỏng lần 2/3, vẫn Ready)
probe #10: GET /readyz → 503 db-down → 3 lần hỏng liên tiếp: Pod chuyển Ready=False
           slice: 10.244.1.20:3000 ready=false | kube-proxy dùng 0 endpoint
  &gt;&gt;&gt; (đổi cờ) PostgreSQL sống lại
probe #11: GET /readyz → 200 ready → Pod chuyển Ready=True
           slice: 10.244.1.20:3000 ready=true | kube-proxy dùng 1 endpoint

/healthz (liveness) suốt thời gian đó vẫn: 200 — container KHÔNG bị khởi động lại, chỉ bị rút khỏi danh sách endpoint.
server đã đóng</div>
<div class="callout ok"><p>Three things to see: (1) the Pod enters the usable list <em>only</em> after the first 200; (2) when the dependency is lost the Pod is removed from the slice after exactly 3 failures and is <strong>not</strong> restarted — <code>/healthz</code> still returns 200; (3) there is a delay between the app failing and the rules changing (here 3 probes; on a real cluster it is <code>periodSeconds</code> × <code>failureThreshold</code> plus propagation to kube-proxy). Times are not printed because probes are counted, not timed; on your machine you will see the same sequence of lines.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — readiness that checks shared dependencies — one PostgreSQL blip empties the whole Service.</strong> If the <code>/readyz</code> of EVERY replica runs <code>SELECT 1</code> against the same PostgreSQL, then when the database blips <em>all</em> Pods go not Ready at the same moment: the endpoint list is empty and every request is refused — even routes that need no database. A commonly used rule: readiness answers only "can <em>I</em> take work" (finished starting, queue not full), while shared dependencies get alerts and the app returns a deliberate 503 on the routes that need them. This is a design decision to weigh per service — there is no one-line answer.</p></div>
<p>Two more details about Ready often surprise administrators. <strong>First</strong>, during a rolling update an old Pod gets <code>terminating=true</code> the moment it receives the delete request — the slice changes <em>before</em> the container exits; this is why an app should handle SIGTERM gracefully (the graceful-shutdown lesson in the kubernetes course, in progress). <strong>Second</strong>, a Service's <code>publishNotReadyAddresses: true</code> forces <code>ready</code> to true; it exists for special cases (peer discovery while starting, as in some database clusters), and is <em>not</em> a cure for a Pod that never becomes Ready — doing that sends customers to a shop that has not opened.</p>
<h3>3.3 Endpoints exist but it still fails: the slice is right, the port or the network is wrong</h3>
<p>A slice with IP:port does not prove the app is listening there. kube-proxy does not check the port. Three common causes, in the order worth trying:</p>
<table><thead><tr><th>Symptom</th><th>Common cause</th><th>How to check</th></tr></thead><tbody>
<tr><td>Endpoints exist, connection refused at once from another Pod when calling the <em>Pod IP directly</em></td><td>Wrong <code>targetPort</code> (the simulation warns for <code>labflow-admin</code>: targetPort 8080, container declares 3000), or the Node app listens on <code>127.0.0.1</code> instead of <code>0.0.0.0</code> — <code>app.listen(3000, '127.0.0.1')</code> accepts only connections from <em>inside</em> the Pod</td><td><code>kubectl exec</code> into the Pod, see the listening ports (<code>ss -ltn</code> if the image has it); try <code>curl POD-IP:port</code> from a temporary Pod</td></tr>
<tr><td>Calling the Pod IP works, calling the ClusterIP times out</td><td>kube-proxy is not running/not updating on that node, or the rules are missing</td><td>Section 4: look at the rules on the very node hosting the calling Pod</td></tr>
<tr><td>Works from this Pod, times out from that one (another namespace)</td><td>A NetworkPolicy blocks it (lesson 6.2)</td><td><code>kubectl get networkpolicy -A</code>; enforced only if the CNI supports it</td></tr>
</tbody></table>
<h3>4. Following one packet from a ClusterIP to a Pod</h3>
<p>Now assume the slice is right. The Pod <code>labflow-web-1</code> (a clerk on floor 1) calls <code>http://labflow-api</code>. The most important thing to remember: <strong>no process sits in the middle of the call</strong>. kube-proxy only <em>writes rules</em>; changing the address and forwarding the packet is done by the Linux kernel (netfilter), right on the packet's path. Seven steps:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The name becomes a ClusterIP</div><div class="lz-nsub">CoreDNS (lesson 6.3) returns <code>labflow-api.labflow.svc.cluster.local</code> → ClusterIP, e.g. 10.96.40.10. The ClusterIP lives on no network card.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The Pod sends its first packet</div><div class="lz-nsub">Source: the Pod's IP (10.244.1.6:random port). Destination: 10.96.40.10:80. The packet leaves the Pod through the veth pair to the node (CNI — lesson 6.1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A nat rule matches the destination</div><div class="lz-nsub">In iptables mode the nat table has a <code>KUBE-SERVICES</code> chain; the rule matching "destination = ClusterIP:port" jumps to that Service's <code>KUBE-SVC-&lt;hash&gt;</code> chain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">One backend is chosen</div><div class="lz-nsub">The Service chain holds one rule per <em>usable</em> endpoint (cascading random probabilities); the chosen rule jumps to that endpoint's <code>KUBE-SEP-&lt;hash&gt;</code> chain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">DNAT</div><div class="lz-nsub">The endpoint chain rewrites the destination from ClusterIP:80 to Pod-IP:3000 (DNAT: destination NAT). From here it is an ordinary packet to a Pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">conntrack remembers</div><div class="lz-nsub">The kernel records a connection-tracking entry. Later packets of the <em>same connection</em> skip the rules and follow this entry — so changing endpoints does not move an already-open connection.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">The reply direction</div><div class="lz-nsub">The Pod answers from Pod-IP:3000; conntrack matches and rewrites the source back to ClusterIP:80. The web app believes it talked to 10.96.40.10 all along.</div></div></div>
</div>
<p>The simulation <code>03-goi-tin.mjs</code> walks those seven steps on the sample data (the same <code>cum.yaml</code> and <code>services.yaml</code>), using the <em>usable</em> endpoints from section 2 as the backend list:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/03-goi-tin.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Virtual IPs and Service Proxies" (kubernetes.io/docs/reference/networking/virtual-ips/) và trang "Using Source IP"
BỎ QUA: tên chain thật (KUBE-SVC-&lt;băm&gt;), netfilter hook chi tiết, đường đi qua CNI giữa node, SNAT/hairpin, thời hạn conntrack, IPVS/nftables. Hạt giống cố định, một lần chạy.

--- Kết nối 1: web-1 (10.244.1.6) gọi labflow-api (ClusterIP 10.96.40.10:80) ---
  [SYN ] gói tới node: 10.244.1.6:41234 → 10.96.40.10:80
      luật của Service labflow-api: 3 backend → chọn ngẫu nhiên labflow-api-1 (10.244.1.5:3000); DNAT 10.96.40.10:80 → 10.244.1.5:3000
      conntrack ghi nhớ: [10.244.1.6:41234 → 10.96.40.10:80] ⇄ [10.244.1.5:3000 → 10.244.1.6:41234]
  [dữ liệu] gói tới node: 10.244.1.6:41234 → 10.96.40.10:80
      conntrack có sẵn mục cho kết nối này → không chạy lại luật; DNAT 10.96.40.10:80 → 10.244.1.5:3000
  [trả lời] pod gửi: 10.244.1.5:3000 → 10.244.1.6:41234
      conntrack khớp chiều trả lời → viết lại nguồn 10.244.1.5:3000 thành 10.96.40.10:80; ứng dụng thấy trả lời đến từ ClusterIP

--- Mười kết nối mới (cổng nguồn khác nhau) tới cùng ClusterIP ---
  phân bố backend: {"10.244.1.5:3000":3,"10.244.1.13:3000":3,"10.244.2.7:3000":4}

--- Kết nối tới labflow-web (selector không khớp nhãn pod) ---
  [SYN ] gói tới node: 10.244.1.6:43000 → 10.96.40.11:80
      luật của Service labflow-web: KHÔNG có endpoint dùng được → từ chối kết nối (REJECT)

--- Kết nối tới labflow-cache (pod có nhưng chưa Ready) ---
  [SYN ] gói tới node: 10.244.1.6:43001 → 10.96.40.12:6379
      luật của Service labflow-cache: KHÔNG có endpoint dùng được → từ chối kết nối (REJECT)</div>
<div class="callout ok"><p>Notice three things: (1) the second packet of connection 1 does <em>not</em> choose a backend again — it follows conntrack; (2) the ten new connections spread over the three usable backends, <strong>never</strong> <code>labflow-api-3</code> (not Ready) or <code>labflow-api-4</code> (terminating); (3) the two empty Services are refused at once. In real life the "refused at once" failure usually differs from the "hangs until timeout" one: refused-at-once tends to go with a Service that has no endpoints (iptables-mode kube-proxy typically installs a reject rule — check it yourself with <code>iptables-save</code> below), while hanging tends to mean the rules exist but the path is broken (NetworkPolicy, CNI, a node firewall). This is a practical observation to point you in a direction, not a guarantee.</p></div>
<p><strong>Do it for real on your cluster</strong> (iptables mode, the kubeadm and kind default; for other modes see lesson 6.1). Run it on the <em>node</em> where the calling Pod runs, not inside a Pod. Chain names carry a hash, so we search by the <code>namespace/service</code> comment string kube-proxy attaches to each rule:</p>
<pre><code class="language-bash"># 1) Which mode is your cluster in? (run ON the node; port 10249 is kube-proxy's metrics port)
curl -s localhost:10249/proxyMode

# 2) The Service's ClusterIP and endpoints (run where kubectl works)
kubectl -n labflow get svc labflow-api
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api

# 3) That Service's nat rules (on the node; with kind: docker exec kind-worker iptables-save ...)
sudo iptables-save -t nat | grep 'labflow/labflow-api'

# 4) Connection-tracking records to the ClusterIP (needs the conntrack tool; skip this step if missing)
sudo conntrack -L -d CLUSTER-IP-CUA-SERVICE</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> step 1 prints <code>iptables</code> (or <code>ipvs</code>/<code>nftables</code> if you changed it). Step 2 shows the Service's CLUSTER-IP and an ENDPOINTS column listing the Pods' IP:port; the number of IPs equals the number of Ready Pods. Step 3 prints lines carrying the <code>labflow/labflow-api</code> comment: one line matching the ClusterIP destination in the <code>KUBE-SERVICES</code> chain jumps to a <code>KUBE-SVC-…</code> chain, in which each endpoint has one random-choice rule jumping to a <code>KUBE-SEP-…</code> chain holding a <code>DNAT --to-destination Pod-IP:port</code> line. <strong>Done when:</strong> you can match every IP in the DNAT lines to a line in the ENDPOINTS column, and you see no IP of a not-Ready Pod.</p></div>
<p>If you also see a line <code>MARK --set-xmark 0x00004000/0x00004000</code> in the endpoint chain (the official debug page has the identical example): it is a marking rule used to apply SNAT when a Pod calls its own Service and is picked itself (hairpin — "turning back") — not an error.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing a ClusterIP can be "pinged" or "opened" on a node.</strong> A ClusterIP is a virtual address: no card carries it and no process listens there. So <code>ss -ltn</code> on a node does not show the Service's port, and (in iptables mode) <code>ping</code> to a ClusterIP typically gets no answer because the rules match TCP/UDP on the Service's port — test with <code>curl</code> or <code>nc</code> to the exact port. Debugging by "is a process listening" will send you the wrong way; look at the rules and at conntrack.</p></div>
<p>And if kube-proxy stops on one node? The rules already installed usually remain in the kernel (lesson 6.1 noted this with a way to test it), but nobody updates them any more: new Pods do not enter the rules, and dead Pods may remain in them. The symptom is "only that node has trouble" — a very characteristic hint for narrowing down.</p>
<h3>5. NodePort and externalTrafficPolicy: opening a door to the outside, and who pays</h3>
<p><strong>NodePort</strong> is the Service type that opens a fixed port (default range 30000–32767, set by kube-apiserver's <code>--service-node-port-range</code> flag) on <em>every</em> node; a connection to <code>ANY-NODE-IP:nodePort</code> is forwarded to a Ready endpoint — even when the endpoint is on another node. It builds on ClusterIP, so everything in sections 2–4 still holds. Below is <code>nodeport.yaml</code>: the body was generated by <code>kubectl create service nodeport … --dry-run=client -o yaml</code> in section 3.1, with <code>externalTrafficPolicy</code> added by hand (the <code>create service</code> command has no flag for that field).</p>
<pre><code class="language-yaml"># NodePort của labflow-api — thân do &#96;kubectl create service nodeport … --dry-run=client -o yaml&#96; sinh, thêm tay externalTrafficPolicy
apiVersion: v1
kind: Service
metadata: { name: labflow-api, namespace: labflow, labels: { app: labflow-api } }
spec:
  type: NodePort
  clusterIP: 10.96.40.10
  externalTrafficPolicy: Local
  selector: { app: labflow-api }
  ports:
    - { name: http, port: 80, targetPort: 3000, nodePort: 30080, protocol: TCP }</code></pre>
<p>The <code>externalTrafficPolicy</code> field answers one question: when traffic from <em>outside</em> the cluster enters a node, may it go to an endpoint on another node?</p>
<table><thead><tr><th></th><th><code>Cluster</code> (default)</th><th><code>Local</code></th></tr></thead><tbody>
<tr><td>Endpoint choice</td><td>Any Ready endpoint in the whole cluster</td><td>Only Ready endpoints on the node that received the traffic</td></tr>
<tr><td>Source IP the Pod sees</td><td>Rewritten (SNAT) to the node's IP — the real client IP is lost</td><td>The client IP is preserved</td></tr>
<tr><td>A node with no endpoint</td><td>Still accepts and forwards to another node (one extra hop)</td><td>Does NOT forward: the packet is dropped</td></tr>
<tr><td>Health check for a load balancer</td><td>kube-proxy's port 10256 <code>/healthz</code>: 200 if <em>kube-proxy</em> itself is healthy — it does not look at endpoints. A bare NodePort has no per-endpoint health check</td><td><code>healthCheckNodePort</code> — a separate port for <em>each Service</em>, which Kubernetes allocates only for a <code>type: LoadBalancer</code> Service using <code>Local</code> (a bare NodePort gets none): returns 200 when the node has a local endpoint, 503 when it has none</td></tr>
<tr><td>Spread across Pods</td><td>Even, by endpoint count</td><td>Can be uneven when nodes have different Pod counts</td></tr>
</tbody></table>
<p>The simulation <code>04-nodeport.mjs</code> uses three nodes (w1, w2, w3) and the sample Pods: three Ready endpoints — two on w1, one on w2, none on w3. Three scenarios: NodePort + <code>Cluster</code>, NodePort + <code>Local</code>, and <code>type: LoadBalancer</code> + <code>Local</code>. An assumption (stated plainly because this is where the simulation differs from real life): the outside load balancer spreads requests <em>evenly</em> over the nodes it still sends to — for a bare NodePort that is a static node list (all three nodes, since there is no per-endpoint health check), for LoadBalancer + <code>Local</code> it is the nodes whose <code>healthCheckNodePort</code> returns 200. Every line also prints 10256 <code>/healthz</code> to show that this port is always 200 (kube-proxy is alive) and does not tell nodes with Pods from nodes without. The fake client has IP 203.0.113.9 (a documentation range), 9000 requests, one run, fixed seed:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/04-nodeport.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Virtual IPs and Service Proxies" (mục Traffic policies) và trang "Using Source IP"
BỎ QUA: bộ cân bằng tải thật (ở đây giả định nó chia ĐỀU yêu cầu cho các node nó còn gửi tới), đường đi mạng giữa node, hairpin, conntrack. Hạt giống cố định, một lần chạy.
Quy ước: NodePort thuần KHÔNG có health check theo endpoint (bộ cân bằng tải phía trước chỉ có danh sách node tĩnh). healthCheckNodePort chỉ được cấp cho Service type=LoadBalancer + Local: trả 200 nếu node có endpoint cục bộ, 503 nếu không. Cổng 10256 /healthz chỉ báo kube-proxy còn sống (không xét endpoint).

===== type: NodePort, externalTrafficPolicy: Cluster  (nodePort 30080) =====
endpoint ready: labflow-api-1@w1, labflow-api-2@w2, labflow-api-5@w1
  curl 192.168.56.11:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | nguồn bị đổi (SNAT) thành 192.168.56.11, rồi chọn một trong 3 endpoint của cả cụm (có thể qua node khác)
  curl 192.168.56.12:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | nguồn bị đổi (SNAT) thành 192.168.56.12, rồi chọn một trong 3 endpoint của cả cụm (có thể qua node khác)
  curl 192.168.56.13:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | nguồn bị đổi (SNAT) thành 192.168.56.13, rồi chọn một trong 3 endpoint của cả cụm (có thể qua node khác)
  9000 yêu cầu, bộ cân bằng tải danh sách node tĩnh, gửi đều cho cả 3 node → số yêu cầu mỗi pod: {"labflow-api-2":2998,"labflow-api-5":2984,"labflow-api-1":3018} | bị bỏ: 0

===== type: NodePort, externalTrafficPolicy: Local  (nodePort 30080) =====
endpoint ready: labflow-api-1@w1, labflow-api-2@w2, labflow-api-5@w1
  curl 192.168.56.11:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.12:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.13:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | không có endpoint trên node → KHÔNG chuyển tiếp (gói bị bỏ)
  9000 yêu cầu, bộ cân bằng tải danh sách node tĩnh, gửi đều cho cả 3 node → số yêu cầu mỗi pod: {"labflow-api-5":1475,"labflow-api-2":3000,"labflow-api-1":1525} | bị bỏ: 3000

===== type: LoadBalancer, externalTrafficPolicy: Local  (nodePort 30080) =====
endpoint ready: labflow-api-1@w1, labflow-api-2@w2, labflow-api-5@w1
  curl 192.168.56.11:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort=200 | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.12:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort=200 | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.13:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort=503 | không có endpoint trên node → KHÔNG chuyển tiếp (gói bị bỏ)
  9000 yêu cầu, bộ cân bằng tải chỉ gửi tới 2 node có healthCheckNodePort=200 → số yêu cầu mỗi pod: {"labflow-api-5":2222,"labflow-api-2":4500,"labflow-api-1":2278} | bị bỏ: 0

===== internalTrafficPolicy: Local (lưu lượng TRONG cụm) =====
  pod ở node w1 gọi Service: tới labflow-api-1, labflow-api-5
  pod ở node w2 gọi Service: tới labflow-api-2
  pod ở node w3 gọi Service: không có endpoint cục bộ → kube-proxy bỏ gói (theo trang Virtual IPs)</div>
<div class="callout ok"><p>Read the three results: (1) NodePort + <code>Cluster</code>: each Pod gets about a third, no packet is dropped, but <strong>the Pod sees only node IPs</strong>. (2) NodePort + <code>Local</code>: the client IP is kept, but the static node list still sends a third of the requests to w3 — a node with no Pod — and <strong>3000 of the 9000 requests are dropped</strong>; there is <em>no</em> per-endpoint health check here for the load balancer to avoid w3 (10256 still says 200). (3) <code>type: LoadBalancer</code> + <code>Local</code>: w3's <code>healthCheckNodePort</code> returns 503 so the load balancer drops w3 by itself and no request is lost; but <code>labflow-api-2</code> — the only Pod on w2 — carries <strong>twice</strong> what each Pod on w1 does, because load is split per node rather than per Pod. The figures 4500 versus roughly 2250 follow from the "even split per node" assumption above; a real load balancer may split differently, so measure on your own system. To reduce the skew: spread Pods evenly across nodes (lesson 7.3, topology spread) or use <code>Cluster</code> if you do not need the client IP.</p></div>
<p>The last part of the output is <code>internalTrafficPolicy: Local</code> — the same idea for <em>in-cluster</em> traffic: per the Virtual IPs page, if there is no local endpoint kube-proxy drops the packet. Use it when you deliberately want "call only the replica on the same node" (for example a log-collecting agent running one per node), and <strong>never</strong> switch it on casually for an ordinary Service.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>externalTrafficPolicy: Local</code> with nobody checking which nodes have Pods.</strong> With <code>Local</code>, a node without endpoints <em>drops</em> the packet. If what stands in front is a static node list (an nginx upstream naming all three nodes, or DNS pointing at all three) then roughly one request in three falls into a black hole, and the failure is intermittent — the hardest kind to debug. Do not mix up the two ports: kube-proxy's port 10256 <code>/healthz</code> only says that <em>kube-proxy</em> is alive — a node with no Pod still answers 200 there, so pointing a health check at 10256 will not save you. The flag "this node has a local endpoint" lives in <code>healthCheckNodePort</code>, and Kubernetes allocates that port only for a <code>type: LoadBalancer</code> Service using <code>Local</code> (a cloud provider's load balancer uses it by itself). A bare NodePort has no per-endpoint health check, so pick one of three: list only the nodes that currently have Pods (and update the list when Pods move), or use <code>Cluster</code>, or switch to <code>type: LoadBalancer</code> to get a <code>healthCheckNodePort</code>.</p></div>
<div class="callout danger"><p><strong>Attacker's corner — a NodePort is a door on EVERY node.</strong> When you create a NodePort Service, that port opens on the IP of every node that runs kube-proxy. If the VPS firewall/security group allows the 30000–32767 range from the Internet, anyone port-scanning reaches your app without Ingress, without rate limits, without a WAF (web application firewall). Prevention: open at the firewall only the ports you need; restrict the listening IPs with kube-proxy's <code>nodePortAddresses</code>/<code>--nodeport-addresses</code> (the Service page documents that flag); send public traffic through Ingress/Gateway (lesson 6.5) rather than a bare NodePort.</p></div>
<div class="callout warn"><p><strong>What if…?</strong> Suppose cuongthai.com's AI gateway ran behind a <code>Cluster</code> NodePort and counted its "questions per day per IP" limit by the IP of the <em>TCP connection</em>. Every request would appear to come from the IPs of a few nodes, so one abusive user and a thousand good users would share a few "addresses" — the per-IP limit becomes meaningless. With <code>Local</code> (or by reading the client IP from a header added by the layer in front, as in practice behind Cloudflare) the count would be right. This is a hypothetical scenario to show why the field exists, not a description of cuongthai.com's current setup.</p></div>
<h3>6. Step by step: break it yourself, then cure it, on your own cluster</h3>
<p>This part needs the cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (kind or three VMs) and <code>kubectl</code> pointing at it. The authoring machine has no cluster, so the commands below were <strong>not run in the lesson</strong>; under each block you get what you should see and a Done-when criterion. The two YAML files below really exist in <code>chay/cka-6-4-service-endpoint/de-thi/</code> (read back with js-yaml by <code>08-doc-yaml.mjs</code>); save them under the same names. On purpose, the Service selects the label <code>app</code> while the Pods carry the standard <code>app.kubernetes.io/name</code> — exactly the "moved to a Helm chart" error of section 3.1.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata: { name: labflow-api, namespace: labflow }
spec:
  replicas: 3
  selector:
    matchLabels: { app.kubernetes.io/name: labflow-api }
  template:
    metadata:
      labels: { app.kubernetes.io/name: labflow-api, app.kubernetes.io/part-of: labflow }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports: [{ containerPort: 80 }]
          readinessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 2</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata: { name: labflow-api, namespace: labflow }
spec:
  selector: { app: labflow-api }
  ports: [{ name: http, port: 80, targetPort: 80 }]</code></pre>
<pre><code class="language-bash"># Step 1: build the broken state
kubectl create namespace labflow
kubectl apply -f de-thi/deployment.yaml -f de-thi/service-hong.yaml

# Step 2: look from the outside in — Pods, Service, then the slice
kubectl -n labflow describe svc labflow-api
kubectl -n labflow get pods -o wide --show-labels
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api

# Step 3: try calling from a temporary Pod (busybox:1.36)
kubectl -n labflow run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> step 2: <code>describe svc</code> prints in one go the line <code>Selector: app=labflow-api</code>, <code>Port</code>/<code>TargetPort</code> (80 and 80) and an empty <code>Endpoints:</code> (or <code>&lt;none&gt;</code>); three <code>labflow-api-…</code> Pods are Running (READY 1/1 after a few seconds), the labels column shows <code>app.kubernetes.io/name=labflow-api</code> and <em>not</em> <code>app=labflow-api</code>; <code>get endpointslices</code> shows one slice whose ENDPOINTS column is empty: kubectl prints <code>&lt;unset&gt;</code>, while the official debug page (and this lesson) writes <code>&lt;none&gt;</code> — same meaning. Step 3: <code>wget</code> prints no page — it times out or the connection is refused (which one you see is information to compare with the remark in section 4). <strong>Done when:</strong> you can state in one sentence why the slice is empty ("the selector <code>app=labflow-api</code> matches no label on the Pods").</p></div>
<pre><code class="language-bash"># Step 4: cure at the Service — replace the selector for real (set the old key to null to delete it)
kubectl -n labflow patch svc labflow-api -p '{"spec":{"selector":{"app":null,"app.kubernetes.io/name":"labflow-api"}}}'
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api
kubectl -n labflow run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the slice now has three IP:80 addresses in the ENDPOINTS column (it may be abbreviated like "…and 1 more"); <code>wget</code> prints nginx's default welcome page (containing "Welcome to nginx!"). <strong>Done when:</strong> the number of IPs in the slice equals the number of Ready Pods (compare with <code>get pods -o wide</code>) and <code>wget</code> returns HTML.</p></div>
<pre><code class="language-bash"># Step 5: make a Pod NOT READY — point the readiness probe at a page that does not exist (nginx returns 404 ⇒ the probe fails)
kubectl -n labflow patch deploy labflow-api --type=json -p '[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/path","value":"/khong-co"}]'
sleep 15
kubectl -n labflow get pods
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml

# Put it back
kubectl -n labflow rollout undo deploy/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> this step triggers a rolling update: the Deployment creates <em>one</em> new Pod from the template with the broken probe, and because the new Pod never becomes Ready the three old Pods are kept. After about 15 seconds <code>get pods</code> shows four Pods: three old ones <code>1/1</code> and one new one <code>0/1</code> with STATUS still <code>Running</code> and RESTARTS still 0 (it is not restarted — this is readiness, not liveness). In the slice YAML the new Pod's endpoint has <code>conditions.ready: false</code> (and <code>serving: false</code>); the three old endpoints have <code>ready: true</code>. After <code>rollout undo</code> the faulty Pod is removed and the slice returns to three ready endpoints. <strong>Done when:</strong> you see the new Pod's endpoint <em>stay in the slice</em> with <code>ready: false</code> — just like the simulation in section 3.2 — and traffic still reaches only the three old Pods. Note: this step raises the Deployment's <code>metadata.generation</code>, so if you want to do section 10 with the criterion "generation is still 1", rebuild the Deployment with <code>kubectl delete</code> then <code>apply</code> from the file.</p></div>
<p>The last experiment is NodePort and the source address, following the "Using Source IP" tutorial in the documentation (the image <code>registry.k8s.io/echoserver:1.10</code> prints the <code>client_address</code> it sees). Call from <em>outside</em> the cluster, not from a Pod: kube-proxy treats Pod traffic as internal and ignores <code>Local</code> for it, so a test from a Pod misleads you. With virtual machines, call from the host machine; with kind, use a plain Docker container on the <code>kind</code> network:</p>
<pre><code class="language-bash">kubectl -n labflow create deployment source-ip-app --image=registry.k8s.io/echoserver:1.10
kubectl -n labflow expose deployment source-ip-app --name=nodeport --port=80 --target-port=8080 --type=NodePort
NODEPORT=$(kubectl -n labflow get svc nodeport -o jsonpath='{.spec.ports[0].nodePort}')
kubectl get nodes -o wide   # note the INTERNAL-IP of each node

# replace NODE-IP with the INTERNAL-IP of ONE node; run it for each node
curl -s -m 3 http://NODE-IP:$NODEPORT | grep client_address                                               # VM
docker run --rm --network kind busybox:1.36 wget -qO- -T 3 http://NODE-IP:$NODEPORT | grep client_address   # kind

# switch to Local and repeat
kubectl -n labflow patch svc nodeport -p '{"spec":{"externalTrafficPolicy":"Local"}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> with <code>Cluster</code> (the default) every node answers and the <code>client_address=…</code> line is an address <em>inside the cluster</em> (typically a node IP or a bridge address), not the caller's IP. After switching to <code>Local</code>, only the node holding the <code>source-ip-app</code> Pod answers; other nodes time out; and <code>client_address</code> is the caller's own IP (the host machine's address on the VM network, or the temporary container's address on the <code>kind</code> network). <strong>Done when:</strong> you reproduce "a node without a Pod does not answer" under <code>Local</code>.</p></div>
<h3>7. How it breaks: a quick lookup table, one real story, and one sensitive permission</h3>
<table><thead><tr><th>Symptom</th><th>Root cause</th><th>Confirming command</th><th>Cure (at the source)</th></tr></thead><tbody>
<tr><td>ENDPOINTS <code>&lt;none&gt;</code>, Pods Running 1/1</td><td>Selector off by key/value/namespace</td><td><code>get svc -o jsonpath='{.spec.selector}'</code> versus <code>get pods --show-labels</code></td><td>Fix the selector (or the labels in the Pod template, then wait for new Pods)</td></tr>
<tr><td>ENDPOINTS has IPs but READY 0/1</td><td>Readiness probe failing</td><td><code>describe pod</code>: Conditions and Events</td><td>Fix the app/probe path; do not enable <code>publishNotReadyAddresses</code> to "work around" it</td></tr>
<tr><td>Slice right, connection refused when calling the Pod IP directly</td><td>Wrong targetPort, or app listens on 127.0.0.1</td><td><code>exec</code> into the Pod, check listening ports</td><td>Fix targetPort or make the app listen on <code>0.0.0.0</code></td></tr>
<tr><td>Slice right, Pod IP works, ClusterIP does not</td><td>kube-proxy/rules on that node</td><td>Section 4: <code>iptables-save</code>, kube-proxy logs</td><td>Restart/repair kube-proxy (the <code>kube-proxy</code> DaemonSet in <code>kube-system</code>)</td></tr>
<tr><td>Intermittent timeouts via NodePort</td><td><code>Local</code> + a node without Pods, load balancer not checking per endpoint (a bare NodePort has none)</td><td>Section 5: try each node</td><td>List only nodes with Pods, or use <code>Cluster</code>, or <code>type: LoadBalancer</code> (gets a <code>healthCheckNodePort</code>), or spread Pods evenly</td></tr>
</tbody></table>
<p><strong>One real story that happened to cuongthai.com, placed in a cluster context.</strong> On 18/08/2026 the backend image was built from the wrong Dockerfile (an Alpine/musl base but the glibc build of the Prisma engine): build green, push green, swap green, and then the backend restarted endlessly and the API was down with 502 for about seven minutes — the lesson recorded was "a green build does not mean the image runs". The question of this lesson: <em>if that happened on a cluster, which mechanism would stop it?</em> A new Pod that never finishes starting <strong>never becomes Ready</strong>, so it never enters the endpoint list — customers are not sent to it. With a rolling update the Deployment removes the old version only when the new one is available, within the <code>maxUnavailable</code>/<code>maxSurge</code> limits, so the healthy old version keeps serving while the new one is stuck. <strong>What that mechanism cannot stop:</strong> it does not know the image is wrong — the rollout only <em>stalls</em>, it does not roll back by itself; a person (or CI) still has to watch <code>kubectl rollout status</code>, and a pre-push check like the one cuongthai.com added is still needed. And if the readiness probe is written carelessly (always 200) the mechanism is void. This is reasoning from how the components work, not something that happened on a real cuongthai.com cluster (it runs none).</p>
<div class="callout danger"><p><strong>Attacker's corner — write access to Services/EndpointSlices is the right to "re-route the phone line".</strong> A Service without a selector gets no controller-filled endpoints; people create the EndpointSlice themselves (the way to point at a machine outside the cluster). The consequence: whoever may create or edit <code>endpointslices</code> (or edit a Service's <code>selector</code>) can make a familiar Service name — say <code>labflow-api</code> — point at an address of their choosing, and every Pod calling that name will send its data (tokens included) there. Prevention: treat write access to <code>services</code> and <code>endpointslices</code> as sensitive as editing Deployments; grant it per namespace in RBAC (lesson 5.4) instead of broadly; watch changes to them in the audit log (lesson 5.5); and use NetworkPolicy to block egress to unknown addresses.</p></div>
<p>To read real network/service outages from companies, the k8s.af catalogue (Kubernetes Failure Stories) collects them, including the two network-level cases mentioned in lesson 6.1 (Reddit on 14/03/2023 during a cluster upgrade, Datadog on 08/03/2023 with Cilium routes). Neither is about endpoints, so this lesson does not retell them.</p>
<h3>8. For cuongthai.com: how this is done today, and when it is worth it</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS, one container per service. nginx finds the backend by port/name in the Compose network — <strong>there is no "endpoint list" layer at all</strong>, because each thing has only one copy. What Kubernetes hands to the EndpointSlice controller and readiness, cuongthai.com does with <em>scripts and people</em>: <code>deploy-nha.sh</code> swaps containers in a fixed order, and the post-deploy gate (smoke-test) calls the core GET routes — any route that returns 404 counts as a failed deploy. That is exactly "wait until ready, then let customers in", written by hand. It is enough while there is one copy of each service and a swap can cost a few tens of seconds of acceptable disruption.</p>
<div class="callout ok"><p><strong>When is it worth moving to this mechanism?</strong> When (1) you need ≥ 2 replicas per service and pulling a broken one out of the path must be <em>automatic</em> (not waiting for a person to look); (2) there are so many services/teams that one person can no longer remember "what points at what"; (3) you need verified zero-downtime updates. With none of those three, one VPS + Compose + a script is still the right choice — the running cost of a self-managed cluster (upgrades, certificates, etcd — the earlier chapters) outweighs the benefit. The related Docker ideas (bridge networks, NAT) are in <a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1 — Networking, and why the default bridge is the wrong one</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">Networking for Developers 2.3 — NAT, private ranges and Docker networking</a>.</p></div>
<h3>9. How companies do this</h3>
<p>On an outsourcing project where the customer self-hosts Kubernetes (banks, telecoms — stated qualitatively), an intern DevOps in the first week usually receives exactly this kind of ticket: "Service X cannot be called." A well-run team has these habits:</p>
<ul>
<li><strong>A runbook "Service unreachable"</strong> written exactly along the question tree of section 3: selector → Ready → slice → rules → network. The person on call at night follows steps, not guesses.</li>
<li><strong>Labels follow a convention and are checked in CI.</strong> The Helm chart uses one helper that generates both the Service's selector and the Pod template labels from the same source, so they cannot drift apart; CI runs <code>helm template</code> and automatically checks that every Service's selector matches the labels of at least one Pod template.</li>
<li><strong>An alert "Service has 0 ready endpoints"</strong> — usually taken from kube-state-metrics through Prometheus (metric names differ between versions, so check the metric list of the version you run); it connects to the observability-monitoring course.</li>
<li><strong>A readiness probe is part of "done" in review</strong>: a PR that adds a new service without a probe is sent back.</li>
<li><strong>NodePort is restricted by policy:</strong> public traffic goes through Ingress/Gateway or the provider's load balancer; NodePort is for internal use or debugging, and the security group/firewall keeps 30000–32767 closed by default.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the EndpointSlice controller is the provider's job along with the control plane; but labels, readiness, <code>externalTrafficPolicy</code>, and the kube-proxy/CNI components (often add-ons whose version you choose) remain your team's job.</li>
</ul>
<h3>10. Exam-style task (practice task — not a real exam question)</h3>
<div class="callout warn"><p><strong>Practice task — suggested 8 minutes.</strong> In namespace <code>labflow</code> there is a Deployment <code>labflow-api</code> (3 replicas) and a Service <code>labflow-api</code>, built from the two files in section 6 (stop at step 1, before step 5). Calling <code>http://labflow-api</code> from a temporary Pod fails. Requirements: (1) find the cause with no more than four read-only <code>kubectl</code> commands; (2) make the call succeed <strong>without editing the Deployment</strong>; (3) prove it with one command. This is a practice task in the CKA style (the Services &amp; Networking and Troubleshooting areas), written by this course; a real exam is never leaked and will differ.</p></div>
<pre><code class="language-bash"># solution — reading to find the cause
kubectl -n labflow describe svc labflow-api
kubectl -n labflow get pods --show-labels
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api

# fix at the Service, delete the old key with null (leave the Deployment alone)
kubectl -n labflow patch svc labflow-api -p '{"spec":{"selector":{"app":null,"app.kubernetes.io/name":"labflow-api"}}}'

# prove it
kubectl -n labflow run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints <code>Selector: app=labflow-api</code> and an empty <code>Endpoints:</code> (one command for both facts); the second shows the Pod labels are <code>app.kubernetes.io/name=labflow-api</code> (and <code>part-of=labflow</code>); the third shows ENDPOINTS <code>&lt;none&gt;</code>. After the patch, running <code>get endpointslices</code> again shows three addresses; <code>wget</code> returns HTML. <strong>Done when:</strong> you finish within the suggested time and the Deployment is unchanged (<code>kubectl -n labflow get deploy labflow-api -o jsonpath='{.metadata.generation}'</code> is still 1). The equivalent check that runs on the authoring machine is <code>07-de-thi.mjs</code> in section 3.1: 0 endpoints before, 3 after.</p></div>
<h3>11. What the interviewer will ask</h3>
<p><strong>Question 1 — intern/fresher level:</strong> "A Service has a ClusterIP but calls fail; what do you check first?"</p>
<ul>
<li><strong>Model answer:</strong> See whether the Service has endpoints: <code>kubectl get endpointslices -l kubernetes.io/service-name=…</code>. If ENDPOINTS is empty, compare the Service's selector with the labels of Pods in the same namespace; if there are IPs, check whether the Pods are Ready and the target port is right.</li>
<li><strong>Follow-up:</strong> "Why can a Running Pod be missing from the list?" → not Ready, or labels do not match.</li>
<li><strong>Common wrong answer:</strong> jumping straight to "kube-proxy is broken" or "the network is broken" without looking at the slice; or fixing it by hand-labelling Pods.</li>
</ul>
<p><strong>Question 2 — fresher to 1–2 years:</strong> "What is the difference between a liveness and a readiness probe? Which one affects Services?"</p>
<ul>
<li><strong>Model answer:</strong> Readiness decides whether the Pod is among the usable endpoints (failing ⇒ removed from the Service, not restarted). A failing liveness ⇒ the container is restarted.</li>
<li><strong>Follow-up:</strong> "Should readiness check PostgreSQL?" → weigh it: if every replica checks the same database, a database blip empties the whole Service; usually check only what is specific to the replica.</li>
<li><strong>Common wrong answer:</strong> mixing the two up; saying readiness makes the Pod "die".</li>
</ul>
<p><strong>Question 3 — 1–2 years:</strong> "Describe a packet's path from a Pod to a ClusterIP. Who rewrites the address?"</p>
<ul>
<li><strong>Model answer:</strong> DNS gives the ClusterIP; the packet leaves the Pod; nat rules that kube-proxy installed in the kernel match ClusterIP:port, choose a Ready endpoint, and DNAT to the Pod IP; conntrack remembers so later packets and the reply direction are translated back. No process sits in the middle — kube-proxy only writes rules.</li>
<li><strong>Follow-up:</strong> "What if kube-proxy stops?" → the old rules usually remain but are no longer updated; only that node shows symptoms.</li>
<li><strong>Common wrong answer:</strong> saying "kube-proxy is a proxy forwarding each packet" (that is the old userspace mode).</li>
</ul>
<p><strong>Question 4 — 3+ years:</strong> "How does a NodePort with <code>externalTrafficPolicy: Local</code> differ from <code>Cluster</code>, and what are the trade-offs?"</p>
<ul>
<li><strong>Model answer:</strong> <code>Cluster</code>: any node accepts and may forward to another node, the client IP is lost (SNAT), load is even per endpoint. <code>Local</code>: only local endpoints, the client IP is kept, one hop less, but a node with no Pod drops packets so the load balancer must know which nodes have Pods — through <code>healthCheckNodePort</code> (only for a <code>type: LoadBalancer</code> Service; kube-proxy's port 10256 <code>/healthz</code> only says kube-proxy is alive and cannot do this) or through a node list you maintain — and load can skew with the Pod count per node.</li>
<li><strong>Follow-up:</strong> "How do you reduce the skew?" → spread Pods evenly (topology spread), or accept <code>Cluster</code> and read the client IP from a header.</li>
<li><strong>Common wrong answer:</strong> enabling <code>Local</code> on a bare NodePort without a per-endpoint check (or pointing only at 10256) ⇒ intermittent failures.</li>
</ul>
<h3>12. Related knowledge — where to go next</h3>
<ul>
<li>Virtual addresses and kube-proxy's three modes: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a>; CNI and NetworkPolicy (another reason for "endpoints exist but it still times out"): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">lesson 6.2</a>; Service DNS: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">lesson 6.3</a>.</li>
<li>Bringing public traffic into the cluster (instead of a bare NodePort): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">lesson 6.5</a>; the chapter lab and quiz: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">lesson 6.6</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">lesson 6.7</a>.</li>
<li>The control loops in kube-controller-manager: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">lesson 1.4</a>. Spreading Pods evenly across nodes: lesson 7.3. The cluster-wide debugging tree: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">lesson 10.1</a>.</li>
<li>Firewalls and where a packet really stops: <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Firewalls</a>; layering when debugging: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging 6.1 — Which layer is wrong</a>.</li>
<li>The "0 ready endpoints" alert: the <a href="/courses/observability-monitoring">observability-monitoring</a> course.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the three simulations: <code>node chay/cka-6-4-service-endpoint/01-endpointslice.mjs</code>, <code>02-chan-doan.mjs</code>, <code>03-goi-tin.mjs</code>. For <code>labflow-web</code>, say in one sentence why the slice is empty.</li>
<li>Edit <code>cum.yaml</code>: change the labels of the two Pods <code>labflow-web-1</code>, <code>labflow-web-2</code> from <code>app.kubernetes.io/name: labflow-web</code> to <code>app: labflow-web</code>. Re-run <code>01-endpointslice.mjs</code>.</li>
<li>Edit <code>services.yaml</code>: add <code>publishNotReadyAddresses: true</code> to the <code>spec</code> of the Service <code>labflow-cache</code>. Re-run <code>01</code> and <code>03</code>; explain why the result "works" yet this is not the right cure.</li>
<li>On your cluster, complete section 6 (steps 1–5), noting ENDPOINTS before and after fixing the selector.</li>
<li>(Optional) Undo the edits of steps 2–3 so the lesson stays as published.</li>
</ol><p><strong>Done when:</strong> after step 2, <code>01-endpointslice.mjs</code> prints <code>labflow-web</code> with two endpoints (10.244.1.6:8080 and 10.244.2.9:8080) and its "kube-proxy will use" line lists both; after step 3, the <code>labflow-cache</code> line lists <code>10.244.2.10:6379</code>; and on the real cluster, <code>wget</code> from a temporary Pod to <code>labflow-api</code> returns the nginx page.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EndpointSlice</span><span class="v">The object listing the IP:port and conditions of the Pods a Service points to; by default at most 100 endpoints per slice.</span></div>
  <div class="kv"><span class="k">Selector</span><span class="v">The Service's key=value map; a Pod in the same namespace carrying every pair is selected.</span></div>
  <div class="kv"><span class="k">Readiness probe</span><span class="v">The question kubelet sends the app, "can you take work yet?"; the result decides the Pod's Ready condition.</span></div>
  <div class="kv"><span class="k">DNAT (destination NAT)</span><span class="v">Rewriting a packet's destination address — how a ClusterIP becomes a Pod IP.</span></div>
  <div class="kv"><span class="k">conntrack (connection tracking)</span><span class="v">A kernel table remembering each connection so later packets and the reply direction are translated consistently.</span></div>
  <div class="kv"><span class="k">NodePort</span><span class="v">The Service type that opens a fixed port (default 30000–32767) on every node.</span></div>
  <div class="kv"><span class="k">externalTrafficPolicy</span><span class="v">The field deciding whether outside traffic entering a node may reach endpoints on other nodes (Cluster) or only local endpoints (Local).</span></div>
  <div class="kv"><span class="k">SNAT (source NAT)</span><span class="v">Rewriting the source address; makes Pods lose the real client IP under Cluster.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A Service is a virtual address; the <strong>EndpointSlice</strong> is the list of Pods it points to, written by a controller in kube-controller-manager, read by kube-proxy, which writes rules on each node.</li>
<li>An endpoint has three conditions (<code>ready</code>, <code>serving</code>, <code>terminating</code>); kube-proxy uses ready endpoints and skips terminating ones (unless only terminating-but-serving ones remain).</li>
<li>A Service with no endpoints: ask in order selector → Pod labels in the same namespace → Ready → slice → rules; the number-one error is a selector off by key/value/namespace, cured at the source and not by hand-labelling.</li>
<li>A Running-but-not-Ready Pod is the mechanism working; readiness should reflect only that <em>replica's own</em> ability to take work.</li>
<li>A packet to a ClusterIP has its destination rewritten (DNAT) by the kernel using rules kube-proxy wrote, with conntrack remembering; no process sits in the middle.</li>
<li>NodePort opens a port on every node; <code>Local</code> keeps the client IP and saves a hop, but a node with no Pod drops packets and load can skew — a bare NodePort has no per-endpoint health check (port 10256 only says kube-proxy is alive); only a <code>type: LoadBalancer</code> Service has a <code>healthCheckNodePort</code>.</li>
</ul>
<h3>📌 Sources</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">EndpointSlices (kubernetes.io)</span><span class="lc-sub">EndpointSlice structure, the three conditions ready/serving/terminating, the 100-endpoint limit, the deprecated old Endpoints API.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies (kubernetes.io)</span><span class="lc-sub">How kube-proxy builds rules, internal/external traffic policies, the port 10256 of kube-proxy, terminating endpoints.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Service (kubernetes.io)</span><span class="lc-sub">Service types, selectors, NodePort and its port range, selector-less Services, trafficDistribution.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/services/source-ip/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Using Source IP (kubernetes.io)</span><span class="lc-sub">The official tutorial on SNAT, externalTrafficPolicy Local and healthCheckNodePort.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Debug Services (kubernetes.io)</span><span class="lc-sub">Step-by-step Service checks: DNS, EndpointSlice, kube-proxy, iptables/IPVS rules.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" target="_blank" rel="noopener">
  <span class="lc-ico">❤️</span>
  <span class="lc-body"><span class="lc-title">Configure Liveness, Readiness and Startup Probes (kubernetes.io)</span><span class="lc-sub">The three probe kinds and how to configure them.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents to read about how clusters fail.</span></span>
</a></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Mạng của cụm</span>
<h2>Service chỉ là một lời hứa "tôi chuyển cuộc gọi tới ai đang trực": EndpointSlice là danh sách người trực, và đây là cách tìm ra vì sao danh sách đó trống</h2>
<p class="lead">Bài này trả lời một câu hỏi mà quản trị viên nào cũng gặp trong tuần đầu: "Service có địa chỉ đàng hoàng, pod đang <em>Running</em>, vậy sao <code>curl</code> vẫn không thông?" Học xong bạn đọc được một EndpointSlice (danh sách endpoint — điểm cuối — mà Service đang trỏ tới), chỉ ra được trong vài lệnh nguyên nhân thật sự khiến một Service không có endpoint (nhãn lệch, pod chưa Ready, sai namespace, sai cổng), theo được một gói tin từ ClusterIP tới pod qua luật của kube-proxy, và chọn đúng <code>externalTrafficPolicy</code> cho một Service kiểu NodePort.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-6-4-service-endpoint/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-6-4-service-endpoint/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: cụm có control plane và các node; Service cho một nhóm pod một địa chỉ ổn định, chọn pod bằng <em>nhãn</em> (label). Cách viết Service ở tầng ứng dụng sẽ học kỹ ở bài 3.1 của khoá kubernetes (đang soạn), nên bài này nhắc vừa đủ dùng. Từ <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a>: ClusterIP là địa chỉ ảo, kube-proxy biến nó thành luật iptables/IPVS/nftables — ba chế độ đó <strong>không dạy lại ở đây</strong>. Từ <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">bài 6.3</a>: tên của Service được CoreDNS dịch ra ClusterIP. Bài này đi vào chỗ nằm <em>giữa</em> hai việc đó: ClusterIP biết tới pod nào là nhờ EndpointSlice, và khi danh sách đó trống thì mọi thứ phía trước đều đúng mà vẫn hỏng.</p></div>
<h3>1. Liên tưởng: số tổng đài của một phòng ban, và danh sách người đang ngồi ở bàn</h3>
<p>Nhớ lại toà nhà của khoá này: mỗi pod là một phòng, phòng đổi chỗ liên tục. <strong>Service là số tổng đài của một phòng ban</strong> ("Phòng kinh doanh: bấm 100"): số này không đổi dù nhân viên đổi chỗ. Nhưng một số tổng đài chỉ có ích khi <strong>có người trực</strong> để chuyển cuộc gọi tới. Danh sách người đang trực chính là <strong>EndpointSlice</strong> (lát cắt danh sách endpoint). Người cập nhật danh sách là một "tổ trưởng" trong kube-controller-manager (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>); người đọc danh sách rồi chỉnh <em>bảng chuyển cuộc gọi</em> trên từng tầng là <strong>kube-proxy</strong> (mỗi node một người).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Selector (bộ chọn nhãn)</span><span class="v">Câu "chuyển cuộc gọi cho tất cả ai đeo thẻ ghi đúng dòng này" — Service chọn pod bằng nhãn, không bằng tên. Nhãn lệch một chữ là không ai được chọn.</span></div>
  <div class="kv"><span class="k">Ready (sẵn sàng)</span><span class="v">Nhân viên đang ngồi ở bàn và nhấc máy được. Pod Running nhưng chưa Ready giống người đã vào toà nhà nhưng chưa tới bàn: có thẻ, chưa nhận cuộc gọi.</span></div>
  <div class="kv"><span class="k">EndpointSlice</span><span class="v">Danh sách người trực, mỗi dòng một địa chỉ IP:cổng kèm cờ "đang nhấc máy được / đang rời bàn". Mặc định mỗi lát chứa tối đa 100 dòng.</span></div>
  <div class="kv"><span class="k">kube-proxy</span><span class="v">Người chỉnh bảng chuyển cuộc gọi trên từng tầng (node). Không đứng giữa cuộc gọi; chỉ sửa bảng, cuộc gọi do nhân (kernel) chuyển.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod + Service</span><span class="lz-d">Bạn khai báo Service (có selector) và các pod mang nhãn. Không ai ghi tay danh sách endpoint.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ điều khiển EndpointSlice</span><span class="lz-d">Nằm trong kube-controller-manager: theo dõi (watch) Service và Pod, ghi EndpointSlice qua kube-apiserver vào etcd.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kube-proxy trên mỗi node</span><span class="lz-d">Theo dõi EndpointSlice; mỗi lần đổi thì sửa luật nat trên node của nó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kernel chuyển gói tin</span><span class="lz-d">Gói tới ClusterIP:cổng bị đổi địa chỉ đích (DNAT) sang IP của một pod trong danh sách.</span></div>
</div>
<h3>2. EndpointSlice: đọc từng trường, và ba điều kiện của một endpoint</h3>
<p>Bộ điều khiển tự tạo EndpointSlice cho <em>mọi Service có selector</em>. Một lát (slice) gom các endpoint cùng họ địa chỉ, giao thức, cổng và Service. Tệp dưới đây (<code>endpointslice-mau.yaml</code>, dạng theo trang tài liệu EndpointSlices, điền dữ liệu của <code>labflow-api</code>) cho bạn thấy các trường quan trọng. Bạn hiếm khi viết tay cái này — nhưng phải đọc được nó.</p>
<pre><code class="language-yaml"># Dạng EndpointSlice theo trang EndpointSlices (kubernetes.io), điền dữ liệu của labflow-api. Tên thật có hậu tố ngẫu nhiên.
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: labflow-api-abcde
  namespace: labflow
  labels:
    kubernetes.io/service-name: labflow-api
    endpointslice.kubernetes.io/managed-by: endpointslice-controller.k8s.io
addressType: IPv4
ports:
  - name: http
    protocol: TCP
    port: 3000
endpoints:
  - addresses: ["10.244.1.5"]
    conditions: { ready: true, serving: true, terminating: false }
    nodeName: w1
    targetRef: { kind: Pod, name: labflow-api-1, namespace: labflow }
  - addresses: ["10.244.2.8"]
    conditions: { ready: false, serving: false, terminating: false }
    nodeName: w2
    targetRef: { kind: Pod, name: labflow-api-3, namespace: labflow }</code></pre>
<table><thead><tr><th>Trường</th><th>Ý nghĩa</th><th>Vì sao quản trị viên quan tâm</th></tr></thead><tbody>
<tr><td><code>kubernetes.io/service-name</code> (nhãn)</td><td>Slice này thuộc Service nào</td><td>Lệnh tìm: <code>kubectl get endpointslices -l kubernetes.io/service-name=labflow-api</code></td></tr>
<tr><td><code>managed-by</code> (nhãn)</td><td>Ai quản slice; bộ điều khiển mặc định ghi <code>endpointslice-controller.k8s.io</code></td><td>Slice do công cụ khác quản (service mesh…) mang giá trị khác — đừng sửa tay</td></tr>
<tr><td><code>addressType</code></td><td>IPv4 hoặc IPv6</td><td>Service hai họ địa chỉ có ít nhất hai slice</td></tr>
<tr><td><code>ports</code></td><td>Cổng của <em>pod</em> (targetPort đã được giải ra số)</td><td>Sai ở đây = kết nối tới cổng mà ứng dụng không nghe</td></tr>
<tr><td><code>endpoints[].addresses</code></td><td>IP của pod</td><td>Đối chiếu với <code>kubectl get pod -o wide</code></td></tr>
<tr><td><code>endpoints[].conditions</code></td><td><code>ready</code>, <code>serving</code>, <code>terminating</code></td><td>Quyết định kube-proxy có dùng endpoint này không (bảng dưới)</td></tr>
<tr><td><code>nodeName</code></td><td>Pod nằm trên node nào</td><td>Cần cho <code>externalTrafficPolicy: Local</code> (mục 5)</td></tr>
</tbody></table>
<p>Ba điều kiện (theo trang EndpointSlices; <code>serving</code> và <code>terminating</code> ổn định từ Kubernetes 1.26):</p>
<table><thead><tr><th>Điều kiện</th><th>Nghĩa</th><th>Khi nào đúng</th></tr></thead><tbody>
<tr><td><code>serving</code></td><td>Endpoint đang trả lời được</td><td>Với pod: điều kiện Ready của pod là True</td></tr>
<tr><td><code>terminating</code></td><td>Endpoint đang bị gỡ</td><td>Pod vừa nhận lệnh xoá (có <code>deletionTimestamp</code>) — thường trước cả khi container thoát</td></tr>
<tr><td><code>ready</code></td><td>Lối tắt cho "serving và không terminating"</td><td>Luôn true nếu Service đặt <code>publishNotReadyAddresses: true</code></td></tr>
</tbody></table>
<p>Quy tắc dùng, theo cùng trang: kube-proxy <strong>thường bỏ qua endpoint đang terminating</strong>, nhưng nếu <em>mọi</em> endpoint còn lại đều vừa serving vừa terminating thì nó vẫn gửi tới đó — để một đợt cập nhật cuốn chiếu (rolling update) không làm rơi lưu lượng. Mô phỏng dưới đây là một bản rút gọn của bộ điều khiển: nó đọc chính <code>cum.yaml</code> (10 pod mẫu) và <code>services.yaml</code> (5 Service) rồi tính EndpointSlice theo đúng các quy tắc vừa nêu. Nhìn kỹ <code>labflow-api</code>: năm pod cùng nhãn, nhưng chỉ ba endpoint được dùng.</p>
<pre><code class="language-bash"># mô phỏng đọc YAML mẫu của bài (chạy được trên máy bạn, Node 22+)
node chay/cka-6-4-service-endpoint/01-endpointslice.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang EndpointSlices (kubernetes.io/docs/concepts/services-networking/endpoint-slices/)
BỎ QUA: tách slice theo 100 endpoint, IPv6, topology hints, thời gian trễ của bộ điều khiển. Dữ liệu pod là mẫu viết tay trong cum.yaml.

Service labflow/labflow-api  clusterIP=10.96.40.10  selector={"app":"labflow-api"}
  cổng 80 → targetPort 3000  (5 endpoint trong slice)
    10.244.1.5:3000  node=w1  pod=labflow-api-1  ready=true serving=true terminating=false
    10.244.2.7:3000  node=w2  pod=labflow-api-2  ready=true serving=true terminating=false
    10.244.2.8:3000  node=w2  pod=labflow-api-3  ready=false serving=false terminating=false
    10.244.1.9:3000  node=w1  pod=labflow-api-4  ready=false serving=true terminating=true
    10.244.1.13:3000  node=w1  pod=labflow-api-5  ready=true serving=true terminating=false
  → kube-proxy sẽ dùng: 10.244.1.5:3000, 10.244.2.7:3000, 10.244.1.13:3000

Service labflow/labflow-web  clusterIP=10.96.40.11  selector={"app":"labflow-web"}
  cổng 80 → targetPort 8080  (0 endpoint trong slice)
    ENDPOINTS: &lt;none&gt;
  → kube-proxy sẽ dùng: (không endpoint nào — Service này không nhận được kết nối)

Service labflow/labflow-cache  clusterIP=10.96.40.12  selector={"app":"labflow-cache"}
  cổng 6379 → targetPort 6379  (1 endpoint trong slice)
    10.244.2.10:6379  node=w2  pod=labflow-cache-1  ready=false serving=false terminating=false
  → kube-proxy sẽ dùng: (không endpoint nào — Service này không nhận được kết nối)

Service labflow/labflow-report  clusterIP=10.96.40.13  selector={"app":"labflow-report"}
  cổng 80 → targetPort 4000  (0 endpoint trong slice)
    ENDPOINTS: &lt;none&gt;
  → kube-proxy sẽ dùng: (không endpoint nào — Service này không nhận được kết nối)

Service labflow/labflow-admin  clusterIP=10.96.40.14  selector={"app":"labflow-admin"}
  cổng 80 → targetPort 8080  (1 endpoint trong slice)
    10.244.1.12:8080  node=w1  pod=labflow-admin-1  ready=true serving=true terminating=false
  → kube-proxy sẽ dùng: 10.244.1.12:8080
</div>
<div class="callout ok"><p>Đọc kết quả: <code>labflow-api-3</code> có <code>serving=false</code> (pod chưa Ready) nên <code>ready=false</code>; <code>labflow-api-4</code> có <code>serving=true</code> nhưng <code>terminating=true</code> (đang bị xoá) nên cũng <code>ready=false</code>. Cả hai <strong>vẫn nằm trong slice</strong> — slice là bản ghi trung thực về pod, còn việc "có dùng hay không" do điều kiện quyết định. Còn <code>labflow-web</code> thì slice trống hẳn: không pod nào được chọn. Hai kiểu hỏng khác nhau, hai cách chữa khác nhau — phần 3 và 4 đi vào từng kiểu.</p></div>
<div class="callout warn"><p><strong>API cũ, đừng dùng cho việc mới:</strong> <code>Endpoints</code> (số nhiều, không có "Slice") là API đời trước. Theo trang tài liệu, nó <em>deprecated</em> (không khuyến khích, sẽ bị bỏ dần) từ Kubernetes 1.33: không hỗ trợ cụm dual-stack, thiếu thông tin cho các tính năng mới như <code>trafficDistribution</code>, và cắt bớt danh sách khi quá dài (khoảng 1000 endpoint). Khi bài tập cũ bảo gõ <code>kubectl get endpoints</code>, hãy chuyển sang <code>kubectl get endpointslices</code>.</p></div>
<div class="callout ok"><p><strong>Hai biến thể của Service — đổi cách dùng slice.</strong></p><ul>
<li><strong>Headless Service</strong> (<code>clusterIP: None</code>): không có ClusterIP, nên <em>không có luật kube-proxy nào</em> cho nó và không có bước DNAT. EndpointSlice vẫn được tạo như thường, nhưng ở đây slice được dùng <em>trực tiếp</em>: CoreDNS đọc slice và trả thẳng IP các pod Ready trong câu trả lời DNS, khách tự chọn một IP. Hay gặp ở StatefulSet, nơi mỗi pod cần một tên DNS riêng (<code>pod-0.tên-service.ns.svc</code>). Pod chưa Ready bị loại khỏi câu trả lời, trừ khi Service đặt <code>publishNotReadyAddresses: true</code>. Nhận ra bằng cột CLUSTER-IP là <code>None</code> ở <code>kubectl get svc</code>.</li>
<li><strong><code>sessionAffinity: ClientIP</code></strong> (mặc định <code>None</code>): kube-proxy nhớ "IP nguồn → backend", nên các kết nối từ cùng một IP trong khoảng <code>sessionAffinityConfig.clientIP.timeoutSeconds</code> (mặc định 10800 giây, tức 3 giờ) đi tới cùng một pod; bước "chọn backend" ở mục 4 bị thay bằng việc tra bản ghi này. Hệ quả: tải có thể lệch, và nếu giữa khách và kube-proxy có một bộ cân bằng tải/NAT thì mọi khách có thể trông như cùng một IP và dồn vào một pod.</li>
</ul></div>
<h3>3. Vì sao Service không có endpoint: cây hỏi từ trên xuống</h3>
<p>Đừng đoán. Có đúng một thứ tự hỏi, đi từ gần Service tới xa, và mỗi câu trả lời bằng <strong>một lệnh</strong>. Đây là trang "Debug Services" của tài liệu chính thức, rút gọn cho phần "Service có endpoint không".</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn cả bức tranh bằng một lệnh</div><div class="lz-nsub"><code>kubectl -n NS describe svc X</code> cho cùng lúc dòng <code>Selector:</code>, <code>Port</code>/<code>TargetPort</code>, <code>Endpoints:</code> (rỗng hay có IP:cổng) và <code>Events:</code>. Đây là lệnh nhanh nhất trong phòng thi: <code>Endpoints:</code> rỗng ⇒ đi tiếp các bước dưới; có IP mà vẫn hỏng ⇒ so <code>TargetPort</code> với cổng app (phần 3.3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Service có selector không?</div><div class="lz-nsub">Selector rỗng ⇒ bộ điều khiển không tạo slice (Service tự quản endpoint, dùng cho dịch vụ ngoài cụm). Lệnh: <code>kubectl get svc X -o jsonpath='{.spec.selector}'</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Selector khớp pod nào?</div><div class="lz-nsub">Lấy đúng cặp khoá=giá trị đó, tìm pod CÙNG namespace: <code>kubectl get pods -l khoá=giá-trị</code>. Khớp 0 ⇒ phần 3.1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pod khớp đã Ready chưa?</div><div class="lz-nsub">Cột READY của <code>kubectl get pods</code>, hoặc điều kiện ở <code>describe pod</code>. Chưa Ready ⇒ phần 3.2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Slice nói gì?</div><div class="lz-nsub"><code>kubectl get endpointslices -l kubernetes.io/service-name=X</code>: cột ENDPOINTS <code>&lt;none&gt;</code> hay có IP:cổng? Có IP mà vẫn hỏng ⇒ phần 3.3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Từ đây mới tới kube-proxy và mạng</div><div class="lz-nsub">Chỉ khi slice đã đúng mới đáng mở luật trên node (mục 4) hay nghi CNI/NetworkPolicy (bài 6.2).</div></div></div>
</div>
<p><strong>Đường tắt khi thi — <code>kubectl expose</code>.</strong> Thay vì tự gõ selector (và gõ sai), để kubectl lấy selector từ chính Deployment: <code>kubectl -n labflow expose deploy labflow-api --name=labflow-api --port=80 --target-port=3000</code> (thêm <code>--type=NodePort</code> nếu cần; thêm <code>--dry-run=client -o yaml</code> để chỉ lấy khuôn YAML). Cờ <code>--port</code> là cổng của Service, <code>--target-port</code> là cổng container; selector của Service được sao từ <code>spec.selector</code> của Deployment nên <em>chắc chắn khớp</em> pod nó quản. Lệnh này cần đọc Deployment từ cụm, nên máy soạn bài (không có cụm) chưa chạy nó; hãy thử ở mục 6.</p>
<h3>3.1 Selector không khớp nhãn: lỗi hay gặp nhất, và bốn dạng của nó</h3>
<p>Selector của Service là một bản đồ nhãn. Pod được chọn khi <strong>mọi</strong> cặp khoá=giá trị trong selector đều có đúng trên pod, và pod nằm <strong>cùng namespace</strong> với Service. Từ đó ra bốn dạng lỗi: (a) gõ sai giá trị; (b) đúng giá trị nhưng khác <em>khoá</em> — kinh điển khi chuyển một ứng dụng sang Helm chart dùng nhãn chuẩn <code>app.kubernetes.io/name</code> mà Service cũ vẫn chọn <code>app</code>; (c) pod ở namespace khác; (d) nhãn đặt ở <code>metadata</code> của Deployment chứ không ở <code>spec.template.metadata</code> — pod sinh ra không mang nhãn đó. Mô phỏng <code>02-chan-doan.mjs</code> chạy cây hỏi trên 5 Service mẫu:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/02-chan-doan.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Debug Services" (kubernetes.io/docs/tasks/debug/debug-application/debug-service/) và trang EndpointSlices
BỎ QUA: mọi thứ ngoài nhãn/namespace/điều kiện Ready (DNS, kube-proxy, mạng, ứng dụng). Cây này chỉ trả lời phần "Service có endpoint không".

[labflow/labflow-api]
  1. selector khớp 5 pod: OK
  2. 3/5 endpoint ready: OK
  3. targetPort trùng containerPort khai báo: OK

[labflow/labflow-web]
  1. selector {"app":"labflow-web"} khớp 0 pod trong namespace labflow  ← DỪNG Ở ĐÂY
     gợi ý: pod labflow-web-1, labflow-web-2 mang cùng GIÁ TRỊ nhưng khác KHÓA nhãn: {"app.kubernetes.io/name":"labflow-web"}

[labflow/labflow-cache]
  1. selector khớp 1 pod: OK
  2. nhưng 0/1 endpoint ready  ← DỪNG Ở ĐÂY
     labflow-cache-1: serving=false (pod chưa Ready: xem readiness probe, &#96;kubectl describe pod&#96;)

[labflow/labflow-report]
  1. selector {"app":"labflow-report"} khớp 0 pod trong namespace labflow  ← DỪNG Ở ĐÂY
     gợi ý: có 1 pod khớp nhãn nhưng ở namespace staging (Service chỉ chọn pod CÙNG namespace)

[labflow/labflow-admin]
  1. selector khớp 1 pod: OK
  2. 1/1 endpoint ready: OK
  3. CẢNH BÁO: targetPort 8080 không nằm trong containerPort của pod (3000). containerPort chỉ là thông tin; slice vẫn có endpoint, kết nối sẽ tới cổng 8080 — ứng dụng có nghe ở đó không?
</div>
<p>Ba "selector" hay bị nhầm với nhau, và chỉ <em>một</em> trong ba được phép sửa tuỳ ý: <code>Deployment.spec.selector</code> (chọn ReplicaSet/pod mà Deployment quản; <strong>không đổi được</strong> sau khi tạo), nhãn trong <code>spec.template.metadata.labels</code> (nhãn gắn lên pod mới; phải chứa selector của Deployment) và <code>Service.spec.selector</code> (chọn pod để nhận lưu lượng; đổi bất cứ lúc nào). Kubectl sinh khuôn chuẩn cho bạn — chạy thật bằng kubectl client (không cần cụm), rồi đọc lại bằng js-yaml:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/06-kubectl-sinh.mjs</code></pre>
<div class="out">kubectl client: Client Version: v1.34.1
$ kubectl create deployment labflow-api --image=nginx:1.27 --replicas=3 --port=3000 -n labflow --dry-run=client -o yaml  &gt; deploy.generated.yaml
$ kubectl create service clusterip labflow-api --tcp=80:3000 -n labflow --dry-run=client -o yaml  &gt; svc-clusterip.generated.yaml
$ kubectl create service nodeport labflow-api --tcp=80:3000 --node-port=30080 -n labflow --dry-run=client -o yaml  &gt; svc-nodeport.generated.yaml

--- Service sinh ra (ClusterIP), phần spec ---
spec:
  ports:
    - name: 80-3000
      port: 80
      protocol: TCP
      targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP

--- Nhãn trong pod template của Deployment ---
app: labflow-api

selector của Service khớp nhãn pod template? true

Sau khi đổi nhãn pod sang chuẩn app.kubernetes.io/name (như khi chuyển sang Helm chart) mà QUÊN sửa Service:
selector của Service {"app":"labflow-api"} khớp nhãn pod {"app.kubernetes.io/name":"labflow-api"}? false

Các tệp YAML đã đọc lại được:
  deploy.generated.yaml: Deployment/labflow-api
  svc-clusterip.generated.yaml: Service/labflow-api
  svc-nodeport.generated.yaml: Service/labflow-api</div>
<div class="callout ok"><p>Số phiên bản kubectl in ở dòng đầu là của <em>máy soạn</em> (client v1.34.1); máy bạn có thể khác. Các tệp <code>deploy.generated.yaml</code>, <code>svc-clusterip.generated.yaml</code>, <code>svc-nodeport.generated.yaml</code> nằm trong thư mục <code>chay/cka-6-4-service-endpoint/</code> để bạn mở xem.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán nhãn bằng tay lên pod để "cho chạy", rồi quên.</strong> <code>kubectl label pod …</code> làm endpoint xuất hiện ngay, nên trông như đã sửa. Nhưng pod do Deployment tạo sẽ bị thay ở lần cập nhật kế tiếp bằng pod mới theo <em>template</em> — không còn nhãn bạn gắn tay, và Service lại trống đúng lúc đang deploy. Sửa ở nguồn: hoặc <code>Service.spec.selector</code>, hoặc nhãn trong pod template (chấp nhận pod được tạo lại).</p></div>
<p>Khi chữa bằng cách sửa selector của Service, có một cái bẫy nhỏ về cách "vá": kubectl patch mặc định gộp (merge) bản đồ chứ không thay cả bản đồ. Mô phỏng <code>07-de-thi.mjs</code> áp quy tắc JSON Merge Patch (RFC 7386, giá trị <code>null</code> nghĩa là xoá khoá) lên Service hỏng; nó cũng là bản chấm cho bài tập kiểu đề thi ở mục 10:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/07-de-thi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang EndpointSlices; phần merge patch theo RFC 7386 (JSON Merge Patch)
BỎ QUA: bộ điều khiển Deployment/ReplicaSet thật (pod sinh ra ở đây được giả định Ready), thời gian chờ. Pod suy ra từ Deployment trong de-thi/.

Trước khi sửa: selector {"app":"labflow-api"} → 0 endpoint
Sau khi sửa  : selector {"app.kubernetes.io/name":"labflow-api"} → 3 endpoint

vá chỉ THÊM khóa mới  → selector {"app":"labflow-api","app.kubernetes.io/name":"labflow-api"} → 0 endpoint  (khóa cũ app=labflow-api vẫn còn, không pod nào có)
vá có app: null       → selector {"app.kubernetes.io/name":"labflow-api"} → 3 endpoint

THẬT (kubectl client, --local): kubectl set selector … app.kubernetes.io/name=labflow-api → selector {"app.kubernetes.io/name":"labflow-api"} → 3 endpoint  (khóa cũ app đã bị ghi đè)</div>
<p>Kết luận thực hành — <strong>một cách chính</strong>: để <em>đổi</em> selector (không chỉ thêm), dùng <code>kubectl patch</code> với khoá cũ đặt <code>null</code>: <code>kubectl -n labflow patch svc labflow-api -p '{"spec":{"selector":{"app":null,"app.kubernetes.io/name":"labflow-api"}}}'</code> — đây cũng là lời giải ở mục 6 và 10, và dòng cuối của <code>07-de-thi.mjs</code> ở trên cho thấy nếu quên <code>null</code> thì vẫn 0 endpoint. Hai cách khác nếu bạn thích: chỉnh tệp YAML trong Git rồi <code>kubectl apply</code>; hoặc <code>kubectl set selector</code> (cách khác — lệnh ghi đè selector cũ, và dòng "THẬT" cuối của <code>07-de-thi.mjs</code> chạy nó bằng kubectl client v1.34.1 với <code>--local</code> và thấy nó chấp nhận khoá có tiền tố <code>app.kubernetes.io/name</code>; nhưng chưa kiểm trên cụm thật, nên bài chọn <code>patch</code>).</p>
<h3>3.2 Pod Running nhưng chưa Ready: ở trong toà nhà không có nghĩa là đã nhấc máy</h3>
<p>Pod có thể <em>Running</em> (container đã chạy) mà <strong>chưa Ready</strong>. Ready do <strong>readiness probe</strong> (phép thăm dò sẵn sàng — kubelet hỏi ứng dụng "bạn nhận việc được chưa?") quyết định, và nó khác hẳn <em>liveness probe</em> (hỏi "bạn còn sống không?"; trả lời sai thì container bị khởi động lại). Chưa Ready ⇒ <code>serving=false</code> ⇒ rút khỏi luật. Đây là cơ chế đúng, không phải lỗi: ứng dụng Node của bạn đang chạy migrate, đang nạp cache, hay <em>mất kết nối PostgreSQL</em> thì không nên nhận khách.</p>
<p>Demo dưới đây dùng một <strong>server Node thật</strong> (<code>node:http</code>, cổng 21040, tự đóng) với <code>/healthz</code> luôn 200 và <code>/readyz</code> trả 503 trong 4 lần hỏi đầu rồi 200. Bộ thăm dò mô phỏng kubelet (<code>failureThreshold: 3</code>: hỏng 3 lần liên tiếp mới tuyên bố chưa Ready) bật/tắt điều kiện Ready của một pod, và EndpointSlice mô phỏng phản ứng theo. Phần HTTP là thật; kubelet và slice là mô phỏng; "PostgreSQL chết" là một cờ trong chương trình.</p>
<pre><code class="language-javascript">// phần đáng đọc nhất của server demo: /readyz KHÁC /healthz
if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
if (req.url === '/readyz') {
  state.requests++;
  const warming = state.requests &lt;= 4;   // đang chạy migrate / nạp cache
  const ok = !warming &amp;&amp; state.dbUp;     // phụ thuộc quan trọng (PostgreSQL) phải sống
  res.writeHead(ok ? 200 : 503); return res.end(warming ? 'warming-up' : state.dbUp ? 'ready' : 'db-down');
}</code></pre>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/05-readyz.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Configure Liveness, Readiness and Startup Probes" và trang EndpointSlices; server HTTP là THẬT, kubelet và EndpointSlice là MÔ PHỎNG
BỎ QUA: kubelet thật (chu kỳ periodSeconds, timeoutSeconds, initialDelaySeconds), độ trễ truyền tin tới bộ điều khiển. Thăm dò theo SỐ LẦN (không theo giờ) để output ổn định; failureThreshold=3, successThreshold=1. Một lần chạy.

khởi đầu: slice: 10.244.1.20:3000 ready=false | kube-proxy dùng 0 endpoint
probe # 1: GET /readyz → 503 warming-up
probe # 2: GET /readyz → 503 warming-up
probe # 3: GET /readyz → 503 warming-up
probe # 4: GET /readyz → 503 warming-up
probe # 5: GET /readyz → 200 ready → Pod chuyển Ready=True
           slice: 10.244.1.20:3000 ready=true | kube-proxy dùng 1 endpoint
probe # 6: GET /readyz → 200 ready
probe # 7: GET /readyz → 200 ready
  &gt;&gt;&gt; (đổi cờ) PostgreSQL "chết": /readyz sẽ trả 503
probe # 8: GET /readyz → 503 db-down (hỏng lần 1/3, vẫn Ready)
probe # 9: GET /readyz → 503 db-down (hỏng lần 2/3, vẫn Ready)
probe #10: GET /readyz → 503 db-down → 3 lần hỏng liên tiếp: Pod chuyển Ready=False
           slice: 10.244.1.20:3000 ready=false | kube-proxy dùng 0 endpoint
  &gt;&gt;&gt; (đổi cờ) PostgreSQL sống lại
probe #11: GET /readyz → 200 ready → Pod chuyển Ready=True
           slice: 10.244.1.20:3000 ready=true | kube-proxy dùng 1 endpoint

/healthz (liveness) suốt thời gian đó vẫn: 200 — container KHÔNG bị khởi động lại, chỉ bị rút khỏi danh sách endpoint.
server đã đóng</div>
<div class="callout ok"><p>Ba điều cần thấy: (1) pod <em>chỉ</em> vào danh sách dùng được sau lần 200 đầu tiên; (2) mất phụ thuộc thì pod bị rút khỏi slice sau đúng 3 lần hỏng, <strong>không</strong> bị khởi động lại — <code>/healthz</code> vẫn 200; (3) có thời gian trễ giữa lúc ứng dụng hỏng và lúc luật đổi (ở đây 3 lần thăm dò; ở cụm thật là <code>periodSeconds</code> × <code>failureThreshold</code> cộng độ trễ truyền tin tới kube-proxy). Thời gian không in ra vì thăm dò tính theo số lần; máy bạn chạy sẽ ra cùng dãy dòng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — readiness kiểm cả những thứ dùng chung — một lần PostgreSQL chớp tắt là cả Service rỗng.</strong> Nếu <code>/readyz</code> của MỌI bản sao đều gọi <code>SELECT 1</code> vào cùng một PostgreSQL, thì khi CSDL chớp tắt, <em>tất cả</em> pod cùng chưa Ready cùng lúc: danh sách endpoint trống và mọi request bị từ chối — kể cả những route không cần CSDL. Quy tắc thường dùng: readiness chỉ trả lời "<em>riêng tôi</em> nhận việc được chưa" (đã khởi động xong, hàng đợi không đầy), còn phụ thuộc dùng chung thì để cảnh báo và để ứng dụng tự trả lỗi 503 có chủ đích ở route cần nó. Đây là quyết định thiết kế, cân nhắc theo từng dịch vụ — không có đáp án một dòng.</p></div>
<p>Hai chi tiết khác của Ready hay làm quản trị viên bất ngờ. <strong>Thứ nhất</strong>, trong lúc cập nhật cuốn chiếu, pod cũ có <code>terminating=true</code> ngay khi nhận lệnh xoá — slice đã đổi <em>trước</em> khi container thoát; đó là lý do ứng dụng cần xử lý SIGTERM cho êm (bài về tắt êm ở khoá kubernetes, đang soạn). <strong>Thứ hai</strong>, cờ <code>publishNotReadyAddresses: true</code> của Service ép <code>ready</code> luôn true; nó dành cho trường hợp đặc biệt (cần phát hiện đồng đẳng khi đang khởi động, như một số cụm CSDL), <em>không</em> phải cách chữa cho pod không bao giờ Ready — làm thế là gửi khách tới nơi chưa mở cửa.</p>
<h3>3.3 Có endpoint mà vẫn không thông: slice đúng, nhưng cổng hoặc mạng sai</h3>
<p>Slice có IP:cổng không chứng minh ứng dụng đang nghe ở đó. Kube-proxy không kiểm tra cổng. Ba nguyên nhân thường gặp, theo thứ tự nên thử:</p>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân thường gặp</th><th>Cách kiểm</th></tr></thead><tbody>
<tr><td>Có endpoint, kết nối bị từ chối tức thì từ pod khác khi gọi <em>thẳng IP pod</em></td><td><code>targetPort</code> sai (mô phỏng cảnh báo cho <code>labflow-admin</code>: targetPort 8080, container khai 3000), hoặc ứng dụng Node nghe <code>127.0.0.1</code> thay vì <code>0.0.0.0</code> — <code>app.listen(3000, '127.0.0.1')</code> chỉ nhận kết nối từ <em>bên trong</em> pod</td><td><code>kubectl exec</code> vào pod, xem cổng đang nghe (<code>ss -ltn</code> nếu ảnh có); gọi thử <code>curl IP-pod:cổng</code> từ pod tạm</td></tr>
<tr><td>Gọi thẳng IP pod được, gọi ClusterIP thì timeout</td><td>kube-proxy không chạy/không cập nhật trên node đó, hoặc luật chưa có</td><td>Mục 4: xem luật trên chính node chứa pod đang gọi</td></tr>
<tr><td>Gọi từ pod này được, từ pod kia (namespace khác) thì timeout</td><td>NetworkPolicy chặn (bài 6.2)</td><td><code>kubectl get networkpolicy -A</code>; chỉ thực thi nếu CNI hỗ trợ</td></tr>
</tbody></table>
<h3>4. Theo một gói tin từ ClusterIP tới pod</h3>
<p>Bây giờ giả sử slice đã đúng. Pod <code>labflow-web-1</code> (nhân viên ở tầng 1) gọi <code>http://labflow-api</code>. Điều đáng nhớ nhất: <strong>không có tiến trình nào đứng giữa cuộc gọi</strong>. kube-proxy chỉ <em>viết luật</em>; việc đổi địa chỉ và chuyển gói do nhân Linux (netfilter) làm, ngay trên đường đi của gói tin. Đây là bảy bước:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên thành ClusterIP</div><div class="lz-nsub">CoreDNS (bài 6.3) trả <code>labflow-api.labflow.svc.cluster.local</code> → ClusterIP, ví dụ 10.96.40.10. ClusterIP không nằm trên card mạng nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod gửi gói đầu tiên</div><div class="lz-nsub">Nguồn: IP của pod (10.244.1.6:cổng ngẫu nhiên). Đích: 10.96.40.10:80. Gói rời pod qua cặp veth tới node (CNI — bài 6.1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Luật nat khớp địa chỉ đích</div><div class="lz-nsub">Trong chế độ iptables, bảng nat có chain <code>KUBE-SERVICES</code>; luật khớp "đích = ClusterIP:cổng" nhảy sang chain <code>KUBE-SVC-&lt;băm&gt;</code> của Service đó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chọn một backend</div><div class="lz-nsub">Chain của Service chứa một luật mỗi endpoint <em>dùng được</em> (xác suất ngẫu nhiên nối tầng); luật chọn nhảy sang chain <code>KUBE-SEP-&lt;băm&gt;</code> của endpoint đó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">DNAT</div><div class="lz-nsub">Chain endpoint đổi địa chỉ đích từ ClusterIP:80 thành IP-pod:3000 (DNAT: đổi đích). Từ đây gói là một gói thường tới một pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">conntrack ghi nhớ</div><div class="lz-nsub">Nhân ghi một mục theo dõi kết nối. Các gói sau của <em>cùng kết nối</em> không chạy lại luật mà theo mục này — nên đổi endpoint không làm đổi backend của kết nối đang mở.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Chiều trả lời</div><div class="lz-nsub">Pod gửi lại từ IP-pod:3000; conntrack khớp và viết lại nguồn thành ClusterIP:80. Ứng dụng web tưởng mình nói chuyện với 10.96.40.10 suốt.</div></div></div>
</div>
<p>Mô phỏng <code>03-goi-tin.mjs</code> đi đúng bảy bước đó trên dữ liệu mẫu (cùng <code>cum.yaml</code> và <code>services.yaml</code>), dùng chính các endpoint <em>dùng được</em> của mục 2 làm danh sách backend:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/03-goi-tin.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Virtual IPs and Service Proxies" (kubernetes.io/docs/reference/networking/virtual-ips/) và trang "Using Source IP"
BỎ QUA: tên chain thật (KUBE-SVC-&lt;băm&gt;), netfilter hook chi tiết, đường đi qua CNI giữa node, SNAT/hairpin, thời hạn conntrack, IPVS/nftables. Hạt giống cố định, một lần chạy.

--- Kết nối 1: web-1 (10.244.1.6) gọi labflow-api (ClusterIP 10.96.40.10:80) ---
  [SYN ] gói tới node: 10.244.1.6:41234 → 10.96.40.10:80
      luật của Service labflow-api: 3 backend → chọn ngẫu nhiên labflow-api-1 (10.244.1.5:3000); DNAT 10.96.40.10:80 → 10.244.1.5:3000
      conntrack ghi nhớ: [10.244.1.6:41234 → 10.96.40.10:80] ⇄ [10.244.1.5:3000 → 10.244.1.6:41234]
  [dữ liệu] gói tới node: 10.244.1.6:41234 → 10.96.40.10:80
      conntrack có sẵn mục cho kết nối này → không chạy lại luật; DNAT 10.96.40.10:80 → 10.244.1.5:3000
  [trả lời] pod gửi: 10.244.1.5:3000 → 10.244.1.6:41234
      conntrack khớp chiều trả lời → viết lại nguồn 10.244.1.5:3000 thành 10.96.40.10:80; ứng dụng thấy trả lời đến từ ClusterIP

--- Mười kết nối mới (cổng nguồn khác nhau) tới cùng ClusterIP ---
  phân bố backend: {"10.244.1.5:3000":3,"10.244.1.13:3000":3,"10.244.2.7:3000":4}

--- Kết nối tới labflow-web (selector không khớp nhãn pod) ---
  [SYN ] gói tới node: 10.244.1.6:43000 → 10.96.40.11:80
      luật của Service labflow-web: KHÔNG có endpoint dùng được → từ chối kết nối (REJECT)

--- Kết nối tới labflow-cache (pod có nhưng chưa Ready) ---
  [SYN ] gói tới node: 10.244.1.6:43001 → 10.96.40.12:6379
      luật của Service labflow-cache: KHÔNG có endpoint dùng được → từ chối kết nối (REJECT)</div>
<div class="callout ok"><p>Chú ý ba chỗ: (1) gói thứ hai của kết nối 1 <em>không</em> chọn lại backend — nó theo conntrack; (2) mười kết nối mới chia cho ba backend dùng được, <strong>không có</strong> <code>labflow-api-3</code> (chưa Ready) hay <code>labflow-api-4</code> (đang terminating); (3) hai Service rỗng bị từ chối ngay. Ngoài đời, kiểu hỏng "từ chối ngay" thường khác kiểu "treo tới timeout": từ chối ngay hay đi cùng Service không có endpoint (kube-proxy iptables thường cài luật từ chối — bạn tự kiểm bằng <code>iptables-save</code> bên dưới), còn treo hay là do luật có nhưng đường đi hỏng (NetworkPolicy, CNI, node tắt tường). Đây là quan sát thực tế để định hướng, không phải đảm bảo.</p></div>
<p><strong>Làm thật trên cụm của bạn</strong> (chế độ iptables, mặc định của kubeadm và kind; chế độ khác thì xem bài 6.1). Chạy trên <em>node</em> có pod đang gọi, không phải trong pod. Tên chain có mã băm nên ta tìm bằng chuỗi chú thích <code>namespace/service</code> mà kube-proxy gắn vào mỗi luật:</p>
<pre><code class="language-bash"># 1) Cụm của bạn đang ở chế độ nào? (chạy TRÊN node; cổng 10249 là cổng đo của kube-proxy)
curl -s localhost:10249/proxyMode

# 2) ClusterIP và endpoint của Service (chạy ở máy có kubectl)
kubectl -n labflow get svc labflow-api
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api

# 3) Luật nat của Service đó (trên node; với kind: docker exec kind-worker iptables-save ...)
sudo iptables-save -t nat | grep 'labflow/labflow-api'

# 4) Bản ghi theo dõi kết nối tới ClusterIP (cần công cụ conntrack; thiếu thì bỏ qua bước này)
sudo conntrack -L -d CLUSTER-IP-CUA-SERVICE</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> bước 1 in ra <code>iptables</code> (hoặc <code>ipvs</code>/<code>nftables</code> nếu bạn đã đổi). Bước 2 cho cột CLUSTER-IP của Service và cột ENDPOINTS liệt kê IP:cổng của các pod; số IP bằng số pod Ready. Bước 3 in các dòng có chú thích <code>labflow/labflow-api</code>: một dòng khớp đích ClusterIP ở chain <code>KUBE-SERVICES</code> nhảy sang một chain <code>KUBE-SVC-…</code>, trong chain đó mỗi endpoint một luật chọn ngẫu nhiên nhảy sang chain <code>KUBE-SEP-…</code> chứa dòng <code>DNAT --to-destination IP-pod:cổng</code>. <strong>Đạt khi:</strong> bạn đối chiếu được từng IP trong các dòng DNAT với một dòng của cột ENDPOINTS, và không thấy IP của pod chưa Ready.</p></div>
<p>Nếu bạn thấy thêm dòng <code>MARK --set-xmark 0x00004000/0x00004000</code> trong chain endpoint (trang debug của tài liệu có ví dụ y hệt): đó là luật đánh dấu để làm SNAT khi một pod tự gọi Service của chính nó và trúng chính mình (hairpin — "quay đầu") — không phải lỗi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng ClusterIP "ping được" hay "mở cổng" trên node.</strong> ClusterIP là địa chỉ ảo: không card nào mang nó, không tiến trình nào nghe ở đó. Vì thế <code>ss -ltn</code> trên node không thấy cổng của Service, và (ở chế độ iptables) <code>ping</code> ClusterIP thường không trả lời vì luật chỉ khớp TCP/UDP theo cổng của Service — thử bằng <code>curl</code> hoặc <code>nc</code> tới đúng cổng. Gỡ lỗi theo cách "có tiến trình nghe không" sẽ dẫn bạn sai hướng; hãy xem luật và conntrack.</p></div>
<p>Còn nếu kube-proxy trên một node ngừng chạy? Luật đã cài thường vẫn còn trong nhân (bài 6.1 đã ghi điều này kèm cách thử), nhưng không ai cập nhật chúng nữa: pod mới không vào luật, pod đã chết vẫn có thể còn nằm trong luật. Triệu chứng là "chỉ node đó có chuyện" — một dấu hiệu rất đặc trưng để khoanh vùng.</p>
<h3>5. NodePort và externalTrafficPolicy: mở cửa ra ngoài, và ai trả giá</h3>
<p><strong>NodePort</strong> là loại Service mở một cổng cố định (mặc định dải 30000–32767, đặt bằng cờ <code>--service-node-port-range</code> của kube-apiserver) trên <em>mọi</em> node; kết nối tới <code>IP-bất-kỳ-node:nodePort</code> được chuyển tới một endpoint Ready — kể cả khi endpoint nằm ở node khác. Nó xây trên ClusterIP, nên mọi thứ ở mục 2–4 vẫn đúng. Dưới đây là tệp <code>nodeport.yaml</code>: thân do <code>kubectl create service nodeport … --dry-run=client -o yaml</code> sinh ở mục 3.1, thêm tay <code>externalTrafficPolicy</code> (lệnh <code>create service</code> không có cờ cho trường này).</p>
<pre><code class="language-yaml"># NodePort của labflow-api — thân do &#96;kubectl create service nodeport … --dry-run=client -o yaml&#96; sinh, thêm tay externalTrafficPolicy
apiVersion: v1
kind: Service
metadata: { name: labflow-api, namespace: labflow, labels: { app: labflow-api } }
spec:
  type: NodePort
  clusterIP: 10.96.40.10
  externalTrafficPolicy: Local
  selector: { app: labflow-api }
  ports:
    - { name: http, port: 80, targetPort: 3000, nodePort: 30080, protocol: TCP }</code></pre>
<p>Trường <code>externalTrafficPolicy</code> trả lời một câu hỏi: lưu lượng từ <em>bên ngoài</em> cụm, khi vào một node, được phép đi tới endpoint ở node khác không?</p>
<table><thead><tr><th></th><th><code>Cluster</code> (mặc định)</th><th><code>Local</code></th></tr></thead><tbody>
<tr><td>Chọn endpoint</td><td>Mọi endpoint Ready của cả cụm</td><td>Chỉ endpoint Ready trên chính node nhận</td></tr>
<tr><td>IP nguồn mà pod thấy</td><td>Bị đổi (SNAT) thành IP của node — mất IP thật của khách</td><td>Giữ nguyên IP khách</td></tr>
<tr><td>Node không có endpoint</td><td>Vẫn nhận và chuyển tiếp sang node khác (thêm một bước nhảy)</td><td>KHÔNG chuyển tiếp: gói bị bỏ</td></tr>
<tr><td>Kiểm tra sức khoẻ cho bộ cân bằng tải</td><td>Cổng 10256 <code>/healthz</code> của kube-proxy: 200 nếu <em>kube-proxy</em> còn khoẻ — không xét endpoint. NodePort thuần không có health check theo endpoint</td><td><code>healthCheckNodePort</code> — một cổng riêng của <em>từng Service</em>, Kubernetes chỉ cấp cho Service <code>type: LoadBalancer</code> dùng <code>Local</code> (NodePort trần không có): trả 200 khi node có endpoint cục bộ, 503 khi không có</td></tr>
<tr><td>Cân bằng tải ở pod</td><td>Đều theo số endpoint</td><td>Có thể lệch nếu số pod mỗi node khác nhau</td></tr>
</tbody></table>
<p>Mô phỏng <code>04-nodeport.mjs</code> dùng ba node (w1, w2, w3), năm pod mẫu: ba endpoint Ready — hai ở w1, một ở w2, không cái nào ở w3. Ba kịch bản: NodePort + <code>Cluster</code>, NodePort + <code>Local</code>, và <code>type: LoadBalancer</code> + <code>Local</code>. Giả định (nói rõ vì đây là chỗ mô phỏng khác đời thật): bộ cân bằng tải bên ngoài chia <em>đều</em> yêu cầu cho các node nó còn gửi tới — với NodePort thuần đó là một danh sách node tĩnh (cả ba node, vì không có health check theo endpoint), với LoadBalancer + <code>Local</code> đó là các node có <code>healthCheckNodePort</code> trả 200. Mỗi dòng cũng in 10256 <code>/healthz</code> để thấy cổng này luôn 200 (kube-proxy còn sống) và không phân biệt node có pod hay không. Khách giả có IP 203.0.113.9 (dải tài liệu), chạy 9000 yêu cầu, một lần chạy, hạt giống cố định:</p>
<pre><code class="language-bash">node chay/cka-6-4-service-endpoint/04-nodeport.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang "Virtual IPs and Service Proxies" (mục Traffic policies) và trang "Using Source IP"
BỎ QUA: bộ cân bằng tải thật (ở đây giả định nó chia ĐỀU yêu cầu cho các node nó còn gửi tới), đường đi mạng giữa node, hairpin, conntrack. Hạt giống cố định, một lần chạy.
Quy ước: NodePort thuần KHÔNG có health check theo endpoint (bộ cân bằng tải phía trước chỉ có danh sách node tĩnh). healthCheckNodePort chỉ được cấp cho Service type=LoadBalancer + Local: trả 200 nếu node có endpoint cục bộ, 503 nếu không. Cổng 10256 /healthz chỉ báo kube-proxy còn sống (không xét endpoint).

===== type: NodePort, externalTrafficPolicy: Cluster  (nodePort 30080) =====
endpoint ready: labflow-api-1@w1, labflow-api-2@w2, labflow-api-5@w1
  curl 192.168.56.11:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | nguồn bị đổi (SNAT) thành 192.168.56.11, rồi chọn một trong 3 endpoint của cả cụm (có thể qua node khác)
  curl 192.168.56.12:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | nguồn bị đổi (SNAT) thành 192.168.56.12, rồi chọn một trong 3 endpoint của cả cụm (có thể qua node khác)
  curl 192.168.56.13:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | nguồn bị đổi (SNAT) thành 192.168.56.13, rồi chọn một trong 3 endpoint của cả cụm (có thể qua node khác)
  9000 yêu cầu, bộ cân bằng tải danh sách node tĩnh, gửi đều cho cả 3 node → số yêu cầu mỗi pod: {"labflow-api-2":2998,"labflow-api-5":2984,"labflow-api-1":3018} | bị bỏ: 0

===== type: NodePort, externalTrafficPolicy: Local  (nodePort 30080) =====
endpoint ready: labflow-api-1@w1, labflow-api-2@w2, labflow-api-5@w1
  curl 192.168.56.11:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.12:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.13:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort: không có (không có health check theo endpoint) | không có endpoint trên node → KHÔNG chuyển tiếp (gói bị bỏ)
  9000 yêu cầu, bộ cân bằng tải danh sách node tĩnh, gửi đều cho cả 3 node → số yêu cầu mỗi pod: {"labflow-api-5":1475,"labflow-api-2":3000,"labflow-api-1":1525} | bị bỏ: 3000

===== type: LoadBalancer, externalTrafficPolicy: Local  (nodePort 30080) =====
endpoint ready: labflow-api-1@w1, labflow-api-2@w2, labflow-api-5@w1
  curl 192.168.56.11:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort=200 | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.12:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort=200 | chuyển tới endpoint trên chính node, nguồn GIỮ NGUYÊN 203.0.113.9:50000
  curl 192.168.56.13:30080  | 10256 /healthz=200 (chỉ báo kube-proxy sống) | healthCheckNodePort=503 | không có endpoint trên node → KHÔNG chuyển tiếp (gói bị bỏ)
  9000 yêu cầu, bộ cân bằng tải chỉ gửi tới 2 node có healthCheckNodePort=200 → số yêu cầu mỗi pod: {"labflow-api-5":2222,"labflow-api-2":4500,"labflow-api-1":2278} | bị bỏ: 0

===== internalTrafficPolicy: Local (lưu lượng TRONG cụm) =====
  pod ở node w1 gọi Service: tới labflow-api-1, labflow-api-5
  pod ở node w2 gọi Service: tới labflow-api-2
  pod ở node w3 gọi Service: không có endpoint cục bộ → kube-proxy bỏ gói (theo trang Virtual IPs)</div>
<div class="callout ok"><p>Đọc ba kết quả: (1) NodePort + <code>Cluster</code>: mỗi pod nhận khoảng một phần ba, không gói nào bị bỏ, nhưng <strong>pod chỉ thấy IP của node</strong>. (2) NodePort + <code>Local</code>: IP khách được giữ, nhưng danh sách node tĩnh vẫn gửi một phần ba yêu cầu tới w3 — node không có pod — và <strong>3000 trong 9000 yêu cầu bị bỏ</strong>; ở đây <em>không</em> có health check theo endpoint nào để bộ cân bằng tải tránh w3 (10256 vẫn 200). (3) <code>type: LoadBalancer</code> + <code>Local</code>: <code>healthCheckNodePort</code> của w3 trả 503 nên bộ cân bằng tải tự bỏ w3, không yêu cầu nào bị rơi; nhưng <code>labflow-api-2</code> — pod duy nhất ở w2 — gánh <strong>gấp đôi</strong> mỗi pod ở w1, vì tải chia theo node chứ không theo pod. Con số 4500 so với khoảng 2250 là kết quả của giả định "chia đều theo node" ở trên; bộ cân bằng tải thật có thể có cách chia khác, nên hãy đo lại trên hệ thống của bạn. Cách giảm lệch: rải pod đều giữa các node (bài 7.3, topology spread) hoặc dùng <code>Cluster</code> nếu không cần IP khách.</p></div>
<p>Phần cuối của đầu ra là <code>internalTrafficPolicy: Local</code> — cùng ý nhưng cho lưu lượng <em>từ trong cụm</em>: theo trang Virtual IPs, nếu không có endpoint cục bộ thì kube-proxy bỏ gói. Dùng khi bạn cố tình muốn "chỉ gọi bản sao cùng node" (ví dụ agent thu log chạy mỗi node một bản), và <strong>không bao giờ</strong> bật bừa cho Service thường.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>externalTrafficPolicy: Local</code> mà không ai kiểm tra node nào có pod.</strong> Với <code>Local</code>, node không có endpoint <em>bỏ</em> gói. Nếu thứ đứng trước là danh sách node tĩnh (nginx upstream liệt kê cả ba node, hay DNS trỏ cả ba) thì cứ khoảng một yêu cầu trong ba rơi vào hố đen, và lỗi chập chờn — khó gỡ nhất. Đừng nhầm hai cổng: cổng 10256 <code>/healthz</code> của kube-proxy chỉ cho biết <em>kube-proxy</em> còn sống — node không có pod vẫn trả 200 ở đó, nên nhắm health check vào 10256 không cứu được bạn. Cờ "node này có endpoint cục bộ" nằm ở <code>healthCheckNodePort</code>, và Kubernetes chỉ cấp cổng đó cho Service <code>type: LoadBalancer</code> dùng <code>Local</code> (bộ cân bằng tải của nhà cung cấp cloud tự dùng nó). NodePort trần không có health check theo endpoint, nên chọn một trong ba: chỉ liệt kê các node đang có pod (và cập nhật khi pod dời chỗ), hoặc dùng <code>Cluster</code>, hoặc đổi sang <code>type: LoadBalancer</code> để có <code>healthCheckNodePort</code>.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu — một NodePort là một cánh cửa trên MỌI node.</strong> Khi bạn tạo Service NodePort, cổng đó mở trên IP của mọi node chạy kube-proxy. Nếu tường lửa/nhóm bảo mật của VPS cho phép dải 30000–32767 từ Internet, bất kỳ ai quét cổng đều chạm tới ứng dụng của bạn mà không qua Ingress, không qua giới hạn tốc độ, không qua WAF (tường lửa ứng dụng web). Phòng: chỉ mở các cổng cần thiết ở tường lửa; hạn IP nghe bằng <code>nodePortAddresses</code>/<code>--nodeport-addresses</code> của kube-proxy (trang Service ghi cờ này); cho lưu lượng công cộng đi qua Ingress/Gateway (bài 6.5) thay vì NodePort trần.</p></div>
<div class="callout warn"><p><strong>Nếu… thì sao?</strong> Giả sử cổng AI của cuongthai.com chạy sau một NodePort <code>Cluster</code> và đếm giới hạn "câu hỏi mỗi ngày theo IP" bằng IP của <em>kết nối TCP</em>. Mọi yêu cầu sẽ hiện ra từ IP của vài node, nên một người dùng xấu và cả nghìn người dùng tốt dùng chung vài "địa chỉ" — giới hạn theo IP mất nghĩa. Với <code>Local</code> (hoặc đọc IP khách từ header của lớp phía trước, như thực tế khi đứng sau Cloudflare) thì mới đếm đúng. Đây là kịch bản giả định để thấy vì sao trường này tồn tại, không phải mô tả cấu hình hiện tại của cuongthai.com.</p></div>
<h3>6. Chạy thử từng bước: tự làm hỏng rồi tự chữa trên cụm của bạn</h3>
<p>Phần này cần cụm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (kind hoặc ba máy ảo) và <code>kubectl</code> đã trỏ đúng vào cụm. Máy soạn bài không có cụm, nên các lệnh dưới <strong>chưa được chạy trong bài</strong>; bên dưới mỗi khối là điều bạn cần thấy và tiêu chí Đạt. Hai tệp YAML dưới đây có thật trong <code>chay/cka-6-4-service-endpoint/de-thi/</code> (đã được đọc lại bằng js-yaml ở <code>08-doc-yaml.mjs</code>); hãy lưu chúng cùng tên. Cố tình, Service chọn nhãn <code>app</code> còn pod mang nhãn chuẩn <code>app.kubernetes.io/name</code> — đúng lỗi "chuyển sang Helm chart" ở mục 3.1.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata: { name: labflow-api, namespace: labflow }
spec:
  replicas: 3
  selector:
    matchLabels: { app.kubernetes.io/name: labflow-api }
  template:
    metadata:
      labels: { app.kubernetes.io/name: labflow-api, app.kubernetes.io/part-of: labflow }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports: [{ containerPort: 80 }]
          readinessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 2</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata: { name: labflow-api, namespace: labflow }
spec:
  selector: { app: labflow-api }
  ports: [{ name: http, port: 80, targetPort: 80 }]</code></pre>
<pre><code class="language-bash"># Bước 1: dựng đúng trạng thái hỏng
kubectl create namespace labflow
kubectl apply -f de-thi/deployment.yaml -f de-thi/service-hong.yaml

# Bước 2: nhìn từ ngoài vào trong — Pod, Service, rồi slice
kubectl -n labflow describe svc labflow-api
kubectl -n labflow get pods -o wide --show-labels
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api

# Bước 3: thử gọi từ một pod tạm (busybox:1.36)
kubectl -n labflow run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> bước 2: <code>describe svc</code> in một lần dòng <code>Selector: app=labflow-api</code>, <code>Port</code>/<code>TargetPort</code> (80 và 80) và <code>Endpoints:</code> rỗng (hoặc <code>&lt;none&gt;</code>); ba pod <code>labflow-api-…</code> ở trạng thái Running (sau ít giây, READY 1/1), cột nhãn có <code>app.kubernetes.io/name=labflow-api</code> và <em>không có</em> <code>app=labflow-api</code>; lệnh <code>get endpointslices</code> hiện một slice với cột ENDPOINTS trống: kubectl in <code>&lt;unset&gt;</code>, còn trang debug của tài liệu (và bài này) viết <code>&lt;none&gt;</code> — cùng một nghĩa. Bước 3: <code>wget</code> không in được trang — báo hết thời gian hoặc bị từ chối kết nối (bạn thấy dạng nào là thông tin để đối chiếu với nhận xét ở mục 4). <strong>Đạt khi:</strong> bạn chỉ ra được bằng đúng một câu vì sao slice trống ("selector <code>app=labflow-api</code> không khớp nhãn nào trên pod").</p></div>
<pre><code class="language-bash"># Bước 4: chữa ở Service — thay HẲN selector (khoá cũ đặt null để xoá)
kubectl -n labflow patch svc labflow-api -p '{"spec":{"selector":{"app":null,"app.kubernetes.io/name":"labflow-api"}}}'
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api
kubectl -n labflow run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> slice nay có ba địa chỉ IP:80 trong cột ENDPOINTS (có thể rút gọn kiểu "…và 1 địa chỉ nữa"); <code>wget</code> in ra trang chào mặc định của nginx (có dòng "Welcome to nginx!"). <strong>Đạt khi:</strong> số IP trong slice bằng số pod Ready (đối chiếu với <code>get pods -o wide</code>) và lệnh <code>wget</code> trả về HTML.</p></div>
<pre><code class="language-bash"># Bước 5: làm một pod CHƯA READY — đổi đường dẫn readiness probe sang một trang không tồn tại (nginx trả 404 ⇒ probe hỏng)
kubectl -n labflow patch deploy labflow-api --type=json -p '[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/path","value":"/khong-co"}]'
sleep 15
kubectl -n labflow get pods
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml

# Trả lại như cũ
kubectl -n labflow rollout undo deploy/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> bước này kích hoạt một đợt cập nhật cuốn chiếu: Deployment tạo <em>một</em> pod mới theo template có probe hỏng, và vì pod mới không bao giờ Ready nên ba pod cũ được giữ nguyên. Sau khoảng 15 giây, <code>get pods</code> có bốn pod: ba pod cũ <code>1/1</code> và một pod mới <code>0/1</code> với STATUS vẫn <code>Running</code>, RESTARTS vẫn 0 (không bị khởi động lại — vì đây là readiness, không phải liveness). Trong YAML của slice, endpoint của pod mới có <code>conditions.ready: false</code> (và <code>serving: false</code>); ba endpoint cũ có <code>ready: true</code>. Sau <code>rollout undo</code>, pod lỗi bị xoá và slice trở lại ba endpoint sẵn sàng. <strong>Đạt khi:</strong> bạn thấy endpoint của pod mới <em>vẫn nằm trong slice</em> nhưng với <code>ready: false</code> — đúng như mô phỏng ở mục 3.2 — và lưu lượng vẫn chỉ tới ba pod cũ. Lưu ý: bước này tăng <code>metadata.generation</code> của Deployment, nên nếu muốn làm mục 10 với tiêu chí "generation vẫn là 1", hãy dựng lại Deployment bằng <code>kubectl delete</code> rồi <code>apply</code> từ tệp.</p></div>
<p>Thí nghiệm cuối là NodePort và địa chỉ nguồn, theo bài hướng dẫn "Using Source IP" của tài liệu (ảnh <code>registry.k8s.io/echoserver:1.10</code> in ra <code>client_address</code> mà nó nhìn thấy). Phải gọi từ <em>ngoài</em> cụm, đừng gọi từ pod: kube-proxy coi lưu lượng của pod là nội bộ và bỏ qua <code>Local</code>, nên thử từ pod sẽ đánh lừa bạn. Với máy ảo thì gọi từ máy chủ của bạn; với kind thì dùng một container Docker thường trong mạng <code>kind</code>:</p>
<pre><code class="language-bash">kubectl -n labflow create deployment source-ip-app --image=registry.k8s.io/echoserver:1.10
kubectl -n labflow expose deployment source-ip-app --name=nodeport --port=80 --target-port=8080 --type=NodePort
NODEPORT=$(kubectl -n labflow get svc nodeport -o jsonpath='{.spec.ports[0].nodePort}')
kubectl get nodes -o wide   # lấy INTERNAL-IP của từng node

# thay NODE-IP bằng INTERNAL-IP của MỘT node; chạy với từng node
curl -s -m 3 http://NODE-IP:$NODEPORT | grep client_address                                               # VM
docker run --rm --network kind busybox:1.36 wget -qO- -T 3 http://NODE-IP:$NODEPORT | grep client_address   # kind

# đổi sang Local rồi lặp lại
kubectl -n labflow patch svc nodeport -p '{"spec":{"externalTrafficPolicy":"Local"}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> với <code>Cluster</code> (mặc định), mọi node trả lời và dòng <code>client_address=…</code> là một địa chỉ <em>bên trong cụm</em> (thường là IP của node hoặc của cổng cầu nối), không phải IP của nơi gọi. Sau khi đổi sang <code>Local</code>, chỉ node đang chứa pod <code>source-ip-app</code> trả lời; các node khác hết thời gian chờ; và <code>client_address</code> là IP của chính nơi gọi (địa chỉ máy chủ của bạn trên mạng máy ảo, hoặc địa chỉ container tạm trên mạng <code>kind</code>). <strong>Đạt khi:</strong> bạn lặp lại được hành vi "node không có pod thì không trả lời" ở <code>Local</code>.</p></div>
<h3>7. Hỏng theo những cách nào: bảng tra nhanh, một câu chuyện thật, và một quyền nhạy cảm</h3>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân gốc</th><th>Lệnh xác nhận</th><th>Cách chữa (ở nguồn)</th></tr></thead><tbody>
<tr><td>ENDPOINTS <code>&lt;none&gt;</code>, pod Running 1/1</td><td>Selector lệch khoá/giá trị/namespace</td><td><code>get svc -o jsonpath='{.spec.selector}'</code> so với <code>get pods --show-labels</code></td><td>Sửa selector (hoặc nhãn trong pod template, rồi chờ pod mới)</td></tr>
<tr><td>ENDPOINTS có IP nhưng READY 0/1</td><td>Readiness probe thất bại</td><td><code>describe pod</code>: mục Conditions và Events</td><td>Sửa ứng dụng/đường dẫn probe; không bật <code>publishNotReadyAddresses</code> để "lách"</td></tr>
<tr><td>Slice đúng, kết nối bị từ chối khi gọi thẳng IP pod</td><td>targetPort sai, hoặc app nghe 127.0.0.1</td><td><code>exec</code> vào pod xem cổng nghe</td><td>Sửa targetPort hoặc cho app nghe <code>0.0.0.0</code></td></tr>
<tr><td>Slice đúng, thẳng IP pod được, ClusterIP không</td><td>kube-proxy/luật trên node đó</td><td>Mục 4: <code>iptables-save</code>, log kube-proxy</td><td>Khởi động lại/sửa kube-proxy (DaemonSet <code>kube-proxy</code> trong <code>kube-system</code>)</td></tr>
<tr><td>Hết thời gian chập chờn qua NodePort</td><td><code>Local</code> + node không có pod, bộ cân bằng tải không kiểm tra theo endpoint (NodePort trần không có)</td><td>Mục 5: thử từng node</td><td>Chỉ liệt kê node có pod, hoặc <code>Cluster</code>, hoặc <code>type: LoadBalancer</code> (có <code>healthCheckNodePort</code>), hoặc rải pod đều</td></tr>
</tbody></table>
<p><strong>Một chuyện thật, đã xảy ra với cuongthai.com, đặt vào bối cảnh cụm.</strong> Ngày 18/08/2026, ảnh backend được dựng bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút — bài học ghi lại là "build xanh không có nghĩa là ảnh chạy được". Câu hỏi của bài này: <em>nếu chuyện đó xảy ra trên một cụm thì cơ chế nào chặn được?</em> Một pod mới không bao giờ khởi động xong thì <strong>không bao giờ Ready</strong>, nên không vào danh sách endpoint — khách không bị gửi tới nó. Với cập nhật cuốn chiếu (rolling update), Deployment chỉ gỡ bản cũ khi bản mới đã sẵn sàng trong giới hạn <code>maxUnavailable</code>/<code>maxSurge</code>, nên bản cũ lành vẫn phục vụ trong lúc bản mới kẹt. <strong>Cái mà cơ chế đó không chặn được:</strong> nó không biết ảnh sai — rollout chỉ <em>kẹt</em> chứ không tự quay lui; vẫn cần người (hay CI) nhìn <code>kubectl rollout status</code>, và vẫn cần chốt kiểm trước khi đẩy ảnh như cuongthai.com đã thêm. Và nếu readiness probe viết ẩu (luôn 200) thì cơ chế vô hiệu. Đây là suy luận từ cách các thành phần hoạt động, không phải việc đã xảy ra trên cụm thật của cuongthai.com (nó không chạy cụm).</p>
<div class="callout danger"><p><strong>Góc kẻ xấu — quyền ghi Service/EndpointSlice là quyền "đổi đường dây".</strong> Một Service không có selector thì không có bộ điều khiển nào điền endpoint; người ta tự tạo EndpointSlice cho nó (cách trỏ tới một máy ngoài cụm). Hệ quả: ai có quyền tạo hoặc sửa <code>endpointslices</code> (hoặc sửa <code>selector</code> của một Service) có thể làm một tên Service quen thuộc — ví dụ <code>labflow-api</code> — trỏ tới địa chỉ do họ chọn, và mọi pod gọi tên đó sẽ gửi dữ liệu (kể cả token) tới đó. Phòng: coi quyền ghi <code>services</code> và <code>endpointslices</code> là quyền nhạy cảm như quyền sửa Deployment; đưa vào RBAC (bài 5.4) cho từng namespace thay vì cấp rộng; theo dõi bằng audit log (bài 5.5) các lần thay đổi chúng; và dùng NetworkPolicy chặn egress tới địa chỉ lạ.</p></div>
<p>Muốn đọc những vụ hỏng mạng/dịch vụ có thật của các công ty, danh mục k8s.af (Kubernetes Failure Stories) là nơi tổng hợp, trong đó có hai vụ ở mức mạng đã nhắc ở bài 6.1 (Reddit 14/03/2023 khi nâng cấp cụm, Datadog 08/03/2023 với route của Cilium). Hai vụ đó không phải về endpoint nên bài này không kể lại.</p>
<h3>8. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS, mỗi dịch vụ một container. nginx tìm backend theo cổng/tên trong mạng của Compose — <strong>không có lớp "danh sách endpoint" nào</strong>, vì mỗi thứ chỉ có một bản. Việc mà Kubernetes giao cho bộ điều khiển EndpointSlice và readiness, cuongthai.com đang làm bằng <em>script và con người</em>: <code>deploy-nha.sh</code> tráo container theo trình tự cố định, và cửa kiểm sau deploy (smoke-test) gọi các route GET cốt lõi — route nào 404 thì coi deploy hỏng. Đó chính là "chờ cho tới khi sẵn sàng rồi mới cho khách vào", viết tay. Nó đủ dùng khi chỉ có một bản của mỗi dịch vụ và việc tráo có thể kéo theo vài chục giây gián đoạn chấp nhận được.</p>
<div class="callout ok"><p><strong>Khi nào mới đáng chuyển sang cơ chế này?</strong> Khi (1) cần ≥ 2 bản sao mỗi dịch vụ và việc rút một bản hỏng ra khỏi đường đi phải <em>tự động</em> (không đợi người xem); (2) nhiều dịch vụ/nhiều đội đến mức một người không còn nhớ nổi "cái nào trỏ vào cái nào"; (3) cần cập nhật không gián đoạn có kiểm chứng. Chưa có điều nào trong ba điều đó thì một VPS + Compose + script vẫn là lựa chọn đúng — chi phí vận hành một cụm tự quản trị (nâng cấp, chứng chỉ, etcd — các chương trước) lớn hơn lợi ích. Các khái niệm của Docker liên quan (mạng bridge, NAT) nằm ở <a href="/courses/docker/learn?lessonSlug=dk-8-1-mang-bridge">Docker 8.1 — Mạng, và vì sao bridge mặc định là cái sai</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">Mạng cho dev 2.3 — NAT, dải IP riêng và mạng Docker</a>.</p></div>
<h3>9. Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing có khách tự host Kubernetes (ngân hàng, viễn thông — nói định tính), intern DevOps tuần đầu thường nhận đúng loại phiếu của bài này: "Service X không gọi được". Một đội làm bài bản có những thói quen sau:</p>
<ul>
<li><strong>Runbook (sổ tay xử lý) "Service không thông"</strong> viết đúng theo cây hỏi ở mục 3: selector → Ready → slice → luật → mạng. Người trực đêm làm theo bước, không đoán.</li>
<li><strong>Nhãn có quy ước và được kiểm trong CI.</strong> Chart Helm dùng một mẫu (helper) sinh cả selector của Service lẫn nhãn pod template từ cùng một nguồn, để hai thứ không thể lệch nhau; CI chạy <code>helm template</code> rồi kiểm tự động rằng selector của mỗi Service khớp nhãn của ít nhất một pod template.</li>
<li><strong>Cảnh báo "Service có 0 endpoint sẵn sàng"</strong> — thường lấy từ kube-state-metrics qua Prometheus (tên chỉ số khác nhau giữa các phiên bản, hãy kiểm danh sách chỉ số của bản bạn đang chạy); nối với khoá observability-monitoring.</li>
<li><strong>Readiness probe là một phần của "xong" khi review</strong>: PR thêm dịch vụ mới mà không có probe thì bị trả lại.</li>
<li><strong>NodePort bị hạn chế bằng chính sách:</strong> lưu lượng công cộng đi qua Ingress/Gateway hoặc bộ cân bằng tải của nhà cung cấp; NodePort chỉ cho nội bộ hoặc debug, và nhóm bảo mật/tường lửa mặc định đóng dải 30000–32767.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> bộ điều khiển EndpointSlice do nhà cung cấp lo cùng control plane; nhưng nhãn, readiness, <code>externalTrafficPolicy</code>, thành phần kube-proxy/CNI (thường là add-on bạn chọn phiên bản) vẫn là việc của đội bạn.</li>
</ul>
<h3>10. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<div class="callout warn"><p><strong>Đề luyện — gợi ý 8 phút.</strong> Trong namespace <code>labflow</code> có Deployment <code>labflow-api</code> (3 bản) và Service <code>labflow-api</code>, dựng từ hai tệp ở mục 6 (dừng ở bước 1, chưa làm bước 5). Gọi từ pod tạm tới <code>http://labflow-api</code> không được. Yêu cầu: (1) tìm nguyên nhân bằng không quá bốn lệnh <code>kubectl</code> đọc; (2) làm cho cuộc gọi thành công <strong>mà không sửa Deployment</strong>; (3) chứng minh bằng một lệnh. Đây là bài tập luyện theo phong cách CKA (nhóm Services &amp; Networking, Troubleshooting), do khoá tự viết; đề thi thật không được lộ và sẽ khác.</p></div>
<pre><code class="language-bash"># lời giải — đọc để tìm nguyên nhân
kubectl -n labflow describe svc labflow-api
kubectl -n labflow get pods --show-labels
kubectl -n labflow get endpointslices -l kubernetes.io/service-name=labflow-api

# sửa ở Service, xoá khoá cũ bằng null (không đụng Deployment)
kubectl -n labflow patch svc labflow-api -p '{"spec":{"selector":{"app":null,"app.kubernetes.io/name":"labflow-api"}}}'

# chứng minh
kubectl -n labflow run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> lệnh đầu in <code>Selector: app=labflow-api</code> và <code>Endpoints:</code> rỗng (một lệnh cho cả hai ý); lệnh hai cho thấy nhãn pod là <code>app.kubernetes.io/name=labflow-api</code> (và <code>part-of=labflow</code>); lệnh ba cho ENDPOINTS <code>&lt;none&gt;</code>. Sau lệnh patch, lệnh <code>get endpointslices</code> chạy lại sẽ hiện ba địa chỉ; lệnh <code>wget</code> trả HTML. <strong>Đạt khi:</strong> hoàn thành trong thời gian gợi ý và Deployment không bị đổi (<code>kubectl -n labflow get deploy labflow-api -o jsonpath='{.metadata.generation}'</code> vẫn là 1). Phần chấm tương đương chạy được trên máy soạn là <code>07-de-thi.mjs</code> ở mục 3.1: 0 endpoint trước, 3 endpoint sau.</p></div>
<h3>11. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 — mức intern/fresher:</strong> "Service có ClusterIP nhưng gọi không được, bạn kiểm gì đầu tiên?"</p>
<ul>
<li><strong>Trả lời mẫu:</strong> Xem Service có endpoint không: <code>kubectl get endpointslices -l kubernetes.io/service-name=…</code>. Nếu ENDPOINTS trống thì so selector của Service với nhãn pod cùng namespace; nếu có IP thì xem pod đã Ready chưa và cổng đích có đúng không.</li>
<li><strong>Đào sâu:</strong> "Vì sao pod Running mà không có trong danh sách?" → chưa Ready, hoặc nhãn không khớp.</li>
<li><strong>Lỗi hay gặp:</strong> nhảy ngay sang "kube-proxy hỏng" hoặc "mạng hỏng" mà chưa nhìn slice; hoặc sửa bằng cách gắn nhãn tay lên pod.</li>
</ul>
<p><strong>Câu 2 — fresher → 1–2 năm:</strong> "Khác nhau giữa liveness và readiness probe? Cái nào ảnh hưởng tới Service?"</p>
<ul>
<li><strong>Trả lời mẫu:</strong> Readiness quyết định pod có nằm trong endpoint dùng được không (sai ⇒ rút khỏi Service, không khởi động lại). Liveness sai ⇒ container bị khởi động lại.</li>
<li><strong>Đào sâu:</strong> "Nên cho readiness kiểm PostgreSQL không?" → cân nhắc: nếu mọi bản sao kiểm cùng một CSDL thì CSDL chớp tắt làm cả Service rỗng; thường chỉ kiểm điều riêng của bản sao.</li>
<li><strong>Lỗi hay gặp:</strong> nhầm hai loại; nói readiness làm pod "chết".</li>
</ul>
<p><strong>Câu 3 — 1–2 năm:</strong> "Mô tả đường đi một gói tin từ pod tới ClusterIP. Ai làm việc đổi địa chỉ?"</p>
<ul>
<li><strong>Trả lời mẫu:</strong> DNS cho ClusterIP; gói rời pod; luật nat do kube-proxy cài trong nhân khớp ClusterIP:cổng, chọn một endpoint Ready, DNAT sang IP pod; conntrack nhớ để các gói sau và chiều trả lời được dịch ngược. Không có tiến trình nào đứng giữa — kube-proxy chỉ viết luật.</li>
<li><strong>Đào sâu:</strong> "Nếu kube-proxy dừng thì sao?" → luật cũ thường còn nhưng không được cập nhật; chỉ node đó có triệu chứng.</li>
<li><strong>Lỗi hay gặp:</strong> nói "kube-proxy là proxy chuyển từng gói" (đó là kiểu userspace cũ).</li>
</ul>
<p><strong>Câu 4 — 3+ năm:</strong> "NodePort với <code>externalTrafficPolicy: Local</code> khác <code>Cluster</code> thế nào, đánh đổi gì?"</p>
<ul>
<li><strong>Trả lời mẫu:</strong> <code>Cluster</code>: node nào cũng nhận và có thể chuyển sang node khác, mất IP khách (SNAT), tải đều theo endpoint. <code>Local</code>: chỉ endpoint cục bộ, giữ IP khách, bớt một bước nhảy, nhưng node không có pod bỏ gói nên bộ cân bằng tải phải biết node nào có pod — bằng <code>healthCheckNodePort</code> (chỉ có với Service <code>type: LoadBalancer</code>; cổng 10256 <code>/healthz</code> của kube-proxy chỉ báo kube-proxy còn sống, không làm được việc này) hoặc bằng danh sách node tự giữ — và tải có thể lệch theo số pod mỗi node.</li>
<li><strong>Đào sâu:</strong> "Làm sao giảm lệch?" → rải pod đều (topology spread), hoặc chấp nhận <code>Cluster</code> và đọc IP khách từ header.</li>
<li><strong>Lỗi hay gặp:</strong> bật <code>Local</code> trên NodePort trần mà không có kiểm tra theo endpoint (hoặc chỉ nhắm vào 10256) ⇒ lỗi chập chờn.</li>
</ul>
<h3>12. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Địa chỉ ảo và ba chế độ của kube-proxy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a>; CNI và NetworkPolicy (một lý do khác khiến "có endpoint mà vẫn timeout"): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">bài 6.2</a>; DNS của Service: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">bài 6.3</a>.</li>
<li>Đưa lưu lượng công cộng vào cụm (thay cho NodePort trần): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">bài 6.5</a>; lab và quiz chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">bài 6.6</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">bài 6.7</a>.</li>
<li>Vòng điều khiển ở kube-controller-manager: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">bài 1.4</a>. Rải pod đều giữa các node: bài 7.3. Cây gỡ lỗi toàn cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">bài 10.1</a>.</li>
<li>Tường lửa và nơi gói tin thật ra dừng: <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Tường lửa</a>; phân tầng khi gỡ lỗi: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi 6.1 — Tầng nào sai</a>.</li>
<li>Cảnh báo "0 endpoint sẵn sàng": khoá <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy ba mô phỏng: <code>node chay/cka-6-4-service-endpoint/01-endpointslice.mjs</code>, <code>02-chan-doan.mjs</code>, <code>03-goi-tin.mjs</code>. Với <code>labflow-web</code>, nói bằng một câu vì sao slice trống.</li>
<li>Sửa <code>cum.yaml</code>: đổi nhãn của hai pod <code>labflow-web-1</code>, <code>labflow-web-2</code> từ <code>app.kubernetes.io/name: labflow-web</code> thành <code>app: labflow-web</code>. Chạy lại <code>01-endpointslice.mjs</code>.</li>
<li>Sửa <code>services.yaml</code>: thêm <code>publishNotReadyAddresses: true</code> vào <code>spec</code> của Service <code>labflow-cache</code>. Chạy lại <code>01</code> và <code>03</code>; giải thích vì sao kết quả "chạy được" nhưng đây không phải cách chữa đúng.</li>
<li>Trên cụm của bạn, làm trọn mục 6 (bước 1–5), ghi lại ENDPOINTS trước và sau khi sửa selector.</li>
<li>(Tuỳ chọn) Hoàn tác hai chỗ sửa ở bước 2–3 để bài giữ nguyên.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2, <code>01-endpointslice.mjs</code> in <code>labflow-web</code> có hai endpoint (10.244.1.6:8080 và 10.244.2.9:8080) và dòng "kube-proxy sẽ dùng" liệt kê cả hai; sau bước 3, dòng của <code>labflow-cache</code> liệt kê <code>10.244.2.10:6379</code>; và trên cụm thật, <code>wget</code> từ pod tạm tới <code>labflow-api</code> trả về trang nginx.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EndpointSlice (lát danh sách endpoint)</span><span class="v">Đối tượng liệt kê IP:cổng và điều kiện của các pod mà Service trỏ tới; mặc định tối đa 100 endpoint mỗi lát.</span></div>
  <div class="kv"><span class="k">Selector (bộ chọn nhãn)</span><span class="v">Bản đồ khoá=giá trị của Service; pod cùng namespace mang đủ mọi cặp thì được chọn.</span></div>
  <div class="kv"><span class="k">Readiness probe (phép thăm dò sẵn sàng)</span><span class="v">Câu hỏi kubelet gửi ứng dụng "nhận việc được chưa?"; kết quả quyết định điều kiện Ready của pod.</span></div>
  <div class="kv"><span class="k">DNAT (đổi địa chỉ đích)</span><span class="v">Phép viết lại địa chỉ đích của gói tin — cách ClusterIP trở thành IP pod.</span></div>
  <div class="kv"><span class="k">conntrack (theo dõi kết nối)</span><span class="v">Bảng trong nhân nhớ từng kết nối để các gói sau và chiều trả lời được dịch nhất quán.</span></div>
  <div class="kv"><span class="k">NodePort</span><span class="v">Loại Service mở một cổng cố định (mặc định 30000–32767) trên mọi node.</span></div>
  <div class="kv"><span class="k">externalTrafficPolicy</span><span class="v">Trường quyết định lưu lượng từ ngoài vào một node được tới endpoint ở node khác (Cluster) hay chỉ endpoint cục bộ (Local).</span></div>
  <div class="kv"><span class="k">SNAT (đổi địa chỉ nguồn)</span><span class="v">Phép viết lại địa chỉ nguồn; làm pod mất IP thật của khách khi dùng Cluster.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Service là địa chỉ ảo; <strong>EndpointSlice</strong> là danh sách pod mà nó trỏ tới, do bộ điều khiển trong kube-controller-manager ghi, kube-proxy đọc rồi viết luật trên từng node.</li>
<li>Endpoint có ba điều kiện (<code>ready</code>, <code>serving</code>, <code>terminating</code>); kube-proxy dùng endpoint ready, bỏ endpoint terminating (trừ khi chỉ còn endpoint terminating mà vẫn serving).</li>
<li>Service không có endpoint: hỏi theo thứ tự selector → nhãn pod cùng namespace → Ready → slice → luật; lỗi số một là selector lệch khoá/giá trị/namespace, chữa ở nguồn chứ không gắn nhãn tay.</li>
<li>Pod Running chưa Ready là cơ chế đúng; readiness chỉ nên phản ánh khả năng nhận việc của <em>chính bản sao đó</em>.</li>
<li>Gói tin tới ClusterIP được kernel đổi đích (DNAT) theo luật kube-proxy viết, conntrack ghi nhớ; không tiến trình nào đứng giữa.</li>
<li>NodePort mở cổng trên mọi node; <code>Local</code> giữ IP khách và bỏ một bước nhảy nhưng node không có pod sẽ bỏ gói và tải có thể lệch — NodePort trần không có health check theo endpoint (cổng 10256 chỉ báo kube-proxy sống), chỉ Service <code>type: LoadBalancer</code> có <code>healthCheckNodePort</code>.</li>
</ul>
<h3>📌 Nguồn học</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">EndpointSlices (kubernetes.io)</span><span class="lc-sub">Cấu trúc EndpointSlice, ba điều kiện ready/serving/terminating, giới hạn 100 endpoint, API Endpoints cũ đã deprecated.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies (kubernetes.io)</span><span class="lc-sub">Cách kube-proxy lập luật, traffic policy nội bộ/ngoài, cổng 10256 của kube-proxy, endpoint đang terminating.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Service (kubernetes.io)</span><span class="lc-sub">Các loại Service, selector, NodePort và dải cổng, Service không selector, trafficDistribution.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/services/source-ip/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Using Source IP (kubernetes.io)</span><span class="lc-sub">Bài hướng dẫn thật về SNAT, externalTrafficPolicy Local và healthCheckNodePort.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Debug Services (kubernetes.io)</span><span class="lc-sub">Từng bước kiểm Service: DNS, EndpointSlice, kube-proxy, luật iptables/IPVS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" target="_blank" rel="noopener">
  <span class="lc-ico">❤️</span>
  <span class="lc-body"><span class="lc-title">Configure Liveness, Readiness and Startup Probes (kubernetes.io)</span><span class="lc-sub">Ba loại probe và cách cấu hình.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật để đọc cách cụm hỏng.</span></span>
</a></div>
</div>
`,
    },
    {
      title: "6.5 — Installing and operating ingress and Gateway API controllers|||6.5 — Cài và vận hành controller cho Ingress và Gateway API",
      slug: "cka-6-5-ingress-gateway-van-hanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt controller với Ingress/Gateway, đọc IngressClass và GatewayClass, đọc trạng thái gắn route, cài controller bằng Helm đúng thứ tự, tìm cái gì đang giữ cổng 80/443, và hiểu vì sao Ingress NGINX bị ngừng và Gateway API là hướng đi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Cluster networking</span>
<h2>Ports 80/443 of the cluster have exactly one owner: Ingress and Gateway do nothing by themselves, so the administrator's job is to know who holds the ports, who handles which object, and how to install and remove that controller safely</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 4:18 · 13:07</strong>, the video says: with two default IngressClasses, admission rejects every Ingress that names no class.<br><strong>Correct:</strong> nothing is rejected: Kubernetes silently picks the <strong>newest</strong> default class. The danger is an Ingress landing in the wrong class with no error.</li></ul></div>
<p class="lead">This lesson answers a question every administrator meets in the first week: "I created an Ingress and nothing happened — which controller must pick it up, where is it running, and why is port 80 on the node already busy?" After it you can tell a controller (the program that really opens ports and forwards requests) from Ingress/Gateway objects (only a declaration), read IngressClass and GatewayClass to know which controller is responsible, read the status of a route attached to a Gateway, install a controller with Helm in the right order, find what is holding ports 80/443, and understand why in 2026 the whole ecosystem is moving from Ingress NGINX to the Gateway API.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-6-5-ingress-gateway-van-hanh/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-6-5-ingress-gateway-van-hanh/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">kubernetes 0.1 — A local cluster with kind</a>: the multi-node kind cluster already declares <code>extraPortMappings</code> (8080→80, 8443→443) reserved for Ingress and Gateway; and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">kubernetes 0.2 — The cluster architecture in one picture</a>: a Service gathers Pods behind one address, while the "HTTP entrance" stands at the edge of the cluster like a reception desk. How to <em>write</em> Ingress and Gateway objects for an application will be covered properly in lessons 3.3 and 3.4 of the kubernetes course (in progress), so this lesson recalls only what you need to run things. From <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">lesson 6.4</a>: the controller forwards requests to Pods based on EndpointSlices — if a Service has no endpoints, even a beautiful entrance returns errors. This lesson stands on the <strong>administrator</strong> side: install the controller, choose the class, find who holds the ports, and debug when it does not pick up work.</p></div>
<h3>1. An analogy: the reception desk at the main door, and the instruction sheet on the desk</h3>
<p>The building of this course has only <strong>one main door</strong> (ports 80 and 443). A visitor from outside asks "I would like to see the sales department" — someone must stand at the door, listen, and point the way. That someone is the <strong>controller</strong>: a real proxy program such as NGINX, Envoy or Traefik running in a Pod. An <strong>Ingress</strong> or <strong>HTTPRoute</strong> is only the <em>instruction sheet</em> on the reception desk: "visitor asks for domain A → third floor; asks for path /api → room 7". The sheet goes nowhere by itself; if the building hires no receptionist the sheet lies there forever and visitors stand outside. The key point for an administrator: <strong>Kubernetes ships with no receptionist</strong> — you must install one.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Controller</span><span class="v">The real proxy program, running in a Pod, that opens ports and forwards requests. It reads the declarations (Ingress/Gateway/Route) through kube-apiserver and reconfigures itself.</span></div>
  <div class="kv"><span class="k">IngressClass</span><span class="v">The sign saying "receptionist of vendor X handles declarations of this kind" — the field <code>spec.controller</code> holds the controller name.</span></div>
  <div class="kv"><span class="k">GatewayClass</span><span class="v">Like IngressClass but for the Gateway API: the field <code>spec.controllerName</code>. A Gateway always points to exactly one GatewayClass.</span></div>
  <div class="kv"><span class="k">Gateway</span><span class="v">One concrete "door": which port, which protocol, which namespaces may attach routes.</span></div>
  <div class="kv"><span class="k">HTTPRoute</span><span class="v">Each team's direction sheet: hostname + path → which Service. Attached to a Gateway with <code>parentRefs</code>.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">DNS</span><span class="lz-d">Your domain points to an address at the edge of the cluster (a load balancer IP, or a node IP).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Port 80/443</span><span class="lz-d">Exactly ONE thing holds this port: LoadBalancer, NodePort, hostPort or hostNetwork (section 6).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Controller Pod</span><span class="lz-d">The proxy reads Host and path and compares them with the rules it loaded from Ingress/HTTPRoute.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Service → EndpointSlice</span><span class="lz-d">The controller picks one ready endpoint (lesson 6.4) and forwards the request to the application Pod.</span></div>
</div>
<h3>2. The 2026 picture: Ingress is frozen, Ingress NGINX is retired, the Gateway API is the direction</h3>
<p>Three facts to memorise, all from official documentation read on 10 December 2026. <strong>One</strong>: the Ingress page on kubernetes.io says the Ingress API is <em>frozen</em> — still stable at "generally available" level, the project has no plan to remove it, but there will be no changes or new features; the project recommends Gateway. <strong>Two</strong>: on 11 November 2025 Kubernetes SIG Network and the Security Response Committee announced the retirement of <strong>Ingress NGINX</strong> (the most popular controller, built on NGINX): best-effort maintenance until March 2026, afterwards <em>no releases, no bug fixes, no vulnerability patches</em>; running deployments keep working, the install artifacts (Helm charts, images) remain, the repositories become read-only. The announcement gives the reasons: flexibility that was too broad (such as injecting arbitrary NGINX configuration through "snippets" annotations) became technical debt and a security risk, while the project had only one or two maintainers working in their spare time. <strong>Three</strong>: the Gateway API is not built into Kubernetes; it is a set of CRDs installed as an add-on, implemented by many controllers.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ingress (networking.k8s.io/v1)</span><span class="lz-v">Built into Kubernetes, but frozen. Advanced features live in each controller's own annotations → hard to migrate.</span></div>
  <div class="lz-layer"><span class="lz-k">Gateway API (gateway.networking.k8s.io/v1)</span><span class="lz-v">An add-on set of CRDs: GatewayClass, Gateway, HTTPRoute (and GRPCRoute). Role-oriented, and expresses header matching, traffic weighting… with standard fields.</span></div>
  <div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">The implementing software — Envoy Gateway, NGINX Gateway Fabric, Traefik, Cilium, Istio, Kong… You choose and operate it; the same CRDs, different extensions.</span></div>
  <div class="lz-layer"><span class="lz-k">Underlying infrastructure</span><span class="lz-v">A cloud LoadBalancer, MetalLB, or the node's own ports — the thing that really holds ports 80/443 (section 6).</span></div>
</div>
<div class="callout warn"><p><strong>The attacker's corner — CVE-2025-1974 (24 March 2025).</strong> For that same controller, on 24 March 2025 the Kubernetes security team disclosed a 9.8 CVSS flaw: anything on the Pod network could exploit the <em>Validating Admission</em> feature (the webhook that checks Ingress objects) of ingress-nginx to inject configuration; because by default the controller can read the Secrets of the whole cluster, the usual result was a full cluster takeover without credentials. The fixes are v1.12.1 and v1.11.5; the mitigation when you cannot upgrade yet is to turn the webhook off (Helm value <code>controller.admissionWebhooks.enabled=false</code>) and turn it back on after upgrading. The lesson for an administrator: the controller is a high-privilege component <em>and</em> faces the Internet, so it needs an inventory (which cluster runs what, which version) and a patch schedule like the control plane. The official inventory command: <code>kubectl get pods --all-namespaces --selector app.kubernetes.io/name=ingress-nginx</code>. Source: the kubernetes.io blog post of 24 March 2025 in the sources list.</p></div>
<h3>3. IngressClass: the sign that says which receptionist is responsible</h3>
<p>A cluster can run several controllers at once (one for the public site, one for internal sites). How does each controller know which declarations are its own? Through <strong>IngressClass</strong>: a cluster-scoped object whose <code>spec.controller</code> is the controller's name string (for example <code>example.com/ingress-controller</code> in the documentation), and optionally <code>spec.parameters</code> pointing to an object holding its own configuration. An Ingress chooses its class with the field <code>spec.ingressClassName</code>. The old way — the annotation <code>kubernetes.io/ingress.class</code> — was never formally defined and has been replaced by this field (not an exact equivalent: the annotation usually named the controller, while the field points to an IngressClass). The administrator has one more job: mark <strong>exactly one</strong> class as default with the annotation <code>ingressclass.kubernetes.io/is-default-class: "true"</code>, so an Ingress that forgets to name a class still has an owner.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: public
  annotations:
    ingressclass.kubernetes.io/is-default-class: "true"
spec:
  controller: example.com/ingress-a
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow-web
  namespace: labflow
spec:
  ingressClassName: public
  rules:
    - host: labflow.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service: { name: labflow-web, port: { number: 8080 } }</code></pre>
<p>Simulation 01 reads the very file <code>cum-ingress.yaml</code> (two classes, four Ingresses; the controller names are fake) and applies the rules of the Ingress page: with an <code>ingressClassName</code> that class is used; without one and with exactly one default class, the default is used; with more than one default class admission silently picks the <strong>most recently created</strong> one (the Ingress page still says creation is refused, but the real admission code picks the newest class and only logs it); with no default class it depends on the controller.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/ingress/ (mục IngressClass, Default IngressClass); nhiều lớp mặc định: theo mã plugin/pkg/admission/network/defaultingressclass/admission.go
Bỏ qua: không có admission thật, không có controller thật, không đọc annotation cũ kubernetes.io/ingress.class.

== A. Cụm như trong cum-ingress.yaml
   IngressClass: public(mặc định)→example.com/ingress-a, internal→example.com/ingress-b
   labflow/labflow-web        → lớp public (ingressClassName) → example.com/ingress-a
   labflow/labflow-admin      → lớp internal (ingressClassName) → example.com/ingress-b
   labflow/labflow-quen-lop   → lớp public (lớp mặc định) → example.com/ingress-a
   labflow/labflow-go-sai     KHÔNG AI NHẬN: lớp "publik" không tồn tại — không controller nào nhận

== B. Gắn nhầm lớp mặc định thứ hai (internal cũng "true", tạo sau public)
   IngressClass: public(mặc định)→example.com/ingress-a, internal(mặc định)→example.com/ingress-b
   labflow/labflow-web        → lớp public (ingressClassName) → example.com/ingress-a
   labflow/labflow-admin      → lớp internal (ingressClassName) → example.com/ingress-b
   labflow/labflow-quen-lop   → lớp internal (2 lớp mặc định — admission chọn lớp tạo MỚI NHẤT) → example.com/ingress-b
   labflow/labflow-go-sai     KHÔNG AI NHẬN: lớp "publik" không tồn tại — không controller nào nhận

== C. Không lớp nào là mặc định
   IngressClass: public→example.com/ingress-a, internal→example.com/ingress-b
   labflow/labflow-web        → lớp public (ingressClassName) → example.com/ingress-a
   labflow/labflow-admin      → lớp internal (ingressClassName) → example.com/ingress-b
   labflow/labflow-quen-lop   KHÔNG AI NHẬN: không có ingressClassName và không có lớp mặc định — tuỳ controller, có controller bỏ qua
   labflow/labflow-go-sai     KHÔNG AI NHẬN: lớp "publik" không tồn tại — không controller nào nhận
</div>
<div class="callout ok"><p><strong>What this simulation keeps and drops.</strong> Keeps: the class-selection rules of the kubernetes.io Ingress page (<a href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">link</a>). Drops: real admission, real controllers, and the old annotation. This is not kubectl output.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A mistyped class name raises no error.</strong> The Ingress <code>labflow-go-sai</code> says <code>ingressClassName: publik</code> — the API accepts it, and since no class has that name no controller picks it up; the site still returns 404 with no error line anywhere. When "I created an Ingress and nothing happens", the first move: <code>kubectl get ingressclass</code> and compare the name with <code>spec.ingressClassName</code>. The second: remember that two classes both marked default (scenario B) raise no error either: every new Ingress that forgets its class goes to the class created <em>last</em>, so <code>labflow-quen-lop</code> moves from controller A to controller B without a word — it easily happens when a second controller is installed with a chart configured to make itself the default class.</p></div>
<pre><code class="language-bash"># On your cluster (commands NOT run in this lesson):
kubectl get ingressclass
kubectl get ingress -A
kubectl describe ingress labflow -n labflow   # read the Ingress Class line and the Events section
kubectl get pods -A --selector app.kubernetes.io/name=ingress-nginx   # inventory (official command)</code></pre>
<h3>4. The Gateway API: three roles, three objects, and a set of CRDs you must install first</h3>
<p>Ingress squeezes everything into one declaration, so the infrastructure team and the application team step on each other. The Gateway API splits by <strong>role</strong> (per the documentation: infrastructure provider, cluster operator, application developer). Four stable kinds: <strong>GatewayClass</strong> (the kind of gateway, implemented by a controller; <code>spec.controllerName</code>), <strong>Gateway</strong> (one concrete door: port, protocol, hostname, who may attach routes — <code>allowedRoutes</code>), <strong>HTTPRoute</strong> (hostname + path → Service, attached to a Gateway through <code>parentRefs</code>) and <strong>GRPCRoute</strong> for gRPC. By default a Gateway <em>accepts routes only from its own namespace</em>; to let other teams attach you must open <code>allowedRoutes</code> — this is the two-way trust relationship of the design.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Infrastructure team: GatewayClass</div><div class="lz-nsub">Declares "this kind of gateway is looked after by the controller named X". Usually present after installing the controller; deleting it by mistake leaves every Gateway of that class ownerless.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cluster admin: Gateway</div><div class="lz-nsub">Opens port 80, hostname <code>*.labflow.example</code>, accepts routes only from namespaces labelled <code>team: labflow</code>. This is where the TLS certificate goes (<code>certificateRefs</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Application team: HTTPRoute</div><div class="lz-nsub">In its own namespace: "<code>web.labflow.example</code> → Service labflow-web:8080". It can change only its own part, not the port or the certificate.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">ReferenceGrant</div><div class="lz-nsub">The permit when a route wants to point at a Service in ANOTHER NAMESPACE: placed in the target namespace, naming exactly which source may reference it.</div></div></div>
</div>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: labflow-gw, namespace: edge }
spec:
  gatewayClassName: public-gw
  listeners:
    - name: http
      protocol: HTTP
      port: 80
      hostname: "*.labflow.example"
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels: { team: labflow }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: web, namespace: labflow }
spec:
  parentRefs: [{ name: labflow-gw, namespace: edge }]
  hostnames: ["web.labflow.example"]
  rules:
    - backendRefs: [{ name: labflow-web, port: 8080 }]</code></pre>
<p>What makes the Gateway API very different from Ingress for an operator: <strong>the status tells the truth</strong>. Each object has <code>status.conditions</code> with standardised <em>reasons</em> (defined in the Gateway API v1.7.0 source code). A GatewayClass that no controller has picked up carries the condition <code>Accepted=Unknown</code>, reason <code>Pending</code>, message "Waiting for controller" (the default value in the CRD). An HTTPRoute has <code>Accepted</code> and <code>ResolvedRefs</code> for each parent Gateway. Simulation 02 reads <code>cum-gateway.yaml</code> (four namespaces, two GatewayClasses, two Gateways, eight HTTPRoutes (one of them pointing to a Gateway that does not exist), one ReferenceGrant) and computes those conditions.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/gateway/ và mã nguồn gateway-api v1.7.0 (apis/v1/shared_types.go: lý do Accepted/ResolvedRefs)
Bỏ qua: không có controller thật, không tính Programmed/địa chỉ, chỉ một listener mỗi Gateway, hostname route là tên cụ thể, parentRefs chỉ xét sectionName.

-- GatewayClass và Gateway
GatewayClass public-gw: controllerName=example.com/gateway-a → Accepted=True (có controller chạy)
GatewayClass mo-coi: controllerName=example.com/gateway-z → Accepted=Unknown, reason Pending, "Waiting for controller" (không controller nào nhận)
Gateway edge/labflow-gw: lớp public-gw → được controller xử lý
Gateway edge/gw-mo-coi: lớp mo-coi → KHÔNG ai xử lý

-- HTTPRoute
labflow/web            Accepted=True (Accepted)  ResolvedRefs=True (ResolvedRefs)
labflow/api            Accepted=True (Accepted)  ResolvedRefs=False (BackendNotFound)
other/lac-ns           Accepted=False (NotAllowedByListeners)  ResolvedRefs=True (ResolvedRefs)
labflow/sai-host       Accepted=False (NoMatchingListenerHostname)  ResolvedRefs=True (ResolvedRefs)
labflow/sai-listener   Accepted=False (NoMatchingParent)  ResolvedRefs=True (ResolvedRefs)
labflow/khong-gateway  (không có Gateway tên đó → KHÔNG controller nào ghi status.parents; điều kiện không tồn tại)
labflow/metrics        Accepted=True (Accepted)  ResolvedRefs=False (RefNotPermitted)
labflow/reports        Accepted=True (Accepted)  ResolvedRefs=True (ResolvedRefs)</div>
<div class="callout ok"><p><strong>What this simulation keeps and drops.</strong> Keeps: the <code>allowedRoutes</code> rule (default Same, or All/Selector), listener-versus-route hostname matching, ReferenceGrant for cross-namespace references, and the reason names in <code>apis/v1/shared_types.go</code> of Gateway API v1.7.0 (<a href="https://kubernetes.io/docs/concepts/services-networking/gateway/" target="_blank" rel="noopener">Gateway page</a>). Drops: real controllers, the Programmed condition and addresses, multiple listeners, wildcard hostnames on the route side. A real controller may add its own conditions. This is not kubectl output.</p></div>
<table><thead><tr><th>HTTPRoute</th><th>Failure reason</th><th>Fix</th></tr></thead><tbody>
<tr><td>other/lac-ns</td><td>NotAllowedByListeners — namespace <code>other</code> lacks the label <code>team: labflow</code></td><td>Label the namespace (if intended) or change the Gateway's <code>allowedRoutes</code></td></tr>
<tr><td>labflow/sai-host</td><td>NoMatchingListenerHostname — <code>www.khac.example</code> does not match <code>*.labflow.example</code></td><td>Fix the route hostname or add a listener</td></tr>
<tr><td>labflow/sai-listener</td><td>NoMatchingParent — <code>parentRefs</code> has <code>sectionName: https</code> but the Gateway has no listener of that name (this reason is for a non-matching port/sectionName)</td><td>Fix the sectionName or add a listener</td></tr>
<tr><td>labflow/khong-gateway</td><td>NO condition at all: no Gateway of that name exists so no controller writes <code>status.parents</code> — silent, the hardest to notice</td><td>For any route whose <code>status.parents</code> stays empty, check the name/namespace in parentRefs</td></tr>
<tr><td>labflow/api</td><td>ResolvedRefs=False, BackendNotFound — Service labflow-api does not exist yet</td><td>Create the Service (or fix the name) — the route is still "Accepted" but requests fail</td></tr>
<tr><td>labflow/metrics</td><td>ResolvedRefs=False, RefNotPermitted — points into namespace <code>data</code> with no ReferenceGrant</td><td>Add a ReferenceGrant in namespace <code>data</code> (like the <code>reports</code> route)</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>The CRDs must exist before any controller that uses them.</strong> The Gateway API is not part of Kubernetes: the gateway-api.sigs.k8s.io page names the <em>standard</em> channel (GatewayClass, Gateway, HTTPRoute, GRPCRoute, ReferenceGrant — kinds that are GA or beta) and the <em>experimental</em> channel (includes the standard channel and adds some route kinds such as TCPRoute and UDPRoute plus experimental fields, which may change without notice). Which kind sits in which channel <em>changes between releases</em> — for example TLSRoute: the getting-started page for v1.7.0 still lists it in the experimental channel, but there is unverified information that it moved to standard in a newer release, and this lesson could not check the version-table page (<code>/concepts/versioning</code> returned 404 at authoring time). So do not memorise the list: read the release page of the exact version you install, and use only route kinds present in the CRDs you applied (<code>kubectl get crd | grep gateway.networking.k8s.io</code>). You install the CRDs from a release file, or let the controller's chart install them — but <strong>only one party may manage the CRD set</strong>: the Envoy Gateway quickstart warns that if your cluster provider already manages compatible Gateway API CRDs, you should use the provider's CRD install steps. On a managed cluster, check whether the CRDs already exist (<code>kubectl get crd | grep gateway.networking.k8s.io</code>) before installing more.</p></div>
<h3>5. Installing a controller with Helm: the order, a pinned version, and what Helm does NOT do for you</h3>
<p>Installing a controller is not one command but an <strong>ordered chain</strong>. The chain below follows the Envoy Gateway quickstart page (read 10 December 2026); other controllers differ in chart name and class name, but the frame is the same. Helm (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a> teaches the administrator side in depth) handles packaging: a chart is a parameterised set of manifests, a <em>release</em> is one named installation. What Helm does <strong>not</strong> do: per Helm's chart best-practices page, "there is no support at this time for upgrading or deleting CRDs using Helm" — a CRD placed in the chart's <code>crds/</code> directory is created only on the first install, never re-installed on <code>helm upgrade</code>/<code>rollback</code>, never deleted by <code>helm uninstall</code>. Consequence: upgrading the controller <em>and</em> upgrading the CRD set are two separate jobs, and both belong in the upgrade procedure.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose and read the matrix</span><span class="lz-d">Pick the controller; read its Kubernetes-version compatibility table (the Envoy Gateway quickstart links to a Compatibility Matrix). Record name + version in the Git repository.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Gateway API CRDs</span><span class="lz-d">The controller chart installs them, or you apply the standard-install file yourself. Only one party manages them.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">helm install, pinned version</span><span class="lz-d">Own namespace, fixed <code>--version</code>, the values file lives in Git. Wait for the Deployment to be Available.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">GatewayClass / IngressClass</span><span class="lz-d">Check the class is Accepted; set the default class (Ingress) on purpose.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Gateway + a test route</span><span class="lz-d">Create a Gateway and an HTTPRoute to a test app; read Programmed and the address, then curl.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Update the inventory</span><span class="lz-d">Which cluster, which controller, which version, who upgrades, last upgrade. Without this step you will not know whether the next CVE hits you.</span></div>
</div>
<pre><code class="language-bash"># On your cluster (commands NOT run in this lesson — the authoring machine has no cluster). The version is the number the quickstart page showed on 10 Dec 2026; open the page for the current one.
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 -n envoy-gateway-system --create-namespace
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available
kubectl get gatewayclass
helm list -A
helm get values eg -n envoy-gateway-system</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>helm install</code> prints the release info (NAME eg, STATUS deployed, REVISION 1); <code>kubectl wait</code> returns a line saying the deployment met the Available condition (after 5 minutes it reports a timeout); <code>helm list -A</code> has one row <code>eg</code> in namespace <code>envoy-gateway-system</code> with STATUS <code>deployed</code>. <strong>Done when:</strong> the pods in <code>envoy-gateway-system</code> are Running and Ready.</p></div>
<p>Your <em>own</em> configuration (which class is default, which Gateway, which routes) should live in an internal chart or Kustomize in Git, separate from the controller's chart. The lesson's sample chart <code>labflow-edge</code> holds only an IngressClass or a GatewayClass + Gateway + HTTPRoute, switched by values. The output below is a real <code>helm lint</code> and <code>helm template</code>, run without a cluster.</p>
<div class="out">v3.19.0+g3d8990f
$ helm lint labflow-edge
==&gt; Linting labflow-edge
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

== Mặc định (Ingress): helm template edge labflow-edge -n labflow
  IngressClass/public controller=example.com/ingress-a

== Chuyển sang Gateway API: helm template edge labflow-edge -n labflow --set ingress.enabled=false --set gateway.enabled=true
  Gateway/labflow-gw
  GatewayClass/public-gw controllerName=example.com/gateway-a
  HTTPRoute/web

== Bỏ lớp mặc định: helm template edge labflow-edge -n labflow --set ingress.isDefault=false
  IngressClass/public controller=example.com/ingress-a
  có annotation is-default-class? false</div>
<h3>5b. Operating the controller after installing: replicas, PDB, requests, spreading, client IP</h3>
<p>Installing is not the end: the entrance is what every request goes through, so it must be operated like an important service. Five minimum jobs for the administrator, for any controller (the key names in values differ by chart — read <code>helm show values</code> of your chart):</p>
<table><thead><tr><th>Job</th><th>Why</th><th>How to do / check</th></tr></thead><tbody>
<tr><td>Run <strong>≥ 2 replicas</strong></td><td>With one replica, a crash, an eviction or an upgrade loses the entrance immediately</td><td><code>kubectl get deploy -n &lt;controller namespace&gt;</code> and read READY; raise it through the chart values or <code>kubectl scale</code></td></tr>
<tr><td>A <strong>PodDisruptionBudget</strong></td><td>When an administrator runs <code>kubectl drain</code> on a node, the PDB keeps at least the <code>minAvailable</code> number of controller Pods running; a PDB protects only against <em>voluntary</em> evictions such as a drain, it cannot save you from a node dying suddenly. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> teaches drain honouring PDBs</td><td>Create a PDB with <code>minAvailable: 1</code> (needs ≥ 2 replicas, otherwise drain is blocked forever); check with <code>kubectl get pdb -n …</code></td></tr>
<tr><td><strong>Resource requests</strong> (and deliberate limits)</td><td>Without requests the controller Pod has the lowest QoS class, is evicted first when a node runs short of memory, and the scheduler does not know how much it needs</td><td><code>kubectl get deploy -o yaml</code> to see <code>resources</code>; set them from your own measurements, not from this lesson's numbers</td></tr>
<tr><td><strong>Spread Pods across nodes</strong></td><td>Two replicas on the same node: when that node dies you lose both</td><td><code>podAntiAffinity</code> or <code>topologySpreadConstraints</code> on <code>kubernetes.io/hostname</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>); check with <code>kubectl get pods -o wide</code></td></tr>
<tr><td><strong><code>externalTrafficPolicy</code></strong> of the Service in front of the controller</td><td>The default <code>Cluster</code> hides the real client IP and may add a hop to another node; <code>Local</code> keeps the client IP and drops the hop but only nodes that have a controller Pod receive traffic, which may spread load unevenly. Details in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> (the NodePort and externalTrafficPolicy section)</td><td>If you need the client IP in logs/WAF: <code>externalTrafficPolicy: Local</code>, with enough replicas on the nodes that receive traffic</td></tr>
</tbody></table>
<pre><code class="language-yaml"># PodDisruptionBudget for the Pods that CARRY the traffic (check labels: kubectl get pod --show-labels).
# With Envoy Gateway those are the Envoy proxy Pods of each Gateway, NOT the gateway-helm Pod (that one only configures them).
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: edge-controller
  namespace: envoy-gateway-system
spec:
  minAvailable: 1
  selector:
    matchLabels:
      gateway.envoyproxy.io/owning-gateway-name: eg</code></pre>
<div class="callout warn"><p><strong>What if… a controller with 1 replica and <code>kubectl drain</code> on the node holding it.</strong> The drain evicts the controller Pod; a new Pod is built on another node but needs time to pull the image and become ready — in that gap nobody holds the entrance and every host returns errors, even though the applications behind it are healthy. With a PDB <code>minAvailable: 1</code> and only 1 replica the drain is blocked (it cannot evict); with ≥ 2 replicas spread across nodes the drain proceeds one by one with no interruption at the entrance. Prevention: enough replicas, a PDB, spread — and rehearse the drain on a practice cluster before doing it in production.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>helm uninstall</code> does not clean up, and it is not safe to "just retry".</strong> The CRDs stay after uninstall (the Helm page: CRDs are never deleted), so installing another controller that needs a different CRD version can collide. Conversely, deleting the CRD by hand with <code>kubectl delete crd …</code> removes EVERY Gateway/HTTPRoute of the whole cluster, because deleting a CRD deletes all objects of that kind (a warning on the Helm page). Rule: never delete a CRD unless every object of it is backed up as manifests and someone has approved.</p></div>
<h3>6. Which controller holds ports 80/443?</h3>
<p>Port 80 of one <em>machine</em> has only one owner. In a cluster there are four ways for a controller to "show itself" at the edge, and each gives a different answer to "who holds 80/443":</p>
<table><thead><tr><th>Way</th><th>Where ports 80/443 live</th><th>Sign / weakness</th></tr></thead><tbody>
<tr><td>Service <code>type: LoadBalancer</code></td><td>On the IP of a load balancer provided by the cloud (or MetalLB); the node only opens a <em>nodePort</em> behind it</td><td>A self-built cluster with no LB leaves the EXTERNAL-IP column stuck at <code>&lt;pending&gt;</code> forever</td></tr>
<tr><td>Service <code>type: NodePort</code></td><td>A high port (default 30000–32767) on EVERY node — not 80/443</td><td>Something else (an LB, an nginx outside the cluster) must bring 80/443 to that port</td></tr>
<tr><td><code>hostPort</code> in a Pod</td><td>Port 80/443 of that node, only on nodes that have the Pod; the scheduler treats the port as a resource</td><td>Two Pods asking for hostPort 80 on one node → the second stays Pending, event "didn't have free ports"</td></tr>
<tr><td><code>hostNetwork: true</code></td><td>The Pod listens directly on the node's network, like an ordinary process</td><td>Collides with an nginx already installed on the machine → the Pod goes CrashLoopBackOff with a bind error "address already in use"</td></tr>
</tbody></table>
<p>Simulation 03 reads <code>cum-cong.yaml</code> (3 nodes, two Pods, one LoadBalancer Service and an nginx installed directly on node w2 — sample data) and answers the heading's question for each node.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/configuration/overview + trang Pod (hostPort, hostNetwork) + trang Service (NodePort, LoadBalancer); bộ lập lịch có phép lọc "NodePorts"
Bỏ qua: không có iptables/CNI thật; tiến trình ngoài cụm lấy từ dữ liệu mẫu; không mô phỏng LoadBalancer thật.

-- Theo từng node: ai đang giữ cổng 80/443?
cp1  cổng 80  trống
cp1  cổng 443 trống
w1   cổng 80  pod edge-a/edge-a-w1 [hostPort 80→8080]
w1   cổng 443 pod edge-a/edge-a-w1 [hostPort 443→8443]
w2   cổng 80  XUNG ĐỘT: tiến trình nginx (cài thẳng lên máy) (ngoài Kubernetes)  VÀ  pod edge-b/edge-b-w2 [hostNetwork: nghe thẳng trên node]
w2   cổng 443 XUNG ĐỘT: tiến trình nginx (cài thẳng lên máy) (ngoài Kubernetes)  VÀ  pod edge-b/edge-b-w2 [hostNetwork: nghe thẳng trên node]

-- Service: cổng 80/443 của Service KHÔNG nằm trên node
edge-c/edge-c type=LoadBalancer: port 80→8080, mở nodePort 30080 trên MỌI node
edge-c/edge-c type=LoadBalancer: port 443→8443, mở nodePort 30443 trên MỌI node

-- Đặt thêm một pod hostPort 80 (DaemonSet của controller thứ tư), theo phép lọc NodePorts của bộ lập lịch
cp1: bị loại — node(s) had untolerated taint
w1: bị loại — node(s) didn't have free ports for the requested pod ports
w2: bị loại — node(s) didn't have free ports for the requested pod ports
Dạng rút gọn của sự kiện: 0/3 nodes are available: 1 node(s) had untolerated taint, 2 node(s) didn't have free ports for the requested pod ports.</div>
<div class="callout ok"><p><strong>What this simulation keeps and drops.</strong> Keeps: the meaning of hostPort/hostNetwork/NodePort/LoadBalancer and the scheduler's port filter (a shortened form of the event; the real message is longer and has taint details). Drops: iptables, the CNI, and a real LoadBalancer. The "process outside Kubernetes" line is sample data — the scheduler cannot see that kind of process, so you must check on the node yourself.</p></div>
<pre><code class="language-bash"># On your cluster (commands NOT run in this lesson):
kubectl get svc -A -o wide | grep -E 'LoadBalancer|NodePort'
kubectl get pods -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"&#92;t"}{.spec.nodeName}{"&#92;t"}{.spec.hostNetwork}{"&#92;t"}{range .spec.containers[*].ports[*]}{.hostPort}{" "}{end}{"&#92;n"}{end}'
kubectl get ingressclass,gatewayclass
kubectl get gateway -A
kubectl get pods -A -o wide   # which Pod is on which node
# Then on each node (log in to the VM):
sudo ss -ltnp '( sport = :80 or sport = :443 )'
sudo iptables -t nat -S | grep -E 'dport (80|443)'
sudo iptables -t nat -S CNI-HOSTPORT-DNAT   # the chain of the portmap plugin (CNI); the name may differ by CNI</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the jsonpath command prints one line per Pod: <code>namespace/name</code>, the node, <code>true</code> if hostNetwork, and the hostPorts (blank if none) — a Pod using node port 80/443 shows up here. <code>ss</code> lists processes LISTENing on 80/443 <em>in the node's network</em> (a hostNetwork process or an nginx installed directly will appear); for a Pod using <code>hostPort</code>, the <strong>main step, certain to be right</strong>, is two commands that read from the API: <code>kubectl get pods -A -o wide</code> (which Pod is on which node) plus the jsonpath command above (the hostPort column) — neither depends on the CNI. The secondary step on the node: a hostPort Pod usually does NOT appear in <code>ss</code>, because the port forwarding is set by the CNI as a DNAT rule in iptables; with the CNI <code>portmap</code> plugin the rules live in the chain <code>CNI-HOSTPORT-DNAT</code> (<code>sudo iptables -t nat -S CNI-HOSTPORT-DNAT</code>), a line shaped like <code>-A CNI-HOSTPORT-DNAT -p tcp … -m multiport --dports 80,443 -j CNI-DN-…</code> (an illustration of the line shape, NOT real output: the authoring machine has no cluster so it was not verified; chain name and content depend on the CNI and version). On a cluster using nftables the command differs but the idea is the same; compare with your own machine's result, do not take this on faith. <strong>Done when:</strong> for each of ports 80/443 you can point to exactly ONE owner and say whether it is a LoadBalancer, NodePort, hostPort or hostNetwork.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — In kind, "port 8080 on your machine" is not the node's port 80.</strong> The course's kind cluster (kubernetes lesson 0.1) maps machine ports 8080→80 and 8443→443 of the <em>node container</em> with <code>extraPortMappings</code>; Docker cannot add a mapping to a running container. So "the controller holds port 80" in kind means hostPort/hostNetwork/NodePort inside the node container, with Docker bringing 8080 in. The kind Ingress page also notes that since cloud-provider-kind v0.9.0 a built-in LoadBalancer is available — but that is a kind tool, not how a real kubeadm cluster works.</p></div>
<h3>7. Watch a request cross the entrance: a tiny router that reads the lesson's own Ingress</h3>
<p>To see "a declaration turning into behaviour" without a cluster, demo 04 starts three real Node servers on 127.0.0.1 (port 21000 is the router, 21001 is <code>labflow-web</code>, 21002 is <code>labflow-api</code>; <code>labflow-reports</code> deliberately has no Pod) and makes the router read <code>edge-ingress.yaml</code>. It applies two rules of the Ingress page: match by <em>host</em>, then by path — <code>Prefix</code> matches element by element, split on <code>/</code> (<code>/foo/bar</code> matches <code>/foo/bar/baz</code> but <strong>not</strong> <code>/foo/barbaz</code>), and the rule with the longest path wins (only <em>part</em> of the precedence rule — see the precedence table right below). The two "nowhere to go" results (404 and 503) are choices of this sample router; each real controller does it its own way.</p>
<pre><code class="language-javascript">// the core of 04-mini-edge.mjs
const elems = (p) =&gt; p.split('/').filter(Boolean);
const prefixMatch = (rule, path) =&gt; { const a = elems(rule), b = elems(path); return a.every((x, i) =&gt; b[i] === x); };
function pick(host, path) {
  const m = rules.filter((r) =&gt; r.host === host &amp;&amp; (r.pathType === 'Exact' ? r.path === path : prefixMatch(r.path, path)));
  return m.sort((a, b) =&gt; elems(b.path).length - elems(a.path).length)[0];
}</code></pre>
<div class="out">Luật đọc từ edge-ingress.yaml: labflow.example/→labflow-web  labflow.example/api→labflow-api  labflow.example/reports→labflow-reports
GET http://labflow.example/  →  200 labflow-web đã trả lời /
GET http://labflow.example/api/ping  →  200 labflow-api đã trả lời /api/ping
GET http://labflow.example/api  →  200 labflow-api đã trả lời /api
GET http://labflow.example/apix  →  200 labflow-web đã trả lời /apix
GET http://labflow.example/reports/q3  →  503 503: Service labflow-reports không có endpoint sẵn sàng
GET http://khac.example/  →  404 404: không luật nào khớp (không có default backend)</div>
<p><strong>When several rules match one request, who wins?</strong> Per the kubernetes.io Ingress page: precedence goes first to the <em>longest matching path</em>; if two rules still match equally, <code>Exact</code> is preferred over <code>Prefix</code>. <code>ImplementationSpecific</code> is left to the IngressClass (controller) to interpret — it may treat it as <code>Prefix</code>, <code>Exact</code> or its own kind, so do not infer its order from this table. Example with three rules <code>/foo</code> (Exact), <code>/foo</code> (Prefix), <code>/foo/bar</code> (Prefix):</p>
<table><thead><tr><th>Request</th><th>Winning rule</th><th>Why</th></tr></thead><tbody>
<tr><td><code>/foo</code></td><td><code>/foo</code> (Exact)</td><td>The two <code>/foo</code> rules match equally (same length) → Exact beats Prefix</td></tr>
<tr><td><code>/foo/</code></td><td><code>/foo</code> (Prefix)</td><td>Exact does not match (trailing <code>/</code>), so only the Prefix rule is left</td></tr>
<tr><td><code>/foo/bar/x</code></td><td><code>/foo/bar</code> (Prefix)</td><td>Matches both <code>/foo</code> and <code>/foo/bar</code>; the longer path wins</td></tr>
<tr><td><code>/fooz</code></td><td>no rule (falls to another rule if any)</td><td>Prefix works per element, <code>/fooz</code> does not belong to <code>/foo</code></td></tr>
</tbody></table>
<div class="callout ok"><p><strong>How far simulation 04 goes.</strong> The <code>pick</code> function above only sorts by path length and has no tie-break step "Exact beats Prefix when equal" — with the lesson's rule set (no two rules share a path) the result is unchanged, but do not treat it as a full implementation of the rules.</p></div>
<div class="callout ok"><p><strong>What is real and what is simulated.</strong> Real: three <code>node:http</code> servers on the authoring machine, requests over the loopback network, the status codes are the ones received. Simulated: this router is NOT a real controller — it only reads one Ingress and applies host/path matching; no TLS, no EndpointSlice, no kube-apiserver. Authoring machine: macOS arm64, Node 26.8.1 — yours will differ, and this is a single run.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>/apix</code> does not belong to <code>/api</code>.</strong> Prefix works on path elements, not letters: <code>/apix</code> falls through to the <code>/</code> rule and reaches <code>labflow-web</code>, exactly as the fourth line of the output shows. Anyone who writes <code>/api</code> expecting "everything starting with api" will be surprised — and conversely many controllers also have the <code>ImplementationSpecific</code> type which lets the controller interpret it, so the same Ingress can behave differently on two controllers. To be sure, use <code>Exact</code> or <code>Prefix</code> and test with curl using boundary paths.</p></div>
<h3>8. TLS at the entrance: the certificate lives in a Secret, and it also expires</h3>
<p>HTTPS terminates at the entrance: the Gateway listener (or <code>tls</code> in an Ingress) points to a Secret of type <code>kubernetes.io/tls</code> holding <code>tls.crt</code> and <code>tls.key</code>. Demo 05 uses <code>openssl</code> to build a 90-day self-signed certificate for <code>*.labflow.example</code>, lets <code>kubectl create secret tls … --dry-run=client</code> package it, then reads the certificate back out of the Secret itself to get the expiry — exactly what an "about to expire" alert must do. Relation to lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>: the <em>control plane's</em> certificates expire after one year; the <em>entrance's</em> certificate is a different set, also expiring, but customers see it first. The TLS basics and certificate chain were covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">networking 6.1</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">nginx 6.1</a>.</p>
<div class="out">OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)
Secret sinh bởi kubectl: kind=Secret type=kubernetes.io/tls name=labflow-tls namespace=labflow
khoá trong data: tls.crt, tls.key  (chỉ là base64, không phải mã hoá)
  subject=CN=labflow.example
  notAfter=Mar 10 10:43:47 2027 GMT
  X509v3 Subject Alternative Name:
  DNS:labflow.example, DNS:*.labflow.example
còn khoảng 89 ngày; ngưỡng cảnh báo mẫu 30 ngày → chưa cần gia hạn
Mẫu listener HTTPS trỏ tới Secret đó:
listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: '*.labflow.example'
    tls:
      mode: Terminate
      certificateRefs:
        - kind: Secret
          name: labflow-tls</div>
<div class="callout ok"><p>Real: <code>openssl</code> 4.1.0 and the <code>kubectl</code> client on the authoring machine, a single run — the "days left" number depends on the day you run it. A self-signed certificate is for learning only; a browser will not trust it. Issuing and renewing real certificates inside the cluster is usually delegated to a dedicated tool (for example cert-manager) — outside this lesson. About a Secret, remember: base64 is not encryption; the private key sits in etcd (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>).</p></div>
<h3>9. "What if…" and the times the entrance brought a system down</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">What if two controllers claim the same class?</span><span class="v">Both configure one declaration and fight to write its status. Each controller must have its OWN IngressClass / GatewayClass with its own <code>controller</code>/<code>controllerName</code>.</span></div>
  <div class="kv"><span class="k">What if the controller dies?</span><span class="v">You lose the entrance for new traffic, but application Pods keep running; how each controller treats in-flight requests and the old configuration varies — test it on a practice cluster (delete the controller Pod then curl), do not guess.</span></div>
  <div class="kv"><span class="k">What if the controller has 1 replica and you <code>kubectl drain</code> its node?</span><span class="v">The entrance is lost while the new Pod is built; you need ≥ 2 replicas spread across nodes and a PDB (section 5b, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>).</span></div>
  <div class="kv"><span class="k">What if the application logs show node IPs instead of client IPs?</span><span class="v">The Service in front of the controller uses <code>externalTrafficPolicy: Cluster</code> (the default) which hides the source IP; see lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> and section 5b.</span></div>
  <div class="kv"><span class="k">What if you delete a GatewayClass?</span><span class="v">Gateways of that class lose their managing controller; check the Gateway's conditions. Deleting the CRD loses every object (section 5).</span></div>
  <div class="kv"><span class="k">What if a new chart makes its own IngressClass the default?</span><span class="v">Two default classes → new Ingresses without a class silently go to the newest class, i.e. the new controller (scenario B). Always read a chart's values before installing.</span></div>
  <div class="kv"><span class="k">What if the controller's admission webhook is unreachable?</span><span class="v">Creating/editing an Ingress may hang or be rejected depending on the webhook's <code>failurePolicy</code> (per the admission documentation); lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> teaches it in depth.</span></div>
</div>
<div class="callout warn"><p><strong>A named real incident: Ingress NGINX retired (announced 11 November 2025, maintenance ended March 2026).</strong> Not an outage but an <em>administration</em> incident: a component that, in the announcement's own words, "powered billions of requests" in data centres no longer receives patches. The announcement advises: take inventory with the command in section 2, then move to the Gateway API or to an Ingress controller that is still maintained. For the move to the Gateway API, the Gateway API project has a tool, <code>ingress2gateway</code> (kubernetes-sigs), that reads Ingress objects and prints draft HTTPRoutes with warnings about annotations it could not translate; it only <em>assists</em>, it is not an automatic migration — usage in section 14 (question 4). <em>Listing</em> the annotations in use is the first step: each <code>nginx.ingress.kubernetes.io/…</code> annotation is a behaviour you must find a replacement for. What the mechanism does <em>not</em> prevent: no tool tells you "a component you use has lost its maintainers" — only a person reading announcements does. Prevention: have a person/regular meeting that reads the announcements of SIG Network and of each add-on; record an "end-of-support date" in the inventory. Source: the kubernetes.io blog, linked in the sources list.</p></div>
<h3>10. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters (banks, telecoms — said qualitatively):</strong> the controller lives in the platform team's Git repository: chart name, pinned <code>--version</code>, values file, IngressClass/GatewayClass and Gateway. Changes go through a change request like touching the control plane, because the entrance is the first thing customers see.</li>
<li><strong>The inventory:</strong> one row per cluster — which controller, which version, what the default class is, who upgrades, the end-of-support date. When a CVE like section 2's appears, you answer "are we affected" in minutes with the inventory command rather than memory.</li>
<li><strong>Scheduled upgrades:</strong> upgrading the controller and upgrading the CRD set are two steps (section 5); test on staging, then upgrade each production cluster, with a rollback plan (<code>helm rollback</code> does not roll back CRDs).</li>
<li><strong>Division of roles:</strong> the platform team owns GatewayClass and Gateway (port, certificate); application teams own HTTPRoutes in their own namespaces; a ReferenceGrant is issued only with a reason.</li>
<li><strong>Alerts:</strong> certificate about to expire, Gateway not <em>Programmed</em>, route <em>not Accepted</em>, 5xx rate at the entrance — wired into the monitoring system (the <a href="/courses/observability-monitoring">observability-monitoring</a> course).</li>
<li><strong>Operating the controller:</strong> at least 2 replicas spread across nodes, a PodDisruptionBudget, resource requests, and a deliberate <code>externalTrafficPolicy</code> (section 5b); try <code>kubectl drain</code> on a staging cluster to see whether the entrance is interrupted.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and often has its own controller tied to its load balancer, but choosing the controller, setting the default class, CRDs, certificates and add-on upgrades remain your team's work.</li>
<li><strong>A DevOps intern's first week on a project:</strong> usually asked to read, not yet to change: run <code>kubectl get ingressclass,gatewayclass,gateway -A</code> and <code>helm list -A</code>, redraw "a request from the Internet to the Pod" for the project, and record the controller + version + who holds the ports. A correct diagram in week one is worth more than a hasty fix.</li>
</ul>
<h3>11. For cuongthai.com (one VPS + Compose + scripts), how is this done today?</h3>
<p>At cuongthai.com the path is Cloudflare → <strong>nginx</strong> → Docker containers, and nginx is the one and only "receptionist": it stands at the VPS's entrance, reads the hostname/path and forwards the request to the right container — exactly the controller's role (lesson <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">nginx 3.1</a> taught <code>proxy_pass</code>). Each nginx configuration block is the equivalent of one Ingress/HTTPRoute; each time you edit the configuration and reload nginx is the equivalent of a controller reading declarations and reconfiguring itself — except you do it by hand while the controller does it continuously and automatically. There is no IngressClass because there is only <em>one</em> receptionist; there is no contest for ports 80/443 because one process holds them. The incident of 18 August 2026 had a <strong>real cause</strong>: the backend image was built from the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine): the build was green, the push green, the swap green, then the container restarted endlessly and the API returned 502 for about seven minutes — the root lesson is "a green build does not mean the image runs". <strong>If it ran in a cluster</strong>, the readiness probe would keep the broken Pod out of the EndpointSlice (a Pod that is not Ready is not counted as a ready endpoint so the controller sends it no requests, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>), and only a <em>rolling update</em> would stop the broken version: while the new Pod is not Ready the Deployment does not shut down the healthy old Pod, so the old version keeps serving. That mechanism protects the entrance, but only when the readiness probe reflects real health. <strong>When is one VPS + nginx still enough?</strong> With a few services, one operator, and acceptance of hand edits. <strong>When is a controller worth it?</strong> When several teams add and remove routes and you do not want them editing one shared nginx.conf, when you need to split permissions (team A edits only A's routes), or when the entrance must keep up with Pods that appear and vanish constantly.</p>
<h3>12. Run it step by step on your own cluster</h3>
<p>Do this on your 3-VM kubeadm cluster (built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>) or a multi-node kind cluster. A freshly built kubeadm cluster has <strong>no</strong> controller at all — that is what step 1 must confirm. The authoring machine has no cluster, so every command block below is for you to type; right after each block is what you should see.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Take inventory before installing</div><div class="lz-nsub">See whether the cluster already has classes, CRDs, controllers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Install the controller with Helm</div><div class="lz-nsub">Pinned version, own namespace, wait for Available.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Apply a test Gateway + HTTPRoute</div><div class="lz-nsub">Use the vendor's own quickstart file, read it before applying.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Read the status, try curl</div><div class="lz-nsub">Accepted/Programmed, then call through a port-forward (the cluster has no LoadBalancer yet).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Break one thing, read the reason</div><div class="lz-nsub">Set a wrong sectionName and read <code>NoMatchingParent</code>; undo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Find who holds the ports</div><div class="lz-nsub">Use the command set of section 6 and write the result in the inventory.</div></div></div>
</div>
<pre><code class="language-bash"># Step 1 — inventory (fresh cluster: expect nothing)
kubectl get ingressclass,gatewayclass
kubectl get crd | grep gateway.networking.k8s.io
kubectl get pods -A | grep -i -E 'ingress|gateway|traefik|envoy'

# Step 2 — install (version per the quickstart page on 10 Dec 2026; open the page for the current one)
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 -n envoy-gateway-system --create-namespace
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available

# Step 3 — download, READ, then apply
curl -fLO https://github.com/envoyproxy/gateway/releases/download/v1.10.1/quickstart.yaml
kubectl apply -f quickstart.yaml -n default
kubectl get gatewayclass,gateway,httproute -n default</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> step 1: no IngressClass/GatewayClass exists and <code>grep</code> prints nothing. After step 2: the Pods in <code>envoy-gateway-system</code> are Running; the Envoy Gateway chart also installs the Gateway API CRDs, so <code>kubectl get crd</code> has <code>gateway.networking.k8s.io</code> rows. After step 3: the GatewayClass <code>eg</code> has ACCEPTED <code>True</code>; the Gateway <code>eg</code> has a PROGRAMMED column — if your cluster has no LoadBalancer the ADDRESS column may be empty (the quickstart tells you to install MetalLB or use a port-forward); the HTTPRoute <code>backend</code> shows the hostname <code>www.example.com</code>. <strong>Done when:</strong> GatewayClass <code>eg</code> is Accepted=True and HTTPRoute <code>backend</code> has both Accepted and ResolvedRefs True (see step 4).</p></div>
<pre><code class="language-bash"># Step 4 — read the status, then try a call through a port-forward (use two terminal windows)
kubectl describe httproute backend -n default
export ENVOY_SERVICE=$(kubectl get svc -n envoy-gateway-system --selector=gateway.envoyproxy.io/owning-gateway-namespace=default,gateway.envoyproxy.io/owning-gateway-name=eg -o jsonpath='{.items[0].metadata.name}')
kubectl -n envoy-gateway-system port-forward service/&#36;{ENVOY_SERVICE} 8888:80
# second window:
curl --verbose --header "Host: www.example.com" http://localhost:8888/get

# Step 5 — break one thing: point at a listener that does not exist, read the reason, undo
kubectl patch httproute backend -n default --type=json -p='[{"op":"add","path":"/spec/parentRefs/0/sectionName","value":"https"}]'
kubectl describe httproute backend -n default
kubectl patch httproute backend -n default --type=json -p='[{"op":"remove","path":"/spec/parentRefs/0/sectionName"}]'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> step 4: <code>describe</code> prints the <em>Status → Parents</em> part with the <code>Accepted</code> and <code>ResolvedRefs</code> conditions both <code>True</code>; <code>curl</code> returns HTTP 200 with a JSON body describing the request the echo application received (per the quickstart; the details depend on the echo image). Step 5: after adding <code>sectionName: https</code>, <code>describe</code> shows <code>Accepted=False</code> with the reason <code>NoMatchingParent</code> (per the Gateway API v1.7.0 specification; your controller may write a different reason — if so, record the real reason); after the undo command the condition returns to <code>True</code>. <strong>Done when:</strong> you have seen both states and can say why the route still exists yet receives no traffic.</p></div>
<h3>13. A CKA-style task (practice, not a real exam question)</h3>
<div class="callout ok"><p><strong>Task (suggested 12 minutes).</strong> The cluster has a controller <code>example.com/ingress-a</code>. (1) Create an IngressClass <code>public</code> for that controller and make it the <em>default</em> class. (2) In namespace <code>labflow</code>, create an Ingress <code>labflow</code>, class <code>public</code>, host <code>labflow.example</code>: path <code>/api</code> (Prefix) to Service <code>labflow-api</code> port 3000, path <code>/</code> (Prefix) to <code>labflow-web</code> port 8080. (3) Verify with <code>kubectl</code> that the class is the default and the Ingress carries the right class.</p></div>
<p>There is no imperative command to create an IngressClass (<code>kubectl create</code> has no <code>ingressclass</code>), so write the YAML by hand; for the Ingress, <code>kubectl create ingress</code> generates it quickly — a trailing <code>*</code> on the path means <code>Prefix</code>. The output below is a REAL command (kubectl client v1.34.1, <code>--dry-run=client</code>, no cluster needed):</p>
<div class="out">Client Version: v1.34.1
$ kubectl create ingress labflow -n labflow --class=public --rule=labflow.example/api*=labflow-api:3000 --rule=labflow.example/*=labflow-web:8080,tls=labflow-tls --dry-run=client -o yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow
spec:
  ingressClassName: public
  rules:
  - host: labflow.example
    http:
      paths:
      - backend:
          service:
            name: labflow-api
            port:
              number: 3000
        path: /api
        pathType: Prefix
      - backend:
          service:
            name: labflow-web
            port:
              number: 8080
        path: /
        pathType: Prefix
  tls:
  - hosts:
    - labflow.example
    secretName: labflow-tls
status:
  loadBalancer: {}

Đọc lại bằng js-yaml:
  labflow.example/api (Prefix) → labflow-api:3000
  labflow.example/ (Prefix) → labflow-web:8080
  ingressClassName=public  tls.secretName=labflow-tls</div>
<pre><code class="language-bash"># Solution — on a real cluster
cat &gt; ingressclass.yaml &lt;&lt;'EOF'
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: public
  annotations:
    ingressclass.kubernetes.io/is-default-class: "true"
spec:
  controller: example.com/ingress-a
EOF
kubectl apply -f ingressclass.yaml
kubectl create ingress labflow -n labflow --class=public &#92;
  --rule="labflow.example/api*=labflow-api:3000" &#92;
  --rule="labflow.example/*=labflow-web:8080"
kubectl get ingressclass public -o jsonpath='{.metadata.annotations}'
kubectl describe ingress labflow -n labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl get ingressclass</code> has <code>public</code> with CONTROLLER column <code>example.com/ingress-a</code>; the jsonpath command prints an annotation containing <code>ingressclass.kubernetes.io/is-default-class</code> = <code>true</code>; <code>describe ingress</code> has an Ingress Class line <code>public</code> and two rules <code>/api</code>, <code>/</code> pointing at the right backends (a Service that does not exist yet shows a warning on the backend — acceptable for this task). <strong>Done when:</strong> all three checks match. Remember: the controller name in the task is fake, so a real cluster has no Pod handling this Ingress.</p></div>
<p>The self-written checker <code>08-de-thi.mjs</code> reads the solution with js-yaml and counts criteria — once with the correct solution, once with an answer that forgot the default annotation (the most common trap of this kind of task):</p>
<div class="out">Bộ chấm TỰ VIẾT cho bài luyện này (không phải bộ chấm của kỳ thi thật).
== Chấm: lời giải (de-thi/ingressclass.yaml + ingress sinh bởi kubectl)
  ĐẠT  IngressClass tên public, controller example.com/ingress-a
  ĐẠT  IngressClass là mặc định (annotation "true")
  ĐẠT  Ingress labflow ở namespace labflow, ingressClassName=public
  ĐẠT  host labflow.example, /api → labflow-api:3000 (Prefix)
  ĐẠT  / → labflow-web:8080 (Prefix)
  Điểm: 5/5
== Chấm: bài làm sai (quên annotation mặc định)
  ĐẠT  IngressClass tên public, controller example.com/ingress-a
  TRƯỢT IngressClass là mặc định (annotation "true")
  ĐẠT  Ingress labflow ở namespace labflow, ingressClassName=public
  ĐẠT  host labflow.example, /api → labflow-api:3000 (Prefix)
  ĐẠT  / → labflow-web:8080 (Prefix)
  Điểm: 4/5</div>
<h3>13b. Second task: move an Ingress with TLS to a Gateway + HTTPRoute</h3>
<p>The current CKA curriculum includes using the Gateway API to manage inbound traffic, and a common task shape is <em>moving</em> an Ingress to a Gateway + HTTPRoute. Unlike the task above: <strong>there is no <code>kubectl create</code> command for Gateway or HTTPRoute</strong>, so you must write the YAML. The exam allows the official documentation (kubernetes.io, gateway-api.sigs.k8s.io), so the fastest way is to open a guide page, copy the sample skeleton and change the names. This task has no real controller so only the YAML needs to be right; on a real cluster the "verify" part below produces results.</p>
<div class="callout ok"><p><strong>Task (suggested 12 minutes).</strong> The Ingress <code>labflow</code> above now also has <code>spec.tls</code> (host <code>labflow.example</code>, <code>secretName: labflow-tls</code>). Write by hand (1) a Gateway <code>labflow-gw</code> in namespace <code>labflow</code>, <code>gatewayClassName: eg</code>, one listener named <code>https</code> on port 443, protocol HTTPS, hostname <code>labflow.example</code>, terminating TLS with the Secret <code>labflow-tls</code> (<code>tls.certificateRefs</code>), accepting routes only from its own namespace; (2) an HTTPRoute <code>labflow</code> in the same namespace, attached to that listener through <code>parentRefs</code>, <code>hostnames</code> <code>labflow.example</code>, <code>/api</code> (PathPrefix) → <code>labflow-api:3000</code>, <code>/</code> (PathPrefix) → <code>labflow-web:8080</code>; (3) verify the status.</p></div>
<p>Two mappings to remember when translating Ingress to the Gateway API: the Ingress's <code>spec.tls[].secretName</code> becomes <code>listeners[].tls.certificateRefs</code> on the <em>Gateway</em> (the certificate belongs to the door, not to the route); and <code>rules[].http.paths[]</code> becomes <code>rules[].matches[].path</code> + <code>backendRefs</code> on the <em>HTTPRoute</em> (<code>Prefix</code> becomes <code>PathPrefix</code>, the port's <code>number</code> becomes <code>port</code>).</p>
<pre><code class="language-yaml"># gateway.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: labflow-gw
  namespace: labflow
spec:
  gatewayClassName: eg
  listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: labflow.example
    tls:
      mode: Terminate
      certificateRefs:
      - kind: Secret
        name: labflow-tls
    allowedRoutes:
      namespaces:
        from: Same
---
# httproute.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow
  namespace: labflow
spec:
  parentRefs:
  - name: labflow-gw
    sectionName: https
  hostnames:
  - labflow.example
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /api
    backendRefs:
    - name: labflow-api
      port: 3000
  - matches:
    - path:
        type: PathPrefix
        value: /
    backendRefs:
    - name: labflow-web
      port: 8080</code></pre>
<pre><code class="language-bash"># Solution — on a real cluster (needs a controller with GatewayClass eg, section 12)
kubectl apply -f gateway.yaml -f httproute.yaml
kubectl get gateway,httproute -n labflow
kubectl describe gateway labflow-gw -n labflow      # read Conditions: Accepted, Programmed; Listeners → Attached Routes
kubectl describe httproute labflow -n labflow       # read Status → Parents: Accepted, ResolvedRefs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl get gateway</code> has <code>labflow-gw</code> with CLASS <code>eg</code>; PROGRAMMED is <code>True</code> once the controller has built the door (ADDRESS may be empty if the cluster has no LoadBalancer). <code>describe gateway</code>: <code>Accepted=True</code>, <code>Programmed=True</code>; under Listeners, <code>https</code> has <code>Attached Routes: 1</code>, and the condition <code>ResolvedRefs=True</code> means the Secret <code>labflow-tls</code> was found (a missing Secret makes it False). <code>describe httproute</code>: the Parents part has <code>Accepted=True</code> and <code>ResolvedRefs=True</code>. Column and line names may differ slightly by kubectl version and controller. <strong>Done when:</strong> the Gateway is Accepted and Programmed, and the route is Accepted and ResolvedRefs both True; if not, read the <em>reason</em> in section 4 to fix it.</p></div>
<p>The self-written checker <code>10-gateway-de-thi.mjs</code> reads the two YAML files with js-yaml (no cluster needed) — once with the correct solution, once with an answer that forgot <code>certificateRefs</code> and <code>parentRefs</code> (the two most commonly forgotten parts):</p>
<div class="out">Bộ chấm TỰ VIẾT cho tác vụ 2 (không phải bộ chấm của kỳ thi thật; chỉ đọc YAML, không cần cụm).
== Chấm: lời giải (de-thi/gateway.yaml + httproute.yaml)
  ĐẠT  Gateway labflow-gw ở namespace labflow, gatewayClassName=eg
  ĐẠT  listener HTTPS cổng 443, hostname labflow.example
  ĐẠT  tls.certificateRefs → Secret labflow-tls
  ĐẠT  HTTPRoute: parentRefs → labflow-gw (sectionName khớp tên listener)
  ĐẠT  HTTPRoute: hostnames chứa labflow.example
  ĐẠT  /api (PathPrefix) → labflow-api:3000
  ĐẠT  / (PathPrefix) → labflow-web:8080
  Điểm: 7/7
== Chấm: bài làm sai (quên certificateRefs và parentRefs)
  ĐẠT  Gateway labflow-gw ở namespace labflow, gatewayClassName=eg
  ĐẠT  listener HTTPS cổng 443, hostname labflow.example
  TRƯỢT tls.certificateRefs → Secret labflow-tls
  TRƯỢT HTTPRoute: parentRefs → labflow-gw (sectionName khớp tên listener)
  ĐẠT  HTTPRoute: hostnames chứa labflow.example
  ĐẠT  /api (PathPrefix) → labflow-api:3000
  ĐẠT  / (PathPrefix) → labflow-web:8080
  Điểm: 5/7</div>
<h3>14. The interviewer will ask</h3>
<ol>
<li><strong>[Intern/fresher] "I created an Ingress but cannot reach the site. What do you check?"</strong><br><em>Model answer:</em> An Ingress is only a declaration; a controller must be running in the cluster. I check whether a controller exists (<code>kubectl get pods -A</code>), run <code>kubectl get ingressclass</code> and compare with <code>spec.ingressClassName</code>, then <code>describe ingress</code> for Events, and check the Service has endpoints (lesson 6.4).<br><em>Follow-up:</em> "Why does the API raise no error for a mistyped class name?" — because <code>ingressClassName</code> is only a name reference and is not checked for existence at creation; no controller picks it up.<br><em>Common mistake:</em> saying "an Ingress opens port 80 by itself" or blaming DNS before checking the controller.</li>
<li><strong>[Fresher → 1–2 years] "How do Ingress and the Gateway API differ, and why does the project recommend moving?"</strong><br><em>Model answer:</em> Ingress is frozen and its advanced features live in each controller's own annotations; the Gateway API is an add-on CRD set, role-oriented (GatewayClass, Gateway, HTTPRoute), with standard fields for header matching and traffic weighting, and a status with clear reasons.<br><em>Follow-up:</em> "Who owns what, and what is a ReferenceGrant for?" — the platform team owns the Gateway; application teams own HTTPRoutes; a ReferenceGrant lets a route reference a Service in another namespace explicitly.<br><em>Common mistake:</em> saying "Ingress is about to be removed from Kubernetes" — the documentation says the project has no plan to remove it, it is only frozen.</li>
<li><strong>[1–2 years] "The controller's Pod is Pending with 'didn't have free ports'. Cause and handling?"</strong><br><em>Model answer:</em> the controller asks for <code>hostPort</code> (or <code>hostNetwork</code>) and the node already has another Pod holding that port; the scheduler treats ports as a resource. I find who holds the port (the jsonpath of section 6), then change how it shows itself (LoadBalancer/NodePort) or put the two controllers on two different groups of nodes.<br><em>Follow-up:</em> "What if the port is held by an nginx installed directly on the node?" — the scheduler cannot see processes outside the cluster; a hostNetwork Pod will CrashLoopBackOff on a bind error, and you must check with <code>ss</code> on the node.<br><em>Common mistake:</em> deleting the Pod or rebooting the node without finding who holds the port.</li>
<li><strong>[3+ years] "A customer cluster runs ingress-nginx and it is past March 2026. Your plan?"</strong><br><em>Model answer:</em> take inventory with the official command; choose the target controller (Gateway API or a still-maintained Ingress controller) and try it on staging; run the new controller alongside with its own class and its own address; list every annotation in use, then run <code>ingress2gateway print --providers=ingress-nginx</code> to generate a <em>draft</em> Gateway/HTTPRoute, read the warnings about fields or annotations that could not be converted and fix those by hand; move traffic gradually (change DNS host by host), watching 5xx; finally remove the old controller but keep CRDs/manifests backed up. Meanwhile: turn off features you do not need, such as the webhook/snippets, per the security advice.<br><em>Follow-up:</em> "Where do ingress-nginx's own annotations go?" — most have no standard equivalent. I list them first (<code>kubectl get ingress -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"&#92;t"}{.metadata.annotations}{"&#92;n"}{end}' | grep nginx.ingress.kubernetes.io</code>), then run <code>ingress2gateway</code> — a tool maintained by the Gateway API project (kubernetes-sigs): it reads Ingress objects and prints Gateway/HTTPRoute with warnings about fields it could not translate. It is an <em>assistant</em>, not an automatic migration: its README says vendor-specific annotations may still be unsupported and the tool is not meant to copy annotations into the Gateway API; a person must read the output, fix it by hand and test it on staging.<br><em>Common mistake:</em> switching DNS once for every host, or thinking "the running version keeps running so there is no hurry".</li>
</ol>
<h3>15. Related knowledge</h3>
<ul>
<li>Cluster networking: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1 network model and kube-proxy</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2 CNI and NetworkPolicy</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3 CoreDNS</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4 Services and EndpointSlices</a>; the chapter lab and quiz: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">6.6</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">6.7</a>.</li>
<li>Installing add-ons with Helm/Kustomize from the admin side: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>; admission webhooks and <code>failurePolicy</code>: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>; sharing a cluster among teams (a default-deny NetworkPolicy must still let the controller in): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>.</li>
<li>Who may create Ingress/Gateway objects and read the controller's Secrets: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 RBAC</a>; certificates expire: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. When the entrance breaks for the whole cluster: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a>.</li>
<li>A self-built reverse proxy: <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">nginx 3.1 — proxy_pass</a>; which layer is wrong when debugging: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging 6.1</a>. How to write Ingress/Gateway objects for an application: lessons 3.3 and 3.4 of the <a href="/courses/kubernetes">kubernetes</a> course (in progress). Deeper cluster security: <a href="/courses/cloud-container-security">cloud-container-security</a>.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-6-5-ingress-gateway-van-hanh/01-ingressclass-chon.mjs</code> and <code>02-gateway-gan-route.mjs</code>. For <code>labflow-go-sai</code> and <code>other/lac-ns</code>, say in one sentence why nobody picks them up.</li>
<li>Edit <code>cum-ingress.yaml</code>: change <code>ingressClassName: publik</code> to <code>public</code>; re-run 01 and see whether that Ingress now has an owner.</li>
<li>Edit <code>cum-gateway.yaml</code>: add <code>labels: { team: labflow }</code> to the namespace <code>other</code>; re-run 02 and look at <code>other/lac-ns</code>.</li>
<li>Run <code>03-cong-80-443.mjs</code>; in <code>cum-cong.yaml</code> remove the two lines <code>hostNetwork: true</code> and <code>ports</code> of the Pod <code>edge-b-w2</code> (or change them to other ports), then run again: is w2 still in conflict?</li>
<li>On your cluster, complete section 12 (steps 1–5) and record "who holds 80/443" per section 6.</li>
<li>(Optional) Undo the edits of steps 2–4.</li>
</ol><p><strong>Done when:</strong> after step 2, <code>labflow-go-sai</code> now belongs to class <code>public</code>; after step 3, <code>other/lac-ns</code> has <code>Accepted=True</code>; after step 4, the two w2 lines no longer say XUNG ĐỘT (the nginx outside the cluster stands alone); and on the real cluster, HTTPRoute <code>backend</code> from step 4 of section 12 has both conditions True.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ingress controller</span><span class="v">The proxy program running in a Pod that reads Ingress objects and forwards requests; Kubernetes does not ship one.</span></div>
  <div class="kv"><span class="k">IngressClass</span><span class="v">A cluster-scoped object recording which controller is responsible; one class can be marked default.</span></div>
  <div class="kv"><span class="k">GatewayClass / Gateway / HTTPRoute</span><span class="v">The three kinds of the Gateway API: the kind of gateway, one concrete gateway, and a route from hostname + path to a Service.</span></div>
  <div class="kv"><span class="k">allowedRoutes</span><span class="v">A listener field deciding which namespaces may attach routes; by default only its own namespace.</span></div>
  <div class="kv"><span class="k">ReferenceGrant</span><span class="v">An object in the target namespace permitting a specific source to reference its Service.</span></div>
  <div class="kv"><span class="k">CRD (CustomResourceDefinition)</span><span class="v">The way to add a new kind of object to the API; the Gateway API is an add-on set of CRDs.</span></div>
  <div class="kv"><span class="k">hostPort / hostNetwork</span><span class="v">Two ways a Pod uses a node's ports directly; such a port has only one owner per node.</span></div>
  <div class="kv"><span class="k">Helm release</span><span class="v">One named installation of a chart with parameters; upgrade and rollback work per release, but never touch CRDs.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Ingress and Gateway are only declarations; the <strong>controller</strong> opens the ports and forwards requests, and Kubernetes ships none.</li>
<li>IngressClass (<code>spec.controller</code>) and GatewayClass (<code>spec.controllerName</code>) tell which controller handles an object; keep at most one default IngressClass, and a mistyped class name fails silently with no owner.</li>
<li>In 2026: the Ingress API is frozen, Ingress NGINX lost maintenance from March 2026 (after CVE-2025-1974 in March 2025), and the project recommends the Gateway API — an add-on CRD set, role-oriented, with a status that gives clear reasons.</li>
<li>Installing a controller is an ordered chain (CRDs → helm install with a pinned version → class → test Gateway/route → update the inventory); Helm neither upgrades nor deletes CRDs.</li>
<li>Ports 80/443 have one owner per machine: LoadBalancer, NodePort, hostPort or hostNetwork — find it with jsonpath, <code>ss</code> and the iptables rules on the node, because the scheduler cannot see processes outside the cluster.</li>
<li>For one VPS + nginx like cuongthai.com, one hand-configured "receptionist" is enough; a controller pays off when several teams edit routes and permissions must be split.</li>
</ul>
<h3>📌 Sources</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ingress (kubernetes.io)</span><span class="lc-sub">IngressClass, the default class, pathType, and the note that the Ingress API is frozen.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Ingress Controllers (kubernetes.io)</span><span class="lc-sub">The list of controllers, and how to use several controllers through classes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Gateway API (kubernetes.io)</span><span class="lc-sub">The resource model, GatewayClass/Gateway/HTTPRoute, the default allowedRoutes, migrating from Ingress.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/guides/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Getting started with Gateway API (gateway-api.sigs.k8s.io)</span><span class="lc-sub">Installing the standard/experimental CRDs, the guides, and the migration guides from Ingress.</span></span>
</a>
<a class="link-card" href="https://gateway.envoyproxy.io/docs/tasks/quickstart/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Envoy Gateway Quickstart</span><span class="lc-sub">The helm install and quickstart sequence the lesson uses as its example.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Ingress NGINX Retirement (kubernetes.io blog)</span><span class="lc-sub">The 11 Nov 2025 announcement: reasons, the March 2026 date and the inventory command.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/03/24/ingress-nginx-cve-2025-1974/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Ingress-nginx CVE-2025-1974 (kubernetes.io blog)</span><span class="lc-sub">The 24 March 2025 post on the 9.8 CVSS flaw, the fixes and the mitigation.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions</span><span class="lc-sub">Why Helm does not upgrade/delete CRDs and how charts deal with it.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/docs/user/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">kind — Ingress</span><span class="lc-sub">How kind handles Ingress and LoadBalancer for a practice cluster.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/ingress2gateway" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">ingress2gateway (kubernetes-sigs)</span><span class="lc-sub">The assistant tool for converting Ingress to the Gateway API: installation, the <code>print</code> command, providers and limits.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents to read about how clusters fail.</span></span>
</a></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Mạng của cụm</span>
<h2>Cổng 80/443 của cụm chỉ có một chủ: Ingress và Gateway tự nó không làm gì, và việc của quản trị viên là biết ai đang giữ cổng, ai nhận việc nào, rồi cài và gỡ controller đó cho an toàn</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 4:18 · 13:07</strong>, video nói: có hai IngressClass mặc định thì admission từ chối mọi Ingress quên ghi lớp.<br><strong>Đúng là:</strong> không bị từ chối: Kubernetes lặng lẽ chọn lớp mặc định được tạo <strong>mới nhất</strong>. Nguy hiểm ở chỗ Ingress vào nhầm lớp mà không có lỗi nào.</li></ul></div>
<p class="lead">Bài này trả lời câu hỏi mà quản trị viên nào cũng gặp ở tuần đầu: "Tôi tạo Ingress rồi mà không có gì xảy ra — controller nào phải nhận nó, nó đang chạy ở đâu, và vì sao cổng 80 trên node lại bận?" Học xong bạn phân biệt được controller (chương trình thật sự mở cổng và chuyển request) với Ingress/Gateway (chỉ là tờ khai), đọc được IngressClass và GatewayClass để biết controller nào phụ trách, đọc được trạng thái gắn route vào Gateway, cài một controller bằng Helm theo thứ tự đúng, tìm ra cái gì đang giữ cổng 80/443, và biết vì sao năm 2026 cả hệ sinh thái đang dời từ Ingress NGINX sang Gateway API.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-6-5-ingress-gateway-van-hanh/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-6-5-ingress-gateway-van-hanh/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">kubernetes 0.1 — Một cụm cục bộ bằng kind</a>: cụm kind nhiều node đã được khai báo sẵn <code>extraPortMappings</code> (8080→80, 8443→443) để dành cho Ingress và Gateway; và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: Service gom pod sau một địa chỉ, còn "cổng vào HTTP" đứng ở rìa cụm như quầy lễ tân. Cách <em>viết</em> Ingress và Gateway cho ứng dụng sẽ học kỹ ở bài 3.3 và 3.4 của khoá kubernetes (đang soạn), nên bài này chỉ nhắc vừa đủ để chạy được. Từ <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">bài 6.4</a>: controller đẩy request tới pod dựa trên EndpointSlice — nếu Service không có endpoint thì cổng vào có đẹp mấy cũng trả lỗi. Bài này đứng ở phía <strong>quản trị</strong>: cài controller, chọn lớp, tìm ai giữ cổng, và gỡ lỗi khi nó không nhận việc.</p></div>
<h3>1. Liên tưởng: quầy lễ tân ở cổng chính, và tờ hướng dẫn nằm trên bàn</h3>
<p>Toà nhà của khoá này chỉ có <strong>một cổng chính</strong> (cổng 80 và 443). Khách từ ngoài vào hỏi "cho tôi gặp phòng kinh doanh" — ai đó phải đứng ở cổng, nghe khách nói, rồi chỉ lối. Người đứng đó là <strong>controller</strong> (bộ điều khiển cổng vào): một chương trình proxy thật như NGINX, Envoy, Traefik… chạy trong pod. <strong>Ingress</strong> hay <strong>HTTPRoute</strong> chỉ là <em>tờ hướng dẫn</em> đặt trên bàn lễ tân: "khách hỏi tên miền A thì lên tầng 3, hỏi đường dẫn /api thì vào phòng 7". Tờ giấy không tự đi đâu; nếu toà nhà không thuê lễ tân thì tờ giấy nằm đó mãi và khách đứng ngoài cổng. Quan trọng nhất cho quản trị viên: <strong>Kubernetes không kèm sẵn lễ tân nào</strong> — bạn phải cài.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Controller (bộ điều khiển cổng vào)</span><span class="v">Chương trình proxy thật, chạy trong pod, mở cổng và chuyển request. Đọc tờ khai (Ingress/Gateway/Route) qua kube-apiserver rồi tự cấu hình lại.</span></div>
  <div class="kv"><span class="k">IngressClass (lớp Ingress)</span><span class="v">Biển ghi "lễ tân hãng X phụ trách các tờ khai loại này" — trường <code>spec.controller</code> chứa tên controller.</span></div>
  <div class="kv"><span class="k">GatewayClass (lớp Gateway)</span><span class="v">Tương tự IngressClass nhưng cho Gateway API: trường <code>spec.controllerName</code>. Một Gateway luôn trỏ tới đúng một GatewayClass.</span></div>
  <div class="kv"><span class="k">Gateway (cổng vào khai báo)</span><span class="v">Một "cửa" cụ thể: mở cổng nào, giao thức gì, cho phép route từ namespace nào gắn vào.</span></div>
  <div class="kv"><span class="k">HTTPRoute (tuyến HTTP)</span><span class="v">Tờ chỉ đường của từng đội: tên miền + đường dẫn → Service nào. Gắn vào Gateway bằng <code>parentRefs</code>.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">DNS</span><span class="lz-d">Tên miền của bạn trỏ tới một địa chỉ ở rìa cụm (IP của load balancer, hoặc IP của node).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng 80/443</span><span class="lz-d">Một thứ DUY NHẤT đang giữ cổng này: LoadBalancer, NodePort, hostPort hoặc hostNetwork (mục 6).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Pod của controller</span><span class="lz-d">Proxy đọc Host và đường dẫn, so với luật nó đã nạp từ Ingress/HTTPRoute.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Service → EndpointSlice</span><span class="lz-d">Controller chọn một endpoint sẵn sàng (bài 6.4) rồi chuyển request tới pod ứng dụng.</span></div>
</div>
<h3>2. Bức tranh năm 2026: Ingress đóng băng, Ingress NGINX đã ngừng, Gateway API là hướng đi</h3>
<p>Ba sự thật phải thuộc, đều từ tài liệu chính thức đọc ngày 10/12/2026. <strong>Một</strong>: trang Ingress của kubernetes.io ghi API Ingress đã <em>đóng băng</em> (frozen) — vẫn ổn định ở mức "generally available", dự án chưa có kế hoạch gỡ nó, nhưng sẽ không có thay đổi hay tính năng mới; dự án khuyên dùng Gateway. <strong>Hai</strong>: ngày 11/11/2025 SIG Network và Ủy ban Phản ứng Bảo mật của Kubernetes thông báo <strong>Ingress NGINX</strong> (controller phổ biến nhất, chạy bằng NGINX) sẽ ngừng: bảo trì "tốt nhất có thể" tới tháng 03/2026, sau đó <em>không còn bản phát hành, sửa lỗi hay vá lỗ hổng nào</em>; bản đang chạy vẫn chạy, các tệp cài đặt (Helm chart, ảnh) vẫn còn, kho mã chuyển sang chỉ đọc. Bài thông báo nêu lý do: tính linh hoạt quá rộng (như chèn cấu hình NGINX tuỳ ý bằng annotation "snippets") giờ thành nợ kỹ thuật và rủi ro bảo mật, trong khi dự án chỉ có một hai người bảo trì làm ngoài giờ. <strong>Ba</strong>: Gateway API không nằm sẵn trong Kubernetes mà là một bộ CRD cài thêm (add-on), do nhiều controller cùng hiện thực.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ingress (networking.k8s.io/v1)</span><span class="lz-v">Có sẵn trong Kubernetes, nhưng đóng băng. Tính năng nâng cao nằm trong annotation riêng của từng controller → khó chuyển đổi.</span></div>
  <div class="lz-layer"><span class="lz-k">Gateway API (gateway.networking.k8s.io/v1)</span><span class="lz-v">Bộ CRD cài thêm: GatewayClass, Gateway, HTTPRoute (và GRPCRoute). Chia vai theo tổ chức, mô tả được khớp header, chia tỷ lệ… bằng trường chuẩn.</span></div>
  <div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Phần mềm hiện thực — Envoy Gateway, NGINX Gateway Fabric, Traefik, Cilium, Istio, Kong… Bạn chọn và vận hành; cùng một bộ CRD, khác nhau ở phần mở rộng.</span></div>
  <div class="lz-layer"><span class="lz-k">Hạ tầng bên dưới</span><span class="lz-v">LoadBalancer của cloud, MetalLB, hoặc cổng của node — thứ thật sự giữ cổng 80/443 (mục 6).</span></div>
</div>
<div class="callout warn"><p><strong>Góc kẻ xấu — CVE-2025-1974 (24/03/2025).</strong> Cùng một controller đó, ngày 24/03/2025 nhóm bảo mật Kubernetes công bố lỗ hổng mức 9,8 CVSS: bất cứ thứ gì nằm trên mạng pod có thể khai thác tính năng <em>Validating Admission</em> (webhook kiểm tra Ingress) của ingress-nginx để chèn cấu hình; vì mặc định controller đọc được Secret của cả cụm, kết quả thường là chiếm cả cụm mà không cần thông tin đăng nhập. Bản vá là v1.12.1 và v1.11.5; cách giảm nhẹ khi chưa nâng được là tắt webhook (giá trị Helm <code>controller.admissionWebhooks.enabled=false</code>), rồi bật lại sau khi nâng. Bài học cho quản trị viên: controller là thành phần có quyền cao <em>và</em> quay mặt ra Internet, nên phải có bản kiểm kê (cụm nào chạy gì, bản nào) và lịch vá như control plane. Lệnh kiểm kê chính thức: <code>kubectl get pods --all-namespaces --selector app.kubernetes.io/name=ingress-nginx</code>. Nguồn: bài blog kubernetes.io ngày 24/03/2025 trong mục nguồn học.</p></div>
<h3>3. IngressClass: biển ghi lễ tân nào phụ trách</h3>
<p>Một cụm có thể chạy nhiều controller cùng lúc (một cho trang công khai, một cho trang nội bộ). Làm sao mỗi controller biết tờ khai nào là của mình? Nhờ <strong>IngressClass</strong>: một đối tượng cấp cụm có <code>spec.controller</code> là chuỗi tên controller (ví dụ <code>example.com/ingress-controller</code> trong trang tài liệu), và tuỳ chọn <code>spec.parameters</code> trỏ tới một đối tượng chứa cấu hình riêng. Ingress chọn lớp bằng trường <code>spec.ingressClassName</code>. Cách cũ — annotation <code>kubernetes.io/ingress.class</code> — chưa bao giờ được định nghĩa chính thức và đã được thay bằng trường này (không phải tương đương hoàn toàn: annotation thường chỉ tên controller, còn trường trỏ tới một IngressClass). Quản trị viên còn một việc: đánh dấu <strong>đúng một</strong> lớp là mặc định bằng annotation <code>ingressclass.kubernetes.io/is-default-class: "true"</code>, để Ingress quên ghi lớp vẫn có chủ.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: public
  annotations:
    ingressclass.kubernetes.io/is-default-class: "true"
spec:
  controller: example.com/ingress-a
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow-web
  namespace: labflow
spec:
  ingressClassName: public
  rules:
    - host: labflow.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service: { name: labflow-web, port: { number: 8080 } }</code></pre>
<p>Mô phỏng 01 đọc chính tệp <code>cum-ingress.yaml</code> (hai lớp, bốn Ingress; tên controller là tên giả) và áp quy tắc của trang Ingress: có <code>ingressClassName</code> thì dùng lớp đó; không có mà đúng một lớp mặc định thì dùng lớp mặc định; nhiều hơn một lớp mặc định thì admission lặng lẽ chọn lớp <strong>được tạo mới nhất</strong> (trang Ingress vẫn ghi là "từ chối tạo", nhưng mã admission thật chọn lớp mới nhất và chỉ ghi một dòng log); không có lớp mặc định thì tuỳ controller.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/ingress/ (mục IngressClass, Default IngressClass); nhiều lớp mặc định: theo mã plugin/pkg/admission/network/defaultingressclass/admission.go
Bỏ qua: không có admission thật, không có controller thật, không đọc annotation cũ kubernetes.io/ingress.class.

== A. Cụm như trong cum-ingress.yaml
   IngressClass: public(mặc định)→example.com/ingress-a, internal→example.com/ingress-b
   labflow/labflow-web        → lớp public (ingressClassName) → example.com/ingress-a
   labflow/labflow-admin      → lớp internal (ingressClassName) → example.com/ingress-b
   labflow/labflow-quen-lop   → lớp public (lớp mặc định) → example.com/ingress-a
   labflow/labflow-go-sai     KHÔNG AI NHẬN: lớp "publik" không tồn tại — không controller nào nhận

== B. Gắn nhầm lớp mặc định thứ hai (internal cũng "true", tạo sau public)
   IngressClass: public(mặc định)→example.com/ingress-a, internal(mặc định)→example.com/ingress-b
   labflow/labflow-web        → lớp public (ingressClassName) → example.com/ingress-a
   labflow/labflow-admin      → lớp internal (ingressClassName) → example.com/ingress-b
   labflow/labflow-quen-lop   → lớp internal (2 lớp mặc định — admission chọn lớp tạo MỚI NHẤT) → example.com/ingress-b
   labflow/labflow-go-sai     KHÔNG AI NHẬN: lớp "publik" không tồn tại — không controller nào nhận

== C. Không lớp nào là mặc định
   IngressClass: public→example.com/ingress-a, internal→example.com/ingress-b
   labflow/labflow-web        → lớp public (ingressClassName) → example.com/ingress-a
   labflow/labflow-admin      → lớp internal (ingressClassName) → example.com/ingress-b
   labflow/labflow-quen-lop   KHÔNG AI NHẬN: không có ingressClassName và không có lớp mặc định — tuỳ controller, có controller bỏ qua
   labflow/labflow-go-sai     KHÔNG AI NHẬN: lớp "publik" không tồn tại — không controller nào nhận
</div>
<div class="callout ok"><p><strong>Mô phỏng này giữ và bỏ gì.</strong> Giữ: quy tắc chọn lớp theo trang Ingress của kubernetes.io (<a href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">link</a>). Bỏ qua: admission thật, controller thật, và annotation cũ. Đây không phải output của kubectl.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ sai tên lớp thì không ai báo lỗi.</strong> Ingress <code>labflow-go-sai</code> ghi <code>ingressClassName: publik</code> — API vẫn nhận, và vì không có lớp nào tên đó nên không controller nào nhận; trang vẫn 404 mà không có dòng lỗi. Khi "tạo Ingress mà không có gì xảy ra", việc đầu tiên: <code>kubectl get ingressclass</code> và so tên với <code>spec.ingressClassName</code>. Việc thứ hai: nhớ rằng hai lớp cùng đánh dấu mặc định (kịch bản B) cũng không báo lỗi: mọi Ingress mới quên ghi lớp rơi vào lớp được tạo <em>sau cùng</em>, nên <code>labflow-quen-lop</code> lặng lẽ đổi từ controller A sang controller B — dễ xảy ra khi cài thêm controller thứ hai mà chart của nó được cấu hình làm lớp mặc định.</p></div>
<pre><code class="language-bash"># Trên cụm của bạn (lệnh KHÔNG chạy trong bài):
kubectl get ingressclass
kubectl get ingress -A
kubectl describe ingress labflow -n labflow   # xem dòng Ingress Class và phần Events
kubectl get pods -A --selector app.kubernetes.io/name=ingress-nginx   # kiểm kê (lệnh chính thức)</code></pre>
<h3>4. Gateway API: ba vai, ba đối tượng, và một bộ CRD phải cài trước</h3>
<p>Ingress gộp mọi thứ vào một tờ khai nên đội hạ tầng và đội ứng dụng giẫm chân nhau. Gateway API tách theo <strong>vai trò</strong> (theo trang tài liệu: nhà cung cấp hạ tầng, quản trị viên cụm, lập trình viên ứng dụng). Bốn loại ổn định: <strong>GatewayClass</strong> (loại cổng, do controller hiện thực; <code>spec.controllerName</code>), <strong>Gateway</strong> (một cửa cụ thể: cổng, giao thức, hostname, ai được gắn route — <code>allowedRoutes</code>), <strong>HTTPRoute</strong> (tên miền + đường dẫn → Service, gắn vào Gateway qua <code>parentRefs</code>) và <strong>GRPCRoute</strong> cho gRPC. Mặc định một Gateway <em>chỉ nhận route cùng namespace</em>; muốn đội khác gắn vào thì phải mở <code>allowedRoutes</code> — đây là quan hệ tin cậy hai chiều của thiết kế.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đội hạ tầng: GatewayClass</div><div class="lz-nsub">Khai "loại cổng này do controller tên X lo". Thường có sẵn sau khi cài controller; xoá nhầm là mọi Gateway thuộc lớp đó mất chủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quản trị cụm: Gateway</div><div class="lz-nsub">Mở cổng 80, hostname <code>*.labflow.example</code>, chỉ nhận route từ namespace có nhãn <code>team: labflow</code>. Đây là nơi đặt chứng chỉ TLS (<code>certificateRefs</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đội ứng dụng: HTTPRoute</div><div class="lz-nsub">Trong namespace của đội: "<code>web.labflow.example</code> → Service labflow-web:8080". Chỉ sửa được phần của mình, không đụng cổng hay chứng chỉ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">ReferenceGrant</div><div class="lz-nsub">Giấy phép khi route muốn trỏ Service ở NAMESPACE KHÁC: đặt ở namespace đích, cho phép đích danh nguồn nào được tham chiếu.</div></div></div>
</div>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: labflow-gw, namespace: edge }
spec:
  gatewayClassName: public-gw
  listeners:
    - name: http
      protocol: HTTP
      port: 80
      hostname: "*.labflow.example"
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels: { team: labflow }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: web, namespace: labflow }
spec:
  parentRefs: [{ name: labflow-gw, namespace: edge }]
  hostnames: ["web.labflow.example"]
  rules:
    - backendRefs: [{ name: labflow-web, port: 8080 }]</code></pre>
<p>Điều khiến Gateway API khác hẳn Ingress với người vận hành: <strong>trạng thái nói thật</strong>. Mỗi đối tượng có <code>status.conditions</code> với <em>lý do</em> chuẩn hoá (định nghĩa trong mã nguồn Gateway API v1.7.0). Một GatewayClass chưa có controller nhận thì mang điều kiện <code>Accepted=Unknown</code>, lý do <code>Pending</code>, thông điệp "Waiting for controller" (đó là giá trị mặc định trong CRD). Một HTTPRoute thì có <code>Accepted</code> và <code>ResolvedRefs</code> cho từng Gateway cha. Mô phỏng 02 đọc <code>cum-gateway.yaml</code> (bốn namespace, hai GatewayClass, hai Gateway, tám HTTPRoute (một trong đó trỏ Gateway không tồn tại), một ReferenceGrant) và tính các điều kiện đó.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/gateway/ và mã nguồn gateway-api v1.7.0 (apis/v1/shared_types.go: lý do Accepted/ResolvedRefs)
Bỏ qua: không có controller thật, không tính Programmed/địa chỉ, chỉ một listener mỗi Gateway, hostname route là tên cụ thể, parentRefs chỉ xét sectionName.

-- GatewayClass và Gateway
GatewayClass public-gw: controllerName=example.com/gateway-a → Accepted=True (có controller chạy)
GatewayClass mo-coi: controllerName=example.com/gateway-z → Accepted=Unknown, reason Pending, "Waiting for controller" (không controller nào nhận)
Gateway edge/labflow-gw: lớp public-gw → được controller xử lý
Gateway edge/gw-mo-coi: lớp mo-coi → KHÔNG ai xử lý

-- HTTPRoute
labflow/web            Accepted=True (Accepted)  ResolvedRefs=True (ResolvedRefs)
labflow/api            Accepted=True (Accepted)  ResolvedRefs=False (BackendNotFound)
other/lac-ns           Accepted=False (NotAllowedByListeners)  ResolvedRefs=True (ResolvedRefs)
labflow/sai-host       Accepted=False (NoMatchingListenerHostname)  ResolvedRefs=True (ResolvedRefs)
labflow/sai-listener   Accepted=False (NoMatchingParent)  ResolvedRefs=True (ResolvedRefs)
labflow/khong-gateway  (không có Gateway tên đó → KHÔNG controller nào ghi status.parents; điều kiện không tồn tại)
labflow/metrics        Accepted=True (Accepted)  ResolvedRefs=False (RefNotPermitted)
labflow/reports        Accepted=True (Accepted)  ResolvedRefs=True (ResolvedRefs)</div>
<div class="callout ok"><p><strong>Mô phỏng này giữ và bỏ gì.</strong> Giữ: quy tắc <code>allowedRoutes</code> (mặc định Same, hoặc All/Selector), khớp hostname listener và route, ReferenceGrant cho tham chiếu khác namespace, và tên lý do trong <code>apis/v1/shared_types.go</code> của Gateway API v1.7.0 (<a href="https://kubernetes.io/docs/concepts/services-networking/gateway/" target="_blank" rel="noopener">trang Gateway</a>). Bỏ qua: controller thật, điều kiện Programmed và địa chỉ, nhiều listener, hostname dạng wildcard ở phía route. Controller thật có thể thêm điều kiện riêng. Đây không phải output của kubectl.</p></div>
<table><thead><tr><th>HTTPRoute</th><th>Lý do trượt</th><th>Cách chữa</th></tr></thead><tbody>
<tr><td>other/lac-ns</td><td>NotAllowedByListeners — namespace <code>other</code> không có nhãn <code>team: labflow</code></td><td>Đặt nhãn cho namespace (nếu đúng ý) hoặc đổi <code>allowedRoutes</code> của Gateway</td></tr>
<tr><td>labflow/sai-host</td><td>NoMatchingListenerHostname — <code>www.khac.example</code> không khớp <code>*.labflow.example</code></td><td>Sửa hostname route hoặc thêm listener</td></tr>
<tr><td>labflow/sai-listener</td><td>NoMatchingParent — <code>parentRefs</code> có <code>sectionName: https</code> mà Gateway không có listener tên đó (lý do này dành cho cổng/sectionName không khớp)</td><td>Sửa sectionName hoặc thêm listener</td></tr>
<tr><td>labflow/khong-gateway</td><td>KHÔNG CÓ điều kiện nào: Gateway tên đó không tồn tại nên không controller nào ghi <code>status.parents</code> — im lặng, khó thấy nhất</td><td>Route nào cứ để trống <code>status.parents</code> thì kiểm tên/namespace trong parentRefs</td></tr>
<tr><td>labflow/api</td><td>ResolvedRefs=False, BackendNotFound — chưa có Service labflow-api</td><td>Tạo Service (hoặc sửa tên) — route vẫn "Accepted" nhưng request lỗi</td></tr>
<tr><td>labflow/metrics</td><td>ResolvedRefs=False, RefNotPermitted — trỏ sang namespace <code>data</code> không có ReferenceGrant</td><td>Thêm ReferenceGrant ở namespace <code>data</code> (như route <code>reports</code>)</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>CRD phải có trước controller dùng chúng.</strong> Gateway API không nằm trong Kubernetes: trang gateway-api.sigs.k8s.io ghi kênh <em>standard</em> (GatewayClass, Gateway, HTTPRoute, GRPCRoute, ReferenceGrant — các loại đã GA hoặc beta) và kênh <em>experimental</em> (gồm cả kênh standard, thêm một số loại route như TCPRoute, UDPRoute cùng các trường thử nghiệm, có thể đổi không báo trước). Loại nào ở kênh nào <em>đổi theo bản phát hành</em> — ví dụ TLSRoute: trang hướng dẫn bắt đầu cho v1.7.0 vẫn liệt kê nó ở kênh experimental, nhưng có thông tin (chưa kiểm được) rằng nó đã vào standard ở bản mới hơn, và bài này không kiểm được trang bảng phiên bản (trang <code>/concepts/versioning</code> trả 404 lúc soạn). Vì vậy đừng thuộc lòng danh sách: đọc trang phát hành của đúng bản bạn cài, và chỉ dùng loại route nào có trong CRD bạn đã áp (<code>kubectl get crd | grep gateway.networking.k8s.io</code>). Bạn cài CRD bằng một tệp phát hành, hoặc để chart của controller cài hộ — nhưng <strong>chỉ một bên được quản lý bộ CRD</strong>: trang quickstart của Envoy Gateway dặn nếu nhà cung cấp cụm đã quản lý CRD Gateway API tương thích thì dùng bước cài CRD của nhà cung cấp. Trên cụm managed, kiểm xem CRD đã có chưa (<code>kubectl get crd | grep gateway.networking.k8s.io</code>) trước khi cài thêm.</p></div>
<h3>5. Cài controller bằng Helm: thứ tự, phiên bản ghim, và những gì Helm KHÔNG làm hộ</h3>
<p>Cài controller không phải một lệnh mà là một <strong>chuỗi có thứ tự</strong>. Chuỗi dưới đây dựa trên trang quickstart của Envoy Gateway (đọc 10/12/2026); controller khác khác ở tên chart và tên lớp, nhưng khung giống nhau. Helm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a> sẽ dạy kỹ phía quản trị) lo việc đóng gói: một chart là một bộ manifest có tham số, một <em>release</em> là một lần cài có tên. Điều Helm <strong>không</strong> làm: theo trang chart best practices của Helm, "chưa có hỗ trợ nâng cấp hoặc xoá CRD bằng Helm" — CRD đặt trong thư mục <code>crds/</code> của chart chỉ được tạo lúc cài lần đầu, không bao giờ cài lại khi <code>helm upgrade</code>/<code>rollback</code>, không bao giờ bị xoá khi <code>helm uninstall</code>. Hệ quả: nâng cấp controller <em>và</em> nâng bộ CRD là hai việc riêng, phải ghi vào quy trình nâng cấp.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn và đọc ma trận</span><span class="lz-d">Chọn controller; đọc bảng tương thích phiên bản Kubernetes của nó (trang quickstart Envoy Gateway dẫn tới Compatibility Matrix). Ghi tên + bản vào kho Git.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CRD của Gateway API</span><span class="lz-d">Chart controller cài hộ, hoặc bạn tự áp tệp standard-install. Một bên quản lý thôi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">helm install, ghim phiên bản</span><span class="lz-d">Namespace riêng, <code>--version</code> cố định, tệp values nằm trong Git. Chờ Deployment Available.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">GatewayClass / IngressClass</span><span class="lz-d">Kiểm lớp đã được Accepted; đặt lớp mặc định (Ingress) có chủ đích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gateway + một route thử</span><span class="lz-d">Tạo Gateway và một HTTPRoute tới ứng dụng thử; xem Programmed, địa chỉ, rồi curl.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi sổ kiểm kê</span><span class="lz-d">Cụm nào, controller nào, bản nào, ai nâng, lần nâng cuối. Thiếu bước này thì CVE tiếp theo bạn sẽ không biết mình có dính không.</span></div>
</div>
<pre><code class="language-bash"># Trên cụm của bạn (lệnh KHÔNG chạy trong bài — máy soạn không có cụm). Số phiên bản là số trang quickstart ghi lúc đọc 10/12/2026; hãy mở trang để lấy bản hiện hành.
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 -n envoy-gateway-system --create-namespace
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available
kubectl get gatewayclass
helm list -A
helm get values eg -n envoy-gateway-system</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> <code>helm install</code> in ra thông tin release (NAME eg, STATUS deployed, REVISION 1); lệnh <code>kubectl wait</code> trả về dòng nói deployment đã đạt điều kiện Available (nếu quá 5 phút sẽ báo hết giờ); <code>helm list -A</code> có một dòng <code>eg</code> ở namespace <code>envoy-gateway-system</code> với STATUS <code>deployed</code>. <strong>Đạt khi:</strong> pod trong <code>envoy-gateway-system</code> ở trạng thái Running và Ready.</p></div>
<p>Cấu hình <em>của riêng bạn</em> (lớp nào là mặc định, Gateway nào, route nào) nên nằm trong một chart nội bộ hoặc Kustomize trong Git, tách khỏi chart của controller. Chart mẫu <code>labflow-edge</code> của bài chỉ chứa IngressClass hoặc GatewayClass + Gateway + HTTPRoute, bật bằng giá trị. Output dưới là <code>helm lint</code> và <code>helm template</code> thật, chạy không cần cụm.</p>
<div class="out">v3.19.0+g3d8990f
$ helm lint labflow-edge
==&gt; Linting labflow-edge
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

== Mặc định (Ingress): helm template edge labflow-edge -n labflow
  IngressClass/public controller=example.com/ingress-a

== Chuyển sang Gateway API: helm template edge labflow-edge -n labflow --set ingress.enabled=false --set gateway.enabled=true
  Gateway/labflow-gw
  GatewayClass/public-gw controllerName=example.com/gateway-a
  HTTPRoute/web

== Bỏ lớp mặc định: helm template edge labflow-edge -n labflow --set ingress.isDefault=false
  IngressClass/public controller=example.com/ingress-a
  có annotation is-default-class? false</div>
<h3>5b. Vận hành controller sau khi cài: replica, PDB, requests, rải node, IP client</h3>
<p>Cài xong chưa phải xong: cổng vào là thứ mọi request đi qua, nên nó cần được vận hành như một dịch vụ quan trọng. Năm việc tối thiểu cho người quản trị, áp cho bất kỳ controller nào (tên khoá trong values khác nhau theo chart — đọc <code>helm show values</code> của chart bạn dùng):</p>
<table><thead><tr><th>Việc</th><th>Vì sao</th><th>Cách làm / kiểm</th></tr></thead><tbody>
<tr><td>Chạy <strong>≥ 2 replica</strong></td><td>Một replica: pod chết, bị đuổi hay nâng cấp là mất cổng vào ngay</td><td><code>kubectl get deploy -n &lt;ns của controller&gt;</code> xem cột READY; tăng bằng values của chart hoặc <code>kubectl scale</code></td></tr>
<tr><td><strong>PodDisruptionBudget</strong></td><td>Khi quản trị viên <code>kubectl drain</code> node, PDB giữ lại ít nhất số pod controller còn chạy (<code>minAvailable</code>); PDB chỉ bảo vệ trước việc đuổi <em>tự nguyện</em> như drain, không cứu được node chết đột ngột. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> dạy drain tôn trọng PDB</td><td>Tạo PDB với <code>minAvailable: 1</code> (cần ≥ 2 replica, nếu không drain bị chặn mãi); kiểm bằng <code>kubectl get pdb -n …</code></td></tr>
<tr><td><strong>Resource requests</strong> (và limits có chủ đích)</td><td>Không đặt requests thì pod controller là loại QoS thấp nhất, dễ bị đuổi trước khi node thiếu bộ nhớ, và bộ lập lịch không biết nó cần bao nhiêu</td><td><code>kubectl get deploy -o yaml</code> xem <code>resources</code>; đặt theo số đo thật của bạn, không chép số của bài</td></tr>
<tr><td><strong>Rải pod qua node</strong></td><td>Hai replica nằm cùng một node thì node đó chết là mất cả hai</td><td><code>podAntiAffinity</code> hoặc <code>topologySpreadConstraints</code> theo <code>kubernetes.io/hostname</code> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>); kiểm bằng <code>kubectl get pods -o wide</code></td></tr>
<tr><td><strong><code>externalTrafficPolicy</code></strong> của Service đứng trước controller</td><td>Mặc định <code>Cluster</code> che mất IP client thật và có thể thêm một bước nhảy sang node khác; <code>Local</code> giữ IP client và bỏ bước nhảy nhưng chỉ node có pod controller mới nhận lưu lượng, có thể lệch tải. Chi tiết ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> (mục NodePort và externalTrafficPolicy)</td><td>Nếu cần IP client trong log/WAF: <code>externalTrafficPolicy: Local</code>, kèm đủ replica trên các node nhận lưu lượng</td></tr>
</tbody></table>
<pre><code class="language-yaml"># PodDisruptionBudget cho các pod MANG LƯU LƯỢNG (kiểm nhãn: kubectl get pod --show-labels).
# Với Envoy Gateway đó là pod proxy Envoy của từng Gateway, KHÔNG phải pod gateway-helm (pod này chỉ lo cấu hình).
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: edge-controller
  namespace: envoy-gateway-system
spec:
  minAvailable: 1
  selector:
    matchLabels:
      gateway.envoyproxy.io/owning-gateway-name: eg</code></pre>
<div class="callout warn"><p><strong>Nếu… thì sao: controller 1 replica + <code>kubectl drain</code> node chứa nó.</strong> Drain đuổi pod controller; pod mới được dựng ở node khác nhưng cần thời gian kéo ảnh và sẵn sàng — trong khoảng đó không ai giữ cổng vào và mọi host trả lỗi, dù ứng dụng phía sau vẫn khoẻ. Với PDB <code>minAvailable: 1</code> và 1 replica thì drain bị chặn (không đuổi được); với ≥ 2 replica rải qua node thì drain chạy lần lượt mà cổng vào không gián đoạn. Cách phòng: đủ replica, PDB, rải pod — và làm thử drain trên cụm học trước khi làm trên production.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>helm uninstall</code> không dọn sạch, và không an toàn để "thử lại".</strong> CRD ở lại sau khi gỡ (trang Helm: CRD không bao giờ bị xoá), nên cài lại một controller khác dùng phiên bản CRD khác dễ vướng. Ngược lại, tự tay <code>kubectl delete crd …</code> sẽ xoá luôn MỌI Gateway/HTTPRoute của cả cụm vì xoá CRD xoá mọi đối tượng thuộc nó (cảnh báo trong trang Helm). Quy tắc: không xoá CRD trừ khi đã sao lưu manifest của mọi đối tượng thuộc nó và đã có người duyệt.</p></div>
<h3>6. Controller nào đang giữ cổng 80/443?</h3>
<p>Cổng 80 của một <em>máy</em> chỉ có một chủ. Trong cụm có bốn cách để controller "ra mặt" ở rìa, và mỗi cách cho một câu trả lời khác cho "ai giữ 80/443":</p>
<table><thead><tr><th>Cách</th><th>Cổng 80/443 nằm ở đâu</th><th>Dấu hiệu / điểm yếu</th></tr></thead><tbody>
<tr><td>Service <code>type: LoadBalancer</code></td><td>Trên IP của load balancer do cloud (hoặc MetalLB) cấp; node chỉ mở <em>nodePort</em> phía sau</td><td>Cụm tự dựng không có LB thì cột EXTERNAL-IP kẹt <code>&lt;pending&gt;</code> mãi</td></tr>
<tr><td>Service <code>type: NodePort</code></td><td>Cổng cao (mặc định 30000–32767) trên MỌI node — không phải 80/443</td><td>Phải có thứ khác (LB, nginx ngoài cụm) đưa 80/443 vào cổng đó</td></tr>
<tr><td><code>hostPort</code> trong pod</td><td>Cổng 80/443 của node đó, chỉ node nào có pod; bộ lập lịch coi cổng là tài nguyên</td><td>Hai pod cùng đòi hostPort 80 trên một node → pod sau Pending, sự kiện "didn't have free ports"</td></tr>
<tr><td><code>hostNetwork: true</code></td><td>Pod nghe thẳng trên mạng của node, như một tiến trình thường</td><td>Đụng nginx cài sẵn trên máy → pod CrashLoopBackOff với lỗi bind "address already in use"</td></tr>
</tbody></table>
<p>Mô phỏng 03 đọc <code>cum-cong.yaml</code> (3 node, hai pod, một Service LoadBalancer và một nginx cài thẳng lên node w2 — dữ liệu mẫu) và trả lời đúng câu hỏi của tiêu đề, cho từng node.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/configuration/overview + trang Pod (hostPort, hostNetwork) + trang Service (NodePort, LoadBalancer); bộ lập lịch có phép lọc "NodePorts"
Bỏ qua: không có iptables/CNI thật; tiến trình ngoài cụm lấy từ dữ liệu mẫu; không mô phỏng LoadBalancer thật.

-- Theo từng node: ai đang giữ cổng 80/443?
cp1  cổng 80  trống
cp1  cổng 443 trống
w1   cổng 80  pod edge-a/edge-a-w1 [hostPort 80→8080]
w1   cổng 443 pod edge-a/edge-a-w1 [hostPort 443→8443]
w2   cổng 80  XUNG ĐỘT: tiến trình nginx (cài thẳng lên máy) (ngoài Kubernetes)  VÀ  pod edge-b/edge-b-w2 [hostNetwork: nghe thẳng trên node]
w2   cổng 443 XUNG ĐỘT: tiến trình nginx (cài thẳng lên máy) (ngoài Kubernetes)  VÀ  pod edge-b/edge-b-w2 [hostNetwork: nghe thẳng trên node]

-- Service: cổng 80/443 của Service KHÔNG nằm trên node
edge-c/edge-c type=LoadBalancer: port 80→8080, mở nodePort 30080 trên MỌI node
edge-c/edge-c type=LoadBalancer: port 443→8443, mở nodePort 30443 trên MỌI node

-- Đặt thêm một pod hostPort 80 (DaemonSet của controller thứ tư), theo phép lọc NodePorts của bộ lập lịch
cp1: bị loại — node(s) had untolerated taint
w1: bị loại — node(s) didn't have free ports for the requested pod ports
w2: bị loại — node(s) didn't have free ports for the requested pod ports
Dạng rút gọn của sự kiện: 0/3 nodes are available: 1 node(s) had untolerated taint, 2 node(s) didn't have free ports for the requested pod ports.</div>
<div class="callout ok"><p><strong>Mô phỏng này giữ và bỏ gì.</strong> Giữ: ý nghĩa của hostPort/hostNetwork/NodePort/LoadBalancer và phép lọc cổng của bộ lập lịch (dạng rút gọn của sự kiện; thông điệp thật dài hơn, kèm chi tiết taint). Bỏ qua: iptables, CNI, và LoadBalancer thật. Dòng "tiến trình ngoài Kubernetes" là dữ liệu mẫu — bộ lập lịch không nhìn thấy loại tiến trình đó, nên tự bạn phải kiểm trên node.</p></div>
<pre><code class="language-bash"># Trên cụm của bạn (lệnh KHÔNG chạy trong bài):
kubectl get svc -A -o wide | grep -E 'LoadBalancer|NodePort'
kubectl get pods -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"&#92;t"}{.spec.nodeName}{"&#92;t"}{.spec.hostNetwork}{"&#92;t"}{range .spec.containers[*].ports[*]}{.hostPort}{" "}{end}{"&#92;n"}{end}'
kubectl get ingressclass,gatewayclass
kubectl get gateway -A
kubectl get pods -A -o wide   # pod nào nằm node nào
# Rồi trên từng node (đăng nhập máy ảo):
sudo ss -ltnp '( sport = :80 or sport = :443 )'
sudo iptables -t nat -S | grep -E 'dport (80|443)'
sudo iptables -t nat -S CNI-HOSTPORT-DNAT   # chain của plugin portmap (CNI); tên có thể khác theo CNI</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> lệnh jsonpath in mỗi pod một dòng: <code>namespace/tên</code>, node, <code>true</code> nếu hostNetwork, và các hostPort (để trống nếu không có) — pod dùng cổng 80/443 của node hiện ra ở đây. <code>ss</code> liệt kê tiến trình đang LISTEN ở 80/443 <em>trong mạng của node</em> (tiến trình hostNetwork hoặc nginx cài thẳng sẽ hiện). Với pod dùng <code>hostPort</code>, bước <strong>chính, chắc chắn đúng</strong> là hai lệnh đọc từ API: <code>kubectl get pods -A -o wide</code> (pod nằm node nào) cộng lệnh jsonpath ở trên (cột hostPort) — chúng không phụ thuộc CNI. Bước phụ trên node: pod hostPort thường KHÔNG hiện ở <code>ss</code>, vì việc chuyển cổng do CNI đặt thành luật DNAT trong iptables; với plugin <code>portmap</code> của CNI, luật nằm ở chain <code>CNI-HOSTPORT-DNAT</code> (<code>sudo iptables -t nat -S CNI-HOSTPORT-DNAT</code>), một dòng dạng <code>-A CNI-HOSTPORT-DNAT -p tcp … -m multiport --dports 80,443 -j CNI-DN-…</code> (minh hoạ dạng dòng, KHÔNG phải output thật: máy soạn không có cụm nên chưa kiểm; tên chain và nội dung phụ thuộc CNI và phiên bản). Cụm dùng nftables thì lệnh khác nhưng ý giống; so với kết quả của chính máy bạn, đừng tin suông. <strong>Đạt khi:</strong> với mỗi cổng 80/443 bạn chỉ ra được đúng MỘT chủ, và nói được nó là LoadBalancer, NodePort, hostPort hay hostNetwork.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trong kind, "cổng 8080 trên máy" không phải 80 của node.</strong> Cụm kind của khoá (bài kubernetes 0.1) ánh xạ cổng máy 8080→80 và 8443→443 của <em>container node</em> bằng <code>extraPortMappings</code>; Docker không cho thêm ánh xạ vào container đang chạy. Nên "controller giữ cổng 80" trong kind có nghĩa là hostPort/hostNetwork/NodePort trong container node, rồi Docker đưa 8080 vào. Trang kind về Ingress cũng ghi rằng từ cloud-provider-kind v0.9.0 có thể dùng LoadBalancer sẵn có — nhưng nó là công cụ của kind, không phải cách cụm kubeadm thật hoạt động.</p></div>
<h3>7. Thấy một request đi qua cổng vào: bộ định tuyến nhỏ đọc chính Ingress của bài</h3>
<p>Để thấy "tờ khai biến thành hành vi" mà không cần cụm, demo 04 bật ba server Node thật trên 127.0.0.1 (cổng 21000 là bộ định tuyến, 21001 là <code>labflow-web</code>, 21002 là <code>labflow-api</code>; <code>labflow-reports</code> cố ý không có pod nào) và cho bộ định tuyến đọc <code>edge-ingress.yaml</code>. Nó áp hai quy tắc của trang Ingress: khớp theo <em>host</em>, rồi theo đường dẫn — <code>Prefix</code> khớp từng <em>phần tử</em> cách nhau bởi dấu <code>/</code> (<code>/foo/bar</code> khớp <code>/foo/bar/baz</code>, <strong>không</strong> khớp <code>/foo/barbaz</code>), và luật có đường dẫn dài nhất thắng (chỉ là <em>một phần</em> của quy tắc ưu tiên — xem ngay dưới bảng thứ tự). Hai kết quả "không có chỗ nhận" (404 và 503) là lựa chọn của bộ định tuyến mẫu này; controller thật mỗi loại một kiểu.</p>
<pre><code class="language-javascript">// phần cốt lõi của 04-mini-edge.mjs
const elems = (p) =&gt; p.split('/').filter(Boolean);
const prefixMatch = (rule, path) =&gt; { const a = elems(rule), b = elems(path); return a.every((x, i) =&gt; b[i] === x); };
function pick(host, path) {
  const m = rules.filter((r) =&gt; r.host === host &amp;&amp; (r.pathType === 'Exact' ? r.path === path : prefixMatch(r.path, path)));
  return m.sort((a, b) =&gt; elems(b.path).length - elems(a.path).length)[0];
}</code></pre>
<div class="out">Luật đọc từ edge-ingress.yaml: labflow.example/→labflow-web  labflow.example/api→labflow-api  labflow.example/reports→labflow-reports
GET http://labflow.example/  →  200 labflow-web đã trả lời /
GET http://labflow.example/api/ping  →  200 labflow-api đã trả lời /api/ping
GET http://labflow.example/api  →  200 labflow-api đã trả lời /api
GET http://labflow.example/apix  →  200 labflow-web đã trả lời /apix
GET http://labflow.example/reports/q3  →  503 503: Service labflow-reports không có endpoint sẵn sàng
GET http://khac.example/  →  404 404: không luật nào khớp (không có default backend)</div>
<p><strong>Khi nhiều luật cùng khớp một request, ai thắng?</strong> Theo trang Ingress của kubernetes.io: ưu tiên trước hết cho <em>đường dẫn khớp dài nhất</em>; nếu hai luật vẫn khớp ngang nhau thì <code>Exact</code> được ưu tiên hơn <code>Prefix</code>. Còn <code>ImplementationSpecific</code> thì để IngressClass (controller) tự hiểu — nó có thể coi như <code>Prefix</code>, <code>Exact</code> hay một kiểu riêng, nên đừng suy ra thứ tự của nó từ bảng này. Ví dụ với ba luật <code>/foo</code> (Exact), <code>/foo</code> (Prefix), <code>/foo/bar</code> (Prefix):</p>
<table><thead><tr><th>Request</th><th>Luật thắng</th><th>Vì sao</th></tr></thead><tbody>
<tr><td><code>/foo</code></td><td><code>/foo</code> (Exact)</td><td>Hai luật <code>/foo</code> khớp ngang nhau (cùng độ dài) → Exact thắng Prefix</td></tr>
<tr><td><code>/foo/</code></td><td><code>/foo</code> (Prefix)</td><td>Exact không khớp (có dấu <code>/</code> cuối) nên chỉ còn luật Prefix</td></tr>
<tr><td><code>/foo/bar/x</code></td><td><code>/foo/bar</code> (Prefix)</td><td>Khớp cả <code>/foo</code> và <code>/foo/bar</code>; đường dẫn dài hơn thắng</td></tr>
<tr><td><code>/fooz</code></td><td>không luật nào (rơi xuống luật khác nếu có)</td><td>Prefix tính theo phần tử, <code>/fooz</code> không thuộc <code>/foo</code></td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Mô phỏng 04 làm đến đâu.</strong> Hàm <code>pick</code> ở trên chỉ sắp theo độ dài đường dẫn và chưa có bước phân xử "Exact thắng Prefix khi bằng nhau" — với bộ luật của bài (không có hai luật cùng đường dẫn) kết quả không đổi, nhưng đừng coi nó là bản cài đủ quy tắc.</p></div>
<div class="callout ok"><p><strong>Phần nào thật, phần nào mô phỏng.</strong> Thật: ba server <code>node:http</code> chạy trên máy soạn, request đi qua mạng loopback, số trạng thái là số nhận được. Mô phỏng: bộ định tuyến này KHÔNG phải controller thật — nó chỉ đọc một Ingress và áp quy tắc khớp host/đường dẫn; không có TLS, không có EndpointSlice, không có kube-apiserver. Máy soạn: macOS arm64, Node 26.8.1 — máy bạn sẽ khác, và đây là một lần chạy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>/apix</code> không thuộc <code>/api</code>.</strong> Prefix tính theo phần tử đường dẫn, không theo chữ cái: <code>/apix</code> rơi xuống luật <code>/</code> và tới <code>labflow-web</code>, đúng như dòng thứ tư của output. Ai viết <code>/api</code> mong "mọi thứ bắt đầu bằng api" sẽ bị bất ngờ — và ngược lại, nhiều controller còn có kiểu <code>ImplementationSpecific</code> cho phép controller tự hiểu, nên cùng một Ingress có thể chạy khác nhau giữa hai controller. Muốn chắc, dùng <code>Exact</code> hoặc <code>Prefix</code> và thử bằng curl với đường dẫn biên.</p></div>
<h3>8. TLS ở cổng vào: chứng chỉ nằm trong Secret, và nó cũng có hạn</h3>
<p>HTTPS kết thúc ở cổng vào: listener của Gateway (hoặc <code>tls</code> trong Ingress) trỏ tới một Secret kiểu <code>kubernetes.io/tls</code> chứa <code>tls.crt</code> và <code>tls.key</code>. Demo 05 dùng <code>openssl</code> dựng một chứng chỉ tự ký 90 ngày cho <code>*.labflow.example</code>, để <code>kubectl create secret tls … --dry-run=client</code> đóng gói, rồi đọc ngược chứng chỉ từ chính Secret để lấy hạn — đúng việc một cảnh báo "sắp hết hạn" phải làm. Quan hệ với bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>: chứng chỉ của <em>control plane</em> hết hạn sau một năm; chứng chỉ của <em>cổng vào</em> là một bộ chứng chỉ khác, cũng hết hạn, nhưng khách hàng nhìn thấy nó trước. Nền TLS và chuỗi chứng chỉ đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">networking 6.1</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">nginx 6.1</a>.</p>
<div class="out">OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)
Secret sinh bởi kubectl: kind=Secret type=kubernetes.io/tls name=labflow-tls namespace=labflow
khoá trong data: tls.crt, tls.key  (chỉ là base64, không phải mã hoá)
  subject=CN=labflow.example
  notAfter=Mar 10 10:43:47 2027 GMT
  X509v3 Subject Alternative Name:
  DNS:labflow.example, DNS:*.labflow.example
còn khoảng 89 ngày; ngưỡng cảnh báo mẫu 30 ngày → chưa cần gia hạn
Mẫu listener HTTPS trỏ tới Secret đó:
listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: '*.labflow.example'
    tls:
      mode: Terminate
      certificateRefs:
        - kind: Secret
          name: labflow-tls</div>
<div class="callout ok"><p>Thật: <code>openssl</code> 4.1.0 và <code>kubectl</code> client trên máy soạn, một lần chạy — số "ngày còn lại" phụ thuộc ngày bạn chạy. Chứng chỉ tự ký chỉ để học; trình duyệt sẽ không tin nó. Việc tự cấp và gia hạn chứng chỉ thật trong cụm thường giao cho một công cụ chuyên dụng (ví dụ cert-manager) — nằm ngoài phạm vi bài này. Với một Secret, nhớ: base64 không phải mã hoá; khoá riêng nằm trong etcd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>).</p></div>
<h3>9. "Nếu… thì sao" và những lần cổng vào làm sập cả hệ thống</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Nếu cài hai controller cùng nhận một lớp?</span><span class="v">Hai bên cùng cấu hình một tờ khai và tranh nhau ghi trạng thái. Mỗi controller phải có IngressClass / GatewayClass với <code>controller</code>/<code>controllerName</code> RIÊNG.</span></div>
  <div class="kv"><span class="k">Nếu controller chết?</span><span class="v">Mất cổng vào mới, nhưng pod ứng dụng vẫn chạy; cách controller xử lý request đang bay và cấu hình cũ tuỳ từng loại — hãy thử trên cụm học (xoá pod controller rồi curl), đừng đoán.</span></div>
  <div class="kv"><span class="k">Nếu controller chỉ có 1 replica rồi <code>kubectl drain</code> node chứa nó?</span><span class="v">Mất cổng vào trong lúc pod mới được dựng; cần ≥ 2 replica rải node và PDB (mục 5b, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>).</span></div>
  <div class="kv"><span class="k">Nếu log của ứng dụng toàn IP của node thay vì IP client?</span><span class="v">Service đứng trước controller đang dùng <code>externalTrafficPolicy: Cluster</code> (mặc định) nên IP nguồn bị che; xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> và mục 5b.</span></div>
  <div class="kv"><span class="k">Nếu xoá GatewayClass?</span><span class="v">Gateway thuộc lớp đó mất controller quản lý; kiểm bằng điều kiện của Gateway. Xoá cả CRD thì mất toàn bộ đối tượng (mục 5).</span></div>
  <div class="kv"><span class="k">Nếu chart mới tự đặt IngressClass mặc định?</span><span class="v">Hai lớp mặc định → Ingress mới không ghi lớp lặng lẽ vào lớp tạo mới nhất, tức controller mới cài (kịch bản B). Luôn đọc values của chart trước khi cài.</span></div>
  <div class="kv"><span class="k">Nếu webhook admission của controller không tới được?</span><span class="v">Tạo/sửa Ingress có thể bị treo hoặc từ chối tuỳ <code>failurePolicy</code> của webhook (theo tài liệu admission); bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> dạy kỹ.</span></div>
</div>
<div class="callout warn"><p><strong>Sự cố thật có tên: Ingress NGINX bị ngừng (thông báo 11/11/2025, ngừng bảo trì 03/2026).</strong> Không phải sự cố sập, mà là sự cố <em>quản trị</em>: một thành phần mà theo chính bài thông báo là "chạy hàng tỷ request" ở nhiều trung tâm dữ liệu, nay không còn bản vá. Bài thông báo khuyên: kiểm kê bằng lệnh ở mục 2, rồi dời sang Gateway API hoặc một controller Ingress còn được bảo trì. Khi dời sang Gateway API, dự án Gateway API có công cụ <code>ingress2gateway</code> (kubernetes-sigs) đọc Ingress và in HTTPRoute nháp kèm cảnh báo về annotation chưa dịch được; nó chỉ <em>hỗ trợ</em>, không phải chuyển tự động — cách dùng ở mục 14 (câu 4). Việc <em>liệt kê</em> annotation đang dùng là bước đầu: mỗi annotation <code>nginx.ingress.kubernetes.io/…</code> là một hành vi bạn phải tìm chỗ thay. Điều cơ chế <em>không</em> chặn được: không có công cụ nào tự báo "thành phần bạn dùng đã hết người bảo trì" — chỉ có người đọc thông báo. Cách phòng: có một người/phiên họp định kỳ xem thông báo của SIG Network và của từng add-on; ghi "ngày hết hỗ trợ" vào sổ kiểm kê. Nguồn: blog kubernetes.io, link trong mục nguồn học.</p></div>
<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host (ngân hàng, viễn thông — nói định tính):</strong> controller nằm trong kho Git của đội nền tảng: tên chart, <code>--version</code> ghim, tệp values, IngressClass/GatewayClass và Gateway. Thay đổi đi qua change request như khi động vào control plane, vì cổng vào là thứ khách hàng nhìn thấy đầu tiên.</li>
<li><strong>Sổ kiểm kê:</strong> mỗi cụm một dòng — controller nào, bản nào, lớp mặc định là gì, ai nâng, ngày hết hỗ trợ. Khi có CVE như mục 2, trả lời "ta có dính không" trong vài phút bằng lệnh kiểm kê chứ không bằng trí nhớ.</li>
<li><strong>Nâng cấp theo lịch:</strong> nâng controller và nâng bộ CRD là hai bước (mục 5); thử trên cụm staging, rồi nâng từng cụm production, có kế hoạch quay lui (<code>helm rollback</code> không quay lui CRD).</li>
<li><strong>Chia vai:</strong> đội nền tảng giữ GatewayClass và Gateway (cổng, chứng chỉ); đội ứng dụng giữ HTTPRoute trong namespace của mình; ReferenceGrant chỉ cấp khi có lý do.</li>
<li><strong>Cảnh báo:</strong> chứng chỉ sắp hết hạn, Gateway không <em>Programmed</em>, route <em>không Accepted</em>, tỷ lệ 5xx tại cổng vào — gắn vào hệ thống đo đạc (khoá <a href="/courses/observability-monitoring">observability-monitoring</a>).</li>
<li><strong>Vận hành controller:</strong> ít nhất 2 replica rải qua các node, PodDisruptionBudget, resource requests, và <code>externalTrafficPolicy</code> chọn có chủ đích (mục 5b); thử <code>kubectl drain</code> trên cụm staging để thấy cổng vào có gián đoạn không.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và thường có sẵn controller riêng gắn với load balancer của họ, nhưng chọn controller, cấu hình lớp mặc định, CRD, chứng chỉ và nâng cấp add-on vẫn là việc của đội bạn.</li>
<li><strong>Intern DevOps tuần đầu ở dự án:</strong> thường được giao đọc, chưa được sửa: chạy <code>kubectl get ingressclass,gatewayclass,gateway -A</code> và <code>helm list -A</code>, vẽ lại "request từ Internet vào pod" cho dự án, và ghi lại controller + bản + ai giữ cổng. Một bản vẽ đúng ở tuần đầu có giá trị hơn một lệnh sửa vội.</li>
</ul>
<h3>11. Với cuongthai.com (một VPS + Compose + script), việc này đang làm thế nào?</h3>
<p>Ở cuongthai.com, đường vào là Cloudflare → <strong>nginx</strong> → container Docker, và nginx chính là "lễ tân" duy nhất: nó đứng ở cổng vào của VPS, đọc tên miền/đường dẫn rồi chuyển request tới đúng container — đúng vai controller (bài <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">nginx 3.1</a> đã dạy <code>proxy_pass</code>). Mỗi khối cấu hình của nginx tương đương một tờ Ingress/HTTPRoute; mỗi lần sửa cấu hình rồi nạp lại nginx tương đương controller đọc tờ khai và tự cấu hình lại — chỉ khác là bạn làm tay, còn controller làm liên tục và tự động. Không có IngressClass vì chỉ có <em>một</em> lễ tân; không có tranh chấp cổng 80/443 vì chỉ một tiến trình giữ chúng. Sự cố 18/08/2026 có <strong>nguyên nhân thật</strong> là dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi container chạy lại vô tận và API trả 502 khoảng bảy phút — bài học gốc là "build xanh không có nghĩa là ảnh chạy được". <strong>Nếu chạy trong cụm</strong>, readiness probe sẽ giữ pod hỏng ra khỏi EndpointSlice (pod chưa Ready không được tính là endpoint sẵn sàng nên controller không đẩy request vào, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>), và chỉ <em>rolling update</em> mới dừng được bản hỏng: pod mới không Ready thì Deployment không tắt pod cũ còn khoẻ, nên bản cũ vẫn phục vụ. Cơ chế đó bảo vệ cổng vào, nhưng chỉ khi readiness probe phản ánh đúng sức khoẻ thật. <strong>Khi nào một VPS + nginx vẫn đủ?</strong> Khi chỉ một vài dịch vụ, một người vận hành, và chấp nhận sửa tay. <strong>Khi nào đáng dùng controller?</strong> Khi nhiều đội cùng thêm/bớt tuyến mà không muốn sửa chung một tệp nginx.conf, khi cần chia quyền (đội A chỉ sửa route của A), hoặc khi cổng vào phải theo kịp pod sinh ra rồi mất liên tục.</p>
<h3>12. Chạy thử từng bước trên cụm của bạn</h3>
<p>Làm trên cụm 3 máy ảo kubeadm của bạn (dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>) hoặc cụm kind nhiều node. Cụm kubeadm mới dựng <strong>không có</strong> controller nào — đó là điều bước 1 phải xác nhận. Máy soạn của bài không có cụm, nên mọi khối lệnh dưới đây là lệnh cho bạn gõ; ngay sau mỗi khối là điều bạn cần thấy.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm kê trước khi cài</div><div class="lz-nsub">Xem cụm đã có lớp, CRD, controller nào chưa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cài controller bằng Helm</div><div class="lz-nsub">Ghim phiên bản, namespace riêng, chờ Available.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Áp Gateway + HTTPRoute thử</div><div class="lz-nsub">Dùng tệp quickstart của chính nhà cung cấp, đọc trước khi áp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc trạng thái, thử curl</div><div class="lz-nsub">Accepted/Programmed, rồi gọi qua port-forward (cụm chưa có LoadBalancer).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Phá một chỗ, đọc lý do</div><div class="lz-nsub">Sửa sectionName sai rồi đọc <code>NoMatchingParent</code>; hoàn tác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Tìm ai giữ cổng</div><div class="lz-nsub">Dùng bộ lệnh ở mục 6 và ghi kết quả vào sổ kiểm kê.</div></div></div>
</div>
<pre><code class="language-bash"># Bước 1 — kiểm kê (cụm mới: kỳ vọng không có gì)
kubectl get ingressclass,gatewayclass
kubectl get crd | grep gateway.networking.k8s.io
kubectl get pods -A | grep -i -E 'ingress|gateway|traefik|envoy'

# Bước 2 — cài (phiên bản theo trang quickstart ngày 10/12/2026; mở trang để lấy bản hiện hành)
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 -n envoy-gateway-system --create-namespace
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available

# Bước 3 — tải về, ĐỌC, rồi mới áp
curl -fLO https://github.com/envoyproxy/gateway/releases/download/v1.10.1/quickstart.yaml
kubectl apply -f quickstart.yaml -n default
kubectl get gatewayclass,gateway,httproute -n default</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> bước 1: không có IngressClass/GatewayClass nào, <code>grep</code> không in dòng nào. Sau bước 2: pod trong <code>envoy-gateway-system</code> Running; chart của Envoy Gateway cài luôn các CRD Gateway API nên <code>kubectl get crd</code> có các dòng <code>gateway.networking.k8s.io</code>. Sau bước 3: GatewayClass <code>eg</code> có cột ACCEPTED là <code>True</code>; Gateway <code>eg</code> có cột PROGRAMMED — nếu cụm của bạn không có LoadBalancer, cột ADDRESS có thể trống (trang quickstart dặn cài MetalLB hoặc dùng port-forward); HTTPRoute <code>backend</code> hiện hostname <code>www.example.com</code>. <strong>Đạt khi:</strong> GatewayClass <code>eg</code> Accepted=True và HTTPRoute <code>backend</code> có điều kiện Accepted và ResolvedRefs đều True (xem ở bước 4).</p></div>
<pre><code class="language-bash"># Bước 4 — đọc trạng thái, rồi gọi thử qua port-forward (làm ở hai cửa sổ terminal)
kubectl describe httproute backend -n default
export ENVOY_SERVICE=$(kubectl get svc -n envoy-gateway-system --selector=gateway.envoyproxy.io/owning-gateway-namespace=default,gateway.envoyproxy.io/owning-gateway-name=eg -o jsonpath='{.items[0].metadata.name}')
kubectl -n envoy-gateway-system port-forward service/&#36;{ENVOY_SERVICE} 8888:80
# cửa sổ thứ hai:
curl --verbose --header "Host: www.example.com" http://localhost:8888/get

# Bước 5 — phá một chỗ: trỏ vào listener không tồn tại, đọc lý do, hoàn tác
kubectl patch httproute backend -n default --type=json -p='[{"op":"add","path":"/spec/parentRefs/0/sectionName","value":"https"}]'
kubectl describe httproute backend -n default
kubectl patch httproute backend -n default --type=json -p='[{"op":"remove","path":"/spec/parentRefs/0/sectionName"}]'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> bước 4: <code>describe</code> in phần <em>Status → Parents</em> với điều kiện <code>Accepted</code> và <code>ResolvedRefs</code> đều <code>True</code>; <code>curl</code> trả HTTP 200 và thân JSON mô tả request mà ứng dụng echo nhận được (theo quickstart; nội dung chi tiết tuỳ ảnh echo). Bước 5: sau khi thêm <code>sectionName: https</code>, <code>describe</code> cho <code>Accepted=False</code> với lý do <code>NoMatchingParent</code> (theo đặc tả Gateway API v1.7.0; controller của bạn có thể ghi lý do khác — nếu khác, ghi lại lý do thật đó); sau lệnh hoàn tác điều kiện trở lại <code>True</code>. <strong>Đạt khi:</strong> bạn nhìn thấy cả hai trạng thái và nói được vì sao route vẫn tồn tại mà không nhận lưu lượng.</p></div>
<h3>13. Tác vụ kiểu đề thi CKA (bài luyện, không phải đề thật)</h3>
<div class="callout ok"><p><strong>Đề (gợi ý 12 phút).</strong> Trong cụm có controller <code>example.com/ingress-a</code>. (1) Tạo IngressClass <code>public</code> cho controller đó và đặt làm lớp <em>mặc định</em>. (2) Trong namespace <code>labflow</code>, tạo Ingress <code>labflow</code>, lớp <code>public</code>, host <code>labflow.example</code>: đường dẫn <code>/api</code> (Prefix) tới Service <code>labflow-api</code> cổng 3000, đường dẫn <code>/</code> (Prefix) tới <code>labflow-web</code> cổng 8080. (3) Kiểm tra bằng <code>kubectl</code> rằng lớp là mặc định và Ingress mang đúng lớp.</p></div>
<p>Không có lệnh imperative nào tạo IngressClass (trong <code>kubectl create</code> không có <code>ingressclass</code>), nên viết tay YAML; còn Ingress thì <code>kubectl create ingress</code> sinh nhanh — hậu tố <code>*</code> sau đường dẫn nghĩa là <code>Prefix</code>. Output dưới là lệnh THẬT (kubectl client v1.34.1, <code>--dry-run=client</code>, không cần cụm):</p>
<div class="out">Client Version: v1.34.1
$ kubectl create ingress labflow -n labflow --class=public --rule=labflow.example/api*=labflow-api:3000 --rule=labflow.example/*=labflow-web:8080,tls=labflow-tls --dry-run=client -o yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow
spec:
  ingressClassName: public
  rules:
  - host: labflow.example
    http:
      paths:
      - backend:
          service:
            name: labflow-api
            port:
              number: 3000
        path: /api
        pathType: Prefix
      - backend:
          service:
            name: labflow-web
            port:
              number: 8080
        path: /
        pathType: Prefix
  tls:
  - hosts:
    - labflow.example
    secretName: labflow-tls
status:
  loadBalancer: {}

Đọc lại bằng js-yaml:
  labflow.example/api (Prefix) → labflow-api:3000
  labflow.example/ (Prefix) → labflow-web:8080
  ingressClassName=public  tls.secretName=labflow-tls</div>
<pre><code class="language-bash"># Lời giải — trên cụm thật
cat &gt; ingressclass.yaml &lt;&lt;'EOF'
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: public
  annotations:
    ingressclass.kubernetes.io/is-default-class: "true"
spec:
  controller: example.com/ingress-a
EOF
kubectl apply -f ingressclass.yaml
kubectl create ingress labflow -n labflow --class=public &#92;
  --rule="labflow.example/api*=labflow-api:3000" &#92;
  --rule="labflow.example/*=labflow-web:8080"
kubectl get ingressclass public -o jsonpath='{.metadata.annotations}'
kubectl describe ingress labflow -n labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> <code>kubectl get ingressclass</code> có <code>public</code> với cột CONTROLLER là <code>example.com/ingress-a</code>; lệnh jsonpath in annotation chứa <code>ingressclass.kubernetes.io/is-default-class</code> = <code>true</code>; <code>describe ingress</code> có dòng Ingress Class là <code>public</code> và hai luật <code>/api</code>, <code>/</code> trỏ đúng backend (Service chưa tồn tại sẽ hiện cảnh báo ở backend — chấp nhận được với đề này). <strong>Đạt khi:</strong> cả ba kiểm tra khớp. Nhớ: tên controller trong đề là tên giả, nên cụm thật sẽ không có pod nào xử lý Ingress này.</p></div>
<p>Bộ chấm tự viết <code>08-de-thi.mjs</code> đọc lời giải bằng js-yaml và đếm tiêu chí — một lần với lời giải đúng, một lần với bài quên annotation mặc định (bẫy hay gặp nhất của đề loại này):</p>
<div class="out">Bộ chấm TỰ VIẾT cho bài luyện này (không phải bộ chấm của kỳ thi thật).
== Chấm: lời giải (de-thi/ingressclass.yaml + ingress sinh bởi kubectl)
  ĐẠT  IngressClass tên public, controller example.com/ingress-a
  ĐẠT  IngressClass là mặc định (annotation "true")
  ĐẠT  Ingress labflow ở namespace labflow, ingressClassName=public
  ĐẠT  host labflow.example, /api → labflow-api:3000 (Prefix)
  ĐẠT  / → labflow-web:8080 (Prefix)
  Điểm: 5/5
== Chấm: bài làm sai (quên annotation mặc định)
  ĐẠT  IngressClass tên public, controller example.com/ingress-a
  TRƯỢT IngressClass là mặc định (annotation "true")
  ĐẠT  Ingress labflow ở namespace labflow, ingressClassName=public
  ĐẠT  host labflow.example, /api → labflow-api:3000 (Prefix)
  ĐẠT  / → labflow-web:8080 (Prefix)
  Điểm: 4/5</div>
<h3>13b. Tác vụ thứ hai: chuyển Ingress có TLS sang Gateway + HTTPRoute</h3>
<p>Đề cương CKA hiện hành có mục dùng Gateway API để điều phối lưu lượng vào, và dạng đề hay gặp là <em>chuyển</em> một Ingress sang Gateway + HTTPRoute. Khác với tác vụ trên: <strong>không có lệnh <code>kubectl create</code> nào cho Gateway hay HTTPRoute</strong>, nên bạn phải viết YAML. Trong phòng thi được mở tài liệu chính thức (kubernetes.io, gateway-api.sigs.k8s.io), nên cách nhanh nhất là mở trang hướng dẫn, chép khung mẫu rồi sửa tên. Tác vụ này không có controller thật nên chỉ cần đúng YAML; trên cụm thật thì phần "kiểm tra" bên dưới mới cho kết quả.</p>
<div class="callout ok"><p><strong>Đề (gợi ý 12 phút).</strong> Ingress <code>labflow</code> ở trên nay có thêm <code>spec.tls</code> (host <code>labflow.example</code>, <code>secretName: labflow-tls</code>). Viết tay (1) Gateway <code>labflow-gw</code> trong namespace <code>labflow</code>, <code>gatewayClassName: eg</code>, một listener tên <code>https</code> cổng 443, giao thức HTTPS, hostname <code>labflow.example</code>, kết thúc TLS bằng Secret <code>labflow-tls</code> (<code>tls.certificateRefs</code>), chỉ nhận route cùng namespace; (2) HTTPRoute <code>labflow</code> cùng namespace, gắn vào listener đó bằng <code>parentRefs</code>, <code>hostnames</code> <code>labflow.example</code>, <code>/api</code> (PathPrefix) → <code>labflow-api:3000</code>, <code>/</code> (PathPrefix) → <code>labflow-web:8080</code>; (3) kiểm tra trạng thái.</p></div>
<p>Hai ánh xạ phải nhớ khi dịch Ingress sang Gateway API: <code>spec.tls[].secretName</code> của Ingress thành <code>listeners[].tls.certificateRefs</code> của <em>Gateway</em> (chứng chỉ thuộc về cổng, không thuộc về route); và <code>rules[].http.paths[]</code> thành <code>rules[].matches[].path</code> + <code>backendRefs</code> của <em>HTTPRoute</em> (<code>Prefix</code> thành <code>PathPrefix</code>, <code>number</code> của cổng thành <code>port</code>).</p>
<pre><code class="language-yaml"># gateway.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: labflow-gw
  namespace: labflow
spec:
  gatewayClassName: eg
  listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: labflow.example
    tls:
      mode: Terminate
      certificateRefs:
      - kind: Secret
        name: labflow-tls
    allowedRoutes:
      namespaces:
        from: Same
---
# httproute.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow
  namespace: labflow
spec:
  parentRefs:
  - name: labflow-gw
    sectionName: https
  hostnames:
  - labflow.example
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /api
    backendRefs:
    - name: labflow-api
      port: 3000
  - matches:
    - path:
        type: PathPrefix
        value: /
    backendRefs:
    - name: labflow-web
      port: 8080</code></pre>
<pre><code class="language-bash"># Lời giải — trên cụm thật (cần controller với GatewayClass eg, mục 12)
kubectl apply -f gateway.yaml -f httproute.yaml
kubectl get gateway,httproute -n labflow
kubectl describe gateway labflow-gw -n labflow      # đọc Conditions: Accepted, Programmed; Listeners → Attached Routes
kubectl describe httproute labflow -n labflow       # đọc Status → Parents: Accepted, ResolvedRefs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> <code>kubectl get gateway</code> có <code>labflow-gw</code> với cột CLASS là <code>eg</code>; cột PROGRAMMED là <code>True</code> khi controller đã dựng xong cổng (cột ADDRESS có thể trống nếu cụm không có LoadBalancer). <code>describe gateway</code>: <code>Accepted=True</code>, <code>Programmed=True</code>; trong Listeners, <code>https</code> có <code>Attached Routes: 1</code>, và điều kiện <code>ResolvedRefs=True</code> nghĩa là Secret <code>labflow-tls</code> tìm thấy (thiếu Secret thì điều kiện này False). <code>describe httproute</code>: phần Parents có <code>Accepted=True</code> và <code>ResolvedRefs=True</code>. Tên cột và dòng có thể khác nhẹ tuỳ phiên bản kubectl và controller. <strong>Đạt khi:</strong> Gateway Accepted và Programmed, route Accepted và ResolvedRefs đều True; nếu không, đọc <em>lý do</em> ở mục 4 để sửa.</p></div>
<p>Bộ chấm tự viết <code>10-gateway-de-thi.mjs</code> đọc hai tệp YAML bằng js-yaml (không cần cụm) — một lần với lời giải đúng, một lần với bài quên <code>certificateRefs</code> và <code>parentRefs</code> (hai chỗ hay quên nhất):</p>
<div class="out">Bộ chấm TỰ VIẾT cho tác vụ 2 (không phải bộ chấm của kỳ thi thật; chỉ đọc YAML, không cần cụm).
== Chấm: lời giải (de-thi/gateway.yaml + httproute.yaml)
  ĐẠT  Gateway labflow-gw ở namespace labflow, gatewayClassName=eg
  ĐẠT  listener HTTPS cổng 443, hostname labflow.example
  ĐẠT  tls.certificateRefs → Secret labflow-tls
  ĐẠT  HTTPRoute: parentRefs → labflow-gw (sectionName khớp tên listener)
  ĐẠT  HTTPRoute: hostnames chứa labflow.example
  ĐẠT  /api (PathPrefix) → labflow-api:3000
  ĐẠT  / (PathPrefix) → labflow-web:8080
  Điểm: 7/7
== Chấm: bài làm sai (quên certificateRefs và parentRefs)
  ĐẠT  Gateway labflow-gw ở namespace labflow, gatewayClassName=eg
  ĐẠT  listener HTTPS cổng 443, hostname labflow.example
  TRƯỢT tls.certificateRefs → Secret labflow-tls
  TRƯỢT HTTPRoute: parentRefs → labflow-gw (sectionName khớp tên listener)
  ĐẠT  HTTPRoute: hostnames chứa labflow.example
  ĐẠT  /api (PathPrefix) → labflow-api:3000
  ĐẠT  / (PathPrefix) → labflow-web:8080
  Điểm: 5/7</div>
<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern/fresher] "Tôi tạo Ingress rồi nhưng truy cập không được. Bạn kiểm gì?"</strong><br><em>Trả lời mẫu:</em> Ingress chỉ là tờ khai, phải có controller chạy trong cụm. Tôi xem có controller không (<code>kubectl get pods -A</code>), xem <code>kubectl get ingressclass</code> và so với <code>spec.ingressClassName</code>, rồi <code>describe ingress</code> xem Events, và kiểm Service có endpoint không (bài 6.4).<br><em>Đào sâu:</em> "Vì sao gõ sai tên lớp mà API không báo lỗi?" — vì <code>ingressClassName</code> chỉ là một tham chiếu tên, không bị kiểm tồn tại lúc tạo; không controller nào nhận.<br><em>Lỗi hay gặp:</em> nói "Ingress tự mở cổng 80" hoặc đổ lỗi cho DNS khi chưa kiểm controller.</li>
<li><strong>[Fresher → 1–2 năm] "Ingress và Gateway API khác nhau ở đâu, vì sao dự án khuyên chuyển?"</strong><br><em>Trả lời mẫu:</em> Ingress đã đóng băng và tính năng nâng cao nằm trong annotation riêng của từng controller; Gateway API là CRD cài thêm, chia vai (GatewayClass, Gateway, HTTPRoute), có trường chuẩn cho khớp header, chia tỷ lệ, và có status với lý do rõ ràng.<br><em>Đào sâu:</em> "Ai sở hữu cái gì, và ReferenceGrant để làm gì?" — đội nền tảng giữ Gateway; đội ứng dụng giữ HTTPRoute; ReferenceGrant cho phép route tham chiếu Service ở namespace khác một cách tường minh.<br><em>Lỗi hay gặp:</em> nói "Ingress sắp bị xoá khỏi Kubernetes" — tài liệu ghi dự án chưa có kế hoạch gỡ, chỉ là đóng băng.</li>
<li><strong>[1–2 năm] "Pod của controller Pending với 'didn't have free ports'. Nguyên nhân và cách xử lý?"</strong><br><em>Trả lời mẫu:</em> controller đòi <code>hostPort</code> (hoặc <code>hostNetwork</code>) mà node đã có pod khác giữ cổng đó; bộ lập lịch coi cổng là tài nguyên. Tôi tìm ai giữ cổng (jsonpath ở mục 6), rồi đổi cách ra mặt (LoadBalancer/NodePort) hoặc đặt hai controller lên hai nhóm node khác nhau.<br><em>Đào sâu:</em> "Nếu cổng bị một nginx cài thẳng trên node giữ thì sao?" — bộ lập lịch không thấy tiến trình ngoài cụm; pod hostNetwork sẽ CrashLoopBackOff vì bind lỗi, phải kiểm bằng <code>ss</code> trên node.<br><em>Lỗi hay gặp:</em> xoá pod hoặc khởi động lại node mà không tìm ai giữ cổng.</li>
<li><strong>[3+ năm] "Cụm của khách đang chạy ingress-nginx và đã qua tháng 03/2026. Kế hoạch của bạn?"</strong><br><em>Trả lời mẫu:</em> kiểm kê bằng lệnh chính thức; chọn controller đích (Gateway API hoặc một Ingress controller còn bảo trì) và thử trên staging; chạy song song controller mới bên cạnh với lớp riêng và địa chỉ riêng; liệt kê mọi annotation đang dùng, rồi chạy <code>ingress2gateway print --providers=ingress-nginx</code> để sinh Gateway/HTTPRoute <em>nháp</em>, đọc các cảnh báo về trường hay annotation không chuyển được và sửa tay phần đó; chuyển dần lưu lượng (đổi DNS theo từng host), theo dõi 5xx; cuối cùng gỡ controller cũ nhưng giữ CRD/manifest sao lưu. Trong lúc chờ: tắt tính năng không cần như webhook/snippets theo khuyến cáo bảo mật.<br><em>Đào sâu:</em> "Annotation riêng của ingress-nginx chuyển sang đâu?" — phần lớn không có tương đương chuẩn. Tôi liệt kê chúng trước (<code>kubectl get ingress -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"&#92;t"}{.metadata.annotations}{"&#92;n"}{end}' | grep nginx.ingress.kubernetes.io</code>), rồi chạy <code>ingress2gateway</code> — công cụ do dự án Gateway API (kubernetes-sigs) duy trì: nó đọc Ingress và in ra Gateway/HTTPRoute kèm cảnh báo về trường chưa dịch được. Đây là công cụ <em>hỗ trợ</em>, không phải chuyển tự động: README của nó nói annotation riêng của nhà cung cấp có thể vẫn chưa được hỗ trợ và công cụ không nhằm sao chép annotation sang Gateway API; kết quả phải được người đọc, sửa tay và thử trên staging.<br><em>Lỗi hay gặp:</em> đổi DNS một lần cho mọi host, hoặc nghĩ "bản đang chạy vẫn chạy nên không vội".</li>
</ol>
<h3>15. Kiến thức liên quan</h3>
<ul>
<li>Mạng của cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1 mô hình mạng và kube-proxy</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2 CNI và NetworkPolicy</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3 CoreDNS</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4 Service và EndpointSlice</a>; lab và quiz của chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-6-lab">6.6</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">6.7</a>.</li>
<li>Cài add-on bằng Helm/Kustomize phía quản trị: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>; webhook admission và <code>failurePolicy</code>: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>; chia cụm cho nhiều đội (NetworkPolicy chặn mặc định phải cho phép controller vào): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>.</li>
<li>Quyền tạo Ingress/Gateway và đọc Secret của controller: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 RBAC</a>; chứng chỉ có hạn: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Khi cổng vào hỏng cả cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a>.</li>
<li>Reverse proxy tự dựng: <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">nginx 3.1 — proxy_pass</a>; tầng nào sai khi gỡ lỗi: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi 6.1</a>. Cách viết Ingress/Gateway cho ứng dụng: bài 3.3 và 3.4 của khoá <a href="/courses/kubernetes">kubernetes</a> (đang soạn). Bảo mật cụm sâu hơn: <a href="/courses/cloud-container-security">cloud-container-security</a>.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-6-5-ingress-gateway-van-hanh/01-ingressclass-chon.mjs</code> và <code>02-gateway-gan-route.mjs</code>. Với <code>labflow-go-sai</code> và <code>other/lac-ns</code>, nói bằng một câu vì sao không ai nhận.</li>
<li>Sửa <code>cum-ingress.yaml</code>: đổi <code>ingressClassName: publik</code> thành <code>public</code>; chạy lại 01 và xem Ingress đó đã có chủ chưa.</li>
<li>Sửa <code>cum-gateway.yaml</code>: thêm <code>labels: { team: labflow }</code> cho namespace <code>other</code>; chạy lại 02 và xem <code>other/lac-ns</code>.</li>
<li>Chạy <code>03-cong-80-443.mjs</code>; trong <code>cum-cong.yaml</code> xoá hai dòng <code>hostNetwork: true</code> và <code>ports</code> của pod <code>edge-b-w2</code> (hoặc đổi sang cổng khác), rồi chạy lại: w2 còn xung đột không?</li>
<li>Trên cụm của bạn, làm trọn mục 12 (bước 1–5) và ghi kết quả "ai giữ 80/443" theo mục 6.</li>
<li>(Tuỳ chọn) Hoàn tác các chỗ sửa ở bước 2–4.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2, <code>labflow-go-sai</code> hiện đã vào lớp <code>public</code>; sau bước 3, <code>other/lac-ns</code> có <code>Accepted=True</code>; sau bước 4, hai dòng w2 hết chữ XUNG ĐỘT (nginx ngoài cụm còn lại một mình); và trên cụm thật, HTTPRoute <code>backend</code> ở bước 4 của mục 12 có cả hai điều kiện True.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ingress controller (bộ điều khiển cổng vào)</span><span class="v">Chương trình proxy chạy trong pod, đọc Ingress và chuyển request; Kubernetes không kèm sẵn.</span></div>
  <div class="kv"><span class="k">IngressClass (lớp Ingress)</span><span class="v">Đối tượng cấp cụm ghi controller nào phụ trách; một lớp có thể được đánh dấu mặc định.</span></div>
  <div class="kv"><span class="k">GatewayClass / Gateway / HTTPRoute</span><span class="v">Ba loại của Gateway API: loại cổng, một cổng cụ thể, và tuyến tên miền + đường dẫn tới Service.</span></div>
  <div class="kv"><span class="k">allowedRoutes (route được phép gắn)</span><span class="v">Trường của listener quyết định namespace nào được gắn route; mặc định chỉ cùng namespace.</span></div>
  <div class="kv"><span class="k">ReferenceGrant (giấy phép tham chiếu)</span><span class="v">Đối tượng ở namespace đích cho phép nguồn cụ thể tham chiếu Service của nó.</span></div>
  <div class="kv"><span class="k">CRD (định nghĩa tài nguyên tuỳ biến)</span><span class="v">Cách thêm loại đối tượng mới vào API; Gateway API là một bộ CRD cài thêm.</span></div>
  <div class="kv"><span class="k">hostPort / hostNetwork</span><span class="v">Hai cách pod dùng cổng của node trực tiếp; cổng đó chỉ có một chủ trên mỗi node.</span></div>
  <div class="kv"><span class="k">Helm release (lần cài có tên)</span><span class="v">Một lần cài chart với tên và tham số; nâng cấp và quay lui theo release, nhưng không động tới CRD.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Ingress và Gateway chỉ là tờ khai; <strong>controller</strong> mới mở cổng và chuyển request, và Kubernetes không kèm sẵn controller nào.</li>
<li>IngressClass (<code>spec.controller</code>) và GatewayClass (<code>spec.controllerName</code>) cho biết controller nào nhận việc; chỉ nên có một IngressClass mặc định, gõ sai tên lớp thì im lặng không ai nhận.</li>
<li>Năm 2026: API Ingress đóng băng, Ingress NGINX ngừng bảo trì từ tháng 03/2026 (sau CVE-2025-1974 hồi 03/2025), và dự án khuyên dùng Gateway API — bộ CRD cài thêm, chia vai, có status với lý do rõ ràng.</li>
<li>Cài controller là một chuỗi có thứ tự (CRD → helm install ghim phiên bản → lớp → Gateway/route thử → ghi sổ kiểm kê); Helm không nâng cấp hay xoá CRD.</li>
<li>Cổng 80/443 chỉ có một chủ trên mỗi máy: LoadBalancer, NodePort, hostPort hoặc hostNetwork — tìm bằng jsonpath, <code>ss</code> và luật iptables trên node, vì bộ lập lịch không thấy tiến trình ngoài cụm.</li>
<li>Với một VPS + nginx như cuongthai.com, một "lễ tân" tự cấu hình bằng tay là đủ; controller đáng dùng khi nhiều đội cùng sửa tuyến và cần chia quyền.</li>
</ul>
<h3>📌 Nguồn học</h3>
<div class="lc-group"><a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ingress (kubernetes.io)</span><span class="lc-sub">IngressClass, lớp mặc định, pathType, và ghi chú API Ingress đã đóng băng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Ingress Controllers (kubernetes.io)</span><span class="lc-sub">Danh sách controller, cách dùng nhiều controller bằng lớp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Gateway API (kubernetes.io)</span><span class="lc-sub">Mô hình tài nguyên, GatewayClass/Gateway/HTTPRoute, allowedRoutes mặc định, chuyển từ Ingress.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/guides/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Getting started with Gateway API (gateway-api.sigs.k8s.io)</span><span class="lc-sub">Cài CRD kênh standard/experimental, các hướng dẫn và hướng dẫn chuyển từ Ingress.</span></span>
</a>
<a class="link-card" href="https://gateway.envoyproxy.io/docs/tasks/quickstart/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Envoy Gateway Quickstart</span><span class="lc-sub">Chuỗi lệnh helm install và quickstart mà bài dùng làm ví dụ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Ingress NGINX Retirement (kubernetes.io blog)</span><span class="lc-sub">Thông báo 11/11/2025: lý do, mốc 03/2026 và lệnh kiểm kê.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/03/24/ingress-nginx-cve-2025-1974/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Ingress-nginx CVE-2025-1974 (kubernetes.io blog)</span><span class="lc-sub">Bài 24/03/2025 về lỗ hổng 9,8 CVSS, bản vá và cách giảm nhẹ.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions</span><span class="lc-sub">Vì sao Helm không nâng cấp/xoá CRD và cách các chart xử lý.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/docs/user/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">kind — Ingress</span><span class="lc-sub">Cách kind xử lý Ingress và LoadBalancer cho cụm học.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/ingress2gateway" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">ingress2gateway (kubernetes-sigs)</span><span class="lc-sub">Công cụ hỗ trợ chuyển Ingress sang Gateway API: cài đặt, lệnh <code>print</code>, danh sách provider và giới hạn.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật để đọc cách cụm hỏng.</span></span>
</a></div>
</div>
`,
    },
    {
      title: "6.6 — 🧪 Lab 6: The network dossier of the LabFlow cluster + 🛠 Project milestone 6|||6.6 — 🧪 Lab 6: Hồ sơ mạng của cụm LabFlow + 🛠 Mốc dự án 6",
      slug: "cka-6-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 6: chạy bộ kiểm chéo 14 phép trên hồ sơ mạng của cụm LabFlow (dải địa chỉ, CNI, CoreDNS, Service, NetworkPolicy, cổng vào), tìm 14 lỗi trong bản hỏng, đọc ma trận ai gọi được ai, kiểm mạng từng tầng bằng bảy phép thử, rồi làm Mốc dự án 6 trên ba máy ảo: phá DNS và cứu, chặn mặc định bằng NetworkPolicy mà DNS vẫn sống.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Lab + Project milestone 6</span>
<h2>The network dossier of the LabFlow cluster: fourteen cross-checks, reading the NetworkPolicy matrix, testing the network layer by layer with seven probes, then breaking DNS on purpose and rescuing it on three virtual machines — Project milestone 6</h2>
<p class="lead">The five lessons of chapter 6 taught the pieces: the pod network model and kube-proxy (6.1), choosing and operating a CNI (6.2), CoreDNS (6.3), Services from the admin side (6.4), the Ingress/Gateway entry point (6.5). This lab joins them into ONE acceptance session: you run a fourteen-check cross-checker over the cluster's "network dossier" kept in Git, find the fourteen faults in the broken copy, read the "who can call whom" matrix, then work for real on three virtual machines — seven probes from the bottom up, switching CoreDNS off on purpose to see the "signature" of a broken layer, and default-deny with NetworkPolicy while DNS stays alive. That is Project milestone 6 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-6-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-6-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 6: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a> (one IP per pod, no NAT between pods; the CNI hands out IPs; a Service is a virtual address made of kube-proxy rules), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">lesson 6.2</a> (the CNI's IP range must match kubeadm's pod range; a NetworkPolicy only works when the CNI enforces it), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">lesson 6.3</a> (the Corefile, clusterDNS, forward loops, blocking egress means opening port 53), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">lesson 6.4</a> (a Service with no endpoints: selector, readiness, ports), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">lesson 6.5</a> (the controller is the thing that holds ports 80/443; the IngressClass and the TLS Secret must really exist). The lab does not teach them again — it makes you use all five at once.</p></div>

<h3>1. The brief: a cluster network hand-over ticket</h3>
<p><strong>Illustrative scenario (not a real event):</strong> a mentor on a customer project that hosts its own Kubernetes gives a DevOps intern a first-week ticket: "The lab cluster goes to the API team soon. I do not accept 'I saw the pods running'. You hand in two things: a network dossier in Git that has passed cross-checking; and proof from real work — the network works layer by layer, you deliberately broke one layer and rescued it, and default-deny is on while DNS still runs." This is the real kind of work for a newcomer: nobody asks you to design a cluster network from scratch, but everybody will ask "how is this cluster's network configured, and where is the evidence?"</p>
<p>Analogy: our building has pipes between rooms (the CNI), an internal switchboard that forwards calls (Services and kube-proxy), a phone book (CoreDNS), a main door (the Ingress controller) and "this person only" signs (NetworkPolicy). The lab is the acceptance walk-through: do the pipes connect to the right room numbers, is the switchboard number written correctly in the phone book, does the main door have exactly one guard, do the "no entry" signs stop the right people without blocking the phone book itself.</p>
<h3>✅ Required</h3>
<ol><li>Run <code>01-kiem-mang.mjs</code> on <code>tot/</code> (0 faults) and on <code>hong/</code> (14 faults); for EVERY ✗ line write one sentence "symptom if this dossier were trusted" and one sentence "where to fix".</li><li>Run <code>02-ma-tran.mjs</code> on both directories and explain in words why the line <code>tam/probe → labflow/api:3000</code> is BLOCKED in <code>tot/</code> but ALLOWED in <code>hong/</code>.</li><li>Run <code>03-cidr.mjs</code> and <code>04-chan-doan-tang.mjs</code>; for three of the eight scenarios, say which command you type FIRST and why not another one before it.</li><li>Do the two CKA-style tasks (section 11) in the suggested time, then grade them with <code>07-cham-de.mjs</code>.</li><li>On your three virtual machines do G1–G4 (section 9) and keep the output as evidence.</li><li>Do Project milestone 6 (the 🛠 part below) and run <code>06-cham-moc6.mjs</code> on your own dossier.</li></ol>

<h3>2. What the network dossier is, and why cross-check it</h3>
<p>The "dossier" here is ten files side by side in Git, describing everything that decides which pod can call which pod, by name or by number, and who gets in from outside. Each file can be valid syntax while the set is still wrong — because faults usually live where two files fail to agree:</p>
<div class="kv-grid"><div class="kv"><span class="k">kubeadm.yaml (kubeadm configuration)</span><span class="v">pod range, Service range, cluster domain; the accompanying kube-proxy and kubelet configuration (clusterDNS, clusterDomain, resolvConf)</span></div><div class="kv"><span class="k">so-do-mang.yaml (network map — a file of our own)</span><span class="v">node network, per-node podCIDR, the register of TLS Secrets — filled in from commands on the real cluster</span></div><div class="kv"><span class="k">cni.yaml (the CNI)</span><span class="v">the IP range the CNI hands out (Calico: the IPPool inside Installation)</span></div><div class="kv"><span class="k">Corefile + resolv-thuong-nguon.conf</span><span class="v">CoreDNS configuration and the upstream phone book it forwards to</span></div><div class="kv"><span class="k">workload.yaml, dich-vu.yaml</span><span class="v">namespaces, Deployments, Services (kube-dns included)</span></div><div class="kv"><span class="k">netpol.yaml (NetworkPolicy)</span><span class="v">default-deny and the paths that are opened</span></div><div class="kv"><span class="k">edge.yaml (the entry point)</span><span class="v">IngressClass, Ingress, the DaemonSet that holds ports 80/443</span></div><div class="kv"><span class="k">luong-ky-vong.yaml (the flow contract)</span><span class="v">which flows MUST work, which flows MUST be blocked</span></div></div>
<table><thead><tr><th>Lesson</th><th>What was taught</th><th>Check in this lab</th></tr></thead><tbody>
<tr><td>6.1</td><td>three kinds of address; the node's podCIDR; kube-proxy has three modes</td><td>R01 (ranges do not overlap), R02 (per-node podCIDR), R03 (kube-proxy)</td></tr>
<tr><td>6.2</td><td>the CNI range matches kubeadm; NetworkPolicy needs an enforcing CNI</td><td>R04, R05, R14 (flow contract)</td></tr>
<tr><td>6.3</td><td>the 10th address of the Service range; the Corefile; loops; blocking egress means opening 53</td><td>R06, R07, R08, R09</td></tr>
<tr><td>6.4</td><td>a Service needs pods matching the selector, the right target port, readiness</td><td>R10, R11</td></tr>
<tr><td>6.5</td><td>IngressClass, TLS Secret, one owner for ports 80/443</td><td>R12, R13</td></tr>
</tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check the good dossier</span><span class="lz-d">01 on tot/: 14 checks, 0 faults</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the faults in the broken one</span><span class="lz-d">01 on hong/: 14 faults — you write the symptom and the fix</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read the matrix, read the addresses</span><span class="lz-d">02 shows who can call whom; 03 shows the three ranges and the ranges that often collide</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Test layer by layer</span><span class="lz-d">04 infers the first suspect layer from seven probes</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Do it for real on three VMs</span><span class="lz-d">G1 map · G2 seven probes · G3 break DNS · G4 default-deny</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Hand in milestone 6</span><span class="lz-d">06 grades the dossier; the score is a real measurement</span></div></div>
<p>Two notes before you run anything. First, every check names its source: <strong>[6.x]</strong> means the rule lives in that lesson of chapter 6; <strong>[quy ước đội]</strong> (team convention) means the rule is set by this lab (R11: a Service-backed application pod must have a readinessProbe pointing at a declared port — the real CoreDNS probes port 8181, which is not listed under <code>ports</code>, so this rule only applies to application namespaces). Second, check 01 is a <em>static check on files</em>: it does not tell you how the running cluster behaves (section 13 says exactly what it catches and misses). The <code>hong/</code> dossier is built from <code>tot/</code> by <code>00-dung-ho-so.mjs</code> using 14 faults — the list of faults sits in <code>lib.mjs</code> (the <code>PHA</code> section): <strong>do not open it before you try to find them yourself</strong>.</p>
<div class="out">Dựng hong/ từ tot/ (tot/ giữ nguyên):
  kubeadm.yaml                 tot  20 dòng · hong  20 dòng · KHÁC
  so-do-mang.yaml              tot  10 dòng · hong  10 dòng · KHÁC
  cni.yaml                     tot  14 dòng · hong   9 dòng · KHÁC
  Corefile                     tot  18 dòng · hong  18 dòng · KHÁC
  resolv-thuong-nguon.conf     tot   4 dòng · hong   4 dòng · KHÁC
  workload.yaml                tot  92 dòng · hong  92 dòng · KHÁC
  dich-vu.yaml                 tot  32 dòng · hong  32 dòng · KHÁC
  netpol.yaml                  tot  94 dòng · hong  92 dòng · KHÁC
  edge.yaml                    tot  39 dòng · hong  53 dòng · KHÁC
  luong-ky-vong.yaml           tot  10 dòng · hong  10 dòng · giống nhau
9/10 tệp bị sửa; tổng 14 chỗ phá, mỗi chỗ có một phép kiểm R01–R14 bắt được.</div>

<h3>3. Starter code 1 — 01-kiem-mang.mjs: fourteen cross-checks</h3>
<p>Here are two of the fourteen checks (full code in <code>chay/cka-6-6-lab/01-kiem-mang.mjs</code>). R06 ties together three places that must say the same number: the 10th address of the Service range, the kubelet's <code>clusterDNS</code>, and the <code>clusterIP</code> of the kube-dns Service. R09 asks the NetworkPolicy evaluator: for each pod and each protocol (UDP and TCP), can it reach kube-dns on port 53:</p>
<pre><code class="language-javascript">const dnsSvc = h.svc.find((s) =&gt; s.metadata.name === 'kube-dns' &amp;&amp; s.metadata.namespace === 'kube-system');
phep('R06', '6.3', 'kubelet.clusterDNS = địa chỉ thứ 10 của dải Service = clusterIP của Service kube-dns', () =&gt; {
  const l = []; const mong = thu(ss, 10); const kl = h.kl.clusterDNS?.[0];
  if (kl !== mong) l.push(&#96;kubelet.clusterDNS = &#36;{kl}, nhưng địa chỉ thứ 10 của &#36;{ss.s} là &#36;{mong}&#96;);
  if (!dnsSvc) l.push('không có Service kube-dns trong dich-vu.yaml');
  else { if (dnsSvc.spec.clusterIP !== kl) l.push(&#96;Service kube-dns có clusterIP &#36;{dnsSvc.spec.clusterIP} ≠ kubelet.clusterDNS &#36;{kl} — pod gõ vào số không có ai trực&#96;); if (!chua(ss, dnsSvc.spec.clusterIP)) l.push(&#96;clusterIP &#36;{dnsSvc.spec.clusterIP} nằm ngoài dải Service&#96;); }
  return l;
});
const cf = docCorefile(h.corefile);</code></pre>
<pre><code class="language-javascript">const pods = podCuaWorkload(h);
phep('R09', '6.3', 'đã chặn egress mặc định thì mọi pod trong vùng đó vẫn hỏi được kube-dns qua UDP và TCP 53', () =&gt; {
  const l = []; const dns = timPod(h, 'kube-system/coredns'); const hong = [];
  for (const p of pods.filter((x) =&gt; x.ns !== 'kube-system')) for (const gt of ['UDP', 'TCP']) { const r = chieu(h, 'egress', p, dns, gt, 53); if (!r.cho) hong.push(&#96;&#36;{p.ten}/&#36;{gt}&#96;); }
  if (hong.length) l.push(&#96;egress tới kube-dns:53 bị chặn: &#36;{hong.join(', ')}&#96;);
  return l;
});</code></pre>
<p>Run it on the good dossier. The first line says plainly that this is a SIMULATION: no real kubeadm, CNI or CoreDNS reads these files; the NetworkPolicy rules follow the kubernetes.io <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">network-policies</a> page; the simulator SKIPS <code>ipBlock</code>, <code>endPort</code>, named ports, <code>matchExpressions</code> and the policy CRDs of Calico/Cilium:</p>
<pre><code class="language-bash">node chay/cka-6-6-lab/01-kiem-mang.mjs chay/cka-6-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/CNI/CoreDNS thật) — kiểm chéo hồ sơ mạng: tot/ (10 tệp: kubeadm, so-do-mang, cni, Corefile, resolv-thuong-nguon, workload, dich-vu, netpol, edge, luong-ky-vong)
✓ R01 [6.1] dải pod, dải Service, mạng node đôi một không chồng nhau
✓ R02 [6.1] podCIDR của từng node nằm trong podSubnet và đôi một rời nhau
✓ R03 [6.1] kube-proxy: mode hợp lệ, clusterCIDR (nếu đặt) = podSubnet
✓ R04 [6.2] dải IP của CNI nằm trong podSubnet của kubeadm
✓ R05 [6.2] có NetworkPolicy thì CNI phải thực sự thực thi nó
✓ R06 [6.3] kubelet.clusterDNS = địa chỉ thứ 10 của dải Service = clusterIP của Service kube-dns
✓ R07 [6.3] Corefile hợp lệ và có vùng kubernetes đúng dnsDomain; kubelet.clusterDomain = dnsDomain
✓ R08 [6.3] forward không quay về chính mình: danh bạ thượng nguồn không có nameserver loopback / dải Service
✓ R09 [6.3] đã chặn egress mặc định thì mọi pod trong vùng đó vẫn hỏi được kube-dns qua UDP và TCP 53
✓ R10 [6.4] mỗi Service có pod khớp selector và targetPort trỏ vào cổng container có thật
✓ R11 [quy ước đội] pod ứng dụng sau Service có readinessProbe và cổng probe là cổng đã khai
✓ R12 [6.5] Ingress: IngressClass, Service/cổng backend và Secret TLS đều có thật
✓ R13 [6.5] không hai workload nào cùng đòi một hostPort (cổng 80/443 chỉ có một chủ)
✓ R14 [6.2] bảng luồng mong đợi (7 dòng) khớp bộ đánh giá NetworkPolicy
→ 0 lỗi / 14 phép kiểm</div>
<p>All fourteen ✓ means: the files agree with each other under the rules the checker knows. It does <em>not</em> mean the cluster's network works — section 13 explains that gap, and G1–G4 are where you measure it on a real cluster.</p>

<h3>4. Fault-reading exercise: the fourteen faults of the hong/ dossier</h3>
<pre><code class="language-bash">node chay/cka-6-6-lab/01-kiem-mang.mjs chay/cka-6-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/CNI/CoreDNS thật) — kiểm chéo hồ sơ mạng: hong/ (10 tệp: kubeadm, so-do-mang, cni, Corefile, resolv-thuong-nguon, workload, dich-vu, netpol, edge, luong-ky-vong)
✗ R01 [6.1] dải pod, dải Service, mạng node đôi một không chồng nhau ← podSubnet 10.244.0.0/16 chồng mạng node 10.244.5.0/24
✗ R02 [6.1] podCIDR của từng node nằm trong podSubnet và đôi một rời nhau ← w1 và w2 cùng đè lên nhau (10.244.1.0/24 / 10.244.1.0/24)
✗ R03 [6.1] kube-proxy: mode hợp lệ, clusterCIDR (nếu đặt) = podSubnet ← mode "ipvz" không có trong {"", iptables, ipvs, nftables} — kube-proxy sẽ không khởi động đúng
✗ R04 [6.2] dải IP của CNI nằm trong podSubnet của kubeadm ← pool 192.168.0.0/16 (flannel) nằm ngoài podSubnet 10.244.0.0/16
✗ R05 [6.2] có NetworkPolicy thì CNI phải thực sự thực thi nó ← 8 NetworkPolicy nhưng CNI là flannel — API vẫn nhận, không ai chặn gì (bài 6.2)
✗ R06 [6.3] kubelet.clusterDNS = địa chỉ thứ 10 của dải Service = clusterIP của Service kube-dns ← kubelet.clusterDNS = 10.96.0.53, nhưng địa chỉ thứ 10 của 10.96.0.0/12 là 10.96.0.10 | Service kube-dns có clusterIP 10.96.0.10 ≠ kubelet.clusterDNS 10.96.0.53 — pod gõ vào số không có ai trực
✗ R07 [6.3] Corefile hợp lệ và có vùng kubernetes đúng dnsDomain; kubelet.clusterDomain = dnsDomain ← plugin kubernetes chỉ phụ trách [cluster.internal in-addr.arpa ip6.arpa], không có "cluster.local" — pod hỏi api.labflow.svc.cluster.local sẽ nhận NXDOMAIN
✗ R08 [6.3] forward không quay về chính mình: danh bạ thượng nguồn không có nameserver loopback / dải Service ← forward . /etc/resolv.conf → nameserver 127.0.0.53 là loopback: CoreDNS hỏi lại chính nó (loop)
✗ R09 [6.3] đã chặn egress mặc định thì mọi pod trong vùng đó vẫn hỏi được kube-dns qua UDP và TCP 53 ← egress tới kube-dns:53 bị chặn: labflow/web/UDP, labflow/web/TCP, labflow/api/UDP, labflow/api/TCP
✗ R10 [6.4] mỗi Service có pod khớp selector và targetPort trỏ vào cổng container có thật ← labflow/api: targetPort 3001/TCP không trùng cổng container nào (http=3000)
✗ R11 [quy ước đội] pod ứng dụng sau Service có readinessProbe và cổng probe là cổng đã khai ← labflow/api: readinessProbe nhắm cổng 3001 nhưng container chỉ khai 3000 — pod sẽ không bao giờ Ready
✗ R12 [6.5] Ingress: IngressClass, Service/cổng backend và Secret TLS đều có thật ← labflow/labflow: Secret TLS "labflow-tls-v2" không có trong sổ tlsSecrets của vùng tên labflow
✗ R13 [6.5] không hai workload nào cùng đòi một hostPort (cổng 80/443 chỉ có một chủ) ← hostPort TCP/80 bị đòi bởi edge/edge-controller và edge/old-ingress — pod thứ hai sẽ Pending hoặc tranh cổng
✗ R14 [6.2] bảng luồng mong đợi (7 dòng) khớp bộ đánh giá NetworkPolicy ← tam/probe → labflow/api:3000: mong CHAN, bộ đánh giá ra CHO
→ 14 lỗi / 14 phép kiểm</div>
<p><strong>Your job:</strong> for each ✗ line, write two sentences in your README — (1) "if we trusted this dossier, what would happen on the cluster?" and (2) "which file and which line do I fix?". Do not look at the solution first; if you are stuck, use the three-level hints in section 10. Three pairs deserve a careful read because the symptom is the same while the cause differs: R10 and R11 both leave the Service of <code>labflow/api</code> with nobody to answer, but one is wrong in the Service (target port) and the other in the Deployment (probe port) — fixing one is not enough; R04 and R05 both live in <code>cni.yaml</code> but one is a wrong range and the other is a CNI that does not enforce policy; R06, R07 and R08 all produce "the pod cannot find the name" but are three quite different spots (a number, a domain, a loop).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating every ✗ line as equally heavy.</strong> Some lines stop the cluster from being built (R03: a <code>mode</code> value that does not exist), some make the network wrong quietly (R01, R02: overlapping ranges), some stop names from resolving (R06–R08), some let a flow through that should not pass (R14). R14 is dangerous in its own way: <em>there is no symptom at all</em> — the application runs normally, the security boundary is simply gone. Rank by "quiet damage" first and "loud damage" second, and explain your order in the README.</p></div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Boundary lost, nobody complains</span><span class="lz-v">R14 a forbidden flow works again · R05 NetworkPolicy exists but the CNI does not enforce it — fix NOW, because the application keeps "working fine"</span></div><div class="lz-layer"><span class="lz-k">Wrong network, hard to predict</span><span class="lz-v">R01 overlapping ranges · R02 overlapping podCIDR · R04 CNI range outside the kubeadm range — a pod can get an IP that collides with another machine's path</span></div><div class="lz-layer"><span class="lz-k">Names do not resolve</span><span class="lz-v">R06 wrong clusterDNS number · R07 wrong domain · R08 loop · R09 egress blocked and 53 forgotten</span></div><div class="lz-layer"><span class="lz-k">A Service nobody answers</span><span class="lz-v">R10 target port · R11 probe port · R12 Ingress points at a Secret that does not exist</span></div><div class="lz-layer"><span class="lz-k">Does not start / fights over a port</span><span class="lz-v">R03 unknown kube-proxy mode · R13 two workloads want hostPort 80</span></div></div>

<h3>5. Starter code 2 — 02-ma-tran.mjs: seeing NetworkPolicy as a table</h3>
<p>Check R14 only says "how many rows differ". Program 02 prints the whole matrix, with the reason at BOTH ends: the egress rule at the source and the ingress rule at the destination — because a connection passes only when <em>both</em> ends allow it (per the network-policies page: the egress policy on the source pod and the ingress policy on the destination pod must both allow the connection). This is the core of the evaluator:</p>
<pre><code class="language-javascript">export function chieu(h, huong, pod, doiTac, giaoThuc, cong) {
  const nsl = nsNhan(h); const loai = huong === 'egress' ? 'Egress' : 'Ingress';
  const chon = h.np.filter((n) =&gt; n.metadata.namespace === pod.ns &amp;&amp; sel(n.spec.podSelector, pod.nhan)
    &amp;&amp; (n.spec.policyTypes ?? ['Ingress']).includes(loai));
  if (!chon.length) return { cho: true, vi: &#96;không policy &#36;{loai} nào chọn &#36;{pod.ten} ⇒ mở&#96; };
  for (const n of chon) for (const r of (huong === 'egress' ? n.spec.egress : n.spec.ingress) ?? []) {
    const ds = huong === 'egress' ? r.to : r.from;
    const tham = !ds || ds.length === 0 || ds.some((pt) =&gt; khopPhanTu(pt, doiTac, n.metadata.namespace, nsl));
    if (tham &amp;&amp; khopCong(r.ports, giaoThuc, cong)) return { cho: true, vi: &#96;&#36;{n.metadata.name} cho &#36;{loai.toLowerCase()}&#96; };
  }
  return { cho: false, vi: &#96;&#36;{chon.map((n) =&gt; n.metadata.name).join(', ')} chọn &#36;{pod.ten} nhưng không luật nào khớp&#96; };
}</code></pre>
<p>The matrix for the good dossier. Read the "egress · ingress" column: <code>mở</code> (open) means NO policy selects that pod for that direction (the pod is not isolated, so it goes freely); <code>CHẶN</code> (blocked) means a policy selects the pod but no rule matches:</p>
<div class="out">MÔ PHỎNG (không phải CNI thật) — ma trận NetworkPolicy của tot/ (8 policy, 6 workload)
từ                     đến                  kết quả egress ở nguồn · ingress ở đích
edge/edge-controller   labflow/web:8080     CHO     mở · web-ingress cho
edge/edge-controller   labflow/api:3000     CHẶN    mở · CHẶN
edge/edge-controller   data/db:5432         CHẶN    mở · CHẶN
labflow/web            labflow/api:3000     CHO     web-egress cho · api-ingress cho
labflow/web            data/db:5432         CHẶN    CHẶN · CHẶN
labflow/api            labflow/web:8080     CHẶN    CHẶN · CHẶN
labflow/api            data/db:5432         CHO     api-egress cho · db-ingress cho
data/db                labflow/web:8080     CHẶN    mở · CHẶN
data/db                labflow/api:3000     CHẶN    mở · CHẶN
tam/probe              labflow/web:8080     CHẶN    mở · CHẶN
tam/probe              labflow/api:3000     CHẶN    mở · CHẶN
tam/probe              data/db:5432         CHẶN    mở · CHẶN
→ 0 dòng lệch hợp đồng luong-ky-vong.yaml</div>
<p>Read the line <code>labflow/web → data/db:5432</code>: BLOCKED at BOTH ends (web has no egress rule to db, db has no ingress rule from web). That is <em>defence in depth</em> — and also a trap when you write an exercise: fix only one end and the other end hides the fault. Now look at the deviating line of <code>hong/</code>:</p>
<div class="out">tam/probe              labflow/api:3000     CHO     mở · api-ingress cho  ← LỆCH hợp đồng (mong chan)</div>
<p>The fault is in <code>api-ingress</code>: <code>from</code> is now only <code>namespaceSelector: {}</code>. An empty selector matches EVERY pod in EVERY namespace, so any pod anywhere can reach <code>api</code>. So R14 is an "empty selector matches everything" fault, not an AND/OR fault between two selectors. AND/OR is a different matter (podSelector and namespaceSelector in the SAME <code>from</code> element are AND, in two separate elements they are OR — lesson 6.2 and the NetworkPolicy docs stress it); see task A (<code>nop-a-sai-hoac</code>) in section 11.</p>
<div class="callout warn"><p><strong>Two things NetworkPolicy does NOT block, per the docs:</strong> traffic to and from the node that runs the pod is always allowed (so the kubelet's probes still reach the pod under default-deny), and a pod cannot block access to itself. Do not write a checklist of "everything is blocked" and then be surprised that <code>kubectl exec</code> or a probe still works.</p></div>

<h3>6. Starter code 3 — 03-cidr.mjs: three networks, and the ranges that often collide</h3>
<p>This program is pure arithmetic (it simulates nothing of Kubernetes): it reads <code>kubeadm.yaml</code> and <code>so-do-mang.yaml</code>, prints the three ranges with first/last address and count, then tries four "common" ranges to see whom they hit. The Calico default range <code>192.168.0.0/16</code> is the range in the <code>custom-resources.yaml</code> manifest of Calico (read on the project's GitHub on 10/12/2026) — and it swallows the whole <code>192.168.56.0/24</code> node network typical of Vagrant/VirtualBox. Your machine may use another node network: change <code>mangNode</code> in <code>so-do-mang.yaml</code> and run again:</p>
<pre><code class="language-bash">node chay/cka-6-6-lab/03-cidr.mjs</code></pre>
<div class="out">Ba mạng của cụm LabFlow:
  mạng node      192.168.56.0/24  192.168.56.0 … 192.168.56.255  (256 địa chỉ)
  podSubnet      10.244.0.0/16    10.244.0.0 … 10.244.255.255  (65,536 địa chỉ)
  serviceSubnet  10.96.0.0/12     10.96.0.0 … 10.111.255.255  (1,048,576 địa chỉ)
Mỗi node nhận một khối con: cp1=10.244.0.0/24  w1=10.244.1.0/24  w2=10.244.2.0/24
  một khối /24 có 256 địa chỉ; 10.244.0.0/16 chứa tối đa 256 khối /24
Thử các dải hay gặp (đụng = chồng địa chỉ):
  dải                                  CIDR            đụng mạng node   đụng podSubnet   đụng serviceSubnet
  Calico (custom-resources mặc định)   192.168.0.0/16  ĐỤNG             không           không
  Flannel (mặc định)                   10.244.0.0/16   không            = chính nó      không
  kubeadm serviceSubnet mặc định       10.96.0.0/12    không            không           = chính nó
  Docker bridge mặc định               172.17.0.0/16   không            không           không</div>
<p>Two numbers worth recomputing yourself: one <code>/24</code> block has 256 addresses, and <code>10.244.0.0/16</code> holds 256 <code>/24</code> blocks — so if each node gets one <code>/24</code>, this pod range fits at most 256 nodes, and each node has 256 addresses for at most 110 pods (the kubelet's default <code>maxPods</code> is 110 per the KubeletConfiguration page). A tighter range lowers the maximum node count; a node network that overlaps the pod range is not "tight" but "wrong".</p>

<h3>7. Starter code 4 — 04-chan-doan-tang.mjs: seven probes, from the bottom up</h3>
<p>"The pod cannot call the other pod" is a sentence that many layers can make true. The fastest debugging is to <em>halve by layer</em> (the technique you met in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-3-khoanh-vung">the methodical debugging course, lesson 1.3</a>): test from the bottom up, and the first layer that fails is the suspect. Seven probes: P1 node↔node, P2 pod↔pod on the same node, P3 pod↔pod on another node, P4 call the ClusterIP by number, P5 call the Service by name, P6 call a name outside the cluster, P7 from outside into port 80/443. Plus P5b: the same as P5 but from a namespace WITHOUT any NetworkPolicy — the cheapest probe to tell "CoreDNS is broken" from "a policy blocks DNS".</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">P1 node↔node</div><div class="lz-nsub">fails ⇒ VM network/firewall/route — not Kubernetes yet</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">P2 / P3 pod↔pod same node / other node</div><div class="lz-nsub">P2 fails ⇒ the CNI on the node; P2 fine but P3 fails ⇒ the path between nodes (overlay, MTU, tunnel port)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">P4 ClusterIP by number</div><div class="lz-nsub">fails ⇒ empty endpoints or kube-proxy rules not loaded</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">P5 / P5b Service name</div><div class="lz-nsub">P5 fails and P5b fine ⇒ NetworkPolicy blocks 53; both fail ⇒ CoreDNS/Corefile</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">P6 name outside the cluster</div><div class="lz-nsub">fails (while P5 is fine) ⇒ forward, the node's upstream phone book, NAT/egress</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">P7 from outside in</div><div class="lz-nsub">fails (while P1–P6 are fine) ⇒ controller, IngressClass/Gateway, hostPort, TLS</div></div></div></div>
<p><strong>Three terms in step 2 you may not have met if you only built applications:</strong> <em>overlay</em> — the CNI wraps the pod's packet inside a packet of the node so it can cross the node network (like putting a letter in an outer envelope); <em>tunnel port</em> — the UDP/IP port the nodes use to receive wrapped packets (for example VXLAN uses UDP 4789); a firewall blocking it stops pods on different nodes from talking; <em>MTU</em> — the maximum packet size on a link; once you add an envelope the payload must be smaller, otherwise large packets are dropped silently (small ones like ping still pass, large responses hang).</p>
<p>Program 04 is a self-written inference engine: it reads eight SAMPLE scenarios written by hand in <code>trieu-chung.yaml</code> (not measurements from any cluster) and applies the rule "the first failing layer from the bottom". Here is part of the rule — each line is a layer:</p>
<pre><code class="language-javascript">  (p) =&gt; !p.P4 &amp;&amp; ['4 · Service / kube-proxy', 'gọi thẳng IP pod được nhưng ClusterIP thì không: endpoint rỗng hoặc luật kube-proxy chưa nạp (bài 6.4, 6.1)', 'kubectl get endpointslices + iptables-save | grep tên-Service'],
  (p) =&gt; !p.P5 &amp;&amp; p.P5b &amp;&amp; ['5a · NetworkPolicy chặn DNS', 'vùng tên không có policy hỏi tên được, vùng tên có policy thì không: egress tới kube-dns:53 (UDP và TCP) chưa mở (bài 6.3)', 'kubectl get netpol -n &lt;vùng-tên&gt; -o yaml'],
  (p) =&gt; !p.P5 &amp;&amp; ['5b · CoreDNS', 'IP thì thông, MỌI tên đều hỏng: CoreDNS không chạy, Corefile sai, Service kube-dns trống (bài 6.3)', 'kubectl -n kube-system get pods -l k8s-app=kube-dns + logs'],</code></pre>
<pre><code class="language-bash">node chay/cka-6-6-lab/04-chan-doan-tang.mjs</code></pre>
<div class="out">MÔ PHỎNG (bộ suy luận tự viết theo cây gỡ lỗi bài 6.1–6.5) — dữ liệu là KỊCH BẢN MẪU, không phải kết quả đo
P1 node↔node · P2 pod↔pod cùng node · P3 pod↔pod khác node · P4 ClusterIP · P5 tên Service · P5b như P5 từ vùng tên không policy · P6 tên ngoài · P7 từ ngoài vào
…
overlay-bi-chan        P1✓ P2✓ P3✗ P4✗ P5✗ P5b✗ P6✗ P7✗
  → nghi ngờ tầng 3 · đường giữa các node
    vì: cùng node thông, KHÁC node không: overlay/định tuyến CNI, MTU, tường lửa chặn cổng đường hầm (bài 6.2)
    lệnh đầu tiên: đo từ node: ip route, ss -u, kiểm tường lửa cổng của CNI
…
coredns-tat            P1✓ P2✓ P3✓ P4✓ P5✗ P5b✗ P6✗ P7✓
  → nghi ngờ tầng 5b · CoreDNS
    vì: IP thì thông, MỌI tên đều hỏng: CoreDNS không chạy, Corefile sai, Service kube-dns trống (bài 6.3)
    lệnh đầu tiên: kubectl -n kube-system get pods -l k8s-app=kube-dns + logs

netpol-chan-dns        P1✓ P2✓ P3✓ P4✓ P5✗ P5b✓ P6✗ P7✓
  → nghi ngờ tầng 5a · NetworkPolicy chặn DNS
    vì: vùng tên không có policy hỏi tên được, vùng tên có policy thì không: egress tới kube-dns:53 (UDP và TCP) chưa mở (bài 6.3)
    lệnh đầu tiên: kubectl get netpol -n &lt;vùng-tên&gt; -o yaml</div>
<p>Look at the scenario <code>coredns-tat</code> (CoreDNS off): P4 ✓ (numbers work) but P5 ✗ and P6 ✗ — this is the "signature" of broken DNS and the thing you will create for real in G3. The signature matters more than the error message: <code>wget: bad address</code> can come from CoreDNS being off, a policy blocking 53, or a wrong Corefile — only probes P4 and P5b tell them apart.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — typing commands in the layer you know instead of the layer under suspicion.</strong> People who built applications usually open the application log first (<code>kubectl logs</code>) and then try code fixes. For "cannot call" failures across the seven layers above, the application log usually says only "timeout" or "no such host" — true for every layer. The probes P1–P7 take minutes and rule out a whole layer from the second command.</p></div>

<h3>8. Starter code 5 — real kubectl generating an Ingress, compared with the dossier</h3>
<p>This part runs REAL <code>kubectl</code> (v1.34.1, client only, <code>--dry-run=client</code>, with <code>KUBECONFIG</code> pointing at an empty file so it never touches your configuration). The program generates an Ingress with the <code>--rule</code> flags, then compares its <code>spec</code> with the Ingress you wrote by hand in <code>tot/edge.yaml</code> (after sorting keys). The last line shows something people forget: there is no <code>kubectl create networkpolicy</code> — a NetworkPolicy always has to be written by hand (copy it from the docs page — the hands-on exam lets you open the official docs):</p>
<pre><code class="language-bash">KUBECONFIG=tmp/kube-trong node chay/cka-6-6-lab/05-kubectl-sinh.mjs</code></pre>
<div class="out">$ kubectl version --client -o yaml | grep gitVersion
  gitVersion: v1.34.1
$ kubectl create ingress labflow -n labflow --class=public --rule="labflow.example/api*=api:3000,tls=labflow-tls" --rule="labflow.example/*=web:80,tls=labflow-tls" --dry-run=client -o yaml
…
spec của Ingress kubectl sinh == spec của Ingress trong tot/edge.yaml ? GIỐNG NHAU
$ kubectl create networkpolicy x --dry-run=client -o yaml
error: Unexpected args: [networkpolicy x]</div>
<p>Two questions for you: (1) the kubectl-generated Ingress has <code>tls.hosts</code> containing <code>labflow.example</code> — what does check R12 verify about it? (2) Why is <code>secretName: labflow-tls</code> not enough for HTTPS to work, and where does R12 look to know the Secret really exists? (Hint: the <code>tlsSecrets</code> register in <code>so-do-mang.yaml</code>, captured from <code>kubectl get secret -A --field-selector type=kubernetes.io/tls</code> — a snapshot, not a live cluster.)</p>

<h3>9. On your three virtual machines: the map, seven probes, breaking DNS, default-deny (commands for the learner — not run on the authoring machine)</h3>
<p><strong>Prerequisites:</strong> the three-node LabFlow cluster (cp1, w1, w2) from chapters 2–4 is running (built following lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>), a CNI is installed, you have the admin kubeconfig on your work machine and <code>sudo</code> on the nodes. Rename <code>w1</code>/<code>w2</code> and the <code>192.168.56.x</code> addresses in the commands to match your cluster. G4 needs a CNI that enforces NetworkPolicy (Calico or Cilium per lesson 6.2) — if your cluster uses kind with its default CNI, check kind's/the CNI's documentation before trusting the result, and note in your README whether you did or skipped it. <strong>Break things only on a lab cluster:</strong> G3 turns CoreDNS off for a few minutes.</p>
<div class="callout warn"><p><strong>G1 — snapshot the real network map into the dossier (10 minutes, read-only).</strong> Each command yields one field of <code>so-do-mang.yaml</code> / <code>kubeadm.yaml</code>; then copy the values into your dossier and run 01.</p></div>
<pre><code class="language-bash"># G1 — snapshot the real network map of the cluster into the dossier (READ-ONLY). Run where you have the admin kubeconfig; the last two commands run on a node.
kubectl get nodes -o custom-columns=NODE:.metadata.name,IP:.status.addresses[0].address,PODCIDR:.spec.podCIDR
kubectl -n kube-system get configmap kubeadm-config -o jsonpath='{.data.ClusterConfiguration}' | grep -A4 '^networking'
kubectl -n kube-system get configmap kube-proxy -o jsonpath='{.data.config&#92;.conf}' | grep -E '^(mode|clusterCIDR):'
kubectl -n kube-system get service kube-dns -o jsonpath='{.spec.clusterIP}{"&#92;n"}'
kubectl -n kube-system get configmap coredns -o jsonpath='{.data.Corefile}'
kubectl get ippools -o jsonpath='{.items[*].spec.cidr}{"&#92;n"}'   # only when the CNI is Calico
kubectl get ingressclass
sudo grep -E '^(clusterDNS|clusterDomain|resolvConf)' -A1 /var/lib/kubelet/config.yaml   # on a node
sudo ss -ltnp | grep -E ':(80|443)[[:space:]]'                                            # on a node: who holds ports 80/443</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> command 1 lists three nodes with IP and a PODCIDR column (this column reflects real pod IPs only if the CNI uses the Node's podCIDR — lesson 6.1 said so); command 2 prints the <code>networking</code> block with <code>dnsDomain</code>, <code>podSubnet</code>, <code>serviceSubnet</code>; command 3 prints the <code>mode:</code> line (it may be empty — empty means the default) and <code>clusterCIDR:</code>; command 4 prints one address — with <code>serviceSubnet 10.96.0.0/12</code> you expect <code>10.96.0.10</code>; command 5 prints the Corefile verbatim (compare with the sample of lesson 6.3); command 6 prints the IPPool range if you use Calico. <strong>Done when:</strong> you filled in <code>so-do-mang.yaml</code>, <code>01-kiem-mang.mjs</code> on your dossier prints 0 faults, and the kubelet's <code>clusterDNS</code> equals the clusterIP of kube-dns.</p></div>
<div class="callout warn"><p><strong>G2 — seven probes while the cluster is healthy (15 minutes).</strong> Three small pods pinned to nodes with <code>--overrides</code> and <code>nodeName</code> (bypassing the scheduler — for testing only), a Service for <code>web-w2</code>, then probes P1–P7. Each probe prints <code>OK</code> or <code>HONG</code> (failed); the P7 line prints an HTTP code.</p></div>
<pre><code class="language-bash"># G2 — the seven layer probes (P1–P7). Needs nodes named w1, w2 (rename to match your cluster) and a healthy cluster.
kubectl create namespace moc6
kubectl -n moc6 run web-w1 --image=nginx:1.27 --overrides='{"spec":{"nodeName":"w1"}}'
kubectl -n moc6 run web-w2 --image=nginx:1.27 --overrides='{"spec":{"nodeName":"w2"}}'
kubectl -n moc6 run probe-w1 --image=busybox:1.36 --overrides='{"spec":{"nodeName":"w1"}}' -- sleep 3600
kubectl -n moc6 expose pod web-w2 --port=80 --name=web-w2
kubectl -n moc6 wait --for=condition=Ready pod --all --timeout=120s
kubectl apply -f https://k8s.io/examples/admin/dns/dnsutils.yaml    # the dnsutils pod from lesson 6.3 (namespace default)

W1IP=$(kubectl -n moc6 get pod web-w1 -o jsonpath='{.status.podIP}')
W2IP=$(kubectl -n moc6 get pod web-w2 -o jsonpath='{.status.podIP}')
SVC=$(kubectl -n moc6 get service web-w2 -o jsonpath='{.spec.clusterIP}')
T="kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3"

ping -c1 -W2 192.168.56.12 &gt; /dev/null &amp;&amp; echo "P1 OK" || echo "P1 HONG"      # run on cp1 or w1: node to node
$T http://$W1IP   &amp;&amp; echo "P2 OK" || echo "P2 HONG"                          # pod to pod on the SAME node (probe-w1 and web-w1 are both on w1)
$T http://$W2IP   &amp;&amp; echo "P3 OK" || echo "P3 HONG"                          # pod to pod on a DIFFERENT node (web-w2 is on w2)
$T http://$SVC    &amp;&amp; echo "P4 OK" || echo "P4 HONG"                          # ClusterIP by number
$T http://web-w2  &amp;&amp; echo "P5 OK" || echo "P5 HONG"                          # Service name (needs CoreDNS)
kubectl exec dnsutils -- nslookup kubernetes.io &amp;&amp; echo "P6 OK" || echo "P6 HONG"   # a name OUTSIDE the cluster (needs forward)
curl -s -o /dev/null -w '%{http_code}&#92;n' -H 'Host: labflow.example' http://192.168.56.11/   # P7: from outside through the entry point (if you installed a controller in lesson 6.5)

# Look one layer below P4 (read-only): the Service must have an endpoint
kubectl -n moc6 get endpointslices -l kubernetes.io/service-name=web-w2      # ENDPOINTS column must show the web-w2 pod IP:80
sudo iptables-save | grep web-w2                                                # run on w2 (or any node); kube-proxy mode iptables: expect KUBE-SVC/KUBE-SEP rules
# if kube-proxy runs in ipvs mode use instead: sudo ipvsadm -Ln   (the Service ClusterIP must list the pod IP as a real server)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl get pods -o wide -n moc6</code> (run it extra if you want to look) shows three pods with STATUS <code>Running</code> and the right NODE, <code>w1</code> or <code>w2</code>; P1–P6 all print <code>OK</code>; <code>nslookup kubernetes.io</code> prints an answered address (the cluster needs Internet access). P7 prints <code>200</code> if you installed a controller and an Ingress for host <code>labflow.example</code> in lesson 6.5; if not, write "P7 not applicable yet" in the dossier and do not enter <code>true</code>. The last two commands of the script are read-only and look at the layer below P4: <code>get endpointslices</code> must show the <code>web-w2</code> pod IP in the ENDPOINTS column (if empty, the Service selects no pod — check the label <code>run: web-w2</code> and readiness), and <code>iptables-save | grep web-w2</code> on w2 must print <code>KUBE-SVC-…</code>/<code>KUBE-SEP-…</code> rules pointing at that pod IP (if kube-proxy runs in ipvs mode use <code>ipvsadm -Ln</code>). You need to see the pod IP in the endpoint; if P4 fails while the endpoint is complete, suspect kube-proxy rules not loaded yet. <strong>Done when:</strong> you have six OK lines (P1–P6) with the commands you typed, or seven if you have an entry point, and the endpoint of <code>web-w2</code> contains the pod IP.</p></div>
<div class="callout warn"><p><strong>G3 — break ONE layer and restore it (10 minutes).</strong> Switch CoreDNS off, measure P4, P5 and P6, switch it back on. The command remembers the old replica count before breaking, so you restore the same number. Probes P5 and P6 may wait tens of seconds because the resolver retries before giving up.</p></div>
<pre><code class="language-bash"># G3 — deliberately break ONE layer (DNS), read its "signature", then restore. Lab cluster only.
N=$(kubectl -n kube-system get deployment coredns -o jsonpath='{.spec.replicas}')   # remember the old replica count
echo "coredns has $N replicas"
kubectl -n kube-system scale deployment coredns --replicas=0
SVC=$(kubectl -n moc6 get service web-w2 -o jsonpath='{.spec.clusterIP}')
T="kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3"
$T http://$SVC   &amp;&amp; echo "P4 OK (IP still works)" || echo "P4 HONG"
$T http://web-w2 &amp;&amp; echo "P5 OK" || echo "P5 HONG (name does not resolve)"
kubectl exec dnsutils -- nslookup kubernetes.io &amp;&amp; echo "P6 OK" || echo "P6 HONG"   # may wait ~10-15 s (nslookup retries)
kubectl -n kube-system scale deployment coredns --replicas=$N
kubectl -n kube-system rollout status deployment coredns
$T http://web-w2 &amp;&amp; echo "P5 OK (restored)" || echo "P5 still HONG"
kubectl exec dnsutils -- nslookup kubernetes.io &gt; /dev/null &amp;&amp; echo "P6 OK (restored)" || echo "P6 still HONG"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> after <code>scale … --replicas=0</code>, <code>kubectl -n kube-system get pods -l k8s-app=kube-dns</code> lists no pod; P4 still prints <code>OK</code> (calling by number needs no DNS) while P5 and P6 both print <code>HONG</code> (both need CoreDNS: P6 because <code>dnsutils</code> also asks kube-dns to resolve outside names) — exactly the "signature" of the scenario <code>coredns-tat</code>; after scaling back, <code>rollout status</code> reports the deployment "successfully rolled out" and P5, P6 return to <code>OK</code>. <strong>Done when:</strong> you can write the two columns "while broken" and "after restore" for P4/P5/P6 — that is the <code>phaMotTang</code> entry of the milestone 6 dossier.</p></div>
<div class="callout warn"><p><strong>G4 — default-deny in one namespace, open DNS and exactly one path (15 minutes).</strong> Four NetworkPolicies in the namespace <code>moc6</code>: deny everything both ways, open DNS, let <code>probe-w1</code> call <code>web-w2</code> on port 80 (both ends). Then prove one flow is ALLOWED, one flow is BLOCKED, and a pod in another namespace is unaffected.</p></div>
<pre><code class="language-bash"># G4 — default-deny in namespace moc6, open DNS and ONE path; then prove which flow is allowed and which is blocked. Needs a CNI that enforces NetworkPolicy (Calico/Cilium).
kubectl -n moc6 apply -f - &lt;&lt;'YAML'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-all }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: probe-to-web-w2 }
spec:
  podSelector: { matchLabels: { run: probe-w1 } }
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector: { matchLabels: { run: web-w2 } }
      ports: [{ protocol: TCP, port: 80 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: web-w2-from-probe }
spec:
  podSelector: { matchLabels: { run: web-w2 } }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector: { matchLabels: { run: probe-w1 } }
      ports: [{ protocol: TCP, port: 80 }]
YAML
T="kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3"
W1IP=$(kubectl -n moc6 get pod web-w1 -o jsonpath='{.status.podIP}')
$T http://web-w2 &amp;&amp; echo "ALLOWED probe -&gt; web-w2 (by name, so DNS works)" || echo "FAILED probe -&gt; web-w2"
$T http://$W1IP  &amp;&amp; echo "UNEXPECTED: probe -&gt; web-w1 works" || echo "BLOCKED probe -&gt; web-w1 (as intended)"
kubectl exec dnsutils -- nslookup kubernetes.io &gt; /dev/null &amp;&amp; echo "dnsutils (namespace default, no policy) still resolves names"
kubectl delete pod dnsutils --ignore-not-found
kubectl delete namespace moc6      # clean up</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl -n moc6 get networkpolicy</code> lists four policies; the first probe line prints <code>ALLOWED probe -&gt; web-w2</code> (DNS still works thanks to <code>allow-dns</code>); the second prints <code>BLOCKED probe -&gt; web-w1</code> after about three seconds of waiting (the packets are dropped, so it is a timeout, not "connection refused"); the third prints that <code>dnsutils</code> in namespace <code>default</code> still resolves names. If the second line prints <code>UNEXPECTED</code>, your CNI does not enforce NetworkPolicy — check R05 of this lab is exactly the check that catches this situation. <strong>Done when:</strong> exactly one ALLOWED and one BLOCKED flow shown by real commands, with DNS working while default-deny is on.</p></div>

<p>The four scripts above were checked for SYNTAX with <code>bash -n</code> on the authoring machine (a syntax check only, NOT a real run — the authoring machine has no cluster):</p>
<div class="out">bash -n c-g1.sh: cú pháp hợp lệ
bash -n c-g2.sh: cú pháp hợp lệ
bash -n c-g3.sh: cú pháp hợp lệ
bash -n c-g4.sh: cú pháp hợp lệ</div>

<h3>10. 💡 Hints — three levels, open them one at a time</h3>
<ul><li><strong>Level 1 (way of thinking):</strong> do not read all 14 ✗ lines at once. Group them by file: which lines involve only <code>kubeadm.yaml</code>, which need two files compared (R06 needs <code>kubeadm.yaml</code> and <code>dich-vu.yaml</code>). The text after the arrow ← is "facts", not "answers".</li><li><strong>Level 2 (narrow it down):</strong> R01–R03 live only in <code>so-do-mang.yaml</code> and <code>kubeadm.yaml</code>; R04–R05 in <code>cni.yaml</code>; R06–R08 in <code>kubeadm.yaml</code>, <code>Corefile</code>, <code>resolv-thuong-nguon.conf</code>; R09 and R14 in <code>netpol.yaml</code>; R10–R11 in <code>dich-vu.yaml</code> and <code>workload.yaml</code>; R12–R13 in <code>edge.yaml</code>. For R09 and R14, reread matrix 02 to see which policy is "selecting" that pod.</li><li><strong>Level 3 (near the solution):</strong> R02 only needs two podCIDRs compared; R03 is one wrong word; R08 is the address <code>127.0.0.53</code> (systemd-resolved's local listener — lesson 6.3); R09 is a <code>to</code> element missing one key; R14 is an empty key in <code>from</code>; R13 is one extra workload. The exact spots are in the solution section.</li></ul>

<h3>11. CKA-style tasks (self-written practice — not real exam questions)</h3>
<p>Two short tasks, done on an empty cluster (or just write the files and grade them with 07). They practise writing network YAML quickly and computing addresses; the real exam is different and is not published.</p>
<div class="callout ok"><p><strong>Task A (8 minutes).</strong> The namespace <code>data</code> has a pod <code>db</code> (label <code>app=db</code>, port 5432) and a pod <code>cache</code> (label <code>app=cache</code>, port 6379). There is no NetworkPolicy yet. Write a NetworkPolicy <code>db-chi-api</code> in <code>data</code> so that: <code>db</code> accepts only TCP 5432 from pods labelled <code>app=labflow-api</code> in the namespace <code>labflow</code>; the <code>web</code> pod of <code>labflow</code> can NOT reach <code>db</code>; <code>cache</code> is unaffected. Save it as <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Task B (6 minutes).</strong> A new team has the node network <code>10.50.0.0/20</code>; the company VPN occupies <code>10.8.0.0/16</code>; the Docker bridge occupies <code>172.17.0.0/16</code>. Write a <code>ClusterConfiguration</code> (a podSubnet large enough for at least 64 <code>/24</code> blocks, a serviceSubnet of at least 4096 addresses, no range overlapping another or any of the three occupied ones) and a <code>KubeletConfiguration</code> with the correct <code>clusterDNS</code>. Save it as <code>de-thi/nop-b-….yaml</code>. Check it with <code>kubeadm init --config … --dry-run</code> on your virtual machine.</p></div>
<div class="callout ok"><p><strong>Formula for task B.</strong> The number of /24 blocks in a /N range is 2^(24−N); the number of addresses of a /N range is 2^(32−N). "Overlapping" means two ranges share at least one address (one range lying entirely inside the other also counts). Each node receives one /24 block of the podSubnet, so "64 /24 blocks" needs 2^(24−N) ≥ 64. Examples: /16 → 2^8 = 256 blocks; /18 → 2^6 = 64 blocks; /20 → 2^12 = 4096 addresses.</p></div>
<p>Grader 07 runs on nine sample submissions (one correct and three or four wrong per task). For task A it uses a CLEAN base (only the submission's policy) — because if the egress policies of <code>labflow</code> stayed, they would hide the OR fault, exactly the lesson of section 5:</p>
<pre><code class="language-bash">node chay/cka-6-6-lab/07-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (bộ chấm tự viết cho bài tập luyện, không phải bộ chấm của Linux Foundation)
Tác vụ A — NetworkPolicy cho db ở vùng tên data:
  ✗ nop-a-chan-ca-vung.yaml ← tam/probe → data/cache:6379 phải CHO (không đụng pod khác): bộ đánh giá ra CHẶN
  ✓ nop-a-dung.yaml
  ✗ nop-a-sai-hoac.yaml ← labflow/web → data/db:5432 phải CHẶN: bộ đánh giá ra CHO
  ✗ nop-a-thieu-ns.yaml ← labflow/api → data/db:5432 phải CHO: bộ đánh giá ra CHẶN
Tác vụ B — kế hoạch địa chỉ cho cụm của đội mới:
  ✗ nop-b-chong-node.yaml ← podSubnet 10.50.0.0/16 chồng mạng node 10.50.0.0/20
  ✗ nop-b-chong-vpn.yaml ← podSubnet 10.8.0.0/16 chồng VPN 10.8.0.0/16
  ✓ nop-b-dung.yaml
  ✗ nop-b-qua-nho.yaml ← podSubnet 10.64.0.0/20 chỉ chứa 16 khối /24 (cần ≥ 64)
  ✗ nop-b-sai-dns.yaml ← clusterDNS 10.96.0.1 ≠ địa chỉ thứ 10 của 10.96.0.0/16 (10.96.0.10)</div>
<p><strong>Solution to task A.</strong> One <code>from</code> element holding BOTH <code>namespaceSelector</code> and <code>podSelector</code> (AND), a <code>podSelector</code> in <code>spec</code> that selects exactly <code>app: db</code> (so <code>cache</code> is not isolated), <code>policyTypes: [Ingress]</code> and port 5432:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-chi-api
  namespace: data
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: labflow
          podSelector:
            matchLabels:
              app: labflow-api
      ports:
        - protocol: TCP
          port: 5432</code></pre>
<p>Check on the cluster: <code>kubectl -n data describe networkpolicy db-chi-api</code> shows an <code>Allowing ingress traffic</code> block with exactly one source; then test from the <code>api</code> pod (must work) and from the <code>web</code> pod (must time out). <strong>Solution to task B:</strong> <code>/18</code> or larger is enough for 64 blocks (a <code>/16</code> holds 256 blocks, a <code>/18</code> holds 64); a Service range of <code>/20</code> or larger has 4096 or more addresses; clusterDNS is the 10th address of the Service range (<code>10.96.0.10</code> for <code>10.96.0.0/16</code>). A correct submission:</p>
<pre><code class="language-yaml"># Cụm dành cho đội mới. Mạng node: 10.50.0.0/20. Dải đã bị chiếm: VPN công ty 10.8.0.0/16, Docker bridge 172.17.0.0/16.
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
networking:
  podSubnet: 10.64.0.0/16
  serviceSubnet: 10.96.0.0/16
  dnsDomain: cluster.local
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
clusterDNS:
  - 10.96.0.10
clusterDomain: cluster.local</code></pre>

<h3>12. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Reading the faults of <code>hong/</code></td><td>3</td><td>all 14 ✗ lines have a correct "symptom" and "fix"; there is a priority order with reasons (trap in section 4)</td></tr>
<tr><td>The matrix and AND/OR</td><td>1.5</td><td>you explain R14 correctly and why the egress and ingress ends can hide each other's faults</td></tr>
<tr><td>Addresses</td><td>1</td><td>you recompute the number of <code>/24</code> blocks in a <code>/16</code> yourself and name which node network the Calico default range hits</td></tr>
<tr><td>Layer-by-layer diagnosis</td><td>1.5</td><td>for three scenarios of 04: the right first command and the reason you rule out lower layers</td></tr>
<tr><td>The two CKA-style tasks</td><td>1</td><td>submissions A and B both pass 07</td></tr>
<tr><td>Evidence on a real cluster</td><td>2</td><td>output of G1–G4 with commands; G3 has both columns "while broken"/"after restore"</td></tr>
</tbody></table>

<h3>13. What static checking catches and misses — and what has really happened</h3>
<table><thead><tr><th>A static check CATCHES</th><th>A static check MISSES</th></tr></thead><tbody>
<tr><td>two files stating two different numbers (range, name, port, label)</td><td>whether the CNI really runs on each node and hands out IPs</td></tr>
<tr><td>a Service pointing at a label/port that does not exist</td><td>the real kube-proxy rules on the node; MTU (maximum packet size, see section 7); a firewall blocking the CNI's tunnel port (the port receiving overlay packets, see section 7)</td></tr>
<tr><td>a policy allowing/blocking wrongly under the additive rules</td><td><code>ipBlock</code>, <code>endPort</code>, named ports, and the CNI's own policy CRDs</td></tr>
<tr><td>a forward loop caused by a loopback nameserver</td><td>whether the real upstream phone book of the node matches the snapshot you pasted</td></tr>
</tbody></table>
<p>Two real stories show that gap. One: k8s.af has a write-up of the Datadog incident of 08/03/2023 — a systemd update that affected routes managed by Cilium; no cluster configuration file was wrong, the problem lay in the interaction between the operating system and the CNI on the node. Cross-checking files cannot see that; only probes on a live cluster (P1–P3) can. Two, cuongthai.com's own incident of 18/08/2026: build green, push green, swap green and yet the API was dead with 502 for about seven minutes because of the wrong Dockerfile — the lesson "a green build does not mean the image runs". The cluster-network version of that sentence: <em>a green dossier does not mean the network works</em>. That is why the milestone demands both: the dossier passes cross-checking AND the seven probes are measured for real.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A collection of real incident write-ups from many organisations, network incidents included; read it to see that cluster faults rarely sit in exactly one file.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the checker's 14/14 more than the probes.</strong> The checker is green only when the dossier <em>agrees with itself</em>; if two files are wrong in the same way (say both <code>kubeadm.yaml</code> and <code>cni.yaml</code> carry the same mistaken range that overlaps the node network), R04 stays ✓ and only R01 catches it. Conversely a dossier can be perfect while the third node never loaded the CNI. The two sources of evidence — static files and live measurement — complement each other and replace neither.</p></div>

<h3>14. With cuongthai.com: one VPS, one Compose, one script — and when this mechanism becomes worth it</h3>
<p>The network of cuongthai.com is: Cloudflare → nginx → Docker Compose on one VPS. Compare it piece by piece with the network dossier: the service names in Compose play the part of Service + CoreDNS (containers call each other by name); the Compose network plays the pod network; ports 80/443 held by nginx play the controller that holds the entry ports (R13: one owner); and NetworkPolicy has no direct Compose equivalent — to separate things you build several networks in Compose or use the VPS firewall. There is no pod range, no CNI, no Corefile; the network dossier of cuongthai.com shrinks to one Compose file, one nginx configuration and a few firewall rules — and a single operator holds all three in their head. The mechanism in this lesson is only worth it when several teams need network isolation on the same infrastructure, several nodes need one uniform way to hand out IPs and resolve names, and a "flow contract" must be checked by a machine. One VPS + a script is still enough when there is one team, one machine and a few containers.</p>

<h3>15. How it works at a company</h3>
<ul><li><strong>The network dossier in Git, cross-checked in CI:</strong> the kubeadm config, the CNI manifest, the Corefile and the NetworkPolicies live in the same repository; a merge request runs a cross-checker like 01 (many teams use existing manifest-checking tools plus a few checks of their own). Changing the address ranges of a running cluster needs a change request and a migration plan (lessons 6.1, 6.2) — it is not a one-line edit.</li><li><strong>A runbook by layer:</strong> this lesson's seven probes become a runbook page "a pod cannot call a pod" — whoever is on call follows the same order and records what each command returned.</li><li><strong>NetworkPolicy is a contract:</strong> the "allow/block" flow table is approved by both the application team and the platform team; a new flow means a new line in the contract and a new rule in the policy.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but the CNI, CoreDNS, kube-proxy and NetworkPolicy are still the team's job — and after upgrading a network add-on you still re-run the seven probes. On EKS the default CNI hands out pod IPs from the AWS VPC, so the address plan is the VPC plan (read the EKS docs).</li><li><strong>A DevOps intern's first week:</strong> usually reading, running checks, writing a runbook and building a lab cluster — nobody hands a newcomer the right to change the network policy of a production cluster. Proving yourself with seven probes and a checked dossier is how you score points.</li></ul>

<h3>16. The interviewer will ask</h3>
<ul><li><strong>Intern/fresher — "Pod A cannot call Service B. What do you check first?"</strong> Model answer: go from the bottom up — does the Service have endpoints (<code>kubectl get endpointslices</code>), call the pod IP directly, call the ClusterIP by number, and only then by name; the first layer that fails is the suspect. Follow-up: "why call by number before by name?" — to separate DNS from everything else. Common mistake: restarting the pod at once, or reading only the application log.</li><li><strong>Fresher — "After turning on default-deny egress everything died. Why?"</strong> Model answer: pods need egress to kube-dns on port 53, UDP and TCP; the policy that opens DNS must select the kube-system namespace and the label <code>k8s-app=kube-dns</code>. Follow-up: "why TCP as well?" — a large DNS reply can fall back to TCP. Common mistake: opening only UDP, or writing only <code>podSelector</code> so the rule looks for kube-dns inside the policy's own namespace.</li><li><strong>1–2 years — "The pod range of a running cluster collides with the company's new VPN range. What now?"</strong> Model answer: the symptom is pods that cannot reach machines in the colliding range; the range lives in several places (kubeadm, kube-proxy, the CNI, each node's podCIDR), so changing it live is not a one-line edit — usually build a new cluster/migrate to a plan, or change the VPN side. Follow-up: "how do you prevent it from the start?" — write the address table before <code>kubeadm init</code> and check it with step R01. Common mistake: thinking you only need to edit the kube-proxy ConfigMap.</li><li><strong>3+ years — "Design the network of a multi-node, multi-team cluster."</strong> Model answer: an address table with room to grow (pod, Service, node, VPN) and a computable maximum node count; choose the CNI by operations rather than by feature list (the four questions of lesson 6.2); default-deny per namespace plus a flow contract; enough CoreDNS replicas and consider a local DNS cache on each node (NodeLocal DNSCache is an add-on in the docs); re-run the seven layers after every CNI upgrade. Follow-up: "how do you measure that the policy is right?" — a machine-checked table of expected flows plus probes on the live cluster. Common mistake: only naming products.</li></ul>

<h3>17. 🚀 Stretch challenges</h3>
<ul><li>Add your own check R15 to <code>01-kiem-mang.mjs</code>: "every application namespace must have a default-deny policy" — then write a new fault in <code>PHA</code> that R15 catches.</li><li>Extend the NetworkPolicy evaluator to understand <code>ipBlock</code> and <code>endPort</code> (read the docs page); add two lines to <code>luong-ky-vong.yaml</code> that use them.</li><li>Work backwards: with a <code>/18</code> pod range and a <code>/26</code> block per node (like Calico's <code>blockSize: 26</code>), how many blocks fit in the cluster — and why is that not the maximum node count? (Hint: one node may ask for several blocks.)</li></ul>

<h3>🛠 Project milestone 6 — cluster network tested layer by layer + CoreDNS</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–5). Milestone 5 proved you can <em>hand over</em> the cluster to other people; milestone 6 proves you can <em>measure</em> the cluster's network layer by layer, know what a broken layer looks like, and apply default-deny without killing DNS.</p>
<h3>✅ Required for the milestone</h3>
<ol><li>The folder <code>labflow-cluster/moc6/</code> in Git holds: <code>hoso/tot/</code> (the ten network-dossier files of YOUR cluster, filled from G1), <code>ho-so-moc6.yaml</code> (real measurements), <code>docs/kiem-mang.txt</code> (output of 01 on your dossier, 0 faults), <code>docs/bay-phep-thu.txt</code> (G2 output), <code>docs/pha-dns.txt</code> (G3, before/after columns), <code>docs/netpol.txt</code> (G4), <code>docs/cham-moc6.txt</code> and <code>README.md</code>.</li><li><code>node 01-kiem-mang.mjs hoso/tot</code> prints 0 faults BEFORE you apply changes to the cluster (you may add checks of your own, provided the README explains them).</li><li>The seven probes P1–P7 have commands and results; fill in P7 only once you have a real entry point.</li><li>One DNS break (or one DNS block by NetworkPolicy) with the correct signature, and the restore command has been run.</li><li>At least one namespace has default-deny plus allow-dns, one flow proven ALLOWED and one flow proven BLOCKED by real commands.</li><li><code>node 06-cham-moc6.mjs ho-so-moc6.yaml</code> prints <code>Điểm: 10/10</code>. The score is a real measurement — do not type numbers to look good; if an item cannot be done, write the reason in the README.</li><li>The README lists the command that produced each field of <code>ho-so-moc6.yaml</code>, a paragraph "what happened outside the plan", and the <code>deTai</code> field with one line from the table below. The repo carries the tag <code>moc-6</code>.</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Do a second break scenario: <code>netpol-dns</code> — apply default-deny egress WITHOUT opening DNS, read the signature (P4 ✓, P5 ✗, P5b ✓), then fix it with allow-dns.</li><li>Measure P5 before and after adding <code>ndots:2</code> to a pod's <code>dnsConfig</code> (lesson 6.3) and write down the difference you observe.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 project</td><td>A three-row table of the project's flows (web → api, api → db, who must not call db) and why the team should have a flow contract instead of "everyone can call everyone"</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>Add at least three lines to the flow contract (payments accept only from the core; nobody goes from the entry point straight to the db) and a check R15 of your own</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>This is the heaviest milestone for this topic: two namespaces, default-deny for both, and the line "team A cannot call anything of team B" in the matrix (chapter 8 adds quotas and RBAC — for now understand: resource limits and permissions)</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI work</td><td>A separate namespace for the AI jobs that may call out only to one storage service; write why it does not need to reach the db (chapter 7 teaches taints so the GPU node accepts only the right pods)</td></tr>
<tr><td>(e) Your own choice</td><td>2–3 sentences: which flow in your topic matters most to block, and which command measures it</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-mang.mjs</code> on your dossier prints 0 faults before you apply it to the cluster.</li><li>P1–P6 (and P7 if you have an entry point) have commands and results; DNS was broken with the right signature and restored.</li><li>There is default-deny with allow-dns, one flow ALLOWED and one BLOCKED by real commands.</li><li><code>06-cham-moc6.mjs</code> prints <code>Điểm: 10/10</code> and the README lists a command for each field; the repo has the tag <code>moc-6</code>.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repo link + tag <code>moc-6</code></li><li>the file <code>docs/kiem-mang.txt</code> and the last line of <code>docs/cham-moc6.txt</code></li></ul>
<p>A sample of a finished milestone: this is a SAMPLE dossier made up by the lesson (not real measurements) so you can see the shape of the file you must fill in:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: a            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  loiKiemChieo: 0   # số dòng ✗ của 01-kiem-mang.mjs trên hồ sơ của bạn
mang:
  mangNode: 192.168.56.0/24
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12
  kubeDnsIP: 10.96.0.10
  dnsDomain: cluster.local
  kubeProxyMode: iptables
  cni: calico
# bảy phép thử khi cụm KHOẺ — mỗi phép: mã, lệnh đã gõ, kết quả
tang:
  - { ma: P1,  lenh: "ping -c1 192.168.56.12 (từ cp1)",                          ketQua: true }
  - { ma: P2,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://&lt;IP web-w1&gt;",       ketQua: true }
  - { ma: P3,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://&lt;IP web-w2&gt;",       ketQua: true }
  - { ma: P4,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://&lt;ClusterIP web-w2&gt;", ketQua: true }
  - { ma: P5,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://web-w2",            ketQua: true }
  - { ma: P6,  lenh: "kubectl exec dnsutils -- nslookup kubernetes.io",                                      ketQua: true }
  - { ma: P7,  lenh: "curl -s -o /dev/null -w '%{http_code}' -H 'Host: labflow.example' http://192.168.56.11/", ketQua: true }
# cố ý phá MỘT tầng rồi khôi phục: tang = dns | netpol-dns
phaMotTang:
  tang: dns
  cachPha: "kubectl -n kube-system scale deployment coredns --replicas=0"
  khiPha: { P4: true, P5: false, P6: false }   # đo ở G3
  khoiPhuc: "kubectl -n kube-system scale deployment coredns --replicas=2"
  sauKhoiPhuc: { P5: true, P6: true }
netpol:
  macDinhChan: true      # có default-deny ở ít nhất một vùng tên
  dnsVanHoat: true       # sau default-deny + allow-dns, P5 vẫn true trong vùng tên đó
  luongChan: 1           # số luồng bạn chứng minh BỊ CHẶN bằng lệnh thật
  luongCho: 1            # số luồng bạn chứng minh được PHÉP bằng lệnh thật
readme: { lenhChoTungTruong: true }</code></pre>
<p>Grader 06 is a SIMULATION: it reads the submitted dossier and applies the lesson's rubric (five groups × 2 points; it recomputes the addresses instead of trusting self-reported values) — not a Kubernetes or Linux Foundation rubric. Run it on the sample dossier and on the sample faulty dossier; afterwards run it on your own:</p>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc6-mau.yaml
✓ 1 Hồ sơ trong Git qua 14 phép kiểm chéo: 2/2
✓ 2 Địa chỉ của cụm nhất quán (tính lại): 2/2
✓ 3 Bảy phép thử từng tầng, mỗi phép có lệnh: 2/2
✓ 4 Phá một tầng, đọc đúng chữ ký, khôi phục: 2/2
✓ 5 NetworkPolicy chặn mặc định và mở đúng đường: 2/2
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc6-loi.yaml
✗ 1 Hồ sơ trong Git qua 14 phép kiểm chéo: 0/2 ← 3 lỗi chưa sửa (cần 0)
✗ 2 Địa chỉ của cụm nhất quán (tính lại): 0/2 ← mạng node 192.168.56.0/24 chồng podSubnet 192.168.0.0/16; kubeDnsIP 10.96.0.53 ≠ địa chỉ thứ 10 của 10.96.0.0/12 (10.96.0.10)
✗ 3 Bảy phép thử từng tầng, mỗi phép có lệnh: 1/2 ← thiếu phép thử: P6
✗ 4 Phá một tầng, đọc đúng chữ ký, khôi phục: 1/2 ← chữ ký sai: P5 phải false khi phá
✓ 5 NetworkPolicy chặn mặc định và mở đúng đường: 2/2
⛔ khai CNI là flannel nhưng nói default-deny đang chặn — Flannel không tự thực thi NetworkPolicy (bài 6.2); hoặc CNI khai sai hoặc policy chưa hề chặn
⛔ README chưa ghi lệnh cho từng trường
Điểm: 3/10</div>
<p>The submission bundle (run inside <code>labflow-cluster/moc6</code>; replace <code>&lt;path&gt;</code> with where you saved the lesson):</p>
<pre><code class="language-bash">node &lt;path&gt;/chay/cka-6-6-lab/01-kiem-mang.mjs hoso/tot | tee docs/kiem-mang.txt
node &lt;path&gt;/chay/cka-6-6-lab/06-cham-moc6.mjs ho-so-moc6.yaml | tee docs/cham-moc6.txt
git tag moc-6</code></pre>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p><strong>(1) The fourteen faults of <code>hong/</code></strong> — per row: file, the symptom if the dossier were trusted, the fix:</p>
<table><thead><tr><th>Check</th><th>The fault and its symptom</th><th>The fix</th></tr></thead><tbody>
<tr><td>R01</td><td><code>so-do-mang.yaml</code>: the node network moved to <code>10.244.5.0/24</code>, inside the pod range — a packet to a node IP may be read as going into the pod network</td><td>give the node network its own range that overlaps neither the pod nor the Service range</td></tr>
<tr><td>R02</td><td><code>so-do-mang.yaml</code>: w1 and w2 both have <code>10.244.1.0/24</code> — two nodes hand out the same IP block</td><td>one block per node (w2 → <code>10.244.2.0/24</code>)</td></tr>
<tr><td>R03</td><td><code>kubeadm.yaml</code>: <code>mode: ipvz</code> — a value that does not exist</td><td><code>iptables</code>, <code>ipvs</code>, <code>nftables</code> or leave it empty</td></tr>
<tr><td>R04</td><td><code>cni.yaml</code> (the Flannel version): <code>Network</code> is <code>192.168.0.0/16</code>, outside the pod range</td><td>put <code>Network</code> back to the podSubnet</td></tr>
<tr><td>R05</td><td><code>cni.yaml</code> switched to Flannel while 8 NetworkPolicies remain — the API accepts them, nobody enforces</td><td>use a policy-enforcing CNI (Calico/Cilium) — or state plainly "no network blocking yet" and drop the fake policies</td></tr>
<tr><td>R06</td><td><code>kubeadm.yaml</code>: <code>clusterDNS: 10.96.0.53</code> — pods ask an address nobody serves</td><td><code>10.96.0.10</code> (the 10th address of the Service range, equal to kube-dns's clusterIP)</td></tr>
<tr><td>R07</td><td><code>Corefile</code>: <code>kubernetes cluster.internal</code> — nobody answers <code>*.svc.cluster.local</code> names</td><td>put <code>cluster.local</code> back (equal to dnsDomain)</td></tr>
<tr><td>R08</td><td><code>resolv-thuong-nguon.conf</code>: <code>nameserver 127.0.0.53</code> — CoreDNS forwards to itself</td><td>point the kubelet <code>resolvConf</code> at a file with a real nameserver (lesson 6.3)</td></tr>
<tr><td>R09</td><td><code>netpol.yaml</code>: <code>allow-dns</code> lost its <code>namespaceSelector</code> — the rule looks for kube-dns in the labflow namespace and finds nothing</td><td>restore the kube-system <code>namespaceSelector</code> in the SAME element as the <code>podSelector</code></td></tr>
<tr><td>R10</td><td><code>dich-vu.yaml</code>: <code>targetPort: 3001</code> — the api container listens on 3000</td><td>put back <code>http</code> (the port name) or <code>3000</code></td></tr>
<tr><td>R11</td><td><code>workload.yaml</code>: the readinessProbe points at port 3001 — the pod never becomes Ready</td><td>point it back at port 3000</td></tr>
<tr><td>R12</td><td><code>edge.yaml</code>: <code>secretName: labflow-tls-v2</code> — that Secret does not exist</td><td>create that Secret or use a real name</td></tr>
<tr><td>R13</td><td><code>edge.yaml</code>: an extra Deployment <code>old-ingress</code> also claims hostPort 80</td><td>remove the old workload (or move it off port 80)</td></tr>
<tr><td>R14</td><td><code>netpol.yaml</code>: <code>api-ingress</code> has <code>from: - namespaceSelector: {}</code> — any pod can reach api</td><td>restore the <code>podSelector</code> for <code>app: labflow-web</code></td></tr>
</tbody></table>
<p>How to prove the table is right: program 10 copies <code>hong/</code> into <code>tmp/</code>, undoes the fourteen faults and runs 01 again:</p>
<div class="out">trước khi sửa : → 14 lỗi / 14 phép kiểm
sau 14 sửa    : → 0 lỗi / 14 phép kiểm
so với tot/   : 10/10 tệp giống từng byte</div>
<p><strong>(2) The three diagnosis questions of section 7</strong> (suggested answers): <code>overlay-bi-chan</code> — the first command is to call a pod IP on ANOTHER node (P3) and check the CNI's tunnel port, because P2 is already fine there is no need to touch the CNI on each node; <code>coredns-tat</code> — <code>kubectl -n kube-system get pods -l k8s-app=kube-dns</code>, because P4 is fine and P5b also fails ⇒ not a policy; <code>cong-vao-hong</code> — <code>ss -ltnp</code> on the node to see who holds 80/443, then <code>kubectl get ingressclass,ingress -A</code>, because P1–P6 are all fine.</p>
<p><strong>(3) Checking the YAML is readable.</strong> Every .yaml file in this lesson is read back by js-yaml (no indentation errors):</p>
<div class="out">tot/cni.yaml                        1 tài liệu: Installation/default
tot/dich-vu.yaml                    4 tài liệu: Service/kube-dns, Service/web, Service/api, Service/db
tot/edge.yaml                       3 tài liệu: IngressClass/public, Ingress/labflow, DaemonSet/edge-controller
tot/kubeadm.yaml                    3 tài liệu: ClusterConfiguration/-, KubeProxyConfiguration/-, KubeletConfiguration/-
tot/luong-ky-vong.yaml              1 tài liệu: (tệp tự đặt: luong…)
tot/netpol.yaml                     8 tài liệu: NetworkPolicy/default-deny-all, NetworkPolicy/allow-dns, NetworkPolicy/web-ingress, NetworkPolicy/web-egress, … +4
tot/so-do-mang.yaml                 1 tài liệu: (tệp tự đặt: cum, mangNode, nodes…)
tot/workload.yaml                   9 tài liệu: Namespace/labflow, Namespace/data, Namespace/tam, Namespace/edge, … +5
…
de-thi/nop-b-sai-dns.yaml           2 tài liệu: ClusterConfiguration/-, KubeletConfiguration/-
ho-so-moc6-loi.yaml                 1 tài liệu: (tệp tự đặt: deTai, hoSo, mang…)
ho-so-moc6-mau.yaml                 1 tài liệu: (tệp tự đặt: deTai, hoSo, mang…)
trieu-chung.yaml                    1 tài liệu: (tệp tự đặt: kichBan…)
→ 20 tệp .yaml, 47 tài liệu, không tệp nào lỗi cú pháp</div>
<p><strong>(4) Milestone 6:</strong> the sample dossier above scores 10/10; the sample faulty one scores 3/10 for six specific reasons — read each ✗ line to see what the grader catches. On a real cluster the hardest parts are usually P7 (needs an installed entry point) and G4 (needs a policy-enforcing CNI): if one of them is missing, write "not applicable yet" instead of entering <code>true</code>.</p>

<h3>18. Related knowledge — where to go next</h3>
<ul><li>Next lesson in this course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">6.7 — the chapter 6 quiz (8 scenario questions)</a>.</li><li>To be learned in depth in chapter 8, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">lesson 8.3</a>: the "one namespace per team" pattern combining default-deny, RBAC and quotas; in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">lesson 10.4</a>: systematic debugging of a broken network (CNI, DNS, kube-proxy); in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">lesson 13.3</a>: the game day where you break the network and fix it against the clock.</li><li>Halving by layer: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">the methodical debugging course, lesson 6.1</a> (which layer is wrong: DNS, TLS, proxy, application).</li><li>Firewalls and where a packet really stops: <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">the Linux course, lesson 9.5</a>; nginx in front of containers: <a href="/courses/docker/learn?lessonSlug=dk-10-5-nginx-lap-rap">the Docker course, lesson 10.5</a>.</li><li>Career path: <a href="/roadmap/devops">the DevOps roadmap</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>From the root of the lesson repository run <code>node chay/cka-6-6-lab/01-kiem-mang.mjs chay/cka-6-6-lab/tot</code> and <code>… /hong</code>; copy the three ✗ lines you find scariest into your README, each with one symptom sentence.</li><li>Open <code>chay/cka-6-6-lab/tot/so-do-mang.yaml</code>, change <code>mangNode</code> to <code>10.244.5.0/24</code> (and the three node IPs to match), run 01 again — confirm R01 catches it; then undo with <code>git checkout</code> or by hand.</li><li>Run <code>02-ma-tran.mjs</code> on <code>hong/</code> and say in words why the line <code>tam/probe → labflow/api:3000</code> became ALLOWED.</li><li>Run <code>04-chan-doan-tang.mjs</code> and pick one scenario; say which first command you would type on a real cluster and why.</li><li>(If you have a cluster) do G2 and G3, and write the P4/P5/P6 columns before and after switching CoreDNS off.</li></ol><p><strong>Done when:</strong> 01 on <code>tot/</code> prints <code>→ 0 lỗi / 14 phép kiểm</code>, on <code>hong/</code> prints <code>→ 14 lỗi / 14 phép kiểm</code>, and the README holds three symptoms and one first diagnostic command.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">CIDR (a range written as a prefix)</span><span class="v">a way to write an IP range such as <code>10.244.0.0/16</code>: the first 16 bits are fixed, the rest are addresses inside the range</span></div><div class="kv"><span class="k">podSubnet / serviceSubnet</span><span class="v">the two virtual ranges of the cluster configured by kubeadm; they must not overlap each other or the node network</span></div><div class="kv"><span class="k">CNI (container network interface)</span><span class="v">the plugin that gives pods IPs and connects networking between nodes</span></div><div class="kv"><span class="k">NetworkPolicy</span><span class="v">rules that allow/block connections at pod level; only effective when the CNI enforces them</span></div><div class="kv"><span class="k">default-deny</span><span class="v">a policy that selects every pod and allows nothing, so you then open each needed path</span></div><div class="kv"><span class="k">Corefile (the CoreDNS configuration file)</span><span class="v">states which plugin answers which zone and where to forward</span></div><div class="kv"><span class="k">clusterDNS (the DNS address handed to pods)</span><span class="v">a kubelet field; it must equal the clusterIP of the kube-dns Service</span></div><div class="kv"><span class="k">hostPort (a node port that a pod asks for)</span><span class="v">if two pods ask for the same hostPort on the same node, the later pod cannot run</span></div></div>

<h3>📌 Summary</h3>
<ul><li>A network dossier is right when its files agree: pod/Service/node ranges do not overlap, the CNI range sits inside the kubeadm range, clusterDNS is the 10th address of the Service range and equals the clusterIP of kube-dns.</li><li>NetworkPolicy is additive and applies at BOTH ends of a connection; podSelector and namespaceSelector in one element are AND, in two elements OR; default-deny egress must open UDP and TCP 53.</li><li>Static checks catch files that disagree, not what happens on the node — always add live measurement.</li><li>Debug the network from the bottom up: node, pod on the same node, pod on another node, ClusterIP, Service name, outside name, entry point; the first failing layer is the suspect.</li><li>The "signature" of a broken layer (P4 fine but P5 failing ⇒ DNS) is more useful than the application's error message; break things on purpose on a lab cluster to learn to recognise it.</li><li>There is no <code>kubectl create networkpolicy</code>; write it by hand, check both the sending end and the receiving end, and treat the flow contract as part of the dossier.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">How pods are selected, the additive rules and the AND/OR of selectors — the source of this lesson's evaluator.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Cluster Networking</span><span class="lc-sub">The cluster network model and what a CNI must guarantee.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Debugging DNS Resolution</span><span class="lc-sub">The dnsutils pod, reading CoreDNS logs, checking the kube-dns Service and its endpoints.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Debug Services</span><span class="lc-sub">A question tree from the Service to its endpoints to kube-proxy; complements probe P4.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🐅</span>
  <span class="lc-body"><span class="lc-title">Calico — Quickstart (kubeadm)</span><span class="lc-sub">Installing with the operator and where to change the IP range to match podSubnet.</span></span>
</a>
<a class="link-card" href="https://coredns.io/plugins/loop/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">CoreDNS — plugin loop</span><span class="lc-sub">How a forwarding loop is detected and halts CoreDNS; related to check R08.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Lab + Mốc dự án 6</span>
<h2>Hồ sơ mạng của cụm LabFlow: kiểm chéo 14 phép, đọc ma trận NetworkPolicy, kiểm mạng từng tầng bằng bảy phép thử, rồi cố ý phá DNS và cứu nó trên ba máy ảo — Mốc dự án 6</h2>
<p class="lead">Năm bài của chương 6 dạy từng mảnh: mô hình mạng pod và kube-proxy (6.1), chọn và vận hành CNI (6.2), CoreDNS (6.3), Service nhìn từ phía quản trị (6.4), cổng vào Ingress/Gateway (6.5). Bài lab này ghép chúng thành MỘT buổi nghiệm thu: bạn chạy bộ kiểm chéo 14 phép trên "hồ sơ mạng" của cụm nằm trong Git, tìm 14 lỗi trong bản hỏng, đọc ma trận "ai gọi được ai", rồi làm thật trên ba máy ảo — bảy phép thử đi từ dưới lên, cố ý tắt CoreDNS để thấy "chữ ký" của một tầng hỏng, và chặn mặc định bằng NetworkPolicy mà DNS vẫn sống. Đó là Mốc dự án 6 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-6-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-6-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 6: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a> (mỗi pod một IP, không NAT giữa pod; CNI cấp IP; Service là địa chỉ ảo do luật kube-proxy tạo), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">bài 6.2</a> (dải IP của CNI phải khớp dải pod của kubeadm; NetworkPolicy chỉ có tác dụng khi CNI thực thi nó), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">bài 6.3</a> (Corefile, clusterDNS, vòng lặp forward, chặn egress phải mở cổng 53), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">bài 6.4</a> (Service không endpoint: selector, readiness, cổng), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">bài 6.5</a> (controller mới là thứ giữ cổng 80/443; IngressClass và Secret TLS phải có thật). Bài lab không dạy lại — nó bắt bạn dùng cả năm cùng lúc.</p></div>

<h3>1. Đề bài: ticket bàn giao mạng cụm</h3>
<p><strong>Tình huống minh hoạ (không phải sự việc có thật):</strong> mentor ở một dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps trong tuần đầu: "Cụm lab sắp giao cho đội API. Anh không nhận câu 'em thấy pod chạy rồi'. Em nộp hai thứ: một hồ sơ mạng nằm trong Git đã qua kiểm chéo; và bằng chứng làm thật — mạng thông từng tầng, một lần em cố ý phá một tầng rồi cứu được, và chặn mặc định mà DNS vẫn chạy." Đây là kiểu việc thật của người mới: không ai bắt bạn thiết kế mạng cụm từ đầu, nhưng ai cũng sẽ hỏi "mạng cụm này đang cấu hình thế nào, bằng chứng đâu".</p>
<p>Liên tưởng: toà nhà của chúng ta có hệ thống ống dẫn giữa các phòng (CNI), tổng đài nội bộ chuyển cuộc gọi (Service và kube-proxy), danh bạ (CoreDNS), cửa chính (controller của Ingress) và những biển "chỉ cho người này vào" (NetworkPolicy). Bài lab là buổi nghiệm thu: ống có nối đúng dãy số phòng không, số tổng đài có ghi đúng trong danh bạ không, cửa chính có đúng một người gác không, biển "cấm vào" có chặn đúng người và không chặn nhầm cả danh bạ không.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>01-kiem-mang.mjs</code> trên <code>tot/</code> (0 lỗi) và trên <code>hong/</code> (14 lỗi); với MỖI dòng ✗ viết một câu "triệu chứng nếu tin hồ sơ này" và một câu "chỗ sửa".</li><li>Chạy <code>02-ma-tran.mjs</code> trên cả hai thư mục và giải thích bằng lời vì sao dòng <code>tam/probe → labflow/api:3000</code> ra CHẶN ở <code>tot/</code> nhưng CHO ở <code>hong/</code>.</li><li>Chạy <code>03-cidr.mjs</code> và <code>04-chan-doan-tang.mjs</code>; với ba trong tám kịch bản, nói lệnh ĐẦU TIÊN bạn gõ và vì sao không gõ lệnh khác trước.</li><li>Làm hai tác vụ kiểu CKA (mục 11) trong thời gian gợi ý, rồi chấm bằng <code>07-cham-de.mjs</code>.</li><li>Trên ba máy ảo của bạn làm G1–G4 (mục 9) và giữ output làm bằng chứng.</li><li>Làm Mốc dự án 6 (phần 🛠 phía dưới) và chạy <code>06-cham-moc6.mjs</code> trên hồ sơ của chính bạn.</li></ol>

<h3>2. Hồ sơ mạng là gì, và vì sao phải kiểm chéo</h3>
<p>"Hồ sơ mạng" ở đây là mười tệp nằm cạnh nhau trong Git, mô tả mọi thứ quyết định pod nào gọi được pod nào, bằng tên hay bằng số, và ai vào được từ ngoài. Mỗi tệp có thể đúng cú pháp mà cả bộ vẫn sai — vì lỗi hay nằm ở chỗ hai tệp không khớp nhau:</p>
<div class="kv-grid"><div class="kv"><span class="k">kubeadm.yaml (cấu hình kubeadm)</span><span class="v">dải pod, dải Service, tên miền cụm; cấu hình kube-proxy và kubelet đi kèm (clusterDNS, clusterDomain, resolvConf)</span></div><div class="kv"><span class="k">so-do-mang.yaml (sơ đồ mạng — tệp tự đặt)</span><span class="v">mạng của node, podCIDR từng node, sổ Secret TLS — điền từ lệnh trên cụm thật</span></div><div class="kv"><span class="k">cni.yaml (CNI)</span><span class="v">dải IP mà CNI cấp (Calico: IPPool trong Installation)</span></div><div class="kv"><span class="k">Corefile + resolv-thuong-nguon.conf</span><span class="v">cấu hình CoreDNS và danh bạ thượng nguồn mà nó forward tới</span></div><div class="kv"><span class="k">workload.yaml, dich-vu.yaml</span><span class="v">vùng tên, Deployment, Service (kể cả kube-dns)</span></div><div class="kv"><span class="k">netpol.yaml (NetworkPolicy)</span><span class="v">chặn mặc định và các đường được mở</span></div><div class="kv"><span class="k">edge.yaml (cổng vào)</span><span class="v">IngressClass, Ingress, DaemonSet giữ cổng 80/443</span></div><div class="kv"><span class="k">luong-ky-vong.yaml (hợp đồng luồng)</span><span class="v">luồng nào PHẢI thông, luồng nào PHẢI bị chặn</span></div></div>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm trong lab này</th></tr></thead><tbody>
<tr><td>6.1</td><td>ba loại địa chỉ; podCIDR của node; kube-proxy có ba chế độ</td><td>R01 (dải không chồng), R02 (podCIDR từng node), R03 (kube-proxy)</td></tr>
<tr><td>6.2</td><td>dải của CNI khớp kubeadm; NetworkPolicy cần CNI thực thi</td><td>R04, R05, R14 (hợp đồng luồng)</td></tr>
<tr><td>6.3</td><td>địa chỉ thứ 10 của dải Service; Corefile; vòng lặp; chặn egress phải mở 53</td><td>R06, R07, R08, R09</td></tr>
<tr><td>6.4</td><td>Service cần pod khớp selector, cổng đích đúng, readiness</td><td>R10, R11</td></tr>
<tr><td>6.5</td><td>IngressClass, Secret TLS, một chủ cho cổng 80/443</td><td>R12, R13</td></tr>
</tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm hồ sơ tốt</span><span class="lz-d">01 chạy trên tot/: 14 phép, 0 lỗi</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm lỗi hồ sơ hỏng</span><span class="lz-d">01 trên hong/: 14 lỗi — bạn viết triệu chứng và chỗ sửa</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc ma trận, đọc địa chỉ</span><span class="lz-d">02 cho ai gọi được ai; 03 cho ba dải và các dải hay đụng nhau</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm từng tầng</span><span class="lz-d">04 suy ra tầng nghi ngờ đầu tiên từ bảy phép thử</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Làm thật trên ba máy ảo</span><span class="lz-d">G1 chụp bản đồ · G2 bảy phép thử · G3 phá DNS · G4 chặn mặc định</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nộp Mốc 6</span><span class="lz-d">06 chấm hồ sơ; điểm là số đo thật</span></div></div>
<p>Hai lưu ý trước khi chạy. Thứ nhất, mỗi phép kiểm ghi nguồn: <strong>[6.x]</strong> nghĩa là luật nằm trong bài đó của chương 6; <strong>[quy ước đội]</strong> nghĩa là luật do bài lab đặt ra (R11: pod ứng dụng sau Service phải có readinessProbe trỏ vào cổng đã khai — CoreDNS thật có probe trỏ cổng 8181 không khai ở <code>ports</code>, nên luật này chỉ áp cho vùng tên ứng dụng). Thứ hai, bộ kiểm 01 là <em>kiểm tĩnh trên tệp</em>: nó không nói cụm đang chạy ra sao (mục 13 nói rõ nó bắt được gì, bỏ sót gì). Hồ sơ <code>hong/</code> do chương trình <code>00-dung-ho-so.mjs</code> dựng từ <code>tot/</code> bằng 14 chỗ phá — danh sách chỗ phá nằm trong <code>lib.mjs</code> (mục <code>PHA</code>): <strong>đừng mở trước khi tự tìm</strong>.</p>
<div class="out">Dựng hong/ từ tot/ (tot/ giữ nguyên):
  kubeadm.yaml                 tot  20 dòng · hong  20 dòng · KHÁC
  so-do-mang.yaml              tot  10 dòng · hong  10 dòng · KHÁC
  cni.yaml                     tot  14 dòng · hong   9 dòng · KHÁC
  Corefile                     tot  18 dòng · hong  18 dòng · KHÁC
  resolv-thuong-nguon.conf     tot   4 dòng · hong   4 dòng · KHÁC
  workload.yaml                tot  92 dòng · hong  92 dòng · KHÁC
  dich-vu.yaml                 tot  32 dòng · hong  32 dòng · KHÁC
  netpol.yaml                  tot  94 dòng · hong  92 dòng · KHÁC
  edge.yaml                    tot  39 dòng · hong  53 dòng · KHÁC
  luong-ky-vong.yaml           tot  10 dòng · hong  10 dòng · giống nhau
9/10 tệp bị sửa; tổng 14 chỗ phá, mỗi chỗ có một phép kiểm R01–R14 bắt được.</div>

<h3>3. Mã khởi đầu 1 — 01-kiem-mang.mjs: mười bốn phép kiểm chéo</h3>
<p>Đây là hai trong mười bốn phép (mã đầy đủ ở <code>chay/cka-6-6-lab/01-kiem-mang.mjs</code>). R06 nối ba nơi phải nói cùng một con số: địa chỉ thứ 10 của dải Service, <code>clusterDNS</code> của kubelet, và <code>clusterIP</code> của Service kube-dns. R09 hỏi bộ đánh giá NetworkPolicy: mỗi pod, mỗi giao thức (UDP và TCP), có đi được tới kube-dns cổng 53 không:</p>
<pre><code class="language-javascript">const dnsSvc = h.svc.find((s) =&gt; s.metadata.name === 'kube-dns' &amp;&amp; s.metadata.namespace === 'kube-system');
phep('R06', '6.3', 'kubelet.clusterDNS = địa chỉ thứ 10 của dải Service = clusterIP của Service kube-dns', () =&gt; {
  const l = []; const mong = thu(ss, 10); const kl = h.kl.clusterDNS?.[0];
  if (kl !== mong) l.push(&#96;kubelet.clusterDNS = &#36;{kl}, nhưng địa chỉ thứ 10 của &#36;{ss.s} là &#36;{mong}&#96;);
  if (!dnsSvc) l.push('không có Service kube-dns trong dich-vu.yaml');
  else { if (dnsSvc.spec.clusterIP !== kl) l.push(&#96;Service kube-dns có clusterIP &#36;{dnsSvc.spec.clusterIP} ≠ kubelet.clusterDNS &#36;{kl} — pod gõ vào số không có ai trực&#96;); if (!chua(ss, dnsSvc.spec.clusterIP)) l.push(&#96;clusterIP &#36;{dnsSvc.spec.clusterIP} nằm ngoài dải Service&#96;); }
  return l;
});
const cf = docCorefile(h.corefile);</code></pre>
<pre><code class="language-javascript">const pods = podCuaWorkload(h);
phep('R09', '6.3', 'đã chặn egress mặc định thì mọi pod trong vùng đó vẫn hỏi được kube-dns qua UDP và TCP 53', () =&gt; {
  const l = []; const dns = timPod(h, 'kube-system/coredns'); const hong = [];
  for (const p of pods.filter((x) =&gt; x.ns !== 'kube-system')) for (const gt of ['UDP', 'TCP']) { const r = chieu(h, 'egress', p, dns, gt, 53); if (!r.cho) hong.push(&#96;&#36;{p.ten}/&#36;{gt}&#96;); }
  if (hong.length) l.push(&#96;egress tới kube-dns:53 bị chặn: &#36;{hong.join(', ')}&#96;);
  return l;
});</code></pre>
<p>Chạy trên hồ sơ tốt. Dòng đầu nói thẳng đây là MÔ PHỎNG: không có kubeadm, CNI hay CoreDNS thật nào đọc các tệp này; quy tắc NetworkPolicy theo trang <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">network-policies</a> của kubernetes.io; bộ mô phỏng BỎ QUA <code>ipBlock</code>, <code>endPort</code>, cổng đặt tên, <code>matchExpressions</code> và các CRD chính sách riêng của Calico/Cilium:</p>
<pre><code class="language-bash">node chay/cka-6-6-lab/01-kiem-mang.mjs chay/cka-6-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/CNI/CoreDNS thật) — kiểm chéo hồ sơ mạng: tot/ (10 tệp: kubeadm, so-do-mang, cni, Corefile, resolv-thuong-nguon, workload, dich-vu, netpol, edge, luong-ky-vong)
✓ R01 [6.1] dải pod, dải Service, mạng node đôi một không chồng nhau
✓ R02 [6.1] podCIDR của từng node nằm trong podSubnet và đôi một rời nhau
✓ R03 [6.1] kube-proxy: mode hợp lệ, clusterCIDR (nếu đặt) = podSubnet
✓ R04 [6.2] dải IP của CNI nằm trong podSubnet của kubeadm
✓ R05 [6.2] có NetworkPolicy thì CNI phải thực sự thực thi nó
✓ R06 [6.3] kubelet.clusterDNS = địa chỉ thứ 10 của dải Service = clusterIP của Service kube-dns
✓ R07 [6.3] Corefile hợp lệ và có vùng kubernetes đúng dnsDomain; kubelet.clusterDomain = dnsDomain
✓ R08 [6.3] forward không quay về chính mình: danh bạ thượng nguồn không có nameserver loopback / dải Service
✓ R09 [6.3] đã chặn egress mặc định thì mọi pod trong vùng đó vẫn hỏi được kube-dns qua UDP và TCP 53
✓ R10 [6.4] mỗi Service có pod khớp selector và targetPort trỏ vào cổng container có thật
✓ R11 [quy ước đội] pod ứng dụng sau Service có readinessProbe và cổng probe là cổng đã khai
✓ R12 [6.5] Ingress: IngressClass, Service/cổng backend và Secret TLS đều có thật
✓ R13 [6.5] không hai workload nào cùng đòi một hostPort (cổng 80/443 chỉ có một chủ)
✓ R14 [6.2] bảng luồng mong đợi (7 dòng) khớp bộ đánh giá NetworkPolicy
→ 0 lỗi / 14 phép kiểm</div>
<p>Cả mười bốn phép ✓ nghĩa là: các tệp khớp nhau theo những luật mà bộ kiểm biết. Nó <em>không</em> nghĩa là mạng của cụm thông — mục 13 giải thích khoảng cách đó, và G1–G4 là nơi bạn đo nó bằng cụm thật.</p>

<h3>4. Bài tập đọc lỗi: mười bốn lỗi của hồ sơ hong/</h3>
<pre><code class="language-bash">node chay/cka-6-6-lab/01-kiem-mang.mjs chay/cka-6-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/CNI/CoreDNS thật) — kiểm chéo hồ sơ mạng: hong/ (10 tệp: kubeadm, so-do-mang, cni, Corefile, resolv-thuong-nguon, workload, dich-vu, netpol, edge, luong-ky-vong)
✗ R01 [6.1] dải pod, dải Service, mạng node đôi một không chồng nhau ← podSubnet 10.244.0.0/16 chồng mạng node 10.244.5.0/24
✗ R02 [6.1] podCIDR của từng node nằm trong podSubnet và đôi một rời nhau ← w1 và w2 cùng đè lên nhau (10.244.1.0/24 / 10.244.1.0/24)
✗ R03 [6.1] kube-proxy: mode hợp lệ, clusterCIDR (nếu đặt) = podSubnet ← mode "ipvz" không có trong {"", iptables, ipvs, nftables} — kube-proxy sẽ không khởi động đúng
✗ R04 [6.2] dải IP của CNI nằm trong podSubnet của kubeadm ← pool 192.168.0.0/16 (flannel) nằm ngoài podSubnet 10.244.0.0/16
✗ R05 [6.2] có NetworkPolicy thì CNI phải thực sự thực thi nó ← 8 NetworkPolicy nhưng CNI là flannel — API vẫn nhận, không ai chặn gì (bài 6.2)
✗ R06 [6.3] kubelet.clusterDNS = địa chỉ thứ 10 của dải Service = clusterIP của Service kube-dns ← kubelet.clusterDNS = 10.96.0.53, nhưng địa chỉ thứ 10 của 10.96.0.0/12 là 10.96.0.10 | Service kube-dns có clusterIP 10.96.0.10 ≠ kubelet.clusterDNS 10.96.0.53 — pod gõ vào số không có ai trực
✗ R07 [6.3] Corefile hợp lệ và có vùng kubernetes đúng dnsDomain; kubelet.clusterDomain = dnsDomain ← plugin kubernetes chỉ phụ trách [cluster.internal in-addr.arpa ip6.arpa], không có "cluster.local" — pod hỏi api.labflow.svc.cluster.local sẽ nhận NXDOMAIN
✗ R08 [6.3] forward không quay về chính mình: danh bạ thượng nguồn không có nameserver loopback / dải Service ← forward . /etc/resolv.conf → nameserver 127.0.0.53 là loopback: CoreDNS hỏi lại chính nó (loop)
✗ R09 [6.3] đã chặn egress mặc định thì mọi pod trong vùng đó vẫn hỏi được kube-dns qua UDP và TCP 53 ← egress tới kube-dns:53 bị chặn: labflow/web/UDP, labflow/web/TCP, labflow/api/UDP, labflow/api/TCP
✗ R10 [6.4] mỗi Service có pod khớp selector và targetPort trỏ vào cổng container có thật ← labflow/api: targetPort 3001/TCP không trùng cổng container nào (http=3000)
✗ R11 [quy ước đội] pod ứng dụng sau Service có readinessProbe và cổng probe là cổng đã khai ← labflow/api: readinessProbe nhắm cổng 3001 nhưng container chỉ khai 3000 — pod sẽ không bao giờ Ready
✗ R12 [6.5] Ingress: IngressClass, Service/cổng backend và Secret TLS đều có thật ← labflow/labflow: Secret TLS "labflow-tls-v2" không có trong sổ tlsSecrets của vùng tên labflow
✗ R13 [6.5] không hai workload nào cùng đòi một hostPort (cổng 80/443 chỉ có một chủ) ← hostPort TCP/80 bị đòi bởi edge/edge-controller và edge/old-ingress — pod thứ hai sẽ Pending hoặc tranh cổng
✗ R14 [6.2] bảng luồng mong đợi (7 dòng) khớp bộ đánh giá NetworkPolicy ← tam/probe → labflow/api:3000: mong CHAN, bộ đánh giá ra CHO
→ 14 lỗi / 14 phép kiểm</div>
<p><strong>Việc của bạn:</strong> với từng dòng ✗, viết hai câu vào README — (1) "nếu tin hồ sơ này thì trên cụm sẽ xảy ra gì?" và (2) "sửa ở tệp nào, dòng nào?". Đừng nhìn lời giải trước; nếu bí, dùng gợi ý ba bậc ở mục 10. Có ba cặp đáng đọc kỹ vì triệu chứng giống nhau mà nguyên nhân khác nhau: R10 và R11 đều làm Service của <code>labflow/api</code> không có người nhận, nhưng một cái sai ở Service (cổng đích), một cái sai ở Deployment (cổng probe) — chữa một cái chưa đủ; R04 và R05 đều nằm trong <code>cni.yaml</code> nhưng một cái là sai dải, một cái là chọn CNI không thực thi chính sách; R06, R07 và R08 đều làm "pod không tìm thấy tên" nhưng ba chỗ khác hẳn nhau (con số, tên miền, vòng lặp).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi mọi dòng ✗ nặng như nhau.</strong> Có dòng làm cụm không dựng được (R03: giá trị <code>mode</code> không tồn tại), có dòng làm mạng sai âm thầm (R01, R02: dải đè nhau), có dòng làm tên không phân giải (R06–R08), có dòng làm một luồng không nên thông lại thông (R14). Dòng R14 nguy hiểm kiểu riêng: <em>không có triệu chứng nào</em> — ứng dụng chạy bình thường, chỉ là ranh giới bảo mật đã mất. Hãy xếp hạng theo "thiệt hại im lặng" trước, "thiệt hại ồn ào" sau, và giải thích thứ tự của bạn trong README.</p></div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mất ranh giới, không ai kêu</span><span class="lz-v">R14 luồng cấm lại thông · R05 NetworkPolicy tồn tại nhưng CNI không thực thi — sửa NGAY, vì ứng dụng vẫn "chạy tốt"</span></div><div class="lz-layer"><span class="lz-k">Mạng sai, khó đoán</span><span class="lz-v">R01 dải chồng nhau · R02 podCIDR đè · R04 dải CNI ngoài dải kubeadm — pod có thể nhận IP trùng đường đi của máy khác</span></div><div class="lz-layer"><span class="lz-k">Tên không phân giải</span><span class="lz-v">R06 clusterDNS sai số · R07 sai tên miền · R08 vòng lặp · R09 chặn egress quên mở 53</span></div><div class="lz-layer"><span class="lz-k">Service không có người nhận</span><span class="lz-v">R10 cổng đích · R11 cổng probe · R12 Ingress trỏ Secret không có</span></div><div class="lz-layer"><span class="lz-k">Không khởi động / tranh cổng</span><span class="lz-v">R03 kube-proxy mode lạ · R13 hai workload cùng đòi hostPort 80</span></div></div>

<h3>5. Mã khởi đầu 2 — 02-ma-tran.mjs: nhìn NetworkPolicy thành một bảng</h3>
<p>Phép R14 chỉ báo "lệch bao nhiêu dòng". Chương trình 02 in cả ma trận, mỗi dòng kèm lý do ở HAI đầu: luật egress ở nguồn và luật ingress ở đích — vì một kết nối chỉ đi khi <em>cả hai</em> đầu cho phép (theo trang network-policies: chính sách egress ở pod nguồn và chính sách ingress ở pod đích đều phải cho phép). Đây là lõi của bộ đánh giá:</p>
<pre><code class="language-javascript">export function chieu(h, huong, pod, doiTac, giaoThuc, cong) {
  const nsl = nsNhan(h); const loai = huong === 'egress' ? 'Egress' : 'Ingress';
  const chon = h.np.filter((n) =&gt; n.metadata.namespace === pod.ns &amp;&amp; sel(n.spec.podSelector, pod.nhan)
    &amp;&amp; (n.spec.policyTypes ?? ['Ingress']).includes(loai));
  if (!chon.length) return { cho: true, vi: &#96;không policy &#36;{loai} nào chọn &#36;{pod.ten} ⇒ mở&#96; };
  for (const n of chon) for (const r of (huong === 'egress' ? n.spec.egress : n.spec.ingress) ?? []) {
    const ds = huong === 'egress' ? r.to : r.from;
    const tham = !ds || ds.length === 0 || ds.some((pt) =&gt; khopPhanTu(pt, doiTac, n.metadata.namespace, nsl));
    if (tham &amp;&amp; khopCong(r.ports, giaoThuc, cong)) return { cho: true, vi: &#96;&#36;{n.metadata.name} cho &#36;{loai.toLowerCase()}&#96; };
  }
  return { cho: false, vi: &#96;&#36;{chon.map((n) =&gt; n.metadata.name).join(', ')} chọn &#36;{pod.ten} nhưng không luật nào khớp&#96; };
}</code></pre>
<p>Ma trận của hồ sơ tốt. Đọc cột "egress · ingress": <code>mở</code> nghĩa là KHÔNG có policy nào chọn pod đó cho chiều ấy (pod chưa bị cô lập nên đi tự do); <code>CHẶN</code> nghĩa là có policy chọn pod nhưng không luật nào khớp:</p>
<div class="out">MÔ PHỎNG (không phải CNI thật) — ma trận NetworkPolicy của tot/ (8 policy, 6 workload)
từ                     đến                  kết quả egress ở nguồn · ingress ở đích
edge/edge-controller   labflow/web:8080     CHO     mở · web-ingress cho
edge/edge-controller   labflow/api:3000     CHẶN    mở · CHẶN
edge/edge-controller   data/db:5432         CHẶN    mở · CHẶN
labflow/web            labflow/api:3000     CHO     web-egress cho · api-ingress cho
labflow/web            data/db:5432         CHẶN    CHẶN · CHẶN
labflow/api            labflow/web:8080     CHẶN    CHẶN · CHẶN
labflow/api            data/db:5432         CHO     api-egress cho · db-ingress cho
data/db                labflow/web:8080     CHẶN    mở · CHẶN
data/db                labflow/api:3000     CHẶN    mở · CHẶN
tam/probe              labflow/web:8080     CHẶN    mở · CHẶN
tam/probe              labflow/api:3000     CHẶN    mở · CHẶN
tam/probe              data/db:5432         CHẶN    mở · CHẶN
→ 0 dòng lệch hợp đồng luong-ky-vong.yaml</div>
<p>Đọc dòng <code>labflow/web → data/db:5432</code>: CHẶN ở CẢ hai đầu (web không có luật egress tới db, db không có luật ingress từ web). Đó là <em>phòng thủ nhiều lớp</em> — và cũng là cái bẫy khi viết đề: chỉ sửa một đầu thì lỗi bị đầu kia che. Giờ nhìn dòng lệch của <code>hong/</code>:</p>
<div class="out">tam/probe              labflow/api:3000     CHO     mở · api-ingress cho  ← LỆCH hợp đồng (mong chan)</div>
<p>Lỗi nằm ở <code>api-ingress</code>: <code>from</code> chỉ còn <code>namespaceSelector: {}</code>. Selector rỗng khớp MỌI pod ở MỌI vùng tên, nên bất kỳ pod nào ở bất kỳ nơi nào cũng vào được <code>api</code>. Vậy R14 là lỗi "selector rỗng nên khớp tất cả", chứ không phải lỗi AND/OR giữa hai selector. AND/OR là chuyện khác (podSelector và namespaceSelector trong CÙNG một phần tử <code>from</code> là AND, ở hai phần tử riêng là OR — bài 6.2 và tài liệu NetworkPolicy nhấn mạnh); xem tác vụ A (<code>nop-a-sai-hoac</code>) ở mục 11.</p>
<div class="callout warn"><p><strong>Hai thứ NetworkPolicy KHÔNG chặn, theo tài liệu:</strong> lưu lượng từ và tới chính node đang chạy pod luôn được phép (nên kubelet kiểm probe vẫn tới được pod dù có default-deny), và một pod không thể tự chặn truy cập vào chính nó. Đừng viết bảng kiểm "mọi thứ bị chặn" rồi ngạc nhiên khi <code>kubectl exec</code> hay probe vẫn chạy.</p></div>

<h3>6. Mã khởi đầu 3 — 03-cidr.mjs: ba mạng, và những dải hay đụng nhau</h3>
<p>Chương trình này là số học thuần (không mô phỏng gì của Kubernetes): đọc <code>kubeadm.yaml</code> và <code>so-do-mang.yaml</code>, in ba dải với địa chỉ đầu/cuối/số lượng, rồi thử bốn dải "hay gặp" xem đụng ai. Dải Calico mặc định <code>192.168.0.0/16</code> là dải nằm trong manifest <code>custom-resources.yaml</code> của Calico (đọc trên GitHub của dự án ngày 10/12/2026) — và nó nuốt trọn mạng node <code>192.168.56.0/24</code> kiểu Vagrant/VirtualBox. Máy bạn có thể dùng mạng node khác: đổi <code>mangNode</code> trong <code>so-do-mang.yaml</code> rồi chạy lại:</p>
<pre><code class="language-bash">node chay/cka-6-6-lab/03-cidr.mjs</code></pre>
<div class="out">Ba mạng của cụm LabFlow:
  mạng node      192.168.56.0/24  192.168.56.0 … 192.168.56.255  (256 địa chỉ)
  podSubnet      10.244.0.0/16    10.244.0.0 … 10.244.255.255  (65,536 địa chỉ)
  serviceSubnet  10.96.0.0/12     10.96.0.0 … 10.111.255.255  (1,048,576 địa chỉ)
Mỗi node nhận một khối con: cp1=10.244.0.0/24  w1=10.244.1.0/24  w2=10.244.2.0/24
  một khối /24 có 256 địa chỉ; 10.244.0.0/16 chứa tối đa 256 khối /24
Thử các dải hay gặp (đụng = chồng địa chỉ):
  dải                                  CIDR            đụng mạng node   đụng podSubnet   đụng serviceSubnet
  Calico (custom-resources mặc định)   192.168.0.0/16  ĐỤNG             không           không
  Flannel (mặc định)                   10.244.0.0/16   không            = chính nó      không
  kubeadm serviceSubnet mặc định       10.96.0.0/12    không            không           = chính nó
  Docker bridge mặc định               172.17.0.0/16   không            không           không</div>
<p>Hai con số đáng nhớ để tự tính lại: một khối <code>/24</code> có 256 địa chỉ, và <code>10.244.0.0/16</code> chứa 256 khối <code>/24</code> — vậy nếu mỗi node nhận một khối <code>/24</code> thì dải pod này đủ cho tối đa 256 node, và mỗi node có 256 địa chỉ cho tối đa 110 pod (<code>maxPods</code> mặc định của kubelet là 110 theo trang KubeletConfiguration). Dải chật hơn thì số node tối đa giảm theo; dải mạng node trùng dải pod thì không phải "chật" mà là "sai".</p>

<h3>7. Mã khởi đầu 4 — 04-chan-doan-tang.mjs: bảy phép thử, đi từ dưới lên</h3>
<p>"Pod không gọi được pod kia" là một câu mà nhiều tầng có thể làm đúng. Cách gỡ lỗi nhanh nhất là <em>chia đôi theo tầng</em> (kỹ thuật bạn đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-3-khoanh-vung">khoá gỡ lỗi có phương pháp, bài 1.3</a>): thử từ dưới lên, tầng nào hỏng đầu tiên thì nghi tầng đó. Bảy phép thử: P1 node↔node, P2 pod↔pod cùng node, P3 pod↔pod khác node, P4 gọi ClusterIP bằng số, P5 gọi tên Service, P6 gọi tên ngoài cụm, P7 từ ngoài vào cổng 80/443. Thêm P5b: giống P5 nhưng từ vùng tên KHÔNG có NetworkPolicy — phép rẻ nhất để phân biệt "CoreDNS hỏng" với "policy chặn DNS".</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">P1 node↔node</div><div class="lz-nsub">hỏng ⇒ mạng máy ảo/tường lửa/route — chưa phải Kubernetes</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">P2 / P3 pod↔pod cùng node / khác node</div><div class="lz-nsub">P2 hỏng ⇒ CNI trên node; P2 tốt mà P3 hỏng ⇒ đường giữa node (overlay, MTU, cổng đường hầm)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">P4 ClusterIP bằng số</div><div class="lz-nsub">hỏng ⇒ endpoint rỗng hoặc luật kube-proxy chưa nạp</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">P5 / P5b tên Service</div><div class="lz-nsub">P5 hỏng, P5b tốt ⇒ NetworkPolicy chặn 53; cả hai hỏng ⇒ CoreDNS/Corefile</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">P6 tên ngoài cụm</div><div class="lz-nsub">hỏng (mà P5 tốt) ⇒ forward, danh bạ thượng nguồn của node, NAT/egress</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">P7 từ ngoài vào</div><div class="lz-nsub">hỏng (mà P1–P6 tốt) ⇒ controller, IngressClass/Gateway, hostPort, TLS</div></div></div></div>
<p><strong>Ba từ ở bước 2 bạn chưa gặp nếu chỉ làm ứng dụng:</strong> <em>overlay</em> — CNI bọc gói tin của pod vào trong gói tin của node để nó đi qua mạng node (như bỏ thư vào phong bì ngoài); <em>cổng đường hầm</em> — cổng UDP/IP mà các node dùng để nhận gói đã bọc (ví dụ VXLAN dùng UDP 4789), tường lửa chặn cổng này thì pod khác node không nói chuyện được; <em>MTU</em> — kích thước gói tối đa trên một đường truyền; bọc thêm phong bì thì phần ruột phải nhỏ lại, nếu không gói lớn bị rớt âm thầm (gói nhỏ như ping vẫn qua, response lớn thì treo).</p>
<p>Chương trình 04 là một bộ suy luận tự viết: nó đọc tám kịch bản MẪU viết tay trong <code>trieu-chung.yaml</code> (không phải số đo từ cụm nào) và áp quy tắc "tầng hỏng đầu tiên từ dưới lên". Đây là một đoạn của quy tắc — mỗi dòng là một tầng:</p>
<pre><code class="language-javascript">  (p) =&gt; !p.P4 &amp;&amp; ['4 · Service / kube-proxy', 'gọi thẳng IP pod được nhưng ClusterIP thì không: endpoint rỗng hoặc luật kube-proxy chưa nạp (bài 6.4, 6.1)', 'kubectl get endpointslices + iptables-save | grep tên-Service'],
  (p) =&gt; !p.P5 &amp;&amp; p.P5b &amp;&amp; ['5a · NetworkPolicy chặn DNS', 'vùng tên không có policy hỏi tên được, vùng tên có policy thì không: egress tới kube-dns:53 (UDP và TCP) chưa mở (bài 6.3)', 'kubectl get netpol -n &lt;vùng-tên&gt; -o yaml'],
  (p) =&gt; !p.P5 &amp;&amp; ['5b · CoreDNS', 'IP thì thông, MỌI tên đều hỏng: CoreDNS không chạy, Corefile sai, Service kube-dns trống (bài 6.3)', 'kubectl -n kube-system get pods -l k8s-app=kube-dns + logs'],</code></pre>
<pre><code class="language-bash">node chay/cka-6-6-lab/04-chan-doan-tang.mjs</code></pre>
<div class="out">MÔ PHỎNG (bộ suy luận tự viết theo cây gỡ lỗi bài 6.1–6.5) — dữ liệu là KỊCH BẢN MẪU, không phải kết quả đo
P1 node↔node · P2 pod↔pod cùng node · P3 pod↔pod khác node · P4 ClusterIP · P5 tên Service · P5b như P5 từ vùng tên không policy · P6 tên ngoài · P7 từ ngoài vào
…
overlay-bi-chan        P1✓ P2✓ P3✗ P4✗ P5✗ P5b✗ P6✗ P7✗
  → nghi ngờ tầng 3 · đường giữa các node
    vì: cùng node thông, KHÁC node không: overlay/định tuyến CNI, MTU, tường lửa chặn cổng đường hầm (bài 6.2)
    lệnh đầu tiên: đo từ node: ip route, ss -u, kiểm tường lửa cổng của CNI
…
coredns-tat            P1✓ P2✓ P3✓ P4✓ P5✗ P5b✗ P6✗ P7✓
  → nghi ngờ tầng 5b · CoreDNS
    vì: IP thì thông, MỌI tên đều hỏng: CoreDNS không chạy, Corefile sai, Service kube-dns trống (bài 6.3)
    lệnh đầu tiên: kubectl -n kube-system get pods -l k8s-app=kube-dns + logs

netpol-chan-dns        P1✓ P2✓ P3✓ P4✓ P5✗ P5b✓ P6✗ P7✓
  → nghi ngờ tầng 5a · NetworkPolicy chặn DNS
    vì: vùng tên không có policy hỏi tên được, vùng tên có policy thì không: egress tới kube-dns:53 (UDP và TCP) chưa mở (bài 6.3)
    lệnh đầu tiên: kubectl get netpol -n &lt;vùng-tên&gt; -o yaml</div>
<p>Chú ý kịch bản <code>coredns-tat</code>: P4 ✓ (số thì thông) nhưng P5 ✗ và P6 ✗ — đây là "chữ ký" của DNS hỏng và là thứ bạn sẽ tạo ra thật ở G3. Chữ ký quan trọng hơn thông báo lỗi: <code>wget: bad address</code> có thể do CoreDNS tắt, do policy chặn 53, hay do Corefile sai — chỉ phép P4 và P5b mới phân biệt được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ lệnh ở tầng bạn quen thay vì tầng bị nghi.</strong> Người từng làm ứng dụng thường mở log ứng dụng trước (<code>kubectl logs</code>) rồi sửa thử mã. Với lỗi "gọi không được" ở bảy tầng trên, log ứng dụng thường chỉ nói "timeout" hoặc "no such host" — đúng cho mọi tầng. Phép thử P1–P7 mất ít phút và loại được cả tầng ngay từ lệnh thứ hai.</p></div>

<h3>8. Mã khởi đầu 5 — kubectl thật sinh Ingress, đối chiếu với hồ sơ</h3>
<p>Phần này chạy <code>kubectl</code> THẬT (v1.34.1, chỉ client, <code>--dry-run=client</code>, đặt <code>KUBECONFIG</code> trỏ tệp rỗng để không đụng cấu hình máy). Chương trình sinh Ingress bằng cờ <code>--rule</code>, rồi so <code>spec</code> với Ingress bạn đã viết tay trong <code>tot/edge.yaml</code> (sau khi sắp khoá). Dòng cuối cho thấy một điều hay quên: không có lệnh <code>kubectl create networkpolicy</code> — NetworkPolicy luôn phải viết tay (copy từ trang tài liệu — trong kỳ thi thực hành được mở tài liệu chính thức):</p>
<pre><code class="language-bash">KUBECONFIG=tmp/kube-trong node chay/cka-6-6-lab/05-kubectl-sinh.mjs</code></pre>
<div class="out">$ kubectl version --client -o yaml | grep gitVersion
  gitVersion: v1.34.1
$ kubectl create ingress labflow -n labflow --class=public --rule="labflow.example/api*=api:3000,tls=labflow-tls" --rule="labflow.example/*=web:80,tls=labflow-tls" --dry-run=client -o yaml
…
spec của Ingress kubectl sinh == spec của Ingress trong tot/edge.yaml ? GIỐNG NHAU
$ kubectl create networkpolicy x --dry-run=client -o yaml
error: Unexpected args: [networkpolicy x]</div>
<p>Hai câu hỏi cho bạn: (1) Ingress sinh bằng kubectl có <code>tls.hosts</code> chứa <code>labflow.example</code> — phép R12 kiểm điều gì liên quan đến nó? (2) Vì sao <code>secretName: labflow-tls</code> chưa đủ để HTTPS chạy, và R12 tra ở đâu để biết Secret có thật? (Gợi ý: sổ <code>tlsSecrets</code> trong <code>so-do-mang.yaml</code>, chụp từ <code>kubectl get secret -A --field-selector type=kubernetes.io/tls</code> — một bản chụp, không phải cụm sống.)</p>

<h3>9. Trên ba máy ảo của bạn: bản đồ, bảy phép thử, phá DNS, chặn mặc định (lệnh cho người học — không chạy ở máy soạn)</h3>
<p><strong>Điều kiện:</strong> cụm LabFlow ba node (cp1, w1, w2) từ chương 2–4 đang chạy (dựng theo bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>), CNI đã cài, bạn có kubeconfig quản trị ở máy làm việc và <code>sudo</code> trên node. Đổi tên node <code>w1</code>/<code>w2</code> và địa chỉ <code>192.168.56.x</code> trong lệnh cho khớp cụm của bạn. G4 cần CNI thực thi NetworkPolicy (Calico hoặc Cilium theo bài 6.2) — nếu cụm của bạn dùng kind với CNI mặc định, hãy kiểm tài liệu của kind/CNI đó trước khi tin kết quả, và ghi vào README bạn đã làm hay bỏ qua. <strong>Chỉ phá trên cụm lab:</strong> G3 tắt CoreDNS vài phút.</p>
<div class="callout warn"><p><strong>G1 — chụp bản đồ mạng thật vào hồ sơ (10 phút, chỉ đọc).</strong> Mỗi lệnh cho ra một trường của <code>so-do-mang.yaml</code> / <code>kubeadm.yaml</code>; sau đó chép số vào hồ sơ của bạn và chạy 01.</p></div>
<pre><code class="language-bash"># G1 — chụp bản đồ mạng thật của cụm vào hồ sơ (chỉ ĐỌC, không sửa gì). Chạy ở máy có kubeconfig quản trị; hai lệnh cuối chạy trên node.
kubectl get nodes -o custom-columns=NODE:.metadata.name,IP:.status.addresses[0].address,PODCIDR:.spec.podCIDR
kubectl -n kube-system get configmap kubeadm-config -o jsonpath='{.data.ClusterConfiguration}' | grep -A4 '^networking'
kubectl -n kube-system get configmap kube-proxy -o jsonpath='{.data.config&#92;.conf}' | grep -E '^(mode|clusterCIDR):'
kubectl -n kube-system get service kube-dns -o jsonpath='{.spec.clusterIP}{"&#92;n"}'
kubectl -n kube-system get configmap coredns -o jsonpath='{.data.Corefile}'
kubectl get ippools -o jsonpath='{.items[*].spec.cidr}{"&#92;n"}'   # chỉ khi CNI là Calico
kubectl get ingressclass
sudo grep -E '^(clusterDNS|clusterDomain|resolvConf)' -A1 /var/lib/kubelet/config.yaml   # trên một node
sudo ss -ltnp | grep -E ':(80|443)[[:space:]]'                                            # trên một node: ai giữ cổng 80/443</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh 1 liệt kê ba node với IP và cột PODCIDR (cột này chỉ phản ánh IP pod thật nếu CNI dùng podCIDR của Node — bài 6.1 đã nói); lệnh 2 in khối <code>networking</code> có <code>dnsDomain</code>, <code>podSubnet</code>, <code>serviceSubnet</code>; lệnh 3 in dòng <code>mode:</code> (có thể rỗng — rỗng nghĩa là mặc định) và <code>clusterCIDR:</code>; lệnh 4 in một địa chỉ — với <code>serviceSubnet 10.96.0.0/12</code> bạn mong thấy <code>10.96.0.10</code>; lệnh 5 in nguyên văn Corefile (đối chiếu với mẫu của bài 6.3); lệnh 6 in dải IPPool nếu bạn dùng Calico. <strong>Đạt khi:</strong> bạn điền xong <code>so-do-mang.yaml</code>, <code>01-kiem-mang.mjs</code> trên hồ sơ của bạn in 0 lỗi, và <code>clusterDNS</code> của kubelet bằng clusterIP của kube-dns.</p></div>
<div class="callout warn"><p><strong>G2 — bảy phép thử khi cụm khoẻ (15 phút).</strong> Ba pod nhỏ được ghim vào node bằng <code>--overrides</code> với <code>nodeName</code> (bỏ qua scheduler — chỉ dùng để thử), một Service cho <code>web-w2</code>, rồi bảy phép P1–P7. Mỗi phép in <code>OK</code> hoặc <code>HONG</code>; dòng P7 in mã HTTP.</p></div>
<pre><code class="language-bash"># G2 — bảy phép thử từng tầng (P1–P7). Cần node tên w1, w2 (đổi cho khớp cụm của bạn) và cụm đang khoẻ.
kubectl create namespace moc6
kubectl -n moc6 run web-w1 --image=nginx:1.27 --overrides='{"spec":{"nodeName":"w1"}}'
kubectl -n moc6 run web-w2 --image=nginx:1.27 --overrides='{"spec":{"nodeName":"w2"}}'
kubectl -n moc6 run probe-w1 --image=busybox:1.36 --overrides='{"spec":{"nodeName":"w1"}}' -- sleep 3600
kubectl -n moc6 expose pod web-w2 --port=80 --name=web-w2
kubectl -n moc6 wait --for=condition=Ready pod --all --timeout=120s
kubectl apply -f https://k8s.io/examples/admin/dns/dnsutils.yaml    # pod dnsutils của bài 6.3 (vùng tên default)

W1IP=$(kubectl -n moc6 get pod web-w1 -o jsonpath='{.status.podIP}')
W2IP=$(kubectl -n moc6 get pod web-w2 -o jsonpath='{.status.podIP}')
SVC=$(kubectl -n moc6 get service web-w2 -o jsonpath='{.spec.clusterIP}')
T="kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3"

ping -c1 -W2 192.168.56.12 &gt; /dev/null &amp;&amp; echo "P1 OK" || echo "P1 HONG"      # chạy trên cp1 hoặc w1: node → node
$T http://$W1IP   &amp;&amp; echo "P2 OK" || echo "P2 HONG"                          # pod → pod CÙNG node (probe-w1 và web-w1 cùng w1)
$T http://$W2IP   &amp;&amp; echo "P3 OK" || echo "P3 HONG"                          # pod → pod KHÁC node (web-w2 ở w2)
$T http://$SVC    &amp;&amp; echo "P4 OK" || echo "P4 HONG"                          # ClusterIP bằng số
$T http://web-w2  &amp;&amp; echo "P5 OK" || echo "P5 HONG"                          # tên Service (cần CoreDNS)
kubectl exec dnsutils -- nslookup kubernetes.io &amp;&amp; echo "P6 OK" || echo "P6 HONG"   # tên NGOÀI cụm (cần forward)
curl -s -o /dev/null -w '%{http_code}&#92;n' -H 'Host: labflow.example' http://192.168.56.11/   # P7: từ ngoài vào cổng vào (nếu đã cài controller ở bài 6.5)

# Look one layer below P4 (read-only): the Service must have an endpoint
kubectl -n moc6 get endpointslices -l kubernetes.io/service-name=web-w2      # cột ENDPOINTS phải có IP pod web-w2:80
sudo iptables-save | grep web-w2                                                # chạy trên w2 (hoặc node bất kỳ); kube-proxy chế độ iptables: phải thấy luật KUBE-SVC/KUBE-SEP
# nếu kube-proxy chạy ipvs thì dùng: sudo ipvsadm -Ln   (ClusterIP của Service phải liệt kê IP pod làm real server)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl get pods -o wide -n moc6</code> (chạy thêm nếu muốn xem) cho ba pod STATUS <code>Running</code> với NODE đúng <code>w1</code>, <code>w2</code>; P1–P6 cùng in <code>OK</code>; <code>nslookup kubernetes.io</code> in một địa chỉ trả lời (cần cụm ra được Internet). P7 in <code>200</code> nếu bạn đã cài controller và Ingress ở bài 6.5 cho host <code>labflow.example</code>; nếu chưa cài thì ghi "P7 chưa áp dụng" vào hồ sơ và đừng điền <code>true</code>. Hai lệnh cuối của script là chỉ đọc và dùng để nhìn tầng nằm dưới P4: <code>get endpointslices</code> phải cho thấy IP pod của <code>web-w2</code> trong cột ENDPOINTS (nếu rỗng, Service không chọn được pod nào — kiểm nhãn <code>run: web-w2</code> và readiness), còn <code>iptables-save | grep web-w2</code> trên w2 phải in các luật <code>KUBE-SVC-…</code>/<code>KUBE-SEP-…</code> trỏ tới IP pod đó (nếu kube-proxy chạy ipvs thì dùng <code>ipvsadm -Ln</code>). Cần thấy IP pod trong endpoint; P4 hỏng mà endpoint đầy đủ thì nghi luật kube-proxy chưa nạp. <strong>Đạt khi:</strong> bạn có sáu dòng OK (P1–P6) cùng lệnh đã gõ, hoặc bảy nếu có cổng vào, và endpoint của <code>web-w2</code> chứa IP pod.</p></div>
<div class="callout warn"><p><strong>G3 — phá MỘT tầng rồi khôi phục (10 phút).</strong> Tắt CoreDNS, đo P4, P5 và P6, bật lại. Lệnh nhớ số bản sao cũ trước khi phá để khôi phục đúng số cũ. Phép P5 (và P6) có thể chờ vài chục giây vì trình phân giải thử lại trước khi bỏ cuộc.</p></div>
<pre><code class="language-bash"># G3 — cố ý phá MỘT tầng (DNS) rồi đọc "chữ ký" và khôi phục. Chỉ làm trên cụm lab.
N=$(kubectl -n kube-system get deployment coredns -o jsonpath='{.spec.replicas}')   # nhớ số bản sao cũ
echo "coredns has $N replicas"
kubectl -n kube-system scale deployment coredns --replicas=0
SVC=$(kubectl -n moc6 get service web-w2 -o jsonpath='{.spec.clusterIP}')
T="kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3"
$T http://$SVC   &amp;&amp; echo "P4 OK (IP still works)" || echo "P4 HONG"
$T http://web-w2 &amp;&amp; echo "P5 OK" || echo "P5 HONG (name does not resolve)"
kubectl exec dnsutils -- nslookup kubernetes.io &amp;&amp; echo "P6 OK" || echo "P6 HONG"   # có thể chờ ~10–15 giây (nslookup thử lại)
kubectl -n kube-system scale deployment coredns --replicas=$N
kubectl -n kube-system rollout status deployment coredns
$T http://web-w2 &amp;&amp; echo "P5 OK (restored)" || echo "P5 still HONG"
kubectl exec dnsutils -- nslookup kubernetes.io &gt; /dev/null &amp;&amp; echo "P6 OK (restored)" || echo "P6 still HONG"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> sau khi <code>scale … --replicas=0</code>, <code>kubectl -n kube-system get pods -l k8s-app=kube-dns</code> không còn pod nào; P4 vẫn <code>OK</code> (gọi bằng số thì không cần DNS) còn P5 và P6 đều <code>HONG</code> (cả hai cần CoreDNS: P6 vì <code>dnsutils</code> cũng hỏi kube-dns để phân giải tên ngoài) — đúng "chữ ký" của kịch bản <code>coredns-tat</code>; sau khi scale lại, <code>rollout status</code> báo deployment "successfully rolled out" và P5, P6 quay về <code>OK</code>. <strong>Đạt khi:</strong> bạn ghi được hai cột "khi phá" và "sau khôi phục" cho P4/P5/P6 — đó là mục <code>phaMotTang</code> của hồ sơ Mốc 6.</p></div>
<div class="callout warn"><p><strong>G4 — chặn mặc định trong một vùng tên, mở DNS và một đường duy nhất (15 phút).</strong> Bốn NetworkPolicy trong vùng tên <code>moc6</code>: chặn hết hai chiều, mở DNS, cho <code>probe-w1</code> gọi <code>web-w2</code> cổng 80 (cả hai đầu). Rồi chứng minh một luồng CHO, một luồng CHẶN, và pod ở vùng tên khác không bị ảnh hưởng.</p></div>
<pre><code class="language-bash"># G4 — chặn mặc định trong vùng tên moc6, mở DNS và MỘT đường đi; rồi chứng minh luồng nào cho, luồng nào chặn. Cần CNI thực thi NetworkPolicy (Calico/Cilium).
kubectl -n moc6 apply -f - &lt;&lt;'YAML'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-all }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: probe-to-web-w2 }
spec:
  podSelector: { matchLabels: { run: probe-w1 } }
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector: { matchLabels: { run: web-w2 } }
      ports: [{ protocol: TCP, port: 80 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: web-w2-from-probe }
spec:
  podSelector: { matchLabels: { run: web-w2 } }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector: { matchLabels: { run: probe-w1 } }
      ports: [{ protocol: TCP, port: 80 }]
YAML
T="kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3"
W1IP=$(kubectl -n moc6 get pod web-w1 -o jsonpath='{.status.podIP}')
$T http://web-w2 &amp;&amp; echo "ALLOWED probe -&gt; web-w2 (by name, so DNS works)" || echo "FAILED probe -&gt; web-w2"
$T http://$W1IP  &amp;&amp; echo "UNEXPECTED: probe -&gt; web-w1 works" || echo "BLOCKED probe -&gt; web-w1 (as intended)"
kubectl exec dnsutils -- nslookup kubernetes.io &gt; /dev/null &amp;&amp; echo "dnsutils (namespace default, no policy) still resolves names"
kubectl delete pod dnsutils --ignore-not-found
kubectl delete namespace moc6      # dọn</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl -n moc6 get networkpolicy</code> liệt kê bốn policy; dòng đầu của phép thử in <code>ALLOWED probe -&gt; web-w2</code> (DNS vẫn chạy nhờ <code>allow-dns</code>); dòng thứ hai in <code>BLOCKED probe -&gt; web-w1</code> sau chừng ba giây chờ (gói bị bỏ nên là timeout chứ không phải "connection refused"); dòng thứ ba in rằng <code>dnsutils</code> ở vùng tên <code>default</code> vẫn phân giải tên. Nếu dòng thứ hai in <code>UNEXPECTED</code> thì CNI của bạn không thực thi NetworkPolicy — R05 của bài chính là phép kiểm bắt tình huống này. <strong>Đạt khi:</strong> đúng một luồng ALLOWED và một luồng BLOCKED bằng lệnh thật, DNS chạy trong lúc default-deny đang bật.</p></div>

<p>Bốn script trên đã được kiểm CÚ PHÁP bằng <code>bash -n</code> ở máy soạn (đây chỉ là kiểm cú pháp, KHÔNG phải chạy thật — máy soạn không có cụm):</p>
<div class="out">bash -n c-g1.sh: cú pháp hợp lệ
bash -n c-g2.sh: cú pháp hợp lệ
bash -n c-g3.sh: cú pháp hợp lệ
bash -n c-g4.sh: cú pháp hợp lệ</div>

<h3>10. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<ul><li><strong>Bậc 1 (hướng nghĩ):</strong> đừng đọc cả 14 dòng ✗ một lần. Nhóm theo tệp: dòng nào chỉ liên quan <code>kubeadm.yaml</code>, dòng nào cần hai tệp so với nhau (R06 cần <code>kubeadm.yaml</code> và <code>dich-vu.yaml</code>). Mỗi dòng ✗ có chữ sau mũi tên ←: đó là "dữ kiện", không phải "đáp án".</li><li><strong>Bậc 2 (khoanh vùng):</strong> R01–R03 chỉ nằm ở <code>so-do-mang.yaml</code> và <code>kubeadm.yaml</code>; R04–R05 ở <code>cni.yaml</code>; R06–R08 ở <code>kubeadm.yaml</code>, <code>Corefile</code>, <code>resolv-thuong-nguon.conf</code>; R09 và R14 ở <code>netpol.yaml</code>; R10–R11 ở <code>dich-vu.yaml</code> và <code>workload.yaml</code>; R12–R13 ở <code>edge.yaml</code>. Với R09 và R14, đọc lại ma trận 02 để xem policy nào "đang chọn" pod đó.</li><li><strong>Bậc 3 (gần lời giải):</strong> R02 chỉ cần so hai podCIDR; R03 sai một chữ; R08 là địa chỉ <code>127.0.0.53</code> (cổng nghe cục bộ của systemd-resolved — bài 6.3); R09 là một phần tử <code>to</code> thiếu một khoá; R14 là một khoá rỗng trong <code>from</code>; R13 là một workload thừa. Chỗ sửa chính xác ở phần lời giải.</li></ul>

<h3>11. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Hai tác vụ ngắn, làm trên một cụm trống (hoặc chỉ viết tệp rồi chấm bằng 07). Đây là bài luyện kỹ năng viết nhanh YAML mạng và tính địa chỉ; đề thi thật khác và không được công bố.</p>
<div class="callout ok"><p><strong>Tác vụ A (8 phút).</strong> Vùng tên <code>data</code> có pod <code>db</code> (nhãn <code>app=db</code>, cổng 5432) và pod <code>cache</code> (nhãn <code>app=cache</code>, cổng 6379). Hiện chưa có NetworkPolicy nào. Viết NetworkPolicy <code>db-chi-api</code> trong <code>data</code> sao cho: <code>db</code> chỉ nhận TCP 5432 từ pod nhãn <code>app=labflow-api</code> ở vùng tên <code>labflow</code>; pod <code>web</code> của <code>labflow</code> KHÔNG vào được <code>db</code>; <code>cache</code> không bị ảnh hưởng. Lưu vào <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Tác vụ B (6 phút).</strong> Đội mới có mạng node <code>10.50.0.0/20</code>; VPN công ty chiếm <code>10.8.0.0/16</code>; Docker bridge chiếm <code>172.17.0.0/16</code>. Viết <code>ClusterConfiguration</code> (podSubnet đủ cho ít nhất 64 khối <code>/24</code>, serviceSubnet ít nhất 4096 địa chỉ, không dải nào chồng nhau hay chồng ba dải đã bị chiếm) và <code>KubeletConfiguration</code> có <code>clusterDNS</code> đúng. Lưu vào <code>de-thi/nop-b-….yaml</code>. Kiểm bằng <code>kubeadm init --config … --dry-run</code> trên máy ảo của bạn.</p></div>
<div class="callout ok"><p><strong>Công thức cho tác vụ B.</strong> Số khối /24 trong một dải /N là 2^(24−N); số địa chỉ của một dải /N là 2^(32−N). "Chồng dải" nghĩa là hai dải có chung ít nhất một địa chỉ (dải này nằm trọn trong dải kia cũng là chồng). Mỗi node nhận một khối /24 của podSubnet, nên "64 khối /24" cần 2^(24−N) ≥ 64. Ví dụ: /16 → 2^8 = 256 khối; /18 → 2^6 = 64 khối; /20 → 2^12 = 4096 địa chỉ.</p></div>
<p>Bộ chấm 07 chạy trên chín bài nộp mẫu (một đúng và ba hoặc bốn sai mỗi tác vụ). Với tác vụ A nó dùng nền SẠCH (chỉ có policy của bài nộp) — vì nếu giữ policy egress của <code>labflow</code> thì chúng che mất lỗi OR, đúng bài học ở mục 5:</p>
<pre><code class="language-bash">node chay/cka-6-6-lab/07-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (bộ chấm tự viết cho bài tập luyện, không phải bộ chấm của Linux Foundation)
Tác vụ A — NetworkPolicy cho db ở vùng tên data:
  ✗ nop-a-chan-ca-vung.yaml ← tam/probe → data/cache:6379 phải CHO (không đụng pod khác): bộ đánh giá ra CHẶN
  ✓ nop-a-dung.yaml
  ✗ nop-a-sai-hoac.yaml ← labflow/web → data/db:5432 phải CHẶN: bộ đánh giá ra CHO
  ✗ nop-a-thieu-ns.yaml ← labflow/api → data/db:5432 phải CHO: bộ đánh giá ra CHẶN
Tác vụ B — kế hoạch địa chỉ cho cụm của đội mới:
  ✗ nop-b-chong-node.yaml ← podSubnet 10.50.0.0/16 chồng mạng node 10.50.0.0/20
  ✗ nop-b-chong-vpn.yaml ← podSubnet 10.8.0.0/16 chồng VPN 10.8.0.0/16
  ✓ nop-b-dung.yaml
  ✗ nop-b-qua-nho.yaml ← podSubnet 10.64.0.0/20 chỉ chứa 16 khối /24 (cần ≥ 64)
  ✗ nop-b-sai-dns.yaml ← clusterDNS 10.96.0.1 ≠ địa chỉ thứ 10 của 10.96.0.0/16 (10.96.0.10)</div>
<p><strong>Lời giải tác vụ A.</strong> Một phần tử <code>from</code> chứa CẢ <code>namespaceSelector</code> lẫn <code>podSelector</code> (AND), <code>podSelector</code> ở <code>spec</code> chọn đúng <code>app: db</code> (để <code>cache</code> không bị cô lập), <code>policyTypes: [Ingress]</code> và cổng 5432:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-chi-api
  namespace: data
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: labflow
          podSelector:
            matchLabels:
              app: labflow-api
      ports:
        - protocol: TCP
          port: 5432</code></pre>
<p>Kiểm trên cụm: <code>kubectl -n data describe networkpolicy db-chi-api</code> cho thấy khối <code>Allowing ingress traffic</code> với đúng một nguồn; rồi thử từ pod <code>api</code> (phải thông) và từ pod <code>web</code> (phải timeout). <strong>Lời giải tác vụ B:</strong> <code>/18</code> trở lên là đủ cho 64 khối (một <code>/16</code> có 256 khối, <code>/18</code> có 64); dải Service từ <code>/20</code> trở lên có từ 4096 địa chỉ; clusterDNS là địa chỉ thứ 10 của dải Service (<code>10.96.0.10</code> với <code>10.96.0.0/16</code>). Bài nộp đúng mẫu:</p>
<pre><code class="language-yaml"># Cụm dành cho đội mới. Mạng node: 10.50.0.0/20. Dải đã bị chiếm: VPN công ty 10.8.0.0/16, Docker bridge 172.17.0.0/16.
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
networking:
  podSubnet: 10.64.0.0/16
  serviceSubnet: 10.96.0.0/16
  dnsDomain: cluster.local
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
clusterDNS:
  - 10.96.0.10
clusterDomain: cluster.local</code></pre>

<h3>12. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Đọc lỗi <code>hong/</code></td><td>3</td><td>14 dòng ✗ đều có "triệu chứng" và "chỗ sửa" đúng; có thứ tự ưu tiên có lý do (bẫy mục 4)</td></tr>
<tr><td>Ma trận và AND/OR</td><td>1,5</td><td>giải thích đúng R14 và vì sao hai đầu egress/ingress có thể che lỗi của nhau</td></tr>
<tr><td>Địa chỉ</td><td>1</td><td>tự tính lại số khối <code>/24</code> của một dải <code>/16</code> và chỉ ra dải Calico mặc định đụng mạng node nào</td></tr>
<tr><td>Chẩn đoán từng tầng</td><td>1,5</td><td>với ba kịch bản của 04: lệnh đầu tiên đúng và lý do loại tầng thấp hơn</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>bài nộp A và B đều qua 07</td></tr>
<tr><td>Bằng chứng trên cụm thật</td><td>2</td><td>output G1–G4 kèm lệnh; G3 có cả hai cột "khi phá"/"sau khôi phục"</td></tr>
</tbody></table>

<h3>13. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<table><thead><tr><th>Bộ kiểm tĩnh BẮT được</th><th>Bộ kiểm tĩnh BỎ SÓT</th></tr></thead><tbody>
<tr><td>hai tệp nói hai con số khác nhau (dải, tên, cổng, nhãn)</td><td>CNI có thật sự chạy trên mỗi node, có cấp IP không</td></tr>
<tr><td>Service trỏ vào nhãn/cổng không tồn tại</td><td>luật kube-proxy thật trên node; MTU (kích thước gói tối đa, xem mục 7); tường lửa chặn cổng đường hầm của CNI (cổng nhận gói overlay, xem mục 7)</td></tr>
<tr><td>policy cho/chặn sai theo luật cộng dồn</td><td><code>ipBlock</code>, <code>endPort</code>, cổng đặt tên, và các CRD chính sách riêng của CNI</td></tr>
<tr><td>vòng lặp forward do nameserver loopback</td><td>danh bạ thượng nguồn thật của node có đúng như bản chụp bạn dán vào không</td></tr>
</tbody></table>
<p>Hai chuyện có thật cho thấy khoảng cách đó. Một: trên k8s.af có bản tổng hợp vụ Datadog ngày 08/03/2023 — một bản cập nhật systemd ảnh hưởng tới route do Cilium quản lý; không tệp cấu hình nào của cụm sai, vấn đề nằm ở tương tác giữa hệ điều hành và CNI trên node. Kiểm chéo tệp không thể thấy điều đó; chỉ phép thử trên cụm sống (P1–P3) mới thấy. Hai, sự cố của chính cuongthai.com ngày 18/08/2026: build xanh, đẩy xanh, tráo xanh mà API chết 502 khoảng bảy phút vì nhầm Dockerfile — bài học "build xanh không có nghĩa là ảnh chạy được". Phiên bản mạng cụm của câu đó: <em>hồ sơ xanh không có nghĩa là mạng thông</em>. Vì vậy mốc dự án đòi cả hai: hồ sơ qua kiểm chéo VÀ bảy phép thử đo thật.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Kho các bản tổng hợp sự cố thật của nhiều tổ chức, gồm cả sự cố mạng; đọc để thấy lỗi cụm hiếm khi nằm ở đúng một tệp.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin điểm 14/14 của bộ kiểm hơn tin phép thử.</strong> Bộ kiểm chỉ xanh khi hồ sơ <em>khớp nhau</em>; nếu cả hai tệp cùng sai một chỗ (ví dụ cả <code>kubeadm.yaml</code> và <code>cni.yaml</code> cùng ghi nhầm một dải chồng mạng node), R04 vẫn ✓ còn R01 mới bắt. Ngược lại hồ sơ có thể đúng hoàn toàn mà node thứ ba chưa nạp CNI. Hai nguồn bằng chứng — tệp tĩnh và phép đo sống — bổ sung chứ không thay nhau.</p></div>

<h3>14. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>Mạng của cuongthai.com là: Cloudflare → nginx → Docker Compose trên một VPS. Đối chiếu từng mảnh của hồ sơ mạng: tên service trong Compose đóng vai Service + CoreDNS (container gọi nhau bằng tên); mạng Compose đóng vai mạng pod; cổng 80/443 do nginx giữ đóng vai controller giữ cổng vào (R13: chỉ một chủ); còn NetworkPolicy thì Compose không có tương đương trực tiếp — muốn tách thì dựng nhiều network trong Compose hoặc dùng tường lửa của VPS. Không có dải pod, không có CNI, không có Corefile; hồ sơ mạng của cuongthai.com thu lại thành một tệp Compose, một cấu hình nginx và vài luật tường lửa — và một người vận hành duy nhất giữ cả ba trong đầu. Cơ chế của bài này chỉ đáng dùng khi có nhiều đội cần cách ly mạng với nhau trên cùng hạ tầng, nhiều node cần một cách thống nhất cấp IP và phân giải tên, và cần "hợp đồng luồng" kiểm được bằng máy. Một VPS + script vẫn đủ khi chỉ có một đội, một máy, vài container.</p>

<h3>15. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ mạng trong Git, kiểm chéo trong CI:</strong> kubeadm config, manifest CNI, Corefile, NetworkPolicy nằm cùng repo; merge request chạy bộ kiểm chéo giống 01 (nhiều đội dùng công cụ kiểm manifest có sẵn cộng vài phép tự viết). Thay đổi dải địa chỉ của cụm đang chạy là việc phải có change request và kế hoạch di cư (bài 6.1, 6.2), không phải một dòng sửa.</li><li><strong>Runbook theo tầng:</strong> bảy phép thử của bài này thành một trang runbook "pod không gọi được pod" — ai trực cũng đi theo cùng thứ tự, ghi lại lệnh nào ra gì.</li><li><strong>NetworkPolicy là hợp đồng:</strong> bảng luồng "cho/chặn" được duyệt bởi cả đội ứng dụng lẫn đội nền tảng; thêm luồng mới = thêm một dòng vào hợp đồng và một luật vào policy.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng CNI, CoreDNS, kube-proxy và NetworkPolicy vẫn là việc của đội — và nâng cấp add-on mạng vẫn phải kiểm lại bảy phép thử sau mỗi lần nâng. Ở EKS, CNI mặc định cấp IP pod từ VPC của AWS nên kế hoạch địa chỉ là kế hoạch VPC (đọc tài liệu EKS).</li><li><strong>Intern DevOps tuần đầu:</strong> thường được giao đọc, chạy kiểm, ghi runbook và dựng cụm lab — không ai trao quyền sửa chính sách mạng của cụm sản xuất cho người mới. Chứng minh bằng bảy phép thử và một bản hồ sơ đã kiểm là cách ghi điểm.</li></ul>

<h3>16. Phỏng vấn viên sẽ hỏi</h3>
<ul><li><strong>Intern/fresher — "Pod A không gọi được Service B. Bạn kiểm gì đầu tiên?"</strong> Mẫu: đi từ dưới lên — Service có endpoint không (<code>kubectl get endpointslices</code>), gọi thẳng IP pod, gọi ClusterIP bằng số, rồi mới gọi bằng tên; tầng nào hỏng đầu tiên thì nghi tầng đó. Đào sâu: "vì sao gọi bằng số trước bằng tên?" — để tách DNS ra khỏi phần còn lại. Lỗi hay gặp: restart pod ngay, hoặc chỉ đọc log ứng dụng.</li><li><strong>Fresher — "Bật default-deny egress xong mọi thứ chết, vì sao?"</strong> Mẫu: pod cần egress tới kube-dns cổng 53, UDP và TCP; policy mở DNS phải chọn đúng vùng tên kube-system và nhãn <code>k8s-app=kube-dns</code>. Đào sâu: "vì sao cả TCP?" — phản hồi DNS lớn có thể chuyển sang TCP. Lỗi hay gặp: chỉ mở UDP, hoặc chỉ viết <code>podSelector</code> khiến luật tìm kube-dns ngay trong vùng tên của policy.</li><li><strong>1–2 năm — "Dải pod của cụm đang chạy đụng dải VPN mới của công ty. Làm sao?"</strong> Mẫu: triệu chứng là pod không tới được máy trong dải trùng; dải còn nằm ở nhiều nơi (kubeadm, kube-proxy, CNI, podCIDR từng node) nên đổi nóng không phải một dòng cấu hình — thường là dựng cụm mới/di cư theo kế hoạch, hoặc đổi phía VPN. Đào sâu: "phòng từ đầu thế nào?" — lập bảng địa chỉ trước khi <code>kubeadm init</code> và kiểm bằng bước R01. Lỗi hay gặp: nghĩ chỉ cần sửa ConfigMap kube-proxy.</li><li><strong>3+ năm — "Thiết kế mạng cho cụm nhiều node, nhiều đội."</strong> Mẫu: bảng địa chỉ có chỗ lớn (pod, Service, node, VPN) và số node tối đa tính được; chọn CNI theo vận hành chứ không theo danh sách tính năng (bốn câu hỏi của bài 6.2); default-deny từng vùng tên cộng hợp đồng luồng; CoreDNS đủ bản sao và cân nhắc bộ nhớ đệm DNS cục bộ trên node (NodeLocal DNSCache là add-on có trong tài liệu); kiểm bảy tầng sau mỗi lần nâng CNI. Đào sâu: "đo thế nào rằng policy đúng?" — bảng luồng kỳ vọng kiểm bằng máy cộng phép thử trên cụm sống. Lỗi hay gặp: chỉ nói tên sản phẩm.</li></ul>

<h3>17. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép R15 của riêng bạn vào <code>01-kiem-mang.mjs</code>: "mỗi vùng tên ứng dụng phải có policy default-deny" — rồi viết một chỗ phá mới trong <code>PHA</code> để R15 bắt.</li><li>Mở rộng bộ đánh giá NetworkPolicy để hiểu <code>ipBlock</code> và <code>endPort</code> (đọc trang tài liệu); thêm hai dòng vào <code>luong-ky-vong.yaml</code> dùng chúng.</li><li>Tính ngược: với dải pod <code>/18</code> và khối <code>/26</code> mỗi node (như <code>blockSize: 26</code> của Calico), cụm chứa tối đa bao nhiêu khối — và vì sao con số đó không phải số node tối đa? (Gợi ý: một node có thể xin nhiều khối.)</li></ul>

<h3>🛠 Mốc dự án 6 — mạng cụm kiểm từng tầng + CoreDNS</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–5). Mốc 5 chứng minh bạn <em>giao</em> được cụm cho người khác; mốc 6 chứng minh bạn <em>đo</em> được mạng của cụm từng tầng, biết một tầng hỏng trông thế nào, và chặn mặc định mà không giết DNS.</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc6/</code> trong Git gồm: <code>hoso/tot/</code> (mười tệp hồ sơ mạng của CỤM CỦA BẠN, điền từ G1), <code>ho-so-moc6.yaml</code> (số đo thật), <code>docs/kiem-mang.txt</code> (output 01 trên hồ sơ của bạn, 0 lỗi), <code>docs/bay-phep-thu.txt</code> (output G2), <code>docs/pha-dns.txt</code> (G3, hai cột trước/sau), <code>docs/netpol.txt</code> (G4), <code>docs/cham-moc6.txt</code> và <code>README.md</code>.</li><li><code>node 01-kiem-mang.mjs hoso/tot</code> in 0 lỗi TRƯỚC khi bạn áp thay đổi lên cụm (bạn có thể thêm phép kiểm của riêng mình, miễn README giải thích).</li><li>Bảy phép thử P1–P7 có lệnh và kết quả; P7 chỉ điền khi bạn đã có cổng vào thật.</li><li>Một lần phá DNS (hoặc một lần chặn DNS bằng NetworkPolicy) với đúng chữ ký, và lệnh khôi phục đã chạy.</li><li>Ít nhất một vùng tên có default-deny kèm allow-dns, một luồng được chứng minh CHO và một luồng được chứng minh CHẶN bằng lệnh thật.</li><li><code>node 06-cham-moc6.mjs ho-so-moc6.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — đừng điền số cho đẹp; nếu một mục không làm được, ghi lý do trong README.</li><li>README liệt kê lệnh đã cho ra từng trường của <code>ho-so-moc6.yaml</code>, một đoạn "điều gì ngoài kế hoạch đã xảy ra", và trường <code>deTai</code> kèm một dòng theo bảng dưới. Repo có tag <code>moc-6</code>.</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Làm thêm kịch bản phá thứ hai: <code>netpol-dns</code> — áp default-deny egress mà KHÔNG mở DNS, đọc chữ ký (P4 ✓, P5 ✗, P5b ✓), rồi sửa bằng allow-dns.</li><li>Đo P5 trước và sau khi bạn thêm <code>ndots:2</code> vào <code>dnsConfig</code> của một pod (bài 6.3) và ghi lại khác biệt bạn quan sát được.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Bảng ba dòng luồng của đồ án (web → api, api → db, ai không được gọi db) và vì sao nhóm nên có hợp đồng luồng thay vì "ai cũng gọi được ai"</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Thêm ít nhất ba dòng vào hợp đồng luồng (thanh toán chỉ nhận từ lõi; không ai đi từ cổng vào thẳng tới db) và một phép kiểm R15 của riêng bạn</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Đây là mốc nặng nhất của đề tài này: hai vùng tên, default-deny cho cả hai, và dòng "đội A không gọi được gì của đội B" trong ma trận (chương 8 sẽ ghép thêm quota và RBAC — tạm hiểu: hạn mức tài nguyên và quyền)</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Một vùng tên riêng cho việc AI chỉ được gọi ra một dịch vụ lưu trữ; ghi vì sao nó không cần vào db (chương 7 dạy taint để node GPU chỉ nhận pod đúng loại)</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: luồng nào trong đề tài của bạn quan trọng nhất phải chặn, và bạn đo nó bằng lệnh nào</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-mang.mjs</code> trên hồ sơ của bạn in 0 lỗi trước khi áp lên cụm.</li><li>P1–P6 (và P7 nếu có cổng vào) có lệnh và kết quả; phá DNS đúng chữ ký rồi khôi phục.</li><li>Có default-deny kèm allow-dns, một luồng CHO và một luồng CHẶN bằng lệnh thật.</li><li><code>06-cham-moc6.mjs</code> in <code>Điểm: 10/10</code> và README ghi lệnh cho từng trường; repo có tag <code>moc-6</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-6</code></li><li>tệp <code>docs/kiem-mang.txt</code> và dòng cuối của <code>docs/cham-moc6.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: a            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  loiKiemChieo: 0   # số dòng ✗ của 01-kiem-mang.mjs trên hồ sơ của bạn
mang:
  mangNode: 192.168.56.0/24
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12
  kubeDnsIP: 10.96.0.10
  dnsDomain: cluster.local
  kubeProxyMode: iptables
  cni: calico
# bảy phép thử khi cụm KHOẺ — mỗi phép: mã, lệnh đã gõ, kết quả
tang:
  - { ma: P1,  lenh: "ping -c1 192.168.56.12 (từ cp1)",                          ketQua: true }
  - { ma: P2,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://&lt;IP web-w1&gt;",       ketQua: true }
  - { ma: P3,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://&lt;IP web-w2&gt;",       ketQua: true }
  - { ma: P4,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://&lt;ClusterIP web-w2&gt;", ketQua: true }
  - { ma: P5,  lenh: "kubectl -n moc6 exec probe-w1 -- wget -q -O /dev/null -T 3 http://web-w2",            ketQua: true }
  - { ma: P6,  lenh: "kubectl exec dnsutils -- nslookup kubernetes.io",                                      ketQua: true }
  - { ma: P7,  lenh: "curl -s -o /dev/null -w '%{http_code}' -H 'Host: labflow.example' http://192.168.56.11/", ketQua: true }
# cố ý phá MỘT tầng rồi khôi phục: tang = dns | netpol-dns
phaMotTang:
  tang: dns
  cachPha: "kubectl -n kube-system scale deployment coredns --replicas=0"
  khiPha: { P4: true, P5: false, P6: false }   # đo ở G3
  khoiPhuc: "kubectl -n kube-system scale deployment coredns --replicas=2"
  sauKhoiPhuc: { P5: true, P6: true }
netpol:
  macDinhChan: true      # có default-deny ở ít nhất một vùng tên
  dnsVanHoat: true       # sau default-deny + allow-dns, P5 vẫn true trong vùng tên đó
  luongChan: 1           # số luồng bạn chứng minh BỊ CHẶN bằng lệnh thật
  luongCho: 1            # số luồng bạn chứng minh được PHÉP bằng lệnh thật
readme: { lenhChoTungTruong: true }</code></pre>
<p>Bộ chấm 06 là MÔ PHỎNG: nó đọc hồ sơ nộp và áp rubric của bài (năm nhóm × 2 điểm; nó tự tính lại địa chỉ chứ không tin điểm tự khai) — không phải rubric của Kubernetes hay của Linux Foundation. Chạy trên hồ sơ mẫu và trên hồ sơ lỗi mẫu; sau đó chạy trên hồ sơ của bạn:</p>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc6-mau.yaml
✓ 1 Hồ sơ trong Git qua 14 phép kiểm chéo: 2/2
✓ 2 Địa chỉ của cụm nhất quán (tính lại): 2/2
✓ 3 Bảy phép thử từng tầng, mỗi phép có lệnh: 2/2
✓ 4 Phá một tầng, đọc đúng chữ ký, khôi phục: 2/2
✓ 5 NetworkPolicy chặn mặc định và mở đúng đường: 2/2
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc6-loi.yaml
✗ 1 Hồ sơ trong Git qua 14 phép kiểm chéo: 0/2 ← 3 lỗi chưa sửa (cần 0)
✗ 2 Địa chỉ của cụm nhất quán (tính lại): 0/2 ← mạng node 192.168.56.0/24 chồng podSubnet 192.168.0.0/16; kubeDnsIP 10.96.0.53 ≠ địa chỉ thứ 10 của 10.96.0.0/12 (10.96.0.10)
✗ 3 Bảy phép thử từng tầng, mỗi phép có lệnh: 1/2 ← thiếu phép thử: P6
✗ 4 Phá một tầng, đọc đúng chữ ký, khôi phục: 1/2 ← chữ ký sai: P5 phải false khi phá
✓ 5 NetworkPolicy chặn mặc định và mở đúng đường: 2/2
⛔ khai CNI là flannel nhưng nói default-deny đang chặn — Flannel không tự thực thi NetworkPolicy (bài 6.2); hoặc CNI khai sai hoặc policy chưa hề chặn
⛔ README chưa ghi lệnh cho từng trường
Điểm: 3/10</div>
<p>Gói nộp (chạy trong <code>labflow-cluster/moc6</code>; thay <code>&lt;đường dẫn&gt;</code> bằng nơi bạn lưu bài):</p>
<pre><code class="language-bash">node &lt;đường dẫn&gt;/chay/cka-6-6-lab/01-kiem-mang.mjs hoso/tot | tee docs/kiem-mang.txt
node &lt;đường dẫn&gt;/chay/cka-6-6-lab/06-cham-moc6.mjs ho-so-moc6.yaml | tee docs/cham-moc6.txt
git tag moc-6</code></pre>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>(1) Mười bốn lỗi của <code>hong/</code></strong> — mỗi dòng: tệp, triệu chứng nếu tin hồ sơ, chỗ sửa:</p>
<table><thead><tr><th>Phép</th><th>Chỗ phá và triệu chứng</th><th>Cách sửa</th></tr></thead><tbody>
<tr><td>R01</td><td><code>so-do-mang.yaml</code>: mạng node dời sang <code>10.244.5.0/24</code>, nằm trong dải pod — gói tới IP node có thể bị hiểu là đi vào mạng pod</td><td>đưa mạng node về dải riêng, không chồng dải pod/Service</td></tr>
<tr><td>R02</td><td><code>so-do-mang.yaml</code>: w1 và w2 cùng <code>10.244.1.0/24</code> — hai node cùng cấp một dải IP</td><td>mỗi node một khối riêng (w2 → <code>10.244.2.0/24</code>)</td></tr>
<tr><td>R03</td><td><code>kubeadm.yaml</code>: <code>mode: ipvz</code> — giá trị không tồn tại</td><td><code>iptables</code>, <code>ipvs</code>, <code>nftables</code> hoặc để trống</td></tr>
<tr><td>R04</td><td><code>cni.yaml</code> (bản Flannel): <code>Network</code> là <code>192.168.0.0/16</code>, ngoài dải pod</td><td>trả <code>Network</code> về đúng podSubnet</td></tr>
<tr><td>R05</td><td><code>cni.yaml</code> chuyển sang Flannel nhưng vẫn có 8 NetworkPolicy — API nhận, không ai chặn</td><td>dùng CNI thực thi policy (Calico/Cilium) — hoặc ghi rõ "chưa có chặn mạng" và bỏ policy giả</td></tr>
<tr><td>R06</td><td><code>kubeadm.yaml</code>: <code>clusterDNS: 10.96.0.53</code> — pod hỏi một địa chỉ không ai trực</td><td><code>10.96.0.10</code> (địa chỉ thứ 10 của dải Service, bằng clusterIP của kube-dns)</td></tr>
<tr><td>R07</td><td><code>Corefile</code>: <code>kubernetes cluster.internal</code> — không ai trả lời tên <code>*.svc.cluster.local</code></td><td>đưa lại <code>cluster.local</code> (bằng dnsDomain)</td></tr>
<tr><td>R08</td><td><code>resolv-thuong-nguon.conf</code>: <code>nameserver 127.0.0.53</code> — CoreDNS forward về chính nó</td><td>trỏ kubelet <code>resolvConf</code> sang tệp có nameserver thật (bài 6.3)</td></tr>
<tr><td>R09</td><td><code>netpol.yaml</code>: <code>allow-dns</code> mất <code>namespaceSelector</code> — luật tìm kube-dns trong vùng tên labflow, không thấy</td><td>đặt lại <code>namespaceSelector</code> kube-system CÙNG phần tử với <code>podSelector</code></td></tr>
<tr><td>R10</td><td><code>dich-vu.yaml</code>: <code>targetPort: 3001</code> — container api nghe 3000</td><td>trả về <code>http</code> (tên cổng) hoặc <code>3000</code></td></tr>
<tr><td>R11</td><td><code>workload.yaml</code>: readinessProbe trỏ cổng 3001 — pod không bao giờ Ready</td><td>trỏ về cổng 3000</td></tr>
<tr><td>R12</td><td><code>edge.yaml</code>: <code>secretName: labflow-tls-v2</code> — Secret không có</td><td>tạo Secret đó hoặc trả về tên có thật</td></tr>
<tr><td>R13</td><td><code>edge.yaml</code>: Deployment <code>old-ingress</code> thừa cũng đòi hostPort 80</td><td>gỡ workload cũ (hoặc đổi nó khỏi cổng 80)</td></tr>
<tr><td>R14</td><td><code>netpol.yaml</code>: <code>api-ingress</code> có <code>from: - namespaceSelector: {}</code> — mọi pod vào được api</td><td>trả lại <code>podSelector</code> của <code>app: labflow-web</code></td></tr>
</tbody></table>
<p>Cách chứng minh bảng trên đúng: chương trình 10 chép <code>hong/</code> sang <code>tmp/</code>, hoàn tác mười bốn chỗ phá và chạy lại 01:</p>
<div class="out">trước khi sửa : → 14 lỗi / 14 phép kiểm
sau 14 sửa    : → 0 lỗi / 14 phép kiểm
so với tot/   : 10/10 tệp giống từng byte</div>
<p><strong>(2) Ba câu hỏi chẩn đoán của mục 7</strong> (gợi ý đáp án): <code>overlay-bi-chan</code> — lệnh đầu là gọi IP pod ở node KHÁC (P3) và kiểm cổng đường hầm của CNI, vì P2 đã tốt nên không cần động vào CNI trên từng node; <code>coredns-tat</code> — <code>kubectl -n kube-system get pods -l k8s-app=kube-dns</code>, vì P4 tốt, P5b cũng hỏng ⇒ không phải policy; <code>cong-vao-hong</code> — <code>ss -ltnp</code> trên node xem ai giữ 80/443 rồi <code>kubectl get ingressclass,ingress -A</code>, vì P1–P6 đều tốt.</p>
<p><strong>(3) Kiểm tra hồ sơ YAML đọc được.</strong> Mọi tệp .yaml trong bài đều được js-yaml đọc lại (không lỗi thụt lề):</p>
<div class="out">tot/cni.yaml                        1 tài liệu: Installation/default
tot/dich-vu.yaml                    4 tài liệu: Service/kube-dns, Service/web, Service/api, Service/db
tot/edge.yaml                       3 tài liệu: IngressClass/public, Ingress/labflow, DaemonSet/edge-controller
tot/kubeadm.yaml                    3 tài liệu: ClusterConfiguration/-, KubeProxyConfiguration/-, KubeletConfiguration/-
tot/luong-ky-vong.yaml              1 tài liệu: (tệp tự đặt: luong…)
tot/netpol.yaml                     8 tài liệu: NetworkPolicy/default-deny-all, NetworkPolicy/allow-dns, NetworkPolicy/web-ingress, NetworkPolicy/web-egress, … +4
tot/so-do-mang.yaml                 1 tài liệu: (tệp tự đặt: cum, mangNode, nodes…)
tot/workload.yaml                   9 tài liệu: Namespace/labflow, Namespace/data, Namespace/tam, Namespace/edge, … +5
…
de-thi/nop-b-sai-dns.yaml           2 tài liệu: ClusterConfiguration/-, KubeletConfiguration/-
ho-so-moc6-loi.yaml                 1 tài liệu: (tệp tự đặt: deTai, hoSo, mang…)
ho-so-moc6-mau.yaml                 1 tài liệu: (tệp tự đặt: deTai, hoSo, mang…)
trieu-chung.yaml                    1 tài liệu: (tệp tự đặt: kichBan…)
→ 20 tệp .yaml, 47 tài liệu, không tệp nào lỗi cú pháp</div>
<p><strong>(4) Mốc 6:</strong> hồ sơ mẫu ở trên cho 10/10; bản lỗi mẫu cho 3/10 vì sáu lý do cụ thể — nhìn từng dòng ✗ để biết bộ chấm bắt gì. Trên cụm thật, thứ khó nhất thường là P7 (cần cổng vào đã cài) và G4 (cần CNI thực thi policy): nếu thiếu một trong hai, ghi "chưa áp dụng" thay vì điền <code>true</code>.</p>

<h3>18. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li>Bài kế tiếp trong khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-7-quiz">6.7 — kiểm tra chương 6 (8 câu tình huống)</a>.</li><li>Sẽ học kỹ ở chương 8, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">bài 8.3</a>: mẫu "mỗi đội một vùng tên" ghép default-deny, RBAC và quota; ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">bài 10.4</a>: gỡ lỗi mạng hỏng (CNI, DNS, kube-proxy) có hệ thống; ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">bài 13.3</a>: ngày diễn tập phá mạng và chữa trong giờ.</li><li>Cách chia đôi theo tầng: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">khoá gỡ lỗi có phương pháp, bài 6.1</a> (tầng nào sai: DNS, TLS, proxy, ứng dụng).</li><li>Tường lửa và nơi gói tin thật sự dừng: <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">khoá Linux, bài 9.5</a>; nginx đứng trước container: <a href="/courses/docker/learn?lessonSlug=dk-10-5-nginx-lap-rap">khoá Docker, bài 10.5</a>.</li><li>Lộ trình nghề: <a href="/roadmap/devops">lộ trình DevOps</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Từ thư mục gốc kho bài, chạy <code>node chay/cka-6-6-lab/01-kiem-mang.mjs chay/cka-6-6-lab/tot</code> và <code>… /hong</code>; chép ba dòng ✗ bạn thấy đáng sợ nhất vào README, mỗi dòng kèm một câu triệu chứng.</li><li>Mở <code>chay/cka-6-6-lab/tot/so-do-mang.yaml</code>, đổi <code>mangNode</code> thành <code>10.244.5.0/24</code> (và IP ba node theo), chạy lại 01 — xác nhận R01 bắt được; rồi hoàn tác bằng <code>git checkout</code> hoặc sửa tay.</li><li>Chạy <code>02-ma-tran.mjs</code> trên <code>hong/</code> và nói bằng lời vì sao dòng <code>tam/probe → labflow/api:3000</code> thành CHO.</li><li>Chạy <code>04-chan-doan-tang.mjs</code> và chọn một kịch bản; nói lệnh đầu tiên bạn sẽ gõ trên cụm thật và vì sao.</li><li>(Có cụm) làm G2 và G3, ghi hai cột P4/P5/P6 trước và sau khi tắt CoreDNS.</li></ol><p><strong>Đạt khi:</strong> 01 trên <code>tot/</code> in <code>→ 0 lỗi / 14 phép kiểm</code>, trên <code>hong/</code> in <code>→ 14 lỗi / 14 phép kiểm</code>, và README có đủ ba triệu chứng và một lệnh chẩn đoán đầu tiên.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">CIDR (dải địa chỉ viết theo tiền tố)</span><span class="v">cách viết một dải IP, như <code>10.244.0.0/16</code>: 16 bit đầu cố định, còn lại là địa chỉ trong dải</span></div><div class="kv"><span class="k">podSubnet / serviceSubnet (dải pod / dải Service)</span><span class="v">hai dải ảo của cụm do kubeadm cấu hình; không được chồng nhau hay chồng mạng node</span></div><div class="kv"><span class="k">CNI (giao diện mạng container)</span><span class="v">plugin cấp IP cho pod và nối mạng giữa các node</span></div><div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">luật cho/chặn kết nối ở mức pod; chỉ có tác dụng khi CNI thực thi</span></div><div class="kv"><span class="k">default-deny (chặn mặc định)</span><span class="v">policy chọn mọi pod và không cho gì, để rồi mở từng đường cần thiết</span></div><div class="kv"><span class="k">Corefile (tệp cấu hình CoreDNS)</span><span class="v">khai plugin nào trả lời vùng tên nào và forward đi đâu</span></div><div class="kv"><span class="k">clusterDNS (địa chỉ DNS của cụm cấp cho pod)</span><span class="v">trường của kubelet; phải bằng clusterIP của Service kube-dns</span></div><div class="kv"><span class="k">hostPort (cổng của node mà pod đòi)</span><span class="v">hai pod cùng đòi một hostPort trên cùng node thì pod sau không chạy được</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Hồ sơ mạng đúng khi các tệp khớp nhau: dải pod/Service/node không chồng, dải CNI nằm trong dải kubeadm, clusterDNS là địa chỉ thứ 10 của dải Service và bằng clusterIP của kube-dns.</li><li>NetworkPolicy là luật cộng dồn ở HAI đầu kết nối; podSelector và namespaceSelector cùng một phần tử là AND, hai phần tử riêng là OR; chặn egress mặc định phải mở UDP và TCP 53.</li><li>Kiểm tĩnh bắt được tệp lệch nhau, không bắt được chuyện xảy ra trên node — luôn bổ sung bằng phép đo sống.</li><li>Gỡ lỗi mạng từ dưới lên: node, pod cùng node, pod khác node, ClusterIP, tên Service, tên ngoài, cổng vào; tầng hỏng đầu tiên là tầng nghi ngờ.</li><li>"Chữ ký" của một tầng hỏng (P4 tốt mà P5 hỏng ⇒ DNS) hữu ích hơn thông báo lỗi của ứng dụng; phá có chủ đích trên cụm lab để nhận ra nó.</li><li>Không có <code>kubectl create networkpolicy</code>; viết tay, kiểm bằng cả đầu gửi lẫn đầu nhận, và xem hợp đồng luồng là một phần hồ sơ.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">Quy tắc chọn pod, luật cộng dồn, AND/OR của selector — nguồn của bộ đánh giá trong bài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Cluster Networking</span><span class="lc-sub">Mô hình mạng của cụm và những gì CNI phải bảo đảm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Debugging DNS Resolution</span><span class="lc-sub">Pod dnsutils, đọc log CoreDNS, kiểm Service kube-dns và endpoint.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Debug Services</span><span class="lc-sub">Cây hỏi từ Service tới endpoint tới kube-proxy; bổ sung cho phép thử P4.</span></span>
</a>
<a class="link-card" href="https://docs.tigera.io/calico/latest/getting-started/kubernetes/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🐅</span>
  <span class="lc-body"><span class="lc-title">Calico — Quickstart (kubeadm)</span><span class="lc-sub">Cách cài bằng operator và chỗ phải đổi dải IP cho khớp podSubnet.</span></span>
</a>
<a class="link-card" href="https://coredns.io/plugins/loop/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">CoreDNS — plugin loop</span><span class="lc-sub">Vì sao vòng lặp forward bị phát hiện và làm CoreDNS dừng; liên quan phép R08.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.7 — Chapter 6 quiz (8 questions)|||6.7 — Kiểm tra Chương 6 (8 câu)",
      slug: "cka-6-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 6: mô hình mạng pod và ClusterIP, NetworkPolicy không có CNI thực thi, Cilium thay kube-proxy, ndots và vòng lặp CoreDNS, Service không có endpoint, hai IngressClass mặc định.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.7 · Quiz</span>
<h2>Check what stuck: eight questions on cluster networking</h2>
<p class="lead">Eight scenario questions that follow chapter 6 in order: the pod network model and the Service address (6.1), why a NetworkPolicy can do nothing and what Cilium needs when it replaces kube-proxy (6.2), the ndots trap and a CoreDNS loop (6.3), a Service with no endpoints (6.4) and two default ingress classes (6.5). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 3 (a policy that the API accepts and nothing enforces) and question 6 (the tempting fix that rescues only CoreDNS). The questions need no cluster; only the practice at the bottom does (the cluster of lab 6.6).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what source address a pod sees when another pod calls it, and why masquerading between pods is a bug.</li>
<li>I can explain why a ClusterIP is on no network card and which component makes it work.</li>
<li>I can say how to prove that a NetworkPolicy is actually enforced, and which part of the cluster enforces it.</li>
<li>I can explain why Cilium without kube-proxy must be given the real address of kube-apiserver.</li>
<li>I can count how many names a pod tries for a name outside the cluster with ndots:5, and name one fix.</li>
<li>I can read a Service with no endpoints and tell a selector mismatch from a readiness failure.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the object was created, so the cluster does it".</strong> Three of the eight questions share one root: Kubernetes stores what you wrote (a NetworkPolicy, a default IngressClass, a Service selector) and says created, but a different component has to act on it (the CNI, the admission step, the EndpointSlice controller). After every change, look at the thing that acts, not at the object. Re-read section 5 of lesson 6.2 and section 3 of lesson 6.4 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">The model</span><span class="lz-d">Every pod has its own IP and no NAT between pods; kube-proxy turns a ClusterIP into rules on each node.</span></div>
<div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">The CNI</span><span class="lz-d">Overlay or routed, policy only when the CNI enforces it, Cilium may replace kube-proxy, changing CNI later is costly.</span></div>
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">The names</span><span class="lz-d">Corefile, search path and ndots, and the loop caused by a node resolver on 127.0.0.53.</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">The Service</span><span class="lz-d">EndpointSlices: selector, readiness, then the packet path from ClusterIP to pod.</span></div>
<div class="lz-step"><span class="lz-k">6.5</span><span class="lz-t">The front door</span><span class="lz-d">IngressClass and GatewayClass, one default class, and who holds ports 80 and 443.</span></div>
<div class="lz-step"><span class="lz-k">6.6</span><span class="lz-t">The lab</span><span class="lz-d">Check the network layer by layer and write the debugging notes for project milestone 6.</span></div>
</div>
<h3>Check question 5 yourself: count the names</h3>
<p>Question 5 can be checked with a small program instead of trusting the explanation. It applies the rule of resolv.conf(5) to the same search path as the question. This is a simulation: it sends no packet and only lists the names the resolver would try until it meets the right one (we assume only storage.labflow.example. has a record). It was run on the authoring machine (macOS arm64, Node 26.8.1); the count comes from the rule, so your machine prints the same.</p>
<pre><code class="language-bash">node chay/cka-6-7-quiz/01-ndots.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải resolver thật) — quy tắc theo resolv.conf(5): search + ndots; không gửi gói nào, chỉ liệt kê các tên được thử cho tới khi gặp tên đúng (giả định chỉ storage.labflow.example. có bản ghi; chưa nhân đôi A/AAAA).
search của pod trong namespace labflow: labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal

tên gõ: storage.labflow.example  ndots:5  => 5 tên thử tới khi gặp tên đúng
  1. storage.labflow.example.labflow.svc.cluster.local.
  2. storage.labflow.example.svc.cluster.local.
  3. storage.labflow.example.cluster.local.
  4. storage.labflow.example.lab.internal.
  5. storage.labflow.example.

tên gõ: storage.labflow.example.  ndots:5  => 1 tên thử tới khi gặp tên đúng
  1. storage.labflow.example.

tên gõ: storage.labflow.example  ndots:2  => 1 tên thử tới khi gặp tên đúng
  1. storage.labflow.example.</div>
<p>Five names for the short form, one with the trailing dot, and one with ndots:2 because the name has two dots and counts as long enough to be tried bare first. Lesson 6.3 shows the same table with real packets sent to a mini DNS.</p>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs on one VPS: Cloudflare, then nginx, then Docker containers. There is no pod network model to break, no CNI that may not enforce a policy and no ndots table; when the API returned 502 for about seven minutes on 18/08/2026, the work was to look at each layer in turn and then add a check before pushing an image (a green build does not mean the image runs). That habit of checking layer by layer is exactly what chapter 6 adds to a cluster, where the layers are more numerous. After this quiz you can say what would change the situation: many teams sharing one network, or a customer who hosts its own cluster. Write three lines in your own words on the day you would change your mind.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"What does the Kubernetes network model promise?" (question 1) Every pod gets its own IP and reaches every other pod directly, with no NAT between pods; a common follow-up is why masquerading between pods breaks logs and NetworkPolicy. Common wrong answer: saying pods leaving the cluster are never translated.</li>
<li>"A NetworkPolicy is applied and traffic still flows. What do you check?" (question 3) Whether the installed CNI implements policies at all, before reading the YAML. Common wrong answer: restarting kube-proxy.</li>
<li>"A pod resolves outside names slowly. Why?" (question 5) The search path and ndots:5 make a short external name cost several queries; test a trailing dot or a lower ndots for that pod and measure CoreDNS first.</li>
<li>"A Service exists but nothing answers." (question 7) Read the EndpointSlice first: empty means a selector mismatch (or no pod); present but ready=false means readiness. Common wrong answer: blaming the network before reading the slice.</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Before any NetworkPolicy goes to production, a test pod proves that a blocked path is really blocked; the check lives in the runbook, because "created" proves nothing.</li>
<li>Platform teams keep the Corefile, the kubelet resolvConf and the CNI values in Git, so a reinstalled node or a chart upgrade is compared with a known good file instead of fixed by memory.</li>
<li>Installing a second ingress controller starts with kubectl get ingressclass and an agreed owner of the default class; the change goes through a change request.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example the ndots table of lesson 6.3 or the endpoint diagnosis of lesson 6.4).</li>
<li>On the cluster of lesson 6.6, run kubectl get ingressclass, kubectl get endpointslice -n labflow and kubectl -n kube-system get pods -l k8s-app=kube-dns, and say, without looking at the lessons, what each output proves.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 3, 5 and 6 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pod network model</span><span class="v">Each pod has its own IP and reaches every pod directly, without NAT between pods.</span></div>
<div class="kv"><span class="k">ClusterIP</span><span class="v">A virtual Service address on no network card; kube-proxy rules rewrite it to a pod IP.</span></div>
<div class="kv"><span class="k">NetworkPolicy</span><span class="v">A rule object that only has effect when the CNI implements it.</span></div>
<div class="kv"><span class="k">ndots</span><span class="v">The resolver threshold: names with fewer dots get the search suffixes tried first.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">The list of pod addresses behind a Service, with ready, serving and terminating conditions.</span></div>
<div class="kv"><span class="k">IngressClass</span><span class="v">The object that says which controller handles an Ingress; at most one should be the default.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Pods reach pods by their own IP with no NAT; a node IP as the source between pods is a bug.</li>
<li>A ClusterIP exists only as rules written by kube-proxy on every node.</li>
<li>A NetworkPolicy is stored by the API but enforced only by a CNI that implements it.</li>
<li>With kubeProxyReplacement and no kube-proxy, give Cilium the real kube-apiserver host and port.</li>
<li>With ndots:5 a short external name costs several queries; a trailing dot makes it one, and fixing a DNS loop means fixing the kubelet resolvConf, not the Corefile.</li>
<li>An empty EndpointSlice means a selector mismatch; with two default IngressClasses a new class-less Ingress silently gets the newest one.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking</span><span class="lc-sub">The official page behind questions 1 to 4.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">The official page on dnsutils, resolv.conf and the loop known issue behind questions 5 and 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 6.4 Services from the admin side</span><span class="lc-sub">EndpointSlices and the packet path behind questions 2 and 7.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về mạng của cụm</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 6: mô hình mạng pod và địa chỉ Service (6.1), vì sao NetworkPolicy có thể chẳng làm gì và Cilium cần gì khi thay kube-proxy (6.2), cái bẫy ndots và vòng lặp CoreDNS (6.3), Service không có endpoint (6.4) và hai lớp ingress mặc định (6.5). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 3 (một policy mà API nhận còn không ai thực thi) và câu 6 (cách sửa hấp dẫn mà chỉ cứu được CoreDNS). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần (cụm của lab 6.6).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được một pod thấy địa chỉ nguồn nào khi pod khác gọi nó, và vì sao masquerade giữa các pod là lỗi.</li>
<li>Tôi giải thích được vì sao ClusterIP không nằm trên card mạng nào và thành phần nào làm nó chạy.</li>
<li>Tôi nói được cách chứng minh một NetworkPolicy có thật sự được thực thi, và phần nào của cụm thực thi nó.</li>
<li>Tôi giải thích được vì sao Cilium không có kube-proxy phải được cho địa chỉ thật của kube-apiserver.</li>
<li>Tôi đếm được pod thử bao nhiêu tên cho một tên ngoài cụm khi ndots:5, và nêu được một cách chữa.</li>
<li>Tôi đọc được một Service không có endpoint và phân biệt được selector lệch với readiness hỏng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đối tượng đã tạo thì cụm sẽ làm".</strong> Ba trong tám câu cùng một gốc: Kubernetes lưu thứ bạn viết (một NetworkPolicy, một lớp IngressClass mặc định, một selector của Service) và báo đã tạo, nhưng phải có một thành phần khác hành động theo nó (CNI, bước admission, bộ điều khiển EndpointSlice). Sau mỗi thay đổi, hãy nhìn thành phần hành động chứ đừng chỉ nhìn đối tượng. Nếu bất ngờ, đọc lại mục 5 của bài 6.2 và mục 3 của bài 6.4.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Mô hình</span><span class="lz-d">Mỗi pod một IP riêng và không NAT giữa các pod; kube-proxy biến ClusterIP thành luật trên từng node.</span></div>
<div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">CNI</span><span class="lz-d">Lớp phủ hay định tuyến thẳng, policy chỉ chạy khi CNI thực thi, Cilium có thể thay kube-proxy, đổi CNI về sau rất tốn kém.</span></div>
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Tên</span><span class="lz-d">Corefile, search path và ndots, và vòng lặp do bộ phân giải của node ở 127.0.0.53.</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Service</span><span class="lz-d">EndpointSlice: selector, readiness, rồi đường đi của gói từ ClusterIP tới pod.</span></div>
<div class="lz-step"><span class="lz-k">6.5</span><span class="lz-t">Cửa trước</span><span class="lz-d">IngressClass và GatewayClass, một lớp mặc định, và ai đang giữ cổng 80 và 443.</span></div>
<div class="lz-step"><span class="lz-k">6.6</span><span class="lz-t">Lab</span><span class="lz-d">Kiểm mạng từng tầng và viết sổ tay gỡ lỗi cho Mốc dự án 6.</span></div>
</div>
<h3>Tự kiểm câu 5: đếm số tên</h3>
<p>Câu 5 kiểm được bằng một chương trình nhỏ thay vì tin lời giải thích. Nó áp quy tắc của resolv.conf(5) lên đúng search path của câu hỏi. Đây là mô phỏng: nó không gửi gói nào, chỉ liệt kê các tên resolver sẽ thử cho tới khi gặp tên đúng (giả định chỉ storage.labflow.example. có bản ghi). Chạy trên máy soạn (macOS arm64, Node 26.8.1); số tên là kết quả của quy tắc nên máy bạn in giống hệt.</p>
<pre><code class="language-bash">node chay/cka-6-7-quiz/01-ndots.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải resolver thật) — quy tắc theo resolv.conf(5): search + ndots; không gửi gói nào, chỉ liệt kê các tên được thử cho tới khi gặp tên đúng (giả định chỉ storage.labflow.example. có bản ghi; chưa nhân đôi A/AAAA).
search của pod trong namespace labflow: labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal

tên gõ: storage.labflow.example  ndots:5  => 5 tên thử tới khi gặp tên đúng
  1. storage.labflow.example.labflow.svc.cluster.local.
  2. storage.labflow.example.svc.cluster.local.
  3. storage.labflow.example.cluster.local.
  4. storage.labflow.example.lab.internal.
  5. storage.labflow.example.

tên gõ: storage.labflow.example.  ndots:5  => 1 tên thử tới khi gặp tên đúng
  1. storage.labflow.example.

tên gõ: storage.labflow.example  ndots:2  => 1 tên thử tới khi gặp tên đúng
  1. storage.labflow.example.</div>
<p>Năm tên cho dạng viết ngắn, một tên khi có dấu chấm cuối, và một tên khi ndots:2 vì tên có hai dấu chấm nên đủ "dài" để được thử trần trước. Bài 6.3 cho bạn xem cùng bảng đó với gói thật gửi tới một DNS mini.</p>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy trên một VPS: Cloudflare, rồi nginx, rồi các container Docker. Không có mô hình mạng pod nào để hỏng, không có CNI nào có thể không thực thi policy và không có bảng ndots; khi API trả 502 khoảng bảy phút vào 18/08/2026, việc cần làm là nhìn từng tầng một rồi thêm một chốt kiểm trước khi đẩy ảnh (build xanh không có nghĩa là ảnh chạy được). Thói quen kiểm từng tầng đó chính là thứ chương 6 thêm vào cho một cụm, nơi số tầng nhiều hơn. Sau bài kiểm tra này bạn nói được điều gì sẽ làm tình hình đổi khác: nhiều đội dùng chung một mạng, hoặc một khách hàng tự host cụm. Hãy viết ba dòng bằng lời của bạn về ngày bạn sẽ đổi ý.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Mô hình mạng Kubernetes hứa điều gì?" (câu 1) Mỗi pod có IP riêng và tới được mọi pod khác trực tiếp, không NAT giữa các pod; câu đào sâu hay gặp là vì sao masquerade giữa các pod làm hỏng log và NetworkPolicy. Lỗi hay gặp: nói rằng gói ra khỏi cụm cũng không bao giờ bị dịch.</li>
<li>"Đã áp NetworkPolicy mà lưu lượng vẫn thông. Bạn kiểm gì?" (câu 3) Kiểm CNI đang cài có thực thi policy không, trước khi đọc YAML. Lỗi hay gặp: khởi động lại kube-proxy.</li>
<li>"Pod phân giải tên ngoài chậm. Vì sao?" (câu 5) Search path và ndots:5 làm một tên ngoài ngắn tốn nhiều truy vấn; thử dấu chấm cuối hoặc hạ ndots cho pod đó và đo CoreDNS trước.</li>
<li>"Service có mà không ai trả lời." (câu 7) Đọc EndpointSlice trước: rỗng nghĩa là selector lệch (hoặc không có pod); có nhưng ready=false nghĩa là readiness. Lỗi hay gặp: đổ lỗi cho mạng trước khi đọc slice.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Trước khi NetworkPolicy nào lên production, một pod thử chứng minh đường bị chặn là thật sự bị chặn; phép kiểm nằm trong runbook, vì "đã tạo" không chứng minh gì.</li>
<li>Đội nền tảng giữ Corefile, resolvConf của kubelet và giá trị cài CNI trong Git, để node cài lại hay chart nâng cấp được so với một tệp tốt đã biết thay vì sửa theo trí nhớ.</li>
<li>Cài controller ingress thứ hai bắt đầu bằng kubectl get ingressclass và một người chủ đã thoả thuận cho lớp mặc định; thay đổi đi qua change request.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó (ví dụ bảng ndots của bài 6.3 hay chẩn đoán endpoint của bài 6.4).</li>
<li>Trên cụm của bài 6.6, chạy kubectl get ingressclass, kubectl get endpointslice -n labflow và kubectl -n kube-system get pods -l k8s-app=kube-dns, rồi nói, không nhìn bài, mỗi kết quả chứng minh điều gì.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 3, 5 và 6 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pod network model (mô hình mạng pod)</span><span class="v">Mỗi pod có IP riêng và tới được mọi pod trực tiếp, không NAT giữa các pod.</span></div>
<div class="kv"><span class="k">ClusterIP (địa chỉ ảo của Service)</span><span class="v">Địa chỉ ảo không nằm trên card mạng nào; luật kube-proxy đổi nó thành IP pod.</span></div>
<div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">Đối tượng luật chỉ có tác dụng khi CNI thực thi nó.</span></div>
<div class="kv"><span class="k">ndots (ngưỡng số dấu chấm)</span><span class="v">Ngưỡng của resolver: tên ít dấu chấm hơn thì thử các đuôi search trước.</span></div>
<div class="kv"><span class="k">EndpointSlice (lát danh sách endpoint)</span><span class="v">Danh sách địa chỉ pod sau một Service, kèm điều kiện ready, serving, terminating.</span></div>
<div class="kv"><span class="k">IngressClass (lớp ingress)</span><span class="v">Đối tượng nói controller nào xử lý một Ingress; chỉ nên có tối đa một lớp mặc định.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Pod gọi pod bằng IP riêng, không NAT; IP node làm nguồn giữa các pod là lỗi.</li>
<li>ClusterIP chỉ tồn tại dưới dạng luật kube-proxy cài trên mọi node.</li>
<li>NetworkPolicy được API lưu nhưng chỉ CNI có hiện thực mới thực thi.</li>
<li>Có kubeProxyReplacement mà không có kube-proxy thì phải cho Cilium địa chỉ và cổng thật của kube-apiserver.</li>
<li>Với ndots:5 một tên ngoài ngắn tốn nhiều truy vấn; dấu chấm cuối còn một, và sửa vòng lặp DNS là sửa resolvConf của kubelet chứ không phải Corefile.</li>
<li>EndpointSlice rỗng nghĩa là selector lệch; có hai IngressClass mặc định thì Ingress mới không ghi lớp lặng lẽ nhận lớp tạo gần nhất.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking</span><span class="lc-sub">Trang chính thức đằng sau câu 1 đến 4.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">Trang chính thức về dnsutils, resolv.conf và known issue vòng lặp, đứng sau câu 5 và 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 6.4 Service nhìn từ phía quản trị</span><span class="lc-sub">EndpointSlice và đường đi của gói, đứng sau câu 2 và 7.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A pod on node w1 calls a pod whose IP is 10.244.2.7 on node w2, directly by pod IP. In the log of the receiving pod, which source address do you expect to see on a healthy cluster?|||Một pod trên node w1 gọi thẳng, bằng IP pod, tới pod có IP 10.244.2.7 trên node w2. Trong log của pod nhận, bạn mong thấy địa chỉ nguồn nào trên một cụm khoẻ?",
            "options": [
              "The IP of node w1, because traffic that crosses nodes is always masqueraded|||IP của node w1, vì lưu lượng đi sang node khác luôn bị masquerade",
              "The IP of the kube-proxy pod that forwards the packet|||IP của pod kube-proxy chuyển tiếp gói",
              "The calling pod's own IP, because the model promises no NAT between pods|||IP của chính pod gọi, vì mô hình hứa không NAT giữa các pod",
              "The IP of the control-plane node, which routes all pod traffic|||IP của node control plane, nơi định tuyến mọi lưu lượng pod"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The Kubernetes network model promises that a pod reaches any other pod directly, on the same node or another, without address translation, so the receiver sees the real pod IP (and NetworkPolicy rules based on pod labels keep working). A is the tempting one: masquerade to the node IP is normal for traffic leaving the cluster, but for pod-to-pod traffic it is a silent violation of the model. B and D invent a forwarding role that kube-proxy and the control plane do not have.|||VI: C đúng. Mô hình mạng Kubernetes hứa một pod tới được mọi pod khác, cùng node hay khác node, trực tiếp và không dịch địa chỉ, nên bên nhận thấy IP pod thật (và các luật NetworkPolicy theo nhãn pod vẫn đúng). A là phương án hấp dẫn nhất: đổi nguồn thành IP node là bình thường với lưu lượng ra ngoài cụm, nhưng với lưu lượng pod tới pod thì đó là vi phạm mô hình một cách âm thầm. B và D bịa ra vai trò chuyển tiếp mà kube-proxy và control plane không có."
          },
          {
            "question": "Service labflow-api has ClusterIP 10.96.40.10. On node w1 you run ip addr and find no interface with that address, yet a pod on w1 reaches the Service by it. What makes the packet arrive at a pod?|||Service labflow-api có ClusterIP 10.96.40.10. Trên node w1 bạn chạy ip addr và không thấy giao diện nào mang địa chỉ đó, vậy mà một pod trên w1 vẫn gọi tới Service bằng nó. Điều gì khiến gói tới được một pod?",
            "options": [
              "Rules that kube-proxy installs on every node rewrite the destination to a ready pod IP|||Luật kube-proxy cài trên mọi node đổi địa chỉ đích thành IP của một pod sẵn sàng",
              "A load-balancer machine on the control plane owns 10.96.40.10 and forwards each packet to a pod|||Một máy cân bằng tải trên control plane sở hữu 10.96.40.10 và chuyển tiếp từng gói tới pod",
              "The CNI plugin adds 10.96.40.10 to the interface of every pod behind the Service|||Plugin CNI gắn 10.96.40.10 vào giao diện của mọi pod đứng sau Service",
              "CoreDNS answers the packet and relays it to the pod|||CoreDNS trả lời gói và chuyển nó tới pod"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A ClusterIP belongs to no network card; it only means something because rules on each node say: a packet for this address and port gets its destination changed (DNAT) to one ready endpoint. That is also why ping to a ClusterIP often gets no answer in iptables mode while an HTTP request works. B is the tempting one (a central balancer feels natural) but there is none: the work is done locally on every node. C is wrong because the CNI gives pods their own addresses only; D confuses name resolution (turning a name into the ClusterIP) with packet delivery.|||VI: A đúng. ClusterIP không thuộc card mạng nào; nó chỉ có nghĩa nhờ luật trên mỗi node nói rằng gói tới địa chỉ và cổng này thì bị đổi đích (DNAT) sang một endpoint sẵn sàng. Đó cũng là lý do ping ClusterIP thường không có ai trả lời ở chế độ iptables trong khi yêu cầu HTTP vẫn chạy. B là phương án hấp dẫn (một bộ cân bằng tải trung tâm nghe tự nhiên) nhưng không có thứ đó: việc làm ngay tại từng node. C sai vì CNI chỉ cấp cho pod địa chỉ riêng của chúng; D nhầm phân giải tên (đổi tên thành ClusterIP) với chuyển gói."
          },
          {
            "question": "You build a kubeadm cluster whose CNI is Flannel in its default setup, then apply a default-deny NetworkPolicy to namespace labflow. kubectl reports the policy created, but a test pod from another namespace still reaches labflow-api. What is the most likely cause and the right fix?|||Bạn dựng cụm kubeadm với CNI là Flannel ở cấu hình mặc định, rồi áp một NetworkPolicy default-deny vào namespace labflow. kubectl báo đã tạo policy, nhưng một pod thử từ namespace khác vẫn gọi được labflow-api. Nguyên nhân khả dĩ nhất và cách sửa đúng là gì?",
            "options": [
              "The policy YAML is invalid; reapply with kubectl replace --force|||YAML của policy không hợp lệ; áp lại bằng kubectl replace --force",
              "kube-proxy cached the old rules, so the policy is not visible yet; restart the kube-proxy DaemonSet|||kube-proxy giữ luật cũ trong bộ nhớ đệm nên chưa thấy policy; khởi động lại DaemonSet kube-proxy",
              "CoreDNS bypasses policies for service names; switch the test to the pod IP|||CoreDNS bỏ qua policy với tên Service; chuyển phép thử sang IP pod",
              "Nothing enforces it: only a CNI that implements policies, such as Calico or Cilium, applies it|||Không gì thực thi nó: chỉ CNI có hiện thực chính sách, như Calico hay Cilium, mới áp nó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The Kubernetes documentation says a NetworkPolicy created without a network plugin that implements it has no effect, and Flannel's daemon does not enforce policies by itself. 'Created' only means the API server stored the object. B is the tempting one because kube-proxy handles Services, but policy is enforced by the CNI, not by kube-proxy. A is wrong because an invalid manifest would have been rejected on apply, and C invents a CoreDNS exemption.|||VI: D đúng. Tài liệu Kubernetes nói NetworkPolicy tạo ra mà không có plugin mạng hiện thực nó thì không có tác dụng, và daemon của Flannel không tự thực thi chính sách. 'Đã tạo' chỉ nghĩa là API server đã lưu đối tượng. B là phương án hấp dẫn vì kube-proxy lo Service, nhưng chính sách do CNI thực thi chứ không phải kube-proxy. A sai vì manifest hỏng đã bị từ chối ngay khi apply, và C bịa ra một ngoại lệ của CoreDNS."
          },
          {
            "question": "You install Cilium with kubeProxyReplacement=true on a cluster initialised with --skip-phases=addon/kube-proxy, but you leave out k8sServiceHost and k8sServicePort. The Cilium agents cannot start properly. Why, and what do you add?|||Bạn cài Cilium với kubeProxyReplacement=true trên cụm đã init bằng --skip-phases=addon/kube-proxy, nhưng bỏ quên k8sServiceHost và k8sServicePort. Các agent Cilium không khởi động đúng. Vì sao, và bạn thêm gì?",
            "options": [
              "Cilium refuses to run until the old kube-proxy ConfigMap is deleted; delete it, then restart the agents|||Cilium từ chối chạy cho tới khi ConfigMap kube-proxy cũ bị xoá; xoá nó rồi khởi động lại các agent",
              "Nobody translates the kubernetes ClusterIP yet; give the real kube-apiserver address and port|||Chưa ai dịch ClusterIP của Service kubernetes; đưa địa chỉ và cổng thật của kube-apiserver",
              "The two values choose the VXLAN port, so add 8472 and the node IP|||Hai giá trị này chọn cổng VXLAN, nên thêm 8472 và IP node",
              "They enable NetworkPolicy support, which the agents need to start|||Chúng bật hỗ trợ NetworkPolicy, thứ mà agent cần để khởi động"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Inside the cluster an agent normally reaches the API server through the ClusterIP of the kubernetes Service, but that address only works when something translates it, and with no kube-proxy that something is the very component that is still starting. So you give the real kube-apiserver host and port (kubeadm's default port is 6443). A is the tempting one because deleting the kube-proxy DaemonSet and ConfigMap is a real step, but only when you remove an existing kube-proxy, and it is not what these two values solve. C and D describe other settings entirely.|||VI: B đúng. Trong cụm, agent thường gọi API server qua ClusterIP của Service kubernetes, nhưng địa chỉ đó chỉ chạy khi có thứ dịch nó, và khi không có kube-proxy thì thứ đó chính là thành phần đang khởi động. Vì vậy bạn đưa địa chỉ và cổng thật của kube-apiserver (cổng mặc định của kubeadm là 6443). A là phương án hấp dẫn vì xoá DaemonSet và ConfigMap kube-proxy là một bước có thật, nhưng chỉ khi gỡ một kube-proxy đang có, và hai giá trị này không giải quyết việc đó. C và D mô tả những cài đặt hoàn toàn khác."
          },
          {
            "question": "Inside a pod in namespace labflow (search path: labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal, options ndots:5) the app calls storage.labflow.example, a name outside the cluster, very often. Without changing the cluster, which change cuts the lookups from five names to one?|||Trong một pod ở namespace labflow (search path: labflow.svc.cluster.local svc.cluster.local cluster.local lab.internal, options ndots:5), ứng dụng rất hay gọi storage.labflow.example, một tên ngoài cụm. Không đổi gì ở cụm, thay đổi nào giảm số tên thử từ năm xuống một?",
            "options": [
              "Write the name with a trailing dot, storage.labflow.example., so it counts as absolute|||Viết tên có dấu chấm cuối, storage.labflow.example., để nó là tên tuyệt đối",
              "Add more CoreDNS replicas so each lookup is answered faster|||Thêm replica CoreDNS để mỗi lượt tra được trả lời nhanh hơn",
              "Raise ndots from 5 to 10 in the pod, so that more names count as short and skip the search list|||Nâng ndots từ 5 lên 10 trong pod, để nhiều tên được coi là ngắn và bỏ qua danh sách search",
              "Remove the cache plugin from the Corefile so stale answers disappear|||Gỡ plugin cache khỏi Corefile để các câu trả lời cũ biến mất"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The name has 2 dots, fewer than ndots:5, so the resolver tries the four search suffixes first and the bare name last: five names (the program in this lesson prints them). A trailing dot marks the name absolute and it is tried once. Test it first, because a trailing dot can behave differently in a Host header or a certificate check. B is the tempting one: more replicas help when CoreDNS is overloaded, but every pod still sends the same five queries. C has no effect: a 2-dot name is already below ndots:5 and still below 10, so it still costs 5 names; only lowering ndots to 2 or less (or adding a trailing dot) cuts it to 1 name. D removes a safeguard and does not change the number of names tried.|||VI: A đúng. Tên có 2 dấu chấm, ít hơn ndots:5, nên resolver thử bốn đuôi trong search trước và tên trần sau cùng: năm tên (chương trình trong bài này in ra chúng). Dấu chấm cuối đánh dấu tên tuyệt đối và nó chỉ được thử một lần. Hãy thử trước, vì dấu chấm cuối có thể cư xử khác trong header Host hay khi kiểm chứng chỉ. B là phương án hấp dẫn: thêm replica có ích khi CoreDNS quá tải, nhưng mỗi pod vẫn gửi năm truy vấn như cũ. C không có tác dụng: tên 2 dấu chấm đã ít hơn ndots:5 và vẫn ít hơn 10, nên vẫn tốn 5 tên; chỉ hạ ndots xuống ≤2 (hoặc thêm dấu chấm cuối) mới cắt xuống 1 tên. D bỏ một lớp an toàn và không đổi số tên được thử."
          },
          {
            "question": "After a node was reinstalled, both CoreDNS pods are in CrashLoopBackOff. The previous log contains plugin/loop: Loop (127.0.0.1:... -> :53) detected for zone '.', and /etc/resolv.conf on the node has nameserver 127.0.0.53. Which fix addresses the root cause?|||Sau khi một node được cài lại, cả hai pod CoreDNS rơi vào CrashLoopBackOff. Log của lần chạy trước có dòng plugin/loop: Loop (127.0.0.1:... -> :53) detected for zone '.', và /etc/resolv.conf trên node có nameserver 127.0.0.53. Cách sửa nào chữa đúng gốc?",
            "options": [
              "Remove the loop plugin from the Corefile so CoreDNS stops checking|||Gỡ plugin loop khỏi Corefile để CoreDNS thôi kiểm tra",
              "Change forward . /etc/resolv.conf to forward . 8.8.8.8 in the Corefile, then restart the CoreDNS Deployment|||Đổi forward . /etc/resolv.conf thành forward . 8.8.8.8 trong Corefile, rồi khởi động lại Deployment CoreDNS",
              "Point the kubelet resolvConf at the real upstream file, restart kubelet, recreate the CoreDNS pods|||Trỏ resolvConf của kubelet tới tệp danh bạ thật, khởi động lại kubelet, tạo lại các pod CoreDNS",
              "Increase the CoreDNS memory limit so it survives the loop|||Tăng giới hạn bộ nhớ của CoreDNS để nó sống qua vòng lặp"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. 127.0.0.53 is the local stub of systemd-resolved; kubelet hands that file to pods with dnsPolicy Default, CoreDNS forwards to it, which inside the pod network means itself, so the loop plugin stops the process. The root fix is the kubelet resolvConf setting (with systemd-resolved: /run/systemd/resolve/resolv.conf), then new pods (a pod's resolv.conf is written when it is created). B is the tempting one: it does make CoreDNS start, but the CoreDNS documentation warns it only rescues CoreDNS while every other Default pod keeps the broken file. A is worse: a real loop would burn CPU and memory until the node struggles. D treats a design loop as a resource problem.|||VI: C đúng. 127.0.0.53 là bộ stub cục bộ của systemd-resolved; kubelet đưa tệp đó cho pod có dnsPolicy Default, CoreDNS chuyển tiếp tới nó, mà trong mạng pod nghĩa là chính nó, nên plugin loop dừng tiến trình. Sửa gốc là cài đặt resolvConf của kubelet (với systemd-resolved: /run/systemd/resolve/resolv.conf), rồi dùng pod mới (resolv.conf của pod được ghi lúc pod được tạo). B là phương án hấp dẫn: nó giúp CoreDNS chạy, nhưng tài liệu CoreDNS cảnh báo cách đó chỉ cứu CoreDNS còn mọi pod Default khác vẫn nhận tệp hỏng. A còn tệ hơn: một vòng lặp thật sẽ ngốn CPU và bộ nhớ tới khi node khó thở. D coi một vòng lặp do thiết kế là chuyện tài nguyên."
          },
          {
            "question": "Service labflow-api has selector app: labflow-api. The pods are Running 1/1, but kubectl get endpointslice for the Service shows no endpoints and connections are refused. The pod template labels are app.kubernetes.io/name: labflow-api. What is wrong and what is the fix?|||Service labflow-api có selector app: labflow-api. Các pod đều Running 1/1, nhưng kubectl get endpointslice của Service không có endpoint nào và kết nối bị từ chối. Nhãn trong pod template là app.kubernetes.io/name: labflow-api. Sai ở đâu và sửa thế nào?",
            "options": [
              "The pods fail their readiness probe; fix the probe path|||Các pod trượt readiness probe; sửa đường dẫn probe",
              "The selector matches no pod because the label key differs; make the selector and the labels agree|||Selector không khớp pod nào vì khoá nhãn khác nhau; sửa cho selector và nhãn trùng nhau",
              "kube-proxy is down on one node, so the slice was never filled in; restart the kube-proxy pods there|||kube-proxy chết trên một node nên slice chưa được điền; khởi động lại các pod kube-proxy ở đó",
              "A NetworkPolicy removed the pods from the slice; delete the policy|||Một NetworkPolicy đã loại pod khỏi slice; xoá policy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The EndpointSlice controller lists the pods whose labels match the selector exactly (key and value); app and app.kubernetes.io/name are different keys, so the list is empty even though the pods are healthy. Fix the selector with kubectl patch or relabel the template. A is the tempting one: a pod that fails readiness still appears in a slice with ready=false, but here the slice has no endpoints at all and the pods are 1/1. C would show endpoints in the slice, since the slice is built by the control plane, not by kube-proxy. D is wrong because NetworkPolicy filters traffic and never edits slices.|||VI: B đúng. Bộ điều khiển EndpointSlice liệt kê các pod có nhãn khớp selector đúng cả khoá lẫn giá trị; app và app.kubernetes.io/name là hai khoá khác nhau, nên danh sách rỗng dù pod khoẻ. Sửa selector bằng kubectl patch hoặc đổi nhãn trong template. A là phương án hấp dẫn: pod trượt readiness vẫn nằm trong slice với ready=false, nhưng ở đây slice không có endpoint nào và pod đã 1/1. C vẫn cho thấy endpoint trong slice, vì slice do control plane dựng chứ không phải kube-proxy. D sai vì NetworkPolicy lọc lưu lượng chứ không bao giờ sửa slice."
          },
          {
            "question": "You install a second ingress controller whose chart marks its IngressClass with ingressclass.kubernetes.io/is-default-class: \"true\", while the first controller's class is already the default. A teammate then applies an Ingress without ingressClassName. What happens?|||Bạn cài controller ingress thứ hai mà chart của nó đánh dấu IngressClass bằng ingressclass.kubernetes.io/is-default-class: \"true\", trong khi lớp của controller thứ nhất đã là mặc định. Sau đó một đồng đội áp một Ingress không ghi ingressClassName. Chuyện gì xảy ra?",
            "options": [
              "The Ingress goes to the older class, because an existing default is never replaced by a newer one|||Ingress về lớp cũ hơn, vì một lớp mặc định đã có không bao giờ bị lớp mới hơn thay thế",
              "Both controllers serve the Ingress and split requests between them|||Cả hai controller cùng phục vụ Ingress và chia yêu cầu giữa chúng",
              "The class whose name comes first alphabetically is chosen|||Lớp có tên đứng đầu theo bảng chữ cái được chọn",
              "The Ingress is accepted and gets the newest default class, perhaps not the one they expected|||Ingress được nhận và gán lớp mặc định tạo gần nhất, có thể không phải lớp bạn ấy mong"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. When an Ingress names no class, the DefaultIngressClass admission plugin of kube-apiserver looks for classes marked as default; if it finds more than one, its code sorts them and takes the most recently created, without an error. So the Ingress may silently move to the second controller. Beware: the Ingress documentation page still says such an Ingress is prevented from being created, but the plugin source in current releases (1.37 included) picks the newest one; test it on your own cluster. A is the tempting one, and it is backwards. B is wrong because one Ingress gets one class. C is only the tie-break for classes created at the same moment, not the main rule. Existing Ingresses that name their class are untouched. Prevention is the same either way: keep at most one default class; before installing a controller, run kubectl get ingressclass and set the chart value so it does not claim the default.|||VI: D đúng. Khi một Ingress không ghi lớp, plugin admission DefaultIngressClass của kube-apiserver tìm các lớp được đánh dấu mặc định; nếu thấy nhiều hơn một, mã của nó sắp xếp rồi lấy lớp được tạo gần đây nhất, không báo lỗi. Vì vậy Ingress có thể lặng lẽ rơi sang controller thứ hai. Lưu ý: trang tài liệu Ingress vẫn ghi rằng Ingress như vậy bị chặn không cho tạo, nhưng mã nguồn plugin ở các bản hiện hành (kể cả 1.37) chọn lớp mới nhất; hãy tự thử trên cụm của bạn. A hấp dẫn nhất và ngược hẳn. B sai vì một Ingress chỉ nhận một lớp. C chỉ là luật phụ khi hai lớp được tạo cùng một thời điểm, không phải luật chính. Các Ingress đã ghi rõ lớp của mình không bị đụng tới. Cách phòng thì vẫn vậy: giữ tối đa một lớp mặc định; trước khi cài controller, chạy kubectl get ingressclass và đặt giá trị của chart để nó không giành lớp mặc định."
          }
        ]
      },
    },
  ],
};
