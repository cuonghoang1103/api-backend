/**
 * kubernetes-admin-cka — Chapter 4 — etcd: backup, restore and care / Chương 4 — etcd: sao lưu, khôi phục và chăm sóc
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T07:32. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — etcd: backup, restore and care|||Chương 4 — etcd: sao lưu, khôi phục và chăm sóc",
  description: "Bản sao lưu chưa từng khôi phục thử thì chưa phải bản sao lưu.",
  lessons: [
    {
      title: "4.1 — Talking to etcd: etcdctl, certificates, endpoint health and member list|||4.1 — Nói chuyện với etcd: etcdctl, chứng chỉ, endpoint health và member list",
      slug: "cka-4-1-etcdctl",
      type: "LESSON",
      isFreePreview: true,
      description: "Học nối vào etcd của cụm kubeadm bằng ba cờ chứng chỉ lấy từ manifest static pod, đọc endpoint health, member list, leader và giải mã một khoá của cụm — kèm thử mTLS thật bằng openssl và Node và các lệnh cho máy ảo của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · etcdctl</span>
<h2>To talk to etcd you must present three certificate files — and all three are already named in the static-pod manifests, if you know where to read</h2>
<p class="lead">Chapter 4 is the chapter of the ledger: backing up, restoring and caring for etcd. All of it starts with one small skill many people trip on: typing an <code>etcdctl</code> command that actually answers. This lesson teaches you to connect to the etcd of a kubeadm cluster with the three certificate flags, to take the exact paths from the manifest instead of from vague memory, to read health and leader, and then to open one real key of the cluster and see how the data is actually stored.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-4-1-etcdctl/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-4-1-etcdctl/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3 — etcd</a>: etcd is a key-value store with versions (revisions), its members agree through Raft, the cluster accepts writes only while a <strong>quorum</strong> (majority) is alive, so you pick 3 or 5 members. You also saw etcd run as a static pod with its own CA, and you typed a few <code>ec …</code> commands through a ready-made alias. General TLS (certificate chains, CAs) was covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3</a>.</p></div>
<p>Lesson 1.3 answered "what is etcd and why does it care about majorities". This one answers the <em>operator's</em> question: <strong>"which command do I type, with which certificate, to ask etcd — and how do I read the answer?"</strong> Picture this course's building: etcd is the <strong>master ledger in the safe</strong>. The safe has a <strong>guard</strong> who wants two things before the door opens: you must hand over <em>your own badge</em>, and you also want to be sure <em>the guard is genuine</em>. <code>etcdctl</code> (etcd's command-line tool — "ctl" means control) is how you walk into the safe room.</p>
<p>For a Node.js learner, <code>etcdctl</code> is like <code>psql</code> or <code>redis-cli</code>: a command-line client that talks <em>directly</em> to the data store, skipping every application layer above it. Precisely because it is direct, it is powerful and dangerous — section 6 shows why.</p>

<h3>2. Two ways into etcd — and why <code>etcdctl</code>'s way has nobody checking</h3>
<p>Normally everything you do to the cluster goes through the <strong>kube-apiserver</strong> (the single reception desk): authentication, authorization, admission, and only then does the apiserver write to etcd. <code>etcdctl</code> alone <strong>walks around the reception desk</strong> and knocks directly on the safe.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Way 1 — normal</span><span class="lz-t">kubectl → kube-apiserver</span><span class="lz-d">Passes authentication, authorization (RBAC), admission, and is written to the audit log. The apiserver itself presents the client certificate <code>apiserver-etcd-client</code> to etcd.</span></div>
  <div class="lz-step"><span class="lz-k">Port 2379</span><span class="lz-t">etcd (two-way TLS)</span><span class="lz-d">Only certificates signed by <strong>etcd's own CA</strong> get through. Once through, every key is visible.</span></div>
  <div class="lz-step"><span class="lz-k">Way 2 — this lesson</span><span class="lz-t">etcdctl → etcd</span><span class="lz-d">No Kubernetes RBAC, no admission, no apiserver audit log. Only three certificate files stand between you and the whole cluster.</span></div>
</div>
<p>The consequence to remember from now on: <strong>those three certificate files are the keys to the safe</strong>. Whoever holds them can read every Secret and write any object without leaving a trace in the apiserver's audit log. That is why <code>etcdctl</code> is an administrator's tool, used carefully, preferring <em>read-only</em> commands.</p>

<h3>3. The three mandatory certificate flags (and a fourth that shows the way)</h3>
<p>etcd's port 2379 uses <strong>two-way TLS</strong> (<strong>mTLS</strong>, mutual TLS — both sides prove their identity). On an ordinary HTTPS page only the <em>server</em> shows a certificate and the browser checks it. In kubeadm's etcd, the flag <code>--client-cert-auth=true</code> adds the reverse direction: <em>the client must also present a certificate</em>. So you need three files:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">--cacert (trusted CA)</span><span class="v">The CA file you use to verify the <em>etcd server's</em> certificate: "I trust this guard because he carries the seal of this town hall." On a kubeadm cluster this is the <strong>etcd CA</strong>: <code>/etc/kubernetes/pki/etcd/ca.crt</code>.</span></div>
  <div class="kv"><span class="k">--cert (your certificate)</span><span class="v">The badge of <em>you yourself</em>, signed by the etcd CA, which the server checks.</span></div>
  <div class="kv"><span class="k">--key (private key)</span><span class="v">The private key paired with <code>--cert</code>; it proves you really own the badge. <strong>Never</strong> send it anywhere or paste it into a chat.</span></div>
  <div class="kv"><span class="k">--endpoints</span><span class="v">The addresses to connect to, comma-separated, with an explicit <code>https://</code> and port, for example <code>https://127.0.0.1:2379</code>. Not a certificate flag, but without it etcdctl tries its default address.</span></div>
</div>
<p>You can see what the three files do with a "fake etcd" that only speaks two-way TLS. First build a PKI shaped like kubeadm's with <strong>real openssl</strong> (in the <code>tmp/</code> folder, touching no cluster): a dedicated etcd CA, a server certificate, the client certificates <code>healthcheck-client</code> and <code>apiserver-etcd-client</code>, and one client certificate signed by the <em>cluster CA</em> to play a stranger.</p>
<pre><code class="language-bash">bash chay/cka-4-1-etcdctl/00-pki.sh</code></pre>
<div class="out">== etcd/ca.crt
   subject=CN=etcd-ca
   issuer=CN=etcd-ca
   notAfter=Dec  7 05:50:54 2036 GMT
== etcd/server.crt
   subject=CN=cp1
   issuer=CN=etcd-ca
   notAfter=Dec 10 05:50:54 2027 GMT
== etcd/healthcheck-client.crt
   subject=O=system:masters, CN=kube-etcd-healthcheck-client
   issuer=CN=etcd-ca
   notAfter=Dec 10 05:50:54 2027 GMT
== apiserver-etcd-client.crt
   subject=O=system:masters, CN=kube-apiserver-etcd-client
   issuer=CN=etcd-ca
   notAfter=Dec 10 05:50:54 2027 GMT
== lalam.crt
   subject=O=dev, CN=nguoi-la
   issuer=CN=kubernetes
   notAfter=Dec 10 05:50:54 2027 GMT
== tệp khoá/chứng chỉ trong etcd/
ca.crt
ca.key
healthcheck-client.crt
healthcheck-client.key
server.crt
server.key</div>
<p>Then run <code>02-mtls.mjs</code>: a <code>node:tls</code> server on <code>127.0.0.1:21001</code> uses exactly those files with <code>requestCert: true</code> (the equivalent of <code>--client-cert-auth=true</code>), and six "clients" try to connect with six different choices of files. This is a <strong>real model of the handshake</strong>, not etcd — it has no key-value store, only TLS.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/02-mtls.mjs</code></pre>
<div class="out">MÔ HÌNH (không phải etcd) — mTLS thật trên 127.0.0.1:21001 với PKI openssl của 00-pki.sh
1) đủ ba cờ: --cacert etcd/ca.crt, --cert healthcheck-client.crt, --key healthcheck-client.key
   → client: OK: healthy (server thấy client CN=kube-etcd-healthcheck-client)
2) thiếu --cert và --key (chỉ có --cacert)
   → client: LỖI ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED 0093BBF901000000:error:0A00045C:SSL routines:ssl3_read_bytes:tlsv13 alert certificate required:ssl/record/rec_layer_s3.c:918:SSL alert number 116

   → server ghi: từ chối một client — ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE
3) --cacert trỏ nhầm sang CA CỤM (ca.crt) thay vì CA etcd
   → client: LỖI SELF_SIGNED_CERT_IN_CHAIN self-signed certificate in certificate chain
   → server ghi: từ chối một client — ECONNRESET
4) --cert/--key là chứng chỉ do CA CỤM ký (người lạ), cacert đúng
   → client: kết nối bị đóng mà không nhận được gì
   → server ghi: từ chối một client — ECONNRESET
5) đường tắt: dùng server.crt/server.key làm chứng chỉ client (vì có clientAuth)
   → client: OK: healthy (server thấy client CN=cp1)
6) như (1) nhưng gọi bằng địa chỉ không có trong SAN (servername=etcd.vi-du.test)
   → client: LỖI ERR_TLS_CERT_ALTNAME_INVALID Hostname/IP does not match certificate's altnames: Host: etcd.vi-du.test. is not in the cert's altnames: DNS:cp1, DNS:localhost, IP Address:127.0.0.1
   → server ghi: từ chối một client — ECONNRESET</div>
<p>Reading each case (measured on the authoring machine, macOS arm64, Node 26.8.1 — the error wording on your machine may differ a little):</p>
<ul>
<li><strong>Case 1</strong>: all three correct files ⇒ passes, and the server sees the client's name (CN). This is the model to copy.</li>
<li><strong>Case 2</strong>: only <code>--cacert</code>, no <code>--cert/--key</code> ⇒ the server demands a certificate and the client has none. With etcdctl you will see a handshake error or <code>context deadline exceeded</code>.</li>
<li><strong>Case 3</strong>: <code>--cacert</code> points at the cluster CA by mistake ⇒ the client cannot trust the server certificate (signed by the etcd CA). etcdctl is written in Go, so the text will be <code>x509: certificate signed by unknown authority</code>, while Node says <code>SELF_SIGNED_CERT_IN_CHAIN</code> — <em>same cause, different wording</em>.</li>
<li><strong>Case 4</strong>: right CA, but the client certificate was signed by the cluster CA ⇒ the server does not trust the client. This is why a cluster user's certificate does <em>not</em> open etcd.</li>
<li><strong>Case 5</strong>: using <code>server.crt</code>/<code>server.key</code> as the client certificate still passes, because etcd's server certificate also carries the <code>clientAuth</code> usage (lesson 1.3 showed this). It is a handy shortcut on a control-plane machine; the proper client certificates are <code>healthcheck-client</code> or <code>apiserver-etcd-client</code>.</li>
<li><strong>Case 6</strong>: connecting by a name that is not in the server certificate's SAN ⇒ rejected. A practical rule: on a control-plane node just use <code>127.0.0.1</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting the cluster CA in <code>--cacert</code>.</strong> A kubeadm cluster has <em>two</em> CAs that are easy to mix up: <code>/etc/kubernetes/pki/ca.crt</code> (cluster CA) and <code>/etc/kubernetes/pki/etcd/ca.crt</code> (etcd CA). etcd's certificates are signed by the etcd CA, so <code>--cacert</code> must be the etcd CA. If you mistype it the error is "unknown authority" — read it as "I do not trust this guard", then check the <code>--trusted-ca-file</code> flag in the etcd manifest. (That is what etcdctl on the node prints; inside the etcd container the cluster CA file is not even mounted, so you get <code>no such file or directory</code> instead — see B4.)</p></div>
<p>A small note for older documentation: since etcd 3.4 <code>etcdctl</code> speaks API v3 by default; you will still meet <code>ETCDCTL_API=3</code> in old guides — usually not needed now, but harmless.</p>

<h3>4. Take the paths from the static-pod manifest — do not rely on memory</h3>
<p>In lesson 1.5 you learned that the kubelet reads files in <code>/etc/kubernetes/manifests</code> and runs them as <strong>static pods</strong> (employees the floor manager hires directly, not through the reception desk). Two files there hold everything you need:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">etcd.yaml — "the guard"</span><span class="lz-v"><code>--listen-client-urls</code> gives your <code>--endpoints</code>; <code>--trusted-ca-file</code> gives <code>--cacert</code>; <code>--cert-file</code>, <code>--key-file</code> are the server certificate (the shortcut).</span></div>
  <div class="lz-layer"><span class="lz-k">kube-apiserver.yaml — "the regular visitor"</span><span class="lz-v"><code>--etcd-servers</code>, <code>--etcd-cafile</code>, <code>--etcd-certfile</code>, <code>--etcd-keyfile</code>: the client identity the apiserver already uses to talk to etcd — borrowing exactly this set is the most "by the book" way.</span></div>
</div>
<p>The command to read them on a control-plane node (it needs <code>sudo</code> because the files belong to root):</p>
<pre><code class="language-bash">sudo grep -E -- '--(listen-client-urls|trusted-ca-file|cert-file|key-file)=' /etc/kubernetes/manifests/etcd.yaml
sudo grep -E -- '--etcd-(servers|cafile|certfile|keyfile)=' /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm VMs you should see:</strong> for the first command, four flag lines of etcd (usually <code>listen-client-urls</code> containing <code>https://127.0.0.1:2379</code>, and three paths ending in <code>ca.crt</code>, <code>server.crt</code>, <code>server.key</code> inside <code>pki/etcd</code>); for the second, the four <code>--etcd-…</code> lines of the apiserver. <strong>Done when</strong> you can copy all four values for each file.</p></div>
<p>This manual reading is automated by <code>01-tim-duong-dan.mjs</code>: it reads the sample manifests (four YAML files next to the program) with js-yaml and prints the matching <code>etcdctl</code> command. Why read the manifest instead of memorising default paths? Look at the fourth block in the output: a cluster built by someone else moved its certificates to <code>/opt/pki/etcd</code> and listens only on the node address, with <em>no</em> <code>127.0.0.1</code> — the memorised command breaks, the command read from the manifest is right.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/01-tim-duong-dan.mjs</code></pre>
<div class="out">== etcd.yaml: kind=Pod metadata.name=etcd — 17 cờ
  listen-client-urls  = https://127.0.0.1:2379,https://192.168.64.10:2379
  chọn endpoint       = https://127.0.0.1:2379  (có loopback: chạy trên chính node control plane)
  trusted-ca-file    = /etc/kubernetes/pki/etcd/ca.crt
  cert-file          = /etc/kubernetes/pki/etcd/server.crt
  key-file           = /etc/kubernetes/pki/etcd/server.key
  → lệnh (đường tắt: dùng chứng chỉ SERVER làm chứng chỉ client):
    etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key
  initial-cluster liệt kê 1 thành viên
…
== kube-apiserver.yaml: kind=Pod metadata.name=kube-apiserver — 10 cờ
  etcd-servers   = https://127.0.0.1:2379
  etcd-cafile    = /etc/kubernetes/pki/etcd/ca.crt
  etcd-certfile  = /etc/kubernetes/pki/apiserver-etcd-client.crt
  etcd-keyfile   = /etc/kubernetes/pki/apiserver-etcd-client.key
  → lệnh (danh tính của apiserver — chính là "client" đúng nghĩa):
    etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/apiserver-etcd-client.crt --key=/etc/kubernetes/pki/apiserver-etcd-client.key
…
== etcd-di-chuyen.yaml: kind=Pod metadata.name=etcd — 6 cờ
  listen-client-urls  = https://10.20.0.5:2379
  chọn endpoint       = https://10.20.0.5:2379  (KHÔNG có loopback: phải dùng địa chỉ node)
  trusted-ca-file    = /opt/pki/etcd/ca.crt
  cert-file          = /opt/pki/etcd/tls.crt
  key-file           = /opt/pki/etcd/tls.key
  → lệnh (đường tắt: dùng chứng chỉ SERVER làm chứng chỉ client):
    etcdctl --endpoints=https://10.20.0.5:2379 --cacert=/opt/pki/etcd/ca.crt --cert=/opt/pki/etcd/tls.crt --key=/opt/pki/etcd/tls.key</div>
<p>Three things to take away: (1) <code>kube-apiserver.yaml</code> gives you the "proper" client identity; (2) when the manifest lists several members in <code>initial-cluster</code>, add <code>--cluster</code> when checking health (section 5); (3) the manifest is the truth, because the kubelet runs exactly what is in it. The program only <em>reads YAML</em> — it does not run etcd.</p>
<h4>Where to run it from: kubectl exec, crictl exec or etcdctl installed on the node</h4>
<p>kubeadm's <code>etcd</code> image usually ships <code>etcdctl</code>, so the simple way is <code>kubectl -n kube-system exec etcd-&lt;node-name&gt; -- etcdctl …</code>; the paths are then paths <em>inside the container</em> (kubeadm mounts the <code>pki/etcd</code> folder at the same place, so they look the same as on the node). But <code>kubectl exec</code> needs a <strong>live apiserver</strong> — and you often need etcdctl exactly when the apiserver is dead. Then use <code>sudo crictl exec</code> (lesson 1.5) or an <code>etcdctl</code> installed on the node. If <code>etcdctl</code> runs directly on the node you can pack the four values into environment variables (every etcdctl flag has a matching <code>ETCDCTL_&lt;FLAG-NAME&gt;</code> variable; a flag on the command line beats the variable):</p>
<pre><code class="language-bash">export ETCDCTL_ENDPOINTS=https://127.0.0.1:2379
export ETCDCTL_CACERT=/etc/kubernetes/pki/etcd/ca.crt
export ETCDCTL_CERT=/etc/kubernetes/pki/etcd/server.crt
export ETCDCTL_KEY=/etc/kubernetes/pki/etcd/server.key
etcdctl version</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>sudo etcdctl</code> loses your environment variables.</strong> By default <code>sudo</code> cleans the environment, so the four <code>ETCDCTL_…</code> variables you just set vanish and etcdctl falls back to the default non-TLS address. Set the variables <em>after</em> becoming root (<code>sudo -i</code>), or write them right before the command (<code>sudo ETCDCTL_CACERT=… etcdctl …</code>), or use an alias with all flags. This is why many runbooks (operations handbooks) choose an alias.</p></div>

<h3>5. Health and leader: three commands, three different questions</h3>
<p>The three commands are easy to confuse because all of them look at "is the cluster OK". They answer three different questions:</p>
<table><thead><tr><th>Command</th><th>The question it answers</th><th>Do not mistake it for</th></tr></thead><tbody>
<tr><td><code>member list</code></td><td>"Which members does the council's register list, at which addresses?"</td><td>"Who is alive" — it is a <em>register</em>; a dead member is still in it.</td></tr>
<tr><td><code>endpoint health</code></td><td>"Does this endpoint answer a test request in time?" (with the response time)</td><td>"The whole cluster is healthy" — by default it asks only the addresses you pass in <code>--endpoints</code>.</td></tr>
<tr><td><code>endpoint status</code></td><td>"Each member reports: version, DB size, who is leader, term, log index."</td><td>"The data is in sync" — it only gives you numbers to compare.</td></tr>
</tbody></table>
<p>The <code>--cluster</code> flag of <code>endpoint health</code> and <code>endpoint status</code> tells etcdctl to take the <strong>list of addresses from the member register itself</strong> instead of using only the address you typed. On a 3-member cluster, <code>endpoint health</code> without <code>--cluster</code> asks one member and praises it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one endpoint being "healthy" does not mean the cluster is healthy.</strong> On call, you run <code>endpoint health</code> with <code>--endpoints=https://127.0.0.1:2379</code>, see green, and report "etcd is fine" while another member is dead or slow. Always run <code>endpoint health --cluster</code> and <code>endpoint status --cluster -w table</code>, and compare the number of rows with <code>member list</code>. A line reporting an error for one address (not healthy) is a real signal, not noise.</p></div>
<p>The columns of <code>endpoint status -w table</code> you need to read: <code>IS LEADER</code> (who the leader is — exactly one at any moment), <code>RAFT TERM</code> (the term — a change means an election just happened), <code>RAFT INDEX</code> and <code>RAFT APPLIED INDEX</code> (how far in the log — a slow member falls behind), <code>DB SIZE</code> (size of the data file; newer versions add a column for the space actually in use). For a machine-readable form add <code>-w json</code>. The program <code>03-doc-ket-qua.mjs</code> reads exactly that JSON shape from a <strong>hand-built sample file</strong> (fake numbers; the 64-bit IDs are handled as strings) and applies a few rules <em>set by this lesson</em> (the thresholds of 1000 log entries and 50% usage are illustrations, not etcd's thresholds). On a real cluster you save <code>-w json</code> to a file and pass the file name as the argument.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs</code></pre>
<div class="out">PHÂN TÍCH (đọc tệp mẫu; ngưỡng do bài đặt, không phải của etcd)

== kịch bản "khoe": member list có 3 thành viên, endpoint status trả lời được 3
  ENDPOINT                    ID(hex)           LEADER?  TERM  RAFT INDEX  DB SIZE   TRONG DÙNG
  https://192.168.64.10:2379  0f6b75ab2bc471c7  false    5     50210       30 MiB    20 MiB
  https://192.168.64.11:2379  1ed6eb565788e38e  true     5     50210       30 MiB    20 MiB
  https://192.168.64.12:2379  2e426101834d5555  false    5     50209       30 MiB    20 MiB
  ✓ một leader duy nhất: cp2 (1ed6eb565788e38e)
    (quorum 2/3: chịu mất tối đa 1 thành viên)
…
== kịch bản "phan-manh": member list có 3 thành viên, endpoint status trả lời được 3
  ENDPOINT                    ID(hex)           LEADER?  TERM  RAFT INDEX  DB SIZE   TRONG DÙNG
  https://192.168.64.10:2379  0f6b75ab2bc471c7  true     5     50210       2048 MiB  300 MiB
  https://192.168.64.11:2379  1ed6eb565788e38e  false    5     50210       2048 MiB  300 MiB
  https://192.168.64.12:2379  2e426101834d5555  false    5     50210       2048 MiB  300 MiB
  ✓ một leader duy nhất: cp1 (0f6b75ab2bc471c7)
  ⚠ https://192.168.64.10:2379: chỉ 15% tệp dữ liệu đang dùng (300 MiB/2048 MiB) ⇒ phân mảnh, xem defrag ở bài 4.4
    (quorum 2/3: chịu mất tối đa 1 thành viên)
…
== kịch bản "mat-quorum": member list có 3 thành viên, endpoint status trả lời được 1
  ENDPOINT                    ID(hex)           LEADER?  TERM  RAFT INDEX  DB SIZE   TRONG DÙNG
  https://192.168.64.10:2379  0f6b75ab2bc471c7  false    7     50210       30 MiB    20 MiB
  ✗ chỉ 1/3 thành viên trả lời, quorum cần 2 ⇒ cụm không còn nhận ghi; cột "leader" (0000000000000000) không đáng tin
    (quorum 2/3: chịu mất tối đa 1 thành viên)</div>
<p>Three scenarios, three lessons. <strong>"khoe"</strong> (healthy): one leader (<code>cp2</code>), same term; the third member being one log entry behind is normal because it is catching up. <strong>"phan-manh"</strong> (fragmented): a 2048 MiB file with only 300 MiB of data — the file has swollen with history; the cure is compaction and defragmentation in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">lesson 4.4</a>. <strong>"mat-quorum"</strong> (quorum lost): only 1 of 3 answers while quorum needs 2 — the leader column is no longer trustworthy and the cluster has stopped writing; rescuing it is the job of lesson 4.5. Raft and quorum were taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>; here you only need to read the numbers and know what they mean.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">member list</div><div class="lz-nsub">How many members are registered? That number is the denominator for quorum (⌊n/2⌋+1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">endpoint health --cluster</div><div class="lz-nsub">How many answer? Who is missing, and with what error?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">endpoint status --cluster -w table</div><div class="lz-nsub">Exactly one leader? Same term? Is the index far apart? Is the DB bloated?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Still doubtful → read the etcd container log</div><div class="lz-nsub">When etcdctl does not answer, the log tells the truth (journalctl / crictl logs — lesson 1.5).</div></div></div>
</div>
<p>When a command fails, do not guess. The lookup table <code>loi-etcdctl.yaml</code> collects common error texts (the exact wording depends on the version; the lines below are <strong>sample error messages written for this lesson</strong>, not the output of any machine) and <code>05-chan-doan.mjs</code> matches them. It is a simple table lookup, but the order of checks is something worth memorising:</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/05-chan-doan.mjs</code></pre>
<div class="out">BẢNG TRA (không phải etcd) — 9 mẫu lỗi đọc từ loi-etcdctl.yaml

&gt; Error: context deadline exceeded
  nguyên nhân thường gặp: không nhận được trả lời trước hạn: mạng/tường lửa chặn, thành viên chết, hoặc cụm mất quorum
  kiểm tiếp: thử endpoint từng thành viên; rồi kiểm cổng, tường lửa, và số thành viên còn sống

&gt; transport: authentication handshake failed: tls: failed to verify certificate: x509: certificate signed by unknown authority
  nguyên nhân thường gặp: --cacert trỏ nhầm CA (thường là CA cụm /etc/kubernetes/pki/ca.crt thay vì CA etcd /etc/kubernetes/pki/etcd/ca.crt)
  kiểm tiếp: so --cacert với cờ --trusted-ca-file trong manifest etcd

&gt; dial tcp 127.0.0.1:2379: connect: connection refused
  nguyên nhân thường gặp: không có tiến trình nghe ở endpoint đó (etcd chết, sai cổng, sai IP)
  kiểm tiếp: crictl ps -a | grep etcd; ss -ltnp | grep 2379; xem listen-client-urls trong manifest
…
  kiểm tiếp: etcdctl alarm list; xử lý bằng compaction + defragment ở bài 4.4

&gt; Error: something unexpected happened
  (không có trong bảng ⇒ đọc log container etcd, đừng đoán)</div>

<h3>6. Read one key of the cluster to see how the data is stored</h3>
<p>Kubernetes stores every object under the prefix <code>/registry</code>. A key looks like <code>/registry/&lt;kind&gt;/&lt;namespace&gt;/&lt;name&gt;</code> (cluster-wide objects drop the middle part; custom resources add the API group name). A safe read command should always carry <code>--keys-only</code> or <code>--count-only</code> when you only want to look around:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/registry</span><span class="lz-v">The prefix the apiserver uses (by default); changeable with the apiserver's <code>--etcd-prefix</code> flag.</span></div>
  <div class="lz-layer"><span class="lz-k">/configmaps</span><span class="lz-v">The resource kind. Nodes sit under <code>minions</code> (the old name of nodes).</span></div>
  <div class="lz-layer"><span class="lz-k">/default</span><span class="lz-v">The namespace (absent for cluster-wide resources).</span></div>
  <div class="lz-layer"><span class="lz-k">/labflow-cfg</span><span class="lz-v">The object name. The value is the whole object, with the key's revisions alongside.</span></div>
</div>
<p>If you <code>get</code> a key and let the terminal print the value you will see binary garbage: the built-in Kubernetes objects are stored by default in <strong>protobuf</strong> (a compact binary format), starting with 4 bytes <code>k8s</code> + NUL — the apiserver's "signature". Custom resources (CRDs) are stored directly as JSON. To read systematically, ask for <code>-w json</code>: keys and values come base64-encoded inside JSON, together with <code>create_revision</code>, <code>mod_revision</code> and <code>version</code>. The program <code>04-giai-ma.mjs</code> does exactly that. Below I use a <strong>hand-built sample file</strong> <code>mau-get.json</code> (made by <code>04-tao-mau.mjs</code>, which encodes protobuf itself following the "k8s + runtime.Unknown" layout; <em>it is not a record taken from a real cluster</em>) so you can see the shape; in step B5 you run the very same program on your own real data.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/04-tao-mau.mjs
node chay/cka-4-1-etcdctl/04-giai-ma.mjs</code></pre>
<div class="out">đã ghi mau-get.json: 4 khoá mẫu</div>
<div class="out">KHOÁ  /registry/configmaps/default/labflow-cfg
  cấu trúc: tiền tố=/registry  loại=configmaps  namespace=default  tên=labflow-cfg
  create_revision=4021 mod_revision=4021 version=1  (66 byte)
  định dạng: PROTOBUF của Kubernetes (4 byte đầu "k8s" + NUL); apiVersion=v1 kind=ConfigMap
  các chuỗi đọc được trong giá trị: ["labflow-cfg","default","LOG_LEVEL","info"]

KHOÁ  /registry/secrets/default/db-pass
  cấu trúc: tiền tố=/registry  loại=secrets  namespace=default  tên=db-pass
  create_revision=4033 mod_revision=4090 version=2  (78 byte)
  định dạng: PROTOBUF của Kubernetes (4 byte đầu "k8s" + NUL); apiVersion=v1 kind=Secret
  các chuỗi đọc được trong giá trị: ["db-pass","default","password","Mat-khau-mau-123","Opaque"]

KHOÁ  /registry/secrets/default/token-da-ma-hoa
  cấu trúc: tiền tố=/registry  loại=secrets  namespace=default  tên=token-da-ma-hoa
  create_revision=4100 mod_revision=4100 version=1  (39 byte)
  định dạng: ĐÃ MÃ HOÁ — tiền tố "k8s:enc:aescbc:v1:key1:", phần sau là bản mã
  các chuỗi đọc được trong giá trị: []

KHOÁ  /registry/labflow.example/labs/default/lab-a
  cấu trúc: tiền tố=/registry  nhóm API=labflow.example  loại=labs  namespace=default  tên=lab-a
  create_revision=5002 mod_revision=5010 version=3  (122 byte)
  định dạng: JSON (tài nguyên tuỳ biến lưu thẳng dạng JSON)
  {"apiVersion":"labflow.example/v1","kind":"Lab","metadata":{"name":"lab-a","namespace":"default"},"spec":{"phong":"B101"}}
</div>
<p>Four keys, four lessons. <strong>ConfigMap</strong>: you can read the name, namespace and key strings. <strong>An unencrypted Secret</strong>: the password string shows up verbatim — because in protobuf <code>data</code> is raw bytes; the <em>base64</em> you see in <code>kubectl get secret -o yaml</code> is only how the API layer presents it (shown in lesson 1.3). <strong>An encrypted Secret</strong>: the value starts with the prefix <code>k8s:enc:aescbc:v1:key1:</code> and the rest is ciphertext — how to enable it is in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5</a>. <strong>A custom resource</strong>: plain JSON.</p>
<div class="callout danger"><p><strong>The attacker's corner — the three certificate files are the key to the whole cluster.</strong> A person (or a compromised process) that can read <code>server.key</code>/<code>healthcheck-client.key</code> on a control-plane node can read every Secret in etcd with exactly the commands you just learned — without RBAC, and without a line in the apiserver audit log. How to reduce the risk: private keys readable by root only (check with <code>ls -l</code>), port 2379 listening only on loopback and the node address (lesson 1.3), only a few people allowed onto control-plane nodes, encryption of Secrets at rest (lesson 5.5), and <strong>treat the etcd backup as confidential data</strong> (lesson 4.2).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>put</code>/<code>del</code> on a real cluster "to be quick".</strong> <code>etcdctl</code> has write and delete commands. Writing straight into <code>/registry</code> skips admission, validation and audit; deleting a prefix may wipe a whole resource kind before any controller can warn you. A working rule: in this lesson and at a company, use <em>only</em> <code>get</code>, <code>member list</code>, <code>endpoint …</code>, <code>alarm list</code>, <code>version</code>; any write goes through a change request (a formal request for a change) and a backup that has been test-restored.</p></div>

<h3>7. Step-by-step run</h3>
<p><strong>Part A — on the authoring machine</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0 — yours will differ; learners use Node 22+ and need <code>openssl</code> for step A1). The authoring machine has <strong>no cluster and no etcd</strong>, so the programs below either use a real openssl PKI or are simulations/static checks; the first line of the output says which. Run from the project root:</p>
<table><thead><tr><th>Step</th><th>Command</th><th>What you see</th><th>Kind</th></tr></thead><tbody>
<tr><td>A1</td><td><code>bash chay/cka-4-1-etcdctl/00-pki.sh</code></td><td>etcd CA, server/client certificates, one "stranger" certificate of the cluster CA</td><td>real openssl</td></tr>
<tr><td>A2</td><td><code>node chay/cka-4-1-etcdctl/02-mtls.mjs</code></td><td>Six ways of choosing the three files → which pass, which are rejected</td><td>real TLS model (not etcd)</td></tr>
<tr><td>A3</td><td><code>node chay/cka-4-1-etcdctl/01-tim-duong-dan.mjs</code></td><td>From static-pod manifests to the etcdctl command</td><td>YAML read (static)</td></tr>
<tr><td>A4</td><td><code>node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs</code></td><td>Read <code>endpoint status</code> / <code>member list</code> results</td><td>hand-built sample + lesson rules</td></tr>
<tr><td>A5</td><td><code>node chay/cka-4-1-etcdctl/04-tao-mau.mjs</code> then <code>04-giai-ma.mjs</code></td><td>Decode keys/values from <code>get -w json</code></td><td>hand-built sample</td></tr>
<tr><td>A6</td><td><code>node chay/cka-4-1-etcdctl/05-chan-doan.mjs</code></td><td>Lookup table of etcdctl errors</td><td>lookup table</td></tr>
</tbody></table>
<p><strong>Part B — commands for your kubeadm VMs</strong> (3 machines built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; if you use kind the etcd pod is named <code>etcd-&lt;cluster-name&gt;-control-plane</code>). These commands are <strong>not run in this lesson</strong>; each block has "you should see" and "Done when". All of them are <em>read-only</em>, except B5, which creates and then deletes a trial ConfigMap/Secret.</p>
<h4>B1. Find the etcd pod and pack the three flags into an alias</h4>
<pre><code class="language-bash">kubectl -n kube-system get pod -l component=etcd
ETCD_POD=$(kubectl -n kube-system get pod -l component=etcd -o name | head -1)
alias ec="kubectl -n kube-system exec $ETCD_POD -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
ec version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm VMs you should see:</strong> the first command lists exactly one etcd pod (READY <code>1/1</code>, STATUS <code>Running</code>); <code>ec version</code> prints two lines, the <code>etcdctl</code> version and the <code>API version</code>. If it complains about a missing file, your paths differ from the defaults — go back to section 4 and read the manifest. <strong>Done when</strong> <code>ec version</code> prints two lines.</p></div>
<h4>B2. Who the members are, who is alive, who is leader</h4>
<pre><code class="language-bash">ec member list -w table
ec endpoint health --cluster -w table
ec endpoint status --cluster -w table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm VMs you should see:</strong> the <code>member list</code> table has the columns ID, STATUS (<code>started</code>), NAME, PEER ADDRS, CLIENT ADDRS; the <code>endpoint health</code> table has a HEALTH column saying <code>true</code> for each address together with the response time; the <code>endpoint status</code> table has the columns IS LEADER, RAFT TERM, RAFT INDEX. A one-control-plane cluster has <strong>exactly one row</strong> in each table and that row is the leader. <strong>Done when</strong> you can state the member name, its ID, the etcd version and the RAFT TERM.</p></div>
<h4>B3. Save the result as JSON and read it with this lesson's program</h4>
<pre><code class="language-bash">ec endpoint status --cluster -w json &gt; status.json
node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs status.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> <code>status.json</code> is an array, each element having <code>Endpoint</code> and <code>Status</code>; the program prints a table with the columns LEADER?, TERM, RAFT INDEX and one conclusion line about the leader (for a raw file, the member name is replaced by the endpoint address). <strong>Done when</strong> the program's conclusion matches the IS LEADER column you saw in B2.</p></div>
<h4>B4. Try "losing the key": run with the cluster CA to see the error (two variants)</h4>
<p><strong>B4a — inside the etcd container</strong> (the same <code>kubectl exec</code> as the B1 alias):</p>
<pre><code class="language-bash">kubectl -n kube-system exec $ETCD_POD -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> the command does <em>not</em> report healthy, and the error is <strong>not</strong> "unknown authority" but <code>open /etc/kubernetes/pki/ca.crt: no such file or directory</code> (plus <code>command terminated with exit code 1</code>). Reason: the etcd static-pod manifest mounts only the directory <code>/etc/kubernetes/pki/etcd</code> into the container (see <code>volumeMounts</code> in section 4), so the <em>cluster</em> CA <code>/etc/kubernetes/pki/ca.crt</code> simply does not exist there — etcdctl fails while reading the file, before any TLS handshake. This is a second flavour of "wrong <code>--cacert</code>": the path is wrong, not the trust. <strong>Done when</strong> you can say why the container cannot see that file.</p></div>
<p><strong>B4b — etcdctl installed on the control-plane node</strong> (needs <code>sudo</code> to read the keys; the node has both CAs, so the file exists and the handshake really runs):</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (no cluster here) — on your node you should see:</strong> the command does <em>not</em> report healthy; the error line contains <code>x509: certificate signed by unknown authority</code> (or <code>context deadline exceeded</code> after retries; exact text depends on the version). This is the "unknown authority" of case 3 in section 3. Change <code>--cacert</code> back to <code>/etc/kubernetes/pki/etcd/ca.crt</code> and it works again. If <code>etcdctl</code> is not installed on the node, skip B4b — B4a already shows a wrong <code>--cacert</code>. <strong>Done when</strong> you can look at either error and name "which flag is wrong" before opening the lookup table, and you know that <em>no such file</em> = path problem, <em>unknown authority</em> = trust problem.</p></div>
<h4>B5. Read a ConfigMap and a Secret of your own inside etcd</h4>
<pre><code class="language-bash">kubectl create configmap labflow-cfg --from-literal=LOG_LEVEL=info
kubectl create secret generic db-pass --from-literal=password=Mat-khau-thu-nghiem
ec get /registry/configmaps/default/labflow-cfg -w json | node chay/cka-4-1-etcdctl/04-giai-ma.mjs -
ec get /registry/secrets/default/db-pass -w json | node chay/cka-4-1-etcdctl/04-giai-ma.mjs -
kubectl delete configmap labflow-cfg
kubectl delete secret db-pass</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> for the ConfigMap: a <code>PROTOBUF</code> format line, <code>kind=ConfigMap</code> and strings such as <code>labflow-cfg</code>, <code>LOG_LEVEL</code>, <code>info</code>. For the Secret: <code>kind=Secret</code> and the string <code>Mat-khau-thu-nghiem</code> showing verbatim (if your cluster has not enabled encryption of Secrets at rest — the default is not enabled). <strong>Done when</strong> you have seen a password inside etcd with your own eyes.</p></div>
<h4>B6. When the apiserver is dead: reach etcd through crictl</h4>
<pre><code class="language-bash">sudo crictl ps --name etcd -q
sudo crictl exec $(sudo crictl ps --name etcd -q | head -1) etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> the first command prints a container ID; the second reports <code>127.0.0.1:2379</code> or <code>https://127.0.0.1:2379</code> as healthy with a response time. This way <strong>does not need the apiserver</strong> — you may retry after pausing the apiserver in your lab environment. <strong>Done when</strong> it works even while <code>kubectl</code> does not answer.</p></div>

<h3>8. How it breaks — incidents and the attacker's view</h3>
<p>Failures with <code>etcdctl</code> almost always fall into four groups, and the symptom can be looked up in the table from section 5:</p>
<table><thead><tr><th>Symptom</th><th>Usually…</th><th>First thing to do</th></tr></thead><tbody>
<tr><td><code>x509: certificate signed by unknown authority</code></td><td>Wrong <code>--cacert</code> (cluster CA instead of etcd CA)</td><td>Compare with <code>--trusted-ca-file</code> in the etcd manifest</td></tr>
<tr><td><code>x509: certificate has expired</code></td><td>An expired certificate (or a skewed machine clock)</td><td><code>openssl x509 -noout -enddate</code>; lesson 5.2</td></tr>
<tr><td><code>connection refused</code></td><td>etcd is not running / wrong port / wrong IP</td><td><code>crictl ps -a</code>, etcd container log</td></tr>
<tr><td><code>context deadline exceeded</code></td><td>Network/firewall blocks, or quorum is lost</td><td>Try each member; count who is alive</td></tr>
<tr><td><code>mvcc: database space exceeded</code></td><td>Over the space quota (NOSPACE)</td><td><code>alarm list</code>; lesson 4.4</td></tr>
</tbody></table>
<p><strong>Expired certificates</strong> are the classic: client/server certificates generated by kubeadm expire after 1 year (the CA after 10). When the apiserver↔etcd certificate expires, kubectl reports an x509 error and the whole cluster looks like it "died on its own" — lesson 5.2 teaches how to check and renew. Two real incidents from Kubernetes infrastructure (Reddit's "Pi-Day" on 14 March 2023 during an upgrade 1.23→1.24, and Datadog on 8 March 2023 involving a systemd patch and Cilium-managed routes) are in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af catalogue</a>; they are not directly about etcdctl but share the lesson: <em>each layer of the cluster can fail in its own way, and you need tools to look at each layer</em>.</p>

<h3>9. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs one PostgreSQL inside Docker Compose on one VPS; the backend connects with a connection string kept in <code>/opt/…/.env</code> on the VPS. Three pieces of information (address, account, password) play the role of etcdctl's <em>three certificate files</em>. To learn whether PostgreSQL is alive you would run a <code>SELECT 1</code> or <code>pg_isready</code> — the same idea as <code>endpoint health</code>; to learn whether it can read and write you try a real statement — the same idea as reading a key. With no cluster there is <strong>no etcd to talk to</strong>, and that is a good thing: fewer keys to guard. You need etcdctl only when (1) your company or client <em>builds its own</em> kubeadm cluster (the self-hosted model at banks, telecoms…) and must back up and rescue etcd; or (2) you sit the CKA exam, where reading manifests to find certificates comes up again and again. With managed clusters (EKS/GKE/AKS), etcd lives in the part the provider runs and is usually not open to you — you still learn the ideas but do not run etcdctl.</p>

<h3>10. How it is done at a company</h3>
<ul>
<li><strong>The alias lives in the runbook</strong> (operations handbook), not in one person's memory. Certificate paths are written from that cluster's real manifest.</li>
<li><strong>Read-only is the default.</strong> Write/delete/compact/defrag commands go through a change request and a second pair of eyes; before that there must be a backup that has been test-restored (chapter 4).</li>
<li><strong>The keys are handled like secrets</strong>: private keys never leave the control-plane node and are never pasted into chats or tickets; only a few people may enter control-plane nodes, with a recorded emergency path.</li>
<li><strong>Monitoring instead of typing</strong>: etcd metrics (the metrics port, which kubeadm binds to loopback by default) are scraped by Prometheus; alerts exist for certificates nearing expiry and for DB size; <code>etcdctl</code> is the tool for when something happens.</li>
<li><strong>An intern DevOps in the first week</strong> is typically allowed by the mentor to run <code>member list</code> and <code>endpoint health --cluster</code> on a test cluster to get familiar, not to touch production. Knowing to read the manifest to find the paths is the skill that makes a mentor see you as "usable".</li>
<li><strong>Managed clusters</strong>: no etcdctl; the team's job is upgrades, add-ons, quotas, scheduling — but when the provider's docs mention "etcd" you know what they are talking about.</li>
</ul>

<h3>11. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p>Practice in CKA style: a short task, a running clock, a check by command. The current CKA curriculum no longer lists etcd as its own item, but this is real administrator work; do not read this lesson as "certainly in the exam".</p>
<p><strong>Task 1 (suggested 6 minutes).</strong> On a control-plane node, write to <code>/tmp/etcd-thongtin.txt</code>: the member table, the status table of the whole cluster and the etcd version. Confirm there is exactly one <code>true</code> in the <code>IS LEADER</code> column.</p>
<pre><code class="language-bash">ec member list -w table | tee /tmp/etcd-thongtin.txt
ec endpoint status --cluster -w table | tee -a /tmp/etcd-thongtin.txt
ec version | tee -a /tmp/etcd-thongtin.txt
grep -c true /tmp/etcd-thongtin.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> a file with three parts (two tables and the version lines). <code>grep -c true</code> prints <code>1</code> (only the leader's IS LEADER cell contains <code>true</code>; IS LEARNER is <code>false</code>) — but read that column yourself instead of trusting only the number. <strong>Done when</strong> you point to exactly one leader row.</p></div>
<p><strong>Task 2 (suggested 8 minutes).</strong> Work <strong>on a control-plane node with <code>etcdctl</code> installed and <code>sudo</code></strong>. A colleague sends the command <code>etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code> that, run there, reports "unknown authority". Using only the static-pod manifest, find the wrong flag and fix it so the command works. (If you run the same command through <code>kubectl exec</code> or <code>crictl exec</code>, the error is different — <code>no such file or directory</code>, see B4a — but you read the same <code>--trusted-ca-file</code> in the manifest to fix it.)</p>
<pre><code class="language-bash">sudo grep -E -- '--trusted-ca-file=' /etc/kubernetes/manifests/etcd.yaml
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> the grep prints etcd's CA path (ending in <code>etcd/ca.crt</code>); the second command (<code>etcdctl</code> on the node, with only <code>--cacert</code> changed) reports healthy. The error comes from <code>--cacert</code> being the cluster CA; just replace it with the etcd CA. In the container (B1 alias) the same fix is already built into <code>ec</code>. <strong>Done when</strong> <code>endpoint health</code> reports healthy after you change exactly one flag.</p></div>

<h3>12. What the interviewer will ask</h3>
<p><strong>(Intern/fresher) "What do you need to connect <code>etcdctl</code> to a kubeadm cluster's etcd, and where do you get it?"</strong><br>Model answer: <code>--endpoints</code> and three files <code>--cacert</code>, <code>--cert</code>, <code>--key</code>; taken from the manifest <code>/etc/kubernetes/manifests/etcd.yaml</code> (or the client identity in the apiserver manifest). <em>Follow-up:</em> "Why both cert and key, not just the CA?" — because etcd uses two-way TLS, so the client must also prove its identity. <em>Common mistakes:</em> putting the cluster CA in <code>--cacert</code>; forgetting <code>https://</code>; saying "password" because they think etcd is like PostgreSQL.</p>
<p><strong>(1–2 years) "If <code>endpoint health</code> says healthy, the cluster is healthy, right?"</strong><br>Model answer: not necessarily; by default it only asks the endpoints you pass. Add <code>--cluster</code> and look at <code>endpoint status</code> to check leader, term, index and DB size. <em>Follow-up:</em> "Which command shows a lost quorum?" — health errors out, and status answers for only a few members. <em>Common mistakes:</em> confusing <code>member list</code> (the register) with liveness.</p>
<p><strong>(1–2 years) "How do you know who the leader is, and what does a constantly changing term mean?"</strong><br>Model answer: the IS LEADER column of <code>endpoint status --cluster</code>; a constantly changing term means repeated elections — suspect network or disk slowness. <em>Follow-up:</em> "Why does a slow disk cause elections?" — a member cannot write in time to keep up with heartbeats, so followers think the leader is dead (Raft: lesson 1.3, disks: lesson 4.4). <em>Common mistakes:</em> blaming the apiserver instead of looking at etcd.</p>
<p><strong>(3+ years) "Why is reading <code>/registry</code> with etcdctl more dangerous than <code>kubectl get secret</code>, and how do you guard against it?"</strong><br>Model answer: etcdctl bypasses the apiserver's RBAC/audit, and Secrets are not encrypted in etcd by default so they read verbatim; guard with access control on control-plane nodes, private keys readable by root only, encryption of Secrets at rest, and protecting backups. <em>Follow-up:</em> "Does encryption at rest stop someone holding a client certificate?" — not completely, because the encryption key sits on the control-plane node itself in the apiserver config (with KMS it differs); it is defence in depth, not a magic cure. <em>Common mistakes:</em> thinking "base64 is encryption".</p>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Next lesson — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 Taking snapshots</a>: uses exactly this set of flags to <code>snapshot save</code>, verify and store it off the node. Then <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 Restoring</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4 Maintenance</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 The drill</a>.</li>
<li>Certificates: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1 The cluster PKI</a> (the tree of three CAs) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 renewal</a>. Encrypting Secrets at rest in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</li>
<li>Underlying TLS skills: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-2-bat-tay-tls">netdev 6.2 — the TLS 1.3 handshake</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-4-loi-tls">6.4 — diagnosing TLS errors</a>.</li>
<li>To be studied in depth (in preparation): the distributed-systems course (Raft, etcd in the wild) and cloud-container-security (etcd's attack surface, secrets in etcd).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>bash chay/cka-4-1-etcdctl/00-pki.sh</code> then <code>node chay/cka-4-1-etcdctl/02-mtls.mjs</code>; note which cases pass, which are rejected and why.</li>
<li>Run <code>node chay/cka-4-1-etcdctl/01-tim-duong-dan.mjs</code>; point out the <code>--endpoints</code> value that the <code>etcd-di-chuyen.yaml</code> variant forces on you and why <code>127.0.0.1</code> cannot be used.</li>
<li>Run <code>node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs</code>; edit <code>mau-etcdctl.json</code> into a 3-member cluster with two different leaders and see how the program reacts.</li>
<li>On your VMs do B1–B2 and B5; capture the <code>endpoint status</code> table.</li>
<li>🚀 Challenge: add to <code>03-doc-ket-qua.mjs</code> a warning rule for when <code>dbSize</code> passes a threshold you choose, then try it on <code>mau-etcdctl.json</code>.</li>
</ol><p><strong>Done when:</strong> you can explain every case in the output of <code>02-mtls.mjs</code> without looking at the lesson, and on your cluster you see exactly one IS LEADER = true row.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">etcdctl</span><span class="v">The client that talks straight to etcd, bypassing the apiserver.</span></div>
  <div class="kv"><span class="k">mTLS — mutual TLS</span><span class="v">Both sides present certificates: the client checks the server and the server checks the client.</span></div>
  <div class="kv"><span class="k">--cacert / --cert / --key</span><span class="v">The CA to trust the server / your certificate / your private key.</span></div>
  <div class="kv"><span class="k">endpoint</span><span class="v">The address + port used to connect to one etcd member.</span></div>
  <div class="kv"><span class="k">static pod</span><span class="v">A pod the kubelet runs from a file in <code>/etc/kubernetes/manifests</code>.</span></div>
  <div class="kv"><span class="k">leader / term</span><span class="v">The member that accepts writes, and the number of the election term.</span></div>
  <div class="kv"><span class="k">protobuf</span><span class="v">The compact binary format the apiserver uses to store built-in objects; starts with <code>k8s</code> + NUL.</span></div>
  <div class="kv"><span class="k">runbook</span><span class="v">A step-by-step document for one operational situation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>etcdctl</code> needs <code>--endpoints</code> and three files <code>--cacert</code>, <code>--cert</code>, <code>--key</code> because etcd's port uses two-way TLS.</li>
<li><code>--cacert</code> must be <em>etcd's</em> CA, not the cluster CA; a certificate signed by the cluster CA cannot open etcd.</li>
<li>Take the paths from the static-pod manifests — <code>etcd.yaml</code> and <code>kube-apiserver.yaml</code> — not from memory.</li>
<li><code>endpoint health</code> asks only the endpoints you give it; use <code>--cluster</code> and <code>endpoint status</code> to learn about the whole cluster, leader, term, index and size.</li>
<li>Read keys with <code>-w json</code> and decode: built-in objects are stored as protobuf (starting with <code>k8s</code>), and an unencrypted Secret reads verbatim.</li>
<li>etcdctl bypasses the apiserver's RBAC/audit: guard the three files like the keys to a safe, and prefer read-only commands.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The Kubernetes page on checking health, backing up and restoring etcd — includes the three certificate flags.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The file list under /etc/kubernetes/pki, including etcd's own CA and the apiserver-etcd-client certificate.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Compaction, defragmentation, space quota — the basis for the DB SIZE column and lesson 4.4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Read before lesson 4.3: restoring from a snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">How to turn on encryption of Secrets at rest in etcd — ties to section 6 and lesson 5.5.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · etcdctl</span>
<h2>Muốn nói chuyện với etcd, bạn phải xuất trình ba tệp chứng chỉ — và cả ba đã nằm sẵn trong manifest static pod, chỉ cần biết chỗ đọc</h2>
<p class="lead">Chương 4 là chương của sổ cái: sao lưu, khôi phục, chăm sóc etcd. Mọi việc đó bắt đầu từ một kỹ năng nhỏ mà nhiều người vấp: gõ được một lệnh <code>etcdctl</code> chạy ra kết quả. Bài này dạy bạn nối vào etcd của cụm kubeadm bằng ba cờ chứng chỉ, lấy đúng đường dẫn từ manifest thay vì nhớ mang máng, đọc được sức khoẻ và leader, rồi mở một khoá của cụm để thấy dữ liệu thật sự nằm thế nào.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-4-1-etcdctl/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-4-1-etcdctl/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">bài 1.3 — etcd</a>: etcd là kho khoá–giá trị có phiên bản (revision), các thành viên đồng thuận bằng Raft, cụm chỉ ghi được khi còn <strong>quorum</strong> (đa số), nên chọn 3 hoặc 5 thành viên. Bạn cũng đã thấy etcd chạy như một static pod, có CA riêng, và đã gõ thử vài lệnh <code>ec …</code> bằng một alias được cho sẵn. Về TLS nói chung (chuỗi chứng chỉ, CA) bạn đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3</a>.</p></div>
<p>Bài 1.3 trả lời "etcd là gì và vì sao nó lo chuyện đa số". Bài này trả lời câu hỏi của người <em>vận hành</em>: <strong>"tôi gõ lệnh gì, với chứng chỉ nào, để hỏi etcd — và đọc câu trả lời ra sao?"</strong> Hình dung toà nhà của khoá này: etcd là <strong>sổ cái gốc trong két sắt</strong>. Két có <strong>người gác</strong> đòi hai thứ trước khi mở cửa: bạn phải đưa <em>thẻ của bạn</em>, và bạn cũng muốn chắc rằng <em>người gác là thật</em>. <code>etcdctl</code> (công cụ dòng lệnh của etcd — "ctl" là control) là cách bạn đi vào phòng két.</p>
<p>Với người học Node.js, <code>etcdctl</code> giống <code>psql</code> hay <code>redis-cli</code>: một client dòng lệnh nói <em>thẳng</em> với kho dữ liệu, bỏ qua mọi lớp ứng dụng ở trên. Chính vì "thẳng" nên nó mạnh và nguy hiểm — mục 6 sẽ cho thấy vì sao.</p>

<h3>2. Hai đường vào etcd — và vì sao đường của <code>etcdctl</code> không có ai kiểm</h3>
<p>Bình thường, mọi thứ bạn làm với cụm đi qua <strong>kube-apiserver</strong> (quầy lễ tân duy nhất): xác thực, phân quyền, admission, rồi apiserver mới ghi vào etcd. Riêng <code>etcdctl</code> đi <strong>vòng qua lễ tân</strong>, gõ cửa thẳng két sắt.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đường 1 — bình thường</span><span class="lz-t">kubectl → kube-apiserver</span><span class="lz-d">Qua xác thực, phân quyền (RBAC), admission, ghi audit log. Apiserver tự xuất trình chứng chỉ client <code>apiserver-etcd-client</code> cho etcd.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2379</span><span class="lz-t">etcd (TLS hai chiều)</span><span class="lz-d">Chỉ chứng chỉ do <strong>CA của etcd</strong> ký mới qua cổng. Qua cổng rồi là thấy mọi khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Đường 2 — của bài này</span><span class="lz-t">etcdctl → etcd</span><span class="lz-d">Không RBAC của Kubernetes, không admission, không audit log của apiserver. Chỉ có ba tệp chứng chỉ chắn giữa bạn và toàn bộ cụm.</span></div>
</div>
<p>Hệ quả cần nhớ từ giờ: <strong>ba tệp chứng chỉ ấy là chìa khoá két</strong>. Ai có chúng thì đọc được mọi Secret, ghi được mọi đối tượng mà không để lại dấu trong audit log của apiserver. Vì thế <code>etcdctl</code> là công cụ của quản trị viên, dùng cẩn thận, ưu tiên các lệnh <em>chỉ đọc</em>.</p>

<h3>3. Ba cờ chứng chỉ bắt buộc (và cờ thứ tư để chỉ đường)</h3>
<p>Cổng 2379 của etcd dùng <strong>TLS hai chiều</strong> (<strong>mTLS</strong>, mutual TLS — hai bên cùng chứng minh danh tính). Khi bạn vào một trang HTTPS bình thường, chỉ <em>server</em> xuất trình chứng chỉ và trình duyệt kiểm. Ở etcd của kubeadm, cờ <code>--client-cert-auth=true</code> bắt thêm chiều ngược lại: <em>client cũng phải xuất trình chứng chỉ</em>. Nên bạn cần ba tệp:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">--cacert (CA tin cậy)</span><span class="v">Tệp CA để bạn kiểm chứng chứng chỉ của <em>server etcd</em>. Là "tôi tin người gác này vì có dấu của toà thị chính này". Trên cụm kubeadm là CA <strong>của etcd</strong>: <code>/etc/kubernetes/pki/etcd/ca.crt</code>.</span></div>
  <div class="kv"><span class="k">--cert (chứng chỉ của bạn)</span><span class="v">Thẻ ra vào của <em>chính bạn</em>, do CA etcd ký, để server kiểm.</span></div>
  <div class="kv"><span class="k">--key (khoá riêng)</span><span class="v">Khoá riêng đi cặp với <code>--cert</code>; chứng minh bạn thật sự là chủ tấm thẻ. <strong>Không bao giờ</strong> gửi đi hay dán lên chat.</span></div>
  <div class="kv"><span class="k">--endpoints (điểm cuối)</span><span class="v">Địa chỉ để nối tới, ngăn cách bằng dấu phẩy, ghi rõ <code>https://</code> và cổng, ví dụ <code>https://127.0.0.1:2379</code>. Không phải cờ chứng chỉ, nhưng thiếu nó etcdctl sẽ thử địa chỉ mặc định.</span></div>
</div>
<p>Bạn có thể tự thấy ba tệp làm gì bằng một "etcd giả" chỉ biết TLS hai chiều. Trước hết dựng một PKI giống cấu trúc kubeadm bằng <strong>openssl thật</strong> (trong thư mục <code>tmp/</code>, không đụng tới cụm nào): một CA riêng của etcd, chứng chỉ server, chứng chỉ client <code>healthcheck-client</code> và <code>apiserver-etcd-client</code>, và một chứng chỉ client do <em>CA cụm</em> ký để đóng vai người lạ.</p>
<pre><code class="language-bash">bash chay/cka-4-1-etcdctl/00-pki.sh</code></pre>
<div class="out">== etcd/ca.crt
   subject=CN=etcd-ca
   issuer=CN=etcd-ca
   notAfter=Dec  7 05:50:54 2036 GMT
== etcd/server.crt
   subject=CN=cp1
   issuer=CN=etcd-ca
   notAfter=Dec 10 05:50:54 2027 GMT
== etcd/healthcheck-client.crt
   subject=O=system:masters, CN=kube-etcd-healthcheck-client
   issuer=CN=etcd-ca
   notAfter=Dec 10 05:50:54 2027 GMT
== apiserver-etcd-client.crt
   subject=O=system:masters, CN=kube-apiserver-etcd-client
   issuer=CN=etcd-ca
   notAfter=Dec 10 05:50:54 2027 GMT
== lalam.crt
   subject=O=dev, CN=nguoi-la
   issuer=CN=kubernetes
   notAfter=Dec 10 05:50:54 2027 GMT
== tệp khoá/chứng chỉ trong etcd/
ca.crt
ca.key
healthcheck-client.crt
healthcheck-client.key
server.crt
server.key</div>
<p>Rồi chạy <code>02-mtls.mjs</code>: một server <code>node:tls</code> trên <code>127.0.0.1:21001</code> dùng đúng các tệp trên với <code>requestCert: true</code> (tương đương <code>--client-cert-auth=true</code>), và sáu "client" thử nối bằng sáu cách chọn tệp khác nhau. Đây là <strong>mô hình thật của phần bắt tay</strong>, không phải etcd — nó không có khoá–giá trị, chỉ có TLS.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/02-mtls.mjs</code></pre>
<div class="out">MÔ HÌNH (không phải etcd) — mTLS thật trên 127.0.0.1:21001 với PKI openssl của 00-pki.sh
1) đủ ba cờ: --cacert etcd/ca.crt, --cert healthcheck-client.crt, --key healthcheck-client.key
   → client: OK: healthy (server thấy client CN=kube-etcd-healthcheck-client)
2) thiếu --cert và --key (chỉ có --cacert)
   → client: LỖI ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED 0093BBF901000000:error:0A00045C:SSL routines:ssl3_read_bytes:tlsv13 alert certificate required:ssl/record/rec_layer_s3.c:918:SSL alert number 116

   → server ghi: từ chối một client — ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE
3) --cacert trỏ nhầm sang CA CỤM (ca.crt) thay vì CA etcd
   → client: LỖI SELF_SIGNED_CERT_IN_CHAIN self-signed certificate in certificate chain
   → server ghi: từ chối một client — ECONNRESET
4) --cert/--key là chứng chỉ do CA CỤM ký (người lạ), cacert đúng
   → client: kết nối bị đóng mà không nhận được gì
   → server ghi: từ chối một client — ECONNRESET
5) đường tắt: dùng server.crt/server.key làm chứng chỉ client (vì có clientAuth)
   → client: OK: healthy (server thấy client CN=cp1)
6) như (1) nhưng gọi bằng địa chỉ không có trong SAN (servername=etcd.vi-du.test)
   → client: LỖI ERR_TLS_CERT_ALTNAME_INVALID Hostname/IP does not match certificate's altnames: Host: etcd.vi-du.test. is not in the cert's altnames: DNS:cp1, DNS:localhost, IP Address:127.0.0.1
   → server ghi: từ chối một client — ECONNRESET</div>
<p>Đọc từng ca (đo trên máy soạn macOS arm64, Node 26.8.1 — chữ lỗi của máy bạn có thể khác chút):</p>
<ul>
<li><strong>Ca 1</strong>: đủ ba tệp đúng ⇒ qua, và server thấy tên (CN) của client. Đây là hình mẫu.</li>
<li><strong>Ca 2</strong>: chỉ có <code>--cacert</code>, thiếu <code>--cert/--key</code> ⇒ server đòi chứng chỉ và client không có. Với etcdctl bạn sẽ thấy lỗi bắt tay hoặc <code>context deadline exceeded</code>.</li>
<li><strong>Ca 3</strong>: <code>--cacert</code> trỏ nhầm sang CA cụm ⇒ phía client không tin được chứng chỉ server (do CA etcd ký). Etcdctl viết bằng Go nên chữ sẽ là <code>x509: certificate signed by unknown authority</code>, Node nói <code>SELF_SIGNED_CERT_IN_CHAIN</code> — <em>cùng một nguyên nhân, khác lời lẽ</em>.</li>
<li><strong>Ca 4</strong>: CA đúng nhưng chứng chỉ client do CA cụm ký ⇒ server không tin client. Đây là lý do một chứng chỉ người dùng cụm <em>không</em> mở được etcd.</li>
<li><strong>Ca 5</strong>: dùng <code>server.crt</code>/<code>server.key</code> làm chứng chỉ client vẫn qua, vì chứng chỉ server của etcd có cả công dụng <code>clientAuth</code> (bài 1.3 đã chỉ ra). Đó là đường tắt tiện trên máy control plane; chứng chỉ client đúng nghĩa là <code>healthcheck-client</code> hoặc <code>apiserver-etcd-client</code>.</li>
<li><strong>Ca 6</strong>: gọi bằng tên không có trong SAN của chứng chỉ server ⇒ bị từ chối. Quy tắc thực dụng: trên node control plane cứ dùng <code>127.0.0.1</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa nhầm CA cụm vào <code>--cacert</code>.</strong> Cụm kubeadm có <em>hai</em> CA hay bị lẫn: <code>/etc/kubernetes/pki/ca.crt</code> (CA cụm) và <code>/etc/kubernetes/pki/etcd/ca.crt</code> (CA etcd). Chứng chỉ của etcd do CA etcd ký, nên <code>--cacert</code> phải là CA etcd. Gõ nhầm thì lỗi là "unknown authority" — cứ đọc thành "tôi không tin người gác này", rồi kiểm lại cờ <code>--trusted-ca-file</code> trong manifest etcd. (Đó là lỗi etcdctl trên node in ra; trong container etcd tệp CA cụm còn không được gắn vào, nên bạn sẽ thấy <code>no such file or directory</code> — xem B4.)</p></div>
<p>Một ghi chú nhỏ cho tài liệu cũ: từ etcd 3.4 <code>etcdctl</code> mặc định nói API v3; bạn sẽ còn gặp dòng <code>ETCDCTL_API=3</code> trong hướng dẫn cũ, giờ thường không cần nhưng thêm vào cũng không hại.</p>

<h3>4. Lấy đường dẫn từ manifest static pod, đừng nhớ mang máng</h3>
<p>Ở bài 1.5 bạn biết kubelet đọc các tệp trong <code>/etc/kubernetes/manifests</code> và chạy chúng như <strong>static pod</strong> (pod tĩnh — nhân viên mà quản lý tầng tự thuê, không qua lễ tân). Hai tệp trong đó chứa mọi thứ bạn cần:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">etcd.yaml — "người gác"</span><span class="lz-v"><code>--listen-client-urls</code> cho <code>--endpoints</code>; <code>--trusted-ca-file</code> cho <code>--cacert</code>; <code>--cert-file</code>, <code>--key-file</code> là chứng chỉ server (đường tắt).</span></div>
  <div class="lz-layer"><span class="lz-k">kube-apiserver.yaml — "khách quen"</span><span class="lz-v"><code>--etcd-servers</code>, <code>--etcd-cafile</code>, <code>--etcd-certfile</code>, <code>--etcd-keyfile</code>: danh tính client mà apiserver đang dùng để nói chuyện với etcd — mượn chính bộ này là cách "đúng bài" nhất.</span></div>
</div>
<p>Lệnh để đọc trên node control plane (cần <code>sudo</code> vì tệp thuộc root):</p>
<pre><code class="language-bash">sudo grep -E -- '--(listen-client-urls|trusted-ca-file|cert-file|key-file)=' /etc/kubernetes/manifests/etcd.yaml
sudo grep -E -- '--etcd-(servers|cafile|certfile|keyfile)=' /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo kubeadm của bạn, cần thấy:</strong> với lệnh đầu, bốn dòng cờ của etcd (thường <code>listen-client-urls</code> có <code>https://127.0.0.1:2379</code>, ba đường dẫn kết thúc bằng <code>ca.crt</code>, <code>server.crt</code>, <code>server.key</code> trong thư mục <code>pki/etcd</code>); với lệnh sau, bốn dòng <code>--etcd-…</code> của apiserver. <strong>Đạt khi</strong> bạn chép được đủ bốn giá trị cho mỗi tệp.</p></div>
<p>Việc đọc thủ công này được tự động hoá bằng <code>01-tim-duong-dan.mjs</code>: nó đọc các tệp manifest mẫu (bốn tệp YAML cạnh chương trình) bằng js-yaml rồi in lệnh <code>etcdctl</code> tương ứng. Vì sao phải đọc manifest chứ không thuộc lòng đường dẫn mặc định? Xem bản thứ tư trong output: một cụm do người khác dựng đã dời chứng chỉ sang <code>/opt/pki/etcd</code> và chỉ nghe ở địa chỉ node, <em>không</em> có <code>127.0.0.1</code> — lệnh thuộc lòng sẽ hỏng, lệnh đọc từ manifest thì đúng.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/01-tim-duong-dan.mjs</code></pre>
<div class="out">== etcd.yaml: kind=Pod metadata.name=etcd — 17 cờ
  listen-client-urls  = https://127.0.0.1:2379,https://192.168.64.10:2379
  chọn endpoint       = https://127.0.0.1:2379  (có loopback: chạy trên chính node control plane)
  trusted-ca-file    = /etc/kubernetes/pki/etcd/ca.crt
  cert-file          = /etc/kubernetes/pki/etcd/server.crt
  key-file           = /etc/kubernetes/pki/etcd/server.key
  → lệnh (đường tắt: dùng chứng chỉ SERVER làm chứng chỉ client):
    etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key
  initial-cluster liệt kê 1 thành viên
…
== kube-apiserver.yaml: kind=Pod metadata.name=kube-apiserver — 10 cờ
  etcd-servers   = https://127.0.0.1:2379
  etcd-cafile    = /etc/kubernetes/pki/etcd/ca.crt
  etcd-certfile  = /etc/kubernetes/pki/apiserver-etcd-client.crt
  etcd-keyfile   = /etc/kubernetes/pki/apiserver-etcd-client.key
  → lệnh (danh tính của apiserver — chính là "client" đúng nghĩa):
    etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/apiserver-etcd-client.crt --key=/etc/kubernetes/pki/apiserver-etcd-client.key
…
== etcd-di-chuyen.yaml: kind=Pod metadata.name=etcd — 6 cờ
  listen-client-urls  = https://10.20.0.5:2379
  chọn endpoint       = https://10.20.0.5:2379  (KHÔNG có loopback: phải dùng địa chỉ node)
  trusted-ca-file    = /opt/pki/etcd/ca.crt
  cert-file          = /opt/pki/etcd/tls.crt
  key-file           = /opt/pki/etcd/tls.key
  → lệnh (đường tắt: dùng chứng chỉ SERVER làm chứng chỉ client):
    etcdctl --endpoints=https://10.20.0.5:2379 --cacert=/opt/pki/etcd/ca.crt --cert=/opt/pki/etcd/tls.crt --key=/opt/pki/etcd/tls.key</div>
<p>Ba điều cần rút ra: (1) bản <code>kube-apiserver.yaml</code> cho bạn danh tính client "đúng nghĩa"; (2) khi manifest liệt kê nhiều thành viên trong <code>initial-cluster</code> thì khi kiểm sức khoẻ nên thêm <code>--cluster</code> (mục 5); (3) manifest là sự thật, vì kubelet chạy đúng thứ nằm trong đó. Chương trình chỉ <em>đọc YAML</em> — nó không chạy etcd.</p>
<h4>Chạy từ đâu: kubectl exec, crictl exec hay etcdctl cài trên node</h4>
<p>Ảnh <code>etcd</code> của kubeadm thường có sẵn <code>etcdctl</code>, nên cách đơn giản là <code>kubectl -n kube-system exec etcd-&lt;tên-node&gt; -- etcdctl …</code>; đường dẫn khi đó là đường dẫn <em>trong container</em> (kubeadm gắn thư mục <code>pki/etcd</code> vào đúng chỗ đó nên giống trên node). Nhưng <code>kubectl exec</code> cần <strong>apiserver sống</strong> — trong khi bạn hay cần etcdctl đúng lúc apiserver chết. Khi ấy dùng <code>sudo crictl exec</code> (bài 1.5) hoặc <code>etcdctl</code> cài thẳng trên node. Nếu <code>etcdctl</code> chạy trực tiếp trên node, bạn có thể gói bốn giá trị vào biến môi trường (mọi cờ của etcdctl đều có biến <code>ETCDCTL_&lt;TÊN-CỜ&gt;</code>; cờ trên dòng lệnh thắng biến):</p>
<pre><code class="language-bash">export ETCDCTL_ENDPOINTS=https://127.0.0.1:2379
export ETCDCTL_CACERT=/etc/kubernetes/pki/etcd/ca.crt
export ETCDCTL_CERT=/etc/kubernetes/pki/etcd/server.crt
export ETCDCTL_KEY=/etc/kubernetes/pki/etcd/server.key
etcdctl version</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>sudo etcdctl</code> mất biến môi trường.</strong> Mặc định <code>sudo</code> dọn môi trường, nên bốn biến <code>ETCDCTL_…</code> bạn vừa đặt biến mất và etcdctl quay về địa chỉ mặc định không TLS. Đặt biến <em>sau</em> khi vào root (<code>sudo -i</code>), hoặc ghi biến ngay trước lệnh (<code>sudo ETCDCTL_CACERT=… etcdctl …</code>), hoặc dùng alias có đủ cờ. Đây là lý do nhiều runbook (sổ tay vận hành) chọn alias.</p></div>

<h3>5. Kiểm tra sức khoẻ và leader: ba lệnh, ba câu hỏi khác nhau</h3>
<p>Ba lệnh dễ lẫn vì cùng nhìn vào "cụm có ổn không". Chúng trả lời ba câu khác nhau:</p>
<table><thead><tr><th>Lệnh</th><th>Câu hỏi nó trả lời</th><th>Đừng hiểu nhầm là</th></tr></thead><tbody>
<tr><td><code>member list</code></td><td>"Sổ đăng ký hội đồng ghi những ai là thành viên, địa chỉ nào?"</td><td>"Ai còn sống" — đây là <em>sổ</em>, một thành viên chết vẫn nằm trong sổ.</td></tr>
<tr><td><code>endpoint health</code></td><td>"Điểm cuối này có trả lời một yêu cầu thử trong thời hạn không?" (kèm thời gian trả lời)</td><td>"Cả cụm khoẻ" — mặc định chỉ hỏi những địa chỉ bạn đưa vào <code>--endpoints</code>.</td></tr>
<tr><td><code>endpoint status</code></td><td>"Mỗi thành viên tự khai: phiên bản, kích thước DB, ai là leader, term, chỉ số log."</td><td>"Dữ liệu đã đồng bộ" — chỉ cho bạn con số để so sánh.</td></tr>
</tbody></table>
<p>Cờ <code>--cluster</code> của <code>endpoint health</code> và <code>endpoint status</code> bảo etcdctl lấy <strong>danh sách địa chỉ từ chính sổ thành viên</strong> thay vì dùng mỗi địa chỉ bạn gõ. Trên cụm 3 thành viên, <code>endpoint health</code> không có <code>--cluster</code> chỉ hỏi một người rồi khen "khoẻ".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "healthy" của một endpoint không có nghĩa cả cụm khoẻ.</strong> Đang trực ca, bạn gõ <code>endpoint health</code> với <code>--endpoints=https://127.0.0.1:2379</code>, thấy xanh, rồi báo "etcd ổn" trong khi một thành viên khác đã chết hoặc chậm. Luôn chạy <code>endpoint health --cluster</code> và <code>endpoint status --cluster -w table</code>, đối chiếu số dòng với <code>member list</code>. Dòng báo lỗi cho một địa chỉ (không phải healthy) là tín hiệu thật, không phải nhiễu.</p></div>
<p>Cột của <code>endpoint status -w table</code> mà bạn cần biết đọc: <code>IS LEADER</code> (ai là leader — mỗi thời điểm đúng một người), <code>RAFT TERM</code> (nhiệm kỳ — đổi nghĩa là vừa có bầu cử), <code>RAFT INDEX</code> và <code>RAFT APPLIED INDEX</code> (tới mục log thứ mấy — thành viên chậm sẽ tụt lại), <code>DB SIZE</code> (kích thước tệp dữ liệu; bản mới có thêm cột dung lượng thực dùng). Bạn muốn một dạng máy đọc được thì thêm <code>-w json</code>. Chương trình <code>03-doc-ket-qua.mjs</code> đọc đúng dạng JSON đó từ một <strong>tệp mẫu dựng tay</strong> (số liệu giả, ID dài 64-bit được xử lý như chuỗi) và áp vài luật <em>do bài đặt</em> (ngưỡng 1000 mục log và 50% dung lượng là minh hoạ, không phải ngưỡng của etcd). Trên cụm thật bạn lưu <code>-w json</code> ra tệp rồi đưa tên tệp làm đối số.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs</code></pre>
<div class="out">PHÂN TÍCH (đọc tệp mẫu; ngưỡng do bài đặt, không phải của etcd)

== kịch bản "khoe": member list có 3 thành viên, endpoint status trả lời được 3
  ENDPOINT                    ID(hex)           LEADER?  TERM  RAFT INDEX  DB SIZE   TRONG DÙNG
  https://192.168.64.10:2379  0f6b75ab2bc471c7  false    5     50210       30 MiB    20 MiB
  https://192.168.64.11:2379  1ed6eb565788e38e  true     5     50210       30 MiB    20 MiB
  https://192.168.64.12:2379  2e426101834d5555  false    5     50209       30 MiB    20 MiB
  ✓ một leader duy nhất: cp2 (1ed6eb565788e38e)
    (quorum 2/3: chịu mất tối đa 1 thành viên)
…
== kịch bản "phan-manh": member list có 3 thành viên, endpoint status trả lời được 3
  ENDPOINT                    ID(hex)           LEADER?  TERM  RAFT INDEX  DB SIZE   TRONG DÙNG
  https://192.168.64.10:2379  0f6b75ab2bc471c7  true     5     50210       2048 MiB  300 MiB
  https://192.168.64.11:2379  1ed6eb565788e38e  false    5     50210       2048 MiB  300 MiB
  https://192.168.64.12:2379  2e426101834d5555  false    5     50210       2048 MiB  300 MiB
  ✓ một leader duy nhất: cp1 (0f6b75ab2bc471c7)
  ⚠ https://192.168.64.10:2379: chỉ 15% tệp dữ liệu đang dùng (300 MiB/2048 MiB) ⇒ phân mảnh, xem defrag ở bài 4.4
    (quorum 2/3: chịu mất tối đa 1 thành viên)
…
== kịch bản "mat-quorum": member list có 3 thành viên, endpoint status trả lời được 1
  ENDPOINT                    ID(hex)           LEADER?  TERM  RAFT INDEX  DB SIZE   TRONG DÙNG
  https://192.168.64.10:2379  0f6b75ab2bc471c7  false    7     50210       30 MiB    20 MiB
  ✗ chỉ 1/3 thành viên trả lời, quorum cần 2 ⇒ cụm không còn nhận ghi; cột "leader" (0000000000000000) không đáng tin
    (quorum 2/3: chịu mất tối đa 1 thành viên)</div>
<p>Ba kịch bản, ba bài học. <strong>"khoe"</strong>: một leader duy nhất (<code>cp2</code>), cùng term; thành viên thứ ba kém một mục log là bình thường vì đang đuổi theo. <strong>"phan-manh"</strong>: tệp 2048 MiB mà chỉ 300 MiB có dữ liệu — tệp phình do lịch sử, cách xử lý là compaction và defragment ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">bài 4.4</a>. <strong>"mat-quorum"</strong>: chỉ 1 trong 3 trả lời, quorum cần 2 — cột leader lúc này không còn đáng tin và cụm đã ngừng ghi; cứu cụm là việc của bài 4.5. Raft và quorum đã dạy ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>; ở đây bạn chỉ cần đọc con số ra chuyện gì.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">member list</div><div class="lz-nsub">Có bao nhiêu thành viên được đăng ký? Số đó là mẫu số để tính quorum (⌊n/2⌋+1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">endpoint health --cluster</div><div class="lz-nsub">Bao nhiêu người trả lời? Thiếu người nào, lỗi ra sao?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">endpoint status --cluster -w table</div><div class="lz-nsub">Có đúng một leader? Cùng term? Index lệch nhiều không? DB phình không?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Còn nghi ngờ → đọc log container etcd</div><div class="lz-nsub">Lúc etcdctl không trả lời thì log mới nói thật (journalctl / crictl logs — bài 1.5).</div></div></div>
</div>
<p>Khi lệnh báo lỗi, đừng đoán. Bảng tra <code>loi-etcdctl.yaml</code> gom các câu lỗi hay gặp (chữ thật tuỳ phiên bản; các dòng bên dưới là <strong>câu lỗi mẫu do bài viết</strong>, không phải output của máy nào) và <code>05-chan-doan.mjs</code> khớp chúng. Một chương trình tra bảng đơn giản, nhưng thứ tự kiểm là thứ bạn nên thuộc:</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/05-chan-doan.mjs</code></pre>
<div class="out">BẢNG TRA (không phải etcd) — 9 mẫu lỗi đọc từ loi-etcdctl.yaml

&gt; Error: context deadline exceeded
  nguyên nhân thường gặp: không nhận được trả lời trước hạn: mạng/tường lửa chặn, thành viên chết, hoặc cụm mất quorum
  kiểm tiếp: thử endpoint từng thành viên; rồi kiểm cổng, tường lửa, và số thành viên còn sống

&gt; transport: authentication handshake failed: tls: failed to verify certificate: x509: certificate signed by unknown authority
  nguyên nhân thường gặp: --cacert trỏ nhầm CA (thường là CA cụm /etc/kubernetes/pki/ca.crt thay vì CA etcd /etc/kubernetes/pki/etcd/ca.crt)
  kiểm tiếp: so --cacert với cờ --trusted-ca-file trong manifest etcd

&gt; dial tcp 127.0.0.1:2379: connect: connection refused
  nguyên nhân thường gặp: không có tiến trình nghe ở endpoint đó (etcd chết, sai cổng, sai IP)
  kiểm tiếp: crictl ps -a | grep etcd; ss -ltnp | grep 2379; xem listen-client-urls trong manifest
…
  kiểm tiếp: etcdctl alarm list; xử lý bằng compaction + defragment ở bài 4.4

&gt; Error: something unexpected happened
  (không có trong bảng ⇒ đọc log container etcd, đừng đoán)</div>

<h3>6. Đọc một khoá của cụm để thấy dữ liệu nằm thế nào</h3>
<p>Kubernetes lưu mọi đối tượng dưới tiền tố <code>/registry</code>. Một khoá có dạng <code>/registry/&lt;loại&gt;/&lt;namespace&gt;/&lt;tên&gt;</code> (đối tượng không thuộc namespace thì bỏ đoạn giữa; tài nguyên tuỳ biến có thêm tên nhóm API). Lệnh đọc an toàn nên luôn có <code>--keys-only</code> hoặc <code>--count-only</code> khi bạn chỉ muốn dạo quanh:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/registry</span><span class="lz-v">Tiền tố mà apiserver dùng (mặc định); đổi được bằng cờ <code>--etcd-prefix</code> của apiserver.</span></div>
  <div class="lz-layer"><span class="lz-k">/configmaps</span><span class="lz-v">Loại tài nguyên. Node nằm ở <code>minions</code> (tên cũ của node).</span></div>
  <div class="lz-layer"><span class="lz-k">/default</span><span class="lz-v">Namespace (không có với tài nguyên toàn cụm).</span></div>
  <div class="lz-layer"><span class="lz-k">/labflow-cfg</span><span class="lz-v">Tên đối tượng. Giá trị là toàn bộ đối tượng, kèm revision của khoá.</span></div>
</div>
<p>Nếu bạn <code>get</code> một khoá và để terminal in giá trị, bạn sẽ thấy rác nhị phân: các đối tượng có sẵn của Kubernetes mặc định được lưu dạng <strong>protobuf</strong> (định dạng nhị phân gọn), bắt đầu bằng 4 byte <code>k8s</code> + NUL — "chữ ký" của apiserver. Còn tài nguyên tuỳ biến (CRD) lưu thẳng JSON. Muốn đọc có hệ thống, xin <code>-w json</code>: khoá và giá trị sẽ được mã hoá base64 trong JSON, kèm <code>create_revision</code>, <code>mod_revision</code>, <code>version</code>. Chương trình <code>04-giai-ma.mjs</code> làm đúng việc đó. Dưới đây tôi dùng <strong>tệp mẫu dựng tay</strong> <code>mau-get.json</code> (do <code>04-tao-mau.mjs</code> tự mã hoá protobuf theo cấu trúc "k8s + runtime.Unknown"; <em>không phải bản ghi lấy từ cụm thật</em>) để bạn thấy hình dạng; ở bước B5 bạn chạy đúng chương trình đó với dữ liệu thật của mình.</p>
<pre><code class="language-bash">node chay/cka-4-1-etcdctl/04-tao-mau.mjs
node chay/cka-4-1-etcdctl/04-giai-ma.mjs</code></pre>
<div class="out">đã ghi mau-get.json: 4 khoá mẫu</div>
<div class="out">KHOÁ  /registry/configmaps/default/labflow-cfg
  cấu trúc: tiền tố=/registry  loại=configmaps  namespace=default  tên=labflow-cfg
  create_revision=4021 mod_revision=4021 version=1  (66 byte)
  định dạng: PROTOBUF của Kubernetes (4 byte đầu "k8s" + NUL); apiVersion=v1 kind=ConfigMap
  các chuỗi đọc được trong giá trị: ["labflow-cfg","default","LOG_LEVEL","info"]

KHOÁ  /registry/secrets/default/db-pass
  cấu trúc: tiền tố=/registry  loại=secrets  namespace=default  tên=db-pass
  create_revision=4033 mod_revision=4090 version=2  (78 byte)
  định dạng: PROTOBUF của Kubernetes (4 byte đầu "k8s" + NUL); apiVersion=v1 kind=Secret
  các chuỗi đọc được trong giá trị: ["db-pass","default","password","Mat-khau-mau-123","Opaque"]

KHOÁ  /registry/secrets/default/token-da-ma-hoa
  cấu trúc: tiền tố=/registry  loại=secrets  namespace=default  tên=token-da-ma-hoa
  create_revision=4100 mod_revision=4100 version=1  (39 byte)
  định dạng: ĐÃ MÃ HOÁ — tiền tố "k8s:enc:aescbc:v1:key1:", phần sau là bản mã
  các chuỗi đọc được trong giá trị: []

KHOÁ  /registry/labflow.example/labs/default/lab-a
  cấu trúc: tiền tố=/registry  nhóm API=labflow.example  loại=labs  namespace=default  tên=lab-a
  create_revision=5002 mod_revision=5010 version=3  (122 byte)
  định dạng: JSON (tài nguyên tuỳ biến lưu thẳng dạng JSON)
  {"apiVersion":"labflow.example/v1","kind":"Lab","metadata":{"name":"lab-a","namespace":"default"},"spec":{"phong":"B101"}}
</div>
<p>Bốn khoá, bốn bài học. <strong>ConfigMap</strong>: đọc được các chuỗi tên, namespace, khoá. <strong>Secret chưa mã hoá</strong>: chuỗi mật khẩu hiện ra nguyên văn — vì trong protobuf, <code>data</code> là byte thô; cái <em>base64</em> bạn thấy khi <code>kubectl get secret -o yaml</code> chỉ là cách trình bày của lớp API (đã chứng minh ở bài 1.3). <strong>Secret đã mã hoá</strong>: giá trị bắt đầu bằng tiền tố <code>k8s:enc:aescbc:v1:key1:</code>, phần còn lại là bản mã — cách bật nằm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5</a>. <strong>Tài nguyên tuỳ biến</strong>: JSON thẳng.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu — ba tệp chứng chỉ là chìa khoá của toàn cụm.</strong> Một người (hoặc một tiến trình bị chiếm) đọc được <code>server.key</code>/<code>healthcheck-client.key</code> trên node control plane có thể đọc mọi Secret trong etcd bằng đúng lệnh bạn vừa học — không qua RBAC, không có dòng audit log của apiserver. Cách giảm rủi ro: khoá riêng chỉ root đọc được (kiểm bằng <code>ls -l</code>), cổng 2379 chỉ nghe loopback và địa chỉ node (bài 1.3), chỉ vài người có quyền vào node control plane, bật mã hoá Secret khi lưu (bài 5.5), và <strong>coi bản sao lưu etcd là dữ liệu mật</strong> (bài 4.2).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>put</code>/<code>del</code> trên cụm thật "cho nhanh".</strong> <code>etcdctl</code> có lệnh ghi và xoá. Ghi thẳng vào <code>/registry</code> bỏ qua admission, validation và audit; xoá một tiền tố có thể xoá cả loại tài nguyên mà không controller nào kịp cảnh báo. Quy tắc làm việc: ở bài này và ở công ty, <em>chỉ</em> dùng <code>get</code>, <code>member list</code>, <code>endpoint …</code>, <code>alarm list</code>, <code>version</code>; mọi lệnh ghi cần change request (phiếu xin thay đổi) và một bản sao lưu đã khôi phục thử.</p></div>

<h3>7. Chạy thử từng bước</h3>
<p><strong>Phần A — chạy trên máy soạn</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0 — máy bạn sẽ khác; người học dùng Node 22+, cần <code>openssl</code> trên máy để bước A1). Máy soạn <strong>không có cụm và không có etcd</strong>, nên các chương trình dưới đây hoặc dùng PKI openssl thật, hoặc là mô phỏng/đối chiếu, dòng đầu output ghi rõ. Chạy từ thư mục gốc của dự án:</p>
<table><thead><tr><th>Bước</th><th>Lệnh</th><th>Thấy gì</th><th>Loại</th></tr></thead><tbody>
<tr><td>A1</td><td><code>bash chay/cka-4-1-etcdctl/00-pki.sh</code></td><td>CA etcd, chứng chỉ server/client, một chứng chỉ "người lạ" của CA cụm</td><td>openssl thật</td></tr>
<tr><td>A2</td><td><code>node chay/cka-4-1-etcdctl/02-mtls.mjs</code></td><td>Sáu cách chọn ba tệp → ca nào qua, ca nào bị từ chối</td><td>mô hình TLS thật (không phải etcd)</td></tr>
<tr><td>A3</td><td><code>node chay/cka-4-1-etcdctl/01-tim-duong-dan.mjs</code></td><td>Từ manifest static pod suy ra lệnh etcdctl</td><td>đọc YAML (tĩnh)</td></tr>
<tr><td>A4</td><td><code>node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs</code></td><td>Đọc kết quả <code>endpoint status</code> / <code>member list</code></td><td>tệp mẫu dựng tay + luật của bài</td></tr>
<tr><td>A5</td><td><code>node chay/cka-4-1-etcdctl/04-tao-mau.mjs</code> rồi <code>04-giai-ma.mjs</code></td><td>Giải mã khoá/giá trị <code>get -w json</code></td><td>tệp mẫu dựng tay</td></tr>
<tr><td>A6</td><td><code>node chay/cka-4-1-etcdctl/05-chan-doan.mjs</code></td><td>Bảng tra lỗi etcdctl</td><td>bảng tra</td></tr>
</tbody></table>
<p><strong>Phần B — lệnh cho máy ảo kubeadm của bạn</strong> (3 máy dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; nếu dùng kind thì pod etcd tên <code>etcd-&lt;tên-cụm&gt;-control-plane</code>). Các lệnh <strong>chưa chạy trong bài</strong>; mỗi khối có "cần thấy" và "Đạt khi". Các lệnh dưới đều <em>chỉ đọc</em>, trừ B5 tạo rồi xoá một ConfigMap/Secret thử.</p>
<h4>B1. Tìm pod etcd và đóng gói ba cờ vào một alias</h4>
<pre><code class="language-bash">kubectl -n kube-system get pod -l component=etcd
ETCD_POD=$(kubectl -n kube-system get pod -l component=etcd -o name | head -1)
alias ec="kubectl -n kube-system exec $ETCD_POD -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
ec version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo kubeadm của bạn, cần thấy:</strong> lệnh đầu liệt kê đúng một pod etcd (cột READY <code>1/1</code>, STATUS <code>Running</code>); <code>ec version</code> in hai dòng, phiên bản <code>etcdctl</code> và <code>API version</code>. Nếu báo thiếu tệp thì đường dẫn của bạn khác mặc định — quay lại mục 4 và đọc manifest. <strong>Đạt khi</strong> <code>ec version</code> chạy ra hai dòng.</p></div>
<h4>B2. Ai là thành viên, ai còn sống, ai là leader</h4>
<pre><code class="language-bash">ec member list -w table
ec endpoint health --cluster -w table
ec endpoint status --cluster -w table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo kubeadm của bạn, cần thấy:</strong> bảng <code>member list</code> có các cột ID, STATUS (<code>started</code>), NAME, PEER ADDRS, CLIENT ADDRS; bảng <code>endpoint health</code> có cột HEALTH báo <code>true</code> cho từng địa chỉ cùng thời gian trả lời; bảng <code>endpoint status</code> có cột IS LEADER, RAFT TERM, RAFT INDEX. Cụm một control plane có <strong>đúng một dòng</strong> ở mỗi bảng và dòng đó là leader. <strong>Đạt khi</strong> bạn nêu được tên thành viên, ID, phiên bản etcd và RAFT TERM.</p></div>
<h4>B3. Lưu kết quả dạng JSON và đọc bằng chương trình của bài</h4>
<pre><code class="language-bash">ec endpoint status --cluster -w json &gt; status.json
node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs status.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> tệp <code>status.json</code> là một mảng, mỗi phần tử có <code>Endpoint</code> và <code>Status</code>; chương trình in một bảng có cột LEADER?, TERM, RAFT INDEX và một dòng kết luận về leader (với tệp thô, tên thành viên được thay bằng địa chỉ endpoint). <strong>Đạt khi</strong> kết luận của chương trình trùng với cột IS LEADER bạn thấy ở B2.</p></div>
<h4>B4. Thử "mất chìa": chạy với CA cụm để thấy lỗi (hai biến thể)</h4>
<p><strong>B4a — trong container etcd</strong> (cùng kiểu <code>kubectl exec</code> như alias B1):</p>
<pre><code class="language-bash">kubectl -n kube-system exec $ETCD_POD -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> lệnh <em>không</em> báo healthy, và lỗi <strong>không phải</strong> "unknown authority" mà là <code>open /etc/kubernetes/pki/ca.crt: no such file or directory</code> (kèm <code>command terminated with exit code 1</code>). Lý do: manifest static pod của etcd chỉ gắn thư mục <code>/etc/kubernetes/pki/etcd</code> vào container (xem <code>volumeMounts</code> ở mục 4), nên CA <em>cụm</em> <code>/etc/kubernetes/pki/ca.crt</code> không hề tồn tại bên trong — etcdctl hỏng ngay lúc đọc tệp, trước cả khi bắt tay TLS. Đây là một dạng khác của "<code>--cacert</code> sai": sai <em>đường dẫn</em>, chưa phải sai <em>niềm tin</em>. <strong>Đạt khi</strong> bạn giải thích được vì sao container không thấy tệp đó.</p></div>
<p><strong>B4b — etcdctl cài trên node control plane</strong> (cần <code>sudo</code> để đọc khoá; node có cả hai CA nên tệp tồn tại và bắt tay TLS chạy thật):</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên node của bạn, cần thấy:</strong> lệnh <em>không</em> báo healthy; dòng lỗi chứa <code>x509: certificate signed by unknown authority</code> (hoặc <code>context deadline exceeded</code> sau khi thử lại; chữ chính xác tuỳ phiên bản). Đây chính là "unknown authority" của ca 3 ở mục 3. Sửa <code>--cacert</code> về <code>/etc/kubernetes/pki/etcd/ca.crt</code> thì chạy lại được. Nếu node chưa cài <code>etcdctl</code> thì bỏ qua B4b — B4a đã cho thấy một <code>--cacert</code> sai. <strong>Đạt khi</strong> bạn nhìn một trong hai lỗi và nói đúng "cờ nào sai" trước khi mở bảng tra, đồng thời phân biệt: <em>no such file</em> = lỗi đường dẫn, <em>unknown authority</em> = lỗi niềm tin.</p></div>
<h4>B5. Đọc một ConfigMap và một Secret thật của bạn trong etcd</h4>
<pre><code class="language-bash">kubectl create configmap labflow-cfg --from-literal=LOG_LEVEL=info
kubectl create secret generic db-pass --from-literal=password=Mat-khau-thu-nghiem
ec get /registry/configmaps/default/labflow-cfg -w json | node chay/cka-4-1-etcdctl/04-giai-ma.mjs -
ec get /registry/secrets/default/db-pass -w json | node chay/cka-4-1-etcdctl/04-giai-ma.mjs -
kubectl delete configmap labflow-cfg
kubectl delete secret db-pass</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> với ConfigMap: dòng định dạng <code>PROTOBUF</code>, <code>kind=ConfigMap</code> và các chuỗi như <code>labflow-cfg</code>, <code>LOG_LEVEL</code>, <code>info</code>. Với Secret: <code>kind=Secret</code> và chuỗi <code>Mat-khau-thu-nghiem</code> hiện nguyên văn (nếu cụm của bạn chưa bật mã hoá Secret khi lưu — mặc định là chưa). <strong>Đạt khi</strong> bạn tự mắt thấy mật khẩu trong etcd.</p></div>
<h4>B6. Khi apiserver chết: vào etcd bằng crictl</h4>
<pre><code class="language-bash">sudo crictl ps --name etcd -q
sudo crictl exec $(sudo crictl ps --name etcd -q | head -1) etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> lệnh đầu in một mã container; lệnh sau báo <code>127.0.0.1:2379</code> hoặc <code>https://127.0.0.1:2379</code> là healthy kèm thời gian. Cách này <strong>không cần apiserver</strong> — bạn có thể thử lại sau khi tạm dừng apiserver ở môi trường lab. <strong>Đạt khi</strong> chạy được cả khi <code>kubectl</code> không trả lời.</p></div>

<h3>8. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<p>Các hỏng hóc với <code>etcdctl</code> gần như luôn rơi vào bốn nhóm, và triệu chứng tra được bằng bảng ở mục 5:</p>
<table><thead><tr><th>Triệu chứng</th><th>Thường là…</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td><code>x509: certificate signed by unknown authority</code></td><td>Sai <code>--cacert</code> (CA cụm thay CA etcd)</td><td>So với <code>--trusted-ca-file</code> trong manifest etcd</td></tr>
<tr><td><code>x509: certificate has expired</code></td><td>Chứng chỉ hết hạn (hoặc đồng hồ máy lệch)</td><td><code>openssl x509 -noout -enddate</code>; bài 5.2</td></tr>
<tr><td><code>connection refused</code></td><td>etcd không chạy / sai cổng / sai IP</td><td><code>crictl ps -a</code>, log container etcd</td></tr>
<tr><td><code>context deadline exceeded</code></td><td>Mạng/tường lửa chặn hoặc mất quorum</td><td>Thử từng thành viên; đếm người còn sống</td></tr>
<tr><td><code>mvcc: database space exceeded</code></td><td>Quá hạn mức dung lượng (NOSPACE)</td><td><code>alarm list</code>; bài 4.4</td></tr>
</tbody></table>
<p><strong>Chứng chỉ hết hạn</strong> là kinh điển: chứng chỉ client/server do kubeadm sinh hết hạn sau 1 năm (CA 10 năm). Khi chứng chỉ apiserver↔etcd hết hạn, kubectl báo lỗi x509 và cả cụm trông như "tự nhiên chết" — bài 5.2 dạy kiểm và gia hạn. Hai sự cố thật của hạ tầng Kubernetes (Reddit "Pi-Day" 14/03/2023 khi nâng cấp 1.23→1.24, Datadog 08/03/2023 liên quan bản vá systemd và route của Cilium) có trong <a href="https://k8s.af/" target="_blank" rel="noopener">danh mục k8s.af</a>; chúng không liên quan trực tiếp tới etcdctl nhưng cùng bài học: <em>mỗi lớp của cụm có thể hỏng theo cách riêng, và bạn cần công cụ để nhìn từng lớp</em>.</p>

<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy một PostgreSQL trong Docker Compose trên một VPS; backend nối bằng chuỗi kết nối nằm ở <code>/opt/…/.env</code> trên VPS. Ba mảnh thông tin (địa chỉ, tài khoản, mật khẩu) đóng vai <em>ba tệp chứng chỉ</em> của etcdctl. Muốn biết PostgreSQL còn sống, bạn sẽ chạy một câu <code>SELECT 1</code> hay <code>pg_isready</code> — cùng ý với <code>endpoint health</code>; muốn biết nó đọc/ghi được không, bạn thử một câu thật — cùng ý với đọc một khoá. Không có cụm thì <strong>không có etcd để nói chuyện</strong>, và đó là điều tốt: ít thứ phải giữ chìa. Bạn chỉ cần học etcdctl khi (1) công ty/khách <em>tự dựng cụm</em> kubeadm (mô hình tự host ở ngân hàng, viễn thông…) và cần sao lưu/cứu etcd; hoặc (2) bạn đi thi CKA, nơi kỹ năng đọc manifest để tìm chứng chỉ quay đi quay lại. Với cụm managed (EKS/GKE/AKS), etcd nằm trong phần nhà cung cấp lo và thường không mở cho bạn — bạn vẫn học được ý tưởng nhưng không chạy etcdctl.</p>

<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Alias nằm trong runbook</strong> (sổ tay vận hành), không nằm trong trí nhớ của một người. Đường dẫn chứng chỉ ghi theo manifest thật của cụm đó.</li>
<li><strong>Chỉ đọc là mặc định.</strong> Lệnh ghi/xoá/compact/defrag đi qua change request và có người thứ hai xem; trước đó phải có bản sao lưu đã khôi phục thử (chương 4).</li>
<li><strong>Chìa được quản như bí mật</strong>: khoá riêng không rời node control plane, không dán lên chat/ticket; quyền vào node control plane chỉ vài người và có lối vào khẩn cấp được ghi lại.</li>
<li><strong>Giám sát thay vì gõ tay</strong>: chỉ số etcd (cổng metrics, kubeadm mặc định nghe ở loopback) được thu bởi Prometheus; cảnh báo chứng chỉ sắp hết hạn và dung lượng DB; <code>etcdctl</code> là công cụ khi có chuyện.</li>
<li><strong>Intern DevOps tuần đầu</strong> thường được người kèm cặp cho chạy <code>member list</code> và <code>endpoint health --cluster</code> trên cụm thử nghiệm để làm quen, chứ không được động vào cụm production. Biết đọc manifest để tìm đường dẫn là kỹ năng khiến người kèm thấy bạn "dùng được".</li>
<li><strong>Cụm managed</strong>: không có etcdctl; việc của đội là nâng cấp, add-on, quota, lập lịch — nhưng khi tài liệu nhà cung cấp nhắc "etcd" bạn hiểu họ đang nói gì.</li>
</ul>

<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Luyện theo kiểu CKA: đề ngắn, đồng hồ chạy, kiểm kết quả bằng lệnh. Đề cương CKA hiện hành không còn ghi riêng mục etcd, nhưng đây là việc thật của quản trị viên; đừng hiểu bài này là "chắc chắn có trong đề".</p>
<p><strong>Tác vụ 1 (gợi ý 6 phút).</strong> Trên node control plane, ghi vào <code>/tmp/etcd-thongtin.txt</code>: bảng thành viên, bảng trạng thái của cả cụm và phiên bản etcd. Xác nhận có đúng một dòng <code>true</code> ở cột <code>IS LEADER</code>.</p>
<pre><code class="language-bash">ec member list -w table | tee /tmp/etcd-thongtin.txt
ec endpoint status --cluster -w table | tee -a /tmp/etcd-thongtin.txt
ec version | tee -a /tmp/etcd-thongtin.txt
grep -c true /tmp/etcd-thongtin.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> tệp có ba phần (hai bảng và hai dòng phiên bản). <code>grep -c true</code> in ra <code>1</code> (chỉ cột IS LEADER của leader có chữ <code>true</code>; IS LEARNER là <code>false</code>) — nhưng hãy tự đọc cột đó thay vì chỉ tin con số. <strong>Đạt khi</strong> bạn chỉ đúng một dòng leader.</p></div>
<p><strong>Tác vụ 2 (gợi ý 8 phút).</strong> Làm <strong>trên node control plane có cài <code>etcdctl</code> và có <code>sudo</code></strong>. Đồng nghiệp gửi lệnh <code>etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code>, chạy ở đó báo "unknown authority". Chỉ bằng manifest static pod, tìm cờ sai và sửa để lệnh chạy được. (Nếu chạy đúng lệnh ấy qua <code>kubectl exec</code> hoặc <code>crictl exec</code> thì lỗi khác — <code>no such file or directory</code>, xem B4a — nhưng bạn vẫn đọc cùng dòng <code>--trusted-ca-file</code> trong manifest để sửa.)</p>
<pre><code class="language-bash">sudo grep -E -- '--trusted-ca-file=' /etc/kubernetes/manifests/etcd.yaml
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> lệnh grep in ra đường dẫn CA của etcd (đuôi <code>etcd/ca.crt</code>); lệnh sau (<code>etcdctl</code> trên node, chỉ đổi <code>--cacert</code>) báo healthy. Lỗi do <code>--cacert</code> đang là CA cụm; chỉ cần thay bằng CA etcd. Trong container (alias B1) bản sửa này đã nằm sẵn trong <code>ec</code>. <strong>Đạt khi</strong> <code>endpoint health</code> báo healthy sau khi chỉ sửa đúng một cờ.</p></div>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "Để nối <code>etcdctl</code> vào etcd của cụm kubeadm cần những gì, lấy ở đâu?"</strong><br>Mẫu: cần <code>--endpoints</code> và ba tệp <code>--cacert</code>, <code>--cert</code>, <code>--key</code>; lấy từ manifest <code>/etc/kubernetes/manifests/etcd.yaml</code> (hoặc danh tính client trong manifest apiserver). <em>Đào sâu:</em> "Vì sao phải có cả cert và key chứ không chỉ CA?" — vì etcd dùng TLS hai chiều, client cũng phải chứng minh danh tính. <em>Lỗi hay gặp:</em> đưa CA cụm vào <code>--cacert</code>; quên <code>https://</code>; nói "mật khẩu" vì nghĩ etcd như PostgreSQL.</p>
<p><strong>(1–2 năm) "<code>endpoint health</code> báo healthy thì cụm khoẻ rồi, đúng không?"</strong><br>Mẫu: chưa chắc; mặc định chỉ hỏi những endpoint bạn truyền. Phải thêm <code>--cluster</code> và xem <code>endpoint status</code> để kiểm leader, term, index, kích thước DB. <em>Đào sâu:</em> "Mất quorum thì lệnh nào báo?" — health lỗi, status chỉ trả lời được số ít thành viên. <em>Lỗi hay gặp:</em> nhầm <code>member list</code> (sổ đăng ký) với trạng thái sống.</p>
<p><strong>(1–2 năm) "Làm sao biết ai là leader, và term đổi liên tục nghĩa là gì?"</strong><br>Mẫu: cột IS LEADER của <code>endpoint status --cluster</code>; term đổi liên tục là bầu cử lặp lại — nghi mạng/đĩa chậm. <em>Đào sâu:</em> "Đĩa chậm gây bầu cử vì sao?" — thành viên không ghi kịp nhịp tim nên follower nghĩ leader chết (Raft: bài 1.3, đĩa: bài 4.4). <em>Lỗi hay gặp:</em> đổ lỗi apiserver thay vì nhìn etcd.</p>
<p><strong>(3+ năm) "Vì sao đọc <code>/registry</code> bằng etcdctl nguy hiểm hơn <code>kubectl get secret</code>, và bạn chặn thế nào?"</strong><br>Mẫu: etcdctl đi vòng qua RBAC/audit của apiserver, Secret mặc định không mã hoá trong etcd nên đọc được nguyên văn; chặn bằng quyền truy cập node control plane, khoá riêng chỉ root đọc, mã hoá Secret khi lưu, bảo vệ bản sao lưu. <em>Đào sâu:</em> "Mã hoá khi lưu có chống được người có chứng chỉ client không?" — không hoàn toàn, vì khoá mã hoá nằm trên chính node control plane trong cấu hình apiserver (với KMS thì khác); đây là phòng thủ nhiều lớp, không phải thuốc tiên. <em>Lỗi hay gặp:</em> nghĩ "base64 là mã hoá".</p>

<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài tiếp theo — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 Chụp snapshot</a>: dùng đúng bộ cờ này để <code>snapshot save</code>, kiểm tra và cất ra khỏi node. Sau đó <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 Khôi phục</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4 Bảo trì</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 Diễn tập</a>.</li>
<li>Chứng chỉ: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1 PKI của cụm</a> (cây ba CA) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 gia hạn</a>. Mã hoá Secret khi lưu ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</li>
<li>Kỹ năng TLS nền: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-2-bat-tay-tls">netdev 6.2 — bắt tay TLS 1.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-4-loi-tls">6.4 — chẩn đoán lỗi TLS</a>.</li>
<li>Sẽ học kỹ ở (đang soạn): khoá distributed-systems (Raft, etcd ngoài đời) và cloud-container-security (bề mặt tấn công etcd, bí mật trong etcd).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>bash chay/cka-4-1-etcdctl/00-pki.sh</code> rồi <code>node chay/cka-4-1-etcdctl/02-mtls.mjs</code>; ghi lại ca nào qua, ca nào bị từ chối và vì sao.</li>
<li>Chạy <code>node chay/cka-4-1-etcdctl/01-tim-duong-dan.mjs</code>; chỉ ra giá trị <code>--endpoints</code> mà bản <code>etcd-di-chuyen.yaml</code> buộc bạn dùng và vì sao không dùng được <code>127.0.0.1</code>.</li>
<li>Chạy <code>node chay/cka-4-1-etcdctl/03-doc-ket-qua.mjs</code>; sửa <code>mau-etcdctl.json</code> thành một cụm 3 thành viên có hai leader khác nhau và xem chương trình phản ứng thế nào.</li>
<li>Trên máy ảo của bạn làm B1–B2 và B5; chụp bảng <code>endpoint status</code>.</li>
<li>🚀 Thử thách: thêm vào <code>03-doc-ket-qua.mjs</code> một luật cảnh báo khi <code>dbSize</code> vượt một ngưỡng do bạn chọn, rồi thử trên <code>mau-etcdctl.json</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được từng ca trong output của <code>02-mtls.mjs</code> mà không nhìn bài, và trên cụm của bạn thấy đúng một dòng IS LEADER = true.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">etcdctl (công cụ dòng lệnh của etcd)</span><span class="v">Client nói thẳng với etcd, bỏ qua apiserver.</span></div>
  <div class="kv"><span class="k">mTLS — mutual TLS (TLS hai chiều)</span><span class="v">Hai bên đều xuất trình chứng chỉ: client kiểm server và server kiểm client.</span></div>
  <div class="kv"><span class="k">--cacert / --cert / --key</span><span class="v">CA để tin server / chứng chỉ của bạn / khoá riêng của bạn.</span></div>
  <div class="kv"><span class="k">endpoint (điểm cuối)</span><span class="v">Địa chỉ + cổng để nối vào một thành viên etcd.</span></div>
  <div class="kv"><span class="k">static pod (pod tĩnh)</span><span class="v">Pod do kubelet chạy từ tệp trong <code>/etc/kubernetes/manifests</code>.</span></div>
  <div class="kv"><span class="k">leader / term (người dẫn đầu / nhiệm kỳ)</span><span class="v">Thành viên nhận ghi, và số thứ tự nhiệm kỳ bầu cử.</span></div>
  <div class="kv"><span class="k">protobuf</span><span class="v">Định dạng nhị phân gọn mà apiserver dùng để lưu đối tượng có sẵn; mở đầu bằng <code>k8s</code> + NUL.</span></div>
  <div class="kv"><span class="k">runbook (sổ tay vận hành)</span><span class="v">Tài liệu từng bước cho một tình huống vận hành.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>etcdctl</code> cần <code>--endpoints</code> và ba tệp <code>--cacert</code>, <code>--cert</code>, <code>--key</code> vì cổng etcd dùng TLS hai chiều.</li>
<li><code>--cacert</code> phải là CA <em>của etcd</em>, không phải CA cụm; chứng chỉ do CA cụm ký không mở được etcd.</li>
<li>Đường dẫn lấy từ manifest static pod — <code>etcd.yaml</code> và <code>kube-apiserver.yaml</code> — chứ không từ trí nhớ.</li>
<li><code>endpoint health</code> chỉ hỏi những endpoint bạn đưa; dùng <code>--cluster</code> và <code>endpoint status</code> để biết cả cụm, leader, term, index, dung lượng.</li>
<li>Đọc khoá với <code>-w json</code> rồi giải mã: đối tượng có sẵn lưu protobuf (mở đầu <code>k8s</code>), Secret chưa mã hoá đọc được nguyên văn.</li>
<li>etcdctl đi vòng qua RBAC/audit của apiserver: giữ ba tệp như chìa két, ưu tiên lệnh chỉ đọc.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang của Kubernetes về kiểm sức khoẻ, sao lưu, khôi phục etcd — có ví dụ ba cờ chứng chỉ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách tệp trong /etc/kubernetes/pki, kể cả CA riêng của etcd và chứng chỉ apiserver-etcd-client.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Compaction, defragment, hạn mức dung lượng — nền cho phần cột DB SIZE và bài 4.4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Đọc trước bài 4.3: khôi phục từ snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Cách bật mã hoá Secret khi lưu trong etcd — nối với mục 6 và bài 5.5.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Taking snapshots: etcdctl snapshot save, scheduling and storing them off the node|||4.2 — Chụp snapshot: etcdctl snapshot save, chạy theo lịch và cất ra khỏi node",
      slug: "cka-4-2-snapshot",
      type: "LESSON",
      isFreePreview: true,
      description: "Chụp snapshot etcd bằng etcdctl, kiểm bằng etcdutl, nén–mã hoá–cất ra khỏi node, chạy theo lịch bằng systemd timer và chọn tần suất theo RPO — kèm script sao lưu chạy thật (etcd giả) và lệnh cho máy ảo của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · etcd snapshots</span>
<h2>An etcd backup is only worth something if it is consistent, verifiable, encrypted and stored off the node — taking a file is easy, keeping it trustworthy is the job</h2>
<p class="lead">Lesson 4.1 taught you to talk to etcd. This lesson uses that skill for the most important job of a cluster administrator: taking a <strong>snapshot</strong> (a point-in-time image of the state), checking it, compressing and encrypting it, storing it off the node, running it on a schedule, and choosing <em>how often to take it</em> from an RPO number. You finish with a real backup script, a pair of systemd units, and the ability to tell "a file exists" from "a backup exists".</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-4-2-snapshot/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-4-2-snapshot/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">lesson 4.1</a>: <code>etcdctl</code> needs <code>--endpoints</code> and three files <code>--cacert</code>, <code>--cert</code>, <code>--key</code> (two-way TLS), taken from the static-pod manifest; those three files are the "vault keys". In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3</a> you learned that etcd is the cluster's single source of truth and accepts writes only while a quorum is alive.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">deploy-vps 10.4</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7</a> (with PostgreSQL): the only proof of a backup is a restore, and a backup must leave the machine (3-2-1, pull rather than push, encrypt with age, rotate). This lesson does <strong>not</strong> re-teach those principles; it shows what shape they take when the thing to protect is etcd: which command, what to check it with, the specific risk (every Secret of the cluster sits in the file), and frequency derived from RPO.</p></div>
<p>Picture the building of this course: etcd is the <strong>master ledger in the vault</strong>. A snapshot is a <strong>time-stamped photocopy</strong> of the whole book. A photocopy kept inside the same vault burns together with the original. To be useful you must copy it correctly (no torn pages), check the page count, seal it in an envelope (encryption), and carry it to another building.</p>

<h3>2. What a snapshot is, and what "consistent at one point in time" means</h3>
<p>An etcd <strong>snapshot</strong> is a file holding all key–value data of the cluster at <em>one moment</em>. The command <code>etcdctl snapshot save</code> does not tell you to copy files out of <code>/var/lib/etcd</code>; it connects to a member over the network (the same mTLS as lesson 4.1) and <strong>asks that member to stream the image back</strong>. Reading the snapshot library's source in etcd (branch <code>main</code>, read on 10 Dec 2026) shows three things worth remembering: (1) <code>snapshot save</code> requires <strong>exactly one endpoint</strong> (an HA cluster also needs a snapshot from only one member — see section 3) — pass several and it fails with <code>snapshot must be requested to one selected node, not multiple …</code>; (2) the data is written to a temporary file ending in <code>.part</code>, flushed to disk (fsync), and only then renamed to the final name, so you never see half a file under the real name <em>if the command dies midway</em>; (3) the Kubernetes docs page says creating a snapshot "will not affect the performance of the member".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">etcdctl connects with mTLS</span><span class="lz-d">One endpoint, three certificate files (lesson 4.1).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The member opens a read</span><span class="lz-d">It sees the database exactly as at the start of the snapshot; new writes keep running alongside.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Streamed over the network</span><span class="lz-d">Data flows to the machine running etcdctl, not through kube-apiserver.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">.part file → fsync → rename</span><span class="lz-d">The real name appears only when everything is done.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">You check the file</span><span class="lz-d"><code>etcdutl snapshot status</code> — section 4.</span></div>
</div>
<p>Why does it have to be "consistent"? Look at copying a file while someone writes to it. The program <code>01-nhat-quan.mjs</code> below is a <strong>conceptual simulation</strong>: two accounts A and B whose total is always 2000; each transaction moves 100 from A to B. Way 1 is "copy two pages by hand while someone else is writing"; way 2 reads at a fixed revision, in the spirit of etcd's snapshot (every etcd transaction creates a new revision, and the multi-version model lets you read back exactly one revision). It ignores disk, bbolt and the network — it keeps the idea only.</p>
{{SH:bash}}node chay/cka-4-2-snapshot/01-nhat-quan.mjs{{/SH}}
<div class="out">MÔ PHỎNG (không phải etcd thật) — hai cách "chụp" một kho đang có người ghi
Kho: tài khoản A và B, tổng luôn bằng 2000. Mỗi lần chuyển 100 từ A sang B.

Cách 1 — sao chép tệp bằng tay trong lúc đang ghi:
  copy đọc trang A = 1000
  người ghi: A -= 100 (đang giữa chừng)
  người ghi: B += 100 (xong giao dịch)
  copy đọc trang B = 1100
  → bản sao: A=1000 B=1100 tổng=2100  KHÔNG NHẤT QUÁN: trạng thái này chưa từng tồn tại

Cách 2 — đọc ở một revision cố định (ý của snapshot):
  snapshot bắt đầu: khoá vào revision 1
  người ghi: giao dịch chuyển 100 → revision 2
  snapshot đọc A=1000 B=1000 (revision 1) tổng=2000  nhất quán
  (cụm lúc này đã ở revision 2: A=900 B=1100; thay đổi đó KHÔNG có trong snapshot — đó chính là RPO)</div>
<p>The hand copy totals 2100: a state that <em>never existed</em> in reality. The snapshot stops exactly at revision 1 (total 2000) and does <strong>not</strong> contain the revision-2 transaction. Two lessons: a snapshot is always slightly older than the cluster — that age gap is exactly what RPO (section 7) measures; and with etcd you should use the snapshot command instead of copying files yourself. The etcd v3.5 recovery page does mention copying the <code>member/snap/db</code> file as a way to get a copy, but such a copy has no integrity hash, so it can only be restored with the <code>--skip-hash-check</code> flag (the "Integrity Checks" section of that page) — you are throwing away one layer of checking. This lesson uses <code>snapshot save</code>.</p>

<h3>3. The snapshot command, and three places people trip</h3>
<p>Remember the three flags from lesson 4.1 and add the subcommand <code>snapshot save</code> plus a file path. Run it <strong>on the control-plane node</strong>, with <code>etcdctl</code>/<code>etcdutl</code> present on the node (kubeadm does <strong>not</strong> install these two tools; exam environments usually provide them; on your own cluster download the etcd release of the same branch as the cluster's etcd — see B1 below):</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /var/backups/etcd/etcd-manual.db</code></pre>
<p>Three places people trip:</p>
<ul>
<li><strong>Where does the output file land?</strong> If you run <code>kubectl exec … -- etcdctl snapshot save /tmp/x.db</code>, the file is <em>inside the etcd container</em> and disappears when the pod is recreated; writing into <code>/var/lib/etcd</code> (mounted into the container; the kubeadm etcd pod mounts two hostPaths, <code>/var/lib/etcd</code> and <code>/etc/kubernetes/pki/etcd</code>) puts the backup in the <em>same place</em> as the data it protects. Run etcdctl directly on the node and write to a <strong>directory on a different disk/partition</strong> (here <code>/var/backups/etcd</code>).</li>
<li><strong>Is there enough room?</strong> One snapshot writes a file about the size of the whole database. The script in section 6 checks free space <em>before</em> snapshotting.</li>
<li><strong>Versions.</strong> Use <code>etcdctl</code> and <code>etcdutl</code> of the same branch as the cluster's etcd. The Kubernetes page says <code>etcdctl snapshot status</code> (and restore) has been <em>deprecated since etcd v3.5.x and is slated for removal in v3.6</em>, while <code>snapshot save</code> stays an <code>etcdctl</code> command. So: <strong>take with etcdctl, check and restore with etcdutl</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — taking the snapshot onto etcd's own disk and feeling safe.</strong> The snapshot sits on the control-plane node's disk: lose the disk (or the node) and you lose both ledger and copy. Worse, if the backup directory shares a partition with <code>/var/lib/etcd</code>, a growing chain of backups can fill the disk and <em>kill etcd itself</em> (etcd dislikes a congested disk — lesson 4.4). How to avoid it: a separate partition for backups, a free-space check before each run, rotation, and the most important copy must go to another machine (section 5).</p></div>
<p><strong>Multi-control-plane (HA) clusters (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>).</strong> Every etcd member replicates the same data (Raft), so a snapshot from <strong>one</strong> member is enough — you do not snapshot each node. Three consequences: (1) point <code>--endpoints</code> at <em>one</em> healthy member — usually <code>https://127.0.0.1:2379</code> of the node you are logged into — not a list of all three; (2) data-wise, running the timer on one node is enough, but if that node dies the schedule dies with it: either install the timer on all three nodes at staggered times (e.g. node 1 at :00/:30, node 2 at :10/:40, node 3 at :20/:50) and accept more copies than needed, or write in the runbook which node owns the schedule and who moves it when that node fails; (3) do not snapshot from a member that reports errors or lags behind — the copy is only as good as the member you ask.</p>
<p>What is in a snapshot and what is not? This decides what else you must back up:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">IN the snapshot</span><span class="lz-v">Every API object: Deployments, Services, ConfigMaps, <strong>Secrets</strong>, RBAC, CRDs and their objects, Node state…</span></div>
  <div class="lz-layer"><span class="lz-k">NOT — files on the node</span><span class="lz-v"><code>/etc/kubernetes/pki</code> (CAs and keys), <code>/etc/kubernetes/manifests</code>, <code>*.conf</code>, the Secret-encryption config file. Back these up separately; lose the CA and a restored cluster still has nobody trusting anybody.</span></div>
  <div class="lz-layer"><span class="lz-k">NOT — application data</span><span class="lz-v">The contents of PersistentVolume disks (for example a PostgreSQL database running in the cluster) have their own backup (pg_dump/WAL — <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">postgresql 15.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">NOT — things you can rebuild</span><span class="lz-v">Container images (they live in the registry), manifests already in Git — if you do it right, much can be recreated with <code>kubectl apply</code>.</span></div>
</div>

<h3>4. Checking the snapshot you just took — and what that does not prove</h3>
<p>The check command from the Kubernetes page (read 10 Dec 2026) is <code>etcdutl --write-out=table snapshot status &lt;file&gt;</code>. The table has four columns: <code>HASH</code> (a fingerprint of the content), <code>REVISION</code> (the revision at snapshot time), <code>TOTAL KEYS</code> (number of keys) and <code>TOTAL SIZE</code> (size of the data).</p>
<pre><code class="language-bash">sudo etcdutl --write-out=table snapshot status /var/backups/etcd/etcd-manual.db</code></pre>
<p>Reading the snapshot library's source in etcd shows that a valid snapshot file carries an extra checksum (SHA-256 sized, 32 bytes) at the end, and the etcd v3.5 Disaster recovery page has an "Integrity Checks" section for restoring. I have not tested every kind of damage to claim that status catches them all, so treat it as a <strong>cheap gate</strong>, not as proof: the script in section 6 uses it as a gate — fail the gate and nothing continues, and the older good backups are not deleted to make room. (In this lesson's demo, etcdutl is a <em>fake</em> that only reads the first line of the file.)</p>
<p>But status does <strong>not</strong> prove you can restore. It does not build a cluster. The only proof is a restore — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> does it and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a> rehearses it. Between rehearsals you watch the <em>chain</em> of backups with cheap rules: <code>05-kiem-lich-su.mjs</code> reads a <strong>sample data file written by this lesson</strong> (not measured from a real etcd) and applies four rules: is there a gap in the schedule, did REVISION go down (a cluster's revision only goes up — going down means you are snapshotting a different source), did key count or size drop suddenly, and is the newest backup too old. The 50% threshold in the program is <em>this lesson's choice</em>, not an etcd standard.</p>
{{SH:bash}}node chay/cka-4-2-snapshot/05-kiem-lich-su.mjs{{/SH}}
<div class="out">Kiểm chuỗi bản sao lưu (dữ liệu mẫu), chu kỳ mong đợi 30 phút, bây giờ 2026-12-10T06:10:00Z
etcd-0000.db rev=91000 khoá=1500 byte=4800000 ok
etcd-0030.db rev=91400 khoá=1510 byte=4850000 ok
etcd-0100.db rev=91800 khoá=1512 byte=4880000 ok
etcd-0200.db rev=91200 khoá=1512 byte=4900000 ⚠
   - THỦNG LỖ: cách bản trước 60 phút (&gt; 1,5 × chu kỳ)
   - REVISION GIẢM (91800 → 91200): chụp từ nguồn khác hoặc thành viên tụt hậu?
etcd-0230.db rev=92100 khoá=40 byte=400000 ⚠
   - SỐ KHOÁ RỚT 1512 → 40
   - DUNG LƯỢNG RỚT 4900000 → 400000
bản mới nhất 40 phút tuổi → tươi
tổng cảnh báo: 4</div>

<h3>5. Encrypting and storing it off the cluster</h3>
<p>A snapshot contains <strong>every Secret in the cluster</strong>: database passwords, ServiceAccount tokens, TLS keys. By default Secrets in etcd are not encrypted (lesson 4.1 showed a password readable verbatim), so a raw snapshot file is a vault of passwords. The Kubernetes page says it plainly: <em>"In order to keep the sensitive Kubernetes data safe, encrypt the snapshot files."</em> Even when the cluster has Secret encryption at rest (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) you should still encrypt the file: many other objects are sensitive too, and the Secret-encryption key must be stored <strong>separately</strong>, in parallel and available at restore time — not in the same place as the snapshot file (lose the key = the Secrets inside the backup become meaningless bytes).</p>
<p>The program <code>03-ma-hoa.mjs</code> runs <strong>for real</strong> (node:crypto, AES-256-GCM) on a <strong>synthetic</strong> file with a "password" planted inside, so you see three things: compress first then encrypt, the encrypted file no longer leaks text, and GCM detects tampering.</p>
{{SH:bash}}node chay/cka-4-2-snapshot/03-ma-hoa.mjs{{/SH}}
<div class="out">Tệp giả lập (không phải snapshot etcd thật), đo trên máy soạn macOS arm64, Node v26.8.1
byte gốc                 : 139754
sha256 (16 ký tự đầu)    : 6ad49ecf8cbc54ba
tìm "Mat-khau-thu-nghiem" trong bản gốc, vị trí byte: 139734

Thứ tự nén/mã hoá:
  nén rồi mã hoá  : 25555 byte
  mã hoá rồi nén  : 139833 byte  (dữ liệu đã mã hoá trông như ngẫu nhiên nên không nén được)

Sau khi mã hoá:
  tìm mật khẩu trong bản mã hoá: -1 (-1 = không thấy)
  giải mã đúng khoá, khớp bản gốc: true
  sửa 1 bit → giải mã thất bại: Unsupported state or unable to authenticate data
  sai khoá  → giải mã thất bại: Unsupported state or unable to authenticate data</div>
<ul>
<li><strong>Compress first, encrypt second</strong>: encrypted data looks random so it does not compress (the "encrypt then compress" line is much larger). The numbers belong to this synthetic file; a real snapshot will differ.</li>
<li><strong>Authenticated encryption</strong> (GCM) does not only hide the content but also reports a modified file or a wrong key — both give the same error. The script in section 6 uses <code>openssl enc</code> (present everywhere, so it runs in this lesson) and compensates with a checksum file; <code>openssl enc</code> with AES-CBC does <em>not</em> authenticate by itself.</li>
<li><strong>The key should be a public key</strong>. With <code>age</code> (covered in deploy-vps 10.7) you put only the <em>public key</em> on the node; the private key stays on the admin machine, so someone who takes over the node still cannot decrypt old backups. This lesson's script uses a password file on the node for simplicity — an attacker on the node can read it. That is a weakness you should fix in a real environment.</li>
</ul>
<pre><code class="language-bash">age-keygen -o etcd-backup.key          # run on the admin machine, NOT on the node
# prints a "Public key: age1..." line - only this public key goes to the node
age -r age1PUBLIC-KEY-HERE -o etcd-20261210.db.gz.age etcd-20261210.db.gz
age -d -i etcd-backup.key -o etcd-20261210.db.gz etcd-20261210.db.gz.age</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no <code>age</code>) — on your machine you should see:</strong> <code>age-keygen</code> prints a "Public key: age1…" line; <code>age -r</code> produces an <code>.age</code> file that <code>grep</code> can no longer read; <code>age -d</code> returns exactly the original file. <strong>Done when</strong> <code>cmp</code> between the original and the decrypted file reports no difference.</p></div>
<p>Where to store it? Three layers, the farther from the node the better:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — on the node</span><span class="lz-v">A few recent copies on a separate partition, for fast recovery when only etcd is broken.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — another machine in the same infrastructure</span><span class="lz-v">An admin/backup machine <strong>pulls</strong> the newest copy (scp/rsync). The node holds no credentials for this machine.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — outside the infrastructure</span><span class="lz-v">An object store at another provider (S3/R2 style) with narrow permissions; turn on whatever protection against deletion/overwrite the provider offers (check their docs). The decryption key is NOT stored in the same place.</span></div>
</div>
<p>The script in section 6 has an <code>UPLOAD_CMD</code> hook to plug in the layer-3 step. Example (<strong>not run in this lesson</strong> — needs rclone and a configured remote):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# upload.sh — example UPLOAD_CMD (not run in the lesson; needs rclone with a remote named r2-etcd)
set -euo pipefail
for f in "$@"; do rclone copyto "$f" "r2-etcd:labflow-etcd-backup/$(basename "$f")"; done</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — the decryption password sits next to the backup.</strong> A <code>.pass</code> file next to the <code>.enc</code> files in the same folder or object store means encryption is a lock with the key taped to the door. And the reverse: have the backup but lose the key and you own a useless block of bytes. The decryption key (and the cluster's Secret-encryption key, if enabled) needs its own place, with a second person who knows it, and <em>must be test-decrypted during drills</em>.</p></div>

<h3>6. Running on a schedule: one script, one timer</h3>
<p>There are three ways to schedule. The table shows why this lesson picks the first:</p>
<table><thead><tr><th>Way</th><th>Pros</th><th>Cons</th></tr></thead><tbody>
<tr><td><strong>systemd timer</strong> on the control-plane node</td><td>Runs even when the API server is down; <code>Persistent=true</code> catches up missed runs; logs in the journal (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">linux-bash 11.2</a>)</td><td>Must be installed on every control-plane node; configuration lives outside Git unless a machine-management tool holds it</td></tr>
<tr><td><strong>cron</strong> on the node</td><td>Simple, familiar</td><td>No catch-up; errors are easily swallowed if you do not log</td></tr>
<tr><td><strong>Kubernetes CronJob</strong></td><td>Configuration lives in the cluster/Git; fits GitOps</td><td>The job protecting the cluster runs <em>inside</em> it: if the cluster is down there are no backups and nobody knows; needs an image that contains etcdctl, a hostPath and access to the node's keys. Doable, but be careful</td></tr>
</tbody></table>
<p>This is the lesson's script (runs on real Linux; on the authoring machine it runs with a <strong>fake</strong> etcdctl/etcdutl). Read it top to bottom: free-space check → snapshot → check → compress + encrypt → checksum → move into the target directory → (optional) upload → rotate.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# etcd-backup.sh — chụp snapshot etcd, kiểm, nén, mã hoá, ghi checksum, cất, xoay vòng.
# Mọi cấu hình đi qua biến môi trường (có mặc định cho node kubeadm).
set -euo pipefail
umask 077

: "&#36;{ETCD_ENDPOINT:=https://127.0.0.1:2379}"
: "&#36;{ETCD_CACERT:=/etc/kubernetes/pki/etcd/ca.crt}"
: "&#36;{ETCD_CERT:=/etc/kubernetes/pki/etcd/server.crt}"
: "&#36;{ETCD_KEY:=/etc/kubernetes/pki/etcd/server.key}"
: "&#36;{BACKUP_DIR:=/var/backups/etcd}"      # nên là đĩa/phân vùng KHÁC với /var/lib/etcd
: "&#36;{PASS_FILE:=/root/.etcd-backup.pass}"  # chỉ root đọc; KHÔNG để cạnh bản sao lưu
: "&#36;{KEEP:=48}"                            # số bản giữ lại trên node
: "&#36;{MIN_FREE_MB:=1024}"                   # dưới mức này thì không chụp
: "&#36;{NOW:=$(date -u +%Y%m%dT%H%M%SZ)}"

WORK="$BACKUP_DIR/.work"
mkdir -p "$BACKUP_DIR" "$WORK"
trap 'rm -rf "$WORK"' EXIT                 # bản chưa mã hoá không được nằm lại

sha() { if command -v sha256sum &gt;/dev/null 2&gt;&amp;1; then sha256sum "$1"; else shasum -a 256 "$1"; fi; }

free_mb=$(df -Pm "$BACKUP_DIR" | awk 'NR==2{print $4}')
if [ "$free_mb" -lt "$MIN_FREE_MB" ]; then
  echo "LỖI: chỉ còn &#36;{free_mb} MB trống ở $BACKUP_DIR (&lt; &#36;{MIN_FREE_MB}) — không chụp" &gt;&amp;2; exit 2
fi

RAW="$WORK/etcd-$NOW.db"
echo "1/6 chụp snapshot -&gt; $RAW"
etcdctl --endpoints="$ETCD_ENDPOINT" --cacert="$ETCD_CACERT" --cert="$ETCD_CERT" --key="$ETCD_KEY" snapshot save "$RAW"

echo "2/6 kiểm tệp vừa chụp (etcdutl snapshot status)"
[ -s "$RAW" ] || { echo "LỖI: tệp rỗng" &gt;&amp;2; exit 3; }
etcdutl snapshot status "$RAW" --write-out=table

echo "3/6 nén rồi mã hoá (nén TRƯỚC, vì dữ liệu đã mã hoá không nén được nữa)"
gzip -9 -c "$RAW" &gt; "$RAW.gz"
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass "file:$PASS_FILE" -in "$RAW.gz" -out "$RAW.gz.enc"

echo "4/6 ghi checksum của tệp ĐÃ mã hoá"
( cd "$WORK" &amp;&amp; sha "etcd-$NOW.db.gz.enc" &gt; "etcd-$NOW.db.gz.enc.sha256" )

echo "5/6 đưa vào $BACKUP_DIR (mv cùng hệ tệp = nguyên tử)"
mv "$RAW.gz.enc" "$RAW.gz.enc.sha256" "$BACKUP_DIR/"
if [ -n "&#36;{UPLOAD_CMD:-}" ]; then
  "$UPLOAD_CMD" "$BACKUP_DIR/etcd-$NOW.db.gz.enc" "$BACKUP_DIR/etcd-$NOW.db.gz.enc.sha256"
fi

echo "6/6 xoay vòng: giữ $KEEP bản mới nhất"
ls -1 "$BACKUP_DIR"/etcd-*.db.gz.enc 2&gt;/dev/null | sort -r | tail -n +"$((KEEP + 1))" | while read -r f; do
  echo "   xoá $(basename "$f")"; rm -f "$f" "$f.sha256"
done
[ -n "&#36;{PING_URL:-}" ] &amp;&amp; curl -fsS -m 10 -o /dev/null "$PING_URL"
echo "XONG etcd-$NOW"</code></pre>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0</span><span class="lz-t">Free-space gate</span><span class="lz-d">Below MIN_FREE_MB it stops, no snapshot.</span></div>
  <div class="lz-step"><span class="lz-k">1–2</span><span class="lz-t">Snapshot + check</span><span class="lz-d">Written to a temp directory; if status fails it exits and set -e blocks every later step.</span></div>
  <div class="lz-step"><span class="lz-k">3–4</span><span class="lz-t">Compress → encrypt → checksum</span><span class="lz-d">The raw copy is deleted when the script exits (trap).</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">mv into the target directory</span><span class="lz-d">Same filesystem, so the move is a single step; readers never see half a file.</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Rotation</span><span class="lz-d">Runs only if every earlier step succeeded — good old backups are not deleted because a new one failed.</span></div>
</div>
<div class="callout warn"><p><strong>The flip side of "rotate only if every step succeeded".</strong> If <code>UPLOAD_CMD</code> fails, <code>set -e</code> exits <em>before</em> step 6: the new copy is already in the target directory but the step that deletes old ones never runs. With uploads broken for days, the <code>etcd-*.db.gz.enc</code> files on the node only grow — the node disk fills up gradually and nobody is told (and since no copy reached the outside, the real RPO is getting worse too). Two things catch this: the <strong>free-space gate</strong> (<code>MIN_FREE_MB</code>, step 0 — it eventually stops the snapshot, so it must come with an alert rather than stopping quietly) and the <strong>missing-news alert</strong> (<code>PING_URL</code> is called only at the end of the script, so a script that exits early because the upload failed is a missed ping, and the dead man's switch rings from the very first failure).</p></div>
<p>Trial run on the authoring machine: five runs with a <strong>fake</strong> <code>etcdctl</code>/<code>etcdutl</code> (two files in <code>gia/</code> that print <code>STUB</code> lines; they talk to no etcd). What is verified is real: bash, gzip, openssl, checksum, file permissions, rotation (<code>KEEP=2</code> to make it visible) and two failure cases.</p>
{{SH:bash}}bash chay/cka-4-2-snapshot/02-chay-script.sh{{/SH}}
<div class="out">=== lần 1: bình thường
1/6 chụp snapshot -&gt; tmp/etcd-backup-4-2/bk/.work/etcd-20261210T020000Z.db
STUB etcdctl: ghi tmp/etcd-backup-4-2/bk/.work/etcd-20261210T020000Z.db (216075 byte)
2/6 kiểm tệp vừa chụp (etcdutl snapshot status)
STUB etcdutl: tệp hợp lệ (4002 dòng)
3/6 nén rồi mã hoá (nén TRƯỚC, vì dữ liệu đã mã hoá không nén được nữa)
4/6 ghi checksum của tệp ĐÃ mã hoá
5/6 đưa vào tmp/etcd-backup-4-2/bk (mv cùng hệ tệp = nguyên tử)
6/6 xoay vòng: giữ 2 bản mới nhất
XONG etcd-20261210T020000Z

=== lần 2 (chỉ in 2 dòng cuối; các dòng 1/6–5/6 giống lần 1; mới có 2 bản nên chưa xoá gì)
6/6 xoay vòng: giữ 2 bản mới nhất
XONG etcd-20261210T023000Z

=== lần 3 (KEEP=2 nên bản cũ nhất bị xoá; chỉ in 4 dòng cuối, các dòng 1/6–4/6 giống lần 1)
5/6 đưa vào tmp/etcd-backup-4-2/bk (mv cùng hệ tệp = nguyên tử)
6/6 xoay vòng: giữ 2 bản mới nhất
   xoá etcd-20261210T020000Z.db.gz.enc
XONG etcd-20261210T030000Z

=== lần 4: tệp chụp hỏng (STUB_FAIL=cut) — kiểm phải chặn
1/6 chụp snapshot -&gt; tmp/etcd-backup-4-2/bk/.work/etcd-20261210T033000Z.db
STUB etcdctl: ghi tmp/etcd-backup-4-2/bk/.work/etcd-20261210T033000Z.db (989 byte)
2/6 kiểm tệp vừa chụp (etcdutl snapshot status)
STUB etcdutl: tệp hỏng
mã thoát: 1

=== lần 5: đĩa gần đầy (MIN_FREE_MB rất lớn)
LỖI: chỉ còn 151949 MB trống ở tmp/etcd-backup-4-2/bk (&lt; 999999999) — không chụp
mã thoát: 2

=== kết quả trong BACKUP_DIR (quyền, byte, tên) — vẫn còn 2 bản tốt, không có tệp .work
-rw-------@ 20352 etcd-20261210T023000Z.db.gz.enc
-rw-------@ 98 etcd-20261210T023000Z.db.gz.enc.sha256
-rw-------@ 20352 etcd-20261210T030000Z.db.gz.enc
-rw-------@ 98 etcd-20261210T030000Z.db.gz.enc.sha256

=== kiểm checksum rồi giải mã thử bản mới nhất
etcd-20261210T030000Z.db.gz.enc: OK
FAKE-SNAPSHOT-HEADER

=== tìm mật khẩu thử trong tệp đã mã hoá:
etcd-20261210T023000Z.db.gz.enc:0
etcd-20261210T030000Z.db.gz.enc:0</div>
<p>Reading the result: runs 2 and 3 print only their last few lines (2 lines for run 2, 4 for run 3; the trimmed lines are identical to run 1 and were dropped to keep the lesson short; the script did <em>not</em> fail in run 2 — it simply had nothing to delete yet, with only two copies and <code>KEEP=2</code>); run 3 deletes the oldest copy (rotation); in run 4 the snapshot file is damaged so status blocks it — the script exits with code 1, <strong>both good copies remain</strong> and the temporary <code>.work</code> directory is gone; run 5 is blocked by the free-space gate (the "… MB free" figure is the authoring machine's free space at run time; yours will differ). Files have <code>-rw-------</code> permissions thanks to <code>umask 077</code> (the <code>@</code> after the permissions is a macOS extended attribute; on Linux it will not be there). Decrypting gives back the first line of the fake file, and searching the encrypted file for the "password" gives 0.</p>
<p>The systemd unit pair (read statically by <code>06-kiem-timer.mjs</code>, since the authoring machine is macOS with no systemd):</p>
<pre><code class="language-text">[Unit]
Description=Chup snapshot etcd, ma hoa va cat ra ngoai node
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/etcd-backup.sh
Environment=BACKUP_DIR=/var/backups/etcd
Environment=PASS_FILE=/root/.etcd-backup.pass
Nice=10
IOSchedulingClass=idle</code></pre>
<pre><code class="language-text">[Unit]
Description=Chay etcd-snapshot.service moi 30 phut

[Timer]
OnCalendar=*:0/30
Persistent=true
RandomizedDelaySec=60
Unit=etcd-snapshot.service

[Install]
WantedBy=timers.target</code></pre>
{{SH:bash}}node chay/cka-4-2-snapshot/06-kiem-timer.mjs{{/SH}}
<div class="out">ok  service là Type=oneshot (chạy xong là thoát)
ok  timer trỏ đúng service: Unit=etcd-snapshot.service
ok  Persistent=true (bù lần lỡ khi máy tắt)
ok  có [Install] WantedBy=timers.target
ok  service KHÔNG có mục [Install] (timer mới là thứ được enable)
OnCalendar = *:0/30 (phút 0 và 30 của mọi giờ)</div>
<p><code>OnCalendar=*:0/30</code> is systemd calendar syntax: every hour, minutes 0 and 30; you check it with <code>systemd-analyze calendar</code> on your VM (B5). <code>RandomizedDelaySec=60</code> adds a random 0–60 second delay to every elapse (so many machines do not fire in the same second), so the NEXT column of <code>list-timers</code> is only <strong>near</strong> minute 00/30, off by up to ~1 minute; <code>systemd-analyze calendar</code> prints the round time only and does not include this delay. <code>Type=oneshot</code> tells systemd "done means done"; <code>Persistent=true</code> catches up a run missed because the machine was off at the scheduled time. The timer is the thing you <code>enable</code>.</p>
<p>Finally, <strong>a schedule nobody watches dies silently</strong>. The script has an optional <code>PING_URL</code> line: when finished, it calls an "I am alive" address; the service at the other end alerts when it does <em>not</em> receive the call on time (a "dead man's switch"). The alarm must ring because of missing news, not because of an error.</p>

<h3>7. Frequency from RPO</h3>
<p><strong>RPO</strong> (Recovery Point Objective — the maximum acceptable data loss, measured in time) is the business owner's question: "if the cluster burns, how many minutes of work may we lose at most?". The snapshot frequency is not what the administrator likes; that number decides it.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0</span><span class="lz-t">Take copy N</span><span class="lz-d">Data up to this moment is in copy N.</span></div>
  <div class="lz-step"><span class="lz-k">t = d</span><span class="lz-t">Copy N is off the node</span><span class="lz-d">d = the time <strong>from the start of taking copy N</strong> until it sits off the node (snapshot + compress + encrypt + upload). Before this point copy N cannot save you if the whole node is lost.</span></div>
  <div class="lz-step"><span class="lz-k">t = T</span><span class="lz-t">Take copy N+1</span><span class="lz-d">T = the interval.</span></div>
  <div class="lz-step"><span class="lz-k">t ≈ T + d</span><span class="lz-t">Disaster, just before copy N+1 completes</span><span class="lz-d">Copy N+1 starts at t = T but only reaches the outside at t = T + d; a disaster just before that moment leaves N as the newest copy → you lose about T + d.</span></div>
</div>
<p>From the picture: <strong>worst-case loss = interval + time for the backup to reach a safe place</strong>. If you want to survive <em>f</em> consecutive failed runs (full disk, network down, certificate error), worst-case loss = (f + 1) × interval + d. (The timer of section 6 also adds up to 60 seconds of random delay to the interval; add it to d if you want to be strict.) The program <code>04-rpo.mjs</code> computes this from <code>muc-tieu.yaml</code> (read with js-yaml); every number in the YAML is a <strong>lesson assumption</strong> — replace them with yours:</p>
{{SH:bash}}node chay/cka-4-2-snapshot/04-rpo.mjs{{/SH}}
<div class="out">Công thức: mất xấu nhất = (số lần hỏng chịu được + 1) × chu kỳ + thời gian sao lưu xong ra ngoài
Giả định trong muc-tieu.yaml là của bài — hãy tự tính lại với số của bạn.

[cum-lab-hoc-tap]
  RPO yêu cầu 1440 phút; chu kỳ 1440 phút; sao lưu xong sau 15 phút; chịu 0 lần hỏng liên tiếp
  mất xấu nhất = 1455 phút → KHÔNG ĐẠT; chu kỳ tối đa để đạt = 1425 phút
  1 bản/ngày × 14 ngày × 50 MB = 700 MB lưu trữ (≈ 0.7 GB)
[cum-noi-bo-cong-ty]
  RPO yêu cầu 60 phút; chu kỳ 30 phút; sao lưu xong sau 5 phút; chịu 0 lần hỏng liên tiếp
  mất xấu nhất = 35 phút → ĐẠT; chu kỳ tối đa để đạt = 55 phút
  48 bản/ngày × 14 ngày × 200 MB = 134400 MB lưu trữ (≈ 131.3 GB)
[cum-noi-bo-chiu-1-lan-hong]
  RPO yêu cầu 60 phút; chu kỳ 30 phút; sao lưu xong sau 5 phút; chịu 1 lần hỏng liên tiếp
  mất xấu nhất = 65 phút → KHÔNG ĐẠT; chu kỳ tối đa để đạt = 27 phút
  48 bản/ngày × 14 ngày × 200 MB = 134400 MB lưu trữ (≈ 131.3 GB)</div>
<ul>
<li>The study cluster snapshotting daily with a one-day RPO still <strong>fails</strong>, because the upload time was forgotten: 1455 &gt; 1440. The interval must be a bit shorter. (Note that d = 15 minutes is measured from the <em>start</em> of taking copy N until copy N is off the node, not the waiting time between two copies: copy N+1 starts after 1440 minutes but is only safe at minute 1455 counted from copy N.)</li>
<li>The internal cluster at 30 min/copy meets a 60-minute RPO, but if one run fails it <strong>no longer does</strong> (65 minutes). To tolerate one failure the maximum interval is 27 minutes — or relax the RPO, or watch the chain (section 4 and <code>PING_URL</code>) so a failure is fixed before the next slot.</li>
<li>Storage = copies/day × days kept × size of one copy. Twice as frequent costs twice the space. Take the size of one copy from your own cluster's <code>TOTAL SIZE</code> instead of the 50/200 MB assumption.</li>
</ul>
<p>Two more points when choosing RPO: (1) a snapshot is a <em>discrete image</em>; unlike PostgreSQL, which can keep a continuous WAL log to restore to any moment (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">postgresql 15.2</a>), with etcd you only go back to <em>the moments you captured</em>; (2) if every manifest lives in Git and can be re-applied with one command, what you actually lose by going back to an older snapshot may be small — so the RPO of <em>etcd</em> can be looser than the RPO of <em>application data</em>. Do not use this as an excuse to skip the schedule; use it to pick a sensible number.</p>

<h3>8. Step-by-step run</h3>
<p><strong>Part A — on the authoring machine</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0 — yours will differ; learners need bash, gzip, openssl and Node 22+; run from the project root):</p>
<pre><code class="language-bash">bash chay/cka-4-2-snapshot/02-chay-script.sh
node chay/cka-4-2-snapshot/01-nhat-quan.mjs
node chay/cka-4-2-snapshot/03-ma-hoa.mjs
node chay/cka-4-2-snapshot/04-rpo.mjs
node chay/cka-4-2-snapshot/05-kiem-lich-su.mjs
node chay/cka-4-2-snapshot/06-kiem-timer.mjs</code></pre>
<table><thead><tr><th>Step</th><th>What you see</th><th>Kind</th></tr></thead><tbody>
<tr><td>A1 <code>02-chay-script.sh</code></td><td>Five runs of the script: normal, rotation, damaged file, not enough room; a trial decryption (runs 2 and 3 print only their last few lines for brevity — the first lines match run 1)</td><td>real run (bash/openssl/gzip) with a fake etcd</td></tr>
<tr><td>A2 <code>01-nhat-quan.mjs</code></td><td>Hand copy vs reading at one revision</td><td>conceptual simulation</td></tr>
<tr><td>A3 <code>03-ma-hoa.mjs</code></td><td>Compress/encrypt, flip 1 bit, wrong key</td><td>real run (node:crypto) on a synthetic file</td></tr>
<tr><td>A4 <code>04-rpo.mjs</code></td><td>Worst-case RPO, storage</td><td>calculation from assumptions</td></tr>
<tr><td>A5 <code>05-kiem-lich-su.mjs</code></td><td>Four rules to check the backup chain</td><td>sample data + the lesson's rules</td></tr>
<tr><td>A6 <code>06-kiem-timer.mjs</code></td><td>Checks the two unit files</td><td>static read</td></tr>
</tbody></table>
<p><strong>Part B — commands for your kubeadm VMs</strong> (3 machines built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; do it on the control-plane node, paths follow a default kubeadm cluster). These commands are <strong>not run in this lesson</strong>; each block has "you should see" and "Done when".</p>
<h4>B1. Tools and paths</h4>
<pre><code class="language-bash">etcdctl version
etcdutl version
kubectl -n kube-system get pod -l component=etcd -o jsonpath='{.items[0].spec.containers[0].image}{"&#92;n"}'
sudo grep -E -- '--(trusted-ca-file|cert-file|key-file|data-dir)=' /etc/kubernetes/manifests/etcd.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm VM you should see:</strong> <code>etcdctl version</code> and <code>etcdutl version</code> print a version; the <code>kubectl … jsonpath</code> command prints the etcd image name (with a version at the end) so you can pick an etcdctl of the same branch; the grep prints four flag lines, among them <code>--data-dir=/var/lib/etcd</code> and three certificate paths matching the three flags of section 3. kubeadm does not pre-install etcdctl/etcdutl, so if the node lacks them, download an etcd release (check the official etcd release page) and place the two files in <code>/usr/local/bin</code>. <strong>Done when</strong> both tools run and you can copy the four paths.</p></div>
<h4>B2. A manual snapshot with two "markers"</h4>
<pre><code class="language-bash">kubectl create configmap truoc-snapshot --from-literal=moc=truoc
sudo mkdir -p /var/backups/etcd
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /var/backups/etcd/etcd-manual.db
kubectl create configmap sau-snapshot --from-literal=moc=sau
sudo ls -l /var/backups/etcd/etcd-manual.db</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> <code>etcdctl snapshot save</code> prints a message that the snapshot was saved to the path you gave; <code>ls -l</code> shows a file larger than 0. The ConfigMap <code>truoc-snapshot</code> is created <em>before</em> the snapshot and <code>sau-snapshot</code> <em>after</em>. Keep this file: lesson 4.3 restores from it so you see which marker survives and which is lost. <strong>Done when</strong> a non-empty snapshot file exists and both ConfigMaps exist.</p></div>
<h4>B3. Check the file, and compare with the live state</h4>
<pre><code class="language-bash">sudo etcdutl --write-out=table snapshot status /var/backups/etcd/etcd-manual.db
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint status -w json | grep -o '"revision":[0-9]*'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> a four-column table HASH, REVISION, TOTAL KEYS, TOTAL SIZE with one data row; then <code>endpoint status -w json</code> (filtered with grep) prints a <code>"revision":NNNN</code> piece — that is <code>header.revision</code>, the cluster's <em>current</em> revision. (You can also get it with <code>etcdctl get foo -w json</code>, reading <code>header.revision</code>. The <code>endpoint status -w table</code> output has no revision column; the RAFT INDEX column is the Raft log index, <strong>different</strong> from the revision — do not compare the two.) <strong>Done when</strong> you can explain why the REVISION in the file is <em>smaller</em> than the cluster's current <code>revision</code> (the cluster kept writing after the snapshot — at least the <code>sau-snapshot</code> ConfigMap you created in B2; exactly what section 2 simulated; how big the gap is depends on how busy the cluster is).</p></div>
<h4>B4. Install the script and run it once through systemd</h4>
<pre><code class="language-bash">sudo install -m 700 chay/cka-4-2-snapshot/etcd-backup.sh /usr/local/sbin/etcd-backup.sh
sudo sh -c 'umask 077; openssl rand -base64 32 &gt; /root/.etcd-backup.pass'
sudo cp chay/cka-4-2-snapshot/etcd-snapshot.service chay/cka-4-2-snapshot/etcd-snapshot.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start etcd-snapshot.service
sudo journalctl -u etcd-snapshot.service -n 30 --no-pager
sudo ls -l /var/backups/etcd</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> the journal shows six steps 1/6…6/6 and the last line <code>XONG etcd-&lt;timestamp&gt;</code> (the script's "done" message); <code>/var/backups/etcd</code> has two new files (<code>.db.gz.enc</code> and <code>.sha256</code>) with permissions <code>-rw-------</code>, and <strong>no</strong> <code>.work</code> directory holding the raw copy (it is hidden — use <code>ls -la</code> to be sure). If it complains that etcdutl/etcdctl is missing, go back to B1. <strong>Done when</strong> the unit finishes successfully and the two files appear.</p></div>
<h4>B5. Turn on the schedule</h4>
<pre><code class="language-bash">sudo systemctl enable --now etcd-snapshot.timer
systemctl list-timers etcd-snapshot.timer --no-pager
systemd-analyze calendar '*:0/30'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> <code>list-timers</code> lists <code>etcd-snapshot.timer</code> with a NEXT column <strong>near</strong> an upcoming :00 or :30 minute (off by up to ~1 minute because of <code>RandomizedDelaySec=60</code>); <code>systemd-analyze calendar</code> prints the normalized form of the expression and the next elapse time. <strong>Done when</strong> after more than 31 minutes you see one more new copy in the backup directory.</p></div>
<h4>B6. Pull the backup to another machine and check the checksum</h4>
<pre><code class="language-bash"># run on ANOTHER machine (your laptop or a second VM): pull the backups, do not let the node push
# the files are readable by root only (mode 600), so a plain scp fails: read them with sudo on cp1 and unpack here
mkdir -p etcd-backups
ssh cp1 "sudo sh -c 'cd /var/backups/etcd &amp;&amp; tar -cf - etcd-*.db.gz.enc*'" | tar -xf - -C etcd-backups
(cd etcd-backups &amp;&amp; sha256sum -c etcd-*.db.gz.enc.sha256)
# the decryption password goes to a SEPARATE place (ideally a password manager), never into etcd-backups/
# lab shortcut: a different folder, mode 700
mkdir -p etcd-keys &amp;&amp; chmod 700 etcd-keys
ssh cp1 sudo cat /root/.etcd-backup.pass &gt; etcd-keys/etcd.pass &amp;&amp; chmod 600 etcd-keys/etcd.pass</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> <code>sha256sum -c</code> prints <code>OK</code> for each <code>.enc</code> file. (On macOS use <code>shasum -a 256 -c</code>.) Keep the decryption password in its own place (a password manager, or a completely different folder such as <code>etcd-keys/</code> in the example) — <strong>not</strong> in the same <code>etcd-backups/</code> folder as the <code>.enc</code> files, exactly as section 5 warned. <strong>Done when</strong> the copy sits on another machine, the checksum matches, and the password lives somewhere other than the copies.</p></div>
<h4>B7. Trial decryption and check with etcdutl — "the backup is readable"</h4>
<pre><code class="language-bash">cd etcd-backups
f=$(ls -1 etcd-*.db.gz.enc | sort -r | head -1)
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:../etcd-keys/etcd.pass -in "$f" | gunzip &gt; kiem-tra.db
etcdutl --write-out=table snapshot status kiem-tra.db</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> (this machine needs <code>etcdutl</code> too, from the same etcd release as in B1) the decryption reports no error, <code>kiem-tra.db</code> is non-empty, and <code>snapshot status</code> prints the four-column table again with the same HASH as when it was taken on the node. <strong>Done when</strong> the HASH matches. This is still not a restore — that is lesson 4.3's job. <strong>Note:</strong> <code>openssl enc</code> with AES-CBC does not authenticate (a modified file may not raise an error — only the checksum from B6 catches it); B7 uses it only because openssl exists everywhere. In real work use <code>age</code> (section 5): the private key stays on the admin machine, the node holds only the public key, and age encrypts with authentication.</p></div>

<h3>9. How it breaks — incidents and the attacker's corner</h3>
<p><strong>GitLab.com, 31 January 2017.</strong> In its post-incident report GitLab itself tells of data accidentally removed from the primary database server, and that the process of both <em>finding</em> and <em>using</em> backups "failed completely"; the <code>pg_dump</code> backup alone failed because it used version 9.2 while the database ran PostgreSQL 9.6, and replication between servers was mainly for failover, not disaster recovery. That is PostgreSQL, not etcd, but the lesson is identical: a schedule that is "green" for months proves nothing if nobody ever restored. The link-card at the end leads to the original report. Prevention on a cluster: watch the chain (section 4), alert on missing new copies, and rehearse restores regularly (lesson 4.5).</p>
<p><strong>The attacker's corner.</strong> Someone holding a raw snapshot file does not need to touch your cluster: they open the file and have every Secret, including TLS keys and ServiceAccount tokens. A backup in an object store with overly broad public access, or on a compromised node, is another way in. Prevention: encrypt before leaving the node (public key), narrow permissions on the object store, keep the decryption key apart from the backups, and treat the backup as being as sensitive as the cluster itself.</p>
<p><strong>cuongthai.com's own story (exactly as recorded):</strong> on 18 Aug 2026 a deploy died midway with <code>no space left on device</code> when the VPS disk fell to 1.8 GB; before that, the build cache once ballooned to 7.6 GB on the very disk holding PostgreSQL. Translated to a cluster: a chain of backups placed on etcd's disk can cause exactly that kind of event. That is why the script has a free-space gate and the target directory is on its own partition.</p>
<p><strong>On a self-managed cluster, which mechanisms stop what?</strong> The script stops damaged files, full disks and missing encryption. It does <em>not</em> stop: you forgetting to back up <code>/etc/kubernetes/pki</code>, forgetting the Secret-encryption key, or believing the snapshot is enough to rebuild application data. Those three are the person's job, not the script's.</p>

<h3>10. With cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, PostgreSQL and Redis — <strong>no cluster, so no etcd</strong>. The thing playing the "ledger" is the PostgreSQL data, and the thinking frame is identical to this lesson: take a consistent copy, check it, encrypt it, store it off the VPS, choose the frequency from the acceptable data loss, then restore it as a test (you did this in deploy-vps 10 and postgresql 15). You only need the etcd part when (1) your company or client <em>runs its own</em> kubeadm cluster (the self-hosted model at banks, telecoms…); (2) you sit the CKA, where taking a snapshot by "read the manifest, then type the command" is a very familiar task (the current curriculum does not list this topic by name — do not read that as a sure thing in the exam). Managed clusters (EKS/GKE/AKS): the provider keeps etcd, you do not run <code>etcdctl</code>; the team's job shifts to backing up <em>what lives outside the control plane</em> — manifests in Git and PersistentVolume data.</p>

<h3>11. How it is done at a company</h3>
<ul>
<li><strong>Automatic etcd backups, off the cluster, encrypted</strong>, with configuration (script, timer) in Git or a machine-management tool, not in anyone's memory.</li>
<li><strong>Regular restore drills</strong> into a temporary cluster; results recorded in the runbook. A backup never restored does not count as a backup.</li>
<li><strong>Alerts in two directions</strong>: errors (job failed) and <em>missing news</em> (no new copy in N minutes). Plus alerts on certificates about to expire, because etcdctl's client certificate also has a lifetime.</li>
<li><strong>Back up what is outside etcd too</strong>: <code>/etc/kubernetes/pki</code>, the kubeadm configuration file, the Secret-encryption key — stored separately from the snapshot.</li>
<li><strong>Change requests</strong> before editing the schedule or deleting backups; access to the backup store is its own permission, held by a few people.</li>
<li><strong>An intern DevOps in week one</strong> is often asked to read the runbook, check whether last night's job ran, compare <code>snapshot status</code> tables between copies, and is <em>not</em> allowed to delete backups. Being able to say "I check whether REVISION keeps rising" earns points.</li>
<li><strong>Managed clusters</strong>: the provider handles etcd; the team still backs up manifests, PVs and tools like Velero (name only; you will meet it on a real project).</li>
</ul>

<h3>12. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Task 1 (suggested 6 minutes).</strong> On the control-plane node, create an etcd snapshot at <code>/opt/backup/etcd-snapshot.db</code> using the certificates named in the etcd manifest, then confirm the file is valid.</p>
<pre><code class="language-bash">sudo mkdir -p /opt/backup
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl --write-out=table snapshot status /opt/backup/etcd-snapshot.db</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> a message that the snapshot was saved, then the four-column table (HASH, REVISION, TOTAL KEYS, TOTAL SIZE). If the command hangs or reports a certificate error, open <code>/etc/kubernetes/manifests/etcd.yaml</code> and compare the three paths again (lesson 4.1). <strong>Done when</strong> <code>snapshot status</code> prints the table without an error.</p></div>
<p><strong>If the exam environment has only <code>etcdctl</code> (no <code>etcdutl</code>):</strong> the save step is unchanged; check with <code>etcdctl</code> itself, and set <code>ETCDCTL_API=3</code> to be safe (etcdctl 3.4+ already defaults to API v3, but older exams/environments often tell you to set it, and setting it twice does no harm):</p>
<pre><code class="language-bash">sudo ETCDCTL_API=3 etcdctl snapshot status /opt/backup/etcd-snapshot.db -w table</code></pre>
<p>With etcdctl v3.5, <code>snapshot status</code> still runs but prints a <em>deprecated</em> warning (use etcdutl instead) — a warning, not an error, and the four-column table still appears. According to the Kubernetes page this command is expected to be removed from etcdctl in v3.6: if you get a message that the command does not exist, you are on a newer build and must use etcdutl.</p>
<p><strong>Task 2 (suggested 5 minutes).</strong> New requirement: the cluster's RPO is 20 minutes so the timer running every 30 minutes does not qualify. Change the timer to run every 15 minutes and confirm the new schedule. (Check with the formula of section 7 whether 15 minutes qualifies given your backup time.)</p>
<pre><code class="language-bash">sudo sed -i 's#^OnCalendar=.*#OnCalendar=*:0/15#' /etc/systemd/system/etcd-snapshot.timer
sudo systemctl daemon-reload
sudo systemctl restart etcd-snapshot.timer
systemd-analyze calendar '*:0/15'
systemctl list-timers etcd-snapshot.timer --no-pager</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> <code>systemd-analyze calendar</code> prints the normalized expression and the next elapse at exactly minute 00, 15, 30 or 45 (this command ignores the random delay); <code>list-timers</code> shows NEXT <strong>near</strong> those minutes, off by up to ~1 minute because of <code>RandomizedDelaySec=60</code>. <strong>Done when</strong> NEXT falls within ~1 minute after a 00/15/30/45 mark.</p></div>

<h3>13. What interviewers will ask</h3>
<p><strong>(Intern/fresher) "Which command backs up etcd, and what does it need?"</strong><br>Model answer: <code>etcdctl snapshot save &lt;file&gt;</code> with <code>--endpoints</code> and the three files <code>--cacert</code>, <code>--cert</code>, <code>--key</code> taken from the etcd manifest; check with <code>etcdutl snapshot status</code>. <em>Follow-up:</em> "Why check with etcdutl and not etcdctl?" — because <code>etcdctl snapshot status</code> has been deprecated since etcd v3.5.x. <em>Common mistakes:</em> forgetting certificates; writing the file into <code>/var/lib/etcd</code>; saying "copying the data directory is enough".</p>
<p><strong>(1–2 years) "How often do you take a snapshot?"</strong><br>Model answer: ask for the RPO first; worst-case loss = interval + time until the copy leaves the node; to survive f failures, (f + 1) × interval + that time. <em>Follow-up:</em> "Why add the upload time?" — a copy not yet outside cannot save you when the whole node is lost. <em>Common mistakes:</em> answering "daily to be safe" without any RPO number.</p>
<p><strong>(1–2 years) "Where do you keep the snapshot, and must it be encrypted?"</strong><br>Model answer: off the node, even off the infrastructure; yes, because it holds every Secret; the decryption key is kept separately. <em>Follow-up:</em> "The cluster already encrypts Secrets — is encrypting the file redundant?" — not redundant: other objects are sensitive too, and the Secret-encryption key must be stored separately, in parallel and available at restore time (not in the same place as the snapshot file), or the Secrets inside the backup are meaningless. <em>Common mistakes:</em> leaving the password next to the encrypted file.</p>
<p><strong>(3+ years) "The backup job has been green for six months. Do you trust it?"</strong><br>Model answer: not yet. Green only says the command exited 0. You need chain checks (revision rising, sensible size), an alert on missing new copies, and regular restore drills — exactly the GitLab 2017 lesson. <em>Follow-up:</em> "After a restore, what is lost and what is not in the snapshot?" — every change after the snapshot; files on the node (PKI, encryption key); PV data (lesson 4.3 and GitOps). <em>Common mistakes:</em> treating an etcd snapshot as a backup of "the whole system".</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Next lesson — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 Restoring etcd</a>: uses the very snapshot file you just took (B2) so you see where resources created after the snapshot go. Then <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4 Maintenance</a> (disk, space) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 Disaster drill</a>.</li>
<li>Previous: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1 etcdctl</a> and Secret encryption in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</li>
<li>General backup foundations: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">deploy-vps 10.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7</a>; scheduling in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">linux-bash 11.2</a>.</li>
<li>To be studied in depth later (in preparation): the distributed-systems course (Raft, etcd in the wild) and cloud-container-security (secrets in etcd).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>bash chay/cka-4-2-snapshot/02-chay-script.sh</code>; point out in the output: which run rotated out an old copy, which was blocked by the "status" gate, and why both good copies remain.</li>
<li>Edit <code>muc-tieu.yaml</code>: add a scenario with a 15-minute RPO, 4 minutes of backup time, tolerating 1 failure; run <code>04-rpo.mjs</code> and note the maximum interval the program computes.</li>
<li>Edit <code>lich-su.json</code>: add a copy whose <code>revision</code> is lower than the previous one; run <code>05-kiem-lich-su.mjs</code> and see which rule fires.</li>
<li>On your VMs do B1–B4 (snapshot, check, install the script, run it once); keep the file for lesson 4.3.</li>
<li>🚀 Challenge: add a rule to <code>05-kiem-lich-su.mjs</code> that warns when REVISION rises too slowly compared to the previous copy (choose your threshold and state why).</li>
</ol><p><strong>Done when:</strong> you can explain why run 4 of the script does not lose a good backup, and on your cluster <code>etcdutl snapshot status</code> prints a four-column table for the file you just took.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">snapshot</span><span class="v">A file holding all etcd data at one point in time.</span></div>
  <div class="kv"><span class="k">revision</span><span class="v">etcd's ever-increasing counter; every write transaction creates a new one.</span></div>
  <div class="kv"><span class="k">etcdutl</span><span class="v">The tool that works directly on files: check (status) and restore.</span></div>
  <div class="kv"><span class="k">RPO (Recovery Point Objective)</span><span class="v">Maximum acceptable data loss, measured in time.</span></div>
  <div class="kv"><span class="k">systemd timer</span><span class="v">A unit that triggers a service on a schedule and can catch up missed runs.</span></div>
  <div class="kv"><span class="k">AES-GCM / age</span><span class="v">Authenticated encryption / a public-key file-encryption tool.</span></div>
  <div class="kv"><span class="k">dead man's switch</span><span class="v">An alert that fires when an "I am alive" signal does NOT arrive on time.</span></div>
  <div class="kv"><span class="k">rotation</span><span class="v">Keep the N newest copies and delete older ones so the disk does not fill.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Take it with <code>etcdctl snapshot save</code> using <code>--endpoints</code> (exactly one endpoint) and the three certificate flags; check it with <code>etcdutl snapshot status</code>.</li>
<li>A snapshot is a consistent image at one revision; it is slightly older than the cluster, and that age gap is what RPO measures.</li>
<li>A snapshot holds every Secret, so compress then encrypt it before it leaves the node, and keep the decryption key separately.</li>
<li>Store it off the node — best off the infrastructure, pulled by another machine; back up PKI, the Secret-encryption key and PV data separately.</li>
<li>Schedule with a systemd timer; include a free-space gate, a check gate, rotation and an alert for missing new copies.</li>
<li>Pick the frequency from RPO: worst-case loss = (f + 1) × interval + time to reach a safe place — and only a restore proves a backup is usable.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page: snapshot save with the three certificate flags, snapshot status with etcdutl, and the advice to encrypt backups.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">The snapshotting section and the integrity-check section (hash, --skip-hash-check) of etcd v3.5.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Periodic backup of one member's data; compaction and defrag (lesson 4.4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Encrypting Secrets in etcd — and why the key must be stored separately from the backup yet be available at restore time.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of database outage of January 31</span><span class="lc-sub">GitLab's own post-incident report: finding and using backups both failed — the lesson "a backup you never restored is not a backup".</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Snapshot etcd</span>
<h2>Bản sao lưu etcd chỉ có giá trị khi nó nhất quán, kiểm được, được mã hoá và nằm ngoài node — chụp một tệp thì dễ, giữ cho nó đáng tin mới là việc</h2>
<p class="lead">Bài 4.1 dạy bạn nói chuyện được với etcd. Bài này dùng đúng kỹ năng đó cho việc quan trọng nhất của người quản trị cụm: chụp một bản <strong>snapshot</strong> (ảnh chụp trạng thái tại một thời điểm), kiểm tra nó, nén và mã hoá, cất ra khỏi node, chạy theo lịch, và chọn <em>bao lâu chụp một lần</em> từ con số RPO. Học xong bạn có một script sao lưu chạy thật, một cặp unit systemd, và biết phân biệt "đã có tệp" với "đã có bản sao lưu".</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-4-2-snapshot/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-4-2-snapshot/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">bài 4.1</a>: <code>etcdctl</code> cần <code>--endpoints</code> và ba tệp <code>--cacert</code>, <code>--cert</code>, <code>--key</code> (TLS hai chiều), lấy từ manifest static pod; ba tệp ấy là "chìa két". Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">bài 1.3</a> bạn đã biết etcd là nguồn sự thật duy nhất của cụm và chỉ ghi được khi còn quorum.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">deploy-vps 10.4</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7</a> (với PostgreSQL): bằng chứng duy nhất của một bản sao lưu là một cú phục hồi, và bản sao lưu phải ra khỏi máy (3-2-1, kéo chứ đừng đẩy, mã hoá bằng age, xoay vòng). Bài này <strong>không</strong> dạy lại các nguyên tắc đó; nó chỉ cho thấy chúng mang hình dạng nào khi thứ cần sao lưu là etcd: lệnh nào, kiểm bằng gì, rủi ro riêng nào (mọi Secret của cụm nằm trong tệp), và tần suất tính từ RPO.</p></div>
<p>Hình dung toà nhà của khoá này: etcd là <strong>sổ cái gốc trong két sắt</strong>. Snapshot là <strong>bản photocopy có đóng dấu giờ</strong> của cả cuốn sổ. Một bản photocopy nằm ngay trong chính két đó thì cháy là cháy cả hai. Muốn nó có tác dụng, bạn phải: photocopy cho đúng (không rách trang), kiểm lại số trang, bỏ vào phong bì niêm phong (mã hoá), rồi mang sang toà nhà khác.</p>

<h3>2. Snapshot là gì, và "nhất quán tại một thời điểm" nghĩa là gì</h3>
<p><strong>Snapshot</strong> của etcd là một tệp chứa toàn bộ khoá–giá trị của cụm tại <em>một thời điểm</em>. Lệnh <code>etcdctl snapshot save</code> không bảo bạn đi chép tệp dữ liệu trong <code>/var/lib/etcd</code>; nó nối vào một thành viên qua mạng (cùng mTLS như bài 4.1) và <strong>yêu cầu thành viên đó phát lại</strong> bản chụp. Đọc mã của thư viện snapshot trong etcd (nhánh <code>main</code>, đọc 10/12/2026) thấy ba điều đáng nhớ: (1) <code>snapshot save</code> đòi <strong>đúng một endpoint</strong> (cụm HA cũng chỉ cần chụp từ một thành viên — xem mục 3) — truyền nhiều endpoint thì báo lỗi <code>snapshot must be requested to one selected node, not multiple …</code>; (2) dữ liệu ghi vào một tệp tạm đuôi <code>.part</code>, đồng bộ xuống đĩa (fsync) rồi mới đổi tên thành tên cuối, nên không có chuyện thấy nửa tệp mang tên thật <em>nếu lệnh chết giữa chừng</em>; (3) trang tài liệu Kubernetes nói tạo snapshot "sẽ không ảnh hưởng hiệu năng của thành viên".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">etcdctl nối mTLS</span><span class="lz-d">Một endpoint, ba tệp chứng chỉ (bài 4.1).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thành viên mở một phép đọc</span><span class="lz-d">Nhìn thấy cơ sở dữ liệu đúng như lúc bắt đầu chụp; ghi mới vẫn chạy tiếp ở bên cạnh.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phát lại qua mạng</span><span class="lz-d">Dữ liệu chảy về máy chạy etcdctl, không đi qua kube-apiserver.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tệp .part → fsync → đổi tên</span><span class="lz-d">Chỉ khi xong hết mới có tệp tên thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bạn kiểm tệp</span><span class="lz-d"><code>etcdutl snapshot status</code> — mục 4.</span></div>
</div>
<p>Vì sao phải "nhất quán"? Hãy xem chuyện chép một tệp đang có người ghi. Chương trình <code>01-nhat-quan.mjs</code> dưới đây là <strong>mô phỏng khái niệm</strong>: hai tài khoản A và B có tổng luôn bằng 2000; mỗi giao dịch chuyển 100 từ A sang B. Cách 1 là "copy tay hai trang trong lúc người khác đang ghi"; cách 2 là đọc ở một revision cố định, đúng tinh thần snapshot của etcd (mỗi giao dịch của etcd tạo một revision mới, và mô hình lưu nhiều phiên bản cho phép đọc lại đúng một revision). Nó bỏ qua đĩa, bbolt và mạng — chỉ giữ ý.</p>
{{SH:bash}}node chay/cka-4-2-snapshot/01-nhat-quan.mjs{{/SH}}
<div class="out">MÔ PHỎNG (không phải etcd thật) — hai cách "chụp" một kho đang có người ghi
Kho: tài khoản A và B, tổng luôn bằng 2000. Mỗi lần chuyển 100 từ A sang B.

Cách 1 — sao chép tệp bằng tay trong lúc đang ghi:
  copy đọc trang A = 1000
  người ghi: A -= 100 (đang giữa chừng)
  người ghi: B += 100 (xong giao dịch)
  copy đọc trang B = 1100
  → bản sao: A=1000 B=1100 tổng=2100  KHÔNG NHẤT QUÁN: trạng thái này chưa từng tồn tại

Cách 2 — đọc ở một revision cố định (ý của snapshot):
  snapshot bắt đầu: khoá vào revision 1
  người ghi: giao dịch chuyển 100 → revision 2
  snapshot đọc A=1000 B=1000 (revision 1) tổng=2000  nhất quán
  (cụm lúc này đã ở revision 2: A=900 B=1100; thay đổi đó KHÔNG có trong snapshot — đó chính là RPO)</div>
<p>Bản copy tay cho tổng 2100: một trạng thái <em>chưa từng tồn tại</em> trong thực tế. Bản snapshot thì dừng đúng ở revision 1 (tổng 2000) và <strong>không</strong> chứa giao dịch ở revision 2. Hai điều rút ra: bản chụp luôn "cũ" hơn cụm một chút — khoảng cũ đó chính là thứ RPO (mục 7) đo; và với etcd nên dùng lệnh snapshot thay vì tự chép tệp. Trang khôi phục của etcd v3.5 có nhắc việc chép tệp <code>member/snap/db</code> như một cách lấy bản sao, nhưng bản như vậy không có hash toàn vẹn nên chỉ khôi phục được với cờ <code>--skip-hash-check</code> (mục "Integrity Checks" của trang đó) — tức là bạn tự bỏ đi một lớp kiểm tra. Bài này dùng <code>snapshot save</code>.</p>

<h3>3. Lệnh chụp, và ba chỗ hay vấp</h3>
<p>Nhớ ba cờ từ bài 4.1 và thêm lệnh con <code>snapshot save</code> cùng đường dẫn tệp. Chạy <strong>trên node control plane</strong>, với <code>etcdctl</code>/<code>etcdutl</code> có mặt trên node (kubeadm <strong>không</strong> cài hai công cụ này; môi trường thi thường có sẵn; trên cụm của bạn thì tải bản etcd cùng nhánh với etcd của cụm — xem B1 bên dưới):</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /var/backups/etcd/etcd-manual.db</code></pre>
<p>Ba chỗ hay vấp:</p>
<ul>
<li><strong>Đường dẫn tệp ra nằm ở đâu?</strong> Nếu bạn chạy <code>kubectl exec … -- etcdctl snapshot save /tmp/x.db</code> thì tệp nằm <em>trong container</em> etcd và mất khi pod tạo lại; còn ghi vào <code>/var/lib/etcd</code> (đã gắn vào container; pod etcd của kubeadm gắn hai hostPath là <code>/var/lib/etcd</code> và <code>/etc/kubernetes/pki/etcd</code>) là bỏ bản sao <em>cùng chỗ</em> với dữ liệu cần bảo vệ. Chạy etcdctl ngay trên node và ghi sang <strong>thư mục thuộc đĩa/phân vùng khác</strong> (ở đây <code>/var/backups/etcd</code>).</li>
<li><strong>Đĩa có đủ chỗ không?</strong> Một lần chụp ghi một tệp cỡ cả cơ sở dữ liệu. Script ở mục 6 kiểm dung lượng trống <em>trước</em> khi chụp.</li>
<li><strong>Phiên bản.</strong> Dùng <code>etcdctl</code> và <code>etcdutl</code> cùng nhánh với etcd của cụm. Trang Kubernetes ghi <code>etcdctl snapshot status</code> (và restore) <em>đã deprecated từ etcd v3.5.x và dự kiến gỡ ở v3.6</em>; còn <code>snapshot save</code> vẫn là lệnh của <code>etcdctl</code>. Vì vậy: <strong>chụp bằng etcdctl, kiểm và khôi phục bằng etcdutl</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chụp xong, ghi cùng đĩa với etcd, rồi tự tin.</strong> Bản snapshot nằm trên đĩa của node control plane: node mất đĩa (hoặc bị xoá) là mất cả sổ cái lẫn bản sao. Tệ hơn, nếu thư mục sao lưu chung phân vùng với <code>/var/lib/etcd</code>, một chuỗi bản sao lưu phình ra có thể làm đĩa đầy và <em>giết chính etcd</em> (etcd khó chịu khi đĩa nghẽn — bài 4.4). Cách tránh: thư mục sao lưu ở phân vùng riêng, kiểm dung lượng trống trước khi chụp, xoay vòng, và bản quan trọng nhất phải sang máy khác (mục 5).</p></div>
<p><strong>Cụm nhiều control plane (HA, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>).</strong> Mọi thành viên etcd nhân bản cùng một dữ liệu (Raft), nên chụp từ <strong>một</strong> thành viên là đủ — không cần chụp từng node. Ba hệ quả: (1) <code>--endpoints</code> trỏ vào <em>một</em> thành viên khoẻ — thường là <code>https://127.0.0.1:2379</code> của chính node bạn đang đứng — chứ không liệt kê cả ba; (2) về dữ liệu, chạy timer ở một node là đủ, nhưng node đó chết thì lịch chết theo: hoặc cài timer ở cả ba node nhưng lệch giờ nhau (ví dụ node 1 phút 00/30, node 2 phút 10/40, node 3 phút 20/50) và chấp nhận có nhiều bản hơn mức cần, hoặc ghi rõ trong runbook node nào giữ lịch và ai chuyển nó đi khi node đó hỏng; (3) đừng chụp từ thành viên đang báo lỗi hay tụt sau — bản chụp chỉ tốt bằng thành viên bạn hỏi.</p>
<p>Cái gì nằm trong snapshot và cái gì không? Điều này quyết định bạn còn phải sao lưu gì thêm:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">CÓ trong snapshot</span><span class="lz-v">Mọi đối tượng API: Deployment, Service, ConfigMap, <strong>Secret</strong>, RBAC, CRD và các đối tượng của chúng, trạng thái Node…</span></div>
  <div class="lz-layer"><span class="lz-k">KHÔNG — tệp trên node</span><span class="lz-v"><code>/etc/kubernetes/pki</code> (CA và khoá), <code>/etc/kubernetes/manifests</code>, <code>*.conf</code>, tệp cấu hình mã hoá Secret. Phải sao lưu riêng; mất CA thì cụm khôi phục xong cũng không ai tin ai.</span></div>
  <div class="lz-layer"><span class="lz-k">KHÔNG — dữ liệu ứng dụng</span><span class="lz-v">Nội dung ổ đĩa của PersistentVolume (ví dụ cơ sở dữ liệu PostgreSQL chạy trong cụm): có bản sao lưu riêng (pg_dump/WAL — <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">postgresql 15.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">KHÔNG — thứ dựng lại được</span><span class="lz-v">Ảnh container (nằm ở registry), manifest đã nằm trong Git — nếu bạn làm đúng, nhiều thứ tạo lại bằng <code>kubectl apply</code>.</span></div>
</div>

<h3>4. Kiểm tra snapshot vừa chụp — và nó chưa chứng minh điều gì</h3>
<p>Lệnh kiểm theo trang Kubernetes (đọc 10/12/2026) là <code>etcdutl --write-out=table snapshot status &lt;tệp&gt;</code>. Bảng có bốn cột: <code>HASH</code> (dấu vân tay nội dung), <code>REVISION</code> (revision tại lúc chụp), <code>TOTAL KEYS</code> (số khoá) và <code>TOTAL SIZE</code> (kích thước dữ liệu).</p>
<pre><code class="language-bash">sudo etcdutl --write-out=table snapshot status /var/backups/etcd/etcd-manual.db</code></pre>
<p>Đọc mã thư viện snapshot của etcd thấy tệp hợp lệ có thêm một mẩu checksum (cỡ SHA-256, 32 byte) ở cuối, và trang Disaster recovery của etcd v3.5 có mục "Integrity Checks" cho việc khôi phục. Tôi chưa kiểm từng trường hợp hỏng để khẳng định status bắt được mọi kiểu hỏng, nên hãy coi nó là một <strong>cổng rẻ</strong>, không phải bằng chứng: script ở mục 6 đặt nó làm cổng — không qua cổng thì không đi tiếp, và bản sao lưu tốt cũ không bị xoá để nhường chỗ. (Trong demo của bài, etcdutl là bản <em>giả</em> chỉ đọc dòng đầu tệp.)</p>
<p>Nhưng status <strong>không</strong> chứng minh bạn khôi phục được. Nó không dựng lại một cụm. Bằng chứng duy nhất vẫn là một cú khôi phục — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> làm, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a> diễn tập. Giữa các lần diễn tập, bạn canh <em>chuỗi</em> bản sao lưu bằng các luật rẻ tiền: chương trình <code>05-kiem-lich-su.mjs</code> đọc một tệp dữ liệu <strong>mẫu do bài tự viết</strong> (không đo từ etcd thật) và áp bốn luật: có lỗ thủng trong lịch không, REVISION có giảm không (revision của một cụm chỉ tăng — giảm nghĩa là bạn đang chụp từ nguồn khác), số khoá/dung lượng có rớt đột ngột không, và bản mới nhất có quá cũ không. Ngưỡng 50% trong chương trình là <em>lựa chọn của bài</em>, không phải chuẩn của etcd.</p>
{{SH:bash}}node chay/cka-4-2-snapshot/05-kiem-lich-su.mjs{{/SH}}
<div class="out">Kiểm chuỗi bản sao lưu (dữ liệu mẫu), chu kỳ mong đợi 30 phút, bây giờ 2026-12-10T06:10:00Z
etcd-0000.db rev=91000 khoá=1500 byte=4800000 ok
etcd-0030.db rev=91400 khoá=1510 byte=4850000 ok
etcd-0100.db rev=91800 khoá=1512 byte=4880000 ok
etcd-0200.db rev=91200 khoá=1512 byte=4900000 ⚠
   - THỦNG LỖ: cách bản trước 60 phút (&gt; 1,5 × chu kỳ)
   - REVISION GIẢM (91800 → 91200): chụp từ nguồn khác hoặc thành viên tụt hậu?
etcd-0230.db rev=92100 khoá=40 byte=400000 ⚠
   - SỐ KHOÁ RỚT 1512 → 40
   - DUNG LƯỢNG RỚT 4900000 → 400000
bản mới nhất 40 phút tuổi → tươi
tổng cảnh báo: 4</div>

<h3>5. Mã hoá và cất ngoài cụm</h3>
<p>Snapshot chứa <strong>mọi Secret của cụm</strong>: mật khẩu cơ sở dữ liệu, token của ServiceAccount, khoá TLS. Mặc định Secret trong etcd chưa được mã hoá (bài 4.1 đã cho bạn thấy mật khẩu đọc được nguyên văn), nên tệp snapshot thô là một kho mật khẩu. Trang Kubernetes dặn thẳng: <em>"In order to keep the sensitive Kubernetes data safe, encrypt the snapshot files."</em> Dù cụm đã bật mã hoá Secret khi lưu (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) thì bạn vẫn nên mã hoá tệp: nhiều đối tượng khác cũng nhạy cảm, và khoá mã hoá Secret là thứ phải được cất <strong>riêng</strong>, song song và có sẵn khi khôi phục — không nằm cùng chỗ với tệp snapshot (mất khoá = Secret trong bản sao lưu thành chữ vô nghĩa).</p>
<p>Chương trình <code>03-ma-hoa.mjs</code> chạy <strong>thật</strong> (node:crypto, AES-256-GCM) trên một tệp <strong>giả lập</strong> có một "mật khẩu" nhét sẵn, để bạn thấy ba điều: nén trước rồi mã hoá, bản mã hoá không còn lộ chữ, và GCM phát hiện việc sửa tệp.</p>
{{SH:bash}}node chay/cka-4-2-snapshot/03-ma-hoa.mjs{{/SH}}
<div class="out">Tệp giả lập (không phải snapshot etcd thật), đo trên máy soạn macOS arm64, Node v26.8.1
byte gốc                 : 139754
sha256 (16 ký tự đầu)    : 6ad49ecf8cbc54ba
tìm "Mat-khau-thu-nghiem" trong bản gốc, vị trí byte: 139734

Thứ tự nén/mã hoá:
  nén rồi mã hoá  : 25555 byte
  mã hoá rồi nén  : 139833 byte  (dữ liệu đã mã hoá trông như ngẫu nhiên nên không nén được)

Sau khi mã hoá:
  tìm mật khẩu trong bản mã hoá: -1 (-1 = không thấy)
  giải mã đúng khoá, khớp bản gốc: true
  sửa 1 bit → giải mã thất bại: Unsupported state or unable to authenticate data
  sai khoá  → giải mã thất bại: Unsupported state or unable to authenticate data</div>
<ul>
<li><strong>Nén trước, mã hoá sau</strong>: dữ liệu đã mã hoá trông như ngẫu nhiên nên không nén được (dòng "mã hoá rồi nén" lớn hơn nhiều). Con số cụ thể là của tệp giả này; tệp snapshot thật sẽ khác.</li>
<li><strong>Mã hoá có xác thực</strong> (GCM) không chỉ giấu nội dung mà còn báo nếu tệp bị sửa hoặc khoá sai — cả hai cho cùng một lỗi. Script ở mục 6 dùng <code>openssl enc</code> (có mặt ở mọi nơi nên chạy được trong bài) và phải bù bằng một tệp checksum; <code>openssl enc</code> với AES-CBC <em>không</em> tự xác thực.</li>
<li><strong>Khoá nên là khoá công khai</strong>. Với <code>age</code> (đã học ở deploy-vps 10.7) bạn chỉ đặt <em>khoá công khai</em> lên node; khoá riêng nằm ở máy quản trị, nên kẻ chiếm node cũng không giải mã được các bản sao lưu cũ. Script bài này dùng một tệp mật khẩu trên node cho đơn giản — kẻ chiếm node đọc được nó. Đó là điểm yếu bạn nên sửa ở môi trường thật.</li>
</ul>
<pre><code class="language-bash">age-keygen -o etcd-backup.key          # run on the admin machine, NOT on the node
# prints a "Public key: age1..." line - only this public key goes to the node
age -r age1PUBLIC-KEY-HERE -o etcd-20261210.db.gz.age etcd-20261210.db.gz
age -d -i etcd-backup.key -o etcd-20261210.db.gz etcd-20261210.db.gz.age</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có <code>age</code>) — trên máy bạn, cần thấy:</strong> <code>age-keygen</code> in một dòng "Public key: age1…"; lệnh <code>age -r</code> tạo tệp <code>.age</code> không còn đọc được bằng <code>grep</code>; lệnh <code>age -d</code> trả lại đúng tệp gốc. <strong>Đạt khi</strong> <code>cmp</code> giữa tệp gốc và tệp giải mã không báo khác biệt.</p></div>
<p>Cất ở đâu? Ba lớp, càng xa node càng tốt:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 — trên node</span><span class="lz-v">Vài bản gần nhất ở phân vùng riêng, để khôi phục nhanh khi chỉ hỏng etcd.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — máy khác trong cùng hạ tầng</span><span class="lz-v">Máy quản trị/máy backup <strong>kéo</strong> bản mới về (scp/rsync). Node không giữ thông tin đăng nhập vào máy này.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 — ngoài hạ tầng</span><span class="lz-v">Kho đối tượng ở nhà cung cấp khác (kiểu S3/R2) với quyền hạn hẹp; bật cơ chế chống xoá/ghi đè mà nhà cung cấp cho (kiểm tài liệu của họ). Khoá giải mã KHÔNG nằm cùng chỗ.</span></div>
</div>
<p>Script ở mục 6 có một móc <code>UPLOAD_CMD</code> để gắn bước đưa lên lớp 3. Ví dụ (<strong>không chạy trong bài</strong> — cần rclone và một remote đã cấu hình):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# upload.sh — example UPLOAD_CMD (not run in the lesson; needs rclone with a remote named r2-etcd)
set -euo pipefail
for f in "$@"; do rclone copyto "$f" "r2-etcd:labflow-etcd-backup/$(basename "$f")"; done</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mật khẩu giải mã nằm cạnh bản sao lưu.</strong> Tệp <code>.pass</code> để cạnh các tệp <code>.enc</code> trong cùng thư mục, cùng kho đối tượng, thì mã hoá chỉ là cái khoá dán chìa lên cửa. Và ngược lại: chỉ có bản sao lưu mà mất khoá thì bạn có một khối byte vô dụng. Khoá giải mã (và khoá mã hoá Secret của cụm, nếu bật) cần một nơi cất riêng, có người thứ hai biết, và <em>được thử giải mã trong diễn tập</em>.</p></div>

<h3>6. Chạy theo lịch: một script, một timer</h3>
<p>Có ba cách để lịch chạy. Bảng dưới cho thấy vì sao bài chọn cách đầu:</p>
<table><thead><tr><th>Cách</th><th>Ưu</th><th>Nhược</th></tr></thead><tbody>
<tr><td><strong>systemd timer</strong> trên node control plane</td><td>Chạy cả khi API server chết; <code>Persistent=true</code> bù lần lỡ; log trong journal (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">linux-bash 11.2</a>)</td><td>Phải cài lên từng node control plane; cấu hình nằm ngoài Git nếu không có công cụ quản lý máy</td></tr>
<tr><td><strong>cron</strong> trên node</td><td>Đơn giản, quen thuộc</td><td>Không bù lần lỡ; lỗi dễ bị nuốt mất nếu không ghi log</td></tr>
<tr><td><strong>CronJob của Kubernetes</strong></td><td>Cấu hình nằm trong cụm/Git; hợp với GitOps</td><td>Việc bảo vệ cụm lại chạy <em>bên trong</em> cụm: cụm chết thì không có sao lưu và không ai biết; cần ảnh có sẵn etcdctl, hostPath và quyền đọc khoá của node. Nên làm được nhưng làm cẩn thận</td></tr>
</tbody></table>
<p>Đây là script của bài (chạy được trên Linux thật; trên máy soạn nó chạy với etcdctl/etcdutl <strong>giả</strong>). Đọc từ trên xuống: kiểm dung lượng → chụp → kiểm → nén + mã hoá → checksum → đưa vào thư mục đích → (tuỳ chọn) tải lên → xoay vòng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# etcd-backup.sh — chụp snapshot etcd, kiểm, nén, mã hoá, ghi checksum, cất, xoay vòng.
# Mọi cấu hình đi qua biến môi trường (có mặc định cho node kubeadm).
set -euo pipefail
umask 077

: "&#36;{ETCD_ENDPOINT:=https://127.0.0.1:2379}"
: "&#36;{ETCD_CACERT:=/etc/kubernetes/pki/etcd/ca.crt}"
: "&#36;{ETCD_CERT:=/etc/kubernetes/pki/etcd/server.crt}"
: "&#36;{ETCD_KEY:=/etc/kubernetes/pki/etcd/server.key}"
: "&#36;{BACKUP_DIR:=/var/backups/etcd}"      # nên là đĩa/phân vùng KHÁC với /var/lib/etcd
: "&#36;{PASS_FILE:=/root/.etcd-backup.pass}"  # chỉ root đọc; KHÔNG để cạnh bản sao lưu
: "&#36;{KEEP:=48}"                            # số bản giữ lại trên node
: "&#36;{MIN_FREE_MB:=1024}"                   # dưới mức này thì không chụp
: "&#36;{NOW:=$(date -u +%Y%m%dT%H%M%SZ)}"

WORK="$BACKUP_DIR/.work"
mkdir -p "$BACKUP_DIR" "$WORK"
trap 'rm -rf "$WORK"' EXIT                 # bản chưa mã hoá không được nằm lại

sha() { if command -v sha256sum &gt;/dev/null 2&gt;&amp;1; then sha256sum "$1"; else shasum -a 256 "$1"; fi; }

free_mb=$(df -Pm "$BACKUP_DIR" | awk 'NR==2{print $4}')
if [ "$free_mb" -lt "$MIN_FREE_MB" ]; then
  echo "LỖI: chỉ còn &#36;{free_mb} MB trống ở $BACKUP_DIR (&lt; &#36;{MIN_FREE_MB}) — không chụp" &gt;&amp;2; exit 2
fi

RAW="$WORK/etcd-$NOW.db"
echo "1/6 chụp snapshot -&gt; $RAW"
etcdctl --endpoints="$ETCD_ENDPOINT" --cacert="$ETCD_CACERT" --cert="$ETCD_CERT" --key="$ETCD_KEY" snapshot save "$RAW"

echo "2/6 kiểm tệp vừa chụp (etcdutl snapshot status)"
[ -s "$RAW" ] || { echo "LỖI: tệp rỗng" &gt;&amp;2; exit 3; }
etcdutl snapshot status "$RAW" --write-out=table

echo "3/6 nén rồi mã hoá (nén TRƯỚC, vì dữ liệu đã mã hoá không nén được nữa)"
gzip -9 -c "$RAW" &gt; "$RAW.gz"
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass "file:$PASS_FILE" -in "$RAW.gz" -out "$RAW.gz.enc"

echo "4/6 ghi checksum của tệp ĐÃ mã hoá"
( cd "$WORK" &amp;&amp; sha "etcd-$NOW.db.gz.enc" &gt; "etcd-$NOW.db.gz.enc.sha256" )

echo "5/6 đưa vào $BACKUP_DIR (mv cùng hệ tệp = nguyên tử)"
mv "$RAW.gz.enc" "$RAW.gz.enc.sha256" "$BACKUP_DIR/"
if [ -n "&#36;{UPLOAD_CMD:-}" ]; then
  "$UPLOAD_CMD" "$BACKUP_DIR/etcd-$NOW.db.gz.enc" "$BACKUP_DIR/etcd-$NOW.db.gz.enc.sha256"
fi

echo "6/6 xoay vòng: giữ $KEEP bản mới nhất"
ls -1 "$BACKUP_DIR"/etcd-*.db.gz.enc 2&gt;/dev/null | sort -r | tail -n +"$((KEEP + 1))" | while read -r f; do
  echo "   xoá $(basename "$f")"; rm -f "$f" "$f.sha256"
done
[ -n "&#36;{PING_URL:-}" ] &amp;&amp; curl -fsS -m 10 -o /dev/null "$PING_URL"
echo "XONG etcd-$NOW"</code></pre>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0</span><span class="lz-t">Cổng dung lượng</span><span class="lz-d">Còn dưới MIN_FREE_MB thì dừng, không chụp.</span></div>
  <div class="lz-step"><span class="lz-k">1–2</span><span class="lz-t">Chụp + kiểm</span><span class="lz-d">Ghi vào thư mục tạm; status lỗi thì thoát, set -e chặn mọi bước sau.</span></div>
  <div class="lz-step"><span class="lz-k">3–4</span><span class="lz-t">Nén → mã hoá → checksum</span><span class="lz-d">Bản thô bị xoá khi script thoát (trap).</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">mv vào thư mục đích</span><span class="lz-d">Cùng hệ tệp nên việc đổi chỗ là một bước; người đọc không thấy nửa tệp.</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Xoay vòng</span><span class="lz-d">Chỉ chạy khi mọi bước trước thành công — bản tốt cũ không bị xoá vì bản mới hỏng.</span></div>
</div>
<div class="callout warn"><p><strong>Mặt trái của "chỉ xoay vòng khi mọi bước thành công".</strong> Nếu <code>UPLOAD_CMD</code> thất bại thì <code>set -e</code> thoát <em>trước</em> bước 6: bản mới đã nằm trong thư mục đích nhưng bước xoá bản cũ không bao giờ chạy. Upload hỏng nhiều ngày thì các tệp <code>etcd-*.db.gz.enc</code> trên node chỉ tăng chứ không giảm — đĩa node đầy dần mà không ai được báo (và vì chưa có bản nào ra ngoài node, RPO thực cũng đang tệ đi). Hai thứ bắt được chuyện này: <strong>cổng dung lượng</strong> (<code>MIN_FREE_MB</code>, bước 0 — cuối cùng nó dừng việc chụp, nên nó phải đi kèm cảnh báo chứ không phải lặng lẽ dừng) và <strong>cảnh báo thiếu tin</strong> (<code>PING_URL</code> chỉ được gọi ở cuối script, nên script thoát sớm vì upload hỏng là lần ping bị bỏ lỡ, và dead man's switch reo ngay từ lần hỏng đầu tiên).</p></div>
<p>Chạy thử trên máy soạn: năm lần chạy với <code>etcdctl</code>/<code>etcdutl</code> <strong>giả</strong> (hai tệp nằm trong <code>gia/</code>, in dòng <code>STUB</code>; chúng không nói chuyện với etcd nào). Phần được kiểm là thật: bash, gzip, openssl, checksum, quyền tệp, xoay vòng (<code>KEEP=2</code> cho dễ thấy) và hai tình huống hỏng.</p>
{{SH:bash}}bash chay/cka-4-2-snapshot/02-chay-script.sh{{/SH}}
<div class="out">=== lần 1: bình thường
1/6 chụp snapshot -&gt; tmp/etcd-backup-4-2/bk/.work/etcd-20261210T020000Z.db
STUB etcdctl: ghi tmp/etcd-backup-4-2/bk/.work/etcd-20261210T020000Z.db (216075 byte)
2/6 kiểm tệp vừa chụp (etcdutl snapshot status)
STUB etcdutl: tệp hợp lệ (4002 dòng)
3/6 nén rồi mã hoá (nén TRƯỚC, vì dữ liệu đã mã hoá không nén được nữa)
4/6 ghi checksum của tệp ĐÃ mã hoá
5/6 đưa vào tmp/etcd-backup-4-2/bk (mv cùng hệ tệp = nguyên tử)
6/6 xoay vòng: giữ 2 bản mới nhất
XONG etcd-20261210T020000Z

=== lần 2 (chỉ in 2 dòng cuối; các dòng 1/6–5/6 giống lần 1; mới có 2 bản nên chưa xoá gì)
6/6 xoay vòng: giữ 2 bản mới nhất
XONG etcd-20261210T023000Z

=== lần 3 (KEEP=2 nên bản cũ nhất bị xoá; chỉ in 4 dòng cuối, các dòng 1/6–4/6 giống lần 1)
5/6 đưa vào tmp/etcd-backup-4-2/bk (mv cùng hệ tệp = nguyên tử)
6/6 xoay vòng: giữ 2 bản mới nhất
   xoá etcd-20261210T020000Z.db.gz.enc
XONG etcd-20261210T030000Z

=== lần 4: tệp chụp hỏng (STUB_FAIL=cut) — kiểm phải chặn
1/6 chụp snapshot -&gt; tmp/etcd-backup-4-2/bk/.work/etcd-20261210T033000Z.db
STUB etcdctl: ghi tmp/etcd-backup-4-2/bk/.work/etcd-20261210T033000Z.db (989 byte)
2/6 kiểm tệp vừa chụp (etcdutl snapshot status)
STUB etcdutl: tệp hỏng
mã thoát: 1

=== lần 5: đĩa gần đầy (MIN_FREE_MB rất lớn)
LỖI: chỉ còn 151949 MB trống ở tmp/etcd-backup-4-2/bk (&lt; 999999999) — không chụp
mã thoát: 2

=== kết quả trong BACKUP_DIR (quyền, byte, tên) — vẫn còn 2 bản tốt, không có tệp .work
-rw-------@ 20352 etcd-20261210T023000Z.db.gz.enc
-rw-------@ 98 etcd-20261210T023000Z.db.gz.enc.sha256
-rw-------@ 20352 etcd-20261210T030000Z.db.gz.enc
-rw-------@ 98 etcd-20261210T030000Z.db.gz.enc.sha256

=== kiểm checksum rồi giải mã thử bản mới nhất
etcd-20261210T030000Z.db.gz.enc: OK
FAKE-SNAPSHOT-HEADER

=== tìm mật khẩu thử trong tệp đã mã hoá:
etcd-20261210T023000Z.db.gz.enc:0
etcd-20261210T030000Z.db.gz.enc:0</div>
<p>Đọc kết quả: lần 2 và lần 3 chỉ in vài dòng cuối (lần 2 in 2 dòng, lần 3 in 4 dòng; các dòng lược đi trùng lần 1, bỏ cho bài khỏi dài; script <em>không</em> lỗi ở lần 2 — nó chỉ chưa phải xoá gì vì mới có hai bản, đúng với <code>KEEP=2</code>); lần 3 xoá bản cũ nhất (xoay vòng); lần 4 tệp chụp bị hỏng nên status chặn lại — script thoát với mã 1, <strong>hai bản tốt vẫn còn</strong> và thư mục tạm <code>.work</code> không còn; lần 5 cổng dung lượng chặn (dòng "chỉ còn … MB" là dung lượng trống của máy soạn lúc chạy; máy bạn sẽ khác). Các tệp có quyền <code>-rw-------</code> nhờ <code>umask 077</code> (dấu <code>@</code> sau quyền là thuộc tính mở rộng của macOS, trên Linux sẽ không có). Giải mã ra đúng dòng đầu của tệp giả, và tìm chữ "mật khẩu" trong tệp mã hoá cho kết quả 0.</p>
<p>Cặp unit systemd (đọc tĩnh bằng <code>06-kiem-timer.mjs</code>, vì máy soạn là macOS không có systemd):</p>
<pre><code class="language-text">[Unit]
Description=Chup snapshot etcd, ma hoa va cat ra ngoai node
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/etcd-backup.sh
Environment=BACKUP_DIR=/var/backups/etcd
Environment=PASS_FILE=/root/.etcd-backup.pass
Nice=10
IOSchedulingClass=idle</code></pre>
<pre><code class="language-text">[Unit]
Description=Chay etcd-snapshot.service moi 30 phut

[Timer]
OnCalendar=*:0/30
Persistent=true
RandomizedDelaySec=60
Unit=etcd-snapshot.service

[Install]
WantedBy=timers.target</code></pre>
{{SH:bash}}node chay/cka-4-2-snapshot/06-kiem-timer.mjs{{/SH}}
<div class="out">ok  service là Type=oneshot (chạy xong là thoát)
ok  timer trỏ đúng service: Unit=etcd-snapshot.service
ok  Persistent=true (bù lần lỡ khi máy tắt)
ok  có [Install] WantedBy=timers.target
ok  service KHÔNG có mục [Install] (timer mới là thứ được enable)
OnCalendar = *:0/30 (phút 0 và 30 của mọi giờ)</div>
<p><code>OnCalendar=*:0/30</code> là cú pháp lịch của systemd: mọi giờ, các phút 0 và 30; bạn tự kiểm bằng <code>systemd-analyze calendar</code> trên máy ảo (B5). <code>RandomizedDelaySec=60</code> cộng thêm một độ trễ ngẫu nhiên 0–60 giây vào mỗi lần kích hoạt (để nhiều máy không dồn vào cùng một giây), nên cột NEXT của <code>list-timers</code> chỉ <strong>gần</strong> mốc phút 00/30, lệch tối đa ~1 phút; <code>systemd-analyze calendar</code> thì chỉ in mốc tròn, không tính độ trễ này. <code>Type=oneshot</code> để systemd hiểu "xong là xong"; <code>Persistent=true</code> bù lần lỡ nếu máy tắt đúng giờ hẹn. Timer mới là thứ bạn <code>enable</code>.</p>
<p>Cuối cùng, <strong>lịch chạy mà không ai canh là lịch sẽ chết âm thầm</strong>. Script có dòng tuỳ chọn <code>PING_URL</code>: sau khi xong, nó gọi một địa chỉ "tôi còn sống"; dịch vụ ở đầu kia cảnh báo khi <em>không</em> nhận được cuộc gọi đúng hạn (kiểu "dead man's switch" — công tắc người chết). Chuông phải reo vì thiếu tin, không phải vì có lỗi.</p>

<h3>7. Tần suất theo RPO</h3>
<p><strong>RPO</strong> (Recovery Point Objective — mức mất dữ liệu tối đa chấp nhận được, tính bằng thời gian) là câu hỏi của người dùng nghiệp vụ: "nếu cụm cháy, được phép mất tối đa bao nhiêu phút việc đã làm?". Tần suất chụp không do người quản trị thích mà do con số đó quyết định.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0</span><span class="lz-t">Chụp bản N</span><span class="lz-d">Dữ liệu từ lúc này trở về trước có trong bản N.</span></div>
  <div class="lz-step"><span class="lz-k">t = d</span><span class="lz-t">Bản N ra tới ngoài node</span><span class="lz-d">d = thời gian <strong>tính từ lúc bắt đầu chụp bản N</strong> đến lúc nó nằm ngoài node (chụp + nén + mã hoá + tải lên). Trước mốc này, bản N chưa cứu được bạn khi mất cả node.</span></div>
  <div class="lz-step"><span class="lz-k">t = T</span><span class="lz-t">Chụp bản N+1</span><span class="lz-d">T = chu kỳ.</span></div>
  <div class="lz-step"><span class="lz-k">t ≈ T + d</span><span class="lz-t">Thảm hoạ, ngay trước khi bản N+1 xong</span><span class="lz-d">Bản N+1 bắt đầu chụp ở t = T nhưng chỉ ra tới ngoài node ở t = T + d; thảm hoạ rơi ngay trước mốc đó thì bản mới nhất còn lại là N → mất khoảng T + d.</span></div>
</div>
<p>Từ hình: <strong>mất xấu nhất = chu kỳ + thời gian để bản sao lưu ra tới chỗ an toàn</strong>. Nếu bạn muốn chịu được <em>f</em> lần chạy hỏng liên tiếp (đĩa đầy, mạng đứt, lỗi chứng chỉ) thì mất xấu nhất = (f + 1) × chu kỳ + d. (Timer ở mục 6 còn cộng tới 60 giây trễ ngẫu nhiên vào chu kỳ; muốn chặt thì cộng thêm vào d.) Chương trình <code>04-rpo.mjs</code> tính điều này từ <code>muc-tieu.yaml</code> (đọc bằng js-yaml); mọi con số trong tệp YAML là <strong>giả định của bài</strong> — thay bằng số của bạn:</p>
{{SH:bash}}node chay/cka-4-2-snapshot/04-rpo.mjs{{/SH}}
<div class="out">Công thức: mất xấu nhất = (số lần hỏng chịu được + 1) × chu kỳ + thời gian sao lưu xong ra ngoài
Giả định trong muc-tieu.yaml là của bài — hãy tự tính lại với số của bạn.

[cum-lab-hoc-tap]
  RPO yêu cầu 1440 phút; chu kỳ 1440 phút; sao lưu xong sau 15 phút; chịu 0 lần hỏng liên tiếp
  mất xấu nhất = 1455 phút → KHÔNG ĐẠT; chu kỳ tối đa để đạt = 1425 phút
  1 bản/ngày × 14 ngày × 50 MB = 700 MB lưu trữ (≈ 0.7 GB)
[cum-noi-bo-cong-ty]
  RPO yêu cầu 60 phút; chu kỳ 30 phút; sao lưu xong sau 5 phút; chịu 0 lần hỏng liên tiếp
  mất xấu nhất = 35 phút → ĐẠT; chu kỳ tối đa để đạt = 55 phút
  48 bản/ngày × 14 ngày × 200 MB = 134400 MB lưu trữ (≈ 131.3 GB)
[cum-noi-bo-chiu-1-lan-hong]
  RPO yêu cầu 60 phút; chu kỳ 30 phút; sao lưu xong sau 5 phút; chịu 1 lần hỏng liên tiếp
  mất xấu nhất = 65 phút → KHÔNG ĐẠT; chu kỳ tối đa để đạt = 27 phút
  48 bản/ngày × 14 ngày × 200 MB = 134400 MB lưu trữ (≈ 131.3 GB)</div>
<ul>
<li>Cụm học tập chụp mỗi ngày với RPO một ngày vẫn <strong>không đạt</strong>, vì quên cộng thời gian tải lên: 1455 &gt; 1440. Chu kỳ phải ngắn hơn một chút. (Lưu ý d = 15 phút tính từ lúc <em>bắt đầu</em> chụp bản N đến lúc bản N nằm ngoài node, không phải thời gian chờ giữa hai bản: bản N+1 bắt đầu sau 1440 phút nhưng chỉ an toàn ở phút 1455 tính từ bản N.)</li>
<li>Cụm nội bộ 30 phút/bản đạt RPO 60 phút, nhưng nếu một lần chụp hỏng thì <strong>không còn đạt</strong> (65 phút). Muốn chịu một lần hỏng thì chu kỳ tối đa là 27 phút — hoặc nới RPO, hoặc canh chuỗi (mục 4 và <code>PING_URL</code>) để lần hỏng được sửa trước kỳ sau.</li>
<li>Dung lượng lưu trữ = số bản/ngày × số ngày giữ × dung lượng một bản. Chụp dày gấp đôi thì tốn gấp đôi chỗ. Hãy lấy dung lượng một bản từ <code>TOTAL SIZE</code> của chính cụm bạn thay cho giả định 50/200 MB.</li>
</ul>
<p>Hai ý nữa khi chọn RPO: (1) snapshot là <em>ảnh rời rạc</em>; khác với PostgreSQL có thể lưu liên tục nhật ký WAL để khôi phục tới một thời điểm bất kỳ (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">postgresql 15.2</a>), với etcd bạn chỉ quay về <em>đúng các mốc đã chụp</em>; (2) nếu mọi manifest đều nằm trong Git và được áp lại bằng một lệnh, thứ bạn thật sự mất khi quay về snapshot cũ có thể rất ít — nên RPO của <em>etcd</em> có thể lỏng hơn RPO của <em>dữ liệu ứng dụng</em>. Đừng dùng lý do này để bỏ lịch chụp; hãy dùng nó để chọn con số có lý.</p>

<h3>8. Chạy thử từng bước</h3>
<p><strong>Phần A — chạy trên máy soạn</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0 — máy bạn sẽ khác; người học cần bash, gzip, openssl và Node 22+; chạy từ thư mục gốc dự án):</p>
<pre><code class="language-bash">bash chay/cka-4-2-snapshot/02-chay-script.sh
node chay/cka-4-2-snapshot/01-nhat-quan.mjs
node chay/cka-4-2-snapshot/03-ma-hoa.mjs
node chay/cka-4-2-snapshot/04-rpo.mjs
node chay/cka-4-2-snapshot/05-kiem-lich-su.mjs
node chay/cka-4-2-snapshot/06-kiem-timer.mjs</code></pre>
<table><thead><tr><th>Bước</th><th>Thấy gì</th><th>Loại</th></tr></thead><tbody>
<tr><td>A1 <code>02-chay-script.sh</code></td><td>Năm lần chạy script: bình thường, xoay vòng, tệp hỏng, thiếu chỗ; giải mã thử (lần 2 và 3 chỉ in vài dòng cuối cho gọn — các dòng đầu giống lần 1)</td><td>chạy thật (bash/openssl/gzip) với etcd giả</td></tr>
<tr><td>A2 <code>01-nhat-quan.mjs</code></td><td>Copy tay vs đọc ở một revision</td><td>mô phỏng khái niệm</td></tr>
<tr><td>A3 <code>03-ma-hoa.mjs</code></td><td>Nén/mã hoá, sửa 1 bit, sai khoá</td><td>chạy thật (node:crypto) trên tệp giả</td></tr>
<tr><td>A4 <code>04-rpo.mjs</code></td><td>RPO xấu nhất, dung lượng</td><td>tính toán từ giả định</td></tr>
<tr><td>A5 <code>05-kiem-lich-su.mjs</code></td><td>Bốn luật kiểm chuỗi bản sao lưu</td><td>dữ liệu mẫu + luật của bài</td></tr>
<tr><td>A6 <code>06-kiem-timer.mjs</code></td><td>Kiểm hai tệp unit</td><td>đọc tĩnh</td></tr>
</tbody></table>
<p><strong>Phần B — lệnh cho máy ảo kubeadm của bạn</strong> (3 máy dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; làm trên node control plane, đường dẫn theo cụm kubeadm mặc định). Các lệnh <strong>chưa chạy trong bài</strong>; mỗi khối có "cần thấy" và "Đạt khi".</p>
<h4>B1. Công cụ và đường dẫn</h4>
<pre><code class="language-bash">etcdctl version
etcdutl version
kubectl -n kube-system get pod -l component=etcd -o jsonpath='{.items[0].spec.containers[0].image}{"&#92;n"}'
sudo grep -E -- '--(trusted-ca-file|cert-file|key-file|data-dir)=' /etc/kubernetes/manifests/etcd.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo kubeadm của bạn, cần thấy:</strong> <code>etcdctl version</code> và <code>etcdutl version</code> in phiên bản; lệnh <code>kubectl … jsonpath</code> in tên ảnh etcd (có phiên bản ở cuối tên) để bạn chọn bản etcdctl cùng nhánh; lệnh grep in bốn dòng cờ, trong đó <code>--data-dir=/var/lib/etcd</code> và ba đường dẫn chứng chỉ khớp với ba cờ ở mục 3. kubeadm không cài sẵn etcdctl/etcdutl, nên nếu node chưa có, tải bản phát hành etcd (kiểm trang phát hành chính thức của etcd) và đặt hai tệp vào <code>/usr/local/bin</code>. <strong>Đạt khi</strong> cả hai công cụ chạy và bạn chép được bốn đường dẫn.</p></div>
<h4>B2. Chụp thủ công, kèm hai "dấu mốc"</h4>
<pre><code class="language-bash">kubectl create configmap truoc-snapshot --from-literal=moc=truoc
sudo mkdir -p /var/backups/etcd
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /var/backups/etcd/etcd-manual.db
kubectl create configmap sau-snapshot --from-literal=moc=sau
sudo ls -l /var/backups/etcd/etcd-manual.db</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> <code>etcdctl snapshot save</code> in thông báo đã lưu snapshot vào đường dẫn bạn đưa; <code>ls -l</code> cho thấy tệp có kích thước lớn hơn 0. ConfigMap <code>truoc-snapshot</code> được tạo <em>trước</em> khi chụp, <code>sau-snapshot</code> tạo <em>sau</em>. Giữ tệp này: bài 4.3 sẽ khôi phục từ nó để bạn thấy dấu mốc nào còn, dấu mốc nào mất. <strong>Đạt khi</strong> có tệp snapshot khác rỗng và hai ConfigMap tồn tại.</p></div>
<h4>B3. Kiểm tệp, và so với trạng thái sống</h4>
<pre><code class="language-bash">sudo etcdutl --write-out=table snapshot status /var/backups/etcd/etcd-manual.db
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint status -w json | grep -o '"revision":[0-9]*'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> bảng bốn cột HASH, REVISION, TOTAL KEYS, TOTAL SIZE với một dòng dữ liệu; sau đó lệnh <code>endpoint status -w json</code> (lọc bằng grep) in một dòng dạng <code>"revision":NNNN</code> — đó là <code>header.revision</code>, revision <em>hiện tại</em> của cụm. (Bạn cũng lấy được con số này bằng <code>etcdctl get foo -w json</code>, đọc <code>header.revision</code>. Bảng <code>endpoint status -w table</code> không có cột revision; cột RAFT INDEX là chỉ số nhật ký Raft, <strong>khác</strong> revision — đừng đem hai số đó so với nhau.) <strong>Đạt khi</strong> bạn giải thích được vì sao REVISION trong tệp <em>nhỏ hơn</em> số <code>revision</code> hiện tại của cụm (cụm đã ghi thêm sau lúc chụp — ít nhất là ConfigMap <code>sau-snapshot</code> bạn tạo ở B2; chính xác là điều mục 2 mô phỏng; số lệch nhiều hay ít tuỳ cụm có bận không).</p></div>
<h4>B4. Cài script và chạy một lần bằng systemd</h4>
<pre><code class="language-bash">sudo install -m 700 chay/cka-4-2-snapshot/etcd-backup.sh /usr/local/sbin/etcd-backup.sh
sudo sh -c 'umask 077; openssl rand -base64 32 &gt; /root/.etcd-backup.pass'
sudo cp chay/cka-4-2-snapshot/etcd-snapshot.service chay/cka-4-2-snapshot/etcd-snapshot.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start etcd-snapshot.service
sudo journalctl -u etcd-snapshot.service -n 30 --no-pager
sudo ls -l /var/backups/etcd</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> trong journal có sáu bước 1/6…6/6 và dòng cuối <code>XONG etcd-&lt;mốc thời gian&gt;</code>; thư mục <code>/var/backups/etcd</code> có hai tệp mới (<code>.db.gz.enc</code> và <code>.sha256</code>) với quyền <code>-rw-------</code>, <strong>không</strong> còn thư mục <code>.work</code> chứa bản thô (nó ẩn, hãy dùng <code>ls -la</code> để chắc). Nếu báo thiếu etcdutl/etcdctl thì quay lại B1. <strong>Đạt khi</strong> unit kết thúc thành công và hai tệp xuất hiện.</p></div>
<h4>B5. Bật lịch</h4>
<pre><code class="language-bash">sudo systemctl enable --now etcd-snapshot.timer
systemctl list-timers etcd-snapshot.timer --no-pager
systemd-analyze calendar '*:0/30'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> <code>list-timers</code> liệt kê <code>etcd-snapshot.timer</code> với cột NEXT <strong>gần</strong> mốc phút 00 hoặc 30 sắp tới (lệch tối đa ~1 phút do <code>RandomizedDelaySec=60</code>); <code>systemd-analyze calendar</code> in dạng chuẩn hoá của biểu thức và thời điểm kích hoạt kế tiếp. <strong>Đạt khi</strong> sau hơn 31 phút bạn thấy thêm một bản mới trong thư mục sao lưu.</p></div>
<h4>B6. Kéo bản sao lưu về máy khác và kiểm checksum</h4>
<pre><code class="language-bash"># run on ANOTHER machine (your laptop or a second VM): pull the backups, do not let the node push
# the files are readable by root only (mode 600), so a plain scp fails: read them with sudo on cp1 and unpack here
mkdir -p etcd-backups
ssh cp1 "sudo sh -c 'cd /var/backups/etcd &amp;&amp; tar -cf - etcd-*.db.gz.enc*'" | tar -xf - -C etcd-backups
(cd etcd-backups &amp;&amp; sha256sum -c etcd-*.db.gz.enc.sha256)
# the decryption password goes to a SEPARATE place (ideally a password manager), never into etcd-backups/
# lab shortcut: a different folder, mode 700
mkdir -p etcd-keys &amp;&amp; chmod 700 etcd-keys
ssh cp1 sudo cat /root/.etcd-backup.pass &gt; etcd-keys/etcd.pass &amp;&amp; chmod 600 etcd-keys/etcd.pass</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> <code>sha256sum -c</code> in <code>OK</code> cho từng tệp <code>.enc</code>. (Trên macOS dùng <code>shasum -a 256 -c</code>.) Mật khẩu giải mã phải được cất ở một nơi riêng (trình quản lý mật khẩu, hoặc một thư mục khác hẳn, như <code>etcd-keys/</code> trong ví dụ) — <strong>không</strong> để chung thư mục <code>etcd-backups/</code> với các tệp <code>.enc</code>, đúng điều mục 5 đã dặn. <strong>Đạt khi</strong> bản sao nằm ở máy khác, checksum khớp và mật khẩu nằm ở chỗ khác với bản sao.</p></div>
<h4>B7. Giải mã thử và kiểm bằng etcdutl — "bản sao lưu đọc được"</h4>
<pre><code class="language-bash">cd etcd-backups
f=$(ls -1 etcd-*.db.gz.enc | sort -r | head -1)
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:../etcd-keys/etcd.pass -in "$f" | gunzip &gt; kiem-tra.db
etcdutl --write-out=table snapshot status kiem-tra.db</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> (máy này cũng cần có <code>etcdutl</code>, lấy từ cùng bản phát hành etcd như ở B1) lệnh giải mã không báo lỗi, tệp <code>kiem-tra.db</code> khác rỗng, và <code>snapshot status</code> in lại bảng bốn cột với cùng HASH như lúc chụp trên node. <strong>Đạt khi</strong> HASH khớp. Đây vẫn chưa phải một cú khôi phục — đó là việc của bài 4.3. <strong>Lưu ý:</strong> <code>openssl enc</code> với AES-CBC không tự xác thực (tệp bị sửa chưa chắc báo lỗi — checksum ở B6 mới bắt được); B7 dùng nó chỉ vì openssl có sẵn mọi nơi. Trong tác vụ thật hãy dùng <code>age</code> (mục 5): khoá riêng ở máy quản trị, node chỉ giữ khoá công khai, và age mã hoá có xác thực.</p></div>

<h3>9. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<p><strong>GitLab.com, 31/01/2017.</strong> Trong báo cáo sau sự cố, chính GitLab kể một lần xoá nhầm dữ liệu khỏi máy chủ cơ sở dữ liệu chính, và rằng quá trình <em>tìm</em> và <em>dùng</em> bản sao lưu "failed completely" (thất bại hoàn toàn); chỉ riêng việc sao lưu bằng <code>pg_dump</code> hỏng vì dùng bản 9.2 trong khi cơ sở dữ liệu chạy PostgreSQL 9.6, và bản nhân bản giữa các máy chủ chủ yếu phục vụ chuyển dự phòng chứ không phải khôi phục thảm hoạ. Đây là PostgreSQL, không phải etcd, nhưng bài học y hệt: lịch chạy "xanh" nhiều tháng không chứng minh được gì nếu chưa ai khôi phục thử. Link-card ở cuối bài dẫn tới báo cáo gốc. Cách phòng trên cụm: kiểm chuỗi (mục 4), cảnh báo khi thiếu bản mới, và diễn tập khôi phục định kỳ (bài 4.5).</p>
<p><strong>Góc kẻ xấu.</strong> Kẻ có tệp snapshot thô không cần đụng tới cụm của bạn: nó mở tệp ra và có mọi Secret, kể cả khoá TLS và token ServiceAccount. Bản sao lưu nằm ở kho đối tượng với quyền công khai quá rộng, hay trên một node bị chiếm, cũng là một cách vào. Cách phòng: mã hoá trước khi rời node (khoá công khai), quyền hạn hẹp trên kho đối tượng, tách khoá giải mã khỏi bản sao lưu, và coi bản sao lưu là tài sản nhạy cảm ngang với chính cụm.</p>
<p><strong>Chuyện của chính cuongthai.com (đúng như đã ghi nhận):</strong> ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB; trước đó, cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Dịch sang cụm: một chuỗi bản sao lưu đặt trên đĩa của etcd có thể gây đúng loại chuyện đó. Vì thế script có cổng dung lượng và thư mục đích nằm ở phân vùng riêng.</p>
<p><strong>Trên cụm tự quản trị, cơ chế nào chặn được, cái nào không?</strong> Script chặn được tệp hỏng, đĩa đầy, thiếu mã hoá. Nó <em>không</em> chặn được: bạn quên sao lưu <code>/etc/kubernetes/pki</code>, quên khoá mã hoá Secret, hay tin rằng bản snapshot đã đủ để dựng lại dữ liệu ứng dụng. Ba việc đó là của người, không phải của script.</p>

<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy trên một VPS bằng Docker Compose với PostgreSQL, Redis — <strong>không có cụm nên không có etcd</strong>. Thứ đóng vai "sổ cái" là dữ liệu PostgreSQL, và khung tư duy y hệt bài này: chụp một bản nhất quán, kiểm, mã hoá, cất ra khỏi VPS, chọn tần suất từ mức mất dữ liệu chấp nhận được, rồi khôi phục thử (bạn đã làm ở deploy-vps 10 và postgresql 15). Bạn chỉ cần học phần etcd khi (1) công ty hoặc khách hàng <em>tự dựng cụm</em> kubeadm (mô hình tự host ở ngân hàng, viễn thông…); (2) bạn thi CKA, nơi chụp snapshot theo kiểu "đọc manifest rồi gõ lệnh" là một tác vụ rất quen (đề cương hiện hành không ghi tên riêng mục này, đừng hiểu là chắc chắn có trong đề). Cụm managed (EKS/GKE/AKS): etcd do nhà cung cấp giữ, bạn không chạy <code>etcdctl</code>; việc của đội chuyển sang sao lưu <em>thứ nằm ngoài control plane</em> — manifest trong Git và dữ liệu của PersistentVolume.</p>

<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Sao lưu etcd tự động, ra ngoài cụm, có mã hoá</strong>, cấu hình (script, timer) nằm trong Git hoặc công cụ quản lý máy, không nằm trong trí nhớ ai.</li>
<li><strong>Diễn tập khôi phục định kỳ</strong> vào một cụm tạm; kết quả ghi lại trong runbook. Một bản chưa khôi phục thử thì chưa được tính là bản sao lưu.</li>
<li><strong>Cảnh báo theo hai chiều</strong>: có lỗi (job fail) và <em>thiếu tin</em> (không có bản mới trong N phút). Kèm cảnh báo chứng chỉ sắp hết hạn, vì chứng chỉ client của etcdctl cũng có hạn.</li>
<li><strong>Sao lưu cả phần ngoài etcd</strong>: <code>/etc/kubernetes/pki</code>, tệp cấu hình kubeadm, khoá mã hoá Secret — cất tách khỏi bản snapshot.</li>
<li><strong>Change request</strong> trước khi sửa lịch hoặc xoá bản sao lưu; quyền vào kho sao lưu là quyền riêng, chỉ vài người.</li>
<li><strong>Intern DevOps tuần đầu</strong> thường được giao đọc runbook, kiểm xem job đêm qua có chạy không, so bảng <code>snapshot status</code> giữa các bản, và <em>không</em> được xoá bản sao lưu. Nói được "tôi kiểm REVISION có tăng không" là điểm cộng.</li>
<li><strong>Cụm managed</strong>: nhà cung cấp lo etcd; đội vẫn lo sao lưu manifest, PV và công cụ kiểu Velero (chỉ nhắc tên; bạn sẽ gặp khi làm dự án thật).</li>
</ul>

<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ 1 (gợi ý 6 phút).</strong> Trên node control plane, tạo snapshot etcd tại <code>/opt/backup/etcd-snapshot.db</code> dùng đúng chứng chỉ trong manifest etcd, rồi xác nhận tệp hợp lệ.</p>
<pre><code class="language-bash">sudo mkdir -p /opt/backup
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl --write-out=table snapshot status /opt/backup/etcd-snapshot.db</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> thông báo đã lưu snapshot, rồi bảng bốn cột (HASH, REVISION, TOTAL KEYS, TOTAL SIZE). Nếu lệnh treo hoặc báo lỗi chứng chỉ, mở <code>/etc/kubernetes/manifests/etcd.yaml</code> và so lại ba đường dẫn (bài 4.1). <strong>Đạt khi</strong> <code>snapshot status</code> in được bảng, không báo lỗi.</p></div>
<p><strong>Nếu môi trường thi chỉ có <code>etcdctl</code> (không có <code>etcdutl</code>):</strong> bước chụp giữ nguyên; bước kiểm dùng chính <code>etcdctl</code>, và nên đặt <code>ETCDCTL_API=3</code> cho chắc (etcdctl 3.4+ mặc định đã là API v3, nhưng đề/môi trường cũ vẫn hay dặn đặt biến này và đặt thừa không hại gì):</p>
<pre><code class="language-bash">sudo ETCDCTL_API=3 etcdctl snapshot status /opt/backup/etcd-snapshot.db -w table</code></pre>
<p>Với etcdctl v3.5, <code>snapshot status</code> vẫn chạy nhưng in cảnh báo <em>deprecated</em> (dùng etcdutl thay thế) — đó là cảnh báo, không phải lỗi, bảng bốn cột vẫn hiện. Theo trang Kubernetes, lệnh này dự kiến bị gỡ khỏi etcdctl ở v3.6: nếu gặp thông báo lệnh không tồn tại thì bạn đang ở bản mới và phải dùng etcdutl.</p>
<p><strong>Tác vụ 2 (gợi ý 5 phút).</strong> Yêu cầu mới: RPO của cụm là 20 phút nên timer đang chạy mỗi 30 phút không đạt. Chỉnh timer chạy mỗi 15 phút và xác nhận lịch mới. (Hãy tự kiểm bằng công thức mục 7 xem 15 phút có đạt với thời gian sao lưu của bạn không.)</p>
<pre><code class="language-bash">sudo sed -i 's#^OnCalendar=.*#OnCalendar=*:0/15#' /etc/systemd/system/etcd-snapshot.timer
sudo systemctl daemon-reload
sudo systemctl restart etcd-snapshot.timer
systemd-analyze calendar '*:0/15'
systemctl list-timers etcd-snapshot.timer --no-pager</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> <code>systemd-analyze calendar</code> in biểu thức chuẩn hoá và lần kích hoạt kế tiếp ở đúng phút 00, 15, 30 hoặc 45 (lệnh này không tính độ trễ ngẫu nhiên); <code>list-timers</code> cho thấy NEXT <strong>gần</strong> các mốc đó, lệch tối đa ~1 phút do <code>RandomizedDelaySec=60</code>. <strong>Đạt khi</strong> mốc NEXT nằm trong khoảng ~1 phút sau một mốc 00/15/30/45.</p></div>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "Sao lưu etcd bằng lệnh nào, cần những gì?"</strong><br>Mẫu: <code>etcdctl snapshot save &lt;tệp&gt;</code> với <code>--endpoints</code> và ba tệp <code>--cacert</code>, <code>--cert</code>, <code>--key</code> lấy từ manifest etcd; kiểm bằng <code>etcdutl snapshot status</code>. <em>Đào sâu:</em> "Vì sao kiểm bằng etcdutl chứ không phải etcdctl?" — vì <code>etcdctl snapshot status</code> đã deprecated từ etcd v3.5.x. <em>Lỗi hay gặp:</em> quên chứng chỉ; ghi tệp vào <code>/var/lib/etcd</code>; nói "copy thư mục dữ liệu là xong".</p>
<p><strong>(1–2 năm) "Bao lâu chụp một lần?"</strong><br>Mẫu: hỏi RPO trước; mất xấu nhất = chu kỳ + thời gian tới khi bản sao ra khỏi node; muốn chịu f lần hỏng thì (f + 1) × chu kỳ + thời gian đó. <em>Đào sâu:</em> "Vì sao phải cộng thời gian tải lên?" — bản chưa ra ngoài không cứu được khi mất cả node. <em>Lỗi hay gặp:</em> trả lời "mỗi ngày cho chắc" mà không có con số RPO nào.</p>
<p><strong>(1–2 năm) "Bản snapshot cất ở đâu, có cần mã hoá không?"</strong><br>Mẫu: ngoài node, thậm chí ngoài hạ tầng; có, vì chứa mọi Secret; khoá giải mã cất riêng. <em>Đào sâu:</em> "Cụm đã bật mã hoá Secret rồi, mã hoá tệp nữa có thừa không?" — không thừa: còn đối tượng nhạy cảm khác; và khoá mã hoá Secret phải được cất riêng, song song và có sẵn khi khôi phục (không nằm cùng chỗ với tệp snapshot), nếu không Secret trong bản sao lưu vô nghĩa. <em>Lỗi hay gặp:</em> để mật khẩu cạnh tệp mã hoá.</p>
<p><strong>(3+ năm) "Job sao lưu xanh sáu tháng liền. Bạn tin được chưa?"</strong><br>Mẫu: chưa. Xanh chỉ nói lệnh thoát mã 0. Cần: kiểm chuỗi (revision tăng, kích thước hợp lý), cảnh báo khi thiếu bản mới, và diễn tập khôi phục định kỳ — đúng bài học GitLab 2017. <em>Đào sâu:</em> "Khôi phục xong thì mất gì, cái gì không có trong snapshot?" — mọi thay đổi sau lúc chụp; tệp trên node (PKI, khoá mã hoá); dữ liệu PV (bài 4.3 và GitOps). <em>Lỗi hay gặp:</em> coi snapshot etcd là bản sao lưu của "cả hệ thống".</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài tiếp theo — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 Khôi phục etcd</a>: dùng đúng tệp snapshot bạn vừa chụp (B2) để thấy tài nguyên tạo sau snapshot đi đâu. Sau đó <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4 Bảo trì</a> (đĩa, dung lượng) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 Diễn tập thảm hoạ</a>.</li>
<li>Bài trước: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1 etcdctl</a> và mã hoá Secret ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</li>
<li>Nền sao lưu chung: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">deploy-vps 10.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7</a>; hẹn giờ ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">linux-bash 11.2</a>.</li>
<li>Sẽ học kỹ ở (đang soạn): khoá distributed-systems (Raft, etcd ngoài đời) và cloud-container-security (bí mật trong etcd).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>bash chay/cka-4-2-snapshot/02-chay-script.sh</code>; chỉ ra trong output: lần nào xoay vòng xoá bản cũ, lần nào bị cổng "status" chặn, và vì sao hai bản tốt vẫn còn.</li>
<li>Sửa <code>muc-tieu.yaml</code>: thêm một kịch bản RPO 15 phút, thời gian sao lưu 4 phút, chịu 1 lần hỏng; chạy <code>04-rpo.mjs</code> và ghi chu kỳ tối đa chương trình tính ra.</li>
<li>Sửa <code>lich-su.json</code>: thêm một bản có <code>revision</code> nhỏ hơn bản trước; chạy <code>05-kiem-lich-su.mjs</code> và xem luật nào kêu.</li>
<li>Trên máy ảo của bạn làm B1–B4 (chụp, kiểm, cài script, chạy một lần); giữ tệp cho bài 4.3.</li>
<li>🚀 Thử thách: thêm vào <code>05-kiem-lich-su.mjs</code> một luật báo khi REVISION tăng quá chậm so với bản trước (chọn ngưỡng của bạn và nêu lý do).</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được vì sao lần 4 của script không làm mất bản sao lưu tốt, và trên cụm của bạn <code>etcdutl snapshot status</code> in được bảng bốn cột cho tệp bạn vừa chụp.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">snapshot (ảnh chụp trạng thái)</span><span class="v">Tệp chứa toàn bộ dữ liệu etcd tại một thời điểm.</span></div>
  <div class="kv"><span class="k">revision (số phiên bản của kho)</span><span class="v">Số tăng dần của etcd; mỗi giao dịch ghi tạo một revision mới.</span></div>
  <div class="kv"><span class="k">etcdutl</span><span class="v">Công cụ làm việc trực tiếp với tệp: kiểm (status) và khôi phục (restore).</span></div>
  <div class="kv"><span class="k">RPO (Recovery Point Objective)</span><span class="v">Mức mất dữ liệu tối đa chấp nhận được, tính bằng thời gian.</span></div>
  <div class="kv"><span class="k">systemd timer (bộ hẹn giờ của systemd)</span><span class="v">Unit kích hoạt một service theo lịch, có thể bù lần lỡ.</span></div>
  <div class="kv"><span class="k">AES-GCM / age</span><span class="v">Mã hoá có xác thực / công cụ mã hoá tệp bằng khoá công khai.</span></div>
  <div class="kv"><span class="k">dead man's switch (công tắc người chết)</span><span class="v">Cảnh báo reo khi KHÔNG nhận được tín hiệu "tôi còn sống" đúng hạn.</span></div>
  <div class="kv"><span class="k">xoay vòng (rotation)</span><span class="v">Giữ N bản mới nhất, xoá bản cũ để khỏi đầy đĩa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chụp bằng <code>etcdctl snapshot save</code> với <code>--endpoints</code> (đúng một endpoint) và ba cờ chứng chỉ; kiểm bằng <code>etcdutl snapshot status</code>.</li>
<li>Snapshot là ảnh nhất quán ở một revision; nó cũ hơn cụm một chút, và khoảng cũ đó là thứ RPO đo.</li>
<li>Snapshot chứa mọi Secret nên phải nén rồi mã hoá trước khi rời node, và khoá giải mã cất riêng.</li>
<li>Cất ngoài node — tốt nhất ngoài hạ tầng, máy khác kéo về; nhớ sao lưu riêng PKI, khoá mã hoá Secret và dữ liệu PV.</li>
<li>Chạy theo lịch bằng systemd timer; có cổng dung lượng, cổng kiểm, xoay vòng và cảnh báo khi thiếu bản mới.</li>
<li>Chọn tần suất từ RPO: mất xấu nhất = (f + 1) × chu kỳ + thời gian ra tới chỗ an toàn — và chỉ một cú khôi phục mới chứng minh bản sao lưu dùng được.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức: lệnh snapshot save với ba cờ chứng chỉ, snapshot status bằng etcdutl, lời dặn mã hoá bản sao lưu.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Mục chụp snapshot và mục kiểm tính toàn vẹn (hash, --skip-hash-check) của etcd v3.5.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Sao lưu định kỳ dữ liệu của một thành viên; compaction và defrag (bài 4.4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Mã hoá Secret trong etcd — và vì sao khoá phải được cất riêng, song song với bản sao lưu và có sẵn khi khôi phục.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of database outage of January 31</span><span class="lc-sub">Báo cáo sau sự cố của chính GitLab: tìm và dùng bản sao lưu đều thất bại — bài học "chưa khôi phục thử là chưa có bản sao lưu".</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Restoring etcd: etcdutl snapshot restore, a new data directory and the static pod manifest|||4.3 — Khôi phục etcd: etcdutl snapshot restore, thư mục dữ liệu mới và manifest static pod",
      slug: "cka-4-3-khoi-phuc",
      type: "LESSON",
      isFreePreview: true,
      description: "Khôi phục etcd từ snapshot: dừng apiserver trước, etcdutl snapshot restore vào thư mục mới rồi trỏ manifest static pod, khôi phục cụm nhiều thành viên, và điều gì xảy ra với tài nguyên tạo sau snapshot.",
      // tiêu đề Gemini đề xuất (chưa dùng): 4.3 — Restoring etcd: etcdutl restore, a new data directory, the static pod manifest|||4.3 — Khôi phục etcd: etcdutl restore, thư mục dữ liệu mới, manifest static pod
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Restoring etcd</span>
<h2>Restoring etcd means rebuilding the ledger from a snapshot into a fresh drawer and then telling kubelet where it is — and you must stop the apiserver first, or a live cluster will write over your restore</h2>
<p class="lead">Lesson 4.2 gave you a trustworthy snapshot file. This lesson uses it to rescue a cluster: <strong>stop the apiserver</strong> (the front desk), run <code>etcdutl snapshot restore</code> into a <strong>new data directory</strong>, edit etcd's <strong>static pod manifest</strong> so it reads the new directory, then start the apiserver again. You also learn the multi-member case and — the part few people mention — <em>where resources created after the snapshot go</em>. By the end you have a restore script, a manifest checker that really ran, and commands to restore on your own three VMs.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-4-3-khoi-phuc/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-4-3-khoi-phuc/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a>: <code>etcdctl snapshot save</code> takes a consistent picture at one revision; <code>etcdutl snapshot status</code> checks the file; the file must be encrypted and stored off the node. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">lesson 4.1</a> you read the certificate paths and the data directory from the static pod manifest; in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3</a> you learned that etcd is the single source of truth and needs quorum to write.</p></div>
<p>This lesson does <strong>not</strong> re-teach taking snapshots or reading certificates. It covers three new things: (a) the order of a restore and why, (b) why you restore into a <em>new</em> directory and how to edit the manifest, (c) the consequence: the cluster "goes back in time" to the moment of the snapshot.</p>
<p>The running analogy: etcd is the <strong>master ledger in the safe</strong> of the building. A snapshot is a photocopy of the ledger. Restoring = taking the photocopy, making <em>a new book</em> from it, putting it in <em>a new drawer</em>, and changing the signpost of the floor manager (kubelet) so everyone opens the new drawer from now on. The front desk (apiserver) stays closed the whole time, so nobody writes into the book that is being swapped.</p>

<h3>2. What a restore really does — and what it does NOT do</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Snapshot file (.db)</span><span class="lz-d">The picture from lesson 4.2, already checked with snapshot status.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">etcdutl snapshot restore</span><span class="lz-d">Reads the file and writes a complete etcd data directory. No network, no running etcd needed.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">A NEW data directory</span><span class="lz-d">For example /var/lib/etcd-khoi-phuc. The old directory stays untouched so you can go back.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Edit the etcd manifest</span><span class="lz-d">The hostPath of volume etcd-data points to the new directory; kubelet recreates the pod.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Start the apiserver again</span><span class="lz-d">The cluster continues from the state at snapshot time.</span></div>
</div>
<p><code>etcdutl</code> works <strong>directly on files</strong> (offline): it reads the snapshot and builds a data directory without talking to any etcd process. That is why the restore command does not need the three certificate flags that <code>etcdctl</code> needs — there is no TLS connection at all. According to the Kubernetes page "Operating etcd clusters", restoring with <code>etcdctl</code> has been deprecated since etcd v3.5.x and is expected to be removed in v3.6; use <code>etcdutl</code>.</p>
<p><strong>Where do you get <code>etcdutl</code>?</strong> It ships in the <em>same release package</em>, <code>etcd-vX.Y.Z-linux-amd64.tar.gz</code>, as <code>etcdctl</code> (extracting it gives you both <code>etcdctl</code> and <code>etcdutl</code>). If in 4.1/4.2 you only copied <code>etcdctl</code> to <code>/usr/local/bin</code>, copy <code>etcdutl</code> from the same extracted folder too, at the same version.</p>
<pre><code class="language-bash">etcdutl snapshot restore snapshot.db --data-dir /var/lib/etcd-khoi-phuc</code></pre>
<p>On that page, <code>&lt;data-dir&gt;</code> is a directory that "will be created during the restore". If you want to reuse the old directory name you must stop etcd and delete that directory first — dangerous, because you lose your way back. So the safe habit is to <strong>always restore to a new name</strong> and leave the old directory in place.</p>
<p>A restore does <strong>not</strong> do these things — many people assume it does:</p>
<ul>
<li>It does not touch <code>/etc/kubernetes/pki</code> (certificates) or the <code>*.conf</code> files — they are not in the snapshot; if you lose a node you need separate copies of them.</li>
<li>It does not undo a version upgrade: it only returns the <em>object data</em> to snapshot time, while the control plane binaries and manifests stay at the new version (see section 7).</li>
<li>It does not roll back the data on application disks (PersistentVolumes) — a PV is only a record in etcd that points to a real disk; the disk content is another matter (see section 7).</li>
</ul>
<p>A note on verification: <code>etcdutl snapshot restore</code> checks the snapshot's hash. A file made by <code>snapshot save</code> has a hash; only when you copy the <code>member/snap/db</code> file out of a data directory (which has no hash) do you need <code>--skip-hash-check</code> (per the Disaster recovery page of etcd v3.5). Do not use that flag for a normal snapshot — it switches off exactly the guard that catches a damaged file.</p>

<h3>3. Stop the apiserver first — a required order</h3>
<p>The Kubernetes page states the order: <strong>stop all kube-apiserver instances → restore state in all etcd instances → restart all kube-apiserver instances</strong>; and it says plainly that if any API server is running you should not try to restore etcd. The project also recommends restarting kube-scheduler, kube-controller-manager and kubelet so they do not rely on stale data; during the restore, critical components lose their leader lock and restart themselves.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Stop the apiserver</span><span class="lz-d">Every copy, on every control plane. The front desk closes.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Restore etcd</span><span class="lz-d">Every member, the same snapshot.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Start etcd + apiserver</span><span class="lz-d">Wait for etcd, then put the apiserver back.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Restart the rest</span><span class="lz-d">scheduler, controller-manager, kubelet.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Check and reconcile</span><span class="lz-d">What disappeared, what came back (section 7).</span></div>
</div>
<p><strong>Why.</strong> The apiserver is the only writer to etcd, and it and the other components hold in memory a "picture" of the cluster at an old revision. If etcd is swapped for data from the past while they keep running, they may read and write based on a state that is no longer true. The Kubernetes page sums it up as "so they don't rely on stale data" — this lesson does not claim a deeper mechanism than that.</p>
<p><strong>How do you stop a static pod?</strong> From lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> you know that kubelet watches <code>/etc/kubernetes/manifests</code> and runs every manifest in it. To stop the apiserver, <strong>move <code>kube-apiserver.yaml</code> out of that directory</strong>; when kubelet sees the file vanish it stops the container. Wait until <code>crictl ps</code> shows no <code>kube-apiserver</code> container before the next step.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "kubectl delete pod kube-apiserver-…" does not stop the apiserver.</strong> The pod you see in <code>kubectl get pod -n kube-system</code> is only a "mirror pod" of the static pod; the manifest file read by kubelet is the real source, and if you delete the mirror, kubelet recreates it. Besides, when the cluster is broken <code>kubectl</code> often cannot connect at all. The correct way: move the manifest out of the watched directory — and park it in a sibling directory such as <code>/etc/kubernetes/manifests-tam</code>; do not leave a <code>.bak</code> file inside <code>manifests/</code>, because kubelet may read it by mistake.</p></div>

<h3>4. Restore into a new directory, then point the manifest at it</h3>
<p>Recall from lesson 4.1: the kubeadm etcd manifest talks about the data directory in <strong>three places</strong>, and they must agree (only the hostPath changes; the other two stay as they are):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">hostPath of volume etcd-data</div><div class="lz-nsub">The REAL directory on the node (for example /var/lib/etcd). This is the one to change to the new directory.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">volumeMounts.mountPath</div><div class="lz-nsub">Where that directory appears INSIDE the container (/var/lib/etcd). Leave it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">flag --data-dir=…</div><div class="lz-nsub">Where the etcd process in the container reads its data. Must equal mountPath. Leave it.</div></div></div>
</div>
<p>The least error-prone way, and the one on the Kubernetes page ("change <code>volumes.hostPath.path</code> for <code>name: etcd-data</code> to the restore directory"): <strong>change only the hostPath</strong>. Inside the container etcd still sees <code>/var/lib/etcd</code>, but that is now the restored directory. After the edit kubelet notices the manifest changed and recreates the etcd pod (the page also says you may delete the pod or run <code>systemctl restart kubelet</code> to be sure).</p>
<p>The tool below really ran. It reads <strong>this lesson's own YAML files</strong> (a kubeadm-like etcd manifest, one correct edit, one wrong edit) with js-yaml and checks whether the three places agree. This is a static check on files — not a real kubelet or etcd:</p>
<div class="out">KIỂM TĨNH manifest static pod (không phải kubelet thật) — quy tắc: trang Operating etcd clusters, mục Restoring: đổi volumes.hostPath.path của etcd-data
--- A. đúng — chỉ đổi hostPath: Pod/etcd (etcd-sau-dung.yaml)
  --data-dir trong container : /var/lib/etcd
  mountPath khớp --data-dir   : có (volume etcd-data)
  hostPath của etcd-data      : /var/lib/etcd-khoi-phuc  [trước: /var/lib/etcd]
  ✓ etcd sẽ đọc thư mục khôi phục (hostPath đã đổi, mountPath khớp --data-dir)
--- B. sai — đổi cờ --data-dir, quên volume: Pod/etcd (etcd-sau-sai.yaml)
  --data-dir trong container : /var/lib/etcd-khoi-phuc
  mountPath khớp --data-dir   : KHÔNG
  hostPath của etcd-data      : (không có)  [trước: /var/lib/etcd]
  ✗ --data-dir=/var/lib/etcd-khoi-phuc không có volumeMount nào trùng mountPath ⇒ etcd ghi vào lớp ghi tạm của container, mất khi pod tạo lại</div>
<p>Case B is a very common slip when typing in a hurry: changing the <code>--data-dir</code> flag but forgetting the volume. The new path is then attached to no directory on the node, so etcd writes into the container's temporary layer and <strong>everything is lost when the pod is recreated</strong> — dangerous because the cluster looks fine for a while.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — you edited the hostPath and etcd still reads the old data.</strong> Usual causes: (1) you edited a copy somewhere else, not <code>/etc/kubernetes/manifests/etcd.yaml</code>; (2) you edited the <code>path:</code> line of volume <code>etcd-certs</code> instead of <code>etcd-data</code> (both volumes have a <code>path:</code> line); (3) the restore command wrote into a different directory than the one in the manifest. How to avoid it: after editing, run <code>grep -n path:</code> on the manifest and <code>ls</code> the new directory — you must see a <code>member</code> subdirectory.</p></div>
<div class="callout warn"><p><strong>kubeadm clusters — one more thing.</strong> The Kubernetes page says: for a kubeadm cluster, set <code>etcd.local.dataDir</code> in the ConfigMap <code>kubeadm-config</code> to the restore directory. The reason is easy to see: kubeadm generates the etcd manifest from that configuration, so if you leave it alone, the next time kubeadm regenerates the manifest (for example during an upgrade in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>) it may point back to the old path. This lesson does not claim the detailed mechanism — read the page and write this step into your runbook.</p></div>
<p>For a single-node cluster (the minimal kubeadm cluster) the Kubernetes page only uses the <code>--data-dir</code> flag. But with <code>--data-dir</code> alone, the member recorded in the restored data gets the default name <code>default</code> and the peer URL <code>http://localhost:2380</code>, which differ from <code>--name=&lt;host&gt;</code> and the real peer URL in the manifest: a one-node cluster usually still runs, but <code>member list</code> shows a wrong name and address, and you cannot add a new member later. So also pass <code>--name</code>, <code>--initial-cluster</code> and <code>--initial-advertise-peer-urls</code> matching the manifest exactly (below; the script in section 5 reads those three values from <code>etcd.yaml</code> itself); for multi-member clusters it is <strong>required</strong> (section 6).</p>
<pre><code class="language-bash">sudo etcdutl snapshot restore /var/backups/etcd/khoi-phuc-thu.db &#92;
  --data-dir /var/lib/etcd-khoi-phuc &#92;
  --name cp1 &#92;
  --initial-cluster cp1=https://10.0.0.11:2380 &#92;
  --initial-advertise-peer-urls https://10.0.0.11:2380</code></pre>

<h3>5. One restore script for one node — and a syntax check</h3>
<p>Wrap steps 1–5 of sections 3–4 in one script so you do not mistype under stress. It has three safety stops: it checks the snapshot before touching the cluster; <code>test ! -e</code> refuses if the new directory already exists; it waits for a <em>new</em> etcd container (a different id from the old one) before putting the apiserver back. It also reads <code>--name</code>, <code>--initial-cluster</code> and <code>--initial-advertise-peer-urls</code> from <code>etcd.yaml</code> and passes them to the restore command, so the member in the new data matches the manifest (if a value is missing the script stops at once).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
SNAP="&#36;{1:?usage: khoi-phuc.sh /path/to/snapshot.db}"
NEW=/var/lib/etcd-khoi-phuc
PARK=/etc/kubernetes/manifests-tam
MAN=/etc/kubernetes/manifests

# Read name, peer URL and cluster list from the etcd manifest itself so the restored data matches it
flag() { sudo sed -n "s#^ *- --$1=##p" "$MAN/etcd.yaml" | head -n1; }
NAME="$(flag name)"; PEER="$(flag initial-advertise-peer-urls)"; CLUSTER="$(flag initial-cluster)"
: "&#36;{NAME:?--name not found in etcd.yaml}" "&#36;{PEER:?peer url not found in etcd.yaml}" "&#36;{CLUSTER:?initial-cluster not found in etcd.yaml}"

# Step 1. Check the backup BEFORE touching the cluster
sudo etcdutl --write-out=table snapshot status "$SNAP"

# Step 2. Stop the apiserver: move its manifest out of the directory kubelet watches
sudo mkdir -p "$PARK"
sudo mv "$MAN/kube-apiserver.yaml" "$PARK/"
while [ -n "$(sudo crictl ps --name kube-apiserver -q)" ]; do sleep 2; done

# Step 3. Restore into a NEW directory (keep the old one so you can go back); pass all 3 identity flags
test ! -e "$NEW"
sudo etcdutl snapshot restore "$SNAP" --data-dir "$NEW" &#92;
  --name "$NAME" --initial-cluster "$CLUSTER" --initial-advertise-peer-urls "$PEER" --bump-revision 1000000000 --mark-compacted

# Step 4. Point the etcd manifest at the new directory: change only the hostPath of volume etcd-data
sudo cp "$MAN/etcd.yaml" "$PARK/etcd.yaml.truoc"
OLD="$(sudo crictl ps --name '^etcd$' -q)"
sudo sed -i "s#^&#92;( *path: &#92;)/var/lib/etcd$#&#92;1$NEW#" "$MAN/etcd.yaml"
sudo grep -n "path:" "$MAN/etcd.yaml"

# Step 5. Wait for etcd to come back, then put the apiserver back
until NOW="$(sudo crictl ps --name '^etcd$' -q)"; [ -n "$NOW" ] &amp;&amp; [ "$NOW" != "$OLD" ]; do sleep 2; done
sudo mv "$PARK/kube-apiserver.yaml" "$MAN/"</code></pre>
<p>The authoring machine has no etcd, crictl or systemd, so this script <strong>cannot run here</strong>; what really ran is a syntax check with <code>bash -n</code> (it executes no command) and a comparison showing the VI and EN copies differ only in comments:</p>
<div class="out">bash -n khoi-phuc.vi.sh: cú pháp hợp lệ
bash -n khoi-phuc.en.sh: cú pháp hợp lệ
số dòng lệnh (bỏ dòng trống và chú thích):
  khoi-phuc.vi.sh: 21
  khoi-phuc.en.sh: 21
hai bản chỉ khác phần chú thích: đúng</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the script finishes without error; <code>grep -n path:</code> in step 4 shows the <code>etcd-data</code> line is now <code>/var/lib/etcd-khoi-phuc</code> while the <code>etcd-certs</code> line keeps <code>/etc/kubernetes/pki/etcd</code>. <strong>Done when</strong>: after some tens of seconds <code>kubectl get --raw=/readyz</code> prints <code>ok</code>. (Run it on your kubeadm VM; a kind node has no kubeadm-style etcd manifest on your host.)</p></div>
<div class="callout danger"><p>Run it only on your lab VM. On a real cluster this script pauses the whole API of the cluster; at a company it needs a change request and an approver, see section 11.</p></div>

<h3>6. Restoring a multi-member etcd cluster</h3>
<p>An HA cluster has 3 (or 5) control planes, each with one etcd member (the "stacked" layout, see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">lesson 2.5</a>). The first question is not "which command" but <strong>"do I need to restore at all?"</strong> Remember Raft quorum = majority = ⌊n/2⌋+1: a council of 3 with 1 absent can still vote. The table below was produced by a real program (a pure quorum calculation, no etcd):</p>
<div class="out">Bảng quyết định (tính thuần túy, quorum = ⌊n/2⌋+1):
n thành viên | quorum | mất k | còn ghi được? | việc cần làm
1            | 1      | 0     | có            | không cần
1            | 1      | 1     | KHÔNG         | mất quorum: khôi phục từ snapshot trên MỌI thành viên
3            | 2      | 0     | có            | không cần
3            | 2      | 1     | có            | KHÔNG khôi phục snapshot: gỡ thành viên hỏng + thêm thành viên mới
3            | 2      | 2     | KHÔNG         | mất quorum: khôi phục từ snapshot trên MỌI thành viên
3            | 2      | 3     | KHÔNG         | mất quorum: khôi phục từ snapshot trên MỌI thành viên
5            | 3      | 0     | có            | không cần
5            | 3      | 1     | có            | KHÔNG khôi phục snapshot: gỡ thành viên hỏng + thêm thành viên mới
5            | 3      | 2     | có            | KHÔNG khôi phục snapshot: gỡ thành viên hỏng + thêm thành viên mới</div>
<p>Reading it: <strong>while quorum remains</strong> (1 lost of 3, or 1–2 lost of 5) the cluster can still write; do not restore a snapshot — <em>remove the broken member and add a new one</em> (that is in etcd's "runtime reconfiguration" documentation — lesson 4.5 rehearses the rescue order). Restoring from a snapshot is for when <strong>quorum is lost</strong> or the data is damaged or wrongly deleted on every member. Restoring while the cluster is healthy throws away recent changes for nothing.</p>
<p>When you must restore a multi-member cluster, per the Disaster recovery page of etcd v3.5: <strong>every member must restore from the SAME snapshot</strong>, and the restore overwrites some snapshot metadata (specifically the member ID and cluster ID) — meaning you are creating a <em>new</em> etcd cluster from old data, not "waking up" the old one. So each member needs: <code>--name</code> (exactly the name in its manifest), <code>--initial-cluster</code> (the full list of <em>all</em> members), <code>--initial-cluster-token</code> (a new token, identical on every member) and <code>--initial-advertise-peer-urls</code> (its own peer address). The program below reads <code>thanh-vien.yaml</code> and generates the three commands (the 10.0.0.x addresses are samples):</p>
<div class="out">MỘT snapshot (/var/backups/etcd/etcd-manual.db), MỘT token (etcd-khoi-phuc-2026-12), 3 thành viên ⇒ 3 lệnh, mỗi lệnh chạy trên máy của chính thành viên đó:

# trên cp1 (10.0.0.11)
etcdutl snapshot restore /var/backups/etcd/etcd-manual.db &#92;
  --data-dir /var/lib/etcd-khoi-phuc &#92;
  --name cp1 &#92;
  --initial-cluster cp1=https://10.0.0.11:2380,cp2=https://10.0.0.12:2380,cp3=https://10.0.0.13:2380 &#92;
  --initial-cluster-token etcd-khoi-phuc-2026-12 &#92;
  --initial-advertise-peer-urls https://10.0.0.11:2380</div>
<p><strong>The "bootstrap" flags only matter at restore time.</strong> <code>--initial-cluster</code> and <code>--initial-cluster-token</code> are written into the data when you run <code>snapshot restore</code>. When etcd later starts on an existing data directory, it ignores the bootstrap flags on its command line, so the kubeadm manifest (which has no <code>--initial-cluster-token</code> anyway) <strong>does not need them changed</strong> — the sequence below only edits the hostPath. What must be right is that node's own <code>--name</code> and peer URL, because both are written into the member metadata and must match the manifest.</p>
<p>…cp2 and cp3 are identical except for their own <code>--name</code> and peer address. The sequence on a 3-control-plane cluster:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Every node</span><span class="lz-v">Move both kube-apiserver.yaml and etcd.yaml to a parking directory; wait until crictl shows no container for those two components.</span></div>
<div class="lz-layer"><span class="lz-k">Each node</span><span class="lz-v">Copy the SAME snapshot file there; run that node's own restore command (its own name/peer-url, shared token).</span></div>
<div class="lz-layer"><span class="lz-k">Each node</span><span class="lz-v">Edit the hostPath of etcd-data in etcd.yaml (still in the parking directory), then move etcd.yaml back into manifests/.</span></div>
<div class="lz-layer"><span class="lz-k">One node</span><span class="lz-v">Check endpoint health --cluster and member list: all members present, a leader elected.</span></div>
<div class="lz-layer"><span class="lz-k">Every node</span><span class="lz-v">Put kube-apiserver.yaml back; then restart scheduler, controller-manager and kubelet.</span></div>
</div>
<p>The first block runs on each node: move the two manifests, <strong>wait in the <code>while</code> loop until <code>crictl</code> lists no container of either component</strong> (restoring while etcd is still half-stopped means restoring under a process that is still writing), (<em>in between comes that node's own restore command, above</em>), then edit the hostPath and put etcd.yaml back. The second block runs on one node once all three etcd members are up:</p>
<pre><code class="language-bash">sudo mkdir -p /etc/kubernetes/manifests-tam
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /etc/kubernetes/manifests-tam/
sudo mv /etc/kubernetes/manifests/etcd.yaml /etc/kubernetes/manifests-tam/
while [ -n "$(sudo crictl ps -q --name 'kube-apiserver|etcd')" ]; do sleep 2; done
sudo sed -i 's#^&#92;( *path: &#92;)/var/lib/etcd$#&#92;1/var/lib/etcd-khoi-phuc#' /etc/kubernetes/manifests-tam/etcd.yaml
sudo mv /etc/kubernetes/manifests-tam/etcd.yaml /etc/kubernetes/manifests/</code></pre>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  endpoint health --cluster
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  member list -w table
sudo mv /etc/kubernetes/manifests-tam/kube-apiserver.yaml /etc/kubernetes/manifests/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-node HA cluster you should see:</strong> <code>endpoint health --cluster</code> lists 3 endpoints, all healthy; <code>member list -w table</code> has 3 rows with status <code>started</code> named cp1, cp2, cp3. <strong>Done when</strong>: all three commands finish and <code>kubectl get nodes</code> returns the node list. If you only have a single node, do section 8 instead.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — restoring only one node and letting the others "sync themselves".</strong> A restore creates a new etcd cluster (member ID and cluster ID are overwritten), so a member still holding old data cannot join the right new cluster. The etcd page requires every member to restore from the same snapshot. A fresh token helps avoid mixing old and new clusters.</p></div>

<h3>7. After the restore: where do resources created after the snapshot go</h3>
<p>A restore returns the cluster state to <strong>exactly the snapshot moment</strong>, no more, no less. Look at that gap as the RPO from lesson 4.2: everything that changed after the snapshot "evaporates" from the API. The program below reads <code>lich-su-cum.yaml</code> (a sample history of 8 objects; snapshot at revision 120, cluster died at revision 170) and lists each object — <strong>this is a simulation</strong>: it only applies the rule "state = state at the snapshot revision" and ignores a real kubelet, disk data and controller caches.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/
snapshot chụp ở revision 120; cụm chết ở revision 170; 50 thay đổi sau snapshot sẽ không có trong bản khôi phục

đối tượng              | trước | sau   | kết quả                        
Deployment/labflow-api | có    | có    | giữ nguyên                     
ConfigMap/labflow-cfg  | có    | có    | giữ nguyên                     
Deployment/ban-thu-cu  | không | không | không có                       
Deployment/labflow-web | không | có    | HIỆN LẠI (đã xoá sau snapshot) 
Deployment/labflow-iot | có    | không | MẤT khỏi API (tạo sau snapshot)
Secret/iot-token       | có    | không | MẤT khỏi API (tạo sau snapshot)
PVC/pg-data            | có    | có    | giữ nguyên                     
Node/worker3           | có    | không | MẤT khỏi API (tạo sau snapshot)

Phía node (theo mô tả hành vi của kubelet — kiểm lại bằng crictl ps trên máy bạn):
  container của labflow-iot: vẫn chạy trên node, nhưng API không còn biết tới ⇒ dọn khi kubelet đồng bộ lại
  node worker3: kubelet vẫn chạy nhưng đối tượng Node không còn ⇒ khởi động lại kubelet để nó đăng ký lại</div>
<p>Three groups of results to remember:</p>
<table>
<thead><tr><th>Group</th><th>What happens</th><th>Your job</th></tr></thead>
<tbody>
<tr><td>Created AFTER the snapshot (Deployment, Secret…)</td><td>Gone from the API. Its containers may keep running on the node for a while, but the cluster no longer knows them.</td><td>Recreate from Git / original manifests. This is why "every object lives in Git" matters.</td></tr>
<tr><td>Deleted AFTER the snapshot</td><td>COMES BACK as if never deleted — even things you deleted for security reasons or because they caused errors.</td><td>Compare with the change log and delete again.</td></tr>
<tr><td>Node that joined after the snapshot</td><td>The Node object is gone; kubelet on that node still runs.</td><td>Restart kubelet (the Kubernetes page recommends restarting kubelet); a starting kubelet registers the node again. Check with <code>kubectl get nodes</code>. The node must still trust the cluster's certificates.</td></tr>
</tbody></table>
<p><strong>What else lives outside etcd?</strong></p>
<ul>
<li><strong>Data inside PV disks.</strong> The snapshot holds only PV/PVC records. Disks do not rewind; a database running on a PV keeps its latest data, which may not match the object versions now running. Backing up disk data belongs to chapter 9 (volume snapshots).</li>
<li><strong>The Secret encryption key.</strong> If the cluster encrypts Secrets at rest (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5</a>), the snapshot holds the encrypted form; without the <code>EncryptionConfiguration</code> file with the old key the apiserver cannot read the Secrets. Keep the key separate, in parallel, and available at restore time (stressed in lesson 4.2).</li>
<li><strong>Certificates and kubeconfig</strong> (<code>/etc/kubernetes/pki</code>, <code>*.conf</code>) — on the node's disk, not in the snapshot. Restoring onto a new node without them, you cannot rebuild the control plane.</li>
<li><strong>Software versions.</strong> The kubeadm-upgrade page says kubeadm writes temporary backups under <code>/etc/kubernetes/tmp</code> during an upgrade (<code>kubeadm-backup-etcd</code>, <code>kubeadm-backup-manifests</code>). Restoring a snapshot changes neither the binaries nor the control plane manifests. If an upgrade fails, kubeadm's way is to run the command again (it is idempotent — the same result however often you run it) or to restore manually from those temporary folders; do not treat a snapshot as an "undo upgrade" button.</li>
</ul>
<p><strong>Do not let the revision go backwards.</strong> A plain restore returns the revision to its value at snapshot time, while controllers, kube-proxy and CNI agents on other nodes still hold caches and watches at a higher revision, so they can miss changes. The etcd recovery page therefore <em>highly recommends</em>, for Kubernetes, adding <code>--bump-revision 1000000000 --mark-compacted</code> to <code>snapshot restore</code> (the two flags go together): the first raises the revision above anything already used, the second makes every old watch fail and re-list. The script in section 5 already has them; for a multi-member cluster add exactly the same two flags to the restore command of <em>every</em> member. After the restore, a very large REVISION is therefore normal.</p>
<p><strong>Check right after the restore — five commands, in order.</strong> Run them on the control plane (all are in the Step 4 block of section 8):</p>
<ol>
<li><code>kubectl get --raw='/readyz?verbose'</code> — lists each apiserver check; you need <code>[+]etcd ok</code> and a last line <code>readyz check passed</code>.</li>
<li><code>etcdctl … endpoint status -w table</code> — the <code>IS LEADER</code> column must be true (HA cluster: exactly one true row) and <code>RAFT TERM</code> non-zero; rows with <code>RAFT INDEX</code> close together are members that are in sync.</li>
<li><code>kubectl get nodes</code> — all nodes present and Ready (for a node that joined after the snapshot, see the table above).</li>
<li><code>kubectl get pods -A -o wide</code> — audit the pods. Because kubelet compares the <em>past</em> state in etcd with reality on the node, you may see: pods of Deployments created after the snapshot being cleaned up by kubelet (the API no longer knows them), pods of objects deleted-after-snapshot being recreated, and pods running a different version/replica count from what you remember. Compare with Git, not with memory.</li>
<li><code>kubectl -n kube-system get lease kube-scheduler kube-controller-manager</code> — these two components elect a leader with a Lease. The Lease restored from the snapshot still names the old holder; after the restart (Step 5) they must wait for the old lease to expire (some tens of seconds) and then take it over. A changed <code>HOLDER</code> and a fresh renew time mean leader election ran; if the Lease stands still for minutes, read the scheduler/controller-manager logs with <code>crictl logs</code>.</li>
</ol>
<div class="callout ok"><p><strong>An everyday parallel:</strong> restoring PostgreSQL from last night's backup also makes today's orders disappear — you stop the application first (so nobody writes during the restore), restore, then let customers order again. etcd is the same idea, except the "orders" are every object in the cluster. See how to verify a backup in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">deploy lesson 10.4</a>.</p></div>

<h3>8. Step-by-step run (on your VMs)</h3>
<p>You need the kubeadm cluster from chapter 2 (one control plane is enough) and <code>etcdctl</code>/<code>etcdutl</code> of the same etcd version (<code>etcdutl</code> is in the same tar.gz as <code>etcdctl</code>, see section 2). Do this on a <strong>lab VM</strong>, never on a cluster others use. The <code>kubectl</code>/<code>crictl</code> commands run on the control plane; the authoring machine has no cluster, so no output is attached.</p>
<p><strong>Step 1 — See the current state:</strong> etcdutl version, the etcd container, three flags in the manifest, and the volume lines of <code>etcd-data</code>.</p>
<pre><code class="language-bash">etcdutl version
sudo crictl ps --name etcd
sudo grep -nE -- '--(name|data-dir|initial-cluster)=' /etc/kubernetes/manifests/etcd.yaml
sudo grep -n -B2 -A2 'etcd-data' /etc/kubernetes/manifests/etcd.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>crictl ps</code> shows one etcd container Running; <code>grep</code> prints <code>--name=…</code> and <code>--data-dir=/var/lib/etcd</code>; the <code>etcd-data</code> block has <code>path: /var/lib/etcd</code> (hostPath). <strong>Done when</strong> you can read the member name and the current hostPath. (Use your kubeadm VM for these node-level commands.)</p></div>
<p><strong>Step 2 — Make "markers", then take a snapshot:</strong> the ConfigMap <code>se-song-lai</code> is created before the snapshot; after it you delete it and create <code>se-mat</code>. After the restore you will see the reverse.</p>
<pre><code class="language-bash">kubectl create namespace thu-khoi-phuc
kubectl -n thu-khoi-phuc create configmap se-song-lai --from-literal=ghi=truoc-snapshot
sudo mkdir -p /var/backups/etcd
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /var/backups/etcd/khoi-phuc-thu.db
sudo etcdutl --write-out=table snapshot status /var/backups/etcd/khoi-phuc-thu.db
kubectl -n thu-khoi-phuc delete configmap se-song-lai
kubectl -n thu-khoi-phuc create configmap se-mat --from-literal=ghi=sau-snapshot
kubectl -n thu-khoi-phuc get configmap</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>snapshot save</code> reports that it saved; the <code>snapshot status</code> table has the columns HASH, REVISION, TOTAL KEYS, TOTAL SIZE; the last <code>get configmap</code> in namespace <code>thu-khoi-phuc</code> shows only <code>se-mat</code> (besides <code>kube-root-ca.crt</code>). <strong>Done when</strong> snapshot status reports no error.</p></div>
<p><strong>Step 3 — Run the restore script</strong> (save <code>khoi-phuc.sh</code> from section 5 in your home directory).</p>
<pre><code class="language-bash">cd ~
bash khoi-phuc.sh /var/backups/etcd/khoi-phuc-thu.db</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the snapshot status table first; while it runs, <code>kubectl</code> cannot connect (the apiserver is stopped — normal); at the end <code>grep</code> shows <code>path: /var/lib/etcd-khoi-phuc</code>. <strong>Done when</strong> the script finishes with exit code 0.</p></div>
<p><strong>Step 4 — Check the result.</strong></p>
<pre><code class="language-bash">sudo crictl ps --name '^etcd$'
sudo ls /var/lib/etcd-khoi-phuc/member
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 3; done
kubectl get --raw='/readyz?verbose' | tail -n 5
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  endpoint status -w table
kubectl -n thu-khoi-phuc get configmap
kubectl get nodes
kubectl get pods -A -o wide
kubectl -n kube-system get lease kube-scheduler kube-controller-manager</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> an etcd container Running (a different id from before); the <code>member</code> directory exists; after a while <code>get --raw=/readyz</code> leaves the loop; in namespace <code>thu-khoi-phuc</code> <code>se-song-lai</code> is back and <code>se-mat</code> is <strong>gone</strong>; <code>kubectl get nodes</code> lists the nodes; <code>get --raw='/readyz?verbose'</code> shows <code>[+]</code> lines and ends with <code>readyz check passed</code> (notably <code>[+]etcd ok</code>); <code>endpoint status -w table</code> shows one row with <code>IS LEADER</code> = true and a non-zero <code>RAFT TERM</code> (after a restore the term is usually small, because it is a new etcd cluster); <code>kubectl get pods -A -o wide</code> shows no strange Pending/CrashLoop pods; the two Leases <code>kube-scheduler</code> and <code>kube-controller-manager</code> have a changed <code>HOLDER</code> (see section 7). <strong>Done when</strong> you see exactly that reversed pair of ConfigMaps and <code>readyz</code> reports passed.</p></div>
<p><strong>Step 5 — Restart the components</strong> as the Kubernetes page recommends.</p>
<pre><code class="language-bash">sudo systemctl restart kubelet
sudo crictl stop $(sudo crictl ps --name kube-scheduler -q)
sudo crictl stop $(sudo crictl ps --name kube-controller-manager -q)
sudo crictl ps --name 'kube-scheduler'
sudo crictl ps --name 'kube-controller-manager'
kubectl -n kube-system get pod -l tier=control-plane</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after <code>crictl stop</code>, kubelet recreates the containers: <code>crictl ps</code> shows <code>kube-scheduler</code> and <code>kube-controller-manager</code> with different ids and a fresh uptime; the <code>tier=control-plane</code> pods are Running. <strong>Done when</strong> both components run again and <code>kubectl get nodes</code> still answers normally.</p></div>
<p><strong>Step 6 — Measure time.</strong> Write down: from the moment you moved the manifest to the moment <code>readyz</code> returned ok, how long was it? That number on your VM is your first real RTO — lesson 4.5 uses it.</p>

<h3>9. How it breaks — incidents and the attacker's corner</h3>
<ul>
<li><strong>"We have backups" but cannot restore.</strong> The GitLab.com postmortem of 31 January 2017 (told in lesson 4.2) is the classic example: several layers of backup were unusable when needed. The lesson applies straight to this one: rehearsing a restore is the only thing that turns a file into a backup.</li>
<li><strong>Restore done, Secret encryption key forgotten</strong> — the apiserver cannot decrypt Secrets; the cluster is "alive" but applications lost their passwords.</li>
<li><strong>A "stale" restore treated as current.</strong> An old snapshot brings back RBAC, service accounts or tokens that were already revoked. After a restore, review every security-related change made since the snapshot.</li>
<li><strong>The attacker's corner.</strong> A snapshot contains every Secret (base64, or ciphertext if encryption is on — lessons 4.2/5.5). Anyone who can read the snapshot file and has a few tools can read the Secrets; anyone who can write to <code>/etc/kubernetes/manifests</code> on a control plane can change the program running there (point etcd at other data, change apiserver flags). Both need root on the control plane node, so defence lies in node access, encrypted snapshots, a restricted backup store and access logging.</li>
<li>The community tells many control-plane incidents at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; this lesson does not quote any specific story from there.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — restoring while quorum still exists.</strong> You see one red member and rush to restore a snapshot: you throw away every change since the snapshot on a cluster that was still healthy. First run <code>endpoint health</code> and <code>member list</code> (lesson 4.1) and compare with the table in section 6.</p></div>

<h3>10. With cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS and has no etcd; its "ledger" is <strong>PostgreSQL</strong>. The equivalent job: stop the backend (close the front desk), restore the PostgreSQL data into a clean place, check it, and only then let the backend run again. The order "stop the application → restore → check → start again" is exactly the etcd order. The real incident of 18/08/2026 (<em>building the wrong Dockerfile, API returned 502 for about seven minutes</em>) is different in nature: the fault was in the <em>running image</em>, so a data backup could not save it — just like section 7: an etcd snapshot does not undo a software upgrade of the control plane. The VPS disk dropping to 1.8 GB (18/08/2026) and the 7.6 GB build cache on the disk holding PostgreSQL are lessons about disks; etcd is also sensitive to a full or slow disk (lesson 4.4).</p>
<p>When is it worth learning to restore etcd? When a company <strong>runs its own</strong> clusters (on-premises, banks, enterprise customers). With a managed cluster (EKS/GKE/AKS) the provider keeps the control plane and etcd; you cannot reach the etcd manifest, and "restoring cluster state" turns into configuration in Git plus application-level backup tools. One VPS + Compose + scripts is enough for cuongthai.com's size; but the idea "stop writes → restore into a new place → point back → check" works everywhere. PostgreSQL adds WAL archiving for point-in-time recovery (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">postgresql 15.2</a>).</p>

<h3>11. How it is done at a company</h3>
<ul>
<li><strong>A restore runbook</strong> written in the documentation repo, with every command of this lesson and the etcd/Kubernetes versions of that cluster; scripts like <code>khoi-phuc.sh</code> are reviewed like code.</li>
<li><strong>Periodic restore rehearsals</strong> on a test cluster (built from a real production snapshot), measuring and recording the real RTO; a backup never restored is not yet a backup.</li>
<li><strong>A change request</strong> before touching the control plane; a maintenance window; an approver; and for emergencies a "break-glass" process (an emergency access path that is logged).</li>
<li><strong>kubeadm config files in Git</strong> plus a separate copy of <code>/etc/kubernetes/pki</code> and the Secret encryption key, stored encrypted off the cluster — because the snapshot does not contain them.</li>
<li><strong>Application manifests in Git/GitOps</strong>: after a restore, objects created after the snapshot are re-applied from Git.</li>
<li><strong>Managed clusters:</strong> the provider handles the control plane and etcd; the team still owns upgrades, add-ons, quotas and application data backups.</li>
<li><strong>An intern DevOps in the first week on a project</strong> is usually not allowed to touch production restores; you will be asked to read the runbook, run rehearsals on a test environment with a mentor, and check the markers after a restore.</li>
</ul>

<h3>12. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p>The current CKA curriculum no longer names etcd explicitly, but this skill is real cluster-admin work. Two practice tasks, on your lab VM.</p>
<p><strong>Task 1 (≈ 8 minutes).</strong> A valid snapshot file <code>/opt/backup/e.db</code> exists. Restore it into <code>/var/lib/etcd-new</code> and make the cluster's etcd use that directory. Do not leave the apiserver stopped.</p>
<p><em>Solution:</em></p>
<pre><code class="language-bash">sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /tmp/
sudo etcdutl snapshot restore /opt/backup/e.db --data-dir /var/lib/etcd-new
sudo vi /etc/kubernetes/manifests/etcd.yaml
sudo mv /tmp/kube-apiserver.yaml /etc/kubernetes/manifests/
kubectl get --raw=/readyz</code></pre>
<p>In <code>vi</code> change only the <code>path:</code> line of volume <code>etcd-data</code> to <code>/var/lib/etcd-new</code>. Check:</p>
<pre><code class="language-bash">sudo grep -n 'path:' /etc/kubernetes/manifests/etcd.yaml
sudo ls /var/lib/etcd-new/member
kubectl -n kube-system get pod etcd-$(hostname)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the etcd-data path line is <code>/var/lib/etcd-new</code>; the <code>member</code> directory exists; the etcd pod is Running; <code>readyz</code> returns ok. <strong>Done when</strong> all four are true.</p></div>
<p><strong>Task 2 (≈ 5 minutes, no cluster needed).</strong> An HA cluster has 5 members; two nodes have lost their disks. Do you need to restore the snapshot? Quorum remains (5−2=3 ≥ 3), the cluster can still write ⇒ <strong>no</strong>; remove the two broken members and add new ones. If three nodes fail, quorum is lost ⇒ restore from the snapshot on every member. Check it yourself against the table in section 6.</p>

<h3>13. What interviewers will ask</h3>
<ul>
<li><strong>Intern/fresher — "How do you restore etcd from a snapshot?"</strong> Sample: stop the apiserver, run <code>etcdutl snapshot restore</code> into a new directory, change the hostPath of <code>etcd-data</code> in the manifest, then start the apiserver. <em>Follow-up:</em> why a new directory? (it keeps a way back; etcdutl creates the directory). <em>Common mistake:</em> using <code>etcdctl snapshot restore</code> (deprecated), forgetting to stop the apiserver.</li>
<li><strong>1–2 years — "After a restore, where is the deployment created after the snapshot?"</strong> Sample: gone from the API; objects deleted after the snapshot come back; PV contents do not rewind. <em>Follow-up:</em> how do you reduce the loss? (more frequent snapshots by RPO, manifests in Git). <em>Common mistake:</em> assuming a restore also returns disk data.</li>
<li><strong>1–2 years — "A 3-control-plane cluster lost one node; do you restore the snapshot?"</strong> Sample: no, quorum remains; remove the broken member and add a new one. <em>Follow-up:</em> and if two nodes are lost? (quorum lost ⇒ restore every member from the same snapshot, new token). <em>Common mistake:</em> restoring one member and expecting the others to sync.</li>
<li><strong>3+ years — "Design the restore process for a production cluster."</strong> Sample: backups by RPO + encryption + off-site; a runbook; rehearsals that measure RTO; separate backups of PKI and the encryption key; the order stop–restore–start–restart components; reconcile with GitOps. <em>Follow-up:</em> how does a managed cluster differ? <em>Common mistake:</em> talking only about the snapshot and forgetting certificates, the Secret key and PV data.</li>
</ul>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">Lesson 4.4</a>: etcd maintenance — compaction, defrag, space quota; common reasons you need a rescue.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">Lesson 4.5</a>: the disaster drill — losing a control plane node, the rescue order, timing it.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">Lesson 10.3</a>: debugging a broken control plane with crictl.</li>
<li>The <a href="/courses/distributed-systems">distributed-systems</a> course: Raft and etcd in depth; the <a href="/roadmap/devops">DevOps</a> roadmap.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run steps 1–2 of section 8 on your lab cluster: create <code>se-song-lai</code>, take the snapshot, then delete it and create <code>se-mat</code>.</li>
<li>Run <code>node chay/cka-4-3-khoi-phuc/01-kiem-manifest.mjs</code> in the lesson folder; open <code>etcd-sau-dung.yaml</code>, break it yourself and run again to watch the tool catch the error.</li>
<li>Run steps 3–4 (the restore script) and record the time from moving the manifest to <code>readyz</code> ok.</li>
<li>Run step 5 (restart scheduler, controller-manager, kubelet) and check the nodes.</li>
<li>Write 5 lines "what I must do after a restore" for your cluster: Git, PKI, encryption key, PVs.</li>
</ol><p><strong>Done when:</strong> after the restore namespace <code>thu-khoi-phuc</code> has <code>se-song-lai</code> and no <code>se-mat</code>; <code>kubectl get nodes</code> returns the list; you have an RTO figure of your own.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">etcdutl</span><span class="v">Restores and checks snapshots directly on files, with no connection to a running etcd.</span></div>
<div class="kv"><span class="k">snapshot restore</span><span class="v">Builds an etcd data directory from a snapshot file; overwrites member ID and cluster ID.</span></div>
<div class="kv"><span class="k">data directory</span><span class="v">Where etcd stores its data (the member subdirectory); restore into a new one.</span></div>
<div class="kv"><span class="k">hostPath</span><span class="v">A volume type that mounts a node directory into a container; here, the field to change in the etcd manifest.</span></div>
<div class="kv"><span class="k">static pod</span><span class="v">A pod run by kubelet from a file in /etc/kubernetes/manifests, without the apiserver.</span></div>
<div class="kv"><span class="k">quorum</span><span class="v">⌊n/2⌋+1 members; without it etcd cannot write.</span></div>
<div class="kv"><span class="k">RTO (recovery time objective)</span><span class="v">How long until the cluster runs again; measure it by rehearsal.</span></div>
<div class="kv"><span class="k">mirror pod</span><span class="v">The API-visible copy of a static pod; deleting it does not stop the static pod.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Order: stop every apiserver → restore every etcd → start again → restart scheduler, controller-manager, kubelet.</li>
<li><code>etcdutl snapshot restore --data-dir &lt;new directory&gt;</code> works on files; <code>etcdctl snapshot restore</code> is deprecated.</li>
<li>Change only the <code>hostPath</code> of volume <code>etcd-data</code> in the manifest; mountPath and <code>--data-dir</code> must agree and stay as they are.</li>
<li>Multi-member: every member the same snapshot, a new shared token, each its own <code>--name</code> and peer URL — and only when quorum is lost.</li>
<li>After a restore: created-after-snapshot is gone, deleted-after-snapshot comes back; PVs, PKI and the encryption key live outside the snapshot.</li>
<li>Restoring a snapshot does not undo a software upgrade; a backup that was never rehearsed is not yet a backup.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page: the order stop apiserver → restore etcd → restart, the etcdutl snapshot restore command, and editing the hostPath of etcd-data in the manifest.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Restoring a multi-member cluster (--name, --initial-cluster, --initial-cluster-token…), hash checks and --skip-hash-check.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The temporary backup folders kubeadm writes under /etc/kubernetes/tmp during an upgrade — and why restoring a snapshot is not an "undo upgrade" button.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of database outage of January 31</span><span class="lc-sub">GitLab's own post-incident report (told in lesson 4.2): backups existed but could not be restored — the reason to rehearse restores.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Khôi phục etcd</span>
<h2>Khôi phục etcd là "dựng lại sổ cái từ bản chụp vào một ngăn kéo mới rồi chỉ lối cho kubelet" — và phải dừng apiserver trước, nếu không cụm đang sống sẽ đè lên bản khôi phục</h2>
<p class="lead">Bài 4.2 cho bạn một tệp snapshot đáng tin. Bài này dùng nó để cứu cụm: <strong>dừng apiserver</strong> (quầy lễ tân), chạy <code>etcdutl snapshot restore</code> vào <strong>thư mục dữ liệu mới</strong>, sửa <strong>manifest static pod</strong> của etcd để nó đọc thư mục mới, rồi bật apiserver lại. Bạn cũng biết cách làm với cụm etcd nhiều thành viên, và — phần ít ai nói — <em>tài nguyên tạo sau snapshot đi đâu</em>. Học xong bạn có một script khôi phục, một công cụ kiểm manifest chạy thật, và lệnh để tự khôi phục trên 3 máy ảo của mình.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-4-3-khoi-phuc/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-4-3-khoi-phuc/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a>: <code>etcdctl snapshot save</code> chụp một ảnh nhất quán tại một revision; <code>etcdutl snapshot status</code> kiểm tệp; tệp phải được mã hoá và cất ngoài node. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">bài 4.1</a> bạn đã lấy được đường dẫn chứng chỉ và thư mục dữ liệu từ manifest static pod; ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">bài 1.3</a> bạn biết etcd là nguồn sự thật duy nhất và cần quorum để ghi.</p></div>
<p>Bài này <strong>không</strong> dạy lại cách chụp snapshot hay đọc chứng chỉ. Nó đi vào ba việc mới: (a) thứ tự và lý do của việc khôi phục, (b) vì sao phải khôi phục vào thư mục <em>mới</em> và sửa manifest ra sao, (c) hệ quả: cụm "quay ngược thời gian" về lúc chụp.</p>
<p>Liên tưởng xuyên bài: etcd là <strong>sổ cái gốc trong két sắt</strong> của toà nhà. Snapshot là bản photo sổ cái. Khôi phục = đem bản photo, sao thành <em>một cuốn sổ mới</em> đặt vào <em>ngăn kéo mới</em>, rồi sửa tấm bảng chỉ đường của quản lý tầng (kubelet) để từ nay mọi người mở ngăn kéo mới. Quầy lễ tân (apiserver) phải đóng cửa suốt lúc đó, kẻo có người ghi thêm vào cuốn sổ đang bị thay.</p>

<h3>2. Khôi phục thật sự làm gì — và nó KHÔNG làm gì</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tệp snapshot (.db)</span><span class="lz-d">Ảnh chụp từ bài 4.2, đã kiểm bằng snapshot status.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">etcdutl snapshot restore</span><span class="lz-d">Đọc tệp, ghi ra một thư mục dữ liệu etcd hoàn chỉnh. Không nối mạng, không cần etcd đang chạy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thư mục dữ liệu MỚI</span><span class="lz-d">Ví dụ /var/lib/etcd-khoi-phuc. Thư mục cũ nằm yên để quay lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa manifest etcd</span><span class="lz-d">hostPath của volume etcd-data trỏ sang thư mục mới; kubelet tự tạo lại pod.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bật lại apiserver</span><span class="lz-d">Cụm tiếp tục từ trạng thái lúc chụp.</span></div>
</div>
<p><code>etcdutl</code> là công cụ làm việc <strong>trực tiếp trên tệp</strong> (offline): nó đọc snapshot và dựng thư mục dữ liệu, không nói chuyện với một tiến trình etcd nào. Đó là lý do lệnh khôi phục không cần ba cờ chứng chỉ như <code>etcdctl</code> — không có kết nối TLS nào cả. Theo trang Kubernetes "Operating etcd clusters", dùng <code>etcdctl</code> để khôi phục đã bị đánh dấu deprecated (không khuyến khích, sẽ bị gỡ) từ etcd v3.5.x và dự kiến gỡ ở v3.6; hãy dùng <code>etcdutl</code>.</p>
<p><strong>Lấy <code>etcdutl</code> ở đâu?</strong> Nó nằm trong <em>cùng gói release</em> <code>etcd-vX.Y.Z-linux-amd64.tar.gz</code> với <code>etcdctl</code> (giải nén ra cả hai tệp <code>etcdctl</code> và <code>etcdutl</code>). Nếu ở 4.1/4.2 bạn chỉ chép <code>etcdctl</code> ra <code>/usr/local/bin</code>, hãy chép luôn <code>etcdutl</code> từ cùng thư mục đã giải nén, cùng phiên bản.</p>
<pre><code class="language-bash">etcdutl snapshot restore snapshot.db --data-dir /var/lib/etcd-khoi-phuc</code></pre>
<p>Theo trang đó, <code>&lt;data-dir&gt;</code> là thư mục "sẽ được tạo trong quá trình khôi phục". Nếu bạn muốn dùng lại tên thư mục cũ thì phải dừng etcd và xoá thư mục đó trước — việc nguy hiểm vì bạn mất luôn đường lui. Vì vậy cách an toàn là <strong>luôn khôi phục sang tên mới</strong> và để thư mục cũ nguyên đó.</p>
<p>Khôi phục <strong>không</strong> làm những việc sau — nhiều người tưởng có:</p>
<ul>
<li>Không đụng vào <code>/etc/kubernetes/pki</code> (chứng chỉ) hay các tệp <code>*.conf</code> — chúng không nằm trong snapshot; nếu mất node thì phải có bản sao riêng của chúng.</li>
<li>Không hoàn tác việc nâng cấp phiên bản: nó chỉ trả <em>dữ liệu đối tượng</em> về lúc chụp, còn tệp thực thi và manifest của control plane vẫn là bản mới (xem mục 7).</li>
<li>Không đưa dữ liệu trong ổ đĩa của ứng dụng (PersistentVolume) quay về — PV chỉ là bản ghi trong etcd trỏ tới ổ thật; nội dung ổ là chuyện khác (xem mục 7).</li>
</ul>
<p>Ghi chú về xác minh: <code>etcdutl snapshot restore</code> kiểm hash của snapshot. Tệp do <code>snapshot save</code> tạo ra có hash; chỉ khi bạn tự sao chép tệp <code>member/snap/db</code> từ một thư mục dữ liệu (không có hash) thì mới cần cờ <code>--skip-hash-check</code> (theo mục Disaster recovery của etcd v3.5). Đừng bật cờ đó cho một snapshot bình thường — nó tắt đúng chốt chặn bắt tệp hỏng.</p>

<h3>3. Dừng apiserver trước — thứ tự bắt buộc</h3>
<p>Trang Kubernetes ghi rõ thứ tự: <strong>dừng mọi instance kube-apiserver → khôi phục trạng thái ở mọi instance etcd → khởi động lại mọi instance kube-apiserver</strong>; và nói thẳng: nếu có API server đang chạy thì đừng cố khôi phục etcd. Dự án cũng khuyên khởi động lại kube-scheduler, kube-controller-manager và kubelet để chúng không dựa vào dữ liệu cũ; trong lúc khôi phục, các thành phần quan trọng sẽ mất khoá lãnh đạo (leader lock) và tự khởi động lại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dừng apiserver</span><span class="lz-d">Mọi bản, trên mọi control plane. Quầy lễ tân đóng cửa.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Khôi phục etcd</span><span class="lz-d">Mọi thành viên, cùng một snapshot.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bật etcd + apiserver</span><span class="lz-d">Chờ etcd lên rồi mới trả apiserver.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Khởi động lại phần còn lại</span><span class="lz-d">scheduler, controller-manager, kubelet.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Kiểm và đối chiếu</span><span class="lz-d">Cái gì mất, cái gì hiện lại (mục 7).</span></div>
</div>
<p><strong>Vì sao.</strong> apiserver là thứ duy nhất ghi vào etcd, và nó cùng các thành phần khác giữ trong bộ nhớ một "bức ảnh" của cụm theo revision cũ. Nếu etcd bị thay bằng dữ liệu của quá khứ mà các bên vẫn đang chạy, họ có thể ghi/đọc dựa trên trạng thái không còn đúng. Trang Kubernetes tóm bằng câu "để chúng không dựa vào dữ liệu cũ" — bài này không khẳng định cơ chế sâu hơn mức đó.</p>
<p><strong>Dừng một static pod bằng cách nào?</strong> Từ bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> bạn biết: kubelet theo dõi thư mục <code>/etc/kubernetes/manifests</code> và tự chạy mọi manifest trong đó. Muốn dừng apiserver, <strong>dời tệp <code>kube-apiserver.yaml</code> ra khỏi thư mục đó</strong>; kubelet thấy tệp biến mất sẽ dừng container. Đợi tới khi <code>crictl ps</code> không còn container <code>kube-apiserver</code> mới làm bước tiếp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "kubectl delete pod kube-apiserver-…" không dừng được apiserver.</strong> Pod bạn thấy trong <code>kubectl get pod -n kube-system</code> chỉ là bản "phản chiếu" (mirror pod) của static pod; kubelet đọc tệp manifest mới là nguồn thật, xoá bản phản chiếu thì kubelet tạo lại. Hơn nữa, khi cụm hỏng, <code>kubectl</code> thường không còn gọi được. Cách dừng đúng: dời manifest ra ngoài thư mục theo dõi — và đặt nó ở thư mục anh em như <code>/etc/kubernetes/manifests-tam</code>, đừng để thêm tệp <code>.bak</code> ngay trong <code>manifests/</code> vì kubelet có thể đọc nhầm.</p></div>

<h3>4. Khôi phục vào thư mục mới rồi trỏ manifest</h3>
<p>Nhắc lại từ bài 4.1: manifest etcd của kubeadm có <strong>ba nơi nói về thư mục dữ liệu</strong>, và chúng phải khớp nhau (chỉ hostPath là chỗ đổi; hai nơi còn lại giữ nguyên):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">hostPath của volume etcd-data</div><div class="lz-nsub">Thư mục THẬT trên node (ví dụ /var/lib/etcd). Đây là chỗ cần đổi sang thư mục mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">volumeMounts.mountPath</div><div class="lz-nsub">Chỗ thư mục đó hiện ra TRONG container (/var/lib/etcd). Giữ nguyên.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">cờ --data-dir=…</div><div class="lz-nsub">Nơi tiến trình etcd trong container đọc dữ liệu. Phải trùng mountPath. Giữ nguyên.</div></div></div>
</div>
<p>Cách ít sai nhất, và đúng với trang Kubernetes ("đổi <code>volumes.hostPath.path</code> của <code>name: etcd-data</code> sang thư mục khôi phục"): <strong>chỉ đổi hostPath</strong>. Bên trong container, etcd vẫn thấy <code>/var/lib/etcd</code> như cũ, nhưng đó giờ là thư mục khôi phục. Sau khi sửa, kubelet phát hiện manifest đổi và tạo lại pod etcd (trang cũng nói bạn có thể xoá pod hoặc <code>systemctl restart kubelet</code> để chắc chắn).</p>
<p>Công cụ chạy thật dưới đây đọc <strong>chính các tệp YAML của bài</strong> (manifest etcd mẫu giống kubeadm, một bản sửa đúng, một bản sửa sai) bằng js-yaml và kiểm ba nơi có khớp không. Đây là kiểm tĩnh trên tệp, không phải kubelet hay etcd thật:</p>
<div class="out">KIỂM TĨNH manifest static pod (không phải kubelet thật) — quy tắc: trang Operating etcd clusters, mục Restoring: đổi volumes.hostPath.path của etcd-data
--- A. đúng — chỉ đổi hostPath: Pod/etcd (etcd-sau-dung.yaml)
  --data-dir trong container : /var/lib/etcd
  mountPath khớp --data-dir   : có (volume etcd-data)
  hostPath của etcd-data      : /var/lib/etcd-khoi-phuc  [trước: /var/lib/etcd]
  ✓ etcd sẽ đọc thư mục khôi phục (hostPath đã đổi, mountPath khớp --data-dir)
--- B. sai — đổi cờ --data-dir, quên volume: Pod/etcd (etcd-sau-sai.yaml)
  --data-dir trong container : /var/lib/etcd-khoi-phuc
  mountPath khớp --data-dir   : KHÔNG
  hostPath của etcd-data      : (không có)  [trước: /var/lib/etcd]
  ✗ --data-dir=/var/lib/etcd-khoi-phuc không có volumeMount nào trùng mountPath ⇒ etcd ghi vào lớp ghi tạm của container, mất khi pod tạo lại</div>
<p>Bản B là lỗi rất hay gặp khi gõ vội: đổi cờ <code>--data-dir</code> mà quên volume. Khi đó đường dẫn mới không gắn với thư mục nào trên node, nên etcd ghi vào lớp ghi tạm của container và <strong>mất sạch khi pod được tạo lại</strong> — nguy hiểm vì cụm nhìn "chạy bình thường" một lúc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa hostPath mà etcd vẫn đọc dữ liệu cũ.</strong> Thường do: (1) sửa nhầm tệp bản sao ở chỗ khác (không phải <code>/etc/kubernetes/manifests/etcd.yaml</code>); (2) sửa dòng <code>path:</code> của volume <code>etcd-certs</code> thay vì <code>etcd-data</code> (hai volume cùng có dòng <code>path:</code>); (3) lệnh restore chạy vào thư mục khác với thư mục bạn ghi trong manifest. Cách tránh: sau khi sửa, chạy <code>grep -n path:</code> trên manifest và <code>ls</code> thư mục mới — phải thấy thư mục con <code>member</code>.</p></div>
<div class="callout warn"><p><strong>Cụm kubeadm — nhớ một việc nữa.</strong> Trang Kubernetes dặn: với cụm kubeadm, đặt <code>etcd.local.dataDir</code> trong ConfigMap <code>kubeadm-config</code> thành thư mục khôi phục. Lý do dễ hiểu: kubeadm sinh manifest etcd từ cấu hình đó, nên nếu để nguyên, lần kubeadm sinh lại manifest (ví dụ khi nâng cấp ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a>) có thể đưa đường dẫn về chỗ cũ. Bài này không tự khẳng định cơ chế chi tiết — hãy đọc trang và ghi việc này vào runbook.</p></div>
<p>Cho cụm một node (như cụm kubeadm tối thiểu), trang Kubernetes chỉ dùng cờ <code>--data-dir</code>. Nhưng nếu chỉ có <code>--data-dir</code>, member ghi trong dữ liệu khôi phục mang tên mặc định <code>default</code> với peer URL <code>http://localhost:2380</code>, lệch với <code>--name=&lt;host&gt;</code> và peer URL thật trong manifest: cụm một node thường vẫn chạy, nhưng <code>member list</code> hiện tên và địa chỉ sai, và bạn không thêm được thành viên mới sau này. Vì vậy hãy truyền thêm <code>--name</code>, <code>--initial-cluster</code>, <code>--initial-advertise-peer-urls</code> khớp đúng manifest (đoạn dưới; script ở mục 5 tự đọc ba giá trị đó từ <code>etcd.yaml</code>); với cụm nhiều thành viên thì <strong>bắt buộc</strong> (mục 6).</p>
<pre><code class="language-bash">sudo etcdutl snapshot restore /var/backups/etcd/khoi-phuc-thu.db &#92;
  --data-dir /var/lib/etcd-khoi-phuc &#92;
  --name cp1 &#92;
  --initial-cluster cp1=https://10.0.0.11:2380 &#92;
  --initial-advertise-peer-urls https://10.0.0.11:2380</code></pre>

<h3>5. Một script khôi phục cho một node — và kiểm cú pháp</h3>
<p>Gói các bước 1–5 của mục 3–4 thành một script để lúc hoảng loạn bạn không gõ sai. Script có ba chốt an toàn: kiểm snapshot trước khi đụng vào cụm; <code>test ! -e</code> từ chối nếu thư mục mới đã tồn tại; đợi container etcd <em>mới</em> (id khác id cũ) rồi mới trả apiserver. Nó cũng tự đọc <code>--name</code>, <code>--initial-cluster</code>, <code>--initial-advertise-peer-urls</code> từ <code>etcd.yaml</code> và truyền vào lệnh restore, để member trong dữ liệu mới khớp manifest (thiếu một giá trị là script dừng ngay).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
SNAP="&#36;{1:?cách dùng: khoi-phuc.sh /duong/dan/snapshot.db}"
NEW=/var/lib/etcd-khoi-phuc
PARK=/etc/kubernetes/manifests-tam
MAN=/etc/kubernetes/manifests

# Đọc tên, peer URL và danh sách cụm từ CHÍNH manifest etcd để dữ liệu khôi phục khớp manifest
flag() { sudo sed -n "s#^ *- --$1=##p" "$MAN/etcd.yaml" | head -n1; }
NAME="$(flag name)"; PEER="$(flag initial-advertise-peer-urls)"; CLUSTER="$(flag initial-cluster)"
: "&#36;{NAME:?--name not found in etcd.yaml}" "&#36;{PEER:?peer url not found in etcd.yaml}" "&#36;{CLUSTER:?initial-cluster not found in etcd.yaml}"

# B1. Kiểm bản sao lưu TRƯỚC khi đụng vào cụm
sudo etcdutl --write-out=table snapshot status "$SNAP"

# B2. Dừng apiserver: dời manifest ra ngoài thư mục kubelet theo dõi
sudo mkdir -p "$PARK"
sudo mv "$MAN/kube-apiserver.yaml" "$PARK/"
while [ -n "$(sudo crictl ps --name kube-apiserver -q)" ]; do sleep 2; done

# B3. Khôi phục vào thư mục MỚI (thư mục cũ giữ nguyên để quay lại); truyền đủ 3 cờ định danh
test ! -e "$NEW"
sudo etcdutl snapshot restore "$SNAP" --data-dir "$NEW" &#92;
  --name "$NAME" --initial-cluster "$CLUSTER" --initial-advertise-peer-urls "$PEER" --bump-revision 1000000000 --mark-compacted

# B4. Trỏ manifest etcd sang thư mục mới: chỉ đổi hostPath của volume etcd-data
sudo cp "$MAN/etcd.yaml" "$PARK/etcd.yaml.truoc"
OLD="$(sudo crictl ps --name '^etcd$' -q)"
sudo sed -i "s#^&#92;( *path: &#92;)/var/lib/etcd$#&#92;1$NEW#" "$MAN/etcd.yaml"
sudo grep -n "path:" "$MAN/etcd.yaml"

# B5. Chờ etcd lên lại, rồi trả apiserver về chỗ cũ
until NOW="$(sudo crictl ps --name '^etcd$' -q)"; [ -n "$NOW" ] &amp;&amp; [ "$NOW" != "$OLD" ]; do sleep 2; done
sudo mv "$PARK/kube-apiserver.yaml" "$MAN/"</code></pre>
<p>Máy soạn không có etcd, crictl hay systemd nên script này <strong>không chạy được ở đây</strong>; điều chạy thật là kiểm cú pháp bằng <code>bash -n</code> (không thực thi lệnh nào) và so hai bản VI/EN chỉ khác chú thích:</p>
<div class="out">bash -n khoi-phuc.vi.sh: cú pháp hợp lệ
bash -n khoi-phuc.en.sh: cú pháp hợp lệ
số dòng lệnh (bỏ dòng trống và chú thích):
  khoi-phuc.vi.sh: 21
  khoi-phuc.en.sh: 21
hai bản chỉ khác phần chú thích: đúng</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo control plane của bạn, cần thấy:</strong> script chạy hết mà không báo lỗi; <code>grep -n path:</code> ở bước 4 cho thấy dòng của <code>etcd-data</code> đã là <code>/var/lib/etcd-khoi-phuc</code> còn dòng <code>etcd-certs</code> giữ <code>/etc/kubernetes/pki/etcd</code>. <strong>Đạt khi</strong>: sau vài chục giây <code>kubectl get --raw=/readyz</code> trả <code>ok</code>.</p></div>
<div class="callout danger"><p>Chỉ chạy trên máy ảo lab của bạn. Trên cụm thật, script này tạm dừng toàn bộ API của cụm; ở công ty phải có change request (phiếu xin thay đổi) và người duyệt, xem mục 11.</p></div>

<h3>6. Khôi phục cụm etcd nhiều thành viên</h3>
<p>Cụm HA có 3 (hoặc 5) control plane, mỗi nơi một thành viên etcd (kiểu "chung node", xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">bài 2.5</a>). Câu hỏi đầu tiên không phải "lệnh gì" mà là <strong>"có cần khôi phục không?"</strong>. Nhớ quorum Raft = đa số = ⌊n/2⌋+1: hội đồng 3 người vắng 1 vẫn biểu quyết được. Bảng dưới sinh từ chương trình tính thật (chỉ là phép tính quorum, không có etcd):</p>
<div class="out">Bảng quyết định (tính thuần túy, quorum = ⌊n/2⌋+1):
n thành viên | quorum | mất k | còn ghi được? | việc cần làm
1            | 1      | 0     | có            | không cần
1            | 1      | 1     | KHÔNG         | mất quorum: khôi phục từ snapshot trên MỌI thành viên
3            | 2      | 0     | có            | không cần
3            | 2      | 1     | có            | KHÔNG khôi phục snapshot: gỡ thành viên hỏng + thêm thành viên mới
3            | 2      | 2     | KHÔNG         | mất quorum: khôi phục từ snapshot trên MỌI thành viên
3            | 2      | 3     | KHÔNG         | mất quorum: khôi phục từ snapshot trên MỌI thành viên
5            | 3      | 0     | có            | không cần
5            | 3      | 1     | có            | KHÔNG khôi phục snapshot: gỡ thành viên hỏng + thêm thành viên mới
5            | 3      | 2     | có            | KHÔNG khôi phục snapshot: gỡ thành viên hỏng + thêm thành viên mới</div>
<p>Đọc bảng: <strong>còn quorum</strong> (mất 1 trên 3, hoặc mất 1–2 trên 5) thì cụm vẫn ghi được; đừng khôi phục snapshot, mà <em>gỡ thành viên hỏng rồi thêm thành viên mới</em> (việc này nằm ở tài liệu "runtime reconfiguration" của etcd — bài 4.5 diễn tập thứ tự cứu). Khôi phục từ snapshot là cho khi <strong>mất quorum</strong> hoặc dữ liệu bị hỏng/xoá nhầm ở mọi thành viên. Khôi phục khi cụm còn khoẻ sẽ vứt bỏ các thay đổi mới một cách vô ích.</p>
<p>Khi buộc phải khôi phục cụm nhiều thành viên, theo mục Disaster recovery của etcd v3.5: <strong>mọi thành viên phải khôi phục từ CÙNG một snapshot</strong>, và lệnh restore ghi đè một số metadata của snapshot (cụ thể là member ID và cluster ID) — nghĩa là bạn đang tạo ra một cụm etcd <em>mới</em> từ dữ liệu cũ, không phải "đánh thức" cụm cũ. Vì vậy mỗi thành viên cần: <code>--name</code> (đúng tên trong manifest của nó), <code>--initial-cluster</code> (danh sách đầy đủ <em>mọi</em> thành viên), <code>--initial-cluster-token</code> (một token mới, giống nhau ở mọi thành viên) và <code>--initial-advertise-peer-urls</code> (địa chỉ peer của riêng nó). Chương trình dưới đọc <code>thanh-vien.yaml</code> và sinh sẵn ba lệnh (địa chỉ 10.0.0.x là mẫu):</p>
<div class="out">MỘT snapshot (/var/backups/etcd/etcd-manual.db), MỘT token (etcd-khoi-phuc-2026-12), 3 thành viên ⇒ 3 lệnh, mỗi lệnh chạy trên máy của chính thành viên đó:

# trên cp1 (10.0.0.11)
etcdutl snapshot restore /var/backups/etcd/etcd-manual.db &#92;
  --data-dir /var/lib/etcd-khoi-phuc &#92;
  --name cp1 &#92;
  --initial-cluster cp1=https://10.0.0.11:2380,cp2=https://10.0.0.12:2380,cp3=https://10.0.0.13:2380 &#92;
  --initial-cluster-token etcd-khoi-phuc-2026-12 &#92;
  --initial-advertise-peer-urls https://10.0.0.11:2380</div>
<p><strong>Các cờ "bootstrap" chỉ có tác dụng lúc restore.</strong> <code>--initial-cluster</code> và <code>--initial-cluster-token</code> được ghi vào dữ liệu ngay khi chạy <code>snapshot restore</code>. Khi etcd khởi động lại với thư mục dữ liệu đã có sẵn, nó bỏ qua các cờ bootstrap trong dòng lệnh, nên manifest kubeadm (vốn không có <code>--initial-cluster-token</code>) <strong>không cần sửa</strong> chúng — trình tự bên dưới chỉ đổi hostPath. Điều cần đúng là <code>--name</code> và peer URL của chính node đó, vì hai giá trị này được ghi vào metadata của member và phải trùng với manifest.</p>
<p>…cp2 và cp3 giống hệt, chỉ khác <code>--name</code> và địa chỉ peer của mình. Trình tự trên cụm 3 control plane:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mọi node</span><span class="lz-v">Dời cả kube-apiserver.yaml lẫn etcd.yaml ra thư mục tạm; chờ crictl không còn container của hai thành phần này.</span></div>
<div class="lz-layer"><span class="lz-k">Từng node</span><span class="lz-v">Chép CÙNG tệp snapshot tới; chạy lệnh restore của riêng node đó (name/peer-url riêng, token chung).</span></div>
<div class="lz-layer"><span class="lz-k">Từng node</span><span class="lz-v">Sửa hostPath của etcd-data trong etcd.yaml (đang ở thư mục tạm), trả etcd.yaml về manifests/.</span></div>
<div class="lz-layer"><span class="lz-k">Một node</span><span class="lz-v">Kiểm endpoint health --cluster và member list: đủ thành viên, có leader.</span></div>
<div class="lz-layer"><span class="lz-k">Mọi node</span><span class="lz-v">Trả kube-apiserver.yaml về; rồi khởi động lại scheduler, controller-manager, kubelet.</span></div>
</div>
<p>Khối lệnh đầu chạy trên từng node: dời hai manifest, <strong>đợi vòng <code>while</code> cho tới khi <code>crictl</code> không còn container của cả hai thành phần</strong> (nếu chạy restore khi etcd còn dừng dở, bạn khôi phục dưới chân một tiến trình đang ghi), (<em>giữa đó là lệnh restore riêng của node, mục trên</em>), rồi sửa hostPath và trả etcd.yaml về. Khối thứ hai chạy trên một node khi cả ba etcd đã lên:</p>
<pre><code class="language-bash">sudo mkdir -p /etc/kubernetes/manifests-tam
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /etc/kubernetes/manifests-tam/
sudo mv /etc/kubernetes/manifests/etcd.yaml /etc/kubernetes/manifests-tam/
while [ -n "$(sudo crictl ps -q --name 'kube-apiserver|etcd')" ]; do sleep 2; done
sudo sed -i 's#^&#92;( *path: &#92;)/var/lib/etcd$#&#92;1/var/lib/etcd-khoi-phuc#' /etc/kubernetes/manifests-tam/etcd.yaml
sudo mv /etc/kubernetes/manifests-tam/etcd.yaml /etc/kubernetes/manifests/</code></pre>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  endpoint health --cluster
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  member list -w table
sudo mv /etc/kubernetes/manifests-tam/kube-apiserver.yaml /etc/kubernetes/manifests/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm HA 3 node của bạn, cần thấy:</strong> <code>endpoint health --cluster</code> liệt kê 3 endpoint đều healthy; <code>member list -w table</code> có 3 dòng status <code>started</code> với tên cp1, cp2, cp3. <strong>Đạt khi</strong>: cả ba lệnh xong và <code>kubectl get nodes</code> trả về danh sách node. Nếu bạn chỉ có kind/một node, làm mục 8 thay thế.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ khôi phục một node rồi để các node kia "tự đồng bộ".</strong> Khôi phục tạo cụm etcd mới (member ID và cluster ID bị ghi đè), nên một thành viên còn dữ liệu cũ không thể ghép vào đúng cụm mới. Trang etcd yêu cầu mọi thành viên khôi phục từ cùng một snapshot. Token mới giúp tránh việc nhầm lẫn giữa các cụm cũ và mới.</p></div>

<h3>7. Sau khôi phục: tài nguyên tạo sau snapshot đi đâu</h3>
<p>Khôi phục đưa trạng thái cụm về <strong>đúng lúc chụp</strong>, không hơn không kém. Hãy nhìn khoảng cách đó như khoảng RPO của bài 4.2: mọi thứ đổi sau thời điểm chụp "bốc hơi" khỏi API. Chương trình dưới đọc <code>lich-su-cum.yaml</code> (lịch sử mẫu có 8 đối tượng; snapshot ở revision 120, cụm chết ở revision 170) và liệt kê từng đối tượng — <strong>đây là mô phỏng</strong>: nó chỉ áp dụng quy tắc "trạng thái = trạng thái tại revision chụp", bỏ qua kubelet thật, dữ liệu ổ đĩa và cache của controller.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/
snapshot chụp ở revision 120; cụm chết ở revision 170; 50 thay đổi sau snapshot sẽ không có trong bản khôi phục

đối tượng              | trước | sau   | kết quả                        
Deployment/labflow-api | có    | có    | giữ nguyên                     
ConfigMap/labflow-cfg  | có    | có    | giữ nguyên                     
Deployment/ban-thu-cu  | không | không | không có                       
Deployment/labflow-web | không | có    | HIỆN LẠI (đã xoá sau snapshot) 
Deployment/labflow-iot | có    | không | MẤT khỏi API (tạo sau snapshot)
Secret/iot-token       | có    | không | MẤT khỏi API (tạo sau snapshot)
PVC/pg-data            | có    | có    | giữ nguyên                     
Node/worker3           | có    | không | MẤT khỏi API (tạo sau snapshot)

Phía node (theo mô tả hành vi của kubelet — kiểm lại bằng crictl ps trên máy bạn):
  container của labflow-iot: vẫn chạy trên node, nhưng API không còn biết tới ⇒ dọn khi kubelet đồng bộ lại
  node worker3: kubelet vẫn chạy nhưng đối tượng Node không còn ⇒ khởi động lại kubelet để nó đăng ký lại</div>
<p>Ba nhóm kết quả cần thuộc:</p>
<table>
<thead><tr><th>Nhóm</th><th>Chuyện gì xảy ra</th><th>Việc của bạn</th></tr></thead>
<tbody>
<tr><td>Tạo SAU snapshot (Deployment, Secret…)</td><td>Biến mất khỏi API. Container của nó có thể còn chạy trên node một lúc, nhưng cụm không còn biết tới.</td><td>Tạo lại từ Git/manifest gốc. Đây là lý do "đối tượng nào cũng có trong Git" quan trọng.</td></tr>
<tr><td>Xoá SAU snapshot</td><td>HIỆN LẠI như chưa từng bị xoá — kể cả thứ bạn xoá vì lý do bảo mật hay vì nó gây lỗi.</td><td>Đối chiếu nhật ký thay đổi và xoá lại.</td></tr>
<tr><td>Node nhập cụm sau snapshot</td><td>Đối tượng Node không còn; kubelet trên node vẫn chạy.</td><td>Khởi động lại kubelet (trang Kubernetes khuyên khởi động lại kubelet); kubelet khởi động sẽ đăng ký node lại. Kiểm bằng <code>kubectl get nodes</code>. Cần node còn tin được chứng chỉ của cụm.</td></tr>
</tbody></table>
<p><strong>Còn gì nằm ngoài etcd?</strong></p>
<ul>
<li><strong>Dữ liệu trong ổ PV.</strong> Snapshot chỉ có bản ghi PV/PVC. Ổ đĩa không quay ngược; một cơ sở dữ liệu chạy trên PV vẫn giữ dữ liệu mới nhất, có thể không khớp với phiên bản đối tượng đang chạy. Sao lưu dữ liệu ổ thuộc chương 9 (snapshot volume).</li>
<li><strong>Khoá mã hoá Secret.</strong> Nếu cụm bật mã hoá Secret khi lưu (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5</a>), snapshot chứa bản đã mã hoá; thiếu tệp <code>EncryptionConfiguration</code> với khoá cũ thì apiserver không đọc nổi Secret. Cất khoá riêng, song song và có sẵn khi khôi phục (đã nhấn ở bài 4.2).</li>
<li><strong>Chứng chỉ và kubeconfig</strong> (<code>/etc/kubernetes/pki</code>, <code>*.conf</code>) — nằm ở đĩa node, không ở snapshot. Khôi phục trên node mới mà không có chúng thì không dựng lại được control plane.</li>
<li><strong>Phiên bản phần mềm.</strong> Trang kubeadm-upgrade nói kubeadm ghi bản sao lưu tạm vào <code>/etc/kubernetes/tmp</code> khi nâng cấp (<code>kubeadm-backup-etcd</code>, <code>kubeadm-backup-manifests</code>). Restore snapshot không đổi tệp thực thi hay manifest control plane. Nâng cấp hỏng thì cách của kubeadm là chạy lại lệnh (nó idempotent — chạy nhiều lần cùng kết quả) hoặc khôi phục thủ công từ thư mục tạm đó; đừng coi snapshot là nút "hoàn tác nâng cấp".</li>
</ul>
<p><strong>Đừng để revision đi lùi.</strong> Khôi phục trơn đưa revision về giá trị lúc chụp, trong khi controller, kube-proxy và agent CNI trên các node khác vẫn giữ cache và watch ở revision cao hơn, nên có thể bỏ sót thay đổi. Vì vậy trang khôi phục của etcd <em>khuyên mạnh</em>, với Kubernetes, thêm <code>--bump-revision 1000000000 --mark-compacted</code> vào <code>snapshot restore</code> (hai cờ đi cùng nhau): cờ đầu nâng revision lên trên mọi số đã dùng, cờ sau làm mọi watch cũ báo lỗi và phải LIST lại. Script ở mục 5 đã có sẵn; với cụm nhiều thành viên, thêm đúng hai cờ này, giống hệt nhau, vào lệnh restore của <em>mọi</em> thành viên. Sau khôi phục, REVISION rất lớn vì thế là bình thường.</p>
<p><strong>Kiểm ngay sau khôi phục — năm lệnh, theo thứ tự.</strong> Chạy trên control plane (đều có trong khối của Bước 4, mục 8):</p>
<ol>
<li><code>kubectl get --raw='/readyz?verbose'</code> — liệt kê từng kiểm tra của apiserver; cần <code>[+]etcd ok</code> và dòng cuối <code>readyz check passed</code>.</li>
<li><code>etcdctl … endpoint status -w table</code> — cột <code>IS LEADER</code> phải là true (cụm HA: đúng một dòng true) và <code>RAFT TERM</code> khác 0; các dòng có <code>RAFT INDEX</code> gần nhau là thành viên đã đồng bộ.</li>
<li><code>kubectl get nodes</code> — đủ node, Ready (node nhập cụm sau snapshot thì xem bảng trên).</li>
<li><code>kubectl get pods -A -o wide</code> — rà soát pod. Vì kubelet so trạng thái <em>quá khứ</em> trong etcd với thực tế trên node, bạn có thể thấy: pod của Deployment tạo sau snapshot bị kubelet dọn dần (API không còn biết tới), pod của đối tượng xoá-sau-snapshot được tạo lại, và pod chạy lệch phiên bản/số bản sao so với bản bạn nhớ. Đối chiếu với Git chứ đừng tin trí nhớ.</li>
<li><code>kubectl -n kube-system get lease kube-scheduler kube-controller-manager</code> — hai thành phần này bầu leader bằng Lease. Lease khôi phục từ snapshot còn ghi chủ cũ; sau khi khởi động lại (Bước 5) chúng phải chờ lease cũ hết hạn (vài chục giây) rồi giành lại. <code>HOLDER</code> đổi và thời điểm gia hạn mới nghĩa là leader election đã chạy; nếu Lease đứng yên vài phút, xem log scheduler/controller-manager bằng <code>crictl logs</code>.</li>
</ol>
<div class="callout ok"><p><strong>Đối chiếu đời thường:</strong> khôi phục PostgreSQL từ bản sao lưu đêm qua cũng làm đơn hàng của hôm nay biến mất — bạn dừng ứng dụng trước (để không ai ghi vào lúc đang khôi phục), khôi phục, rồi cho khách đặt lại. etcd là cùng ý, chỉ khác là "đơn hàng" là mọi đối tượng của cụm. Xem cách kiểm chứng bản sao lưu ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">bài deploy 10.4</a>.</p></div>

<h3>8. Chạy thử từng bước (trên máy ảo của bạn)</h3>
<p>Cần cụm kubeadm dựng ở chương 2 (một control plane là đủ) và <code>etcdctl</code>/<code>etcdutl</code> cùng phiên bản etcd (<code>etcdutl</code> nằm cùng gói tar.gz với <code>etcdctl</code>, xem mục 2). Làm trên <strong>máy ảo lab</strong>, không làm trên cụm có người khác dùng. Lệnh <code>kubectl</code>/<code>crictl</code> chạy trên control plane; máy soạn không có cụm nên không có output kèm theo.</p>
<p><strong>Bước 1 — Xem hiện trạng:</strong> phiên bản etcdutl, container etcd, ba cờ trong manifest, và hai dòng volume của <code>etcd-data</code>.</p>
<pre><code class="language-bash">etcdutl version
sudo crictl ps --name etcd
sudo grep -nE -- '--(name|data-dir|initial-cluster)=' /etc/kubernetes/manifests/etcd.yaml
sudo grep -n -B2 -A2 'etcd-data' /etc/kubernetes/manifests/etcd.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>crictl ps</code> có một dòng container etcd đang Running; <code>grep</code> in <code>--name=…</code> và <code>--data-dir=/var/lib/etcd</code>; khối <code>etcd-data</code> có <code>path: /var/lib/etcd</code> (hostPath). <strong>Đạt khi</strong> bạn đọc được tên thành viên và hostPath hiện tại.</p></div>
<p><strong>Bước 2 — Tạo "dấu mốc" rồi chụp snapshot:</strong> ConfigMap <code>se-song-lai</code> tạo trước chụp; sau chụp xoá nó và tạo <code>se-mat</code>. Sau khôi phục bạn sẽ thấy ngược lại.</p>
<pre><code class="language-bash">kubectl create namespace thu-khoi-phuc
kubectl -n thu-khoi-phuc create configmap se-song-lai --from-literal=ghi=truoc-snapshot
sudo mkdir -p /var/backups/etcd
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /var/backups/etcd/khoi-phuc-thu.db
sudo etcdutl --write-out=table snapshot status /var/backups/etcd/khoi-phuc-thu.db
kubectl -n thu-khoi-phuc delete configmap se-song-lai
kubectl -n thu-khoi-phuc create configmap se-mat --from-literal=ghi=sau-snapshot
kubectl -n thu-khoi-phuc get configmap</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> lệnh <code>snapshot save</code> báo đã lưu; bảng <code>snapshot status</code> có các cột HASH, REVISION, TOTAL KEYS, TOTAL SIZE; lần <code>get configmap</code> cuối trong namespace <code>thu-khoi-phuc</code> chỉ còn <code>se-mat</code> (ngoài <code>kube-root-ca.crt</code>). <strong>Đạt khi</strong> snapshot status không báo lỗi.</p></div>
<p><strong>Bước 3 — Chạy script khôi phục</strong> (lưu <code>khoi-phuc.sh</code> ở mục 5 vào thư mục home).</p>
<pre><code class="language-bash">cd ~
bash khoi-phuc.sh /var/backups/etcd/khoi-phuc-thu.db</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> bảng snapshot status ở đầu; trong lúc chạy, <code>kubectl</code> không gọi được (apiserver đang dừng — bình thường); cuối script <code>grep</code> hiện <code>path: /var/lib/etcd-khoi-phuc</code>. <strong>Đạt khi</strong> script kết thúc, mã thoát 0.</p></div>
<p><strong>Bước 4 — Kiểm kết quả.</strong></p>
<pre><code class="language-bash">sudo crictl ps --name '^etcd$'
sudo ls /var/lib/etcd-khoi-phuc/member
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 3; done
kubectl get --raw='/readyz?verbose' | tail -n 5
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
  endpoint status -w table
kubectl -n thu-khoi-phuc get configmap
kubectl get nodes
kubectl get pods -A -o wide
kubectl -n kube-system get lease kube-scheduler kube-controller-manager</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> có container etcd Running (id khác trước); thư mục <code>member</code> tồn tại; sau một lúc <code>get --raw=/readyz</code> thoát được vòng lặp; trong namespace <code>thu-khoi-phuc</code> có lại <code>se-song-lai</code> và <strong>không còn</strong> <code>se-mat</code>; <code>kubectl get nodes</code> liệt kê các node; <code>get --raw='/readyz?verbose'</code> có các dòng <code>[+]</code> và kết thúc bằng <code>readyz check passed</code> (đặc biệt <code>[+]etcd ok</code>); <code>endpoint status -w table</code> có 1 dòng với cột <code>IS LEADER</code> = true và <code>RAFT TERM</code> khác 0 (sau khôi phục term thường nhỏ, vì là cụm etcd mới); <code>kubectl get pods -A -o wide</code> không còn pod Pending/CrashLoop lạ; hai Lease <code>kube-scheduler</code> và <code>kube-controller-manager</code> có <code>HOLDER</code> đã đổi (xem mục 7). <strong>Đạt khi</strong> thấy đúng cặp ConfigMap đảo ngược đó và <code>readyz</code> báo passed.</p></div>
<p><strong>Bước 5 — Khởi động lại các thành phần</strong> theo khuyến nghị của trang Kubernetes.</p>
<pre><code class="language-bash">sudo systemctl restart kubelet
sudo crictl stop $(sudo crictl ps --name kube-scheduler -q)
sudo crictl stop $(sudo crictl ps --name kube-controller-manager -q)
sudo crictl ps --name 'kube-scheduler'
sudo crictl ps --name 'kube-controller-manager'
kubectl -n kube-system get pod -l tier=control-plane</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> sau <code>crictl stop</code>, kubelet tự tạo lại container: <code>crictl ps</code> hiện container <code>kube-scheduler</code> và <code>kube-controller-manager</code> với id khác, thời gian chạy mới; các pod <code>tier=control-plane</code> ở Running. <strong>Đạt khi</strong> cả hai thành phần chạy lại và <code>kubectl get nodes</code> vẫn trả về bình thường.</p></div>
<p><strong>Bước 6 — Đo thời gian.</strong> Ghi lại: từ lúc dời manifest tới lúc <code>readyz</code> trả ok mất bao lâu? Con số này của bạn (máy ảo của bạn) là RTO thật đầu tiên — bài 4.5 dùng nó.</p>

<h3>9. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<ul>
<li><strong>"Có sao lưu" nhưng không khôi phục được.</strong> Postmortem ngày 31/01/2017 của GitLab.com (đã kể ở bài 4.2) là ví dụ kinh điển: nhiều lớp sao lưu đều không dùng được lúc cần. Bài học áp ngay vào bài này: diễn tập khôi phục là điều duy nhất biến tệp thành bản sao lưu.</li>
<li><strong>Khôi phục xong, quên khôi phục khoá mã hoá Secret</strong> — apiserver không giải mã được Secret; cụm "sống" nhưng ứng dụng mất mật khẩu.</li>
<li><strong>Bản khôi phục "lỗi thời" nhưng bị coi là mới.</strong> Snapshot cũ làm hiện lại RBAC, tài khoản dịch vụ hay token đã bị thu hồi. Sau khôi phục, rà lại những thứ liên quan an ninh đã đổi từ lúc chụp.</li>
<li><strong>Góc kẻ xấu.</strong> Snapshot chứa mọi Secret (dạng base64, hoặc bản mã hoá nếu có bật mã hoá — bài 4.2/5.5). Ai đọc được tệp snapshot và có chút công cụ là đọc được Secret; ai ghi được vào <code>/etc/kubernetes/manifests</code> trên control plane là thay được chương trình chạy ở control plane (trỏ etcd vào dữ liệu khác, đổi cờ apiserver). Cả hai đều cần quyền root trên node control plane, nên phòng thủ nằm ở: quyền truy cập node, mã hoá snapshot, kho cất sao lưu hạn chế và ghi nhật ký truy cập.</li>
<li>Cộng đồng kể nhiều sự cố control plane tại <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; bài này không trích câu chuyện cụ thể nào từ đó.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khôi phục khi vẫn còn quorum.</strong> Thấy một thành viên đỏ rồi lao vào khôi phục snapshot: bạn vứt luôn mọi thay đổi từ lúc chụp tới giờ trên một cụm vẫn đang khoẻ. Trước hết chạy <code>endpoint health</code> và <code>member list</code> (bài 4.1) và đối chiếu với bảng ở mục 6.</p></div>

<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, không có etcd; "sổ cái" của nó là <strong>PostgreSQL</strong>. Việc tương đương: dừng backend (đóng quầy lễ tân) rồi khôi phục dữ liệu PostgreSQL vào nơi sạch, kiểm, rồi mới cho backend chạy lại. Thứ tự "dừng ứng dụng → khôi phục → kiểm → bật lại" giống hệt etcd. Sự cố thật ngày 18/08/2026 (<em>dựng nhầm Dockerfile, API 502 khoảng bảy phút</em>) khác bản chất: lỗi nằm ở <em>ảnh chạy</em>, nên sao lưu dữ liệu không cứu được — giống mục 7: snapshot etcd không hoàn tác việc nâng cấp phần mềm control plane. Còn lần đĩa VPS còn 1,8 GB (18/08/2026) và cache build 7,6 GB trên chính đĩa chứa PostgreSQL là bài học về đĩa; etcd cũng nhạy với đĩa đầy và đĩa chậm (bài 4.4).</p>
<p>Khi nào mới đáng học cách khôi phục etcd? Khi công ty <strong>tự quản trị</strong> cụm (on-premise, ngân hàng, khách hàng doanh nghiệp). Với cụm managed (EKS/GKE/AKS), nhà cung cấp giữ control plane và etcd; bạn không có quyền vào manifest etcd, và việc "khôi phục trạng thái cụm" chuyển thành quản lý cấu hình trong Git và sao lưu bằng công cụ cấp ứng dụng. Một VPS + Compose + script là đủ cho quy mô của cuongthai.com; nhưng khái niệm "dừng ghi → khôi phục vào nơi mới → trỏ lại → kiểm" dùng được ở mọi nơi. PostgreSQL có thêm mảng lưu WAL để khôi phục theo thời điểm (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">postgresql 15.2</a>).</p>

<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Runbook khôi phục</strong> viết sẵn trong kho tài liệu, có đủ các lệnh của bài này kèm số phiên bản etcd/Kubernetes của cụm đó; script như <code>khoi-phuc.sh</code> được review như mã.</li>
<li><strong>Diễn tập khôi phục định kỳ</strong> trên cụm thử (dựng từ snapshot thật của cụm sản xuất), đo RTO thật và ghi lại; một bản sao lưu chưa từng khôi phục thử thì chưa phải bản sao lưu.</li>
<li><strong>Change request</strong> trước khi động vào control plane; cửa sổ bảo trì; người duyệt; khi sự cố khẩn cấp có quy trình "break-glass" (lối vào khẩn cấp có ghi lại).</li>
<li><strong>Tệp cấu hình kubeadm trong Git</strong> và bản sao riêng của <code>/etc/kubernetes/pki</code> + khoá mã hoá Secret, cất mã hoá ngoài cụm — vì snapshot không chứa chúng.</li>
<li><strong>Manifest ứng dụng trong Git/GitOps</strong>: sau khôi phục, đối tượng tạo sau snapshot được đưa lại từ Git.</li>
<li><strong>Cụm managed:</strong> nhà cung cấp lo control plane và etcd; đội vẫn lo nâng cấp, add-on, quota và sao lưu dữ liệu ứng dụng.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường không được đụng vào khôi phục sản xuất; bạn sẽ được giao đọc runbook, chạy diễn tập trên môi trường thử cùng người kèm, và kiểm các dấu mốc sau khôi phục.</li>
</ul>

<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Đề cương CKA hiện hành không còn ghi tên riêng mục etcd, nhưng kỹ năng này thuộc việc thật của quản trị viên. Hai tác vụ luyện, làm trên máy ảo lab.</p>
<p><strong>Tác vụ 1 (≈ 8 phút).</strong> Có tệp snapshot hợp lệ <code>/opt/backup/e.db</code>. Khôi phục nó vào <code>/var/lib/etcd-new</code> và làm cho etcd của cụm dùng thư mục đó. Đừng để lại apiserver dừng.</p>
<p><em>Lời giải:</em></p>
<pre><code class="language-bash">sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /tmp/
sudo etcdutl snapshot restore /opt/backup/e.db --data-dir /var/lib/etcd-new
sudo vi /etc/kubernetes/manifests/etcd.yaml
sudo mv /tmp/kube-apiserver.yaml /etc/kubernetes/manifests/
kubectl get --raw=/readyz</code></pre>
<p>Trong <code>vi</code> chỉ sửa dòng <code>path:</code> của volume <code>etcd-data</code> thành <code>/var/lib/etcd-new</code>. Kiểm:</p>
<pre><code class="language-bash">sudo grep -n 'path:' /etc/kubernetes/manifests/etcd.yaml
sudo ls /var/lib/etcd-new/member
kubectl -n kube-system get pod etcd-$(hostname)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> dòng path của etcd-data là <code>/var/lib/etcd-new</code>; thư mục <code>member</code> tồn tại; pod etcd ở Running; <code>readyz</code> trả ok. <strong>Đạt khi</strong> cả bốn điều đúng.</p></div>
<p><strong>Tác vụ 2 (≈ 5 phút, không cần cụm).</strong> Cụm HA có 5 thành viên; hai node hỏng đĩa. Cần khôi phục snapshot không? Còn quorum (5−2=3 ≥ 3), cụm vẫn ghi được ⇒ <strong>không</strong>; gỡ hai thành viên hỏng và thêm thành viên mới. Nếu hỏng ba node thì mất quorum ⇒ khôi phục từ snapshot trên mọi thành viên. Bạn tự kiểm lại bằng bảng ở mục 6.</p>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Khôi phục etcd từ snapshot làm thế nào?"</strong> Mẫu: dừng apiserver, chạy <code>etcdutl snapshot restore</code> vào thư mục mới, sửa hostPath của <code>etcd-data</code> trong manifest, rồi bật apiserver. <em>Đào sâu:</em> vì sao thư mục mới? (giữ đường lui; etcdutl tạo thư mục). <em>Lỗi hay gặp:</em> dùng <code>etcdctl snapshot restore</code> (đã deprecated), quên dừng apiserver.</li>
<li><strong>1–2 năm — "Sau khôi phục, deployment tạo sau snapshot ở đâu?"</strong> Mẫu: mất khỏi API; đối tượng xoá sau snapshot hiện lại; nội dung PV không quay lại. <em>Đào sâu:</em> làm sao giảm mất mát? (snapshot dày hơn theo RPO, manifest trong Git). <em>Lỗi hay gặp:</em> tưởng khôi phục cũng trả dữ liệu ổ đĩa.</li>
<li><strong>1–2 năm — "Cụm 3 control plane mất 1 node, bạn khôi phục snapshot chứ?"</strong> Mẫu: không, còn quorum; gỡ thành viên hỏng, thêm thành viên mới. <em>Đào sâu:</em> mất 2 node thì sao? (mất quorum ⇒ khôi phục mọi thành viên cùng snapshot, token mới). <em>Lỗi hay gặp:</em> khôi phục một thành viên rồi mong các nơi khác đồng bộ.</li>
<li><strong>3+ năm — "Thiết kế quy trình khôi phục cho cụm sản xuất."</strong> Mẫu: sao lưu theo RPO + mã hoá + cất ngoài; runbook; diễn tập đo RTO; sao lưu riêng PKI và khoá mã hoá; thứ tự dừng–khôi phục–bật–khởi động lại thành phần; đối chiếu GitOps. <em>Đào sâu:</em> khác gì cụm managed? <em>Lỗi hay gặp:</em> chỉ nói tới snapshot mà quên chứng chỉ, khoá Secret, dữ liệu PV.</li>
</ul>

<h3>14. Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">Bài 4.4</a>: bảo trì etcd — compaction, defrag, hạn mức dung lượng; nguyên nhân phổ biến khiến phải cứu.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">Bài 4.5</a>: diễn tập thảm hoạ — mất node control plane, thứ tự cứu, đo thời gian.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">Bài 10.3</a>: gỡ lỗi control plane hỏng bằng crictl.</li>
<li>Khoá <a href="/courses/distributed-systems">distributed-systems</a>: Raft và etcd sâu; lộ trình <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy bước 1–2 ở mục 8 trên cụm lab: tạo <code>se-song-lai</code>, chụp snapshot, rồi xoá nó và tạo <code>se-mat</code>.</li>
<li>Chạy <code>node chay/cka-4-3-khoi-phuc/01-kiem-manifest.mjs</code> trong thư mục bài; mở <code>etcd-sau-dung.yaml</code> và tự sửa thành bản sai rồi chạy lại để thấy công cụ bắt lỗi.</li>
<li>Chạy bước 3–4 (script khôi phục) và ghi lại thời gian từ lúc dời manifest tới lúc <code>readyz</code> ok.</li>
<li>Chạy bước 5 (khởi động lại scheduler, controller-manager, kubelet) và kiểm node.</li>
<li>Viết 5 dòng "sau khôi phục tôi cần làm gì" cho cụm của bạn: Git, PKI, khoá mã hoá, PV.</li>
</ol><p><strong>Đạt khi:</strong> sau khôi phục namespace <code>thu-khoi-phuc</code> có <code>se-song-lai</code> và không có <code>se-mat</code>; <code>kubectl get nodes</code> trả về danh sách; bạn có một con số RTO của riêng mình.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">etcdutl (công cụ làm việc trên tệp etcd)</span><span class="v">Khôi phục và kiểm snapshot trực tiếp trên tệp, không cần kết nối tới etcd đang chạy.</span></div>
<div class="kv"><span class="k">snapshot restore (khôi phục từ ảnh chụp)</span><span class="v">Dựng thư mục dữ liệu etcd từ một tệp snapshot; ghi đè member ID và cluster ID.</span></div>
<div class="kv"><span class="k">data directory (thư mục dữ liệu)</span><span class="v">Nơi etcd lưu dữ liệu (thư mục con member); khôi phục nên ghi vào thư mục mới.</span></div>
<div class="kv"><span class="k">hostPath (đường dẫn trên máy chủ)</span><span class="v">Kiểu volume gắn thư mục của node vào container; ở đây là chỗ cần đổi trong manifest etcd.</span></div>
<div class="kv"><span class="k">static pod (pod tĩnh)</span><span class="v">Pod do kubelet chạy từ tệp trong /etc/kubernetes/manifests, không qua apiserver.</span></div>
<div class="kv"><span class="k">quorum (đa số tối thiểu)</span><span class="v">⌊n/2⌋+1 thành viên; mất quorum thì etcd không ghi được.</span></div>
<div class="kv"><span class="k">RTO (thời gian khôi phục mục tiêu)</span><span class="v">Mất bao lâu để cụm chạy lại; đo bằng diễn tập.</span></div>
<div class="kv"><span class="k">mirror pod (pod phản chiếu)</span><span class="v">Bản hiển thị của static pod trong API; xoá nó không dừng static pod.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thứ tự: dừng mọi apiserver → khôi phục mọi etcd → bật lại → khởi động lại scheduler, controller-manager, kubelet.</li>
<li><code>etcdutl snapshot restore --data-dir &lt;thư mục mới&gt;</code> làm việc trên tệp; <code>etcdctl snapshot restore</code> đã deprecated.</li>
<li>Chỉ đổi <code>hostPath</code> của volume <code>etcd-data</code> trong manifest; mountPath và <code>--data-dir</code> phải khớp nhau và giữ nguyên.</li>
<li>Cụm nhiều thành viên: mọi thành viên cùng snapshot, cùng token mới, mỗi cái <code>--name</code> và peer URL riêng — chỉ khi mất quorum.</li>
<li>Sau khôi phục: tạo-sau-snapshot mất, xoá-sau-snapshot hiện lại; PV, PKI và khoá mã hoá nằm ngoài snapshot.</li>
<li>Khôi phục snapshot không hoàn tác nâng cấp phần mềm; sao lưu chưa diễn tập thì chưa phải sao lưu.</li>
</ul>

<h3>📌 Nguồn đọc thêm</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức: thứ tự dừng apiserver → khôi phục etcd → khởi động lại, lệnh etcdutl snapshot restore, và việc sửa hostPath của etcd-data trong manifest.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Khôi phục cụm nhiều thành viên (--name, --initial-cluster, --initial-cluster-token…), kiểm hash và --skip-hash-check.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Thư mục sao lưu tạm kubeadm ghi trong /etc/kubernetes/tmp khi nâng cấp — và vì sao khôi phục snapshot không phải nút "hoàn tác nâng cấp".</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of database outage of January 31</span><span class="lc-sub">Báo cáo sau sự cố của chính GitLab (đã kể ở bài 4.2): có sao lưu mà không khôi phục được — lý do phải diễn tập khôi phục.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — etcd maintenance: compaction, defragmentation, space quota and disk latency|||4.4 — Bảo trì etcd: compaction, chống phân mảnh, hạn mức dung lượng và độ trễ đĩa",
      slug: "cka-4-4-bao-tri-etcd",
      type: "LESSON",
      isFreePreview: true,
      description: "Bảo trì etcd: vì sao file db phình, cảnh báo NOSPACE và thứ tự cứu compact → defrag → disarm, defrag từng thành viên, đo fsync/độ trễ đĩa và các chỉ số đáng đặt cảnh báo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · etcd maintenance</span>
<h2>etcd never cleans itself: the more you write, the bigger the file — hit the quota and the whole cluster goes read-only, and the rescue is compaction then defrag, one member at a time</h2>
<p class="lead">The last three lessons taught you to talk to etcd, take snapshots and restore. This lesson covers what nobody mentions until the night the cluster "freezes": why etcd's data file keeps growing even when the number of objects does not, what the <strong>NOSPACE alarm</strong> (the space quota is used up — the cluster only reads and deletes) is, how <strong>compaction</strong> (squeezing out history) differs from <strong>defragmentation</strong> (returning free space to the disk), why you defrag <em>one</em> member at a time, why etcd needs a <strong>fast disk</strong> (measure fsync), and which metrics deserve an alert. It has simulations that really ran, one real fsync measurement from the authoring machine, and a command sequence for your own three VMs.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-4-4-bao-tri-etcd/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-4-4-bao-tri-etcd/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: etcd is the cluster's <em>master ledger</em> — every object lives under a <code>/registry/…</code> key; Raft needs a majority (quorum) of members alive to accept writes; <code>etcdctl</code> requires the three certificate flags <code>--cacert --cert --key</code>; a snapshot is a consistent copy stored off the node. This lesson does not repeat those. It answers: "how does that ledger <em>live</em> over many months?"</p></div>
<div class="callout warn"><p><strong>Check your etcd version before trusting this lesson.</strong> Every reference here (flag names, metric names, numbers) follows the <strong>etcd v3.5</strong> docs; a newer kubeadm cluster may run etcd 3.6. On a control plane node run <code>sudo grep 'image:' /etc/kubernetes/manifests/etcd.yaml</code> (the image tag is the etcd version) or <code>etcdctl version</code>. Then compare flags with <code>etcd --help</code> and metric names with <code>curl -s http://127.0.0.1:2381/metrics | grep etcd_</code> on the version that is actually running — where they differ from this lesson, trust the running version.</p></div>
<p>Picture etcd as a ledger where lines are <strong>only ever added, never erased</strong>. Each time someone changes an object, etcd adds a new line with an ever-increasing number (the <strong>revision</strong> — the store-wide version counter). The old line stays so that anyone <em>watching</em> can read the history. To stop the ledger growing forever, you must periodically <em>tear out old pages</em> (compaction) and then <em>rebind the book compactly</em> (defrag).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write</span><span class="lz-d">Every write or delete creates one more revision. Node Leases, Events and pod status are updated constantly, so they produce many revisions.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">History piles up</span><span class="lz-d">Old versions of each key stay in the db file. The file grows although the number of "live" keys barely changes.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compaction</span><span class="lz-d">Drop history older than one revision. That space becomes free pages <em>inside</em> the file — the file has not shrunk yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Defrag</span><span class="lz-d">Rebuild the file with only live data and give the extra space back to the disk. A member that is defragmenting cannot serve.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Quota</span><span class="lz-d">If the file size exceeds the quota, etcd raises the NOSPACE alarm: the cluster only reads and deletes keys.</span></div>
</div>

<h3>2. Why the file grows: MVCC, history and who writes constantly</h3>
<p>etcd uses <strong>MVCC</strong> (multi-version concurrency control): every key has several versions by revision, and you can read "this key as of revision N". If you read the PostgreSQL lesson on <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">VACUUM and bloat</a>, this feels familiar: PostgreSQL also keeps old row versions, needs VACUUM to clean them, and <em>plain VACUUM usually only marks space reusable without returning disk</em> — like compaction here; VACUUM FULL rebuilds the table — like defrag.</p>
<p>In a Kubernetes cluster, the constant writers are: each node's <strong>Lease</strong> (kubelet renews it regularly to say "I am alive"), <strong>Events</strong>, pod and node status, and every controller rewriting <code>status</code>. More nodes and controllers means a faster revision rate. That explains something that confuses newcomers: <em>the object count is flat, yet the db file grows</em>.</p>
<div class="callout warn"><p>etcd does NOT "clean the disk for you" in the sense of shrinking the file. Compaction frees space <em>inside</em> the file; only defrag makes the file smaller. These are separate operations, and mixing them up is the usual reason for "I compacted but I still get NOSPACE".</p></div>

<h3>3. Compaction: squeezing out history — who does it, when, and how by hand</h3>
<p>By hand: <code>etcdctl compact &lt;revision&gt;</code> drops all history older than that revision. Reading an older version afterwards fails with an error containing <code>mvcc: required revision has been compacted</code> (etcd v3.5 maintenance page). On the etcd side there are two auto flags: <code>--auto-compaction-mode</code> (<code>periodic</code> or <code>revision</code>) and <code>--auto-compaction-retention</code> (for example <code>1h</code>, or <code>1000</code> in revision mode).</p>
<p>In Kubernetes you usually <strong>do not compact yourself</strong>: kube-apiserver has <code>--etcd-compaction-interval</code> — "the interval of compaction requests", <code>0</code> disables it — with a default of <code>5m0s</code> (kube-apiserver reference page, read 10 Dec 2026). So every few minutes the apiserver tells etcd to compact. That is why "compaction is not running" is rarely the culprit on a kubeadm cluster; the culprit is more often <em>a file that was never defragmented</em>, or a component that writes too much.</p>
<p>The <code>--etcd-compaction-interval</code> flag and its default above come from the current docs — confirm with <code>kube-apiserver --help</code> (or the manifest) on your version. The goal here: be able to compact by hand when you need to (for example rescuing NOSPACE), and read the flags in etcd's static pod manifest to know who is compacting. Step 3 of "Step-by-step run" (section 8) does that.</p>

<h3>4. The NOSPACE alarm: when the cluster is read-only</h3>
<p>The <strong>space quota</strong> is a ceiling on the db file size of <em>each</em> member, set with <code>--quota-backend-bytes</code> (in bytes). The etcd v3.5 maintenance page only says the default is a "conservative" quota suited to most applications; the numbers are on the <a href="https://etcd.io/docs/v3.5/dev-guide/limit/" target="_blank" rel="noopener">etcd v3.5 limits page</a>: the default is <strong>2 GiB</strong>, and <strong>8 GiB is the suggested maximum</strong> for normal environments — configure <code>--quota-backend-bytes</code> above that and etcd warns at startup (the v3.6 page says the same). Still confirm with <code>etcd --help</code> on the version you run. When the file exceeds the quota, etcd raises a cluster-wide <strong>alarm</strong> named <strong>NOSPACE</strong>; from then on you can <em>only</em> read keys and delete keys; writes fail with <code>etcdserver: mvcc: database space exceeded</code>.</p>
<p>For Kubernetes the consequences chain together: the apiserver still answers <code>kubectl get</code> (reads work), but <code>kubectl apply/create</code>, kubelet's Lease renewals, controllers writing <code>status</code>… cannot write. The cluster "looks alive but can do nothing new", and if it lasts, nodes may be treated as no longer reporting.</p>
<p>Below is a small simulation; read it line by line to see the <em>rescue order</em>. The quota and sizes are <strong>assumed numbers</strong> (KiB) to keep it readable; the program states which rules it keeps and what it ignores.</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/01-quota-nospace.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc theo etcd.io/docs/v3.5/op-guide/maintenance/ (kích thước là số giả định)
1. ghi đè liên tục tới khi chạm quota rev=125  dùng=1000 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   ghi lần 126 → etcdserver: mvcc: database space exceeded
   thử ghi tiếp  → etcdserver: mvcc: database space exceeded
   thử đọc       → được (đọc luôn còn)
   thử xoá       → OK rev=126
2. NOSPACE: chỉ đọc + xoá          rev=126  dùng=1000 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   compact       → compacted revision 126
3. sau compaction (file KHÔNG nhỏ lại) rev=126  dùng= 152 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   disarm sớm    → alarm cleared (file vẫn sát quota?  đúng )
   ghi thử       → etcdserver: mvcc: database space exceeded
4. disarm khi chưa defrag          rev=126  dùng= 152 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   defrag        → Finished defragmenting
5. sau defrag (file mới nhỏ lại)   rev=126  dùng= 152 KiB  file= 152 KiB  quota=1000  NOSPACE=CÓ
   disarm        → alarm cleared
   ghi thử       → OK rev=127
6. ghi lại được                    rev=127  dùng= 160 KiB  file= 160 KiB  quota=1000  NOSPACE=không</div>
<p>Reading the result: (1) keep overwriting until the file hits the quota and writes are refused; (2) under NOSPACE, reads and deletes still work; (3) <strong>compaction drops "in use" from 1000 to 152 KiB but the file stays at 1000</strong> — still at the quota; (4) disarming too early makes the next write get refused and the alarm comes back; (5) only <strong>defrag</strong> shrinks the file; (6) only then does disarm "stick". The right order — as the etcd page says — is <strong>compact → defrag → disarm</strong>.</p>
<div class="callout warn"><p><strong>Simulation ≠ real etcd.</strong> It keeps the rules "writes create revisions; compaction drops history; only defrag shrinks the file; over quota means NOSPACE, read/delete only" from the <a href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">etcd v3.5 maintenance page</a>. It ignores bbolt, page size, Raft and multiple members; how it compares "file + extra write" with the quota is the author's assumption.</p></div>

<h4>Find the culprit before compacting</h4>
<p>Compaction and defrag only stop the bleeding. If a broken controller is writing like mad, the file fills again tomorrow. The commands below count keys per resource type (first column is the key count, second the type) — run them on your control plane node:</p>
<pre><code class="language-bash">EC="sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"

$EC endpoint status --write-out=table
$EC alarm list
$EC get /registry --prefix --keys-only | grep . | cut -d/ -f3 | sort | uniq -c | sort -rn | head</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>endpoint status</code> prints a table with a DB SIZE column (the file size) for each endpoint; <code>alarm list</code> prints <em>nothing</em> on a healthy cluster (if NOSPACE is active there is a line saying <code>NOSPACE</code>); the last command prints at most ten lines of "key count + type" (usually <code>events</code>, <code>pods</code>, <code>secrets</code>… near the top). Some etcd versions add a DB SIZE IN USE column — check on yours. <strong>Done when:</strong> you can name the resource type holding the most keys. <code>get --prefix --keys-only</code> reads the whole key list, so it is expensive — do not hammer it on a large cluster at peak hours.</p></div>

<div class="callout ok"><p><strong>No <code>etcdctl</code> on your machine?</strong> kubeadm does not install it on the host (etcd runs in a container). Either install it as in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">lesson 4.1</a>, or run it inside the pod: <code>kubectl -n kube-system exec etcd-&lt;node-name&gt; -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint status --write-out=table</code>. The three certificate paths are paths <em>inside the pod</em> (the same <code>/etc/kubernetes/pki/etcd/</code> directory). The etcd pod has no <code>jq</code> and a limited <code>grep</code>, so for piped commands run <code>etcdctl</code> in the pod and keep the filtering on your side (<code>kubectl exec … | grep …</code>).</p></div>
<h4>Diagram: the NOSPACE rescue order</h4>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Confirm: <code>alarm list</code> shows NOSPACE</div><div class="lz-nsub">Do not guess from symptoms — a "database space exceeded" line in the apiserver log is only a hint.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Take a snapshot if reads still work</div><div class="lz-nsub">Lesson 4.2. Reads still work, so a snapshot can still be taken — before touching data.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compact to the current revision</div><div class="lz-nsub">Frees space inside the file.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Defrag each member, one after another</div><div class="lz-nsub">Only this returns space to the disk — section 5.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>alarm disarm</code>, then try a write</div><div class="lz-nsub">Create then delete a test ConfigMap. Finally find and fix whatever writes too much.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "compacted, disarmed, still NOSPACE".</strong> Compaction does not shrink the file, so it is still near the quota and the next write raises the alarm again. Always run <code>defrag</code> before <code>disarm</code>. A deeper fix: alert when the file reaches a high fraction of the quota (section 7) so you never have to rescue at midnight.</p></div>

<h3>5. Defrag one member at a time — and why not all at once</h3>
<p>The maintenance page is explicit: defragmentation "blocks the system from reading and writing data while rebuilding its states" — in other words, a member that is defragmenting <strong>cannot serve</strong>. The "Operating etcd clusters for Kubernetes" page adds: defrag is an expensive operation, so run it <em>as rarely as possible</em>, yet often enough that no member exceeds its quota (the page also suggests it can run as a CronJob). Defrag builds a new file, so it needs free disk space — do not wait until the disk is full to defrag.</p>
<p>In a 3-member cluster (quorum = 2), only one member may be "absent" at a time. The simulation below uses <strong>assumed</strong> defrag durations (3–5 seconds) to compare three approaches:</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/02-defrag-tung-thanh-vien.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — 3 thành viên, quorum = 2; thời lượng defrag là số giả định
--- A. lần lượt: follower trước, leader cuối
  t= 0s.. 3s  đang defrag: cp2         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  t= 3s.. 8s  đang defrag: cp3         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  t= 8s..12s  đang defrag: cp1         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  tổng thời gian cụm không ghi được: 0s
--- B. bấm cùng lúc cả ba (một vòng for chạy nền &amp;)
  t= 0s.. 3s  đang defrag: cp1,cp2,cp3 còn phục vụ 0/3  → MẤT QUORUM: cụm không ghi được
  t= 3s.. 4s  đang defrag: cp1,cp3     còn phục vụ 1/3  → MẤT QUORUM: cụm không ghi được
  t= 4s.. 5s  đang defrag: cp3         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  tổng thời gian cụm không ghi được: 4s
--- C. hai cái chồng nhau (vội, không chờ lệnh trước xong)
  t= 0s.. 1s  đang defrag: cp2         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  t= 1s.. 3s  đang defrag: cp2,cp3     còn phục vụ 1/3  → MẤT QUORUM: cụm không ghi được
  t= 3s.. 6s  đang defrag: cp3         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  tổng thời gian cụm không ghi được: 2s</div>
<p>Approach A (one after another) never loses quorum. Approach B (a <code>for … &amp;</code> loop in the background, all at once) has a stretch where the cluster cannot write. Approach C (the next command overlaps the previous because you were in a hurry) does too. "Followers first, leader last" is a <strong>cautious habit</strong> (so the leader is not blocked early and forced into an early re-election) — it is not wording from the etcd page; remember it as good practice, not as a rule.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Before defrag</span><span class="lz-v">Fresh snapshot + <code>endpoint health</code> on all three + free space on the disk</span></div>
<div class="lz-layer"><span class="lz-k">During defrag</span><span class="lz-v">One member at a time; wait until the previous command finishes and that member is healthy before the next</span></div>
<div class="lz-layer"><span class="lz-k">After defrag</span><span class="lz-v">Compare DB SIZE before/after for each member; <code>alarm list</code>; try writing a ConfigMap</span></div>
</div>
<p>Commands for 3 VMs (change the addresses to match yours; order in the loop: the two followers, then the leader — find the leader from the IS LEADER column of <code>endpoint status</code>):</p>
<pre><code class="language-bash">for EP in https://192.168.64.11:2379 https://192.168.64.12:2379 https://192.168.64.10:2379; do
  echo "== defrag $EP"
  sudo etcdctl --endpoints="$EP" --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key defrag
  sudo etcdctl --endpoints="$EP" --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health
done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> each loop pass prints a <code>== defrag …</code> line, <code>defrag</code> prints a completion message (like "Finished defragmenting etcd member"), then <code>endpoint health</code> prints healthy with a time. <strong>Done when:</strong> all three endpoints are healthy after the loop and <code>endpoint status</code> shows each member's DB SIZE no larger than before. etcd also has an offline defrag mode (<code>--data-dir</code> while etcd is stopped) and a <code>--cluster</code> flag; this lesson teaches one endpoint at a time so you stay in control.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — defragging when the cluster has already lost a member.</strong> A 3-member cluster with only 2 left, and you defrag one more: 2 − 1 = 1 &lt; quorum 2, and the cluster stops writing. Check <code>member list</code> and <code>endpoint health</code> before every run; defrag only when enough members are healthy.</p></div>

<h3>6. etcd needs a fast disk — measure fsync</h3>
<p>Why does the disk matter so much for a small store like etcd? Because on every write a member must <strong>force the log record onto disk with fsync</strong> (the call that makes the operating system push data from its cache to the storage medium) <em>before</em> it acknowledges to the quorum. Slow disk ⇒ every write is slow, and the leader's heartbeat goes out late ⇒ followers think the leader is gone ⇒ <strong>a new election</strong>. etcd's Tuning page says the cluster is "very sensitive to disk latencies" and that disk activity from other processes "may cause long fsync latencies"; the defaults are a heartbeat of <code>100ms</code> and an election timeout of <code>1000ms</code>. The FAQ gives reference thresholds: <strong>p99 of <code>wal_fsync_duration_seconds</code> should be under 10 ms</strong>, <strong>p99 of <code>backend_commit_duration_seconds</code> under 25 ms</strong>. ("p99" = 99% of measurements are faster than that.) The hardware page recommends an SSD, and typically 2–4 CPU cores and 8 GB RAM are enough for ordinary clusters.</p>
<p>Familiar to you: PostgreSQL also fsyncs its WAL on commit — see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">write() is not on disk yet</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">the night Postgres died of disk</a>. Same principle: a write-ahead log must wait for the disk.</p>
<p><strong>A real measurement.</strong> The program below writes 300 blocks of 2300 bytes (about the size of a small record) and fsyncs each time, timing every call. This is <strong>one run</strong> on the authoring machine (macOS arm64, Node 26.8.1) — your machine will differ; note that macOS does not force fsync all the way to the storage medium, so this number is only for relative comparison, not a yardstick for a server disk.</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/04-do-fsync.mjs</code></pre>
<div class="out">ĐO THẬT (một lần chạy) — darwin arm64, Node 26.8.1, 300 lần ghi 2300 B + fsync
p50 = 4.622 ms   p99 = 8.155 ms   max = 12.651 ms
p99 &lt; 10 ms: đạt ngưỡng tham chiếu của FAQ etcd (lưu ý: số trên macOS chưa chắc chạm tới đĩa vật lý)</div>
<p>On your VM, measure the place <em>etcd will write</em> with <code>fio</code> (a disk benchmarking tool). This is a common community technique, <strong>not a command quoted from an official etcd page that I could verify</strong> — so treat the FAQ's 10 ms threshold (for the p99 fsync metric etcd records itself) as the reference point: read the 99.00th entry under <em>sync percentiles</em> in fio's output for a relative comparison. If fio is missing, use <code>dd</code> as a fallback (it gives throughput, cruder).</p>
<pre><code class="language-bash">sudo mkdir -p /var/lib/etcd-thu
sudo fio --rw=write --ioengine=sync --fdatasync=1 --directory=/var/lib/etcd-thu --size=22m --bs=2300 --name=etcd-fsync
sudo rm -rf /var/lib/etcd-thu</code></pre>
<pre><code class="language-bash">sudo mkdir -p /var/lib/etcd-thu
sudo dd if=/dev/zero of=/var/lib/etcd-thu/t.bin bs=2300 count=1000 oflag=dsync
sudo rm -rf /var/lib/etcd-thu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no fio) — on your VM you should see:</strong> fio prints a block of statistics; the line for <em>sync</em> (fdatasync) has a "percentiles" table including a 99.00th entry. <strong>Done when:</strong> you read out the p99 sync number and can say whether it is below or above 10 ms. Measure in a separate test directory (<code>/var/lib/etcd-thu</code>) — do <em>not</em> write into the real <code>/var/lib/etcd</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting etcd on the same disk as something noisy.</strong> Pulling container images, heavy logging or building on the same disk as etcd makes fsync spike in bursts, and the cluster loses its leader "at random". etcd's Tuning page warns about exactly this. Avoid it: a dedicated disk (or at least partition) for <code>/var/lib/etcd</code>; watch p99 fsync.</p></div>

<h3>7. The etcd metrics worth watching</h3>
<p>etcd exposes Prometheus-style metrics. kubeadm clusters usually set <code>--listen-metrics-urls=http://127.0.0.1:2381</code> (the sample manifest in lesson 4.1 has this line), so on the control plane node you can read them with <code>curl</code>. A short list, each tied to something from this lesson:</p>
<table>
<thead><tr><th>Metric</th><th>Tells you</th><th>Alert when</th></tr></thead>
<tbody>
<tr><td><code>etcd_mvcc_db_total_size_in_bytes</code> / <code>etcd_server_quota_backend_bytes</code></td><td>What fraction of the quota the db file takes</td><td>A high level (say 80%, your choice) — time left before NOSPACE</td></tr>
<tr><td><code>etcd_mvcc_db_total_size_in_use_in_bytes</code></td><td>The part of the file that really holds data</td><td><code>1 − in_use / total</code> high ⇒ much fragmentation, defrag pays off</td></tr>
<tr><td><code>etcd_disk_wal_fsync_duration_seconds</code></td><td>WAL fsync time</td><td>p99 at 10 ms or more (etcd FAQ)</td></tr>
<tr><td><code>etcd_disk_backend_commit_duration_seconds</code></td><td>Commit time into the db file</td><td>p99 at 25 ms or more (etcd FAQ)</td></tr>
<tr><td><code>etcd_server_has_leader</code></td><td>Whether the member sees a leader</td><td>0 ⇒ cannot write</td></tr>
<tr><td><code>etcd_server_leader_changes_seen_total</code></td><td>Number of leader changes (cumulative)</td><td>Rising fast within an hour ⇒ unstable disk/network</td></tr>
<tr><td><code>etcd_server_proposals_failed_total</code></td><td>Failed Raft proposals (cumulative)</td><td>Rising fast</td></tr>
</tbody></table>
<p>A note on reading them: <code>_total</code> is a counter accumulated since the process started — look at the <em>rate of increase</em> (<code>increase(...[1h])</code>), not the absolute value. The etcd v3.5 metrics page lists short names and says the disk group carries the prefix <code>etcd_disk_</code>; the full names in the table are what you will see at <code>/metrics</code> — always confirm with <code>grep</code> on your version before writing alert rules.</p>
<p>A <strong>hand-written</strong> metrics sample (not taken from a real cluster, deliberately a "sick" cluster) is read by the next program, which computes p99 from the histogram buckets itself (linear interpolation, in the spirit of <code>histogram_quantile</code>) and compares against the thresholds:</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/03-doc-chi-so.mjs</code></pre>
<div class="out">ĐỌC MẪU TỰ VIẾT (mau-metrics.txt) — ngưỡng theo etcd.io/docs/v3.5/faq/ ; p99 tự tính từ bucket
db file          : 1.80 GiB / quota 2.00 GiB = 90.0% quota  ⚠ gần quota
db đang dùng     : 0.57 GiB  → phân mảnh = 68.3% file là trang trống  ⚠ nên compaction+defrag
p99 wal fsync    : 30.1 ms  (ngưỡng &lt; 10 ms)  ✗ đĩa chậm
p99 backend commit: 26.8 ms  (ngưỡng &lt; 25 ms)  ✗ đĩa chậm
có leader        : ✓ có
đổi leader       : 7 lần từ lúc tiến trình khởi động (đếm tích luỹ; xem TỐC ĐỘ tăng, không xem số tuyệt đối)
đề xuất thất bại : 3 (cũng tích luỹ — cảnh báo khi tăng nhanh)</div>
<p>This sample has: the file at 90% of the quota, more than half the file free pages, p99 fsync 30.1 ms and p99 commit 26.8 ms — over the thresholds: <em>a slow disk plus a bloated file</em>, close to the classic "cluster about to fail". PromQL queries you can paste into your cluster's Prometheus (you build it in the observability course):</p>
<pre><code class="language-text">histogram_quantile(0.99, sum by (le, instance) (rate(etcd_disk_wal_fsync_duration_seconds_bucket[5m])))
histogram_quantile(0.99, sum by (le, instance) (rate(etcd_disk_backend_commit_duration_seconds_bucket[5m])))
etcd_mvcc_db_total_size_in_bytes / etcd_server_quota_backend_bytes
1 - etcd_mvcc_db_total_size_in_use_in_bytes / etcd_mvcc_db_total_size_in_bytes
increase(etcd_server_leader_changes_seen_total[1h])
etcd_server_has_leader == 0</code></pre>
<pre><code class="language-bash">curl -s http://127.0.0.1:2381/metrics | grep -E '^etcd_(mvcc_db_total_size|server_quota_backend_bytes|server_has_leader|server_leader_changes_seen_total|disk_wal_fsync_duration_seconds_(sum|count))'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your control plane node you should see:</strong> a few lines of the form <code>metric_name value</code>: <code>etcd_server_has_leader 1</code>; the db size (bytes) smaller than <code>etcd_server_quota_backend_bytes</code>; and the <code>_sum</code> and <code>_count</code> lines of fsync (sum divided by count gives the mean time). <strong>Done when:</strong> you can compute what percentage of the quota the db uses. If <code>curl</code> is refused, check the <code>--listen-metrics-urls</code> flag in <code>/etc/kubernetes/manifests/etcd.yaml</code>. See also the <a href="/courses/observability-monitoring">observability-monitoring</a> course for building Prometheus.</p></div>

<h3>8. Step-by-step run (on your VMs)</h3>
<p>You need the kubeadm cluster from this course (if not: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>). A kind cluster is awkward because etcd lives inside the node container. Every command below runs on a control plane node. If the node has no <code>etcdctl</code>, use <code>kubectl -n kube-system exec etcd-&lt;node-name&gt; -- etcdctl …</code> with the same three certificate flags pointing into <code>/etc/kubernetes/pki/etcd/</code> inside the pod (see the "No etcdctl on your machine?" box in section 4), or install it as in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">lesson 4.1</a>.</p>
<ol>
<li><strong>Step 1 — read the state.</strong> Run the command block in section 4 (<code>endpoint status</code>, <code>alarm list</code>, key count). Write down DB SIZE.</li>
<li><strong>Step 2 — find the compaction flags.</strong> Open <code>/etc/kubernetes/manifests/etcd.yaml</code> and <code>kube-apiserver.yaml</code>, search for <code>auto-compaction</code> and <code>etcd-compaction-interval</code>; note whether they exist and their values.</li>
<li><strong>Step 3 — compact by hand.</strong>
<pre><code class="language-bash">sudo apt-get install -y jq
REV=$($EC endpoint status --write-out=json | jq '.[0].Status.header.revision')
echo "revision hiện tại: $REV"
$EC compact "$REV"
$EC endpoint status --write-out=table</code></pre>
<p>You should see: the <code>compact</code> command prints a line saying it compacted to that revision (like "compacted revision …"). If <code>jq</code> prints <code>null</code>, run <code>endpoint status --write-out=json</code> and find the revision field in the JSON. DB SIZE barely changes — exactly the lesson.</p></li>
<li><strong>Step 4 — defrag one by one</strong> with the command block in section 5; compare DB SIZE before/after.</li>
<li><strong>Step 5 — try the alarm.</strong> Only look, and (if needed) disarm:
<pre><code class="language-bash">$EC alarm list
$EC alarm disarm
$EC alarm list</code></pre>
<p>On a healthy cluster <code>alarm list</code> prints nothing, and <code>disarm</code> does nothing noticeable.</p></li>
<li><strong>Step 6 — measure the disk and the metrics</strong> using sections 6 and 7.</li>
</ol>
<div class="callout ok"><p><strong>Done when:</strong> your notebook holds three numbers — DB SIZE before defrag, DB SIZE after defrag, p99 fsync (or dd throughput) — and you know which flag is compacting your cluster.</p></div>

<h3>9. Checking maintenance flags in the static pod manifest</h3>
<p>kubeadm's etcd runs as a static pod, so every flag sits in one YAML file. The program below reads two <strong>hand-written sample</strong> manifests with js-yaml (one good, one bad) and checks them statically against the FAQ rule (election timeout at least 5 times the heartbeat). This is a static check on files, not a real etcd.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: etcd
  namespace: kube-system
  labels:
    component: etcd
    tier: control-plane
spec:
  hostNetwork: true
  containers:
    - name: etcd
      image: registry.k8s.io/etcd:TAG-DO-KUBEADM-CHON
      command:
        - etcd
        - --data-dir=/var/lib/etcd
        - --listen-metrics-urls=http://127.0.0.1:2381
        - --quota-backend-bytes=4294967296
        - --auto-compaction-mode=periodic
        - --auto-compaction-retention=1h
        - --heartbeat-interval=100
        - --election-timeout=1000
        - --snapshot-count=10000</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: etcd
  namespace: kube-system
spec:
  containers:
    - name: etcd
      image: registry.k8s.io/etcd:TAG-DO-KUBEADM-CHON
      command:
        - etcd
        - --data-dir=/var/lib/etcd
        - --heartbeat-interval=200
        - --election-timeout=600
        - --quota-backend-bytes=17179869184</code></pre>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/05-kiem-co.mjs</code></pre>
<div class="out">--- Pod/etcd (etcd-bao-tri.yaml)
  ✓ election-timeout 1000 ms ≥ 5 × heartbeat-interval (500 ms)
  ✓ auto-compaction: periodic / 1h
  ✓ quota-backend-bytes = 4294967296 = 4 GiB 
  ✓ chỉ số mở ở http://127.0.0.1:2381
--- Pod/etcd (etcd-xau.yaml)
  ✗ election-timeout 600 ms &lt; 5 × heartbeat-interval (1000 ms)
  ℹ không đặt auto-compaction trong etcd (kube-apiserver vẫn tự compaction theo --etcd-compaction-interval)
  ✗ quota-backend-bytes = 17179869184 = 16 GiB — vượt mức tối đa khuyến nghị 8 GiB (trang giới hạn etcd v3.5: etcd cảnh báo lúc khởi động): file db càng lớn thì defrag và snapshot càng lâu
  ✗ không có --listen-metrics-urls ⇒ không có cổng chỉ số riêng</div>
<p>Remember: changing <code>quota-backend-bytes</code> or the timing flags means editing this file; kubelet sees the change and recreates the etcd pod — <em>etcd is interrupted for a moment</em>, so do it inside a maintenance window (one node at a time, and in order on an HA cluster). Raising the quota is no cure: it only moves the time of death; what needs fixing is whatever writes too much and the lack of alerts.</p>

<h3>10. How it breaks — incidents and the attacker's corner</h3>
<p><strong>One real etcd-related case — Monzo, 27 October 2017.</strong> The UK bank Monzo ran its services on Kubernetes; two weeks earlier the platform team had changed the etcd cluster from 3 to 9 members (3 per zone). On 27 October 2017 current-account payments could fail. According to the post-mortem by the Head of Engineering published on 30 October 2017, the root cause was <em>a bug in Kubernetes and the etcd client that can make requests time out after a cluster reconfiguration</em>; the apiserver/linkerd stopped receiving service updates, restarting linkerd and then the apiservers did not clear it, and in the end a service with no endpoints had to be deleted. Original: <a href="https://community.monzo.com/t/resolved-current-account-payments-may-fail-major-outage-27-10-2017/26296/95" target="_blank" rel="noopener">Monzo Community — post-mortem</a> (listed on k8s.af). <strong>Plainly:</strong> this case is not a slow disk or NOSPACE — I read the other etcd entries on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> and could not verify any with a disk or quota cause and a readable source, so I do not invent one. The lesson for etcd maintenance: <strong>changing the member count or etcd configuration is a high-risk change, not a chore</strong>. Prevention: rehearse that exact operation (adding/removing members) on a staging cluster of the same version first; take a snapshot (lesson 4.2) right before; change one member at a time and wait for <code>endpoint health</code> and <code>member list</code> to look right before the next; keep a rollback runbook; watch the apiserver's timeout errors after the change.</p>
<p>The familiar NOSPACE/disk incident shapes (I describe the shapes, I do not cite a company):</p>
<ul>
<li><strong>A component writing wildly:</strong> a controller stuck in a loop keeps writing Events or custom objects ⇒ the file balloons past the quota ⇒ NOSPACE. Defence: alert on the growth rate of the db and count keys by type (section 4).</li>
<li><strong>A bad actor or a careless user:</strong> anyone allowed to create objects can fill etcd (thousands of ConfigMaps, heavy Secrets). Block it with per-namespace ResourceQuota (which can cap object counts too — see this course's quota chapter) and tight RBAC (chapter 5). Note this is something cluster mechanisms <em>can stop</em> if you turn them on; a slow disk from a noisy server is something no Kubernetes mechanism fixes for you.</li>
<li><strong>A disk shared with something noisy:</strong> section 6.</li>
</ul>

<h3>11. With cuongthai.com: how it is done today, and when you would need this</h3>
<div class="note-ct"><p>cuongthai.com runs on one VPS with Docker Compose and <strong>has no etcd</strong>. Its main store is PostgreSQL, which has exactly the same trio of problems: a history of old records (bloat, cleaned by VACUUM), a disk ceiling (the VPS disk), and fsync latency. It has already happened: on 18/08/2026 one deploy died midway with <code>no space left on device</code> (the VPS disk dropped to 1.8 GB during a build), and the build cache once ballooned to 7.6 GB on the very disk holding PostgreSQL. How cuongthai.com guards against it: build on the home machine, plus a weekly scheduled disk-cleaning job.</p>
<p><strong>The mapping:</strong> etcd's NOSPACE ≈ "a full disk kills PostgreSQL"; defrag ≈ VACUUM FULL / disk cleanup; "a dedicated disk for etcd" ≈ not keeping the build cache on the same disk as PostgreSQL. The difference: etcd has its own <em>soft</em> ceiling (the quota) and raises NOSPACE <em>before</em> the disk is truly full — PostgreSQL on a VPS only dies when the disk is really full. <strong>When you would need this:</strong> only when you run your own Kubernetes cluster; with a VPS plus Compose you have no etcd to look after, and a disk-space alert is enough.</p></div>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, telecoms, enterprise customers): alerts on db/quota, p99 fsync and leader changes; etcd on a dedicated disk/SSD; <strong>scheduled defrag</strong> in a maintenance window (a CronJob as the Kubernetes page suggests, or a timer on the node) <em>after a snapshot</em>; etcd flag changes through a change request; a "NOSPACE" runbook with the order compact → defrag → disarm.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs etcd — you usually cannot touch it; your team's job is not to create millions of objects (CRDs, Events, Secrets) that slow the cluster, and to watch the limits the provider publishes.</li>
<li><strong>Intern DevOps in week one:</strong> is typically asked to read dashboards/alerts and run <em>read-only</em> commands (<code>endpoint status</code>, <code>alarm list</code>); defrag/disarm only with an owner next to you and a ticket.</li>
</ul>

<h3>13. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Task (suggested 8 minutes):</strong> on a single-control-plane kubeadm cluster, <code>kubectl create</code> reports <code>etcdserver: mvcc: database space exceeded</code>. Bring the cluster back to a writable state. Do not delete user data.</p>
<p><strong>Solution, command by command:</strong></p>
<pre><code class="language-bash">export EC="sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
$EC alarm list
REV=$($EC endpoint status --write-out=json | jq '.[0].Status.header.revision')
$EC compact "$REV"
$EC defrag
$EC alarm disarm
$EC alarm list
kubectl create configmap thu-ghi --from-literal=a=1
kubectl delete configmap thu-ghi</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first <code>alarm list</code> prints a line with NOSPACE; after <code>disarm</code> the second <code>alarm list</code> prints nothing; <code>kubectl create configmap</code> reports success (<code>configmap/thu-ghi created</code>) and <code>delete</code> reports it deleted. <strong>Done when:</strong> the test write succeeds and the alarm list is empty. If <code>create</code> still fails, go back to section 4: you forgot to defrag before disarming.</p></div>

<h3>14. What interviewers will ask</h3>
<ul>
<li><strong>Intern/fresher — "The cluster says database space exceeded. What do you do?"</strong> Model answer: <code>alarm list</code> to confirm NOSPACE; compact to the current revision; defrag each member; <code>alarm disarm</code>; then find the heavy writer. <em>Dig deeper:</em> why is compaction not enough? (the file does not shrink; only defrag reclaims it). <em>Common mistake:</em> disarming before defrag, or raising the quota and stopping there.</li>
<li><strong>1–2 years — "Why must defrag go one member at a time?"</strong> Model answer: a defragmenting member cannot serve; a 3-member cluster survives losing 1 but not 2. <em>Dig deeper:</em> what if the cluster is already one member short? (do not defrag). <em>Common mistake:</em> running them in parallel "to be faster".</li>
<li><strong>1–2 years — "Why does etcd often lose its leader on cloud VMs?"</strong> Model answer: slow fsync ⇒ late heartbeats ⇒ re-election; measure p99 wal fsync, use a dedicated disk. <em>Dig deeper:</em> which parameters can be tuned? (heartbeat-interval, election-timeout; election at least 5× heartbeat). <em>Common mistake:</em> raising the timeout without fixing the disk.</li>
<li><strong>3+ years — "Design monitoring for etcd on a production cluster."</strong> Model answer: db/quota, fragmentation ratio, p99 fsync/commit, has_leader, rate of leader changes; scheduled defrag after a snapshot; a NOSPACE runbook; drills. <em>Dig deeper:</em> the recommended maximum db size? (<strong>8 GiB</strong> per the etcd v3.5/v3.6 limits page — the default quota is 2 GiB; above 8 GiB etcd warns at startup; why keep it small: defrag, snapshot and restore all take longer as the file grows; and say you would re-check it against the running version). <em>Common mistake:</em> alerting on cumulative counters instead of rates.</li>
</ul>

<h3>15. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">Lesson 4.5</a> (you will learn it properly there): the disaster drill — losing a control plane node, timing the recovery.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">Lesson 4.3</a>: when rescuing NOSPACE fails, restore from a snapshot.</li>
<li>The <a href="/courses/distributed-systems">distributed-systems</a> course (you will learn it properly there): Raft, logs and WAL from theory.</li>
<li>The <a href="/courses/observability-monitoring">observability-monitoring</a> course: build Prometheus to set the alerts from section 7.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the three simulations from sections 4, 5 and 7 and change one assumed number (for example the quota in <code>01-quota-nospace.mjs</code>) to see how the limit moves.</li>
<li>Run <code>04-do-fsync.mjs</code> on your machine, then again with a directory argument on a USB drive or another folder: compare p99.</li>
<li>On the control plane node: run section 4 and write down DB SIZE and the key type with the most keys.</li>
<li>Defrag one by one per section 5 (after a snapshot from lesson 4.2) and note DB SIZE afterwards.</li>
<li>Write three lines into the LabFlow cluster notebook: the cluster's compaction flags, p99 fsync, and the db/quota ratio.</li>
</ol><p><strong>Done when:</strong> you have DB SIZE before/after defrag for all three members and <code>alarm list</code> is empty.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Revision</span><span class="v">The ever-increasing number after each write/delete; used to read history.</span></div>
<div class="kv"><span class="k">MVCC (multi-version concurrency control)</span><span class="v">The store keeps several versions of a key instead of overwriting.</span></div>
<div class="kv"><span class="k">Compaction</span><span class="v">Drops versions older than a revision; the file does not shrink yet.</span></div>
<div class="kv"><span class="k">Defragmentation</span><span class="v">Rebuilds the file with only live data, giving space back to the disk; blocks the member while it runs.</span></div>
<div class="kv"><span class="k">Space quota</span><span class="v">The ceiling on the db file size, flag <code>--quota-backend-bytes</code>.</span></div>
<div class="kv"><span class="k">NOSPACE</span><span class="v">The cluster-wide alarm: read and delete only; cleared with <code>alarm disarm</code> after space is freed.</span></div>
<div class="kv"><span class="k">fsync</span><span class="v">Forces the operating system to write cached data to the storage medium.</span></div>
<div class="kv"><span class="k">p99 (99th percentile)</span><span class="v">99% of measurements are faster than this — it measures the slow tail.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>etcd only appends: each write/delete is a revision, so the file grows even when the object count does not.</li>
<li>Compaction drops history but does not shrink the file; only defrag returns space.</li>
<li>Past <code>--quota-backend-bytes</code> ⇒ NOSPACE ⇒ read and delete only; rescue order: compact → defrag → disarm.</li>
<li>Defrag blocks the member that runs it ⇒ one at a time, only with enough healthy members, after a snapshot.</li>
<li>Every write must finish fsync before it is acknowledged: a slow disk ⇒ lost leader; etcd FAQ: p99 fsync under 10 ms, commit under 25 ms.</li>
<li>Watch db/quota, fragmentation, p99 fsync/commit, has_leader and the <em>rate</em> of leader changes — not cumulative totals.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">The official page: compaction, auto-compaction, defragmentation, space quota and the NOSPACE alarm.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/dev-guide/limit/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">etcd — System limits</span><span class="lc-sub">The default 2 GiB quota, the suggested 8 GiB maximum and the request size limit.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/faq/" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">etcd — FAQ</span><span class="lc-sub">The reference thresholds p99 fsync under 10 ms and commit under 25 ms, and why a slow disk loses the leader.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/tuning/" target="_blank" rel="noopener">
  <span class="lc-ico">🎛</span>
  <span class="lc-body"><span class="lc-title">etcd — Tuning</span><span class="lc-sub">heartbeat-interval, election-timeout and the warning about disk latency.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/hardware/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">etcd — Hardware recommendations</span><span class="lc-sub">SSD, CPU, RAM and network for etcd.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The Kubernetes page: defrag is expensive and can run as a CronJob; snapshots and restore.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves — search for etcd.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Bảo trì etcd</span>
<h2>etcd không tự dọn mình: ghi càng nhiều, file càng phình — tới hạn mức thì cả cụm chỉ còn đọc, và cách cứu là compaction rồi defrag từng thành viên</h2>
<p class="lead">Ba bài trước dạy bạn nói chuyện với etcd, chụp snapshot và khôi phục. Bài này dạy phần ít ai nhắc cho tới đêm cụm "đứng hình": vì sao file dữ liệu của etcd cứ lớn dần dù số đối tượng không tăng, <strong>cảnh báo NOSPACE</strong> (hết hạn mức dung lượng — cụm chỉ còn đọc và xoá) là gì, <strong>compaction</strong> (nén lịch sử) khác <strong>defragmentation</strong> (chống phân mảnh, trả chỗ trống cho đĩa) thế nào, vì sao phải defrag <em>từng</em> thành viên, vì sao etcd cần <strong>đĩa nhanh</strong> (đo fsync), và những chỉ số đáng đặt cảnh báo. Có mô phỏng chạy thật, một phép đo fsync thật trên máy soạn, và chuỗi lệnh cho 3 máy ảo của bạn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-4-4-bao-tri-etcd/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-4-4-bao-tri-etcd/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">bài 1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: etcd là <em>sổ cái gốc</em> của cụm — mọi đối tượng nằm dưới khoá <code>/registry/…</code>; Raft cần quá bán (quorum) thành viên còn sống mới ghi được; <code>etcdctl</code> bắt buộc ba cờ chứng chỉ <code>--cacert --cert --key</code>; snapshot là bản chụp nhất quán cất ra ngoài node. Bài này không lặp lại các phần đó — nó trả lời câu hỏi "cái sổ cái ấy <em>sống</em> thế nào qua nhiều tháng".</p></div>
<div class="callout warn"><p><strong>Kiểm phiên bản etcd trước khi tin bài này.</strong> Mọi tham chiếu (tên cờ, tên chỉ số, con số) lấy theo tài liệu <strong>etcd v3.5</strong>; cụm kubeadm mới hơn có thể chạy etcd 3.6. Trên node control plane chạy <code>sudo grep 'image:' /etc/kubernetes/manifests/etcd.yaml</code> (tag image = phiên bản etcd) hoặc <code>etcdctl version</code>. Rồi đối chiếu cờ bằng <code>etcd --help</code> và tên chỉ số bằng <code>curl -s http://127.0.0.1:2381/metrics | grep etcd_</code> trên bản đang chạy — nếu khác bài, tin bản đang chạy.</p></div>
<p>Hình dung etcd là một cuốn sổ cái <strong>chỉ được ghi thêm dòng, không bao giờ tẩy xoá</strong>. Mỗi lần ai đó đổi một đối tượng, etcd ghi thêm một dòng mới với số thứ tự tăng dần (gọi là <strong>revision</strong> — số phiên bản toàn cục của kho). Dòng cũ vẫn nằm đó để các ai đang theo dõi (<em>watch</em>) đọc được lịch sử. Muốn sổ không dày mãi, định kỳ phải <em>xé bỏ</em> các trang cũ (compaction) rồi <em>đóng lại cuốn sổ cho gọn</em> (defrag).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi</span><span class="lz-d">Mỗi lần ghi hoặc xoá tạo thêm một revision. Lease của node, Event, trạng thái pod bị cập nhật liên tục nên sinh rất nhiều revision.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lịch sử chất đống</span><span class="lz-d">Bản cũ của mỗi khoá nằm lại trong file db. File lớn dần dù số khoá "sống" gần như không đổi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Compaction</span><span class="lz-d">Bỏ lịch sử cũ hơn một revision. Chỗ đó thành trang trống <em>bên trong</em> file — file chưa nhỏ lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Defrag</span><span class="lz-d">Dựng lại file chỉ chứa dữ liệu còn dùng, trả dung lượng thừa cho đĩa. Thành viên đang defrag không phục vụ được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Quota</span><span class="lz-d">Nếu kích thước file vượt hạn mức, etcd dựng alarm NOSPACE: cụm chỉ còn đọc và xoá khoá.</span></div>
</div>

<h3>2. Vì sao file phình: MVCC, lịch sử và ai đang ghi liên tục</h3>
<p>etcd dùng mô hình <strong>MVCC</strong> (multi-version concurrency control — điều khiển đồng thời đa phiên bản): mỗi khoá có nhiều phiên bản theo revision, đọc được "khoá này ở revision N trông thế nào". Ai từng đọc bài PostgreSQL về <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">VACUUM và bloat</a> sẽ thấy quen: PostgreSQL cũng giữ bản cũ của dòng, cần VACUUM dọn, và <em>VACUUM thường chỉ đánh dấu chỗ trống tái dùng chứ không trả đĩa</em> — giống compaction ở đây; còn VACUUM FULL dựng lại bảng — giống defrag.</p>
<p>Trong cụm Kubernetes, những thứ ghi liên tục là: <strong>Lease</strong> của từng node (kubelet gia hạn đều đặn để báo "tôi còn sống"), <strong>Event</strong>, trạng thái pod/node, và mọi controller viết lại <code>status</code>. Cụm càng nhiều node và controller, tốc độ sinh revision càng cao. Điều đó giải thích một hiện tượng làm người mới hoang mang: <em>số đối tượng không tăng, nhưng file db tăng</em>.</p>
<div class="callout warn"><p>etcd KHÔNG có "tự dọn đĩa cho bạn" theo nghĩa trả file về nhỏ. Compaction giải phóng chỗ <em>trong</em> file; chỉ defrag mới làm file nhỏ lại. Hai thao tác này tách biệt, và nhầm lẫn giữa chúng là lý do phổ biến khiến người ta "đã compact rồi mà vẫn NOSPACE".</p></div>

<h3>3. Compaction: nén lịch sử — ai làm, khi nào, làm tay thế nào</h3>
<p>Lệnh làm tay: <code>etcdctl compact &lt;revision&gt;</code> — bỏ mọi lịch sử cũ hơn revision đó. Sau đó đọc phiên bản cũ hơn sẽ báo lỗi chứa <code>mvcc: required revision has been compacted</code> (trang bảo trì etcd v3.5). Phía etcd còn có hai cờ tự nén: <code>--auto-compaction-mode</code> (<code>periodic</code> hoặc <code>revision</code>) và <code>--auto-compaction-retention</code> (ví dụ <code>1h</code>, hoặc <code>1000</code> ở chế độ revision).</p>
<p>Trong Kubernetes, bạn thường <strong>không phải tự nén</strong>: kube-apiserver có cờ <code>--etcd-compaction-interval</code> — "khoảng cách giữa các yêu cầu compaction", đặt <code>0</code> thì tắt — giá trị mặc định là <code>5m0s</code> (đọc trang kube-apiserver ngày 10/12/2026). Nghĩa là apiserver cứ vài phút lại bảo etcd nén lịch sử. Vì thế "compaction không chạy" hiếm khi là thủ phạm trong cụm kubeadm; thủ phạm hay là <em>file chưa được defrag</em> hoặc một thành phần ghi quá nhiều.</p>
<p>Cờ <code>--etcd-compaction-interval</code> và giá trị mặc định ở trên lấy theo tài liệu hiện hành — hãy xác nhận bằng <code>kube-apiserver --help</code> (hoặc xem manifest) trên bản của bạn. Mục tiêu ở bài này: bạn tự nén được khi cần (ví dụ cứu NOSPACE), và biết đọc cờ trong manifest static pod của etcd để biết ai đang nén. Bước 3 trong "Chạy thử từng bước" (mục 8) làm việc đó.</p>

<h3>4. Cảnh báo NOSPACE: khi cụm chỉ còn đọc</h3>
<p><strong>Space quota</strong> (hạn mức dung lượng) là trần cho kích thước file db của <em>mỗi</em> thành viên, đặt bằng cờ <code>--quota-backend-bytes</code> (đơn vị byte). Trang bảo trì etcd v3.5 chỉ nói mặc định là một mức "thận trọng, hợp với đa số ứng dụng"; con số nằm ở <a href="https://etcd.io/docs/v3.5/dev-guide/limit/" target="_blank" rel="noopener">trang giới hạn (limit) của etcd v3.5</a>: mặc định <strong>2 GiB</strong>, và <strong>8 GiB là mức tối đa được khuyến nghị</strong> cho môi trường thông thường — đặt <code>--quota-backend-bytes</code> vượt mức đó thì etcd cảnh báo ngay lúc khởi động (trang v3.6 ghi y hệt). Vẫn nên xác nhận bằng <code>etcd --help</code> trên bản đang chạy. Khi file vượt hạn mức, etcd phát <strong>alarm</strong> (báo động) toàn cụm tên <strong>NOSPACE</strong>; từ đó <em>chỉ</em> đọc khoá và xoá khoá được; ghi thất bại với lỗi <code>etcdserver: mvcc: database space exceeded</code>.</p>
<p>Với Kubernetes, hậu quả theo chuỗi: apiserver vẫn trả lời <code>kubectl get</code> (đọc còn), nhưng <code>kubectl apply/create</code>, việc gia hạn Lease của kubelet, việc controller ghi <code>status</code>… đều không ghi được. Cụm "trông còn sống nhưng không làm được gì mới", và kéo dài thì node có thể bị coi là không còn báo cáo.</p>
<p>Dưới đây là mô phỏng nhỏ, đọc từng dòng để thấy <em>thứ tự cứu</em>. Hạn mức và kích thước ở đây là <strong>số giả định</strong> (KiB) cho dễ nhìn; chương trình nói rõ nó giữ quy tắc nào và bỏ qua gì.</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/01-quota-nospace.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc theo etcd.io/docs/v3.5/op-guide/maintenance/ (kích thước là số giả định)
1. ghi đè liên tục tới khi chạm quota rev=125  dùng=1000 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   ghi lần 126 → etcdserver: mvcc: database space exceeded
   thử ghi tiếp  → etcdserver: mvcc: database space exceeded
   thử đọc       → được (đọc luôn còn)
   thử xoá       → OK rev=126
2. NOSPACE: chỉ đọc + xoá          rev=126  dùng=1000 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   compact       → compacted revision 126
3. sau compaction (file KHÔNG nhỏ lại) rev=126  dùng= 152 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   disarm sớm    → alarm cleared (file vẫn sát quota?  đúng )
   ghi thử       → etcdserver: mvcc: database space exceeded
4. disarm khi chưa defrag          rev=126  dùng= 152 KiB  file=1000 KiB  quota=1000  NOSPACE=CÓ
   defrag        → Finished defragmenting
5. sau defrag (file mới nhỏ lại)   rev=126  dùng= 152 KiB  file= 152 KiB  quota=1000  NOSPACE=CÓ
   disarm        → alarm cleared
   ghi thử       → OK rev=127
6. ghi lại được                    rev=127  dùng= 160 KiB  file= 160 KiB  quota=1000  NOSPACE=không</div>
<p>Đọc kết quả: (1) ghi đè mãi tới khi file chạm hạn mức thì ghi bị từ chối; (2) khi NOSPACE, đọc và xoá vẫn được; (3) <strong>compaction làm lượng "đang dùng" tụt từ 1000 xuống 152 KiB nhưng file vẫn 1000</strong> — nên vẫn sát hạn mức; (4) tháo alarm (disarm) quá sớm thì lần ghi tiếp theo bị từ chối và alarm dựng lại; (5) chỉ <strong>defrag</strong> mới làm file nhỏ lại; (6) lúc đó disarm mới "dính". Thứ tự đúng — đúng như trang etcd — là <strong>compact → defrag → disarm</strong>.</p>
<div class="callout warn"><p><strong>Mô phỏng ≠ etcd thật.</strong> Nó giữ quy tắc "ghi tạo revision; compaction bỏ lịch sử; defrag mới thu file; vượt quota thì NOSPACE chỉ đọc/xoá" theo <a href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">trang bảo trì etcd v3.5</a>. Nó bỏ qua bbolt, kích thước trang, Raft và nhiều thành viên; cách nó so "file + phần ghi thêm" với quota là giả định của người soạn.</p></div>

<h4>Tìm thủ phạm trước khi nén</h4>
<p>Nén và defrag chỉ là cầm máu. Nếu một controller lỗi đang ghi ồ ạt, ngày mai file lại đầy. Lệnh dưới đếm số khoá theo loại tài nguyên (cột đầu là số khoá, cột sau là loại) — chạy trên node control plane của bạn:</p>
<pre><code class="language-bash">EC="sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"

$EC endpoint status --write-out=table
$EC alarm list
$EC get /registry --prefix --keys-only | grep . | cut -d/ -f3 | sort | uniq -c | sort -rn | head</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>endpoint status</code> in một bảng có cột DB SIZE (kích thước file) cho từng endpoint; <code>alarm list</code> in <em>không dòng nào</em> nếu cụm khoẻ (nếu đang NOSPACE sẽ có dòng ghi <code>NOSPACE</code>); lệnh cuối in tối đa mười dòng "số khoá + loại" (thường <code>events</code>, <code>pods</code>, <code>secrets</code>… đứng đầu). Một số bản etcd có thêm cột DB SIZE IN USE — kiểm trên bản của bạn. <strong>Đạt khi:</strong> bạn nói được loại tài nguyên nào chiếm nhiều khoá nhất. Lệnh <code>get --prefix --keys-only</code> đọc toàn bộ danh sách khoá nên tốn — đừng chạy dồn dập trên cụm lớn giờ cao điểm.</p></div>

<div class="callout ok"><p><strong>Máy bạn không có <code>etcdctl</code>?</strong> kubeadm không cài sẵn nó trên host (etcd chạy trong container). Hoặc cài theo <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">bài 4.1</a>, hoặc chạy ngay trong pod: <code>kubectl -n kube-system exec etcd-&lt;tên-node&gt; -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint status --write-out=table</code>. Ba đường dẫn chứng chỉ là đường <em>bên trong pod</em> (cùng thư mục <code>/etc/kubernetes/pki/etcd/</code>). Pod etcd không có <code>jq</code> và <code>grep</code> cũng hạn chế, nên với lệnh có đường ống, hãy chạy <code>etcdctl</code> trong pod và để phần lọc ở máy bạn (<code>kubectl exec … | grep …</code>).</p></div>
<h4>Sơ đồ thứ tự cứu NOSPACE</h4>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xác nhận: <code>alarm list</code> có NOSPACE</div><div class="lz-nsub">Đừng đoán từ triệu chứng — lỗi "database space exceeded" trong log apiserver chỉ là gợi ý.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chụp snapshot nếu còn đọc được</div><div class="lz-nsub">Bài 4.2. Đọc vẫn được nên snapshot vẫn chụp được — trước khi động vào dữ liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compact tới revision hiện tại</div><div class="lz-nsub">Giải phóng chỗ bên trong file.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Defrag từng thành viên, lần lượt</div><div class="lz-nsub">Mới trả dung lượng cho đĩa — mục 5.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>alarm disarm</code> rồi thử ghi</div><div class="lz-nsub"><code>kubectl create configmap</code> thử rồi xoá. Cuối cùng tìm và sửa nguồn ghi quá nhiều.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "compact xong, disarm xong, vẫn NOSPACE".</strong> Compaction không làm file nhỏ lại, nên file vẫn sát hạn mức và lần ghi kế tiếp dựng lại alarm. Luôn chạy <code>defrag</code> trước <code>disarm</code>. Cách tránh sâu hơn: đặt cảnh báo khi file tới mức cao so với hạn mức (mục 7) để không bao giờ phải cứu lúc nửa đêm.</p></div>

<h3>5. Defrag từng thành viên — và vì sao không bấm cùng lúc</h3>
<p>Trang bảo trì ghi rõ: defragmentation "chặn hệ thống đọc và ghi dữ liệu trong lúc dựng lại trạng thái" — nói cách khác, thành viên đang defrag <strong>không phục vụ được</strong>. Trang "Operating etcd clusters for Kubernetes" nhắc thêm: defrag là thao tác đắt, nên chạy <em>càng ít càng tốt</em>, nhưng vẫn phải đủ để không thành viên nào vượt hạn mức (trang cũng gợi ý có thể chạy dưới dạng CronJob). Defrag dựng một file mới nên cần chỗ trống trên đĩa — đừng chờ tới lúc đĩa đầy mới defrag.</p>
<p>Với cụm 3 thành viên (quorum = 2), mỗi lúc chỉ một thành viên được phép "vắng mặt". Mô phỏng sau dùng thời lượng defrag <strong>giả định</strong> (3–5 giây) để so ba cách làm:</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/02-defrag-tung-thanh-vien.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — 3 thành viên, quorum = 2; thời lượng defrag là số giả định
--- A. lần lượt: follower trước, leader cuối
  t= 0s.. 3s  đang defrag: cp2         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  t= 3s.. 8s  đang defrag: cp3         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  t= 8s..12s  đang defrag: cp1         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  tổng thời gian cụm không ghi được: 0s
--- B. bấm cùng lúc cả ba (một vòng for chạy nền &amp;)
  t= 0s.. 3s  đang defrag: cp1,cp2,cp3 còn phục vụ 0/3  → MẤT QUORUM: cụm không ghi được
  t= 3s.. 4s  đang defrag: cp1,cp3     còn phục vụ 1/3  → MẤT QUORUM: cụm không ghi được
  t= 4s.. 5s  đang defrag: cp3         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  tổng thời gian cụm không ghi được: 4s
--- C. hai cái chồng nhau (vội, không chờ lệnh trước xong)
  t= 0s.. 1s  đang defrag: cp2         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  t= 1s.. 3s  đang defrag: cp2,cp3     còn phục vụ 1/3  → MẤT QUORUM: cụm không ghi được
  t= 3s.. 6s  đang defrag: cp3         còn phục vụ 2/3  → cụm GHI ĐƯỢC
  tổng thời gian cụm không ghi được: 2s</div>
<p>Cách A (lần lượt) không bao giờ mất quorum. Cách B (một vòng <code>for … &amp;</code> chạy nền, bấm cùng lúc) có quãng cụm không ghi được. Cách C (lệnh sau chồng lên lệnh trước vì vội) cũng có. Thứ tự "follower trước, leader cuối" là <strong>thói quen thận trọng</strong> (để leader không bị chặn sớm rồi phải bầu lại sớm) — không phải câu chữ của trang etcd; nhớ nó là thực hành tốt, không phải luật.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trước khi defrag</span><span class="lz-v">Snapshot mới + kiểm <code>endpoint health</code> cả ba + đĩa còn chỗ trống</span></div>
<div class="lz-layer"><span class="lz-k">Trong khi defrag</span><span class="lz-v">Một thành viên mỗi lần; chờ lệnh trước xong và thành viên "healthy" rồi mới sang cái tiếp</span></div>
<div class="lz-layer"><span class="lz-k">Sau khi defrag</span><span class="lz-v">So DB SIZE trước/sau từng thành viên; <code>alarm list</code>; thử ghi một ConfigMap</span></div>
</div>
<p>Lệnh cho 3 máy ảo (đổi địa chỉ cho khớp bạn; thứ tự trong vòng lặp: hai follower rồi leader — bạn xác định leader bằng cột IS LEADER của <code>endpoint status</code>):</p>
<pre><code class="language-bash">for EP in https://192.168.64.11:2379 https://192.168.64.12:2379 https://192.168.64.10:2379; do
  echo "== defrag $EP"
  sudo etcdctl --endpoints="$EP" --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key defrag
  sudo etcdctl --endpoints="$EP" --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health
done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> mỗi vòng lặp in dòng <code>== defrag …</code>, lệnh <code>defrag</code> in một thông báo hoàn tất (kiểu "Finished defragmenting etcd member"), rồi <code>endpoint health</code> in healthy kèm thời gian. <strong>Đạt khi:</strong> cả ba endpoint healthy sau vòng lặp, và <code>endpoint status</code> cho thấy DB SIZE của từng thành viên không lớn hơn trước. Etcd còn có chế độ defrag ngoại tuyến (<code>--data-dir</code> khi etcd tắt) và cờ <code>--cluster</code>; bài này chỉ dạy từng endpoint một để bạn kiểm soát được.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — defrag khi cụm đã mất một thành viên.</strong> Cụm 3 thành viên đang chỉ còn 2 mà bạn defrag một cái nữa thì 2 − 1 = 1 &lt; quorum 2: cụm ngừng ghi. Kiểm <code>member list</code> và <code>endpoint health</code> trước mỗi lần; chỉ defrag khi đủ thành viên khoẻ.</p></div>

<h3>6. etcd cần đĩa nhanh — đo fsync</h3>
<p>Vì sao đĩa quan trọng với một kho nhỏ như etcd? Vì mỗi lần ghi, thành viên phải <strong>chốt dòng log xuống đĩa bằng fsync</strong> (lệnh bắt hệ điều hành đẩy dữ liệu từ bộ nhớ đệm xuống phương tiện lưu trữ) <em>trước khi</em> trả lời "đã nhận" cho đa số quorum. Đĩa chậm ⇒ mỗi lần ghi chậm ⇒ và heartbeat của leader gửi trễ ⇒ follower tưởng leader mất ⇒ <strong>bầu lại</strong>. Trang Tuning của etcd: cụm "rất nhạy với độ trễ đĩa", hoạt động đĩa của tiến trình khác "có thể gây fsync rất lâu"; mặc định heartbeat là <code>100ms</code>, election timeout <code>1000ms</code>. Trang FAQ nêu ngưỡng tham chiếu: <strong>p99 của <code>wal_fsync_duration_seconds</code> nên dưới 10 ms</strong>, <strong>p99 của <code>backend_commit_duration_seconds</code> nên dưới 25 ms</strong>. ("p99" = 99% lần đo nhanh hơn mức đó.) Trang phần cứng khuyên dùng SSD, thường 2–4 nhân CPU và 8 GB RAM là đủ cho cụm thường.</p>
<p>Quen thuộc với bạn: PostgreSQL cũng fsync WAL mỗi lần commit — xem <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">write() chưa phải đã lên đĩa</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">đêm Postgres chết vì đĩa</a>. Cùng một nguyên lý: log ghi trước (write-ahead) buộc phải chờ đĩa.</p>
<p><strong>Đo thật.</strong> Chương trình dưới ghi 300 khối 2300 byte (cỡ gần một bản ghi nhỏ) rồi fsync từng lần, đo từng lần. Đây là <strong>một lần chạy</strong> trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác; lưu ý macOS không ép fsync tới tận phương tiện lưu trữ nên số này chỉ để so tương đối, không phải thước đo của đĩa máy chủ.</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/04-do-fsync.mjs</code></pre>
<div class="out">ĐO THẬT (một lần chạy) — darwin arm64, Node 26.8.1, 300 lần ghi 2300 B + fsync
p50 = 4.622 ms   p99 = 8.155 ms   max = 12.651 ms
p99 &lt; 10 ms: đạt ngưỡng tham chiếu của FAQ etcd (lưu ý: số trên macOS chưa chắc chạm tới đĩa vật lý)</div>
<p>Trên máy ảo của bạn, đo chỗ <em>etcd sẽ ghi</em> bằng <code>fio</code> (công cụ đo đĩa). Cách này là kỹ thuật phổ biến trong cộng đồng, <strong>không phải lệnh trích từ trang chính thức của etcd</strong> mà tôi kiểm được — nên hãy coi ngưỡng 10 ms của FAQ (cho chỉ số p99 fsync mà etcd tự đo) là mốc tham chiếu: bạn đọc mục 99.00th trong phần <em>sync percentiles</em> của fio để so tương đối. Không có fio thì dùng <code>dd</code> phương án phụ (cho ra thông lượng, thô hơn).</p>
<pre><code class="language-bash">sudo mkdir -p /var/lib/etcd-thu
sudo fio --rw=write --ioengine=sync --fdatasync=1 --directory=/var/lib/etcd-thu --size=22m --bs=2300 --name=etcd-fsync
sudo rm -rf /var/lib/etcd-thu</code></pre>
<pre><code class="language-bash">sudo mkdir -p /var/lib/etcd-thu
sudo dd if=/dev/zero of=/var/lib/etcd-thu/t.bin bs=2300 count=1000 oflag=dsync
sudo rm -rf /var/lib/etcd-thu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm, không có fio) — trên máy ảo của bạn, cần thấy:</strong> fio in một khối thống kê; trong đó dòng về <em>sync</em> (fdatasync) có bảng "percentiles" kèm mục 99.00th. <strong>Đạt khi:</strong> bạn đọc ra con số p99 đồng bộ và nói được nó nhỏ hơn hay lớn hơn 10 ms. Đo trong thư mục thử riêng (<code>/var/lib/etcd-thu</code>), <em>không</em> ghi vào <code>/var/lib/etcd</code> thật.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt etcd chung đĩa với thứ ồn ào.</strong> Kéo ảnh container, ghi log nặng hoặc build trên cùng đĩa với etcd làm fsync dài ra theo từng đợt, và cụm mất leader "ngẫu nhiên". Trang Tuning của etcd cảnh báo đúng điều này. Cách tránh: đĩa riêng (hoặc ít nhất phân vùng riêng) cho <code>/var/lib/etcd</code>; theo dõi p99 fsync.</p></div>

<h3>7. Chỉ số etcd đáng theo dõi</h3>
<p>etcd mở chỉ số dạng Prometheus. Cụm kubeadm thường đặt <code>--listen-metrics-urls=http://127.0.0.1:2381</code> (manifest mẫu ở bài 4.1 có dòng này) nên trên node control plane bạn xem được bằng <code>curl</code>. Danh sách ngắn, mỗi dòng gắn với một chuyện đã học ở bài này:</p>
<table>
<thead><tr><th>Chỉ số</th><th>Cho biết</th><th>Báo khi</th></tr></thead>
<tbody>
<tr><td><code>etcd_mvcc_db_total_size_in_bytes</code> / <code>etcd_server_quota_backend_bytes</code></td><td>File db chiếm bao nhiêu phần hạn mức</td><td>Tới mức cao (ví dụ bạn chọn 80%) — còn thời gian xử lý trước NOSPACE</td></tr>
<tr><td><code>etcd_mvcc_db_total_size_in_use_in_bytes</code></td><td>Phần file thật sự đang chứa dữ liệu</td><td><code>1 − in_use / total</code> cao ⇒ phân mảnh nhiều, defrag có lời</td></tr>
<tr><td><code>etcd_disk_wal_fsync_duration_seconds</code></td><td>Thời gian fsync WAL</td><td>p99 từ 10 ms trở lên (FAQ etcd)</td></tr>
<tr><td><code>etcd_disk_backend_commit_duration_seconds</code></td><td>Thời gian commit vào file db</td><td>p99 từ 25 ms trở lên (FAQ etcd)</td></tr>
<tr><td><code>etcd_server_has_leader</code></td><td>Thành viên có thấy leader không</td><td>Bằng 0 ⇒ không ghi được</td></tr>
<tr><td><code>etcd_server_leader_changes_seen_total</code></td><td>Số lần đổi leader (đếm tích luỹ)</td><td>Tăng nhanh trong một giờ ⇒ đĩa/mạng bất ổn</td></tr>
<tr><td><code>etcd_server_proposals_failed_total</code></td><td>Số đề xuất Raft thất bại (tích luỹ)</td><td>Tăng nhanh</td></tr>
</tbody></table>
<p>Lưu ý về cách đọc: <code>_total</code> là bộ đếm cộng dồn từ lúc tiến trình khởi động — bạn xem <em>tốc độ tăng</em> (<code>increase(...[1h])</code>), không xem con số tuyệt đối. Trang chỉ số của etcd v3.5 liệt kê tên ngắn và ghi rằng nhóm đĩa có tiền tố <code>etcd_disk_</code>; tên đầy đủ trên bảng là tên bạn sẽ thấy ở <code>/metrics</code> — luôn xác nhận bằng <code>grep</code> trên bản của bạn trước khi viết luật cảnh báo.</p>
<p>Một mẫu văn bản chỉ số <strong>tự viết</strong> (không lấy từ cụm thật, cố ý chọn một cụm "bệnh") được chương trình sau đọc, tự tính p99 từ các bucket của histogram (nội suy tuyến tính, giống ý của <code>histogram_quantile</code>) rồi so với ngưỡng:</p>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/03-doc-chi-so.mjs</code></pre>
<div class="out">ĐỌC MẪU TỰ VIẾT (mau-metrics.txt) — ngưỡng theo etcd.io/docs/v3.5/faq/ ; p99 tự tính từ bucket
db file          : 1.80 GiB / quota 2.00 GiB = 90.0% quota  ⚠ gần quota
db đang dùng     : 0.57 GiB  → phân mảnh = 68.3% file là trang trống  ⚠ nên compaction+defrag
p99 wal fsync    : 30.1 ms  (ngưỡng &lt; 10 ms)  ✗ đĩa chậm
p99 backend commit: 26.8 ms  (ngưỡng &lt; 25 ms)  ✗ đĩa chậm
có leader        : ✓ có
đổi leader       : 7 lần từ lúc tiến trình khởi động (đếm tích luỹ; xem TỐC ĐỘ tăng, không xem số tuyệt đối)
đề xuất thất bại : 3 (cũng tích luỹ — cảnh báo khi tăng nhanh)</div>
<p>Mẫu này có: file chiếm 90% hạn mức, hơn nửa file là trang trống, p99 fsync 30,1 ms và p99 commit 26,8 ms — vượt ngưỡng: <em>đĩa chậm kèm file phình</em>, gần đúng "cụm sắp hỏng" cổ điển. Truy vấn PromQL bạn có thể dán vào Prometheus của cụm (làm ở khoá observability):</p>
<pre><code class="language-text">histogram_quantile(0.99, sum by (le, instance) (rate(etcd_disk_wal_fsync_duration_seconds_bucket[5m])))
histogram_quantile(0.99, sum by (le, instance) (rate(etcd_disk_backend_commit_duration_seconds_bucket[5m])))
etcd_mvcc_db_total_size_in_bytes / etcd_server_quota_backend_bytes
1 - etcd_mvcc_db_total_size_in_use_in_bytes / etcd_mvcc_db_total_size_in_bytes
increase(etcd_server_leader_changes_seen_total[1h])
etcd_server_has_leader == 0</code></pre>
<pre><code class="language-bash">curl -s http://127.0.0.1:2381/metrics | grep -E '^etcd_(mvcc_db_total_size|server_quota_backend_bytes|server_has_leader|server_leader_changes_seen_total|disk_wal_fsync_duration_seconds_(sum|count))'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên node control plane của bạn, cần thấy:</strong> vài dòng dạng <code>tên_chỉ_số giá_trị</code>: <code>etcd_server_has_leader 1</code>; kích thước db (byte) nhỏ hơn <code>etcd_server_quota_backend_bytes</code>; và hai dòng <code>_sum</code>, <code>_count</code> của fsync (chia sum cho count ra thời gian trung bình). <strong>Đạt khi:</strong> bạn tính được db đang chiếm bao nhiêu phần trăm hạn mức. Nếu <code>curl</code> bị từ chối: kiểm cờ <code>--listen-metrics-urls</code> trong <code>/etc/kubernetes/manifests/etcd.yaml</code>. Xem thêm khoá <a href="/courses/observability-monitoring">observability-monitoring</a> để dựng Prometheus.</p></div>

<h3>8. Chạy thử từng bước (trên máy ảo của bạn)</h3>
<p>Cần cụm kubeadm từ khoá này (nếu chưa có: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>). Cụm kind không tiện vì etcd nằm trong container node. Mọi lệnh dưới đây chạy trên node control plane. Nếu node chưa có <code>etcdctl</code>, dùng <code>kubectl -n kube-system exec etcd-&lt;tên-node&gt; -- etcdctl …</code> với cùng ba cờ chứng chỉ trỏ vào <code>/etc/kubernetes/pki/etcd/</code> trong pod (xem khung "Máy bạn không có etcdctl?" ở mục 4), hoặc cài theo <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">bài 4.1</a>.</p>
<ol>
<li><strong>Bước 1 — đọc trạng thái.</strong> Chạy khối lệnh ở mục 4 (<code>endpoint status</code>, <code>alarm list</code>, đếm khoá). Ghi lại DB SIZE.</li>
<li><strong>Bước 2 — xem cờ nén.</strong> Mở <code>/etc/kubernetes/manifests/etcd.yaml</code> và <code>kube-apiserver.yaml</code>, tìm <code>auto-compaction</code> và <code>etcd-compaction-interval</code>; ghi: có hay không, giá trị gì.</li>
<li><strong>Bước 3 — compact tay.</strong>
<pre><code class="language-bash">sudo apt-get install -y jq
REV=$($EC endpoint status --write-out=json | jq '.[0].Status.header.revision')
echo "revision hiện tại: $REV"
$EC compact "$REV"
$EC endpoint status --write-out=table</code></pre>
<p>Cần thấy: lệnh <code>compact</code> in dòng báo đã nén tới revision đó (kiểu "compacted revision …"). Nếu <code>jq</code> in <code>null</code>, hãy chạy <code>endpoint status --write-out=json</code> và tìm trường revision trong JSON. DB SIZE gần như không đổi — đúng bài học.</p></li>
<li><strong>Bước 4 — defrag lần lượt</strong> bằng khối lệnh ở mục 5; so DB SIZE trước/sau.</li>
<li><strong>Bước 5 — thử alarm.</strong> Chỉ xem và (nếu cần) tháo:
<pre><code class="language-bash">$EC alarm list
$EC alarm disarm
$EC alarm list</code></pre>
<p>Cụm khoẻ thì <code>alarm list</code> không in gì, và <code>disarm</code> không làm gì đáng kể.</p></li>
<li><strong>Bước 6 — đo đĩa và chỉ số</strong> bằng mục 6 và mục 7.</li>
</ol>
<div class="callout ok"><p><strong>Đạt khi:</strong> bạn có ba con số trong sổ tay — DB SIZE trước defrag, DB SIZE sau defrag, p99 fsync (hoặc thông lượng dd) — và biết cụm đang nén bởi cờ nào.</p></div>

<h3>9. Kiểm cờ bảo trì trong manifest static pod</h3>
<p>etcd của kubeadm chạy là static pod nên mọi cờ nằm trong một tệp YAML. Chương trình dưới đọc hai manifest <strong>mẫu tự viết</strong> bằng js-yaml (một tốt, một xấu) và kiểm tĩnh theo quy tắc của FAQ (election timeout ít nhất 5 lần heartbeat). Đây là kiểm tĩnh trên tệp, không phải etcd thật.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: etcd
  namespace: kube-system
  labels:
    component: etcd
    tier: control-plane
spec:
  hostNetwork: true
  containers:
    - name: etcd
      image: registry.k8s.io/etcd:TAG-DO-KUBEADM-CHON
      command:
        - etcd
        - --data-dir=/var/lib/etcd
        - --listen-metrics-urls=http://127.0.0.1:2381
        - --quota-backend-bytes=4294967296
        - --auto-compaction-mode=periodic
        - --auto-compaction-retention=1h
        - --heartbeat-interval=100
        - --election-timeout=1000
        - --snapshot-count=10000</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: etcd
  namespace: kube-system
spec:
  containers:
    - name: etcd
      image: registry.k8s.io/etcd:TAG-DO-KUBEADM-CHON
      command:
        - etcd
        - --data-dir=/var/lib/etcd
        - --heartbeat-interval=200
        - --election-timeout=600
        - --quota-backend-bytes=17179869184</code></pre>
<pre><code class="language-bash">node chay/cka-4-4-bao-tri-etcd/05-kiem-co.mjs</code></pre>
<div class="out">--- Pod/etcd (etcd-bao-tri.yaml)
  ✓ election-timeout 1000 ms ≥ 5 × heartbeat-interval (500 ms)
  ✓ auto-compaction: periodic / 1h
  ✓ quota-backend-bytes = 4294967296 = 4 GiB 
  ✓ chỉ số mở ở http://127.0.0.1:2381
--- Pod/etcd (etcd-xau.yaml)
  ✗ election-timeout 600 ms &lt; 5 × heartbeat-interval (1000 ms)
  ℹ không đặt auto-compaction trong etcd (kube-apiserver vẫn tự compaction theo --etcd-compaction-interval)
  ✗ quota-backend-bytes = 17179869184 = 16 GiB — vượt mức tối đa khuyến nghị 8 GiB (trang giới hạn etcd v3.5: etcd cảnh báo lúc khởi động): file db càng lớn thì defrag và snapshot càng lâu
  ✗ không có --listen-metrics-urls ⇒ không có cổng chỉ số riêng</div>
<p>Điều cần nhớ: đổi <code>quota-backend-bytes</code> hay các cờ thời gian là sửa tệp này; kubelet thấy tệp đổi sẽ tạo lại pod etcd — <em>ngắt etcd một lúc</em>, nên làm trong cửa sổ bảo trì (mỗi lần một node, và với cụm HA thì lần lượt). Nâng quota không phải thuốc: nó chỉ dời giờ chết; phần cần sửa là nguồn ghi quá nhiều và việc không có cảnh báo.</p>

<h3>10. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<p><strong>Một ca có thật, liên quan etcd — Monzo, 27/10/2017.</strong> Ngân hàng Monzo (Anh) chạy dịch vụ trên Kubernetes; hai tuần trước, đội nền tảng đổi cụm etcd từ 3 lên 9 thành viên (3 mỗi vùng). Ngày 27/10/2017 thanh toán tài khoản vãng lai có thể thất bại. Theo bài hậu kiểm của Head of Engineering đăng 30/10/2017, nguyên nhân gốc là <em>một lỗi trong Kubernetes và etcd client làm yêu cầu bị timeout sau một lần cấu hình lại cụm etcd</em>; apiserver/linkerd không còn nhận cập nhật dịch vụ, khởi động lại linkerd rồi apiserver vẫn chưa hết, cuối cùng phải xoá một service không có endpoint. Bản gốc: <a href="https://community.monzo.com/t/resolved-current-account-payments-may-fail-major-outage-27-10-2017/26296/95" target="_blank" rel="noopener">Monzo Community — post-mortem</a> (được k8s.af liệt kê). <strong>Thẳng thắn:</strong> ca này không phải đĩa chậm hay NOSPACE — tôi đã đọc các ca etcd khác trên <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> và không kiểm được ca nào có nguyên nhân đĩa/quota với nguồn đọc được, nên không bịa. Bài học áp dụng cho bảo trì etcd: <strong>đổi số thành viên hay cấu hình etcd là thay đổi rủi ro cao, không phải việc vặt</strong>. Cách phòng: thử đúng thao tác đó (thêm/bớt thành viên) trên cụm staging cùng phiên bản trước; chụp snapshot (bài 4.2) ngay trước khi đổi; đổi từng thành viên một và chờ <code>endpoint health</code> + <code>member list</code> ổn rồi mới làm tiếp; có sẵn runbook quay lại; theo dõi lỗi timeout của apiserver sau thay đổi.</p>
<p>Còn các dạng sự cố NOSPACE/đĩa quen thuộc (tôi mô tả dạng, không dẫn công ty):</p>
<ul>
<li><strong>Một thành phần ghi điên:</strong> controller lỗi vòng lặp, ghi Event/CRD đối tượng liên tục ⇒ file phình vượt hạn mức ⇒ NOSPACE. Cách chặn: cảnh báo tốc độ tăng của db và đếm khoá theo loại (mục 4).</li>
<li><strong>Kẻ xấu/người dùng quá tay:</strong> ai có quyền tạo đối tượng có thể lấp đầy etcd (hàng nghìn ConfigMap, Secret nặng). Chặn bằng ResourceQuota theo namespace và <code>count/…</code> (có thể giới hạn cả số đối tượng — xem chương quota của khoá này), RBAC chặt (chương 5). Lưu ý đây là điều cơ chế cụm <em>chặn được</em> nếu bạn bật; còn đĩa chậm do máy chủ ồn ào thì không có cơ chế nào trong Kubernetes thay bạn.</li>
<li><strong>Đĩa chung với thứ ồn ào:</strong> mục 6.</li>
</ul>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<div class="note-ct"><p>cuongthai.com chạy trên một VPS với Docker Compose, <strong>không có etcd</strong>. Kho dữ liệu chính là PostgreSQL, và nó cũng có đúng bộ ba vấn đề này: lịch sử bản ghi cũ (bloat, dọn bằng VACUUM), hạn mức đĩa (đĩa VPS), và độ trễ fsync. Thực tế đã có: ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB khi build), và cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Cách cuongthai.com chặn: build ở máy nhà, và job dọn đĩa chạy theo lịch hằng tuần.</p>
<p><strong>Tương ứng:</strong> NOSPACE của etcd ≈ "đĩa đầy giết PostgreSQL"; defrag ≈ VACUUM FULL/dọn đĩa; "đĩa riêng cho etcd" ≈ không để cache build ở chung đĩa với PostgreSQL. Khác biệt: etcd có hạn mức <em>mềm</em> của chính nó (quota) và báo NOSPACE <em>trước</em> khi đĩa đầy thật — còn PostgreSQL trên VPS chỉ chết khi đĩa hết thật. <strong>Khi nào mới cần:</strong> chỉ khi bạn tự quản trị cụm Kubernetes; với một VPS + Compose thì bạn không có etcd để chăm, cảnh báo dung lượng đĩa là đủ.</p></div>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, viễn thông, khách hàng doanh nghiệp): đặt cảnh báo trên db/quota, p99 fsync, đổi leader; etcd trên đĩa riêng/SSD; <strong>defrag theo lịch</strong> trong cửa sổ bảo trì (có thể bằng CronJob như trang Kubernetes gợi ý, hoặc timer trên node) <em>sau khi có snapshot</em>; thay đổi cờ etcd qua change request; runbook "NOSPACE" có thứ tự compact → defrag → disarm.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> etcd do nhà cung cấp lo — thường bạn không chạm được etcd; việc của đội bạn là đừng tạo hàng triệu đối tượng (CRD, Event, Secret) làm cụm chậm, và theo dõi giới hạn mà nhà cung cấp công bố.</li>
<li><strong>Intern DevOps tuần đầu:</strong> thường được giao đọc dashboard/cảnh báo và chạy lệnh <em>chỉ đọc</em> (<code>endpoint status</code>, <code>alarm list</code>); defrag/disarm chỉ làm khi có người phụ trách đứng cạnh và có ticket.</li>
</ul>

<h3>13. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Đề (gợi ý 8 phút):</strong> trên cụm kubeadm 1 control plane, <code>kubectl create</code> báo <code>etcdserver: mvcc: database space exceeded</code>. Đưa cụm về trạng thái ghi được. Không xoá dữ liệu người dùng.</p>
<p><strong>Lời giải từng lệnh:</strong></p>
<pre><code class="language-bash">export EC="sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
$EC alarm list
REV=$($EC endpoint status --write-out=json | jq '.[0].Status.header.revision')
$EC compact "$REV"
$EC defrag
$EC alarm disarm
$EC alarm list
kubectl create configmap thu-ghi --from-literal=a=1
kubectl delete configmap thu-ghi</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lần <code>alarm list</code> đầu in dòng có NOSPACE; sau <code>disarm</code> lần <code>alarm list</code> thứ hai không in gì; <code>kubectl create configmap</code> báo tạo thành công (<code>configmap/thu-ghi created</code>) rồi <code>delete</code> báo đã xoá. <strong>Đạt khi:</strong> ghi thử thành công và alarm trống. Nếu <code>create</code> vẫn lỗi, quay lại mục 4: bạn quên defrag trước khi disarm.</p></div>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Cụm báo database space exceeded, bạn làm gì?"</strong> Mẫu: <code>alarm list</code> xác nhận NOSPACE; compact tới revision hiện tại; defrag từng thành viên; <code>alarm disarm</code>; rồi tìm nguồn ghi nhiều. <em>Đào sâu:</em> vì sao compact chưa đủ? (file không nhỏ lại, chỉ defrag mới thu). <em>Lỗi hay gặp:</em> disarm trước khi defrag, hoặc nâng quota rồi thôi.</li>
<li><strong>1–2 năm — "Vì sao defrag phải từng thành viên?"</strong> Mẫu: thành viên đang defrag không phục vụ được; cụm 3 chịu mất 1 nhưng không mất 2. <em>Đào sâu:</em> nếu cụm đang thiếu 1 thành viên thì sao? (không defrag nữa). <em>Lỗi hay gặp:</em> chạy song song để "cho nhanh".</li>
<li><strong>1–2 năm — "Vì sao etcd hay mất leader trên máy ảo đám mây?"</strong> Mẫu: fsync chậm ⇒ heartbeat trễ ⇒ bầu lại; đo p99 wal fsync, đĩa riêng. <em>Đào sâu:</em> tham số nào chỉnh được? (heartbeat-interval, election-timeout; election ≥ 5× heartbeat). <em>Lỗi hay gặp:</em> tăng timeout mà không sửa đĩa.</li>
<li><strong>3+ năm — "Thiết kế giám sát etcd cho cụm sản xuất."</strong> Mẫu: db/quota, tỉ lệ phân mảnh, p99 fsync/commit, has_leader, tốc độ đổi leader; defrag theo lịch sau snapshot; runbook NOSPACE; diễn tập. <em>Đào sâu:</em> kích thước db khuyến nghị tối đa? (<strong>8 GiB</strong> theo trang giới hạn etcd v3.5/v3.6 — mặc định quota là 2 GiB; vượt 8 GiB thì etcd cảnh báo lúc khởi động; vì sao nên nhỏ: defrag, snapshot và khôi phục càng lâu khi file càng lớn; và nhắc kiểm lại theo bản đang chạy). <em>Lỗi hay gặp:</em> đặt cảnh báo trên số đếm tích luỹ thay vì tốc độ.</li>
</ul>

<h3>15. Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">Bài 4.5</a> (sẽ học kỹ ở đó): diễn tập thảm hoạ — mất node control plane, đo thời gian khôi phục.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">Bài 4.3</a>: khi cứu NOSPACE không được thì khôi phục từ snapshot.</li>
<li>Khoá <a href="/courses/distributed-systems">distributed-systems</a> (sẽ học kỹ ở đó): Raft, log, WAL từ lý thuyết.</li>
<li>Khoá <a href="/courses/observability-monitoring">observability-monitoring</a>: dựng Prometheus để đặt các cảnh báo ở mục 7.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy ba chương trình mô phỏng ở mục 4, 5, 7 và đổi một con số giả định (ví dụ quota trong <code>01-quota-nospace.mjs</code>) để xem giới hạn dịch chuyển thế nào.</li>
<li>Chạy <code>04-do-fsync.mjs</code> trên máy bạn, sau đó chạy lại với tham số thư mục trên một ổ USB hoặc thư mục khác: so p99.</li>
<li>Trên node control plane: chạy mục 4 và ghi lại DB SIZE, nguồn khoá nhiều nhất.</li>
<li>Defrag lần lượt theo mục 5 (sau khi có snapshot từ bài 4.2) và ghi DB SIZE sau.</li>
<li>Viết vào sổ tay cụm LabFlow ba dòng: cờ nén của cụm, p99 fsync, tỉ lệ db/quota.</li>
</ol><p><strong>Đạt khi:</strong> bạn có DB SIZE trước/sau defrag của cả ba thành viên và <code>alarm list</code> trống.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Revision (số phiên bản toàn cục của kho)</span><span class="v">Số tăng dần sau mỗi lần ghi/xoá; dùng để đọc lịch sử.</span></div>
<div class="kv"><span class="k">MVCC (đa phiên bản)</span><span class="v">Kho giữ nhiều phiên bản của một khoá thay vì ghi đè.</span></div>
<div class="kv"><span class="k">Compaction (nén lịch sử)</span><span class="v">Bỏ các phiên bản cũ hơn một revision; file chưa nhỏ lại.</span></div>
<div class="kv"><span class="k">Defragmentation (chống phân mảnh)</span><span class="v">Dựng lại file chỉ chứa dữ liệu dùng, trả chỗ cho đĩa; chặn thành viên khi chạy.</span></div>
<div class="kv"><span class="k">Space quota (hạn mức dung lượng)</span><span class="v">Trần kích thước file db, cờ <code>--quota-backend-bytes</code>.</span></div>
<div class="kv"><span class="k">NOSPACE (hết hạn mức)</span><span class="v">Alarm toàn cụm: chỉ đọc và xoá khoá; gỡ bằng <code>alarm disarm</code> sau khi đã giải phóng.</span></div>
<div class="kv"><span class="k">fsync (chốt xuống đĩa)</span><span class="v">Bắt hệ điều hành ghi dữ liệu từ bộ nhớ đệm xuống phương tiện lưu trữ.</span></div>
<div class="kv"><span class="k">p99 (phân vị thứ 99)</span><span class="v">99% lần đo nhanh hơn mức này — đo "đuôi chậm".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>etcd chỉ ghi thêm: mỗi lần ghi/xoá là một revision, nên file phình dù số đối tượng không tăng.</li>
<li>Compaction bỏ lịch sử nhưng không làm file nhỏ lại; chỉ defrag mới trả dung lượng.</li>
<li>Vượt <code>--quota-backend-bytes</code> ⇒ NOSPACE ⇒ chỉ đọc và xoá; thứ tự cứu: compact → defrag → disarm.</li>
<li>Defrag chặn thành viên đang chạy ⇒ làm từng cái một, chỉ khi đủ thành viên khoẻ, sau snapshot.</li>
<li>Mỗi lần ghi phải fsync xong mới trả lời: đĩa chậm ⇒ mất leader; FAQ etcd: p99 fsync dưới 10 ms, commit dưới 25 ms.</li>
<li>Theo dõi db/quota, tỉ lệ phân mảnh, p99 fsync/commit, has_leader và <em>tốc độ</em> đổi leader — không phải số tích luỹ.</li>
</ul>

<h3>📌 Nguồn đọc thêm</h3>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Trang chính thức: compaction, auto-compaction, defragmentation, space quota và alarm NOSPACE.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/dev-guide/limit/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">etcd — System limits</span><span class="lc-sub">Mặc định quota 2 GiB, mức tối đa khuyến nghị 8 GiB và giới hạn kích thước yêu cầu.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/faq/" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">etcd — FAQ</span><span class="lc-sub">Ngưỡng tham chiếu p99 fsync dưới 10 ms và commit dưới 25 ms, và vì sao leader mất do đĩa chậm.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/tuning/" target="_blank" rel="noopener">
  <span class="lc-ico">🎛</span>
  <span class="lc-body"><span class="lc-title">etcd — Tuning</span><span class="lc-sub">heartbeat-interval, election-timeout và cảnh báo về độ trễ đĩa.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/hardware/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">etcd — Hardware recommendations</span><span class="lc-sub">SSD, CPU, RAM, mạng cho etcd.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang Kubernetes: defrag là thao tác đắt, có thể chạy bằng CronJob; snapshot và khôi phục.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại — tìm từ khoá etcd.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — Disaster drill: losing the control plane and getting the cluster back|||4.5 — Diễn tập thảm hoạ: mất control plane và đưa cụm trở lại",
      slug: "cka-4-5-dien-tap",
      type: "LESSON",
      isFreePreview: true,
      description: "Diễn tập mất cả node control plane: năm thứ phải có bản sao ngoài node (kể cả tệp phụ như encryption config), thứ tự cứu etcd → apiserver → phần còn lại, đo RTO/RPO bằng nhật ký mốc và viết runbook từ lần diễn tập.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Disaster drill</span>
<h2>A backup you have never used to rebuild a cluster is only a hope — rehearse losing the control plane until you own a real RTO number and a runbook written by your own hands</h2>
<p class="lead">The previous four lessons gave you the pieces: reading etcd (4.1), taking snapshots (4.2), restoring (4.3), caring for it (4.4). This lesson joins them into <strong>one timed drill</strong>: the control plane node <code>cp1</code> loses its whole disk, you rebuild in the order <strong>etcd → apiserver → everything else</strong>, time each phase, then write a <strong>runbook</strong> (a step-by-step incident handbook) from what actually happened. You finish with a "what is lost, where do I restore it from" table, a tool that measures RTO/RPO, a runbook linter that really runs, and a command sequence for your own 3 virtual machines.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-4-5-dien-tap/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-4-5-dien-tap/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a>: <code>etcdctl snapshot save</code> takes a consistent picture, the file must be encrypted and stored off the node; <code>etcdutl snapshot restore</code> rebuilds into a NEW directory after the apiserver is stopped, and everything created after the snapshot is lost. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">lesson 4.4</a> you learned that etcd needs a fast disk with free space.</p></div>
<p>This lesson does <strong>not</strong> re-teach those commands. It answers what no single lesson answers: <em>when a whole node disappears, what else is missing besides the snapshot? In which order do you rescue, and why? How many minutes does it really take? How do you write it down so someone else (or you at 3 a.m.) can repeat it?</em></p>
<p><strong>Analogy:</strong> a fire drill in a building. The extinguishers are bought and the escape plan is on the wall — but only when everyone actually walks out do you discover the fire door is locked and nobody hears the alarm. The snapshot is the extinguisher; the drill is the moment you test the fire door.</p>

<h3>2. The scenario: cp1's disk dies — what is lost</h3>
<p>The course's LabFlow cluster has one control plane <code>cp1</code> and two workers <code>w1</code>, <code>w2</code> (built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">lesson 2.2</a>). Scenario: the disk of <code>cp1</code> is dead and the replacement VM is empty. That disk held <strong>five valuable things</strong> — a snapshot rescues only <em>one</em> of them:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">/var/lib/etcd</span><span class="lz-v">etcd data — the master ledger, every object of the cluster (rescued by a snapshot, lessons 4.2–4.3)</span></div>
<div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki</span><span class="lz-v">the CAs and certificates — the building's access badges; losing ca.key means losing the power to issue badges (rescued by a pki backup)</span></div>
<div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests + *.conf</span><span class="lz-v">static pod manifests and component kubeconfigs (regenerated from the kubeadm config file in Git, lesson 2.4)</span></div>
<div class="lz-layer"><span class="lz-k">/var/lib/kubelet</span><span class="lz-v">the kubelet's configuration and client certificate (regenerated by kubeadm)</span></div>
<div class="lz-layer"><span class="lz-k">side files outside pki (usually /etc/kubernetes/enc, /etc/kubernetes/audit)</span><span class="lz-v">the encryption config (--encryption-provider-config), the audit policy and every file that a hand-edited apiserver flag points to — kubeadm CANNOT regenerate their content (rescued in the same bundle as pki)</span></div>
</div>
<p>The commonly forgotten one is <strong>pki</strong>. With only a snapshot and no <code>ca.key</code>, you can rebuild etcd but you are no longer the "owner" of the old certificate system: kubeadm will generate a new CA, and the workers' kubelet certificates (signed by the old CA) are no longer trusted. See it directly with openssl — this is <strong>real</strong> output from the authoring machine:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Runs FOR REAL with openssl: why ca.key/ca.crt must be backed up. Everything stays in tmp/cka45 (test keys, never for a real cluster).
set -euo pipefail
W=tmp/cka45/ca; rm -rf "$W"; mkdir -p "$W"
mkca() { openssl req -x509 -newkey rsa:2048 -nodes -keyout "$W/$1.key" -out "$W/$1.crt" -days 3650 -subj "/CN=kubernetes" 2&gt;/dev/null; }
mkca ca-cu
mkca ca-moi
# kubelet-style client certificate of worker w1, signed by the OLD CA
openssl req -newkey rsa:2048 -nodes -keyout "$W/w1.key" -out "$W/w1.csr" -subj "/O=system:nodes/CN=system:node:w1" 2&gt;/dev/null
openssl x509 -req -in "$W/w1.csr" -CA "$W/ca-cu.crt" -CAkey "$W/ca-cu.key" -CAcreateserial -days 365 -out "$W/w1.crt" 2&gt;/dev/null
echo "== chứng chỉ của w1"; openssl x509 -in "$W/w1.crt" -noout -subject -issuer
echo "== 1) kiểm bằng CA CŨ (đã khôi phục từ bản sao)"
openssl verify -CAfile "$W/ca-cu.crt" "$W/w1.crt" 2&gt;&amp;1 | sed "s#$W/##" || true
echo "== 2) kiểm bằng CA MỚI (kubeadm sinh lại vì mất pki)"
openssl verify -CAfile "$W/ca-moi.crt" "$W/w1.crt" 2&gt;&amp;1 | sed "s#$W/##" || true
echo "== 3) dấu vân tay CA (ghi vào runbook để so sau khi khôi phục)"
for c in ca-cu ca-moi; do printf '%s ' "$c"; openssl x509 -in "$W/$c.crt" -noout -fingerprint -sha256; done
echo "== 4) góc kẻ xấu: ai cầm ca.key thì tự ký được thẻ cho bất kỳ danh tính nào"
openssl req -newkey rsa:2048 -nodes -keyout "$W/gia.key" -out "$W/gia.csr" -subj "/O=system:masters/CN=nguoi-la" 2&gt;/dev/null
openssl x509 -req -in "$W/gia.csr" -CA "$W/ca-cu.crt" -CAkey "$W/ca-cu.key" -CAcreateserial -days 1 -out "$W/gia.crt" 2&gt;/dev/null
openssl x509 -in "$W/gia.crt" -noout -subject
openssl verify -CAfile "$W/ca-cu.crt" "$W/gia.crt" 2&gt;&amp;1 | sed "s#$W/##"</code></pre>
<div class="out">== chứng chỉ của w1
subject=O=system:nodes, CN=system:node:w1
issuer=CN=kubernetes
== 1) kiểm bằng CA CŨ (đã khôi phục từ bản sao)
w1.crt: OK
== 2) kiểm bằng CA MỚI (kubeadm sinh lại vì mất pki)
O=system:nodes, CN=system:node:w1
error 20 at 0 depth lookup: unable to get local issuer certificate
error w1.crt: verification failed
== 3) dấu vân tay CA (ghi vào runbook để so sau khi khôi phục)
ca-cu sha256 Fingerprint=C7:16:A8:32:BF:9B:66:65:EF:CF:B7:61:6D:76:1D:2F:DA:0E:84:55:6A:49:49:7F:85:E0:3B:B6:FF:79:76:42
ca-moi sha256 Fingerprint=BF:07:5E:DB:19:DE:8C:A4:C1:0A:A0:4B:FC:5F:88:00:93:55:3A:B9:29:08:1E:48:A7:F9:96:92:3A:1C:DE:57
== 4) góc kẻ xấu: ai cầm ca.key thì tự ký được thẻ cho bất kỳ danh tính nào
subject=O=system:masters, CN=nguoi-la
gia.crt: OK</div>
<p>Reading it: (1) the old CA validates <code>w1</code>'s certificate — <code>OK</code>; (2) the new CA rejects it — <code>unable to get local issuer certificate</code>; (3) the two CAs have completely different <strong>fingerprints</strong> (a hash that identifies a certificate), so record the CA fingerprint in the runbook and compare after the restore; (4) the attacker's corner: whoever holds <code>ca.key</code> can sign a badge in the <code>system:masters</code> group (that group is given full access by the apiserver and <strong>bypasses RBAC</strong> — the kubeadm docs call it a "break-glass" super-user group — so deleting a ClusterRoleBinding does not revoke it; since kubeadm 1.29, <code>admin.conf</code> uses the group <code>kubeadm:cluster-admins</code> (bound through RBAC, so revocable) and only <code>super-admin.conf</code> carries <code>system:masters</code>; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a> covers it). That is why the pki backup <strong>must be encrypted</strong> and guarded like the key to the safe. The test keys here live only in <code>tmp/</code> and are never used for a real cluster.</p>
<p><strong>The second overlooked item: side files outside <code>pki/</code>.</strong> If the cluster encrypts Secrets at rest (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>), the apiserver reads its keys from an <code>EncryptionConfiguration</code> file, usually under <code>/etc/kubernetes/enc/…</code> — outside <code>pki/</code>. The snapshot holds Secrets that were <em>encrypted with the keys in that file</em>. Lose the file: after the etcd restore the apiserver starts normally but <strong>every encrypted Secret fails to decrypt</strong> — an intact snapshot that is useless for the Secret part. The same goes for the audit policy or any file that a hand-edited apiserver flag points to: if the file is gone, the apiserver may not start at all.</p>
<p>One more link in the chain: the <code>--encryption-provider-config</code> flag and the directory holding the file must be declared in the kubeadm config file in Git (<code>apiServer.extraArgs</code> and <code>extraVolumes</code>), because <code>kubeadm init</code> regenerates the apiserver manifest from that file; a flag that was only hand-edited into the manifest will vanish. That is why this lesson's backup bundle is <strong>pki + side files</strong> (the <code>sao-luu-pki.sh</code> script in section 10), and why the runbook ends with a check: <code>kubectl get secret -A -o json</code> must be readable.</p>
<p>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> will teach the PKI tree in depth; here just remember: <strong>snapshot + pki backup with its side files + kubeadm config in Git = the three legs of the stool</strong>.</p>

<h3>3. Score your backup store before the disaster comes</h3>
<p>The program below reads <code>kich-ban.yaml</code> (the five lost things) and four sample backup stores, then says what can be rescued. It is a <strong>simulation of this lesson's rule</strong>: "everything lost must have a copy kept OFF the failed node". It ignores size, download speed and whether the copy is actually readable — only a real drill answers that last point.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-day-du
  etcd-data       khôi phục từ etcd-snapshot (tuổi 25 phút)
  pki             khôi phục từ pki-tar (tuổi 4320 phút)
  manifests-conf  khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  kubelet-state   khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  tep-phu         khôi phục từ pki-tar (tuổi 4320 phút)
  =&gt; cứu được trọn vẹn; dữ liệu cụm mất tối đa khoảng 25 phút gần nhất (RPO thực tế)

MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-thieu-pki
  etcd-data       khôi phục từ etcd-snapshot (tuổi 25 phút)
  pki             KHÔNG CÓ BẢN SAO ⇒ CA mới ⇒ chứng chỉ kubelet của worker không còn được tin ⇒ mọi worker phải join lại; token service account cũ vô hiệu
  manifests-conf  khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  kubelet-state   khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  tep-phu         KHÔNG CÓ BẢN SAO ⇒ EncryptionConfiguration mất ⇒ snapshot khôi phục xong nhưng mọi Secret đã mã hoá đều không đọc được; audit policy mất ⇒ apiserver có thể không khởi động vì cờ trỏ tới tệp không còn
  =&gt; KHÔNG cứu trọn vẹn; dữ liệu cụm mất tối đa khoảng 25 phút gần nhất (RPO thực tế)

MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-thieu-tep-phu
  etcd-data       khôi phục từ etcd-snapshot (tuổi 25 phút)
  pki             khôi phục từ pki-tar (tuổi 4320 phút)
  manifests-conf  khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  kubelet-state   khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  tep-phu         KHÔNG CÓ BẢN SAO ⇒ EncryptionConfiguration mất ⇒ snapshot khôi phục xong nhưng mọi Secret đã mã hoá đều không đọc được; audit policy mất ⇒ apiserver có thể không khởi động vì cờ trỏ tới tệp không còn
  =&gt; KHÔNG cứu trọn vẹn; dữ liệu cụm mất tối đa khoảng 25 phút gần nhất (RPO thực tế)

MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-cung-node
  etcd-data       có bản sao nhưng nằm TRÊN node hỏng ⇒ coi như không có
  pki             có bản sao nhưng nằm TRÊN node hỏng ⇒ coi như không có
  manifests-conf  KHÔNG CÓ BẢN SAO ⇒ phải nhớ từng cờ đã sửa tay; tệp kubeadm trong Git là lối thoát duy nhất
  kubelet-state   KHÔNG CÓ BẢN SAO ⇒ sinh lại được bằng kubeadm nếu có tệp cấu hình
  tep-phu         có bản sao nhưng nằm TRÊN node hỏng ⇒ coi như không có
  =&gt; KHÔNG cứu trọn vẹn
</div>
<p>Four stores, four lessons: the complete store rescues everything; the store <strong>missing pki</strong> forces every worker to rejoin (and loses the side files too, which share its bundle); the store <strong>with pki but without the side files</strong> looks almost complete — the snapshot comes up, but encrypted Secrets cannot be read, and only the <code>tep-phu</code> line reveals it; the store <strong>kept on the same node</strong> counts as no store — the disk takes its own copies with it. The 25 minutes is just the assumed age of the sample snapshot; your <strong>RPO</strong> (Recovery Point Objective — the most minutes of recent data you accept losing) comes from the real schedule of lesson 4.2.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I have a snapshot" but the copy sits on the failed node.</strong> A <code>/var/backups/etcd</code> directory on <code>cp1</code> only protects against accidental deletion, not a dead disk. The copy must leave the node (another machine, an object store, a bucket). Test it with one question: "if cp1 vanished right now, where would I fetch the copy from?"</p></div>

<h3>4. While the control plane is dead, what is the cluster doing?</h3>
<p>The building manager being absent does not mean the guests are thrown out. When <code>cp1</code> dies:</p>
<ul>
<li><strong>Pods already running on workers keep running.</strong> The containers are held by kubelet and the container runtime; they do not need the apiserver to continue. LabFlow's users often notice nothing yet.</li>
<li><strong>Every change is frozen:</strong> <code>kubectl</code> does not answer, no new pods, no rolling updates, no scaling, no rescheduling.</li>
<li><strong>Nobody marks a node NotReady</strong> — the controller that does so lives in the controller-manager, which died with cp1. (On an HA cluster another node still runs a controller-manager.)</li>
<li>A pod that crashes, or a node that reboots, during this window <strong>is not replaced</strong>; kubelet has nowhere to get a new pod list from. The exact kubelet behaviour when it restarts without an apiserver — verify it in your drill (a step in section 10) rather than trusting memory.</li>
</ul>
<p>The lesson: a control plane incident is an "unfixable" incident, not necessarily an "unserved" incident. That is why step one of the runbook is <em>confirm pods on the workers are still running</em> and <em>freeze changes</em>, not typing restore commands in a hurry.</p>

<h3>5. Rescue order: etcd → apiserver → everything else</h3>
<p>Each component is healthy only when what it needs is healthy. etcd is the ledger — the apiserver is the <em>only</em> front desk that talks to the ledger — the controller-manager, scheduler and kubelet talk to the front desk. Opening the front desk before the ledger exists only produces dozens of confusing errors.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubelet + runtime</span><span class="lz-d">The floor manager must be alive to read static pod manifests.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">etcd</span><span class="lz-d">The data is back; check with endpoint health (lesson 4.1).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kube-apiserver</span><span class="lz-d">The front desk opens; check /readyz.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">controller-manager, scheduler, nodes</span><span class="lz-d">The floor captains and the room allocator return; workers report Ready (their old CNI is still in place).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">CNI on cp1, CoreDNS, applications</span><span class="lz-d">The new cp1 node's CNI (reinstall if lost), then add-ons, then workloads; compare with Git.</span></div>
</div>
<p>The program below reads <code>phu-thuoc.yaml</code>, layers the components with a dependency sort and prints each layer's "gate check". This is a <strong>simulation</strong> of a dependency graph that the lesson assembled from the Kubernetes components documentation; it ignores startup time and retry behaviour. Only the head and the first two layers are shown:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đồ thị phụ thuộc đọc từ phu-thuoc.yaml
tầng 1: kubelet
tầng 2: etcd
tầng 3: kube-apiserver
tầng 4: kube-controller-manager + kube-scheduler + node-worker
tầng 5: coredns-va-cni
tầng 6: workload-labflow
…
-- đã sửa tầng 2 --
  kubelet                  khoẻ                         
  etcd                     khoẻ                         ← kiểm: etcdctl endpoint health (3 cờ chứng chỉ, bài 4.1)
  kube-apiserver           chưa sửa                     
  kube-controller-manager  chưa sửa                     
  kube-scheduler           chưa sửa                     
  node-worker              chưa sửa                     
  coredns-va-cni           chưa sửa                     
  workload-labflow         chưa sửa                     </div>
<p>Note: kubelet and the control plane static pods are actually started by the kubelet almost simultaneously when it starts; the order here is the order in which <em>you check and trust</em>, not the process start order. The scheduler and controller-manager will complain (retrying the connection) until the apiserver is ready — seeing those errors while etcd is still down is normal, do not go and fix them.</p>
<p><strong>The 3 a.m. question: "the nodes are Ready, so why are pods still stuck?"</strong> A node reports Ready only when the container runtime on that very node sees a CNI configuration (the <code>/etc/cni/net.d</code> directory). The two workers did not lose their disks: the CNI configuration in <code>/etc/cni/net.d</code> and their CNI/kube-proxy pods are still there from before, so they report Ready as soon as the apiserver is back — even though the "CNI tier" has not been dealt with yet. Only <code>cp1</code> is a fresh VM: its <code>/etc/cni/net.d</code> is empty, so <code>cp1</code> stays <code>NotReady</code> and any pod that must run on it (or needs pod networking through it) sticks in <code>Pending</code>/<code>ContainerCreating</code> until CNI runs there again. The CNI pod is a DaemonSet stored in the restored etcd, so it usually comes back by itself; if not, re-apply the CNI manifest from Git (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). So "workers Ready" at tier 4 is correct, and "CNI on cp1" is a separate job at tier 5.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing the scheduler and controller-manager first because they are the "reddest".</strong> They are red because the apiserver is down, and the apiserver is down because etcd has no data. Walk the dependency chain toward the root: read the error at the end of the chain first (<code>crictl logs</code> of the apiserver says "cannot reach etcd"), then etcd.</p></div>

<h3>6. Choosing the rescue: which symptom, which route</h3>
<p>Not every incident needs a snapshot restore — a restore is the <em>last weapon</em> because it moves the cluster back in time. The decision table:</p>
<table>
<thead><tr><th>Symptom</th><th>Common cause</th><th>Route</th></tr></thead>
<tbody>
<tr><td><code>kubectl</code> does not answer (connection refused, timeout or a 5xx error), etcd still healthy</td><td>typo in the apiserver manifest, expired certificate</td><td>Fix the static pod manifest (section 12, task A); certificates → lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a></td></tr>
<tr><td>etcd data corrupted or deleted, node intact</td><td>lost data directory, disk errors</td><td>Snapshot restore — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a></td></tr>
<tr><td>HA cluster lost ONE of three control planes</td><td>a failed node</td><td>No restore needed: quorum survives. Remove the dead member and join a new node (section 12, task B; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>)</td></tr>
<tr><td>HA cluster lost TWO of three</td><td>quorum lost, no writes</td><td>Restore from snapshot for a multi-member cluster (lesson 4.3, section 6)</td></tr>
<tr><td>The only control plane node is gone</td><td>dead disk, VM deleted by mistake</td><td><strong>This lesson's drill</strong></td></tr>
<tr><td>One worker NotReady</td><td>kubelet, runtime, disk</td><td>Not a control plane disaster — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a></td></tr>
</tbody></table>
<p>A quick debugging tree when <code>kubectl</code> does not answer — ask from the outside in:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the kubeconfig pointing at the right cluster?</div><div class="lz-nsub">kubectl config current-context; is the server address the IP of cp1?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Can you reach port 6443?</div><div class="lz-nsub">curl -sk -m 5 https://IP:6443/livez — a timeout means network/node dead; a refusal means the process is dead</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Can you get into the node?</div><div class="lz-nsub">ssh to cp1; if you cannot, it is a node disaster (this lesson)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet and static pods</div><div class="lz-nsub">systemctl status kubelet; sudo crictl ps -a | grep -E "etcd|apiserver"</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Logs of the last component in the chain</div><div class="lz-nsub">sudo crictl logs &lt;container&gt;; lesson 10.3 teaches this in depth</div></div></div>
</div>

<h3>7. Rebuilding cp1 from scratch — five steps and one honest warning</h3>
<p>Prerequisites: a new VM <code>cp1</code> with the same name and IP (<code>192.168.64.10</code> in the sample cluster), containerd and the right kubeadm/kubelet/kubectl versions installed as in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">lesson 2.1</a>, plus <code>etcdutl</code>. The steps: restore PKI → restore etcd into <code>/var/lib/etcd</code> → <code>kubeadm init</code> from the config file in Git → verify. The draft script <code>cuu-cp1.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# cuu-cp1.sh — rebuild the control plane on a NEW cp1 VM (same name, same IP, same package versions).
# Usage: ./cuu-cp1.sh snap.db pki.tar.gz kubeadm-config.yaml
# WARNING: this is a draft FOR THE DRILL; after the drill, fix it to match what you saw on your machine.
set -euo pipefail
SNAP="&#36;{1:?snap.db}"; PKI="&#36;{2:?pki.tar.gz}"; CFG="&#36;{3:?kubeadm-config.yaml}"
NODE=cp1; IP=192.168.64.10
test ! -e /var/lib/etcd || { echo "/var/lib/etcd already exists — stop, check by hand"; exit 1; }

echo "[1/5] restore PKI and print the CA fingerprint (compare with the runbook)"
sudo mkdir -p /etc/kubernetes
sudo tar xzf "$PKI" -C /etc/kubernetes
sudo openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256

echo "[2/5] check the snapshot"
etcdutl snapshot status "$SNAP" --write-out=table

echo "[3/5] restore etcd into /var/lib/etcd"
sudo etcdutl snapshot restore "$SNAP" --data-dir /var/lib/etcd &#92;
  --name "$NODE" --initial-cluster "$NODE=https://$IP:2380" --initial-advertise-peer-urls "https://$IP:2380" &#92;
  --bump-revision 1000000000 --mark-compacted

echo "[4/5] kubeadm init from the config file kept in Git"
# Do NOT run "kubeadm reset" if init fails midway: reset also wipes the /var/lib/etcd you just restored in step 3.
# Read the error, fix the cause, then re-run init (or the individual "kubeadm init phase …"). If you must reset, redo from step 3.
sudo kubeadm init --config "$CFG" --ignore-preflight-errors=DirAvailable--var-lib-etcd

echo "[5/5] verify"
export KUBECONFIG=/etc/kubernetes/admin.conf
kubectl get --raw='/readyz?verbose' | tail -n 3
kubectl get nodes
kubectl get secret -A -o json &gt;/dev/null &amp;&amp; echo "SECRET-OK" || echo "SECRET-LOI: kiểm EncryptionConfiguration"</code></pre>
<div class="callout danger"><p><strong>An honest warning:</strong> kubernetes.io has <strong>no</strong> page that describes "restore a whole node with a snapshot + <code>kubeadm init</code>" end to end. I read the <code>kubeadm init</code> page (10 Dec 2026) and it does <strong>not</strong> state clearly that kubeadm reuses existing certificates in <code>/etc/kubernetes/pki</code>, nor does it name the preflight check (<code>DirAvailable--var-lib-etcd</code>) that fires when the etcd directory is not empty. This is the way the community commonly does it and it is consistent with kubeadm's structure, but on your version <strong>the drill itself is how you verify it</strong>. Wherever your machine differs from the script, fix the script and write it into the runbook — that is exactly what a drill is for.</p></div>
<div class="callout danger"><p><strong>If <code>kubeadm init</code> fails midway: do NOT run <code>kubeadm reset</code>.</strong> Reset also wipes <code>/var/lib/etcd</code> — the very directory you restored in step 3 — and <code>/etc/kubernetes</code>. Read the error, fix the cause, then re-run <code>init</code> (or the individual <code>kubeadm init phase …</code> below). If you truly must reset, treat it as going back to step 3: restore etcd from the snapshot again (and put the pki + side files back) before running <code>init</code>.</p></div>
<p>An alternative if the all-in-one <code>kubeadm init</code> does not work: kubeadm splits <code>init</code> into <em>phases</em>, e.g. <code>kubeadm init phase kubeconfig all --config …</code> and <code>kubeadm init phase certs all --config …</code> appear in the documentation; list them all with <code>kubeadm init phase --help</code> on your machine and run them one at a time.</p>
<p>The config file the script uses is the very file from lesson 2.4 (re-read with js-yaml to be sure the indentation is right):</p>
<div class="out">kubeadm-config.yaml          3 tài liệu: InitConfiguration | ClusterConfiguration | KubeletConfiguration</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the script prints a CA fingerprint <em>equal</em> to the value recorded in the runbook; <code>etcdutl snapshot status</code> prints a table with a revision; <code>kubeadm init</code> ends without error (or with an error you then write into the runbook); <code>/readyz?verbose</code> ends with the line reporting the checks passed; <code>kubectl get nodes</code> gradually moves all three nodes to <code>Ready</code>; the last line of the script prints <code>SECRET-OK</code> (encrypted Secrets are still readable). <strong>Done when</strong> all three nodes are <code>Ready</code>, the CA fingerprint before/after matches and <code>SECRET-OK</code> appears.</p></div>

<h3>8. Measuring the real recovery time</h3>
<p>Three abbreviations you must tell apart in an interview:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RTO — Recovery Time Objective</span><span class="v">From the incident until the service runs again: the longest you accept waiting.</span></div>
<div class="kv"><span class="k">RPO — Recovery Point Objective</span><span class="v">The most minutes of recent data you accept losing — set by the age of the last backup.</span></div>
<div class="kv"><span class="k">MTTD — Mean Time To Detect</span><span class="v">From the failure until someone knows; often the forgotten phase.</span></div>
</div>
<p>How to measure: a <code>moc</code> (mark) function appends one line "UTC time + mark name" to <code>drill.log</code>; after the drill a program computes each phase:</p>
<pre><code class="language-bash"># Paste into ~/.bashrc or run at the start of the drill. Each mark = one line "UTC-time mark-name".
moc() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" &gt;&gt; "&#36;{DRILL_LOG:-$HOME/drill.log}"; }
# usage:  moc su-co   moc phat-hien   moc vm-moi   moc etcd-len   moc api-len   moc nodes-ready   moc workload-ok</code></pre>
<p>The program <code>04-do-rto.mjs</code> is a real tool, but <strong>the data below is a sample log the lesson wrote for illustration, not a measurement from a real cluster</strong>. The second run uses a log with missing marks: the tool refuses to compute — a missing mark is exactly the place nobody was timing.</p>
<div class="out">nhật ký: nhat-ky-mau.log
  phát hiện (su-co → phat-hien)              6 phút
  quyết định (→ quyet-dinh)                  7 phút
  dựng VM mới (→ vm-moi)                    14 phút
  kéo+giải mã bản sao (→ sao-luu-ve)        11 phút
  khôi phục etcd (→ etcd-len)                6 phút
  dựng control plane (→ api-len)            12 phút
  node Ready (→ nodes-ready)                 9 phút
  kiểm workload (→ workload-ok)             17 phút

MTTD (phát hiện) = 6 phút
RTO đo được     = 82 phút  | mục tiêu 90 phút → ĐẠT
RPO đo được     = 25 phút  | mục tiêu 60 phút → ĐẠT
giai đoạn dài nhất: kiểm workload (→ workload-ok) (17 phút) — rút ngắn chỗ này trước
nhật ký: nhat-ky-thieu-moc.log
THIẾU MỐC: phat-hien, quyet-dinh, vm-moi, sao-luu-ve, etcd-len, nodes-ready — không tính được từng giai đoạn; mốc thiếu = chỗ chưa ai bấm giờ</div>
<p>Two things stand out even though the numbers are assumed: (a) <em>detection</em> and <em>decision</em> together take 13 minutes out of 82 — nearly a sixth of the time, before a single command is typed; (b) the longest phase is often <strong>verifying and re-applying workloads</strong>, not restoring etcd. Shortening it comes from early alerting (MTTD), VMs built by Terraform/Ansible instead of by hand (the infrastructure-as-code course will teach that in depth), and workloads kept in Git so one command re-applies them.</p>
<p>The sum of the maximum minutes of the steps in the runbook (section 9) is 120 minutes — that is a <em>ceiling that tells you when to call for help</em>, not the expected time.</p>

<h3>9. Writing the runbook from the drill</h3>
<p>A good runbook is a handbook that someone <em>who is not the author</em>, half asleep, can read and follow correctly. Every step needs: <strong>what to do · which command · a checkable "done when" · a maximum time · a confirmation for destructive steps</strong>. The head of the runbook needs: trigger condition, owner, CA fingerprint, last drill date. Here is the runbook of the LabFlow cluster, written from the steps above:</p>
<pre><code class="language-yaml">ma: RB-CP-01
ten: Mất node control plane (đĩa hỏng) — cụm LabFlow một control plane
dieuKienKichHoat: "kubectl timeout từ 2 máy khác nhau VÀ ssh cp1 không vào được (hoặc đĩa báo lỗi I/O)"
nguoiPhuTrach: Cường
lanDienTapCuoi: 2026-12-05
dauVanTayCA: "ghi sha256 của ca.crt ở đây khi tạo cụm"
buoc:
  - id: 1
    giaiDoan: chuanBi
    lam: Tuyên bố sự cố, đóng băng thay đổi, bấm mốc su-co
    lenh: "moc su-co"
    dat: "mọi người dừng kubectl apply; mốc su-co đã có trong drill.log"
    toiDaPhut: 5
  - id: 2
    giaiDoan: chuanBi
    lam: Xác nhận đúng là mất node, không phải mạng
    lenh: "curl -sk -m 5 https://192.168.64.10:6443/livez; ssh cp1 true"
    dat: "cả hai đều không trả lời, và pod trên w1/w2 vẫn chạy (sudo crictl ps trên w1)"
    toiDaPhut: 5
  - id: 3
    giaiDoan: chuanBi
    lam: Dựng VM thay thế cùng tên cp1, cùng IP, cài containerd + kubeadm/kubelet/kubectl đúng phiên bản
    lenh: "kubeadm version -o short"
    dat: "in ra đúng phiên bản ghi trong tệp cấu hình kubeadm"
    toiDaPhut: 20
  - id: 4
    giaiDoan: etcd
    lam: Kéo bản sao lưu từ kho ngoài cụm, kiểm checksum, giải mã
    lenh: "sha256sum -c etcd-*.db.gz.enc.sha256 &amp;&amp; openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:etcd.pass -in etcd-*.db.gz.enc | gunzip &gt; snap.db"
    dat: "sha256sum in OK; etcdutl snapshot status snap.db in ra revision"
    toiDaPhut: 15
  - id: 5
    giaiDoan: etcd
    lam: Trả /etc/kubernetes/pki (cùng tệp phụ enc/audit trong gói) từ bản sao và so dấu vân tay CA
    lenh: "sudo mkdir -p /etc/kubernetes &amp;&amp; sudo tar xzf pki.tar.gz -C /etc/kubernetes &amp;&amp; sudo openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256"
    dat: "dấu vân tay trùng dauVanTayCA; /etc/kubernetes/enc (nếu cụm có mã hoá Secret) đã có lại"
    toiDaPhut: 5
  - id: 6
    giaiDoan: etcd
    huyDiet: true
    xacNhanTruoc: "thư mục /var/lib/etcd trên VM mới đang trống hoặc không tồn tại"
    lam: Khôi phục etcd vào /var/lib/etcd
    lenh: "sudo etcdutl snapshot restore snap.db --data-dir /var/lib/etcd --name cp1 --initial-cluster cp1=https://192.168.64.10:2380 --initial-advertise-peer-urls https://192.168.64.10:2380 --bump-revision 1000000000 --mark-compacted"
    dat: "lệnh kết thúc không lỗi; /var/lib/etcd/member tồn tại"
    toiDaPhut: 5
  - id: 7
    giaiDoan: apiserver
    lam: "Dựng control plane từ tệp cấu hình trong Git (đường này cần kiểm khi diễn tập). Nếu init lỗi thì ĐỪNG kubeadm reset — sửa nguyên nhân rồi chạy lại init/phase; bắt buộc reset thì khôi phục etcd lại từ snapshot"
    lenh: "sudo kubeadm init --config kubeadm-config.yaml --ignore-preflight-errors=DirAvailable--var-lib-etcd"
    dat: "kubectl --kubeconfig /etc/kubernetes/admin.conf get --raw='/readyz?verbose' kết thúc bằng readyz check passed"
    toiDaPhut: 15
  - id: 8
    giaiDoan: thanhPhanKhac
    lam: Chờ node worker Ready; nếu kẹt thì khởi động lại kubelet trên node đó
    lenh: "kubectl get nodes; ssh w1 sudo systemctl restart kubelet"
    dat: "cả ba node STATUS Ready"
    toiDaPhut: 15
  - id: 9
    giaiDoan: xacNhan
    lam: Kiểm Secret đã mã hoá at-rest vẫn đọc được (encryption config đã về cùng bản sao pki)
    lenh: "kubectl get secret -A -o json &gt; /dev/null &amp;&amp; echo SECRET-DOC-DUOC"
    dat: "in SECRET-DOC-DUOC, không có lỗi giải mã (unable to transform / decrypt)"
    toiDaPhut: 5
  - id: 10
    giaiDoan: xacNhan
    lam: So workload với Git, áp lại thứ tạo sau snapshot
    lenh: "kubectl diff -f manifests/ ; kubectl apply -f manifests/"
    dat: "kubectl diff không còn khác biệt; ứng dụng LabFlow trả lời"
    toiDaPhut: 20
  - id: 11
    giaiDoan: xacNhan
    lam: Chụp snapshot MỚI ngay, bật lại bộ hẹn giờ sao lưu, bấm mốc workload-ok
    lenh: "sudo systemctl start etcd-snapshot.service; moc workload-ok"
    dat: "có tệp snapshot mới trong kho ngoài cụm"
    toiDaPhut: 10</code></pre>
<p>Then <code>05-lint-runbook.mjs</code> (a real tool; its rules are <strong>this lesson's conventions</strong>, not a Kubernetes standard — for instance "last drill ≤ 180 days" is the lesson's own choice, tune it for your organisation) checks two runbooks: a sloppy one of the common kind, and the one above:</p>
<div class="out">runbook: RB-CP-00 — Khôi phục cụm
số bước 3; tổng thời gian tối đa các bước = 10 phút (có đủ thì mới so được với RTO)
12 vấn đề:
  ✗ thiếu "nguoiPhuTrach" ở đầu runbook
  ✗ thiếu "dieuKienKichHoat" ở đầu runbook
  ✗ thiếu "dauVanTayCA" ở đầu runbook
  ✗ lần diễn tập cuối cách 329 ngày (quy ước bài: ≤ 180 ngày)
  ✗ bước 1: tiêu chí "đạt khi" thiếu hoặc quá mơ hồ (null)
  ✗ bước 2: tiêu chí "đạt khi" thiếu hoặc quá mơ hồ ("xong")
  ✗ bước 2: không có thời gian tối đa — không biết lúc nào phải gọi người khác
  ✗ bước 2: bước phá huỷ/ghi đè nhưng không có "xacNhanTruoc"
  ✗ bước 2: giai đoạn "etcd" đứng SAU giai đoạn muộn hơn — sai thứ tự etcd → apiserver → còn lại
  ✗ bước 3: tiêu chí "đạt khi" thiếu hoặc quá mơ hồ ("ổn")
  ✗ bước 3: không có thời gian tối đa — không biết lúc nào phải gọi người khác
  ✗ bước 3: có vẻ chứa bí mật dạng chữ thường trong runbook
runbook: RB-CP-01 — Mất node control plane (đĩa hỏng) — cụm LabFlow một control plane
số bước 11; tổng thời gian tối đa các bước = 120 phút (có đủ thì mới so được với RTO)
0 vấn đề — dùng được lúc 3 giờ sáng (theo quy ước của bài)</div>
<p>The twelve problems of the sloppy version are all real mistakes: no owner, no trigger, "done/fine" instead of a measurable criterion, a password written straight into the file, the restore step placed before the build step — and a last drill 329 days ago. The end of a runbook should have a section <strong>"what I found during the drill"</strong>: every drill fixes at least one step, otherwise you are reading it, not rehearsing it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a runbook written at a desk and never run.</strong> Commands missing <code>sudo</code>, wrong paths and missing steps are the norm. The rule: no line in the runbook that nobody has typed on a lab cluster; if "last drill" is older than the threshold, treat the runbook as not valid.</p></div>

<h3>10. Step-by-step run (on your 3 virtual machines)</h3>
<p>You need the 3-VM cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and the snapshot job working from lesson 4.2. Load <code>moc</code> with <code>source ./moc.sh</code>. Four phases:</p>
<p><strong>Phase T-1: prepare</strong> — make sure the three legs of the stool are off <code>cp1</code> (the script packs pki plus the side files such as the encryption config and audit policy; set <code>EXTRA_DIRS</code> to match your cluster):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# sao-luu-pki.sh — pack /etc/kubernetes/pki PLUS the side files (encryption config, audit policy), encrypt it, store it off the node. Run on cp1 (needs root). Run after creating the cluster and after every certificate renewal.
set -euo pipefail
umask 077
: "&#36;{PASS_FILE:=/root/.pki-backup.pass}"   # do NOT keep next to the backup
: "&#36;{OUT_DIR:=/var/backups/pki}"
: "&#36;{NOW:=$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir -p "$OUT_DIR"
# Side files OUTSIDE pki that hand-edited apiserver flags point to (--encryption-provider-config, --audit-policy-file…).
# Default assumes they live under /etc/kubernetes/enc and /etc/kubernetes/audit; set EXTRA_DIRS to match your cluster.
# Files kept elsewhere (e.g. /opt/…) must be packed separately — the script only packs what is under /etc/kubernetes.
: "&#36;{EXTRA_DIRS:=enc audit}"
CAC=(pki)
for d in $EXTRA_DIRS; do
  if [ -e "/etc/kubernetes/$d" ]; then CAC+=("$d"); else echo "BỎ QUA $d: không có trên node này"; fi
done
echo "gói: &#36;{CAC[*]}"
tar czf - -C /etc/kubernetes "&#36;{CAC[@]}" &#92;
  | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass "file:$PASS_FILE" -out "$OUT_DIR/pki-$NOW.tar.gz.enc"
( cd "$OUT_DIR" &amp;&amp; sha256sum "pki-$NOW.tar.gz.enc" &gt; "pki-$NOW.tar.gz.enc.sha256" )
# CA fingerprint: write it into the runbook to compare after a restore
openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256
echo "XONG pki-$NOW — remember to move $OUT_DIR/pki-$NOW.* out of the cluster"</code></pre>
<pre><code class="language-bash"># --- T-1: prepare (on cp1, then on your host machine) ---
sudo sh -c 'umask 077; [ -e /root/.pki-backup.pass ] || openssl rand -base64 32 &gt; /root/.pki-backup.pass'
sudo ./sao-luu-pki.sh                              # encrypted pki backup
sudo systemctl start etcd-snapshot.service         # etcd snapshot (built in lesson 4.2)
# pull BOTH off cp1 and verify checksums (Linux: sha256sum; macOS: shasum -a 256)
mkdir -p ~/kho-ngoai
ssh cp1 'sudo sh -c "cd /var/backups; tar cf - pki/pki-*.enc* etcd/etcd-*.enc*"' | tar xf - -C ~/kho-ngoai --strip-components=1
mkdir -p ~/etcd-keys; chmod 700 ~/etcd-keys
ssh cp1 sudo cat /root/.etcd-backup.pass &gt; ~/etcd-keys/etcd.pass; ssh cp1 sudo cat /root/.pki-backup.pass &gt; ~/etcd-keys/pki.pass; chmod 600 ~/etcd-keys/*.pass
(cd ~/kho-ngoai &amp;&amp; sha256sum -c *.sha256)
# the kubeadm config file must also live off cp1 (Git, lesson 2.4); sao-luu-pki.sh already packs the encryption config + audit policy
source ./moc.sh; moc snapshot-cuoi
# create something AFTER the snapshot, to watch it vanish after the restore
kubectl create deployment sau-snapshot --image=nginx:1.27</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>sha256sum -c</code> prints <code>OK</code> for each file in <code>~/kho-ngoai</code>; <code>kubectl create deployment</code> reports that <code>sau-snapshot</code> was created. <strong>Done when</strong> you can find all three things (snapshot, pki, kubeadm-config) on a machine other than cp1.</p></div>
<p><strong>Phase T0: break it.</strong> Do this on the lab cluster only, and only after you are sure the copies are off the node. <code>kubeadm reset</code> removes the control plane's configuration and data on that node, so it simulates an "empty disk" — but <strong>a reset is not an empty VM</strong>. The command itself prints a warning (and the <code>kubeadm reset</code> page says so) that it does <strong>not</strong> clean <code>/etc/cni/net.d</code>, does <strong>not</strong> clean the iptables/nftables/IPVS rules created by kube-proxy, and does not delete <code>$HOME/.kube</code>. So that the rebuild cannot silently pick up the old CNI configuration (which would skew your RTO result), the script below also cleans <code>/etc/cni/net.d</code>, <code>/var/lib/cni</code> (IP-allocation state of some CNI plugins), the iptables rules and <code>~/.kube</code>:</p>
<pre><code class="language-bash"># --- T0: break it (lab cluster ONLY; be sure all three copies are already off cp1) ---
moc su-co
# on cp1: simulate a "dead disk" = lose all control plane data
sudo systemctl stop kubelet
sudo kubeadm reset -f
sudo rm -rf /var/lib/etcd /etc/kubernetes /var/lib/kubelet
# kubeadm reset does NOT clean CNI or network rules — clean by hand, or the "empty VM" still carries the old state:
sudo rm -rf /etc/cni/net.d /var/lib/cni
sudo iptables -F; sudo iptables -t nat -F; sudo iptables -t mangle -F; sudo iptables -X   # if you use IPVS: sudo ipvsadm --clear
rm -rf "$HOME/.kube"
# from your host machine: kubectl must NO LONGER answer
kubectl get nodes
# on w1: containers keep running even though the control plane is gone
sudo crictl ps</code></pre>
<div class="callout danger"><p><strong>Danger:</strong> this command deletes data on <code>cp1</code>. Run it only on your lab VMs, never on a cluster with real data. <strong>The most realistic way is to delete the VM entirely and build a new one with the same name and IP</strong> — then there is nothing left to clean by hand; reset + manual cleanup only saves time. Leave the two workers untouched: their old CNI is still there, exactly as in a real disaster (section 5).</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl get nodes</code> hangs and then reports it cannot connect to the API server; <code>ls /etc/cni/net.d</code> on <code>cp1</code> reports no such file; on <code>w1</code>, <code>crictl ps</code> still lists running containers (as in section 4). <strong>Done when</strong> you see all three.</p></div>
<p><strong>Phase T1: rebuild</strong> (two terminals, one stamping marks, one running the script):</p>
<pre><code class="language-bash"># --- T0 + a few minutes: rebuild ---
moc phat-hien; moc quyet-dinh
# (the new cp1 VM already has containerd + the right kubeadm/kubelet/kubectl + etcdutl — lesson 2.1)
moc vm-moi
# fetch and decrypt the copies (keep the passwords somewhere OTHER than the backups folder — lesson 4.2)
cd ~/kho-ngoai
sha256sum -c *.sha256
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:../etcd-keys/etcd.pass  -in "$(ls -1 etcd-*.db.gz.enc | tail -n 1)" | gunzip &gt; snap.db
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:../etcd-keys/pki.pass   -in "$(ls -1 pki-*.tar.gz.enc | tail -n 1)" -out pki.tar.gz
# send the two files, the script, moc.sh and the config file from Git to the NEW cp1 (adjust the paths to where you keep them)
scp snap.db pki.tar.gz cuu-cp1.sh moc.sh kubeadm-config.yaml cp1:
rm -f pki.tar.gz   # it holds ca.key in clear text; delete it on cp1 too when the drill is over
moc sao-luu-ve
# Second terminal on cp1 (ssh cp1; source ./moc.sh): stamp a mark automatically when etcd and the apiserver come up
until [ -n "$(sudo crictl ps --name '^etcd$' -q)" ]; do sleep 2; done; moc etcd-len
until sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 2; done; moc api-len
# Main terminal: ssh cp1, then run the rescue script (shown above)
./cuu-cp1.sh snap.db pki.tar.gz kubeadm-config.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> drill.log gradually gains the marks etcd-len and api-len; if <code>kubeadm init</code> fails, record the exact error and how you handled it in the runbook. <strong>Done when</strong> <code>/readyz</code> answers.</p></div>
<p><strong>Phase T2: verify and measure:</strong></p>
<pre><code class="language-bash"># --- Verify after the rebuild (on cp1) ---
export KUBECONFIG=/etc/kubernetes/admin.conf
kubectl get nodes                      # wait until all three nodes are Ready
moc nodes-ready
kubectl -n kube-system get pods
kubectl get secret -A -o json &gt;/dev/null &amp;&amp; echo SECRET-DOC-DUOC   # encrypted-at-rest Secrets still readable = the encryption config is back in place
kubectl get deployment sau-snapshot    # must say NotFound: it was born AFTER the snapshot
sudo openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256   # compare with the runbook
kubectl diff -f manifests/ ; kubectl apply -f manifests/   # re-apply what was created after the snapshot
moc workload-ok
sudo systemctl start etcd-snapshot.service; moc snapshot-moi
# drill.log now lives on TWO machines (your host and cp1). On your host, merge them in time order, then measure:
(cat ~/drill.log; ssh cp1 cat drill.log) | sort &gt; drill-gop.log
node chay/cka-4-5-dien-tap/04-do-rto.mjs "$PWD/drill-gop.log"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> all three nodes <code>Ready</code>; <code>SECRET-DOC-DUOC</code> is printed (<code>kubectl get secret -A</code> is readable); <code>kubectl get deployment sau-snapshot</code> reports <code>NotFound</code> (it was born after the snapshot — lesson 4.3, section 7); the CA fingerprint equals the one recorded in the runbook; <code>04-do-rto.mjs</code> prints your RTO. <strong>Done when</strong> you own a real RTO number from your own machine and have corrected at least one place in the runbook.</p></div>

<h3>11. How it breaks — incidents and the attacker's corner</h3>
<p><strong>A real incident:</strong> on 14 March 2023 (Pi-Day), Reddit suffered a serious outage after upgrading their Kubernetes cluster from 1.23 to 1.24; the <code>node-role.kubernetes.io/master</code> label no longer behaved as before and made their Calico configuration select the wrong things. The lesson relevant here: an upgrade is the moment you are most likely to need a restore — take a snapshot and prove you can restore it <em>before</em> upgrading (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). I state the cause only to this level because it was verified in the kubernetes course; read other details in the k8s.af catalogue, which also holds many incidents written up by the teams themselves.</p>
<p><strong>The attacker's corner:</strong> whoever gets your backups gets <em>everything</em>: an etcd snapshot holds every Secret (not encrypted at rest by default — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a> teaches enabling encryption in depth), and the pki backup holds <code>ca.key</code> — as section 2 showed, whoever has it can sign an administrator badge. The <code>EncryptionConfiguration</code> file (inside the pki + side files bundle) holds the very key that decrypts Secrets, so do not give the snapshot and that bundle the same password: an attacker who steals only one of them still cannot read the Secrets. Defence: encrypt the copies, keep the password apart from the copies, restrict who can read the backup store, and remember that the backup is itself a "system that needs protecting".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one successful drill, then filed away.</strong> The cluster changes (upgrades, new nodes, certificate renewals) and the old script and runbook slowly go wrong. A pki backup taken before a certificate renewal still gives the right CA, but the leaf certificates inside may be stale — take the pki backup again after every renewal.</p></div>

<h3>12. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Task A (about 8 minutes).</strong> On a single-control-plane kubeadm cluster, <code>kubectl</code> does not answer (connection refused, a timeout or a server error — the real symptom depends on the apiserver's state). Someone edited a manifest. Find the cause, fix it, and wait until <code>/readyz</code> answers. Hint: compare the apiserver's <code>--etcd-servers</code> with etcd's <code>--listen-client-urls</code>. The static check below reads two sample manifests (one wrong, one right) with js-yaml — a <strong>simulation</strong>, not a real apiserver:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu tĩnh hai manifest
etcd lắng nghe: https://127.0.0.1:2379 , https://192.168.64.10:2379

kube-apiserver-sai.yaml: --etcd-servers=https://127.0.0.1:2397
  https://127.0.0.1:2397 → KHÔNG khớp địa chỉ nào etcd lắng nghe ⇒ apiserver sẽ không nối được etcd (kiểm: crictl logs của kube-apiserver)
  CA nói chuyện với etcd: khớp --trusted-ca-file của etcd

kube-apiserver-dung.yaml: --etcd-servers=https://127.0.0.1:2379
  https://127.0.0.1:2379 → khớp một địa chỉ etcd lắng nghe
  CA nói chuyện với etcd: khớp --trusted-ca-file của etcd</div>
<p>The solution as commands (kubelet watches the manifests directory, so it recreates the pod after you save the file):</p>
<pre><code class="language-bash"># Task A — solution
# record the REAL symptom: is the apiserver still listening, which check is red
curl -sk -m 5 'https://localhost:6443/readyz?verbose' | grep -E 'etcd|failed' || echo 'khong tra loi'
sudo crictl ps -a | grep -E 'etcd|kube-apiserver'
sudo crictl logs "$(sudo crictl ps -a --name kube-apiserver -q | head -n1)" 2&gt;&amp;1 | tail -n 5
sudo grep -n 'etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep -n 'listen-client-urls' /etc/kubernetes/manifests/etcd.yaml
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml     # change 2397 to 2379
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 2; done; echo APISERVER-OK</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first line of the solution prints <code>/readyz?verbose</code> (if the apiserver still listens, the etcd check line is red); <code>crictl ps -a</code> shows whether the apiserver container is <code>Exited</code> or still <code>Running</code>; the log of the apiserver container says it cannot reach etcd on the wrong port; after you fix the file a new apiserver container appears and <code>APISERVER-OK</code> is printed. <strong>Write the REAL symptom you saw (refused, timeout or 5xx; apiserver Exited or Running) into your runbook</strong> — the task cannot predict it, and a symptom that differs from the description is normal. <strong>Done when</strong> <code>kubectl get nodes</code> works again.</p></div>
<p><strong>Task B (about 15 minutes, an HA cluster with three control planes — lesson 2.5).</strong> <code>cp3</code> is lost for good. Quorum survives (2 of 3). Bring the cluster back to three members <em>without</em> restoring a snapshot:</p>
<pre><code class="language-bash"># Task B — solution (HA cluster with three control planes, cp3 lost for good; run on cp1)
E="--endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
sudo etcdctl $E member list -w table                 # find the ID of cp3
sudo etcdctl $E member remove &lt;ID-cua-cp3&gt;
kubectl delete node cp3
sudo kubeadm init phase upload-certs --upload-certs  # prints a new certificate key
kubeadm token create --print-join-command            # combine with --control-plane --certificate-key &lt;key&gt; and run on the NEW cp3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>member list</code> shows three rows with one member not responding; after <code>member remove</code> two remain; after the new node joins, <code>member list</code> again shows three <code>started</code> rows. <strong>Done when</strong> three healthy members and three <code>Ready</code> control plane nodes.</p></div>

<h3>13. With cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs on one VPS with Docker Compose and no cluster, so there is no "control plane to lose". But the thought exercise is identical: if <em>that VPS lost its whole disk</em>, how would you rebuild? The source is in Git, the images are in the registry (built on the home machine and pushed), and the <code>deploy-nha.sh</code> script is a "runbook that runs" — that part is rescuable. The two things not in Git are the <strong>secrets in the <code>.env</code> on the VPS</strong> and the <strong>PostgreSQL data</strong>: ask yourself whether each has a copy off the VPS — the very "three legs" question of section 2 under other names. You also already have a rough MTTR number: the incident on 18/08/2026 left the API returning 502 for about seven minutes — that is the "RTO of one wrong update", and adding a check before pushing is exactly the kind of improvement that follows a drill. Lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">15.3 of the deploy-vps course</a> already taught "a backup that has been restored" for that style of infrastructure; here the same principle is applied to a cluster.</p>
<p>When do you need this kind of drill? When you own a self-managed cluster that other people depend on. One VPS + Compose + a script is enough for cuongthai.com; a company with several teams sharing a self-hosted cluster treats losing the control plane as a major incident, and drilling it is mandatory.</p>

<h3>14. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, telecoms, enterprise customers of outsourcing companies such as FPT Software): a regular restore-drill schedule with an incident commander, a timekeeper/scribe and a person typing commands; usually announced in advance and covered by a <em>change request</em>, because a drill also breaks something.</li>
<li>The kubeadm config file is in Git, etcd backups run automatically to a place outside the cluster, certificate-expiry alerts exist, <code>cluster-admin</code> is held by a few people and a recorded break-glass route exists.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs the control plane and you normally cannot reach etcd, so "lose the control plane" is no longer your scenario. What remains yours: application manifests in Git (rebuild a new cluster and re-apply), backups of application data/volumes, upgrades and add-ons. The aws-devops-pro course will teach EKS in depth.</li>
<li><strong>A DevOps intern in the first week</strong> is often asked to read a runbook, run it on a dev environment and report which commands are no longer correct. Fixing a runbook is a genuine contribution and a good story at an interview.</li>
</ul>

<h3>15. What interviewers will ask</h3>
<p><strong>Intern/fresher level — "If the control plane is lost, do the running applications die?"</strong> Model answer: pods on the workers keep running because kubelet and the runtime hold them, but nothing can change: no new pods, no rescheduling, kubectl is unusable. Follow-up: <em>"Why does nobody mark nodes NotReady?"</em> — the node controller lives in the controller-manager, which is also dead. Common mistake: "the whole cluster is down, the apps are down too".</p>
<p><strong>1–2 years — "In what order do you restore a control plane?"</strong> Model answer: etcd first, then the apiserver, then controller-manager/scheduler/nodes, then add-ons and workloads; each layer has a gate check (endpoint health, <code>/readyz</code>, nodes Ready…). Follow-up: <em>"Why not fix the scheduler first when it reports errors?"</em> — it only complains because the apiserver is not up. Common mistake: forgetting the PKI backup, so every worker has to rejoin.</p>
<p><strong>2–3 years — "What are your RTO and RPO and how did you measure them?"</strong> Model answer: RPO equals the age of the last backup (set by the snapshot schedule), RTO is measured from the drill's mark log, split by phase to find the bottleneck. Follow-up: <em>"Which phase is usually longest and how do you shorten it?"</em> — usually detection and workload verification; improve with alerts and workloads in Git. Common mistake: quoting a number that was never measured.</p>
<p><strong>3+ years — "An HA cluster with three control planes loses two nodes. What do you do?"</strong> Model answer: quorum is lost (1 of 3 left, ⌊3/2⌋+1 = 2 needed) so writes stop; restore from a snapshot for a multi-member cluster (lesson 4.3) and re-check resources created after the snapshot. Follow-up: <em>"Why does adding a fourth member not help?"</em> — an even number does not raise fault tolerance. Common mistake: trying to repair node by node instead of stopping writes and restoring to a plan. Deeper Raft theory is taught in the <a href="/courses/distributed-systems">distributed-systems</a> course.</p>

<h3>16. Related knowledge — where to go next</h3>
<ul>
<li>Next in the chapter: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-6-lab">4.6 — Chapter 4 lab and Project milestone 4</a> (a scheduled etcd backup + one real restore).</li>
<li>Expired certificates are the cause of "natural deaths": <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Debugging the control plane with crictl: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>. The end-of-course game day: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>.</li>
<li>Writing the post-incident report: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">dbg-11-3 Small postmortem</a>; the incident-response course will teach drills and on-call in depth.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-4-5-dien-tap/01-danh-gia-sao-luu.mjs sao-luu-tot.yaml</code>, compare it with <code>sao-luu-thieu-tep-phu.yaml</code>, then edit <code>sao-luu-thieu-pki.yaml</code> into the store of <em>your own cluster</em> (list only what you really have and where it lives).</li>
<li>Read the result and list which of your items have "no copy" or are "kept on the same node".</li>
<li>Copy <code>nhat-ky-mau.log</code> to <code>drill-cua-toi.log</code>, set your own assumed times, run <code>04-do-rto.mjs</code> and look at the longest phase.</li>
<li>Run <code>05-lint-runbook.mjs</code> on <code>runbook-tot.yaml</code>, then deliberately delete the <code>dat</code> field of one step and watch the error.</li>
</ol><p><strong>Done when:</strong> you can name one thing that has no off-node copy, and <code>05-lint-runbook.mjs</code> prints exactly the error you just created.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Runbook</span><span class="v">Steps with commands, done-when criteria and time limits, usable when you are flustered.</span></div>
<div class="kv"><span class="k">RTO (Recovery Time Objective)</span><span class="v">The longest acceptable time from incident to running again.</span></div>
<div class="kv"><span class="k">RPO (Recovery Point Objective)</span><span class="v">The amount of recent data you accept losing, measured as backup age.</span></div>
<div class="kv"><span class="k">MTTD (Mean Time To Detect)</span><span class="v">From failure until someone knows.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">A hash identifying a certificate; proves the CA after a restore is the old CA.</span></div>
<div class="kv"><span class="k">Quorum</span><span class="v">⌊n/2⌋+1 etcd members must be alive for the cluster to accept writes.</span></div>
<div class="kv"><span class="k">Static pod</span><span class="v">A pod kubelet runs from a manifest file, bypassing the apiserver front desk.</span></div>
<div class="kv"><span class="k">Game day</span><span class="v">A planned session that deliberately breaks a system to test its recovery.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A snapshot rescues only one of the five things on a control plane disk; you also need a pki backup with its side files (encryption config, audit policy) and the kubeadm config in Git — all kept off the node.</li>
<li>Losing the control plane makes the cluster "unfixable", not necessarily "unserved": pods on workers keep running.</li>
<li>Rescue along the dependency chain: kubelet → etcd → apiserver → controller-manager/scheduler/nodes → add-ons → workloads, each layer with a gate check.</li>
<li>A snapshot restore is the last weapon; losing one control plane in an HA cluster only needs the dead member removed and a new node joined.</li>
<li>RTO/RPO must come from a timed drill split by phase; a number never measured is an invented number.</li>
<li>A good runbook has commands, done-when criteria, time limits, an owner and the last drill date — and is corrected after every drill.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page on etcd backup/restore: the order stop apiserver → restore → restart.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Restoring a multi-member etcd cluster from a snapshot; the member identity flags.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">kubeadm init — reference</span><span class="lc-sub">The kubeadm init phases, the --ignore-preflight-errors and --cert-dir flags; read it to see what the page does NOT say.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available clusters with kubeadm</span><span class="lc-sub">Adding a control plane node with --control-plane and --certificate-key (expires after two hours), the basis of task B.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The list of CAs and files in /etc/kubernetes/pki — what a pki backup must contain.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves (includes the 2023 Reddit Pi-Day outage).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Diễn tập thảm hoạ</span>
<h2>Bản sao lưu chưa từng được dùng để dựng lại cụm thì chỉ là hy vọng — diễn tập mất control plane cho tới khi bạn có một con số RTO thật và một runbook viết từ chính tay mình</h2>
<p class="lead">Bốn bài trước cho bạn từng mảnh: đọc etcd (4.1), chụp snapshot (4.2), khôi phục (4.3), chăm sóc (4.4). Bài này ghép chúng thành <strong>một buổi diễn tập có đồng hồ</strong>: node control plane <code>cp1</code> mất sạch đĩa, bạn dựng lại theo thứ tự <strong>etcd → apiserver → phần còn lại</strong>, bấm giờ từng giai đoạn, rồi viết <strong>runbook</strong> (sổ tay xử lý sự cố từng bước) từ những gì đã xảy ra. Học xong bạn có: bảng "mất gì, cứu từ đâu", công cụ đo RTO/RPO, bộ kiểm runbook chạy thật, và chuỗi lệnh diễn tập trên 3 máy ảo của bạn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-4-5-dien-tap/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-4-5-dien-tap/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a>: <code>etcdctl snapshot save</code> chụp ảnh nhất quán, tệp phải mã hoá và cất ngoài node; <code>etcdutl snapshot restore</code> dựng lại vào thư mục MỚI sau khi dừng apiserver, và mọi thứ tạo sau snapshot sẽ mất. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">bài 4.4</a> bạn biết etcd cần đĩa nhanh và còn chỗ trống.</p></div>
<p>Bài này <strong>không</strong> dạy lại các lệnh đó. Nó trả lời những câu mà từng bài riêng lẻ không trả lời được: <em>khi cả node biến mất, ngoài snapshot còn thiếu gì? Cứu theo thứ tự nào, và vì sao? Mất bao nhiêu phút thật? Ghi lại thế nào để người khác (hoặc chính bạn lúc 3 giờ sáng) làm lại được?</em></p>
<p><strong>Liên tưởng:</strong> diễn tập chữa cháy ở toà nhà. Bình chữa cháy đã mua, sơ đồ thoát hiểm đã dán — nhưng chỉ khi cả toà nhà chạy ra thật, bạn mới biết cửa thoát hiểm bị khoá và tiếng chuông không ai nghe. Snapshot là bình chữa cháy; buổi diễn tập là lúc kiểm cửa thoát hiểm.</p>

<h3>2. Kịch bản: đĩa của cp1 hỏng — mất những gì</h3>
<p>Cụm LabFlow của khoá có một control plane <code>cp1</code> và hai worker <code>w1</code>, <code>w2</code> (dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">bài 2.2</a>). Kịch bản: đĩa của <code>cp1</code> chết hẳn, VM mới trống trơn. Trên đĩa đó có <strong>năm thứ</strong> đáng giá — snapshot chỉ cứu được <em>một</em> trong năm:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">/var/lib/etcd</span><span class="lz-v">dữ liệu etcd — sổ cái gốc, toàn bộ đối tượng của cụm (cứu bằng snapshot, bài 4.2–4.3)</span></div>
<div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki</span><span class="lz-v">CA và chứng chỉ — thẻ ra vào của cả toà nhà; mất ca.key = mất quyền cấp thẻ (cứu bằng bản sao pki)</span></div>
<div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests + *.conf</span><span class="lz-v">manifest static pod và kubeconfig của các thành phần (sinh lại được từ tệp cấu hình kubeadm trong Git, bài 2.4)</span></div>
<div class="lz-layer"><span class="lz-k">/var/lib/kubelet</span><span class="lz-v">cấu hình và chứng chỉ client của kubelet (kubeadm sinh lại)</span></div>
<div class="lz-layer"><span class="lz-k">tệp phụ ngoài pki (thường /etc/kubernetes/enc, /etc/kubernetes/audit)</span><span class="lz-v">encryption config (--encryption-provider-config), audit policy và mọi tệp mà cờ sửa tay của apiserver trỏ tới — kubeadm KHÔNG sinh lại được nội dung (cứu cùng gói với pki)</span></div>
</div>
<p>Điểm hay bị bỏ sót: <strong>pki</strong>. Nếu chỉ có snapshot mà mất <code>ca.key</code>, bạn dựng được etcd nhưng không còn là "chủ" của hệ chứng chỉ cũ: kubeadm sẽ sinh một CA mới, và chứng chỉ kubelet của worker (ký bằng CA cũ) không còn được tin. Hãy xem trực tiếp bằng openssl — đây là output <strong>thật</strong> trên máy soạn:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy THẬT bằng openssl: vì sao phải cất ca.key/ca.crt. Mọi thứ nằm trong tmp/cka45 (khoá thử, không dùng cho cụm thật).
set -euo pipefail
W=tmp/cka45/ca; rm -rf "$W"; mkdir -p "$W"
mkca() { openssl req -x509 -newkey rsa:2048 -nodes -keyout "$W/$1.key" -out "$W/$1.crt" -days 3650 -subj "/CN=kubernetes" 2&gt;/dev/null; }
mkca ca-cu
mkca ca-moi
# chứng chỉ client kiểu kubelet của worker w1, ký bằng CA CŨ
openssl req -newkey rsa:2048 -nodes -keyout "$W/w1.key" -out "$W/w1.csr" -subj "/O=system:nodes/CN=system:node:w1" 2&gt;/dev/null
openssl x509 -req -in "$W/w1.csr" -CA "$W/ca-cu.crt" -CAkey "$W/ca-cu.key" -CAcreateserial -days 365 -out "$W/w1.crt" 2&gt;/dev/null
echo "== chứng chỉ của w1"; openssl x509 -in "$W/w1.crt" -noout -subject -issuer
echo "== 1) kiểm bằng CA CŨ (đã khôi phục từ bản sao)"
openssl verify -CAfile "$W/ca-cu.crt" "$W/w1.crt" 2&gt;&amp;1 | sed "s#$W/##" || true
echo "== 2) kiểm bằng CA MỚI (kubeadm sinh lại vì mất pki)"
openssl verify -CAfile "$W/ca-moi.crt" "$W/w1.crt" 2&gt;&amp;1 | sed "s#$W/##" || true
echo "== 3) dấu vân tay CA (ghi vào runbook để so sau khi khôi phục)"
for c in ca-cu ca-moi; do printf '%s ' "$c"; openssl x509 -in "$W/$c.crt" -noout -fingerprint -sha256; done
echo "== 4) góc kẻ xấu: ai cầm ca.key thì tự ký được thẻ cho bất kỳ danh tính nào"
openssl req -newkey rsa:2048 -nodes -keyout "$W/gia.key" -out "$W/gia.csr" -subj "/O=system:masters/CN=nguoi-la" 2&gt;/dev/null
openssl x509 -req -in "$W/gia.csr" -CA "$W/ca-cu.crt" -CAkey "$W/ca-cu.key" -CAcreateserial -days 1 -out "$W/gia.crt" 2&gt;/dev/null
openssl x509 -in "$W/gia.crt" -noout -subject
openssl verify -CAfile "$W/ca-cu.crt" "$W/gia.crt" 2&gt;&amp;1 | sed "s#$W/##"</code></pre>
<div class="out">== chứng chỉ của w1
subject=O=system:nodes, CN=system:node:w1
issuer=CN=kubernetes
== 1) kiểm bằng CA CŨ (đã khôi phục từ bản sao)
w1.crt: OK
== 2) kiểm bằng CA MỚI (kubeadm sinh lại vì mất pki)
O=system:nodes, CN=system:node:w1
error 20 at 0 depth lookup: unable to get local issuer certificate
error w1.crt: verification failed
== 3) dấu vân tay CA (ghi vào runbook để so sau khi khôi phục)
ca-cu sha256 Fingerprint=C7:16:A8:32:BF:9B:66:65:EF:CF:B7:61:6D:76:1D:2F:DA:0E:84:55:6A:49:49:7F:85:E0:3B:B6:FF:79:76:42
ca-moi sha256 Fingerprint=BF:07:5E:DB:19:DE:8C:A4:C1:0A:A0:4B:FC:5F:88:00:93:55:3A:B9:29:08:1E:48:A7:F9:96:92:3A:1C:DE:57
== 4) góc kẻ xấu: ai cầm ca.key thì tự ký được thẻ cho bất kỳ danh tính nào
subject=O=system:masters, CN=nguoi-la
gia.crt: OK</div>
<p>Đọc kết quả: (1) CA cũ xác nhận chứng chỉ của <code>w1</code> — <code>OK</code>; (2) CA mới thì từ chối — <code>unable to get local issuer certificate</code>; (3) hai CA có <strong>dấu vân tay</strong> (fingerprint — mã băm nhận dạng chứng chỉ) khác hẳn nhau, nên ghi dấu vân tay CA vào runbook và so lại sau khi khôi phục; (4) góc kẻ xấu: bất kỳ ai cầm <code>ca.key</code> đều tự ký được thẻ mang nhóm <code>system:masters</code> (nhóm này được apiserver cho toàn quyền <strong>bỏ qua RBAC</strong> — trang kubeadm gọi đây là nhóm "break-glass", siêu người dùng — nên xoá ClusterRoleBinding cũng không thu hồi được quyền; từ kubeadm 1.29, <code>admin.conf</code> dùng nhóm <code>kubeadm:cluster-admins</code> (bị ràng bằng RBAC, thu hồi được) còn <code>super-admin.conf</code> mới mang <code>system:masters</code>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a> sẽ nói kỹ). Vì thế bản sao pki <strong>phải mã hoá</strong> và cất kỹ như chính khoá của két sắt. Chứng chỉ khoá thử ở đây chỉ nằm trong <code>tmp/</code>, không dùng cho cụm thật.</p>
<p><strong>Điểm bị bỏ sót thứ hai: tệp phụ nằm ngoài <code>pki/</code>.</strong> Nếu cụm bật mã hoá Secret khi lưu (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>), apiserver đọc khoá từ một tệp <code>EncryptionConfiguration</code>, thường đặt ở <code>/etc/kubernetes/enc/…</code> — ngoài <code>pki/</code>. Snapshot chỉ chứa Secret đã bị <em>mã hoá bằng khoá trong tệp đó</em>. Mất tệp: khôi phục etcd xong, apiserver sống bình thường nhưng <strong>mọi Secret đã mã hoá đều không giải mã được</strong> — bản snapshot nguyên vẹn mà vô dụng với phần Secret. Tương tự, audit policy hay bất kỳ tệp nào mà cờ sửa tay của apiserver trỏ tới: nếu tệp không còn, apiserver có thể không khởi động.</p>
<p>Còn một mắt xích nữa: cờ <code>--encryption-provider-config</code> và thư mục chứa tệp phải được khai trong tệp cấu hình kubeadm trong Git (<code>apiServer.extraArgs</code> và <code>extraVolumes</code>), vì <code>kubeadm init</code> sinh lại manifest apiserver từ tệp đó; cờ chỉ sửa tay trên manifest sẽ biến mất. Vì vậy gói sao lưu của bài gồm <strong>pki + tệp phụ</strong> (script <code>sao-luu-pki.sh</code> ở mục 10), và runbook có một bước kiểm cuối: <code>kubectl get secret -A -o json</code> phải đọc được.</p>
<p>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> sẽ giảng kỹ cây PKI; ở đây bạn chỉ cần nhớ: <strong>snapshot + bản sao pki kèm tệp phụ + tệp cấu hình trong Git = ba chân của chiếc kiềng</strong>.</p>

<h3>3. Chấm kho sao lưu của bạn trước khi thảm hoạ tới</h3>
<p>Chương trình dưới đây đọc <code>kich-ban.yaml</code> (năm thứ bị mất) và bốn kho sao lưu mẫu, rồi nói thứ nào cứu được. Đây là <strong>mô phỏng quy tắc của bài</strong>: "mỗi thứ mất phải có bản sao nằm NGOÀI node hỏng". Nó bỏ qua dung lượng, tốc độ tải và chuyện bản sao có đọc được hay không — chỉ bản diễn tập thật mới trả lời câu cuối đó.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-day-du
  etcd-data       khôi phục từ etcd-snapshot (tuổi 25 phút)
  pki             khôi phục từ pki-tar (tuổi 4320 phút)
  manifests-conf  khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  kubelet-state   khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  tep-phu         khôi phục từ pki-tar (tuổi 4320 phút)
  =&gt; cứu được trọn vẹn; dữ liệu cụm mất tối đa khoảng 25 phút gần nhất (RPO thực tế)

MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-thieu-pki
  etcd-data       khôi phục từ etcd-snapshot (tuổi 25 phút)
  pki             KHÔNG CÓ BẢN SAO ⇒ CA mới ⇒ chứng chỉ kubelet của worker không còn được tin ⇒ mọi worker phải join lại; token service account cũ vô hiệu
  manifests-conf  khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  kubelet-state   khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  tep-phu         KHÔNG CÓ BẢN SAO ⇒ EncryptionConfiguration mất ⇒ snapshot khôi phục xong nhưng mọi Secret đã mã hoá đều không đọc được; audit policy mất ⇒ apiserver có thể không khởi động vì cờ trỏ tới tệp không còn
  =&gt; KHÔNG cứu trọn vẹn; dữ liệu cụm mất tối đa khoảng 25 phút gần nhất (RPO thực tế)

MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-thieu-tep-phu
  etcd-data       khôi phục từ etcd-snapshot (tuổi 25 phút)
  pki             khôi phục từ pki-tar (tuổi 4320 phút)
  manifests-conf  khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  kubelet-state   khôi phục từ kubeadm-config-git (tuổi 10 phút) [không mã hoá]
  tep-phu         KHÔNG CÓ BẢN SAO ⇒ EncryptionConfiguration mất ⇒ snapshot khôi phục xong nhưng mọi Secret đã mã hoá đều không đọc được; audit policy mất ⇒ apiserver có thể không khởi động vì cờ trỏ tới tệp không còn
  =&gt; KHÔNG cứu trọn vẹn; dữ liệu cụm mất tối đa khoảng 25 phút gần nhất (RPO thực tế)

MÔ PHỎNG (không phải Kubernetes thật) — kho: kho-cung-node
  etcd-data       có bản sao nhưng nằm TRÊN node hỏng ⇒ coi như không có
  pki             có bản sao nhưng nằm TRÊN node hỏng ⇒ coi như không có
  manifests-conf  KHÔNG CÓ BẢN SAO ⇒ phải nhớ từng cờ đã sửa tay; tệp kubeadm trong Git là lối thoát duy nhất
  kubelet-state   KHÔNG CÓ BẢN SAO ⇒ sinh lại được bằng kubeadm nếu có tệp cấu hình
  tep-phu         có bản sao nhưng nằm TRÊN node hỏng ⇒ coi như không có
  =&gt; KHÔNG cứu trọn vẹn
</div>
<p>Bốn kho, bốn bài học: kho đầy đủ cứu trọn; kho <strong>thiếu pki</strong> khiến mọi worker phải join lại (và kéo theo mất luôn tệp phụ vì chung một gói); kho <strong>có pki nhưng quên tệp phụ</strong> trông gần như đầy đủ — snapshot lên, nhưng Secret mã hoá không đọc được, và chỉ dòng <code>tep-phu</code> mới lộ ra điều đó; kho <strong>cất cùng node</strong> với dữ liệu thì coi như không có — đĩa hỏng kéo theo cả bản sao. Con số 25 phút ở đây chỉ là tuổi bản snapshot giả định của kho mẫu; <strong>RPO</strong> (Recovery Point Objective — bạn chấp nhận mất tối đa bao nhiêu phút dữ liệu) của bạn tính từ lịch chụp thật ở bài 4.2.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình có snapshot rồi" nhưng bản sao nằm trên chính node hỏng.</strong> Thư mục <code>/var/backups/etcd</code> trên <code>cp1</code> chỉ chống được lỗi xoá nhầm, không chống được đĩa hỏng. Bản sao phải ra khỏi node (máy khác, kho đối tượng, bucket). Kiểm bằng câu hỏi: "nếu cp1 bốc hơi ngay bây giờ, tôi lấy bản sao ở đâu?"</p></div>

<h3>4. Trong lúc control plane chết, cụm đang làm gì?</h3>
<p>Quản lý toà nhà vắng mặt không có nghĩa khách bị đuổi. Khi <code>cp1</code> chết:</p>
<ul>
<li><strong>Pod đang chạy trên worker vẫn chạy.</strong> Container do kubelet và container runtime giữ; không cần apiserver để tiếp tục chạy. Người dùng của LabFlow thường chưa thấy gì.</li>
<li><strong>Mọi thay đổi bị đóng băng:</strong> <code>kubectl</code> không trả lời, không tạo pod mới, không rolling update, không co giãn, không lập lịch lại.</li>
<li><strong>Không ai đánh dấu node NotReady</strong> — vì bộ điều khiển làm việc đó nằm trong controller-manager, cũng đã chết cùng cp1. (Trên cụm HA thì còn controller-manager ở node khác.)</li>
<li>Pod bị lỗi hoặc node khởi động lại trong lúc này <strong>không được thay thế</strong>; kubelet không có chỗ lấy danh sách pod mới. Chi tiết hành vi của kubelet khi khởi động lại không có apiserver — hãy tự kiểm trong buổi diễn tập (bước ở mục 10), đừng tin trí nhớ.</li>
</ul>
<p>Bài học: sự cố control plane là sự cố "không sửa được" chứ chưa chắc là sự cố "không phục vụ được". Đó là lý do bước đầu tiên của runbook là <em>xác nhận pod trên worker còn chạy</em> và <em>đóng băng thay đổi</em>, chứ không phải gõ lệnh khôi phục vội.</p>

<h3>5. Thứ tự cứu: etcd → apiserver → các thành phần còn lại</h3>
<p>Mỗi thành phần chỉ khoẻ khi những gì nó cần đã khoẻ. etcd là sổ cái — apiserver là quầy lễ tân <em>duy nhất</em> nói chuyện với sổ cái — controller-manager, scheduler và kubelet nói chuyện với lễ tân. Mở quầy lễ tân trước khi có sổ cái là tự tạo ra hàng chục thông báo lỗi gây nhiễu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubelet + runtime</span><span class="lz-d">Quản lý tầng phải sống thì mới đọc được manifest static pod.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">etcd</span><span class="lz-d">Dữ liệu khôi phục lên; kiểm bằng endpoint health (bài 4.1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kube-apiserver</span><span class="lz-d">Lễ tân mở cửa; kiểm /readyz.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">controller-manager, scheduler, node</span><span class="lz-d">Tổ trưởng và người xếp phòng quay lại; worker báo Ready (CNI cũ trên worker còn nguyên).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">CNI trên cp1, CoreDNS, ứng dụng</span><span class="lz-d">CNI của node cp1 mới (cài lại nếu mất), add-on rồi workload; so với Git.</span></div>
</div>
<p>Chương trình dưới đọc <code>phu-thuoc.yaml</code>, tự xếp tầng bằng thuật toán sắp xếp theo phụ thuộc và in "cổng kiểm" của từng tầng. Đây là <strong>mô phỏng</strong> đồ thị phụ thuộc do bài tổng hợp từ tài liệu thành phần của Kubernetes; nó bỏ qua thời gian khởi động và cơ chế thử lại. Chỉ lấy phần đầu và hai tầng đầu để đọc:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đồ thị phụ thuộc đọc từ phu-thuoc.yaml
tầng 1: kubelet
tầng 2: etcd
tầng 3: kube-apiserver
tầng 4: kube-controller-manager + kube-scheduler + node-worker
tầng 5: coredns-va-cni
tầng 6: workload-labflow
…
-- đã sửa tầng 2 --
  kubelet                  khoẻ                         
  etcd                     khoẻ                         ← kiểm: etcdctl endpoint health (3 cờ chứng chỉ, bài 4.1)
  kube-apiserver           chưa sửa                     
  kube-controller-manager  chưa sửa                     
  kube-scheduler           chưa sửa                     
  node-worker              chưa sửa                     
  coredns-va-cni           chưa sửa                     
  workload-labflow         chưa sửa                     </div>
<p>Lưu ý: kubelet và các static pod của control plane thật ra được kubelet bật gần như cùng lúc khi kubelet khởi động; thứ tự ở đây là thứ tự <em>bạn kiểm và tin</em>, không phải thứ tự tiến trình khởi động. Scheduler và controller-manager sẽ kêu lỗi (thử kết nối lại) cho tới khi apiserver sẵn sàng — thấy lỗi đó lúc etcd chưa lên là bình thường, đừng chạy đi sửa chúng.</p>
<p><strong>Câu hỏi lúc 3 giờ sáng: "node Ready rồi mà sao pod vẫn kẹt?"</strong> Một node chỉ báo Ready khi container runtime trên chính node đó thấy cấu hình CNI (thư mục <code>/etc/cni/net.d</code>). Hai worker không mất đĩa: cấu hình CNI trong <code>/etc/cni/net.d</code> và các pod CNI/kube-proxy của chúng còn nguyên từ trước, nên chúng báo Ready ngay khi apiserver sống lại — dù "tầng CNI" chưa được xử lý. Riêng <code>cp1</code> là VM mới: <code>/etc/cni/net.d</code> trống, nên <code>cp1</code> vẫn <code>NotReady</code> và pod cần chạy trên nó (hoặc cần mạng pod qua nó) kẹt <code>Pending</code>/<code>ContainerCreating</code> cho tới khi CNI chạy lại ở đó. Pod CNI là DaemonSet nằm trong etcd khôi phục nên thường tự lên lại; nếu không, áp lại manifest CNI từ Git (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). Vì vậy "worker Ready" đứng ở tầng 4 là đúng, còn "CNI của cp1" là việc riêng ở tầng 5.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa scheduler và controller-manager đầu tiên vì chúng "đỏ nhất".</strong> Chúng đỏ vì apiserver chưa sống, và apiserver chưa sống vì etcd chưa có dữ liệu. Đi theo chuỗi phụ thuộc về phía gốc: đọc lỗi cuối chuỗi trước (<code>crictl logs</code> của apiserver nói "không nối được etcd"), rồi tới etcd.</p></div>

<h3>6. Chọn đường cứu: triệu chứng nào, cứu cách nào</h3>
<p>Không phải sự cố nào cũng cần khôi phục snapshot — khôi phục là <em>vũ khí cuối</em> vì nó đưa cụm quay ngược thời gian. Bảng quyết định:</p>
<table>
<thead><tr><th>Triệu chứng</th><th>Nguyên nhân thường gặp</th><th>Đường cứu</th></tr></thead>
<tbody>
<tr><td><code>kubectl</code> không trả lời (từ chối kết nối, hết giờ hoặc lỗi 5xx), etcd vẫn khoẻ</td><td>manifest apiserver gõ sai, chứng chỉ hết hạn</td><td>Sửa manifest static pod (mục 12, tác vụ A); chứng chỉ → bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a></td></tr>
<tr><td>etcd hỏng dữ liệu hoặc xoá nhầm, node còn nguyên</td><td>mất thư mục dữ liệu, đĩa lỗi</td><td>Khôi phục snapshot — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a></td></tr>
<tr><td>Cụm HA mất MỘT trong ba control plane</td><td>một node hỏng</td><td>Không cần khôi phục: còn quorum. Gỡ thành viên chết và join node mới (mục 12, tác vụ B; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>)</td></tr>
<tr><td>Cụm HA mất HAI trong ba</td><td>mất quorum, không ghi được</td><td>Khôi phục từ snapshot cho cụm nhiều thành viên (bài 4.3, mục 6)</td></tr>
<tr><td>Mất cả node control plane duy nhất</td><td>đĩa hỏng, xoá VM nhầm</td><td><strong>Buổi diễn tập của bài này</strong></td></tr>
<tr><td>Một worker NotReady</td><td>kubelet, runtime, đĩa</td><td>Không phải thảm hoạ control plane — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a></td></tr>
</tbody></table>
<p>Cây gỡ lỗi nhanh khi <code>kubectl</code> không trả lời — hỏi lần lượt từ ngoài vào trong:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubeconfig có đúng cụm không?</div><div class="lz-nsub">kubectl config current-context; địa chỉ server có đúng IP của cp1?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có tới được cổng 6443 không?</div><div class="lz-nsub">curl -sk -m 5 https://IP:6443/livez — hết giờ = mạng/node chết; từ chối = tiến trình chết</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vào được node không?</div><div class="lz-nsub">ssh vào cp1; không vào được = thảm hoạ node (bài này)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet và static pod</div><div class="lz-nsub">systemctl status kubelet; sudo crictl ps -a | grep -E "etcd|apiserver"</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Log của thành phần cuối chuỗi</div><div class="lz-nsub">sudo crictl logs &lt;container&gt;; bài 10.3 dạy kỹ phần này</div></div></div>
</div>

<h3>7. Dựng lại cp1 từ đầu — năm bước và một lời cảnh báo</h3>
<p>Điều kiện: VM mới <code>cp1</code> cùng tên, cùng IP (<code>192.168.64.10</code> trong cụm mẫu), đã cài containerd và đúng phiên bản kubeadm/kubelet/kubectl như <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">bài 2.1</a>, cộng <code>etcdutl</code>. Các bước: trả PKI → khôi phục etcd vào <code>/var/lib/etcd</code> → <code>kubeadm init</code> từ tệp cấu hình trong Git → kiểm. Script nháp <code>cuu-cp1.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# cuu-cp1.sh — dựng lại control plane trên VM cp1 MỚI (cùng tên, cùng IP, cùng phiên bản gói).
# Cách dùng: ./cuu-cp1.sh snap.db pki.tar.gz kubeadm-config.yaml
# CẢNH BÁO: đây là bản nháp để DIỄN TẬP; sau buổi diễn tập hãy sửa đúng theo những gì bạn thấy trên máy mình.
set -euo pipefail
SNAP="&#36;{1:?snap.db}"; PKI="&#36;{2:?pki.tar.gz}"; CFG="&#36;{3:?kubeadm-config.yaml}"
NODE=cp1; IP=192.168.64.10
test ! -e /var/lib/etcd || { echo "/var/lib/etcd đã tồn tại — dừng, kiểm tay"; exit 1; }

echo "[1/5] trả PKI và in dấu vân tay CA (so với runbook)"
sudo mkdir -p /etc/kubernetes
sudo tar xzf "$PKI" -C /etc/kubernetes
sudo openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256

echo "[2/5] kiểm snapshot"
etcdutl snapshot status "$SNAP" --write-out=table

echo "[3/5] khôi phục etcd vào /var/lib/etcd"
sudo etcdutl snapshot restore "$SNAP" --data-dir /var/lib/etcd &#92;
  --name "$NODE" --initial-cluster "$NODE=https://$IP:2380" --initial-advertise-peer-urls "https://$IP:2380" &#92;
  --bump-revision 1000000000 --mark-compacted

echo "[4/5] kubeadm init từ tệp cấu hình trong Git"
# ĐỪNG chạy "kubeadm reset" nếu init lỗi giữa chừng: reset xoá luôn /var/lib/etcd vừa khôi phục ở bước 3.
# Đọc lỗi, sửa nguyên nhân rồi chạy lại init (hoặc từng "kubeadm init phase …"). Bắt buộc reset thì làm lại từ bước 3.
sudo kubeadm init --config "$CFG" --ignore-preflight-errors=DirAvailable--var-lib-etcd

echo "[5/5] kiểm"
export KUBECONFIG=/etc/kubernetes/admin.conf
kubectl get --raw='/readyz?verbose' | tail -n 3
kubectl get nodes
kubectl get secret -A -o json &gt;/dev/null &amp;&amp; echo "SECRET-OK" || echo "SECRET-LOI: kiểm EncryptionConfiguration"</code></pre>
<div class="callout danger"><p><strong>Lời cảnh báo trung thực:</strong> kubernetes.io <strong>không có</strong> một trang mô tả trọn "khôi phục cả node bằng snapshot + <code>kubeadm init</code>". Tôi đọc trang <code>kubeadm init</code> (ngày 10/12/2026) và nó <strong>không</strong> nói rõ kubeadm dùng lại chứng chỉ có sẵn trong <code>/etc/kubernetes/pki</code>, cũng không nhắc tên lỗi kiểm tra trước (<code>DirAvailable--var-lib-etcd</code>) khi thư mục etcd không trống. Đây là cách cộng đồng hay làm và hợp lý theo cấu trúc kubeadm, nhưng với phiên bản của bạn thì <strong>chính buổi diễn tập là cách kiểm chứng</strong>. Bước nào khác với script, hãy sửa script và ghi vào runbook — đó đúng là lý do diễn tập.</p></div>
<div class="callout danger"><p><strong>Nếu <code>kubeadm init</code> lỗi giữa chừng: ĐỪNG chạy <code>kubeadm reset</code>.</strong> Reset xoá luôn <code>/var/lib/etcd</code> — chính thư mục bạn vừa khôi phục ở bước 3 — và cả <code>/etc/kubernetes</code>. Đọc lỗi, sửa nguyên nhân rồi chạy lại <code>init</code> (hoặc từng <code>kubeadm init phase …</code> bên dưới). Nếu bắt buộc phải reset, coi như quay lại bước 3: khôi phục etcd lại từ snapshot (và trả lại pki + tệp phụ), rồi mới <code>init</code>.</p></div>
<p>Cách thay thế nếu <code>kubeadm init</code> trọn gói không chạy: kubeadm chia <code>init</code> thành các <em>phase</em> (giai đoạn), ví dụ <code>kubeadm init phase kubeconfig all --config …</code>, <code>kubeadm init phase certs all --config …</code> có trên các trang tài liệu; liệt kê đầy đủ bằng <code>kubeadm init phase --help</code> trên máy bạn rồi chạy từng phase.</p>
<p>Tệp cấu hình mà script dùng là chính tệp ở bài 2.4 (đọc lại bằng js-yaml để chắc không sai thụt lề):</p>
<div class="out">kubeadm-config.yaml          3 tài liệu: InitConfiguration | ClusterConfiguration | KubeletConfiguration</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> script in dấu vân tay CA <em>trùng</em> giá trị ghi trong runbook; <code>etcdutl snapshot status</code> in bảng có revision; <code>kubeadm init</code> kết thúc không lỗi (hoặc lỗi để bạn ghi vào runbook); <code>/readyz?verbose</code> kết thúc bằng dòng báo kiểm tra đạt; <code>kubectl get nodes</code> dần chuyển cả ba node sang <code>Ready</code>; dòng cuối script in <code>SECRET-OK</code> (Secret mã hoá vẫn đọc được). <strong>Đạt khi</strong> cả ba node <code>Ready</code>, dấu vân tay CA trước/sau trùng nhau và <code>SECRET-OK</code>.</p></div>

<h3>8. Đo thời gian khôi phục thật</h3>
<p>Ba chữ viết tắt bạn phải phân biệt được khi phỏng vấn:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RTO — Recovery Time Objective (thời gian khôi phục mục tiêu)</span><span class="v">Từ lúc sự cố tới lúc dịch vụ chạy lại: bạn chấp nhận chờ tối đa bao lâu.</span></div>
<div class="kv"><span class="k">RPO — Recovery Point Objective (điểm khôi phục mục tiêu)</span><span class="v">Bạn chấp nhận mất tối đa bao nhiêu phút dữ liệu gần nhất — quyết định bởi tuổi bản sao lưu cuối.</span></div>
<div class="kv"><span class="k">MTTD — Mean Time To Detect (thời gian trung bình để phát hiện)</span><span class="v">Từ lúc hỏng tới lúc có người biết; thường là giai đoạn bị quên.</span></div>
</div>
<p>Cách đo: một hàm bấm mốc <code>moc</code> ghi một dòng "giờ UTC + tên mốc" vào <code>drill.log</code>; sau buổi diễn tập, một chương trình tính từng giai đoạn:</p>
<pre><code class="language-bash"># Dán vào ~/.bashrc hoặc chạy đầu buổi diễn tập. Mỗi mốc = một dòng "thời-điểm-UTC tên-mốc".
moc() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" &gt;&gt; "&#36;{DRILL_LOG:-$HOME/drill.log}"; }
# dùng:  moc su-co   moc phat-hien   moc vm-moi   moc etcd-len   moc api-len   moc nodes-ready   moc workload-ok</code></pre>
<p>Chương trình <code>04-do-rto.mjs</code> là công cụ thật, nhưng <strong>dữ liệu dưới đây là nhật ký mẫu do bài tự viết để minh hoạ, không phải số đo từ một cụm thật</strong>. Lần chạy thứ hai dùng nhật ký thiếu mốc: công cụ từ chối tính — mốc thiếu chính là chỗ chưa ai bấm giờ.</p>
<div class="out">nhật ký: nhat-ky-mau.log
  phát hiện (su-co → phat-hien)              6 phút
  quyết định (→ quyet-dinh)                  7 phút
  dựng VM mới (→ vm-moi)                    14 phút
  kéo+giải mã bản sao (→ sao-luu-ve)        11 phút
  khôi phục etcd (→ etcd-len)                6 phút
  dựng control plane (→ api-len)            12 phút
  node Ready (→ nodes-ready)                 9 phút
  kiểm workload (→ workload-ok)             17 phút

MTTD (phát hiện) = 6 phút
RTO đo được     = 82 phút  | mục tiêu 90 phút → ĐẠT
RPO đo được     = 25 phút  | mục tiêu 60 phút → ĐẠT
giai đoạn dài nhất: kiểm workload (→ workload-ok) (17 phút) — rút ngắn chỗ này trước
nhật ký: nhat-ky-thieu-moc.log
THIẾU MỐC: phat-hien, quyet-dinh, vm-moi, sao-luu-ve, etcd-len, nodes-ready — không tính được từng giai đoạn; mốc thiếu = chỗ chưa ai bấm giờ</div>
<p>Hai điều đáng chú ý, dù số là giả định: (a) giai đoạn <em>phát hiện</em> và <em>quyết định</em> cộng lại là 13 phút trên tổng 82 — chưa gõ lệnh nào mà đã mất gần một phần sáu thời gian; (b) giai đoạn dài nhất thường là <strong>kiểm lại và áp lại workload</strong>, không phải khôi phục etcd. Mục tiêu rút ngắn nằm ở: cảnh báo sớm (MTTD), VM dựng bằng Terraform/Ansible thay vì bằng tay (khoá infrastructure-as-code sẽ học kỹ ở đó), và workload nằm trong Git để áp lại bằng một lệnh.</p>
<p>Tổng thời gian tối đa các bước trong runbook (mục 9) là 120 phút — đó là <em>trần để biết lúc nào phải gọi người khác</em>, không phải thời gian dự kiến.</p>

<h3>9. Viết runbook từ lần diễn tập</h3>
<p>Runbook tốt là sổ tay mà một người <em>không phải tác giả</em>, đang buồn ngủ, đọc lên và làm đúng. Mỗi bước cần: <strong>làm gì · lệnh nào · "đạt khi" kiểm được · thời gian tối đa · bước nào phá huỷ thì cần xác nhận trước</strong>. Đầu runbook cần: điều kiện kích hoạt, người phụ trách, dấu vân tay CA, ngày diễn tập cuối. Đây là runbook của cụm LabFlow, viết từ các bước ở trên:</p>
<pre><code class="language-yaml">ma: RB-CP-01
ten: Mất node control plane (đĩa hỏng) — cụm LabFlow một control plane
dieuKienKichHoat: "kubectl timeout từ 2 máy khác nhau VÀ ssh cp1 không vào được (hoặc đĩa báo lỗi I/O)"
nguoiPhuTrach: Cường
lanDienTapCuoi: 2026-12-05
dauVanTayCA: "ghi sha256 của ca.crt ở đây khi tạo cụm"
buoc:
  - id: 1
    giaiDoan: chuanBi
    lam: Tuyên bố sự cố, đóng băng thay đổi, bấm mốc su-co
    lenh: "moc su-co"
    dat: "mọi người dừng kubectl apply; mốc su-co đã có trong drill.log"
    toiDaPhut: 5
  - id: 2
    giaiDoan: chuanBi
    lam: Xác nhận đúng là mất node, không phải mạng
    lenh: "curl -sk -m 5 https://192.168.64.10:6443/livez; ssh cp1 true"
    dat: "cả hai đều không trả lời, và pod trên w1/w2 vẫn chạy (sudo crictl ps trên w1)"
    toiDaPhut: 5
  - id: 3
    giaiDoan: chuanBi
    lam: Dựng VM thay thế cùng tên cp1, cùng IP, cài containerd + kubeadm/kubelet/kubectl đúng phiên bản
    lenh: "kubeadm version -o short"
    dat: "in ra đúng phiên bản ghi trong tệp cấu hình kubeadm"
    toiDaPhut: 20
  - id: 4
    giaiDoan: etcd
    lam: Kéo bản sao lưu từ kho ngoài cụm, kiểm checksum, giải mã
    lenh: "sha256sum -c etcd-*.db.gz.enc.sha256 &amp;&amp; openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:etcd.pass -in etcd-*.db.gz.enc | gunzip &gt; snap.db"
    dat: "sha256sum in OK; etcdutl snapshot status snap.db in ra revision"
    toiDaPhut: 15
  - id: 5
    giaiDoan: etcd
    lam: Trả /etc/kubernetes/pki (cùng tệp phụ enc/audit trong gói) từ bản sao và so dấu vân tay CA
    lenh: "sudo mkdir -p /etc/kubernetes &amp;&amp; sudo tar xzf pki.tar.gz -C /etc/kubernetes &amp;&amp; sudo openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256"
    dat: "dấu vân tay trùng dauVanTayCA; /etc/kubernetes/enc (nếu cụm có mã hoá Secret) đã có lại"
    toiDaPhut: 5
  - id: 6
    giaiDoan: etcd
    huyDiet: true
    xacNhanTruoc: "thư mục /var/lib/etcd trên VM mới đang trống hoặc không tồn tại"
    lam: Khôi phục etcd vào /var/lib/etcd
    lenh: "sudo etcdutl snapshot restore snap.db --data-dir /var/lib/etcd --name cp1 --initial-cluster cp1=https://192.168.64.10:2380 --initial-advertise-peer-urls https://192.168.64.10:2380 --bump-revision 1000000000 --mark-compacted"
    dat: "lệnh kết thúc không lỗi; /var/lib/etcd/member tồn tại"
    toiDaPhut: 5
  - id: 7
    giaiDoan: apiserver
    lam: "Dựng control plane từ tệp cấu hình trong Git (đường này cần kiểm khi diễn tập). Nếu init lỗi thì ĐỪNG kubeadm reset — sửa nguyên nhân rồi chạy lại init/phase; bắt buộc reset thì khôi phục etcd lại từ snapshot"
    lenh: "sudo kubeadm init --config kubeadm-config.yaml --ignore-preflight-errors=DirAvailable--var-lib-etcd"
    dat: "kubectl --kubeconfig /etc/kubernetes/admin.conf get --raw='/readyz?verbose' kết thúc bằng readyz check passed"
    toiDaPhut: 15
  - id: 8
    giaiDoan: thanhPhanKhac
    lam: Chờ node worker Ready; nếu kẹt thì khởi động lại kubelet trên node đó
    lenh: "kubectl get nodes; ssh w1 sudo systemctl restart kubelet"
    dat: "cả ba node STATUS Ready"
    toiDaPhut: 15
  - id: 9
    giaiDoan: xacNhan
    lam: Kiểm Secret đã mã hoá at-rest vẫn đọc được (encryption config đã về cùng bản sao pki)
    lenh: "kubectl get secret -A -o json &gt; /dev/null &amp;&amp; echo SECRET-DOC-DUOC"
    dat: "in SECRET-DOC-DUOC, không có lỗi giải mã (unable to transform / decrypt)"
    toiDaPhut: 5
  - id: 10
    giaiDoan: xacNhan
    lam: So workload với Git, áp lại thứ tạo sau snapshot
    lenh: "kubectl diff -f manifests/ ; kubectl apply -f manifests/"
    dat: "kubectl diff không còn khác biệt; ứng dụng LabFlow trả lời"
    toiDaPhut: 20
  - id: 11
    giaiDoan: xacNhan
    lam: Chụp snapshot MỚI ngay, bật lại bộ hẹn giờ sao lưu, bấm mốc workload-ok
    lenh: "sudo systemctl start etcd-snapshot.service; moc workload-ok"
    dat: "có tệp snapshot mới trong kho ngoài cụm"
    toiDaPhut: 10</code></pre>
<p>Rồi chương trình <code>05-lint-runbook.mjs</code> (công cụ thật; quy tắc là <strong>quy ước của bài</strong>, không phải chuẩn của Kubernetes — ví dụ "diễn tập cuối ≤ 180 ngày" do bài tự chọn, hãy chỉnh theo tổ chức của bạn) kiểm hai runbook: một bản sơ sài thường thấy và bản ở trên:</p>
<div class="out">runbook: RB-CP-00 — Khôi phục cụm
số bước 3; tổng thời gian tối đa các bước = 10 phút (có đủ thì mới so được với RTO)
12 vấn đề:
  ✗ thiếu "nguoiPhuTrach" ở đầu runbook
  ✗ thiếu "dieuKienKichHoat" ở đầu runbook
  ✗ thiếu "dauVanTayCA" ở đầu runbook
  ✗ lần diễn tập cuối cách 329 ngày (quy ước bài: ≤ 180 ngày)
  ✗ bước 1: tiêu chí "đạt khi" thiếu hoặc quá mơ hồ (null)
  ✗ bước 2: tiêu chí "đạt khi" thiếu hoặc quá mơ hồ ("xong")
  ✗ bước 2: không có thời gian tối đa — không biết lúc nào phải gọi người khác
  ✗ bước 2: bước phá huỷ/ghi đè nhưng không có "xacNhanTruoc"
  ✗ bước 2: giai đoạn "etcd" đứng SAU giai đoạn muộn hơn — sai thứ tự etcd → apiserver → còn lại
  ✗ bước 3: tiêu chí "đạt khi" thiếu hoặc quá mơ hồ ("ổn")
  ✗ bước 3: không có thời gian tối đa — không biết lúc nào phải gọi người khác
  ✗ bước 3: có vẻ chứa bí mật dạng chữ thường trong runbook
runbook: RB-CP-01 — Mất node control plane (đĩa hỏng) — cụm LabFlow một control plane
số bước 11; tổng thời gian tối đa các bước = 120 phút (có đủ thì mới so được với RTO)
0 vấn đề — dùng được lúc 3 giờ sáng (theo quy ước của bài)</div>
<p>Mười hai vấn đề của bản sơ sài đều là lỗi thật người ta gặp: không ai được giao, không có điều kiện kích hoạt, "xong/ổn" thay cho tiêu chí đo được, mật khẩu viết thẳng vào tệp, bước khôi phục đứng trước bước dựng — và diễn tập cuối cách 329 ngày. Phần cuối runbook nên có mục <strong>"điều tôi phát hiện khi diễn tập"</strong>: mỗi lần diễn tập sửa ít nhất một bước, nếu không bạn đang đọc chứ chưa diễn tập.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — runbook viết trên bàn, chưa chạy lần nào.</strong> Lệnh thiếu <code>sudo</code>, đường dẫn sai, bước thiếu là chuyện thường. Quy tắc: không có dòng nào trong runbook mà chưa ai gõ nó trên cụm lab; cột "lần diễn tập cuối" cũ quá ngưỡng thì coi runbook là chưa hợp lệ.</p></div>

<h3>10. Chạy thử từng bước (trên 3 máy ảo của bạn)</h3>
<p>Cần cụm 3 máy ảo dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>, snapshot hoạt động từ bài 4.2. Đặt <code>moc</code> sẵn bằng <code>source ./moc.sh</code>. Làm theo bốn pha:</p>
<p><strong>Pha T-1: chuẩn bị</strong> — đảm bảo ba chân kiềng nằm ngoài <code>cp1</code> (script gói pki cùng tệp phụ như encryption config và audit policy; sửa <code>EXTRA_DIRS</code> cho đúng cụm của bạn):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# sao-luu-pki.sh — đóng gói /etc/kubernetes/pki CỘNG tệp phụ (encryption config, audit policy), mã hoá, cất ngoài node. Chạy trên cp1 (cần root). Chạy sau khi tạo cụm và sau mỗi lần gia hạn chứng chỉ.
set -euo pipefail
umask 077
: "&#36;{PASS_FILE:=/root/.pki-backup.pass}"   # KHÔNG để cạnh bản sao lưu
: "&#36;{OUT_DIR:=/var/backups/pki}"
: "&#36;{NOW:=$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir -p "$OUT_DIR"
# Tệp phụ NẰM NGOÀI pki mà cờ sửa tay của apiserver trỏ tới (--encryption-provider-config, --audit-policy-file…).
# Mặc định giả định chúng nằm dưới /etc/kubernetes/enc và /etc/kubernetes/audit; sửa EXTRA_DIRS cho đúng cụm bạn.
# Tệp nằm ở nơi khác (vd /opt/…) thì tự gói riêng — script chỉ gói thứ nằm dưới /etc/kubernetes.
: "&#36;{EXTRA_DIRS:=enc audit}"
CAC=(pki)
for d in $EXTRA_DIRS; do
  if [ -e "/etc/kubernetes/$d" ]; then CAC+=("$d"); else echo "BỎ QUA $d: không có trên node này"; fi
done
echo "gói: &#36;{CAC[*]}"
tar czf - -C /etc/kubernetes "&#36;{CAC[@]}" &#92;
  | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass "file:$PASS_FILE" -out "$OUT_DIR/pki-$NOW.tar.gz.enc"
( cd "$OUT_DIR" &amp;&amp; sha256sum "pki-$NOW.tar.gz.enc" &gt; "pki-$NOW.tar.gz.enc.sha256" )
# dấu vân tay CA: ghi vào runbook để so sau khi khôi phục
openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256
echo "XONG pki-$NOW — nhớ đưa $OUT_DIR/pki-$NOW.* ra ngoài cụm"</code></pre>
<pre><code class="language-bash"># --- T-1: chuẩn bị (trên cp1, rồi trên máy host của bạn) ---
sudo sh -c 'umask 077; [ -e /root/.pki-backup.pass ] || openssl rand -base64 32 &gt; /root/.pki-backup.pass'
sudo ./sao-luu-pki.sh                              # bản sao pki, mã hoá
sudo systemctl start etcd-snapshot.service         # snapshot etcd (đã dựng ở bài 4.2)
# kéo CẢ HAI ra khỏi cp1, kiểm checksum (Linux: sha256sum; macOS: shasum -a 256)
mkdir -p ~/kho-ngoai
ssh cp1 'sudo sh -c "cd /var/backups; tar cf - pki/pki-*.enc* etcd/etcd-*.enc*"' | tar xf - -C ~/kho-ngoai --strip-components=1
mkdir -p ~/etcd-keys; chmod 700 ~/etcd-keys
ssh cp1 sudo cat /root/.etcd-backup.pass &gt; ~/etcd-keys/etcd.pass; ssh cp1 sudo cat /root/.pki-backup.pass &gt; ~/etcd-keys/pki.pass; chmod 600 ~/etcd-keys/*.pass
(cd ~/kho-ngoai &amp;&amp; sha256sum -c *.sha256)
# tệp cấu hình kubeadm cũng phải nằm ngoài cp1 (Git, bài 2.4); sao-luu-pki.sh đã gói cả encryption config + audit policy
source ./moc.sh; moc snapshot-cuoi
# tạo một thứ SAU snapshot, để thấy nó biến mất sau khi khôi phục
kubectl create deployment sau-snapshot --image=nginx:1.27</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>sha256sum -c</code> in <code>OK</code> cho từng tệp trong <code>~/kho-ngoai</code>; <code>kubectl create deployment</code> báo đã tạo <code>sau-snapshot</code>. <strong>Đạt khi</strong> bạn tìm được ba thứ (snapshot, pki, kubeadm-config) trên máy khác ngoài cp1.</p></div>
<p><strong>Pha T0: phá.</strong> Làm trên cụm lab, chỉ sau khi chắc bản sao đã nằm ngoài. <code>kubeadm reset</code> xoá cấu hình và dữ liệu control plane của node đó nên dùng nó để mô phỏng "đĩa trống" — nhưng <strong>reset chưa phải VM trống</strong>. Chính lệnh này in cảnh báo (và trang <code>kubeadm reset</code> nói rõ) rằng nó <strong>không</strong> dọn <code>/etc/cni/net.d</code>, <strong>không</strong> dọn luật iptables/nftables/IPVS do kube-proxy tạo, và không xoá <code>$HOME/.kube</code>. Để lần dựng lại không dùng nhầm cấu hình CNI cũ (làm lệch kết quả RTO), script dưới dọn thêm <code>/etc/cni/net.d</code>, <code>/var/lib/cni</code> (trạng thái cấp IP của một số plugin CNI), luật iptables và <code>~/.kube</code>:</p>
<pre><code class="language-bash"># --- T0: phá (CHỈ trên cụm lab; chắc chắn ba bản sao đã nằm ngoài cp1) ---
moc su-co
# trên cp1: mô phỏng "đĩa hỏng" = mất sạch dữ liệu của control plane
sudo systemctl stop kubelet
sudo kubeadm reset -f
sudo rm -rf /var/lib/etcd /etc/kubernetes /var/lib/kubelet
# kubeadm reset KHÔNG dọn CNI và luật mạng — dọn tay, kẻo "VM trống" vẫn mang cấu hình cũ:
sudo rm -rf /etc/cni/net.d /var/lib/cni
sudo iptables -F; sudo iptables -t nat -F; sudo iptables -t mangle -F; sudo iptables -X   # nếu dùng IPVS: sudo ipvsadm --clear
rm -rf "$HOME/.kube"
# từ máy host của bạn: kubectl phải KHÔNG còn trả lời
kubectl get nodes
# trên w1: container vẫn chạy dù control plane đã mất
sudo crictl ps</code></pre>
<div class="callout danger"><p><strong>Nguy hiểm:</strong> lệnh này xoá dữ liệu trên <code>cp1</code>. Chỉ chạy trên máy ảo lab của bạn, không bao giờ trên cụm có dữ liệu thật. <strong>Cách đúng thực tế nhất là xoá hẳn VM và dựng VM mới cùng tên, cùng IP</strong> — khi đó không còn gì để dọn tay; dùng reset + dọn tay chỉ để tiết kiệm thời gian. Hai worker thì để nguyên: CNI cũ của chúng còn đó, đúng như một thảm hoạ thật (mục 5).</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl get nodes</code> treo rồi báo không kết nối được tới máy chủ API; <code>ls /etc/cni/net.d</code> trên <code>cp1</code> báo không có tệp; trên <code>w1</code>, <code>crictl ps</code> vẫn liệt kê các container đang chạy (đúng như mục 4). <strong>Đạt khi</strong> bạn thấy cả ba hiện tượng.</p></div>
<p><strong>Pha T1: dựng lại</strong> (hai terminal, một bấm mốc, một chạy script):</p>
<pre><code class="language-bash"># --- T0 + vài phút: dựng lại ---
moc phat-hien; moc quyet-dinh
# (VM cp1 mới đã có containerd + đúng phiên bản kubeadm/kubelet/kubectl + etcdutl — bài 2.1)
moc vm-moi
# kéo và giải mã bản sao (đặt mật khẩu ở nơi KHÁC thư mục bản sao — bài 4.2)
cd ~/kho-ngoai
sha256sum -c *.sha256
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:../etcd-keys/etcd.pass  -in "$(ls -1 etcd-*.db.gz.enc | tail -n 1)" | gunzip &gt; snap.db
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:../etcd-keys/pki.pass   -in "$(ls -1 pki-*.tar.gz.enc | tail -n 1)" -out pki.tar.gz
# đưa hai tệp, script, moc.sh và tệp cấu hình trong Git SANG cp1 mới (sửa đường dẫn theo chỗ bạn để)
scp snap.db pki.tar.gz cuu-cp1.sh moc.sh kubeadm-config.yaml cp1:
rm -f pki.tar.gz   # chứa ca.key dạng rõ; hết buổi diễn tập xoá cả bản trên cp1
moc sao-luu-ve
# Terminal thứ hai trên cp1 (ssh cp1; source ./moc.sh): tự bấm mốc khi etcd và apiserver lên
until [ -n "$(sudo crictl ps --name '^etcd$' -q)" ]; do sleep 2; done; moc etcd-len
until sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 2; done; moc api-len
# Terminal chính: ssh cp1 rồi chạy script cứu (nội dung ở trên)
./cuu-cp1.sh snap.db pki.tar.gz kubeadm-config.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> drill.log dần có các mốc etcd-len, api-len; nếu <code>kubeadm init</code> báo lỗi, ghi nguyên văn lỗi và cách bạn xử lý vào runbook. <strong>Đạt khi</strong> <code>/readyz</code> trả lời được.</p></div>
<p><strong>Pha T2: kiểm và đo:</strong></p>
<pre><code class="language-bash"># --- Kiểm sau khi dựng lại (trên cp1) ---
export KUBECONFIG=/etc/kubernetes/admin.conf
kubectl get nodes                      # chờ tới khi cả ba node Ready
moc nodes-ready
kubectl -n kube-system get pods
kubectl get secret -A -o json &gt;/dev/null &amp;&amp; echo SECRET-DOC-DUOC   # Secret mã hoá at-rest vẫn đọc được = encryption config đã về đúng chỗ
kubectl get deployment sau-snapshot    # phải báo NotFound: nó sinh ra SAU snapshot
sudo openssl x509 -in /etc/kubernetes/pki/ca.crt -noout -fingerprint -sha256   # so với runbook
kubectl diff -f manifests/ ; kubectl apply -f manifests/   # đưa lại thứ tạo sau snapshot
moc workload-ok
sudo systemctl start etcd-snapshot.service; moc snapshot-moi
# drill.log đang nằm ở HAI máy (máy host của bạn và cp1). Trên máy host, gộp theo thứ tự giờ rồi mới đo:
(cat ~/drill.log; ssh cp1 cat drill.log) | sort &gt; drill-gop.log
node chay/cka-4-5-dien-tap/04-do-rto.mjs "$PWD/drill-gop.log"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> cả ba node <code>Ready</code>; <code>SECRET-DOC-DUOC</code> được in (<code>kubectl get secret -A</code> đọc được); <code>kubectl get deployment sau-snapshot</code> báo <code>NotFound</code> (nó sinh ra sau snapshot — bài 4.3 mục 7); dấu vân tay CA trùng bản ghi trong runbook; <code>04-do-rto.mjs</code> in RTO của bạn. <strong>Đạt khi</strong> có một con số RTO thật từ máy bạn và ít nhất một chỗ bạn sửa lại runbook.</p></div>

<h3>11. Hỏng thế nào — sự cố thật và góc kẻ xấu</h3>
<p><strong>Sự cố thật:</strong> ngày 14/03/2023 (Pi-Day), Reddit gặp sự cố nghiêm trọng sau khi nâng cấp cụm Kubernetes từ 1.23 lên 1.24; nhãn <code>node-role.kubernetes.io/master</code> không còn như trước khiến cấu hình Calico của họ chọn nhầm. Bài học liên quan tới bài này: nâng cấp là lúc dễ cần tới khôi phục nhất — hãy chụp snapshot và chứng minh khôi phục được <em>trước</em> khi nâng cấp (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). Tôi chỉ nêu nguyên nhân ở mức này vì đã kiểm ở khoá kubernetes; chi tiết khác xin đọc trên danh mục k8s.af. Danh mục đó còn kể nhiều sự cố do chính các đội viết lại.</p>
<p><strong>Góc kẻ xấu:</strong> kẻ nào lấy được bản sao lưu của bạn lấy được <em>mọi thứ</em>: snapshot etcd chứa mọi Secret (mặc định không mã hoá khi lưu — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a> sẽ học kỹ cách bật mã hoá), còn bản sao pki chứa <code>ca.key</code> — thấy ở mục 2, ai có nó tự ký được thẻ quản trị. Tệp <code>EncryptionConfiguration</code> (trong gói pki + tệp phụ) chứa chính khoá giải mã Secret, nên đừng để snapshot và gói đó cùng mật khẩu: kẻ chỉ lấy được một trong hai vẫn chưa đọc được Secret. Phòng: mã hoá bản sao, tách mật khẩu khỏi bản sao, hạn chế ai đọc được kho sao lưu, và nhớ rằng bản sao lưu cũng là một "hệ thống cần bảo vệ".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — diễn tập thành công một lần rồi cất.</strong> Cụm đổi (nâng cấp, thêm node, gia hạn chứng chỉ), script và runbook cũ dần sai. Bản sao pki chụp trước khi gia hạn chứng chỉ vẫn cho CA đúng nhưng chứng chỉ lá trong đó có thể đã cũ — chụp lại pki sau mỗi lần gia hạn.</p></div>

<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ A (khoảng 8 phút).</strong> Trên cụm kubeadm một control plane, <code>kubectl</code> không trả lời (từ chối kết nối, hết giờ hoặc báo lỗi máy chủ — triệu chứng thật tuỳ trạng thái apiserver). Ai đó đã sửa manifest. Tìm nguyên nhân, sửa, và chờ tới khi <code>/readyz</code> trả lời. Gợi ý: so <code>--etcd-servers</code> của apiserver với <code>--listen-client-urls</code> của etcd. Chương trình đối chiếu tĩnh dưới đây đọc hai manifest mẫu (một sai, một đúng) bằng js-yaml — <strong>mô phỏng</strong>, không phải apiserver thật:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu tĩnh hai manifest
etcd lắng nghe: https://127.0.0.1:2379 , https://192.168.64.10:2379

kube-apiserver-sai.yaml: --etcd-servers=https://127.0.0.1:2397
  https://127.0.0.1:2397 → KHÔNG khớp địa chỉ nào etcd lắng nghe ⇒ apiserver sẽ không nối được etcd (kiểm: crictl logs của kube-apiserver)
  CA nói chuyện với etcd: khớp --trusted-ca-file của etcd

kube-apiserver-dung.yaml: --etcd-servers=https://127.0.0.1:2379
  https://127.0.0.1:2379 → khớp một địa chỉ etcd lắng nghe
  CA nói chuyện với etcd: khớp --trusted-ca-file của etcd</div>
<p>Lời giải bằng lệnh (kubelet theo dõi thư mục manifests nên tự tạo lại pod sau khi bạn lưu tệp):</p>
<pre><code class="language-bash"># Tác vụ A — lời giải
# ghi triệu chứng THẬT: apiserver còn lắng nghe không, check nào đỏ
curl -sk -m 5 'https://localhost:6443/readyz?verbose' | grep -E 'etcd|failed' || echo 'khong tra loi'
sudo crictl ps -a | grep -E 'etcd|kube-apiserver'
sudo crictl logs "$(sudo crictl ps -a --name kube-apiserver -q | head -n1)" 2&gt;&amp;1 | tail -n 5
sudo grep -n 'etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep -n 'listen-client-urls' /etc/kubernetes/manifests/etcd.yaml
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml     # sửa 2397 thành 2379
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 2; done; echo APISERVER-OK</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> dòng đầu của lời giải in kết quả <code>/readyz?verbose</code> (nếu apiserver còn lắng nghe, dòng check etcd sẽ đỏ); <code>crictl ps -a</code> cho biết container apiserver đang <code>Exited</code> hay vẫn <code>Running</code>; log của container apiserver nói không nối được etcd ở cổng sai; sau khi sửa tệp, một container apiserver mới xuất hiện và <code>APISERVER-OK</code> được in. <strong>Hãy tự ghi triệu chứng THẬT bạn thấy (refused, timeout hay 5xx; apiserver Exited hay Running) vào runbook</strong> — đề không đoán trước được, và triệu chứng không khớp mô tả là chuyện bình thường. <strong>Đạt khi</strong> <code>kubectl get nodes</code> chạy lại.</p></div>
<p><strong>Tác vụ B (khoảng 15 phút, cụm HA ba control plane — bài 2.5).</strong> <code>cp3</code> mất hẳn. Còn quorum (2/3). Đưa cụm về đủ ba thành viên mà <em>không</em> khôi phục snapshot:</p>
<pre><code class="language-bash"># Tác vụ B — lời giải (cụm HA ba control plane, cp3 hỏng hẳn; chạy trên cp1)
E="--endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
sudo etcdctl $E member list -w table                 # tìm ID của cp3
sudo etcdctl $E member remove &lt;ID-cua-cp3&gt;
kubectl delete node cp3
sudo kubeadm init phase upload-certs --upload-certs  # in certificate key mới
kubeadm token create --print-join-command            # ghép với --control-plane --certificate-key &lt;key&gt; rồi chạy trên cp3 MỚI</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>member list</code> có ba dòng, một thành viên không phản hồi; sau <code>member remove</code> còn hai; sau khi node mới join, <code>member list</code> lại có ba dòng <code>started</code>. <strong>Đạt khi</strong> ba thành viên khoẻ và ba node control plane <code>Ready</code>.</p></div>

<h3>13. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose, không có cụm, nên không có "control plane để mất". Nhưng bài tập tư duy y hệt: nếu <em>VPS đó mất sạch đĩa</em> thì dựng lại ra sao? Mã nguồn ở Git, ảnh ở registry (build ở máy nhà rồi đẩy lên), script <code>deploy-nha.sh</code> là một "runbook chạy được" — đó là phần cứu được. Hai thứ không nằm trong Git là <strong>bí mật ở <code>.env</code> trên VPS</strong> và <strong>dữ liệu PostgreSQL</strong>: hãy tự hỏi mỗi thứ có bản sao ngoài VPS không — chính câu hỏi "ba chân kiềng" ở mục 2, với tên khác. Bạn cũng đã đo được một con số MTTR sơ khai: sự cố ngày 18/08/2026 làm API trả 502 khoảng bảy phút — đó là "RTO của một lần cập nhật nhầm", và việc thêm chốt kiểm trước khi đẩy chính là kiểu cải tiến sau diễn tập. Bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">15.3 của khoá deploy-vps</a> đã dạy "bản sao lưu đã từng phục hồi" cho kiểu hạ tầng đó; ở đây cùng nguyên lý áp cho cụm.</p>
<p>Khi nào mới cần diễn tập kiểu này? Khi có một cụm tự quản trị mà người khác phụ thuộc vào. Một VPS + Compose + script đủ cho cuongthai.com; một công ty có nhiều đội dùng chung cụm tự host thì mất control plane là sự cố lớn, và diễn tập là việc bắt buộc.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, viễn thông, khách hàng doanh nghiệp của các công ty outsourcing như FPT Software): lịch diễn tập khôi phục định kỳ, có người chỉ huy (điều phối), người ghi chép giờ, người gõ lệnh; thường thông báo trước và có <em>change request</em> (phiếu xin thay đổi) vì diễn tập cũng làm hỏng thứ gì đó.</li>
<li>Tệp cấu hình kubeadm nằm trong Git, sao lưu etcd tự động ra ngoài cụm, cảnh báo chứng chỉ sắp hết hạn, quyền <code>cluster-admin</code> chỉ vài người và có lối vào khẩn cấp được ghi lại.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): nhà cung cấp lo control plane và bạn thường không truy cập được etcd, nên kịch bản "mất control plane" không còn là việc của bạn. Việc còn lại: manifest ứng dụng trong Git (dựng lại cụm mới và áp lại), sao lưu dữ liệu ứng dụng/volume, nâng cấp và add-on. Khoá <em>aws-devops-pro</em> sẽ học kỹ về EKS.</li>
<li><strong>Intern DevOps tuần đầu</strong> thường được giao: đọc runbook, chạy thử trên môi trường dev, báo chỗ lệnh không còn đúng. Sửa runbook cho đúng là một đóng góp thật, và là điểm cộng khi kể lại ở phỏng vấn.</li>
</ul>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Mất control plane thì ứng dụng đang chạy có chết không?"</strong> Mẫu: pod trên worker vẫn chạy vì kubelet và runtime giữ chúng, nhưng không thể thay đổi gì: không tạo pod mới, không lập lịch lại, kubectl không dùng được. Đào sâu: <em>"Vì sao không ai đánh dấu node NotReady?"</em> — bộ điều khiển node nằm trong controller-manager, cũng đã chết. Lỗi hay gặp: nói "cả cụm sập, ứng dụng cũng sập".</p>
<p><strong>Cấp 1–2 năm — "Anh/chị khôi phục control plane theo thứ tự nào?"</strong> Mẫu: etcd trước, rồi apiserver, rồi controller-manager/scheduler/node, rồi add-on và workload; mỗi tầng có cổng kiểm (endpoint health, <code>/readyz</code>, node Ready…). Đào sâu: <em>"Vì sao không sửa scheduler đầu tiên khi nó báo lỗi?"</em> — nó chỉ phàn nàn vì apiserver chưa lên. Lỗi hay gặp: quên bản sao PKI nên phải join lại mọi worker.</p>
<p><strong>Cấp 2–3 năm — "RTO và RPO của anh/chị là bao nhiêu và đo bằng cách nào?"</strong> Mẫu: RPO bằng tuổi bản sao lưu cuối (phụ thuộc lịch chụp), RTO đo từ nhật ký mốc của buổi diễn tập, chia theo giai đoạn để biết cổ chai. Đào sâu: <em>"Giai đoạn nào thường dài nhất, làm sao rút ngắn?"</em> — thường phát hiện và kiểm lại workload; cải thiện bằng cảnh báo và workload trong Git. Lỗi hay gặp: nói số mà chưa từng đo.</p>
<p><strong>Cấp 3+ năm — "Cụm HA ba control plane mất hai node, anh/chị làm gì?"</strong> Mẫu: mất quorum (còn 1/3, cần ⌊3/2⌋+1 = 2) nên không ghi được; khôi phục từ snapshot cho cụm nhiều thành viên (bài 4.3), kiểm lại tài nguyên tạo sau snapshot. Đào sâu: <em>"Vì sao thêm thành viên thứ tư không giúp?"</em> — số chẵn không tăng khả năng chịu lỗi. Lỗi hay gặp: cố sửa từng node thay vì dừng ghi và khôi phục có kế hoạch. Phần lý thuyết Raft sâu hơn sẽ học kỹ ở khoá <a href="/courses/distributed-systems">distributed-systems</a>.</p>

<h3>16. Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li>Bài tiếp theo của chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-6-lab">4.6 — Lab chương 4 và Mốc dự án 4</a> (sao lưu etcd theo lịch + một lần khôi phục thật).</li>
<li>Chứng chỉ hết hạn là nguyên nhân "tự nhiên chết": <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Gỡ lỗi control plane bằng crictl: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>. Ngày diễn tập cuối khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>.</li>
<li>Viết báo cáo sau sự cố: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">dbg-11-3 Postmortem nhỏ</a>; khoá incident-response sẽ học kỹ về diễn tập và trực sự cố.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-4-5-dien-tap/01-danh-gia-sao-luu.mjs sao-luu-tot.yaml</code> rồi so với <code>sao-luu-thieu-tep-phu.yaml</code>, và sửa <code>sao-luu-thieu-pki.yaml</code> thành kho của <em>cụm bạn</em> (chỉ ghi thứ bạn thật sự có và nằm ở đâu).</li>
<li>Đọc kết quả và liệt kê thứ nào của bạn đang "không có bản sao" hoặc "cất cùng node".</li>
<li>Chép <code>nhat-ky-mau.log</code> thành <code>drill-cua-toi.log</code>, đặt giờ giả định của bạn, chạy <code>04-do-rto.mjs</code> và xem giai đoạn dài nhất.</li>
<li>Chạy <code>05-lint-runbook.mjs</code> trên <code>runbook-tot.yaml</code>, rồi cố ý xoá trường <code>dat</code> của một bước để xem lỗi.</li>
</ol><p><strong>Đạt khi:</strong> bạn nêu được tên một thứ chưa có bản sao ngoài node, và <code>05-lint-runbook.mjs</code> in đúng lỗi bạn vừa tạo.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Các bước có lệnh, tiêu chí đạt và thời gian tối đa, dùng được lúc đang rối.</span></div>
<div class="kv"><span class="k">RTO (thời gian khôi phục mục tiêu)</span><span class="v">Thời gian tối đa chấp nhận được từ lúc sự cố tới lúc chạy lại.</span></div>
<div class="kv"><span class="k">RPO (điểm khôi phục mục tiêu)</span><span class="v">Lượng dữ liệu gần nhất chấp nhận mất, tính bằng tuổi bản sao.</span></div>
<div class="kv"><span class="k">MTTD (thời gian phát hiện trung bình)</span><span class="v">Từ lúc hỏng tới lúc có người biết.</span></div>
<div class="kv"><span class="k">Fingerprint (dấu vân tay chứng chỉ)</span><span class="v">Mã băm nhận dạng một chứng chỉ; dùng để chắc CA sau khôi phục là CA cũ.</span></div>
<div class="kv"><span class="k">Quorum (đa số tối thiểu)</span><span class="v">⌊n/2⌋+1 thành viên etcd phải sống để cụm ghi được.</span></div>
<div class="kv"><span class="k">Static pod (pod tĩnh)</span><span class="v">Pod do kubelet tự chạy từ tệp manifest, không qua lễ tân apiserver.</span></div>
<div class="kv"><span class="k">Game day (ngày diễn tập sự cố)</span><span class="v">Buổi cố ý phá hệ thống có kế hoạch để kiểm khả năng phục hồi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Snapshot chỉ cứu một trong năm thứ trên đĩa control plane; còn cần bản sao pki kèm tệp phụ (encryption config, audit policy) và tệp cấu hình kubeadm trong Git — và tất cả phải nằm ngoài node.</li>
<li>Mất control plane làm cụm "không sửa được" chứ chưa chắc "không phục vụ được": pod trên worker vẫn chạy.</li>
<li>Cứu theo chuỗi phụ thuộc: kubelet → etcd → apiserver → controller-manager/scheduler/node → add-on → workload, mỗi tầng có cổng kiểm.</li>
<li>Khôi phục snapshot là vũ khí cuối; mất một control plane trong cụm HA chỉ cần gỡ thành viên và join node mới.</li>
<li>RTO/RPO phải đo từ buổi diễn tập có đồng hồ, chia theo giai đoạn; con số chưa từng đo là con số bịa.</li>
<li>Runbook tốt có lệnh, tiêu chí đạt, thời gian tối đa, người phụ trách và ngày diễn tập cuối — và được sửa sau mỗi lần diễn tập.</li>
</ul>

<h3>📌 Nguồn đọc thêm</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức về sao lưu/khôi phục etcd: thứ tự dừng apiserver → khôi phục → khởi động lại.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Khôi phục cụm etcd nhiều thành viên từ snapshot; cờ định danh thành viên.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">kubeadm init — tham chiếu</span><span class="lc-sub">Các phase của kubeadm init, cờ --ignore-preflight-errors và --cert-dir; đọc để biết điều trang KHÔNG nói.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available clusters with kubeadm</span><span class="lc-sub">Thêm control plane node bằng --control-plane và --certificate-key (hết hạn sau hai giờ), cơ sở của tác vụ B.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách CA và tệp trong /etc/kubernetes/pki — những thứ bản sao pki phải chứa.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại (có vụ Reddit Pi-Day 2023).</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — 🧪 Lab 4: The etcd backup and restore drill + 🛠 Project milestone 4|||4.6 — 🧪 Lab 4: Diễn tập sao lưu và khôi phục etcd + 🛠 Mốc dự án 4",
      slug: "cka-4-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 4: chạy bộ kiểm chéo 14 phép trên hồ sơ sao lưu–khôi phục etcd của cụm LabFlow, tìm 14 lỗi trong bản hỏng, chạy sổ tay khôi phục qua máy trạng thái, để kubectl thật sinh canary chứng minh khôi phục, đọc hạn chứng chỉ của bản sao pki bằng openssl, rồi làm Mốc dự án 4: sao lưu etcd theo lịch ra ngoài node và một lần khôi phục thật có đo RTO trên ba máy ảo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Lab + Project milestone 4</span>
<h2>The etcd backup and restore drill for the LabFlow cluster: cross-check the dossier, run the runbook on a simulated machine, then take scheduled snapshots and restore for real on three virtual machines — Project milestone 4</h2>
<p class="lead">The five lessons of chapter 4 taught the pieces: reading etcd (4.1), taking snapshots (4.2), restoring (4.3), looking after it (4.4), drilling the loss of a control plane (4.5). This lab joins them into ONE working session: you run a 14-check cross-checker on a backup-and-restore dossier kept in Git, find 14 faults in a broken copy, push a restore runbook through a state machine, let a real kubectl generate the "canary" objects that prove a restore, read the expiry dates of a pki copy with openssl — and then do it for real on three virtual machines: scheduled snapshots, getting the copy off the node, a "delete by mistake", a restore and a stopwatch. That is Project milestone 4 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-4-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-4-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 4: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">lesson 4.1</a> (the three certificate flags of etcdctl, reading paths from the static pod manifest), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a> (consistent snapshots, checking with snapshot status, encrypting and storing off the node, frequency from the RPO), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a> (stop the apiserver first; etcdutl snapshot restore into a NEW directory; change the hostPath of etcd-data; objects created after the snapshot vanish), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">lesson 4.4</a> (quota, compaction, defrag, fsync) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">lesson 4.5</a> (pki and extra files live OUTSIDE the snapshot; RTO/RPO; a runbook written from a drill). This lesson does NOT teach them again: it uses all five at once, and each check names the lesson it belongs to — if you stumble, go back to exactly that lesson. The Raft mechanism behind quorum is taught in depth in the <a href="/courses/distributed-systems">distributed-systems</a> course; creating and deleting virtual machines from code is in <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</p></div>

<h3>1. The brief: the ticket for the drill</h3>
<p><strong>Illustrative scenario (not a real event):</strong> a mentor on a customer project that self-hosts Kubernetes hands a DevOps intern a ticket: "The team's lab cluster has one etcd backup, sitting on the control plane node itself, and nobody has ever restored it. I don't accept 'I took a snapshot'. Hand in two things: a backup-and-restore dossier in Git that passes a cross-check, and evidence of ONE real restore — the canaries show correctly, three nodes are Ready, and the restore time is measured with a clock." This is the kind of work a first week really holds: done on a draft cluster, reviewed by someone, and evidence is worth more than a promise.</p>
<p>Analogy: in our building, the snapshot is a photocopy of the master ledger. This lab is a fire drill with a stopwatch — only when the whole building really walks out do you learn whether the photocopy is readable and whether the emergency door is locked.</p>
<p>You do six steps; each step revises a part of chapter 4:</p>
<table><thead><tr><th>Lesson</th><th>What you learned</th><th>Check / program in this lab</th></tr></thead><tbody>
<tr><td>4.1</td><td>three certificate flags + endpoints</td><td>01 R01</td></tr>
<tr><td>4.2</td><td>encryption, off-node storage, RPO, rotation</td><td>01 R01, R05–R08; steps G1–G2</td></tr>
<tr><td>4.3</td><td>etcdutl, NEW directory, stop apiserver, change hostPath, kubeadm-config</td><td>01 R02–R04; 02 (the whole runbook); 03 canary; step G3</td></tr>
<tr><td>4.4</td><td>quota ≤ 8 GiB, fsync p99, odd number of members</td><td>01 R10–R12</td></tr>
<tr><td>4.5</td><td>pki + extra files outside the snapshot, RTO, regular drills</td><td>01 R09, R13, R14; 04 pki; step G4</td></tr>
</tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the good dossier</span><span class="lz-d">01 runs on tot/: 14 checks, 0 faults</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the faults in the broken one</span><span class="lz-d">01 on hong/: 14 faults — you write the symptom and the fix</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run the runbooks</span><span class="lz-d">02: a state machine runs six wrong runbooks and one right one</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Canary + pki</span><span class="lz-d">03 real kubectl generates the canaries; 04 real openssl reads pki-copy expiry</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Do it for real</span><span class="lz-d">three VMs: timer → canary → snapshot → off the node → delete by mistake → restore → stopwatch</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Measure, grade, submit</span><span class="lz-d">05 grades the dossier you measured; tag moc-4</span></div></div>
<p><strong>Requirements to run the code:</strong> Node 22 or newer, the js-yaml package (<code>npm install js-yaml@4</code> in your working folder), kubectl on the PATH (only the client is needed — program 03 points KUBECONFIG at an empty file so it never touches a cluster) and openssl. The code lives under <code>chay/cka-4-6-lab/…</code> of the lesson repository; keep the same layout on your machine. The output printed here ran on the authoring machine (macOS arm64, Node 26.8.1, kubectl v1.34.1 client only, openssl 4.1.0, on 10/12/2026) — your versions and dates will differ, the shape will be the same. Section 8 runs on your three virtual machines (cp1, w1, w2 — see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>) with the cluster built in lesson 2.6 and the backup timer of lesson 4.2.</p>
<p><strong>Three kinds of content in this lesson — do not mix them up:</strong> (1) <em>really run on the authoring machine</em>: client-only kubectl generating manifests, openssl creating certificates and reading expiry, js-yaml reading files back — these have an "output" block; (2) <em>simulations</em>: 01, 02, 05, 06 run in Node, and their first line always says they are a simulation or a static check — they are NOT etcd, kubeadm or kubectl; (3) <em>commands for you to type on three virtual machines</em> in section 8 — the authoring machine has no cluster, so there is no output, only a description of what you should see and the Done-when criterion.</p>
<h3>✅ Required</h3>
<ol><li>Save <code>01-kiem-ho-so.mjs</code> and the folders <code>tot/</code>, <code>hong/</code>. Write in the README (3–4 lines): what each check R01–R14 protects, which lesson of chapter 4 it belongs to, and whether it is a rule of the etcd/Kubernetes documentation or a team convention.</li>
<li>Run 01 on <code>hong/</code>: for EACH ✗ line, write one sentence "the symptom I would see on the cluster" and one sentence "where I fix it". Only then compare with the solution at the end.</li>
<li>Run 02 on the six runbooks <code>so-tay/a…f</code>: name the root cause of each wrong one, then write your own cluster's runbook (<code>so-tay/cua-toi.yaml</code>) so that it runs to a pass.</li>
<li>Run 03 and 04; recompute one row of the 04 table by hand with the issue date of your own certificates.</li>
<li>Do it for real on three virtual machines (section 8): timer → canary → snapshot → off the node → delete by mistake → restore → stopwatch, and record every measurement in <code>ho-so-moc4.yaml</code>.</li>
<li>Do the two CKA-style tasks of section 10 within the suggested time.</li></ol>

<h3>2. What the backup-and-restore dossier is, and why cross-check it</h3>
<p>The dossier is three files side by side in Git: <code>cum.yaml</code> (a snapshot of the cluster's etcd: members, data directory, quota, fsync latency, <code>etcd.local.dataDir</code> in kubeadm-config), <code>sao-luu.yaml</code> (the snapshot command, schedule, where copies are kept, encryption, extra bundle, last drill) and <code>khoi-phuc.yaml</code> (the step-by-step runbook). Each file can be "valid" alone and still be broken together: the runbook restores into a new directory but kubeadm-config still names the old one — the next upgrade makes kubeadm regenerate the manifest and puts etcd back on the old data; the schedule is every 30 minutes and the RPO target is 60, which sounds comfortable, but the run itself takes a few more minutes and the margin is gone. <strong>Cross-checking</strong> means laying the sheets side by side and asking "do the places where they meet agree?". Analogy: an accountant does not only check each ledger; they reconcile the cash book against the bank statement.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Roof: regular drills</span><span class="lz-v">until you have restored once, everything below is hope (R13, R14; lesson 4.5)</span></div><div class="lz-layer"><span class="lz-k">Leg 1: the etcd snapshot</span><span class="lz-v">taken on a schedule, checked, encrypted, stored OFF the node (R01, R05–R08; lesson 4.2)</span></div><div class="lz-layer"><span class="lz-k">Leg 2: pki + extra files</span><span class="lz-v">CA, EncryptionConfiguration, audit policy — not in the snapshot (R09; lesson 4.5)</span></div><div class="lz-layer"><span class="lz-k">Leg 3: configuration in Git</span><span class="lz-v">kubeadm-config, application manifests — rebuild everything else (R04, R09)</span></div><div class="lz-layer"><span class="lz-k">Floor: a healthy etcd</span><span class="lz-v">quota, fsync, an odd number of members (R10–R12; lesson 4.4)</span></div></div>
<p>The words "team convention" are easily mistaken for "rule". Of the 14 checks, most follow the etcd or Kubernetes documentation you read in chapter 4 (three certificate flags, etcdutl instead of etcdctl for restore/status, stop the apiserver first, a new directory, a suggested maximum quota of 8 GiB, fsync p99 from the etcd FAQ). Two checks are the LabFlow team's <em>own conventions</em>, labelled as such in the output: keep the oldest copy at least 24 hours (R08) and drill within 90 days (R13). Another team may choose other numbers — what never changes is that there must BE a number and someone who checks it.</p>

<h3>3. Starter code 1 — 01-kiem-ho-so.mjs: fourteen cross-checks</h3>
<p>The program reads the three files with js-yaml and runs 14 checks, each printing <code>✓</code> or <code>✗ … ← reason</code>. Below is an <strong>excerpt</strong> — run the full file, do not try to retype it: the first lines load the three files with js-yaml (<code>cum</code>, <code>sl</code>, <code>kp</code>), then come the flag-splitting helper <code>co</code>, the results list <code>R</code> and two typical checks — R01 (three certificate flags, lessons 4.1/4.2) and R04 (three places naming the same new directory, lesson 4.3); the other twelve follow the same mould in the file that comes with the lesson. This is a <strong>static check</strong>: it only reads text and never runs etcd or kubeadm.</p>
<pre><code class="language-javascript">const dir = process.argv[2];
if (!dir) { console.error('cách dùng: node 01-kiem-ho-so.mjs &lt;thư-mục-hồ-sơ&gt;'); process.exit(2); }
const doc = (t) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{dir}/&#36;{t}.yaml&#96;, 'utf8'));
const cum = doc('cum'), sl = doc('sao-luu'), kp = doc('khoi-phuc');

const tach = (s) =&gt; s.trim().split(/&#92;s+/);
function co(lenh, ten) { // returns the value of flag --ten (as --ten=value or --ten value), or undefined
  const t = tach(lenh);
  for (let i = 0; i &lt; t.length; i++) {
    if (t[i].startsWith(&#96;--&#36;{ten}=&#96;)) return t[i].slice(ten.length + 3);
    if (t[i] === &#96;--&#36;{ten}&#96;) return t[i + 1];
  }
}
const lenhCuaBuoc = (re) =&gt; kp.buoc.map((b) =&gt; b.lenh.replace(/&#92;s+/g, ' ')).find((l) =&gt; re.test(l));
const restore = lenhCuaBuoc(/snapshot restore/);
const GIB = 1024 ** 3;
const ngay = (s) =&gt; Math.round((new Date(String(cum.ngayHienTai)) - new Date(String(s))) / 86400000);

const R = []; // {id, bai, ten, loi?}
const kiem = (id, bai, ten, loi) =&gt; R.push({ id, bai, ten, loi });

// R01 — the three certificate flags + endpoints (4.1, 4.2)
{ const l = sl.snapshotSave.lenh; const thieu = ['endpoints', 'cacert', 'cert', 'key'].filter((c) =&gt; !co(l, c));
  kiem('R01', '4.1/4.2', 'snapshot save có đủ --endpoints --cacert --cert --key', thieu.length ? &#96;thiếu --&#36;{thieu.join(', --')}&#96; : null); }
…
// R04 — three places must name the same NEW directory: --data-dir at restore, hostPath after the edit, etcd.local.dataDir in kubeadm-config (4.3)
{ const dd = co(restore, 'data-dir'); const sed = lenhCuaBuoc(/sed -i .*etcd&#92;.yaml/) ?? '';
  const hp = (sed.match(/s#path: [^#]*#path: ([^#]+)#/) ?? [])[1];
  const kb = cum.kubeadmConfig.etcdLocalDataDir; let loi = null;
  if (dd === cum.etcd.dataDir) loi = &#96;--data-dir &#36;{dd} trùng thư mục đang dùng — bài 4.3 dặn khôi phục sang tên MỚI&#96;;
  else if (hp !== dd) loi = &#96;hostPath sau khi sửa (&#36;{hp ?? 'không có'}) khác --data-dir lúc restore (&#36;{dd})&#96;;
  else if (kb !== dd) loi = &#96;etcd.local.dataDir trong kubeadm-config (&#36;{kb}) khác &#36;{dd} — lần kubeadm sinh lại manifest sẽ đưa đường dẫn về chỗ cũ&#96;;
  kiem('R04', '4.3', 'restore, hostPath và kubeadm-config cùng một thư mục MỚI', loi); }</code></pre>
<p>The good dossier of the LabFlow cluster is in <code>tot/</code>; here is <code>tot/sao-luu.yaml</code> — the source of R01 and R05–R09:</p>
<pre><code class="language-yaml"># sao-luu.yaml — LabFlow's etcd backup policy (lessons 4.2 and 4.5)
snapshotSave:
  lenh: &gt;-
    etcdctl --endpoints=https://127.0.0.1:2379
    --cacert=/etc/kubernetes/pki/etcd/ca.crt
    --cert=/etc/kubernetes/pki/etcd/server.crt
    --key=/etc/kubernetes/pki/etcd/server.key
    snapshot save /var/backups/etcd/.work/etcd-NOW.db
lich:
  chuKyPhut: 30
  thoiGianChayToiDaPhut: 3
  rpoMucTieuPhut: 60
giu:
  soBanTrenNode: 48
noiCat:
  - { kieu: tren-node, duongDan: /var/backups/etcd }
  - { kieu: ngoai-node, dich: "backup@may-sao-luu:/srv/labflow-etcd" }   # the sample dossier's imaginary backup machine
maHoa:
  truocKhiRoiNode: true
  khoaCoBanSaoNgoaiNode: true   # the passphrase on cp1 is only the WORKING copy for the script; a COPY of the key exists off the node (secret manager / backup host)
goiPhu:                          # things the snapshot does NOT contain (lesson 4.5)
  pki: true
  tepPhu: true                   # EncryptionConfiguration, audit policy
  kubeadmConfigTrongGit: true
dienTap:
  lanCuoi: 2026-11-28
  rtoMucTieuPhut: 90
  rtoDoDuocPhut: 82              # sample figure of the sample dossier (lesson 4.5 used a sample log of the same kind)</code></pre>
<p>Note the field <code>khoaCoBanSaoNgoaiNode</code> (R06). The passphrase file <code>/root/.etcd-backup.pass</code> on cp1 is only the <em>working</em> copy for the encryption script — anyone with root on cp1 can still read every copy kept on the node. Only a <strong>copy of the key held off the node</strong> (a secret manager, or the backup host) means anything for the off-node copies: if cp1 is lost you can still decrypt. So R06 asks "is there an off-node copy of the key?", not "where does the key live?".</p>
<p>Run on the good dossier (figures in <code>tot/cum.yaml</code> such as dbSizeBytes are example values of the sample dossier, not measurements from a real cluster):</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/01-kiem-ho-so.mjs chay/cka-4-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd/kubeadm thật) — kiểm chéo hồ sơ: tot/ (3 tệp: cum, sao-luu, khoi-phuc)
✓ R01 [4.1/4.2] snapshot save có đủ --endpoints --cacert --cert --key
✓ R02 [4.3] restore/status dùng etcdutl (etcdctl bị đánh dấu deprecated)
✓ R03 [4.3] restore có --name/--initial-cluster/--initial-advertise-peer-urls khớp thành viên
✓ R04 [4.3] restore, hostPath và kubeadm-config cùng một thư mục MỚI
✓ R05 [4.2/4.5] có ít nhất một nơi cất NGOÀI node
✓ R06 [4.2] bản sao mã hoá trước khi rời node; có BẢN SAO khoá ngoài node
✓ R07 [4.2] chu kỳ + thời gian chạy ≤ RPO mục tiêu
✓ R08 [quy ước đội] bản cũ nhất còn giữ ≥ 24 giờ tuổi
✓ R09 [4.5] ngoài snapshot còn có pki, tệp phụ và kubeadm-config trong Git
✓ R10 [4.4] quota ≤ 8 GiB và db ≤ nửa quota
✓ R11 [1.3/2.5] số thành viên etcd là số lẻ
✓ R12 [4.4] fsync WAL p99 ≤ 10 ms
✓ R13 [quy ước đội] đã diễn tập khôi phục trong 90 ngày qua
✓ R14 [4.5] RTO đo được ≤ RTO mục tiêu
→ 0 lỗi / 14 phép kiểm</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the static check is green", so you believe the restore works.</strong> 14 ticks only prove that the sheets agree with each other. They do not prove the snapshot file is readable, that the disk has room, or that the decryption passphrase still exists somewhere. cuongthai.com itself had 18/08/2026: build green, push green, swap green, yet the backend restarted forever and the API was down with 502 for about seven minutes — the lesson "a green build does not mean the image runs". Backups are the same: <em>snapshot status printing a table</em> does not mean <em>restoring from it gives a running cluster</em>. The only evidence is a real restore — section 8 does exactly that.</p></div>

<h3>4. Exercise: read the fourteen faults of the hong/ dossier</h3>
<p>The folder <code>hong/</code> is a copy of <code>tot/</code> with 14 places broken, each check hit by exactly one fault. Run 01 and read each ✗ line the way a doctor reads an X-ray. (The program's exit code is 1 when there are faults — you will see it in the shell; it is not a bug.)</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/01-kiem-ho-so.mjs chay/cka-4-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd/kubeadm thật) — kiểm chéo hồ sơ: hong/ (3 tệp: cum, sao-luu, khoi-phuc)
✗ R01 [4.1/4.2] snapshot save có đủ --endpoints --cacert --cert --key ← thiếu --key
✗ R02 [4.3] restore/status dùng etcdutl (etcdctl bị đánh dấu deprecated) ← bước 1, bước 4 dùng etcdctl
✗ R03 [4.3] restore có --name/--initial-cluster/--initial-advertise-peer-urls khớp thành viên ← thiếu --initial-cluster, --initial-advertise-peer-urls
✗ R04 [4.3] restore, hostPath và kubeadm-config cùng một thư mục MỚI ← --data-dir /var/lib/etcd trùng thư mục đang dùng — bài 4.3 dặn khôi phục sang tên MỚI
✗ R05 [4.2/4.5] có ít nhất một nơi cất NGOÀI node ← mọi bản sao nằm trên node — đĩa hỏng là mất cả bản sao
✗ R06 [4.2] bản sao mã hoá trước khi rời node; có BẢN SAO khoá ngoài node ← bản sao rời node ở dạng chưa mã hoá — snapshot chứa mọi Secret của cụm
✗ R07 [4.2] chu kỳ + thời gian chạy ≤ RPO mục tiêu ← tệ nhất mất 65 phút dữ liệu (&gt; 60)
✗ R08 [quy ước đội] bản cũ nhất còn giữ ≥ 24 giờ tuổi ← chỉ giữ 3 giờ gần nhất — xoá nhầm lúc chiều thứ sáu sẽ lộ ra khi bản sao đã bị xoay vòng
✗ R09 [4.5] ngoài snapshot còn có pki, tệp phụ và kubeadm-config trong Git ← thiếu: tệp phụ (EncryptionConfiguration, audit policy)
✗ R10 [4.4] quota ≤ 8 GiB và db ≤ nửa quota ← quota 10 GiB vượt mức 8 GiB mà tài liệu etcd gợi ý làm tối đa
✗ R11 [1.3/2.5] số thành viên etcd là số lẻ ← 2 thành viên: quorum 2, chịu mất 0 — y như 1 thành viên, mà có thêm một máy có thể hỏng
✗ R12 [4.4] fsync WAL p99 ≤ 10 ms ← p99 = 18 ms — đĩa chậm hơn mức etcd khuyến nghị
✗ R13 [quy ước đội] đã diễn tập khôi phục trong 90 ngày qua ← lần cuối cách đây 162 ngày
✗ R14 [4.5] RTO đo được ≤ RTO mục tiêu ← đo 115 phút &gt; mục tiêu 90
→ 14 lỗi / 14 phép kiểm</div>
<p>For EACH ✗ line, answer two questions in your own words before you compare with the solution: <em>"if I trusted this dossier, what would happen on the cluster?"</em> and <em>"which file and which field do I fix?"</em>. Example R06: if the snapshot leaves the node unencrypted, anyone who gets the file has every Secret of the cluster (tokens, database passwords) — because a snapshot is a photograph of the whole ledger. As for the key: the passphrase file on cp1 is only a working copy; only an <em>off-node copy of the key</em> rescues the off-node backups when cp1 is lost.</p>

<h3>5. Starter code 2 — 02-so-tay-khoi-phuc.mjs: a restore runbook is a state machine</h3>
<p>A correct dossier is not enough: the order of steps and the consequence of each one is where people break things at 3 a.m. Program 02 reads a runbook (the same format as <code>khoi-phuc.yaml</code>), recognises each command with a regular expression and updates a <strong>state model</strong> of the control plane node: is the apiserver running or stopped; where does the <code>hostPath</code> of the <code>etcd-data</code> volume point; which directory holds restored data; does <code>--data-dir</code> inside the container match the <code>mountPath</code>. At the end it answers the one question that matters: <em>which data will etcd read, and do the canaries show correctly?</em></p>
<p>The model keeps the rules you read in lesson 4.3 from the <a href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">Operating etcd clusters for Kubernetes</a> page (stop the apiserver first, restore into a new directory, change the <code>hostPath</code> of <code>etcd-data</code>) and the fact that the kubeadm manifest uses <code>DirectoryOrCreate</code> (a hostPath volume type: if the directory does not exist, the kubelet creates an empty one). It IGNORES: multiple members, quorum, running time, controller caches, and the real behaviour of <code>etcdutl</code> on an existing directory. In the model, a step 4 that restores into the directory in use counts as NOT restoring; on a real machine <code>etcdutl snapshot restore</code> usually fails because <code>--data-dir</code> already exists (per the etcd documentation — check it yourself on your machine), while the new directory stays empty. The core:</p>
<pre><code class="language-javascript">  const S = { api: 'chay', hostPath: '/var/lib/etcd', flagDataDir: '/var/lib/etcd', mountPath: '/var/lib/etcd',
    thuMuc: { '/var/lib/etcd': 'cu' }, snapKiem: false, daChoEtcd: true, manifestEtcdDoi: false, khongTinCay: false, daKiemCuoi: false };
  const out = [];
  const ghi = (id, tt, msg) =&gt; out.push(&#96; &#36;{String(id).padStart(2)}. &#36;{tt.padEnd(5)} &#36;{msg}&#96;);
…
    else if ((m = l.match(/etcdutl snapshot restore &#92;S+ .*--data-dir (&#92;S+)/))) {
      const D = m[1]; const v = [];
      if (S.api !== 'dung') { S.khongTinCay = true; v.push(&#96;apiserver ĐANG &#36;{S.api === 'chay' ? 'CHẠY' : 'dừng dở (chưa chờ container biến mất)'} lúc khôi phục — trang Operating etcd clusters: có API server đang chạy thì đừng khôi phục&#96;); }
      if (!S.snapKiem) v.push('chưa kiểm snapshot trước khi đụng cụm — tệp hỏng sẽ lộ ra khi apiserver đã dừng');
      if (S.thuMuc[D]) { v.push(&#96;&#36;{D} đã có dữ liệu — bài 4.3 dặn khôi phục sang thư mục MỚI; trong MÔ HÌNH bước này bị coi là KHÔNG khôi phục; trên máy thật etcdutl thường báo lỗi vì thư mục đã tồn tại (hãy tự kiểm)&#96;); }
      else S.thuMuc[D] = 'khoi-phuc';
      ghi(b.id, v.length ? (S.khongTinCay || S.thuMuc[D] === 'cu' ? 'LỖI' : 'CẢNH') : 'ok', v.length ? v.join(' | ') : &#96;khôi phục snapshot vào &#36;{D} (thư mục mới)&#96;);
    }</code></pre>
<p>The command runs the right runbook and six wrong ones (a: the apiserver is not stopped; b: the hostPath is forgotten; c: the <code>--data-dir</code> flag is edited and the volume forgotten; d, e, f are left for the solution section). The output below is the first four blocks of the seven.</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/02-so-tay-khoi-phuc.mjs chay/cka-4-6-lab/so-tay/tot.yaml chay/cka-4-6-lab/so-tay/[a-f]*.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubelet/etcd thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/ (mục Restoring); BỎ QUA: nhiều thành viên, quorum, thời gian, cache của controller.
== tot.yaml (RB-ETCD-01)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG → ĐẠT
== a-khong-dung-apiserver.yaml (RB-ETCD-A)
  1. ok    kiểm tệp snapshot bằng etcdutl
  4. LỖI   apiserver ĐANG CHẠY lúc khôi phục — trang Operating etcd clusters: có API server đang chạy thì đừng khôi phục
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG nhưng quá trình không đáng tin (apiserver chạy lúc khôi phục) → CHƯA ĐẠT
== b-quen-sua-hostpath.yaml (RB-ETCD-B)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd (dữ liệu cũ) → canary-truoc CÓ, canary-sau VẪN CÒN ⇒ etcd vẫn đọc dữ liệu cũ, khôi phục KHÔNG có tác dụng → CHƯA ĐẠT
== c-sua-co-data-dir-quen-volume.yaml (RB-ETCD-C)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  5. ok    đổi cờ --data-dir trong container thành /var/lib/etcd-khoi-phuc; hostPath của volume KHÔNG đổi
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: --data-dir /var/lib/etcd-khoi-phuc không có volume nào khớp ⇒ etcd lên ngay với dữ liệu RỖNG trong lớp ghi của container: canary-truoc cũng VẮNG, mọi đối tượng biến mất; thư mục khôi phục trên host bị bỏ không dùng → CHƯA ĐẠT</div>
<p>Reading the result: the correct runbook ends with "canary-truoc PRESENT, canary-sau ABSENT" — exactly what you want after a restore. Runbook a also seems to end on restored data, but the "untrustworthy" flag catches that the restore happened while the apiserver was still running. Runbook b <em>looks like a success</em> (every step ok, the apiserver comes back) yet etcd still reads the old directory — canary-sau is still there, meaning the restore had no effect. Runbook c is the most dangerous: <code>--data-dir</code> was changed to a path that no volume matches, so etcd comes up at once with EMPTY data in the container's own writable layer — canary-truoc is absent too, every object has vanished; the restored directory on the host (on disk) is left unused.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — every step is "ok" and the restore is still void.</strong> Runbook b has no failing command. The fault is in what you did <em>not</em> do. That is why a good runbook ends with an observable check (the canary), not with "the last command finished". It is also why the <code>moc</code> helper of lesson 4.5 should only record the <code>workload-ok</code> mark after the canaries are right.</p></div>

<h3>6. Starter code 3 — canaries: evidence that the restore really happened</h3>
<p>A canary (in old coal mines a bird was carried underground because it warned of danger before people felt it) is here two small objects created at two different times, so that one <code>kubectl get</code> after the restore tells you which moment in time the cluster is reading:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">T1</span><span class="lz-t">Create canary-truoc</span><span class="lz-d">kubectl apply -f canary-truoc.yaml (with the namespace khoi-phuc-thu)</span></div><div class="lz-step"><span class="lz-k">T2</span><span class="lz-t">Take the snapshot</span><span class="lz-d">canary-truoc is INSIDE the photograph</span></div><div class="lz-step"><span class="lz-k">T3</span><span class="lz-t">Create canary-sau</span><span class="lz-d">kubectl apply -f canary-sau.yaml — OUTSIDE the photograph</span></div><div class="lz-step"><span class="lz-k">T4</span><span class="lz-t">"Delete by mistake"</span><span class="lz-d">kubectl delete configmap canary-truoc — the incident of the drill</span></div><div class="lz-step"><span class="lz-k">T5</span><span class="lz-t">Restore</span><span class="lz-d">stop apiserver → etcdutl restore → change hostPath → bring the apiserver back</span></div><div class="lz-step"><span class="lz-k">T6</span><span class="lz-t">Read the canaries</span><span class="lz-d">canary-truoc REAPPEARS (deleted after the snapshot means it comes back), canary-sau VANISHES</span></div></div>
<p>Two points, two different proofs: canary-truoc <em>reappearing</em> proves the data was replaced by the photograph (it was deleted at T4, only a restore can bring it back); canary-sau <em>vanishing</em> proves the cluster went back to exactly the moment of the photograph and not to some other copy. Program 03 uses the real client-side kubectl (<code>--dry-run=client</code> means it only generates YAML on your own machine and never calls the API server; KUBECONFIG pointing at an empty file) to generate two YAML files, reads them back with js-yaml, then grades three sample evidence files in <code>bang-chung/</code> (each is the output of <code>kubectl get configmap -n khoi-phuc-thu -o name</code> after a restore):</p>
<pre><code class="language-javascript">const D = new URL('./', import.meta.url).pathname;
const env = { ...process.env, KUBECONFIG: D + 'tmp/kube-trong' };
const kc = (...a) =&gt; execFileSync('kubectl', [...a, '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });

const ns = kc('create', 'namespace', 'khoi-phuc-thu');
const truoc = kc('create', 'configmap', 'canary-truoc', '-n', 'khoi-phuc-thu', '--from-literal=moc=tao-truoc-snapshot');
const sau = kc('create', 'configmap', 'canary-sau', '-n', 'khoi-phuc-thu', '--from-literal=moc=tao-sau-snapshot');
fs.writeFileSync(D + 'canary-truoc.yaml', [ns, truoc].join('---&#92;n'));
fs.writeFileSync(D + 'canary-sau.yaml', sau);</code></pre>
<div class="out">== kubectl client sinh canary-truoc.yaml (namespace + canary-truoc) và canary-sau.yaml (--dry-run=client, không cần cụm)
# canary-truoc.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: khoi-phuc-thu
spec: {}
status: {}
---
apiVersion: v1
data:
  moc: tao-truoc-snapshot
kind: ConfigMap
metadata:
  name: canary-truoc
  namespace: khoi-phuc-thu
# canary-sau.yaml
apiVersion: v1
data:
  moc: tao-sau-snapshot
kind: ConfigMap
metadata:
  name: canary-sau
  namespace: khoi-phuc-thu
== js-yaml đọc lại chính hai tệp vừa ghi
  canary-truoc.yaml: Namespace/khoi-phuc-thu
  canary-truoc.yaml: ConfigMap/canary-truoc (namespace khoi-phuc-thu)
  canary-sau.yaml: ConfigMap/canary-sau (namespace khoi-phuc-thu)
== chấm bằng chứng sau khôi phục (MÔ PHỎNG quy tắc: đối tượng tạo SAU snapshot biến mất, TRƯỚC snapshot còn — bài 4.3 mục 7)
  sai-ca-hai.txt             3 dòng → CHƯA ĐẠT — canary-sau vẫn còn: etcd đang đọc dữ liệu CŨ (quên sửa hostPath? khôi phục chưa có hiệu lực?)
  sai-khong-con-gi.txt       1 dòng → CHƯA ĐẠT — cả hai đều vắng: snapshot chụp trước khi tạo canary-truoc, hoặc etcd đọc cụm rỗng (kiểm hostPath)
  tot.txt                    2 dòng → ĐẠT — canary-truoc còn, canary-sau vắng: cụm đang đọc dữ liệu khôi phục</div>
<p>Two details: (1) every namespace also holds a ConfigMap <code>kube-root-ca.crt</code> that a cluster controller creates by itself — so your real evidence will have that line, and the grader ignores it; (2) the evidence "both are absent" can come from a snapshot taken before you created canary-truoc, or from etcd reading an empty directory — two different causes, one symptom, so the program prints both hints.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the whole namespace as the "incident".</strong> If at T4 you delete the namespace <code>khoi-phuc-thu</code> itself, canary-sau disappears too, and "canary-sau absent" no longer proves anything (it is absent because you deleted it, not because the cluster went back to T2). Delete only canary-truoc. A general rule for every experiment: change ONE thing, and let both reference marks exist before the test.</p></div>

<h3>7. Starter code 4 — a pki copy is not immortal (real openssl)</h3>
<p>Lesson 4.5 taught that the snapshot does not hold pki, so you store a separate copy of <code>/etc/kubernetes/pki</code>. One thing people rarely think about: <strong>the certificates inside that copy have an expiry too</strong>. According to the kubeadm documentation, client certificates generated by kubeadm expire after 1 year (the CA defaults to 10 years). If the pki copy was taken when the cluster was created and you rebuild after 11 months, the certificates inside have only a few dozen days left — or none. Program 04 builds a 10-year CA and two 1-year certificates with real openssl (in a scratch folder, toy keys), then asks <code>openssl x509 -checkend</code> (<code>-checkend S</code> = "is the certificate still valid S seconds from now?") for each mark of N days:</p>
<pre><code class="language-javascript">ssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', W + 'ca.key', '-out', W + 'ca.crt', '-days', '3650', '-subj', '/CN=kubernetes');
…
for (const [ten, cn] of [['apiserver', 'kube-apiserver'], ['etcd-server', 'cp1']]) {
  ssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', &#96;&#36;{W}&#36;{ten}.key&#96;, '-out', &#96;&#36;{W}&#36;{ten}.csr&#96;, '-subj', &#96;/CN=&#36;{cn}&#96;);
  ssl('x509', '-req', '-in', &#96;&#36;{W}&#36;{ten}.csr&#96;, '-CA', W + 'ca.crt', '-CAkey', W + 'ca.key', '-CAcreateserial', '-days', '365', '-out', &#96;&#36;{W}&#36;{ten}.crt&#96;);
}</code></pre>
<div class="out">== openssl x509 đọc chứng chỉ vừa dựng (hạn thật theo giờ máy soạn)
ca.crt           subject=CN=kubernetes | notBefore=Dec 10 07:22:50 2026 GMT | notAfter=Dec  7 07:22:50 2036 GMT
apiserver.crt    subject=CN=kube-apiserver | notBefore=Dec 10 07:22:50 2026 GMT | notAfter=Dec 10 07:22:50 2027 GMT
etcd-server.crt  subject=CN=cp1 | notBefore=Dec 10 07:22:50 2026 GMT | notAfter=Dec 10 07:22:50 2027 GMT
== openssl x509 -checkend: dựng lại cụm từ bản sao pki chụp NGAY LÚC CẤP, sau N ngày — còn dùng được không?
  N ngày | -checkend N                    | -checkend N+30                 | kết luận
     100 | Certificate will not expire    | Certificate will not expire    | ổn
     300 | Certificate will not expire    | Certificate will not expire    | ổn
     340 | Certificate will not expire    | Certificate will expire        | còn dưới 30 ngày — phải kubeadm certs renew ngay
     364 | Certificate will not expire    | Certificate will expire        | còn dưới 30 ngày — phải kubeadm certs renew ngay
     366 | Certificate will expire        | Certificate will expire        | ĐÃ HẾT HẠN — cụm dựng lại không ai tin chứng chỉ
== CA 10 năm: sau 5 năm → Certificate will not expire (CA sống lâu hơn chứng chỉ con, nhưng ca.key là thứ phải cất kỹ)
== xác minh chuỗi: apiserver.crt do ca.crt ký
apiserver.crt: OK</div>
<p>Reading the table: <code>-checkend S</code> answers "will not expire" if the certificate still has validity S seconds from now. The third column asks for 30 days more to catch the "less than 30 days left" zone. The dates printed belong to the run on the authoring machine (issue day = today); when you run it you will see your own dates but the same pattern. On a real cluster you check with <code>sudo kubeadm certs check-expiration</code> and renew with <code>sudo kubeadm certs renew all</code> (then restart the control plane static pods) — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> teaches this in depth. Consequence for the runbook: after restoring from an old pki copy, the first check is <code>kubeadm certs check-expiration</code>; and the pki bundle must be taken again <em>after every certificate renewal</em> (as the header note of the <code>sao-luu-pki.sh</code> script of lesson 4.5 says).</p>

<h3>8. On your three virtual machines: scheduled backups and one real restore (commands for the learner — not run on the authoring machine)</h3>
<p><strong>Requirements:</strong> the three-node LabFlow cluster (cp1, w1, w2) running; the <code>etcd-snapshot.timer</code> and <code>etcd-backup.sh</code> script of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a>; the <code>khoi-phuc.sh</code> script of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a>; the <code>moc</code> helper and the <code>sao-luu-pki.sh</code> script of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">lesson 4.5</a>; <code>etcdctl</code> and <code>etcdutl</code> of the same version installed on cp1. The two files <code>canary-truoc.yaml</code> and <code>canary-sau.yaml</code> are the ones program 03 just generated in section 6 (copy them to cp1). <strong>Do this on lab virtual machines only:</strong> during the few minutes of the restore the cluster API is completely down.</p>
<p><strong>Planning the time:</strong> do G1 FIRST so the timer starts taking snapshots; Milestone 4 needs at least three timer-made copies spaced by the schedule (30 minutes per copy means about 90 minutes), so while waiting do sections 3–7 and section 10. Then G2 → G3 → G4.</p>
<div class="callout warn"><p><strong>G1 — check that the backup schedule is running (on cp1, 5 minutes).</strong></p></div>
<pre><code class="language-bash"># G1 — on cp1: check that the backup schedule from lesson 4.2 is running, then take one manual snapshot to prove the script works
systemctl list-timers etcd-snapshot.timer --no-pager
sudo systemctl start etcd-snapshot.service
sudo sh -c 'ls -l --time-style=long-iso /var/backups/etcd/etcd-*.db.gz.enc | tail -n 3'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster or virtual machines you should see:</strong> <code>list-timers</code> prints one row for <code>etcd-snapshot.timer</code> with NEXT and LEFT columns and <code>etcd-snapshot.service</code> in the ACTIVATES column; <code>systemctl start etcd-snapshot.service</code> returns after a few seconds without an error; <code>ls</code> lists at least one file named like <code>etcd-&lt;UTC-time&gt;.db.gz.enc</code>. <strong>Done when:</strong> <code>systemctl status etcd-snapshot.service</code> shows the last run ended with <code>status=0/SUCCESS</code> and the newest file has a time stamp from just now.</p></div>
<div class="callout warn"><p><strong>G2 — canary before, snapshot, canary after, then pull the copy off the node (cp1, then your own machine, 15 minutes).</strong> The variable <code>SNAP</code> is fixed ONCE right after the snapshot and the same value is reused — do not run <code>tail -n 1</code> again later, because by then the timer may have taken a newer copy (the same lesson as the deploy script that pushed HEAD instead of the exact SHA, in section 12).</p></div>
<pre><code class="language-bash"># G2 — on cp1: canary BEFORE -&gt; snapshot -&gt; canary AFTER (both yaml files belong to this lesson, generated by 03-canary.mjs)
kubectl apply -f canary-truoc.yaml
sudo systemctl start etcd-snapshot.service
SNAP="$(sudo sh -c 'ls -1 /var/backups/etcd/etcd-*.db.gz.enc | tail -n 1' | xargs basename)"; echo "$SNAP"
kubectl apply -f canary-sau.yaml
kubectl get configmap -n khoi-phuc-thu -o name

# G2b — on your own machine (host): pull the copy OUT of cp1 and check sha256 (replace &lt;name&gt; with the echo line above)
SNAP='&lt;name&gt;'
mkdir -p ~/labflow-cluster/moc4/ngoai-node &amp;&amp; cd ~/labflow-cluster/moc4/ngoai-node
ssh cp1 "sudo cat /var/backups/etcd/$SNAP" &gt; "$SNAP"
ssh cp1 "sudo cat /var/backups/etcd/$SNAP.sha256" &gt; "$SNAP.sha256"
shasum -a 256 -c "$SNAP.sha256"      # Linux: sha256sum -c "$SNAP.sha256"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl apply</code> reports <code>namespace/khoi-phuc-thu created</code> and <code>configmap/canary-truoc created</code>; <code>echo "$SNAP"</code> prints the name of the <code>.db.gz.enc</code> file just taken; <code>kubectl apply -f canary-sau.yaml</code> reports <code>configmap/canary-sau created</code>; <code>kubectl get … -o name</code> lists three lines of the form <code>configmap/canary-sau</code>, <code>configmap/canary-truoc</code> and <code>configmap/kube-root-ca.crt</code> (note the <code>configmap/</code> prefix); on your machine <code>shasum -a 256 -c</code> prints <code>&lt;file name&gt;: OK</code>. <strong>Done when:</strong> the copy and the .sha256 file are on your machine (NOT only on cp1) and the sha256 check says OK.</p></div>
<div class="callout warn"><p><strong>G3 — "delete by mistake", then restore (cp1, 20–40 minutes).</strong> First, from your machine bring the copy back to cp1: <code>scp ~/labflow-cluster/moc4/ngoai-node/&lt;name&gt; cp1:/tmp/</code> (adjust the file name and the ssh alias to your machines). The <code>moc</code> helper writes time marks to <code>~/drill.log</code> so G4 can compute the RTO.</p></div>
<pre><code class="language-bash"># G3 — "delete by mistake", then restore. moc is the helper from lesson 4.5. The copy has been brought back to /tmp on cp1 (scp from the host).
moc su-co
kubectl delete configmap canary-truoc -n khoi-phuc-thu
SNAP='&lt;name&gt;'
# Passphrase: /root/.etcd-backup.pass on cp1 is only the WORKING copy for the script. If cp1 is really lost, take the passphrase from the OFF-NODE copy (secret manager / backup host).
sudo mkdir -p /opt/khoi-phuc
sudo openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:/root/.etcd-backup.pass -in "/tmp/$SNAP" -out /opt/khoi-phuc/etcd.db.gz
sudo gunzip -f /opt/khoi-phuc/etcd.db.gz
etcdutl snapshot status /opt/khoi-phuc/etcd.db --write-out=table
moc bat-khoi-phuc
sudo ./khoi-phuc.sh /opt/khoi-phuc/etcd.db        # the script from lesson 4.3
sudo crictl ps --name etcd                          # check 1: the NEW etcd pod must be Running (UPTIME seconds/minutes); no row at all =&gt; add -a
ID="$(sudo crictl ps -a --name '^etcd$' -q | head -n 1)"; sudo crictl logs "$ID" 2&gt;&amp;1 | grep -iE 'error|fatal|panic' | tail -n 10   # check 2: etcd error lines
sudo ls /var/lib/etcd-khoi-phuc/member              # check 3: the new directory holds data (snap, wal)
sudo journalctl -u kubelet --since '10 min ago' --no-pager | tail -n 30   # if there is NO etcd container: bad manifest, kubelet says why here
kubectl -n kube-system edit configmap kubeadm-config   # etcd.local.dataDir -&gt; /var/lib/etcd-khoi-phuc (and in the kubeadm file in Git too)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl delete</code> reports <code>configmap "canary-truoc" deleted</code>; decryption prints nothing; <code>etcdutl snapshot status</code> prints a table with at least the columns HASH, REVISION, TOTAL KEYS, TOTAL SIZE (newer etcd versions may add columns); the script <code>khoi-phuc.sh</code> prints that table again, runs the restore, then <code>grep -n path:</code> shows the <code>etcd-data</code> line is now <code>/var/lib/etcd-khoi-phuc</code> while the <code>etcd-certs</code> line keeps <code>/etc/kubernetes/pki/etcd</code>; after one to a few minutes the API answers again. the three checks at the end of the script (explained in the next box) show the etcd container Running, no error/fatal lines, and <code>snap</code> and <code>wal</code> in the new directory. <strong>Done when:</strong> <code>kubectl get --raw=/readyz</code> returns <code>ok</code> and <code>kubeadm-config</code> now says <code>dataDir: /var/lib/etcd-khoi-phuc</code>. If the restore breaks halfway, the old directory <code>/var/lib/etcd</code> is intact: stop the apiserver and change the <code>hostPath</code> back to the old directory to return to the previous state.</p></div>
<div class="callout warn"><p><strong>Before you conclude "the API is not up" — check that the new etcd really reads the new directory.</strong> On a real cluster this step often breaks, and a failing <code>kubectl</code> does not say where. Go in this order: (1) <code>sudo crictl ps --name etcd</code> — there must be an etcd container Running with a short UPTIME (just recreated); (2) <code>sudo crictl logs &lt;id&gt;</code> with the id from the first column of (1) (the script already stores it in the variable <code>ID</code>) — read the error/fatal lines; (3) <code>sudo ls /var/lib/etcd-khoi-phuc/member</code> — seeing <code>snap</code> and <code>wal</code> means the restore wrote data there. If <code>crictl ps</code> (even with <code>-a</code>) shows no etcd container: the kubelet could not create the pod because the manifest is wrong (bad YAML indentation, a <code>sed</code> that did not match, a wrong hostPath) — read <code>sudo journalctl -u kubelet</code> for the reason. If the etcd container is Exited: the reason is in <code>crictl logs</code>. Only when both are clean and <code>kubectl</code> still fails should you suspect the apiserver (<code>crictl ps --name kube-apiserver</code>; see lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</p></div>
<div class="callout warn"><p><strong>G4 — check the result, measure the RTO, look at certificate expiry, pack the pki (cp1, 15 minutes).</strong> Then CLEAN UP: <code>sudo rm -rf /opt/khoi-phuc /tmp/&lt;file-name&gt;</code> — the decrypted copy holds every Secret of the cluster and must not stay on disk.</p></div>
<pre><code class="language-bash"># G4 — check the result, measure RTO, look at certificate expiry, pack the pki (on cp1)
kubectl get --raw=/readyz
kubectl get nodes
kubectl get configmap -n khoi-phuc-thu -o name
moc workload-ok
s=$(grep ' su-co$' ~/drill.log | tail -n 1 | cut -d' ' -f1); e=$(grep ' workload-ok$' ~/drill.log | tail -n 1 | cut -d' ' -f1)
echo "RTO: $(( ( $(date -ud "$e" +%s) - $(date -ud "$s" +%s) ) / 60 )) minutes"
sudo kubeadm certs check-expiration
sudo ./sao-luu-pki.sh                              # the script from lesson 4.5</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>/readyz</code> prints <code>ok</code>; <code>kubectl get nodes</code> lists cp1, w1, w2 with STATUS <code>Ready</code> (workers may need a few minutes to return to Ready); <code>get configmap -o name</code> prints <code>configmap/canary-truoc</code> and <code>configmap/kube-root-ca.crt</code> but NOT <code>configmap/canary-sau</code>; a line <code>RTO: … minutes</code>; <code>kubeadm certs check-expiration</code> prints a table of certificates with the remaining-time column; <code>sao-luu-pki.sh</code> prints the CA fingerprint and the line XONG. <strong>Done when:</strong> the canaries are as above, three nodes are Ready, the CA fingerprint equals the value in the runbook, and the RTO is below the target you set yourself (if it is higher: write an explanation — the grader scores real numbers, not pretty ones).</p></div>
<div class="callout warn"><p><strong>Uncertain at the level of detail (check on your machines):</strong> the exact layout of the <code>etcdutl snapshot status</code> table, the message of <code>etcdutl</code> when the data directory already exists, and how long a worker needs to return to Ready after the restore depend on version and machine. The lesson does not promise each word — write what you really see in the README.</p></div>

<h3>9. 💡 Hints — three levels, open them in order</h3>
<p><strong>Level 1 (way of thinking).</strong> Each ✗ line of 01 answers "if I trusted this dossier, what would happen on the cluster?". Answer it in your own words before you look for the fix. For the runbooks, draw two columns on paper: "what the apiserver is doing" and "which directory etcd is reading" after each step.</p>
<p><strong>Level 2 (which place).</strong> The faults sit in three files: <code>sao-luu.yaml</code> (snapshot command, schedule, storage, encryption, extra bundle, drill — R01, R05–R09, R13, R14), <code>khoi-phuc.yaml</code> (tool, directory, identity flags, hostPath — R02–R04) and <code>cum.yaml</code> (members, quota, fsync, dataDir in kubeadm-config — R04, R10–R12). For the runbooks: look at the <em>final result</em> first (where does etcd read?), then trace back to the step that caused it.</p>
<p><strong>Level 3 (nearly the solution).</strong> Run <code>diff -r chay/cka-4-6-lab/tot chay/cka-4-6-lab/hong</code> to see exactly which lines differ between the good and broken dossiers; every differing line is a fault. For the runbooks: <code>diff</code> each file <code>so-tay/a…f</code> against <code>so-tay/tot.yaml</code> — each wrong runbook differs from the right one by exactly one step.</p>

<h3>10. CKA-style tasks (practice tasks written for this course — not real exam questions)</h3>
<p>The CKA exam is hands-on at the command line, 2 hours, several tasks on real clusters (per the Linux Foundation's official page, read on 08/12/2026, based on Kubernetes v1.37). The current curriculum no longer lists "etcd backup/restore" by name — but it is real work for a cluster administrator, so the lesson still drills it; do not guess exams, learn the job. The two tasks below train the exam rhythm: short brief, suggested time, solution as commands. They are written by this course, they are not real exam questions.</p>
<p><strong>Task A (10 minutes).</strong> On the control plane node of a kubeadm cluster, take an etcd snapshot into <code>/opt/backup/etcd-snapshot.db</code> and confirm the file is valid. Hint: read the certificate paths from the manifest — <code>sudo grep -E 'cert-file|key-file|trusted-ca-file|listen-client-urls' /etc/kubernetes/manifests/etcd.yaml</code>.</p>
<p><strong>Task B (15 minutes).</strong> There is a ready <code>/opt/backup/etcd-snapshot.db</code>. Restore it so the cluster reads its data from <code>/var/lib/etcd-from-backup</code>; you must not delete <code>/var/lib/etcd</code>. Hint on order: check the file → stop the apiserver → restore into the new directory → change the hostPath of etcd-data → bring the apiserver back → verify.</p>
<p>Grader 06 reads the sample submissions in <code>de-thi/</code> (lists of commands, right and wrong) and STATICALLY checks the command text — it runs no command. Write your own submission in the same shape and change the file name:</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/06-cham-de.mjs</code></pre>
<div class="out">KIỂM TĨNH văn bản lệnh (không chạy lệnh, không phải etcd/kubectl) — tác vụ do bài tự soạn, không phải đề thi thật.

== Đề A — bài nộp nop-a-dung.yaml
  ✓ có lệnh snapshot save vào /opt/backup/etcd-snapshot.db
  ✓ --cacert trỏ ca.crt của etcd
  ✓ --cert là chứng chỉ CLIENT (server.crt hoặc healthcheck-client.crt, không phải peer.crt)
  ✓ --key khớp --cert
  ✓ kiểm tệp bằng etcdutl snapshot status, SAU khi chụp
  → ĐẠT
== Đề A — bài nộp nop-a-sai.yaml
  ✗ có lệnh snapshot save vào /opt/backup/etcd-snapshot.db
  ✓ --cacert trỏ ca.crt của etcd
  ✗ --cert là chứng chỉ CLIENT (server.crt hoặc healthcheck-client.crt, không phải peer.crt)
  ✗ --key khớp --cert
  ✗ kiểm tệp bằng etcdutl snapshot status, SAU khi chụp
  → CHƯA ĐẠT (4/5 tiêu chí sai)
== Đề B — bài nộp nop-b-dung.yaml
  ✓ dừng apiserver (dời manifest) TRƯỚC khi restore
  ✓ restore bằng etcdutl vào /var/lib/etcd-from-backup
  ✓ hostPath của etcd-data đổi sang /var/lib/etcd-from-backup, sau khi restore
  ✓ trả apiserver SAU khi sửa manifest etcd
  ✓ không xoá /var/lib/etcd
  → ĐẠT
== Đề B — bài nộp nop-b-sai-thu-tu.yaml
  ✗ dừng apiserver (dời manifest) TRƯỚC khi restore
  ✓ restore bằng etcdutl vào /var/lib/etcd-from-backup
  ✓ hostPath của etcd-data đổi sang /var/lib/etcd-from-backup, sau khi restore
  ✓ trả apiserver SAU khi sửa manifest etcd
  ✓ không xoá /var/lib/etcd
  → CHƯA ĐẠT (1/5 tiêu chí sai)
== Đề B — bài nộp nop-b-sai-xoa-cu.yaml
  ✓ dừng apiserver (dời manifest) TRƯỚC khi restore
  ✗ restore bằng etcdutl vào /var/lib/etcd-from-backup
  ✗ hostPath của etcd-data đổi sang /var/lib/etcd-from-backup, sau khi restore
  ✗ trả apiserver SAU khi sửa manifest etcd
  ✗ không xoá /var/lib/etcd
  → CHƯA ĐẠT (4/5 tiêu chí sai)</div>
<p>Time tips for the exam room: (1) do not memorise flags — <code>etcdctl snapshot save -h</code> and <code>etcdutl snapshot restore -h</code> print them in seconds; (2) take certificates from the manifest instead of remembering paths; (3) after each task run ONE observable check (<code>etcdutl snapshot status</code>, <code>kubectl get --raw=/readyz</code>) — verify before moving on; (4) which documents you may open during the exam: read it on the official exam page, do not rely on memory.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the peer certificate to talk to etcd.</strong> The folder <code>/etc/kubernetes/pki/etcd/</code> holds <code>peer.crt</code> (for etcd members talking to each other) as well as <code>server.crt</code> and <code>healthcheck-client.crt</code> (for clients such as etcdctl talking to etcd). The submission <code>nop-a-sai.yaml</code> uses <code>peer.crt</code> and forgets <code>--key</code>; the grader catches both. Avoid it by reading the <code>--cert-file</code> / <code>--key-file</code> flags in the manifest itself, exactly as lesson 4.1 taught.</p></div>

<h3>11. Grading rubric (10 points total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How it is graded</th></tr></thead><tbody>
<tr><td>Reading the faults of hong/</td><td>3</td><td>14 ✗ lines (R01–R14), each with a correct "symptom" and "fix": 12–14 correct = 3 points, 8–11 = 2, 4–7 = 1</td></tr>
<tr><td>Restore runbooks</td><td>2</td><td>name the root cause of at least 5 of the 6 runbooks a–f (1 point) and <code>so-tay/cua-toi.yaml</code> runs to a pass (1 point)</td></tr>
<tr><td>Understanding canaries and pki</td><td>1</td><td>explain why you need BOTH canary-truoc and canary-sau; recompute by hand one row of the 04 table with your own issue date</td></tr>
<tr><td>Doing it for real on three VMs</td><td>2</td><td>G1–G4 have evidence: canaries right, three nodes Ready, the off-node copy has a matching sha256; each piece of evidence comes with the command used</td></tr>
<tr><td>Two CKA-style tasks</td><td>1</td><td>A: submission passes; B: submission passes and <code>/var/lib/etcd</code> is untouched</td></tr>
<tr><td>README</td><td>1</td><td>the command for every field of the dossier; no passphrase, key or snapshot in the repo; the source of each team convention is stated</td></tr>
</tbody></table>

<h3>12. What a static check catches, what it does not — and some real stories</h3>
<p>Checker 01 and state machine 02 are static checks: they read files and compare, they do not run real machines. They are cheap and can run before you touch the cluster, but they have clear limits:</p>
<table><thead><tr><th>Caught (done in this lesson)</th><th>NOT caught (visible only when run for real)</th></tr></thead><tbody>
<tr><td>snapshot command missing flags; restore with etcdctl; restore directory equal to the one in use</td><td>a corrupt snapshot file, a full disk halfway, a lost decryption passphrase</td></tr>
<tr><td>no off-node copy; not encrypted; RPO exceeded</td><td>the network from cp1 to the backup machine blocked; write permission on the storage revoked</td></tr>
<tr><td>missing pki, extra files or kubeadm-config in Git</td><td>the extra files are in the bundle but the apiserver flag points to a different path</td></tr>
<tr><td>hostPath forgotten; apiserver still running during restore</td><td>editing the wrong <code>path:</code> line (the etcd-certs volume instead of etcd-data — both volumes have one)</td></tr>
<tr><td>no drill for over 90 days; measured RTO over target</td><td>the runbook is right but the person on call has never read it</td></tr>
</tbody></table>
<p>Three real stories of cuongthai.com itself, used as <em>comparisons</em>, not as the same cause: (1) <strong>18/08/2026</strong>, the build was green but the backend restarted forever and the API was down with 502 for about seven minutes — a tool's "green" is not a product's "works"; the canary of section 6 is the "works" test of a restore. (2) <strong>18/08/2026</strong>, one deployment died halfway with <code>no space left on device</code> — a full disk; the <code>etcd-backup.sh</code> script of lesson 4.2 has a <code>MIN_FREE_MB</code> guard (the same kind of defence: do not work when the disk is nearly full), and the etcd quota (lesson 4.4) is etcd's own version of "full disk". (3) <strong>23/09/2026</strong>, the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the exact commit that was deployed, so 26 undeployed commits reached GitHub — the fix was to fix the commit hash at the start; in G2 you fix the snapshot name into the variable <code>SNAP</code> right when you take it for the same reason.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — decrypting the copy to disk and forgetting to clean up.</strong> The decrypted <code>etcd.db</code> holds EVERY Secret of the cluster in readable form (unless encryption of Secrets at rest is on — lesson 5.5). Leaving it in <code>/opt/khoi-phuc</code> or <code>/tmp</code> turns a carefully encrypted backup into a file anyone on the machine can read. Clean up right after verifying (G4), and never commit <code>*.db</code>, <code>*.enc</code> or a passphrase file to Git (<code>.gitignore</code> + step M8 of the grader).</p></div>

<h3>13. For cuongthai.com: one VPS, one Compose, one script — and when this mechanism is worth it</h3>
<p>cuongthai.com has no etcd: its precious data lives in PostgreSQL on one VPS, and its "secrets" live in the <code>.env</code> file on the server. The equivalence is very close: a PostgreSQL backup (dump) ↔ the snapshot; the <code>.env</code> file and nginx configuration that sit outside the dump ↔ pki and extra files outside the snapshot; "restore the copy into an empty database and count the tables" ↔ the canary. The deploy-vps course already taught this principle for database backups: lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4 — Bằng chứng DUY NHẤT là một cú phục hồi</a> and lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">10.5 — Thứ một bản dump cơ sở dữ liệu KHÔNG chứa</a> (both are Vietnamese titles: "The ONLY evidence is a real restore" and "What a database dump does NOT contain") — their idea is the idea of the whole chapter 4, with the objects renamed.</p>
<p><strong>When is a VPS + script still enough?</strong> When a small team runs one application, accepts a few minutes of downtime during upgrades and one person understands the whole system — exactly cuongthai.com's situation today; adding a cluster only adds things to back up, patch and drill. <strong>When is it worth running a cluster yourself?</strong> When a customer requires running inside their own infrastructure (self-hosted banks, telecoms — said qualitatively), when several teams share it and need separation by namespace, quota and network policy, or when you need self-healing and rolling updates across many services. And if all you want is "run containers with self-healing" and nobody is on call for a control plane, a managed cluster (EKS/GKE/AKS) is usually the better fit: the provider runs the control plane; upgrades, add-ons, quotas and scheduling are still the team's job.</p>

<h3>14. How companies do it</h3>
<ul><li><strong>Dossier in Git, reviewed like code:</strong> <code>kubeadm.yaml</code>, the backup script, the runbook <code>RB-ETCD-01</code> and the three dossier files of section 2 all go through pull requests; whoever changes the schedule or the hostPath path must be reviewed by someone else.</li>
<li><strong>Automatic snapshots off the cluster</strong> (an object store or a dedicated backup machine), encrypted, narrow read permission — because the snapshot is every Secret of the cluster. There is an alert when no new copy appears within two periods (the observability-monitoring course).</li>
<li><strong>Regular restore drills</strong> on a draft cluster, followed by someone who is NOT the runbook's author; the result (measured RTO, places where the runbook is wrong) is fixed in the runbook and kept as audit evidence.</li>
<li><strong>Change request</strong> (a ticket with an approver and a maintenance window) before touching the control plane of a real cluster — even when it is "only a drill".</li>
<li><strong>Narrow access:</strong> reaching the control plane node or etcd is the highest privilege of the cluster; a few people only, and a recorded emergency (break-glass) way in.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and etcd (what backup level they promise: read the provider's documentation, do not guess). The team still owns: application manifests in Git so it can rebuild, a separate backup for data in volumes, and trying to rebuild from Git.</li>
<li><strong>A DevOps intern in the first week on a project</strong> is often handed exactly this lesson's work in small form: read the runbook, run the checks on a draft cluster, time it, and write down <em>where the runbook differs from reality</em>. Evidence (output, times) is worth more than "I'm done".</li></ul>

<h3>15. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher):</strong> "What does a Kubernetes cluster need backed up?" <em>Sample answer:</em> the cluster's data lives in etcd — back it up with <code>etcdctl snapshot save</code> using the three certificate flags; besides that you must keep pki and the extra files (encryption configuration, audit policy) separately because the snapshot does not contain them, plus the kubeadm configuration and application manifests in Git. <em>Follow-up:</em> "Why is a snapshot not enough?" — lose the CA and you can rebuild etcd but the workers no longer trust the certificates; lose the encryption configuration and the encrypted Secrets cannot be read. <em>Common mistake:</em> only saying "back up etcd", or copying the <code>/var/lib/etcd</code> directory while etcd is running instead of using a snapshot.</p>
<p><strong>Question 2 (fresher):</strong> "How do you know a backup is usable?" <em>Sample answer:</em> restore it, with an observable test — create one object before the snapshot and one after, then after the restore check that the first is present and the second is gone. <em>Follow-up:</em> "Why do you need the object created after the snapshot?" — because it proves the cluster went back to the moment of the snapshot rather than reading old data. <em>Common mistake:</em> thinking that <code>snapshot status</code> printing a table is enough.</p>
<p><strong>Question 3 (1–2 years):</strong> "A 3-control-plane cluster lost 2 nodes — what do you do?" <em>Sample answer:</em> quorum is lost so nothing can be written; restore from the SAME snapshot on every member, each member with its own <code>--name</code> and peer URL, a shared new token, after stopping the apiserver. If only 1 of 3 is lost you do NOT restore: remove the failed member and add a new one. Order when you do restore: (1) block writes into the old cluster — stop the apiserver on every control plane; (2) stop etcd on EVERY old member completely, even a member that is still alive, before building the new cluster; (3) restore the same snapshot on each node into a new directory; (4) start them together; (5) bring the apiserver back. Do this only when quorum is LOST; while quorum is still there (one lost out of three), use <code>member remove</code>/<code>member add</code> — with a single survivor out of three those commands cannot commit. <em>Follow-up:</em> "Why not restore while quorum still exists?" — a restore sends the cluster back in time and throws away newer changes for nothing. <em>Common mistake:</em> restoring one node and hoping the others catch up.</p>
<p><strong>Question 4 (3+ years):</strong> "Design the backup and restore strategy for a bank's self-hosted cluster." <em>Sample answer:</em> start from the RPO/RTO the business sets; derive the snapshot frequency, off-cluster storage, encryption and access from them; a dossier in Git; regular drills that measure RTO; an alert when new copies are missing; GitOps to re-apply what was created after the snapshot. <em>Follow-up:</em> "What about objects created after the snapshot? And data in PersistentVolumes?" — etcd only keeps the record that points to the volume; the contents of the volume need their own backup mechanism. <em>Common mistake:</em> ignoring data outside etcd, forgetting the decryption key, and having no measured RTO.</p>

<h3>16. 🚀 Extra challenges</h3>
<ul><li>Add a check R15 to 01: "the age of the newest OFF-NODE copy does not exceed two periods" — it needs a new field in <code>sao-luu.yaml</code>; write both a good and a broken dossier to prove the check catches it.</li>
<li>Redo G3 on a cluster with three control planes (if you built the HA version in lesson 2.5) following the multi-member sequence of lesson 4.3, and write down how it differs from the single-node cluster.</li>
<li>Write a seventh wrong runbook that 02 does not yet catch (for example: editing the wrong <code>path:</code> line of the etcd-certs volume), then extend the model so it catches it.</li></ul>

<h3>🛠 Project milestone 4 — scheduled etcd backups and one real restore</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used at milestones 0–3). Milestone 3 proved you can upgrade the cluster; milestone 4 proves you can <em>rescue</em> it, and pays back the debt "restore etcd from a snapshot that was copied to another machine" that the Stretch part of milestone 3 left behind.</p>
<h3>✅ Required for the milestone</h3>
<ol><li>A folder <code>labflow-cluster/moc4/</code> in Git containing: <code>kubeadm.yaml</code> (copied from milestone 3, with <code>etcd.local.dataDir</code> changed to the restore directory, no token), <code>etcd-backup.sh</code> + <code>etcd-snapshot.service</code> + <code>etcd-snapshot.timer</code> (from lesson 4.2), <code>canary-truoc.yaml</code>, <code>canary-sau.yaml</code>, <code>hoso/tot/</code> (the three dossier files of YOUR cluster), <code>ho-so-moc4.yaml</code> (real measurements), <code>docs/runbook-RB-ETCD-01.yaml</code>, <code>docs/kiem-ho-so.txt</code> (output of 01 on your dossier, 0 faults), <code>docs/canary.txt</code>, <code>docs/drill.log</code>, <code>docs/cham-moc4.txt</code> and <code>README.md</code>.</li>
<li><code>node 01-kiem-ho-so.mjs hoso/tot</code> prints 0 faults BEFORE you restore.</li>
<li>The timer takes snapshots on schedule; three consecutive timer-made copies all pass <code>etcdutl snapshot status</code>; at least one copy is OFF the node with a matching sha256; the copy that leaves the node is encrypted.</li>
<li>One real restore with <code>etcdutl</code> into a NEW directory; canary-truoc reappears, canary-sau is absent; three nodes Ready; RTO measured from the two marks <code>su-co</code> and <code>workload-ok</code> in <code>drill.log</code>.</li>
<li>The runbook <code>RB-ETCD-01</code> has an id, a trigger condition, an owner, the CA fingerprint, and every step has a Done criterion.</li>
<li><code>node 05-cham-moc4.mjs ho-so-moc4.yaml</code> prints <code>Điểm: 10/10</code> (the grader's label for "Score: 10/10"); if the RTO exceeds the target, <code>rto.giaiThich</code> says why (at least 20 characters) — the score is measured, do not tune numbers to look good.</li>
<li>The README lists the command that produced each field of <code>ho-so-moc4.yaml</code>, a short paragraph "what happened outside the plan", and the field <code>deTai</code> with your topic code (a–e) and one line from the table below.</li>
<li>The repo has the tag <code>moc-4</code>; <code>.gitignore</code> excludes <code>*.db</code>, <code>*.enc</code>, <code>*.pass</code>; <code>git ls-files</code> shows no snapshot or passphrase.</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Run G3 a second time but with a snapshot more than an hour older, and write down which objects "reappear" or "vanish" compared with the first run (see the three-group table in lesson 4.3, section 7).</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) Cluster for the team's SWP391 project</td><td>A 5-line "backup notice" for the whole team: how often a snapshot is taken, how many minutes of demo data the team loses at most if the cluster breaks, who may restore when you are away</td></tr>
<tr><td>(b) "Simulated bank" cluster</td><td>The target RPO/RTO with the business reason, a change-request template for the restore session, and why checks R08 and R13 are team conventions and not documentation rules</td></tr>
<tr><td>(c) Two teams with quota and default-deny NetworkPolicy</td><td>Put one canary in EACH team's namespace; note that quotas or NetworkPolicies created after the snapshot will be lost, so they must live in Git (chapter 8 teaches quotas; for now read it as: the maximum resources a namespace may use)</td></tr>
<tr><td>(d) Cluster with a simulated GPU node for AI jobs</td><td>The labels and taints of node w2 are Node objects stored in etcd (chapter 7 teaches taints; for now read it as: a mark meaning "do not place pods on this node unless they carry a permit"): record whether they are the same before and after the restore</td></tr>
<tr><td>(e) Own topic</td><td>2–3 sentences: which data of the topic is INSIDE etcd, which is OUTSIDE (PersistentVolumes, databases), and which part of it this milestone's backup covers</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-ho-so.mjs</code> on your dossier prints 0 faults before the restore.</li><li><code>kubectl get nodes</code>: three nodes Ready; canary-truoc present, canary-sau absent; <code>/readyz</code> returns ok.</li><li><code>05-cham-moc4.mjs</code> prints <code>Điểm: 10/10</code> and the README has the command for every field.</li><li>The repo has the tag <code>moc-4</code>; no snapshot, passphrase or key is in Git.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + tag <code>moc-4</code></li><li>the file <code>docs/kiem-ho-so.txt</code> and the last line of <code>docs/cham-moc4.txt</code></li></ul>
<p>A completed milestone looks like this — this is a SAMPLE dossier the lesson made up (not real measurements) so you can see the shape of the file you must fill:</p>
<pre><code class="language-yaml"># SAMPLE the lesson made up to test the grader — NOT real measurements. Fill your own file from the commands in section 8.
deTai: e
lich:
  chuKyPhut: 30                    # period in etcd-snapshot.timer
  snapshots:                       # ls -l in /var/backups/etcd, etcdutl snapshot status, sha256sum
    - { ten: etcd-20261210T020000Z, luc: "2026-12-10T02:00:00Z", revision: 41234, kiemStatus: ok, sha256TrenNode: 522b726bb10612a84118ec97c9adfecf6e7cf646dca6d62ad9cc3b3c8ac37c21, sha256NgoaiNode: 522b726bb10612a84118ec97c9adfecf6e7cf646dca6d62ad9cc3b3c8ac37c21 }
    - { ten: etcd-20261210T023000Z, luc: "2026-12-10T02:30:00Z", revision: 41377, kiemStatus: ok, sha256TrenNode: 107a88f7e49933e059108c3ad1c2cac7078183b90b76be8861d80ff08e5978a2, sha256NgoaiNode: 107a88f7e49933e059108c3ad1c2cac7078183b90b76be8861d80ff08e5978a2 }
    - { ten: etcd-20261210T030000Z, luc: "2026-12-10T03:00:00Z", revision: 41502, kiemStatus: ok, sha256TrenNode: d7a9f0d86e28e75f3422400fc4f4e91c0d290686e0f4ed81be9e03519e8c636f, sha256NgoaiNode: d7a9f0d86e28e75f3422400fc4f4e91c0d290686e0f4ed81be9e03519e8c636f }
maHoa: { truocKhiRoiNode: true }
canary: { truocConSauKhoiPhuc: true, sauConSauKhoiPhuc: false }   # kubectl get configmap -n khoi-phuc-thu -o name, AFTER the restore
khoiPhuc:
  congCu: etcdutl
  thuMucMoi: /var/lib/etcd-khoi-phuc
  hostPathDaDoi: true
  nodes: { cp1: Ready, w1: Ready, w2: Ready }   # kubectl get nodes, STATUS column
rto: { suCo: "2026-12-10T14:00:00Z", workloadOk: "2026-12-10T14:19:00Z", mucTieuPhut: 45, giaiThich: "" }   # two marks from drill.log (the moc helper, lesson 4.5)
runbook: { ma: RB-ETCD-01, dieuKienKichHoat: "kubectl get --raw=/readyz fails AND etcd reports corrupt data", nguoiPhuTrach: Cuong, dauVanTayCA: "write the sha256 of ca.crt", buocCoTieuChiDat: true }
biMat: { snapshotTrongGit: false, matKhauTrongRepo: false }   # git ls-files | grep -E '&#92;.db|&#92;.enc'; git grep -i -E 'passphrase|&#92;.pass'</code></pre>
<p>The grader runs on the sample dossier (to see the shape) and on a sample faulty dossier; afterwards you run it on your own:</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/05-cham-moc4.mjs chay/cka-4-6-lab/ho-so-moc4-mau.yaml
node chay/cka-4-6-lab/05-cham-moc4.mjs chay/cka-4-6-lab/ho-so-moc4-loi.yaml</code></pre>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc4-mau.yaml, đề tài e

✓ M1 snapshot theo lịch (≥ 3 bản, khoảng cách ≤ 1,5 chu kỳ) 1/1 3 bản, chu kỳ 30 phút
✓ M2 mọi snapshot đã kiểm bằng etcdutl snapshot status 1/1 ổn
✓ M3 bản ngoài node trùng sha256 với bản trên node 1/1 cả hai nơi khớp
✓ M4 mã hoá trước khi rời node 1/1 có
✓ M5 canary: trước còn, sau vắng 2/2 trước còn ✓; sau vắng ✓
✓ M6 etcdutl, thư mục MỚI, hostPath đổi, mọi node Ready 1/1 ổn
✓ M7 RTO đo từ hai mốc drill.log 2/2 19 phút so với mục tiêu 45
✓ M8 runbook đủ trường; snapshot và mật khẩu không vào Git 1/1 ổn

Điểm: 10/10</div>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc4-loi.yaml, đề tài e

✗ M1 snapshot theo lịch (≥ 3 bản, khoảng cách ≤ 1,5 chu kỳ) 0/1 etcd-20261210T023000Z → etcd-20261210T030000Z cách 100 phút (&gt; 45)
✗ M2 mọi snapshot đã kiểm bằng etcdutl snapshot status 0/1 chưa kiểm: etcd-20261210T030000Z
✗ M3 bản ngoài node trùng sha256 với bản trên node 0/1 không khớp/không có: etcd-20261210T030000Z
✗ M4 mã hoá trước khi rời node 0/1 bản sao rời node chưa mã hoá
✗ M5 canary: trước còn, sau vắng 1/2 trước còn ✓; canary-sau VẪN CÒN ⇒ khôi phục không có hiệu lực
✗ M6 etcdutl, thư mục MỚI, hostPath đổi, mọi node Ready 0/1 công cụ etcdctl; thư mục không mới; hostPath chưa đổi; node: w1=NotReady
✗ M7 RTO đo từ hai mốc drill.log 1/2 80 phút so với mục tiêu 45 — vượt mà không giải thích
✗ M8 runbook đủ trường; snapshot và mật khẩu không vào Git 0/1 runbook thiếu dauVanTayCA; bước chưa có tiêu chí Đạt; snapshot nằm trong Git

Điểm: 2/10</div>
<p>The submission bundle (run inside your <code>labflow-cluster/moc4</code> folder; replace <code>&lt;path&gt;</code> with where you keep the lesson files):</p>
<pre><code class="language-bash">mkdir -p labflow-cluster/moc4/docs &amp;&amp; cd labflow-cluster/moc4
cp ~/labflow-cluster/moc3/kubeadm.yaml .
cp &lt;đường dẫn&gt;/ho-so-moc4.yaml &lt;đường dẫn&gt;/canary-truoc.yaml &lt;đường dẫn&gt;/canary-sau.yaml .
printf '*.db&#92;n*.enc&#92;n*.pass&#92;n' &gt; .gitignore
node &lt;đường dẫn&gt;/05-cham-moc4.mjs ho-so-moc4.yaml | tee docs/cham-moc4.txt
git add . &amp;&amp; git commit -m "Mốc 4: sao lưu etcd theo lịch và một lần khôi phục thật"
git tag moc-4
git ls-files | grep -E '&#92;.(db|enc|pass)$' || echo "OK: không có snapshot/mật khẩu trong Git"</code></pre>

<h3>✅ Reference solution (read only after you have done it)</h3>
<p><strong>(1) The fourteen faults of hong/</strong> — each row: the check, file and field, the symptom if you trust the dossier, the fix.</p>
<table><thead><tr><th>Check</th><th>File / field</th><th>Symptom on the cluster</th><th>Fix</th></tr></thead><tbody>
<tr><td>R01</td><td>sao-luu.yaml / snapshotSave.lenh</td><td>missing <code>--key</code>: etcd refuses the command at the TLS step, the timer runs but produces no copy</td><td>add <code>--key=/etc/kubernetes/pki/etcd/server.key</code></td></tr>
<tr><td>R02</td><td>khoi-phuc.yaml / steps 1 and 4</td><td>uses <code>etcdctl</code> for status/restore, a path marked deprecated and due to be removed</td><td>switch to <code>etcdutl snapshot status</code> / <code>restore</code></td></tr>
<tr><td>R03</td><td>khoi-phuc.yaml / step 4</td><td>missing <code>--initial-cluster</code> and <code>--initial-advertise-peer-urls</code>, and <code>--name cp-1</code> does not match the member: the member in the new data carries the wrong name/peer URL</td><td>fill in all three flags taken from <code>etcd.yaml</code>, the name is <code>cp1</code></td></tr>
<tr><td>R04</td><td>khoi-phuc.yaml / step 4 + cum.yaml / kubeadmConfig</td><td>restores into <code>/var/lib/etcd</code> (the directory in use, losing the way back), the hostPath is changed to a different directory, kubeadm-config keeps the old dataDir</td><td>one NEW directory for all three places (<code>/var/lib/etcd-khoi-phuc</code>)</td></tr>
<tr><td>R05</td><td>sao-luu.yaml / noiCat</td><td>every copy sits on cp1: a failed cp1 disk loses both the cluster and the copies</td><td>add an <code>ngoai-node</code> (off-node) location</td></tr>
<tr><td>R06</td><td>sao-luu.yaml / maHoa</td><td>the copy leaves the node unencrypted: every Secret leaks if the store is read</td><td><code>truocKhiRoiNode: true</code>, <code>khoaCoBanSaoNgoaiNode: true</code> (an off-node copy of the key exists; the passphrase on cp1 is only the working copy)</td></tr>
<tr><td>R07</td><td>sao-luu.yaml / lich</td><td>period 60 + run time 5 = 65 minutes &gt; RPO 60: at worst you lose more than the target</td><td>shorten the period (for example 30 minutes) or relax the RPO on purpose</td></tr>
<tr><td>R08</td><td>sao-luu.yaml / giu</td><td>only 3 copies × 60 minutes = 3 hours kept: a mistake noticed after a work session is already rotated out</td><td>keep ≥ 24 hours (48 copies × 30 minutes)</td></tr>
<tr><td>R09</td><td>sao-luu.yaml / goiPhu</td><td>extra files missing: after restore the encrypted Secrets cannot be read</td><td>put EncryptionConfiguration and the audit policy into the pki bundle</td></tr>
<tr><td>R10</td><td>cum.yaml / quotaBackendBytes</td><td>quota 10 GiB exceeds the 8 GiB the etcd documentation suggests as a maximum</td><td>set it back to ≤ 8 GiB (the default is 2 GiB)</td></tr>
<tr><td>R11</td><td>cum.yaml / thanhVien</td><td>2 members: quorum 2, losing 1 means losing writes — no more durable than 1 member</td><td>use 1 or 3 members</td></tr>
<tr><td>R12</td><td>cum.yaml / fsyncP99Ms</td><td>p99 fsync 18 ms &gt; 10 ms: slow disk, risk of losing the leader and timeouts</td><td>move etcd to a faster disk; measure again (lesson 4.4)</td></tr>
<tr><td>R13</td><td>sao-luu.yaml / dienTap.lanCuoi</td><td>the last drill was 162 days ago: the runbook may be stale</td><td>drill again, write the new date</td></tr>
<tr><td>R14</td><td>sao-luu.yaml / dienTap.rtoDoDuocPhut</td><td>measured RTO 115 minutes &gt; target 90</td><td>find the longest phase (lesson 4.5) and shorten it, or relax the target with a reason</td></tr>
</tbody></table>
<p><strong>(2) The remaining three runbooks and the six root causes.</strong> Output of d, e, f (the same run as section 5):</p>
<div class="out">== d-restore-vao-thu-muc-cu.yaml (RB-ETCD-D)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. LỖI   /var/lib/etcd đã có dữ liệu — bài 4.3 dặn khôi phục sang thư mục MỚI; trong MÔ HÌNH bước này bị coi là KHÔNG khôi phục; trên máy thật etcdutl thường báo lỗi vì thư mục đã tồn tại (hãy tự kiểm)
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: hostPath /var/lib/etcd-khoi-phuc không có dữ liệu khôi phục (mô hình: bước 4 không khôi phục) và manifest kubeadm dùng DirectoryOrCreate nên kubelet tạo thư mục trống ⇒ theo mô hình, etcd lên với dữ liệu rỗng, mọi đối tượng biến mất (suy luận của mô hình, chưa đo) → CHƯA ĐẠT
== e-khong-cho-etcd-moi.yaml (RB-ETCD-E)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  7. CẢNH  trả apiserver khi chưa chắc etcd mới đã lên — apiserver sẽ báo lỗi nối etcd và thử lại, gây nhiễu lúc đọc log
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG → ĐẠT (kèm 1 cảnh báo)
== f-khong-kiem-snapshot.yaml (RB-ETCD-F)
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. CẢNH  chưa kiểm snapshot trước khi đụng cụm — tệp hỏng sẽ lộ ra khi apiserver đã dừng
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG → ĐẠT (kèm 1 cảnh báo)</div>
<p>The six root causes: <strong>a</strong> the two steps that stop the apiserver are missing; <strong>b</strong> the step that changes the hostPath is missing so etcd reads the old directory; <strong>c</strong> the <code>--data-dir</code> flag was changed instead of the hostPath so etcd comes up at once with empty data, canary-truoc is absent too, every object has vanished, and the restored directory on the host is left unused; <strong>d</strong> restore into the directory already in use: in the model step 4 counts as not restoring (on a real machine etcdutl usually fails because the directory exists — check it yourself), while the new directory is empty, so the model infers that etcd comes up with empty data (the model's inference, not a measurement); <strong>e</strong> it does not wait for the new etcd so the apiserver comes up early (it PASSES but with a warning: noisy logs); <strong>f</strong> it does not check the snapshot before stopping the apiserver (it PASSES but with a warning: if the file is bad you find out when the cluster is already down). Runbooks e and f still pass because the model only calls a runbook broken when the result is wrong — that is the boundary of a static check: warnings are still yours to read.</p>
<p><strong>(3) Solutions of the two CKA-style tasks.</strong></p>
<pre><code class="language-bash"># Task A — solution
sudo mkdir -p /opt/backup
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db --write-out=table</code></pre>
<pre><code class="language-bash"># Task B — solution (on the control plane node)
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db
sudo mkdir -p /etc/kubernetes/manifests-tam
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /etc/kubernetes/manifests-tam/
while [ -n "$(sudo crictl ps --name kube-apiserver -q)" ]; do sleep 2; done
sudo etcdutl snapshot restore /opt/backup/etcd-snapshot.db --data-dir /var/lib/etcd-from-backup
sudo sed -i 's#^&#92;( *path: &#92;)/var/lib/etcd$#&#92;1/var/lib/etcd-from-backup#' /etc/kubernetes/manifests/etcd.yaml
sudo grep -n 'path:' /etc/kubernetes/manifests/etcd.yaml
sudo mv /etc/kubernetes/manifests-tam/kube-apiserver.yaml /etc/kubernetes/manifests/
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 2; done; echo APISERVER-OK</code></pre>
<p><strong>(4) Comparing your dossier with the sample.</strong> If 05 gives less than 10/10, each ✗ line says which field is missing: M1 (the spacing of three consecutive copies), M2 (whether snapshot status was run), M3 (sha256 in both places), M4 (encryption), M5 (a point each for canary-truoc and canary-sau), M6 (tool, directory, hostPath, nodes), M7 (the two marks <code>su-co</code>/<code>workload-ok</code> and the comparison with the target), M8 (runbook and secret leakage). The sample faulty dossier is deliberately wrong in all eight groups — find the cause of each line yourself before you fix your own dossier.</p>

<h3>17. Related knowledge — where to go next</h3>
<ul><li><strong>Lesson 4.7</strong> is the chapter 4 quiz right after this lesson.</li><li><strong>Certificates:</strong> lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> (the PKI tree) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> (renewal): they connect straight to section 7 here.</li><li><strong>Encrypting Secrets at rest and audit:</strong> lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a> — the reason the extra files must be in the backup bundle.</li><li><strong>When kubectl does not answer:</strong> lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> (broken control plane, crictl) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (troubleshooting method).</li><li><strong>Real operations:</strong> lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> (scheduled etcd backup in the final project) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a> (the game day).</li><li><strong>Further reading:</strong> the <a href="/courses/observability-monitoring">observability-monitoring</a> course (alerts when new copies are missing), <a href="/courses/incident-response">incident-response</a> (running an incident with a commander), <a href="/courses/distributed-systems">distributed-systems</a> (Raft behind etcd). Career path: <a href="/roadmap/devops">DevOps roadmap</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-kiem-ho-so.mjs</code> on <code>tot/</code> and then on <code>hong/</code>; pick three ✗ lines and write the "symptom" and "fix" for each.</li><li>Fix ONE fault in a copy of <code>hong/</code> (for example R07) and run again to see the fault count drop by exactly one.</li><li>Run 02 on <code>so-tay/b-quen-sua-hostpath.yaml</code>; answer: every step is "ok", so why is the result still a fail?</li><li>Run 04 and work out: if your certificates were issued 200 days ago, how many more days is a pki copy taken at issue time usable?</li><li>If you already have three virtual machines: do G1 and let the timer run until you have three copies.</li></ol><p><strong>Done when:</strong> you can say in words why <em>canary-sau being absent</em> proves a restore, and the rerun of 01 after fixing R07 shows a ✓ at R07 and 13 remaining ✗ lines.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Cross-check</span><span class="v">laying several files side by side and asking whether they agree — catches faults no single file shows</span></div><div class="kv"><span class="k">Canary</span><span class="v">a small object created at a known moment, so that after a restore you can read which moment the cluster is at</span></div><div class="kv"><span class="k">Snapshot</span><span class="v">a consistent copy of all etcd data at one revision; it includes every Secret</span></div><div class="kv"><span class="k">Restore</span><span class="v">building an etcd data directory from a snapshot with etcdutl, into a NEW directory</span></div><div class="kv"><span class="k">RTO (Recovery Time Objective)</span><span class="v">from the incident until things run again: the longest wait you accept</span></div><div class="kv"><span class="k">RPO (Recovery Point Objective)</span><span class="v">the most minutes of recent data you accept to lose</span></div><div class="kv"><span class="k">Runbook</span><span class="v">steps to follow in an incident, each with a command, a Done criterion and a maximum time</span></div><div class="kv"><span class="k">State machine</span><span class="v">a model that remembers the current state and changes it after every command — used in 02 to see the consequence of step order</span></div></div>

<h3>📌 Summary</h3>
<ul><li>The backup-and-restore dossier has three files; each valid file is not enough — cross-check them and say which checks are documentation rules and which are team conventions.</li><li>A restore runbook is right when etcd finally reads the restore directory: stop the apiserver first, use a new directory, change the hostPath (not the flag), wait for the new etcd, and only then bring the apiserver back.</li><li>Canaries on both sides of the snapshot (before and after) are observable evidence that the cluster returned to the exact moment of the snapshot; "every step ok" is not evidence.</li><li>A pki copy has an expiry too: certificates issued by kubeadm expire after 1 year, so after a restore check expiry at once and take the pki bundle again after every renewal.</li><li>The decrypted copy of a snapshot holds every Secret: clean it up immediately and keep it out of Git.</li><li>The evidence of Milestone 4 is an RTO measured with a clock on a real restore, not a promise.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page on snapshots, restore with etcdutl and the order of stopping/starting the apiserver — the source of most checks in this lesson.</span></span></a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener"><span class="lc-ico">🛟</span><span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">How to restore a multi-member cluster from one snapshot: identity flags, a new token, why every member uses the same snapshot.</span></span></a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener"><span class="lc-ico">🔧</span><span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Compaction, defrag and the space quota — the ground of R10 and of the "looking after it" part of chapter 4.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Certificate expiry, kubeadm certs check-expiration and renew — read before doing section 7.</span></span></a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">CNCF curriculum (CKA)</span><span class="lc-sub">The official CKA exam curriculum; check which domain carries which weight before you revise.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">📚</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A list of real Kubernetes incidents told by the companies themselves — read to see that incidents are rarely where you think.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Lab + Mốc dự án 4</span>
<h2>Cuộc diễn tập sao lưu và khôi phục etcd của cụm LabFlow: kiểm chéo hồ sơ, chạy sổ tay trên máy mô phỏng, rồi chụp snapshot theo lịch và khôi phục thật trên ba máy ảo — Mốc dự án 4</h2>
<p class="lead">Năm bài của chương 4 dạy từng mảnh: đọc etcd (4.1), chụp snapshot (4.2), khôi phục (4.3), chăm sóc (4.4), diễn tập mất control plane (4.5). Bài lab này ghép chúng thành MỘT buổi làm việc: bạn chạy bộ kiểm chéo 14 phép trên hồ sơ sao lưu–khôi phục nằm trong Git, tìm 14 lỗi trong bản hỏng, chạy sổ tay khôi phục qua một máy trạng thái, để kubectl thật sinh bộ "chim hoàng yến" chứng minh khôi phục, đọc hạn chứng chỉ của bản sao pki bằng openssl — rồi làm thật trên ba máy ảo: snapshot theo lịch, đưa bản sao ra khỏi node, "xoá nhầm", khôi phục và bấm giờ. Đó là Mốc dự án 4 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-4-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-4-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 4: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">bài 4.1</a> (ba cờ chứng chỉ của etcdctl, lấy đường dẫn từ manifest static pod), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a> (snapshot nhất quán, kiểm bằng snapshot status, mã hoá và cất ngoài node, tần suất theo RPO), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a> (dừng apiserver trước; etcdutl snapshot restore vào thư mục MỚI; đổi hostPath của etcd-data; đối tượng tạo sau snapshot biến mất), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">bài 4.4</a> (quota, compaction, defrag, fsync) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">bài 4.5</a> (pki và tệp phụ nằm NGOÀI snapshot; RTO/RPO; runbook từ lần diễn tập). Bài này KHÔNG giảng lại: nó dùng cả năm bài cùng lúc, và mỗi phép kiểm ghi rõ thuộc bài nào — chỗ nào lúng túng thì quay lại đúng bài đó. Cơ chế Raft đứng sau quorum sẽ học kỹ ở khoá <a href="/courses/distributed-systems">distributed-systems</a>; dựng và xoá máy ảo bằng mã sẽ học ở <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</p></div>

<h3>1. Đề bài: ticket của buổi diễn tập</h3>
<p><strong>Tình huống minh hoạ (không phải sự việc có thật):</strong> mentor ở một dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps: "Cụm lab của đội có một bản sao lưu etcd, nằm ngay trên node control plane, và chưa ai khôi phục thử. Anh không nhận câu 'em chụp snapshot rồi'. Em nộp hai thứ: hồ sơ sao lưu–khôi phục nằm trong Git đã qua kiểm chéo; và bằng chứng một lần khôi phục THẬT — chim hoàng yến hiện đúng, ba node Ready, thời gian khôi phục đo bằng đồng hồ." Đây là kiểu việc thật của tuần đầu: làm trên cụm nháp, có người soát, và bằng chứng quý hơn lời hứa.</p>
<p>Liên tưởng: ở toà nhà của chúng ta, snapshot là bản photo sổ cái gốc. Bài lab này là buổi tập chữa cháy có đồng hồ bấm giờ — chỉ khi cả toà nhà chạy ra thật, bạn mới biết bản photo có đọc được không, cửa thoát hiểm có bị khoá không.</p>
<p>Bạn làm sáu bước; mỗi bước ôn một phần chương 4:</p>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm / chương trình trong lab này</th></tr></thead><tbody>
<tr><td>4.1</td><td>ba cờ chứng chỉ + endpoints</td><td>01 R01</td></tr>
<tr><td>4.2</td><td>mã hoá, cất ngoài node, RPO, xoay vòng</td><td>01 R01, R05–R08; bước G1–G2</td></tr>
<tr><td>4.3</td><td>etcdutl, thư mục MỚI, dừng apiserver, sửa hostPath, kubeadm-config</td><td>01 R02–R04; 02 (cả sổ tay); 03 canary; bước G3</td></tr>
<tr><td>4.4</td><td>quota ≤ 8 GiB, fsync p99, số thành viên lẻ</td><td>01 R10–R12</td></tr>
<tr><td>4.5</td><td>pki + tệp phụ ngoài snapshot, RTO, diễn tập định kỳ</td><td>01 R09, R13, R14; 04 pki; bước G4</td></tr>
</tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc hồ sơ tốt</span><span class="lz-d">01 chạy trên tot/: 14 phép kiểm, 0 lỗi</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm lỗi hồ sơ hỏng</span><span class="lz-d">01 trên hong/: 14 lỗi — bạn viết triệu chứng và chỗ sửa</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy sổ tay</span><span class="lz-d">02: máy trạng thái chạy sáu sổ tay sai và một sổ tay đúng</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Canary + pki</span><span class="lz-d">03 kubectl thật sinh canary; 04 openssl thật đọc hạn bản sao pki</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Làm thật</span><span class="lz-d">ba máy ảo: timer → canary → snapshot → ra ngoài node → xoá nhầm → khôi phục → bấm giờ</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đo, chấm, nộp</span><span class="lz-d">05 chấm hồ sơ bạn đo; tag moc-4</span></div></div>
<p><strong>Điều kiện để chạy mã trong bài:</strong> Node 22 trở lên, gói js-yaml (<code>npm install js-yaml@4</code> trong thư mục làm việc), kubectl trong PATH (chỉ cần phần client — chương trình 03 đặt KUBECONFIG trỏ vào một tệp rỗng nên không đụng cụm nào) và openssl. Mã nằm ở <code>chay/cka-4-6-lab/…</code> của kho bài; ở máy bạn hãy lưu cùng cấu trúc. Output trong bài chạy trên máy soạn (macOS arm64, Node 26.8.1, kubectl v1.34.1 chỉ client, openssl 4.1.0, ngày 10/12/2026) — máy bạn sẽ khác phiên bản, ngày giờ, nhưng cùng dạng. Mục 8 chạy trên ba máy ảo của bạn (cp1, w1, w2 — xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>) với cụm đã dựng ở bài 2.6 và đã có timer sao lưu của bài 4.2.</p>
<p><strong>Ba loại nội dung trong bài này — đừng nhầm:</strong> (1) <em>chạy thật ở máy soạn</em>: kubectl client sinh manifest, openssl dựng chứng chỉ và đọc hạn, js-yaml đọc lại tệp — có khối "output"; (2) <em>mô phỏng</em>: 01, 02, 05, 06 chạy bằng Node, dòng đầu luôn ghi rõ nó là mô phỏng/kiểm tĩnh — chúng KHÔNG phải etcd, kubeadm hay kubectl; (3) <em>lệnh cho bạn gõ trên ba máy ảo</em> ở mục 8 — máy soạn không có cụm nên không có output, chỉ có mô tả điều bạn cần thấy và tiêu chí Đạt.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Lưu <code>01-kiem-ho-so.mjs</code> và thư mục <code>tot/</code>, <code>hong/</code>. Viết vào README (3–4 dòng): mỗi phép kiểm R01–R14 bảo vệ điều gì, thuộc bài nào của chương 4, và nó là luật của tài liệu etcd/Kubernetes hay quy ước của đội.</li>
<li>Chạy 01 trên <code>hong/</code>: với MỖI dòng ✗, viết một câu "triệu chứng tôi sẽ thấy trên cụm" và một câu "tôi sửa ở đâu". Chỉ sau đó mới đối chiếu lời giải cuối bài.</li>
<li>Chạy 02 trên sáu sổ tay <code>so-tay/a…f</code>: chỉ ra nguyên nhân gốc của từng sổ tay sai, rồi viết sổ tay của cụm bạn (<code>so-tay/cua-toi.yaml</code>) chạy ra ĐẠT.</li>
<li>Chạy 03 và 04; tự tính lại bằng tay một dòng của bảng 04 với ngày cấp chứng chỉ của bạn.</li>
<li>Làm thật trên ba máy ảo (mục 8): timer → canary → snapshot → ra ngoài node → xoá nhầm → khôi phục → bấm giờ, và ghi lại từng số đo vào <code>ho-so-moc4.yaml</code>.</li>
<li>Làm hai tác vụ kiểu CKA ở mục 10 trong thời gian gợi ý.</li></ol>

<h3>2. Hồ sơ sao lưu–khôi phục là gì, và vì sao phải kiểm chéo</h3>
<p>Hồ sơ ở đây là ba tệp nằm cạnh nhau trong Git: <code>cum.yaml</code> (ảnh chụp etcd của cụm: thành viên, thư mục dữ liệu, quota, độ trễ fsync, <code>etcd.local.dataDir</code> trong kubeadm-config), <code>sao-luu.yaml</code> (lệnh snapshot, lịch, nơi cất, mã hoá, gói phụ, lần diễn tập cuối) và <code>khoi-phuc.yaml</code> (runbook từng bước). Mỗi tệp tự nó có thể "hợp lệ" mà ghép lại vẫn hỏng: runbook khôi phục vào thư mục mới nhưng kubeadm-config vẫn ghi thư mục cũ — lần nâng cấp sau kubeadm sinh lại manifest và đưa etcd về dữ liệu cũ; lịch chụp 30 phút, RPO mục tiêu 60 phút, nghe êm tai, nhưng bản chụp chạy mất vài phút nữa là hết biên. <strong>Kiểm chéo</strong> (cross-check) là đặt các tờ giấy cạnh nhau và hỏi "chỗ hẹn nhau có khớp không?". Liên tưởng: kế toán không chỉ kiểm từng sổ; họ đối chiếu sổ quỹ với sổ ngân hàng.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mái nhà: diễn tập định kỳ</span><span class="lz-v">chưa khôi phục thử thì mọi thứ bên dưới chỉ là hy vọng (R13, R14; bài 4.5)</span></div><div class="lz-layer"><span class="lz-k">Chân 1: snapshot etcd</span><span class="lz-v">chụp theo lịch, kiểm, mã hoá, cất NGOÀI node (R01, R05–R08; bài 4.2)</span></div><div class="lz-layer"><span class="lz-k">Chân 2: pki + tệp phụ</span><span class="lz-v">CA, EncryptionConfiguration, audit policy — snapshot không chứa (R09; bài 4.5)</span></div><div class="lz-layer"><span class="lz-k">Chân 3: cấu hình trong Git</span><span class="lz-v">kubeadm-config, manifest ứng dụng — dựng lại phần còn lại (R04, R09)</span></div><div class="lz-layer"><span class="lz-k">Nền: etcd khoẻ</span><span class="lz-v">quota, fsync, số thành viên lẻ (R10–R12; bài 4.4)</span></div></div>
<p>Hai chữ "quy ước đội" hay bị nhầm với "luật". Trong 14 phép của bài, phần lớn bám tài liệu etcd hoặc Kubernetes đã đọc ở chương 4 (ba cờ chứng chỉ, etcdutl thay etcdctl cho restore/status, dừng apiserver trước, thư mục mới, quota gợi ý tối đa 8 GiB, fsync p99 theo FAQ etcd). Còn hai phép là <em>quy ước tự đặt</em> của đội LabFlow, ghi nhãn rõ trong output: giữ bản cũ nhất ít nhất 24 giờ (R08) và diễn tập trong vòng 90 ngày (R13). Đội khác có thể chọn con số khác — điều không đổi là phải CÓ một con số và có người kiểm nó.</p>

<h3>3. Mã khởi đầu 1 — 01-kiem-ho-so.mjs: mười bốn phép kiểm chéo</h3>
<p>Chương trình đọc ba tệp bằng js-yaml rồi chạy 14 phép, mỗi phép in <code>✓</code> hoặc <code>✗ … ← lý do</code>. Dưới đây là <strong>đoạn trích</strong> — chạy bằng tệp đầy đủ, đừng cố gõ lại: ba dòng đầu nạp ba tệp bằng js-yaml (<code>cum</code>, <code>sl</code>, <code>kp</code>), rồi tới hàm tách cờ <code>co</code>, danh sách kết quả <code>R</code> và hai phép tiêu biểu — R01 (ba cờ chứng chỉ, bài 4.1/4.2) và R04 (ba nơi cùng nói một thư mục mới, bài 4.3); mười hai phép còn lại viết theo cùng khuôn trong tệp kèm bài. Đây là <strong>kiểm tĩnh</strong>: nó chỉ đọc văn bản, không chạy etcd hay kubeadm.</p>
<pre><code class="language-javascript">const dir = process.argv[2];
if (!dir) { console.error('cách dùng: node 01-kiem-ho-so.mjs &lt;thư-mục-hồ-sơ&gt;'); process.exit(2); }
const doc = (t) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{dir}/&#36;{t}.yaml&#96;, 'utf8'));
const cum = doc('cum'), sl = doc('sao-luu'), kp = doc('khoi-phuc');

const tach = (s) =&gt; s.trim().split(/&#92;s+/);
function co(lenh, ten) { // trả giá trị của cờ --ten (dạng --ten=giá-trị hoặc --ten giá-trị), hoặc undefined
  const t = tach(lenh);
  for (let i = 0; i &lt; t.length; i++) {
    if (t[i].startsWith(&#96;--&#36;{ten}=&#96;)) return t[i].slice(ten.length + 3);
    if (t[i] === &#96;--&#36;{ten}&#96;) return t[i + 1];
  }
}
const lenhCuaBuoc = (re) =&gt; kp.buoc.map((b) =&gt; b.lenh.replace(/&#92;s+/g, ' ')).find((l) =&gt; re.test(l));
const restore = lenhCuaBuoc(/snapshot restore/);
const GIB = 1024 ** 3;
const ngay = (s) =&gt; Math.round((new Date(String(cum.ngayHienTai)) - new Date(String(s))) / 86400000);

const R = []; // {id, bai, ten, loi?}
const kiem = (id, bai, ten, loi) =&gt; R.push({ id, bai, ten, loi });

// R01 — ba cờ chứng chỉ + endpoints (4.1, 4.2)
{ const l = sl.snapshotSave.lenh; const thieu = ['endpoints', 'cacert', 'cert', 'key'].filter((c) =&gt; !co(l, c));
  kiem('R01', '4.1/4.2', 'snapshot save có đủ --endpoints --cacert --cert --key', thieu.length ? &#96;thiếu --&#36;{thieu.join(', --')}&#96; : null); }
…
// R04 — ba nơi cùng nói một thư mục MỚI: --data-dir lúc restore, hostPath sau khi sửa, etcd.local.dataDir trong kubeadm-config (4.3)
{ const dd = co(restore, 'data-dir'); const sed = lenhCuaBuoc(/sed -i .*etcd&#92;.yaml/) ?? '';
  const hp = (sed.match(/s#path: [^#]*#path: ([^#]+)#/) ?? [])[1];
  const kb = cum.kubeadmConfig.etcdLocalDataDir; let loi = null;
  if (dd === cum.etcd.dataDir) loi = &#96;--data-dir &#36;{dd} trùng thư mục đang dùng — bài 4.3 dặn khôi phục sang tên MỚI&#96;;
  else if (hp !== dd) loi = &#96;hostPath sau khi sửa (&#36;{hp ?? 'không có'}) khác --data-dir lúc restore (&#36;{dd})&#96;;
  else if (kb !== dd) loi = &#96;etcd.local.dataDir trong kubeadm-config (&#36;{kb}) khác &#36;{dd} — lần kubeadm sinh lại manifest sẽ đưa đường dẫn về chỗ cũ&#96;;
  kiem('R04', '4.3', 'restore, hostPath và kubeadm-config cùng một thư mục MỚI', loi); }</code></pre>
<p>Hồ sơ tốt của cụm LabFlow nằm ở <code>tot/</code>; đây là phần chính của <code>tot/sao-luu.yaml</code> — nguồn của R01, R05–R09:</p>
<pre><code class="language-yaml"># sao-luu.yaml — chính sách sao lưu etcd của LabFlow (bài 4.2 và 4.5)
snapshotSave:
  lenh: &gt;-
    etcdctl --endpoints=https://127.0.0.1:2379
    --cacert=/etc/kubernetes/pki/etcd/ca.crt
    --cert=/etc/kubernetes/pki/etcd/server.crt
    --key=/etc/kubernetes/pki/etcd/server.key
    snapshot save /var/backups/etcd/.work/etcd-NOW.db
lich:
  chuKyPhut: 30
  thoiGianChayToiDaPhut: 3
  rpoMucTieuPhut: 60
giu:
  soBanTrenNode: 48
noiCat:
  - { kieu: tren-node, duongDan: /var/backups/etcd }
  - { kieu: ngoai-node, dich: "backup@may-sao-luu:/srv/labflow-etcd" }   # máy sao lưu giả định của hồ sơ mẫu
maHoa:
  truocKhiRoiNode: true
  khoaCoBanSaoNgoaiNode: true   # passphrase trên cp1 chỉ là bản LÀM VIỆC cho script; có BẢN SAO khoá ở ngoài node (trình quản lý bí mật / máy sao lưu)
goiPhu:                          # những thứ snapshot KHÔNG chứa (bài 4.5)
  pki: true
  tepPhu: true                   # EncryptionConfiguration, audit policy
  kubeadmConfigTrongGit: true
dienTap:
  lanCuoi: 2026-11-28
  rtoMucTieuPhut: 90
  rtoDoDuocPhut: 82              # số đo mẫu của hồ sơ mẫu (bài 4.5 dùng nhật ký mẫu cùng kiểu)</code></pre>
<p>Lưu ý trường <code>khoaCoBanSaoNgoaiNode</code> (R06). Tệp passphrase <code>/root/.etcd-backup.pass</code> trên cp1 chỉ là bản <em>làm việc</em> cho script mã hoá — ai có root trên cp1 vẫn đọc được mọi bản nằm trên node. Chỉ <strong>bản sao của khoá nằm ngoài node</strong> (trình quản lý bí mật, hoặc máy sao lưu) mới có ý nghĩa với các bản ngoài node: mất cp1 thì vẫn giải mã được. Vì vậy R06 hỏi "có bản sao khoá ngoài node không", chứ không hỏi "khoá nằm ở đâu".</p>
<p>Chạy trên hồ sơ tốt (số liệu trong <code>tot/cum.yaml</code> như dbSizeBytes là số ví dụ của hồ sơ mẫu, không phải số đo từ một cụm thật):</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/01-kiem-ho-so.mjs chay/cka-4-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd/kubeadm thật) — kiểm chéo hồ sơ: tot/ (3 tệp: cum, sao-luu, khoi-phuc)
✓ R01 [4.1/4.2] snapshot save có đủ --endpoints --cacert --cert --key
✓ R02 [4.3] restore/status dùng etcdutl (etcdctl bị đánh dấu deprecated)
✓ R03 [4.3] restore có --name/--initial-cluster/--initial-advertise-peer-urls khớp thành viên
✓ R04 [4.3] restore, hostPath và kubeadm-config cùng một thư mục MỚI
✓ R05 [4.2/4.5] có ít nhất một nơi cất NGOÀI node
✓ R06 [4.2] bản sao mã hoá trước khi rời node; có BẢN SAO khoá ngoài node
✓ R07 [4.2] chu kỳ + thời gian chạy ≤ RPO mục tiêu
✓ R08 [quy ước đội] bản cũ nhất còn giữ ≥ 24 giờ tuổi
✓ R09 [4.5] ngoài snapshot còn có pki, tệp phụ và kubeadm-config trong Git
✓ R10 [4.4] quota ≤ 8 GiB và db ≤ nửa quota
✓ R11 [1.3/2.5] số thành viên etcd là số lẻ
✓ R12 [4.4] fsync WAL p99 ≤ 10 ms
✓ R13 [quy ước đội] đã diễn tập khôi phục trong 90 ngày qua
✓ R14 [4.5] RTO đo được ≤ RTO mục tiêu
→ 0 lỗi / 14 phép kiểm</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "kiểm tĩnh xanh" rồi tin là khôi phục được.</strong> 14 dấu ✓ chỉ chứng minh các tờ giấy khớp nhau. Chúng không chứng minh tệp snapshot đọc được, đĩa còn chỗ, hay mật khẩu giải mã còn nằm ở đâu đó. Chính cuongthai.com từng có ngày 18/08/2026: build xanh, đẩy xanh, tráo xanh, mà backend khởi động lại vô tận và API chết 502 khoảng bảy phút — bài học "build xanh không có nghĩa là ảnh chạy được". Với sao lưu cũng vậy: <em>snapshot status in ra bảng</em> chưa có nghĩa là <em>khôi phục từ nó ra một cụm chạy được</em>. Bằng chứng duy nhất là một lần khôi phục thật — mục 8 sẽ làm điều đó.</p></div>

<h3>4. Bài tập đọc lỗi: mười bốn lỗi của hồ sơ hong/</h3>
<p>Thư mục <code>hong/</code> là bản sao của <code>tot/</code> với 14 chỗ bị sửa hỏng, mỗi phép kiểm bị đúng một lỗi. Hãy chạy 01 và đọc từng dòng ✗ như một bác sĩ đọc phim chụp. (Mã thoát của chương trình là 1 khi có lỗi — chạy trong shell sẽ thấy; không phải lỗi của chương trình.)</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/01-kiem-ho-so.mjs chay/cka-4-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd/kubeadm thật) — kiểm chéo hồ sơ: hong/ (3 tệp: cum, sao-luu, khoi-phuc)
✗ R01 [4.1/4.2] snapshot save có đủ --endpoints --cacert --cert --key ← thiếu --key
✗ R02 [4.3] restore/status dùng etcdutl (etcdctl bị đánh dấu deprecated) ← bước 1, bước 4 dùng etcdctl
✗ R03 [4.3] restore có --name/--initial-cluster/--initial-advertise-peer-urls khớp thành viên ← thiếu --initial-cluster, --initial-advertise-peer-urls
✗ R04 [4.3] restore, hostPath và kubeadm-config cùng một thư mục MỚI ← --data-dir /var/lib/etcd trùng thư mục đang dùng — bài 4.3 dặn khôi phục sang tên MỚI
✗ R05 [4.2/4.5] có ít nhất một nơi cất NGOÀI node ← mọi bản sao nằm trên node — đĩa hỏng là mất cả bản sao
✗ R06 [4.2] bản sao mã hoá trước khi rời node; có BẢN SAO khoá ngoài node ← bản sao rời node ở dạng chưa mã hoá — snapshot chứa mọi Secret của cụm
✗ R07 [4.2] chu kỳ + thời gian chạy ≤ RPO mục tiêu ← tệ nhất mất 65 phút dữ liệu (&gt; 60)
✗ R08 [quy ước đội] bản cũ nhất còn giữ ≥ 24 giờ tuổi ← chỉ giữ 3 giờ gần nhất — xoá nhầm lúc chiều thứ sáu sẽ lộ ra khi bản sao đã bị xoay vòng
✗ R09 [4.5] ngoài snapshot còn có pki, tệp phụ và kubeadm-config trong Git ← thiếu: tệp phụ (EncryptionConfiguration, audit policy)
✗ R10 [4.4] quota ≤ 8 GiB và db ≤ nửa quota ← quota 10 GiB vượt mức 8 GiB mà tài liệu etcd gợi ý làm tối đa
✗ R11 [1.3/2.5] số thành viên etcd là số lẻ ← 2 thành viên: quorum 2, chịu mất 0 — y như 1 thành viên, mà có thêm một máy có thể hỏng
✗ R12 [4.4] fsync WAL p99 ≤ 10 ms ← p99 = 18 ms — đĩa chậm hơn mức etcd khuyến nghị
✗ R13 [quy ước đội] đã diễn tập khôi phục trong 90 ngày qua ← lần cuối cách đây 162 ngày
✗ R14 [4.5] RTO đo được ≤ RTO mục tiêu ← đo 115 phút &gt; mục tiêu 90
→ 14 lỗi / 14 phép kiểm</div>
<p>Với MỖI dòng ✗, trả lời hai câu bằng lời của bạn trước khi đối chiếu lời giải: <em>"nếu tôi cứ tin hồ sơ này thì điều gì xảy ra trên cụm?"</em> và <em>"tôi sửa ở tệp nào, trường nào?"</em>. Ví dụ R06: nếu bản snapshot rời node mà chưa mã hoá, ai lấy được tệp là có toàn bộ Secret của cụm (token, mật khẩu cơ sở dữ liệu) — vì snapshot là bản chụp của cả sổ cái. Còn với khoá: tệp passphrase trên cp1 chỉ là bản làm việc; chỉ <em>bản sao khoá ngoài node</em> mới cứu được bản ngoài node khi cp1 mất.</p>

<h3>5. Mã khởi đầu 2 — 02-so-tay-khoi-phuc.mjs: sổ tay khôi phục là một máy trạng thái</h3>
<p>Hồ sơ đúng chưa đủ: thứ tự bước và hậu quả của từng bước mới là chỗ người ta hay làm hỏng lúc 3 giờ sáng. Chương trình 02 đọc một runbook (cùng định dạng <code>khoi-phuc.yaml</code>), nhận ra từng lệnh bằng biểu thức chính quy rồi cập nhật một <strong>mô hình trạng thái</strong> của node control plane: apiserver đang chạy hay đã dừng; <code>hostPath</code> của volume <code>etcd-data</code> trỏ đâu; thư mục nào có dữ liệu khôi phục; <code>--data-dir</code> trong container có khớp <code>mountPath</code> không. Cuối cùng nó trả lời câu hỏi duy nhất quan trọng: <em>etcd sẽ đọc dữ liệu nào, và canary có hiện đúng không?</em></p>
<p>Mô hình giữ đúng các quy tắc đã đọc ở bài 4.3 theo trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">Operating etcd clusters for Kubernetes</a> (dừng apiserver trước, khôi phục vào thư mục mới, đổi <code>hostPath</code> của <code>etcd-data</code>) và manifest kubeadm dùng <code>DirectoryOrCreate</code> (kiểu volume hostPath: thư mục chưa có thì kubelet tạo một thư mục trống). Nó BỎ QUA: nhiều thành viên, quorum, thời gian chạy, cache của controller, và hành vi thật của <code>etcdutl</code> với thư mục đã tồn tại. Trong mô hình, bước 4 mà khôi phục vào thư mục đang dùng bị coi là KHÔNG khôi phục; trên máy thật <code>etcdutl snapshot restore</code> thường báo lỗi vì <code>--data-dir</code> đã tồn tại (theo tài liệu etcd — hãy tự kiểm trên máy bạn), còn thư mục mới thì trống. Đoạn lõi:</p>
<pre><code class="language-javascript">  const S = { api: 'chay', hostPath: '/var/lib/etcd', flagDataDir: '/var/lib/etcd', mountPath: '/var/lib/etcd',
    thuMuc: { '/var/lib/etcd': 'cu' }, snapKiem: false, daChoEtcd: true, manifestEtcdDoi: false, khongTinCay: false, daKiemCuoi: false };
  const out = [];
  const ghi = (id, tt, msg) =&gt; out.push(&#96; &#36;{String(id).padStart(2)}. &#36;{tt.padEnd(5)} &#36;{msg}&#96;);
…
    else if ((m = l.match(/etcdutl snapshot restore &#92;S+ .*--data-dir (&#92;S+)/))) {
      const D = m[1]; const v = [];
      if (S.api !== 'dung') { S.khongTinCay = true; v.push(&#96;apiserver ĐANG &#36;{S.api === 'chay' ? 'CHẠY' : 'dừng dở (chưa chờ container biến mất)'} lúc khôi phục — trang Operating etcd clusters: có API server đang chạy thì đừng khôi phục&#96;); }
      if (!S.snapKiem) v.push('chưa kiểm snapshot trước khi đụng cụm — tệp hỏng sẽ lộ ra khi apiserver đã dừng');
      if (S.thuMuc[D]) { v.push(&#96;&#36;{D} đã có dữ liệu — bài 4.3 dặn khôi phục sang thư mục MỚI; trong MÔ HÌNH bước này bị coi là KHÔNG khôi phục; trên máy thật etcdutl thường báo lỗi vì thư mục đã tồn tại (hãy tự kiểm)&#96;); }
      else S.thuMuc[D] = 'khoi-phuc';
      ghi(b.id, v.length ? (S.khongTinCay || S.thuMuc[D] === 'cu' ? 'LỖI' : 'CẢNH') : 'ok', v.length ? v.join(' | ') : &#96;khôi phục snapshot vào &#36;{D} (thư mục mới)&#96;);
    }</code></pre>
<p>Chạy sổ tay đúng và ba sổ tay sai đầu tiên (a: không dừng apiserver; b: quên sửa hostPath; c: sửa cờ <code>--data-dir</code> mà quên volume). Ba sổ tay còn lại (d, e, f) bạn tự chạy và đọc ở mục lời giải.</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/02-so-tay-khoi-phuc.mjs chay/cka-4-6-lab/so-tay/tot.yaml chay/cka-4-6-lab/so-tay/[a-f]*.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải kubelet/etcd thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/ (mục Restoring); BỎ QUA: nhiều thành viên, quorum, thời gian, cache của controller.
== tot.yaml (RB-ETCD-01)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG → ĐẠT
== a-khong-dung-apiserver.yaml (RB-ETCD-A)
  1. ok    kiểm tệp snapshot bằng etcdutl
  4. LỖI   apiserver ĐANG CHẠY lúc khôi phục — trang Operating etcd clusters: có API server đang chạy thì đừng khôi phục
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG nhưng quá trình không đáng tin (apiserver chạy lúc khôi phục) → CHƯA ĐẠT
== b-quen-sua-hostpath.yaml (RB-ETCD-B)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd (dữ liệu cũ) → canary-truoc CÓ, canary-sau VẪN CÒN ⇒ etcd vẫn đọc dữ liệu cũ, khôi phục KHÔNG có tác dụng → CHƯA ĐẠT
== c-sua-co-data-dir-quen-volume.yaml (RB-ETCD-C)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  5. ok    đổi cờ --data-dir trong container thành /var/lib/etcd-khoi-phuc; hostPath của volume KHÔNG đổi
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: --data-dir /var/lib/etcd-khoi-phuc không có volume nào khớp ⇒ etcd lên ngay với dữ liệu RỖNG trong lớp ghi của container: canary-truoc cũng VẮNG, mọi đối tượng biến mất; thư mục khôi phục trên host bị bỏ không dùng → CHƯA ĐẠT</div>
<p>Đọc kết quả: sổ tay đúng kết thúc bằng "canary-truoc CÓ, canary-sau KHÔNG" — đúng điều cần thấy sau khôi phục. Sổ tay a nhìn bề ngoài cũng ra dữ liệu khôi phục, nhưng bộ đánh dấu "không đáng tin" bắt được việc khôi phục lúc apiserver còn chạy. Sổ tay b <em>trông như thành công</em> (mọi bước ok, apiserver lên) nhưng etcd vẫn đọc thư mục cũ — canary-sau còn nguyên, nghĩa là khôi phục không có hiệu lực. Sổ tay c nguy hiểm nhất: <code>--data-dir</code> đổi sang đường dẫn không có volume nào khớp, nên etcd lên ngay với dữ liệu RỖNG trong lớp ghi của container — canary-truoc cũng vắng, mọi đối tượng biến mất; thư mục khôi phục trên host (nằm trên đĩa) bị bỏ không dùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mọi bước "ok" mà khôi phục vẫn vô hiệu.</strong> Sổ tay b không có lệnh nào lỗi. Lỗi nằm ở thứ bạn <em>không làm</em>. Vì vậy runbook tốt luôn kết thúc bằng một phép kiểm quan sát được (canary), không phải bằng "lệnh cuối chạy xong". Đó cũng là lý do hàm <code>moc</code> của bài 4.5 chỉ ghi mốc <code>workload-ok</code> sau khi canary đúng.</p></div>

<h3>6. Mã khởi đầu 3 — canary: bằng chứng rằng khôi phục thật sự xảy ra</h3>
<p>Canary (chim hoàng yến — ngày xưa thợ mỏ mang chim vào hầm vì nó báo nguy trước con người) ở đây là hai đối tượng nhỏ, tạo ở hai thời điểm khác nhau, để một lệnh <code>kubectl get</code> sau khôi phục cho bạn biết cụm đang đọc dữ liệu của thời điểm nào:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">T1</span><span class="lz-t">Tạo canary-truoc</span><span class="lz-d">kubectl apply -f canary-truoc.yaml (kèm namespace khoi-phuc-thu)</span></div><div class="lz-step"><span class="lz-k">T2</span><span class="lz-t">Chụp snapshot</span><span class="lz-d">canary-truoc nằm TRONG bản chụp</span></div><div class="lz-step"><span class="lz-k">T3</span><span class="lz-t">Tạo canary-sau</span><span class="lz-d">kubectl apply -f canary-sau.yaml — nằm NGOÀI bản chụp</span></div><div class="lz-step"><span class="lz-k">T4</span><span class="lz-t">"Xoá nhầm"</span><span class="lz-d">kubectl delete configmap canary-truoc — sự cố của buổi tập</span></div><div class="lz-step"><span class="lz-k">T5</span><span class="lz-t">Khôi phục</span><span class="lz-d">dừng apiserver → etcdutl restore → sửa hostPath → trả apiserver</span></div><div class="lz-step"><span class="lz-k">T6</span><span class="lz-t">Đọc canary</span><span class="lz-d">canary-truoc HIỆN LẠI (xoá sau snapshot thì hiện lại), canary-sau BIẾN MẤT</span></div></div>
<p>Hai điểm cho hai chứng cứ khác nhau: canary-truoc <em>hiện lại</em> chứng minh dữ liệu đã bị thay bằng bản chụp (nó đã bị xoá ở T4, chỉ khôi phục mới đưa nó về); canary-sau <em>biến mất</em> chứng minh cụm quay về đúng thời điểm chụp chứ không phải một bản nào khác. Chương trình 03 dùng kubectl client thật (<code>--dry-run=client</code> nghĩa là chỉ sinh YAML ngay trên máy mình, không gọi API server; KUBECONFIG trỏ tệp rỗng) để sinh hai tệp YAML, đọc lại bằng js-yaml, rồi chấm ba tệp bằng chứng mẫu trong <code>bang-chung/</code> (mỗi tệp là output của <code>kubectl get configmap -n khoi-phuc-thu -o name</code> sau khôi phục):</p>
<pre><code class="language-javascript">const D = new URL('./', import.meta.url).pathname;
const env = { ...process.env, KUBECONFIG: D + 'tmp/kube-trong' };
const kc = (...a) =&gt; execFileSync('kubectl', [...a, '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });

const ns = kc('create', 'namespace', 'khoi-phuc-thu');
const truoc = kc('create', 'configmap', 'canary-truoc', '-n', 'khoi-phuc-thu', '--from-literal=moc=tao-truoc-snapshot');
const sau = kc('create', 'configmap', 'canary-sau', '-n', 'khoi-phuc-thu', '--from-literal=moc=tao-sau-snapshot');
fs.writeFileSync(D + 'canary-truoc.yaml', [ns, truoc].join('---&#92;n'));
fs.writeFileSync(D + 'canary-sau.yaml', sau);</code></pre>
<div class="out">== kubectl client sinh canary-truoc.yaml (namespace + canary-truoc) và canary-sau.yaml (--dry-run=client, không cần cụm)
# canary-truoc.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: khoi-phuc-thu
spec: {}
status: {}
---
apiVersion: v1
data:
  moc: tao-truoc-snapshot
kind: ConfigMap
metadata:
  name: canary-truoc
  namespace: khoi-phuc-thu
# canary-sau.yaml
apiVersion: v1
data:
  moc: tao-sau-snapshot
kind: ConfigMap
metadata:
  name: canary-sau
  namespace: khoi-phuc-thu
== js-yaml đọc lại chính hai tệp vừa ghi
  canary-truoc.yaml: Namespace/khoi-phuc-thu
  canary-truoc.yaml: ConfigMap/canary-truoc (namespace khoi-phuc-thu)
  canary-sau.yaml: ConfigMap/canary-sau (namespace khoi-phuc-thu)
== chấm bằng chứng sau khôi phục (MÔ PHỎNG quy tắc: đối tượng tạo SAU snapshot biến mất, TRƯỚC snapshot còn — bài 4.3 mục 7)
  sai-ca-hai.txt             3 dòng → CHƯA ĐẠT — canary-sau vẫn còn: etcd đang đọc dữ liệu CŨ (quên sửa hostPath? khôi phục chưa có hiệu lực?)
  sai-khong-con-gi.txt       1 dòng → CHƯA ĐẠT — cả hai đều vắng: snapshot chụp trước khi tạo canary-truoc, hoặc etcd đọc cụm rỗng (kiểm hostPath)
  tot.txt                    2 dòng → ĐẠT — canary-truoc còn, canary-sau vắng: cụm đang đọc dữ liệu khôi phục</div>
<p>Hai chi tiết: (1) trong mọi namespace luôn có thêm ConfigMap <code>kube-root-ca.crt</code> do controller của cụm tự tạo — nên bằng chứng thật của bạn sẽ có dòng này, và bộ chấm bỏ qua nó; (2) bằng chứng "cả hai đều vắng" có thể do snapshot chụp trước khi bạn tạo canary-truoc, hoặc do etcd đang đọc một thư mục trống — hai nguyên nhân khác nhau, cùng một triệu chứng, nên chương trình in cả hai gợi ý.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá cả namespace làm "sự cố".</strong> Nếu ở T4 bạn xoá luôn namespace <code>khoi-phuc-thu</code>, canary-sau cũng mất, và "canary-sau vắng" không còn chứng minh gì (nó vắng vì bị xoá chứ không phải vì cụm quay về T2). Chỉ xoá đúng canary-truoc. Nguyên tắc chung của mọi phép thử: biến đổi MỘT thứ, và để hai đầu mốc cùng tồn tại trước lúc thử.</p></div>

<h3>7. Mã khởi đầu 4 — bản sao pki không bất tử (openssl thật)</h3>
<p>Bài 4.5 dạy: snapshot không chứa pki; bạn cất riêng bản sao <code>/etc/kubernetes/pki</code>. Có một điều ít người nghĩ tới: <strong>chứng chỉ trong bản sao đó cũng có hạn</strong>. Theo tài liệu kubeadm, chứng chỉ client do kubeadm sinh hết hạn sau 1 năm (CA mặc định 10 năm). Nếu bản sao pki chụp lúc tạo cụm, và bạn dựng lại cụm sau 11 tháng, chứng chỉ trong đó chỉ còn vài chục ngày — hoặc đã hết. Chương trình 04 dựng một CA 10 năm và hai chứng chỉ 1 năm bằng openssl thật (trong thư mục thử, khoá đồ chơi), rồi hỏi <code>openssl x509 -checkend</code> (<code>-checkend S</code> = "chứng chỉ còn hạn sau S giây nữa không?") cho từng mốc N ngày:</p>
<pre><code class="language-javascript">ssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', W + 'ca.key', '-out', W + 'ca.crt', '-days', '3650', '-subj', '/CN=kubernetes');
…
for (const [ten, cn] of [['apiserver', 'kube-apiserver'], ['etcd-server', 'cp1']]) {
  ssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', &#96;&#36;{W}&#36;{ten}.key&#96;, '-out', &#96;&#36;{W}&#36;{ten}.csr&#96;, '-subj', &#96;/CN=&#36;{cn}&#96;);
  ssl('x509', '-req', '-in', &#96;&#36;{W}&#36;{ten}.csr&#96;, '-CA', W + 'ca.crt', '-CAkey', W + 'ca.key', '-CAcreateserial', '-days', '365', '-out', &#96;&#36;{W}&#36;{ten}.crt&#96;);
}</code></pre>
<div class="out">== openssl x509 đọc chứng chỉ vừa dựng (hạn thật theo giờ máy soạn)
ca.crt           subject=CN=kubernetes | notBefore=Dec 10 07:22:50 2026 GMT | notAfter=Dec  7 07:22:50 2036 GMT
apiserver.crt    subject=CN=kube-apiserver | notBefore=Dec 10 07:22:50 2026 GMT | notAfter=Dec 10 07:22:50 2027 GMT
etcd-server.crt  subject=CN=cp1 | notBefore=Dec 10 07:22:50 2026 GMT | notAfter=Dec 10 07:22:50 2027 GMT
== openssl x509 -checkend: dựng lại cụm từ bản sao pki chụp NGAY LÚC CẤP, sau N ngày — còn dùng được không?
  N ngày | -checkend N                    | -checkend N+30                 | kết luận
     100 | Certificate will not expire    | Certificate will not expire    | ổn
     300 | Certificate will not expire    | Certificate will not expire    | ổn
     340 | Certificate will not expire    | Certificate will expire        | còn dưới 30 ngày — phải kubeadm certs renew ngay
     364 | Certificate will not expire    | Certificate will expire        | còn dưới 30 ngày — phải kubeadm certs renew ngay
     366 | Certificate will expire        | Certificate will expire        | ĐÃ HẾT HẠN — cụm dựng lại không ai tin chứng chỉ
== CA 10 năm: sau 5 năm → Certificate will not expire (CA sống lâu hơn chứng chỉ con, nhưng ca.key là thứ phải cất kỹ)
== xác minh chuỗi: apiserver.crt do ca.crt ký
apiserver.crt: OK</div>
<p>Đọc bảng: <code>-checkend S</code> trả "will not expire" nếu chứng chỉ vẫn còn hạn sau S giây nữa. Cột thứ ba hỏi thêm 30 ngày để bắt vùng "còn dưới 30 ngày". Ngày giờ in ra là của lần chạy trên máy soạn (hôm nay là cấp); bạn chạy lại sẽ thấy ngày của bạn nhưng cùng quy luật. Trên cụm thật, kiểm bằng <code>sudo kubeadm certs check-expiration</code> và gia hạn bằng <code>sudo kubeadm certs renew all</code> (rồi khởi động lại các static pod control plane) — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> sẽ học kỹ. Hệ quả cho runbook: sau khôi phục từ bản sao pki cũ, bước kiểm đầu tiên là <code>kubeadm certs check-expiration</code>; và gói pki phải được chụp lại <em>sau mỗi lần gia hạn chứng chỉ</em> (đúng như ghi chú đầu script <code>sao-luu-pki.sh</code> ở bài 4.5).</p>

<h3>8. Trên ba máy ảo của bạn: sao lưu theo lịch và một lần khôi phục thật (lệnh cho người học — không chạy ở máy soạn)</h3>
<p><strong>Điều kiện:</strong> cụm LabFlow ba node (cp1, w1, w2) đang chạy; timer <code>etcd-snapshot.timer</code> và script <code>etcd-backup.sh</code> của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a>; script <code>khoi-phuc.sh</code> của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a>; hàm <code>moc</code> và script <code>sao-luu-pki.sh</code> của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">bài 4.5</a>; <code>etcdctl</code> và <code>etcdutl</code> cùng phiên bản đã cài trên cp1. Hai tệp <code>canary-truoc.yaml</code>, <code>canary-sau.yaml</code> là tệp 03 vừa sinh ở mục 6 (chép lên cp1). <strong>Chỉ làm trên máy ảo lab:</strong> trong vài phút khôi phục, API của cụm tắt hẳn.</p>
<p><strong>Xếp thời gian:</strong> làm G1 NGAY ĐẦU để timer bắt đầu chụp; Mốc 4 cần ít nhất ba bản do timer chụp cách nhau theo lịch (30 phút/bản nghĩa là khoảng 90 phút), nên trong lúc chờ hãy làm mục 3–7 và mục 10. Rồi G2 → G3 → G4.</p>
<div class="callout warn"><p><strong>G1 — kiểm lịch sao lưu đang chạy (trên cp1, 5 phút).</strong></p></div>
<pre><code class="language-bash"># G1 — trên cp1: kiểm lịch sao lưu của bài 4.2 đang chạy, rồi chụp tay một bản để chắc script không hỏng
systemctl list-timers etcd-snapshot.timer --no-pager
sudo systemctl start etcd-snapshot.service
sudo sh -c 'ls -l --time-style=long-iso /var/backups/etcd/etcd-*.db.gz.enc | tail -n 3'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> <code>list-timers</code> in một dòng của <code>etcd-snapshot.timer</code> có cột NEXT, LEFT và <code>etcd-snapshot.service</code> ở cột ACTIVATES; lệnh <code>systemctl start etcd-snapshot.service</code> chỉ trả về sau vài giây, không in lỗi; <code>ls</code> liệt kê ít nhất một tệp tên dạng <code>etcd-&lt;thời-điểm-UTC&gt;.db.gz.enc</code>. <strong>Đạt khi:</strong> <code>systemctl status etcd-snapshot.service</code> báo lần chạy gần nhất kết thúc <code>status=0/SUCCESS</code> và tệp mới nhất có giờ vừa tạo.</p></div>
<div class="callout warn"><p><strong>G2 — canary trước, snapshot, canary sau, rồi kéo bản sao ra khỏi node (cp1 rồi máy của bạn, 15 phút).</strong> Biến <code>SNAP</code> được chốt MỘT lần ngay sau khi chụp, rồi dùng lại đúng giá trị đó — không chạy <code>tail -n 1</code> lần nữa lúc sau, vì lúc đó timer có thể đã chụp thêm một bản mới (bài học tương tự vụ script deploy đẩy HEAD thay vì đúng SHA ở mục 12).</p></div>
<pre><code class="language-bash"># G2 — trên cp1: canary TRƯỚC → snapshot → canary SAU (hai tệp yaml là của bài, sinh bởi 03-canary.mjs)
kubectl apply -f canary-truoc.yaml
sudo systemctl start etcd-snapshot.service
SNAP="$(sudo sh -c 'ls -1 /var/backups/etcd/etcd-*.db.gz.enc | tail -n 1' | xargs basename)"; echo "$SNAP"
kubectl apply -f canary-sau.yaml
kubectl get configmap -n khoi-phuc-thu -o name

# G2b — trên máy của bạn (host): kéo bản sao RA KHỎI cp1 và kiểm sha256 (thay &lt;tên&gt; bằng dòng echo ở trên)
SNAP='&lt;tên&gt;'
mkdir -p ~/labflow-cluster/moc4/ngoai-node &amp;&amp; cd ~/labflow-cluster/moc4/ngoai-node
ssh cp1 "sudo cat /var/backups/etcd/$SNAP" &gt; "$SNAP"
ssh cp1 "sudo cat /var/backups/etcd/$SNAP.sha256" &gt; "$SNAP.sha256"
shasum -a 256 -c "$SNAP.sha256"      # Linux: sha256sum -c "$SNAP.sha256"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl apply</code> báo <code>namespace/khoi-phuc-thu created</code> và <code>configmap/canary-truoc created</code>; <code>echo "$SNAP"</code> in tên tệp <code>.db.gz.enc</code> vừa chụp; <code>kubectl apply -f canary-sau.yaml</code> báo <code>configmap/canary-sau created</code>; <code>kubectl get … -o name</code> liệt kê ba dòng dạng <code>configmap/canary-sau</code>, <code>configmap/canary-truoc</code> và <code>configmap/kube-root-ca.crt</code> (có tiền tố <code>configmap/</code>); trên máy của bạn <code>shasum -a 256 -c</code> in <code>&lt;tên tệp&gt;: OK</code>. <strong>Đạt khi:</strong> bản sao và tệp .sha256 nằm trên máy của bạn (KHÔNG chỉ trên cp1) và phép kiểm sha256 báo OK.</p></div>
<div class="callout warn"><p><strong>G3 — "xoá nhầm" rồi khôi phục (cp1, 20–40 phút).</strong> Trước hết, từ máy của bạn đưa bản sao về cp1: <code>scp ~/labflow-cluster/moc4/ngoai-node/&lt;tên&gt; cp1:/tmp/</code> (thay tên tệp và bí danh ssh cho khớp máy bạn). Hàm <code>moc</code> ghi mốc thời gian vào <code>~/drill.log</code> để G4 tính RTO.</p></div>
<pre><code class="language-bash"># G3 — "xoá nhầm" rồi khôi phục. Hàm moc là của bài 4.5. Bản sao đã được đưa về /tmp trên cp1 (scp từ host).
moc su-co
kubectl delete configmap canary-truoc -n khoi-phuc-thu
SNAP='&lt;tên&gt;'
# Passphrase: tệp /root/.etcd-backup.pass trên cp1 chỉ là bản LÀM VIỆC của script. Khi mất cp1 thật, lấy passphrase từ BẢN SAO ngoài node (trình quản lý bí mật / máy sao lưu).
sudo mkdir -p /opt/khoi-phuc
sudo openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:/root/.etcd-backup.pass -in "/tmp/$SNAP" -out /opt/khoi-phuc/etcd.db.gz
sudo gunzip -f /opt/khoi-phuc/etcd.db.gz
etcdutl snapshot status /opt/khoi-phuc/etcd.db --write-out=table
moc bat-khoi-phuc
sudo ./khoi-phuc.sh /opt/khoi-phuc/etcd.db        # script của bài 4.3
sudo crictl ps --name etcd                          # kiểm 1: pod etcd MỚI phải Running (UPTIME vài giây/phút); không có dòng nào ⇒ thêm -a
ID="$(sudo crictl ps -a --name '^etcd$' -q | head -n 1)"; sudo crictl logs "$ID" 2&gt;&amp;1 | grep -iE 'error|fatal|panic' | tail -n 10   # kiểm 2: log lỗi của etcd
sudo ls /var/lib/etcd-khoi-phuc/member              # kiểm 3: thư mục mới có dữ liệu (snap, wal)
sudo journalctl -u kubelet --since '10 min ago' --no-pager | tail -n 30   # nếu KHÔNG thấy container etcd: manifest sai, kubelet nói lý do ở đây
kubectl -n kube-system edit configmap kubeadm-config   # etcd.local.dataDir -&gt; /var/lib/etcd-khoi-phuc (ghi vào tệp kubeadm trong Git nữa)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl delete</code> báo <code>configmap "canary-truoc" deleted</code>; giải mã không in gì; <code>etcdutl snapshot status</code> in bảng có ít nhất các cột HASH, REVISION, TOTAL KEYS, TOTAL SIZE (phiên bản etcd mới có thể thêm cột); script <code>khoi-phuc.sh</code> in lại bảng đó, chạy restore, rồi <code>grep -n path:</code> cho thấy dòng của <code>etcd-data</code> đã là <code>/var/lib/etcd-khoi-phuc</code> còn dòng <code>etcd-certs</code> giữ <code>/etc/kubernetes/pki/etcd</code>; sau khoảng một đến vài phút API trả lời lại. ba lệnh kiểm cuối tập lệnh (mục tiếp theo giải thích) in container etcd đang Running, không có dòng error/fatal, và <code>snap</code>, <code>wal</code> trong thư mục mới. <strong>Đạt khi:</strong> <code>kubectl get --raw=/readyz</code> trả <code>ok</code> và <code>kubeadm-config</code> đã ghi <code>dataDir: /var/lib/etcd-khoi-phuc</code>. Nếu khôi phục hỏng giữa chừng, thư mục cũ <code>/var/lib/etcd</code> vẫn nguyên: dừng apiserver, đổi <code>hostPath</code> trở lại thư mục cũ là về hiện trạng.</p></div>
<div class="callout warn"><p><strong>Trước khi kết luận "API chưa lên" — kiểm etcd mới có thật sự đọc thư mục mới.</strong> Trên cụm thật bước này hay hỏng, và <code>kubectl</code> lỗi chưa nói lỗi nằm ở đâu. Làm theo thứ tự: (1) <code>sudo crictl ps --name etcd</code> — phải có container etcd ở trạng thái Running với UPTIME ngắn (vừa được tạo lại); (2) <code>sudo crictl logs &lt;id&gt;</code> với id ở cột đầu của lệnh (1) (tập lệnh gán sẵn vào biến <code>ID</code>) — đọc các dòng error/fatal; (3) <code>sudo ls /var/lib/etcd-khoi-phuc/member</code> — thấy <code>snap</code> và <code>wal</code> nghĩa là restore đã ghi dữ liệu vào đó. Nếu <code>crictl ps</code> (kể cả <code>-a</code>) không có container etcd: kubelet không tạo được pod vì manifest sai (YAML thụt dòng sai, <code>sed</code> không khớp, đường dẫn hostPath sai) — đọc <code>sudo journalctl -u kubelet</code> để thấy lý do. Nếu container etcd ở trạng thái Exited: lý do nằm trong <code>crictl logs</code>. Chỉ khi cả hai sạch mà <code>kubectl</code> vẫn lỗi mới nghi apiserver (<code>crictl ps --name kube-apiserver</code>; xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</p></div>
<div class="callout warn"><p><strong>G4 — kiểm kết quả, đo RTO, nhìn hạn chứng chỉ, đóng gói pki (cp1, 15 phút).</strong> Sau đó DỌN: <code>sudo rm -rf /opt/khoi-phuc /tmp/&lt;tên-tệp&gt;</code> — bản đã giải mã chứa toàn bộ Secret của cụm không được nằm lại đĩa.</p></div>
<pre><code class="language-bash"># G4 — kiểm kết quả, đo RTO, nhìn hạn chứng chỉ, đóng gói pki (trên cp1)
kubectl get --raw=/readyz
kubectl get nodes
kubectl get configmap -n khoi-phuc-thu -o name
moc workload-ok
s=$(grep ' su-co$' ~/drill.log | tail -n 1 | cut -d' ' -f1); e=$(grep ' workload-ok$' ~/drill.log | tail -n 1 | cut -d' ' -f1)
echo "RTO: $(( ( $(date -ud "$e" +%s) - $(date -ud "$s" +%s) ) / 60 )) phút"
sudo kubeadm certs check-expiration
sudo ./sao-luu-pki.sh                              # script của bài 4.5</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>/readyz</code> in <code>ok</code>; <code>kubectl get nodes</code> liệt kê cp1, w1, w2 với cột STATUS là <code>Ready</code> (worker có thể mất ít phút để về Ready); <code>get configmap -o name</code> in <code>configmap/canary-truoc</code> và <code>configmap/kube-root-ca.crt</code> nhưng KHÔNG có <code>configmap/canary-sau</code>; dòng <code>RTO: … phút</code>; <code>kubeadm certs check-expiration</code> in bảng chứng chỉ với cột thời gian còn lại; <code>sao-luu-pki.sh</code> in dấu vân tay CA và dòng XONG. <strong>Đạt khi:</strong> canary đúng như trên, ba node Ready, dấu vân tay CA trùng giá trị trong runbook, và con số RTO nhỏ hơn mục tiêu bạn tự đặt (nếu lớn hơn: ghi giải thích — bộ chấm cho điểm thật, không cho điểm "đẹp").</p></div>
<div class="callout warn"><p><strong>Chưa chắc ở mức chi tiết (kiểm trên máy bạn):</strong> định dạng đúng của bảng <code>etcdutl snapshot status</code>, thông báo của <code>etcdutl</code> khi gặp thư mục dữ liệu đã tồn tại, và thời gian worker trở lại Ready sau khôi phục phụ thuộc phiên bản và máy. Bài không khẳng định từng chữ — bạn ghi những gì thấy thật vào README.</p></div>

<h3>9. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p><strong>Bậc 1 (hướng nghĩ).</strong> Mỗi dòng ✗ của 01 trả lời câu "nếu tôi cứ tin hồ sơ này thì điều gì xảy ra trên cụm?". Hãy trả lời bằng lời của bạn trước khi tìm chỗ sửa. Với sổ tay, hãy vẽ ra giấy hai cột: "apiserver đang làm gì" và "etcd đang đọc thư mục nào" sau mỗi bước.</p>
<p><strong>Bậc 2 (chỉ chỗ).</strong> Lỗi hồ sơ nằm ở ba tệp: <code>sao-luu.yaml</code> (lệnh chụp, lịch, nơi cất, mã hoá, gói phụ, diễn tập — R01, R05–R09, R13, R14), <code>khoi-phuc.yaml</code> (công cụ, thư mục, cờ định danh, hostPath — R02–R04) và <code>cum.yaml</code> (thành viên, quota, fsync, dataDir trong kubeadm-config — R04, R10–R12). Với sổ tay: nhìn vào <em>kết quả cuối</em> trước (etcd đọc đâu?), rồi lần ngược lên bước nào gây ra.</p>
<p><strong>Bậc 3 (gần lời giải).</strong> Chạy <code>diff -r chay/cka-4-6-lab/tot chay/cka-4-6-lab/hong</code> để thấy chính xác những dòng khác nhau giữa hồ sơ tốt và hỏng; mỗi dòng khác nhau là một lỗi. Với sổ tay: so từng tệp <code>so-tay/a…f</code> với <code>so-tay/tot.yaml</code> bằng <code>diff</code> — mỗi sổ tay sai khác bản đúng đúng một bước.</p>

<h3>10. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Kỳ thi CKA là thực hành trên dòng lệnh, 2 giờ, nhiều tác vụ trên cụm thật (theo trang chính thức của Linux Foundation, đọc ngày 08/12/2026, dựa trên Kubernetes v1.37). Đề cương hiện hành không còn ghi riêng chữ "sao lưu/khôi phục etcd" — nhưng đó là việc thật của quản trị viên cụm, nên bài vẫn luyện kỹ; đừng đoán đề, hãy học việc. Hai tác vụ dưới đây luyện đúng nhịp thi: đề ngắn, thời gian gợi ý, lời giải bằng lệnh. Chúng do bài tự soạn, không phải đề thi thật.</p>
<p><strong>Đề A (10 phút).</strong> Trên node control plane của cụm kubeadm, chụp snapshot etcd vào <code>/opt/backup/etcd-snapshot.db</code> rồi xác nhận tệp hợp lệ. Gợi ý: lấy đường dẫn chứng chỉ từ manifest — <code>sudo grep -E 'cert-file|key-file|trusted-ca-file|listen-client-urls' /etc/kubernetes/manifests/etcd.yaml</code>.</p>
<p><strong>Đề B (15 phút).</strong> Có sẵn <code>/opt/backup/etcd-snapshot.db</code>. Khôi phục nó sao cho cụm đọc dữ liệu ở <code>/var/lib/etcd-from-backup</code>; tuyệt đối không xoá <code>/var/lib/etcd</code>. Gợi ý thứ tự: kiểm tệp → dừng apiserver → restore vào thư mục mới → sửa hostPath của etcd-data → trả apiserver → kiểm.</p>
<p>Bộ chấm 06 đọc các bài nộp mẫu trong <code>de-thi/</code> (danh sách lệnh, đúng và sai) và kiểm TĨNH văn bản lệnh — nó không chạy lệnh nào. Hãy viết bài nộp của riêng bạn theo cùng khuôn rồi thay tên tệp:</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/06-cham-de.mjs</code></pre>
<div class="out">KIỂM TĨNH văn bản lệnh (không chạy lệnh, không phải etcd/kubectl) — tác vụ do bài tự soạn, không phải đề thi thật.

== Đề A — bài nộp nop-a-dung.yaml
  ✓ có lệnh snapshot save vào /opt/backup/etcd-snapshot.db
  ✓ --cacert trỏ ca.crt của etcd
  ✓ --cert là chứng chỉ CLIENT (server.crt hoặc healthcheck-client.crt, không phải peer.crt)
  ✓ --key khớp --cert
  ✓ kiểm tệp bằng etcdutl snapshot status, SAU khi chụp
  → ĐẠT
== Đề A — bài nộp nop-a-sai.yaml
  ✗ có lệnh snapshot save vào /opt/backup/etcd-snapshot.db
  ✓ --cacert trỏ ca.crt của etcd
  ✗ --cert là chứng chỉ CLIENT (server.crt hoặc healthcheck-client.crt, không phải peer.crt)
  ✗ --key khớp --cert
  ✗ kiểm tệp bằng etcdutl snapshot status, SAU khi chụp
  → CHƯA ĐẠT (4/5 tiêu chí sai)
== Đề B — bài nộp nop-b-dung.yaml
  ✓ dừng apiserver (dời manifest) TRƯỚC khi restore
  ✓ restore bằng etcdutl vào /var/lib/etcd-from-backup
  ✓ hostPath của etcd-data đổi sang /var/lib/etcd-from-backup, sau khi restore
  ✓ trả apiserver SAU khi sửa manifest etcd
  ✓ không xoá /var/lib/etcd
  → ĐẠT
== Đề B — bài nộp nop-b-sai-thu-tu.yaml
  ✗ dừng apiserver (dời manifest) TRƯỚC khi restore
  ✓ restore bằng etcdutl vào /var/lib/etcd-from-backup
  ✓ hostPath của etcd-data đổi sang /var/lib/etcd-from-backup, sau khi restore
  ✓ trả apiserver SAU khi sửa manifest etcd
  ✓ không xoá /var/lib/etcd
  → CHƯA ĐẠT (1/5 tiêu chí sai)
== Đề B — bài nộp nop-b-sai-xoa-cu.yaml
  ✓ dừng apiserver (dời manifest) TRƯỚC khi restore
  ✗ restore bằng etcdutl vào /var/lib/etcd-from-backup
  ✗ hostPath của etcd-data đổi sang /var/lib/etcd-from-backup, sau khi restore
  ✗ trả apiserver SAU khi sửa manifest etcd
  ✗ không xoá /var/lib/etcd
  → CHƯA ĐẠT (4/5 tiêu chí sai)</div>
<p>Mẹo thời gian cho phòng thi: (1) đừng nhớ cờ — <code>etcdctl snapshot save -h</code> và <code>etcdutl snapshot restore -h</code> in đủ cờ trong vài giây; (2) lấy chứng chỉ từ manifest thay vì nhớ đường dẫn; (3) sau mỗi tác vụ phải có MỘT lệnh kiểm quan sát được (<code>etcdutl snapshot status</code>, <code>kubectl get --raw=/readyz</code>) — kiểm xong mới sang tác vụ khác; (4) quy định tài liệu được mở trong phòng thi: đọc trên trang thi chính thức, đừng dựa vào trí nhớ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng chứng chỉ peer để nói chuyện với etcd.</strong> Thư mục <code>/etc/kubernetes/pki/etcd/</code> có cả <code>peer.crt</code> (để các thành viên etcd nói với nhau) lẫn <code>server.crt</code> và <code>healthcheck-client.crt</code> (để client như etcdctl nói với etcd). Bài nộp <code>nop-a-sai.yaml</code> dùng <code>peer.crt</code> và quên <code>--key</code>; bộ chấm bắt cả hai. Tránh bằng cách đọc cờ <code>--cert-file</code> / <code>--key-file</code> trong chính manifest, đúng như bài 4.1.</p></div>

<h3>11. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead><tbody>
<tr><td>Đọc lỗi hồ sơ hong/</td><td>3</td><td>14 dòng ✗ (R01–R14), mỗi dòng có "triệu chứng" và "chỗ sửa" đúng: 12–14 dòng đúng = 3 điểm, 8–11 = 2, 4–7 = 1</td></tr>
<tr><td>Sổ tay khôi phục</td><td>2</td><td>nêu đúng nguyên nhân gốc của ít nhất 5 trong 6 sổ tay a–f (1 điểm) và <code>so-tay/cua-toi.yaml</code> chạy ra ĐẠT (1 điểm)</td></tr>
<tr><td>Hiểu canary và pki</td><td>1</td><td>giải thích vì sao cần CẢ canary-truoc lẫn canary-sau; tự tính lại tay một dòng của bảng 04 với ngày cấp của bạn</td></tr>
<tr><td>Làm thật trên ba máy ảo</td><td>2</td><td>G1–G4 có bằng chứng: canary đúng, ba node Ready, bản sao ngoài node có sha256 khớp; mỗi bằng chứng kèm lệnh đã dùng</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>A: bài nộp ĐẠT; B: bài nộp ĐẠT và <code>/var/lib/etcd</code> còn nguyên</td></tr>
<tr><td>README</td><td>1</td><td>ghi lệnh cho từng trường của hồ sơ; không có mật khẩu, khoá, snapshot trong repo; ghi rõ nguồn từng quy ước đội</td></tr>
</tbody></table>

<h3>12. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<p>Bộ kiểm 01 và máy trạng thái 02 là kiểm tĩnh: đọc tệp, so sánh, không chạy máy thật. Chúng rẻ và chạy được trước khi đụng cụm, nhưng có ranh giới rõ:</p>
<table><thead><tr><th>Bắt được (đã làm ở bài này)</th><th>KHÔNG bắt được (chỉ thấy khi chạy thật)</th></tr></thead><tbody>
<tr><td>lệnh snapshot thiếu cờ; restore bằng etcdctl; thư mục khôi phục trùng thư mục đang dùng</td><td>tệp snapshot hỏng, đĩa đầy giữa chừng, mật khẩu giải mã đã mất</td></tr>
<tr><td>không có bản sao ngoài node; chưa mã hoá; RPO vượt biên</td><td>đường mạng từ cp1 tới máy sao lưu bị chặn; quyền ghi ở nơi cất bị thu hồi</td></tr>
<tr><td>thiếu pki, tệp phụ hay kubeadm-config trong Git</td><td>tệp phụ có trong gói nhưng cờ của apiserver trỏ sang một đường dẫn khác</td></tr>
<tr><td>hostPath bị quên; apiserver còn chạy lúc restore</td><td>sửa nhầm dòng <code>path:</code> của volume etcd-certs thay vì etcd-data (hai volume cùng có dòng này)</td></tr>
<tr><td>chưa diễn tập quá 90 ngày; RTO đo vượt mục tiêu</td><td>runbook đúng nhưng người trực chưa từng đọc nó</td></tr>
</tbody></table>
<p>Ba chuyện thật của chính cuongthai.com, dùng làm phép <em>so sánh</em> chứ không phải cùng nguyên nhân: (1) <strong>18/08/2026</strong>, build xanh nhưng backend khởi động lại vô tận, API chết 502 khoảng bảy phút — "xanh" của công cụ không phải "chạy được" của sản phẩm; canary của mục 6 là phép thử "chạy được" của khôi phục. (2) <strong>18/08/2026</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code> — đĩa đầy; script <code>etcd-backup.sh</code> của bài 4.2 có chốt <code>MIN_FREE_MB</code> (cùng loại phòng thủ: không làm việc khi đĩa sắp hết), và quota etcd (bài 4.4) là phiên bản "đĩa đầy" của riêng etcd. (3) <strong>23/09/2026</strong> script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub — cách sửa là chốt mã commit ngay lúc bắt đầu; ở G2 bạn chốt tên bản snapshot vào biến <code>SNAP</code> ngay lúc chụp vì cùng một lý do.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — giải mã bản sao ra đĩa rồi quên dọn.</strong> Bản <code>etcd.db</code> đã giải mã chứa MỌI Secret của cụm ở dạng đọc được (trừ khi bật mã hoá Secret khi lưu — bài 5.5). Để nó trong <code>/opt/khoi-phuc</code> hay <code>/tmp</code> là biến một bản sao được mã hoá cẩn thận thành một tệp ai trên máy cũng đọc được. Dọn ngay sau khi kiểm xong (G4), và không bao giờ commit <code>*.db</code>, <code>*.enc</code>, tệp mật khẩu vào Git (<code>.gitignore</code> + bước M8 của bộ chấm).</p></div>

<h3>13. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com không có etcd: dữ liệu quý nằm trong PostgreSQL trên một VPS, và "bí mật" nằm ở tệp <code>.env</code> trên máy chủ. Phép tương đương rất sát: bản sao lưu (dump) PostgreSQL ↔ snapshot; tệp <code>.env</code> và cấu hình nginx nằm ngoài bản dump ↔ pki và tệp phụ nằm ngoài snapshot; "thử khôi phục bản sao vào một cơ sở dữ liệu trống rồi đếm bảng" ↔ canary. Khoá deploy-vps đã dạy đúng nguyên tắc này cho bản sao lưu cơ sở dữ liệu: bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4 — Bằng chứng DUY NHẤT là một cú phục hồi</a> và bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">10.5 — Thứ một bản dump cơ sở dữ liệu KHÔNG chứa</a> — ý của chúng là ý của cả chương 4, đổi tên đồ vật.</p>
<p><strong>Khi nào một VPS + script vẫn đủ?</strong> Khi một đội nhỏ chạy một ứng dụng, chấp nhận vài phút gián đoạn khi nâng cấp, và một người nắm cả hệ thống — đúng hoàn cảnh của cuongthai.com hôm nay; thêm cụm chỉ thêm thứ phải sao lưu, vá và diễn tập. <strong>Khi nào mới đáng tự quản trị cụm?</strong> Khi khách hàng bắt buộc chạy trong hạ tầng của họ (ngân hàng, viễn thông tự host — nói định tính), khi nhiều đội dùng chung và cần tách bằng namespace, quota, chính sách mạng, hoặc khi cần tự lành và cập nhật cuốn chiếu ở quy mô nhiều dịch vụ. Còn nếu chỉ cần "chạy container có tự lành" mà không có đội trực control plane, cụm managed (EKS/GKE/AKS) thường hợp lý hơn: nhà cung cấp lo phần control plane; nâng cấp, add-on, quota, lập lịch vẫn là việc của đội.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ trong Git, review như mã:</strong> <code>kubeadm.yaml</code>, script sao lưu, runbook <code>RB-ETCD-01</code> và ba tệp hồ sơ của mục 2 đều đi qua pull request; ai đổi lịch sao lưu hay đường dẫn hostPath phải được người khác soát.</li>
<li><strong>Snapshot tự động ra ngoài cụm</strong> (kho đối tượng hoặc máy sao lưu riêng), mã hoá, quyền đọc hẹp — vì bản snapshot chính là toàn bộ Secret của cụm. Có cảnh báo khi không thấy bản mới trong hai chu kỳ (khoá observability-monitoring).</li>
<li><strong>Diễn tập khôi phục định kỳ</strong> trên cụm nháp, có người KHÔNG phải tác giả runbook làm theo; kết quả (RTO đo được, chỗ runbook sai) được sửa vào runbook và lưu như bằng chứng cho kiểm toán.</li>
<li><strong>Change request</strong> (phiếu xin thay đổi, có người duyệt, có cửa sổ bảo trì) trước khi động vào control plane của cụm thật — kể cả khi chỉ là "diễn tập".</li>
<li><strong>Quyền hẹp:</strong> chạm tới node control plane hay etcd là quyền cao nhất của cụm; chỉ vài người, và có lối vào khẩn cấp (break-glass) được ghi lại.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và etcd (mức sao lưu họ cam kết: đọc tài liệu của nhà cung cấp, đừng đoán). Việc của đội vẫn còn: manifest ứng dụng trong Git để dựng lại, sao lưu dữ liệu nằm trong volume bằng công cụ riêng, và thử dựng lại từ Git.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường được giao đúng việc của bài này ở dạng nhỏ: đọc runbook, chạy phép kiểm trên cụm nháp, bấm giờ, và ghi lại <em>chỗ runbook khác thực tế</em>. Bằng chứng (output, thời gian) quý hơn lời "em làm xong rồi".</li></ul>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher):</strong> "Cụm Kubernetes cần sao lưu những gì?" <em>Trả lời mẫu:</em> dữ liệu của cụm nằm ở etcd — sao lưu bằng <code>etcdctl snapshot save</code> với ba cờ chứng chỉ; ngoài ra phải cất riêng pki và các tệp phụ (cấu hình mã hoá, audit policy) vì snapshot không chứa chúng, cộng cấu hình kubeadm và manifest ứng dụng trong Git. <em>Đào sâu:</em> "Vì sao snapshot chưa đủ?" — mất CA thì dựng lại etcd được nhưng worker không còn tin chứng chỉ; mất cấu hình mã hoá thì Secret mã hoá không đọc được. <em>Lỗi hay gặp:</em> chỉ nói "backup etcd", hoặc copy thư mục <code>/var/lib/etcd</code> khi etcd đang chạy thay vì dùng snapshot.</p>
<p><strong>Câu 2 (fresher):</strong> "Làm sao biết bản sao lưu dùng được?" <em>Trả lời mẫu:</em> khôi phục thử, và có phép thử quan sát được — tạo một đối tượng trước snapshot, một đối tượng sau, rồi sau khôi phục kiểm cái trước còn, cái sau mất. <em>Đào sâu:</em> "Vì sao cần cả đối tượng sau snapshot?" — vì nó chứng minh cụm quay về đúng thời điểm chụp, chứ không phải đang đọc dữ liệu cũ. <em>Lỗi hay gặp:</em> nghĩ <code>snapshot status</code> in ra bảng là đủ.</p>
<p><strong>Câu 3 (1–2 năm):</strong> "Cụm 3 control plane mất 2 node thì làm gì?" <em>Trả lời mẫu:</em> mất quorum nên không ghi được; khôi phục từ CÙNG một snapshot trên mọi thành viên, mỗi thành viên có <code>--name</code> và peer URL riêng, dùng chung token mới, sau khi dừng apiserver. Còn mất 1 trên 3 thì KHÔNG restore: gỡ thành viên hỏng và thêm thành viên mới. Thứ tự khi restore: (1) chặn lưu lượng ghi vào cụm cũ — dừng apiserver ở mọi control plane; (2) dừng HẲN etcd của mọi thành viên cũ, kể cả thành viên còn sống, trước khi dựng cụm mới; (3) restore cùng snapshot trên từng node vào thư mục mới; (4) khởi động đồng loạt; (5) trả apiserver. Việc này chỉ làm khi MẤT quorum; khi vẫn CÒN quorum (mất 1 trên 3) thì dùng <code>member remove</code>/<code>member add</code> — nếu chỉ còn 1 trên 3 thì hai lệnh đó không commit được. <em>Đào sâu:</em> "Vì sao còn quorum thì không restore?" — restore đưa cụm về quá khứ và vứt thay đổi mới một cách vô ích. <em>Lỗi hay gặp:</em> khôi phục một node rồi mong các node kia tự đồng bộ.</p>
<p><strong>Câu 4 (3+ năm):</strong> "Thiết kế chiến lược sao lưu–khôi phục cho cụm tự host của một ngân hàng." <em>Trả lời mẫu:</em> bắt đầu từ RPO/RTO do nghiệp vụ đặt; từ đó suy ra tần suất snapshot, nơi cất ngoài cụm, mã hoá và quyền; hồ sơ trong Git; diễn tập định kỳ có đo RTO; cảnh báo khi thiếu bản mới; GitOps để áp lại những gì tạo sau snapshot. <em>Đào sâu:</em> "Đối tượng tạo sau snapshot xử lý sao? Dữ liệu trong PersistentVolume thì sao?" — etcd chỉ giữ bản ghi trỏ tới ổ, nội dung ổ cần cơ chế sao lưu riêng. <em>Lỗi hay gặp:</em> bỏ qua dữ liệu ngoài etcd, quên khoá giải mã, không có số RTO đo thật.</p>

<h3>16. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép R15 vào 01: "tuổi của bản sao NGOÀI node mới nhất không vượt hai chu kỳ" — cần thêm trường vào <code>sao-luu.yaml</code>; viết cả hồ sơ tốt và hỏng để chứng minh phép kiểm bắt đúng.</li>
<li>Làm lại G3 trên cụm có ba control plane (nếu bạn dựng bản HA ở bài 2.5) theo trình tự nhiều thành viên của bài 4.3, và ghi lại điểm khác với cụm một node.</li>
<li>Viết một sổ tay sai thứ bảy mà bộ 02 chưa bắt được (ví dụ: sửa nhầm dòng <code>path:</code> của volume etcd-certs), rồi mở rộng mô hình để bắt nó.</li></ul>

<h3>🛠 Mốc dự án 4 — sao lưu etcd theo lịch và một lần khôi phục thật</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–3). Mốc 3 chứng minh bạn nâng cấp được cụm; mốc 4 chứng minh bạn <em>cứu</em> được cụm, và trả món nợ "khôi phục thử etcd từ bản snapshot đã đưa ra máy khác" mà phần Nâng cao của mốc 3 để lại.</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc4/</code> trong Git gồm: <code>kubeadm.yaml</code> (chép từ mốc 3, đã đổi <code>etcd.local.dataDir</code> thành thư mục khôi phục, không có token), <code>etcd-backup.sh</code> + <code>etcd-snapshot.service</code> + <code>etcd-snapshot.timer</code> (từ bài 4.2), <code>canary-truoc.yaml</code>, <code>canary-sau.yaml</code>, <code>hoso/tot/</code> (ba tệp hồ sơ của CỤM CỦA BẠN), <code>ho-so-moc4.yaml</code> (số đo thật), <code>docs/runbook-RB-ETCD-01.yaml</code>, <code>docs/kiem-ho-so.txt</code> (output 01 trên hồ sơ của bạn, 0 lỗi), <code>docs/canary.txt</code>, <code>docs/drill.log</code>, <code>docs/cham-moc4.txt</code> và <code>README.md</code>.</li>
<li><code>node 01-kiem-ho-so.mjs hoso/tot</code> in 0 lỗi TRƯỚC khi bạn khôi phục.</li>
<li>Timer chụp snapshot theo lịch; ba bản liên tiếp do timer chụp đều qua <code>etcdutl snapshot status</code>; ít nhất một bản nằm NGOÀI node với sha256 khớp bản trên node; bản rời node đã mã hoá.</li>
<li>Một lần khôi phục thật bằng <code>etcdutl</code> vào thư mục MỚI; canary-truoc hiện lại, canary-sau vắng; ba node Ready; RTO đo từ hai mốc <code>su-co</code> và <code>workload-ok</code> trong <code>drill.log</code>.</li>
<li>Runbook <code>RB-ETCD-01</code> có mã, điều kiện kích hoạt, người phụ trách, dấu vân tay CA, và mỗi bước có tiêu chí Đạt.</li>
<li><code>node 05-cham-moc4.mjs ho-so-moc4.yaml</code> in <code>Điểm: 10/10</code>; nếu RTO vượt mục tiêu, <code>rto.giaiThich</code> ghi rõ vì sao (tối thiểu 20 ký tự) — điểm đo thật, đừng chỉnh số cho đẹp.</li>
<li>README liệt kê lệnh đã cho ra từng trường của <code>ho-so-moc4.yaml</code>, một đoạn ngắn "điều gì ngoài kế hoạch đã xảy ra", và trường <code>deTai</code> với mã đề tài (a–e) cùng một dòng theo bảng dưới.</li>
<li>Repo có tag <code>moc-4</code>; <code>.gitignore</code> loại <code>*.db</code>, <code>*.enc</code>, <code>*.pass</code>; <code>git ls-files</code> không có snapshot hay mật khẩu.</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Chạy G3 lần hai nhưng với bản snapshot cũ hơn một giờ, và ghi lại những đối tượng nào "hiện lại" hay "biến mất" so với lần một (xem bảng ba nhóm kết quả ở bài 4.3, mục 7).</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Một "thông báo sao lưu" 5 dòng cho cả nhóm: bao lâu chụp một lần, nếu cụm hỏng thì nhóm mất tối đa bao nhiêu phút dữ liệu demo, ai có quyền khôi phục khi bạn vắng</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>RPO/RTO mục tiêu kèm lý do nghiệp vụ, một mẫu change request cho buổi khôi phục, và vì sao hai phép R08, R13 là quy ước đội chứ không phải luật của tài liệu</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Đặt một canary trong namespace của MỖI đội; ghi lại: quota hay NetworkPolicy tạo sau snapshot sẽ mất, nên chúng phải nằm trong Git (chương 8 dạy quota; tạm hiểu: hạn mức tài nguyên tối đa một namespace được dùng)</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Nhãn và taint của node w2 là đối tượng Node nằm trong etcd (chương 7 dạy taint; tạm hiểu: nhãn "cấm xếp pod lên node này trừ pod có giấy phép"): ghi lại chúng trước và sau khôi phục có giống nhau không</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: dữ liệu nào của đề tài nằm TRONG etcd, dữ liệu nào nằm NGOÀI (PersistentVolume, cơ sở dữ liệu), và bản sao lưu của mốc này che được phần nào</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-ho-so.mjs</code> trên hồ sơ của bạn in 0 lỗi trước khi khôi phục.</li><li><code>kubectl get nodes</code>: ba node Ready; canary-truoc có, canary-sau không; <code>/readyz</code> trả ok.</li><li><code>05-cham-moc4.mjs</code> in <code>Điểm: 10/10</code> và README ghi lệnh cho từng trường.</li><li>Repo có tag <code>moc-4</code>; không snapshot, mật khẩu hay khoá nào nằm trong Git.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-4</code></li><li>tệp <code>docs/kiem-ho-so.txt</code> và dòng cuối của <code>docs/cham-moc4.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp bạn phải điền:</p>
<pre><code class="language-yaml"># MẪU do bài TỰ ĐẶT để thử bộ chấm — KHÔNG phải số đo thật. Hồ sơ thật bạn tự điền từ lệnh ở mục 8 của bài.
deTai: e
lich:
  chuKyPhut: 30                    # chu kỳ trong etcd-snapshot.timer
  snapshots:                       # ls -l trong /var/backups/etcd, etcdutl snapshot status, sha256sum
    - { ten: etcd-20261210T020000Z, luc: "2026-12-10T02:00:00Z", revision: 41234, kiemStatus: ok, sha256TrenNode: 522b726bb10612a84118ec97c9adfecf6e7cf646dca6d62ad9cc3b3c8ac37c21, sha256NgoaiNode: 522b726bb10612a84118ec97c9adfecf6e7cf646dca6d62ad9cc3b3c8ac37c21 }
    - { ten: etcd-20261210T023000Z, luc: "2026-12-10T02:30:00Z", revision: 41377, kiemStatus: ok, sha256TrenNode: 107a88f7e49933e059108c3ad1c2cac7078183b90b76be8861d80ff08e5978a2, sha256NgoaiNode: 107a88f7e49933e059108c3ad1c2cac7078183b90b76be8861d80ff08e5978a2 }
    - { ten: etcd-20261210T030000Z, luc: "2026-12-10T03:00:00Z", revision: 41502, kiemStatus: ok, sha256TrenNode: d7a9f0d86e28e75f3422400fc4f4e91c0d290686e0f4ed81be9e03519e8c636f, sha256NgoaiNode: d7a9f0d86e28e75f3422400fc4f4e91c0d290686e0f4ed81be9e03519e8c636f }
maHoa: { truocKhiRoiNode: true }
canary: { truocConSauKhoiPhuc: true, sauConSauKhoiPhuc: false }   # kubectl get configmap -n khoi-phuc-thu -o name, SAU khi khôi phục
khoiPhuc:
  congCu: etcdutl
  thuMucMoi: /var/lib/etcd-khoi-phuc
  hostPathDaDoi: true
  nodes: { cp1: Ready, w1: Ready, w2: Ready }   # kubectl get nodes, cột STATUS
rto: { suCo: "2026-12-10T14:00:00Z", workloadOk: "2026-12-10T14:19:00Z", mucTieuPhut: 45, giaiThich: "" }   # hai mốc từ drill.log (hàm moc, bài 4.5)
runbook: { ma: RB-ETCD-01, dieuKienKichHoat: "kubectl get --raw=/readyz lỗi VÀ etcd báo dữ liệu hỏng", nguoiPhuTrach: Cuong, dauVanTayCA: "ghi sha256 của ca.crt", buocCoTieuChiDat: true }
biMat: { snapshotTrongGit: false, matKhauTrongRepo: false }   # git ls-files | grep -E '&#92;.db|&#92;.enc'; git grep -i -E 'passphrase|&#92;.pass'</code></pre>
<p>Bộ chấm chạy trên hồ sơ mẫu (để thấy dạng) và trên hồ sơ lỗi mẫu; sau đó bạn chạy trên hồ sơ của mình:</p>
<pre><code class="language-bash">node chay/cka-4-6-lab/05-cham-moc4.mjs chay/cka-4-6-lab/ho-so-moc4-mau.yaml
node chay/cka-4-6-lab/05-cham-moc4.mjs chay/cka-4-6-lab/ho-so-moc4-loi.yaml</code></pre>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc4-mau.yaml, đề tài e

✓ M1 snapshot theo lịch (≥ 3 bản, khoảng cách ≤ 1,5 chu kỳ) 1/1 3 bản, chu kỳ 30 phút
✓ M2 mọi snapshot đã kiểm bằng etcdutl snapshot status 1/1 ổn
✓ M3 bản ngoài node trùng sha256 với bản trên node 1/1 cả hai nơi khớp
✓ M4 mã hoá trước khi rời node 1/1 có
✓ M5 canary: trước còn, sau vắng 2/2 trước còn ✓; sau vắng ✓
✓ M6 etcdutl, thư mục MỚI, hostPath đổi, mọi node Ready 1/1 ổn
✓ M7 RTO đo từ hai mốc drill.log 2/2 19 phút so với mục tiêu 45
✓ M8 runbook đủ trường; snapshot và mật khẩu không vào Git 1/1 ổn

Điểm: 10/10</div>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc4-loi.yaml, đề tài e

✗ M1 snapshot theo lịch (≥ 3 bản, khoảng cách ≤ 1,5 chu kỳ) 0/1 etcd-20261210T023000Z → etcd-20261210T030000Z cách 100 phút (&gt; 45)
✗ M2 mọi snapshot đã kiểm bằng etcdutl snapshot status 0/1 chưa kiểm: etcd-20261210T030000Z
✗ M3 bản ngoài node trùng sha256 với bản trên node 0/1 không khớp/không có: etcd-20261210T030000Z
✗ M4 mã hoá trước khi rời node 0/1 bản sao rời node chưa mã hoá
✗ M5 canary: trước còn, sau vắng 1/2 trước còn ✓; canary-sau VẪN CÒN ⇒ khôi phục không có hiệu lực
✗ M6 etcdutl, thư mục MỚI, hostPath đổi, mọi node Ready 0/1 công cụ etcdctl; thư mục không mới; hostPath chưa đổi; node: w1=NotReady
✗ M7 RTO đo từ hai mốc drill.log 1/2 80 phút so với mục tiêu 45 — vượt mà không giải thích
✗ M8 runbook đủ trường; snapshot và mật khẩu không vào Git 0/1 runbook thiếu dauVanTayCA; bước chưa có tiêu chí Đạt; snapshot nằm trong Git

Điểm: 2/10</div>
<p>Gói nộp (chạy trong thư mục <code>labflow-cluster/moc4</code>; thay <code>&lt;đường dẫn&gt;</code> bằng nơi bạn lưu bài):</p>
<pre><code class="language-bash">mkdir -p labflow-cluster/moc4/docs &amp;&amp; cd labflow-cluster/moc4
cp ~/labflow-cluster/moc3/kubeadm.yaml .
cp &lt;đường dẫn&gt;/ho-so-moc4.yaml &lt;đường dẫn&gt;/canary-truoc.yaml &lt;đường dẫn&gt;/canary-sau.yaml .
printf '*.db&#92;n*.enc&#92;n*.pass&#92;n' &gt; .gitignore
node &lt;đường dẫn&gt;/05-cham-moc4.mjs ho-so-moc4.yaml | tee docs/cham-moc4.txt
git add . &amp;&amp; git commit -m "Mốc 4: sao lưu etcd theo lịch và một lần khôi phục thật"
git tag moc-4
git ls-files | grep -E '&#92;.(db|enc|pass)$' || echo "OK: không có snapshot/mật khẩu trong Git"</code></pre>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>(1) Mười bốn lỗi của hong/</strong> — mỗi dòng: phép kiểm, tệp và trường, triệu chứng nếu tin hồ sơ, cách sửa.</p>
<table><thead><tr><th>Phép</th><th>Tệp / trường</th><th>Triệu chứng trên cụm</th><th>Cách sửa</th></tr></thead><tbody>
<tr><td>R01</td><td>sao-luu.yaml / snapshotSave.lenh</td><td>thiếu <code>--key</code>: lệnh chụp bị etcd từ chối ở bước TLS, timer chạy mà không ra bản sao nào</td><td>thêm <code>--key=/etc/kubernetes/pki/etcd/server.key</code></td></tr>
<tr><td>R02</td><td>khoi-phuc.yaml / bước 1 và 4</td><td>dùng <code>etcdctl</code> cho status/restore, đường bị đánh dấu deprecated và sẽ bị gỡ</td><td>đổi sang <code>etcdutl snapshot status</code> / <code>restore</code></td></tr>
<tr><td>R03</td><td>khoi-phuc.yaml / bước 4</td><td>thiếu <code>--initial-cluster</code> và <code>--initial-advertise-peer-urls</code>, và <code>--name cp-1</code> không khớp thành viên: member trong dữ liệu mới mang tên/peer URL sai</td><td>điền đủ ba cờ lấy từ <code>etcd.yaml</code>, tên là <code>cp1</code></td></tr>
<tr><td>R04</td><td>khoi-phuc.yaml / bước 4 + cum.yaml / kubeadmConfig</td><td>restore vào <code>/var/lib/etcd</code> (thư mục đang dùng, mất đường lui), hostPath sửa sang thư mục khác, kubeadm-config còn dataDir cũ</td><td>một thư mục MỚI cho cả ba nơi (<code>/var/lib/etcd-khoi-phuc</code>)</td></tr>
<tr><td>R05</td><td>sao-luu.yaml / noiCat</td><td>mọi bản sao nằm trên cp1: đĩa cp1 hỏng là mất cả cụm lẫn bản sao</td><td>thêm nơi <code>ngoai-node</code></td></tr>
<tr><td>R06</td><td>sao-luu.yaml / maHoa</td><td>bản sao rời node chưa mã hoá: lộ mọi Secret nếu kho bị đọc</td><td><code>truocKhiRoiNode: true</code>, <code>khoaCoBanSaoNgoaiNode: true</code> (có bản sao khoá ngoài node; passphrase trên cp1 chỉ là bản làm việc)</td></tr>
<tr><td>R07</td><td>sao-luu.yaml / lich</td><td>chu kỳ 60 + thời gian chạy 5 = 65 phút &gt; RPO 60: lúc xấu nhất mất hơn mục tiêu</td><td>rút chu kỳ (ví dụ 30 phút) hoặc nới RPO có chủ ý</td></tr>
<tr><td>R08</td><td>sao-luu.yaml / giu</td><td>chỉ giữ 3 bản × 60 phút = 3 giờ: xoá nhầm phát hiện sau một buổi thì bản sao đã bị xoay vòng</td><td>giữ đủ ≥ 24 giờ (48 bản × 30 phút)</td></tr>
<tr><td>R09</td><td>sao-luu.yaml / goiPhu</td><td>thiếu tệp phụ: khôi phục xong mà Secret mã hoá không đọc được</td><td>đưa EncryptionConfiguration và audit policy vào gói pki</td></tr>
<tr><td>R10</td><td>cum.yaml / quotaBackendBytes</td><td>quota 10 GiB vượt mức 8 GiB tài liệu etcd gợi ý tối đa</td><td>đặt lại ≤ 8 GiB (mặc định 2 GiB)</td></tr>
<tr><td>R11</td><td>cum.yaml / thanhVien</td><td>2 thành viên: quorum 2, mất 1 là mất ghi — không bền hơn 1 thành viên</td><td>dùng 1 hoặc 3 thành viên</td></tr>
<tr><td>R12</td><td>cum.yaml / fsyncP99Ms</td><td>p99 fsync 18 ms &gt; 10 ms: đĩa chậm, rủi ro mất leader và timeout</td><td>chuyển etcd sang đĩa nhanh hơn; đo lại (bài 4.4)</td></tr>
<tr><td>R13</td><td>sao-luu.yaml / dienTap.lanCuoi</td><td>lần diễn tập cuối cách 162 ngày: runbook có thể đã cũ</td><td>diễn tập lại, ghi ngày mới</td></tr>
<tr><td>R14</td><td>sao-luu.yaml / dienTap.rtoDoDuocPhut</td><td>RTO đo 115 phút &gt; mục tiêu 90</td><td>tìm giai đoạn dài nhất (bài 4.5) và rút ngắn, hoặc nới mục tiêu có lý do</td></tr>
</tbody></table>
<p><strong>(2) Ba sổ tay còn lại và sáu nguyên nhân gốc.</strong> Output của d, e, f (cùng lần chạy với mục 5):</p>
<div class="out">== d-restore-vao-thu-muc-cu.yaml (RB-ETCD-D)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. LỖI   /var/lib/etcd đã có dữ liệu — bài 4.3 dặn khôi phục sang thư mục MỚI; trong MÔ HÌNH bước này bị coi là KHÔNG khôi phục; trên máy thật etcdutl thường báo lỗi vì thư mục đã tồn tại (hãy tự kiểm)
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: hostPath /var/lib/etcd-khoi-phuc không có dữ liệu khôi phục (mô hình: bước 4 không khôi phục) và manifest kubeadm dùng DirectoryOrCreate nên kubelet tạo thư mục trống ⇒ theo mô hình, etcd lên với dữ liệu rỗng, mọi đối tượng biến mất (suy luận của mô hình, chưa đo) → CHƯA ĐẠT
== e-khong-cho-etcd-moi.yaml (RB-ETCD-E)
  1. ok    kiểm tệp snapshot bằng etcdutl
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. ok    khôi phục snapshot vào /var/lib/etcd-khoi-phuc (thư mục mới)
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  7. CẢNH  trả apiserver khi chưa chắc etcd mới đã lên — apiserver sẽ báo lỗi nối etcd và thử lại, gây nhiễu lúc đọc log
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG → ĐẠT (kèm 1 cảnh báo)
== f-khong-kiem-snapshot.yaml (RB-ETCD-F)
  2. ok    dời manifest apiserver ra ngoài thư mục kubelet theo dõi → kubelet bắt đầu dừng container
  3. ok    chờ tới khi không còn container kube-apiserver
  4. CẢNH  chưa kiểm snapshot trước khi đụng cụm — tệp hỏng sẽ lộ ra khi apiserver đã dừng
  5. ok    đổi hostPath của volume etcd-data: /var/lib/etcd → /var/lib/etcd-khoi-phuc; kubelet sẽ tạo lại pod etcd
  6. ok    chờ container etcd mới (id khác id cũ) xuất hiện
  7. ok    trả manifest apiserver về — kubelet khởi động lại apiserver
  8. ok    kiểm cuối: /readyz và danh sách ConfigMap canary
   kết quả: etcd đọc /var/lib/etcd-khoi-phuc (dữ liệu khôi phục) → canary-truoc CÓ, canary-sau KHÔNG → ĐẠT (kèm 1 cảnh báo)</div>
<p>Sáu nguyên nhân gốc: <strong>a</strong> thiếu hai bước dừng apiserver; <strong>b</strong> thiếu bước đổi hostPath nên etcd đọc thư mục cũ; <strong>c</strong> đổi cờ <code>--data-dir</code> thay vì hostPath nên etcd lên ngay với dữ liệu rỗng, canary-truoc cũng vắng, mọi đối tượng biến mất; thư mục khôi phục trên host bị bỏ không dùng; <strong>d</strong> restore vào thư mục đang dùng: trong mô hình bước 4 bị coi là không khôi phục (trên máy thật etcdutl thường báo lỗi vì thư mục đã tồn tại — hãy tự kiểm), còn thư mục mới thì trống, nên mô hình suy ra etcd lên với dữ liệu rỗng (suy luận của mô hình, không phải số đo); <strong>e</strong> không chờ etcd mới nên apiserver lên sớm (ĐẠT nhưng có cảnh báo: log nhiễu); <strong>f</strong> không kiểm snapshot trước khi dừng apiserver (ĐẠT nhưng có cảnh báo: nếu tệp hỏng, bạn phát hiện khi cụm đã tắt). Hai sổ tay e và f vẫn ra ĐẠT vì quy tắc mô hình chỉ coi là hỏng khi kết quả sai — đó là ranh giới của kiểm tĩnh: cảnh báo vẫn là việc bạn phải đọc.</p>
<p><strong>(3) Lời giải hai tác vụ CKA.</strong></p>
<pre><code class="language-bash"># Đề A — lời giải
sudo mkdir -p /opt/backup
sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db --write-out=table</code></pre>
<pre><code class="language-bash"># Đề B — lời giải (trên node control plane)
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db
sudo mkdir -p /etc/kubernetes/manifests-tam
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /etc/kubernetes/manifests-tam/
while [ -n "$(sudo crictl ps --name kube-apiserver -q)" ]; do sleep 2; done
sudo etcdutl snapshot restore /opt/backup/etcd-snapshot.db --data-dir /var/lib/etcd-from-backup
sudo sed -i 's#^&#92;( *path: &#92;)/var/lib/etcd$#&#92;1/var/lib/etcd-from-backup#' /etc/kubernetes/manifests/etcd.yaml
sudo grep -n 'path:' /etc/kubernetes/manifests/etcd.yaml
sudo mv /etc/kubernetes/manifests-tam/kube-apiserver.yaml /etc/kubernetes/manifests/
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 2; done; echo APISERVER-OK</code></pre>
<p><strong>(4) Đối chiếu hồ sơ của bạn với mẫu.</strong> Nếu 05 cho ít hơn 10/10, mỗi dòng ✗ nói rõ trường nào thiếu: M1 (khoảng cách giữa ba bản liên tiếp), M2 (đã chạy snapshot status chưa), M3 (sha256 hai nơi), M4 (mã hoá), M5 (từng điểm cho canary-truoc và canary-sau), M6 (công cụ, thư mục, hostPath, node), M7 (hai mốc <code>su-co</code>/<code>workload-ok</code> và so với mục tiêu), M8 (runbook và rò bí mật). Hồ sơ lỗi mẫu cố ý sai ở cả tám nhóm — hãy tự tìm nguyên nhân từng dòng trước khi sửa hồ sơ của mình.</p>

<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li><strong>Bài 4.7</strong> kiểm tra chương 4 ngay sau bài này.</li><li><strong>Chứng chỉ:</strong> bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> (cây PKI) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> (gia hạn): nối thẳng với mục 7 của bài này.</li><li><strong>Mã hoá Secret khi lưu và audit:</strong> bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a> — lý do tệp phụ phải nằm trong gói sao lưu.</li><li><strong>Khi kubectl không trả lời:</strong> bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> (control plane hỏng, crictl) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (phương pháp gỡ lỗi).</li><li><strong>Vận hành thật:</strong> bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> (sao lưu etcd theo lịch trong dự án cuối khoá) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a> (ngày diễn tập).</li><li><strong>Đọc thêm:</strong> khoá <a href="/courses/observability-monitoring">observability-monitoring</a> (cảnh báo khi thiếu bản sao mới), <a href="/courses/incident-response">incident-response</a> (chạy sự cố có người chỉ huy), <a href="/courses/distributed-systems">distributed-systems</a> (Raft đứng sau etcd). Lộ trình nghề: <a href="/roadmap/devops">roadmap DevOps</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-kiem-ho-so.mjs</code> trên <code>tot/</code> rồi trên <code>hong/</code>; chọn ba dòng ✗ và viết "triệu chứng" + "chỗ sửa" cho mỗi dòng.</li><li>Sửa MỘT lỗi trong bản sao của <code>hong/</code> (ví dụ R07) rồi chạy lại để thấy số lỗi giảm đúng một.</li><li>Chạy 02 trên <code>so-tay/b-quen-sua-hostpath.yaml</code>; trả lời: mọi bước đều "ok" mà vì sao kết quả vẫn CHƯA ĐẠT?</li><li>Chạy 04 và tự tính: nếu chứng chỉ của bạn cấp cách đây 200 ngày, bản sao pki chụp lúc cấp còn dùng được thêm bao nhiêu ngày?</li><li>Nếu đã có ba máy ảo: làm G1 và để timer chạy cho tới khi có ba bản.</li></ol><p><strong>Đạt khi:</strong> bạn nói được bằng lời vì sao <em>canary-sau vắng</em> chứng minh khôi phục, và bản chạy lại của 01 sau khi sửa R07 in một dòng ✓ ở R07 và 13 dòng ✗ còn lại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Cross-check (kiểm chéo)</span><span class="v">đặt nhiều tệp cạnh nhau và hỏi chúng có khớp nhau không — bắt lỗi mà từng tệp riêng lẻ không có</span></div><div class="kv"><span class="k">Canary (chim hoàng yến)</span><span class="v">đối tượng nhỏ tạo ở thời điểm biết trước, để sau khôi phục đọc ra cụm đang ở thời điểm nào</span></div><div class="kv"><span class="k">Snapshot (ảnh chụp etcd)</span><span class="v">bản chụp nhất quán của toàn bộ dữ liệu etcd tại một revision; chứa cả Secret</span></div><div class="kv"><span class="k">Restore (khôi phục)</span><span class="v">dựng thư mục dữ liệu etcd từ snapshot bằng etcdutl, vào thư mục MỚI</span></div><div class="kv"><span class="k">RTO (Recovery Time Objective — thời gian khôi phục mục tiêu)</span><span class="v">từ lúc sự cố tới lúc chạy lại: chấp nhận chờ tối đa bao lâu</span></div><div class="kv"><span class="k">RPO (Recovery Point Objective — điểm khôi phục mục tiêu)</span><span class="v">chấp nhận mất tối đa bao nhiêu phút dữ liệu gần nhất</span></div><div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">các bước làm theo, mỗi bước có lệnh, tiêu chí Đạt và thời gian tối đa</span></div><div class="kv"><span class="k">State machine (máy trạng thái)</span><span class="v">mô hình nhớ trạng thái hiện tại và đổi nó sau mỗi lệnh — dùng ở 02 để thấy hậu quả của thứ tự bước</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Hồ sơ sao lưu–khôi phục gồm ba tệp; mỗi tệp hợp lệ chưa đủ — phải kiểm chéo và ghi rõ phép nào là luật của tài liệu, phép nào là quy ước của đội.</li><li>Sổ tay khôi phục đúng khi etcd cuối cùng đọc thư mục khôi phục: dừng apiserver trước, thư mục mới, đổi hostPath (không đổi cờ), chờ etcd mới, rồi mới trả apiserver.</li><li>Canary hai đầu mốc (trước và sau snapshot) là bằng chứng quan sát được rằng cụm quay về đúng thời điểm chụp; "mọi bước ok" thì chưa phải bằng chứng.</li><li>Bản sao pki cũng có hạn: chứng chỉ kubeadm cấp hết hạn sau 1 năm, nên sau khôi phục kiểm hạn ngay và chụp lại pki sau mỗi lần gia hạn.</li><li>Bản giải mã của snapshot chứa mọi Secret: dọn ngay, không đưa vào Git.</li><li>Bằng chứng của Mốc 4 là một con số RTO đo bằng đồng hồ trên lần khôi phục thật, không phải lời hứa.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức về snapshot, restore bằng etcdutl và thứ tự dừng/khởi động apiserver — nguồn của hầu hết phép kiểm trong bài.</span></span></a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener"><span class="lc-ico">🛟</span><span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Cách khôi phục cụm nhiều thành viên từ một snapshot: cờ định danh, token mới, vì sao mọi thành viên dùng cùng một snapshot.</span></span></a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener"><span class="lc-ico">🔧</span><span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Compaction, defrag và hạn mức dung lượng — nền của R10 và phần "chăm sóc" của chương 4.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn chứng chỉ, kubeadm certs check-expiration và renew — đọc trước khi làm mục 7.</span></span></a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">CNCF curriculum (CKA)</span><span class="lc-sub">Đề cương chính thức của kỳ thi CKA; kiểm xem mảng nào chiếm bao nhiêu phần trăm trước khi ôn.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">📚</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố Kubernetes thật do chính các công ty kể lại — đọc để thấy sự cố hiếm khi nằm ở chỗ bạn nghĩ.</span></span></a>
</div>
`,
    },
    {
      title: "4.7 — Chapter 4 quiz (8 questions)|||4.7 — Kiểm tra Chương 4 (8 câu)",
      slug: "cka-4-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 4: chứng chỉ etcdctl, sức khoẻ cả cụm, snapshot và những gì nó không chứa, thứ tự khôi phục, khi còn đa số thì không khôi phục, NOSPACE, thứ tự cứu control plane và cụm làm gì lúc đó.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.7 · Quiz</span>
<h2>Check what stuck: eight questions on backing up, restoring and rescuing etcd</h2>
<p class="lead">Eight scenario questions that follow chapter 4 in order: the three certificate flags and reading etcd health (4.1), where a snapshot lives and what it holds (4.2), the order of a restore and when NOT to restore (4.3), the NOSPACE alarm (4.4), and the order of rescuing a control plane and what the cluster does meanwhile (4.5). You have just done the combined lab and Milestone 4 (4.6); this quiz re-checks the whole chapter before you move on to chapter 5. Answer from memory first, then read the explanation of all eight, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 3 (a backup on the same disk as the thing it protects, and missing the certificates altogether) and question 5 (restoring a snapshot on a cluster that still has a majority). The questions need no cluster; only the practice at the bottom does (the three machines of lab <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why the <code>--cacert</code> of etcdctl must be the etcd CA and not the cluster CA, and where to read its path.</li>
<li>I can read the result of <code>endpoint health</code> and <code>endpoint status</code> and say why <code>--cluster</code> is needed.</li>
<li>I can say what a snapshot holds and what it does NOT hold, and where a backup must live to survive a node losing its disk.</li>
<li>I can list the order of a restore: stop the apiserver, restore with <code>etcdutl snapshot restore</code> into a new directory, change the hostPath, bring etcd and then the apiserver back, restart the rest.</li>
<li>I can compute the Raft majority of 3 and 5 members and decide when to restore and when to just remove and add a member.</li>
<li>I remember compact, defrag, disarm for NOSPACE, and the rescue order: etcd, apiserver, then the rest.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I have the right tool, so I just run it" (and its mirror, "the cluster is red, so restore now").</strong> Several questions share one root: the right tool used at the wrong moment or in the wrong place does harm. A green <code>endpoint health</code> on one address does not say the whole cluster is healthy (question 2); a snapshot on the same disk does not survive that disk dying (question 3); a restore is strong medicine, so do not use it while a majority remains (question 5); <code>alarm disarm</code> before <code>defrag</code> only raises the alarm again, and NOSPACE usually does not mean "nobody compacted", because kube-apiserver compacts by itself every 5 minutes by default, so look for what writes too much or for fragmentation (question 6); fixing the reddest part instead of the one at the root of the chain (question 7). Before each command ask: "what is the state now, and is this command right for that state?". Re-read section 5 of lesson 4.1 and section 6 of lesson 4.3 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Talking to etcd</span><span class="lz-d">Three certificate flags read from the manifest; the etcd CA, not the cluster CA; whole-cluster health needs <code>--cluster</code>.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Snapshots</span><span class="lz-d">One consistent capture, checked with status, encrypted, kept off the node; pki and the encryption key backed up apart.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Restoring</span><span class="lz-d">Stop the apiserver, new directory, change the hostPath, every member from one snapshot; with a majority left, do not restore.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Maintenance</span><span class="lz-d">Compact, defrag one member at a time, then disarm; fast disks; watch the metrics.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Disaster drill</span><span class="lz-d">Look and freeze, then etcd, apiserver, the rest; measure the real recovery time; write the runbook.</span></div>
<div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Lab + Milestone 4</span><span class="lz-d">Grade a backup dossier, run the restore notebook and do one real restore.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 5</span><span class="lz-v">CNI on the new node, add-ons, workloads — compare with Git</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4</span><span class="lz-v">scheduler, controller-manager, nodes reporting Ready</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3</span><span class="lz-v">kube-apiserver — the one front desk, checked at /readyz</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2</span><span class="lz-v">etcd — the ledger, data restored from a snapshot kept off the node</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1</span><span class="lz-v">kubelet + container runtime — the floor manager must be alive to read the static pod manifests</span></div>
</div>
<p>The stack above is the dependency chain you use in question 7: fix from layer 1 upward, because each layer is healthy only when the one below it is.</p>
<h3>The calculations behind the answers (really run)</h3>
<p>Three questions have numbers or an order that a machine can check. The program <code>chay/cka-4-7-quiz/tao-quiz.mjs</code> runs them and also generates the question file. First, the Raft majority (questions 2 and 5): this is only arithmetic, there is no etcd. The program prints in Vietnamese, so here is a key to the labels: <code>PHÉP TÍNH</code> = calculation, <code>đa số</code> = majority, <code>chịu mất</code> = tolerates losing, <code>thành viên</code> = members, <code>câu 5</code> = question 5, <code>CÒN đa số</code> = a majority remains, <code>MẤT đa số</code> = the majority is lost. This is the original output, unchanged.</p>
<div class="out">PHÉP TÍNH (không phải etcd) — đa số = ⌊n/2⌋+1
n=1: đa số 1, chịu mất 0 thành viên
n=3: đa số 2, chịu mất 1 thành viên
n=5: đa số 3, chịu mất 2 thành viên
câu 5: cụm 3 thành viên, còn 2 -&gt; CÒN đa số: không khôi phục snapshot, gỡ thành viên chết rồi thêm thành viên mới
câu 5 (biến thể): còn 1/3 -&gt; mất đa số: khôi phục từ snapshot (mọi thành viên cùng một snapshot)</div>
<p>Next, question 4: the program reads two hand-written etcd manifests with js-yaml (<code>etcd-cau4-dung.yaml</code> and <code>etcd-cau4-typo.yaml</code>) and checks the three places that name the data directory. This is a static check of files, not a real kubelet or etcd. Key to the Vietnamese labels in the original output: <code>KIỂM TĨNH YAML</code> = static YAML check, <code>thư mục khôi phục</code> = restore directory, <code>khớp</code> = matches, <code>ĐÚNG</code> = right (etcd reads the restored directory), <code>SAI</code> = wrong (the restored data is not mounted into the container).</p>
<div class="out">KIỂM TĨNH YAML (không phải kubelet hay etcd thật) — thư mục khôi phục = /var/lib/etcd-khoi-phuc
Pod/etcd-cp1 (etcd-cau4-dung.yaml): --data-dir=/var/lib/etcd mountPath=/var/lib/etcd hostPath=/var/lib/etcd-khoi-phuc | data-dir khớp mountPath: true | hostPath là thư mục khôi phục: true -&gt; ĐÚNG (etcd đọc thư mục khôi phục)
Pod/etcd-cp1 (etcd-cau4-typo.yaml): --data-dir=/var/lib/etcd-khoi-phuc mountPath=/var/lib/etcd hostPath=/var/lib/etcd | data-dir khớp mountPath: false | hostPath là thư mục khôi phục: false -&gt; SAI (dữ liệu khôi phục không được gắn vào container)</div>
<p>Last, question 6: a NOSPACE simulation runs the three orders. It keeps the rule "compaction drops history but the file does not shrink; only defrag reclaims it; over the quota means NOSPACE" from the <a href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">etcd v3.5 maintenance page</a>; it ignores bbolt, Raft and multiple members, and the KiB figures and the way it compares "file + extra write" with the quota are the lesson's assumptions. Do not read it as a measurement of real etcd. Key to the Vietnamese labels in the original output: <code>MÔ PHỎNG</code> = simulation, <code>đang dùng</code> = in use, <code>ghi thử</code> = trial write, <code>được</code> = allowed, <code>dựng lại</code> = raised again, <code>VẪN NOSPACE</code> = still NOSPACE, <code>ghi được</code> = writable.</p>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc theo etcd.io/docs/v3.5/op-guide/maintenance/, số KiB là giả định
B compact,defrag,disarm: compact (đang dùng 152, file 1000) -&gt; defrag (file 152) -&gt; alarm disarm -&gt; ghi thử: được (file 182) =&gt; ghi được
C compact,disarm       : compact (đang dùng 152, file 1000) -&gt; alarm disarm -&gt; ghi thử: file 1000+30 &gt; quota 1000 -&gt; alarm NOSPACE dựng lại =&gt; VẪN NOSPACE
A disarm,compact       : alarm disarm -&gt; compact (đang dùng 152, file 1000) -&gt; ghi thử: file 1000+30 &gt; quota 1000 -&gt; alarm NOSPACE dựng lại =&gt; VẪN NOSPACE</div>
<h3>With cuongthai.com: what one VPS needs from this, and when</h3>
<p>cuongthai.com runs Docker Compose on one VPS, with no etcd and no control plane to lose. Its "ledger" is PostgreSQL, and the same questions of this chapter still apply: where the backup sits relative to the VPS disk, whether anyone has restored it as a test, and what happens when the disk fills (the deploy that died on <code>no space left on device</code> on 18/08/2026, with 1.8 GB left on the VPS disk during a Next.js build, is in the same "ran out of room" family as question 6 but has a different cause: there the whole machine disk was full at build time, while in question 6 it is the quota of one database file that is exceeded). Chapter 4 does not ask you to install etcd for cuongthai.com; it teaches the right questions for any "ledger": keep a copy off the machine, restore it once as a test, watch the space. Running etcd yourself is worth it only when a company hosts its own cluster (a bank, an enterprise customer) instead of using a managed one. Write three lines in your own words: where the PostgreSQL backup of cuongthai.com sits today, and when you last tested a restore.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"How do you back up etcd?" (intern/fresher, question 3) <code>etcdctl snapshot save</code> with the three certificate flags, checked with <code>etcdutl snapshot status</code>, encrypted, stored off the node; back up <code>/etc/kubernetes/pki</code> and the Secret encryption key separately. Follow-up: "is a snapshot enough to rebuild the cluster?" No, it holds neither the CA nor the files on the node. Common mistake: "I took it, so I am safe" with no word about a restore drill.</li>
<li>"What happens when etcd loses quorum?" (intern/fresher to 1–2 years, questions 5 and 8) The majority is ⌊n/2⌋+1; a cluster of 3 survives losing 1, a cluster of 5 survives losing 2. Without a majority it stops writing; with one, remove the failed member and add a new one instead of restoring. Follow-up: "why must every member restore from the same snapshot?" Because a restore overwrites the member ID and cluster ID and creates a new cluster. Common mistake: restoring while the cluster is healthy.</li>
<li>"etcd reports NOSPACE; what do you do?" (1–2 years, question 6) Compact, defrag one member at a time, then disarm, and find what is writing so much. Follow-up: "why not raise the quota?" The etcd page suggests 8 GiB as a maximum, and raising it only treats the symptom. Common mistake: disarm before defrag.</li>
<li>"The control plane is gone entirely; in what order do you rescue it?" (3+ years, questions 7 and 8) Look and freeze changes, etcd from the off-node snapshot, the apiserver, then scheduler, controller-manager and nodes, then CNI and workloads against Git; measure the recovery time and write the runbook after the drill. Follow-up: "do the pods on the workers die?" No, but nothing changes and nothing is replaced. Common mistake: fixing the scheduler first because it is the "reddest".</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Back up etcd on a schedule, encrypted, kept outside the cluster; the decryption key and the Secret encryption key are kept apart, with a second person who knows where.</li>
<li>Rehearse the restore regularly on a test cluster, measure the real recovery time (RTO) and write it into the runbook; a runbook nobody has typed is treated as not valid.</li>
<li>Know the numbers behind NOSPACE: the default quota is 2 GiB (<code>--quota-backend-bytes</code>), and kube-apiserver compacts on its own every 5 minutes (<code>--etcd-compaction-interval</code>, <code>0</code> turns it off). So NOSPACE is usually something writing far too much (an event storm, a runaway controller, huge objects) or a file left fragmented, not a forgotten compaction. Both defaults depend on the version: check them with <code>kube-apiserver --help</code> and the etcd manifest of the version you run.</li>
<li>Alert on the etcd file size against its quota, on fsync latency and on a missing member, so nobody has to rescue it at midnight.</li>
<li>Any command that writes straight into etcd (<code>put</code>, <code>del</code>) needs a change request; daily work uses read commands only.</li>
<li>Managed clusters (EKS/GKE/AKS): the provider runs etcd; read their documentation to learn what they back up, and still back up your own manifests (in Git) and your own volume data.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons and note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example <code>02-mtls.mjs</code> of 4.1 or the NOSPACE simulation of 4.4).</li>
<li>Run <code>node chay/cka-4-7-quiz/tao-quiz.mjs</code> and change the order inside the <code>chay</code> function of question 6 to see what each order gives.</li>
<li>On your three machines, say aloud without the lessons: which command shows that the etcd cluster still has a majority, and which shows that the etcd file is nearing its quota.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say why each wrong option of questions 3, 5 and 7 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Snapshot</span><span class="v">A file capturing etcd data at one consistent moment; it holds API objects, not node files such as pki.</span></div>
<div class="kv"><span class="k">Quorum</span><span class="v">⌊n/2⌋+1 members; without it etcd stops writing.</span></div>
<div class="kv"><span class="k">hostPath</span><span class="v">A volume pointing at a real folder on the node; the one place to change when restoring into a new directory.</span></div>
<div class="kv"><span class="k">NOSPACE</span><span class="v">The alarm raised when the etcd file passes its quota; the cluster is left read-and-delete only.</span></div>
<div class="kv"><span class="k">Compaction</span><span class="v">Dropping the old versions of keys; it does not make the file smaller.</span></div>
<div class="kv"><span class="k">Defragmentation</span><span class="v">Rebuilding the file to reclaim free space; a member doing it cannot serve.</span></div>
<div class="kv"><span class="k">RTO / RPO</span><span class="v">Acceptable recovery time / acceptable data loss, measured by the age of the snapshot.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">A step-by-step guide that has been typed out on a lab cluster.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>etcdctl needs the etcd CA, a client certificate and key, read from the manifest; check the whole cluster with <code>--cluster</code>.</li>
<li>A snapshot is data, not the whole node: pki, manifests and the encryption key need their own backup, and every copy must leave the node.</li>
<li>Restore: stop the apiserver, use <code>etcdutl snapshot restore</code> (the <code>etcdctl</code> one is deprecated since etcd 3.5) into a new directory, change only the hostPath, every member from one snapshot.</li>
<li>With a majority left, do not restore: remove the dead member and add a new one.</li>
<li>NOSPACE: compact, defrag one member at a time, then disarm; find what is writing.</li>
<li>Rescue a control plane along the dependency chain toward its root; meanwhile running pods keep running but the cluster is frozen.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page behind questions 3, 4 and 6: snapshot, restore and the order of stopping the apiserver.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd v3.5 — Disaster recovery</span><span class="lc-sub">The restore page: every member from one snapshot, the bootstrap flags and the integrity checks.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd v3.5 — Maintenance</span><span class="lc-sub">Compaction, defragmentation, the space quota and alarms, behind question 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-6-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cluster administration · 4.6 Chapter 4 lab + Milestone 4</span><span class="lc-sub">The combined lab and Milestone 4 you just finished; this quiz re-checks the chapter before chapter 5.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về sao lưu, khôi phục và cứu etcd</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 4: ba cờ chứng chỉ và cách đọc sức khoẻ cụm etcd (4.1), snapshot nằm ở đâu và gồm gì (4.2), thứ tự khôi phục và khi nào KHÔNG khôi phục (4.3), cảnh báo NOSPACE (4.4), thứ tự cứu control plane và cụm làm gì lúc đó (4.5). Bài lab tổng hợp và Mốc 4 (4.6) bạn vừa làm xong; quiz này kiểm lại cả chương trước khi sang chương 5. Hãy trả lời từ trí nhớ trước, rồi đọc lời giải của cả tám câu, kể cả câu bạn đã đúng.</p>
<div class="callout ok"><p>Mục tiêu 7/8. Hai câu tốn kém nhất ngoài đời: câu 3 (bản sao lưu nằm cùng đĩa với thứ nó bảo vệ, và thiếu hẳn phần chứng chỉ) và câu 5 (khôi phục snapshot trên một cụm vẫn còn đa số). Các câu không cần cụm; chỉ phần thực hành cuối bài cần ba máy ảo của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao <code>--cacert</code> của etcdctl phải là CA của etcd chứ không phải CA cụm, và lấy đường dẫn từ đâu.</li>
<li>Tôi đọc được kết quả của <code>endpoint health</code> và <code>endpoint status</code> và biết vì sao phải thêm <code>--cluster</code>.</li>
<li>Tôi kể được snapshot có gì và KHÔNG có gì, và bản sao lưu cần nằm ở đâu để sống sót khi node mất đĩa.</li>
<li>Tôi liệt kê được thứ tự khôi phục: dừng apiserver, khôi phục bằng <code>etcdutl snapshot restore</code> vào thư mục mới, đổi hostPath, bật etcd rồi apiserver, khởi động lại phần còn lại.</li>
<li>Tôi tính được đa số Raft của cụm 3 và 5 thành viên và quyết được khi nào khôi phục, khi nào chỉ gỡ và thêm thành viên.</li>
<li>Tôi nhớ thứ tự compact, defrag, disarm khi gặp NOSPACE, và thứ tự cứu: etcd, apiserver, rồi phần còn lại.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi có đúng công cụ, nên chỉ cần chạy nó" (và mặt kia: "cụm đỏ, vậy khôi phục ngay").</strong> Nhiều câu chung một gốc: công cụ đúng dùng sai thời điểm hay sai chỗ thì gây hại. <code>endpoint health</code> xanh trên một địa chỉ chưa nói cả cụm khoẻ (câu 2); snapshot lưu cùng đĩa không cứu được khi đĩa hỏng (câu 3); khôi phục là thuốc mạnh, đừng dùng khi cụm còn đa số (câu 5); <code>alarm disarm</code> trước <code>defrag</code> chỉ dựng lại báo động, và NOSPACE thường không có nghĩa là "chưa ai compact", vì kube-apiserver tự compact mỗi 5 phút theo mặc định, nên hãy tìm thứ ghi quá nhiều hoặc phần phân mảnh (câu 6); sửa thứ đỏ nhất thay vì thứ nằm ở gốc chuỗi (câu 7). Trước mỗi lệnh, hỏi: "trạng thái hiện tại là gì, và lệnh này đúng với trạng thái đó chưa?". Đọc lại mục 5 của bài 4.1 và mục 6 của bài 4.3 nếu bạn thấy bất ngờ.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Nói chuyện với etcd</span><span class="lz-d">Ba cờ chứng chỉ lấy từ manifest; CA của etcd, không phải CA cụm; sức khoẻ cả cụm cần <code>--cluster</code>.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Snapshot</span><span class="lz-d">Chụp một lần nhất quán, kiểm bằng status, mã hoá, cất ngoài node; pki và khoá mã hoá sao lưu riêng.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Khôi phục</span><span class="lz-d">Dừng apiserver, thư mục mới, đổi hostPath, mọi thành viên cùng một snapshot; còn đa số thì không khôi phục.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Bảo trì</span><span class="lz-d">Compact, defrag từng thành viên, rồi disarm; đĩa nhanh; theo dõi chỉ số.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Diễn tập thảm hoạ</span><span class="lz-d">Nhìn và đóng băng, rồi etcd, apiserver, phần còn lại; đo thời gian khôi phục; viết runbook.</span></div>
<div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Lab + Mốc 4</span><span class="lz-d">Chấm hồ sơ sao lưu, chạy sổ tay khôi phục và làm một lần khôi phục thật.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 5</span><span class="lz-v">CNI trên node mới, add-on, workload — đối chiếu với Git</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4</span><span class="lz-v">scheduler, controller-manager, các node báo Ready</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3</span><span class="lz-v">kube-apiserver — quầy lễ tân duy nhất, kiểm bằng /readyz</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2</span><span class="lz-v">etcd — sổ cái, dữ liệu khôi phục từ snapshot ngoài node</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1</span><span class="lz-v">kubelet + container runtime — quản lý tầng phải sống để đọc manifest static pod</span></div>
</div>
<p>Sơ đồ tầng ở trên là chuỗi phụ thuộc bạn dùng ở câu 7: sửa từ tầng 1 lên, mỗi tầng chỉ khoẻ khi tầng dưới nó đã khoẻ.</p>
<h3>Các phép tính đứng sau đáp án (chạy thật)</h3>
<p>Ba câu có con số hoặc thứ tự mà máy kiểm được. Chương trình <code>chay/cka-4-7-quiz/tao-quiz.mjs</code> chạy chúng và cũng sinh tệp câu hỏi. Đầu tiên, phép tính đa số Raft (câu 2 và 5): đây chỉ là phép tính, không có etcd.</p>
<div class="out">PHÉP TÍNH (không phải etcd) — đa số = ⌊n/2⌋+1
n=1: đa số 1, chịu mất 0 thành viên
n=3: đa số 2, chịu mất 1 thành viên
n=5: đa số 3, chịu mất 2 thành viên
câu 5: cụm 3 thành viên, còn 2 -&gt; CÒN đa số: không khôi phục snapshot, gỡ thành viên chết rồi thêm thành viên mới
câu 5 (biến thể): còn 1/3 -&gt; mất đa số: khôi phục từ snapshot (mọi thành viên cùng một snapshot)</div>
<p>Kế đến, câu 4: chương trình đọc hai manifest etcd tự viết bằng js-yaml (<code>etcd-cau4-dung.yaml</code> và <code>etcd-cau4-typo.yaml</code>) và kiểm ba nơi nói về thư mục dữ liệu. Đây là kiểm tĩnh trên tệp, không phải kubelet hay etcd thật.</p>
<div class="out">KIỂM TĨNH YAML (không phải kubelet hay etcd thật) — thư mục khôi phục = /var/lib/etcd-khoi-phuc
Pod/etcd-cp1 (etcd-cau4-dung.yaml): --data-dir=/var/lib/etcd mountPath=/var/lib/etcd hostPath=/var/lib/etcd-khoi-phuc | data-dir khớp mountPath: true | hostPath là thư mục khôi phục: true -&gt; ĐÚNG (etcd đọc thư mục khôi phục)
Pod/etcd-cp1 (etcd-cau4-typo.yaml): --data-dir=/var/lib/etcd-khoi-phuc mountPath=/var/lib/etcd hostPath=/var/lib/etcd | data-dir khớp mountPath: false | hostPath là thư mục khôi phục: false -&gt; SAI (dữ liệu khôi phục không được gắn vào container)</div>
<p>Cuối cùng, câu 6: mô phỏng NOSPACE chạy ba thứ tự. Nó giữ quy tắc "compaction bỏ lịch sử nhưng file không nhỏ lại; chỉ defrag mới thu file; vượt hạn mức thì NOSPACE" theo trang <a href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">bảo trì etcd v3.5</a>; nó bỏ qua bbolt, Raft và nhiều thành viên, còn số KiB và cách so "file + phần ghi thêm" với hạn mức là giả định của bài. Đừng đọc nó như số đo của etcd thật.</p>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc theo etcd.io/docs/v3.5/op-guide/maintenance/, số KiB là giả định
B compact,defrag,disarm: compact (đang dùng 152, file 1000) -&gt; defrag (file 152) -&gt; alarm disarm -&gt; ghi thử: được (file 182) =&gt; ghi được
C compact,disarm       : compact (đang dùng 152, file 1000) -&gt; alarm disarm -&gt; ghi thử: file 1000+30 &gt; quota 1000 -&gt; alarm NOSPACE dựng lại =&gt; VẪN NOSPACE
A disarm,compact       : alarm disarm -&gt; compact (đang dùng 152, file 1000) -&gt; ghi thử: file 1000+30 &gt; quota 1000 -&gt; alarm NOSPACE dựng lại =&gt; VẪN NOSPACE</div>
<h3>Với cuongthai.com: một VPS cần gì ở đây, và khi nào mới cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, không có etcd và không có control plane để mất. Thứ "sổ cái" của nó là PostgreSQL, và cùng những câu hỏi của chương này vẫn áp dụng: bản sao lưu nằm ở đâu so với đĩa của VPS, đã ai khôi phục thử chưa, và đĩa đầy thì chuyện gì xảy ra (lần deploy chết giữa chừng vì <code>no space left on device</code> ngày 18/08/2026, đĩa VPS còn 1,8 GB lúc build Next.js, cùng họ "hết chỗ" với câu 6 nhưng khác nguyên nhân: ở đó cả đĩa của máy đầy lúc build, còn ở câu 6 là hạn mức của một file cơ sở dữ liệu bị vượt). Chương 4 không đòi bạn lắp etcd cho cuongthai.com; nó dạy bạn đặt đúng câu hỏi cho bất cứ "sổ cái" nào: cất bản sao ngoài máy, khôi phục thử một lần, canh dung lượng. Việc tự quản trị etcd chỉ đáng khi một công ty tự host cụm (ngân hàng, khách hàng doanh nghiệp) thay vì dùng cụm managed. Hãy viết ba dòng bằng lời của bạn: bản sao PostgreSQL của cuongthai.com hiện nằm ở đâu, và bạn khôi phục thử lần cuối khi nào.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Bạn sao lưu etcd thế nào?" (intern/fresher, câu 3) <code>etcdctl snapshot save</code> với ba cờ chứng chỉ, kiểm bằng <code>etcdutl snapshot status</code>, mã hoá, cất ra ngoài node; sao lưu riêng <code>/etc/kubernetes/pki</code> và khoá mã hoá Secret. Đào sâu: "snapshot có đủ để dựng lại cụm không?" Không, vì nó không chứa CA và các tệp trên node. Lỗi hay gặp: nói "chụp xong là yên tâm" mà không nhắc diễn tập khôi phục.</li>
<li>"etcd mất quorum thì sao?" (intern/fresher đến 1–2 năm, câu 5 và 8) Đa số là ⌊n/2⌋+1; cụm 3 chịu mất 1, cụm 5 chịu mất 2. Mất đa số thì ngừng ghi; còn đa số thì gỡ thành viên hỏng và thêm thành viên mới thay vì khôi phục. Đào sâu: "vì sao mọi thành viên phải khôi phục từ cùng một snapshot?" Vì khôi phục ghi đè member ID và cluster ID, tạo một cụm mới. Lỗi hay gặp: khôi phục khi cụm vẫn khoẻ.</li>
<li>"etcd báo NOSPACE, bạn làm gì?" (1–2 năm, câu 6) Compact, defrag từng thành viên, rồi disarm, và tìm thứ đang ghi nhiều. Đào sâu: "vì sao không tăng hạn mức?" Vì trang etcd gợi ý tối đa 8 GiB và đó chỉ chữa triệu chứng. Lỗi hay gặp: disarm trước defrag.</li>
<li>"Control plane chết hoàn toàn, bạn cứu theo thứ tự nào?" (3+ năm, câu 7 và 8) Nhìn và đóng băng thay đổi, etcd từ snapshot ngoài node, apiserver, rồi scheduler/controller-manager/node, rồi CNI và workload so với Git; đo thời gian khôi phục và viết runbook sau diễn tập. Đào sâu: "pod trên worker có chết không?" Không, nhưng không có thay đổi hay thay thế nào. Lỗi hay gặp: sửa scheduler trước vì nó "đỏ nhất".</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Sao lưu etcd tự động theo lịch, mã hoá, cất ngoài cụm; khoá giải mã và khoá mã hoá Secret cất riêng, có người thứ hai biết.</li>
<li>Diễn tập khôi phục theo định kỳ trên cụm thử, đo thời gian thật (RTO) và ghi vào runbook; runbook nào chưa ai gõ thì coi như chưa hợp lệ.</li>
<li>Biết các con số đứng sau NOSPACE: hạn mức mặc định là 2 GiB (<code>--quota-backend-bytes</code>), và kube-apiserver tự compact mỗi 5 phút (<code>--etcd-compaction-interval</code>, <code>0</code> là tắt). Vì vậy NOSPACE thường do thứ gì đó ghi quá nhiều (bão event, controller chạy mất kiểm soát, đối tượng quá lớn) hoặc file bị phân mảnh, không phải do quên compact. Cả hai mặc định đều phụ thuộc phiên bản: tự kiểm bằng <code>kube-apiserver --help</code> và manifest etcd của phiên bản bạn đang chạy.</li>
<li>Cảnh báo dung lượng file etcd so với hạn mức, độ trễ fsync và mất thành viên, để không phải cứu lúc nửa đêm.</li>
<li>Mọi lệnh ghi thẳng vào etcd (<code>put</code>, <code>del</code>) cần phiếu thay đổi; công việc hằng ngày chỉ dùng lệnh đọc.</li>
<li>Cụm managed (EKS/GKE/AKS): nhà cung cấp lo etcd; bạn đọc tài liệu của họ để biết họ sao lưu gì, và vẫn tự sao lưu manifest (Git) và dữ liệu ổ đĩa của mình.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm bài trắc nghiệm không mở bài học, ghi lại các câu sai.</li>
<li>Với mỗi câu sai, mở bài được nêu trong lời giải và chạy lại chương trình của bài đó (ví dụ <code>02-mtls.mjs</code> của 4.1 hay mô phỏng NOSPACE của 4.4).</li>
<li>Chạy <code>node chay/cka-4-7-quiz/tao-quiz.mjs</code> và đổi thứ tự trong hàm <code>chay</code> của câu 6 để tự thấy mỗi thứ tự cho kết quả gì.</li>
<li>Trên ba máy ảo của bạn, nói to không nhìn bài: lệnh nào cho biết cụm etcd còn đa số, và lệnh nào cho biết file etcd sắp chạm hạn mức.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói được vì sao từng phương án sai của câu 3, 5 và 7 sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Snapshot (bản chụp)</span><span class="v">Tệp chụp dữ liệu etcd ở một thời điểm nhất quán; chứa đối tượng API, không chứa tệp trên node như pki.</span></div>
<div class="kv"><span class="k">Quorum (đa số)</span><span class="v">⌊n/2⌋+1 thành viên; thiếu nó thì etcd ngừng ghi.</span></div>
<div class="kv"><span class="k">hostPath (thư mục của node)</span><span class="v">Volume trỏ vào một thư mục thật trên node; chỗ duy nhất cần đổi khi khôi phục vào thư mục mới.</span></div>
<div class="kv"><span class="k">NOSPACE (hết hạn mức dung lượng)</span><span class="v">Alarm khi file etcd vượt hạn mức; cụm chỉ còn đọc và xoá.</span></div>
<div class="kv"><span class="k">Compaction (nén lịch sử)</span><span class="v">Bỏ các bản cũ của khoá; không làm file nhỏ lại.</span></div>
<div class="kv"><span class="k">Defragmentation (chống phân mảnh)</span><span class="v">Dựng lại file để thu hồi chỗ trống; thành viên đang làm thì không phục vụ được.</span></div>
<div class="kv"><span class="k">RTO / RPO</span><span class="v">Thời gian khôi phục chấp nhận được / lượng dữ liệu chấp nhận mất, đo bằng tuổi của snapshot.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay vận hành)</span><span class="v">Bản hướng dẫn từng bước đã được gõ thử trên cụm lab.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>etcdctl cần CA của etcd, chứng chỉ client và khoá, lấy từ manifest; kiểm sức khoẻ cả cụm bằng <code>--cluster</code>.</li>
<li>Snapshot là dữ liệu chứ không phải cả node: pki, manifest và khoá mã hoá cần sao lưu riêng, và mọi bản sao phải ra khỏi node.</li>
<li>Khôi phục: dừng apiserver, dùng <code>etcdutl snapshot restore</code> (bản của <code>etcdctl</code> đã deprecated từ etcd 3.5) vào thư mục mới, chỉ đổi hostPath, mọi thành viên cùng một snapshot.</li>
<li>Còn đa số thì không khôi phục: gỡ thành viên chết và thêm thành viên mới.</li>
<li>NOSPACE: compact, defrag từng thành viên, rồi disarm; tìm thứ đang ghi.</li>
<li>Cứu control plane theo chuỗi phụ thuộc về phía gốc; trong lúc đó pod đang chạy vẫn chạy nhưng cụm bị đóng băng.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức đứng sau câu 3, 4 và 6: snapshot, khôi phục và thứ tự dừng apiserver.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd v3.5 — Disaster recovery</span><span class="lc-sub">Trang về khôi phục: mọi thành viên cùng một snapshot, cờ khởi tạo, kiểm tính toàn vẹn.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd v3.5 — Maintenance</span><span class="lc-sub">Compaction, defrag, hạn mức dung lượng và alarm, đứng sau câu 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-6-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 4.6 Lab chương 4 + Mốc 4</span><span class="lc-sub">Bài lab tổng hợp và Mốc 4 bạn vừa làm xong; quiz này kiểm lại chương trước khi sang chương 5.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On cp1 of a kubeadm cluster you run: etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/healthcheck-client.crt --key=/etc/kubernetes/pki/etcd/healthcheck-client.key endpoint health. It fails with: x509: certificate signed by unknown authority. What is the right fix?|||Trên cp1 của một cụm kubeadm bạn chạy: etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/healthcheck-client.crt --key=/etc/kubernetes/pki/etcd/healthcheck-client.key endpoint health. Lệnh báo: x509: certificate signed by unknown authority. Cách sửa đúng là gì?",
            "options": [
              "Renew the etcd server certificate with kubeadm certs renew etcd-server, because the server certificate must have expired|||Gia hạn chứng chỉ server của etcd bằng kubeadm certs renew etcd-server, vì chứng chỉ server chắc đã hết hạn",
              "Replace --cert and --key with the client certificate inside admin.conf, because only the cluster CA can sign a client that etcd accepts|||Thay --cert và --key bằng chứng chỉ client trong admin.conf, vì chỉ CA cụm mới ký được một client mà etcd chấp nhận",
              "Give --cacert the etcd CA, the path named by --trusted-ca-file in /etc/kubernetes/manifests/etcd.yaml|||Đưa CA của etcd vào --cacert, đường dẫn ghi ở --trusted-ca-file trong /etc/kubernetes/manifests/etcd.yaml",
              "Edit etcd.yaml so that --trusted-ca-file points at the cluster CA, so one CA file works for every tool on the node|||Sửa etcd.yaml cho --trusted-ca-file trỏ vào CA cụm, để một tệp CA dùng được cho mọi công cụ trên node"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. A kubeadm cluster has two CAs. The etcd server certificate is signed by the etcd CA, and --cacert is the file YOU use to check the server, so it must be the etcd CA; the error reads as \"I do not trust this guard\". The manifest is the truth, so take the path from --trusted-ca-file. A is tempting but wrong: an expired server certificate gives an error about expiry, not about an unknown authority. B is wrong twice: the error is about the server, not your client, and a client certificate signed by the cluster CA is refused by etcd anyway, which trusts only its own CA. D changes who etcd trusts and weakens the separation between the two CAs, to fix a mistake in one command. See lesson 4.1, section 3.|||VI: C đúng. Cụm kubeadm có hai CA. Chứng chỉ server của etcd do CA etcd ký, và --cacert là tệp BẠN dùng để kiểm server, nên phải là CA của etcd; lỗi đọc là \"tôi không tin người gác này\". Manifest là sự thật, nên lấy đường dẫn từ --trusted-ca-file. A hấp dẫn nhưng sai: chứng chỉ server hết hạn cho lỗi về hạn, không phải lỗi \"unknown authority\". B sai hai lần: lỗi nằm ở phía server chứ không ở client của bạn, và chứng chỉ client do CA cụm ký vẫn bị etcd từ chối vì etcd chỉ tin CA của chính nó. D đổi người mà etcd tin và làm yếu sự tách bạch giữa hai CA, chỉ để chữa một lỗi gõ trong một lệnh. Xem bài 4.1, mục 3."
          },
          {
            "question": "Your etcd has three members. At night you run endpoint health with --endpoints=https://127.0.0.1:2379 and it prints healthy, so you report that etcd is fine. A colleague says writes feel slow. What should you have run?|||etcd của bạn có ba thành viên. Ban đêm bạn chạy endpoint health với --endpoints=https://127.0.0.1:2379, nó in healthy nên bạn báo etcd ổn. Đồng nghiệp nói ghi dữ liệu thấy chậm. Lẽ ra bạn phải chạy gì?",
            "options": [
              "The same two checks, health and status, with --cluster, then compare the rows with member list|||Cũng hai phép health và status nhưng thêm --cluster, rồi đối chiếu số dòng với member list",
              "member list alone: it shows every member, so a member that is down would be missing from the list|||chỉ member list: nó liệt kê mọi thành viên, nên một thành viên đang chết sẽ không có trong danh sách",
              "etcdctl put of a test key under /registry and then del, because a write that succeeds proves all three members are fine|||etcdctl put một khoá thử dưới /registry rồi del, vì một lần ghi thành công chứng tỏ cả ba thành viên đều ổn",
              "Nothing more: the endpoint is healthy, and the other two members would have raised an alarm if they were unwell|||Không cần gì thêm: điểm cuối này khoẻ, và hai thành viên kia sẽ phát alarm nếu chúng không ổn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Without --cluster, endpoint health asks only the addresses you typed, so one answer says nothing about the other two. --cluster takes the addresses from the member register, and the status table lets you compare leaders, terms and log indexes; a missing row or an error line is a real signal. B is the tempting one: member list is a register, and a dead member stays in it, so it cannot tell you who is alive. C writes straight into /registry, skipping admission, validation and audit, and one successful write only proves that a quorum can write, not that all three members are healthy. D is wrong because alarms report things like NOSPACE, not a member that is slow or down. See lesson 4.1, section 5.|||VI: A đúng. Không có --cluster thì endpoint health chỉ hỏi các địa chỉ bạn gõ, nên một câu trả lời không nói gì về hai thành viên còn lại. --cluster lấy địa chỉ từ sổ thành viên, và bảng status cho phép so leader, term, chỉ số log; một dòng thiếu hay một dòng báo lỗi là tín hiệu thật. B hấp dẫn nhất: member list là cuốn sổ đăng ký, thành viên chết vẫn nằm trong sổ, nên nó không cho biết ai còn sống. C ghi thẳng vào /registry, bỏ qua admission, validation và audit, và một lần ghi thành công chỉ chứng tỏ có đa số ghi được, không chứng tỏ cả ba thành viên khoẻ. D sai vì alarm báo những chuyện như NOSPACE, không báo một thành viên chậm hay đã chết. Xem bài 4.1, mục 5."
          },
          {
            "question": "A cluster has one control-plane node. Every 30 minutes a timer runs etcdctl snapshot save into /var/backups/etcd, on the same disk as /var/lib/etcd, and the runbook says \"backups: done\". Six weeks later cp1's disk dies. What is wrong with this plan?|||Một cụm có một node control plane. Cứ 30 phút một timer chạy etcdctl snapshot save vào /var/backups/etcd, cùng đĩa với /var/lib/etcd, và runbook ghi \"sao lưu: xong\". Sáu tuần sau đĩa của cp1 hỏng. Kế hoạch này sai ở đâu?",
            "options": [
              "Nothing serious: a snapshot holds the whole cluster, certificates and manifests included, so any copy of the file is enough to rebuild|||Không có gì nghiêm trọng: snapshot chứa cả cụm, kể cả chứng chỉ và manifest, nên chỉ cần còn một bản của tệp là dựng lại được",
              "It needs one more check: run etcdutl snapshot status after each save, because a good status proves the file can be restored|||Chỉ thiếu một bước kiểm: chạy etcdutl snapshot status sau mỗi lần chụp, vì status tốt chứng tỏ tệp khôi phục được",
              "It should snapshot every member each time, because one member's snapshot may miss data that the others hold|||Phải chụp từ mọi thành viên mỗi lần, vì snapshot của một thành viên có thể thiếu dữ liệu mà các thành viên khác đang giữ",
              "The copies die with the disk, and they also lack the CA files and the Secret encryption key|||Các bản sao chết cùng với đĩa, và chúng còn thiếu các tệp CA lẫn khoá dùng để mã hoá Secret"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right, and it names two separate gaps. First, a backup on the disk it protects is lost with that disk (and a growing pile of copies on the same partition can fill the disk and hurt etcd itself). Second, a snapshot holds the API objects, not the files on the node: the CA and its keys under /etc/kubernetes/pki, the manifests, the *.conf files and the encryption configuration have to be saved apart, with the decryption key kept somewhere else. A is the tempting one: a snapshot is the data, not the node. B is wrong because snapshot status is a cheap gate, not proof; only a real restore proves it (lessons 4.3 and 4.5). C is wrong because the members replicate the same data, so one healthy member is enough (and this cluster has a single member anyway). See lesson 4.2.|||VI: D đúng, và nó chỉ ra hai lỗ hổng riêng. Một, bản sao lưu nằm trên chính đĩa nó bảo vệ thì mất cùng đĩa đó (và một chuỗi bản sao phình ra trên cùng phân vùng có thể làm đầy đĩa và hại chính etcd). Hai, snapshot chứa các đối tượng API, không chứa tệp trên node: CA và khoá của nó dưới /etc/kubernetes/pki, các manifest, các tệp *.conf và cấu hình mã hoá phải sao lưu riêng, còn khoá giải mã cất ở nơi khác. A hấp dẫn nhất: snapshot là dữ liệu, không phải cả node. B sai vì snapshot status chỉ là cổng rẻ, không phải bằng chứng; chỉ một lần khôi phục thật mới chứng minh được (bài 4.3 và 4.5). C sai vì các thành viên nhân bản cùng một dữ liệu, nên một thành viên khoẻ là đủ (mà cụm này chỉ có một thành viên). Xem bài 4.2."
          },
          {
            "question": "The data of a one-node cluster's etcd is damaged and must come back from a snapshot. Which plan follows the Kubernetes documentation and lesson 4.3?|||Dữ liệu etcd của một cụm một node bị hỏng và phải khôi phục từ snapshot. Kế hoạch nào đúng theo tài liệu Kubernetes và bài 4.3?",
            "options": [
              "kubectl delete pod kube-apiserver-cp1 in kube-system, run etcdutl snapshot restore into /var/lib/etcd, then wait for the pods to return|||kubectl delete pod kube-apiserver-cp1 trong kube-system, chạy etcdutl snapshot restore vào /var/lib/etcd, rồi đợi các pod trở lại",
              "Stop the apiserver and etcd, restore with etcdutl into a new directory, point hostPath at it, start etcd and then the apiserver|||Dừng apiserver và etcd, khôi phục bằng etcdutl vào thư mục mới, trỏ hostPath vào đó, bật etcd rồi tới apiserver",
              "Restore into a new directory and change only the --data-dir flag of etcd to that path, leaving the volumes alone, since the flag decides where etcd reads|||Khôi phục vào một thư mục mới và chỉ đổi cờ --data-dir của etcd sang đường dẫn đó, giữ nguyên các volume, vì cờ quyết định nơi etcd đọc",
              "Run the restore while the apiserver keeps serving, so that the writes made during the restore are not lost|||Chạy khôi phục khi apiserver vẫn đang phục vụ, để những lần ghi trong lúc khôi phục không bị mất"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right: stop the apiserver first (the documentation says not to restore etcd while an API server is running), restore with etcdutl snapshot restore into a new directory (etcdutl works on the file offline, with no endpoint or certificate flags; etcdctl snapshot restore is deprecated since etcd 3.5, so a CKA answer should name etcdutl, and check your own version), change only the hostPath of etcd-data, bring etcd back before the apiserver, and restart the components so none relies on old data. A fails twice: the pod you delete is only a mirror of a static pod, so the kubelet recreates it from the manifest, and restoring into the directory etcd is using is exactly what the new directory avoids. C is the tempting typo: the flag changes the path inside the container, but no volume maps it to a node folder, so etcd would write into the container's own layer and lose everything when the pod is recreated. D has it backwards: the whole point is that nothing writes to etcd or holds old data while it is replaced. See lesson 4.3, sections 3 and 4.|||VI: B đúng: dừng apiserver trước (tài liệu dặn đừng khôi phục etcd khi còn API server chạy), khôi phục bằng etcdutl snapshot restore vào thư mục mới (etcdutl làm việc offline trên tệp, không cần endpoint hay cờ chứng chỉ; etcdctl snapshot restore đã deprecated từ etcd 3.5, nên câu trả lời kiểu CKA phải nêu etcdutl, và hãy tự kiểm với phiên bản của bạn), chỉ đổi hostPath của etcd-data, bật etcd lên trước apiserver, rồi khởi động lại các thành phần để không cái nào dựa vào dữ liệu cũ. A sai hai lần: pod bạn xoá chỉ là bản phản chiếu của static pod nên kubelet tạo lại từ manifest, và khôi phục vào thư mục etcd đang dùng chính là điều thư mục mới sinh ra để tránh. C là lỗi gõ vội hấp dẫn nhất: cờ đổi đường dẫn bên trong container nhưng không volume nào ánh xạ nó ra thư mục trên node, nên etcd ghi vào lớp ghi của container và mất sạch khi pod được tạo lại. D ngược hẳn: cốt lõi là không có gì ghi vào etcd hay giữ dữ liệu cũ trong lúc thay nó. Xem bài 4.3, mục 3 và 4."
          },
          {
            "question": "A three-control-plane cluster loses cp3 (its disk is gone). cp1 and cp2 are healthy, endpoint health --cluster shows two members answering, and writes still work. A teammate wants to restore last night's snapshot. What do you answer?|||Một cụm ba control plane mất cp3 (đĩa không còn). cp1 và cp2 khoẻ, endpoint health --cluster cho thấy hai thành viên trả lời, và việc ghi vẫn chạy. Một đồng đội muốn khôi phục snapshot đêm qua. Bạn trả lời sao?",
            "options": [
              "Restore the snapshot only on the new cp3: it will catch up from the other two members, so the survivors keep their newer data|||Chỉ khôi phục snapshot trên cp3 mới: nó sẽ đồng bộ từ hai thành viên kia, nên các node còn sống giữ được dữ liệu mới hơn",
              "Restore on all three, but each node from the newest snapshot it holds on its own disk, so that no node loses recent data|||Khôi phục trên cả ba, nhưng mỗi node từ snapshot mới nhất nằm trên đĩa của chính nó, để không node nào mất dữ liệu gần đây",
              "Yes, restore on all three from the same snapshot: it is the only safe way to bring a dead member back into the cluster|||Đồng ý, khôi phục trên cả ba từ cùng một snapshot: đó là cách an toàn duy nhất để đưa một thành viên đã chết trở lại cụm",
              "No: two of three is still a quorum; remove the dead member and add a new one instead of restoring|||Không: hai trên ba vẫn là đa số; gỡ thành viên chết và thêm thành viên mới thay vì khôi phục"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The majority of three is floor(3/2)+1 = 2, so with two members up the cluster still decides and writes; a restore is for losing the quorum or for damaged data on every member, and doing it on a healthy cluster discards the changes made since the snapshot. The way back is to remove the dead member and add a new one (etcd runtime reconfiguration, practised in lesson 4.5). C is the tempting one because restoring on all three from one snapshot is the right procedure when you really have lost the quorum; here it is the wrong tool. A is wrong because a restore creates a new cluster (new member and cluster IDs), so a node cannot just rejoin the old one, and B is wrong because every member must restore from the same snapshot. See lesson 4.3, section 6.|||VI: D đúng. Đa số của ba là floor(3/2)+1 = 2, nên còn hai thành viên thì cụm vẫn quyết định và ghi được; khôi phục là cho lúc mất đa số hoặc dữ liệu hỏng ở mọi thành viên, làm trên một cụm đang khoẻ thì vứt hết thay đổi từ lúc chụp. Đường đúng là gỡ thành viên đã chết và thêm một thành viên mới (cấu hình lại etcd lúc chạy, diễn tập ở bài 4.5). C hấp dẫn nhất vì khôi phục trên cả ba từ một snapshot là quy trình đúng khi thật sự mất đa số; ở đây nó là công cụ sai. A sai vì khôi phục tạo ra một cụm mới (member ID và cluster ID mới) nên một node không thể ghép lại vào cụm cũ, còn B sai vì mọi thành viên phải khôi phục từ cùng một snapshot. Xem bài 4.3, mục 6."
          },
          {
            "question": "Monitoring shows etcd alarm NOSPACE. kubectl get works, but kubectl apply fails with etcdserver: mvcc: database space exceeded. Which order of actions is right?|||Giám sát báo alarm NOSPACE của etcd. kubectl get vẫn chạy, nhưng kubectl apply lỗi etcdserver: mvcc: database space exceeded. Thứ tự hành động nào đúng?",
            "options": [
              "alarm disarm first to unlock writes, then compact the history, then defragment if the alarm comes back|||alarm disarm trước để mở lại việc ghi, rồi compact lịch sử, rồi defrag nếu alarm quay lại",
              "Compact, defragment the members one at a time, then alarm disarm; and find what keeps writing|||Compact, defrag từng thành viên một, rồi alarm disarm; và tìm thứ đang ghi liên tục",
              "compact, then alarm disarm: compaction shrinks the file, so a defragment is not needed|||compact, rồi alarm disarm: compaction làm file nhỏ lại nên không cần defrag",
              "Raise --quota-backend-bytes to 16 GiB and restart etcd, so the file fits under the new limit|||Nâng --quota-backend-bytes lên 16 GiB rồi khởi động lại etcd, để file nằm gọn dưới hạn mức mới"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right, the order of the etcd maintenance page: compact, defrag, disarm. Compaction drops old history but does not make the file smaller; only defrag does, one member at a time because a member that is defragmenting cannot serve, and only after that does disarm stay. The writer matters too: if a controller keeps writing, the file fills again tomorrow. C is the tempting one: compaction lowers what is in use, but the file stays near the quota and the next write raises the alarm again. A disarms too early for the same reason. D goes beyond the 8 GiB that etcd suggests as a maximum (it warns at startup) and treats the symptom. Two numbers help you read a real NOSPACE: the default quota is 2 GiB, and kube-apiserver already compacts by itself every 5 minutes (--etcd-compaction-interval), so NOSPACE usually comes from something writing too much or from a fragmented file, not from a forgotten compaction; both defaults depend on the version, so check them with kube-apiserver --help and your etcd manifest. See lesson 4.4, sections 4 and 5. I ran the same three orders in a small simulation: chay/cka-4-7-quiz/tao-quiz.txt.|||VI: B đúng, đúng thứ tự trên trang bảo trì etcd: compact, defrag, disarm. Compaction bỏ lịch sử cũ nhưng không làm file nhỏ lại; chỉ defrag mới làm được, từng thành viên một vì thành viên đang defrag không phục vụ được, và chỉ sau đó disarm mới \"dính\". Cái đang ghi cũng quan trọng: nếu một controller cứ ghi thì mai file lại đầy. C hấp dẫn nhất: compaction hạ lượng đang dùng nhưng file vẫn sát hạn mức và lần ghi kế tiếp dựng lại alarm. A disarm quá sớm vì cùng lý do. D vượt mức 8 GiB mà etcd gợi ý làm trần (nó cảnh báo ngay lúc khởi động) và chỉ chữa triệu chứng. Hai con số giúp bạn đọc một NOSPACE thật: hạn mức mặc định là 2 GiB, và kube-apiserver đã tự compact mỗi 5 phút (--etcd-compaction-interval), nên NOSPACE thường đến từ thứ ghi quá nhiều hoặc file bị phân mảnh, không phải do quên compact; cả hai mặc định phụ thuộc phiên bản, hãy tự kiểm bằng kube-apiserver --help và manifest etcd của bạn. Xem bài 4.4, mục 4 và 5. Ba thứ tự này được chạy trong một mô phỏng nhỏ: chay/cka-4-7-quiz/tao-quiz.txt."
          },
          {
            "question": "A cluster has one control plane, cp1, and two workers. cp1's disk dies and kubectl does not answer. An encrypted snapshot is kept on another machine, and the CA files were backed up apart. What do you do, in what order?|||Một cụm có một control plane, cp1, và hai worker. Đĩa cp1 hỏng và kubectl không trả lời. Một snapshot đã mã hoá nằm trên máy khác, còn các tệp CA được sao lưu riêng. Bạn làm gì, theo thứ tự nào?",
            "options": [
              "Freeze changes, rebuild cp1 and restore etcd, then the apiserver, then the controllers, nodes, CNI and workloads|||Đóng băng thay đổi, dựng lại cp1 và khôi phục etcd, rồi apiserver, rồi controller, node, CNI và workload",
              "Restart the scheduler and controller-manager on the new cp1 first, since they show the most errors, then fix the apiserver and etcd behind them|||Khởi động lại scheduler và controller-manager trên cp1 mới trước, vì chúng báo nhiều lỗi nhất, rồi mới sửa apiserver và etcd phía sau",
              "Start the apiserver first because it is the front desk, then restore etcd underneath it so that kubectl works as early as possible|||Bật apiserver trước vì nó là quầy lễ tân, rồi khôi phục etcd bên dưới nó để kubectl dùng được sớm nhất có thể",
              "Reboot both workers so that they rejoin cleanly, then rebuild cp1 once the workers show NotReady and their pods have gone|||Khởi động lại cả hai worker để chúng nhập lại cho sạch, rồi dựng cp1 khi worker đã NotReady và pod của chúng đã biến mất"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Each part is healthy only when what it needs is healthy: kubelet and runtime, then etcd (the ledger), then the apiserver (the one front desk), then scheduler, controller-manager and nodes, then CNI on the new cp1, add-ons and workloads. The first move is to look and freeze, because the pods on the workers are still serving. B is the tempting one: the scheduler and controller-manager are the reddest only because the apiserver is not up, and the apiserver is not up because etcd has no data; follow the chain to its root. C reverses etcd and the apiserver, and the restore itself needs the apiserver stopped. D throws away running pods and nothing would replace them while the control plane is gone. See lesson 4.5, sections 4 and 5.|||VI: A đúng. Mỗi phần chỉ khoẻ khi những gì nó cần đã khoẻ: kubelet và runtime, rồi etcd (sổ cái), rồi apiserver (quầy lễ tân duy nhất), rồi scheduler, controller-manager và các node, rồi CNI trên cp1 mới, add-on và workload. Việc đầu tiên là nhìn và đóng băng, vì pod trên worker vẫn đang phục vụ. B hấp dẫn nhất: scheduler và controller-manager đỏ nhất chỉ vì apiserver chưa sống, và apiserver chưa sống vì etcd chưa có dữ liệu; hãy đi theo chuỗi về phía gốc. C đảo etcd và apiserver, mà chính việc khôi phục đòi apiserver phải đang dừng. D vứt các pod đang chạy và không có gì thay thế chúng khi control plane đã mất. Xem bài 4.5, mục 4 và 5."
          },
          {
            "question": "While the single control plane of the previous question was down, a manager asks: did the customers of LabFlow lose their service? What is the accurate answer?|||Trong lúc control plane duy nhất của câu trước đang chết, một quản lý hỏi: khách của LabFlow có mất dịch vụ không? Câu trả lời chính xác là gì?",
            "options": [
              "Yes: kubelets need the apiserver for their heartbeats, so every pod on the workers stopped the moment cp1 died|||Có: kubelet cần apiserver cho nhịp tim của chúng, nên mọi pod trên worker dừng ngay lúc cp1 chết",
              "No change of any kind: the control plane is used only when someone deploys, so nothing needed it during the outage|||Không có thay đổi nào: control plane chỉ dùng khi có người deploy, nên trong lúc hỏng không có gì cần tới nó",
              "Running pods kept serving, but nothing could be created, scaled or replaced until cp1 came back|||Pod đang chạy vẫn phục vụ, nhưng không gì được tạo, co giãn hay thay thế cho tới khi cp1 trở lại",
              "Pods kept running and healed themselves: each kubelet kept the pod list and recreated any lost pod without the apiserver|||Pod vẫn chạy và tự lành: mỗi kubelet giữ danh sách pod và tạo lại bất kỳ pod nào bị mất mà không cần apiserver"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Containers are held by the kubelet and the container runtime, so they keep running without the apiserver; what stops is every change and every repair that needs the control plane: new pods, rollouts, scaling, scheduling, and replacing a pod that is lost. The controller that marks a node NotReady lives in the controller-manager, which died with cp1 on a one-control-plane cluster. So \"the control plane is down\" is a \"cannot fix it\" incident before it is a \"cannot serve\" incident, which is why the runbook starts by looking and freezing changes. A is the tempting one, and wrong. B is wrong because a pod that dies or a node that restarts in that window is not replaced. D is wrong because the kubelet has no source for a new pod list while the apiserver is gone; check how your kubelet behaves in your own drill rather than trusting memory. See lesson 4.5, section 4.|||VI: C đúng. Container do kubelet và container runtime giữ, nên vẫn chạy khi không có apiserver; cái dừng lại là mọi thay đổi và mọi sửa chữa cần control plane: pod mới, rolling update, co giãn, lập lịch, và thay một pod bị mất. Bộ điều khiển đánh dấu node NotReady nằm trong controller-manager, đã chết cùng cp1 trên cụm một control plane. Vì vậy \"control plane chết\" là sự cố \"không sửa được\" trước khi là sự cố \"không phục vụ được\", và đó là lý do runbook mở đầu bằng nhìn và đóng băng thay đổi. A hấp dẫn nhất, và sai. B sai vì một pod chết hay một node khởi động lại trong khoảng đó sẽ không được thay. D sai vì kubelet không có nguồn danh sách pod mới khi apiserver mất; hãy tự kiểm cách kubelet của bạn xử lý trong buổi diễn tập thay vì tin trí nhớ. Xem bài 4.5, mục 4."
          }
        ]
      },
    },
  ],
};
